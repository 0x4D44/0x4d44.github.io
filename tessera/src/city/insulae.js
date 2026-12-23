// The insulae: the towers of the outer city, standing all round the centre in the luminous mist of the Lacus.
// They stand on the corners of the tiling the Forum is paved with, one silver step smaller than the streets of the tesseract, and a tower is as
// high as its corner lies deep inside the slice, along the two directions nobody can see. So the skyline is a cross-section too: move
// the slice and the towers climb and sink like the pipes of an organ, and while some go under others come up.
// Each is a Roman tenement and a Paris apartment house by way of Ulnar: a chamfered prism of the one grey, arcaded under its cornice,
// roofed with a sunk court, a crystal mansard or a lantern. Where the city has to be seen past them they stay low: to the south-south-west,
// along the harbour's way out, on both sides of the aqueduct, and behind the pyramid, which needs the sky to itself.
import { abVertices, abEdges } from '../kit/tiling.js';
import { archShape, ccw, lerp, oct, rect, smooth } from '../kit/solids.js';
import { EDGE, LACUS_Y, SILVER } from './plan.js';

const { abs, atan2, cos, hypot, max, min, PI, pow, round, sin, SQRT1_2: K } = Math,
  STEP = EDGE / SILVER,
  FOOT = LACUS_Y - 3;
const chance = (x, z, k) => {
  const v = sin(x * 0.0713 + z * 0.1297 + k * 7.31) * 43758.5453;
  return v - Math.floor(v);
};

// ------------------------------------------------------------------ where a tower may stand, and how high it may be there
function ceiling(x, z) {
  const r = hypot(x, z),
    ne = (x - z) * K,
    nw = -(x + z) * K;
  if (ne > 0 && abs(nw) < 215) return null; // the way out of the harbour, through the ring gate
  if (nw > 0 && nw < 1420 && abs(ne) < 92) return null; // the aqueduct
  const a = atan2(x, z),
    from = (b) => abs(atan2(sin(a - b), cos(a - b))); // bearing: 0 south, + toward the east
  const near = 1 - smooth(0.5, 1.15, from(-0.366)),
    valley = 1 - smooth(0.34, 0.92, from(2.98));
  // every monument keeps an open vista behind it: the towers gather in the eight directions between
  const vista = lerp(0.36, 1.08, smooth(0.1, 0.8, (1 - cos(a * 8)) / 2)),
    hills = vista * (0.94 + 0.1 * sin(a * 3 + 0.6));
  return lerp(
    lerp(lerp(78, 240, smooth(620, 1300, r)) * hills, lerp(34, 78, smooth(700, 1500, r)), valley),
    lerp(-34, 120, smooth(1080, 1420, r)),
    near,
  );
}

// ------------------------------------------------------------------ the parts of a tower, y = 0 at its cornice
const sides = (P, poly, fn) => P.run(poly, null, { each: fn }); // fn(i, L): x along side i, z out of it
/** One storey: a chamfered prism of its own, with a band of light in the joint under it. */
function storey(P, poly, y0, y1, { q = 1, out = 0, lift = 0, joint = 2.4, glow = 0.16, roof = null, block = 0 } = {}) {
  const b = q > 1 ? 0.7 : 0,
    top = roof ? { capPanel: roof } : {};
  if (joint)
    P.use('glow', { color: 'stand', strength: glow }, () =>
      P.loft(
        poly,
        [
          [1.6, y0 - joint - 0.2],
          [1.6, y0 + 0.2],
        ],
        { cap: [false, false] },
      ),
    );
  P.style(block ? { block } : { block: 0, fret: 12 }, () =>
    P.stone({ drift: [0, lift, 0] }, () =>
      P.loft(
        poly,
        [
          ...(b
            ? [
                [b, y0],
                [0, y0 + b, 1],
              ]
            : [[0, y0]]),
          ...(out
            ? [
                [0, y1 - out * 1.7],
                [-out, y1 - out * 0.8, 1],
                [-out, y1],
              ]
            : [[0, y1]]),
        ],
        { cap: [q > 0, true], ...top },
      ),
    ),
  );
}
/** Bays: round-headed openings, a slot of light in some, and piers between. Painted on, since nobody ever stands nearer than 100 m. */
function bays(P, poly, y0, y1, step, { q = 1, pier = q > 1, lit = 0.5, round: head = true, key = 0 } = {}) {
  const off = q > 1 ? 0.3 : q ? 0.45 : 0.8;
  sides(P, poly, (i, L) => {
    const n = max(1, round((L - 2) / step)),
      w = (L - 2) / n,
      o = w * (n > 1 ? 0.56 : 0.44),
      h = y1 - y0;
    for (let j = 0; j < n; j++) {
      const x = (j - (n - 1) / 2) * w,
        shape = head
          ? archShape(o, h - o / 2, { y: y0, n: q > 1 ? 4 : 2, x })
          : [
              [x - o / 2, y0],
              [x + o / 2, y0],
              [x + o / 2, y1],
              [x - o / 2, y1],
            ];
      P.style({ ao: 0.32, strength: 0.42 }, () => P.face(ccw(shape).map(([a, c]) => [a, c, off])));
      const c = chance(i * 13 + key, j * 29 + y0, 3);
      if (c > lit) continue;
      const a = y0 + h * 0.06,
        e = y1 - (head ? o / 2 : 0) - h * (0.08 + c * 0.3),
        g = max([1, 0.62, 0.42][q], o * 0.11);
      P.use('glow', { color: 'stand', strength: 0.6 }, () =>
        P.face([
          [x - g, a, off + 0.25],
          [x + g, a, off + 0.25],
          [x + g, e, off + 0.25],
          [x - g, e, off + 0.25],
        ]),
      );
    }
    if (pier)
      for (let j = 0; j <= n; j++) {
        const x = (j - n / 2) * w,
          g = w * 0.13,
          d = 1.5,
          A = y0 - 0.6,
          B = y1 + 0.9;
        P.face([
          [x - g, A, d],
          [x + g, A, d],
          [x + g, B, d],
          [x - g, B, d],
        ]);
        P.face([
          [x + g, A, d],
          [x + g, A, 0],
          [x + g, B, 0],
          [x + g, B, d],
        ]);
        P.face([
          [x - g, A, 0],
          [x - g, A, d],
          [x - g, B, d],
          [x - g, B, 0],
        ]);
      }
  });
}
const pyramid = (r) => [
  { m: r * 0.17, d: 1.9, line: 0.8 },
  { m: r * 0.13, d: -1.2, fill: 'pyramid', apex: r * 0.34 },
];
const tapered = (P, x, z, w, d, y0, y1, k = 0.45, lean = 0) =>
  P.hexa(
    [
      [x - w, y0, z + d],
      [x + w, y0, z + d],
      [x + w, y0, z - d],
      [x - w, y0, z - d],
    ],
    [
      [x + lean - w * k, y1, z + d * k],
      [x + lean + w * k, y1, z + d * k],
      [x + lean + w * k, y1, z - d * k],
      [x + lean - w * k, y1, z - d * k],
    ],
  );

// ------------------------------------------------------------------ five towers. deep: how far each is modelled below its cornice
const BLOCK = rect(54, 44, 13),
  HOUSE = rect(50, 38, 8);
const PIPES = [
  [-15, -6, 17, 0, 5],
  [17.5, -12, 13.5, -21, -7],
  [11.5, 17, 12, -40, 9],
  [-16.5, 25.5, 9.5, -57, -6],
];
const TOWERS = {
  // the insula: three storeys round a court
  block: {
    deep: 64,
    plans: [[0, 0, BLOCK]],
    crown(P, q) {
      storey(P, BLOCK, -64, -37, { q, joint: 0, block: q > 0 ? 60 : 0 });
      if (q > 1) bays(P, BLOCK, -58, -41, 11, { q, lit: 0.35, round: false, pier: false });
      storey(P, BLOCK, -34.4, -10, { q, lift: 1.6 });
      bays(P, BLOCK, -32.6, -13, q > 0 ? 9 : 18, { q, key: 5 });
      const court =
        q > 0
          ? [
              { m: 8, d: 6.2, line: 1 },
              { m: 3, d: 0.6, fill: 'light' },
            ]
          : [{ m: 9, d: 9, fill: 'light' }];
      storey(P, BLOCK, -7.6, 0, { q, out: 1.8, lift: 4, roof: court });
      if (q > 1)
        P.use('crystal', { color: 'rose', strength: 0.4 }, () => {
          for (const [x, z, h] of [
            [-21.5, 6, 8],
            [-22, -4, 6],
            [22, 9, 7],
            [21.5, -1, 9],
            [22, -9, 6],
          ])
            P.crystal({ h, r: 2.3, n: 5, x, z, y: 0.2, color: 'rose', strength: 0.4, seed: h });
        });
    },
  },
  // four prisms that do not touch, each with a sunk roof and a low pyramid: what the towers of Ulnar look like from above
  pipes: {
    deep: 74,
    plans: PIPES.map(([x, z, r]) => [x, z, oct(r)]),
    crown(P, q) {
      PIPES.forEach(([x, z, r, top, k], i) => {
        const O = oct(r),
          y = top - 17;
        P.at({ p: [x, 0, z] }, () =>
          P.stone({ drift: [0, k, 0] }, () => {
            storey(P, O, -74, y - 2.6, { q, joint: 0 });
            if (q > 0) storey(P, O, y, top, { q, out: 1.1, lift: 2, glow: 0.26, roof: pyramid(r) });
            else {
              P.use('glow', { color: 'stand', strength: 0.26 }, () =>
                P.loft(
                  O,
                  [
                    [1.6, y - 2.6],
                    [1.6, y + 0.2],
                  ],
                  { cap: [false, false] },
                ),
              );
              P.loft(
                O,
                [
                  [0, y],
                  [0, top - 1.5],
                  [r * 0.24, top],
                  [r * 0.9, top + r * 0.24],
                ],
                { cap: [false, true] },
              );
            }
            if (q > 0) bays(P, O, max(-72, y - 34), y - 5, 9, { q: 1, lit: 0.4, key: i * 7, round: false });
            if (q > 1) bays(P, O, y + 1.6, top - 4, 7, { q: 1, lit: 0.3, key: i * 3 });
          }),
        );
      });
    },
  },
  // the Paris house: an arcaded storey, a deep cornice, and a mansard of dark crystal
  house: {
    deep: 60,
    plans: [[0, 0, HOUSE]],
    crown(P, q) {
      storey(P, HOUSE, -60, -27.5, { q, joint: 0 });
      if (q > 1) bays(P, HOUSE, -54, -32, 10, { q, lit: 0.4, round: false, pier: false });
      storey(P, HOUSE, -25, 0, { q, out: 2.4, lift: 1.8 });
      bays(P, HOUSE, -23, -6.4, q > 0 ? 8.2 : 16, { q, key: 11 });
      P.stone({ drift: [0, 4, 0] }, () =>
        P.use('crystal', { color: '#6FA39E', strength: 0.16 }, () =>
          P.loft(
            rect(45, 33, 7),
            q > 0
              ? [
                  [0, 0.9],
                  [2.6, 12],
                  [7.5, 17.4],
                ]
              : [
                  [0, 0.9],
                  [4, 16.4],
                ],
            { cap: [false, q === 0] },
          ),
        ),
      );
      if (q > 0)
        for (const sx of [-1, 1])
          for (const sz of [-1, 1])
            P.stone({ drift: [sx, 4.4, sz] }, () => P.bar([sx * 20.4, 0.6, sz * 14.4], [sx * 16.4, 16.6, sz * 10.4], 1.7, { mat: 'stone', h: 1.7 }));
      if (q > 0)
        P.stone({ drift: [0, 7, 0] }, () =>
          P.loft(rect(33, 21, 4), [
            [1, 17.9],
            [0, 18.6, 1],
            [0, 19.8],
            [4.5, 21.8],
          ]),
        );
      for (const s of [-1, 1]) P.stone({ drift: [s * 1.5, 6, 0] }, () => tapered(P, s * 26.6, 0, 1.5, 7, -7, 30, 0.35, s * 2.4));
    },
  },
  // the lantern: two stages, and over them four blades that lean away from a tall crystal. For the corners that lie deepest
  lantern: {
    deep: 66,
    plans: [[0, 0, oct(17)]],
    crown(P, q) {
      storey(P, oct(17), -66, -23, { q, joint: 0, out: 1.4 });
      bays(P, oct(17), -52, -30, 7, { q, key: 2 });
      storey(P, oct(13), -20.4, -1, { q, out: 1.3, lift: 3, glow: 0.26 });
      if (q > 0) bays(P, oct(13), -18.4, -6, 11, { q: 1, lit: 0.8, key: 4 });
      P.stone({ drift: [0, 9, 0] }, () => P.crystal({ h: 25, r: 4.4, n: 6, y: 1.5, color: 'stand', strength: 0.7, seed: 3 }));
      P.around(
        4,
        () => {
          P.stone({ drift: [0, 4, 2] }, () =>
            P.hexa(
              [
                [-3.4, -0.4, 12.4],
                [3.4, -0.4, 12.4],
                [3.4, -0.4, 8.6],
                [-3.4, -0.4, 8.6],
              ],
              [
                [-3, 13.2, 14.6],
                [3, 13.2, 14.6],
                [3, 13.2, 11.6],
                [-3, 13.2, 11.6],
              ],
            ),
          );
          P.stone({ drift: [0, 9, 4] }, () =>
            P.hexa(
              [
                [-2.9, 14.6, 14.9],
                [2.9, 14.6, 14.9],
                [2.9, 14.6, 11.9],
                [-2.9, 14.6, 11.9],
              ],
              [
                [-0.5, 38, 18.6],
                [0.5, 38, 18.6],
                [0.5, 38, 17.6],
                [-0.5, 38, 17.6],
              ],
            ),
          );
        },
        { a0: PI / 4 },
      );
    },
  },
  // the ala: two canted blades with a spine of light between them. Few, far out, and very tall
  ala: {
    deep: 60,
    plans: [[0, 0, rect(30, 20, 6)]],
    crown(P) {
      storey(P, rect(30, 20, 6), -60, 0, { q: 0, joint: 0, out: 1.4 });
      P.use('glow', { color: 'stand', strength: 0.8 }, () => tapered(P, 0, 0, 0.7, 1.6, 1, 74, 0.5));
      for (const s of [-1, 1])
        [
          [2, 34, 4.4, 8, 0.86, 0],
          [36.4, 66, 3.7, 6.8, 0.78, 2.2],
          [68.4, 104, 2.8, 5.2, 0.12, 5],
        ].forEach(([y0, y1, w, d, k, x], i) =>
          P.stone({ drift: [s * (1 + i), 2 + i * 3, 0] }, () => tapered(P, s * (7.6 + x), 0, w, d, y0, y1, k, s * [2.2, 2.8, 5][i])),
        );
    },
  },
};
/** From the lake up to the part that is modelled: one unit high, so that it can be stretched. */
const shaft = (T) => (P) => {
  for (const [x, z, poly] of T.plans)
    P.at({ p: [x, 0, z] }, () =>
      P.style({ ao: 0.8, fret: 12 }, () => {
        P.loft(
          poly,
          [
            [0, 0],
            [0, 1],
          ],
          { cap: [false, false] },
        );
        sides(P, poly, (i, L) => {
          const n = max(1, round(L / 15));
          for (let j = 0; j < n; j++) {
            const w = L / n,
              a = (j - (n - 1) / 2) * w,
              g = w * 0.2;
            P.style({ ao: 0.35, strength: 0.45 }, () =>
              P.face([
                [a - g, 0, 0.5],
                [a + g, 0, 0.5],
                [a + g, 0.99, 0.5],
                [a - g, 0.99, 0.5],
              ]),
            );
            if (L > 12 && (i + j) % 3 === 0)
              P.use('glow', { color: 'stand', strength: 0.35 }, () =>
                P.face([
                  [a - 0.5, 0.45, 0.8],
                  [a + 0.5, 0.45, 0.8],
                  [a + 0.5, 0.94, 0.8],
                  [a - 0.5, 0.94, 0.8],
                ]),
              );
          }
        });
      }),
    );
};
/** A footbridge between two towers, one metre long, stretched to fit. */
const span = (P) => {
  P.use('light', { color: 'stand', strength: 0.55 }, () => {
    P.face([
      [-0.5, 0, 2.4],
      [0.5, 0, 2.4],
      [0.5, 0, -2.4],
      [-0.5, 0, -2.4],
    ]);
    P.face([
      [-0.5, -0.1, -2.4],
      [0.5, -0.1, -2.4],
      [0.5, -0.1, 2.4],
      [-0.5, -0.1, 2.4],
    ]);
  });
  for (const s of [-1, 1])
    P.hexa(
      [
        [-0.5, -1.3, s * 2.9 + 0.6],
        [0.5, -1.3, s * 2.9 + 0.6],
        [0.5, -1.3, s * 2.9 - 0.6],
        [-0.5, -1.3, s * 2.9 - 0.6],
      ],
      [
        [-0.5, 0.5, s * 2.9 + 0.6],
        [0.5, 0.5, s * 2.9 + 0.6],
        [0.5, 0.5, s * 2.9 - 0.6],
        [-0.5, 0.5, s * 2.9 - 0.6],
      ],
    );
};

export function build(A) {
  // --- one tower on every corner of the tiling that exists somewhere between w = -1 and w = 1
  const all = [],
    at = new Map(),
    key = (x, z) => `${round(x)},${round(z)}`;
  for (const v of abVertices({ edge: STEP, rMin: 592, rMax: A.detail ? 1560 : 1300 })) {
    const roof = ceiling(v.x, v.z);
    if (roof === null) continue;
    const c = (k) => chance(v.x, v.z, k),
      r = hypot(v.x, v.z),
      home = v.depthAt(0) || v.depthAt(max(-1, min(1, (v.w0 + v.w1) / 2))); // the depth it is designed for
    let kind = home > 0.79 ? 'lantern' : home > 0.5 ? (c(1) < 0.55 ? 'pipes' : 'house') : ['block', 'house', 'pipes', 'block'][Math.floor(c(1) * 4)],
      extra = (c(2) - 0.5) * 22;
    if (r > 1000 && roof > 150 && home > 0.2 && home < 0.5 && c(4) > 0.8) {
      kind = 'ala';
      extra += 38;
    }
    const q = r < 800 ? 2 : r < 1130 ? 1 : 0,
      s = lerp(0.84, kind === 'lantern' ? 1.3 : 1.16, c(3)) * lerp(1, 1.16, smooth(800, 1500, r)),
      T = { v, kind, s, q: max(0, q - (A.detail ? 0 : 1)), ry: (Math.floor(c(5) * 8) * PI) / 4 };
    /** Height of its cornice when the slice is at w, or null when it is under the lake. */
    T.top = (w) => {
      const d = v.depthAt(w);
      return d > 0 ? lerp(LACUS_Y + 20, roof + extra, pow(d, 0.42)) : null;
    };
    all.push(T);
    at.set(key(v.x, v.z), T);
  }
  for (const kind in TOWERS) {
    const { crown, deep } = TOWERS[kind],
      mine = all.filter((T) => T.kind === kind);
    for (const q of [0, 1, 2]) {
      const L = mine.filter((T) => T.q === q);
      if (!L.length) continue;
      A.mover(
        `insulae.${kind}.${q}`,
        (P) => crown(P, q),
        L.length,
        (i, t, m, env) => {
          const { v, s, ry, top } = L[i],
            y = top(env.w);
          if (y === null) return false;
          m.makeRotationY(ry).scale({ x: s, y: s, z: s }).setPosition(v.x, y, v.z);
        },
        { still: true },
      );
    }
    A.mover(
      `insulae.${kind}.shaft`,
      shaft(TOWERS[kind]),
      mine.length,
      (i, t, m, env) => {
        const { v, s, ry, top } = mine[i],
          y = top(env.w),
          h = y === null ? 0 : y - deep * s + 0.5 - FOOT;
        if (h <= 0) return false;
        m.makeRotationY(ry).scale({ x: s, y: h, z: s }).setPosition(v.x, FOOT, v.z);
      },
      { still: true },
    );
  }
  // --- some neighbours are joined by a bridge, level with the lower one's arcade
  const B = [];
  for (const { a, b } of abEdges({ edge: STEP, rMin: 640, rMax: 1240 })) {
    const S = at.get(key(...a)),
      T = at.get(key(...b));
    if (!S || !T || chance(a[0] + b[0], a[1] + b[1], 9) > 0.42) continue;
    const dx = b[0] - a[0],
      dz = b[1] - a[1],
      L = hypot(dx, dz),
      foot = (Q) => (Q.kind === 'lantern' ? 15 : Q.kind === 'pipes' ? 14 : Q.kind === 'ala' ? 9 : 20) * Q.s,
      f = foot(S),
      g = foot(T);
    B.push({ S, T, ry: atan2(-dz, dx), L: L - f - g, x: a[0] + ((dx / L) * (L + f - g)) / 2, z: a[1] + ((dz / L) * (L + f - g)) / 2 });
  }
  A.mover(
    'insulae.span',
    span,
    B.length,
    (i, t, m, env) => {
      const { S, T, ry, L, x, z } = B[i],
        u = S.top(env.w),
        v = T.top(env.w);
      if (u === null || v === null) return false;
      const y = min(u, v) - 24;
      if (y < -84) return false;
      m.makeRotationY(ry).scale({ x: L, y: 1, z: 1 }).setPosition(x, y, z);
    },
    { still: true },
  );

  // --- the next cities along the equator, due east and due west: a tether each, and the shape of a centre at its foot
  for (const s of [-1, 1])
    A.at({ p: [s * 6400, 0, 0] }, () => {
      A.use('glow', { color: 'rise', strength: 0.8 }, () =>
        A.loft(
          oct(4.5),
          [
            [0, LACUS_Y],
            [0, 5200],
          ],
          { cap: [false, false] },
        ),
      );
      for (const [x, z, r, h] of [
        [0, 0, 70, 150],
        [-240, 90, 90, 40],
        [230, -60, 80, 90],
        [120, 260, 90, 30],
        [-150, -260, 85, 120],
        [420, 180, 60, 190],
        [-430, -90, 55, 230],
        [60, -470, 60, 260],
        [-90, 480, 55, 150],
      ])
        A.at({ p: [x, 0, z] }, () =>
          A.loft(oct(r), [
            [0, LACUS_Y],
            [0, h - 40],
            [r * 0.4, h],
          ]),
        );
    });
}
