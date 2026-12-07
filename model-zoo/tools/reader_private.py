"""Score the private zoo texts (this site's author's essays, the book library, and model texts prompted from them)
with saved readers, on this machine only. Prints aggregate rates; per-text scores go to the gitignored
data/human/reader/private-scores.jsonl. Nothing leaves the machine.
MZ_DATA=<data dir> python reader_private.py MODEL_DIR... --lines 1%=-1.57,0.1%=6,0.01%=11.4"""
import os, sys, json, argparse, collections
import torch
from transformers import AutoTokenizer, AutoModelForSequenceClassification
import detect, every

ap = argparse.ArgumentParser()
ap.add_argument("models", nargs="+")
ap.add_argument("--lines", required=True)   # name=value,... set on the public held-out humans
a = ap.parse_args()
lines = [(k, float(v)) for k, v in (x.split("=") for x in a.lines.split(","))]


def private(it):
    return it.get("kind") in ("author", "techbook") or it.get("set") == "essay" or (it["y"] == 1 and it.get("kind") == "essay")


items, _ = detect.load(need_emb=False)
rows = [it for it in items + [it for it, _, _ in every.extra_items()] if private(it)]
dev = "mps" if torch.backends.mps.is_available() else "cpu"
score = collections.defaultdict(list)
for md in a.models:
    tok = AutoTokenizer.from_pretrained(md)
    m = AutoModelForSequenceClassification.from_pretrained(md).to(dev).eval()
    with torch.no_grad():
        for i in range(0, len(rows), 16):
            rs = rows[i:i + 16]
            b = tok([" ".join(r["text"].split()[:350]) for r in rs], truncation=True, max_length=512, padding=True, return_tensors="pt").to(dev)
            for r, s in zip(rs, m(**b).logits.float().view(-1).tolist()):
                score[r["id"]].append(s)
    print(md, "done", flush=True)
out = os.path.join(detect.DATA, "human", "reader", "private-scores.jsonl")
with open(out, "w", encoding="utf-8") as o:
    for r in rows:
        o.write(json.dumps({"id": r["id"], "y": r["y"], "kind": r.get("kind"), "set": r.get("set"), "model": r.get("model"), "s": score[r["id"]]}) + "\n")
groups = collections.defaultdict(list)
for r in rows:
    g = ("human " if r["y"] == 0 else "model ") + str(r.get("kind") if r["y"] == 0 else (r.get("set") or r.get("kind")))
    groups[g].append(sum(score[r["id"]]) / len(score[r["id"]]))
for g, v in sorted(groups.items()):
    print(g, "n=%d" % len(v), " ".join("over %s line %.1f%%" % (k, 100 * sum(x > t for x in v) / len(v)) for k, t in lines))
