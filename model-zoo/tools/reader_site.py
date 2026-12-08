"""site/reader.json for the detector page's reader chapter: metrics only, no texts.
python reader_site.py RUNS_DIR TAG [TAG...]   (the reader is the average of the tagged runs' scores)
Reads, from RUNS_DIR: scores-<tag>.jsonl, attack2-<tag>.jsonl, attack3-<tags>.jsonl (optional), pool-<tag>.jsonl,
h2.jsonl, h3-<tag>.jsonl and recent-<tag>.jsonl (optional), and ../private-scores.jsonl (aggregates only).
The humans for the lines are the held-out test humans, h3 and the C4 web pool."""
import json, os, sys, collections, random
RUNS = sys.argv[1]
TAGS = [t for t in sys.argv[2:] if not t.startswith("para=")]
PT = next((t[5:] for t in sys.argv[2:] if t.startswith("para=")), None)   # a paragraph reader, added as a second voice
OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "site", "reader.json")
LINES = (("1 in 100", 0.01), ("1 in 1,000", 0.001), ("1 in 10,000", 0.0001))


def jl(p):
    return [json.loads(l) for l in open(p, encoding="utf-8") if l.strip()] if os.path.exists(p) else []


def avg(rows_by_tag, key="s"):
    out = {}
    for t, rows in rows_by_tag.items():
        for r in rows:
            v = r[key]
            out.setdefault(r["id"], []).append(sum(v) / len(v) if isinstance(v, list) else v)
    return {k: sum(v) / len(v) for k, v in out.items() if len(v) == len(rows_by_tag)}


meta = {r["id"]: r for r in jl(os.path.join(RUNS, "scores-%s.jsonl" % TAGS[0]))}
S = avg({t: jl(os.path.join(RUNS, "scores-%s.jsonl" % t)) for t in TAGS})
S.update(avg({t: jl(os.path.join(RUNS, "attack2-%s.jsonl" % t)) for t in TAGS}))
src = {r["id"]: r["src"] for r in jl(os.path.join(RUNS, "h2.jsonl"))}
humans = [i for i, r in meta.items() if r["y"] == 0 and r["split"] in ("test", "zoo", "h2") and i in S]
H3 = jl(os.path.join(RUNS, "h3-%s.jsonl" % TAGS[0]))
S.update(avg({t: jl(os.path.join(RUNS, "h3-%s.jsonl" % t)) for t in TAGS}))
src.update({r["id"]: r["src"] for r in H3})
pool = avg({t: jl(os.path.join(RUNS, "pool-%s.jsonl" % t)) for t in TAGS})
S.update(pool)
src.update({i: "web" for i in pool})
humans += [r["id"] for r in H3 if r["id"] in S] + list(pool)
ZT = None
if PT:   # the paragraph reader's text score is the mean of its two most model-like paragraphs
    def top2(u):
        s = sorted(u, reverse=True)
        return sum(s[:2]) / len(s[:2])
    T = {r["id"]: top2(r["u"]) for n in ("scores", "atk23", "h3", "pool", "recent", "ptest") for r in jl(os.path.join(RUNS, "%s-%s.jsonl" % (n, PT)))}

    def zs(v):
        m = sum(v) / len(v)
        return m, (sum((x - m) ** 2 for x in v) / len(v)) ** 0.5
    ZS, ZT = zs([S[i] for i in humans]), zs([T[i] for i in humans])

    def blend(i, s):   # each voice scaled by its spread on the same humans, then summed
        return (s - ZS[0]) / ZS[1] + (T[i] - ZT[0]) / ZT[1]
    S = {i: blend(i, s) for i, s in S.items() if i in T}
hv = sorted((S[i] for i in humans), reverse=True)
line = {name: hv[int(f * len(hv))] for name, f in LINES}


def rates(ids):
    v = [S[i] for i in ids if i in S]
    return {"n": len(v), **{name: round(sum(x > t for x in v) / len(v), 4) for name, t in line.items()}} if v else None


ids = lambda f: [i for i, r in meta.items() if f(r)]
groups = [("Models it trained on, new titles", ids(lambda r: r["y"] == 1 and r["split"] == "test")),
          ("Models it never saw (Gemini 3.8 Flash, Gemini 4 Neon, Claude Opus 4.8)", ids(lambda r: r["y"] == 1 and r["split"] == "unseen")),
          ("Zoo model texts", ids(lambda r: r["y"] == 1 and r["split"] == "zoo")),
          ("Mirrors of the newer human sources", ids(lambda r: r["split"] == "test-h2m")),
          ("Told to sound human (gpt-4o-mini, Claude Haiku 5.5)", ids(lambda r: r["split"] == "attack")),
          ("Paraphrased", [i for i in S if i.startswith("atkparaphrase")]),
          ("Retyped casually, with typos and opinions", [i for i in S if i.startswith("atkcasual")]),
          ("RAID's 2023 models, with its own attacks", ids(lambda r: r["split"] == "raid-test"))]
a3p = os.path.join(RUNS, "attack3-%s.jsonl" % "".join(t[1:] for t in TAGS))
A3 = jl(a3p)
for r in A3:
    S["a3:" + r["id"]] = sum(r["s"]) / len(r["s"]) if not PT else blend(r["id"], sum(r["s"]) / len(r["s"]))
fam = collections.defaultdict(list)
for r in A3:
    fam["Seven makers it never saw" if r["kind"] == "family" else
        "Two rewrites in a row" if r["kind"] == "chain" else "Half human: a person's opening, continued by a model"].append("a3:" + r["id"])
    if r["kind"] == "family":
        fam[r["model"].split("/")[1]].append("a3:" + r["id"])
# bootstrap the middle line over the humans
random.seed(1)
mv = [S[i] for i in groups[0][1] + groups[1][1]]
hs = [S[i] for i in humans]
bs = []
for _ in range(200):
    x = sorted((random.choice(hs) for _ in hs), reverse=True)
    t = x[int(0.001 * len(x))]
    bs.append(sum(v > t for v in mv) / len(mv))
bs.sort()
by_src = collections.defaultdict(lambda: [0, 0])
for i in humans:
    s = src.get(i) or ("zoo" if meta[i]["split"] == "zoo" else "RAID")
    by_src[s][1] += 1
    by_src[s][0] += S[i] > line["1 in 1,000"]
RC = avg({t: jl(os.path.join(RUNS, "recent-%s.jsonl" % t)) for t in TAGS})
era = collections.defaultdict(list)
for r in jl(os.path.join(RUNS, "recent-%s.jsonl" % TAGS[0])):
    era[(r["src"], r["era"])].append(RC[r["id"]] if not PT else blend(r["id"], RC[r["id"]]))
recent = [{"src": s, "era": e, "n": len(v), **{name: round(sum(x > t for x in v) / len(v), 4) for name, t in line.items()}}
          for (s, e), v in sorted(era.items())]
priv = collections.defaultdict(list)
PP = {r["id"]: top2(r["u"]) for r in jl(os.path.join(RUNS, "..", "private-para-%s.jsonl" % PT))} if PT else {}
for r in jl(os.path.join(RUNS, "..", "private-scores.jsonl")):
    k = ("human " if r["y"] == 0 else "model ") + str(r["kind"] if r["y"] == 0 else (r.get("set") or r["kind"]))
    v = sum(r["s"]) / len(r["s"])
    priv[k].append(v if not PT else (v - ZS[0]) / ZS[1] + (PP[r["id"]] - ZT[0]) / ZT[1])
# paragraph-boundary test: web pages with their paragraph breaks, and the same pages with model paragraphs
para = []
if PT:
    W = {r["id"]: sum(r["s"][t] for t in TAGS) / len(TAGS) for r in jl(os.path.join(RUNS, "ptest-flat-scores.jsonl"))}
    pt = jl(os.path.join(RUNS, "ptest-%s.jsonl" % PT))
    for name, f in (("Web pages with their paragraphs, all human (wrongly called AI)", lambda r: not r.get("op")),
                    ("A person's opening, the rest written by a model", lambda r: r.get("op") == "cont"),
                    ("One middle paragraph written by a model", lambda r: r.get("op") == "mid"),
                    ("The opening paragraph written by a model", lambda r: r.get("op") == "open")):
        v = [blend(r["id"], W[r["id"]]) for r in pt if f(r)]
        para.append({"name": name, "n": len(v), **{k: round(sum(x > t for x in v) / len(v), 4) for k, t in line.items()}})
out = {"tags": TAGS + ([PT] if PT else []), "para_test": para, "n_humans": len(humans), "lines": {k: round(v, 3) for k, v in line.items()},
       "groups": [{"name": g, **rates(v)} for g, v in groups if rates(v)],
       "attacks3": [{"name": k, **rates(v)} for k, v in fam.items()],
       "boot_1_in_1000": [round(bs[5], 4), round(bs[100], 4), round(bs[194], 4)],
       "recent": recent,
       "humans_over_1_in_1000": sorted(([k, v[0], v[1]] for k, v in by_src.items()), key=lambda x: -x[1] / x[2]),
       "private": {k: {"n": len(v), **{name: round(sum(x > t for x in v) / len(v), 4) for name, t in line.items()}} for k, v in priv.items()}}
json.dump(out, open(OUT, "w"), indent=1)
print(json.dumps(out)[:3000])
