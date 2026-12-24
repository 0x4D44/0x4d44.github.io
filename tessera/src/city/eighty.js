// The Eighty: an amphitheatre with eighty ground-floor arches, and behind each of them another world.
// The Colosseum had eighty arches and its tickets were called tesserae; here the audience walks from home to its seat.
// The rim is whole at the back and comes apart toward the Forum, bay by bay, along one straight falling line. What is
// missing is only a little way along w: as w falls the bays come in again, the nearest first, until the ring is closed.
// Four gates stand between the eighty, one on each axis, and nothing is built on the axes behind them.
import { ngon, oct, rect, lerp, archShape, rng, ccw, inset2, clamp } from '../kit/solids.js';
import { ORDERS } from '../kit/orders.js';
import { tesseract } from '../kit/tiling.js';

const { sin, cos, PI, hypot, abs, max, min, atan2, floor, round } = Math,
  SILVER = 1 + Math.SQRT2;

// ------------------------------------------------------------------ the plan: an ellipse walked at even speed
const EA = 92.6,
  EB = 76.6,
  GATE = 13.6,
  PASS = 3.4,
  N = 84; // half axes of the wall face, width of a gate, half width of its passage, units in the ring
const RING = (() => {
  const M = 7200,
    S = [0],
    e = (t) => [EA * sin(t), EB * cos(t)];
  for (let i = 1; i <= M; i++) {
    const a = e(((i - 1) * 2 * PI) / M),
      b = e((i * 2 * PI) / M);
    S.push(S[i - 1] + hypot(b[0] - a[0], b[1] - a[1]));
  }
  const total = S[M],
    L = (total - 4 * GATE) / 80;
  const tOf = (s) => {
    s = ((s % total) + total) % total;
    let lo = 0,
      hi = M;
    while (hi - lo > 1) {
      const m = (lo + hi) >> 1;
      if (S[m] <= s) lo = m;
      else hi = m;
    }
    return ((lo + (s - S[lo]) / (S[hi] - S[lo])) * 2 * PI) / M;
  };
  const cuts = [];
  let s = -GATE / 2;
  for (let q = 0; q < 4; q++) {
    cuts.push(s);
    s += GATE;
    for (let j = 0; j < 20; j++) {
      cuts.push(s);
      s += L;
    }
  }
  const C = cuts.map((c) => {
    const t = tOf(c),
      l = hypot(EB * sin(t), EA * cos(t));
    return { s: c, p: e(t), n: [(EB * sin(t)) / l, (EA * cos(t)) / l] };
  });
  return { total, L, C };
})();
const { L, C } = RING,
  HOME = RING.total / 2;
/** Point on the ring: station k (0 = first corner of the Forum gate, one per bay, running toward +x), metres outward, height. */
const pt = (k, out, y) => {
  k = ((k % N) + N) % N;
  const i = floor(k),
    f = k - i,
    a = C[i],
    b = C[(i + 1) % N],
    m = (c) => lerp(a.p[c], b.p[c], f) + lerp(a.n[c], b.n[c], f) * out;
  return [m(0), y, m(1)];
};
const unit = (u) => {
  const a = C[u % N],
    b = C[(u + 1) % N],
    dx = b.p[0] - a.p[0],
    dz = b.p[1] - a.p[1],
    len = hypot(dx, dz);
  return { p: [(a.p[0] + b.p[0]) / 2, 0, (a.p[1] + b.p[1]) / 2], ry: atan2(-dz, dx), len };
};
const corner = (k) => {
  const c = C[((k % N) + N) % N];
  return { p: [c.p[0], 0, c.p[1]], ry: atan2(c.n[0], c.n[1]) };
};
const isGate = (u) => u % 21 === 0;
// the four gates: springing of the arch, tops of the pylon stones, the storey whose entablature closes over them
const GATES = {
  0: { spring: 9.2, tall: [13.1], top: 9 },
  21: { spring: 20.1, tall: [13.1, 26.4], top: 1 },
  42: { spring: 33.4, tall: [13.1, 26.4, 39.4], top: 2 },
  63: { spring: 20.1, tall: [13.1, 26.4], top: 1 },
};
const back = (s) => abs((((s % RING.total) + RING.total) % RING.total) - HOME) / L; // distance from the middle of the back, in bays
const backOf = (u) => back(C[u].s + (isGate(u) ? GATE : L) / 2);

// ------------------------------------------------------------------ the break: one falling line, and how far the stones beyond it have gone
const TOP = 52,
  line = (y) => 12.4 + (TOP - y) / 2.66; // at height y the wall stands as far as this many bays
const gone = (q) => (q <= 0 ? 0 : 0.62 * (SILVER ** (0.44 * q) - 1)); // the gaps grow by a steady ratio

// ------------------------------------------------------------------ three storeys, three orders
const TIER = [
  { D: 1.4, ped: 0, order: 'seated' },
  { D: 1.2, ped: 1.1, order: 'parted' },
  { D: 1.05, ped: 1.45, order: 'scattered' },
];
{
  let y = 0.5;
  for (const t of TIER) {
    t.y = y;
    t.col = y + t.ped;
    t.ent = t.col + ORDERS[t.order].h * t.D;
    y = t.top = t.ent + 2.2 * t.D;
  }
}

// ------------------------------------------------------------------ eighty colours: long and short steps in an order that never repeats
const FAMILY = ['#9A8CFF', '#6E7CFF', '#B08CFF', '#8468EE', '#8FA2FF', '#C27CF8'],
  GUESTS = ['#3CC7B6', '#FF86A8', '#FFAA4A', '#9CDCFF', '#DC66E0', '#98C85E', '#FF7C66', '#EFD59A'];
const HUES = (() => {
  let w = 'L';
  while (w.length < 80) w = w.replace(/./g, (c) => (c === 'L' ? 'LLS' : 'L'));
  let a = 0,
    b = 0;
  return [...w.slice(0, 80)].map((c, i) => {
    const h = c === 'L' ? FAMILY[a++ % 6] : GUESTS[b++ % 8],
      v = [1, 3, 5].map((k) => parseInt(h.slice(k, k + 2), 16));
    v[0] -= i % 5;
    v[1] -= (i * 3) % 7;
    return v;
  });
})();

// ------------------------------------------------------------------ small tools
/** A face turned so that it looks along n; per-vertex attributes follow. */
function put(A, pts, n, o = {}) {
  let x = 0,
    y = 0,
    z = 0;
  for (let i = 0; i < pts.length; i++) {
    const a = pts[i],
      b = pts[(i + 1) % pts.length];
    x += (a[1] - b[1]) * (a[2] + b[2]);
    y += (a[2] - b[2]) * (a[0] + b[0]);
    z += (a[0] - b[0]) * (a[1] + b[1]);
  }
  if (x * n[0] + y * n[1] + z * n[2] < 0) {
    pts = pts.slice().reverse();
    o = { ...o };
    for (const k of ['glow', 'ao', 'edge']) if (Array.isArray(o[k])) o[k] = o[k].slice().reverse();
  }
  return A.face(pts, o);
}
/** Join rows of points, left to right and bottom to top as seen from outside. rows: [{ p: [[x,y,z]..], edge, glow, ao }] */
function skin(A, rows, o = {}) {
  for (let j = 1; j < rows.length; j++) {
    const a = rows[j - 1],
      b = rows[j];
    for (let i = 0; i < a.p.length - 1; i++)
      A.face([a.p[i], a.p[i + 1], b.p[i + 1], b.p[i]], {
        ...o,
        edge: b.edge || 0,
        glow: [a.glow || 0, a.glow || 0, b.glow || 0, b.glow || 0],
        ao: [a.ao ?? 1, a.ao ?? 1, b.ao ?? 1, b.ao ?? 1],
      });
  }
}
/**
 * Sweep a closed profile [[out, y]..] along the ring from station k0 to k1. A station may be a function of `out`, so that an
 * end can be cut by a straight passage. attr[j]: face options of the strip from profile point j to j + 1; glow and ao as pairs.
 */
function sweep(A, prof, k0, k1, { seg, attr = [], caps = [1, 1], cap = {} } = {}) {
  let s = 0;
  const n = prof.length;
  for (let i = 0; i < n; i++) {
    const a = prof[i],
      b = prof[(i + 1) % n];
    s += a[0] * b[1] - b[0] * a[1];
  }
  const flip = s < 0,
    S = flip ? prof.slice().reverse() : prof,
    at = (j) => {
      const o = attr[flip ? (2 * n - 2 - j) % n : j];
      if (!o || !flip) return o;
      const r = { ...o };
      for (const k of ['glow', 'ao', 'edge']) if (Array.isArray(r[k])) r[k] = [r[k][1], r[k][0]];
      return r;
    };
  const f = (k) => (typeof k === 'function' ? k : () => k),
    a = f(k0),
    b = f(k1);
  seg = seg || max(1, round(b(0) - a(0)));
  const rows = [];
  for (let i = 0; i <= seg; i++) rows.push(S.map(([o, y]) => pt(lerp(a(o), b(o), i / seg), o, y)));
  for (let j = 0; j < n; j++) {
    const o = at(j) || {};
    if (o.skip) continue;
    const k = (j + 1) % n,
      q = { ...o };
    for (const c of ['glow', 'ao', 'edge']) if (Array.isArray(o[c])) q[c] = [o[c][0], o[c][0], o[c][1], o[c][1]];
    for (let i = 0; i < seg; i++) A.face([rows[i][j], rows[i + 1][j], rows[i + 1][k], rows[i][k]], q);
  }
  if (caps[0]) A.cap(rows[0], S, cap);
  if (caps[1]) A.cap(rows[seg].slice().reverse(), S.map(([x, y]) => [-x, y]).reverse(), cap);
}
/** Where a passage of half width h along the axis of gate g cuts the ring lines: a station as a function of `out`. */
function cut(g, side, h) {
  const memo = new Map(),
    f = unit(g),
    tx = cos(f.ry),
    tz = -sin(f.ry);
  return (out) => {
    if (memo.has(out)) return memo.get(out);
    let lo = g + 0.5,
      hi = g + 0.5 + side * 9;
    for (let i = 0; i < 40; i++) {
      const m = (lo + hi) / 2,
        p = pt(m, out, 0);
      if (abs((p[0] - f.p[0]) * tx + (p[2] - f.p[2]) * tz) < h) lo = m;
      else hi = m;
    }
    memo.set(out, lo);
    return lo;
  };
}
/** A stone with a bevelled face toward +z and no back unless asked: loop in the xy plane, counter-clockwise. g: glow of each side, front to back. */
function stone(A, loop, z0, z1, { b = 0.06, back = false, sides, o = {} } = {}) {
  const n = loop.length,
    f = b ? inset2(loop, b) : loop,
    at = (p, z) => p.map(([x, y]) => [x, y, z]),
    F = at(f, z1),
    K = at(loop, z1 - b),
    B = at(loop, z0);
  A.face(F, o);
  for (let i = 0; i < n; i++) {
    const k = (i + 1) % n,
      s = sides ? sides[i] : 0;
    if (b) A.face([K[i], K[k], F[k], F[i]], { edge: 1, block: 0 });
    if (s !== null) A.face([B[i], B[k], K[k], K[i]], Array.isArray(s) ? { glow: [s[1], s[1], s[0], s[0]] } : { glow: s });
  }
  if (back) A.face(B.slice().reverse(), { ao: 0.9 });
}
/** Arch ring in the xy plane: n voussoirs, the middle one a key. */
function voussoirs(
  A,
  {
    r,
    y,
    q,
    n,
    z0,
    z1,
    back = false,
    glow = 0.35,
    lit = 0,
    key = 'crystal',
    color = 'stand',
    strength = 0.15,
    drift = 0.16,
    from = 0,
    to = PI,
    keep = null,
  },
) {
  const st = (to - from) / n,
    m = (n - 1) / 2,
    hi = A.detail > 0;
  for (let i = 0; i < n; i++) {
    if (keep && !keep(i)) continue;
    const isKey = i === m,
      a0 = from + (i + 0.045) * st,
      a1 = from + (i + 0.955) * st,
      am = (a0 + a1) / 2,
      o = isKey ? 0.16 : 0,
      P = (k, a) => [cos(a) * k, y + sin(a) * k];
    if (isKey && key === 'none') continue;
    const loop = [P(r - o * 0.5, a0), P(r + q + o, a0), P(r + q + o, a1), P(r - o * 0.5, a1)],
      z = z1 + (isKey ? 0.12 : 0);
    A.stone({ drift: [cos(am) * drift, sin(am) * drift * 1.6, 0.05] }, () => {
      if (isKey && key === 'crystal')
        A.use('crystal', { color, strength }, () => stone(A, loop, z0, z, { b: hi ? 0.09 : 0, back, sides: [0, null, 0, 0] }));
      else {
        const all = hi || back;
        stone(A, loop, z0, z, { b: hi ? 0.055 : 0, back, sides: [all ? glow : null, back ? 0 : null, all ? glow : null, [lit * 0.35, lit]] });
      }
    });
  }
}

/** A standing stone, battered and chamfered. relief: { face: panel levels }, faces counted round from the front; the odd ones are the chamfers. */
function monolith(A, { x = 0, z = 0, w, d, y0, y1, c = 0.5, bat = 0.022, b = 0.13, relief = {}, foot = 0 }) {
  if (!A.detail) b = 0;
  const t = (y1 - y0) * bat,
    ring = (w, d, y) =>
      [
        [c - w / 2, d / 2],
        [w / 2 - c, d / 2],
        [w / 2, d / 2 - c],
        [w / 2, c - d / 2],
        [w / 2 - c, -d / 2],
        [c - w / 2, -d / 2],
        [-w / 2, c - d / 2],
        [-w / 2, d / 2 - c],
      ].map(([a, e]) => [x + a, y, z + e]);
  const R = [ring(w - 2 * b, d - 2 * b, y0), ring(w, d, y0 + b), ring(w - 2 * t, d - 2 * t, y1 - b), ring(w - 2 * t - 2 * b, d - 2 * t - 2 * b, y1)],
    bev = { edge: 1, block: 0 };
  for (let i = 0; i < 8; i++) {
    const k = (i + 1) % 8,
      L = [R[1][i], R[1][k], R[2][k], R[2][i]];
    if (b) {
      A.face([R[0][i], R[0][k], R[1][k], R[1][i]], { ...bev, glow: foot });
      A.face([R[2][i], R[2][k], R[3][k], R[3][i]], bev);
    }
    if (relief[i]) A.panel(L, relief[i]);
    else A.face(L, { edge: i % 2 ? 0.55 : 0, glow: [foot * 0.6, foot * 0.6, 0, 0], ...(i % 2 ? { block: 0 } : {}) });
  }
  A.face(R[3], { block: 0, glow: foot });
  if (y0 > 1) A.face(R[0].slice().reverse(), { block: 0, glow: foot });
}

// ------------------------------------------------------------------ a light engaged column, D = 1, standing on y = 0 against a wall behind it
const arcPts = (r, fl, full) => {
  const p = [],
    m = full === true ? 8 : 5,
    a0 = full === true ? -PI / 8 : (-5 * PI) / 8;
  for (let i = 0; i <= m; i++) {
    const a = a0 + (i * PI) / 4;
    p.push([sin(a) * r, cos(a) * r]);
    if (fl && i < m) {
      const c = r * cos(PI / 8) * (1 - fl);
      p.push([sin(a + PI / 8) * c, cos(a + PI / 8) * c]);
    }
  }
  if (full === 'flat') p.push(p[0]);
  return p;
};
/** full: true for a column seen all round, 'flat' for a half column with a closed back (it floats). ped: height of its pedestal in diameters. */
function engaged(P, order, { full = false, ped = 0 } = {}) {
  const hi = P.detail > 0,
    H = ORDERS[order].h,
    fl = hi ? 0.13 : 0,
    R = (y) => 0.5 * (1 - 0.165 * clamp((y - 0.57) / (H - 1.5)) ** 1.7);
  const lathe = (rows, f = 0) =>
    skin(
      P,
      rows.map(([r, y, edge, glow, ao]) => ({ p: arcPts(r, f, full).map(([x, z]) => [x, y, z]), edge, glow, ao })),
    );
  const slab = (w, y0, y1, c, under) => {
    const h = w / 2,
      z = full === true ? -h : -0.2,
      s = full
        ? [
            [-h, z],
            [-h, h - c],
            [-h + c, h],
            [h - c, h],
            [h, h - c],
            [h, z],
            [-h, z],
          ]
        : [
            [-h, z],
            [-h, h - c],
            [-h + c, h],
            [h - c, h],
            [h, h - c],
            [h, z],
          ],
      at = (y) => s.map(([x, zz]) => [x, y, zz]);
    skin(P, [{ p: at(y0) }, { p: at(y1) }]);
    put(P, at(under ? y0 : y1).slice(0, full ? -1 : 6), [0, under ? -1 : 1, 0], { glow: under ? 0 : 0.25 });
  };
  const lid = (r, y, up, glow) => {
    const a = arcPts(r, 0, full);
    for (let i = 1; i < a.length - (full ? 2 : 1); i++)
      put(
        P,
        [a[0], a[i], a[i + 1]].map(([x, z]) => [x, y, z]),
        [0, up, 0],
        { glow },
      );
  };
  const glowCore = (r, y0, y1) =>
    P.use('glow', { color: 'stand', strength: 0.8 }, () =>
      skin(P, [{ p: arcPts(r, 0, full).map(([x, z]) => [x, y0, z]) }, { p: arcPts(r, 0, full).map(([x, z]) => [x, y1, z]) }]),
    );
  // pedestal and base
  if (ped)
    P.stone({ drift: [0, -0.04, 0] }, () => {
      slab(1.56, -ped + 0.08, -0.05, 0.3, false);
      if (full) slab(1.56, -ped + 0.08, -ped + 0.09, 0.3, true);
    });
  slab(1.38, 0, hi ? 0.19 : 0.4, 0.24, false);
  if (hi)
    P.stone({ drift: [0, 0.03, 0] }, () =>
      lathe([
        [0.6, 0.21, 0, 0.4],
        [0.655, 0.25, 1],
        [0.655, 0.32],
        [0.53, 0.42, 1, 0.8],
      ]),
    );
  if (order === 'scattered') {
    const y1 = H - 1.12,
      n = hi ? 5 : 3,
      g = (i) => (0.06 * (1 + 0.6 * i) * 5) / n,
      h = (y1 - 0.57 - [...Array(n - 1).keys()].reduce((a, i) => a + g(i), 0)) / n;
    let y = 0.57,
      up = 0.15;
    glowCore(0.27, 0.42, y1 + 0.2);
    for (let i = 0; i < n; i++) {
      const a = y,
        b = y + h,
        u = up;
      P.stone({ drift: [0, u, 0] }, () => {
        lathe(
          [
            [R(a), a, 0, 0.8],
            [R(b), b, 0, 0.15],
          ],
          fl,
        );
        if (hi && i) lid(R(a), a, -1, 0.9);
        if (hi && full === true) lid(R(b), b, 1, 0.9);
      });
      y = b + g(i);
      up += g(i) * 1.5;
    }
    P.stone({ drift: [0, 0.62, 0] }, () => {
      P.use('crystal', { color: 'stand', strength: 0.8 }, () =>
        skin(
          P,
          (hi
            ? [
                [0.16, y1 + 0.18],
                [0.3, y1 + 0.5],
                [0.2, y1 + 0.95],
              ]
            : [
                [0.2, y1 + 0.18],
                [0.28, y1 + 0.95],
              ]
          ).map(([r, y]) => ({ p: arcPts(r, 0, full).map(([x, z]) => [x, y, z]) })),
        ),
      );
      const m = full === true ? 8 : 5;
      for (let i = 0; i < m; i++)
        P.at({ ry: ((i - (full === true ? 0 : 2)) * PI) / 4 }, () =>
          P.stone({ drift: [0, 0.03, 0.1] }, () => {
            // the acanthus, turned to blades
            const w = [0.15, 0.13, 0.07],
              z = [0.36, 0.5, 0.78],
              yy = [y1 + 0.16, y1 + 0.62, y1 + 0.94],
              row = (s, t) => w.map((q, j) => [s * q, yy[j], z[j] - t]);
            const l = row(-1, 0),
              r = row(1, 0);
            for (let j = 0; j < 2; j++) {
              P.face([l[j], r[j], r[j + 1], l[j + 1]], { edge: j ? 0.5 : 0 });
              if (hi) {
                const bl = row(-0.8, 0.09),
                  br = row(0.8, 0.09);
                P.face([bl[j], l[j], l[j + 1], bl[j + 1]], { glow: 0.4 });
                P.face([r[j], br[j], br[j + 1], r[j + 1]], { glow: 0.4 });
                if (full) P.face([br[j], bl[j], bl[j + 1], br[j + 1]], { glow: 0.6 });
              }
            }
          }),
        );
      slab(1.66, H - 0.17, H, 0.34, true);
    });
    return;
  }
  const y1 = order === 'seated' ? H - 0.58 : H - 0.98;
  glowCore(0.34, 0.42, 0.6);
  P.stone({ drift: [0, 0.15, 0] }, () =>
    lathe(
      [
        [R(0.57) * 0.93, 0.57, 0, 0.9],
        [R(0.57), 0.62, 1, 0.6],
        [R(1.1), 1.1, 0, 0],
        [R(y1), y1, 0, order === 'seated' ? 0 : 0.7],
      ].filter((_, j) => hi || j % 2),
      fl,
    ),
  );
  if (order === 'seated')
    P.stone({ drift: [0, 0.15, 0] }, () => {
      lathe(
        hi
          ? [
              [0.42, y1],
              [0.45, y1 + 0.07, 1],
              [0.45, y1 + 0.13],
              [0.62, y1 + 0.3, 1],
            ]
          : [
              [0.43, y1],
              [0.62, y1 + 0.33, 0.5],
            ],
      );
      slab(1.34, y1 + 0.33, H, 0.22, true);
    });
  else {
    if (hi) glowCore(0.27, y1 - 0.02, y1 + 0.2);
    P.stone({ drift: [0, 0.32, 0] }, () => {
      lathe(
        hi
          ? [
              [0.36, y1 + 0.16, 0, 0.9],
              [0.4, y1 + 0.2, 1],
              [0.34, y1 + 0.34, 1],
            ]
          : [
              [0.38, y1],
              [0.38, y1 + 0.34],
            ],
      );
      const arm = (
        hi
          ? [
              [0.05, 0.3],
              [0.44, 0.3],
              [0.62, 0.2],
              [0.6, 0],
              [0.7, -0.14],
              [0.86, 0],
              [0.9, 0.24],
              [0.76, 0.46],
              [0.05, 0.52],
            ]
          : [
              [0.05, 0.3],
              [0.56, 0.26],
              [0.7, -0.14],
              [0.9, 0.24],
              [0.05, 0.52],
            ]
      ).map(([x, y]) => [x, y + y1 + 0.3]); // the volutes, turned to blades
      P.mirror(() =>
        P.stone({ drift: [0.05, 0, 0] }, () => {
          const n = arm.length;
          P.cap(
            arm.map(([x, y]) => [x, y, 0.5]),
            arm,
          );
          for (let i = 0; i < n - 1; i++) {
            const a = arm[i],
              b = arm[(i + 1) % n];
            P.face(
              [
                [a[0], a[1], full === true ? -0.5 : -0.2],
                [b[0], b[1], full === true ? -0.5 : -0.2],
                [b[0], b[1], 0.5],
                [a[0], a[1], 0.5],
              ],
              { edge: 0.4 },
            );
          }
          if (full) P.cap(arm.map(([x, y]) => [x, y, full === true ? -0.5 : -0.2]).reverse(), arm.map(([x, y]) => [-x, y]).reverse());
        }),
      );
      slab(1.62, H - 0.16, H, 0.2, true);
    });
  }
}

// ------------------------------------------------------------------ one bay of one storey, face at z = 0, L wide
/** A pier half as seen from the front: face, 45 degree arris, jamb. `out` swells it into a plinth or an impost. */
function pier(P, x0, x1, y0, y1, z0, { out = 0, top = false, bottom = false, c = 0.16, lit = 0, foot = 0, back = false, end = false } = {}) {
  const a = [x0 - out, z0],
    b = [x0 - out, -c + out],
    d = [x0 - out + c, out],
    e = [x1, out],
    f = (p, q, o) =>
      P.face(
        [
          [p[0], y0, p[1]],
          [q[0], y0, q[1]],
          [q[0], y1, q[1]],
          [p[0], y1, p[1]],
        ],
        o,
      );
  f(d, e, { glow: [foot, foot, 0, 0] });
  f(b, d, { edge: 1, block: 0, glow: lit * 0.3 });
  f(a, b, { glow: [lit, lit * 0.35, lit * 0.35, lit], ao: [0.8, 1, 1, 0.8] });
  const lid = (y, up) =>
    put(
      P,
      [a, b, d, e, [x1, z0]].map(([x, z]) => [x, y, z]),
      [0, up, 0],
      { edge: up > 0 ? 0.4 : 0, block: 0 },
    );
  if (top) lid(y1, 1);
  if (bottom) lid(y0, -1);
  if (back) f([x1, z0], a, { ao: 0.9 });
  if (end) f(e, [x1, z0], { ao: 0.9 });
}
/** Piers, spandrel and arch. loose: finished on every side, because it floats. color: the light in the arch, if any. */
function arch(P, t, { w = 4.3, len = L, loose = false, open = false, rail = false, color = null } = {}) {
  const { y, col, ent } = TIER[t],
    hi = P.detail > 0,
    h = len / 2 - 0.04,
    r = w / 2,
    q = [0.64, 0.6, 0.56][t],
    R = r + q + 0.09,
    yS = ent - 0.3 - q - r,
    z0 = -2.2,
    top = ent - 0.08,
    lit = color ? 0.95 : 0,
    both = loose || open;
  P.style({ block: 13, ...(color ? { color } : {}) }, () => {
    P.mirror(() => {
      if (hi) {
        if (t) pier(P, r - 0.12, h, y + 0.1, col - 0.12, z0, { out: 0.1, top: true, bottom: loose, back: both, end: loose });
        else pier(P, r, h, y, y + 0.6, z0, { out: 0.12, top: true, lit });
      }
      pier(P, r, h, hi ? (t ? col : y + 0.6) : y + 0.1 * t, yS - 0.52, z0, { lit, back: both, end: loose, bottom: loose && !hi });
      P.stone({ drift: [0, 0.06, 0] }, () =>
        pier(P, r, h, yS - 0.46, yS - 0.06, z0, { out: 0.15, top: true, bottom: hi, lit, back: both, end: loose }),
      );
    });
    // spandrel: the wall over the arch, a hand's breadth behind the piers
    const m = hi ? 10 : 6,
      wall = (R, z) => {
        const p = [
          [h, yS],
          [h, top],
          [-h, top],
          [-h, yS],
        ];
        for (let i = m; i >= 0; i--) p.push([cos((PI * i) / m) * R, yS + sin((PI * i) / m) * R]);
        return p.map(([x, yy]) => [x, yy, z]);
      };
    P.stone({ drift: [0, 0.12, 0] }, () => {
      const f = wall(R, -0.12);
      P.cap(f, f);
      if (both) {
        const b = wall(r, z0).reverse();
        P.cap(
          b,
          b.map(([x, yy]) => [-x, yy]),
          { ao: 0.9 },
        );
      }
      if (loose) {
        put(
          P,
          [
            [-h, top, z0],
            [h, top, z0],
            [h, top, -0.12],
            [-h, top, -0.12],
          ],
          [0, 1, 0],
        );
        P.mirror(() =>
          put(
            P,
            [
              [h, yS, z0],
              [h, top, z0],
              [h, top, -0.12],
              [h, yS, -0.12],
            ],
            [1, 0, 0],
          ),
        );
      } else if (open)
        put(
          P,
          [
            [-h, top, z0],
            [h, top, z0],
            [h, top, -0.12],
            [-h, top, -0.12],
          ],
          [0, 1, 0],
        );
    });
  });
  if (rail) {
    // between the pedestals: a stone to lean on, a pane of light under it
    const x = r - 0.26,
      z = -0.42,
      u = 0.19;
    P.stone({ drift: [0, 0.05, 0] }, () =>
      P.beam(
        hi
          ? [
              [z - u, col - 0.3],
              [z + u, col - 0.3],
              [z + u, col - 0.17],
              [z + u - 0.07, col - 0.1],
              [z - u + 0.07, col - 0.1],
              [z - u, col - 0.17],
            ]
          : [
              [z - u, col - 0.3],
              [z + u, col - 0.3],
              [z + u, col - 0.1],
              [z - u, col - 0.1],
            ],
        -x,
        x,
        { edges: [0, 0, 1, 0, 1, 0], caps: false },
      ),
    );
    P.use('light', { strength: 0.3 }, () => {
      const f = [
          [-x, y + 0.14, z],
          [x, y + 0.14, z],
          [x, col - 0.36, z],
          [-x, col - 0.36, z],
        ],
        o = { edge: [0.5, 0.5, 0.1, 0.1] };
      P.face(f, o);
      P.face(f.reverse(), { edge: [0.1, 0.1, 0.5, 0.5] });
    });
  }
  P.style({ ...(color ? { color } : {}) }, () =>
    voussoirs(P, {
      r,
      y: yS,
      q,
      n: t || !hi ? 7 : 9,
      z0: t ? z0 : -1.15,
      z1: 0.07,
      glow: color ? 0.6 : 0.3,
      lit,
      key: t === 2 ? 'none' : 'crystal',
      color: color || 'stand',
      strength: color ? 1 : 0.2,
    }),
  );
  return { yS, r, sill: t ? col : y };
}
/** Three courses over a bay: architrave with frieze (low), cornice (high). */
function entablature(P, t, { len = L, low = true, high = true, loose = false } = {}) {
  const { D, ent } = TIER[t],
    hi = P.detail > 0,
    x = len / 2 - 0.05 * D,
    s = (p) => p.map(([z, y]) => [z * D, ent + y * D]);
  if (low)
    P.stone({ drift: [0, 0.07, 0.05] }, () => {
      P.beam(
        s(
          hi
            ? [
                [-0.3, 0],
                [0.57, 0],
                [0.57, 0.3],
                [0.63, 0.33],
                [0.63, 0.6],
                [0.72, 0.7],
                [-0.3, 0.7],
              ]
            : [
                [-0.3, 0],
                [0.6, 0],
                [0.66, 0.7],
                [-0.3, 0.7],
              ],
        ),
        -x,
        x,
        { edges: hi ? [0, 0, 1, 0, 1, 0, 0] : [] },
      );
    });
  if (loose)
    P.stone({ drift: [0, 0.1, 0.05] }, () =>
      P.beam(
        s([
          [-0.28, 0.68],
          [0.36, 0.68],
          [0.36, 1.4],
          [-0.28, 1.4],
        ]),
        -x + 0.1,
        x - 0.1,
        {},
      ),
    );
  if (low) {
    // the frieze: scored stone, then a ribbon of light, then only the gap
    const f = (z, o) =>
      P.face(
        [
          [-x, ent + 0.74 * D, z],
          [x, ent + 0.74 * D, z],
          [x, ent + 1.34 * D, z],
          [-x, ent + 1.34 * D, z],
        ],
        o,
      );
    if (t === 0) P.style({ fret: 0.7, glow: 0.35 }, () => f(0.42 * D));
    else if (t === 1) P.use('light', { color: 'stand', strength: 0.7 }, () => f(0.42 * D, { edge: 0.35 }));
    if (hi)
      for (let j = -1; j <= 1; j++)
        P.at({ p: [(j * len) / 3, ent + 0.76 * D, 0.46 * D], s: D }, () =>
          P.stone({ drift: [0, 0.04, 0.08] }, () =>
            skin(
              P,
              [0, 0.54].map((y) => ({
                p: [
                  [-0.24, 0],
                  [-0.15, 0.14],
                  [0.15, 0.14],
                  [0.24, 0],
                ].map(([a, z]) => [a, y, z]),
              })),
            ),
          ),
        );
  }
  if (high)
    P.stone({ drift: [0, 0.16, 0.1] }, () =>
      P.beam(
        s(
          hi
            ? [
                [-0.3, 1.38],
                [0.62, 1.38],
                [0.62, 1.6],
                [1.04, 1.66],
                [1.04, 1.9],
                [1.24, 2.1],
                [1.24, 2.2],
                [-0.3, 2.2],
              ]
            : [
                [-0.3, 1.38],
                [0.62, 1.38],
                [1.04, 1.62],
                [1.24, 2.2],
                [-0.3, 2.2],
              ],
        ),
        -x,
        x,
        { edges: hi ? [0, 0, 0, 0, 1, 0, 0, 0] : [] },
      ),
    );
}

// ------------------------------------------------------------------ the attic: tall slabs, a sunk disc in each, corbels adrift under the cornice
const A0 = TIER[2].top,
  disc = (r, y, n = 12) => ngon(n, r).map(([x, z]) => [x, y + z]);
function attic(P, eye, { len = L } = {}) {
  const hi = P.detail > 0,
    wide = len > 8,
    R = wide ? 3 : 1.78,
    h = len / 2 - 0.62,
    y = 45.2,
    n = hi || wide ? 12 : 8,
    wall = [
      [-h, 41.3],
      [h, 41.3],
      [h, 48.7],
      [h - 0.6, 49.3],
      [-h + 0.6, 49.3],
      [-h, 48.7],
    ];
  P.beam(
    [
      [-1.5, A0 + 0.14],
      [0.16, A0 + 0.14],
      [0.16, A0 + 0.8],
      [0, A0 + 1.1],
      [-1.5, A0 + 1.1],
    ],
    -len / 2 + 0.06,
    len / 2 - 0.06,
    { edges: [0, 0, 1, 0, 0] },
  );
  P.stone({ drift: [0, 0.25, 0.3] }, () => {
    P.style({ block: 20 }, () => P.extrude(wall, { depth: 1.3, z0: -1.45, b: 0.12, holes: [disc(R, y, n)], back: eye, holeGlow: eye ? 0.5 : 0 }));
    if (eye) {
      P.lightPane(
        disc(R * 0.96, y, n).map(([x, yy]) => [x, yy, -0.85]),
        { strength: 0.45, border: 0.3, two: true },
      );
      P.stone({ drift: [0, 0.3, 0.6] }, () => P.diamond({ h: R * 1.08, w: R * 0.62, d: R * 0.34, y, z: -0.2, color: 'stand', strength: 0.75 }));
    } else {
      if (hi)
        P.stone({ drift: [0, 0, 0.3] }, () => {
          const I = disc(1.52, y, n),
            c = [0, y, -0.12];
          for (let i = 0; i < n; i++) {
            const k = (i + 1) % n,
              a = I[i],
              b = I[k],
              m = (p, f) => [p[0] * f, y + (p[1] - y) * f, -0.45];
            P.face([[...b, -0.6], [...a, -0.6], m(a, 0.93), m(b, 0.93)], { edge: 0.7 });
            P.face([m(b, 0.93), m(a, 0.93), c], { ao: [0.85, 0.85, 1] });
          }
        });
      P.face(
        [
          [-1.7, y - 1.7, -0.62],
          [1.7, y - 1.7, -0.62],
          [1.7, y + 1.7, -0.62],
          [-1.7, y + 1.7, -0.62],
        ],
        hi ? { ao: 0.4, glow: 0.35 } : { ao: 1, strength: 0.3 },
      );
      P.panel(
        [
          [h, 41.3, -1.45],
          [-h, 41.3, -1.45],
          [-h, 49.3, -1.45],
          [h, 49.3, -1.45],
        ],
        hi ? [{ m: 0.5, c: 0.7, d: 0.22 }] : [{ m: 0.5, d: 0.2 }],
      );
    }
  });
  if (hi)
    for (const x of (wide ? [-3.1, -2.1, 2.1, 3.1] : [-1, 0, 1]).map((k) => k * 1.66))
      P.stone({ drift: [0, 0.2, 0.8] }, () =>
        P.hexa(
          [
            [x - 0.3, 47.75, 0.42],
            [x + 0.3, 47.75, 0.42],
            [x + 0.3, 47.75, 0.02],
            [x - 0.3, 47.75, 0.02],
          ],
          [
            [x - 0.3, 48.75, 0.95],
            [x + 0.3, 48.75, 0.95],
            [x + 0.3, 48.75, 0.02],
            [x - 0.3, 48.75, 0.02],
          ],
          { b: 0 },
        ),
      );
}
const atticTop = (P, { len = L } = {}) =>
  P.beam(
    [
      [-1.55, 49.5],
      [0.25, 49.5],
      [0.25, 50.0],
      [0.55, 50.15],
      [0.55, 50.6],
      [1.2, 50.85],
      [1.2, 51.4],
      [1.45, 51.7],
      [1.45, TOP],
      [-1.55, TOP],
    ],
    -len / 2 + 0.07,
    len / 2 - 0.07,
    { edges: [0, 0, 1, 0, 1, 0, 1, 0, 0, 0] },
  );
const fin = (P) =>
  P.stone({ drift: [0, 0.3, 0.7] }, () =>
    P.loft(
      rect(1.04, 1.9, 0.26),
      P.detail > 0
        ? [
            [0, 41.25, 0, 0.4],
            [0, 48.9],
            [0.12, 49.35, 1],
          ]
        : [
            [0, 41.25, 0, 0.4],
            [0.08, 49.35],
          ],
      { cap: [false, true] },
    ),
  );

export function build(A) {
  const hi = A.detail > 0;
  // --- the ring: standing bays share one set of stones per storey, drifting bays are cut one by one
  const lift = [
    [0, 0, 0],
    [0, 0.45, 0.2],
    [0, 1, 0.45],
    [0, 1.7, 0.9],
  ]; // the storeys part as w grows
  const adrift = (t, d, fn) => A.stone({ drift: d.map((v, i) => v + lift[t][i]) }, () => A.at({ p: d }, fn)),
    away = (q, way) => [way * gone(q) * 1.6, gone(q), gone(q) * 0.6];
  const loosen = (e) => 0.5 * clamp(e / 2.2); // what lies on top comes loose first
  const colAt = new Set(),
    stand = (t, u) => {
      colAt.add(t + ':' + (u % N));
      colAt.add(t + ':' + ((u + 1) % N));
    };
  let world = 0;
  const word = (() => {
    let w = 'L';
    while (w.length < N) w = w.replace(/./g, (c) => (c === 'L' ? 'LLS' : 'L'));
    return w;
  })();
  for (let u = 0; u < N; u++) {
    const F = unit(u),
      g = isGate(u),
      s = backOf(u),
      way = u <= 42 ? -1 : 1,
      len = F.len;
    A.at(F, () => {
      if (!g) {
        // the world behind the arch: a pane with a lit rim (at low detail a coarser one, a little larger than its opening)
        const color = HUES[world++],
          a = arch(A, 0, { color, len }),
          o = archShape(hi ? 4.3 : 4.45, a.yS - a.sill, { y: a.sill, n: hi ? 12 : 6 }),
          I = inset2(o, 0.36);
        if (!hi) I[0][1] = I[1][1] = a.sill;
        const v = (p) => p.map(([x, y]) => [x, y, -1.1]),
          uv = (p) => p.map(([x, y]) => [x / 4.3, (y - a.sill) / 8.9]);
        A.use('portal', { color, strength: 0.85 }, () => {
          A.face(v(I), { uv: uv(I) });
          for (let k = hi ? 0 : 1; k < o.length; k++) {
            const j = (k + 1) % o.length,
              l = [o[k], o[j], I[j], I[k]];
            A.face(v(l), { edge: [1, 1, 0, 0], uv: uv(l) });
          }
        });
        A.place('eighty.entab.0', (P) => entablature(P, 0));
        stand(0, u);
        if (s < line(TIER[1].y + 6.2))
          A.stone({ drift: [0, 2, 0.6] }, () => A.diamond({ h: 3.4, w: 1, d: 0.7, y: 18.4, z: -1.5, color, strength: 0.8 })); // where Rome had statues
      }
      for (let t = 1; t < 3; t++) {
        const T = TIER[t],
          q = s - line(T.y + 6.2),
          e = s - line(T.ent + 1.4),
          edge = q > -1 || e > 0;
        if (q > 6.5 || (g && GATES[u].top !== t)) continue;
        const beams = (o) => A.at({ p: [0, loosen(e), 0] }, () => entablature(A, t, { len, loose: true, ...o }));
        if (q > 0 && !g)
          adrift(t, away(q, way), () => {
            // past the line: a whole bay, and when there is room a column on either side of it
            arch(A, t, { loose: true });
            for (const x of q > 4 ? [-1, 1] : [way])
              A.at({ p: [(x * L) / 2, T.col, 0.16 * T.D], s: T.D }, () => engaged(A, T.order, { full: 'flat', ped: T.ped / T.D }));
            beams({ len: q > 4 ? L + 1.1 : L });
          });
        else {
          if (!g) {
            stand(t, u);
            A.place('eighty.arch.' + t + (edge ? 'x' : ''), (P) =>
              P.stone({ drift: lift[t] }, () => arch(P, t, { open: t === 2, loose: edge, rail: true })),
            );
          }
          if (e > 0) adrift(t, [0, 0, 0], beams);
          else if (g) A.stone({ drift: lift[t] }, () => entablature(A, t, { len }));
          else A.place('eighty.entab.' + t, (P) => P.stone({ drift: lift[t] }, () => entablature(P, t)));
        }
      }
      const q = s - line(45),
        e = s - line(51),
        eye = word[u] === 'S';
      if (q > 0) {
        if (q < 6.5)
          adrift(3, away(q, way), () => {
            attic(A, eye);
            A.at({ p: [(way * L) / 2, 0, -0.6] }, () => fin(A));
            A.at({ p: [0, loosen(e), 0] }, () => atticTop(A));
          });
        return;
      }
      if (g) A.stone({ drift: lift[3] }, () => attic(A, true, { len }));
      else A.place('eighty.attic.' + (eye ? 'eye' : 'disc'), (P) => P.stone({ drift: lift[3] }, () => attic(P, eye)));
      stand(3, u);
      if (e > 0) adrift(3, [0, loosen(e), 0], () => atticTop(A));
      else if (g) A.stone({ drift: [0, 1.9, 1] }, () => atticTop(A, { len }));
      else A.place('eighty.attic.top', (P) => P.stone({ drift: [0, 1.9, 1] }, () => atticTop(P)));
    });
  }
  // --- the rest of the rim: it is not here, but at w < 0 it comes in, the bays nearest to the break first, and the ring closes
  const absent = (t, p) => (P) =>
    P.stone({ span: [-9, -0.24 - 0.2 * p], drift: lift[t] }, () => {
      const T = TIER[t],
        h = L / 2 - 0.03,
        r = 2.15,
        m = hi ? 6 : 4;
      if (t === 3) {
        P.hexa(
          [
            [-h, A0 + 0.1, 0],
            [h, A0 + 0.1, 0],
            [h, A0 + 0.1, -1.45],
            [-h, A0 + 0.1, -1.45],
          ],
          [
            [-h, 50.6, 0],
            [h, 50.6, 0],
            [h, 50.6, -1.45],
            [-h, 50.6, -1.45],
          ],
          { b: 0, panel: hi ? { front: { m: 0.9, c: 0.7, d: 0.3 } } : {} },
        );
        P.beam(
          [
            [-1.55, 50.6],
            [0.5, 50.6],
            [1.45, 51.6],
            [1.45, TOP],
            [-1.55, TOP],
          ],
          -h,
          h,
          {},
        );
        return;
      }
      const yS = T.ent - 0.9 - r,
        o = [
          [h, T.y + 0.05],
          [h, T.ent],
          [-h, T.ent],
          [-h, T.y + 0.05],
          [-r, T.y + 0.05],
        ];
      for (let i = m; i >= 0; i--) o.push([cos((PI * i) / m) * r, yS + sin((PI * i) / m) * r]);
      o.push([r, T.y + 0.05]);
      for (const [z, l] of [
        [0, o],
        [-2.2, o.slice().reverse()],
      ])
        P.cap(
          l.map(([x, y]) => [x, y, z]),
          z ? l.map(([x, y]) => [-x, y]) : l,
        );
      for (let i = 4; i < o.length; i++) {
        const a = o[i],
          b = o[(i + 1) % o.length];
        if (i < o.length - 1)
          put(
            P,
            [
              [...a, 0],
              [...b, 0],
              [...b, -2.2],
              [...a, -2.2],
            ],
            [-(a[0] + b[0]), yS - (a[1] + b[1]) / 2 - 1, 0],
            { ao: 0.8 },
          );
      }
      P.beam(
        [
          [-2.2, T.ent + 0.05],
          [0.7 * T.D, T.ent + 0.05],
          [0.7 * T.D, T.ent + 0.7 * T.D],
          [0.42 * T.D, T.ent + 0.75 * T.D],
          [0.42 * T.D, T.ent + 1.4 * T.D],
          [1.2 * T.D, T.ent + 1.7 * T.D],
          [1.2 * T.D, T.top],
          [-2.2, T.top],
        ],
        -h,
        h,
        { caps: false },
      );
      for (const x of [-1, 1])
        P.at({ p: [(x * L) / 2, T.col, 0.12] }, () => {
          const w = 0.46 * T.D,
            y = T.ent - T.col;
          for (const [a, b] of [
            [
              [-w, 0],
              [-w * 0.6, w],
            ],
            [
              [-w * 0.6, w],
              [w * 0.6, w],
            ],
            [
              [w * 0.6, w],
              [w, 0],
            ],
          ])
            if (x * (a[0] + b[0]) <= 0)
              P.face(
                [
                  [a[0], 0, a[1]],
                  [b[0], 0, b[1]],
                  [b[0], y, b[1]],
                  [a[0], y, a[1]],
                ],
                { ao: [1, 1, 0.7, 0.7] },
              );
        });
    });
  for (let u = 1; u < N; u++) {
    if (isGate(u)) continue;
    const s = backOf(u);
    for (const [t, y] of [
      [1, TIER[1].y + 6.2],
      [2, TIER[2].y + 6.2],
      [3, 45],
    ]) {
      const q = s - line(y) - 6.5;
      if (q > 0) {
        const p = min(3, floor(q / 5));
        A.at(unit(u), () => A.place('eighty.absent.' + t + p, absent(t, p)));
      }
    }
  }
  for (const c of colAt) {
    const [t, k] = c.split(':').map(Number),
      T = TIER[t];
    if (t === 3) A.at(corner(k), () => A.place('eighty.fin', (P) => P.stone({ drift: lift[3] }, () => fin(P)), { p: [0, 0, -0.6] }));
    else if (k % 21 > 1)
      A.at(corner(k), () =>
        A.place('eighty.col.' + t, (P) => P.stone({ drift: lift[t] }, () => P.at({ s: T.D }, () => engaged(P, T.order, { ped: T.ped / T.D }))), {
          p: [0, T.col, 0.16 * T.D],
        }),
      );
  }
  // --- what the storeys stand in front of: a gallery with a lit floor, and over it a loggia open on both sides
  const h0 = PASS + 0.55,
    arcs = [
      [17, cut(21, -1, h0)],
      [cut(21, 1, h0), cut(42, -1, h0)],
      [cut(42, 1, h0), cut(63, -1, h0)],
      [cut(63, 1, h0), 68],
    ],
    sides = [
      [22, 42],
      [43, 63],
    ];
  arcs.forEach(([k0, k1], i) => {
    const seg = i % 3 ? 20 : 4,
      low = i % 3 === 0,
      from = (d) => (low && i === 0 ? k0 + d : k0),
      to = (d) => (low && i ? k1 - d : k1);
    A.stone({ drift: lift[1] }, () => {
      A.style({ block: 18 }, () => {
        for (const [y0, y1, d, g0, g1] of low
          ? [
              [13.5, 17.3, -0.75, 0.75, 0.2],
              [17.3, 22.6, 0.1, 0.2, 0],
              [22.6, 26, 0.95, 0, 0],
            ]
          : [
              [13.5, 17, 0, 0.75, 0.2],
              [17, 26, 0, 0.2, 0],
            ])
          sweep(
            A,
            [
              [-7.4, y0],
              [-6.4, y0],
              [-6.4, y1],
              [-7.4, y1],
            ],
            from(d),
            to(d),
            { seg, attr: [{ skip: true }, { ao: y0 < 15 ? 0.6 : [0.6, 0.4], glow: [g0, g1] }, low ? { edge: 0.3 } : { skip: true }, { ao: 0.9 }] },
          );
      });
      sweep(
        A,
        [
          [-6.4, 13.2],
          [-0.2, 13.2],
          [-0.2, 13.45],
          [-6.4, 13.45],
        ],
        k0,
        k1,
        { seg, attr: [{ skip: true }, { skip: true }, { ao: 0.6, glow: 0.4 }, { skip: true }] },
      );
    });
    A.stone({ drift: lift[low ? 1 : 2] }, () =>
      sweep(
        A,
        [
          [low ? -7.8 : -9.85, 26.15],
          [-0.3, 26.15],
          [-0.3, 26.9],
          [low ? -7.8 : -9.85, 26.9],
        ],
        from(1.2),
        to(1.2),
        { seg, attr: [{ ao: 0.5, glow: 0.12 }, { skip: true }, {}, { edge: 0.4 }] },
      ),
    );
    if (low) return;
    A.stone({ drift: [0, 1.35, 0.6] }, () => {
      // inner colonnade and coffered roof of the loggia
      sweep(
        A,
        [
          [-9.25, 36.95],
          [-8.15, 36.95],
          [-8.15, 38],
          [-9.25, 38],
        ],
        k0,
        k1,
        { seg, attr: [{ ao: 0.8 }, { ao: 0.7 }, { skip: true }, {}] },
      );
      A.style({ fret: 1.7, glow: 0.12 }, () =>
        sweep(
          A,
          [
            [-9.2, 38.15],
            [-0.7, 38.15],
            [-0.7, 38.2],
            [-9.2, 38.2],
          ],
          k0,
          k1,
          { seg, attr: [{ ao: 0.6 }, { skip: true }, { skip: true }, { skip: true }], caps: [0, 0] },
        ),
      );
      sweep(
        A,
        [
          [-9.2, 38.15],
          [-0.7, 38.15],
          [-0.7, 39.6],
          [-9.9, 39.6],
          [-9.9, 38.8],
        ],
        k0,
        k1,
        { seg, attr: [{ skip: true }, { skip: true }, { fret: 2.1, glow: 0.05 }, { edge: 0.3 }, { edge: 0.6 }] },
      );
    });
    A.stone({ drift: lift[2] }, () =>
      A.use('light', { strength: 0.28 }, () => {
        for (let j = 0; j < 10; j++)
          sweep(
            A,
            [
              [-9.75, 26.95],
              [-9.7, 26.95],
              [-9.7, 27.9],
              [-9.75, 27.9],
            ],
            j ? sides[i - 1][0] + 2 * j + 0.15 : k0,
            j < 9 ? sides[i - 1][0] + 2 * j + 1.85 : k1,
            { seg: 2, attr: [{ skip: true }, { edge: [0.2, 0.9] }, { edge: 1 }, { edge: [0.9, 0.2] }], caps: [0, 0] },
          );
      }),
    ); // open where a stair comes up
  });
  for (const [a, b] of sides)
    for (let k = a + 1; k < b; k++) {
      const p = pt(k, -8.7, 26.9);
      A.at({ p, ry: corner(k).ry }, () =>
        A.place('eighty.col.in', (P) =>
          P.stone({ drift: lift[2] }, () => {
            const top = [false, true],
              none = [false, false];
            P.loft(
              rect(1.3, 1.3, 0.22),
              hi
                ? [
                    [0, 0],
                    [0, 0.88],
                    [0.05, 0.94, 1],
                  ]
                : [
                    [0, 0],
                    [0.03, 0.94],
                  ],
              { cap: top },
            );
            P.use('glow', { strength: 0.8 }, () =>
              P.loft(
                ngon(5, 0.3),
                [
                  [0, 0.9],
                  [0, 8.7],
                ],
                { cap: none },
              ),
            );
            for (const [y0, y1, r0, r1, u] of hi
              ? [
                  [1.15, 4.6, 0.5, 0.485, 0.2],
                  [4.75, 8.4, 0.483, 0.43, 0.5],
                ]
              : [[1.15, 8.4, 0.5, 0.43, 0.3]])
              P.stone({ drift: [0, u, 0] }, () =>
                P.loft(
                  ngon(8, 1),
                  [
                    [r0, y0, 0, 0.7],
                    [r1, y1, 0, 0.5],
                  ],
                  { scale: true, cap: hi ? [y0 > 2, y0 < 2] : none, capGlow: [0.8, 0.8] },
                ),
              );
            P.stone({ drift: [0, 0.8, 0] }, () =>
              P.loft(
                rect(0.92, 0.92, 0.27),
                hi
                  ? [
                      [0, 8.65, 0, 0.8],
                      [-0.36, 9.6, 1],
                      [-0.36, 9.9],
                    ]
                  : [
                      [0, 8.65, 0, 0.8],
                      [-0.36, 9.9],
                    ],
                { cap: [true, false] },
              ),
            );
          }),
        ),
      );
    }

  // --- the cavea: three banks of real steps on the lines of the ring, cut into wedges
  const bank = (k0, k1, { d, y, rows, run = 0.9, rise, tail = [], thick = 1.6, lip = thick, lead = 0, seg, up = 0, open = [0, 0], tread = {} }) => {
    const top = [],
      at = [],
      flat = [],
      o0 = -d - lead;
    let o = -d,
      h = y; // rows of risers and treads, then the walkway behind them
    if (lead) {
      top.push([o0, y]);
      at.push({});
      flat.push([o0, o, y]);
    }
    for (let i = 0; i < rows; i++) {
      top.push([o, h], [o, h + rise]);
      at.push({ ao: [0.72, 1], strength: 0.3 }, { ao: [1, 0.72], edge: [0.5, 0], ...(i % 2 ? tread : {}) });
      h += rise;
      flat.push([o, o + run, h]);
      o += run;
    }
    top.push([o, h]);
    for (const [x, yy] of tail) {
      if (yy > h + 0.1) {
        top.push([o, yy]);
        at.push({});
        h = yy;
      }
      if (x - o > 0.01) {
        top.push([x, h]);
        at.push({});
        flat.push([o, x, h]);
        o = x;
      }
    }
    const under = (x) => {
        const k = (x - o0) / (o - o0);
        return lerp(y - lip, h - thick, k);
      },
      e = 1e-3;
    A.stone({ drift: [0, up, 0] }, () => {
      sweep(A, [...top, [o, under(o)], [o0, under(o0)]], k0, k1, { seg, attr: [...at, { ao: 0.6 }, { ao: 0.4 }, { ao: 0.6 }], caps: [0, 0] });
      for (const [K, s] of [
        [k0, -1],
        [k1, 1],
      ]) {
        if (!open[s > 0 ? 1 : 0]) continue;
        const f = typeof K === 'function' ? K : () => K,
          a = pt(f(o), o, 0),
          b = pt(f(o) + s * e, o, 0),
          n = [b[0] - a[0], 0, b[2] - a[2]];
        for (const [p, q, t] of flat) put(A, [pt(f(p), p, under(p)), pt(f(q), q, under(q)), pt(f(q), q, t), pt(f(p), p, t)], n, { ao: 0.75 });
      }
    });
    if (typeof k0 === 'number')
      A.use('glow', { strength: 0.3 }, () =>
        put(
          A,
          [
            [-0.03, -d],
            [0.03, -d],
            [0.03, o],
            [-0.03, o],
          ].map(([k, x]) => pt(k0 - 0.014 + k, x, lerp(y, h, (x + d) / (o + d)) - 0.5)),
          [0, 1, 0],
        ),
      );
  };
  const h = PASS + 0.65,
    g = 0.014,
    fine = hi ? 2 : 1,
    B1 = { d: 50.6, y: 3.5, lead: 2.06, rows: 11, rise: 0.42, tail: [[-37.35, 8.12]] },
    B2 = { d: 36.4, y: 11.2, lip: 0, rows: 14, rise: 0.443, tail: [[-20.75, 17.4]], up: 0.5 },
    B3 = { d: 19.8, y: 20.5, lip: 0, rows: 11, rise: 0.54, up: 1.2 },
    LOW = { d: 37.2, y: 8.2, rows: 8, run: 3.65, rise: 0.59 };
  for (let q = 0; q < 4; q++) {
    const a = q * 21 + 1;
    for (let i = 0; i < 5; i++)
      bank(i ? a + i * 4 + g : cut(q * 21, 1, h), i < 4 ? a + i * 4 + 4 - g : cut(q * 21 + 21, -1, h), { ...B1, seg: 2 * fine });
  }
  for (const [a, b] of [
    [22, 42],
    [43, 63],
  ])
    for (let i = 0; i < 10; i++)
      for (const B of [B2, B3]) bank(i ? a + i * 2 + g : cut(a - 1, 1, h), i < 9 ? a + i * 2 + 2 - g : cut(b, -1, h), { ...B, seg: fine });
  for (const a of [17, 64])
    for (let i = 0; i < 2; i++)
      bank(a === 64 && !i ? cut(63, 1, h) : a + i * 2 + g, a === 17 && i ? cut(21, -1, h) : a + i * 2 + 2 - g, {
        ...B2,
        tail: [[-7.5, 17.4]],
        seg: fine,
      });
  // toward the Forum the upper banks lie down: broad steps to lie on at the height of the arcade, open to the bowl. The axis of
  // every world runs on over the roof of its arch as a line in its own colour, down to the seats
  for (const a of [68, 85])
    for (let i = 0; i < 4; i++)
      bank(a === 85 && !i ? cut(84, 1, h) : a + i * 4 + g / 2, a === 68 && i === 3 ? cut(84, -1, h) : a + i * 4 + 4 - g / 2, {
        ...LOW,
        tail: [
          [-8, 13.45],
          [-0.45, 13.45],
        ],
        seg: 4,
        tread: { fret: 1.5 },
      });
  for (let k = 1; k < 17; k++)
    for (const u of [k, 84 - k])
      A.use('glow', { color: HUES[u - 1 - floor(u / 21)], strength: 0.42 }, () => {
        for (let i = 0; i < 9; i++) {
          const o = -37.2 + i * 3.65,
            y = 8.2 + min(i + 1, 8) * 0.59 + (i > 7 ? 0.55 : 0.02),
            e = i > 7 ? 7.4 : 3.65;
          put(
            A,
            [
              [-1, o + 0.12],
              [1, o + 0.12],
              [1, o + e - 0.4],
              [-1, o + e - 0.4],
            ].map(([s, x]) => pt(u + 0.5 + s * 0.016, x, y)),
            [0, 1, 0],
          );
        }
      });
  // where the high part ends, a wall shows its section: the rake of the seats, with slabs adrift before it
  for (const [k, s] of [
    [17, -1],
    [68, 1],
  ])
    A.at(corner(k), () =>
      A.at({ p: [s * 0.45, 0, 0], ry: (s * PI) / 2 }, () => {
        const f = (l) => ccw(l.map(([d, y]) => [d * s, y]));
        A.style({ block: 15 }, () =>
          A.stone({}, () =>
            A.extrude(
              f([
                [37.7, 7.9],
                [37.7, 12.7],
                [36.2, 12.7],
                [23.8, 18.6],
                [7.6, 18.6],
                [7.6, 12.9],
              ]),
              { depth: 0.7, z0: -0.35, b: 0.08 },
            ),
          ),
        );
        for (const [a, b, c, d, i] of [
          [36.6, 11.9, 30.2, 14.7, 0],
          [29.8, 14.9, 23.4, 17.7, 1],
          [23, 17.7, 15.6, 17.7, 2],
          [15.2, 17.7, 8.2, 17.7, 3],
        ]) {
          const low = (x) => lerp(13.3, 8.6, (x - 8) / 29) + 0.7;
          A.style({ fret: 1.3, glow: 0.12 }, () =>
            A.stone({ drift: [0, 0, 0.5 + 0.2 * i] }, () =>
              stone(
                A,
                f([
                  [a, low(a)],
                  [a, b],
                  [c, d],
                  [c, low(c)],
                ]),
                0.5,
                0.85,
                { b: 0.1, sides: 0.7 },
              ),
            ),
          );
        }
      }),
    );

  // --- the walls between: podium, and two walls with lit doors; hovering slabs on all of them
  const inward = (k, d, y = 0) => {
    const p = pt(k, -d, y),
      a = pt(k - 0.2, -d, y),
      b = pt(k + 0.2, -d, y);
    return { p, ry: atan2(b[2] - a[2], -(b[0] - a[0])), w: hypot(pt(k + 1, -d, 0)[0] - pt(k, -d, 0)[0], pt(k + 1, -d, 0)[2] - pt(k, -d, 0)[2]) };
  };
  const wall = (k0, k1, d, w, y0, y1, up, seg) => {
    A.style({ block: 11 }, () =>
      A.stone({ drift: [0, up, 0] }, () =>
        sweep(
          A,
          [
            [-d, y0],
            [-d + w, y0],
            [-d + w, y1],
            [-d, y1],
          ],
          k0,
          k1,
          { seg, attr: [{ skip: true }, { ao: 0.7 }, { skip: true }, { strength: 0.35, glow: [0.6, 0] }] },
        ),
      ),
    );
    A.stone({ drift: [0, up * 1.3, 0] }, () =>
      sweep(
        A,
        [
          [-d - 0.14, y1 + 0.08],
          [-d + w + 0.1, y1 + 0.08],
          [-d + w + 0.1, y1 + 0.34],
          [-d + w, y1 + 0.42],
          [-d, y1 + 0.42],
          [-d - 0.14, y1 + 0.34],
        ],
        k0,
        k1,
        { seg, attr: [{}, {}, { edge: 1 }, {}, { edge: 1 }, {}] },
      ),
    );
  };
  const slab = (P) =>
    P.stone({ drift: [0, 0, 0.35] }, () =>
      P.at({ p: [0, 0, 0.1] }, () => {
        const q = [
            [-0.5, 0.12],
            [-0.38, 0],
            [0.38, 0],
            [0.5, 0.12],
            [0.5, 0.88],
            [0.38, 1],
            [-0.38, 1],
            [-0.5, 0.88],
          ],
          n = q.length,
          f = inset2(q, 0.1),
          at = (l, z) => l.map(([x, y]) => [x, y, z]);
        if (!hi) return stone(P, q, 0, 0.2, { b: 0, sides: 0.6 });
        for (let i = 0; i < n; i++) {
          const k = (i + 1) % n,
            a = at(q, 0.2),
            b = at(f, 0.2),
            c = at(f, 0.05),
            d = at(q, 0);
          P.face([a[i], a[k], b[k], b[i]], {});
          P.face([b[i], b[k], c[k], c[i]], { edge: 0.7 });
          P.face([d[i], d[k], a[k], a[i]], { glow: 0.6 });
        }
        P.face(at(f, 0.05), { ao: 0.85, strength: 0.7 });
      }),
    );
  const slabs = (k0, k1, step, d, y, tall, skip = () => false) => {
    for (let k = k0 + step / 2; k < k1; k += step) {
      if (skip(k)) continue;
      const f = inward(k, d);
      A.at({ p: [f.p[0], y, f.p[2]], ry: f.ry }, () => A.place('eighty.slab', slab, { s: [f.w * step - 0.5, tall, 1] }));
    }
  };
  for (let q = 0; q < 4; q++) {
    wall(cut(q * 21, 1, h0), cut(q * 21 + 21, -1, h0), 53.5, 0.8, 0.5, 3.9, 0, 10);
    slabs(q * 21 + 4, q * 21 + 18, 2, 53.5, 0.95, 2.5);
  }
  // vomitoria: the way in from the portals, a lamp behind every door
  const door = (P) => {
    P.mirror(() =>
      P.stone({ drift: [0.1, 0.05, 0.1] }, () =>
        P.loft(
          rect(0.62, 1.1, hi ? 0.16 : 0).map(([x, z]) => [x + 1.42, z + 0.1]),
          hi
            ? [
                [0, 0.08, 0, 0.4],
                [0, 3],
                [0.06, 3.1, 1],
              ]
            : [
                [0, 0.08],
                [0, 3.1],
              ],
          { cap: [false, true] },
        ),
      ),
    );
    P.stone({ drift: [0, 0.25, 0.1] }, () =>
      P.extrude(
        [
          [-1.95, 3.22],
          [1.95, 3.22],
          [1.95, 3.6],
          [1.2, 4.15],
          [-1.2, 4.15],
          [-1.95, 3.6],
        ],
        { depth: 1.3, z0: -0.5, b: hi ? 0.07 : 0 },
      ),
    );
    P.stone({ drift: [0, 0.4, 0.1] }, () => P.diamond({ h: 0.5, w: 0.34, d: 0.2, y: 3.68, z: 0.84, color: 'watch', strength: 0.9 }));
    const a = -1.12,
      b = 1.12,
      z = -2,
      y = 3.12;
    P.use('glow', { color: 'watch', strength: 0.3 }, () => {
      P.face([
        [a, 0, z],
        [b, 0, z],
        [b, y, z],
        [a, y, z],
      ]);
      put(
        P,
        [
          [a, y, z],
          [b, y, z],
          [b, y, -0.3],
          [a, y, -0.3],
        ],
        [0, -1, 0],
      );
    });
    P.style({ color: 'watch' }, () => {
      put(
        P,
        [
          [a, 3.2, -0.45],
          [b, 3.2, -0.45],
          [b, 3.2, 0.74],
          [a, 3.2, 0.74],
        ],
        [0, -1, 0],
        { glow: [1, 1, 0.7, 0.7] },
      );
      put(
        P,
        [
          [a, 0, 0.2],
          [a, 0, z],
          [a, y, z],
          [a, y, 0.2],
        ],
        [1, 0, 0],
        { glow: [0.2, 1, 1, 0.3] },
      );
      put(
        P,
        [
          [b, 0, 0.2],
          [b, 0, z],
          [b, y, z],
          [b, y, 0.2],
        ],
        [-1, 0, 0],
        { glow: [0.2, 1, 1, 0.3] },
      );
      put(
        P,
        [
          [a, 0.05, 0.6],
          [b, 0.05, 0.6],
          [b, 0.05, z],
          [a, 0.05, z],
        ],
        [0, 1, 0],
        { glow: [0.3, 0.3, 1, 1] },
      );
    });
  };
  const balteus = (list, d, w, y0, y1, up) => {
    for (const [k0, k1, doors] of list) {
      const e = (d2) => 1.3 / inward(d2, d).w;
      let from = k0;
      const num = (k, o) => (typeof k === 'function' ? k(o) : k);
      for (const m of [...doors, null]) {
        const to = m === null ? k1 : m - e(m);
        wall(from, to, d, w, y0, y1, up, max(1, round((num(to, -d) - num(from, -d)) / (hi ? 1 : 2))));
        if (m !== null) {
          const f = inward(m, d, y0 - 0.2);
          A.at({ p: f.p, ry: f.ry }, () => A.place('eighty.door', door));
          from = m + e(m);
        }
      }
      slabs(Math.ceil(num(k0, -d)), floor(num(k1, -d)), 1, d, y0 + 0.35, y1 - y0 - 0.7, (k) => doors.some((m) => abs(m - k) < 1.1));
    }
  };
  balteus(
    [
      [17, cut(21, -1, h0), [19]],
      [cut(21, 1, h0), cut(42, -1, h0), [25, 29, 33, 37]],
      [cut(42, 1, h0), cut(63, -1, h0), [48, 52, 56, 60]],
      [cut(63, 1, h0), 68, [66]],
    ],
    37.2,
    0.7,
    8.3,
    11.9,
    0.5,
  );
  balteus(
    [
      [cut(21, 1, h0), cut(42, -1, h0), [27, 31, 35]],
      [cut(42, 1, h0), cut(63, -1, h0), [50, 54, 58]],
    ],
    20.6,
    0.7,
    17.6,
    21.3,
    1.2,
  );

  // --- the axes stay empty: four straight cuts from the gates to the arena, crossed only by bridges of light
  const rakeLow = [
      [53.6, 0.35],
      [53.6, 4.5],
      [50.4, 4.6],
      [40.95, 9.08],
      [40.6, 9.08],
      [40.6, 8.06],
      [37.4, 8.06],
    ],
    rakeFront = [
      [37.4, 9.2],
      [8, 14.4],
      [2.4, 14.4],
    ];
  const rise = [
      [37.4, 12.5],
      [36.2, 12.5],
      [24.05, 18.3],
      [23.75, 18.3],
      [23.75, 17.34],
    ],
    rakeMid = [...rise, [20.85, 17.34], [20.85, 18.4], [2.4, 18.4]],
    up3 = [...rise, [20.7, 17.34], [20.7, 21.8], [19.6, 21.8]],
    rakeHigh = [...up3, [9.9, 27.9], [2.4, 27.9]],
    rakeBack = [...up3, [10.1, 27.8], [9.75, 27.8], [9.75, 26.84], [2.4, 26.84]]; // a walkway passes wherever a bridge meets the wall
  const cheek = (u, side, top, up) =>
    A.at(unit(u), () =>
      A.at({ p: [side * (PASS + 0.15), 0, 0], ry: PI / 2 }, () =>
        A.style({ block: 15 }, () => A.stone({ drift: [0, up, 0] }, () => A.extrude([...rakeLow, ...top, [2.4, 0.35]], { depth: 0.66, b: 0.07 }))),
      ),
    );
  // on the walls of the passages, plates that rise with the seats behind them: one hears the bowl before one sees it
  if (hi)
    for (const u of [0, 21, 42, 63])
      for (const s of [-1, 1])
        A.at(unit(u), () =>
          A.at({ p: [s * (PASS + 0.02), 0, 0], ry: (-s * PI) / 2 }, () =>
            [
              [8, 13.6, 5.4],
              [14.2, 21.4, 4.6],
              [22, 30.8, 3.9],
              [31.4, 36.8, 3.3],
              [41.4, 45.4, 2.9],
            ].forEach(([d0, d1, tall], i) => {
              const c = 0.6,
                y = 1.25,
                a = s > 0 ? -d1 : d0,
                b = s > 0 ? -d0 : d1;
              A.style({ fret: 1.05, glow: 0.07 }, () =>
                A.stone({ drift: [0, 0.1 + 0.08 * i, 0.03] }, () =>
                  stone(
                    A,
                    [
                      [a + c, y],
                      [b - c, y],
                      [b, y + c],
                      [b, y + tall - c],
                      [b - c, y + tall],
                      [a + c, y + tall],
                      [a, y + tall - c],
                      [a, y + c],
                    ],
                    0.14,
                    0.4,
                    { b: 0.09, sides: 0.75 },
                  ),
                ),
              );
            }),
          ),
        );
  for (const [u, l, r] of [
    [0, rakeFront, rakeFront],
    [21, rakeMid, rakeHigh],
    [42, rakeBack, rakeBack],
    [63, rakeHigh, rakeMid],
  ]) {
    cheek(u, -1, l, 0);
    cheek(u, 1, r, 0);
  }
  const gate = (u) => {
    // two pylons with an arch between them, and over it half a gable on either side of the gap
    const { spring, tall, top } = GATES[u],
      split = u === 0,
      r = 3,
      q = 0.85,
      X = PASS + 1.68,
      plate = [{ m: 0.32, c: 0.5, d: 0.26, fret: 0.95, lit: 0.1 }];
    A.at(unit(u), () => {
      A.mirror(() => {
        monolith(A, { x: X, z: 0.85, w: 3.4, d: 6.3, y0: -0.1, y1: 2.5, c: 0.6 });
        let y = 2.78,
          w = 3.1,
          d = 5.9;
        tall.forEach((y1, i) => {
          A.stone({ drift: [0.14 * i, 0.3 + 0.5 * i, 0.15 * i] }, () => {
            monolith(A, {
              x: X,
              z: 0.8,
              w,
              d,
              y0: y,
              y1,
              c: 0.5,
              foot: 0.8,
              relief: hi ? { 0: plate, 6: plate, ...(i || split ? { 2: plate } : {}) } : { 0: plate },
            });
            const zf = 0.8 + d / 2 - 0.2 - (y1 - y) * 0.011;
            A.stone({ drift: [0, 0, 0.3] }, () =>
              A.at({ p: [X, 0, zf], rx: -0.022 }, () =>
                A.use('glow', { strength: 0.8 }, () =>
                  A.face(
                    [
                      [-0.09, lerp(y, y1, 0.26), 0],
                      [0.09, lerp(y, y1, 0.26), 0],
                      [0.09, lerp(y, y1, 0.74), 0],
                      [-0.09, lerp(y, y1, 0.74), 0],
                    ].map(([a, b, c]) => [a, b, c]),
                  ),
                ),
              ),
            );
          });
          y = y1 + 0.3;
          w -= 0.2;
          d -= 0.4;
        });
        if (u !== 42) {
          // the raking stones: a gable whose crown has been left out
          const a = PASS + 0.08,
            b = a + w,
            z0 = -1.8,
            dd = 5,
            i = tall.length,
            L = (x) => y + 1 + (b - x);
          A.stone({ drift: [0.3, 0.6 * i, 0.3] }, () =>
            A.extrude(
              [
                [a, y],
                [b, y],
                [b, y + 0.55],
                [a, L(a) - 0.45],
              ],
              { depth: dd, z0, b: 0.14 },
            ),
          );
          A.stone({ drift: [0.6, 0.9 * i + 0.4, 0.3] }, () =>
            A.extrude(
              [
                [a - 1.15, L(a - 1.15)],
                [b + 0.12, L(b + 0.12)],
                [b + 0.12, L(b + 0.12) + 1.3],
                [a - 1.15, L(a - 1.15) + 1.3],
              ],
              { depth: dd + 0.6, z0: z0 - 0.3, b: 0.14 },
            ),
          );
          A.stone({ drift: [0.9, 0.9 * i + 0.8, 0.3] }, () =>
            A.extrude(
              [
                [a - 0.5, L(a - 0.5) + 1.55],
                [b - 0.5, L(b - 0.5) + 1.55],
                [b - 0.5, L(b - 0.5) + 2.05],
                [a - 0.5, L(a - 0.5) + 2.05],
              ],
              { depth: dd - 1, z0: z0 + 0.5, b: 0.09 },
            ),
          );
        }
        A.stone({ drift: [0, 0.3, 0] }, () =>
          A.hexa(
            [
              [PASS - 0.1, spring - 2, 2.6],
              [PASS + 0.3, spring - 2, 2.6],
              [PASS + 0.3, spring - 2, -2],
              [PASS - 0.1, spring - 2, -2],
            ],
            [
              [r - 0.06, spring - 0.1, 2.9],
              [PASS + 0.3, spring - 0.1, 2.9],
              [PASS + 0.3, spring - 0.1, -2.1],
              [r - 0.06, spring - 0.1, -2.1],
            ],
            { b: hi ? 0.1 : 0 },
          ),
        );
      });
      A.stone({ drift: [0, 0.6, 0] }, () =>
        voussoirs(A, {
          r,
          y: spring,
          q,
          n: hi ? 11 : 9,
          z0: -2,
          z1: 2.8,
          back: true,
          glow: 0.5,
          key: 'crystal',
          color: 'stand',
          strength: 0.45,
          drift: 0.3,
          keep: split ? (i) => i < 3 || i > (hi ? 7 : 5) : null,
        }),
      );
      if (u !== 42) {
        const y = tall[tall.length - 1] + 4.4;
        A.stone({ drift: [0, 1.4, 0] }, () => A.diamond({ h: 5, w: 2.5, d: 1.7, y, z: 0.7, color: split ? 'cross' : 'stand', strength: 0.85 }));
      }
      if (!split) {
        const R = r + q + 0.07,
          w = PASS - 0.02,
          t1 = TIER[top].ent - 0.08,
          a0 = Math.acos(min(1, w / R)),
          o = [
            [w, t1],
            [-w, t1],
          ];
        for (let i = 10; i >= 0; i--) {
          const a = lerp(a0, PI - a0, i / 10);
          o.push([cos(a) * R, spring + sin(a) * R]);
        }
        if (t1 - spring - R > 0.15) A.stone({ drift: [0, 0.9, 0] }, () => A.extrude(o, { depth: 3.6, z0: -1.9, b: 0.06 }));
      }
      A.style({ fret: 1.6 }, () =>
        A.stone({}, () =>
          A.hexa(
            [
              [-3.3, -0.1, 6.4],
              [3.3, -0.1, 6.4],
              [3.3, -0.1, 2.35],
              [-3.3, -0.1, 2.35],
            ],
            [
              [-3.3, 0.06, 6.4],
              [3.3, 0.06, 6.4],
              [3.3, 0.5, 2.4],
              [-3.3, 0.5, 2.4],
            ],
            { b: 0.04 },
          ),
        ),
      );
    });
  };
  for (const u of [0, 21, 42, 63]) gate(u);
  const both = (p, o) => {
    A.face(p, o);
    A.face(p.slice().reverse(), Array.isArray(o.edge) ? { edge: o.edge.slice().reverse() } : o);
  };
  const rail = (a, b) => {
    const q = (lo, hi) =>
      [
        [a, lo],
        [b, lo],
        [b, hi],
        [a, hi],
      ].map(([p, h]) => [p[0], p[1] + h, p[2]]);
    A.use('light', { strength: 0.14 }, () => both(q(0.08, 0.9), { edge: 0 }));
    A.use('light', { strength: 0.5 }, () => both(q(0.93, 1), { edge: 1 }));
  }; // a pane one hardly sees, and a line of light to put a hand on
  const bridge = (u, y, d0, d1, up = 0) =>
    A.at(unit(u), () =>
      A.stone({ drift: [0, up, 0] }, () => {
        const x = PASS - 0.12,
          o = up ? x : 1.3;
        A.lightSlab(
          [
            [-x, -d0],
            [x, -d0],
            [x, -d1],
            [-x, -d1],
          ],
          y - 0.2,
          y,
          { strength: 0.75, border: 0.3 },
        );
        rail([-x, y, -d1 + 0.05], [x, y, -d1 + 0.05]);
        rail([-o, y, -d0 - 0.05], [o, y, -d0 - 0.05]);
      }),
    );
  for (const u of [0, 21, 42, 63]) {
    bridge(u, 8.1, 37.6, 40.5);
    if (u) bridge(u, 17.4, 20.9, 23.7, 0.5);
  }
  bridge(42, 26.9, 2.6, 9.7, 2.2);
  // the way up: along either wall of a passage a stair of light climbs inward, and the bowl opens as one comes out on the bridge
  for (const u of [0, 21, 42, 63])
    A.at(unit(u), () =>
      A.mirror(() => {
        const n = 44,
          d0 = 24.9,
          going = 12.7 / n,
          up = 7.55 / n,
          a = 1.4,
          b = 2.9;
        A.use('light', { strength: hi ? 0.42 : 0.2 }, () => {
          if (hi)
            for (let i = 0; i < n - 1; i++) {
              const z = -d0 - i * going,
                y = 0.55 + (i + 1) * up;
              both(
                [
                  [a, y, z],
                  [b, y, z],
                  [b, y, z - going + 0.03],
                  [a, y, z - going + 0.03],
                ],
                { edge: [0.9, 0.9, 0.15, 0.15] },
              );
            }
          else
            both(
              [
                [a, 0.6, -d0],
                [b, 0.6, -d0],
                [b, 8.1, -37.6],
                [a, 8.1, -37.6],
              ],
              { edge: 0.4 },
            );
        });
        rail([a - 0.06, 0.7, -d0 - 0.1], [a - 0.06, 8.1, -37.55]);
      }),
    );

  // --- radial stairs, two steps to a row, each edge lit in the colour of the portal it leads from
  const flight = (k, { d, y, rows, rise, run = 0.9, up = 0 }, first = 0) => {
    const f = inward(k, d),
      color = HUES[clamp((((floor(k) % N) + N) % N) - 1 - floor((((k % N) + N) % N) / 21), 0, 79)];
    A.at({ p: [f.p[0], 0, f.p[2]], ry: f.ry }, () =>
      A.stone({ drift: [0, up, 0] }, () => {
        for (let i = first; i < rows; i++) {
          if (!hi && i % 2) continue;
          const z = 0.45 - (i + 1) * run,
            y0 = y + rise * (i + 1),
            y1 = y0 + rise / 2,
            w = 0.72;
          if (hi) {
            A.face(
              [
                [-w, y0, z],
                [w, y0, z],
                [w, y1, z],
                [-w, y1, z],
              ],
              { strength: 0.5 },
            );
            A.face(
              [
                [-w, y1, z],
                [w, y1, z],
                [w, y1, z - 0.5],
                [-w, y1, z - 0.5],
              ],
              { edge: [0.7, 0.7, 0, 0] },
            );
            A.face(
              [
                [-w, y0, z - 0.5],
                [-w, y0, z],
                [-w, y1, z],
                [-w, y1, z - 0.5],
              ],
              {},
            );
            A.face(
              [
                [w, y0, z],
                [w, y0, z - 0.5],
                [w, y1, z - 0.5],
                [w, y1, z],
              ],
              {},
            );
          }
          A.use('glow', { color, strength: 0.55 }, () => {
            const f = z + (hi ? 0.012 : -0.44);
            A.face([
              [-0.3, y0 + 0.05, f],
              [0.3, y0 + 0.05, f],
              [0.3, y0 + 0.13, f],
              [-0.3, y0 + 0.13, f],
            ]);
          });
        }
      }),
    );
  };
  for (let q = 0; q < 4; q++) for (const j of [5, 9, 13, 17]) flight(q * 21 + j, B1, hi ? -1 : 0);
  for (const [a] of sides)
    for (let j = 2; j < 20; j += 2) {
      flight(a + j, B2);
      flight(a + j, B3);
    }
  for (const k of [19, 66]) flight(k, B2);
  if (hi) for (const k of [5, 9, 13, 72, 76, 80]) flight(k, LOW, -1);

  // --- the arena: fretted slabs over light, and on them the plan of the city, which is a tesseract seen corner-on
  const rim = (k, f, y) => {
      const p = pt(k, -53.8, y);
      return [p[0] * f, y, p[2] * f];
    },
    floorY = 0.62;
  A.use('glow', { strength: 0.22 }, () => {
    const p = [];
    for (let k = 0; k < N; k += 3) p.push(rim(k, 0.995, 0.36));
    A.face(p);
  });
  for (const [f0, f1, n, a0] of [
    [0.86, 0.992, 28, 0],
    [0.5, 0.853, 14, 3],
    [0.17, 0.492, 14, 0],
  ])
    for (let i = 0; i < n; i++) {
      const m = n === 28 ? 1 : 2,
        q = N / n / m,
        g = 0.02,
        at = (f, k) => {
          const p = rim(a0 + (i * N) / n + k * q, f, 0);
          return [p[0], p[2]];
        },
        o = [];
      for (let j = 0; j <= m; j++) o.push(at(f1, j + (j === 0 ? g : j === m ? -g : 0)));
      for (let j = m; j >= 0; j--) o.push(at(f0, j + (j === 0 ? g : j === m ? -g : 0)));
      A.style({ strength: (i + a0) % 2 ? 1 : 0.8 }, () =>
        A.stone({ drift: [0, 0.1 + (0.5 * ((i * 5) % 7)) / 7, 0] }, () => {
          A.loft(
            o,
            [
              [0, 0.4, 0, 0.6],
              [0, floorY - 0.05],
              [0.05, floorY, 1],
            ],
            { cap: [false, false] },
          );
          const e = (f, k) => {
            const [x, z] = at(f, k);
            return [x, floorY, z];
          };
          for (let j = 0; j < m; j++)
            A.face(
              [
                e(f1 - 0.0015, j + (j ? 0 : 0.03)),
                e(f1 - 0.0015, j + 1 - (j < m - 1 ? 0 : 0.03)),
                e(f0 + 0.0015, j + 1 - (j < m - 1 ? 0 : 0.03)),
                e(f0 + 0.0015, j + (j ? 0 : 0.03)),
              ],
              { fret: 2.2, glow: 0.1 },
            );
        }),
      );
    }
  A.stone({ drift: [0, 1, 0] }, () =>
    A.loft(
      oct(5.4),
      [
        [0, 0.4, 0, 0.8],
        [0, floorY + 0.1],
        [0.12, floorY + 0.2, 1],
      ],
      {
        capGlow: [0.5, 0],
        capPanel: [
          { m: 0.5, c: 0, d: 0.12, line: 0.8, color: 'cross' },
          { m: 0.7, d: -0.1, fret: 1.1, lit: 0.2 },
        ],
      },
    ),
  );
  {
    const T = tesseract(16.6),
      r = 0.16;
    A.use('glow', { color: 'stand', strength: 0.22 }, () => {
      for (const e of T.edges) {
        const a = T.vertices[e.a],
          b = T.vertices[e.b],
          l = hypot(b.x - a.x, b.z - a.z),
          nx = (-(b.z - a.z) / l) * r,
          nz = ((b.x - a.x) / l) * r,
          y = floorY + 0.02;
        put(
          A,
          [
            [a.x + nx, y, a.z + nz],
            [b.x + nx, y, b.z + nz],
            [b.x - nx, y, b.z - nz],
            [a.x - nx, y, a.z - nz],
          ],
          [0, 1, 0],
        );
      }
    });
    for (const v of T.vertices)
      A.at({ p: [v.x, floorY, v.z] }, () =>
        A.use('glow', { color: 'cross', strength: 0.8 }, () =>
          A.loft(
            ngon(8, 0.62),
            [
              [0, 0],
              [0, 0.04],
            ],
            { cap: [false, true] },
          ),
        ),
      );
  }
  // floors of the four passages, and a line of light along the foot of their walls
  for (const u of [0, 21, 42, 63])
    A.at(unit(u), () =>
      A.mirror(() =>
        A.use('glow', { strength: 0.5 }, () =>
          put(
            A,
            [
              [PASS - 0.2, 0.5, -2.4],
              [PASS, 0.5, -2.4],
              [PASS, 0.5, -53],
              [PASS - 0.2, 0.5, -53],
            ],
            [0, 1, 0],
          ),
        ),
      ),
    );
  for (const u of [0, 21, 42, 63])
    A.at(unit(u), () =>
      A.style({ fret: 1.6, glow: 0.05 }, () => {
        for (let i = 0; i < 5; i++)
          A.stone({ drift: [0, 0.05, 0] }, () => {
            const z = -3 - i * 10.85,
              w = 3.15,
              l = 5.35;
            A.loft(
              rect(2 * w, 2 * l).map(([x, y]) => [x, y + z]),
              [
                [0, 0.3],
                [0, 0.5],
                [0.05, 0.55, 1],
              ],
              { cap: [false, false] },
            );
            A.face([
              [-w + 0.05, 0.55, z + l - 0.05],
              [w - 0.05, 0.55, z + l - 0.05],
              [w - 0.05, 0.55, z - l + 0.05],
              [-w + 0.05, 0.55, z - l + 0.05],
            ]);
          });
      }),
    );

  // --- the foot of the wall: two steps, and on the upper one the light that spills out of every world, and its ticket
  for (const q of [0, 1, 2, 3])
    A.style({ block: 0 }, () =>
      sweep(
        A,
        [
          [-1.4, -0.1],
          [3.5, -0.1],
          [3.5, 0.2],
          [3.42, 0.27],
          [2.72, 0.27],
          [2.72, 0.45],
          [2.65, 0.5],
          [-1.4, 0.5],
        ],
        q * 21 + 1,
        q * 21 + 21,
        { attr: [{ skip: true }, {}, { edge: 1 }, { ao: [1, 0.8] }, { ao: [0.8, 1] }, { edge: 1 }, { skip: true }, { skip: true }] },
      ),
    );
  {
    let i = 0;
    for (let u = 0; u < N; u++) {
      if (isGate(u)) continue;
      const F = unit(u),
        l = F.len / 2,
        m = 2.1;
      A.at(F, () =>
        A.style({ color: HUES[i++] }, () => {
          const f = (p, g) =>
            A.face(
              p.map(([x, z]) => [x, 0.5, z]),
              { glow: g },
            );
          f(
            [
              [-m, -1.2],
              [-m - 0.5, 2.65],
              [m + 0.5, 2.65],
              [m, -1.2],
            ],
            [0.95, 0.3, 0.3, 0.95],
          );
          f(
            [
              [-l, -1.2],
              [-l * 1.04, 2.65],
              [-m - 0.5, 2.65],
              [-m, -1.2],
            ],
            [0, 0, 0.3, 0.95],
          );
          f(
            [
              [m, -1.2],
              [m + 0.5, 2.65],
              [l * 1.04, 2.65],
              [l, -1.2],
            ],
            [0.95, 0.3, 0, 0],
          );
          if (hi) ticket(A, i - 1);
        }),
      );
    }
  }
  // the roof of the low arcade is a promenade: stone posts, panes of light to lean on
  for (const [a, b] of [
    [1.2, 17],
    [68, 83.8],
  ])
    A.use('light', { strength: 0.4 }, () =>
      sweep(
        A,
        [
          [1.1, 13.55],
          [1.15, 13.55],
          [1.15, 14.45],
          [1.1, 14.45],
        ],
        a,
        b,
        { attr: [{ skip: true }, { edge: [0.1, 0.8] }, { edge: 1 }, { edge: [0.8, 0.1] }], caps: [0, 0] },
      ),
    );
  for (let k = 1; k <= 17; k++)
    for (const c of [k, 85 - k]) {
      const f = corner(c);
      A.at(f, () =>
        A.place(
          'eighty.post',
          (P) =>
            P.stone({ drift: [0, 0.2, 0.2] }, () =>
              P.loft(
                rect(0.62, 0.62, 0.16),
                hi
                  ? [
                      [0, 13.45, 0, 0.5],
                      [0.04, 14.6],
                      [0.14, 14.75, 1],
                    ]
                  : [
                      [0, 13.45],
                      [0.12, 14.75],
                    ],
                { cap: [false, true] },
              ),
            ),
          { p: [0, 0, 1.12] },
        ),
      );
    }

  // --- the velarium: sails of hard light between floating masts, over the part of the bowl that still has a rim
  const mast = (P) =>
    P.at({ rx: 0.14 }, () => {
      let y = 0;
      [
        [3.4, 0.36, 0.85],
        [3.1, 0.3, 0.68],
        [2.7, 0.24, 0.5],
      ].forEach(([hh, w, d], i) => {
        const y0 = y;
        P.stone({ drift: [0, 0.4 * i + 0.3, 0.12 * i] }, () =>
          P.hexa(
            [
              [-w, y0, d],
              [w, y0, d],
              [w, y0, -d],
              [-w, y0, -d],
            ],
            [
              [-w * 0.84, y0 + hh, d * (i === 2 ? 0.1 : 0.84)],
              [w * 0.84, y0 + hh, d * (i === 2 ? 0.1 : 0.84)],
              [w * 0.84, y0 + hh, -d * 0.84],
              [-w * 0.84, y0 + hh, -d * 0.84],
            ],
            { b: hi ? 0.07 : 0, face: { bottom: { glow: 0.8 }, top: { glow: 0.6 } } },
          ),
        );
        y += hh + 0.22 + 0.14 * i;
      });
    });
  const sail = (k0, k1, up) => {
    const U = [0.015, 0.05, 0.5, 0.95, 0.985],
      V = hi ? [0, 0.025, 0.2, 0.45, 0.72, 0.975, 1] : [0, 0.03, 0.4, 0.97, 1],
      P = (u, v) => {
        const a = pt(lerp(k0, k1, u), lerp(1.4, -31, v), 0);
        a[1] = lerp(60.4, 47.4, v) - 9 * v * (1 - v) - 5.2 * u * (1 - u) * (0.35 + v * 0.65) + up;
        return a;
      };
    A.stone({ drift: [0, 5 + up, 0] }, () =>
      A.use('light', { color: 'stand', strength: 0.28 }, () => {
        for (let i = 0; i < U.length - 1; i++)
          for (let j = 0; j < V.length - 1; j++) {
            const c = [
                [i, j],
                [i + 1, j],
                [i + 1, j + 1],
                [i, j + 1],
              ],
              e = c.map(([a, b]) => (a === 0 || a === U.length - 1 || b === 0 || b === V.length - 1 ? 1 : 0)),
              p = c.map(([a, b]) => P(U[a], V[b])),
              uv = c.map(([a, b]) => [lerp(-6, 6, U[a]) * (1 - 0.3 * V[b]), V[b] * 34]);
            A.face(p, { edge: e, uv });
            A.face(p.slice().reverse(), { edge: e.slice().reverse(), uv: uv.slice().reverse() });
          }
      }),
    );
  };
  for (const a of [30, 45])
    for (let i = 0; i <= 5; i++) {
      A.at(corner(a + 2 * i), () => A.place('eighty.mast', (P) => P.stone({ drift: lift[3] }, () => mast(P)), { p: [0, 52.3, 0.2] }));
      if (i < 5) sail(a + 2 * i, a + 2 * i + 2, i % 2 ? 0.9 : 0);
    }

  // --- the star map: every light a world, the eighty largest in the colours of their arches. It leans so that both the Forum
  // and the far seats look into it
  const ORBIT = [21.4, 15.1, 10.7, 7.6],
    map = (P) => {
      const R = rng(80),
        big = [...HUES],
        n = hi ? 1 : 0.4,
        bell = () => (R() + R() + R()) / 1.5 - 1,
        tint = ['#FFFFFF', '#CFE0FF', '#D6CCFF', '#C4F0E8'];
      const star = (r, a, y, size, color, strength, i) => {
        const x = sin(a) * r,
          z = cos(a) * r;
        P.stone({ drift: [x * 0.12, y * 0.4 + 0.3 * bell(), z * 0.12], span: i % 5 === 3 ? [-0.75 + R() * 0.4, 0.5 + R() * 0.6] : null }, () =>
          P.diamond({ h: size, w: size * 0.62, d: size * 0.62, x, y, z, mat: 'glow', color, strength }),
        );
      };
      const arm = (a0, turn, r1, count, wide, share, force) => {
        const at = (t) => [4.6 * Math.exp(t * Math.log(r1 / 4.6)), a0 + t * turn],
          m = hi ? 30 : 14;
        for (let i = 0; i < count * n; i++) {
          const t = ((i + R()) / (count * n)) ** 0.75,
            [r, a] = at(t),
            w = i % (hi ? share : 1) === 0 && big.length,
            k = w ? 0.25 : 1;
          star(
            r + bell() * wide * (0.4 + t) * k,
            a,
            bell() * 0.9 * (1.2 - t) * k,
            w ? 0.8 + 0.35 * R() : 0.22 + 0.36 * R() ** 2,
            w ? big.shift() : tint[i % 4],
            w ? 1 : 0.8,
            i,
          );
        }
        P.use('holo', { color: '#A9A6FF', strength: force }, () => {
          for (let i = 0; i < m; i++)
            for (const s of [-1, 1]) {
              const c = [i / m, (i + 1) / m].map((t) => {
                const [r, a] = at(t),
                  w = wide * (0.35 + 0.9 * t) * sin(PI * clamp(t * 0.92 + 0.06)) ** 0.5;
                return [
                  [sin(a) * r, 0, cos(a) * r],
                  [sin(a) * (r + s * w), 0, cos(a) * (r + s * w)],
                ];
              });
              P.face([c[0][0], c[0][1], c[1][1], c[1][0]], { edge: [1, 0, 0, 1] });
            }
        });
      };
      for (const k of [0, PI]) {
        arm(k, 4.9, 20.4, 124, 1.5, 4, 0.2);
        arm(k + 1.45, 3.3, 17, 60, 1.1, 5, 0.09);
      }
      for (let i = 0; i < 40 * n; i++) star(2.8 + 2.2 * R(), R() * 2 * PI, bell() * 1.3, 0.18 + 0.2 * R(), '#FFF1DC', 0.85, i);
      P.use('holo', { color: '#CFE0FF', strength: 0.45 }, () => {
        for (const r of ORBIT) {
          const m = hi ? 72 : 36,
            w = 0.07;
          for (let i = 0; i < m; i++) {
            const a = (i * 2 * PI) / m,
              b = ((i + 1) * 2 * PI) / m;
            P.face(
              [
                [sin(a) * (r - w), 0, cos(a) * (r - w)],
                [sin(a) * (r + w), 0, cos(a) * (r + w)],
                [sin(b) * (r + w), 0, cos(b) * (r + w)],
                [sin(b) * (r - w), 0, cos(b) * (r - w)],
              ],
              { edge: 1 },
            );
          }
        }
      });
    };
  A.at({ p: [0, 39, 0], rx: 0.86 }, () => {
    A.mover('eighty.map', map, 1, (i, t, m) => {
      m.makeRotationY(t * 0.03);
    });
    A.mover(
      'eighty.orbit',
      (P) => P.use('glow', { color: 'watch', strength: 1 }, () => P.diamond({ h: 1, w: 0.7, d: 0.7, mat: 'glow', color: '#FFFFFF', strength: 1 })),
      7,
      (i, t, m) => {
        const r = ORBIT[i % 4],
          a = i * 2.4 + (t * 1.6) / r;
        m.makeScale(0.8, 0.8, 0.8);
        m.setPosition(sin(a) * r, 0, cos(a) * r);
      },
    );
    A.cell({ p: [0, 0, 0], size: 2.5, kind: 'tesseract', color: 'cross', strength: 0.7, turn: 60, drift: [0, 3, 0] });
  });
  A.use('holo', { color: 'cross', strength: 0.1 }, () =>
    A.loft(
      oct(1),
      [
        [2.2, 0.9],
        [1.3, 35.6],
      ],
      { scale: true, cap: [false, false] },
    ),
  );

  // --- Victories on the ends of the rim and over the far gate, all facing the Forum
  for (const k of hi ? [29, 42.2, 42.8, 56] : [29, 56]) A.victory(8, pt(k, -0.7, 52.1));
  // --- on the terrace: stones that mark the bounds, and lamps where one arrives
  for (let q = 0; q < 4; q++)
    for (let j = 5; j <= 17; j++) {
      const k = q * 21 + j,
        p = pt(k, 8.5, 0);
      if ((!hi && j % 2) || abs(p[0]) > 98 || abs(p[2]) > 80 || abs(p[0]) + abs(p[2]) > 146) continue;
      A.at({ p, ry: corner(k).ry }, () =>
        A.place('eighty.cippus', (P) => {
          const cap = [false, true];
          if (hi)
            P.loft(
              rect(0.95, 0.8, 0.22),
              [
                [0, -0.1],
                [0, 0.4],
                [0.06, 0.46, 1],
              ],
              { cap, capGlow: [0, 0.9] },
            );
          P.stone({ drift: [0, 0.15, 0] }, () =>
            P.loft(
              rect(0.8, 0.66, 0.18),
              hi
                ? [
                    [0, 0.58, 0, 0.8],
                    [0.07, 1.6],
                    [0.22, 1.86, 1],
                  ]
                : [
                    [0, -0.1],
                    [0.07, 1.6],
                    [0.22, 1.86, 1],
                  ],
              { cap },
            ),
          );
        }),
      );
    }
  for (const u of [0, 21, 42, 63])
    A.at(unit(u), () => {
      for (const x of [-5.1, 5.1]) A.place('eighty.lamp', lamp, { p: [x, 0.05, 6.2] });
    });

  // where to stand: before an arch, in the gate, on the bridges over the axis, on the broad steps, on the walk round the arena, in the loggia, on the arena
  A.mark('arch', [74, 1.9, 64]);
  A.mark('gate', [0, 1.9, 90]);
  A.mark('bridge', [0.4, 9.8, 36.7]);
  A.mark('axis', [0, 28.6, -67.4]);
  A.mark('steps', [-30, 14.2, 60]);
  A.mark('walk', [39.6, 5.3, -6.6]);
  A.mark('loggia', [44.9, 28.7, -61.5]);
  A.mark('arena', [0, 2.4, 14]);
  A.mark('map', [0, 39, 0]);
}

/**
 * The ticket before arch i, a tessera let into the step: the regular octagon cut into two squares and four rhombs, the smallest
 * octagon in the city's tiling and the outline of a tesseract's shadow. Turned eight ways, with two to four of its six tiles
 * lit, so that no two of the eighty are alike.
 */
const MASKS = [2, 3, 4].flatMap((n) => [...Array(64).keys()].filter((m) => [0, 1, 2, 3, 4, 5].filter((b) => (m >> b) & 1).length === n));
function ticket(A, i) {
  const s = 0.62,
    turn = i % 8,
    mask = MASKS[(floor(i / 8) * 5 + turn * 3) % MASKS.length],
    e = [0, 1, 2, 3].map((j) => [cos(((j + turn) * PI) / 4) * s, sin(((j + turn) * PI) / 4) * s]),
    sum = (l) => l.reduce((a, j) => [a[0] + e[j][0], a[1] + e[j][1]], [0, 0]);
  const c = sum([0, 1, 2, 3]).map((v) => -v / 2),
    w = [0, 1, 2, 3],
    at = (l, y) => l.map(([x, z]) => [x, 0.5 + y, 1.72 - z]),
    up = [0, 1, 0];
  put(A, at(ngon(8, s * 1.42), 0.015), up, { strength: 0.45, ao: 0.7 });
  [0, 1, 2, 0, 1, 0].forEach((k, t) => {
    // sort the four directions by swapping neighbours: every swap lays a tile
    const q = sum(w.slice(0, k)),
      o = [c[0] + q[0], c[1] + q[1]],
      a = e[w[k]],
      b = e[w[k + 1]];
    [w[k], w[k + 1]] = [w[k + 1], w[k]];
    const l = at(inset2([o, [o[0] + a[0], o[1] + a[1]], [o[0] + a[0] + b[0], o[1] + a[1] + b[1]], [o[0] + b[0], o[1] + b[1]]], 0.035), 0.03);
    if ((mask >> t) & 1) A.use('glow', { color: HUES[i], strength: 0.5 }, () => put(A, l, up));
    else put(A, l, up, { glow: 0.12 });
  });
}
const lamp = (P) => {
  const hi = P.detail > 0;
  P.loft(
    rect(1.4, 1.4, 0.34),
    hi
      ? [
          [0, 0],
          [0, 0.48],
          [0.07, 0.55, 1],
        ]
      : [
          [0, 0],
          [0.05, 0.55],
        ],
    { cap: [false, true] },
  );
  P.mirror(() =>
    P.stone({ drift: [0.12, 0.2, 0] }, () =>
      P.hexa(
        [
          [0.22, 0.75, 0.3],
          [0.44, 0.75, 0.3],
          [0.44, 0.75, -0.3],
          [0.22, 0.75, -0.3],
        ],
        [
          [0.4, 3.5, 0.1],
          [0.56, 3.5, 0.1],
          [0.56, 3.5, -0.1],
          [0.4, 3.5, -0.1],
        ],
        { b: hi ? 0.04 : 0, face: { left: { glow: 0.7 } } },
      ),
    ),
  );
  P.stone({ drift: [0, 0.4, 0] }, () => P.crystal({ h: 1.7, r: 0.26, y: 1.6, n: hi ? 6 : 4, color: 'watch', strength: 0.95, skew: 0.03 }));
};
