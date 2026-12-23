// The Castellum: where the aqueduct Aqua Lucida arrives and is shared out, as at Nimes.
// A triumphal arch without a keystone. Its axis is split from the basin to the sky, and nothing is built in the split: there the water goes up.
// Everywhere else it falls, each drop shorter than the last by the silver ratio. The aqueduct behind stands on nothing at all.
import { rect, oct, section, sectionEdges, doorShape, lerp, clamp, arc, rng, vec } from '../kit/solids.js';
import { ORDERS, ENTABLATURE } from '../kit/orders.js';

const { sin, cos, tan, PI, acos, asin, atan2, sqrt, hypot, max, min, round, exp } = Math,
  deg = PI / 180;
const D = 2.2,
  Y0 = 6.2,
  YE = Y0 + ORDERS.parted.h * D,
  YA = YE + ENTABLATURE.h * D,
  RISE = ORDERS.parted.rise * D; // the great order: 6.2, 23.8, 28.64
const S = 22.3,
  R = 10,
  ZA = -19.6; // springing, radius and centre of the apse
const L = [21.5, 8.57, 3.22, 1.0]; // the four levels of the water
const BAYS = [24.05, 36.75],
  SIDES = [1, -1];
const hue = (t) => {
    const k = clamp(t);
    return [lerp(58, 238, k), lerp(156, 251, k), lerp(148, 246, k)];
  },
  SEA = hue(0.1); // 0 clear water, 1 foam

// ------------------------------------------------------------------ local tools
const st = (A, dx, dy, dz, fn) => A.stone({ drift: [dx, dy, dz] }, fn);
const PANEL = (m, d = 0.3) => [
  { m, c: m, d },
  { m: m * 0.6, d: -d * 0.45 },
];

/** Cut-cornered block with every edge bevelled and relief on its faces. t: batter. panel, face: { front, back, left, right, top, bottom } */
function pier(A, w, h, d, { x = 0, y = 0, z = 0, c = 0.8, b = 0.13, t = 0, panel = {}, face = {} } = {}) {
  const B = rect(w, d, c),
    T = rect(w - 2 * t, d - 2 * t, c),
    id = { back: 1, right: 3, front: 5, left: 7, top: 8, bottom: 9 };
  const V = [...B.map(([X, Z]) => [x + X, y, z + Z]), ...T.map(([X, Z]) => [x + X, y + h, z + Z])],
    F = [...B.map((_, k) => [(k + 1) % 8, k, k + 8, ((k + 1) % 8) + 8]), [15, 14, 13, 12, 11, 10, 9, 8], [0, 1, 2, 3, 4, 5, 6, 7]];
  const pick = (o) =>
    Object.fromEntries(
      Object.keys(o)
        .filter((k) => o[k])
        .map((k) => [id[k], o[k]]),
    );
  A.solid(V, F, { b: A.detail ? b : 0, panel: pick(panel), face: pick(face) });
}
/** Six-sided stone between quads I and O, corners in the same order. The relief goes on I, the side that is looked at. */
function cut(A, I, O, { panel, side = 0.5, b = 0.08, glow = 0 } = {}) {
  const n = vec.cross(vec.sub(I[2], I[0]), vec.sub(I[3], I[1])),
    m = (q) => vec.mix(q[0], q[2], 0.5),
    g = { glow: side };
  if (vec.dot(n, vec.sub(m(I), m(O))) < 0) {
    I = [I[1], I[0], I[3], I[2]];
    O = [O[1], O[0], O[3], O[2]];
  }
  A.hexa([I[0], I[1], O[1], O[0]], [I[3], I[2], O[2], O[3]], {
    b,
    panel: { front: panel },
    face: { front: { glow }, left: g, right: g, top: g, bottom: g },
  });
}
/** n voussoirs between the angles from..to about [cx, y]; each is a stone. key: which one is a crystal. They rise by up, and open by dr[0] at the
 *  springing to dr[0] + dr[1] at the crown: never more than the wall over them makes room for, so they come apart without running into it. */
function arch(A, { cx = 0, y, r, t, z0, z1, n, from = 0, to = PI, key = -1, front, soffit, dr, up = 0, gap = 0.05, b = t * 0.045 }) {
  const w = (to - from) / n,
    P = (q, a, z) => [cx + cos(a) * q, y + sin(a) * q, z];
  for (let i = 0; i < n; i++) {
    const a = from + (i + gap) * w,
      c = from + (i + 1 - gap) * w,
      m = (a + c) / 2,
      k = i === key,
      r1 = r + t * (k ? 1.16 : 1),
      r0 = r - (k ? t * 0.1 : 0),
      f = k ? 0.12 : 0,
      o = dr[0] + dr[1] * sin(m);
    st(A, cos(m) * o, sin(m) * o + up, 0, () =>
      A.use(k ? 'crystal' : 'stone', k ? { color: 'stand', strength: 0.16 } : {}, () =>
        A.hexa(
          [P(r0, a, z1 + f), P(r1, a, z1 + f), P(r1, a, z0 - f), P(r0, a, z0 - f)],
          [P(r0, c, z1 + f), P(r1, c, z1 + f), P(r1, c, z0 - f), P(r0, c, z0 - f)],
          { b, panel: k ? {} : { front, left: soffit }, face: { top: { glow: 0.55 }, bottom: { glow: 0.55 } } },
        ),
      ),
    );
  }
}
/** Box without bevels, for what is too small or too far to show one. */
function box(A, x0, x1, y0, y1, z0, z1, { front = 1, back = 0, left = 1, right = 1, top = 0, bottom = 1, ...o } = {}) {
  const p = (x, y, z) => [x ? x1 : x0, y ? y1 : y0, z ? z1 : z0];
  if (front) A.quad(p(0, 0, 1), p(1, 0, 1), p(1, 1, 1), p(0, 1, 1), o);
  if (back) A.quad(p(1, 0, 0), p(0, 0, 0), p(0, 1, 0), p(1, 1, 0), o);
  if (left) A.quad(p(0, 0, 0), p(0, 0, 1), p(0, 1, 1), p(0, 1, 0), o);
  if (right) A.quad(p(1, 0, 1), p(1, 0, 0), p(1, 1, 0), p(1, 1, 1), o);
  if (top) A.quad(p(0, 1, 1), p(1, 1, 1), p(1, 1, 0), p(0, 1, 0), o);
  if (bottom) A.quad(p(0, 0, 0), p(1, 0, 0), p(1, 0, 1), p(0, 0, 1), o);
}
/** Triglyphs and dentils along an entablature line. They are cut into the stones they hang on, so that they travel with them. */
function teeth(A, line, d, y, rise) {
  A.run(line, null, {
    closed: false,
    each: (i, l) => {
      st(A, 0, rise * d, 0, () => {
        const n = max(1, round(l / (1.32 * d)));
        for (let j = 0; j < n; j++)
          for (const k of [-0.15, 0, 0.15]) {
            const x = ((j + 0.5) * l) / n - l / 2 + k * d;
            box(A, x - 0.06 * d, x + 0.06 * d, y + 0.79 * d, y + 1.31 * d, 0.3 * d, 0.48 * d, { bottom: 0, glow: 0.2 });
          }
      });
      if (A.detail)
        st(A, 0, (rise + 0.09) * d, 0, () => {
          const n = max(1, round(l / (0.29 * d)));
          for (let j = 0; j < n; j++) {
            const x = ((j + 0.5) * l) / n - l / 2;
            box(A, x - 0.075 * d, x + 0.075 * d, y + 1.47 * d, y + 1.65 * d, 0.5 * d, 0.76 * d);
          }
        });
    },
  });
}

// ------------------------------------------------------------------ water
/** A face of water whose foam and inner light run from corner to corner. The kit gives a face one colour, so its corners are repainted here. */
function wet(A, pts, foam, light, n) {
  A.use('water', {}, () => A.face(pts, { strength: light, normals: pts.map(() => n) }));
  const C = A.meshes.water.col,
    o = C.n - pts.length * 4;
  foam.forEach((f, i) => {
    const c = hue(f);
    for (let k = 0; k < 3; k++) C.a[o + i * 4 + k] = c[k];
  });
}
/** A falling sheet: behind, smooth dark water; before it tongues of the same water that whiten as they fall; then strands, foam and mist. Each tongue
 *  is tilted its own way, so that the sun picks out one here and one there. */
function fall(A, { x = 0, w, y0, y1, z, out = 1, seed = 1 }) {
  const Q = rng(seed),
    hi = A.detail > 0,
    H = y0 - y1,
    at = (X, s, o) => [x + X * (1 + 0.012 * s), y0 - (H + 0.15) * s * s, z + o + out * s],
    tilt = () => [(Q() - 0.5) * 0.9, 0.6 + 0.6 * Q(), 1];
  const rows = hi ? [0, 0.3, 0.55, 0.78, 0.92, 1] : [0, 0.6, 1],
    foam = (s) => -0.1 + 0.5 * s ** 1.5 + 0.42 * s ** 9,
    lit = (s) => 0.12 + 0.6 * s;
  for (let i = 0, n = round(w / (hi ? 1.7 : 3)); i < n; i++)
    for (let j = 1; j < rows.length; j++) {
      const a = rows[j - 1],
        b = rows[j],
        X = (i * w) / n - w / 2,
        Y = X + w / n;
      wet(
        A,
        [at(X, b, -0.1), at(Y, b, -0.1), at(Y, a, -0.1), at(X, a, -0.1)],
        [foam(b), foam(b), foam(a), foam(a)],
        [lit(b), lit(b), lit(a), lit(a)],
        [0, 0.9, 1],
      );
    }
  for (let X = -w / 2 + 0.05; X < w / 2 - 0.3;) {
    // tongues: they part from the sheet as a point of the same tone, and end torn and white
    const l = hi ? lerp(0.06, 0.3, Q() ** 1.7) : lerp(0.22, 0.9, Q() ** 1.6),
      c = min(X + l, w / 2 - l),
      s0 = Q() * 0.45,
      tear = lerp(0, 0.75, Q()),
      g = lerp(0.2, 0.75, Q()),
      N = tilt();
    const p = (u, v) => at(c + u * l * min(1, v * 3.2) ** 0.7 * (1 - tear * v ** 1.6), lerp(s0, 1, v), 0.04),
      f = (v) => lerp(foam(lerp(s0, 1, v)), 1, g * v ** 0.8),
      L = (v) => lit(lerp(s0, 1, v)) + 0.25 * v;
    for (let j = 1; j < rows.length; j++) {
      const a = rows[j - 1],
        b = rows[j];
      if (!a) wet(A, [p(-1, b), p(1, b), p(0, 0)], [f(b), f(b), f(0)], [L(b), L(b), L(0)], N);
      else wet(A, [p(-1, b), p(1, b), p(1, a), p(-1, a)], [f(b), f(b), f(a), f(a)], [L(b), L(b), L(a), L(a)], N);
    }
    X += l * 2 + Q() * (hi ? 0.3 : 1);
  }
  for (let i = 0, n = round(w * (hi ? 2.2 : 0.7)); i < n; i++) {
    // strands
    const c = (Q() - 0.5) * (w - 0.6),
      s0 = Q() * 0.6,
      s1 = lerp(0.8, 1, Q()),
      sm = lerp(s0, s1, 0.65),
      q = lerp(0.025, 0.08, Q()) * (hi ? min(1, 0.4 + H / 14) : 1.6),
      o = 0.15 + Q() * 0.25,
      v = (Q() - 0.5) * 0.3,
      N = tilt(),
      p = (d, s) => at(c + d + v * s, s, o);
    wet(A, [p(-q, sm), p(q, sm), p(0, s0)], [0.9, 0.9, 0.35], [1, 1, 0.5], N);
    wet(A, [p(0, s1), p(q, sm), p(-q, sm)], [1, 0.9, 0.9], 1, N);
  }
  // foam in flecks on the water it falls into; and mist, thin, brightest where the water lands, gone at the sides
  const Z = z + out,
    W = w / 2,
    X = [-1.06, -0.72, 0.72, 1.06],
    h = min(3.4, H * 0.7),
    y = y1 + 0.11;
  A.use('water', { color: hue(1), strength: 1 }, () => {
    for (let i = 0, n = round(w * (hi ? 2.4 : 0.4)); i < n; i++) {
      const c = x + (Q() - 0.5) * w,
        d = Z + Q() ** 2 * 1.6,
        a = lerp(0.12, 0.55, Q()) * (hi ? 1 : 1.5),
        b = a * lerp(0.1, 0.24, Q());
      A.quad([c - a, y, d], [c, y, d + b], [c + a, y, d], [c, y, d - b]);
    }
  });
  A.use('holo', { color: '#CFFBF1' }, () => {
    for (const [a, b, u, v, g] of [
      [0.7, 0.1, 0, h, 0.36],
      [1.5, 0.9, 0, h * 0.6, 0.36],
      [2.4, -0.1, 0.13, 0.13, 0.6],
    ])
      for (let i = 0; i < 3; i++) {
        const p = x + W * X[i],
          q = x + W * X[i + 1],
          l = i ? g : 0,
          r = i < 2 ? g : 0;
        A.quad([p, y1 + u, Z + a], [q, y1 + u, Z + a], [q, y1 + v, Z + b], [p, y1 + v, Z + b], { strength: u === v ? [0, 0, r, l] : [l, r, 0, 0] });
      }
  });
}
/** A slab the water steps down on: hovering stone, chamfered below, wet on top up to its front lip. */
function slab(A, poly, wet, y, t, dy) {
  st(A, 0, dy, 0, () =>
    A.loft(
      poly,
      [
        [0.9, y - t, 0, 0.8],
        [0, y - t + 0.8, 1, 0.45],
        [0, y - 0.12],
        [0.1, y - 0.02, 1],
      ],
      { capGlow: [0.75, 0] },
    ),
  );
  A.use('water', { color: SEA, strength: 0.8 }, () =>
    A.loft(
      wet,
      [
        [0, y - 0.03],
        [0, y + 0.06],
      ],
      { cap: [false, true] },
    ),
  );
}
/** Water between two stones is moved by both: every ring of it has its own drift, so it stretches and never tears. lift(s): how far it rises there. */
const hold = (A, dy, pivot) => {
  let id;
  A.stone({ drift: [0, dy, 0], pivot }, () => {
    id = A.cur;
  });
  return id;
};
const tie = (A, a, b) => {
  const S = A.meshes.water.sid;
  [a, a, b, b].forEach((id, i) => {
    S.a[S.n - 4 + i] = id;
  });
};
/** A strand of water along at(s), r(s) thick, three-sided so that it glints. h: horizontal, across the plane it moves in. */
function strand(P, at, r, n, h, color, lift = () => 0) {
  const R = [];
  for (let i = 0; i <= n; i++) {
    const s = i / n,
      d = vec.norm(vec.sub(at(min(1, s + 0.01)), at(max(0, s - 0.01)))),
      v = vec.cross(d, h),
      c = at(s);
    R.push(
      [0, 1, 2].map((k) => {
        const a = (k * PI * 2) / 3;
        return c.map((e, j) => e + (h[j] * cos(a) + v[j] * sin(a)) * r(s));
      }),
    );
  }
  const H = R.map((_, i) => hold(P, lift(i / n), at(i / n)));
  P.use('water', { color, strength: 1 }, () => {
    for (let i = 0; i < n; i++)
      for (let k = 0; k < 3; k++) {
        P.quad(R[i][k], R[i][(k + 1) % 3], R[i + 1][(k + 1) % 3], R[i + 1][k]);
        tie(P, H[i], H[i + 1]);
      }
  });
}
/** Water handed through the air from p to q: two strands wound round each other, that thin out and come apart as they fall. */
function stream(A, p, q, r = 0.2, up = [0, 0]) {
  const x = q[0] - p[0],
    z = q[2] - p[2],
    l = hypot(x, z),
    h = [z / l, 0, -x / l],
    two = A.detail > 0;
  for (let k = 0; k < (two ? 2 : 1); k++)
    strand(
      A,
      (s) => {
        const a = s * 0.55 * l + k * PI,
          o = two ? r * (0.55 + 1.1 * s * s) : 0;
        return [p[0] + x * s + h[0] * cos(a) * o, p[1] + (q[1] - p[1]) * s * s + sin(a) * o, p[2] + z * s + h[2] * cos(a) * o];
      },
      (s) => r * (two ? 1 : 1.5) * lerp(1, 0.4, s),
      two ? max(8, round(l * 0.8)) : 5,
      h,
      hue(k ? 0.95 : 0.7),
      (s) => lerp(...up, s),
    );
}
// ------------------------------------------------------------------ shared shapes of the fountain
/** On small machines a column is its outline: the same parts and gaps, eight broad flutes. */
const plain = (order) => (P) => {
  const H = ORDERS[order].h,
    two = order === 'parted',
    y1 = H - (two ? 0.98 : 0.52),
    star = Array.from({ length: 16 }, (_, i) => [sin((i * PI) / 8) * (i % 2 ? 0.43 : 0.5), cos((i * PI) / 8) * (i % 2 ? 0.43 : 0.5)]);
  P.loft(
    oct(0.68),
    [
      [0, 0],
      [0, 0.17],
      [0.12, 0.34],
      [0.07, 0.47],
    ],
    { cap: [false, true], capGlow: [0, 1] },
  );
  P.use('glow', { strength: 1 }, () =>
    P.loft(
      oct(0.33),
      [
        [0, 0.47],
        [0, 0.66],
      ],
      { cap: [false, false] },
    ),
  );
  st(P, 0, 0.17, 0, () =>
    P.loft(
      star,
      [
        [1, 0.65, 0, 0.35],
        [0.98, lerp(0.65, y1, 0.4)],
        [0.835, y1, 0, two ? 0.35 : 0],
      ],
      { scale: true, capGlow: [1, two ? 1 : 0] },
    ),
  );
  if (!two) {
    st(P, 0, 0.17, 0, () => {
      P.loft(
        oct(0.42),
        [
          [0, y1],
          [-0.2, y1 + 0.3],
        ],
        { cap: [false, false] },
      );
      P.block(1.34, 0.21, 1.34, { y: y1 + 0.31, b: 0 });
    });
    return;
  }
  P.use('glow', { strength: 1 }, () =>
    P.loft(
      oct(0.27),
      [
        [0, y1],
        [0, y1 + 0.18],
      ],
      { cap: [false, false] },
    ),
  );
  st(P, 0, 0.34, 0, () => {
    P.loft(
      oct(0.4),
      [
        [0, y1 + 0.17],
        [-0.05, y1 + 0.33],
      ],
      { capGlow: [1, 0] },
    );
    P.mirror(() =>
      P.extrude(
        [
          [0.07, 0.74],
          [0.6, 0.74],
          [0.83, 0.58],
          [0.88, 0.32],
          [0.74, 0.12],
          [0.55, 0.2],
          [0.63, 0.44],
          [0.07, 0.52],
        ].map(([x, y]) => [x, y + y1]),
        { depth: 0.98, b: 0 },
      ),
    );
    P.block(1.7, 0.16, 1.24, { y: H - 0.16, b: 0 });
  });
};
const column = (A, order, d, p, ry = 0) => (A.detail ? A.column(order, d, p, { ry }) : A.place('castellum.' + order, plain(order), { p, ry, s: d }));
/** A twisted column of water between the heights y0 and y1: r(s) is its radius, turns how often it winds. */
function twist(P, y0, y1, z, r, turns, n, { k = 5, lift = () => 0 } = {}) {
  const R = (i, j) => {
      const s = i / n,
        q = r(s) * (j % 2 ? 0.66 : 1),
        a = (j * PI) / k + turns * 2 * PI * s;
      return [sin(a) * q, lerp(y0, y1, s), z + cos(a) * q];
    },
    H = Array.from({ length: n + 1 }, (_, i) => hold(P, lift(i / n), [0, lerp(y0, y1, i / n), z]));
  for (let j = 0; j < 2 * k; j++)
    P.use('water', { color: hue(j % 2 ? 0.34 : 0.92), strength: 1 }, () => {
      for (let i = 0; i < n; i++) {
        P.face([R(i, j), R(i, j + 1), R(i + 1, j + 1), R(i + 1, j)]);
        tie(P, H[i], H[i + 1]);
      }
    });
}
const flame = (P) =>
  twist(P, 0, 1, 0, (s) => 0.13 * (1 - s) ** 0.8 * (1 + 1.1 * exp(-s * 14)) + 0.004, 1.1, P.detail ? 9 : 5, { k: 4, lift: () => 0.37 });
const jet = (P) => {
  const n = P.detail ? 10 : 6;
  for (const k of P.detail ? [0, 1] : [0])
    strand(
      P,
      (s) => [k * 0.09 * s, 1.3 + (4.9 - k * 0.5) * s * (1.06 - s), -(2.7 - k * 0.3) * s],
      (s) => lerp(0.026, 0.008, s) * (P.detail ? 1 : 1.6),
      n,
      [-1, 0, 0],
      hue(0.85),
    );
};
const pedestal = (P) => {
  const p = P.detail ? PANEL(0.4, 0.2) : null;
  P.block(4.3, 1.5, 4.3, { y: 0.1, c: 0.8, b: 0.12 });
  st(P, 0, 0.12, 0, () => pier(P, 3.6, 3.4, 3.6, { y: 1.72, c: 0.45, panel: { front: p, left: p, right: p }, face: { bottom: { glow: 0.6 } } }));
  st(P, 0, 0.24, 0, () =>
    P.loft(rect(4.2, 4.2, 0.7), [
      [0.35, 5.24, 0, 0.5],
      [0, 5.5, 1],
      [0, 5.95],
      [0.1, 6.05, 1],
    ]),
  );
};
const lamp = (P) => {
  P.block(1.4, 0.5, 1.4, { c: 0.32, b: 0.06 });
  st(P, 0, 0.3, 0, () =>
    P.loft(
      oct(0.46),
      [
        [0.06, 0.7, 0, 1],
        [0, 0.8, 1, 0.6],
        [0.16, 2.3],
        [0.02, 2.6, 1],
      ],
      { capGlow: [1, 1] },
    ),
  );
  P.use('glow', { color: 'watch', strength: 0.5 }, () =>
    P.loft(
      oct(0.18),
      [
        [0, 0.5],
        [0, 0.72],
      ],
      { cap: [false, false] },
    ),
  );
  st(P, 0, 0.6, 0, () => P.crystal({ h: 1.4, r: 0.34, y: 2.85, color: 'watch', strength: 0.9, skew: 0.03 }));
};
// a bowl that nothing holds: radius 1, rim at y = 0. up: how it drifts, so that it stays clear of the roof below it
const bowl =
  (up = 0) =>
  (P) =>
    st(P, 0, up, 0, () => {
      P.loft(
        oct(1),
        [
          [0.62, -0.42, 0, 0.7],
          [0.5, -0.36, 1],
          [0.1, -0.13],
          [0, -0.09, 1],
          [0, 0],
          [0.05, 0.025, 1],
          [0.16, 0.025],
          [0.2, -0.04, 1],
        ],
        { cap: [true, false], capGlow: [1, 0] },
      );
      P.use('water', { color: SEA, strength: 1 }, () =>
        P.loft(
          oct(0.81),
          [
            [0, -0.03],
            [0, -0.02],
          ],
          { cap: [false, true] },
        ),
      );
      st(P, 0, -0.1, 0, () =>
        P.loft(
          oct(0.3),
          [
            [0.12, -0.72],
            [0, -0.64, 1],
            [0, -0.52],
            [0.05, -0.49, 1, 0.8],
          ],
          { capGlow: [0.5, 1] },
        ),
      );
      P.use('glow', { strength: 0.7 }, () =>
        P.loft(
          oct(0.13),
          [
            [0, -0.5],
            [0, -0.41],
          ],
          { cap: [false, false] },
        ),
      );
    });
// an end pavilion: the ring street goes in at one arch and out at the other. A stepped roof, one course of it crystal, and a bowl that hovers over it
const pavilion = (P) => {
  const hi = P.detail > 0,
    f = { bottom: { glow: 0.6 } };
  P.loft(rect(14.6, 14.6, 2.8), [
    [0.1, 0.08, 0, 0.7],
    [0, 0.16, 1],
    [0, 0.38],
    [0.08, 0.46, 1],
  ]);
  st(P, 0, 0.1, 0, () =>
    P.loft(
      rect(13.4, 13.4, 2.4),
      [
        [0.1, 0.5, 0, 0.7],
        [0, 0.58, 1],
        [0, 0.8],
        [0.08, 0.88, 1],
      ],
      { capPanel: hi ? [{ m: 0.7, d: 0.05, fret: 1.3, lit: 0.1 }] : null },
    ),
  );
  for (const x of SIDES)
    for (const z of SIDES) {
      P.block(3.9, 0.9, 3.9, { x: x * 4.6, z: z * 4.6, y: 0.95, c: 0.7, b: 0.12 });
      st(P, 0, 0.25, 0, () => P.style({ block: 16 }, () => pier(P, 3.3, 7.8, 3.3, { x: x * 4.6, z: z * 4.6, y: 2.05, c: 0.55, face: f })));
      st(P, 0, 0.45, 0, () =>
        P.at({ p: [x * 4.6, 0, z * 4.6] }, () =>
          P.loft(rect(3.8, 3.8, 0.65), [
            [0.3, 10.05, 0, 0.6],
            [0, 10.25, 1],
            [0, 10.5],
            [0.1, 10.6, 1],
          ]),
        ),
      );
      st(P, x * 0.15, 0.8, z * 0.15, () => pier(P, 2.5, 3.5, 2.5, { x: x * 5, z: z * 5, y: 10.9, c: 0.45 }));
    }
  P.around(4, () =>
    P.at({ p: [0, 0, 5] }, () => {
      arch(P, {
        y: 10.8,
        r: 2.95,
        t: 0.95,
        z0: -1.1,
        z1: 1.35,
        n: hi ? 9 : 5,
        key: hi ? 4 : 2,
        up: 0.45,
        dr: [0.07, 0.3],
        front: hi ? [{ m: 0.14, c: 0.14, d: 0.06 }] : null,
        b: hi ? 0.04 : 0,
      });
      const q = 4.15,
        x = 3.55,
        a = acos(x / q);
      st(P, 0, 0.8, 0, () => P.extrude([[x, 14.4], [-x, 14.4], ...arc(0, 10.8, q, PI - a, a, hi ? 6 : 4)], { depth: 2, b: hi ? 0.1 : 0 }));
    }),
  );
  const ceil = (y) => rect(7.2, 7.2).map(([a, b]) => [a, y, -b]);
  st(P, 0, 1.1, 0, () =>
    P.hexa(ceil(14.2), ceil(15.1), {
      b: hi ? 0.1 : 0,
      panel: {
        bottom: [
          { m: 0.6, c: 1.3, d: 0.4, line: 0.8, color: 'watch' },
          { m: 0.5, d: 0.2, fill: 'pyramid', apex: 0.7 },
        ],
      },
    }),
  );
  P.run(
    rect(11.6, 11.6, 1.7),
    [
      [-2, 14.75],
      [0.75, 14.75],
      [1.05, 15.1],
      [1.05, 15.6],
      [1.5, 15.9],
      [1.5, 16.3],
      [-2, 16.3],
    ],
    { gap: 0.25, lift: 1.1, edges: [0, 1, 0, 1, 0, 0, 0] },
  );
  const p = hi
      ? [
          { m: 0.24, c: 0.3, d: 0.12 },
          { m: 0.16, d: -0.05 },
        ]
      : null,
    step = (w, y, h, c, dy, panel) =>
      st(P, 0, dy, 0, () => pier(P, w, h, w, { y, c, b: 0.12, panel: { front: panel, left: panel, right: panel, back: panel }, face: f }));
  step(11.4, 16.55, 1.55, 2.2, 1.5, p);
  step(6.2, 19.5, 1.25, 1.2, 2.6, p);
  st(P, 0, 1.9, 0, () => {
    P.use('crystal', { color: 'stand', strength: 0.22 }, () =>
      P.loft(
        rect(8, 8, 1.6),
        [
          [0, 18.3],
          [0.7, 19.3],
        ],
        { cap: [false, true] },
      ),
    );
    for (const x of SIDES)
      for (const z of SIDES)
        P.at({ p: [x * 3.55, 18.3, z * 3.55], ry: atan2(x, z) }, () =>
          P.hexa(
            [
              [-0.9, 0, 0.75],
              [0.9, 0, 0.75],
              [0.9, 0, -0.4],
              [-0.9, 0, -0.4],
            ],
            [
              [-0.75, 1.02, 0.05],
              [0.75, 1.02, 0.05],
              [0.75, 1.02, -0.9],
              [-0.75, 1.02, -0.9],
            ],
            { b: hi ? 0.08 : 0 },
          ),
        );
  });
};

export function build(A) {
  const hi = A.detail > 0;
  // ================================================================ the great bay
  // Two piers, an arch whose keystone is missing, a conch of coffers that radiates from the spot where the water goes up.
  A.mirror(() => {
    A.style({ block: 24 }, () => {
      pier(A, 9.7, 2.9, 8.4, { x: 14.75, y: 0, z: -17.7, c: 1.1 });
      st(A, 0, 0.35, 0, () => pier(A, 9.2, 8.6, 7.5, { x: 14.8, y: 3.25, z: -17.7, c: 0.9 }));
      st(A, 0, 0.75, 0, () => pier(A, 9.2, 8.5, 7.5, { x: 14.8, y: 12.25, z: -17.7, c: 0.9 }));
      const q = 12.75;
      st(A, 0.25, 1.5, 0, () =>
        A.extrude([[19.4, 22.55], [19.4, 35.6], [1.35, 35.6], ...arc(0, S, q, acos(1.35 / q), 0.02, hi ? 10 : 6)], {
          z0: -21.4,
          depth: 7.4,
          b: 0.16,
        }),
      );
    });
    st(A, 0, 1.1, 0, () =>
      A.at({ p: [14.8, 0, -17.7] }, () =>
        A.loft(rect(10, 8.3, 1), [
          [0.45, 21.05, 0, 0.5],
          [0, 21.4, 1],
          [0, 21.9],
          [0.15, 22.05, 1],
        ]),
      ),
    );
    const C = (s, line) => [
      { m: s * 0.09, c: s * 0.2, d: s * 0.09, line },
      { m: s * 0.1, d: s * 0.05, fill: 'pyramid', apex: s * 0.13 },
    ];
    for (const [z0, z1, k] of [
      [-16.15, -13.1, 1],
      [-19.4, -16.45, 0],
    ])
      arch(A, {
        y: S,
        r: R,
        t: 2.3,
        z0,
        z1,
        n: 8,
        from: 0.6 * deg,
        to: 84.5 * deg,
        front:
          k && hi
            ? [
                { m: 0.22, c: 0.3, d: 0.16 },
                { m: 0.2, d: -0.07 },
              ]
            : null,
        soffit: hi ? C(1.7, 0) : [{ m: 0.2, c: 0.3, d: 0.15 }],
        up: 0.9,
        dr: [0.12, 0.55],
        gap: 0.045,
      });
    const th = [0.03, 0.4, 0.74, 1.02, 1.23],
      n = 4,
      w = (84.5 * deg) / n,
      P = (a, t, r) => [cos(a) * cos(t) * r, S + sin(a) * cos(t) * r, ZA - sin(t) * r];
    // the conch is lit by what goes up in it: white, strongest over the water
    A.use('stone', { color: 'rise' }, () => {
      for (let i = 0; i < n; i++)
        for (let j = 0; j < 4; j++) {
          const a = (i + 0.04) * w,
            c = (i + 0.96) * w,
            p = th[j] + 0.012,
            q = th[j + 1] - 0.012,
            Q = (r) => [P(a, p, r), P(c, p, r), P(c, q, r), P(a, q, r)];
          const m = P((a + c) / 2, (p + q) / 2, 1),
            s = 3.5 * cos((p + q) / 2),
            glow = lerp(1, 0.45, sin((a + c) / 2) * cos((p + q) / 2));
          const panel = [
            { m: s * 0.1, c: s * 0.22, d: s * 0.11, line: hi ? 0.45 : 0, glow },
            { m: s * 0.1, d: s * 0.05, fill: 'pyramid', apex: s * 0.13 },
          ];
          st(A, m[0] * 0.7, (m[1] - S) * 0.7 + 0.9, (m[2] - ZA) * 0.7, () => cut(A, Q(R), Q(R + 1), { panel, glow }));
        }
    });
    // light in the joints, and in the middle where they meet
    A.use('glow', { color: 'rise', strength: 0.2 }, () => {
      for (let i = 0; i < 4; i++)
        for (let j = 0; j < 3; j++) {
          const a = i * 22.5 * deg,
            c = a + 22.5 * deg,
            p = j * 0.42,
            q = p + 0.42;
          A.quad(P(c, p, 11.3), P(a, p, 11.3), P(a, q, 11.3), P(c, q, 11.3));
        }
      A.face([
        [0, S, -30.35],
        ...arc(0, S, 3.5, PI * 0.47, 0, 4)
          .reverse()
          .map(([x, y]) => [x, y, -30.35]),
      ]);
    });
  });
  // the wall behind the falling water, the upper pool, and the mouth it is filled from
  A.style({ block: 20, ao: 0.6, strength: 0.8 }, () => {
    for (let i = 0; i < 3; i++) box(A, -9.9, 9.9, 8.4 + i * 4.1, 12.2 + i * 4.1, -18, -16.4 - i * 0.35, { left: 0, right: 0, glow: 0.35 });
  });
  A.use('glow', { strength: 0.35 }, () => box(A, -9.9, 9.9, 8.4, 20.6, -18, -17.3, { left: 0, right: 0, bottom: 0 }));
  const apse = (r, z) => [[-r, z], [r, z], ...arc(0, 0, r, 0, PI, 10).map(([x, y]) => [x, ZA - y])];
  st(A, 0, 0.1, 0, () =>
    A.loft(
      apse(9.75, -13.75),
      [
        [0.6, 20.3, 0, 0.6],
        [0, 20.8, 1],
        [0, 21.3],
        [0.12, 21.42, 1],
      ],
      { capGlow: [0.5, 0] },
    ),
  );
  A.use('water', { color: SEA, strength: 0.9 }, () =>
    A.loft(
      apse(9.55, -13.5),
      [
        [0, 21.3],
        [0, L[0]],
      ],
      { cap: [false, true] },
    ),
  );
  A.use('stone', { color: 'rise' }, () =>
    st(A, 0, 0.9, 0.5, () =>
      A.extrude(arc(0, S, 2.55, 0, PI, hi ? 10 : 6), {
        z0: -29.6,
        depth: 0.7,
        b: 0.12,
        back: false,
        panel: [
          { m: 0.3, d: 0.16, line: 0.5 },
          { m: 0.3, d: -0.1, fill: 'pyramid', apex: 0.5 },
        ],
      }),
    ),
  );
  // the water that goes up: a twisted column of it, in the one place where a column may not stand, out through the eye and over its lip
  A.stone({ span: [-0.62, 9] }, () => {
    twist(A, L[0] - 0.05, 46.3, ZA, (s) => 0.66 + 2.4 * exp(-s * 15) + 0.85 * s ** 14, 2.4, hi ? 26 : 13, { lift: (s) => lerp(0.1, 2.1, s) });
    st(A, 0, 2.1, 0, () =>
      A.at({ p: [0, 0, ZA] }, () =>
        A.use('water', { color: hue(1), strength: 1 }, () =>
          A.revolve(
            [
              [0.1, 46.3],
              [1.35, 46.3],
              [2.1, 46.05],
              [2.5, 45.2],
              [2.2, 45.2],
              [1.7, 45.8],
              [0.1, 46],
            ],
            { seg: hi ? 14 : 8 },
          ),
        ),
      ),
    );
  });
  // the keystone is not lost. The water has lifted it out of the arch, into the split of the pediment
  st(A, 0, 14.6, -1.2, () =>
    A.use('crystal', { color: 'stand', strength: 0.6 }, () => {
      const q = (w, y, d) =>
        [
          [-w, y, d],
          [w, y, d],
          [w, y, -d],
          [-w, y, -d],
        ].map(([x, Y, z]) => [x, Y, z - 15.9]);
      A.hexa(q(0.93, 46.75, 1.7), q(1.3, 50.3, 1.8), { b: 0.16 });
    }),
  );

  // ================================================================ the cascade
  const over = (dy, o) => st(A, 0, dy, 0, () => fall(A, o)); // a fall goes where its lip goes
  over(0.1, { w: 18.8, y0: L[0], y1: L[1], z: -13.55, out: 1.3, seed: 3 });
  slab(
    A,
    [
      [-9.7, -16.8],
      [9.7, -16.8],
      [9.7, -11.2],
      [8.2, -9.7],
      [-8.2, -9.7],
      [-9.7, -11.2],
    ],
    [
      [-9.2, -16.4],
      [9.2, -16.4],
      [9.2, -11.2],
      [7.7, -9.6],
      [-7.7, -9.6],
      [-9.2, -11.2],
    ],
    L[1],
    1.7,
    0.15,
  );
  over(0.15, { w: 15.4, y0: L[1], y1: L[2], z: -9.62, out: 1.1, seed: 5 });
  slab(
    A,
    [
      [-11, -12.6],
      [11, -12.6],
      [11, -8.3],
      [13.6, -5.7],
      [13.6, -4.6],
      [12.2, -3.2],
      [-12.2, -3.2],
      [-13.6, -4.6],
      [-13.6, -5.7],
      [-11, -8.3],
    ],
    [
      [-10.6, -12.2],
      [10.6, -12.2],
      [10.6, -8.1],
      [13.1, -5.6],
      [13.1, -4.5],
      [11.8, -3.1],
      [-11.8, -3.1],
      [-13.1, -4.5],
      [-13.1, -5.6],
      [-10.6, -8.1],
    ],
    L[2],
    1.6,
    0.1,
  );
  over(0.1, { w: 23.6, y0: L[2], y1: L[3], z: -3.12, out: 0.8, seed: 7 });
  for (const s of SIDES)
    for (const c of BAYS) {
      const x = s * c,
        f = (q) => q.map(([a, b]) => [x + a, b]);
      slab(
        A,
        f([
          [-4.2, -19.4],
          [4.2, -19.4],
          [4.2, -14.6],
          [3.2, -13.6],
          [-3.2, -13.6],
          [-4.2, -14.6],
        ]),
        f([
          [-3.1, -19.2],
          [3.1, -19.2],
          [3.1, -13.5],
          [-3.1, -13.5],
        ]),
        L[1],
        1.2,
        0.15,
      );
      over(0.15, { x, w: 6.2, y0: L[1], y1: L[2], z: -13.52, out: 1, seed: c });
      slab(
        A,
        f([
          [-3.3, -14.2],
          [3.3, -14.2],
          [3.3, -9.3],
          [4.7, -7.9],
          [4.7, -6.8],
          [3.8, -5.9],
          [-3.8, -5.9],
          [-4.7, -6.8],
          [-4.7, -7.9],
          [-3.3, -9.3],
        ]),
        f([
          [-3, -14],
          [3, -14],
          [3, -9.1],
          [4.3, -7.8],
          [4.3, -6.7],
          [3.4, -5.8],
          [-3.4, -5.8],
          [-4.3, -6.7],
          [-4.3, -7.8],
          [-3, -9.1],
        ]),
        L[2],
        1.4,
        0.1,
      );
      over(0.1, { x, w: 6.8, y0: L[2], y1: L[3], z: -5.82, out: 0.7, seed: c + 1 });
    }

  // ================================================================ the wings: two arched bays each side
  A.mirror(() => {
    A.style({ block: 20 }, () => {
      for (const [y, h, d, dy] of [
        [0, 3.4, 5, 0],
        [3.7, 3.7, 4.6, 0.3],
      ])
        st(A, 0, dy, 0, () => pier(A, 24.9, h, d, { x: 32.45, y, z: -17.6, c: 0.7 }));
      for (const x of [30.4, 43.1]) {
        st(A, 0, 0.6, 0, () => pier(A, 3.7, 7.4, 4.1, { x, y: 7.8, z: -17.5, c: 0.5, face: { bottom: { glow: 0.5 } } }));
        st(A, 0, 0.85, 0, () => pier(A, 3.7, 7.6, 4.1, { x, y: 15.6, z: -17.5, c: 0.5, face: { bottom: { glow: 0.5 } } }));
      }
    });
    for (const c of BAYS) {
      for (const s of SIDES) {
        st(A, 0, 0.5, 0, () => pier(A, 1.05, 6, 3.3, { x: c + s * 3.75, y: 8.8, z: -17.4, c: 0.2, b: 0.08 }));
        st(A, 0, 0.65, 0, () => A.block(1.35, 0.55, 3.7, { x: c + s * 3.65, y: 15, z: -17.4, b: 0.09 }));
      }
      arch(A, {
        cx: c,
        y: 15.75,
        r: 3.2,
        t: 1.05,
        z0: -19.1,
        z1: -15.5,
        n: 9,
        key: 4,
        up: 0.7,
        dr: [0.08, 0.24],
        front: hi ? [{ m: 0.15, c: 0.16, d: 0.07 }] : null,
      });
      const q = 4.55,
        x = 4.35,
        a = acos(x / q);
      st(A, 0, 1, 0, () =>
        A.style({ block: 20 }, () =>
          A.extrude([[c + x, 23.3], [c - x, 23.3], ...arc(c, 15.75, q, PI - a, a, hi ? 8 : 5)], { z0: -19.3, depth: 3.6, b: 0.12 }),
        ),
      );
      st(A, 0, 1, 0.45, () =>
        A.at({ p: [c, 21.85, -15.3] }, () =>
          A.extrude(rect(5.6, 2.3, 0.6), {
            z0: 0,
            depth: 0.5,
            b: 0.08,
            back: false,
            panel: [
              { m: 0.25, c: 0.35, d: 0.14 },
              { m: 0.2, d: -0.05, fret: 0.7, lit: 0.1 },
            ],
          }),
        ),
      );
    }
  });

  // ================================================================ the great order: Parted, on pedestals that stand in the water
  for (const s of SIDES)
    for (const [x, z] of [
      [13.5, -10.9],
      [17.7, -10.9],
      [30.4, -12.4],
      [43.1, -12.4],
    ]) {
      A.place('castellum.pedestal', pedestal, { p: [s * x, 0, z] });
      column(A, 'parted', D, [s * x, Y0, z]);
    }
  A.mirror(() => {
    const line = [
        [13.5, -13.8],
        [13.5, -10.9],
        [17.7, -10.9],
        [17.7, -12.4],
        [43.1, -12.4],
        [43.1, -15.2],
      ],
      back = [
        [45, -15.4],
        [45, -19.6],
        [20.2, -19.6],
      ];
    A.entablature(line, D, { y: YE, closed: false, rise: ORDERS.parted.rise, len: 12.7, triglyphs: false, dentils: false });
    teeth(A, line, D, YE, ORDERS.parted.rise);
    for (let i = 0; i < 5; i++) {
      // the soffit between the columns and the wall
      const q = (y) =>
        [
          [-2.1, -13.45],
          [2.1, -13.45],
          [2.1, -15.3],
          [-2.1, -15.3],
        ].map(([x, z]) => [21.9 + i * 4.45 + x, y, z]);
      st(A, 0, RISE, 0, () =>
        A.hexa(q(24.3), q(24.9), {
          b: hi ? 0.07 : 0,
          panel: {
            bottom: [
              { m: 0.25, c: 0.35, d: 0.18, line: hi ? 0.6 : 0 },
              { m: 0.2, d: 0.1 },
            ],
          },
        }),
      );
    }
    // the crowning courses go on round the flank and the back; the aqueduct picks them up at the same height
    A.run(
      back,
      [
        [-1, 23.7],
        [0.1, 23.7],
        [0.3, 24],
        [0.3, 25.4],
        [-1, 25.4],
      ],
      { closed: false, gap: 0.3, len: 8, lift: RISE },
    );
    A.run(
      back,
      [
        [-1.4, 26.6],
        [0.2, 26.6],
        [0.6, 27],
        [0.6, 27.6],
        [1.3, 28],
        [1.3, 28.4],
        [1.1, 28.64],
        [-1.4, 28.64],
      ],
      { closed: false, gap: 0.3, len: 8, lift: RISE * 1.25, edges: [0, 1, 0, 1, 0, 1, 0, 0] },
    );
    A.use('light', { strength: 0.8 }, () =>
      A.run(
        back,
        [
          [-0.5, 25.4],
          [-0.1, 25.4],
          [-0.1, 26.6],
          [-0.5, 26.6],
        ],
        { closed: false, gap: 0, lift: RISE },
      ),
    );
    // attic of the wing
    const y = YA + 0.35,
      f = { bottom: { glow: 0.5 } };
    for (const c of BAYS)
      st(A, 0, RISE * 1.7, 0, () =>
        pier(A, 8.4, 2.9, 3.8, {
          x: c,
          y,
          z: -17.4,
          c: 0.6,
          panel: {
            front: [
              { m: 0.42, c: 0.6, d: 0.22 },
              { m: 0.3, d: -0.08, fret: 0.8, lit: 0.12 },
            ],
          },
          face: f,
        }),
      );
    for (const x of [30.4, 43.1])
      st(A, 0, RISE * 1.7, 0, () =>
        pier(A, 3.4, 2.9, 4.9, { x, y, z: -17, c: 0.5, panel: { front: PANEL(0.4, 0.2), right: x > 40 ? PANEL(0.5, 0.2) : null }, face: f }),
      );
    A.run(
      [
        [20.6, -14.9],
        [44.6, -14.9],
        [44.6, -19.6],
        [20.6, -19.6],
      ],
      [
        [-1.5, y + 3.2],
        [0.1, y + 3.2],
        [0.4, y + 3.5],
        [0.4, y + 3.9],
        [0.85, y + 4.2],
        [0.85, y + 4.55],
        [-1.5, y + 4.55],
      ],
      { closed: false, gap: 0.3, len: 12.5, lift: RISE * 1.7 + 0.4, edges: [0, 1, 0, 1, 0, 0, 0] },
    );
    // the channel on the roof
    st(A, 0, RISE * 1.7 + 0.4, 0, () =>
      A.use('water', { color: SEA, strength: 1 }, () => box(A, 20.8, 41, y + 3.4, y + 4.2, -18.2, -16.3, { front: 0, left: 0, bottom: 0, top: 1 })),
    );
    st(A, 0, 1.8, 0, () => A.block(5, 1, 4, { x: 43.1, y: y + 4.85, z: -17.2, c: 0.9, b: 0.12 }));
    st(A, 0.6, 1.9, 0, () => pier(A, 2.6, 0.9, 2, { x: 20.5, y: 37.1, z: -20.2, c: 0.3, b: 0.08 })); // the spout that fills it
  });

  // ================================================================ the attic: signs on two slabs that hover, and a pediment that stops short of its apex
  const perms = [];
  (function go(p, r) {
    if (!r.length) perms.push(p);
    r.forEach((v, i) =>
      go(
        [...p, v],
        r.filter((_, j) => j !== i),
      ),
    );
  })([], [0, 1, 2, 3]);
  A.mirror((m) => {
    st(A, 0.25, 1.9, 0, () =>
      A.style({ block: 24 }, () =>
        pier(A, 7.4, 3.1, 11.6, { x: 15.75, y: 35.95, z: -20.1, c: 0.8, panel: { front: PANEL(0.55, 0.25) }, face: { bottom: { glow: 0.5 } } }),
      ),
    );
    // each sign is a way across a tesseract in four steps, one step in each direction of the city. There are twenty-four; twelve are here, twelve on the other side
    for (const [z, ry, k] of [
      [-13.6, 0, 0],
      [-26.6, PI, 12],
    ])
      st(A, 0.4, 1.8, ry ? -1 : 1, () =>
        A.at({ p: [6.6, 37.5, z], ry }, () => {
          A.extrude(rect(9.8, 3.7, 0.85), {
            z0: -0.6,
            depth: 1.2,
            b: 0.12,
            back: false,
            panel: [{ m: 0.38, c: 0.5, d: 0.25, s: 0.18, fill: 'none' }],
          });
          A.style({ strength: 0, ao: 0.55 }, () => A.face(rect(9, 2.9, 0.8).map(([u, v]) => [u, v, 0.345])));
          A.use('glow', { color: 'stand', strength: 0.8 }, () => {
            for (let i = 0; i < 6; i++) glyph(A, perms[k + (m > 0 ? 6 + i : 5 - i)], 0.86, (i - 2.5) * 1.45 * (ry ? -1 : 1), 0, 0.42, ry ? -m : m);
          });
        }),
      );
    A.use('light', { strength: 0.7 }, () => box(A, 1.7, 11.5, 35.9, 39.2, -15, -14.5, { left: 0, right: 0, bottom: 0 }));
    const top = [
      [2.1, -14.1],
      [19.7, -14.1],
      [19.7, -26.4],
      [4.8, -26.4],
    ];
    st(A, 0.5, 2.2, 0, () => {
      A.run(
        top,
        [
          [-2.6, 39.4],
          [0.1, 39.4],
          [0.45, 39.75],
          [0.45, 40.2],
          [1.15, 40.6],
          [1.15, 40.95],
          [1, 41.1],
          [-2.6, 41.1],
        ],
        { closed: false, gap: 0.35, edges: [0, 1, 0, 1, 0, 1, 0, 0] },
      );
      if (hi)
        A.run(top.slice(0, 3), null, {
          closed: false,
          each: (i, l) => {
            const n = round(l / 1.25);
            for (let j = 0; j < n; j++) {
              const x = ((j + 0.5) * l) / n - l / 2;
              box(A, x - 0.28, x + 0.28, 39.78, 40.4, 0.3, 1.02);
            }
          },
        });
    });
    // the split pediment: wedges under a raking cornice, each a little farther from the last
    const slope = 22.5 * deg,
      up = (x) => 41.45 + (20.6 - x) * tan(slope);
    [
      [14.6, 18.4],
      [9.4, 14.3],
      [4.9, 9.0],
    ].forEach(([x0, x1], i) => {
      st(A, 0.5 + 0.1 * i, 2.5 + 0.35 * i, 0, () =>
        A.extrude(
          [
            [x0, 41.4 + 0.12 * i],
            [x1, 41.4 + 0.12 * i],
            [x1, up(x1)],
            [x0, up(x0)],
          ],
          {
            z0: -17,
            depth: 2.9,
            b: 0.12,
            panel: [
              { m: 0.4, c: 0.5, d: 0.24 },
              { m: 0.3, d: -0.1, fret: 1, lit: 0.1 },
            ],
          },
        ),
      );
      const l = (x) => (20.9 - x) / cos(slope),
        g = 0.25 + 0.16 * i;
      st(A, 0.4 + 0.25 * i, 2.9 + 0.55 * i, 0, () =>
        A.at({ p: [20.9, 41.7 + g, -14.1], rz: -slope }, () => {
          A.beam(
            [
              [-3.1, 0],
              [0.1, 0],
              [0.4, 0.3],
              [0.4, 0.62],
              [1.05, 0.95],
              [1.05, 1.3],
              [0.9, 1.45],
              [-3.1, 1.45],
            ],
            -l(x0 - 0.1),
            -l(x1 + (i ? 0 : 1.9)),
            { edges: [0, 1, 0, 1, 0, 1, 0, 0] },
          );
          if (hi) for (let q = l(x1) + 0.7; q < l(x0) - 0.3; q += 1.25) box(A, -q - 0.27, -q + 0.27, 0.3, 0.76, 0.35, 0.92);
        }),
      );
    });
    // a slab hangs off the flank
    st(A, 1.2, 1.9, 0, () =>
      A.at({ p: [20.2, 32.3, -20.4], ry: PI / 2 }, () =>
        A.extrude(rect(8.6, 4.6, 1.1), {
          z0: 0,
          depth: 0.8,
          b: 0.12,
          panel: [
            { m: 0.55, c: 0.7, d: 0.24 },
            { m: 0.4, d: -0.08, fret: 1.1, lit: 0.12 },
          ],
        }),
      ),
    );
    for (const z of [-19.8, -24])
      st(A, 0, 2.2, 0, () =>
        A.block(8.6, 1, 3.9, {
          x: 13.2,
          y: 40.3,
          z,
          c: 0.8,
          b: 0.12,
          panelTop: [
            { m: 0.4, c: 0.6, d: -0.25 },
            { m: 0.5, d: 0.2, fill: 'pyramid', apex: 0.9 },
          ],
        }),
      );
  });
  // the castellum itself: a round basin at the end of the channel. Ten outlets in its wall, as at Nimes; the hole in the middle is the eye. Its tower is split too
  A.at({ p: [0, 0, ZA] }, () => {
    A.style({ block: 20 }, () =>
      A.revolve(
        [
          [5.6, 35],
          [6.9, 35],
          [6.9, 43],
          [6.4, 43.4],
          [5.6, 43.4],
        ],
        { a0: 0.26, a1: 2 * PI - 0.26, seg: hi ? 14 : 8, edges: [0, 0, 1, 0, 0] },
      ),
    );
    A.use('light', { color: 'rise', strength: 0.6 }, () =>
      A.face(
        [
          [-1.8, 32.6, -1],
          [1.8, 32.6, -1],
          [1.8, 43.6, -1],
          [-1.8, 43.6, -1],
        ],
        { edge: 0.35 },
      ),
    );
    for (let i = 0; i < 10; i++) {
      const a = (i + 0.5) * 36 * deg;
      if (cos(a) < -0.8) continue;
      st(A, sin(a) * 0.4, 2.1, cos(a) * 0.4, () =>
        A.revolve(section(5.3, 6.9, 43.8, 46, 0.14), { a0: a - 0.27, a1: a + 0.27, seg: 2, edges: sectionEdges }),
      );
    }
    st(A, 0, 2.1, 0, () =>
      A.use('water', { color: SEA, strength: 1 }, () =>
        A.revolve(
          [
            [1.6, 45.2],
            [5.35, 45.2],
            [5.35, 44.6],
            [1.6, 44.6],
          ],
          { seg: hi ? 16 : 10 },
        ),
      ),
    );
    st(A, 0, 2.1, 0, () => A.revolve(section(1.3, 1.7, 44.2, 45.45, 0.07), { seg: hi ? 12 : 8, edges: sectionEdges }));
    // the back: the apse shows itself as a half-round tower with a stepped roof. It stands a hand's breadth off the great piers, and what lights the conch
    // shows in that joint; the impost of the great arch goes on round it, and there is light in the bed joints
    const a = { a0: PI * 0.551, a1: PI * 1.449, seg: hi ? 9 : 6, edges: sectionEdges };
    A.style({ block: 24 }, () => {
      for (const [y0, y1, r, d] of [
        [0, 3, 13.2, 0],
        [3.35, 12, 12.7, 0.35],
        [12.45, 20.75, 12.7, 0.8],
        [22.35, 25.9, 12.7, 1.25],
      ])
        st(A, 0, d, 0, () => A.revolve(section(11.7, r, y0, y1, 0.15), a));
    });
    st(A, 0, 1.1, 0, () =>
      A.revolve(
        [
          [11.7, 21.05],
          [12.75, 21.05],
          [13.2, 21.4],
          [13.2, 21.9],
          [13.05, 22.05],
          [11.7, 22.05],
        ],
        { a0: PI * 0.567, a1: PI * 1.433, seg: a.seg, edges: [0, 1, 0, 1, 0, 0] },
      ),
    );
    A.use('glow', { strength: 0.3 }, () => {
      for (const [y0, y1, d] of [
        [2.9, 3.45, 0.15],
        [11.9, 12.55, 0.55],
        [20.65, 22.45, 1.1],
      ])
        st(A, 0, d, 0, () =>
          A.revolve(
            [
              [11.8, y0],
              [12.1, y0],
              [12.1, y1],
              [11.8, y1],
            ],
            { ...a, edges: null },
          ),
        );
    });
    st(A, 0, 1.65, 0, () =>
      A.revolve(
        [
          [11, 26],
          [11.95, 26],
          [11.95, 26.6],
          [12.9, 26.6],
          [13.3, 27],
          [13.3, 27.6],
          [14, 28],
          [14, 28.4],
          [13.8, 28.64],
          [11, 28.64],
        ],
        { ...a, edges: [0, 0, 0, 1, 0, 1, 0, 1, 0, 0] },
      ),
    );
    st(A, 0, 1.45, 0, () =>
      A.use('light', { strength: 0.8 }, () =>
        A.revolve(
          [
            [12, 25.8],
            [12.5, 25.8],
            [12.5, 26.7],
            [12, 26.7],
          ],
          { ...a, edges: null },
        ),
      ),
    );
    st(A, 0, 1.9, 0, () => {
      for (const [r0, r, y] of [
        [9.5, 12.6, 29],
        [7.5, 10.6, 31],
        [5.2, 8.8, 32.8],
      ])
        A.revolve(section(r0, r, y, y + 1.7, 0.12), a);
    });
  });
  // at the back, under the channel, the keeper's door: six metres high, with the only warm light on this side
  A.at({ p: [0, 0, -32.9], ry: PI }, () => {
    A.block(9.4, 0.4, 3.4, { y: 0.12, z: 1.6, c: 0.8, b: 0.08 });
    st(A, 0, 0.1, 0, () => A.block(8, 0.4, 2.5, { y: 0.62, z: 1.2, c: 0.6, b: 0.08 }));
    A.mirror(() => {
      st(A, 0.3, 0.15, 0.3, () =>
        pier(A, 1.5, 6.2, 1.7, { x: 2.7, y: 1.12, z: 0.95, c: 0.3, b: 0.08, panel: { front: PANEL(0.24, 0.12) }, face: { bottom: { glow: 0.6 } } }),
      );
      st(A, 0.4, 0.5, 0.3, () => A.block(2.1, 0.5, 2.2, { x: 2.7, y: 7.5, z: 0.95, b: 0.08 }));
    });
    st(A, 0, 0.9, 0.4, () =>
      A.extrude(
        [
          [-4.2, 8.2],
          [4.2, 8.2],
          [4.2, 9.2],
          [2.2, 10],
          [-2.2, 10],
          [-4.2, 9.2],
        ],
        {
          z0: 0,
          depth: 1.9,
          b: 0.1,
          back: false,
          panel: [
            { m: 0.24, c: 0.3, d: 0.12 },
            { m: 0.12, d: -0.04 },
          ],
        },
      ),
    );
    A.lightPane(
      doorShape(3.7, 6.3, { y: 1.05 }).map(([x, y]) => [x, y, 0.45]),
      { color: 'stand', strength: 0.75, border: 0.22 },
    );
    A.use('glow', { color: 'watch', strength: 0.5 }, () => A.quad([-1.5, 7.42, 0.7], [1.5, 7.42, 0.7], [1.5, 7.6, 0.7], [-1.5, 7.6, 0.7]));
  });
  for (const s of SIDES) A.place('castellum.lamp', lamp, { p: [s * 6.4, 0.1, -35.2] });
  for (const s of SIDES) {
    A.place(
      'castellum.plinth',
      (P) => {
        P.block(4.2, 1, 3.6, { c: 0.8, b: 0.1 });
      },
      { p: [s * 15.6, YA + 0.15, -11.2] },
    );
    A.victory(7.8, [s * 15.6, YA + 1.2, -11.1]);
  }

  // ================================================================ the basin: two steps up, a rim to sit on, ten outlets to drink from
  const pool = [
      [46, -13.6],
      [46, 6],
      [32, 20],
      [-32, 20],
      [-46, 6],
      [-46, -13.6],
    ],
    O = { closed: false, edges: [0, 1, 0, 1, 0, 1, 0] };
  A.use('water', { color: '#2FA899', strength: 0.55 }, () =>
    A.loft(
      [[46.1, -20], ...pool.slice(0, 5).map(([x, z]) => [x * 1.002, z * 1.005]), [-46.1, -20]],
      [
        [0, 0.5],
        [0, L[3]],
      ],
      { cap: [false, true] },
    ),
  );
  A.run(
    pool,
    [
      [0, 0.98],
      [1.15, 0.98],
      [1.27, 1.1],
      [1.27, 1.3],
      [1.15, 1.42],
      [0.1, 1.42],
      [0, 1.32],
    ],
    { ...O, gap: 0.14, len: 5.2, lift: 0.03 },
  );
  A.run(
    pool,
    [
      [0.2, 0.3],
      [1.05, 0.3],
      [1.05, 0.88],
      [0.2, 0.88],
    ],
    { closed: false, gap: 0.3, len: 26 },
  );
  A.use('glow', { strength: 0.45 }, () =>
    A.run(
      pool,
      [
        [0.3, 0.86],
        [0.9, 0.86],
        [0.9, 1],
        [0.3, 1],
      ],
      { closed: false, gap: 0.3 },
    ),
  );
  A.use('glow', { strength: 0.3 }, () =>
    A.run(
      pool,
      [
        [-0.12, 0.96],
        [0, 0.96],
        [0, 1.06],
        [-0.12, 1.06],
      ],
      { closed: false, gap: 0.3 },
    ),
  );
  A.run(
    pool,
    [
      [1.35, 0.52],
      [4.5, 0.52],
      [4.62, 0.62],
      [4.62, 0.78],
      [4.5, 0.88],
      [1.35, 0.88],
    ],
    { ...O, gap: 0.12, len: 8, lift: 0.08 },
  );
  A.run(
    pool,
    [
      [1.35, 0.08],
      [5.7, 0.08],
      [5.82, 0.18],
      [5.82, 0.34],
      [5.7, 0.44],
      [1.35, 0.44],
    ],
    { ...O, gap: 0.12, len: 11 },
  );
  // the ring street crosses the pool on stepping stones; the middle one is light, because the axis is never built on
  for (let i = -10; i <= 10; i++) {
    if (!i) {
      A.lightSlab(rect(3.4, 3, 0.7), 1.32, 1.46, { strength: 0.95, border: 0.35 });
      continue;
    }
    st(A, 0, 0.03, 0, () =>
      A.at({ p: [i * 4.35, 0, 0] }, () =>
        A.loft(
          rect(3, 2.8, 0.7),
          [
            [0.35, 1.1, 0, 0.9],
            [0, 1.2, 1, 0.5],
            [0, 1.4],
            [0.07, 1.47, 1],
          ],
          { capGlow: [1, 0], capPanel: hi ? [{ m: 0.32, c: 0.32, d: 0.05 }] : null },
        ),
      ),
    );
  }
  // a step up to the rim, and over it
  for (const s of SIDES) st(A, 0, 0.1, 0, () => A.block(1.3, 0.3, 4.4, { x: s * 48.1, y: 0.94, c: 0.3, b: 0.06 }));
  A.use('glow', { strength: 0.4 }, () => box(A, -44, 44, 0.9, 1.05, -0.4, 0.4, { left: 0, right: 0, bottom: 0, top: 1, front: 0 }));

  // ================================================================ quadrants and pavilions
  quadrants(A, hi);
  for (const s of SIDES) A.place('castellum.pavilion', pavilion, { p: [s * 59, 0, 0] });
  // the water is handed on through the air: from the urn on the wing to the bowl on the pavilion, then down three bowls into the basin
  const B = [
      [47.5, 10.6, 9.5, 3],
      [39.5, 7.3, 14, 2.6],
      [31.5, 4.4, 14.6, 2.2],
    ],
    Y1 = YA + 8.8,
    T = 23.2;
  for (const s of SIDES) {
    B.forEach(([x, y, z, r], i) => {
      A.place('castellum.bowl', bowl(), { p: [s * x, y, z], s: r });
      const [X, Y, Z, q] = B[i + 1] || [25.5, L[3], 12.5, 0],
        dx = X - x,
        dz = Z - z,
        l = hypot(dx, dz);
      stream(A, [s * (x + (dx / l) * r * 0.9), y - 0.02, z + (dz / l) * r * 0.9], [s * (X - (dx / l) * q * 0.35), Y - 0.02, Z - (dz / l) * q * 0.35]);
    });
    A.place('castellum.urn', bowl(0.75), { p: [s * 43.1, Y1, -17.2], s: 3.2 });
    A.place('castellum.flame', flame, { p: [s * 43.1, Y1 - 0.1, -17.2], s: 6.5 });
    A.place('castellum.bowl.high', bowl(1.2), { p: [s * 59, T, 0], s: 2.7 });
    stream(A, [s * 21.9, 37.9, -20.2], [s * 25.4, YA + 4.6, -17.3], 0.24, [1.9, 1.74]);
    stream(A, [s * 45.2, Y1, -15], [s * 58.4, T, -0.7], 0.25, [2.4, 3.24]);
    stream(A, [s * 57.2, T, 1.7], [s * 48.3, 10.6, 8.6], 0.2, [3.24, 0]);
  }
  for (const s of SIDES)
    for (const [x, z] of [
      [36.4, 21.2],
      [51, 6.8],
    ])
      A.place('castellum.lamp', lamp, { p: [s * x, 0.88, z] });
  // ten, as many as the outlets at Nimes. The joint on the axis stays dry
  for (const s of SIDES) for (let i = 1; i < 6; i++) A.place('castellum.jet', jet, { p: [(s * i * 64) / 12, 0, 20.3] });

  movers(A);
  aqueduct(A, hi);
  A.mark('eye', [0, 45.5, ZA]);
  A.mark('pool', [0, 1.5, 0]);
  A.mark('gap', [0, 45.5, -230]);
}

/** A path of four steps, one in each direction of the city; their order is the sign. The strokes do not touch. */
function glyph(A, order, u, x, y, z, m) {
  let p = [x - 0.5 * u * m, y - 1.207 * u];
  const w = 0.17 * u,
    e = 0.14,
    dot = (q, r) => A.quad([q[0], q[1] - r, z], [q[0] + r, q[1], z], [q[0], q[1] + r, z], [q[0] - r, q[1], z]);
  dot(p, 0.17 * u);
  for (const k of order) {
    const a = (k * PI) / 4,
      c = cos(a) * m,
      s = sin(a),
      q = [p[0] + c * u, p[1] + s * u],
      P = (t, g) => [lerp(p[0], q[0], t) - s * w * g, lerp(p[1], q[1], t) + c * w * g, z];
    A.quad(P(e, -0.5), P(1 - e, -0.5), P(1 - e, 0.5), P(e, 0.5));
    p = q;
  }
  dot(p, 0.17 * u);
}

// The two low colonnades: Seated order towards the water, piers behind, and on the roof the channel that feeds the pavilions.
function quadrants(A, hi) {
  const d = 1.2,
    y = 0.9,
    Y = y + ORDERS.seated.h * d,
    r0 = 12.2,
    r1 = 16.2,
    n = 6,
    w = PI / 2 / n,
    cx = 45,
    cz = -6.5,
    k = tan(w / 2);
  for (const s of SIDES)
    for (let i = 1; i < n; i++) {
      const a = i * w;
      column(A, 'seated', d, [s * (cx + sin(a) * r0), y, cz - cos(a) * r0], s * (PI - a));
    }
  A.mirror(() => {
    for (let i = 0; i < n; i++)
      A.at({ p: [cx, 0, cz], ry: PI - (i + 0.5) * w }, () => {
        const g = 0.12,
          m = { miter: [k, k] },
          run = (sec, dy, o = {}) => st(A, 0, dy, 0, () => A.beam(sec, g / 2, -g / 2, { ...m, ...o }));
        run(
          [
            [r0 - 1.5, 0.1],
            [r1 + 1.4, 0.1],
            [r1 + 1.5, 0.2],
            [r1 + 1.5, 0.76],
            [r1 + 1.38, 0.88],
            [r0 - 1.38, 0.88],
            [r0 - 1.5, 0.76],
            [r0 - 1.5, 0.2],
          ],
          0,
          { edges: [0, 1, 0, 1, 0, 1, 0, 1] },
        );
        if (i)
          st(A, 0, 0.3, 0, () =>
            A.at({ ry: w / 2 }, () => {
              pier(A, 1.5, 7.6, 1.5, { y: 1, z: r1, c: 0.25, b: 0.06 });
              A.block(1.8, 0.5, 1.8, { y: 8.75, z: r1, b: 0.06 });
            }),
          );
        for (const r of [r0, r1])
          run(
            [
              [r - 0.55, Y],
              [r + 0.55, Y],
              [r + 0.55, Y + 0.38],
              [r + 0.62, Y + 0.42],
              [r + 0.62, Y + 0.86],
              [r - 0.62, Y + 0.86],
              [r - 0.62, Y + 0.42],
              [r - 0.55, Y + 0.38],
            ],
            0.25,
          );
        const q = (r, u) => [u * (r * k - 0.12), 0, r],
          lo = [q(r1 - 0.7, -1), q(r1 - 0.7, 1), q(r0 + 0.7, 1), q(r0 + 0.7, -1)];
        st(A, 0, 0.3, 0, () =>
          A.hexa(
            lo.map(([a, , c]) => [a, Y + 0.45, c]),
            lo.map(([a, , c]) => [a, Y + 0.95, c]),
            {
              b: hi ? 0.06 : 0,
              panel: {
                bottom: [
                  { m: 0.35, c: 0.5, d: 0.2, line: hi ? 0.6 : 0 },
                  { m: 0.3, d: 0.12, fill: 'pyramid', apex: 0.35 },
                ],
              },
            },
          ),
        );
        A.use('light', { strength: 0.85 }, () => {
          for (const [r, s] of [
            [r0 - 0.35, -1],
            [r1 + 0.35, 1],
          ])
            A.beam(
              s > 0
                ? [
                    [r - 0.2, Y + 0.95],
                    [r, Y + 0.95],
                    [r, Y + 1.55],
                    [r - 0.2, Y + 1.55],
                  ]
                : [
                    [r, Y + 0.95],
                    [r + 0.2, Y + 0.95],
                    [r + 0.2, Y + 1.55],
                    [r, Y + 1.55],
                  ],
              0,
              0,
              { ...m, caps: false },
            );
        });
        run(
          [
            [r0 - 1.0, Y + 1.66],
            [r1 + 1.0, Y + 1.66],
            [r1 + 1.15, Y + 1.95],
            [r1 + 1.5, Y + 2.05],
            [r1 + 1.5, Y + 2.35],
            [r1 + 1.35, Y + 2.5],
            [r0 - 1.35, Y + 2.5],
            [r0 - 1.5, Y + 2.35],
            [r0 - 1.5, Y + 2.05],
            [r0 - 1.15, Y + 1.95],
          ],
          0.45,
          { edges: [0, 1, 0, 0, 1, 0, 1, 0, 0, 1] },
        );
        for (const [a, b] of [
          [r0 - 0.3, r0 + 0.8],
          [r1 - 0.8, r1 + 0.3],
        ])
          run(
            [
              [a, Y + 2.6],
              [b, Y + 2.6],
              [b, Y + 3.5],
              [b - 0.12, Y + 3.62],
              [a + 0.12, Y + 3.62],
              [a, Y + 3.5],
            ],
            0.6,
            { edges: [0, 0, 1, 0, 1, 0] },
          );
        A.use('water', { color: SEA, strength: 1 }, () =>
          A.beam(
            [
              [r0 + 0.8, Y + 3.0],
              [r1 - 0.8, Y + 3.0],
              [r1 - 0.8, Y + 3.25],
              [r0 + 0.8, Y + 3.25],
            ],
            0,
            0,
            { ...m, caps: false },
          ),
        );
      });
  });
}

// ------------------------------------------------------------------ what moves: streaks in the falls, beads that climb the axis
function movers(A) {
  const Q = rng(11),
    F = [],
    put = (x, w, y0, y1, z, out, n) => {
      for (let i = 0; i < n; i++) F.push([x + (Q() - 0.5) * w, y0, y1, z + 0.75, out, Q(), 0.6 + Q() * 0.8]);
    };
  put(0, 18, L[0], L[1], -13.55, 1.3, 40);
  put(0, 15, L[1], L[2], -9.6, 1.1, 14);
  for (const s of SIDES) for (const c of BAYS) put(s * c, 5.6, L[1], L[2], -13.5, 1, 7);
  A.mover(
    'castellum.streak',
    (P) =>
      P.use('water', { color: hue(1), strength: 1 }, () =>
        P.face([
          [-0.07, 0.35, 0],
          [0, 0, 0.02],
          [0.07, 0.35, 0],
          [0, 1, 0],
        ]),
      ),
    F.length,
    (i, t, m) => {
      const [x, y0, y1, z, out, p, k] = F[i],
        T = sqrt((y0 - y1) / 4.9),
        s = (t / T + p * 7) % 1;
      if (s < 0.12) return false;
      m.makeScale(k, min(0.5 + (y0 - y1) * s * 0.26 * k, (y0 - y1) * s * s * 0.95), 1);
      m.setPosition(x, y0 - (y0 - y1) * s * s, z + out * s);
    },
  );
  A.mover(
    'castellum.bead',
    (P) => P.diamond({ h: 0.9, w: 0.42, d: 0.42, color: 'rise', strength: 1 }),
    18,
    (i, t, m, env) => {
      if (env.w < -0.5) return false; // toward kata the split closes, and the water stays down
      const s = (t / 8 + i / 18) % 1,
        a = i * 2.4 + t * 0.5,
        y = 22 + 27 * s ** 1.4,
        k = 0.35 + 0.65 * sin(PI * min(1, s * 1.02)),
        r = 0.95 + 1.6 * exp(-(y - 22) / 3);
      m.makeRotationY(a);
      m.scale({ x: k, y: k, z: k });
      m.setPosition(sin(a) * r, y, ZA + cos(a) * r);
    },
  );
}

// ================================================================== the Aqua Lucida
// Modelled along x, which here runs away from the city. Piers stand 28 m apart: one arch of 22 m below, three small ones above.
// Each pier carries a flared stone, so every support is a T that touches nothing. Where the arches have left, the Ts still say where they were.
const BAY = 28,
  X0 = 53,
  SP = 12.5,
  SQ = 35.2,
  UP = BAY / 3,
  r1 = 11,
  t1 = 2,
  r2 = 3.32,
  t2 = 0.85,
  N1 = 13,
  W1 = PI / N1;
const BODY = rect(6, 7.8, 0.6);
// span: where along w a stone exists. The missing bays are not missing: they are a little way toward kata, and grow back when you go there.
const own =
  (span) =>
  (dy, dx = 0, dz = 0) => ({ drift: [dx, dy, dz], span: span ? [-9, span] : null });
/** A cutwater from y0 up to 4.4, with a pyramid for a cap, on the +z side of a pier. Upstream and downstream: the river is the one below. */
const prow = (P, y0, b) => {
  const R = [
      [-2.6, 4.12],
      [-0.65, 6.1],
      [0.65, 6.1],
      [2.6, 4.12],
    ],
    V = [
      ...R.map(([x, z]) => [x * 0.45, y0 - 1.7, 4.12 + (z - 4.12) * 0.45]),
      ...R.map(([x, z]) => [x, y0, z]),
      ...R.map(([x, z]) => [x, 4.4, z]),
      [-0.65, 7, 4.12],
      [0.65, 7, 4.12],
    ];
  P.solid(
    V,
    [
      [0, 3, 2, 1],
      [0, 1, 5, 4],
      [1, 2, 6, 5],
      [2, 3, 7, 6],
      [4, 5, 9, 8],
      [5, 6, 10, 9],
      [6, 7, 11, 10],
      [8, 9, 12],
      [9, 10, 13, 12],
      [10, 11, 13],
      [3, 0, 4, 8, 12, 13, 11, 7],
    ],
    {
      b,
      skip: b ? [] : [10],
      face: { 0: { glow: 0.8 }, 10: { glow: 0.5 }, 1: { glow: [0.8, 0.8, 0, 0] }, 2: { glow: [0.8, 0.8, 0, 0] }, 3: { glow: [0.8, 0.8, 0, 0] } },
    },
  );
};
/** A pier that stops in mid-air: foot at y = d, chamfered, lit from below, with smaller stones under it. */
const strut = (d, near, span) => (P) => {
  const k = (q) => BODY.map(([x, z]) => [x * q, z * q]),
    S = own(span),
    b = near ? 0.12 : 0,
    m = near ? lerp(d, 11, d < -20 ? 0.6 : 0.5) : 11.2,
    L = (y, q = 1, edge = 0, glow = 0) => ({ poly: q === 1 ? BODY : k(q), y, edge, glow });
  P.style({ block: near ? 24 : 0 }, () => {
    P.stone(S(0.2), () =>
      P.rings([L(d, 0.6, 0, 1), L(d + 1.8, 1, 1, 0.6), L(min(d + 7, m - 0.6)), ...(near ? [L(m - 0.12), L(m, 0.97, 1, 0.5)] : [L(m)])], {
        capGlow: [1, 0.4],
      }),
    );
    if (near) P.stone(S(0.35), () => P.rings([L(m + 0.35, 0.97, 0, 0.7), L(m + 0.47, 1, 1, 0.4), L(11.08), L(11.2, 0.97, 1)], { capGlow: [0.6, 0] }));
    for (const s of SIDES) P.stone(S(0.35, 0, s * 0.4), () => P.at({ ry: s > 0 ? 0 : PI }, () => prow(P, d > 0 ? 4 : d + 3.2, b)));
  });
  // over the terrace the foot is there, the pier is there; what is missing is between them
  if (d > 0) {
    P.rings([L(0.05, 1.3), L(0.7, 1.3), L(1, 1.18, 1, 0.5)], { cap: [false, true], capGlow: [0, 0.9] });
    P.use('light', { strength: 0.35 }, () => P.rings([L(1, 0.58), L(d, 0.58)], { cap: [false, false] }));
    return;
  }
  P.stone(S(-0.7), () =>
    P.rings(
      [L(d - 3.6, 0.38, 0, 0.8), L(d - 2.6, 0.58, 1, 0.4), L(d - 1), L(d - 0.85, 0.54, 1, 0.9)].map((r, i) => (i === 2 ? L(d - 1, 0.58) : r)),
      { capGlow: [0.9, 1] },
    ),
  );
  if (near) P.stone(S(-1.8), () => P.rings([L(d - 6.4, 0.15, 0, 0.6), L(d - 5.6, 0.33, 1), L(d - 4.7, 0.31, 1, 0.8)], { capGlow: [0.6, 1] }));
  P.use('glow', { strength: 0.7 }, () => P.rings([L(d - (near ? 4.8 : 0.9), 0.3), L(d + 0.05, 0.3)], { cap: [false, false] }));
};
/** The outline of a stone that fills the space between two arches of radius rad, half wide at the top. */
const flare = (cx, sp, rad, half, y0, top, n) => {
  const a = acos((cx - half) / rad),
    t0 = asin((y0 - sp) / rad),
    p = [];
  for (let i = 0; i <= n; i++) {
    const t = lerp(t0, a, i / n);
    p.push([cx - rad * cos(t), sp + rad * sin(t)]);
  }
  return [
    ...p,
    [half, top],
    [-half, top],
    ...p
      .slice()
      .reverse()
      .map(([x, y]) => [-x, y]),
  ];
};
const impost = (span) => (P) =>
  P.stone(own(span)(0.55), () =>
    P.loft(rect(7.2, 8.9, 0.8), [
      [0.55, 11.5, 0, 0.6],
      [0, 11.95, 1],
      [0, 12.2],
      [0.12, 12.32, 1],
    ]),
  );
// in the spandrel a lozenge, open right through, where Roman bridges had an arch for the flood
const tee = (near, span) => (P) =>
  P.stone(own(span)(1.15), () =>
    P.style({ block: near ? 20 : 0 }, () =>
      P.extrude(flare(BAY / 2, SP, r1 + t1 + 0.35, 9.4, 12.75, 26.2, near ? 7 : 5), {
        depth: 7,
        b: near ? 0.12 : 0,
        holes: P.detail
          ? [
              [
                [0, 20.3],
                [1.25, 22.2],
                [0, 24.1],
                [-1.25, 22.2],
              ],
            ]
          : [],
        holeGlow: 0.9,
      }),
    ),
  );
// how a voussoir at angle a drifts: up with what it rests on, and outward, most at the crown. The stones over it rise faster, so nothing collides
const give = (up, at0, more) => (a) => {
  const o = at0 + more * sin(a);
  return [up * cos(a), o + up * sin(a)];
};
const G1 = give(0.6, 0.1, 0.5),
  G2 = give(1.63, 0.03, 0.25);
// where voussoir j of n sits in the arch that springs from y about c
const seat = (c, y, r, t, n, j) => {
  const a = ((j + 0.5) * PI) / n,
    m = r + t / 2;
  return { p: [c + cos(a) * m, y + sin(a) * m, 0], rz: a };
};
/** One voussoir about its own middle, pointing along +x: place it with rz. d: its drift, [across, along]. */
const wedge = (r, t, w, z, near, d, span) => (P) =>
  P.stone(own(span)(...d), () => {
    const m = r + t / 2,
      a = w * 0.455,
      b = near ? t * 0.05 : 0,
      q = (Q, s, e, Z) => [cos(s * (a - e / Q)) * (Q + (Q < m ? e : -e)) - m, sin(s * (a - e / Q)) * Q, Z],
      loop = (e, Z) =>
        [
          [r, -1],
          [r + t, -1],
          [r + t, 1],
          [r, 1],
        ].map(([Q, s]) => q(Q, s, e, Z));
    const F = loop(b, z),
      G = loop(0, z - b),
      H = loop(0, b - z),
      K = loop(b, -z);
    P.face(F);
    P.face(K.slice().reverse());
    for (let i = 0; i < 4; i++) {
      const j = (i + 1) % 4;
      if (near || i !== 1) P.face([H[i], H[j], G[j], G[i]], i % 2 ? {} : { glow: 0.5 });
      if (b) {
        P.face([G[i], G[j], F[j], F[i]], { edge: 1 });
        P.face([K[i], K[j], H[j], H[i]], { edge: 1 });
      }
    }
  });
/** A ring of n voussoirs. skip: the places left empty. */
const ring =
  (r, t, n, y, z, near, g, { skip = [], span } = {}) =>
  (P) => {
    for (let j = 0; j < n; j++)
      if (!skip.includes(j)) {
        const T = seat(0, y, r, t, n, j);
        P.at(T, () => wedge(r, t, PI / n, z, near, g(T.rz), span)(P));
      }
  };
const course = (near, span) => (P) => {
  const n = near ? 2 : 1,
    l = BAY / n;
  for (let i = 0; i < n; i++) {
    const x = -BAY / 2 + i * l;
    P.stone(own(span)(1.4), () =>
      P.beam(
        [
          [-3.7, 26.5],
          [3.7, 26.5],
          [3.95, 26.8],
          [3.95, 27.4],
          [4.7, 27.9],
          [4.7, 28.4],
          [4.5, 28.64],
          [-4.5, 28.64],
          [-4.7, 28.4],
          [-4.7, 27.9],
          [-3.95, 27.4],
          [-3.95, 26.8],
        ],
        x + 0.15,
        x + l - 0.15,
        { edges: [0, 1, 0, 0, 0, 1, 0, 1, 0, 0, 0, 1] },
      ),
    );
  }
};
// the small T is two stones, because the springers of its arches sit in the joint between them
const tee2 = (near, span) => (P) => {
  P.stone(own(span)(1.6), () =>
    near ? P.block(2.7, 6.05, 5.5, { y: 28.95, b: 0.1 }) : box(P, -1.35, 1.35, 28.95, 35, -2.75, 2.75, { back: 1, top: 1 }),
  );
  P.stone(own(span)(1.9), () =>
    P.extrude(flare(UP / 2, SQ, r2 + t2 + 0.13, UP / 2 - 0.08, SQ + 0.02, 40.9, near ? 4 : 3), { depth: 5.5, b: near ? 0.1 : 0 }),
  );
};
// the channel. Near the city its walls are stones of their own, that stand a hand's breadth off the floor so that the water shines through
const FOOT = [
    [-3.7, 41.3],
    [3.7, 41.3],
    [4.2, 41.8],
    [4.2, 42.4],
    [3.4, 42.9],
  ],
  bed = (x) => (P) =>
    P.beam([...FOOT, [3.4, 43.2], [-3.4, 43.2], [-3.4, 42.9], [-4.2, 42.4], [-4.2, 41.8]], -x, x, { edges: [0, 1, 0, 1, 0, 0, 0, 1, 0, 1] });
const wall = (x, s, near) => (P) =>
  P.at({ ry: s > 0 ? 0 : PI }, () =>
    P.hexa(
      [
        [-x, 43.45, 3.45],
        [x, 43.45, 3.45],
        [x, 43.45, 2.2],
        [-x, 43.45, 2.2],
      ],
      [
        [-x, 46.6, 3.3],
        [x, 46.6, 3.3],
        [x, 46.6, 2.3],
        [-x, 46.6, 2.3],
      ],
      {
        b: near ? 0.12 : 0,
        panel: near
          ? {
              front: [
                { m: 0.42, c: 0.5, d: 0.2 },
                { m: 0.28, d: -0.09 },
              ],
            }
          : {},
        face: { bottom: { glow: 1 }, back: { glow: 0.5 } },
      },
    ),
  );
const trough =
  (near, span, n = 1) =>
  (P) => {
    const S = own(span),
      x = (n * UP) / 2 - 0.17;
    if (near) {
      P.stone(S(2), () => bed(x)(P));
      for (const s of SIDES) P.stone(S(2.2, 0, s * 0.35), () => wall(x, s, true)(P));
      return;
    }
    P.stone(S(2), () =>
      P.beam(
        [...FOOT, [3.4, 46.3], [2.3, 46.3], [2.2, 44], [-2.2, 44], [-2.3, 46.3], [-3.4, 46.3], [-3.4, 42.9], [-4.2, 42.4], [-4.2, 41.8]],
        -x,
        x,
        { edges: [0, 1, 0, 1, 0, 0, 0, 0, 0, 0, 0, 1, 0, 1] },
      ),
    );
  };

function aqueduct(A, hi) {
  const X = (i) => X0 + BAY * i,
    N2 = hi ? 7 : 5,
    W2 = PI / N2,
    Q = rng(29);
  const depth = [3.4, 3.4, -31, -18, -40, -24, -30, -36, -14, -28, -44, -20, -33, -12, -26, -38, -28, -22, -34, -16, -29, -42],
    gaps = [6, 16],
    last = 21;
  const V1 = (c, i) => seat(c, SP, r1, t1, N1, i),
    V2 = (c, i) => seat(c, SQ, r2, t2, N2, i); // voussoir i of the arch about c, below and above
  const near = (x) => hi && (x < 200 || (x > 230 && x < 300)),
    key = (n, x, g) => `castellum.${n}${g ? '.ghost' : near(x) ? '' : '.far'}`;
  // a stone away from its place: its drift is the way home, so toward kata it goes back
  const stray = (t, e, fn) => A.stone({ drift: e }, () => A.at({ ...t, p: t.p.map((v, i) => v + e[i]) }, () => fn(A)));
  A.at({ ry: PI / 2 }, () => {
    const pierAt = (i, g) => {
      const x = X(i),
        q = near(x) && !g;
      A.place(key('strut.' + depth[i], x, g), strut(depth[i], q, g), { p: [x, 0, 0] });
      A.place(key('impost', 0, g), impost(g), { p: [x, 0, 0] });
      A.place(key('tee', x, g), tee(q, g && g - 0.05), { p: [x, 0, 0] });
    };
    const course1 = (c, g) => A.place(key('course', c, g), course(near(c) && !g, g && g - 0.18), { p: [c, 0, 0] });
    for (let i = 0; i <= last; i++)
      if (!gaps.includes(i)) {
        pierAt(i);
        if (i === last || gaps.includes(i + 1)) continue;
        const c = X(i) + BAY / 2;
        A.place(key('ring', c), ring(r1, t1, N1, SP, 3.7, near(c), G1, { skip: [6] }), { p: [c, 0, 0] });
        course1(c);
      }
    // half an arch reaches for the tower
    A.place('castellum.ring.half', ring(r1, t1, N1, SP, 3.7, hi, G1, { skip: [6, 7, 8, 9, 10, 11, 12] }), { p: [X0 - BAY / 2, 0, 0] });
    const tier2 = (x, g) => A.place(key('tee2', x, g), tee2(near(x) && !g, g && g - 0.24), { p: [x, 0, 0] });
    const arch2 = (c, g) => {
      A.place(key('ring2', 0, g), ring(r2, t2, N2, SQ, 2.95, false, G2, { span: g && g - 0.3 }), { p: [c, 0, 0] });
      if (g) A.place(key('trough', 0, g), trough(false, g - 0.36), { p: [c, 0, 0] });
    };
    const line = [28.9],
      inGap = (x, e) => gaps.some((i) => x > X(i - 1) + e && x < X(i + 1) - e);
    for (let j = -2; j <= last * 3 + 1; j++) {
      const x = X0 + j * UP,
        c = x + UP / 2;
      if (!inGap(x, 5)) tier2(x);
      if (!inGap(c, 2)) {
        arch2(c);
        line.push(c);
      }
    }
    for (let j = 0; j < line.length; j++) {
      const c = line[j],
        two = !hi && line[j + 1] - c < UP + 0.1;
      A.place(two ? 'castellum.trough.pair' : key('trough', c), trough(near(c), 0, two ? 2 : 1), { p: [c + (two ? UP / 2 : 0), 0, 0] });
      if (two) j++;
    }
    // --- the two places where the masonry has left. A few voussoirs hold the line of the arches; the rest waits toward kata
    for (const i of gaps) {
      const keep = { 12: 0.25, 11: 0.8, 10: 1.7, 8: 3.2, 5: 4.6 };
      for (const s of SIDES) {
        for (const j in keep) {
          const e = keep[j],
            t = V1(X(i) - (s * BAY) / 2, s > 0 ? +j : N1 - 1 - j),
            a = t.rz;
          stray(
            t,
            [cos(a) * e * 0.8 + s * e * 0.5, sin(a) * e * 0.9 + (+j === 5 ? -1.5 : 0), (j % 2 ? 1 : -1) * e * 0.22],
            wedge(r1, t1, W1, 3.7, hi, G1(a)),
          );
        }
        if (hi)
          A.place('castellum.ring.ghost', ring(r1, t1, N1, SP, 3.7, false, G1, { skip: [5, 6, 8, 10, 11, 12], span: -0.46 }), {
            p: [X(i) - (s * BAY) / 2, 0, 0],
            ry: s > 0 ? 0 : PI,
          });
        for (const [j, e] of [
          [6, 0.5],
          [5, 1.5],
          [3, 3],
        ]) {
          const t = V2(X(i) - s * (BAY - UP / 2), s > 0 ? j : N2 - 1 - j);
          stray(t, [s * e * 1.4, e * 0.6, e * 0.3], wedge(r2, t2, W2, 2.95, false, G2(t.rz)));
        }
      }
      stray({ p: [X(i), 0, 0] }, [1.5, -3.5, 0.8], impost());
      if (hi) {
        pierAt(i, -0.3);
        for (const s of SIDES) course1(X(i) + (s * BAY) / 2, -0.3);
        for (let j = -2; j <= 2; j++) tier2(X(i) + j * UP, -0.3);
        for (let j = -2.5; j <= 2.5; j++) arch2(X(i) + j * UP, -0.3);
      }
    }
    // --- the far end: every stone still in its order, but farther and farther from the next
    const far = (x) => clamp((x - X(last) - 4) / 165),
      loose = (t, fn, y, lose = 1) => {
        const k = far(t.p[0]);
        if (Q() < k * k * 1.1 * lose) return;
        stray(t, [k * k * 34 + (Q() - 0.5) * k * 7, (y - 22) * 0.3 * k + (Q() - 0.5) * k * 6, (Q() - 0.5) * k * 9], fn);
      };
    for (let i = last; i < last + 6; i++) {
      const c = X(i) + BAY / 2,
        k = far(c);
      if (i > last && i < last + 4) {
        loose({ p: [X(i), 0, 0] }, strut([-24, -8, -2][i - last - 1], false), 6, 0);
        loose({ p: [X(i), 0, 0] }, impost(), 12, 0);
      }
      if (i > last && i < last + 5) loose({ p: [X(i), 0, 0] }, tee(false), 20, 0.4);
      for (let j = 0; j < N1; j++)
        if (j !== 6 && i < last + 5) {
          const t = V1(c, j);
          loose(t, wedge(r1, t1, W1, 3.7, hi && k < 0.5, G1(t.rz)), 22, 1.3);
        }
      if (i < last + 3) loose({ p: [c, 0, 0] }, course(false), 27, 0.6);
      for (let j = 0; j < 3; j++) {
        const x = X(i) + j * UP;
        if (i > last || j > 1) loose({ p: [x, 0, 0] }, tee2(false), 34, 0.8);
        if (i > last || j > 0) {
          for (let v = 0; v < N2; v += k > 0.4 ? 2 : 1) {
            const t = V2(x + UP / 2, v);
            loose(t, wedge(r2, t2, W2, 2.95, false, G2(t.rz)), 37, 1.3);
          }
          const t = { p: [x + UP / 2, 0, 0] },
            l = UP / 2 - 0.17;
          if (k < 0.2) loose(t, trough(false), 44);
          else {
            loose(t, bed(l), 41, 0.9);
            for (const e of SIDES) loose(t, wall(l, e, false), 48, 0.7);
          }
        }
      }
    }
    // and after the last bay only blocks of the parapet, smaller and smaller, still in line
    for (let i = 0, x = X(last) + 188; i < 12; i++) {
      const q = 0.84 ** i,
        a = 0.4 + i * 0.35;
      x += 3 + i * 0.75;
      stray({ p: [x, 44.2, (i % 2 ? 2.8 : -2.8) * q] }, [1 + i, (Q() - 0.4) * a, (Q() - 0.5) * a], () =>
        A.block(4.2 * q, 2.6 * q, 1.2 * q, { b: hi ? 0.1 * q : 0 }),
      );
    }
    // the water is one piece; it is the stone that comes and goes. At its source it is not yet one piece either
    st(A, 0, 2, 0, () =>
      A.use('water', { color: hue(0.3), strength: 1 }, () => box(A, 24.5, X(last) + 20, 44.15, 45.5, -2.12, 2.12, { back: 1, top: 1 })),
    );
    A.use('water', { color: hue(0.4), strength: 1 }, () => {
      let x = X(last) + 22;
      for (let i = 0; i < 11; i++) {
        const l = 17 * 0.76 ** i,
          q = 1 - i * 0.075,
          z = 2.12 * q,
          g = 0.68 * q;
        st(A, i * 1.5, 2, 0, () =>
          A.hexa(
            [
              [x, 44.83 - g, z],
              [x + l, 44.83 - g, z],
              [x + l, 44.83 - g, -z],
              [x, 44.83 - g, -z],
            ],
            [
              [x, 44.83 + g, z],
              [x + l, 44.83 + g, z],
              [x + l, 44.83 + g, -z],
              [x, 44.83 + g, -z],
            ],
            { b: 0.3 * q },
          ),
        );
        x += l + 2 + i * 1.6;
      }
    });
  });
}
