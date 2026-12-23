// The Tabularium: the archive. A steep pyramid on a Roman podium, split by the empty axis into four masses round a shaft of light.
// The city is made by leaving stones out, and this is where those stones are kept: they hang in the cleft, rank above rank.
// One rule holds it together. The entablature of the portico runs on round the pyramid as its first belt, and every storey ends in
// another, smaller one: a band, a gap full of light, a cornice, a ledge to walk on. Mantles, Eye and tip are cut at those heights.
import { ccw, COFFER, lerp, oct, rect, rng, section, sectionEdges, vec } from '../kit/solids.js';
import { ORDERS } from '../kit/orders.js';

const { atan, cos, hypot, max, min, PI, round, sin, tan } = Math,
  K = tan(PI / 8);

const D = 3.8,
  P = 12.8,
  S = 13.2,
  G = 7,
  CZ = -10; // column module, podium, stylobate, half the cleft, z of the crossing
const Y1 = S + ORDERS.scattered.h * D; // 47.4: underside of the entablature, portico and pyramid alike
const BELT = [
  [Y1, 3.8],
  [84.35, 3],
  [115.5, 2.4],
  [139.2, 2.2],
]; // [underside, module] of the joint that ends each storey
const PART = (s) => G + s * 0.25; // the cleft opens a little with every storey
const APART = [2.2, 3, 3.8, 4.6],
  RISE = [0, 2.2, 4.6, 7]; // drift of each storey away from the axis, and up
const KZ = 0.309,
  LX = PI / 8,
  LZ = atan(KZ); // batter of front and back; lean of the sides (67.5 degrees) and of the front
const EYE = [0, 87.5, 36.5];

// ------------------------------------------------------------------ the envelope, and plans cut from it
// Masses are drawn in the frame of one quarter: the crossing is the origin, x and z run outward.
const X = (y) => 73.5 - K * (y - P),
  Z = (y) => 60 - KZ * (y - P);
/** One quarter: 0 cleft wall, 1 mouth, 2 front, 3 hip, 4 side, 5 mouth, 6 cross wall, 7 inner cut. gx, gz: where the cleft walls stand. */
const quarter = (gx, gz, x, z, c, m, i) => [
  [gx, gz + i],
  [gx, z - m],
  [gx + m, z],
  [x - c, z],
  [x, z - c],
  [x, gz + m],
  [x - m, gz],
  [gx + i, gz],
];
const outline = (x, z, e, gx, gz) => quarter(gx, gz, x + e, z + e, 0.1 * x + 0.586 * e, 2 - 0.414 * e, 3.2);
/** The plan of the envelope at height y, e metres outside it. */
const plan = (y, e = 0, gx = G, gz = G) => outline(X(y), Z(y), e, gx, gz);
/** The wall of storey s at height y. It leans less than the whole: on the envelope at its head, inside it at its foot, which leaves a ledge. */
const lean = (s, y, e = 0, gx = G, gz = G) => {
  const h = BELT[s][0];
  return outline(X(h) + 0.28 * (h - y), Z(h) + 0.2 * (h - y), e, gx, gz);
};
const INNER = [0, 6, 7]; // the sides that face the cleft carry no mouldings
const quarters = (A, fn) => {
  for (const sz of [1, -1]) for (const sx of [1, -1]) A.at({ p: [0, 0, CZ], s: [sx, 1, sz] }, () => fn(sz > 0, sx));
};

/** Place a shared shape. All of ours are symmetrical left to right, so in a mirrored frame they are turned back: an instance must not be left-handed. */
const put = (A, key, fn, { s = 1, ...t } = {}) => {
  const [a, b, c] = Array.isArray(s) ? s : [s, s, s];
  return A.place('tabularium.' + key, fn, { ...t, s: [A.flip ? -a : a, b, c] });
};
const TOP = { front: { block: 0 }, back: { block: 0 }, left: { block: 0 }, right: { block: 0 } }; // for a scored slab: the pattern stays on top
const on = (q, u, v) => vec.mix(vec.mix(q[0], q[1], u), vec.mix(q[3], q[2], u), v);
const patch = (q, u0, u1, v0, v1) => [on(q, u0, v0), on(q, u1, v0), on(q, u1, v1), on(q, u0, v1)];
/** Walls between two plans. fill[i](q) draws side i from its corners: bottom left, bottom right, top right, top left. wash: a plain course at the foot. */
function walls(A, lo, hi, y0, y1, fill, wash = 0) {
  lo.forEach((a, i) => {
    const k = (i + 1) % lo.length,
      b = lo[k],
      c = hi[k],
      d = hi[i];
    let q = [
      [a[0], y0, a[1]],
      [b[0], y0, b[1]],
      [c[0], y1, c[1]],
      [d[0], y1, d[1]],
    ];
    if (wash && !INNER.includes(i)) {
      A.face(patch(q, 0, 1, 0, wash));
      q = patch(q, 0, 1, wash, 1);
    }
    if (fill[i]) fill[i](q);
    else A.face(q);
  });
}
/** Light every stone drawn in fn from below: full at height y0 (in the slot's frame), nothing at y1. The source is the light behind the kerb of each ledge. */
function uplight(A, y0, y1, k, fn) {
  const n0 = A.meshes.stone ? A.meshes.stone.vertexCount : 0,
    base = A.m.elements[13];
  fn();
  const M = A.meshes.stone,
    a = M.attr.a,
    Y = M.pos.a;
  for (let i = n0; i < M.vertexCount; i++) {
    const t = 1 - (Y[i * 3 + 1] - base - y0) / (y1 - y0);
    if (t > 0 && t <= 1.02) a[i * 4 + 2] = max(a[i * 4 + 2], a[i * 4 + 3] < 128 ? 255 * k * t : 0);
  }
}
/** A stone cut from a convex outline [[x, y]..], between z0 and z1 (numbers, or functions of y for a tapering blade). long: relief on its long narrow sides. rim: light on its edges. */
function slab(A, o, z0, z1, { b = 0.35, front, back, long, glow = 0.55, rim } = {}) {
  const p = ccw(o),
    n = p.length,
    f = (z, y) => (typeof z === 'function' ? z(y) : z),
    panel = {};
  const V = [...p.map(([x, y]) => [x, y, f(z1, y)]), ...p.map(([x, y]) => [x, y, f(z0, y)])];
  if (front) panel[0] = front;
  if (back) panel[1] = back;
  if (long)
    p.forEach(([x, y], i) => {
      const [u, v] = p[(i + 1) % n];
      if (hypot(u - x, v - y) > 18) panel[i + 2] = long;
    });
  A.solid(V, [p.map((_, i) => i), p.map((_, i) => 2 * n - 1 - i), ...p.map((_, i) => [i, n + i, n + ((i + 1) % n), (i + 1) % n])], {
    b,
    panel,
    glow: rim,
    face: { 0: { glow: 0 }, 1: { glow } },
  });
}
/** A pier on wall q at u, from v0 to v1: w wide, standing d proud, [bottom, top]. With back > 0 it hovers that far in front of the wall. */
function fin(A, q, u, v0, v1, w, d, panel, { back = -0.4, b = 0.18, ...o } = {}) {
  const h = vec.norm(vec.sub(q[1], q[0])),
    n = [-h[2], 0, h[0]],
    at = (v, k, s, out) => {
      const c = on(q, u, v);
      return [c[0] + (h[0] * s * w[k]) / 2 + n[0] * out, c[1], c[2] + (h[2] * s * w[k]) / 2 + n[2] * out];
    };
  const loop = (v, k) => [at(v, k, -1, d[k]), at(v, k, 1, d[k]), at(v, k, 1, back), at(v, k, -1, back)];
  A.hexa(loop(v0, 0), loop(v1, 1), { b, panel: panel ? { front: panel } : {}, ...o });
}

/** The teeth of an entablature along a side of length L (x along it, z out): prisms that hover in the gap, or with k = 1 the blocks that carry the cornice. Not instanced: they must drift with their stone. */
function teeth(A, L, y, d, k = 0, z = 0) {
  const n = k ? max(2, round(L / (0.95 * d))) : max(1, round(L / (1.6 * d))),
    hi = A.detail > 0,
    box = (x, w, r) =>
      r.map(([y, a, b]) => [
        [x - w, y, a],
        [x + w, y, a],
        [x + w, y, b],
        [x - w, y, b],
      ]);
  for (let j = 0; j < n; j++)
    A.at({ p: [((j + 0.5 - n / 2) * L) / n, y, z * d], s: d }, () => {
      if (k)
        A.hexa(
          ...box(0, 0.14, [
            [1.48, 0.42, 0.18],
            [1.68, 0.56, 0.18],
          ]),
          { b: 0 },
        );
      else
        for (const x of hi ? [-0.16, 0, 0.16] : [0])
          A.hexa(
            ...box(x, hi ? 0.06 : 0.2, [
              [0.8, 0.1, -0.05],
              [1.3, 0.1, -0.05],
            ]),
            { b: 0 },
          );
    });
}

// ------------------------------------------------------------------ podium
const pier = (hi) => (Q) =>
  Q.hexa(
    [
      [-1.25, 1.2, 2.1],
      [1.25, 1.2, 2.1],
      [1.25, 1.2, -0.6],
      [-1.25, 1.2, -0.6],
    ],
    [
      [-0.85, 10.3, 0.55],
      [0.85, 10.3, 0.55],
      [0.85, 10.3, -0.7],
      [-0.85, 10.3, -0.7],
    ],
    { b: hi ? 0.16 : 0, panel: hi ? { front: [{ m: 0.42, c: 0.4, d: 0.16 }] } : {} },
  );
const bay = (k, hi) => (Q) =>
  Q.stone({ drift: [0, 0, 0.6] }, () =>
    Q.hexa(
      [
        [-3.4, 2.9, 0.95],
        [3.4, 2.9, 0.95],
        [3.4, 2.9, 0.2],
        [-3.4, 2.9, 0.2],
      ],
      [
        [-3.4, 9.7, 0.45],
        [3.4, 9.7, 0.45],
        [3.4, 9.7, -0.25],
        [-3.4, 9.7, -0.25],
      ],
      {
        b: hi ? 0.14 : 0,
        panel: {
          front: hi
            ? [
                { m: 0.7, c: 1, d: 0.34 },
                { m: 0.5, d: -0.14, ...(k ? { fret: 1.2, lit: 0.1 } : {}) },
              ]
            : [{ m: 0.7, c: 1, d: 0.34, ...(k ? { fret: 1.2, lit: 0.1 } : {}) }],
        },
      },
    ),
  );
const kerb = (hi) => (Q) =>
  Q.stone({ drift: [0, 0.2, 0] }, () =>
    hi
      ? Q.rings(
          [
            { poly: rect(5.7, 0.9, 0.2), y: 0.12, glow: 0.6 },
            { poly: rect(5.8, 1, 0.24), y: 0.22, edge: 1 },
            { poly: rect(5.8, 1, 0.24), y: 0.8 },
            { poly: rect(5.6, 0.78, 0.2), y: 1.06, edge: 1 },
          ],
          { capPanel: [{ m: 0.14, d: 0.07 }] },
        )
      : Q.block(5.8, 0.94, 0.95, { y: 0.12, b: 0 }),
  );

function podium(A, hi) {
  const R = [
      [34, 51],
      [34, 62],
      [66, 62],
      [86, 42],
      [86, -62],
      [70, -78],
    ],
    poly = [...R, ...R.map(([x, z]) => [-x, z]).reverse()],
    notch = 11;
  A.style({ block: 32 }, () =>
    A.loft(
      poly,
      [
        [-1, -0.4],
        [-1, 1.3],
        [-0.2, 2, 1],
        [0.45, 10.6],
        [0.8, 10.95, 1, 0.8],
      ],
      { cap: [false, true], capGlow: [0, 0.6] },
    ),
  );
  A.use('glow', { strength: 0.32 }, () =>
    A.loft(
      poly,
      [
        [1.9, 10.8],
        [1.9, 11.4],
      ],
      { cap: [false, false] },
    ),
  );
  // a plain coping overhangs the wall; behind it the promenade in scored slabs, and inside that one scored floor
  const joint = { gap: 0.4, len: 13, lift: 0.4, skip: [notch] };
  A.run(
    poly,
    [
      [-1.7, 11.25],
      [0.7, 11.25],
      [1.5, 11.95],
      [1.5, 12.5],
      [1.2, P],
      [-1.7, P],
    ],
    { ...joint, edges: [0, 1, 0, 1, 0, 0] },
  );
  A.style({ fret: 3.4, glow: 0.05 }, () =>
    A.run(
      poly,
      [
        [-7.6, 12],
        [-1.95, 12],
        [-1.95, P - 0.02],
        [-7.6, P - 0.02],
      ],
      joint,
    ),
  );
  const I = [
      [41.4, 54.6],
      [62.9, 54.6],
      [78.6, 38.9],
      [78.6, -58.9],
      [66.9, -70.6],
    ],
    F = ccw([...I, ...I.map(([x, z]) => [-x, z]).reverse(), [-41.4, 51.2], [41.4, 51.2]].map(([x, z]) => [x, -z]));
  A.cap(
    F.map(([x, z]) => [x, P - 0.06, -z]),
    F,
    { fret: 3.4, glow: 0.05 },
  );
  // wall piers with a facing slab hovering between each pair, and a kerb above; in front, where people gather, a balustrade
  A.run(poly, null, {
    skip: [0, 10, notch],
    each: (i, L) => {
      const n = max(1, round((L - 2) / 11)),
        w = (L - 3.4) / n,
        m = round((L - 3) / 6.2),
        q = (L - 3) / m,
        front = i === 1 || i === 9;
      for (let j = 0; j <= n; j++) put(A, 'pier', pier(hi), { p: [(j - n / 2) * w, 0, 0] });
      for (let j = 0; j < n; j++) put(A, 'bay' + (j % 2), bay(j % 2, hi), { p: [(j + 0.5 - n / 2) * w, 0, 0] });
      if (front && hi) A.balustrade([(i === 1 ? 13.6 : 1.4) - L / 2, P, 0.2], [L / 2 - (i === 1 ? 1.4 : 13.6), P, 0.2], { h: 1.3, step: 0.8 });
      else
        for (let j = 0; j < m; j++) {
          const x = (j + 0.5 - m / 2) * q;
          if (i === 5 && Math.abs(x) < 6) continue;
          put(A, 'kerb', kerb(hi), { p: [x, P, 0.35], s: [q / 6.2, 1, 1] });
        }
    },
  });
}

// ------------------------------------------------------------------ stair: three flights either side of a rill of light, so that not even a step stands on the axis
const lamp = (hi) => (Q) => {
  Q.block(1.7, 0.5, 1.7, { c: hi ? 0.4 : 0, b: hi ? 0.07 : 0 });
  Q.stone({ drift: [0, 0.3, 0] }, () =>
    Q.loft(
      oct(0.55),
      hi
        ? [
            [0.08, 0.72, 0, 1],
            [0, 0.84, 1, 0.6],
            [0.2, 2.7],
            [0.04, 3, 1],
          ]
        : [
            [0, 0.72, 0, 1],
            [0.12, 3],
          ],
      { capGlow: [1, 1] },
    ),
  );
  if (hi)
    Q.around(
      4,
      () =>
        Q.stone({ drift: [0, 0.4, 0.2] }, () =>
          Q.hexa(
            [
              [-0.16, 3.05, 0.55],
              [0.16, 3.05, 0.55],
              [0.16, 3.05, 0.4],
              [-0.16, 3.05, 0.4],
            ],
            [
              [-0.07, 4.5, 0.75],
              [0.07, 4.5, 0.75],
              [0.07, 4.5, 0.66],
              [-0.07, 4.5, 0.66],
            ],
            { b: 0.02 },
          ),
        ),
      { a0: PI / 4 },
    );
  Q.stone({ drift: [0, 0.6, 0] }, () => Q.crystal({ h: 1.7, r: 0.36, y: 3.2, color: 'watch', strength: 0.9, skew: 0.03 }));
};
/** A flight without bevels, for small screens. */
const steps = (A, w, n, run, y, z) => {
  for (let i = 0; i < n; i++) {
    const a = y + i * 0.4,
      c = a + 0.4,
      f = z - i * run,
      q = w / 2;
    A.quad([-q, a, f], [q, a, f], [q, c, f], [-q, c, f], { strength: 0.62, block: 0 });
    A.quad([-q, c, f], [q, c, f], [q, c, f - run], [-q, c, f - run], { edge: [1, 1, 0, 0], block: 0 });
  }
};
function stair(A, hi) {
  const run = 0.7,
    w = 25.2,
    x = 2.15 + w / 2;
  for (const [z, y, n] of [
    [80, 0, 11],
    [69.3, 4.4, 11],
    [58.6, 8.8, 10],
  ]) {
    const e = z - n * run,
      top = y + n * 0.4,
      land = top < P - 0.1;
    A.mirror(() => {
      A.at({ p: [x, 0, 0] }, () => (hi ? A.stairs({ w, n, run, y, z, gap: 0, light: false }) : steps(A, w, n, run, y, z)));
      A.stone({ drift: [0, 0.25, 0] }, () =>
        A.hexa(
          [
            [1.4, y - 0.3, z + 0.1],
            [2, y - 0.3, z + 0.1],
            [2, top - 0.3, e],
            [1.4, top - 0.3, e],
          ],
          [
            [1.4, y + 0.62, z + 0.1],
            [2, y + 0.62, z + 0.1],
            [2, top + 0.62, e],
            [1.4, top + 0.62, e],
          ],
          { b: 0.06, face: { left: { glow: 0.8 } } },
        ),
      );
      if (land) {
        A.block(w, 0.44, 2.86, { x, y: top - 0.44, z: e - 1.57, b: 0.05, face: { bottom: { glow: 0.7 } } });
        A.stone({ drift: [0, 0.25, 0] }, () => A.block(0.6, 0.92, 2.7, { x: 1.7, y: top - 0.3, z: e - 1.5, b: 0.06, face: { left: { glow: 0.8 } } }));
      }
    });
    A.use('light', { strength: 0.28 }, () => {
      A.quad([-1.3, y + 0.05, z], [1.3, y + 0.05, z], [1.3, top + 0.05, e], [-1.3, top + 0.05, e], { edge: 0.45 });
      if (land) A.quad([-1.3, top + 0.05, e], [1.3, top + 0.05, e], [1.3, top + 0.05, e - 3], [-1.3, top + 0.05, e - 3], { edge: 0.45 });
    });
  }
  A.mirror(() => {
    // cheek blocks in three tiers, a lamp on each
    for (const [z0, z1, top] of [
      [80.8, 70.6, 5.6],
      [70.2, 59.8, 10],
      [59.4, 50.8, 14.4],
    ]) {
      A.style({ block: 22 }, () =>
        A.block(5.3, top + 0.3, z0 - z1, {
          x: 30.6,
          y: -0.3,
          z: (z0 + z1) / 2,
          c: 0.9,
          b: 0.18,
          panelTop: [
            { m: 0.6, c: 0.6, d: 0.22 },
            { m: 0.4, d: -0.08 },
          ],
        }),
      );
      put(A, 'lamp', lamp(hi), { p: [30.6, top, z0 - 2.4] });
    }
    // bastions for the two Vigils: every visitor passes between them
    A.style({ block: 26 }, () =>
      A.hexa(
        [
          [34.4, -0.3, 73.6],
          [47, -0.3, 73.6],
          [47, -0.3, 63.8],
          [34.4, -0.3, 63.8],
        ],
        [
          [35.2, 11.6, 72.8],
          [46.2, 11.6, 72.8],
          [46.2, 11.6, 63.8],
          [35.2, 11.6, 63.8],
        ],
        {
          b: 0.25,
          panel: {
            front: [
              { m: 1.6, c: 1.8, d: 0.6 },
              { m: 0.9, d: -0.2, fret: 1.5, lit: 0.12 },
            ],
            right: [{ m: 1.6, c: 1.8, d: 0.5 }],
            left: [{ m: 1.6, c: 1.8, d: 0.5 }],
          },
        },
      ),
    );
    A.block(12.6, 1.3, 10.4, { x: 40.7, y: 12, z: 68.3, c: 1.7, b: 0.2, panelTop: [{ m: 0.8, c: 0.8, d: 0.2, line: 0.4 }] });
    A.block(8.4, 1.1, 7.4, { x: 40.7, y: 13.6, z: 68.3, c: 1.6, b: 0.18 });
  });
  for (const s of [1, -1]) A.vigil(18, [s * 40.7, 14.7, 68.3]);
}

// ------------------------------------------------------------------ portico
/** The Scattered column for small screens: the same five drums and eight leaves, a quarter of the faces. */
const column = (Q) => {
  const R = (y) => 1 - 0.165 * max(0, (y - 0.65) / 7.23) ** 1.7,
    star = [...Array(16)].map((_, i) => {
      const a = (i * PI) / 8,
        r = i % 2 ? 0.45 : 0.5;
      return [sin(a) * r, cos(a) * r];
    });
  Q.block(1.44, 0.17, 1.44, { b: 0 });
  Q.loft(
    oct(0.62),
    [
      [0.02, 0.2, 0, 0.5],
      [0, 0.29],
      [0.1, 0.36, 1],
      [0.05, 0.475, 1, 0.8],
    ],
    { capGlow: [0.4, 1] },
  );
  for (let i = 0, y = 0.647, rise = 0.17; i < 5; i++) {
    const a = y,
      b = y + 1.374,
      g = 0.05 * (1 + 0.55 * i);
    Q.use('glow', {}, () =>
      Q.loft(
        oct(0.32),
        [
          [0, a - 0.16],
          [0, a],
        ],
        { cap: [false, false] },
      ),
    );
    Q.stone({ drift: [0, rise, 0] }, () =>
      Q.loft(
        star,
        [
          [R(a), a, 0, 1],
          [R(a + 0.3), a + 0.3, 0, 0],
          [R(b - 0.3), b - 0.3, 0, 0],
          [R(b), b, 0, 1],
        ],
        { scale: true, capGlow: [1, 1] },
      ),
    );
    y = b + g;
    rise += g * 1.6;
  }
  Q.stone({ drift: [0, 0.6, 0] }, () => {
    Q.loft(
      oct(0.4),
      [
        [0.02, 7.98, 0, 1],
        [-0.05, 8.09, 1],
      ],
      { capGlow: [1, 0] },
    );
    Q.crystal({ h: 0.75, r: 0.27, n: 8, y: 8.1, lo: 0.2, hi: 0.3, skew: 0.02 });
    Q.around(8, () =>
      Q.hexa(
        [
          [-0.1, 8.09, 0.37],
          [0.1, 8.09, 0.37],
          [0.1, 8.09, 0.31],
          [-0.1, 8.09, 0.31],
        ],
        [
          [-0.04, 8.8, 0.78],
          [0.04, 8.8, 0.78],
          [0.04, 8.8, 0.7],
          [-0.04, 8.8, 0.7],
        ],
        { b: 0, face: { back: { glow: 0.6 } } },
      ),
    );
    Q.block(1.72, 0.15, 1.72, { y: 8.85, c: 0.36, b: 0.02 });
  });
};
/** A reading desk: ask here for a stone and it comes down to you. */
const desk = (Q) => {
  Q.block(1.2, 0.2, 0.9, { c: 0.2, b: 0.03 });
  Q.stone({ drift: [0, 0.1, 0] }, () =>
    Q.hexa(
      [
        [-0.2, 0.26, 0.16],
        [0.2, 0.26, 0.16],
        [0.2, 0.26, -0.16],
        [-0.2, 0.26, -0.16],
      ],
      [
        [-0.3, 0.98, 0.12],
        [0.3, 0.98, 0.12],
        [0.3, 1.06, -0.18],
        [-0.3, 1.06, -0.18],
      ],
      { b: 0.03, face: { bottom: { glow: 0.8 } } },
    ),
  );
  Q.stone({ drift: [0, 0.25, 0] }, () =>
    Q.at({ p: [0, 1.16, 0], rx: 0.36 }, () => Q.block(1.7, 0.1, 0.95, { b: 0.02, face: { bottom: { glow: 0.7 } } })),
  );
  Q.diamond({ h: 0.9, w: 0.46, d: 0.46, y: 1.95, mat: 'holo', strength: 0.5 });
};
function portico(A, hi) {
  const zc = 47,
    xs = [7.6, 15.7, 23.8, 31.9],
    rise = ORDERS.scattered.rise * D,
    yP = Y1 + 2.2 * D;
  // floor: one step up from the stair, a slab to every bay, a line of light on the axis
  A.style({ fret: 1.7, glow: 0.035 }, () =>
    A.mirror(() => {
      for (const [a, b] of [
        [1.9, 11.5],
        [11.7, 19.6],
        [19.8, 27.7],
        [27.9, 37.4],
      ])
        for (const [c, d] of [
          [51.25, 43.1],
          [42.9, 34.4],
        ])
          A.stone({ drift: [0, 0.15, 0] }, () =>
            A.hexa(
              [
                [a, P - 0.02, c],
                [b, P - 0.02, c],
                [b, P - 0.02, d],
                [a, P - 0.02, d],
              ],
              [
                [a, S, c],
                [b, S, c],
                [b, S, d],
                [a, S, d],
              ],
              { b: 0.06, face: TOP },
            ),
          );
    }),
  );
  for (const s of [1, -1]) {
    for (const x of xs) hi ? A.column('scattered', D, [s * x, S, zc]) : put(A, 'column', column, { p: [s * x, S, zc], s: D });
    const line = [
      [s * 31.9, 43],
      [s * 31.9, zc],
      [s * 4.4, zc],
    ];
    A.entablature(line, D, { y: Y1, closed: false, rise: ORDERS.scattered.rise, triglyphs: false, dentils: false });
    A.stone({ drift: [0, rise, 0] }, () => A.run(line, null, { closed: false, each: (i, L) => teeth(A, L, Y1, D, 0, 0.36) }));
    if (hi) A.stone({ drift: [0, rise * 1.12, 0] }, () => A.run(line, null, { closed: false, each: (i, L) => teeth(A, L, Y1, D, 1, 0.42) }));
    if (hi) for (const x of [15.7, 23.8]) A.place('tabularium.desk', desk, { p: [s * x, S, 41.2] });
  }
  A.mirror(() => {
    // coffers over the side bays; the middle bay is open to the Eye
    for (const x of [11.65, 19.75, 27.85]) {
      const f = (y) => [
        [x - 3.9, y, 45],
        [x + 3.9, y, 45],
        [x + 3.9, y, 34.7],
        [x - 3.9, y, 34.7],
      ];
      A.stone({ drift: [0, rise, 0] }, () => A.hexa(f(Y1 + 0.3), f(Y1 + 1.8), { b: 0.14, panel: { bottom: COFFER(7.6, { light: 0.3 }) } }));
    }
    // the tympanum: two scored slabs, hovering behind the raking cornices
    A.stone({ drift: [0.6, rise * 1.5, 0.8] }, () =>
      A.at({ p: [0, 0, 46.2] }, () =>
        slab(
          A,
          [
            [7.6, yP + 0.5],
            [30.4, yP + 0.5],
            [7.6, yP + 0.5 + 22.8 * K],
          ],
          0,
          1.3,
          {
            b: 0.2,
            front: [
              { m: 0.9, d: 0.35 },
              { m: 0.7, d: -0.12, fret: 1.7, lit: 0.12 },
            ],
          },
        ),
      ),
    );
    A.bar([7.4, yP + 0.3, 45.8], [32, yP + 0.3, 45.8], 0.5, { strength: 0.6 });
  });
  A.lightPane(
    [
      [-4.4, Y1 + 0.78 * D, zc + 1.2],
      [4.4, Y1 + 0.78 * D, zc + 1.2],
      [4.4, Y1 + 1.32 * D, zc + 1.2],
      [-4.4, Y1 + 1.32 * D, zc + 1.2],
    ],
    { strength: 0.35, border: 0.3 },
  );
  A.stone({ drift: [0, rise * 1.5, 0] }, () =>
    A.at({ p: [0, 0, zc] }, () => {
      A.pediment({ w: 70, D, y: yP, split: 0.2, diamond: false, pane: false });
      // behind the raking cornice the roof goes on in slabs, back to the pyramid
      A.mirror(() =>
        A.at({ p: [35, yP, 0], rz: -PI / 8 }, () => {
          for (let i = 0; i < 3; i++) {
            const w = 30.3 / 3,
              f = (y) => [
                [-(i + 1) * w + 0.2, y, -2.6],
                [-i * w - 0.2, y, -2.6],
                [-i * w - 0.2, y, -12.6],
                [-(i + 1) * w + 0.2, y, -12.6],
              ];
            A.stone({ drift: [0, 0.4 * (i + 1), 0] }, () =>
              A.hexa(f(0.5), f(2.7), {
                b: 0.18,
                face: { bottom: { glow: 0.3 } },
                panel: {
                  top: [
                    { m: 0.8, c: 0.9, d: 0.35 },
                    { m: 0.6, d: -0.15 },
                  ],
                },
              }),
            );
          }
        }),
      );
      A.stone({ drift: [0, 2, 0] }, () => A.diamond({ h: 9.6, w: 5.6, d: 3, y: 65.4, z: 0.6, strength: 0.6 }));
    }),
  );
  // the great door: jambs, haunches and a lintel that stops short of the axis
  const plain = [
    { m: 0.55, c: 0.5, d: 0.2 },
    { m: 0.4, d: -0.08 },
  ];
  A.mirror(() =>
    A.at({ p: [0, 0, 34.6] }, () => {
      slab(
        A,
        [
          [5.7, S + 0.2],
          [9.8, S + 0.2],
          [9.2, 38.2],
          [5, 38.2],
        ],
        0,
        2.8,
        { b: 0.16, front: plain },
      );
      A.stone({ drift: [0.3, 0.5, 0] }, () =>
        slab(
          A,
          [
            [5, 38.6],
            [9.2, 38.6],
            [9.2, 41.2],
            [2.4, 41.2],
          ],
          0,
          2.8,
          { b: 0.16 },
        ),
      );
      A.stone({ drift: [0.6, 0.9, 0] }, () => {
        slab(
          A,
          [
            [1.3, 41.6],
            [9.8, 41.6],
            [9.8, 44.6],
            [1.3, 44.6],
          ],
          0,
          3.1,
          { b: 0.16, front: plain },
        );
        slab(
          A,
          [
            [1.1, 44.9],
            [10.4, 44.9],
            [10.4, 46.2],
            [1.1, 46.2],
          ],
          0,
          4,
          { b: 0.2 },
        );
      });
      put(A, 'lamp', lamp(hi), { p: [11.8, S, 2.2] });
    }),
  );
}

// ------------------------------------------------------------------ the four masses
const spine = (w) => [
  { m: w * 0.2, c: w * 0.12, d: -w * 0.06, s: w * 0.04 },
  { m: w * 0.1, d: w * 0.035 },
];
const width = (q) => hypot(...vec.sub(q[1], q[0]));
/** One storey of one quarter, a single stone: a cornice (or plinth) for a foot, a ledge with a light behind its kerb, battered walls, a band for a head. */
function storey(A, s, fill, { gx = PART(s), gz = PART(s), rail = gx } = {}) {
  const [y1, d1] = BELT[s],
    r = (y, e, k, d, edge, glow, ao) => ({ poly: plan(y, e * d, gx, gz), y: y + k * d, edge, glow, ao });
  const [y, d] = s ? BELT[s - 1] : [P, 0],
    ledge = s ? y + 2.2 * d : 15.4,
    y0 = ledge + 1.2,
    at = (e, h, edge, glow) => ({ poly: lean(s, y0, e, gx, gz), y: ledge + h, edge, glow });
  A.rings(
    [
      ...(s
        ? [
            r(y, -0.5, 1.38, d, 0, 1),
            r(y, 0.14, 1.38, d, 0, 0.6),
            r(y, 0.18, 1.42, d, 1, 0.2),
            r(y, 0.18, 1.67, d, 0, 0, 0.75),
            r(y, 0.55, 1.7, d, 0, 0, 0.75),
            r(y, 0.59, 1.74, d, 1),
            r(y, 0.59, 1.93, d),
            r(y, 0.63, 1.96, d, 1),
            r(y, 0.74, 2.12, d, 1),
            r(y, 0.74, 2.2, d),
          ]
        : [
            { poly: plan(P, 0.7, gx, gz), y: S, glow: 0.9 },
            { poly: plan(P, 1, gx, gz), y: S + 0.3, edge: 1, glow: 0.3 },
            { poly: plan(P, 1, gx, gz), y: 15 },
            { poly: plan(P, 0.6, gx, gz), y: ledge, edge: 1 },
          ]),
      at(1.2, 0.1),
      at(1.2, 0.95),
      at(1, 1.15, 1),
      at(0, 1.2, 0, 0.8),
    ],
    { cap: [true, false], capGlow: [1, 0] },
  );
  A.use('glow', { strength: 0.45 }, () => A.rings([at(0.55, 1.22), at(0.15, 1.22)], { cap: [false, false] }));
  if (s)
    A.run(
      plan(y, 0.42 * d, rail, gz),
      [
        [-0.35, ledge + 0.15],
        [0.35, ledge + 0.15],
        [0.35, ledge + 1.2],
        [0.15, ledge + 1.4],
        [-0.35, ledge + 1.4],
      ],
      { skip: [...INNER, 1, 5], gap: 0.9, len: A.detail ? 7 : 24, lift: 0.3, edges: [0, 0, 1, 0, 0] },
    );
  const lo = lean(s, y0, 0, gx, gz),
    hi = plan(y1, 0, gx, gz);
  uplight(A, ledge, lerp(ledge, y1, 0.8), 0.65, () => walls(A, lo, hi, y0, y1, fill, 0.09));
  A.rings(
    [
      r(y1, 0, 0, d1),
      r(y1, 0.1, 0.02, d1, 1),
      r(y1, 0.1, 0.3, d1),
      r(y1, 0.15, 0.33, d1, 1),
      r(y1, 0.15, 0.62, d1),
      r(y1, 0.23, 0.67, d1, 1),
      r(y1, 0.23, 0.72, d1, 0, 0.3),
    ],
    {
      cap: [false, true],
      capGlow: [0, s < 3 ? 0.4 : 0.55],
      capPanel:
        s === 3
          ? [
              { m: 1.6, c: 0.8, d: 0.4, line: 0.5 },
              { m: 0.8, d: -0.15 },
            ]
          : null,
    },
  );
}

function masses(A, hi) {
  const stone = (s, fn) => A.stone({ drift: [APART[s], RISE[s], APART[s]] }, fn);
  // walls of the cleft: scored from top to bottom, some cells lit, brighter toward the shaft
  const cleft = (q) =>
    A.panel(
      q,
      [
        { m: 1.6, c: 1.2, d: 0.4 },
        { m: 0.7, d: -0.15, fret: 4.4, lit: 0.12 },
      ],
      { glow: 0.3 },
    );
  const inner = (q) => A.panel(q, [{ m: 1.1, c: 0.6, d: 0.5, fill: 'light', strength: 0.24 }], { glow: 0.4 });
  const base = { 0: cleft, 3: (q) => A.panel(q, spine(width(q))), 6: cleft, 7: inner };
  // first storey: buttresses that keep to the slope of the pyramid while the wall between them stands back
  const rustic = (n) => (q) => {
    for (let j = 0; j < n; j++)
      A.panel(patch(q, j / n, (j + 1) / n, 0, 1), [
        { m: 2.4, c: 2.3, d: 1.1, s: 0.5 },
        { m: 0.9, d: -0.4, s: 0.3 },
        ...(j % 2 === n % 2 ? [{ m: 0.9, d: 0.22, fret: 2.6, lit: 0.08 }] : []),
      ]);
    for (let j = 0; j <= n; j++)
      fin(A, q, lerp(0.045, 0.955, j / n), -0.12, 0.95, [3.6, 2.6], [n > 3 ? 3.4 : 4.4, 0.8], hi && [{ m: 0.6, c: 0.5, d: 0.25 }], {
        b: hi ? 0.2 : 0,
      });
  };
  // beside the porch: a niche the height of the storey, and in it a blank tablet, the first of the missing stones
  const niche = (q) => {
    A.panel(q, [
      { m: 2.6, c: 3, d: 2.8, s: 0.6, ao: 0.6 },
      { m: 0.8, d: 0.2, fret: 2.2, lit: 0.12 },
    ]);
    A.stone({ drift: [0, 0, 2] }, () =>
      fin(
        A,
        q,
        0.5,
        0.2,
        0.78,
        [6.4, 4.4],
        [-0.2, -0.2],
        [
          { m: 0.8, c: 0.9, d: 0.3 },
          { m: 0.4, d: -0.1 },
        ],
        { back: -1.5, b: 0.2, face: { back: { glow: 0.7 }, bottom: { glow: 0.5 } } },
      ),
    );
  };
  // second: one great scored field to a side, raised in a moat of shadow
  const noble = (q) =>
    A.panel(q, [
      { m: 3.2, c: 4, d: 2, s: 0.5, ao: 0.65 },
      { m: 1.1, d: -1.2, s: 0.4 },
      { m: 1.3, d: 0.3, fret: 3.4, lit: 0.07 },
    ]);
  // third: a rank of tall lights between piers
  const lights = (n) => (q) => {
    const a = 0.1,
      w = (1 - 2 * a) / (2 * n - 1);
    A.face(patch(q, 0, 1, 0, 0.1));
    A.face(patch(q, 0, 1, 0.87, 1));
    for (let j = 0; j <= n; j++) A.face(patch(q, j ? a + (2 * j - 1) * w : 0, j < n ? a + 2 * j * w : 1, 0.1, 0.87));
    for (let j = 0; j < n; j++)
      A.panel(patch(q, a + 2 * j * w, a + (2 * j + 1) * w, 0.1, 0.87), [{ m: 0.02, c: 0.7, d: 1.3, s: 0.3, fill: 'light', strength: 0.4, ao: 0.6 }]);
    for (let j = 0; j <= n; j++) fin(A, q, a + (2 * j - 0.5) * w, -0.1, 0.94, [1.9, 1.3], [2.5, 0.5], null, { b: hi ? 0.15 : 0 });
  };
  // fourth: a raised field, nothing else
  const calm = (q) =>
    A.panel(q, [
      { m: 1.5, c: 1.8, d: -0.7, s: 0.5 },
      { m: 1, d: 0.3, s: 0.2 },
    ]);

  quarters(A, (front) => {
    if (front) {
      // in front the storey is cut back for the porch: a flank beside it, a core behind it
      stone(0, () => A.style({ block: 46 }, () => storey(A, 0, { ...base, 0: null, 2: niche, 4: rustic(3) }, { gx: 39.2 })));
      const c = (b) => quarter(G + b, G + b, 38.4 - b, 44 - b, 0.6, 2, 3.2);
      stone(0, () =>
        A.style({ block: 46 }, () => {
          A.rings(
            [
              { poly: c(0.3), y: S, glow: 0.9 },
              { poly: c(0), y: S + 0.3, edge: 1, glow: 0.3 },
            ],
            { cap: [true, false] },
          );
          A.rings(
            [
              { poly: c(0), y: 49.8 },
              { poly: c(0.3), y: 50.1, edge: 1, glow: 0.4 },
            ],
            { cap: [false, true], capGlow: [0, 0.4] },
          );
          walls(A, c(0), c(0), S + 0.3, 49.8, { ...base, 3: null, 2: (q) => porchWall(A, q, hi) });
        }),
      );
    } else stone(0, () => A.style({ block: 46 }, () => storey(A, 0, { ...base, 2: rustic(4), 4: rustic(3) })));
    stone(1, () => A.style({ block: 42 }, () => storey(A, 1, { ...base, 2: noble, 4: noble }, { rail: front ? 36 : PART(1) })));
    // at the ends of the attic, where the Opera in Paris has its gilded groups, two Victories. Drawn in full, not placed, so that they ride on the ledge
    if (front)
      stone(1, () => {
        A.block(5.4, 1.5, 4.2, { x: 45.6, y: 55.95, z: 47.6, c: 0.9, b: 0.16 });
        A.victory.call({ place: (key, build, t) => A.at(t, () => build(A)) }, 10.4, [45.6, 57.6, 47.6], { ry: 0.2 });
      });
    stone(2, () => A.style({ block: 38 }, () => storey(A, 2, { ...base, 2: lights(4), 4: lights(3) })));
    stone(3, () => A.style({ block: 34 }, () => storey(A, 3, { ...base, 2: calm, 4: calm })));
    // the gaps: a ribbon of light, weaker with every storey, prisms hovering in front of it, brackets above
    A.use('glow', { strength: 0.35 }, () =>
      A.rings(
        [
          { poly: plan(P, -2), y: P - 0.05 },
          { poly: plan(P, -2), y: S + 0.05 },
        ],
        { cap: [false, false] },
      ),
    );
    BELT.slice(0, 3).forEach(([y, d], s) => {
      const side = (k) => A.run(plan(y), null, { skip: [...INNER, 1, 5], each: (i, L) => teeth(A, L, y, d, k) });
      A.stone({ drift: [APART[s], RISE[s] + 1, APART[s]] }, () => {
        A.use('light', { strength: 0.75 - 0.13 * s }, () =>
          A.rings(
            [0.76, 1.34].map((k, i) => ({ poly: plan(y, -0.12 * d, PART(s + 1) + 0.6, PART(s + 1) + 0.6), y: y + k * d, edge: i * 0.35 })),
            { cap: [false, false] },
          ),
        );
        side(0);
      });
      if (hi) stone(s + 1, () => side(1));
    });
  });
}
/** The back wall of the porch: pilasters behind the columns, a reader's door and a scored field in each bay. */
function porchWall(A, q, hi) {
  const u = (x) => (x - 9) / 28.8,
    a = [9, 15.7, 23.8, 31.9, 37.8].map(u);
  A.face(patch(q, 0, a[1], 0, 1));
  A.face(patch(q, a[3], 1, 0, 1));
  for (const j of [1, 2]) {
    A.face(patch(q, a[j], a[j + 1], 0, 0.27));
    A.panel(patch(q, a[j], a[j + 1], 0.27, 1), [
      { m: 1.7, c: 1.4, d: 0.5 },
      { m: 0.6, d: -0.15, fret: 1.8, lit: 0.12 },
    ]);
  }
  for (const j of [1, 2, 3]) fin(A, q, a[j], 0, 0.95, [2.6, 2.2], [0.9, 0.7], hi && [{ m: 0.5, c: 0.4, d: 0.16 }]);
  for (const x of [19.75, 27.85])
    A.at({ p: [x, S + 0.3, 44.2] }, () => {
      for (const s of [-1, 1])
        slab(
          A,
          [
            [s * 1.5, 0],
            [s * 2.35, 0],
            [s * 2.35, 6.2],
            [s * 1.5, 6.2],
          ],
          0,
          0.9,
          { b: 0.07 },
        );
      slab(
        A,
        [
          [-2.7, 6.5],
          [2.7, 6.5],
          [2.7, 7.5],
          [-2.7, 7.5],
        ],
        0,
        1.2,
        { b: 0.08 },
      );
      A.lightPane(
        [
          [-1.45, 0, 0.25],
          [1.45, 0, 0.25],
          [1.45, 6.2, 0.25],
          [-1.45, 6.2, 0.25],
        ],
        { strength: 0.3, border: 0.2 },
      );
    });
}

// ------------------------------------------------------------------ mantles: facings that have come away, 8 m off and still parallel to the wall they left
const FIELD = (w) => [
  { m: w * 0.12, c: w * 0.16, d: 0.9, s: 0.6 },
  { m: w * 0.05, d: -0.3, s: 0.25 },
];
const SCORED = (w) => [...FIELD(w), { m: w * 0.06, d: 0.2, s: 0.18, fret: w * 0.17, lit: 0.07 }];
const GROOVE = [
  { m: 1.4, c: 0.9, d: 0.6, s: 0.3 },
  { m: 0.55, d: -0.25, s: 0.12 },
]; // on their long narrow sides, which are what one sees from the front
const OFF = 8,
  THICK = 6;
/** The frame of a wall: x along it, y up its slope, z out from it. v(y): where on the slope the outer face of a mantle has the height y. */
const wall = (A, side, fn) => {
  const L = side ? LX : LZ;
  A.at(side ? { p: [X(P), P, 0], ry: PI / 2, rx: -L } : { p: [0, P, Z(P)], rx: -L }, () =>
    fn((y) => (y - P - (OFF + THICK) * sin(L)) / cos(L), side ? -1 : 1),
  );
};
/** Pieces are outlines in (a, y): a metres from the axis of the cleft, y the height of the outer face. The last is cut like a blade. */
const PIECES = [
  [
    1,
    [
      [10, 25],
      [34, 35],
      [24.9, 86.1],
      [10, 86.1],
    ],
    SCORED,
  ],
  [
    2,
    [
      [10, 88.9],
      [24.4, 88.9],
      [20.4, 112],
      [12.4, 134],
      [10, 131.6],
    ],
  ],
];
function mantle(A, side) {
  wall(A, side, (v, s) =>
    PIECES.forEach(([k, o, relief]) => {
      const q = o.map(([a, y]) => [s * a, v(y)]),
        w = Math.abs(o[1][0] - o[0][0]),
        v0 = q[0][1],
        blade = !relief,
        z0 = OFF + k * 0.3,
        z1 = z0 + THICK,
        thin = (y) => z1 - (y - v0) * 0.055;
      A.stone({ drift: [0, 0.4 * RISE[k], APART[k] + OFF + 1.5 * k] }, () => {
        A.style({ block: 38 }, () =>
          slab(A, q, blade ? (y) => z0 + (y - v0) * 0.03 : z0, blade ? thin : z1, {
            b: 0.45,
            long: GROOVE,
            front: relief
              ? relief(w)
              : [
                  { m: 2, c: 1.2, d: 0.7, s: 0.5 },
                  { m: 0.9, d: -0.25, s: 0.2 },
                ],
          }),
        );
        if (blade) A.bar([s * 14, v(96), thin(v(96)) - 0.4], [s * 14, v(116), thin(v(116)) - 0.4], 0.5, { h: 0.5, strength: 0.9 });
      });
    }),
  );
}
function mantles(A) {
  quarters(A, (front) => {
    mantle(A, true);
    if (!front) return mantle(A, false);
    // in front only the upper pair remains, two ears that rise from the level of the Eye and are cut to its circle
    const R = 14.9,
      C = EYE[1],
      a = Math.acos(9.6 / R),
      g = 1.4 / R,
      n = 6,
      bite = [...Array(n + 1)].map((_, i) => {
        const t = lerp(a, g, i / n);
        return [cos(t) * R, C + sin(t) * R];
      });
    wall(A, false, (v) =>
      A.stone({ drift: [0, 3, APART[2] + OFF] }, () => {
        const q = (p) => p.map(([x, y]) => [x, v(y)]),
          hole = q([
            [13.6, 101.4],
            [16.6, 95.4],
            [19.4, 95.4],
            [16.9, 113],
            [13.6, 122],
          ]);
        A.style({ block: 38 }, () =>
          A.extrude(q([...bite, [23.2, 88.9], [19.4, 113], [12, 136], [9.6, 133.6]]), {
            depth: THICK,
            z0: OFF,
            b: 0.45,
            holes: [hole],
            holeGlow: 0.6,
          }),
        );
        A.stone({ drift: [0, 0, 1.6] }, () =>
          slab(A, shrink(hole, 0.6), OFF + 1.8, OFF + THICK - 0.9, {
            b: 0.2,
            front: [
              { m: 0.6, d: 0.22 },
              { m: 0.3, d: -0.08, fret: 1.3, lit: 0.1 },
            ],
          }),
        );
      }),
    );
  });
}
/** Pull a convex outline inward by d. */
function shrink(o, d) {
  const p = ccw(o),
    n = p.length;
  return p.map((b, i) => {
    const a = p[(i + n - 1) % n],
      c = p[(i + 1) % n],
      u = vec.norm([b[0] - a[0], b[1] - a[1], 0]),
      w = vec.norm([c[0] - b[0], c[1] - b[1], 0]),
      k = d / max(0.2, 1 + u[0] * w[0] + u[1] * w[1]);
    return [b[0] - (u[1] + w[1]) * k, b[1] + (u[0] + w[0]) * k];
  });
}

// ------------------------------------------------------------------ the tip: the last 38 m, lifted off in four pieces over a crystal
function tip(A) {
  const Y0 = 153,
    x = (y) => 17.8 - 0.392 * (y - Y0),
    g = 1.9,
    T = (y, w = x(y)) => quarter(g, g, w, w, w * 0.09, min(0.6, (w - g) / 4), max(0.3, lerp(5.2, 0.3, (y - Y0) / 37)));
  const field = (q) =>
      A.panel(q, [
        { m: 1.4, c: 1.3, d: 0.9, s: 0.3, ao: 0.65 },
        { m: 0.7, d: -0.4, s: 0.2 },
        { m: 0.6, d: 0.15, fret: 2, lit: 0.1 },
      ]),
    lit = (q) => A.face(q, { glow: 0.8 });
  A.stone({ drift: [0, 18, 0] }, () =>
    quarters(A, () => {
      // below, a last storey of the pyramid, its underside drawn down to the crystal like the back of a cut gem
      A.stone({ drift: [1.6, 0, 1.6] }, () =>
        A.style({ block: 30 }, () => {
          A.rings(
            [
              { poly: T(Y0, 8.4), y: 148.6, glow: 0.85 },
              { poly: T(Y0, 17.4), y: Y0 - 0.5, glow: 0.4 },
              { poly: T(Y0, 18), y: Y0, edge: 1, glow: 0.2 },
              { poly: T(Y0, 18), y: Y0 + 1.5 },
              { poly: T(Y0, 17.6), y: Y0 + 1.8, edge: 1 },
              { poly: T(Y0, 16.4), y: Y0 + 1.9 },
            ],
            { cap: [true, false], capGlow: [1, 0] },
          );
          walls(A, T(Y0, 16.4), T(175.5), Y0 + 1.9, 175.5, { 2: field, 4: field, 7: lit });
          A.rings(
            [
              { poly: T(175.5), y: 175.5 },
              { poly: T(175.5, x(175.5) + 0.3), y: 175.6, edge: 1 },
              { poly: T(175.5, x(175.5) + 0.3), y: 176.4 },
              { poly: T(175.5), y: 176.7, edge: 1 },
            ],
            { cap: [false, true], capGlow: [0, 0.6] },
          );
        }),
      );
      // above, the pyramidion
      A.stone({ drift: [2.6, 3, 2.6] }, () => {
        A.rings(
          [
            { poly: T(178, x(178) - 0.35), y: 178, glow: 0.8 },
            { poly: T(178), y: 178.35, edge: 1, glow: 0.3 },
          ],
          { cap: [true, false], capGlow: [0.8, 0] },
        );
        walls(A, T(178), T(189.7), 178.35, 189.7, { 7: lit });
        A.rings(
          [
            { poly: T(189.7), y: 189.7 },
            { poly: T(190, x(190) - 0.1), y: 190, edge: 1 },
          ],
          { cap: [false, true] },
        );
      });
    }),
  );
  A.stone({ drift: [0, 9, 0] }, () =>
    A.at({ p: [0, 0, CZ] }, () => A.crystal({ h: 34, r: 4.6, n: 8, y: 129, lo: 0.5, hi: 0.44, strength: 0.55, skew: 0.02 })),
  );
}

// ------------------------------------------------------------------ the Eye: rings of stones that do not touch, stepping back to an iris; open above and below, where the axis passes
function eye(A, hi) {
  const ring = (sec, n, open, out, edges) =>
    A.mirror(() => {
      const st = (PI - 2 * open) / n;
      for (let i = 0; i < n; i++) {
        const a = open + i * st,
          g = 0.045,
          m = a + st / 2;
        A.stone({ drift: [sin(m) * out, 0, cos(m) * out] }, () =>
          A.at({ p: [0, n > 4 && i % 2 ? 0.7 : 0, 0] }, () => A.revolve(sec, { a0: a + g, a1: a + st - g, seg: hi ? 3 : 2, edges, glow: 0.3 })),
        );
      }
    });
  A.at({ p: EYE, rx: PI / 2 }, () =>
    A.style({ color: 'watch' }, () => {
      // the axis of the rings looks out along +z
      ring(
        [
          [10.3, -2.6],
          [13, -2.6],
          [13, 1.5],
          [12.5, 2],
          [11.9, 2],
          [11.6, 2.7],
          [10.8, 2.7],
          [10.3, 2.2],
        ],
        5,
        0.17,
        2.8,
        [0, 0, 1, 0, 0, 0, 1, 0],
      );
      ring(
        [
          [7.7, -2.4],
          [9.7, -2.4],
          [9.7, 1.2],
          [9.4, 1.5],
          [8.1, 0.9],
          [7.7, 0.5],
        ],
        3,
        0.23,
        1.8,
        [0, 0, 1, 0, 1, 0],
      );
      ring(
        [
          [6, -2.8],
          [7.1, -2.8],
          [7.1, -0.4],
          [6.9, -0.2],
          [6.2, -0.6],
          [6, -0.9],
        ],
        2,
        0.3,
        1,
        [0, 0, 1, 0, 1, 0],
      );
      A.use('glow', { strength: 0.8 }, () =>
        A.loft(
          oct(5.4),
          [
            [0, -2.6],
            [0.45, -2.2],
          ],
          { cap: [false, false] },
        ),
      );
    }),
  );
  // the iris: an amber brilliant, its table turned toward the Forum
  A.at({ p: EYE }, () =>
    A.stone({ drift: [0, 0, 1] }, () => {
      const R = (r, z, t) => [...Array(8)].map((_, i) => [cos(((i + t) * PI) / 4) * r, sin(((i + t) * PI) / 4) * r, z]),
        rows = [R(4.9, 0, 0), R(3.3, 1.5, 0.5), R(1.8, 2.1, 1)],
        facet = (...f) => {
          const c = f.reduce((m, q) => vec.add(m, q, 1 / f.length), [0, 0, 0]);
          f.forEach((q, i) => A.tri(c, q, f[(i + 1) % f.length], { edge: [0, 1, 1] }));
        };
      A.use('crystal', { color: 'watch', strength: 0.42 }, () => {
        for (let j = 0; j < 2; j++)
          for (let i = 0; i < 8; i++) {
            const [a, b] = [rows[j], rows[j + 1]],
              k = (i + 1) % 8;
            facet(a[i], a[k], b[i]);
            facet(a[k], b[k], b[i]);
          }
        for (let i = 0; i < 8; i++) facet(rows[0][(i + 1) % 8], rows[0][i], [0, 0, -2.6]);
      });
      A.use('crystal', { color: 'watch', strength: 1 }, () => facet(...rows[2]));
    }),
  );
}

// ------------------------------------------------------------------ the archive: what the city has left out, filed by rank
// tablets, and among them keystones, drums, the apex of a split pediment: edges lit, faces dark, because the light stands behind them
const MISSING = [
  [
    [-1.5, -2.7],
    [1.5, -2.7],
    [1.5, 2.7],
    [-0.6, 2.7],
    [-1.5, 1.8],
  ],
  [
    [-1.1, -1.9],
    [1.1, -1.9],
    [1.75, 1.9],
    [-1.75, 1.9],
  ],
  [...Array(8)].map((_, i) => [sin(((i + 0.5) * PI) / 4) * 1.75, cos(((i + 0.5) * PI) / 4) * 1.75]),
  [
    [-1.9, -1.3],
    [1.9, -1.3],
    [1.9, -0.6],
    [0, 1.1],
    [-1.9, -0.6],
  ],
];
const missing = (Q, k, near) =>
  slab(Q, MISSING[k], -0.35, 0.35, {
    b: near ? 0.09 : 0,
    rim: 0.4,
    glow: 0.5,
    front: near && [{ m: 0.34, c: k ? 0 : 0.35, d: 0.12, fret: 0.75, lit: 0.08 }],
  });
function archive(A, hi) {
  A.at({ p: [0, 0, CZ] }, () => {
    // the floor of the cleft, in two halves
    A.style({ fret: 1.9, glow: 0.06 }, () => {
      for (const s of [1, -1])
        for (const t of [1, -1]) {
          for (let z = 9; z < (s > 0 ? 43 : 66); z += 8.2) {
            const d = s > 0 && z > 41 ? 2.3 : 7.9;
            A.block(5.1, 0.4, d, { x: t * 4.1, y: P, z: s * (z + 0.05 + d / 2), b: 0.05, face: TOP });
          } // the last slab in front stops where the floor of the portico begins
          for (let x = 9; x < 76; x += 8.2) A.block(7.9, 0.4, 5.1, { x: s * (x + 4), y: P, z: t * 4.1, b: 0.05, face: TOP });
        }
    });
    // the shaft: a prism of light in a kerb, from the floor to the crystal, fainter as it climbs
    A.revolve(section(4, 5, P + 0.1, S + 0.6, 0.12), { seg: 8, a0: PI / 8, a1: PI / 8 + 2 * PI, edges: sectionEdges });
    [0.3, 0.23, 0.17, 0.12].forEach((strength, i) =>
      A.use('light', { strength }, () =>
        A.loft(
          oct(2.9),
          [
            [i * 0.3, lerp(P, 130, i / 4)],
            [i * 0.3 + 0.3, lerp(P, 130, (i + 1) / 4)],
          ],
          { cap: [false, false] },
        ),
      ),
    );
  });
  for (const [z0, z1] of [
    [51, -3.6],
    [-16.4, -78],
  ])
    A.lightSlab(
      [
        [-1.3, z0],
        [1.3, z0],
        [1.3, z1],
        [-1.3, z1],
      ],
      S - 0.1,
      S - 0.02,
      { strength: 0.36, border: 0.3, under: false },
    );
  // They hang in rows, a pair to every rank, like the wings of a stage: each pair a little nearer the axis than the one before it.
  // The axis stays free. The higher, the fewer. None is instanced: each carries its own cut of the endless pattern, and gives way with the masses.
  const R = rng(41);
  quarters(A, (front) => {
    for (let j = 0; j < 17; j++) {
      const y = 19.5 + j * 6.9,
        keep = lerp(0.95, 0.5, j / 16) * (hi ? 1 : 0.55),
        near = hi && j < 5,
        s = BELT.findIndex(([h]) => y < h + 4),
        out = APART[s] * 0.75;
      for (const [z, far, step] of [
        [true, min(Z(y) - 6, front && y < 50 ? 40 : 99), 8.6],
        [false, X(y) - 8, 11.5],
      ])
        for (let a = 11.5, i = 0; a < far; a += step, i++) {
          const r = R(),
            k = r < 0.7 ? 0 : r < 0.82 ? 1 : r < 0.92 ? 2 : 3,
            off = lerp(3.1, 5.2, min(1, i / 4)) + j * 0.1;
          if (R() > keep) continue;
          A.stone({ drift: [out, RISE[s] * 0.75 + r - 0.4, out] }, () =>
            A.at(z ? { p: [off, y, a] } : { p: [a, y, off], ry: PI / 2 }, () => missing(A, k, near)),
          );
        }
    }
    // galleries of hard light along the walls, one at every gap
    BELT.slice(0, 3).forEach(([y, d], s) => {
      const h = y + 1.02 * d,
        z1 = Z(y) - 4,
        x1 = X(y) - 4,
        g = PART(s) - 0.8;
      A.lightSlab(
        [
          [g, 11],
          [g, z1],
          [g + 1.4, z1],
          [g + 1.4, 11],
        ],
        h - 0.12,
        h,
        { strength: 0.5, border: 0.3 },
      );
      A.lightSlab(
        [
          [11, g],
          [x1, g],
          [x1, g + 1.4],
          [11, g + 1.4],
        ],
        h - 0.12,
        h,
        { strength: 0.5, border: 0.3 },
      );
    });
  });
  // a few are always on their way, up or down the shaft, turning as they go
  A.mover(
    'tabularium.missing',
    (Q) => missing(Q, 0, true),
    5,
    (i, t, m) => {
      const u = (i / 5 + t * 0.006 * (i % 2 ? 1 : -1)) % 1,
        v = u < 0 ? u + 1 : u,
        k = 0.62 * min(1, 12 * v, 12 * (1 - v));
      m.makeRotationY(t * 0.12 + i * 2)
        .scale({ x: k, y: k, z: k })
        .setPosition(0, lerp(20, 116, v), CZ);
    },
  );
}

// ------------------------------------------------------------------ at the corners, an obelisk split down the middle: the pyramid in small
function corners(A, hi) {
  const inner = (y) => 0.4 + y * 0.024,
    outer = (y) => 3.7 - y * 0.036,
    deep = (y) => 2 - y * 0.024;
  for (const [z, a] of [
    [49, 1],
    [-69, 3],
  ])
    A.mirror(() =>
      A.at({ p: [72.5, P, z], ry: (a * PI) / 4 }, () => {
        A.block(9.6, 1.3, 5.6, { y: 0.25, c: 1.1, b: 0.16 });
        A.stone({ drift: [0, 0.4, 0] }, () => A.block(8.4, 1.6, 4.7, { y: 1.85, c: 0.9, b: 0.16, taper: 0.2 }));
        A.bar([0, 3.4, 0], [0, 20, 0], 0.34, { strength: 0.8 });
        A.at({ p: [0, 3.8, 0] }, () =>
          A.mirror(() =>
            [
              [0, 9.6],
              [10, 20.4],
              [21, 31],
            ].forEach(([y0, y1], k) =>
              A.stone({ drift: [0.5 + 0.5 * k, 0.5 * k + 0.1, 0] }, () => {
                const f = (y, x0 = inner(y), x1 = outer(y), h = [y, y]) => [
                    [x0, h[0], deep(y)],
                    [x1, h[1], deep(y)],
                    [x1, h[1], -deep(y)],
                    [x0, h[0], -deep(y)],
                  ],
                  relief = hi && k < 2 ? [{ m: 0.42, c: 0.45, d: 0.2 }, ...(k ? [{ m: 0.2, d: -0.06, fret: 0.7, lit: 0.12 }] : [])] : null;
                A.hexa(f(y0), k < 2 ? f(y1) : f(y1, inner(y1), outer(y1), [y1, y1 - 3.4]), {
                  b: 0.14,
                  face: { left: { glow: 0.7 } },
                  panel: relief ? { front: relief, back: relief } : {},
                });
              }),
            ),
          ),
        );
      }),
    );
}

export function build(A) {
  const hi = A.detail > 0;
  podium(A, hi);
  stair(A, hi);
  portico(A, hi);
  masses(A, hi);
  mantles(A);
  tip(A);
  eye(A, hi);
  archive(A, hi);
  corners(A, hi);
  A.mark('door', [0, S, 38]);
  A.mark('eye', EYE);
  A.mark('shaft', [0, S, CZ]);
  A.mark('tip', [0, 190, CZ]);
}
