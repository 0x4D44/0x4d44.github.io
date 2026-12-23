// The Basilica and the Odeon: twin palaces that face the Forum from the south-east and the south-west.
// Five parts, as Paris would have it: pavilion, wing, centre, wing, pavilion; a drafted basement, a noble storey of coupled
// columns, an attic with statues, and over it crystal roofs that have come loose. One entablature runs round each palace.
// At the centre of the Basilica it bends up, into a giant arch: a hall of judgement listens. At the centre of the Odeon it
// bends out, into a bow: a hall of music speaks, and its pediment leaves the stage as a train of waves.
// The ring street, an edge of the tesseract, runs lengthwise through both: the crystal nave is its covered part.
// The backs are calmer: the flat order, a loggia of four columns, and over it the one round eye, turned to the outer pads.
import { ngon, oct, rect, inset2, ccw, COFFER, lerp, archShape, doorShape, arc, vec } from '../kit/solids.js';
import { ORDERS, ENTABLATURE } from '../kit/orders.js';

const { sin, cos, tan, asin, acos, atan2, PI, hypot, abs, max, min, round, sqrt } = Math,
  { add, sub, cross, norm, mix } = vec;

// --- the grid. Everything is counted in D: a bay is 6 D, centre and wings 18 D, pavilions 14 D
const D = 2.2,
  M = 6 * D,
  X1 = 9 * D,
  X2 = 27 * D,
  X3 = 41 * D,
  PX = 34 * D,
  PZ = 19.6;
const yF = 14.2,
  yC = 16.8,
  yE = yC + ORDERS.parted.h * D,
  yA = yE + ENTABLATURE.h * D,
  rise = ORDERS.parted.rise * D;
const Z0 = 19.2,
  BETA = (20.5 * PI) / 180,
  bow = (R, i) => [sin(i * BETA) * R, Z0 + cos(i * BETA) * R]; // the Odeon's bow
const BASE = { y: 2.1, h: 1.5, k: 3, m: 4 }; // basement: foot, course, courses below and above the springing
const ROOF = '#A3B6BC',
  NAVE = '#A8C6C0',
  KEY = '#8DBDB6',
  GLASS = '#93D2C6'; // crystal of the domes, the nave and the keystones; glazing

// --- plan lines, right half. G: face of the basement, E: axis of the columns
const PAV_G = [
    [X2, 28.4],
    [X2, 35],
    [X3, 35],
    [X3, 4.2],
    [84, 4.2],
  ],
  PAV_E = [
    [61.6, 26.4],
    [61.6, 32.8],
    [65.7, 32.8],
    [65.7, 30.6],
    [83.9, 30.6],
    [83.9, 32.8],
    [88, 32.8],
    [88, 6.4],
    [81, 6.4],
  ];
const OUT = 4.4,
  BACK_G = [
    [84, -4.2],
    [X3, -4.2],
    [X3, -35],
    [X2, -35],
    [X2, -28.4],
    [21.9, -28.4],
    [21.9, -28.4 - OUT],
  ],
  BACK_E = [
    [81, -6.4],
    [88, -6.4],
    [88, -32.8],
    [61.6, -32.8],
    [61.6, -26.4],
    [X1, -26.4],
    [X1, -26.4 - OUT],
  ];
const other = (h) => h.map(([x, z]) => [-x, z]).reverse(),
  front = (h) => [...other(h), ...h],
  back = (h) => [...h, ...other(h)];

// ==================================================================== tools
/** A shared shape that keeps what place() would lose: the drift of the stone it stands on, and its winding in a mirrored frame. */
const put = (A, key, t, drift, shape) =>
  A.at(t, () => {
    const f = A.flip,
      S = f ? { s: [-1, 1, 1] } : {};
    A.at(S, () =>
      A.place(`palace.${key}.${drift.map((v) => round(v * 100))}${f ? 'm' : ''}`, (Q) => Q.at(S, () => Q.stone({ drift }, () => shape(Q)))),
    );
  });
const still = [0, 0, 0];
const box = (Q, x0, x1, y0, y1, z0, z1, o) =>
  Q.hexa(
    [
      [x0, y0, z1],
      [x1, y0, z1],
      [x1, y0, z0],
      [x0, y0, z0],
    ],
    [
      [x0, y1, z1],
      [x1, y1, z1],
      [x1, y1, z0],
      [x0, y1, z0],
    ],
    { b: 0.12, ...o },
  );
/** Any loop [[x,y]..] as a slab against a wall: face, bevels and returns, no back. */
function plate(Q, loop, z0, z1, b = 0.12, { panel, sides = true, back = false, ...o } = {}) {
  const n = loop.length,
    I = b ? inset2(loop, b) : loop,
    at = (p, z) => p.map(([x, y]) => [x, y, z]),
    A = at(loop, z0),
    B = at(loop, z1 - b),
    C = at(I, z1);
  if (panel) Q.panel(C, panel);
  else Q.cap(C, I, { block: undefined, ...o });
  if (back) Q.cap(A.slice().reverse(), loop.slice().reverse(), { ao: 0.6 });
  for (let i = 0; i < n; i++) {
    const j = (i + 1) % n;
    if (sides === true || (sides && sides.includes(i))) Q.face([A[i], A[j], B[j], B[i]]);
    if (b) Q.face([B[i], B[j], C[j], C[i]], { edge: 1, block: 0 });
  }
}
const slab = (Q, x0, x1, y0, y1, z0, z1, { b = 0.12, ...o } = {}) =>
  plate(
    Q,
    [
      [x0, y0],
      [x1, y0],
      [x1, y1],
      [x0, y1],
    ],
    z0,
    z1,
    b,
    o,
  );
/** What is left of an opening's surround when the opening is taken out: both loops start with their two lower corners. */
const surround = (o, i) => [...o.slice(1), o[0], i[0], ...i.slice(1).reverse()];
const ccw2 = (p) => ccw(p).slice();
/** A thin blade of stone: a flat outline f, t thick to either side, all its arrises bright. */
function slat(Q, f, t, edge = 0.8) {
  const at = (z) => f.map(([x, y]) => [x, y, z]),
    P = at(t),
    B = at(-t);
  Q.cap(P, f);
  Q.cap(B.slice().reverse(), f.map(([x, y]) => [-x, y]).reverse());
  f.forEach((_, i) => {
    const j = (i + 1) % f.length;
    Q.face([B[i], B[j], P[j], P[i]], { edge });
  });
}
/** A moulding swept through stations: at(k, out, y) -> [x,y,z] for k = 0..n; sec [[out, y]..] as for beam(). */
function sweep(A, sec, n, at, { edges = [], caps = true, glow, skip = -1 } = {}) {
  const S = ccw(sec),
    m = S.length,
    rev = S !== sec,
    E = (j) => (rev ? edges[(2 * m - 2 - j) % m] : edges[j]),
    R = [];
  for (let k = 0; k <= n; k++) R.push(S.map(([o, y]) => at(k, o, y)));
  for (let k = 0; k < n; k++)
    for (let j = 0; j < m; j++)
      if (j !== skip) {
        const i = (j + 1) % m;
        A.face([R[k][j], R[k + 1][j], R[k + 1][i], R[k][i]], { edge: E(j), glow });
      }
  if (caps) {
    A.cap(R[0], S, { glow });
    A.cap(R[n].slice().reverse(), S.map(([o, y]) => [-o, y]).reverse(), { glow });
  }
}
/** One stone of a rib: a bar between two stations with its two outer arrises cut. at(k, side, out). */
const rib = (A, w, r0, r1, at, c = 0.22) =>
  A.detail
    ? sweep(
        A,
        [
          [-w, r0],
          [w, r0],
          [w, r1 - c],
          [w - c, r1],
          [-w + c, r1],
          [-w, r1 - c],
        ],
        1,
        at,
        { edges: [0, 0, 1, 0, 1, 0], glow: 0.18 },
      )
    : sweep(
        A,
        [
          [-w, r0],
          [w, r0],
          [w - c, r1],
          [-w + c, r1],
        ],
        1,
        at,
        { edges: [0, 0.4, 0, 0.4], caps: false },
      );
/** A pane of crystal cut like a gem: a bright girdle and four facets that meet off centre, each pane in its own way. L: four corners seen from outside. */
function gem(A, L, t, k, seed, fine = A.detail > 0, loose = 0.45) {
  const R = (i) => {
    const v = sin(seed * 12.9898 + i * 78.233) * 43758.5453;
    return v - Math.floor(v) - 0.5;
  };
  const N = norm(cross(sub(L[2], L[0]), sub(L[3], L[1]))),
    a = R(3) * loose,
    c = R(4) * loose;
  L = L.map((p, i) => add(p, N, (i === 1 || i === 2 ? a : -a) + (i > 1 ? c : -c))); // it sits a little loose in its frame
  const C = [0, 1, 2].map((c) => (L[0][c] + L[1][c] + L[2][c] + L[3][c]) / 4),
    I = fine ? L.map((p) => add(mix(p, C, 0.09), N, 0.12)) : L,
    B = L.map((p) => add(p, N, -t)),
    top = add(add(add(C, N, k * (1 + 1.2 * R(2))), sub(L[1], L[0]), R(0) * 0.6), sub(L[3], L[0]), R(1) * 0.6);
  // the facets are ground a little round along their base, so that the sun draws a streak on them and not a white sheet
  const lens = (p) => {
    const u = norm(sub(p[1], p[0])),
      n = norm(cross(u, sub(p[2], p[0]))),
      s = p.map((q) => u[0] * q[0] + u[1] * q[1] + u[2] * q[2]),
      m = (s[0] + s[1] + s[2]) / 3;
    return { normals: s.map((v) => add(n, u, (v - m) * 0.17)) };
  };
  if (fine || !A.detail) A.face(B.slice().reverse());
  for (let i = 0; i < 4; i++) {
    const j = (i + 1) % 4;
    A.face([B[i], B[j], L[j], L[i]]);
    if (fine) A.face([L[i], L[j], I[j], I[i]], { edge: [1, 1, 0, 0] });
    const f = [I[i], I[j], top];
    A.face(f, lens(f));
  }
}
/** Half a ring of stone in n straight lengths, moulded like an archivolt, sunk panels on its underside. Mirrored, it leaves the key out. */
function wave(A, r, t, d, a0, a1, n, drift) {
  const s = [
      [0, -0.5],
      [1, -0.5],
      [1, 0.2],
      [0.88, 0.34],
      [0.6, 0.34],
      [0.52, 0.5],
      [0.12, 0.5],
      [0, 0.4],
    ].map(([o, z]) => [r + o * t, z * d]),
    map = (q, a, z) => [cos(a) * q, sin(a) * q, z];
  for (let k = 0; k < n; k++) {
    const u = lerp(a0, a1, k / n) + 0.006,
      v = lerp(a0, a1, (k + 1) / n) - 0.006,
      m = (u + v) / 2;
    A.stone({ drift: [cos(m) * drift, rise + sin(m) * drift, 0] }, () => {
      sweep(A, s, 1, (e, q, z) => map(q, e ? v : u, z), { edges: [0, 0, 1, 0, 1, 0, 1, 0], skip: 7 });
      A.panel(
        [map(r, u, d * 0.4), map(r, v, d * 0.4), map(r, v, -d * 0.5), map(r, u, -d * 0.5)],
        A.detail ? [{ m: 0.14 * d, d: 0.045 * d }] : [{ m: 0, d: 0 }],
        { glow: 0.24 },
      );
    });
  }
}

// ==================================================================== shapes
/** The Parted column, one unit thick, with fewer rings on the shaft than the kit's (and a plain octagon for phones). */
const parted = (P) => {
  const hi = P.detail > 0,
    open = { cap: [false, false] },
    c = (r, a, b) =>
      P.use('glow', {}, () =>
        P.loft(
          hi ? oct(r) : rect(r * 1.8, r * 1.8),
          [
            [0, a],
            [0, b],
          ],
          open,
        ),
      );
  P.block(1.44, 0.17, 1.44, hi ? { c: 0.26, b: 0.025 } : { b: 0 });
  P.stone({ drift: [0, 0.03, 0] }, () =>
    P.loft(
      oct(0.62),
      hi
        ? [
            [0.03, 0.205, 0, 0.5],
            [0, 0.235, 1],
            [0, 0.29],
            [0.1, 0.345, 1],
            [0.035, 0.41, 1],
            [0.09, 0.475, 1, 0.8],
          ]
        : [
            [0, 0.21, 0, 0.4],
            [0, 0.3],
            [0.09, 0.47, 1],
          ],
      { cap: [false, true], capGlow: [0, 1] },
    ),
  );
  c(0.33, 0.47, 0.66);
  c(0.27, 7.01, 7.22);
  P.stone({ drift: [0, 0.17, 0] }, () => {
    // eight flutes; entasis in three lengths
    const g = ngon(8, 0.5),
      F = [];
    g.forEach((a, i) => {
      const b = g[(i + 1) % 8],
        q = (t, k) => [lerp(a[0], b[0], t) * k, lerp(a[1], b[1], t) * k];
      F.push(a, q(0.3, 0.92), q(0.7, 0.92));
    });
    P.loft(
      hi ? F : g,
      hi
        ? [
            [0.97, 0.647, 0, 1],
            [1, 0.68, 1, 0.75],
            [1, 1.02, 0, 0],
            [0.955, 4, 0, 0],
            [0.845, 6.66, 0, 0],
            [0.83, 7.02, 0, 1],
          ]
        : [
            [1, 0.65, 0, 1],
            [1, 1, 0, 0],
            [0.955, 4, 0, 0],
            [0.835, 7.02, 0, 0.8],
          ],
      { scale: true, ...open },
    );
  });
  P.stone({ drift: [0, 0.34, 0] }, () => {
    P.loft(
      oct(0.4),
      hi
        ? [
            [0.04, 7.19, 0, 1],
            [0, 7.22, 1, 0.8],
            [0, 7.29],
            [-0.06, 7.35, 1],
          ]
        : [
            [0, 7.19, 0, 1],
            [0, 7.35],
          ],
      { capGlow: [1, 0], cap: [true, false] },
    );
    const s = hi
      ? [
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
        ]
      : [
          [0.07, 0.5],
          [0.62, 0.5],
          [0.87, 0.28],
          [0.8, -0.12],
          [0.55, -0.1],
          [0.64, 0.18],
          [0.07, 0.31],
        ];
    P.mirror(() =>
      P.stone({ drift: [0.06, 0, 0] }, () =>
        P.extrude(
          s.map(([x, y]) => [x, y + 7.26]),
          { depth: 0.98, b: hi ? 0.035 : 0 },
        ),
      ),
    );
    if (hi) P.mirror(() => P.diamond({ h: 0.2, w: 0.15, d: 1.12, x: 0.6, y: 7.38, mat: 'glow', strength: 0.9 }));
    P.stone({ drift: [0, 0.02, 0] }, () => P.block(1.7, 0.16, 1.24, { y: 7.84, ...(hi ? { c: 0.2, b: 0.03 } : { b: 0 }) }));
  });
};
const column = (A, x, z) => put(A, 'column', { p: [x, yC, z], s: D }, still, parted);

// --- the basement: drafted courses, and arches whose voussoirs are cut to the courses, so that wall and arch are one bond
const ray = (i, r, b) => (i ? (i * b.h) / tan((i * PI) / (2 * b.m + 1)) : r); // where joint i of the arch meets course line i
const bond = (i, r, b) => max(ray(i, r, b), ray(i + 1, r, b)) + 0.55 + (i % 2) * 0.5; // how far voussoir i reaches into the wall
const jamb = (j, r, b) => (j < b.k ? r : bond(j - b.k, r, b));
/** One drafted stone. Its sides are left out, the joints are too narrow to show them; sides: those that line an opening. */
const ashlar = (Q, loop, drift = [0, 0, 0.3], sides = false) => {
  const x = loop.map((p) => p[0]),
    w = max(...x) - min(...x) - 0.1;
  Q.stone({ drift }, () => plate(Q, inset2(loop, 0.05), -1.25, 0, min(0.16, w * 0.3), { sides }));
};
/** Courses between two ragged edges x0(j) and x1(j), in broken bond. */
function courses(Q, x0, x1, b = BASE, long = 5.6, free = 0, ext = [0, free === 1 ? 1.92 : 0]) {
  const top = b.y + (b.k + b.m) * b.h,
    z = Q.detail ? -1.2 : 0;
  let lo = 1e9,
    hi = -1e9;
  for (let j = 0; j < b.k + b.m; j++) {
    const a = x0(j),
      c = x1(j),
      n = max(1, round((c - a) / long)),
      y = b.y + j * b.h,
      s = [a];
    lo = min(lo, a);
    hi = max(hi, c);
    if (!Q.detail || c - a < 0.35) continue;
    if (n === 1 && c - a > 3.2 && j % 2) s.push(lerp(a, c, 0.42));
    for (let i = 1; i < n + (n > 1 ? j % 2 : 0); i++) s.push(lerp(a, c, j % 2 ? (i - 0.5) / n : i / n));
    s.push(c);
    for (let i = 1; i < s.length; i++)
      ashlar(
        Q,
        [
          [s[i - 1], y],
          [s[i], y],
          [s[i], y + b.h],
          [s[i - 1], y + b.h],
        ],
        [0, 0.02 * j, 0.25 + 0.06 * ((i * 7 + j * 5) % 3)],
        [...(free & 1 && i === 1 ? [3] : []), ...(free & 2 && i === s.length - 1 && j < b.k ? [1] : [])],
      );
  }
  Q.style(Q.detail ? { glow: 0.2, ao: 0.6 } : { block: 15 }, () =>
    Q.quad([lo - ext[0], b.y - 0.1, z], [hi + ext[1], b.y - 0.1, z], [hi + ext[1], top, z], [lo - ext[0], top, z]),
  );
}
/** One arched opening: voussoirs a crossettes, crystal key, a second order behind, glazing of hard light deep in the reveal. */
const opening =
  (r, b = BASE, { door = false, half = M / 2, plain = false, wicket = false } = {}) =>
  (Q) => {
    const ys = b.y + b.k * b.h,
      st = PI / (2 * b.m + 1),
      top = b.m * b.h,
      q = r - 0.42,
      hi = Q.detail > 0;
    if (hi)
      Q.at({ p: [0, ys, 0] }, () =>
        Q.mirror(() => {
          for (let i = 0; i < b.m; i++) {
            const a = i * st,
              c = a + st,
              X = bond(i, r, b),
              y0 = i * b.h,
              y1 = y0 + b.h,
              p = [[cos(a) * r, sin(a) * r], ...(i ? [[ray(i, r, b), y0]] : []), [X, y0], [X, y1], [ray(i + 1, r, b), y1], [cos(c) * r, sin(c) * r]];
            ashlar(Q, p, [0.12 * cos(a + st / 2), 0.16 * sin(a + st / 2), 0.3], [p.length - 1]);
          }
        }),
      );
    else
      Q.style({ block: 15 }, () =>
        Q.extrude(
          [
            [-half, b.y],
            [half, b.y],
            [half, ys + top],
            [-half, ys + top],
          ],
          { depth: 1.2, z0: -1.2, b: 0, back: false, holes: [archShape(r * 2, b.k * b.h, { y: b.y + 0.02, n: 6 })] },
        ),
      );
    const kx = cos(b.m * st) * r * 0.94,
      ky = ys + sin(b.m * st) * r - 0.35,
      tx = ray(b.m, r, b) * 1.08,
      ty = ys + top + 0.12;
    Q.stone({ drift: [0, 0.3, 0.6] }, () =>
      Q.use('crystal', { color: KEY, strength: 0.18 }, () =>
        gem(
          Q,
          [
            [-kx, ky, 0.4],
            [kx, ky, 0.4],
            [tx, ty, 0.4],
            [-tx, ty, 0.4],
          ],
          1.5,
          0.3,
          r * 7,
          hi,
          0,
        ),
      ),
    );
    const w = half - 0.05,
      y0 = door ? 0 : b.y - 0.1;
    if (hi)
      Q.style({ glow: 0.2 }, () =>
        Q.extrude(
          [
            [-w, y0],
            [w, y0],
            [w, ys + top],
            [-w, ys + top],
          ],
          { depth: 1.5, z0: -2.75, b: 0, back: false, holes: [archShape(q * 2, door ? ys - 0.02 : b.k * b.h, { y: door ? 0.02 : b.y, n: 10 })] },
        ),
      );
    if (door) return;
    Q.lightPane(
      archShape(q * 2, b.k * b.h, { y: b.y, n: hi ? 10 : 5 }).map(([x, y]) => [x, y, hi ? -2.3 : -0.9]),
      { color: GLASS, strength: 0.34, border: 0.25 },
    );
    if (hi) {
      for (const x of [-q * 0.36, q * 0.36]) post(Q, x, 0.16, b.y, ys + sqrt(q * q - x * x), -2.25);
      Q.beam(
        [
          [-2.25, ys - 0.2],
          [-1.9, ys - 0.12],
          [-1.9, ys + 0.12],
          [-2.25, ys + 0.2],
        ],
        -q,
        q,
        { caps: false },
      );
      if (wicket) plate(Q, surround(doorShape(2.1, 3.5, { y: b.y - 0.1, c: 0.45 }), doorShape(1.4, 3, { y: b.y - 0.1, c: 0.32 })), -2.3, -1.75, 0.06);
      else if (!plain) slab(Q, -q, q, b.y, b.y + 0.95, -2.3, -1.7, { b: 0.08, panel: [{ m: 0.2, c: 0.25, d: 0.1 }] });
    }
    Q.style({ ao: 0.3, glow: 0.2, block: 0 }, () => Q.quad([-q, b.y, -4], [q, b.y, -4], [q, ys + q, -4], [-q, ys + q, -4]));
  };
/** An upright of a window: three faces, splayed. w: half its width, z: where it stands. */
const post = (Q, x, w, y0, y1, z) => {
  const k = w * 0.62,
    f = z + w * 1.9;
  Q.quad([x - k, y0, f], [x + k, y0, f], [x + k, y1, f], [x - k, y1, f], { edge: 0.4 });
  Q.quad([x - w, y0, z], [x - k, y0, f], [x - k, y1, f], [x - w, y1, z]);
  Q.quad([x + k, y0, f], [x + w, y0, z], [x + w, y1, z], [x + k, y1, f]);
};
const pier =
  (r, b = BASE) =>
  (Q) => {
    if (Q.detail)
      courses(
        Q,
        (j) => jamb(j, r, b) - M / 2,
        (j) => M / 2 - jamb(j, r, b),
        b,
        9,
        3,
      );
  };
/** Corner stones: only what is seen of them, the two faces and the cut arris between. */
const quoin = (Q) => {
  for (const [y0, y1, w] of Q.detail
    ? [
        [2.15, 5.05, 3.5],
        [5.15, 8.05, 3.2],
        [8.15, 11.05, 3.5],
        [11.15, 12.6, 3.2],
      ]
    : [[2.15, 12.6, 3.4]])
    Q.stone({ drift: [0.2, 0, 0.2] }, () => {
      const P = [
          [0.12 - w, -0.12],
          [-0.63, -0.12],
          [0.12, 0.63],
          [0.12, w - 0.12],
          [0.12 - w, w - 0.12],
        ],
        R = [
          [0.16, y0],
          [0, y0 + 0.16],
          [0, y1 - 0.16],
          [0.16, y1],
        ].map(([d, y]) => inset2(P, d).map(([x, z]) => [x, y, -z]));
      for (let j = 0; j < 3; j++)
        for (let i = 0; i < 3; i++) if (Q.detail || j === 1) Q.face([R[j][i], R[j][i + 1], R[j + 1][i + 1], R[j + 1][i]], { edge: j === 1 ? 0 : 1 });
    });
};

// --- the noble storey
/** Wall with a tall window and an octagonal eye over it. xl, xr: where the wall ends, seen from the middle of the window; w: its width. */
const noble =
  (xl, xr, { w = 5.4, plain = false } = {}) =>
  (Q) => {
    const hi = Q.detail > 0,
      h = w / 2,
      c = w * 0.24,
      e = min(1.45, w * 0.3),
      win = () => doorShape(w, 11.6, { y: 14.95, c }),
      eye = (r) => ccw2(oct(r).map(([x, y]) => [x, y + 30.6])),
      stone = (fn) => Q.stone({ drift: [0, 0.05, 0.35] }, fn);
    Q.style({ block: 28, glow: 0.04 }, () =>
      Q.extrude(
        [
          [xl + 0.06, yF],
          [xr - 0.06, yF],
          [xr - 0.06, yE],
          [xl + 0.06, yE],
        ],
        { depth: 1, z0: -1, b: hi && !plain ? 0.12 : 0, back: false, holes: [win(), eye(e)] },
      ),
    );
    if (hi) {
      stone(() => plate(Q, surround(doorShape(w + 1.7, 12.3, { y: 15, c: c + 0.45 }), doorShape(w + 0.1, 11.55, { y: 15, c })), 0.06, 0.56));
      stone(() => slab(Q, -h - 1.1, h + 1.1, 14.25, 14.9, 0.06, 0.8, { b: 0.1 }));
      stone(() =>
        Q.beam(
          [
            [0.06, 27.55],
            [0.5, 27.6],
            [1.05, 28],
            [1.05, 28.35],
            [0.06, 28.6],
          ],
          -h - 1.4,
          h + 1.4,
          { edges: [0, 1, 0, 0, 0] },
        ),
      );
      if (!plain) stone(() => Q.extrude(eye(e + 0.6), { depth: 0.4, z0: 0.06, b: 0.1, back: false, holes: [eye(e + 0.05)] }));
      for (const x of [-w * 0.18, w * 0.18]) post(Q, x, 0.14, 14.95, 26.5, -0.7);
      for (const y of [18.9, 22.9])
        Q.beam(
          [
            [-0.7, y - 0.14],
            [-0.45, y - 0.08],
            [-0.45, y + 0.08],
            [-0.7, y + 0.14],
          ],
          -h,
          h,
          { caps: false },
        );
    }
    Q.lightPane(
      win().map(([x, y]) => [x, y, -0.75]),
      { color: GLASS, strength: 0.34, border: 0.25 },
    );
    Q.lightPane(
      eye(e).map(([x, y]) => [x, y, -0.6]),
      { color: GLASS, strength: 0.42, border: 0.2 },
    );
    Q.style({ ao: 0.3, glow: 0.2 }, () => Q.quad([-h, yF, -2.2], [h, yF, -2.2], [h, 32.4, -2.2], [-h, 32.4, -2.2]));
  };
/** A facing slab that hovers off the wall behind the columns, scored with the pattern that never repeats. */
const mantle = (Q) =>
  slab(Q, -2.15, 2.15, 17.2, 31.6, 0.4, 1, {
    b: 0.14,
    panel: [
      { m: 0.42, c: Q.detail ? 0.6 : 0, d: 0.18 },
      { m: 0.35, d: -0.08, fret: 1.15, lit: 0.1 },
    ],
  });
/** Flat Parted order for backs and sides: plinth, a hovering shaft, a pair of arms, abacus. */
const pilaster = (Q) => {
  const hi = Q.detail > 0,
    b = hi ? 0.12 : 0;
  slab(Q, -1.45, 1.45, yF + 0.1, yC + 0.1, 0.2, 1.35, { b });
  Q.stone({ drift: [0, 0.17 * D, 0.4] }, () =>
    slab(Q, -1, 1, yC + 0.5, yE - 2.2, 0.3, 0.95, { b, panel: hi ? [{ m: 0.3, c: 0.35, d: 0.14 }] : null }),
  );
  Q.stone({ drift: [0, rise, 0.1] }, () => {
    if (hi)
      Q.mirror(() =>
        plate(
          Q,
          ccw2([
            [0.1, yE - 0.55],
            [1.3, yE - 0.55],
            [1.8, yE - 0.95],
            [1.72, yE - 1.75],
            [1.25, yE - 1.7],
            [1.35, yE - 1.25],
            [0.1, yE - 1],
          ]),
          0.3,
          1.1,
          0,
          { edge: 0.15 },
        ),
      );
    slab(Q, -1.85, 1.85, yE - (hi ? 0.42 : 1.6), yE - 0.06, 0.2, 1.3, { b: hi ? 0.07 : 0 });
  });
};
const ped = (w) => (Q) => {
  const hi = Q.detail > 0;
  Q.use('glow', { strength: 0.35 }, () =>
    Q.loft(
      rect(w - 0.9, 2.5),
      [
        [0, 13.95],
        [0, 14.4],
      ],
      { cap: [false, false] },
    ),
  );
  slab(Q, -w / 2, w / 2, 14.35, yC - 0.05, -1.7, 1.7, {
    b: hi ? 0.14 : 0,
    panel: [{ m: 0.32, c: hi ? 0.4 : 0, d: 0.16 }, ...(hi ? [{ m: 0.3, d: -0.06 }] : [])],
  });
};
/** Balustrade 5.4 m long and 2.45 m high, standing on y = 0: a panelled foot, balusters cut as diamonds, a hovering rail. */
const rail = (Q) => {
  const hi = Q.detail > 0;
  box(Q, -2.7, 2.7, 0.05, hi ? 1.05 : 1.95, -0.45, 0.45, { b: 0, panel: { front: [{ m: 0.24, c: hi ? 0.25 : 0, d: 0.1 }] } });
  if (hi)
    for (let i = 0; i < 5; i++)
      Q.loft(
        [
          [-0.32, 0],
          [0, 0.32],
          [0.32, 0],
          [0, -0.32],
        ].map(([x, z]) => [x + (i - 2) * 1.04, z]),
        [
          [0.17, 1.1],
          [0, 1.4],
          [0.16, 2],
        ],
        { cap: [false, false] },
      );
  Q.stone({ drift: [0, 0.12, 0] }, () => box(Q, -2.7, 2.7, 2.05, 2.45, -0.5, 0.5, { b: hi ? 0.08 : 0 }));
};
/** A post in the parapet of the roof terrace, a crystal hovering over it. */
const pin = (Q) => {
  box(Q, -1.35, 1.35, yA + 0.2, yA + 3.3, -1.1, 1.1, { b: Q.detail ? 0.14 : 0, panel: { front: [{ m: 0.3, c: Q.detail ? 0.4 : 0, d: 0.16 }] } });
  Q.stone({ drift: [0, 0.4, 0] }, () => Q.crystal({ h: 2.4, r: 0.6, y: yA + 3.6, n: 5, strength: 0.5, skew: 0.04 }));
};
/** Three prisms, seen from the front and from below only. */
const triglyph = (Q) => {
  const w = Q.detail ? 0.15 : 0.45,
    i = w - 0.07,
    h = 1.1,
    z = 0.3,
    e = { edge: 0.6 };
  for (const x of Q.detail ? [-0.33, 0, 0.33] : [0]) {
    Q.quad([x - i, 0, z], [x + i, 0, z], [x + i, h, z], [x - i, h, z]);
    Q.quad([x - w, 0, 0], [x + w, 0, 0], [x + i, 0, z], [x - i, 0, z], { glow: 0.5 });
    Q.quad([x - w, 0, 0], [x - i, 0, z], [x - i, h, z], [x - w, h, 0], e);
    Q.quad([x + i, 0, z], [x + w, 0, 0], [x + w, h, 0], [x + i, h, z], e);
  }
};
const modillion = (Q) => box(Q, -0.24, 0.24, 0, 0.42, 0, 0.8, { b: 0, skip: [2] });

// --- what stands on it
/** A winged figure, one unit high: pleated skirt in two drums, slats for wings, a crystal where the face would be. */
const nike = (Q) => {
  const hi = Q.detail > 0,
    k = hi ? 12 : 8,
    pleat = ngon(k, 1).map(([x, z], i) => (i % 2 ? [x * 0.78, z * 0.78] : [x, z]));
  const skirt = (a, b, r0, r1) =>
    Q.loft(
      pleat,
      [
        [r0, a],
        [lerp(r0, r1, 0.55) * 0.94, lerp(a, b, 0.5)],
        [r1, b],
      ],
      { scale: true, cap: [false, hi] },
    );
  skirt(0, 0.29, 0.2, 0.105);
  Q.stone({ drift: [0, 0.02, 0] }, () => skirt(0.302, 0.47, 0.115, 0.062));
  Q.stone({ drift: [0, 0.05, 0] }, () =>
    Q.hexa(
      [
        [-0.056, 0.485, 0.055],
        [0.056, 0.485, 0.055],
        [0.05, 0.485, -0.035],
        [-0.05, 0.485, -0.035],
      ],
      [
        [-0.105, 0.66, 0.1],
        [0.105, 0.66, 0.1],
        [0.095, 0.67, -0.025],
        [-0.095, 0.67, -0.025],
      ],
      { b: hi ? 0.014 : 0 },
    ),
  );
  Q.stone({ drift: [0, 0.1, 0] }, () => Q.diamond({ h: 0.15, w: 0.085, d: 0.085, y: 0.8, z: 0.05 }));
  const n = hi ? 7 : 4;
  Q.mirror(() => {
    for (let i = 0; i < n; i++) {
      const t = i / (n - 1),
        a = lerp(1.3, -0.1, t),
        L = lerp(0.74, 0.32, t ** 1.3),
        w = lerp(0.094, 0.066, t) * (hi ? 1 : 1.4);
      Q.stone({ drift: [0.05 * cos(a) + 0.02, 0.05 * sin(a) + 0.02, -0.02] }, () =>
        Q.at({ p: [0.1 + 0.012 * i, 0.64 - 0.02 * i, -0.05 - 0.014 * i], rz: a, ry: 0.25, order: 'YXZ' }, () =>
          slat(
            Q,
            [
              [0.02, -w * 0.3],
              [L * 0.6, -w * 0.6],
              [L, w * 0.1],
              [L * 0.8, w * 0.42],
              [0.02, w * 0.34],
            ],
            0.013,
          ),
        ),
      );
    }
  });
};
const statue = (A, x, y, z, h, lift) => put(A, 'nike', { p: [x, y, z], s: h }, [0, lift / h, 0], nike);
/** A blade: four stones, thin and tall, that lean away from the axis (+x) and end in a point. 27 m high, scored on both faces. */
const blade = (Q) => {
  const h = 27,
    w = 5.4,
    hi = Q.detail > 0,
    mid = (s) => 2.6 + 4.4 * s * s,
    hw = (s) => (w / 2) * (0.74 + 1.5 * s - 2.16 * s * s),
    cuts = [0, 0.3, 0.57, 0.81, 1],
    n = hi ? 3 : 1;
  for (let q = 0; q < 4; q++) {
    const s0 = cuts[q] + (q ? 0.011 : 0),
      R = [],
      L = [];
    for (let i = 0; i <= n; i++) {
      const s = lerp(s0, cuts[q + 1], i / n);
      R.push([mid(s) + hw(s), s * h]);
      L.push([mid(s) - hw(s), s * h]);
    }
    Q.stone({ drift: [0.18 * q, 0.5 * q, 0] }, () =>
      Q.extrude([...R, ...L.reverse()], {
        depth: 2 - 0.32 * q,
        b: hi ? (q < 3 ? 0.24 : 0.09) : 0,
        panel: q < 3 ? [{ m: 0.5 - 0.08 * q, d: 0.16, s: 0.16 }, ...(hi ? [{ m: 0.26, d: -0.06, fret: 0.78, lit: 0.09 }] : [])] : null,
      }),
    );
  }
};
const lamp = (Q) => {
  Q.block(1.6, 0.5, 1.6, { c: 0.35, b: Q.detail ? 0.06 : 0.01 });
  Q.stone({ drift: [0, 0.3, 0] }, () =>
    Q.loft(
      oct(0.52),
      [
        [0.06, 0.72, 0, 1],
        [0, 0.84, 1, 0.6],
        [0.2, 2.9],
        [0.02, 3.25, 1],
      ],
      { capGlow: [1, 1] },
    ),
  );
  Q.use('glow', { color: 'watch', strength: 0.5 }, () =>
    Q.loft(
      rect(0.5, 0.5),
      [
        [0, 0.5],
        [0, 0.74],
      ],
      { cap: [false, false] },
    ),
  );
  Q.stone({ drift: [0, 0.6, 0] }, () => Q.crystal({ h: 1.7, r: 0.42, y: 3.5, n: 5, color: 'watch', strength: 0.9, skew: 0.03 }));
};
/** A garland of linked diamonds of light, 3.6 m wide, hanging from the origin. */
const swag = (Q) => {
  for (let i = -4; i <= 4; i++)
    Q.diamond({ h: 0.66 - abs(i) * 0.05, w: 0.4 - abs(i) * 0.03, d: 0.2, x: i * 0.42, y: -1.25 + i * i * 0.075, mat: 'glow', strength: 0.42 });
};
const atticPanel = (Q) => {
  slab(Q, -2.5, 2.5, yA + 1.7, 44.9, 0.1, 0.55, { b: Q.detail ? 0.1 : 0, panel: [{ m: 0.4, c: Q.detail ? 0.6 : 0, d: 0.2 }] });
};
const statuePed = (Q) => {
  const hi = Q.detail > 0;
  box(Q, -2.9, 2.9, yA + 0.15, 45.2, -1.5, 1.5, {
    b: hi ? 0.16 : 0,
    panel: { front: [{ m: 0.5, c: 0.7, d: 0.22 }, ...(hi ? [{ m: 0.4, d: -0.08 }] : [])] },
  });
  box(Q, -3.2, 3.2, 45.4, 46, -1.8, 1.8, { b: hi ? 0.14 : 0 });
};
const wingPed = (Q) => {
  const hi = Q.detail > 0;
  box(Q, -3.1, 3.1, yA + 1.35, 44.2, -1.1, 1.1, {
    b: hi ? 0.14 : 0,
    panel: { front: [{ m: 0.4, c: 0.5, d: 0.2 }, ...(hi ? [{ m: 0.35, d: -0.08 }] : [])] },
  });
  box(Q, -3.4, 3.4, 44.35, 44.9, -1.4, 1.4, { b: hi ? 0.12 : 0 });
};
const soffit = (Q) =>
  Q.panel(
    [
      [-6.3, yE + 0.35, -1.75],
      [6.3, yE + 0.35, -1.75],
      [6.3, yE + 0.35, 1.75],
      [-6.3, yE + 0.35, 1.75],
    ],
    Q.detail ? COFFER(3, { light: 0.5 }) : [{ m: 0.4, d: 0.2, line: 0.5 }],
  );
const parapet = (Q) => {
  const b = Q.detail ? 0.12 : 0;
  slab(Q, -6.5, 6.5, yA + 0.15, yA + 1.1, -1.5, 0.45, { b: 0 });
  slab(Q, -5.2, 5.2, yA + 1.3, 43.6, -1.1, 0.2, { b, panel: b ? [{ m: 0.4, c: 0.6, d: 0.2 }] : null });
  box(Q, -6.5, 6.5, 43.8, 44.4, -1.4, 0.5, { b });
};

// ==================================================================== roofs
/** One of the four small blades on top of a dome, in two stones. */
const petals = (A) =>
  [
    [
      [0.3, 0],
      [1.6, 0],
      [2.05, 1.4],
      [2.2, 2.8],
      [0.62, 2.8],
    ],
    [
      [0.64, 2.94],
      [2.21, 2.94],
      [2.15, 4.6],
      [1.75, 6.1],
      [1.05, 7],
      [0.9, 5],
    ],
  ].forEach((f, i) => A.stone({ drift: [0.25 * i, 0.3 * i, 0] }, () => slat(A, f, 0.4 - 0.08 * i, 0.7)));
/** A round window in the foot of a dome: a stone frame about an octagon of light, under two short raking stones. */
const dormer = (Q) => {
  const hi = Q.detail > 0,
    b = hi ? 0.14 : 0,
    o = (r) => ccw2(oct(r).map(([x, y]) => [x, y + 3])),
    P = [
      [-3.9, 0.1],
      [3.9, 0.1],
      [3.9, 4.2],
      [2.6, 6],
      [-2.6, 6],
      [-3.9, 4.2],
    ];
  Q.extrude(P, { depth: 2.6, z0: -2.6, b, back: false, holes: [o(2)] });
  Q.lightPane(
    o(2).map(([x, y]) => [x, y, -0.9]),
    { color: GLASS, strength: 0.44, border: 0.25 },
  );
  if (hi) {
    Q.stone({ drift: [0, 0, 0.4] }, () => Q.extrude(o(2.6), { depth: 0.4, z0: 0.06, b: 0.1, back: false, holes: [o(2.05)] }));
    for (const x of [-0.7, 0.7]) post(Q, x, 0.12, 1.2, 4.8, -0.85);
  }
  Q.mirror(() =>
    Q.stone({ drift: [0.2, 0.3, 0.2] }, () =>
      Q.at({ p: [4.7, 5.1, 0], rz: -0.52 }, () =>
        Q.beam(
          [
            [-1.6, 0],
            [0.5, 0.05],
            [0.9, 0.5],
            [0.9, 0.85],
            [-1.6, 0.95],
          ],
          -4.7,
          0,
          { edges: [0, 1, 0, 0, 0] },
        ),
      ),
    ),
  );
};
/** Pavilion mansard: a square dome of crystal between stone ribs. b: half its side, h: height, show: the finer front ones. */
function mansard(A, y0, b, h, show) {
  const fine = show && A.detail > 0,
    n = A.detail ? 4 : 3,
    c = 2.6,
    ph = (j) => 0.02 + (j * 1.3) / n,
    half = (p) => c + (b - c) * cos(p),
    S = (p) => y0 + h * sin(p),
    nrm = (p) => {
      const y = (b - c) * sin(p),
        z = h * cos(p),
        l = hypot(y, z);
      return [y / l, z / l];
    };
  const out = [0, 0.25, 0.7, 1.7],
    u = [-1, -0.37, 0.37, 1];
  A.around(4, (side) => {
    for (let j = 0; j < n; j++) {
      const p0 = ph(j) + 0.02,
        p1 = ph(j + 1) - 0.02,
        a = nrm((p0 + p1) / 2),
        e = out[j],
        z0 = half(p0) + a[1] * e,
        z1 = half(p1) + a[1] * e,
        y = [S(p0) + a[0] * e, S(p1) + a[0] * e];
      for (let i = 0; i < 3; i++) {
        if (show && !j && i === 1 && side < 2) continue;
        const g0 = i ? 0.62 : 0.85,
          g1 = i < 2 ? 0.62 : 0.85,
          x = (p, k, g) => u[k] * half(p) + g;
        A.stone({ drift: [(i - 1) * 0.25, a[0] * (0.5 + j * 0.5), a[1] * (0.5 + j * 0.5)] }, () =>
          A.use('crystal', { color: ROOF, strength: 0.26 }, () =>
            gem(
              A,
              [
                [x(p0, i, g0), y[0], z0],
                [x(p0, i + 1, -g1), y[0], z0],
                [x(p1, i + 1, -g1), y[1], z1],
                [x(p1, i, g0), y[1], z1],
              ],
              0.6,
              0.95,
              side * 16 + j * 4 + i + b,
              fine,
            ),
          ),
        );
      }
    }
    const ribs = (rad, x, w, d0, d1) => {
      for (let j = 0; j < n; j++)
        A.stone({ drift: [0, 0.1 * j, 0.12 * j] }, () =>
          rib(
            A,
            w,
            d0,
            d1,
            (k, s, d) => {
              const p = k ? ph(j + 1) - 0.008 : ph(j) + 0.008,
                q = nrm(p);
              return [x * half(p) + s, S(p) + q[0] * d, half(p) * rad + q[1] * d];
            },
            w * 0.35,
          ),
        );
    };
    if (show && side < 2) put(A, 'dormer', { p: [0, y0 + 0.15, half(ph(0)) + 0.9] }, [0, rise * 1.5, 0.6], dormer);
    A.at({ ry: PI / 4 }, () => ribs(Math.SQRT2, 0, 0.75, -1, 0.75));
    ribs(1, -0.37, 0.36, -0.5, 0.55);
    ribs(1, 0.37, 0.36, -0.5, 0.55);
    A.use('light', { color: 'stand', strength: 0.26 }, () => {
      for (let j = 0; j < n; j++) {
        const a = half(ph(j)) - 1,
          d = half(ph(j + 1)) - 1;
        A.quad([-a, S(ph(j)), a], [a, S(ph(j)), a], [d, S(ph(j + 1)), d], [-d, S(ph(j + 1)), d]);
      }
    });
  });
  const yt = S(ph(n));
  A.stone({ drift: [0, 1.6, 0] }, () => {
    A.block(9.4, 0.9, 9.4, { y: yt + 0.5, c: 1.6, b: 0.16, panelTop: fine ? COFFER(8, { light: 0.6 }) : null });
    A.block(7, 0.7, 7, { y: yt + 1.6, c: 1.3, b: 0.14 });
  });
  A.stone({ drift: [0, 1.9, 0] }, () => A.around(4, () => A.at({ ry: -PI / 2 }, () => petals(A)), { a0: PI / 4, r: 1.5, y: yt + 2.4 }));
  A.stone({ drift: [0, 2.6, 0] }, () => A.crystal({ h: 4.4, r: 0.9, y: yt + 2.8, color: 'stand', strength: 0.75, skew: 0.04 }));
}

/** The nave: a barrel of crystal on stone ribs, 106 m long, that opens along its crown. */
function vault(A) {
  const R = 20.4,
    y0 = 42.6,
    hi = A.detail > 0,
    n = hi ? 5 : 4,
    th = (j) => 0.03 + (j * 1.46) / n,
    up = hi ? [0, 0.15, 0.5, 1.5, 3.4] : [0, 0.3, 1, 3],
    P = (x, a, r) => [x, y0 + sin(a) * r, cos(a) * r];
  const ribs = [-4, -3.5, -2.5, -1.5, -0.5, 0.5, 1.5, 2.5, 3.5, 4].map((k) => k * M),
    swell = (x) => 0.3 + 0.7 * cos(((x / 56) * PI) / 2) ** 2;
  for (const ry of [0, PI])
    A.at({ ry }, () => {
      for (let q = 0; q < ribs.length - 1; q++) {
        const a = ribs[q] + 0.95,
          b = ribs[q + 1] - 0.95,
          m = hi && b - a > 8 ? 2 : 1;
        for (let i = 0; i < m; i++)
          for (let j = 0; j < n; j++) {
            const x0 = lerp(a, b, i / m) + (i ? 0.25 : 0),
              x1 = lerp(a, b, (i + 1) / m) - (i < m - 1 ? 0.25 : 0),
              t0 = th(j) + 0.014,
              t1 = th(j + 1) - 0.014,
              tm = (t0 + t1) / 2,
              e = up[j] * swell((x0 + x1) / 2) * (1 + 0.25 * sin(x0 * 1.7 + j)),
              r = R + 0.5 + e;
            A.stone({ drift: [0, sin(tm) * (0.5 + 0.5 * j), cos(tm) * (0.5 + 0.5 * j)] }, () =>
              A.use('crystal', { color: NAVE, strength: 0.24 }, () =>
                gem(A, [P(x0, t0, r), P(x1, t0, r), P(x1, t1, r), P(x0, t1, r)], 0.6, 1, x0 + j * 7 + ry * 40),
              ),
            );
          }
      }
      for (const x of ribs)
        for (let j = 0; j < n; j++) {
          const end = abs(x) > 50,
            e = j === n - 1 ? 0.5 : 0;
          A.stone({ drift: [0, sin(th(j)) * 0.1 * j, cos(th(j)) * 0.1 * j] }, () =>
            rib(A, end ? 0.85 : 0.62, R - 0.5 + e, R + (end ? 1.9 : 1.35) + e, (k, s, r) => P(x + s, k ? th(j + 1) - 0.008 : th(j) + 0.008, r)),
          );
        }
      A.use('light', { color: 'stand', strength: 0.3 }, () => {
        for (let j = 0; j < 8; j++) {
          const a = lerp(0.03, 1.5, j / 8),
            b = lerp(0.03, 1.5, (j + 1) / 8);
          A.quad(P(-52, a, R - 0.7), P(52, a, R - 0.7), P(52, b, R - 0.7), P(-52, b, R - 0.7), { edge: j === 7 ? [0, 0, 1, 1] : 0 });
        }
      });
      A.at({ p: [52.3, y0, 0], ry: PI / 2 }, () => thermal(A, 19.6)); // the glazed ends
    });
}
/** A thermal window: half a disc of light divided by two piers, as in the baths of Rome. Centre of the disc at the origin. */
function thermal(A, r, s = 0.36) {
  const x0 = r * 0.33,
    w = r * 0.032;
  A.lightPane(
    arc(0, 0, r, 0.02, PI - 0.02, A.detail ? 14 : 8).map(([x, y]) => [x, y, 0]),
    { color: GLASS, strength: s, border: r * 0.025 },
  );
  for (const x of [-x0, x0]) post(A, x, w, 0, sqrt(r * r * 1.02 - x * x), -0.1);
  const y = r * 0.44,
    l = sqrt(r * r - y * y);
  A.beam(
    [
      [-0.1, y - w * 0.6],
      [w, y - w * 0.4],
      [w, y + w * 0.4],
      [-0.1, y + w * 0.6],
    ],
    -l,
    l,
    { caps: false },
  );
}
/** A split gable: raking cornices in three lengths, roof plates behind them, and the diamond that hangs in the gap. */
function gable(A, { w, y, z, d, depth, split = 0.2, diamond = true }) {
  const half = w / 2,
    a = PI / 8,
    W = ((half / cos(a)) * (1 - split)) / 3,
    sec = [
      [-1.1, 0.05],
      [0.5, 0.05],
      [0.55, 0.1],
      [0.55, 0.32],
      [0.92, 0.36],
      [0.95, 0.4],
      [0.95, 0.58],
      [1.1, 0.76],
      [1.1, 0.84],
      [-1.1, 0.84],
    ].map(([o, h]) => [o * d, h * d]);
  A.at({ p: [0, y, z] }, () => {
    A.mirror(() =>
      A.at({ p: [half, 0, 0], rz: -a }, () => {
        for (let i = 0; i < 3; i++)
          A.stone({ drift: [0, 0.1 * d * (i + 1), 0] }, () =>
            A.at({ p: [0, 0.13 * d * i, 0] }, () => {
              const x0 = -(i + 1) * W + 0.09 * d,
                x1 = -i * W;
              A.beam(sec, x0, x1, { edges: [0, 1, 0, 1, 0, 1, 0, 1, 0, 0] });
              if (depth > 3 * d && A.detail)
                for (let k = 0; k < 6; k++)
                  put(A, 'modillion', { p: [lerp(x0, x1, (k + 0.5) / 6), 0.17 * d, 0.5 * d], s: 1.05 }, [0, 0.1 * d * (i + 1), 0], modillion);
              if (depth > 3 * d)
                box(A, x0 + 0.1, x1 - 0.1, -0.1 * d, 0.3 * d, -depth, -1.25 * d, {
                  b: A.detail ? 0.14 : 0,
                  panel: {
                    top: [
                      { m: 0.5, c: A.detail ? 0.8 : 0, d: 0.2, line: 0.35 },
                      { m: 0.4, d: -0.08, fret: 1.7, lit: 0.08 },
                    ],
                  },
                });
            }),
          );
      }),
    );
    if (diamond)
      A.stone({ drift: [0, 0.6 * d, 0] }, () =>
        A.diamond({ h: half * split * 1.9, y: half * tan(a) + 0.02 * half, z: 0.2 * d, d: half * split * 0.7 }),
      );
  });
}

/** What shows in the gap when the entablature lifts off the walls: a band lit from within, along a line [[x, z]..] from left to right. */
const seam = (A, line, y0 = yE - 1.5) =>
  A.style({ glow: 0.45, ao: 0.6, block: 0 }, () => {
    for (let i = 1; i < line.length; i++) {
      const [[a, c], [b, d]] = [line[i - 1], line[i]];
      A.quad([a, y0, c], [b, y0, d], [b, yA + 1.1, d], [a, yA + 1.1, c]);
    }
  });

// ==================================================================== parts
/** A corner of the palace: a square pavilion. Origin at its centre, front to +z. show: free columns and statues, else the flat order. */
function pavilion(A, show) {
  const B = 15.4,
    H = M,
    zw = show ? 10.6 : H + 0.1,
    tip = (j) => ((j >> 1) % 2 ? 12.28 : 11.98);
  // basement: one great arch to the front, two to the side, corner stones
  A.at({ p: [0, 0, B] }, () => {
    put(A, 'great', {}, still, opening(3.8));
    A.mirror(() => courses(A, (j) => jamb(j, 3.8, BASE), tip, BASE, 5.6, 1));
  });
  A.at({ p: [B, 0, 0], ry: PI / 2 }, () => {
    for (const x of [-M / 2, M / 2]) put(A, 'arch.p', { p: [x, 0, 0] }, still, opening(3.4, BASE, { plain: true }));
    put(A, 'pier', {}, still, pier(3.4));
    A.mirror(() => courses(A, (j) => M / 2 + jamb(j, 3.4, BASE), tip, BASE, 5.6, 1));
  });
  A.at({ p: [-B, 0, 0], ry: -PI / 2 }, () => courses(A, () => 8.8, tip, BASE, 5.6, 0, [1.4, 1.92]));
  A.at({ p: [0, 0, -B], ry: PI }, () =>
    courses(
      A,
      (j) => -tip(j),
      () => -9.3,
      BASE,
      5.6,
      0,
      [1.92, 0.5],
    ),
  );
  for (const [x, z, ry] of [
    [B, B, 0],
    [-B, B, -PI / 2],
    [B, -B, PI / 2],
  ])
    put(A, 'quoin', { p: [x, 0, z], ry }, still, quoin);
  // noble storey
  A.at({ p: [0, 0, zw] }, () => aedicule(A, show));
  for (const s of [-1, 1]) {
    if (show) {
      put(A, 'ped2', { p: [s * 11.15, 0, H] }, still, ped(7.5));
      for (const x of [9.1, 13.2]) column(A, s * x, H);
      put(A, 'mantle', { p: [s * 9.9, 0, zw] }, [0, 0, 0.8], mantle);
      put(A, 'rail', { p: [s * 2.72, yF, H + 0.2] }, still, rail);
    } else for (const x of [9.1, 13.2]) put(A, 'pilaster', { p: [s * x, 0, H] }, still, pilaster);
  }
  A.at({ p: [H, 0, 0], ry: PI / 2 }, () => {
    const k = show ? -10.6 + M / 2 : -M / 2;
    put(A, 'noble.p', { p: [M / 2, 0, 0.1] }, still, noble(-M / 2, M / 2, { plain: true }));
    put(A, show ? 'noble.c' : 'noble.p', { p: [-M / 2, 0, 0.1] }, still, noble(k, M / 2, { plain: true }));
    for (const x of show ? [0, M] : [-M + 1.6, 0, M]) put(A, 'pilaster', { p: [x, 0, 0] }, still, pilaster);
  });
  A.at({ p: [0, 0, -H], ry: PI }, () => put(A, 'pilaster', { p: [-H, 0, 0] }, still, pilaster)); // toward the gate
  A.style({ block: 28 }, () => {
    A.quad([-H - 0.1, yF, 0], [-H - 0.1, yF, zw], [-H - 0.1, yE, zw], [-H - 0.1, yE, 0]);
    A.quad([H + 0.1, yF, -H - 0.1], [6, yF, -H - 0.1], [6, yE, -H - 0.1], [H + 0.1, yE, -H - 0.1]);
  });
  if (show) A.style({ ao: 0.6 }, () => A.quad([-H, yE + 0.2, zw - 1], [H, yE + 0.2, zw - 1], [H, yE + 0.2, H], [-H, yE + 0.2, H]));
  seam(
    A,
    [
      [-12, -12],
      [-12, 12],
      [12, 12],
      [12, -12],
      [-12, -12],
    ],
    show ? yE + 0.25 : yE - 1,
  );
  // attic storey
  const P = rect(26.4, 26.4, 2.2);
  A.stone({ drift: [0, rise * 1.2, 0] }, () => {
    A.run(
      P,
      [
        [-1.4, yA + 0.15],
        [0.55, yA + 0.15],
        [0.55, yA + 0.95],
        [0.25, yA + 1.2],
        [-1.4, yA + 1.2],
      ],
      { gap: 0.3, edges: [0, 0, 1, 0, 0] },
    );
    A.style({ block: 20 }, () =>
      A.loft(
        P,
        [
          [0, yA + 1.35],
          [0.3, 45.3],
        ],
        { cap: [false, false] },
      ),
    );
    A.run(
      P,
      [
        [-2.4, 45.45],
        [0.15, 45.45],
        [0.75, 45.95],
        [0.75, 46.35],
        [1.25, 46.7],
        [1.25, 47.05],
        [-2.4, 47.05],
      ],
      { gap: 0.3, lift: 0.4, edges: [0, 1, 0, 1, 0, 0, 0] },
    );
    A.quad([-13, 46.6, 13], [13, 46.6, 13], [13, 46.6, -13], [-13, 46.6, -13]);
  });
  for (const ry of [0, PI / 2])
    A.at({ ry }, () => {
      for (const x of show && !ry ? [-5.5, 0, 5.5] : [-6.6, 6.6]) {
        put(A, 'atticpanel', { p: [x, 0, 13.2] }, [0, rise * 1.2, 0.5], atticPanel);
        if (show && !ry) put(A, 'swag', { p: [x, 44.1, 13.62] }, [0, rise * 1.2, 0.7], swag);
      }
    });
  if (show)
    for (const s of [-1, 1]) {
      put(A, 'statueped', { p: [s * 11.15, 0, H + 0.4] }, [0, rise * 1.1, 0], statuePed);
      statue(A, s * 11.15, 46.1, H + 0.4, 7.6, rise * 1.2);
    }
  A.stone({ drift: [0, rise * 1.5, 0] }, () => mansard(A, 47.3, 12.6, 18.2, show));
}
/** The pavilion's middle bay: an arched aedicule under a broken pediment. */
function aedicule(A, show) {
  const r = 4.3,
    ys = 24.6,
    hi = A.detail > 0,
    W = 13.2;
  A.style({ block: 28, glow: 0.04 }, () =>
    A.extrude(
      [
        [-W, yF],
        [W, yF],
        [W, yE],
        [-W, yE],
      ],
      { depth: 1.2, z0: -1.2, b: 0, back: false, holes: [archShape(r * 2, ys - 15, { y: 15, n: hi ? 16 : 8 })] },
    ),
  );
  A.archRing({ w: r * 2 + 0.1, y: ys, ring: 1.35, depth: 1.2, n: hi && show ? 11 : 7, key: 'crystal', color: KEY, z: 0.68, panel: false });
  if (hi)
    A.mirror(() => {
      A.stone({ drift: [0.2, 0, 0.4] }, () =>
        slab(A, r + 0.05, r + 1.45, 14.9, ys - 0.75, 0.08, 1.2, { panel: show ? [{ m: 0.25, c: 0.25, d: 0.12 }] : null }),
      );
      A.stone({ drift: [0.2, 0.1, 0.5] }, () => slab(A, r - 0.15, r + 1.7, ys - 0.65, ys - 0.08, 0.08, 1.45, { b: 0.1 }));
    });
  A.lightPane(
    archShape(r * 2, ys - 15, { y: 15, n: hi ? 12 : 6 }).map(([x, y]) => [x, y, -0.9]),
    { color: GLASS, strength: 0.34, border: 0.3 },
  );
  if (hi) {
    for (const x of [-1.5, 1.5]) post(A, x, 0.2, 15, ys + sqrt(r * r - x * x), -0.85);
    for (const y of [18.4, ys])
      A.beam(
        [
          [-0.85, y - 0.2],
          [-0.5, y - 0.12],
          [-0.5, y + 0.12],
          [-0.85, y + 0.2],
        ],
        -r,
        r,
        { caps: false },
      );
  }
  A.style({ ao: 0.3, glow: 0.2 }, () => A.quad([-r, yF, -2.6], [r, yF, -2.6], [r, 29.4, -2.6], [-r, 29.4, -2.6]));
  A.mirror(() =>
    A.stone({ drift: [0.3, 0.4, 0.4] }, () =>
      A.at({ p: [6.7, 30.4, 0], rz: -0.36 }, () =>
        A.beam(
          [
            [0.08, 0],
            [0.9, 0.05],
            [1.35, 0.55],
            [1.35, 0.85],
            [0.08, 0.95],
          ],
          -5.2,
          0,
          { edges: [0, 1, 0, 0, 0] },
        ),
      ),
    ),
  );
}

/** A front wing: three bays of arches, coupled columns before a recessed wall, a parapet with a statue and a blade. */
function wing(A, odeon) {
  const x = 2 * X1,
    ze = 26.4,
    zw = 22;
  A.at({ p: [x, 0, 28.4] }, () => {
    for (const k of [-1, 0, 1]) put(A, 'arch', { p: [k * M, 0, 0] }, still, opening(3.4));
    for (const k of [-0.5, 0.5]) put(A, 'pier', { p: [k * M, 0, 0] }, still, pier(3.4));
    A.mirror((s) => {
      if (s > 0 || !odeon)
        courses(
          A,
          (j) => M + jamb(j, 3.4, BASE),
          () => 1.5 * M - 0.1,
          BASE,
          5.6,
          1,
        );
    });
  });
  A.style({ fret: 1.6 }, () => A.quad([X1, 14, 27.3], [X2, 14, 27.3], [X2, 14, zw], [X1, 14, zw]));
  for (const k of [-1, 0, 1]) {
    put(A, 'noble', { p: [x + k * M, 0, zw] }, still, noble(-M / 2, M / 2));
    put(A, 'rail', { p: [x + k * M, yF, ze + 0.2] }, still, rail);
    put(A, 'soffit', { p: [x + k * M, 0, 23.75] }, [0, rise, 0], soffit);
  }
  for (const k of [-0.5, 0.5]) {
    put(A, 'ped2', { p: [x + k * M, 0, ze] }, still, ped(7.5));
    for (const s of [-1, 1]) column(A, x + k * M + s * 2.05, ze);
    put(A, 'mantle', { p: [x + k * M, 0, zw] }, [0, 0, 0.8], mantle);
  }
  for (const c of odeon ? [X2 - 2.05] : [X1 + 2.05, X2 - 2.05]) {
    put(A, 'ped1', { p: [c, 0, ze] }, still, ped(3.4));
    column(A, c, ze);
  }
  const w = 21.95,
    [ax, az] = odeon ? bow(17.8, 3.4) : [18.2, w],
    bx = X1 + 0.1; // the wall goes on behind centre and pavilion
  A.style({ block: 28 }, () => {
    A.quad([ax, yF, az], [bx, yF, w], [bx, yA + 1, w], [ax, yA + 1, az]);
    A.quad([X2 - 0.1, yF, w], [61.7, yF, w], [61.7, yE, w], [X2 - 0.1, yE, w]);
  });
  // parapet, and the first of the two pairs of blades that mark the centre
  const x0 = odeon ? 23.4 : 18.8,
    x1 = 61.2,
    e0 = odeon ? 26.4 : 24,
    xb = x - M / 2;
  A.at({ p: [0, 0, ze] }, () => {
    [x0, xb, x + M / 2, x1].forEach((a, i, s) => {
      if (i)
        A.stone({ drift: [0, rise * 1.1, 0] }, () =>
          A.beam(
            [
              [-1.5, yA + 0.15],
              [0.45, yA + 0.15],
              [0.45, yA + 0.95],
              [0.2, yA + 1.2],
              [-1.5, yA + 1.2],
            ],
            s[i - 1] + 0.12,
            a - 0.12,
            { edges: [0, 0, 1, 0, 0] },
          ),
        );
    });
    put(A, 'statueped', { p: [xb, 0, -0.4] }, [0, rise * 1.1, 0], statuePed);
    put(A, 'blade', { p: [xb - 2.6, 46.3, -0.4] }, [0, rise * 1.3, 0], blade);
    put(A, 'wingped', { p: [x + M / 2, 0, -0.2] }, [0, rise * 1.2, 0], wingPed);
    statue(A, x + M / 2, 45, -0.2, 7.4, rise * 1.3);
    for (const [c, s] of [
      [(e0 + 29.8) / 2, (29.8 - e0) / 5.4],
      [x, 1.16],
      [x + M, 1.16],
    ])
      put(A, 'rail', { p: [c, yA + 1.3, -0.2], s: [s, 1.35, 1] }, [0, (rise * 1.2) / 1.35, 0], rail);
  });
  A.style({ fret: 2.2 }, () => A.quad([18, 41, 25.4], [62, 41, 25.4], [62, 41, 19], [18, 41, 19]));
  seam(A, [
    [18.8, 20.8],
    [62, 20.8],
  ]);
}

/** The eye: the one round opening of the palace, a ring of sixteen stones that hovers over its back and looks out at the pads. */
function eye(A, y, z) {
  const hi = A.detail > 0,
    r = 4.3;
  A.archRing({
    w: r * 2,
    y,
    ring: 1.6,
    depth: 2.2,
    n: hi ? 16 : 10,
    key: 'none',
    from: PI / 16,
    to: (PI * 33) / 16,
    bevel: hi ? 0.12 : 0,
    panel: false,
    z,
  });
  A.at({ p: [0, y, z - 0.5] }, () => {
    A.lightPane(
      arc(0, 0, r - 0.15, 0, 2 * PI, 16)
        .slice(0, 16)
        .map(([x, y]) => [x, y, 0]),
      { color: GLASS, strength: 0.42, border: 0.2 },
    );
    const l = sqrt(r * r - 2);
    for (const x of [-1.4, 1.4]) {
      post(A, x, 0.13, -l, l, 0.05);
      A.beam(
        [
          [0.05, x - 0.13],
          [0.3, x - 0.08],
          [0.3, x + 0.08],
          [0.05, x + 0.13],
        ],
        -l,
        l,
        { caps: false },
      );
    }
  });
}

/** The back: nine bays of the flat order; before the middle three a loggia of four columns, an attic and the eye. */
function rear(A, od) {
  const hi = A.detail > 0;
  A.at({ ry: PI }, () => {
    const zc = 26.4 + OUT;
    for (let k = -4; k <= 4; k++) {
      const mid = abs(k) < 2;
      put(A, 'arch.p', { p: [k * M, 0, mid ? zc + 2 : 28.4] }, still, opening(3.4, BASE, { plain: true }));
      put(A, 'noble.p', { p: [k * M, 0, 26.5] }, still, noble(-M / 2, M / 2, { plain: true }));
      if (!mid) put(A, 'parapet', { p: [k * M, 0, 26.4] }, [0, rise * 1.2, 0], parapet);
      else {
        put(A, 'rail', { p: [k * M, yF, zc + 0.2] }, still, rail);
        put(A, 'soffit', { p: [k * M, 0, 28.2] }, [0, rise, 0], soffit);
      }
    }
    for (let k = -3.5; k <= 3.5; k++) {
      const mid = abs(k) < 2;
      if (abs(k) > 1) put(A, 'pilaster', { p: [k * M, 0, 26.4] }, still, pilaster);
      if (mid) {
        put(A, 'ped1', { p: [k * M, 0, zc] }, still, ped(3.4));
        column(A, k * M, zc);
      }
      if (abs(k) !== 1.5) put(A, 'pier', { p: [k * M, 0, mid ? zc + 2 : 28.4] }, still, pier(3.4));
    }
    A.style({ fret: 1.6 }, () => A.quad([-21.6, 14, 31.8], [21.6, 14, 31.8], [21.6, 14, 26.4], [-21.6, 14, 26.4]));
    A.mirror(() => {
      A.at({ p: [0, 0, 28.4] }, () =>
        courses(
          A,
          (j) => 4 * M + jamb(j, 3.4, BASE),
          () => 4.5 * M - 0.1,
          BASE,
          5.6,
          1,
        ),
      );
      A.at({ p: [0, 0, 28.4 + OUT] }, () =>
        courses(
          A,
          (j) => M + jamb(j, 3.4, BASE),
          (j) => ((j >> 1) % 2 ? 18.78 : 18.48),
          BASE,
          5.6,
          1,
        ),
      );
      put(A, 'quoin', { p: [21.9, 0, 28.4 + OUT] }, still, quoin);
      put(A, 'rail', { p: [X1 + 0.2, yF, 27.9], ry: PI / 2, s: [0.44, 1, 1] }, still, rail);
      A.style({ block: 15 }, () => A.quad([21.8, 2, 28.4 + OUT], [21.8, 2, 28], [21.8, 12.7, 28], [21.8, 12.7, 28.4 + OUT]));
    });
    A.stone({ drift: [0, rise * 1.2, 0] }, () => {
      const b = A.detail ? 0.14 : 0;
      box(A, -20.6, 20.6, yA + 0.15, yA + 1.1, 24.6, 31.4, { b: 0 });
      A.style({ block: 20 }, () => box(A, -19.8, 19.8, yA + 1.25, 45, 25, 30.8, { b }));
      box(A, -20.4, 20.4, 45.15, 45.9, 24.6, 31.4, { b });
      for (const s of [-1, 0, 1])
        A.stone({ drift: [0, 0, 0.5] }, () =>
          slab(A, s * M - 5.4, s * M + 5.4, yA + 1.8, 44.5, 30.9, 31.3, {
            panel: [
              { m: 0.45, c: A.detail ? 0.7 : 0, d: 0.2 },
              { m: 0.35, d: -0.06, fret: s ? 0 : 1.2, lit: 0.1 },
            ],
          }),
        );
      if (!od) {
        gable(A, { w: 37, y: 46.1, z: 29.4, d: 2, depth: 4, split: 0.36, diamond: false });
        A.mirror(() =>
          plate(
            A,
            [
              [6.6, 46.1],
              [16.6, 46.1],
              [16.6, 46.6],
              [6.6, 50.6],
            ],
            28,
            29.4,
            A.detail ? 0.14 : 0,
            { fret: 1.4 },
          ),
        );
      }
      eye(A, 52.2, 29.6);
    });
    if (od)
      for (let i = 0; i < 3; i++)
        A.mirror(() =>
          A.at({ p: [0, 52.2, 28.6 + 0.8 * i] }, () =>
            wave(A, 7 + 2.6 * i, 1.7 - 0.4 * i, 2.6 - 0.5 * i, -0.45 + 0.2 * i, 1.4 - 0.08 * i, hi ? 4 : 3, 0.4 + 0.3 * i),
          ),
        );
    A.style({ fret: 2.2 }, () => A.quad([-62, 41, 25.4], [62, 41, 25.4], [62, 41, 19], [-62, 41, 19]));
    seam(A, [
      [-62, 25.2],
      [62, 25.2],
    ]);
  });
}

/** Where the ring street enters: an open arch between two pavilions, a great window over it, a coffered passage to the nave. */
function gate(A) {
  A.at({ p: [84, 0, 0], ry: PI / 2 }, () => put(A, 'gate', {}, still, opening(3.4, { ...BASE, y: 0.6, k: 4 }, { door: true, half: 4.2 })));
  A.at({ p: [84, 0, 0], ry: PI / 2 }, () =>
    A.mirror(() =>
      courses(
        A,
        (j) => jamb(j, 3.4, { ...BASE, y: 0.6, k: 4 }),
        () => 4.18,
        { ...BASE, y: 0.6, k: 4 },
        5.6,
        1,
      ),
    ),
  );
  A.at({ p: [81, 0, 0], ry: PI / 2 }, () =>
    A.stone({ drift: [0, rise * 1.1, 0] }, () =>
      A.beam(
        [
          [-1.5, yA + 0.15],
          [0.45, yA + 0.15],
          [0.45, yA + 0.95],
          [0.2, yA + 1.2],
          [-1.5, yA + 1.2],
        ],
        -6.2,
        6.2,
        { edges: [0, 0, 1, 0, 0] },
      ),
    ),
  );
  A.at({ p: [81, 0, 0], ry: PI / 2 }, () => put(A, 'noble.p', { p: [0, 0, 0.1] }, still, noble(-M / 2, M / 2, { plain: true })));
  A.style({ fret: 2.2 }, () => A.quad([51, 41, 19], [81, 41, 19], [81, 41, -19], [51, 41, -19]));
  for (const s of [-1, 1])
    A.style({ block: 15, glow: 0.05 }, () =>
      A.at({ p: [68, 0, 0], ry: s < 0 ? 0 : PI }, () => A.quad([-15.4, -0.2, -4.15], [15.4, -0.2, -4.15], [15.4, 11.2, -4.15], [-15.4, 11.2, -4.15])),
    );
  for (let i = 0; i < 4; i++) {
    const x = 56.4 + i * 7.6;
    A.panel(
      [
        [x - 3.7, 11, -4.15],
        [x + 3.7, 11, -4.15],
        [x + 3.7, 11, 4.15],
        [x - 3.7, 11, 4.15],
      ],
      A.detail ? COFFER(7, { light: 0.5 }) : [{ m: 0.8, d: 0.4, line: 0.5 }],
    );
  }
  for (const z of [-5.6, 5.6]) put(A, 'lamp', { p: [94, 0, z] }, still, lamp);
}

/** Inside: giant piers under the ribs, windows on both sides, the street down the middle. */
function nave(A, od) {
  const hi = A.detail > 0,
    zw = 19.8,
    h = 42.3;
  const bay = (Q) => {
    Q.style({ block: 28, glow: 0.03 }, () => Q.quad([-M / 2, 0, 0], [M / 2, 0, 0], [M / 2, h, 0], [-M / 2, h, 0]));
    Q.lightPane(
      archShape(6, 4.5, { y: 2.1, n: hi ? 8 : 4 }).map(([x, y]) => [x, y, 0.06]),
      { color: GLASS, strength: 0.4, border: 0.25 },
    );
    Q.lightPane(
      doorShape(5.4, 14, { y: 16.4, c: 1.3 }).map(([x, y]) => [x, y, 0.06]),
      { color: GLASS, strength: 0.42, border: 0.25 },
    );
    if (hi) {
      plate(Q, surround(doorShape(7.2, 15, { y: 16, c: 1.75 }), doorShape(5.5, 14.4, { y: 16, c: 1.3 })), 0.05, 0.7, 0.14);
      plate(Q, surround(archShape(8, 4.5, { y: 2, n: 8 }), archShape(6.1, 4.5, { y: 2, n: 8 })), 0.05, 0.6, 0);
      for (const x of [-1, 1]) post(Q, x, 0.14, 16.4, 30.4, 0.1);
    }
    Q.beam(
      [
        [0, 12.9],
        [0.5, 13.1],
        [1, 13.6],
        [1, 14.1],
        [0, 14.3],
      ],
      -M / 2 + 1.5,
      M / 2 - 1.5,
      { edges: [0, 1, 0, 0, 0], caps: false },
    );
    Q.beam(
      [
        [0, 39.6],
        [0.6, 39.8],
        [1.4, 40.8],
        [1.4, 41.4],
        [0, 41.8],
      ],
      -M / 2 + 1.5,
      M / 2 - 1.5,
      { edges: [0, 1, 0, 0, 0], caps: false },
    );
  };
  const buttress = (Q) => {
    const b = hi ? 0.12 : 0;
    slab(Q, -1.4, 1.4, 0, 2.4, 0, 1.9, { b });
    Q.stone({ drift: [0, 0.4, 0] }, () => slab(Q, -1.1, 1.1, 2.6, 38.4, 0, 1.5, { b, panel: hi ? [{ m: 0.35, c: 0.4, d: 0.16 }] : null }));
    Q.stone({ drift: [0, 0.8, 0] }, () => {
      slab(Q, -1.4, 1.4, 38.7, 40, 0, 1.9, { b });
      slab(Q, -1.7, 1.7, 40.2, 42, 0, 2.3, { b });
    });
  };
  for (const ry of [0, PI])
    A.at({ ry }, () => {
      for (let k = -3; k <= 3; k++) if (k || !ry) put(A, 'bay', { p: [k * M, 0, -zw] }, still, bay);
      for (let k = -3.5; k <= 3.5; k++) put(A, 'buttress', { p: [k * M, 0, -zw] }, still, buttress);
      A.style({ block: 28 }, () => A.mirror(() => A.quad([3.5 * M, 0, -zw], [4 * M, 0, -zw], [4 * M, h, -zw], [3.5 * M, h, -zw])));
      A.at({ p: [-52.6, 0, 0], ry: PI / 2 }, () => {
        A.style({ block: 28 }, () =>
          A.extrude(
            [
              [-zw, 0],
              [zw, 0],
              [zw, h],
              [-zw, h],
            ],
            { depth: 1.4, z0: -1.4, b: 0, holes: [archShape(6.8, 6.8, { y: 0.02, n: hi ? 12 : 6 })] },
          ),
        );
        A.archRing({ w: 6.9, y: 6.8, ring: 1.5, depth: 1.2, n: 7, key: 'crystal', color: KEY, z: 0.7, panel: false });
      });
      A.at({ p: [-52.6, h + 0.3, 0], ry: PI / 2 }, () => thermal(A, 19.4));
      A.at({ p: [-52.6, 0, 0], ry: PI / 2 }, () =>
        slab(A, -9, 9, 15, 38, 0.1, 0.9, {
          b: 0.2,
          panel: [
            { m: 0.9, c: 2, d: 0.3 },
            { m: 0.8, d: -0.1, fret: 2.4, lit: 0.1 },
          ],
        }),
      );
      A.style({ fret: 4.4, glow: 0.03 }, () => A.quad([-51, 0.1, 19.6], [51, 0.1, 19.6], [51, 0.1, 4.4], [-51, 0.1, 4.4]));
      A.lightSlab(
        [
          [-88, 3],
          [88, 3],
          [88, 3.25],
          [-88, 3.25],
        ],
        0.2,
        0.26,
        { strength: 0.3, border: 0.08, under: false },
      );
    });
  // over the street hangs a ring of light: the day's prices in the one hall, the standing wave of the last chord in the other
  A.use('holo', { color: '#CFE0FF', strength: 0.42 }, () => {
    const n = hi ? 48 : 24,
      r = 6.6,
      e = od ? 1 : 0.86,
      p = (k, y) => [sin((k / n) * 2 * PI) * r, 23 + y, cos((k / n) * 2 * PI) * r],
      top = (i) => (od ? 1.6 + sin((i / n) * 10 * PI) * 0.9 : 0.7 + 2.2 * abs(sin(i * 2.4) * cos(i * 0.7)));
    for (let i = 0; i < n; i++) A.quad(p(i, 0), p(i + e, 0), p(i + e, top(od ? i + 1 : i)), p(i, top(i)), { edge: 0.3 });
  });
  // from the front door a stair of ten steps leads down into the hall
  A.at({ p: [0, 0, zw], ry: PI }, () => {
    A.style({ block: 28, glow: 0.03 }, () => A.quad([-M / 2, 0, 0], [M / 2, 0, 0], [M / 2, h, 0], [-M / 2, h, 0]));
    A.lightPane(
      doorShape(5.6, 12.6, { y: 4.05, c: 1.4 }).map(([x, y]) => [x, y, 0.06]),
      { color: GLASS, strength: 0.46, border: 0.3 },
    );
    plate(A, surround(doorShape(8.4, 14.4, { y: 4.05, c: 2.1 }), doorShape(5.7, 12.65, { y: 4.05, c: 1.42 })), 0.05, 0.9, 0.18);
    A.lightPane(
      doorShape(5.4, 9, { y: 21.4, c: 1.3 }).map(([x, y]) => [x, y, 0.06]),
      { color: GLASS, strength: 0.42, border: 0.25 },
    );
    for (let i = 0; i < 10; i++)
      A.stone({ drift: [0, 0, 0.1] }, () =>
        A.beam(
          step(i).map(([o, y]) => [12.4 - i + o - (i > 8 ? 0.001 : 0), y]),
          -5.6,
          5.6,
          { edges: STEP },
        ),
      );
    box(A, -5.6, 5.6, 3.3, 4, 0.2, 2.05, { b: 0.06 });
    A.mirror(() => {
      box(A, 5.8, 7.6, 0, 1.8, 7.6, 12.6, { b: 0.12 });
      box(A, 5.8, 7.6, 0, 4.6, 0.3, 7.4, { b: 0.12 });
      put(A, 'lamp', { p: [6.7, 1.85, 11.4], s: 0.8 }, still, lamp);
    });
  });
}

// ==================================================================== mouldings that run round the palace
const PLINTH = [
    [-1.4, -0.3],
    [1.2, -0.3],
    [1.2, 0.7],
    [0.85, 1],
    [0.6, 1.05],
    [0.3, 1.95],
    [-1.4, 1.95],
  ],
  BAND = [
    [-1.4, 12.75],
    [0.1, 12.75],
    [0.5, 13.15],
    [0.5, 13.6],
    [0.85, 13.85],
    [0.85, 14.05],
    [-1.4, 14.05],
  ];
const turn = (P, i) => {
  if (i <= 0 || i >= P.length - 1) return 0;
  const [a, b, c] = [P[i - 1], P[i], P[i + 1]],
    u = [b[0] - a[0], a[1] - b[1]],
    v = [c[0] - b[0], b[1] - c[1]];
  return tan(atan2(u[0] * v[1] - u[1] * v[0], u[0] * v[0] + u[1] * v[1]) / 2);
};
/** The entablature along a line of columns, with triglyphs that hover in the light and blocks under the cornice. */
function entablature(A, P, { skip = [], fine = true } = {}) {
  A.entablature(P, D, { y: yE, closed: false, rise: ORDERS.parted.rise, triglyphs: false, dentils: false, skip, strength: 0.6 });
  A.run(P, null, {
    closed: false,
    skip,
    each: (i, L) => {
      if (L < 3) return;
      const a = -L / 2 - turn(P, i) * 1.5,
        b = L / 2 + turn(P, i + 1) * 1.5,
        n = max(1, round(L / (fine && A.detail ? 3.3 : 4.4))),
        m = round((b - a) / 1.47);
      for (let k = 0; k < n; k++)
        put(A, 'triglyph', { p: [-L / 2 + ((k + 0.5) * L) / n, yE + 0.79 * D, 0.32 * D] }, [0, rise + 0.03 * D, 0], triglyph);
      if (fine && A.detail && abs(P[i][0] - P[i + 1][0]) > 3)
        for (let k = 0; k < m; k++)
          put(A, 'modillion', { p: [a + ((k + 0.5) * (b - a)) / m, yE + 1.46 * D, 0.55 * D] }, [0, rise + 0.09 * D, 0], modillion);
    },
  });
}

// ==================================================================== what both centres share
/** The second pair of blades, free-standing, to either side of the stair. */
const pylons = (A, x, z) =>
  A.mirror(() =>
    A.at({ p: [x, 0, z] }, () => {
      A.block(7.4, 1.5, 4.8, { c: 1.2, b: 0.14 });
      A.use('glow', { strength: 0.5 }, () =>
        A.loft(
          rect(5.4, 2.8, 0.6),
          [
            [0, 1.4],
            [0, 1.9],
          ],
          { cap: [false, false] },
        ),
      );
      A.stone({ drift: [0, 0.5, 0] }, () => A.block(6.4, 1.5, 3.8, { y: 1.8, c: 1, b: 0.14 }));
      put(A, 'blade', { p: [-2.6, 3.65, 0], s: 0.86 }, [0, 1, 0], blade);
    }),
  );
/** The wall beside a stair, in two stones, with its lamps. It stands along z, from the origin back. */
const cheek = (Q) => {
  const p = Q.detail
    ? [
        { m: 0.35, c: 0.4, d: 0.14 },
        { m: 0.3, d: -0.06 },
      ]
    : null;
  Q.block(3, 1.9, 5, { z: -2.5, c: 0.6, b: 0.12, panelTop: p });
  Q.block(3, 4.5, 5.8, { z: -8.2, c: 0.6, b: 0.12, panelTop: p });
};
/** The section of one step, i-th from below, its front edge at out = 0. */
const step = (i) => [
    [-1.3, i * 0.4 + 0.1],
    [-0.05, i * 0.4 + 0.1],
    [0, i * 0.4 + 0.15],
    [0, i * 0.4 + 0.35],
    [-0.05, i * 0.4 + 0.4],
    [-1.3, i * 0.4 + 0.4],
  ],
  STEP = [0, 1, 0, 1, 0, 0];

// ==================================================================== the centre of the Basilica
const ARCHI = [
    [-0.46, 0.03],
    [-0.43, 0],
    [0.43, 0],
    [0.46, 0.03],
    [0.46, 0.3],
    [0.51, 0.33],
    [0.51, 0.62],
    [0.59, 0.67],
    [0.59, 0.72],
    [-0.46, 0.72],
  ].map(([z, h]) => [z * D, h * D]),
  ARCHI_E = [1, 0, 1, 0, 1, 0, 1, 0, 0, 0];
const CORNICE = [
    [-0.46, 1.38],
    [0.52, 1.38],
    [0.56, 1.42],
    [0.56, 1.66],
    [0.98, 1.7],
    [1.02, 1.74],
    [1.02, 1.93],
    [1.06, 1.96],
    [1.18, 2.12],
    [1.18, 2.2],
    [-0.46, 2.2],
  ].map(([z, h]) => [z * D, h * D]),
  CORNICE_E = [0, 1, 0, 0, 1, 0, 1, 1, 0, 0, 0];
/** The entablature of the wings comes forward over two pairs of columns and rises between them in one arch of 22 m. */
function basilica(A) {
  const a = 11,
    zc = 35.2,
    hi = A.detail > 0,
    q = [2.1, 5.1, 8.1, 11.1, 12.65];
  const at = (t, o, y) => [cos(t) * (a + y), yE + sin(t) * (a + y), zc + o],
    foot = (y) => asin(y / (a + y)); // foot: where the arch leaves the level courses
  // piers: four courses of great stones, coupled columns, a core with a hovering slab on the side of the arch
  A.mirror(() => {
    for (let j = 0; j < 4; j++) {
      const s = j % 2 ? 27.6 : 30.6;
      for (const [z0, z1] of [
        [21, s - 0.06],
        [s + 0.06, 37.2],
      ])
        A.stone({ drift: [-0.15, 0.03 * j, 0.1] }, () =>
          A.block(8.2, q[j + 1] - q[j] - 0.1, z1 - z0, { x: 15.7, z: (z0 + z1) / 2, y: q[j] + 0.05, c: 0.8, b: 0.18 }),
        );
    }
    put(A, 'ped2', { p: [15.4, 0, zc] }, still, ped(7.5));
    column(A, 13.35, zc);
    column(A, 17.45, zc);
    A.style({ block: 28 }, () => box(A, 11.7, 18.3, yF, yE - 0.1, 21.4, 33.3, { b: 0.3 }));
    seam(
      A,
      [
        [12.6, 21.6],
        [12.6, 34],
        [16.3, 34],
        [16.3, 21.6],
      ],
      yE - 0.3,
    );
    A.at({ p: [11.7, 0, 27.4], ry: -PI / 2 }, () =>
      A.stone({ drift: [0, 0, 0.8] }, () =>
        slab(A, -4.8, 4.8, 15.4, 32.4, 0.35, 1, {
          b: 0.16,
          back: true,
          panel: [
            { m: 0.7, c: 1.1, d: 0.24 },
            { m: 0.6, d: -0.1, fret: 1.8, lit: 0.1 },
          ],
        }),
      ),
    );
    A.stone({ drift: [0, rise * 1.2, 0] }, () => A.style({ block: 28 }, () => box(A, 18.1, 19.1, yA + 0.15, 47, 21.6, 33.6, { b: 0.12 })));
  });
  // the arch: architrave, frieze of light, cornice, bent together
  const piece = (sec, edges, t0, t1, n, cut) =>
      sweep(A, sec, n, (k, o, y) => at(k === 0 ? t0(y) : k === n ? t1(y) : lerp(t0(0), t1(0), k / n), o, y), { edges, ...cut }),
    n1 = hi ? 15 : 9,
    n2 = 8,
    g = 0.006,
    key = 0.062;
  for (let i = 0; i < n1; i++) {
    const u = PI * (1 - i / n1),
      v = PI * (1 - (i + 1) / n1),
      m = (u + v) / 2;
    if (i === (n1 - 1) / 2) continue;
    A.stone({ drift: [cos(m) * 0.3, rise + sin(m) * 0.3, 0] }, () =>
      piece(ARCHI, ARCHI_E, i ? () => u - g : (y) => PI - foot(y), i < n1 - 1 ? () => v + g : foot, 1),
    );
  }
  for (let i = 0; i < n2; i++) {
    const u = PI * (1 - i / n2),
      v = PI * (1 - (i + 1) / n2),
      m = (u + v) / 2;
    A.stone({ drift: [cos(m) * 0.6, rise + sin(m) * 0.6, 0] }, () =>
      piece(
        CORNICE,
        CORNICE_E,
        i ? () => u - (i === n2 / 2 ? key : g) : (y) => PI - foot(y),
        i < n2 - 1 ? () => v + (i === n2 / 2 - 1 ? key : g) : foot,
        hi ? 2 : 1,
      ),
    );
  }
  A.use('light', { strength: 0.6 }, () =>
    A.stone({ drift: [0, rise, 0] }, () => {
      const s = [
        [-0.1, 0.78],
        [0.32, 0.78],
        [0.32, 1.32],
        [-0.1, 1.32],
      ].map(([z, h]) => [z * D, h * D]);
      for (const f of [0, 1])
        piece(s, [1, 0.35, 1, 0], f ? () => PI / 2 - key : (y) => PI - foot(y), f ? foot : () => PI / 2 + key, hi ? 7 : 4, { caps: false });
    }),
  );
  for (let i = 0; i < 14; i++) {
    const t = (PI * (i + 1.5)) / 16 + (i > 6 ? PI / 16 : 0),
      m = a + 0.79 * D;
    put(A, 'triglyph.a', { p: [cos(t) * m, yE + sin(t) * m, zc + 0.32 * D], rz: t - PI / 2 }, [0, rise * 0.7, 0], triglyph);
  }
  if (hi)
    for (let i = 0; i < 26; i++) {
      const t = (PI * (i + 2.5)) / 30,
        m = a + 1.46 * D;
      if (abs(t - PI / 2) > 0.08)
        put(A, 'modillion.a', { p: [cos(t) * m, yE + sin(t) * m, zc + 0.55 * D], rz: t - PI / 2 }, [0, rise * 0.9, 0], modillion);
    }
  A.stone({ drift: [0, rise * 1.6, 0.8] }, () =>
    A.use('crystal', { color: KEY, strength: 0.24 }, () =>
      A.hexa(
        [
          [-0.75, yE + 10.4, 37.4],
          [0.75, yE + 10.4, 37.4],
          [0.75, yE + 10.4, 33.8],
          [-0.75, yE + 10.4, 33.8],
        ],
        [
          [-0.98, yE + 16.6, 38.3],
          [0.98, yE + 16.6, 38.3],
          [0.98, yE + 16.6, 33.8],
          [-0.98, yE + 16.6, 33.8],
        ],
        { b: 0.24 },
      ),
    ),
  );
  A.mirror(() => {
    const f = (y) => sqrt(a * a + 2 * a * y) + 0.12,
      lvl = (sec, edges, lift, o) =>
        A.stone({ drift: [0, lift, 0] }, () => sweep(A, sec, 1, (k, out, y) => [k ? 17.45 + out - 0.1 : f(y), yE + y, zc + out], { edges, ...o })); // the level courses between arch and corner
    lvl(ARCHI, ARCHI_E, rise);
    lvl(CORNICE, CORNICE_E, rise + 0.2);
    A.use('light', { strength: 0.6 }, () =>
      lvl(
        [
          [-0.22, 1.72],
          [0.7, 1.72],
          [0.7, 2.9],
          [-0.22, 2.9],
        ],
        [1, 0.35, 1, 0],
        rise,
        { caps: false },
      ),
    );
    put(A, 'triglyph', { p: [16.6, yE + 0.79 * D, zc + 0.32 * D] }, [0, rise + 0.03 * D, 0], triglyph);
  });
  // the coffered barrel of the porch
  const nc = hi ? 7 : 5,
    nz = hi ? 3 : 2;
  for (let i = 0; i < nc; i++)
    for (let k = 0; k < nz; k++) {
      const t0 = (PI * i) / nc + 0.012,
        t1 = (PI * (i + 1)) / nc - 0.012,
        z0 = lerp(21.6, 33.9, k / nz) + 0.12,
        z1 = lerp(21.6, 33.9, (k + 1) / nz) - 0.12,
        m = (t0 + t1) / 2,
        P = (t, r, z) => [cos(t) * r, yE + sin(t) * r, z];
      A.stone({ drift: [cos(m) * 0.5, rise + sin(m) * 0.7, 0] }, () =>
        A.hexa(
          [P(t1, 11.15, z1), P(t0, 11.15, z1), P(t0, 11.15, z0), P(t1, 11.15, z0)],
          [P(t1, 12.5, z1), P(t0, 12.5, z1), P(t0, 12.5, z0), P(t1, 12.5, z0)],
          {
            b: hi ? 0.12 : 0,
            skip: hi ? [] : [4],
            panel: { bottom: hi ? COFFER(3.9, { light: 0.6, sunk: 1.6 }) : [{ m: 0.7, d: 0.5, line: 0.6 }] },
            face: { left: { glow: 0.4 }, right: { glow: 0.4 } },
          },
        ),
      );
    }
  // the wall at the back of the porch: a door, a field of pattern, the thermal window
  A.at({ p: [0, 0, 21.4] }, () => {
    const door = (w, h, c) => doorShape(w, h, { y: 4.05, c });
    A.style({ block: 28 }, () =>
      A.extrude(
        [
          [-11.7, 4],
          [11.7, 4],
          [11.7, 33.1],
          [-11.7, 33.1],
        ],
        { depth: 1.2, z0: -1.2, b: 0, back: false, holes: [door(7, 13.6, 1.7)] },
      ),
    );
    A.stone({ drift: [0, 0, 0.6] }, () => plate(A, surround(door(10, 15.4, 2.6), door(7.1, 13.65, 1.72)), 0.08, 1.1, 0.24));
    A.stone({ drift: [0, 0, 0.4] }, () => plate(A, surround(door(6.9, 13.5, 1.68), door(5.6, 12.8, 1.4)), -0.9, -0.3, 0.12));
    A.stone({ drift: [0, 0.2, 0.8] }, () =>
      A.beam(
        [
          [0.08, 19.8],
          [0.9, 19.9],
          [1.8, 20.6],
          [1.8, 21.1],
          [0.08, 21.4],
        ],
        -6.4,
        6.4,
        { edges: [0, 1, 0, 0, 0] },
      ),
    );
    A.mirror(() =>
      A.stone({ drift: [0, 0, 0.5] }, () =>
        slab(A, 6, 10.6, 4.6, 20.8, 0.08, 0.6, {
          b: 0.16,
          panel: [
            { m: 0.5, c: 0.8, d: 0.22 },
            { m: 0.45, d: -0.08 },
          ],
        }),
      ),
    );
    A.stone({ drift: [0, 0.1, 0.5] }, () =>
      slab(A, -9.4, 9.4, 22.4, 31.6, 0.08, 0.6, {
        b: 0.16,
        panel: [
          { m: 0.7, c: 1.2, d: 0.26 },
          { m: 0.6, d: -0.1, fret: 1.9, lit: 0.12 },
        ],
      }),
    );
    A.stone({ drift: [0, rise * 0.8, 0.3] }, () =>
      A.beam(
        [
          [-1.2, 33.25],
          [0.4, 33.25],
          [0.9, 33.7],
          [0.9, 34.1],
          [-1.2, 34.25],
        ],
        -11,
        11,
        { edges: [0, 1, 0, 0, 0] },
      ),
    );
    A.lightPane(
      door(5.5, 12.7, 1.38).map(([x, y]) => [x, y, -0.85]),
      { color: GLASS, strength: 0.5, border: 0.3 },
    );
    for (const x of [-1.4, 1.4]) post(A, x, 0.13, 4, 16.7, -0.8);
    plate(A, surround(door(2.5, 4, 0.5), door(1.6, 3.4, 0.36)), -0.8, -0.35, 0.06);
    A.beam(
      [
        [-0.8, 8.6],
        [-0.5, 8.7],
        [-0.5, 9],
        [-0.8, 9.1],
      ],
      -2.75,
      2.75,
      { caps: false },
    );
    A.stone({ drift: [0, rise, 0] }, () => A.at({ p: [0, yE + 0.1, 0] }, () => thermal(A, 10.9, 0.42)));
  });
  // two small tesseracts hang level in the porch: a balance whose beam is missing
  for (const x of [-6.4, 6.4]) {
    A.cell({ p: [x, 24.4, 28.4], size: 1.35, kind: 'tesseract', strength: 0.6, turn: 80, phase: 0.25, drift: [0, 0.6, 0] });
    A.at({ p: [x, 21.6, 28.4] }, () =>
      A.stone({ drift: [0, 0.4, 0] }, () => {
        A.loft(
          oct(1.7),
          [
            [0.8, 0],
            [0.08, 0.32, 1],
            [0, 0.6],
            [0.14, 0.78, 1],
          ],
          { capPanel: [{ m: 0.25, d: 0.14 }] },
        );
        for (let i = 0; i < 4; i++) {
          const a = (i * PI) / 2 + PI / 4;
          A.bar([sin(a) * 1.7, 0.75, cos(a) * 1.7], [0, 7.4, 0], 0.06, { strength: 0.3 });
        }
        A.bar([0, 7.4, 0], [0, 21, 0], 0.07, { strength: 0.3 });
      }),
    );
  }
  // spandrels scored with the pattern, and the split gable with its diamond
  A.mirror(() =>
    A.stone({ drift: [0.3, rise * 1.3, 0.2] }, () => {
      const r = 16.4,
        y = yA + 0.3,
        s = tan(PI / 8),
        t0 = asin((y - yE) / r),
        t1 = acos(4.6 / r);
      A.style({ fret: 2.1, glow: 0 }, () =>
        A.extrude([[19.2, y], [19.2, 46.1 + 2.8 * s], [4.6, 46.1 + 17.4 * s], ...arc(0, yE, r, t1, t0, hi ? 9 : 5)], {
          depth: 1.4,
          z0: 33.7,
          b: 0.18,
          back: false,
        }),
      );
    }),
  );
  A.stone({ drift: [0, rise * 1.4, 0] }, () => gable(A, { w: 44, y: 46.3, z: zc, d: 2.5, depth: 13.4, split: 0.18 }));
  // landing, stair of ten steps with two flights at the scale of people, cheeks and lamps
  A.style({ fret: 1.7, glow: 0.05 }, () => {
    box(A, -11.4, 11.4, 3.2, 4, 21.5, 37.1, { b: 0.08 });
    box(A, -18.2, 18.2, 3.2, 4, 37.3, 40.1, { b: 0.08 });
  });
  for (let i = 0; i < 9; i++)
    A.stone({ drift: [0, 0, (0.12 * (9 - i)) / 9] }, () =>
      A.at({ p: [0, 0, 49 - i] }, () => {
        A.beam(step(i), -18.2, 18.2, { edges: STEP });
        for (const x of [-9.6, 9.6]) slab(A, x - 1.8, x + 1.8, i * 0.4 + 0.02, i * 0.4 + 0.2, 0, 0.5, { b: 0 });
      }),
    );
  A.style({ glow: 0.35, ao: 0.5 }, () => A.quad([-18, 0, 48.5], [18, 0, 48.5], [18, 3.3, 39.8], [-18, 3.3, 39.8]));
  A.mirror(() =>
    A.at({ p: [20, 0, 50] }, () => {
      put(A, 'cheek', {}, still, cheek);
      put(A, 'lamp', { p: [0, 2, -2.5] }, still, lamp);
      put(A, 'lamp', { p: [0, 4.6, -8.2] }, still, lamp);
    }),
  );
}

// ==================================================================== the centre of the Odeon
/** The same entablature swings out over a ring of eight columns; over it the pediment leaves in six waves. */
function odeon(A) {
  const hi = A.detail > 0,
    turnTo = (i, fn) => A.at({ p: [0, 0, Z0], ry: i * BETA }, fn),
    half = (R) => R * sin(BETA / 2),
    ap = (R) => R * cos(BETA / 2),
    b = { y: 4.2, h: 1.4, k: 3, m: 3 };
  for (let i = -3; i <= 3; i++)
    turnTo(i, () => {
      A.at({ p: [0, 0, ap(25)] }, () => {
        if (abs(i) < 3) put(A, 'door', {}, still, opening(2.4, b, { half: half(25), wicket: true }));
        A.mirror(() => courses(A, abs(i) < 3 ? (j) => jamb(j, 2.4, b) : () => 0.05, () => half(25) - 0.02, b, 5.6, 1));
      });
      A.at({ p: [0, 0, ap(18)] }, () => put(A, 'noble.b', {}, still, noble(-half(18), half(18), { w: 3.5 })));
      put(A, 'rail', { p: [0, yF, ap(23) + 0.2], s: [0.87, 1, 1] }, still, rail);
      const q = (R, y, s) => [s * (half(R) - 0.1), y, ap(R)],
        ring = (r1, r0, y0, y1, o) =>
          A.hexa([q(r1, y0, -1), q(r1, y0, 1), q(r0, y0, 1), q(r0, y0, -1)], [q(r1, y1, -1), q(r1, y1, 1), q(r0, y1, 1), q(r0, y1, -1)], {
            b: hi ? 0.1 : 0,
            ...o,
          });
      A.stone({ drift: [0, rise, 0] }, () =>
        A.panel(
          [q(18.3, yE + 0.35, -1), q(18.3, yE + 0.35, 1), q(21.8, yE + 0.35, 1), q(21.8, yE + 0.35, -1)],
          hi ? COFFER(3.3, { light: 0.5 }) : [{ m: 0.4, d: 0.2, line: 0.5 }],
        ),
      );
      seam(A, [
        [-half(16.5), ap(16.5)],
        [half(16.5), ap(16.5)],
      ]);
      A.style({ fret: 1.6 }, () => A.quad(q(23.9, 14, -1), q(23.9, 14, 1), q(17, 14, 1), q(17, 14, -1)));
      A.stone({ drift: [0, rise * 1.1, 0] }, () => A.style({ fret: 2, glow: 0.08 }, () => ring(22.2, 15.4, 40.2, 41, { b: 0.12, skip: [5] }))); // the terrace
      put(A, 'rail', { p: [0, yA + 0.2, ap(23)], s: [0.9, 1.2, 1] }, [0, (rise * 1.1) / 1.2, 0], rail);
    });
  A.style({ fret: 2 }, () =>
    A.face([
      [-16, 40.7, 20],
      ...[-3.5, -2.5, -1.5, -0.5, 0.5, 1.5, 2.5, 3.5].map((i) => {
        const [x, z] = bow(15.6, i);
        return [x, 40.7, z];
      }),
      [16, 40.7, 20],
    ]),
  );
  for (let i = -3.5; i <= 3.5; i++)
    turnTo(i, () => {
      put(A, 'ped1', { p: [0, 0, 23] }, still, ped(3.4));
      column(A, 0, 23);
      put(A, 'pin', { p: [0, 0, 23] }, [0, rise * 1.2, 0], pin);
    });
  // steps in rings, five sides each, with two flights at the scale of people
  const w = 2.5 * BETA,
    map = (q, t, h) => [sin(t) * q, h, Z0 + cos(t) * q];
  for (let i = 0; i < 9; i++)
    A.stone({ drift: [0, 0, (0.12 * (9 - i)) / 9] }, () => {
      const r = 35.2 - i;
      A.revolve(
        step(i).map(([o, y]) => [r + o, y]),
        { a0: -w, a1: w, seg: 5, map, edges: STEP },
      );
      for (const k of [-1, 1]) turnTo(k, () => A.at({ p: [0, 0, ap(r)] }, () => slab(A, -1.6, 1.6, i * 0.4 + 0.02, i * 0.4 + 0.2, 0, 0.5, { b: 0 })));
    });
  A.style({ fret: 1.7, glow: 0.05 }, () =>
    A.revolve(
      [
        [23, 3.2],
        [26.3, 3.2],
        [26.3, 4],
        [23, 4],
      ],
      { a0: -w, a1: w, seg: 5, map },
    ),
  );
  A.mirror(() =>
    turnTo(2.5, () =>
      A.at({ p: [1.7, 0, ap(36.4)], ry: -BETA / 2 }, () => {
        put(A, 'cheek', {}, still, cheek);
        put(A, 'lamp', { p: [0, 2, -2.5] }, still, lamp);
        put(A, 'lamp', { p: [0, 4.6, -8.2] }, still, lamp);
      }),
    ),
  );
  // the stage under its window, and the waves: each a little thinner, further out and further forward
  A.stone({ drift: [0, rise * 1.1, 0] }, () => A.at({ p: [0, 41.2, 23.1] }, () => thermal(A, 9.6, 0.42)));
  for (let i = 0; i < 6; i++) {
    const f = PI / 180;
    A.mirror(() =>
      A.at({ p: [0, 42 + 0.95 * i, 23.8 + 3.2 * i], rx: 0.07 * i }, () =>
        wave(
          A,
          10 + 3.25 * i,
          lerp(2.7, 1.3, i / 5),
          lerp(5, 2.2, i / 5),
          (1 + 3.4 * i) * f,
          PI / 2 - (4.4 - 0.2 * i) * f,
          hi ? 5 : 4,
          0.4 * (i + 1),
        ),
      ),
    );
  }
}

// ==================================================================== the whole
export function build(A, plan, name) {
  const od = name === 'odeon';
  const cE = od
      ? [0.5, 1.5, 2.5, 3.5].map((i) => bow(23, i))
      : [
          [12, 35.2],
          [17.45, 35.2],
          [17.45, 26.4],
        ],
    cG = od
      ? [...[0.5, 1.5, 2.5].map((i) => bow(25, i)), [23, 28.4]]
      : [
          [11.6, 20],
          [11.6, 37.2],
          [X1, 37.2],
          [X1, 28.4],
        ];
  const G = front([...cG, ...PAV_G]),
    E = front([...cE, ...PAV_E]),
    g = cG.length + PAV_G.length - 1,
    e = cE.length + PAV_E.length - 1; // g, e: the side on the axis
  for (const [P, foot, band] of [
    [G, od ? [] : [g - 1, g, g + 1], od ? [] : [g]],
    [back(BACK_G), [], []],
  ]) {
    A.run(P, PLINTH, { closed: false, gap: 0.2, len: 14, skip: foot, edges: [0, 0, 1, 0, 0, 0, 0] });
    A.run(P, BAND, { closed: false, gap: 0.2, len: 14, skip: band, edges: [0, 1, 0, 1, 0, 0, 0] });
  }
  entablature(A, E, { skip: od ? [] : [e - 1, e, e + 1] });
  entablature(A, back(BACK_E), { fine: false });
  A.at({ p: [0, -0.03, 0] }, () => {
    entablature(A, [
      [81, 7],
      [81, -7],
    ]);
    entablature(A, [
      [-81, -7],
      [-81, 7],
    ]);
  }); // over the gates; a hair lower, because it runs into the pavilions on either side
  A.mirror(() => {
    wing(A, od);
    A.at({ p: [PX, 0, PZ] }, () => pavilion(A, true));
    A.at({ p: [PX, 0, -PZ], s: [1, 1, -1] }, () => pavilion(A, false));
    gate(A);
  });
  rear(A, od);
  vault(A);
  nave(A, od);
  (od ? odeon : basilica)(A);
  pylons(A, od ? 31 : 28.4, od ? 53 : 56);
  A.mark('door', [0, 6, 40]);
}
