"""Binoculars scores (Hans et al. 2024) from two small open models, run locally: no text leaves the machine.

For a passage, log-perplexity is how surprised the performer model is by each next token, averaged; cross-
perplexity is how surprised the performer would be, on average, by the observer's own guess at that token.
Their ratio is the score: model text is unsurprising for its kind, so it scores low, and human text high.
It needs no training, so it is a third view the detector's other two cannot see.

Not part of the site's toolchain: it needs torch and transformers, which live in their own venv
(~/.venvs/model-zoo-binoculars). Take the GPU lock to run it:

  deltic lock run gpu --for 120 --reason binoculars -- ~/.venvs/model-zoo-binoculars/bin/python tools/binoculars.py [books_dir]

Scores every detector text, and with books_dir every passage of the books library, into
../data/embeddings/binoculars.json as {id: [log_ppl, log_x_ppl]} (resumable; the books' ids are file#chunk,
so the file stays out of git with the rest of that directory).
"""
import json
import os
import sys
import time

import torch
from transformers import AutoModelForCausalLM, AutoTokenizer

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
import detect  # noqa: E402

OBSERVER, PERFORMER = "Qwen/Qwen2.5-1.5B", "Qwen/Qwen2.5-1.5B-Instruct"   # one tokenizer, as the method needs
MAX_TOKENS = 512
PATH = os.path.join(detect.DATA, "embeddings", "binoculars.json")


def scorer():
    dev = "mps" if torch.backends.mps.is_available() else "cpu"
    tok = AutoTokenizer.from_pretrained(OBSERVER)
    obs, perf = (AutoModelForCausalLM.from_pretrained(m, dtype=torch.float16).to(dev).eval()
                 for m in (OBSERVER, PERFORMER))

    @torch.no_grad()
    def score(text):
        ids = tok(text, return_tensors="pt", truncation=True, max_length=MAX_TOKENS).input_ids.to(dev)
        lo, lp = obs(ids).logits[0, :-1].float(), perf(ids).logits[0, :-1].float()
        nxt = ids[0, 1:]
        log_ppl = torch.nn.functional.cross_entropy(lp, nxt).item()
        x_ppl = (torch.softmax(lo, -1) * -torch.log_softmax(lp, -1)).sum(-1).mean().item()
        return [round(log_ppl, 5), round(x_ppl, 5)]
    return score


def main():
    texts = [(it["id"], it["text"]) for it in detect.load()[0]]
    if len(sys.argv) > 1:
        import books
        texts += [(p["id"], p["text"]) for p in books.whole(books.collect(sys.argv[1]))]
    have = detect.read_json(PATH) if os.path.exists(PATH) else {}
    todo = [(i, t) for i, t in texts if i not in have and t.strip()]
    print(f"{len(todo)} to score, {len(have)} done", flush=True)
    score, t0 = scorer(), time.time()
    for k, (i, t) in enumerate(todo, 1):
        have[i] = score(t)
        if k % 200 == 0 or k == len(todo):
            with open(PATH, "w") as f:
                json.dump(have, f)
            print(f"  {k}/{len(todo)} {(time.time() - t0) / k:.2f}s each", flush=True)


if __name__ == "__main__":
    main()
