"""Score a jsonl of {"id", "text", ...} with saved readers on this machine (MPS, CUDA or CPU).
python reader_score.py IN OUT MODEL_DIR...  -> OUT rows: the input's fields minus text, plus "s": [one score per model]"""
import sys, json, torch
from transformers import AutoTokenizer, AutoModelForSequenceClassification

dev = "cuda" if torch.cuda.is_available() else "mps" if torch.backends.mps.is_available() else "cpu"
rows = [json.loads(l) for l in open(sys.argv[1], encoding="utf-8") if l.strip()]
rows = [r for r in rows if r.get("ok", True) and len((r.get("text") or "").split()) >= 40]
order = sorted(range(len(rows)), key=lambda i: len(rows[i]["text"]))
s = [[] for _ in rows]
for md in sys.argv[3:]:
    tok = AutoTokenizer.from_pretrained(md)
    m = AutoModelForSequenceClassification.from_pretrained(md).to(dev).eval()
    with torch.no_grad():
        for b in range(0, len(order), 32):
            ix = order[b:b + 32]
            enc = tok([" ".join(rows[i]["text"].split()[:350]) for i in ix], truncation=True, max_length=512, padding=True, return_tensors="pt").to(dev)
            for i, v in zip(ix, m(**enc).logits.float().view(-1).tolist()):
                s[i].append(v)
    print(md, "done", flush=True)
with open(sys.argv[2], "w", encoding="utf-8") as o:
    for r, v in zip(rows, s):
        o.write(json.dumps({k: x for k, x in r.items() if k != "text"} | {"s": v}) + "\n")
