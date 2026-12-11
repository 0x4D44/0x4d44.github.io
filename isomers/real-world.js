/* Chapter 7 — Isomers in action:
   true 2D/3D triangular chiral receptor docking (via IK.dockEvaluate: mirror
   enantiomer mathematically NEVER fits 3/3 at any angle 0..359°), and live 3D
   SN2 Walden inversion vs SN1 planar carbocation racemisation. */
(function () {
  "use strict";
  const { Viewer, dockEvaluate, assignRS, q, DEG, el, svgText, ease, reduceMotion } = IK;

  // ---------- Three-point triangular chiral receptor docking ----------
  (function () {
    const META = {
      A: { col: "#f4b942", shape: "tr", site: "A · H-bond" },
      B: { col: "#ff6f6f", shape: "ci", site: "B · Ionic" },
      C: { col: "#44d1b6", shape: "sq", site: "C · Lipophilic" },
    };

    function drawSocket(g, x, y, k, compact) {
      const m = META[k];
      if (m.shape === "tr") {
        el("polygon", { points: `${x},${y + 18} ${x - 20},${y - 12} ${x + 20},${y - 12}`, fill: m.col + "22", stroke: m.col, "stroke-width": 2.4, "stroke-dasharray": "4 3" }, g);
      } else if (m.shape === "ci") {
        el("circle", { cx: x, cy: y, r: 19, fill: m.col + "22", stroke: m.col, "stroke-width": 2.4, "stroke-dasharray": "4 3" }, g);
      } else {
        el("rect", { x: x - 18, y: y - 18, width: 36, height: 36, rx: 5, fill: m.col + "22", stroke: m.col, "stroke-width": 2.4, "stroke-dasharray": "4 3" }, g);
      }
      const txt = compact ? k : m.site;
      const fs = compact ? 17 : 12.5;
      if (k === "A") {
        svgText(g, x - 26, y + 6, txt, { "text-anchor": "end", fill: m.col, "font-size": fs, "font-weight": 900 });
      } else if (k === "C") {
        svgText(g, x + 26, y + 6, txt, { "text-anchor": "start", fill: m.col, "font-size": fs, "font-weight": 900 });
      } else {
        svgText(g, x, y + (compact ? 38 : 34), txt, { "text-anchor": "middle", fill: m.col, "font-size": fs, "font-weight": 900 });
      }
    }

    function drawFoot(g, x, y, k) {
      const m = META[k];
      if (m.shape === "tr") {
        el("polygon", { points: `${x},${y + 14} ${x - 14},${y - 10} ${x + 14},${y - 10}`, fill: m.col, stroke: "#09101d", "stroke-width": 2.3 }, g);
      } else if (m.shape === "ci") {
        el("circle", { cx: x, cy: y, r: 14, fill: m.col, stroke: "#09101d", "stroke-width": 2.3 }, g);
      } else {
        el("rect", { x: x - 13, y: y - 13, width: 26, height: 26, rx: 4, fill: m.col, stroke: "#09101d", "stroke-width": 2.3 }, g);
      }
      svgText(g, x, y + 4, k, { "text-anchor": "middle", fill: "#09101d", "font-size": 12.5, "font-weight": 900 });
    }

    function renderTriDock(svg, isMirror, rotDeg, compact) {
      const W = 680, H = 290;
      svg.setAttribute("viewBox", compact ? "104 4 472 308" : `0 0 ${W} ${H}`);
      svg.innerHTML = "";
      const g = el("g", {}, svg);

      // Isometric chiral receptor slab (perspective trapezoid around the 3 non-collinear pockets)
      const res = dockEvaluate(isMirror, rotDeg);
      const { pockets, feet, matches } = res;
      el("polygon", {
        points: "175,112 505,112 555,244 125,244",
        fill: "#16253c", stroke: "#3c5882", "stroke-width": 2.4, "stroke-linejoin": "round",
      }, g);

      // Draw the 3 non-collinear receptor sockets on the slab
      const liftY = 66; // molecule hovers 66px above the receptor slab
      ["A", "C", "B"].forEach((k) => drawSocket(g, pockets[k].x, pockets[k].y + 38, k, compact));

      // Draw ligand hovering above the slab: central C* at (340, 62), top H at (340, 22)
      const cx = 340, cy = 62;
      const sortedFeet = [...feet].sort((a, b) => a.y - b.y);

      sortedFeet.forEach((ft) => {
        const fy = ft.y + 38 - liftY;
        if (ft.hit) {
          const pk = pockets[ft.k];
          el("line", {
            x1: ft.x, y1: fy + 14, x2: pk.x, y2: pk.y + 38,
            stroke: META[ft.k].col, "stroke-width": 3.5, "stroke-dasharray": "4 4",
          }, g);
        }
      });

      sortedFeet.forEach((ft) => {
        const fy = ft.y + 38 - liftY;
        el("line", { x1: cx, y1: cy, x2: ft.x, y2: fy, stroke: "#eef4ff", "stroke-width": 4, "stroke-linecap": "round" }, g);
      });
      el("line", { x1: cx, y1: cy - 12, x2: cx, y2: 24, stroke: "#c2d1e8", "stroke-width": 3.8, "stroke-linecap": "round" }, g);
      el("circle", { cx, cy: 20, r: 11, fill: "#e9eff9", stroke: "#09101d", "stroke-width": 2 }, g);
      svgText(g, cx, 24, "H", { "text-anchor": "middle", fill: "#09101d", "font-size": 11.5, "font-weight": 900 });
      el("circle", { cx, cy, r: 15, fill: "#4d618a", stroke: "#09101d", "stroke-width": 2.4 }, g);
      svgText(g, cx, cy + 5, "C*", { "text-anchor": "middle", fill: "#eef4ff", "font-size": 12.5, "font-weight": 900 });

      sortedFeet.forEach((ft) => drawFoot(g, ft.x, ft.y + 38 - liftY, ft.k));

      if (!compact) {
        const col = matches === 3 ? "#5bd6a2" : matches >= 1 ? "#f4b942" : "#ff6f6f";
        svgText(g, W - 18, 28, `${matches} / 3 sites matched`, { "text-anchor": "end", fill: col, "font-size": 15, "font-weight": 900 });
        svgText(g, 18, 28, isMirror ? "Mirror order: A → C → B" : "Active order: A → B → C", { "text-anchor": "start", fill: "#c2d1e8", "font-size": 13.5, "font-weight": 800 });
      } else {
        svgText(g, 340, 300, "Chiral receptor surface (3 pockets)", { "text-anchor": "middle", fill: "#c2d1e8", "font-size": 16, "font-weight": 800 });
      }
      return matches;
    }

    // Hero clean 3/3 view
    renderTriDock(document.getElementById("heroDock"), false, 0, true);

    // Interactive docking figure
    const svg = document.getElementById("dockSvg");
    const rotIn = document.getElementById("dockRot");
    const mOut = document.getElementById("dockMatch");
    const nOut = document.getElementById("dockNote");
    let isMirror = false;

    function update() {
      const matches = renderTriDock(svg, isMirror, +rotIn.value, false);
      const col = matches === 3 ? "#5bd6a2" : matches >= 1 ? "#f4b942" : "#ff6f6f";
      mOut.textContent = matches === 3 ? "3 / 3 — full activation" : `${matches} / 3 — incomplete fit`;
      mOut.style.color = col;
      nOut.textContent = isMirror
        ? "Approaching from above the surface, spinning through 360° matches at most one pocket concentrically (or two if slid sideways) — never all three, because flipping the ligand upside down would drive the fourth group (H) into the protein wall."
        : matches === 3
          ? "All three pharmacophore groups drop straight into their complementary non-collinear pockets."
          : "Rotate back towards 0° (or 360°) to lock all three sites simultaneously.";
    }

    const seg = document.getElementById("dockEnant");
    seg.querySelectorAll("button").forEach((b) =>
      b.addEventListener("click", () => {
        seg.querySelectorAll("button").forEach((x) => x.setAttribute("aria-pressed", x === b));
        isMirror = b.dataset.e === "mirror";
        update();
      })
    );
    rotIn.addEventListener("input", update);
    update();
  })();

  // ---------- 3D SN2 inversion vs SN1 racemisation ----------
  (function () {
    const slider = document.getElementById("rxnS");
    const btn = document.getElementById("rxnPlay");
    const tag = document.getElementById("rxnTag");
    const info = document.getElementById("rxnInfo");

    let mode = "sn2", s = 0, anim = null;
    const view = new Viewer(document.getElementById("rxn3d"), {
      orient: q.view(-12, 16), extent: 4.35,
      onFrame() {
        if (!anim) return false;
        const p = Math.max(0, Math.min(1, (performance.now() - anim.t0) / 2200));
        s = anim.a + (anim.b - anim.a) * ease(p);
        slider.value = Math.round(s * 100);
        if (p >= 1) anim = null;
        build();
      },
    });

    // Compute start and product R/S directly from the 3D substituent coordinates (CIP order: Br/OH > Et > Me > H)
    const subPos = (xTilt, rad) => [90, 210, 330].map((ang) => [
      xTilt, rad * Math.sin(ang * DEG) * 0.9, rad * Math.cos(ang * DEG) * 0.9,
    ]);
    const r0 = Math.sqrt(Math.max(0.5, 1.54 * 1.54 - 0.52 * 0.52));
    const startSubs = subPos(-0.52, r0);
    const invSubs = subPos(0.52, r0);
    const startCfg = assignRS([1.85, 0, 0], startSubs[0], startSubs[1], startSubs[2]);
    const invCfg = assignRS([-1.65, 0, 0], invSubs[0], invSubs[1], invSubs[2]);
    const retCfg = assignRS([1.85, 0, 0], startSubs[0], startSubs[1], startSubs[2]);

    function build() {
      const atoms = [{ el: "C", p: [0, 0, 0], label: "C*" }];
      const bonds = [];

      if (mode === "sn2") {
        const xTilt = -0.52 + 1.04 * s;
        const rad = Math.sqrt(Math.max(0.5, 1.54 * 1.54 - xTilt * xTilt));
        const subs = [["Et", 90], ["Me", 210], ["H", 330]];
        subs.forEach(([k, ang], i) => {
          const g = IK.CIP_GROUPS[k];
          const p = [xTilt, rad * Math.sin(ang * DEG) * 0.9, rad * Math.cos(ang * DEG) * 0.9];
          atoms.push({ el: g.el, p, label: g.short });
          bonds.push([0, i + 1]);
        });
        const xBr = 1.85 + 2.1 * s;
        atoms.push({ el: "Br", p: [xBr, 0, 0], label: "Br", alpha: Math.max(0.25, 1 - s * 0.65) });
        if (s < 0.85) bonds.push([0, 4, { dash: s > 0.25, alpha: Math.max(0.15, 1 - s) }]);
        const xOH = -3.95 + 2.3 * s;
        atoms.push({ el: "OH", p: [xOH, 0, 0], label: "HO", alpha: Math.max(0.3, 0.35 + s * 0.65) });
        if (s > 0.15) bonds.push([0, 5, { dash: s < 0.75, alpha: Math.min(1, s * 1.1) }]);

        view.setModel(atoms, bonds);
        tag.textContent = s < 0.15 ? `Start: (${startCfg}) substrate · HO⁻ approaching from behind`
          : s > 0.85 ? `Product: 100% inverted (${invCfg}) alcohol (Walden inversion)`
            : "Pentacoordinate planar transition state — umbrella flipping";
        info.innerHTML =
          `<h4>S<sub>N</sub>2: concerted backside attack → 100% inversion</h4>` +
          `<p>Because the nucleophile (HO⁻) enters strictly opposite the leaving group (Br⁻), the three remaining substituents swing through a flat transition state at 50% progress and snap to the opposite side. Start with pure (${startCfg}) and you get pure (${invCfg}).</p>`;
      } else {
        const flat = Math.min(1, s * 2);
        const t2 = s > 0.5 ? (s - 0.5) / 0.5 : 0;
        // Before 50%: tetrahedral substrate flattens to sp² carbocation (xTilt: -0.52 -> 0).
        // After 50%: two competing attack pathways re-pyramidalise C* in opposite directions:
        //   back attack (solid) tilts to +0.52 (inverted S); front attack (translucent teal) tilts to -0.52 (retained R).
        const xTiltMain = s <= 0.5 ? -0.52 * (1 - flat) : 0.52 * t2;
        const radMain = Math.sqrt(Math.max(0.5, 1.54 * 1.54 - xTiltMain * xTiltMain));
        const subs = [["Et", 90], ["Me", 210], ["H", 330]];
        subs.forEach(([k, ang], i) => {
          const g = IK.CIP_GROUPS[k];
          const p = [xTiltMain, radMain * Math.sin(ang * DEG) * 0.9, radMain * Math.cos(ang * DEG) * 0.9];
          atoms.push({ el: g.el, p, label: g.short });
          bonds.push([0, i + 1]);
        });
        const xBr = 1.85 + 2.0 * flat;
        atoms.push({ el: "Br", p: [xBr, 0, 0], label: "Br⁻", alpha: Math.max(0.15, 1 - flat * 0.85) });
        if (flat < 0.8) bonds.push([0, 4, { dash: flat > 0.2, alpha: 1 - flat }]);

        if (s > 0.45) {
          const att = (s - 0.45) / 0.55;
          const dist = 3.35 - 1.55 * att;
          const ohBackIdx = atoms.length;
          atoms.push({ el: "OH", p: [-dist, 0, 0], label: `~50% ${invCfg}`, alpha: 0.35 + 0.65 * att });
          bonds.push([0, ohBackIdx, { dash: att < 0.75, alpha: att, color: "#ff6f6f" }]);
          const ohFrontIdx = atoms.length;
          atoms.push({ el: "OH", p: [dist, 0, 0], label: `~50% ${retCfg}`, alpha: 0.25 + 0.45 * att, fill: "#44d1b6", hi: "#a8f7e8" });
          bonds.push([0, ohFrontIdx, { dash: true, alpha: 0.65 * att, color: "#44d1b6" }]);
          // Translucent twin pyramid showing the competing 50% retained tetrahedral product
          if (t2 > 0.15) {
            const xTiltRet = -0.52 * t2;
            const radRet = Math.sqrt(Math.max(0.5, 1.54 * 1.54 - xTiltRet * xTiltRet));
            subs.forEach(([k, ang]) => {
              const g = IK.CIP_GROUPS[k];
              const idx = atoms.length;
              const p = [xTiltRet, radRet * Math.sin(ang * DEG) * 0.9, radRet * Math.cos(ang * DEG) * 0.9];
              atoms.push({ el: g.el, p, alpha: 0.32 * t2, r: 0.26 });
              bonds.push([0, idx, { dash: true, alpha: 0.35 * t2, color: "#44d1b6" }]);
            });
          }
        }
        const planes = flat > 0.7 && t2 < 0.45 ? [{
          pts: [[0, -1.7, -1.7], [0, 1.7, -1.7], [0, 1.7, 1.7], [0, -1.7, 1.7]],
          fill: "rgba(244, 185, 66, 0.14)", stroke: "rgba(244, 185, 66, 0.6)", dash: [4, 4],
        }] : [];
        view.setModel(atoms, bonds, planes);
        tag.textContent = s < 0.2 ? `Start: (${startCfg}) bromide · Br⁻ departing to form carbocation`
          : s < 0.58 ? "Planar sp² carbocation — achiral, both faces exposed"
            : `Re-pyramidalised: (${invCfg}) back attack + (${retCfg}) front attack → racemate`;
        info.innerHTML =
          `<h4>S<sub>N</sub>1: stepwise via planar carbocation → racemisation</h4>` +
          `<p>Once Br⁻ leaves, the sp² carbocation lies flat in a mirror plane (gold). As the nucleophile bonds from either face, C* re-pyramidalises into two mirror-image tetrahedra — (${invCfg}) and (${retCfg}). In practice, a lingering tight ion pair can partly shield the leaving-group face, giving slight net inversion.</p>`;
      }
      btn.textContent = s > 0.5 ? "◀ Reset reaction" : "▶ Run reaction";
    }

    slider.addEventListener("input", () => { anim = null; s = slider.value / 100; build(); });
    btn.addEventListener("click", () => {
      const target = s > 0.5 ? 0 : 1;
      if (reduceMotion()) { s = target; slider.value = target * 100; build(); return; }
      anim = { a: s, b: target, t0: performance.now() };
      view.requestRender();
    });
    const seg = document.getElementById("rxnPick");
    seg.querySelectorAll("button").forEach((b) =>
      b.addEventListener("click", () => {
        seg.querySelectorAll("button").forEach((x) => x.setAttribute("aria-pressed", x === b));
        mode = b.dataset.m;
        s = 0; slider.value = 0; anim = null;
        build();
      })
    );
    build();
  })();
})();
