// ============================================================
// White Heat — the deck: heat scale, navigation, transitions, HUD.
// ============================================================
(function () {
  "use strict";
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const { F, stage } = window.WHFigures, calm = stage.calm, root = document.documentElement;
  const hex = (h) => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16) / 255), clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), lerp = (a, b, t) => a + (b - a) * t;
  const portrait = () => innerWidth <= innerHeight;

  // ---------- ink ----------
  const LIGHT = { ink: "#fff1dc", ink2: "#e3cbaf", line: "rgba(255,241,220,.30)", accent: "#ffb347", on: "#1f0703" };
  const DARK = { ink: "#1f0703", ink2: "#4d1c0b", line: "rgba(31,7,3,.34)", accent: "#8a1200", on: "#fff1dc" };
  const STEEL = { ink: "#e9eef2", ink2: "#aebbc6", line: "rgba(214,228,240,.24)", accent: "#ffb347", on: "#10161b" };
  const FIRE = { cold: [.92, .17, .03], hot: [1, .84, .48], add: 1 };
  const INK = { cold: [.50, .05, .01], hot: [.16, .02, .01], add: 0 };
  const PALE = { cold: [.34, .42, .50], hot: [.78, .86, .92], add: 1 };

  // ---------- the heat scale, one row per slide ----------
  // [id, °C, heat name, what the slide covers, edge, core, glow x y radius strength, ink, particles, headline width %, weight, mode, q, landscape offset, portrait offset, extras]
  const T = [
    ["title", 20, "cold iron", "", "#0d0f11", "#1d2125", [.1, .2, .9, .8], LIGHT, FIRE, 100, 900, 0, 1, [0, 0, 1, 1], [0, 0, .8, 1], { scale: 1 }],
    ["fire", 320, "black heat", "300,000 years", "#0c0a0a", "#4a1c0a", [.46, -.35, .55, .75], LIGHT, FIRE, 38, 420, 1, 1.05, [.47, -.03, 1.12, 1], [0, .42, .62, 1], { scale: .8, trans: "burn", from: [.72, .2] }],
    ["gears", 430, "black heat", "12,000 years", "#120c0b", "#2b130e", [.5, .5, .9, .8], LIGHT, FIRE, 48, 480, 2, .9, [0, 0, 1, .8], [0, 0, .8, .8], { scale: .7 }],
    ["good", 532, "black red", "61 years", "#180907", "#4a160d", [.55, .05, .6, .9], LIGHT, FIRE, 56, 520, 3, 0, [.50, .02, 1.05, .9], [0, .48, .62, .9], { scale: .6 }],
    ["fuses", 566, "dark blood red", "6 years", "#260b08", "#5c1409", [.2, -.8, .8, .9], LIGHT, FIRE, 64, 560, 4, .1, [0, -.40, 1, .95], [0, -.47, 1, .9], { scale: .55 }],
    ["horizon", 635, "dark cherry", "28 months", "#330b07", "#6e160a", [.6, .3, .8, .8], LIGHT, FIRE, 70, 600, 5, 0, [0, 0, 1, 1], [0, 0, 1, 1], { scale: .5 }],
    ["loop", 677, "medium cherry", "12 months", "#45100b", "#9a240c", [.48, .02, .5, .9], LIGHT, FIRE, 78, 650, 6, .3, [.48, .03, 1.0, .85], [0, .60, .44, .8], { scale: .5, trans: "burn", from: "focus" }],
    ["maths", 746, "cherry", "15 weeks", "#5a0e06", "#a8240a", [0, .1, .9, .8], LIGHT, FIRE, 84, 700, 7, 0, [.52, .42, 1.1, .34], [.2, .46, .8, .2], { scale: .4 }],
    ["pile", 843, "bright cherry", "one turn of the loop", "#7d1405", "#b52a07", [.46, .12, .5, .9], LIGHT, FIRE, 92, 760, 8, .4, [.46, .14, .80, 1], [0, .60, .38, 1], { scale: .4, trans: "burn", from: [.73, .55] }],
    ["brakes", 899, "salmon", "two years", "#dc4c10", "#f56e22", [.35, 0, 1, .9], DARK, INK, 100, 800, 9, 0, [-.52, .02, .92, .8], [0, .62, .52, .8], { scale: .25, shim: .15 }],
    ["copies", 941, "orange", "one second", "#e65c10", "#ff8a2a", [0, .1, .8, .9], DARK, INK, 108, 840, 10, 1, [0, -.22, 1, .62], [0, 0, 1, .55], { scale: .12, shim: .3, trans: "flash" }],
    ["when", 996, "yellow heat", "to 2030", "#f07a18", "#ffad3c", [.1, .1, .9, .9], DARK, INK, 114, 860, 11, 1, [0, 0, 1, .55], [0, 0, 1, .5], { scale: .1, shim: .4 }],
    ["decade", 1079, "light yellow", "ten years", "#f79c2e", "#ffcf6c", [0, 0, .9, .9], DARK, INK, 122, 880, 12, .12, [0, 0, 1, .8], [0, 0, 1, .7], { scale: .06, shim: .5, trans: "burn", from: "focus" }],
    ["body", 1204, "white heat", "a lifetime", "#ffd27e", "#ffedc4", [.45, .1, .8, .9], DARK, { cold: [.72, .10, .02], hot: [.95, .42, .08], add: 0 }, 130, 900, 13, 0, [.50, 0, 1, 1], [.30, .80, .50, .9], { shim: .6 }],
    ["tuesday", 1300, "white heat", "one day", "#ffe2a4", "#fff5d8", [-.2, .4, .9, .9], DARK, { cold: [1, 1, .97], hot: [1, .88, .56], add: 0 }, 138, 900, 14, 1, [0, 0, 1, 1.6], [0, 0, 1, 1.6], { shim: .5 }],
    ["sun", 1480, "dazzling white", "44 doublings", "#fff1cc", "#fffdf6", [.46, .04, .7, .9], DARK, { cold: [.45, .06, .01], hot: [.98, .50, .06], add: 0 }, 146, 950, 15, 0, [.46, .05, .92, .95], [0, .52, .46, .95], { shim: .8 }],
    ["quench", 20, "quenched", "everything after", "#06080a", "#101920", [0, -1, .9, .8], STEEL, PALE, 40, 400, 16, 1.4, [0, 0, 1, .8], [0, 0, 1, .7], { trans: "quench" }],
    ["ways", 20, "quenched", "", "#050607", "#0d1216", [0, .1, .8, .8], STEEL, FIRE, 40, 400, 17, 0, [0, .14, 1, .9], [-.62, 0, .9, .8], {}],
    ["temper", 280, "purple temper", "the next two years", "#0d1626", "#14233a", [-.4, 0, 1, .6], STEEL, { cold: [.55, .30, .12], hot: [1, .86, .5], add: 1 }, 62, 560, 2, .6, [0, 0, 1, .7], [0, 0, 1, .6], { temper: 1, trans: "burn", from: [.9, .5] }],
    ["score", 300, "blue temper", "to 2040", "#0e1a2e", "#1b3355", [.6, .5, .9, .8], STEEL, PALE, 74, 640, 2, .8, [0, 0, 1, .6], [0, 0, 1, .6], {}],
    ["maker", 270, "cooling", "a few hours", "#1e1328", "#573050", [.46, .02, .6, .8], STEEL, { cold: [1, .62, .36], hot: [1, .93, .80], add: 1 }, 86, 700, 20, 0, [.46, .02, .98, .34], [0, .52, .55, .3], {}],
    ["dawn", 14, "morning air", "tonight", "#1c1626", "#1c1626", [0, 0, .7, .1], LIGHT, FIRE, 100, 700, 1, .8, [0, -.40, .50, .30], [0, -.40, .45, .30], { sky: 1, slow: 3.2 }],
  ].map(([id, temp, heat, span, edge, core, glow, ink, part, wd, wg, mode, q, oL, oP, x]) => ({ id, temp, heat, span, edgeHex: edge, coreHex: core, edge: hex(edge), core: hex(core), glow, ink, part, wd, wg, mode, q, oL, oP, x }));

  // Layers: rise (climbing chord), tick (accelerating pulse), fire, air (drone), warm (major chord)
  const SOUND = {
    title: { air: .5 }, fire: { fire: 1, air: .25 }, gears: { air: .55, fire: .2 }, good: { air: .6, rise: .15, speed: .012 }, fuses: { fire: .55, air: .4, rise: .24, tick: .3, tempo: 1, speed: .016 }, horizon: { rise: .4, tick: .45, air: .4, tempo: 1.1, speed: .024 },
    loop: { rise: .48, tick: .5, air: .4, fire: .2, tempo: 1.2, speed: .03 }, maths: { rise: .45, air: .5, speed: .03 }, pile: { rise: .6, tick: .7, fire: .4, air: .4, tempo: 1.4, speed: .042 }, brakes: { rise: .25, air: .9, speed: .006 }, copies: { rise: .8, tick: .95, air: .3, tempo: 1.9, speed: .06 }, when: { rise: .7, tick: .7, air: .3, tempo: 1.7, speed: .055 },
    decade: { rise: .8, tick: .85, air: .3, tempo: 2, speed: .07 }, body: { rise: .25, warm: .45, speed: .03 }, tuesday: { warm: .5 }, sun: { rise: 1, tick: 1, tempo: 2.3, speed: .1 }, quench: {}, ways: { air: .45 }, temper: { air: .45, warm: .22 }, score: { air: .5 }, maker: { warm: .36, air: .25 }, dawn: { warm: .8, fire: .55 },
  };

  const slides = $$("#deck .s"), N = slides.length;
  if (N !== T.length) console.warn("White Heat: slides and heat scale disagree", N, T.length);
  const steps = slides.map(s => Math.max(0, ...$$("[data-step],[data-only]", s).map(e => +(e.dataset.step ?? e.dataset.only))));
  let cur = -1, step = 0, busy = false, forge = null, front = null, score = null;

  // ---------- headlines: as large as the column allows ----------
  const ruler = document.createElement("span"); ruler.setAttribute("aria-hidden", "true"); ruler.style.cssText = 'position:fixed;left:0;top:0;visibility:hidden;white-space:nowrap;font-family:"Flex","Arial Narrow",sans-serif;font-size:100px;letter-spacing:-.012em;pointer-events:none'; document.body.append(ruler);
  const measure = (t, th) => { ruler.style.fontStretch = th.wd + "%"; ruler.style.fontWeight = th.wg; ruler.textContent = t; return ruler.getBoundingClientRect().width / 100; };
  function fit() {
    slides.forEach((s, i) => {
      const h = $("h2", s); if (!h) return; const th = T[i], P = portrait(), box = h.parentElement, cs = getComputedStyle(box), W = box.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight); let size;
      const inCol = box !== s, n = $$(".l", h).length;
      if (!P) { const wide = Math.max(...$$(".l", h).map(l => measure(l.textContent, th))); size = Math.min(W * (inCol ? 1 : .985) / wide, innerHeight * (inCol ? (n > 2 ? .48 : .36) : n > 1 ? .26 : s.id === "score" ? .11 : .15) / n, innerHeight * .19); }
      else {
        const words = h.textContent.trim().split(/\s+/), w = words.map(x => measure(x, th)), sp = measure("a a", th) - 2 * measure("a", th), H = innerHeight * (({ fire: .26, loop: .13, pile: .10, body: .15 })[s.id] || .17); size = Math.min(W / Math.max(...w), innerWidth * .17);
        for (; size > 20; size *= .96) { let lines = 1, x = 0; for (const k of w) { if (x && (x + sp + k) * size > W) { lines++; x = k; } else x += (x ? sp : 0) + k; } if (lines * size * .98 <= H) break; }
      }
      h.style.fontSize = size.toFixed(1) + "px";
      for (let k = 0; k < 9 && s.scrollHeight > s.clientHeight + 1; k++) { size *= .93; h.style.fontSize = size.toFixed(1) + "px"; }
    });
  }

  // ---------- build the furniture ----------
  slides.forEach((s, i) => {
    const t = T[i]; for (const k in t.ink) s.style.setProperty("--" + k, t.ink[k]); s.style.setProperty("--bg", t.edgeHex); s.style.setProperty("--wdth", t.wd + "%"); s.style.setProperty("--wght", t.wg);
    $$("h2 .l", s).forEach((l, k) => l.style.setProperty("--i", k)); s.inert = true; s.tabIndex = -1; s.setAttribute("aria-roledescription", "slide"); if (!s.hasAttribute("aria-label")) s.setAttribute("aria-label", `Slide ${i + 1} of ${N}`);
  });
  const name = (i) => { const h = $("h2", slides[i]); return h ? h.textContent.replace(/\s+/g, " ").trim() : { title: "White Heat", good: "The last invention", quench: "The rest of the sentence" }[slides[i].id]; };
  const RODC = T.map(t => t.x.temper ? "#7a4a78" : t.id === "score" ? "#3f6da3" : t.id === "maker" ? "#a0647f" : t.id === "dawn" ? "#f2b27c" : t.id === "quench" || t.id === "ways" ? "#55636f" : t.id === "title" ? "#5a626a" : t.coreHex);
  $("#rod").append(...T.map((t, i) => { const b = document.createElement("button"); b.type = "button"; b.title = name(i); b.setAttribute("aria-label", `${i + 1}. ${name(i)}`); b.innerHTML = `<i style="--c:${RODC[i]}"></i>`; b.addEventListener("click", () => go(i)); return b; }));
  const rod = $$("#rod button");
  $("#map-in").append(...T.map((t, i) => { const li = document.createElement("li"), b = document.createElement("button"); b.type = "button"; b.className = "tile"; const st = { "--a": t.x.sky ? "#5c6f96" : t.edgeHex, "--b": t.x.sky ? "#f6b27e" : t.x.temper ? "#7a4a48" : t.coreHex, "--gx": (t.glow[0] * 50 + 50) + "%", "--gy": t.x.sky ? "110%" : (50 - t.glow[1] * 50) + "%", "--i": t.ink.ink, "--w": t.wg, "--s": t.wd + "%" }; for (const k in st) b.style.setProperty(k, st[k]); const h = document.createElement("b"), s = document.createElement("span"); h.textContent = name(i); s.textContent = `${i + 1} · ${t.temp} °C, ${t.heat}`; b.append(h, s); b.addEventListener("click", () => { map(false); go(i); }); li.append(b); return li; }));

  // ---------- renderer ----------
  try { forge = new window.WHForge.Forge($("#metal"), { calm, level: innerWidth < 700 ? 1 : 0, count: 65536, t0: 20 + Math.random() * 60 }); front = new window.WHForge.Front($("#front")); }
  catch (e) { console.warn("White Heat: no WebGL2, using flat colour.", e.message); forge = null; $("#metal").style.display = "none"; document.body.classList.add("nogl"); }
  const off = (t) => portrait() ? t.oP : t.oL;
  const snap = (t) => ({ edge: [...t.edge], core: [...t.core], glow: portrait() ? [t.glow[0] * .3, Math.abs(t.oP[1]) > .3 && !t.x.sky ? .5 : t.glow[1], t.glow[2] * .8, t.glow[3]] : [...t.glow], scale: t.x.scale || 0, shim: calm ? 0 : t.x.shim || 0, sky: t.x.sky || 0, temper: t.x.temper || 0, cold: t.part.cold, hot: t.part.hot, add: t.part.add, vig: t.part.add ? .55 : .12 });
  const S = { ...snap(T[0]), mix: 1, a: { mode: 0, q: 1, o: [0, 0, 1, 1] }, b: { mode: 0, q: 1, o: [0, 0, 1, 1] }, focus: [0, 0] };
  let from = snap(T[0]), to = snap(T[0]), mt = 1, md = 1, arrived = 0; const mixA = (a, b, t) => a.map((v, i) => lerp(v, b[i], t));

  function heatTo(i, dur) {
    from = {}; for (const k in to) from[k] = Array.isArray(S[k]) ? [...S[k]] : S[k]; to = snap(T[i]); S.a = { mode: S.b.mode, q: S.b.q, o: [...S.b.o] }; S.b = { mode: T[i].mode, q: T[i].q, o: [...off(T[i])] }; mt = 0; md = dur; if (dur <= 0) { mt = 1; applyMix(1); }
    if (!forge) document.body.style.background = T[i].x.sky ? "linear-gradient(#52709c,#f0a873)" : `radial-gradient(circle at ${T[i].glow[0] * 50 + 50}% ${50 - T[i].glow[1] * 50}%,${T[i].coreHex},${T[i].edgeHex} 75%)`;
  }
  function applyMix(k) { for (const n in to) S[n] = Array.isArray(to[n]) ? mixA(from[n], to[n], k) : lerp(from[n], to[n], k); S.mix = k; }

  // ---------- HUD ----------
  let tShown = 20, tGoal = 20, tText = "";
  function hud(i) {
    const t = T[i]; for (const k in t.ink) root.style.setProperty("--" + k, t.ink[k]); root.style.setProperty("--bg", t.edgeHex); $('meta[name="theme-color"]').content = t.edgeHex; tGoal = t.temp; if (calm) tShown = tGoal;
    $("#heat").textContent = t.heat; $("#span").textContent = !t.span ? "" : /^to /.test(t.span) ? "this slide runs " + t.span : "this slide covers " + t.span; $("#span").innerHTML = $("#span").textContent.replace(/^this slide /, "<i>this slide </i>");
    rod.forEach((b, k) => { b.classList.toggle("cold", k > i); if (k === i) b.setAttribute("aria-current", "true"); else b.removeAttribute("aria-current"); }); $("#b-prev").disabled = i === 0 && step === 0; $("#b-next").disabled = i === N - 1 && step === steps[i];
  }
  function notes(i) { const n = $(".notes", slides[i]); $("#notes-in").innerHTML = n ? n.innerHTML : "<p>No notes for this slide.</p>"; $$("#notes-in a").forEach(a => { a.target = "_blank"; a.rel = "noopener"; }); $("#notes").scrollTop = 0; }

  function show(i, st) {
    const s = slides[i]; for (const e of $$("[data-step]", s)) { const on = +e.dataset.step <= st; e.classList.toggle("shown", on); e.inert = !on; } for (const e of $$("[data-only]", s)) { const on = +e.dataset.only === st; e.classList.toggle("shown", on); e.setAttribute("aria-hidden", String(!on)); }
  }
  function swap(i, st) {
    const old = cur, o = slides[old], s = slides[i]; cur = i; step = st;
    if (o && o !== s) { o.classList.remove("on"); o.inert = true; if (!tr) { o.classList.add("out"); setTimeout(() => o.classList.remove("out"), 420); } }
    show(i, st); s.classList.remove("out"); s.inert = false; s.scrollTop = 0; s.classList.add("on"); stage.q = null; arrived = 0; const f = F[s.id]; if (f && f.enter) f.enter(st);
    hud(i); if (!$("#notes").hidden) notes(i); if (document.activeElement === document.body || (o && o.contains(document.activeElement))) s.focus({ preventScroll: true });
    try { history.replaceState(null, "", i === 0 ? location.pathname + location.search : "#" + s.id); } catch (e) { /* file: or sandboxed */ }
    document.title = i === 0 ? "White Heat: the intelligence explosion" : name(i) + " · White Heat"; if (score) score.set(SOUND[s.id] || {}, s.id === "quench" ? .08 : 1.4);
  }

  // ---------- moving ----------
  let tr = null; // transition in progress: {kind, t, d, color, rim, o, mid, fade}
  function go(i, st, opt = {}) {
    i = clamp(i, 0, N - 1); if (i === cur && st == null) return; if (i === cur) return setStep(st); if (tr && !tr.done) finish(); const fwd = i === cur + 1, t = T[i]; st = st == null ? 0 : clamp(st, 0, steps[i]);
    if (opt.instant || cur < 0) { swap(i, st); heatTo(i, 0); return; }
    if (score && cur >= 0) { if (t.id === "quench" && fwd) { score.set({}, .05); score.hiss(); } else score.strike(clamp((t.temp - 20) / 1460)); }
    const kind = fwd && front && !calm ? t.x.trans || "morph" : "morph";
    if (kind === "morph") { slides[i].style.setProperty("--in", calm ? "0ms" : "260ms"); swap(i, st); heatTo(i, calm ? .5 : t.x.slow || 1.7); return; }
    const o = t.x.from === "focus" ? [stage.focus[0] * .5 + .5, stage.focus[1] * .5 + .5] : portrait() ? [.5, .7] : t.x.from || [.5, .5];
    const c = kind === "burn" ? t.edge.map((v, k) => lerp(v, t.core[k], .25)) : kind === "flash" ? [1, .97, .88] : t.edge;
    tr = { kind, t: 0, d: kind === "quench" ? 1.7 : kind === "flash" ? .16 : 1.05, color: c, rim: kind === "quench" ? [.8, .86, .9] : [1, .55, .12], o, i, st, done: false, fade: kind === "quench" ? .9 : kind === "flash" ? 1.1 : .55 }; $("#front").style.visibility = "visible"; $("#front").style.opacity = 1; slides[i].style.setProperty("--in", kind === "quench" ? "700ms" : "60ms");
  }
  function finish() { if (!tr || tr.done) return; tr.done = true; tr.t = 0; swap(tr.i, tr.st); heatTo(tr.i, 0); S.a.mode = S.b.mode; }
  function runFront(dt, now) {
    if (!tr) return; tr.t += dt; const K = { burn: 0, quench: 1, flash: 2 }[tr.kind];
    if (!tr.done) { const p = clamp(tr.t / tr.d); front.draw(K, tr.kind === "burn" ? p * p * .55 + p * .45 : p, tr.color, tr.rim, tr.o, now); if (p >= 1) finish(); }
    else { const p = clamp(tr.t / tr.fade); $("#front").style.opacity = Math.pow(1 - p, tr.kind === "flash" ? 2.2 : 1.2); if (p >= 1) { $("#front").style.visibility = "hidden"; front.draw(0, 0); tr = null; } }
  }
  function setStep(st) { st = clamp(st, 0, steps[cur]); if (st === step) return; const up = st > step; step = st; show(cur, st); const f = F[slides[cur].id]; if (f && f.step) f.step(st); if (up && score) score.ting(score.ctx.currentTime + .01, 620 + T[cur].temp * .3, .12, .5, score.out); hud(cur); if (up) { const s = slides[cur]; if (s.scrollHeight > s.clientHeight + 4) s.scrollTo({ top: s.scrollHeight, behavior: calm ? "auto" : "smooth" }); } }
  function next() { if (tr && !tr.done) return finish(); if (step < steps[cur]) setStep(step + 1); else if (cur < N - 1) go(cur + 1, 0); }
  function prev() { if (tr && !tr.done) return finish(); if (step > 0) setStep(step - 1); else if (cur > 0) go(cur - 1, steps[cur - 1]); }

  // ---------- panels, sound, full screen ----------
  function panel(on) { const n = $("#notes"); n.hidden = !on; $("#b-notes").setAttribute("aria-expanded", String(on)); if (on) { notes(cur); $("#n-close").focus({ preventScroll: true }); } else if (document.activeElement === document.body) slides[cur].focus({ preventScroll: true }); }
  function map(on) { $("#map").hidden = !on; $("#b-map").setAttribute("aria-expanded", String(on)); $("#deck").inert = on; $("#hud").inert = on; if (on) { const t = $$("#map .tile")[cur]; t.focus(); t.scrollIntoView({ block: "center" }); } else slides[cur].focus({ preventScroll: true }); }
  function sound(on) { if (on && !score) { try { score = new window.WHScore(); } catch (e) { return; } } if (!score) return; score.enable(on); if (on) score.set(SOUND[slides[cur].id] || {}); $("#b-sound").setAttribute("aria-pressed", String(on)); }
  const full = () => { if (document.fullscreenElement) document.exitFullscreen(); else if (root.requestFullscreen) root.requestFullscreen().catch(() => {}); };
  let auto = null; function autoplay() { if (auto) { clearInterval(auto.id); auto = null; return; } auto = { t: 0, id: setInterval(() => { if (document.hidden || !$("#map").hidden) return; auto.t++; const w = slides[cur].innerText.split(/\s+/).length / Math.max(1, steps[cur] + 1); if (auto.t > 5 + w / 3) { auto.t = 0; if (cur === N - 1 && step === steps[cur]) go(0, 0); else next(); } }, 1000) }; }

  $("#b-prev").onclick = prev; $("#b-next").onclick = next; $("#b-notes").onclick = () => panel($("#notes").hidden); $("#n-close").onclick = () => panel(false); $("#b-map").onclick = () => map(true); $("#m-close").onclick = () => map(false); $("#b-sound").onclick = () => sound(!(score && score.on)); $("#b-full").onclick = full; if (!root.requestFullscreen) $("#b-full").hidden = true;
  $$("[data-start]").forEach(b => b.addEventListener("click", () => { if (b.dataset.start === "sound") { sound(true); setTimeout(next, 60); } else next(); })); $$("[data-go]").forEach(b => b.addEventListener("click", () => go(+b.dataset.go, 0))); $$('[data-open="map"]').forEach(b => b.addEventListener("click", () => map(true)));

  addEventListener("keydown", (e) => {
    if (e.ctrlKey || e.metaKey || e.altKey) return; const k = e.key, tg = e.target, range = tg.matches && tg.matches("input"), btn = tg.closest && tg.closest("button,a,summary"); if (k === "Escape") { if (!$("#map").hidden) map(false); else if (!$("#notes").hidden) panel(false); return; } if (!$("#map").hidden) { if (k === "o" || k === "O") map(false); return; }
    if (range && /^(Arrow|Home|End|Page)/.test(k)) return; if (btn && (k === " " || k === "Enter")) return; let hit = true;
    if (k === "ArrowRight" || k === "ArrowDown" || k === "PageDown" || (k === " " && !e.shiftKey) || k === "Enter") next(); else if (k === "ArrowLeft" || k === "ArrowUp" || k === "PageUp" || (k === " " && e.shiftKey) || k === "Backspace") prev(); else if (k === "Home") go(0, 0); else if (k === "End") go(N - 1, 0);
    else { const l = k.toLowerCase(); if (l === "n") panel($("#notes").hidden); else if (l === "o") map(true); else if (l === "f") full(); else if (l === "m" || l === "s") sound(!(score && score.on)); else if (l === "a") autoplay(); else hit = false; } if (hit) { e.preventDefault(); if (auto) auto.t = 0; }
  });
  const busyWith = (t) => t.closest("button,a,input,label,summary,select,.hit,#notes,#map,#hud");
  let wheelAt = 0, wheelSum = 0;
  addEventListener("wheel", (e) => { if (e.ctrlKey || !$("#map").hidden || e.target.closest("#notes")) return; const s = slides[cur], can = s.scrollHeight > s.clientHeight + 4; if (can && ((e.deltaY > 0 && s.scrollTop + s.clientHeight < s.scrollHeight - 3) || (e.deltaY < 0 && s.scrollTop > 3))) { wheelAt = e.timeStamp; return; } const quiet = e.timeStamp - wheelAt; if (quiet > 260) wheelSum = 0; if (wheelSum === Infinity) { wheelAt = e.timeStamp; return; } wheelSum += Math.abs(e.deltaY) > Math.abs(e.deltaX) ? e.deltaY : e.deltaX; wheelAt = e.timeStamp; if (Math.abs(wheelSum) > 45) { const d = wheelSum; wheelSum = Infinity; d > 0 ? next() : prev(); } }, { passive: true });
  let down = null; const deck = $("#deck");
  deck.addEventListener("pointerdown", (e) => { down = busyWith(e.target) || e.button ? null : { x: e.clientX, y: e.clientY, t: e.timeStamp, s: slides[cur].scrollTop }; });
  deck.addEventListener("pointerup", (e) => { if (!down) return; const dx = e.clientX - down.x, dy = e.clientY - down.y, d = down; down = null; if (e.pointerType !== "mouse" && Math.abs(dx) > 48 && Math.abs(dx) > Math.abs(dy) * 1.4) { dx < 0 ? next() : prev(); return; } if (Math.hypot(dx, dy) < 9 && e.timeStamp - d.t < 500 && !String(getSelection()) && Math.abs(slides[cur].scrollTop - d.s) < 4) { if (!$("#notes").hidden && e.pointerType !== "mouse") return panel(false); e.clientX < innerWidth * .22 ? prev() : next(); } });
  deck.addEventListener("pointercancel", () => down = null);
  deck.addEventListener("touchmove", (e) => { const s = slides[cur]; if (e.cancelable && !e.target.closest("input") && s.scrollHeight <= s.clientHeight + 2) e.preventDefault(); }, { passive: false });
  let idle; const wake = () => { $("#hud").classList.remove("idle"); clearTimeout(idle); if (matchMedia("(hover:hover)").matches) idle = setTimeout(() => { if (cur > 0 && !$("#hud").contains(document.activeElement)) $("#hud").classList.add("idle"); }, 3200); };
  addEventListener("pointermove", wake); addEventListener("keydown", (e) => { if (e.key === "Tab") wake(); }); $("#hud").addEventListener("focusin", wake);
  addEventListener("hashchange", () => { const i = slides.findIndex(s => "#" + s.id === location.hash); if (i >= 0) go(i); });
  document.addEventListener("visibilitychange", () => { if (score && score.on) document.hidden ? score.ctx.suspend() : score.ctx.resume(); });

  // ---------- layout ----------
  function layout() { if (forge) forge.resize(); fit(); if (F.title.fit) F.title.fit(); const f = F[slides[Math.max(0, cur)].id]; if (cur >= 0) { if (f && f.layout) f.layout(); to = snap(T[cur]); S.b.o = [...off(T[cur])]; if (mt >= 1) { from = to; applyMix(1); } } }
  let rs; addEventListener("resize", () => { clearTimeout(rs); rs = setTimeout(layout, 90); });

  // ---------- frame loop ----------
  let last = 0; const smooth = (t) => t * t * (3 - 2 * t);
  function frame(ms) {
    requestAnimationFrame(frame); const now = ms / 1000, raw = last ? now - last : .016; if (calm && last && raw < .045) return; last = now; const dt = Math.min(raw, .1); arrived += dt;
    if (mt < 1) { mt = Math.min(1, mt + dt / md); applyMix(smooth(mt)); }
    const s = slides[cur], f = F[s.id]; if (!(tr && !tr.done) && f && f.frame) f.frame(dt, now); if (stage.q != null) S.b.q = stage.q; S.focus = stage.focus;
    if (s.id === "dawn") S.glow[3] = lerp(from.sky > .5 ? .1 : S.glow[3], calm ? .45 : .08 + .54 * smooth(clamp(arrived / 50)), 1);
    if (s.id === "title") { const h = stage.titleHeat || 0; S.glow = [0, .15, .9, .7 + .3 * h]; S.core = mixA(T[0].core, [.20, .075, .03], h); }
    if (forge) { forge.frame(raw, S); runFront(dt, now); }
    if (tShown !== tGoal) { tShown += (tGoal - tShown) * Math.min(1, dt * (tGoal < tShown ? 3.4 : 2.4)); if (Math.abs(tShown - tGoal) < .6) tShown = tGoal; } const tx = Math.round(tShown) + " °C"; if (tx !== tText) $("#temp").textContent = tText = tx;
    if (score) score.tick();
  }

  // ---------- go ----------
  for (const k in F) if (F[k].init) F[k].init();
  const start = () => { const i = slides.findIndex(s => "#" + s.id === location.hash); go(Math.max(0, i), 0, { instant: true }); layout(); wake(); requestAnimationFrame(frame); };
  const fonts = document.fonts ? Promise.race([Promise.all([document.fonts.load('700 40px "Flex"'), document.fonts.load('16px "Literata"'), document.fonts.load('italic 16px "Literata"')]), new Promise(r => setTimeout(r, 2500))]) : Promise.resolve();
  fonts.catch(() => {}).then(start); if (document.fonts) document.fonts.ready.then(() => { if (cur >= 0) layout(); });
  window.__deck = { go, next, prev, T, S, steps, stage, get cur() { return cur; }, get step() { return step; }, get forge() { return forge; }, get score() { return score; }, sound };
})();
