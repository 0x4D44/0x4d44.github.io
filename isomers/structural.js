/* Chapter 2 — Constitutional isomers & tautomers: C4H10O / C5H12 / C3H6O 3D+2D
   gallery, interactive IHD calculator, and chemically accurate keto-enol
   tautomerism animator (acetone, central-CH2 acetylacetone, 6-ring phenol). */
(function () {
  "use strict";
  const { Viewer, q, el, svgText, ihd, ease, reduceMotion } = IK;

  function chainModel(coords, bonds, els) {
    const atoms = coords.map((p, i) => ({ el: els[i], p, label: els[i] }));
    const cx = atoms.reduce((s, a) => s + a.p[0], 0) / atoms.length;
    const cy = atoms.reduce((s, a) => s + a.p[1], 0) / atoms.length;
    const cz = atoms.reduce((s, a) => s + a.p[2], 0) / atoms.length;
    atoms.forEach((a) => { a.p = [a.p[0] - cx, a.p[1] - cy, a.p[2] - cz]; });
    return { atoms, bonds };
  }

  const GALLERY = {
    C4H10O: [
      {
        name: "butan-1-ol", kind: "1° alcohol (chain / positional)", bp: "118 °C",
        why: "Straight chain with –OH at C1: strong H-bonding + large surface area → highest boiling point.",
        m: chainModel([[-2.2, -0.4, 0], [-0.9, 0.4, 0.2], [0.4, -0.4, -0.1], [1.7, 0.4, 0.1], [2.85, -0.25, 0], [3.55, 0.3, 0.25]],
          [[0, 1], [1, 2], [2, 3], [3, 4], [4, 5]], ["C", "C", "C", "C", "O", "H"]),
        lines: [[40, 145, 95, 105], [95, 105, 150, 145], [150, 145, 205, 105], [205, 105, 255, 138]],
        tags: [[274, 146, "OH", "#ff6f6f"]],
      },
      {
        name: "butan-2-ol", kind: "2° alcohol (positional; also chiral!)", bp: "100 °C",
        why: "Move –OH from C1 to C2: slightly more compact, lower bp — and C2 now has 4 different groups (chiral!).",
        m: chainModel([[-2.0, -0.4, 0], [-0.7, 0.4, 0.15], [0.6, -0.4, -0.15], [1.9, 0.4, 0.1], [-0.7, 1.55, -0.55], [-0.1, 2.15, -0.2]],
          [[0, 1], [1, 2], [2, 3], [1, 4], [4, 5]], ["C", "C", "C", "C", "O", "H"]),
        lines: [[55, 150, 115, 110], [115, 110, 175, 150], [175, 150, 235, 110], [115, 110, 115, 58]],
        tags: [[115, 48, "OH", "#ff6f6f"], [115, 134, "*", "#f4b942"]],
      },
      {
        name: "2-methylpropan-1-ol", kind: "1° alcohol (chain isomer)", bp: "108 °C",
        why: "Branched carbon backbone (isobutyl) with –OH on the end.",
        m: chainModel([[-1.7, 0.85, 0.3], [-1.7, -0.85, -0.3], [-0.5, 0, 0], [0.9, 0.35, 0.15], [2.0, -0.35, -0.1], [2.7, 0.2, 0.25]],
          [[0, 2], [1, 2], [2, 3], [3, 4], [4, 5]], ["C", "C", "C", "C", "O", "H"]),
        lines: [[65, 80, 120, 120], [65, 165, 120, 120], [120, 120, 185, 120], [185, 120, 235, 92]],
        tags: [[256, 94, "OH", "#ff6f6f"]],
      },
      {
        name: "2-methylpropan-2-ol (t-BuOH)", kind: "3° alcohol (chain + positional)", bp: "82 °C",
        why: "Nearly spherical tert-butyl core: melts at 25 °C (solid on a cool day) yet boils 36 °C below butan-1-ol.",
        m: chainModel([[0, 0, 0], [-1.35, -0.6, 0.5], [1.35, -0.6, 0.5], [0, -0.6, -1.4], [0, 1.42, 0], [0.85, 1.85, 0.1]],
          [[0, 1], [0, 2], [0, 3], [0, 4], [4, 5]], ["C", "C", "C", "C", "O", "H"]),
        lines: [[150, 120, 90, 160], [150, 120, 210, 160], [150, 120, 150, 182], [150, 120, 150, 62]],
        tags: [[150, 50, "OH", "#ff6f6f"]],
      },
      {
        name: "diethyl ether", kind: "ether (functional-group isomer)", bp: "35 °C",
        why: "No O–H bond → no H-bond donor! Boils 83 °C below butan-1-ol despite identical formula and mass.",
        m: chainModel([[-2.5, -0.4, 0], [-1.2, 0.4, 0.15], [0, -0.35, 0], [1.2, 0.4, -0.15], [2.5, -0.4, 0]],
          [[0, 1], [1, 2], [2, 3], [3, 4]], ["C", "C", "O", "C", "C"]),
        lines: [[45, 145, 95, 105], [95, 105, 136, 134], [164, 134, 205, 105], [205, 105, 255, 145]],
        tags: [[150, 146, "O", "#ff6f6f"]],
      },
      {
        name: "methyl propyl ether", kind: "ether (metamer of diethyl ether)", bp: "39 °C",
        why: "Classic metamer: same ether group, split 1+3 carbons instead of 2+2.",
        m: chainModel([[-2.4, 0.35, 0], [-1.25, -0.35, 0.1], [0, 0.4, -0.1], [1.3, -0.35, 0.15], [2.6, 0.35, 0]],
          [[0, 1], [1, 2], [2, 3], [3, 4]], ["C", "O", "C", "C", "C"]),
        lines: [[48, 110, 86, 136], [112, 136, 155, 108], [155, 108, 205, 145], [205, 145, 255, 110]],
        tags: [[99, 147, "O", "#ff6f6f"]],
      },
      {
        name: "methyl isopropyl ether", kind: "ether (branched metamer)", bp: "31 °C",
        why: "Branched ether — the lowest-boiling isomer of all seven C₄H₁₀O compounds.",
        m: chainModel([[-2.1, 0.25, 0], [-0.95, -0.4, 0], [0.35, 0.3, 0], [1.45, 1.05, 0.55], [1.45, -0.45, -0.75]],
          [[0, 1], [1, 2], [2, 3], [2, 4]], ["C", "O", "C", "C", "C"]),
        lines: [[55, 115, 96, 142], [122, 142, 170, 115], [170, 115, 225, 80], [170, 115, 225, 155]],
        tags: [[109, 152, "O", "#ff6f6f"]],
      },
    ],
    C5H12: [
      {
        name: "pentane", kind: "straight chain (n-alkane)", bp: "36 °C",
        why: "Unbranched 5-carbon chain: longest surface contact, strongest London dispersion forces.",
        m: chainModel([[-2.6, -0.4, 0], [-1.3, 0.45, 0.1], [0, -0.4, -0.1], [1.3, 0.45, 0.1], [2.6, -0.4, 0]],
          [[0, 1], [1, 2], [2, 3], [3, 4]], ["C", "C", "C", "C", "C"]),
        lines: [[40, 140, 95, 100], [95, 100, 150, 140], [150, 140, 205, 100], [205, 100, 260, 140]],
        tags: [],
      },
      {
        name: "2-methylbutane (isopentane)", kind: "singly branched chain", bp: "28 °C",
        why: "One branch cuts surface contact — boils 8 °C lower than pentane.",
        m: chainModel([[-1.9, 0.85, 0.2], [-1.9, -0.85, -0.2], [-0.65, 0, 0], [0.7, 0.45, 0.15], [2.0, -0.35, -0.1]],
          [[0, 2], [1, 2], [2, 3], [3, 4]], ["C", "C", "C", "C", "C"]),
        lines: [[65, 80, 120, 120], [65, 165, 120, 120], [120, 120, 185, 120], [185, 120, 238, 155]],
        tags: [],
      },
      {
        name: "2,2-dimethylpropane (neopentane)", kind: "doubly branched (tetrahedral)", bp: "10 °C",
        why: "A tight ball of four methyls around one central carbon: a gas on a mild afternoon!",
        m: chainModel([[0, 0, 0], [0, 1.54, 0], [1.45, -0.51, 0], [-0.73, -0.51, 1.26], [-0.73, -0.51, -1.26]],
          [[0, 1], [0, 2], [0, 3], [0, 4]], ["C", "C", "C", "C", "C"]),
        lines: [[150, 120, 150, 58], [150, 120, 150, 182], [150, 120, 88, 120], [150, 120, 212, 120]],
        tags: [],
      },
    ],
    C3H6O: [
      {
        name: "propanone (acetone)", kind: "ketone (IHD = 1: C=O)", bp: "56 °C",
        why: "Polar carbonyl in the middle of the chain; classic solvent.",
        m: chainModel([[-1.35, -0.65, 0], [0, 0.1, 0], [1.35, -0.65, 0], [0, 1.35, 0]],
          [[0, 1], [1, 2], [1, 3, { order: 2 }]], ["C", "C", "C", "O"]),
        lines: [[85, 160, 150, 120], [150, 120, 215, 160], [146, 120, 146, 70], [154, 120, 154, 70]],
        tags: [[150, 56, "O", "#ff6f6f"]],
      },
      {
        name: "propanal", kind: "aldehyde (functional-group isomer)", bp: "49 °C",
        why: "Same C=O, now at the end of the chain — easily oxidised to propanoic acid, unlike acetone.",
        m: chainModel([[-1.8, -0.45, 0.1], [-0.5, 0.35, -0.1], [0.85, -0.35, 0], [1.9, 0.35, 0], [0.95, -1.42, 0]],
          [[0, 1], [1, 2], [2, 3, { order: 2 }], [2, 4]], ["C", "C", "C", "O", "H"]),
        lines: [[65, 150, 125, 108], [125, 108, 185, 148], [182, 144, 232, 112], [188, 152, 238, 120]],
        tags: [[248, 114, "O", "#ff6f6f"]],
      },
      {
        name: "oxetane", kind: "4-membered cyclic ether (ring–chain)", bp: "48 °C",
        why: "No double bond at all! The single IHD unit goes into closing a 4-membered ring.",
        m: chainModel([[-0.76, -0.76, 0.1], [0.76, -0.76, -0.1], [0.74, 0.74, 0.1], [-0.74, 0.74, -0.1]],
          [[0, 1], [1, 2], [2, 3], [3, 0]], ["C", "C", "C", "O"]),
        lines: [[110, 158, 190, 158], [190, 158, 190, 82], [190, 82, 128, 82], [110, 158, 110, 100]],
        tags: [[110, 86, "O", "#ff6f6f"]],
      },
      {
        name: "prop-2-en-1-ol (allyl alcohol)", kind: "alkenol (functional-group)", bp: "97 °C",
        why: "IHD = 1 spent on a C=C double bond instead of C=O, leaving an –OH group that H-bonds strongly.",
        m: chainModel([[-1.95, -0.25, 0], [-0.65, 0.25, 0], [0.65, -0.45, 0.15], [1.85, 0.25, -0.1], [2.55, -0.3, 0.2]],
          [[0, 1, { order: 2 }], [1, 2], [2, 3], [3, 4]], ["C", "C", "C", "O", "H"]),
        lines: [[55, 138, 115, 105], [60, 146, 120, 113], [118, 109, 180, 145], [180, 145, 230, 112]],
        tags: [[250, 114, "OH", "#ff6f6f"]],
      },
    ],
  };

  // ---------- hero cycling through C4H10O (pauses on drag/hidden, explicit Next button) ----------
  (function () {
    const tag = document.getElementById("heroCTag");
    const list = GALLERY.C4H10O;
    let i = 0;
    let autoCycle = !reduceMotion();
    const view = new Viewer(document.getElementById("heroConstit"), {
      orient: q.view(-15, 18), autoSpin: 0.4, extent: 3.4,
      onUserDrag: () => { autoCycle = false; },
    });
    const show = () => {
      const it = list[i];
      view.setModel(it.m.atoms, it.m.bonds);
      tag.textContent = `C₄H₁₀O · ${it.name} (bp ${it.bp})`;
    };
    show();
    const advance = () => { i = (i + 1) % list.length; show(); };
    if (autoCycle) {
      setInterval(() => {
        if (autoCycle && view.isIdle() && !document.hidden) advance();
      }, 3600);
    }
    document.getElementById("heroNext").addEventListener("click", () => {
      autoCycle = false;
      advance();
    });
  })();

  // ---------- interactive isomer gallery ----------
  (function () {
    const picks = document.getElementById("galPicks");
    const svg = document.getElementById("gal2d");
    const tag = document.getElementById("galTag");
    const kOut = document.getElementById("galKind"), bOut = document.getElementById("galBp"), wOut = document.getElementById("galWhy");
    const view = new Viewer(document.getElementById("gal3d"), { orient: q.view(-16, 18), extent: 3.5 });
    let curF = "C4H10O", curIdx = 0;

    function draw2D(item) {
      svg.setAttribute("viewBox", "0 0 300 220");
      svg.innerHTML = "";
      const g = el("g", {}, svg);
      item.lines.forEach(([x1, y1, x2, y2]) => {
        el("line", { x1, y1, x2, y2, stroke: "#eef4ff", "stroke-width": 4, "stroke-linecap": "round" }, g);
      });
      item.tags.forEach(([x, y, txt, col]) => {
        svgText(g, x, y, txt, { "text-anchor": "middle", fill: col, "font-size": 20, "font-weight": 900 });
      });
      svgText(g, 150, 206, item.name, { "text-anchor": "middle", fill: "#93a7c4", "font-size": 14, "font-weight": 800 });
    }

    function showItem() {
      const item = GALLERY[curF][curIdx];
      view.setModel(item.m.atoms, item.m.bonds);
      draw2D(item);
      tag.textContent = item.name;
      kOut.textContent = item.kind;
      bOut.textContent = item.bp;
      wOut.textContent = item.why;
      picks.querySelectorAll("button").forEach((b, i) => b.setAttribute("aria-pressed", i === curIdx));
    }

    function buildPicks() {
      picks.innerHTML = "";
      GALLERY[curF].forEach((it, i) => {
        const b = document.createElement("button");
        b.type = "button";
        b.className = "btn";
        b.textContent = it.name;
        b.setAttribute("aria-pressed", i === curIdx);
        b.addEventListener("click", () => { curIdx = i; showItem(); });
        picks.appendChild(b);
      });
      showItem();
    }

    const seg = document.getElementById("galForm");
    seg.querySelectorAll("button").forEach((b) =>
      b.addEventListener("click", () => {
        seg.querySelectorAll("button").forEach((x) => x.setAttribute("aria-pressed", x === b));
        curF = b.dataset.f;
        curIdx = 0;
        buildPicks();
      })
    );
    buildPicks();
  })();

  // ---------- IHD calculator ----------
  (function () {
    const state = { C: 4, H: 6, N: 0, O: 1, X: 0 };
    const grid = document.getElementById("ihdGrid");
    const fOut = document.getElementById("ihdFormula"), vOut = document.getElementById("ihdVal");
    const bOut = document.getElementById("ihdBudget"), nOut = document.getElementById("ihdNote");
    const LABELS = [
      ["C", "Carbon (C)", "Carbon", 1, 20],
      ["H", "Hydrogen (H)", "Hydrogen", 0, 42],
      ["O", "Oxygen (O)", "Oxygen", 0, 8],
      ["N", "Nitrogen (N)", "Nitrogen", 0, 6],
      ["X", "Halogen (X)", "Halogen", 0, 8],
    ];
    const sub = (k) => String(k).split("").map((d) => "₀₁₂₃₄₅₆₇₈₉"[+d]).join("");

    function update() {
      const val = ihd(state);
      let form = `C${state.C > 1 ? sub(state.C) : ""}`;
      if (state.H) form += `H${state.H > 1 ? sub(state.H) : ""}`;
      if (state.N) form += `N${state.N > 1 ? sub(state.N) : ""}`;
      if (state.O) form += `O${state.O > 1 ? sub(state.O) : ""}`;
      if (state.X) form += `X${state.X > 1 ? sub(state.X) : ""}`;
      fOut.textContent = form;
      const isHalf = Math.abs(val - Math.round(val)) > 1e-6;
      if (val < 0 || isHalf) {
        vOut.textContent = val.toFixed(1) + " (impossible)";
        vOut.style.color = "#ff6f6f";
        bOut.textContent = isHalf ? "Odd valence total — nitrogen rule violated for a neutral molecule" : "Too many hydrogens for this many carbons";
        nOut.textContent = "Neutral closed-shell molecules always have a whole-number IHD ≥ 0. Notice that adding O never changes IHD.";
      } else {
        const d = Math.round(val);
        vOut.textContent = String(d);
        vOut.style.color = d === 0 ? "#5bd6a2" : "#f4b942";
        const ideas = [];
        if (d === 0) ideas.push("saturated acyclic (no rings, no multiple bonds)");
        if (d === 1) ideas.push("1 double bond OR 1 ring");
        if (d === 2) ideas.push("1 triple bond, OR 2 double bonds, OR 1 ring + 1 double bond, OR 2 rings");
        if (d === 3) ideas.push("3 π bonds/rings in any combination (e.g. alkyne + ring, triene)");
        if (d >= 4) ideas.push(`≥4 rings + π bonds${state.C >= 6 ? " — enough for a benzene ring (4) + " + (d - 4) + " more" : ""}`);
        bOut.textContent = ideas[0];
        nOut.textContent = `Calculation: ${state.C} − (${state.H} + ${state.X})/2 + ${state.N}/2 + 1 = ${d}. (Oxygen count ${state.O} drops out.)`;
      }
    }

    LABELS.forEach(([k, label, ariaName, min, max]) => {
      const box = document.createElement("div");
      box.className = "num-box";
      box.innerHTML = `<span class="num-label">${label}</span><div class="row"><button type="button" aria-label="Decrease ${ariaName}">−</button><output aria-label="${ariaName} count">${state[k]}</output><button type="button" aria-label="Increase ${ariaName}">+</button></div>`;
      const [dec, out, inc] = [box.querySelectorAll("button")[0], box.querySelector("output"), box.querySelectorAll("button")[1]];
      dec.addEventListener("click", () => { state[k] = Math.max(min, state[k] - 1); out.textContent = state[k]; update(); });
      inc.addEventListener("click", () => { state[k] = Math.min(max, state[k] + 1); out.textContent = state[k]; update(); });
      grid.appendChild(box);
    });
    update();
  })();

  // ---------- chemically exact keto-enol tautomerism animator ----------
  (function () {
    const svg = document.getElementById("tautSvg");
    const slider = document.getElementById("tautS");
    const btn = document.getElementById("tautFlip");
    const cap = document.getElementById("tautCap");
    const W = 720, H = 296;
    svg.setAttribute("viewBox", `0 0 ${W} ${H}`);

    const SYSTEMS = {
      acetone: {
        leftLabel: "Keto (acetone) · >99.9999%",
        rightLabel: "Enol (prop-1-en-2-ol) · ~5×10⁻⁷%",
        cap: "The keto bond balance (C=O + C–H) beats the enol balance (C=C + O–H) by roughly 50–75 kJ/mol, so in water acetone has <i>K</i><sub>enol</sub> ≈ 5 × 10<sup>−9</sup> (~1 enol molecule per 200 million keto molecules) — still enough to drive α-halogenation and racemisation.",
      },
      acac: {
        leftLabel: "β-Diketone (acetylacetone) · ~20%",
        rightLabel: "Conjugated chelated enol · ~80%",
        cap: "Enolising the central α-CH₂ between both carbonyls gives a conjugated O=C–CH=C–OH system closed by a 6-membered intramolecular hydrogen bond — tipping equilibrium to ~80% enol in nonpolar solvents.",
      },
      phenol: {
        leftLabel: "Cyclohexa-2,4-dienone · ~0%",
        rightLabel: "Phenol (aromatic enol) · ~100%",
        cap: "Regaining ~150 kJ/mol of benzene aromaticity crushes the C=O advantage completely. Phenol is a permanently aromatic 'locked' enol.",
      },
    };

    let sys = "acetone", t = 0, anim = null, rafId = null;

    function ln(g, a, b, col = "#eef4ff", w = 4.5, op = 1, dash = "") {
      el("line", { x1: a[0], y1: a[1], x2: b[0], y2: b[1], stroke: col, "stroke-width": w, "stroke-linecap": "round", opacity: op, "stroke-dasharray": dash }, g);
    }
    function atom(g, p, lbl, fill, textCol = "#09101d", r = 19) {
      el("circle", { cx: p[0], cy: p[1], r, fill, stroke: "#09101d", "stroke-width": 2.8 }, g);
      svgText(g, p[0], p[1] + 5, lbl, { "text-anchor": "middle", fill: textCol, "font-size": lbl.length > 2 ? 12 : 14, "font-weight": 900 });
    }

    function drawAcetone(g, u) {
      const c1 = [250, 170], c2 = [375, 170], o = [375, 76], c3 = [488, 210];
      const hKeto = [250, 86], hEnol = [445, 76];
      const hx = hKeto[0] + (hEnol[0] - hKeto[0]) * u;
      const hy = hKeto[1] + (hEnol[1] - hKeto[1]) * u - 34 * Math.sin(Math.PI * u);

      ln(g, c1, c2); ln(g, c2, o); ln(g, c2, c3); ln(g, c1, [168, 210]);
      svgText(g, 152, 218, "H₂", { "text-anchor": "end", fill: "#c2d1e8", "font-size": 16, "font-weight": 800 });
      svgText(g, c3[0] + 12, c3[1] + 6, "CH₃", { fill: "#c2d1e8", "font-size": 16, "font-weight": 800 });

      if (1 - u > 0.04) ln(g, [c2[0] + 11, c2[1] - 10], [o[0] + 11, o[1] + 10], "#f4b942", 4.5, 1 - u);
      if (u > 0.04) ln(g, [c1[0] + 12, c1[1] - 11], [c2[0] - 12, c2[1] - 11], "#44d1b6", 4.5, u);
      if (1 - u > 0.04) ln(g, c1, [hx, hy], "#ff8fc7", 3.5, 1 - u, u > 0.1 ? "5 5" : "");
      if (u > 0.04) ln(g, o, [hx, hy], "#ff8fc7", 3.5, u, u < 0.9 ? "5 5" : "");

      atom(g, c1, "Cα", "#4d618a", "#eef4ff");
      atom(g, c2, "C", "#4d618a", "#eef4ff");
      atom(g, o, "O", "#ff6f6f");
      atom(g, [hx, hy], "H", "#ff8fc7", "#09101d", 15);
    }

    function drawAcac(g, u) {
      // Authentic central-CH2 β-diketone -> conjugated 6-membered H-bonded enol:
      // Left carbonyl C2(=O1)–CH3, central Cα(H, H_mig), right carbonyl C4(=O2)–CH3
      // Arranged as a crisp U-shape so O1–H···O2 forms a true 6-membered ring!
      const c2 = [250, 170], o1 = [250, 78], cAlpha = [360, 204], c4 = [470, 170], o2 = [470, 78];
      const mL = [165, 206], mR = [555, 206];
      const hKeto = [360, 128], hEnol = [322, 78];
      const hx = hKeto[0] + (hEnol[0] - hKeto[0]) * u;
      const hy = hKeto[1] + (hEnol[1] - hKeto[1]) * u - 22 * Math.sin(Math.PI * u);

      ln(g, mL, c2); ln(g, c2, o1); ln(g, c2, cAlpha); ln(g, cAlpha, c4); ln(g, c4, o2); ln(g, c4, mR);
      // second static H on central Cα pointing straight down
      ln(g, cAlpha, [360, 238], "#c2d1e8", 3);
      svgText(g, 360, 254, "H", { "text-anchor": "middle", fill: "#c2d1e8", "font-size": 14, "font-weight": 800 });
      svgText(g, mL[0] - 10, mL[1] + 6, "CH₃", { "text-anchor": "end", fill: "#c2d1e8", "font-size": 15, "font-weight": 800 });
      svgText(g, mR[0] + 10, mR[1] + 6, "CH₃", { "text-anchor": "start", fill: "#c2d1e8", "font-size": 15, "font-weight": 800 });

      // Right C4=O2 double bond stays constant (the conjugated acceptor carbonyl!)
      ln(g, [c4[0] + 11, c4[1] - 10], [o2[0] + 11, o2[1] + 10], "#f4b942", 4.2, 1);
      // Left C2=O1 π bond fades out as C2=Cα π bond fades in!
      if (1 - u > 0.04) ln(g, [c2[0] - 11, c2[1] - 10], [o1[0] - 11, o1[1] + 10], "#f4b942", 4.2, 1 - u);
      if (u > 0.04) ln(g, [c2[0] + 10, c2[1] + 14], [cAlpha[0] - 10, cAlpha[1] + 14 - 4], "#44d1b6", 4.5, u);

      // Migrating H bonds: Cα–H breaking, O1–H forming
      if (1 - u > 0.04) ln(g, cAlpha, [hx, hy], "#ff8fc7", 3.2, 1 - u, u > 0.1 ? "5 5" : "");
      if (u > 0.04) ln(g, o1, [hx, hy], "#ff8fc7", 3.2, u, u < 0.9 ? "5 5" : "");

      // True 6-membered intramolecular H-bond O1–H ··· O2=C4!
      if (u > 0.35) {
        const op = (u - 0.35) / 0.65;
        ln(g, [hx + 16, hy], [o2[0] - 20, o2[1]], "#44d1b6", 3, op, "5 5");
        svgText(g, 396, 62, "6-membered H-bond", { "text-anchor": "middle", fill: "#44d1b6", "font-size": 12.5, "font-weight": 800, opacity: op });
      }

      atom(g, c2, "C", "#4d618a", "#eef4ff", 17);
      atom(g, cAlpha, "Cα", "#4d618a", "#eef4ff", 17);
      atom(g, c4, "C", "#4d618a", "#eef4ff", 17);
      atom(g, o1, "O", "#ff6f6f", "#09101d", 17);
      atom(g, o2, "O", "#ff6f6f", "#09101d", 17);
      atom(g, [hx, hy], "H", "#ff8fc7", "#09101d", 14);
    }

    function drawPhenol(g, u) {
      // Authentic 6-membered ring: cyclohexa-2,4-dienone (u=0) -> aromatic phenol (u=1)
      const cx = 360, cy = 166, R = 64;
      // 6 vertices: 0=top (C1=O), 1=top-right (C2=Cα with migrating H), 2=bot-right, 3=bottom, 4=bot-left, 5=top-left
      const P = [];
      for (let k = 0; k < 6; k++) {
        const a = (-90 + k * 60) * Math.PI / 180;
        P.push([cx + R * Math.cos(a), cy + R * Math.sin(a)]);
      }
      const o = [cx, cy - R - 46];
      // σ ring + C1–O
      for (let k = 0; k < 6; k++) ln(g, P[k], P[(k + 1) % 6], "#eef4ff", 4);
      ln(g, P[0], o, "#eef4ff", 4);

      // Two permanent ring double bonds: C3=C4 (2–3) and C5=C6 (4–5)
      const innerBond = (i, j, col, op) => {
        const a = P[i], b = P[j];
        const aIn = [a[0] + (cx - a[0]) * 0.22, a[1] + (cy - a[1]) * 0.22];
        const bIn = [b[0] + (cx - b[0]) * 0.22, b[1] + (cy - b[1]) * 0.22];
        ln(g, aIn, bIn, col, 3.8, op);
      };
      innerBond(2, 3, "#58c4dd", 1);
      innerBond(4, 5, "#58c4dd", 1);
      // Shifting π bond: C1=O (u=0) -> C1=C2 (u=1)
      if (1 - u > 0.04) ln(g, [P[0][0] + 10, P[0][1] - 6], [o[0] + 10, o[1] + 6], "#f4b942", 4, 1 - u);
      if (u > 0.04) innerBond(0, 1, "#44d1b6", u);

      // Aromatic circle glow inside ring as u -> 1
      if (u > 0.35) {
        const op = (u - 0.35) / 0.65;
        el("circle", { cx, cy, r: 34, fill: "#44d1b614", stroke: "#44d1b6", "stroke-width": 2.2, "stroke-dasharray": "5 4", opacity: op }, g);
        svgText(g, cx + 150, cy + 6, "aromatic (+150 kJ/mol)", { "text-anchor": "middle", fill: "#44d1b6", "font-size": 13, "font-weight": 800, opacity: op });
      }

      // Static H on C2 (P[1]) pointing down-right; migrating H moves from C2 upper-right to O right!
      ln(g, P[1], [P[1][0] + 34, P[1][1] + 16], "#c2d1e8", 3);
      svgText(g, P[1][0] + 44, P[1][1] + 22, "H", { fill: "#c2d1e8", "font-size": 13, "font-weight": 800 });

      const hKeto = [P[1][0] + 34, P[1][1] - 26], hEnol = [o[0] + 54, o[1]];
      const hx = hKeto[0] + (hEnol[0] - hKeto[0]) * u + 16 * Math.sin(Math.PI * u);
      const hy = hKeto[1] + (hEnol[1] - hKeto[1]) * u - 14 * Math.sin(Math.PI * u);
      if (1 - u > 0.04) ln(g, P[1], [hx, hy], "#ff8fc7", 3.2, 1 - u, u > 0.1 ? "5 5" : "");
      if (u > 0.04) ln(g, o, [hx, hy], "#ff8fc7", 3.2, u, u < 0.9 ? "5 5" : "");

      atom(g, P[0], "C1", "#4d618a", "#eef4ff", 14);
      atom(g, P[1], "Cα", "#4d618a", "#eef4ff", 14);
      atom(g, o, "O", "#ff6f6f", "#09101d", 16);
      atom(g, [hx, hy], "H", "#ff8fc7", "#09101d", 13);
    }

    function draw() {
      svg.innerHTML = "";
      const g = el("g", {}, svg);
      const u = ease(t);
      svgText(g, 20, 26, SYSTEMS[sys].leftLabel, { fill: u < 0.5 ? "#f4b942" : "#9eb2ce", "font-size": 13.5, "font-weight": 900 });
      svgText(g, W - 20, 26, SYSTEMS[sys].rightLabel, { "text-anchor": "end", fill: u > 0.5 ? "#44d1b6" : "#9eb2ce", "font-size": 13.5, "font-weight": 900 });

      if (sys === "acetone") drawAcetone(g, u);
      else if (sys === "acac") drawAcac(g, u);
      else drawPhenol(g, u);

      const phase = u < 0.15 ? "Keto tautomer (C=O + C–H)" : u > 0.85 ? "Enol tautomer (C=C + O–H)" : "Proton relocating & π bond shifting…";
      svgText(g, W / 2, H - 6, phase, { "text-anchor": "middle", fill: "#eef4ff", "font-size": 13.5, "font-weight": 800 });
      cap.innerHTML = SYSTEMS[sys].cap;
      btn.textContent = t > 0.5 ? "◀ Shift back to keto" : "▶ Shift proton & π bond";
    }

    function cancelAnim() {
      anim = null;
      if (rafId) { cancelAnimationFrame(rafId); rafId = null; }
    }

    function step(now) {
      rafId = null;
      if (!anim) return;
      const p = Math.max(0, Math.min(1, (now - anim.t0) / 950));
      t = anim.a + (anim.b - anim.a) * p;
      slider.value = Math.round(t * 100);
      draw();
      if (p < 1) rafId = requestAnimationFrame(step);
      else anim = null;
    }

    slider.addEventListener("input", () => { cancelAnim(); t = slider.value / 100; draw(); });
    btn.addEventListener("click", () => {
      const b = t > 0.5 ? 0 : 1;
      cancelAnim();
      if (reduceMotion()) { t = b; slider.value = b * 100; draw(); return; }
      anim = { a: t, b, t0: performance.now() };
      rafId = requestAnimationFrame(step);
    });
    const seg = document.getElementById("tautPick");
    seg.querySelectorAll("button").forEach((b) =>
      b.addEventListener("click", () => {
        seg.querySelectorAll("button").forEach((x) => x.setAttribute("aria-pressed", x === b));
        cancelAnim();
        sys = b.dataset.t;
        draw();
      })
    );
    draw();
  })();
})();
