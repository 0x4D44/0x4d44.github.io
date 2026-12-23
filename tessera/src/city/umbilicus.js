// The Umbilicus: a rotunda with its dome coming apart round a space elevator.
// The navel of the city. The tether rises through the oculus, the one opening that has to look straight up.
import { ngon, oct, rect, section, sectionEdges, COFFER, lerp, archShape } from '../kit/solids.js';
import { ORDERS, ENTABLATURE } from '../kit/orders.js';

const { sin, cos, PI, tan } = Math;

export function build(A) {
  const D = 3.6,
    N = 24,
    r = 52,
    y0 = 3.6; // module, bays, column ring, stylobate
  const colH = ORDERS.scattered.h * D,
    rise = ORDERS.scattered.rise * D,
    yE = y0 + colH,
    yA = yE + ENTABLATURE.h * D;

  // --- stylobate: four rings of steps, hovering
  // The upper three are open in the middle and step down to the tether again: the well is the dome turned over
  for (let i = 0; i < 4; i++)
    A.stone({ drift: [0, 0.12 * (i - 3), 0] }, () => {
      const y = i * 0.9,
        q = 65.5 - i * 2.2,
        w = q - 6.6 - i * 1.45,
        out = [
          [0.12, y + 0.18, 0, 0.8],
          [0, y + 0.3, 1],
          [0, y + 0.8],
          [0.12, y + 0.9, 1],
        ];
      A.loft(ngon(N, q), i ? [...out, [w - 0.1, y + 0.9, 1], [w, y + 0.8], [w, y + 0.3, 1], [w - 0.12, y + 0.18, 0, 1]] : out, { cap: [false, !i] });
    });
  A.use('glow', { strength: 0.3 }, () => {
    for (let i = 0; i < 4; i++)
      A.loft(
        ngon(N, 64.7 - i * 2.2),
        [
          [0, i * 0.9 - 0.05],
          [0, i * 0.9 + 0.2],
        ],
        { cap: [false, false] },
      );
  });
  A.around(8, () => A.stairs({ w: 15, n: 9, rise: 0.4, run: 0.95, z: 8.6, cheeks: 0 }), { r: 64.8 });
  A.around(
    8,
    () =>
      A.mirror(() => {
        A.block(3.2, 4.6, 9, { x: 9.6, z: 3.6, c: 0.7, b: 0.16, panelTop: [{ m: 0.4, c: 0.4, d: 0.2 }] });
        A.place('lamp', lamp, { p: [9.6, 4.6, 6] });
      }),
    { r: 64.8 },
  );

  // --- the outer ring, Scattered order
  A.around(N, () => A.column('scattered', D, [0, y0, 0]), { a0: PI / N, r });
  A.entablature(ngon(N, r), D, { y: yE, rise: ORDERS.scattered.rise });
  A.around(
    N,
    () => {
      const h = (r * 2 * sin(PI / N)) / 2 - 1.7 * D * 0.42;
      A.festoon([-h, yE - 1.4, 0], [h, yE - 1.4, 0], { sag: 0.16, size: 0.95 });
    },
    { r: r * cos(PI / N) },
  );

  // --- the cella: eight piers, eight openings on the eight axes
  const R0 = 33,
    R1 = 40,
    open = 0.36; // half-angle of an opening
  A.around(
    8,
    () => {
      const seg = 3,
        a0 = -PI / 8 + open / 2 + 0.03,
        a1 = PI / 8 - open / 2 - 0.03;
      const ringStone = (y, h, out = 0, b = 0.22) => A.revolve(section(R0 - out, R1 + out, y, y + h, b), { a0, a1, seg, edges: sectionEdges });
      A.style({ block: 24 }, () => {
        ringStone(y0, 2.6, 0.8);
        A.stone({ drift: [0, 0.4, 0] }, () => ringStone(y0 + 3, 13));
        A.stone({ drift: [0, 0.9, 0] }, () => ringStone(y0 + 16.5, 12.5));
        A.stone({ drift: [0, 1.4, 0] }, () => ringStone(y0 + 29.6, 2.2, 0.7));
      });
      // a niche with a Victory on each pier, and a mantle slab hovering off it
      A.at({ p: [0, y0 + 3, R1 + 0.35] }, () => {
        A.stone({ drift: [0, 0.3, 1.1] }, () =>
          A.extrude(
            [
              [-4.1, 0.4],
              [4.1, 0.4],
              [4.1, 20],
              [2.9, 21.6],
              [-2.9, 21.6],
              [-4.1, 20],
            ],
            { depth: 1.1, z0: 0.35, b: 0.2, holes: [archShape(5.4, 11, { y: 2.6 })] },
          ),
        );
        A.lightPane(
          archShape(5.4, 11, { y: 2.6, n: 10 }).map(([x, y]) => [x, y, 0.5]),
          { strength: 0.5, border: 0.5 },
        );
      });
      A.stone({ drift: [0, 0.3, 1.1] }, () => {
        A.at({ p: [0, 0, R1 + 1.45] }, () =>
          A.loft(
            oct(1.15),
            [
              [0.95, y0 + 4.3, 0, 0.6],
              [0, y0 + 5.5, 1],
              [0, y0 + 5.9, 1],
              [0.12, y0 + 6.1],
              [0.12, y0 + 8.5],
              [0, y0 + 8.7, 1],
              [0, y0 + 8.95],
              [0.1, y0 + 9.05, 1],
            ],
            { cap: [true, true] },
          ),
        );
        A.victory(4.4, [0, y0 + 9.2, R1 + 1.45]);
      });
    },
    { a0: PI / 8 },
  );
  // arches over the openings
  A.around(8, (i) => {
    const w = 2 * R0 * sin(open / 2) * 1.02 + 1.2,
      e = 0.04 + (i % 2) * 0.04; // neighbours meet on the piers: each lies a hair higher than what it meets
    A.at({ p: [0, 0, (R0 + R1) / 2 + 0.2] }, () => {
      A.archRing({ w, y: y0 + 19.6, ring: 2.5, depth: 8.2, n: 11, key: 'crystal', color: 'stand' });
      A.stone({ drift: [0, 1.4, 0] }, () =>
        A.extrude(
          [
            [-w / 2 - 2.5, y0 + 29.6 + e],
            [w / 2 + 2.5, y0 + 29.6 + e],
            [w / 2 + 2.5, y0 + 31.8 + e],
            [-w / 2 - 2.5, y0 + 31.8 + e],
          ],
          { depth: 7.4, b: 0.2 },
        ),
      );
    });
  });
  A.stone({ drift: [0, 1.8, 0] }, () =>
    A.run(
      ngon(N, 41.5),
      [
        [-9, y0 + 32.4],
        [0.4, y0 + 32.4],
        [0.9, y0 + 32.9],
        [0.9, y0 + 34],
        [1.6, y0 + 34.6],
        [1.6, y0 + 35.6],
        [-9, y0 + 35.6],
      ],
      { gap: 0.4, edges: [0, 1, 0, 1, 0, 0, 0] },
    ),
  );
  // the floor: twenty-four scored slabs between the ring and the well
  A.style({ fret: 2.6, glow: 0.12 }, () =>
    A.around(N, () => {
      const a = PI / N,
        q = (R, y, s) => [s * (R * tan(a) - 0.12), y, R * cos(a) * 1.0];
      A.stone({ drift: [0, 0, 0.12] }, () =>
        A.hexa(
          [q(49, y0 + 0.02, -1), q(49, y0 + 0.02, 1), q(24.8, y0 + 0.02, 1), q(24.8, y0 + 0.02, -1)],
          [q(49, y0 + 0.2, -1), q(49, y0 + 0.2, 1), q(24.8, y0 + 0.2, 1), q(24.8, y0 + 0.2, -1)],
          { b: 0.05 },
        ),
      );
    }),
  );
  // coffered ceiling of the ambulatory
  A.around(N, () => {
    const a = PI / N,
      q = (R, y, s) => [s * R * tan(a) * 0.96, y, R * cos(a)];
    A.stone({ drift: [0, rise, 0] }, () =>
      A.hexa(
        [q(50, yE + 5.4, -1), q(50, yE + 5.4, 1), q(42.4, yE + 5.4, 1), q(42.4, yE + 5.4, -1)],
        [q(50, yE + 6.6, -1), q(50, yE + 6.6, 1), q(42.4, yE + 6.6, 1), q(42.4, yE + 6.6, -1)],
        { b: 0.12, panel: { bottom: COFFER(6.4, { light: 0.8 }) } },
      ),
    );
  });

  // --- attic: twenty-four blocks with glazing between, statues over the columns
  const yB = yA + 1.6;
  A.stone({ drift: [0, rise * 1.1, 0] }, () => {
    A.run(
      ngon(N, 47.5),
      [
        [-3.4, yA + 0.2],
        [0.5, yA + 0.2],
        [0.5, yA + 1.2],
        [0, yA + 1.6],
        [-3.4, yA + 1.6],
      ],
      { gap: 0.4, edges: [0, 0, 1, 0, 0] },
    );
    A.around(
      N,
      () =>
        A.stone({ drift: [0, 0.4, 0.7] }, () =>
          A.at({ p: [0, yB + 0.3, 0] }, () =>
            A.hexa(
              [
                [-2.5, 0, 1.3],
                [2.5, 0, 1.3],
                [2.2, 0, -1.6],
                [-2.2, 0, -1.6],
              ],
              [
                [-2.3, 8.2, 0.7],
                [2.3, 8.2, 0.7],
                [2, 8.2, -1.6],
                [-2, 8.2, -1.6],
              ],
              {
                b: 0.2,
                panel: {
                  front: [
                    { m: 0.5, c: 0.7, d: 0.3 },
                    { m: 0.45, d: -0.1 },
                  ],
                },
              },
            ),
          ),
        ),
      { a0: PI / N, r: 45 },
    );
    A.around(
      N,
      () =>
        A.lightPane(
          [
            [-3.2, yB + 0.4, 0],
            [3.2, yB + 0.4, 0],
            [3.2, yB + 7.6, 0],
            [2.4, yB + 8.4, 0],
            [-2.4, yB + 8.4, 0],
            [-3.2, yB + 7.6, 0],
          ],
          { strength: 0.75, border: 0.5 },
        ),
      { r: 43.6 },
    );
    A.run(
      ngon(N, 46.2),
      [
        [-4.6, yB + 9],
        [0.2, yB + 9],
        [0.9, yB + 9.6],
        [0.9, yB + 10.4],
        [1.7, yB + 11],
        [1.7, yB + 11.7],
        [-4.6, yB + 11.7],
      ],
      { gap: 0.4, lift: 0.5, edges: [0, 1, 0, 1, 0, 0, 0] },
    );
  });
  A.around(8, () => {
    for (const s of [-1, 1])
      A.stone({ drift: [0, rise * 1.2, 0] }, () =>
        A.at({ ry: (s * PI) / N }, () =>
          A.at({ p: [0, yA, r + 0.4] }, () => {
            A.block(3, 1.6, 3, { c: 0.5, b: 0.12 });
            A.victory(10, [0, 1.8, 0]);
          }),
        ),
      );
  });

  // --- the dome, coming apart as it rises
  const yD = yB + 12.6,
    R = 38,
    up = [0, 0.5, 1.6, 3.6, 7.0, 12.5];
  A.around(N, () =>
    A.stone({ drift: [0, rise * 1.35, 0.5] }, () => {
      for (const [q, y, h, w] of [
        [43.6, yB + 11.9, 1.5, 3.4],
        [42.4, yD + 1.1, 1.4, 2.4],
        [41.4, yD + 2.7, 1.3, 1.8],
      ])
        A.hexa(
          [
            [-q * tan(PI / N) * 0.95, y, q * cos(PI / N)],
            [q * tan(PI / N) * 0.95, y, q * cos(PI / N)],
            [(q - w) * tan(PI / N) * 0.95, y, (q - w) * cos(PI / N)],
            [-(q - w) * tan(PI / N) * 0.95, y, (q - w) * cos(PI / N)],
          ].map((p) => p),
          [
            [-q * tan(PI / N) * 0.95, y + h, q * cos(PI / N)],
            [q * tan(PI / N) * 0.95, y + h, q * cos(PI / N)],
            [(q - w) * tan(PI / N) * 0.95, y + h, (q - w) * cos(PI / N)],
            [-(q - w) * tan(PI / N) * 0.95, y + h, (q - w) * cos(PI / N)],
          ],
          { b: 0.12, face: { bottom: { glow: 0.5 } } },
        );
    }),
  );
  A.dome({
    R,
    t: 2.6,
    y: yD,
    gores: N,
    rows: 6,
    phi0: 0.05,
    phi1: 1.17,
    gap: 0.035,
    light: 0.9,
    spread: 0.55,
    lift: (i, j) => up[j] * (1 + 0.18 * sin(i * 2.4 + j)),
  });
  // a skin of hard light holds the form the stones have left
  A.use('light', { color: 'stand', strength: 0.34 }, () => {
    const n = 12,
      S = (j) => {
        const p = lerp(0.42, 1.17, j / n);
        return [R * 1.015 * cos(p), yD + R * 1.015 * sin(p)];
      };
    for (let j = 0; j < n; j++) {
      const [a, b] = S(j),
        [c, d] = S(j + 1);
      A.around(N, () =>
        A.quad(
          [-a * sin(PI / N), b, a * cos(PI / N)],
          [a * sin(PI / N), b, a * cos(PI / N)],
          [c * sin(PI / N), d, c * cos(PI / N)],
          [-c * sin(PI / N), d, c * cos(PI / N)],
          { edge: j === n - 1 ? [0, 0, 1, 1] : 0 },
        ),
      );
    }
  });

  // --- eight blades, a crown that leaves every axis open
  A.around(
    8,
    () =>
      A.at({ ry: -PI / 2 }, () => {
        A.at({ p: [-3, 0, 0] }, () => {
          A.block(17, 3.2, 8.6, { x: 8, c: 1.8, b: 0.25 });
          A.stone({ drift: [0, 0.5, 0] }, () =>
            A.block(14.5, 3.4, 7, { x: 8.2, y: 3.6, c: 1.5, b: 0.25, taper: 0.5, panel: [{ m: 0.8, c: 0.5, d: 0.25 }] }),
          );
        });
        A.at({ p: [-1, 7.6, 0] }, () => A.blade({ h: 118, w: 19, t: 5.4, cuts: [0, 0.17, 0.4, 0.68, 1], gap: 0.007, lean: 0.085, drift: 0.8 }));
      }),
    { a0: PI / 8, r: 60 },
  );

  // --- inside: the Absent order round the well
  const Da = 2.3,
    ra = 21;
  A.around(16, () => A.column('absent', Da, [0, y0 + 0.9, 0]), { a0: PI / 16, r: ra });
  A.loft(
    ngon(16, ra + 3),
    [
      [0.1, y0],
      [0, y0 + 0.14, 1],
      [0, y0 + 0.8],
      [0.1, y0 + 0.9, 1],
    ],
    { cap: [false, false] },
  );
  // the floor between the columns and the well: sixteen scored slabs, a line of light in every joint
  A.style({ fret: 2.2, glow: 0.16, color: 'rise' }, () =>
    A.around(16, () => {
      const a = PI / 16,
        q = (R, y, s) => [s * (R * tan(a) - 0.13), y, R];
      A.stone({ drift: [0, 0.06, 0.1] }, () =>
        A.hexa(
          [q(23.6, y0 + 0.3, -1), q(23.6, y0 + 0.3, 1), q(12.5, y0 + 0.3, 1), q(12.5, y0 + 0.3, -1)],
          [q(23.6, y0 + 0.9, -1), q(23.6, y0 + 0.9, 1), q(12.5, y0 + 0.9, 1), q(12.5, y0 + 0.9, -1)],
          { b: 0.07 },
        ),
      );
    }),
  );
  A.revolve(section(11, 12, y0 - 0.2, y0 + 1.6, 0.15), { seg: 16, a0: PI / 16, a1: PI / 16 + 2 * PI });
  A.style({ fret: 0.9 }, () =>
    A.entablature(ngon(16, ra), Da, { y: y0 + 0.9 + ORDERS.absent.h * Da, color: 'rise', rise: ORDERS.absent.rise, dentils: false }),
  );

  // the bottom of the well: eight scored slabs, and light welling up where the tether goes down through the island
  A.style({ fret: 1.3, glow: 0.2, color: 'rise' }, () =>
    A.around(8, () => {
      const a = PI / 8,
        q = (R, y, s) => [s * (R * tan(a) - 0.1), y, R];
      A.stone({ drift: [0, 0, 0.1] }, () =>
        A.hexa([q(7.3, 1, -1), q(7.3, 1, 1), q(4.5, 1, 1), q(4.5, 1, -1)], [q(7.3, 1.16, -1), q(7.3, 1.16, 1), q(4.5, 1.16, 1), q(4.5, 1.16, -1)], {
          b: 0.04,
        }),
      );
    }),
  );
  A.use('light', { color: 'rise', strength: 0.6 }, () =>
    A.around(8, () => {
      const a = PI / 8,
        R = [4.35, 2.6];
      A.quad([-R[0] * tan(a), 1.04, R[0]], [R[0] * tan(a), 1.04, R[0]], [R[1] * tan(a), 1.04, R[1]], [-R[1] * tan(a), 1.04, R[1]], {
        edge: [1, 1, 0, 0],
      });
    }),
  );

  // --- the tether
  const top = 5200;
  A.use('glow', { color: 'rise', strength: 1 }, () =>
    A.loft(
      oct(0.55),
      [
        [0, -150],
        [0, top],
      ],
      { cap: [false, false] },
    ),
  );
  A.use('light', { color: 'rise', strength: 0.42 }, () =>
    A.loft(
      oct(2.5),
      [
        [0, -150],
        [0, y0 + 60],
        [0, 400],
        [0, top],
      ],
      { cap: [false, false] },
    ),
  );
  A.use('holo', { color: 'rise', strength: 0.35 }, () =>
    A.loft(
      oct(4.0),
      [
        [0, y0 + 1],
        [0, 160],
        [0, 700],
      ],
      { cap: [false, false] },
    ),
  );
  // guide rings, each √2 farther than the last and a little smaller. The cars run inside them, clear of the light,
  // and the gaps stand on the diagonals, where the visitor's own ride goes up
  let h = 150;
  for (let i = 0; i < 9; i++) {
    const q = 13.5 - i * 0.2;
    A.stone({ drift: [0, 5 + i * 3, 0] }, () => {
      A.around(
        4,
        () =>
          A.stone({ drift: [0, 0, 1.6] }, () => {
            A.revolve(section(q - 2.4, q, h, h + 3.2, 0.3), { a0: -0.62, a1: 0.62, seg: 4, edges: sectionEdges });
            A.at({ p: [0, h + 1.6, q] }, () =>
              A.hexa(
                [
                  [-1.1, -2.6, 1.6],
                  [1.1, -2.6, 1.6],
                  [1.1, -2.6, -0.2],
                  [-1.1, -2.6, -0.2],
                ],
                [
                  [-0.5, 3.6, 0.8],
                  [0.5, 3.6, 0.8],
                  [0.5, 3.6, -0.2],
                  [-0.5, 3.6, -0.2],
                ],
                { b: 0.16 },
              ),
            );
          }),
        { a0: 0 },
      );
    });
    h = h * Math.SQRT2 + 10;
  }

  // --- the Keystone: a true 24-cell, cut by our three dimensions
  A.cell({ p: [0, 124, 0], size: 11.5, kind: 'cell24', color: 'stand', strength: 0.9, turn: 150, drift: [0, 16, 0] });

  // --- lift cars
  A.mover('liftcar', car, 16, (i, t, m) => {
    const k = i % 4,
      up = i % 2 ? 1 : -1,
      s = (t * 26 * up + i * 113) % 1800,
      y = ((s + 1800) % 1800) + 6,
      a = (k * PI) / 2 + PI / 4;
    m.makeRotationY(a);
    m.setPosition(sin(a) * 6.3, y, cos(a) * 6.3);
  });

  A.mark('oculus', [0, yD + 36, 0]);
  A.mark('floor', [0, y0 + 1, 0]);
  A.mark('keystone', [0, 124, 0]);
}
const lamp = (P) => {
  P.block(1.5, 0.5, 1.5, { c: 0.35, b: 0.06 });
  P.stone({ drift: [0, 0.3, 0] }, () =>
    P.loft(
      oct(0.5),
      [
        [0.06, 0.7, 0, 1],
        [0, 0.8, 1, 0.6],
        [0.16, 2.4],
        [0.02, 2.7, 1],
      ],
      { capGlow: [1, 1] },
    ),
  );
  P.use('glow', { color: 'watch', strength: 0.5 }, () =>
    P.loft(
      oct(0.2),
      [
        [0, 0.5],
        [0, 0.72],
      ],
      { cap: [false, false] },
    ),
  );
  P.stone({ drift: [0, 0.6, 0] }, () => P.crystal({ h: 1.5, r: 0.36, y: 2.95, color: 'watch', strength: 0.9, skew: 0.03 }));
};
// a car: two storeys of crystal between three separate stones, 13 m tall
const car = (P) => {
  const w = 4.2,
    q = rect(w, w, 1.1);
  P.loft(q, [
    [1.5, 0],
    [0.25, 1.9, 1],
    [0, 2.1, 1],
    [0, 2.9],
    [0.2, 3.1, 1],
  ]);
  P.loft(q, [
    [0.2, 6.0],
    [0, 6.2, 1],
    [0, 6.9],
    [0.2, 7.1, 1],
  ]);
  P.loft(q, [
    [0.2, 10.0],
    [0, 10.2, 1],
    [0, 11.0],
    [0.25, 11.2, 1],
    [1.5, 13.1, 1],
  ]);
  P.use('crystal', { color: 'rise', strength: 0.9 }, () => {
    for (const y of [3.25, 7.25])
      P.loft(rect(w - 0.7, w - 0.7, 0.9), [
        [0, y],
        [0, y + 2.6],
      ]);
  });
};
