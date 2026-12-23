// The Portus: a harbour court that opens on the void instead of the sea.
// One line runs through it and nothing is built on that line: the gateway is cut by a slit, the middle mole is split like a
// tuning fork, and far out hangs the ring gate, the same arch grown until it closes. From the quay the slit frames the tether,
// from the city it frames the ring. Everything else hangs beside the line: the Pharos, the moles, the ships.
// Own frame, metres: +z looks to the Forum, -z out to the void, the terrace ends at z = -88.
import { ngon, oct, rect, fluted, section, sectionEdges, lerp, mix3, ccw, inset2, archShape, rng, vec, smooth, clamp } from '../kit/solids.js';
import { ORDERS, ENTABLATURE } from '../kit/orders.js';

const { sin, cos, PI, hypot, abs, max, min, sqrt } = Math,
  { add, sub, norm, cross } = vec;
const D = 2,
  B = 9.5,
  Y = 1.2,
  YA = Y + ORDERS.seated.h * D,
  YC = YA + ENTABLATURE.h * D; // hall: module, bay, floor, underside of the architrave, top of the cornice
const SP = 8.9,
  RI = 3.2,
  RO = 4.35; // its arches: springing, intrados, extrados
const ZH = 50,
  XG = 17.4,
  NB = 6,
  XP = 85.4; // axis of the hall, its first pier, bays a side, axis of the wings
const DECK = 2.2,
  SEA = -92; // level of the freight quays, line where the moles begin
const GATE = [0, 30, -565]; // centre of the ring gate

export function build(A) {
  hall(A);
  gateway(A);
  court(A);
  pharos(A);
  quays(A);
  moles(A);
  fleet(A);
  ringGate(A);
  furniture(A);
  traffic(A);
}

// ------------------------------------------------------------------ stones that are bevelled only where they are seen
const normal = (p) => {
  let x = 0,
    y = 0,
    z = 0;
  p.forEach((a, i) => {
    const b = p[(i + 1) % p.length];
    x += (a[1] - b[1]) * (a[2] + b[2]);
    y += (a[2] - b[2]) * (a[0] + b[0]);
    z += (a[0] - b[0]) * (a[1] + b[1]);
  });
  return norm([x, y, z]);
};
const inset = (p, d, N = normal(p)) =>
  p.map((q, i) => {
    const a = cross(N, norm(sub(q, p[(i + p.length - 1) % p.length]))),
      b = cross(N, norm(sub(p[(i + 1) % p.length], q))),
      k = d / max(1 + vec.dot(a, b), 0.2);
    return [0, 1, 2].map((c) => q[c] + (a[c] + b[c]) * k);
  });
const fine = (P, b) => !P.detail && b < 0.3; // bevels too small to matter at the lower detail
/** A stone between a front loop and a back loop with the same corners: bevelled in front, plain behind. */
function slab(P, F, K, { b = 0.12, panel, glow, back = true, face } = {}) {
  if (fine(P, b)) b = 0;
  const n = F.length,
    I = b ? inset(F, b) : F,
    E = b ? F.map((p, i) => add(p, norm(sub(K[i], p)), b)) : F,
    g = (i) => (Array.isArray(glow) ? glow[i] : glow);
  if (panel) P.panel(I, panel, face);
  else P.face(I, face);
  for (let i = 0; i < n; i++) {
    const k = (i + 1) % n;
    if (b) P.face([E[i], E[k], I[k], I[i]], { edge: 1, block: 0, glow: g(i) });
    P.face([K[i], K[k], E[k], E[i]], { glow: g(i) });
  }
  if (back) P.face(K.slice().reverse(), { glow: Array.isArray(glow) ? 0 : glow });
}
const box = (P, x0, x1, y0, y1, z0, z1, o) =>
  slab(
    P,
    [
      [x0, y0, z1],
      [x1, y0, z1],
      [x1, y1, z1],
      [x0, y1, z1],
    ],
    [
      [x0, y0, z0],
      [x1, y0, z0],
      [x1, y1, z0],
      [x0, y1, z0],
    ],
    o,
  ); // seen from +z
const plate = (P, x0, x1, z0, z1, y0, y1, o) =>
  slab(
    P,
    [
      [x0, y1, z1],
      [x1, y1, z1],
      [x1, y1, z0],
      [x0, y1, z0],
    ],
    [
      [x0, y0, z1],
      [x1, y0, z1],
      [x1, y0, z0],
      [x0, y0, z0],
    ],
    { back: false, ...o },
  ); // seen from above
/** A block with cut corners. */
const blk = (P, w, h, d, { c = 0, b = 0.12, x = 0, y = 0, z = 0, taper = 0, ...o } = {}) =>
  !fine(P, b) || o.panelTop
    ? P.block(w, h, d, { c, b, x, y, z, taper, ...o })
    : P.at({ p: [x, y, z] }, () =>
        P.loft(
          rect(w, d, c),
          [
            [0, 0],
            [taper, h],
          ],
          { capGlow: [o.glow, o.glow] },
        ),
      );
/** An elevation cut from a slab, concave or not: bevelled in front, plain behind. */
function cut(P, two, z0, z1, { b = 0.12, glow, back = true, side } = {}) {
  if (fine(P, b)) b = 0;
  const O = ccw(two),
    I = b ? inset2(O, b) : O,
    n = O.length,
    R = O.slice().reverse(),
    block = P.st.block;
  P.cap(
    I.map(([x, y]) => [x, y, z1]),
    I,
    { block },
  );
  if (back)
    P.cap(
      R.map(([x, y]) => [x, y, z0]),
      R.map(([x, y]) => [-x, y]),
      { block, glow },
    );
  for (let i = 0; i < n; i++) {
    const k = (i + 1) % n,
      a = O[i],
      c = O[k];
    if (b)
      P.face(
        [
          [a[0], a[1], z1 - b],
          [c[0], c[1], z1 - b],
          [...I[k], z1],
          [...I[i], z1],
        ],
        { edge: 1, block: 0 },
      );
    P.face(
      [
        [...a, z0],
        [...c, z0],
        [...c, z1 - b],
        [...a, z1 - b],
      ],
      { glow: side ?? glow },
    );
  }
}
/** A long stone through loops of equal length, counter-clockwise seen from the last; both ends bevelled. side[i]: { panel, edge, .. } */
function skin(P, R, { b = 0.25, side = {}, glow = 0, caps = {} } = {}) {
  if (fine(P, b)) b = 0;
  const [g0, g1] = [].concat(glow, glow),
    n = R[0].length,
    q = R.length - 1,
    to = (a, c) => a.map((p, i) => add(p, norm(sub(c[i], p)), b));
  const fit = (L) => {
    let d = b,
      I;
    do {
      I = inset(L, d);
      d *= 0.6;
    } while (d > 1e-3 && I.some((p, i) => vec.dot(sub(I[(i + 1) % n], p), sub(L[(i + 1) % n], L[i])) <= 0));
    return I;
  }; // never more than the end can bear
  const rows = [to(R[0], R[1]), ...R.slice(1, -1), to(R[q], R[q - 1])],
    ends = b ? [fit(R[0]), fit(R[q])] : [R[0], R[q]];
  for (let j = 0; j < q; j++)
    for (let i = 0; i < n; i++) {
      const k = (i + 1) % n,
        L = [rows[j][i], rows[j][k], rows[j + 1][k], rows[j + 1][i]],
        s = side[i] || {};
      if (s.none) continue;
      if (s.panel) P.panel(L, s.panel, s);
      else P.face(L, s);
    }
  if (b)
    for (let i = 0; i < n; i++) {
      const k = (i + 1) % n;
      P.face([ends[0][i], ends[0][k], rows[0][k], rows[0][i]], { edge: 1, block: 0, glow: g0 });
      P.face([rows[q][i], rows[q][k], ends[1][k], ends[1][i]], { edge: 1, block: 0, glow: g1 });
    }
  const shut = (L, panel, glow) => (panel ? P.panel(L, panel, { glow }) : P.face(L, { block: 0, glow }));
  shut(ends[0].slice().reverse(), caps[0], g0);
  shut(ends[1], caps[1], g1);
}
/** Voussoirs of an arch, bevelled in front. miss(i): leave one out. */
function arch(P, { r, R, y, z0, z1, n, key = 'crystal', b = 0.1, dr = 0.16, miss = () => false, panel }) {
  const k = (n - 1) / 2,
    st = PI / n;
  for (let i = 0; i < n; i++) {
    if (miss(i) || (i === k && key === 'none')) continue;
    const isKey = i === k,
      a0 = (i + 0.06) * st,
      a1 = (i + 0.94) * st,
      am = (a0 + a1) / 2,
      u = isKey ? 0.2 : 0,
      at = (q, a, z) => [cos(a) * q, y + sin(a) * q, z],
      F = (z) => [at(r - u, a1, z), at(r - u, a0, z), at(R + u, a0, z), at(R + u, a1, z)];
    P.stone({ drift: [cos(am) * dr, sin(am) * dr * 1.6, 0] }, () => {
      const f = () => slab(P, F(z1 + u), F(z0 - u), { b, glow: [0, 0.55, 0, 0.55], panel });
      if (isKey && key === 'crystal') P.use('crystal', { color: 'stand', strength: 0.2 }, f);
      else f();
    });
  }
}
/** Small prisms with only the faces that show: triglyphs, dentils, brackets. */
const tooth = (P, x, w, y0, y1, z0, z1, foot = z1) => {
  const a = x - w / 2,
    c = x + w / 2;
  P.face(
    [
      [a, y0, foot],
      [c, y0, foot],
      [c, y1, z1],
      [a, y1, z1],
    ],
    {},
  );
  P.face(
    [
      [a, y0, z0],
      [c, y0, z0],
      [c, y0, foot],
      [a, y0, foot],
    ],
    {},
  );
  P.face(
    [
      [a, y0, z0],
      [a, y0, foot],
      [a, y1, z1],
      [a, y1, z0],
    ],
    {},
  );
  P.face(
    [
      [c, y0, foot],
      [c, y0, z0],
      [c, y1, z0],
      [c, y1, z1],
    ],
    {},
  );
};

/** Triglyphs in the frieze and dentils under the cornice, over a length L; z = 0 is the line of the entablature. */
const frieze = (P, L, y, D) => {
  const hi = P.detail > 0,
    n = max(1, Math.round(L / (1.2 * D))),
    m = Math.round(L / (0.3 * D));
  P.stone({ drift: [0, 0.24 * D, 0] }, () => {
    for (let j = 0; j < n; j++)
      for (const q of hi ? [-0.16, 0, 0.16] : [0])
        tooth(P, ((j + 0.5 - n / 2) * L) / n + q * D, (hi ? 0.115 : 0.45) * D, y + 0.8 * D, y + 1.3 * D, 0.34 * D, 0.52 * D);
  });
  if (hi)
    P.stone({ drift: [0, 0.28 * D, 0] }, () => {
      for (let j = 0; j < m; j++) tooth(P, ((j + 0.5 - m / 2) * L) / m, 0.15 * D, y + 1.43 * D, y + 1.62 * D, 0.5 * D, 0.76 * D);
    });
};

// ------------------------------------------------------------------ the customs hall
// a Seated column with fewer cuts than the common one, D = 1
const column = (P) => {
  const H = ORDERS.seated.h,
    hi = P.detail > 0,
    y0 = 0.65,
    y1 = H - 0.52;
  if (!hi) {
    // the same column in a quarter of the faces
    P.loft(
      rect(1.42, 1.42, 0.26),
      [
        [0, 0],
        [0, 0.17],
      ],
      { cap: [false, true] },
    );
    P.stone({ drift: [0, 0.03, 0] }, () =>
      P.loft(
        oct(0.6),
        [
          [0, 0.21],
          [0.06, 0.47, 0, 0.8],
        ],
        { cap: [false, true], capGlow: [0, 1] },
      ),
    );
    P.use('glow', { color: 'stand', strength: 1 }, () =>
      P.loft(
        oct(0.33),
        [
          [0, 0.47],
          [0, y0 + 0.01],
        ],
        { cap: [false, false] },
      ),
    );
    return P.stone({ drift: [0, 0.17, 0] }, () => {
      P.loft(
        oct(0.47),
        [
          [0.945, y0, 0, 1],
          [0.99, 1.05, 0, 0],
          [0.835, y1, 0, 0],
        ],
        { scale: true, cap: [false, false] },
      );
      P.loft(
        oct(0.4),
        [
          [0, y1 - 0.02],
          [-0.2, y1 + 0.3, 1],
        ],
        { cap: [false, false] },
      );
      P.loft(
        rect(1.32, 1.32, 0.24),
        [
          [0, y1 + 0.31],
          [0, H],
        ],
        { cap: [true, false] },
      );
    });
  }
  P.loft(
    rect(1.44, 1.44, 0.26),
    [
      [0, 0],
      [0, 0.145],
      [0.025, 0.17, 1],
    ],
    { cap: [false, true] },
  );
  P.stone({ drift: [0, 0.03, 0] }, () =>
    P.loft(
      oct(0.62),
      [
        [0.03, 0.205, 0, 0.5],
        [0, 0.235, 1],
        [0, 0.29],
        [0.09, 0.335, 1],
        [0.035, 0.42, 1],
        [0.09, 0.475, 1, 0.8],
      ],
      { cap: [false, true], capGlow: [0, 1] },
    ),
  );
  P.use('glow', { color: 'stand', strength: 1 }, () =>
    P.loft(
      oct(0.33),
      [
        [0, 0.47],
        [0, y0 + 0.01],
      ],
      { cap: [false, false] },
    ),
  );
  P.stone({ drift: [0, 0.17, 0] }, () => {
    P.loft(
      fluted(0.5, 0.1, 0.5),
      [
        [0.98, y0, 0, 1],
        [0.99, lerp(y0, y1, 0.3), 0, 0],
        [0.835, y1, 0, 0],
      ],
      { scale: true, cap: [false, false] },
    );
    P.loft(
      oct(0.42),
      [
        [0, y1 - 0.02],
        [-0.03, y1 + 0.05, 1],
        [-0.2, y1 + 0.27, 1],
        [-0.2, y1 + 0.3],
      ],
      { cap: [false, false] },
    );
    P.loft(
      rect(1.34, 1.34, 0.24),
      [
        [0.03, y1 + 0.31],
        [0, y1 + 0.34, 1],
        [0, H - 0.03],
        [0.03, H, 1],
      ],
      { cap: [true, false] },
    );
  });
};
// one pier of the arcade with the wall it carries, facing +z; the axis of the hall is z = 0. e: -1 / +1 = last of a row on that side
const pier = (e) => (P) => {
  const g = 0.07,
    RE = RO + 0.13,
    m = P.detail > 0 ? 6 : 3;
  const side = (s) => {
    // half the outline of the wall over the pier: a straight end, or a quarter of the arch
    if (e === s)
      return [
        [s * 1.55, SP + 0.1],
        [s * 1.55, YA - 0.12],
      ];
    const p = [];
    for (let i = 0; i <= m; i++) {
      const a = lerp(PI, PI / 2, i / m);
      p.push([s * min(B / 2 - g, B / 2 + RE * cos(a)), SP + RE * sin(a) + (i ? 0 : 0.1)]);
    }
    p.push([s * (B / 2 - g), YA - 0.12]);
    return p;
  };
  box(P, -1.75, 1.75, Y, Y + 1.1, 2.5, 5.55);
  P.stone({ drift: [0, 0.14, 0] }, () => P.style({ block: 22 }, () => box(P, -1.55, 1.55, Y + 1.25, SP - 0.78, 2.7, 5.35)));
  P.stone({ drift: [0, 0.28, 0] }, () => box(P, -1.8, 1.8, SP - 0.62, SP - 0.06, 2.5, 5.6, { b: 0.16 }));
  P.stone({ drift: [0, 0.42, 0] }, () =>
    P.style({ block: 18 }, () => cut(P, [...side(1), ...side(-1).reverse()], 2.95, 5.35, { b: 0.1, side: 0.3 })),
  );
  P.stone({ drift: [0, 0.8, 0] }, () =>
    box(P, -1.2, 1.2, YC + 0.22, YC + 2.1, 5.7, 7.9, { panel: P.detail > 0 ? [{ m: 0.3, c: 0.4, d: 0.14 }] : null }),
  );
  P.stone({ drift: [0, 1.0, 0.3] }, () => P.at({ p: [0, YC + 2.3, 6.8], ry: -PI / 2 }, () => fin(P, 3.6, 1.7, 0.5)));
};
/** A small canted fin, thin in z, leaning toward +x. */
const fin = (P, h, w, t, lean = 0.16) =>
  P.extrude(
    [
      [-w * 0.36, 0],
      [w * 0.36, 0],
      [w * 0.5 + h * lean, h * 0.62],
      [w * 0.22 + h * lean * 1.5, h],
      [w * 0.02 + h * lean * 1.4, h * 0.94],
      [-w * 0.36 + h * lean * 0.5, h * 0.5],
    ],
    { depth: t, b: P.detail ? t * 0.2 : 0 },
  );
// one bay between two piers: arch, floor, steps, the three courses over it, parapet
const bay = (P) => {
  const hi = P.detail > 0,
    h = B / 2;
  arch(P, { r: RI, R: RO, y: SP, z0: 2.75, z1: 5.55, n: hi ? 9 : 5 });
  P.entablature(
    [
      [-h, 7],
      [h, 7],
    ],
    D,
    { y: YA, closed: false, triglyphs: false, dentils: false, rise: ORDERS.seated.rise },
  );
  P.at({ p: [0, 0, 7] }, () => frieze(P, B, YA, D));
  P.stone({ drift: [0, 0.6, 0] }, () => box(P, -h + 0.1, h - 0.1, YA + 0.1, YC - 0.1, 3, 5.3, { face: { glow: 0.5 }, b: 0.1 }));
  P.stone({ drift: [0, 0.8, 0] }, () => box(P, -h + 1.35, h - 1.35, YC + 0.22, YC + 1.1, 6, 7.6, { b: 0.1 }));
  P.style({ fret: 1.2, glow: 0.035 }, () => plate(P, -h + 0.06, h - 0.06, 0.05, 5.5, 0.72, Y, { b: 0.07 }));
  plate(P, -h + 0.06, h - 0.06, 5.62, 9.1, 0.72, Y, { b: 0.08 });
  plate(P, -h + 0.06, h - 0.06, 8.6, 9.8, 0.34, 0.66, { b: 0.08 });
  plate(P, -h + 0.06, h - 0.06, 9.2, 10.6, 0.02, 0.27, { b: 0.08 });
};
// the crystal mansard: ribs of stone in two halves that do not meet, and a bay of faceted crystal between them
const MANSARD = [
  [5.5, YC + 0.1],
  [3.1, YC + 4.1],
  [0.25, YC + 5.5],
];
const rib = (P) => {
  for (const s of [0, PI])
    P.at({ ry: PI / 2 + s }, () =>
      P.stone({ drift: [0.3, 0.9, 0] }, () =>
        P.extrude(
          [
            [4.6, YC - 0.1],
            [6.1, YC - 0.1],
            [6.1, YC + 0.5],
            [3.5, YC + 4.75],
            [0.35, YC + 6.3],
            [0.35, YC + 5.2],
            [2.7, YC + 4],
          ],
          { depth: 1, b: P.detail ? 0.14 : 0 },
        ),
      ),
    );
};
const mansard = (P) =>
  P.use('crystal', { color: 'smoke', strength: 0.3 }, () => {
    for (const s of [0, PI])
      P.at({ ry: s }, () =>
        P.stone({ drift: [0, 0.9, 0.3] }, () => {
          const n = P.detail > 0 ? 3 : 1,
            w = (B - 1.3) / n;
          for (let j = 0; j < n; j++)
            for (let k = 0; k < 2; k++) {
              const x0 = -B / 2 + 0.65 + j * w,
                x1 = x0 + w,
                [a, c] = [MANSARD[k], MANSARD[k + 1]],
                L = [
                  [x0, a[1], a[0]],
                  [x1, a[1], a[0]],
                  [x1, c[1], c[0]],
                  [x0, c[1], c[0]],
                ];
              const t = add(mix3(mix3(L[0], L[1], 0.5), mix3(L[3], L[2], 0.5), j % 2 ? 0.62 : 0.4), normal(L), 0.42);
              for (let i = 0; i < 4; i++) P.tri(L[i], L[(i + 1) % 4], t);
            }
          for (let k = 0; k < 2; k++) {
            const [a, c] = [MANSARD[k], MANSARD[k + 1]],
              x = B / 2 - 0.65;
            P.quad([x, a[1], a[0]], [-x, a[1], a[0]], [-x, c[1], c[0]], [x, c[1], c[0]]);
          }
        }),
      );
  });
// customs: a table that floats over its plinth, and the scale that floats over the table
const table = (P) => {
  P.block(3.2, 0.32, 1, { y: Y + 0.03, c: 0.2, b: 0.05 });
  P.use('glow', { strength: 0.6 }, () =>
    P.loft(
      rect(2.2, 0.3),
      [
        [0, Y + 0.3],
        [0, Y + 0.62],
      ],
      { cap: [false, false] },
    ),
  );
  const top = (y, x, z) => [
    [-x, y, z],
    [x, y, z],
    [x, y, -z],
    [-x, y, -z],
  ];
  P.stone({ drift: [0, 0.2, 0] }, () =>
    P.hexa(top(Y + 0.62, 1.7, 0.5), top(Y + 0.98, 1.9, 0.66), { b: 0.05, panel: { top: [{ m: 0.14, d: 0.03, fret: 0.4, lit: 0.12 }] } }),
  );
  P.use('holo', { color: 'watch', strength: 0.26 }, () =>
    P.loft(
      oct(0.42),
      [
        [0.4, Y + 1.35],
        [0, Y + 1.75, 1],
        [0.4, Y + 2.15],
      ],
      { cap: [false, false] },
    ),
  );
};
/** A row of n bays along x, both sides, columns and roof. */
function range(A, n) {
  if (A.detail > 0) for (let i = 1; i < n; i++) A.place('portus.table', table, { p: [(i - n / 2) * B, 0, 0] });
  for (const ry of [0, PI])
    A.at({ ry }, () => {
      for (let i = 0; i <= n; i++) {
        const e = i === 0 ? -1 : i === n ? 1 : 0,
          x = (i - n / 2) * B;
        A.place('portus.pier' + e, pier(e), { p: [x, 0, 0] });
        A.place('portus.column', column, { p: [x, Y, 7], s: D });
        if (i < n) A.place('portus.bay', bay, { p: [x + B / 2, 0, 0] });
      }
    });
  for (let i = 0; i <= n; i++) {
    const x = (i - n / 2) * B;
    A.place('portus.rib', rib, { p: [x, 0, 0] });
    if (i < n) A.place('portus.mansard', mansard, { p: [x + B / 2, 0, 0] });
  }
}
// a pavilion where range and wing meet: four arches, an attic, a steep crystal roof
const pavilion = (P) => {
  const hi = P.detail > 0,
    r = 3.8,
    R = 4.9;
  plate(P, -8.9, 8.9, -8.9, 8.9, 0.72, Y, { b: 0.1 });
  plate(P, -9.6, 9.6, -9.6, 9.6, 0.34, 0.66);
  plate(P, -10.3, 10.3, -10.3, 10.3, 0.02, 0.27);
  P.around(4, () => {
    for (const s of [-1, 1]) {
      // pilasters: slabs that hover off the pier
      P.stone({ drift: [0, 0.1, 0.35] }, () => box(P, s * 5.6 - 1.45, s * 5.6 + 1.45, Y + 0.1, Y + 1.3, 7.75, 9.3));
      P.stone({ drift: [0, 0.2, 0.45] }, () =>
        box(P, s * 5.6 - 1.15, s * 5.6 + 1.15, Y + 1.5, YA - 1.35, 7.9, 8.95, {
          panel: hi
            ? [
                { m: 0.35, c: 0.5, d: 0.2 },
                { m: 0.25, d: -0.08, fret: 0.8, lit: 0.12 },
              ]
            : null,
          glow: 0.4,
        }),
      );
      P.stone({ drift: [0, 0.3, 0.35] }, () => box(P, s * 5.6 - 1.45, s * 5.6 + 1.45, YA - 1.15, YA - 0.1, 7.8, 9.25));
    }
    arch(P, { r, R, y: SP, z0: 4.5, z1: 7.4, n: hi ? 9 : 5, dr: 0.2 });
    const q = R + 0.13,
      m = hi ? 8 : 4,
      o = [
        [4.9, YA - 0.12],
        [-4.9, YA - 0.12],
      ];
    for (let i = 0; i <= m; i++) {
      const a = lerp(PI - 0.12, 0.12, i / m);
      o.push([clamp(q * cos(a), -4.9, 4.9), SP + q * sin(a)]);
    }
    P.stone({ drift: [0, 0.42, 0] }, () => P.style({ block: 18 }, () => cut(P, o, 4.7, 7.2, { side: 0.3 })));
    P.at({ p: [5.6, 0, 5.6] }, () => {
      // the corner pier: socle, shaft, impost, and the wall over it
      blk(P, 3.8, 1.1, 3.8, { y: Y, c: 0.4, b: 0.1 });
      P.stone({ drift: [0, 0.14, 0] }, () => P.style({ block: 22 }, () => blk(P, 3.5, SP - 0.78 - Y - 1.25, 3.5, { y: Y + 1.25, c: 0.4, b: 0.1 })));
      P.stone({ drift: [0, 0.28, 0] }, () => blk(P, 3.9, 0.56, 3.9, { y: SP - 0.62, c: 0.4, b: 0.14 }));
      P.stone({ drift: [0, 0.42, 0] }, () =>
        P.style({ block: 18 }, () => blk(P, 2.3, YA - 0.12 - SP, 2.3, { y: SP, x: 0.6, z: 0.6, c: 0.3, b: 0.08 })),
      );
    });
    // attic slab and roof
    P.stone({ drift: [0, 0.9, 0.5] }, () => {
      const F = (z) =>
        [
          [-5, 0.7],
          [5, 0.7],
          [5.6, 1.3],
          [5.6, 4],
          [5, 4.6],
          [-5, 4.6],
          [-5.6, 4],
          [-5.6, 1.3],
        ].map(([x, y]) => [x, YC + y, z - y * 0.05]);
      slab(P, F(8.1), F(7.2), {
        panel: [
          { m: 0.5, c: 0, d: 0.22 },
          { m: 0.4, d: -0.1, fret: 1.1, lit: 0.12 },
        ],
        glow: 0.4,
      });
    });
    P.stone({ drift: [0, 1.5, 0.4] }, () =>
      P.use('crystal', { color: 'smoke', strength: 0.32 }, () => {
        const T = (x, k) => [x * lerp(5.6, 2.1, k), lerp(YC + 5.7, YC + 13, k), lerp(6.3, 2.8, k)];
        for (const i of [0, 0.5])
          for (const x of [-1, 0]) {
            const L = [T(x, i), T(x + 1, i), T(x + 1, i + 0.5), T(x, i + 0.5)],
              t = add(
                L.reduce((a, p) => add(a, p, 0.25), [0, 0, 0]),
                normal(L),
                0.5,
              );
            for (let k = 0; k < 4; k++) P.tri(L[k], L[(k + 1) % 4], t);
          }
      }),
    );
    P.at({ ry: PI / 4 }, () =>
      P.stone({ drift: [0, 1.4, 0.5] }, () =>
        P.hexa(
          [
            [-0.6, YC + 5.4, 9.6],
            [0.6, YC + 5.4, 9.6],
            [0.6, YC + 5.4, 7.9],
            [-0.6, YC + 5.4, 7.9],
          ],
          [
            [-0.45, YC + 13.4, 4.2],
            [0.45, YC + 13.4, 4.2],
            [0.45, YC + 13.4, 2.9],
            [-0.45, YC + 13.4, 2.9],
          ],
          { b: 0.14 },
        ),
      ),
    );
    P.at({ ry: PI / 4 }, () => P.stone({ drift: [0, 2, 0.6] }, () => P.at({ p: [0, YC + 15.1, 3.4], ry: -PI / 2 }, () => fin(P, 4.6, 1.8, 0.6))));
  });
  P.entablature(rect(16.8, 16.8), D, { y: YA, triglyphs: false, dentils: false, rise: ORDERS.seated.rise });
  P.around(4, () => P.at({ p: [0, 0, 8.4] }, () => frieze(P, 16.6, YA, D)));
  P.stone({ drift: [0, 0.8, 0] }, () =>
    P.loft(rect(14, 14, 1.4), [
      [0, YC + 0.2],
      [0, YC + 4.9],
    ]),
  );
  P.stone({ drift: [0, 1.0, 0] }, () => blk(P, 16.4, 0.7, 16.4, { y: YC + 5, c: 1.4, b: 0.2 }));
  P.stone({ drift: [0, 1.8, 0] }, () => blk(P, 6.6, 1.1, 6.6, { y: YC + 13.7, c: 1.2, b: 0.2, panelTop: [{ m: 0.7, c: 0.6, d: 0.2, line: 0.6 }] }));
  P.stone({ drift: [0, 2.6, 0] }, () => P.crystal({ h: 5.2, r: 1.05, y: YC + 15.2, color: 'stand', strength: 0.8, skew: 0.05 }));
};
// the seaward end of a wing: a screen that hovers off the raw end of the hall, an arch without a key, a pediment without a middle
const end = (P) => {
  const hi = P.detail > 0,
    r = 3.3,
    R = 4.4,
    q = R + 0.13,
    m = hi ? 10 : 5;
  plate(P, -8.9, 8.9, 1.7, 4.8, 0.72, Y, { b: 0.08 });
  plate(P, -9.6, 9.6, 1.7, 5.8, 0.34, 0.66, { b: 0.08 });
  plate(P, -10.3, 10.3, 1.7, 6.8, 0.02, 0.27, { b: 0.08 });
  for (const s of [-1, 1]) {
    P.stone({ drift: [0, 0.05, 0.3] }, () => box(P, s * 5.95 - 2.6, s * 5.95 + 2.6, Y + 0.05, Y + 1.2, 1.85, 4.1));
    P.stone({ drift: [0, 0.14, 0.4] }, () =>
      box(P, s * 5.95 - 2.35, s * 5.95 + 2.35, Y + 1.35, SP - 0.78, 2, 3.8, {
        glow: 0.3,
        panel: hi
          ? [
              { m: 0.5, c: 0.7, d: 0.26 },
              { m: 0.4, d: -0.1, fret: 1.1, lit: 0.1 },
            ]
          : null,
      }),
    );
    P.stone({ drift: [0, 0.28, 0.35] }, () => box(P, s * 5.95 - 2.65, s * 5.95 + 2.65, SP - 0.62, SP - 0.06, 1.85, 4.05, { b: 0.16 }));
  }
  arch(P, { r, R, y: SP, z0: 1.95, z1: 3.9, n: hi ? 9 : 5, key: 'none', dr: 0.2 });
  const o = [
    [8.2, SP + 0.1],
    [8.2, YA - 0.12],
    [-8.2, YA - 0.12],
    [-8.2, SP + 0.1],
  ];
  for (let i = 0; i <= m; i++) {
    const a = lerp(PI - 0.02, 0.02, i / m);
    o.push([q * cos(a), SP + q * sin(a)]);
  }
  P.stone({ drift: [0, 0.42, 0.3] }, () => P.style({ block: 18 }, () => cut(P, o, 2, 3.7, { side: 0.3 })));
  P.entablature(
    [
      [-7.5, 1.7],
      [-7.5, 3.4],
      [7.5, 3.4],
      [7.5, 1.7],
    ],
    D,
    { y: YA, closed: false, triglyphs: false, dentils: false, rise: ORDERS.seated.rise },
  );
  P.at({ p: [0, 0, 3.4] }, () => frieze(P, 15.2, YA, D));
  P.mirror(() => {
    P.stone({ drift: [0.3, 0.9, 0.2] }, () =>
      P.at({ p: [0, YC + 0.3, 2.9] }, () =>
        P.extrude(
          [
            [0.35, 0],
            [7.6, 0],
            [7.6, 0.4],
            [0.35, 3.9],
          ],
          {
            depth: 1.9,
            b: hi ? 0.12 : 0,
            panel: hi
              ? [
                  { m: 0.45, d: 0.22 },
                  { m: 0.3, d: -0.08, fret: 0.9, lit: 0.12 },
                ]
              : null,
          },
        ),
      ),
    );
    P.stone({ drift: [0.4, 1.3, 0.2] }, () =>
      P.at({ p: [0, YC + 0.3, 2.9] }, () =>
        P.extrude(
          [
            [0.35, 4.25],
            [8.7, 0.12],
            [9.2, 0.3],
            [9, 0.85],
            [0.35, 5.1],
          ],
          { depth: 3.2, b: hi ? 0.14 : 0 },
        ),
      ),
    );
    P.stone({ drift: [0.4, 1.4, 0.2] }, () => P.at({ p: [8.5, YC + 1.3, 2.9] }, () => fin(P, 4, 1.9, 0.7)));
  });
};
function hall(A) {
  for (const s of [-1, 1]) {
    A.at({ p: [s * (XG + (NB * B) / 2), 0, ZH] }, () => range(A, NB));
    A.place('portus.pavilion', pavilion, { p: [s * XP, 0, ZH] });
    A.at({ p: [s * XP, 0, 29.7], ry: PI / 2 }, () => range(A, 2));
    A.place('portus.end', end, { p: [s * XP, 0, 20.2], ry: PI });
  }
}

// ------------------------------------------------------------------ the gateway: two halves that never meet
function gateway(A) {
  const G = 2.4,
    x0 = 6.8,
    x1 = 15.6,
    sp = 11.6,
    R = 9,
    yB = 4.3,
    yE = yB + ORDERS.seated.h * G,
    yT = yE + ENTABLATURE.h * G,
    hi = A.detail > 0;
  const relief = [
    { m: 0.6, c: 0.8, d: 0.35 },
    { m: 0.4, d: -0.12, fret: 1.3, lit: 0.12 },
  ];
  A.at({ p: [0, 0, ZH] }, () => {
    for (const sx of [-1, 1])
      for (const sz of [-1, 1]) for (const x of [8.9, 13.5]) A.place('portus.column', column, { p: [sx * x, yB, sz * 9.3], s: G });
    A.mirror(() => {
      A.at({ p: [(x0 + x1) / 2, 0, 0] }, () => {
        A.block(9.6, 0.9, 23.6, { y: 0.2, c: 1.2, b: 0.15 });
        A.stone({ drift: [0, 0.15, 0] }, () =>
          A.hexa(
            [
              [-4.6, 1.3, 11.4],
              [4.6, 1.3, 11.4],
              [4.6, 1.3, -11.4],
              [-4.6, 1.3, -11.4],
            ],
            [
              [-4.6, 4.1, 11.4],
              [4.6, 4.1, 11.4],
              [4.6, 4.1, -11.4],
              [-4.6, 4.1, -11.4],
            ],
            {
              b: 0.2,
              panel: {
                sides: [
                  { m: 0.5, c: 0.6, d: 0.2 },
                  { m: 0.35, d: -0.08 },
                ],
              },
            },
          ),
        );
        A.stone({ drift: [0, 0.35, 0] }, () => A.style({ block: 26 }, () => A.block(8.2, sp - 0.9 - 4.4, 14.8, { y: 4.4, c: 0.7, b: 0.16 })));
        A.stone({ drift: [0, 0.55, 0] }, () => A.block(9, 0.7, 15.6, { y: sp - 0.75, c: 0.7, b: 0.18 }));
      });
      // the wall over the arch, the core behind the frieze, attic, half a tympanum
      const o = [
        [x1 - 0.3, sp + 0.1],
        [x1 - 0.3, yE - 0.15],
        [1.35, yE - 0.15],
      ];
      {
        const q = R + 0.16,
          a0 = Math.acos(1.35 / q),
          m = hi ? 9 : 5;
        for (let i = 0; i <= m; i++) {
          const a = lerp(a0, 0.02, i / m);
          o.push([q * cos(a), sp + q * sin(a)]);
        }
      }
      A.stone({ drift: [0.2, 0.8, 0] }, () => A.style({ block: 20 }, () => A.extrude(o, { depth: 14.6, b: 0.1 })));
      A.stone({ drift: [0.5, 1.5, 0] }, () => A.block(12.6, yT - yE - 0.3, 16.2, { x: 7.75, y: yE + 0.1, c: 0.4, b: 0.1 }));
      const line = [
        [1.35, 9.3],
        [14.5, 9.3],
        [14.5, -9.3],
        [1.35, -9.3],
      ];
      A.entablature(line, G, { y: yE, closed: false, triglyphs: false, dentils: false, rise: ORDERS.seated.rise });
      A.run(line, null, { closed: false, each: (i, L) => frieze(A, L, yE, G) });
      const lid = (y, x, z) => [
        [1.35, y, z],
        [x, y, z],
        [x, y, -z],
        [1.35, y, -z],
      ];
      A.stone({ drift: [0.8, 2, 0] }, () =>
        A.hexa(lid(yT + 0.35, 15, 8.6), lid(yT + 4.6, 14.7, 8.2), { b: 0.2, panel: { front: relief, back: relief, right: relief.slice(0, 1) } }),
      );
      A.stone({ drift: [1, 2.6, 0] }, () =>
        A.at({ p: [0, yT + 4.95, 0] }, () =>
          A.extrude(
            [
              [1.5, 0],
              [13.4, 0],
              [13.4, 0.45],
              [1.5, 5.35],
            ],
            { depth: 15, b: 0.18, panel: relief },
          ),
        ),
      );
    });
    for (const z of [-5.1, 0, 5.1]) arch(A, { r: x0, R, y: sp, z0: z - 2.25, z1: z + 2.25, n: 13, key: 'none', b: 0.14, dr: 0.3 });
    for (const ry of [0, PI])
      A.at({ ry }, () =>
        A.at({ p: [0, 0, 7.8] }, () =>
          A.pediment({ w: 30.5, D: 2, y: yT + 4.9, split: 0.15, depth: 7.6, pane: false, diamond: false, blades: false }),
        ),
      );
    A.mirror(() => A.at({ p: [14.6, yT + 5.6, 0] }, () => A.blade({ h: 11, w: 3.4, t: 1.7, cuts: [0, 0.42, 1], lean: 0.09 })));
    A.stone({ drift: [0, 5, 0] }, () => A.diamond({ h: 8.4, w: 3.2, d: 3.2, y: yT + 9.4, color: 'stand', strength: 0.9 }));
  });
}

// ------------------------------------------------------------------ the court: a paved way in two leaves, a hexagonal basin in two halves
// the way: [centre, length, width of a leaf]; it stops where the ring street crosses
const VIA = [
  [78.9, 9.3, 8.4],
  [69.4, 9.3, 8.4],
  [59.4, 9.8, 5.6],
  [49.4, 9.8, 5.6],
  [40.6, 7.4, 5.6],
  [32, 9.3, 8.4],
  [22.5, 9.3, 8.4],
  [13.4, 8.5, 8.4],
  ...[-13.6, -23.1, -32.6, -42.1, -51.6, -61.1, -70.6].map((z) => [z, 9.3, 8.4]),
  [-79.6, 8.3, 7],
];
// twice the terrace raises a stone under the line; there the way swells round a lens, and on it one stands exactly in line
const lens = (P) => {
  const hi = P.detail > 0,
    half = [
      [0.45, -2.6],
      [1.08, -2.6],
      [2.6, -1.08],
      [2.6, 1.08],
      [1.08, 2.6],
      [0.45, 2.6],
    ];
  P.mirror(() =>
    P.stone({ drift: [0.35, 0.3, 0] }, () =>
      P.loft(
        half,
        hi
          ? [
              [0.12, 0.28, 0, 0.8],
              [0, 0.4, 1],
              [0, 0.56],
              [0.09, 0.65, 1],
            ]
          : [
              [0, 0.28],
              [0, 0.65],
            ],
        {
          capGlow: [0, 0.1],
          capPanel: hi
            ? [
                { m: 0.2, c: 0, d: 0.05, line: 0.6 },
                { m: 0.14, d: -0.04, fret: 0.55, lit: 0.08 },
              ]
            : null,
        },
      ),
    ),
  );
  P.stone({ drift: [0, 0.8, 0] }, () => P.diamond({ h: 0.5, w: 0.82, d: 4.4, y: 0.62, color: 'stand', strength: 0.9 }));
};
function court(A) {
  const hi = A.detail > 0;
  const leaf = { b: 0.06, panel: hi ? [{ m: 0.55, d: 0.07, fret: 1.9, lit: 0.05 }] : null, face: hi ? undefined : { fret: 1.9, glow: 0.05 } };
  for (const s of [-1, 1])
    for (const [z, L, w] of VIA)
      A.stone({ drift: [s * 0.25, 0.015, 0] }, () =>
        A.at({ p: [s * (0.45 + w / 2), 0, z] }, () => plate(A, -w / 2, w / 2, -L / 2, L / 2, 0.03, 0.3, leaf)),
      );
  A.use('glow', { strength: 0.4 }, () => {
    for (const [a, b] of [
      [83, 9.5],
      [-9.5, -83],
    ])
      A.quad([-0.09, 0.22, a], [0.09, 0.22, a], [0.09, 0.22, b], [-0.09, 0.22, b]);
  });
  for (const z of [26.5, -60.8]) A.place('portus.lens', lens, { p: [0, 0, z] });
  // Trajan's harbour was a hexagon; here it is a pool where the skiffs settle, and the axis goes between its halves
  const H = [
    [13.6, -11.6],
    [34, -11.6],
    [51.5, -29.4],
    [34, -47.2],
    [13.6, -47.2],
  ];
  for (const s of [-1, 1]) {
    const poly = H.map(([x, z]) => [s * x, z]);
    A.run(
      poly,
      [
        [-0.6, 0.06],
        [1.3, 0.06],
        [1.3, 0.6],
        [1.15, 0.75],
        [-0.4, 0.75],
        [-0.6, 0.55],
      ],
      { gap: 0.35, len: 7.5, drift: 0.4, lift: 0.2, edges: [0, 0, 1, 0, 1, 0] },
    );
    A.run(
      poly,
      [
        [1.5, 0.05],
        [2.5, 0.05],
        [2.5, 0.3],
        [1.5, 0.36],
      ],
      { gap: 0.3, drift: 0.6, lift: 0.1 },
    );
    A.use('water', { color: '#3FBFAE', strength: 0.5 }, () =>
      A.loft(
        poly,
        [
          [0.2, 0.3],
          [0.2, 0.4],
        ],
        { cap: [false, true] },
      ),
    );
    if (hi)
      for (const [i, a] of [
        [1, 0.4],
        [2, PI / 2],
        [3, PI - 0.4],
      ])
        A.place('portus.bollard', bollard, { p: [poly[i][0] + s * 0.35, 0.7, poly[i][1]], ry: s > 0 ? a - PI / 2 : PI / 2 - a + PI });
  }
  for (const [x, z, ry] of [
    [24, -20.5, 1.45],
    [36.5, -31, 1.7],
    [22, -39, 1.5],
    [-26, -21, -1.62],
    [-34, -34, -1.35],
  ].slice(0, hi ? 5 : 3))
    A.place('portus.skiff', skiff, { p: [x, 1.75, z], ry });
}

// ------------------------------------------------------------------ the Pharos: square, octagon, circle, flame
function pharos(A) {
  const hi = A.detail > 0,
    hw = (y) => 10.2 - (y - 2.4) / 14,
    seg = hi ? 16 : 8;
  A.at({ p: [-78, 0, -40] }, () => {
    for (let i = 0; i < 3; i++)
      A.stone({ drift: [0, 0.1 * i, 0] }, () =>
        A.loft(rect(29 - i * 2.4, 29 - i * 2.4, 4), [
          [0.1, 0.12 + i * 0.75],
          [0, 0.22 + i * 0.75, 1],
          [0, 0.6 + i * 0.75],
          [0.1, 0.7 + i * 0.75, 1],
        ]),
      );
    // the square stage: three tiers of ashlar, each face covered by two leaves with a slit of light between them
    [
      [2.4, 17.6],
      [18.4, 32.6],
      [33.7, 44.5],
    ].forEach(([a, b], t) =>
      A.stone({ drift: [0, 0.8 * t, 0] }, () => {
        const q = (y, d = 0, c = 2.4) => rect(2 * hw(y) - d, 2 * hw(y) - d, c);
        A.style({ block: 26 }, () =>
          A.rings(
            [
              { poly: q(a, 0.4), y: a, glow: 0.6 },
              { poly: q(a), y: a + 0.3, edge: 1 },
              { poly: q(b), y: b - 0.3 },
              { poly: q(b, 0.4), y: b, edge: 1, glow: 0.6 },
            ],
            { capGlow: [0.6, 0.6] },
          ),
        );
        A.use('glow', { strength: 0.6 }, () =>
          A.loft(
            q(b, 5),
            [
              [0, b - 0.1],
              [0, b + 1.2],
            ],
            { cap: [false, false] },
          ),
        );
        A.around(
          4,
          () =>
            A.stone({ drift: [0, 0, 0.7] }, () => {
              // a pilaster on every cut corner
              const r = (y, d) => (2 * hw(y) - 2.4) / sqrt(2) + d,
                L = (y, w, d0, d1) => [
                  [-w, y, r(y, d1)],
                  [w, y, r(y, d1)],
                  [w, y, r(y, d0)],
                  [-w, y, r(y, d0)],
                ],
                o = { b: hi ? 0.14 : 0 };
              const relief = hi
                ? {
                    front: [
                      { m: 0.35, c: 0.4, d: 0.22 },
                      { m: 0.2, d: -0.1 },
                    ],
                  }
                : {};
              A.hexa(L(a + 0.4, 1.5, 0.3, 2), L(a + 1.7, 1.4, 0.3, 1.9), o);
              A.stone({ drift: [0, 0.15, 0] }, () => A.hexa(L(a + 1.95, 1.2, 0.4, 1.5), L(b - 1.75, 1.05, 0.4, 1.4), { ...o, panel: relief }));
              A.stone({ drift: [0, 0.3, 0] }, () => A.hexa(L(b - 1.5, 1.1, 0.35, 1.5), L(b - 0.3, 1.55, 0.35, 2.1), o));
            }),
          { a0: PI / 4 },
        );
        A.around(4, (i) => {
          const door = !t && i === 1,
            y0 = a + (door ? 6.4 : 1.6);
          A.bar([0, y0, hw(y0) + 0.04], [0, b - 1.6, hw(b - 1.6) + 0.04], 0.34, { h: 0.1, strength: 0.7 });
          if (door) {
            // on the court side the slit comes down to the ground and is the door
            A.use('light', { strength: 0.8 }, () =>
              A.face(
                [
                  [-1, a + 0.1, 10.5],
                  [1, a + 0.1, 10.5],
                  [1, a + 4.9, 10.3],
                  [-1, a + 4.9, 10.3],
                ],
                { edge: [0.9, 0.9, 0.3, 0.3] },
              ),
            );
            A.stone({ drift: [0, 0.4, 1.4] }, () => {
              A.hexa(
                [
                  [-1.9, a + 5.3, 12.9],
                  [1.9, a + 5.3, 12.9],
                  [1.9, a + 5.3, 11.4],
                  [-1.9, a + 5.3, 11.4],
                ],
                [
                  [-2.3, a + 6.3, 13.2],
                  [2.3, a + 6.3, 13.2],
                  [2.3, a + 6.3, 11.3],
                  [-2.3, a + 6.3, 11.3],
                ],
                { b: hi ? 0.12 : 0 },
              );
            });
            A.at({ p: [0, 0, 16.9] }, () => A.stairs({ w: 6.4, n: 6, rise: 0.4, run: 0.8 }));
          }
          for (const s of [-1, 1])
            A.stone({ drift: [s * 0.4, 0, 0.9] }, () => {
              const F = (z) => {
                const e = (y, x) => [s * x, y, hw(y) + z],
                  y0 = a + 0.9,
                  y1 = b - 0.9,
                  l = [e(y0, 1.1), e(y0, hw(y0) - 3.8), e(y0 + 1.3, hw(y0) - 2.5), e(y1 - 1.3, hw(y1) - 2.5), e(y1, hw(y1) - 3.8), e(y1, 1.1)];
                return s > 0 ? l : l.reverse();
              };
              slab(A, F(1.6), F(0.6), {
                b: 0.16,
                glow: 0.5,
                panel:
                  hi || t
                    ? [
                        { m: 0.6, d: 0.3 },
                        { m: 0.45, d: -0.1, fret: 0.8, lit: 0.1 },
                      ]
                    : null,
                face: hi || t ? undefined : { fret: 1.2, glow: 0.05 },
              });
            });
        });
      }),
    );
    // cornice and gallery, with a Victory at each corner where the old one had its tritons
    const w = hw(44.5) * 2;
    A.stone({ drift: [0, 2.4, 0] }, () => {
      A.run(
        rect(w, w, 2.4),
        [
          [-3, 45.3],
          [0.5, 45.3],
          [0.5, 46],
          [1.8, 46.4],
          [1.8, 47.2],
          [2.3, 47.7],
          [2.3, 48.1],
          [-3, 48.1],
        ],
        { gap: 0.4, edges: [0, 0, 1, 0, 1, 0, 0, 0] },
      );
      A.loft(
        rect(w - 5, w - 5, 1.2),
        [
          [0, 45.4],
          [0, 48.1],
        ],
        { cap: [true, false] },
      );
      A.loft(
        rect(w + 3.8, w + 3.8, 3.4),
        [
          [0, 48.1],
          [0.1, 48.25, 1],
        ],
        { cap: [false, true], capPanel: [{ m: 0.5, d: 0.07, fret: 1.4, lit: 0.05 }] },
      );
    });
    A.around(4, () => A.stone({ drift: [0, 2.2, 0.3] }, () => A.block(3.2, 1.5, 3.2, { y: 48.3, c: 0.6, b: 0.12, taper: 0.2 })), {
      a0: PI / 4,
      r: w * 0.62,
    });
    if (hi) A.around(4, () => A.victory(8, [0, 50, 0]), { a0: PI / 4, r: w * 0.62 });
    // the octagon: a lantern room of eight arched slabs round a column of light
    const yo = 50.6,
      yr = 72;
    A.stone({ drift: [0, 4, 0] }, () =>
      A.loft(
        oct(6.6),
        [
          [3, yo - 1.4, 0, 1],
          [0.4, yo, 1, 0.5],
          [0, yo + 0.4, 1],
          [0, yo + 1.2],
          [0.4, yo + 1.6, 1],
        ],
        { capGlow: [1, 0] },
      ),
    );
    A.use('glow', { strength: 0.6 }, () => {
      A.loft(
        oct(2.6),
        [
          [0, 47.9],
          [0, yo - 0.9],
        ],
        { cap: [false, false] },
      );
      A.loft(
        oct(1.2),
        [
          [0, yo + 19],
          [0, yr + 0.2],
        ],
        { cap: [false, false] },
      );
    });
    A.use('light', { strength: 0.9 }, () =>
      A.loft(
        oct(2.1),
        [
          [0, yo + 19],
          [0, yr + 0.2],
        ],
        { cap: [false, false] },
      ),
    );
    A.style({ fret: 0.7, glow: 0.05 }, () =>
      A.around(8, () =>
        A.stone({ drift: [0, 4.4, 1] }, () =>
          A.at({ p: [0, yo + 1.9, 5.4], rx: -0.045 }, () =>
            A.extrude(
              [
                [-2.15, 0],
                [2.15, 0],
                [1.92, 13.8],
                [-1.92, 13.8],
              ],
              { depth: 1.1, b: 0.14, holes: [archShape(2.3, 9.6, { y: 1.4, n: hi ? 8 : 4 })], holeGlow: 0.6 },
            ),
          ),
        ),
      ),
    );
    A.use('light', { strength: 0.55 }, () =>
      A.loft(
        oct(3.2),
        [
          [0, yo + 1.7],
          [0.4, yo + 15.6],
        ],
        { cap: [false, false] },
      ),
    );
    A.stone({ drift: [0, 5.4, 0] }, () =>
      A.loft(
        oct(6.3),
        [
          [1.2, yo + 16.1],
          [0.6, yo + 16.7, 1],
          [0.6, yo + 17.3],
          [-0.5, yo + 18, 1],
          [-0.5, yo + 18.6],
          [0, yo + 19, 1],
        ],
        { capGlow: [0.6, 0] },
      ),
    );
    // the circle: eight staves
    A.stone({ drift: [0, 7, 0] }, () => A.revolve(section(1, 4.6, yr, yr + 1, 0.2), { seg, edges: sectionEdges }));
    A.style({ fret: 0.55 }, () =>
      A.around(8, () =>
        A.stone({ drift: [0, 7.6, 0.8] }, () =>
          A.revolve(section(3, 4, yr + 1.3, yr + 6.6, 0.14), { a0: -0.3, a1: 0.3, seg: hi ? 2 : 1, edges: sectionEdges, glow: 0.08 }),
        ),
      ),
    );
    A.use('light', { strength: 0.6 }, () =>
      A.loft(
        oct(2.4),
        [
          [0, yr + 1],
          [0, yr + 7],
        ],
        { cap: [false, false] },
      ),
    );
    A.stone({ drift: [0, 8.4, 0] }, () => {
      A.revolve(section(1.6, 4.8, yr + 7, yr + 7.8, 0.2), { seg, edges: sectionEdges });
      A.revolve(section(1.6, 3.6, yr + 7.8, yr + 8.6, 0.2), { seg, edges: sectionEdges });
    });
    // the flame: a crystal held by four claws; the beam is thin and slow
    A.around(4, () => A.at({ p: [0, yr + 8.8, 2.5], ry: -PI / 2 }, () => A.stone({ drift: [1, 9.4, 0] }, () => fin(A, 8, 2.4, 0.8, 0.12))), {
      a0: PI / 4,
    });
    A.stone({ drift: [0, 10.5, 0] }, () => A.crystal({ h: 9.6, r: 1.8, n: 8, y: yr + 9.2, color: 'watch', strength: 0.95, skew: 0.02 }));
    A.mover('portus.beam', beam, 2, (i, t, m, { w = 0 } = {}) => {
      m.makeRotationY(t * 0.26 + i * PI);
      m.setPosition(0, yr + 14 + 10.5 * (w > 0 ? w + 2.2 * w * w : w), 0);
    }); // it rises with its flame
    A.mark('pharos', [0, yr + 14, 0]);
  });
}
// the beam: [distance, radius, strength], a needle that fades as it goes
const BEAM = [
  [1.6, 0.1, 0.6],
  [22, 0.2, 0.4],
  [50, 0.34, 0.26],
  [85, 0.5, 0.165],
  [125, 0.65, 0.1],
  [170, 0.75, 0.058],
  [220, 0.75, 0.032],
  [275, 0.6, 0.016],
  [335, 0.35, 0.007],
  [400, 0.02],
];
const beam = (P) =>
  P.at({ rx: PI / 2 - 0.07 }, () => {
    for (let i = 0; i < BEAM.length - 1; i++) {
      const [y, r, k] = BEAM[i],
        [y1, r1] = BEAM[i + 1];
      P.use('holo', { color: 'watch', strength: k }, () =>
        P.loft(
          ngon(5, 1),
          [
            [r, y],
            [r1, y1],
          ],
          { scale: true, cap: [false, false] },
        ),
      );
    }
  });

// ------------------------------------------------------------------ the freight quays: they sail over the kerb, five steps above the court
const QX = [13, 66.4],
  QN = 6,
  QW = (QX[1] - QX[0]) / QN;
function quays(A) {
  for (const s of [-1, 1]) for (let i = 0; i < QN; i++) A.place('portus.quay', quay, { p: [s * (QX[0] + (i + 0.5) * QW), 0, 0] });
}
const quay = (P) => {
  const h = QW / 2 - 0.08;
  P.stone({ drift: [0, 0.3, 0] }, () => {
    P.style({ fret: 1.8, glow: 0.07 }, () => plate(P, -h, h, -79.6, -71.2, DECK - 0.55, DECK, { b: 0.1 }));
    plate(P, -h, h, -70.95, -68.6, DECK - 0.55, DECK, { b: 0.1 });
  });
  P.stone({ drift: [0, 0.3, -0.2] }, () => plate(P, -h, h, -88.9, -79.85, DECK - 0.55, DECK, { b: 0.1 }));
  P.stone({ drift: [0, 0.2, -0.6] }, () =>
    P.hexa(
      [
        [-h, -1.7, -90.2],
        [h, -1.7, -90.2],
        [h, -1.1, -91.2],
        [-h, -1.1, -91.2],
      ],
      [
        [-h, DECK + 0.35, -89.15],
        [h, DECK + 0.35, -89.15],
        [h, DECK + 0.35, -91.7],
        [-h, DECK + 0.35, -91.7],
      ],
      { b: P.detail ? 0.14 : 0 },
    ),
  );
  for (let i = 0; i < 5; i++)
    P.stone({ drift: [0, 0.05 * i, 0.1 * (5 - i)] }, () =>
      plate(P, -h, h, -68.5 + (4 - i) * 0.85 - 0.4, -68.5 + (5 - i) * 0.85, 0.06 + i * 0.4, 0.34 + i * 0.4, { b: 0.06 }),
    );
};

// ------------------------------------------------------------------ the moles: cut into segments, farther apart the farther out
const LENGTHS = [26, 23, 21, 18, 12],
  GAPS = [0.5, 0.8, 1.3, 2, 3.1]; // each gap follows its segment, the last one parts the head
/** The hull under a deck: a lit gap, then a stone that narrows downward. plan(k, d) is the outline scaled by k across and inset by d. */
const keel = (A, plan, i) => {
  A.use('glow', { strength: 0.6 }, () =>
    A.loft(
      plan(1, 1.5),
      [
        [0, -1.8],
        [0, -1.2],
      ],
      { cap: [false, false] },
    ),
  );
  A.stone({ drift: [0, -0.5 - 0.2 * i, 0] }, () =>
    A.rings(
      [
        { poly: plan(0.4, 3), y: -6.3 },
        { poly: plan(0.44, 2.8), y: -5.9, edge: 1 },
        { poly: plan(1, 0.9), y: -3.5 },
        { poly: plan(1, 0.9), y: -2.1 },
        { poly: plan(1, 1.1), y: -1.8, edge: 1, glow: 0.9 },
      ],
      { capGlow: [0, 0.9] },
    ),
  );
};
/** A mole running out along -z from the origin, deck at y. */
function mole(A, w, y, n, hi = A.detail > 0) {
  let z = 0;
  const h = w / 2;
  for (let i = 0; i < n; i++) {
    const L = LENGTHS[i],
      out = 2 * (i / 5) ** 1.5,
      c = 0.8;
    A.at({ p: [0, y, -z - L / 2] }, () =>
      A.stone({ drift: [0, 0.06 * i, -out] }, () => {
        A.loft(
          rect(w, L, c),
          [
            [0.45, -1.45, 0, 0.9],
            [0, -1, 1, 0.3],
            [0, -0.12],
            [0.12, 0, 1],
          ],
          { capGlow: [0.9, 0], capPanel: [{ m: 1.75, c: 0.6, d: 0.06, fret: w > 9 ? 2.6 : 1.7, lit: 0.04 }] },
        );
        for (const s of [-1, 1])
          for (const e of hi ? [-1, 1] : [0]) {
            const a = e ? L / 2 - 1.5 : L - 1.8;
            A.at({ p: [s * (h - 0.75), 0, e * (a / 2 + 0.5)] }, () => plate(A, -0.45, 0.45, -a / 2, a / 2, 0.06, 0.62, { b: 0.13, back: false }));
          }
        A.use('glow', { strength: 0.6 }, () => {
          for (const x of [h - 1.42, 1.3 - h])
            A.quad([x, 0.03, L / 2 - 1.3], [x + 0.08, 0.03, L / 2 - 1.3], [x + 0.08, 0.03, 1.3 - L / 2], [x, 0.03, 1.3 - L / 2]);
        });
        keel(A, (k, d) => rect((w - 2 * d) * (k < 1 ? (k * w) / (w - 2 * d) : 1), L - 2 * d, k < 1 ? 0.5 : c), i);
      }),
    );
    for (const s of [-1, 1]) A.place('portus.bollard', bollard, { p: [s * (h - 0.75), y, -z - L / 2], ry: s > 0 ? 0 : PI });
    if (i < n - 1)
      A.lightSlab(
        [
          [-h * 0.7, -z - L + 0.5],
          [h * 0.7, -z - L + 0.5],
          [h * 0.7, -z - L - GAPS[i] - 0.5],
          [-h * 0.7, -z - L - GAPS[i] - 0.5],
        ],
        y + 0.02,
        y + 0.09,
        { strength: 0.8, border: 0.25, under: false },
      );
    z += L + GAPS[i];
  }
  return -z;
}
const bollard = (P) => {
  if (!P.detail) {
    // the same blade in twenty faces
    P.stone({ drift: [0.2, 0.3, 0] }, () =>
      P.extrude(
        [
          [-0.47, 0.1],
          [0.47, 0.1],
          [1.25, 1.96],
          [1.19, 3.1],
          [0.87, 2.92],
        ],
        { depth: 0.6, b: 0 },
      ),
    );
    return P.use('glow', { strength: 1 }, () => {
      const L = [
        [0.05, 0.55],
        [0.19, 0.55],
        [0.57, 1.8],
        [0.43, 1.8],
      ];
      P.quad(...L.map(([x, y]) => [x, y, 0.32]));
      P.quad(...L.map(([x, y]) => [x, y, -0.32]).reverse());
    });
  }
  P.stone({ drift: [0.2, 0.3, 0] }, () => P.at({ p: [0, 0.1, 0] }, () => fin(P, 3, 1.3, 0.6, 0.2)));
  for (const z of [0.32, -0.32]) P.bar([0.12, 0.55, z], [0.5, 1.8, z], 0.12, { h: 0.04 });
};
/** A Vigil; where many are needed at the lower detail, its outline only: cradle, urn and head in one, eye, crest, horns, arms. */
const watch = (P) => {
  P.loft(
    rect(0.38, 0.38, 0.11),
    [
      [0, 0],
      [0.04, 0.09],
    ],
    { cap: [false, true] },
  );
  P.stone({ drift: [0, 0.09, 0] }, () => {
    P.loft(
      ngon(6, 1),
      [
        [0.03, 0.2, 0, 1],
        [0.12, 0.34, 0, 0.3],
        [0.165, 0.4],
        [0.165, 0.46],
        [0.1, 0.5],
        [0.135, 0.54],
        [0.135, 0.61],
        [0.07, 0.68],
      ],
      { scale: true, capGlow: [1, 0] },
    );
    P.diamond({ h: 0.08, w: 0.08, d: 0.06, y: 0.58, z: 0.12, mat: 'glow', color: 'watch' });
    P.diamond({ h: 0.14, w: 0.06, d: 0.05, y: 0.75, color: 'watch' });
    P.mirror(() => {
      P.extrude(
        [
          [0.07, 0.5],
          [0.15, 0.5],
          [0.21, 0.74],
          [0.13, 1],
        ],
        { depth: 0.03, b: 0, z0: -0.075 },
      );
      P.extrude(
        [
          [0.2, 0.3],
          [0.29, 0.28],
          [0.335, 0.5],
          [0.29, 0.55],
        ],
        { depth: 0.05, b: 0 },
      );
    });
  });
};
const guard = (A, h, p, o) => (A.detail > 0 ? A.vigil(h, p, o) : A.place('portus.watch', watch, { p, s: h, ...o }));
/** The head of a mole, an island of its own: plan in [x,z]. */
function moleHead(A, poly, y) {
  A.stone({ drift: [0, 0.3, -2.4] }, () =>
    A.at({ p: [0, y, 0] }, () => {
      A.loft(
        poly,
        [
          [0.45, -1.45, 0, 0.9],
          [0, -1, 1, 0.3],
          [0, -0.12],
          [0.12, 0, 1],
        ],
        { capGlow: [0.9, 0] },
      );
      A.loft(
        poly,
        [
          [1.6, 0.05, 0, 0.9],
          [1.5, 0.15, 1],
          [1.5, 0.5],
          [1.65, 0.65, 1],
        ],
        {
          capPanel: [
            { m: 0.7, d: 0.16, line: 0.5 },
            { m: 0.5, d: -0.05 },
          ],
        },
      );
      const cx = poly.reduce((a, p) => a + p[0], 0) / poly.length,
        cz = poly.reduce((a, p) => a + p[1], 0) / poly.length;
      keel(
        A,
        (k, d) => {
          const q = k * (1 - d / 9);
          return poly.map(([x, z]) => [cx + (x - cx) * q, cz + (z - cz) * q]);
        },
        5,
      );
    }),
  );
}
// [x, turn, width, level, segments]: the middle mole is two, and the slit between them widens
const MOLES = [
  [4.65, -0.02, 7.5, 0.3, 5],
  [-4.65, 0.02, 7.5, 0.3, 5],
  [57, -0.12, 16, DECK, 5],
  [-57, 0.12, 16, DECK, 4],
];
function moles(A) {
  for (const [x, ry, w, y, n] of MOLES)
    A.at({ p: [x, 0, SEA], ry }, () => {
      const z = mole(A, w, y, n),
        s = Math.sign(x);
      if (w < 9)
        A.lightSlab(
          [
            [-w * 0.35, 4.4],
            [w * 0.35, 4.4],
            [w * 0.35, -0.5],
            [-w * 0.35, -0.5],
          ],
          y + 0.02,
          y + 0.09,
          { strength: 0.8, border: 0.25, under: false },
        );
      if (w > 9) {
        moleHead(
          A,
          oct(9).map(([a, c]) => [a, c + z - 8]),
          DECK,
        );
        A.vigil(9.5, [0, DECK + 0.6, z - 8], { ry: s * 0.12 });
        return;
      }
      A.at({ p: [0, 0, z - 9], ry: -ry }, () =>
        moleHead(
          A,
          [
            [-3.55, 9],
            [1.6, 9],
            [6.8, 3.7],
            [6.8, -3.7],
            [1.6, -9],
            [-3.55, -9],
          ].map(([a, c]) => [s * a, c]),
          y,
        ),
      );
      guard(A, 7.5, [s * 2.4, 0.9, z - 9]);
    });
}

// ------------------------------------------------------------------ the fleet: obelisks laid on their sides and split down their length
// knots from stern to prow: u, half-breadth, half-height, how far the inside is cut back to make room for the core
const OBELISK = [
  [0, 0.64, 0.72, 0],
  [0.07, 0.82, 0.88, 0],
  [0.2, 0.96, 1, 0],
  [0.33, 1, 1, 0.5],
  [0.46, 0.97, 0.98, 0],
  [0.68, 0.77, 0.83, 0],
  [0.9, 0.54, 0.6, 0],
  [1, 0.05, 0.07, 0],
];
/** A swept fin in two stones, x = aft, y = out from the hull. */
const fletch = (P, h, c, t, sweep = 0.6) => {
  const X = (s) => [sweep * h * s, c + (sweep * h - 0.4 * c) * s]; // leading and trailing edge at height s
  for (const [a, b] of [
    [0, 0.4],
    [0.45, 1],
  ]) {
    const [p, q] = X(a),
      v = X(b)[1],
      e = b < 1 ? b : 0.84;
    P.stone({ drift: [0.03 * h, a ? 0.07 * h : 0.03 * h, 0] }, () =>
      P.extrude(
        [
          [p, a * h],
          [q, a * h],
          [v, b * h],
          [X(e)[0], e * h],
        ],
        { depth: t * (a ? 0.78 : 1), b: t * 0.16, panel: [{ m: 0.12 * c, d: 0.14 * t, s: 0.1 * t }] },
      ),
    );
  }
};
const ship = ({ L, W, H, keep, rich = false, vault = false }) => {
  const K = OBELISK.filter((_, i) => !keep || keep.includes(i)),
    w = W / 2,
    g = 0.08 * w + 0.3,
    k = W / 22,
    gap = 0.004 * L,
    zed = (u) => (u - 0.5) * L,
    yokes = L > 60 ? [0.2, 0.57, 0.79] : [0.57];
  const rail = (u) => {
    // the numbers of one cross-section
    let i = 0;
    while (i < K.length - 2 && u > K[i + 1][0]) i++;
    const a = K[i],
      b = K[i + 1],
      t = (u - a[0]) / (b[0] - a[0]),
      [o, h, q] = [1, 2, 3].map((c) => lerp(a[c], b[c], t));
    const xo = g + o * (w - g),
      xi = min(g + q * w, xo * 0.93),
      s = 0.045 * H * min(1, 1.6 * h);
    return {
      z: zed(u),
      xi,
      xo,
      xd: max(lerp(g, xo, 0.58), lerp(xi, xo, 0.35)),
      xk: max(lerp(g, xo, 0.4), lerp(xi, xo, 0.2)),
      t: (H * h) / 2,
      s,
      l: s + 0.09 * H * h,
    };
  };
  const upper = (u) => {
      const r = rail(u);
      return [
        [r.xi, r.s, r.z],
        [r.xo, r.s, r.z],
        [r.xo, r.l, r.z],
        [r.xd, r.t, r.z],
        [r.xi, r.t, r.z],
      ];
    },
    lower = (u) => {
      const r = rail(u);
      return [
        [r.xi, -r.t, r.z],
        [r.xk, -r.t, r.z],
        [r.xo, -r.l, r.z],
        [r.xo, -r.s, r.z],
        [r.xi, -r.s, r.z],
      ];
    };
  const build = (P) =>
    P.style({ color: 'cross' }, () => {
      const hi = P.detail > 0,
        score = { fret: 0.75 + 0.35 * k, lit: 0.1 },
        sunk = { m: 0.75 * k, c: 1.1 * k, d: 0.3 * k };
      const flank = rich && hi ? [sunk, { m: 0.45 * k, d: -0.1 * k, ...score }] : [{ ...sunk, ...score }],
        deck = [{ m: 0.5 * k, c: 0.6 * k, d: -0.28 * k }, ...(hi ? [{ m: 0.45 * k, d: 0.18 * k }] : [])];
      const fire = [
        { m: 0.7 * k, c: 0.6 * k, d: 0.6 * k },
        { m: 0.5 * k, d: 0.5 * k, fill: 'glow', color: 'cross', strength: 0.6 },
      ];
      P.mirror(() => {
        for (let i = 0; i < K.length - 1; i++) {
          const a = K[i][0] + (i ? gap / L / 2 : 0),
            b = K[i + 1][0] - gap / L / 2,
            last = i === K.length - 2,
            d = [0.4 * k, 0, gap * (i - 2.5) * 1.3],
            caps = i ? {} : { 0: fire };
          P.stone({ drift: [d[0], 0.5 * k, d[2]] }, () =>
            skin(P, [upper(a), upper(b)], {
              b: 0.16 * k,
              glow: i ? 0.7 : [0.12, 0.7],
              caps,
              side: { 0: { glow: 0.8 }, 4: { glow: 0.4 }, ...(last ? {} : { 2: { panel: flank }, 3: { panel: deck } }) },
            }),
          );
          P.stone({ drift: [d[0], -0.5 * k, d[2]] }, () =>
            skin(P, [lower(a), lower(b)], {
              b: 0.16 * k,
              glow: i ? 0.7 : [0.12, 0.7],
              caps,
              side: { 3: { glow: 0.8 }, 4: { glow: 0.4 }, ...(last ? {} : { 1: { panel: [sunk] } }) },
            }),
          );
          // the seam: tracery in front, small enough to read as lace, a dim body behind it, and a line on the inner side
          const p = rail(a),
            q = rail(b),
            strip = (t, out) => {
              const x = lerp(p.xi, p.xo, t),
                y = lerp(q.xi, q.xo, t),
                F = [
                  [y, -q.s, q.z],
                  [x, -p.s, p.z],
                  [x, p.s, p.z],
                  [y, q.s, q.z],
                ];
              if (!out) F.reverse();
              P.face(F, { edge: 0.35, uv: F.map((v) => [(v[2] * 60) / H, (v[1] * 60) / H]) });
            };
          P.use('light', { strength: 0.95 }, () => strip(0.9, true));
          P.use('glow', { strength: 0.2 }, () => {
            strip(0.6, true);
            strip(0.1, false);
            if (i) {
              // and a ring of light in the joint between two stones
              const c = rail(K[i][0]),
                x0 = lerp(c.xi, c.xo, 0.15),
                x1 = lerp(c.xi, c.xo, 0.72),
                y = c.t * 0.72,
                R = [
                  [x0, -y],
                  [x1, -y],
                  [x1, y],
                  [x0, y],
                ];
              for (let j = 0; j < 4; j++) {
                const e = R[j],
                  f = R[(j + 1) % 4];
                P.quad([...e, c.z - gap], [...f, c.z - gap], [...f, c.z + gap], [...e, c.z + gap]);
              }
            }
          });
        }
        // mullions stand in the seam as triglyphs do in a frieze
        if (hi)
          P.stone({ drift: [0.5 * k, 0, 0] }, () =>
            P.at({ ry: PI / 2 }, () => {
              const n = Math.round((L * 0.82) / (2.6 + k));
              for (let i = 0; i < n; i++) {
                const r = rail(0.075 + ((i + 0.5) / n) * 0.82);
                tooth(P, -r.z, 1.25, -r.s * 0.86, r.s * 0.86, r.xo - 1.2 * k, r.xo - 0.2 * k);
              }
            }),
          );
        // fletching: a pair above and a pair below
        const f = rail(0.13),
          e = (th, x, y, h, c) => P.at({ p: [x, y, zed(0.17)], ry: PI / 2, rx: th }, () => fletch(P, h, c, 0.95 * k));
        e(0.42, f.xd * 0.92 + 0.3 * k, f.t + 0.35 * k, H * 0.98, L * 0.09);
        e(PI - 0.75, f.xk + 0.4 * k, -f.t - 0.3 * k, H * 0.6, L * 0.075);
      });
      // yokes clamp the halves from above; round the core they open into a collar
      const yoke = (u, T = 1.15 * k) => {
        const r = rail(u),
          a = r.xo + 0.3 * k,
          c = r.xd + 0.2 * k,
          t = r.t + 0.45 * k,
          y = r.l * 0.7,
          out = [
            [a + 0.8 * T, y],
            [c + 0.7 * T, t + T],
            [-c - 0.7 * T, t + T],
            [-a - 0.8 * T, y],
          ];
        P.stone({ drift: [0, 0.9 * k, 0] }, () =>
          P.at({ p: [0, 0, r.z] }, () => P.extrude([...out, [-a, y], [-c, t], [c, t], [a, y]], { depth: 0.018 * L, b: 0.15 * k })),
        );
      };
      yokes.forEach((u) => yoke(u));
      const zc = zed(0.33),
        c = 0.13 * L,
        top = H / 2;
      P.stone({}, () => P.diamond({ h: H * 1.6, w: w * 0.84, d: c * 1.25, z: zc, color: 'cross', strength: 0.95 }));
      P.at({ p: [0, 0, zc] }, () =>
        P.run(
          [
            [g + 0.5 * w, 0],
            [0, c],
            [-g - 0.5 * w, 0],
            [0, -c],
          ],
          [
            [0.2 * k, top + 0.5 * k],
            [1.9 * k, top + 0.5 * k],
            [2.1 * k, top + 0.8 * k],
            [1.6 * k, top + 1.6 * k],
            [0.4 * k, top + 1.6 * k],
          ],
          { gap: 0.8 * k, drift: 0.5 * k, lift: 0.7 * k, edges: [0, 1, 0, 0, 0] },
        ),
      );
      P.diamond({ h: 0.2 * H, w: g * 1.3, d: 0.17 * L, z: zed(0.94), color: 'cross', strength: 0.85 });
      if (rich) {
        // a bridge of two blocks over the stern, with a lit joint
        const r = rail(0.1),
          y = r.t + 0.5 * k,
          y1 = r.t + 0.8 * k + H * 0.16;
        P.stone({ drift: [0, 1.2 * k, 0] }, () => {
          P.block(W * 0.5, H * 0.16, L * 0.075, { y, z: zed(0.115), c: W * 0.07, b: 0.14 * k, taper: 0.4 * k });
          P.stone({ drift: [0, 0.6 * k, 0] }, () =>
            P.block(W * 0.36, H * 0.1, L * 0.05, { y: y1, z: zed(0.11), c: W * 0.06, b: 0.12 * k, taper: 0.3 * k }),
          );
        });
        P.use('glow', { strength: 0.7 }, () =>
          P.loft(
            rect(W * 0.3, L * 0.04, W * 0.04).map(([x, z]) => [x, z + zed(0.11)]),
            [
              [0, r.t + 0.3 * k + H * 0.15],
              [0, r.t + 1 * k + H * 0.16],
            ],
            { cap: [false, false] },
          ),
        );
      }
      if (vault) promenade(P, zed(0.485), zed(0.86), (z) => rail(z / L + 0.5), k);
    });
  build.holds = yokes.map((u) => {
    const r = rail(u);
    return [r.xo + 1.1 * k, r.l * 0.8, r.z];
  }); // where a cord can be made fast
  return build;
};
/** A liner has a crystal vault over the gap between its halves: ribs, and a promenade under them. */
const promenade = (P, z0, z1, rail, k) => {
  const n = P.detail > 0 ? 9 : 4,
    arcAt = (z, e) => {
      const r = rail(z),
        a = r.xd * 0.8 + e,
        h = a * 0.86,
        o = [];
      for (let i = 0; i <= 4; i++) {
        const t = (PI * i) / 4;
        o.push([cos(t) * a, r.t + 0.5 * k + sin(t) * h]);
      }
      return o;
    };
  for (let i = 0; i <= n; i++) {
    const z = lerp(z0, z1, i / n),
      o = arcAt(z, 0.5 * k),
      q = arcAt(z, -0.5 * k);
    P.stone({ drift: [0, 1.1 * k, 0] }, () => P.at({ p: [0, 0, z] }, () => P.extrude([...o, ...q.reverse()], { depth: 0.7 * k, b: 0.1 * k })));
  }
  P.use('crystal', { color: 'smoke', strength: 0.34 }, () => {
    for (let i = 0; i < n; i++) {
      const a = lerp(z0, z1, i / n) + 0.4 * k,
        b = lerp(z0, z1, (i + 1) / n) - 0.4 * k,
        A0 = arcAt(a, 0),
        A1 = arcAt(b, 0);
      for (let j = 0; j < 4; j++) P.quad([...A0[j], a], [...A0[j + 1], a], [...A1[j + 1], b], [...A1[j], b]);
    }
  });
};
const S48 = ship({ L: 48, W: 10, H: 6, keep: [0, 2, 3, 4, 6, 7] }),
  S76 = ship({ L: 76, W: 15, H: 9, keep: [0, 2, 3, 4, 5, 6, 7] }),
  S110 = ship({ L: 110, W: 21, H: 13, rich: true }),
  S152 = ship({ L: 152, W: 30, H: 19, rich: true, vault: true });
// moored: [shape, x, y, z, heading]; prow out unless turned
const BERTHS = [
  ['110', S110, -28, 4.4, -158, PI],
  ['76', S76, -91, 5, -152, 0.12],
  ['76', S76, 46, 5, -154, PI - 0.12],
  ['48', S48, 19.5, 3, -124, PI],
  ['48', S48, 83, 5.5, -164, PI - 0.12],
  ['152', S152, -214, 28, -305, PI + 0.14],
];
/** Point [a,b,c] of a frame that stands at p and is turned by r. */
const turn = ([x, y, z], r, [a, b, c]) => [x + a * cos(r) + c * sin(r), y + b, z - a * sin(r) + c * cos(r)];
/** Cords of light from each yoke to the nearest bollard. */
function moor(A) {
  const posts = [];
  for (const [x, ry, w, y, n] of MOLES)
    for (let i = 0, z = 0; i < n; i++) {
      for (const s of [-1, 1]) posts.push(turn([x, y, SEA], ry, [s * (w / 2 - 0.3), 2.2, -z - LENGTHS[i] / 2]));
      z += LENGTHS[i] + GAPS[i];
    }
  for (const [, build, x, y, z, ry] of BERTHS)
    for (const [a, b, c] of build.holds) {
      let best = null;
      for (const s of [-1, 1]) {
        const q = turn([x, y, z], ry, [s * a, b, c]);
        for (const p of posts) {
          const d = hypot(...sub(p, q));
          if (d < 17 && (!best || d < best[0])) best = [d, p, q];
        }
      }
      if (best)
        A.use('glow', { strength: 0.55 }, () => {
          const [d, p, q] = best,
            path = [0, 0.25, 0.5, 0.75, 1].map((t) => add(mix3(p, q, t), [0, -0.12 * d * 4 * t * (1 - t), 0]));
          A.tube(path, ngon(3, 0.05));
        });
    }
}
function fleet(A) {
  moor(A);
  for (const [k, build, x, y, z, ry] of BERTHS) A.place('portus.ship' + k, build, { p: [x, y, z], ry });
  A.mark('liner', BERTHS.find(([k]) => k === '152').slice(2, 5));
}

// ------------------------------------------------------------------ the ring gate
/** Nested relief on a flat sector of a ring at height y, facing up (s = 1) or down. S: angles, rows: [inset, depth], the last floor is scored. */
function sector(P, S, r0, r1, y, s, rows, { cut: c0 = 2.2, b = 0.6, fret = 2.2, lit = 0.1 } = {}) {
  const at = (r, a, d) => [sin(a) * r, y - s * d, cos(a) * r],
    n = S.length - 1,
    a0 = S[0],
    a1 = S[n];
  const loop = ([d, dep], c) => {
    // the outline, set in by d, dep deep, corners cut by c
    const R0 = r0 + d,
      R1 = r1 - d,
      e = (r) => (d + b) / r,
      arc = (r) => [a0 + e(r) + c / r, ...S.slice(1, -1), a1 - e(r) - c / r].map((a) => at(r, a, dep));
    const l = [
      ...arc(R1),
      at(R1 - c, a1 - e(R1 - c), dep),
      at(R0 + c, a1 - e(R0 + c), dep),
      ...arc(R0).reverse(),
      at(R0 + c, a0 + e(R0 + c), dep),
      at(R1 - c, a0 + e(R1 - c), dep),
    ];
    return s > 0 ? l : l.reverse();
  };
  let A0 = loop([0, 0], 0.01);
  rows.forEach((q, j) => {
    const L = loop(q, max(0.2, c0 - 0.586 * (q[0] - rows[0][0]))),
      slope = j && q[1] !== rows[j - 1][1];
    for (let i = 0; i < L.length; i++) {
      const k = (i + 1) % L.length;
      P.quad(A0[i], A0[k], L[k], L[i], slope ? { edge: 0.7, block: 0 } : {});
    }
    A0 = L;
  });
  P.cap(
    A0,
    A0.map(([x, , z]) => (s > 0 ? [x, -z] : [x, z])),
    { block: undefined, fret, glow: lit },
  );
}
function ringGate(A) {
  const K = 0.2,
    N = 9,
    step = (2 * PI - 2 * K) / N,
    at = (r, a, y) => [sin(a) * r, y, cos(a) * r],
    RELIEF = [
      [1.4, 0],
      [2.1, 1],
      [3.3, 1],
      [3.7, 0.5],
    ],
    hi = A.detail > 0;
  const ringStone = (sec, am, h, n, o) => {
    const S = [];
    for (let i = 0; i <= n; i++) S.push(am - h + (2 * h * i) / n);
    skin(
      A,
      S.map((a) => sec.map(([r, y]) => at(r, a, y))),
      o,
    );
    return S;
  };
  A.at({ p: GATE, rx: -PI / 2 }, () =>
    A.style({ color: 'cross' }, () => {
      // in this frame +y is the way out and angle 0 is the top
      const edges = { 1: { edge: 0.7 }, 3: { edge: 0.7 }, 5: { edge: 0.7 }, 7: { edge: 0.7 }, 2: { none: 1 }, 6: { none: 1 } };
      const GREAT = [
        [80, -7.2],
        [80, 7.2],
        [81.8, 9],
        [96, 9],
        [99, 6],
        [99, -6],
        [96, -9],
        [81.8, -9],
      ];
      const great = (am, h, lift, out, n = 3, rows = RELIEF) =>
        A.stone({ drift: [sin(am) * (4 + lift * 0.4), out * 0.5, cos(am) * (4 + lift * 0.4)] }, () =>
          A.at({ p: [sin(am) * lift, out, cos(am) * lift] }, () => {
            const S = ringStone(GREAT, am, h, n, { b: 0.6, glow: 0.42, side: edges });
            for (const s of [1, -1]) sector(A, S, 81.8, 96, s * 9, s, rows);
          }),
        );
      // eight great voussoirs; the ninth, at two o'clock, has broken up and is on its way out
      for (let i = 0; i < N; i++) {
        const am = K + (i + 0.5) * step;
        if (i !== 1) great(am, step / 2 - 0.014 - 0.006 * abs(4 - i), 0.4 + 0.25 * (4 - i) ** 2 * 0.6, 0);
      }
      [
        [0.87, 0.085, 2.5, 1],
        [1.1, 0.1, 7, 5],
        [1.31, 0.075, 4, 2],
        [1.47, 0.055, 13, 12],
      ].forEach(([a, h, l, o]) => great(a, h, l, o, 1, RELIEF.slice(0, 2)));
      // the inner archivolt, small stones in front of the rim of light, and the hood over the joints
      const m = hi ? 33 : 17;
      for (let i = 0; i < m; i++) {
        const am = ((i + 0.5) * 2 * PI) / m;
        A.stone({ drift: at(-1.6, am, 0) }, () =>
          ringStone(
            [
              [76, -3.6],
              [76, 3.6],
              [77.4, 5],
              [78.7, 5],
              [78.7, -5],
              [77.4, -5],
            ],
            am,
            PI / m - 0.012,
            1,
            { b: 0.3, glow: 0.5, side: { 3: { glow: 0.9 } } },
          ),
        );
      }
      A.use('glow', { color: 'cross', strength: 0.95 }, () => {
        const m = hi ? 72 : 36;
        for (let i = 0; i < m; i++) {
          const a = (i * 2 * PI) / m,
            b = ((i + 1) * 2 * PI) / m;
          A.quad(at(79.4, a, -6.6), at(79.4, a, 6.6), at(79.4, b, 6.6), at(79.4, b, -6.6));
        }
      });
      const HOOD = [
          [100.2, -10.4],
          [100.2, 10.4],
          [101.4, 10.4],
          [103.6, 8],
          [103.6, -8],
          [101.4, -10.4],
        ],
        hood = { b: 0.5, glow: 0.35, side: { 2: { edge: 0.6 }, 4: { edge: 0.6 }, 0: { glow: 0.5 } } };
      for (let i = 2; i < N - 1; i++) {
        const am = K + (i + 1) * step;
        A.stone({ drift: at(7, am, 0) }, () =>
          A.at({ p: at(0.8 + 0.25 * (3.5 - i) ** 2 * 0.6, am, 0) }, () => ringStone(HOOD, am, step * 0.44, 3, hood)),
        );
      }
      // loose mantles, parallel to the face they left
      for (const [a, h, r, R, y, l] of [
        [2.55, 0.15, 84, 94, 13.4, 0],
        [4.05, 0.12, 83, 91, -13.6, 0],
        [5.35, 0.1, 86, 95, 14.5, 5],
        [0.98, 0.09, 104, 110, -3, 16],
      ])
        A.stone({ drift: at(l * 0.5, a, y * 0.5) }, () =>
          A.at({ p: at(l, a, 0) }, () => {
            const S = ringStone(
              [
                [r, y - 0.8],
                [r, y + 0.8],
                [R, y + 0.8],
                [R, y - 0.8],
              ],
              a,
              h,
              2,
              { b: 0.35, glow: 0.4, side: { 1: { none: 1 }, 3: { none: 1 } } },
            );
            for (const s of [1, -1])
              sector(
                A,
                S,
                r,
                R,
                y + s * 0.8,
                s,
                [
                  [0.8, 0],
                  [1.1, 0.35],
                ],
                { cut: 1.2, b: 0.35, fret: 1.6 },
              );
          }),
        );
      // the keystone is a lit crystal between two blades, so this arch is a portal
      A.stone({ drift: [0, 0, 14] }, () =>
        A.use('crystal', { color: 'cross', strength: 1 }, () => {
          const l = (z, a, b) =>
            [
              [-a, -b * 0.5],
              [-a * 0.5, -b],
              [a * 0.5, -b],
              [a, -b * 0.5],
              [a, b * 0.5],
              [a * 0.5, b],
              [-a * 0.5, b],
              [-a, b * 0.5],
            ].map(([x, y]) => [x, y, z]);
          skin(A, [l(82, 2.2, 2.4), l(89, 7.6, 6.4), l(107, 9.4, 6.8), l(126, 1.4, 1.2)], { b: 0.4 });
        }),
      );
      A.mirror(() =>
        A.at({ p: [15.5, 0, 101], rx: PI / 2, ry: 0 }, () =>
          A.at({ rz: -0.09 }, () => A.blade({ h: 47, w: 12.5, t: 6, cuts: [0, 0.36, 0.7, 1], lean: 0.1, color: 'cross', gap: 0.016 })),
        ),
      );
      // the membrane, almost not there
      const FN = 36,
        FILM = [
          [0, 0],
          [30, 0],
          [62, 0.1],
          [75.4, 0.95],
        ]; // radius, brightness of the edge
      for (let j = 0; j < 3; j++)
        A.use('light', { color: 'cross', strength: [0.045, 0.07, 0.15][j] }, () => {
          for (const s of [1, -1])
            for (let i = 0; i < FN; i++) {
              const a = (i * 2 * PI) / FN,
                b = ((i + 1) * 2 * PI) / FN,
                [p, e] = FILM[j],
                [q, f] = FILM[j + 1];
              const F = j ? [at(p, a, 0), at(q, a, 0), at(q, b, 0), at(p, b, 0)] : [at(0, a, 0), at(q, a, 0), at(q, b, 0)],
                E = j ? [e, f, f, e] : [e, f, f];
              A.face(s > 0 ? F : F.reverse(), { edge: s > 0 ? E : E.reverse() });
            }
        });
    }),
  );
  for (const s of [-1, 1]) guard(A, 30, [s * 134, 6, GATE[2] + 14], { ry: -s * 0.35 });
  A.mark('ringgate', GATE);
}

// ------------------------------------------------------------------ what stands about
// rostral columns, as at every Roman victory at sea, the prows hanging clear of the shaft
const rostrum = (P) =>
  P.mirror(() =>
    P.stone({ drift: [0.12, 0, 0.3] }, () =>
      P.at({ p: [0.36, 0, 0], ry: -PI / 2 }, () =>
        P.extrude(
          [
            [0.2, -0.5],
            [1.7, -0.62],
            [2.7, -0.44],
            [1.9, -0.2],
            [1.75, 0.1],
            [2.25, 0.85],
            [1.75, 0.8],
            [1.1, 0.42],
            [0.2, 0.5],
          ],
          { depth: 0.52, b: P.detail ? 0.09 : 0 },
        ),
      ),
    ),
  );
const lamp = (P) => {
  const hi = P.detail > 0;
  blk(P, 1.3, 0.45, 1.3, { c: hi ? 0.3 : 0, b: 0.06 });
  P.stone({ drift: [0, 0.2, 0] }, () =>
    P.loft(
      rect(0.62, 0.62, hi ? 0.14 : 0),
      hi
        ? [
            [0.04, 0.6, 0, 0.8],
            [0, 0.7, 1],
            [0.13, 4],
            [0, 4.25, 1],
            [0, 4.4],
            [0.1, 4.5, 1],
          ]
        : [
            [0, 0.6, 0, 0.8],
            [0.13, 4.4],
          ],
      { capGlow: [0.8, 1] },
    ),
  );
  P.use('glow', { color: 'watch', strength: 0.6 }, () =>
    P.loft(
      oct(0.2),
      [
        [0, 0.44],
        [0, 0.62],
      ],
      { cap: [false, false] },
    ),
  );
  P.stone({ drift: [0, 0.5, 0] }, () => P.crystal({ h: 1.3, r: 0.3, y: 4.7, n: hi ? 6 : 4, color: 'watch', strength: 0.9, skew: 0.03 }));
};
// cargo: two scored blocks with a lit joint between them
const crate = (P) => {
  const q = rect(2.6, 2.6),
    e = P.detail > 0;
  P.use('glow', { strength: 0.6 }, () =>
    P.loft(
      rect(2, 2),
      [
        [0, 1.05],
        [0, 1.25],
      ],
      { cap: [false, false] },
    ),
  );
  P.style({ fret: 0.7, glow: 0.05 }, () => {
    P.stone({ drift: [0, 0.45, 0] }, () =>
      P.loft(
        q,
        e
          ? [
              [0, 0],
              [0, 0.98],
              [0.1, 1.08, 1, 0.7],
            ]
          : [
              [0, 0],
              [0, 1.08],
            ],
        { capGlow: [0, 0.8] },
      ),
    );
    P.stone({ drift: [0, 0.6, 0] }, () =>
      P.loft(
        q,
        e
          ? [
              [0.1, 1.22, 0, 0.7],
              [0, 1.32, 1],
              [0, 2.1],
              [0.1, 2.2, 1],
            ]
          : [
              [0, 1.22],
              [0, 2.2],
            ],
        { capGlow: [0.8, 0], capPanel: e ? [{ m: 0.35, d: 0.14 }] : null },
      ),
    );
  });
};
/** A stack on a plate of light: n x m stones, then fewer, each layer a little adrift. */
function stack(A, x, y, z, ry, n, m, layers) {
  const R = rng(x * 7 + z),
    c = (i, n) => (i - (n - 1) / 2) * 3.1;
  A.at({ p: [x, y, z], ry }, () => {
    for (let l = 0; l < layers; l++)
      for (let i = 0; i < n - l; i++)
        for (let j = 0; j < max(1, m - l); j++)
          A.place('portus.crate', crate, { p: [c(i, n - l), 0.35 + l * (2.6 + 0.12 * l), c(j, max(1, m - l))], ry: (R() - 0.5) * 0.12 * l });
  });
}
/** A gangway of hard light from a deck to a hull. */
function gangway(A, p, q, w = 2.4) {
  const s = norm(cross([0, 1, 0], norm(sub(q, p)))),
    o = (e, x, y) => [0, 1, 2].map((c) => e[c] + s[c] * x + (c === 1 ? y : 0));
  A.use('light', { strength: 0.85 }, () => A.face([o(p, w / 2, 0), o(q, w / 2, 0), o(q, -w / 2, 0), o(p, -w / 2, 0)].reverse(), { edge: 0.25 }));
  for (const x of [-w / 2, w / 2]) {
    A.bar(o(p, x, 0.02), o(q, x, 0.02), 0.12, { strength: 0.9 });
    A.bar(o(p, x, 1.1), o(q, x, 1.1), 0.05, { strength: 0.7 });
  }
}
// a pair of lights on either hand marks the lane from the pier to the ring
const buoy = (P) =>
  P.style({ color: 'cross' }, () => {
    P.stone({ drift: [0, -0.3, 0] }, () =>
      P.loft(
        rect(1.5, 1.5, P.detail ? 0.4 : 0),
        P.detail
          ? [
              [0.6, -3.2],
              [0, -0.8],
              [0, -0.2],
              [0.2, 0, 1, 0.8],
            ]
          : [
              [0.6, -3.2],
              [0, -0.8],
              [0.1, 0, 0, 0.8],
            ],
        { capGlow: [0, 0.8] },
      ),
    );
    P.stone({ drift: [0, 0.3, 0] }, () => P.crystal({ h: 2.6, r: 0.55, n: 4, y: 0.35, color: 'cross', strength: 1, skew: 0.02 }));
  });
function furniture(A) {
  const hi = A.detail > 0;
  for (const s of [-1, 1])
    for (let i = 0; i < 6; i++) A.place('portus.buoy', buoy, { p: [s * (15 + 10 * i), 2 + 4.6 * i, -250 - 55 * i], ry: PI / 4, s: 1.7 });
  for (const s of [-1, 1]) {
    A.at({ p: [s * 20, 0, -56] }, () => {
      A.block(6.4, 0.8, 6.4, { y: 0.2, c: 1, b: 0.14 });
      A.stone({ drift: [0, 0.2, 0] }, () => A.block(5, 3.1, 5, { y: 1.15, c: 0.8, b: 0.16, taper: 0.25 }));
      A.place('portus.column', column, { p: [0, 4.4, 0], s: 2.6 });
      for (const [y, r] of [
        [9.4, 1.55],
        [13.2, 1.5],
        [17, 1.42],
      ])
        for (const ry of [PI / 2, -PI / 2]) A.place('portus.rostrum', rostrum, { p: [Math.sign(ry) * r, y, 0], ry, s: 1.3 });
      A.stone({ drift: [0, 1.2, 0] }, () =>
        A.loft(oct(1.5), [
          [0.5, 22.9, 0, 0.8],
          [0, 23.7, 1],
          [0, 24.3],
          [0.3, 24.6, 1],
        ]),
      );
      A.stone({ drift: [0, 2, 0] }, () => A.crystal({ h: 3.6, r: 0.8, y: 24.9, n: 6, color: 'watch', strength: 0.9, skew: 0.04 }));
    });
    for (let i = 0; i < (hi ? 5 : 3); i++) A.place('portus.lamp', lamp, { p: [s * 10.4, 0.1, 30 - i * (hi ? 17 : 34)] });
    if (hi) for (const z of [66, 79]) A.place('portus.lamp', lamp, { p: [s * 10.4, 0.1, z] });
    for (let i = 0; i < 4; i++) A.place('portus.lamp', lamp, { p: [s * (QX[0] + (i + 0.5) * 13.3), DECK, -87] });
  }
  stack(A, 80, 0.2, -46, 0, 5, 4, 3);
  stack(A, 62, 0.2, -52, 0.3, 2, 2, 2);
  stack(A, 40, DECK, -80, 0, 4, 2, 2);
  stack(A, -36, DECK, -81, 0.05, 3, 2, 2);
  stack(A, -56, DECK, -80.5, 0, 2, 2, 2);
  for (const [i, c, x, n, m] of [
    [2, 36, 1.5, 2, 1],
    [2, 60, 2, 2, 2],
    [3, 38, -1, 1, 2],
  ]) {
    const [px, ry] = MOLES[i],
      [X, , Z] = turn([px, 0, SEA], ry, [x, 0, -c]);
    stack(A, X, DECK, Z, ry, n, m, 1);
  }
  gangway(A, [-9.4, 0.4, -140], [-17.6, 4.4, -140]);
  gangway(A, [-9.6, 0.4, -170], [-17.9, 4.4, -170]);
  gangway(A, [10, 0.4, -128], [14.6, 3, -128]);
  gangway(A, [54.6, DECK, -140], [51.6, 5, -140]);
  gangway(A, [-72.5, DECK, -140], [-83, 5, -140]);
  gangway(A, [73, DECK, -160], [78.6, 5.5, -160]);
}

// ------------------------------------------------------------------ traffic
/** Pose a moving thing: at p, prow along f, scaled by s. */
const aim = (m, p, f, s = [1, 1, 1]) => {
  const F = norm(f),
    X = norm(cross([0, 1, 0], F)),
    U = cross(F, X);
  m.set(
    X[0] * s[0],
    U[0] * s[1],
    F[0] * s[2],
    p[0],
    X[1] * s[0],
    U[1] * s[1],
    F[1] * s[2],
    p[1],
    X[2] * s[0],
    U[2] * s[1],
    F[2] * s[2],
    p[2],
    0,
    0,
    0,
    1,
  );
};
const SKIFF = [
  [[0.2, -0.5], [0.7, -0.4], [1.3, 0.1], [1, 0.5], [0.2, 0.5], -3.4],
  [[0.2, -0.6], [0.8, -0.5], [1.5, 0.1], [1.1, 0.55], [0.2, 0.55], 0.4],
  [[0.2, -0.05], [0.25, -0.04], [0.32, 0.02], [0.26, 0.06], [0.2, 0.06], 4.4],
];
const skiff = (P) =>
  P.style({ color: 'cross' }, () => {
    // the fleet's smallest: two halves, two fins, one crystal
    P.mirror(() =>
      P.stone({ drift: [0.2, 0, 0] }, () =>
        skin(
          P,
          SKIFF.map((r) => r.slice(0, 5).map(([x, y]) => [x, y, r[5]])),
          { b: 0.07, glow: 0.6 },
        ),
      ),
    );
    P.mirror(() =>
      P.at({ p: [0.9, 0.7, -2], ry: PI / 2, rx: 0.4 }, () =>
        P.extrude(
          [
            [0, 0],
            [1.6, 0],
            [2.4, 1.9],
            [1.5, 1.6],
          ],
          { depth: 0.2, b: 0.04 },
        ),
      ),
    );
    P.diamond({ h: 1.3, w: 0.8, d: 2.6, y: 0.5, z: -0.2, color: 'cross', strength: 0.9 });
  });
const streak = (P) =>
  P.use('glow', { color: 'cross', strength: 1 }, () =>
    P.loft(
      oct(0.5),
      [
        [0.2, 0],
        [0, 0.08],
        [0.44, 1],
      ],
      { cap: [false, false] },
    ),
  );
const T0 = 40,
  GO = 26; // a departure every forty seconds; the crossing comes at GO
function traffic(A) {
  const loops = [
    [-78, 62, -40, 30, 30, 1],
    [-78, 66, -40, 36, 36, 1],
    [0, 15, -262, 34, 22, -1],
    [6, 54, -330, 56, 78, 1],
    [6, 59, -330, 60, 82, 1],
    [150, 20, -120, 34, 60, -1],
  ];
  A.mover('portus.skiff', skiff, loops.length, (i, t, m) => {
    const [x, y, z, a, b, s] = loops[i],
      w = (0.75 / sqrt(max(a, b))) * s,
      q = t * w + i * 2.1,
      e = 0.02 * s,
      P = (v) => [x + cos(v) * a, y + 3 * sin(v * 2 + i), z + sin(v) * b];
    aim(m, P(q), sub(P(q + e), P(q)));
  });
  // cargo glides from the yard to a hull
  A.mover('portus.crate', crate, 7, (i, t, m) => {
    const u = (t / 46 + i / 7) % 1,
      s = smooth(0, 0.05, u) * smooth(1, 0.95, u);
    m.makeScale(s, s, s);
    m.setPosition(lerp(76, 46, u), 7 + 15 * sin(PI * u) + 3 * u, lerp(-50, -150, smooth(0, 1, u)));
  });
  // the courier rises out of the mist, lines up with the axis, goes
  A.mover('portus.ship48', S48, 2, (i, t, m) => {
    const s = (t + (i * T0) / 2) % T0;
    if (s > GO) return false;
    const P = (v) => {
        // seventeen seconds on a curve, then straight on, faster and faster
        const q = clamp(v / 17),
          r = 1 - q,
          a = [r ** 3, 3 * r * r * q, 3 * r * q * q, q ** 3];
        if (v > 17) return [0, 30, max(-430 - 6 * (v - 17) - 0.19 * max(0, v - 18) ** 3, GATE[2] - 40)];
        return [0, 1, 2].map((c) => a[0] * [120, -200, -200][c] + a[1] * [60, -90, -260][c] + a[2] * [0, 30, -330][c] + a[3] * [0, 30, -430][c]);
      },
      k = smooth(GO - 0.9, GO, s);
    aim(m, P(s), sub(P(s + 0.05), P(s)), [1.1 - 0.5 * k, 1.1 - 0.5 * k, 1.1 + 3 * k]);
  });
  // and leaves a streak that thins out in three seconds
  A.mover('portus.streak', streak, 2, (i, t, m) => {
    const s = ((t + (i * T0) / 2) % T0) - GO;
    if (s < 0 || s > 3) return false;
    const w = 5 * (1 - s / 3) ** 2;
    m.set(w, 0, 0, 0, 0, 0, w, 30, 0, -2600 * smooth(0, 0.6, s), 0, GATE[2], 0, 0, 0, 1);
  });
}
