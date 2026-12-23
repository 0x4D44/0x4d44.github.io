// Solids: the shapes stones are cut to. All of these are methods on Assembly.
//
// Conventions
//   plan polygons  [[x, z], ...]  any winding (normalised here), y is up
//   elevations     [[x, y], ...]  any winding, extruded along z, front is +z
//   loops in 3D    [[x, y, z]...] counter-clockwise seen from outside
import * as THREE from '../../vendor/three.min.js';
import { Assembly, SILVER } from './mesh.js';

const A = Assembly.prototype;
const { sin, cos, PI, hypot, abs, max, min } = Math;

// ------------------------------------------------------------------ helpers
export const lerp = (a, b, t) => a + (b - a) * t;
export const mix3 = (a, b, t) => [lerp(a[0], b[0], t), lerp(a[1], b[1], t), lerp(a[2], b[2], t)];
export const clamp = (x, a = 0, b = 1) => (x < a ? a : x > b ? b : x);
export const smooth = (a, b, x) => {
  const t = clamp((x - a) / (b - a));
  return t * t * (3 - 2 * t);
};
export const deg = PI / 180;
const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const add = (a, b, k = 1) => [a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k];
const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const norm = (a) => {
  const l = hypot(a[0], a[1], a[2]) || 1;
  return [a[0] / l, a[1] / l, a[2] / l];
};
export const vec = { sub, add, dot, cross, norm, mix: mix3 };

/** Small deterministic random generator: const r = rng(7); r() in [0,1). */
export function rng(seed) {
  let a = (seed * 2654435761) >>> 0 || 1;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function area2(p) {
  let s = 0;
  for (let i = 0; i < p.length; i++) {
    const a = p[i],
      b = p[(i + 1) % p.length];
    s += a[0] * b[1] - b[0] * a[1];
  }
  return s / 2;
}
export const ccw = (p) => (area2(p) < 0 ? p.slice().reverse() : p);
/** Offset a counter-clockwise 2D loop inward by d (mitred). Negative d grows it. */
export function inset2(p, d) {
  const n = p.length,
    out = new Array(n);
  for (let i = 0; i < n; i++) {
    const a = p[(i + n - 1) % n],
      b = p[i],
      c = p[(i + 1) % n];
    let x0 = b[0] - a[0],
      y0 = b[1] - a[1],
      x1 = c[0] - b[0],
      y1 = c[1] - b[1];
    const l0 = hypot(x0, y0) || 1,
      l1 = hypot(x1, y1) || 1;
    x0 /= l0;
    y0 /= l0;
    x1 /= l1;
    y1 /= l1;
    // inward normals (-y, x)
    const nx = -y0 - y1,
      ny = x0 + x1,
      k = 1 + (y0 * y1 + x0 * x1);
    const m = d / max(k, 0.2);
    out[i] = [b[0] + nx * m, b[1] + ny * m];
  }
  return out;
}
/** Cut every corner of a 2D loop by c (or per-corner array). */
export function chamfer2(p, c) {
  const n = p.length,
    out = [];
  for (let i = 0; i < n; i++) {
    const a = p[(i + n - 1) % n],
      b = p[i],
      q = p[(i + 1) % n],
      k = Array.isArray(c) ? c[i] : c;
    if (!k) {
      out.push(b);
      continue;
    }
    const la = hypot(a[0] - b[0], a[1] - b[1]),
      lq = hypot(q[0] - b[0], q[1] - b[1]);
    out.push([b[0] + ((a[0] - b[0]) / la) * k, b[1] + ((a[1] - b[1]) / la) * k], [b[0] + ((q[0] - b[0]) / lq) * k, b[1] + ((q[1] - b[1]) / lq) * k]);
  }
  return out;
}
function inset3(loop, N, d) {
  const n = loop.length,
    out = new Array(n);
  for (let i = 0; i < n; i++) {
    const e0 = norm(sub(loop[i], loop[(i + n - 1) % n])),
      e1 = norm(sub(loop[(i + 1) % n], loop[i]));
    const a = cross(N, e0),
      b = cross(N, e1),
      k = d / max(1 + dot(a, b), 0.2);
    out[i] = [loop[i][0] + (a[0] + b[0]) * k, loop[i][1] + (a[1] + b[1]) * k, loop[i][2] + (a[2] + b[2]) * k];
  }
  return out;
}
/** How far a loop can shrink before one of its sides turns inside out. */
function room3(loop, N) {
  const n = loop.length,
    dirs = loop.map((p, i) => norm(sub(loop[(i + 1) % n], p)));
  let r = 1e9;
  const half = (a, b) => {
    const c = cross(a, b),
      t = Math.atan2(dot(c, N), dot(a, b));
    return Math.tan(t / 2);
  };
  for (let i = 0; i < n; i++) {
    const k = half(dirs[(i + n - 1) % n], dirs[i]) + half(dirs[i], dirs[(i + 1) % n]);
    if (k > 1e-6) r = min(r, hypot(...sub(loop[(i + 1) % n], loop[i])) / k);
  }
  return r * 0.94;
}
function newell(p) {
  let x = 0,
    y = 0,
    z = 0;
  for (let i = 0; i < p.length; i++) {
    const a = p[i],
      b = p[(i + 1) % p.length];
    x += (a[1] - b[1]) * (a[2] + b[2]);
    y += (a[2] - b[2]) * (a[0] + b[0]);
    z += (a[0] - b[0]) * (a[1] + b[1]);
  }
  return norm([x, y, z]);
}
function triangulate(outer, holes = []) {
  const v = (p) => p.map((a) => new THREE.Vector2(a[0], a[1]));
  const t = THREE.ShapeUtils.triangulateShape(v(outer), holes.map(v));
  const all = outer.concat(...holes),
    out = [];
  for (const [a, b, c] of t) {
    const s = (all[b][0] - all[a][0]) * (all[c][1] - all[a][1]) - (all[b][1] - all[a][1]) * (all[c][0] - all[a][0]);
    if (s > 0) out.push(a, b, c);
    else out.push(a, c, b);
  }
  return out;
}
const isConvex = (p) => {
  let s = 0;
  for (let i = 0; i < p.length; i++) {
    const a = p[i],
      b = p[(i + 1) % p.length],
      c = p[(i + 2) % p.length];
    const k = (b[0] - a[0]) * (c[1] - b[1]) - (b[1] - a[1]) * (c[0] - b[0]);
    if (abs(k) < 1e-9) continue;
    if (s && k * s < 0) return false;
    s = k;
  }
  return true;
};

// ------------------------------------------------------------------ plan shapes [[x,z]..]
/** Regular n-gon; r is the corner radius; corners at half steps so that a side faces +z. */
export function ngon(n, r, rot = 0) {
  const p = [];
  for (let i = 0; i < n; i++) {
    const a = rot + ((i + 0.5) * 2 * PI) / n;
    p.push([sin(a) * r, cos(a) * r]);
  }
  return p;
}
/** Octagon given by the distance from centre to side. */
export const oct = (apothem) => ngon(8, apothem / cos(PI / 8));
/** Rectangle w (x) by d (z) with corners cut by c. */
export function rect(w, d, c = 0) {
  const p = [
    [-w / 2, -d / 2],
    [w / 2, -d / 2],
    [w / 2, d / 2],
    [-w / 2, d / 2],
  ];
  return c ? chamfer2(p, c) : p;
}
/** Fluted octagon for column shafts: corner radius r, flute depth as a fraction of r. */
export function fluted(r, depth = 0.1, width = 0.46, sides = 8) {
  const c = ngon(sides, r),
    p = [];
  for (let i = 0; i < sides; i++) {
    const a = c[i],
      b = c[(i + 1) % sides],
      mx = (a[0] + b[0]) / 2,
      mz = (a[1] + b[1]) / 2,
      k = 1 - depth;
    const t0 = 0.5 - width / 2,
      t1 = 0.5 + width / 2;
    p.push(a, [lerp(a[0], b[0], t0), lerp(a[1], b[1], t0)], [mx * k, mz * k], [lerp(a[0], b[0], t1), lerp(a[1], b[1], t1)]);
  }
  return p;
}
/** Profile of a plain bevelled course for loft(): height h, bevel b. */
export const course = (h, b, y = 0) => [
  [b, y],
  [0, y + b, 1],
  [0, y + h - b],
  [b, y + h, 1],
];

/** A planar face that may be concave. two: the same loop in 2D, counter-clockwise. */
A.cap = function (loop, two, o = {}) {
  return this.face(loop, { block: 0, ...o, tris: isConvex(two) ? undefined : triangulate(two) });
};

// ------------------------------------------------------------------ loft
/**
 * Stack of rings made from one plan polygon.
 * prof: [inset, y, edge?, glow?, ao?] per ring; edge flags the strip that ends at this ring.
 * o.scale: treat the first number as a scale factor about the origin instead of an inset.
 * o.cap: [bottom, top] booleans (default both). o.capGlow: [b, t]. o.capPanel: levels for panel() on the top.
 */
A.loft = function (poly, prof, o = {}) {
  // work in (x, -z) so that counter-clockwise from above is counter-clockwise in 2D
  const P = ccw(poly.map(([x, z]) => [x, -z])),
    n = P.length;
  const ring = (r) => (o.scale ? P.map(([x, y]) => [x * r[0], y * r[0]]) : abs(r[0]) < 1e-9 ? P : inset2(P, r[0])).map(([x, y]) => [x, r[1], -y]);
  const rings = prof.map(ring);
  for (let j = 1; j < rings.length; j++) {
    const a = rings[j - 1],
      b = rings[j],
      r0 = prof[j - 1],
      r1 = prof[j];
    const g0 = r0[3] ?? this.st.glow,
      g1 = r1[3] ?? this.st.glow,
      a0 = r0[4] ?? this.st.ao,
      a1 = r1[4] ?? this.st.ao;
    for (let i = 0; i < n; i++) {
      const k = (i + 1) % n;
      this.face([a[i], a[k], b[k], b[i]], {
        edge: r1[2] ? r1[2] : this.st.edge,
        glow: [g0, g0, g1, g1],
        ao: [a0, a0, a1, a1],
        block: r1[2] ? 0 : undefined,
      });
    }
  }
  const [cb, ct] = o.cap || [true, true],
    [gb, gt] = o.capGlow || [this.st.glow, this.st.glow];
  const cap = (loop, up, glow) => {
    const L = up ? loop : loop.slice().reverse();
    const two = L.map(([x, , z]) => (up ? [x, -z] : [x, z]));
    this.face(L, { glow, block: 0, tris: isConvex(two) ? undefined : triangulate(two) });
  };
  if (cb) cap(rings[0], false, gb);
  if (ct) {
    const top = rings[rings.length - 1];
    if (o.capPanel) this.panel(top, o.capPanel, { glow: gt });
    else cap(top, true, gt);
  }
  return this;
};
/** Loft through explicit rings: [{ poly:[[x,z]..], y, edge?, glow?, ao? }], all with the same number of corners. o.side(p, q): levels for panel() on the side over the edge from p to q. */
A.rings = function (list, o = {}) {
  const R = list.map((r) => {
    const P = ccw(r.poly.map(([x, z]) => [x, -z]));
    return P.map(([x, y]) => [x, r.y, -y]);
  });
  for (let j = 1; j < R.length; j++) {
    const a = R[j - 1],
      b = R[j],
      r0 = list[j - 1],
      r1 = list[j],
      n = a.length,
      d = this.st;
    const g0 = r0.glow ?? d.glow,
      g1 = r1.glow ?? d.glow,
      a0 = r0.ao ?? d.ao,
      a1 = r1.ao ?? d.ao;
    for (let i = 0; i < n; i++) {
      const k = (i + 1) % n;
      const loop = [a[i], a[k], b[k], b[i]],
        levels = o.side && !r1.edge && o.side(a[i], a[k]);
      if (levels) this.panel(loop, levels);
      else this.face(loop, { edge: r1.edge || d.edge, glow: [g0, g0, g1, g1], ao: [a0, a0, a1, a1], block: r1.edge ? 0 : undefined });
    }
  }
  const [cb, ct] = o.cap || [true, true],
    [gb, gt] = o.capGlow || [this.st.glow, this.st.glow];
  if (cb) this.face(R[0].slice().reverse(), { glow: gb, block: 0 });
  if (ct) {
    const top = R[R.length - 1];
    if (o.capPanel) this.panel(top, o.capPanel, { glow: gt });
    else this.face(top, { glow: gt, block: 0 });
  }
  return this;
};
/** Prism with bevelled top and bottom edges. */
A.prism = function (poly, h, { b = 0.15, y = 0, ...o } = {}) {
  return this.loft(poly, course(h, b, y), o);
};
/**
 * Block w x h x d standing on y, corners cut by c, bevel b. taper narrows the top on each side. panel: relief on the sides, panelTop: on the top.
 * With c, all four broad sides get the same panel. With c, taper or panelTop the light on the stone comes from capGlow or A.style, not from glow or face.
 */
A.block = function (w, h, d, { c = 0, b = min(w, h, d) * 0.06, y = 0, x = 0, z = 0, taper = 0, panel = null, panelTop = null, ...o } = {}) {
  if (!c && !taper && !panelTop && !panel) {
    // plain bevelled box: 8 corners, all edges bevelled
    const X = w / 2,
      Z = d / 2;
    return this.hexa(
      [
        [x - X, y, z + Z],
        [x + X, y, z + Z],
        [x + X, y, z - Z],
        [x - X, y, z - Z],
      ],
      [
        [x - X, y + h, z + Z],
        [x + X, y + h, z + Z],
        [x + X, y + h, z - Z],
        [x - X, y + h, z - Z],
      ],
      { b, ...o },
    );
  }
  return this.at({ p: [x, y, z] }, () => {
    if (panel && !c) {
      const X = w / 2,
        Z = d / 2,
        t = taper;
      return this.hexa(
        [
          [-X, 0, Z],
          [X, 0, Z],
          [X, 0, -Z],
          [-X, 0, -Z],
        ],
        [
          [-X + t, h, Z - t],
          [X - t, h, Z - t],
          [X - t, h, -Z + t],
          [-X + t, h, -Z + t],
        ],
        {
          b,
          panel:
            Array.isArray(panel) || panel.d !== undefined || panel.m !== undefined ? { sides: panel, top: panelTop } : { top: panelTop, ...panel },
          ...o,
        },
      );
    }
    const s = taper / h,
      R = (t, y, edge) => {
        const k = 1 - (2 * t) / min(w, d);
        return { poly: rect(w - 2 * t, d - 2 * t, max(1e-3, c * max(k, 0.15))), y, edge };
      };
    const side = panel && ((p, q) => min(abs(p[0] - q[0]), abs(p[2] - q[2])) < 1e-6 && panel); // not on the cut corners
    this.rings([R(b, 0), R(s * b, b, 1), R(taper - s * b, h - b), R(taper + b, h, 1)], { capPanel: panelTop, side, ...o });
  });
};

// ------------------------------------------------------------------ convex polyhedra with bevels
/**
 * Any polyhedron with planar faces. V: points, F: index loops counter-clockwise from outside.
 * b: bevel. o.panel: { faceIndex: levels }, o.face: { faceIndex: attrs }, o.skip: [faceIndex].
 */
A.solid = function (V, F, { b = 0.12, panel = {}, face = {}, skip = [], glow } = {}) {
  const N = F.map((f) => newell(f.map((i) => V[i])));
  if (!(b > 0)) {
    F.forEach((f, i) => {
      if (skip.includes(i)) return;
      const L = f.map((k) => V[k]);
      if (panel[i]) this.panel(L, panel[i], face[i]);
      else this.face(L, { glow, ...face[i] });
    });
    return this;
  }
  const I = F.map((f, i) =>
    inset3(
      f.map((k) => V[k]),
      N[i],
      b,
    ),
  );
  const E = new Map();
  F.forEach((f, i) => f.forEach((v, k) => E.set(v + '>' + f[(k + 1) % f.length], [i, k])));
  F.forEach((f, i) => {
    if (skip.includes(i)) return;
    if (panel[i]) this.panel(I[i], panel[i], { glow, ...face[i] });
    else this.face(I[i], { glow, ...face[i] });
  });
  for (const [key, [i, k]] of E) {
    const [a, c] = key.split('>').map(Number);
    if (a > c) continue;
    const o = E.get(c + '>' + a);
    if (!o) continue;
    const [j, m] = o,
      fi = F[i],
      fj = F[j];
    this.face([I[i][k], I[j][(m + 1) % fj.length], I[j][m], I[i][(k + 1) % fi.length]], { edge: 1, block: 0, glow });
  }
  V.forEach((_, v) => {
    const i0 = F.findIndex((f) => f.includes(v));
    if (i0 < 0) return;
    const pts = [];
    let i = i0,
      guard = 0;
    do {
      const k = F[i].indexOf(v);
      pts.push(I[i][k]);
      const nx = F[i][(k + 1) % F[i].length],
        o = E.get(nx + '>' + v);
      if (!o) return;
      i = o[0];
    } while (i !== i0 && ++guard < 16);
    if (pts.length >= 3) this.face(pts.reverse(), { edge: 1, block: 0, glow });
  });
  return this;
};
/** Six-sided stone from a bottom and a top loop, each [front-left, front-right, back-right, back-left] seen from +z.
 *  o.panel: { front, back, left, right, top, bottom, sides } levels for panel(). */
A.hexa = function (lo, hi, { panel = {}, face = {}, ...o } = {}) {
  const V = [...lo, ...hi];
  const F = [
    [0, 1, 5, 4],
    [1, 2, 6, 5],
    [2, 3, 7, 6],
    [3, 0, 4, 7],
    [4, 5, 6, 7],
    [3, 2, 1, 0],
  ];
  const names = ['front', 'right', 'back', 'left', 'top', 'bottom'],
    P = {},
    C = {};
  names.forEach((k, i) => {
    const p = panel[k] || (i < 4 && panel.sides);
    if (p) P[i] = p;
    if (face[k]) C[i] = face[k];
  });
  return this.solid(V, F, { panel: P, face: C, ...o });
};

// ------------------------------------------------------------------ relief panels
/**
 * Fill a planar convex loop with sunk or raised relief: the xel'naga chamfered panel, the Roman coffer.
 * levels: array of { m: margin, c: corner cut, d: depth (+ sunk, - raised), s: slope width,
 *                    line: strength of a thin light line set in the step, color,
 *                    fill: 'stone' | 'pyramid' | 'light' | 'glow' | 'none', apex: pyramid height, ao,
 *                    fret: scale in metres of a scored pattern on the last floor, lit: 0..1 share of its cells filled with light }
 * Margins are metres. Later levels nest inside earlier ones.
 */
A.panel = function (loop, levels, o = {}) {
  let L = loop;
  const N = newell(loop);
  levels = Array.isArray(levels) ? levels : [levels];
  if (!levels.length) return this.face(loop, { ...o });
  for (let q = 0; q < levels.length; q++) {
    const { m = 0.4, c = 0, d = 0.3, s = abs(d) * 0.6, line = 0, color, fill, apex = 1, ao = d > 0 ? 0.78 : 1, glow, fret, lit = 0 } = levels[q];
    const last = q === levels.length - 1,
      n = L.length;
    const I = inset3(L, N, min(m, room3(L, N)));
    let J, two;
    if (c > 0) {
      J = [];
      for (let i = 0; i < n; i++) {
        const p = I[i],
          a = sub(I[(i + n - 1) % n], p),
          b = sub(I[(i + 1) % n], p);
        const k = min(c, hypot(...a) * 0.4, hypot(...b) * 0.4);
        J.push(add(p, norm(a), k), add(p, norm(b), k)); // [B of previous side, A of this side]
      }
      two = true;
    } else {
      J = I;
      two = false;
    }
    if (two) {
      for (let i = 0; i < n; i++) {
        const k = (i + 1) % n,
          Ai = J[i * 2 + 1],
          Bi = J[k * 2],
          Bp = J[i * 2];
        this.face([L[i], L[k], Bi, Ai], { ...o });
        this.face([L[i], Ai, Bp], { ...o });
      }
    } else
      for (let i = 0; i < n; i++) {
        const k = (i + 1) % n;
        this.face([L[i], L[k], J[k], J[i]], { ...o });
      }
    const K = d ? inset3(J, N, min(s, room3(J, N))).map((p) => add(p, N, -d)) : J,
      r = J.length;
    if (d)
      for (let i = 0; i < r; i++) {
        const k = (i + 1) % r;
        this.face([J[i], J[k], K[k], K[i]], { edge: 0.7, ao: d > 0 ? [1, 1, ao, ao] : 1, block: 0, glow: glow ?? 0 });
      }
    L = K;
    if (line) {
      // a light line lying in the foot of the step
      const w = min(min(0.35, m * 0.5) * (typeof line === 'number' ? max(0.5, line) : 1), room3(L, N)),
        Q = inset3(L, N, w);
      this.use('glow', { color: color || this.st.color, strength: min(1, line) }, () => {
        for (let i = 0; i < r; i++) {
          const k = (i + 1) % r;
          this.face([L[i], L[k], Q[k], Q[i]], {});
        }
      });
      L = Q;
    }
    if (last || fill) {
      const cen = L.reduce((a, p) => add(a, p, 1 / L.length), [0, 0, 0]);
      if (fill === 'none') return this;
      if (fill === 'pyramid') {
        const t = add(cen, N, apex);
        for (let i = 0; i < L.length; i++) this.face([L[i], L[(i + 1) % L.length], t], { ...o, ao: [ao, ao, 1] });
      } else if (fill === 'light' || fill === 'glow')
        this.use(fill, { color: color || this.st.color, strength: levels[q].strength ?? 1 }, () => this.face(L, {}));
      else this.face(L, fret ? { ...o, ao: 1, fret, glow: lit } : { ...o, ao, glow: glow ?? o.glow });
      if (fill) return this;
    }
  }
  return this;
};
/** The roof of an insula, the coffer of a vault: chamfered recess with a pyramid boss. size = side of the square. */
export const COFFER = (size, { light = 0, color, sunk = 1, rise = 0.16 } = {}) => [
  { m: size * 0.07, c: size * 0.17, d: size * 0.05 * sunk, line: light, color },
  { m: size * 0.07, d: size * 0.04 * sunk },
  { m: size * 0.05, d: -size * 0.02, fill: 'pyramid', apex: size * rise },
];

// ------------------------------------------------------------------ extruded elevations
/**
 * Extrude an elevation [[x,y]..] along z, with optional holes, bevelled on front and back.
 * depth is centred on z unless z0 is given (back plane).
 */
A.extrude = function (
  outline,
  { depth = 1, z0 = -depth / 2, holes = [], b = min(0.2, depth * 0.1), back = true, front = true, sides = true, holeGlow = 0, panel = null } = {},
) {
  const O = ccw(outline),
    H = holes.map((h) => ccw(h).reverse()),
    z1 = z0 + depth;
  const loops = [O, ...H],
    ins = loops.map((l) => (b ? inset2(l, b) : l));
  const T = triangulate(ins[0], ins.slice(1)),
    flat = [].concat(...ins);
  if (panel && !holes.length && isConvex(ins[0])) {
    // relief on both faces of a convex slab
    if (front)
      this.panel(
        ins[0].map(([x, y]) => [x, y, z1]),
        panel,
      );
    if (back) this.panel(ins[0].map(([x, y]) => [x, y, z0]).reverse(), panel);
  } else {
    if (front)
      this.face(
        flat.map(([x, y]) => [x, y, z1]),
        { tris: T, n: [0, 0, 1] },
      );
    if (back)
      this.face(
        flat.map(([x, y]) => [x, y, z0]),
        { tris: T.slice().reverse(), n: [0, 0, -1] },
      );
  }
  loops.forEach((l, q) => {
    const n = l.length,
      k = ins[q],
      g = q ? holeGlow : undefined;
    for (let i = 0; i < n; i++) {
      const j = (i + 1) % n,
        a = l[i],
        c = l[j];
      if (sides)
        this.face(
          [
            [a[0], a[1], z0 + (back ? b : 0)],
            [c[0], c[1], z0 + (back ? b : 0)],
            [c[0], c[1], z1 - (front ? b : 0)],
            [a[0], a[1], z1 - (front ? b : 0)],
          ],
          { glow: g },
        );
      if (b && front)
        this.face(
          [
            [a[0], a[1], z1 - b],
            [c[0], c[1], z1 - b],
            [k[j][0], k[j][1], z1],
            [k[i][0], k[i][1], z1],
          ],
          { edge: 1, block: 0, glow: g },
        );
      if (b && back)
        this.face(
          [
            [c[0], c[1], z0 + b],
            [a[0], a[1], z0 + b],
            [k[i][0], k[i][1], z0],
            [k[j][0], k[j][1], z0],
          ],
          { edge: 1, block: 0, glow: g },
        );
    }
  });
  return this;
};
/** Points on an arc in an elevation. a in radians, 0 = +x, counter-clockwise. */
export function arc(cx, cy, r, a0, a1, n) {
  const p = [];
  for (let i = 0; i <= n; i++) {
    const a = lerp(a0, a1, i / n);
    p.push([cx + cos(a) * r, cy + sin(a) * r]);
  }
  return p;
}
/** Outline of an arched opening: width w, springing at height h, standing on y. */
export function archShape(w, h, { y = 0, n = 14, rise = 1, x = 0 } = {}) {
  const r = w / 2;
  return [[x - r, y], [x + r, y], ...arc(0, 0, 1, 0, PI, n).map(([a, c]) => [x + a * r, y + h + c * r * rise])];
}
/** Outline of a lintelled opening with cut upper corners: the ordinary door. */
export function doorShape(w, h, { y = 0, x = 0, c = w * 0.22, batter = 0 } = {}) {
  const r = w / 2,
    t = r - batter;
  return [
    [x - r, y],
    [x + r, y],
    [x + t, y + h - c],
    [x + t - c, y + h],
    [x - t + c, y + h],
    [x - t, y + h - c],
  ];
}

// ------------------------------------------------------------------ revolved rings
/**
 * Revolve a closed cross-section [[r,y]..] between angles a0 and a1 (0 = +z, toward +x).
 * map(r, a, y) -> [x,y,z] lets the ring follow an ellipse or anything else.
 */
A.revolve = function (section, { a0 = 0, a1 = 2 * PI, seg = 32, map = null, caps = null, edges = null, glow } = {}) {
  const S = ccw(section),
    n = S.length,
    full = abs(a1 - a0 - 2 * PI) < 1e-6;
  const f = map || ((r, a, y) => [sin(a) * r, y, cos(a) * r]);
  const rows = [];
  for (let i = 0; i <= seg; i++) {
    const a = lerp(a0, a1, i / seg);
    rows.push(S.map(([r, y]) => f(r, a, y)));
  }
  for (let i = 0; i < seg; i++)
    for (let j = 0; j < n; j++) {
      const k = (j + 1) % n;
      this.face([rows[i][j], rows[i + 1][j], rows[i + 1][k], rows[i][k]], { edge: edges ? edges[j] : undefined, glow });
    }
  if (caps ?? !full) {
    const T = isConvex(S) ? null : triangulate(S),
      q = S.map((_, i) => n - 1 - i);
    const Trev = T && T.map((i) => n - 1 - i);
    this.face(rows[0], { tris: T || undefined, block: 0, glow });
    this.face(
      q.map((i) => rows[seg][i]),
      { tris: Trev ? fix(Trev, n) : undefined, block: 0, glow },
    );
  }
  return this;
};
// reversed loops need their triangles re-wound
const fix = (T) => {
  const o = [];
  for (let i = 0; i < T.length; i += 3) o.push(T[i], T[i + 2], T[i + 1]);
  return o;
};
/** Rectangle with bevels as a cross-section for revolve(): r0..r1, y0..y1. */
export const section = (r0, r1, y0, y1, b = 0) =>
  b
    ? [
        [r0 + b, y0],
        [r1 - b, y0],
        [r1, y0 + b],
        [r1, y1 - b],
        [r1 - b, y1],
        [r0 + b, y1],
        [r0, y1 - b],
        [r0, y0 + b],
      ]
    : [
        [r0, y0],
        [r1, y0],
        [r1, y1],
        [r0, y1],
      ];
export const sectionEdges = [0, 1, 0, 1, 0, 1, 0, 1];

// ------------------------------------------------------------------ light, crystal, lines
/** A hard light sheet with bright borders. poly in plan [[x,z]..]; y0..y1 its thickness. */
A.lightSlab = function (poly, y0, y1, { color = 'stand', strength = 0.8, border = 0.8, under = true } = {}) {
  return this.use('light', { color, strength }, () => {
    const P = ccw(poly.map(([x, z]) => [x, -z])),
      I = inset2(P, border),
      n = P.length;
    const up = (p, y) => p.map(([x, z]) => [x, y, -z]);
    const a = up(P, y1),
      b = up(I, y1),
      c = up(P, y0);
    for (let i = 0; i < n; i++) {
      const k = (i + 1) % n;
      this.face([a[i], a[k], b[k], b[i]], { edge: [1, 1, 0, 0] });
      this.face([c[i], c[k], a[k], a[i]], { edge: 1 });
    }
    const two = I;
    this.face(b, { edge: 0, tris: isConvex(two) ? undefined : triangulate(two) });
    if (under) {
      const d = c.slice().reverse(),
        t2 = d.map(([x, , z]) => [x, z]);
      this.face(d, { edge: 0.2, tris: isConvex(t2) ? undefined : triangulate(t2) });
    }
  });
};
/** Glazing, membranes, veils: a flat loop [[x,y,z]..] of hard light, bright at the rim. two: also draw the back. */
A.lightPane = function (loop, { color = 'stand', strength = 0.6, border = 0.35, two = false, mat = 'light' } = {}) {
  return this.use(mat, { color, strength }, () => {
    const N = newell(loop),
      I = inset3(loop, N, border),
      n = loop.length;
    const draw = (L, J) => {
      for (let i = 0; i < n; i++) {
        const k = (i + 1) % n;
        this.face([L[i], L[k], J[k], J[i]], { edge: [1, 1, 0, 0] });
      }
      this.face(J, { edge: 0 });
    };
    draw(loop, I);
    if (two) draw(loop.slice().reverse(), I.slice().reverse());
  });
};
/** Solid bar of light between two points: seams, edges, cords. */
A.bar = function (p, q, w = 0.2, { color = 'stand', strength = 1, mat = 'glow', h = w, ends = false } = {}) {
  const d = norm(sub(q, p)),
    u0 = abs(d[1]) > 0.95 ? [1, 0, 0] : [0, 1, 0],
    s = norm(cross(d, u0)),
    u = cross(s, d);
  const at = (o, a, b) => [
    o[0] + (s[0] * a * w) / 2 + (u[0] * b * h) / 2,
    o[1] + (s[1] * a * w) / 2 + (u[1] * b * h) / 2,
    o[2] + (s[2] * a * w) / 2 + (u[2] * b * h) / 2,
  ];
  const c = [
    [-1, -1],
    [1, -1],
    [1, 1],
    [-1, 1],
  ];
  return this.use(mat, { color, strength }, () => {
    for (let i = 0; i < 4; i++) {
      const a = c[i],
        b = c[(i + 1) % 4];
      this.face([at(p, ...a), at(q, ...a), at(q, ...b), at(p, ...b)], { edge: 1 });
    }
    if (ends) {
      this.face(
        c.map((k) => at(p, ...k)),
        {},
      );
      this.face(c.map((k) => at(q, ...k)).reverse(), {});
    }
  });
};
/** Crystal: n-sided bipyramid prism, h tall, standing with its lower tip at y. */
A.crystal = function ({
  h = 3,
  r = 0.8,
  n = 6,
  y = 0,
  x = 0,
  z = 0,
  lo = 0.28,
  hi = 0.36,
  color = 'stand',
  strength = 1,
  twist = 0.2,
  seed = 1,
  skew = 0.1,
  mat = 'crystal',
} = {}) {
  const R = rng(seed),
    k = [];
  for (let i = 0; i < n; i++) k.push(1 - skew + R() * skew * 2);
  const ringAt = (f, yy, tw) =>
    k.map((q, i) => {
      const a = ((i + 0.5) * 2 * PI) / n + tw;
      return [x + sin(a) * r * q * f, yy + (R() - 0.5) * skew * h * 0.3, z + cos(a) * r * q * f];
    });
  const a = ringAt(0.94, y + h * lo, 0),
    b = ringAt(1, y + h * (1 - hi), twist),
    t = [x + (R() - 0.5) * skew * r, y + h, z],
    o = [x, y, z];
  return this.use(mat, { color, strength }, () => {
    for (let i = 0; i < n; i++) {
      const j = (i + 1) % n;
      this.face([o, a[j], a[i]], {});
      this.face([a[i], a[j], b[j]], {});
      this.face([a[i], b[j], b[i]], {});
      this.face([b[i], b[j], t], {});
    }
  });
};
/** The diamond that hangs in every split pediment: a square bipyramid, flattened in z. */
A.diamond = function ({ h = 3, w = h * 0.62, d = w * 0.5, x = 0, y = 0, z = 0, color = 'stand', strength = 1, mat = 'crystal' } = {}) {
  const t = [x, y + h / 2, z],
    o = [x, y - h / 2, z],
    r = [
      [x + w / 2, y, z],
      [x, y, z + d / 2],
      [x - w / 2, y, z],
      [x, y, z - d / 2],
    ];
  return this.use(mat, { color, strength }, () => {
    for (let i = 0; i < 4; i++) {
      const a = r[(i + 1) % 4],
        b = r[i];
      this.face([a, b, t], {});
      this.face([b, a, o], {});
    }
  });
};
/** Sweep a small convex cross-section [[u,v]..] along a polyline (rails, cords, ribs). */
A.tube = function (path, sec, { closed = false, up = [0, 1, 0], edge } = {}) {
  const n = path.length,
    S = ccw(sec),
    k = S.length,
    rows = [];
  for (let i = 0; i < n; i++) {
    const a = path[closed ? (i + n - 1) % n : max(0, i - 1)],
      b = path[closed ? (i + 1) % n : min(n - 1, i + 1)];
    const d = norm(sub(b, a)),
      s = norm(cross(d, up)),
      u = cross(s, d),
      p = path[i];
    rows.push(S.map(([x, y]) => [p[0] + s[0] * x + u[0] * y, p[1] + s[1] * x + u[1] * y, p[2] + s[2] * x + u[2] * y]));
  }
  const m = closed ? n : n - 1;
  let run = 0;
  for (let i = 0; i < m; i++) {
    const r = rows[i],
      q = rows[(i + 1) % n],
      l = hypot(...sub(path[(i + 1) % n], path[i]));
    for (let j = 0; j < k; j++) {
      const g = (j + 1) % k;
      this.face([r[j], r[g], q[g], q[j]].reverse(), {
        edge,
        uv: [
          [run + l, j],
          [run + l, j + 1],
          [run, j + 1],
          [run, j],
        ],
      });
    }
    run += l;
  }
  if (!closed) {
    this.face(rows[0], {});
    this.face(rows[n - 1].slice().reverse(), {});
  }
  return this;
};
/** Many small stones: fn(i, t) for i in 0..n-1, t in 0..1. Sugar for loops that make one stone each. */
A.each = function (n, fn) {
  for (let i = 0; i < n; i++) fn(i, n > 1 ? i / (n - 1) : 0.5);
  return this;
};
export { SILVER };
