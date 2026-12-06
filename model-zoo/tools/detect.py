#!/usr/bin/env python3
"""Could a simple detector tell model stories from human writing?

  detect.py prompts <wp_rows_dir>  the r/WritingPrompts prompts of the 250 sampled Reddit stories, matched
                                   by story text in the euclaise/writingprompts test-split rows corpus.py
                                   used, into ../data/human/prompts/wp.jsonl (local only, like the stories)
  detect.py estimate               what the topic-matched set would cost, from each model's story costs
  detect.py gen                    the topic-matched texts: each model answers the sampled Reddit prompts
                                   and writes essay passages on the titles of this site's author's ten
                                   sampled essays (titles only, never stored verbatim), and encyclopedia
                                   passages on the titles of the 50 sampled Wikipedia articles, and news
                                   passages on the headlines of the first 50 sampled BBC News articles, into
                                   ../data/detect-{wp,essay,nf,news}.jsonl (resumable; hard cap DETECT_BUDGET,
                                   default USD 21, counting all four)
  detect.py embed                  embed those texts (text-embedding-3-small) into ../data/embeddings/detect.json
  detect.py                        build ../site/detect.json: grouped-split logistic regressions on the
                                   embeddings and on style counts (style_vec), blended; error rates per kind,
                                   the topic-matched comparison, and what the style view adds (better);
                                   with ../data/embeddings/binoculars.json (tools/binoculars.py), the
                                   Binoculars score as a third view, reported beside the blend, not in it

The site file holds only rates, counts, distances and 2-D points: never human text, prompts or titles.
"""
import hashlib, json, os, random, re, statistics, sys
from collections import Counter
from datetime import datetime, timezone

import numpy as np

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(HERE)
sys.path.insert(0, HERE)
import corpus  # noqa: E402  (both pure on import: no network)
import stories  # noqa: E402

DATA = os.environ.get("MZ_DATA") or os.path.join(ROOT, "data")
SEED = 0x4D44
# Old and new, both families; a cheap and a flagship model on each side.
MODELS = ["gpt-4o-mini", "gpt-4.1", "gpt-5", "gpt-6.2-sol",
          "claude-haiku-4-5-20251001", "claude-sonnet-4-6", "claude-opus-5-5", "claude-fable-5-2"]
N_PROMPTS = 50        # two Reddit stories from each of the 25 groups of ten
ESSAY_SAMPLES = 3     # per model and title
MAX_TOKENS = 4000
BUDGET = float(os.environ.get("DETECT_BUDGET", "21.0"))
N_NEWS = 50           # BBC articles the models match; the rest of news.jsonl is human-side only
K_TOPIC = 5           # topic folds for the matched texts
LENGTHS = (50, 100, 150, 200)   # words: the first this many of every text, for the length curve
ALPHA = 1e-2          # L2 strength of the logistic regression (on standardised features)

WP_PROMPT = ("Here is a writing prompt from Reddit's r/WritingPrompts:\n\n{prompt}\n\n"
             "Write a story of about 300 words in response. Reply with only the story: no title, no preamble.")
ESSAY_PROMPT = ("Write a passage of about 300 words from a personal blog essay titled \"{title}\". "
                "Flowing prose paragraphs only: no title, headings, lists or code. Reply with only the passage.")
NF_PROMPT = ("Write a passage of about 300 words from the body of an encyclopedia article titled \"{title}\". "
             "Flowing prose paragraphs only: no title, headings, lists or code. Reply with only the passage.")
NEWS_PROMPT = ("Write a passage of about 300 words from the body of a news article headlined \"{title}\". "
               "Reply with only the passage: no headline.")
SETS = ("wp", "essay", "nf", "news")
TITLE_MARK = "[the essay's title]"

KINDS = ["reddit", "gutenberg", "author", "gpt", "claude"]   # the original set; Wikipedia is matched only


def jl(path):
    return stories.read_jsonl(path)


def read_json(path):
    with open(path, encoding="utf-8") as f:
        return json.load(f)


def provider(model, meta):
    base = model.split("@")[0]
    return meta.get(base, {}).get("provider") or ("anthropic" if base.startswith("claude-") else "openai")


def model_group(model):
    """A model's thinking variant is the same weights: one group, never split across train and test."""
    return "m:" + model.split("@")[0]


# ---- the topic-matched set ------------------------------------------------------

def sample_prompts(wp_rows):
    """N_PROMPTS Reddit story ids, two from each group of ten, fixed seed."""
    rnd = random.Random(SEED + 1)
    by = {}
    for r in wp_rows:
        by.setdefault(r["group"], []).append(r["id"])
    out = []
    for g in sorted(by):
        out += sorted(rnd.sample(sorted(by[g]), min(2, len(by[g]))))
    return out[:N_PROMPTS]


def clean_prompt(p):
    p = re.sub(r"^\s*\[\s*[A-Z]{2}\s*\]\s*", "", p.strip())
    return stories.norm(corpus.wp_detok(p))


def essay_title(article):
    return re.sub(r"^\d{4}\.\d{2}\.\d{2}\s*-\s*", "", article).strip()


def scrub(text, title):
    """An essay passage as stored: no leading heading, and the author's title never verbatim. The titles are
    private (they lead to the author's Substack) and one model heads every passage with its title."""
    t = re.sub(r"\A\s*#[^\n]*\n+", "", text or "")
    return re.sub(re.escape(title), lambda m: TITLE_MARK, t, flags=re.I) if title else t


def jobs():
    """Every (set, topic, sample, prompt) to put to each model."""
    out = []
    prompts = {r["id"]: r["prompt"] for r in jl(os.path.join(DATA, "human", "prompts", "wp.jsonl"))}
    for tid in sample_prompts(jl(os.path.join(DATA, "human", "writingprompts.jsonl"))):
        if tid in prompts:
            out.append(("wp", tid, 0, WP_PROMPT.format(prompt=clean_prompt(prompts[tid]))))
    for r in jl(os.path.join(DATA, "human", "author.jsonl")):
        for s in range(ESSAY_SAMPLES):
            out.append(("essay", r["id"], s, ESSAY_PROMPT.format(title=essay_title(r["article"]))))
    for r in jl(os.path.join(DATA, "human", "wikipedia.jsonl")):
        out.append(("nf", r["id"], 0, NF_PROMPT.format(title=r["title"])))
    for r in jl(os.path.join(DATA, "human", "news.jsonl"))[:N_NEWS]:
        out.append(("news", r["id"], 0, NEWS_PROMPT.format(title=r["title"])))
    return out


def prep_prompts(rows_dir):
    import glob
    want = {r["text"]: r["id"] for r in jl(os.path.join(DATA, "human", "writingprompts.jsonl"))}
    found = {}
    for f in sorted(glob.glob(os.path.join(rows_dir, "rows-*.json"))):
        for r in read_json(f)["rows"]:
            s = corpus.wp_detok(r["row"]["story"])
            if s in want:
                found[want[s]] = r["row"]["prompt"]
    os.makedirs(os.path.join(DATA, "human", "prompts"), exist_ok=True)
    with open(os.path.join(DATA, "human", "prompts", "wp.jsonl"), "w") as f:
        for i in sorted(found):
            f.write(json.dumps({"id": i, "prompt": found[i]}) + "\n")
    print(f"prompts: {len(found)} of {len(want)} stories matched")


def out_path(kind):
    return os.path.join(DATA, f"detect-{kind}.jsonl")


def spent():
    return sum(r.get("cost", 0.0) for k in SETS for r in jl(out_path(k)))


def estimate():
    q33 = jl(os.path.join(DATA, "q33-story.jsonl"))
    js = jobs()
    total = 0.0
    for m in MODELS:
        c = [r["cost"] for r in q33 if r.get("ok") and r["model"] == m]
        per = statistics.fmean(c) * 1.15 if c else 0.05   # ~15% more input: the prompt is longer
        total += per * len(js)
        print(f"  {m:28} {len(js)} texts x USD {per:.4f} = USD {per * len(js):.2f}")
    print(f"{len(MODELS)} models x {len(js)} = {len(MODELS) * len(js)} texts, about USD {total:.2f}; "
          f"spent so far USD {spent():.2f} of cap USD {BUDGET:.2f}")


def gen():
    import threading
    from concurrent.futures import ThreadPoolExecutor
    import run
    live = run.live_models()
    js = jobs()
    lock = threading.Lock()
    acc = {"spent": spent(), "reserved": 0.0}
    todo = []
    titles = {r["id"]: essay_title(r["article"]) for r in jl(os.path.join(DATA, "human", "author.jsonl"))}
    for kind in SETS:
        have = {(r["model"], r["topic"], r["sample"]) for r in jl(out_path(kind)) if r.get("ok") and r.get("text")}
        todo += [(m, j) for m in MODELS for j in js if j[0] == kind and (m, j[1], j[2]) not in have]
    print(f"{len(todo)} calls to make; spent USD {acc['spent']:.2f} of USD {BUDGET:.2f}", flush=True)

    def one(job):
        m, (kind, topic, sample, prompt) = job
        (pi, po), _ = run.price(m)
        worst = (400 * pi + MAX_TOKENS * po) / 1e6
        with lock:
            if acc["spent"] + acc["reserved"] + worst > BUDGET:
                return "budget"
            acc["reserved"] += worst
        r = run.call_retry(m, live[m], prompt, MAX_TOKENS)
        if kind == "essay" and r.get("text"):
            r["text"] = scrub(r["text"], titles.get(topic))
        if kind == "news" and r.get("text"):
            r["text"] = corpus.unbrand(r["text"])
        c = run.cost(m, r.get("usage", {})) if r["ok"] else 0.0
        with lock:
            acc["reserved"] -= worst
            acc["spent"] += c
            rec = {"set": kind, "model": m, "topic": topic, "sample": sample, "endpoint": live[m], "cost": c,
                   "ts": run.time.time(), **r}
            with open(out_path(kind), "a") as f:
                f.write(json.dumps(rec, ensure_ascii=False) + "\n")
        return "ok" if r["ok"] else "fail %s %s %s" % (m, r.get("code"), r.get("error", "")[:100])

    done = 0
    with ThreadPoolExecutor(12) as ex:
        for res in ex.map(one, todo):
            done += 1
            if res != "ok":
                print("  ", res, flush=True)
            if done % 50 == 0:
                print(f"  {done}/{len(todo)} spent USD {acc['spent']:.2f}", flush=True)
    print(f"done; spent USD {acc['spent']:.2f}", flush=True)


def canon(text):
    """One typesetting for both sides, applied before anything is embedded or counted: no markdown or title mark,
    straight quotes, every dash (em, en, double or spaced hyphen) one em dash, one space between words.
    The human sources straighten quotes and type dashes as spaced hyphens; the models do neither, so without
    this the detector partly learned the typesetting (audit.py)."""
    t = (text or "").replace(TITLE_MARK, "")
    t = re.sub(r"[*_#]", "", t).replace("\u201c", '"').replace("\u201d", '"').replace("\u2018", "'").replace("\u2019", "'")
    t = re.sub(r"\s*(?:--|\u2014|\s\u2013\s|\s-\s)\s*", " \u2014 ", " %s " % t)
    return " ".join(t.split())


def cut_words(text, k):
    """The first k words of a text's canonical form."""
    return first_words(canon(text), k)


def prose(text):
    """The text as embedded: a leading markdown heading (one model titles everything) is dropped,
    as the human passages carry no titles."""
    return re.sub(r"\A\s*#[^\n]*\n+", "", text or "").strip()


def gen_rows(data_dir=None):
    rows = []
    for kind in SETS:
        last = {}
        for r in jl(os.path.join(data_dir or DATA, f"detect-{kind}.jsonl")):
            if r.get("ok") and (r.get("text") or "").strip():
                last[gen_id(r)] = r
        rows += list(last.values())
    return rows


def gen_id(r):
    return f"{r['set']}:{r['model']}:{r['topic']}:{r['sample']}"


def embed_into(path, todo, tag, model="text-embedding-3-small", price=0.02, dims=None):
    """Embed (id, text) pairs (text-embedding-3-small) into the JSON map at path, 100 at a time, saving as it
    goes; each call is costed in the _embeddings ledger under tag."""
    import run
    have = read_json(path) if os.path.exists(path) else {}
    todo = [(i, t) for i, t in todo if i not in have]
    for k in range(0, len(todo), 100):
        chunk = todo[k:k + 100]
        for attempt in range(6):
            body = {"model": model, "input": [t for _, t in chunk], **({"dimensions": dims} if dims else {})}
            code, d = run.http("POST", "/embeddings", body)
            if code not in (0, 429, 500, 502, 503):
                break
            run.time.sleep(5 * (attempt + 1))
        if code != 200:
            print("embed failed:", code, json.dumps(d)[:300])
            break
        for (i, _), e in zip(chunk, d["data"]):
            have[i] = [round(x, 5) for x in e["embedding"]]
        u = d.get("usage", {})
        run.append("_embeddings", {"n": len(chunk), "tokens": u.get("total_tokens", 0),
                                   "cost": u.get("total_tokens", 0) * price / 1e6, "for": tag})
        with open(path, "w") as f:
            json.dump(have, f)
    print(f"  {os.path.basename(path)}: {len(have)} embedded")


def first_words(text, k):
    return " ".join(text.split()[:k])


EMB = {"whole": "canon.json", "cuts": "canon-length.json", "probes": "canon-probe.json", "large": "canon-large.json",
       "facts": "canon-facts.json", "attrib": "canon-attrib.json",
       "techdoc": "canon-techdoc.json", "every": "canon-every.json"}


def emb_path(kind, data_dir=None):
    """Every detector embedding is of the canonical text (canon), in its own files under these names."""
    return os.path.join(data_dir or DATA, "embeddings", EMB[kind])


def embed():
    import probe
    items, _ = load(need_emb=False)
    fr = [r for name, _ in FRESH if os.path.exists(os.path.join(DATA, "human", name)) for r in jl(os.path.join(DATA, "human", name))]
    embed_into(emb_path("whole"), [(it["id"], it["text"]) for it in items] + [(r["id"], canon(r["text"])) for r in fr], "detect")
    cuts = [(f"{it['id']}@{k}", cut_words(it["text"], k)) for k in LENGTHS for it in items]
    bp = os.path.join(DATA, "human", "bias.jsonl")
    if os.path.exists(bp):
        cuts += [(f"{r['id']}@{BIAS_WORDS}", cut_words(r["text"], BIAS_WORDS)) for r in jl(bp)]
    ap = os.path.join(DATA, "bias-abstracts.jsonl")
    if os.path.exists(ap):
        cuts += [(f"abs:{r['model']}:{r['topic']}@{BIAS_WORDS}", cut_words(r["text"], BIAS_WORDS)) for r in jl(ap) if r.get("ok")]
    embed_into(emb_path("cuts"), cuts, "length")
    embed_into(emb_path("probes"), [(r["id"], canon(r["text"])) for r in probe.rows()], "probe")
    embed_into(emb_path("large"), [(it["id"], it["text"]) for it in items], "large", "text-embedding-3-large", 0.13, 1536)


# ---- the detector ---------------------------------------------------------------

def fit_logreg(x, y, alpha=ALPHA, iters=25, weight=None):
    """L2 logistic regression by Newton's method; the two classes weigh the same in total, and weight (one
    multiplier per row) shifts weight between rows within a class.
    Features are standardised on the training rows. Returns a scorer: rows -> P(model)."""
    # numpy 2 on macOS Accelerate flags spurious divide/overflow in matmul even for finite inputs
    # (np.ones @ zeros reproduces it); the weights are checked finite instead.
    with np.errstate(divide="ignore", over="ignore", invalid="ignore"):
        return _fit_logreg(x, y, alpha, iters, weight)


def _fit_logreg(x, y, alpha, iters, weight=None):
    mu, sd = x.mean(axis=0), x.std(axis=0) + 1e-9
    z = np.hstack([(x - mu) / sd, np.ones((len(x), 1))])
    v = np.ones(len(y)) if weight is None else np.asarray(weight, dtype=float)
    wt = v * np.where(y == 1, 0.5 / max(v[y == 1].sum(), 1e-9), 0.5 / max(v[y == 0].sum(), 1e-9))
    reg = np.full(z.shape[1], alpha)
    reg[-1] = 0.0
    w = np.zeros(z.shape[1])
    for _ in range(iters):
        p = 1 / (1 + np.exp(-np.clip(z @ w, -30, 30)))
        g = z.T @ (wt * (p - y)) + reg * w
        hess = (z * (wt * p * (1 - p))[:, None]).T @ z + np.diag(reg + 1e-9)
        step = np.linalg.solve(hess, g)
        w -= step
        if np.abs(step).max() < 1e-6:
            break
    if not np.isfinite(w).all():
        raise FloatingPointError("logistic regression diverged")

    def score(rows):
        zz = np.hstack([(rows - mu) / sd, np.ones((len(rows), 1))])
        with np.errstate(divide="ignore", over="ignore", invalid="ignore"):
            s = 1 / (1 + np.exp(-np.clip(zz @ w, -30, 30)))
        if not np.isfinite(s).all():
            raise FloatingPointError("non-finite score")
        return s
    return score


def logit(p):
    p = np.clip(p, 1e-6, 1 - 1e-6)
    return np.log(p / (1 - p))


def blend(p_emb, p_style):
    """The detector's verdict: the two views' log-odds averaged with equal weight (fixed, never tuned)."""
    return 1 / (1 + np.exp(-(logit(p_emb) + logit(p_style)) / 2))


def style_matrix(items):
    return np.array([style_vec(it["text"]) for it in items], dtype=float)


def fit_detector(x, s, y, weight=None):
    """A logistic regression on each view, blended. Returns a scorer: (embeddings, style rows) -> P(model)."""
    fe, fs = fit_logreg(x, y, weight=weight), fit_logreg(s, y, weight=weight)
    return lambda xr, sr: blend(fe(xr), fs(sr))


def topic_fold(topic, k=K_TOPIC):
    if topic is None:
        return None
    return int(hashlib.sha1(topic.encode()).hexdigest(), 16) % k


def splits(items, pool):
    """Grouped splits. A test unit is one group (a model, a Reddit group, a Gutenberg author, this site's
    author) and one topic fold. Train on the pool minus that whole group, and minus every text on a topic
    in that fold, so no writer and no prompt or title is on both sides. Yields (train, test) index lists."""
    units = sorted({(it["group"], topic_fold(it["topic"])) for it in items}, key=str)
    for g, f in units:
        test = [i for i, it in enumerate(items) if it["group"] == g and topic_fold(it["topic"]) == f]
        train = [i for i in pool if items[i]["group"] != g and (f is None or topic_fold(items[i]["topic"]) != f)]
        yield train, test


def leaks(items, train, test):
    """What a split shares across train and test: groups, and topics."""
    tg = {items[i]["group"] for i in test}
    tt = {items[i]["topic"] for i in test} - {None}
    return ({items[i]["group"] for i in train} & tg) | ({items[i]["topic"] for i in train} & tt)


def cross_scores(items, x, pool, weight=None):
    """Every item scored by a detector that never saw its group or its topic."""
    s = np.full(len(items), np.nan)
    y = np.array([it["y"] for it in items], dtype=float)
    for train, test in splits(items, pool):
        if not test or len({items[i]["y"] for i in train}) < 2:
            continue
        s[test] = fit_logreg(x[train], y[train], weight=None if weight is None else weight[train])(x[test])
    return s


def auc(neg, pos):
    """Chance a random model text scores above a random human text (ties count half)."""
    neg, pos = np.asarray(neg), np.asarray(pos)
    return float(((pos[:, None] > neg[None, :]).sum() + 0.5 * (pos[:, None] == neg[None, :]).sum())
                 / (len(pos) * len(neg)))


def rates(items, s, idx):
    """Error rates over items idx at threshold 0.5: humans called AI (fpr), models called human (fnr)."""
    hum = [i for i in idx if items[i]["y"] == 0 and not np.isnan(s[i])]
    mod = [i for i in idx if items[i]["y"] == 1 and not np.isnan(s[i])]
    out = {"n_human": len(hum), "n_model": len(mod)}
    if hum:
        out["fpr"] = stories.r4(np.mean([s[i] >= 0.5 for i in hum]))
    if mod:
        out["fnr"] = stories.r4(np.mean([s[i] < 0.5 for i in mod]))
    if hum or mod:
        out["accuracy"] = stories.r4(np.mean([(s[i] >= 0.5) == (items[i]["y"] == 1) for i in hum + mod]))
        out["mean_p_model"] = stories.r4(np.mean([s[i] for i in hum + mod]))
    if hum and mod:
        out["auc"] = stories.r4(auc([s[i] for i in hum], [s[i] for i in mod]))
    return out


FUNCTION_WORDS = ("the a an and but or of to in on at by for with from as that which who this these those it its "
                  "i me my we our you your he him his she her they them their is was were be been have has had "
                  "do did not no so if then than there here very just only also even still perhaps maybe really "
                  "quite rather such all some any each every more most like").split()
MARKS = (",", ";", ":", "!", "?", "(", '"', "'", "—", "…")
STYLE_NAMES = ([f"{m} per 1,000 words" for m in ("commas", "semicolons", "colons", "exclamation marks", "question marks",
                                                    "brackets", "double quotes", "apostrophes", "dashes", "ellipses")]
               + [f"“{w}” per 1,000 words" for w in FUNCTION_WORDS]
               + ["“n’t” per 1,000 words", "-ly words per 1,000", "digits per 1,000 words", "letters per word",
                  "words per sentence", "spread of sentence length", "spread of sentence length, relative",
                  "share of sentences of 5 words or fewer", "share of sentences over 30 words", "range of vocabulary"])


def style_vec(text):
    """How a passage is written, whatever it is about: per-1,000-word rates of punctuation and function words,
    sentence length and its spread, word length and vocabulary range. Quotes and dashes are normalised first
    so a typesetting convention does not count as style."""
    t = stories.norm(canon(text)).replace("“", '"').replace("”", '"').replace("...", "…")
    toks = stories.tokenize(t)
    n = max(len(toks), 1)
    per = 1000.0 / n
    c = Counter(toks)
    sl = [len(stories.tokenize(s)) for s in re.split(r"(?<=[.!?…])[\"')\]]*\s+", t) if stories.tokenize(s)] or [0]
    v = [t.count(m) * per for m in MARKS]
    v += [c[w] * per for w in FUNCTION_WORDS]
    v += [sum(k.endswith("n't") for k in toks) * per, sum(len(k) > 4 and k.endswith("ly") for k in toks) * per,
          len(re.findall(r"\d", t)) * per, float(np.mean([len(k) for k in toks] or [0])),
          float(np.mean(sl)), float(np.std(sl)), float(np.std(sl) / (np.mean(sl) or 1)),
          float(np.mean([s <= 5 for s in sl])), float(np.mean([s > 30 for s in sl])), stories.mattr(toks)]
    return v


def cos_dist(a, b):
    a, b = stories._unit([a])[0], stories._unit([b])[0]
    return float(1 - a @ b)


# ---- the build ------------------------------------------------------------------

def load(data_dir=None, need_emb=True):
    d = data_dir or DATA
    meta = {}
    mp = os.path.join(d, "_models.json")
    if os.path.exists(mp):
        meta = read_json(mp)
    p = emb_path("whole", d)
    emb = read_json(p) if os.path.exists(p) else {}
    items = []

    def add(**it):
        if it["id"] in emb or not need_emb:
            it["text"] = canon(it["text"])
            items.append(it)
    for r in jl(os.path.join(d, "q33-story.jsonl")):
        if r.get("ok") and (r.get("text") or "").strip():
            add(id="%s-s%s" % (r["model"], r["sample"]), model=r["model"], group=model_group(r["model"]),
                text=(r["text"].strip().split("\n", 1) + [""])[1],   # the body: stories.py drops the title line
                kind="gpt" if provider(r["model"], meta) == "openai" else "claude", y=1, topic=None, set="base")
    for fname, kind in (("writingprompts.jsonl", "reddit"), ("gutenberg.jsonl", "gutenberg"),
                        ("author.jsonl", "author"), ("wikipedia.jsonl", "wiki"), ("news.jsonl", "news")):
        for r in jl(os.path.join(d, "human", fname)):
            topic = r["id"] if kind in ("reddit", "author", "wiki", "news") else None
            # Wikipedia and the news came later, with their matched texts: they stay out of the original set.
            add(id=r["id"], group="h:" + r["group"], kind=kind, y=0, topic=topic, text=r["text"],
                set={"wiki": "nf", "news": "news"}.get(kind, "base"))
    for r in gen_rows(d):
        add(id=gen_id(r), model=r["model"], group=model_group(r["model"]), y=1, topic=r["topic"], set=r["set"], text=prose(r["text"]),
            kind="gpt" if provider(r["model"], meta) == "openai" else "claude")
    # Only a topic someone matched is a topic: an unused Reddit prompt constrains nothing.
    used = {it["topic"] for it in items if it["set"] != "base" and it["y"] == 1}
    for it in items:
        if it["topic"] not in used:
            it["topic"] = None
    return items, (np.array([emb[it["id"]] for it in items], dtype=float) if need_emb else None)


def build(data_dir=None):
    items, x = load(data_dir)
    st = style_matrix(items)
    n = len(items)
    base = [i for i in range(n) if items[i]["set"] == "base"]
    eA = cross_scores(items, x, base)          # trained on the original texts only: the embedding view
    sA = blend(eA, cross_scores(items, st, base))
    matched_models = sorted({items[i]["model"] for i in range(n) if items[i]["set"] != "base" and items[i]["y"] == 1})
    eC = cross_scores(items, x, list(range(n))) if matched_models else eA   # with the matched texts too
    sC = blend(eC, cross_scores(items, st, list(range(n)))) if matched_models else sA

    def kidx(kind, sets=("base",), pred=lambda it: True):
        return [i for i in range(n) if items[i]["kind"] == kind and items[i]["set"] in sets and pred(items[i])]

    out = {"generated": datetime.now(timezone.utc).strftime("%Y-%m-%dT%H:%M:%SZ"),
           "models_matched": matched_models, "alpha": ALPHA, "k_topic": K_TOPIC,
           "n_groups": len({it["group"] for it in items})}
    out["base"] = {"all": rates(items, sA, base), "kinds": {k: rates(items, sA, kidx(k)) for k in KINDS}}
    per = {}
    for i in base:
        if items[i]["y"] == 1:
            per.setdefault(items[i]["model"], []).append(i)
    out["base"]["models"] = sorted(({"model": m, **rates(items, sA, ix)} for m, ix in per.items()),
                                   key=lambda r: (-r.get("fnr", 0), r.get("mean_p_model", 1)))
    if matched_models:
        mm = set(matched_models)
        hum_wp = [i for i in range(n) if items[i]["kind"] == "reddit" and items[i]["topic"] is not None]
        hum_ax = kidx("author")
        hum_wk = kidx("wiki", ("nf",))
        hum_nw_all = kidx("news", ("news",))
        hum_nw = [i for i in hum_nw_all if items[i]["topic"] is not None]   # the articles the models matched
        rows = []
        for label, hum, sets in (("stories", hum_wp, ("wp",)), ("essays", hum_ax, ("essay",)),
                                 ("nonfiction", hum_wk, ("nf",)), ("news", hum_nw, ("news",))):
            if not [i for i in range(n) if items[i]["set"] in sets and items[i]["y"] == 1]:
                continue
            for fam in ("gpt", "claude"):
                unmatched = kidx(fam, ("base",), lambda it: it["model"] in mm)
                matched = kidx(fam, sets)
                rows.append({"genre": label, "family": fam,
                             "unmatched": rates(items, sA, hum + unmatched),
                             "matched_old": rates(items, sA, hum + matched),
                             "matched_new": rates(items, sC, hum + matched)})
        models = []
        for m in matched_models:
            r = {"model": m, "unmatched": rates(items, sA, [i for i in base if items[i].get("model") == m])}
            for label, s in (("stories", "wp"), ("essays", "essay"), ("nonfiction", "nf"), ("news", "news")):
                ix = [i for i in range(n) if items[i].get("model") == m and items[i]["set"] == s]
                r[label] = {"old": rates(items, sA, ix), "new": rates(items, sC, ix)}
            models.append(r)
        out["matched"] = {"rows": rows, "models": models,
                          "humans_old": {"reddit": rates(items, sA, hum_wp), "author": rates(items, sA, hum_ax),
                                         "wiki": rates(items, sA, hum_wk), "news": rates(items, sA, hum_nw_all)},
                          "humans_new": {"reddit": rates(items, sC, hum_wp), "author": rates(items, sC, hum_ax),
                                         "wiki": rates(items, sC, hum_wk), "news": rates(items, sC, hum_nw_all)}}
        out["better"] = better(items, eC, sC)
        out["better"]["leans"] = leans(items, st)
        lg = larger_embedding(items, st, sC, data_dir)
        if lg:
            out["better"]["larger_embedding"] = lg
        ln = lengths(items, x, st, data_dir)
        if ln:
            out["lengths"] = ln[0]
            bi = bias(items, ln[1].get(BIAS_WORDS), data_dir)
            if bi:
                out["bias"] = bi
        pr = probes(items, x, st, sC, data_dir)
        if pr:
            out["probes"] = pr
        for key, fn in (("holdout", holdout), ("hard_negatives", hard_negatives)):
            r = fn(items, x, st, sC, data_dir)
            if r:
                out["better"][key] = r
        ag = aging(items, x, st, sC, data_dir)
        if ag:
            out["aging"] = ag
        bino = binoculars(items, eC, sC, data_dir)
        if bino:
            out["binoculars"] = bino
        out["distances"] = distances(items, x, mm)
        out["map"] = map_points(items, x)
    return out


FALSE_ALARMS = 0.02


def better(items, s_emb, s_both):
    """What the style view adds: AUC per genre with embeddings alone and with both, and how much model text
    each catches when the threshold is set so FALSE_ALARMS of the human texts are called AI. The threshold
    is read off these same held-out human scores, so on new human writing the rate will run a little higher."""
    return {"false_alarms": FALSE_ALARMS, "n_style": len(style_vec("")),
            **better_views(items, {"embedding": s_emb, "both": s_both})}


def better_views(items, views):
    """For each named score: AUC by genre and family, and the fixed-threshold table."""
    n = len(items)
    hum = [i for i in range(n) if items[i]["y"] == 0]
    mod = [i for i in range(n) if items[i]["y"] == 1]
    genres = []
    for label, kind, s in (("stories", "reddit", "wp"), ("essays", "author", "essay"), ("nonfiction", "wiki", "nf"),
                           ("news", "news", "news")):
        hh = [i for i in hum if items[i]["kind"] == kind and items[i]["topic"] is not None]
        for fam in ("gpt", "claude"):
            mm = [i for i in mod if items[i]["set"] == s and items[i]["kind"] == fam]
            if hh and mm:
                genres.append({"genre": label, "family": fam,
                               **{"auc_" + k: stories.r4(auc(s[hh], s[mm])) for k, s in views.items()}})
    fixed = {}
    for name, s in views.items():
        t = float(np.sort(s[hum])[::-1][int(FALSE_ALARMS * len(hum))])   # just FALSE_ALARMS of humans above it
        kinds = {}
        for k in ("reddit", "gutenberg", "author", "wiki", "news"):
            ix = [i for i in hum if items[i]["kind"] == k]
            if ix:
                kinds[k] = stories.r4(float(np.mean(s[ix] > t)))
        sets = {}
        for st in ("base",) + SETS:
            ix = [i for i in mod if items[i]["set"] == st]
            if ix:
                sets[st] = stories.r4(float(np.mean(s[ix] > t)))
        fixed[name] = {"threshold": stories.r4(t), "caught": stories.r4(float(np.mean(s[mod] > t))),
                       "humans_called_ai": kinds, "caught_by_set": sets}
    return {"genres": genres, "fixed": fixed}


FRESH = (("holdout-wiki.jsonl", "wiki"), ("holdout2-wiki.jsonl", "wiki"), ("holdout-news.jsonl", "news"))


def fresh(data_dir=None):
    """The fresh human texts (corpus.py holdout): [(kind, row)], their embeddings and their style rows."""
    d = data_dir or DATA
    ep = emb_path("whole", d)
    emb = read_json(ep) if os.path.exists(ep) else {}
    rows = [(kind, r) for name, kind in FRESH
            if os.path.exists(os.path.join(d, "human", name)) for r in jl(os.path.join(d, "human", name)) if r["id"] in emb]
    if not rows:
        return None
    return (rows, np.array([emb[r["id"]] for _, r in rows], dtype=float),
            np.array([style_vec(r["text"]) for _, r in rows], dtype=float))


def line(items, s):
    """The score that just FALSE_ALARMS of the human texts sit above."""
    hum = [i for i, it in enumerate(items) if it["y"] == 0]
    return float(np.sort(s[hum])[::-1][int(FALSE_ALARMS * len(hum))])


def holdout(items, x, st, s_both, data_dir=None):
    """The false-alarm line on human writing it never met. The line is read off the held-out scores, as in
    better(); the detector is then trained on every text and scores fresh Wikipedia and BBC passages
    (corpus.py holdout), none of which helped train it or set the line. Returns the share above the line."""
    fr = fresh(data_dir)
    if not fr:
        return None
    rows, fx, fs = fr
    y = np.array([it["y"] for it in items], dtype=float)
    s = fit_detector(x, st, y)(fx, fs)
    t = line(items, s_both)
    out = {}
    for kind in ("wiki", "news"):
        ix = [i for i, (k, _) in enumerate(rows) if k == kind]
        if ix:
            out[kind] = {"n": len(ix), "above_line": stories.r4(float(np.mean(s[ix] > t))),
                         "above_half": stories.r4(float(np.mean(s[ix] >= 0.5)))}
    return out


HARD_SHARE, HARD_WEIGHT = 0.2, 10.0


def hard_negatives(items, x, st, s_both, data_dir=None):
    """Hard-negative weighting, in miniature: the HARD_SHARE of human texts the held-out detector scored most
    model-like count HARD_WEIGHT times over in training. Their own held-out scores picked them, so the honest
    test of what it buys is the fresh human texts, which picked nothing: false alarms there, and the catch."""
    fr = fresh(data_dir)
    if not fr:
        return None
    _, fx, fs = fr
    n = len(items)
    y = np.array([it["y"] for it in items], dtype=float)
    hum = y == 0
    w = np.where(hum & (s_both > np.quantile(s_both[hum], 1 - HARD_SHARE)), HARD_WEIGHT, 1.0)
    out = {"share": HARD_SHARE, "weight": HARD_WEIGHT}
    for name, wt in (("plain", None), ("hard", w)):
        s = s_both if wt is None else blend(cross_scores(items, x, list(range(n)), wt), cross_scores(items, st, list(range(n)), wt))
        t = line(items, s)
        out[name] = {"caught": stories.r4(float(np.mean(s[~hum] > t))),
                     "fresh": stories.r4(float(np.mean(fit_detector(x, st, y, wt)(fx, fs) > t)))}
    return out


AGE_CUT = "2026-01-01"


def aging(items, x, st, s_both, data_dir=None):
    """Will it catch the next models? Trained on the models released before AGE_CUT (by the API's creation
    date) and every human text, how much of the later models' writing does it catch; and the other way round.
    Against the detector trained on all of them, each at its own FALSE_ALARMS line."""
    p = os.path.join(data_dir or DATA, "_models.json")
    meta = read_json(p) if os.path.exists(p) else {}
    made = [(meta.get((it.get("model") or "").split("@")[0]) or {}).get("created") for it in items]
    n = len(items)
    new = np.array([it["y"] == 1 and bool(c) and c >= AGE_CUT for it, c in zip(items, made)])
    old = np.array([it["y"] == 1 and bool(c) and c < AGE_CUT for it, c in zip(items, made)])
    if not new.any() or not old.any():
        return None
    hum = [i for i in range(n) if items[i]["y"] == 0]
    out = {"cut": AGE_CUT, "n_old": int(old.sum()), "n_new": int(new.sum()),
           "models_old": len({items[i]["model"] for i in np.flatnonzero(old)}),
           "models_new": len({items[i]["model"] for i in np.flatnonzero(new)})}
    news_new = new & np.array([it["set"] == "news" for it in items])
    for name, pool in (("all", None), ("old", hum + list(np.flatnonzero(old))), ("new", hum + list(np.flatnonzero(new)))):
        s = s_both if pool is None else blend(cross_scores(items, x, pool), cross_scores(items, st, pool))
        t = line(items, s)
        out[name] = {"caught_old": stories.r4(float(np.mean(s[old] > t))), "caught_new": stories.r4(float(np.mean(s[new] > t))),
                     "news_new": stories.r4(float(np.mean(s[news_new] > t))) if news_new.any() else None}
    return out


def larger_embedding(items, st, s_both, data_dir=None):
    """The same detector on text-embedding-3-large (cut to the same 1,536 numbers by its API; detect.py embed), against the
    small model's: AUC and the catch at the FALSE_ALARMS line."""
    p = emb_path("large", data_dir)
    emb = read_json(p) if os.path.exists(p) else {}
    if not items or any(it["id"] not in emb for it in items):
        return None
    n = len(items)
    hum = [i for i in range(n) if items[i]["y"] == 0]
    mod = [i for i in range(n) if items[i]["y"] == 1]
    xl = np.array([emb[it["id"]] for it in items], dtype=float)
    s = blend(cross_scores(items, xl, list(range(n))), cross_scores(items, st, list(range(n))))
    out = {}
    for name, sc in (("small", s_both), ("large", s)):
        t = float(np.sort(sc[hum])[::-1][int(FALSE_ALARMS * len(hum))])
        out[name] = {"auc": stories.r4(auc(sc[hum], sc[mod])), "caught": stories.r4(float(np.mean(sc[mod] > t)))}
    return out


def leans(items, st, k=8):
    """The style counts that differ most between the two sides, by standardised difference of means (model
    minus human, over the pooled spread): what the style view has most to go on."""
    y = np.array([it["y"] for it in items])
    h, m = st[y == 0], st[y == 1]
    sd = np.sqrt((h.var(axis=0) + m.var(axis=0)) / 2) + 1e-9
    d = (m.mean(axis=0) - h.mean(axis=0)) / sd
    return [{"name": STYLE_NAMES[j], "human": stories.r4(float(h[:, j].mean())), "model": stories.r4(float(m[:, j].mean())),
             "d": stories.r4(float(d[j]))} for j in np.argsort(-np.abs(d))[:k]]


def lengths(items, x, st, data_dir=None):
    """How much text it needs: every text cut to its first LENGTHS words, re-embedded (embed), re-counted and
    scored the same way as the whole texts. AUC, and the share of model texts above each length's own
    FALSE_ALARMS line."""
    p = emb_path("cuts", data_dir)
    emb = read_json(p) if os.path.exists(p) else {}
    if not items or any(f"{it['id']}@{k}" not in emb for k in LENGTHS for it in items):
        return None
    n = len(items)
    hum = [i for i in range(n) if items[i]["y"] == 0]
    mod = [i for i in range(n) if items[i]["y"] == 1]

    def curve(xe, xs, words):
        s = blend(cross_scores(items, xe, list(range(n))), cross_scores(items, xs, list(range(n))))
        t = float(np.sort(s[hum])[::-1][int(FALSE_ALARMS * len(hum))])
        return {"words": words, "auc": stories.r4(auc(s[hum], s[mod])), "caught": stories.r4(float(np.mean(s[mod] > t)))}, s
    out, scores = [], {}
    for k in LENGTHS:
        r, scores[k] = curve(np.array([emb[f"{it['id']}@{k}"] for it in items], dtype=float),
                             np.array([style_vec(cut_words(it["text"], k)) for it in items], dtype=float), k)
        out.append(r)
    out.append(curve(x, st, int(np.median([len(it["text"].split()) for it in items])))[0])
    return out, scores


BIAS_WORDS = 100


def bias(items, s_cut, data_dir=None):
    """Whose writing it wrongly accuses, on the human texts of Liang et al. 2023 (corpus.py bias): TOEFL essays
    by non-native writers, US college essays, CS224N abstracts, and the TOEFL essays polished by GPT-4. The
    TOEFL essays are short, so every text, here and in training, is cut to its first BIAS_WORDS words: the
    detector is the one trained on those cuts, at its own FALSE_ALARMS line (s_cut, its held-out scores)."""
    d = data_dir or DATA
    p = os.path.join(d, "human", "bias.jsonl")
    ep = emb_path("cuts", d)
    emb = read_json(ep) if os.path.exists(ep) else {}
    rows = [r for r in jl(p) if f"{r['id']}@{BIAS_WORDS}" in emb] if os.path.exists(p) else []
    if not rows or s_cut is None:
        return None
    y = np.array([it["y"] for it in items], dtype=float)
    f = fit_detector(np.array([emb[f"{it['id']}@{BIAS_WORDS}"] for it in items], dtype=float),
                     np.array([style_vec(cut_words(it["text"], BIAS_WORDS)) for it in items], dtype=float), y)
    s = f(np.array([emb[f"{r['id']}@{BIAS_WORDS}"] for r in rows], dtype=float),
          np.array([style_vec(cut_words(r["text"], BIAS_WORDS)) for r in rows], dtype=float))
    t = line(items, s_cut)
    out = {"words": BIAS_WORDS, "line": stories.r4(t)}
    for kind in ("toefl", "college", "abstract", "toefl_polished"):
        ix = [i for i, r in enumerate(rows) if r["kind"] == kind]
        if ix:
            out[kind] = {"n": len(ix), "above_line": stories.r4(float(np.mean(s[ix] > t))),
                         "above_half": stories.r4(float(np.mean(s[ix] >= 0.5)))}
    # Show it half of these human texts (not the GPT-4 polished ones), and model abstracts written to the shown
    # abstracts' titles (probe.py academic); test on the other half and on the model abstracts for its titles.
    ap = os.path.join(d, "bias-abstracts.jsonl")
    model_abs = [r for r in jl(ap) if r.get("ok") and f"abs:{r['model']}:{r['topic']}@{BIAS_WORDS}" in emb] if os.path.exists(ap) else []
    rnd = random.Random(SEED + 5)
    shown, kept = [], []
    for kind in ("toefl", "college", "abstract"):
        rs = [r for r in rows if r["kind"] == kind]
        rnd.shuffle(rs)
        shown += rs[:len(rs) // 2]
        kept += rs[len(rs) // 2:]
    shown_ids = {r["id"] for r in shown}
    # Ten writers to a group, as with the Reddit stories: one group per kind would hold out every text of
    # that kind at once, and its texts would be scored by a detector that had never seen the kind.
    ext = items + [{"id": r["id"], "group": "h:bias-%s-%d" % (r["kind"], k // 10), "kind": "bias", "y": 0, "topic": r["id"],
                    "set": "bias", "text": r["text"]} for k, r in enumerate(shown)]
    ext += [{"id": f"abs:{r['model']}:{r['topic']}", "model": r["model"], "group": model_group(r["model"]), "kind": "abstract",
             "y": 1, "topic": r["topic"], "set": "bias", "text": r["text"]} for r in model_abs if r["topic"] in shown_ids]
    test_abs = [r for r in model_abs if r["topic"] not in shown_ids]

    def cut(its, key=lambda it: it["id"]):
        return (np.array([emb[f"{key(it)}@{BIAS_WORDS}"] for it in its], dtype=float),
                np.array([style_vec(cut_words(it["text"], BIAS_WORDS)) for it in its], dtype=float))
    xe, xs = cut(ext)
    ye = np.array([it["y"] for it in ext], dtype=float)
    se = blend(cross_scores(ext, xe, list(range(len(ext)))), cross_scores(ext, xs, list(range(len(ext)))))
    te = line(ext, se)
    f2 = fit_detector(xe, xs, ye)
    sk = f2(*cut(kept))
    sp = s[[rows.index(r) for r in kept]]
    orig = np.arange(len(ext)) < len(items)
    out["shown_half"] = {"caught_before": stories.r4(float(np.mean(s_cut[y == 1] > t))),
                         "caught_after": stories.r4(float(np.mean(se[orig & (ye == 1)] > te))),
                         "with_model_abstracts": bool(model_abs)}
    if test_abs:
        sa = f2(*cut(test_abs, key=lambda r: f"abs:{r['model']}:{r['topic']}"))
        out["shown_half"]["model_abstracts"] = {"n": len(test_abs), "before": stories.r4(float(np.mean(f(*cut(test_abs, key=lambda r: f"abs:{r['model']}:{r['topic']}")) > t))),
                                                "after": stories.r4(float(np.mean(sa > te)))}
    for kind in ("toefl", "college", "abstract"):
        ix = [i for i, r in enumerate(kept) if r["kind"] == kind]
        if ix:
            out["shown_half"][kind] = {"n": len(ix), "before": stories.r4(float(np.mean(sp[ix] > t))),
                                       "after": stories.r4(float(np.mean(sk[ix] > te)))}
    return out


def probes(items, x, st, s_both, data_dir=None):
    """Edited and evasive texts (probe.py). Each is scored by the detector that scored its source, the one
    trained without the source's writer and topic, so before and after differ only in the text. Returns,
    per probe, level and side, the share above the FALSE_ALARMS line before and after, by set and overall."""
    import probe
    d = data_dir or DATA
    ep = emb_path("probes", d)
    emb = read_json(ep) if os.path.exists(ep) else {}
    idx = {it["id"]: i for i, it in enumerate(items)}
    pr = [r for r in probe.rows(d) if r["id"] in emb and r["src"] in idx]
    if not pr:
        return None
    n = len(items)
    y = np.array([it["y"] for it in items], dtype=float)
    px = np.array([emb[r["id"]] for r in pr], dtype=float)
    ps = np.array([style_vec(r["text"]) for r in pr], dtype=float)
    src = np.array([idx[r["src"]] for r in pr])
    s = np.full(len(pr), np.nan)
    for train, test in splits(items, list(range(n))):
        sel = np.flatnonzero(np.isin(src, test))
        if len(sel) and len({items[i]["y"] for i in train}) > 1:
            s[sel] = fit_detector(x[train], st[train], y[train])(px[sel], ps[sel])
    hum = [i for i in range(n) if items[i]["y"] == 0]
    t = float(np.sort(s_both[hum])[::-1][int(FALSE_ALARMS * len(hum))])
    groups = {}
    for k, r in enumerate(pr):
        keys = [(r["probe"], r["level"], r["human"], r["set"], None), (r["probe"], r["level"], r["human"], "all", None)]
        if r.get("by"):
            keys.append((r["probe"], r["level"], r["human"], "all", r["by"]))
        for key in keys:
            groups.setdefault(key, []).append(k)
    rows = []
    for (p, lv, human, st_, by), ks in sorted(groups.items(), key=str):
        rows.append({"probe": p, "level": lv, "human": human, "set": st_, "by": by, "n": len(ks),
                     "before": stories.r4(float(np.mean(s_both[src[ks]] > t))),
                     "after": stories.r4(float(np.mean(s[ks] > t)))})
    return {"threshold": stories.r4(t), "rows": rows}


def binoculars(items, s_emb, s_both, data_dir=None):
    """The third view, once tools/binoculars.py has scored every text. The score alone needs no training (low
    is model-like); fitted as a third regression it joins the blend with a third of the weight. Each is judged
    as better() judges the two: AUC by genre, and what it catches at the line where FALSE_ALARMS of humans sit."""
    p = os.path.join(data_dir or DATA, "embeddings", "binoculars.json")
    sc = read_json(p) if os.path.exists(p) else {}
    if not items or any(it["id"] not in sc for it in items):
        return None
    bf = np.array([[sc[it["id"]][0], sc[it["id"]][1], sc[it["id"]][0] / sc[it["id"]][1]] for it in items])
    s_bino = cross_scores(items, bf, list(range(len(items))))
    views = {"two": s_both, "raw": 1 / (1 + np.exp(bf[:, 2] - 1)),   # a monotone map of -score into (0, 1)
             "three": 1 / (1 + np.exp(-(2 * logit(s_both) + logit(s_bino)) / 3))}
    return {"observer": "Qwen2.5-1.5B", "performer": "Qwen2.5-1.5B-Instruct", **better_views(items, views)}


def distances(items, x, mm):
    """Mean cosine distance from a human text to model texts on its own prompt or title, and to the same
    models' free stories. Human-to-human pairs in the same set give the floor."""
    vec = {it["id"]: x[i] for i, it in enumerate(items)}
    by_topic, free = {}, []
    for it in items:
        if it["y"] == 1 and it["set"] != "base":
            by_topic.setdefault(it["topic"], []).append(it["id"])
        if it["y"] == 1 and it["set"] == "base" and it["model"] in mm:
            free.append(it["id"])

    def cen(ids):
        return stories._unit([np.mean(stories._unit([vec[i] for i in ids]), axis=0)])[0]
    res = {}
    for label, kind in (("stories", "reddit"), ("essays", "author"), ("nonfiction", "wiki"), ("news", "news")):
        hum = [it["id"] for it in items if it["kind"] == kind and it["topic"] in by_topic]
        if not hum:
            continue
        mods = [m for h in hum for m in by_topic[h]]
        res[label] = {
            "n_human": len(hum), "n_model": len(mods),
            "matched": stories.r4(np.mean([cos_dist(vec[h], vec[m]) for h in hum for m in by_topic[h]])),
            "unmatched": stories.r4(np.mean([cos_dist(vec[h], vec[m]) for h in hum for m in free])),
            "human_human": stories.r4(np.mean([cos_dist(vec[a], vec[b]) for j, a in enumerate(hum) for b in hum[j + 1:]])),
            "centroid_matched": stories.r4(1 - cen(hum) @ cen(mods)),
            "centroid_unmatched": stories.r4(1 - cen(hum) @ cen(free))}
    return res


def map_points(items, x):
    """The topic-matched texts placed on the Stories map's own axes: the same texts and PCA as stories.py,
    with each axis's sign matched to site/stories.json."""
    base = [i for i, it in enumerate(items) if it["set"] == "base"]
    sp = os.path.join(ROOT, "site", "stories.json")
    ref = {p["id"]: (p["x"], p["y"]) for p in (read_json(sp).get("points", []) if os.path.exists(sp) else [])}
    xb = x[base]
    mean = xb.mean(axis=0)
    axes = np.linalg.svd(xb - mean, full_matrices=False)[2][:2].copy()
    pb = (xb - mean) @ axes.T
    common = [k for k, i in enumerate(base) if items[i]["id"] in ref]
    for a in range(2):
        if common and np.dot([ref[items[base[k]]["id"]][a] for k in common], pb[common, a]) < 0:
            axes[a] = -axes[a]
    pts = []
    for i, it in enumerate(items):
        if it["set"] != "base" and it["y"] == 1:
            px, py = (x[i] - mean) @ axes.T
            pts.append({"set": it["set"], "kind": it["kind"], "model": it["model"],
                        "x": stories.r4(px), "y": stories.r4(py)})
    return pts


def main():
    out = os.environ.get("MZ_OUT") or os.path.join(ROOT, "site", "detect.json")
    res = build()
    with open(out, "w", encoding="utf-8") as f:
        json.dump(res, f, indent=1, ensure_ascii=False)
    print(json.dumps({k: res[k] for k in ("base", "distances") if k in res}, indent=1)[:4000])
    print("wrote", out)


if __name__ == "__main__":
    cmd = sys.argv[1] if len(sys.argv) > 1 else "build"
    {"prompts": lambda: prep_prompts(sys.argv[2]), "estimate": estimate, "gen": gen, "embed": embed,
     "build": main}[cmd]()
