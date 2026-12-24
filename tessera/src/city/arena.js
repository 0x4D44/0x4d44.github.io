// The match in the Eighty, to look at: ten athletes on slabs of light, the ball, the hoops, the score. match.js says who is where; here they get bodies.
import { ngon, lerp, clamp, smooth } from '../kit/solids.js';
import { matchAt, ballAt, placeAt, radiusAt, FLOOR, HOOP, PERIOD } from './match.js';

const { sin, cos, abs, sqrt, floor, hypot, min, max, sign, PI } = Math,
  TEAM = ['cross', 'watch'], // violet throws at +x, amber at -x
  WHITE = '#E8F2FF',
  turnTo = (a, b) => ((((b - a) % (2 * PI)) + 3 * PI) % (2 * PI)) - PI;

// ------------------------------------------------------------------ small sums on [x, y, z] that make nothing new
const V = () => [0, 0, 0],
  set = (o, x, y, z) => {
    o[0] = x;
    o[1] = y;
    o[2] = z;
    return o;
  },
  /** o = p + a X + b Y + c Z */
  put = (o, p, X, Y, Z, a, b, c) =>
    set(o, p[0] + a * X[0] + b * Y[0] + c * Z[0], p[1] + a * X[1] + b * Y[1] + c * Z[1], p[2] + a * X[2] + b * Y[2] + c * Z[2]),
  toward = (o, a, k) => set(o, lerp(o[0], a[0], k), lerp(o[1], a[1], k), lerp(o[2], a[2], k)),
  unit = (o) => {
    const l = hypot(o[0], o[1], o[2]) || 1;
    set(o, o[0] / l, o[1] / l, o[2] / l);
    return l;
  },
  cross = (o, a, b) => set(o, a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]),
  dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2],
  /** Turn the frame X Y Z about its own z (lean) and then its own x (bow). */
  tilt = (X, Y, Z, lean, bow) => {
    const c = cos(lean),
      s = sin(lean),
      d = cos(bow),
      e = sin(bow);
    for (let i = 0; i < 3; i++) {
      const x = X[i],
        y = c * Y[i] - s * x,
        z = Z[i];
      X[i] = c * x + s * Y[i];
      Y[i] = d * y + e * z;
      Z[i] = d * z - e * y;
    }
  },
  write = (M, k, p, X, Y, Z, x = 1, y = 1, z = 1) => {
    for (let i = 0; i < 3; i++) {
      M[k + i] = X[i] * x;
      M[k + 4 + i] = Y[i] * y;
      M[k + 8 + i] = Z[i] * z;
      M[k + 12 + i] = p[i];
    }
    M[k + 15] = 1;
  };

/** How far things over the floor rise with it as the slice moves: its slabs come away, and the stone in the middle most of all. */
const lift = (W, x, z) => (W <= 0 ? 0 : (W + 2.2 * W * W) * (0.53 + 0.5 * smooth(10, 6, hypot(x, z))));

// ------------------------------------------------------------------ bodies
const SLAB = 0, // where each part of an athlete has its frame in the table of poses
  TORSO = 1,
  HEAD = 2,
  SASH = 3,
  ARM = 4, // left, right
  FORE = 6,
  THIGH = 8,
  SHIN = 10,
  PARTS = 12,
  K = 1.3, // athletes are tall, and have to be seen from the last row
  [L_ARM, L_FORE, L_THIGH, L_SHIN] = [0.31, 0.42, 0.45, 0.45].map((l) => l * K);

/** The poses of all ten, worked out once a frame: how they crouch, bank, look and reach follows from what match.js says. */
const squad = () => {
  const M = new Float32Array(10 * PARTS * 16),
    [X, Y, Z, x, y, z, o, a, c, h, n, e, u, v, w] = Array.from({ length: 15 }, V);
  let when = NaN,
    slice = 0;
  /** Two bones of lengths p, q from a towards c, the joint bent towards h. In each frame y runs along the bone and z towards the bend. */
  const bend = (k1, k2, p, q) => {
    set(n, c[0] - a[0], c[1] - a[1], c[2] - a[2]);
    const d = min(unit(n), (p + q) * 0.995),
      g = dot(h, n);
    unit(set(w, h[0] - g * n[0], h[1] - g * n[1], h[2] - g * n[2]));
    const f = (d * d + p * p - q * q) / (2 * d),
      up = sqrt(max(0, p * p - f * f));
    put(e, a, n, w, w, f, up, 0);
    put(c, a, n, w, w, d, 0, 0);
    for (let j = 0; j < 2; j++) {
      const s = j ? e : a,
        t = j ? c : e,
        l = j ? q : p;
      set(u, (t[0] - s[0]) / l, (t[1] - s[1]) / l, (t[2] - s[2]) / l);
      unit(cross(v, u, w));
      cross(n, v, u);
      write(M, j ? k2 : k1, s, v, u, n, K, l, K);
    }
  };
  return (t, W) => {
    if (t === when && W === slice) return M;
    when = t;
    slice = W;
    const m = matchAt(t),
      B = m.ball.p,
      seen = smooth(0, 0.2, radiusAt(m.ball.w));
    for (let i = 0; i < 10; i++) {
      const q = m.players[i],
        k = (i * PARTS) << 4,
        k_ = (j) => k + (j << 4),
        fast = clamp(q.speed / 10),
        air = clamp((q.p[1] - FLOOR - 0.6) / 1.2), // off his level: legs stretched
        up = lift(W, q.p[0], q.p[2]);
      // the slab
      set(X, cos(q.ry), 0, -sin(q.ry));
      set(Y, 0, 1, 0);
      set(Z, sin(q.ry), 0, cos(q.ry));
      tilt(X, Y, Z, q.lean * 0.75, q.pitch * 0.55 - air * 0.12);
      set(o, q.p[0], q.p[1] + up + 0.05 * sin(t * 1.7 + i * 2.1), q.p[2]);
      write(M, k, o, X, Y, Z);
      // the trunk: low when he is fast, turned towards what he looks at
      const cheer = q.team === m.scorer && i > 1 ? smooth(0.1, 0.5, m.since) * smooth(4.4, 3.4, m.since) : 0,
        gap = hypot(B[0] - q.p[0], B[1] - q.p[1] - 1.2, B[2] - q.p[2]),
        reach = q.has ? 1 : seen * smooth(3.4, 1.5, gap),
        eyes = clamp(turnTo(q.ry, q.look), -1.9, 1.9),
        twist = clamp(eyes * lerp(0.35, 0.8, reach), -1.1, 1.1) + 0.22 * (1 - reach),
        hip = (0.8 - 0.13 * fast - 0.1 * abs(q.lean) + 0.06 * air + 0.04 * cheer + 0.012 * sin(t * 2.3 + i)) * K;
      const foot = [0, 1];
      for (let i = 0; i < 3; i++) {
        x[i] = cos(twist) * X[i] - sin(twist) * Z[i];
        z[i] = cos(twist) * Z[i] + sin(twist) * X[i];
        y[i] = Y[i];
      }
      tilt(x, y, z, q.lean * 0.5, (0.2 + 0.34 * fast + 0.4 * q.pitch) * (1 - 0.8 * cheer) * (1 - 0.5 * air));
      put(n, o, X, Y, Z, 0, hip, -0.1 * K);
      const px = n[0],
        py = n[1],
        pz = n[2];
      write(M, k_(TORSO), n, x, y, z, K, K, K);
      // legs: feet apart along the slab, knees out
      for (const j of foot) {
        const s = j ? -1 : 1;
        put(a, set(a, px, py, pz), x, y, z, s * 0.1 * K, -0.02, 0);
        put(c, o, X, Y, Z, s * 0.2, 0.1, s * 0.36);
        put(h, set(h, 0, 0, 0), X, Y, Z, s * 0.75, 0.25, 1);
        bend(k_(THIGH + j), k_(SHIN + j), L_THIGH, L_SHIN);
      }
      // arms: out for balance, the outer one high in a turn; at the ball when it is near; up after a goal
      for (const j of foot) {
        const s = j ? -1 : 1,
          sway = 0.05 * sin(t * 2.1 + i * 1.9 + j * 2);
        put(a, set(a, px, py, pz), x, y, z, s * 0.225 * K, 0.45 * K, 0.02);
        put(c, a, x, y, z, s * (0.5 - 0.12 * fast), -0.2 + s * 0.5 * q.lean + sway + 0.1 * air, 0.28 + s * (0.1 + 0.16 * fast));
        if (cheer) {
          put(e, a, x, y, z, s * 0.24, 0.68, 0.12 + 0.12 * sin(t * 9 + i));
          toward(c, e, cheer);
        }
        if (reach) {
          // a hand on each side of it, a little under and behind
          put(e, B, x, y, z, s * 0.36, -0.12, -0.2);
          e[1] += up;
          toward(c, e, reach);
        }
        put(h, set(h, 0, 0, 0), x, y, z, s * 0.6, -0.7, -0.5);
        bend(k_(ARM + j), k_(FORE + j), L_ARM, L_FORE);
      }
      // the head: upright, the eyes on the ball or searching for it
      const yaw = q.ry + eyes,
        nod = seen > 0.5 ? clamp((B[1] - q.p[1] - 1.7) / max(1.5, gap), -0.5, 0.7) : 0.12 * sin(t * 3 + i);
      put(o, set(o, px, py, pz), x, y, z, 0, 0.55 * K, 0.03 * K);
      set(X, cos(yaw), 0, -sin(yaw));
      set(Y, 0, 1, 0);
      set(Z, sin(yaw), 0, cos(yaw));
      tilt(X, Y, Z, q.lean * 0.4, 0.1 - nod);
      write(M, k_(HEAD), o, X, Y, Z, K, K, K);
      // the sash: streams out behind
      put(a, set(a, px, py, pz), x, y, z, 0, 0.42 * K, -0.17 * K);
      set(u, -q.vx * 0.13 - z[0] * 0.35, -0.75 + 0.1 * sin(t * 6 + i * 2), -q.vz * 0.13 - z[2] * 0.35);
      const l = 0.75 + 0.35 * min(1.6, unit(u) - 0.75);
      put(v, set(v, 0, 0, 0), x, y, z, 1, 0, 0.12 * sin(t * 7 + i));
      unit(cross(w, v, u));
      cross(v, u, w);
      write(M, k_(SASH), a, v, u, w, K, l * K, K);
    }
    return M;
  };
};

// ------------------------------------------------------------------ their shapes
/** Rows of six or eight corners from the bottom up: [y, half width, half depth, how far forward, edge, glow]. */
/** The middles of the scoreboards, over the four gates. The hover tour comes to rest at [0, 11, 27.6], so that one hangs higher. */
export const TABLETS = [[-42, 13.4, 0], [42, 13.4, 0], [0, 9.6, -25], [0, 20.5, 31]]; // prettier-ignore
const skin = (P, n, rows, cap = [true, true]) =>
  P.rings(
    rows.map(([y, w, d, z = 0, edge = 0, glow = 0]) => ({ poly: ngon(n, 1).map(([a, b]) => [a * w, b * d + z]), y, edge, glow })),
    { cap },
  );
const limb = (P) => skin(P, 6, [[0, 0.07, 0.075], [0.06, 0.088, 0.095, 0, 1], [0.55, 0.08, 0.085], [0.88, 0.056, 0.06], [0.94, 0.045, 0.05, 0, 1]]), // prettier-ignore
  fore = (P) => {
    // a bracer that has come away from the wrist, and a hand
    skin(P, 6, [[0.03, 0.05, 0.055], [0.1, 0.075, 0.08, 0, 1], [0.6, 0.06, 0.062], [0.66, 0.048, 0.05, 0, 1]]); // prettier-ignore
    skin(P, 6, [[0.71, 0.035, 0.05], [0.8, 0.034, 0.066, 0, 1], [0.93, 0.03, 0.06], [1.02, 0.016, 0.035, 0, 1]]); // prettier-ignore
  },
  shin = (P) => {
    // a greave with a knee
    skin(P, 6, [[0.02, 0.06, 0.07, 0.01], [0.08, 0.08, 0.1, 0.02, 1], [0.5, 0.066, 0.078, 0], [0.88, 0.046, 0.052], [0.95, 0.038, 0.042, 0, 1]]); // prettier-ignore
  };
const torso = (color) => (P) => {
    // the trunk in stone; over it a cuirass and a kilt of crystal in the colour of his side, and the light between them
    skin(P, 8, [[-0.1, 0.13, 0.11], [0.08, 0.125, 0.095, 0, 1], [0.32, 0.15, 0.11], [0.5, 0.12, 0.09], [0.6, 0.05, 0.055, 0.01, 1]]); // prettier-ignore
    P.use('crystal', { color, strength: 0.95 }, () => {
      skin(P, 8, [[0.13, 0.145, 0.12], [0.17, 0.165, 0.135, 0, 1], [0.38, 0.205, 0.155, 0.01], [0.5, 0.185, 0.125], [0.54, 0.12, 0.09, 0, 1]]); // prettier-ignore
      skin(P, 8, [[-0.34, 0.27, 0.25, -0.03, 1], [-0.3, 0.262, 0.24, -0.03, 1], [-0.02, 0.165, 0.135, 0, 1], [0.04, 0.15, 0.12]]); // prettier-ignore
      for (const s of [1, -1])
        P.at({ p: [s * 0.24, 0.47, 0], rz: -s * 0.35 }, () => skin(P, 6, [[-0.07, 0.1, 0.12, 0, 1], [0.02, 0.085, 0.105, 0, 1], [0.08, 0.04, 0.06]])); // prettier-ignore
    });
    P.use('glow', { color, strength: 1 }, () => {
      skin(P, 8, [[0.055, 0.15, 0.125], [0.115, 0.15, 0.125]]); // prettier-ignore
      // a lozenge on the breast and a larger one on the back: whose side he is on shows from any seat
      for (const [d, h, w] of [[0.168, 0.13, 0.085], [-0.152, 0.17, 0.125]]) // prettier-ignore
        P.face((d > 0 ? [[0, -h], [w, 0], [0, h], [-w, 0]] : [[0, -h], [-w, 0], [0, h], [w, 0]]).map(([a, b]) => [a, 0.33 + b, d + (b > 0 ? -1 : 1) * abs(b) * 0.16 * sign(d) * (b > 0 ? 1 : -1) * -1])); // prettier-ignore
    });
  },
  head = (color) => (P) => {
    skin(P, 8, [[0.0, 0.06, 0.07], [0.06, 0.088, 0.105, 0.01, 1], [0.17, 0.106, 0.128], [0.27, 0.08, 0.104, -0.01], [0.31, 0.03, 0.05, -0.02, 1]]); // prettier-ignore
    P.use('glow', { color, strength: 1 }, () => {
      // eyes: a slit of light round the front of the helmet
      const e = ngon(8, 1).map(([a, b]) => [a * 0.108, b * 0.128 + 0.006]);
      e.forEach(([x, z], i) => {
        const [u, v] = e[(i + 1) % 8];
        if (z + v > 0.09) P.quad([x, 0.135, z], [u, 0.135, v], [u, 0.168, v], [x, 0.168, z]);
      });
      // the crest of a Roman helmet
      const out = [[0.15, 0.29], [0.09, 0.41], [-0.06, 0.46], [-0.2, 0.41], [-0.29, 0.26], [-0.31, 0.05]], // prettier-ignore
        in_ = [[0.1, 0.27], [0.05, 0.33], [-0.05, 0.345], [-0.12, 0.29], [-0.155, 0.17], [-0.17, 0.05]]; // prettier-ignore
      for (let i = 0; i < 5; i++)
        for (const x of [1, -1]) {
          const f = [[in_[i], 0.03], [out[i], 0.012], [out[i + 1], 0.012], [in_[i + 1], 0.03]].map(([[z, y], w]) => [x * w, y, z]); // prettier-ignore
          P.face(x > 0 ? f.reverse() : f);
        }
    });
  },
  slab = (color) => (P) => {
    // a boat of light, pointed in front, with a stone keel under it; and his feet, which never leave it
    const plan = [[0, 0.95], [0.4, 0.45], [0.46, -0.3], [0.3, -0.8], [-0.3, -0.8], [-0.46, -0.3], [-0.4, 0.45]]; // prettier-ignore
    for (const x of [1, -1])
      P.at({ p: [x * 0.2, 0, x * 0.36 + 0.05], ry: x * 0.35 }, () => skin(P, 6, [[0.01, 0.07, 0.15, 0.02], [0.05, 0.075, 0.16, 0.02, 1], [0.13, 0.045, 0.06, -0.04]])); // prettier-ignore
    P.lightSlab(plan, -0.07, 0, { color, strength: 1, border: 0.1 });
    P.use('glow', { color, strength: 1 }, () => {
      for (let i = 0; i < plan.length; i++) {
        const [a, b] = [plan[i], plan[(i + 1) % plan.length]].map(([u, v]) => [[u * 1.02, -0.07, v * 1.02], [u * 1.02, 0.01, v * 1.02]]); // prettier-ignore
        P.quad(a[0], a[1], b[1], b[0]);
      }
    });
    P.loft(plan.map(([u, v]) => [u * 0.72, v * 0.8]), [[0.16, -0.24, 0, 0.3], [0, -0.14, 1, 0.8], [0.02, -0.11, 1]]); // prettier-ignore
  },
  sash = (color) => (P) =>
    P.use('light', { color, strength: 0.9 }, () => {
      for (const s of [1, -1])
        for (const f of [0, 1]) {
          const q = [[s * 0.02, 0, 0], [s * 0.13, 0.04, 0], [s * 0.2, 1, 0.03], [s * 0.07, 0.86, 0.03]]; // prettier-ignore
          P.face(s > 0 === !f ? q : q.reverse(), { edge: 0.7 });
        }
    });

// ------------------------------------------------------------------ the ball
/** A ball of twelve pentagons and twenty hexagons: anybody knows it for one. The panels are light, the seams between them dark. */
const football = (P, r) => {
  const g = (1 + sqrt(5)) / 2,
    I = [];
  for (const a of [1, -1]) for (const b of [g, -g]) I.push([0, a, b], [a, b, 0], [b, 0, a]);
  const near = (p, q) => abs(hypot(p[0] - q[0], p[1] - q[1], p[2] - q[2]) - 2) < 0.01,
    third = (p, q) => p.map((c, i) => (2 * c + q[i]) / 3),
    panel = (pts, color, strength) => {
      const c = V();
      for (const p of pts) for (let i = 0; i < 3; i++) c[i] += p[i] / pts.length;
      const n = [...c];
      unit(n);
      // in order round the middle
      const u = pts[0].map((q, i) => q - c[i]);
      unit(u);
      const v = cross(V(), n, u),
        at = (p) => Math.atan2(dot(p, v), dot(p, u) - dot(c, u));
      const q = [...pts].sort((a, b) => at(a) - at(b)),
        s = r / hypot(...pts[0]),
        ring = (k, h) => q.map((p) => p.map((a, i) => (c[i] + (a - c[i]) * k) * s + n[i] * h * r));
      const out = ring(1, 0),
        in_ = ring(0.86, 0.035);
      P.style({ strength: 0.5 }, () => q.forEach((_, i) => P.quad(out[i], out[(i + 1) % q.length], in_[(i + 1) % q.length], in_[i])));
      P.use('glow', { color, strength }, () => P.face(in_));
    };
  for (const p of I) panel(I.filter((q) => near(p, q)).map((q) => third(p, q)), 'stand', 1); // prettier-ignore
  for (let i = 0; i < 12; i++)
    for (let j = i + 1; j < 12; j++)
      for (let k = j + 1; k < 12; k++)
        if (near(I[i], I[j]) && near(I[j], I[k]) && near(I[i], I[k])) {
          const t = [I[i], I[j], I[k]];
          panel(t.flatMap((p) => t.filter((q) => q !== p).map((q) => third(p, q))), 'rise', 0.8 + 0.2 * ((i + j) % 2)); // prettier-ignore
        }
};

/** A flat ring of light about the z axis, inner and outer radius, its light dying away towards the outside (or the inside). */
const ring = (P, r0, r1, n, s0, s1, y = 1, two = true) => {
  const a = ngon(n, 1);
  if (r0 === 0) {
    for (let i = 0; i < n; i++) {
      const [p, q] = [a[i], a[(i + 1) % n]],
        f = [V(), [p[0] * r1, p[1] * r1 * y, 0], [q[0] * r1, q[1] * r1 * y, 0]];
      P.face(f, { strength: [s0, s1, s1], edge: 1 });
      if (two) P.face([f[0], f[2], f[1]], { strength: [s0, s1, s1], edge: 1 });
    }
    return;
  }
  for (let i = 0; i < n; i++) {
    const [p, q] = [a[i], a[(i + 1) % n]],
      f = [[p, r0], [p, r1], [q, r1], [q, r0]].map(([[u, v], r]) => [u * r, v * r * y, 0]); // prettier-ignore
    P.face(f, { strength: [s0, s1, s1, s0], edge: 1 });
    if (two) P.face([...f].reverse(), { strength: [s0, s1, s1, s0], edge: 1 });
  }
};

export function build(A, plan) {
  const hi = A.detail > 0,
    pose = squad(),
    inv = A.m.clone().invert().elements, // from the city's frame to ours
    eye = V(),
    see = (env) => {
      const [a, b, c] = env.eye;
      return set(eye, inv[0] * a + inv[4] * b + inv[8] * c + inv[12], inv[1] * a + inv[5] * b + inv[9] * c + inv[13], inv[2] * a + inv[6] * b + inv[10] * c + inv[14]); // prettier-ignore
    },
    part = (key, shape, of, n = 10, own = null) =>
      A.mover('arena.' + key, shape, n, (i, t, m, env) => {
        // part number `of` of player i; with two of a kind they are counted left, right, left, right. own: only the players of that team
        const two = own === null ? i % (n / 10) : 0,
          who = own === null ? floor(i / (n / 10)) : i * 2 + own;
        m.fromArray(pose(t, env.w), (who * PARTS + of + two) << 4);
      });

  // --- the athletes
  A.mover('arena.limb', limb, 40, (i, t, m, env) => {
    m.fromArray(pose(t, env.w), (floor(i / 4) * PARTS + (i % 4 < 2 ? ARM : THIGH) + (i % 2)) << 4);
  });
  part('fore', fore, FORE, 20);
  part('shin', shin, SHIN, 20);
  TEAM.forEach((color, k) => {
    part('torso' + k, torso(color), TORSO, 5, k);
    part('head' + k, head(color), HEAD, 5, k);
    part('slab' + k, slab(color), SLAB, 5, k);
    if (hi) part('sash' + k, sash(color), SASH, 5, k);
  });

  // --- their wakes: each slab leaves tiles of light on the air, which shrink where they lie; and one more under it on the floor
  const TILES = 16,
    EVERY = 0.09,
    p = V(),
    q = V(),
    X = V(),
    Y = V(),
    Z = V(),
    F = new Float32Array(16);
  F[15] = 1;
  TEAM.forEach((color, k) => {
    if (!hi) return;
    A.mover(
      'arena.pool' + k,
      (P) => P.at({ rx: -PI / 2 }, () => P.use('holo', { color }, () => ring(P, 0, 1, 8, 0.75, 0, 1, false))),
      5,
      (i, t, m, env) => {
        const o = matchAt(t).players[i * 2 + k],
          s = 2.1 + 0.4 * (o.p[1] - FLOOR);
        m.makeScale(s, 1, s).setPosition(o.p[0], (hypot(o.p[0], o.p[2]) < 6.5 ? 0.87 : 0.67) + lift(env.w, o.p[0], o.p[2]), o.p[2]);
      },
    );
    A.mover(
      'arena.wake' + k,
      (P) => P.use('light', { color, strength: 1 }, () => P.face([[0, 0, 0.5], [0.5, 0, 0], [0, 0, -0.5], [-0.5, 0, 0]], { edge: 0.75 })), // prettier-ignore
      5 * TILES,
      (i, t, m, env) => {
        const who = (i % 5) * 2 + k,
          n = floor(i / 5);
        const at = floor(t / EVERY - n) * EVERY,
          age = (t - at) / (EVERY * TILES);
        placeAt(who, at, p);
        placeAt(who, at - EVERY, q);
        const dx = p[0] - q[0],
          dz = p[2] - q[2],
          l = hypot(dx, dz),
          s = 0.62 * (1 - age) * clamp(l / 0.35);
        if (s < 0.05 || age < 0.03) return false;
        set(Z, (dx / l) * s * 1.7, ((p[1] - q[1]) / l) * s * 1.7, (dz / l) * s * 1.7);
        F.set([(dz / l) * s, 0, (-dx / l) * s, 0, 0, 1, 0, 0, Z[0], Z[1], Z[2], 0, p[0] - (dx / l) * 0.7, p[1] - 0.12 + lift(env.w, p[0], p[2]), p[2] - (dz / l) * 0.7], 0); // prettier-ignore
        m.fromArray(F);
      },
    );
  });

  // --- the ball: as large as our slice of it
  const b4 = [0, 0, 0, 0],
    c4 = [0, 0, 0, 0];
  A.mover(
    'arena.ball',
    (P) => football(P, 1),
    1,
    (i, t, m, env) => {
      const { p, w } = matchAt(t).ball,
        r = radiusAt(w, env.w);
      if (r < 0.01) return false;
      m.makeRotationY(t * 2.6)
        .scale({ x: r, y: r, z: r })
        .setPosition(p[0], p[1] + lift(env.w, p[0], p[2]), p[2]);
    },
  );
  /** Turn a flat thing at p to the eye: x and y are its width and height. */
  const face = (m, p, sx, sy, up = true) => {
    set(Z, eye[0] - p[0], eye[1] - p[1], eye[2] - p[2]);
    unit(Z);
    unit(set(X, Z[2], 0, -Z[0]));
    if (up) set(Y, 0, 1, 0);
    else cross(Y, Z, X);
    write(F, 0, p, X, Y, Z, sx, sy, 1);
    m.fromArray(F);
  };
  A.mover(
    'arena.halo',
    (P) =>
      P.use('holo', { color: WHITE, strength: 0.3 }, () => {
        const n = hi ? 24 : 12;
        ring(P, 0.45, 1, n, 0.09, 0);
        ring(P, 0, 0.45, n, 0.6, 0.09);
      }),
    1,
    (i, t, m, env) => {
      const o = matchAt(t).ball,
        r = radiusAt(o.w, env.w) * 3.8;
      if (r < 0.02) return false;
      see(env);
      set(p, o.p[0], o.p[1] + lift(env.w, o.p[0], o.p[2]), o.p[2]);
      face(m, p, r, r, false);
    },
  );
  const TAIL = hi ? 14 : 7,
    STEP = hi ? 0.03 : 0.06;
  TEAM.forEach((color, k) =>
    A.mover(
      'arena.tail' + k,
      (P) =>
        P.use('glow', { color, strength: 0.9 }, () => {
          P.quad([-0.5, 0, 0], [0.5, 0, 0], [0.5, 1, 0], [-0.5, 1, 0]);
          P.quad([-0.5, 1, 0], [0.5, 1, 0], [0.5, 0, 0], [-0.5, 0, 0]);
        }),
      TAIL,
      (i, t, m, env) => {
        if (matchAt(t).by % 2 !== k) return false;
        ballAt(t - i * STEP, b4);
        ballAt(t - (i + 1) * STEP, c4);
        const r = min(radiusAt(b4[3], env.w), radiusAt(c4[3], env.w)) * 0.8 * (1 - i / TAIL);
        set(Y, c4[0] - b4[0], c4[1] - b4[1], c4[2] - b4[2]);
        const l = hypot(Y[0], Y[1], Y[2]);
        if (r < 0.02 || l < STEP * 6 || l > STEP * 60) return false; // only behind a ball in flight
        see(env);
        unit(cross(X, Y, set(Z, eye[0] - b4[0], eye[1] - b4[1], eye[2] - b4[2])));
        unit(cross(Z, X, Y));
        set(p, b4[0], b4[1] + lift(env.w, b4[0], b4[2]), b4[2]);
        write(F, 0, p, X, Y, Z, r, 1, 1);
        m.fromArray(F);
      },
    ),
  );

  // --- where it goes out of our slice and comes back in: a ring closes on it, and three arrows go up (ana) or down (kata) after it. Before it comes
  // back the arrows come from that side, and the ring opens where it will be
  const doors = [];
  let made = NaN,
    slice = NaN,
    moved = -9;
  /** The passages through the edge of this slice from 1.7 s ago to 0.9 s ahead. While the slice itself moves nobody can say, so there are none. */
  const door = (i, t, env) => {
    if (made !== t || slice !== env.w) {
      if (slice !== env.w && abs(t - made) < 0.5 && t !== made) moved = t;
      else if (abs(t - made) > 0.5) moved = -9;
      made = t;
      slice = env.w;
      doors.length = 0;
      if (abs(t - moved) > 0.5) {
        let was = null;
        for (let k = floor((t - 1.7) * 30); k <= (t + 0.9) * 30; k++) {
          const is = radiusAt(ballAt(k / 30, b4)[3], slice) > 0;
          if (was !== null && is !== was) {
            ballAt((k - 1) / 30, c4);
            const [a, b] = is ? [c4, b4] : [b4, c4]; // unseen, seen
            doors.push({ s: t - k / 30, in: is, p: b.slice(0, 3), side: a[3] > slice ? 1 : -1 });
          }
          was = is;
        }
      }
    }
    return doors[i];
  };
  A.mover(
    'arena.ring',
    (P) => P.use('glow', { color: WHITE, strength: 1 }, () => ring(P, 0.93, 1, 8, 1, 1)),
    3,
    (i, t, m, env) => {
      const d = door(i, t, env);
      if (!d) return false;
      const s = d.in ? d.s : -d.s, // time from the moment of nothing, on the side where the ball is seen
        r = s < -0.55 || s > 0.75 ? 0 : s < 0 ? (d.in ? 1.4 * smooth(-0.55, 0, s) : 0) : 1.4 + 1.6 * smooth(0, 0.6, s) * (d.in ? 1 : 0.6);
      if (r < 0.02 || (d.in && s > 0.5)) return false;
      see(env);
      if (d.in) set(p, d.p[0], d.p[1], d.p[2]);
      else {
        const o = matchAt(t).ball.p;
        if (s > 0) set(p, o[0], o[1], o[2]);
        else set(p, d.p[0], d.p[1], d.p[2]);
      }
      p[1] += lift(env.w, p[0], p[2]);
      face(m, p, r, r, false);
    },
  );
  A.mover(
    'arena.arrow',
    (P) =>
      P.use('glow', { color: WHITE, strength: 0.9 }, () => {
        const a = [[-0.5, 0], [0, 0.42], [0, 0.6], [-0.5, 0.18]], // prettier-ignore
          b = a.map(([x, y]) => [-x, y]).reverse();
        for (const c of [a, b]) {
          P.face(c.map(([x, y]) => [x, y, 0])); // prettier-ignore
          P.face(c.map(([x, y]) => [x, y, 0]).reverse()); // prettier-ignore
        }
      }),
    9,
    (i, t, m, env) => {
      const d = door(floor(i / 3), t, env),
        n = i % 3;
      if (!d) return false;
      // out: they run away from the place; in: they run towards it
      const s = d.in ? d.s + 0.8 : d.s,
        u = clamp((s - n * 0.14) / (d.in ? 0.75 : 1.2)),
        way = d.in ? 1 - u : u,
        k = 1.35 * sin(PI * clamp(u * 0.98 + 0.02));
      if (u <= 0 || u >= 1 || k < 0.03) return false;
      see(env);
      set(p, d.p[0], d.p[1] + lift(env.w, d.p[0], d.p[2]) + d.side * (0.8 + 3.4 * way), d.p[2]);
      const f = d.in ? -d.side : d.side;
      face(m, p, k * (1 - 0.18 * n), k * f * (1 - 0.18 * n));
    },
  );

  // --- the hoops: each in the colour of those who guard it. A ring of eight stones, light inside it, a veil so thin that it only shows where the hole is
  for (const k of [0, 1]) {
    const s = k ? 1 : -1, // team 0 guards the hoop at -x
      color = TEAM[k];
    A.at({ p: [s * HOOP.x, HOOP.y, 0], ry: (s * PI) / 2 }, () => {
      A.stone({ drift: [0, 0.53, 0] }, () => {
        A.use('glow', { color, strength: 1 }, () => {
          const n = hi ? 32 : 16,
            a = ngon(n, 1),
            row = [[2.2, -0.16], [2.32, -0.16], [2.32, 0.16], [2.2, 0.16]]; // prettier-ignore
          for (let i = 0; i < n; i++)
            for (let j = 0; j < 4; j++) {
              const [u, v] = [a[i], a[(i + 1) % n]],
                [c, d] = [row[j], row[(j + 1) % 4]];
              A.quad(
                [u[0] * c[0], u[1] * c[0], c[1]],
                [v[0] * c[0], v[1] * c[0], c[1]],
                [v[0] * d[0], v[1] * d[0], d[1]],
                [u[0] * d[0], u[1] * d[0], d[1]],
              );
            }
        });
        A.lightPane(ngon(16, 2.16).map(([u, v]) => [u, v, 0]), { color, strength: 0.17, border: 0.5, two: true }); // prettier-ignore
      });
      for (let i = 0; i < 8; i++)
        A.at({ rz: (i * PI) / 4 + PI / 8 }, () =>
          A.stone({ drift: [0, 0.3, 0] }, () => {
            const w0 = 0.72,
              w1 = 0.9;
            A.solid(
              [[-w0, 2.44, 0.24], [w0, 2.44, 0.24], [w1, 2.86, 0.16], [-w1, 2.86, 0.16], [-w0, 2.44, -0.24], [w0, 2.44, -0.24], [w1, 2.86, -0.16], [-w1, 2.86, -0.16]], // prettier-ignore
              [[0, 1, 2, 3], [5, 4, 7, 6], [4, 0, 3, 7], [1, 5, 6, 2], [3, 2, 6, 7], [4, 5, 1, 0]], // prettier-ignore
              { b: hi ? 0.04 : 0, face: { 5: { glow: 0.9 } } },
            );
          }),
        );
    });
  }

  // --- the score: over each hoop a bow of seven crystals; for every ball through it one of them lights up in the colour of those who threw it
  const N = 7,
    seat = (s, i) => {
      const a = (i - (N - 1) / 2) * 0.3;
      return [s * HOOP.x, HOOP.y + 0.4 + 4.3 * cos(a), 4.3 * sin(a) * s];
    };
  {
    for (const s of [1, -1])
      for (let i = 0; i < N; i++) {
        const [x, y, z] = seat(s, i);
        A.stone({ drift: [0, 0.6, 0] }, () => A.diamond({ h: 1.25, w: 0.52, d: 0.52, x, y, z, color: 'smoke', strength: 0.35 }));
      }
  }
  TEAM.forEach((color, k) =>
    A.mover(
      'arena.score' + k,
      (P) => {
        P.diamond({ h: 1.9, w: 0.86, d: 0.86, mat: 'glow', color, strength: 1 });
        P.use('holo', { color, strength: 0.8 }, () => {
          P.diamond({ h: 3, w: 1.5, d: 1.5, mat: 'holo', color, strength: 0.5 });
        });
      },
      N,
      (i, t, m, env) => {
        const o = matchAt(t);
        if (i >= o.score[k]) return false;
        const s = k ? -1 : 1,
          [x, y, z] = seat(s, i),
          fresh = i === o.score[k] - 1 && o.scorer === k ? smooth(0.5, 1.1, o.since) * (1 + 0.8 * smooth(2.4, 0.9, o.since)) : 1,
          f = fresh * smooth(0, 3, PERIOD - o.clock);
        if (f < 0.02) return false;
        m.makeRotationY(t * 0.8 + i)
          .scale({ x: f, y: f, z: f })
          .setPosition(x, y + 1.13 * lift(env.w, x, z), z);
      },
    ),
  );

  // --- the scoreboards: four tablets float over the four gates and look down on the floor, so that one is in sight wherever the ball takes the eyes.
  // Violet stands on the left and amber on the right, in figures of seven strokes; the bar below them is the time that is left
  const LIT = [0b1110111, 0b0100100, 0b1011101, 0b1101101, 0b0101110, 0b1101011, 0b1111011, 0b0100101, 0b1111111, 0b1101111], // which strokes make 0, 1, .. 9
    STROKE = [
      [0, 1],
      [-0.5, 0.5],
      [0.5, 0.5],
      [0, 0],
      [-0.5, -0.5],
      [0.5, -0.5],
      [0, -1],
    ], // their middles, in strokes; 1, 2, 4 and 5 stand upright
    LONG = 1.55, // m, one stroke
    BOARDS = TABLETS.map((c) => {
      const x = Math.sign(c[0]),
        z = Math.sign(c[2]),
        b = 0.2; // looks down a little
      return { c, X: [0, 0, 0], Y: [-x * sin(b), cos(b), -z * sin(b)], Z: [-x * cos(b), -sin(b), -z * cos(b)] };
    }),
    onBoard = (m, env, q, x, y, z, k = 1, l = k, up = false) => {
      put(p, q.c, q.X, q.Y, q.Z, x, y, z);
      p[1] += lift(env.w, 20, 0);
      if (up) {
        set(X, -q.Y[0], -q.Y[1], -q.Y[2]);
        write(F, 0, p, X, q.X, q.Z, l, k, k);
      } else write(F, 0, p, q.X, q.Y, q.Z, l, k, k);
      m.fromArray(F);
    };
  for (const q of BOARDS) cross(q.X, q.Y, q.Z);
  A.mover(
    'arena.board',
    (P) => {
      const plan = (w, h, c, z) => [[w - c, -h], [w, c - h], [w, h - c], [w - c, h], [c - w, h], [-w, h - c], [-w, c - h], [c - w, -h]].map(([x, y]) => [x, y, z]), // prettier-ignore
        band = (a, b, o = {}) => a.forEach((v, i) => P.face([v, a[(i + 1) % 8], b[(i + 1) % 8], b[i]], o)),
        rim = plan(6, 3.1, 0.9, 0),
        lip = plan(5.7, 2.8, 0.78, 0.22),
        well = plan(5.55, 2.65, 0.72, 0.02);
      P.face(well, { ao: 0.35 });
      band(lip, well, { ao: 0.6 });
      band(rim, lip, { edge: 0.5 });
      band(plan(5.4, 2.5, 0.8, -0.6), rim);
      P.face(plan(5.4, 2.5, 0.8, -0.6).reverse());
      // what holds it up
      for (const x of [-3.4, 3.4]) P.diamond({ h: 1.5, w: 0.6, d: 0.6, x, y: -3.5, z: -0.2, color: 'stand', strength: 0.8 });
      P.use('glow', { color: 'rise', strength: 0.8 }, () => {
        for (const y of [-0.05, 1.15]) {
          const r = 0.24;
          P.face([[0, y - r, 0.2], [r, y, 0.2], [0, y + r, 0.2], [-r, y, 0.2]]); // prettier-ignore
        }
      });
    },
    4,
    (i, t, m, env) => onBoard(m, env, BOARDS[i], 0, 0, 0),
  );
  const stroke = (color, strength) => (P) =>
    P.use('glow', { color, strength }, () => {
      const a = 0.17,
        l = 0.5 - 0.035;
      P.face([[-l, 0, 0], [a * 0.7 - l, -a, 0], [l - a * 0.7, -a, 0], [l, 0, 0], [l - a * 0.7, a, 0], [a * 0.7 - l, a, 0]]); // prettier-ignore
    });
  TEAM.forEach((color, k) =>
    A.mover('arena.figure' + k, stroke(color, 1), 28, (i, t, m, env) => {
      const o = matchAt(t),
        j = i % 7;
      if (!((LIT[o.score[k] % 10] >> j) & 1)) return false;
      const big = o.scorer === k ? 1 + 0.2 * smooth(0, 0.25, o.since) * smooth(2.2, 0.6, o.since) : 1, // a goal: the figure swells
        [x, y] = STROKE[j],
        l = LONG * big;
      onBoard(m, env, BOARDS[floor(i / 7)], (k ? 2.75 : -2.75) + x * l, 0.52 + y * l * 0.98, 0.2, l, l, j === 1 || j === 2 || j === 4 || j === 5);
    }),
  );
  A.mover(
    'arena.time',
    (P) => P.use('glow', { color: 'rise', strength: 0.7 }, () => P.face([[-0.5, -0.09, 0], [0.5, -0.09, 0], [0.5, 0.09, 0], [-0.5, 0.09, 0]])), // prettier-ignore
    4,
    (i, t, m, env) => {
      const left = 1 - matchAt(t).clock / PERIOD;
      if (left < 0.004) return false;
      onBoard(m, env, BOARDS[i], 0, -2.05, 0.2, 1, 9.6 * left);
    },
  );

  // --- a goal: tiles of light fly from the hoop in three waves, and two rings of them run out over the floor to the wall. Small opaque tiles that swell
  // and shrink, and no sheets of light: a visitor may be flying in the midst of it, and nothing may ever fill his view or flash
  const SPARKS = hi ? 72 : 24,
    LAP = hi ? 64 : 32;
  TEAM.forEach((color, k) =>
    A.mover(
      'arena.burst' + k,
      (P) =>
        P.use('glow', { color, strength: 0.9 }, () => {
          const f = [[0, 0, 0.5], [0.28, 0, 0], [0, 0, -0.5], [-0.28, 0, 0]]; // prettier-ignore
          P.face(f);
          P.face([...f].reverse());
        }),
      SPARKS + 2 * LAP,
      (i, t, m, env) => {
        const o = matchAt(t);
        if (o.scorer !== k || o.since > 4) return false;
        const X0 = (k ? -1 : 1) * HOOP.x;
        if (i < SPARKS) {
          // y of the tile's frame looks along the arena, z away from the middle of the hoop
          const wave = i % 3,
            s = o.since - 0.24 * wave,
            a = ((i + wave / 3) * 2 * PI) / (SPARKS / 3) / 3 + 0.5 * s,
            r = 2.3 + (4.2 - wave) * (1 - Math.exp(-1.6 * s)),
            f = 1.25 * smooth(0, 0.35, s) * smooth(2.6, 0.7, s);
          if (s <= 0 || f < 0.03) return false;
          const c = cos(a),
            d = sin(a),
            x = X0 * (1 - 0.03 * s * (1 + wave));
          set(X, 0, d, -c);
          set(Y, 1, 0, 0);
          set(Z, 0, c, d);
          set(p, x, HOOP.y + r * c + lift(env.w, X0, 0), r * d);
          write(F, 0, p, X, Y, Z, f, f, f);
        } else {
          const n = i - SPARKS,
            s = o.since - 0.2 - 0.28 * floor(n / LAP),
            q = 1 - (1 - clamp(s / 3.2)) ** 1.7, // from the hoop to the far end
            f = 1.7 * smooth(0, 0.45, s) * smooth(3.2, 1.9, s),
            a = ((n + 0.5 * floor(n / LAP)) * 2 * PI) / LAP;
          if (s <= 0 || f < 0.03) return false;
          const x = X0 * (1 - q) * 0.9 + 37.4 * q * cos(a),
            z = 21.5 * q * sin(a),
            f1 = f * min(1, 0.25 + 1.6 * q); // close together at first
          set(Z, cos(a), 0, sin(a));
          set(X, Z[2], 0, -Z[0]);
          set(Y, 0, 1, 0);
          set(p, x, (hypot(x, z) < 6.3 ? 0.86 : 0.67) + lift(env.w, x, z), z);
          write(F, 0, p, X, Y, Z, f1, 1, f1);
        }
        m.fromArray(F);
      },
    ),
  );
}
