#!/usr/bin/env python3
"""The same-facts test: is the news and encyclopedia catch partly the detector spotting a writer who knew no facts?

The matched model texts were written from a headline or title alone; the human passages come from inside real
articles. Here a cheap model lists the facts in each of the 50 matched BBC passages and 50 matched Wikipedia
passages, four models write again from the title plus that list, and each new text is scored by the very detector
that scored the same model's headline-only text on that topic (trained without that model and that topic), so the
pair differs only in what the writer was told. Copying is checked by 5-gram overlap with the human passage.

    facts.py gen      fact lists (gpt-4o-mini) and the four models' texts; resumable, hard cap FACTS_BUDGET (USD 4)
    facts.py embed    embed them (canonical text, text-embedding-3-small)
    facts.py          score, and write ../site/facts.json
Fact lists and texts are made from human writing, so they stay out of git (../data/human/).
"""
import json
import os
import sys
import threading

import numpy as np

import detect
import stories

WRITERS = ["gpt-4.1", "gpt-5", "claude-haiku-4-5-20251001", "claude-sonnet-4-6"]
FACT_PROMPT = ("List the facts in this passage as short bullet points: who, what, where, when, and any numbers. "
               "One fact per line, in your own words; do not copy its sentences. Reply with only the list.\n\n{text}")
WITH_FACTS = "\n\nBase it on these facts:\n{facts}"
BUDGET = float(os.environ.get("FACTS_BUDGET", "4.0"))
MAX_TOKENS = 4000
N_GRAM = 5


def paths(d=None):
    d = d or detect.DATA
    return os.path.join(d, "human", "facts-lists.jsonl"), os.path.join(d, "human", "facts-texts.jsonl")


def sources(items):
    """The human passages the models matched: (set, topic, title, passage)."""
    hum = {it["id"]: it for it in items if it["y"] == 0 and it["topic"] is not None and it["kind"] in ("news", "wiki")}
    titles = {r["id"]: r["title"] for name in ("news.jsonl", "wikipedia.jsonl")
              for r in detect.jl(os.path.join(detect.DATA, "human", name))}
    return [("news" if it["kind"] == "news" else "nf", t, titles[t], it["text"]) for t, it in sorted(hum.items())]


def read(p):
    out = {}
    for r in detect.jl(p) if os.path.exists(p) else []:
        if r.get("ok") and (r.get("text") or "").strip():
            out[r["id"]] = r
    return out


def gen():
    import run
    from concurrent.futures import ThreadPoolExecutor
    items, _ = detect.load(need_emb=False)
    live = run.live_models()
    lp, tp = paths()
    lock, acc = threading.Lock(), {"spent": sum(r.get("cost", 0) for p in (lp, tp) if os.path.exists(p) for r in detect.jl(p))}
    src = sources(items)
    lists = read(lp)

    def call(model, prompt, rec, path):
        r = run.call_retry(model, live[model], prompt, MAX_TOKENS)
        c = run.cost(model, r.get("usage", {})) if r["ok"] else 0.0
        if r.get("text"):
            r["text"] = detect.prose(r["text"])
        with lock:
            acc["spent"] += c
            with open(path, "a") as f:
                f.write(json.dumps({**rec, "cost": c, **r}, ensure_ascii=False) + "\n")
        return r

    todo = [(s, t, ti, x) for s, t, ti, x in src if t not in lists]
    with ThreadPoolExecutor(8) as ex:
        list(ex.map(lambda j: call("gpt-4o-mini", FACT_PROMPT.format(text=j[3]), {"id": j[1], "set": j[0]}, lp), todo))
    lists = read(lp)
    have = read(tp)
    base = {(k, t): p for k, t, _, p in detect.jobs() if k in ("news", "nf")}
    jobs = [(m, s, t) for s, t, _, _ in src for m in WRITERS if t in lists and f"{m}:{t}" not in have and (s, t) in base]
    print(f"{len(jobs)} texts to write; spent USD {acc['spent']:.2f} of {BUDGET:.2f}", flush=True)

    def one(j):
        m, s, t = j
        if acc["spent"] > BUDGET:
            return "budget"
        r = call(m, base[(s, t)] + WITH_FACTS.format(facts=lists[t]["text"]), {"id": f"{m}:{t}", "model": m, "set": s, "topic": t}, tp)
        return "ok" if r["ok"] else "fail %s %s" % (m, r.get("error", "")[:100])
    with ThreadPoolExecutor(12) as ex:
        for res in ex.map(one, jobs):
            if res != "ok":
                print("  ", res, flush=True)
    print(f"done; spent USD {acc['spent']:.2f}", flush=True)


def texts():
    import corpus
    out = []
    for r in read(paths()[1]).values():
        t = corpus.unbrand(r["text"]) if r["set"] == "news" else r["text"]
        out.append({**r, "text": t})
    return out


def embed():
    detect.embed_into(detect.emb_path("facts"), [("facts:" + r["id"], detect.canon(r["text"])) for r in texts()], "facts")


def grams(text):
    w = stories.tokenize(stories.norm(detect.canon(text)).lower())
    return {tuple(w[i:i + N_GRAM]) for i in range(len(w) - N_GRAM + 1)}


def overlap(text, source):
    g = grams(text)
    return len(g & grams(source)) / max(len(g), 1)


def drop_range(fr, ix, s_h, s_f, t, n=1000):
    """95% range of the fall in catch, resampling whole topics (each topic's pairs move together)."""
    by = {}
    for k in ix:
        by.setdefault(fr[k]["topic"], []).append(k)
    topics = sorted(by)
    rng = np.random.default_rng(detect.SEED)
    d = []
    for _ in range(n):
        kk = np.concatenate([by[topics[j]] for j in rng.integers(0, len(topics), len(topics))])
        d.append(np.mean(s_h[kk] > t) - np.mean(s_f[kk] > t))
    return [stories.r4(float(np.percentile(d, 2.5))), stories.r4(float(np.percentile(d, 97.5)))]


def score():
    items, x = detect.load()
    st = detect.style_matrix(items)
    y = np.array([it["y"] for it in items], dtype=float)
    emb = detect.read_json(detect.emb_path("facts"))
    fr = [r for r in texts() if "facts:" + r["id"] in emb]
    head = {(it["model"], it["topic"]): i for i, it in enumerate(items) if it["y"] == 1 and it["set"] in ("news", "nf")}
    fr = [r for r in fr if (r["model"], r["topic"]) in head]
    fx = np.array([emb["facts:" + r["id"]] for r in fr], dtype=float)
    fs = np.array([detect.style_vec(r["text"]) for r in fr], dtype=float)
    hi = np.array([head[(r["model"], r["topic"])] for r in fr])
    s_f, s_h = np.full(len(fr), np.nan), np.full(len(fr), np.nan)
    for train, test in detect.splits(items, list(range(len(items)))):
        sel = np.flatnonzero(np.isin(hi, test))
        if len(sel):
            f = detect.fit_detector(x[train], st[train], y[train])
            s_f[sel] = f(fx[sel], fs[sel])
            s_h[sel] = f(x[hi[sel]], st[hi[sel]])
    t = detect.read_json(os.path.join(detect.ROOT, "site", "audit.json"))["current"]["line"]   # the published pooled 2% line
    hum = {it["topic"]: it["text"] for it in items if it["y"] == 0 and it["topic"] is not None}
    lists = read(paths()[0])
    out = {"line": t, "writers": WRITERS, "n_gram": N_GRAM}
    for s in ("news", "nf"):
        ix = [k for k, r in enumerate(fr) if r["set"] == s]
        ov_f = [overlap(fr[k]["text"], hum[fr[k]["topic"]]) for k in ix]
        ov_h = [overlap(items[hi[k]]["text"], hum[fr[k]["topic"]]) for k in ix]
        ov_l = [overlap(lists[t_]["text"], hum[t_]) for t_ in {fr[k]["topic"] for k in ix} if t_ in lists]
        low = [k for k, o in zip(ix, ov_f) if o <= np.median(ov_f)]
        out[s] = {"n": len(ix), "topics": len({fr[k]["topic"] for k in ix}),
                  "caught_headline": stories.r4(float(np.mean(s_h[ix] > t))), "caught_facts": stories.r4(float(np.mean(s_f[ix] > t))),
                  "median_headline": stories.r4(float(np.median(s_h[ix]))), "median_facts": stories.r4(float(np.median(s_f[ix]))),
                  "drop_range": drop_range(fr, ix, s_h, s_f, t),
                  "caught_facts_low_overlap": stories.r4(float(np.mean(s_f[low] > t))),
                  "overlap_facts": stories.r4(float(np.median(ov_f))), "overlap_headline": stories.r4(float(np.median(ov_h))),
                  "overlap_lists": stories.r4(float(np.median(ov_l))) if ov_l else None,
                  "words_facts": int(np.median([len(fr[k]["text"].split()) for k in ix])),
                  "words_headline": int(np.median([len(items[hi[k]]["text"].split()) for k in ix])),
                  "models": {m: {"headline": stories.r4(float(np.mean([s_h[k] > t for k in ix if fr[k]["model"] == m]))),
                                 "facts": stories.r4(float(np.mean([s_f[k] > t for k in ix if fr[k]["model"] == m])))}
                             for m in WRITERS if any(fr[k]["model"] == m for k in ix)}}
    out["cost"] = round(sum(r.get("cost", 0) for p in paths() if os.path.exists(p) for r in detect.jl(p)), 4)
    p = os.path.join(detect.ROOT, "site", "facts.json")
    with open(p, "w") as f:
        json.dump(out, f, indent=1)
    print(json.dumps(out, indent=1))


if __name__ == "__main__":
    {"gen": gen, "embed": embed}.get(sys.argv[1] if len(sys.argv) > 1 else "", score)()
