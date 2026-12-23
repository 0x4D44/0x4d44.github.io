// The Arch of Return: the pedestrian gate of the city, a triple triumphal arch with a portal standing in its middle passage.
// A door that is mostly void, and the higher it gets the less of it there is: piers, then an order with two gaps in every column,
// then a frieze whose stones hover in light, an attic of eight plates round an open court, and a figure made of slats. Both long
// fronts are equal, so one is modelled and turned round. The body is 105 x 40 m; the order stands in front of it on its own podium.
import { ngon, oct, rect, fluted, section, sectionEdges, inset2, ccw, area2, COFFER, lerp, vec } from '../kit/solids.js';
import { ORDERS, ENTABLATURE, buildColumn } from '../kit/orders.js';
import { abTiles } from '../kit/tiling.js';

const { sin, cos, PI, SQRT2, sqrt, floor, max, min, round, sign } = Math;
const D = 3.9,
  H = ORDERS.parted.h * D,
  RISE = ORDERS.parted.rise * D; // module, height and rise of the giant order
const yF = 2,
  yP = 9.9,
  yE = yP + H,
  yT = yE + ENTABLATURE.h * D,
  yA = yT + 3.5; // floor, podium, entablature, terrace, attic
const ZR = 18.4,
  ZC = 23; // plan line of the entablature over the bays, and over the columns
const X1 = 20.2,
  X2 = 46.6,
  PW = 12.4,
  K = 3.45; // pier centres, pier width, half a coupled pair
const MID = { r: 14, y: 24 },
  SIDE = { r: 7, y: 14.5, x: 33.4 }; // the passages: radius and springing
const LIFT = 0.9 + RISE,
  far = (w) => (w <= 0 ? w : w + 2.2 * w * w); // drift of the terrace, and how far w carries it
const up = (pts, z) => pts.map(([x, y]) => [x, y, z]);
const box = (x0, y0, x1, y1, c = 0) =>
  c
    ? [
        [x0 + c, y0],
        [x1 - c, y0],
        [x1, y0 + c],
        [x1, y1 - c],
        [x1 - c, y1],
        [x0 + c, y1],
        [x0, y1 - c],
        [x0, y0 + c],
      ]
    : [
        [x0, y0],
        [x1, y0],
        [x1, y1],
        [x0, y1],
      ];

// ------------------------------------------------------------------ helpers
const FACES = { front: 0, right: 2, back: 4, left: 6, top: 8, bottom: 9 };
/** Plan of a block with its arrises cut at 45 degrees by c, lying at height y. Eight points, the first two in front. */
const cut = (x0, x1, z0, z1, y, c) =>
  [
    [x0 + c, z1],
    [x1 - c, z1],
    [x1, z1 - c],
    [x1, z0 + c],
    [x1 - c, z0],
    [x0 + c, z0],
    [x0, z0 + c],
    [x0, z1 - c],
  ].map(([x, z]) => [x, y, z]);
/** The stone between two such plans: every edge bevelled, relief on any face. */
function between(A, lo, hi, { b = 0.16, panel = {}, face = {}, skip = [], ...o } = {}) {
  const P = {},
    C = {};
  for (const k in panel) P[FACES[k]] = panel[k];
  for (const k in face) C[FACES[k]] = face[k];
  return A.solid(
    [...lo, ...hi],
    [...lo.map((_, i) => [i, (i + 1) % 8, ((i + 1) % 8) + 8, i + 8]), [8, 9, 10, 11, 12, 13, 14, 15], [7, 6, 5, 4, 3, 2, 1, 0]],
    { b, panel: P, face: C, skip: skip.map((k) => FACES[k]), ...o },
  );
}
/** A mass: w x h x d standing on y, centred on x, z. taper narrows the top on each side. */
const mass = (A, w, h, d, { x = 0, y = 0, z = 0, c = 1, taper: t = 0, ...o } = {}) =>
  between(A, cut(x - w / 2, x + w / 2, z - d / 2, z + d / 2, y, c), cut(x - w / 2 + t, x + w / 2 - t, z - d / 2 + t, z + d / 2 - t, y + h, c), o);
/** The two reliefs used everywhere: a sunk panel with a scored floor, and a coffer. Phones get one step instead of two or three. */
const sunk = (A, m, c, fret, lit = 0) =>
  A.detail > 0
    ? [
        { m, c, d: 0.3, s: 0.24 },
        { m: m * 0.5, d: 0.2, s: 0.16, fret, lit },
      ]
    : [{ m, c, d: 0.4, s: 0.3, fret, lit }];
const coffer = (A, q, o = {}) =>
  A.detail > 0
    ? COFFER(q, o)
    : [{ m: q * 0.09, c: q * 0.2, d: q * 0.08 * (o.sunk || 1), line: o.light, color: o.color, fill: 'pyramid', apex: q * 0.1 }];
/** A facing stone, seen from one side only: relief on a planar loop, a bevel round it, sides that run back by t. */
function lid(A, L, t, levels, { b = 0.12, glow = 0.55, ...o } = {}) {
  const N = vec.norm(vec.cross(vec.sub(L[1], L[0]), vec.sub(L[2], L[1]))),
    M = L.map((p) => vec.add(p, N, -t)),
    n = L.length;
  L.forEach((p, i) => {
    const k = (i + 1) % n;
    A.face([M[i], M[k], L[k], p], { glow: [glow, glow, glow * 0.4, glow * 0.4], block: 0 });
  });
  A.face(M.slice().reverse(), { ao: 0.6, block: 0 }); // it drifts off its wall, so it needs a back
  return A.panel(L, [{ m: 0, d: -b, s: b, ao: 1 }, ...levels], o);
}
/** Where an arch is cut: 2k+1 stones of two widths, 1 and sqrt 2, in the order of the city's tiling. It reads the same from both springings. */
function joints(k) {
  const a = SQRT2 - 1,
    f = (n) => floor(n * a + 0.5 - a / 2),
    w = [1];
  for (let i = 1; i <= k; i++) {
    const q = 1 + a * (f(i + 1) - f(i));
    w.push(q);
    w.unshift(q);
  }
  const s = w.reduce((p, q) => p + q, 0),
    J = [0];
  for (const q of w) J.push(J[J.length - 1] + (q / s) * PI);
  return J;
}
/** Moulded voussoirs that stop short of each other. sec: [[r, z]..] counter-clockwise from the inner back corner. The key is left to the caller. */
function archivolt(A, { x = 0, y, k, sec, edges, gap = 0.32, drift = 0.6, back = false, glow = 0.6 }) {
  const J = joints(k),
    at = (a) => sec.map(([r, z]) => [x + cos(a) * r, y + sin(a) * r, z]),
    n = sec.length,
    g = gap / 2 / sec[0][0];
  for (let i = 0; i <= 2 * k; i++) {
    if (i === k) continue;
    const a0 = J[i] + (i ? g : 0),
      a1 = J[i + 1] - (i < 2 * k ? g : 0),
      m = (a0 + a1) / 2,
      p = at(a0),
      q = at(a1);
    A.stone({ drift: [cos(m) * drift, sin(m) * drift, 0] }, () => {
      for (let j = back ? 0 : 1; j < n; j++) {
        const l = (j + 1) % n;
        A.face([p[j], q[j], q[l], p[l]], { edge: edges[j], block: 0 });
      }
      A.cap(p, sec, { glow });
      A.cap(q.slice().reverse(), sec.map(([u, v]) => [-u, v]).reverse(), { glow });
    });
  }
}
/** A barrel vault of coffered stones: n facets round, rows along z. level(size, i, j) gives the relief, light behind the joints. */
function barrel(A, { x = 0, y, r, n, z0, z1, rows, level, wash = () => 0, t = 1.3, gap = 0.34, drift = 0.7, seam = 0.25, color = 'stand' }) {
  const R = r / cos(PI / n / 2),
    st = PI / n,
    h = (z1 - z0) / rows,
    g = gap / 2 / R,
    size = min(2 * R * sin(st / 2), h) - gap;
  const p = (a, z, q = R + 0.1) => [x + cos(a) * q, y + sin(a) * q, z];
  for (let i = 0; i < n; i++) {
    const a0 = i * st + g,
      a1 = (i + 1) * st - g,
      m = (a0 + a1) / 2;
    for (let j = 0; j < rows; j++) {
      const u = z0 + j * h + gap / 2,
        v = z0 + (j + 1) * h - gap / 2;
      A.stone({ drift: [cos(m) * drift, sin(m) * drift, 0] }, () =>
        A.style({ color, glow: wash(j) }, () =>
          lid(A, [p(a1, u), p(a0, u), p(a0, v), p(a1, v)], t, level(size, i, j), { b: A.detail > 0 ? 0.12 : 0, glow: 0.4 }),
        ),
      );
    }
    A.use('light', { color, strength: seam }, () => A.quad(p(a1 + g, z0, R + t), p(a0 - g, z0, R + t), p(a0 - g, z1, R + t), p(a1 + g, z1, R + t)));
  }
}
/** A light in a joint between two courses: a ring a little inside the stones. */
const joint = (A, poly, y0, y1, o = {}) =>
  A.use('glow', { color: 'stand', strength: 0.4, ...o }, () =>
    A.loft(
      poly,
      [
        [0, y0],
        [0, y1],
      ],
      { cap: [false, false] },
    ),
  );
/** What is left of a convex loop inside a convex window (both counter-clockwise, 2D). */
function clip(p, win) {
  win.forEach((a, i) => {
    const b = win[(i + 1) % win.length],
      s = (q) => (b[0] - a[0]) * (q[1] - a[1]) - (b[1] - a[1]) * (q[0] - a[0]),
      o = [];
    p.forEach((u, j) => {
      const v = p[(j + 1) % p.length],
        su = s(u),
        sv = s(v);
      if (su >= 0) o.push(u);
      if (su * sv < 0) {
        const t = su / (su - sv);
        o.push([lerp(u[0], v[0], t), lerp(u[1], v[1], t)]);
      }
    });
    p = o;
  });
  return p.filter((q, i) => {
    const r = p[(i + 1) % p.length];
    return Math.hypot(q[0] - r[0], q[1] - r[1]) > 0.2;
  });
}

// ------------------------------------------------------------------ the building
export function build(A) {
  const hi = A.detail > 0;
  ground(A, hi);
  A.around(2, () => side(A, hi));
  A.around(2, () => front(A, hi));
  A.around(2, () => end(A, hi), { a0: PI / 2 });
  middle(A, hi);
  entablature(A, hi);
  attic(A, hi);
  crown(A, hi);
  approach(A, hi);
  A.mark('portal', [0, 14, 0]);
  A.mark('door', [0, yF + 1.7, 30]);
  A.mark('victory', [0, 80, 0]);
  A.mark('terrace', [0, yT + 1.7, 20]);
}

// Four hovering steps on the long fronts, and the floors of the three passages.
function ground(A, hi) {
  const step = (i, k = 0) => rect(110.8 - k * 2, 63 - 2.2 * i - k * 2, 3.4);
  for (let i = 0; i < 4; i++) {
    const y = 0.34 + 0.415 * i;
    A.stone({ drift: [0, 0.03 * i, 0] }, () =>
      A.loft(
        step(i),
        [
          [0.1, y, 0, 0.9],
          [0, y + 0.07, 1],
          [0, y + 0.3],
          [0.05, y + 0.335, 1],
        ],
        { cap: [i === 0, true] },
      ),
    );
    joint(A, step(i, 0.7), y - 0.12, y + 0.03, { strength: i ? 0.02 : 0.05 });
  }
  const y = yF + 0.02,
    wash = (z) => sqrt(max(0, 0.9 - Math.abs(z) / 16)); // the light of the portal on the floor
  const tile = (x0, x1, z0, z1, o) =>
    A.stone({ drift: [0, 0.05, 0] }, () => {
      const L = (d, v) => [
          [x0 + d, v, z1 - d],
          [x1 - d, v, z1 - d],
          [x1 - d, v, z0 + d],
          [x0 + d, v, z0 + d],
        ],
        a = L(0.1, y),
        b = L(0.1, y + 0.1),
        c = L(0.16, y + 0.15);
      for (let i = 0; i < 4; i++) {
        const k = (i + 1) % 4;
        A.quad(a[i], a[k], b[k], b[i]);
        A.quad(b[i], b[k], c[k], c[i], { edge: 1, glow: o.glow && 0.5 * o.glow[i] });
      }
      A.face(c, o);
    });
  const rows = hi ? 8 : 4,
    dz = 55.4 / rows;
  for (let j = 0; j < rows; j++) {
    const z0 = -27.7 + j * dz,
      z1 = z0 + dz,
      near = min(Math.abs(z0), Math.abs(z1)) < 14;
    A.style({ color: 'cross' }, () => {
      for (let i = 0; i < 4; i++)
        tile(-12.8 + i * 6.4, -6.4 + i * 6.4, z0, z1, near ? { glow: [wash(z1), wash(z1), wash(z0), wash(z0)] } : { fret: 1.7, glow: 0 });
    });
    for (const s of [-1, 1]) for (let i = 0; i < 2; i++) tile(s * 33.4 - 6 + i * 6, s * 33.4 + i * 6, z0, z1, { fret: 1.7, glow: 0 });
  }
}

// Everything on one side of the axis that runs through from front to front: two piers and the side passage between them.
function side(A, hi) {
  const podium = (x, z, d, cuts) => {
    const R = (k) => rect(PW + 0.3 + k * 2, d + k * 2, 1.2 + k * 0.6);
    A.at({ p: [x, 0, z] }, () => {
      A.loft(
        R(0.8),
        [
          [0.06, yF + 0.1, 0, 0.8],
          [0, yF + 0.16, 1],
          [0, yF + 0.46],
          [0.07, yF + 0.53, 1],
        ],
        { cap: [false, true] },
      ); // a bench runs round every pier
      A.stone({ drift: [0, 0.1, 0] }, () =>
        A.loft(
          R(0.34),
          [
            [0.06, 2.66, 0, 0.8],
            [0, 2.72, 1],
            [0, 3.2],
            [0.26, 3.44, 1],
          ],
          { cap: [true, true] },
        ),
      );
      cuts.forEach((L, i) => {
        const z0 = -d / 2 + cuts.slice(0, i).reduce((a, b) => a + b, 0),
          q = L - (i ? 0.15 : 0) - (i < cuts.length - 1 ? 0.15 : 0),
          P = { left: sunk(A, 0.6, 0.9, 1.1), right: sunk(A, 0.6, 0.9, 1.1) },
          lit = [0, 0.12, 0.42][cuts.length > 4 ? min(i, 4 - i) : 0];
        if (i === 0) P.back = sunk(A, 0.7, 1.1, 1.1);
        if (i === cuts.length - 1) P.front = sunk(A, 0.7, 1.1, 1.1);
        A.stone({ drift: [0, 0.3, 0] }, () =>
          A.style({ color: lit ? 'cross' : 'stand' }, () =>
            mass(A, PW + 0.3, 4.9, q, { y: 3.66, z: z0 + (i ? 0.15 : 0) + q / 2, c: 0.95, panel: P, face: { left: { glow: lit } } }),
          ),
        );
      });
      A.stone({ drift: [0, 0.5, 0] }, () =>
        A.loft(
          R(0),
          [
            [0.14, 8.8, 0, 0.6],
            [0, 8.88, 1],
            [0, 9.06],
            [-0.42, 9.36],
            [-0.47, 9.42, 1],
            [-0.47, 9.76],
            [-0.35, yP, 1],
          ],
          { cap: [true, true] },
        ),
      );
      if (hi) {
        joint(A, R(-0.7), yF + 0.45, 2.75, { strength: 0.03 });
        joint(A, R(-0.7), 3.3, 3.75, { strength: 0.03 });
      }
      joint(A, R(-0.9), 8.45, 8.95, { strength: 0.07 });
    });
  };
  const upper = (x, z, d) =>
    A.at({ p: [x, 0, z] }, () => {
      A.style({ block: 15 }, () => A.stone({ drift: [0, 0.68, 0] }, () => mass(A, PW, 3.05, d, { y: yP + 0.22, c: 1 })));
      A.stone({ drift: [0, 0.85, 0] }, () =>
        A.loft(
          rect(PW, d, 1),
          [
            [0.12, 13.36, 0, 0.8],
            [0, 13.43, 1],
            [0, 13.6],
            [-0.3, 13.86],
            [-0.34, 13.92, 1],
            [-0.34, 14.2],
            [-0.24, 14.3, 1],
          ],
          { cap: [true, true] },
        ),
      );
      if (hi) joint(A, rect(PW - 1.4, d - 1.4, 0.8), yP - 0.05, yP + 0.35, { strength: 0.03 });
      joint(A, rect(PW - 1.4, d - 1.4, 0.8), 13, 13.5, { strength: 0.05 });
    });
  podium(X1, 0, 52.2, hi ? [10.4, 9.2, 13, 9.2, 10.4] : [10.4, 31.4, 10.4]);
  upper(X1, 0, 38.8);
  // the outer pier is split down the middle; the cut holds the lift
  for (const s of [-1, 1]) {
    podium(X2, s * 14.25, 23.7, s > 0 ? [13.3, 10.4] : [10.4, 13.3]);
    upper(X2, s * 10.9, 17);
  }
  // jambs of the middle passage above the side springing
  for (const z of [-1, 0, 1])
    A.style({ color: 'cross' }, () =>
      A.stone({ drift: [0, 1, 0] }, () =>
        mass(A, 10.1, 8.05, 12.75, {
          x: 19.05,
          y: 14.5,
          z: z * 12.95,
          c: 0.9,
          skip: ['right'],
          face: { left: { glow: z ? 0.1 : 0.45 } },
          panel: {
            left: [
              { m: 0.9, c: 1.5, d: 0.34, s: 0.26, line: z ? 0 : 0.35 },
              { m: 0.55, d: 0.2, s: 0.16, fret: 1.7, lit: z ? 0 : 0.1 },
            ],
          },
        }),
      ),
    );
  A.stone({ drift: [0, 1.15, 0] }, () =>
    A.at({ p: [19.05, 0, 0] }, () =>
      A.loft(
        rect(10.1, 38.8, 0.9),
        [
          [0.12, 22.76, 0, 0.6],
          [0, 22.84, 1],
          [0, 23.02],
          [-0.34, 23.32],
          [-0.39, 23.38, 1],
          [-0.39, 23.7],
          [-0.28, 23.82, 1],
        ],
        { cap: [true, true] },
      ),
    ),
  );
  // the side vault: five facets, the crown row lit to walk by
  A.stone({ drift: [0, 0.9, 0] }, () =>
    barrel(A, {
      ...SIDE,
      n: 5,
      z0: -16.8,
      z1: 16.8,
      rows: hi ? 8 : 4,
      seam: 0.2,
      level: (q, i) => coffer(A, q, { light: i === 2 ? 0.45 : 0, sunk: 1.2 }),
    }),
  );
}

// The middle passage: a coffered vault, and in it a second arch that touches nothing and holds the portal.
function middle(A, hi) {
  A.stone({ drift: [0, 1.25, 0] }, () => {
    for (const s of [-1, 1])
      A.at({ ry: s > 0 ? 0 : PI }, () =>
        barrel(A, {
          ...MID,
          n: 9,
          z0: 1.45,
          z1: 16.8,
          rows: 3,
          seam: 0.3,
          color: 'cross',
          wash: (j) => [0.42, 0.2, 0][j],
          level: (q, i, j) => coffer(A, q, { light: [0.6, 0.15, 0][j], color: 'cross', sunk: 1.2 }),
        }),
      );
  });
  const r = 11.7,
    sec = [
      [r + 0.2, -1.3],
      [r + 1, -1.3],
      [r + 1.2, -1.1],
      [r + 1.2, 1.1],
      [r + 1, 1.3],
      [r + 0.2, 1.3],
      [r, 1.1],
      [r, -1.1],
    ];
  A.style({ color: 'cross' }, () => {
    A.stone({ drift: [0, 0.7, 0] }, () =>
      archivolt(A, { y: MID.y, k: hi ? 8 : 5, sec, edges: [0, 1, 0, 1, 0, 1, 0, 1], back: true, gap: 0.26, drift: 0.4, glow: 0.8 }),
    );
    for (const s of [-1, 1])
      for (let i = 0; i < 4; i++) {
        const y0 = [2.35, 7.6, 14.9, 20.1][i],
          y1 = [7.35, 14.65, 19.85, 23.85][i];
        A.stone({ drift: [0, 0.12 * (i + 1), 0] }, () =>
          A.block(1.2, y1 - y0, 2.6, { x: s * (r + 0.6), y: y0, c: 0.2, b: 0.1, capGlow: [0.8, 0.8] }),
        );
      }
  });
  // the membrane, bright at the rim
  const n = hi ? 24 : 14,
    R = r + 0.1,
    W = 2 * R,
    h = MID.y - yF - 0.15 + R,
    loop = (q) => [
      [-R + q, yF + 0.15 + q * 0.3],
      [R - q, yF + 0.15 + q * 0.3],
      ...Array.from({ length: n + 1 }, (_, i) => [cos((i / n) * PI) * (R - q), MID.y + sin((i / n) * PI) * (R - q)]),
    ],
    o = loop(0),
    q = loop(1.6),
    uv = ([x, y]) => [x / W, (y - yF) / h],
    p3 = ([x, y]) => [x, y, 0];
  A.use('portal', { color: 'cross', strength: 1 }, () => {
    for (const f of [1, -1]) {
      const dir = (a) => (f > 0 ? a : a.slice().reverse());
      o.forEach((_, i) => {
        const k = (i + 1) % o.length,
          L = dir([o[i], o[k], q[k], q[i]]);
        A.face(L.map(p3), { uv: L.map(uv), edge: dir([1, 1, 0, 0]) });
      });
      const L = dir(q);
      A.face(L.map(p3), { uv: L.map(uv), edge: 0 });
    }
  });
  A.cell({ p: [0, MID.y + r + 0.6, 0], size: 1.9, kind: 'tesseract', color: 'cross', strength: 1, turn: 60, drift: [0, 1.3, 0] });
  // keep clear: a line in the floor in front of each side of the membrane
  for (const s of [-1, 1]) A.bar([-11.6, yF + 0.18, s * 3.4], [11.6, yF + 0.18, s * 3.4], 0.3, { h: 0.06, color: 'cross', strength: 0.8 });
}

// One long front: coupled columns on the podium, mantles behind them, the walls between, the rings of the three arches.
function front(A, hi) {
  for (const x of [-X2, -X1, X1, X2]) {
    for (const k of [-K, K]) A.place('arch.column', column, { p: [x + k, yP, ZC], s: D });
    A.festoon([x - K + 1.7, yE - 4.4, ZC + 0.3], [x + K - 1.7, yE - 4.4, ZC + 0.3], { sag: 0.3, size: 0.6 });
    A.stone({ drift: [0, 1.9, 0] }, () =>
      lid(
        A,
        [
          [x - 2.9, yE + 0.5, 17.6],
          [x + 2.9, yE + 0.5, 17.6],
          [x + 2.9, yE + 0.5, 21],
          [x - 2.9, yE + 0.5, 21],
        ],
        0.8,
        coffer(A, 3.4, { light: 0.7 }),
      ),
    );
    // mantles: facing slabs that have come off the pier, stopping short of the arch
    const e = 5.2,
      s = sign(x) * (Math.abs(x) < 30 ? 1 : 0),
      a = [x - e, 24.3],
      b = [x + e, 24.3],
      c = [x + e, 40.6],
      d = [x - e, 40.6];
    const U = s > 0 ? [[17.9, 24.3], b, c, d, [x - e, 34.4]] : s < 0 ? [a, [-17.9, 24.3], [x + e, 34.4], c, d] : [a, b, c, d],
      lv = [
        { m: 0.8, c: 0.8, d: 0.22, s: 0.2 },
        { m: 0.4, d: 0.14, s: 0.12, fret: 1.7 },
      ];
    A.stone({ drift: [0, 1, 0.4] }, () => lid(A, up(box(x - e, yP + 0.45, x + e, 23.8, 1.1), 20.3), 0.6, lv));
    A.stone({ drift: [0, 1.6, 0.4] }, () => lid(A, up(U, 20.3), 0.6, [{ ...lv[0], c: 0 }, lv[1]]));
  }
  // over each side arch: a spandrel, a sill, and a sunk panel with the great disc
  const arcPts = (x, y, r, a0, a1, n) =>
    Array.from({ length: n + 1 }, (_, i) => {
      const a = lerp(a0, a1, i / n);
      return [x + cos(a) * r, y + sin(a) * r];
    });
  for (const s of [-1, 1]) {
    const x = s * SIDE.x,
      q = 8.95,
      a = 0.31;
    A.style({ block: 16 }, () =>
      A.stone({ drift: [0, 1, 0.1] }, () =>
        A.extrude(
          [
            [x - 9.1, 14.5 + sin(a) * q],
            ...arcPts(x, 14.5, q, PI - a, a, hi ? 12 : 8),
            [x + 9.1, 14.5 + sin(a) * q],
            [x + 9.1, 23.9],
            [x - 9.1, 23.9],
          ],
          { depth: 2.4, z0: 17, b: 0.14, back: false },
        ),
      ),
    );
    A.stone({ drift: [0, 1.25, 0.15] }, () =>
      A.at({ p: [x, 0, 0] }, () =>
        A.beam(
          [
            [17, 24.1],
            [19.5, 24.1],
            [19.6, 24.2],
            [19.6, 24.45],
            [20.1, 24.75],
            [20.15, 24.8],
            [20.15, 25.05],
            [20.05, 25.15],
            [17, 25.15],
          ],
          -7.6,
          7.6,
          { edges: [0, 1, 0, 0, 1, 0, 1, 0, 0] },
        ),
      ),
    );
    A.stone({ drift: [0, 1.6, 0.1] }, () =>
      A.extrude(box(x - 7.5, 25.4, x + 7.5, 40.7), {
        depth: 2.4,
        z0: 17,
        b: 0.14,
        back: false,
        panel: [
          { m: 0.75, c: 2.8, d: 0.5, s: 0.3 },
          { m: 0.4, d: 0.35, s: 0.22, fret: 1.8 },
        ],
      }),
    );
    A.at({ p: [x, 33.05, 18.7], rx: PI / 2 }, () => A.stone({ drift: [0, 0.3, -1.6] }, () => disc(A, hi, s)));
    archivolt(A, { x, y: SIDE.y, k: hi ? 4 : 3, drift: 0.45, ...ring(hi, 7, 8.6, 19.98) });
    keystone(A, x, SIDE.y, 6.1, 8.8, 0.95, 17, 20.4, 7.1, { color: 'smoke', strength: 0.18 });
    behind(A, x, SIDE.y, 8.3, 9.1, 17.6, 'stand', 0.04);
  }
  // a wall far behind the stones, dimly lit, so that a joint shows neither the sky nor a black hole
  A.style({ strength: 0.5, ao: 0.7, glow: 0.42 }, () => {
    const wall = (p) => A.cap(up(p, 16.7), p);
    wall([[46, 24], [46, 41], [-46, 41], [-46, 24], ...arcPts(0, 24, 15.4, PI, 0, 14)]);
    for (const x of [-SIDE.x, SIDE.x]) wall([[x + 9.4, 14.5], [x + 9.4, 24], [x - 9.4, 24], [x - 9.4, 14.5], ...arcPts(x, 14.5, 8.2, PI, 0, 8)]);
  });
  // the middle arch; in its spandrels two wings rise toward the crystal, so that the whole arch is a Victory and the keystone her head
  A.stone({ drift: [0, 1.2, 0] }, () => {
    archivolt(A, { y: MID.y, k: hi ? 8 : 6, drift: 0.6, ...ring(hi, 14, 16.75, 20.25) });
    keystone(A, 0, MID.y, 12.2, 16.85, 1.5, 17, 20.8, 14.15, { color: 'cross', strength: 1 });
  });
  behind(A, 0, MID.y, 16.4, 17.1, 17.6, 'cross', 0.06);
  for (const s of [-1, 1]) {
    A.stone({ drift: [0, 1.6, 0.1] }, () =>
      A.extrude(
        [[14.6, 40.75], [6, 40.75], ...arcPts(0, 24, 17.1, 1.21, 0.547, 6)].map(([x, y]) => [s * x, y]),
        { depth: 2.4, z0: 17, b: 0.12, back: false },
      ),
    );
    A.place('arch.wing' + s, wing(s), { p: [s * 14.35, 33.9, 19.62] });
  }
  for (const x of [-X2 + 7.6, -X1 - 7.2, -X1 + 7.2, X1 - 7.2, X1 + 7.2, X2 - 7.6]) A.place('arch.lamp', lamp, { p: [x, yF, 27.4] });
}
/** Section of an arch ring in three fasciae, inner radius r, outer R, front at z. */
const ring = (hi, r, R, z) => {
  const w = R - r,
    d = z - 17,
    q = (a, b) => [r + w * a, 17 + d * b];
  return hi
    ? {
        sec: [q(0, 0), q(1, 0), q(1, 0.91), q(0.89, 1), q(0.68, 1), q(0.66, 0.93), q(0.37, 0.93), q(0.35, 0.86), q(0.11, 0.86), q(0, 0.78)],
        edges: [0, 0, 1, 0, 1, 0, 1, 0, 1, 0],
      }
    : { sec: [q(0, 0), q(1, 0), q(1, 0.92), q(0.88, 1), q(0.6, 0.94), q(0, 0.84)], edges: [0, 0, 1, 0, 0, 0] };
};
/** The keystone: always a crystal. A six-sided wedge, one ridge to the front, hangs from r1 to a point at r0. Two stone cheeks hold it, a stone key closes the ring behind. */
function keystone(A, x, y, r0, r1, w, z0, z1, ri, crystal) {
  const h = r1 - r0,
    d = w * 0.95,
    row = (k, v) => [0, 1, 2, 3, 4, 5].map((i) => [x + sin((i * PI) / 3) * w * k, y + v, z1 + cos((i * PI) / 3) * d * k]);
  const o = [x, y + r0, z1],
    a = row(0.74, r0 + h * 0.38),
    b = row(1, r1 - h * 0.14),
    c = row(0.68, r1);
  A.stone({ drift: [0, 0.6, 0.5] }, () =>
    A.use('crystal', crystal, () => {
      for (let i = 0; i < 6; i++) {
        const j = (i + 1) % 6;
        A.face([o, a[j], a[i]]);
        A.quad(a[i], a[j], b[j], b[i]);
        A.quad(b[i], b[j], c[j], c[i]);
      }
      A.face(c);
    }),
  );
  A.stone({ drift: [0, 0.6, 0.1] }, () =>
    A.extrude(
      [
        [-0.64 * w, ri],
        [0.64 * w, ri],
        [0.84 * w, r1 - 0.15],
        [-0.84 * w, r1 - 0.15],
      ].map(([a, b]) => [x + a, y + b]),
      { z0, depth: z1 - z0 - d - 0.2, b: 0.1, back: false },
    ),
  );
  for (const s of [-1, 1])
    A.stone({ drift: [s * 0.25, 0.5, 0.2] }, () => {
      const i = (k, r) => s * (w * lerp(0.72, 1, k) + r),
        L = [
          [i(0.1, 0.12), ri - 0.1],
          [i(0.1, 0.62), ri - 0.1],
          [i(1, 0.74), r1],
          [i(1, 0.12), r1],
        ];
      A.extrude(
        L.map(([a, b]) => [x + a, y + b]),
        { z0, depth: z1 - z0 + 0.3, b: 0.1, back: false },
      );
    });
}
/** Light that shows round the outside of an arch ring. */
function behind(A, x, y, r0, r1, z, color, strength) {
  const n = 16;
  A.use('glow', { color, strength }, () => {
    for (let i = 0; i < n; i++) {
      const a = (i / n) * PI,
        b = ((i + 1) / n) * PI,
        p = (t, r) => [x + cos(t) * r, y + sin(t) * r, z];
      A.quad(p(a, r0), p(a, r1), p(b, r1), p(b, r0));
    }
  });
}

// The order of the city, its two lights turned down: sixteen columns of this size would outshine the portal. Phones get the same column with half the faces.
const column = (P) => {
  P.stone({ drift: [0, 0.5 / D, 0] }, () => {
    if (P.detail > 0) return buildColumn(P, 'parted');
    const y1 = 7.02,
      flutes = ngon(8, 0.5).flatMap((a, i, p) => {
        const b = p[(i + 1) % 8];
        return [a, [(a[0] + b[0]) * 0.45, (a[1] + b[1]) * 0.45]];
      });
    P.block(1.44, 0.17, 1.44, { c: 0.26, b: 0.025 });
    P.loft(oct(0.62), [
      [0, 0.21],
      [0, 0.29],
      [0.1, 0.36, 1],
      [0.035, 0.41],
      [0.09, 0.475, 1],
    ]);
    P.use('glow', { color: 'stand' }, () => {
      P.loft(
        oct(0.33),
        [
          [0, 0.47],
          [0, 0.66],
        ],
        { cap: [false, false] },
      );
      P.loft(
        oct(0.27),
        [
          [0, y1],
          [0, y1 + 0.19],
        ],
        { cap: [false, false] },
      );
    });
    P.stone({ drift: [0, 0.17, 0] }, () =>
      P.loft(
        flutes,
        [
          [0.94, 0.647, 0, 1],
          [1, 0.675, 1, 0.12],
          [0.835, y1 - 0.03, 0, 0.12],
          [0.78, y1, 1, 1],
        ],
        { scale: true, capGlow: [1, 1] },
      ),
    );
    P.stone({ drift: [0, 0.34, 0] }, () => {
      P.loft(
        oct(0.4),
        [
          [0, y1 + 0.17, 0, 1],
          [0, y1 + 0.27],
          [-0.06, y1 + 0.33, 1],
        ],
        { capGlow: [1, 0] },
      );
      for (const s of [-1, 1])
        P.extrude(
          [
            [0.07, 0.5],
            [0.6, 0.5],
            [0.86, 0.3],
            [0.86, 0],
            [0.7, -0.12],
            [0.5, 0.03],
            [0.68, 0.1],
            [0.46, 0.31],
            [0.07, 0.31],
          ].map(([x, y]) => [s * x, y + y1 + 0.24]),
          { depth: 0.98, b: 0 },
        );
      P.block(1.7, 0.16, 1.24, { y: 7.84, c: 0.2, b: 0.03 });
    });
  });
  const c = P.meshes.glow.col;
  for (let i = 3; i < c.n; i += 4) c.a[i] *= 0.3;
};
/** Outline of a feather pointing along +x, L long and w wide. f = -1 turns it over. */
const slat = (L, w, f = 1) =>
  [
    [0.02, -0.3],
    [0.5, -0.62],
    [0.92, -0.3],
    [1, 0.12],
    [0.86, 0.42],
    [0.4, 0.5],
    [0.02, 0.34],
  ].map(([x, y]) => [x * L, y * w * f]);
// A wing in relief, six feathers over each other, the longest in front. It starts behind a column and follows the back of the arch. Metres.
const wing = (s) => (P) => {
  const fan = (n, a0, a1, L0, L1, w, z) => {
    for (let i = 0; i < n; i++) {
      const k = i / (n - 1),
        a = lerp(a0, a1, k),
        d = [s * cos(a) * 0.35, sin(a) * 0.35 + 1.3, 0.25 + 0.12 * i];
      P.stone({ drift: d }, () =>
        P.at({ p: [0, 0, z + i * 0.17], rz: s > 0 ? a : PI - a }, () =>
          P.extrude(slat(lerp(L0, L1, k ** 1.25), w, s), { depth: 0.42, z0: 0, b: 0.08, back: false }),
        ),
      );
    }
  };
  fan(P.detail > 0 ? 6 : 4, 1.62, 2.4, 4.2, 10.1, 1.4, 0);
  if (P.detail > 0) fan(4, 1.7, 2.36, 2.6, 4.9, 1.2, 0.62);
  P.stone({ drift: [0, 1.3, 0.7] }, () => {
    P.extrude(
      [
        [-1.1, -0.9],
        [0.1, -2.1],
        [0.85, -0.6],
        [0.6, 1],
        [-0.5, 1.7],
        [-1.35, 0.8],
      ].map(([x, y]) => [s * x, y]),
      { depth: 0.6, z0: 1.05, b: 0.14, back: false },
    );
    P.diamond({ h: 1.5, w: 0.9, d: 0.8, x: -0.2 * s, y: 0, z: 1.75, color: 'cross' });
  });
};

// The roundel: three rings of stone round an eye, cut into six, four and two, so that no joint runs through. Lies on y = 0, faces +y.
function disc(A, hi, s) {
  const R = 6.15,
    t = s * 0.2;
  const turn = (r0, r1, y0, y1, cuts, seg, d) =>
    cuts.forEach((c, i) => {
      const sec = hi
          ? section(r0, r1, y0, y1, 0.12)
          : [
              [r0, y0],
              [r1, y0],
              [r1, y1 - 0.14],
              [r1 - 0.14, y1],
              [r0, y1],
            ],
        e = cuts[i + 1] ?? cuts[0] + 2 * PI,
        g = 0.16 / r1,
        m = (c + e) / 2;
      A.stone({ drift: [sin(m) * d, d * 0.6, cos(m) * d] }, () =>
        A.revolve(sec, {
          a0: c + g,
          a1: e - g,
          seg: max(1, round(((e - c) / PI) * (hi ? seg : seg * 0.6))),
          edges: hi ? sectionEdges : [0, 0, 1, 0, 0],
          glow: 0.12,
        }),
      );
    });
  turn(
    4.85,
    R,
    0.05,
    0.95,
    [0, 1.3, 2.2, 3.14159, 4.45, 5.35].map((a) => a + t),
    16,
    0.5,
  );
  turn(
    3.05,
    4.5,
    0.2,
    1.35,
    [0.6, 2.17, 3.74, 5.31].map((a) => a - t),
    14,
    0.35,
  );
  if (hi)
    turn(
      1.75,
      2.75,
      0.1,
      0.85,
      [0.9, 0.9 + PI].map((a) => a + 2 * t),
      12,
      0.2,
    );
  A.use('glow', { color: 'stand', strength: 0.06 }, () =>
    A.revolve(
      [
        [hi ? 1.2 : 2.7, 0.02],
        [4.95, 0.02],
        [4.95, 0.06],
        [hi ? 1.2 : 2.7, 0.06],
      ],
      { seg: 16 },
    ),
  );
  A.stone({ drift: [0, 0.9, 0] }, () =>
    A.loft(
      oct(1.42),
      [
        [0, 0.1, 0, 0.8],
        [0, 1],
        [0.18, 1.2, 1],
      ],
      {
        cap: [false, true],
        capPanel: [
          { m: 0.18, d: 0.2, s: 0.16, line: 0.3 },
          { m: 0.12, d: -0.05, fill: 'pyramid', apex: 0.5 },
        ],
      },
    ),
  );
}

// One short end: the split pier with the lift in its cut, two mantles, and a pair of fins standing clear of it.
function end(A, hi) {
  const F = X2 + PW / 2; // plane of the end wall
  A.mirror(() => {
    A.style({ block: 24 }, () => {
      A.stone({ drift: [0, 1, 0] }, () => mass(A, 17, 9.4, 10.3, { x: 10.9, y: 14.5, z: F - 5.15, c: 1 }));
      A.stone({ drift: [0, 1.6, 0] }, () => mass(A, 17, 15.35, 10.3, { x: 10.9, y: 25.4, z: F - 5.15, c: 1 }));
    });
    A.stone({ drift: [0, 1.25, 0] }, () =>
      A.at({ p: [10.9, 0, F - 5.15] }, () =>
        A.loft(
          rect(17, 10.3, 1),
          [
            [0.12, 24.1, 0, 0.6],
            [0, 24.17, 1],
            [0, 24.4],
            [-0.45, 24.7],
            [-0.5, 24.76, 1],
            [-0.5, 25.02],
            [-0.4, 25.14, 1],
          ],
          { cap: [true, true] },
        ),
      ),
    );
    A.stone({ drift: [0, 1, 0.8] }, () => lid(A, up(box(4.4, 15.2, 17, 23.6, 1.1), F + 0.9), 0.55, sunk(A, 0.8, 0.9, 1.35)));
    A.stone({ drift: [0, 1.6, 0.8] }, () => lid(A, up(box(4.4, 26, 17, 40.2, 1.1), F + 0.9), 0.55, sunk(A, 0.8, 1.2, 1.8)));
  });
  // the lift: a cut from floor to terrace, lit white because it goes up
  A.style({ color: 'rise' }, () => A.quad([-2.4, 14.5, F - 10], [2.4, 14.5, F - 10], [2.4, yT, F - 10], [-2.4, yT, F - 10], { glow: 0.5 }));
  A.use('light', { color: 'rise', strength: 0.4 }, () =>
    A.at({ p: [0, 0, X2 + 0.6] }, () =>
      A.loft(
        oct(1.75),
        [
          [0, yF],
          [0, yT - 0.1],
        ],
        { cap: [false, false] },
      ),
    ),
  );
  A.stone({ drift: [0, LIFT, 0] }, () =>
    A.at({ p: [0, 0, X2 + 0.3] }, () => A.lightSlab(rect(6, 4.2, 0.7), yT, yT + 0.12, { color: 'rise', strength: 0.16, border: 0.3 })),
  ); // the well is covered until the car comes
  A.mover('arch.lift', car, 1, (i, t, m, { w = 0 } = {}) => {
    const k = (t / 26 + 0.3) % 1,
      u = k < 0.4 ? k / 0.4 : k < 0.5 ? 1 : k < 0.9 ? (0.9 - k) / 0.4 : 0;
    m.makeTranslation(0, lerp(yF, yT - 0.08 + LIFT * far(w), u * u * (3 - 2 * u)), X2 + 0.6);
  });
  // its gate on the terrace: two small fins that lean apart, a line of the same white light on the inside
  if (hi)
    for (const s of [-1, 1])
      A.stone({ drift: [s * 0.4, LIFT + 0.1, 0] }, () =>
        A.at({ p: [s * 2.75, yT + 0.45, 42.6], rz: -s * 0.09 }, () => {
          A.at({ ry: -PI / 2 }, () =>
            A.extrude(
              [
                [0, 0],
                [1.9, 0],
                [2.1, 2.6],
                [1.5, 5.4],
                [0.95, 6.1],
                [0.35, 3.2],
              ],
              { depth: 0.75, b: 0.12 },
            ),
          );
          A.bar([-s * 0.38, 0.7, 1.05], [-s * 0.38, 4.4, 1.05], 0.24, { h: 0.06, color: 'rise', strength: 0.3 });
        }),
      );
  A.stairs({ w: 4.4, n: 5, rise: 0.4, run: 0.8, z: 59.2 });
  // the fins: four stones each on a plinth of two, the outer edge nearly straight, the inner one bending away from the building to meet it
  for (const s of [-1, 1])
    A.at({ p: [s * 11, 0, 56.6], ry: -PI / 2 }, () => {
      const lv = (m) => (hi ? { front: sunk(A, m, 0.55, 1.1), back: sunk(A, m, 0.55, 1.1), right: sunk(A, m, 0.55, 1.1) } : {});
      mass(A, 11.4, 2.6, 6.8, { x: 5.1, y: 0.3, c: 1.6, b: 0.2, panel: lv(0.55) });
      A.stone({ drift: [0, 0.3, 0] }, () => mass(A, 10.2, 2.4, 5.8, { x: 5.1, y: 3.2, c: 1.4, b: 0.2, taper: 0.4, panel: lv(0.5) }));
      fin(
        A,
        [
          [6, 0.5, 9.7, 4.4],
          ...(hi
            ? [
                [21, 1, 11.1, 4.2],
                [39, 3, 12.7, 3.8],
              ]
            : [[31, 1.8, 12.1, 4]]),
          [57.5, 7, 14.3, 3.2],
          [75.5, 14.1, 15.1, 1],
        ],
        1,
      );
    });
}
/** A tall fin of leaning stones in the xy plane, thin in z. rows from the ground up: [height, inner edge, outer edge, thickness]. */
function fin(A, rows, drift, { gap = 0.55, slot = 0.7 } = {}) {
  const n = rows.length - 1,
    plan = (r) => cut(r[1], r[2], -r[3] / 2, r[3] / 2, r[0], min(1.2, (r[2] - r[1]) * 0.2, r[3] * 0.28)),
    edge = [{ m: 0.4, d: 0.3, s: 0.2 }];
  for (let i = 0; i < n; i++) {
    const a = rows[i],
      b = rows[i + 1],
      g = gap / 2 / (b[0] - a[0]),
      q = (t) => a.map((v, k) => lerp(v, b[k], t)),
      tip = i === n - 1,
      lv = tip ? [{ m: 1.1, d: 0.2, s: 0.5 }] : sunk(A, 1, 1.3, 1.5);
    A.stone({ drift: [i * 0.55 * drift, (i + 1) * 0.6 * drift, 0] }, () => {
      between(A, plan(q(i ? g : 0)), plan(q(tip ? 1 : 1 - g)), {
        b: tip ? 0.07 : 0.2,
        panel: { front: lv, back: lv, ...(tip ? {} : { right: edge }) },
      });
      if (slot && i === n - 2)
        for (const z of [-1, 1]) {
          const p = (t) => {
            const r = q(t);
            return [lerp(r[1], r[2], 0.55), r[0], z * (r[3] / 2 - 0.2)];
          };
          A.bar(p(0.28), p(0.8), 0.5, { h: 0.12, color: 'stand', strength: slot });
        }
    });
  }
}

// Plan line of the entablature: forward over each coupled pair, back over the bays.
const LINE = (() => {
  const e = K + 1.4,
    f = [];
  for (const x of [-X2, -X1, X1, X2]) f.push([x - e, ZR], [x - e, ZC], [x + e, ZC], [x + e, ZR]);
  const g = f.slice(1, -1);
  return [...g, ...g.map(([x, z]) => [-x, -z])];
})();
function entablature(A, hi) {
  A.stone({ drift: [0, 0.5, 0] }, () => {
    A.entablature(LINE, D, { y: yE, rise: ORDERS.parted.rise, triglyphs: false, dentils: false, len: 15.4, strength: 0.3 });
    // the terrace: a floor in the middle, one at each side, and a well for each lift
    A.stone({ drift: [0, RISE + 0.4, 0] }, () => {
      const slab = (x, w, z, d) => mass(A, w, 1.3, d, { x, z, y: yT - 1.1, c: 0.6, panel: { top: [{ m: 0.8, d: 0.08, fret: 3.4 }] } });
      slab(0, 41.6, 0, 33);
      for (const s of [-1, 1]) {
        slab(s * 32.65, 23.1, 0, 33);
        for (const f of [-1, 1]) slab(s * 46.8, 4.6, f * 9.9, 13.2);
      }
    });
    // a parapet to lean on, in stones that leave gaps. On the axis it is open: a pane of hard light stands there, and a strip of it covers the joint below
    A.around(2, () =>
      A.stone({ drift: [0, RISE + 0.7, 0] }, () => {
        if (hi)
          A.run(
            [[2.5, ZR], ...LINE.slice(7, 21), [2.5, -ZR]],
            [
              [2.95, yT + 0.3],
              [3.45, yT + 0.3],
              [3.6, yT + 0.45],
              [3.6, yT + 0.9],
              [3.2, yT + 1.3],
              [2.95, yT + 1.3],
            ],
            { gap: 0.7, len: 6.6, closed: false, edges: [0, 1, 0, 1, 0, 0] },
          );
        if (hi) A.lightPane(up(box(-2.4, yT + 0.3, 2.4, yT + 1.3), ZR + 3.25), { strength: 0.3, border: 0.12, two: true });
        A.use('light', { color: 'stand', strength: 0.3 }, () =>
          A.quad([-0.5, yT + 0.06, 21.2], [0.5, yT + 0.06, 21.2], [0.5, yT + 0.06, 16.6], [-0.5, yT + 0.06, 16.6]),
        );
      }),
    );
  });
  const bar3 = (P) =>
    P.stone({ drift: [0, (0.5 + RISE) / D + 0.045, 0] }, () => {
      for (let i = -1; i <= 1; i++) P.block(0.115, 0.5, 0.16, { x: i * 0.15, b: 0, skip: [2, 4] });
    });
  const dent = (P) => P.stone({ drift: [0, (0.5 + RISE) / D + 0.09, 0] }, () => P.block(0.13, 0.17, 0.2, { b: 0, skip: [2, 4] }));
  const metope = (P) =>
    P.stone({ drift: [0, (0.5 + RISE) / D + 0.03, 0.05] }, () =>
      lid(P, up(box(-0.5, 0, 0.5, 0.44, 0.09), 0.03), 0.09, hi ? [{ m: 0.07, d: 0.03, s: 0.025, fill: 'pyramid', apex: 0.05 }] : [], {
        b: hi ? 0.02 : 0,
      }),
    );
  // triglyphs on one module of 3.5 m all round, right up to the outer corners, and metopes between them. The metope on every axis is missing
  LINE.forEach((p, i) => {
    const q = LINE[(i + 1) % LINE.length],
      L = Math.hypot(q[0] - p[0], q[1] - p[1]),
      out = [p, q].map((v) => Math.abs(v[1]) === ZC),
      [a, b] = out.map((o) => (o ? -0.1 : 0.8) * D),
      S = L - a - b,
      n = S < 3 ? 1 : round(S / 3.49) + 1,
      w = n > 1 ? S / (n - 1) : 0;
    A.at({ p: [(p[0] + q[0]) / 2, 0, (p[1] + q[1]) / 2], ry: Math.atan2(p[1] - q[1], q[0] - p[0]) }, () => {
      for (let j = 0; j < n; j++)
        A.place('arch.triglyph', bar3, { p: [n > 1 || out[0] ? j * w + a - L / 2 : L / 2 - b, yE + 0.79 * D, 0.4 * D], s: D });
      for (let j = 0; j < n - 1; j++)
        if (2 * j !== n - 2)
          A.place('arch.metope', metope, { p: [(j + 0.5) * w + a - L / 2, yE + 0.83 * D, 0.36 * D], s: [w - 0.44 * D - 0.2, D, D] });
      if (hi) {
        const [c, d] = out.map((o) => (o ? -0.6 : 0.78) * D),
          m = round((L - c - d) / 1.12);
        for (let j = 0; j < m; j++) A.place('arch.dentil', dent, { p: [c - L / 2 + ((j + 0.5) * (L - c - d)) / m, yE + 1.45 * D, 0.66 * D], s: D });
      }
    });
  });
}

// The attic: eight plates that hover over the terrace on sheets of light, four in the middle and four lower ones beside them. Between the
// two fronts an open court runs from end to end, where the lifts arrive. On the axis there is only sky. Eight keepers stand over the columns.
function attic(A, hi) {
  // a plate: body, base and cornice courses, coffers on its roof, and side(i, half width, distance, y0, y1) on each of its four faces, i = 0 toward +z
  const plate = (x0, x1, z0, z1, y1, c, n, drift, face) =>
    A.stone({ drift }, () =>
      A.at({ p: [(x0 + x1) / 2, 0, (z0 + z1) / 2] }, () => {
        const W = x1 - x0,
          B = z1 - z0,
          P = rect(W, B, c),
          y = y1 - 2.4,
          w = (W - 1.4) / n,
          m = round((B - 1.4) / w),
          d = (B - 1.4) / m;
        A.loft(
          P,
          [
            [1, yA, 0, 0.45],
            [0.92, yA + 0.1, 1, 0.35],
            [0, yA + 1.05, 1, 0.05],
            [0, y1 - 0.9],
          ],
          { cap: [true, true], capGlow: [0.4, 0] },
        );
        if (hi)
          A.run(
            P,
            [
              [-0.3, yA + 1.2],
              [0.55, yA + 1.2],
              [0.65, yA + 1.3],
              [0.65, yA + 2],
              [0.3, yA + 2.35],
              [-0.3, yA + 2.35],
            ],
            { gap: 0.36, edges: [0, 1, 0, 1, 0, 0] },
          );
        A.stone({ drift: [0, 0.5, 0] }, () =>
          A.run(
            P,
            hi
              ? [
                  [-0.3, y],
                  [0.45, y],
                  [0.55, y + 0.1],
                  [0.55, y + 0.45],
                  [1, y + 0.85],
                  [1.05, y + 0.92],
                  [1.05, y + 1.3],
                  [0.95, y + 1.4],
                  [-0.3, y + 1.4],
                ]
              : [
                  [-0.3, y],
                  [0.5, y],
                  [0.55, y + 0.45],
                  [1.05, y + 0.9],
                  [1.05, y + 1.4],
                  [-0.3, y + 1.4],
                ],
            { gap: 0.36, edges: hi ? [0, 1, 0, 0, 1, 0, 1, 0, 0] : [] },
          ),
        );
        for (let i = 0; i < n; i++)
          for (let j = 0; j < m; j++) {
            const x = (i - (n - 1) / 2) * w,
              z = (j - (m - 1) / 2) * d,
              u = w / 2 - 0.3,
              v = d / 2 - 0.3,
              t = y1 - 0.45;
            A.stone({ drift: [0, 0.6, 0] }, () =>
              lid(
                A,
                [
                  [x - u, t, z + v],
                  [x + u, t, z + v],
                  [x + u, t, z - v],
                  [x - u, t, z - v],
                ],
                0.5,
                hi
                  ? [
                      { m: 0.6, c: 1.3, d: 0.35, s: 0.3 },
                      { m: 0.5, d: -0.12, fill: 'pyramid', apex: 0.8 },
                    ]
                  : [{ m: 0.7, d: 0.35, s: 0.3, fill: 'pyramid', apex: 0.8 }],
                { glow: 0.3, b: hi ? 0.12 : 0 },
              ),
            );
          }
        for (let i = 0; i < 4; i++) A.at({ ry: (i * PI) / 2 }, () => face(i, (i % 2 ? B : W) / 2 - c, (i % 2 ? W : B) / 2, yA + 2.65, y - 0.3));
        A.stone({ drift: [0, -1.2, 0] }, () => A.lightSlab(rect(W - 3, B - 3, c), yA - 1.1, yA - 0.95, { strength: 0.2 })); // high enough to walk under
      }),
    );
  const row = (n, W, y0, y1, z, lv) => {
    const w = (2 * W + 0.6) / n;
    for (let i = 0; i < n; i++) {
      const x = (i - (n - 1) / 2) * w;
      A.stone({ drift: [0, 0.1, 0.5] }, () => lid(A, up(box(x - w / 2 + 0.3, y0, x + w / 2 - 0.3, y1), z + 0.55), 0.4, lv(min(w - 0.6, y1 - y0))));
    }
  };
  // the inscription: a strip cut from the tiling that paves the city, the same on both sides of the axis, never the same twice along it.
  // It is whole as long as w is not positive; past that the tiles that leave are not replaced
  const tiles = abTiles({ edge: hi ? 2.55 : 3.6, rMax: 20 }).filter((t) => t.w0 <= 0);
  const inscribe = (W, y0, y1, z, shift) => {
    const win = ccw(box(shift - W, y0, shift + W, y1, 1)),
      m = (y0 + y1) / 2;
    A.use('light', { color: 'cross', strength: 0.75 }, () =>
      A.face(
        up(
          win.map(([x, y]) => [x - shift, y]),
          z - 0.55,
        ),
      ),
    );
    for (const t of tiles) {
      const p = clip(
        t.corners.map(([x, v]) => [x, m - v]),
        win,
      );
      if (p.length < 3) continue;
      const q = inset2(p, 0.09),
        sq = t.kind === 'square';
      if (area2(q) < 0.3) continue;
      A.stone({ span: [t.w0, t.w1], drift: [0, 0, 0.5] }, () =>
        lid(
          A,
          up(
            q.map(([x, y]) => [x - shift, y]),
            z + (sq ? 0.12 : 0),
          ),
          0.5,
          hi && sq && area2(q) > 4
            ? [
                { m: 0.32, d: 0.14, s: 0.1 },
                { m: 0.16, d: -0.05, fill: 'pyramid', apex: 0.3 },
              ]
            : [],
          { b: hi ? 0.07 : 0, glow: 0.7 },
        ),
      );
    }
  };
  for (const s of [-1, 1])
    for (const f of [-1, 1]) {
      const out = f > 0 ? 0 : 2,
        flank = s > 0 ? 1 : 3,
        m = 9.7 * s * f;
      plate(
        s > 0 ? 0.8 : -18.6,
        s > 0 ? 18.6 : -0.8,
        f > 0 ? 6.6 : -20,
        f > 0 ? 20 : -6.6,
        67.4,
        2,
        3,
        [s * 0.35, 5.8, f * 0.6],
        (i, W, z, y0, y1) => {
          if (i === out)
            A.style({ color: 'cross' }, () => {
              A.stone({ drift: [0, 0.1, 0.4] }, () =>
                A.extrude(box(-7.95, y0, 7.95, y1), {
                  z0: z + 0.2,
                  depth: 0.75,
                  b: 0.12,
                  back: false,
                  holes: [box(-7.3, y0 + 0.65, 7.3, y1 - 0.65, 1)],
                }),
              );
              inscribe(7.3, y0 + 0.65, y1 - 0.65, z + 0.62, m);
            });
          else if (i === flank) row(1, W, y0, y1, z, (q) => coffer(A, q, { sunk: 0.8, rise: 0.12 }));
          else if (i % 2 === 0) row(2, W, y0, y1, z, () => sunk(A, 0.7, 1, 1.4));
        },
      );
      plate(
        s > 0 ? 21.9 : -43.6,
        s > 0 ? 43.6 : -21.9,
        f > 0 ? 12.6 : -20,
        f > 0 ? 20 : -12.6,
        63.6,
        1.6,
        3,
        [s * 1.2, 5.2, f * 0.6],
        (i, W, z, y0, y1) => {
          if (i === out) row(3, W, y0, y1, z, (q) => coffer(A, q, { light: 0.16, rise: 0.2, sunk: 1.1 }));
          else row(i % 2 ? 1 : 3, W, y0, y1, z, () => [{ m: 0.6, c: 1, d: 0.25 }]);
        },
      );
    }
  // shade for those who wait for a lift: the crystal plane tree of the avenues, in a stone of its own so that it rises with the floor
  const tree = (P) => P.stone({ drift: [0, LIFT / 8.5, 0] }, () => A.tree.call({ place: (_, build) => build(P) }, 1, [0, 0, 0], { seed: 1 }));
  if (hi) for (const s of [-1, 1]) for (const f of [-1, 1]) A.place('arch.tree', tree, { p: [s * 31, yT + 0.25, f * 6.4], ry: s + 2 * f, s: 8.5 });
  for (const x of [-X2, -X1, X1, X2])
    for (const f of [-1, 1]) {
      A.at({ p: [x, 0, f * 23.5], ry: f > 0 ? 0 : PI }, () =>
        A.stone({ drift: [0, 2.6, 0] }, () =>
          mass(A, 4.6, 1.6, 3.8, { y: yT + 0.5, c: 1, b: 0.12, panel: hi ? { front: [{ m: 0.3, c: 0.3, d: 0.14 }] } : {} }),
        ),
      );
      A.place('arch.keeper', keeper, { p: [x, yT + 2.4, f * 23.5], ry: f > 0 ? 0 : PI, s: 11.4 });
    }
}
// One of eight who wait over the columns: a body in three pieces, folded wings, a crystal for a head. 1 unit tall.
const keeper = (P) =>
  P.stone({ drift: [0, 0.26, 0] }, () => {
    const hi = P.detail > 0,
      robe = (poly, a, b, r0, r1) =>
        P.loft(
          poly,
          [
            [r0 * 0.93, a, 0, 0.5],
            [r0, a + 0.012, 1],
            [r1, b - 0.01],
            [r1 * 0.88, b, 1],
          ],
          { scale: true },
        );
    P.block(0.29, 0.045, 0.25, { c: 0.07, b: 0.01 });
    P.stone({ drift: [0, 0.015, 0] }, () => robe(hi ? fluted(1, 0.24, 0.4, 6) : oct(0.93), 0.06, 0.35, 0.122, 0.076));
    P.stone({ drift: [0, 0.03, 0] }, () => robe(oct(0.93), 0.366, 0.56, 0.09, 0.05));
    P.stone({ drift: [0, 0.045, 0] }, () =>
      P.hexa(
        [
          [-0.05, 0.578, 0.045],
          [0.05, 0.578, 0.045],
          [0.045, 0.578, -0.035],
          [-0.045, 0.578, -0.035],
        ],
        [
          [-0.092, 0.735, 0.075],
          [0.092, 0.735, 0.075],
          [0.085, 0.745, -0.045],
          [-0.085, 0.745, -0.045],
        ],
        { b: hi ? 0.012 : 0 },
      ),
    );
    P.stone({ drift: [0, 0.06, 0] }, () =>
      P.loft(oct(0.042), [
        [0, 0.758],
        [0.02, 0.8, 1],
      ]),
    );
    P.stone({ drift: [0, 0.1, 0] }, () => P.diamond({ h: 0.14, w: 0.072, d: 0.072, y: 0.885, z: 0.015, color: 'stand' }));
    for (const s of [-1, 1])
      for (const [d, L] of [
        [
          0.02,
          [
            [0.012, 0.7],
            [0.06, 0.74],
            [0.1, 0.65],
            [0.09, 0.4],
            [0.045, 0.1],
            [0.018, 0.22],
            [0, 0.5],
          ],
        ],
        [
          0.07,
          [
            [0.005, 0.72],
            [0.02, 0.8],
            [0.062, 1.02],
            [0.088, 0.95],
            [0.108, 0.8],
            [0.07, 0.758],
          ],
        ],
      ])
        P.stone({ drift: [s * 0.03, d, -0.01] }, () =>
          P.at({ p: [s * 0.095, 0, -0.04], ry: -s * 0.5 }, () =>
            P.extrude(
              L.map(([x, y]) => [s * x, y]),
              { depth: 0.036, b: hi ? 0.008 : 0 },
            ),
          ),
        );
  });

// The top: a pylon rises out of the court and carries the Victory of those who come home. Four fins fan out beside it like the horses of a quadriga.
function crown(A, hi) {
  const lv = sunk(A, 0.9, 1.3, 1.3),
    all = { front: lv, back: lv, left: lv, right: lv };
  A.stone({ drift: [0, 2.6, 0] }, () => mass(A, 11, 1.6, 9.4, { y: yT + 0.5, c: 2, b: 0.2 }));
  A.stone({ drift: [0, 3.4, 0] }, () => mass(A, 8.4, 8.4, 7.4, { y: yT + 2.45, c: 1.5, b: 0.2, taper: 0.2, panel: all }));
  A.stone({ drift: [0, 4.6, 0] }, () => mass(A, 7.8, 7.5, 6.8, { y: yT + 11.25, c: 1.5, b: 0.2, taper: 0.2, panel: all }));
  A.stone({ drift: [0, 5.8, 0] }, () =>
    A.loft(
      rect(7.6, 6.6, 1.5),
      [
        [0.2, 68.85, 0, 0.8],
        [0, 69, 1],
        [0, 69.4],
        [-0.8, 70.1],
        [-0.9, 70.2, 1],
        [-0.9, 70.9],
        [-0.7, 71.1, 1],
      ],
      { capGlow: [0.8, 0] },
    ),
  );
  joint(A, rect(6, 5, 1), yT + 1.9, yT + 2.6, { strength: 0.08 });
  joint(A, rect(6, 5, 1), yT + 10.7, yT + 11.4, { strength: 0.08 });
  joint(A, rect(5.4, 4.4, 1), 68.3, 69, { strength: 0.12 });
  A.place('arch.victory', janus, { p: [0, 71.45, 0], s: 15.5 });
  A.stone({ drift: [0, 4.4, 0] }, () =>
    A.mirror(() => {
      for (const [x, h, w, a] of [
        [7.4, 33.5, 4, 0.1],
        [12.4, 27.5, 3.3, 0.17],
      ]) {
        mass(A, w + 1.4, 1.4, 3.2, { x: x + w * 0.4, y: yT + 0.5, c: 0.7, b: 0.12 });
        A.at({ p: [x, yT + 2.2, 0], rz: -a }, () =>
          A.blade({ h, w, t: 1.4, cuts: [0, 0.34, 0.66, 1], lean: 0.1, slot: false, fret: hi ? 0.9 : 0, lit: 0, gap: 0.014, drift: 0.6 }),
        );
      }
    }),
  );
}
// She has two faces and one pair of wings, because she looks both ways: at the city, and at whoever comes home. Unit: her own height to the crown.
const janus = (P) => {
  const hi = P.detail > 0,
    n = hi ? 9 : 6,
    robe = (a, b, r0, r1, bow) =>
      P.loft(
        hi ? fluted(1, 0.2, 0.42, 8) : oct(0.93),
        [
          [r0 * 0.95, a, 0, 0.5],
          [r0, a + 0.01, 1],
          [lerp(r0, r1, 0.5) * bow, lerp(a, b, 0.5)],
          [r1, b - 0.008],
          [r1 * 0.92, b, 1, 0.4],
        ],
        { scale: true },
      );
  P.stone({ drift: [0, 0.46, 0] }, () => {
    robe(0, 0.17, 0.2, 0.155, 0.95);
    P.stone({ drift: [0, 0.02, 0] }, () => robe(0.184, 0.35, 0.15, 0.105, 0.94));
    P.stone({ drift: [0, 0.04, 0] }, () => robe(0.365, 0.5, 0.1, 0.064, 0.9));
    const chest = [{ m: 0.022, c: 0.02, d: 0.01, s: 0.008 }];
    P.stone({ drift: [0, 0.06, 0] }, () =>
      P.hexa(
        [
          [-0.056, 0.517, 0.044],
          [0.056, 0.517, 0.044],
          [0.056, 0.517, -0.044],
          [-0.056, 0.517, -0.044],
        ],
        [
          [-0.112, 0.675, 0.066],
          [0.112, 0.675, 0.066],
          [0.112, 0.675, -0.066],
          [-0.112, 0.675, -0.066],
        ],
        { b: 0.014, panel: hi ? { front: chest, back: chest } : {} },
      ),
    );
    P.stone({ drift: [0, 0.08, 0] }, () =>
      P.loft(oct(0.05), [
        [0.012, 0.692],
        [0, 0.705, 1],
        [0.012, 0.735],
        [0.022, 0.742, 1],
      ]),
    );
    P.stone({ drift: [0, 0.12, 0] }, () => P.diamond({ h: 0.16, w: 0.09, d: 0.09, y: 0.84, color: 'cross' }));
    for (const s of [-1, 1]) {
      const fan = (m, L0, L1, w0, w1, a0, a1, z, t) => {
        for (let i = 0; i < m; i++) {
          const k = i / (m - 1),
            a = lerp(a0, a1, k);
          P.stone({ drift: [s * (0.05 * cos(a) + 0.02), 0.05 * sin(a) + 0.02, z] }, () =>
            P.at({ p: [s * (0.105 + 0.02 * k), 0.655 - 0.17 * k, z], rz: s > 0 ? a : PI - a, rx: 0.2 * s, order: 'ZYX' }, () =>
              P.extrude(slat(lerp(L0, L1, k ** 1.6), lerp(w0, w1, k), s), { depth: t, b: 0.005 }),
            ),
          );
        }
      };
      fan(n, 0.75, 0.36, 0.088, 0.06, 1.34, -0.25, 0, 0.024);
      if (hi) for (const z of [-1, 1]) fan(5, 0.38, 0.22, 0.085, 0.06, 1.18, -0.05, z * 0.032, 0.016);
    }
  });
};

// The outer approach: two Vigils that look at whoever comes.
function approach(A) {
  for (const s of [-1, 1]) {
    A.at({ p: [s * 27, 0, -58] }, () => {
      mass(A, 9, 1.2, 9, { y: 0.35, c: 2.6 });
      joint(A, oct(3.8), 0.1, 0.4, { strength: 0.06 });
    });
    A.vigil(14, [s * 27, 1.8, -58], { ry: PI });
  }
}

// A lamp at a door: an amber crystal held between two ears, 3.8 m tall.
const lamp = (P) => {
  P.block(1.3, 0.4, 1.3, { c: 0.34, b: 0.06, y: 0.12 });
  P.stone({ drift: [0, 0.2, 0] }, () =>
    P.loft(
      oct(0.42),
      [
        [0.04, 0.7, 0, 1],
        [0, 0.78, 1, 0.6],
        [0.2, 2.1],
        [0.08, 2.3, 1],
      ],
      { capGlow: [1, 0.6] },
    ),
  );
  P.use('glow', { color: 'watch', strength: 0.3 }, () =>
    P.loft(
      oct(0.18),
      [
        [0, 0.5],
        [0, 0.72],
      ],
      { cap: [false, false] },
    ),
  );
  P.stone({ drift: [0, 0.4, 0] }, () => P.crystal({ h: 1.05, r: 0.2, y: 2.5, color: 'watch', strength: 0.8, skew: 0.03 }));
  for (const s of [-1, 1])
    P.stone({ drift: [s * 0.12, 0.3, 0] }, () =>
      P.extrude(
        [
          [0.3, 2.4],
          [0.46, 2.46],
          [0.6, 3],
          [0.52, 3.5],
          [0.4, 3.85],
          [0.38, 3.2],
        ].map(([x, y]) => [s * x, y]),
        { depth: 0.36, b: P.detail > 0 ? 0.05 : 0 },
      ),
    );
};
// The lift car: a floor, a roof, and crystal between them.
const car = (P) => {
  P.loft(rect(2.9, 2.9, 0.7), [
    [0.4, 0],
    [0, 0.1, 1],
    [0, 0.22],
    [0.06, 0.28, 1],
  ]);
  P.loft(rect(2.9, 2.9, 0.7), [
    [0.15, 2.7],
    [0, 2.8, 1],
    [0, 3.05],
    [0.5, 3.3, 1],
  ]);
  P.use('crystal', { color: 'rise', strength: 0.9 }, () =>
    P.loft(rect(2.4, 2.4, 0.6), [
      [0, 0.33],
      [0, 2.65],
    ]),
  );
};
