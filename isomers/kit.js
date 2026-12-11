/* Isomers — shared toolkit.
   Ball-and-stick 3D <canvas> renderer (trimmed bond-to-rim joins, single/double/
   triple bonds, mirror planes, keyboard rotation, on-demand rAF loop), real-geometry
   molecule builders, pure stereochemistry math (IHD, CIP, R/S, E/Z, Fischer,
   pyranose 4C1 chair, helicene, propeller, trans-cyclooctene, norbornene, 3-point
   docking), SVG energyPlot & quiz helpers. Exposed as globalThis.IK (Node-testable). */
(function (root) {
  "use strict";
  const DEG = Math.PI / 180;

  // ---------- vectors ----------
  const v = {
    add: (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]],
    sub: (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]],
    mul: (a, s) => [a[0] * s, a[1] * s, a[2] * s],
    dot: (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2],
    cross: (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]],
    len: (a) => Math.hypot(a[0], a[1], a[2]),
    dist: (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]),
    norm: (a) => { const l = Math.hypot(a[0], a[1], a[2]) || 1; return [a[0] / l, a[1] / l, a[2] / l]; },
  };

  function perp(a) {
    const t = Math.abs(a[0]) < 0.85 ? [1, 0, 0] : [0, 1, 0];
    return v.norm(v.cross(a, t));
  }

  function angle(a, b, c) {
    const u = v.norm(v.sub(a, b)), w = v.norm(v.sub(c, b));
    return Math.acos(Math.max(-1, Math.min(1, v.dot(u, w)))) / DEG;
  }

  function dihedral(a, b, c, d) {
    const b0 = v.sub(a, b), b1 = v.norm(v.sub(c, b)), b2 = v.sub(d, c);
    const p = v.sub(b0, v.mul(b1, v.dot(b0, b1)));
    const q2 = v.sub(b2, v.mul(b1, v.dot(b2, b1)));
    return Math.atan2(v.dot(v.cross(b1, p), q2), v.dot(p, q2)) / DEG;
  }

  // ---------- quaternions ----------
  const q = {
    axis: (ax, ang) => {
      const s = Math.sin(ang / 2), n = v.norm(ax);
      return [Math.cos(ang / 2), n[0] * s, n[1] * s, n[2] * s];
    },
    mul: (a, b) => [
      a[0] * b[0] - a[1] * b[1] - a[2] * b[2] - a[3] * b[3],
      a[0] * b[1] + a[1] * b[0] + a[2] * b[3] - a[3] * b[2],
      a[0] * b[2] - a[1] * b[3] + a[2] * b[0] + a[3] * b[1],
      a[0] * b[3] + a[1] * b[2] - a[2] * b[1] + a[3] * b[0],
    ],
    norm: (a) => {
      const l = Math.hypot(a[0], a[1], a[2], a[3]) || 1;
      return [a[0] / l, a[1] / l, a[2] / l, a[3] / l];
    },
    slerp(a, b, t) {
      let d = a[0] * b[0] + a[1] * b[1] + a[2] * b[2] + a[3] * b[3];
      if (d < 0) { b = [-b[0], -b[1], -b[2], -b[3]]; d = -d; }
      if (d > 0.9995) return q.norm(a.map((x, i) => x + (b[i] - x) * t));
      const th = Math.acos(Math.max(-1, Math.min(1, d))), s = Math.sin(th);
      const wa = Math.sin((1 - t) * th) / s, wb = Math.sin(t * th) / s;
      return [a[0] * wa + b[0] * wb, a[1] * wa + b[1] * wb, a[2] * wa + b[2] * wb, a[3] * wa + b[3] * wb];
    },
    mat(a) {
      const [w, x, y, z] = a;
      return [
        [1 - 2 * (y * y + z * z), 2 * (x * y - w * z), 2 * (x * z + w * y)],
        [2 * (x * y + w * z), 1 - 2 * (x * x + z * z), 2 * (y * z - w * x)],
        [2 * (x * z - w * y), 2 * (y * z + w * x), 1 - 2 * (x * x + y * y)],
      ];
    },
    apply(a, p) {
      const m = q.mat(a);
      return [
        m[0][0] * p[0] + m[0][1] * p[1] + m[0][2] * p[2],
        m[1][0] * p[0] + m[1][1] * p[1] + m[1][2] * p[2],
        m[2][0] * p[0] + m[2][1] * p[1] + m[2][2] * p[2],
      ];
    },
    fromTo(a, b) {
      const u = v.norm(a), w = v.norm(b);
      const d = v.dot(u, w);
      if (d > 0.99999) return [1, 0, 0, 0];
      if (d < -0.99999) return q.axis(perp(u), Math.PI);
      return q.axis(v.cross(u, w), Math.acos(d));
    },
    fromFrame(ex, ey, ez) {
      const m = [ex, ey, ez];
      const tr = m[0][0] + m[1][1] + m[2][2];
      let w, x, y, z;
      if (tr > 0) {
        const s = Math.sqrt(tr + 1) * 2;
        w = 0.25 * s; x = (m[2][1] - m[1][2]) / s; y = (m[0][2] - m[2][0]) / s; z = (m[1][0] - m[0][1]) / s;
      } else if (m[0][0] > m[1][1] && m[0][0] > m[2][2]) {
        const s = Math.sqrt(1 + m[0][0] - m[1][1] - m[2][2]) * 2;
        w = (m[2][1] - m[1][2]) / s; x = 0.25 * s; y = (m[0][1] + m[1][0]) / s; z = (m[0][2] + m[2][0]) / s;
      } else if (m[1][1] > m[2][2]) {
        const s = Math.sqrt(1 + m[1][1] - m[0][0] - m[2][2]) * 2;
        w = (m[0][2] - m[2][0]) / s; x = (m[0][1] + m[1][0]) / s; y = 0.25 * s; z = (m[1][2] + m[2][1]) / s;
      } else {
        const s = Math.sqrt(1 + m[2][2] - m[0][0] - m[1][1]) * 2;
        w = (m[1][0] - m[0][1]) / s; x = (m[0][2] + m[2][0]) / s; y = (m[1][2] + m[2][1]) / s; z = 0.25 * s;
      }
      return q.norm([w, x, y, z]);
    },
    lookAlong(backDir, upHint) {
      const ez = v.norm(v.mul(backDir, -1));
      let ey = v.sub(upHint, v.mul(ez, v.dot(upHint, ez)));
      ey = v.len(ey) < 1e-5 ? perp(ez) : v.norm(ey);
      const ex = v.norm(v.cross(ey, ez));
      return q.fromFrame(ex, ey, ez);
    },
    view(yawDeg, pitchDeg, rollDeg = 0) {
      let r = q.axis([0, 1, 0], yawDeg * DEG);
      r = q.mul(q.axis([1, 0, 0], pitchDeg * DEG), r);
      if (rollDeg) r = q.mul(q.axis([0, 0, 1], rollDeg * DEG), r);
      return r;
    },
  };

  const ease = (t) => {
    const c = Math.max(0, Math.min(1, t));
    return c < 0.5 ? 4 * c * c * c : 1 - Math.pow(-2 * c + 2, 3) / 2;
  };
  const reduceMotion = () =>
    typeof window !== "undefined" &&
    window.matchMedia &&
    window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  // ---------- chemistry constants & element styles ----------
  const CC = 1.54, CDB = 1.34, CH = 1.09, CO = 1.43, CN = 1.47, CF = 1.35, CCL = 1.77, CBR = 1.94, CI = 2.14, TET = 109.4712;

  const ELEMENTS = {
    C:   { r: 0.37, fill: "#4d618a", hi: "#7f96c4", text: "#eef4ff" },
    H:   { r: 0.25, fill: "#e9eff9", hi: "#ffffff", text: "#09101d" },
    D:   { r: 0.26, fill: "#b8d7ff", hi: "#ffffff", text: "#09101d" },
    N:   { r: 0.38, fill: "#6294ff", hi: "#adc9ff", text: "#09101d" },
    O:   { r: 0.37, fill: "#ef5b5b", hi: "#ff9d9d", text: "#09101d" },
    F:   { r: 0.35, fill: "#6ee2a8", hi: "#b3f7d4", text: "#09101d" },
    Cl:  { r: 0.44, fill: "#44d1b6", hi: "#95f5e2", text: "#09101d" },
    Br:  { r: 0.49, fill: "#df7045", hi: "#ffaa8a", text: "#09101d" },
    I:   { r: 0.54, fill: "#a46bff", hi: "#d2b5ff", text: "#09101d" },
    S:   { r: 0.45, fill: "#f0cf4a", hi: "#fff09c", text: "#09101d" },
    P:   { r: 0.45, fill: "#f49c42", hi: "#ffd199", text: "#09101d" },
    Co:  { r: 0.50, fill: "#d472c8", hi: "#f7b5ef", text: "#09101d" },
    Pt:  { r: 0.52, fill: "#a6bdd6", hi: "#e0eeff", text: "#09101d" },
    Me:  { r: 0.43, fill: "#f4b942", hi: "#ffe08c", text: "#09101d" },
    Et:  { r: 0.46, fill: "#58c4dd", hi: "#a3e4f4", text: "#09101d" },
    OH:  { r: 0.42, fill: "#ff6f6f", hi: "#ffadad", text: "#09101d" },
    NH2: { r: 0.44, fill: "#6294ff", hi: "#adc9ff", text: "#09101d" },
    COOH:{ r: 0.50, fill: "#ff8fc7", hi: "#ffc7e3", text: "#09101d" },
    Ph:  { r: 0.48, fill: "#b08cff", hi: "#d9c4ff", text: "#09101d" },
    SubC:{ r: 0.48, fill: "#7fd4c4", hi: "#bdf5ea", text: "#09101d" },
    LP:  { r: 0.24, fill: "#f4b942", hi: "#fff0a8", text: "#09101d" },
  };

  // ---------- pure stereochemistry math ----------

  function ihd({ C = 0, H = 0, N = 0, X = 0 } = {}) {
    return C - (H + X) / 2 + N / 2 + 1;
  }

  function assignRS(p1, p2, p3, p4) {
    const det = v.dot(v.cross(v.sub(p2, p1), v.sub(p3, p1)), v.sub(p4, p1));
    if (Math.abs(det) < 1e-6) return "planar";
    return det > 0 ? "R" : "S";
  }

  function assignEZ(c1, c2, p1High, p2High) {
    const ax = v.norm(v.sub(c2, c1));
    const u1 = v.sub(p1High, c1);
    const u2 = v.sub(p2High, c2);
    const r1 = v.sub(u1, v.mul(ax, v.dot(u1, ax)));
    const r2 = v.sub(u2, v.mul(ax, v.dot(u2, ax)));
    const d = v.dot(r1, r2);
    if (Math.abs(d) < 1e-6) return "linear";
    return d > 0 ? "Z" : "E";
  }

  const CIP_GROUPS = {
    I:    { label: "–I",       short: "I",     el: "I",    Z: 53, shell2: [0, 0, 0],  shell3: [0, 0, 0],  bond: CI,   why: "Iodine (Z = 53)" },
    Br:   { label: "–Br",      short: "Br",    el: "Br",   Z: 35, shell2: [0, 0, 0],  shell3: [0, 0, 0],  bond: CBR,  why: "Bromine (Z = 35)" },
    Cl:   { label: "–Cl",      short: "Cl",    el: "Cl",   Z: 17, shell2: [0, 0, 0],  shell3: [0, 0, 0],  bond: CCL,  why: "Chlorine (Z = 17)" },
    SH:   { label: "–SH",      short: "SH",    el: "S",    Z: 16, shell2: [1, 0, 0],  shell3: [0, 0, 0],  bond: 1.82, why: "Sulfur (Z = 16)" },
    F:    { label: "–F",       short: "F",     el: "F",    Z: 9,  shell2: [0, 0, 0],  shell3: [0, 0, 0],  bond: CF,   why: "Fluorine (Z = 9)" },
    OCH3: { label: "–OCH₃",    short: "OMe",   el: "O",    Z: 8,  shell2: [6, 0, 0],  shell3: [1, 1, 1],  bond: CO,   why: "O (Z = 8) bonded to C" },
    OH:   { label: "–OH",      short: "OH",    el: "OH",   Z: 8,  shell2: [1, 0, 0],  shell3: [0, 0, 0],  bond: CO,   why: "O (Z = 8) bonded to H" },
    NH2:  { label: "–NH₂",     short: "NH₂",   el: "NH2",  Z: 7,  shell2: [1, 1, 0],  shell3: [0, 0, 0],  bond: CN,   why: "Nitrogen (Z = 7)" },
    COOH: { label: "–COOH",    short: "COOH",  el: "COOH", Z: 6,  shell2: [8, 8, 8],  shell3: [1, 0, 0],  bond: CC,   why: "C bonded to (O, O, O) — C=O counts O twice" },
    CHO:  { label: "–CHO",     short: "CHO",   el: "SubC", Z: 6,  shell2: [8, 8, 1],  shell3: [0, 0, 0],  bond: CC,   why: "C bonded to (O, O, H) — C=O counts O twice" },
    CH2OH:{ label: "–CH₂OH",   short: "CH₂OH", el: "SubC", Z: 6,  shell2: [8, 1, 1],  shell3: [1, 0, 0],  bond: CC,   why: "C bonded to (O, H, H)" },
    CN:   { label: "–C≡N",     short: "CN",    el: "SubC", Z: 6,  shell2: [7, 7, 7],  shell3: [0, 0, 0],  bond: 1.46, why: "C bonded to (N, N, N) — triple bond counts N thrice" },
    Ph:   { label: "–C₆H₅",    short: "Ph",    el: "Ph",   Z: 6,  shell2: [6, 6, 6],  shell3: [6, 6, 1],  bond: 1.51, why: "Phenyl C bonded to (C, C, C); next sphere on aromatic C is (C, C, H)" },
    tBu:  { label: "–C(CH₃)₃", short: "t-Bu",  el: "SubC", Z: 6,  shell2: [6, 6, 6],  shell3: [1, 1, 1],  bond: CC,   why: "C bonded to (C, C, C); next sphere on methyl C is (H, H, H)" },
    vinyl:{ label: "–CH=CH₂",  short: "CH=CH₂",el: "SubC", Z: 6,  shell2: [6, 6, 1],  shell3: [6, 1, 1],  bond: 1.50, why: "C bonded to (C, C, H) via C=C duplicate C; next sphere is (C, H, H)" },
    iPr:  { label: "–CH(CH₃)₂",short: "i-Pr",  el: "SubC", Z: 6,  shell2: [6, 6, 1],  shell3: [1, 1, 1],  bond: CC,   why: "C bonded to (C, C, H); next sphere on methyl C is (H, H, H)" },
    Et:   { label: "–CH₂CH₃",  short: "Et",    el: "Et",   Z: 6,  shell2: [6, 1, 1],  shell3: [1, 1, 1],  bond: CC,   why: "C bonded to (C, H, H)" },
    Me:   { label: "–CH₃",     short: "CH₃",   el: "Me",   Z: 6,  shell2: [1, 1, 1],  shell3: [0, 0, 0],  bond: CC,   why: "C bonded to (H, H, H)" },
    D:    { label: "–D (²H)",  short: "D",     el: "D",    Z: 1,  shell2: [0, 0, 0],  shell3: [0, 0, 0],  mass: 2, bond: CH, why: "Deuterium (Z = 1, mass 2 beats ¹H)" },
    H:    { label: "–H",       short: "H",     el: "H",    Z: 1,  shell2: [0, 0, 0],  shell3: [0, 0, 0],  mass: 1, bond: CH, why: "Hydrogen (Z = 1, mass 1)" },
  };

  function compareCIPTuple(a, b) {
    if (a.Z !== b.Z) return b.Z - a.Z;
    for (let i = 0; i < 3; i++) {
      const da = (a.shell2 && a.shell2[i]) || 0;
      const db = (b.shell2 && b.shell2[i]) || 0;
      if (da !== db) return db - da;
    }
    for (let i = 0; i < 3; i++) {
      const da = (a.shell3 && a.shell3[i]) || 0;
      const db = (b.shell3 && b.shell3[i]) || 0;
      if (da !== db) return db - da;
    }
    return (b.mass || 0) - (a.mass || 0);
  }

  function compareCIP(keyA, keyB) {
    const a = CIP_GROUPS[keyA], b = CIP_GROUPS[keyB];
    if (!a || !b) throw new Error("Unknown CIP group: " + keyA + " / " + keyB);
    return compareCIPTuple(a, b);
  }

  function rankCIP(keys) {
    const sorted = [...keys].sort(compareCIP);
    return keys.map((k) => sorted.findIndex((s) => compareCIP(s, k) === 0) + 1);
  }

  // Canonical tetrahedral unit vectors:
  // dirs [0, 1, 2, 3] with priorities [1, 2, 3, 4] give assignRS === "R".
  const SIN_TET = Math.sin((180 - TET) * DEG);
  const COS_TET = Math.cos((180 - TET) * DEG);
  const TET_DIRS = [
    [0, SIN_TET, COS_TET],
    [SIN_TET * Math.sin(120 * DEG), SIN_TET * Math.cos(120 * DEG), COS_TET],
    [SIN_TET * Math.sin(240 * DEG), SIN_TET * Math.cos(240 * DEG), COS_TET],
    [0, 0, -1],
  ];

  function tetraCentre(keys, opt = {}) {
    const center = opt.center || [0, 0, 0];
    const mirror = !!opt.mirror;
    const atoms = [{ el: opt.coreEl || "C", p: center, label: opt.coreLabel }];
    const bonds = [];
    const ranks = opt.showRank ? rankCIP(keys) : null;
    const pts = [];
    keys.forEach((k, i) => {
      const g = CIP_GROUPS[k] || { label: k, short: k, el: "C", bond: CC };
      const d = mirror ? [-TET_DIRS[i][0], TET_DIRS[i][1], TET_DIRS[i][2]] : TET_DIRS[i];
      const len = opt.scaleBond ? g.bond * opt.scaleBond : g.bond;
      const p = v.add(center, v.mul(d, len));
      pts.push(p);
      atoms.push({
        el: g.el,
        p,
        label: ranks ? String(ranks[i]) : (opt.labels !== false ? g.short : undefined),
        groupKey: k,
        rank: ranks ? ranks[i] : undefined,
        r: opt.uniformR ? 0.38 : undefined,
      });
      bonds.push([0, i + 1, { color: opt.bondColor }]);
    });
    const uniq = new Set(keys);
    let config = "achiral";
    if (uniq.size === 4) {
      const rks = rankCIP(keys);
      const byRank = [0, 0, 0, 0];
      rks.forEach((r, idx) => { byRank[r - 1] = pts[idx]; });
      config = assignRS(byRank[0], byRank[1], byRank[2], byRank[3]);
    }
    return { atoms, bonds, pts, config };
  }

  function reflectX(model) {
    return {
      atoms: model.atoms.map((a) => ({ ...a, p: [-a.p[0], a.p[1], a.p[2]] })),
      bonds: model.bonds.map((b) => [b[0], b[1], b[2] ? { ...b[2] } : undefined]),
    };
  }

  function shiftModel(model, delta) {
    return {
      atoms: model.atoms.map((a) => ({ ...a, p: v.add(a.p, delta) })),
      bonds: model.bonds.map((b) => [b[0], b[1], b[2] ? { ...b[2] } : undefined]),
    };
  }

  function mergeModels(m1, m2) {
    const off = m1.atoms.length;
    return {
      atoms: m1.atoms.concat(m2.atoms),
      bonds: m1.bonds.concat(m2.bonds.map((b) => [b[0] + off, b[1] + off, b[2]])),
    };
  }

  function alkene(left, right, opt = {}) {
    const c1 = [-CDB / 2, 0, 0], c2 = [CDB / 2, 0, 0];
    const atoms = [
      { el: "C", p: c1, label: opt.cLabels ? "C1" : undefined },
      { el: "C", p: c2, label: opt.cLabels ? "C2" : undefined },
    ];
    const bonds = [[0, 1, { order: 2 }]];
    const addSub = (ci, base, angDeg, key, hi) => {
      const g = CIP_GROUPS[key] || { label: key, short: key, el: "C", bond: CC };
      const d = [Math.cos(angDeg * DEG), Math.sin(angDeg * DEG), 0];
      const p = v.add(base, v.mul(d, g.bond));
      atoms.push({
        el: g.el,
        p,
        label: g.short,
        glow: hi ? "#f4b94244" : undefined,
        ringHighlight: hi,
        groupKey: key,
      });
      bonds.push([ci, atoms.length - 1]);
      return p;
    };
    const lHi = compareCIP(left[0], left[1]) <= 0 ? 0 : 1;
    const rHi = compareCIP(right[0], right[1]) <= 0 ? 0 : 1;
    const lSame = compareCIP(left[0], left[1]) === 0;
    const rSame = compareCIP(right[0], right[1]) === 0;
    const pL0 = addSub(0, c1, 120, left[0], opt.highlightHigh && !lSame && lHi === 0);
    const pL1 = addSub(0, c1, 240, left[1], opt.highlightHigh && !lSame && lHi === 1);
    const pR0 = addSub(1, c2, 60, right[0], opt.highlightHigh && !rSame && rHi === 0);
    const pR1 = addSub(1, c2, -60, right[1], opt.highlightHigh && !rSame && rHi === 1);
    const ez = lSame || rSame ? "none" : assignEZ(c1, c2, lHi === 0 ? pL0 : pL1, rHi === 0 ? pR0 : pR1);
    return { atoms, bonds, ez, lHi, rHi };
  }

  function cumulene(nDouble, left, right) {
    const nC = nDouble + 1;
    const span = (nC - 1) * 1.31;
    const atoms = [], bonds = [];
    for (let i = 0; i < nC; i++) {
      atoms.push({ el: "C", p: [-span / 2 + i * 1.31, 0, 0] });
      if (i > 0) bonds.push([i - 1, i, { order: 2 }]);
    }
    const cL = atoms[0].p, cR = atoms[nC - 1].p;
    const place = (ci, base, dir, key) => {
      const g = CIP_GROUPS[key] || { label: key, short: key, el: "C", bond: CC };
      const p = v.add(base, v.mul(v.norm(dir), g.bond));
      atoms.push({ el: g.el, p, label: g.short });
      bonds.push([ci, atoms.length - 1]);
    };
    const c60 = Math.cos(60 * DEG), s60 = Math.sin(60 * DEG);
    place(0, cL, [-c60, s60, 0], left[0]);
    place(0, cL, [-c60, -s60, 0], left[1]);
    if (nDouble % 2 === 1) {
      place(nC - 1, cR, [c60, s60, 0], right[0]);
      place(nC - 1, cR, [c60, -s60, 0], right[1]);
    } else {
      place(nC - 1, cR, [c60, 0, s60], right[0]);
      place(nC - 1, cR, [c60, 0, -s60], right[1]);
    }
    return { atoms, bonds };
  }

  // 3D substituted norbornene (bicyclo[2.2.1]hept-2-ene) with C2=C3 (1.34 Å) and C–C single bonds (1.52–1.54 Å).
  function norbornene(isEndo) {
    const P = [
      [-1.12,  0.00,  0.00], // 0: C1 bridgehead
      [-0.67, -0.56,  1.34], // 1: C2 (=C3 alkene front)
      [ 0.67, -0.56,  1.34], // 2: C3 (=C2 alkene front)
      [ 1.12,  0.00,  0.00], // 3: C4 bridgehead
      [ 0.77, -0.56, -1.38], // 4: C5 (substituted carbon)
      [-0.77, -0.56, -1.38], // 5: C6
      [ 0.00,  1.04,  0.00], // 6: C7 methano bridge
    ];
    const atoms = P.map((p, i) => ({ el: "C", p, label: i === 6 ? "C7" : (i === 4 ? "C5" : undefined), r: 0.34 }));
    const bonds = [
      [0, 1], [1, 2, { order: 2, color: "#44d1b6" }], [2, 3], [3, 4], [4, 5], [5, 0],
      [0, 6, { color: "#f4b942" }], [3, 6, { color: "#f4b942" }],
    ];
    // Exact tetrahedral (109.47°) substituent directions on C5 (index 4):
    // exo points upward/outward (toward C7 side); endo points downward/inward (under the ring toward C2=C3)
    const exoDir = [0.3585, 0.5864, -0.7263];
    const endoDir = [0.3585, -0.9267, -0.1123];
    const xPos = v.add(P[4], v.mul(isEndo ? endoDir : exoDir, 1.54));
    const hPos = v.add(P[4], v.mul(isEndo ? exoDir : endoDir, 1.09));
    atoms.push({ el: "COOH", p: xPos, label: "X", glow: isEndo ? "#ff8fc744" : "#44d1b644" });
    atoms.push({ el: "H", p: hPos, label: "H" });
    bonds.push([4, 7, { color: isEndo ? "#ff8fc7" : "#44d1b6" }], [4, 8]);
    atoms.push({ el: "H", p: v.add(P[6], [0, 0.78, 0.76]), r: 0.21 });
    atoms.push({ el: "H", p: v.add(P[6], [0, 0.78, -0.76]), r: 0.21 });
    bonds.push([6, 9], [6, 10]);
    return { atoms, bonds, xPos, alkeneMid: [0, -0.56, 1.34], bridgeTop: P[6] };
  }

  // Real CIP-aware two-stereocentre ethane derivative along x (C2 at -CC/2, C3 at +CC/2).
  function twoCentre(c2Groups, c3Groups, phiDeg = 180) {
    const c2 = [-CC / 2, 0, 0], c3 = [CC / 2, 0, 0];
    const atoms = [
      { el: "C", p: c2, label: "C2" },
      { el: "C", p: c3, label: "C3" },
    ];
    const bonds = [[0, 1]];
    const ax = Math.cos((180 - TET) * DEG), rad = Math.sin((180 - TET) * DEG);
    const dir = (aDeg, back) => [back ? ax : -ax, rad * Math.cos(aDeg * DEG), rad * Math.sin(aDeg * DEG)];
    const place = (carbon, ci, groups, back, offset) => {
      const pts = [];
      groups.forEach((key, k) => {
        const g = CIP_GROUPS[key] || { label: key, short: key, el: "C", bond: CC };
        const p = v.add(carbon, v.mul(dir(offset + k * 120, back), g.bond));
        pts.push({ key, p });
        atoms.push({ el: g.el, p, label: g.short });
        bonds.push([ci, atoms.length - 1]);
      });
      return pts;
    };
    const p2 = place(c2, 0, c2Groups, false, 0);
    const p3 = place(c3, 1, c3Groups, true, phiDeg);

    // Derive exact CIP descriptor for the bonded sibling carbon from its 3 substituents' atomic numbers!
    const chainTuple = (otherGroups) => {
      const z2 = otherGroups.map((k) => CIP_GROUPS[k].Z).sort((a, b) => b - a);
      const z3 = otherGroups.flatMap((k) => CIP_GROUPS[k].shell2 || [0]).sort((a, b) => b - a).slice(0, 3);
      return { Z: 6, shell2: z2, shell3: z3, mass: 0 };
    };

    const rsAt = (otherPos, subPts, otherGroups) => {
      const list = subPts.map((s) => ({ p: s.p, tup: CIP_GROUPS[s.key] }));
      list.push({ p: otherPos, tup: chainTuple(otherGroups) });
      // Check for duplicate priorities -> achiral!
      for (let i = 0; i < 4; i++) {
        for (let j = i + 1; j < 4; j++) {
          if (compareCIPTuple(list[i].tup, list[j].tup) === 0) return "achiral";
        }
      }
      list.sort((a, b) => compareCIPTuple(a.tup, b.tup));
      return assignRS(list[0].p, list[1].p, list[2].p, list[3].p);
    };

    const cfg2 = rsAt(c3, p2, c3Groups);
    const cfg3 = rsAt(c2, p3, c2Groups);
    return { atoms, bonds, cfg2, cfg3 };
  }

  // Exact 3D Fischer cross R/S evaluator:
  // slots = [top (dash), right (wedge), bottom (dash), left (wedge)]
  const FISCH_PTS = [[0, 1, -1], [1, 0, 1], [0, -1, -1], [-1, 0, 1]];
  function fischerRS(slots, rankByKey) {
    const byR = [0, 0, 0, 0];
    slots.forEach((k, i) => { byR[rankByKey[k] - 1] = FISCH_PTS[i]; });
    return assignRS(byR[0], byR[1], byR[2], byR[3]);
  }

  // Genuine 3D 4C1 D-pyranose chair coordinates (ring order: 0:O, 1:C1, 2:C2, 3:C3, 4:C4, 5:C5).
  // Seat rectangle: C2(2), C3(3), C5(5), O(0) lie in z=0? Even cleaner: exact D3d cyclohexane chair
  // with alternating z = +/- 0.25 Å so every ring angle is ~110.5° and every axial points strictly +/-Y!
  // Convention: viewing with O at back-right (UP), C1 right (DOWN), C2 front-right (UP),
  // C3 front-left (DOWN), C4 left (UP), C5 back-left (DOWN):
  //   UP vertices:   O(0), C2(2), C4(4) -> axial UP (+y), equatorial slightly DOWN (-y)
  //   DOWN vertices: C1(1), C3(3), C5(5) -> axial DOWN (-y), equatorial slightly UP (+y)
  function pyranoseChair() {
    const R = 1.46, dz = 0.26;
    // Place 6 vertices around the y-axis so C4 is left, C1 is right, C2/C3 in front (+z), O/C5 in back (-z)
    const spec = [
      { id: "O",  ang: -60,  up: true  }, // back-right UP
      { id: "C1", ang: 0,    up: false }, // right DOWN
      { id: "C2", ang: 60,   up: true  }, // front-right UP
      { id: "C3", ang: 120,  up: false }, // front-left DOWN
      { id: "C4", ang: 180,  up: true  }, // left UP
      { id: "C5", ang: 240,  up: false }, // back-left DOWN
    ];
    const verts = spec.map((s) => {
      const rad = s.ang * DEG;
      const p = [R * Math.cos(rad), s.up ? dz : -dz, R * Math.sin(rad)];
      const axDir = [0, s.up ? 1 : -1, 0];
      // Equatorial points radially outward and opposite-tilt by 19.5° (cos 70.5° = 1/3)
      const eqDir = v.norm([Math.cos(rad) * 0.943, s.up ? -0.333 : 0.333, Math.sin(rad) * 0.943]);
      return { id: s.id, p, up: s.up, axDir, eqDir };
    });
    return verts;
  }

  // Right-handed (P) [6]helicene built from 6 ortho-fused benzene rings (26 carbons, C–C ~1.37–1.44 Å).
  // Using [r * cos(th), y, -r * sin(th)] gives positive Frenet torsion (r x t) · (+y) > 0 for (P).
  function helicene(mirror) {
    const atoms = [], bonds = [];
    const nRings = 6;
    const dTh = 60 * DEG;
    const pitch = 0.58; // vertical rise per ring (~3.48 Å over 6 rings)
    const rIn = 1.28, rMid = 2.68, rOut = 3.60;
    const pt = (r, th, y) => [r * Math.cos(th), y, -r * Math.sin(th)];

    const inner = [], mid = [];
    for (let i = 0; i <= nRings; i++) {
      const th = i * dTh - (nRings * dTh) / 2;
      const y = (i - nRings / 2) * pitch;
      const col = i < nRings / 2 ? "#44d1b6" : "#f4b942";
      inner.push(atoms.length);
      atoms.push({ el: "C", p: pt(rIn, th, y), r: 0.28, fill: col, hi: "#ffffff" });
      mid.push(atoms.length);
      atoms.push({ el: "C", p: pt(rMid, th, y), r: 0.30, fill: col, hi: "#ffffff" });
      bonds.push([inner[i], mid[i], { color: col }]);
    }
    for (let i = 0; i < nRings; i++) {
      const thA = i * dTh - (nRings * dTh) / 2;
      const th1 = thA + dTh * 0.31, th2 = thA + dTh * 0.69;
      const yA = (i - nRings / 2) * pitch;
      const y1 = yA + pitch * 0.31, y2 = yA + pitch * 0.69;
      const col = i < nRings / 2 ? "#44d1b6" : "#f4b942";
      const o1 = atoms.length;
      atoms.push({ el: "C", p: pt(rOut, th1, y1), r: 0.30, fill: col, hi: "#ffffff" });
      const o2 = atoms.length;
      atoms.push({ el: "C", p: pt(rOut, th2, y2), r: 0.30, fill: col, hi: "#ffffff" });
      bonds.push(
        [inner[i], inner[i + 1], { color: col }],
        [mid[i], o1, { color: col }],
        [o1, o2, { color: col, order: 2 }],
        [o2, mid[i + 1], { color: col }]
      );
    }
    const mod = { atoms, bonds, spine: inner.map((idx) => atoms[idx].p) };
    if (!mirror) return mod;
    const ref = reflectX(mod);
    ref.spine = mod.spine.map((p) => [-p[0], p[1], p[2]]);
    return ref;
  }

  // Octahedral Δ (mirror=false) vs Λ (mirror=true) [Co(en)3]3+ propeller.
  // Verified down C3=[1,1,1]: front face (+x,+y,+z) twists clockwise (-60°) to back face (-x,-y,-z) = Δ.
  function propeller(mirror) {
    const L = 1.95;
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
      const m1 = v.add(v.mul(a, 0.78), v.mul(b, 0.34));
      const m2 = v.add(v.mul(a, 0.34), v.mul(b, 0.78));
      const c1 = atoms.length;
      atoms.push({ el: "C", p: v.mul(v.norm(m1), 2.55), r: 0.26, fill: col, hi: "#ffffff" });
      const c2 = atoms.length;
      atoms.push({ el: "C", p: v.mul(v.norm(m2), 2.55), r: 0.26, fill: col, hi: "#ffffff" });
      bonds.push([i1, c1, { color: col }], [c1, c2, { color: col }], [c2, i2, { color: col }]);
    });
    const mod = { atoms, bonds };
    return mirror ? reflectX(mod) : mod;
  }

  // Authentic C2-symmetric planar-chiral trans-cyclooctene:
  // C1=C2 (1.34 Å) at front (+z); C3 goes UP-right and C8 goes DOWN-left (|dihedral| ≈ 140°!),
  // while the 6-carbon strap C3..C8 arches cleanly behind (-z) on one face of the alkene plane.
  function transCyclooctene(mirror) {
    const P = [
      [-0.67,  0.00,  1.02], // 0: C1 (=C2)
      [ 0.67,  0.00,  1.02], // 1: C2 (=C1)
      [ 1.42,  1.26,  0.56], // 2: C3 (UP-right)
      [ 1.64,  1.20, -0.96], // 3: C4
      [ 0.56,  0.52, -1.80], // 4: C5
      [-0.56, -0.52, -1.80], // 5: C6
      [-1.64, -1.20, -0.96], // 6: C7
      [-1.42, -1.26,  0.56], // 7: C8 (DOWN-left)
    ];
    const atoms = P.map((p, i) => ({
      el: "C", p,
      fill: i <= 1 ? "#f4b942" : "#44d1b6",
      hi: "#ffffff",
      label: i <= 1 ? "C" : undefined,
      labelColor: "#09101d",
      r: i <= 1 ? 0.36 : 0.30,
    }));
    const bonds = [
      [0, 1, { order: 2, color: "#f4b942" }],
      [1, 2, { color: "#44d1b6" }], [2, 3, { color: "#44d1b6" }], [3, 4, { color: "#44d1b6" }],
      [4, 5, { color: "#44d1b6" }], [5, 6, { color: "#44d1b6" }], [6, 7, { color: "#44d1b6" }],
      [7, 0, { color: "#44d1b6" }],
    ];
    // Trans vinyl hydrogens: H1 UP-left on C1, H2 DOWN-right on C2 (sp2 angles ~117-121°, |dihedral| ≈ 151°)
    const h1 = v.add(P[0], v.mul(v.norm([-0.46,  0.86, 0.22]), CH));
    const h2 = v.add(P[1], v.mul(v.norm([ 0.46, -0.86, 0.22]), CH));
    atoms.push({ el: "H", p: h1, label: "H" });
    atoms.push({ el: "H", p: h2, label: "H" });
    bonds.push([0, 8], [1, 9]);
    const mod = { atoms, bonds };
    return mirror ? reflectX(mod) : mod;
  }

  // Pure 2D/3D three-point chiral receptor docking evaluator:
  // Three NON-COLLINEAR pockets arranged at an equilateral triangle on a chiral receptor plane:
  //   A (H-bond): top-left (-R*sin60, -R*0.5), B (Ionic): front-bottom (0, +R), C (Lipophilic): top-right (+R*sin60, -R*0.5)
  // Active enantiomer has cyclic order [A, B, C] around the triangle -> matches 3/3 at rot=0°.
  // Mirror enantiomer has reversed cyclic order [C, B, A] -> mathematically matches AT MOST 1/3 if concentric
  // or AT MOST 2/3 even with optimal lateral shift — NEVER 3/3 at any angle 0..359°!
  function dockEvaluate(isMirror, rotDeg) {
    const cx = 340, cy = 152, rx = 112, ry = 46;
    // Pocket positions on the isometric receptor plane (angles: A=210°, B=90°, C=-30°)
    const pockets = {
      A: { x: cx + rx * Math.cos(210 * DEG), y: cy + ry * Math.sin(210 * DEG) },
      B: { x: cx + rx * Math.cos(90 * DEG),  y: cy + ry * Math.sin(90 * DEG)  },
      C: { x: cx + rx * Math.cos(-30 * DEG), y: cy + ry * Math.sin(-30 * DEG) },
    };
    const order = isMirror ? ["C", "B", "A"] : ["A", "B", "C"];
    const baseAngles = [210, 90, -30];
    const feet = order.map((k, i) => {
      const a = (baseAngles[i] + rotDeg) * DEG;
      const x = cx + rx * Math.cos(a);
      const y = cy + ry * Math.sin(a);
      const pk = pockets[k];
      // Match in TRUE 2D plane coordinates (both X and depth Y must align!)
      const d = Math.hypot((x - pk.x) / rx, (y - pk.y) / ry);
      return { k, x, y, hit: d < 0.26 };
    });
    const matches = feet.filter((f) => f.hit).length;
    return { pockets, feet, matches };
  }

  // ---------- 3D Canvas Viewer (trimmed bonds, keyboard controls, on-demand rAF) ----------
  class Viewer {
    constructor(canvas, opts = {}) {
      this.canvas = canvas;
      this.canvas.__viewer = this;
      this.ctx = canvas.getContext("2d");
      this.atoms = [];
      this.bonds = [];
      this.planes = opts.planes || [];
      this.initialOrient = opts.orient ? [...opts.orient] : q.view(-24, 16);
      this.orient = [...this.initialOrient];
      this.zoom = opts.zoom || 1;
      this.autoSpin = opts.autoSpin || 0;
      this.spinAxis = opts.spinAxis || [0, 1, 0];
      this.onDraw = opts.onDraw || null;
      this.onFrame = opts.onFrame || null;
      this.onUserDrag = opts.onUserDrag || null;
      this.interactive = opts.interactive !== false;
      this.extent = opts.extent || 3.2;
      this._anim = null;
      this._dragging = false;
      this._dragDist = 0;
      this._last = performance.now();
      this._dirty = true;
      this._raf = null;
      this._visible = true;
      this.isPaused = false;
      this._spinBtn = null;
      this._hasTag = !!(canvas.parentElement && canvas.parentElement.querySelector(".tag"));
      this._loop = this._loop.bind(this);
      this._setupSize();
      if (this.interactive) this._setupInput();
      if (this.autoSpin && !reduceMotion()) this._setupSpinToggle();
      if (typeof IntersectionObserver !== "undefined") {
        new IntersectionObserver((es) => {
          this._visible = es[0].isIntersecting;
          if (this._visible) this.requestRender();
        }).observe(canvas);
      }
      this.requestRender();
    }
    isIdle() {
      return this._visible && !this._dragging && !this.isPaused && !this._anim;
    }
    setPaused(paused) {
      this.isPaused = !!paused;
      if (this._spinBtn) {
        this._spinBtn.setAttribute("aria-pressed", this.isPaused ? "true" : "false");
        this._spinBtn.setAttribute("aria-label", this.isPaused ? "Resume rotation" : "Pause rotation");
        this._spinBtn.textContent = this.isPaused ? "▶\uFE0E" : "⏸\uFE0E";
      }
      if (!this.isPaused && this.autoSpin && !reduceMotion()) this.requestRender();
    }
    _setupSpinToggle() {
      const stage = this.canvas.parentElement;
      if (!stage || !stage.classList.contains("stage") || stage.querySelector(".spin-toggle")) return;
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "spin-toggle";
      btn.setAttribute("aria-pressed", "false");
      btn.setAttribute("aria-label", "Pause rotation");
      btn.textContent = "⏸\uFE0E";
      btn.addEventListener("click", () => this.setPaused(!this.isPaused));
      stage.appendChild(btn);
      this._spinBtn = btn;
    }
    requestRender() {
      this._dirty = true;
      if (!this._raf && typeof requestAnimationFrame !== "undefined") {
        this._last = performance.now();
        this._raf = requestAnimationFrame(this._loop);
      }
    }
    _setupSize() {
      let dprMql = null;
      const fit = () => {
        const r = this.canvas.getBoundingClientRect();
        const dpr = Math.min(window.devicePixelRatio || 1, 2);
        this.w = Math.max(1, r.width);
        this.h = Math.max(1, r.height);
        this.canvas.width = Math.round(this.w * dpr);
        this.canvas.height = Math.round(this.h * dpr);
        this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        if (this.atoms.length) {
          this.draw();
          this._dirty = false;
        } else {
          this.requestRender();
        }
        if (typeof window !== "undefined" && window.matchMedia) {
          if (dprMql) dprMql.removeEventListener("change", fit);
          dprMql = window.matchMedia(`(resolution: ${window.devicePixelRatio || 1}dppx)`);
          dprMql.addEventListener("change", fit, { once: true });
        }
      };
      fit();
      if (typeof ResizeObserver !== "undefined") new ResizeObserver(fit).observe(this.canvas);
      else window.addEventListener("resize", fit);
    }
    _setupInput() {
      const c = this.canvas;
      if (!c.hasAttribute("tabindex")) c.setAttribute("tabindex", "0");
      c.setAttribute("role", "img");
      c.setAttribute("aria-roledescription", "3D model");
      const hint = c.parentElement && c.parentElement.querySelector(".hint");
      if (hint) {
        if (!hint.id) hint.id = (c.id || "stage") + "-hint";
        c.setAttribute("aria-describedby", hint.id);
      }
      let lx = 0, ly = 0, id = null;
      c.addEventListener("pointerdown", (e) => {
        id = e.pointerId; lx = e.clientX; ly = e.clientY;
        this._dragging = true;
        this._dragDist = 0;
        this._anim = null;
        c.setPointerCapture(id);
      });
      c.addEventListener("pointermove", (e) => {
        if (!this._dragging || e.pointerId !== id) return;
        const dx = e.clientX - lx, dy = e.clientY - ly;
        lx = e.clientX; ly = e.clientY;
        this._dragDist += Math.hypot(dx, dy);
        const k = 0.01;
        this.orient = q.norm(q.mul(q.axis([0, 1, 0], dx * k), this.orient));
        this.orient = q.norm(q.mul(q.axis([1, 0, 0], dy * k), this.orient));
        if (this._dragDist > 4) {
          if (this.autoSpin && !this.isPaused) this.setPaused(true);
          if (this.onUserDrag) this.onUserDrag();
        }
        this.requestRender();
      });
      const end = (e) => {
        if (e.pointerId === id) {
          this._dragging = false;
          id = null;
        }
      };
      c.addEventListener("pointerup", end);
      c.addEventListener("pointercancel", end);
      c.addEventListener("keydown", (e) => {
        const step = 12 * DEG;
        if (e.key === "ArrowLeft") { e.preventDefault(); this._anim = null; this.orient = q.norm(q.mul(q.axis([0, 1, 0], -step), this.orient)); }
        else if (e.key === "ArrowRight") { e.preventDefault(); this._anim = null; this.orient = q.norm(q.mul(q.axis([0, 1, 0], step), this.orient)); }
        else if (e.key === "ArrowUp") { e.preventDefault(); this._anim = null; this.orient = q.norm(q.mul(q.axis([1, 0, 0], -step), this.orient)); }
        else if (e.key === "ArrowDown") { e.preventDefault(); this._anim = null; this.orient = q.norm(q.mul(q.axis([1, 0, 0], step), this.orient)); }
        else if (e.key === "r" || e.key === "R") { this._anim = null; this.orient = [...this.initialOrient]; }
        else return;
        if (this.autoSpin && !this.isPaused) this.setPaused(true);
        if (this.onUserDrag) this.onUserDrag();
        this.requestRender();
      });
    }
    setModel(atoms, bonds, planes) {
      this.atoms = atoms;
      this.bonds = bonds;
      if (planes !== undefined) this.planes = planes;
      if (this.w > 1 && this.h > 1 && this.atoms.length) {
        this.draw();
        this._dirty = false;
      }
      this.requestRender();
    }
    turnTo(target, ms = 1100) {
      if (reduceMotion() || ms <= 0) { this._anim = null; this.orient = target; this.requestRender(); return; }
      this._anim = { from: this.orient, to: target, t0: performance.now(), ms };
      this.requestRender();
    }
    project(p) {
      const m = this._m || q.mat(this.orient);
      const x = m[0][0] * p[0] + m[0][1] * p[1] + m[0][2] * p[2];
      const y = m[1][0] * p[0] + m[1][1] * p[1] + m[1][2] * p[2];
      const z = m[2][0] * p[0] + m[2][1] * p[1] + m[2][2] * p[2];
      const topPad = this._hasTag ? (this.w < 480 ? 44 : 30) : 0;
      const availH = Math.max(40, this.h - topPad);
      const s = (Math.min(this.w, availH) / (2 * this.extent)) * this.zoom;
      const D = 15;
      const f = D / Math.max(2, D - z);
      return { x: this.w / 2 + x * s * f, y: topPad + availH / 2 - y * s * f, z, f, s: s * f };
    }
    _loop(now) {
      this._raf = null;
      const dt = Math.max(0, Math.min(0.05, (now - this._last) / 1000));
      this._last = now;
      let keepAlive = false;
      if (this.onFrame) {
        if (this.onFrame(dt, now) !== false) { this._dirty = true; keepAlive = true; }
      }
      if (this._anim) {
        const a = this._anim;
        const t = Math.max(0, Math.min(1, (now - a.t0) / a.ms));
        this.orient = q.slerp(a.from, a.to, ease(t));
        if (t >= 1) {
          this._anim = null;
          if (this.autoSpin && !this._dragging && !this.isPaused && !reduceMotion()) keepAlive = true;
        }
        else keepAlive = true;
        this._dirty = true;
      } else if (this.autoSpin && !this._dragging && !this.isPaused && !reduceMotion()) {
        if (this._visible) {
          this.orient = q.norm(q.mul(q.axis(this.spinAxis, this.autoSpin * dt), this.orient));
          this._dirty = true;
          keepAlive = true;
        }
      }
      if (this._dirty && this._visible) {
        this.draw();
        this._dirty = false;
      }
      if (keepAlive && this._visible) {
        this._raf = requestAnimationFrame(this._loop);
      }
    }
    draw() {
      const ctx = this.ctx;
      this._m = q.mat(this.orient);
      ctx.clearRect(0, 0, this.w, this.h);
      const P = this.atoms.map((a) => this.project(a.p));
      const items = [];

      (this.planes || []).forEach((pl) => {
        const pp = pl.pts.map((pt) => this.project(pt));
        const z = pp.reduce((s, p) => s + p.z, 0) / pp.length;
        items.push({ z, kind: "p", pp, pl });
      });

      this.bonds.forEach((b) => {
        const i = b[0], j = b[1], o = b[2] || {};
        const A = P[i], B = P[j];
        if (!A || !B) return;
        const stA = this._atomStyle(this.atoms[i]), stB = this._atomStyle(this.atoms[j]);
        const rA = stA.r * A.s * 0.86, rB = stB.r * B.s * 0.86;
        const dx = B.x - A.x, dy = B.y - A.y;
        const dist = Math.hypot(dx, dy);
        if (dist <= rA + rB + 1) return; // spheres touch/overlap on screen — don't slash across atom discs!
        const ux = dx / dist, uy = dy / dist;
        // Trim both ends cleanly to the projected sphere rims so bonds NEVER paint over atom labels!
        const T1 = { x: A.x + ux * rA, y: A.y + uy * rA, z: A.z, s: A.s };
        const T2 = { x: B.x - ux * rB, y: B.y - uy * rB, z: B.z, s: B.s };
        const ca = o.color || stA.fill;
        const cb = o.color || stB.fill;
        const order = o.order || 1;
        const w = o.width || (order > 1 ? 0.11 : 0.16);
        items.push({
          z: (A.z + B.z) / 2 - 0.02,
          kind: "b", a: T1, b: T2, ca, cb, w, order, dash: o.dash, alpha: o.alpha,
        });
      });

      this.atoms.forEach((a, i) => {
        if (!a.hidden) items.push({ z: P[i].z, kind: "a", p: P[i], a });
      });

      items.sort((x, y) => x.z - y.z);

      for (const it of items) {
        if (it.kind === "p") {
          ctx.save();
          ctx.beginPath();
          it.pp.forEach((pt, idx) => (idx ? ctx.lineTo(pt.x, pt.y) : ctx.moveTo(pt.x, pt.y)));
          ctx.closePath();
          ctx.fillStyle = it.pl.fill || "rgba(68, 209, 182, 0.14)";
          ctx.fill();
          ctx.strokeStyle = it.pl.stroke || "rgba(68, 209, 182, 0.55)";
          ctx.lineWidth = 1.6;
          if (it.pl.dash) ctx.setLineDash(it.pl.dash);
          ctx.stroke();
          ctx.restore();
        } else if (it.kind === "b") {
          this._drawBond(ctx, it);
        } else {
          this._drawAtom(ctx, it.p, it.a);
        }
      }
      if (this.onDraw) this.onDraw(ctx, this);
    }
    _drawBond(ctx, it) {
      const dx = it.b.x - it.a.x, dy = it.b.y - it.a.y;
      const len = Math.hypot(dx, dy);
      if (len < 0.5) return;
      const nx = -dy / len, ny = dx / len;
      const avgS = (it.a.s + it.b.s) / 2;
      const wpx = it.w * avgS;
      // Smoothly taper double/triple offset when bond approaches end-on (no whipping singularity)
      const foreshorten = Math.min(1, len / Math.max(8, avgS * 0.45));
      const offsets = it.order === 3
        ? [-wpx * 1.35 * foreshorten, 0, wpx * 1.35 * foreshorten]
        : it.order === 2 ? [-wpx * 0.8 * foreshorten, wpx * 0.8 * foreshorten] : [0];
      ctx.globalAlpha = it.alpha == null ? 1 : it.alpha;
      ctx.lineCap = it.dash ? "butt" : "round";
      ctx.setLineDash(it.dash ? [5, 5] : []);
      const mx = (it.a.x + it.b.x) / 2, my = (it.a.y + it.b.y) / 2;
      for (const off of offsets) {
        ctx.lineCap = it.dash ? "butt" : "round";
        const ax = it.a.x + nx * off, ay = it.a.y + ny * off;
        const bx = it.b.x + nx * off, by = it.b.y + ny * off;
        const mox = mx + nx * off, moy = my + ny * off;
        // Single continuous outline (no dark midpoint seam!)
        if (!it.dash) {
          ctx.strokeStyle = "#09101d";
          ctx.lineWidth = wpx + 2.6;
          ctx.beginPath(); ctx.moveTo(ax, ay); ctx.lineTo(bx, by); ctx.stroke();
        }
        if (it.ca === it.cb) {
          ctx.strokeStyle = it.ca;
          ctx.lineWidth = wpx;
          ctx.beginPath(); ctx.moveTo(ax, ay); ctx.lineTo(bx, by); ctx.stroke();
        } else {
          ctx.lineCap = "butt";
          ctx.strokeStyle = it.ca;
          ctx.lineWidth = wpx;
          ctx.beginPath(); ctx.moveTo(ax, ay); ctx.lineTo(mox, moy); ctx.stroke();
          ctx.strokeStyle = it.cb;
          ctx.beginPath(); ctx.moveTo(mox, moy); ctx.lineTo(bx, by); ctx.stroke();
        }
      }
      ctx.setLineDash([]);
      ctx.globalAlpha = 1;
    }
    _atomStyle(a) {
      const base = ELEMENTS[a.el] || ELEMENTS.C;
      return { r: a.r || base.r, fill: a.fill || base.fill, hi: a.hi || base.hi, text: a.labelColor || base.text || "#09101d" };
    }
    _drawAtom(ctx, p, a) {
      const st = this._atomStyle(a);
      const r = st.r * p.s;
      ctx.globalAlpha = a.alpha == null ? 1 : a.alpha;
      if (a.glow) {
        ctx.fillStyle = a.glow;
        ctx.beginPath(); ctx.arc(p.x, p.y, r * 1.72, 0, Math.PI * 2); ctx.fill();
      }
      if (a.ringHighlight) {
        ctx.strokeStyle = "#f4b942";
        ctx.lineWidth = 2.6;
        ctx.beginPath(); ctx.arc(p.x, p.y, r + 4.2, 0, Math.PI * 2); ctx.stroke();
      }
      ctx.fillStyle = "#09101d";
      ctx.beginPath(); ctx.arc(p.x, p.y, r + 1.6, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = st.fill;
      ctx.beginPath(); ctx.arc(p.x, p.y, r, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = st.hi;
      ctx.globalAlpha *= 0.48;
      ctx.beginPath(); ctx.arc(p.x - r * 0.3, p.y - r * 0.32, r * 0.38, 0, Math.PI * 2); ctx.fill();
      ctx.globalAlpha = a.alpha == null ? 1 : a.alpha;
      if (a.label) {
        // Auto-fit font size cleanly inside sphere diameter
        const maxW = r * 1.72;
        const charRatio = a.label.length <= 1 ? 1.0 : a.label.length === 2 ? 0.8 : a.label.length === 3 ? 0.62 : 0.47;
        const fs = Math.max(8.5, Math.min(15, Math.min(r * charRatio, maxW / (a.label.length * 0.56))));
        ctx.font = `800 ${fs.toFixed(1)}px Nunito, sans-serif`;
        ctx.fillStyle = st.text;
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillText(a.label, p.x, p.y + 0.5);
      }
      ctx.globalAlpha = 1;
    }
  }

  // ---------- SVG helpers & energy plot ----------
  const SVGNS = "http://www.w3.org/2000/svg";
  function el(tag, attrs = {}, parent) {
    const e = document.createElementNS(SVGNS, tag);
    for (const k in attrs) e.setAttribute(k, attrs[k]);
    if (parent) parent.appendChild(e);
    return e;
  }

  function svgText(parent, x, y, text, attrs = {}) {
    const e = el("text", { x, y, ...attrs }, parent);
    e.textContent = text;
    return e;
  }

  function energyPlot(svg, opt) {
    const W = opt.width || 560, H = opt.height || 230;
    const m = { l: 54, r: 16, t: 18, b: 38 };
    svg.setAttribute("viewBox", `0 0 ${W} ${H}`);
    svg.innerHTML = "";
    const x0 = opt.xmin ?? -1, x1 = opt.xmax ?? 1, y0 = opt.ymin ?? 0, y1 = opt.ymax ?? 180;
    const X = (x) => m.l + ((x - x0) / (x1 - x0)) * (W - m.l - m.r);
    const Y = (y) => H - m.b - ((y - y0) / (y1 - y0)) * (H - m.t - m.b);
    const g = el("g", {}, svg);
    (opt.yticks || []).forEach((t) => {
      el("line", { x1: m.l, x2: W - m.r, y1: Y(t), y2: Y(t), stroke: "#ffffff12" }, g);
      svgText(g, m.l - 8, Y(t) + 4, String(t), { "text-anchor": "end", fill: "#93a7c4", "font-size": 11.5 });
    });
    if (opt.refLine != null) {
      el("line", { x1: m.l, x2: W - m.r, y1: Y(opt.refLine), y2: Y(opt.refLine), stroke: "#ff6f6f77", "stroke-dasharray": "5 4", "stroke-width": 1.6 }, g);
      svgText(g, W - m.r, Y(opt.refLine) - 6, opt.refLabel || "", {
        "text-anchor": "end", fill: "#ff6f6f", "font-size": 11.5, "font-weight": 800,
        "paint-order": "stroke", stroke: "#101a2c", "stroke-width": 4,
      });
    }
    let d = "";
    const N = 160;
    for (let i = 0; i <= N; i++) {
      const x = x0 + ((x1 - x0) * i) / N;
      d += (i ? "L" : "M") + X(x).toFixed(1) + " " + Y(opt.f(x)).toFixed(1);
    }
    el("path", { d: d + `L${X(x1)} ${Y(y0)}L${X(x0)} ${Y(y0)}Z`, fill: opt.fill || "#44d1b618" }, g);
    el("path", { d, fill: "none", stroke: opt.color || "#44d1b6", "stroke-width": 3, "stroke-linejoin": "round" }, g);
    svgText(g, (m.l + W - m.r) / 2, H - 6, opt.xlabel || "", { "text-anchor": "middle", fill: "#c2d1e8", "font-size": 12.5, "font-weight": 800 });
    svgText(g, 14, (m.t + H - m.b) / 2, opt.ylabel || "", {
      "text-anchor": "middle", fill: "#c2d1e8", "font-size": 12.5, "font-weight": 800,
      transform: `rotate(-90 14 ${(m.t + H - m.b) / 2})`,
    });
    const guide = el("line", { y1: m.t, y2: H - m.b, stroke: "#f4b94266", "stroke-dasharray": "3 4" }, g);
    const dot = el("circle", { r: 6.5, fill: "#f4b942", stroke: "#241a00", "stroke-width": 2.2 }, g);
    function setX(x) {
      const px = X(x), py = Y(opt.f(x));
      guide.setAttribute("x1", px); guide.setAttribute("x2", px);
      dot.setAttribute("cx", px); dot.setAttribute("cy", py);
    }
    return { setX, X, Y, g };
  }

  // ---------- quick-check quizzes ----------
  function initQuizzes(scope) {
    const d = scope || document;
    d.querySelectorAll(".quiz").forEach((qz) => {
      const why = qz.querySelector(".why");
      if (why) why.setAttribute("aria-live", "polite");
      let status = qz.querySelector(".quiz-status");
      if (!status && why) {
        status = document.createElement("div");
        status.className = "quiz-status";
        status.setAttribute("aria-live", "polite");
        why.parentNode.insertBefore(status, why);
      }
      qz.querySelectorAll(".opts button").forEach((b) => {
        b.type = "button";
        b.addEventListener("click", () => {
          if (b.hasAttribute("data-ok")) {
            b.classList.add("right");
            qz.classList.add("done");
            if (status) status.textContent = "";
            qz.querySelectorAll(".opts button").forEach((o) => {
              o.disabled = o !== b && !o.classList.contains("wrong");
            });
          } else {
            b.classList.add("wrong");
            b.setAttribute("aria-disabled", "true");
            if (status && !qz.classList.contains("done")) {
              status.textContent = "Not quite — try another option.";
            }
          }
        });
      });
    });
  }

  if (typeof document !== "undefined") {
    document.addEventListener("DOMContentLoaded", () => {
      initQuizzes(document);
      const nav = document.querySelector(".chapters");
      const cur = nav && nav.querySelector('[aria-current="page"]');
      if (nav && cur && nav.scrollWidth > nav.clientWidth) {
        nav.scrollLeft =
          cur.getBoundingClientRect().left -
          nav.getBoundingClientRect().left +
          nav.scrollLeft -
          (nav.clientWidth - cur.offsetWidth) / 2;
      }
    });
  }

  root.IK = {
    DEG, v, q, perp, angle, dihedral, ease, reduceMotion,
    CC, CDB, CH, CO, CN, CF, CCL, CBR, CI, TET, TET_DIRS,
    ELEMENTS, CIP_GROUPS,
    ihd, assignRS, assignEZ, compareCIP, rankCIP, fischerRS,
    tetraCentre, reflectX, shiftModel, mergeModels,
    alkene, cumulene, norbornene, twoCentre, pyranoseChair,
    helicene, propeller, transCyclooctene, dockEvaluate,
    Viewer, el, svgText, energyPlot, initQuizzes,
  };
})(typeof globalThis !== "undefined" ? globalThis : window);
