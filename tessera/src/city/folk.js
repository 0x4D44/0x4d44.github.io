// The people of Tessera: robed, faceless, of the city's own stone. Under the cloth there is a plain skeleton: legs, hips, spine, arms that find
// their own elbows. Cloth is laid over it in sheets: a pleated robe, a mantle whose folds fall from one shoulder, a hooded cloak, a girdled dress.
// The face is a smooth oval plate that hovers before the head, with light in the gap, as every stone here does before its neighbour.
// Each person comes in three qualities: 0 from afar, 1 for a tram window, 2 for a visitor who rides past at arm's length.
//
// A person stands on y = 0 and looks along +z; their right hand is at -x. Metres; an adult is 1.8 m tall.
import { giveWay } from './slab.js';
import { matrix } from '../kit/mesh.js';
import { lerp, smooth, clamp, rng } from '../kit/solids.js';

const { sin, cos, PI, hypot, abs, max, min, exp, sqrt, sign } = Math,
  TAU = 2 * PI,
  add = (a, b, k = 1) => [a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k],
  sub = (a, b) => add(a, b, -1),
  cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]],
  dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2],
  unit = (a) => {
    const l = hypot(...a) || 1;
    return [a[0] / l, a[1] / l, a[2] / l];
  },
  mix = (a, b, t) => a.map((v, i) => lerp(v, b[i], t)),
  /** a without its part along the unit vector b */
  off = (a, b) => add(a, b, -dot(a, b)),
  range = (n, f) => Array.from({ length: n }, (_, i) => f(i));

// ------------------------------------------------------------------ cloth
/** A skin through rows of points, smooth to the eye. closed: the last column joins the first. look(i, j) -> [edge, ao, glow, strength] of a point.
 *  Out is away from the middle of each row (inside: toward it), or, for a plate that is not wound round anything, the side that `face` points to. */
function sheet(P, R, { closed = true, look = null, face = null, inside = false, cap = false } = {}) {
  const n = R.length,
    k = R[0].length,
    m = closed ? k : k - 1,
    at = (i, j) => R[max(0, min(n - 1, i))][closed ? (j + k) % k : max(0, min(k - 1, j))],
    mid = R.map((r) => r.reduce((a, p) => add(a, p, 1 / k), [0, 0, 0])),
    N = [];
  const own = P.st.mat === 'stone' ? P.st.glow : 0;
  let side = 0;
  for (let i = 0; i < n; i++)
    for (let j = 0; j < k; j++) {
      const c = cross(sub(at(i, j + 1), at(i, j - 1)), sub(at(i + 1, j), at(i - 1, j)));
      N.push(c);
      side += dot(c, face || sub(R[i][j], mid[i]));
    }
  const s = side < 0 === inside ? 1 : -1,
    nn = N.map((c) => {
      const l = hypot(...c) * s;
      return abs(l) > 1e-9 ? [c[0] / l, c[1] / l, c[2] / l] : null;
    });
  for (let i = 1; i < n; i++)
    for (let j = 0; j < m; j++) {
      const l = (j + 1) % k,
        q = s > 0 ? [i - 1, j, i - 1, l, i, l, i, j] : [i - 1, l, i - 1, j, i, j, i, l],
        Q = [0, 2, 4, 6].map((c) => [q[c], q[c + 1]]),
        p = Q.map(([a, b]) => R[a][b]),
        v = Q.map(([a, b]) => nn[a * k + b]),
        cut = hypot(...sub(p[0], p[2])) > hypot(...sub(p[1], p[3])), // along the shorter diagonal: a fold keeps its line
        T = cut ? [0, 1, 3, 1, 2, 3] : [0, 1, 2, 0, 2, 3],
        flat = [0, 3].map((c) => cross(sub(p[T[c + 1]], p[T[c]]), sub(p[T[c + 2]], p[T[c + 1]]))).map((f) => (hypot(...f) > 1e-9 ? unit(f) : null)),
        fits = (f, c) => !f || (v[c] && dot(v[c], f) > 0.1),
        whole = [0, 1, 2, 3, 4, 5].every((c) => fits(flat[c < 3 ? 0 : 1], T[c])),
        emit = (V, f, tris) => {
          const o = { normals: V.map((c) => (fits(f, c) ? v[c] || [0, 1, 0] : f)), tris };
          if (look) {
            const L = V.map((c) => look(...Q[c]));
            [o.edge, o.ao, o.glow, o.strength] = [0, 1, 2, 3].map((c) => L.map((v) => v[c]));
          }
          // everybody carries a little light of their own, held before the breast: it models them where a hall is dark
          if (own) o.glow = o.normals.map((n, i) => sqrt((o.glow ? o.glow[i] ** 2 : 0) + own * own * clamp(0.58 + dot(n, KEY), 0.25, 1)));
          P.face(
            V.map((c) => p[c]),
            o,
          );
        };
      if (whole) emit([0, 1, 2, 3], null, T);
      else [0, 1].forEach((h) => flat[h] && emit(T.slice(h * 3, h * 3 + 3), flat[h])); // where cloth folds sharply, each half has its own light
    }
  if (cap) {
    const r = R[n - 1],
      c = cross(sub(r[1], r[0]), sub(r[2], r[1])),
      L = look ? look(n - 1, 0) : [];
    P.face(dot(c, sub(mid[n - 1], mid[n - 2])) > 0 ? r : r.slice().reverse(), look ? { edge: L[0], ao: L[1], strength: L[3] } : {});
  }
}
const KEY = [0.18, 0.42, 0.3];
/** A smooth curve through keys [s, a, b, ..]. */
const track = (K) => {
  const n = K.length,
    tan = K.map((k, i) => {
      const a = K[max(0, i - 1)],
        b = K[min(n - 1, i + 1)];
      return k.map((_, c) => (b[c] - a[c]) / (b[0] - a[0]));
    });
  return (s) => {
    let i = 1;
    while (i < n - 1 && K[i][0] < s) i++;
    const a = K[i - 1],
      b = K[i],
      h = b[0] - a[0],
      t = clamp((s - a[0]) / h),
      t2 = t * t,
      t3 = t2 * t;
    return a.map((v, c) =>
      c ? v * (2 * t3 - 3 * t2 + 1) + b[c] * (3 * t2 - 2 * t3) + h * (tan[i - 1][c] * (t3 - 2 * t2 + t) + tan[i][c] * (t3 - t2)) : s,
    );
  };
};
/** Pleats: where the columns of a skin run, valley and ridge by turns, no two alike. -> [{ a: angle, h: 0 in a valley .. 1 on a ridge }] */
function pleats(n, seed, per = 4) {
  const R = rng(seed),
    w = range(n, () => 0.6 + 0.8 * R()),
    all = w.reduce((a, b) => a + b),
    at = per === 4 ? [0, 0.3, 0.56, 0.84] : [0, 0.56],
    hs = per === 4 ? [0, 0.72, 1, 0.5] : [0, 1],
    out = [];
  let a = 0;
  for (const v of w) {
    const d = (v / all) * TAU,
      tall = 0.62 + 0.26 * v + 0.2 * (R() - 0.5);
    at.forEach((f, j) => out.push({ a: a + d * f, h: hs[j] * tall }));
    a += d;
  }
  return out;
}

// ------------------------------------------------------------------ the body
/** The middle line of a body with its width and depth: s = 0 at the hem, 1 at the hips, 2 at the neck. -> { point(angle, s, how far off the body,
 *  how far up its fold) -> [x, y, z], up(p): from the trunk's own frame (origin between the hips) }
 *  seat: height of the seat or 0. bow: how far the trunk leans forward. tilt: to the left. sway: hips to the left. wind: how far the hem streams back */
function body({ seat = 0, bow = 0, tilt = 0, wide = 1, deep = 1, belly = 0, sway = 0, hem = 0.04, skirt = 1, wind = 0 } = {}) {
  const hip = seat ? [0, seat + 0.1, 0] : [sway, 0.95, 0],
    cb = cos(bow),
    sb = sin(bow),
    ct = cos(tilt),
    st = sin(tilt),
    up = ([x, y, z]) => {
      const Y = y * ct - x * st;
      return [hip[0] + x * ct + y * st, hip[1] + Y * cb - z * sb, hip[2] + Y * sb + z * cb];
    },
    down = (t) => lerp(hem, 0.95, t);
  //  s, x, y, z, how far the front has turned up, half width, front, back, depth of the folds
  const legs = seat
      ? [
          [0, 0, hem, 0.47, 0, 0.235, 0.16, 0.13, 0.05],
          [0.3, 0, seat * 0.62, 0.46, 0.02, 0.2, 0.11, 0.12, 0.036],
          [0.48, 0, seat * 0.96, 0.415, 0.7, 0.19, 0.095, 0.11, 0.02],
          [0.62, 0, seat + 0.055, 0.3, 1.45, 0.195, 0.085, 0.07, 0.014],
          [0.86, 0, seat + 0.075, 0.1, 1.35, 0.2, 0.095, 0.08, 0.012],
          [1, 0, seat + 0.1, 0, 0.75, 0.185, 0.115, 0.13, 0.012],
        ]
      : [
          [0, -0.3 * sway, down(0), -0.02, 0, 0.25 * skirt, 0.2 * skirt, 0.235 * skirt, 0.05],
          [0.12, -0.2 * sway, down(0.12), -0.015, 0, 0.232 * skirt, 0.19 * skirt, 0.21 * skirt, 0.046],
          [0.4, 0, down(0.4), 0, 0, 0.205, 0.165, 0.175, 0.036],
          [0.72, 0.7 * sway, down(0.72), 0, 0, 0.188, 0.138, 0.15, 0.024],
          [1, sway, 0.95, 0, -0.2 * bow, 0.176, 0.115 + belly * 0.4, 0.135, 0.016],
        ],
    trunk = [
      [1.28, 0, 0.14, 0, 0, 0.142, 0.1 + belly, 0.098, 0.014],
      [1.62, 0, 0.32, 0.005, 0, 0.166, 0.122 + belly * 0.6, 0.11, 0.012],
      [1.84, 0, 0.435, 0, 0, 0.183, 0.088 + belly * 0.1, 0.1, 0.007],
      [1.93, 0, 0.487, 0.002, 0, 0.128, 0.064, 0.078, 0.004],
      [2.02, 0, 0.535, 0.012, 0, 0.062, 0.056, 0.058, 0.002],
    ].map((k) => [k[0], ...up([k[1], k[2], k[3]]), -bow, ...k.slice(5)]);
  const K = [...legs, ...trunk];
  for (const k of K) {
    const f = k[0] > 1.9 ? 0.4 : 1;
    k[5] *= lerp(1, wide, f);
    k[6] *= lerp(1, deep, f);
    k[7] *= lerp(1, deep, f);
  }
  const T = track(K);
  return {
    up,
    seat,
    wide,
    point(a, s, out = 0, fold = 0) {
      const [, x, y, z, turn, w, f, b, d] = T(s),
        q = sin(a),
        g = out + d * fold,
        X = cos(a) * (w + g);
      let F = q * ((q > 0 ? f : b) + g);
      if (q > 0)
        // seated, the cloth sinks between the knees; standing, one knee shows through it
        F += seat
          ? -0.055 * smooth(0.1, 0.35, s) * (1 - smooth(0.7, 0.95, s)) * exp(-((X / 0.07) ** 2)) * q
          : 0.034 * exp(-(((X - 0.085) / 0.075) ** 2) - ((s - 0.5) / 0.2) ** 2);
      const blow = wind ? wind * (1 - clamp(s / 1.5)) ** 2 * (0.75 + 0.25 * sin(3 * a + 2)) * (q > 0 ? 0.55 : 1) : 0;
      return [x + X, y + F * sin(turn) - X * st * smooth(1, 1.4, s), z + F * cos(turn) - blow];
    },
  };
}

// ------------------------------------------------------------------ dress
const FOLD = (h, k = 1) => [0.6 * h * h, 1 - 0.38 * k * (1 - min(1, h)), 0, 1 - 0.25 * k * (1 - min(1, h))]; // light on the ridges, shade in the valleys
/** The robe, from s0 to s1 of the body. */
function robe(P, B, q, { seed = 1, s0 = 0, s1 = 2.02, n = 13, glow = 0.55, twist = 0.09, under = false, fold = 1 } = {}) {
  const C = q > 1 ? pleats(n, seed) : pleats(q ? 7 : 4, seed, 2),
    keys =
      q > 1
        ? under
          ? [0.1, 0.3, 0.5, 0.9, 1.28, 1.62, 1.84, 1.93]
          : [0.1, 0.3, 0.5, 0.7, 0.9, 1.08, 1.28, 1.5, 1.7, 1.84, 1.93]
        : q
          ? [0.35, 0.8, 1.28, 1.7, 1.9]
          : [0.6, 1.28, 1.84],
    S = [s0, ...keys.filter((s) => s > s0 + 0.04 && s < s1 - 0.04), s1],
    R = S.map((s) => C.map(({ a, h }) => B.point(a + twist * (s - 1), s, 0, (h - 0.35) * fold * (q > 1 ? 1 : 0.7)))),
    turn = q > 1 && !s0 ? 1 : 0;
  if (turn) R.unshift(C.map(({ a }) => add(B.point(a + twist * (s0 - 1), s0, -0.045), [0, 0.03, 0]))); // the cloth has a thickness: it turns in at the hem
  sheet(P, R, {
    look: (i, j) => {
      const s = S[max(0, i - turn)],
        v = FOLD(C[j].h, (s < 1 ? 1 : 0.7) * min(1, fold));
      v[2] = i < turn ? 0.9 : glow * (1 - smooth(0, 0.35, s));
      return v;
    },
  });
}
/** A mantle laid over the left shoulder and drawn under the right arm: its folds run from the shoulder round the body and down.
 *  low, high: how far down and up the body it reaches, on the left and on the right. flip: over the other shoulder. both: over both */
function mantle(P, B, q, { seed = 1, low = [0.42, 0.2], high = [1.96, 1.42], both = false, out = 0.022, color = 'stand', flip = false } = {}) {
  const R = rng(seed + 50),
    n = q > 1 ? 30 : q ? 14 : 8,
    per = q > 1 ? 3 : 2,
    m = (q > 1 ? 6 : q ? 3 : 1) * per,
    ph = R() * TAU,
    left = (a) => 0.5 + 0.5 * cos(a),
    top = (a) => (both ? 1.95 : lerp(high[1], high[0], smooth(0.22, 0.86, left(a)))) - (sin(a) > 0 ? 0.05 * sin(a) : 0),
    bot = (a) => lerp(low[1], low[0], left(a)) + 0.07 * sin(2 * a + ph) + 0.05 * sin(5 * a + ph * 2),
    at = (a, ...o) => B.point(flip ? PI - a : a, ...o),
    H = [],
    rows = range(m + 3, (r) => {
      const i = r - 1,
        t = clamp(i / m),
        inner = i > 0 && i < m ? 1 : 0;
      return range(n, (j) => {
        const a = (j * TAU) / n,
          h = 0.5 - 0.5 * cos(((i + 0.9 * sin(a + ph) * inner) * TAU) / per), // the folds wander
          g = i < 0 || i > m ? -0.012 : out + 0.026 * (h - 0.3) * (1 - 0.6 * smooth(0.6, 1, left(a))) + 0.012 * sin(3 * a + ph) * (1 - t);
        H.push(h);
        return at(a, lerp(bot(a), top(a), t), g);
      });
    });
  sheet(P, rows, {
    look: (i, j) => {
      const h = H[i * n + j];
      return i === 0 || i === m + 2 ? [0.2, 0.55, 0.35, 1] : [0.2 + 0.5 * h * h, 0.6 + 0.4 * h, 0, 0.7 + 0.3 * h];
    },
  });
  // its border is a thread of light
  if (q)
    P.use('glow', { color, strength: 0.62 }, () => {
      const w = q > 1 ? 0.016 : 0.05,
        line = (u) => range(n + 1, (j) => at((j * TAU) / n, top((j * TAU) / n) - 0.03 - u * w * 1.7, out + 0.023));
      sheet(P, [line(1), line(0)], { closed: false });
    });
}
/** A long cloak, open in front, with a hood if one is wanted. gap: how far it stands open at the hem and at the breast, in radians */
function cloak(P, B, q, { seed = 1, gap = [0.75, 0.42], hood = true, out = 0.03, hem = 0.06, color = 'cross' } = {}) {
  const C = pleats(q > 1 ? 11 : q ? 6 : 4, seed + 9, q > 1 ? 4 : 2),
    S = q > 1 ? [hem, 0.14, 0.34, 0.55, 0.78, 1, 1.25, 1.5, 1.7, 1.84, 1.93] : q ? [hem, 0.4, 0.9, 1.4, 1.84, 1.93] : [hem, 0.9, 1.8, 1.93],
    L = [...C, { a: TAU, h: 0 }].map((c, j) => (j && j < C.length ? c : { ...c, h: 0.4 })),
    last = L.length - 1,
    open = (s) => lerp(gap[0], gap[1], smooth(0, 1.2, s)) * (1 - (hood ? 0.35 : 0.1) * smooth(1.6, 1.93, s)),
    ang = (c, g) => PI / 2 + g + (c.a / TAU) * (TAU - 2 * g), // from the left edge round the back to the right one
    fall = (s) => out + 0.022 * smooth(0.6, 0, s),
    R = S.map((s) => {
      const r = L.map((c) => B.point(ang(c, open(s)), s, fall(s), (c.h - 0.3) * 1.15)),
        tuck = (c, d) => B.point(ang(c, open(s)) + d, s, out - 0.022);
      return [tuck(L[0], 0.03), ...r, tuck(L[last], -0.03)];
    });
  if (hood) {
    // up round the face and over the head, ending in a soft point behind: [height, forward, half width, front, back, how far open]
    const H = [
      [0.55, 0.012, 0.1, 0.11, 0.115, 0.72],
      [0.64, 0.01, 0.108, 0.118, 0.128, 0.85],
      [0.72, 0.008, 0.112, 0.122, 0.138, 0.88],
      [0.78, 0.004, 0.108, 0.122, 0.138, 0.66],
      [0.815, 0.0, 0.1, 0.124, 0.134, 0.06],
      [0.855, -0.012, 0.08, 0.11, 0.12, 0.02],
      [0.895, -0.035, 0.045, 0.07, 0.085, 0.02],
      [0.915, -0.055, 0.012, 0.02, 0.03, 0.02],
    ].filter((_, i) => q > 1 || i % 2 === 0 || i === 7);
    for (const [y, z, w, f, b, g] of H)
      R.push(
        [-1, ...L, 1].map((c) => {
          const lip = typeof c === 'number',
            a = lip ? PI / 2 + (c < 0 ? g : TAU - g) : ang(c, g),
            k = lip ? (y < 0.8 ? 0.86 : 0.97) : 1 + (q > 1 ? 0.05 * (c.h - 0.4) : 0),
            s = sin(a);
          return B.up([cos(a) * w * k, y, z + (s > 0 ? f : b) * s * k - (lip ? 0.01 : 0)]);
        }),
      );
    if (q > 1) {
      const lining = R.slice(S.length - 1).map((r) => r.filter((_, j) => j % 4 === 1 || j === r.length - 2));
      sheet(P, lining, { closed: false, inside: true, look: () => [0, 0.3, 0.3, 0.5] });
    }
  }
  sheet(P, R, {
    closed: false,
    look: (i, j) => {
      if (j < 1 || j > last + 1) return [0.1, 0.4, 0.3, 1];
      const h = L[j - 1].h;
      return [j === 1 || j === last + 1 ? 0.8 : 0.6 * h * h, 0.62 + 0.38 * min(1, h), i ? 0 : 0.4, 0.68 + 0.27 * min(1, h)];
    },
  });
  if (q)
    P.use('glow', { color, strength: 0.6 }, () => {
      const T = S.filter((s) => s < 1.9),
        w = q > 1 ? 0.07 : 0.2; // as an angle
      for (const [c, d] of [
        [L[0], 1],
        [L[last], -1],
      ])
        sheet(
          P,
          [0.1, 0.1 + w].map((u) => T.map((s) => B.point(ang(c, open(s)) + d * u, s, fall(s) + 0.012, 0.1))),
          { closed: false, face: [0, 0, 1] },
        );
    });
}
/** A towel of light, round the body from s0 to s1. */
function wrap(P, B, q, { seed = 1, s0 = 0.42, s1 = 1.6 } = {}) {
  const C = q > 1 ? pleats(12, seed + 7) : pleats(q ? 7 : 4, seed + 7, 2);
  P.use('light', { color: 'rise', strength: 0.5 }, () =>
    sheet(
      P,
      (q > 1 ? [0, 0.05, 0.35, 0.65, 0.95, 1] : [0, 0.5, 1]).map((t) =>
        C.map(({ a, h }) => B.point(a, lerp(s0 + 0.06 * sin(a + 1), s1, t), 0.022, h * lerp(1, 0.5, t))),
      ),
      { look: (i) => [i === 0 || i === (q > 1 ? 4 : 1) ? 0.9 : 0.4, 1, 0, 0.5] },
    ),
  );
}
/** The overfold of a girdled dress: a second, shorter fall of cloth from the breast to the hips, and the girdle of light round it. */
function overfold(P, B, q, { seed = 1, low = 0.98, color = 'stand' } = {}) {
  const C = q > 1 ? pleats(13, seed + 3) : pleats(q ? 7 : 4, seed + 3, 2),
    S = q > 1 ? [0, 0, 0.3, 0.62, 1] : [0, 0.5, 1],
    R = S.map((t, i) =>
      C.map(({ a, h }) =>
        B.point(a, lerp(low + 0.09 * h + 0.05 * sin(2 * a), 1.72, t), !i && q > 1 ? 0 : lerp(0.026, 0.012, t), (h - 0.3) * lerp(1.7, 0.6, t)),
      ),
    );
  sheet(P, R, { look: (i, j) => (!i && q > 1 ? [0.2, 0.5, 0.4, 1] : FOLD(C[j].h, 0.9)) });
  if (q)
    P.use('glow', { color, strength: 0.55 }, () =>
      sheet(
        P,
        [0, 1].map((u) => range(20, (j) => B.point((j * TAU) / 20, 1.4 + u * (q > 1 ? 0.03 : 0.08), 0.037))),
      ),
    );
}

// ------------------------------------------------------------------ arms and hands
const UPPER = 0.29,
  FORE = 0.265;
/** Shoulder, elbow and wrist for a hand that wants to be at h. The elbow goes toward pole. */
function reach(S, h, pole) {
  const d = unit(sub(h, S)),
    L = clamp(hypot(...sub(h, S)), 0.2, UPPER + FORE - 0.004),
    x = (UPPER ** 2 - FORE ** 2 + L * L) / (2 * L);
  return { S, E: add(add(S, d, x), unit(off(pole, d)), sqrt(max(0, UPPER ** 2 - x * x))), W: add(S, d, L) };
}
/** A hand: palm, four fingers, thumb. Its frame: y along the fingers, z out of its back. side: where the thumb is along x */
function hand(P, side, q, curl) {
  const oval = (y, z, w, d, n) => range(n, (i) => [cos((i * TAU) / n) * w, y, z + sin((i * TAU) / n) * d]);
  if (q < 2)
    return sheet(P, [oval(-0.02, 0, 0.022, 0.018, 4), oval(0.07, 0, 0.042, 0.02, 4), oval(0.16, -0.03 * curl, 0.018, 0.01, 4)], { cap: true });
  sheet(
    P,
    [
      oval(-0.03, 0, 0.024, 0.02, 6),
      oval(0.015, 0, 0.03, 0.019, 6),
      oval(0.055, 0, 0.041, 0.017, 6),
      oval(0.088, -0.003, 0.041, 0.014, 6),
      oval(0.096, -0.004, 0.034, 0.007, 6),
    ],
    { cap: true },
  );
  const digit = (x, y, z, len, r, bend, out) => {
    let p = [x, y, z],
      a = bend * 0.4;
    const R = [1, 0.95, 0.85, 0.55].map((w, i) => {
      const ring = range(4, (j) => {
        const c = cos((j * TAU) / 4 + PI / 4) * w * r * 1.35,
          s = sin((j * TAU) / 4 + PI / 4) * w * r * 1.35;
        return [p[0] + c, p[1] + s * sin(a), p[2] + s * cos(a)];
      });
      const l = len * [0.42, 0.33, 0.25, 0][i];
      p = [p[0] + out * l, p[1] + cos(a) * l, p[2] - sin(a) * l];
      a += bend * 0.8;
      return ring;
    });
    sheet(P, R, { cap: true });
  };
  [
    [0.03, 0.074],
    [0.0105, 0.082],
    [-0.0095, 0.076],
    [-0.029, 0.06],
  ].forEach(([x, l], i) => digit(x * side, 0.09, -0.003, l, 0.0085, curl * (1 + 0.12 * i), x * side * 1.2));
  digit(0.034 * side, 0.03, -0.004, 0.066, 0.0105, curl * 0.5, 0.62 * side);
}
const SLEEVES = {
  //   along the arm, radius, how far the cloth hangs down
  wide: [
    [-0.03, 0.046],
    [0.1, 0.067],
    [0.28, 0.068, 0.015],
    [0.46, 0.069, 0.03],
    [0.6, 0.071, 0.05],
    [0.74, 0.075, 0.08],
    [0.87, 0.08, 0.115],
    [0.86, 0.069, 0.103],
    [0.72, 0.045, 0.02],
  ],
  short: [
    [-0.03, 0.05],
    [0.1, 0.07],
    [0.25, 0.076, 0.012],
    [0.4, 0.08, 0.03],
    [0.39, 0.066, 0.02],
    [0.32, 0.045],
  ],
};
const SKIN = [
  [0, 0.056],
  [0.18, 0.05],
  [0.36, 0.043],
  [0.5, 0.041],
  [0.6, 0.041],
  [0.72, 0.038],
  [0.86, 0.031],
  [1, 0.024],
];
/** The arm on side s (+1: the left one). to: where the wrist goes, in the trunk's frame. pole: where the elbow points. curl: 0 a flat hand .. 1 a fist.
 *  back: which way the back of the hand looks, point: which way the fingers go. sleeve: 'wide' | 'short' | 'bare'. hold(P, q): drawn in the hand's frame */
function arm(P, B, s, q, { to, pole = [s * 0.5, -0.6, -0.5], curl = 0.35, back = null, point = null, sleeve = 'wide', hold = null } = {}) {
  const J = reach([s * 0.158 * B.wide, 0.415, -0.005], to, pole),
    [S, E, H] = [J.S, J.E, J.W].map(B.up),
    turn = (v) => unit(sub(B.up(v), B.up([0, 0, 0]))),
    t1 = unit(sub(E, S)),
    t2 = unit(sub(H, E));
  // the middle line, with the elbow rounded
  const mid = (u) => {
      const k = 0.028 * exp(-(((u - 0.52) / 0.09) ** 2)),
        p = u < 0.52 ? mix(S, E, max(-0.1, u / 0.52)) : mix(E, H, (u - 0.52) / 0.48);
      return [add(add(p, t1, -k), t2, k), unit(mix(t1, t2, smooth(0.42, 0.62, u)))];
    },
    tube = (K, n, fold) =>
      K.map(([u, r, hang = 0]) => {
        const [p, t] = mid(u),
          d = unit(off(abs(t[1]) > 0.96 ? [0, 0, -1] : [0, -1, 0], t)),
          x = cross(t, d);
        return range(n, (j) => {
          const e = sin((j * TAU) / n),
            k = r * (1 + (j % 2 ? fold : -fold));
          return add(add(p, x, cos((j * TAU) / n) * k * (1 - min(0.4, hang * 1.6))), d, e * k + max(0, e) ** 1.3 * hang);
        });
      });
  if (q || sleeve === 'bare') {
    const A = sleeve === 'wide' ? SKIN.slice(5) : SKIN;
    sheet(P, tube(q > 1 ? A : A.filter((_, i) => i % 3 === 0 || i === A.length - 1), q > 1 ? 8 : 4, 0), {
      look: () => [0.55, sleeve === 'wide' ? 0.75 : 0.95, 0, 1],
    });
  }
  if (sleeve !== 'bare') {
    const K = SLEEVES[sleeve],
      Q = q > 1 ? K : sleeve === 'wide' ? [K[1], K[3], K[6], K[8]] : [K[1], K[3], K[5]],
      lip = Q.length - (q > 1 ? 2 : 1);
    sheet(P, tube(Q, q > 1 ? 14 : 6, q > 1 ? 0.075 : 0), {
      look: (i, j) => (i >= lip ? [0, 0.25, 0.25, 1] : [i === lip - 1 ? 0.9 : 0.35 + (j % 2 ? 0.3 : 0), j % 2 ? 1 : 0.72, 0, 1]),
    });
  }
  const y = point ? turn(point) : t2;
  let z = off(back ? turn(back) : unit([s * 0.4, 0.6, 0.35]), y);
  z = hypot(...z) < 0.05 ? unit(cross(y, [1, 0, 0])) : unit(z);
  const V = ([x, y, z]) => ({ x, y, z });
  P.at(
    matrix()
      .makeBasis(V(cross(y, z)), V(y), V(z))
      .setPosition(...H),
    () => {
      P.style({ edge: 0.8 }, () => hand(P, s, q, curl));
      if (hold) hold(P, q);
    },
  );
}

// ------------------------------------------------------------------ heads
const wide = (v) => 0.066 * sqrt(max(0.012, 1 - abs(v) ** 2.3)) * (v < 0 ? 1 - 0.2 * v * v : 1 - 0.04 * v);
/** A point of the face: an oval plate with a ridge for the nose, a shade under the brow, and nothing else. u, v from -1 to 1 */
const plate = (u, v, d = 0) => {
  const x = u * wide(v),
    nose = exp(-((x / 0.0105) ** 2)) * smooth(-0.36, -0.24, v) * (1 - smooth(0.1, 0.42, v)) * (0.012 + 0.012 * smooth(0.25, -0.25, v)),
    eyes = -0.0085 * exp(-(((abs(x) - 0.028) / 0.02) ** 2) - ((v - 0.08) / 0.13) ** 2),
    chin = 0.006 * exp(-(((v + 0.82) / 0.16) ** 2) - (x / 0.03) ** 2);
  return [x, 0.004 + v * 0.112, 0.093 - (abs(x) / 0.066) ** 2.2 * 0.042 - 0.028 * abs(v) ** 2.4 + nose + eyes + chin - d];
};
/** The head, in a frame with its origin at the top of the neck, looking along +z. cover: 'cap' | 'bun' | 'crown' | 'hood' (which the cloak brings) */
function head(P, q, { cover = 'cap', color = 'stand' } = {}) {
  const hooded = cover === 'hood';
  P.at({ p: [0, 0.115, 0.012] }, () => {
    if (!q) {
      if (hooded)
        return P.face(
          [
            [0, -0.1, 0.105],
            [0.055, 0.05, 0.1],
            [0, 0.105, 0.09],
            [-0.055, 0.05, 0.1],
          ],
          { edge: 0.8 },
        );
      const o = (y, w, z, e = 0) => [
        [w, y, e],
        [0, y, z + e],
        [-w, y, e],
        [0, y, -z + e],
      ];
      return sheet(P, [o(-0.115, 0.035, 0.05, 0.02), o(-0.02, 0.074, 0.092), o(0.07, 0.07, 0.085, -0.005), o(0.118, 0.025, 0.035, -0.015)], {
        cap: true,
        look: () => [0.9, 1, 0, 1],
      });
    }
    // the skull, dark where the face hangs before it
    const n = q > 1 ? 14 : 8,
      half = (a, v, out = 0) => {
        const c = cos(v) ** 0.75,
          f = sin(a);
        return [cos(a) * (0.076 * c + out), sin(v) * (0.119 + out) + 0.002, ((f > 0 ? 0.078 : 0.102) * c + out) * f - 0.01 - 0.012 * sin(v)];
      };
    sheet(
      P,
      (q > 1 ? [-1.25, -0.8, -0.4, 0, 0.4, 0.8, 1.15, 1.4] : [-1.1, -0.3, 0.5, 1.2]).map((v) => range(n, (j) => half((j * TAU) / n, v))),
      { cap: true, look: (i, j) => (hooded ? [0, 0.12, 0.5, 0.6] : sin((j * TAU) / n) > 0.55 ? [0.2, 0.4, 0.6, 0.75] : [0.45, 1, 0, 0.75]) },
    );
    const nu = q > 1 ? 8 : 4;
    sheet(
      P,
      (q > 1 ? [-1, -0.93, -0.75, -0.5, -0.28, -0.05, 0.12, 0.28, 0.5, 0.74, 0.92, 1] : [-1, -0.6, 0, 0.6, 1]).map((v) =>
        range(nu + 1, (i) => plate(sin(((i / nu) * 2 - 1) * (PI / 2)), v)),
      ),
      { closed: false, look: () => [0.95, 1, 0, 1], face: [0, 0, 1] },
    );
    P.use('glow', { color, strength: 0.7 }, () => {
      const m = q > 1 ? 22 : 10; // the light in the gap
      sheet(
        P,
        [0, q > 1 ? 0.0045 : 0.012].map((d) =>
          range(m, (i) => {
            const a = (i * TAU) / m,
              v = clamp(sin(a), -0.99, 0.99),
              p = plate(sign(cos(a)) * min(1, abs(cos(a)) * 1.4), v, 0.009),
              l = hypot(p[0], p[1]) || 1;
            return [p[0] * (1 + d / l), p[1] * (1 + d / l), p[2]];
          }),
        ),
        { face: [0, 0, 1] },
      );
    });
    if (hooded) return;
    // hair, drawn back from the face, and what is worn in it
    const m = q > 1 ? 18 : 8;
    sheet(
      P,
      (q > 1 ? [-0.75, -0.35, 0.05, 0.45, 0.85, 1.2, 1.45] : [-0.6, 0.2, 0.9, 1.4]).map((v) => {
        const gap = PI * 0.33 * (1 - smooth(0.7, 1.2, v) * 0.96);
        return range(m + 1, (j) =>
          half(PI / 2 + gap + (j / m) * (TAU - 2 * gap), v, j % m ? 0.013 + (q > 1 ? (j % 2 ? -0.0035 : 0.0035) : 0) : -0.004),
        );
      }),
      { closed: false, look: (i, j) => [j % 2 ? 0.15 : 0.55, j % 2 ? 0.7 : 1, 0, 0.8] },
    );
    if (cover === 'bun') {
      const k = q > 1 ? 9 : 5,
        r = (y, w) => range(k, (j) => [cos((j * TAU) / k) * w, 0.045 + sin((j * TAU) / k) * w, -0.105 - y]);
      sheet(P, [r(-0.01, 0.026), r(0.012, 0.043), r(0.036, 0.043), r(0.056, 0.022)], { cap: true, look: (i, j) => [j % 2 ? 0.7 : 0.2, 0.9, 0, 0.8] });
    }
    if (cover !== 'cap')
      P.use('glow', { color, strength: cover === 'crown' ? 0.9 : 0.5 }, () => {
        const k = q > 1 ? 20 : 8;
        sheet(
          P,
          [0, cover === 'crown' ? 0.02 : 0.008].map((d) =>
            range(k, (j) => add(half((j * TAU) / k, 0.5, 0.019), [0, d + 0.012 * sin((j * TAU) / k), 0])),
          ),
        );
      });
  });
}

// ------------------------------------------------------------------ a whole person
/** Someone, as a shape for A.place and A.mover: person({ dress, cover, color, seed, k (height), body: {..}, turn, nod, lift, L, R, legs, more }) -> (q) => (P) => ...
 *  dress: 'toga' | 'cloak' | 'robe' | 'girdled' | 'tunic' (short, with legs under it) | 'bath' (a head and shoulders for the water) | 'towel' (one of light).
 *  L, R: the arms, see arm(); null leaves one away, because it moves by itself: see limb(). tile: the light underfoot. more(P, B, q): whatever else there is. */
export const person =
  ({
    dress = 'toga',
    cover,
    color = 'stand',
    seed = 1,
    k = 1,
    body: b = {},
    turn = 0,
    nod = 0,
    lift = 0,
    L,
    R,
    tile = true,
    lit = 0.44,
    mantle: ma = {},
    robe: ro = {},
    more,
  } = {}) =>
  (q = 2) =>
  (P) => {
    const B = body({ ...(dress === 'tunic' ? { hem: 0.4, skirt: 0.86 } : {}), ...b }),
      bare = dress === 'bath' || dress === 'towel',
      sleeve = bare ? 'bare' : dress === 'girdled' || dress === 'tunic' ? 'short' : 'wide',
      rest = (s) => ({ to: [s * 0.2, -0.02, 0.06], pole: [s * 0.4, -0.2, -0.8], curl: 0.3 });
    P.at({ s: k, p: [0, lift, 0] }, () =>
      P.style({ glow: lit, color: 'rise' }, () => {
        if (dress === 'cloak') {
          robe(P, B, q, { seed, n: 9, ...ro });
          cloak(P, B, q, { seed, color, ...ma, hood: (cover ?? 'hood') === 'hood' });
        } else {
          robe(P, B, q, {
            seed,
            under: dress === 'toga',
            ...(bare ? { fold: 0.12, glow: 0, n: 9, s0: dress === 'bath' ? 1 : b.seat ? 0 : 0.6 } : {}),
            ...ro,
          });
          if (dress === 'towel') wrap(P, B, q, { seed, ...ma });
          if (dress === 'toga') mantle(P, B, q, { seed, color, ...ma });
          if (dress === 'girdled') overfold(P, B, q, { seed, color, ...ma });
        }
        if (dress === 'tunic' || (dress === 'towel' && !b.seat))
          for (const s of [1, -1]) {
            const at = (y, w, z = 0, d = w, n = q > 1 ? 7 : 4) =>
              range(n, (j) => [s * 0.082 + cos((j * TAU) / n) * w, y, z + sin((j * TAU) / n) * d]);
            sheet(
              P,
              [
                ...(bare ? [at(0.66, 0.066)] : []),
                at(0.46, 0.052),
                at(0.33, 0.054, -0.012),
                at(0.16, 0.036, -0.004),
                at(0.07, 0.038, 0.004),
                at(0.035, 0.042, 0.04, 0.095),
                at(0.005, 0.044, 0.045, 0.1),
              ],
              {
                cap: true,
                look: () => [0.5, 0.9, 0, 1],
              },
            );
          }
        if (L !== null) arm(P, B, 1, q, { sleeve, ...(L || rest(1)) });
        if (R !== null) arm(P, B, -1, q, { sleeve, ...(R || rest(-1)) });
        const kid = k < 0.8 ? 1.24 : 1,
          neck = B.up([0, 0.52, 0.012]);
        P.at({ p: neck, rx: (b.bow || 0) * 0.55 + nod, ry: turn, rz: -(b.tilt || 0) * 0.5, s: kid }, () => {
          if (q) {
            const at = (y, w, z = 0) =>
              range(q > 1 ? 9 : 5, (j) => [cos((j * TAU) / (q > 1 ? 9 : 5)) * w, y, z + sin((j * TAU) / (q > 1 ? 9 : 5)) * w]);
            sheet(P, [at(-0.03, 0.06), at(0.02, 0.05, 0.002), at(0.09, 0.048, 0.008)], { look: () => [0.5, 0.75, 0, 1] });
          }
          head(P, q, { cover: cover ?? (dress === 'cloak' ? 'hood' : 'cap'), color });
        });
        // a clasp of light on the shoulder: from afar it is what one sees of somebody first
        if (!bare) {
          const [x, y, z] = B.up(dress === 'cloak' ? [0, 0.42, 0.13] : [0.115, 0.47, 0.055]),
            h = q > 1 ? 0.075 : q ? 0.1 : 0.2;
          P.diamond({ h, w: h * 0.62, d: h * 0.62, x, y, z, mat: 'glow', color, strength: 1 });
        }
        if (more) more(P, B, q);
      }),
    );
    if (tile)
      P.use('glow', { color, strength: 0.34 }, () => {
        const r = 0.4 * k,
          o = (d, e) => range(6, (i) => [sin(((i + 0.5) * TAU) / 6) * (r - d), e, cos(((i + 0.5) * TAU) / 6) * (r - d) - 0.02]);
        sheet(P, [o(0, 0.012), o(q > 1 ? 0.03 : 0.12, 0.013)], { face: [0, 1, 0] });
      });
  };
/** One arm alone, of the same body, so that it can move by itself: its shape, and the point of the shoulder it turns about. more(P, q): what goes with it, in the person's frame. */
export function limb(s, o, { body: b = {}, k = 1, sleeve = 'wide', lit = 0.44, more } = {}) {
  const B = body(b),
    S = B.up([s * 0.158 * B.wide, 0.415, -0.005]).map((v) => v * k);
  return {
    pivot: S,
    shape:
      (q = 2) =>
      (P) =>
        P.at({ p: S.map((v) => -v), s: k }, () =>
          P.style({ glow: lit, color: 'rise' }, () => {
            arm(P, B, s, q, { sleeve, ...o });
            if (more) more(P, q);
          }),
        ),
  };
}

// ------------------------------------------------------------------ things to hold
/** A straight staff through a hand, upright whatever the hand does: drawn in the person's frame. */
export const staff = (P, x, z, { h = 2.05, q = 2, color = 'cross', light = false } = {}) => {
  const n = q > 1 ? 6 : 4,
    r = (y, w) => range(n, (j) => [x + cos((j * TAU) / n) * w, y, z + sin((j * TAU) / n) * w]);
  if (light) P.use('glow', { color, strength: 0.85 }, () => sheet(P, [r(0.03, 0.004), r(0.12, 0.011), r(h - 0.1, 0.011), r(h, 0.004)]));
  else {
    sheet(P, [r(0.02, 0.012), r(0.1, 0.018), r(h - 0.06, 0.016), r(h, 0.026)], { cap: true, look: () => [0.6, 1, 0, 1] });
    P.diamond({ h: q ? 0.2 : 0.3, w: q ? 0.085 : 0.13, d: q ? 0.085 : 0.13, x, y: h + 0.13, z, mat: 'glow', color, strength: 1 });
  }
};

/** A jar with two shoulders, its foot at the origin. h: height */
export const jar = (P, q = 2, h = 0.52) =>
  P.at({ s: h }, () => {
    const n = q > 1 ? 10 : 5,
      r = (y, w) => range(n, (j) => [cos((j * TAU) / n) * w, y, sin((j * TAU) / n) * w]);
    sheet(P, [r(0, 0.07), r(0.03, 0.1), r(0.3, 0.2), r(0.58, 0.29), r(0.74, 0.27), r(0.86, 0.12), r(0.96, 0.11), r(1, 0.16)], {
      look: (i) => [i === 7 ? 1 : 0.35, 1, 0, 1],
    });
    P.use('glow', { strength: 0.8 }, () => sheet(P, [r(0.97, 0.13), r(0.975, 0.01)], { face: [0, 1, 0] }));
  });

// ------------------------------------------------------------------ those who walk the streets
/** The kinds one meets outside: 0 in a toga, 1 a hooded traveller with a staff, 2 in a girdled dress, 3 the toga over the other shoulder, a scroll in hand, 4 a child. */
export const WALKERS = [
  person({
    color: 'stand',
    seed: 3,
    L: { to: [0.17, 0.16, 0.24], curl: 0.6, back: [0.6, 0.2, 0.5] },
    R: { to: [-0.24, -0.04, 0.1], pole: [-0.4, -0.1, -0.8] },
  }),
  person({
    dress: 'cloak',
    color: 'watch',
    seed: 5,
    nod: 0.08,
    R: { to: [-0.3, 0.26, 0.27], pole: [-0.6, -0.7, -0.2], curl: 1.15, back: [-0.7, 0, 0.5], point: [0.2, 0.25, 1] },
    L: { to: [0.05, 0.1, 0.2], curl: 0.4 },
    more: (P, B, q) => staff(P, -0.27, 0.36, { q, color: 'watch' }),
  }),
  person({
    dress: 'girdled',
    cover: 'bun',
    color: 'cross',
    seed: 8,
    body: { wide: 0.88, deep: 0.92 },
    k: 0.96,
    L: { to: [0.03, 0.1, 0.19], curl: 0.3 },
    R: { to: [-0.04, 0.07, 0.2], curl: 0.3 },
  }),
  person({
    color: 'rise',
    seed: 12,
    body: { wide: 1.08, deep: 1.12, belly: 0.03 },
    mantle: { flip: true },
    L: { to: [0.23, 0.0, 0.12], pole: [0.4, -0.1, -0.8] },
    R: { to: [-0.15, 0.17, 0.25], curl: 0.9 },
  }),
];
export const CHILD = person({ dress: 'tunic', color: 'rose', seed: 21, k: 0.64, L: { to: [0.3, 0.02, 0.1] }, R: { to: [-0.26, 0.05, 0.16] } });

/** The guide, who rides a slab ahead of the visitor: weight on the left leg, cloth streaming back, the right arm showing the way, the left hand on a staff of light. */
export const guide = person({
  color: 'watch',
  cover: 'bun',
  seed: 31,
  tile: false,
  body: { sway: 0.045, tilt: -0.05, wind: 0.34, bow: 0.03 },
  turn: -0.35,
  mantle: { low: [0.3, 0.12] },
  R: { to: [-0.6, 0.5, 0.3], pole: [-0.2, -1, -0.2], curl: 0.12, back: [-0.1, 1, 0] },
  L: { to: [0.32, 0.2, 0.24], pole: [0.8, -0.5, -0.2], curl: 1.15, back: [0.7, 0, 0.5], point: [-0.2, 0.25, 1] },
  more: (P, B, q) => staff(P, 0.29, 0.36, { h: 2.25, q, color: 'watch', light: true }),
})(2);

// ------------------------------------------------------------------ near and far
const NEAR = 28;
/**
 * People who look alike from afar, each as a fine model close up. far: the simple shape. groups: [{ key, shape: (P) => .., n, put(i, t, m, env), room, parts }]:
 * put fills the Matrix4 m for person i, in the city's frame, or returns false; room is how many fine ones there can be at a time.
 * parts: [{ key, shape, turn(i, t, m) }] are pieces that move by themselves, given in the person's frame and shown only on the fine models.
 */
export function troop(A, key, far, groups, { reach = NEAR } = {}) {
  const G = groups
      .filter((g) => g.n)
      .map((g) => {
        const cap = min(g.n, A.detail > 1 ? g.n : A.detail ? (g.room ?? 24) : 0);
        // who has which place among the fine ones. A place is kept, so that nobody changes shade when somebody else leaves
        return {
          ...g,
          cap,
          M: new Float32Array(cap * 16),
          who: new Int32Array(cap).fill(-1),
          slot: new Int32Array(g.n).fill(-1),
          side: new Int8Array(g.n),
          used: 0,
        };
      }),
    of = G.flatMap((g) => range(g.n, (i) => [g, i])),
    frame = matrix();
  let time = 0;
  const leave = (g, i) => {
    if (g.slot[i] < 0) return;
    g.who[g.slot[i]] = -1;
    g.slot[i] = -1;
  };
  A.mover(key, far, of.length, (k, t, m, env) => {
    const [g, i] = of[k];
    if (!i) g.used = 0;
    time = t;
    if (g.put(i, t, m, env) === false) {
      leave(g, i);
      return false;
    }
    const e = m.elements;
    g.side[i] = giveWay(e, g.side[i]);
    const E = env.eye,
      d = E ? (e[12] - E[0]) ** 2 + (e[13] - E[1]) ** 2 + (e[14] - E[2]) ** 2 : A.detail > 1 ? 0 : 1e9;
    if (d > reach * reach) {
      leave(g, i);
      return true;
    }
    let s = g.slot[i];
    if (s < 0) {
      s = g.who.indexOf(-1);
      if (s < 0) return true;
      g.who[s] = i;
      g.slot[i] = s;
    }
    g.M.set(e, s * 16);
    g.used = max(g.used, s + 1);
    return false;
  });
  for (const g of G) {
    if (!g.cap) continue;
    const show = (turn) => (s, t, m) => {
      if (s >= g.used) return false;
      if (g.who[s] < 0) m.makeScale(1e-5, 1e-5, 1e-5);
      else {
        if (turn) turn(g.who[s], time, m);
        m.premultiply(frame.fromArray(g.M, s * 16));
      }
      return true;
    };
    A.mover(g.key, g.shape, g.cap, show(null));
    for (const p of g.parts || []) A.mover(g.key + '.' + p.key, p.shape, g.cap, show(p.turn));
  }
}
