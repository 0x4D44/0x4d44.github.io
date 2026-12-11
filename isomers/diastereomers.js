/* Chapter 5 — Multiple stereocentres, diastereomers & meso compounds:
   meso-tartaric hero, A vs B tartaric explorer with fold-to-eclipsed symmetry
   plane check, interactive Fischer projection legal/illegal move lab (via IK.fischerRS),
   and true 3D-projected 4C1 pyranose chair for glucose anomers & epimers. */
(function () {
  "use strict";
  const { Viewer, twoCentre, fischerRS, pyranoseChair, q, v, el, svgText, ease, reduceMotion } = IK;

  // Derive RR / SS / RS / SR tartaric orderings directly from real 3D geometry
  const ORDERS = [["COOH", "OH", "H"], ["COOH", "H", "OH"]];
  const TART_MAP = {};
  ORDERS.forEach((o2) => {
    ORDERS.forEach((o3) => {
      const m = twoCentre(o2, o3, 0);
      TART_MAP[m.cfg2 + m.cfg3] = [o2, o3];
    });
  });

  const MID_PLANE = {
    pts: [[0, -1.9, -1.7], [0, 1.9, -1.7], [0, 1.9, 1.7], [0, -1.9, 1.7]],
    fill: "rgba(91, 214, 162, 0.18)",
    stroke: "rgba(91, 214, 162, 0.85)",
    dash: [5, 5],
  };

  // ---------- hero: eclipsed meso-tartaric acid with internal mirror plane ----------
  (function () {
    const [o2, o3] = TART_MAP.RS;
    const m = twoCentre(o2, o3, 0);
    const view = new Viewer(document.getElementById("heroMeso"), { orient: q.view(-28, 18), autoSpin: 0.35, extent: 3.1 });
    view.setModel(m.atoms, m.bonds, [MID_PLANE]);
  })();

  // ---------- Tartaric acid A vs B explorer ----------
  (function () {
    const selA = document.getElementById("pickA"), selB = document.getElementById("pickB");
    const tagA = document.getElementById("tartATag"), tagB = document.getElementById("tartBTag");
    const relOut = document.getElementById("tartRel"), whyOut = document.getElementById("tartWhy");
    const foldBtn = document.getElementById("tartFold");

    let phi = 180;
    let anim = null;

    const vA = new Viewer(document.getElementById("tartA"), { orient: q.view(-26, 18), extent: 3.2 });
    const vB = new Viewer(document.getElementById("tartB"), {
      orient: q.view(-26, 18), extent: 3.2,
      onFrame() {
        if (!anim) return false;
        const p = Math.max(0, Math.min(1, (performance.now() - anim.t0) / 1000));
        phi = anim.a + (anim.b - anim.a) * ease(p);
        if (p >= 1) anim = null;
        build();
      },
    });

    function isMeso(k) { return k === "RS" || k === "SR"; }

    function classify(a, b) {
      if (a === b || (isMeso(a) && isMeso(b))) {
        return {
          rel: "Identical (homomers)",
          col: "#5bd6a2",
          why: isMeso(a)
            ? "(2R,3S) and (2S,3R) are the EXACT same achiral meso compound — rotate one 180° end-for-end and every atom matches!"
            : "Same configuration at both stereocentres: identical molecules.",
        };
      }
      if ((a === "RR" && b === "SS") || (a === "SS" && b === "RR")) {
        return {
          rel: "Enantiomers",
          col: "#b08cff",
          why: "Both stereocentres inverted and neither has an internal mirror plane → non-superimposable mirror images (mp 171 °C, [α] = ±12°).",
        };
      }
      return {
        rel: "Diastereomers",
        col: "#ff6f6f",
        why: "One centre matches and one centre is inverted → non-mirror stereoisomers with different melting points (171 °C vs 140 °C) and solubilities.",
      };
    }

    function build() {
      const kA = selA.value, kB = selB.value;
      const mA = twoCentre(TART_MAP[kA][0], TART_MAP[kA][1], phi);
      const mB = twoCentre(TART_MAP[kB][0], TART_MAP[kB][1], phi);
      const showPlane = phi < 15;
      vA.setModel(mA.atoms, mA.bonds, showPlane && isMeso(kA) ? [MID_PLANE] : []);
      vB.setModel(mB.atoms, mB.bonds, showPlane && isMeso(kB) ? [MID_PLANE] : []);
      tagA.textContent = `A: (2${mA.cfg2},3${mA.cfg3})${isMeso(kA) ? " · meso" : ""}${showPlane && isMeso(kA) ? " · σ plane!" : ""}`;
      tagB.textContent = `B: (2${mB.cfg2},3${mB.cfg3})${isMeso(kB) ? " · meso" : ""}${showPlane && isMeso(kB) ? " · σ plane!" : ""}`;
      const c = classify(kA, kB);
      relOut.textContent = c.rel;
      relOut.style.color = c.col;
      whyOut.textContent = c.why;
      foldBtn.textContent = phi < 90 ? "Unfold to staggered (180°)" : "Fold to eclipsed (check σ plane)";
    }

    selA.addEventListener("change", build);
    selB.addEventListener("change", build);
    foldBtn.addEventListener("click", () => {
      const target = phi < 90 ? 180 : 0;
      if (reduceMotion()) { phi = target; build(); return; }
      anim = { a: phi, b: target, t0: performance.now() };
      vB.requestRender();
    });
    build();
  })();

  // ---------- Fischer projection legal / illegal moves ----------
  (function () {
    const svg = document.getElementById("fischSvg");
    const tag = document.getElementById("fischTag");
    const cfgOut = document.getElementById("fCfg");
    const statOut = document.getElementById("fStat");
    const note = document.getElementById("fNote");

    const GROUPS = {
      OH:   { label: "OH",   rank: 1, col: "#ff6f6f" },
      COOH: { label: "COOH", rank: 2, col: "#ff8fc7" },
      Me:   { label: "CH₃",  rank: 3, col: "#f4b942" },
      H:    { label: "H",    rank: 4, col: "#e9eff9" },
    };
    const RANKS = { OH: 1, COOH: 2, Me: 3, H: 4 };

    // Starting (R)-lactic acid: [top=COOH, right=OH, bottom=CH3, left=H]
    const INIT = ["COOH", "OH", "Me", "H"];
    let slots = [...INIT];
    let lastMsg = "Start: horizontal bonds (left/right) are wedges coming out towards you; vertical bonds (top/bottom) are dashes going away.";
    const START_CFG = fischerRS(INIT, RANKS);

    function draw() {
      const W = 340, H = 264, cx = W / 2, cy = H / 2;
      svg.setAttribute("viewBox", `0 0 ${W} ${H}`);
      svg.innerHTML = "";
      const g = el("g", {}, svg);

      // Horizontal wedges (length 76px, leaving 94px clear on left & right for wide labels like COOH!)
      el("polygon", { points: `${cx},${cy} ${cx - 76},${cy - 9} ${cx - 76},${cy + 9}`, fill: "#44d1b644", stroke: "#44d1b6", "stroke-width": 2 }, g);
      el("polygon", { points: `${cx},${cy} ${cx + 76},${cy - 9} ${cx + 76},${cy + 9}`, fill: "#44d1b644", stroke: "#44d1b6", "stroke-width": 2 }, g);
      // Vertical dashes (length 66px)
      el("line", { x1: cx, y1: cy - 10, x2: cx, y2: cy - 68, stroke: "#93a7c4", "stroke-width": 5, "stroke-dasharray": "6 5" }, g);
      el("line", { x1: cx, y1: cy + 10, x2: cx, y2: cy + 68, stroke: "#93a7c4", "stroke-width": 5, "stroke-dasharray": "6 5" }, g);
      // Centre carbon
      el("circle", { cx, cy, r: 9, fill: "#eef4ff", stroke: "#09101d", "stroke-width": 2.5 }, g);

      // Clean non-overlapping label anchor positions: top, right, bottom, left
      const pos = [
        { x: cx,      y: 36,     anc: "middle", rx: cx,      ry: 52 },
        { x: cx + 88, y: cy + 5, anc: "start",  rx: cx + 88, ry: cy + 22 },
        { x: cx,      y: 226,    anc: "middle", rx: cx,      ry: 244 },
        { x: cx - 88, y: cy + 5, anc: "end",    rx: cx - 88, ry: cy + 22 },
      ];
      slots.forEach((k, i) => {
        const gr = GROUPS[k], p = pos[i];
        svgText(g, p.x, p.y, gr.label, { "text-anchor": p.anc, fill: gr.col, "font-size": 19, "font-weight": 900 });
        svgText(g, p.rx, p.ry, `#${gr.rank}`, { "text-anchor": p.anc, fill: "#93a7c4", "font-size": 11.5, "font-weight": 800 });
      });

      const cfg = fischerRS(slots, RANKS);
      const same = cfg === START_CFG;
      cfgOut.textContent = `(${cfg})`;
      cfgOut.style.color = cfg === "R" ? "#f4b942" : "#44d1b6";
      statOut.textContent = same ? "Same molecule (legal)" : "Inverted! (enantiomer)";
      statOut.style.color = same ? "#5bd6a2" : "#ff6f6f";
      tag.textContent = `Current: (${cfg})-lactic acid`;
      note.innerHTML = `<h4>What just happened</h4><p>${lastMsg}</p>`;
    }

    document.getElementById("fRot90").addEventListener("click", () => {
      slots = [slots[3], slots[0], slots[1], slots[2]];
      lastMsg = "Rotated 90° clockwise in the plane: vertical dashes turned into horizontal wedges, which physically inverted the 3D centre!";
      draw();
    });
    document.getElementById("fRot180").addEventListener("click", () => {
      slots = [slots[2], slots[3], slots[0], slots[1]];
      lastMsg = "Rotated 180° in the plane: vertical stays vertical, horizontal stays horizontal — exact same 3D molecule.";
      draw();
    });
    document.getElementById("fSwap").addEventListener("click", () => {
      const tmp = slots[1]; slots[1] = slots[3]; slots[3] = tmp;
      lastMsg = "Swapped the left and right groups (1 swap = odd permutation) → inverted the stereocentre to its enantiomer.";
      draw();
    });
    document.getElementById("fCycle").addEventListener("click", () => {
      slots = [slots[0], slots[3], slots[1], slots[2]];
      lastMsg = "Held top fixed and rotated the other three groups (equivalent to 2 swaps, an even permutation) → preserves the exact same molecule!";
      draw();
    });
    document.getElementById("fReset").addEventListener("click", () => {
      slots = [...INIT];
      lastMsg = "Reset to original (R)-lactic acid.";
      draw();
    });
    draw();
  })();

  // ---------- Authentic 3D-projected 4C1 pyranose chair (zero collisions!) ----------
  (function () {
    const svg = document.getElementById("sugSvg");
    const cap = document.getElementById("sugCap");
    const W = 660, H = 360;
    svg.setAttribute("viewBox", `0 0 ${W} ${H}`);

    // Project real 3D 4C1 chair vertices with classic textbook chair viewing angle:
    // yaw=-15°, pitch=14° spreads C4..C1 cleanly across X with long parallel C5–O & C3–C2 seat bonds!
    const verts = pyranoseChair();
    const cam = q.view(-15, 14);
    const proj = (p) => {
      const r = q.apply(cam, p);
      return [W / 2 + r[0] * 86, 188 - r[1] * 86];
    };

    const SUGARS = {
      beta: {
        name: "β-D-glucopyranose (64% in water · all equatorial)",
        C1: "eq", C2: "eq", C3: "eq", C4: "eq", hi: null,
        cap: "Projected from a ⁴C₁ chair: C4, C2 and O pucker UP while C5, C3 and C1 pucker DOWN. Every non-H substituent — C1–OH (eq up), C2–OH (eq down), C3–OH (eq up), C4–OH (eq down) and C5–CH₂OH (eq up) — sits equatorial with no 1,3-diaxial clashes.",
      },
      alpha: {
        name: "α-D-glucopyranose (36% in water · C1 anomer)",
        C1: "ax", C2: "eq", C3: "eq", C4: "eq", hi: "C1",
        cap: "Only C1 flipped: its –OH now points straight down (axial). α- and β-D-glucose are C1 anomers — diastereomers that interconvert via the open chain (mutarotation).",
      },
      gal: {
        name: "β-D-galactopyranose (C4 epimer of glucose)",
        C1: "eq", C2: "eq", C3: "eq", C4: "ax", hi: "C4",
        cap: "Flip just C4–OH from equatorial-down to axial-UP and glucose becomes galactose — a C4 epimer. That single stereocentre flip is the whole difference between lactose (Gal-β(1→4)-Glc) and cellobiose (Glc-β(1→4)-Glc).",
      },
      man: {
        name: "β-D-mannopyranose (C2 epimer of glucose)",
        C1: "eq", C2: "ax", C3: "eq", C4: "eq", hi: "C2",
        cap: "Flip just C2–OH from equatorial-down to axial-UP and glucose becomes mannose — a C2 epimer.",
      },
    };

    function draw(key) {
      const s = SUGARS[key];
      svg.innerHTML = "";
      const g = el("g", {}, svg);

      svgText(g, W / 2, 26, s.name, { "text-anchor": "middle", fill: "#f4b942", "font-size": 16, "font-weight": 900 });

      const R = verts.map((vt) => proj(vt.p));
      // Draw ring bonds (thicken front C2-C3 edge slightly for crisp 3D depth)
      for (let i = 0; i < 6; i++) {
        const a = R[i], b = R[(i + 1) % 6];
        const front = i === 2;
        el("line", { x1: a[0], y1: a[1], x2: b[0], y2: b[1], stroke: "#eef4ff", "stroke-width": front ? 6 : 4, "stroke-linecap": "round" }, g);
      }

      // Ring oxygen circle (index 0)
      el("circle", { cx: R[0][0], cy: R[0][1], r: 14, fill: "#ff6f6f", stroke: "#09101d", "stroke-width": 2.5 }, g);
      svgText(g, R[0][0], R[0][1] + 5, "O", { "text-anchor": "middle", fill: "#09101d", "font-size": 13.5, "font-weight": 900 });

      // Centroid of ring for clean inward carbon labels (away from outward/axial bonds!)
      const cen = [R.reduce((t, p) => t + p[0], 0) / 6, R.reduce((t, p) => t + p[1], 0) / 6];

      // Draw substituents on C1..C5 from true 3D axDir / eqDir vectors
      const SUBS = [
        { idx: 1, id: "C1", mode: s.C1, lbl: "OH" },
        { idx: 2, id: "C2", mode: s.C2, lbl: "OH" },
        { idx: 3, id: "C3", mode: s.C3, lbl: "OH" },
        { idx: 4, id: "C4", mode: s.C4, lbl: "OH" },
        { idx: 5, id: "C5", mode: "eq", lbl: "CH₂OH" },
      ];

      SUBS.forEach((sb) => {
        const vt = verts[sb.idx];
        const dir3 = sb.mode === "ax" ? vt.axDir : vt.eqDir;
        const len = sb.id === "C5" ? 1.05 : 1.02;
        const tip = proj(v.add(vt.p, v.mul(dir3, len)));
        const base = R[sb.idx];
        const isHi = s.hi === sb.id;
        const col = isHi ? "#ff6f6f" : "#44d1b6";
        el("line", { x1: base[0], y1: base[1], x2: tip[0], y2: tip[1], stroke: col, "stroke-width": isHi ? 4.8 : 3.5, "stroke-linecap": "round" }, g);

        // Place substituent text cleanly beyond tip along the bond vector
        const dx = tip[0] - base[0], dy = tip[1] - base[1];
        const dlen = Math.hypot(dx, dy) || 1;
        const ux = dx / dlen, uy = dy / dlen;
        const anc = ux > 0.35 ? "start" : ux < -0.35 ? "end" : "middle";
        const tx = tip[0] + ux * 12;
        const ty = tip[1] + uy * 14 + (Math.abs(uy) < 0.35 ? 4 : uy > 0 ? 5 : 0);
        const dirWord = sb.mode === "ax" ? (vt.up ? "ax ↑" : "ax ↓") : (vt.up ? "eq ↓" : "eq ↑");
        svgText(g, tx, ty, `${sb.lbl} (${dirWord})`, { "text-anchor": anc, fill: col, "font-size": 13.5, "font-weight": 900 });

        // Carbon number placed cleanly toward ring interior (never intersecting bond!)
        const ix = base[0] + (cen[0] - base[0]) * 0.28;
        const iy = base[1] + (cen[1] - base[1]) * 0.28 + 4;
        svgText(g, ix, iy, sb.id, { "text-anchor": "middle", fill: "#93a7c4", "font-size": 11, "font-weight": 800 });
      });

      svgText(g, W / 2, H - 10, "⁴C₁ chair: C4, C2, O pucker UP · C5, C3, C1 pucker DOWN", { "text-anchor": "middle", fill: "#93a7c4", "font-size": 12, "font-weight": 700 });
      cap.textContent = s.cap;
    }

    const seg = document.getElementById("sugPick");
    seg.querySelectorAll("button").forEach((b) =>
      b.addEventListener("click", () => {
        seg.querySelectorAll("button").forEach((x) => x.setAttribute("aria-pressed", x === b));
        draw(b.dataset.s);
      })
    );
    draw("beta");
  })();
})();
