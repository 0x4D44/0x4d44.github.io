// Streets: what stands on the floor of the Forum and in the gardens of the terraces, between the monuments and the people.
// The rule of the city holds here too: an axis stays empty. So everything comes in pairs, to the left and the right of a way. The four
// cardinal ways are avenues of rose crystal planes; beside each of the four diagonal ways a column of stone faces a statue of light.
// The Unwinding Column is Trajan's, with its frieze come loose: sixty-one stones climb the shaft, tight at the foot, and swing out as
// they rise. Two rails of light still hold the band together, and its last turn is blank, because the story is not over.
import { ngon, oct, rect, inset2, lerp, smooth, rng } from '../kit/solids.js';
import { TES, SLOTS, toWorld } from './plan.js';
import { fin } from './pads.js';

const { sin, cos, tan, PI, atan2, hypot, max, min, sign, sqrt } = Math,
  T8 = tan(PI / 8);

/** What nobody should be made to stand on: [x, z, radius] of everything on the Forum. A long trough counts as three discs. */
export const CLEAR = [];
for (const x of [83, -83]) for (const z of [52, -52]) CLEAR.push([x, z, 10.5], [sign(x) * 52, sign(z) * 83, 8]);
for (let k = 0; k < 8; k++)
  for (const s of [1, -1]) {
    const a = (k * PI) / 4,
      put = (x, z, r) => CLEAR.push([x * cos(a) + z * sin(a), z * cos(a) - x * sin(a), r]);
    if (k % 2) {
      put(s * 10.6, 123.4, 0.8);
      put(s * 13.4, 138.3, 3.6);
      for (const d of [-6.5, 0, 6.5]) put(s * 30.4 + d, 141, 3.6);
      const b = (s * 17.2 * PI) / 180;
      put(sin(b) * 120, cos(b) * 120, 3.6);
    } else {
      for (const z of [90.3, 105.3, 120.3]) put(s * 18.1, z, 0.8);
      put(s * 25.6, 138.3, 3.6);
      put(s * 35.6, 141, 5);
      for (const d of [-6.5, 0, 6.5]) put(s * 27.2, 94.7 + d, 3.6);
    }
  }

// ------------------------------------------------------------------ the Unwinding Column
const PED = 11.8,
  D = 6,
  Q = 3.06,
  TH = 0.56,
  HS = 4.62,
  STEP = 4.7 / 8,
  Y0 = PED + 2.98,
  YB = Y0 + STEP / 2,
  N = 54; // pedestal, module; the band: inner apothem, thickness, height, climb from slab to slab, its foot, first full slab, full slabs
const swing = (t) => 7.4 * max(0, (t - 0.2) / 0.8) ** 2.1,
  climb = (t) => 5.2 * (0.3 * t + 0.7 * t * t); // how far a slab has left the shaft, and how far the band has stretched

const frieze = (P) => {
  const hi = P.detail > 0,
    m = 0.4,
    zf = TH - 0.15,
    ids = [],
    F = HS - 2 * m - 0.24;
  const half = (z) => (Q + z) * T8 - 0.07,
    tilt = (x, z) => (x * STEP) / (2 * (Q + z) * T8); // ends lie on the bisectors, edges climb with the band
  const V = (x, y, z) => [x, y + tilt(x, z), z];
  // relief: a convex outline that rises from the field with sloping sides
  const raise = (pts, d = 0.17, { s = 0.06, skip = [] } = {}) => {
    const a = pts.map(([x, y]) => [x, y + m + 0.12]),
      b = inset2(a, s),
      n = a.length;
    P.face(
      b.map(([x, y]) => V(x, y, zf + d)),
      { edge: 0.12 },
    );
    for (let i = 0; i < n; i++) {
      const k = (i + 1) % n;
      if (!skip.includes(i)) P.quad(V(...a[i], zf), V(...a[k], zf), V(...b[k], zf + d), V(...b[i], zf + d), { edge: 0.5 });
    }
  };
  const boss = (x, y, r, d = 0.2) => {
    const p = [
        [x, y - r * 1.2],
        [x + r, y],
        [x, y + r * 1.2],
        [x - r, y],
      ].map(([u, v]) => V(u, v + m + 0.12, zf)),
      t = V(x, y + m + 0.12, zf + d);
    for (let i = 0; i < 4; i++) P.tri(p[i], p[(i + 1) % 4], t, { edge: 0.3 });
  };
  const rod = (x0, y0, x1, y1, w = 0.07) => {
    const l = hypot(x1 - x0, y1 - y0),
      u = ((y1 - y0) / l) * w,
      v = ((x1 - x0) / l) * w;
    raise(
      [
        [x0 - u, y0 + v],
        [x0 + u, y0 - v],
        [x1 + u, y1 - v],
        [x1 - u, y1 + v],
      ],
      0.11,
      { s: 0.02, skip: [0, 2] },
    );
  };
  const man = (x, h, f = 1) => {
    // in stride: two legs, a broad body leaning a little, a head
    for (const [a, c] of [
      [0.3, 0.07],
      [-0.27, -0.05],
    ])
      raise(
        [
          [x + a * f - 0.09, 0],
          [x + a * f + 0.09, 0],
          [x + c * f + 0.11, h * 0.46],
          [x + c * f - 0.11, h * 0.46],
        ],
        0.12,
        { s: 0.03, skip: [0, 2] },
      );
    const l = 0.05 * f;
    raise(
      [
        [x - 0.2, h * 0.4],
        [x + 0.2, h * 0.4],
        [x + 0.31 + l, h * 0.73],
        [x + 0.2 + l, h * 0.83],
        [x - 0.2 + l, h * 0.83],
        [x - 0.31 + l, h * 0.73],
      ],
      0.2,
      { skip: [0] },
    );
    boss(x + 0.1 * f, h * 0.93, 0.2, 0.24);
  };
  const box = (x, y, w, h, t = 0) =>
    raise(
      [
        [x - w / 2, y],
        [x + w / 2, y],
        [x + w / 2 + t, y + h],
        [x - w / 2 - t, y + h],
      ],
      0.2,
    );
  // what the frieze tells from the foot upward: stone comes over the water, lifts itself, stands as arches; people arrive; a pyramid, and a
  // dome from which the cord goes up. Every third slab is people walking, all the way
  const SCENES = [
    () => {
      raise([
        [-1.25, 1.1],
        [-0.75, 0.5],
        [0.85, 0.5],
        [1.3, 1.25],
      ]);
      box(-0.25, 1.3, 0.8, 0.95, 0.12);
      man(0.75, 2.5, -1);
      for (const x of [-0.85, 0, 0.85])
        raise(
          [
            [x - 0.42, 0.08],
            [x + 0.42, 0.08],
            [x, 0.38],
          ],
          0.1,
          { s: 0.03, skip: [0] },
        );
    },
    (i) => {
      box(0, 2.15, 1.5, 1.05, i % 2 ? 0.24 : -0.2);
      man(-0.85, 1.9);
      man(0.85, 1.9, -1);
      rod(-0.32, 1.15, -0.32, 1.98);
      rod(0.32, 1.15, 0.32, 1.98);
    },
    () => {
      for (const s of [-1, 1])
        raise(
          [
            [s * 1.02 - 0.24, 0],
            [s * 1.02 + 0.24, 0],
            [s * 1.02 + 0.24, 1.75],
            [s * 1.02 - 0.24, 1.75],
          ],
          0.2,
          { skip: [0] },
        );
      const A = (r, a) => [cos(a) * r, 1.9 + sin(a) * r];
      for (let k = 0; k < 5; k++)
        if (k !== 2) {
          const a = ((k + 0.08) * PI) / 5,
            b = ((k + 0.92) * PI) / 5;
          raise([A(0.76, b), A(0.76, a), A(1.32, a), A(1.32, b)], 0.2);
        }
      boss(0, 3.05, 0.26);
      man(0, 1.7);
    },
    (i) => {
      for (const [x, h] of [
        [-0.88, 2.55],
        [0, 2.75],
        [0.88, 2.55],
      ])
        man(x, h, i % 4 < 2 ? 1 : -1);
      rod(-0.45, 0.1, -0.45, 3.3);
      rod(0.45, 0.1, 0.45, 3.3);
    },
    () => {
      for (const [w, y] of [
        [2.3, 0],
        [1.7, 0.72],
        [1.1, 1.44],
      ])
        box(0, y, w, 0.62, -0.12);
      boss(0, 2.72, 0.3);
    },
    () => {
      raise(
        [
          [-0.95, 1.5],
          [0.95, 1.5],
          [0.72, 2.15],
          [0.3, 2.5],
          [-0.3, 2.5],
          [-0.72, 2.15],
        ],
        0.24,
      );
      for (const x of [-0.75, -0.25, 0.25, 0.75]) rod(x, 0, x, 1.38, 0.11);
      rod(0, 2.5, 0, F, 0.06);
    },
  ];
  const G = hi
      ? [
          [0, 0],
          [TH, 0],
          [TH, m],
          [zf, m + 0.12],
          [zf, HS - m - 0.12],
          [TH, HS - m],
          [TH, HS],
          [0, HS],
        ]
      : [
          [0, 0],
          [TH, 0],
          [TH, HS],
          [0, HS],
        ],
    n = G.length;
  // the foot is a wedge, as in Rome: seven stones that grow from nothing to the full height of the band
  for (let i = -7; i < 0; i++)
    P.at({ p: [sin((i * PI) / 4) * Q, Y0, cos((i * PI) / 4) * Q], ry: (i * PI) / 4 }, () => {
      const top = YB - Y0 + i * STEP + HS,
        c = (f, z) => [
          [f * half(z), 0, z],
          [f * half(z), top + tilt(f * half(z), z), z],
        ],
        [a, d] = c(-1, TH),
        [b, e] = c(1, TH),
        [g, l] = c(-1, 0),
        [q, r] = c(1, 0);
      P.quad(a, b, e, d, { fret: 0.62, glow: 0 });
      P.quad(d, e, r, l, { edge: 0.4 });
      P.quad(b, q, r, e, { glow: 0.35 });
      P.quad(g, a, d, l, { glow: 0.35 });
    });
  for (let i = 0; i < N; i++) {
    const t = i / (N - 1),
      a = (i * PI) / 4,
      s = swing(t),
      up = climb(t),
      out = Q + s;
    P.stone({ drift: [sin(a) * s, up, cos(a) * s] }, () => {
      ids[i] = P.cur;
      P.at({ p: [sin(a) * out, YB + i * STEP + up, cos(a) * out], ry: a }, () => {
        const L = G.map(([z, y]) => V(-half(z), y, z)),
          R = G.map(([z, y]) => V(half(z), y, z));
        for (let j = 0; j < (i < 14 ? n - 1 : n); j++) {
          const k = (j + 1) % n,
            field = hi && j === 3;
          P.quad(L[j], R[j], R[k], L[k], {
            edge: hi ? [0.3, 0.45, 0.9, 0, 0.9, 0.45, 0.3, 0][j] : j === 1 ? 0.2 : 0,
            ao: field ? 0.86 : 1,
            strength: field ? 0.72 : 1,
          });
        }
        P.cap(L, G, { glow: 0.35 });
        P.cap(R.slice().reverse(), G.map(([z, y]) => [-z, y]).reverse(), { glow: 0.35 });
        if (hi && i < 44) SCENES[i % 3 ? [6, 12, 18, 25, 32].filter((e) => i >= e).length : 3](i);
      });
    });
  }
  // two rails of light still join the slabs. Each corner of a rail belongs to the slab it hangs from, so the rails stretch with w
  const at = (i, side, y, z) => {
    const t = i / (N - 1),
      a = (i * PI) / 4,
      o = Q + swing(t) + z,
      x = side * (half(z) + 0.01),
      Y = YB + i * STEP + climb(t) + y + tilt(x, z);
    return [sin(a) * o + cos(a) * x, Y, cos(a) * o - sin(a) * x];
  };
  P.use('light', { color: 'stand', strength: 0.8, edge: 1 }, () => {
    for (let i = 14; i < N - 1; i++)
      for (const [y0, y1] of [
        [0.04, 0.26],
        [HS - 0.26, HS - 0.04],
      ]) {
        const q = [at(i, 1, y0, 0.3), at(i + 1, -1, y0, 0.3), at(i + 1, -1, y1, 0.3), at(i, 1, y1, 0.3)];
        for (const f of i < 26 ? [0] : [0, 1]) {
          P.face(f ? q.slice().reverse() : q);
          const S = P.meshes.light.sid,
            o = S.n - 4;
          for (let k = 0; k < 4; k++) S.a[o + k] = ids[(f ? 3 - k : k) % 3 ? i + 1 : i];
        }
      }
  });
};

const pedestal = (P) => {
  const hi = P.detail > 0,
    b = hi ? 0.1 : 0;
  // --- three steps, hovering
  for (let i = 0; i < 3; i++) {
    const w = 16.4 - i * 2.2,
      y = 0.3 + i * 0.72;
    P.stone({ drift: [0, 0.12 * (i + 1), 0] }, () =>
      P.loft(
        rect(w, w, 2.5 - i * 0.35),
        hi
          ? [
              [0.12, y, 0, 0.8],
              [0, y + 0.12, 1],
              [0, y + 0.48],
              [0.12, y + 0.6, 1],
            ]
          : [
              [0, y, 0, 0.7],
              [0, y + 0.6],
            ],
        { cap: [false, true] },
      ),
    );
  }
  P.use('glow', { strength: 0.32 }, () => {
    for (let i = 0; i < 3; i++) {
      const w = 14.8 - i * 2.2;
      P.loft(
        rect(w, w, 2.2 - i * 0.35),
        [
          [0, 0.02 + i * 0.72],
          [0, 0.42 + i * 0.72],
        ],
        { cap: [false, false] },
      );
    }
  });
  // --- the die: four fretted slabs and four corner piers round a core of light
  P.stone({ drift: [0, 0.5, 0] }, () =>
    P.loft(
      rect(10.9, 10.9, 1.75),
      hi
        ? [
            [0.12, 2.5, 0, 0.8],
            [0, 2.62, 1],
            [0, 3.3],
            [0.3, 3.7, 1],
            [0.3, 3.86],
            [0.44, 4, 1],
          ]
        : [
            [0, 2.5, 0, 0.8],
            [0, 3.3],
            [0.44, 4, 1],
          ],
      { cap: [false, true] },
    ),
  );
  P.use('glow', { strength: 0.5 }, () =>
    P.loft(
      rect(7.6, 7.6, 1.3),
      [
        [0, 3.9],
        [0, 10.5],
      ],
      { cap: [false, false] },
    ),
  );
  P.around(4, () => {
    P.stone({ drift: [0, 0.62, 0.35] }, () =>
      P.at({ p: [0, 4.24, 4.08] }, () =>
        P.hexa(
          [
            [-2.86, 0, 0.86],
            [2.86, 0, 0.86],
            [2.66, 0, 0],
            [-2.66, 0, 0],
          ],
          [
            [-2.8, 5.9, 0.74],
            [2.8, 5.9, 0.74],
            [2.6, 5.9, 0],
            [-2.6, 5.9, 0],
          ],
          {
            b,
            skip: hi ? [2] : [2, 5],
            face: { left: { glow: 0.7 }, right: { glow: 0.7 } },
            panel: {
              front: hi
                ? [
                    { m: 0.36, c: 0.6, d: 0.24 },
                    { m: 0.26, d: -0.1, fret: 0.95, lit: 0.12 },
                  ]
                : [{ m: 0.5, d: 0.2, fret: 0.95, lit: 0.12 }],
            },
          },
        ),
      ),
    );
    P.at({ ry: PI / 4 }, () =>
      P.stone({ drift: [0, 0.62, 0.2] }, () =>
        P.at({ p: [0, 4.24, 5.5] }, () =>
          P.hexa(
            [
              [-1.02, 0, 0.12],
              [1.02, 0, 0.12],
              [0.5, 0, -1.2],
              [-0.5, 0, -1.2],
            ],
            [
              [-0.98, 5.9, 0],
              [0.98, 5.9, 0],
              [0.46, 5.9, -1.2],
              [-0.46, 5.9, -1.2],
            ],
            { b, skip: hi ? [2] : [2, 5], face: { left: { glow: 0.6 }, right: { glow: 0.6 } } },
          ),
        ),
      ),
    );
  });
  // --- cornice, and at its corners, where Trajan has eagles, four fins
  P.stone({ drift: [0, 1.0, 0] }, () =>
    P.run(
      rect(9.7, 9.7, 1.72),
      hi
        ? [
            [-1.5, 10.3],
            [0.1, 10.3],
            [0.3, 10.5],
            [0.3, 10.78],
            [0.86, 11.1],
            [0.86, 11.42],
            [0.6, 11.58],
            [-1.5, 11.58],
          ]
        : [
            [-1.5, 10.3],
            [0.1, 10.3],
            [0.86, 11.1],
            [0.86, 11.58],
            [-1.5, 11.58],
          ],
      { gap: 0.24, drift: 0.12, edges: hi ? [0, 1, 0, 1, 0, 1, 0, 0] : [] },
    ),
  );
  if (hi)
    P.around(
      4,
      () =>
        P.stone({ drift: [0, 1.2, 0.3] }, () =>
          P.at({ p: [0, 11.66, 5.0], ry: -PI / 2 }, () => fin(P, { h: 4.4, w: 1.05, t: 0.44, lean: 0.15, drift: 0.5 })),
        ),
      { a0: PI / 4 },
    );
  // --- the summit: a crystal in a cradle of four shards
  const y = PED + 9 * D;
  P.stone({ drift: [0, 5.1, 0] }, () => {
    P.loft(
      oct(1.9),
      [
        [0.12, y + 0.3, 0, 0.9],
        [0, y + 0.44, 1],
        [0, y + 0.86],
        [0.55, y + 1.3, 1],
      ],
      { capGlow: [0.8, 0.8] },
    );
    P.stone({ drift: [0, 1.2, 0] }, () => P.crystal({ h: 10.4, r: 1.95, n: 6, y: y + 1.5, lo: 0.22, hi: 0.5, seed: 5, skew: 0.05, strength: 0.62 }));
    P.around(
      4,
      () =>
        P.stone({ drift: [0, 0.3, 0.6] }, () =>
          P.hexa(
            [
              [-0.6, y + 0.4, 3.1],
              [0.6, y + 0.4, 3.1],
              [0.4, y + 0.4, 2.4],
              [-0.4, y + 0.4, 2.4],
            ],
            [
              [-0.12, y + 5.0, 2.9],
              [0.12, y + 5.0, 2.9],
              [0.09, y + 5.0, 2.62],
              [-0.09, y + 5.0, 2.62],
            ],
            { b: 0, face: { back: { glow: 0.6 } } },
          ),
        ),
      { a0: PI / 4 },
    );
  });
  if (!hi) shaft(P);
};
// a plain Scattered shaft for small screens: base, five drums with gaps that grow, a flared head
const shaft = (P) => {
  P.at({ p: [0, PED, 0] }, () => {
    P.loft(
      rect(8.6, 8.6, 1.5),
      [
        [0, 0],
        [0, 1],
      ],
      { cap: [false, true] },
    );
    P.loft(oct(3.7), [
      [0, 1.25],
      [0.6, 2.8],
    ]);
    let y = 3.9;
    for (let i = 0; i < 5; i++) {
      const h = 8.2,
        g = 0.3 * (1 + 0.55 * i),
        r = 2.75 * (1 - 0.03 * i),
        y0 = y;
      P.stone({ drift: [0, 1 + 0.55 * i, 0] }, () =>
        P.loft(
          oct(r),
          [
            [0, y0, 0, 0.8],
            [0.08, y0 + h, 0, 0.8],
          ],
          { capGlow: [0.8, 0.8] },
        ),
      );
      P.use('glow', {}, () =>
        P.loft(
          oct(1.6),
          [
            [0, y0 + h - 0.1],
            [0, y0 + h + g + 0.1],
          ],
          { cap: [false, false] },
        ),
      );
      y += h + g;
    }
    P.stone({ drift: [0, 4.3, 0] }, () => {
      P.loft(oct(2.6), [
        [0.3, 48.2],
        [-1.6, 52.6],
      ]);
      P.loft(rect(10.2, 10.2, 2.1), [
        [0, 53],
        [0, 54],
      ]);
    });
  });
};

// ------------------------------------------------------------------ the colossi: surveyors of light
/** A robed figure one unit high, facing +z, drawn as a pile of level slices: a solid seen one cut at a time. In its right hand it holds
 *  the instrument that laid out every Roman street, a staff with a cross and plumb lines; this one has four arms, one for each axis. */
const colossus = (P) => {
  const hi = P.detail > 0,
    n = hi ? 31 : 21,
    lim = (T, y) => {
      let k = 1;
      while (k < T.length - 1 && T[k][0] < y) k++;
      const a = T[k - 1],
        b = T[k],
        f = min(1, max(0, (y - a[0]) / (b[0] - a[0]))),
        e = lerp(f, f * f * (3 - 2 * f), 0.5);
      return a.map((v, i) => lerp(v, b[i], e));
    };
  // height; half width, half depth, across, forward, depth of the pleats
  const BODY = [
    [0, 0.185, 0.165, 0.004, -0.03, 0.17],
    [0.07, 0.16, 0.142, 0.004, -0.016, 0.16],
    [0.28, 0.12, 0.106, 0.012, 0.004, 0.13],
    [0.48, 0.108, 0.088, 0.02, 0.004, 0.08],
    [0.6, 0.086, 0.068, 0.014, 0, 0.04],
    [0.7, 0.108, 0.078, 0.006, 0.006, 0.03],
    [0.775, 0.132, 0.07, 0, 0, 0.02],
    [0.815, 0.112, 0.056, 0, -0.002, 0],
    [0.84, 0.05, 0.046, 0, 0, 0],
    [0.86, 0.033, 0.036, 0, 0.006, 0],
    [0.876, 0.034, 0.046, 0, 0.016, 0],
    [0.905, 0.046, 0.06, 0, 0.015, 0],
    [0.945, 0.05, 0.064, 0, 0.009, 0],
    [0.975, 0.041, 0.054, 0, 0.002, 0],
    [1, 0.014, 0.02, 0, -0.004, 0],
  ];
  const ARMS = [
    [
      [0.655, 0.03, 0.032, -0.212, 0.05, 0],
      [0.79, 0.04, 0.042, -0.13, 0, 0],
    ],
    [
      [0.655, 0.026, 0.03, -0.214, 0.056, 0],
      [0.79, 0.02, 0.024, -0.222, 0.165, 0],
    ],
    [
      [0.24, 0.01, 0.03, 0.17, 0.07, 0],
      [0.38, 0.032, 0.06, 0.166, 0.062, 0.14],
      [0.6, 0.042, 0.088, 0.158, 0.05, 0.1],
      [0.67, 0.044, 0.08, 0.15, 0.03, 0.05],
      [0.79, 0.04, 0.046, 0.122, 0, 0],
    ],
  ];
  P.use('holo', { color: '#CFE0FF' }, () => {
    const cuts = [];
    for (let j = 0; j < n; j++) {
      const y = (j + 0.3) / n;
      hi && y > 0.85 ? cuts.push([y - 0.1 / n, 0.32 / n], [y + 0.4 / n, 0.32 / n]) : cuts.push([y, 0.6 / n]);
    }
    for (const [y, h] of cuts) {
      const s = 0.1 + 0.32 * smooth(0, 0.3, y);
      P.stone({ drift: [0, 0.16 * y, 0], pivot: [0, y, 0] }, () => {
        for (const [T, m] of [[BODY, hi ? 12 : 10], ...ARMS.map((T) => [T, 6])]) {
          if (y < T[0][0] || y > T[T.length - 1][0]) continue;
          const [, w, d, x, z, f] = lim(T, y),
            p = Array.from({ length: m }, (_, i) => {
              const a = (i * 2 * PI) / m,
                k = 1 + (i % 2 ? -f : f * 0.4);
              return [x + sin(a) * w * k, z + cos(a) * d * k];
            });
          for (let i = 0; i < m; i++) {
            const a = p[i],
              b = p[(i + 1) % m];
            P.quad([a[0], y, a[1]], [b[0], y, b[1]], [b[0], y + h, b[1]], [a[0], y + h, a[1]], { edge: [0.25, 0.25, 1, 1], strength: s });
          }
          if (hi) P.face(p.map(([u, v]) => [u, y, v]).reverse(), { strength: s * 0.5 });
        }
      });
    }
    P.stone({ drift: [0, 0.1, 0] }, () => {
      const o = { mat: 'holo', color: '#CFE0FF', strength: 0.5 },
        S = [-0.224, 0.19];
      P.bar([S[0], 0.04, S[1]], [S[0], 1.13, S[1]], 0.014, o);
      for (let k = 0; k < 4; k++) {
        const a = (k * PI) / 4,
          r = k % 2 ? 0.115 : 0.155,
          u = sin(a) * r,
          v = cos(a) * r;
        P.bar([S[0] - u, 1.13, S[1] - v], [S[0] + u, 1.13, S[1] + v], 0.014, o);
        if (hi)
          for (const f of [1, -1]) {
            P.bar([S[0] + u * f, 1.13, S[1] + v * f], [S[0] + u * f, 1.0, S[1] + v * f], 0.004, { ...o, h: 0.004 });
            P.diamond({ h: 0.05, w: 0.02, d: 0.02, x: S[0] + u * f, y: 0.98, z: S[1] + v * f, mat: 'glow', color: 'rise', strength: 0.8 });
          }
      }
      P.diamond({ h: 0.085, w: 0.04, d: 0.04, x: S[0], y: 1.185, z: S[1], mat: 'glow', color: 'rise', strength: 0.9 });
      if (hi)
        P.use('glow', { color: 'rise', strength: 0.8 }, () => {
          const c = (i, y) => {
            const a = (i * PI) / 6;
            return [sin(a) * 0.053, y + 0.004 * cos(a), 0.008 + cos(a) * 0.068];
          };
          for (let i = 0; i < 12; i++) P.quad(c(i, 0.946), c(i + 1, 0.946), c(i + 1, 0.955), c(i, 0.955));
        }); // a circlet
    });
  });
};
// rim of a basin or a bed, one mitred stone to a side, hovering. Nobody can see its underside, so it has none (that is why it is not a run())
const rim = (P, poly, h) => {
  const S = P.detail
      ? [
          [0, 0.3],
          [0, h - 0.13],
          [-0.13, h],
          [-0.58, h],
          [-0.58, 0.3],
        ]
      : [
          [0, 0.3],
          [-0.05, h],
          [-0.58, h],
          [-0.58, 0.3],
        ],
    n = poly.length;
  const p = poly.reduce((s, [x, z], i) => s + x * poly[(i + 1) % n][1] - z * poly[(i + 1) % n][0], 0) > 0 ? poly.slice().reverse() : poly; // with the outside on the right hand
  const dir = (i) => {
      const [x, z] = p[(i + n) % n],
        [u, v] = p[(i + 1) % n],
        l = hypot(u - x, v - z);
      return [(u - x) / l, (v - z) / l, l];
    },
    mitre = (i) => {
      const a = dir(i - 1),
        b = dir(i);
      return tan(atan2(a[1] * b[0] - a[0] * b[1], a[0] * b[0] + a[1] * b[1]) / 2);
    };
  p.forEach(([x, z], i) => {
    const [u, v, l] = dir(i),
      L = S.map(([o, y]) => [0.11 - o * mitre(i), y, o]),
      R = S.map(([o, y]) => [l - 0.11 + o * mitre(i + 1), y, o]);
    P.at({ p: [x, 0, z], ry: atan2(-v, u) }, () =>
      P.stone({ drift: [0, 0.08, 0.1] }, () => {
        for (let j = 0; j < S.length - 1; j++) P.quad(L[j], R[j], R[j + 1], L[j + 1], { edge: S.length > 4 && j === 1 ? 1 : 0 });
        P.face(L);
        P.face(R.slice().reverse());
      }),
    );
  });
};
// the glow it hovers on, and what it holds
const under = (P, poly) =>
  P.use('glow', { strength: 0.35 }, () =>
    P.loft(
      poly,
      [
        [0.5, 0.04],
        [0.5, 0.36],
      ],
      { cap: [false, false] },
    ),
  );
const level = (P, poly, y, mat, o) => P.use(mat, o, () => P.loft(poly, [[0.5, y]], { cap: [false, true] }));
const WATER = ['water', { color: 'stand', strength: 0.35 }],
  SOIL = ['stone', { strength: 0.55, ao: 0.8 }];
const plinth = (P) => {
  rim(P, oct(7.4), 0.92);
  under(P, oct(7.4));
  level(P, oct(7.4), 0.7, ...WATER);
  P.stone({ drift: [0, 0.2, 0] }, () =>
    P.loft(
      oct(3.3),
      [
        [0.5, 0.74, 0, 0.6],
        [0, 1.1],
        [0, 1.6],
        [0.2, 1.8, 1],
      ],
      { cap: [false, true] },
    ),
  );
  P.stone({ drift: [0, 0.5, 0] }, () =>
    P.loft(
      oct(2.75),
      P.detail
        ? [
            [0.14, 2.06, 0, 0.9],
            [0, 2.2, 1],
            [0, 3.1],
            [0.3, 3.36, 1],
          ]
        : [
            [0, 2.06, 0, 0.9],
            [0, 3.1],
            [0.3, 3.36, 1],
          ],
      {
        capGlow: [0.8, 0],
        capPanel: [
          { m: 0.35, d: 0.16, line: 0.9 },
          { m: 0.4, d: 0.1, fill: 'glow', strength: 0.4 },
        ],
      },
    ),
  );
  P.use('glow', { strength: 0.6 }, () =>
    P.loft(
      oct(2.2),
      [
        [0, 1.74],
        [0, 2.1],
      ],
      { cap: [false, false] },
    ),
  );
};

// ------------------------------------------------------------------ gardens
// a four-sided crystal that comes out of the ground: the kit's, without the foot nobody sees
const point = (P, h, r, seed, o) => {
  const R = rng(seed),
    ring = (f, y, a0) =>
      [0, 1, 2, 3].map((i) => {
        const a = ((i + 0.5) * PI) / 2 + a0,
          q = r * f * (0.84 + 0.32 * R());
        return [sin(a) * q, y + (R() - 0.5) * 0.05 * h, cos(a) * q];
      }),
    a = ring(0.92, -0.14, 0),
    b = ring(1, h * 0.7, 0.2),
    t = [(R() - 0.5) * 0.16 * r, h, 0];
  P.use('crystal', o, () => {
    for (let i = 0; i < 4; i++) {
      const j = (i + 1) % 4;
      P.tri(a[i], a[j], b[j]);
      P.tri(a[i], b[j], b[i]);
      P.tri(b[i], b[j], t);
    }
  });
};
/** Crystals as they grow in rock: one tall point, and smaller ones that lean away from it. s: height of the tallest, n: how many. */
const druse = (P, x, y, z, s, n, seed) => {
  const R = rng(seed * 7 + 1);
  for (let i = 0; i < n; i++) {
    const a = i * 2.4 + seed,
      q = i ? lerp(0.45, 0.76, R()) : 1,
      e = i ? lerp(0.3, 0.62, R()) : 0.07,
      lit = i % 3 === 1;
    P.stone({ drift: [sin(a) * e * 0.3, 0.25, cos(a) * e * 0.3] }, () =>
      P.at({ p: [x, y, z], ry: a, rx: e }, () =>
        point(P, s * q, 0.06 + s * q * 0.15, seed * 5 + i, lit ? { color: 'stand', strength: 0.45 } : { color: 'smoke', strength: 0.3 }),
      ),
    );
  }
};
const bench = (P, w) =>
  P.stone({ drift: [0, 0.05, 0.2] }, () =>
    P.loft(
      [
        [-w / 2, -0.42],
        [w / 2, -0.42],
        [w / 2, 0.24],
        [w / 2 - 0.2, 0.44],
        [0.2 - w / 2, 0.44],
        [-w / 2, 0.24],
      ],
      [
        [0, 0.4],
        [0, 0.54],
        [0.05, 0.59, 1],
      ],
      { cap: [false, true] },
    ),
  );
/** A trough of n plane trees, 7.5 m apart like the squares of the paving. In every bay between two of them a druse, and a bench in front of it (+z). */
const trough = (n) => (P) => {
  const o = rect(7.5 * n - 3, 4, 1),
    hi = P.detail > 0;
  rim(P, o, 1.05);
  under(P, o);
  level(P, o, 0.86, ...SOIL);
  for (let i = 0; i < n - 1; i++) {
    const x = (i - (n - 2) / 2) * 7.5;
    druse(P, x, 0.72, 0, 1.9 + 0.3 * (i % 2), hi ? 4 : 2, n * 3 + i);
    if (hi) P.at({ p: [x, 0, 2.52] }, () => bench(P, 4.6));
  }
};
/** A bed of n druses in a zigzag, tallest in the middle, w by d. seat: length of the bench on either side. */
const bed = (w, d, n, seat) => (P) => {
  const o = rect(w, d, d * 0.28),
    hi = P.detail > 0;
  rim(P, o, 0.8);
  under(P, o);
  level(P, o, 0.62, ...SOIL);
  for (let i = 0; i < n; i++) {
    const u = (i / (n - 1)) * 2 - 1;
    druse(P, u * (w / 2 - 1.7), 0.48, (i % 2 ? 1 : -1) * (d - 2.4) * 0.22, lerp(2.5, 1.5, u * u) * (d > 4 ? 1.2 : 1), hi ? 4 : 2, n * 9 + i);
  }
  if (hi && seat) for (const s of [0, PI]) P.at({ ry: s }, () => P.at({ p: [0, 0, d / 2 + 0.55] }, () => bench(P, seat)));
};
const fountain = (P) => {
  rim(P, oct(3.3), 0.9);
  under(P, oct(3.3));
  level(P, oct(3.3), 0.66, ...WATER);
};
// a canal, 36 by 6, that widens to an octagon in the middle for its fountain. Every corner turns by 45 degrees
const pool = (P) => {
  const q = [
      [18, 1.8],
      [16.8, 3],
      [5.94, 3],
      [2.69, 6.25],
    ],
    o = [...q, ...q.map(([x, z]) => [-x, z]).reverse(), ...q.map(([x, z]) => [-x, -z]), ...q.map(([x, z]) => [x, -z]).reverse()];
  rim(P, o, 0.9);
  under(P, o);
  level(P, o, 0.7, ...WATER);
};
/** A dome of water. Its ribs are eight jets that leave the basin, let go of each other near the top and feed one drop, which stays in the air
 *  where the Umbilicus has its open eye. Pale, because water in the air is nearly white. */
const jets = (P) => {
  const hi = P.detail > 0,
    m = hi ? 8 : 6,
    W = { color: [196, 244, 234], strength: 0.9 };
  // a length of a jet: [how far round the arch, how thick], three-sided and smooth
  const rows = (S) =>
    S.map(([u, q]) => {
      const r = 2.3 * cos(u),
        y = 0.6 + 3.3 * sin(u),
        l = hypot(2.3 * sin(u), 3.3 * cos(u)),
        nr = (3.3 * cos(u)) / l,
        ny = (2.3 * sin(u)) / l;
      return [0, 1, 2].map((j) => {
        const b = (j * 2 * PI) / 3,
          c = cos(b),
          e = sin(b);
        return [[e * q, y + c * ny * q, r + c * nr * q], [e, c * ny, c * nr], q];
      });
    });
  const skin = (q) =>
    P.face(
      q.map((v) => v[0]),
      { normals: q.map((v) => v[1]) },
    );
  P.use('water', W, () => {
    P.around(m, () => {
      for (const S of hi
        ? [
            [
              [0, 0.12],
              [0.36, 0.1],
              [0.7, 0.075],
              [0.94, 0],
            ],
            [
              [1.0, 0],
              [1.08, 0.065],
              [1.18, 0],
            ],
          ]
        : [
            [
              [0, 0.13],
              [0.5, 0.1],
              [1.1, 0],
            ],
          ]) {
        const Q = rows(S);
        for (let i = 1; i < Q.length; i++)
          for (let j = 0; j < 3; j++) {
            const k = (j + 1) % 3;
            skin([Q[i - 1][j], Q[i - 1][k], Q[i][k], Q[i][j]].filter((v, n) => v[2] > 0 || n % 2 === 0));
          }
      }
    });
    // the drop: [radius, height, slope of its skin], round below and drawn out to a point above
    const drop = hi
        ? [
            [0, 3.86, -1],
            [0.3, 3.98, -0.6],
            [0.43, 4.26, 0.05],
            [0.32, 4.62, 0.4],
            [0.13, 5.0, 0.45],
            [0, 5.42, 0.5],
          ]
        : [
            [0, 3.86, -1],
            [0.42, 4.2, 0],
            [0.22, 4.8, 0.4],
            [0, 5.42, 0.5],
          ],
      g = hi ? 10 : 6,
      h = drop.length - 1;
    const at = (i, j) => {
      const a = (i * 2 * PI) / g,
        [r, y, k] = drop[j],
        q = sqrt(1 - k * k);
      return [
        [sin(a) * r, y, cos(a) * r],
        [sin(a) * q, k, cos(a) * q],
      ];
    };
    for (let i = 0; i < g; i++)
      for (let j = 0; j < h; j++) {
        const q = [at(i, j), at(i + 1, j), at(i + 1, j + 1), at(i, j + 1)];
        skin(j === 0 ? [q[0], q[2], q[3]] : j === h - 1 ? [q[0], q[1], q[2]] : q);
      }
  });
};

// a lamp: a foot, two shards that lean apart, two that lean together again, and an amber crystal between their tips
const lamp = (P) => {
  const hi = P.detail > 0;
  P.loft(
    rect(1.2, 1.2, 0.3),
    [
      [0, 0.28, 0, 0.8],
      [0.22, 0.84, 1],
    ],
    { cap: [false, true] },
  );
  const shard = (s, y0, y1, a, b, c, d, w0, w1, o) => {
    const f = (y, i, u, w) => {
      const q = [
        [i, w],
        [u, w],
        [u, -w],
        [i, -w],
      ].map(([x, z]) => [s * x, y, z]);
      return s > 0 ? q : [q[1], q[0], q[3], q[2]];
    };
    P.hexa(f(y0, a, b, w0), f(y1, c, d, w1), { b: 0, skip: [5], ...o });
  };
  for (const s of [1, -1]) {
    if (!hi) {
      shard(s, 0.95, 4.8, 0.08, 0.36, 0.26, 0.42, 0.17, 0.08);
      continue;
    }
    P.stone({ drift: [0.1 * s, 0.1, 0] }, () =>
      shard(s, 0.95, 3.0, 0.06, 0.3, 0.2, 0.42, 0.17, 0.12, { face: { left: { glow: 0.6 }, right: { glow: 0.6 } } }),
    );
    P.stone({ drift: [0.2 * s, 0.3, 0] }, () => shard(s, 3.14, 4.95, 0.24, 0.46, 0.34, 0.4, 0.13, 0.03));
  }
  P.stone({ drift: [0, 0.35, 0] }, () => P.crystal({ h: 1.35, r: 0.2, n: 4, y: 3.1, lo: 0.4, hi: 0.4, skew: 0.02, color: 'watch', strength: 0.9 }));
};
const stand = (P) =>
  P.stone({ drift: [0, 0.12, 0] }, () =>
    P.loft(
      oct(3.4),
      [
        [0, 0.3, 0, 0.8],
        [0, 0.68],
        [0.12, 0.8, 1],
      ],
      { cap: [false, true] },
    ),
  );

// ------------------------------------------------------------------ a round kiosk
/** The little round temple of a Roman crossroads: six columns, a ring, a cornice, and a dome of twelve ribs of which only every second
 *  one goes on to the top. Under it lies the map: sixteen pads and thirty-two streets. */
const kiosk = (P) => {
  const hi = P.detail > 0,
    sec = (r0, r1, y0, y1) => [
      [r0, y0],
      [r1, y0],
      [r1, y1],
      [r0, y1],
    ],
    C = 7.3,
    R = 3.72;
  for (const [r, y] of [
    [5.5, 0.3],
    [4.8, 0.66],
  ])
    P.stone({ drift: [0, 0.2 * y, 0] }, () =>
      P.loft(
        ngon(12, r),
        hi
          ? [
              [0, y, 0, 0.8],
              [0, y + 0.22],
              [0.08, y + 0.3, 1],
            ]
          : [
              [0, y, 0, 0.8],
              [0, y + 0.3],
            ],
        { cap: [false, true] },
      ),
    );
  P.around(
    6,
    () => {
      P.loft(
        rect(0.92, 0.92),
        [
          [0, 0.96],
          [0.1, 1.2],
        ],
        { cap: [false, true] },
      );
      P.use('glow', { strength: 0.9 }, () => {
        P.loft(
          rect(0.4, 0.4),
          [
            [0, 1.2],
            [0, 1.38],
          ],
          { cap: [false, false] },
        );
        P.loft(
          rect(0.4, 0.4),
          [
            [0, 5.5],
            [0, 5.7],
          ],
          { cap: [false, false] },
        );
      });
      P.stone({ drift: [0, 0.15, 0] }, () =>
        P.loft(
          oct(0.33),
          [
            [0, 1.38, 0, 0.35],
            [0.05, 5.52, 0, 0],
          ],
          { capGlow: [0.8, 0.8] },
        ),
      );
      P.stone({ drift: [0, 0.28, 0] }, () =>
        P.loft(
          rect(1.04, 1.04),
          [
            [0.27, 5.68, 0, 0.7],
            [0, 6.0],
            [0, 6.2],
          ],
          {},
        ),
      );
    },
    { r: 3.6 },
  );
  // ring and cornice in six stones each, joints over the columns, a ribbon of light between the two
  P.around(
    6,
    () => {
      const o = { a0: 0.02 - PI / 6, a1: PI / 6 - 0.02, seg: 2, edges: [0, 0, 1, 0] };
      P.stone({ drift: [0, 0.4, 0.1] }, () => P.revolve(sec(3.1, 4.14, 6.34, 6.82), o));
      P.stone({ drift: [0, 0.6, 0.2] }, () => P.revolve(sec(3.0, 4.42, 7.0, 7.22), o));
      P.use('glow', { strength: 0.7 }, () =>
        P.revolve(
          [
            [3.9, 6.8],
            [3.9, 7.02],
          ],
          { a0: -PI / 6, a1: PI / 6, seg: 2, caps: false },
        ),
      );
    },
    { a0: PI / 6 },
  );
  // the dome
  const rib = (f0, f1, h, b, o) => {
    const q = (r, f, s) => [s * sin(h) * cos(f) * r, C + sin(f) * r, cos(h) * cos(f) * r],
      c = (f) => [q(R, f, -1), q(R, f, 1), q(R - 0.32, f, 1), q(R - 0.32, f, -1)];
    P.hexa(c(f0), c(f1), { b: hi ? b : 0, face: { left: { glow: 0.6 }, right: { glow: 0.6 }, top: { glow: 0.6 } }, ...o });
  };
  P.around(
    12,
    (i) => {
      P.stone({ drift: [0, 0.9, 0.3] }, () => rib(0.07, 0.72, PI / 12 - 0.03, 0.06));
      if (i % 2) P.stone({ drift: [0, 1.7, 0.5] }, () => P.at({ p: [0, 0.3, 0.12] }, () => rib(0.82, 1.2, PI / 12 - 0.03, 0)));
    },
    { a0: PI / 12 },
  );
  P.stone({ drift: [0, 2.6, 0] }, () => P.diamond({ h: 2.1, w: 0.9, d: 0.9, y: 11.7, strength: 0.7 }));
  // the map, and over its middle a thread up to the crystal: the tether in small
  P.bar([0, 2.0, 0], [0, 10.7, 0], 0.035, { color: 'rise', strength: 0.9 });
  P.stone({ drift: [0, 0.1, 0] }, () =>
    P.loft(
      oct(1.4),
      [
        [0.5, 0.96, 0, 0.6],
        [0.6, 1.5],
        [0, 1.86, 1],
        [0, 1.98],
      ],
      { cap: [false, true] },
    ),
  );
  const k = 1.3 / 418,
    v = (i, w, u) => {
      const { x, z } = TES.vertices[i];
      return [x * k + w, 2.1, z * k + u];
    };
  P.use('glow', { color: 'cross', strength: 0.75 }, () => {
    for (const { a, b } of TES.edges) {
      const p = TES.vertices[a],
        q = TES.vertices[b],
        dx = q.x - p.x,
        dz = q.z - p.z,
        l = hypot(dx, dz) / 0.016,
        u = dz / l,
        w = -dx / l;
      P.face([v(a, -u, -w), v(b, -u, -w), v(b, u, w), v(a, u, w)], {});
    }
  });
};

export function build(A) {
  const hi = A.detail > 0;
  let seed = 0;
  const way = (a, fn) => A.at({ ry: a }, fn),
    sides = (fn) => {
      for (const s of [1, -1]) fn(s);
    }; // in the frame of a way: +z out along it, x across
  const trees = (n, p, ry, h = 10.4) =>
    A.at({ p, ry }, () => {
      A.place('streets.trough' + n, trough(n));
      for (let i = 0; i < n; i++) {
        const t = ++seed;
        if (!hi && t % 2) continue;
        const q = h * (1 + 0.13 * sin(t * 2.4));
        A.tree(q, [(i - (n - 1) / 2) * 7.5, 0.9 - 0.04 * q, 0], { seed: t, ry: (((t * 3) % 4) * PI) / 2 });
      }
    });
  const lampAt = (x, z, ry = 0) => A.place('streets.lamp', lamp, { p: [x, 0, z], ry });

  // --- four columns of stone on the east and west, their bands wound in mirrored pairs, and four surveyors of light on the north and south
  for (const x of [83, -83])
    for (const z of [52, -52])
      A.at({ p: [x, 0, z] }, () => {
        A.place('streets.pedestal', pedestal);
        if (hi) A.column('scattered', D, [0, PED, 0]);
        A.at({ s: [x * z > 0 ? 1 : -1, 1, 1] }, () => A.place('streets.frieze', frieze, { ry: PI / 8 }));
      });
  for (const x of [52, -52])
    for (const z of [83, -83])
      A.at({ p: [x, 0, z] }, () => {
        A.place('streets.plinth', plinth);
        A.at({ p: [0, 3.5, 0], ry: atan2(x, z), s: [x * z > 0 ? 16 : -16, 16, 16] }, () => A.place('streets.colossus', colossus));
      });

  // --- the avenues: trees and lamps, and Vigils at the bridgeheads, looking out
  for (let k = 0; k < 8; k++)
    way((k * PI) / 4, () =>
      sides((s) => {
        const main = k % 2 === 0,
          v = main ? 25.6 : 13.4,
          zv = 138.3;
        if (main) {
          trees(3, [s * 27.2, 0, 94.7], (-s * PI) / 2);
          for (const z of [90.3, 105.3, 120.3]) lampAt(s * 18.1, z, PI / 2);
        } else lampAt(s * 10.6, 123.4, PI / 2);
        if (hi || main) {
          A.place('streets.stand', stand, { p: [s * v, 0, zv] });
          A.vigil(13, [s * v, 0.82, zv]);
        }
        // the edge of the Forum: low beds beside the wide ways, where the view to the monuments has to stay open, trees beside the narrow ones
        if (main) A.place('streets.bed', bed(9, 2.8, 3, 6.4), { p: [s * 35.6, 0, 141] });
        else trees(3, [s * 30.4, 0, 141], PI);
        // water on the promenade, before the columns and the statues
        if (!main) A.at({ ry: (s * 17.2 * PI) / 180 }, () => A.place('streets.fountain', fountain, { p: [0, 0, 120], ry: PI / 8 }));
      }),
    );

  // --- the terraces: an avenue, two kiosks and two groves at the Arch; trees and canals at the Odeon and the Basilica; trees at the Castellum
  const inSlot = (k, fn) => A.at({ p: SLOTS[k].p, ry: SLOTS[k].ry }, () => sides(fn)),
    long = (x, z, ry = 0) => A.place('streets.longbed', bed(19, 5, 7, 0), { p: [x, 0, z], ry });
  inSlot('s', (s) => {
    trees(3, [s * 27, 0, 53], (-s * PI) / 2);
    for (const z of [40, 53, 66]) lampAt(s * 20, z, PI / 2);
    long(s * 36, 53, PI / 2);
    A.place('streets.kiosk', kiosk, { p: [s * 84, 0, 42] });
    lampAt(s * 75, 37);
    lampAt(s * 75, 47);
    trees(3, [s * 44, 0, -58], (s * PI) / 2);
    trees(3, [s * 60, 0, -58], (-s * PI) / 2);
    long(s * 52, -58, PI / 2);
  });
  for (const k of ['sw', 'se'])
    inSlot(k, (s) => {
      trees(3, [s * 50, 0, 47], 0);
      trees(3, [s * 28, 0, -49], PI);
      if (k === 'sw') trees(3, [s * 54, 0, -49], PI);
      A.place('streets.pool', pool, { p: [s * 32, 0, -66] });
      lampAt(s * 10, -66);
    });
  inSlot('nw', (s) => {
    trees(3, [s * 84, 0, 24], (-s * PI) / 2, 11);
    lampAt(s * 78, 10);
    lampAt(s * 78, 38);
  });

  // --- the domes of water turn slowly and breathe: eight on the Forum, four larger ones in the pools
  const F = [];
  for (let k = 1; k < 8; k += 2)
    for (const s of [1, -1]) {
      const a = (k * PI) / 4 + (s * 17.2 * PI) / 180;
      F.push([sin(a) * 120, 0, cos(a) * 120, 1]);
    }
  for (const k of ['sw', 'se']) for (const s of [1, -1]) F.push([...toWorld(k, [s * 32, 0, -66]), 2]);
  A.mover('streets.jets', jets, F.length, (i, t, m, { w }) => {
    const [x, y, z, s] = F[i],
      f = w > 0 ? w + 2.2 * w * w : w,
      k = s * (1 + 0.07 * f),
      h = s * (1 + 0.05 * sin(t * 0.8 + i * 1.7) + 0.14 * f);
    m.makeRotationY(t * 0.1 * (i % 2 ? 1 : -1) + i).scale({ x: k, y: h, z: k });
    m.setPosition(x, y, z);
  });
  A.mark('column', [83, 34, 52]);
  A.mark('surveyor', [52, 12, 83]);
  A.at({ p: SLOTS.s.p, ry: SLOTS.s.ry }, () => A.mark('kiosk', [84, 2, 42]));
}
