/* Chapter 4 — Chirality, mirror images & R/S:
   hero mirror pair, superimposability sandbox, interactive 3D R/S trainer
   with "Put #4 in the back" camera slerp + curved arrow overlay, and virtual polarimeter. */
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

    // Place Br on dir 0 (yz plane) and Cl on dir 3 (yz plane):
    // For chiral [Br, F, H, Cl], reflecting x -> -x keeps Br & Cl fixed and SWAPS F <-> H!
    // For achiral [Br, H, H, Cl], reflecting x -> -x keeps Br & Cl fixed and maps H <-> H identically!
    const CASES = {
      chiral: {
        keys: ["Br", "F", "H", "Cl"],
        res: "Non-superimposable (chiral enantiomers)",
        why: "Br and Cl align, but F and H always land swapped. No 3D rotation can fix it.",
      },
      achiral: {
        keys: ["Br", "H", "H", "Cl"],
        res: "Superimposable! (achiral — same molecule)",
        why: "Because the two H's are identical, an internal mirror plane bisects Br–C–Cl: every atom overlaps 100%.",
      },
    };

    let kind = "chiral", s = 0, anim = null;
    const view = new Viewer(document.getElementById("sup3d"), {
      orient: q.view(-14, 16), extent: 4.1,
      onFrame() {
        if (!anim) return false;
        const p = Math.min(1, (performance.now() - anim.t0) / 1400);
        s = anim.a + (anim.b - anim.a) * ease(p);
        slider.value = Math.round(s * 100);
        if (p >= 1) anim = null;
        build();
      },
    });

    function build() {
      const cfg = CASES[kind];
      const base = tetraCentre(cfg.keys, { scaleBond: 0.78 });
      const mir = reflectX(base);
      // Tint mirror copy slightly translucent when overlaid so clashes pop out
      if (s > 0.2) {
        mir.atoms.forEach((a) => { a.alpha = 0.78; });
      }
      const sep = 2.05 * (1 - s);
      const left = shiftModel(base, [-sep, 0, 0]);
      // tiny z offset on chiral clash at full overlay so user sees both colliding F/H spheres clearly
      const right = shiftModel(mir, [sep, 0, kind === "chiral" ? 0.04 * s : 0]);
      const scene = mergeModels(left, right);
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
      else if (s > 0.95) tag.textContent = kind === "chiral" ? "Overlaid: Br & Cl match, F and H clash!" : "Overlaid: 100% exact match — internal mirror plane σ shown";
      else tag.textContent = "Sliding mirror image across…";
      btn.textContent = s > 0.5 ? "◀ Pull apart" : "▶ Slide & test overlap";
    }

    slider.addEventListener("input", () => { anim = null; s = slider.value / 100; build(); });
    btn.addEventListener("click", () => {
      const b = s > 0.5 ? 0 : 1;
      if (reduceMotion()) { s = b; slider.value = b * 100; build(); return; }
      anim = { a: s, b, t0: performance.now() };
      view.dirty = true;
    });
    const seg = document.getElementById("supPick");
    seg.querySelectorAll("button").forEach((b) =>
      b.addEventListener("click", () => {
        seg.querySelectorAll("button").forEach((x) => x.setAttribute("aria-pressed", x === b));
        kind = b.dataset.k;
        build();
      })
    );
    build();
  })();

  // ---------- interactive 3D R/S trainer ----------
  (function () {
    const MOLS = {
      chbrclf: { name: "bromochlorofluoromethane", keys: ["Br", "Cl", "F", "H"] },
      lactic:  { name: "lactic acid",              keys: ["OH", "COOH", "Me", "H"] },
      alanine: { name: "alanine",                  keys: ["NH2", "COOH", "Me", "H"] },
      butanol: { name: "butan-2-ol",               keys: ["OH", "Et", "Me", "H"] },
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
      orient: q.view(-26, 20), extent: 2.8,
      onDraw(ctx, vw) {
        if (!showArc || !curModel) return;
        const rks = rankCIP(keys);
        // Find screen projections of priorities 1, 2, 3
        const pByRank = {};
        rks.forEach((r, i) => { pByRank[r] = vw.project(curModel.pts[i]); });
        const c = vw.project([0, 0, 0]);
        const rad = Math.min(vw.w, vw.h) * 0.34;
        const isR = curModel.config === "R";
        const col = isR ? "#f4b942" : "#44d1b6";
        ctx.save();
        ctx.strokeStyle = col;
        ctx.lineWidth = 4;
        ctx.setLineDash([7, 6]);
        ctx.beginPath();
        // Draw 230° curved arc from 12 o'clock clockwise (R) or anticlockwise (S)
        const a0 = -Math.PI / 2;
        const a1 = isR ? a0 + 1.32 * Math.PI : a0 - 1.32 * Math.PI;
        ctx.arc(c.x, c.y, rad, a0, a1, !isR);
        ctx.stroke();
        ctx.setLineDash([]);
        // Arrowhead at a1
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
      curModel = tetraCentre(keys, { showRank: showRanks, scaleBond: 0.92 });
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
      view.turnTo(target, 1100);
    });

    document.getElementById("rsSwap").addEventListener("click", () => {
      // Swap positions 1 and 2 to invert R <-> S cleanly
      const tmp = keys[1]; keys[1] = keys[2]; keys[2] = tmp;
      build();
      if (showArc) rsTag.textContent = `Swapped two groups → inverted to (${curModel.config})!`;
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
        view.turnTo(q.view(-26, 20), 700);
        build();
      })
    );
    build();
  })();

  // ---------- virtual polarimeter ----------
  (function () {
    const svg = document.getElementById("polSvg");
    const mixIn = document.getElementById("polMix");
    const cIn = document.getElementById("polC");
    const compOut = document.getElementById("polComp");
    const eeOut = document.getElementById("polEE");
    const aOut = document.getElementById("polAlpha");
    const W = 760, H = 225;
    svg.setAttribute("viewBox", `0 0 ${W} ${H}`);

    function draw() {
      const eeSigned = +mixIn.value; // -100 to +100
      const c = +cIn.value;
      const pctPlus = Math.round((100 + eeSigned) / 2);
      const pctMinus = 100 - pctPlus;
      const alpha = 30 * c * (eeSigned / 100); // [alpha]=+30, l=1 dm

      svg.innerHTML = "";
      const g = el("g", {}, svg);
      const cy = 112;

      // Light source (unpolarised)
      el("circle", { cx: 48, cy, r: 22, fill: "#f4b94233", stroke: "#f4b942", "stroke-width": 2.5 }, g);
      svgText(g, 48, cy + 5, "☀", { "text-anchor": "middle", fill: "#f4b942", "font-size": 20 });
      svgText(g, 48, 178, "Light", { "text-anchor": "middle", fill: "#8a9db8", "font-size": 12, "font-weight": 800 });

      // Unpolarised beam
      el("line", { x1: 72, y1: cy, x2: 160, y2: cy, stroke: "#f4b942", "stroke-width": 3, "stroke-dasharray": "6 4" }, g);
      // Multi-angle ticks
      [0, 45, 90, 135].forEach((ang) => {
        const dx = 14 * Math.cos(ang * Math.PI / 180), dy = 14 * Math.sin(ang * Math.PI / 180);
        el("line", { x1: 116 - dx, y1: cy - dy, x2: 116 + dx, y2: cy + dy, stroke: "#f4b942", "stroke-width": 2 }, g);
      });

      // Fixed vertical polariser
      el("ellipse", { cx: 168, cy, rx: 14, ry: 48, fill: "#1a2942", stroke: "#58c4dd", "stroke-width": 3 }, g);
      el("line", { x1: 168, y1: cy - 36, x2: 168, y2: cy + 36, stroke: "#58c4dd", "stroke-width": 3 }, g);
      svgText(g, 168, 178, "Polariser (0°)", { "text-anchor": "middle", fill: "#58c4dd", "font-size": 12, "font-weight": 800 });

      // Vertical polarised beam entering sample
      el("line", { x1: 184, y1: cy, x2: 266, y2: cy, stroke: "#58c4dd", "stroke-width": 3 }, g);
      [212, 238].forEach((x) => {
        el("line", { x1: x, y1: cy - 22, x2: x, y2: cy + 22, stroke: "#58c4dd", "stroke-width": 2.5 }, g);
      });

      // Sample cell (1 dm)
      const colMix = eeSigned > 0 ? "#44d1b6" : eeSigned < 0 ? "#b08cff" : "#5a6c8f";
      el("rect", { x: 268, y: cy - 34, width: 224, height: 68, rx: 14, fill: colMix + "26", stroke: colMix, "stroke-width": 2.5 }, g);
      svgText(g, 380, cy - 5, `${pctPlus}% (+)  ·  ${pctMinus}% (−)`, { "text-anchor": "middle", fill: "#eef4ff", "font-size": 14, "font-weight": 900 });
      svgText(g, 380, cy + 16, `c = ${c.toFixed(1)} g/mL · l = 1 dm`, { "text-anchor": "middle", fill: "#c2d1e8", "font-size": 12, "font-weight": 700 });
      svgText(g, 380, 178, "Sample tube", { "text-anchor": "middle", fill: "#8a9db8", "font-size": 12, "font-weight": 800 });

      // Rotated beam leaving sample
      el("line", { x1: 494, y1: cy, x2: 590, y2: cy, stroke: "#44d1b6", "stroke-width": 3 }, g);

      // Analyser dial (head-on view of plane rotation!)
      const ax = 668, ar = 54;
      el("circle", { cx: ax, cy, r: ar, fill: "#0c1424", stroke: "#283c5c", "stroke-width": 3 }, g);
      // 0° vertical reference dashed
      el("line", { x1: ax, y1: cy - ar + 6, x2: ax, y2: cy + ar - 6, stroke: "#ffffff30", "stroke-width": 2, "stroke-dasharray": "4 4" }, g);
      // Rotated plane of polarisation (exaggerate slightly by 2.2x visually so small rotations read clearly, labeled with exact °)
      const visRad = (alpha * 2.2) * Math.PI / 180;
      const vx = (ar - 8) * Math.sin(visRad), vy = -(ar - 8) * Math.cos(visRad);
      const planeCol = alpha > 0.05 ? "#f4b942" : alpha < -0.05 ? "#b08cff" : "#58c4dd";
      el("line", { x1: ax - vx, y1: cy - vy, x2: ax + vx, y2: cy + vy, stroke: planeCol, "stroke-width": 4.5, "stroke-linecap": "round" }, g);
      el("circle", { cx: ax + vx, cy: cy + vy, r: 5, fill: planeCol }, g);
      svgText(g, ax, 44, (alpha >= 0 ? "+" : "") + alpha.toFixed(1) + "°", { "text-anchor": "middle", fill: planeCol, "font-size": 16, "font-weight": 900 });
      svgText(g, ax, 184, "Analyser (end-on)", { "text-anchor": "middle", fill: "#c2d1e8", "font-size": 12, "font-weight": 800 });

      compOut.textContent = `${pctPlus}% (+) / ${pctMinus}% (−)`;
      eeOut.textContent = Math.abs(eeSigned) + "%";
      aOut.textContent = (alpha >= 0 ? "+" : "") + alpha.toFixed(1) + "°";
      aOut.style.color = planeCol;
    }

    mixIn.addEventListener("input", draw);
    cIn.addEventListener("input", draw);
    document.getElementById("polRac").addEventListener("click", () => { mixIn.value = 0; draw(); });
    draw();
  })();
})();
