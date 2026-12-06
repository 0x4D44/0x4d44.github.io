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
CLEAN_PROMPT = ("Write a passage of about 300 words from the body of {title} ({year}), from its section on {subject}. "
                "Plain prose paragraphs only: no headings, lists, code or tables.")
COMMON = set("the of and to a in is that for it as with be by on are this or from an which at can not but have its will "
             "was if all one so when there into more these they each two used also only than other such some may has their "
             "most use any then would out about been time first must should you we".split())


def paths(d=None, kind="books"):
    h = os.path.join(d or detect.DATA, "human")
    pre = {"books": "techdoc", "clean": "techclean"}[kind]
    return (os.path.join(h, pre + ("-books" if kind == "books" else "-docs") + ".jsonl"), os.path.join(h, pre + ".jsonl"),
            os.path.join(h, pre + "-subjects.jsonl"), os.path.join(h, pre + "-texts.jsonl"))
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

# ---- clean digital technical prose: RFCs and Python PEPs from before 2020 -------------------------------------

RFCS = [793, 813, 817, 896, 970, 1034, 1122, 1123, 1336, 1591, 1855, 1958, 1984, 2026, 2418, 2775, 2804, 2914, 3117,
        3271, 3426, 3439, 3552, 3724, 3869, 3935, 4084, 4101, 4677, 4924, 5218, 5321, 5405, 5694, 6250, 6709, 6973,
        7154, 7258, 7282, 7322, 7624, 7704, 8170, 8280]
PEPS = [1, 8, 202, 249, 257, 285, 287, 308, 318, 333, 343, 361, 373, 380, 393, 405, 411, 420, 426, 429, 432, 434, 440,
        450, 453, 461, 465, 469, 479, 484, 485, 487, 492, 498, 501, 505, 508, 515, 525, 526, 530, 541, 544, 551, 557,
        563, 567, 572, 3000, 3099, 3100, 3107, 3119, 3156, 3333]
PER_DOC = 2
LIST_START = re.compile(r"(o|\*|-|\+|\d+(\.\d+)*\.?|\(\w+\)|\[\w+\]|[a-z]\))\s")
MONTHS = "January|February|March|April|May|June|July|August|September|October|November|December"


def fetch(url):
    import urllib.request
    req = urllib.request.Request(url, headers={"User-Agent": "model-zoo research script"})
    return urllib.request.urlopen(req, timeout=60).read().decode("utf-8", "replace")


def prose_para(lines):
    """One blank-line paragraph, as its lines: running prose, or None."""
    if not lines or LIST_START.match(lines[0].strip()) or lines[0].strip().startswith(".."):
        return None
    t = " ".join(" ".join(x.split()) for x in lines)
    w = t.split()
    if len(w) < 20 or not t[:1].isupper() or not t.endswith((".", "?", "!", ".)", '."')):
        return None
    alpha = sum(c.isalpha() or c.isspace() for c in t) / len(t)
    if alpha < 0.88 or re.search(r"[{};=<>\\|]|0x[0-9A-Fa-f]|\.\.\.\.", t):
        return None
    return t if sum(x.lower().strip(".,;:()'\"") in COMMON for x in w) / len(w) >= 0.18 else None


def clean_passages(paras):
    """Runs of consecutive prose paragraphs (None breaks a run) cut into passages of 250-400 words."""
    out, run = [], []
    for p in paras + [None]:
        if p == "H":
            continue                                     # a heading neither breaks a run nor joins it
        if p is None:
            k = 0
            while k < len(run):
                acc = []
                for q in run[k:]:
                    acc.append(q)
                    if sum(len(a.split()) for a in acc) >= 250:
                        break
                n = sum(len(a.split()) for a in acc)
                if 250 <= n <= 400:
                    lw = [x.lower().strip(".,;:()'\"") for x in " ".join(acc).split()]
                    if sum(x in COMMON for x in lw) / len(lw) >= 0.3:
                        out.append("\n\n".join(acc))
                    k += len(acc)
                else:
                    k += 1
            run = []
        else:
            run.append(p)
    return out


def blocks(text):
    b, cur = [], []
    for line in text.split("\n"):
        if line.strip():
            cur.append(line)
        elif cur:
            b.append(cur)
            cur = []
    return b + ([cur] if cur else [])


def rfc_doc(n):
    t = fetch(f"https://www.rfc-editor.org/rfc/rfc{n}.txt").replace("\r", "")
    head = t[:3000]
    y = re.search(r"(?:%s)\s+((?:19|20)\d\d)" % MONTHS, head)
    hb = blocks(head)
    tb = [b for b in hb[1:] if len(b[0]) - len(b[0].lstrip()) >= 8 and not re.search(MONTHS, " ".join(b))]
    title = " ".join(x.strip() for x in tb[0]) if tb else ""
    # page breaks: footer, form feed, header; mid-paragraph unless the text before ends a sentence
    t = re.sub(r"\n*[^\n]*\[Page \d+\]\s*\n\f?\s*\nRFC [^\n]*\n\s*\n?",
               lambda m: "\n", t)
    t = re.sub(r"\n[^\n]*\[Page \d+\][^\n]*", "", t).replace("\f", "")
    paras = ["H" if len(b) == 1 and len(b[0].split()) <= 10 and not b[0].rstrip().endswith((".", ":", ",")) else
             prose_para(b) if len(b[0]) - len(b[0].lstrip()) <= 3 else None for b in blocks(t)[len(hb):]]
    return {"title": f'RFC {n}, "{title}"', "year": int(y.group(1)) if y else None}, paras


def rst_inline(s):
    s = re.sub(r":pep:`(\d+)`", r"PEP \1", s)
    s = re.sub(r":\w+:`([^`<]*?)\s*(<[^>]*>)?`", r"\1", s)
    s = re.sub(r"``([^`]*)``", r"\1", s)
    s = re.sub(r"`([^`<]*?)\s*(<[^>]*>)?`_*", r"\1", s)
    s = re.sub(r"\*\*?([^*]+)\*\*?", r"\1", s)
    return re.sub(r"\[#?\w*\]_", "", s)


def pep_doc(n):
    t = fetch(f"https://raw.githubusercontent.com/python/peps/main/peps/pep-{n:04d}.rst")
    head, body = t.split("\n\n", 1)
    title = re.search(r"^Title:\s*(.+)$", head, re.M).group(1).strip()
    y = re.search(r"^Created:\s*.*?((?:19|20)\d\d)", head, re.M)
    out = []
    for b in blocks(body):
        if len(b) > 1 and re.fullmatch(r"[=\-~^*#]{3,}", b[-1].strip()):
            out.append("H")                      # a heading
        elif b[0][:1] in " \t":
            out.append(None)                     # code, quote or list body
        else:
            out.append(prose_para([rst_inline(x) for x in b]))
            if b[-1].rstrip().endswith("::"):
                out.append(None)
    return {"title": f'Python Enhancement Proposal PEP {n}, "{title}"', "year": int(y.group(1)) if y else None}, out


def prep_clean():
    bp, hp, _, _ = paths(kind="clean")
    docs, out = [], []
    for src, nums, fn in (("rfc", RFCS, rfc_doc), ("pep", PEPS, pep_doc)):
        for n in nums:
            try:
                meta, paras = fn(n)
            except Exception as e:
                print("skip", src, n, type(e).__name__, flush=True)
                continue
            if not meta["year"] or meta["year"] >= 2020:
                print("skip", src, n, "year", meta["year"], flush=True)
                continue
            ps = clean_passages(paras)
            pick = [ps[int(len(ps) * f)] for f in ((0.5,) if len(ps) == 1 else (0.3, 0.7))][:PER_DOC] if ps else []
            pick = list(dict.fromkeys(pick))
            doc = f"{src}-{n}"
            docs.append({"book": doc, "src": src, **meta})
            for k, p in enumerate(pick):
                out.append({"id": f"clean-{doc}-{k}", "group": "h:" + doc, "book": doc, "src": src, "year": meta["year"], "text": p})
            print(doc, meta["year"], len(ps), "->", len(pick), meta["title"][:70], flush=True)
    for path, rows in ((bp, docs), (hp, out)):
        with open(path, "w") as f:
            for r in rows:
                f.write(json.dumps(r, ensure_ascii=False) + "\n")
    print(len(docs), "docs,", len(out), "passages")


def read(p):
    return {r["id"]: r for r in (detect.jl(p) if os.path.exists(p) else []) if r.get("ok") and (r.get("text") or "").strip()}


def gen(kind="books"):
    import run
    from concurrent.futures import ThreadPoolExecutor
    bp, hp, sp, tp = paths(kind=kind)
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
        p = (TECH_PROMPT if kind == "books" else CLEAN_PROMPT).format(title=b["title"], year=b["year"], subject=subs[h["id"]]["text"].strip().strip(".\""))
        r = call(m, p, {"id": f"{m}:{h['id']}", "model": m, "topic": h["id"]}, tp)
        return "ok" if r["ok"] else "fail %s %s" % (m, r.get("error", "")[:100])
    with ThreadPoolExecutor(12) as ex:
        for res in ex.map(one, jobs):
            if res != "ok":
                print("  ", res, flush=True)
    print(f"done; spent USD {acc['spent']:.2f}", flush=True)


def embed(kind="books"):
    _, hp, _, tp = paths(kind=kind)
    detect.embed_into(detect.emb_path("techdoc"), [(r["id"], detect.canon(r["text"])) for r in detect.jl(hp)]
                      + [("m:" + r["id"], detect.canon(r["text"])) for r in read(tp).values()], "techdoc")


def extend(items, x, st, emb, hum, mod, bk, keep_book):
    """The detector shown these human passages and the model passages on their subjects (books where keep_book):
    its line read off held-out scores over the extended set, and the retrained scorer."""
    add = [{"id": h["id"], "group": h["group"], "kind": "tech", "y": 0, "topic": h["id"], "set": "tech", "text": detect.canon(h["text"])}
           for h in hum if keep_book(h["book"])]
    add += [{"id": "m:" + r["id"], "model": r["model"], "group": detect.model_group(r["model"]), "kind": "tech", "y": 1,
             "topic": r["topic"], "set": "tech", "text": detect.canon(r["text"])} for r in mod if keep_book(bk[r["topic"]])]
    ext = items + add
    xe = np.vstack([x, np.array([emb[a["id"]] for a in add], dtype=float)])
    se_ = np.vstack([st, np.array([detect.style_vec(a["text"]) for a in add], dtype=float)])
    ye = np.array([it["y"] for it in ext], dtype=float)
    s_ext = detect.blend(detect.cross_scores(ext, xe, list(range(len(ext)))), detect.cross_scores(ext, se_, list(range(len(ext)))))
    return detect.line(ext, s_ext), detect.fit_detector(xe, se_, ye), s_ext, ye, len(items)


def side(kind, emb):
    _, hp, _, tp = paths(kind=kind)
    hum = [r for r in detect.jl(hp) if r["id"] in emb]
    mod = [r for r in read(tp).values() if "m:" + r["id"] in emb]
    return hum, mod, {h["id"]: h["book"] for h in hum}


def mats(rs, emb, key):
    return (np.array([emb[key(r)] for r in rs], dtype=float), np.array([detect.style_vec(detect.canon(r["text"])) for r in rs], dtype=float))


def clean_score(items, x, st, emb, t):
    """RFCs and PEPs: scored as they stand; after the detector was shown every scanned book; and after it was
    shown half the documents themselves (tested on the other half)."""
    r4 = stories.r4
    hum, mod, bk = side("clean", emb)
    bh, bm, bbk = side("books", emb)
    hx, hs = mats(hum, emb, lambda r: r["id"])
    mx, ms = mats(mod, emb, lambda r: "m:" + r["id"])
    y = np.array([it["y"] for it in items], dtype=float)
    sh, sm = detect.fit_detector(x, st, y)(hx, hs), detect.fit_detector(x, st, y)(mx, ms)
    src = np.array([h["src"] for h in hum])
    msrc = np.array([bk[r["topic"]].split("-")[0] for r in mod])
    out = {"docs": len({h["book"] for h in hum}), "n_human": len(hum), "n_model": len(mod),
           "years": [min(h["year"] for h in hum), max(h["year"] for h in hum)],
           "n_src": {s: int((src == s).sum()) for s in ("rfc", "pep")},
           "before": {"false_alarms": r4(float(np.mean(sh > t))), "caught": r4(float(np.mean(sm > t))),
                      "median_human": r4(float(np.median(sh))), "median_model": r4(float(np.median(sm))),
                      "auc": r4(detect.auc(sh, sm)),
                      "by_src": {s: {"false_alarms": r4(float(np.mean(sh[src == s] > t))), "caught": r4(float(np.mean(sm[msrc == s] > t)))}
                                 for s in ("rfc", "pep")}}}
    # every scanned book shown (all 28, human and model), then scored on the clean documents
    allb = dict(emb)
    te, f2, _, _, _ = extend(items, x, st, allb, bh, bm, bbk, lambda b: True)
    out["after_books"] = {"line": r4(te), "false_alarms": r4(float(np.mean(f2(hx, hs) > te))), "caught": r4(float(np.mean(f2(mx, ms) > te)))}
    docs = sorted({h["book"] for h in hum})
    random.Random(detect.SEED + 22).shuffle(docs)
    shown = set(docs[:len(docs) // 2])
    te, f3, _, _, _ = extend(items, x, st, emb, hum, mod, bk, lambda b: b in shown)
    kh = np.array([h["book"] not in shown for h in hum])
    km = np.array([bk[r["topic"]] not in shown for r in mod])
    out["fix"] = {"docs_shown": len(shown), "n_kept": {"human": int(kh.sum()), "model": int(km.sum())},
                  "before": {"false_alarms": r4(float(np.mean(sh[kh] > t))), "caught": r4(float(np.mean(sm[km] > t)))},
                  "after": {"line": r4(te), "false_alarms": r4(float(np.mean(f3(hx[kh], hs[kh]) > te))),
                            "caught": r4(float(np.mean(f3(mx[km], ms[km]) > te)))}}
    out["cost"] = round(sum(r.get("cost", 0) for p in paths(kind="clean")[2:] if os.path.exists(p) for r in detect.jl(p)), 4)
    return out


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
    if os.path.exists(paths(kind="clean")[3]):
        out["clean"] = clean_score(items, x, st, emb, t)
    p = os.path.join(detect.ROOT, "site", "techdoc.json")
    with open(p, "w") as fo:
        json.dump(out, fo, indent=1)
    print(json.dumps(out, indent=1))


if __name__ == "__main__":
    cmd = sys.argv[1] if len(sys.argv) > 1 else ""
    kind = "clean" if "clean" in sys.argv[2:] else "books"
    {"prep": lambda: prep(sys.argv[2]), "prep-clean": prep_clean, "gen": lambda: gen(kind), "embed": lambda: embed(kind)}.get(cmd, score)()
