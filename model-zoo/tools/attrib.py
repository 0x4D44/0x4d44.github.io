#!/usr/bin/env python3
"""Can the detector's features tell the models apart, not just from people?

The topic-matched set has 180 texts from each of eight models on the same prompts. Two more models write the same
180, Claude Haiku 5.5 and Claude Sonnet 5.5, so two pairs differ by generation within one tier (Haiku 4.5 and 5.5;
Sonnet 4.6 and 5.5). Opus 4.5 and Sonnet 4.5 were retired before this ran. The new texts only serve this test: they never train the detector.

Every text is classified by a model that never saw its topic (five topic folds, as detect.splits): one-vs-rest
logistic regressions on the embedding and on the style counts, blended as the detector blends them.

    attrib.py gen      the two models' texts (resumable; hard cap ATTRIB_BUDGET, USD 4)
    attrib.py embed    embed them (canonical text, text-embedding-3-small)
    attrib.py          score, and write ../site/attrib.json
"""
import json
import os
import sys
import threading

import numpy as np

import detect
import stories

NEW = ["claude-haiku-5-5", "claude-sonnet-5-5"]
PAIRS = [("claude-haiku-4-5-20251001", "claude-haiku-5-5"), ("claude-sonnet-4-6", "claude-sonnet-5-5"),
         ("claude-opus-5-5", "claude-fable-5-2"), ("claude-sonnet-4-6", "claude-opus-5-5"),
         ("gpt-5", "gpt-6.2-sol"), ("gpt-4o-mini", "gpt-4.1")]
BUDGET = float(os.environ.get("ATTRIB_BUDGET", "4.0"))
BOOT = 1000


def out_path(d=None):
    return os.path.join(d or detect.DATA, "attrib.jsonl")


def rows(d=None):
    last = {}
    for r in detect.jl(out_path(d)) if os.path.exists(out_path(d)) else []:
        if r.get("ok") and (r.get("text") or "").strip():
            last[detect.gen_id(r)] = r
    return list(last.values())


def gen():
    from concurrent.futures import ThreadPoolExecutor
    import corpus
    import run
    live = run.live_models()
    titles = {r["id"]: detect.essay_title(r["article"]) for r in detect.jl(os.path.join(detect.DATA, "human", "author.jsonl"))}
    have = {(r["model"], r["set"], r["topic"], r["sample"]) for r in rows()}
    todo = [(m, j) for m in NEW for j in detect.jobs() if (m, j[0], j[1], j[2]) not in have]
    lock = threading.Lock()
    acc = {"spent": sum(r.get("cost", 0) for r in detect.jl(out_path())) if os.path.exists(out_path()) else 0.0}
    print(f"{len(todo)} calls; spent USD {acc['spent']:.2f} of {BUDGET:.2f}", flush=True)

    def one(job):
        m, (kind, topic, sample, prompt) = job
        if acc["spent"] > BUDGET:
            return "budget"
        r = run.call_retry(m, live[m], prompt, detect.MAX_TOKENS)
        if kind == "essay" and r.get("text"):
            r["text"] = detect.scrub(r["text"], titles.get(topic))
        if kind == "news" and r.get("text"):
            r["text"] = corpus.unbrand(r["text"])
        c = run.cost(m, r.get("usage", {})) if r["ok"] else 0.0
        with lock:
            acc["spent"] += c
            with open(out_path(), "a") as f:
                f.write(json.dumps({"set": kind, "model": m, "topic": topic, "sample": sample, "endpoint": live[m],
                                    "cost": c, "ts": run.time.time(), **r}, ensure_ascii=False) + "\n")
        return "ok" if r["ok"] else "fail %s %s" % (m, r.get("error", "")[:100])
    with ThreadPoolExecutor(8) as ex:
        for res in ex.map(one, todo):
            if res != "ok":
                print("  ", res, flush=True)
    print(f"done; spent USD {acc['spent']:.2f}", flush=True)


def embed():
    detect.embed_into(detect.emb_path("attrib"), [(detect.gen_id(r), detect.canon(detect.prose(r["text"]))) for r in rows()], "attrib")


def texts():
    """(model, set, topic, embedding, style row) for the eight models' matched texts and the two new ones."""
    items, x = detect.load()
    keep = [i for i, it in enumerate(items) if it["y"] == 1 and it["set"] != "base"]
    out = [(items[i]["model"], items[i]["set"], items[i]["topic"], x[i], detect.style_vec(items[i]["text"])) for i in keep]
    emb = detect.read_json(detect.emb_path("attrib")) if os.path.exists(detect.emb_path("attrib")) else {}
    for r in rows():
        if detect.gen_id(r) in emb:
            t = detect.canon(detect.prose(r["text"]))
            out.append((r["model"], r["set"], r["topic"], np.array(emb[detect.gen_id(r)]), detect.style_vec(t)))
    return out


def held_out(x, s, lab, fold, k):
    """P(class j) for every text and each of k classes, from one-vs-rest fits that never saw its topic fold."""
    p = np.zeros((len(lab), k))
    for f in sorted(set(fold)):
        tr, te = fold != f, fold == f
        for j in range(k):
            yj = (lab[tr] == j).astype(float)
            p[te, j] = detect.blend(detect.fit_logreg(x[tr], yj)(x[te]), detect.fit_logreg(s[tr], yj)(s[te]))
    return p


def topic_range(topics, hit, rng):
    """95% range of a hit rate, resampling whole topics."""
    by = {}
    for k, t in enumerate(topics):
        by.setdefault(t, []).append(k)
    keys = sorted(by)
    d = [np.mean(hit[np.concatenate([by[keys[j]] for j in rng.integers(0, len(keys), len(keys))])]) for _ in range(BOOT)]
    return [stories.r4(float(np.percentile(d, 2.5))), stories.r4(float(np.percentile(d, 97.5)))]


def score():
    t = texts()
    models = sorted({m for m, *_ in t})
    lab = np.array([models.index(m) for m, *_ in t])
    sets = np.array([s for _, s, *_ in t])
    topics = [tp for _, _, tp, *_ in t]
    fold = np.array([detect.topic_fold(tp) for tp in topics])
    x = np.array([r[3] for r in t], dtype=float)
    s = np.array([r[4] for r in t], dtype=float)
    fam = np.array([0 if m.startswith("gpt") else 1 for m in models])
    rng = np.random.default_rng(detect.SEED)
    pred = held_out(x, s, lab, fold, len(models)).argmax(1)
    hit = pred == lab
    cm = np.zeros((len(models), len(models)), int)
    for a, b in zip(lab, pred):
        cm[a, b] += 1
    out = {"models": models, "n": len(t), "per_model": int(np.bincount(lab).min()),
           "chance": stories.r4(1 / len(models)), "right": stories.r4(float(hit.mean())), "right_range": topic_range(topics, hit, rng),
           "family_right": stories.r4(float(np.mean(fam[pred] == fam[lab]))),
           "by_set": {k: stories.r4(float(hit[sets == k].mean())) for k in sorted(set(sets))},
           "confusion": cm.tolist()}
    # The family of a model it never saw: train gpt-vs-claude without that model, then classify its texts.
    fy = fam[lab]
    unseen = {}
    for j, m in enumerate(models):
        p = np.zeros(int((lab == j).sum()))
        te_all = lab == j
        for f in sorted(set(fold)):
            tr, te = (lab != j) & (fold != f), te_all & (fold == f)
            if te.any():
                p[(fold[te_all] == f)] = detect.blend(detect.fit_logreg(x[tr], fy[tr].astype(float))(x[te]),
                                                      detect.fit_logreg(s[tr], fy[tr].astype(float))(s[te]))
        unseen[m] = stories.r4(float(np.mean((p > 0.5) == bool(fam[j]))))
    out["family_unseen"] = unseen
    pairs = []
    for a, b in PAIRS:
        if a not in models or b not in models:
            continue
        sel = np.isin(lab, [models.index(a), models.index(b)])
        yy = (lab[sel] == models.index(b)).astype(float)
        p = held_out(x[sel], s[sel], yy.astype(int), fold[sel], 2)[:, 1]
        h = (p > 0.5) == (yy == 1)
        pairs.append({"a": a, "b": b, "right": stories.r4(float(h.mean())),
                      "range": topic_range([tp for tp, k in zip(topics, sel) if k], h, rng),
                      "auc": stories.r4(detect.auc(p[yy == 0], p[yy == 1]))})
    out["pairs"] = pairs
    out["cost"] = round(sum(r.get("cost", 0) for r in detect.jl(out_path())), 4) if os.path.exists(out_path()) else 0
    p = os.path.join(detect.ROOT, "site", "attrib.json")
    with open(p, "w") as f:
        json.dump(out, f, indent=1)
    print(json.dumps({k: v for k, v in out.items() if k != "confusion"}, indent=1))


if __name__ == "__main__":
    {"gen": gen, "embed": embed}.get(sys.argv[1] if len(sys.argv) > 1 else "", score)()
