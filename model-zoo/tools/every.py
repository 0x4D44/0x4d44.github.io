#!/usr/bin/env python3
"""Three follow-ups to the technical-prose test (techdoc.py) and the unseen-model test (attrib.py).

    every.py embed    embed what the tests below need that is not yet embedded (canonical text)
    every.py          run all three and write ../site/every.json

ranges  95% ranges for the headline numbers of the clean technical prose (resampling whole documents) and of the
        models that never trained the detector (Wilson intervals: each text is on its own topic).
noise   Is it the scanning? The clean RFC and PEP passages, human and model, with scanner-style errors added at
        two rates, scored by the detector trained on every text, at the published line.
all     One detector shown every kind of writing we have: the original texts, the fresh encyclopedia and news
        passages, the essays and abstracts of Liang et al. 2023, the technical books, the RFCs and PEPs, the model
        abstracts and technical passages, and the newer models that never trained it (attrib.NEW). Held out five ways by writer
        (a model, a document, a book, a group of ten writers) and five by topic: each text is scored by a detector
        that never saw its writer or its topic. One line passes 2% of all the human texts; every kind is then read
        off it, with ranges from resampling writers.
"""
import json
import math
import os
import random
import re
import sys
import hashlib

import numpy as np

import attrib
import detect
import stories
import techdoc

LEVELS = (0.01, 0.05)
BOOT = 1000
r4 = stories.r4


def wilson(k, n, z=1.96):
    if not n:
        return None
    p = k / n
    d = 1 + z * z / n
    c = (p + z * z / (2 * n)) / d
    h = z * math.sqrt(p * (1 - p) / n + z * z / (4 * n * n)) / d
    return [r4(max(0.0, c - h)), r4(min(1.0, c + h))]


def boot(hit, groups, rng):
    """95% range of a rate, resampling whole groups."""
    by = {}
    for k, g in enumerate(groups):
        by.setdefault(g, []).append(k)
    keys = sorted(by)
    hit = np.asarray(hit, dtype=float)
    d = [np.mean(hit[np.concatenate([by[keys[j]] for j in rng.integers(0, len(keys), len(keys))])]) for _ in range(BOOT)]
    return [r4(float(np.percentile(d, 2.5))), r4(float(np.percentile(d, 97.5)))]


# ---- scanner-style errors ----------------------------------------------------------------------------------------

SWAPS = (("l", "1"), ("I", "l"), ("O", "0"), ("rn", "m"), ("m", "rn"), ("e", "c"), ("h", "b"), ("fi", "f i"), ("cl", "d"))


def scan_noise(text, rate, seed):
    """Each word, with chance rate, gets one scanner error: a letter misread, two words run together, a word
    broken by a stray space, or a line-end hyphen left in."""
    rng = random.Random(seed)
    w = text.split()
    out = []
    for k, x in enumerate(w):
        if rng.random() < rate and len(x) > 3:
            kind = rng.randrange(4)
            if kind == 0:
                opts = [(a, b) for a, b in SWAPS if a in x]
                if opts:
                    a, b = rng.choice(opts)
                    x = x.replace(a, b, 1)
            elif kind == 1 and out:
                out[-1] = out[-1] + x
                continue
            elif kind == 2:
                c = rng.randrange(1, len(x) - 1)
                x = x[:c] + " " + x[c:]
            else:
                c = rng.randrange(2, len(x) - 1)
                x = x[:c] + "- " + x[c:]
        out.append(x)
    return " ".join(out)


def clean_rows():
    emb = detect.read_json(detect.emb_path("techdoc"))
    hum, mod, bk = techdoc.side("clean", emb)
    return hum, mod, bk, emb


def noisy(rows, key):
    return [(f"noise{lv}:{key(r)}", scan_noise(detect.canon(r["text"]), lv, int(hashlib.sha1(key(r).encode()).hexdigest(), 16) % 2**32))
            for lv in LEVELS for r in rows]


# ---- every kind, one detector ------------------------------------------------------------------------------------

def extra_items():
    """Everything beyond detect.load(): (item, embedding source, embedding key)."""
    d = detect.DATA
    out = []
    for name, kind in (("holdout-wiki.jsonl", "wiki-fresh"), ("holdout2-wiki.jsonl", "wiki-fresh"), ("holdout-news.jsonl", "news-fresh")):
        p = os.path.join(d, "human", name)
        for k, r in enumerate(detect.jl(p) if os.path.exists(p) else []):
            out.append(({"id": r["id"], "group": "h:%s-%d" % (name, k // 10), "kind": kind, "y": 0, "topic": r["id"], "text": detect.canon(r["text"])}, "whole", r["id"]))
    bp = os.path.join(d, "human", "bias.jsonl")
    brs = [r for r in detect.jl(bp) if r["kind"] in ("toefl", "college", "abstract")] if os.path.exists(bp) else []
    for k, r in enumerate(brs):
        out.append(({"id": r["id"], "group": "h:bias-%s-%d" % (r["kind"], k // 10), "kind": r["kind"], "y": 0, "topic": r["id"], "text": detect.canon(r["text"])}, "every", r["id"]))
    ap = os.path.join(d, "bias-abstracts.jsonl")
    for r in (detect.jl(ap) if os.path.exists(ap) else []):
        if r.get("ok") and (r.get("text") or "").strip():
            i = f"abs:{r['model']}:{r['topic']}"
            out.append(({"id": i, "model": r["model"], "group": detect.model_group(r["model"]), "kind": "abstract", "y": 1, "topic": r["topic"],
                         "text": detect.canon(detect.prose(r["text"]))}, "every", i))
    for kind, label in (("books", "techbook"), ("clean", "techclean")):
        _, hp, _, tp = techdoc.paths(kind=kind)
        if not os.path.exists(tp):
            continue
        for r in detect.jl(hp):
            out.append(({"id": r["id"], "group": r["group"], "kind": label, "y": 0, "topic": r["id"], "text": detect.canon(r["text"])}, "techdoc", r["id"]))
        for r in techdoc.read(tp).values():
            out.append(({"id": "m:" + r["id"], "model": r["model"], "group": detect.model_group(r["model"]), "kind": label, "y": 1, "topic": r["topic"],
                         "text": detect.canon(r["text"])}, "techdoc", "m:" + r["id"]))
    for r in attrib.rows():
        i = detect.gen_id(r)
        out.append(({"id": "new:" + i, "model": r["model"], "group": detect.model_group(r["model"]), "kind": r["set"], "y": 1, "topic": r["topic"],
                     "text": detect.canon(detect.prose(r["text"]))}, "attrib", i))
    return out


def embed():
    hum, mod, _, _ = clean_rows()
    todo = noisy(hum, lambda r: r["id"]) + noisy(mod, lambda r: "m:" + r["id"])
    todo += [(key, it["text"]) for it, src, key in extra_items() if src == "every"]
    detect.embed_into(detect.emb_path("every"), todo, "every")


def fold5(s):
    return int(hashlib.sha1(("g" + s).encode()).hexdigest(), 16) % 5


def every(items, x, st, t, rng):
    embs = {k: detect.read_json(detect.emb_path(k)) for k in ("whole", "every", "techdoc", "attrib")}
    ex = [(it, embs[src][key]) for it, src, key in extra_items() if key in embs[src]]
    base_kind = {"reddit": "stories", "gutenberg": "stories", "author": "essays", "wiki": "wiki", "news": "news"}
    set_kind = {"base": "stories", "wp": "stories", "essay": "essays", "nf": "wiki", "news": "news"}
    al = []
    for it in items:
        k = base_kind.get(it["kind"]) if it["y"] == 0 else set_kind.get(it["set"])
        al.append(dict(it, kind=k))
    for it, _ in ex:
        k = {"nf": "wiki", "wp": "stories", "essay": "essays"}.get(it["kind"], it["kind"])
        if it["kind"] in ("wiki-fresh", "news-fresh"):
            k = it["kind"]
        al.append(dict(it, kind=k))
    X = np.vstack([x, np.array([e for _, e in ex], dtype=float)])
    S = np.vstack([st, np.array([detect.style_vec(it["text"]) for it, _ in ex], dtype=float)])
    y = np.array([it["y"] for it in al], dtype=float)
    gf = np.array([fold5(it["group"]) for it in al])
    tf = np.array([-1 if it["topic"] is None else detect.topic_fold(it["topic"]) for it in al])
    s = np.full(len(al), np.nan)
    for g in range(5):
        for f in range(5):
            te = (gf == g) & ((tf == f) | ((tf == -1) & (f == 0)))
            tr = (gf != g) & (tf != f)
            if te.any():
                s[te] = detect.fit_detector(X[tr], S[tr], y[tr])(X[te], S[te])
    hum = y == 0
    line = float(np.sort(s[hum])[::-1][int(detect.FALSE_ALARMS * hum.sum())])
    groups = [it["group"] for it in al]
    out = {"line": r4(line), "n": len(al), "n_human": int(hum.sum()), "n_model": int((~hum).sum()), "kinds": {}}
    for k in sorted({it["kind"] for it in al}):
        row = {}
        for lab, sel in (("false_alarms", hum), ("caught", ~hum)):
            ix = [i for i, it in enumerate(al) if it["kind"] == k and sel[i]]
            if ix:
                hit = s[ix] > line
                row[lab] = r4(float(hit.mean()))
                row[lab + "_range"] = boot(hit, [groups[i] if lab == "false_alarms" else al[i]["topic"] or al[i]["id"] for i in ix], rng)
                row["n_" + ("human" if lab == "false_alarms" else "model")] = len(ix)
        out["kinds"][k] = row
    newm = [i for i, it in enumerate(al) if it["id"].startswith("new:")]
    out["new_models_caught"] = r4(float(np.mean(s[newm] > line))) if newm else None
    out["caught_all"] = r4(float(np.mean(s[~hum] > line)))
    out["auc"] = r4(detect.auc(s[hum], s[~hum]))
    return out


def main():
    rng = np.random.default_rng(detect.SEED)
    items, x = detect.load()
    st = detect.style_matrix(items)
    y = np.array([it["y"] for it in items], dtype=float)
    t = detect.read_json(os.path.join(detect.ROOT, "site", "audit.json"))["current"]["line"]
    f = detect.fit_detector(x, st, y)
    out = {"line": t}
    # ranges: the clean technical prose, as trained
    hum, mod, bk, emb = clean_rows()
    hx, hs = techdoc.mats(hum, emb, lambda r: r["id"])
    mx, ms = techdoc.mats(mod, emb, lambda r: "m:" + r["id"])
    sh, sm = f(hx, hs), f(mx, ms)
    TD = detect.read_json(os.path.join(detect.ROOT, "site", "techdoc.json"))
    C = TD["clean"]
    kept = round(C["fix"]["after"]["false_alarms"] * C["fix"]["n_kept"]["human"])
    out["clean"] = {"false_alarms": r4(float(np.mean(sh > t))), "false_alarms_range": boot(sh > t, [h["book"] for h in hum], rng),
                    "caught": r4(float(np.mean(sm > t))), "caught_range": boot(sm > t, [bk[r["topic"]] for r in mod], rng),
                    "fix_false_alarms_range": wilson(kept, C["fix"]["n_kept"]["human"]),
                    "books_false_alarms_range": wilson(round(TD["before"]["false_alarms"] * TD["n_human"]), TD["n_human"]),
                    "after_books_false_alarms_range": wilson(round(C["after_books"]["false_alarms"] * C["n_human"]), C["n_human"])}
    AT = detect.read_json(os.path.join(detect.ROOT, "site", "attrib.json"))["detector"]
    out["unseen"] = {blk: {m: wilson(round(v["caught"] * v["n"]), v["n"]) for m, v in AT[blk].items()}
                     for blk in ("new", "trained_model_out", "trained_maker_out")}
    # noise
    ne = detect.read_json(detect.emb_path("every"))
    out["noise"] = {"levels": list(LEVELS), "human": {"0": r4(float(np.mean(sh > t)))}, "model": {"0": r4(float(np.mean(sm > t)))}}
    for lv in LEVELS:
        for side, rows, key in (("human", hum, lambda r: r["id"]), ("model", mod, lambda r: "m:" + r["id"])):
            pairs = noisy(rows, key)
            pairs = [(i, tx) for i, tx in pairs if i.startswith(f"noise{lv}:") and i in ne]
            sc = f(np.array([ne[i] for i, _ in pairs], dtype=float), np.array([detect.style_vec(tx) for _, tx in pairs], dtype=float))
            out["noise"][side][str(lv)] = r4(float(np.mean(sc > t)))
    # scanned-book error rate, for scale: words with a character no clean text has, or a digit inside letters
    bh, _, _ = techdoc.side("books", emb)
    odd = lambda w: bool(re.search(r"[a-z][0-9]|[0-9][a-z]|[^\x00-\x7f]", w))
    scanned = [h for h in bh if h["year"] < 2007]
    words = [w for h in scanned for w in h["text"].split()]
    out["noise"]["scanned_odd_words"] = r4(sum(map(odd, words)) / len(words))
    cw = [w for h in hum for w in h["text"].split()]
    out["noise"]["clean_odd_words"] = r4(sum(map(odd, cw)) / len(cw))
    print(json.dumps(out, indent=1), flush=True)
    if "quick" not in sys.argv:
        out["all"] = every(items, x, st, t, rng)
    p = os.path.join(detect.ROOT, "site", "every.json")
    with open(p, "w") as fo:
        json.dump(out, fo, indent=1)
    print(json.dumps(out.get("all"), indent=1))


if __name__ == "__main__":
    {"embed": embed}.get(sys.argv[1] if len(sys.argv) > 1 else "", main)()
