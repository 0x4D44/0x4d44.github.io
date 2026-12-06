"""Read a reader's held-out scores: catch rates at strict false-alarm lines set on held-out humans."""
import json, sys, collections
import numpy as np
rs = [json.loads(l) for l in open(sys.argv[1])]
H = [r for r in rs if r["y"] == 0 and r["split"] in ("test", "zoo")]
hs = np.sort(np.array([r["s"] for r in H]))[::-1]
out = {"n_human": len(H)}
def caught(sel, line):
    v = np.array([r["s"] for r in sel]); return round(float(np.mean(v > line)), 4) if len(v) else None
groups = {"test-mirrors (seen models, unseen titles)": [r for r in rs if r["y"] == 1 and r["split"] == "test"],
          "unseen models": [r for r in rs if r["y"] == 1 and r["split"] == "unseen"],
          "raid old models + attacks": [r for r in rs if r["y"] == 1 and r["split"] == "raid-test"],
          "zoo model texts": [r for r in rs if r["y"] == 1 and r["split"] == "zoo"]}
for fp in (0.02, 0.01, 0.005, 0.001, 0.0):
    line = hs[int(fp * len(hs))] if fp > 0 else hs[0]
    out[f"fp {fp}"] = {"line": round(float(line), 3), **{k: caught(v, line) for k, v in groups.items()}}
line = hs[int(0.001 * len(hs))]
out["humans over 0.1% line by domain"] = dict(collections.Counter(r["domain"] for r in H if r["s"] > line))
out["top humans"] = [(r["domain"], r["id"][:30], round(r["s"], 2)) for r in sorted(H, key=lambda r: -r["s"])[:10]]
out["zoo human fa @0.1% by kind"] = {k: f"{sum(r['s'] > line for r in H if r['domain']==k)}/{sum(r['domain']==k for r in H)}" for k in sorted({r['domain'] for r in H if r['split']=='zoo'})}
out["caught @0.1% by model"] = {m: caught([r for r in rs if r["y"] == 1 and r["split"] in ("test", "unseen", "zoo") and r["model"] == m], line) for m in sorted({r["model"] for r in rs if r["y"] == 1 and r["split"] in ("test","unseen","zoo")})}
out["caught @0.1% zoo by set"] = {d: caught([r for r in rs if r["y"] == 1 and r["split"] == "zoo" and r["domain"] == d], line) for d in sorted({r["domain"] for r in rs if r["y"] == 1 and r["split"] == "zoo"})}
out["raid old @0.1% by attack"] = {d: caught([r for r in groups["raid old models + attacks"] if r.get("attack") == d], line) for d in sorted({r.get("attack") for r in groups["raid old models + attacks"]})}
Z = np.sort(np.array([r["s"] for r in rs if r["y"] == 0 and r["split"] == "zoo"]))[::-1]
zm = [r for r in rs if r["y"] == 1 and r["split"] == "zoo"]
out["zoo only (lines on zoo humans)"] = {"n_human": len(Z), "n_model": len(zm), **{f"fp {fp}": caught(zm, Z[int(fp * len(Z))] if fp else Z[0]) for fp in (0.02, 0.01, 0.005, 0.0)}}
if len(sys.argv) > 2:
    P = [json.loads(l) for l in open(sys.argv[2])]
    pe = np.sort(np.array([r["s"] for r in P if r["split"] == "pool-eval"]))[::-1]
    out["web pool (C4, never trained on)"] = {"n": len(pe), "over 0.1% line": int((pe > line).sum()),
        "rate": round(float((pe > line).mean()), 5)}
    for fp in (0.001, 0.0001):
        l2 = pe[int(fp * len(pe))]
        out["web pool (C4, never trained on)"][f"line at web {fp}"] = {"line": round(float(l2), 3), **{k: caught(v, l2) for k, v in groups.items()}}
print(json.dumps(out, indent=1))
