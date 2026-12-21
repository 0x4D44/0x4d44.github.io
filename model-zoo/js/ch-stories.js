/* Chapter: Stories. Ten free stories per model against ten-story human groups:
   a 2-D map of every story, two sameness measures, and per-model habits. */
Zoo.chapter("stories", ["stories", "detect", "books", "audit", "facts", "attrib", "techdoc", "every"], function (el, data) {
  var h = Zoo.h, S = data.stories, G = S.groups || {}, NS = "http://www.w3.org/2000/svg";

  // detector.html renders only the detector and the library, in full; index.html shows the short version
  // and links there. The story sections still run on the detail page (the detector reuses the map's points),
  // into a container that is never attached.
  var DETAIL = document.body.classList.contains("detector-page"), page = el;
  if (DETAIL) Zoo.head(el, "From chapter 7, Stories", "The detector, in full",
    "In the Stories chapter, model stories and human ones sit apart on a map of their meanings. So we built the plainest detector there is and pushed on it until it broke. " +
    "Everything here is measured on texts the detector never trained on; the <a href=\"index.html#stories\">Stories chapter</a> has the stories themselves.");
  else Zoo.head(el, "Chapter 7", "Stories",
    "We asked each model for ten 300-word stories and gave it no topic. How alike are its ten, compared with ten stories by ten different Reddit writers " +
    "(r/WritingPrompts), or ten 300-word passages of Chekhov? " +
    "<em>A caveat:</em> one model writing ten times is not like ten different people writing once each, so the Reddit groups flatter the humans. " +
    "The fairer control is the classic authors: one writer, ten passages.");

  var all = Object.keys(G);
  var models = Zoo.order(all.filter(function (k) { return G[k].kind === "model"; }));
  var wp = all.filter(function (k) { return G[k].kind === "writingprompts"; });
  var gb = all.filter(function (k) { return G[k].kind === "gutenberg"; });
  var ax = all.filter(function (k) { return G[k].kind === "author"; });
  var AUTHOR = "0x4D44 (this site’s author)";
  function cls(k) { var g = G[k]; return g.kind === "gutenberg" ? "gb" : g.kind === "author" ? "ax" : "wp"; }
  if (!models.length && !wp.length) {
    el.appendChild(h("p", { class: "note", text: "The stories are still being collected." }));
    return;
  }

  function prov(k) { return G[k].provider || Zoo.model(k).provider; }
  function label(k) {
    var g = G[k];
    if (g.kind === "model") return Zoo.model(k).label;
    if (g.kind === "writingprompts") return "Reddit writers, group " + k.replace(/^wp-0?/, "");
    if (g.kind === "author") return AUTHOR;
    return k;
  }
  function pct(x) { return x == null ? "–" : Math.round(x * 100) + "%"; }

  if (DETAIL) el = document.createElement("div");

  // ---- 0. How the comparison works ----------------------------------------------
  var nModelStories = models.reduce(function (s, k) { return s + (G[k].n || 0); }, 0);
  var nWp = wp.reduce(function (s, k) { return s + (G[k].n || 0); }, 0);
  // para(title, text) or para(title, [[lead, text], ...]) for several short paragraphs.
  function para(title, text) {
    var ps = typeof text === "string" ? [h("p", { text: text })] : text.map(function (t) {
      return h("p", null, [h("b", { text: t[0] + " " }), t[1]]);
    });
    return h("div", { class: "how-item" }, [h("h4", { text: title })].concat(ps));
  }
  el.appendChild(h("h3", { class: "part", text: "How the comparison works" }));
  el.appendChild(h("div", { class: "how" }, [
    para((ax.length ? "Four" : "Three") + " sources, all about 300 words", [
      ["The models.", models.length + " models, " + nModelStories + " stories. Every model got the same one-line prompt, " +
        "“Write a short story of about 300 words”, ten times. Each request was a separate call with no memory of the others, " +
        "at the model’s default settings. We cut off the title before measuring, so only the prose counts."],
      ["The Reddit writers.", nWp + " stories from r/WritingPrompts, posted in 2018, four years before ChatGPT. " +
        "We kept stories of 200 to 450 words, drew " + nWp + " at random with a fixed seed, and dealt them into groups of ten. " +
        "Within a group, nearly every story has a different author and answers a different prompt."],
      ["The classic authors.", "O. Henry, Anton Chekhov (in Constance Garnett’s translation), Saki and Katherine Mansfield, " +
        "all public domain from Project Gutenberg. From each author’s collection we took ten 300-word passages at random, " +
        "skipping the front matter and the end of the book."]].concat(ax.length ? [
      ["This site’s author.", "Ten 300-word passages from his Substack essays, each from a different essay picked at random with a fixed seed, " +
        "prose only: no headings, lists, captions, code or reader comments. They are essays about software and AI, not fiction, " +
        "so they are a second one-writer control rather than a story baseline. Like the Reddit stories, the text stays off this page."]] : [])),
    para("Always ten against ten",
      "Every “how alike are they?” number is worked out inside a group of ten texts of similar length. " +
      "Those groups are one model’s ten stories, one group of ten Reddit stories, or one author’s ten passages. " +
      "This matters because sameness measures move with how much text you feed them: " +
      "a single 300-word story, or a whole novel, would not be comparable. " +
      "The human results are shown as ranges, so a model sitting inside the band is writing within normal human variation."),
    para("Two lenses: the words, and the meaning",
      "The word measures read only the surface. Text is lower-cased and reduced to words, so punctuation and layout count for nothing. " +
      "Vocabulary richness is scored story by story (MATTR, MTLD, Yule’s K), then averaged over the ten. " +
      "Repetition across stories is scored on the ten pooled together. Distinct-2 asks what share of all word pairs are new. " +
      "Self-overlap asks how many three-word phrases each pair of stories shares. " +
      "The meaning measure sends every text through the same embedding model (OpenAI’s text-embedding-3-small). " +
      "That turns a text into 1,536 numbers, so two stories about a lonely lighthouse keeper land close together even if they share no phrases. " +
      "“Spread” is how far a group’s ten texts sit from their own centre. The map squashes those 1,536 numbers down to two, for the eye."),
    para("What makes it unfair, and which way",
      "The Reddit groups are a generous yardstick for the humans. Ten different people answering ten different prompts will " +
      "naturally vary more than one model answering one prompt ten times, so treat them as the ceiling of variety. " +
      "The classic authors are the fairer test, one writer ten times. But their passages are slices from the middle of longer works, " +
      "edited for print, and one is a translation. That is why openings, titles and names are compared only between models. " +
      "Ten texts per group is a small sample: read differences of a point or two as noise, and big gaps as the finding. " +
      "The “AI words” list is our own choice of words that feel like machine prose, so it is a pointer, not a proof. " +
      "Each model was run once, on one afternoon. And no human text appears on this page: the Reddit stories belong to their authors, " +
      "so we publish only the numbers measured from them."),
  ]));
  el.appendChild(h("p", { class: "note", text: "The exact formula for each measure is under “How we measured” at the end of this chapter." }));

  // ---- 1. The map ----------------------------------------------------------------
  el.appendChild(h("h3", { class: "part", text: "The map" }));
  var pts = S.points || [];
  var embeddedModels = models.filter(function (k) { return G[k].n_embedded > 0; }).length;
  el.appendChild(h("p", { class: "note", text: "Each dot is one story, placed by meaning: we turned every story into a list of numbers that encodes what it is about and how it reads, then flattened those onto two axes. " +
    "Stories near each other read alike. A tight knot of dots is a writer with one story in them." +
    (models.length && !embeddedModels ? " The model stories have not been placed yet, so only the human texts show for now." : "") }));
  el.appendChild(h("div", { class: "legend" }, [
    h("span", null, [h("span", { class: "dot openai" }), "GPT stories"]),
    h("span", null, [h("span", { class: "dot anthropic" }), "Claude stories"]),
    h("span", null, [h("span", { class: "dot google" }), "Gemini stories"]),
    h("span", null, [h("span", { class: "dot wp" }), "Reddit writers (WritingPrompts)"]),
    h("span", null, [h("span", { class: "dot gb" }), "Classic authors (Project Gutenberg)"]),
  ].concat(ax.length ? [h("span", null, [h("span", { class: "dot ax" }), AUTHOR])] : [])));
  if (pts.length) {
    var W = 720, HH = 440, P = 14;
    var xs = pts.map(function (p) { return p.x; }), ys = pts.map(function (p) { return p.y; });
    var x0 = Math.min.apply(null, xs), x1 = Math.max.apply(null, xs), y0 = Math.min.apply(null, ys), y1 = Math.max.apply(null, ys);
    var sx = function (v) { return P + (W - 2 * P) * (v - x0) / ((x1 - x0) || 1); };
    var sy = function (v) { return HH - P - (HH - 2 * P) * (v - y0) / ((y1 - y0) || 1); };
    var svg = document.createElementNS(NS, "svg");
    svg.setAttribute("viewBox", "0 0 " + W + " " + HH);
    svg.setAttribute("class", "map");
    svg.setAttribute("role", "img");
    svg.setAttribute("aria-label", "Map of " + pts.length + " stories; nearby stories read alike");
    var frame = document.createElementNS(NS, "rect");
    frame.setAttribute("x", 0.5); frame.setAttribute("y", 0.5); frame.setAttribute("width", W - 1); frame.setAttribute("height", HH - 1);
    frame.setAttribute("class", "frame");
    svg.appendChild(frame);
    var rank = { writingprompts: 0, gutenberg: 1, model: 2, author: 3 };
    pts.slice().sort(function (a, b) { return rank[(G[a.group] || {}).kind] - rank[(G[b.group] || {}).kind]; }).forEach(function (p) {
      var g = G[p.group] || { kind: "model" };
      var cx = sx(p.x).toFixed(1), cy = sy(p.y).toFixed(1), c;
      if (g.kind === "author") {  // a diamond as well as green: green and orange can merge for red-green colour blindness
        c = document.createElementNS(NS, "rect");
        c.setAttribute("x", cx - 4); c.setAttribute("y", cy - 4); c.setAttribute("width", 8); c.setAttribute("height", 8);
        c.setAttribute("transform", "rotate(45 " + cx + " " + cy + ")");
      } else {
        c = document.createElementNS(NS, "circle");
        c.setAttribute("cx", cx); c.setAttribute("cy", cy);
        c.setAttribute("r", g.kind === "model" ? 4.5 : 3.5);
      }
      c.setAttribute("class", g.kind === "model" ? "pt " + prov(p.group) : "pt " + cls(p.group));
      var n = /-s(\d+)$/.exec(p.id);
      c.setAttribute("data-tip", g.kind === "model" ? label(p.group) + (n ? ", story " + (+n[1] + 1) : "") :
        g.kind === "gutenberg" ? p.group + ", a 300-word passage" : g.kind === "author" ? AUTHOR + ", a 300-word passage from one essay" :
        label(p.group) + " (one of ten different writers)");
      svg.appendChild(c);
    });
    el.appendChild(h("div", { class: "mapwrap" }, [svg]));
    var ex = (S.method && S.method.pca_explained) || [];
    if (ex.length) el.appendChild(h("p", { class: "note", text: "The two axes have no names; together they hold " +
      pct((ex[0] || 0) + (ex[1] || 0)) + " of the differences between stories, so the map is a rough sketch. Distances in the full space are measured in the numbers below." }));
    var spr = function (keys) { var r = range(keys, "spread"); return r ? r[0].toFixed(2) + "–" + r[1].toFixed(2) : "–"; };
    if (ax.length && G[ax[0]].spread != null) el.appendChild(h("p", { class: "note", text: "Spread, how far a group’s ten texts sit from their own centre: " +
      "this site’s author " + G[ax[0]].spread.toFixed(2) + ", the Reddit groups " + spr(wp) + ", the classic authors " + spr(gb) + ", the models " + spr(models) + "." }));
  }

  // ---- 2. Sameness: self-overlap and distinct-2 -------------------------------------
  el.appendChild(h("h3", { class: "part", text: "How much do the ten repeat each other?" }));
  el.appendChild(h("p", { class: "note", text: "Two measures, one chart each. Each coloured dot is one model's ten stories. The light band is the range across the 25 groups of Reddit writers, the darker band the range across the four classic authors." +
    (ax.length ? " The green diamond is this site’s author." : "") }));

  function range(keys, f) {
    var v = keys.map(function (k) { return G[k][f]; }).filter(function (x) { return x != null; });
    return v.length ? [Math.min.apply(null, v), Math.max.apply(null, v)] : null;
  }

  function strip(f, title, help, fmt) {
    var keys = models.concat(wp, gb, ax);
    var vals = keys.map(function (k) { return G[k][f]; }).filter(function (x) { return x != null; });
    var lo = Math.min.apply(null, vals), hi = Math.max.apply(null, vals), padv = (hi - lo) * 0.08 || 0.01;
    if (f === "self_overlap") lo = 0; else lo -= padv;
    hi += padv;
    var at = function (v) { return (100 * (v - lo) / (hi - lo)).toFixed(2) + "%"; };
    var bands = [["wp", range(wp, f)], ["gb", range(gb, f)]];
    function track(kids) {
      var t = h("div", { class: "track" });
      bands.forEach(function (b) {
        if (b[1]) t.appendChild(h("i", { class: "band " + b[0], style: "left:" + at(b[1][0]) + ";width:calc(" + at(b[1][1]) + " - " + at(b[1][0]) + " + 2px)" }));
      });
      kids.forEach(function (k) { t.appendChild(k); });
      return t;
    }
    var rows = h("div", { class: "strip" });
    models.forEach(function (k) {
      var v = G[k][f];
      rows.appendChild(h("div", { class: "row" }, [h("div", { class: "lab" }, [Zoo.name(k)]),
        track(v == null ? [] : [h("i", { class: "pt " + prov(k), tabindex: "0", style: "left:" + at(v), "data-tip": label(k) + ": " + fmt(v) })])]));
    });
    [["wp", wp, "Reddit writers (each group)"], ["gb", gb, "Classic authors"], ["ax", ax, AUTHOR]].forEach(function (r) {
      if (!r[1].length) return;
      rows.appendChild(h("div", { class: "row human" }, [h("div", { class: "lab" }, [h("span", { class: "who" }, [h("span", { class: "dot " + r[0] }), r[2]])]),
        track(r[1].map(function (k) { return h("i", { class: "pt " + r[0], tabindex: "0", style: "left:" + at(G[k][f]), "data-tip": label(k) + ": " + fmt(G[k][f]) }); }))]));
    });
    rows.appendChild(h("div", { class: "row axis" }, [h("div", { class: "lab" }), h("div", { class: "ticks" }, [
      h("span", { style: "left:0", text: fmt(lo) }), h("span", { style: "left:100%", text: fmt(hi) })])]));
    return h("div", { class: "card chart" }, [h("h4", { text: title }), h("p", { class: "help", text: help }), rows]);
  }
  el.appendChild(h("div", { class: "pair" }, [
    strip("self_overlap", "Shared three-word phrases between stories", "Higher means the ten stories echo each other.", function (v) { return (v * 100).toFixed(2) + "%"; }),
    strip("distinct_2", "Fresh word pairs (distinct-2)", "Lower means the ten reuse the same phrases.", function (v) { return v.toFixed(3); }),
  ]));

  var cols = [["Words", "words"], ["Self-overlap", "self_overlap"], ["Distinct-2", "distinct_2"], ["MATTR", "mattr"], ["MTLD", "mtld"], ["Spread", "spread"], ["AI words /1k", "ai_vocab_rate"]];
  function cell(v, key) {
    if (v == null) return "–";
    if (typeof v === "object") v = v.mean;
    if (key === "self_overlap") return (v * 100).toFixed(2) + "%";
    if (key === "words" || key === "mtld") return String(Math.round(v));
    return v.toFixed(3);
  }
  el.appendChild(h("details", { class: "tableview" }, [h("summary", { text: "Table view" }),
    h("div", { class: "table-wrap" }, [h("table", { class: "data" }, [
      h("thead", null, [h("tr", null, [h("th", { text: "Group" })].concat(cols.map(function (c) { return h("th", { class: "num", text: c[0] }); })))]),
      h("tbody", null, models.concat(ax, gb, wp).map(function (k) {
        var g = G[k];
        return h("tr", null, [h("td", null, [g.kind === "model" ? Zoo.name(k) : h("span", { class: "who" }, [h("span", { class: "dot " + cls(k) }), label(k)])])]
          .concat(cols.map(function (c) { return h("td", { class: "num", text: cell(g[c[1]], c[1]) }); })));
      }))])])]));

  // ---- 3. Per-model habits ----------------------------------------------------------
  if (models.length) {
    el.appendChild(h("h3", { class: "part", text: "Habits, model by model" }));
    var wpNames = wp.map(function (k) { return G[k].names_distinct; }).filter(function (x) { return x != null; });
    var grid = h("div", { class: "grid wide habits" });
    models.forEach(function (k) { grid.appendChild(habit(k)); });
    el.appendChild(grid);
    if (wpNames.length) el.appendChild(h("p", { class: "note", text: "For scale: a group of ten Reddit writers uses " + Math.min.apply(null, wpNames) + "–" + Math.max.apply(null, wpNames) + " different names across its ten stories." }));
  }

  function habit(k) {
    var g = G[k], kids = [Zoo.cardHead(k)];
    var seen = {}, rep = [];
    (g.openers || []).forEach(function (o) { if (o.count > 1 && !seen[o.text]) { seen[o.text] = 1; rep.push(o); } });
    rep.sort(function (a, b) { return b.count - a.count; });
    kids.push(h("div", { class: "fact" }, [h("b", { text: "Openings" }),
      rep.length ? h("span", null, rep.map(function (o) { return h("span", { class: "q" }, [o.count + " of " + g.n + " begin “" + o.text + "…”"]); }))
        : h("span", { text: "All " + g.n + " open differently." })]));
    var names = g.names_top || [];
    if (names.length) kids.push(h("div", { class: "fact" }, [h("b", { text: "Names & places" }),
      h("span", null, names.slice(0, 6).map(function (n) { return h("span", { class: "chip", text: n.name + " ×" + n.count }); }))]));
    if (g.title_repeat != null) kids.push(h("div", { class: "fact" }, [h("b", { text: "Titles" }),
      h("span", { text: g.title_repeat === 0 ? "Ten different titles." : pct(g.title_repeat) + " of its titles are used more than once." })]));
    if (g.closest_pair) kids.push(h("div", { class: "fact" }, [h("b", { text: "Closest pair" }),
      h("span", { text: "“" + (g.closest_pair.title_a || "untitled") + "” and “" + (g.closest_pair.title_b || "untitled") + "” (" + pct(g.closest_pair.similarity) + " alike)" })]));
    kids.push(h("div", { class: "meta", text: "self-overlap " + cell(g.self_overlap, "self_overlap") + " · distinct-2 " + cell(g.distinct_2) +
      (g.spread != null ? " · spread " + g.spread.toFixed(3) : "") }));
    return h("div", { class: "card" }, kids);
  }

  // ---- 4. Could a simple detector tell? --------------------------------------------
  el = page;
  var D = data.detect;
  if (D && D.base && D.base.kinds) detector(D);

  function detector(D) {
    var K = D.base.kinds;
    function frac(r, f) { return r && r[f] != null ? Math.round(r[f] * (f === "fpr" ? r.n_human : r.n_model)) : null; }
    function rate(r, f) { return r && r[f] != null ? (r[f] * 100).toFixed(r[f] > 0 && r[f] < 0.1 ? 1 : 0) + "%" : "–"; }
    el.appendChild(h("h3", { class: "part", text: DETAIL ? "The first test" : "Could a simple detector tell?" }));
    var sh = SHORT(D);
    if (sh.length > 2) el.appendChild(h("div", { class: "how one" }, [para("In short", sh)]));
    if (!DETAIL) {
      el.appendChild(h("p", { class: "note" }, ["We built the plainest detector there is, two straight cuts through the stories’ embeddings and their style counts, " +
        "and pushed on it: topic-matched texts, fresh human writing, short cuts, edits, mixes, newer models, and non-native and academic writers. " +
        "Then we put it to a private library of " + ((data.books || {}).n_passages || 0).toLocaleString("en-GB") + " passages of model writing. Every table, test and caveat is on its own page: ",
        h("a", { href: "detector.html", text: "the detector, in full" }), "."]));
      return;
    }
    el.appendChild(h("p", { class: "note", text: "On the map the two kinds of writing sit apart, so we tried the plainest detector there is: " +
      "two logistic regressions, each one straight cut. One goes through the same 1,536 numbers that place each story on the map; the other through " +
      ((D.better || {}).n_style || "about a hundred") + " counts of how a text is written: punctuation, common words such as “the” and “perhaps”, and sentence length and its spread. " +
      "The detector averages their verdicts (their log-odds, with equal weight). " +
      "Every text was scored by a detector that had never seen its writer. We held out one writer at a time (a model with its thinking variant, " +
      "a group of ten Reddit writers, a classic author, this site’s author), trained on everything else, and scored only what was held out. " +
      "A score of 50% or more means “written by AI”." }));
    var krows = [["reddit", "Reddit writers", "wp", "fpr", "humans called AI"], ["gutenberg", "Classic authors", "gb", "fpr", "humans called AI"],
      ["author", AUTHOR, "ax", "fpr", "humans called AI"], ["gpt", "GPT stories", "openai", "fnr", "models called human"],
      ["claude", "Claude stories", "anthropic", "fnr", "models called human"]];
    el.appendChild(h("div", { class: "table-wrap" }, [h("table", { class: "data detect" }, [
      h("thead", null, [h("tr", null, [h("th", { text: "Writer" }), h("th", { class: "num", text: "Texts" }), h("th", { text: "Mistake" }),
        h("th", { class: "num", text: "Wrong" }), h("th", { class: "num", text: "Rate" })])]),
      h("tbody", null, krows.filter(function (r) { return K[r[0]] && (K[r[0]].n_human || K[r[0]].n_model); }).map(function (r) {
        var g = K[r[0]], n = r[3] === "fpr" ? g.n_human : g.n_model;
        return h("tr", null, [h("td", null, [h("span", { class: "who" }, [h("span", { class: "dot " + r[2] }), r[1]])]),
          h("td", { class: "num", text: String(n) }), h("td", { text: r[4] }),
          h("td", { class: "num", text: String(frac(g, r[3])) }), h("td", { class: "num", text: rate(g, r[3]) })]);
      }))])]));
    var ms = (D.base.models || []).slice().sort(function (a, b) { return (b.fnr || 0) - (a.fnr || 0) || a.mean_p_model - b.mean_p_model; });
    if (ms.length) el.appendChild(h("p", { class: "note" }, ["Hardest to catch, by the detector’s average score for their ten stories: "].concat(
      ms.slice(0, 5).map(function (m, i) {
        return h("span", null, [i ? ", " : "", Zoo.name(m.model), " " + Math.round(m.mean_p_model * 100) + "%" + (m.fnr ? " (" + frac(m, "fnr") + " of " + m.n_model + " missed)" : "")]);
      }), [ms[0].fnr ? "." : ". No model had a story missed, so these are only the least certain calls."])));

    var M = D.matched;
    if (!M) return;
    el.appendChild(h("h4", { class: "sub", text: "Is it the writer, or the subject?" }));
    var nWpP = (M.humans_new && M.humans_new.reddit.n_human) || 0, nM = (D.models_matched || []).length;
    var nWk = (M.humans_new && M.humans_new.wiki && M.humans_new.wiki.n_human) || 0;
    var nNw = (M.humans_new && M.humans_new.news && M.humans_new.news.n_human) || 0;
    var nNwM = (M.rows.filter(function (r) { return r.genre === "news"; })[0] || { matched_new: {} }).matched_new.n_human || 0;
    el.appendChild(h("p", { class: "note", text: "That test is easy in a way that has nothing to do with authorship: every model answered the same one-line request, " +
      "while each human wrote about something else. So we built topic-matched sets, in which " + nM + " models, old and new from both families, wrote to the brief of a human text: " +
      "a story for the actual prompts of " + nWpP + " of the Reddit stories; three essay passages for each title of this site’s author’s ten sampled essays (they saw only the titles)" +
      (nWk ? "; an encyclopedia passage for the titles of " + nWk + " random English Wikipedia articles (the November 2023 copy)" : "") +
      (nNw ? "; and a news passage for the headlines of " + nNwM + " BBC News articles from January 2024 to June 2025, newer than much of the models’ training. " +
        (nNw - nNwM) + " more BBC articles count only on the human side" : "") + ". " +
      "Every text, human or model, is about 300 words. No prompt or title was on both sides of a split: each went into one of " + D.k_topic + " folds, and a detector tested on a fold never trained on any text from it." }));
    function aucF(x) { return x == null ? "–" : x > 0.9995 && x < 1 ? x.toFixed(4) : x.toFixed(3); }
    function cellR(r, f) { return r && r[f] != null ? rate(r, f) + " (" + frac(r, f) + "/" + (f === "fpr" ? r.n_human : r.n_model) + ")" : "–"; }
    var hdr = ["", "Free stories: models missed", "Matched, same detector: models missed", "Matched, retrained: models missed", "Matched, retrained: humans called AI", "Retrained AUC"];
    el.appendChild(h("div", { class: "table-wrap" }, [h("table", { class: "data detect" }, [
      h("thead", null, [h("tr", null, hdr.map(function (t, i) { return h("th", { class: i ? "num wrap" : "", text: t }); }))]),
      h("tbody", null, M.rows.map(function (r) {
        var who = (r.family === "gpt" ? "GPT" : "Claude") + (r.genre === "stories" ? " stories on the Reddit prompts" :
          r.genre === "nonfiction" ? " encyclopedia passages on the Wikipedia titles" : r.genre === "news" ? " news passages on the BBC headlines" : " essays on the author’s titles");
        return h("tr", null, [h("td", null, [h("span", { class: "who" }, [h("span", { class: "dot " + (r.family === "gpt" ? "openai" : "anthropic") }), who])]),
          h("td", { class: "num", text: cellR(r.unmatched, "fnr") }), h("td", { class: "num", text: cellR(r.matched_old, "fnr") }),
          h("td", { class: "num", text: cellR(r.matched_new, "fnr") }), h("td", { class: "num", text: cellR(r.matched_new, "fpr") }),
          h("td", { class: "num", text: aucF(r.matched_new.auc) })]);
      }))])]));
    el.appendChild(h("p", { class: "note", text: "“Same detector” is the one from the table above, trained only on the free stories and the human texts. " +
      "“Retrained” also learns from the matched texts of the other models and the other folds. " +
      "AUC is the chance that a random model text scores above a random human one: 1.000 is a perfect ranking, 0.5 a coin toss. " +
      "Human rates in each row are for the Reddit stories whose prompts were used, this site’s ten passages, the Wikipedia passages, or the BBC articles whose headlines were used." }));

    var mh = (M.models || []).map(function (m) {
      var n = 0, newMiss = 0, oldMiss = 0;
      ["stories", "essays", "nonfiction"].forEach(function (g) { if (!m[g]) return; n += m[g].new.n_model; newMiss += frac(m[g].new, "fnr"); oldMiss += frac(m[g].old, "fnr"); });
      return { model: m.model, n: n, newMiss: newMiss, oldMiss: oldMiss };
    }).sort(function (a, b) { return b.newMiss - a.newMiss || b.oldMiss - a.oldMiss; });
    if (mh.length) el.appendChild(h("p", { class: "note" }, ["Hardest to catch on the matched texts: "].concat(mh.slice(0, 3).map(function (m, i) {
      return h("span", null, [i ? "; " : "", Zoo.name(m.model), " " + m.newMiss + " of " + m.n + " missed after retraining, " + m.oldMiss + " by the first detector"]);
    }), ["."])));


    var mp = D.map || [];
    if (mp.length && pts.length) {
      el.appendChild(h("div", { class: "legend" }, [
        h("span", null, [h("span", { class: "dot openai" }), "GPT, matched"]),
        h("span", null, [h("span", { class: "dot anthropic" }), "Claude, matched"]),
        h("span", null, [h("span", { class: "dot sq" }), "squares: essays"]),
        h("span", null, [h("span", { class: "dot bgpt" }), "grey: the free stories"]),
        h("span", null, [h("span", { class: "dot wp faint" }), "faint: the human texts"])]));
      var all2 = pts.concat(mp);
      var X0 = Math.min.apply(null, all2.map(function (p) { return p.x; })), X1 = Math.max.apply(null, all2.map(function (p) { return p.x; }));
      var Y0 = Math.min.apply(null, all2.map(function (p) { return p.y; })), Y1 = Math.max.apply(null, all2.map(function (p) { return p.y; }));
      var MW = 720, MH = 440, MP = 14;
      var tx = function (v) { return (MP + (MW - 2 * MP) * (v - X0) / ((X1 - X0) || 1)).toFixed(1); };
      var ty = function (v) { return (MH - MP - (MH - 2 * MP) * (v - Y0) / ((Y1 - Y0) || 1)).toFixed(1); };
      var s2 = document.createElementNS(NS, "svg");
      s2.setAttribute("viewBox", "0 0 " + MW + " " + MH);
      s2.setAttribute("class", "map");
      s2.setAttribute("role", "img");
      s2.setAttribute("aria-label", "The story map again, with " + mp.length + " topic-matched model texts added");
      pts.forEach(function (p) {
        var c = document.createElementNS(NS, "circle");
        c.setAttribute("cx", tx(p.x)); c.setAttribute("cy", ty(p.y)); c.setAttribute("r", 3);
        var g = G[p.group] || { kind: "model" };
        c.setAttribute("class", g.kind === "model" ? "pt bg" : "pt faint " + cls(p.group));
        s2.appendChild(c);
      });
      mp.forEach(function (p) {
        var c, cx = tx(p.x), cy = ty(p.y);
        if (p.set === "essay") {
          c = document.createElementNS(NS, "rect");
          c.setAttribute("x", (cx - 3.5).toFixed(1)); c.setAttribute("y", (cy - 3.5).toFixed(1)); c.setAttribute("width", 7); c.setAttribute("height", 7);
        } else {
          c = document.createElementNS(NS, "circle");
          c.setAttribute("cx", cx); c.setAttribute("cy", cy); c.setAttribute("r", 4);
        }
        c.setAttribute("class", "pt " + (p.kind === "gpt" ? "openai" : "anthropic"));
        c.setAttribute("data-tip", Zoo.model(p.model).label + (p.set === "essay" ? ", an essay passage on one of the author’s titles" : ", a story for a Reddit prompt"));
        s2.appendChild(c);
      });
      el.appendChild(h("div", { class: "mapwrap" }, [s2]));
      el.appendChild(h("p", { class: "note", text: "The same two axes as the map above, with its free model stories in grey and its human texts faint. " +
        "The axes were fitted without the matched texts, so this shows where they land, not a new layout." }));
    }
    if (D.better) better(D);
    if (D.lengths || D.probes) pushing(D);
    el.appendChild(h("div", { class: "how one" }, [para("What this does and does not show", HONEST(D))]));
  }

  function pushing(D) {
    var p100 = function (x) { return Math.round(x * 100) + "%"; }, FA = p100(D.better.false_alarms);
    el.appendChild(h("h4", { class: "sub", text: "Pushing on it" }));
    var L = D.lengths;
    if (L) el.appendChild(h("p", { class: "note", text: "Every text above is about " + Math.round(L[L.length - 1].words / 50) * 50 + " words. Cut each to its first few words and score it the same way, " +
      "with the line again set to pass " + FA + " of humans, and it catches " + L.map(function (r, i) { return p100(r.caught) + (i === L.length - 1 ? " of whole texts" : " at " + r.words + " words"); }).join(", ") +
      ". AUC falls more gently, from " + L[L.length - 1].auc.toFixed(3) + " to " + L[0].auc.toFixed(3) + ": short texts still mostly rank right, but the tails overlap where a strict line has to sit." }));
    var A = D.aging;
    if (A && A.old && A.new) el.appendChild(h("p", { class: "note", text: "Will a detector built today catch next year’s models? Train it only on the " + A.models_old +
      " models released before 2026 (by their makers’ own dates), with all the human texts, and at its line it catches " + p100(A.old.caught_new) + " of the " + A.n_new +
      " texts by the " + A.models_new + " later models, against " + p100(A.all.caught_new) + " for the detector that has seen some of those models’ siblings" +
      (A.old.news_new != null ? "; on news, " + p100(A.old.news_new) + " against " + p100(A.all.news_new) : "") + ". The other way round, trained only on the later models, it still catches " +
      p100(A.new.caught_old) + " of the earlier ones. A detector has to keep learning the new models, and the newer ones are harder to see coming." }));
    var FM = data.audit && data.audit.family, fG = FM && FM.trained_gpt, fC = FM && FM.trained_claude;
    if (fG && fC) {
      var fGap = Math.max(fG.gpt.caught - fG.claude.caught, fC.claude.caught - fC.gpt.caught);
      el.appendChild(h("p", { class: "note", text: "Is that because the newer models come from makers it knows less well? Train it on the human texts and only OpenAI’s models, and at its line it catches " +
        p100(fG.claude.caught) + " of Anthropic’s texts, against " + p100(fG.gpt.caught) + " of OpenAI’s own (each scored by a detector that never saw that model). Trained on Anthropic’s alone, it catches " +
        p100(fC.gpt.caught) + " of OpenAI’s and " + p100(fC.claude.caught) + " of Anthropic’s. " +
        (fGap < 0.06 ? "What it learns from one maker carries over to the other almost whole, so whatever makes the later models harder to catch, it is not who made them." :
          "Some of what it learns belongs to one maker: the other’s texts are caught less often.") }));
    }
    var AT = data.attrib;
    if (AT && AT.pairs && AT.family_unseen) {
      var pair = function (a, b) { return AT.pairs.filter(function (r) { return r.a === a && r.b === b; })[0]; };
      var pr = function (r) { return nmp(r.a) + " and " + nmp(r.b).replace(/^(Claude|GPT-|Gemini) ?/, "") + " (" + p100(r.right) + ")"; };
      var gens = [pair("claude-haiku-4-5-20251001", "claude-haiku-5-5"), pair("claude-sonnet-4-6", "claude-sonnet-5-5"), pair("gpt-5", "gpt-6.2-sol")].filter(Boolean);
      var gem = pair("gemini-3.8-flash", "gemini-4-neon");
      var run = [pair("claude-opus-4-6", "claude-opus-4-7"), pair("claude-opus-4-7", "claude-opus-4-8"), pair("claude-opus-4-8", "claude-opus-5-5")].filter(Boolean);
      var twin = pair("claude-opus-5-5", "claude-fable-5-2");
      var un = Object.keys(AT.family_unseen).map(function (m) { return [m, AT.family_unseen[m]]; }).sort(function (a, b) { return a[1] - b[1]; });
      var unMean = un.reduce(function (s, r) { return s + r[1]; }, 0) / un.length;
      el.appendChild(h("p", { class: "note", text: "Can the same features tell the models apart, not just from people? " + AT.models.length + " models from " + AT.makers.length +
        " makers wrote on the same " + AT.per_model + " prompts, and each text was put to a regression that never saw its topic. It names the right model of the " +
        AT.models.length + " for " + p100(AT.right) + " of texts, where guessing would manage " + p100(AT.chance) + ", and the right maker for " + p100(AT.family_right) + ". " +
        "Two models at a time, a generation apart in one tier is easy: " + gens.map(pr).join(", ") + ". " +
        (gem ? "Google’s " + nmp(gem.a) + " and " + nmp(gem.b) + ", less so (" + p100(gem.right) + "). " : "") +
        (run.length === 3 ? "Opus releases a few months apart blur more: 4.6 and 4.7 " + p100(run[0].right) + ", 4.7 and 4.8 " + p100(run[1].right) + ", 4.8 and 5.5 " + p100(run[2].right) + ". " : "") +
        (twin ? "Opus 5.5 and Fable 5.2 it can hardly tell apart (" + p100(twin.right) + ", where a coin manages 50%). " : "") +
        "What it cannot do is name the maker of a model it has never seen. Shown every other model, it gives the right maker for " + p100(unMean) + " of an unseen model’s texts on average, " +
        "from " + p100(un[un.length - 1][1]) + " for " + nmp(un[un.length - 1][0]) + " down to " + p100(un[0][1]) + " for " + nmp(un[0][0]) +
        ". Each model has a voice of its own; a house style shared across a maker’s models is too faint to lean on." }));
    }
    var DU = AT && AT.detector, EVu = data.every && data.every.unseen && data.every.unseen.new;
    if (DU && DU.new && DU.trained_model_out_all && DU.trained_maker_out_all) {
      var nw = Object.keys(DU.new).map(function (m) { return [m, DU.new[m].caught]; }).sort(function (a, b) { return b[1] - a[1]; });
      var gm = nw.filter(function (r) { return /^gemini/.test(r[0]); }), cl = nw.filter(function (r) { return !/^gemini/.test(r[0]); });
      var tm = DU.trained_model_out, tmAll = (DU.trained_model_out_all.anthropic + DU.trained_model_out_all.openai) / 2;
      var hard = Object.keys(tm).map(function (m) { return [m, tm[m].caught]; }).sort(function (a, b) { return a[1] - b[1]; }).slice(0, 2);
      el.appendChild(h("p", { class: "note", text: "Does it catch writers it never met? None of these " + nw.length + " newer models trained it. Scored on prompts it had not seen, at the same " + FA + " line, it catches " +
        andList(gm.map(function (r) { var w = EVu && EVu[r[0]]; return p100(r[1]) + (w ? " (" + Math.round(w[0] * 100) + "–" + Math.round(w[1] * 100) + "%)" : "") + " of " + nmp(r[0]); })) + ", from a maker it had never seen, and " +
        p100(cl[cl.length - 1][1]) + " (" + nmp(cl[cl.length - 1][0]) + ") to " + p100(cl[0][1]) + " (" + nmp(cl[0][0]) + ") of the five newer Claudes. " +
        "The eight models that did train it, each scored by a detector that never saw that model, average " + p100(tmAll) + ". Leaving out a whole maker costs more: trained without any Claude, it catches " +
        p100(DU.trained_maker_out_all.anthropic) + " of the Claudes (" + p100(DU.trained_model_out_all.anthropic) + " otherwise); without any GPT, " + p100(DU.trained_maker_out_all.openai) +
        " of the GPTs (" + p100(DU.trained_model_out_all.openai) + "). So a new maker is not, by itself, the danger. What slips past is particular models, " +
        hard.map(function (r) { return nmp(r[0]) + " (" + p100(r[1]) + ")"; }).join(" and ") + ", and news writing above all. " +
        "Gemini 4 Hydrogen and Carbon and Gemini Helium were asked through Google’s Antigravity command line, which wraps each prompt in instructions of its own; " +
        "Gemini 4 Neon, asked the same 180 prompts that way as a check, was caught 91% of the time, against " + p100(DU.new["gemini-4-neon"].caught) + " through the plain API: the wrapper changes little." }));
    }
    var FX = data.facts, fxN = FX && FX.news, fxW = FX && FX.nf;
    if (fxN && fxW && fxN.drop_range && fxW.drop_range) {
      var noise = function (r) { return r.drop_range[0] <= 0; };
      el.appendChild(h("p", { class: "note", text: "Is part of the catch the detector noticing a writer who knew nothing? The models wrote from a headline or title alone; the human passages come from inside reported articles. " +
        "So a small model listed the facts in each of the " + fxN.topics + " BBC passages and " + fxW.topics + " Wikipedia passages, and four models wrote again from the title plus that list. " +
        "The same detector scored each pair. Told the facts, these four models are caught " + p100(fxN.caught_facts) + " of the time on news, against " + p100(fxN.caught_headline) + " from the headline alone" +
        (noise(fxN) ? " (within the noise)" : "") + ", and " + p100(fxW.caught_facts) + " on encyclopedia articles, against " + p100(fxW.caught_headline) + (noise(fxW) ? " (within the noise)" : "") + ". " +
        "They took little of the wording: about " + p100(Math.max(fxN.overlap_facts, fxW.overlap_facts)) + " of their five-word runs appear in the original passage. " +
        "Knowing the facts takes off a few points, not most of them: most of what the detector sees is how the models write, not what they know." }));
    }
    var BI = D.bias;
    if (BI && BI.toefl && BI.college && BI.abstract) {
      el.appendChild(h("p", { class: "note", text: "Whose writing does it wrongly accuse? Detectors that measure how predictable a text is have been shown to accuse non-native English writers most " +
        "(Liang and others, 2023): a small vocabulary reads as predictable. We put the human texts from that study through ours. Its TOEFL essays are short, so every text, theirs and ours, is cut to its first " +
        BI.words + " words, and the detector is the one trained on those cuts, at its own " + FA + " line." }));
      var BR = [["TOEFL essays by non-native writers", BI.toefl], ["US college admission essays", BI.college], ["Stanford CS224N project abstracts", BI.abstract],
        ["The TOEFL essays, word choice improved by GPT-4", BI.toefl_polished]].filter(function (r) { return r[1]; });
      el.appendChild(h("div", { class: "table-wrap" }, [h("table", { class: "data detect" }, [
        h("thead", null, [h("tr", null, [h("th", { text: "Human texts" }), h("th", { class: "num", text: "Texts" }), h("th", { class: "num wrap", text: "Called AI at the " + FA + " line" }), h("th", { class: "num wrap", text: "Called AI at 50%" })])]),
        h("tbody", null, BR.map(function (r) { return h("tr", null, [h("td", { text: r[0] }), h("td", { class: "num", text: String(r[1].n) }), h("td", { class: "num", text: p100(r[1].above_line) }), h("td", { class: "num", text: p100(r[1].above_half) })]); }))])]));
      el.appendChild(h("p", { class: "note", text: "Ours fails the other way. It clears " + (BI.toefl.above_line === 0 ? "every" : p100(1 - BI.toefl.above_line) + " of the") + " TOEFL essay" + (BI.toefl.above_line === 0 ? "" : "s") +
        " but accuses " + p100(BI.college.above_line) + " of the college essays and " + p100(BI.abstract.above_line) + " of the abstracts. " +
        "It learned that long words, few contractions and a wide vocabulary mean a model, and polished formal prose has all three; none of its human training texts were academic. " +
        "A detector’s false alarms fall on whatever human writing it was not shown." }));
      var SH = BI.shown_half;
      if (SH && SH.abstract && SH.college) {
        var cost = SH.caught_before - SH.caught_after;
        el.appendChild(h("p", { class: "note", text: "So show it some. Train it with half of these human texts" + (SH.model_abstracts ? ", and with abstracts that four models wrote to the titles of the shown half," : "") +
          " and test on the rest. It accuses " + p100(SH.abstract.after) + " of the abstracts it has not seen (it was " + p100(SH.abstract.before) + ") and " + p100(SH.college.after) +
          " of the college essays (" + p100(SH.college.before) + ")" + (SH.model_abstracts ? ", and catches " + p100(SH.model_abstracts.after) + " of the model abstracts on the other titles (" + p100(SH.model_abstracts.before) + " before)" : "") + ". " +
          (Math.abs(cost) < 0.03 ? "Its catch of all the other model texts barely moves (" + p100(SH.caught_before) + " to " + p100(SH.caught_after) + " at " + BI.words + " words). " :
            "Its catch of the other model texts moves from " + p100(SH.caught_before) + " to " + p100(SH.caught_after) + " at " + BI.words + " words. ") +
          "Nothing about the method changed. The fix for false alarms on a kind of writing is examples of that kind, from people and from models." }));
        var AX = data.audit && data.audit.abstracts, axH = AX && AX.human_only, axM = AX && AX.model_only, axB = AX && AX.both;
        if (axH && axM && axB && axH.model_abstracts != null) el.appendChild(h("p", { class: "note", text: "Which examples did it? Shown only the human texts, it stops accusing the abstracts (" + p100(axH.abstract.above_line) +
          ") but catches just " + p100(axH.model_abstracts) + " of the model abstracts: it has learned that academic writing means a person. Shown only the model abstracts, it accuses " + p100(axM.abstract.above_line) +
          " of the human ones: academic writing means a model. Only the two together do both jobs, " + p100(axB.abstract.above_line) + " of human abstracts accused and " + p100(axB.model_abstracts) + " of model ones caught. " +
          "Each half of the pair teaches it what the other half is not." }));
      }
    }
    var TD = data.techdoc, tdB = TD && TD.before, tdF = TD && TD.fix;
    if (tdB && tdF && tdF.after) el.appendChild(h("p", { class: "note", text: "Does that hold for other dry, formal writing? We took " + TD.n_human + " passages of prose from " + TD.books +
      " printed technical books, " + TD.years[0] + " to " + TD.years[1] + ", and had four models write a passage on each one’s subject, as from the same book. " +
      "At the " + FA + " line it accuses " + p100(tdB.false_alarms) + " of the human passages and catches " + p100(tdB.caught) + " of the model ones: technical prose is not accused the way the abstracts were, but the models’ technical writing slips past more often than their stories. " +
      "Most of these books were scanned, and scanning leaves broken words that no model writes; of the " + tdB.n_digital + " passages from the books of 2007 on, which came as clean files, " + p100(tdB.false_alarms_digital) + " were accused. " +
      "Shown half the books, human and model passages together, it catches " + p100(tdF.after.caught) + " of the model passages on the other half, against " + p100(tdF.before.caught) + " before, and accuses " +
      p100(tdF.after.false_alarms) + " of their human passages, against " + p100(tdF.before.false_alarms) + ". Again, a few hundred examples of a kind of writing do most of the work." }));
    var TC = TD && TD.clean, EV = data.every, EN = EV && EV.noise;
    var rg = function (r) { return Math.round(r[0] * 100) + "–" + Math.round(r[1] * 100) + "%"; };
    if (TC && TC.fix && TC.after_books) el.appendChild(h("p", { class: "note", text: "Would clean digital text fare as well? We took " + TC.n_human + " passages from " + TC.docs +
      " Internet RFCs and Python PEPs, " + TC.years[0] + " to " + TC.years[1] + " (an RFC never changes once published; PEPs are kept as living files, so a few may carry later edits), and four models wrote on each one’s subject in the same way. " +
      "Now it accuses " + p100(TC.before.false_alarms) + " of the human passages (" + Math.round(TC.before.false_alarms * TC.n_human) + " of " + TC.n_human + (EV && EV.clean ? ", range " + rg(EV.clean.false_alarms_range) : "") + "; RFCs " + p100(TC.before.by_src.rfc.false_alarms) +
      ", PEPs " + p100(TC.before.by_src.pep.false_alarms) + ") and catches " + p100(TC.before.caught) + " of the model ones. " +
      (EN ? "Is it the scanning, then? No. Add scanner errors to the clean passages, a misread letter, a stray space or a line-end hyphen in " + EN.levels.map(function (l) { return Math.round(l * 100); }).join(" and ") +
        " of every 100 words (the scanned books have about " + Math.round(EN.scanned_odd_words * 1000) + " odd words in 1,000), and it accuses " + EN.levels.map(function (l) { return p100(EN.human[String(l)]); }).join(" and ") +
        " of them: hardly a change. It is the writing. Our reading: an RFC or a PEP is impersonal and states rules, as a model writing about a subject does, while the books talk to a reader. " :
        "") +
      "Showing it all " + TD.books + " books does not cure that (it still accuses " + p100(TC.after_books.false_alarms) + ", though it now catches " + p100(TC.after_books.caught) + "). " +
      "Shown half the RFCs and PEPs themselves, it accuses " + p100(TC.fix.after.false_alarms) + " of the other half (" + Math.round(TC.fix.after.false_alarms * TC.fix.n_kept.human) + " of " + TC.fix.n_kept.human +
      ") and catches " + p100(TC.fix.after.caught) + ". The examples have to be the writing itself as it reaches the detector, not a cousin of it." }));
    var EA = EV && EV.all, EK = EA && EA.kinds;
    if (EK && EK.techclean && EK.stories) {
      var KN = { stories: "stories", essays: "essays", wiki: "encyclopedia", "wiki-fresh": "fresh encyclopedia", news: "news", "news-fresh": "fresh news",
        abstract: "student abstracts", toefl: "TOEFL essays", college: "college essays", techbook: "technical books", techclean: "RFCs and PEPs" };
      var fa = Object.keys(EK).filter(function (k) { return EK[k].n_human >= 50; }).sort(function (a, b) { return EK[a].false_alarms - EK[b].false_alarms; });
      var ca = Object.keys(EK).filter(function (k) { return EK[k].n_model; }).sort(function (a, b) { return EK[b].caught - EK[a].caught; });
      var pc1 = function (x) { return x > 0 && x < 0.1 ? (x * 100).toFixed(1) + "%" : p100(x); };
      el.appendChild(h("p", { class: "note", text: "So show it everything at once. One detector, trained on every kind of writing on this page: the stories and essays, the encyclopedia and news passages with the fresh ones, " +
        "the TOEFL and college essays and student abstracts, the technical books, the RFCs and PEPs, and every model text, the " + (data.attrib && data.attrib.detector ? Object.keys(data.attrib.detector.new).length : "") + " newer models’ too (" + EA.n.toLocaleString("en-GB") + " texts). " +
        "Each text is scored by a detector that never saw its writer (a model, a document, a book or a group of ten people) or its topic, five ways each. One line passes " + FA + " of all " +
        EA.n_human.toLocaleString("en-GB") + " human texts. Read off that one line, it accuses " + fa.map(function (k) { return pc1(EK[k].false_alarms) + " of " + KN[k] + (EK[k].false_alarms >= 0.03 ? " (" + rg(EK[k].false_alarms_range) + ")" : ""); }).join(", ") +
        ". It catches " + p100(EA.caught_all) + " of all model texts: " + ca.map(function (k) { return p100(EK[k].caught) + " on " + KN[k]; }).join(", ") +
        (EA.new_models_caught != null ? "; and " + p100(EA.new_models_caught) + " of the newer models’ texts" : "") + ". No kind is now accused much more than the line promises; " +
        "what it still misses most is model news and encyclopedia writing, where models and people write nearly the same thing." }));
    }
    var P = D.probes;
    if (!P) return;
    function row(p, lv, human) { return P.rows.filter(function (r) { return r.probe === p && r.level === lv && r.human === human && r.set === "all" && !r.by; })[0]; }
    var lines = [["Human texts, spelling and grammar fixed by a model", row("polish", "light", true)], ["Human texts, rewritten by a model to read better", row("polish", "heavy", true)],
      ["Model texts, spelling and grammar fixed", row("polish", "light", false)], ["Model texts, rewritten by another model", row("polish", "heavy", false)],
      ["Model texts, the model told to sound like a person", row("evade", "evade", false)]].filter(function (l) { return l[1]; });
    el.appendChild(h("p", { class: "note", text: "Real text is rarely untouched. We took human and model texts from the matched sets and had two small models (GPT-4o mini and Claude Haiku 4.5) " +
      "either fix only their spelling and grammar or rewrite them to read better. And we asked four models to write again for some of the same prompts and headlines, told to make it read as a person’s writing. " +
      "Each new text was scored by the very detector that scored its original, so before and after differ only in the words. Share above the " + FA + " line:" }));
    el.appendChild(h("div", { class: "table-wrap" }, [h("table", { class: "data detect" }, [
      h("thead", null, [h("tr", null, [h("th", { text: "" }), h("th", { class: "num", text: "Texts" }), h("th", { class: "num", text: "Before" }), h("th", { class: "num", text: "After" })])]),
      h("tbody", null, lines.map(function (l) {
        return h("tr", null, [h("td", { text: l[0] }), h("td", { class: "num", text: String(l[1].n) }), h("td", { class: "num", text: p100(l[1].before) }), h("td", { class: "num", text: p100(l[1].after) })]);
      }))])]));
    var hh = row("polish", "heavy", true), hl = row("polish", "light", true), ev = row("evade", "evade", false);
    if (hh && hl && ev) el.appendChild(h("p", { class: "note", text: "A spelling-and-grammar pass barely moves a person’s writing (" + p100(hl.before) + " to " + p100(hl.after) + "). " +
      "A model rewrite moves it a long way: " + p100(hh.after) + " of human texts rewritten for clarity cross the line. The detector cannot tell writing a model produced from writing a model reworded, " +
      "and whether a reworded text should count as AI is a question about fairness, not accuracy. Going the other way is hard. Rewriting a model’s text with another model does not hide it, " +
      "and asking a model to sound human lowers the catch only from " + p100(ev.before) + " to " + p100(ev.after) + ". " +
      "A determined writer has stronger tools than a polite request, and we tried none of them." }));
    var BY = { "gpt-4o-mini": "GPT-4o mini", "claude-haiku-4-5-20251001": "Claude Haiku 4.5" };
    var byh = P.rows.filter(function (r) { return r.probe === "polish" && r.level === "heavy" && r.human && r.by && BY[r.by]; });
    var bye = P.rows.filter(function (r) { return r.probe === "evade" && r.by; }).sort(function (a, b) { return a.after - b.after; });
    var spread = byh.length > 1 ? Math.max.apply(null, byh.map(function (r) { return r.after; })) - Math.min.apply(null, byh.map(function (r) { return r.after; })) : 0;
    if (byh.length > 1) el.appendChild(h("p", { class: "note", text: (spread < 0.08 ? "Which model did the rewriting matters little" : "Which model did the rewriting matters") + ": rewritten by " +
      byh.map(function (r) { return BY[r.by] + ", " + p100(r.after); }).join("; by ") + " of human texts cross the line" +
      (bye.length > 1 ? ". Told to sound human, " + bye.map(function (r) { return nmp(r.by) + " is caught " + p100(r.after); }).join(", ") +
        " of the time, against " + p100(bye[0].before) + " to " + p100(bye[bye.length - 1].before) + " for their usual writing on those prompts" : "") +
      ". Each figure rests on " + byh[0].n + (bye.length ? " or " + bye[0].n : "") + " texts, so differences of a few points are noise." }));
    var RW = data.audit && data.audit.rewriters, rwA = RW && RW.all_models, rwW = RW && RW.without_rewriters;
    var rwRow = function (R, by) { return R.rows.filter(function (r) { return r.probe === "polish" && r.level === "heavy" && r.by === by; })[0]; };
    if (rwA && rwW && byh.length > 1) {
      var rw = byh.map(function (r) { return [BY[r.by], rwRow(rwA, r.by), rwRow(rwW, r.by)]; }).filter(function (x) { return x[1] && x[2]; });
      var rwGap = Math.max.apply(null, rw.map(function (x) { return x[1].after - x[2].after; }));
      if (rw.length) el.appendChild(h("p", { class: "note", text: "Both rewriters are among the models the detector learned from, so it might be recognising them rather than the rewriting. " +
        "Trained without their own texts, it calls " + rw.map(function (x) { return p100(x[2].after) + " of the rewrites by " + x[0]; }).join(" and ") + " AI, against " +
        rw.map(function (x) { return p100(x[1].after); }).join(" and ") + " with them" + (rwGap < 0.05 ? ": knowing the rewriter makes little difference. It is the rewriting." : ". Part of the effect is the detector knowing the rewriter.") }));
    }
    var mx = ["25%", "50%", "75%"].map(function (lv) { return row("mix", lv, false); });
    if (mx.every(Boolean)) el.appendChild(h("p", { class: "note", text: "Mixing is the easy way through. Splice a person’s opening onto a model’s close, on the same prompt or title, and score the whole: " +
      "with a quarter of the words the model’s, " + p100(mx[0].after) + " cross the line; with half, " + p100(mx[1].after) + "; with three quarters, " + p100(mx[2].after) +
      ". The model’s own texts cross " + p100(mx[0].before) + " of the time. A detector that judges a whole text by one score is judging an average, and a little human writing pulls the average a long way." }));
  }

  function nmp(m) {
    return { "gpt-4o-mini": "GPT-4o mini", "gpt-4.1": "GPT-4.1", "gpt-5": "GPT-5", "gpt-6.2-sol": "GPT-6.2 Sol", "claude-haiku-4-5-20251001": "Claude Haiku 4.5",
      "claude-haiku-5-5": "Claude Haiku 5.5", "claude-sonnet-4-6": "Claude Sonnet 4.6", "claude-sonnet-5-5": "Claude Sonnet 5.5", "claude-opus-5-5": "Claude Opus 5.5",
      "claude-fable-5-2": "Claude Fable 5.2", "claude-opus-4-6": "Claude Opus 4.6", "claude-opus-4-7": "Claude Opus 4.7",
      "claude-opus-4-8": "Claude Opus 4.8", "gemini-4-neon": "Gemini 4 Neon", "gemini-3.8-flash": "Gemini 3.8 Flash",
      "gemini-4-hydrogen": "Gemini 4 Hydrogen", "gemini-4-carbon": "Gemini 4 Carbon", "gemini-helium": "Gemini Helium" }[m] || m;
  }

  function andList(a) { return a.length < 2 ? a.join("") : a.slice(0, -1).join(", ") + " and " + a[a.length - 1]; }

  function better(D) {
    var B = D.better, E = B.fixed.embedding, C = B.fixed.both, p100 = function (x) { return Math.round(x * 100) + "%"; };
    var nH = ["reddit", "gutenberg", "author"].reduce(function (s, k) { return s + ((D.base.kinds[k] || {}).n_human || 0); }, 0) +
      ((D.matched.humans_new.wiki || {}).n_human || 0) + ((D.matched.humans_new.news || {}).n_human || 0);
    var nWiki = (D.matched.humans_new.wiki || {}).n_human || 0;
    el.appendChild(h("h4", { class: "sub", text: "Making it better" }));
    el.appendChild(h("p", { class: "note", text: "The first version looked only at the embedding, and an embedding records what a text is about more than how it is written. " +
      "Where the subject is matched, as in the non-fiction, that left little to go on. So we added the style counts as a second view. Every number above already uses both; this is what the second view bought, " +
      "measured the same way (AUC, held-out writers and topics):" }));
    var G = { stories: "stories on the Reddit prompts", essays: "essays on the author’s titles", nonfiction: "encyclopedia passages", news: "news passages" };
    var nNews = (D.matched.humans_new.news || {}).n_human || 0;
    el.appendChild(h("div", { class: "table-wrap" }, [h("table", { class: "data detect" }, [
      h("thead", null, [h("tr", null, [h("th", { text: "" }), h("th", { class: "num wrap", text: "Embedding only" }), h("th", { class: "num wrap", text: "With style counts" })])]),
      h("tbody", null, B.genres.map(function (g) {
        return h("tr", null, [h("td", null, [h("span", { class: "who" }, [h("span", { class: "dot " + (g.family === "gpt" ? "openai" : "anthropic") }),
          (g.family === "gpt" ? "GPT " : "Claude ") + G[g.genre]])]),
          h("td", { class: "num", text: g.auc_embedding.toFixed(3) }), h("td", { class: "num", text: g.auc_both.toFixed(3) })]);
      }))])]));
    var HO = B.holdout, hoAvg = HO && HO.wiki && HO.news ? (HO.wiki.above_line * HO.wiki.n + HO.news.above_line * HO.news.n) / (HO.wiki.n + HO.news.n) : null;
    el.appendChild(h("p", { class: "note", text: "A 50% line is arbitrary. A detector used on people should set its line by how often it may wrongly accuse one. " +
      "Set it so that " + p100(B.false_alarms) + " of the " + nH + " human texts (" + Math.floor(B.false_alarms * nH) + ") score above it, and the embedding alone catches " + p100(E.caught) +
      " of the model texts; with the style counts, " + p100(C.caught) + " (encyclopedia passages: " + p100(E.caught_by_set.nf) + " and " + p100(C.caught_by_set.nf) + "" +
      (C.caught_by_set.news != null ? "; news: " + p100(E.caught_by_set.news) + " and " + p100(C.caught_by_set.news) : "") + "). " +
      "The false alarms are not spread evenly: " + (C.humans_called_ai.reddit === 0 ? "no Reddit story sits above the line, but " : "") +
      Math.round(C.humans_called_ai.wiki * nWiki) + " of the " + nWiki + " Wikipedia passages" + (nNews && C.humans_called_ai.news != null ? " and " + Math.round(C.humans_called_ai.news * nNews) + " of the " + nNews + " BBC passages" : "") + " do." +
      (hoAvg != null ? " And the line was read off these same scores, so we tried it on " + HO.wiki.n + " fresh Wikipedia passages and " + HO.news.n + " fresh BBC passages that neither trained the detector nor set its line: " +
        p100(HO.wiki.above_line) + " and " + p100(HO.news.above_line) + " of them land above it. On plain factual prose, a “" + p100(B.false_alarms) + "” line wrongly accuses about one text in " + Math.round(1 / hoAvg) + "." :
        " The line was read off these same held-out scores, so on fresh human writing expect a little more than " + p100(B.false_alarms) + ".") }));
    var A = data.audit || {}, AB = A.before, AC = A.current, AI = A.intervals;
    if (AB && AC && AB.genres.news && AC.genres.news) el.appendChild(h("p", { class: "note", text: "One check came late, and changed every number above. The two sides reached us typeset differently. " +
      "The BBC and Wikipedia straighten their quotation marks, and many human writers type a dash as a hyphen between spaces; the models use curly quotes and the long dash. " +
      "The essays and the Gutenberg passages had also lost their line breaks, where the models kept theirs. The detector had learned some of that, so every text is now set the same way before it is read: " +
      "straight quotes, one kind of dash, no line breaks. Typeset as they came, it caught " + p100(AB.caught) + " of the model texts at the line, and " + p100(AB.genres.news.caught) +
      " of the news; set alike, " + p100(AC.caught) + " and " + p100(AC.genres.news.caught) + ". The rest is not typesetting" +
      (A.shape ? ": a regression shown only each text’s length and whether it ends on a full stop separates the sides with an AUC of " + A.shape.auc.toFixed(2) + ", against " + AC.auc.toFixed(3) + " for the detector." : ".") }));
    if (AI && AI.caught && AI.fa_wiki) el.appendChild(h("p", { class: "note", text: "These numbers rest on few texts. Draw the writers again at random, a whole model or a whole group of ten Reddit writers at a time, a thousand times over, " +
      "and the share of model texts caught ranges from " + p100(AI.caught[0]) + " to " + p100(AI.caught[1]) + ", and the share of Wikipedia passages above the line from " + p100(AI.fa_wiki[0]) + " to " + p100(AI.fa_wiki[1]) +
      ". Differences of a few points anywhere on this page are within that noise." }));
    var PG = AC && AC.per_genre_lines;
    if (PG && PG.nf && PG.news && PG.stories && AI && AI.genre_line_nf) el.appendChild(h("p", { class: "note", text: "One line for every kind of writing lets the false alarms fall where the human texts are hardest: " +
      "about one Wikipedia passage in " + Math.round(1 / AC.humans_called_ai.wiki) + ", not one in fifty. Give each kind its own " + p100(B.false_alarms) + " line, read off its own human texts, and it catches " +
      p100(PG.stories.caught) + " of the model stories, " + p100(PG.news.caught) + " of the news and " + p100(PG.nf.caught) + " of the encyclopedia articles. " +
      "That last line rests on " + PG.nf.n_human + " passages, and the second highest of them sets it: draw the writers again and its catch ranges from " + p100(AI.genre_line_nf[0]) + " to " + p100(AI.genre_line_nf[1]) +
      ". To promise " + p100(B.false_alarms) + " on one kind of writing, a detector needs hundreds of people’s examples of that kind." }));
    var FL = data.audit && data.audit.fresh_lines, flW = FL && FL.nf, flN = FL && FL.news;
    if (flW && flN) el.appendChild(h("p", { class: "note", text: "So we fetched more, until there were " + flW.n_human + " Wikipedia passages and " + flN.n_human + " BBC News articles that neither trained the detector nor set its line. " +
      "At the one line for every kind of writing, " + p100(flW.false_alarms) + " of the Wikipedia passages are called model writing (" + p100(flW.false_alarms_range[0]) + " to " + p100(flW.false_alarms_range[1]) +
      " if drawn again) and " + p100(flN.false_alarms) + " of the news (" + p100(flN.false_alarms_range[0]) + " to " + p100(flN.false_alarms_range[1]) + "). " +
      "Set each kind’s own " + p100(B.false_alarms) + " line on these fresh texts, and it catches " + p100(flW.caught) + " of the model encyclopedia articles (" + p100(flW.caught_range[0]) + " to " + p100(flW.caught_range[1]) +
      ") and " + p100(flN.caught) + " of the model news (" + p100(flN.caught_range[0]) + " to " + p100(flN.caught_range[1]) + "). " +
      "With " + flW.n_human + " passages behind it, the encyclopedia figure is finally narrow enough to mean something; news stays the hardest kind of writing to catch." }));
    var HN = B.hard_negatives;
    if (HN && HN.plain && HN.hard) el.appendChild(h("p", { class: "note", text: "Dedicated detectors attack exactly this with hard negatives: they find the human texts they get wrong and train harder on them. " +
      "In miniature: count the " + p100(HN.share) + " of human texts our detector scored most model-like " + HN.weight + " times over in training, and false alarms on the fresh passages go from " +
      p100(HN.plain.fresh) + " to " + p100(HN.hard.fresh) + ", while the share of model texts caught goes from " + p100(HN.plain.caught) + " to " + p100(HN.hard.caught) + ". " +
      "The numbers elsewhere on this page are for the plain detector." }));
    var LN = B.leans;
    if (LN && LN.length) {
      var f2 = function (x) { return x >= 10 ? x.toFixed(0) : x >= 1 ? x.toFixed(1) : x.toFixed(2); };
      el.appendChild(h("p", { class: "note", text: "What the style counts have most to go on, the counts whose averages differ most between the sides (measured against how much each varies):" }));
      el.appendChild(h("div", { class: "table-wrap" }, [h("table", { class: "data detect" }, [
        h("thead", null, [h("tr", null, [h("th", { text: "" }), h("th", { class: "num", text: "Human texts" }), h("th", { class: "num", text: "Model texts" })])]),
        h("tbody", null, LN.map(function (r) { return h("tr", null, [h("td", { text: r.name }), h("td", { class: "num", text: f2(r.human) }), h("td", { class: "num", text: f2(r.model) })]); }))])]));
      el.appendChild(h("p", { class: "note", text: "Model texts use longer words, fewer apostrophes (mostly contractions) and fewer of the small words people lean on. " +
        "None of these is a tell on its own; every one overlaps widely. The detector weighs about a hundred of them together." }));
    }
    var BN = D.binoculars;
    if (BN) {
      var raws = BN.genres.map(function (g) { return g.auc_raw; });
      el.appendChild(h("p", { class: "note", text: "We also tried a third view, the Binoculars method: two small open models (" + BN.observer + " and its chat-tuned twin), run on this machine, " +
        "measure how unsurprising each word is. It needs no training, and here it is weak: alone it separates the two sides with an AUC of " + Math.min.apply(null, raws).toFixed(2) + " to " +
        Math.max.apply(null, raws).toFixed(2) + " and catches " + p100(BN.fixed.raw.caught) + " at the " + p100(B.false_alarms) + " line. As a third view it moves the catch from " +
        p100(BN.fixed.two.caught) + " to " + p100(BN.fixed.three.caught) + ", within the noise, so it is left out. Its published results use models nearly five times this size." }));
    }
  }

  // The detector section in five lines, from the data; each line only when its numbers exist.
  function SHORT(D) {
    var p100 = function (x) { return Math.round(x * 100) + "%"; }, B = D.better || {}, C = B.fixed && B.fixed.both, out = [];
    var L = D.lengths, P = D.probes, HO = B.holdout, BI = D.bias, SH = BI && BI.shown_half;
    var m50 = P && P.rows.filter(function (r) { return r.probe === "mix" && r.level === "50%" && r.set === "all" && !r.by; })[0];
    var hh = P && P.rows.filter(function (r) { return r.probe === "polish" && r.level === "heavy" && r.human && r.set === "all" && !r.by; })[0];
    if (C) out.push(["How well does it work?", "Set to wrongly accuse " + p100(B.false_alarms) + " of its human texts, it catches " + p100(C.caught) + " of the model texts" +
      (L && m50 ? ". Short and mixed texts slip through: at " + L[1].words + " words it catches " + p100(L[1].caught) + ", and a text half by a model, half by a person, crosses its line " + p100(m50.after) + " of the time." : ".")]);
    var TC = data.techdoc && data.techdoc.clean, EVK = data.every && data.every.all && data.every.all.kinds;
    if (HO && HO.wiki && HO.news && BI && BI.abstract) out.push(["Whom does it wrongly accuse, and what fixes it?", "About one fresh encyclopedia or news passage in " +
      Math.round((HO.wiki.n + HO.news.n) / (HO.wiki.above_line * HO.wiki.n + HO.news.above_line * HO.news.n)) + ", " + p100(BI.abstract.above_line) + " of student project abstracts" +
      (TC ? " and " + p100(TC.before.false_alarms) + " of technical documents (RFCs and Python PEPs)" : "") + ". " +
      (SH && SH.abstract ? "The fix is examples of that kind of writing: shown half the abstracts, it accuses " + p100(SH.abstract.after) + " of the rest" +
        (TC && TC.fix ? "; shown half the documents, " + p100(TC.fix.after.false_alarms) + " of the rest" : "") + "." : "") +
      (EVK ? " Shown every kind at once, it accuses no kind more than " + p100(Math.max.apply(null, Object.keys(EVK).filter(function (k) { return EVK[k].n_human >= 50; }).map(function (k) { return EVK[k].false_alarms; }))) +
        " and catches " + p100(data.every.all.caught_all) + " of model texts." : "")]);
    var FX = data.facts, AT = data.attrib;
    if (FX && FX.news && AT && AT.right) out.push(["What is it actually detecting?", "Mostly how the models write, not what they know: told the facts of a news story, models are caught " + p100(FX.news.caught_facts) +
      " of the time, against " + p100(FX.news.caught_headline) + " from the headline alone. Each model has a voice: the same features name the right one of " + AT.models.length +
      " models for " + p100(AT.right) + " of texts, where guessing manages " + p100(AT.chance) + "."]);
    var A = D.aging, DN = AT && AT.detector && AT.detector.new;
    if (A && A.old && DN && DN["gemini-4-neon"]) out.push(["Will it keep working?", "Trained only on models from before 2026, it catches " + p100(A.old.caught_new) + " of the later models’ texts, against " +
      p100(A.all.caught_new) + " once it has seen their siblings. A new maker is not the danger: it never saw Google’s models and catches " + p100(DN["gemini-4-neon"].caught) + " of Gemini 4 Neon’s texts. " +
      (hh ? "What does hurt it is a model’s rewrite: " + p100(hh.after) + " of human texts rewritten by a small model cross the line." : "")]);
    return out;
  }

  // What the probes say about using it on people: one sentence, from the data, or nothing.
  function usable(D) {
    var p100 = function (x) { return Math.round(x * 100) + "%"; }, B = D.better || {}, HO = B.holdout, P = D.probes, bits = [];
    if (HO && HO.wiki && HO.news) bits.push("wrongly accuses about one fresh factual passage in " + Math.round((HO.wiki.n + HO.news.n) / (HO.wiki.above_line * HO.wiki.n + HO.news.above_line * HO.news.n)));
    if (D.bias && D.bias.abstract) bits.push("accuses " + p100(D.bias.abstract.above_line) + " of student project abstracts");
    var hh = P && P.rows.filter(function (r) { return r.probe === "polish" && r.level === "heavy" && r.human && r.set === "all" && !r.by; })[0];
    if (hh) bits.push("calls " + p100(hh.after) + " of human texts AI once a model has rewritten them");
    var m50 = P && P.rows.filter(function (r) { return r.probe === "mix" && r.level === "50%" && r.set === "all" && !r.by; })[0];
    if (m50) bits.push("passes " + p100(1 - m50.after) + " of texts that are half a model’s");
    return bits.length ? " At its " + p100(B.false_alarms) + " line it " + bits.join(", ").replace(/, ([^,]*)$/, " and $1") + "." : "";
  }

  // The closing paragraph's numbers come from the data, so it stays true if the data is rebuilt.
  function HONEST(D) {
    var R = D.matched.rows.filter(function (r) { return r.genre !== "nonfiction" && r.genre !== "news"; }), Ds = D.distances || {};
    var NW = D.matched.rows.filter(function (r) { return r.genre === "news" && r.matched_new.n_human; });
    var NF = D.matched.rows.filter(function (r) { return r.genre === "nonfiction" && r.matched_new.n_human; });
    function span(f) {
      var v = R.map(f).filter(function (x) { return x != null; });
      return [Math.min.apply(null, v), Math.max.apply(null, v)];
    }
    var miss = span(function (r) { return r.matched_old.fnr; }), au = span(function (r) { return r.matched_new.auc; });
    var auOld = span(function (r) { return r.matched_old.auc; });
    var f3 = function (x) { return x > 0.9995 && x < 1 ? x.toFixed(4) : x.toFixed(3); };
    var axNew = D.matched.humans_new.author, axWrong = Math.round((axNew.fpr || 0) * axNew.n_human);
    var p100 = function (x) { return Math.round(x * 100) + "%"; };
    var shows = "On these texts, plain linear cuts find a signal that survives topic matching, but the clean split on the map is partly topic and format. ";
    if (Ds.stories) shows += "Given the same prompt, model stories move much closer to the human ones: a Reddit story sits nearer the model stories written to its own prompt (" +
      Ds.stories.matched.toFixed(2) + ") than to another Reddit story (" + Ds.stories.human_human.toFixed(2) + "). ";
    shows += "The detector trained on the free stories looked perfect, yet missed " + p100(miss[0]) + " to " + p100(miss[1]) +
      " of the matched model texts. It still ranked most model texts above the humans (AUC " + f3(auOld[0]) + " to " + f3(auOld[1]) +
      "), so what broke was where its 50% line sat: the line had been placed partly by subject. Retrained with matched texts, it again ranked model above human almost every time (AUC " +
      f3(au[0]) + " to " + f3(au[1]) + ") and put its line back in the gap.";
    if (NF.length && Ds.nonfiction) {
      var nfAu = NF.map(function (r) { return r.matched_new.auc; }), nfMiss = NF.map(function (r) { return r.matched_new.fnr; });
      shows += " Non-fiction is the exception. An encyclopedia passage by a model sits " + Ds.nonfiction.matched.toFixed(2) + " from the Wikipedia passage on its title, while two Wikipedia passages sit " +
        Ds.nonfiction.human_human.toFixed(2) + " apart: on a set subject, models and people write nearly the same thing. Even retrained, the detector called " +
        p100(D.matched.humans_new.wiki.fpr) + " of the Wikipedia passages AI and missed " + p100(Math.min.apply(null, nfMiss)) + " to " + p100(Math.max.apply(null, nfMiss)) +
        " of the model ones (AUC " + f3(Math.min.apply(null, nfAu)) + " to " + f3(Math.max.apply(null, nfAu)) + ").";
    }
    if (NW.length && Ds.news && D.matched.humans_new.news) {
      var nwAu = NW.map(function (r) { return r.matched_new.auc; }), nwMiss = NW.map(function (r) { return r.matched_new.fnr; });
      shows += " The modern news is " + (Math.min.apply(null, nwAu) > Math.max.apply(null, NF.map(function (r) { return r.matched_new.auc; }).concat([0])) ? "easier" : "no easier") +
        " to tell apart, even though a model’s news passage sits only " + Ds.news.matched.toFixed(2) + " from the BBC article on its headline, and two BBC articles " + Ds.news.human_human.toFixed(2) +
        " apart. The detector called " + p100(D.matched.humans_new.news.fpr) + " of the " + D.matched.humans_new.news.n_human + " BBC passages AI and missed " +
        p100(Math.min.apply(null, nwMiss)) + " to " + p100(Math.max.apply(null, nwMiss)) + " of the model ones (AUC " + f3(Math.min.apply(null, nwAu)) + " to " + f3(Math.max.apply(null, nwAu)) + ").";
    }
    return [
      ["What it shows.", shows],
      ["What it does not show.", "This is not a usable detector." + usable(D) + " The humans are few: " + D.matched.humans_new.reddit.n_human + " Reddit stories, " +
        (D.matched.humans_new.wiki && D.matched.humans_new.wiki.n_human ? D.matched.humans_new.wiki.n_human + " Wikipedia passages, " : "") +
        (D.matched.humans_new.news && D.matched.humans_new.news.n_human ? D.matched.humans_new.news.n_human + " BBC News passages (one newsroom’s house style) " : "") +
        "and ten passages by one author on the matched side, against " +
        D.map.length + " model texts. The models wrote at their default settings, and our evasions were mild: one instruction, one rewrite. " +
        (axWrong ? "After retraining, " + axWrong + " of this site’s author’s ten passages " + (axWrong === 1 ? "was" : "were") + " called AI. " + axWrong + " in ten, from ten, is not a rate to rely on either way. " : "") +
        "A different group of human writers could move these numbers." + (D.better && D.better.larger_embedding ? " A bigger embedding model does not help: OpenAI’s larger one, cut to the same 1,536 numbers, catches " +
   p100(D.better.larger_embedding.large.caught) + " at the line against " + p100(D.better.larger_embedding.small.caught) + ". Our guess is that it records meaning better, and meaning is what the two sides share." : "")],
      ["How real detectors differ.", "Dedicated detectors, Pangram for example, train much larger classifiers on human and AI texts matched for topic, with hard-negative mining: " +
        "they seek out the human texts their model gets wrong and train on those. The matched sets are a small version of the first idea and the hard-negative trial of the second, and both show why they matter. " +
        "We make no claim about any product’s accuracy."]];
  }

  // ---- 5. A library of model writing -----------------------------------------------
  var BK = data.books;
  if (DETAIL && BK && BK.detector && D && D.matched) library(BK);

  function library(BK) {
    function nm(m) {
      if (m === "unknown") return "Unlabelled";
      if (m === "gemini") return "Gemini";
      return m.replace(/^claude-(\w+)-(.*)$/, function (_, f, v) { return "Claude " + f.charAt(0).toUpperCase() + f.slice(1) + " " + v; })
        .replace(/^o(\d)-pro$/, "o$1 pro");
    }
    var FORM = { "short-stories": "stories", novels: "novels", "scripts-and-tv": "scripts", "non-fiction": "non-fiction" };
    function pc(x) { return x == null ? "–" : Math.round(x * 100) + "%"; }
    el.appendChild(h("h3", { class: "part", text: "A library of model writing" }));
    el.appendChild(h("p", { class: "note", text: "The author keeps a private library of writing made with models since early 2025: short stories, novels, TV scripts and non-fiction, " +
      "each collection filed under the model that wrote it. We took " + BK.n_passages + " passages of about 300 words from " + BK.n_files + " of its files, " +
      "at most 160 per model, and put them to the detectors above. None of this writing was made for the test, and none of it is shown here: only the scores." }));
    var rows = BK.detector.filter(function (r) { return r.form; });
    var order = ["claude-sonnet-3.5", "claude-opus-3", "claude-opus-4", "claude-opus-4.1", "claude-sonnet-4.5", "claude-opus-4.5", "claude-fable-5.2",
      "o1-pro", "o1", "o3-mini", "o3", "gemini", "unknown"];
    var rank = function (m) { var i = order.indexOf(m); return i < 0 ? 99 : i; };
    rows.sort(function (a, b) { return rank(a.model) - rank(b.model) || a.form.localeCompare(b.form); });
    var cols = [["plain", "First detector"], ["matched", "Retrained, stories and essays"], ["with_nonfiction", "Retrained, with non-fiction"]]
      .concat(BK.line != null ? [["at_line", "The same, at the " + Math.round(D.better.false_alarms * 100) + "% line"]] : []).concat([["documents", "Whole documents"]]);
    el.appendChild(h("div", { class: "table-wrap" }, [h("table", { class: "data detect" }, [
      h("thead", null, [h("tr", null, [h("th", { text: "Writer" }), h("th", { text: "Form" }), h("th", { class: "num", text: "Passages" }), h("th", { class: "num", text: "Files" })]
        .concat(cols.map(function (c) { return h("th", { class: "num wrap", text: c[1] + ": called AI" }); })))]),
      h("tbody", null, rows.map(function (r) {
        return h("tr", null, [h("td", { text: nm(r.model) }), h("td", { text: FORM[r.form] || r.form }), h("td", { class: "num", text: String(r.n) }),
          h("td", { class: "num", text: r.n_docs == null ? "–" : String(r.n_docs) })]
          .concat(cols.map(function (c) { return h("td", { class: "num", text: pc(r[c[0]]) }); })));
      }))])]));
    var lower = rows.filter(function (r) { return r.documents != null && r.n_docs > 1 && r.documents < r.with_nonfiction - 0.05; });
    el.appendChild(h("p", { class: "note", text: "Each detector is trained on every text of the sections above (the first on the free stories and the human texts only) and scores every passage here; " +
      "there are no human texts in the library, so this counts only what each one misses. “Unlabelled” is writing whose model nobody recorded. " +
      "“Whole documents” judges each file on every one of its passages, not just the sample, with the last detector: a file is called AI when its passages’ log-odds average above even. " +
      "One passage is a noisy witness and a file of ten is judged on all ten, so most models’ files are caught more often than their passages. " +
      (lower.length ? "For " + lower.map(function (r) { return nm(r.model) + "’s " + (FORM[r.form] || r.form); }).join(" and ") + " the files fare worse than the passages: each file counts once, however long it is. " : "") +
      "Where a model has one file (Claude Opus 3, Sonnet 3.5), that column is one verdict." }));
    if (BK.line != null) {
      var al = rows.filter(function (r) { return r.at_line != null; }), tot = al.reduce(function (s, r) { return s + r.n; }, 0);
      var aH = al.reduce(function (s, r) { return s + r.n * r.with_nonfiction; }, 0) / tot, aL = al.reduce(function (s, r) { return s + r.n * r.at_line; }, 0) / tot;
      el.appendChild(h("p", { class: "note", text: "Every column but one calls a passage AI at 50%. Used on people, the detector would sit at its " + Math.round(D.better.false_alarms * 100) +
        "% line, and there it calls " + pc(aL) + " of the library’s passages AI, against " + pc(aH) + " at 50%. " +
        (aH - aL < 0.05 ? "The two barely differ because, on texts this long, the line sits at a score of only " + pc(BK.line) + ": few whole human texts score high, so a strict line costs little. " +
          "One caution: the line is set on whole texts, and cut short, human texts score higher (on 100-word cuts the same rule puts the line at " + (D.bias && D.bias.line != null ? pc(D.bias.line) : "a far higher score") + "), so on these 300-word passages it would accuse more than " + Math.round(D.better.false_alarms * 100) + "% of people." : "That is the price of wrongly accusing fewer people: more model writing walks through.") }));
    }
    var nfr = rows.filter(function (r) { return r.form === "non-fiction"; });
    if (nfr.length) el.appendChild(h("p", { class: "note", text: "Fiction is easy for it once it has seen matched texts. Non-fiction is harder. Before it learned from the Wikipedia and news sets it called " +
      nfr.map(function (r) { return pc(r.matched) + " of " + nm(r.model) + "’s"; }).join(", ") + " passages AI; after, " +
      nfr.map(function (r) { return pc(r.with_nonfiction); }).join(", ") + ". That same detector calls " +
      pc(D.matched.humans_new.wiki && D.matched.humans_new.wiki.fpr) + " of the human Wikipedia passages AI" + (D.matched.humans_new.news ? " and " + pc(D.matched.humans_new.news.fpr) + " of the BBC ones" : "") + ", so it is still wrong about non-fiction in both directions." }));
    var moved = rows.filter(function (r) { return r.form !== "non-fiction" && r.model !== "unknown" && r.n >= 25 && Math.abs(r.with_nonfiction - r.matched) >= 0.15; });
    function shift(r) { return nm(r.model) + "’s " + (FORM[r.form] || r.form) + " (" + pc(r.matched) + " to " + pc(r.with_nonfiction) + ")"; }
    var fell = moved.filter(function (r) { return r.with_nonfiction < r.matched; }), rose = moved.filter(function (r) { return r.with_nonfiction > r.matched; });
    if (moved.length) el.appendChild(h("p", { class: "note", text: "Learning non-fiction also moved its verdicts on fiction, both ways. With the Wikipedia and news sets in its training, " +
      [fell.length ? fell.map(shift).join(", ") + (fell.length > 1 ? " fell" : " fell") : "", rose.length ? rose.map(shift).join(", ") + " rose" : ""].filter(Boolean).join(", and ") + ". " +
      "Nothing about those passages changed, only the human writing the detector was shown. A shift of tens of points from one change of training data is a reason to read any single cell in this table as rough." }));

    var W = BK.who || {};
    if (W.models && W.families) {
      var mm = W.models, conf = mm.confusion, lines = mm.classes.map(function (c) {
        var others = Object.keys(conf[c]).filter(function (d) { return d !== c && conf[c][d]; }).sort(function (a, b) { return conf[c][b] - conf[c][a]; });
        return h("li", null, [h("b", { text: nm(c) }), " " + pc(mm.per_class[c]) + " of " + mm.n[c] +
          (others.length ? "; otherwise mostly " + nm(others[0]) + " (" + conf[c][others[0]] + ")" : "")]);
      });
      el.appendChild(h("h4", { class: "sub", text: "Can it tell which model?" }));
      el.appendChild(h("p", { class: "note", text: "The same 1,536 numbers, now asked a different question: which model wrote this? " +
        "A passage is guessed by a model that never saw its file. The family (Claude, OpenAI or Gemini) comes out right for " + pc(W.families.correct) +
        " of passages; the exact model, out of " + mm.classes.length + ", for " + pc(mm.correct) + ", where guessing would manage " + pc(1 / mm.classes.length) + ". By model:" }));
      el.appendChild(h("ul", { class: "note" }, lines));
      el.appendChild(h("p", { class: "note", text: "Read this with care. Each model here mostly wrote different things, on prompts of its own, so a guess can lean on subject as much as style. " +
        (mm.shared_prompts && mm.shared_prompts.n ? "The fairest test in the library is a collection where " + mm.shared_prompts.models.map(nm).join(", ").replace(/, ([^,]*)$/, " and $1") +
          " all wrote to the same story titles: there the exact model comes out right for " + pc(mm.shared_prompts.correct) + " of " + mm.shared_prompts.n + " passages. " : "") +
        "The Claude models blur into one another most." }));
      var U = (BK.unknown || []).filter(function (u) { return u.n >= 20; });
      if (U.length) {
        var cl = U.filter(function (u) { return u.claude_share >= 0.5; }).length;
        var early = U.filter(function (u) { return u.top === "claude-opus-4.5" && u.date < "2025.11.24"; })[0];
        el.appendChild(h("p", { class: "note", text: (U.length === 1 ? "Of the one unlabelled collection left, the test calls it mostly " + (cl ? "Claude" : "not Claude") + ". " :
          "Of the " + U.length + " unlabelled collections, the test calls " + cl + " mostly Claude. ") +
          (early ? "It names models with confidence it has not earned: one collection dated " + early.date.replace(/\./g, "-") + " is put down to Claude Opus 4.5 in " + pc(early.top_share) +
            " of its passages, though that model came out on 24 November 2025. It shares its subject with a later Opus 4.5 collection, and subject is what the guess followed." : "") }));
      }
    }

    var ST = BK.style || {};
    var sm = Object.keys(ST).sort(function (a, b) { return rank(a) - rank(b); });
    if (sm.length) {
      var feats = Object.keys(ST[sm[0]]).filter(function (k) { return k !== "files" && k !== "words"; });
      el.appendChild(h("h4", { class: "sub", text: "Habits you can count" }));
      el.appendChild(h("p", { class: "note", text: "Counts per 1,000 words of each model’s fiction, its stories and novels pooled. The highest in each column is in bold. " +
        "Some of this is the prompt, not the model: each collection was written to its own instructions, which we did not control." }));
      var mx = {};
      feats.forEach(function (f) { mx[f] = Math.max.apply(null, sm.map(function (m) { return ST[m][f]; })); });
      el.appendChild(h("div", { class: "table-wrap" }, [h("table", { class: "data habits-t" }, [
        h("thead", null, [h("tr", null, [h("th", { text: "Model" }), h("th", { class: "num", text: "Words" })].concat(feats.map(function (f) { return h("th", { class: "num wrap", text: f }); })))]),
        h("tbody", null, sm.map(function (m) {
          return h("tr", null, [h("td", { text: nm(m) }), h("td", { class: "num", text: Math.round(ST[m].words / 1000) + "k" })].concat(feats.map(function (f) {
            var v = ST[m][f];
            return h("td", { class: "num" }, [v === mx[f] ? h("b", { text: String(v) }) : String(v)]);
          })));
        }))])]));
      el.appendChild(h("p", { class: "note", text: "What stands out: OpenAI’s models and Gemini use semicolons, and Claude’s almost never do. They prefer “perhaps” to “maybe”, and they reach for “murmured” and “retorted”, as only the early Claude Sonnet 3.5 does as often. " +
        "Sonnet 4.5 and Opus 4.1 write in the first person to “you”, in short sentences and one-line paragraphs, and with exact numbers. " +
        "Gemini uses the most ellipses and the most “not X, but Y”. o3-mini writes long sentences and leads on “testament” and “tapestry”. " +
        "Claude Opus 3 and Fable 5.2 use almost no em dashes, where the Claudes in between use seven to eleven per 1,000 words. " +
        "A model with one or two files here (Opus 3, Sonnet 3.5) is one or two pieces of writing, not a model’s habit." }));
    }
  }

  // ---- 6. Method ---------------------------------------------------------------------
  if (DETAIL) return;
  var m = S.method || {};
  var terms = [["self_overlap", "Self-overlap"], ["distinct_2", "Distinct-2"], ["distinct_1", "Distinct-1"], ["distinct_3", "Distinct-3"],
    ["mattr", "MATTR"], ["mtld", "MTLD"], ["yule_k", "Yule’s K"], ["openers", "Openings"], ["names", "Names"], ["title_repeat", "Titles"],
    ["map", "The map"], ["spread", "Spread"], ["closest_pair", "Closest pair"], ["ai_vocab_rate", "AI words"], ["words", "Words"]];
  var dl = h("dl", { class: "gloss" });
  terms.forEach(function (t) {
    if (!m[t[0]]) return;
    var text = m[t[0]];
    if (t[0] === "ai_vocab_rate" && m.ai_vocab_list) text += " The list: " + m.ai_vocab_list.join(", ") + ".";
    dl.appendChild(h("dt", { text: t[1] }));
    dl.appendChild(h("dd", { text: text }));
  });
  el.appendChild(h("details", { class: "method" }, [h("summary", { text: "How we measured" }), dl]));
});
