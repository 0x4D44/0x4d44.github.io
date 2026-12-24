// The spectators of the match in the Eighty. They came through eighty arches from eighty worlds and sit on the real steps of the building: grey robes,
// no faces, and each with a small light in the colour of home. Two blocks wear a stole in the colour of their team, violet (team 0) round the gate behind
// the hoop it throws at, amber (team 1) round the other. Everybody follows the ball, leans in when it gets tight, and leaps or sinks when it is in.
//
// Seven thousand people, and cheap: three in every other seat of a row are one copy of a shared shape, and copies of two such threes interlock, so that
// neighbours do not move together. A copy is stretched and sheared rather than turned: its feet stay where they are while it rises, leans and looks round.
// Whoever is close to the viewer is taken out of the threes and drawn one by one, better made. From far away all of them are a single still shape.
import { ngon, rect, lerp, clamp, smooth, rng } from '../kit/solids.js';
import { matchAt } from './match.js';

const { sin, cos, PI, hypot, abs, max, min, floor, exp, atan2 } = Math,
  TAU = 2 * PI;

// ------------------------------------------------------------------ the ring of eighty.js: station k (0 to 84, a unit each) and metres outward of the wall
const EA = 92.6,
  EB = 76.6,
  GATE = 13.6,
  PASS = 3.4,
  N = 84;
const C = (() => {
  const M = 7200,
    S = [0],
    e = (i) => [EA * sin((i * TAU) / M), EB * cos((i * TAU) / M)];
  for (let i = 1; i <= M; i++) S.push(S[i - 1] + hypot(e(i)[0] - e(i - 1)[0], e(i)[1] - e(i - 1)[1]));
  const total = S[M],
    L = (total - 4 * GATE) / 80,
    out = [];
  for (let k = 0; k < N; k++) {
    const s = ((floor(k / 21) + (k % 21 ? 1 : 0) - 0.5) * GATE + (k - floor(k / 21) - (k % 21 ? 1 : 0)) * L + total) % total;
    let j = S.findIndex((v) => v > s) - 1;
    j += (s - S[j]) / (S[j + 1] - S[j]);
    const t = (j * TAU) / M,
      l = hypot(EB * sin(t), EA * cos(t));
    out.push([EA * sin(t), EB * cos(t), (EB * sin(t)) / l, (EA * cos(t)) / l]);
  }
  return out;
})();
/** A point of the ring in plan: [x, z]. */
const pt = (k, out) => {
  k = ((k % N) + N) % N;
  const a = C[floor(k)],
    b = C[(floor(k) + 1) % N],
    f = k % 1;
  return [lerp(a[0] + a[2] * out, b[0] + b[2] * out, f), lerp(a[1] + a[3] * out, b[1] + b[3] * out, f)];
};
/** Where a way of half width h along the axis of gate g cuts the ring line `out`. The gates lie on the axes, so x or z tells. */
const cut = (g, side, h, out) => {
  let lo = g + 0.5,
    hi = g + 0.5 + side * 8;
  for (let i = 0; i < 24; i++) {
    const m = (lo + hi) / 2;
    if (abs(pt(m, out)[g % 42 ? 1 : 0]) < h) lo = m;
    else hi = m;
  }
  return lo;
};

// ------------------------------------------------------------------ the seats
const RUN = 0.9,
  steps = (a, b, d) => Array.from({ length: (b - a) / d + 1 }, (_, i) => a + i * d),
  // rows as in eighty.js: d and y of the foot of the first riser, up: how the bank drifts along w; and its stairs, gates (g) and end walls (w), as stations
  BANKS = [
    { d: 50.6, y: 3.5, rows: 11, rise: 0.42, up: 0, ends: [0, 21, 42, 63].map((g) => [[g, 'g'], g + 5, g + 9, g + 13, g + 17, [g + 21, 'g']]) },
    {
      d: 36.4,
      y: 11.2,
      rows: 14,
      rise: 0.443,
      up: 0.5,
      ends: [
        [[17, 'w'], 19, [21, 'g']],
        [[21, 'g'], ...steps(24, 40, 2), [42, 'g']],
        [[42, 'g'], ...steps(45, 61, 2), [63, 'g']],
        [[63, 'g'], 66, [68, 'w']],
      ],
    },
    {
      d: 19.8,
      y: 20.5,
      rows: 11,
      rise: 0.54,
      up: 1.2,
      ends: [
        [[21, 'g'], ...steps(24, 40, 2), [42, 'g']],
        [[42, 'g'], ...steps(45, 61, 2), [63, 'g']],
      ],
    },
    {
      d: 37.2,
      y: 8.2,
      rows: 8,
      run: 3.65,
      rise: 0.59,
      up: 0,
      low: true,
      ends: [
        [[0, 'g'], 5, 9, 13, [17, 'w']],
        [[68, 'w'], 72, 76, 80, [84, 'g']],
      ],
    },
  ];
/** The last part of the hover tour in this frame, and the place where it ends: nobody sits within PATH_R of it, nor before it. */
const PATH = [
    [97, 2.4, 0],
    [84, 1.2, 0],
    [44, 1.4, 0],
    [37, 2.2, 1],
    [33.6, 4.2, 7],
    [26, 7.4, 15.5],
    [14, 10, 23],
    [2, 11, 27],
    [0, 11, 27.6],
  ],
  PATH_R = 4;
const nearPath = (x, y, z) => {
  for (let i = 1; i < PATH.length; i++) {
    const a = PATH[i - 1],
      b = PATH[i],
      d = [b[0] - a[0], b[1] - a[1], b[2] - a[2]],
      t = clamp(((x - a[0]) * d[0] + (y - a[1]) * d[1] + (z - a[2]) * d[2]) / (d[0] ** 2 + d[1] ** 2 + d[2] ** 2));
    if (hypot(x - a[0] - d[0] * t, y - a[1] - d[1] * t, z - a[2] - d[2] * t) < PATH_R) return true;
  }
  return false;
};
const FANS = [
  [25.5, 7.2],
  [59.5, 7.2],
]; // the middle of each block of supporters, and how far it reaches, in stations
/** How much a place belongs to a team, 1 in the middle of its block to 0 outside. */
const share = (k, team) => 1 - smooth(0.72, 1.15, abs(k - FANS[team][0]) / FANS[team][1]);

const TEAM = ['#7657FF', '#FF9A3C'], // cross and watch, a shade deeper: they are worn in sunlight, on pale stone
  GUEST = ['#3CC7B6', '#FF86A8', '#9CDCFF', '#EFD59A'], // of the eighty hues of the arches, those that cannot be taken for a team's
  HUES = [...TEAM, ...GUEST],
  WIDE = 1.2; // from one of three to the next
/** The five kinds of threes. who: [x, z, size, shape, hue] of each, the middle of the seat's edge being the origin. */
const THREES = [
  [0, 1, 2].map((i) => [WIDE * (i - 1) + [0.05, -0.04, 0.03][i], [0.02, -0.07, 0.05][i], [1.02, 0.95, 1.05][i], [0, 1, 0][i], 0]),
  [0, 1, 2].map((i) => [WIDE * (i - 1) + [-0.04, 0.05, -0.02][i], [-0.05, 0.05, 0][i], [0.97, 1.04, 1][i], [1, 0, 2][i], 1]),
  [0, 1, 2].map((i) => [WIDE * (i - 1) + [0.03, -0.06, 0.05][i], [0.06, -0.03, -0.06][i], [1.05, 1, 0.93][i], [2, 0, 1][i], [2, 4, 5][i]]),
  [0, 1, 2].map((i) => [WIDE * (i - 1) + [-0.05, 0.02, 0.06][i], [-0.02, 0.06, 0][i], [0.98, 0.76, 1.03][i], [0, 0, 1][i], [4, 3, 2][i]]),
  [0, 1, 2].map((i) => [WIDE * (i - 1) + [0.06, 0.04, -0.05][i], [0.04, -0.05, 0.03][i], [1.02, 1.06, 0.96][i], [1, 2, 0][i], [5, 2, 3][i]]),
];

/** Everyone's place, three by three: { x, y, z of the seat's edge, tx, tz along the row, fx, fz the way they face, k, up, foot, stand, kind, h: chance }. */
export function seats(detail = 1) {
  const R = rng(83),
    out = [];
  const sit = (B, i, k, o, sp, { stand = 0, z = 0, turn = 0 } = {}) => {
    const y = B.y + B.rise * (i + 1),
      [x, q] = pt(k, o),
      a = pt(k - 0.04, o),
      b = pt(k + 0.04, o),
      l = hypot(b[0] - a[0], b[1] - a[1]),
      c = cos(turn),
      s = sin(turn),
      tx = -(b[0] - a[0]) / l,
      tz = -(b[1] - a[1]) / l,
      X = [tx * c + tz * s, tz * c - tx * s], // along the row, to the left of somebody who sits there
      F = [-X[1], X[0]],
      p = [x - F[0] * z, y, q - F[1] * z];
    for (const e of [-1, 0, 1]) if (nearPath(p[0] + X[0] * e * WIDE, y + 0.6, p[2] + X[1] * e * WIDE)) return;
    const v = share(k, 0),
      m = share(k, 1),
      r = R(),
      v1 = 0.95 + 0.1 * R(),
      own = r < v ? 0 : r < m ? 1 : r > 0.965 ? (R() < 0.5 ? 0 : 1) : -1;
    out.push({ x: p[0], y, z: p[2], tx: X[0] * sp * v1, tz: X[1] * sp * v1, fx: F[0], fz: F[1], k, up: B.up, foot: stand ? 0 : -0.42, stand, kind: own < 0 ? 2 + floor(R() * 3) : own, h: R() }); // prettier-ignore
  };
  for (const [b, B] of BANKS.entries())
    for (let i = 0; i < B.rows; i++) {
      const o = -B.d + i * (B.run || RUN),
        front = b === 1 || b === 2 ? i === 0 : false; // behind a parapet: one stands there
      for (const E of B.ends)
        for (let j = 1; j < E.length; j++) {
          const end = (e, s) => {
              const g = Array.isArray(e) ? e[1] : 's',
                m = Array.isArray(e) ? e[0] : e,
                w = hypot(pt(m + s * 0.5, o)[0] - pt(m, o)[0], pt(m + s * 0.5, o)[1] - pt(m, o)[1]) * 2;
              return g === 'g' ? cut(m, s, PASS + 1.6, o) : m + (s * (g === 'w' ? 1.4 : 1.12)) / w;
            },
            k0 = end(E[j - 1], 1),
            k1 = end(E[j], -1),
            a = pt(k0, o),
            c = pt((k0 + k1) / 2, o),
            d = pt(k1, o),
            S = hypot(c[0] - a[0], c[1] - a[1]) + hypot(d[0] - c[0], d[1] - c[1]),
            at = (m) => k0 + ((k1 - k0) * m) / S,
            mid = (k0 + k1) / 2,
            fan = max(share(mid, 0), share(mid, 1)),
            // the good seats fill first, and friends sit together: a slow wave of chance runs through the rows
            full = (k) =>
              B.low
                ? 0.9 - 0.055 * i + 0.14 * sin(k * 1.9 + i * 2.3)
                : lerp(0.87 - 0.012 * i + 0.13 * sin(k * 1.31 + i * 0.8) * sin(k * 0.47 - i * 0.5 + b * 2), 0.97, fan);
          if (S < 2.6) continue;
          const n = max(5, floor((S - 0.1) / 0.565)),
            sp = min(0.66, (S - 0.1) / n),
            slack = S - n * sp;
          if (front) {
            // a few lean on the parapet, out of the way of the doors
            for (let m = 1.6; m < S - 1.6; m += 3.3) if (R() < 0.3 + 0.35 * fan) sit(B, i, at(m), o, 0.9, { stand: 1, z: 0.42 });
            continue;
          }
          for (let q = 0, m = slack * R(); q + 5 <= n;) {
            const pair = n - q >= 6 && R() < 0.93,
              w = (v) => at(m + (q + v) * sp);
            if (R() < full(w(3))) sit(B, i, w(2.42 + 0.16 * R()), o, sp / 0.6, { z: 0.09 * (R() - 0.5) });
            if (pair && R() < full(w(3))) sit(B, i, w(3.42 + 0.16 * R()), o, sp / 0.6, { z: 0.09 * (R() - 0.5) });
            q += pair ? 6 : 5;
            if (!pair && n - q >= 5 && n - q < 6 && R() < 0.5) q++;
          }
          if (B.low) for (let m = 2 + 2 * R(); m < S - 1.8; m += 3.2 + 4 * R()) if (R() < 0.5) sit(B, i, at(m), o, 0.8 + 0.3 * R(), { stand: 1, z: 1.7 + 0.8 * R(), turn: (R() - 0.5) * 1.1 }); // prettier-ignore
        }
    }
  return detail > 0 ? out : out.filter((_, i) => i % 6 === 0);
}

// ------------------------------------------------------------------ how they are made
/** Rings of n points up a robe: [y, z, bow, half width, half depth, ao]. bow: 0 where the body is upright, half pi where it lies back (a lap). */
function robe(P, n, rows, { close = false, edge = 0 } = {}) {
  const R = rows.map(([y, z, a, w, d]) => ngon(n, 1).map(([x, q]) => [x * w, y + sin(a) * q * d, z + cos(a) * q * d]));
  for (let i = 1; i < R.length; i++)
    for (let j = 0; j < n; j++) {
      const l = (j + 1) % n,
        a = rows[i - 1][5] ?? 1,
        b = rows[i][5] ?? 1;
      P.quad(R[i - 1][j], R[i - 1][l], R[i][l], R[i][j], { ao: [a, a, b, b], edge });
    }
  if (close) P.face(R[R.length - 1], { edge });
}
/** A face seen from both sides. */
const both = (P, L, o = {}) => {
  P.face(L, o);
  P.face(L.slice().reverse(), Array.isArray(o.edge) ? { ...o, edge: o.edge.slice().reverse() } : o);
};
/** Heads, over the middle of the neck: 0 bare, 1 in a round cowl, 2 in a wide collar, open in front. */
function head(P, shape, fine) {
  const cowl = shape === 1;
  P.style({ edge: 0.45 }, () =>
    robe(
      P,
      fine ? 6 : 4,
      cowl
        ? fine
          ? [
              [-0.1, -0.02, 0, 0.165, 0.15],
              [0.08, 0, 0, 0.125, 0.145],
              [0.22, -0.01, 0.15, 0.115, 0.135],
              [0.32, -0.04, 0.3, 0.06, 0.075],
            ]
          : [
              [-0.1, -0.02, 0, 0.17, 0.16],
              [0.17, 0, 0, 0.14, 0.16],
              [0.32, -0.03, 0, 0.07, 0.09],
            ]
        : fine
          ? [
              [-0.05, 0, 0, 0.045, 0.05, 0.6],
              [0.09, 0.02, 0, 0.075, 0.095],
              [0.22, 0, 0, 0.082, 0.1],
              [0.31, -0.02, 0, 0.04, 0.055],
            ]
          : [
              [-0.03, 0, 0, 0.055, 0.06, 0.6],
              [0.18, 0.01, 0, 0.1, 0.12],
              [0.31, -0.01, 0, 0.05, 0.06],
            ],
      { close: true, edge: 0.45 },
    ),
  );
  if (cowl && fine)
    P.use('glow', { color: '#0B0E12', strength: 0.5 }, () => P.quad([-0.07, 0, 0.13], [0.07, 0, 0.13], [0.05, 0.19, 0.127], [-0.05, 0.19, 0.127])); // the dark in it, also in sunlight
  if (shape === 2) {
    if (!fine) return both(P, [[0.1, -0.1, -0.08], [0.2, 0.15, -0.13], [-0.2, 0.15, -0.13], [-0.1, -0.1, -0.08]], { edge: 0.4 }); // prettier-ignore
    const L = [[0.14, 0.1], [0.17, -0.03], [0.09, -0.12], [-0.09, -0.12], [-0.17, -0.03], [-0.14, 0.1]]; // prettier-ignore
    for (let i = 0; i < 5; i++) {
      const [a, b] = [L[i], L[i + 1]],
        up = (q) => [q[0] * 1.45, i > 0 && i < 4 ? 0.15 : q[1] > 0 ? 0.0 : 0.15, q[1] * 1.45 - 0.01];
      both(P, [[a[0], -0.1, a[1]], [b[0], -0.1, b[1]], up(b), up(a)], { edge: [0, 0, 1, 1] }); // prettier-ignore
    }
  }
}
/** Seated, facing +z: the edge of the seat is the origin, the feet are on the step below. Upright, the feet are the origin. */
const NECK = { sit: [0.75, -0.33], up: [1.6, 0.02] };
function body(P, shape, pose, fine) {
  P.style({ strength: 0.12 * ((shape * 2) % 3) }, () => {
    if (!fine) {
      robe(P, 5, [
        [-0.42, 0.18, 0, 0.21, 0.13, 0.35],
        [0.12, 0.06, 0.85, 0.22, 0.16, 0.8],
        [0.5, -0.34, 0.12, 0.25, 0.19],
        [0.76, -0.33, 0, 0.09, 0.08],
      ]);
      return;
    }
    if (pose === 'sit')
      robe(P, 6, [
        [-0.42, 0.17, 0, 0.215, 0.15, 0.3],
        [-0.1, 0.16, 0, 0.19, 0.125, 0.8],
        [0.1, 0.11, 0.8, 0.205, 0.135],
        [0.15, -0.1, 1.35, 0.215, 0.115],
        [0.15, -0.34, 0.75, 0.215, 0.18, 0.6],
        [0.4, -0.36, 0.05, 0.18, 0.13],
      ]);
    else
      robe(P, 6, [
        [0, -0.05, 0, 0.27, 0.31, 0.3],
        [0.45, -0.03, 0, 0.21, 0.21, 0.9],
        [1.14, 0.01, 0, 0.15, 0.115],
      ]);
  });
  if (!fine) return;
  // a mantle whose hem runs askew, and sleeves that meet at the lamp, or hands thrown up
  const [ny, nz] = NECK[pose],
    f = shape === 1 ? -1 : 1;
  P.style({ edge: 0.35, strength: 0.14 + 0.26 * ((shape + 1) % 2), color: '#C9D6E4', glow: 0.5 }, () => {
    const R = [
      [-0.42, 0.25, 0.2, 0.1],
      [-0.12, 0.228, 0.135, 0.02],
      [-0.01, 0.075, 0.08, 0],
    ].map(([y, w, d, k]) => ngon(8, 1).map(([x, q]) => [x * w, ny + y + x * k * f, nz + q * d]));
    for (let i = 1; i < 3; i++) for (let j = 0; j < 8; j++) P.quad(R[i - 1][j], R[i - 1][(j + 1) % 8], R[i][(j + 1) % 8], R[i][j]);
  });
  for (const s of [1, -1]) {
    const T = (a, b, c) => (s > 0 ? P.tri(a, b, c, { edge: 0.3 }) : P.tri(a, c, b, { edge: 0.3 })),
      q = (x, y, z) => [s * x, ny + y, nz + z];
    if (pose !== 'cheer') {
      const e = q(0.28, -0.48, 0.0),
        h = q(0.04, -0.36, 0.33),
        d = q(0.16, -0.64, 0.16),
        u = q(0.18, -0.2, 0.09);
      T(u, h, e);
      T(e, h, d);
      T(d, h, u);
    } else {
      // sleeves that have fallen back from hands held high
      const a = [q(0.1, -0.07, 0.09), q(0.22, -0.15, 0.08), q(0.22, -0.23, -0.05), q(0.1, -0.09, -0.08)],
        b = [q(0.26, 0.34, 0.17), q(0.32, 0.32, 0.17), q(0.32, 0.32, 0.11), q(0.26, 0.34, 0.11)];
      for (let i = 0; i < 4; i++) {
        const l = [a[i], a[(i + 1) % 4], b[(i + 1) % 4], b[i]];
        P.face(s > 0 ? l : l.reverse(), { edge: 0.3 });
      }
      P.face(s > 0 ? b : b.slice().reverse(), { edge: 0.8 });
    }
  }
}
NECK.cheer = NECK.up;
/** The lights somebody wears, over the middle of the neck: a lamp before the breast, a clasp behind; and a stole, for those who came for a team. */
function lights(P, hue, fan, fine, up = false) {
  P.use('glow', { color: hue, strength: fan ? 0.62 : 0.8 }, () => {
    const s = fine ? 0.055 : 0.11,
      y = -0.36,
      z = 0.36;
    if (fine) P.diamond({ h: 0.2, w: 0.12, d: 0.12, y, z, mat: 'glow', color: hue, strength: 1 });
    else P.quad([0, y - 0.17, z], [s, y, z], [0, y + 0.17, z - 0.09], [-s, y, z], { strength: 1 });
    P.quad([0, -0.38, -0.215], [-s, -0.22, -0.19], [0, fine ? -0.08 : -0.04, fine ? -0.13 : -0.11], [s, -0.22, -0.19]);
    if (!fan) return;
    for (const q of [-1, 1]) {
      const L = (a, o) => P.face(q > 0 ? a : a.slice().reverse(), o),
        x = (v) => q * v,
        w = fine ? 0 : 0.03;
      L([[x(0.06 - w), -0.4, 0.21], [x(0.15 + w), -0.42, 0.2], [x(0.17 + w), -0.1, 0.135], [x(0.07 - w), -0.07, 0.14]]); // prettier-ignore
      L([[x(0.07 - w), -0.07, 0.14], [x(0.17 + w), -0.1, 0.135], [x(0.19 + w), -0.055, -0.02], [x(0.08), 0.0, -0.02]]); // prettier-ignore
      if (fine) L([[x(0.08), 0, -0.02], [x(0.19), -0.055, -0.02], [x(0.15), -0.17, -0.165], [x(0.05), -0.12, -0.155]]); // prettier-ignore
    }
  });
}
const three = (T, kind) => (P) => {
  for (const [x, z, s, shape, hue] of T)
    P.stone({}, () =>
      P.at({ p: [x, -0.42 * (1 - s), z], s }, () => {
        P.style({ color: HUES[hue], glow: 0.48 }, () => body(P, shape, 'sit', false)); // the lamp shines on the robe
        P.at({ p: [0, ...NECK.sit] }, () => {
          P.style({ strength: 0.1 + 0.15 * shape }, () => head(P, shape, false));
          lights(P, HUES[hue], kind < 2, false);
        });
      }),
    );
};
const person = (shape, pose) => (P) => {
  body(P, shape, pose, true);
  P.at({ p: [0, ...NECK[pose]] }, () => P.style({ strength: 0.1 + 0.15 * shape, color: '#C9D6E4', glow: 0.35 }, () => head(P, shape, true)));
};

// ------------------------------------------------------------------ the crowd
export function build(A, plan) {
  const hi = A.detail > 0,
    G = seats(A.detail),
    n = G.length,
    { p: O, ry } = plan.SLOTS.e,
    KIND = [[], [], [], [], []],
    live = (i) => hi || i % 4 === 0; // on a phone most of them sit still
  G.forEach((g, i) => live(i) && KIND[g.kind].push(i));
  const U = new Float32Array(n), // chance of each, for its own pace
    TH = new Float32Array(n), // how much it takes to get them on their feet
    KEEN = new Float32Array(n);
  G.forEach((g, i) => {
    U[i] = g.h;
    TH[i] = g.kind < 2 ? lerp(0.5, 0.86, (g.h * 7.3) % 1) : lerp(0.66, 1.25, (g.h * 7.3) % 1);
    KEEN[i] = g.kind < 2 ? 1 : 0.35 + 0.4 * ((g.h * 3.7) % 1);
  });

  // --- once a frame: what is going on, and who is near
  const E = { x: 60, y: 80, z: 190 },
    NEAR = hi ? 100 : 0, // threes
    near = new Uint8Array(n),
    LIST = Array.from({ length: 6 }, () => []), // for each shape close by, whom to draw: seated in three shapes, standing, with hands up
    LAMP = HUES.map(() => []),
    M = new Float32Array(NEAR * 3 * 16),
    ML = new Float32Array(NEAR * 3 * 16),
    BINS = new Uint16Array(64),
    KEPT = new Float32Array(n * 16), // the matrices of the threes as they were worked out last
    stale = new Uint8Array(n).fill(1),
    pose = { y: 0, sy: 1, sz: 1, lx: 0, lf: 0, turn: 0, u: 0, g: 0 };
  let now = null,
    clock = -1,
    fine = true,
    far = false,
    q = null,
    lift = 0,
    front = -99,
    level = 0,
    song = 0,
    keen = 0,
    hop = 0,
    tick = 0,
    stride = 1,
    w = 0;
  const FAR = 340;
  /** How a spectator moves at time t: the feet stay, the rest rises, leans and turns. Fills `pose`. */
  const bear = (i, t, own) => {
    const g = G[i],
      h = (U[i] + own) % 1,
      p = (h * 57.3) % TAU,
      s = q.since,
      heat = q.heat;
    let u = g.stand ? 1 : smooth(TH[i], TH[i] + 0.16, heat),
      jump = 0,
      lx = 0.035 * sin(t * (0.5 + 0.4 * h) + p),
      lf = 0.03 * sin(t * 0.37 + p * 2) + KEEN[i] * keen * (1 - u),
      sag = 0,
      won = 0;
    if (g.kind < 2) {
      lx += song * sin(t * 1.75 + g.k * 0.5); // a block sways to its song
      if (u > 0.5 && hop) jump = hop * abs(sin(t * 4.6 + p));
    }
    if (s < 16) {
      const from = 0.1 + 0.5 * h,
        on = smooth(from, from + 0.35, s);
      if (g.kind < 2 && g.kind === q.scorer) {
        won = on * (1 - smooth(8 + 3 * h, 10 + 4 * h, s));
        u = max(u, won);
        jump = max(jump, won * (0.42 - 0.02 * s) * abs(sin(t * (4.7 + 0.9 * h) + p)));
        lx += won * 0.1 * sin(t * 2.6 + p);
      } else if (g.kind < 2) {
        sag = smooth(0.3, 1.4, s) * (1 - smooth(9 + 3 * h, 13 + 3 * h, s));
        if (!g.stand) u *= 1 - sag;
        lf = lerp(lf, 0.5, sag * 0.8);
        lx *= 1 - sag;
      } else if (h < 0.6) {
        won = 0.4 * on * (1 - smooth(4 + 4 * h, 6 + 4 * h, s));
        u = max(u, 2.5 * won);
      }
    }
    if (level > 0.01) {
      // a wave runs round the stands: up, and down again
      const d = ((((front - g.k) % N) + N * 1.5) % N) - N / 2 + 1.1 * (h - 0.5);
      if (d > -2.2 && d < 3.4) {
        const v = level * (d < 0 ? smooth(-2.2, 0, d) : 1 - smooth(0.6, 3.4, d));
        u = max(u, v);
        won = max(won, v * 0.5);
        jump = max(jump, 0.12 * v);
      }
    }
    pose.u = u;
    pose.g = won;
    pose.sy = lerp(1, 1.32, u) * (1 - 0.09 * sag);
    pose.sz = lerp(1, 0.62, u);
    pose.lx = lx;
    pose.lf = lf;
    pose.y = g.foot + 0.42 * pose.sy + jump + g.up * lift;
    // their eyes are on the ball
    const bx = q.ball.p[0] - g.x,
      bz = q.ball.p[2] - g.z,
      a = (bx * g.tx + bz * g.tz) / max(6, bx * g.fx + bz * g.fz);
    pose.turn = clamp(a, -0.75, 0.75) * (0.75 + 0.25 * sin(p));
  };
  /** The matrix of a copy: x along the row, y up and leaning, z forward and turned. */
  const set = (e, o, g) => {
    const { sy, sz, lx, lf, turn, y } = pose;
    e[o] = g.tx;
    e[o + 1] = 0;
    e[o + 2] = g.tz;
    e[o + 3] = 0;
    e[o + 4] = (g.tx * lx + g.fx * lf) * sy;
    e[o + 5] = sy;
    e[o + 6] = (g.tz * lx + g.fz * lf) * sy;
    e[o + 7] = 0;
    e[o + 8] = (g.fx + g.tx * turn) * sz;
    e[o + 9] = 0;
    e[o + 10] = (g.fz + g.tz * turn) * sz;
    e[o + 11] = 0;
    e[o + 12] = g.x;
    e[o + 13] = g.y + y;
    e[o + 14] = g.z;
    e[o + 15] = 1;
  };
  const frame = (t, env) => {
    if (env === now && t === clock) return;
    now = env;
    if (abs(t - clock) > 0.25 || env.w !== w) stale.fill(1);
    clock = t;
    w = env.w;
    tick++;
    if (env.eye) {
      const x = env.eye[0] - O[0],
        z = env.eye[2] - O[2];
      E.x = cos(ry) * x - sin(ry) * z;
      E.y = env.eye[1] - O[1];
      E.z = sin(ry) * x + cos(ry) * z;
    }
    const D = hypot(E.x, E.y - 10, E.z),
      out = hypot(E.x / EA, E.z / EB);
    fine = D < FAR && !(out > 1.25 && E.y < 24); // from the streets one sees no more than the upper rows, over the low arcade
    far = !fine && D < 1500;
    lift = env.w <= 0 ? env.w : env.w + 2.2 * env.w * env.w; // as the shader moves the stones
    for (const L of LIST) L.length = 0;
    for (const L of LAMP) L.length = 0;
    if (!fine) {
      stale.fill(1);
      return;
    }
    q = matchAt(t);
    song = 0.13 * smooth(0.3, 0.5, q.heat);
    keen = 0.3 * smooth(0.3, 0.75, q.heat);
    hop = 0.07 * smooth(0.7, 0.9, q.heat);
    // every 76 s, unless there is something better to look at, a wave starts behind the amber goal and runs once round
    const r = (t + 70) % 76;
    level = smooth(0, 1.5, r) * (1 - smooth(18.5, 20.5, r)) * smooth(13, 17, q.since) * (1 - smooth(0.66, 0.84, q.heat));
    front = 70 - 4.6 * r;
    // what moves slowly need not be worked out for every picture: the threes take turns
    stride = q.since < 14 || level > 0.01 ? 2 : 4;
    if (!NEAR) return;
    near.fill(0);
    if (D > 170) return;
    // the nearest, as many as there is room for
    BINS.fill(0);
    const dist = (g) => Math.sqrt((g.x - E.x) ** 2 + (g.y + g.up * lift + 0.5 - E.y) ** 2 + (g.z - E.z) ** 2);
    for (let i = 0; i < n; i++) {
      const d = dist(G[i]);
      if (d < 21) BINS[floor(d * 3)]++;
    }
    let reach = 0;
    for (let c = 0; reach < 63 && (c += BINS[reach]) <= NEAR;) reach++;
    for (let i = 0, m = 0; i < n; i++) {
      const g = G[i];
      if (dist(g) * 3 >= reach) continue;
      near[i] = stale[i] = 1;
      for (let j = 0; j < 3; j++) alone(i, j, t, m++);
    }
  };
  /** The same for one of three close by, who has a pace of their own and is drawn upright or seated: matrix number m for the body, and one for the lights. */
  function alone(i, j, t, m) {
    const g = G[i],
      [dx, dz, s, shape, hue] = THREES[g.kind][j],
      own = (j * 0.381 + U[i] * 13.7) % 1,
      c = (own * 31) % 1;
    bear(i, t, own);
    const { u, lx, y } = pose,
      up = u > 0.5,
      lf = pose.lf * (up ? 0.6 : 1),
      a = Math.atan(pose.turn) * (up ? 1 : 0.7) + 0.24 * (c - 0.5),
      k = s * (up ? lerp(0.86, 1, 2 * u - 1) : lerp(1, 1.22, 2 * u)), // the two poses meet half way
      fz = up ? 0.12 : dz, // whoever stands up stands before the seat
      l = hypot(g.tx, g.tz),
      tx = g.tx / l,
      tz = g.tz / l,
      ca = cos(a) * s,
      sa = sin(a) * s,
      [h, z] = NECK[up ? 'up' : 'sit'],
      o = m * 16;
    M[o] = tx * ca - g.fx * sa;
    M[o + 2] = tz * ca - g.fz * sa;
    M[o + 4] = (tx * lx + g.fx * lf) * k;
    M[o + 5] = k;
    M[o + 6] = (tz * lx + g.fz * lf) * k;
    M[o + 8] = g.fx * ca + tx * sa;
    M[o + 10] = g.fz * ca + tz * sa;
    M[o + 12] = g.x + g.tx * dx + g.fx * fz;
    M[o + 13] = g.y + y - 0.42 * pose.sy + (up ? 0 : 0.42 * k);
    M[o + 14] = g.z + g.tz * dx + g.fz * fz;
    M[o + 15] = 1;
    for (let e = 0; e < 16; e++) ML[o + e] = M[o + e];
    for (let e = 0; e < 3; e++) ML[o + 12 + e] += M[o + 4 + e] * h + M[o + 8 + e] * z;
    LIST[!up ? shape : pose.g > 0.3 && c < 0.8 ? 5 : c % 0.5 < 0.25 ? 3 : 4].push(m);
    LAMP[hue].push(m);
  }

  // --- the many
  THREES.forEach((T, kind) => {
    const K = KIND[kind];
    if (K.length)
      A.mover('crowd.three' + kind, three(T, kind), K.length, (c, t, m, env) => {
        if (!c) frame(t, env);
        const i = K[c];
        if (!fine || near[i]) return false;
        if (stale[i] || (i + tick) % stride === 0) {
          bear(i, t, 0);
          set(KEPT, i * 16, G[i]);
          stale[i] = 0;
        }
        m.fromArray(KEPT, i * 16);
      });
  });
  // --- the near
  const from = (B, L) => (c, t, m, env) => {
    if (!c) frame(t, env);
    if (c >= L.length) return false;
    m.fromArray(B, L[c] * 16);
  };
  if (NEAR) {
    [person(0, 'sit'), person(1, 'sit'), person(2, 'sit'), person(1, 'up'), person(2, 'up'), person(0, 'cheer')].forEach((f, i) =>
      A.mover('crowd.near' + i, f, NEAR * 3, from(M, LIST[i])),
    );
    HUES.forEach((c, i) => A.mover('crowd.lamp' + i, (P) => lights(P, c, i < 2, true), NEAR * 3, from(ML, LAMP[i])));
  }
  // --- all of them from far away (and on a phone those who do not move): a wedge of stone and a spark each
  const still = (P, L) => {
    for (const up of new Set(L.map((g) => g.up)))
      P.stone({ drift: [0, up, 0] }, () => {
        for (const g of L)
          if (g.up === up)
            for (const [dx, dz, s, , hue] of THREES[g.kind]) {
              const o = [g.x + g.tx * dx + g.fx * (dz - 0.2), g.y + (g.stand ? 0 : -0.3), g.z + g.tz * dx + g.fz * (dz - 0.2)],
                h = (g.stand ? 1.8 : 1.3) * s,
                p = (x, y, z) => [o[0] + g.tx * x + g.fx * z, o[1] + y, o[2] + g.tz * x + g.fz * z],
                R = [[-0.25, 0.26], [0.25, 0.26], [0, -0.3]], // prettier-ignore
                lo = R.map(([x, z]) => p(x, 0, z)),
                top = R.map(([x, z]) => p(x * 0.32, h, z * 0.3 - 0.06)),
                fan = g.kind < 2;
              P.style({ strength: 0.35 }, () => {
                for (let i = 0; i < 3; i++) P.quad(lo[i], lo[(i + 1) % 3], top[(i + 1) % 3], top[i], { ao: [0.5, 0.5, 1, 1] });
              });
              P.use('glow', { color: HUES[hue], strength: fan ? 0.75 : 0.9 }, () => {
                const w = fan ? 0.17 : 0.1,
                  a = h - (fan ? 0.75 : 0.68),
                  b = h - (fan ? 0.32 : 0.45);
                P.quad(p(-w, a, 0.27), p(w, a, 0.27), p(w, b, 0.2), p(-w, b, 0.2));
              });
            }
      });
  };
  A.mover(
    'crowd.far',
    (P) => still(P, hi ? G : G.filter((_, i) => !live(i))),
    1,
    (i, t, m, env) => {
      frame(t, env);
      return hi ? far : fine || far;
    },
  );
  matchAt(12); // the match is worked out at the first question: now, and not when somebody comes near
  atmosphere(A, { G, KIND, frame, near, bear, pose, on: () => fine, match: () => q, lift: () => lift });
}

// ------------------------------------------------------------------ what hangs over them
/** The sign of a team: the two tiles that pave the whole city, the square and the rhomb. */
const SIGN = [
  [[0, -0.5], [0.5, 0], [0, 0.5], [-0.5, 0]],
  [[0, -0.66], [0.273, 0], [0, 0.66], [-0.273, 0]],
]; // prettier-ignore
/** A cloth of hard light that hangs from y = 0: w wide, h long, cut askew at the foot, with the sign of the team in it. */
function cloth(P, team, w, h, { rows = 4, strength = 0.7 } = {}) {
  const x = w / 2,
    cutAt = team ? [0, -w * 0.5] : [-w * 0.5, 0]; // one falls to the left, the other to the right
  P.use('light', { color: TEAM[team], strength }, () => {
    const y = (i, s) => -(h + (s < 0 ? cutAt[0] : cutAt[1])) * (i / rows),
      b = min(0.16, w * 0.09);
    for (let i = 0; i < rows; i++)
      for (const [x0, x1, e0, e1] of [
        [-x, -x + b, 1, 0],
        [-x + b, x - b, 0, 0],
        [x - b, x, 0, 1],
      ]) {
        const v = (j, q) => lerp(y(j, -1), y(j, 1), (q + x) / w),
          t = i ? 0 : 1,
          l = i === rows - 1 ? 1 : 0;
        both(P, [[x0, v(i + 1, x0), 0], [x1, v(i + 1, x1), 0], [x1, v(i, x1), 0], [x0, v(i, x0), 0]], { edge: [max(e0, l), max(e1, l), max(e1, t), max(e0, t)] }); // prettier-ignore
      }
  });
  P.use('glow', { color: TEAM[team], strength: 0.95 }, () => {
    const S = SIGN[team].map(([a, b]) => [a * w * 0.56, b * w * 0.56 - h * 0.4]);
    for (const z of [0.03, -0.03]) {
      const ring = S.map((p, i) => {
        const q = S[(i + 1) % 4],
          c = (p) => [p[0] * 0.72, (p[1] + h * 0.4) * 0.72 - h * 0.4];
        return [p, q, c(q), c(p)].map(([a, b]) => [a, b, z]);
      });
      for (const r of ring) P.face(z > 0 ? r : r.slice().reverse());
    }
  });
}
function atmosphere(A, { G, KIND, frame, near, bear, pose, on, match, lift }) {
  const hi = A.detail > 0,
    R = rng(29);
  // --- long cloths in every second bay of the loggia over the blocks, let down from its roof
  for (const team of [0, 1]) {
    const K = hi ? [23.5, 25.5, 27.5, 29.5, 31.5] : [25.5, 29.5],
      at = K.map((k) => {
        const s = team ? 85 - k : k,
          [x, z] = pt(s, -9.4),
          [a, b] = pt(s, -10.4);
        return { p: [x, 36.9, z], ry: atan2(a - x, b - z) };
      });
    A.mover(
      'crowd.banner' + team,
      (P) => cloth(P, team, 3, 7.4),
      at.length,
      (i, t, m, env) => {
        if (!i) frame(t, env);
        const { p, ry } = at[i],
          s = 0.035 * sin(t * 0.7 + i * 1.9) + 0.02 * sin(t * 1.9 + i),
          e = m.makeRotationY(ry).elements;
        e[4] = -sin(ry) * s;
        e[6] = -cos(ry) * s;
        m.setPosition(p[0], p[1] + 1.35 * (env.w <= 0 ? env.w : env.w + 2.2 * env.w * env.w), p[2]);
      },
    );
  }
  // --- standards that supporters carry on staves
  for (const team of [0, 1]) {
    const K = KIND[team].filter((i) => !G[i].stand && share(G[i].k, team) > 0.5),
      S = Array.from({ length: min(K.length, hi ? 17 : 4) }, (_, i) => K[floor(((i + 0.8 * R()) / (hi ? 17 : 4)) * K.length)]);
    if (!S.length) continue;
    A.mover(
      'crowd.standard' + team,
      (P) => {
        P.at({ p: [0, 3.3, 0.05] }, () => cloth(P, team, 1.15, 1.5, { rows: 2, strength: 0.9 }));
        P.style({ edge: 0.6 }, () => {
          P.loft(rect(0.05, 0.05), [[0, 0], [0, 3.55]], { cap: [false, false] }); // prettier-ignore
          P.loft(rect(1.3, 0.05), [[0, 3.3], [0, 3.36]]); // prettier-ignore
        });
        P.use('glow', { color: TEAM[team], strength: 1 }, () => P.diamond({ h: 0.34, w: 0.2, d: 0.2, y: 3.8, mat: 'glow', color: TEAM[team], strength: 1 })); // prettier-ignore
      },
      S.length,
      (c, t, m, env) => {
        if (!c) frame(t, env);
        if (!on()) return false;
        const i = S[c],
          g = G[i];
        bear(i, t, 0);
        const v = 0.09 + 0.3 * max(pose.g, pose.u * 0.5),
          a = v * sin(t * (1.3 + 1.6 * pose.g) + c * 2.4),
          b = 0.1 + 0.6 * v * cos(t * 1.1 + c);
        const e = m.elements;
        e[0] = g.tx;
        e[2] = g.tz;
        e[4] = g.tx * a + g.fx * b;
        e[6] = g.tz * a + g.fz * b;
        e[8] = g.fx;
        e[10] = g.fz;
        m.setPosition(g.x + g.tx * 0.6 - g.fx * 0.1, g.y + pose.y - 0.1 + 0.5 * pose.u, g.z + g.tz * 0.6 - g.fz * 0.1);
      },
    );
    // --- and scarves of light, held high between two hands when there is reason to
    const H = KIND[team].filter((_, i) => i % (hi ? 2 : 3) === 0);
    A.mover(
      'crowd.scarf' + team,
      (P) =>
        P.use('glow', { color: TEAM[team], strength: 0.85 }, () => {
          const x = [-0.44, -0.16, 0.16, 0.44],
            y = [0.06, 0, 0, 0.06];
          for (let i = 0; i < 3; i++)
            both(P, [[x[i], y[i] - 0.06, 0], [x[i + 1], y[i + 1] - 0.06, 0], [x[i + 1], y[i + 1] + 0.06, 0.02], [x[i], y[i] + 0.06, 0.02]]); // prettier-ignore
          for (const s of [-1, 1]) both(P, [[s * 0.4, -0.2, 0.02], [s * 0.46, -0.17, 0.02], [s * 0.48, 0, 0], [s * 0.4, 0, 0]]); // prettier-ignore
        }),
      H.length,
      (c, t, m, env) => {
        if (!c) frame(t, env);
        if (!on()) return false;
        const i = H[c],
          g = G[i],
          s = match();
        if (s.since > 15 && s.heat < 0.6) return false;
        const j = c % 3,
          T = THREES[g.kind][j];
        bear(i, t, near[i] ? (j * 0.381 + ((g.h * 13.7) % 1)) % 1 : 0);
        const v = smooth(0.35, 0.75, pose.g) * (0.7 + 0.3 * sin(t + c));
        if (v < 0.1) return false;
        const e = m.elements,
          a = 0.35 * sin(t * 3.1 + c * 1.7);
        e[0] = g.tx;
        e[1] = a;
        e[2] = g.tz;
        e[8] = g.fx;
        e[10] = g.fz;
        m.setPosition(g.x + g.tx * T[0] + g.fx * 0.2, g.y + pose.y - 0.42 * pose.sy + 1.98 * T[2], g.z + g.tz * T[0] + g.fz * 0.2);
      },
    );
  }
  // --- a goal: tiles of light go up from the block that has scored, squares or rhombs, hang over the arena's edge and sink
  for (const team of [0, 1]) {
    const K = KIND[team].filter((i) => share(G[i].k, team) > 0.4),
      n = hi ? 520 : 60;
    if (!K.length) continue;
    const Q = Array.from({ length: n }, (_, i) => {
      const g = G[K[floor(R() * K.length)]],
        w = 7 + 13 * R();
      return { x: g.x, y: g.y + 2, z: g.z, vx: g.fx * w + 5 * (R() - 0.5), vz: g.fz * w + 5 * (R() - 0.5), up: 6 + 17 * R() ** 1.4, at: 0.25 + 0.7 * R() + (i % 3 === 2 ? 2.2 : 0), s: 0.32 + 0.4 * R() ** 2, fall: 0.7 + 0.8 * R(), a: R() * TAU, b: 1.4 + 2.6 * R() }; // prettier-ignore
    });
    A.mover(
      'crowd.tile' + team,
      (P) =>
        P.use('glow', { color: TEAM[team], strength: 1 }, () =>
          both(
            P,
            SIGN[team].map(([x, y]) => [x, y, 0]),
          ),
        ),
      n,
      (i, t, m, env) => {
        if (!i) frame(t, env);
        if (!on()) return false;
        const g = match(),
          p = Q[i],
          s = g.since - p.at;
        if (g.scorer !== team || s < 0 || s > 13) return false;
        const go = 1 - exp(-1.5 * s),
          y = p.y + p.up * go - p.fall * s - 0.045 * s * s,
          k = p.s * smooth(0, 0.3, s) * (1 - smooth(9, 13, s)),
          a = p.a + p.b * s;
        if (y < 0.9 || k < 0.01) return false;
        m.makeRotationY(a);
        const e = m.elements,
          c = cos(a * 0.83);
        for (const j of [0, 1, 2, 8, 9, 10]) e[j] *= k;
        const ux = e[8] * sin(a * 0.83), // it tumbles
          uz = e[10] * sin(a * 0.83);
        e[4] = ux;
        e[5] = c * k;
        e[6] = uz;
        m.setPosition(p.x + p.vx * go + 0.7 * sin(s * 0.9 + p.a), y, p.z + p.vz * go + 0.7 * cos(s * 0.8 + p.a));
      },
    );
  }
  // --- glints: here and there a lamp is lifted for a moment
  const n = hi ? 90 : 10;
  A.mover(
    'crowd.glint',
    (P) => P.use('glow', { color: 'rise', strength: 1 }, () => P.diamond({ h: 1, w: 0.5, d: 0.5, mat: 'glow', color: 'rise', strength: 1 })),
    n,
    (i, t, m, env) => {
      if (!i) frame(t, env);
      if (!on()) return false;
      const T = 1.6 + (i % 7) * 0.31,
        u = t / T + i * 0.37,
        c = floor(u),
        f = (u - c) * T,
        r = abs(sin(c * 91.7 + i * 37.3) * 4375.85) % 1;
      if (f > 0.5) return false;
      const g = G[floor(r * G.length)],
        k = 0.42 * sin((f / 0.5) * PI);
      m.makeScale(k, k, k);
      m.setPosition(g.x, g.y + g.up * lift() + (g.stand ? 1.75 : 1.2), g.z);
    },
  );
  // --- hawkers go round on the gangway behind the first bank, a tray of small lights hovering before them
  const W = hi ? 8 : 2;
  A.mover(
    'crowd.hawker',
    (P) => {
      body(P, 1, 'up', hi);
      if (!hi) return;
      P.at({ p: [0, ...NECK.up] }, () => head(P, 2, true));
      P.at({ p: [0, 1.12, 0.62] }, () => {
        P.style({ edge: 0.4 }, () => P.loft(ngon(8, 0.4), [[0.05, -0.05], [0, 0], [0.03, 0.03, 1]])); // prettier-ignore
        HUES.forEach((c, i) => {
          const a = (i * TAU) / 6;
          P.diamond({ h: 0.17 + 0.03 * (i % 2), w: 0.1, d: 0.1, x: sin(a) * 0.23, z: cos(a) * 0.23, y: 0.15, mat: 'glow', color: c, strength: 0.9 });
        });
      });
      P.at({ p: [0, ...NECK.up] }, () => lights(P, 'rise', false, true));
    },
    W,
    (i, t, m, env) => {
      if (!i) frame(t, env);
      if (!on()) return false;
      const f = i % 2 ? -1 : 1,
        u = t / 13 + i * 0.43,
        k = (i * N) / W + f * 1.9 * (floor(u) + smooth(0.35, 1, u % 1)), // a few steps, and a stop
        o = -38.6 - 0.9 * (i % 2),
        [x, z] = pt(k, o),
        [a, b] = pt(k + 0.1 * f, o),
        walk = smooth(0.3, 0.42, u % 1) * (1 - smooth(0.9, 1, u % 1)),
        [c, d] = pt(k, o - 1),
        y = atan2(c - x, d - z),
        r = atan2(a - x, b - z),
        turn = ((r - y + 3 * PI) % TAU) - PI; // a stop is for looking at the match, like everybody
      m.makeRotationY(y + turn * walk);
      m.setPosition(x, 8.2 + 0.03 * sin(t * 1.6 + i), z);
    },
  );
}
