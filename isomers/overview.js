/* Chapter 1 — The Isomer Map: hero pair switcher, interactive family tree
   (focus-preserving updates + scrollable mobile wrapper), step-by-step
   diagnostic classifier with breadcrumbs, and alkane isomer explosion chart. */
(function () {
  "use strict";
  const { Viewer, tetraCentre, reflectX, shiftModel, mergeModels, alkene, q, el, svgText } = IK;

  document.querySelector(".watch")?.addEventListener("click", (event) => {
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    // The anchor still opens the player if the browser requires its own play control.
    const film = document.querySelector("#film video");
    film.play().catch(() => film.focus({ preventScroll: true }));
  });

  // ---------- hero 3D switcher ----------
  (function () {
    const canvas = document.getElementById("hero3d");
    const tag = document.getElementById("heroTag");
    const fOut = document.getElementById("heroFormula");
    const dOut = document.getElementById("heroDiff");
    const mirrorPlane = {
      pts: [[0, -2.0, -1.7], [0, 2.0, -1.7], [0, 2.0, 1.7], [0, -2.0, 1.7]],
      fill: "rgba(68, 209, 182, 0.14)",
      stroke: "rgba(68, 209, 182, 0.65)",
      dash: [5, 5],
    };

    function buildEnantiomers() {
      const base = tetraCentre(["Br", "Cl", "F", "H"], { scaleBond: 0.78 });
      const left = shiftModel(base, [-2.1, 0, 0]);
      const right = shiftModel(reflectX(base), [2.1, 0, 0]);
      return { ...mergeModels(left, right), planes: [mirrorPlane] };
    }

    function buildEZ() {
      const mZ = shiftModel(alkene(["Cl", "H"], ["Cl", "H"], { highlightHigh: true }), [-2.35, 0, 0]);
      const mE = shiftModel(alkene(["Cl", "H"], ["H", "Cl"], { highlightHigh: true }), [2.35, 0, 0]);
      return { ...mergeModels(mZ, mE), planes: [] };
    }

    function buildConstit() {
      const eth = {
        atoms: [
          { el: "C", p: [-1.25, -0.35, 0], label: "C" },
          { el: "C", p: [0, 0.35, 0], label: "C" },
          { el: "O", p: [1.18, -0.25, 0], label: "O" },
          { el: "H", p: [1.85, 0.3, 0] },
          { el: "H", p: [-1.25, -1.38, 0] },
          { el: "H", p: [-1.95, 0.05, 0.65] },
          { el: "H", p: [-1.95, 0.05, -0.65] },
          { el: "H", p: [0, 1.05, 0.72] },
          { el: "H", p: [0, 1.05, -0.72] },
        ],
        bonds: [[0, 1], [1, 2], [2, 3], [0, 4], [0, 5], [0, 6], [1, 7], [1, 8]],
      };
      const dme = {
        atoms: [
          { el: "C", p: [-1.18, -0.3, 0], label: "C" },
          { el: "O", p: [0, 0.35, 0], label: "O" },
          { el: "C", p: [1.18, -0.3, 0], label: "C" },
          { el: "H", p: [-1.18, -1.32, 0] },
          { el: "H", p: [-1.9, 0.1, 0.65] },
          { el: "H", p: [-1.9, 0.1, -0.65] },
          { el: "H", p: [1.18, -1.32, 0] },
          { el: "H", p: [1.9, 0.1, 0.65] },
          { el: "H", p: [1.9, 0.1, -0.65] },
        ],
        bonds: [[0, 1], [1, 2], [0, 3], [0, 4], [0, 5], [2, 6], [2, 7], [2, 8]],
      };
      return { ...mergeModels(shiftModel(eth, [-2.25, 0, 0]), shiftModel(dme, [2.25, 0, 0])), planes: [] };
    }

    const MODES = {
      enantiomers: {
        build: buildEnantiomers,
        orient: q.view(-16, 14),
        tag: "(R)- vs (S)-bromochlorofluoromethane",
        formula: "CHBrClF",
        diff: "non-superimposable mirror images",
      },
      ez: {
        build: buildEZ,
        orient: q.view(-8, 12),
        tag: "cis (Z) left · trans (E) right",
        formula: "C₂H₂Cl₂",
        diff: "same bonds, locked on same vs opposite sides",
      },
      constit: {
        build: buildConstit,
        orient: q.view(-12, 14),
        tag: "ethanol (bp 78 °C) · dimethyl ether (−24 °C)",
        formula: "C₂H₆O",
        diff: "different connectivity (C–C–O vs C–O–C)",
      },
    };

    const view = new Viewer(canvas, { orient: MODES.enantiomers.orient, autoSpin: 0.25, extent: 4.3 });
    function setMode(key) {
      const m = MODES[key];
      const mod = m.build();
      view.setModel(mod.atoms, mod.bonds, mod.planes);
      view.turnTo(m.orient, 700);
      tag.textContent = m.tag;
      fOut.textContent = m.formula;
      dOut.textContent = m.diff;
    }
    const seg = document.getElementById("heroMode");
    seg.querySelectorAll("button").forEach((b) =>
      b.addEventListener("click", () => {
        seg.querySelectorAll("button").forEach((x) => x.setAttribute("aria-pressed", x === b));
        setMode(b.dataset.m);
      })
    );
    setMode("enantiomers");
  })();

  // ---------- interactive isomer family tree (in-place updates preserve focus!) ----------
  (function () {
    const svg = document.getElementById("treeSvg");
    const info = document.getElementById("treeInfo");
    const W = 940, H = 370;
    svg.setAttribute("viewBox", `0 0 ${W} ${H}`);

    const NODES = {
      root: {
        x: 470, y: 36, w: 170, h: 42, col: "#44d1b6", label: "ISOMERS", sub: "same molecular formula",
        title: "Isomers — same formula, different molecule",
        desc: "Two distinct substances with the exact same count of every element. Split first by atom-to-atom wiring (connectivity), then by 3D arrangement.",
        eg: "Every branch below descends from this single starting definition.",
        link: null,
      },
      constit: {
        x: 215, y: 128, w: 230, h: 46, col: "#f4b942", label: "Constitutional", sub: "different connectivity",
        title: "Constitutional (structural) isomers",
        desc: "Atoms are bonded in a different order. They usually have completely different boiling points, spectra and chemical reactions.",
        eg: "Ethanol (CH₃CH₂OH) vs dimethyl ether (CH₃OCH₃); butane vs 2-methylpropane.",
        link: ["structural.html", "Chapter 2: Structural isomers →"],
      },
      stereo: {
        x: 690, y: 128, w: 230, h: 46, col: "#58c4dd", label: "Stereoisomers", sub: "same connectivity, different 3D",
        title: "Stereoisomers",
        desc: "Every atom is bonded to the same partners, in the same sequence — only their arrangement in 3D space differs.",
        eg: "Split by whether single-bond rotation can interconvert them (conformers) or whether bonds must break (configurational).",
        link: ["chirality.html", "Chapter 4: Chirality →"],
      },
      chain: {
        x: 82, y: 234, w: 132, h: 44, col: "#f4b942", label: "Chain / Pos.", sub: "skeleton & site",
        title: "Chain, positional & metamer isomers",
        desc: "Same functional group, but the carbon backbone branches differently (chain) or the group sits on a different carbon (positional).",
        eg: "Pentane vs isopentane vs neopentane; propan-1-ol vs propan-2-ol; o-/m-/p-xylene.",
        link: ["structural.html", "Explore in Chapter 2 →"],
      },
      func: {
        x: 222, y: 234, w: 124, h: 44, col: "#f4b942", label: "Functional", sub: "different groups",
        title: "Functional-group & ring–chain isomers",
        desc: "Rewiring changes the functional group itself — or closes a double bond into a ring.",
        eg: "Propanal (aldehyde) vs propanone (ketone); propene vs cyclopropane.",
        link: ["structural.html", "Explore in Chapter 2 →"],
      },
      taut: {
        x: 356, y: 234, w: 122, h: 44, col: "#ff8fc7", label: "Tautomers", sub: "dynamic eq.",
        title: "Tautomers (dynamic constitutional isomers)",
        desc: "Constitutional isomers that interconvert rapidly in solution by relocating a proton and shifting a π bond.",
        eg: "Keto–enol equilibrium (acetone ⇌ prop-1-en-2-ol); lactam–lactim in DNA bases.",
        link: ["structural.html#tautomers", "See keto–enol animation in Ch. 2 →"],
      },
      conf: {
        x: 525, y: 234, w: 146, h: 44, col: "#5bd6a2", label: "Conformers", sub: "single-bond twist",
        title: "Conformational isomers (conformers)",
        desc: "Interconvert rapidly by rotating about single bonds (barriers ~10–50 kJ/mol). Cannot be bottled separately at room temperature — unless steric bulk turns them into atropisomers.",
        eg: "Anti vs gauche butane; axial vs equatorial methylcyclohexane.",
        link: ["/conformers/", "Open companion guide: Conformers →"],
      },
      config: {
        x: 765, y: 234, w: 180, h: 44, col: "#58c4dd", label: "Configurational", sub: "locked in 3D",
        title: "Configurational stereoisomers",
        desc: "Locked shapes separated by high barriers (breaking a σ or π bond, or extreme steric locking). Split cleanly into mirror images (enantiomers) vs everything else (diastereomers).",
        eg: "All chiral drugs, E/Z alkenes, cis/trans rings, endo/exo bicyclics, and metal complexes.",
        link: ["geometric.html", "Start with Chapter 3 →"],
      },
      enant: {
        x: 645, y: 330, w: 170, h: 44, col: "#b08cff", label: "Enantiomers", sub: "mirror images",
        title: "Enantiomers (non-superimposable mirror images)",
        desc: "Identical boiling point, melting point, solubility and ordinary NMR — they differ only in how they twist polarised light and how they interact with other chiral molecules (like your enzymes and nose).",
        eg: "(R)- vs (S)-carvone (spearmint vs caraway); Δ vs Λ [Co(en)₃]³⁺.",
        link: ["chirality.html", "Chapter 4: Chirality & R/S →"],
      },
      diast: {
        x: 845, y: 330, w: 174, h: 44, col: "#ff6f6f", label: "Diastereomers", sub: "non-mirror stereo",
        title: "Diastereomers (non-mirror stereoisomers)",
        desc: "Includes BOTH geometric isomers (cis/trans, E/Z, endo/exo, fac/mer) AND multi-stereocentre pairs where some centres match and others invert. Different physical properties — separable by distillation or recrystallisation.",
        eg: "cis- vs trans-but-2-ene; (2R,3R)-tartaric acid vs meso-tartaric acid; D-glucose vs D-galactose.",
        link: ["diastereomers.html", "Chapter 5: Diastereomers & meso →"],
      },
    };

    const EDGES = [
      ["root", "constit"], ["root", "stereo"],
      ["constit", "chain"], ["constit", "func"], ["constit", "taut"],
      ["stereo", "conf"], ["stereo", "config"],
      ["config", "enant"], ["config", "diast"],
    ];

    const g = el("g", {}, svg);
    EDGES.forEach(([a, b]) => {
      const A = NODES[a], B = NODES[b];
      const y1 = A.y + A.h / 2, y2 = B.y - B.h / 2, ym = (y1 + y2) / 2;
      el("path", {
        d: `M${A.x} ${y1} C ${A.x} ${ym}, ${B.x} ${ym}, ${B.x} ${y2}`,
        fill: "none", stroke: "#3a547a", "stroke-width": 2.4,
      }, g);
    });

    const nodeEls = {};
    let active = "root";

    Object.entries(NODES).forEach(([key, n]) => {
      const grp = el("g", { style: "cursor:pointer", tabindex: "0", role: "button", "aria-label": `${n.label}: ${n.sub}` }, g);
      const rect = el("rect", {
        x: n.x - n.w / 2, y: n.y - n.h / 2, width: n.w, height: n.h, rx: 12,
        stroke: n.col,
      }, grp);
      const t1 = svgText(grp, n.x, n.y - 2, n.label, { "text-anchor": "middle", "font-size": 14, "font-weight": 900 });
      const t2 = svgText(grp, n.x, n.y + 13, n.sub, { "text-anchor": "middle", "font-size": 11, "font-weight": 700 });
      nodeEls[key] = { grp, rect, t1, t2 };
      const pick = () => { active = key; sync(); };
      grp.addEventListener("click", pick);
      grp.addEventListener("keydown", (e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); pick(); } });
    });

    function sync() {
      Object.entries(NODES).forEach(([key, n]) => {
        const isSel = key === active;
        const e = nodeEls[key];
        e.grp.setAttribute("aria-pressed", String(isSel));
        e.rect.setAttribute("fill", isSel ? n.col : "#131f33");
        e.rect.setAttribute("stroke-width", isSel ? "3" : "2");
        e.t1.setAttribute("fill", isSel ? "#09101d" : "#eef4ff");
        e.t2.setAttribute("fill", isSel ? "#0c1824" : "#9cb1cf");
      });
      const n = NODES[active];
      info.innerHTML =
        `<h4>${n.title}</h4>` +
        `<p>${n.desc}</p>` +
        `<p><b>Examples:</b> ${n.eg}</p>` +
        (n.link ? `<p><a href="${n.link[0]}"><b>${n.link[1]}</b></a></p>` : "");
    }
    sync();
    // On narrow phones, center the scrollable family tree on the root ISOMERS node
    const scroller = svg.parentElement;
    if (scroller && scroller.scrollWidth > scroller.clientWidth) {
      scroller.scrollLeft = Math.round((scroller.scrollWidth - scroller.clientWidth) / 2);
    }
  })();

  // ---------- step-by-step isomer classifier with breadcrumbs ----------
  (function () {
    const box = document.getElementById("diagBox");
    const trailEl = document.getElementById("diagTrail");
    const STEPS = {
      start: {
        tag: "Formula",
        q: "Step 1: Do the two molecules have the exact same molecular formula?",
        yes: "conn",
        no: { res: "Not isomers", why: "Different formulas (e.g. propane C₃H₈ vs butane C₄H₁₀, or H₂O vs D₂O) are different compounds altogether." },
      },
      conn: {
        tag: "Connectivity",
        q: "Step 2: Are the atoms connected in the exact same order (same bonds between the same atoms)?",
        yes: "sup",
        no: { res: "Constitutional (structural) isomers", why: "Same formula, different connectivity — chain, positional, functional-group, ring–chain, metamer, or tautomer. See Chapter 2." },
      },
      sup: {
        tag: "Superimposable?",
        q: "Step 3: Can you superimpose one on the other — either directly or by free single-bond rotation at room temperature?",
        yes: { res: "Identical (homomers) — or conformers", why: "If they align with no twist (including a meso compound rotated 180°), they are identical. If they interconvert freely via single-bond rotation (< ~100 kJ/mol), they are conformers (see the Conformers guide)." },
        no: "mirror",
      },
      mirror: {
        tag: "Mirror images?",
        q: "Step 4: Are the two locked 3D structures exact mirror images of each other?",
        yes: { res: "Enantiomers", why: "Non-superimposable mirror images: every stereogenic element inverted (e.g. R vs S, (R,R) vs (S,S), or Δ vs Λ). Identical mp/bp, opposite optical rotation. See Chapter 4." },
        no: { res: "Diastereomers", why: "Non-mirror-image stereoisomers: includes cis/trans & E/Z alkenes, endo/exo bicyclics, fac/mer complexes, and multi-centre pairs like (R,R) vs (R,S). See Chapters 3 & 5." },
      },
    };
    let cur = "start";
    let trail = [];
    function render(focusFirst = false) {
      trailEl.innerHTML = trail.map((t) => `<span>${t}</span>`).join("");
      const node = STEPS[cur];
      box.innerHTML =
        `<p style="font-weight:800;color:#fff;margin-bottom:12px">${node.q}</p>` +
        `<div class="controls" style="margin-top:0">` +
        `<button type="button" class="btn primary" id="dYes">Yes</button>` +
        `<button type="button" class="btn" id="dNo">No</button>` +
        `</div>`;
      const go = (ans, next) => {
        trail.push(`${node.tag}: ${ans}`);
        if (typeof next === "string") { cur = next; render(true); }
        else {
          trailEl.innerHTML = trail.map((t) => `<span>${t}</span>`).join("");
          box.innerHTML = `<div class="tree-info" style="margin-top:0" tabindex="-1"><h4>Result: ${next.res}</h4><p>${next.why}</p></div>`;
          box.querySelector(".tree-info").focus();
        }
      };
      const yesBtn = document.getElementById("dYes");
      yesBtn.addEventListener("click", () => go("Yes", node.yes));
      document.getElementById("dNo").addEventListener("click", () => go("No", node.no));
      if (focusFirst) yesBtn.focus();
    }
    document.getElementById("diagReset").addEventListener("click", () => { cur = "start"; trail = []; render(true); });
    render(false);
  })();

  // ---------- alkane isomer count explosion (OEIS A000602) ----------
  (function () {
    const COUNTS = [
      null,
      1, 1, 1, 2, 3, 5, 9, 18, 35, 75,
      159, 355, 802, 1858, 4347, 10359, 24894, 60523, 148284, 366319,
    ];
    const NOTES = {
      1: "methane — only one way",
      2: "ethane — only one way",
      3: "propane — still only one way",
      4: "butane & isobutane — first split",
      5: "pentane, isopentane, neopentane",
      6: "5 hexanes — every organic student draws these",
      7: "9 heptanes (includes the first chiral alkane: 3-methylhexane)",
      8: "18 octanes (2,2,4-trimethylpentane is 100-octane petrol)",
      9: "35 nonanes",
      10: "75 decanes",
      12: "355 dodecanes",
      15: "4,347 pentadecanes",
      20: "366,319 eicosanes — before stereoisomers",
    };
    const svg = document.getElementById("countPlot");
    const slider = document.getElementById("alkN");
    const fOut = document.getElementById("alkF"), cOut = document.getElementById("alkCount"), nOut = document.getElementById("alkNote");
    const W = 680, H = 250, ml = 62, mr = 18, mt = 18, mb = 40;
    svg.setAttribute("viewBox", `0 0 ${W} ${H}`);

    function draw() {
      const sel = +slider.value;
      svg.innerHTML = "";
      const g = el("g", {}, svg);
      const maxLog = 6;
      const X = (n) => ml + ((n - 1) / 19) * (W - ml - mr);
      const Y = (c) => H - mb - (Math.log10(c) / maxLog) * (H - mt - mb);
      [1, 10, 100, 1000, 10000, 100000, 1000000].forEach((tk, idx) => {
        el("line", { x1: ml, x2: W - mr, y1: Y(tk), y2: Y(tk), stroke: "#ffffff12" }, g);
        svgText(g, ml - 8, Y(tk) + 4, idx === 0 ? "1" : "10" + "⁰¹²³⁴⁵⁶"[idx], {
          "text-anchor": "end", fill: "#93a7c4", "font-size": 12,
        });
      });
      const bw = (W - ml - mr) / 20;
      for (let n = 1; n <= 20; n++) {
        const y = Y(COUNTS[n]);
        const hi = n === sel;
        el("rect", {
          x: X(n) - bw * 0.36, y: Math.min(y, H - mb - 3), width: bw * 0.72,
          height: Math.max(3, H - mb - y), rx: 4,
          fill: hi ? "#f4b942" : n >= 4 ? "#44d1b6" : "#5d6f96",
          opacity: hi ? 1 : 0.75,
        }, g);
        if (n % 2 === 0 || n === 1 || n === sel) {
          svgText(g, X(n), H - mb + 17, "C" + n, {
            "text-anchor": "middle", fill: hi ? "#f4b942" : "#93a7c4", "font-size": 11, "font-weight": hi ? 900 : 700,
          });
        }
      }
      svgText(g, (ml + W - mr) / 2, H - 5, "number of carbons in alkane (log₁₀ count)", {
        "text-anchor": "middle", fill: "#c2d1e8", "font-size": 12.5, "font-weight": 800,
      });
      const sub = (k) => String(k).split("").map((d) => "₀₁₂₃₄₅₆₇₈₉"[+d]).join("");
      fOut.textContent = "C" + (sel > 1 ? sub(sel) : "") + "H" + sub(2 * sel + 2);
      cOut.textContent = COUNTS[sel].toLocaleString();
      nOut.textContent = NOTES[sel] || `${COUNTS[sel].toLocaleString()} distinct C${sel} skeletons`;
    }
    slider.addEventListener("input", draw);
    draw();
  })();
})();
