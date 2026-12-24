// The sound of the city. Nothing is recorded: every tone, drop and voice is made here, once somebody has asked for it.
// The chord is the slice. With the city closed its nine voices lie on octaves and fifths, as close as they can be. As the joints open the voices
// part, and at the far end they stand in the city's own ratio, 1 : 2.414 : 5.828 : 14.07. The chord is not always the same one: eight of them, dark
// and a semitone or so apart, take turns under a slow tune. The rest is where you are: water at the baths, an orchestra in the Odeon that turns
// out to be playing that very tune, a plea in the Basilica, the match in the Eighty and those who watch it, the ring gate, the cable, and the
// slab you ride. The first half of this file is plain arithmetic, so that it can be tested without a loudspeaker.
import { placeOf, placeTop } from './places.js';
import { rng } from '../kit/solids.js';
import { LACUS_Y, SLOTS, toWorld } from '../city/layout.js';
import { BALL, PERIOD, events, matchAt } from '../city/match.js';
import { BEAT, PARTS, ROUND, STAND, TUBES, TUNE, follow } from '../city/beat.js';
export { BEAT, TUNE };

const { abs, cos, floor, exp, hypot, max, min, PI, sin, SQRT2 } = Math,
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
export const BAR = 6 * BEAT; // seconds: a chord lasts nine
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
  // what goes on indoors is heard a street away, no further; a roar crosses the Forum
  pool: { p: toWorld('w', [0, 6, 0]), r: 44 },
  court: { p: toWorld('se', [0, 7, 0]), r: 40 },
  core: { p: [0, 14, 0], r: 52 },
  roar: { p: at('eighty', 14), r: 200 },
  // players in the Odeon who can be told apart as one goes by
  bells: { p: STAND.bells, r: 18 },
  high: { p: STAND.high, r: 13 },
  low: { p: STAND.low, r: 13 },
  harpers: { p: toWorld('sw', [-6.1, 1.2, -8.2]), r: 11 },
  harpists: { p: toWorld('sw', [6.1, 1.2, -8.2]), r: 11 },
  horns: { p: toWorld('sw', [0, 3, -14.5]), r: 20 },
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

/** Which hall the viewer is in, for whoever comes there without the slab: '' in the open. Half sizes along x and z, and the ceiling, in the slot's frame. */
const ROOMS = [
  ['thermae', 'w', 54, 18, 38],
  ['odeon', 'sw', 53, 19.8, 42],
  ['basilica', 'se', 53, 19.8, 42],
  ['arch', 's', 14, 18, 40],
  ['umbilicus', 'forum', 38, 38, 62],
  ['eighty', 'e', 78, 62, 46],
];
export function within([x, y, z]) {
  if (y < LACUS_Y + 34 && hypot(x, z) < 560) return 'water';
  for (const [name, slot, a, b, top] of ROOMS) {
    const { p, ry } = SLOTS[slot],
      c = cos(ry),
      s = sin(ry),
      u = (c * (x - p[0]) - s * (z - p[2])) / a,
      v = (s * (x - p[0]) + c * (z - p[2])) / b;
    if (y > p[1] - 6 && y < p[1] + top && (a === b || name === 'eighty' ? u * u + v * v : max(abs(u), abs(v))) < 1) return name;
  }
  return '';
}
// the rooms under a great vault, and how much of all that is heard there it gives back
const ECHO = { odeon: 0.25, thermae: 0.45, umbilicus: 0.4, basilica: 0.35 };

/** The slab under you: how far its hum is raised (1 at rest, never a fifth higher), how loud it is, and how loud the air is at a speed in m/s. */
export const hover = (speed) => {
  const v = max(0, speed);
  return { up: 2 ** ((0.58 * v) / (v + 14)), hum: 0.55 + (0.45 * v) / (v + 8), air: min(1, (v / 24) ** 1.7) };
};
/** How far the nearest lift car is above or below a height, in m. Sixteen of them, half going up and half down, at 26 m/s (umbilicus.js). */
export const carAway = (time, y) => {
  let d = 1e9;
  for (let i = 0; i < 16; i++) d = min(d, abs(mod(time * 26 * (i % 2 ? 1 : -1) + i * 113, 1800) + 6 - y));
  return d;
};
/** The roar after a goal, from the seconds since: up in a moment, held, and then it takes its time. */
export const roarAt = (since) => (since < 0 || since > 16 ? 0 : min(1, since / 0.5) * exp(-max(0, since - 3.2) / 2.8));
/** Is the ball in our slice? It is a ball of four dimensions: we see it while its middle is less than a radius away along the fourth. */
export const shown = (ballW, w) => abs(ballW - w) < BALL.r;
/** What happens in the match after the moment a, up to and with b (the city's clock): [event, how long after a]. The list starts again every PERIOD. */
export function between(list, a, b) {
  const out = [];
  for (const e of list) {
    const n = Math.floor((b - e.t) / PERIOD); // how often it has happened by then
    if (n > Math.floor((a - e.t) / PERIOD)) out.push([e, clamp(e.t + n * PERIOD - a, 0, b - a)]);
  }
  return out.sort((x, y) => x[1] - y[1]);
}
/** Clapping, counted in quarters of a beat, eight to a round: long, long, short short short. */
export const CLAPS = [1, 0, 1, 0, 1, 1, 1, 0];
/** What the horns of a side blow when it scores: [step of the chord, when, how long]. One side climbs, the other leaps and falls back. */
export const CALLS = [
  [
    [0, 0, 0.36],
    [1, 0.4, 0.36],
    [2, 0.8, 0.36],
    [3, 1.2, 1.7],
  ],
  [
    [0, 0, 0.5],
    [3, 0.55, 0.9],
    [2, 1.5, 0.4],
    [1, 1.95, 1.4],
  ],
];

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
/** A hall of stone with its joints open: long, and darker as it dies away. `full`: how long it would ring if it were not cut off to save work. */
export function* hall(rate, seconds, rand, { bright = 0.75, dark = 0.08, soft = 0.012, full = seconds, slaps = [] } = {}) {
  const n = Math.round(rate * seconds),
    out = [new Float32Array(n), new Float32Array(n)];
  for (const d of out) {
    let y = 0;
    for (let i = 0; i < n; i++) {
      const s = i / n;
      y += (rand() * 2 - 1 - y) * lerp(bright, dark, Math.sqrt(s));
      d[i] = y * exp((-6.2 * i) / (rate * full)) * min(1, i / (rate * soft), (1 - s) * 5);
      if (i % 30000 === 29999) yield;
    }
    // walls close by answer one at a time
    for (const [ms, g] of slaps) {
      const i0 = Math.round(rate * (ms / 1000) * lerp(0.94, 1.06, rand()));
      for (let i = 0; i < rate * 0.004; i++) d[i0 + i] += (rand() * 2 - 1) * g * (1 - i / (rate * 0.004));
    }
  }
  return out;
}
/** Bring a sound to the same height as all the others. */
const even = (out, top = 0.9) => {
  let m = 1e-9;
  for (const d of out) for (let i = 0; i < d.length; i++) m = max(m, abs(d[i]));
  for (const d of out) for (let i = 0; i < d.length; i++) d[i] *= top / m;
  return out;
};
const VOICE = 22050; // samples a second: voices need no more
/** People talking, too many to follow: each voice is a buzz through two resonances that move with every syllable. */
export function* murmur(rand) {
  const rate = VOICE,
    n = rate * 7,
    out = [new Float32Array(n), new Float32Array(n)];
  for (let who = 0; who < 18; who++) {
    const f0 = who % 2 ? lerp(95, 140, rand()) : lerp(170, 235, rand()),
      side = rand(),
      put = [Math.sqrt(1 - side), Math.sqrt(side)];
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
    yield;
  }
  for (const d of out) {
    const f = rate >> 2;
    for (let i = 0; i < f; i++) {
      d[i] *= i / f;
      d[n - 1 - i] *= i / f;
    }
  }
  return even(out, 1);
}
// where the first two resonances of a mouth lie for each vowel, Hz
const VOWEL = { a: [760, 1220], e: [510, 1780], i: [330, 2150], o: [500, 880], u: [350, 760], y: [540, 1380] };
/** One voice, better made: the pulse of the vocal cords, or breath, through four resonances. `keys`: [s, pitch, loudness, breath, vowel or its two resonances]. */
function utter(out, rand, keys, { side = 0.5, g = 1, size = 1 } = {}) {
  const rate = VOICE,
    n = out[0].length,
    l = g * Math.sqrt(1 - side),
    r = g * Math.sqrt(side),
    K = keys.map(([s, f, v, h, F]) => [s * rate, f, v, h, ...(VOWEL[F] || F)]),
    BW = [80, 110, 170, 260],
    c = new Float64Array(12),
    y = new Float64Array(8);
  const tune = (j, f) => {
    const q = exp((-PI * BW[j]) / rate);
    c[j * 3 + 1] = 2 * q * cos((TAU * f * size) / rate);
    c[j * 3 + 2] = -q * q;
    c[j * 3] = 1 - c[j * 3 + 1] - c[j * 3 + 2];
  };
  tune(2, 2600);
  tune(3, 3500);
  let k = 0,
    phase = rand(),
    mouth = 0,
    shake = 1;
  const last = K[K.length - 1][0],
    wob = rand() * TAU;
  for (let i = Math.round(K[0][0]); i < last; i += 48) {
    while (K[k + 1][0] <= i) k++;
    const A = K[k],
      B = K[k + 1],
      u = (i - A[0]) / (B[0] - A[0]),
      f = lerp(A[1], B[1], u) * (1 + 0.012 * sin((i / rate) * 33 + wob)),
      a0 = lerp(A[2], B[2], u),
      h0 = lerp(A[3], B[3], u) * 0.5;
    tune(0, lerp(A[4], B[4], u));
    tune(1, lerp(A[5], B[5], u));
    for (let j = i, e = min(i + 48, last); j < e; j++) {
      phase += (f * shake) / rate;
      if (phase >= 1) {
        phase -= 1;
        shake = 1 + (rand() - 0.5) * 0.03;
      }
      const p = phase / 0.62;
      let x = (p < 1 ? p * (2 - 3 * p) : 0) * a0 + (h0 ? (rand() - 0.5) * h0 : 0);
      for (let m = 0; m < 4; m++) {
        x = c[m * 3] * x + c[m * 3 + 1] * y[m * 2] + c[m * 3 + 2] * y[m * 2 + 1];
        y[m * 2 + 1] = y[m * 2];
        y[m * 2] = x;
      }
      const o = x - 0.85 * mouth; // lips let the high part out more easily than the low
      mouth = x;
      const at = j % n; // what runs over the end comes in at the beginning, so that a loop has no seam
      out[0][at] += o * l;
      out[1][at] += o * r;
    }
  }
}
const stereo = (seconds) => [0, 1].map(() => new Float32Array(Math.round(VOICE * seconds)));
/** Thousands of throats after a goal, as a loop. */
export function* cheer(rand) {
  const out = stereo(5.5);
  for (let who = 0; who < 44; who++) {
    const f = who % 3 ? lerp(190, 330, rand()) : lerp(330, 470, rand()),
      side = rand();
    for (let s = rand() * 1.2, end = s + 4.9; s < end;) {
      const long = min(lerp(0.7, 2.1, rand()), end - s + 0.3),
        up = lerp(0.95, 1.2, rand()),
        v = lerp(0.4, 1, rand()),
        F = rand() < 0.65 ? 'a' : rand() < 0.5 ? 'e' : 'o';
      utter(out, rand, [[s, f * 0.8, 0, 0.1, 'y'], [s + 0.12, f * up, v, 0.5, F], [s + long * 0.7, f * up * 1.03, v, 0.5, F], [s + long, f * 0.75, 0, 0.1, 'y']], { side, size: who % 3 ? 1 : 1.12 }); // prettier-ignore
      s += long + lerp(0.05, 0.35, rand());
      yield;
    }
  }
  return even(out);
}
/** The ball is gone: a breath drawn in, and a small oh. */
export function* gasp(rand) {
  const out = stereo(2.2);
  for (let who = 0; who < 34; who++) {
    const f = who % 2 ? lerp(140, 210, rand()) : lerp(240, 340, rand()),
      s = 0.02 + 0.16 * rand() ** 2,
      o = s + lerp(0.36, 0.52, rand()),
      v = rand() < 0.6 ? lerp(0.2, 0.55, rand()) : 0;
    utter(out, rand, [[s, f, 0, 0, 'u'], [s + 0.24, f, 0, 1.5, 'y'], [o, f, 0, 0.2, 'a'], [o + 0.09, f * 1.12, v, 0.15, 'o'], [o + 0.5, f * 0.9, v * 0.5, 0.1, 'o'], [o + 0.95, f * 0.78, 0, 0, 'u']], { side: rand(), size: who % 2 ? 1 : 1.12 }); // prettier-ignore
    if (who % 3 === 2) yield;
  }
  return even(out);
}
/** The others: a long falling oh. */
export function* moan(rand) {
  const out = stereo(3.8);
  for (let who = 0; who < 32; who++) {
    const f = who % 3 ? lerp(120, 190, rand()) : lerp(210, 290, rand()),
      s = 0.02 + 0.35 * rand(),
      long = lerp(1.6, 2.9, rand()),
      v = lerp(0.4, 1, rand());
    utter(out, rand, [[s, f * 1.05, 0, 0.1, 'o'], [s + 0.18, f * 1.25, v, 0.2, 'o'], [s + long * 0.45, f * 1.08, v * 0.8, 0.2, 'o'], [s + long, f * 0.72, 0, 0.1, 'u']], { side: rand(), size: who % 3 ? 1 : 1.12 }); // prettier-ignore
    if (who % 2) yield;
  }
  return even(out);
}
/** Some hundred pairs of hands, nearly together. */
export function* claps(rand) {
  const out = stereo(0.36),
    n = out[0].length;
  for (let who = 0; who < 90; who++) {
    const s = 0.05 + 0.022 * (rand() + rand() + rand() - 1.5),
      f = lerp(700, 1900, rand()),
      a = 2 * 0.94 * cos((TAU * f) / VOICE),
      side = rand(),
      g = lerp(0.3, 1, rand());
    let p = 0,
      q = 0;
    for (let i = Math.round(max(0, s) * VOICE), k = 0; i < n; i++, k++) {
      const x = (rand() - 0.5) * exp(-k / 95) * g + a * p - 0.8836 * q;
      q = p;
      p = x;
      out[0][i] += x * Math.sqrt(1 - side);
      out[1][i] += x * Math.sqrt(side);
    }
    if (who % 20 === 19) yield;
  }
  for (const d of out) for (let i = 0, k = VOICE >> 5; i < k; i++) d[n - 1 - i] *= i / k;
  return even(out);
}
/** Somebody speaks, in no language: phrases of syllables that sink as the breath runs out. Gives the keys for one phrase from s on, and its end. */
function phrase(rand, s, { f, count, wide = 0.22, pace = 0.2, ask = false }) {
  const keys = [[s, f, 0, 0, 'y']],
    V = Object.keys(VOWEL);
  for (let i = 0; i < count; i++) {
    const u = i / count,
      stress = i % 3 === 1 || rand() < 0.2,
      long = pace * lerp(0.75, 1.25, rand()) * (stress ? 1.35 : 0.9) * (i === count - 1 ? 1.9 : 1),
      p = f * (1.16 - 0.3 * u + (stress ? wide : 0) + 0.1 * (rand() - 0.5)) * (ask && i === count - 1 ? 1.35 : 1),
      v = (stress ? 1 : 0.6) * (1 - 0.35 * u),
      F = V[Math.floor(rand() * V.length)];
    if (rand() < 0.35) keys.push([s + 0.03, p, 0.02, 0, 'i'], [s + 0.06, p, 0.03, 0.55, [420, 2300]]); // a hiss or a click of the tongue
    keys.push([s + long * 0.35, p, v, 0.06, F], [s + long * 0.75, p * 0.97, v * 0.85, 0.06, F], [s + long, p * 0.94, 0.12, 0.03, 'y']);
    s += long;
  }
  keys.push([s + 0.1, f * 0.8, 0, 0, 'y']);
  return { keys, end: s + 0.1 };
}
/** The advocate: three pleas of up to eight seconds, each at the start of its own third of the buffer. */
export const PLEA = 8;
export function* plea(rand) {
  const out = stereo(3 * PLEA);
  for (let k = 0; k < 3; k++)
    for (let s = k * PLEA + 0.05, i = 0; i < 3; i++) {
      const o = phrase(rand, s, { f: [128, 136, 145][i], count: 5 + Math.floor(rand() * 3), wide: 0.3, pace: 0.205, ask: i === 1 });
      if (o.end > (k + 1) * PLEA - 0.1) break;
      utter(out, rand, o.keys);
      s = o.end + lerp(0.3, 0.6, rand());
      yield;
    }
  return even(out);
}
/** Bathers: a few people who call across the water and laugh. */
export function* chat(rand) {
  const out = stereo(14);
  for (let s = 0.2, i = 0; s < 11.5; i++) {
    const f = [118, 215, 146, 240][i % 4],
      side = [0.25, 0.7, 0.85, 0.4][i % 4],
      o = { side, size: f > 200 ? 1.12 : 1, g: lerp(0.5, 1, rand()) };
    if (i % 4 === 3) {
      const keys = [[s, f * 1.5, 0, 0, 'a']];
      for (let k = 0, p = f * 1.7; k < 6; k++, p *= 0.93)
        keys.push([s + 0.05 + k * 0.17, p, 1 - k * 0.12, 0.4, 'a'], [s + 0.14 + k * 0.17, p * 0.95, 0, 0.35, 'a']);
      utter(out, rand, keys, o);
      s += 1.5;
    } else {
      const q = phrase(rand, s, { f: f * 1.15, count: 3 + Math.floor(rand() * 5), wide: 0.3, pace: 0.19, ask: rand() < 0.4 });
      utter(out, rand, q.keys, o);
      s = q.end + lerp(0.2, 1, rand());
    }
    yield;
  }
  return even(out);
}

// ---------------------------------------------------------------- the instrument
const HORN = 0.2,
  LEAD = 0.42, // s the match is asked ahead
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
  constructor(ctx, { out = ctx.destination, seed = 11, match = matchAt, told = events } = {}) {
    this.ctx = ctx;
    this.rand = rng(seed);
    this.match = match;
    this.told = told;
    this.was = null;
    this.next = {
      glass: 0,
      drop: 0,
      skiff: 0,
      grain: 0,
      splash: 0,
      plead: 0,
      glup: 0,
      rally: 0,
      harp: 0,
      clap: 0,
      horns: 0,
      bells: 0,
      high: 0,
      low: 0,
    };
    this.game = null; // the match as it was a moment ago
    this.claque = { from: 0, to: 0 };
    this.riding = 0;
    this.pleas = 0;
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
    // what changes slowly is worked out 340 times a second, not 44100 times: it halves the work
    const slowly = (n) => {
      for (const k of ['frequency', 'detune', 'Q', 'gain', 'pan']) if (n[k]) n[k].automationRate = 'k-rate';
      return n;
    };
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
    // whatever is sent to `wet` rings in the open city, or, while one is in one of the great halls, in its vault
    this.wet = g(1);
    this.outside = { conv: ctx.createConvolver(), out: g(0.85, this.master), live: true, off: 0 };
    const buffer = ([l, r], rate) => {
      const b = ctx.createBuffer(2, l.length, rate);
      b.copyToChannel(l, 0);
      b.copyToChannel(r, 1);
      return b;
    };
    let big;
    for (const make = hall(ctx.sampleRate, 3.4, this.rand); !(big = make.next()).done;);
    this.outside.conv.buffer = buffer(big.value, ctx.sampleRate);
    this.wet.connect(this.outside.conv).connect(this.outside.out);
    this.air = noise(ctx, 5, this.rand);

    // the chord
    const wave = ctx.createPeriodicWave(new Float32Array(7), new Float32Array([0, 1, 0.34, 0.16, 0.07, 0.04, 0.02]));
    this.tone = slowly(ctx.createBiquadFilter());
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
        const o = slowly(ctx.createOscillator());
        o.setPeriodicWave(wave);
        o.frequency.value = f;
        o.detune.value = s * (2.2 + (i % 3));
        o.connect(swell);
        o.start();
        return o;
      });
      return { osc, level, side, step: 0, turn: 0 };
    });

    // two more rooms: the long echo of a great vault, and the short one under a bridge. Each works only while somebody is there to hear it
    const room = (v) => ({ in: g(1), conv: null, out: g(v), live: false, off: 0 });
    this.vault = room(0);
    this.under = room(0.9);
    this.wet.connect(this.vault.in);
    this.dry.connect((this.vault.all = g(0, this.vault.in)));
    this.dry.connect((this.under.all = g(0, this.under.in)));

    // things that sound all the time, each with its own loudness and side. Out of earshot they are unplugged, and cost nothing
    const spot = (name, wet = 0.35, far = 0) => {
      const side = ctx.createStereoPanner(),
        cut = ctx.createBiquadFilter(),
        level = g(0, cut);
      slowly(cut);
      cut.type = 'lowpass';
      cut.frequency.value = 18000;
      cut.Q.value = 0.3;
      cut.connect(side);
      const to = [this.dry, g(wet, this.wet)];
      if (far) to.push(g(far, this.vault.in)); // in the hall itself more of it goes to the vault
      return (this[name] = { in: level, level, cut: cut.frequency, side, to, live: false, off: 0 });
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
      const b = slowly(ctx.createBiquadFilter());
      b.type = type;
      b.frequency.value = f;
      b.Q.value = q;
      b.connect(to);
      return b;
    };
    // what takes long to make is made a little at a time while the city runs, first of all what is near
    this.stock = {};
    this.jobs = [];
    const later = (name, near, make, use, rate = VOICE) =>
        this.jobs.push({ name, near, make, use: (o) => use((this.stock[name] = buffer(o, rate))) }),
      seeded = (n) => rng(seed * 31 + n);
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
    const people = band('lowpass', 2600, 0.5, this.crowd.in);
    later('murmur', 'crowd', murmur(seeded(1)), (b) => loop(b, people));
    const sing = (type, hz, to, cents = 0) => {
      const o = slowly(ctx.createOscillator());
      if (type === 'reed') o.setPeriodicWave(wave);
      else o.type = type;
      o.frequency.value = hz;
      o.detune.value = cents;
      o.connect(to);
      o.start();
      return o;
    };
    const hum = (name, list, cut, beat, wet) => {
      const f = band('lowpass', cut, 2.5, spot(name, wet).in),
        lfo = ctx.createOscillator();
      lfo.frequency.value = beat;
      lfo.connect(g(cut * 0.45, f.frequency));
      lfo.start();
      for (const [hz, v] of list) sing('sawtooth', hz, g(v, f));
    };
    hum('gate', [[ROOT / 2, 0.5], [ROOT / 2 + 0.31, 0.5], [ROOT * 1.5, 0.18], [ROOT * S, 0.1]], 210, 0.11, 0.6); // prettier-ignore
    hum('portal', [[ROOT * 2, 0.3], [ROOT * 2 + 0.7, 0.3], [ROOT * 3, 0.2]], 420, 0.23, 0.6); // prettier-ignore
    // the Odeon: five desks of strings that hold the city's chord. The players of the tune join them note by note
    spot('hall', 0.6);
    const wood = band('lowpass', 1500, 0.5, band('highpass', 90, 0.5, this.hall.in));
    this.strings = [1, 2, 3, 4, 5].map((i) => {
      const bow = g(0, wood);
      return { i, bow, osc: [-7, 6].map((c) => sing('sawtooth', chord(0)[i].f, bow, c)) };
    });

    spot('bells', 0.45, 0.25);
    for (const k of ['high', 'low', 'harpers', 'harpists', 'horns']) spot(k, 0.3);

    // the Thermae's hall: water in the pool, and voices that the vault gives back for seconds
    spot('pool', 0.45, 0.5);
    this.bathers = g(0.5, this.pool.in);
    later('chat', 'pool', chat(seeded(2)), (b) => loop(b, band('lowpass', 2400, 0.5, this.bathers)));
    loop(this.air, band('bandpass', 420, 0.9, g(0.16, this.pool.in)), 0.4, 0.8);
    // the Basilica: one pleads, and the benches answer
    spot('court', 0.35, 0.25);
    this.benches = g(0.05, this.court.in);
    later('low', 'court', murmur(seeded(3)), (b) => loop(b, band('lowpass', 620, 0.6, this.benches), 0, 0.74));
    later('plea', 'court', plea(seeded(4)), () => {});
    // the Umbilicus: the cable hums from the ground to the ring, and the cars go by inside it
    hum('core', [[ROOT / 2, 0.16], [ROOT / 2 + 0.23, 0.16], [ROOT, 0.2], [ROOT * 1.5 + 0.4, 0.14], [ROOT * 2, 0.12]], 230, 0.07, 0.5); // prettier-ignore
    this.car = g(0, this.core.in);
    this.carTone = [1, 1.5].map((k) => ({ k, o: sing('reed', ROOT * 2 * k, this.car) }));
    loop(this.air, (this.carAir = band('bandpass', 500, 0.9, this.car)), 2.6);

    // the Eighty. A roar is throats, and under them the breath of the whole bowl
    spot('roar', 0.45);
    this.joy = g(0, this.roar.in);
    const bright = band('peaking', 1500, 0.7, g(0.62, this.joy)); // shouting is sharper than talk
    bright.gain.value = 7;
    later('cheer', 'roar', cheer(seeded(5)), (b) => loop(b, band('lowpass', 4200, 0.5, bright)));
    loop(this.air, band('bandpass', 800, 0.5, g(0.24, this.joy)), 1.1);
    loop(this.air, band('lowpass', 150, 0.6, g(0.4, this.joy)), 3.1);
    for (const [name, make] of [['gasp', gasp], ['claps', claps], ['moan', moan]]) later(name, 'roar', make(seeded(name.length)), () => {}); // prettier-ignore
    // the ball sings as it flies, and the slabs of the players hum: three at a time, the nearest
    spot('ball', 0.4);
    this.flight = sing('triangle', ROOT * 8, g(0.05, this.ball.in));
    loop(this.air, (this.hiss = band('bandpass', 1300, 2.2, g(0.5, this.ball.in))), 0.2);
    this.slabs = [0, 1, 2].map((i) => {
      spot('slab' + i, 0.12);
      const f = band('lowpass', 520, 0.8, this['slab' + i].in);
      return { name: 'slab' + i, who: -1, free: 0, osc: [-5, 6].map((c) => sing('sawtooth', ROOT * 2, g(0.3, f), c)) };
    });

    // the slab you ride: a hum on a note of the chord, and the air
    spot('hover', 0.12);
    this.hum = g(1, this.hover.in);
    const heart = ctx.createOscillator();
    heart.frequency.value = 0.9;
    heart.connect(g(0.12, this.hum.gain));
    heart.start();
    this.float = [[1, 0.5, -3], [1, 0.5, 4], [2, 0.16, 0], [3, 0.06, 2]].map(([k, v, c]) => ({ k, o: sing('reed', ROOT * 1.5 * k, g(v, this.hum), c) })); // prettier-ignore
    spot('draught', 0.08);
    this.stream = band('bandpass', 420, 0.5, this.draught.in);
    loop(this.air, this.stream, 2.9, 1.1);
    // the lake against the piers
    spot('lap', 0.15);
    this.swash = [
      [520, 1.4, 0.9],
      [260, 0.3, 0.6],
    ].map(([f, from, rate], i) => {
      const level = g(0, this.lap.in),
        side = ctx.createStereoPanner();
      side.pan.value = i ? 0.45 : -0.45;
      side.connect(level);
      loop(this.air, band('bandpass', f, 0.8, side), from, rate);
      return level.gain;
    });
    const fit = (room) => (b) => {
      room.conv = ctx.createConvolver();
      room.conv.buffer = b;
      room.in.connect(room.conv).connect(room.out);
    };
    later('vault', 'pool', hall(ctx.sampleRate, 3, seeded(6), { bright: 0.5, dark: 0.06, soft: 0.03, full: 4.6 }), fit(this.vault), ctx.sampleRate);
    later('under', 'lap', hall(ctx.sampleRate, 0.8, seeded(7), { bright: 0.6, dark: 0.15, soft: 0.02, slaps: [[21, 0.7], [34, 0.6], [55, 0.45], [89, 0.3], [144, 0.15]] }), fit(this.under), ctx.sampleRate); // prettier-ignore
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
  /** Plug a sound in when it is to be heard, and pull it out when it has faded. */
  live(o, on, t, plug, pull) {
    if (on) {
      o.off = 0;
      if (!o.live) plug();
      o.live = true;
    } else if (o.live) {
      o.off = o.off || t + 2;
      if (t > o.off) {
        pull();
        o.live = false;
      }
    }
  }
  /** How loud a spot is and on which side, and how dull (through a wall, or from afar). */
  put(name, g, pan, t, slow = 0.16, cut = 0) {
    const o = this[name];
    this.live(o, g > 0, t, () => o.to.forEach((n) => o.side.connect(n)), () => o.side.disconnect()); // prettier-ignore
    if (!o.live) return;
    this.to(o.level.gain, g, t, slow);
    this.to(o.side.pan, clamp(pan, -1, 1), t, 0.12);
    if (cut) this.to(o.cut, cut, t, 0.3);
  }
  echo(room, all, on, t) {
    this.live(room, on, t, () => room.out.connect(this.master), () => room.out.disconnect()); // prettier-ignore
    this.to(room.all.gain, all, t, 0.5);
  }
  /** Work on what is still to be made, for a few thousandths of a second; longer where the updates come seldom. */
  craft(dt = 0.066) {
    if (!this.jobs.length) return;
    const near = (j) => this.near[j.near]?.g || 0;
    let j = this.jobs[0];
    for (const o of this.jobs) if (near(o) > near(j)) j = o;
    const end = performance.now() + clamp(dt, 0.066, 0.5) * (near(j) > 0.1 ? 75 : 45);
    while (performance.now() < end) {
      const o = j.make.next();
      if (!o.done) continue;
      this.jobs.splice(this.jobs.indexOf(j), 1);
      j.use(o.value);
      return;
    }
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

  /** Tell it how things stand: { w, hour, time, eye: [x, y, z], right: [x, z], lift, ride }. Called some fifteen times a second.
   *  ride: null, or { speed in m/s, bank in radians, inside: the hall one is in, or '' }. */
  update(q, t = this.ctx.currentTime) {
    const day = daylight(q.hour),
      apart = (clamp(q.w, -1, 1) + 1) / 2,
      was = this.was,
      dt = was ? max(1e-3, t - was.t) : 1,
      height = clamp((q.eye[1] - 8) / 1232, 0, 1),
      low = 1 - 0.75 * height;
    const ride = q.ride || null,
      room = ride?.inside || within(q.eye);
    this.riding += ((ride ? 1 : 0) - this.riding) * (1 - exp(-dt / 0.6));
    this.now = { ...q, day, apart, room, back: 1 - 0.22 * this.riding };
    if (this.start === null) this.start = t + 0.4;
    const bar = max(0, Math.floor((t - this.start) / BAR));
    if (bar !== this.step) {
      this.step = bar;
      this.turned = t;
    }
    this.up += ((q.lift ? height : 0) - this.up) * (1 - exp(-dt / 0.25)); // in the lift all the music rises with you
    this.near = {};
    for (const k in SOURCES) this.near[k] = heard(SOURCES[k], q.eye, q.right);
    if (room !== 'odeon') this.near.bells = heard({ ...SOURCES.bells, r: 55 }, q.eye, q.right); // of all the players only the bell is heard in the street
    let close = 0;
    for (const k in this.near) if (k !== 'roar' && k !== 'bells' && !(k === 'core' && q.lift)) close = max(close, this.near[k].g);
    const stage = (1 - 0.62 * min(1, 1.6 * close) - (q.lift ? 0.3 * height : 0)) * this.now.back; // the chord steps back for whatever is close
    this.voices.forEach((v, i) => {
      const loud = this.turn(v, i, t),
        { f, g } = chord(q.w, v.step)[i],
        thin = lerp(1, i / 5, 0.7 * this.up); // and leaves its bass behind
      for (const o of v.osc) this.to(o.frequency, f * 2 ** this.up, t, v.soft > t ? 0.4 : 0.09);
      this.to(v.level.gain, g * 0.068 * lerp(0.75, 1, day) * stage * thin * loud, t, loud ? 0.35 : 0.14);
      this.to(v.side.pan, (i % 2 ? 1 : -1) * min(1, i / 5) * lerp(0.1, 0.85, apart), t, 0.3);
    });
    this.to(this.tone.frequency, lerp(420, 1500, day) * lerp(0.7, 2.6, apart), t, 0.3);
    const open = !room || room === 'eighty' || room === 'arch';
    this.put('wind', lerp(0.05, 0.2, height) * lerp(0.75, 1, day) * (open ? 1 : 0.4), 0, t, 0.5);
    this.to(this.gust.frequency, 260 + 260 * height + 90 * sin(t * 0.21) + 60 * sin(t * 0.53), t, 0.5);
    this.put('stone', 0.3 * (1 - apart) ** 1.5 * low, 0, t, 0.3);
    const heat = this.arena(q, t),
      out = {
        hall: 'odeon',
        bells: 'odeon',
        high: 'odeon',
        low: 'odeon',
        harpers: 'odeon',
        harpists: 'odeon',
        horns: 'odeon',
        pool: 'thermae',
        court: 'basilica',
        core: 'umbilicus',
      }, // a wall lets through less, and only the low part
      much = {
        baths: room === 'thermae' ? 0.2 : 0.42,
        falls: 0.15,
        crowd: (room === 'eighty' ? 0.29 : 0.55) * lerp(1, 0.6, day) * lerp(0.7, 1.35, heat), // all round you it needs less
        portal: 0.42,
        hall: 0.78,
        bells: room === 'odeon' ? 1 : 0.3,
        harpers: 1,
        harpists: 1,
        horns: room === 'odeon' ? 0.6 : 0,
        high: room === 'odeon' ? 1 : 0,
        low: room === 'odeon' ? 1 : 0,
        gate: 0.6,
        pool: 0.5,
        court: 0.5,
        core: q.lift ? 0.06 : 0.32,
        roar: 0.52 * (room === 'eighty' || !(room in ECHO) ? 1 : 0.3),
      };
    for (const k in much) {
      const h = this.near[k],
        inside = out[k] === room,
        far = k === 'roar' ? lerp(600, 5000, h.g) : out[k] ? (inside ? 9000 : lerp(k === 'bells' ? 1500 : 500, k === 'bells' ? 2600 : 1700, h.g)) : 0;
      this.put(
        k,
        h.g < (k === 'roar' ? 0.02 : out[k] ? 0.012 : 0.004) ? 0 : h.g * much[k] * (out[k] && !inside ? 0.7 : 1),
        h.pan * (inside ? 0.45 : 1),
        t,
        0.16,
        far,
      );
    }
    this.rooms(q, t, room);
    this.board(q, t, ride, was, height);
    // a moment's speed is jumpy, so the climb is an average over a third of a second
    const up = was ? abs(q.eye[1] - was.eye[1]) / dt : 0;
    this.climb += (min(up, 400) - this.climb) * (1 - exp(-dt / 0.33));
    const go = q.lift ? clamp(this.climb / 60, 0, 1) : 0;
    this.put('cable', q.lift ? 0.015 + 0.075 * go : 0, 0, t, 0.25);
    // nothing is told to a sound that is unplugged: it would keep every word until it is plugged in again
    if (this.cable.live) {
      for (const { o, k } of this.rise) this.to(o.frequency, ROOT * 2 * k * 8 ** height, t, 0.12);
      this.to(this.rush.frequency, 420 + 1500 * height, t, 0.2);
    }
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
    this.craft(dt);
  }
  /** What is lived indoors, and what the walls do with it. */
  rooms(q, t, room) {
    const { hall: od, pool, court, core } = this.near,
      lake = heard({ p: [q.eye[0], LACUS_Y, q.eye[2]], r: 22 }, q.eye, q.right).g;
    this.near.lap = { g: lake, pan: 0 };
    const all = ECHO[room] || 0,
      hall = all > 0 && !!this.vault.conv,
      free = this.outside;
    this.echo(this.vault, all, hall, t);
    this.live(free, !hall, t, () => free.out.connect(this.master), () => free.out.disconnect()); // prettier-ignore
    this.to(free.out.gain, hall ? 0 : room === 'arch' || room === 'castellum' ? 1.3 : 0.85, t, 0.4);
    this.to(this.vault.out.gain, hall ? 0.9 : 0, t, 0.4);
    this.echo(this.under, room === 'water' ? 0.5 * lake : 0, room === 'water', t);
    if (od.g > 0.012)
      for (const { i, bow, osc } of this.strings) {
        const { f } = chord(q.w, this.step)[i];
        for (const o of osc) this.to(o.frequency, f, t, 0.08);
        // a new stroke of the bow for each chord
        const s = (t - this.start) % BAR;
        this.to(
          bow.gain,
          s < 0 ? 0 : [0.05, 0.042, 0.038, 0.032, 0.026][i - 1] * lerp(0.25, 1, min(1, s / 2.2)) * (s > BAR - 0.35 ? 0.3 : 1),
          t,
          0.22,
        );
      }
    if (core.g > 0.012) {
      const d = carAway(q.time, q.eye[1]);
      this.to(this.car.gain, 0.16 / (1 + (d / 26) ** 2), t, 0.1);
      this.to(this.carAir.frequency, 300 + 500 / (1 + (d / 20) ** 2), t, 0.1);
    }
    this.put('lap', lake < 0.02 ? 0 : 0.9 * lake, 0, t, 0.3);
    if (this.lap.live)
      this.swash.forEach((p, i) => this.to(p, 0.12 + 0.38 * max(0, sin(t * (1.9 - 0.7 * i) + 1.3 * sin(t * 0.43 + i))) ** 2, t, 0.1));
  }
  /** Riding: the hum of the slab, and the air. A chime when one steps on, and the same backwards when one steps off. */
  board(q, t, ride, was, height) {
    if (was && !!ride !== !!this.rode) this.chime(t, !!ride);
    this.rode = ride;
    const { up, hum, air } = hover(ride?.speed || 0),
      bank = clamp(ride?.bank || 0, -0.8, 0.8),
      f = chord(q.w, this.step)[1].f;
    this.put('hover', ride ? 0.075 * hum : 0, 0.25 * bank, t, ride ? 0.5 : 0.35);
    if (this.hover.live) for (const { k, o } of this.float) this.to(o.frequency, f * k * up * (1 + 0.03 * abs(bank)), t, 0.3);
    this.put('draught', ride && air > 0.01 ? 0.3 * air * (1 + 0.5 * abs(bank)) : 0, 0.8 * bank, t, 0.35);
    if (this.draught.live) this.to(this.stream.frequency, 300 + 700 * air + 60 * sin(t * 0.9) + 200 * height, t, 0.3);
  }
  /** The match. It is asked how it will stand in a moment, so that a sound can end exactly when the ball is gone. Gives how excited the bowl is. */
  arena(q, t) {
    const near = this.near.roar.g;
    if (near < 0.02) {
      this.game = null;
      this.put('ball', 0, 0, t);
      for (const s of this.slabs) this.put(s.name, 0, 0, t);
      return 0.4;
    }
    const m = this.match(q.time + LEAD),
      s = t + LEAD,
      heat = clamp(m.heat, 0, 1),
      was = this.game,
      dt = was ? q.time - was.time : 0,
      from = (p, r) => heard({ p: toWorld('e', p), r }, q.eye, q.right);
    this.to(this.joy.gain, 0.6 * roarAt(m.since - LEAD) + 0.3 * max(0, heat - 0.45) ** 1.5, t, 0.12);
    // the match reuses its answers, so what is to be kept is copied
    const { ball, since, holder } = m,
      there = from(ball.p, 24),
      seen = shown(ball.w, q.w),
      go = dt > 0 && dt < 1 ? hypot(...ball.p.map((x, i) => x - was.p[i])) / dt : 0;
    this.game = { time: q.time, w: q.w, seen, since, heat, p: [...ball.p], speed: go < 60 ? go : 0 };
    if (dt > 0 && dt < 1) {
      for (const [e, d] of between(this.told(), was.time + LEAD, q.time + LEAD)) this.happens(e, max(t, s - dt + d), e.p ? from(e.p, 24) : there);
      if (seen !== was.seen) this.slip(s, !seen, there);
      if (!seen && was.seen && q.w === was.w) this.aah(s + 0.12, 0.5); // if it was the visitor who moved the slice, nobody gasps
    }
    // from here on it is close by
    const fly = seen && holder < 0 ? clamp((this.game.speed - 5) / 18, 0, 1) : 0;
    this.put('ball', there.g * fly > 0.004 ? 0.3 * there.g * fly : 0, there.pan, s, 0.07);
    if (this.ball.live) {
      this.to(this.flight.frequency, ROOT * 8 * 2 ** (0.5 * fly), s, 0.1);
      this.to(this.hiss.frequency, 900 + 1100 * fly, s, 0.1);
    }
    const all = m.players.map((p, i) => ({ i, p, h: from(p.p, 8) })).sort((a, b) => b.h.g - a.h.g),
      best = all.slice(0, 3);
    for (const c of this.slabs) {
      let o = best.find((b) => b.i === c.who);
      if (!o && t > c.free) {
        o = best.find((b) => !this.slabs.some((x) => x.who === b.i)); // whoever has come nearer, once the last one has died away
        c.who = o ? o.i : -1;
        c.d = 0;
      }
      if (!o) {
        this.put(c.name, 0, 0, t, 0.08);
        continue;
      }
      c.free = t + 0.3;
      const [x, y, z] = toWorld('e', o.p.p),
        d = hypot(x - q.eye[0], y - q.eye[1], z - q.eye[2]),
        come = c.d && dt > 0 ? clamp((c.d - d) / dt, -25, 25) : 0;
      if (dt > 0 || !c.d) c.d = d;
      this.put(c.name, o.h.g > 0.02 ? 0.24 * o.h.g : 0, o.h.pan, t, 0.1);
      if (this[c.name].live) for (const n of c.osc) this.to(n.frequency, ROOT * (o.p.team ? 2 : 1.5) * (1 + come / 170), t, 0.12);
    }
    return heat;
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
    if (this.near.pool.g > 0.08) then('splash', () => 0.4 + wait(2.6));
    if (this.near.court.g > 0.05 && this.stock.plea) then('plead', () => PLEA + 4.2);
    if (this.near.lap.g > 0.05) then('glup', () => 0.15 + wait(0.8));
    if (this.near.hall.g > 0.05) {
      this.beats('harp', BEAT / 2, t, (s, k) => this.harp(s, k));
      if (this.now.room === 'odeon') this.beats('horns', 3 * BEAT, t, (s, k) => this.choir(s, k));
    }
    for (const k in PARTS) if (this[k].live) this.perform(k, t);
    if (this.near.roar.g > 0.02) {
      const { heat, since } = this.game;
      if (heat > 0.3 && since > 9) then('rally', () => 28 + 20 * r());
      this.beats('clap', BEAT / 4, t, (s, k) => this.clap(s, k));
    }
    if (!N.skiff) N.skiff = t + 6 + 10 * r();
    then('skiff', () => 16 + 22 * r() + (hour < 5 || hour > 22 ? 25 : 0));
  }

  /** Do something on every beat of a grid that starts with the tune, a little ahead. */
  beats(key, long, t, what) {
    let k = max(this.next[key], Math.ceil((t - this.start) / long), 0);
    for (; this.start + k * long < t + 0.4; k++) what(this.start + k * long, k);
    this.next[key] = k;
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
      if (this.near.hall.g > 0.05) this.desk(ROOT * 4 * pitch(list.n), at, list.beats * BEAT);
      if (round % 2) this.bell(f * 4, at, { g: 0.085 * this.now.back, fall: 3.6, side: 0.3 });
      else this.horn(f, at, list.beats * BEAT);
    }
  }

  // ---------------------------------------------------------------- single sounds
  /** Three horns a long way off: each note opens slowly and closes again. */
  horn(f, t, long) {
    const c = this.ctx,
      { day, eye, back } = this.now,
      b = c.createBiquadFilter(),
      a = c.createGain(),
      end = t + long + 1.6;
    b.type = 'lowpass';
    b.Q.value = 0.8;
    b.frequency.setValueAtTime(f * 1.2, t);
    b.frequency.linearRampToValueAtTime(f * lerp(3.6, 5.5, day), t + min(1.1, long * 0.45));
    b.frequency.setTargetAtTime(f * 1.4, t + long * 0.6, 0.6);
    a.gain.setValueAtTime(0, t);
    a.gain.linearRampToValueAtTime(HORN * (eye[1] > 700 ? 0.7 : 1) * back, t + 0.35);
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
  puff(t, { from, to = from, q = 1, g = 0.1, attack = 0.01, fall = 0.3, side = 0, wet = 0.5, type = 'bandpass', sweep = 0, into = null }) {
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
    const p = into || this.place(a, side, wet);
    if (into) a.connect(into);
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
  /** In the Odeon the violins have the tune, and the cellos have it an octave below. */
  desk(f, t, long) {
    const c = this.ctx,
      a = c.createGain(),
      shake = c.createOscillator(),
      deep = c.createGain(),
      end = t + long + 0.9;
    shake.frequency.value = 5.1;
    deep.gain.setValueAtTime(0, t);
    deep.gain.linearRampToValueAtTime(9, t + min(1, long * 0.6)); // the hand begins to tremble when the note is held
    shake.connect(deep);
    shake.start(t);
    shake.stop(end);
    a.gain.setValueAtTime(0, t);
    a.gain.linearRampToValueAtTime(0.05, t + 0.22);
    a.gain.linearRampToValueAtTime(0.065, t + max(0.3, long * 0.6));
    a.gain.setTargetAtTime(0, t + long * 0.95, 0.16);
    const b = c.createBiquadFilter();
    b.type = 'lowpass';
    b.Q.value = 0.6;
    b.frequency.setValueAtTime(900, t);
    b.frequency.linearRampToValueAtTime(2300, t + min(0.9, long * 0.5));
    b.connect(a).connect(this.hall.in);
    for (const [k, v, d] of [
      [1, 0.5, -8],
      [1, 0.5, 2],
      [1, 0.4, 9],
      [0.5, 0.45, -3],
      [0.5, 0.4, 5],
    ]) {
      // prettier-ignore
      const o = c.createOscillator();
      o.type = 'sawtooth';
      o.frequency.value = f * k;
      o.detune.value = d;
      deep.connect(o.detune);
      o.connect(this.gain(v, b));
      o.start(t);
      o.stop(end);
    }
  }
  /** The harp goes up and down the chord, two notes to a beat, and the double basses pluck its root. */
  harp(t, k) {
    const step = Math.floor((t - this.start + 0.01) / BAR),
      notes = chord(this.now.w, step),
      i = k % 12;
    // the harps answer each other across the orchestra
    this.strike(notes[[1, 3, 4, 5, 6, 7, 6, 5, 4, 5, 4, 3][i]].f * 2, t, {
      g: 0.09,
      fall: 1.7,
      attack: 0.004,
      type: 'triangle',
      to: this[k % 2 ? 'harpists' : 'harpers'].in,
    });
    if (!i || i === 6)
      this.strike(ROOT * pitch(CHORDS[mod(step, 8)][0]), t, { g: i ? 0.1 : 0.17, fall: 1.9, attack: 0.012, type: 'triangle', to: this.hall.in });
  }
  /** The horns hold the root and the fifth, and lean into it. */
  choir(t, k) {
    const n = CHORDS[mod(Math.floor((t - this.start + 0.01) / BAR), 8)][0];
    for (const [d, side] of [[0, -0.2], [7, 0.2]]) this.brass(ROOT * 2 * pitch(n + d), t, (k % 2 ? 2.4 : 2.8) * BEAT, side, { to: this.horns.in, g: k % 2 ? 0.07 : 0.1, attack: 0.5, bright: 3.4 }); // prettier-ignore
  }
  /** The strokes of one player, a little ahead: the same list that moves his arms. */
  perform(who, t) {
    const list = PARTS[who],
      long = ROUND * BEAT;
    let k = max(this.next[who], floor((t - this.start) / long) * list.length, 0);
    for (; ; k++) {
      const o = list[k % list.length],
        s = this.start + floor(k / list.length) * long + o.beat * BEAT;
      if (s > t + 0.4) break;
      if (s > t - 0.02) this[who === 'bells' ? 'tubular' : 'timpani'](max(s, t), o, who);
    }
    this.next[who] = k;
  }
  /** A tube of the chimes: the tap of the mallet, the note, a hum an octave under it, and the clang in between, each with its own long fall. Some start downwards, so that they do not all peak at once. */
  tubular(t, { tube, g }) {
    const to = this.bells.in,
      f = ROOT * 4 * pitch(TUBES[tube]);
    for (const [k, a, d] of [[0.5, 0.14, 6], [1, 0.5, 7], [1.004, -0.26, 7], [1.19, 0.1, 3], [1.5, -0.16, 4], [2, 0.5, 5.5], [2.006, 0.2, 5], [2.67, -0.15, 3], [3, -0.32, 3.4], [4.2, 0.14, 1.8]]) this.strike(f * k, t, { to, g: 0.27 * a * g, fall: d, attack: 0.003 }); // prettier-ignore
    this.puff(t, { into: to, from: 2600, to: 1500, q: 0.9, g: 0.26 * g, attack: 0.002, fall: 0.05 });
  }
  /** A kettledrum, tuned to the chord: the skin rings in its own ratios, and gives a little as it is hit. */
  timpani(t, { beat, g }, who) {
    const to = this[who].in,
      n = CHORDS[mod(floor(beat / 6), 8)][0],
      f = ROOT * (who === 'high' ? 2 : 1.5) * pitch(n);
    for (const [k, a, d] of [[1, 0.6, 2.6], [1.5, 0.34, 1.9], [1.99, 0.2, 1.3], [2.44, 0.12, 0.9], [2.9, 0.06, 0.6]]) this.strike(f * k, t, { to, g: 0.35 * a * g, fall: d, attack: 0.006, bend: 0.985 }); // prettier-ignore
    this.puff(t, { into: to, from: 420, to: 130, q: 0.7, g: 0.4 * g, attack: 0.008, fall: 0.1, type: 'lowpass' });
  }
  /** One of the ready-made sounds, once. */
  shot(name, t, { g = 1, rate = 1, from = 0, long, side = 0, to }) {
    if (!this.stock[name]) return;
    const s = this.ctx.createBufferSource(),
      p = this.ctx.createStereoPanner();
    s.buffer = this.stock[name];
    s.playbackRate.value = rate;
    p.pan.value = side;
    s.connect(this.gain(g, p));
    p.connect(to);
    if (long) s.start(t, from, long);
    else s.start(t, from);
  }
  /** Somebody goes into the pool, or an arm comes out of it. */
  splash(t) {
    const r = this.rand,
      big = r() ** 3,
      into = this.pool.in;
    this.puff(t, { into, from: lerp(1500, 700, big), to: 380, q: 0.7, g: lerp(0.16, 0.5, big), attack: 0.012, fall: lerp(0.25, 0.9, big) });
    for (let i = 0; i < 3 + 7 * big; i++) {
      const f = lerp(350, 1100, r());
      this.strike(f, t + 0.05 + 0.6 * r(), { to: into, g: 0.05 * lerp(0.4, 1, r()), fall: 0.09, attack: 0.003, bend: 1.6 });
    }
  }
  /** Water closes over an edge of stone. */
  glup(t) {
    const r = this.rand,
      f = lerp(190, 480, r());
    this.strike(f, t, { to: this.lap.in, g: 0.14 * lerp(0.3, 1, r()), fall: lerp(0.07, 0.16, r()), attack: 0.006, bend: lerp(1.3, 1.8, r()) });
  }
  /** A plea; the benches answer; and now and then the judge's staff comes down on the floor. */
  plead(t) {
    const k = this.pleas++;
    this.shot('plea', t, { g: 0.62, from: (k % 3) * PLEA, long: PLEA, side: -0.15, to: this.court.in });
    const b = this.benches.gain;
    b.setTargetAtTime(0.42, t + PLEA - 1.4, 0.5);
    b.setTargetAtTime(0.05, t + PLEA + 1.7, 0.6);
    if (k % 2) for (const s of [0, 0.62]) this.knock(t + PLEA + 1.8 + s);
  }
  knock(t) {
    const to = this.court.in;
    this.strike(128, t, { to, g: 0.5, fall: 0.3, attack: 0.002, bend: 0.7 });
    this.strike(347, t, { to, g: 0.16, fall: 0.12, attack: 0.001, type: 'triangle' });
    this.puff(t, { into: to, from: 900, q: 0.8, g: 0.35, attack: 0.001, fall: 0.05 });
  }
  /** Three notes up as you step on to the slab, three down as you leave it. */
  chime(t, on) {
    [0, 1, 3].forEach((n, i) => {
      const f = ladder(this.step, 3 + (on ? n : 3 - n));
      this.strike(f, t + i * 0.13, { g: 0.09, fall: 1.5, attack: 0.012, side: 0.3 * (i - 1), wet: 0.6 });
      this.strike(f * 2, t + i * 0.13, { g: 0.03, fall: 0.8, attack: 0.008, side: 0.3 * (i - 1), wet: 0.6 });
    });
    this.puff(t, { from: on ? 260 : 700, to: on ? 900 : 220, q: 0.9, g: 0.1, attack: 0.25, fall: 0.6, wet: 0.3 });
  }

  // ---------------------------------------------------------------- the match
  /** One line of the match's own report. */
  happens({ kind, team }, t, h) {
    if (kind === 'goal') return this.goal(t, team, h);
    if (kind === 'vanish' && this.now.w !== this.was.w) this.aah(t + 0.1, 0.5); // the visitor goes after the ball; the bowl stays and has lost it
    if (kind === 'shot') this.fling(t, 1, h);
    else if (kind === 'pass') this.fling(t, 0.5, h);
    else if (kind === 'throw-in')
      this.brass(ladder(this.step, 1), t, 0.9, 0); // on we go
    else if (kind === 'bounce' || kind === 'wall' || kind === 'rim') this.thud(t, kind === 'bounce' ? 0.5 : 1, h);
    else if (kind === 'catch' || kind === 'pick' || kind === 'touch' || kind === 'steal' || kind === 'intercept') this.grip(t, 0.6, h);
    else if (kind === 'save') this.grip(t, 1, h);
    if (kind === 'save' || kind === 'rim' || kind === 'wide') this.aah(t + 0.1, 0.8);
    if (kind === 'steal' || kind === 'intercept') this.aah(t + 0.15, 0.3);
  }
  /** Many people at once draw breath. */
  aah(t, g) {
    const { heat, since } = this.game;
    if (since < 8 || t < (this.gasped || 0) + 3.5) return; // they are still roaring, or have just done so
    this.gasped = t;
    this.shot('gasp', t, { g: g * lerp(0.6, 1.1, heat), rate: lerp(0.94, 1.06, this.rand()), to: this.roar.in });
  }
  /** The ball leaves a hand: the air tears, and a tone bends up. */
  fling(t, v, { g, pan }) {
    if (g < 0.03) return;
    const o = { side: pan, wet: 0.45 },
      f = ladder(this.step, 6);
    this.puff(t, { ...o, from: 420, to: lerp(1500, 2600, v), q: 1.1, g: 0.42 * g * lerp(0.4, 1, v), attack: 0.07, fall: 0.35, sweep: 0.22 });
    this.strike(f, t, { ...o, g: 0.1 * g, fall: 0.7, attack: 0.02, bend: lerp(1.25, 1.5, v), type: 'triangle' });
    this.strike(f * S, t + 0.02, { ...o, g: 0.035 * g, fall: 0.45, attack: 0.02, bend: lerp(1.25, 1.5, v) });
  }
  /** Hard light closes on it. */
  grip(t, v, { g, pan }) {
    if (g < 0.03) return;
    this.puff(t, { from: 900, to: 300, q: 0.9, g: 0.4 * v * g, attack: 0.003, fall: 0.09, side: pan, wet: 0.3 });
    this.strike(ladder(this.step, 3), t, { g: 0.1 * v * g, fall: 0.35, attack: 0.004, bend: 0.94, type: 'triangle', side: pan, wet: 0.4 });
  }
  /** It meets the floor or the wall. */
  thud(t, v, { g, pan }) {
    if (g < 0.03) return;
    this.strike(105, t, { g: 0.4 * v * g, fall: 0.35, attack: 0.004, bend: 0.6, side: pan, wet: 0.4 });
    this.strike(ladder(this.step, 6), t, { g: 0.05 * v * g, fall: 0.9, attack: 0.004, side: pan, wet: 0.6 });
  }
  /** Two tones slide into each other while the air is drawn in, and it stops as if cut off: the ball is out of our slice. Coming back is the same, turned round. */
  slip(t, gone, { g, pan }) {
    if (g < 0.02) return;
    const c = this.ctx,
      T = gone ? LEAD - 0.02 : 0.9,
      s = gone ? t - T : t,
      a = c.createGain(),
      b = c.createBiquadFilter(),
      air = c.createBufferSource();
    b.type = 'bandpass';
    b.Q.value = 1.6;
    b.frequency.setValueAtTime(gone ? 1900 : 170, s);
    b.frequency.exponentialRampToValueAtTime(gone ? 170 : 1900, s + T);
    const level = [0.004, 0.02, 0.08, 0.3, 1].map((v) => v * 0.5 * g);
    a.gain.setValueCurveAtTime(new Float32Array(gone ? [...level, 0] : [0, ...level.reverse()]), s, T);
    air.buffer = this.air;
    air.connect(this.gain(1.1, b));
    b.connect(a);
    air.start(s, this.rand() * 4);
    air.stop(s + T);
    for (const [f0, f1] of [
      [S * 2, 1],
      [S, 0.99],
    ]) {
      // prettier-ignore
      const o = c.createOscillator();
      o.type = 'triangle';
      o.frequency.setValueAtTime(ROOT * 2 * (gone ? f0 : f1), s);
      o.frequency.exponentialRampToValueAtTime(ROOT * 2 * (gone ? f1 : f0), s + T);
      o.connect(this.gain(0.32, a));
      o.start(s);
      o.stop(s + T);
    }
    this.place(a, pan, gone ? 0.15 : 0.6);
  }
  goal(t, team, { pan }) {
    const h = heard({ ...SOURCES.roar, r: 150 }, this.now.eye, this.now.right),
      home = team ? 0.35 : -0.35;
    // the hoop rings: a great bell with the city's own ratio in it
    for (const [k, a, d] of [[1, 0.6, 6], [1.006, 0.35, 6], [2, 0.8, 5], [2.008, 0.45, 5], [S, 0.45, 4], [4, 0.26, 2.6], [S * S, 0.1, 1.8]]) this.strike(ROOT * k, t, { g: 0.1 * a * h.g, fall: d, side: pan, attack: 0.008, wet: 0.6 }); // prettier-ignore
    CALLS[team ? 1 : 0].forEach(([n, at, long]) => this.brass(ladder(this.step, n + 1), t + 0.95 + at, long, home));
    this.shot('moan', t + 0.35, { g: 0.8, side: -home, to: this.roar.in });
    this.rally(t + 7.5);
  }
  /** Bone horns in the stands, close and proud, where those over the city are far away. */
  brass(f, t, long, side, { to = this.roar.in, g = 0.13, attack = 0.05, bright = 6 } = {}) {
    const c = this.ctx,
      b = c.createBiquadFilter(),
      a = c.createGain(),
      p = c.createStereoPanner();
    b.type = 'lowpass';
    b.Q.value = 0.7;
    b.frequency.setValueAtTime(f * 1.5, t);
    b.frequency.linearRampToValueAtTime(f * bright, t + attack + 0.04);
    b.frequency.setTargetAtTime(f * bright * 0.53, t + attack + 0.05, 0.3);
    a.gain.setValueAtTime(0, t);
    a.gain.linearRampToValueAtTime(g, t + attack);
    a.gain.setTargetAtTime(0, t + long * 0.9, 0.09);
    p.pan.value = side;
    b.connect(a).connect(p).connect(to);
    for (const [k, v, d] of [
      [1, 0.5, -9],
      [1, 0.5, 7],
      [0.5, 0.45, 0],
      [2, 0.12, 4],
    ]) {
      // prettier-ignore
      const o = c.createOscillator();
      o.type = 'sawtooth';
      o.frequency.value = f * k;
      o.detune.value = d;
      o.connect(this.gain(v, b));
      o.start(t);
      o.stop(t + long + 0.7);
    }
  }
  /** The bowl begins to clap: four rounds, from the next one on, on the beat of the city's own tune. */
  rally(t) {
    const round = 2 * BEAT,
      from = this.start + Math.ceil((t - this.start) / round) * round;
    if (t > this.claque.to) this.claque = { from, to: from + 4 * round };
  }
  clap(t, k) {
    const { from, to } = this.claque,
      i = k % CLAPS.length;
    if (t < from - 0.05 || t > to - 0.05 || !CLAPS[i]) return;
    const u = (t - from) / (to - from),
      g = min(1, 0.35 + 2.2 * u, 0.3 + 3 * (1 - u)); // some begin, all join in, and it falls apart
    this.shot('claps', t - 0.05, { g: 0.55 * g, rate: lerp(0.93, 1.05, this.rand()), to: this.roar.in });
    if (i % 4 === 0) this.strike(62, t, { to: this.roar.in, g: 0.28 * g, fall: 0.35, attack: 0.012, bend: 0.7 }); // and feet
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
      n = hypot(m[0], m[2]) || 1,
      r = c.rig.ride,
      a = this.ctx;
    this.play.update({
      w: c.w,
      hour: c.hour,
      time: c.time,
      eye: [m[12], m[13], m[14]],
      right: [m[0] / n, m[2] / n],
      lift: c.place === 'lift',
      ride: r?.at ? { speed: r.speed, bank: r.at.bank, inside: r.at.in } : null,
    });
    // what is heard now left here a moment ago. The players keep to what is heard
    if (!c.still && a.state === 'running') follow(a.currentTime - (a.outputLatency || a.baseLatency || 0) - this.play.start, c.time);
  }
}
