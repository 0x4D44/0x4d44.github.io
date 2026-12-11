/* Chapter 6 — Beyond tetrahedral carbon:
   axial/planar/helical 3D gallery (allene, biphenyl atropisomer, planar
   trans-cyclooctene, true ortho-fused [6]helicene), heteroatom pyramidal
   inversion paired with a live double-well energy curve, and 5-mode 3D
   coordination explorer (incl. cis/trans-[Co(en)2Cl2]+ & C3 axis view). */
(function () {
  "use strict";
  const { Viewer, cumulene, helicene, propeller, transCyclooctene, reflectX, energyPlot, q, v, DEG, ease, reduceMotion } = IK;

  // ---------- hero: spinning Δ-[Co(en)3]3+ ----------
  (function () {
    const m = propeller(false);
    const view = new Viewer(document.getElementById("heroProp"), { orient: q.view(-35, 32), autoSpin: 0.35, extent: 3.1 });
    view.setModel(m.atoms, m.bonds);
  })();

  // ---------- Exotic chirality gallery (allene, biphenyl, trans-cyclooctene, [6]helicene) ----------
  (function () {
    function biphenyl(mirror) {
      const atoms = [], bonds = [];
      const R = 1.18, xL = -1.9, xR = 1.9;
      const ring = (cx, twistDeg, oTop, oBot) => {
        const base = atoms.length;
        const c = Math.cos(twistDeg * DEG), s = Math.sin(twistDeg * DEG);
        for (let k = 0; k < 6; k++) {
          const ang = (k * 60) * DEG;
          const lx = R * Math.cos(ang), ly = R * Math.sin(ang);
          atoms.push({ el: "C", p: [cx + lx, ly * c, ly * s], r: 0.28 });
        }
        for (let k = 0; k < 6; k++) bonds.push([base + k, base + ((k + 1) % 6), { order: k % 2 === 0 ? 2 : 1 }]);
        const iTop = cx < 0 ? 1 : 2, iBot = cx < 0 ? 5 : 4;
        const addOrtho = (idx, key) => {
          const g = IK.CIP_GROUPS[key];
          const cp = atoms[base + idx].p;
          const radial = v.norm([cp[0] - cx, cp[1], cp[2]]);
          const p = v.add(cp, v.mul(radial, 1.35));
          atoms.push({ el: g.el, p, label: g.short, r: 0.44 });
          bonds.push([base + idx, atoms.length - 1]);
        };
        addOrtho(iTop, oTop);
        addOrtho(iBot, oBot);
        return base;
      };
      const bL = ring(xL, 0, "Br", "COOH");
      const bR = ring(xR, 82, "Cl", "Me");
      bonds.push([bL + 0, bR + 3, { color: "#f4b942", width: 0.2 }]);
      const mod = { atoms, bonds };
      return mirror ? reflectX(mod) : mod;
    }

    const ITEMS = {
      allene: {
        build: (m) => { const a = cumulene(2, ["Br", "H"], ["Br", "H"]); return m ? reflectX(a) : a; },
        extent: 3.6,
        tag: (m) => m ? "Chiral allene — mirror enantiomer" : "Chiral allene (axial chirality)",
        title: "Allene: two perpendicular double bonds",
        text: "Zero tetrahedral stereocentres, yet completely chiral: reflecting it across a mirror produces a non-superimposable enantiomer (designated Rₐ / Sₐ or P / M). First resolved experimentally in 1935 — 60 years after van 't Hoff predicted it.",
      },
      biphenyl: {
        build: biphenyl,
        extent: 4.5,
        tag: (m) => m ? "Atropisomer — opposite twist enantiomer" : "Hindered biphenyl atropisomer (twisted ~82°)",
        title: "Atropisomers: when steric bulk locks a single bond",
        text: "The bulky ortho substituents (–Br, –COOH, –Cl, –CH₃) cannot squeeze past each other through the flat 0° transition state. Rotation takes years at room temperature, so the two twisted conformers become bottleable enantiomers — the principle behind Nobel-winning BINAP asymmetric catalysts.",
      },
      tco: {
        build: transCyclooctene,
        extent: 3.2,
        tag: (m) => m ? "trans-cyclooctene — mirror enantiomer (strap reversed)" : "trans-cyclooctene — planar chirality (gold C=C plane, teal strap)",
        title: "Planar chirality: trans-cyclooctene",
        text: "The smallest trans-cycloalkene stable at room temperature (trans-cycloheptene exists only transiently). The 6-carbon teal strap is too tight to swing around the gold double bond (racemisation barrier ~149 kJ/mol), locking the strap on one face of the alkene plane — two bottleable planar-chiral enantiomers with zero chiral carbons.",
      },
      helix: {
        build: helicene,
        extent: 4.35,
        tag: (m) => m ? "(M)-[6]helicene — left-handed spiral" : "(P)-[6]helicene — right-handed spiral",
        title: "[6]Helicene: six ortho-fused benzene rings in a spiral staircase",
        text: "Six ortho-fused benzene rings run into their own tail and must climb into a corkscrew helix. Right-handed (P, plus) and left-handed (M, minus) helicenes have enormous optical rotations (often >3,600°) despite having not a single stereocentre.",
      },
    };

    let cur = "allene", mir = false;
    const view = new Viewer(document.getElementById("exo3d"), { orient: q.view(-24, 18), autoSpin: 0.3, extent: 3.6 });
    const tag = document.getElementById("exoTag");
    const info = document.getElementById("exoInfo");
    const mirBtn = document.getElementById("exoMirror");

    function update() {
      const it = ITEMS[cur];
      const mod = it.build(mir);
      view.extent = it.extent;
      view.setModel(mod.atoms, mod.bonds);
      tag.textContent = it.tag(mir);
      info.innerHTML = `<h4>${it.title}</h4><p>${it.text}</p>`;
      mirBtn.textContent = mir ? "Back to original" : "Show mirror enantiomer";
    }

    const seg = document.getElementById("exoPick");
    seg.querySelectorAll("button").forEach((b) =>
      b.addEventListener("click", () => {
        seg.querySelectorAll("button").forEach((x) => x.setAttribute("aria-pressed", x === b));
        cur = b.dataset.e;
        mir = false;
        update();
      })
    );
    mirBtn.addEventListener("click", () => { mir = !mir; update(); });
    update();
  })();

  // ---------- Heteroatom pyramidal inversion (N vs P vs S=O) + live double-well curve ----------
  (function () {
    const HETS = {
      N: {
        el: "N", label: "N", groups: ["Et", "Me", "H"], barrierNum: 25, col: "#ff6f6f",
        bar: "~25 kJ/mol", res: "No (flips ~10⁸ times/s)",
        note: "An sp³ amine zips through the flat transition state effortlessly at room temperature, racemising in nanoseconds. (Only if N is locked inside a rigid cage like Tröger's base can its enantiomers be separated.)",
      },
      P: {
        el: "P", label: "P", groups: ["Ph", "Et", "Me"], barrierNum: 135, col: "#44d1b6",
        bar: "~135 kJ/mol", res: "Yes — bottleable",
        note: "Third-row phosphorus prefers high s-character in its lone pair and resists flattening. Chiral phosphines stay locked for years at room temperature and are workhorse ligands in asymmetric catalysis.",
      },
      S: {
        el: "S", label: "S", groups: ["O", "Ph", "Me"], barrierNum: 165, col: "#f4b942",
        bar: "~165 kJ/mol", res: "Yes — bottleable",
        note: "A sulfoxide R¹–S(=O)–R² has three groups plus a lone pair on pyramidal sulfur. Esomeprazole (Nexium) is simply the pure (S)-sulfoxide enantiomer of omeprazole.",
      },
    };

    let het = "N", s = -1, anim = null;
    const slider = document.getElementById("invS");
    const btn = document.getElementById("invBtn");
    const tag = document.getElementById("invTag");
    const barOut = document.getElementById("invBar"), resOut = document.getElementById("invRes"), note = document.getElementById("invNote");
    const psvg = document.getElementById("invPlot");
    let plot = null;

    const view = new Viewer(document.getElementById("inv3d"), {
      orient: q.view(-20, 14), extent: 2.9,
      onFrame() {
        if (!anim) return false;
        const p = Math.max(0, Math.min(1, (performance.now() - anim.t0) / 1100));
        s = anim.a + (anim.b - anim.a) * ease(p);
        slider.value = Math.round(s * 100);
        if (p >= 1) anim = null;
        build();
      },
    });

    function rebuildPlot() {
      const cfg = HETS[het];
      plot = energyPlot(psvg, {
        f: (x) => cfg.barrierNum * Math.pow(1 - x * x, 2),
        xmin: -1, xmax: 1, ymin: 0, ymax: 185,
        yticks: [0, 50, 100, 150],
        refLine: 100, refLabel: "room-temp lock (~100 kJ/mol)",
        xlabel: "inversion coordinate (pyramid → flat TS → inverted)",
        ylabel: "energy, kJ/mol",
        color: cfg.col, fill: cfg.col + "18",
      });
    }

    function build() {
      const cfg = HETS[het];
      const yApex = -0.68 * s;
      const atoms = [{ el: cfg.el, p: [0, yApex, 0], label: cfg.label }];
      const bonds = [];
      const lpY = yApex - 1.15 * s;
      if (Math.abs(s) > 0.15) {
        atoms.push({ el: "LP", p: [0, lpY, 0], label: "••", alpha: Math.min(1, Math.abs(s) * 1.4), r: 0.24 });
        bonds.push([0, 1, { color: "#f4b942", dash: true, alpha: Math.min(1, Math.abs(s) * 1.4) }]);
      }
      const rad = 1.45;
      cfg.groups.forEach((k, i) => {
        const g = IK.CIP_GROUPS[k] || { short: "O", el: "O" };
        const ang = (i * 120 + 20) * DEG;
        const idx = atoms.length;
        atoms.push({ el: g.el, p: [rad * Math.cos(ang), 0.35 * s, rad * Math.sin(ang)], label: k === "O" ? "O" : g.short });
        bonds.push([0, idx, { order: het === "S" && k === "O" ? 2 : 1 }]);
      });
      view.setModel(atoms, bonds);
      if (plot) plot.setX(s);
      const stateTxt = Math.abs(s) < 0.16 ? "Planar transition state" : s < 0 ? "Original pyramid" : "Inverted pyramid (mirror image)";
      tag.textContent = `${cfg.label} · ${stateTxt}`;
      barOut.textContent = cfg.bar;
      resOut.textContent = cfg.res;
      resOut.style.color = het === "N" ? "#ff6f6f" : "#5bd6a2";
      note.innerHTML = `<h4>Why ${cfg.label} behaves this way</h4><p>${cfg.note}</p>`;
    }

    slider.addEventListener("input", () => { anim = null; s = slider.value / 100; build(); });
    btn.addEventListener("click", () => {
      const b = s < 0 ? 1 : -1;
      if (reduceMotion()) { s = b; slider.value = b * 100; build(); return; }
      anim = { a: s, b, t0: performance.now() };
      view.requestRender();
    });
    const seg = document.getElementById("invPick");
    seg.querySelectorAll("button").forEach((b) =>
      b.addEventListener("click", () => {
        seg.querySelectorAll("button").forEach((x) => x.setAttribute("aria-pressed", x === b));
        anim = null;
        het = b.dataset.h;
        rebuildPlot();
        build();
      })
    );
    rebuildPlot();
    build();
  })();

  // ---------- 5-mode 3D Coordination isomers ----------
  (function () {
    function sqPlanar(cis) {
      const L = 1.9;
      const ligs = cis
        ? [["Cl", [L, 0, 0]], ["Cl", [0, 0, L]], ["N", [-L, 0, 0]], ["N", [0, 0, -L]]]
        : [["Cl", [L, 0, 0]], ["N", [0, 0, L]], ["Cl", [-L, 0, 0]], ["N", [0, 0, -L]]];
      const atoms = [{ el: "Pt", p: [0, 0, 0], label: "Pt" }];
      const bonds = [];
      ligs.forEach(([el, p], i) => {
        atoms.push({ el, p, label: el === "N" ? "NH₃" : "Cl" });
        bonds.push([0, i + 1]);
      });
      return { atoms, bonds };
    }

    function oct(ligSpecs) {
      const L = 1.95;
      const verts = [[0, L, 0], [L, 0, 0], [0, 0, L], [-L, 0, 0], [0, 0, -L], [0, -L, 0]];
      const atoms = [{ el: "Co", p: [0, 0, 0], label: "Co" }];
      const bonds = [];
      ligSpecs.forEach((el, i) => {
        atoms.push({ el, p: verts[i], label: el === "N" ? "NH₃" : "Cl" });
        bonds.push([0, i + 1]);
      });
      return { atoms, bonds };
    }

    // [Co(en)2Cl2]+: cis (chiral Δ/Λ!) vs trans (achiral, has mirror plane & inversion centre!)
    function coEn2Cl2(isCis) {
      const L = 1.95;
      const atoms = [{ el: "Co", p: [0, 0, 0], label: "Co" }];
      const bonds = [];
      const addChelate = (a, b, col) => {
        const i1 = atoms.length; atoms.push({ el: "N", p: a, label: "N" });
        const i2 = atoms.length; atoms.push({ el: "N", p: b, label: "N" });
        bonds.push([0, i1, { color: "#99adc4" }], [0, i2, { color: "#99adc4" }]);
        const m1 = v.add(v.mul(a, 0.78), v.mul(b, 0.34));
        const m2 = v.add(v.mul(a, 0.34), v.mul(b, 0.78));
        const c1 = atoms.length; atoms.push({ el: "C", p: v.mul(v.norm(m1), 2.5), r: 0.25, fill: col, hi: "#ffffff" });
        const c2 = atoms.length; atoms.push({ el: "C", p: v.mul(v.norm(m2), 2.5), r: 0.25, fill: col, hi: "#ffffff" });
        bonds.push([i1, c1, { color: col }], [c1, c2, { color: col }], [c2, i2, { color: col }]);
      };
      if (isCis) {
        // Cl at +y and +z (90° apart); two en bridges on (+x,-z) and (-x,-y) -> NO mirror plane, chiral!
        atoms.push({ el: "Cl", p: [0, L, 0], label: "Cl" }, { el: "Cl", p: [0, 0, L], label: "Cl" });
        bonds.push([0, 1], [0, 2]);
        addChelate([L, 0, 0], [0, 0, -L], "#f4b942");
        addChelate([-L, 0, 0], [0, -L, 0], "#b08cff");
      } else {
        // Cl at +y and -y (180° apart); two en bridges flat in the xz equator -> horizontal mirror plane σ!
        atoms.push({ el: "Cl", p: [0, L, 0], label: "Cl" }, { el: "Cl", p: [0, -L, 0], label: "Cl" });
        bonds.push([0, 1], [0, 2]);
        addChelate([L, 0, 0], [0, 0, L], "#f4b942");
        addChelate([-L, 0, 0], [0, 0, -L], "#b08cff");
      }
      return { atoms, bonds };
    }

    const PAIRS = {
      pt: {
        A: () => sqPlanar(true), B: () => sqPlanar(false),
        tagA: "cisplatin (cis) — potent anti-cancer drug",
        tagB: "transplatin (trans) — clinically ineffective",
        title: "Square-planar geometric isomers: Pt(NH₃)₂Cl₂",
        text: "Cisplatin's two Cl ligands sit 90° apart — the exact spacing needed to cross-link two adjacent guanine bases on the same DNA strand, bending DNA and triggering cancer cell death. Transplatin's 180° Cl ligands cannot form that 1,2-intrastrand kink.",
      },
      co4: {
        A: () => oct(["Cl", "Cl", "N", "N", "N", "N"]),
        B: () => oct(["Cl", "N", "N", "N", "N", "Cl"]),
        tagA: "cis-[Co(NH₃)₄Cl₂]⁺ — deep violet (polar)",
        tagB: "trans-[Co(NH₃)₄Cl₂]⁺ — emerald green (centrosymmetric, μ = 0)",
        title: "Octahedral cis / trans diastereomers",
        text: "In cis, the two Cl ligands sit 90° apart; in trans, they sit 180° opposite each other (zero dipole moment, centrosymmetric). Even the colour flips dramatically (violet vs green) because the altered symmetry shifts the d-orbital splitting.",
      },
      facmer: {
        A: () => oct(["Cl", "Cl", "Cl", "N", "N", "N"]),
        B: () => oct(["Cl", "Cl", "N", "N", "N", "Cl"]),
        tagA: "fac-[Co(NH₃)₃Cl₃] — facial (all 90°)",
        tagB: "mer-[Co(NH₃)₃Cl₃] — meridional (two at 180°)",
        title: "Octahedral fac / mer diastereomers (MA₃B₃)",
        text: "With three of each ligand, cis/trans no longer suffices. In fac (facial), the three Cl ligands form one triangular face of the octahedron (every Cl–Co–Cl angle is 90°). In mer (meridional), they slice around an equator (one Cl–Co–Cl angle is 180°).",
      },
      coen2: {
        A: () => coEn2Cl2(true), B: () => coEn2Cl2(false),
        tagA: "cis-[Co(en)₂Cl₂]⁺ — violet AND CHIRAL (Δ / Λ pair!)",
        tagB: "trans-[Co(en)₂Cl₂]⁺ — green and achiral (mirror plane σ)",
        title: "Geometric + optical isomerism together: [Co(en)₂Cl₂]⁺",
        text: "The trans isomer has an equatorial mirror plane slicing through both chelate rings and is achiral. Move the two Cl ligands cis (90° apart) and every mirror plane vanishes — so the cis isomer splits into a pair of resolvable Δ and Λ enantiomers (3 stereoisomers in total)!",
      },
      prop: {
        A: () => propeller(false), B: () => propeller(true),
        tagA: "Δ-[Co(en)₃]³⁺ · right-handed (CW)",
        tagB: "Λ-[Co(en)₃]³⁺ · left-handed (CCW)",
        title: "Octahedral optical isomers: Δ (delta) vs Λ (lambda)",
        text: "Wrap three bidentate ethylenediamine ('en') ligands around cobalt and the complex twists like a 3-bladed propeller. Click 'Look down C₃ axis' above to see the three chelate bridges twist clockwise receding away (Δ) vs anticlockwise (Λ)!",
      },
    };

    const DEFAULT_CAM = q.view(-28, 22);
    const vA = new Viewer(document.getElementById("coordA"), { orient: DEFAULT_CAM, autoSpin: 0.22, extent: 3.1 });
    const vB = new Viewer(document.getElementById("coordB"), { orient: DEFAULT_CAM, autoSpin: 0.22, extent: 3.1 });
    const tagA = document.getElementById("coordATag"), tagB = document.getElementById("coordBTag"), info = document.getElementById("coordInfo");
    const c3Btn = document.getElementById("coordC3");

    function show(key) {
      const p = PAIRS[key];
      const mA = p.A(), mB = p.B();
      vA.autoSpin = key === "prop" ? 0.18 : 0.22;
      vB.autoSpin = key === "prop" ? 0.18 : 0.22;
      vA.extent = key === "prop" ? 3.35 : 3.1;
      vB.extent = key === "prop" ? 3.35 : 3.1;
      vA.setModel(mA.atoms, mA.bonds);
      vB.setModel(mB.atoms, mB.bonds);
      tagA.textContent = p.tagA;
      tagB.textContent = p.tagB;
      info.innerHTML = `<h4>${p.title}</h4><p>${p.text}</p>`;
      c3Btn.style.display = key === "prop" ? "inline-block" : "none";
    }

    c3Btn.addEventListener("click", () => {
      // Sight directly down the C3 axis [1,1,1] (so [-1,-1,-1] points into screen -Z) for Δ, and [-1,1,1] for reflected Λ
      vA.setPaused(true); vB.setPaused(true);
      vA.turnTo(q.lookAlong([-1, -1, -1], [0, 1, 0]), 950);
      vB.turnTo(q.lookAlong([1, -1, -1], [0, 1, 0]), 950);
    });

    const seg = document.getElementById("coordPick");
    seg.querySelectorAll("button").forEach((b) =>
      b.addEventListener("click", () => {
        seg.querySelectorAll("button").forEach((x) => x.setAttribute("aria-pressed", x === b));
        show(b.dataset.c);
      })
    );
    show("pt");
  })();
})();
