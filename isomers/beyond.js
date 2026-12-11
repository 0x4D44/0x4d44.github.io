/* Chapter 6 — Beyond tetrahedral carbon:
   axial/helical 3D gallery (allene, biphenyl atropisomer, helicene),
   heteroatom pyramidal inversion (N vs P vs S=O), and 3D square-planar &
   octahedral coordination complexes (cisplatin, cis/trans, fac/mer, Δ/Λ). */
(function () {
  "use strict";
  const { Viewer, cumulene, reflectX, shiftModel, mergeModels, q, v, DEG, ease, reduceMotion } = IK;

  // ---------- Octahedral Δ / Λ [Co(en)3]3+ propeller builder ----------
  function propeller(mirror) {
    // 6 N atoms at octahedron vertices, paired into 3 bidentate ethylenediamine bridges
    // Viewed down the [1,1,1] C3 axis, pairs (0,1), (2,3), (4,5) twist right-handed (Δ) or left-handed (Λ)
    const L = 1.95;
    const dirs = [
      [L, 0, 0], [0, L, 0],
      [0, 0, L], [-L, 0, 0],
      [0, -L, 0], [0, 0, -L],
    ];
    // For Δ: connect (+x -> +y), (+z -> -x) ... wait: let's build clean C3-symmetric pairs around [1,1,1]:
    // Top triangle along +x, +y, +z; bottom triangle along -x, -y, -z.
    // Connecting +x to -y, +y to -z, +z to -x gives a genuine right/left 3-bladed propeller!
    const pairs = [
      [[L, 0, 0], [0, -L, 0], "#44d1b6"],
      [[0, L, 0], [0, 0, -L], "#f4b942"],
      [[0, 0, L], [-L, 0, 0], "#b08cff"],
    ];
    const atoms = [{ el: "Co", p: [0, 0, 0], label: "Co" }];
    const bonds = [];
    pairs.forEach(([a, b, col]) => {
      const i1 = atoms.length;
      atoms.push({ el: "N", p: a, label: "N" });
      const i2 = atoms.length;
      atoms.push({ el: "N", p: b, label: "N" });
      bonds.push([0, i1, { color: "#99adc4" }], [0, i2, { color: "#99adc4" }]);
      // Two CH2 carbons arching outside the octahedron edge
      const m1 = v.add(v.mul(a, 0.78), v.mul(b, 0.34));
      const m2 = v.add(v.mul(a, 0.34), v.mul(b, 0.78));
      const c1 = atoms.length;
      atoms.push({ el: "C", p: v.mul(v.norm(m1), 2.55), r: 0.27, fill: col, hi: "#ffffff" });
      const c2 = atoms.length;
      atoms.push({ el: "C", p: v.mul(v.norm(m2), 2.55), r: 0.27, fill: col, hi: "#ffffff" });
      bonds.push([i1, c1, { color: col }], [c1, c2, { color: col }], [c2, i2, { color: col }]);
    });
    const mod = { atoms, bonds };
    return mirror ? reflectX(mod) : mod;
  }

  // ---------- hero: spinning Δ-[Co(en)3]3+ ----------
  (function () {
    const m = propeller(false);
    const view = new Viewer(document.getElementById("heroProp"), { orient: q.view(-35, 32), autoSpin: 0.35, extent: 3.1 });
    view.setModel(m.atoms, m.bonds);
  })();

  // ---------- Exotic chirality gallery (allene, biphenyl, helicene) ----------
  (function () {
    function biphenyl(mirror) {
      // Two benzene rings joined along x; left ring in xy-plane, right ring twisted 75° around x
      // Bulky ortho groups (Br / COOH vs Cl / Me) jam rotation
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
        // ortho carbons closest to x=0: for left ring k=1,5; for right ring k=2,4
        const iTop = cx < 0 ? 1 : 2, iBot = cx < 0 ? 5 : 4;
        const addOrtho = (idx, key) => {
          const g = IK.CIP_GROUPS[key];
          const cp = atoms[base + idx].p;
          const radial = v.norm([cp[0] - cx, cp[1], cp[2]]);
          const p = v.add(cp, v.mul(radial, 1.35));
          atoms.push({ el: g.el, p, label: g.label.replace(/^–/, ""), r: 0.44 });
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

    function helicene(mirror) {
      // A crisp 3D 16-carbon helical ribbon (spiral staircase of fused rings)
      const atoms = [], bonds = [];
      const N = 14;
      for (let i = 0; i < N; i++) {
        const th = (i / (N - 1)) * 2.15 * Math.PI;
        const z = -1.6 + (i / (N - 1)) * 3.2;
        const rIn = 1.05, rOut = 2.05;
        const col = i < N / 2 ? "#44d1b6" : "#f4b942";
        atoms.push({ el: "C", p: [rIn * Math.cos(th), z, rIn * Math.sin(th)], r: 0.27, fill: col, hi: "#ffffff" });
        atoms.push({ el: "C", p: [rOut * Math.cos(th), z, rOut * Math.sin(th)], r: 0.30, fill: col, hi: "#ffffff" });
        const a = 2 * i, b = 2 * i + 1;
        bonds.push([a, b, { color: col }]);
        if (i > 0) {
          bonds.push([a - 2, a, { color: col }]);
          bonds.push([b - 2, b, { color: col }]);
        }
      }
      const mod = { atoms, bonds };
      return mirror ? reflectX(mod) : mod;
    }

    const ITEMS = {
      allene: {
        build: (m) => { const a = cumulene(2, ["Br", "H"], ["Br", "H"]); return m ? reflectX(a) : a; },
        extent: 3.6,
        tag: (m) => m ? "Chiral allene — mirror enantiomer" : "Chiral allene (axial chirality)",
        title: "Allene: two perpendicular double bonds",
        text: "Zero tetrahedral stereocentres, yet completely chiral: reflecting it across a mirror produces a non-superimposable enantiomer (designated Rₐ / Sₐ or P / M). First resolved experimentally in 1935 — 60 years after van 't Hoff predicted it!",
      },
      biphenyl: {
        build: biphenyl,
        extent: 4.5,
        tag: (m) => m ? "Atropisomer — opposite twist enantiomer" : "Hindered biphenyl atropisomer (twisted ~82°)",
        title: "Atropisomers: when steric bulk locks a single bond",
        text: "The bulky ortho substituents (–Br, –COOH, –Cl, –CH₃) cannot squeeze past each other through the flat 0° transition state. Rotation takes years at room temperature, so the two twisted conformers become bottleable enantiomers — the principle behind Nobel-winning BINAP asymmetric catalysts.",
      },
      helix: {
        build: helicene,
        extent: 3.4,
        tag: (m) => m ? "(M)-helicene — left-handed spiral" : "(P)-helicene — right-handed spiral",
        title: "Helicenes: molecular spiral staircases",
        text: "Ortho-fused benzene rings run into their own tails after 5–6 rings and must climb into a corkscrew helix. Right-handed (P, plus) and left-handed (M, minus) helicenes have enormous optical rotations (often >3,000°) despite having not a single stereocentre.",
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

  // ---------- Heteroatom pyramidal inversion (N vs P vs S=O) ----------
  (function () {
    const HETS = {
      N: {
        el: "N", label: "N", groups: ["Et", "Me", "H"],
        bar: "~25 kJ/mol", res: "No (flips ~10⁸ times/s)",
        note: "An sp³ amine zips through the flat sp² transition state effortlessly at room temperature, racemising in nanoseconds. (Only if N is locked inside a rigid cage like Tröger's base can its enantiomers be separated!)",
      },
      P: {
        el: "P", label: "P", groups: ["Ph", "Et", "Me"],
        bar: "~135 kJ/mol", res: "Yes — bottleable!",
        note: "Third-row phosphorus prefers high s-character in its lone pair and resists flattening into a planar sp² state. Chiral phosphines stay locked for years at room temperature and are workhorse ligands in asymmetric catalysis.",
      },
      S: {
        el: "S", label: "S", groups: ["O", "Ph", "Me"],
        bar: "~165 kJ/mol", res: "Yes — bottleable!",
        note: "A sulfoxide R¹–S(=O)–R² has three groups plus a lone pair on pyramidal sulfur. Esomeprazole (Nexium) is simply the pure (S)-sulfoxide enantiomer of omeprazole!",
      },
    };

    let het = "N", s = -1, anim = null; // s in [-1, +1]: -1 pyramid up, 0 planar TS, +1 inverted pyramid
    const slider = document.getElementById("invS");
    const btn = document.getElementById("invBtn");
    const tag = document.getElementById("invTag");
    const barOut = document.getElementById("invBar"), resOut = document.getElementById("invRes"), note = document.getElementById("invNote");

    const view = new Viewer(document.getElementById("inv3d"), {
      orient: q.view(-20, 14), extent: 2.9,
      onFrame() {
        if (!anim) return false;
        const p = Math.min(1, (performance.now() - anim.t0) / 1100);
        s = anim.a + (anim.b - anim.a) * ease(p);
        slider.value = Math.round(s * 100);
        if (p >= 1) anim = null;
        build();
      },
    });

    function build() {
      const cfg = HETS[het];
      const yApex = -0.68 * s; // moves from +0.68 (s=-1) through 0 (flat TS) to -0.68 (s=+1)
      const atoms = [{ el: cfg.el, p: [0, yApex, 0], label: cfg.label }];
      const bonds = [];
      // lone pair lobe on opposite side of the three substituents
      const lpY = yApex - 1.15 * s;
      if (Math.abs(s) > 0.15) {
        atoms.push({ el: "LP", p: [0, lpY, 0], label: "••", alpha: Math.min(1, Math.abs(s) * 1.4), r: 0.24 });
        bonds.push([0, 1, { color: "#f4b942", dash: true, alpha: Math.min(1, Math.abs(s) * 1.4) }]);
      }
      const rad = 1.45;
      cfg.groups.forEach((k, i) => {
        const g = IK.CIP_GROUPS[k] || { label: "O", el: "O" };
        const ang = (i * 120 + 20) * DEG;
        const idx = atoms.length;
        atoms.push({ el: g.el, p: [rad * Math.cos(ang), 0.35 * s, rad * Math.sin(ang)], label: k === "O" ? "O" : g.label.replace(/^–/, "") });
        bonds.push([0, idx, { order: het === "S" && k === "O" ? 2 : 1 }]);
      });
      view.setModel(atoms, bonds);
      const stateTxt = Math.abs(s) < 0.16 ? "Planar sp² transition state!" : s < 0 ? "Original pyramid" : "Inverted pyramid (mirror image)";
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
      view.dirty = true;
    });
    const seg = document.getElementById("invPick");
    seg.querySelectorAll("button").forEach((b) =>
      b.addEventListener("click", () => {
        seg.querySelectorAll("button").forEach((x) => x.setAttribute("aria-pressed", x === b));
        het = b.dataset.h;
        build();
      })
    );
    build();
  })();

  // ---------- 3D Coordination isomers ----------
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

    const PAIRS = {
      pt: {
        A: () => sqPlanar(true), B: () => sqPlanar(false),
        tagA: "cisplatin (cis) — potent anti-cancer drug",
        tagB: "transplatin (trans) — biologically inactive",
        title: "Square-planar geometric isomers: Pt(NH₃)₂Cl₂",
        text: "Cisplatin's two Cl ligands sit 90° apart — the exact spacing needed to cross-link two adjacent guanine bases on the same DNA strand, bending DNA and triggering cancer cell death. Transplatin's 180° Cl ligands cannot form that 1,2-intrastrand kink.",
      },
      co4: {
        A: () => oct(["Cl", "Cl", "N", "N", "N", "N"]),
        B: () => oct(["Cl", "N", "N", "N", "N", "Cl"]),
        tagA: "cis-[Co(NH₃)₄Cl₂]⁺ — deep violet (polar)",
        tagB: "trans-[Co(NH₃)₄Cl₂]⁺ — emerald green (nonpolar)",
        title: "Octahedral cis / trans diastereomers",
        text: "In cis, the two Cl ligands sit 90° apart; in trans, they sit 180° opposite each other. Even the colour flips dramatically (violet vs green) because the altered symmetry shifts the d-orbital splitting!",
      },
      facmer: {
        A: () => oct(["Cl", "Cl", "Cl", "N", "N", "N"]), // top, +x, +z = one triangular face!
        B: () => oct(["Cl", "Cl", "N", "N", "N", "Cl"]), // top, +x, bottom = meridian!
        tagA: "fac-[Co(NH₃)₃Cl₃] — facial (all 90°)",
        tagB: "mer-[Co(NH₃)₃Cl₃] — meridional (two at 180°)",
        title: "Octahedral fac / mer diastereomers (MA₃B₃)",
        text: "With three of each ligand, cis/trans no longer suffices. In fac (facial), the three Cl ligands form one triangular face of the octahedron (every Cl–Co–Cl angle is 90°). In mer (meridional), they slice around an equator (one Cl–Co–Cl angle is 180°).",
      },
      prop: {
        A: () => propeller(false), B: () => propeller(true),
        tagA: "Δ-[Co(en)₃]³⁺ — right-handed propeller",
        tagB: "Λ-[Co(en)₃]³⁺ — left-handed mirror propeller",
        title: "Octahedral optical isomers: Δ (delta) vs Λ (lambda)",
        text: "Wrap three bidentate ethylenediamine ('en') ligands around cobalt and the complex twists like a 3-bladed boat propeller. Mirror it and you get a non-superimposable enantiomer — optical activity with zero carbons needed at the stereocentre!",
      },
    };

    const vA = new Viewer(document.getElementById("coordA"), { orient: q.view(-28, 22), autoSpin: 0.25, extent: 3.1 });
    const vB = new Viewer(document.getElementById("coordB"), { orient: q.view(-28, 22), autoSpin: 0.25, extent: 3.1 });
    const tagA = document.getElementById("coordATag"), tagB = document.getElementById("coordBTag"), info = document.getElementById("coordInfo");

    function show(key) {
      const p = PAIRS[key];
      const mA = p.A(), mB = p.B();
      vA.setModel(mA.atoms, mA.bonds);
      vB.setModel(mB.atoms, mB.bonds);
      tagA.textContent = p.tagA;
      tagB.textContent = p.tagB;
      info.innerHTML = `<h4>${p.title}</h4><p>${p.text}</p>`;
    }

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
