// The sound of the city. Nothing is recorded: every tone, drop and voice is made here, once somebody has asked for it.
// The chord is the slice. With the city closed its nine voices lie on octaves and fifths, as close as they can be. As the joints open the voices
// part, and at the far end they stand in the city's own ratio, 1 : 2.414 : 5.828 : 14.07. The chord is not always the same one: eight of them, dark
// and a semitone or so apart, take turns under a slow tune. The rest is where you are: water at the baths, a murmur in the amphitheatre, the ring
// gate, the cable. The first half of this file is plain arithmetic, so that it can be tested without a loudspeaker.
import { placeOf, placeTop } from './places.js';
import { rng } from '../kit/solids.js';

const { abs, cos, exp, hypot, max, min, PI, sin, SQRT2 } = Math,
  TAU = 2 * PI,
  clamp = (x, a, b) => min(b, max(a, x)),
  lerp = (a, b, t) => a + (b - a) * t,
  S = 1 + SQRT2,
  LOUD = 0.54;

// ---------------------------------------------------------------- what is to be heard
export const ROOT = 73.42; // D2
// notes are counted in semitones from the root and tuned in whole-number ratios
const TUNING = [1, 16 / 15, 9 / 8, 6 / 5, 5 / 4, 4 / 3, 7 / 5, 3 / 2, 8 / 5, 5 / 3, 9 / 5, 15 / 8],
  mod = (a, n) => ((a % n) + n) % n;
export const pitch = (n) => TUNING[mod(n, 12)] * 2 ** Math.floor(n / 12);
// The eight chords: the root, then the nine voices. Between one and the next only the lowest voice ever leaps.
export const CHORDS = [
  [0, [0, 7, 12, 15, 19, 24, 27, 31, 36]], // D minor
  [-4, [-4, 8, 11, 15, 20, 23, 27, 32, 35]], // B flat minor: next to it on the keyboard, and as far away as a chord can be
  [0, [0, 7, 12, 15, 19, 24, 27, 31, 36]],
  [1, [1, 8, 13, 17, 20, 25, 29, 32, 37]], // E flat major, a semitone too high
  [-7, [-7, 8, 12, 17, 20, 24, 29, 32, 36]], // G minor
  [-4, [-4, 8, 11, 15, 20, 23, 27, 32, 35]],
  [-5, [-5, 7, 11, 14, 19, 23, 26, 31, 35]], // A major, which wants to go home
  [0, [0, 7, 12, 15, 19, 25, 27, 31, 36]], // home, with one note wrong
];
export const BEAT = 1.5,
  BAR = 6 * BEAT; // seconds: a chord lasts nine
// The tune, a bar to a chord: [semitones above the D over the root, beats]
export const TUNE = [
  [
    [0, 3],
    [1, 1],
    [0, 2],
  ],
  [
    [-1, 3],
    [-4, 3],
  ],
  [
    [-5, 2],
    [0, 2],
    [3, 2],
  ],
  [
    [5, 3],
    [3, 1],
    [1, 2],
  ],
  [
    [0, 2],
    [5, 2],
    [8, 2],
  ],
  [
    [8, 2],
    [3, 2],
    [-1, 2],
  ],
  [
    [-1, 3],
    [2, 1],
    [-1, 2],
  ],
  [
    [1, 2],
    [0, 4],
  ],
];
// how loud each voice is: closed, here, open; and where it stands when the city is wide open, as a multiple of the root
const LEVELS = [
    [0.42, 0.3, 0.22],
    [0.4, 0.3, 0.22],
    [0.5, 0.42, 0.34],
    [0.46, 0.38, 0.38],
    [0.42, 0.4, 0.34],
    [0.36, 0.36, 0.38],
    [0.3, 0.32, 0.36],
    [0.22, 0.22, 0.24],
    [0.1, 0.13, 0.17],
  ],
  OPEN = [1, (S * S) / 4, 2, S, (S * S) / 2, 2 * S, S * S, 4 * S, S * S * S];
/** The nearest octave or fifth of the root that is not above a note. */
const settle = (n, root) => {
  const d = mod(n - root, 12);
  return n - (d >= 7 ? d - 7 : d);
};
/** One of the chords in a slice: [{ f: Hz, g: 0..1 }]. Pitches move by equal musical steps for equal steps of the slider. */
export const chord = (w, step = 0) => {
  const t = abs(clamp(w, -1, 1)),
    [root, notes] = CHORDS[mod(step, CHORDS.length)],
    base = ROOT * pitch(root);
  return notes.map((n, i) => {
    const here = ROOT * pitch(n),
      far = w < 0 ? base * pitch(settle(n, root) - root) : base * OPEN[i];
    return { f: here * (far / here) ** t, g: lerp(LEVELS[i][1], LEVELS[i][w < 0 ? 0 : 2], t) };
  });
};
/** The lift climbs a ladder of notes, the three of the chord over and over. Rung 0 is the first at or above the D over the root. */
export const RUNGS = 12;
export const ladder = (step, rung) => {
  const three = [...new Set(CHORDS[mod(step, CHORDS.length)][1].map((n) => mod(n, 12)))].sort((a, b) => a - b).slice(0, 3);
  return ROOT * 2 * pitch(three[mod(rung, 3)] + 12 * Math.floor(rung / 3));
};
/** 1 at one in the afternoon, 0 twelve hours later. */
export const daylight = (hour) => 0.5 + 0.5 * cos(((hour - 13) / 12) * PI);
/** The note of a pad. Its number has four bits, one for each direction of the tesseract, and each direction is an interval: a walk round comes home. */
const STEPS = [3 / 2, 9 / 8, 6 / 5, 2];
export const padNote = (id) => STEPS.reduce((f, s, i) => (id & (1 << i) ? f * s : f), ROOT * 4);

// what makes a sound of its own, where it stands, and at which distance in m it has fallen to half
const at = (id, y) => {
  const p = placeTop(placeOf(id));
  return [p[0], y, p[2]];
};
export const SOURCES = {
  baths: { p: at('thermae', 12), r: 110 },
  falls: { p: at('castellum', 18), r: 70 },
  crowd: { p: at('eighty', 14), r: 105 },
  portal: { p: at('arch', 16), r: 125 },
  hall: { p: at('odeon', 20), r: 110 },
  gate: { p: placeTop(placeOf('gate')), r: 260 },
};
/** How loud something is from here (0..1), and on which side (-1..1). `right` is where the viewer's right hand points, [x, z]. */
export function heard({ p, r }, eye, right) {
  const x = p[0] - eye[0],
    z = p[2] - eye[2],
    d = hypot(x, p[1] - eye[1], z);
  return { g: 1 / (1 + (d / r) ** 2.6), pan: (0.8 * (x * right[0] + z * right[1])) / max(d, r * 0.4) };
}
/** Did a ship go through the ring gate between two moments of the city's clock? One goes every 20 s, first at 6 s. The sound leads by `lead`. */
export const jumped = (from, to, lead = 1.1) => to > from && to - from < 2 && Math.floor((to + lead - 6) / 20) > Math.floor((from + lead - 6) / 20);

// ---------------------------------------------------------------- the raw material
function noise(ctx, seconds, rand) {
  const n = Math.round(ctx.sampleRate * seconds),
    b = ctx.createBuffer(2, n, ctx.sampleRate),
    fade = Math.round(n / 8);
  for (let c = 0; c < 2; c++) {
    const raw = new Float32Array(n + fade),
      d = b.getChannelData(c);
    let p = 0,
      q = 0,
      r = 0;
    for (let i = 0; i < n + fade; i++) {
      const u = rand() * 2 - 1;
      p = 0.997 * p + 0.03 * u;
      q = 0.96 * q + 0.08 * u;
      r = 0.7 * r + 0.18 * u;
      raw[i] = (p + q + r + 0.06 * u) * 0.9;
    }
    for (let i = 0; i < n; i++) d[i] = i < fade ? raw[i] * Math.sqrt(i / fade) + raw[n + i] * Math.sqrt(1 - i / fade) : raw[i]; // no seam where it repeats
  }
  return b;
}
/** A hall of stone with its joints open: long, and darker as it dies away. */
function hall(ctx, seconds, rand) {
  const n = Math.round(ctx.sampleRate * seconds),
    b = ctx.createBuffer(2, n, ctx.sampleRate);
  for (let c = 0; c < 2; c++) {
    const d = b.getChannelData(c);
    let y = 0;
    for (let i = 0; i < n; i++) {
      const s = i / n;
      y += (rand() * 2 - 1 - y) * lerp(0.75, 0.08, Math.sqrt(s));
      d[i] = y * exp(-6.2 * s) * min(1, i / (ctx.sampleRate * 0.012));
    }
  }
  return b;
}
/** People talking, too many to follow: each voice is a buzz through two resonances that move with every syllable. */
function murmur(ctx, rand) {
  const rate = 22050,
    n = rate * 7,
    b = ctx.createBuffer(2, n, rate);
  for (let who = 0; who < 18; who++) {
    const f0 = who % 2 ? lerp(95, 140, rand()) : lerp(170, 235, rand()),
      side = rand(),
      put = [Math.sqrt(1 - side), Math.sqrt(side)],
      out = [b.getChannelData(0), b.getChannelData(1)];
    let i = 0,
      phase = 0;
    const m = [0, 0, 0, 0];
    while (i < n) {
      const len = Math.round(rate * lerp(0.11, 0.26, rand())),
        rest = rand() < 0.18 ? Math.round(rate * lerp(0.2, 0.9, rand())) : 0,
        F = [lerp(300, 780, rand()), lerp(900, 2100, rand())],
        pitch = f0 * lerp(0.88, 1.16, rand()),
        a = F.map((f) => 2 * 0.985 * cos((TAU * f) / rate)),
        loud = lerp(0.3, 1, rand());
      const end = min(n, i + len);
      for (let k = 0; i < end; i++, k++) {
        phase = (phase + pitch / rate) % 1;
        const x = (phase < 0.1 ? 1 : -0.11) * sin((PI * k) / len) ** 2 * loud,
          y0 = x + a[0] * m[0] - 0.970225 * m[1],
          y1 = x + a[1] * m[2] - 0.970225 * m[3];
        m[1] = m[0];
        m[0] = y0;
        m[3] = m[2];
        m[2] = y1;
        const y = (y0 + 0.45 * y1) * 0.006;
        out[0][i] += y * put[0];
        out[1][i] += y * put[1];
      }
      i += rest;
    }
  }
  for (let c = 0; c < 2; c++) {
    const d = b.getChannelData(c),
      f = rate >> 2;
    for (let i = 0; i < f; i++) {
      d[i] *= i / f;
      d[n - 1 - i] *= i / f;
    }
  }
  return b;
}

// ---------------------------------------------------------------- the instrument
const HORN = 0.2,
  SCORE = TUNE.flatMap((bar, i) => {
    let beat = 0;
    return bar.map(([n, beats]) => {
      const o = { n, beats, beat, at: i * BAR + beat * BEAT };
      beat += beats;
      return o;
    });
  });
export class Soundscape {
  /** Works in any audio context, also in one that renders to memory. */
  constructor(ctx, { out = ctx.destination, seed = 11 } = {}) {
    this.ctx = ctx;
    this.rand = rng(seed);
    this.was = null;
    this.next = { glass: 0, drop: 0, practise: 0, skiff: 0, grain: 0 };
    this.walk = 0;
    this.climb = 0;
    this.up = 0;
    this.rung = null;
    this.start = null;
    this.note = 0;
    this.step = 0;
    this.last = new Map();
    const g = (v, to) => {
      const n = ctx.createGain();
      n.gain.value = v;
      if (to) n.connect(to);
      return n;
    };
    this.gain = g;
    // everything -> master -> a limiter that only the rare pile-up reaches
    const limit = ctx.createDynamicsCompressor();
    limit.threshold.value = -9;
    limit.knee.value = 6;
    limit.ratio.value = 14;
    limit.attack.value = 0.004;
    limit.release.value = 0.22;
    limit.connect(out);
    this.master = g(0, limit);
    this.dry = g(1, this.master);
    this.wet = ctx.createConvolver();
    this.wet.buffer = hall(ctx, 3.4, this.rand);
    this.wet.connect(g(0.85, this.master));
    this.air = noise(ctx, 5, this.rand);

    // the chord
    const wave = ctx.createPeriodicWave(new Float32Array(7), new Float32Array([0, 1, 0.34, 0.16, 0.07, 0.04, 0.02]));
    this.tone = ctx.createBiquadFilter();
    this.tone.type = 'lowpass';
    this.tone.Q.value = 0.4;
    this.tone.connect(this.dry);
    this.tone.connect(g(0.5, this.wet));
    this.voices = chord(0).map(({ f }, i) => {
      const level = g(0),
        side = ctx.createStereoPanner(),
        swell = g(1, level),
        slow = ctx.createOscillator();
      slow.frequency.value = 0.045 + 0.017 * ((i * 5) % 9);
      slow.connect(g(0.28, swell.gain));
      slow.start();
      level.connect(side).connect(this.tone);
      const osc = [-1, 1].map((s) => {
        const o = ctx.createOscillator();
        o.setPeriodicWave(wave);
        o.frequency.value = f;
        o.detune.value = s * (2.2 + (i % 3));
        o.connect(swell);
        o.start();
        return o;
      });
      return { osc, level, side, step: 0, turn: 0 };
    });

    // things that sound all the time, each with its own loudness and side
    const spot = (name, wet = 0.35) => {
      const side = ctx.createStereoPanner(),
        level = g(0, side);
      side.connect(this.dry);
      side.connect(g(wet, this.wet));
      return (this[name] = { in: level, level, side });
    };
    const loop = (buffer, to, from = 0, rate = 1) => {
      const s = ctx.createBufferSource();
      s.buffer = buffer;
      s.loop = true;
      s.playbackRate.value = rate;
      s.connect(to);
      s.start(0, from);
      return s;
    };
    const band = (type, f, q, to) => {
      const b = ctx.createBiquadFilter();
      b.type = type;
      b.frequency.value = f;
      b.Q.value = q;
      b.connect(to);
      return b;
    };
    spot('wind', 0.1);
    this.gust = band('bandpass', 320, 0.5, this.wind.in);
    loop(this.air, this.gust);
    spot('stone', 0.4);
    loop(this.air, band('lowpass', 95, 0.7, this.stone.in), 1.7, 0.6);
    spot('baths');
    loop(this.air, band('bandpass', 900, 0.6, g(0.5, this.baths.in)), 2.1);
    loop(this.air, band('bandpass', 2600, 1.2, g(0.55, this.baths.in)), 3.3, 1.2);
    spot('falls');
    loop(this.air, band('highpass', 500, 0.5, this.falls.in), 0.9, 1.1);
    spot('crowd', 0.55);
    loop(murmur(ctx, this.rand), band('lowpass', 2600, 0.5, this.crowd.in));
    const hum = (name, list, cut, beat, wet) => {
      const f = band('lowpass', cut, 2.5, spot(name, wet).in),
        lfo = ctx.createOscillator();
      lfo.frequency.value = beat;
      lfo.connect(g(cut * 0.45, f.frequency));
      lfo.start();
      for (const [hz, v] of list) {
        const o = ctx.createOscillator();
        o.type = 'sawtooth';
        o.frequency.value = hz;
        o.connect(g(v, f));
        o.start();
      }
    };
    hum('gate', [[ROOT / 2, 0.5], [ROOT / 2 + 0.31, 0.5], [ROOT * 1.5, 0.18], [ROOT * S, 0.1]], 210, 0.11, 0.6); // prettier-ignore
    hum('portal', [[ROOT * 2, 0.3], [ROOT * 2 + 0.7, 0.3], [ROOT * 3, 0.2]], 420, 0.23, 0.6); // prettier-ignore
    spot('hall', 0.9);
    // the cable: a tone that climbs with you, and the air going past
    spot('cable', 0.5);
    this.rise = [1, 1.5, 2].map((k, i) => {
      const o = ctx.createOscillator();
      o.setPeriodicWave(wave);
      o.connect(g([0.24, 0.12, 0.09][i], this.cable.in));
      o.start();
      return { o, k };
    });
    this.rush = band('bandpass', 700, 0.8, g(2.2, this.cable.in));
    loop(this.air, this.rush, 4);
  }
  /** Which chord a voice sounds. They change over one after the other from the lowest up: by a glide if it is a small step, else through silence. */
  turn(v, i, t) {
    if (v.step !== this.step && t > this.turned + 0.3 * i) {
      const [a, b] = [v.step, this.step].map((k) => chord(this.now.w, k)[i].f);
      if (abs(Math.log2(b / a)) < 0.21) {
        v.step = this.step;
        v.soft = t + 2;
      } else if (!v.turn) v.turn = t + 0.7;
      else if (t > v.turn) {
        v.step = this.step;
        v.turn = 0;
      }
    }
    return v.turn ? 0 : 1;
  }
  /** Lead a value to where it should be, and leave it alone if it is there. */
  to(param, v, t, slow = 0.1) {
    const was = this.last.get(param);
    if (was !== undefined && abs(was - v) <= 0.002 * max(abs(v), 0.02)) return;
    this.last.set(param, v);
    param.setTargetAtTime(v, t, slow);
  }
  open(t = this.ctx.currentTime, seconds = 1.4) {
    this.master.gain.cancelScheduledValues(t);
    this.master.gain.setTargetAtTime(LOUD, t, seconds / 3);
  }
  close(t = this.ctx.currentTime, seconds = 0.35) {
    this.master.gain.cancelScheduledValues(t);
    this.master.gain.setTargetAtTime(0, t, seconds / 4);
  }

  /** Tell it how things stand: { w, hour, time, eye: [x, y, z], right: [x, z], lift }. Called some fifteen times a second. */
  update(q, t = this.ctx.currentTime) {
    const day = daylight(q.hour),
      apart = (clamp(q.w, -1, 1) + 1) / 2,
      was = this.was,
      dt = was ? max(1e-3, t - was.t) : 1,
      height = clamp((q.eye[1] - 8) / 1232, 0, 1),
      low = 1 - 0.75 * height;
    this.now = { ...q, day, apart };
    if (this.start === null) this.start = t + 0.4;
    const bar = max(0, Math.floor((t - this.start) / BAR));
    if (bar !== this.step) {
      this.step = bar;
      this.turned = t;
    }
    this.up += ((q.lift ? height : 0) - this.up) * (1 - exp(-dt / 0.25)); // in the lift all the music rises with you
    this.near = {};
    for (const k in SOURCES) this.near[k] = heard(SOURCES[k], q.eye, q.right);
    const stage = 1 - 0.62 * min(1, 1.6 * max(...Object.values(this.near).map((h) => h.g))) - (q.lift ? 0.3 * height : 0); // the chord steps back for whatever is close
    this.voices.forEach((v, i) => {
      const loud = this.turn(v, i, t),
        { f, g } = chord(q.w, v.step)[i],
        thin = lerp(1, i / 5, 0.7 * this.up); // and leaves its bass behind
      for (const o of v.osc) this.to(o.frequency, f * 2 ** this.up, t, v.soft > t ? 0.4 : 0.09);
      this.to(v.level.gain, g * 0.068 * lerp(0.75, 1, day) * stage * thin * loud, t, loud ? 0.35 : 0.14);
      this.to(v.side.pan, (i % 2 ? 1 : -1) * min(1, i / 5) * lerp(0.1, 0.85, apart), t, 0.3);
    });
    this.to(this.tone.frequency, lerp(420, 1500, day) * lerp(0.7, 2.6, apart), t, 0.3);
    this.to(this.wind.level.gain, lerp(0.05, 0.2, height) * lerp(0.75, 1, day), t, 0.5);
    this.to(this.gust.frequency, 260 + 260 * height + 90 * sin(t * 0.21) + 60 * sin(t * 0.53), t, 0.5);
    this.to(this.stone.level.gain, 0.3 * (1 - apart) ** 1.5 * low, t, 0.3);
    const much = { baths: 0.42, falls: 0.15, crowd: 0.5 * lerp(1, 0.6, day), portal: 0.42, hall: 4.2, gate: 0.6 };
    for (const k in SOURCES) {
      const h = this.near[k];
      this.to(this[k].level.gain, h.g < 0.004 ? 0 : h.g * much[k], t, 0.16);
      this.to(this[k].side.pan, clamp(h.pan, -1, 1), t, 0.12);
    }
    // a moment's speed is jumpy, so the climb is an average over a third of a second
    const up = was ? abs(q.eye[1] - was.eye[1]) / dt : 0;
    this.climb += (min(up, 400) - this.climb) * (1 - exp(-dt / 0.33));
    const go = q.lift ? clamp(this.climb / 60, 0, 1) : 0;
    this.to(this.cable.level.gain, q.lift ? 0.015 + 0.075 * go : 0, t, 0.25);
    for (const { o, k } of this.rise) this.to(o.frequency, ROOT * 2 * k * 8 ** height, t, 0.12);
    this.to(this.rush.frequency, 420 + 1500 * height, t, 0.2);
    if (q.lift) {
      const rung = Math.floor(height * RUNGS + 0.02);
      if (this.rung !== null && rung !== this.rung) this.climbed(rung, t);
      this.rung = rung;
    } else this.rung = null;
    // stones that move are heard to move
    if (was && t > this.next.grain) {
      const turn = abs(q.w - was.w) / dt;
      if (turn > 0.03) {
        const n = min(3, 1 + Math.floor(turn * 1.5));
        for (let i = 0; i < n; i++) this.grain(t + this.rand() * 0.07, min(1, 0.35 + turn * 0.5) * low);
        this.next.grain = t + 0.05;
      }
    }
    if (was && jumped(was.time, q.time)) this.ship(t);
    this.was = { t, w: q.w, time: q.time, eye: [...q.eye] };
    this.plan(t);
  }
  /** Things that happen now and then, laid down a little ahead. */
  plan(t) {
    this.play(t);
    const ahead = t + 0.5,
      { day, apart, hour } = this.now,
      r = this.rand,
      N = this.next,
      then = (key, gap) => {
        if (N[key] < t - 1) N[key] = t + gap() * r();
        while (N[key] < ahead) {
          const s = max(t, N[key]);
          N[key] = s + gap();
          this[key](s);
        }
      };
    const wait = (mean) => -Math.log(1 - r() * 0.98) * mean;
    then('glass', () => 0.12 + wait(lerp(7, 1.5, apart) * lerp(1.9, 1, day)));
    if (this.near.baths.g > 0.06) then('drop', () => 0.05 + wait(0.22 / this.near.baths.g));
    if (this.near.hall.g > 0.06) then('practise', () => 0.62);
    if (!N.skiff) N.skiff = t + 6 + 10 * r();
    then('skiff', () => 16 + 22 * r() + (hour < 5 || hour > 22 ? 25 : 0));
  }

  /** The tune: once by the horns, once by the glass, and again. */
  play(t) {
    for (;;) {
      const list = SCORE[this.note % SCORE.length],
        round = Math.floor(this.note / SCORE.length),
        s = this.start + round * BAR * TUNE.length + list.at;
      if (s > t + 0.4) return;
      this.note++;
      if (s < t - 0.3) continue; // the page was asleep
      const at = max(s, t),
        f = ROOT * 2 * pitch(list.n) * 2 ** Math.round(2 * this.up);
      if (!list.beat) this.toll(at);
      if (round % 2) this.bell(f * 4, at, { g: 0.085, fall: 3.6, side: 0.3 });
      else this.horn(f, at, list.beats * BEAT);
    }
  }

  // ---------------------------------------------------------------- single sounds
  /** Three horns a long way off: each note opens slowly and closes again. */
  horn(f, t, long) {
    const c = this.ctx,
      { day, eye } = this.now,
      b = c.createBiquadFilter(),
      a = c.createGain(),
      end = t + long + 1.6;
    b.type = 'lowpass';
    b.Q.value = 0.8;
    b.frequency.setValueAtTime(f * 1.2, t);
    b.frequency.linearRampToValueAtTime(f * lerp(3.6, 5.5, day), t + min(1.1, long * 0.45));
    b.frequency.setTargetAtTime(f * 1.4, t + long * 0.6, 0.6);
    a.gain.setValueAtTime(0, t);
    a.gain.linearRampToValueAtTime(HORN * (eye[1] > 700 ? 0.7 : 1), t + 0.35);
    a.gain.setTargetAtTime(0, t + long * 0.92, 0.32);
    for (const [k, v, d] of [
      [1, 0.5, -4],
      [1, 0.5, 5],
      [0.5, 0.4, 0],
    ]) {
      const o = c.createOscillator();
      o.type = 'sawtooth';
      o.frequency.value = f * k;
      o.detune.value = d;
      o.connect(this.gain(v, b));
      o.start(t);
      o.stop(end);
    }
    b.connect(a);
    this.place(a, -0.15, 0.9);
  }
  /** A chord comes in on one deep stroke. */
  toll(t) {
    const low = 1 - 0.8 * this.up;
    this.strike(ROOT, t, { g: 0.17 * low, fall: 3, attack: 0.02, bend: 0.72, wet: 0.7 });
    this.puff(t, { from: 210, to: 70, q: 0.8, g: 0.16 * low, attack: 0.015, fall: 0.9, wet: 0.8, type: 'lowpass' });
  }
  bell(f, t, { g, fall, side }) {
    for (const [k, a, d] of [[1, 1, 1], [2.756, 0.35, 0.45], [5.404, 0.12, 0.2]]) if (f * k < 9000) this.strike(f * k, t, { g: g * a, fall: fall * d, side, wet: 0.9 }); // prettier-ignore
  }
  /** One rung of the lift's ladder, higher on the way up and lower on the way down. */
  climbed(rung, t) {
    const f = ladder(this.step, rung);
    this.bell(f, t, { g: lerp(0.15, 0.07, rung / RUNGS), fall: 2.4, side: rung % 2 ? 0.35 : -0.35 });
    this.strike(f / 2, t, { g: 0.05, fall: 1.4, attack: 0.02, type: 'triangle' });
  }
  /** One struck tone with its own fall. */
  strike(f, t, { g = 0.1, fall = 1, side = 0, wet = 0.6, type = 'sine', attack = 0.004, to = null, bend = 0 }) {
    const c = this.ctx,
      o = c.createOscillator(),
      a = c.createGain();
    o.type = type;
    o.frequency.setValueAtTime(f, t);
    if (bend) o.frequency.exponentialRampToValueAtTime(f * bend, t + fall);
    a.gain.setValueAtTime(0, t);
    a.gain.linearRampToValueAtTime(g, t + attack);
    a.gain.setTargetAtTime(0, t + attack, fall / 4);
    o.connect(a);
    if (to) a.connect(to);
    else this.place(a, side, wet);
    o.start(t);
    o.stop(t + attack + fall * 1.6);
  }
  place(node, side, wet) {
    const p = this.ctx.createStereoPanner();
    p.pan.value = clamp(side, -1, 1);
    node.connect(p);
    p.connect(this.dry);
    p.connect(this.gain(wet, this.wet));
    return p;
  }
  puff(t, { from, to = from, q = 1, g = 0.1, attack = 0.01, fall = 0.3, side = 0, wet = 0.5, type = 'bandpass', sweep = 0 }) {
    const c = this.ctx,
      s = c.createBufferSource(),
      b = c.createBiquadFilter(),
      a = c.createGain(),
      end = attack + fall * 1.6;
    s.buffer = this.air;
    s.loop = true;
    b.type = type;
    b.Q.value = q;
    b.frequency.setValueAtTime(from, t);
    b.frequency.exponentialRampToValueAtTime(to, t + (sweep || end));
    a.gain.setValueAtTime(0, t);
    a.gain.linearRampToValueAtTime(g, t + attack);
    a.gain.setTargetAtTime(0, t + attack, fall / 4);
    s.connect(b).connect(a);
    const p = this.place(a, side, wet);
    s.start(t, this.rand() * 4);
    s.stop(t + end);
    return p;
  }
  /** Crystal: a note of the chord two or three octaves up, with the overtones of a struck bar. */
  glass(t) {
    const r = this.rand,
      { w, day, apart, eye } = this.now,
      v = chord(w, this.step)[2 + Math.floor(r() * 5)],
      f = v.f * (r() < 0.6 ? 4 : 2),
      g = lerp(0.02, 0.05, apart) * lerp(0.7, 1, day) * lerp(0.5, 1, r()) * (eye[1] > 700 ? 0.5 : 1),
      side = r() * 1.6 - 0.8,
      fall = lerp(1.6, 4, r());
    this.bell(f, t, { g, fall, side });
  }
  grain(t, loud) {
    const r = this.rand,
      f = lerp(170, 900, r() ** 2);
    this.puff(t, {
      from: f,
      to: f * 0.6,
      q: 3.5,
      g: 0.34 * loud * lerp(0.4, 1, r()),
      attack: 0.002,
      fall: lerp(0.03, 0.12, r()),
      side: r() * 1.4 - 0.7,
      wet: 0.35,
    });
  }
  drop(t) {
    const r = this.rand,
      f = lerp(480, 1500, r());
    this.strike(f, t, { g: 0.16 * lerp(0.3, 1, r()), fall: lerp(0.05, 0.13, r()), attack: 0.002, bend: lerp(1.4, 2.1, r()), to: this.baths.in });
  }
  /** The concert hall practises: the notes of the pads, on the round walk that changes one direction after the other. */
  practise(t) {
    const step = this.walk++,
      id = [0, 1, 3, 7, 15, 14, 12, 8][step % 8],
      f = padNote(id);
    if (step % 16 === 13) return;
    for (const [k, a] of [[1, 1], [2, 0.4], [3, 0.16], [4, 0.1]]) this.strike(f * k, t, { g: 0.05 * a, attack: 0.05, fall: 1.5 / Math.sqrt(k), to: this.hall.in }); // prettier-ignore
  }
  /** Somebody goes by overhead, higher in tone as it comes and lower as it leaves. */
  skiff(t) {
    const c = this.ctx,
      r = this.rand,
      s = r() < 0.5 ? -1 : 1,
      T = lerp(4, 6.5, r()),
      a = c.createGain(),
      p = this.place(a, 0, 0.5),
      loud = lerp(0.015, 0.035, r()) * lerp(1, 0.35, clamp((this.now.eye[1] - 60) / 400, 0, 1));
    p.pan.setValueAtTime(-0.9 * s, t);
    p.pan.linearRampToValueAtTime(0.9 * s, t + T);
    a.gain.setValueAtTime(0, t);
    a.gain.setTargetAtTime(loud, t + T * 0.1, T * 0.13);
    a.gain.setTargetAtTime(0, t + T * 0.5, T * 0.13);
    for (const k of [1, 1.504, 2.01]) {
      const o = c.createOscillator();
      o.type = 'triangle';
      const f = lerp(110, 165, 0.5) * k;
      o.frequency.setValueAtTime(f * 1.09, t);
      o.frequency.setTargetAtTime(f * 0.91, t + T * 0.45, T * 0.07);
      o.connect(a);
      o.start(t);
      o.stop(t + T * 1.2);
    }
  }
  /** Off one pad and on to another: a flash, and the note of the pad you now stand on. */
  teleport(id, t = this.ctx.currentTime) {
    const f = padNote(id);
    this.puff(t, { from: 900, to: 7000, q: 1.2, g: 0.12, attack: 0.05, fall: 0.35, wet: 0.7, sweep: 0.3 });
    for (const [k, a, d, s] of [
      [1, 1, 1.8, 0],
      [1.003, 0.8, 1.8, 0.5],
      [2, 0.45, 1.3, -0.5],
      [S, 0.22, 0.9, 0.3],
      [4, 0.14, 0.6, -0.2],
    ])
      // prettier-ignore
      this.strike(f * k, t + 0.02, { g: 0.1 * a, fall: d, side: s, attack: 0.012, wet: 0.8 });
    this.strike(ROOT, t, { g: 0.2, fall: 0.5, bend: 0.6, wet: 0.2 });
  }
  /** A ship leaves faster than light: it draws breath, and is gone. */
  ship(t) {
    const h = heard({ ...SOURCES.gate, r: 420 }, this.now.eye, this.now.right);
    if (h.g < 0.05) return;
    const o = { side: h.pan, wet: 0.8 },
      g = h.g;
    this.puff(t, { ...o, from: 140, to: 2400, q: 2, g: 0.42 * g, attack: 1.1, fall: 0.25, sweep: 1.1 });
    this.strike(ROOT, t, { ...o, g: 0.12 * g, attack: 1.1, fall: 0.2, bend: 8, type: 'triangle' });
    this.strike(82, t + 1.1, { ...o, g: 0.6 * g, fall: 1.6, bend: 0.3 });
    this.puff(t + 1.1, { ...o, from: 6000, to: 500, q: 0.7, g: 0.3 * g, attack: 0.004, fall: 1.8 });
  }
}

// ---------------------------------------------------------------- the switch
/** The sound of a running city, on and off. Must be made and first switched on from a click: no browser lets a page speak unasked. */
export class Sound {
  constructor(city) {
    this.city = city;
    this.on = false;
    city.on('place', ({ pad }) => {
      if (this.on && this.audible && pad !== null) this.play.teleport(pad);
    });
    document.addEventListener('visibilitychange', () => this.check());
  }
  /** Heard only while the city is on screen. */
  get audible() {
    return this.on && this.city.visible && this.city.ready && !document.hidden;
  }
  toggle(on = !this.on) {
    this.on = on;
    if (on && !this.ctx) {
      this.ctx = new (window.AudioContext || window.webkitAudioContext)({ latencyHint: 'balanced' });
      this.play = new Soundscape(this.ctx);
      this.ctx.addEventListener('statechange', () => this.audible && this.ctx.state !== 'running' && this.ctx.resume().catch(() => {})); // a phone call is over
    }
    this.check();
    return this.on;
  }
  check() {
    if (!this.ctx) return;
    clearTimeout(this.rest);
    if (this.audible === !!this.timer) {
      if (this.timer && this.ctx.state !== 'running') this.ctx.resume().catch(() => {});
      return;
    }
    if (this.audible) {
      this.ctx.resume().catch(() => {});
      this.play.was = null;
      this.tick();
      this.play.open();
      this.timer = setInterval(() => this.tick(), 66);
    } else {
      clearInterval(this.timer);
      this.timer = 0;
      this.play.close();
      this.rest = setTimeout(() => this.ctx.suspend().catch(() => {}), 600);
    }
  }
  tick() {
    const c = this.city;
    if (this.timer && !this.audible) return this.check();
    const m = c.camera.matrixWorld.elements,
      n = hypot(m[0], m[2]) || 1;
    this.play.update({ w: c.w, hour: c.hour, time: c.time, eye: [m[12], m[13], m[14]], right: [m[0] / n, m[2] / n], lift: c.place === 'lift' });
  }
}
