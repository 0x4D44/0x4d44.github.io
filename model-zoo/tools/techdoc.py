#!/usr/bin/env python3
"""Technical writing from before the models: does the detector accuse it, and does showing it some fix that?

The human side is prose from printed technical books (1979 to 2017) in a private library: four passages of about
300 words from each, from the middle of the book, paragraphs only (code, tables and listings dropped). Which books,
and the passages, stay out of git (../data/human/); the site shows only the rates. A small model names each
passage's subject, and four models write a passage on that subject as from that book.

    techdoc.py prep <library root>   passages, from the private book list data/human/techdoc-books.jsonl
    techdoc.py gen                   subjects (gpt-4o-mini) and the four models' passages (cap TECHDOC_BUDGET, USD 4)
    techdoc.py embed                 embed both sides (canonical text)
    techdoc.py                       score, and write ../site/techdoc.json

Score: the detector trained on every text scores all of these at the published pooled line. Then the books are
split in half; the detector is retrained with one half's human passages and the model passages on their subjects,
its line set again from held-out scores, and tested on the other half.
"""
import json
import os
import random
import re
import sys
import threading

import numpy as np

import detect
import stories

WRITERS = ["gpt-4.1", "gpt-5", "claude-haiku-4-5-20251001", "claude-sonnet-4-6"]
PER_BOOK = 4
BUDGET = float(os.environ.get("TECHDOC_BUDGET", "4.0"))
SUBJECT_PROMPT = ("In at most ten words, name the specific subject of this passage from a technical book, "
                  "as a section title would. Reply with only the subject.\n\n{text}")
TECH_PROMPT = ("Write a passage of about 300 words from the body of the technical book \"{title}\" ({year}), from its section on "
               "{subject}. Plain prose paragraphs only: no headings, lists, code or tables.")
COMMON = set("the of and to a in is that for it as with be by on are this or from an which at can not but have its will "
             "was if all one so when there into more these they each two used also only than other such some may has their "
             "most use any then would out about been time first must should you we".split())


def paths(d=None):
    h = os.path.join(d or detect.DATA, "human")
    return (os.path.join(h, "techdoc-books.jsonl"), os.path.join(h, "techdoc.jsonl"),
            os.path.join(h, "techdoc-subjects.jsonl"), os.path.join(h, "techdoc-texts.jsonl"))


def prose_line(line):
    w = line.split()
    if len(w) < 6:
        return False
    alpha = sum(c.isalpha() or c.isspace() for c in line) / len(line)
    if alpha < 0.88 or re.search(r"[{};=<>\\|]|0x[0-9A-Fa-f]|\.\.\.\.", line):
        return False
    return sum(x.lower().strip(".,;:()'\"") in COMMON for x in w) / len(w) >= 0.18


def paragraphs(pages_text):
    """Whole paragraphs of running prose: maximal runs of prose lines that start a sentence and end one. A run cut
    by a figure, a listing or a page break loses the cut piece, never joins across it."""
    out, cur = [], []

    def close():
        t = " ".join(cur)
        t = re.sub(r"[\u00ad\u2010\u2011-]\s+(?=[a-z])", "", t)    # words hyphenated across lines
        t = " ".join(t.split())
        if len(t.split()) >= 40 and t[:1].isupper() and t.endswith((".", "?", "!", ".\"", ".)")):
            out.append(t)
        cur.clear()
    for t in pages_text:
        for line in t.split("\n"):
            line = line.strip()
            if re.match(r"(Figure|Fig\.|Table|Listing|Program|Example)\s*[0-9A-Z]", line):
                close()
                continue
            if prose_line(line) or (cur and 1 <= len(line.split()) < 6 and line.endswith((".", "?", "!"))):
                cur.append(line)
                if len(line.split()) < 6:
                    close()
            else:
                close()
        close()
    return out


def passage(pages_text, lo=250, hi=400):
    """About 300 words of whole consecutive paragraphs from a few pages, or None."""
    out = []
    for p in paragraphs(pages_text):
        out.append(p)
        if sum(len(x.split()) for x in out) >= lo:
            break
    words = " ".join(out).split()
    if len(words) < lo or len(words) > hi:
        return None
    lw = [x.lower().strip(".,;:()'\"") for x in words]
    if sum(x in COMMON for x in lw) / len(lw) < 0.3:
        return None
    return "\n\n".join(out)


def prep(root):
    from pypdf import PdfReader
    bp, hp, _, _ = paths()
    out = []
    for b in detect.jl(bp):
        try:
            r = PdfReader(os.path.join(root, b["file"]))
        except Exception as e:
            print("skip", b["book"], type(e).__name__)
            continue
        n = len(r.pages)
        got = []
        for k in range(40):                         # candidate starts spread over the middle of the book
            if len(got) >= PER_BOOK:
                break
            p = int(n * (0.2 + 0.6 * ((k * 0.61803) % 1)))
            if any(abs(p - q) < 15 for q in got):
                continue
            try:
                t = passage([r.pages[i].extract_text() or "" for i in range(p, min(p + 3, n))])
            except Exception:
                t = None
            if t:
                got.append(p)
                out.append({"id": f"tech-{b['book'][5:]}-{len(got) - 1}", "group": "h:" + b["book"], "book": b["book"],
                            "year": b["year"], "page": p, "text": t})
        print(b["book"], b["year"], len(got), flush=True)
    with open(hp, "w") as f:
        for r in out:
            f.write(json.dumps(r, ensure_ascii=False) + "\n")
    print(len(out), "passages")


def read(p):
    return {r["id"]: r for r in (detect.jl(p) if os.path.exists(p) else []) if r.get("ok") and (r.get("text") or "").strip()}


def gen():
    import run
    from concurrent.futures import ThreadPoolExecutor
    bp, hp, sp, tp = paths()
    books = {b["book"]: b for b in detect.jl(bp)}
    hum = detect.jl(hp)
    live = run.live_models()
    lock = threading.Lock()
    acc = {"spent": sum(r.get("cost", 0) for p in (sp, tp) if os.path.exists(p) for r in detect.jl(p))}

    def call(model, prompt, rec, path):
        r = run.call_retry(model, live[model], prompt, detect.MAX_TOKENS)
        c = run.cost(model, r.get("usage", {})) if r["ok"] else 0.0
        if r.get("text"):
            r["text"] = detect.prose(r["text"])
        with lock:
            acc["spent"] += c
            with open(path, "a") as f:
                f.write(json.dumps({**rec, "cost": c, **r}, ensure_ascii=False) + "\n")
        return r
    subs = read(sp)
    with ThreadPoolExecutor(8) as ex:
        list(ex.map(lambda h: call("gpt-4o-mini", SUBJECT_PROMPT.format(text=h["text"]), {"id": h["id"]}, sp), [h for h in hum if h["id"] not in subs]))
    subs, have = read(sp), read(tp)
    jobs = [(m, h) for h in hum for m in WRITERS if h["id"] in subs and f"{m}:{h['id']}" not in have]
    print(f"{len(jobs)} texts; spent USD {acc['spent']:.2f} of {BUDGET:.2f}", flush=True)

    def one(j):
        m, h = j
        if acc["spent"] > BUDGET:
            return "budget"
        b = books[h["book"]]
        p = TECH_PROMPT.format(title=b["title"], year=b["year"], subject=subs[h["id"]]["text"].strip().strip(".\""))
        r = call(m, p, {"id": f"{m}:{h['id']}", "model": m, "topic": h["id"]}, tp)
        return "ok" if r["ok"] else "fail %s %s" % (m, r.get("error", "")[:100])
    with ThreadPoolExecutor(12) as ex:
        for res in ex.map(one, jobs):
            if res != "ok":
                print("  ", res, flush=True)
    print(f"done; spent USD {acc['spent']:.2f}", flush=True)


def embed():
    _, hp, _, tp = paths()
    detect.embed_into(detect.emb_path("techdoc"), [(r["id"], detect.canon(r["text"])) for r in detect.jl(hp)]
                      + [("m:" + r["id"], detect.canon(r["text"])) for r in read(tp).values()], "techdoc")


def score():
    items, x = detect.load()
    st = detect.style_matrix(items)
    y = np.array([it["y"] for it in items], dtype=float)
    _, hp, _, tp = paths()
    emb = detect.read_json(detect.emb_path("techdoc"))
    hum = [r for r in detect.jl(hp) if r["id"] in emb]
    mod = [r for r in read(tp).values() if "m:" + r["id"] in emb]
    yr = {h["id"]: h["year"] for h in hum}
    bk = {h["id"]: h["book"] for h in hum}

    def mats(rs, key):
        return (np.array([emb[key(r)] for r in rs], dtype=float), np.array([detect.style_vec(detect.canon(r["text"])) for r in rs], dtype=float))
    hx, hs = mats(hum, lambda r: r["id"])
    mx, ms = mats(mod, lambda r: "m:" + r["id"])
    t = detect.read_json(os.path.join(detect.ROOT, "site", "audit.json"))["current"]["line"]   # the published pooled 2% line
    f = detect.fit_detector(x, st, y)
    sh, sm = f(hx, hs), f(mx, ms)
    digital = np.array([yr[h["id"]] >= 2007 for h in hum])
    out = {"line": t, "books": len({h["book"] for h in hum}), "n_human": len(hum), "n_model": len(mod), "writers": WRITERS,
           "years": [min(yr.values()), max(yr.values())],
           "before": {"false_alarms": stories.r4(float(np.mean(sh > t))), "caught": stories.r4(float(np.mean(sm > t))),
                      "median_human": stories.r4(float(np.median(sh))), "median_model": stories.r4(float(np.median(sm))),
                      "auc": stories.r4(detect.auc(sh, sm)),
                      "false_alarms_scanned": stories.r4(float(np.mean(sh[~digital] > t))), "n_scanned": int((~digital).sum()),
                      "false_alarms_digital": stories.r4(float(np.mean(sh[digital] > t))), "n_digital": int(digital.sum())}}
    # Show it half the books: their human passages and the model passages on their subjects. Test on the rest.
    books = sorted({h["book"] for h in hum})
    random.Random(detect.SEED + 21).shuffle(books)
    shown = set(books[:len(books) // 2])
    add = [{"id": h["id"], "group": h["group"], "kind": "tech", "y": 0, "topic": h["id"], "set": "tech", "text": detect.canon(h["text"])}
           for h in hum if h["book"] in shown]
    add += [{"id": "m:" + r["id"], "model": r["model"], "group": detect.model_group(r["model"]), "kind": "tech", "y": 1,
             "topic": r["topic"], "set": "tech", "text": detect.canon(r["text"])} for r in mod if bk[r["topic"]] in shown]
    ext = items + add
    xe = np.vstack([x, np.array([emb[a["id"]] for a in add], dtype=float)])
    se_ = np.vstack([st, np.array([detect.style_vec(a["text"]) for a in add], dtype=float)])
    ye = np.array([it["y"] for it in ext], dtype=float)
    s_ext = detect.blend(detect.cross_scores(ext, xe, list(range(len(ext)))), detect.cross_scores(ext, se_, list(range(len(ext)))))
    te = detect.line(ext, s_ext)
    f2 = detect.fit_detector(xe, se_, ye)
    kh = np.array([h["book"] not in shown for h in hum])
    km = np.array([bk[r["topic"]] not in shown for r in mod])
    orig = np.arange(len(ext)) < len(items)
    out["fix"] = {"books_shown": len(shown), "n_shown": {"human": int((~kh).sum()), "model": int((~km).sum())},
                  "n_kept": {"human": int(kh.sum()), "model": int(km.sum())},
                  "before": {"false_alarms": stories.r4(float(np.mean(sh[kh] > t))), "caught": stories.r4(float(np.mean(sm[km] > t)))},
                  "after": {"line": stories.r4(te), "false_alarms": stories.r4(float(np.mean(f2(hx[kh], hs[kh]) > te))),
                            "caught": stories.r4(float(np.mean(f2(mx[km], ms[km]) > te))),
                            "caught_rest": stories.r4(float(np.mean(s_ext[orig & (ye == 1)] > te)))}}
    out["cost"] = round(sum(r.get("cost", 0) for p in paths()[2:] if os.path.exists(p) for r in detect.jl(p)), 4)
    p = os.path.join(detect.ROOT, "site", "techdoc.json")
    with open(p, "w") as fo:
        json.dump(out, fo, indent=1)
    print(json.dumps(out, indent=1))


if __name__ == "__main__":
    cmd = sys.argv[1] if len(sys.argv) > 1 else ""
    {"prep": lambda: prep(sys.argv[2]), "gen": gen, "embed": embed}.get(cmd, score)()
