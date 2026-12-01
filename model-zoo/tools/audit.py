"""The audit pass. Before building more on the detector, four checks on the numbers it already reports:
  - shape: can the way a text was prepared (length, line breaks, how it ends) tell the sides apart on its own,
    and does the detector hold up when both sides are typeset and cut the same way?
  - balance: the two classes weigh the same in training, but not genre by genre. Does matching the model
    side's genre mix to the human side's change the false alarms?
  - rewriters: two of the polishers are among the training models. Does the detector flag their rewrites of
    human text because it knows them?
  - intervals: group-bootstrap ranges on the headline numbers.
Reads the data detect.py reads (MZ_DATA), writes ../site/audit.json.

    python3 audit.py embed            # the canonical and mid-text cuts, once (about 4,800 texts, cents)
    python3 audit.py stage <name>     # one of STAGES; run them side by side, each caches its scores
    python3 audit.py                  # assemble what is cached into site/audit.json
"""
import os
import re
import json
import numpy as np

import detect
import stories

CUT_FROM, CUT_WORDS = 30, 150     # the mid-text cut: words 30..180, so both ends fall mid-sentence on both sides
BOOT = 1000
REWRITERS = ("gpt-4o-mini", "claude-haiku-4-5-20251001")


def genre(it):
    """Which writing task a text answers, the same for both sides."""
    if it["y"] == 0:
        return {"reddit": "stories", "gutenberg": "stories", "author": "essays", "wiki": "nf", "news": "news"}[it["kind"]]
    return {"base": "stories", "wp": "stories", "essay": "essays", "nf": "nf", "news": "news"}[it["set"]]


canon = detect.canon


def mid_cut(text):
    w = canon(text).split()
    a = CUT_FROM if len(w) >= CUT_FROM + CUT_WORDS else max(0, len(w) - CUT_WORDS)
    return " ".join(w[a:a + CUT_WORDS])


def shape_vec(text):
    """How a text was prepared, not how it was written."""
    t = text or ""
    w = t.split()
    paras = [p for p in re.split(r"\n\s*\n", t.strip()) if p.strip()]
    end = t.rstrip()[-1:] if t.strip() else ""
    return [len(w), t.count("\n"), len(paras), len(w) / max(len(paras), 1),
            float(end in ".!?\"'”’)"), float(bool(t.strip()) and t.strip()[0].islower()),
            sum(ord(c) > 127 for c in t) / max(len(t), 1), float(detect.TITLE_MARK in t)]


def fit(x, y, w=None):
    return detect.fit_logreg(x, y, weight=w)


def both(items, x, st, pool=None, w=None):
    pool = list(range(len(items))) if pool is None else pool
    return detect.blend(detect.cross_scores(items, x, pool, w), detect.cross_scores(items, st, pool, w))


def summary(items, s):
    """AUC per genre (human vs model of that genre), the pooled 2% line, the catch, and false alarms per kind."""
    n = len(items)
    hum = [i for i in range(n) if items[i]["y"] == 0 and not np.isnan(s[i])]
    mod = [i for i in range(n) if items[i]["y"] == 1 and not np.isnan(s[i])]
    t = float(np.sort(s[hum])[::-1][int(detect.FALSE_ALARMS * len(hum))])
    out = {"auc": stories.r4(detect.auc(s[hum], s[mod])), "line": stories.r4(t),
           "caught": stories.r4(float(np.mean(s[mod] > t))), "genres": {}, "humans_called_ai": {}}
    for g in ("stories", "essays", "nf", "news"):
        hh = [i for i in hum if genre(items[i]) == g]
        mm = [i for i in mod if genre(items[i]) == g]
        if hh and mm:
            out["genres"][g] = {"auc": stories.r4(detect.auc(s[hh], s[mm])), "caught": stories.r4(float(np.mean(s[mm] > t)))}
    for k in ("reddit", "gutenberg", "author", "wiki", "news"):
        ix = [i for i in hum if items[i]["kind"] == k]
        if ix:
            out["humans_called_ai"][k] = stories.r4(float(np.mean(s[ix] > t)))
    return out


def per_genre_lines(items, s):
    """Each genre with its own 2% line, set from that genre's human scores."""
    out = {}
    for g in ("stories", "essays", "nf", "news"):
        hh = [i for i, it in enumerate(items) if it["y"] == 0 and genre(it) == g]
        mm = [i for i, it in enumerate(items) if it["y"] == 1 and genre(it) == g]
        if hh and mm:
            t = float(np.sort(s[hh])[::-1][int(detect.FALSE_ALARMS * len(hh))])
            out[g] = {"n_human": len(hh), "line": stories.r4(t), "caught": stories.r4(float(np.mean(s[mm] > t)))}
    return out


def balance_weights(items):
    """Human rows weigh 1. Model rows are reweighted so the model side's genre mix matches the human side's,
    so knowing a text's genre says nothing about its label."""
    hum = [genre(it) for it in items if it["y"] == 0]
    mod = [genre(it) for it in items if it["y"] == 1]
    share_h = {g: hum.count(g) / len(hum) for g in set(hum)}
    share_m = {g: mod.count(g) / len(mod) for g in set(mod)}
    return np.array([1.0 if it["y"] == 0 else share_h.get(genre(it), 0) / share_m[genre(it)] for it in items]), share_h, share_m


def bootstrap(items, s, rng):
    """Resample whole groups (a model, a group of ten writers) with replacement; recompute the line and rates."""
    groups = sorted({it["group"] for it in items})
    by = {}
    for i, it in enumerate(items):
        by.setdefault(it["group"], []).append(i)
    keys = ["caught"] + ["fa_" + k for k in ("reddit", "gutenberg", "author", "wiki", "news")]
    draws = {k: [] for k in keys}
    for _ in range(BOOT):
        ix = np.concatenate([by[g] for g in rng.choice(groups, len(groups))])
        hum = [i for i in ix if items[i]["y"] == 0]
        mod = [i for i in ix if items[i]["y"] == 1]
        if not hum or not mod:
            continue
        t = float(np.sort(s[hum])[::-1][int(detect.FALSE_ALARMS * len(hum))])
        draws["caught"].append(np.mean(s[mod] > t))
        for k in keys[1:]:
            hk = [i for i in hum if items[i]["kind"] == k[3:]]
            if hk:
                draws[k].append(np.mean(s[hk] > t))
    return {k: [stories.r4(float(np.percentile(v, 2.5))), stories.r4(float(np.percentile(v, 97.5)))]
            for k, v in draws.items() if v}


def rewriters(items, x, st):
    """The probes' rewrites of human text, scored as detect.probes() does, and again by detectors trained
    without the two rewriting models' own texts."""
    import probe
    ep = detect.emb_path("probes")
    emb = detect.read_json(ep) if os.path.exists(ep) else {}
    idx = {it["id"]: i for i, it in enumerate(items)}
    pr = [r for r in probe.rows() if r["id"] in emb and r["src"] in idx and r.get("by") and items[idx[r["src"]]]["y"] == 0]
    if not pr:
        return None
    n = len(items)
    y = np.array([it["y"] for it in items], dtype=float)
    px = np.array([emb[r["id"]] for r in pr], dtype=float)
    ps = np.array([detect.style_vec(r["text"]) for r in pr], dtype=float)
    src = np.array([idx[r["src"]] for r in pr])
    out = {}
    for name, pool in (("all_models", list(range(n))),
                       ("without_rewriters", [i for i in range(n) if items[i].get("model") not in REWRITERS])):
        s_items = both(items, x, st, pool)
        hum = [i for i in range(n) if items[i]["y"] == 0]
        t = float(np.sort(s_items[hum])[::-1][int(detect.FALSE_ALARMS * len(hum))])
        s = np.full(len(pr), np.nan)
        for train, test in detect.splits(items, pool):
            sel = np.flatnonzero(np.isin(src, test))
            if len(sel) and len({items[i]["y"] for i in train}) > 1:
                s[sel] = detect.fit_detector(x[train], st[train], y[train])(px[sel], ps[sel])
        rows = {}
        for k, r in enumerate(pr):
            if np.isnan(s[k]):
                continue
            rows.setdefault((r["probe"], r["level"], r["by"]), []).append(k)
        mod = [i for i in pool if items[i]["y"] == 1]
        out[name] = {"line": stories.r4(t), "caught": stories.r4(float(np.mean(s_items[mod] > t))),
                     "rows": [{"probe": p, "level": lv, "by": by, "n": len(ks),
                               "after": stories.r4(float(np.mean(s[ks] > t)))} for (p, lv, by), ks in sorted(rows.items())]}
    return out


STAGES = ("current", "shape", "canonical", "mid_cut", "first_cut", "balanced", "rewriters")
BEFORE = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "..", ".scratch", "audit-v1")   # the first run, before canon


def stage(name, items, x, st):
    """One analysis, cached under CACHE: held-out scores for every text (or, for rewriters, the result)."""
    n = len(items)
    if name == "current":
        return both(items, x, st)
    if name == "shape":
        return detect.cross_scores(items, np.array([shape_vec(it["text"]) for it in items], dtype=float), list(range(n)))
    if name in ("canonical", "mid_cut"):
        ae = detect.read_json(os.path.join(detect.DATA, "embeddings", "audit.json"))
        pre, f = ("canon:", canon) if name == "canonical" else ("mid:", mid_cut)
        return both(items, np.array([ae[pre + it["id"]] for it in items], dtype=float),
                    np.array([detect.style_vec(f(it["text"])) for it in items], dtype=float))
    if name == "first_cut":
        le = detect.read_json(os.path.join(detect.DATA, "embeddings", "length.json"))
        return both(items, np.array([le[f"{it['id']}@{CUT_WORDS}"] for it in items], dtype=float),
                    np.array([detect.style_vec(detect.first_words(it["text"], CUT_WORDS)) for it in items], dtype=float))
    if name == "balanced":
        return both(items, x, st, None, balance_weights(items)[0])
    if name == "rewriters":
        return rewriters(items, x, st)
    raise ValueError(name)


CACHE = os.environ.get("AUDIT_CACHE") or os.path.join(detect.ROOT, "..", ".scratch", "audit")


def main(argv):
    items, x = detect.load()
    n = len(items)
    y = np.array([it["y"] for it in items], dtype=float)
    os.makedirs(CACHE, exist_ok=True)
    if argv[:1] == ["embed"]:
        detect.embed_into(os.path.join(detect.DATA, "embeddings", "audit.json"),
                          [("canon:" + it["id"], canon(it["text"])) for it in items]
                          + [("mid:" + it["id"], mid_cut(it["text"])) for it in items], "audit")
        return
    if argv[:1] == ["stage"]:
        r = stage(argv[1], items, x, detect.style_matrix(items) if argv[1] != "shape" else None)
        if isinstance(r, np.ndarray):
            np.save(os.path.join(CACHE, argv[1] + ".npy"), r)
        else:
            with open(os.path.join(CACHE, argv[1] + ".json"), "w") as f:
                json.dump(r, f)
        print("done", argv[1])
        return
    got = {}
    for s in STAGES:
        p = os.path.join(CACHE, s + ".npy")
        if os.path.exists(p):
            got[s] = np.load(p)
    w, sh_h, sh_m = balance_weights(items)
    out = {"n": n, "n_human": int((y == 0).sum()), "n_model": int((y == 1).sum()), "cut_words": CUT_WORDS,
           "title_mark": {"model": sum(detect.TITLE_MARK in it["text"] for it in items if it["y"] == 1),
                          "human": sum(detect.TITLE_MARK in it["text"] for it in items if it["y"] == 0)},
           "genre_mix": {"human": {g: stories.r4(v) for g, v in sh_h.items()},
                         "model": {g: stories.r4(v) for g, v in sh_m.items()}}}
    for s, sc in got.items():
        out[s] = summary(items, sc)
        out[s]["per_genre_lines"] = per_genre_lines(items, sc)
    bp = os.path.join(BEFORE, "current.npy")
    if os.path.exists(bp):
        out["before"] = summary(items, np.load(bp))
        sp = os.path.join(BEFORE, "shape.npy")
        if os.path.exists(sp):
            out["before"]["shape"] = summary(items, np.load(sp))
    else:   # the first run's cache is gone: carry its numbers forward
        prev = os.path.join(detect.ROOT, "site", "audit.json")
        if os.path.exists(prev):
            old = detect.read_json(prev)
            if "before" in old:
                out["before"] = old["before"]
    if "current" in got:
        out["intervals"] = bootstrap(items, got["current"], np.random.default_rng(detect.SEED))
    rp = os.path.join(CACHE, "rewriters.json")
    if os.path.exists(rp):
        out["rewriters"] = detect.read_json(rp)
    p = os.path.join(detect.ROOT, "site", "audit.json")
    with open(p, "w") as f:
        json.dump(out, f, indent=1)
    print("wrote", p, sorted(got))


if __name__ == "__main__":
    import sys
    main(sys.argv[1:])
