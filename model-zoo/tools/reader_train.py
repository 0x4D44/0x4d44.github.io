"""Fine-tune a reader on pack.jsonl (+ RAID's own model rows) and score everything it did not train on.
Runs on the CUDA box: python train.py DIR [--epochs 2] [--model answerdotai/ModernBERT-base] [--tag r1]"""
import argparse, hashlib, json, math, os, random, time
import torch
from transformers import AutoTokenizer, AutoModelForSequenceClassification

ap = argparse.ArgumentParser()
ap.add_argument("dir")
ap.add_argument("--model", default="answerdotai/ModernBERT-base")
ap.add_argument("--epochs", type=float, default=2)
ap.add_argument("--lr", type=float, default=3e-5)
ap.add_argument("--bs", type=int, default=16)
ap.add_argument("--maxlen", type=int, default=512)
ap.add_argument("--raid_old", type=int, default=8000)
ap.add_argument("--tag", default="r1")
ap.add_argument("--extra", default="")   # more training rows (jsonl), e.g. hard negatives
ap.add_argument("--pool", default="")    # human rows only scored, never trained on (unless mined into --extra)
a = ap.parse_args()
D = a.dir
rng = random.Random(0x4D44)


def jl(p):
    with open(p, encoding="utf-8") as f:
        return [json.loads(l) for l in f if l.strip()]


def split(title):
    v = int(hashlib.sha1(("split:" + title).encode()).hexdigest(), 16) % 10
    return "train" if v < 7 else "dev" if v < 8 else "test"


rows = jl(os.path.join(D, "pack.jsonl"))
old = []
for name in ("raid_model.jsonl", "raid_model2.jsonl"):
    p = os.path.join(D, name)
    if os.path.exists(p):
        for r in jl(p):
            t = " ".join((r["generation"] or "").split()[:350])
            if len(t.split()) >= 40 and (r["title"] or "").strip():
                old.append({"id": "raidm:" + r["id"], "text": t, "y": 1, "model": "raid-" + r["model"], "domain": r["domain"],
                            "attack": r["attack"], "split": "raid-" + split(r["title"].strip())})
rng.shuffle(old)
tr_old = [r for r in old if r["split"] == "raid-train"][:a.raid_old]
te_old = [r for r in old if r["split"] == "raid-test"][:3000]
for r in tr_old:
    r["split"] = "train"
rows += tr_old + te_old
if a.extra:
    rows += jl(a.extra)
TRAIN = ("train", "zoo-train", "mined")
train = [r for r in rows if r["split"] in TRAIN]
score = [r for r in rows if r["split"] not in TRAIN]
npos = sum(r["y"] for r in train); nneg = len(train) - npos
print(f"train {len(train)} ({nneg} human, {npos} model); score {len(score)}", flush=True)

dev = torch.device("cuda")
tok = AutoTokenizer.from_pretrained(a.model)
model = AutoModelForSequenceClassification.from_pretrained(a.model, num_labels=1).to(dev)
w_pos = torch.tensor(nneg / max(npos, 1), device=dev)   # balance the classes
opt = torch.optim.AdamW(model.parameters(), lr=a.lr, weight_decay=0.01)
steps = math.ceil(len(train) / a.bs) * a.epochs
warm = int(0.05 * steps)
sched = torch.optim.lr_scheduler.LambdaLR(opt, lambda s: min(1.0, (s + 1) / max(warm, 1)) * max(0.0, (steps - s) / max(steps - warm, 1)))


def batch(rs):
    enc = tok([r["text"] for r in rs], truncation=True, max_length=a.maxlen, padding=True, return_tensors="pt")
    return {k: v.to(dev) for k, v in enc.items()}


step, t0 = 0, time.time()
model.train()
while step < steps:
    order = train[:]
    rng.shuffle(order)
    for i in range(0, len(order), a.bs):
        if step >= steps:
            break
        rs = order[i:i + a.bs]
        y = torch.tensor([float(r["y"]) for r in rs], device=dev)
        with torch.autocast("cuda", dtype=torch.bfloat16):
            logit = model(**batch(rs)).logits.squeeze(-1).float()
        loss = torch.nn.functional.binary_cross_entropy_with_logits(logit, y, pos_weight=w_pos)
        loss.backward()
        torch.nn.utils.clip_grad_norm_(model.parameters(), 1.0)
        opt.step(); sched.step(); opt.zero_grad()
        step += 1
        if step % 100 == 0:
            print(f"step {step}/{steps} loss {loss.item():.4f} {time.time() - t0:.0f}s", flush=True)

model.eval()
out = open(os.path.join(D, f"scores-{a.tag}.jsonl"), "w", encoding="utf-8")
with torch.no_grad():
    for i in range(0, len(score), 64):
        rs = score[i:i + 64]
        with torch.autocast("cuda", dtype=torch.bfloat16):
            lg = model(**batch(rs)).logits.squeeze(-1).float().tolist()
        for r, s in zip(rs, lg):
            out.write(json.dumps({k: r.get(k) for k in ("id", "y", "split", "model", "domain", "attack")} | {"s": s}) + "\n")
out.close()
if a.pool:
    pool = jl(a.pool)
    with open(os.path.join(D, f"pool-{a.tag}.jsonl"), "w", encoding="utf-8") as po, torch.no_grad():
        for i in range(0, len(pool), 128):
            rs = pool[i:i + 128]
            with torch.autocast("cuda", dtype=torch.bfloat16):
                lg = model(**batch(rs)).logits.squeeze(-1).float().tolist()
            for r, s in zip(rs, lg):
                po.write(json.dumps({"id": r["id"], "split": r["split"], "s": s}) + "\n")
model.save_pretrained(os.path.join(D, f"model-{a.tag}"))
tok.save_pretrained(os.path.join(D, f"model-{a.tag}"))
print("DONE", time.time() - t0, flush=True)
