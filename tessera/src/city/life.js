// The life of the city, which is what gives it a size. Everything here moves, and every way starts and ends somewhere that makes sense.
// People drift along the streets of the tesseract, a hand's breadth above the floor, each over a small tile of light. Whoever reaches
// a pad leaves in a column of light and steps out of another column, on another pad, in the same moment.
// The tram glides round the outer pads and skips the monuments through its gates. Skiffs keep to four lanes on two levels in the gap
// between the terraces and the towers, so nothing ever flies near the tether; amber beacons hang where the lanes turn. Barges carry cut
// stone low over the Lacus, under the bridges.
import { ngon, rect, lerp, smooth, rng, clamp } from '../kit/solids.js';
import { EDGE, TES, FORUM, SLOTS } from './plan.js';
import { PADS } from './pads.js';
import { RADIALS, LINKS, GANGS, STOPS } from './bridges.js';
import { CLEAR } from './streets.js';

const { sin, cos, PI, atan2, abs, max, min, hypot, floor, round, ceil, sign } = Math,
  TAU = 2 * PI;

// ------------------------------------------------------------------ ways
/** Corners [[x, y, z]..], rounded in plan, heights straight from one to the next, then cut into equal steps. at(s) -> [x, y, z, dx, dz]. */
function way(P, { loop = false, round: q = 5, step = 1, ground = null } = {}) {
  const n = P.length,
    raw = [],
    g = (i) => P[(i + n) % n],
    mix = (a, b, t) => [lerp(a[0], b[0], t), lerp(a[1], b[1], t), lerp(a[2], b[2], t)],
    d = (a, b) => hypot(a[0] - b[0], a[2] - b[2]) || 1e-6;
  for (let i = 0; i < n; i++) {
    if (!loop && (!i || i === n - 1)) {
      raw.push(P[i]);
      continue;
    }
    const b = P[i],
      a = mix(b, g(i - 1), min(0.5, q / d(b, g(i - 1)))),
      c = mix(b, g(i + 1), min(0.5, q / d(b, g(i + 1))));
    for (let j = 0; j <= 4; j++) {
      const t = j / 4,
        e = mix(mix(a, b, t), mix(b, c, t), t);
      e[1] = t < 0.5 ? lerp(a[1], b[1], 2 * t) : lerp(b[1], c[1], 2 * t - 1);
      raw.push(e);
    }
  }
  if (loop) raw.push(raw[0]);
  const L = [0];
  for (let i = 1; i < raw.length; i++) L.push(L[i - 1] + d(raw[i], raw[i - 1]));
  const len = L[L.length - 1],
    N = max(2, round(len / step)),
    Q = new Float32Array((N + 1) * 3);
  for (let i = 0, j = 0; i <= N; i++) {
    const s = (i / N) * len;
    while (j < raw.length - 2 && L[j + 1] < s) j++;
    const p = mix(raw[j], raw[j + 1], clamp((s - L[j]) / (L[j + 1] - L[j] || 1)));
    if (ground) p[1] = ground(...p);
    Q.set(p, i * 3);
  }
  const o = [0, 0, 0, 0, 0];
  return {
    len,
    loop,
    at(s) {
      let u = s / len;
      u = (loop ? u - floor(u) : clamp(u)) * N;
      const i = min(N - 1, floor(u)),
        f = u - i,
        k = i * 3;
      for (let c = 0; c < 3; c++) o[c] = Q[k + c] + (Q[k + 3 + c] - Q[k + c]) * f;
      const x = Q[k + 3] - Q[k],
        z = Q[k + 5] - Q[k + 2],
        l = hypot(x, z) || 1;
      o[3] = x / l;
      o[4] = z / l;
      return o;
    },
  };
}
const polar = (a, r, y = 0) => [sin(a) * r, y, cos(a) * r];
/** A point of a slot's own frame in the city. */
const inSlot = (k) => {
  const { p, ry } = SLOTS[k],
    c = cos(ry),
    s = sin(ry);
  return (x, z, y = 0) => [p[0] + c * x + s * z, p[1] + y, p[2] - s * x + c * z];
};
/** A point in the frame of a bearing: r from the centre of the city, x across. */
const along =
  (a) =>
  (r, x = 0, y = 0) => [x * cos(a) + r * sin(a), y, -x * sin(a) + r * cos(a)];
/** The same on a radial bridge, z from the Forum's edge, at the height of its deck. */
const on = (R) => {
  const p = along(R.a);
  return (z, x = 0, up = 0) => p(FORUM.apothem + z, x, R.y(clamp(z, 0, R.L)) + up);
};
const STARS = TES.edges
  .filter((e) => e.kind === 'star')
  .map((e) => {
    const p = PADS[e.a].p,
      q = PADS[e.b].p,
      d = [(q[0] - p[0]) / EDGE, (q[2] - p[2]) / EDGE];
    return { ...e, p, q, d, c: p[0] * d[1] - p[2] * d[0] };
  });
/** The floor of the Forum: flat, but the lines of the star lie on it as slabs of light. */
const forum = (x, y, z) => {
  const r = hypot(x, z);
  return r > 74.5 && r < 150 && y < 0.6 ? (STARS.some(({ d, c }) => abs(x * d[1] - z * d[0] - c) < 1.1) ? 0.3 : 0.05) : y;
};

/** The ways into the monuments, each in its own frame: how far from the axis, then [z, height, how far now] up its steps to where it swallows people. */
const DOORS = {
  s: [2.7, [78, 0], [33, 0], [28, 2.2], [0.3, 2.2]],
  n: [4.2, [82.6, 0], [80.9, 0.2], [73.4, 4.5], [69.8, 4.7], [62.6, 8.9], [59.3, 9.1], [51.4, 13.4], [49, 13.8]],
  w: [1.6, [78, 0], [69, 0], [65, 1.3], [37.6, 1.35], [30.6, 3.6], [10, 3.6]],
  // here a stair of light climbs along the wall of the passage; then along the gangway of the bowl, to a door under its upper tiers
  e: [
    2.15,
    [82.6, 0],
    [80.5, 0.5],
    [51.7, 0.55],
    [38.9, 8.1],
    [37.1, 8.1],
    [36.4, 8.1, 9.7],
    [35.1, 8.1, 16.4],
    [33.2, 8.1, 23.2],
    [30.2, 8.1, 30.2],
    [26, 8.1, 37.1],
    [20.4, 8.1, 43.8],
    [13.2, 8.1, 49.3],
    [6.9, 8.1, 51.2],
    [8.2, 8.1, 55.6],
  ],
  ne: [4.6, [78, 0.2], [30, 0.2], [-34, 0.2]],
  nw: [3.2, [78, 0], [30, 0], [21.5, 1.4], [6, 1.2]],
  se: [1.6, [78, 0], [49.8, 0], [40, 4.1], [26, 4.1], [20.9, 4.1, 0.45]],
  sw: [3.6, [78, 0], [55, 0], [46.4, 3.8, 2.4], [45, 4.1, 0.9], [42.9, 4.1, 0.45]],
};
/** From a side opening of each terrace round its building to the front. */
const ROUND = {
  s: [
    [98, 8],
    [98, 40],
    [80, 58],
    [52, 66],
    [14, 74],
  ],
  n: [
    [97, 14],
    [97, 42],
    [76, 66],
    [54, 79],
    [34, 82.4],
    [10, 82.6],
  ],
  e: [
    [102, 14],
    [97, 40],
    [74, 66],
    [46, 80],
    [24, 81.8],
    [17, 82.4],
    [8, 86],
  ],
  w: [
    [103, 10],
    [103, 38],
    [80, 60],
    [58, 76],
    [14, 78],
  ],
  ne: [
    [96, 4],
    [60, 4],
    [20, 3],
  ],
  nw: [
    [98, 8],
    [98, 40],
    [80, 56],
    [40, 62],
    [14, 66],
  ],
  se: [
    [101, 16],
    [98, 42],
    [70, 62],
    [30, 68],
    [10, 70],
  ],
  sw: [
    [101, 16],
    [98, 42],
    [70, 62],
    [36, 70],
    [10, 72],
  ],
};

/** Every way there is, one direction each, and how many parties are on it. */
function ways() {
  const out = [],
    add = (kind, n, P, o) => out.push({ kind, n, ...way(P, { ground: forum, ...o }) }),
    R = Object.fromEntries(RADIALS.map((r) => [r.k, r])),
    turn = (a, b) => ((((b - a) % TAU) + 3 * PI) % TAU) - PI;
  // from one monument to another: over the bridge, up the steps of the Umbilicus, round its ambulatory and out by another axis. Everybody keeps right
  const half = (k, o) => {
    const q = inSlot(k),
      r = R[k],
      b = on(r),
      p = along(r.a),
      [x, ...door] = DOORS[k],
      X = 1.9 * o;
    return [
      ...door.reverse().map(([z, y, w = x]) => q(-w * o, z, y)),
      ...[r.L - 3, r.L * 0.75, r.L * 0.5, r.L * 0.25, 3].map((z) => b(z, X)),
      p(110, X),
      p(74.4, X, 0.05),
      p(65.8, X, 3.6),
      p(57.6, X, 3.65),
      p(52, X, 3.65),
    ];
  };
  for (const [j, k] of [
    ['s', 'n'],
    ['n', 'e'],
    ['e', 'w'],
    ['w', 's'],
    ['ne', 'sw'],
    ['sw', 'nw'],
    ['nw', 'se'],
    ['se', 'ne'],
  ]) {
    const a = R[j].a,
      D = turn(a, R[k].a),
      m = round(abs(D) / 0.35),
      arc = [];
    for (let i = 0; i <= m; i++) arc.push(polar(a + (D * i) / m, 45.3 - sign(D) * 1.1, 3.8));
    add('grand', 5, [...half(j, 1), ...arc, ...half(k, -1).reverse()], { round: 4 });
  }
  // the promenade of the Forum, one way inside, the other way outside
  for (const [r, s] of [
    [112, 1],
    [128, -1],
  ])
    add(
      'promenade',
      9,
      Array.from({ length: 24 }, (_, i) => polar((s * i * TAU) / 24, r)),
      { loop: true, round: 14 },
    );
  // beside the lines of the star, from pad to pad, with a bow round the steps in the middle. At both ends the way out is between two kerb posts
  for (const e of STARS) {
    const { p, d } = e,
      at = (t) => [p[0] + d[0] * t - d[1] * 2.2, 0, p[2] + d[1] * t + d[0] * 2.2],
      [a, b] = [at(122), at(198)].map((v) => atan2(v[0], v[2])),
      D = turn(a, b);
    const leave = (i, f) => {
      const { p, a } = PADS[i],
        s = sign(f * (d[0] * cos(a) - d[1] * sin(a))) || 1,
        v = along(a),
        r = hypot(p[0], p[2]);
      return [p, v(r - 7, 2.1 * s, 0.62), v(r - 8, 2 * s, 0.36), v(r - 9.8, 1.9 * s, 0.06), v(r - 15, 1.6 * s)];
    };
    add('star', 2, [
      ...leave(e.a, 1),
      at(30),
      at(70),
      ...[0, 0.25, 0.5, 0.75, 1].map((t) => polar(a + D * t, 78.6)),
      at(250),
      at(290),
      ...leave(e.b, -1).reverse(),
    ]);
  }
  // the links, round the eye of the belvedere, every second one inward
  LINKS.forEach((K, i) => {
    const { d } = K,
      side = i % 4 < 2 ? 1 : -1,
      P = (s, x = 0, y = K.y(s)) => {
        const [a, b] = K.at(s);
        return [a - d[1] * x, y + 0.04, b + d[0] * x];
      },
      M = (K.s1 + K.s2) / 2,
      Y = K.R.knot,
      run = (a, b, n) => Array.from({ length: n + 1 }, (_, j) => P(lerp(a, b, j / n)));
    const L = [
      K.from.p,
      ...run(K.s0, K.s1, 4),
      P(M - 6.6, 0, Y),
      ...[35, 60, 90, 120, 145].map((a) => P(M - 5.3 * cos((a * PI) / 180), 5.3 * sin((a * PI) / 180) * side, Y)),
      P(M + 6.6, 0, Y),
      ...run(K.s2, K.s3, 10),
      K.to.p,
    ];
    add('link', 1, i % 2 ? L.reverse() : L, { round: 1.6 });
  });
  // the ring street: off a pad, past the tram's gate, round the front of a monument, and on to the next pad
  RADIALS.forEach(({ k }, i) => {
    const q = inSlot(k),
      arm = (s) => {
        const G = GANGS.find((g) => g.slot === k && g.s === s),
          P = (u, f) => {
            const [x, y, z] = G.at(u);
            return q(x, z + f, y);
          };
        return [
          G.pad.p,
          P(1, 0.4),
          P(0.8, 0.8),
          P(0.6, 1.5),
          P(0.4, 2.7),
          P(0.24, 3.9),
          P(0.12, 4.5),
          P(0.02, 4.5),
          q(s * 103, 4.4, 0.05),
          ...ROUND[k].map(([x, z]) => q(s * x, z, 0.05)),
        ];
      },
      L = [...arm(1), ...arm(-1).reverse()];
    add('ring', 2, i % 2 ? L : L.reverse(), { round: 4 });
  });
  // up one footway of a cardinal bridge and back down the other
  for (const r of RADIALS.filter((r) => r.main)) {
    const b = on(r),
      z = [13, 30, 50, r.L / 2, r.L - 50, r.L - 30, r.L - 13];
    add('footway', 2, [...z.map((v) => b(v, 15.1, 0.16)), ...z.reverse().map((v) => b(v, -15.1, 0.16))], { loop: true, round: 3 });
  }
  return out;
}

// ------------------------------------------------------------------ people
const HUES = ['stand', 'watch', 'cross', 'rise'];
/** A figure 1.9 m tall, faceless: a long robe, a mantle whose hem runs askew from one hip to the other knee, wide sleeves that meet at a lamp
 *  held before the breast, a seam of light down the front, a clasp of it behind. 1 is hooded and carries a staff, 2 wears the mantle over the other shoulder. */
const figure =
  (kind, tile = true) =>
  (P) => {
    const color = HUES[kind],
      f = kind % 2 ? -1 : 1,
      hood = kind === 1;
    // rows of n points from the hem upward: [y, half width, half depth, how far forward, how much the left side hangs]
    const skin = (n, rows, close) => {
      const R = rows.map(([y, w, d, z = 0, k = 0]) => ngon(n, 1).map(([x, q]) => [x * w, y + x * k * f, q * d + z]));
      for (let i = 1; i < R.length; i++)
        for (let j = 0; j < n; j++) {
          const l = (j + 1) % n;
          P.quad(R[i - 1][j], R[i - 1][l], R[i][l], R[i][j]);
        }
      if (close) P.face(R[R.length - 1].slice());
    };
    P.style({ edge: 0, strength: 0.15 }, () =>
      skin(6, [
        [0.12, 0.25, 0.32, -0.08],
        [1.12, 0.14, 0.11, 0.01],
      ]),
    );
    P.style({ edge: 0.9 }, () => {
      skin(6, [[0.8, 0.235, 0.215, -0.03, 0.17], [1.41, 0.222, 0.135, 0.01, 0.02], hood ? [1.56, 0.12, 0.12, 0.0] : [1.6, 0.06, 0.07, 0.02]]);
      for (const s of [1, -1]) {
        const e = [s * 0.27, 1.11, -0.02],
          h = [s * 0.045, 1.23, 0.33],
          d = [s * 0.16, 0.86, 0.15],
          u = [s * 0.17, 1.35, 0.08],
          t = (a, b, c) => (s > 0 ? P.tri(a, b, c) : P.tri(a, c, b));
        t(u, h, e);
        t(e, h, d);
        t(d, h, u);
      } // a sleeve
      if (hood)
        skin(6, [
          [1.5, 0.14, 0.14, -0.01],
          [1.76, 0.115, 0.145, 0.0],
          [1.98, 0.025, 0.05, -0.08],
        ]);
    });
    if (hood) P.quad([-0.065, 1.58, 0.136], [0.065, 1.58, 0.136], [0.045, 1.83, 0.112], [-0.045, 1.83, 0.112], { ao: 0.15 });
    else
      P.style({ edge: 1 }, () =>
        skin(
          5,
          [
            [1.6, 0.045, 0.05, 0.02],
            [1.71, 0.074, 0.095, 0.03],
            [1.84, 0.08, 0.102, 0.005],
            [1.925, 0.04, 0.055, -0.015],
          ],
          true,
        ),
      );
    if (hood)
      P.loft(
        rect(0.045, 0.045).map(([x, z]) => [x - 0.36, z + 0.2]),
        [
          [0, 0.12],
          [0, 2.15],
        ],
        { cap: [false, false] },
      );
    P.use('glow', { color, strength: 0.75 }, () => {
      P.quad([-0.025, 0.17, 0.2], [0.025, 0.17, 0.2], [0.025, 1.0, 0.125], [-0.025, 1.0, 0.125]);
      P.diamond({
        h: hood ? 0.34 : 0.22,
        w: 0.14,
        d: 0.13,
        mat: 'glow',
        color,
        strength: 1,
        ...(hood ? { x: -0.36, y: 2.34, z: 0.2 } : { y: 1.28, z: 0.35 }),
      });
    });
    P.use('glow', { color, strength: 0.75 }, () => P.quad([0, 1.12, -0.17], [-0.06, 1.25, -0.148], [0, 1.38, -0.124], [0.06, 1.25, -0.148])); // a clasp between the shoulders, so that nobody is lost from behind
    if (tile)
      P.use('light', { color, strength: 0.6 }, () =>
        P.face(
          ngon(6, 0.42).map(([x, z]) => [x, 0.05, z - 0.02]),
          { edge: 0.8 },
        ),
      );
  };

/** Where people stand: [x, y, z, how many, the way they look (null: at each other)]. */
function standing() {
  const S = [],
    R = rng(11),
    put = (p, n, look = null) => S.push([...p, n, look]);
  for (let i = 0; i < 14; i++) {
    let a, r, p;
    do {
      a = ((i + 0.9 * R()) * TAU) / 14;
      r = 84 + 58 * R();
      p = polar(a, r, 0.05);
    } while (
      CLEAR.some(([x, z, q]) => hypot(p[0] - x, p[2] - z) < q + 1.5) ||
      (abs(sin(4 * a)) * r) / 4 < 6 ||
      abs(r - 112) < 3 ||
      abs(r - 128) < 3 ||
      STARS.some(({ d, c }) => abs(p[0] * d[1] - p[2] * d[0] - c) < 3.4)
    );
    put(p, 2 + floor(R() * 3));
  } // on the Forum, out of everybody's way
  for (const a of [0.4, 3.4]) put(polar(a, 29, 3.8), 3, a + PI); // under the oculus
  for (const r of RADIALS) {
    const q = inSlot(r.k),
      b = on(r),
      v = along(r.a),
      belv = (x, z) => v(EDGE / Math.SQRT2 + z, x, r.knot),
      s = r.main ? 1 : -1;
    put(belv(1.0 * s, 6.1 * s), 2, r.a + (s > 0 ? 0 : PI));
    if (r.main) put(belv(6.0, 0.7), 1, r.a + PI / 2); // belvederes: towards the monument, or the Umbilicus
    if (r.main)
      for (const [z, x] of [
        [34, 16],
        [r.L - 47, -16],
      ])
        put(b(z, x, 0.16), 2, r.a + (sign(x) * PI) / 2); // at the balustrades
    const [x, z] = { s: [40, 57], n: [74, 73], e: [76, 73], w: [78, 72], ne: [46, 22], nw: [44, 52], se: [52, 66], sw: [54, 66] }[r.k];
    for (const f of [1, -1]) put(q(f * x, z, 0.05), 2 + floor(R() * 2)); // before the monuments
  }
  PADS.filter((p) => p.ring === 'outer').forEach((p, i) => {
    if (i % 2) put(along(p.a)(hypot(p.p[0], p.p[2]) + 5.6, 1.7, p.p[1]), 2, p.a);
  }); // waiting for the tram
  return S;
}

function people(A) {
  const R = rng(5),
    hi = A.detail > 0,
    folk = HUES.map(() => []),
    leave = [];
  const kind = () => [0, 0, 0, 1, 2, 2, 3][floor(R() * 7)];
  for (const W of ways()) {
    const n = hi ? W.n : ceil(W.n * 0.4),
      v0 = R();
    for (let i = 0; i < n; i++) {
      const v = lerp(1.5, 2.1, R()),
        T = W.len / v,
        party = { W, T, phase: (i + 0.55 * R()) / n + v0, hash: R() };
      if (W.kind === 'star' || W.kind === 'link' || W.kind === 'ring') leave.push(party);
      const m = hi ? [1, 2, 1, 2, 3][floor(R() * 5)] : 1;
      for (let j = 0; j < m; j++)
        folk[kind()].push({
          party,
          lon: -j * 0.5 - R() * 0.4,
          lat: m > 1 ? (j % 2 ? 1 : -1) * (W.kind === 'link' || W.kind === 'ring' ? 0.36 : 0.5) : 0,
          k: m === 3 && j === 2 ? 0.64 : lerp(0.95, 1.05, R()),
          hash: party.hash,
          t0: R() * TAU,
        });
    }
  }
  for (const [x, y, z, n0, look] of standing()) {
    const h = R(),
      n = hi ? n0 : ceil(n0 / 2),
      r = n > 1 ? 0.42 + 0.17 * n : 0;
    for (let j = 0; j < n; j++) {
      const a = look === null ? (j * TAU) / n + h * 6 : look + PI / 2 + j * PI,
        d = look === null ? r : j ? 0.5 : 0.35;
      folk[kind()].push({
        p: [x + sin(a) * d, y, z + cos(a) * d],
        face: look === null ? a + PI + (R() - 0.5) * 0.7 : look + (R() - 0.5) * 0.5,
        k: lerp(0.94, 1.05, R()),
        hash: h,
        t0: R() * TAU,
      });
    }
  }
  folk.forEach((F, v) =>
    A.mover('life.person' + v, figure(v), F.length, (i, t, m, env) => {
      const f = F[i];
      if (f.hash < env.night * 0.62) return false; // most of them go home
      const up = 0.1 + 0.03 * sin(t * 1.5 + f.t0);
      let k = f.k;
      if (f.p) {
        m.makeRotationY(f.face + 0.16 * sin(t * 0.21 + f.t0)).scale({ x: k, y: k, z: k });
        return m.setPosition(f.p[0], f.p[1] + up, f.p[2]);
      }
      const { W, T, phase } = f.party,
        u = (t / T + phase) % 1,
        s = u * W.len + f.lon;
      if (!W.loop && (s < 0 || s > W.len)) return false;
      const [x, y, z, dx, dz] = W.at(s);
      if (!W.loop) k *= smooth(0, 1.2, s) * smooth(0, 1.2, W.len - s);
      if (k < 0.01) return false;
      m.makeRotationY(atan2(dx, dz)).scale({ x: k, y: k, z: k });
      m.setPosition(x - dz * f.lat, y + up, z + dx * f.lat);
    }),
  );
  // the light in which a party leaves one pad and arrives on the other: it swells as they go and is gone
  const age = (q, t) => {
      const u = (t / q.T + q.phase) % 1;
      return (u > 0.5 ? u - 1 : u) * q.T;
    },
    busy = [];
  let now = -1;
  A.mover(
    'life.flash',
    (P) =>
      P.use('holo', { color: 'cross' }, () => {
        const c = (r, n, y) => ngon(n, r).map(([x, z]) => [x, y, z]);
        for (const [r, n, y, s] of [
          [3.0, 8, 13, 0.75],
          [1.1, 6, 26, 1],
        ]) {
          const a = c(r, n, 0),
            b = c(r, n, y);
          a.forEach((p, i) => {
            const j = (i + 1) % n;
            P.quad(p, a[j], b[j], b[i], { strength: [s, s, 0, 0] });
          });
        }
        const a = c(3.0, 8, 0.05),
          b = c(5.6, 8, 0.05);
        a.forEach((p, i) => {
          const j = (i + 1) % 8;
          P.quad(p, b[i], b[j], a[j], { strength: [0.7, 0, 0, 0.7] });
        });
      }),
    8,
    (i, t, m, env) => {
      if (t !== now) {
        now = t;
        busy.length = 0;
        for (const q of leave)
          if (q.hash >= env.night * 0.62) {
            const a = age(q, t);
            if (a > -0.6 && a < 2.6) busy.push([q.W.at(0).slice(0, 3), a], [q.W.at(q.W.len).slice(0, 3), a]);
          }
      }
      if (i >= busy.length) return false;
      const [p, a] = busy[i],
        k = smooth(-0.6, 0.15, a) * (1 - smooth(0.3, 2.6, a));
      m.makeScale(0.15 + 0.95 * k, 0.5 + 0.7 * smooth(-0.6, 1.2, a), 0.15 + 0.95 * k);
      m.setPosition(p[0], p[1] + 0.06, p[2]);
      return k > 0.02;
    },
  );
}

// ------------------------------------------------------------------ hulls
/** A body along z from sections [[x, y]..], counter-clockwise seen from the front (+z) and listed from back to front. */
function hull(P, S, { edges = [], caps = true } = {}) {
  for (let i = 1; i < S.length; i++) {
    const [z0, a] = S[i - 1],
      [z1, b] = S[i],
      n = a.length;
    for (let j = 0; j < n; j++) {
      const k = (j + 1) % n;
      P.quad([...a[j], z0], [...a[k], z0], [...b[k], z1], [...b[j], z1], { edge: edges[j] || 0 });
    }
  }
  if (caps) {
    const [z0, a] = S[0],
      [z1, b] = S[S.length - 1];
    P.face(a.map((p) => [...p, z0]).reverse(), {});
    P.face(
      b.map((p) => [...p, z1]),
      {},
    );
  }
}

// ------------------------------------------------------------------ the tram
const CAR = 5.2,
  CARS = 5;
// one car: a stone sled, two raking frames, a pane between them on each side, a ridge that hovers over it all, and two people. The first
// and the last car run out into a point, sled below and ridge above, with the glass drawn down between them
const car = (nose) => (P) => {
  const a = -CAR / 2 + 0.12,
    b = CAR / 2 - 0.12,
    hi = P.detail > 0,
    low = (k, y = 0) => [
      [-0.8 * k, 0.36 + y],
      [0.8 * k, 0.36 + y],
      [1.32 * k, 0.74 + y * 0.6],
      [1.2 * k, 1.06],
      [-1.2 * k, 1.06],
      [-1.32 * k, 0.74 + y * 0.6],
    ],
    top = (k, y = 0) => [
      [-0.5 * k, 2.6 + y],
      [0.5 * k, 2.6 + y],
      [0.34 * k, 2.86 + y],
      [-0.34 * k, 2.86 + y],
    ];
  hull(
    P,
    nose
      ? [
          [a, low(1)],
          [b - 1.5, low(1)],
          [b + 2.6, low(0.12, 0.45)],
        ]
      : [
          [a, low(1)],
          [b, low(1)],
        ],
    { edges: [0, 1, 0, 1, 0, 1] },
  );
  hull(
    P,
    nose
      ? [
          [a, top(1)],
          [b - 1.6, top(1)],
          [b + 1.1, top(0.16, -0.75)],
        ]
      : [
          [a, top(1)],
          [b, top(1)],
        ],
    { edges: [0, 1, 0, 1] },
  );
  const e = nose ? b - 1.5 : b,
    X = (y) => lerp(1.2, 0.62, (y - 1.06) / 1.52),
    rake = 0.45; // the side leans in; the frames lean back
  for (const s of [1, -1]) {
    const p = (z, y, out) => [s * (X(y) + out), y, z - ((y - 1.06) / 1.52) * rake],
      q = (A, B, C, D, o) => (s > 0 ? P.quad(A, B, C, D, o) : P.quad(D, C, B, A, o));
    for (const [z0, z1] of [
      [a + rake, a + rake + 0.34],
      [e - 0.34, e],
    ]) {
      q(p(z1, 1.06, 0.05), p(z0, 1.06, 0.05), p(z0, 2.58, 0.05), p(z1, 2.58, 0.05), { edge: 0.6 });
      if (hi)
        for (const [z, f] of [
          [z1, 1],
          [z0, -1],
        ])
          f > 0
            ? q(p(z, 1.06, -0.1), p(z, 1.06, 0.05), p(z, 2.58, 0.05), p(z, 2.58, -0.1), {})
            : q(p(z, 1.06, 0.05), p(z, 1.06, -0.1), p(z, 2.58, -0.1), p(z, 2.58, 0.05), {});
    }
    P.use('light', { strength: 0.32 }, () => {
      const o = { edge: [0.7, 0.7, 0.35, 0.35] },
        c = [p(e - 0.3, 1.08, 0), p(a + rake + 0.3, 1.08, 0), p(a + rake + 0.3, 2.56, 0), p(e - 0.3, 2.56, 0)];
      q(...c, o);
      q(...c.slice().reverse(), { edge: [0.35, 0.35, 0.7, 0.7] });
      if (nose) q([0, 1.02, b + 1.9], p(e, 1.08, 0), p(e, 2.56, 0), [0, 2.0, b + 0.5], { edge: [0.6, 0.6, 0.2, 0.2] });
    });
  }
  P.use('glow', { color: 'cross', strength: 0.8 }, () => {
    P.quad([-0.6, 0.33, a], [0.6, 0.33, a], [0.6, 0.33, e], [-0.6, 0.33, e]);
    if (nose) P.diamond({ h: 0.7, w: 0.3, d: 0.3, y: 1.2, z: b + 2.3, mat: 'glow', color: 'watch', strength: 1 });
  });
  if (hi)
    for (const [x, z, k] of [
      [0.4, 1.0, 0],
      [-0.45, -0.9, 2],
    ])
      P.at({ p: [x, 0.92, nose ? z - 0.7 : z], s: 0.9, ry: x * 3 }, () => figure(k, false)(P));
};
function tram(A) {
  // the line at each pad, by length. A tour: in through the gate, brake, wait, away through the other gate; the next pad follows at once
  const lines = STOPS.map((T) => {
    const P = [];
    for (let i = 0; i <= 60; i++) P.push(T.at(i / 30));
    const L = [0];
    for (let i = 1; i <= 60; i++) L.push(L[i - 1] + hypot(P[i][0] - P[i - 1][0], P[i][2] - P[i - 1][2]));
    return { P, L, stop: L[30], len: L[60] };
  });
  const on = (l, s) => {
    let i = 1;
    while (i < 60 && l.L[i] < s) i++;
    const f = clamp((s - l.L[i - 1]) / (l.L[i] - l.L[i - 1])),
      a = l.P[i - 1],
      b = l.P[i];
    return [lerp(a[0], b[0], f), lerp(a[1], b[1], f), lerp(a[2], b[2], f)];
  };
  const RUN = 9,
    WAIT = 5.5,
    SKIP = 1.6,
    LAP = 2 * RUN + WAIT + SKIP,
    TRAIN = CAR * CARS;
  const place = (i, end) => (n, t, m) => {
    const c = end ? (n % 2 ? CARS - 1 : 0) : 1 + (n % (CARS - 2)),
      q = end ? floor(n / 2) : floor(n / (CARS - 2)),
      u = t / LAP + q * 4,
      k = floor(u),
      l = lines[((k % 8) + 8) % 8],
      v = (u - k) * LAP,
      lead = l.stop + TRAIN / 2; // the middle of the train stops at the pad
    const s0 = v < RUN ? lead * (1 - (1 - v / RUN) ** 2) : v < RUN + WAIT ? lead : lead + (l.len + TRAIN - lead) * ((v - RUN - WAIT) / RUN) ** 2,
      s = s0 - (c + 0.5) * CAR,
      h = CAR / 2;
    const a = max(s - h, 0),
      b = min(s + h, l.len);
    if (b - a < 0.15 || v > 2 * RUN + WAIT) return false; // what has not come through the gate yet, or has gone
    const p = on(l, a),
      r = on(l, b),
      dx = r[0] - p[0],
      dz = r[2] - p[2],
      g = hypot(dx, dz),
      f = end && n % 2 ? PI : 0;
    m.makeRotationY(atan2(dx, dz) + f).scale({ x: 1, y: 1, z: g / CAR });
    m.elements[9] = (f ? p[1] - r[1] : r[1] - p[1]) / CAR;
    m.setPosition((p[0] + r[0]) / 2, (p[1] + r[1]) / 2 + 0.1 + 0.04 * sin(t * 1.3), (p[2] + r[2]) / 2);
  };
  A.mover('life.tram', car(false), 2 * (CARS - 2), place(0, false));
  A.mover('life.tramnose', car(true), 4, place(0, true));
}

// ------------------------------------------------------------------ the air, and the Lacus
/** The four lanes: [apothem, height, direction]. */
const LANES = [
  [518, 84, 1],
  [541, 88, -1],
  [524, 142, -1],
  [545, 147, 1],
];
// a skiff: a needle of stone split from end to end, with its crystal in the cut. 18 m
const skiff = (P) => {
  for (const s of [1, -1]) {
    const q = (z, x0, x1, y0, y1, y2) => {
      const o = [
        [x0, y0],
        [x1, y1],
        [x0 + 0.06, y2],
      ];
      return [z, s > 0 ? o : o.map(([x, y]) => [-x, y]).reverse()];
    };
    hull(
      P,
      [
        q(-8.4, 0.1, 0.24, -0.06, 0.12, 0.5),
        q(-3.4, 0.16, 1.75, -0.5, 0.1, 0.95),
        q(1.2, 0.3, 1.5, -0.42, 0.06, 0.52),
        q(9.6, 0.62, 0.74, -0.03, 0.0, 0.08),
      ],
      { edges: [0, 1, 0] },
    );
  }
  P.at({ rx: PI / 2 }, () => P.diamond({ h: 4.6, w: 0.62, d: 0.62, y: 2.6, strength: 0.95 }));
  P.use('glow', { strength: 0.85 }, () => {
    P.quad([-0.16, -0.2, -7.6], [0.16, -0.2, -7.6], [0.2, -0.2, 0.2], [-0.2, -0.2, 0.2]);
    P.quad([-0.2, -0.2, 0.2], [0.2, -0.2, 0.2], [0.16, -0.2, -7.6], [-0.16, -0.2, -7.6]);
  });
  P.use('holo', { color: 'stand' }, () =>
    P.quad([-0.3, 0.05, -8], [0.3, 0.05, -8], [0.02, 0.05, -38], [-0.02, 0.05, -38], { strength: [0.5, 0.5, 0, 0] }),
  );
};
// a barge: a shallow hull that carries what the masons cut: two voussoirs, a drum and a shaft, each a little above the deck. 51 m
const barge = (P) => {
  const S = (w, y0, y1) => [
    [-w * 0.45, y0],
    [w * 0.45, y0],
    [w, lerp(y0, y1, 0.72)],
    [w * 0.86, y1],
    [-w * 0.86, y1],
    [-w, lerp(y0, y1, 0.72)],
  ];
  hull(
    P,
    [
      [-24, S(1.0, 0.4, 2.0)],
      [-15, S(5.4, -2.0, 1.0)],
      [11, S(5.4, -2.0, 1.0)],
      [27, S(0.35, 0.9, 2.6)],
    ],
    { edges: [0, 0, 1, 0.6, 1, 0] },
  );
  for (const [z, x, w, h, f] of [
    [-12.6, 0.2, 2.5, 3.8, 0.06],
    [-7.0, -0.2, 2.5, 3.8, -0.05],
  ])
    P.at({ p: [x, 1.8, z], ry: PI / 2, rz: f }, () =>
      P.extrude(
        [
          [-w * 0.6, 0],
          [w * 0.6, 0],
          [w * 0.92, h],
          [-w * 0.92, h],
        ],
        { depth: 4.4, b: 0.22 },
      ),
    );
  P.at({ p: [0.2, 2.0, -1.4] }, () =>
    P.loft(
      ngon(8, 2.1),
      [
        [0, 0],
        [0, 2.2],
      ],
      {},
    ),
  );
  P.at({ p: [-0.2, 3.0, 2.0], rx: PI / 2 }, () =>
    P.loft(
      ngon(8, 1.15),
      [
        [0, 0],
        [0.16, 9],
      ],
      {},
    ),
  );
  P.use('glow', { strength: 0.7 }, () => {
    for (const [z, l, w] of [
      [-9.8, 9, 1.6],
      [3, 12, 0.8],
    ])
      P.quad([-w, 1.06, z + l / 2], [w, 1.06, z + l / 2], [w, 1.06, z - l / 2], [-w, 1.06, z - l / 2]);
  });
  P.diamond({ h: 2.4, w: 1.0, d: 1.0, y: 4.2, z: 24, color: 'watch', strength: 0.95 });
};
// a beacon where the lanes turn: an amber crystal in a cage of four blades, lower half and upper half with a gap between them
const beacon = (P) => {
  P.crystal({ h: 13, r: 1.3, n: 6, y: -6.5, lo: 0.3, hi: 0.3, color: 'watch', strength: 0.6 });
  P.around(4, () => {
    for (const f of [1, -1])
      P.stone({ drift: [0, f * 1.2, 0.8] }, () =>
        P.hexa(
          ...(f > 0
            ? [
                [
                  [-0.8, 0.7, 2.5],
                  [0.8, 0.7, 2.5],
                  [0.5, 0.7, 1.7],
                  [-0.5, 0.7, 1.7],
                ],
                [
                  [-0.12, 9.5, 0.7],
                  [0.12, 9.5, 0.7],
                  [0.1, 9.5, 0.5],
                  [-0.1, 9.5, 0.5],
                ],
              ]
            : [
                [
                  [-0.12, -9.5, 0.7],
                  [0.12, -9.5, 0.7],
                  [0.1, -9.5, 0.5],
                  [-0.1, -9.5, 0.5],
                ],
                [
                  [-0.8, -0.7, 2.5],
                  [0.8, -0.7, 2.5],
                  [0.5, -0.7, 1.7],
                  [-0.5, -0.7, 1.7],
                ],
              ]),
          { b: 0, face: { [f > 0 ? 'bottom' : 'top']: { glow: 0.8 } } },
        ),
      );
  });
};
function traffic(A) {
  const R = rng(23),
    hi = A.detail > 0,
    road = (r, q) =>
      way(
        Array.from({ length: 8 }, (_, i) => polar(((i + 0.5) * TAU) / 8, r / cos(PI / 8))),
        { loop: true, round: q, step: 12 },
      );
  // skiffs, in flights of one to three
  const S = [],
    lane = LANES.map(([r]) => road(r, 90));
  for (let l = 0; l < 4; l++) {
    const n = hi ? 6 : 4;
    for (let i = 0; i < n; i++) {
      const m = [1, 2, 1, 1, 3][floor(R() * 5)],
        u = (i + 0.7 * R()) / n;
      for (let j = 0; j < (hi ? m : 1); j++)
        S.push({ l, u, v: 33 + 5 * (l % 2), s: -j * 17, x: (j % 2 ? 1 : -1) * (j ? 7 : 0), y: j * 1.5, k: lerp(0.85, 1.2, R()), t0: R() * 9 });
    }
  }
  A.mover('life.skiff', skiff, S.length, (i, t, m) => {
    const q = S[i],
      [, y, f] = LANES[q.l],
      W = lane[q.l],
      [x, , z, dx, dz] = W.at(f * (t * q.v + q.s) + q.u * W.len);
    m.makeRotationY(atan2(dx * f, dz * f)).scale({ x: q.k, y: q.k, z: q.k });
    m.setPosition(x - dz * q.x, y + q.y + 1.5 * sin(t * 0.4 + q.t0), z + dx * q.x);
  });
  for (let i = 0; i < 8; i++) A.place('life.beacon', beacon, { p: polar(((i + 0.5) * TAU) / 8, 530, 114), ry: ((i + 0.5) * TAU) / 8 });
  // barges, close to the mist: one road under the bridges, one outside the terraces
  const B = [
      [road(226, 70), 1, 5.5],
      [road(540, 90), -1, 8],
    ],
    n = hi ? [3, 4] : [2, 2],
    F = B.flatMap(([W, f, v], q) => Array.from({ length: n[q] }, (_, i) => ({ W, f, v, u: (i + 0.4 * R()) / n[q], t0: R() * 9 })));
  A.mover('life.barge', barge, F.length, (i, t, m) => {
    const q = F[i],
      [x, , z, dx, dz] = q.W.at(q.f * t * q.v + q.u * q.W.len);
    m.makeRotationY(atan2(dx * q.f, dz * q.f));
    m.setPosition(x, -127 + 0.8 * sin(t * 0.3 + q.t0), z);
  });
}

export function build(A) {
  // landings: between the last step of each flight to the Umbilicus and its floor there is a gap of seven metres, and light carries people over it
  for (let i = 0; i < 8; i++)
    A.at({ ry: (i * PI) / 4 }, () =>
      A.lightSlab(
        rect(14.4, 6.5).map(([x, z]) => [x, z + 61.35]),
        3.54,
        3.64,
        { strength: 0.4, border: 0.3 },
      ),
    );
  people(A);
  tram(A);
  traffic(A);
}
export { ways, standing }; // so that the ways can be walked by a test, against every building
