/* Chapter 5 — Multiple stereocentres, diastereomers & meso compounds:
   meso-tartaric hero, A vs B tartaric explorer with fold-to-eclipsed symmetry
   plane check, interactive Fischer projection legal/illegal move lab,
   and glucose epimer/anomer chair diagram. */
(function () {
  "use strict";
  const { Viewer, twoCentre, q, el, svgText, ease, reduceMotion } = IK;

  // Tartaric acid group orderings at C2 and C3:
  // twoCentre puts C2 at -x with groups at Newman [0°, 120°, 240°] and C3 at +x with [phi, phi+120°, phi+240°].
  // Let's derive exact R/S dynamically via twoCentre() so labels can never mismatch!
  // On C2 (front, looking -x -> +x):
  //   ["COOH", "OH", "H"] vs ["COOH", "H", "OH"] give opposite configs at C2.
  // On C3 (back):
  //   ["COOH", "OH", "H"] vs ["COOH", "H", "OH"] give opposite configs at C3.
  // Probe once at startup to map "RR", "SS", "RS", "SR" deterministically!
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

    let phi = 180; // start in staggered anti pose; fold -> 0° eclipsed to reveal mirror plane!
    let anim = null;

    const vA = new Viewer(document.getElementById("tartA"), { orient: q.view(-26, 18), extent: 3.2 });
    const vB = new Viewer(document.getElementById("tartB"), {
      orient: q.view(-26, 18), extent: 3.2,
      onFrame() {
        if (!anim) return false;
        const p = Math.min(1, (performance.now() - anim.t0) / 1000);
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
      vB.dirty = true;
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

    // 4 slots on the Fischer cross: [top (dash), right (wedge), bottom (dash), left (wedge)]
    // Lactic acid priorities: OH(1) > COOH(2) > CH3(3) > H(4)
    // With top=COOH(2), right=H(4), bottom=CH3(3), left=OH(1):
    // H(4) is on a horizontal wedge (pointing TOWARDS viewer).
    // 1(left) -> 2(top) -> 3(bottom) goes clockwise in the plane; since #4 is on a wedge, flip -> (S)!
    // Wait: let's set starting state to (R)-lactic acid: top=COOH(2), right=OH(1), bottom=CH3(3), left=H(4):
    // 1(right) -> 2(top) -> 3(bottom) is anticlockwise; since #4 is on a wedge (left), flip -> (R)!
    const GROUPS = {
      OH:   { label: "OH",   rank: 1, col: "#ff6f6f" },
      COOH: { label: "COOH", rank: 2, col: "#ff8fc7" },
      Me:   { label: "CH₃",  rank: 3, col: "#f4b942" },
      H:    { label: "H",    rank: 4, col: "#e9eff9" },
    };

    const INIT = ["COOH", "OH", "Me", "H"]; // [top, right, bottom, left]
    let slots = [...INIT];
    let lastMsg = "Start: horizontal bonds (left/right) are wedges coming out towards you; vertical bonds (top/bottom) are dashes going away.";

    // Exact 3D R/S of any Fischer cross [top, right, bottom, left]:
    // top    = (0, +1, -1)  (dash)
    // right  = (+1, 0, +1)  (wedge)
    // bottom = (0, -1, -1)  (dash)
    // left   = (-1, 0, +1)  (wedge)
    const FISCH_PTS = [[0, 1, -1], [1, 0, 1], [0, -1, -1], [-1, 0, 1]];
    function fischerRS(sl) {
      const byR = [0, 0, 0, 0];
      sl.forEach((k, i) => { byR[GROUPS[k].rank - 1] = FISCH_PTS[i]; });
      return IK.assignRS(byR[0], byR[1], byR[2], byR[3]);
    }
    const START_CFG = fischerRS(INIT);

    function draw() {
      const S = 300, c = S / 2;
      svg.setAttribute("viewBox", `0 0 ${S} ${S}`);
      svg.innerHTML = "";
      const g = el("g", {}, svg);

      // Wedge horizontal bonds (pointing towards viewer)
      el("polygon", { points: `${c},${c} ${c - 86},${c - 10} ${c - 86},${c + 10}`, fill: "#44d1b644", stroke: "#44d1b6", "stroke-width": 2 }, g);
      el("polygon", { points: `${c},${c} ${c + 86},${c - 10} ${c + 86},${c + 10}`, fill: "#44d1b644", stroke: "#44d1b6", "stroke-width": 2 }, g);
      // Dashed vertical bonds (pointing away)
      el("line", { x1: c, y1: c - 10, x2: c, y2: c - 86, stroke: "#8a9db8", "stroke-width": 5, "stroke-dasharray": "6 5" }, g);
      el("line", { x1: c, y1: c + 10, x2: c, y2: c + 86, stroke: "#8a9db8", "stroke-width": 5, "stroke-dasharray": "6 5" }, g);
      // Centre carbon
      el("circle", { cx: c, cy: c, r: 9, fill: "#eef4ff", stroke: "#09101d", "stroke-width": 2.5 }, g);

      const pos = [[c, 42], [260, c + 5], [c, 268], [40, c + 5]];
      slots.forEach((k, i) => {
        const gr = GROUPS[k];
        svgText(g, pos[i][0], pos[i][1], gr.label, { "text-anchor": "middle", fill: gr.col, "font-size": 19, "font-weight": 900 });
        svgText(g, pos[i][0], pos[i][1] + 15, `#${gr.rank}`, { "text-anchor": "middle", fill: "#8a9db8", "font-size": 11, "font-weight": 800 });
      });

      svgText(g, c, 294, "teal wedges = towards you · grey dashes = away", { "text-anchor": "middle", fill: "#8a9db8", "font-size": 11, "font-weight": 700 });

      const cfg = fischerRS(slots);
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
      // hold top (0), cycle right -> bottom -> left -> right (an even permutation = 2 swaps!)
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

  // ---------- Sugars: glucose anomers & epimers ----------
  (function () {
    const svg = document.getElementById("sugSvg");
    const cap = document.getElementById("sugCap");
    const W = 620, H = 260;
    svg.setAttribute("viewBox", `0 0 ${W} ${H}`);

    // Classic pyranose chair coordinates (ring O at top-right, C1 right, C2 bottom-right, C3 bottom-left, C4 left, C5 top-left)
    const RING = {
      O:  [380, 96],
      C1: [452, 134],
      C2: [374, 174],
      C3: [248, 150],
      C4: [176, 114],
      C5: [254, 74],
    };

    const SUGARS = {
      beta: {
        name: "β-D-glucopyranose (64% in water)",
        c1: "eq", c2: "eq", c3: "eq", c4: "eq", hi: null,
        cap: "Every single non-hydrogen substituent (C1–OH, C2–OH, C3–OH, C4–OH and C5–CH₂OH) sits equatorial! That zero-1,3-diaxial-clash geometry is why glucose is the favourite fuel and building block of life.",
      },
      alpha: {
        name: "α-D-glucopyranose (36% in water · C1 anomer)",
        c1: "ax", c2: "eq", c3: "eq", c4: "eq", hi: "C1",
        cap: "Only C1 flipped: its –OH now points straight down (axial). α- and β-D-glucose are C1 anomers — diastereomers that interconvert via the open chain (mutarotation).",
      },
      gal: {
        name: "β-D-galactopyranose (C4 epimer of glucose)",
        c1: "eq", c2: "eq", c3: "eq", c4: "ax", hi: "C4",
        cap: "Flip just C4–OH from equatorial to axial (up) and glucose becomes galactose — a C4 epimer. That single stereocentre flip is the whole difference between milk sugar (lactose) and malt sugar (maltose).",
      },
      man: {
        name: "β-D-mannopyranose (C2 epimer of glucose)",
        c1: "eq", c2: "ax", c3: "eq", c4: "eq", hi: "C2",
        cap: "Flip just C2–OH from equatorial to axial (up) and glucose becomes mannose — a C2 epimer.",
      },
    };

    function draw(key) {
      const s = SUGARS[key];
      svg.innerHTML = "";
      const g = el("g", {}, svg);
      const order = ["O", "C1", "C2", "C3", "C4", "C5"];
      for (let i = 0; i < 6; i++) {
        const a = RING[order[i]], b = RING[order[(i + 1) % 6]];
        el("line", { x1: a[0], y1: a[1], x2: b[0], y2: b[1], stroke: "#eef4ff", "stroke-width": 4.5, "stroke-linecap": "round" }, g);
      }
      // Ring O badge
      el("circle", { cx: RING.O[0], cy: RING.O[1], r: 15, fill: "#ff6f6f", stroke: "#09101d", "stroke-width": 2.5 }, g);
      svgText(g, RING.O[0], RING.O[1] + 5, "O", { "text-anchor": "middle", fill: "#09101d", "font-size": 14, "font-weight": 900 });

      // C5 equatorial CH2OH (up-left)
      el("line", { x1: RING.C5[0], y1: RING.C5[1], x2: RING.C5[0] - 28, y2: RING.C5[1] - 40, stroke: "#44d1b6", "stroke-width": 3.5, "stroke-linecap": "round" }, g);
      svgText(g, RING.C5[0] - 32, RING.C5[1] - 46, "CH₂OH (eq)", { "text-anchor": "end", fill: "#44d1b6", "font-size": 13, "font-weight": 800 });

      // Substituent vectors [axVec, eqVec] for C1..C4
      const VECS = {
        C1: { ax: [0, 52], eq: [56, -16] },
        C2: { ax: [0, -50], eq: [50, 34] },
        C3: { ax: [0, 52], eq: [-54, 18] },
        C4: { ax: [0, -52], eq: [-56, 12] },
      };

      ["C1", "C2", "C3", "C4"].forEach((cid) => {
        const pos = s[cid.toLowerCase()];
        const [dx, dy] = VECS[cid][pos];
        const base = RING[cid];
        const tip = [base[0] + dx, base[1] + dy];
        const isHi = s.hi === cid;
        const col = isHi ? "#ff6f6f" : "#44d1b6";
        el("line", { x1: base[0], y1: base[1], x2: tip[0], y2: tip[1], stroke: col, "stroke-width": isHi ? 5 : 3.5, "stroke-linecap": "round" }, g);
        const anc = dx > 12 ? "start" : dx < -12 ? "end" : "middle";
        const tx = tip[0] + (dx > 12 ? 7 : dx < -12 ? -7 : 0);
        const ty = tip[1] + (dy > 20 ? 16 : dy < -20 ? -8 : 5);
        svgText(g, tx, ty, `OH (${pos})`, { "text-anchor": anc, fill: col, "font-size": 14, "font-weight": 900 });
        svgText(g, base[0], base[1] + (cid === "C2" || cid === "C3" ? 18 : -11), cid, { "text-anchor": "middle", fill: "#8a9db8", "font-size": 11, "font-weight": 800 });
      });

      svgText(g, W / 2, 24, s.name, { "text-anchor": "middle", fill: "#f4b942", "font-size": 16, "font-weight": 900 });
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
