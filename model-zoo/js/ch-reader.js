/* Chapter: the fine-tuned reader. A transformer trained to tell model writing from human writing, measured at
   strict false-alarm lines on held-out humans. Metrics only (site/reader.json, built in the private 0x4D44/mdgram repo by tools/reader_site.py). */
Zoo.chapter("reader", ["reader"], function (el, data) {
  var h = Zoo.h, R = data.reader;
  function pc(x) { return x == null ? "–" : x > 0 && x < 0.001 ? "<0.1%" : x === 1 || x === 0 ? Math.round(x * 100) + "%" : (x * 100).toFixed(x > 0.99 || x < 0.1 ? 1 : 0) + "%"; }
  var MAKERS = { "deepseek-v4.1-flash": "DeepSeek V4.1 Flash", "qwen4-max": "Qwen4 Max", "mistral-large-4-0": "Mistral Large 4", "grok-4.7": "Grok 4.7",
    "glm-5.4": "GLM 5.4", "kimi-k3.1-pro": "Kimi K3.1 Pro", "command-a-plus": "Cohere Command A Plus" };
  function num(n) { return Number(n).toLocaleString("en-GB"); }
  var LINES = ["1 in 100", "1 in 1,000", "1 in 10,000"];
  function table(rows, first) {
    return h("div", { class: "table-wrap" }, [h("table", { class: "data" }, [
      h("thead", null, [h("tr", null, [h("th", { text: first }), h("th", { class: "num", text: "Texts" })].concat(
        LINES.map(function (l) { return h("th", { class: "num", text: l }); })))]),
      h("tbody", null, rows.map(function (r) {
        return h("tr", null, [h("td", { text: MAKERS[r.name] ? "  " + MAKERS[r.name] : r.name }), h("td", { class: "num", text: num(r.n) })].concat(
          LINES.map(function (l) { return h("td", { class: "num", text: pc(r[l]) }); })));
      }))])]);
  }
  var G = R.groups, main = G[0], unseen = G[1];
  Zoo.head(el, "A second detector", "A reader, trained to tell",
    "The simple detector above is two straight cuts. Here we trained a transformer (ModernBERT, the base and large sizes) to read a text and say who wrote it, " +
    "and set ourselves a hard goal: catch 99% of model texts while wrongly accusing no more than one person in a thousand. " +
    "That is the standard commercial detectors claim. Every number below is on texts the reader never trained on.");
  el.appendChild(h("h3", { class: "part", text: "Where it stands" }));
  el.appendChild(h("p", { class: "note", text: "Each column sets the line so that only that share of " + num(R.n_humans) +
    " held-out human texts is wrongly called AI, then asks how much model writing lands over it. " +
    "The reader combines three trained runs: two that read the whole text (" + R.tags.slice(0, 2).join(" and ") + ") and one that reads it a paragraph at a time (" + R.tags[2] + ", weighted double), each scaled by how its scores spread over the same humans; a text crosses a line on either its blended score or any single paragraph past the paragraph alarm. The humans come from 26 sources, nine of them never trained on, and include 59,566 ordinary web pages. " +
    "At one person in a thousand it catches " + pc(main["1 in 1,000"]) + " of texts from models it trained on, and " + pc(unseen["1 in 1,000"]) +
    " from three models it never saw: short of the 99% we aimed for. Resampling the humans puts the first figure between " +
    (R.boot_1_in_1000[0] * 100).toFixed(1) + "% and " + (R.boot_1_in_1000[2] * 100).toFixed(1) + "%" + "." }));
  el.appendChild(table(G, "Model writing"));
  if (R.attacks3 && R.attacks3.length) {
    el.appendChild(h("h4", { class: "sub", text: "Harder tests" }));
    el.appendChild(h("p", { class: "note", text: "Writing from seven makers the reader never trained on, rewrites stacked two deep, and texts that are half human: " +
      "the opening of a real person's text, continued by a model. The half-human texts are the open hole. The reader scores a whole text at once, " +
      "and a person's own words carry much of it under the line. All three runs trained on 1,500 such texts, from other makers and other people, which took the catch from about a third to " + pc(R.attacks3[R.attacks3.length - 1]["1 in 1,000"]) + ". " +
      "Scoring each half on its own, without that training, did not help: short stretches of real people's writing look machine-made far more often." }));
    el.appendChild(table(R.attacks3, "Test"));
  }
  if (R.para_test && R.para_test.length) {
    var PTx = R.para_test;
    el.appendChild(h("h4", { class: "sub", text: "Switching at a paragraph break" }));
    el.appendChild(h("p", { class: "note", text: "People who mix in model writing most likely do it a paragraph at a time, so the third run judges each paragraph with the end of the one before and the start of the one after. " +
      "It trained on about 15,000 web pages with model paragraphs put in by two OpenAI and six Claude models, and is tested here on " + num(PTx[0].n) + " other web pages, and on the same kind of mix from four makers it never saw. " +
      "When a model writes the rest of a page, the three runs together catch " + pc(PTx[1]["1 in 1,000"]) + " at one in a thousand, against 65% for the two whole-text runs alone. " +
      "A single model paragraph among a person's own is harder: with the paragraph alarm it catches " + pc(PTx[2]["1 in 1,000"]) + " of middle paragraphs and " + pc(PTx[3]["1 in 1,000"]) + " of opening ones at one in a thousand (up from under 4% without the alarm), leaving roughly two in three still under a line this strict." }));
    el.appendChild(table(PTx, "Web pages with paragraph breaks"));
  }
  el.appendChild(h("h3", { class: "part", text: "Who still gets accused" }));
  var NAMES = { imdb: "IMDB film reviews", zoo: "The zoo's own human sets", writingprompts: "Short stories (r/WritingPrompts)", RAID: "RAID benchmark",
    "reddit-body": "Reddit posts", tldr: "Reddit posts (advice)", xsum: "BBC news", cnn: "CNN news", yelp: "Yelp reviews", amazon: "Amazon reviews",
    "arxiv-abs": "arXiv abstracts", "arxiv-body": "arXiv papers", wikipedia: "Wikipedia", ivypanda: "Student essays", recipes: "Recipes", poetry: "Gutenberg poetry",
    web: "Web pages (2019 crawl)", enron: "Enron emails", patent: "US patents", blogs: "Blogs (2004)", billsum: "US bills", race: "School reading passages",
    govreport: "US government reports", gutenberg: "Gutenberg books", esconv: "Support chats", agnews: "AG News" };
  var over = R.humans_over_1_in_1000.map(function (r) { return [NAMES[r[0]] || r[0], r[1], r[2]]; });
  el.appendChild(h("p", { class: "note", text: "At the one-in-a-thousand line, by source of the human text. The worst are the zoo's own human sets, arXiv abstracts and school reading passages: " +
    "tidy, even, explanatory prose of the kind models write. Emails, patents, bills and government reports, never trained on, are almost never accused. " +
    "Earlier versions failed far worse here. Trained only on one benchmark's human texts, the reader called 8 to 10% of real Reddit posts and every list-format recipe AI, " +
    "and its catch rate at this line fell to 15% once those humans were counted. Training on varied human writing is what fixed it, not a bigger model." }));
  el.appendChild(h("div", { class: "table-wrap" }, [h("table", { class: "data" }, [
    h("thead", null, [h("tr", null, [h("th", { text: "Human source" }), h("th", { class: "num", text: "Texts" }), h("th", { class: "num", text: "Called AI" })])]),
    h("tbody", null, over.map(function (r) {
      return h("tr", null, [h("td", { text: r[0] }), h("td", { class: "num", text: num(r[2]) }), h("td", { class: "num", text: r[1] ? r[1] + " (" + pc(r[1] / r[2]) + ")" : "0" })]);
    }))])]));
  if (R.recent && R.recent.length) {
    var RN = { hn: "Hacker News comments", arxiv: "arXiv abstracts" }, rc = {};
    R.recent.forEach(function (r) { rc[r.src + r.era] = r; });
    el.appendChild(h("h4", { class: "sub", text: "Before and after chatbots" }));
    el.appendChild(h("p", { class: "note", text: "Two public sources, sampled in 2019 and again in 2025, scored against the same lines. " +
      "An earlier reader that had never seen Hacker News called 2.5% of the 2019 comments AI at the one-in-a-thousand line, many times the rate the line was set for: " +
      "a line set on some kinds of human writing does not carry over to every other kind. Comments from 2020 to mid-2022 were then added to training, and the 2019 ones fell to " +
      pc(rc.hn2019["1 in 1,000"]) + "; those from 2025 cross at " + pc(rc.hn2025["1 in 1,000"]) + ". " +
      "arXiv abstracts, a kind it did train on, cross the same line " + pc(rc.arxiv2019["1 in 1,000"]) + " of the time in 2019 and " + pc(rc.arxiv2025["1 in 1,000"]) +
      " in 2025: same site, same subjects, six years apart. A large share of recent scientific prose carries a model's marks; the reader cannot say which was written by a model and which only polished by one." }));
    el.appendChild(h("div", { class: "table-wrap" }, [h("table", { class: "data" }, [
      h("thead", null, [h("tr", null, [h("th", { text: "Source" }), h("th", { class: "num", text: "Year" }), h("th", { class: "num", text: "Texts" }),
        h("th", { class: "num", text: "Over 1 in 100" }), h("th", { class: "num", text: "Over 1 in 1,000" })])]),
      h("tbody", null, R.recent.map(function (r) {
        return h("tr", null, [h("td", { text: RN[r.src] || r.src }), h("td", { class: "num", text: r.era }), h("td", { class: "num", text: num(r.n) }),
          h("td", { class: "num", text: pc(r["1 in 100"]) }), h("td", { class: "num", text: pc(r["1 in 1,000"]) })]);
      }))])]));
  }
  var P = R.private || {};
  if (P["human author"]) el.appendChild(h("p", { class: "note", text: "This site's author's essays and a private library of technical books were scored on our own machine and never left it. " +
    "Of the " + (P["human author"].n + ((P["human techbook"] || {}).n || 0)) + " passages, one crossed the one-in-a-thousand line: from an essay about AI, a dense summary of a research paper's findings, " +
    "which every version of the reader scores as model-like. None of the library passages did. " +
    "Model passages written on the same essay titles were caught " + pc(P["model essay"]["1 in 1,000"]) +
    ", and every miss was on one title that all the models answered in Spanish: the reader knows only English." }));
  el.appendChild(h("details", { class: "method" }, [h("summary", { text: "How we built and tested it" }), h("dl", { class: "gloss" }, [
    h("dt", { text: "Human texts" }), h("dd", { text: "From public sets written before chatbots: the RAID benchmark (abstracts, book summaries, news, poems, recipes, Reddit, film reviews, Wikipedia), " +
      "IMDB, Yelp and Amazon reviews, CNN and BBC news, arXiv abstracts and papers, Wikipedia, student essays, two Reddit collections, short stories, recipes, Gutenberg poetry, " +
      "the zoo's own human sets and a 2019 web crawl. Training and test texts never overlap. Yelp, Amazon, arXiv papers, poetry, and the nine later sources " +
      "(Enron emails, US patents, bills and government reports, 2004 blogs, school reading passages, Gutenberg books, support chats, AG News) were never trained on at all." }),
    h("dt", { text: "Model texts" }), h("dd", { text: "For each human text, one of fifteen models wrote one on the same title at the same length. Three models were never trained on. " +
      "Some texts were rewritten to sound human, in several informal styles, by rewriters kept apart from the test's." }),
    h("dt", { text: "Training" }), h("dd", { text: "Fine-tuned on one desktop graphics card per run, about an hour and a half for the base model and two for the large. Each round added the human texts the last one found most machine-like; " +
      "the last also added 1,500 half-human texts and 8,026 Hacker News comments from before ChatGPT. The paragraph reader, a large model trained for about four and a half hours, learned from the same texts cut into paragraphs, plus about 15,000 web pages from the C4 crawl with model paragraphs put in, and was later hardened on red-team evasion texts, newer makers, mixed-author pages, public contracts, disjoint Enron emails, and paired drafts (merged 20/80 with the base paragraph run)." }),
    h("dt", { text: "The lines" }), h("dd", { text: "Set on held-out humans only. With " + num(R.n_humans) + " humans, the line at one in ten thousand rests on the " + Math.round(R.n_humans / 10000) + " most machine-like of them, so read that column as rougher than the others." })])]));
});
