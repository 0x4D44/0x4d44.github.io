"""Tests for model-zoo/tools/stories.py. Run from the worktree root:
python3 -m unittest model-zoo/tests/test_stories.py
"""
import importlib.util
import json
import os
import re
import tempfile
import unittest

import numpy as np

HERE = os.path.dirname(os.path.abspath(__file__))
_spec = importlib.util.spec_from_file_location(
    "stories", os.path.join(os.path.dirname(HERE), "tools", "stories.py"))
S = importlib.util.module_from_spec(_spec)
_spec.loader.exec_module(S)


class Metrics(unittest.TestCase):
    def test_tokenize(self):
        self.assertEqual(S.tokenize("Don’t STOP, it's 3 o'clock!"),
                         ["don't", "stop", "it's", "o'clock"])

    def test_ttr_and_mattr(self):
        self.assertAlmostEqual(S.ttr(["a", "a", "b", "c"]), 0.75)
        # windows of 2 over a a b c: (a a)=0.5, (a b)=1, (b c)=1 -> 2.5/3
        self.assertAlmostEqual(S.mattr(["a", "a", "b", "c"], window=2), 2.5 / 3)
        # shorter than window falls back to plain TTR
        self.assertAlmostEqual(S.mattr(["a", "a"], window=50), 0.5)

    def test_distinct_n(self):
        t = [["a", "b", "a", "b"]]
        self.assertAlmostEqual(S.distinct_n(t, 1), 0.5)       # a,b / 4
        self.assertAlmostEqual(S.distinct_n(t, 2), 2 / 3)     # ab,ba,ab
        self.assertAlmostEqual(S.distinct_n(t + [["a", "b"]], 2), 2 / 4)  # pooled

    def test_jaccard_and_self_overlap(self):
        self.assertAlmostEqual(S.jaccard({1, 2, 3}, {2, 3, 4}), 0.5)
        self.assertEqual(S.jaccard({1}, {2}), 0.0)
        # trigram sets: {abc,bcd}, {bcd,cde}, {xyz}: pairs 1/3, 0, 0 -> 1/9
        docs = [list("abcd"), list("bcde"), list("xyz")]
        self.assertAlmostEqual(S.self_overlap(docs), 1 / 9)

    def test_yule_k(self):
        # a a b c: n=4, sum f^2 = 6 -> 10000 * 2 / 16
        self.assertAlmostEqual(S.yule_k(["a", "a", "b", "c"]), 1250.0)
        self.assertEqual(S.yule_k(["a", "b", "c"]), 0.0)

    def test_mtld_forward_partial_factor(self):
        # a b a c d e c, threshold 0.72.
        # a=1.0, ab=1.0, aba=2/3 <= 0.72 -> full factor 1, reset.
        # c=1.0, cd=1.0, cde=1.0, cdec=3/4=0.75 > 0.72, stream ends.
        # partial factor = (1 - 0.75) / (1 - 0.72) = 0.25/0.28 = 0.892857...
        # factors = 1.892857, MTLD forward = 7 / 1.892857 = 3.69811...
        toks = list("abacdec")
        self.assertAlmostEqual(S.mtld_pass(toks), 7 / (1 + 0.25 / 0.28))
        self.assertAlmostEqual(S.mtld_pass(toks), 3.698113, places=5)
        # backward pass of the same text: c e d c a b a
        # c,ce,ced=1.0, cedc=3/4 (no), cedca=4/5=.8, cedcab=5/6, cedcaba=5/7=.714 <= .72
        # -> 1 factor at the very end, no partial: 7/1 = 7
        self.assertAlmostEqual(S.mtld_pass(toks[::-1]), 7.0)
        self.assertAlmostEqual(S.mtld(toks), (3.698113 + 7.0) / 2, places=4)

    def test_mtld_repeated_word_is_low(self):
        # a, aa=0.5 -> a factor every 2 tokens: 20 tokens / 10 factors = 2
        self.assertAlmostEqual(S.mtld(["a"] * 20), 2.0)

    def test_mtld_no_repeats_is_length(self):
        # no factor completes; partial factor is (1-1)/(0.28)=0, so by convention MTLD = length
        toks = ["w%d" % i for i in range(30)]
        self.assertEqual(S.mtld(toks), 30.0)

    def test_mtld_threshold_matters(self):
        toks = list("abacdec")
        self.assertNotAlmostEqual(S.mtld_pass(toks, 0.72), S.mtld_pass(toks, 0.60))

    def test_names(self):
        n = S.names('The day was bright. Marta met Mr Jones on Monday in Paris. "Hello," said Tom.')
        self.assertEqual(n, {"Jones": 1, "Paris": 1, "Tom": 1})

    def test_ai_rate(self):
        toks = ["the", "whisper", "of", "a", "tapestry"] + ["x"] * 995
        self.assertAlmostEqual(S.ai_rate([toks]), 2.0)

    def test_pca(self):
        rng = np.random.default_rng(0)
        x = rng.normal(size=(200, 5)) * np.array([10, 3, 1, 0.5, 0.1]) + 7
        coords, ratio = S.pca2(x)
        self.assertEqual(coords.shape, (200, 2))
        self.assertGreater(coords[:, 0].var(), coords[:, 1].var())
        self.assertGreater(ratio[0], ratio[1])
        self.assertAlmostEqual(abs(coords.mean()), 0.0, places=6)

    def test_spread_and_closest_pair(self):
        v = [[1, 0], [1, 0], [0, 1]]
        self.assertEqual(S.closest_pair(["a", "b", "c"], v)[:2], ("a", "b"))
        self.assertAlmostEqual(S.cos_dist_spread([[1, 0], [1, 0]]), 0.0)
        self.assertGreater(S.cos_dist_spread([[1, 0], [0, 1]]), 0.2)


WP_SENTENCE = ("the lighthouse keeper counted seventeen purple umbrellas drifting past the "
               "window every single tuesday morning without fail")


class EndToEnd(unittest.TestCase):
    def test_no_human_text_in_output(self):
        with tempfile.TemporaryDirectory() as d:
            os.makedirs(os.path.join(d, "human"))
            os.makedirs(os.path.join(d, "embeddings"))
            with open(os.path.join(d, "_models.json"), "w") as f:
                json.dump({"m1": {"provider": "openai"}}, f)
            rows = []
            for i in range(3):
                rows.append({"model": "m1@thinking", "sample": i, "ok": True,
                             "text": "Title %d\n\nZed walked home. It was late and Zed was tired %d." % (i % 2, i)})
            rows.append({"model": "m1@thinking", "sample": 9, "ok": False, "text": ""})
            with open(os.path.join(d, "q33-story.jsonl"), "w") as f:
                f.write("\n".join(json.dumps(r) for r in rows) + "\n{broken json")
            wp = [{"source": "wp", "group": "wp-00", "id": "wp-%d" % i,
                   "text": "Quentin said %s. Then story number %d ended quietly at dawn." % (WP_SENTENCE, i)}
                  for i in range(3)]
            with open(os.path.join(d, "human", "writingprompts.jsonl"), "w") as f:
                f.write("\n".join(json.dumps(r) for r in wp) + "\n")
            gb = [{"group": "Saki", "id": "pg-%d" % i, "text": "Clovis spoke at length number %d." % i}
                  for i in range(2)]
            with open(os.path.join(d, "human", "gutenberg.jsonl"), "w") as f:
                f.write("\n".join(json.dumps(r) for r in gb) + "\n")
            ax = [{"source": "author", "group": "0x4D44", "id": "ax-%d" % i, "article": "Private title %d" % i,
                   "text": "Marmalade %s number %d." % (WP_SENTENCE, i)} for i in range(2)]
            with open(os.path.join(d, "human", "author.jsonl"), "w") as f:
                f.write("\n".join(json.dumps(r) for r in ax) + "\n")
            rng = np.random.default_rng(1)
            emb = {"m1@thinking-s0": rng.normal(size=8).tolist(),
                   "m1@thinking-s1": rng.normal(size=8).tolist(),
                   "wp-0": rng.normal(size=8).tolist(), "wp-1": rng.normal(size=8).tolist(),
                   "wp-2": rng.normal(size=8).tolist(), "pg-0": rng.normal(size=8).tolist(),
                   "ax-0": rng.normal(size=8).tolist(), "ax-1": rng.normal(size=8).tolist()}
            with open(os.path.join(d, "embeddings", "stories.json"), "w") as f:
                json.dump(emb, f)

            out = S.build(data_dir=d)
            blob = json.dumps(out)

            words = re.findall(r"[a-z]+", " ".join(r["text"] for r in wp).lower())
            for i in range(len(words) - 7):
                self.assertNotIn(" ".join(words[i:i + 8]), blob.lower())
            for w in ("lighthouse keeper", "umbrellas", "Quentin", "Marmalade", "Private title"):
                self.assertNotIn(w.lower(), blob.lower())

            g = out["groups"]["m1@thinking"]
            self.assertEqual((g["kind"], g["provider"], g["n"]), ("model", "openai", 3))
            self.assertAlmostEqual(g["title_repeat"], 0.6667, places=3)  # Title 0, 1, 0: two repeat
            self.assertEqual(g["names_top"][0], {"name": "Zed", "count": 3})
            self.assertEqual(out["groups"]["wp-00"]["kind"], "writingprompts")
            self.assertIn("names_distinct", out["groups"]["wp-00"])
            self.assertNotIn("names_top", out["groups"]["wp-00"])
            self.assertEqual(out["groups"]["Saki"]["kind"], "gutenberg")
            self.assertEqual(out["groups"]["0x4D44"]["kind"], "author")
            self.assertIsNotNone(out["groups"]["0x4D44"]["spread"])
            self.assertEqual(len(out["points"]), 8)
            self.assertIsNone(out["groups"]["Saki"]["spread"])  # only one vector
            self.assertIn("closest_pair", g)
            for k in ("groups", "points", "method", "generated"):
                self.assertIn(k, out)


_dspec = importlib.util.spec_from_file_location(
    "detect", os.path.join(os.path.dirname(HERE), "tools", "detect.py"))
D = importlib.util.module_from_spec(_dspec)
_dspec.loader.exec_module(D)


def _items():
    """Two models with free stories and topic-matched texts, Reddit writers on those topics, an author."""
    items = []
    for m in ("m1", "m1@thinking", "m2"):
        items += [{"group": D.model_group(m), "y": 1, "topic": None} for _ in range(3)]
        items += [{"group": D.model_group(m), "y": 1, "topic": "wp-%03d" % t} for t in range(12)]
    items += [{"group": "h:wp-%02d" % (t // 4), "y": 0, "topic": "wp-%03d" % t} for t in range(12)]
    items += [{"group": "h:wp-09", "y": 0, "topic": None} for _ in range(5)]
    items += [{"group": "h:Saki", "y": 0, "topic": None} for _ in range(4)]
    return items


class GroupedSplit(unittest.TestCase):
    def test_no_group_or_topic_in_both_train_and_test(self):
        items = _items()
        seen = []
        for train, test in D.splits(items, list(range(len(items)))):
            self.assertTrue(test)
            self.assertEqual(D.leaks(items, train, test), set(), "leak in a test unit")
            seen += test
        self.assertEqual(sorted(seen), list(range(len(items))))  # every text is tested exactly once

    def test_thinking_variant_is_the_same_group(self):
        self.assertEqual(D.model_group("m1@thinking"), D.model_group("m1"))

    def test_leak_check_sees_a_random_split(self):
        items = _items()
        idx = list(range(len(items)))
        test, train = idx[::3], [i for i in idx if i % 3]
        self.assertTrue(D.leaks(items, train, test))

    def test_logreg_separates_and_scores(self):
        rng = np.random.default_rng(3)
        x = np.vstack([rng.normal(size=(40, 6)) + 2, rng.normal(size=(40, 6)) - 2])
        y = np.array([1] * 40 + [0] * 40, dtype=float)
        s = D.fit_logreg(x, y)(x)
        self.assertGreater((s[:40] >= 0.5).mean(), 0.95)
        self.assertLess((s[40:] >= 0.5).mean(), 0.05)
        self.assertAlmostEqual(D.auc([0.1, 0.2], [0.3, 0.2]), 0.875)

    def test_build_publishes_no_human_text(self):
        with tempfile.TemporaryDirectory() as d:
            os.makedirs(os.path.join(d, "human", "prompts"))
            os.makedirs(os.path.join(d, "embeddings"))
            rng = np.random.default_rng(5)
            emb = {}
            emb_ai = set()
            def put(i, ai):
                emb[i] = (rng.normal(size=8) + (1.5 if ai else -1.5)).tolist()
                if ai:
                    emb_ai.add(i)
            q = [{"model": m, "sample": s, "ok": True, "text": "Title\nA model story %d." % s}
                 for m in ("gpt-a", "claude-b", "claude-c") for s in range(4)]
            for r in q:
                put("%s-s%s" % (r["model"], r["sample"]), True)
            with open(os.path.join(d, "q33-story.jsonl"), "w") as f:
                f.write("\n".join(json.dumps(r) for r in q) + "\n")
            wp = [{"group": "wp-%02d" % (i // 3), "id": "wp-%03d" % i, "text": "Quentin said %s %d." % (WP_SENTENCE, i)}
                  for i in range(9)]
            ax = [{"group": "0x4D44", "id": "ax-%d" % i, "article": "2025.01.01 - Private title %d" % i,
                   "text": "Marmalade passage %d." % i} for i in range(3)]
            gb = [{"group": "Saki", "id": "pg-%d" % i, "text": "Clovis %d." % i} for i in range(3)]
            wk = [{"group": "wiki-%d" % (i // 2), "id": "wiki-%02d" % i, "title": "Zeppelin harbour %d" % i,
                   "text": "Encyclopaedic %d." % i} for i in range(6)]
            nw = [{"group": "news-%d" % (i // 3), "id": "news-%03d" % i, "title": "Ferry strike %d" % i,
                   "text": "Bulletin %d." % i} for i in range(7)]       # four matched, three human-side only
            for name, rows in (("writingprompts", wp), ("author", ax), ("gutenberg", gb), ("wikipedia", wk), ("news", nw)):
                with open(os.path.join(d, "human", name + ".jsonl"), "w") as f:
                    f.write("\n".join(json.dumps(r) for r in rows) + "\n")
                for r in rows:
                    put(r["id"], False)
            gen = [{"set": "wp", "model": m, "topic": "wp-%03d" % t, "sample": 0, "ok": True, "text": "Matched %d" % t}
                   for m in ("gpt-a", "claude-b") for t in range(0, 9, 2)]
            gen += [{"set": "essay", "model": m, "topic": "ax-%d" % t, "sample": 0, "ok": True, "text": "Essay %d" % t}
                    for m in ("gpt-a", "claude-b") for t in range(3)]
            gen += [{"set": "nf", "model": m, "topic": "wiki-%02d" % t, "sample": 0, "ok": True, "text": "Explainer %d" % t}
                    for m in ("gpt-a", "claude-b") for t in range(6)]
            gen += [{"set": "news", "model": m, "topic": "news-%03d" % t, "sample": 0, "ok": True, "text": "Report %d" % t}
                    for m in ("gpt-a", "claude-b") for t in range(4)]
            for kind in ("wp", "essay", "nf", "news"):
                with open(os.path.join(d, "detect-%s.jsonl" % kind), "w") as f:
                    f.write("\n".join(json.dumps(r) for r in gen if r["set"] == kind) + "\n")
            for r in gen:
                put(D.gen_id(r), True)
            with open(os.path.join(d, "embeddings", "canon.json"), "w") as f:
                json.dump(emb, f)

            out = D.build(data_dir=d)
            blob = json.dumps(out).lower()
            for w in ("lighthouse", "quentin", "marmalade", "private title", "clovis", "wp-0", "ax-",
                      "zeppelin", "encyclopaedic", "wiki-", "ferry", "bulletin", "news-"):
                self.assertNotIn(w, blob)
            self.assertEqual(out["base"]["kinds"]["reddit"]["n_human"], 9)
            self.assertEqual(out["base"]["kinds"]["claude"]["n_model"], 8)
            self.assertEqual(out["base"]["kinds"]["reddit"]["fpr"], 0.0)
            self.assertEqual(out["models_matched"], ["claude-b", "gpt-a"])
            stories_row = [r for r in out["matched"]["rows"] if r["genre"] == "stories" and r["family"] == "gpt"][0]
            self.assertEqual(stories_row["matched_new"]["n_human"], 5)   # the Reddit stories whose prompts were used
            self.assertEqual(stories_row["matched_new"]["n_model"], 5)
            self.assertEqual(len(out["map"]), len(gen))
            self.assertIn("stories", out["distances"])
            self.assertIn("nonfiction", out["distances"])
            self.assertNotIn("wiki", out["base"]["kinds"])    # the original table keeps its original texts
            nf_row = [r for r in out["matched"]["rows"] if r["genre"] == "nonfiction" and r["family"] == "claude"][0]
            self.assertEqual(nf_row["matched_new"]["n_human"], 6)
            self.assertEqual(nf_row["matched_new"]["n_model"], 6)
            self.assertEqual(out["matched"]["humans_new"]["wiki"]["n_human"], 6)
            news_row = [r for r in out["matched"]["rows"] if r["genre"] == "news" and r["family"] == "gpt"][0]
            self.assertEqual(news_row["matched_new"]["n_human"], 4)      # only the matched articles in the matched row
            self.assertEqual(out["matched"]["humans_new"]["news"]["n_human"], 7)   # every article for false alarms
            self.assertIn("news", out["distances"])
            fixed = out["better"]["fixed"]["both"]
            n_h = {"reddit": 9, "gutenberg": 3, "author": 3, "wiki": 6, "news": 7}
            called = sum(fixed["humans_called_ai"][k] * n for k, n in n_h.items()) / sum(n_h.values())
            self.assertLessEqual(called, out["better"]["false_alarms"])   # the threshold holds false alarms to the target
            self.assertEqual({(g["genre"], g["family"]) for g in out["better"]["genres"]},
                             {(g, f) for g in ("stories", "essays", "nonfiction", "news") for f in ("gpt", "claude")})
            self.assertNotIn("binoculars", out)              # no third view until every text has its score
            self.assertNotIn("holdout", out["better"])       # nor a fresh-human check without fresh humans
            hw = [{"group": "hwiki-0", "id": "hwiki-%02d" % i, "title": "Fresh %d" % i, "text": "Gazetteer %d." % i} for i in range(4)]
            with open(os.path.join(d, "human", "holdout-wiki.jsonl"), "w") as f:
                f.write("\n".join(json.dumps(r) for r in hw) + "\n")
            for r in hw:
                put(r["id"], False)
            with open(os.path.join(d, "embeddings", "canon.json"), "w") as f:
                json.dump(emb, f)
            hb = D.build(data_dir=d)
            self.assertEqual(hb["better"]["holdout"]["wiki"]["n"], 4)
            self.assertNotIn("news", hb["better"]["holdout"])
            self.assertNotIn("gazetteer", json.dumps(hb).lower())
            self.assertEqual(hb["base"], out["base"])       # the fresh texts train nothing
            hn = hb["better"]["hard_negatives"]
            self.assertEqual(hn["plain"]["caught"], hb["better"]["fixed"]["both"]["caught"])   # weight 1 is the detector
            self.assertTrue(0 <= hn["hard"]["fresh"] <= 1)
            self.assertNotIn("aging", hb)                    # no release dates, no aging test
            with open(os.path.join(d, "_models.json"), "w") as f:
                json.dump({"gpt-a": {"created": "2025-05-01"}, "claude-b": {"created": "2025-06-01"},
                           "claude-c": {"created": "2026-03-01"}}, f)
            ag = D.build(data_dir=d)["aging"]
            self.assertEqual((ag["n_new"], ag["models_new"], ag["models_old"]), (4, 1, 2))   # claude-c's four stories
            self.assertNotIn("probes", hb)
            pe = {}
            with open(os.path.join(d, "human", "probe.jsonl"), "w") as f:
                for i in range(6):
                    r = {"id": "polish:light:p:wp-%03d" % i, "probe": "polish", "level": "light", "by": "p", "src": "wp-%03d" % i,
                         "set": "wp", "human": True, "ok": True, "text": "Tidied %d." % i}
                    f.write(json.dumps(r) + "\n")
                    pe[r["id"]] = (rng.normal(size=8) + 1.5).tolist()      # the edit makes it read as a model's
            with open(os.path.join(d, "embeddings", "canon-probe.json"), "w") as f:
                json.dump(pe, f)
            pb = D.build(data_dir=d)
            self.assertNotIn("tidied", json.dumps(pb).lower())
            row = [r for r in pb["probes"]["rows"] if r["set"] == "all" and r["by"] is None][0]
            by = [r for r in pb["probes"]["rows"] if r["by"] == "p"]
            self.assertEqual([(r["set"], r["n"]) for r in by], [("all", row["n"])])   # one per-editor row, pooled over sets
            self.assertEqual((row["probe"], row["level"], row["human"], row["n"]), ("polish", "light", True, 6))
            self.assertEqual(row["before"], 0.0)
            self.assertGreater(row["after"], row["before"])
            self.assertNotIn("lengths", pb)
            with open(os.path.join(d, "embeddings", "canon-length.json"), "w") as f:
                json.dump({"%s@%d" % (i, k): v for i, v in emb.items() for k in D.LENGTHS}, f)
            ln = D.build(data_dir=d)["lengths"]
            self.assertEqual([r["words"] for r in ln[:-1]], list(D.LENGTHS))
            self.assertTrue(all(0.5 <= r["auc"] <= 1 for r in ln))
            self.assertNotIn("bias", D.build(data_dir=d))
            le = {"%s@%d" % (i, k): v for i, v in emb.items() for k in D.LENGTHS}
            with open(os.path.join(d, "human", "bias.jsonl"), "w") as f:
                for i in range(3):
                    f.write(json.dumps({"kind": "toefl", "id": "bias-toefl-%d" % i, "text": "Exam essay %d." % i}) + "\n")
                    le["bias-toefl-%d@%d" % (i, D.BIAS_WORDS)] = (rng.normal(size=8) - 1.5).tolist()
            with open(os.path.join(d, "embeddings", "canon-length.json"), "w") as f:
                json.dump(le, f)
            bo = D.build(data_dir=d)
            self.assertEqual(bo["bias"]["toefl"]["n"], 3)
            self.assertEqual(bo["bias"]["shown_half"]["toefl"]["n"], 2)       # one shown in training, two kept to test
            self.assertNotIn("exam essay", json.dumps(bo).lower())
            bino = {i: [2.0 + (0 if i in emb_ai else 1) + rng.normal() * 0.1, 3.0] for i in emb}
            with open(os.path.join(d, "embeddings", "binoculars.json"), "w") as f:
                json.dump(bino, f)
            b = D.build(data_dir=d)["binoculars"]
            self.assertEqual(set(b["fixed"]), {"two", "raw", "three"})
            self.assertGreater(min(g["auc_raw"] for g in b["genres"]), 0.9)    # low score reads as model

    def test_canon_types_both_sides_alike(self):
        self.assertEqual(D.canon("“Well,” she said - it’s *late*.\n\nNext -- para."), D.canon('"Well," she said — it\'s late. Next — para.'))
        self.assertEqual(D.canon("A well-known co-op."), "A well-known co-op.")     # a hyphen inside a word stays

    def test_every_style_count_has_a_name(self):
        self.assertEqual(len(D.STYLE_NAMES), len(D.style_vec("One. Two.")))

    def test_style_vec_ignores_typesetting_but_sees_habits(self):
        a = D.style_vec("“Well,” she said -- it's late. *Very* late.")
        b = D.style_vec('"Well," she said — it’s late. Very late.')
        self.assertEqual(a, b)
        dash = D.MARKS.index("—")
        self.assertEqual(D.style_vec("It rained - we stayed.")[dash], D.style_vec("It rained — we stayed.")[dash])
        self.assertEqual(D.style_vec("A [the essay's title] B.")[D.MARKS.index("(")], 0)
        semi = D.MARKS.index(";")
        self.assertGreater(D.style_vec("We ate; we left; we slept.")[semi], D.style_vec("We ate. We left. We slept.")[semi])

    def test_news_passage_skips_the_lead_and_the_sign_off(self):
        lead = "Lead paragraph that sums the whole story up in one go for the reader."
        body = ["Body paragraph number %d says something new about the ferry dispute today." % i for i in range(30)]
        text = "\n".join([lead] + body[:15] + ["Follow BBC Wales on Facebook, external and X, external."] + body[15:])
        t = D.corpus.news_passage(text)
        self.assertNotIn("Lead paragraph", t)
        self.assertNotIn("external", t)
        self.assertGreaterEqual(len(t.split()), 250)
        self.assertIsNone(D.corpus.news_passage(lead + "\nToo short."))

    def test_unbrand(self):
        self.assertEqual(D.corpus.unbrand("Rain fell. He told BBC Radio Ulster's show.\n\nThe BBC has asked. \"No,\" he said. "
                                          "BBC News said it, told the BBC."), "Rain fell.\n\n\"No,\" he said.")
        self.assertEqual(D.corpus.unbrand("The BBC said so."), "")

    def test_scrub_drops_the_heading_and_the_title(self):
        t = D.scrub("# On Owning Nothing\n\nI wrote on owning nothing last year. On Owning Nothing, again.", "On Owning Nothing")
        self.assertNotIn("owning nothing", t.lower())
        self.assertFalse(t.startswith("#"))
        self.assertEqual(t.count(D.TITLE_MARK), 2)
        self.assertEqual(D.scrub("Plain text.", None), "Plain text.")

    def test_committed_essays_carry_no_title(self):
        data = os.path.join(os.path.dirname(HERE), "data")
        with open(os.path.join(data, "detect-essay.jsonl")) as f:
            rows = [json.loads(l) for l in f]
        self.assertTrue(rows)
        self.assertFalse([r for r in rows if (r.get("text") or "").lstrip().startswith("#")])
        ap = os.path.join(data, "human", "author.jsonl")
        if os.path.exists(ap):                        # the titles are local only; check them where they are
            with open(ap) as f:
                titles = [D.essay_title(json.loads(l)["article"]).lower() for l in f]
            blob = "\n".join((r.get("text") or "") for r in rows).lower()
            self.assertFalse([t for t in titles if t in blob])



_bspec = importlib.util.spec_from_file_location("books", os.path.join(os.path.dirname(HERE), "tools", "books.py"))
BK = importlib.util.module_from_spec(_bspec)
_bspec.loader.exec_module(BK)


class Books(unittest.TestCase):
    def test_labels_follow_the_file_where_it_says_otherwise(self):
        self.assertEqual(BK.label("2025.02.05 - o1-pro - Short stories", "SS04 - The Memory Auditor.md"), "o1-pro")
        self.assertEqual(BK.label("2025.02.05 - o1-pro - Short stories", "2025.02.24 - 01 - X (temp=0.7).md"), "gemini")
        self.assertIsNone(BK.label("2025.02.05 - o1-pro - Short stories", "HG10a - Y (GPT4).md"))
        self.assertEqual(BK.label("2025.11.07 - mixed - o1 o3 and Gemini", "Z - o3-mini-high (8.5).md"), "o3-mini")
        self.assertIsNone(BK.label("2026.06.08 - mixed - Chat shows", "a.md"))

    def test_site_file_has_no_text_or_titles(self):
        rng = np.random.default_rng(7)
        with tempfile.TemporaryDirectory() as b:
            para = "The heron counted the barges, and she did not say a word to anybody. " * 6
            for coll, model in (("2025.01.01 - claude-x - Secret Harbour", "claude-x"), ("2025.01.02 - o9 - Quiet Mill", "o9"),
                                ("2025.01.03 - unknown - Hidden Lane", "unknown")):
                for k in range(4):
                    p = os.path.join(b, "fiction", "short-stories", coll)
                    os.makedirs(p, exist_ok=True)
                    with open(os.path.join(p, "Chapter %d - Velvet Orchard.md" % k), "w") as f:
                        f.write("# Velvet Orchard\n\n" + "\n\n".join("%s %d %d. %s" % (model, k, j, para) for j in range(30)))
            real = BK.embed
            BK.embed = lambda pas: np.vstack([rng.normal(size=8) + (2 if p["model"].startswith("claude") else -2) for p in pas])
            old = (BK.MIN_ID, BK.CAP_UNKNOWN)
            BK.MIN_ID = (10, 3)
            try:
                with tempfile.TemporaryDirectory() as d:
                    os.makedirs(os.path.join(d, "embeddings"))
                    os.makedirs(os.path.join(d, "human"))
                    emb = {}
                    with open(os.path.join(d, "q33-story.jsonl"), "w") as f:
                        for s in range(6):
                            f.write(json.dumps({"model": "gpt-a", "sample": s, "ok": True, "text": "T\n" + para}) + "\n")
                            emb["gpt-a-s%d" % s] = (rng.normal(size=8) + 2).tolist()
                    with open(os.path.join(d, "human", "gutenberg.jsonl"), "w") as f:
                        for s in range(6):
                            f.write(json.dumps({"group": "Saki", "id": "pg-%d" % s, "text": "y"}) + "\n")
                            emb["pg-%d" % s] = (rng.normal(size=8) - 2).tolist()
                    with open(os.path.join(d, "embeddings", "canon.json"), "w") as f:
                        json.dump(emb, f)
                    out = BK.build(b, data_dir=d)
            finally:
                BK.embed = real
                BK.MIN_ID, BK.CAP_UNKNOWN = old
            blob = json.dumps(out).lower()
            for w in ("heron", "barges", "secret harbour", "quiet mill", "hidden lane", "velvet", "chapter"):
                self.assertNotIn(w, blob)
            self.assertEqual(out["who"]["models"]["classes"], ["claude-x", "o9"])
            self.assertEqual(out["unknown"][0]["date"], "2025.01.03")
            row = [r for r in out["detector"] if r["model"] == "claude-x" and r["form"] is None][0]
            self.assertEqual(row["n_docs"], 4)
            self.assertEqual(row["documents"], 1.0)                  # every passage reads as AI, so every document does


if __name__ == "__main__":
    unittest.main()
