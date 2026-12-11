/* Isomers — shared toolkit.
   Ball-and-stick 3D <canvas> renderer (single, double & triple bonds, mirror
   planes, quaternion slerp), real-geometry molecule builders, stereochemistry
   math (CIP priority, R/S, E/Z, IHD, superimposability), and SVG/quiz helpers.
   Plain browser JS, exposed as globalThis.IK (also testable directly in Node). */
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
    lerp: (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t],
    rotAxis(p, ax, ang) {
      const k = v.norm(ax), c = Math.cos(ang), s = Math.sin(ang);
      const kv = v.cross(k, p), kd = v.dot(k, p);
      return [
        p[0] * c + kv[0] * s + k[0] * kd * (1 - c),
        p[1] * c + kv[1] * s + k[1] * kd * (1 - c),
        p[2] * c + kv[2] * s + k[2] * kd * (1 - c),
      ];
    },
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
    // build quaternion mapping an orthonormal frame (ex, ey, ez) in model space to screen (X, Y, Z)
    fromFrame(ex, ey, ez) {
      // rotation matrix rows are ex, ey, ez
      const m = [ex, ey, ez];
      const tr = m[0][0] + m[1][1] + m[2][2];
      let w, x, y, z;
      if (tr > 0) {
        const s = Math.sqrt(tr + 1) * 2;
        w = 0.25 * s;
        x = (m[2][1] - m[1][2]) / s;
        y = (m[0][2] - m[2][0]) / s;
        z = (m[1][0] - m[0][1]) / s;
      } else if (m[0][0] > m[1][1] && m[0][0] > m[2][2]) {
        const s = Math.sqrt(1 + m[0][0] - m[1][1] - m[2][2]) * 2;
        w = (m[2][1] - m[1][2]) / s;
        x = 0.25 * s;
        y = (m[0][1] + m[1][0]) / s;
        z = (m[0][2] + m[2][0]) / s;
      } else if (m[1][1] > m[2][2]) {
        const s = Math.sqrt(1 + m[1][1] - m[0][0] - m[2][2]) * 2;
        w = (m[0][2] - m[2][0]) / s;
        x = (m[0][1] + m[1][0]) / s;
        y = 0.25 * s;
        z = (m[1][2] + m[2][1]) / s;
      } else {
        const s = Math.sqrt(1 + m[2][2] - m[0][0] - m[1][1]) * 2;
        w = (m[1][0] - m[0][1]) / s;
        x = (m[0][2] + m[2][0]) / s;
        y = (m[1][2] + m[2][1]) / s;
        z = 0.25 * s;
      }
      return q.norm([w, x, y, z]);
    },
    // orient so vector `backDir` points straight into screen (-Z) and `upHint` points up (+Y)
    lookAlong(backDir, upHint) {
      const ez = v.norm(v.mul(backDir, -1)); // +Z points opposite backDir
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

  const ease = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
  const reduceMotion = () =>
    typeof window !== "undefined" &&
    window.matchMedia &&
    window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  // ---------- chemistry constants & element styles ----------
  const CC = 1.54, CDB = 1.34, CTB = 1.20, CH = 1.09, CO = 1.43, CN = 1.47, CF = 1.35, CCL = 1.77, CBR = 1.94, CI = 2.14, TET = 109.4712;

  const ATOMIC_NUM = {
    H: 1, D: 1, C: 6, N: 7, O: 8, F: 9, P: 15, S: 16, Cl: 17, Co: 27, Br: 35, I: 53, Pt: 78,
  };

  const ELEMENTS = {
    C:  { r: 0.36, fill: "#5d6f96", hi: "#8fa2c9" },
    H:  { r: 0.23, fill: "#e9eff9", hi: "#ffffff" },
    D:  { r: 0.25, fill: "#b8d7ff", hi: "#ffffff" },
    N:  { r: 0.36, fill: "#5c8dff", hi: "#9cbaff" },
    O:  { r: 0.35, fill: "#ef5b5b", hi: "#ff9d9d" },
    F:  { r: 0.33, fill: "#6ee2a8", hi: "#b3f7d4" },
    Cl: { r: 0.44, fill: "#44d1b6", hi: "#95f5e2" },
    Br: { r: 0.49, fill: "#d96b43", hi: "#ffaa8a" },
    I:  { r: 0.54, fill: "#a46bff", hi: "#d2b5ff" },
    S:  { r: 0.44, fill: "#f0cf4a", hi: "#fff09c" },
    P:  { r: 0.44, fill: "#f49c42", hi: "#ffd199" },
    Co: { r: 0.50, fill: "#d472c8", hi: "#f7b5ef" },
    Pt: { r: 0.52, fill: "#99adc4", hi: "#d6e5f5" },
    Me: { r: 0.42, fill: "#f4b942", hi: "#ffe08c" },
    Et: { r: 0.46, fill: "#58c4dd", hi: "#a3e4f4" },
    OH: { r: 0.42, fill: "#ff6f6f", hi: "#ffadad" },
    NH2:{ r: 0.42, fill: "#5c8dff", hi: "#a4c0ff" },
    COOH:{ r: 0.48, fill: "#ff8fc7", hi: "#ffc7e3" },
    Ph: { r: 0.50, fill: "#b08cff", hi: "#d9c4ff" },
    LP: { r: 0.22, fill: "#f4b942", hi: "#fff0a8" },
  };

  // ---------- pure stereochemistry math ----------

  // Degree of unsaturation / Index of Hydrogen Deficiency:
  // IHD = C - (H + X)/2 + N/2 + 1  (oxygen and sulfur don't change IHD)
  function ihd({ C = 0, H = 0, N = 0, X = 0 } = {}) {
    return C - (H + X) / 2 + N / 2 + 1;
  }

  // Right-handed 3D R/S from four substituent positions ordered 1 > 2 > 3 > 4.
  // Looking down C -> p4 (so p4 is in back), 1 -> 2 -> 3 clockwise is R.
  function assignRS(p1, p2, p3, p4) {
    const det = v.dot(v.cross(v.sub(p2, p1), v.sub(p3, p1)), v.sub(p4, p1));
    if (Math.abs(det) < 1e-6) return "planar";
    return det > 0 ? "R" : "S";
  }

  // E/Z for an alkene C1=C2 with highest-priority groups p1High (on c1) and p2High (on c2).
  // Compare components of (p1High - c1) and (p2High - c2) perpendicular to the C1-C2 axis.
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

  // Deterministic CIP substituent library for interactive exercises.
  // Each entry carries a canonical CIP rank key (descending tuples of atomic numbers
  // per shell, matching IUPAC CIP first-point-of-difference + phantom atoms).
  const CIP_GROUPS = {
    I:    { label: "–I",       el: "I",    Z: 53, shell1: [53],       shell2: [0, 0, 0],  bond: CI,  why: "Iodine (Z = 53)" },
    Br:   { label: "–Br",      el: "Br",   Z: 35, shell1: [35],       shell2: [0, 0, 0],  bond: CBR, why: "Bromine (Z = 35)" },
    Cl:   { label: "–Cl",      el: "Cl",   Z: 17, shell1: [17],       shell2: [0, 0, 0],  bond: CCL, why: "Chlorine (Z = 17)" },
    SH:   { label: "–SH",      el: "S",    Z: 16, shell1: [16],       shell2: [1, 0, 0],  bond: 1.82, why: "Sulfur (Z = 16)" },
    F:    { label: "–F",       el: "F",    Z: 9,  shell1: [9],        shell2: [0, 0, 0],  bond: CF,  why: "Fluorine (Z = 9)" },
    OCH3: { label: "–OCH₃",    el: "O",    Z: 8,  shell1: [8],        shell2: [6, 0, 0],  bond: CO,  why: "O (Z = 8) bonded to C" },
    OH:   { label: "–OH",      el: "OH",   Z: 8,  shell1: [8],        shell2: [1, 0, 0],  bond: CO,  why: "O (Z = 8) bonded to H" },
    NH2:  { label: "–NH₂",     el: "NH2",  Z: 7,  shell1: [7],        shell2: [1, 1, 0],  bond: CN,  why: "Nitrogen (Z = 7)" },
    COOH: { label: "–COOH",    el: "COOH", Z: 6,  shell1: [6],        shell2: [8, 8, 8],  bond: CC,  why: "C bonded to (O, O, O) — C=O counts O twice" },
    CHO:  { label: "–CHO",     el: "C",    Z: 6,  shell1: [6],        shell2: [8, 8, 1],  bond: CC,  why: "C bonded to (O, O, H) — C=O counts O twice" },
    CH2OH:{ label: "–CH₂OH",   el: "C",    Z: 6,  shell1: [6],        shell2: [8, 1, 1],  bond: CC,  why: "C bonded to (O, H, H)" },
    CN:   { label: "–C≡N",     el: "C",    Z: 6,  shell1: [6],        shell2: [7, 7, 7],  bond: 1.46, why: "C bonded to (N, N, N) — triple bond counts N thrice" },
    tBu:  { label: "–C(CH₃)₃", el: "C",    Z: 6,  shell1: [6],        shell2: [6, 6, 6],  shell3: [1, 1, 1], bond: CC,  why: "C bonded to (C, C, C)" },
    Ph:   { label: "–C₆H₅",    el: "Ph",   Z: 6,  shell1: [6],        shell2: [6, 6, 6],  shell3: [6, 6, 1], bond: 1.51, why: "Phenyl C bonded to (C, C, C) via aromatic double bond" },
    vinyl:{ label: "–CH=CH₂",  el: "C",    Z: 6,  shell1: [6],        shell2: [6, 6, 1],  shell3: [6, 1, 1], bond: 1.50, why: "C bonded to (C, C, H) — C=C counts C twice" },
    iPr:  { label: "–CH(CH₃)₂",el: "C",    Z: 6,  shell1: [6],        shell2: [6, 6, 1],  shell3: [1, 1, 1], bond: CC, why: "C bonded to (C, C, H)" },
    Et:   { label: "–CH₂CH₃",  el: "Et",   Z: 6,  shell1: [6],        shell2: [6, 1, 1],  bond: CC,  why: "C bonded to (C, H, H)" },
    Me:   { label: "–CH₃",     el: "Me",   Z: 6,  shell1: [6],        shell2: [1, 1, 1],  bond: CC,  why: "C bonded to (H, H, H)" },
    D:    { label: "–D (²H)",  el: "D",    Z: 1,  shell1: [1],        shell2: [0, 0, 0],  mass: 2, bond: CH, why: "Deuterium (Z = 1, mass 2 beats ¹H)" },
    H:    { label: "–H",       el: "H",    Z: 1,  shell1: [1],        shell2: [0, 0, 0],  mass: 1, bond: CH, why: "Hydrogen (Z = 1, mass 1)" },
  };

  function compareCIP(keyA, keyB) {
    const a = CIP_GROUPS[keyA], b = CIP_GROUPS[keyB];
    if (!a || !b) throw new Error("Unknown CIP group: " + keyA + " / " + keyB);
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

  // Returns rank 1..n (1 = highest priority) for an array of group keys.
  function rankCIP(keys) {
    const sorted = [...keys].sort(compareCIP);
    return keys.map((k) => sorted.findIndex((s) => compareCIP(s, k) === 0) + 1);
  }

  // Canonical tetrahedral unit vectors:
  // dir 0 = up-front (12 o'clock when dir 3 is in back)
  // dir 1 = 4 o'clock (+x, -y, +z)
  // dir 2 = 8 o'clock (-x, -y, +z)
  // dir 3 = straight back (-z)
  // For priorities [1, 2, 3, 4] on dirs [0, 1, 2, 3], assignRS gives "R".
  const SIN_TET = Math.sin((180 - TET) * DEG); // 2*sqrt(2)/3 ≈ 0.9428
  const COS_TET = Math.cos((180 - TET) * DEG); // 1/3
  const TET_DIRS = [
    [0, SIN_TET, COS_TET],
    [SIN_TET * Math.sin(120 * DEG), SIN_TET * Math.cos(120 * DEG), COS_TET],
    [SIN_TET * Math.sin(240 * DEG), SIN_TET * Math.cos(240 * DEG), COS_TET],
    [0, 0, -1],
  ];

  // Build a single tetrahedral centre at `center` with 4 substituent keys [k0, k1, k2, k3]
  // placed along TET_DIRS (or reflected in x if `mirror` is true).
  function tetraCentre(keys, opt = {}) {
    const center = opt.center || [0, 0, 0];
    const mirror = !!opt.mirror;
    const atoms = [{ el: opt.coreEl || "C", p: center, label: opt.coreLabel }];
    const bonds = [];
    const ranks = opt.showRank ? rankCIP(keys) : null;
    const pts = [];
    keys.forEach((k, i) => {
      const g = CIP_GROUPS[k] || { label: k, el: "C", bond: CC };
      const d = mirror ? [-TET_DIRS[i][0], TET_DIRS[i][1], TET_DIRS[i][2]] : TET_DIRS[i];
      const len = opt.scaleBond ? g.bond * opt.scaleBond : g.bond;
      const p = v.add(center, v.mul(d, len));
      pts.push(p);
      atoms.push({
        el: g.el,
        p,
        label: ranks ? String(ranks[i]) : (opt.labels !== false ? g.label.replace(/^–/, "") : undefined),
        groupKey: k,
        rank: ranks ? ranks[i] : undefined,
        r: opt.uniformR ? 0.38 : undefined,
      });
      bonds.push([0, i + 1, { color: opt.bondColor }]);
    });
    // compute actual R/S from the 3D geometry if all 4 groups are distinct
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

  // Reflect any model across the yz plane (x -> -x)
  function reflectX(model) {
    return {
      atoms: model.atoms.map((a) => ({ ...a, p: [-a.p[0], a.p[1], a.p[2]] })),
      bonds: model.bonds.map((b) => [b[0], b[1], b[2] ? { ...b[2] } : undefined]),
    };
  }

  // Translate any model by delta
  function shiftModel(model, delta) {
    return {
      atoms: model.atoms.map((a) => ({ ...a, p: v.add(a.p, delta) })),
      bonds: model.bonds.map((b) => [b[0], b[1], b[2] ? { ...b[2] } : undefined]),
    };
  }

  // Rotate any model by quaternion `quat` around origin
  function rotateModel(model, quat) {
    return {
      atoms: model.atoms.map((a) => ({ ...a, p: q.apply(quat, a.p) })),
      bonds: model.bonds.map((b) => [b[0], b[1], b[2] ? { ...b[2] } : undefined]),
    };
  }

  // Merge two models into one scene
  function mergeModels(m1, m2) {
    const off = m1.atoms.length;
    return {
      atoms: m1.atoms.concat(m2.atoms),
      bonds: m1.bonds.concat(m2.bonds.map((b) => [b[0] + off, b[1] + off, b[2]])),
    };
  }

  // Build an alkene C1=C2 in the xy plane:
  // left = [topLeftKey, botLeftKey], right = [topRightKey, botRightKey]
  function alkene(left, right, opt = {}) {
    const c1 = [-CDB / 2, 0, 0], c2 = [CDB / 2, 0, 0];
    const atoms = [
      { el: "C", p: c1, label: opt.cLabels ? "C1" : undefined },
      { el: "C", p: c2, label: opt.cLabels ? "C2" : undefined },
    ];
    const bonds = [[0, 1, { order: 2 }]];
    const addSub = (ci, base, angDeg, key, hi) => {
      const g = CIP_GROUPS[key] || { label: key, el: "C", bond: CC };
      const d = [Math.cos(angDeg * DEG), Math.sin(angDeg * DEG), 0];
      const p = v.add(base, v.mul(d, g.bond));
      atoms.push({
        el: g.el,
        p,
        label: g.label.replace(/^–/, ""),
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

  // Build a cumulene with `nDouble` consecutive C=C double bonds (nDouble = 1 alkene, 2 allene, 3 butatriene).
  // End groups lie in xy plane at left; at right, rotated by 90° if nDouble is even!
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
      const g = CIP_GROUPS[key] || { label: key, el: "C", bond: CC };
      const p = v.add(base, v.mul(v.norm(dir), g.bond));
      atoms.push({ el: g.el, p, label: g.label.replace(/^–/, "") });
      bonds.push([ci, atoms.length - 1]);
    };
    const c60 = Math.cos(60 * DEG), s60 = Math.sin(60 * DEG);
    place(0, cL, [-c60, s60, 0], left[0]);
    place(0, cL, [-c60, -s60, 0], left[1]);
    if (nDouble % 2 === 1) {
      // coplanar (E/Z)
      place(nC - 1, cR, [c60, s60, 0], right[0]);
      place(nC - 1, cR, [c60, -s60, 0], right[1]);
    } else {
      // orthogonal (axial chirality!)
      place(nC - 1, cR, [c60, 0, s60], right[0]);
      place(nC - 1, cR, [c60, 0, -s60], right[1]);
    }
    return { atoms, bonds };
  }

  // Build a 2-stereocentre ethane derivative (e.g. tartaric acid or 2,3-dichlorobutane)
  // along x: C2 at -CC/2, C3 at +CC/2.
  // `c2Groups` = [g0, g1, g2] at Newman angles [0, 120, 240] on C2 (front);
  // `c3Groups` = [g0, g1, g2] at Newman angles [phi, phi+120, phi+240] on C3 (back).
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
        const g = CIP_GROUPS[key] || { label: key, el: "C", bond: CC };
        const p = v.add(carbon, v.mul(dir(offset + k * 120, back), g.bond));
        pts.push({ key, p });
        atoms.push({ el: g.el, p, label: g.label.replace(/^–/, "") });
        bonds.push([ci, atoms.length - 1]);
      });
      return pts;
    };
    const p2 = place(c2, 0, c2Groups, false, 0);
    const p3 = place(c3, 1, c3Groups, true, phiDeg);
    // Compute R/S at C2 and C3 directly from 3D coordinates!
    // For C2, the fourth substituent is the C3 chain (effective C bonded to c3Groups' atoms -> represented as "C_other")
    const rsAt = (centerIdx, otherPos, subPts, otherIsHighC) => {
      // Rank the 3 explicit groups + the other carbon
      // In tartaric acid (COOH, OH, H + CH(OH)COOH): OH (1) > COOH (2) > CH(OH)COOH (3) > H (4)
      // In 2,3-dichlorobutane (Cl, Me, H + CHClMe): Cl (1) > CHClMe (2) > Me (3) > H (4)
      const list = subPts.map((s) => ({
        key: s.key,
        p: s.p,
        score: cipScoreForTwoCentre(s.key, otherIsHighC),
      }));
      list.push({ key: "CHAIN", p: otherPos, score: otherIsHighC });
      list.sort((a, b) => b.score - a.score);
      return assignRS(list[0].p, list[1].p, list[2].p, list[3].p);
    };
    // Determine chain priority:
    // For tartaric acid: OH(800) > COOH(688) > CH(OH)COOH(686) > H(100)
    // For 2,3-dichlorobutane: Cl(1700) > CHClMe(690) > Me(611) > H(100)
    const chainScore = c2Groups.includes("COOH") ? 686 : 690;
    const cfg2 = rsAt(0, c3, p2, chainScore);
    const cfg3 = rsAt(1, c2, p3, chainScore);
    return { atoms, bonds, cfg2, cfg3 };
  }

  function cipScoreForTwoCentre(key) {
    const map = { I: 5300, Br: 3500, Cl: 1700, F: 900, OH: 800, NH2: 700, COOH: 688, CHO: 685, Et: 620, Me: 611, H: 100 };
    return map[key] ?? 600;
  }

  // ---------- 3D Canvas Viewer ----------
  class Viewer {
    constructor(canvas, opts = {}) {
      this.canvas = canvas;
      this.ctx = canvas.getContext("2d");
      this.atoms = [];
      this.bonds = [];
      this.planes = opts.planes || []; // optional translucent planes [{pts: [[x,y,z],...], fill, stroke}]
      this.orient = opts.orient || q.view(-24, 16);
      this.zoom = opts.zoom || 1;
      this.autoSpin = opts.autoSpin || 0;
      this.spinAxis = opts.spinAxis || [0, 1, 0];
      this.onDraw = opts.onDraw || null;
      this.onFrame = opts.onFrame || null;
      this.interactive = opts.interactive !== false;
      this.extent = opts.extent || 3.2;
      this._anim = null;
      this._dragging = false;
      this._last = performance.now();
      this.dirty = true;
      this._setupSize();
      if (this.interactive) this._setupDrag();
      this._loop = this._loop.bind(this);
      this._visible = true;
      if (typeof IntersectionObserver !== "undefined") {
        new IntersectionObserver((es) => {
          this._visible = es[0].isIntersecting;
          if (this._visible) this.dirty = true;
        }).observe(canvas);
      }
      requestAnimationFrame(this._loop);
    }
    _setupSize() {
      const fit = () => {
        const r = this.canvas.getBoundingClientRect();
        const dpr = Math.min(window.devicePixelRatio || 1, 2);
        this.w = Math.max(1, r.width);
        this.h = Math.max(1, r.height);
        this.canvas.width = Math.round(this.w * dpr);
        this.canvas.height = Math.round(this.h * dpr);
        this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        this.dirty = true;
      };
      fit();
      if (typeof ResizeObserver !== "undefined") new ResizeObserver(fit).observe(this.canvas);
      else window.addEventListener("resize", fit);
    }
    _setupDrag() {
      const c = this.canvas;
      let lx = 0, ly = 0, id = null;
      c.addEventListener("pointerdown", (e) => {
        id = e.pointerId; lx = e.clientX; ly = e.clientY;
        this._dragging = true;
        this._anim = null;
        c.setPointerCapture(id);
        this.userMoved = true;
      });
      c.addEventListener("pointermove", (e) => {
        if (!this._dragging || e.pointerId !== id) return;
        const dx = e.clientX - lx, dy = e.clientY - ly;
        lx = e.clientX; ly = e.clientY;
        const k = 0.01;
        this.orient = q.norm(q.mul(q.axis([0, 1, 0], dx * k), this.orient));
        this.orient = q.norm(q.mul(q.axis([1, 0, 0], dy * k), this.orient));
        this.dirty = true;
      });
      const end = () => { this._dragging = false; };
      c.addEventListener("pointerup", end);
      c.addEventListener("pointercancel", end);
    }
    setModel(atoms, bonds, planes) {
      this.atoms = atoms;
      this.bonds = bonds;
      if (planes !== undefined) this.planes = planes;
      this.dirty = true;
    }
    turnTo(target, ms = 1100) {
      if (reduceMotion()) { this.orient = target; this.dirty = true; return; }
      this._anim = { from: this.orient, to: target, t0: performance.now(), ms };
      this.dirty = true;
    }
    project(p) {
      const m = this._m || q.mat(this.orient);
      const x = m[0][0] * p[0] + m[0][1] * p[1] + m[0][2] * p[2];
      const y = m[1][0] * p[0] + m[1][1] * p[1] + m[1][2] * p[2];
      const z = m[2][0] * p[0] + m[2][1] * p[1] + m[2][2] * p[2];
      const s = (Math.min(this.w, this.h) / (2 * this.extent)) * this.zoom;
      const D = 15;
      const f = D / Math.max(2, D - z);
      return { x: this.w / 2 + x * s * f, y: this.h / 2 - y * s * f, z, f, s: s * f };
    }
    _loop(now) {
      const dt = Math.min(0.05, (now - this._last) / 1000);
      this._last = now;
      if (this.onFrame) { if (this.onFrame(dt, now) !== false) this.dirty = true; }
      if (this._anim) {
        const a = this._anim;
        const t = Math.min(1, (now - a.t0) / a.ms);
        this.orient = q.slerp(a.from, a.to, ease(t));
        if (t >= 1) this._anim = null;
        this.dirty = true;
      } else if (this.autoSpin && !this._dragging && !reduceMotion()) {
        this.orient = q.norm(q.mul(q.axis(this.spinAxis, this.autoSpin * dt), this.orient));
        this.dirty = true;
      }
      if (this.dirty && this._visible) { this.draw(); this.dirty = false; }
      requestAnimationFrame(this._loop);
    }
    draw() {
      const ctx = this.ctx;
      this._m = q.mat(this.orient);
      ctx.clearRect(0, 0, this.w, this.h);
      const P = this.atoms.map((a) => this.project(a.p));
      const items = [];

      // optional translucent planes (mirror planes, nodal planes)
      (this.planes || []).forEach((pl) => {
        const pp = pl.pts.map((pt) => this.project(pt));
        const z = pp.reduce((s, p) => s + p.z, 0) / pp.length;
        items.push({ z, kind: "p", pp, pl });
      });

      this.bonds.forEach((b) => {
        const i = b[0], j = b[1], o = b[2] || {};
        const A = P[i], B = P[j];
        if (!A || !B) return;
        const M = { x: (A.x + B.x) / 2, y: (A.y + B.y) / 2, z: (A.z + B.z) / 2, s: (A.s + B.s) / 2 };
        const ca = o.color || this._atomStyle(this.atoms[i]).fill;
        const cb = o.color || this._atomStyle(this.atoms[j]).fill;
        const order = o.order || 1;
        const w = o.width || (order > 1 ? 0.11 : 0.16);
        items.push({ z: (A.z + M.z) / 2 - 0.01, kind: "b", a: A, b: M, c: ca, w, order, dash: o.dash, alpha: o.alpha });
        items.push({ z: (B.z + M.z) / 2 - 0.01, kind: "b", a: M, b: B, c: cb, w, order, dash: o.dash, alpha: o.alpha });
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
      const len = Math.hypot(dx, dy) || 1;
      const nx = -dy / len, ny = dx / len;
      const wpx = it.w * (it.a.s + it.b.s) / 2;
      const offsets = it.order === 3 ? [-wpx * 1.35, 0, wpx * 1.35] : it.order === 2 ? [-wpx * 0.8, wpx * 0.8] : [0];
      ctx.globalAlpha = it.alpha == null ? 1 : it.alpha;
      ctx.lineCap = "round";
      ctx.setLineDash(it.dash ? [4, 5] : []);
      for (const off of offsets) {
        const ax = it.a.x + nx * off, ay = it.a.y + ny * off;
        const bx = it.b.x + nx * off, by = it.b.y + ny * off;
        ctx.strokeStyle = "#09101d";
        ctx.lineWidth = wpx + 2.8;
        ctx.beginPath(); ctx.moveTo(ax, ay); ctx.lineTo(bx, by); ctx.stroke();
        ctx.strokeStyle = it.c;
        ctx.lineWidth = wpx;
        ctx.beginPath(); ctx.moveTo(ax, ay); ctx.lineTo(bx, by); ctx.stroke();
      }
      ctx.setLineDash([]);
      ctx.globalAlpha = 1;
    }
    _atomStyle(a) {
      const base = ELEMENTS[a.el] || ELEMENTS.C;
      return { r: a.r || base.r, fill: a.fill || base.fill, hi: a.hi || base.hi };
    }
    _drawAtom(ctx, p, a) {
      const st = this._atomStyle(a);
      const r = st.r * p.s;
      ctx.globalAlpha = a.alpha == null ? 1 : a.alpha;
      if (a.glow) {
        ctx.fillStyle = a.glow;
        ctx.beginPath(); ctx.arc(p.x, p.y, r * 1.75, 0, Math.PI * 2); ctx.fill();
      }
      if (a.ringHighlight) {
        ctx.strokeStyle = "#f4b942";
        ctx.lineWidth = 2.6;
        ctx.beginPath(); ctx.arc(p.x, p.y, r + 4.5, 0, Math.PI * 2); ctx.stroke();
      }
      ctx.fillStyle = "#09101d";
      ctx.beginPath(); ctx.arc(p.x, p.y, r + 1.6, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = st.fill;
      ctx.beginPath(); ctx.arc(p.x, p.y, r, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = st.hi;
      ctx.globalAlpha *= 0.52;
      ctx.beginPath(); ctx.arc(p.x - r * 0.3, p.y - r * 0.32, r * 0.4, 0, Math.PI * 2); ctx.fill();
      ctx.globalAlpha = a.alpha == null ? 1 : a.alpha;
      if (a.label) {
        const fs = Math.max(9.5, Math.min(15, Math.round(r * (a.label.length > 3 ? 0.52 : a.label.length > 2 ? 0.65 : 0.85))));
        ctx.font = `800 ${fs}px Nunito, sans-serif`;
        ctx.fillStyle = a.labelColor || "#09101d";
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillText(a.label, p.x, p.y + 0.5);
      }
      ctx.globalAlpha = 1;
    }
  }

  // ---------- SVG helpers ----------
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

  // ---------- quick-check quizzes ----------
  function initQuizzes(scope) {
    const d = scope || document;
    d.querySelectorAll(".quiz").forEach((qz) => {
      qz.querySelectorAll(".opts button").forEach((b) => {
        b.type = "button";
        b.addEventListener("click", () => {
          if (b.hasAttribute("data-ok")) {
            b.classList.add("right");
            qz.classList.add("done");
            qz.querySelectorAll(".opts button").forEach((o) => {
              o.disabled = o !== b && !o.classList.contains("wrong");
            });
          } else {
            b.classList.add("wrong");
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
    CC, CDB, CTB, CH, CO, CN, CF, CCL, CBR, CI, TET, TET_DIRS,
    ATOMIC_NUM, ELEMENTS, CIP_GROUPS,
    ihd, assignRS, assignEZ, compareCIP, rankCIP,
    tetraCentre, reflectX, shiftModel, rotateModel, mergeModels,
    alkene, cumulene, twoCentre,
    Viewer, el, svgText, initQuizzes,
  };
})(typeof globalThis !== "undefined" ? globalThis : window);
