#!/usr/bin/env python3
"""Can the detector's features tell the models apart, not just from people?

The topic-matched set has 180 texts from each of eight models on the same prompts. Five more models write the same
180: Claude Haiku 5.5 and Sonnet 5.5, so two pairs differ by generation within one tier (Haiku 4.5 and 5.5; Sonnet 4.6
and 5.5), Claude Opus 4.6, 4.7 and 4.8, which with Opus 5.5 make a run of one tier's releases, and Google's Gemini 4 Neon
and Gemini 3.8 Flash (through OpenRouter), a third maker, joined later by Gemini 4 Hydrogen and Carbon (through the
Antigravity CLI, agy, on a flat-fee subscription: run.call's "agy" endpoint). Opus 4.5 and
Sonnet 4.5 were retired before this ran. The new texts only serve this test: they never train the detector.

Every text is classified by a model that never saw its topic (five topic folds, as detect.splits): one-vs-rest
logistic regressions on the embedding and on the style counts, blended as the detector blends them.

    attrib.py gen      the new models' texts (resumable; hard cap ATTRIB_BUDGET, USD 13)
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

NEW = ["claude-haiku-5-5", "claude-sonnet-5-5", "claude-opus-4-6", "claude-opus-4-7", "claude-opus-4-8", "gemini-4-neon", "gemini-3.8-flash",
       "gemini-4-hydrogen", "gemini-4-carbon", "gemini-helium"]
OPENROUTER = ("gemini-4-neon", "gemini-3.8-flash")   # the rest of Google's come through agy (run.live_models)
OPUS_RUN = ["claude-opus-4-6", "claude-opus-4-7", "claude-opus-4-8", "claude-opus-5-5"]
PAIRS = [("claude-haiku-4-5-20251001", "claude-haiku-5-5"), ("claude-sonnet-4-6", "claude-sonnet-5-5"),
         ("claude-opus-4-6", "claude-opus-4-7"), ("claude-opus-4-7", "claude-opus-4-8"), ("claude-opus-4-8", "claude-opus-5-5"),
         ("claude-opus-4-6", "claude-opus-5-5"),
         ("claude-opus-5-5", "claude-fable-5-2"), ("claude-sonnet-4-6", "claude-opus-5-5"),
         ("gpt-5", "gpt-6.2-sol"), ("gpt-4o-mini", "gpt-4.1"), ("gemini-3.8-flash", "gemini-4-neon")]
BUDGET = float(os.environ.get("ATTRIB_BUDGET", "13.0"))
BOOT = 1000


def maker(m):
    return "google" if m.startswith("gemini") else "openai" if m.startswith("gpt") else "anthropic"


def openrouter(model, prompt):
    """One Gemini call (or any "vendor/model" id) through the OpenRouter proxy, shaped like run.call's result;
    cost is OpenRouter's own."""
    import subprocess
    import time
    import urllib.error
    import urllib.request
    if not _OR:
        d = json.loads(subprocess.run(["deltic", "api", "proxy", "openrouter", "connect", "--app", "model-zoo"],
                                      capture_output=True, text=True, check=True).stdout.strip().splitlines()[-1])
        _OR.append((d["base_url"].rstrip("/"), d["token"]))
    base, tok = _OR[0]
    body = json.dumps({"model": model if "/" in model else "google/" + model, "messages": [{"role": "user", "content": prompt}],
                       "max_tokens": 2 * detect.MAX_TOKENS, "usage": {"include": True}}).encode()
    t = time.time()
    for attempt in range(6):
        try:
            req = urllib.request.Request(base + "/chat/completions", body, {"Authorization": "Bearer " + tok, "Content-Type": "application/json"})
            d = json.load(urllib.request.urlopen(req, timeout=600))
            break
        except (urllib.error.URLError, OSError) as e:
            d = {"error": {"message": str(e)[:200]}}
            time.sleep(5 * (attempt + 1))
    ch = (d.get("choices") or [{}])[0]
    text = (ch.get("message") or {}).get("content") or ""
    u = d.get("usage") or {}
    ok = bool(text.strip()) and ch.get("finish_reason") in ("stop", "STOP", None)
    return {"ok": ok, "text": text, "status": ch.get("finish_reason"), "secs": round(time.time() - t, 2),
            "usage": {"in": u.get("prompt_tokens", 0), "out": u.get("completion_tokens", 0)}, "or_cost": float(u.get("cost") or 0),
            **({} if ok else {"error": json.dumps(d.get("error") or ch.get("finish_reason"))[:200]})}


_OR = []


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
    live = {**run.live_models(), **{m: "openrouter" for m in OPENROUTER}}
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
        r = openrouter(m, prompt) if live[m] == "openrouter" else run.call_retry(m, live[m], prompt, detect.MAX_TOKENS)
        if kind == "essay" and r.get("text"):
            r["text"] = detect.scrub(r["text"], titles.get(topic))
        if kind == "news" and r.get("text"):
            r["text"] = corpus.unbrand(r["text"])
        c = r.pop("or_cost", 0.0) if live[m] == "openrouter" else run.cost(m, r.get("usage", {})) if r["ok"] else 0.0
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


def detector_unseen():
    """Does the detector catch writers it never met? The models here never trained it; each text is scored by
    the detector trained on every text off its topic fold, at the published line. For comparison: the eight
    models that did train it, each scored by a detector that never saw that model (detect.splits), and each of
    those models' makers left out whole."""
    items, x = detect.load()
    st = detect.style_matrix(items)
    y = np.array([it["y"] for it in items], dtype=float)
    t = detect.read_json(os.path.join(detect.ROOT, "site", "audit.json"))["current"]["line"]
    fold = np.array([-1 if it["topic"] is None else detect.topic_fold(it["topic"]) for it in items])
    emb = detect.read_json(detect.emb_path("attrib"))
    new = [r for r in rows() if detect.gen_id(r) in emb]
    nx = np.array([emb[detect.gen_id(r)] for r in new], dtype=float)
    ns = np.array([detect.style_vec(detect.canon(detect.prose(r["text"]))) for r in new], dtype=float)
    nf = np.array([detect.topic_fold(r["topic"]) for r in new])
    sn = np.full(len(new), np.nan)
    matched = np.array([it["y"] == 1 and it["set"] != "base" for it in items])
    so = np.full(len(items), np.nan)                 # a trained model's text, its model left out
    sk = np.full(len(items), np.nan)                 # the same, its whole maker left out
    gm = {it["group"]: maker(it["model"]) for it in items if it["y"] == 1}
    for f in range(detect.K_TOPIC):
        tr = fold != f
        p = detect.fit_detector(x[tr], st[tr], y[tr])
        sn[nf == f] = p(nx[nf == f], ns[nf == f])
        for g in sorted(gm):
            te = matched & (fold == f) & np.array([it["group"] == g for it in items])
            tr2 = tr & np.array([it["group"] != g for it in items])
            so[te] = detect.fit_detector(x[tr2], st[tr2], y[tr2])(x[te], st[te])
        for mk in sorted(set(gm.values())):
            out_g = np.array([gm.get(it["group"]) == mk for it in items])
            te = matched & (fold == f) & out_g
            tr3 = tr & ~out_g
            sk[te] = detect.fit_detector(x[tr3], st[tr3], y[tr3])(x[te], st[te])
    r4 = stories.r4
    sets = sorted({r["set"] for r in new})

    def block(score, model_of, set_of, sel):
        out = {}
        for m in sorted({model_of(i) for i in sel}):
            ix = [i for i in sel if model_of(i) == m]
            out[m] = {"caught": r4(float(np.mean(score[ix] > t))), "n": len(ix),
                      "by_set": {s: r4(float(np.mean(score[[i for i in ix if set_of(i) == s]] > t))) for s in sets
                                 if any(set_of(i) == s for i in ix)}}
        return out
    ti = [i for i in range(len(items)) if matched[i]]
    res = {"line": t,
           "new": block(sn, lambda i: new[i]["model"], lambda i: new[i]["set"], list(range(len(new)))),
           "trained_model_out": block(so, lambda i: items[i]["model"], lambda i: items[i]["set"], ti),
           "trained_maker_out": block(sk, lambda i: items[i]["model"], lambda i: items[i]["set"], ti)}
    for k in ("trained_model_out", "trained_maker_out"):
        sc = so if k == "trained_model_out" else sk
        res[k + "_all"] = {mk: r4(float(np.mean(sc[[i for i in ti if gm[items[i]["group"]] == mk]] > t))) for mk in sorted(set(gm.values()))}
    return res


def score():
    t = texts()
    models = sorted({m for m, *_ in t})
    lab = np.array([models.index(m) for m, *_ in t])
    sets = np.array([s for _, s, *_ in t])
    topics = [tp for _, _, tp, *_ in t]
    fold = np.array([detect.topic_fold(tp) for tp in topics])
    x = np.array([r[3] for r in t], dtype=float)
    s = np.array([r[4] for r in t], dtype=float)
    makers = sorted({maker(m) for m in models})
    fam = np.array([makers.index(maker(m)) for m in models])
    rng = np.random.default_rng(detect.SEED)
    pred = held_out(x, s, lab, fold, len(models)).argmax(1)
    hit = pred == lab
    cm = np.zeros((len(models), len(models)), int)
    for a, b in zip(lab, pred):
        cm[a, b] += 1
    out = {"models": models, "n": len(t), "per_model": int(np.bincount(lab).max()),
           "chance": stories.r4(1 / len(models)), "right": stories.r4(float(hit.mean())), "right_range": topic_range(topics, hit, rng),
           "family_right": stories.r4(float(np.mean(fam[pred] == fam[lab]))),
           "by_set": {k: stories.r4(float(hit[sets == k].mean())) for k in sorted(set(sets))},
           "confusion": cm.tolist()}
    # The maker of a model it never saw: one-vs-rest over the makers, trained without that model.
    fy = fam[lab]
    unseen = {}
    for j, m in enumerate(models):
        keep = lab != j
        if not np.any(fy[keep] == fam[j]):
            continue                          # its maker has no other model here
        p = np.zeros((len(lab), len(makers)))
        for f in sorted(set(fold)):
            tr, te = keep & (fold != f), (lab == j) & (fold == f)
            for k in range(len(makers)):
                yk = (fy[tr] == k).astype(float)
                p[te, k] = detect.blend(detect.fit_logreg(x[tr], yk)(x[te]), detect.fit_logreg(s[tr], yk)(s[te]))
        unseen[m] = stories.r4(float(np.mean(p[lab == j].argmax(1) == fam[j])))
    out["makers"] = makers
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
    out["detector"] = detector_unseen()
    p = os.path.join(detect.ROOT, "site", "attrib.json")
    with open(p, "w") as f:
        json.dump(out, f, indent=1)
    print(json.dumps({k: v for k, v in out.items() if k != "confusion"}, indent=1))


if __name__ == "__main__":
    {"gen": gen, "embed": embed}.get(sys.argv[1] if len(sys.argv) > 1 else "", score)()
