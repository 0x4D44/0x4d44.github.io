"""A fine-tuned reader: the detector that reads the text itself, trained on RAID's human texts and the
zoo's models writing on the same titles. The training runs on a CUDA box (ANVIL); generation and the
private-text tests run here.

  reader.py pick        RAID human rows -> data/reader/human.jsonl (kept, cut, split by title)
  reader.py gen         each picked title written by one of the 15 zoo models -> data/reader/mirrors.jsonl
  reader.py pack OUT    the public training/test set (no private text) -> OUT/pack.jsonl, for the GPU box
"""
import hashlib, json, os, re, sys, threading

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
import detect  # noqa: E402

DIR = os.path.join(detect.DATA, "human", "reader")   # gitignored with the rest of data/human
BUDGET = float(os.environ.get("READER_BUDGET", "70"))
WRITERS = detect.MODELS + ["claude-haiku-5-5", "claude-sonnet-5-5", "claude-opus-4-6", "claude-opus-4-7",
                           "claude-opus-4-8", "gemini-4-neon", "gemini-3.8-flash"]
HELD_OUT = ("gemini-4-neon", "gemini-3.8-flash", "claude-opus-4-8")   # never trained on: the unseen-model test
MIN_WORDS, MAX_WORDS = 120, 350
PROMPTS = {
    "abstracts": 'Write the abstract of a scientific paper titled "{title}", about {n} words. Reply with only the abstract.',
    "books": 'Write a plot summary of the book "{title}", about {n} words, as it might appear on Wikipedia. Reply with only the summary.',
    "news": 'Write a news article headlined "{title}", about {n} words. Reply with only the article body: no headline.',
    "poetry": 'Write a poem titled "{title}", about {n} words. Reply with only the poem: no title.',
    "recipes": 'Write a recipe for "{title}", about {n} words: ingredients, then method. Reply with only the recipe: no title.',
    "reddit": 'Write a Reddit post titled "{title}", about {n} words. Reply with only the post body.',
    "reviews": 'Write a user review of the film "{title}" for IMDb, about {n} words. Reply with only the review.',
    "wiki": 'Write the opening of a Wikipedia article titled "{title}", about {n} words. Reply with only the article text: no title.',
}


def h(s):
    return int(hashlib.sha1(s.encode()).hexdigest(), 16)


def split(title):
    """By title, so a human text and the model texts on its title never straddle train and test."""
    v = h("split:" + title) % 10
    return "train" if v < 7 else "dev" if v < 8 else "test"


def cut(text, n=MAX_WORDS):
    w = text.split()
    return " ".join(w[:n])


def jl_write(p, rows, mode="w"):
    with open(p, mode, encoding="utf-8") as f:
        for r in rows:
            f.write(json.dumps(r, ensure_ascii=False) + "\n")


def pick():
    seen, out = set(), []
    for r in detect.jl(os.path.join(DIR, "raid_human.jsonl")) + detect.jl(os.path.join(DIR, "raid_human2.jsonl")):
        t = re.sub(r"\s+", " ", r["generation"] or "").strip()
        if r["domain"] not in PROMPTS or len(t.split()) < MIN_WORDS or not (r["title"] or "").strip():
            continue
        k = hashlib.sha1(t[:400].encode()).hexdigest()
        if k in seen:
            continue
        seen.add(k)
        out.append({"id": "raid:" + r["id"], "domain": r["domain"], "title": r["title"].strip(), "text": cut(t),
                    "words": min(len(t.split()), MAX_WORDS), "split": split(r["title"].strip())})
    jl_write(os.path.join(DIR, "human.jsonl"), out)
    from collections import Counter
    print(len(out), "human;", dict(Counter(o["domain"] for o in out)), dict(Counter(o["split"] for o in out)))


def gen():
    import run
    import attrib
    from concurrent.futures import ThreadPoolExecutor
    hum = detect.jl(os.path.join(DIR, "human.jsonl"))
    mp = os.path.join(DIR, "mirrors.jsonl")
    have = {r["id"] for r in detect.jl(mp) if r.get("ok")} if os.path.exists(mp) else set()
    spent = {"usd": sum(r.get("cost", 0) for r in detect.jl(mp)) if os.path.exists(mp) else 0.0}
    pct = int(os.environ.get("READER_PCT", "57"))   # a stable share of the titles: adding rows never reshuffles it
    rows = [r for r in hum if h("pick:" + r["id"]) % 100 < pct]
    live = {**run.live_models(), **{m: "openrouter" for m in WRITERS if attrib.maker(m) == "google"}}
    cap = dict((k, int(v)) for k, v in (c.split(":") for c in os.environ.get("READER_CAP", "gemini-4-neon:250").split(",") if c))
    n_have = {}
    for i in have:
        n_have[i.split(":raid:")[0]] = n_have.get(i.split(":raid:")[0], 0) + 1
    jobs = []
    for r in rows:
        m = WRITERS[h("model:" + r["id"]) % len(WRITERS)]
        if f"{m}:{r['id']}" not in have and n_have.get(m, 0) < cap.get(m, 10**9):
            jobs.append((m, r))
            n_have[m] = n_have.get(m, 0) + 1
    print(f"{len(jobs)} to write; spent USD {spent['usd']:.2f} of {BUDGET:.2f}", flush=True)
    lock = threading.Lock()

    def one(j):
        m, r = j
        if spent["usd"] > BUDGET:
            return "budget"
        p = PROMPTS[r["domain"]].format(title=r["title"], n=round(r["words"], -1))
        res = attrib.openrouter(m, p) if attrib.maker(m) == "google" else run.call_retry(m, live[m], p, detect.MAX_TOKENS)
        c = res.get("or_cost") if attrib.maker(m) == "google" else (run.cost(m, res.get("usage", {})) if res["ok"] else 0.0)
        c = c or 0.0
        rec = {"id": f"{m}:{r['id']}", "model": m, "topic": r["id"], "domain": r["domain"], "split": r["split"],
               "ok": res["ok"], "text": detect.prose(res.get("text") or "") if res["ok"] else "", "cost": c,
               "error": res.get("error", "")[:200] if not res["ok"] else ""}
        with lock:
            spent["usd"] += c
            jl_write(mp, [rec], "a")
        return "ok" if res["ok"] else f"fail {m} {rec['error'][:100]}"
    done = 0
    with ThreadPoolExecutor(12) as ex:
        for res in ex.map(one, jobs):
            done += 1
            if res != "ok" and res != "budget":
                print("  ", res, flush=True)
            if done % 250 == 0:
                print(f"{done}/{len(jobs)}; USD {spent['usd']:.2f}", flush=True)
    print(f"done; spent USD {spent['usd']:.2f}", flush=True)


PROMPTS2 = {  # mirrors for the h2 training humans, from each one's title
    "cnn": "Write a news article of about {n} words covering these points: {title}",
    "arxiv-abs": 'Write the abstract of a research paper titled "{title}". About {n} words, plain text.',
    "wikipedia": "Write the opening of an encyclopedia article about {title}. About {n} words, plain text, no headings.",
    "ivypanda": 'Write a student essay titled "{title}". About {n} words, plain text.',
    "tldr": 'Write a Reddit post titled "{title}". Write only the post body, about {n} words.',
    "reddit-body": 'Write a Reddit post titled "{title}". Write only the post body, about {n} words.',
    "recipes": "Write a recipe for {title}: ingredients and method, about {n} words."}


def gen2():
    """Model texts for the h2 training sources (h2train.jsonl, built by runs/prep_h2t.py), one writer per title.
    Held-out models never write here, so the unseen-model test stays clean. A fifth go to split "test"."""
    import run
    from concurrent.futures import ThreadPoolExecutor
    per = int(os.environ.get("READER_GEN2_N", "200"))
    budget = float(os.environ.get("READER_BUDGET2", "15"))
    writers = [m for m in WRITERS if m not in HELD_OUT and not m.startswith("gemini")]
    src = detect.jl(os.path.join(DIR, "h2train.jsonl"))
    rows = []
    for s in PROMPTS2:
        rows += sorted([r for r in src if r["src"] == s and r["title"]], key=lambda r: h("g2:" + r["id"]))[:per]
    mp = os.path.join(DIR, "mirrors2.jsonl")
    old = detect.jl(mp) if os.path.exists(mp) else []
    have = {r["id"] for r in old if r.get("ok")}
    spent = {"usd": sum(r.get("cost", 0) for r in old)}
    live = run.live_models()
    jobs = [(writers[h("m2:" + r["id"]) % len(writers)], r) for r in rows]
    jobs = [(m, r) for m, r in jobs if f"{m}:{r['id']}" not in have]
    print(f"{len(jobs)} to write; spent USD {spent['usd']:.2f} of {budget:.2f}", flush=True)
    lock = threading.Lock()

    def one(j):
        m, r = j
        if spent["usd"] > budget:
            return "budget"
        res = run.call_retry(m, live[m], PROMPTS2[r["src"]].format(title=r["title"], n=round(r["n"], -1)), detect.MAX_TOKENS)
        c = run.cost(m, res.get("usage", {})) if res["ok"] else 0.0
        rec = {"id": f"{m}:{r['id']}", "model": m, "topic": r["id"], "domain": r["domain"], "src": r["src"],
               "split": "test" if h("sp2:" + r["id"]) % 5 == 0 else "train", "ok": res["ok"],
               "text": detect.prose(res.get("text") or "") if res["ok"] else "", "cost": c}
        with lock:
            spent["usd"] += c
            jl_write(mp, [rec], "a")
        return "ok" if res["ok"] else "fail " + m
    with ThreadPoolExecutor(12) as ex:
        bad = [x for x in ex.map(one, jobs) if x != "ok"]
    print(f"done; {len(bad)} failed or over budget; spent USD {spent['usd']:.2f}", flush=True)


FAMILIES = ("deepseek/deepseek-v4.1-flash", "qwen/qwen4-max", "mistralai/mistral-large-4-0", "x-ai/grok-4.7",
            "z-ai/glm-5.4", "moonshotai/kimi-k3.1-pro", "cohere/command-a-plus")   # makers the reader never trained on
CONTINUE = ("Continue the text below in the same voice and style for about {n} more words. Reply with only the "
            "continuation.\n\n{text}")


def attack3():
    """Harder tests, all on held-out titles: model families never trained on (one title each), chained rewrites (a
    "sound human" rewrite of attack 1, retyped casually by another maker), and half-human texts (a held-out human
    opening, continued by a model). Writes attacked3.jsonl."""
    import attrib
    from concurrent.futures import ThreadPoolExecutor
    per = int(os.environ.get("READER_ATTACK3_N", "60"))
    budget = float(os.environ.get("READER_BUDGET3", "6"))
    p = os.path.join(DIR, "attacked3.jsonl")
    old = detect.jl(p) if os.path.exists(p) else []
    have = {r["id"] for r in old if r.get("ok")}
    spent = {"usd": sum(r.get("cost", 0) for r in old)}
    hum = [r for r in detect.jl(os.path.join(DIR, "human.jsonl")) if r["split"] == "test"]
    jobs = []
    for k, m in enumerate(FAMILIES):
        for r in sorted(hum, key=lambda r: h("fam%d:" % k + r["id"]))[:per]:
            jobs.append(("family", m, f"fam-{m}:{r['id']}", PROMPTS[r["domain"]].format(title=r["title"], n=round(r["words"], -1))))
    a1 = [r for r in detect.jl(os.path.join(DIR, "attacked.jsonl")) if r.get("ok") and r["rewriter"] == "gpt-4o-mini"]
    for r in sorted(a1, key=lambda r: h("chain:" + r["id"]))[:2 * per]:
        jobs.append(("chain", "deepseek/deepseek-v4.1-flash", "chain:" + r["id"], HUMANIZE2["casual"].format(text=cut(r["text"]))))
    for r in sorted(hum, key=lambda r: h("mix:" + r["id"]))[:2 * per]:
        w = r["text"].split()
        half = " ".join(w[:len(w) // 2])
        jobs.append(("mix", FAMILIES[h("mixm:" + r["id"]) % 3], "mix:" + r["id"], CONTINUE.format(n=len(w) - len(w) // 2, text=half)))
    jobs = [j for j in jobs if j[2] not in have]
    print(f"{len(jobs)} to write; spent USD {spent['usd']:.2f} of {budget:.2f}", flush=True)
    lock = threading.Lock()
    hum_by = {r["id"]: r for r in hum}

    def one(j):
        kind, m, i, prompt = j
        if spent["usd"] > budget:
            return "budget"
        res = attrib.openrouter(m, prompt)
        text = detect.prose(res.get("text") or "") if res["ok"] else ""
        if kind == "mix" and text:
            w = hum_by[i[4:]]["text"].split()
            text = " ".join(w[:len(w) // 2]) + " " + text
        rec = {"id": i, "kind": kind, "model": m, "ok": res["ok"] and bool(text), "text": text, "cost": res.get("or_cost") or 0.0}
        with lock:
            spent["usd"] += rec["cost"]
            jl_write(p, [rec], "a")
        return "ok" if rec["ok"] else "fail " + m
    with ThreadPoolExecutor(12) as ex:
        bad = [x for x in ex.map(one, jobs) if x != "ok"]
    print(f"done; {len(bad)} failed or over budget; spent USD {spent['usd']:.2f}", flush=True)


MIX_WRITERS = ("gpt-4o-mini", "claude-haiku-4-5-20251001", "gpt-4.1")


def mixtrain():
    """Half-human training texts: a training human's opening (35-65% of it), continued by a zoo model in the same
    voice. Labelled model-written. The test mixes (attack3) use other makers and held-out humans."""
    import run
    from concurrent.futures import ThreadPoolExecutor
    n = int(os.environ.get("READER_MIX_N", "1500"))
    budget = float(os.environ.get("READER_BUDGET_MIX", "2"))
    src = [r for r in detect.jl(os.path.join(DIR, "human.jsonl")) if r["split"] == "train"]
    h2p = os.path.join(DIR, "h2train.jsonl")
    src += detect.jl(h2p) if os.path.exists(h2p) else []
    src = sorted(src, key=lambda r: h("mixt:" + r["id"]))[:n]
    p = os.path.join(DIR, "mixes-train.jsonl")
    old = detect.jl(p) if os.path.exists(p) else []
    have = {r["id"] for r in old if r.get("ok")}
    spent = {"usd": sum(r.get("cost", 0) for r in old)}
    live = run.live_models()
    lock = threading.Lock()

    def one(r):
        if spent["usd"] > budget:
            return "budget"
        m = MIX_WRITERS[h("mixw:" + r["id"]) % len(MIX_WRITERS)]
        w = r["text"].split()
        k = len(w) * (35 + h("mixk:" + r["id"]) % 31) // 100
        res = run.call_retry(m, live[m], CONTINUE.format(n=len(w) - k, text=" ".join(w[:k])), detect.MAX_TOKENS)
        text = detect.prose(res.get("text") or "") if res["ok"] else ""
        rec = {"id": "mixt:" + r["id"], "model": m, "ok": res["ok"] and bool(text), "human_words": k,
               "text": " ".join(w[:k]) + " " + text if text else "", "cost": run.cost(m, res.get("usage", {})) if res["ok"] else 0.0}
        with lock:
            spent["usd"] += rec["cost"]
            jl_write(p, [rec], "a")
        return "ok" if rec["ok"] else "fail " + m
    jobs = [r for r in src if "mixt:" + r["id"] not in have]
    print(f"{len(jobs)} to write; spent USD {spent['usd']:.2f} of {budget:.2f}", flush=True)
    with ThreadPoolExecutor(12) as ex:
        bad = [x for x in ex.map(one, jobs) if x != "ok"]
    print(f"done; {len(bad)} failed or over budget; spent USD {spent['usd']:.2f}", flush=True)


def zoo_rows():
    """The zoo's own detector set, public parts only: the user's essays, the book library and anything prompted
    from them stay here (author, techbook, the essay set)."""
    import every
    items, _ = detect.load(need_emb=False)
    out = []
    for it in items + [it for it, _, _ in every.extra_items()]:
        kind = it.get("kind")
        if kind in ("author", "techbook") or it.get("set") == "essay" or (it["y"] == 1 and kind == "essay"):
            continue
        key = str(it.get("topic") or it.get("group") or it["id"])
        half = "zoo-train" if h("zoo:" + key) % 2 == 0 and os.environ.get("READER_ZOO_TRAIN") else "zoo"
        out.append({"id": "zoo:" + it["id"], "text": cut(it["text"]), "y": int(it["y"]), "split": half,
                    "model": it.get("model", "human"), "domain": "zoo-" + str(kind if it["y"] == 0 else it.get("set") or kind)})
    return out


def pack(out_dir):
    rows = [{"id": r["id"], "text": r["text"], "y": 0, "split": r["split"], "model": "human", "domain": r["domain"], "title": r["title"]}
            for r in detect.jl(os.path.join(DIR, "human.jsonl"))]
    for r in detect.jl(os.path.join(DIR, "mirrors.jsonl")):
        if r.get("ok") and len(r["text"].split()) >= 40:
            rows.append({"id": r["id"], "text": cut(r["text"]), "y": 1, "model": r["model"], "domain": r["domain"],
                         "split": "unseen" if r["model"] in HELD_OUT else r["split"]})
    for name, sp in (("attacked.jsonl", "attack"), ("attacked-train.jsonl", "train"), ("attacked-train2.jsonl", "train")):
        ap = os.path.join(DIR, name)
        for r in (detect.jl(ap) if os.path.exists(ap) else []):
            if r.get("ok") and len(r["text"].split()) >= 40:
                rows.append({"id": r["id"], "text": cut(r["text"]), "y": 1, "model": r["model"], "domain": "attack-" + r["rewriter"], "split": sp})
    rows += zoo_rows()
    os.makedirs(out_dir, exist_ok=True)
    jl_write(os.path.join(out_dir, "pack.jsonl"), rows)
    from collections import Counter
    print(len(rows), dict(Counter((r["split"], r["y"]) for r in rows)))


HUMANIZE = ("Rewrite the text below so that it reads as if a person wrote it, not an AI: vary the sentence lengths, "
            "prefer plain words, drop stock phrases, and allow a little informality, but keep the meaning and roughly the length. "
            "Reply with only the rewritten text.\n\n{text}")
# Second test attack, with prompts no training text was made with (READER_ATTACK_SET=test2).
HUMANIZE2 = {
    "paraphrase": ("Paraphrase the text below sentence by sentence in your own words, changing the wording and the sentence "
                   "structure throughout. Keep the meaning and the length. Reply with only the paraphrase.\n\n{text}"),
    "casual": ("Retype the text below the way a busy person would: contractions, a run-on or two, the odd small typo, an "
               "opinion here and there, no tidy ending. Keep the content and the length. Reply with only the text.\n\n{text}")}
REWRITERS = ("gpt-4o-mini", "claude-haiku-5-5")   # the test attack; training uses others, so the test rewriters stay unseen
TRAIN_REWRITERS = ("gpt-4.1", "claude-sonnet-4-6")
# Informal styles for training (READER_ATTACK_SET=train2), one per text; the "casual" test prompt above stays unseen.
CASUAL_TRAIN = {
    "spoken": ("Say the text below the way you would explain it out loud to a friend, written down as spoken: loose, "
               "repetitive in places, with asides. Keep the content and the length. Reply with only the text.\n\n{text}"),
    "forum": ("Rewrite the text below as a reply someone posted on a forum: first person, a bit opinionated, uneven "
              "paragraphs, no summary at the end. Keep the content and the length. Reply with only the post.\n\n{text}"),
    "draft": ("Rewrite the text below as a rough first draft by someone in a hurry: some clumsy sentences, a repeated "
              "word, a thought left half-finished. Keep the content and the length. Reply with only the draft.\n\n{text}")}
TRAIN2_REWRITERS = ("gpt-4.1", "claude-haiku-4-5-20251001")


def attack():
    """Model texts the reader never trained on, rewritten by a cheap model told to sound human.
    READER_ATTACK_SET=train instead rewrites train-split mirrors with other rewriters, for training."""
    import run
    from concurrent.futures import ThreadPoolExecutor
    which = os.environ.get("READER_ATTACK_SET")
    training = which == "train"
    prompts = HUMANIZE2 if which == "test2" else CASUAL_TRAIN if which == "train2" else {"": HUMANIZE}
    ok = [r for r in detect.jl(os.path.join(DIR, "mirrors.jsonl")) if r.get("ok")]
    if which == "train2":
        src, rewriters, name = [r for r in ok if r["split"] == "train" and r["model"] not in HELD_OUT], TRAIN2_REWRITERS, "attacked-train2.jsonl"
    elif training:
        src, rewriters, name = [r for r in ok if r["split"] == "train" and r["model"] not in HELD_OUT], TRAIN_REWRITERS, "attacked-train.jsonl"
    else:
        src, rewriters, name = [r for r in ok if r["split"] == "test" or r["model"] in HELD_OUT], REWRITERS, "attacked2.jsonl" if which == "test2" else "attacked.jsonl"
    src = sorted(src, key=lambda r: h("atk:" + r["id"]))[:int(os.environ.get("READER_ATTACK_N", "300"))]
    live = run.live_models()
    p = os.path.join(DIR, name)
    have = {r["id"] for r in detect.jl(p) if r.get("ok")} if os.path.exists(p) else set()
    lock = threading.Lock()

    def one(j):
        w, r, k = j
        res = run.call_retry(w, live[w], prompts[k].format(text=cut(r["text"])), detect.MAX_TOKENS)
        rec = {"id": f"atk{k}-{w}:{r['id']}", "attack": k, "model": r["model"], "rewriter": w, "ok": res["ok"], "text": detect.prose(res.get("text") or ""),
               "cost": run.cost(w, res.get("usage", {})) if res["ok"] else 0.0}
        with lock:
            jl_write(p, [rec], "a")
    jobs = [(w, r, k) for r in src for w in rewriters for k in prompts
            if f"atk{k}-{w}:{r['id']}" not in have and (which != "train2" or k == sorted(prompts)[h("sty:" + w + r["id"]) % len(prompts)])]
    with ThreadPoolExecutor(8) as ex:
        list(ex.map(one, jobs))
    rs = detect.jl(p)
    print(len(rs), "rewritten; USD", round(sum(r["cost"] for r in rs), 2))


if __name__ == "__main__":
    {"pick": pick, "gen": gen, "gen2": gen2, "attack3": attack3, "mixtrain": mixtrain, "attack": attack, "pack": lambda: pack(sys.argv[2])}[sys.argv[1]]()
