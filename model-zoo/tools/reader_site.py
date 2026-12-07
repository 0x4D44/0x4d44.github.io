"""site/reader.json for the detector page's reader chapter: metrics only, no texts.
python reader_site.py RUNS_DIR TAG [TAG...]   (the reader is the average of the tagged runs' scores)
Reads, from RUNS_DIR: scores-<tag>.jsonl, attack2-<tag>.jsonl, attack3-<tags>.jsonl (optional), pool-<tag>.jsonl,
h2.jsonl, h3-<tag>.jsonl and recent-<tag>.jsonl (optional), and ../private-scores.jsonl (aggregates only).
The humans for the lines are the held-out test humans, h3 and the C4 web pool."""
import json, os, sys, collections, random
RUNS, TAGS = sys.argv[1], sys.argv[2:]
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
    S["a3:" + r["id"]] = sum(r["s"]) / len(r["s"])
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
    era[(r["src"], r["era"])].append(RC[r["id"]])
recent = [{"src": s, "era": e, "n": len(v), **{name: round(sum(x > t for x in v) / len(v), 4) for name, t in line.items()}}
          for (s, e), v in sorted(era.items())]
priv = collections.defaultdict(list)
for r in jl(os.path.join(RUNS, "..", "private-scores.jsonl")):
    k = ("human " if r["y"] == 0 else "model ") + str(r["kind"] if r["y"] == 0 else (r.get("set") or r["kind"]))
    priv[k].append(sum(r["s"]) / len(r["s"]))
out = {"tags": TAGS, "n_humans": len(humans), "lines": {k: round(v, 3) for k, v in line.items()},
       "groups": [{"name": g, **rates(v)} for g, v in groups if rates(v)],
       "attacks3": [{"name": k, **rates(v)} for k, v in fam.items()],
       "boot_1_in_1000": [round(bs[5], 4), round(bs[100], 4), round(bs[194], 4)],
       "recent": recent,
       "humans_over_1_in_1000": sorted(([k, v[0], v[1]] for k, v in by_src.items()), key=lambda x: -x[1] / x[2]),
       "private": {k: {"n": len(v), **{name: round(sum(x > t for x in v) / len(v), 4) for name, t in line.items()}} for k, v in priv.items()}}
json.dump(out, open(OUT, "w"), indent=1)
print(json.dumps(out)[:3000])
