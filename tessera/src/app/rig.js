// The camera: it circles a place, stands on a pad, flies between places and teleports between pads.
//
// A pose is { p, yaw, pitch, dist, fov }. The camera sits `dist` metres from the point p, on the side given by yaw and
// pitch, and looks back at p. Standing somewhere is the same thing with dist = 0: then only the direction matters.

const { PI, sin, cos, atan2, asin, hypot, exp, log, min, max, abs, round } = Math;
export const clamp = (x, a, b) => min(b, max(a, x));
const mix = (a, b, t) => a + (b - a) * t;
export const ease = (t) => t * t * t * (t * (6 * t - 15) + 10);
const shortest = (a) => a - 2 * PI * round(a / (2 * PI));
const out = (yaw, pitch) => [sin(yaw) * cos(pitch), sin(pitch), cos(yaw) * cos(pitch)];

/** A pose from a camera position and the point it looks at. */
export function poseOf({ pos, target, fov = 38, stand = false }) {
  const d = [pos[0] - target[0], pos[1] - target[1], pos[2] - target[2]],
    L = hypot(...d) || 1;
  return { p: (stand ? pos : target).slice(), yaw: atan2(d[0], d[2]), pitch: asin(clamp(d[1] / L, -1, 1)), dist: stand ? 0 : L, fov };
}
/** Where the camera is in a pose. */
export const eyeOf = (q) => {
  const o = out(q.yaw, q.pitch);
  return [q.p[0] + o[0] * q.dist, q.p[1] + o[1] * q.dist, q.p[2] + o[2] * q.dist];
};

/** The pose at 0 <= s <= 1 on a flight from a to b: it draws back on the way, further for longer journeys, unless it goes straight. */
export function between(a, b, s, straight = false) {
  if (!straight && !a.dist !== !b.dist) return a.dist ? rise(b, a, 1 - s) : rise(a, b, s);
  const k = ease(s),
    way = hypot(b.p[0] - a.p[0], b.p[1] - a.p[1], b.p[2] - a.p[2]),
    hump = straight ? 0 : 4 * k * (1 - k);
  return {
    p: a.p.map((v, i) => mix(v, b.p[i], k)),
    yaw: a.yaw + shortest(b.yaw - a.yaw) * k,
    pitch: mix(a.pitch, b.pitch, k) + hump * min(0.38, way * 0.0009),
    dist: exp(mix(log(a.dist + 4), log(b.dist + 4), k)) - 4 + hump * way * 0.34,
    fov: mix(a.fov, b.fov, k),
  };
}
/** From the ground into the air: up first, and only then over, with the gaze turning on the way. */
function rise(a, b, s) {
  const k = ease(s),
    e = eyeOf(b),
    way = hypot(e[0] - a.p[0], e[2] - a.p[2]),
    yaw = a.yaw + shortest(b.yaw - a.yaw) * k,
    pitch = mix(a.pitch, b.pitch, k),
    dist = b.dist * k,
    o = out(yaw, pitch);
  const eye = [mix(a.p[0], e[0], k * k), mix(a.p[1], e[1], 1 - (1 - k) ** 2) + 4 * k * (1 - k) * way * 0.12, mix(a.p[2], e[2], k * k)];
  return { p: eye.map((v, i) => v - o[i] * dist), yaw, pitch, dist, fov: mix(a.fov, b.fov, k) };
}
/** Flights go over the buildings: how much higher than its own path a flight has to be, at 97 moments, known at the start so that it climbs in good time. */
export function climb(a, b, roof) {
  const N = 96,
    r = 9,
    at = (v, i) => v[clamp(i, 0, N)],
    near = (v, i, f) => {
      const q = [];
      for (let k = -r; k <= r; k++) q.push(at(v, i + k));
      return f(q);
    },
    mean = (q) => q.reduce((x, y) => x + y) / q.length;
  let L = Array.from({ length: N + 1 }, (_, i) => {
    const e = eyeOf(between(a, b, i / N));
    return max(0, roof(e[0], e[2]) - e[1]);
  });
  if (!L.some((v) => v > 0)) return null;
  L = L.map((_, i) => near(L, i, (q) => max(...q)));
  for (let n = 0; n < 2; n++) L = L.map((_, i) => near(L, i, mean));
  return L.map((v, i) => v * ease(clamp((i / N) * 4, 0, 1)) * ease(clamp((1 - i / N) * 4, 0, 1)));
}
/** The pose at 0 <= s <= 1 on a flight f = { a, b, straight, climb }. */
export function along(f, s) {
  const q = between(f.a, f.b, s, f.straight),
    L = f.climb;
  if (L) {
    const x = s * (L.length - 1),
      i = min(L.length - 2, Math.floor(x));
    q.p[1] += mix(L[i], L[i + 1], x - i);
  }
  return q;
}
/** How long that flight should take: a camera that swings round a building goes further than its goal is away. */
export function pace(f, least) {
  let L = 0,
    last = null;
  for (let i = 0; i <= 48; i++) {
    const e = eyeOf(along(f, i / 48));
    if (last) L += hypot(e[0] - last[0], e[1] - last[1], e[2] - last[2]);
    last = e;
  }
  return max(least, min(5.8, 1.2 + L / 360));
}
export const flightTime = (a, b) =>
  clamp(1.3 + hypot(b.p[0] - a.p[0], b.p[1] - a.p[1], b.p[2] - a.p[2]) / 330 + abs(log((a.dist + 4) / (b.dist + 4))) * 0.35, 1.5, 5.4);

const FREE = { dist: [14, 1700], pitch: [-0.12, 1.5], fov: [24, 72] };

export class Rig {
  constructor(camera) {
    this.camera = camera;
    this.goal = poseOf({ pos: [-330, 215, 860], target: [0, 40, 0] });
    this.now = this.copy(this.goal);
    this.flight = null;
    this.fling = [0, 0];
    this.drift = 0;
    this.held = false;
    this.flash = 0;
    this.warp = 0;
    this.still = false;
    this.ride = null;
    this.clock = 0;
    this.floor = this.roof = null;
  }
  squeeze = 1; // widens the lens in a narrow window, so that a building still fits
  copy(q) {
    return { p: q.p.slice(), yaw: q.yaw, pitch: q.pitch, dist: q.dist, fov: q.fov };
  }
  get standing() {
    return this.goal.dist === 0;
  }
  get busy() {
    return !!this.flight;
  }
  /** Get on a ride: way = { at(t), length, eye, back, through, watch() }, see ride.js. It moves by itself, and the hands only turn the head. */
  board(way, t = 0) {
    this.cancel();
    this.ride = { way, t, go: this.still ? 0 : 1, rate: 0, off: [0, 0], want: [0, 0], fov: 64, idle: 9, blink: null };
    if (!this.still) this.flash = 1;
    this.along(0);
    this.goal = this.copy(this.now);
  }
  /** Go on with the ride somewhere else, by a blink. */
  skip(t) {
    const r = this.ride;
    if (!r) return;
    r.want = [0, 0];
    r.go = this.still ? 0 : 1;
    if (this.still) {
      r.t = t;
      r.off = [0, 0];
    } else r.blink = { t: 0, to: t };
  }
  get gliding() {
    return abs(this.fling[0]) + abs(this.fling[1]) > 0.01;
  }

  /** Go there at once. */
  jump(q) {
    this.cancel();
    this.goal = this.copy(q);
    this.now = this.copy(q);
  }
  cancel() {
    if (this.ride) {
      this.ride = null;
      this.flash = this.warp = 0;
      this.goal = this.copy(this.now);
    }
    if (this.flight) {
      const f = this.flight;
      this.flight = null;
      this.flash = this.warp = 0;
      f.done(false);
    }
    this.fling = [0, 0];
  }
  /** Fly there. Resolves to true on arrival, false when something else took over. */
  fly(q, seconds = 0, straight = false) {
    this.cancel();
    if (this.still) {
      this.jump(q);
      return Promise.resolve(true);
    }
    return new Promise((done) => {
      const a = this.copy(this.now),
        b = this.copy(q),
        f = (this.flight = { a, b, t: 0, T: 0, straight, climb: straight || seconds || !this.roof ? null : climb(a, b, this.roof), done });
      f.T = seconds || pace(f, flightTime(a, b));
    });
  }
  /** Teleport through a list of poses, a blink at each and a landing on the last. */
  hop(list, { onArrive = null } = {}) {
    this.cancel();
    if (this.still) {
      this.jump(list.at(-1));
      onArrive?.(list.length - 1);
      return Promise.resolve(true);
    }
    return new Promise((done) => {
      this.flight = { hops: list.map((q) => this.copy(q)), i: -1, t: 0, onArrive, done };
    });
  }

  // ---------------------------------------------------------------- hands
  /** Drag by a fraction of the view's height. */
  drag(dx, dy) {
    if (this.ride) {
      const r = this.ride,
        k = (r.fov * PI) / 180;
      r.want[0] += dx * k;
      r.want[1] = clamp(r.want[1] + dy * k, -1.2, 1.35);
      r.idle = 0;
      return;
    }
    if (this.flight && !this.flight.hops) {
      this.cancel();
      this.goal = this.copy(this.now);
    } // a hand on the view ends a flight where it is
    if (this.busy) return;
    const g = this.goal,
      k = this.standing ? (g.fov * PI) / 180 : -2.6;
    g.yaw += dx * k;
    g.pitch -= dy * k;
    this.limit();
  }
  pan(dx, dy) {
    if (this.busy || this.standing || this.ride) return;
    const g = this.goal,
      k = g.dist * 2 * Math.tan((g.fov * PI) / 360),
      r = [cos(g.yaw), -sin(g.yaw)],
      f = [sin(g.yaw), cos(g.yaw)],
      up = cos(g.pitch);
    g.p[0] -= (r[0] * dx + f[0] * dy * (1 - up * 0.3)) * k;
    g.p[2] -= (r[1] * dx + f[1] * dy * (1 - up * 0.3)) * k;
    this.limit();
  }
  /** factor < 1 comes closer. When standing it narrows the view instead. */
  zoom(factor) {
    if (this.ride) this.ride.fov = clamp(this.ride.fov * factor ** 0.6, 26, 82);
    if (this.busy || this.ride) return;
    const g = this.goal;
    if (this.standing) g.fov = clamp(g.fov * factor ** 0.6, 22, 78);
    else g.dist *= factor;
    this.limit();
  }
  limit() {
    const g = this.goal,
      r = hypot(g.p[0], g.p[2]);
    if (r > 1300) {
      g.p[0] *= 1300 / r;
      g.p[2] *= 1300 / r;
    }
    if (this.standing) {
      g.pitch = clamp(g.pitch, -1.45, 1.52);
      return;
    }
    g.dist = clamp(g.dist, FREE.dist[0], FREE.dist[1]);
    g.pitch = clamp(g.pitch, FREE.pitch[0], FREE.pitch[1]);
    g.p[1] = clamp(g.p[1], -60, 420);
    // stay above the paving
    const e = eyeOf(g),
      low = this.floor ? this.floor(e) : 2.2;
    if (e[1] < low) g.pitch = asin(clamp((low - g.p[1]) / g.dist, -1, 1));
  }

  // ---------------------------------------------------------------- frame
  /** One step of the ride: the stone goes on, and the head follows the visitor's hand, or in time the guide's. */
  along(dt) {
    const r = this.ride,
      { way } = r;
    this.clock += dt;
    r.rate = mix(r.rate, r.go, 1 - exp(-dt * 1.6));
    r.t = min(way.length, r.t + dt * r.rate);
    if (r.blink) {
      const b = r.blink;
      b.t += dt;
      if (b.to !== null) {
        const s = clamp(b.t / 0.3, 0, 1);
        this.flash = s ** 3;
        this.warp = s * s * 0.85;
        if (s === 1) {
          r.t = b.to;
          r.off = [0, 0];
          r.blink = { t: 0, to: null };
        }
      } else {
        const s = clamp(b.t / 0.8, 0, 1);
        this.flash = (1 - s) ** 2;
        this.warp = -(1 - ease(s)) * 0.5;
        if (s === 1) r.blink = null;
      }
    } else {
      // through the portal of the Arch: the light grows before it and fades behind it
      const s = r.t - way.through;
      this.flash = this.still ? 0 : max(this.flash - dt * 1.4, s < 0 ? clamp(1 + s / 0.35, 0, 1) ** 2 : clamp(1 - s / 0.9, 0, 1) ** 2);
      this.warp = this.still ? 0 : s < 0 ? clamp(1 + s / 1.2, 0, 1) ** 2 * 0.7 : clamp(1 - s / 1.1, 0, 1) ** 2 * -0.5;
    }
    if (!this.held) r.idle += dt * r.rate;
    const [x, y] = this.fling,
      e = exp(-dt * 3.2);
    if (!this.held && abs(x) + abs(y) > 1e-4) {
      this.drag(x * dt, y * dt);
      this.fling = [x * e, y * e];
    }
    // whoever has let go for a while looks ahead again; not while the stone waits, and not at its journey's end
    if (r.idle > 5 && r.t < way.length - 3) {
      const b = exp(-dt * 0.7);
      r.want = [shortest(r.want[0]) * b, r.want[1] * b];
    }
    const k = this.still ? 1 : 1 - exp(-dt * 13);
    r.off = [mix(r.off[0], r.want[0], k), mix(r.off[1], r.want[1], k)];
    const q = (r.at = way.at(r.t)),
      calm = this.still ? 0 : 1,
      seen = !this.still && way.watch?.(),
      bob = calm * (0.045 * sin(this.clock * 1.35) + 0.02 * sin(this.clock * 2.9 + 1)),
      roll = q.bank * r.rate + calm * 0.007 * sin(this.clock * 0.9),
      up = way.eye,
      sy = sin(q.yaw),
      cy = cos(q.yaw);
    // where the ride ends the eyes follow the play, softly, and stay with the last place they saw it
    if (seen) r.seen = r.seen ? r.seen.map((v, i) => mix(v, seen[i], 1 - exp(-dt * 1.8))) : seen.slice();
    const near = r.seen ? ease(clamp((r.t - way.length + 8) / 7, 0, 1)) * 0.7 : 0;
    if (near) {
      const d = [r.seen[0] - q.p[0], r.seen[1] - q.p[1] - up, r.seen[2] - q.p[2]];
      q.gaze += shortest(atan2(d[0], d[2]) - q.gaze) * near;
      q.tilt = mix(q.tilt, atan2(d[1], hypot(d[0], d[2])) + 0.1, near); // a little above the ball: the stands and the scoreboards are up there
    }
    q.p[1] += bob;
    q.bank = roll;
    r.speed = q.v * r.rate;
    // the eye stands on the stone and leans with it
    this.now = {
      p: [q.p[0] - sy * way.back + cy * sin(roll) * up, q.p[1] + cos(roll) * up, q.p[2] - cy * way.back - sy * sin(roll) * up],
      yaw: q.gaze + r.off[0] + PI,
      pitch: clamp(-q.tilt - r.off[1], -1.5, 1.5),
      dist: 0,
      fov: mix(this.now.fov, r.fov + clamp((r.speed - 14) * 0.5, 0, 9), calm ? 1 - exp(-dt * 3) : 1),
    };
    this.lean = [sy, cy, -roll * 0.62];
  }
  update(dt) {
    const f = this.flight;
    if (this.ride) this.along(dt);
    else if (f && f.hops) this.teleport(f, dt);
    else if (f) {
      f.t = min(f.T, f.t + dt);
      this.now = along(f, f.t / f.T);
      this.goal = this.copy(f.b);
      if (f.t >= f.T) {
        this.flight = null;
        this.now = this.copy(f.b);
        f.done(true);
      }
    } else {
      if (!this.held) {
        const e = exp(-dt * 3.2),
          [x, y] = this.fling;
        if (abs(x) + abs(y) > 1e-4) {
          this.drag(x * dt, y * dt);
          this.fling = [x * e, y * e];
        }
        if (this.drift && !this.still) this.goal.yaw += this.drift * dt * (this.standing ? -0.5 : 1);
      }
      const k = this.still ? 1 : 1 - exp(-dt * 13),
        n = this.now,
        g = this.goal;
      for (let i = 0; i < 3; i++) n.p[i] = mix(n.p[i], g.p[i], k);
      n.yaw = mix(n.yaw, g.yaw, k);
      n.pitch = mix(n.pitch, g.pitch, k);
      n.fov = mix(n.fov, g.fov, k);
      n.dist = g.dist === 0 && n.dist < 0.01 ? 0 : mix(n.dist, g.dist, k);
    }
    const n = this.now,
      c = this.camera,
      e = eyeOf(n),
      o = out(n.yaw, n.pitch);
    c.position.set(...e);
    c.lookAt(e[0] - o[0], e[1] - o[1], e[2] - o[2]);
    if (this.ride) {
      const [x, z, a] = this.lean,
        q = (this._q ||= c.quaternion.clone());
      q.set(x * sin(a / 2), 0, z * sin(a / 2), cos(a / 2));
      c.quaternion.premultiply(q);
    }
    c.fov = this.squeeze === 1 ? n.fov : (360 / PI) * Math.atan(Math.tan((n.fov * PI) / 360) * this.squeeze);
    c.near = n.dist > 60 ? 1.5 : clamp(e[1] / 400, 0.25, 2);
    c.updateProjectionMatrix(); // high up the depth buffer runs out of steps, and the light under the paving would show through
    return n;
  }
  // A blink: the view is pulled toward its centre, fills with light, and is somewhere else.
  teleport(f, dt) {
    const last = f.hops.length - 1,
      IN = f.i < 0 ? 0.3 : 0.13,
      OUT = f.i === last ? 0.75 : 0.1;
    f.t += dt;
    if (f.i < last) {
      // leaving
      const s = clamp(f.t / IN, 0, 1);
      this.warp = s * s * 0.85;
      this.flash = s ** 3;
      if (f.t >= IN) {
        f.i++;
        f.t = 0;
        const q = f.hops[f.i];
        this.now = this.copy(q);
        this.goal = this.copy(q);
        f.onArrive?.(f.i);
      }
    } else {
      const s = clamp(f.t / OUT, 0, 1);
      this.warp = -(1 - ease(s)) * 0.5;
      this.flash = (1 - s) ** 2;
      this.now = this.copy(this.goal);
      if (f.t >= OUT) {
        this.flight = null;
        this.flash = this.warp = 0;
        f.done(true);
      }
    }
  }
}

/** Mouse, touch, wheel and keys. `free()` says whether the view has the window to itself; otherwise the page keeps scrolling. */
export function bindHands(el, rig, { free, wake, tap }) {
  const down = new Map();
  let ours = false,
    from = null,
    moved = 0,
    t0 = 0,
    pinch = null,
    lastMove = 0;
  const h = () => el.clientHeight || 1,
    each = () => [...down.values()];
  el.addEventListener('pointerdown', (e) => {
    if (e.button > 2) return;
    down.set(e.pointerId, { x: e.clientX, y: e.clientY, pan: e.button > 0 || e.shiftKey });
    el.setPointerCapture?.(e.pointerId);
    rig.fling = [0, 0];
    if (down.size === 1) {
      moved = 0;
      t0 = e.timeStamp;
      from = { x: e.clientX, y: e.clientY };
      ours = false;
      if (free() || e.pointerType !== 'touch') take();
    } else {
      pinch = gap();
      take();
    }
    wake(ours);
  });
  // in the page a finger may be about to scroll: the city waits until it has gone sideways
  const take = () => {
    ours = true;
    rig.held = true;
    el.classList.add('held');
  };
  const gap = () => {
    const [a, b] = each();
    return b ? { d: hypot(a.x - b.x, a.y - b.y), x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 } : null;
  };
  el.addEventListener('pointermove', (e) => {
    const p = down.get(e.pointerId);
    if (!p) return;
    const dx = e.clientX - p.x,
      dy = e.clientY - p.y;
    p.x = e.clientX;
    p.y = e.clientY;
    if (ours) wake();
    if (down.size > 1) {
      const g = gap();
      if (pinch && g.d > 8) {
        rig.zoom(clamp(pinch.d / g.d, 0.8, 1.25));
        rig.pan((g.x - pinch.x) / h(), (g.y - pinch.y) / h());
      }
      pinch = g;
      moved = 99;
      return;
    }
    moved += abs(dx) + abs(dy);
    if (moved < 4) return;
    if (!ours) {
      const X = abs(e.clientX - from.x);
      if (X < 8 || X < abs(e.clientY - from.y)) return;
      take();
      wake();
    }
    if (p.pan) rig.pan(dx / h(), dy / h());
    else {
      rig.drag(dx / h(), dy / h());
      const dt = max(8, e.timeStamp - lastMove) / 1000,
        w = 0.35;
      rig.fling = [mix(rig.fling[0], dx / h() / dt, w), mix(rig.fling[1], dy / h() / dt, w)].map((v) => clamp(v, -2.2, 2.2));
    }
    lastMove = e.timeStamp;
  });
  const up = (e) => {
    if (!down.delete(e.pointerId)) return;
    pinch = null;
    if (down.size) return;
    rig.held = false;
    el.classList.remove('held');
    if (rig.still || e.type === 'pointercancel' || e.timeStamp - lastMove > 60) rig.fling = [0, 0];
    if (e.type === 'pointerup' && moved < 6 && e.timeStamp - t0 < 400 && e.button === 0) tap?.(e);
    wake(ours);
  };
  el.addEventListener('pointerup', up);
  el.addEventListener('pointercancel', up);
  el.addEventListener('contextmenu', (e) => e.preventDefault());
  (el.parentElement || el).addEventListener(
    'wheel',
    (e) => {
      // the names lie over the view, and the wheel works on them too
      if (!free() && !e.ctrlKey) return;
      e.preventDefault();
      const px = e.deltaY * (e.deltaMode === 1 ? 30 : e.deltaMode === 2 ? 300 : 1);
      rig.zoom(exp(clamp(px, -160, 160) * (e.ctrlKey ? 0.008 : 0.0016)));
      wake();
    },
    { passive: false },
  );
  const keys = (e) => {
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    const held = e.repeat,
      k = held ? 0.012 : 0.07,
      near = held ? 0.975 : 0.86,
      s = rig.standing ? -1 : 1,
      act = {
        ArrowLeft: () => rig.drag(k * s, 0),
        ArrowRight: () => rig.drag(-k * s, 0),
        ArrowUp: () => rig.drag(0, k * s),
        ArrowDown: () => rig.drag(0, -k * s),
        '+': () => rig.zoom(near),
        '=': () => rig.zoom(near),
        '-': () => rig.zoom(1 / near),
      }[e.key];
    if (!act) return;
    e.preventDefault();
    act();
    wake();
  };
  el.addEventListener('keydown', keys);
  // with the window to itself the view answers the keys wherever the focus is, except on a slider
  addEventListener('keydown', (e) => {
    if (free() && e.target !== el && e.target.tagName !== 'INPUT') keys(e);
  });
}
