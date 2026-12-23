// The sixteen teleport pads: the corners of the tesseract, where the city lets go of you and catches you again.
// An octagonal disc in eight wedges hovers on a keel, a crystal held between four stone shards. Its sides face the four directions of
// the lattice, so every street leaves it at a right angle, and beside each exit one fin leans the way that edge runs.
// Pads sit off the corners, never on an axis, and the middle is kept bare: an arrival needs a volume of air nobody can be standing in.
import { ngon, lerp } from '../kit/solids.js';
import { TES, PAD_R, SLOTS } from './plan.js';

const { sin, cos, PI, atan2, hypot } = Math,
  AP = PAD_R * cos(PI / 8); // AP: from the centre to a side

/** Pads in the order of TES.vertices. p: centre of the floor (y: its height once more, for the camera). a: bearing, local +z looks away from the city. */
export const PADS = TES.vertices.map((v) => {
  const a = atan2(v.x, v.z),
    near = Object.values(SLOTS).filter((S) => S.r && hypot(S.p[0] - v.x, S.p[2] - v.z) < 200);
  const y = v.ring === 'inner' ? 0.62 : near.reduce((s, S) => s + S.p[1], 0) / near.length + 0.4;
  return { id: v.id, ring: v.ring, p: [v.x, y, v.z], y, a, neighbours: v.neighbours };
});

/** A blade cut with straight strokes, in two stones: for fins too small or too many for the kit's curved one. It stands at x = 0, thin
 *  in z, and sweeps toward +x like a sabre. foot: how far below y = 0 it runs down to an edge. line: a seam of light on both faces. */
export function fin(P, { h, w = h * 0.2, t = w * 0.4, lean = 0.2, cut = 0.42, foot = 0, line = null, drift = 1 }) {
  const b = P.detail > 0 ? t * 0.16 : 0,
    X = (s) => lean * h * s * s,
    q = cut + 0.012;
  P.extrude(
    [
      ...(foot
        ? [
            [w * 0.36, -foot],
            [w * 0.62, -foot * 0.9],
          ]
        : [[0, 0]]),
      [w * 0.9, 0],
      [X(cut) + w, cut * h],
      [X(cut), cut * h],
      ...(foot ? [[0, 0]] : []),
    ],
    { depth: t, b },
  );
  P.stone({ drift: [0.05 * h * drift, 0.035 * h * drift, 0] }, () =>
    P.extrude(
      [
        [X(q), q * h],
        [X(q) + w, q * h],
        [X(0.92) + w * 0.86, 0.9 * h],
        [X(1) + w * 0.62, h],
        [X(0.72), 0.72 * h],
      ],
      { depth: t * 0.84, b: b * 0.9 },
    ),
  );
  if (line)
    P.use('glow', { color: line, strength: 0.75 }, () => {
      const y0 = h * 0.08,
        y1 = cut * h * 0.86,
        c = (y) => X(y / h) + w * 0.52,
        e = w * 0.035,
        z = t / 2 + 0.006;
      for (const f of [1, -1]) P.quad([c(y0) - e * f, y0, z * f], [c(y0) + e * f, y0, z * f], [c(y1) + e * f, y1, z * f], [c(y1) - e * f, y1, z * f]);
    });
}

const OCT = (r) => ngon(8, r / cos(PI / 8), PI / 8); // corners on the bearing, sides square to the lattice
// a flat ring between two apothems
const annulus = (P, r0, r1, y) =>
  P.loft(
    OCT(r1),
    [
      [0, y],
      [r1 - r0, y],
    ],
    { cap: [false, false] },
  );

/** exits: [bearing, side the fin stands on, how far out, how far across] */
const pad = (exits, landing) => (P) => {
  const hi = P.detail > 0;
  // --- the rim: eight wedges, thin at the lip and deep towards the keel
  P.run(
    OCT(AP),
    hi
      ? [
          [-2.72, -0.55],
          [-2.72, -0.09],
          [-2.63, 0],
          [-0.24, 0],
          [0, -0.13],
          [0, -0.34],
          [-0.75, -0.78],
          [-1.2, -1.36],
          [-3.0, -1.8],
          [-3.2, -1.5],
        ]
      : [
          [-2.72, -0.6],
          [-2.72, 0],
          [-0.2, 0],
          [0, -0.16],
          [0, -0.34],
          [-1.2, -1.36],
          [-3.1, -1.7],
        ],
    { gap: 0.3, drift: 0.32, lift: -0.04, edges: hi ? [0, 1, 0, 1, 0, 0, 0, 1, 0, 0] : [0, 0, 1, 0, 0, 0, 0] },
  );
  if (hi)
    P.around(
      8,
      () =>
        P.use('glow', { color: 'cross', strength: 0.7 }, () =>
          P.quad([-0.75, -0.93, AP - 0.84], [0.75, -0.93, AP - 0.84], [0.75, -0.81, AP - 0.74], [-0.75, -0.81, AP - 0.74]),
        ),
      { a0: PI / 8 },
    );
  // --- the sunk ring: a channel with a line of light in its floor
  P.style({ glow: 0.7, color: [154, 140, 255] }, () =>
    P.loft(
      OCT(4.4),
      [
        [0, -0.8],
        [0, -0.42, 0, 0.7],
        [1.15, -0.42],
      ],
      { capGlow: [0, 0] },
    ),
  );
  P.use('glow', { color: 'cross', strength: 0.8 }, () => annulus(P, 3.7, 3.98, -0.38));
  // --- the centre: four stones, one for each axis of the lattice, round a lens
  P.around(4, () =>
    P.stone({ drift: [0.1, -0.05, 0.1] }, () => {
      const c = (r, k) => [sin((k * PI) / 4) * r, cos((k * PI) / 4) * r],
        g = 0.09,
        r = 3.42 / cos(PI / 8),
        q = 0.95;
      P.loft(
        [
          [g, r - g],
          [c(r, 1)[0], c(r, 1)[1]],
          [r - g, g],
          [q, g],
          [c(q, 1)[0], c(q, 1)[1]],
          [g, q],
        ],
        [
          [0, -0.44],
          [0, -0.07],
          [0.07, 0, 1],
        ],
        { cap: [false, true], capPanel: hi ? [{ m: 0.24, d: 0.05, s: 0.05, fret: 0.55, lit: 0.12 }] : null },
      );
    }),
  );
  P.use('glow', { color: 'cross', strength: 0.9 }, () =>
    P.loft(
      OCT(0.62),
      [
        [0, -0.12],
        [0.01, -0.12],
      ],
      { cap: [false, true] },
    ),
  );
  // --- the keel: two collars, then a crystal in a cage of four shards, long and short in turn
  P.stone({ drift: [0, -0.25, 0] }, () =>
    P.loft(
      OCT(3.35),
      hi
        ? [
            [1.2, -2.55, 0, 0.9],
            [0.55, -2.3, 1],
            [0, -1.55],
            [0, -0.82],
          ]
        : [
            [1.0, -2.5, 0, 0.9],
            [0, -0.82],
          ],
      { cap: [true, false], capGlow: [0.9, 0] },
    ),
  );
  P.use('glow', { color: 'cross', strength: 0.7 }, () =>
    P.loft(
      OCT(1.3),
      [
        [0, -2.95],
        [0, -2.5],
      ],
      { cap: [false, false] },
    ),
  );
  P.stone({ drift: [0, -0.7, 0] }, () =>
    P.loft(
      OCT(2.3),
      hi
        ? [
            [1.1, -4.25, 0, 0.5],
            [0.3, -3.7],
            [0, -3.2],
            [0.18, -2.95, 1, 0.8],
          ]
        : [
            [1.1, -4.25, 0, 0.5],
            [0, -2.95, 0, 0.8],
          ],
      { capGlow: [0.4, 0.9] },
    ),
  );
  P.stone({ drift: [0, -1.1, 0] }, () =>
    P.crystal({ h: 10.4, r: 0.95, n: hi ? 6 : 4, y: -14.4, lo: 0.66, hi: 0.1, twist: 0.12, skew: 0.04, color: 'cross', strength: 0.34 }),
  );
  P.around(4, (i) =>
    P.stone({ drift: [0, -1.1 - 0.35 * (i % 2), 0.55] }, () => {
      const y1 = -4.45,
        y0 = i % 2 ? -10.2 : -13.1,
        k = i % 2 ? 0.62 : 0.4; // a shard: square to the axis, canted in towards its foot
      P.hexa(
        [
          [-0.16, y0, k + 0.3],
          [0.16, y0, k + 0.3],
          [0.12, y0, k + 0.05],
          [-0.12, y0, k + 0.05],
        ],
        [
          [-0.72, y1, 1.98],
          [0.72, y1, 1.98],
          [0.5, y1, 1.24],
          [-0.5, y1, 1.24],
        ],
        { b: 0, face: { back: { glow: 0.45 }, top: { glow: 0.5 } } },
      );
    }),
  );
  // --- four direction fins
  for (const [f, s, out, side] of exits)
    P.at({ p: [sin(f) * out + sin(f + (s * PI) / 2) * side, 0.12, cos(f) * out + cos(f + (s * PI) / 2) * side], ry: f - PI / 2 }, () =>
      fin(P, { h: 4.8, w: 1.05, t: 0.42, lean: 0.17, line: 'cross', drift: 0.6 }),
    );
  // --- the column of the arrival, faint, fading upward
  const h = (r, i, y) => {
    const a = (i * PI) / 4;
    return [sin(a) * r, y, cos(a) * r];
  };
  P.use('holo', { color: 'cross' }, () => {
    for (const [r, y1, s] of [
      [3.55, 7.5, 0.26],
      [0.5, 15, 0.2],
    ])
      for (let i = 0; i < 8; i++) P.quad(h(r, i, -0.1), h(r, i + 1, -0.1), h(r, i + 1, y1), h(r, i, y1), { strength: [s, s, 0, 0] });
  });
  landing(P);
};

// an inner pad: two steps of light fill the gap to the Forum's corner, one each side of the bearing, which stays open
const inner = pad(
  [
    [PI * 0.375, -1, 4.5, 3.15],
    [-PI * 0.375, 1, 4.5, 3.15],
    [PI * 0.875, -1, 4.5, 3.15],
    [-PI * 0.875, 1, 4.5, 3.15],
  ],
  (P) => {
    for (const s of [1, -1])
      P.lightSlab(
        [
          [s * 0.4, -7.52],
          [s * 4.5, -9.3],
          [s * 4.5, -5.78],
        ],
        -0.36,
        -0.28,
        { color: 'stand', strength: 0.5, border: 0.22 },
      );
  },
);
// an outer pad: the links leave inward, the ring street to both sides, and the tram stops at the outward corner
const outer = pad(
  [
    [PI * 0.875, 1, 7.6, 3.05],
    [-PI * 0.875, -1, 7.6, 3.05],
    [PI * 0.625, -1, 4.5, 3.15],
    [-PI * 0.625, 1, 4.5, 3.15],
  ],
  (P) => {
    for (const s of [1, -1])
      P.lightSlab(
        [
          [s * 0.4, 7.54],
          [s * 5.1, 8.05],
          [s * 5.1, 5.6],
        ],
        -0.12,
        -0.04,
        { color: 'stand', strength: 0.5, border: 0.22 },
      );
  },
);

export function build(A) {
  for (const { p, a, ring } of PADS) A.place('pad.' + ring, ring === 'inner' ? inner : outer, { p, ry: a });
  // rings that climb the column and thin out; only light moves here, the stone stays put
  const n = A.detail > 0 ? 3 : 2;
  A.mover(
    'pad.ring',
    (P) => P.use('holo', { color: 'cross', strength: 0.42 }, () => annulus(P, 3.36, 3.62, 0)),
    16 * n,
    (i, t, m) => {
      const q = PADS[Math.floor(i / n)],
        u = (t * 0.085 + (i % n) / n + q.id * 0.137) % 1,
        k = lerp(1, 0.55, u) * (1 - u ** 6);
      m.makeRotationY(q.a).scale({ x: k, y: 1, z: k });
      m.setPosition(q.p[0], q.p[1] + 0.1 + u * 6.8 + 0.08 * sin(t * 0.7 + q.id), q.p[2]);
    },
  );
  for (const { id, p } of PADS) A.mark('pad' + id, p);
}
