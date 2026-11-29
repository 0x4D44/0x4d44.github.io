#!/usr/bin/env python3
"""Probes of the detector: does its verdict survive an edit, or a writer who is trying?

  probe.py gen     polish: two cheap models (GPT-4o mini, Claude Haiku 4.5) correct (light) or rewrite (heavy)
                   40 human texts and 40 model texts of each matched kind (Reddit stories, Wikipedia, BBC news).
                   evade: four models write for 25 of the Reddit prompts and 25 of the BBC headlines, told to
                   make it read as a person's writing. Resumable; hard cap PROBE_BUDGET (default USD 6).
                   Text made from human writing goes to ../data/human/probe.jsonl (out of git, like the human
                   texts); the rest to ../data/probe.jsonl.
  probe.py mix     mixed texts, no model call: the opening of a human text on a topic run into the close of a
                   model text on the same topic, with 25%, 50% or 75% of the words the model's, for every matched
                   model text with a human text on its topic (to ../data/human/probe.jsonl)
  probe.py academic  model-written abstracts to match the human CS224N abstracts of corpus.py bias: a cheap
                   model gives each human abstract a short title (to ../data/human/bias-titles.jsonl, out of
                   git), then four models each write an abstract for every title (to ../data/bias-abstracts.jsonl)
  probe.py embed   embed them (text-embedding-3-small) into ../data/embeddings/probe.json

detect.py scores every probe text with the very detector that scored its source text (the one that never saw
the source's writer or topic), so before and after differ only in the text.
"""
import json
import os
import random
import sys
import threading

import detect

POLISHERS = ["gpt-4o-mini", "claude-haiku-4-5-20251001"]
LEVELS = {
    "light": "Fix any spelling, grammar and punctuation mistakes in this passage. Change as little as possible. "
             "Reply with only the corrected passage.\n\n{text}",
    "heavy": "Improve the writing of this passage so it reads more clearly and smoothly. Keep its meaning and "
             "about its length. Reply with only the revised passage.\n\n{text}",
}
EVADERS = ["gpt-4.1", "gpt-5", "claude-haiku-4-5-20251001", "claude-sonnet-4-6"]
EVADE = ("\n\nMake it read as if a person wrote it, not an AI: avoid the habits people have come to "
         "associate with AI writing.")
N_POLISH, N_EVADE = 40, 25
BUDGET = float(os.environ.get("PROBE_BUDGET", "6.0"))
MAX_TOKENS = 4000


def paths(data_dir=None):
    d = data_dir or detect.DATA
    return os.path.join(d, "human", "probe.jsonl"), os.path.join(d, "probe.jsonl")


def rows(data_dir=None):
    """Every probe text: {id, probe, level, by, src, text}; the last record per id wins."""
    out = {}
    for p in paths(data_dir):
        for r in detect.jl(p) if os.path.exists(p) else []:
            if r.get("ok") and (r.get("text") or "").strip():
                out[r["id"]] = r
    return list(out.values())


def sources(items):
    """The texts to polish: 40 of each matched kind, human and model, the same draw every time."""
    rnd = random.Random(detect.SEED + 21)
    pick = []
    for y, sets in ((0, {"reddit": "wp", "wiki": "nf", "news": "news"}), (1, {"wp": "wp", "nf": "nf", "news": "news"})):
        for key, s in sets.items():
            pool = sorted((it for it in items if it["y"] == y and it["topic"] is not None
                           and (it["kind"] == key if y == 0 else it["set"] == key)), key=lambda it: it["id"])
            pick += [(s, it) for it in rnd.sample(pool, min(N_POLISH, len(pool)))]
    return pick


def jobs(items):
    out = []
    for s, it in sources(items):
        for by in POLISHERS:
            for lv, tmpl in LEVELS.items():
                out.append({"id": f"polish:{lv}:{by}:{it['id']}", "probe": "polish", "level": lv, "by": by,
                            "src": it["id"], "set": s, "human": it["y"] == 0, "prompt": tmpl.format(text=it["text"])})
    js = {(k, t): p for k, t, _, p in detect.jobs() if k in ("wp", "news")}
    for kind in ("wp", "news"):
        topics = sorted({t for k, t in js if k == kind})[:N_EVADE]
        for m in EVADERS:
            for t in topics:
                src = next((it["id"] for it in items if it.get("model") == m and it["set"] == kind and it["topic"] == t), None)
                if src:
                    out.append({"id": f"evade:{m}:{t}", "probe": "evade", "level": "evade", "by": m, "src": src,
                                "set": kind, "human": False, "prompt": js[(kind, t)] + EVADE})
    return out


def gen():
    from concurrent.futures import ThreadPoolExecutor
    import corpus
    import run
    items, _ = detect.load()
    live = run.live_models()
    hp, mp = paths()
    done = {r["id"] for r in rows()}
    spent = sum(r.get("cost", 0) for p in paths() if os.path.exists(p) for r in detect.jl(p))
    todo = [j for j in jobs(items) if j["id"] not in done]
    lock, acc = threading.Lock(), {"spent": spent, "reserved": 0.0}
    print(f"{len(todo)} calls; spent USD {spent:.2f} of {BUDGET:.2f}", flush=True)

    def one(j):
        (pi, po), _ = run.price(j["by"])
        worst = (len(j["prompt"]) / 3 * pi + MAX_TOKENS * po) / 1e6
        with lock:
            if acc["spent"] + acc["reserved"] + worst > BUDGET:
                return "budget"
            acc["reserved"] += worst
        r = run.call_retry(j["by"], live[j["by"]], j["prompt"], MAX_TOKENS)
        if r.get("text"):
            r["text"] = detect.prose(r["text"])
            if j["set"] == "news":
                r["text"] = corpus.unbrand(r["text"])
        c = run.cost(j["by"], r.get("usage", {})) if r["ok"] else 0.0
        rec = {k: v for k, v in j.items() if k != "prompt"}
        rec.update({"cost": c, "ts": run.time.time(), **r})
        with lock:
            acc["reserved"] -= worst
            acc["spent"] += c
            with open(hp if j["human"] else mp, "a") as f:
                f.write(json.dumps(rec, ensure_ascii=False) + "\n")
        return "ok" if r["ok"] else "fail %s %s" % (j["by"], r.get("error", "")[:100])

    with ThreadPoolExecutor(12) as ex:
        for k, res in enumerate(ex.map(one, todo), 1):
            if res != "ok":
                print("  ", res, flush=True)
            if k % 100 == 0:
                print(f"  {k}/{len(todo)} spent USD {acc['spent']:.2f}", flush=True)
    print(f"done; spent USD {acc['spent']:.2f}", flush=True)


MIX = (0.25, 0.5, 0.75)


def mix():
    """Splice by words, human first. Each mix is scored by the detector that scored its model source: that
    detector never saw the topic, so it never saw the human source either."""
    items, _ = detect.load()
    hum = {it["topic"]: it for it in items if it["y"] == 0 and it["topic"] is not None}
    hp, _ = paths()
    with open(hp, "a") as f:
        for it in items:
            if it["y"] == 1 and it["set"] in ("wp", "nf", "news") and it["topic"] in hum:
                hw, mw = hum[it["topic"]]["text"].split(), it["text"].split()
                n = min(len(hw), len(mw))
                for share in MIX:
                    k = int(round(n * share))
                    f.write(json.dumps({"id": f"mix:{share}:{it['id']}", "probe": "mix", "level": f"{round(share * 100)}%",
                                        "by": None, "src": it["id"], "set": it["set"], "human": False, "ok": True, "cost": 0.0,
                                        "text": " ".join(hw[:n - k] + mw[len(mw) - k:])}, ensure_ascii=False) + "\n")


TITLE_PROMPT = "Give this student project abstract a short title of 5 to 10 words. Reply with only the title.\n\n{text}"
ABSTRACT_PROMPT = ("Write the abstract of a Stanford CS224N (natural language processing) student project titled \"{title}\". "
                   "About 150 words. Reply with only the abstract.")
ACADEMIC = ["gpt-4.1", "gpt-5", "claude-haiku-4-5-20251001", "claude-sonnet-4-6"]


def academic():
    import run
    from concurrent.futures import ThreadPoolExecutor
    live = run.live_models()
    d = detect.DATA
    human = [r for r in detect.jl(os.path.join(d, "human", "bias.jsonl")) if r["kind"] == "abstract"]
    tp = os.path.join(d, "human", "bias-titles.jsonl")
    titles = {r["id"]: r["title"] for r in detect.jl(tp)} if os.path.exists(tp) else {}
    lock = threading.Lock()

    def title(r):
        out = run.call_retry("gpt-4o-mini", live["gpt-4o-mini"], TITLE_PROMPT.format(text=r["text"]), 60)
        if out.get("text"):
            t = out["text"].strip().strip('"').strip()
            with lock, open(tp, "a") as f:
                f.write(json.dumps({"id": r["id"], "title": t, "cost": run.cost("gpt-4o-mini", out.get("usage", {}))}) + "\n")
            titles[r["id"]] = t
    with ThreadPoolExecutor(8) as ex:
        list(ex.map(title, [r for r in human if r["id"] not in titles]))
    ap = os.path.join(d, "bias-abstracts.jsonl")
    have = {(r["model"], r["topic"]) for r in detect.jl(ap) if r.get("ok")} if os.path.exists(ap) else set()
    todo = [(m, i) for i in sorted(titles) for m in ACADEMIC if (m, i) not in have]
    spent = sum(r.get("cost", 0) for p in (*paths(), ap, tp) if os.path.exists(p) for r in detect.jl(p))
    print(f"{len(todo)} abstracts to write; probes so far USD {spent:.2f} of {BUDGET:.2f}", flush=True)
    if spent > BUDGET - 3:
        print("over budget")
        return

    def one(job):
        m, i = job
        r = run.call_retry(m, live[m], ABSTRACT_PROMPT.format(title=titles[i]), MAX_TOKENS)
        if r.get("text"):
            r["text"] = detect.prose(r["text"])
        rec = {"set": "abstract", "model": m, "topic": i, "sample": 0, "cost": run.cost(m, r.get("usage", {})) if r["ok"] else 0.0, **r}
        with lock, open(ap, "a") as f:
            f.write(json.dumps(rec, ensure_ascii=False) + "\n")
        return r["ok"]
    with ThreadPoolExecutor(12) as ex:
        ok = sum(ex.map(one, todo))
    print(f"wrote {ok} of {len(todo)}")


def embed():
    detect.embed_into(os.path.join(detect.DATA, "embeddings", "probe.json"), [(r["id"], r["text"]) for r in rows()], "probe")


if __name__ == "__main__":
    {"gen": gen, "mix": mix, "academic": academic, "embed": embed}[sys.argv[1]]()
