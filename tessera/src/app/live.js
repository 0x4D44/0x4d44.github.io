// The live city: builds it, lights it, draws it, and keeps it smooth on whatever machine it finds itself on.
import * as THREE from '../../vendor/three.min.js';
import { Stage } from '../engine/stage.js';
import { loadLightVolume } from '../engine/volume.js';
import { buildCity } from '../city/index.js';
import { Rig, clamp, ease, eyeOf } from './rig.js';
import { RIDE, CHAPTERS, STANDS } from './ride.js';
import { SLAB } from '../city/slab.js';
import { ballAt, matchAt, radiusAt } from '../city/match.js';
import { toWorld } from '../city/layout.js';
import { PLACES, PADS, setPads, placeOf, placePose, padPose, floorAt, roofAt, route } from './places.js';

const after = (ms) => new Promise((r) => setTimeout(r, ms)),
  breath = () => after(0);
// How often this browser lets a page draw, in ms, measured while there is nothing to draw: 17 or less as a rule, but 33 when it
// saves power, and in Safari in a frame from another site that nobody has touched yet. A hidden page gets no frames at all, hence the limit.
const pulse = () =>
  Promise.race([
    after(900),
    new Promise((ok) => {
      const T = [];
      requestAnimationFrame(function f(t) {
        if (T.push(t) < 12) requestAnimationFrame(f);
        else
          ok(
            T.slice(1)
              .map((v, i) => v - T[i])
              .sort((a, b) => a - b)[5],
          );
      });
    }),
  ]);
// what a machine is asked to draw, richest first: [tier, share of its full resolution]
const LADDER = [
  ['high', 1],
  ['mid', 1],
  ['mid', 0.8],
  ['low', 0.9],
  ['low', 0.7],
  ['low', 0.55],
];

export class City {
  constructor(canvas, { still = false, small = false } = {}) {
    this.canvas = canvas;
    this.still = still;
    this.small = small;
    this.camera = new THREE.PerspectiveCamera(38, 1, 1.5, 14000);
    this.rig = new Rig(this.camera);
    this.rig.still = still;
    this.time = 12;
    this.w = 0;
    this.hour = 17.1;
    this.tweens = {};
    this.pad = null;
    this.place = 'city';
    this.heard = {};
    this.visible = true;
    this.awake = 0;
    this.ready = false;
    this.times = [];
    this.rung = small ? 3 : 1;
    this.best = small ? 3 : 0;
    this.slow = false;
    this.drawn = 0;
    this.tick = 16.7;
    this.tried = null;
    this.good = 0;
    this.wait = 10;
    this.met = false;
    this.low = this.raised = 0;
    this.meet = still ? 0 : 1;
    this.rig.floor = floorAt;
    this.rig.roof = (x, z) => roofAt(x, z, this.w);
  }
  on(name, fn) {
    (this.heard[name] ||= []).push(fn);
    return this;
  }
  tell(name, v) {
    for (const f of this.heard[name] || []) f(v);
  }

  async load(progress = () => {}) {
    this.tick = (await pulse()) || 16.7;
    await this.raise(progress); // nothing may be waited for between its last look at the graphics card and the listeners below
    this.rig.jump(placePose(placeOf('city')));
    this.ready = true;
    progress('', 1);
    this.canvas.addEventListener('webglcontextlost', (e) => {
      e.preventDefault();
      this.stop();
      this.ready = false;
      this.tell('lost');
    });
    // the models live on the graphics card and nowhere else, so after a loss the city is raised anew
    this.canvas.addEventListener('webglcontextrestored', async () => {
      const was = this.stage;
      try {
        was.renderer.dispose();
        await this.raise();
        this.ready = true;
        this.wake();
        this.tell('back');
      } catch (e) {
        console.error(e);
      }
    });
    document.addEventListener('visibilitychange', () => (document.hidden ? this.stop() : this.wake()));
    return this;
  }
  /** Build the city, light it, and hand it to the graphics card. */
  async raise(progress = () => {}) {
    const stage = (this.stage = new Stage(this.canvas, { tier: LADDER[this.rung][0] }));
    stage.resize(LADDER[this.rung][1]);
    const light = loadLightVolume('./data/light').catch(() => null);
    const { kit } = await buildCity({
      detail: this.small ? 0 : 1,
      tolerant: true,
      onProgress: async (name, i, n) => {
        progress(plan0(name), i / (n + 2));
        await breath();
      },
    });
    progress('', 0.9);
    await breath();
    stage.add(kit);
    const v = await Promise.race([light, after(6000)]),
      lost = () => {
        if (stage !== this.stage || stage.renderer.getContext().isContextLost())
          throw new Error('the graphics driver stopped while the city was loading');
      };
    if (v) stage.setLightVolume(v);
    else
      light.then((late) => {
        if (late && stage === this.stage) {
          stage.setLightVolume(late);
          this.wake();
        }
      }); // a slow line: the city need not wait for its baked light
    try {
      const m = await import('../city/pads.js');
      if (m.PADS) setPads(m.PADS);
    } catch {
      /* the plan's own pads will do */
    }
    lost();
    stage.setHour(this.hour);
    stage.setW(this.w);
    await Promise.race([stage.compile(this.camera), after(12000)]);
    lost(); // compiled now, and not all at once in the first frame
  }

  // ---------------------------------------------------------------- going places
  go(id, { instant = false, foot = false } = {}) {
    const p = placeOf(id);
    if (!p) return;
    this.wake();
    this.place = id;
    this.foot = foot && !!p.foot;
    this.rig.drift = 0;
    if (id === 'lift') {
      this.pad = null;
      this.tell('place', this.where());
      return this.lift(instant);
    }
    this.pad = null;
    this.tell('place', this.where());
    const q = placePose(p, foot);
    if (instant) {
      this.rig.jump(q);
      return this.settle();
    }
    return (this.foot ? this.rig.hop([q]) : this.rig.fly(q)).then((ok) => {
      if (ok) this.settle();
      return ok;
    });
  }
  settle() {
    this.rig.drift = this.still || this.foot ? 0 : 0.008;
    this.wake();
  }
  /** Stand on a pad, by way of the pads between. */
  stand(id, { look = null, instant = false } = {}) {
    this.wake();
    const way = this.pad === null || instant ? [id] : route(this.pad, id);
    if (!way.length) return;
    this.rig.drift = 0;
    this.place = null;
    const stops = way.map((n, i) =>
      i < way.length - 1
        ? padPose(
            n,
            (() => {
              const a = PADS[n],
                b = PADS[way[i + 1]];
              return [b.x, a.y + 6, b.z];
            })(),
          )
        : padPose(n, look),
    );
    const arrive = (i) => {
      this.pad = way[i];
      this.tell('place', this.where());
      this.wake();
    };
    if (instant) {
      this.rig.jump(stops.at(-1));
      arrive(way.length - 1);
      return;
    }
    return this.rig.hop(stops, { onArrive: arrive });
  }
  /** Up the cable, on the diagonal and slowly outward: so the way is clear between the cars (8.4 m out) and the guide rings (from 11 m). */
  async lift(instant) {
    const foot = { p: [6.7, 8, 6.7], yaw: Math.PI / 4, pitch: -0.62, dist: 0, fov: 62 },
      top = { p: [29, 1240, 29], yaw: 0, pitch: 1.5, dist: 0, fov: 52 };
    if (instant || this.still) {
      this.rig.jump(top);
      return true;
    }
    if (!(await this.rig.hop([foot]))) return false;
    if (this.place !== 'lift') return false;
    // arrive looking up, where the cable meets the ring round the planet, and only then turn to the city below
    if (!(await this.rig.fly({ ...top, yaw: Math.PI / 4, pitch: -1.4, fov: 62 }, 11, true))) return false;
    const { yaw, pitch, fov } = this.rig.now;
    await after(3200);
    const n = this.rig.now;
    if (this.place !== 'lift' || this.rig.busy || this.rig.held || n.yaw !== yaw || n.pitch !== pitch || n.fov !== fov) return false; // whoever has looked round meanwhile keeps that view
    this.wake();
    return this.rig.fly(top, 4);
  }
  /** The hover tour (ride.js). part: where to get on. */
  async board(part = 0) {
    this.wake();
    this.rig.drift = 0;
    this.place = 'ride';
    this.pad = null;
    this.foot = false;
    this.meet = 0;
    const t = this.still ? STANDS[part] : CHAPTERS[part].t;
    if (this.rig.ride) this.rig.skip(t);
    else this.rig.board({ ...RIDE, watch: () => this.ball() }, t);
    this.tell('place', this.where());
  }
  /** Where the ball of the match is, in the city's frame, or null while it is out of our slice. */
  ball() {
    const b = ballAt(this.time, (this._b ||= [0, 0, 0, 0]));
    return radiusAt(b[3], this.w) > 0 ? toWorld('e', b) : null;
  }
  /** Goals of violet and of amber, in the match that is on. */
  get score() {
    return matchAt(this.time).score;
  }
  /** The slice goes with the ball of the match when it leaves, and comes home with it. */
  follow(yes) {
    this.chase = yes;
    if (!yes && Math.abs(this.w) > 0.001 && !this.tweens.w) this.setW(0, 1.2);
    this.wake();
  }
  /** Which part of the ride one is in: 0, 1, .. or -1. A skip counts at once. */
  get part() {
    const r = this.rig.ride;
    if (!r) return -1;
    const t = (r.blink?.to ?? r.t) + 0.05;
    return CHAPTERS.findLastIndex((c) => c.t <= t);
  }
  /** How long to wait at the ring gate, in s, until a ship has jumped and its streak has faded: one goes every 20 s, 26 s into its round. */
  nextJump() {
    return ((((26 - this.time) % 20) + 20) % 20) + 4;
  }
  where() {
    return { place: this.place, pad: this.pad, foot: this.foot, ...(this.place === 'ride' && { part: Math.max(0, this.part) }) };
  }

  // ---------------------------------------------------------------- the two sliders
  setW(w, seconds = 0) {
    this.move('w', w, seconds);
  }
  setHour(h, seconds = 0) {
    this.move('hour', h, seconds);
  }
  /** The stones part and close again, once, so that a visitor sees what the city is made of. */
  breathe() {
    this.wake();
    this.tweens.w = { shape: (s) => 0.85 * Math.sin(Math.PI * ease(s)) ** 2, t: 0, T: 5.6 };
  }
  move(key, to, seconds) {
    this.wake();
    if (!seconds || this.still) {
      delete this.tweens[key];
      this[key] = to;
      this.apply(key);
      this.easy = 8;
      return;
    }
    this.tweens[key] = { from: this[key], to, t: 0, T: seconds };
  }
  apply(key) {
    if (!this.stage) return;
    if (key === 'w') this.stage.setW(this.w);
    else this.stage.setHour(this.hour);
    this.tell(key, this[key]);
  }

  // ---------------------------------------------------------------- the loop
  wake() {
    this.awake = performance.now();
    if (this.ready && this.visible && !this.raf) this.run();
  }
  show(yes) {
    this.visible = yes;
    if (yes) this.wake();
    else this.stop();
  }
  run() {
    if (this.ready && this.visible && !document.hidden) {
      if (!this.raf) {
        this.last = 0;
        this.raf = requestAnimationFrame((t) => this.frame(t));
      }
    } else this.stop();
  }
  stop() {
    cancelAnimationFrame(this.raf);
    this.raf = 0;
    this.times.length = 0;
  }
  frame(t) {
    if (this.dense !== devicePixelRatio) {
      if (this.dense) this.resize();
      this.dense = devicePixelRatio;
    } // the window went to a screen with other pixels: no event tells the canvas
    if (this.rig.ride && !this.still && !this.slow) this.awake = performance.now(); // whoever rides is looking
    const idle = performance.now() - this.awake,
      moving =
        (this.rig.ride && !this.still) ||
        this.rig.busy ||
        this.rig.held ||
        this.rig.gliding ||
        this.meet > 0 ||
        this.low !== this.raised ||
        Object.keys(this.tweens).length;
    // nothing moves for people who asked for that, nor on machines that cannot keep up: then a frame is drawn when something changed
    // (a dozen frames more, so that the edges can settle)
    this.rest = moving || idle < 60 ? 0 : (this.rest || 0) + 1;
    if ((this.still || this.slow) && idle > 500 && this.rest > (this.slow ? 6 : 14)) {
      this.raf = 0;
      return;
    }
    this.raf = requestAnimationFrame((q) => this.frame(q));
    if (idle > 25000 && !moving && t - this.last < 30) return; // half speed once left alone
    const dt = this.last ? clamp((t - this.last) / 1000, 0, this.slow ? 0.5 : 0.1) : 1 / 60, // a slow machine takes fewer steps, and longer ones
      real = this.last ? t - this.last : 16;
    this.last = t;
    if (!this.still) this.time += dt;
    for (const k in this.tweens) {
      const q = this.tweens[k];
      q.t = Math.min(q.T, q.t + dt);
      this[k] = q.shape ? q.shape(q.t / q.T) : q.from + (q.to - q.from) * ease(q.t / q.T);
      if (q.t >= q.T) {
        delete this.tweens[k];
        this.easy = 8;
      }
      this.apply(k);
    }
    if (this.chase && !this.still) {
      const b = ballAt(this.time + 0.12, (this._b ||= [0, 0, 0, 0]))[3],
        want = Math.abs(b) < 0.06 ? 0 : clamp(b, -1, 1),
        w = this.w + (want - this.w) * (1 - Math.exp(-dt * 5));
      if (Math.abs(w - this.w) > 0.0006) {
        delete this.tweens.w;
        this.w = Math.abs(w) < 0.004 && !want ? 0 : w;
        this.apply('w');
        this.easy = 8;
      }
    }
    this.stage.easy = (this.easy = Math.max(0, (this.easy || 0) - 1)) > 0 || Object.keys(this.tweens).length > 0;
    if (this.hand && !this.rig.held && !this.met) {
      this.met = true;
      this.tick = 16.7;
      this.tried = null;
      this.times.length = 0;
    }
    this.hand = this.rig.held; // Safari gives a framed page its full speed after the first touch
    this.draw(dt);
    this.pace(real, idle);
  }
  draw(dt = null) {
    const s = this.stage,
      r = this.rig,
      c = this.camera,
      W = this.canvas.clientWidth,
      H = this.canvas.clientHeight;
    c.aspect = s.aspect;
    this.low =
      Math.abs(this.raised - this.low) < 0.5 ? this.raised : this.low + (this.raised - this.low) * (dt && !this.still ? 1 - Math.exp(-dt * 7) : 1);
    if (this.low) c.setViewOffset(W, H, 0, this.low, W, H);
    else if (c.view?.enabled) c.clearViewOffset();
    // the first frame has the poster's framing (16:9, cut to fill the window), and then the lens opens to its own
    this.meet = Math.max(0, this.meet - (dt || 0) / 3.6);
    const lens = Math.max(1, 1.35 / s.aspect) ** 0.75;
    r.squeeze = lens + (Math.min(1, 16 / 9 / s.aspect) - lens) * ease(this.meet);
    const n = r.update(dt ?? 0),
      e = eyeOf(n);
    SLAB.ride = r.ride;
    this.stage.carried = r.ride && SLAB.at.length ? SLAB.at : null;
    s.eyeMax = Math.hypot(e[0], e[2]) < 46 && e[1] > 2 && e[1] < 80 ? 0.72 : r.ride && !r.ride.at.in ? 1.35 : 3; // round the well it is light enough, and so it is outside
    const was = this.from;
    if (!was || Math.hypot(e[0] - was[0], e[1] - was[1], e[2] - was[2]) > Math.max(30, n.dist * 0.3)) s.post.cut();
    this.from = e;
    const near = n.dist < 40,
      f = this._f || (this._f = new THREE.Vector3());
    if (near) {
      const d = c.getWorldDirection(f).clone();
      f.set(e[0] + d.x * 62, Math.max(e[1] + d.y * 40, 0), e[2] + d.z * 62);
    } else f.set(...n.p);
    s.flash = r.flash;
    s.warp = r.warp;
    s.render(c, { time: this.time, focus: f, reach: near ? 105 : clamp(n.dist * 0.62, 60, 340), dt });
    this.drawn++;
    this.tell('frame', n);
  }
  /** Panels cover the foot of the picture on a phone: its middle moves up by this many px, into the open part. */
  shift(px) {
    px = Math.round(px);
    if (px === this.raised) return;
    this.raised = px;
    this.wake();
  }
  // a new size empties the canvas, and this is called just before the browser paints: so the picture is drawn at once
  resize() {
    if (!this.stage) return;
    const c = this.canvas,
      was = c.width + 'x' + c.height;
    this.stage.resize(LADDER[this.rung][1]);
    this.times.length = 0;
    this.tried = null;
    this.wake();
    if (this.ready && was !== c.width + 'x' + c.height) {
      this.best = this.small ? 3 : 0;
      this.draw(0);
    }
  }
  // Climb down the ladder when frames take too long, and up when there is room. `tick` is the pace of the screen itself: 30 Hz in a power saver, in a
  // frame nobody has touched yet, over an old cable. If two steps down gain nothing it was the screen and not the drawing: go back up and accept it.
  pace(ms, idle) {
    if (idle > 25000) return;
    this.stall = ms > 1500 ? (this.stall || 0) + 1 : 0;
    if (this.stall && this.stall < 3) return; // one long pause is the browser's business, three in a row are ours
    if (this.stage.easy && ms < 70) return; // while the stones slide the shadows are drawn on every frame: no measure of the rest
    this.times.push(ms);
    const T = this.times,
      n = T.length,
      last = LADDER.length - 1;
    if (!this.slow && (this.stall || (n === 8 && T.slice(2).reduce((a, b) => a + b) / 6 > 260))) {
      // asked once for each new measure: a hiccup later on is no slow machine
      this.slow = true;
      this.rest = -6; // a dozen frames more, to see whether it was one
      this.meet = 0;
      if (this.tweens.w?.shape) {
        delete this.tweens.w;
        this.w = 0;
        this.apply('w');
      }
      this.step(last);
      return;
    }
    if (this.slow && n > 5 && T.slice(-4).reduce((a, b) => a + b) < 160) this.slow = false; // four quick ones in a row: it was
    if (n < 45 && !(n === 15 && T.reduce((a, b) => a + b) > 1200)) return; // what is clearly too slow is seen at once
    const mean =
        T.slice()
          .sort((a, b) => a - b)
          .slice(4, -4)
          .reduce((a, b) => a + b) /
        (n - 8),
      q = this.tried;
    if (mean < 60) this.slow = false; // it was a moment's trouble, not the machine
    if (q && mean < q.mean * 0.85) this.tried = null;
    else if (q && (this.rung >= q.rung + 2 || this.rung === last)) {
      this.tried = null;
      this.tick = mean;
      this.best = q.best;
      this.step(q.rung);
      return;
    }
    const tick = (this.tick = Math.max(16.7, Math.min(this.tick, mean))),
      room = mean < tick * 1.1 && tick < 21;
    if (mean > tick * 1.6 && this.rung < last) {
      this.tried ||= { mean, rung: this.rung, best: this.best };
      this.best = this.rung + 1;
      this.step(this.rung + 1);
    } else if (room && this.rung > this.best && n > 150) this.step(this.rung - 1);
    else if (n > 200) {
      T.length = 0;
      if (room && this.rung > (this.small ? 3 : 0) && ++this.good >= this.wait) {
        this.good = 0;
        this.wait *= 3;
        this.best = this.rung - 1;
      }
    } // rarely, one more try
  }
  step(to) {
    this.rung = to;
    const [tier, k] = LADDER[to];
    if (this.stage.tierName !== tier) this.stage.setTier(tier);
    this.stage.resize(k);
    this.times.length = 0;
    if (this.ready) this.draw(0);
  }

  /** Screen position (px in the canvas) of a world point, or null when it is behind the viewer. */
  project(p) {
    const v = (this._p || (this._p = new THREE.Vector3())).set(...p).project(this.camera);
    return v.z > 1 ? null : { x: (v.x * 0.5 + 0.5) * this.canvas.clientWidth, y: (0.5 - v.y * 0.5) * this.canvas.clientHeight, z: v.z };
  }
  /** Look closer at whatever is under the pointer. */
  approach(clientX, clientY) {
    const b = this.canvas.getBoundingClientRect(),
      hit = this.stage.pick(this.camera, (clientX - b.left) / b.width, (clientY - b.top) / b.height);
    if (!hit || hit.y < -120) return;
    const n = this.rig.now,
      e = eyeOf(n),
      d = Math.hypot(e[0] - hit.x, e[1] - hit.y, e[2] - hit.z),
      q = { p: [hit.x, hit.y, hit.z], yaw: n.yaw, pitch: Math.max(0.08, n.pitch), dist: Math.max(26, (d || 60) * 0.5), fov: Math.min(n.fov, 46) };
    this.wake();
    this.pad = null;
    this.place = null;
    this.rig.drift = 0;
    this.tell('place', this.where());
    this.rig.fly(q, 1.4);
  }
}
const NAMES = Object.fromEntries(PLACES.map((p) => [p.id, p.name.replace(/^The /, 'the ')]));
const plan0 = (n) =>
  NAMES[n] ||
  {
    terraces: 'the terraces',
    bridges: 'the bridges',
    pads: 'the pads',
    insulae: 'the towers',
    streets: 'the streets',
    life: 'the people and ships',
    indoors: 'the people indoors',
    arena: 'the match',
    crowd: 'the spectators',
    ride: 'the hover slab',
  }[n] ||
  n;
