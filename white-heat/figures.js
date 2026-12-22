// ============================================================
// White Heat — the figures. One object per slide that needs one:
//   init()  once      enter(step)  on arrival     step(n)  on each build
//   frame(dt, t)      every frame while on screen; may set stage.q / stage.focus
// `stage` is the bridge to the renderer: q drives the spark formation,
// focus is a point in clip space.
// ============================================================
(function () {
  "use strict";
  const M = window.WHModel, $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const lerp = (a, b, t) => a + (b - a) * t, clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), ease = (t) => t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
  const portrait = () => innerWidth <= innerHeight;
  const NS = "http://www.w3.org/2000/svg";
  const el = (n, a, p, txt) => { const e = document.createElementNS(NS, n); for (const k in a) e.setAttribute(k, a[k]); if (txt != null) e.textContent = txt; if (p) p.appendChild(e); return e; };
  const stage = { q: null, focus: [0, 0], calm: matchMedia("(prefers-reduced-motion:reduce)").matches };
  const F = {};

  // ---- colour of glowing iron, for the title letters
  const STOPS = [[0, 59, 65, 71], [.16, 74, 26, 18], [.34, 150, 24, 8], [.52, 232, 74, 12], [.70, 255, 150, 46], [.86, 255, 216, 130], [1, 255, 249, 228]];
  function glow(h) { h = clamp(h); let i = 0; while (i < STOPS.length - 2 && h > STOPS[i + 1][0]) i++; const a = STOPS[i], b = STOPS[i + 1], t = clamp((h - a[0]) / (b[0] - a[0])); return [1, 2, 3].map(k => Math.round(lerp(a[k], b[k], t))); }

  F.title = {
    init() { this.word = $(".forge-word"); this.l = $$(".forge-word i"); this.t = 0; this.heat = 0; },
    enter() { this.t = 0; this.fit(); },
    // Set the size from the fully expanded word, so it never has to shrink.
    fit() {
      const w = this.word, box = w.parentElement, cs = getComputedStyle(box), width = box.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight);
      w.style.fontSize = "100px"; const ws = $$(".w", w); for (const i of this.l) { i.style.fontStretch = "151%"; i.style.fontWeight = 1000; }
      // Each word is sized to fill the measure at full heat, so the two lines end together.
      const need = ws.map(x => { x.style.cssText = "display:inline-block;font-size:100px"; const r = x.getBoundingClientRect().width; x.style.cssText = ""; return r; }), room = innerHeight * (portrait() ? .34 : .64), ink = [[-.02, .05], [.06, .06]], sz = need.map((n, i) => width / (n / 100 - ink[i][1] + (i ? 0 : .02))), k = Math.min(1, room / (.80 * (sz[0] + sz[1]) + .1 * sz[1]));
      ws.forEach((x, i) => { x.style.fontSize = (sz[i] * k).toFixed(1) + "px"; x.style.marginLeft = -ink[i][0] + "em"; this["ls" + i] = 0; }); w.style.fontSize = "";
    },
    frame(dt, t) {
      this.t += dt; const n = this.l.length; let sum = 0;
      this.l.forEach((e, i) => {
        const k = i < 5 ? i : i - 5, len = i < 5 ? 4 : 3, row = i < 5 ? 0 : 1; const d = stage.calm ? 0 : .5 + k / len * 1.5 + row * .35;
        const h = stage.calm ? 1 : clamp((this.t - d) / 2.5), g = 1 - Math.pow(1 - h, 2.2), wob = h >= 1 ? .035 * Math.sin(t * 1.1 + i * 1.7) : 0;
        const c = glow(g * .95 + wob), s = 25 + 126 * g; sum += g; e.style.fontStretch = s.toFixed(1) + "%"; e.style.fontWeight = Math.round(300 + 700 * g); e.style.color = `rgb(${c})`;
        
        const a = clamp(g * 1.25 - .3); e.style.textShadow = `0 0 ${(.10 + .10 * a).toFixed(3)}em rgba(255,140,40,${(a * .55).toFixed(2)}),0 0 .5em rgba(255,80,10,${(a * .42).toFixed(2)})`;
      });
      this.heat = sum / n; stage.q = .15 + 1.1 * this.heat; stage.titleHeat = this.heat;
    },
  };

  F.gears = {
    init() { this.rows = $$("#lamps li").map(li => ({ li, lamp: $(".lamp", li), nx: $(".nx", li), T: +li.dataset.lamp / 15 })); },
    enter() { this.t = 0; },
    frame(dt) {
      this.t += dt; for (const r of this.rows) {
        let v; if (r.T < .02) v = 1; else { const p = (this.t % r.T); const n = Math.floor(this.t / r.T); v = (n > 0 || r.T === 1) ? Math.exp(-p * 3.6) : 0; }
        r.lamp.style.opacity = (.13 + .87 * v).toFixed(3); r.lamp.style.setProperty("--g", v.toFixed(3));
        if (r.T > 1) { const left = Math.ceil(r.T - (this.t % r.T)); const h = Math.floor(left / 3600), m = Math.floor(left / 60) % 60, s = left % 60; const tx = "next blink in " + (h ? `${h} h ${m} min ${String(s).padStart(2, "0")} s` : `${left} s`); if (r.tx !== tx) r.nx.textContent = r.tx = tx; }
      }
    },
  };

  F.fuses = { enter(s) { this.v = s ? .8 : 0; this.s = s; }, step(s) { this.s = s; }, frame(dt) { this.v = Math.min(1.36, this.v + dt * (this.s ? .16 : .026) * (this.v > .62 && !this.s ? .15 : 1)); stage.q = .06 + this.v; } };

  // ---- the horizon chart: one set of numbers, two rulers
  F.horizon = {
    init() { this.svg = $("#hz svg"); this.tip = $("#hz .tip"); this.k = 0; this.x = 0; this.draw = 0; this.table(); },
    table() { $("#hztable").innerHTML = "<table><thead><tr><th>Model</th><th>Released</th><th>50% horizon</th><th>80% interval</th></tr></thead><tbody>" + M.HORIZON.map(d => `<tr><td>${d.name}</td><td>${d.date}</td><td>${M.human(d.min)}</td><td>${M.human(d.lo)} – ${M.human(d.hi)}</td></tr>`).join("") + "</tbody></table>"; },
    enter(s) { this.k = s > 0 ? 1 : 0; this.x = s > 1 ? 1 : 0; this.draw = stage.calm ? 1 : 0; this.s = s; this.layout(); },
    step(s) { this.s = s; if (stage.calm) { this.k = s > 0 ? 1 : 0; this.x = s > 1 ? 1 : 0; this.paint(); } },
    layout() {
      const b = this.svg.parentElement.getBoundingClientRect(); this.W = b.width; this.H = b.height; const P = portrait(); this.fs = Math.max(13, Math.min(18, innerWidth * .0115)); this.m = { l: P ? 58 : 128, r: P ? 14 : 150, t: 18, b: 34 };
      const s = this.svg; s.innerHTML = ""; s.setAttribute("viewBox", `0 0 ${this.W} ${this.H}`); this.g = {};
      this.ticksY = [[5, "5 minutes"], [60, "1 hour"], [480, P ? "8 h" : "8 h, a day’s work"], [2400, P ? "40 h" : "40 h, a week"], [12000, P ? "200 h" : "200 h, five weeks"]]; if (P) { this.ticksY[0][1] = "5 min"; this.ticksY[1][1] = "1 h"; }
      this.yg = this.ticksY.map(([v, l]) => ({ v, ln: el("line", { class: "grid", x1: this.m.l, x2: this.W - this.m.r }, s), tx: el("text", { class: "mute", "font-size": this.fs, x: this.m.l - 12, "text-anchor": "end" }, s, l) }));
      this.xg = [[2024.5, "mid-2024"], [2025, "2025"], [2025.5, P ? "" : "mid-2025"], [2026, "2026"], [2026.5, P ? "" : "mid-2026"], [2027, "2027"], [2027.5, P ? "" : "mid-2027"]].map(([v, l]) => ({ v, tx: el("text", { class: "mute", "font-size": this.fs, y: this.H - 8, "text-anchor": "middle" }, s, l) }));
      this.clip = "hzclip"; const d = el("defs", {}, s), c = el("clipPath", { id: this.clip }, d); this.cr = el("rect", { x: 0, y: -4 }, c);
      const g = el("g", { "clip-path": `url(#${this.clip})` }, s); this.ex = el("path", { class: "ex" }, g); this.tr = el("path", { class: "tr" }, g);
      this.pts = M.HORIZON.map(p => ({ p, ci: el("line", { class: "ci" }, g), c: el("circle", { class: "pt" + (p.front ? "" : " no"), r: p.front ? 5.5 : 4.5 }, g), hit: el("circle", { class: "hit", r: 16 }, s) }));
      this.labs = [["GPT-4o", "7 min", 1], ["GPT-5", "3 h", 0], ["GPT-6 Astra", "40 h", 0]].map(([n, v, below]) => { const g2 = el("g", {}, s); el("text", { class: "big", "font-size": this.fs * (v === "3 h" ? 1.3 : 1.9) }, g2, v); el("text", { "font-size": this.fs, y: this.fs * 1.25 }, g2, n); return { p: M.HORIZON.find(d2 => d2.name === n), g: g2, below, small: v === "3 h" }; });
      this.end = el("g", { opacity: 0 }, s); el("circle", { r: 6, fill: "none", stroke: "currentColor", "stroke-width": 2 }, this.end); el("text", { class: "big", "font-size": this.fs * 1.9, "text-anchor": "end", x: -44, y: -this.fs * .7 }, this.end, "200 h"); el("text", { "font-size": this.fs, "text-anchor": "end", x: -44, y: this.fs * .6 }, this.end, "July 2027, if it holds");
      for (const q of this.pts) { const show = () => { this.tip.hidden = false; this.tip.innerHTML = `<b>${q.p.name}</b><br>${M.human(q.p.min)}, 80% interval ${M.human(q.p.lo)} to ${M.human(q.p.hi)}<br>Released ${q.p.date}`; const x = this.X(q.p.t); this.tip.style.left = clamp(x, 130, this.W - 130) + "px"; this.tip.style.top = Math.max(70, this.Y(q.p.min)) + "px"; }; q.hit.addEventListener("pointerenter", show); q.hit.addEventListener("pointerdown", show); q.hit.addEventListener("pointerleave", () => this.tip.hidden = true); }
      this.paint();
    },
    X(t) { const a = 2024.25, b = lerp(2026.95, 2027.68, ease(this.x)); return lerp(this.m.l, this.W - this.m.r, (t - a) / (b - a)); },
    Y(v) {
      const k = ease(this.k), top = lerp(4200, 13200, ease(this.x)); const lg = (Math.log(v) - Math.log(1.5)) / (Math.log(lerp(12600, 13200, this.x)) - Math.log(1.5)); const li = v / top; return lerp(this.H - this.m.b, this.m.t, lerp(lg, li, k));
    },
    paint() {
      const { W, H, m } = this, k = ease(this.k); this.cr.setAttribute("width", W); this.cr.setAttribute("height", H - m.b + 6);
      let lastY = 1e9; for (const g of this.yg) { const y = this.Y(g.v), on = y > m.t - 8 && lastY - y > this.fs * 1.15; g.ln.setAttribute("y1", y); g.ln.setAttribute("y2", y); g.tx.setAttribute("y", y + this.fs * .35); g.ln.style.opacity = y > m.t - 8 ? 1 : 0; g.tx.style.opacity = on ? 1 : 0; if (on) lastY = y; }
      for (const g of this.xg) { const x = this.X(g.v); g.tx.setAttribute("x", x); g.tx.style.opacity = x > m.l - 4 && x < W - m.r + 30 ? 1 : 0; }
      const a = M.TREND.from, b = lerp(a, M.TREND.to, ease(clamp(this.draw))); let d = ""; for (let i = 0; i <= 90; i++) { const t = lerp(a, b, i / 90); d += (i ? "L" : "M") + this.X(t).toFixed(1) + " " + this.Y(M.trendAt(t)).toFixed(1); } this.tr.setAttribute("d", d);
      const ex = ease(this.x), e1 = 2027.545, e2 = lerp(M.TREND.to, e1, ex); d = ""; for (let i = 0; i <= 60; i++) { const t = lerp(M.TREND.to, e2, i / 60); d += (i ? "L" : "M") + this.X(t).toFixed(1) + " " + this.Y(M.trendAt(t)).toFixed(1); } this.ex.setAttribute("d", d); this.ex.style.opacity = ex;
      for (const q of this.pts) { const x = this.X(q.p.t), y = this.Y(q.p.min), v = clamp((b - q.p.t) * 14 + 1); for (const c of [q.c, q.hit]) { c.setAttribute("cx", x); c.setAttribute("cy", y); } q.c.style.opacity = v; q.ci.style.opacity = v * .5; q.ci.setAttribute("x1", x); q.ci.setAttribute("x2", x); q.ci.setAttribute("y1", this.Y(q.p.lo)); q.ci.setAttribute("y2", Math.max(-10, this.Y(q.p.hi))); }
      for (const l of this.labs) { const x = this.X(l.p.t), y = this.Y(l.p.min), last = l.p.name === "GPT-6 Astra"; l.g.style.opacity = clamp((b - l.p.t) * 10 + 1) * (l.small ? 1 - k : 1); if (last) { const P = portrait(); l.g.setAttribute("transform", P ? `translate(${x - 92} ${y + (this.k > .5 ? -4 : 26)})` : `translate(${x + 44} ${y - this.fs * .1})`); } else l.g.setAttribute("transform", l.below ? `translate(${x + 14} ${y + (k > .5 ? -this.fs * 2.4 : this.fs * 1.3)})` : `translate(${x + 14} ${y + this.fs * 1.6})`); }
      this.end.style.opacity = clamp(ex * 4 - 3); this.end.setAttribute("transform", `translate(${this.X(e1)} ${this.Y(12000)})`); this.end.style.color = "var(--ink)";
      const hx = this.x > .02 ? this.X(e2) : this.X(b), hy = this.x > .02 ? this.Y(M.trendAt(e2)) : this.Y(M.trendAt(b)), r = this.svg.getBoundingClientRect(); stage.focus = [((r.left + hx) / innerWidth) * 2 - 1, 1 - ((r.top + hy) / innerHeight) * 2];
    },
    frame(dt) {
      const k0 = this.k, x0 = this.x, d0 = this.draw; if (this.draw < 1) this.draw = Math.min(1, this.draw + dt / 3.2); const tk = this.s > 0 ? 1 : 0, tx = this.s > 1 ? 1 : 0; if (!stage.calm) { this.k += clamp(tk - this.k, -dt / 1.7, dt / 1.7); this.x += clamp(tx - this.x, -dt / 1.9, dt / 1.9); }
      if (k0 !== this.k || x0 !== this.x || d0 !== this.draw) this.paint();
    },
  };

  F.loop = { enter() { this.t = 0; }, frame(dt) { this.t += dt; stage.q = lerp(.25, .90, ease(clamp(this.t / 2.6))); } };
  F.maths = { init() { $$("#tablets li").forEach((l, i) => l.style.setProperty("--i", i)); } };

  F.pile = {
    init() {
      this.r = $("#i-r"); this.f = $("#i-f"); this.h = $("#i-h"); this.cv = $("#pilechart"); this.q = 0; this.tq = .4; for (const i of [this.r, this.f, this.h]) i.addEventListener("input", () => this.calc());
    },
    enter() { this.q = .02; this.calc(); }, layout() { this.calc(); },
    calc() {
      const r = Math.pow(10, +this.r.value), f = Math.pow(2, +this.f.value), H = +this.h.value; $("#o-r").textContent = r.toFixed(r < 1.95 ? 2 : 1).replace(/(\.\d)0$/, "$1"); $("#o-f").textContent = Math.round(f) + "×"; $("#o-h").textContent = H.toFixed(0);
      const p = M.pile(r, f, H, 2), y1 = M.pileFirstYear(r, f, H), v = M.verdict(y1); $("#pile-n").textContent = y1 < 10 ? y1.toFixed(1) : Math.round(y1); const e = $("#verdict"); e.textContent = v; e.style.setProperty("--vs", lerp(40, 151, clamp(y1 / 8)) + "%"); e.style.setProperty("--vw", Math.round(lerp(350, 1000, clamp(y1 / 8)))); this.tq = clamp(.05 + Math.pow(y1 / 14, .62), .05, 1.05);
      const c = this.cv, dpr = Math.min(2, devicePixelRatio || 1), w = c.clientWidth, h = c.clientHeight; if (!w) return; c.width = w * dpr; c.height = h * dpr; const g = c.getContext("2d"); g.scale(dpr, dpr); const ink = getComputedStyle($("#pile")).getPropertyValue("--ink").trim(); g.font = "500 13px Flex, sans-serif"; const L = 0, B = h - 20, mx = 16, X = (t) => L + (w - L) * t / 2, Y = (y) => B - (B - 8) * y / mx;
      g.strokeStyle = ink; g.globalAlpha = .45; g.lineWidth = 1; g.beginPath(); g.moveTo(L, B + .5); g.lineTo(w, B + .5); g.moveTo(X(1), B); g.lineTo(X(1), 6); g.stroke(); g.setLineDash([2, 5]); g.lineWidth = 2; g.beginPath(); g.moveTo(X(0), Y(0)); g.lineTo(X(2), Y(2)); g.stroke(); g.setLineDash([]); g.globalAlpha = 1; g.lineWidth = 3.5; g.lineJoin = "round"; g.beginPath(); p.forEach((q, i) => g[i ? "lineTo" : "moveTo"](X(q[0]), Y(q[1]))); g.stroke();
      g.fillStyle = ink; g.textAlign = "center"; g.fillText("1 year", X(1), h - 4); g.textAlign = "right"; g.fillText("2 years", w, h - 4); g.textAlign = "left"; g.fillText("AI takes over", 0, h - 4); g.globalAlpha = .8; g.textAlign = "right"; if (h > 70 && Y(p[p.length - 1][1]) < Y(4)) g.fillText("today’s pace", w, Y(2) - 7);
    },
    frame(dt, t) { this.q += (this.tq - this.q) * Math.min(1, dt * 2.2); stage.q = this.q * (1 + .03 * Math.sin(t * 5)); },
  };

  F.copies = {
    init() { this.n = $("#i-n"); this.s = $("#i-s"); this.o = $("#count"); this.total = 0; for (const i of [this.n, this.s]) i.addEventListener("input", () => this.calc()); this.calc(); },
    enter() { this.total = 0; this.calc(); },
    calc() {
      const n = Math.pow(10, +this.n.value), s = Math.pow(10, +this.s.value); this.rate = M.researchRate(n, s); const nice = (v) => v >= 1e6 ? (v / 1e6).toFixed(v < 9.95e6 ? 1 : 0).replace(/\.0$/, "") + " million" : Math.round(v / (v > 1e4 ? 1000 : 100)) * (v > 1e4 ? 1000 : 100) >= 1000 ? (Math.round(v / 1000) * 1000).toLocaleString("en-GB") : Math.round(v).toLocaleString("en-GB"); $("#o-n").textContent = nice(n); $("#o-s").textContent = Math.round(s) + "× human";
      const c = 40 / this.rate; const say = c < 1 ? `${(1 / c).toFixed(1 / c < 10 ? 1 : 0)} whole 40-year careers every second.` : c < 90 ? `One 40-year career every ${Math.round(c)} second${Math.round(c) === 1 ? "" : "s"}.` : c < 5400 ? `One 40-year career every ${Math.round(c / 60)} minutes.` : c < 172800 ? `One 40-year career every ${Math.round(c / 3600)} hours.` : `One 40-year career every ${Math.round(c / 86400).toLocaleString("en-GB")} days.`; $("#equiv").textContent = say; stage.q = clamp((Math.log10(n * s) - 3) / 7);
    },
    frame(dt) { this.total += this.rate * dt; const v = this.total; this.o.textContent = v < 100 ? v.toFixed(1) : Math.floor(v).toLocaleString("en-GB"); stage.q = clamp((Math.log10(this.rate * M.YEAR_S) - 3) / 7) * 2.4; },
  };

  F.when = {
    init() { this.svg = $("#wh svg"); },
    enter() { this.layout(); },
    layout() {
      const b = this.svg.parentElement.getBoundingClientRect(), W = this.W = b.width, H = this.H = b.height, P = portrait(), s = this.svg; s.innerHTML = ""; s.setAttribute("viewBox", `0 0 ${W} ${H}`); const fs = Math.max(13, Math.min(19, innerWidth * .0122)), L = P ? 6 : W * .33, R = W - (P ? 22 : 34), t0 = P ? 2026.6 : 2026.75, t1 = 2031.15, X = (t) => lerp(L, R, (t - t0) / (t1 - t0)), B = H - fs * 2.2, rows = M.FORECASTS, rh = (B - 4) / rows.length;
      for (let y = 2027; y <= 2031; y++) { el("line", { class: "grid", x1: X(y), x2: X(y), y1: 0, y2: B + 6 }, s); el("text", { "font-size": fs, "text-anchor": "middle", x: X(y), y: B + fs * 1.8 }, s, String(y)); }
      rows.forEach((r, i) => {
        const yc = 4 + rh * (i + .5), ly = P ? yc - fs * .5 : yc; if (P) { const t = el("text", { "font-size": fs, x: 0, y: ly - 3 }, s); el("tspan", { "font-weight": 750 }, t, r[1][0].toUpperCase() + r[1].slice(1)); el("tspan", { class: "mute", dx: 6 }, t, r[0]); } else { el("text", { "font-size": fs * 1.08, x: 0, y: ly - 2, "font-weight": 720 }, s, r[1][0].toUpperCase() + r[1].slice(1)); el("text", { class: "mute", "font-size": fs, x: 0, y: ly + fs * 1.15 }, s, r[0]); }
        const y = P ? yc + fs * .75 : yc; el("line", { x1: X(t0), x2: X(t1), y1: y, y2: y, class: "grid" }, s);
        if (r[3]) { const c = el("rect", { x: X(r[3]) - 8, y: y - 8, width: 16, height: 16, transform: `rotate(45 ${X(r[3])} ${y})`, fill: "var(--ink)" }, s); c.style.opacity = 0; c.style.transition = `opacity .5s ${.5 + i * .14}s`; requestAnimationFrame(() => requestAnimationFrame(() => c.style.opacity = 1)); el("text", { "font-size": fs, x: X(r[3]) + 18, y: y + fs * .36 - (P ? 0 : 0), "font-weight": 620 }, s, P ? r[5].split(" (")[0] : r[5]); }
        else for (const [t, p, l] of [[2028, .36, "36%"], [2031, .61, "61%"]]) { const w = X(t) - X(2027); el("rect", { x: X(2027), y: y - (t === 2028 ? 9 : 4), width: w, height: t === 2028 ? 18 : 8, fill: "var(--ink)", opacity: t === 2028 ? 1 : .42, rx: 2 }, s); el("text", { "font-size": fs, "font-weight": 620, x: X(t) + (t === 2028 ? 8 : -6), y: P ? y + 10 + fs : y - 11, "text-anchor": t === 2028 ? "start" : "end" }, s, t === 2028 ? "36% by the end of 2027" : P ? "61% by 2030" : "61% by the end of 2030"); if (t === 2028 && P) s.lastChild.textContent = "36% by 2027"; }
      });
      const r = s.getBoundingClientRect(); stage.focus = [((r.left + X(2027.55)) / innerWidth) * 2 - 1, 1 - ((r.top + 4 + rh * 1.5) / innerHeight) * 2];
    },
  };

  F.decade = {
    init() {
      const box = this.box = $("#century"), ax = document.createElement("div"); ax.className = "axis"; box.append(ax); this.ax = ax; this.ev = M.CENTURY.map(([n, y], i) => { const e = document.createElement("div"); e.className = "ev" + (i % 2 ? " dn" : ""); e.innerHTML = `<i></i><div><b>${n}</b><span></span></div>`; box.append(e); return { e, y, s: $("span", e), i }; });
    },
    enter(s) { this.k = s ? 1 : 0; this.mode = s ? 1 : 0; this.anim = null; this.layout(); this.label(this.mode); },
    step(s) { const m = s ? 1 : 0; if (m === this.mode && !this.anim) return; this.mode = m; if (stage.calm) { this.label(m); return; } this.anim = 0; this.box.classList.add("crush"); },
    label(m) { for (const v of this.ev) v.s.textContent = m ? M.monthYear(M.replay(v.y)) : String(Math.floor(v.y)); },
    layout() { this.H = this.box.clientHeight; this.ev.forEach((v) => { v.e.style.setProperty("--h", portrait() ? "0px" : (this.H * [.10, .10, .27, .27][v.i % 4]).toFixed(0) + "px"); const f = (v.y - 1925) / 100; v.e.style.setProperty("--tx", f > .9 ? "-92%" : v.i === 8 ? "-34%" : f < .06 ? "0%" : "-12%"); }); this.place(1); },
    place(w) { const P = portrait(); this.ax.style.transform = P ? `scaleY(${w})` : `scaleX(${w})`; for (const v of this.ev) { const f = (v.y - 1925) / 100 * w; if (P) { v.e.style.top = (f * 100).toFixed(2) + "%"; v.e.style.left = ""; } else { v.e.style.left = (f * 100).toFixed(2) + "%"; v.e.style.top = ""; } } },
    frame(dt) {
      if (this.anim == null) { stage.q = lerp(stage.q || .12, this.mode ? .55 : .10, Math.min(1, dt * 2)); return; }
      const a = this.anim, b = this.anim = a + dt; const T1 = 1.0, T2 = .35, T3 = 1.15; if (a < T1 + .1 && b >= T1 + .1) this.label(this.mode); let w; if (b < T1) w = lerp(1, .1, ease(b / T1)); else if (b < T1 + T2) w = .1; else w = lerp(.1, 1, 1 - Math.pow(1 - clamp((b - T1 - T2) / T3), 4)); this.place(w); stage.q = b < T1 + T2 ? 1.6 : lerp(1.6, .55, clamp((b - T1 - T2) / T3)); if (b > T1 + T2 + .35) this.box.classList.remove("crush"); if (b >= T1 + T2 + T3) { this.anim = null; this.place(1); }
    },
  };

  F.sun = {
    init() { this.T = 1; for (const b of $$("#sun .chips button")) b.addEventListener("click", () => { $$("#sun .chips button").forEach(x => x.setAttribute("aria-pressed", x === b)); this.T = +b.dataset.dt; this.n = 0; this.hold = .3; }); },
    enter() { this.n = 0; this.hold = 1.2; },
    frame(dt) {
      if (this.hold > 0) this.hold -= dt; else this.n = Math.min(44, this.n + dt * 44 / (stage.calm ? 1 : 9)); const n = Math.floor(this.n + 1e-6); stage.q = this.n / 44; if (n === this.ln && this.T === this.lt) return; this.ln = n; this.lt = this.T;
      $("#sun-n").textContent = n; const y = n * this.T; if (this.T < .5) { $("#sun-t").textContent = n * 2; $("#sun-u").textContent = "weeks from now"; } else { $("#sun-t").textContent = Math.round(y); $("#sun-u").textContent = y === 1 ? "year from now" : "years from now"; }
      $("#sun-m").textContent = n < 1 ? "Today: 20 terawatts." : n < 14 ? `${Math.pow(2, n).toLocaleString("en-GB")} times today. Still less than the sunlight that lands on Earth.` : n < 24 ? "More than all the sunlight that lands on Earth. From here on it’s built in space." : n < 44 ? `${(M.HUMAN_W * Math.pow(2, n) / M.SUN_W * 100).toPrecision(1).replace(/e.*/, "") < 1 && n < 37 ? "Less than 1" : Math.round(M.HUMAN_W * Math.pow(2, n) / M.SUN_W * 100) || 1}% of the Sun.` : "All of it, near enough.";
    },
  };

  F.quench = { enter() { this.t = 0; }, frame(dt) { this.t += dt; stage.q = lerp(.30, 1.5, Math.exp(-this.t * .30)); } };
  F.score = {
    init() { $$("#bets li").forEach((l) => { const p = +l.dataset.p, o = document.createElement("span"); o.className = "pc"; o.textContent = p + "%"; l.prepend(o); const b = document.createElement("span"); b.className = "bar"; b.innerHTML = "<i></i>"; l.append(b); l._b = b.firstChild; l._o = o; l._p = p; }); this.li = $$("#bets li"); },
    enter() { this.t = stage.calm ? 9 : 0; }, frame(dt) { this.t += dt; this.li.forEach((l, i) => { const k = 1 - Math.pow(1 - clamp((this.t - .6 - i * .28) / 1.3), 3), v = Math.round(l._p * k); l._b.style.width = (l._p * k).toFixed(1) + "%"; if (l._v !== v) { l._v = v; l._o.textContent = v + "%"; } }); },
  };
  window.WHFigures = { F, stage, glow };
})();
