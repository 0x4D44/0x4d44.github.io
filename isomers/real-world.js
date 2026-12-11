/* Chapter 7 — Isomers in action:
   hero docking illustration, interactive three-point chiral receptor sandbox,
   and live 3D SN2 Walden inversion vs SN1 planar carbocation racemisation. */
(function () {
  "use strict";
  const { Viewer, q, v, DEG, el, svgText, ease, reduceMotion } = IK;

  // ---------- Three-point receptor docking (hero + interactive figure) ----------
  (function () {
    const svg = document.getElementById("dockSvg");
    const rotIn = document.getElementById("dockRot");
    const mOut = document.getElementById("dockMatch");
    const nOut = document.getElementById("dockNote");
    let isMirror = false;

    function draw() {
      const r = +rotIn.value;
      svg.setAttribute("viewBox", "0 0 680 260");
      svg.innerHTML = "";
      const g = el("g", {}, svg);
      const ry = 186, cx = 340;
      el("path", {
        d: `M 110 ${ry} L 180 ${ry} L 210 ${ry + 34} L 240 ${ry} L 310 ${ry} A 30 30 0 0 0 370 ${ry} L 442 ${ry} L 442 ${ry + 32} L 498 ${ry + 32} L 498 ${ry} L 570 ${ry} L 570 248 L 110 248 Z`,
        fill: "#1a2942", stroke: "#3c5882", "stroke-width": 2.5, "stroke-linejoin": "round",
      }, g);
      svgText(g, 210, 238, "A · H-bond", { "text-anchor": "middle", fill: "#f4b942", "font-size": 12, "font-weight": 800 });
      svgText(g, 340, 238, "B · Ionic", { "text-anchor": "middle", fill: "#ff6f6f", "font-size": 12, "font-weight": 800 });
      svgText(g, 470, 238, "C · Lipophilic", { "text-anchor": "middle", fill: "#44d1b6", "font-size": 12, "font-weight": 800 });

      const slots = { A: 210, B: 340, C: 470 };
      const META = {
        A: { col: "#f4b942", shape: "tr" },
        B: { col: "#ff6f6f", shape: "ci" },
        C: { col: "#44d1b6", shape: "sq" },
      };
      // Active order around circle [210° (left), 90° (front-mid), -30° (right)]: A, B, C
      // Mirror order around circle [210°, 90°, -30°]: C, B, A (swapped handedness!)
      const order = isMirror ? ["C", "B", "A"] : ["A", "B", "C"];
      const baseAngles = [210, 90, -30];
      const feet = order.map((k, i) => {
        const a = (baseAngles[i] + r) * DEG;
        return { k, x: cx + 150 * Math.cos(a), y: 120 + 26 * Math.sin(a), ...META[k] };
      });

      // Top H + central C*
      el("line", { x1: cx, y1: 64, x2: cx, y2: 26, stroke: "#c2d1e8", "stroke-width": 4, "stroke-linecap": "round" }, g);
      el("circle", { cx, cy: 24, r: 12, fill: "#e9eff9", stroke: "#09101d", "stroke-width": 2 }, g);
      svgText(g, cx, 28, "H", { "text-anchor": "middle", fill: "#09101d", "font-size": 12, "font-weight": 900 });

      let matches = 0;
      feet.forEach((ft) => {
        el("line", { x1: cx, y1: 68, x2: ft.x, y2: ft.y, stroke: "#eef4ff", "stroke-width": 4, "stroke-linecap": "round" }, g);
        const tx = slots[ft.k];
        if (Math.abs(ft.x - tx) < 30) {
          matches++;
          el("line", { x1: ft.x, y1: ft.y + 18, x2: tx, y2: ry + 10, stroke: ft.col, "stroke-width": 3.5, "stroke-dasharray": "4 4" }, g);
        }
      });

      el("circle", { cx, cy: 68, r: 16, fill: "#5d6f96", stroke: "#09101d", "stroke-width": 2.5 }, g);
      svgText(g, cx, 73, "C*", { "text-anchor": "middle", fill: "#fff", "font-size": 13, "font-weight": 900 });

      feet.forEach((ft) => {
        if (ft.shape === "tr") {
          el("polygon", { points: `${ft.x},${ft.y + 18} ${ft.x - 17},${ft.y - 12} ${ft.x + 17},${ft.y - 12}`, fill: ft.col, stroke: "#09101d", "stroke-width": 2.5 }, g);
        } else if (ft.shape === "ci") {
          el("circle", { cx: ft.x, cy: ft.y, r: 16, fill: ft.col, stroke: "#09101d", "stroke-width": 2.5 }, g);
        } else {
          el("rect", { x: ft.x - 15, y: ft.y - 15, width: 30, height: 30, rx: 4, fill: ft.col, stroke: "#09101d", "stroke-width": 2.5 }, g);
        }
        svgText(g, ft.x, ft.y + 4, ft.k, { "text-anchor": "middle", fill: "#09101d", "font-size": 13, "font-weight": 900 });
      });

      const col = matches === 3 ? "#5bd6a2" : matches >= 1 ? "#f4b942" : "#ff6f6f";
      svgText(g, 660, 28, `${matches} / 3 sites matched`, { "text-anchor": "end", fill: col, "font-size": 15, "font-weight": 900 });
      mOut.textContent = matches === 3 ? "3 / 3 — full activation!" : `${matches} / 3 — incomplete fit`;
      mOut.style.color = col;
      nOut.textContent = isMirror
        ? "Spin the mirror enantiomer as far as you like: you can align B (or A, or C), but NEVER all three simultaneously — the cyclic handedness is reversed!"
        : matches === 3
          ? "All three pharmacophore groups drop straight into their complementary receptor pockets."
          : "Rotate back towards 0° to dock all three sites cleanly.";
    }

    // Also render heroDock with the exact same clean aligned view!
    (function drawHero() {
      const hsvg = document.getElementById("heroDock");
      hsvg.setAttribute("viewBox", "0 0 420 250");
      hsvg.innerHTML = "";
      const g = el("g", {}, hsvg);
      const ry = 178, cx = 210;
      el("path", {
        d: `M 40 ${ry} L 92 ${ry} L 116 ${ry + 30} L 140 ${ry} L 184 ${ry} A 26 26 0 0 0 236 ${ry} L 284 ${ry} L 284 ${ry + 28} L 328 ${ry + 28} L 328 ${ry} L 380 ${ry} L 380 238 L 40 238 Z`,
        fill: "#1a2942", stroke: "#3c5882", "stroke-width": 2.2, "stroke-linejoin": "round",
      }, g);
      const pts = [
        { k: "A", x: 116, y: 120, col: "#f4b942", sh: "tr" },
        { k: "B", x: 210, y: 134, col: "#ff6f6f", sh: "ci" },
        { k: "C", x: 306, y: 120, col: "#44d1b6", sh: "sq" },
      ];
      el("line", { x1: cx, y1: 68, x2: cx, y2: 30, stroke: "#c2d1e8", "stroke-width": 4, "stroke-linecap": "round" }, g);
      el("circle", { cx, cy: 28, r: 11, fill: "#e9eff9", stroke: "#09101d", "stroke-width": 2 }, g);
      svgText(g, cx, 32, "H", { "text-anchor": "middle", fill: "#09101d", "font-size": 11, "font-weight": 900 });
      pts.forEach((p) => {
        el("line", { x1: cx, y1: 68, x2: p.x, y2: p.y, stroke: "#eef4ff", "stroke-width": 3.5, "stroke-linecap": "round" }, g);
        el("line", { x1: p.x, y1: p.y + 15, x2: p.x, y2: ry + 8, stroke: p.col, "stroke-width": 3, "stroke-dasharray": "4 4" }, g);
      });
      el("circle", { cx, cy: 68, r: 15, fill: "#5d6f96", stroke: "#09101d", "stroke-width": 2.5 }, g);
      svgText(g, cx, 73, "C*", { "text-anchor": "middle", fill: "#fff", "font-size": 12, "font-weight": 900 });
      pts.forEach((p) => {
        if (p.sh === "tr") el("polygon", { points: `${p.x},${p.y + 15} ${p.x - 14},${p.y - 10} ${p.x + 14},${p.y - 10}`, fill: p.col, stroke: "#09101d", "stroke-width": 2 }, g);
        else if (p.sh === "ci") el("circle", { cx: p.x, cy: p.y, r: 14, fill: p.col, stroke: "#09101d", "stroke-width": 2 }, g);
        else el("rect", { x: p.x - 13, y: p.y - 13, width: 26, height: 26, rx: 4, fill: p.col, stroke: "#09101d", "stroke-width": 2 }, g);
        svgText(g, p.x, p.y + 4, p.k, { "text-anchor": "middle", fill: "#09101d", "font-size": 12, "font-weight": 900 });
      });
      svgText(g, cx, 228, "Chiral receptor surface (3 complementary sites)", { "text-anchor": "middle", fill: "#8a9db8", "font-size": 12, "font-weight": 800 });
    })();

    const seg = document.getElementById("dockEnant");
    seg.querySelectorAll("button").forEach((b) =>
      b.addEventListener("click", () => {
        seg.querySelectorAll("button").forEach((x) => x.setAttribute("aria-pressed", x === b));
        isMirror = b.dataset.e === "mirror";
        draw();
      })
    );
    rotIn.addEventListener("input", draw);
    draw();
  })();

  // ---------- 3D SN2 inversion vs SN1 racemisation ----------
  (function () {
    const slider = document.getElementById("rxnS");
    const btn = document.getElementById("rxnPlay");
    const tag = document.getElementById("rxnTag");
    const info = document.getElementById("rxnInfo");

    let mode = "sn2", s = 0, anim = null;
    const view = new Viewer(document.getElementById("rxn3d"), {
      orient: q.view(-12, 16), extent: 3.9,
      onFrame() {
        if (!anim) return false;
        const p = Math.min(1, (performance.now() - anim.t0) / 2200);
        s = anim.a + (anim.b - anim.a) * ease(p);
        slider.value = Math.round(s * 100);
        if (p >= 1) anim = null;
        build();
      },
    });

    function build() {
      const atoms = [{ el: "C", p: [0, 0, 0], label: "C*" }];
      const bonds = [];

      if (mode === "sn2") {
        // Br leaves to +x, OH attacks from -x; umbrella of 3 substituents (Et, Me, H) flips from leaning -x to leaning +x!
        const xTilt = -0.52 + 1.04 * s; // -0.52 -> 0 (planar TS at s=0.5) -> +0.52 (inverted!)
        const rad = Math.sqrt(Math.max(0.5, 1.54 * 1.54 - xTilt * xTilt));
        const subs = [["Et", 90], ["Me", 210], ["H", 330]];
        subs.forEach(([k, ang], i) => {
          const g = IK.CIP_GROUPS[k];
          const p = [xTilt, rad * Math.sin(ang * DEG) * 0.9, rad * Math.cos(ang * DEG) * 0.9];
          atoms.push({ el: g.el, p, label: g.label.replace(/^–/, "") });
          bonds.push([0, i + 1]);
        });
        // Leaving group Br (+x): 1.9 -> 4.1
        const xBr = 1.85 + 2.3 * s;
        atoms.push({ el: "Br", p: [xBr, 0, 0], label: "Br", alpha: Math.max(0.25, 1 - s * 0.65) });
        if (s < 0.85) bonds.push([0, 4, { dash: s > 0.25, alpha: Math.max(0.15, 1 - s) }]);
        // Incoming nucleophile OH (-x): -4.1 -> -1.65
        const xOH = -4.1 + 2.45 * s;
        atoms.push({ el: "OH", p: [xOH, 0, 0], label: "HO", alpha: Math.max(0.3, 0.35 + s * 0.65) });
        if (s > 0.15) bonds.push([0, 5, { dash: s < 0.75, alpha: Math.min(1, s * 1.1) }]);

        view.setModel(atoms, bonds);
        tag.textContent = s < 0.15 ? "Start: (R) substrate · HO⁻ approaching from behind"
          : s > 0.85 ? "Product: 100% inverted (S) alcohol! (Walden inversion)"
            : "Pentacoordinate planar transition state — umbrella flipping!";
        info.innerHTML =
          `<h4>S<sub>N</sub>2: concerted backside attack → 100% inversion</h4>` +
          `<p>Because the nucleophile (HO⁻) enters strictly opposite the leaving group (Br⁻), the three remaining substituents swing through a flat transition state at 50% progress and snap to the opposite side. Start with pure (R) and you get pure (S).</p>`;
      } else {
        // SN1: 0 -> 0.5 Br departs & carbon flattens into a planar sp² carbocation (with p orbital lobes);
        // 0.5 -> 1.0 two ghost nucleophiles approach from BOTH left and right faces equally!
        const flat = Math.min(1, s * 2); // 0 -> 1 during first half
        const xTilt = -0.52 * (1 - flat);
        const rad = 1.48;
        const subs = [["Et", 90], ["Me", 210], ["H", 330]];
        subs.forEach(([k, ang], i) => {
          const g = IK.CIP_GROUPS[k];
          const p = [xTilt, rad * Math.sin(ang * DEG) * 0.9, rad * Math.cos(ang * DEG) * 0.9];
          atoms.push({ el: g.el, p, label: g.label.replace(/^–/, "") });
          bonds.push([0, i + 1]);
        });
        // Leaving group Br leaves during first half
        const xBr = 1.85 + 2.5 * flat;
        atoms.push({ el: "Br", p: [xBr, 0, 0], label: "Br⁻", alpha: Math.max(0.15, 1 - flat * 0.85) });
        if (flat < 0.8) bonds.push([0, 4, { dash: flat > 0.2, alpha: 1 - flat }]);

        if (s > 0.45) {
          const t2 = (s - 0.45) / 0.55;
          const dist = 3.4 - 1.55 * t2;
          // 50% attack from front (+x, retention) AND 50% from back (-x, inversion)
          atoms.push({ el: "OH", p: [-dist, 0, 0], label: "50% S", alpha: 0.35 + 0.65 * t2 });
          atoms.push({ el: "OH", p: [dist, 0, 0], label: "50% R", alpha: 0.35 + 0.65 * t2, fill: "#44d1b6", hi: "#a8f7e8" });
          bonds.push([0, 5, { dash: true, alpha: t2, color: "#ff6f6f" }]);
          bonds.push([0, 6, { dash: true, alpha: t2, color: "#44d1b6" }]);
        }
        const planes = flat > 0.7 ? [{
          pts: [[0, -1.7, -1.7], [0, 1.7, -1.7], [0, 1.7, 1.7], [0, -1.7, 1.7]],
          fill: "rgba(244, 185, 66, 0.14)", stroke: "rgba(244, 185, 66, 0.6)", dash: [4, 4],
        }] : [];
        view.setModel(atoms, bonds, planes);
        tag.textContent = s < 0.2 ? "Start: Br⁻ departing to form carbocation"
          : s < 0.6 ? "Planar sp² carbocation — achiral! Both faces identical"
            : "50% front attack (R) + 50% back attack (S) → racemic mixture";
        info.innerHTML =
          `<h4>S<sub>N</sub>1: stepwise via planar carbocation → racemisation</h4>` +
          `<p>Once Br⁻ leaves, the sp² carbocation lies flat in a mirror plane (gold). All memory of the starting handedness is erased: the nucleophile attacks equally from both sides to produce a 50:50 racemate of (R) and (S).</p>`;
      }
    }

    slider.addEventListener("input", () => { anim = null; s = slider.value / 100; build(); });
    btn.addEventListener("click", () => {
      const target = s > 0.5 ? 0 : 1;
      if (reduceMotion()) { s = target; slider.value = target * 100; build(); return; }
      anim = { a: s, b: target, t0: performance.now() };
      view.dirty = true;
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
