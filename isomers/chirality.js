/* Chapter 4 — Chirality, mirror images & R/S:
   hero mirror pair, superimposability sandbox (with explicit F≠H clash halos
   and callouts), interactive 3D R/S trainer (drag-aware arc aligned to actual
   p1->p2->p3 when #4 is behind C), and true-angle virtual polarimeter. */
(function () {
  "use strict";
  const { Viewer, tetraCentre, reflectX, shiftModel, mergeModels, CIP_GROUPS, rankCIP, q, v, el, svgText, ease, reduceMotion } = IK;

  const MIRROR_PLANE = {
    pts: [[0, -2.0, -1.7], [0, 2.0, -1.7], [0, 2.0, 1.7], [0, -2.0, 1.7]],
    fill: "rgba(68, 209, 182, 0.14)",
    stroke: "rgba(68, 209, 182, 0.65)",
    dash: [5, 5],
  };

  // ---------- hero mirror pair ----------
  (function () {
    const base = tetraCentre(["Br", "Cl", "F", "H"], { scaleBond: 0.78 });
    const scene = mergeModels(shiftModel(base, [-2.05, 0, 0]), shiftModel(reflectX(base), [2.05, 0, 0]));
    const view = new Viewer(document.getElementById("heroChiral"), { orient: q.view(-16, 15), autoSpin: 0.28, extent: 4.1 });
    view.setModel(scene.atoms, scene.bonds, [MIRROR_PLANE]);
  })();

  // ---------- superimposability sandbox ----------
  (function () {
    const slider = document.getElementById("supS");
    const btn = document.getElementById("supAnim");
    const tag = document.getElementById("supTag");
    const res = document.getElementById("supRes");
    const why = document.getElementById("supWhy");

    const CASES = {
      chiral: {
        keys: ["Br", "F", "H", "Cl"],
        res: "Non-superimposable (chiral enantiomers)",
        why: "Br and Cl align, but F and H always land swapped. No 3D rotation can fix it.",
      },
      achiral: {
        keys: ["Br", "H", "H", "Cl"],
        res: "Superimposable (achiral — same molecule)",
        why: "Because the two H's are identical, an internal mirror plane contains Br–C–Cl and bisects H–C–H: every atom overlaps 100%.",
      },
    };

    let kind = "chiral", s = 0, anim = null;
    let clashPts = [];
    const view = new Viewer(document.getElementById("sup3d"), {
      orient: q.view(-14, 16), extent: 4.1,
      onFrame() {
        if (!anim) return false;
        const p = Math.max(0, Math.min(1, (performance.now() - anim.t0) / 1400));
        s = anim.a + (anim.b - anim.a) * ease(p);
        slider.value = Math.round(s * 100);
        if (p >= 1) anim = null;
        build();
      },
      onDraw(ctx, vw) {
        if (kind !== "chiral" || s < 0.85 || !clashPts.length) return;
        ctx.save();
        clashPts.forEach((pt) => {
          const sp = vw.project(pt);
          ctx.strokeStyle = "#ff6f6f";
          ctx.lineWidth = 3;
          ctx.setLineDash([5, 4]);
          ctx.beginPath();
          ctx.arc(sp.x, sp.y, 26, 0, Math.PI * 2);
          ctx.stroke();
          ctx.setLineDash([]);
          ctx.fillStyle = "#0b121ee8";
          ctx.fillRect(sp.x - 24, sp.y + 29, 48, 19);
          ctx.font = "900 12px Nunito, sans-serif";
          ctx.fillStyle = "#ff6f6f";
          ctx.textAlign = "center";
          ctx.textBaseline = "middle";
          ctx.fillText("F ≠ H", sp.x, sp.y + 39);
        });
        ctx.restore();
      },
    });

    function build() {
      const cfg = CASES[kind];
      const base = tetraCentre(cfg.keys, { scaleBond: 0.78 });
      const mir = reflectX(base);
      // At full chiral overlay, slightly offset mirror H forward & make F translucent so BOTH F and H read clearly!
      if (kind === "chiral" && s > 0.25) {
        base.atoms[2].alpha = 0.72; // original F
        mir.atoms[2].alpha = 0.72;  // mirror F
        base.atoms[3].r = 0.29;     // original H
        mir.atoms[3].r = 0.29;      // mirror H
        base.atoms[3].p = v.add(base.atoms[3].p, [0, 0, 0.28 * s]);
        mir.atoms[3].p = v.add(mir.atoms[3].p, [0, 0, 0.28 * s]);
      } else if (s > 0.2) {
        mir.atoms.forEach((a) => { a.alpha = 0.78; });
      }
      const sep = 2.05 * (1 - s);
      const left = shiftModel(base, [-sep, 0, 0]);
      const right = shiftModel(mir, [sep, 0, 0]);
      const scene = mergeModels(left, right);
      clashPts = kind === "chiral" && s >= 0.85 ? [base.atoms[2].p, mir.atoms[2].p] : [];
      const plane = s < 0.85
        ? [{ ...MIRROR_PLANE, fill: `rgba(68, 209, 182, ${(0.14 * (1 - s)).toFixed(3)})`, stroke: `rgba(68, 209, 182, ${(0.65 * (1 - s)).toFixed(3)})` }]
        : kind === "achiral"
          ? [{ ...MIRROR_PLANE, fill: "rgba(91, 214, 162, 0.18)", stroke: "rgba(91, 214, 162, 0.85)" }]
          : [];
      view.setModel(scene.atoms, scene.bonds, plane);
      res.textContent = cfg.res;
      res.style.color = kind === "chiral" ? "#ff6f6f" : "#5bd6a2";
      why.textContent = cfg.why;
      if (s < 0.05) tag.textContent = "Original (left) · Mirror image (right)";
      else if (s > 0.95) tag.textContent = kind === "chiral" ? "Overlaid: Br & Cl match — F and H clash on both sides!" : "Overlaid: 100% exact match — internal mirror plane σ shown";
      else tag.textContent = "Sliding mirror image across…";
      btn.textContent = s > 0.5 ? "◀ Pull apart" : "▶ Slide & test overlap";
    }

    slider.addEventListener("input", () => { anim = null; s = slider.value / 100; build(); });
    btn.addEventListener("click", () => {
      const b = s > 0.5 ? 0 : 1;
      if (reduceMotion()) { s = b; slider.value = b * 100; build(); return; }
      anim = { a: s, b, t0: performance.now() };
      view.requestRender();
    });
    const seg = document.getElementById("supPick");
    seg.querySelectorAll("button").forEach((b) =>
      b.addEventListener("click", () => {
        seg.querySelectorAll("button").forEach((x) => x.setAttribute("aria-pressed", x === b));
        anim = null;
        kind = b.dataset.k;
        build();
      })
    );
    build();
  })();

  // ---------- interactive 3D R/S trainer (drag-aware arc + real #4 camera swing) ----------
  (function () {
    // Deliberately put #4 (H) NOT in the back on lactic & butanol so "Put #4 in the back" performs a dramatic swing!
    const MOLS = {
      chbrclf: { name: "bromochlorofluoromethane", keys: ["Br", "Cl", "F", "H"] },
      lactic:  { name: "lactic acid",              keys: ["OH", "H", "COOH", "Me"] },
      alanine: { name: "alanine",                  keys: ["NH2", "COOH", "Me", "H"] },
      butanol: { name: "butan-2-ol",               keys: ["Et", "OH", "H", "Me"] },
    };

    let molKey = "chbrclf";
    let keys = [...MOLS[molKey].keys];
    let showRanks = false;
    let showArc = false;
    let curModel = null;

    const rsOut = document.getElementById("rsOut");
    const rsSweep = document.getElementById("rsSweep");
    const rsList = document.getElementById("rsList");
    const rsTag = document.getElementById("rsTag");

    const view = new Viewer(document.getElementById("rs3d"), {
      orient: q.view(-26, 20), extent: 3.15,
      onUserDrag() {
        if (showArc) {
          showArc = false;
          rsTag.textContent = 'drag freely or click "Put #4 in the back"';
        }
      },
      onDraw(ctx, vw) {
        if (!showArc || !curModel) return;
        const rks = rankCIP(keys);
        const i4 = rks.indexOf(4);
        const i1 = rks.indexOf(1);
        // Only show the 1->2->3 arc once #4 is actually pointing straight behind C!
        const dir4 = v.norm(q.apply(vw.orient, curModel.pts[i4]));
        if (v.dot(dir4, [0, 0, -1]) < 0.92) return;

        const c = vw.project([0, 0, 0]);
        const p1 = vw.project(curModel.pts[i1]);
        const a0 = Math.atan2(p1.y - c.y, p1.x - c.x);
        // Draw cleanly OUTSIDE the substituent spheres while staying clear of the top .tag pill
        const rad = Math.min(vw.w, vw.h) * 0.39;
        const isR = curModel.config === "R";
        const col = isR ? "#f4b942" : "#44d1b6";
        ctx.save();
        ctx.strokeStyle = col;
        ctx.lineWidth = 3.5;
        ctx.setLineDash([7, 6]);
        ctx.beginPath();
        const a1 = isR ? a0 + 1.32 * Math.PI : a0 - 1.32 * Math.PI;
        ctx.arc(c.x, c.y, rad, a0, a1, !isR);
        ctx.stroke();
        ctx.setLineDash([]);
        const tx = c.x + rad * Math.cos(a1), ty = c.y + rad * Math.sin(a1);
        const dir = isR ? a1 + Math.PI / 2 : a1 - Math.PI / 2;
        ctx.fillStyle = col;
        ctx.beginPath();
        ctx.moveTo(tx + 12 * Math.cos(dir), ty + 12 * Math.sin(dir));
        ctx.lineTo(tx + 9 * Math.cos(dir + 2.4), ty + 9 * Math.sin(dir + 2.4));
        ctx.lineTo(tx + 9 * Math.cos(dir - 2.4), ty + 9 * Math.sin(dir - 2.4));
        ctx.closePath();
        ctx.fill();
        ctx.restore();
      },
    });

    function build() {
      curModel = tetraCentre(keys, { showRank: showRanks, scaleBond: 0.88 });
      view.setModel(curModel.atoms, curModel.bonds);
      const isR = curModel.config === "R";
      rsOut.textContent = `(${curModel.config})`;
      rsOut.style.color = isR ? "#f4b942" : "#44d1b6";
      rsSweep.textContent = isR ? "1 → 2 → 3 clockwise" : "1 → 2 → 3 anticlockwise";
      const rks = rankCIP(keys);
      const ordered = keys.map((k, i) => ({ k, r: rks[i] })).sort((a, b) => a.r - b.r);
      rsList.innerHTML =
        `<h4>CIP priority order — (${curModel.config})-${MOLS[molKey].name}</h4>` +
        ordered.map((it) => `<p><b>#${it.r}</b> ${CIP_GROUPS[it.k].label} — ${CIP_GROUPS[it.k].why}</p>`).join("");
    }

    document.getElementById("rsLook").addEventListener("click", () => {
      const rks = rankCIP(keys);
      const i4 = rks.indexOf(4), i1 = rks.indexOf(1);
      const target = q.lookAlong(curModel.pts[i4], curModel.pts[i1]);
      showArc = true;
      rsTag.textContent = `Viewing down C–#4 (#4 hidden behind C) → (${curModel.config})`;
      view.turnTo(target, 1000);
    });

    document.getElementById("rsSwap").addEventListener("click", () => {
      // Swap two non-#4 groups so if #4 is already in back it stays cleanly in back!
      const rks = rankCIP(keys);
      const i2 = rks.indexOf(2), i3 = rks.indexOf(3);
      const tmp = keys[i2]; keys[i2] = keys[i3]; keys[i3] = tmp;
      build();
      if (showArc) rsTag.textContent = `Swapped #2 & #3 → inverted to (${curModel.config})!`;
    });

    const rankBtn = document.getElementById("rsRanks");
    rankBtn.addEventListener("click", () => {
      showRanks = !showRanks;
      rankBtn.setAttribute("aria-pressed", showRanks);
      build();
    });

    const seg = document.getElementById("rsMol");
    seg.querySelectorAll("button").forEach((b) =>
      b.addEventListener("click", () => {
        seg.querySelectorAll("button").forEach((x) => x.setAttribute("aria-pressed", x === b));
        molKey = b.dataset.m;
        keys = [...MOLS[molKey].keys];
        showArc = false;
        rsTag.textContent = 'drag freely or click "Put #4 in the back"';
        view.turnTo(q.view(-26, 20), 650);
        build();
      })
    );
    build();
  })();

  // ---------- true-angle virtual polarimeter ([α] = +60°, l = 1 dm) ----------
  (function () {
    const svg = document.getElementById("polSvg");
    const mixIn = document.getElementById("polMix");
    const cIn = document.getElementById("polC");
    const compOut = document.getElementById("polComp");
    const eeOut = document.getElementById("polEE");
    const aOut = document.getElementById("polAlpha");
    const W = 760, H = 230;
    svg.setAttribute("viewBox", `0 0 ${W} ${H}`);

    function fmtDeg(val) {
      if (Math.abs(val) < 0.05) return "0.0°";
      return (val > 0 ? "+" : "") + val.toFixed(1) + "°";
    }

    function draw() {
      const eeSigned = +mixIn.value;
      const c = +cIn.value;
      const pctPlus = Math.round((100 + eeSigned) / 2);
      const pctMinus = 100 - pctPlus;
      const alpha = 60 * c * (eeSigned / 100); // true angle: [α] = +60°, l = 1 dm

      svg.innerHTML = "";
      const g = el("g", {}, svg);
      const cy = 114;

      // Light source
      el("circle", { cx: 48, cy, r: 22, fill: "#f4b94233", stroke: "#f4b942", "stroke-width": 2.5 }, g);
      svgText(g, 48, cy + 6, "☀", { "text-anchor": "middle", fill: "#f4b942", "font-size": 20 });
      svgText(g, 48, 184, "Light", { "text-anchor": "middle", fill: "#93a7c4", "font-size": 12, "font-weight": 800 });

      el("line", { x1: 72, y1: cy, x2: 158, y2: cy, stroke: "#f4b942", "stroke-width": 3, "stroke-dasharray": "6 4" }, g);
      [0, 45, 90, 135].forEach((ang) => {
        const dx = 14 * Math.cos(ang * Math.PI / 180), dy = 14 * Math.sin(ang * Math.PI / 180);
        el("line", { x1: 115 - dx, y1: cy - dy, x2: 115 + dx, y2: cy + dy, stroke: "#f4b942", "stroke-width": 2 }, g);
      });

      // Fixed vertical polariser
      el("ellipse", { cx: 168, cy, rx: 14, ry: 48, fill: "#1a2942", stroke: "#58c4dd", "stroke-width": 3 }, g);
      el("line", { x1: 168, y1: cy - 36, x2: 168, y2: cy + 36, stroke: "#58c4dd", "stroke-width": 3 }, g);
      svgText(g, 168, 184, "Polariser (0°)", { "text-anchor": "middle", fill: "#58c4dd", "font-size": 12, "font-weight": 800 });

      // Vertical polarised beam entering sample
      el("line", { x1: 184, y1: cy, x2: 266, y2: cy, stroke: "#58c4dd", "stroke-width": 3 }, g);
      [212, 238].forEach((x) => el("line", { x1: x, y1: cy - 22, x2: x, y2: cy + 22, stroke: "#58c4dd", "stroke-width": 2.5 }, g));

      // Sample cell
      const planeCol = alpha > 0.05 ? "#f4b942" : alpha < -0.05 ? "#b08cff" : "#58c4dd";
      const colMix = eeSigned > 0 ? "#44d1b6" : eeSigned < 0 ? "#b08cff" : "#5a6c8f";
      el("rect", { x: 268, y: cy - 34, width: 220, height: 68, rx: 14, fill: colMix + "26", stroke: colMix, "stroke-width": 2.5 }, g);
      svgText(g, 378, cy - 5, `${pctPlus}% (+)  ·  ${pctMinus}% (−)`, { "text-anchor": "middle", fill: "#eef4ff", "font-size": 14, "font-weight": 900 });
      svgText(g, 378, cy + 16, `c = ${c.toFixed(1)} g/mL · l = 1 dm`, { "text-anchor": "middle", fill: "#c2d1e8", "font-size": 12, "font-weight": 700 });
      svgText(g, 378, 184, "Sample tube", { "text-anchor": "middle", fill: "#93a7c4", "font-size": 12, "font-weight": 800 });

      // Rotated beam leaving sample (coloured by active sense!)
      el("line", { x1: 490, y1: cy, x2: 590, y2: cy, stroke: planeCol, "stroke-width": 3 }, g);

      // True-angle analyser dial with degree ticks at -60, -30, 0, +30, +60
      const ax = 668, ar = 56;
      el("circle", { cx: ax, cy, r: ar, fill: "#0c1424", stroke: "#283c5c", "stroke-width": 3 }, g);
      [-60, -30, 0, 30, 60].forEach((deg) => {
        const rd = deg * Math.PI / 180;
        const x1 = ax + (ar - 7) * Math.sin(rd), y1 = cy - (ar - 7) * Math.cos(rd);
        const x2 = ax + ar * Math.sin(rd), y2 = cy - ar * Math.cos(rd);
        el("line", { x1, y1, x2, y2, stroke: deg === 0 ? "#ffffff66" : "#93a7c4", "stroke-width": deg === 0 ? 2 : 1.5 }, g);
      });
      el("line", { x1: ax, y1: cy - ar + 8, x2: ax, y2: cy + ar - 8, stroke: "#ffffff28", "stroke-width": 1.8, "stroke-dasharray": "4 4" }, g);

      const trueRad = alpha * Math.PI / 180;
      const vx = (ar - 10) * Math.sin(trueRad), vy = -(ar - 10) * Math.cos(trueRad);
      el("line", { x1: ax - vx, y1: cy - vy, x2: ax + vx, y2: cy + vy, stroke: planeCol, "stroke-width": 4.5, "stroke-linecap": "round" }, g);
      el("circle", { cx: ax + vx, cy: cy + vy, r: 5, fill: planeCol }, g);
      svgText(g, ax, 36, fmtDeg(alpha), { "text-anchor": "middle", fill: planeCol, "font-size": 16, "font-weight": 900 });
      svgText(g, ax, 192, "Analyser (true angle)", { "text-anchor": "middle", fill: "#c2d1e8", "font-size": 12, "font-weight": 800 });

      compOut.textContent = `${pctPlus}% (+) / ${pctMinus}% (−)`;
      eeOut.textContent = Math.abs(eeSigned) + "%";
      aOut.textContent = fmtDeg(alpha);
      aOut.style.color = planeCol;
    }

    mixIn.addEventListener("input", draw);
    cIn.addEventListener("input", draw);
    document.getElementById("polRac").addEventListener("click", () => { mixIn.value = 0; draw(); });
    draw();
  })();
})();
