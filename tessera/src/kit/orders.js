// The vocabulary of the Lacunar style: the four orders, and everything that stands on them.
// All of these are methods on Assembly. Sizes are metres; D is the lower diameter of a column shaft.
import { Assembly, SILVER } from './mesh.js';
import { lerp, mix3, vec, oct, fluted, ccw, inset2, archShape, COFFER, rng, clamp } from './solids.js';

const A = Assembly.prototype;
const { sin, cos, tan, PI, hypot, max, min, atan2 } = Math;
export const G1 = 1 / SILVER,
  G2 = 1 / SILVER ** 2,
  G3 = 1 / SILVER ** 3; // .414 .172 .071

/** h: total height, rise: how far the capital climbs per unit w, abacus: width of the top block. All in D. */
export const ORDERS = {
  seated: { h: 7, rise: 0.17, abacus: 1.34 },
  parted: { h: 8, rise: 0.36, abacus: 1.7 },
  scattered: { h: 9, rise: 0.72, abacus: 1.72 },
  absent: { h: 10, rise: 1.4, abacus: 1.72 },
};

// ------------------------------------------------------------------ columns
const core = (P, r, y0, y1, color = 'stand', strength = 1) =>
  P.use('glow', { color, strength }, () =>
    P.loft(
      oct(r),
      [
        [0, y0],
        [0, y1],
      ],
      { cap: [false, false] },
    ),
  );

function base(P) {
  P.block(1.44, 0.17, 1.44, { c: 0.26, b: 0.025 });
  P.stone({ drift: [0, 0.03, 0] }, () =>
    P.loft(
      oct(0.62),
      [
        [0.03, 0.205, 0, 0.5],
        [0, 0.235, 1],
        [0, 0.29],
        [0.09, 0.335, 1],
        [0.1, 0.375],
        [0.035, 0.405, 1],
        [0.035, 0.44],
        [0.09, 0.475, 1, 0.8],
      ],
      { capGlow: [0.4, 1] },
    ),
  );
}
const shaftR = (t) => 0.5 * (1 - 0.165 * t ** 1.7);
function drum(P, y0, y1, H0, H1, { lo = 1, hi = 1, steps = 1 } = {}) {
  const R = (y) => shaftR(clamp((y - H0) / (H1 - H0))) / 0.5,
    b = 0.028,
    prof = [];
  const poly = fluted(0.5, 0.1, 0.5);
  prof.push([R(y0) * (1 - b * 2), y0, 0, lo], [R(y0), y0 + b, 1, lo * 0.7], [R(y0), y0 + b + min(0.34, (y1 - y0) * 0.3), 0, 0]);
  for (let i = 1; i < steps; i++) {
    const y = lerp(y0, y1, i / steps);
    prof.push([R(y), y, 0, 0]);
  }
  prof.push([R(y1), y1 - b - min(0.34, (y1 - y0) * 0.3), 0, 0], [R(y1), y1 - b, 0, hi * 0.7], [R(y1) * (1 - b * 2), y1, 1, hi]);
  P.loft(poly, prof, { scale: true, capGlow: [lo, hi] });
}
function leafCapital(P, y0, y1) {
  // eight leaning blades round a crystal
  const H = y1 - y0 - 0.17;
  P.crystal({ h: H * 1.02, r: 0.27, n: 8, y: y0 + 0.02, lo: 0.2, hi: 0.3, skew: 0.02, color: 'stand', strength: 1 });
  const leaf = (h, r0, r1, w, t, bev = true) => {
    P.hexa(
      [
        [-w, y0, r0 + t],
        [w, y0, r0 + t],
        [w * 0.9, y0, r0],
        [-w * 0.9, y0, r0],
      ],
      [
        [-w * 0.86, y0 + h * 0.66, lerp(r0, r1, 0.45) + t],
        [w * 0.86, y0 + h * 0.66, lerp(r0, r1, 0.45) + t],
        [w * 0.8, y0 + h * 0.66, lerp(r0, r1, 0.45)],
        [-w * 0.8, y0 + h * 0.66, lerp(r0, r1, 0.45)],
      ],
      { b: bev ? 0.012 : 0, face: { back: { glow: 0.7 } } },
    );
    const a = lerp(r0, r1, 0.52),
      y2 = y0 + h * 0.7,
      y3 = y0 + h;
    P.hexa(
      [
        [-w * 0.8, y2, a + t],
        [w * 0.8, y2, a + t],
        [w * 0.74, y2, a],
        [-w * 0.74, y2, a],
      ],
      [
        [-w * 0.3, y3, r1 + t * 0.7],
        [w * 0.3, y3, r1 + t * 0.7],
        [w * 0.26, y3, r1],
        [-w * 0.26, y3, r1],
      ],
      { b: bev ? 0.01 : 0, face: { back: { glow: 0.5 } } },
    );
  };
  P.around(8, () => P.stone({ drift: [0, 0.02, 0.1] }, () => leaf(H * 0.62, 0.36, 0.6, 0.125, 0.06, P.detail > 1)), { a0: PI / 8 });
  P.around(8, () => P.stone({ drift: [0, 0.05, 0.13] }, () => leaf(H * 0.98, 0.31, 0.74, 0.1, 0.06)));
  P.stone({ drift: [0, 0.12, 0] }, () => P.block(1.72, 0.15, 1.72, { y: y1 - 0.15, c: 0.36, b: 0.03, capGlow: [0.5, 0] }));
}

/** One whole column, built for D = 1 and standing on y = 0. */
export function buildColumn(P, order) {
  const O = ORDERS[order],
    H = O.h,
    hi = P.detail > 0;
  base(P);
  const y0 = 0.475 + G2; // underside of the shaft
  if (order === 'seated') {
    const y1 = H - 0.52;
    core(P, 0.33, 0.47, y0 + 0.01);
    P.stone({ drift: [0, 0.17, 0] }, () => {
      drum(P, y0, y1, y0, y1, { hi: 0, steps: hi ? 3 : 2 });
      P.loft(
        oct(0.42),
        [
          [0, y1 - 0.02],
          [-0.03, y1 + 0.05, 1],
          [0, y1 + 0.09],
          [-0.2, y1 + 0.27, 1],
          [-0.2, y1 + 0.3],
        ],
        { cap: [false, true] },
      );
      P.block(1.34, 0.21, 1.34, { y: y1 + 0.31, c: 0.24, b: 0.03 });
    });
  } else if (order === 'parted') {
    const y1 = H - 0.98;
    core(P, 0.33, 0.47, y0 + 0.01);
    core(P, 0.27, y1 - 0.01, y1 + 0.2);
    P.stone({ drift: [0, 0.17, 0] }, () => drum(P, y0, y1, y0, y1, { steps: hi ? 4 : 2 }));
    P.stone({ drift: [0, 0.34, 0] }, () => {
      P.loft(
        oct(0.4),
        [
          [0.04, y1 + 0.17, 0, 1],
          [0, y1 + 0.2, 1, 0.8],
          [0, y1 + 0.27],
          [-0.06, y1 + 0.33, 1],
        ],
        { capGlow: [1, 0] },
      );
      const s = [
        [0.07, 0.5],
        [0.6, 0.5],
        [0.83, 0.34],
        [0.88, 0.08],
        [0.74, -0.12],
        [0.57, -0.1],
        [0.5, 0.03],
        [0.6, 0.02],
        [0.68, 0.1],
        [0.63, 0.24],
        [0.46, 0.31],
        [0.07, 0.31],
      ].map(([x, y]) => [x, y + y1 + 0.24]);
      P.mirror(() =>
        P.stone({ drift: [0.06, 0, 0] }, () => {
          P.extrude(s, { depth: 0.98, b: 0.035 });
        }),
      );
      P.mirror(() => P.diamond({ h: 0.2, w: 0.15, d: 1.12, x: 0.6, y: y1 + 0.36, color: 'stand', mat: 'glow', strength: 0.9 }));
      P.stone({ drift: [0, 0.02, 0] }, () => P.block(1.7, 0.16, 1.24, { y: H - 0.16, c: 0.2, b: 0.03 }));
    });
  } else {
    const y1 = H - 1.12,
      n = 5;
    if (order === 'absent') {
      P.use('light', { color: 'rise', strength: 0.55 }, () =>
        P.loft(
          fluted(0.36, 0.1, 0.5),
          [
            [1, y0 - 0.12],
            [0.84, y1 + 0.06],
          ],
          { scale: true, cap: [false, false] },
        ),
      );
      core(P, 0.11, y0 - 0.12, y1 + 0.06, 'rise', 1);
      P.stone({ drift: [0, 1.4, 0] }, () => {
        P.loft(
          oct(0.4),
          [
            [0.04, y1, 0, 1],
            [0, y1 + 0.03, 1, 1],
            [0, y1 + 0.09],
            [-0.05, y1 + 0.14, 1],
          ],
          { capGlow: [1, 0] },
        );
        leafCapital(P, y1 + 0.15, H);
      });
      return;
    }
    const g = (i) => 0.05 * (1 + 0.55 * i),
      gaps = [0, 1, 2, 3].reduce((a, i) => a + g(i), 0),
      h = (y1 - y0 - gaps) / n;
    let y = y0,
      rise = 0.17;
    core(P, 0.33, 0.47, y0 + 0.01);
    for (let i = 0; i < n; i++) {
      const top = y + h,
        a = y,
        r = rise;
      P.stone({ drift: [0, r, 0] }, () => drum(P, a, top, y0, y1));
      if (i < n - 1) {
        core(P, shaftR(i / n) * 0.62, top - 0.01, top + g(i) + 0.01);
        y = top + g(i);
        rise += g(i) * 1.6;
      }
    }
    core(P, 0.24, y1 - 0.01, y1 + 0.16);
    P.stone({ drift: [0, 0.6, 0] }, () => {
      P.loft(
        oct(0.4),
        [
          [0.04, y1 + 0.1, 0, 1],
          [0, y1 + 0.13, 1, 1],
          [0, y1 + 0.17],
          [-0.05, y1 + 0.21, 1],
        ],
        { capGlow: [1, 0] },
      );
      leafCapital(P, y1 + 0.21, H);
    });
  }
}
/** Stand a column at [x,y,z]. Height is fixed by the order: ORDERS[order].h * D. */
A.column = function (order, D, p = [0, 0, 0], { ry = 0 } = {}) {
  return this.place('column.' + order, (P) => buildColumn(P, order), { p, ry, s: D });
};

// ------------------------------------------------------------------ runs of moulding
/**
 * A straight moulding: closed cross-section [[out, y]..] (out = toward +z) from x0 to x1.
 * miter: [k0, k1] extends the ends by k * out, so that neighbouring sides meet on the bisector.
 */
A.beam = function (sec, x0, x1, { miter = [0, 0], edges = [], caps = true, glow } = {}) {
  const S = ccw(sec),
    n = S.length,
    rev = S[0] !== sec[0] && sec.length > 2 && S !== sec;
  const L = S.map(([z, y]) => [x0 - z * miter[0], y, z]),
    R = S.map(([z, y]) => [x1 + z * miter[1], y, z]);
  const eOf = (j) => (rev ? edges[(2 * n - 2 - j) % n] : edges[j]);
  for (let j = 0; j < n; j++) {
    const k = (j + 1) % n;
    this.face([L[j], R[j], R[k], L[k]], { edge: eOf(j), glow });
  }
  if (caps) {
    this.cap(L, S, { glow });
    this.cap(R.slice().reverse(), S.map(([z, y]) => [-z, y]).reverse(), { glow });
  }
  return this;
};
/**
 * Run a moulding round a plan polygon [[x,z]..]. sec: [[out,y]..] measured outward from the polygon line.
 * Each side is its own stone (or several, if len is given), mitred, with a gap at every joint.
 * o: { gap, len, closed, drift: outward drift, lift: upward drift, each(i, L) called in the frame of each side (centre, +z out) }
 */
A.run = function (poly, sec, { gap = 0.3, len = 0, closed = true, drift = 0, lift = 0, edges, skip = [], each, glow } = {}) {
  const P = ccw(poly.map(([x, z]) => [x, -z])),
    n = P.length,
    m = closed ? n : n - 1;
  const dir = (i) => {
    const a = P[(i + n) % n],
      b = P[(i + 1 + n) % n],
      l = hypot(b[0] - a[0], b[1] - a[1]) || 1;
    return [(b[0] - a[0]) / l, (b[1] - a[1]) / l];
  };
  const half = (i, j) => {
    const a = dir(i),
      b = dir(j),
      t = atan2(a[0] * b[1] - a[1] * b[0], a[0] * b[0] + a[1] * b[1]);
    return tan(t / 2);
  };
  for (let i = 0; i < m; i++) {
    if (skip.includes(i)) continue;
    const a = P[i],
      b = P[(i + 1) % n],
      d = dir(i),
      L = hypot(b[0] - a[0], b[1] - a[1]);
    const k0 = closed || i > 0 ? half(i - 1, i) : 0,
      k1 = closed || i < m - 1 ? half(i, i + 1) : 0;
    // local frame: +x along the side, +z outward. In (x,-z) space outward is (d.y, -d.x)
    this.at({ p: [(a[0] + b[0]) / 2, 0, -(a[1] + b[1]) / 2], ry: atan2(d[1], d[0]) }, () => {
      const q = len ? max(1, Math.round(L / len)) : 1,
        w = L / q;
      if (sec)
        for (let j = 0; j < q; j++) {
          const x0 = -L / 2 + j * w + gap / 2,
            x1 = -L / 2 + (j + 1) * w - gap / 2;
          this.stone({ drift: [0, lift, drift] }, () => this.beam(sec, x0, x1, { miter: [j ? 0 : k0, j < q - 1 ? 0 : k1], edges, glow }));
        }
      if (each) each(i, L);
    });
  }
  return this;
};

// ------------------------------------------------------------------ entablature
/** Heights, in D: architrave .72, frieze gap .66, cornice .82, whole 2.2 */
export const ENTABLATURE = { architrave: 0.72, frieze: 0.66, cornice: 0.82, h: 2.2, out: 0.95 };
const triglyph = (P) => {
  for (let i = -1; i <= 1; i++) P.block(0.115, 0.5, 0.16, { x: i * 0.15, b: 0.02 });
};
const dentil = (P) => P.block(0.13, 0.16, 0.2, { b: 0.02 });
const modillion = (P) =>
  P.extrude(
    [
      [0, 0],
      [0.42, 0.1],
      [0.42, 0.2],
      [0, 0.2],
    ],
    { depth: 0.2, b: 0.02 },
  );
/**
 * Three separate courses round (or along) a plan line at height y: architrave, a frieze that is only light, cornice.
 * poly is the line of the column centres; t is half the thickness of the architrave in D.
 */
A.entablature = function (
  poly,
  D,
  {
    y = 0,
    closed = true,
    t = 0.46,
    len = 0,
    color = 'stand',
    strength = 0.9,
    inside = true,
    rise = 0,
    triglyphs = true,
    dentils = true,
    ribbon = true,
    skip = [],
    cornice = true,
  } = {},
) {
  const s = (pts) => pts.map(([z, h]) => [z * D, y + h * D]),
    g = 0.09 * D,
    det = this.detail;
  const a = inside ? -t : -t * 0.4;
  this.run(
    poly,
    s([
      [a, 0.03],
      [a + 0.03, 0],
      [t - 0.03, 0],
      [t, 0.03],
      [t, 0.3],
      [t + 0.05, 0.33],
      [t + 0.05, 0.62],
      [t + 0.13, 0.67],
      [t + 0.13, 0.72],
      [a, 0.72],
    ]),
    { closed, gap: g, len, skip, lift: rise * D, edges: [1, 0, 1, 0, 1, 0, 1, 0, 0, 0] },
  );
  const f0 = 0.78,
    f1 = 1.32;
  if (ribbon)
    this.use('light', { color, strength }, () =>
      this.run(
        poly,
        s([
          [-0.1, f0],
          [t - 0.14, f0],
          [t - 0.14, f1],
          [-0.1, f1],
        ]),
        { closed, gap: 0, skip, lift: (rise + 0.03) * D, edges: [1, 0.35, 1, 0] },
      ),
    );
  this.run(poly, null, {
    closed,
    skip,
    each: (i, L) => {
      if (triglyphs) {
        const n = max(1, Math.round(L / (1.32 * D)));
        for (let j = 0; j < n; j++) this.place('triglyph', triglyph, { p: [-L / 2 + ((j + 0.5) * L) / n, y + 0.79 * D, (t - 0.06) * D], s: D });
      }
      if (dentils && det > 0 && cornice) {
        const n = max(1, Math.round(L / (0.27 * D)));
        for (let j = 0; j < n; j++) this.place('dentil', dentil, { p: [-L / 2 + ((j + 0.5) * L) / n, y + 1.46 * D, (t + 0.2) * D], s: D });
      }
    },
  });
  if (cornice)
    this.run(
      poly,
      s([
        [a, 1.38],
        [t + 0.06, 1.38],
        [t + 0.1, 1.42],
        [t + 0.1, 1.66],
        [t + 0.52, 1.7],
        [t + 0.56, 1.74],
        [t + 0.56, 1.93],
        [t + 0.6, 1.96],
        [t + 0.72, 2.12],
        [t + 0.72, 2.2],
        [a, 2.2],
      ]),
      { closed, gap: g, len, skip, lift: (rise + 0.09) * D, edges: [0, 1, 0, 0, 1, 0, 1, 1, 0, 0, 0] },
    );
  return this;
};

// ------------------------------------------------------------------ split pediment
/** Raking cornices that never meet, with a diamond in the gap. w: width, D: module, stands on y, centred on z. */
A.pediment = function ({
  w,
  D,
  y = 0,
  slope = (22.5 * PI) / 180,
  split = 0.2,
  t = 0.55,
  depth = 0,
  diamond = true,
  color = 'stand',
  pane = true,
  blades = true,
} = {}) {
  const half = w / 2,
    len = half / cos(slope),
    z0 = depth ? -depth : -t * D;
  const sec = [
    [z0 / D, 0.05],
    [t, 0.05],
    [t + 0.05, 0.1],
    [t + 0.05, 0.32],
    [t + 0.42, 0.36],
    [t + 0.45, 0.4],
    [t + 0.45, 0.58],
    [t + 0.58, 0.74],
    [t + 0.58, 0.82],
    [z0 / D, 0.82],
  ].map(([z, h]) => [z * D, h * D]);
  const stop = len * (1 - split);
  this.mirror(() =>
    this.at({ p: [half, y, 0], rz: -slope }, () => {
      const n = 3,
        W = stop / n;
      for (let i = 0; i < n; i++)
        this.stone({ drift: [0, 0.1 * D * (i + 1), 0] }, () =>
          this.at({ p: [0, 0.05 * D * i, 0] }, () => this.beam(sec, -(i + 1) * W + 0.09 * D, -i * W, { edges: [0, 1, 0, 1, 0, 1, 0, 1, 0, 0, 0] })),
        );
    }),
  );
  const top = y + half * tan(slope);
  if (pane)
    this.lightPane(
      [
        [-half * 0.8, y + 0.12 * D, 0],
        [half * 0.8, y + 0.12 * D, 0],
        [half * split, top - half * split * tan(slope) * 1.1, 0],
        [-half * split, top - half * split * tan(slope) * 1.1, 0],
      ],
      { color, strength: 0.4, border: 0.2 * D, two: true },
    );
  if (diamond)
    this.stone({ drift: [0, 0.5 * D, 0] }, () => this.diamond({ h: half * split * 1.7, y: top + half * split * 0.05, z: t * 0.4 * D, color }));
  if (blades) this.mirror(() => this.at({ p: [half + 0.2 * D, y + 0.5 * D, 0] }, () => this.blade({ h: 3.2 * D, w: 0.8 * D, t: 0.4 * D })));
  return this;
};

// ------------------------------------------------------------------ arches
/**
 * Arch ring of separate voussoirs in the xy plane, springing at y, clear span w.
 * key: 'crystal' (dark), 'lit' (portal), 'stone', or 'none'.
 */
A.archRing = function ({
  w,
  y = 0,
  ring = w * 0.14,
  depth = 2,
  n = 13,
  gap = 0.07,
  key = 'lit',
  color = 'cross',
  bevel = ring * 0.05,
  drift = null,
  z = 0,
  keyOut = 0.18,
  from = 0,
  to = PI,
  panel = true,
  glow = 0.55,
} = {}) {
  const r = w / 2,
    R = r + ring,
    step = (to - from) / n,
    k = (n - 1) / 2,
    dr = drift ?? ring * 0.12;
  for (let i = 0; i < n; i++) {
    const isKey = i === k;
    if (isKey && key === 'none') continue;
    const a0 = from + (i + gap) * step,
      a1 = from + (i + 1 - gap) * step,
      am = (a0 + a1) / 2,
      o = isKey ? keyOut : 0;
    const P = (q, a, zz) => [cos(a) * q, y + sin(a) * q, z + zz],
      h = depth / 2 + (isKey ? depth * 0.06 : 0),
      r0 = r - o * ring * 0.4,
      r1 = R + o * ring;
    // seen from +z: lo is the intrados
    const lo = [P(r0, a1, h), P(r0, a0, h), P(r0, a0, -h), P(r0, a1, -h)],
      hi = [P(r1, a1, h), P(r1, a0, h), P(r1, a0, -h), P(r1, a1, -h)];
    this.stone({ drift: [cos(am) * dr, sin(am) * dr * 1.6, 0] }, () => {
      if (isKey && key !== 'stone') this.use('crystal', { color, strength: key === 'lit' ? 1 : 0.15 }, () => this.hexa(lo, hi, { b: bevel }));
      else
        this.hexa(lo, hi, {
          b: bevel,
          face: { right: { glow }, left: { glow } },
          panel:
            panel && this.detail > 0
              ? { front: [{ m: ring * 0.12, c: ring * 0.12, d: ring * 0.05 }], back: [{ m: ring * 0.12, c: ring * 0.12, d: ring * 0.05 }] }
              : {},
        });
    });
  }
  return this;
};
/** The surface of a portal filling an arch: width w, springing h. world: a tint for what lies beyond. */
A.portal = function ({ w, h, y = 0, z = 0, color = 'cross', strength = 1, n = 18 } = {}) {
  const o = archShape(w, h, { y, n }),
    H = h + w / 2,
    q = inset2(ccw(o), w * 0.09),
    m = o.length,
    uv = ([a, b]) => [a / w, (b - y) / H],
    v = ([a, b]) => [a, b, z];
  return this.use('portal', { color, strength }, () => {
    this.face(q.map(v), { uv: q.map(uv) });
    this.face(q.map(v).reverse(), { uv: q.map(uv).reverse() });
    for (let i = 0; i < m; i++) {
      // the rim, bright where the membrane meets the stone
      const k = (i + 1) % m,
        r = [o[i], o[k], q[k], q[i]],
        e = [1, 1, 0, 0];
      this.face(r.map(v), { uv: r.map(uv), edge: e });
      this.face(r.map(v).reverse(), { uv: r.map(uv).reverse(), edge: e.slice().reverse() });
    }
  });
};

// ------------------------------------------------------------------ domes
/**
 * Coffered dome of separate panels: sunk coffers inside, raised pyramids outside.
 * R: inner radius, t: thickness, springing at y, open above the angle phi1 (the oculus).
 */
A.dome = function ({
  R,
  t = R * 0.07,
  y = 0,
  gores = 24,
  rows = 5,
  phi0 = 0.04,
  phi1 = 1.22,
  gap = 0.05,
  spread = 1,
  coffer = true,
  light = 0,
  color = 'stand',
  squash = 1,
  keep = null,
  lift = null,
  a0 = 0,
} = {}) {
  const S = (r, th, ph) => [sin(th) * cos(ph) * r, y + sin(ph) * r * squash, cos(th) * cos(ph) * r];
  // rows shrink upward so that coffers stay roughly square
  const ph = [phi0];
  {
    let k = 0,
      w = [];
    for (let i = 0; i < rows; i++) {
      const q = cos(lerp(phi0, phi1, (i + 0.5) / rows)) + 0.18;
      w.push(q);
      k += q;
    }
    for (let i = 0; i < rows; i++) ph.push(ph[i] + ((phi1 - phi0) * w[i]) / k);
  }
  for (let j = 0; j < rows; j++)
    for (let i = 0; i < gores; i++) {
      if (keep && !keep(i, j)) continue;
      const w = (2 * PI) / gores,
        th0 = a0 + (i - 0.5 + gap) * w,
        th1 = a0 + (i + 0.5 - gap) * w,
        dp = (ph[j + 1] - ph[j]) * gap,
        p0 = ph[j] + dp,
        p1 = ph[j + 1] - dp;
      const thm = (th0 + th1) / 2,
        pm = (p0 + p1) / 2,
        u = [sin(thm) * cos(pm), sin(pm) * 1.25, cos(thm) * cos(pm)];
      const e = lift ? lift(i, j) : 0,
        off = u.map((v) => v * e),
        T = (q) => q.map((v, c) => v + off[c]);
      const lo = [S(R, th0, p0), S(R, th1, p0), S(R + t, th1, p0), S(R + t, th0, p0)].map(T),
        hi = [S(R, th0, p1), S(R, th1, p1), S(R + t, th1, p1), S(R + t, th0, p1)].map(T);
      // hexa wants front = +z when seen from outside: outer skin is the front
      const f = (q) => [q[3], q[2], q[1], q[0]],
        size = min(hypot(...vec.sub(lo[1], lo[0])), hypot(...vec.sub(hi[1], hi[0])), hypot(...vec.sub(hi[0], lo[0])));
      const d = (0.05 + 0.03 * j) * R * spread;
      this.stone({ drift: u.map((v) => v * d) }, () =>
        this.hexa(f(lo), f(hi), {
          b: t * 0.07,
          face: { left: { glow: 0.5 }, right: { glow: 0.5 }, top: { glow: 0.5 }, bottom: { glow: 0.5 } },
          panel: coffer
            ? {
                back: COFFER(size, { light, color, sunk: 1.5 }),
                front:
                  this.detail > 0
                    ? [
                        { m: size * 0.1, c: size * 0.16, d: -size * 0.03 },
                        { m: size * 0.12, d: size * 0.02 },
                      ]
                    : null,
              }
            : {},
        }),
      );
    }
  return this;
};

// ------------------------------------------------------------------ blades, victories, vigils
/** A tall canted fin, thin in z, curving outward to +x, cut into stones. Stands on y = 0 at its inner foot. */
A.blade = function ({
  h,
  w = h * 0.24,
  t = w * 0.45,
  cuts = [0, 0.36, 0.72, 1],
  gap = 0.012,
  lean = 0.1,
  slot = true,
  color = 'stand',
  drift = 1,
  fret = h > 20 ? w * 0.13 : 0,
  lit = 0.12,
} = {}) {
  const inner = (s) => w * (0.1 + 0.95 * lean * 10 * 0.4 * s * s),
    outer = (s) => inner(s) + w * (0.5 + 0.5 * sin(PI * min(1, s * 0.92 + 0.12)) ** 0.8);
  for (let q = 0; q < cuts.length - 1; q++) {
    const s0 = cuts[q] + (q ? gap : 0),
      s1 = cuts[q + 1],
      last = q === cuts.length - 2,
      m = this.detail > 0 ? 4 : 2,
      R = [],
      L = [];
    for (let i = 0; i <= m; i++) {
      const s = lerp(s0, s1, i / m);
      if (last && i === m) break;
      R.push([outer(s), s * h]);
      L.push([inner(s), s * h]);
    }
    if (last) {
      const s = 0.965;
      R.push([lerp(inner(s), outer(s), 0.62), h * 0.955], [lerp(inner(1), outer(1), 0.2), h]);
      L.push([inner(s), h * 0.94]);
    }
    this.stone({ drift: [q * 0.03 * h * drift, q * 0.022 * h * drift, 0] }, () => {
      this.extrude([...R, ...L.reverse()], {
        depth: t * (1 - 0.18 * q),
        b: t * 0.16,
        panel: fret
          ? [
              { m: w * 0.075, d: w * 0.022, s: w * 0.03, ao: 0.8 },
              { m: w * 0.05, d: -w * 0.012, s: w * 0.02, fret, lit: lit * (1 - 0.3 * q) },
            ]
          : null,
      });
      if (slot && q === cuts.length - 3) {
        const a = lerp(s0, s1, 0.3),
          b = lerp(s0, s1, 0.8),
          x = (s) => lerp(inner(s), outer(s), 0.55);
        for (const z of [1, -1])
          this.bar([x(a), a * h, z * t * (0.5 - 0.09 * q)], [x(b), b * h, z * t * (0.5 - 0.09 * q)], w * 0.07, { h: t * 0.05, color, strength: 1 });
      }
    });
  }
  return this;
};
const victoryProto = (P) => {
  const skirt = (a, b, r0, r1, bow) =>
    P.loft(
      fluted(1, 0.22, 0.4, 8),
      [
        [r0 * 0.96, a],
        [r0, a + 0.01, 1],
        [lerp(r0, r1, 0.5) * bow, lerp(a, b, 0.5)],
        [r1, b - 0.008],
        [r1 * 0.93, b, 1],
      ],
      { scale: true },
    );
  skirt(0, 0.15, 0.19, 0.15, 0.96);
  P.stone({ drift: [0, 0.02, 0] }, () => skirt(0.162, 0.32, 0.145, 0.102, 0.95));
  P.stone({ drift: [0, 0.035, 0] }, () => P.at({ p: [0, 0, 0.008] }, () => skirt(0.332, 0.47, 0.098, 0.062, 0.92)));
  P.stone({ drift: [0, 0.055, 0] }, () =>
    P.hexa(
      [
        [-0.056, 0.485, 0.055],
        [0.056, 0.485, 0.055],
        [0.05, 0.485, -0.035],
        [-0.05, 0.485, -0.035],
      ],
      [
        [-0.105, 0.655, 0.1],
        [0.105, 0.655, 0.1],
        [0.095, 0.665, -0.025],
        [-0.095, 0.665, -0.025],
      ],
      { b: 0.014 },
    ),
  );
  P.stone({ drift: [0, 0.075, 0] }, () =>
    P.loft(
      oct(0.05),
      [
        [0.012, 0.672],
        [0, 0.685, 1],
        [0.012, 0.715],
        [0.022, 0.722, 1],
      ],
      {},
    ),
  );
  P.stone({ drift: [0, 0.12, 0] }, () => P.diamond({ h: 0.15, w: 0.085, d: 0.085, y: 0.815, z: 0.05, color: 'stand' }));
  P.mirror(() => {
    for (let i = 0; i < 7; i++) {
      const a = lerp(1.32, -0.12, i / 6),
        L = lerp(0.72, 0.3, (i / 6) ** 1.3),
        w = lerp(0.075, 0.05, i / 6),
        x0 = 0.1 + 0.012 * i,
        y0 = 0.64 - 0.02 * i;
      P.stone({ drift: [0.05 * cos(a) + 0.02, 0.05 * sin(a) + 0.02, -0.02] }, () =>
        P.at({ p: [x0, y0, -0.05 - 0.012 * i], rz: a, ry: 0.25, order: 'YXZ' }, () =>
          P.extrude(
            [
              [0.02, -w * 0.3],
              [L * 0.5, -w * 0.62],
              [L * 0.92, -w * 0.3],
              [L, w * 0.12],
              [L * 0.86, w * 0.42],
              [L * 0.4, w * 0.5],
              [0.02, w * 0.34],
            ],
            { depth: 0.02, b: 0.005 },
          ),
        ),
      );
    }
  });
};
/** A winged Victory, h tall, facing +z. The head is a crystal; what is missing is meant to be. */
A.victory = function (h, p = [0, 0, 0], { ry = 0 } = {}) {
  return this.place('victory', victoryProto, { p, ry, s: h });
};

const vigilProto = (P) => {
  // cradle
  P.loft(
    oct(0.2),
    [
      [0.012, 0],
      [0, 0.012, 1],
      [0, 0.035],
      [0.03, 0.055, 1],
      [0.03, 0.075],
      [0.05, 0.09, 1],
    ],
    { capPanel: [{ m: 0.02, d: 0.018, line: 1, color: 'watch' }] },
  );
  P.around(
    4,
    () =>
      P.stone({ drift: [0, 0, 0.03] }, () =>
        P.at({ p: [0, 0, 0.17] }, () =>
          P.at({ ry: PI / 2 }, () =>
            P.extrude(
              [
                [-0.06, 0.02],
                [0.04, 0.02],
                [0.07, 0.06],
                [0.055, 0.16],
                [0.015, 0.19],
                [0, 0.17],
                [0.018, 0.1],
                [-0.01, 0.075],
                [-0.06, 0.075],
              ],
              { depth: 0.1, b: 0.008 },
            ),
          ),
        ),
      ),
    { a0: PI / 4 },
  );
  // urn: floats above the cradle
  const urn = (rows, o) => P.loft(oct(1), rows, { scale: true, ...o });
  P.stone({ drift: [0, 0.06, 0] }, () => {
    urn(
      [
        [0.02, 0.2, 0, 1],
        [0.05, 0.24, 1],
        [0.1, 0.3],
        [0.12, 0.335, 1],
        [0.12, 0.35, 0, 0.5],
      ],
      { capGlow: [1, 1] },
    );
  });
  P.stone({ drift: [0, 0.09, 0] }, () => {
    urn(
      [
        [0.13, 0.365, 0, 0.6],
        [0.158, 0.39, 1],
        [0.165, 0.45],
        [0.15, 0.485, 1],
        [0.13, 0.49],
      ],
      { capGlow: [1, 0] },
    );
    P.around(8, (i) => {
      if (i % 2) P.at({ p: [0, 0.42, 0.158] }, () => P.block(0.07, 0.035, 0.02, { b: 0.004, y: -0.017 }));
    });
  });
  // head with the eye
  P.stone({ drift: [0, 0.13, 0] }, () => {
    urn(
      [
        [0.1, 0.505, 0, 0.6],
        [0.13, 0.53, 1],
        [0.135, 0.6],
        [0.11, 0.655, 1],
        [0.07, 0.68, 1],
      ],
      { capGlow: [1, 0] },
    );
    P.at({ p: [0, 0.585, 0.128], rx: -0.12 }, () => {
      P.at({ rx: PI / 2 }, () => {
        P.loft(
          oct(0.052),
          [
            [0, -0.02],
            [0, 0.012],
            [0.006, 0.018, 1],
            [0.014, 0.018],
            [0.018, 0.002, 1],
          ],
          { cap: [false, false] },
        );
        P.use('glow', { color: 'watch', strength: 1 }, () =>
          P.loft(
            oct(0.034),
            [
              [0, -0.01],
              [0, 0.003],
            ],
            { cap: [false, true] },
          ),
        );
      });
    });
  });
  P.stone({ drift: [0, 0.2, 0] }, () => {
    P.at({ p: [0, 0.69, -0.02] }, () =>
      P.hexa(
        [
          [-0.035, 0, 0.03],
          [0.035, 0, 0.03],
          [0.035, 0, -0.03],
          [-0.035, 0, -0.03],
        ],
        [
          [-0.022, 0.12, 0.018],
          [0.022, 0.12, 0.018],
          [0.022, 0.12, -0.018],
          [-0.022, 0.12, -0.018],
        ],
        { b: 0.006 },
      ),
    );
    P.diamond({ h: 0.07, y: 0.755, z: 0.016, color: 'watch', d: 0.02 });
  });
  P.mirror(() =>
    P.at({ p: [0.085, 0.5, -0.05], ry: 0.5 }, () =>
      P.stone({ drift: [0.05, 0.05, 0] }, () => P.blade({ h: 0.5, w: 0.11, t: 0.03, cuts: [0, 0.5, 1], color: 'watch' })),
    ),
  );
  // arms
  P.mirror(() =>
    P.stone({ drift: [0.09, 0.03, 0] }, () =>
      P.at({ p: [0.2, 0.33, 0.03], ry: 0.5 }, () => {
        P.extrude(
          [
            [0, 0],
            [0.05, -0.05],
            [0.1, -0.03],
            [0.135, 0.06],
            [0.125, 0.2],
            [0.095, 0.23],
            [0.08, 0.2],
            [0.088, 0.07],
            [0.055, 0.03],
            [0.01, 0.035],
          ],
          { depth: 0.05, b: 0.008 },
        );
        P.bar([0.107, 0.06, 0.026], [0.108, 0.16, 0.026], 0.008, { h: 0.004, color: 'watch' });
      }),
    ),
  );
};
/** A Vigil: the city watch. h tall, amber eye facing +z. */
A.vigil = function (h, p = [0, 0, 0], { ry = 0 } = {}) {
  return this.place('vigil', vigilProto, { p, ry, s: h });
};

// ------------------------------------------------------------------ small things in quantity
/** A garland of linked light diamonds hanging between two points. */
A.festoon = function (a, b, { sag = 0.18, size = 0.5, color = 'stand' } = {}) {
  const L = hypot(...vec.sub(b, a)),
    n = max(3, Math.round(L / (size * 1.25)));
  const at = (t) => {
    const p = mix3(a, b, t);
    p[1] -= sag * L * 4 * t * (1 - t);
    return p;
  };
  for (let i = 0; i < n; i++) {
    const t = (i + 0.5) / n,
      p = at(t),
      q = at(t + 0.01),
      d = vec.norm(vec.sub(q, p)),
      k = 0.65 + 0.7 * sin(PI * t);
    this.place('link.' + color, (P) => P.diamond({ h: 1, w: 0.5, d: 0.3, mat: 'glow', color, strength: 0.9 }), {
      p,
      ry: atan2(d[0], d[2]),
      rx: Math.acos(clamp(d[1], -1, 1)),
      s: size * k,
    });
  }
  return this;
};
const treeProto = (seed) => (P) => {
  const R = rng(seed),
    N = 13;
  P.block(0.3, 0.04, 0.3, { c: 0.07, b: 0.01 });
  P.stone({ drift: [0, 0.03, 0] }, () =>
    P.loft(
      oct(0.045),
      [
        [0, 0.065, 0, 0.6],
        [0.008, 0.2],
        [0.012, 0.4],
      ],
      { capGlow: [1, 0] },
    ),
  );
  P.use('glow', { color: 'rose', strength: 0.7 }, () =>
    P.loft(
      oct(0.03),
      [
        [0, 0.035],
        [0, 0.07],
      ],
      { cap: [false, false] },
    ),
  );
  // the crown: separate crystals spread evenly round a centre above the trunk, each leaning a little toward the sky
  for (let i = 0; i < N; i++) {
    const y = lerp(0.97, -0.5, (i + 0.5) / N),
      a = i * 2.4 + R() * 0.3,
      s = Math.sqrt(1 - y * y),
      d = [sin(a) * s, y, cos(a) * s],
      L = lerp(0.85, 1.1, R()) * (y > 0.7 ? 0.17 : 0.15);
    P.stone({ drift: d.map((q) => q * 0.12) }, () =>
      P.at({ p: [d[0] * 0.166, 0.665 + y * 0.15, d[2] * 0.166], ry: a, rx: PI / 2 - atan2(y + 0.5, s) }, () =>
        P.crystal({
          h: L * 2,
          r: lerp(0.052, 0.072, R()),
          n: 6,
          seed: seed * 31 + i,
          color: 'rose',
          strength: 0.8,
          y: -L * 0.35,
          lo: 0.42,
          hi: 0.3,
          skew: 0.12,
        }),
      ),
    );
  }
};
/** A crystal plane tree, h tall. */
A.tree = function (h, p, { seed = 1, ry = 0 } = {}) {
  const k = 1 + (seed % 3);
  return this.place('tree.' + k, treeProto(k * 7), { p, ry, s: h });
};
const balusterProto = (P) => {
  P.block(0.34, 0.1, 0.34, { b: 0.02 });
  P.loft(
    oct(0.13),
    [
      [0.05, 0.12],
      [0, 0.26, 1],
      [0.07, 0.5],
    ],
    {},
  );
  P.loft(
    oct(0.13),
    [
      [0.07, 0.56, 0, 0.6],
      [0, 0.8],
      [0.05, 0.92, 1],
    ],
    { capGlow: [1, 0] },
  );
};
/** Balustrade from [x,y,z] to [x,y,z], h tall. */
A.balustrade = function (a, b, { h = 1.2, step = 0.75, posts = true } = {}) {
  const d = vec.sub(b, a),
    L = hypot(d[0], d[2]),
    n = max(1, Math.round(L / (step * h))),
    ry = atan2(-d[2], d[0]);
  return this.at({ p: a, ry, rz: 0 }, () => {
    const k = d[1] / L,
      y = (x) => x * k;
    if (this.detail > 0)
      for (let i = 0; i < n; i++) {
        const x = ((i + 0.5) * L) / n;
        this.place('baluster', balusterProto, { p: [x, y(x) + h * 0.08, 0], s: h * 0.78 });
      }
    const S = 0.2 * h,
      rail = (y0, y1, w) =>
        this.hexa(
          [
            [0, y0, w],
            [L, y0 + d[1], w],
            [L, y0 + d[1], -w],
            [0, y0, -w],
          ],
          [
            [0, y1, w * 0.8],
            [L, y1 + d[1], w * 0.8],
            [L, y1 + d[1], -w * 0.8],
            [0, y1, -w * 0.8],
          ],
          { b: 0.04 * h },
        );
    rail(0, 0.08 * h, S);
    this.stone({ drift: [0, 0.08 * h, 0] }, () => rail(0.84 * h, h, S * 1.15));
    if (posts) for (const x of [0, L]) this.at({ p: [x, y(x), 0] }, () => this.block(0.6 * h, 1.12 * h, 0.6 * h, { c: 0.1 * h, b: 0.04 * h }));
  });
};
/** Flight of hovering treads climbing toward -z: n steps, starting at the origin. Front edge of the first tread is z = 0. */
A.stairs = function ({ w, n, rise = 0.4, run = 0.8, cheeks = 0, y = 0, z = 0, gap = 0.22, light = true } = {}) {
  this.at({ p: [0, y, z] }, () => {
    for (let i = 0; i < n; i++)
      this.stone({ drift: [0, 0, (0.1 * (n - i)) / n] }, () =>
        this.block(w, rise * (1 - gap), run * 1.22, {
          y: (i + gap) * rise,
          z: -(i + 0.5) * run,
          b: rise * 0.1,
          face: { bottom: { glow: 0.7 }, front: { glow: 0.12 } },
        }),
      );
    if (light)
      this.use('light', { color: 'stand', strength: 0.45 }, () =>
        this.face(
          [
            [-w / 2 + 0.3, 0, -0.2],
            [w / 2 - 0.3, 0, -0.2],
            [w / 2 - 0.3, n * rise - rise, -n * run + 0.1],
            [-w / 2 + 0.3, n * rise - rise, -n * run + 0.1],
          ],
          { edge: 0.3 },
        ),
      );
    if (cheeks)
      this.mirror(() =>
        this.at({ p: [w / 2 + cheeks * 0.62, 0, 0] }, () => {
          const q = 3;
          for (let i = 0; i < q; i++) {
            const z0 = -((i * n * run) / q),
              H = ((i + 1) * n * rise) / q + rise * 1.2;
            this.block(cheeks, H, (n * run) / q - 0.3, {
              z: z0 - (n * run) / q / 2,
              c: cheeks * 0.18,
              b: 0.08,
              panelTop: [{ m: cheeks * 0.14, c: cheeks * 0.12, d: cheeks * 0.05 }],
            });
          }
        }),
      );
  });
  return this;
};
export { triglyph, dentil, modillion };
