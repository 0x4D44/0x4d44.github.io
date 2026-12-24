// The match in the Eighty as plain numbers: who is where at any moment. No 3D library, so that the models, the crowd, the sound and the tests can
// all ask the same question. Frame: that of slot 'e' (origin in the middle of the arena, its floor at y = 0.62, half axes 38.8 along x and 22.8 along z).
//
// HARPASTUM. Five a side on slabs of light. The ball has to go through the hoop that the others guard. It is a ball of four dimensions: a player can
// throw it "through the fold", out of the slice we live in, past everybody, and it comes back elsewhere. Behind a hoop it leaves our world, and the
// next throw-in brings it back over the middle.
//
// The game is played out once, by ten players who each look for their own best place, at 30 steps a second, and kept at 15 pictures a second. The
// rules of play below use only + - * / and sqrt, which every browser rounds in the same way: anything else, and a match in one browser would drift
// away from the match in another.
const { sqrt, abs, min, max, floor, atan2 } = Math;
export const FLOOR = 0.62;
/** Seconds after which it all repeats. */
export const PERIOD = 180;
/** The hoops stand upright at x = +HOOP.x (team 0 throws at it) and x = -HOOP.x (team 1), middle at height y, inner radius r. */
export const HOOP = { x: 32.8, y: 5.7, r: 2.2 };
/** The ball: its radius along w, and that in metres at its widest. Seen from a slice W it is a ball of radius rad * sqrt(1 - ((w - W) / r)²). */
export const BALL = { r: 0.2, rad: 0.46 };
/** The ellipse that the players keep to, by its half axes, and the line before the hoops that nobody crosses; and the wall, which the ball bounces off. */
export const FIELD = { x: 36.2, z: 20.2, line: 30.6 },
  WALL = { x: 38.2, z: 22.2 };
const HOVER = FLOOR + 0.5, // the height of a slab's top when nobody jumps
  HZ = 15,
  DT = 1 / 30,
  N = 10,
  SAMPLES = PERIOD * HZ,
  G = 9.8,
  FAR = 0.75, // the w at which the ball waits between a goal and the throw-in
  SEED = 2950; // of nine thousand matches one that is close to the end, with goals, saves and near misses well spread. Any change to the play calls for another

const clamp = (x, a, b) => (x < a ? a : x > b ? b : x),
  lerp = (a, c, f) => a + (c - a) * f,
  hyp = (x, z) => sqrt(x * x + z * z),
  ease = (a, b, x) => {
    const u = clamp((x - a) / (b - a), 0, 1);
    return u * u * (3 - 2 * u);
  };
/** How far a throw through the fold is out of the slice at time s of its T seconds: there and back, smoothly at both ends. */
const bump = (s, T) => {
  const u = s / T;
  return u <= 0 || u >= 1 ? 0 : 16 * u * u * (1 - u) * (1 - u);
};
const rng = (seed) => {
  let a = (seed * 2654435761) >>> 0 || 1;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
};

// ------------------------------------------------------------------ who plays where. Player i is of team i % 2; pairs 0,1 are the keepers, then two backs, then two forwards a side
const HOME = [
    [-29, 0],
    [-17, -8.5],
    [-17, 8.5],
    [-8.2, -5.4],
    [-8.2, 5.4],
  ],
  LANE = [0, -8, 8, -11, 11], // the side of the arena each likes
  DEPTH = [0, -6, -4, 9, 10], // and how far ahead of the ball
  side = (i) => (i % 2 ? -1 : 1); // the way his team plays along x

/** Plays one match. Returns the pictures, the events, and the throws through the fold. */
export function play(seed = SEED) {
  const R = rng(seed),
    arr = () => new Float64Array(N),
    [x, y, z, vx, vy, vz, fx, fz, lx, lz, roll, pitch, tx, tz, tv, th, ax, az, plan, cx, cz] = Array.from({ length: 21 }, arr), // position, speed, facing, look, lean, wish
    b = [0, 7, 0],
    v = [0, 0, 0],
    off = [0, 0, 0], // from the holder to the ball
    P = new Float32Array(SAMPLES * N * 9),
    B = new Float32Array(SAMPLES * 4),
    H = new Int8Array(SAMPLES),
    events = [],
    folds = [];
  let w = FAR,
    holder = -1,
    since = 0, // when the holder got it
    wind = null, // a throw that is being swung: { at, go() }
    fl = null, // the ball on its way: see send()
    dead = { from: -9, next: 2.4, team: -1, hero: -1, p: [0, 7, 0], v: [0, 0, 0], w: FAR }, // between a goal and the next throw-in
    nextFold = 13 + 5 * R(),
    mark = [0, 1, 2, 3], // whom each defender keeps an eye on
    t = 0;
  const say = (kind, o = {}) => events.push({ t: +(t + DT).toFixed(3), kind, p: b.map((q) => +q.toFixed(2)), ...o });
  const home = (i, kick) => {
    const [a, c] = HOME[i >> 1],
      s = side(i),
      late = kick >= 0 && i % 2 !== kick && i > 5 ? 3.4 : 0; // who let the goal in stands nearer to the throw-in
    return [s * (a - late), s * c];
  };
  for (let i = 0; i < N; i++) {
    [x[i], z[i]] = home(i, -1);
    y[i] = HOVER;
    lx[i] = fx[i] = side(i);
  }
  const near = (px, pz, team, not = -1) => {
    let q = -1,
      d = 1e9;
    for (let i = 0; i < N; i++) {
      if (i === not || (team >= 0 && i % 2 !== team)) continue;
      const e = hyp(x[i] - px, z[i] - pz);
      if (e < d) {
        d = e;
        q = i;
      }
    }
    return [q, d];
  };
  const within = (p, f = FIELD, k = 1) => {
    const e = sqrt((p[0] * p[0]) / (f.x * f.x) + (p[1] * p[1]) / (f.z * f.z)) / k;
    if (e > 1) p = [p[0] / e, p[1] / e];
    return abs(p[0]) > FIELD.line ? [clamp(p[0], -FIELD.line, FIELD.line), p[1]] : p;
  };

  // ---------------------------------------------------------------- throws
  /** Send the ball off. o: { kind, T, recv, q: [x, y, z] where it is meant to come down, side: the way out along w, A: how far, Tf: how long } */
  const send = (o) => {
    const i = holder;
    fl = { ...o, by: i, team: i % 2, t0: t, tried: new Set(), sure: false };
    holder = -1;
    plan[i] = 0;
    const T = o.T,
      q = o.q;
    v[0] = (q[0] - b[0]) / T;
    v[1] = (q[1] - b[1]) / T + (G * T) / 2;
    v[2] = (q[2] - b[2]) / T;
    if (o.A) {
      // where it is seen to leave and to come back, from our slice
      let a = 0,
        c = 0;
      for (let s = 0; s < o.Tf; s += 0.01) {
        const far = o.A * bump(s, o.Tf) > BALL.r;
        if (far && !a) a = s;
        if (far) c = s;
      }
      fl.out = a;
      fl.back = c + 0.01;
      folds.push({ t0: t + DT, T: o.Tf, w: o.side * o.A, shot: o.kind === 'shot' });
      nextFold = t + 13 + 9 * R();
      if (o.kind === 'pass') {
        // it leaves the hand the wrong way, and is bent round while nobody sees it
        fl.p0 = b.slice();
        fl.v0 = o.v0;
        fl.v1 = [(q[0] - b[0]) / T / 1.6, -2.2, (q[2] - b[2]) / T / 1.6];
      }
    }
    say(o.kind === 'shot' ? 'shot' : 'pass', { team: i % 2, player: i, to: o.recv ?? -1, fold: !!o.A });
  };
  /** Where mate j could take the ball, how long it flies, and how safe that is (below 0: it will be cut out). */
  const lane = (i, j, speed) => {
    let q = [x[j], z[j]],
      T = 0;
    for (let k = 0; k < 2; k++) {
      T = hyp(q[0] - x[i], q[1] - z[i]) / speed + 0.16;
      q = within([x[j] + vx[j] * T * 0.8, z[j] + vz[j] * T * 0.8], FIELD, 0.95);
    }
    let safe = 9;
    for (let o = (i + 1) % 2; o < N; o += 2)
      for (const f of [0.2, 0.4, 0.6, 0.8, 1]) {
        const s = f * T,
          high = (G * T * T * f * (1 - f)) / 2;
        if (high > 1.9) continue; // over his head
        const d = hyp(x[o] + vx[o] * s * 0.7 - lerp(x[i], q[0], f), z[o] + vz[o] * s * 0.7 - lerp(z[i], q[1], f));
        safe = min(safe, d - 1.3 - 6.5 * max(0, s - 0.3));
      }
    return { q, T, safe };
  };
  const swing = (dt, go) => {
    wind = { at: t + dt, t0: t, go };
  };

  // ---------------------------------------------------------------- the one with the ball makes up his mind
  const decide = () => {
    const i = holder,
      s = side(i),
      had = t - since,
      keeper = i < 2;
    if (wind || had < 0.4) return;
    const [, press] = near(x[i], z[i], (i + 1) % 2),
      gx = s * HOOP.x - x[i],
      D = hyp(gx, z[i]),
      fold = t > nextFold;
    // a shot
    if (!keeper && D > 6.5 && D < 26 && gx * s > 0.6 * abs(z[i])) {
      let open = 9;
      for (let o = (i + 1) % 2; o < N; o += 2) {
        const f = clamp(((x[o] - x[i]) * gx - (z[o] - z[i]) * z[i]) / (D * D), 0, 1);
        if (o > 1) open = min(open, hyp(x[o] - x[i] - f * gx, z[o] - z[i] + f * z[i]));
      }
      const keen = (open > 1.2 ? 0.42 : 0.06) * clamp((27 - D) / 9, 0, 1) + (D < 13 ? 0.25 : 0);
      if (R() < keen) {
        const through = fold || (t > nextFold - 6 && R() < 0.2),
          bell = R() + R() - 1,
          wide = 1.5 + D * 0.14,
          aim = [bell * wide, (R() + R() - 1) * wide * 0.8];
        plan[i] = 1; // he rises for it
        return swing(0.34, () => {
          const to = [s * HOOP.x, HOOP.y + aim[1], aim[0]],
            d = hyp(to[0] - b[0], to[2] - b[2]);
          if (!through) return send({ kind: 'shot', T: d / 20 + 0.06, q: to });
          const T = d / 11 + 0.35;
          send({ kind: 'shot', T, q: [to[0], HOOP.y + aim[1] * 0.6, aim[0] * 0.6], A: 0.42 + 0.25 * R(), side: R() < 0.5 ? 1 : -1, Tf: T * 0.93 });
        });
      }
    }
    // a pass
    let best = null,
      top = -9;
    for (let j = i % 2; j < N; j += 2) {
      if (j === i || j < 2) continue;
      const l = lane(i, j, 17),
        d = hyp(l.q[0] - x[i], l.q[1] - z[i]);
      if (d < 5.5 || d > 32) continue;
      const free = near(l.q[0], l.q[1], (i + 1) % 2)[1],
        k = 0.5 * clamp(l.safe / 2, -1.5, 1) + (0.6 * clamp((l.q[0] - x[i]) * s, -12, 18)) / 16 + 0.25 * clamp(free / 6, 0, 1) + 0.12 * R();
      if (k > top) {
        top = k;
        best = { j, ...l };
      }
    }
    // through the fold: when hemmed in, to somebody nobody is looking at
    if (fold && !keeper && had > 0.7 && (press < 4.5 || had > 1.6)) {
      let j = -1,
        far = 0;
      for (let k = (i % 2) + 2; k < N; k += 2) {
        const d = hyp(x[k] - x[i], z[k] - z[i]) + 6 * R() + 0.3 * near(x[k], z[k], (i + 1) % 2)[1];
        if (k !== i && d > far && d > 9) {
          far = d;
          j = k;
        }
      }
      if (j >= 0) {
        const T = 3 + 0.5 * R(),
          q = within([x[j] + 3 * R() * s, z[j] * 0.9 + 5 * (R() - 0.5)], FIELD, 0.88),
          ux = (q[0] - x[i]) / hyp(q[0] - x[i], q[1] - z[i]),
          uz = (q[1] - z[i]) / hyp(q[0] - x[i], q[1] - z[i]),
          turn = R() < 0.5 ? 1 : -1; // thrown square to the way it will go
        return swing(0.34, () => {
          const e = within([b[0] + 9 * (ux * 0.5 - uz * turn * 0.86), b[2] + 9 * (uz * 0.5 + ux * turn * 0.86)], FIELD, 0.95),
            l = hyp(e[0] - b[0], e[1] - b[2]);
          send({
            kind: 'pass',
            T,
            Tf: T,
            recv: j,
            q: [q[0], HOVER + 1.5, q[1]],
            A: 0.5 + 0.24 * R(),
            side: R() < 0.5 ? 1 : -1,
            v0: [((e[0] - b[0]) / l) * 13, 4.5, ((e[1] - b[2]) / l) * 13],
          });
        });
      }
    }
    if (!best) return;
    const want = keeper ? 0.12 - 0.3 * had : 0.78 - (press < 4 ? 0.3 : 0) - (press < 2.6 ? 0.25 : 0) - 0.16 * had;
    if (top > want)
      swing(0.24, () => {
        const l = lane(i, best.j, 17);
        send({ kind: 'pass', T: l.T, recv: best.j, q: [l.q[0], HOVER + 1.45, l.q[1]] });
      });
  };

  // ---------------------------------------------------------------- everybody else looks for his place
  const go = (i, px, pz, speed, h = 0) => {
    tx[i] = px;
    tz[i] = pz;
    tv[i] = speed;
    th[i] = h;
  };
  /** An attacker without the ball: of a dozen places round the one he likes, the one that is free and can be reached by a pass. */
  const roam = (i, bx, bz) => {
    const s = side(i),
      worth = (px, pz) => {
        let free = 9,
          cut = 9,
          mate = 11;
        const ux = px - bx,
          uz = pz - bz,
          l = ux * ux + uz * uz + 1e-6;
        for (let o = 0; o < N; o++) {
          if (o === i) continue;
          const d = hyp(x[o] + vx[o] * 0.4 - px, z[o] + vz[o] * 0.4 - pz);
          if (o % 2 === i % 2) {
            if (o > 1) mate = min(mate, d);
            continue;
          }
          free = min(free, d);
          const f = clamp(((x[o] - bx) * ux + (z[o] - bz) * uz) / l, 0, 1);
          cut = min(cut, hyp(x[o] - bx - f * ux, z[o] - bz - f * uz));
        }
        const d = sqrt(l),
          like = hyp(px - clamp(bx + s * DEPTH[i >> 1] * 1.2, -29, 29), pz - LANE[i >> 1]);
        return min(free, 7) * 0.5 + min(cut, 4) * 0.7 + mate * 0.35 - max(0, 7 - d) * 0.6 - max(0, d - 20) * 0.25 - like * 0.16 + (px * s) / 22;
      };
    let q = worth(cx[i], cz[i]) + 0.7 - (hyp(cx[i] - x[i], cz[i] - z[i]) < 2.5 ? 1.8 : 0);
    for (let k = 0; k < 10; k++) {
      const p = within([clamp(bx + s * (DEPTH[i >> 1] + 22 * (R() - 0.4)), -30, 30), LANE[i >> 1] * 0.7 + 20 * (R() - 0.5)], FIELD, 0.93),
        e = worth(p[0], p[1]) - 0.05 * hyp(p[0] - x[i] - vx[i] * 1.2, p[1] - z[i] - vz[i] * 1.2);
      if (e > q) {
        q = e;
        cx[i] = p[0];
        cz[i] = p[1];
      }
    }
  };
  const PERM = [];
  for (let a = 0; a < 4; a++)
    for (let c = 0; c < 4; c++) for (let d = 0; d < 4; d++) for (let e = 0; e < 4; e++) if (new Set([a, c, d, e]).size === 4) PERM.push([a, c, d, e]);
  /** The defenders share out the attackers so that nobody has far to go. */
  const share = (team) => {
    let best = 1e9,
      now = mark;
    for (const p of PERM) {
      let c = 0;
      for (let k = 0; k < 4; k++) {
        const o = 2 + 2 * k + team,
          a = 2 + 2 * p[k] + (1 - team),
          d = hyp(x[a] + side(a) * 2 - x[o], z[a] - z[o]) * (a === holder ? 1.5 : 1);
        c += d * d * 0.05 + d - (mark[k] === p[k] ? 1.2 : 0);
      }
      if (c < best) {
        best = c;
        now = p;
      }
    }
    mark = now;
  };
  const keep = (i, step) => {
    const s = side(i),
      sees = abs(w) < BALL.r && !dead;
    let zz = clamp(b[2] * 0.2, -2, 2),
      h = 0.2;
    if (fl && fl.kind === 'shot' && fl.team !== i % 2 && sees && t - fl.t0 > 0.22) {
      const s1 = (-s * (HOOP.x - 3) - b[0]) / v[0]; // it will be with him so soon
      if (s1 > 0 && s1 < 2) {
        zz = clamp(b[2] + v[2] * s1, -3, 3);
        h = clamp(b[1] + v[1] * s1 - (G * s1 * s1) / 2 - HOVER - 1.5, 0, 3.4);
        return go(i, -s * (HOOP.x - 3), zz, 14, h);
      }
    }
    if (!sees) zz += 0.9 * (floor(t * 0.9 + i) % 2 ? 1 : -1);
    else if (!fl && holder < 0 && step && hyp(b[0] + s * HOOP.x, b[2]) < 9) return go(i, b[0] + v[0] * 0.3, b[2] + v[2] * 0.3, 11);
    go(i, -s * (HOOP.x - 3.2 - 1.3 * ease(24, 8, abs(b[0] + s * HOOP.x))), zz, 6, h);
  };

  const think = (k) => {
    const tick = k % 9;
    if (dead) {
      const s = t - dead.from;
      for (let i = 0; i < N; i++) {
        const [hx, hz] = home(i, t > PERIOD - 14 ? -1 : 1 - dead.team),
          c = i % 2 === dead.team;
        if (dead.team >= 0 && c && i > 1 && s < 3.3) {
          // the lap of honour: the hero sweeps along the rim, the others after him
          const o = dead.hero,
            q = i === o ? 0 : 1 + (((i >> 1) + 5 - (o >> 1)) % 5),
            r = (z[o] >= 0 ? 1 : -1) * side(i);
          if (i === o) {
            const p = within([x[i] - side(i) * 10, r * side(i) * 40], FIELD, 0.9);
            go(i, p[0], p[1], 11, 0.5);
          } else go(i, x[o] - vx[o] * 0.28 * q + (q % 2 ? 2 : -2), z[o] - vz[o] * 0.28 * q - r * 1.5, 11, 0.3);
        } else go(i, hx, hz, s < 1.6 ? 2.5 : 8);
      }
      return;
    }
    const team = holder >= 0 ? holder % 2 : fl ? fl.team : -1,
      lost = fl && fl.A && t - fl.t0 > fl.out && t - fl.t0 < fl.back - 0.5; // out of the slice, and no sign of it yet
    if (lost && fl.kind === 'pass') {
      for (let i = 0; i < N; i++) {
        if (i < 2) keep(i, false);
        else go(i, x[i] + vx[i] * 0.5, z[i] + vz[i] * 0.5, 3.2);
      }
      return;
    }
    const bx = fl ? fl.q[0] : b[0],
      bz = fl ? fl.q[2] : b[2];
    if (team >= 0 && tick === 0) share(1 - team);
    for (let i = 0; i < N; i++) {
      if (i < 2) {
        if (i !== holder) keep(i, true);
      } else if (i === holder) continue;
      else if (team < 0) {
        // a loose ball
        const p = within([b[0] + v[0] * 0.35, b[2] + v[2] * 0.35]);
        let rank = 0;
        const d = hyp(p[0] - x[i], p[1] - z[i]);
        for (let j = 2 + (i % 2); j < N; j += 2) if (j !== i && hyp(p[0] - x[j], p[1] - z[j]) < d) rank++;
        if (rank < 1) go(i, p[0], p[1], 12.5, clamp(b[1] - HOVER - 2, 0, 1.4));
        else if (rank === 1) go(i, p[0] - side(i) * 5, p[1] * 0.8, 9);
        else go(i, clamp(b[0] * 0.5 + side(i) * DEPTH[i >> 1] * 1.3, -28, 28), LANE[i >> 1], 7);
      } else if (i % 2 === team) {
        if ((k + i * 3) % 14 === 0) roam(i, bx, bz);
        go(i, cx[i], cz[i], 10.5);
      } else {
        const a = 2 + 2 * mark[(i >> 1) - 1] + team,
          s = side(i),
          gx = -s * HOOP.x - x[a],
          gz = -z[a],
          l = hyp(gx, gz) || 1,
          d = hyp(x[a] - bx, z[a] - bz),
          g = a === holder ? (hyp(gx, gz) < 18 ? 1.8 : 2.7) : 2.4 + 0.1 * d,
          px = x[a] + vx[a] * 0.35,
          pz = z[a] + vz[a] * 0.35;
        const m = a === holder ? 0 : 0.14;
        go(i, px + (gx / l) * g + (bx - px) * m, pz + (gz / l) * g + (bz - pz) * m, a === holder ? 11.5 : 11);
      }
    }
    if (holder >= 0) {
      // the run with the ball: at the hoop, round whoever is in the way
      const i = holder,
        s = side(i);
      let dx = s * (HOOP.x - 7) - x[i],
        dz = LANE[i >> 1] * 0.35 - z[i],
        l = hyp(dx, dz) || 1;
      dx = (dx / l) * min(1, l / 4);
      dz = (dz / l) * min(1, l / 4);
      for (let o = (i + 1) % 2; o < N; o += 2) {
        const ex = x[i] + vx[i] * 0.4 - x[o] - vx[o] * 0.4,
          ez = z[i] + vz[i] * 0.4 - z[o] - vz[o] * 0.4,
          d = hyp(ex, ez) || 1;
        if (d > 7) continue;
        const f = ((7 - d) / 7) * 1.5,
          turn = ex * -dz + ez * dx > 0 ? 1 : -1; // pass him on the side where one already is
        dx += (ex / d) * f * 0.5 + (-dz * turn + 0) * f * 0.7;
        dz += (ez / d) * f * 0.5 + dx * turn * f * 0.7;
      }
      l = hyp(dx, dz) || 1;
      const p = within([x[i] + (dx / l) * 6, z[i] + (dz / l) * 6], FIELD, 0.94);
      go(i, p[0], p[1], i < 2 ? 3 : 9.6, plan[i] ? 1.3 : 0);
    }
    if (fl) {
      const s = t - fl.t0,
        r = fl.recv;
      if (r >= 0 && r !== undefined && s < fl.T + 0.2) {
        const left = fl.T - s,
          px = fl.q[0] - x[r],
          pz = fl.q[2] - z[r];
        if (!fl.A || s > fl.back - 0.45)
          go(r, fl.q[0] + (left < 0.15 ? v[0] * 0.2 : 0), fl.q[2], clamp((hyp(px, pz) / max(left, 0.12)) * 1.1, 1.5, 13));
      }
      // the opponent who can best get between
      if (s > (fl.A ? fl.back - 0.25 : 0.2) && fl.kind === 'pass') {
        let o1 = -1,
          best = 1e9,
          at = null;
        for (let o = 1 - fl.team; o < N; o += 2)
          for (const f of [0.15, 0.35, 0.6, 0.85, 1.05]) {
            const q = max(0, fl.T - s) * f,
              px = b[0] + v[0] * q,
              pz = b[2] + v[2] * q,
              py = b[1] + v[1] * q - (G * q * q) / 2,
              d = hyp(x[o] + vx[o] * q * 0.5 - px, z[o] + vz[o] * q * 0.5 - pz) - 9 * q + max(0, py - HOVER - 2.6) * 3;
            if (o > 1 && d < best) {
              best = d;
              o1 = o;
              at = [px, pz, clamp(py - HOVER - 2, 0, 1.6)];
            }
          }
        if (o1 >= 0) go(o1, at[0], at[1], 13, at[2]);
      }
    }
  };

  // ---------------------------------------------------------------- slabs of light: no friction, only so much push, and nobody through anybody
  const move = () => {
    for (let i = 0; i < N; i++) {
      const dx = tx[i] - x[i],
        dz = tz[i] - z[i],
        d = hyp(dx, dz) || 1e-6,
        s = min(tv[i], d * 1.7),
        push = i === holder || tv[i] > 10 ? 13 : 10;
      ax[i] = ((dx / d) * s - vx[i]) * 3.2;
      az[i] = ((dz / d) * s - vz[i]) * 3.2;
      const a = hyp(ax[i], az[i]);
      if (a > push) {
        ax[i] *= push / a;
        az[i] *= push / a;
      }
    }
    for (let i = 0; i < N; i++)
      for (let j = i + 1; j < N; j++) {
        const rx = x[i] - x[j],
          rz = z[i] - z[j];
        if (rx * rx + rz * rz > 100) continue;
        const ux = vx[i] - vx[j],
          uz = vz[i] - vz[j],
          q = clamp(-(rx * ux + rz * uz) / (ux * ux + uz * uz + 0.01), 0, 0.9), // when they will be closest
          ex = rx + ux * q,
          ez = rz + uz * q,
          e = hyp(ex, ez),
          want = 2.3;
        if (e > want) continue;
        let nx = ex + rx * 0.25,
          nz = ez + rz * 0.25;
        const l = hyp(nx, nz) || 1,
          f = ((want - e) * 11) / (0.35 + q);
        nx = (nx / l) * min(f, 15);
        nz = (nz / l) * min(f, 15);
        const k = i === holder ? 0.3 : j === holder ? 0.7 : 0.5; // the others make room for the one with the ball
        ax[i] += nx * 2 * k;
        az[i] += nz * 2 * k;
        ax[j] -= nx * 2 * (1 - k);
        az[j] -= nz * 2 * (1 - k);
      }
    for (let i = 0; i < N; i++) {
      // the rim ahead
      const qx = (x[i] + vx[i] * 0.45) / FIELD.x,
        qz = (z[i] + vz[i] * 0.45) / FIELD.z,
        e = sqrt(qx * qx + qz * qz);
      if (e > 0.96) {
        const nx = qx / FIELD.x,
          nz = qz / FIELD.z,
          l = hyp(nx, nz),
          f = min((e - 0.96) * 130, 24);
        ax[i] -= (nx / l) * f;
        az[i] -= (nz / l) * f;
      }
      const over = abs(x[i] + vx[i] * 0.45) - FIELD.line + 0.4;
      if (over > 0) ax[i] -= (x[i] > 0 ? 1 : -1) * min(over * 12, 24);
      const a = hyp(ax[i], az[i]);
      if (a > 22) {
        ax[i] *= 22 / a;
        az[i] *= 22 / a;
      }
      vx[i] += ax[i] * DT;
      vz[i] += az[i] * DT;
      const s = hyp(vx[i], vz[i]);
      if (s > 13.5) {
        vx[i] *= 13.5 / s;
        vz[i] *= 13.5 / s;
      }
      x[i] += vx[i] * DT;
      z[i] += vz[i] * DT;
      const ay = clamp((HOVER + th[i] - y[i]) * 38 - vy[i] * 10, -14, 20);
      vy[i] += ay * DT;
      y[i] += vy[i] * DT;
    }
    // what is left of an overlap is taken out bodily
    for (let n = 0; n < 2; n++)
      for (let i = 0; i < N; i++)
        for (let j = i + 1; j < N; j++) {
          const rx = x[i] - x[j],
            rz = z[i] - z[j],
            d = hyp(rx, rz);
          if (d > 1.75) continue;
          const nx = rx / d,
            nz = rz / d,
            q = (1.75 - d) * 0.25,
            u = (vx[i] - vx[j]) * nx + (vz[i] - vz[j]) * nz;
          x[i] += nx * q;
          z[i] += nz * q;
          x[j] -= nx * q;
          z[j] -= nz * q;
          if (u < 0) {
            vx[i] -= nx * u * 0.3;
            vz[i] -= nz * u * 0.3;
            vx[j] += nx * u * 0.3;
            vz[j] += nz * u * 0.3;
          }
        }
    const seen = abs(w) < BALL.r;
    for (let i = 0; i < N; i++) {
      const s = hyp(vx[i], vz[i]),
        d = hyp(b[0] - x[i], b[2] - z[i]) || 1,
        k = ease(1.5, 5, s);
      let bx = (b[0] - x[i]) / d,
        bz = (b[2] - z[i]) / d;
      if (dead && t - dead.from > 2) {
        bx = -x[i] / hyp(x[i], z[i]);
        bz = -z[i] / hyp(x[i], z[i]);
      }
      let px = s > 0.01 ? (vx[i] / s) * k + bx * (1 - k) : bx,
        pz = s > 0.01 ? (vz[i] / s) * k + bz * (1 - k) : bz;
      if (px * fx[i] + pz * fz[i] < -0.7) {
        const c = fx[i] * pz - fz[i] * px > 0 ? 1 : -1; // right round: by the shorter way
        px = -fz[i] * c;
        pz = fx[i] * c;
      }
      fx[i] += (px - fx[i]) * 5 * DT;
      fz[i] += (pz - fz[i]) * 5 * DT;
      let l = hyp(fx[i], fz[i]);
      fx[i] /= l;
      fz[i] /= l;
      // the eyes: on the ball; and when it is gone, this way and that
      if (i === holder) {
        bx = lerp(fx[i], side(i), 0.5);
        bz = fz[i] * 0.5;
      } else if (!seen && !(dead && t - dead.from > 3)) {
        const c = (floor(t * 1.4 + i * 0.37) % 2 ? 1 : -1) * 2.2;
        bx = lx[i] - lz[i] * c;
        bz = lz[i] + lx[i] * c;
        l = hyp(bx, bz);
        bx /= l;
        bz /= l;
      }
      if (bx * lx[i] + bz * lz[i] < -0.8) {
        const o = bx;
        bx = -bz;
        bz = o;
      }
      const q = seen ? 9 : 3;
      lx[i] += (bx - lx[i]) * q * DT;
      lz[i] += (bz - lz[i]) * q * DT;
      l = hyp(lx[i], lz[i]);
      lx[i] /= l;
      lz[i] /= l;
      const side_ = ax[i] * fz[i] - az[i] * fx[i], // the push to his left, and the one ahead
        on = ax[i] * fx[i] + az[i] * fz[i];
      roll[i] += (clamp(-side_ / 15, -0.75, 0.75) - roll[i]) * 5 * DT;
      pitch[i] += (clamp(on / 26 + s * 0.012, -0.4, 0.5) - pitch[i]) * 6 * DT;
    }
  };

  // ---------------------------------------------------------------- the ball
  const take = (i, kind) => {
    holder = i;
    since = t;
    fl = null;
    wind = null;
    w = 0;
    plan[i] = 0;
    for (const c of [0, 1, 2]) off[c] = b[c] - [x[i], y[i], z[i]][c];
    cx[i] = x[i];
    cz[i] = z[i];
    say(kind, { team: i % 2, player: i });
  };
  const goal = () => {
    const i = fl.by;
    say('goal', { team: i % 2, player: i });
    const last = t + 7 > PERIOD - 14;
    dead = { from: t, next: last ? PERIOD + 2.4 : t + 7, team: i % 2, hero: i, p: b.slice(), v: v.slice(), w };
    fl = null;
    holder = -1;
  };
  const ball = () => {
    if (dead) {
      const s = t - dead.from,
        left = dead.next - t;
      if (left <= 0) {
        dead = null;
        v.fill(0);
        w = 0;
        say('throw-in');
        return;
      }
      if (dead.team === -1 && dead.from < 0) {
        b[0] = b[2] = 0;
        b[1] = 7;
      } else {
        // on through the hoop, out of the slice, and by ways of its own to the middle
        const q = ease(0.3, 2.8, s),
          l = sqrt(dead.v[0] ** 2 + dead.v[1] ** 2 + dead.v[2] ** 2) + 0.01,
          c = s / (1 + (s * l) / 4.4); // it slows down within four metres
        b[0] = lerp(dead.p[0] + dead.v[0] * c, 0, q);
        b[1] = lerp(dead.p[1] + dead.v[1] * c, 7, q);
        b[2] = lerp(dead.p[2] + dead.v[2] * c, 0, q);
      }
      const back = ease(2, 0.9, left),
        was = w;
      w = dead.team === -1 && dead.from < 0 ? FAR * (1 - back) : lerp(dead.w, FAR, ease(0.02, 1.1, s)) * (1 - back);
      if (was > BALL.r && w <= BALL.r) say('return');
      if (was <= BALL.r && w > BALL.r) say('vanish', { side: 1 });
      return;
    }
    if (holder >= 0) {
      const i = holder,
        sw = wind ? ease(0, 0.2, t - wind.t0) : 0,
        // carried before the breast; swung back over the shoulder for a throw
        f = lerp(0.62, -0.25, sw),
        r = lerp(0.12, 0.42, sw),
        u = lerp(1.18, 2.05, sw),
        k = wind ? 14 * DT : min(1, 5 + 14 * (t - since)) * DT * 7;
      const want = [fx[i] * f - fz[i] * r, u, fz[i] * f + fx[i] * r];
      for (const c of [0, 1, 2]) off[c] += (want[c] - off[c]) * min(1, k);
      b[0] = x[i] + off[0];
      b[1] = y[i] + off[1];
      b[2] = z[i] + off[2];
      w = 0;
      if (wind && t >= wind.at) {
        const g = wind.go;
        wind = null;
        g();
        return;
      }
      // a hand on it
      const [o, d] = near(b[0], b[2], (i + 1) % 2);
      if (d < 1.75 && t - since > 0.8 && !wind && R() < 0.9 * DT) take(o, 'steal');
      return;
    }
    const o0 = b.slice(),
      s = fl ? t - fl.t0 : 0;
    if (fl && fl.p0 && s < fl.T) {
      const T = fl.T,
        u = s / T,
        u2 = u * u,
        u3 = u2 * u;
      for (const c of [0, 1, 2]) {
        b[c] = (2 * u3 - 3 * u2 + 1) * fl.p0[c] + (u3 - 2 * u2 + u) * T * fl.v0[c] + (3 * u2 - 2 * u3) * fl.q[c] + (u3 - u2) * T * fl.v1[c];
        v[c] = (b[c] - o0[c]) / DT;
      }
    } else {
      v[1] -= G * DT;
      for (const c of [0, 1, 2]) b[c] += v[c] * DT;
      b[1] += (G * DT * DT) / 2;
      if (!fl) {
        // near the rim the floor sends a loose ball back
        const e = hyp(b[0] / FIELD.x, b[2] / FIELD.z);
        if (e > 0.88 || abs(b[0]) > FIELD.line - 1) {
          const l = hyp(b[0], b[2]);
          v[0] -= (b[0] / l) * 9 * DT;
          v[2] -= (b[2] / l) * 9 * DT;
        }
      }
    }
    if (fl && fl.A) {
      const was = abs(w);
      w = fl.side * fl.A * bump(s, fl.Tf);
      if (was <= BALL.r && abs(w) > BALL.r) say('vanish', { side: fl.side });
      if (was > BALL.r && abs(w) <= BALL.r) say('return', { side: fl.side });
    }
    if (abs(w) > BALL.r) return;
    const low = FLOOR + BALL.rad;
    if (b[1] < low && v[1] < 0) {
      b[1] = 2 * low - b[1];
      v[1] *= -0.62;
      v[0] *= 0.8;
      v[2] *= 0.8;
      if (v[1] > 1.2) say('bounce');
      if (fl) fl = null;
    }
    const e = sqrt((b[0] * b[0]) / (WALL.x * WALL.x) + (b[2] * b[2]) / (WALL.z * WALL.z));
    if (e > 1) {
      let nx = b[0] / (WALL.x * WALL.x),
        nz = b[2] / (WALL.z * WALL.z);
      const l = hyp(nx, nz),
        u = (v[0] * nx + v[2] * nz) / l;
      b[0] /= e;
      b[2] /= e;
      if (u > 0) {
        v[0] = (v[0] - (1.6 * u * nx) / l) * 0.75;
        v[2] = (v[2] - (1.6 * u * nz) / l) * 0.75;
        if (u > 2) say('wall');
      }
      fl = null;
    }
    // the hoops
    if (fl && fl.kind === 'shot') {
      const X = side(fl.by) * HOOP.x;
      if ((o0[0] - X) * (b[0] - X) <= 0) {
        const f = (X - o0[0]) / (b[0] - o0[0]),
          d = hyp(lerp(o0[1], b[1], f) - HOOP.y, lerp(o0[2], b[2], f));
        if (d < HOOP.r - BALL.rad * 0.7) return goal();
        if (d < HOOP.r + 0.5) {
          // off the rim
          b[0] = 2 * X - b[0];
          v[0] *= -0.42;
          v[1] = v[1] * 0.5 + 2.5 * ((b[1] - HOOP.y) / d);
          v[2] = v[2] * 0.5 + 3.5 * (b[2] / d);
          say('rim', { team: fl.team, player: fl.by });
        } else say('wide', { team: fl.team, player: fl.by });
        fl = null;
      }
    }
    // hands
    const mx = b[0] - o0[0],
      mz = b[2] - o0[2],
      ml = mx * mx + mz * mz + 1e-9;
    let who = -1,
      best = 1e9;
    for (let i = 0; i < N; i++) {
      if (fl && (i === fl.by ? s < 0.7 : fl.tried.has(i) || (fl.A && s < fl.out))) continue; // nobody is quick enough for the first moment of a throw through the fold
      const f = clamp(((x[i] - o0[0]) * mx + (z[i] - o0[2]) * mz) / ml, 0, 1),
        d = hyp(x[i] - o0[0] - mx * f, z[i] - o0[2] - mz * f),
        h = lerp(o0[1], b[1], f) - y[i];
      if (h < -0.2 || h > 2.75 || d > (i < 2 ? 1.6 : 1.3) || d > best) continue;
      best = d;
      who = i;
    }
    if (who < 0) return;
    if (!fl) return take(who, 'pick');
    const mate = who % 2 === fl.team,
      shot = fl.kind === 'shot';
    fl.tried.add(who);
    if (mate && shot) return;
    if (R() < (mate ? 0.98 : shot ? (who < 2 ? (fl.A ? 0.3 : 0.8) : 0.35) : 0.45)) return take(who, mate ? 'catch' : shot ? 'save' : 'intercept');
    if (R() < 0.5) {
      // only a finger to it
      say('touch', { team: who % 2, player: who });
      v[0] = v[0] * 0.35 + 5 * (R() - 0.5);
      v[2] = v[2] * 0.35 + 5 * (R() - 0.5);
      v[1] = 3 + 2 * R();
      fl = null;
    }
  };

  for (let k = 0; k < SAMPLES * 2; k++) {
    t = k * DT;
    if (!(k % 2)) {
      const q = k / 2;
      for (let i = 0; i < N; i++) P.set([x[i], y[i], z[i], fx[i], fz[i], lx[i], lz[i], roll[i], pitch[i]], (q * N + i) * 9);
      B.set([b[0], b[1], b[2], w], q * 4);
      H[q] = holder;
    }
    if (holder >= 0 && k % 3 === 0) decide();
    think(k);
    move();
    ball();
    if (!dead && t > PERIOD - 8) {
      // time: the ball goes out from wherever it is
      dead = { from: t, next: PERIOD + 2.4, team: -1, hero: -1, p: b.slice(), v: v.slice(), w };
      holder = -1;
      fl = wind = null;
      say('time');
    }
  }
  // the last seconds are drawn to where the first begins, so that there is no seam
  const M = 4 * HZ,
    d = Array.from({ length: N * 9 }, (_, j) => P[j] - [x, y, z, fx, fz, lx, lz, roll, pitch][j % 9][floor(j / 9)]);
  for (let q = SAMPLES - M; q < SAMPLES; q++) {
    const f = ease(0, M, q - SAMPLES + M);
    for (let j = 0; j < N * 9; j++) P[q * N * 9 + j] += d[j] * f;
  }
  return { P, B, H, events, folds };
}

// ------------------------------------------------------------------ the match at any moment
const PEAK = { goal: 1, shot: 0.85, rim: 0.92, save: 0.9, wide: 0.8, vanish: 0.55, return: 0.62, intercept: 0.55, steal: 0.6, 'throw-in': 0.5 },
  wrap = (t) => t - PERIOD * floor(t / PERIOD);
let M = null;
/** The match, played on first use (some 30 ms). */
const match = () => {
  if (M) return M;
  M = play();
  M.goals = M.events.filter((e) => e.kind === 'goal');
  // how loud the crowd is: danger near a hoop, a throw at it, a ball that is gone, and above all a goal. It rises at once and dies away slowly
  const raw = Float32Array.from({ length: SAMPLES }, (_, q) => 0.2 + 0.4 * ease(26, 7, abs(abs(M.B[q * 4]) - HOOP.x) + 0.4 * abs(M.B[q * 4 + 2])));
  for (const e of M.events)
    for (let k = 0; PEAK[e.kind] && k < (e.kind === 'goal' ? 38 : 5); k++) {
      const q = (floor(e.t * HZ) + k) % SAMPLES;
      raw[q] = max(raw[q], PEAK[e.kind]);
    }
  M.by = new Int8Array(SAMPLES);
  for (let q = 0, o = 0; q < SAMPLES * 2; q++) M.by[q % SAMPLES] = o = M.H[q % SAMPLES] < 0 ? o : M.H[q % SAMPLES];
  M.heat = new Float32Array(SAMPLES);
  let h = 0.3;
  for (let q = 0; q < SAMPLES * 2; q++) {
    const r = raw[q % SAMPLES];
    M.heat[q % SAMPLES] = h += (r - h) * (r > h ? 0.35 : 0.028);
  }
  return M;
};
/** All that happens, in order: { t: s after the start of the match, kind, p: where the ball is, team, player, to, side }. Repeats every PERIOD.
 *  kinds: throw-in; pass (fold: true when it goes out of the slice; to: for whom), catch, intercept, steal, touch, pick (up from the floor);
 *  vanish and return (as seen from the slice W = 0; side: +1 ana, -1 kata); shot (fold), save, rim, wide, goal; bounce, wall; time. */
export const events = () => match().events;
/** The throws through the fold: { t0, T, w, shot }. For T seconds from t0 on the ball is at w * foldAt(t - t0, T). */
export const folds = () => match().folds;
export { bump as foldAt };
/** How large the ball is, in metres of radius, when it is at w and we look from the slice W. */
export const radiusAt = (w, W = 0) => BALL.rad * sqrt(max(0, 1 - ((w - W) / BALL.r) ** 2));

const cubic = (A, i0, i1, i2, i3, u) => {
  const a = A[i0],
    b = A[i1],
    c = A[i2],
    d = A[i3];
  return b + 0.5 * u * (c - a + u * (2 * a - 5 * b + 4 * c - d + u * (3 * (b - c) + d - a)));
};
const S = [0, 0, 0, 0];
const find = (t) => {
  const c = wrap(t) * HZ,
    q = min(SAMPLES - 1, floor(c));
  S[0] = (q + SAMPLES - 1) % SAMPLES;
  S[1] = q;
  S[2] = (q + 1) % SAMPLES;
  S[3] = (q + 2) % SAMPLES;
  return c - q;
};
/** The ball alone, for its trail: fills out with [x, y, z, w]. */
export function ballAt(t, out = [0, 0, 0, 0]) {
  const { B } = match(),
    u = find(t);
  for (let c = 0; c < 4; c++) out[c] = cubic(B, S[0] * 4 + c, S[1] * 4 + c, S[2] * 4 + c, S[3] * 4 + c, u);
  return out;
}
/** Where player i is, for his wake: fills out with [x, y, z]. */
export function placeAt(i, t, out = [0, 0, 0]) {
  const { P } = match(),
    u = find(t);
  for (let c = 0; c < 3; c++) out[c] = cubic(P, (S[0] * N + i) * 9 + c, (S[1] * N + i) * 9 + c, (S[2] * N + i) * 9 + c, (S[3] * N + i) * 9 + c, u);
  return out;
}
const blank = () => ({
  t: NaN,
  clock: 0,
  period: PERIOD,
  score: [0, 0],
  heat: 0,
  since: 0,
  scorer: 0,
  hero: 0,
  holder: -1,
  by: 0,
  ball: { p: [0, 0, 0], w: 0 },
  players: Array.from({ length: N }, (_, i) => ({
    p: [0, 0, 0],
    ry: 0,
    lean: 0,
    team: i % 2,
    pitch: 0,
    look: 0,
    vx: 0,
    vz: 0,
    speed: 0,
    has: false,
  })),
});
const POOL = [blank(), blank(), blank(), blank(), blank(), blank(), blank(), blank()];
let turn = 0;
/**
 * The match at time t in seconds (the city's clock). The same t always gives the same answer. To spare the garbage collector there are only eight
 * answers, used in turn: read what you need at once, and copy what you want to keep.
 *   clock    s since the start of this match; period: s after which it all repeats
 *   score    goals of team 0 and team 1; since: s since the last goal; scorer: which team scored it; hero: which player
 *   heat     how excited the crowd is, 0..1
 *   ball     { p, w }: w is where it is along the fourth axis, never beyond 0.75; the city's slice is env.w. holder: who has it, or -1; by: who had it last
 *   players  { p: the top of his slab, ry: the way he faces (0 = +z), lean: turn about his own z axis when he banks, pitch: about his x axis
 *            (+ forward), look: the way his eyes go, vx, vz, speed in m/s, has: he holds the ball, team }. Players 0 and 1 guard the hoops
 */
export function matchAt(t) {
  for (let k = 0; k < 8; k++) if (POOL[k].t === t) return POOL[k];
  const { P, H, heat, goals } = match(),
    m = POOL[(turn = (turn + 1) % 8)];
  m.t = t;
  m.clock = wrap(t);
  m.score[0] = m.score[1] = 0;
  let g = goals[goals.length - 1];
  m.since = m.clock + PERIOD - g.t;
  for (const e of goals)
    if (e.t <= m.clock) {
      m.score[e.team]++;
      g = e;
      m.since = m.clock - e.t;
    }
  m.scorer = g.team;
  m.hero = g.player;
  const p = m.ball.p;
  ballAt(t, S4);
  p[0] = S4[0];
  p[1] = S4[1];
  p[2] = S4[2];
  m.ball.w = S4[3];
  const u = find(t),
    a = S[0] * N * 9,
    b = S[1] * N * 9,
    c = S[2] * N * 9,
    d = S[3] * N * 9;
  m.holder = H[S[1]];
  m.by = M.by[S[1]];
  m.heat = lerp(heat[S[1]], heat[S[2]], u);
  for (let i = 0; i < N; i++) {
    const o = m.players[i],
      j = i * 9,
      f = (k) => lerp(P[b + j + k], P[c + j + k], u);
    for (let k = 0; k < 3; k++) o.p[k] = cubic(P, a + j + k, b + j + k, c + j + k, d + j + k, u);
    o.ry = atan2(f(3), f(4));
    o.look = atan2(f(5), f(6));
    o.lean = f(7);
    o.pitch = f(8);
    o.vx = (P[c + j] - P[b + j]) * HZ;
    o.vz = (P[c + j + 2] - P[b + j + 2]) * HZ;
    o.speed = hyp(o.vx, o.vz);
    o.has = m.holder === i;
  }
  return m;
}
const S4 = [0, 0, 0, 0];
