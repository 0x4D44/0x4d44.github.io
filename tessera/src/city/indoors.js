// The people inside the buildings, and the little furniture they need. Each hall has one scene, clear enough to be read in passing: a rehearsal in the
// Odeon, a hearing in the Basilica, a morning at the baths, travellers round the well of the Umbilicus, water-drawers at the Castellum, arrivals at the Arch.
// The hover tour (app/ride.js) goes lengthwise through the halls, so nobody and nothing stands within 2.6 m of its line; tools/test/folk.test.mjs measures that.
import { ngon, rect, oct, rng, lerp } from '../kit/solids.js';
import { SLOTS, slotMatrix, toWorld } from './plan.js';
import { person, limb, troop, jar, WALKERS, CHILD } from './folk.js';
import { way } from './life.js';
import { BEAT, bellarm, bellman, beatAt, drumarm, swing, tube as bellAt } from './beat.js';

const { sin, cos, PI, atan2, hypot, abs, floor } = Math,
  TAU = 2 * PI,
  deg = PI / 180;

// ------------------------------------------------------------------ who there is
const rod = (P, a, b, r, n = 6) => P.tube([a, b], ngon(n, r), {});
const SIT = { seat: 0.44 },
  LAP = { L: { to: [0.09, 0.02, 0.27], curl: 0.3, back: [0.2, 1, 0.2] }, R: { to: [-0.08, 0.03, 0.29], curl: 0.35, back: [-0.2, 1, 0.2] } };
/** A bar of hard light in the hand, or a sheet of it to write on. */
const bar = (P, a, b, w, color = 'rise', strength = 0.9) => P.use('glow', { color, strength }, () => rod(P, a, b, w, 4));

// Every one of them: { shape, far: which simple shape stands for them at a distance, parts: what moves by itself }
const parts = (o, list) =>
  list.map(([key, s, to, turn, more]) => {
    const l = limb(s, to, {
        body: o.body,
        k: o.k,
        sleeve: { girdled: 'short', tunic: 'short', towel: 'bare', bath: 'bare' }[o.dress] || 'wide',
        lit: o.lit,
        more,
      }),
      [x, y, z] = l.pivot;
    return { key, shape: l.shape(2), turn: (i, t, m) => (turn(i, t, m), m.setPosition(x, y, z)) };
  });
// a limb turned about x, or about z, and then about y
const nod = (m, a, b) =>
    m.set(cos(b), 0, sin(b), 0, sin(a) * sin(b), cos(a), -sin(a) * cos(b), 0, -cos(a) * sin(b), sin(a), cos(a) * cos(b), 0, 0, 0, 0, 1),
  roll = (m, a, b) =>
    m.set(cos(a) * cos(b), -sin(a), cos(a) * sin(b), 0, sin(a) * cos(b), cos(a), sin(a) * sin(b), 0, -sin(b), 0, cos(b), 0, 0, 0, 0, 1);
// The percussion strikes with the music, see beat.js. For each hand: the shoulder, and the way from there to the end of the mallet
const STRONG = { k: 1.06, body: { wide: 1.14, bow: 0.12 } };
export const MALLETS = [1, -1].map((s) => {
  const S = limb(s, {}, STRONG).pivot;
  return [S, [s * 0.1, 1.2, 0.88].map((v, c) => v * STRONG.k - S[c])];
});
/** From the place of the bell player to the face of the chimes, less half the end of a mallet; and the height of the middle of that end on a drum. */
export const BELLS = 0.98 - 0.045 - 0.053,
  SKIN = 1.03 + 0.05;
const mallets = (color, turn) =>
  [1, -1].map((s, h) => [
    'lr'[h],
    s,
    { to: [s * 0.16, 0.22, 0.42], curl: 1, back: [0, 1, 0] },
    (i, t, m) => turn(i, t, m, h),
    (P) => (
      rod(P, [s * 0.15, 1.17, 0.42], [s * 0.1, 1.2, 0.86], 0.011, 5),
      P.diamond({ h: 0.1, w: 0.1, d: 0.1, x: s * 0.1, y: 1.2, z: 0.88, mat: 'glow', color, strength: 0.8 })
    ),
  ]);
const who = (o, far = 'stand', moving = []) => {
  const off = Object.fromEntries(moving.map((p) => [p[1] > 0 ? 'L' : 'R', null]));
  // far = null: they have a simple shape of their own, since none of the others could be taken for them
  return { shape: person({ ...o, ...off })(2), far, plain: far ? null : person(o)(0), parts: parts(o, moving) };
};
const CAST = () => {
  const tube = (q, P, L, n = q > 1 ? 7 : 4) => {
      for (let i = 1; i < L.length; i++) {
        const [a, r0] = L[i - 1],
          [b, r1] = L[i],
          ring = ([, y, z], r, c) => ngon(n, r).map(([u, v]) => [a[0] + u, y + v * c, z - v * (1 - c) * 0.9]),
          R0 = ring(a, r0, 0.6),
          R1 = ring(b, r1, 0.6);
        for (let j = 0; j < n; j++) P.quad(R0[(j + 1) % n], R0[j], R1[j], R1[(j + 1) % n], { edge: 0.5 });
      }
    },
    horn = {
      lit: 0.6,
      seed: 41,
      tile: false,
      L: { to: [0.02, 0.6, 0.42], pole: [0.8, -0.6, 0], curl: 0.9 },
      R: { to: [-0.04, 0.53, 0.26], pole: [-0.8, -0.6, 0], curl: 0.9 },
      more: (P, B, q) => {
        // a long horn, held high; the bell looks at whoever listens, and the sound leaves it as a ring
        const L = [
          [[0, 1.58, 0.14], 0.016],
          [[0, 1.66, 0.5], 0.022],
          [[0, 1.86, 0.95], 0.034],
          [[0, 2.2, 1.28], 0.05],
          [[0, 2.62, 1.44], 0.085],
          [[0, 2.86, 1.58], 0.2],
          [[0, 2.88, 1.62], 0.23],
        ];
        tube(q, P, q > 1 ? L : L.filter((_, i) => i % 2 === 0));
        P.use('glow', { color: 'rise', strength: 0.75 }, () =>
          P.at({ p: [0, 2.85, 1.6], rx: 0.95 }, () => P.face(ngon(8, 0.17).map(([x, z]) => [x, 0, z]))),
        );
      },
    };
  const C = {
    toga: { shape: WALKERS[0](2), far: 'stand' },
    hood: { shape: WALKERS[1](2), far: 'hood' },
    girl: { shape: WALKERS[2](2), far: 'cross' },
    stout: { shape: WALKERS[3](2), far: 'stand' },
    child: { shape: CHILD(2), far: 'child' },
    // in talk: an open hand; arms folded; both hands out
    talk: who(
      { seed: 14, color: 'cross', cover: 'bun', R: { to: [-0.22, 0.24, 0.4], curl: 0.15, back: [-0.2, -1, 0.1] }, L: { to: [0.12, 0.08, 0.2] } },
      'cross',
    ),
    fold: who({
      dress: 'robe',
      seed: 16,
      color: 'stand',
      body: { wide: 1.04 },
      L: { to: [-0.04, 0.2, 0.2], curl: 0.5 },
      R: { to: [0.06, 0.15, 0.23], curl: 0.5 },
    }),
    plead: who({ lit: 0.6, seed: 18, color: 'rise', body: { bow: 0.08 }, L: { to: [0.44, 0.34, 0.3], curl: 0.12, back: [0.2, -1, 0] } }, 'plead', [
      ['arm', -1, { to: [-0.34, 0.42, 0.4], curl: 0.12, back: [-0.2, -1, 0] }, (i, t, m) => nod(m, -0.16 + 0.24 * sin(t * 1.1), 0.2 * sin(t * 0.7))],
    ]),
    accuse: who(
      {
        lit: 0.6,
        dress: 'cloak',
        cover: 'cap',
        color: 'watch',
        seed: 19,
        body: { bow: 0.06 },
        R: { to: [-0.2, 0.44, 0.52], curl: 0.5, back: [0, 1, 0] },
        L: { to: [0.2, 0.05, 0.16], curl: 0.9 },
      },
      'plead',
    ),
    accused: who({
      lit: 0.6,
      dress: 'robe',
      color: 'rose',
      seed: 22,
      nod: 0.42,
      body: { bow: 0.12, wide: 0.92 },
      L: { to: [0.035, -0.02, 0.22], curl: 0.5 },
      R: { to: [-0.035, -0.02, 0.22], curl: 0.5 },
      more: (P) =>
        P.use('glow', { color: 'watch', strength: 0.9 }, () =>
          P.tube(
            ngon(10, 0.075).map(([x, z]) => [x, 0.93, 0.21 + z * 0.8]),
            ngon(3, 0.007),
            { closed: true },
          ),
        ),
    }),
    judge: who(
      {
        lit: 0.6,
        color: 'watch',
        cover: 'crown',
        seed: 24,
        k: 1.12,
        tile: false,
        body: { ...SIT, wide: 1.12 },
        mantle: { low: [0.3, 0.1], both: true },
        L: { to: [0.29, 0.1, 0.26], pole: [0.5, -0.5, -0.4], curl: 0.6, back: [0.2, 1, 0] },
        R: { to: [-0.29, 0.1, 0.26], pole: [-0.5, -0.5, -0.4], curl: 0.6, back: [-0.2, 1, 0] },
      },
      'sit',
    ),
    scribe: who(
      {
        lit: 0.6,
        color: 'cross',
        dress: 'girdled',
        seed: 26,
        tile: false,
        nod: 0.3,
        body: { ...SIT, bow: 0.16 },
        L: { to: [0.16, 0.16, 0.34], curl: 0.2, back: [0, 1, 0] },
      },
      'sit',
      [
        [
          'arm',
          -1,
          { to: [-0.1, 0.19, 0.36], curl: 0.8, back: [0, 1, 0] },
          (i, t, m) => m.makeRotationY(0.07 * sin(t * 2.1 + i) + 0.05 * sin(t * 7 + i)),
          (P) => bar(P, [-0.1, 0.72, 0.45], [-0.12, 0.92, 0.42], 0.006, 'cross'),
        ],
      ],
    ),
    sit: who({ seed: 28, tile: false, body: SIT, ...LAP }, 'sit'),
    sitgirl: who(
      {
        dress: 'girdled',
        cover: 'bun',
        color: 'cross',
        seed: 29,
        k: 0.96,
        tile: false,
        nod: 0.05,
        body: { ...SIT, bow: 0.12, wide: 0.9 },
        L: LAP.L,
        R: { to: [0.0, 0.42, 0.18], pole: [-0.3, -1, 0.1], curl: 0.9 },
      },
      'sit',
    ),
    sithood: who(
      {
        dress: 'robe',
        color: 'watch',
        seed: 30,
        tile: false,
        turn: 0.3,
        body: { ...SIT, wide: 1.06, belly: 0.02 },
        L: { to: [-0.05, 0.16, 0.22], curl: 0.4 },
        R: { to: [0.05, 0.13, 0.25], curl: 0.4 },
      },
      'sit',
    ),
    // the rehearsal
    viol: who(
      {
        lit: 0.6,
        dress: 'girdled',
        color: 'stand',
        seed: 33,
        tile: false,
        turn: 0.25,
        nod: 0.12,
        body: { ...SIT, bow: 0.06, wide: 0.95 },
        L: { to: [0.11, 0.5, 0.33], pole: [0.8, -0.5, 0], curl: 0.8, back: [0.9, 0, 0.5], point: [-0.9, 0.1, 0.4] },
      },
      null,
      [
        [
          'bow',
          -1,
          { to: [-0.3, 0.17, 0.4], pole: [-0.8, 0.1, -0.2], curl: 0.8, back: [-0.2, 1, 0.3], point: [0.5, -0.3, 0.8] },
          (i, t, m) => roll(m, 0.03 * swing(t, i), 0.19 * swing(t, i)),
          (P) => bar(P, [-0.4, 0.68, 0.46], [0.42, 0.72, 0.56], 0.007),
        ],
      ],
    ),
    harp: who(
      {
        lit: 0.6,
        seed: 35,
        color: 'cross',
        cover: 'bun',
        tile: false,
        turn: -0.2,
        body: { bow: 0.05, wide: 0.9 },
        L: { to: [0.13, 0.36, 0.42], curl: 0.5, back: [0.9, 0.2, 0] },
      },
      'cross',
      [
        [
          'hand',
          -1,
          { to: [-0.1, 0.42, 0.43], curl: 0.5, back: [-0.9, 0.2, 0] },
          (i, t, m) => m.makeRotationX(0.14 * cos(TAU * (beatAt(t) - (i < 2 ? 0 : 0.5))) + 0.06 * sin(t * 0.9)), // the two sides pluck in turn
        ],
      ],
    ),
    flute: who(
      {
        lit: 0.6,
        dress: 'tunic',
        color: 'stand',
        seed: 36,
        tile: false,
        turn: -0.35,
        body: { tilt: -0.04 },
        L: { to: [-0.08, 0.5, 0.27], pole: [0.6, -0.8, 0], curl: 0.7, back: [0, 0.4, 1], point: [-0.6, 0.6, 0] },
        R: { to: [-0.4, 0.45, 0.13], pole: [-0.5, -0.9, 0], curl: 0.7, back: [0, 0.4, 1], point: [0.5, 0.7, 0] },
        more: (P) => {
          const p = (u) => [lerp(0.06, -0.62, u), lerp(1.6, 1.5, u), lerp(0.17, 0.13, u)];
          rod(P, p(0), p(1), 0.017);
          P.use('glow', { color: 'stand', strength: 0.9 }, () =>
            [0.4, 0.5, 0.6, 0.7, 0.8].forEach((u) =>
              P.diamond({ h: 0.02, w: 0.02, d: 0.02, x: p(u)[0], y: p(u)[1] + 0.018, z: p(u)[2], mat: 'glow', color: 'stand' }),
            ),
          );
        },
      },
      null,
    ),
    horn: { shape: person(horn)(2), far: 'horn' },
    drum: who(
      { lit: 0.6, dress: 'tunic', color: 'rise', seed: 38, tile: false, ...STRONG },
      'stand',
      mallets('rise', (i, t, m, h) => m.makeRotationX(drumarm(beatAt(t), i ? 'low' : 'high', h, MALLETS[h][1], SKIN - MALLETS[h][0][1]))),
    ),
    bell: who(
      { lit: 0.6, dress: 'tunic', color: 'rise', seed: 37, ...STRONG },
      'stand',
      mallets('rise', (i, t, m, h) => {
        const { a, b } = bellarm(beatAt(t), h, MALLETS, BELLS);
        nod(m, a, b);
      }),
    ),
    conduct: who({ lit: 0.6, dress: 'cloak', cover: 'cap', color: 'rise', seed: 39, tile: false, k: 1.04, body: { bow: 0.05 } }, null, [
      [
        'l',
        1,
        { to: [0.36, 0.44, 0.33], curl: 0.2, back: [0, 1, 0.1] },
        (i, t, m) => nod(m, -0.22 - 0.2 * sin((beatAt(t) * TAU) / 6), 0.12 * swing(t)),
      ],
      [
        'r',
        -1,
        { to: [-0.32, 0.4, 0.38], curl: 0.8, back: [0, 1, 0.1] },
        (i, t, m) => nod(m, -0.2 - 0.32 * abs(sin(beatAt(t) * PI)), 0.34 * swing(t)),
        (P) => bar(P, [-0.32, 1.36, 0.45], [-0.3, 1.52, 0.86], 0.006),
      ],
    ]),
    // the baths
    bathe: who(
      {
        lit: 0.56,
        dress: 'bath',
        cover: 'bun',
        color: 'stand',
        seed: 51,
        tile: false,
        body: { wide: 0.92 },
        L: { to: [0.46, 0.24, 0.2], curl: 0.15, back: [0, 1, 0] },
        R: { to: [-0.4, 0.24, 0.3], curl: 0.15, back: [0, 1, 0] },
      },
      'bath',
    ),
    soak: who(
      {
        lit: 0.56,
        dress: 'bath',
        cover: 'cap',
        color: 'stand',
        seed: 52,
        tile: false,
        nod: -0.12,
        body: { wide: 1.12, belly: 0.02 },
        L: { to: [0.1, 0.2, 0.22], curl: 0.3 },
        R: { to: [-0.08, 0.42, 0.24], pole: [-0.6, -0.6, 0], curl: 0.4 },
      },
      'bath',
    ),
    swim: who(
      {
        dress: 'bath',
        cover: 'cap',
        color: 'stand',
        seed: 53,
        tile: false,
        nod: -0.95,
        body: { bow: 1.36, wide: 1.05 },
        L: { to: [0.24, 0.66, 0.06], pole: [1, 0, 0], curl: 0.05 },
      },
      'none',
      [['arm', -1, { to: [-0.2, 0.9, 0.02], pole: [-1, 0, 0], curl: 0.05 }, (i, t, m) => m.makeRotationY(-0.9 * (0.5 - 0.5 * sin(t * 1.6 + i)))]],
    ),
    towel: who(
      {
        lit: 0.56,
        dress: 'towel',
        cover: 'bun',
        color: 'stand',
        seed: 54,
        body: { sway: 0.03, wide: 0.92 },
        R: { to: [-0.02, 0.27, 0.19], curl: 0.6 },
        L: { to: [0.24, -0.02, 0.08], pole: [0.4, -0.2, -0.8] },
      },
      null,
    ),
    towelman: who(
      {
        lit: 0.56,
        dress: 'towel',
        cover: 'cap',
        color: 'cross',
        seed: 55,
        body: { sway: -0.02, wide: 1.12 },
        mantle: { s0: 0.5, s1: 1.24 },
        L: { to: [0.18, 0.02, 0.16], curl: 0.7 },
        R: { to: [-0.3, 0.2, 0.34], curl: 0.2, back: [0, -1, 0] },
      },
      null,
    ),
    sittowel: who(
      {
        lit: 0.56,
        dress: 'towel',
        cover: 'bun',
        color: 'stand',
        seed: 56,
        tile: false,
        body: { ...SIT, bow: -0.06, wide: 0.92 },
        mantle: { s0: 0.5, s1: 1.62 },
        L: { to: [0.26, -0.02, -0.12], pole: [0.6, 0, -0.8], curl: 0.1 },
        R: LAP.R,
      },
      null,
    ),
    sittowelman: who(
      {
        lit: 0.56,
        dress: 'towel',
        cover: 'cap',
        color: 'cross',
        seed: 57,
        tile: false,
        nod: 0.12,
        body: { ...SIT, bow: 0.3, wide: 1.12 },
        mantle: { s0: 0.42, s1: 1.2 },
        L: { to: [0.13, 0.05, 0.36], curl: 0.4 },
        R: { to: [-0.13, 0.05, 0.36], curl: 0.4 },
      },
      null,
    ),
    prone: { far: 'prone', shape: prone(2) },
    rub: who({ lit: 0.56, dress: 'tunic', color: 'watch', seed: 58, tile: false, nod: 0.2, body: { bow: 0.42, wide: 1.08 } }, null, [
      ['l', 1, { to: [0.12, 0.17, 0.5], curl: 0.1, back: [0, 1, 0.3] }, (i, t, m) => nod(m, 0.09 * sin(t * 1.4 + i), 0.16 * sin(t * 0.7))],
      ['r', -1, { to: [-0.12, 0.17, 0.5], curl: 0.1, back: [0, 1, 0.3] }, (i, t, m) => nod(m, -0.09 * sin(t * 1.4 + i), 0.16 * sin(t * 0.7))],
    ]),
    // water, luggage, greetings
    carry: who(
      {
        dress: 'girdled',
        cover: 'bun',
        color: 'stand',
        seed: 61,
        k: 0.97,
        body: { wide: 0.9, tilt: 0.04 },
        R: { to: [-0.33, 0.66, 0.02], pole: [-1, 0.2, 0], curl: 0.4, back: [-1, 0, 0] },
        more: (P, B, q) => P.at({ p: [-0.215, 1.43, 0], rz: 0.12 }, () => jar(P, q)),
      },
      'carry',
    ),
    fill: who(
      {
        dress: 'tunic',
        color: 'stand',
        seed: 62,
        nod: 0.2,
        body: { bow: 0.34 },
        L: { to: [0.13, 0.13, 0.46], curl: 0.4, back: [1, 0, 0] },
        R: { to: [-0.13, 0.13, 0.46], curl: 0.4, back: [-1, 0, 0] },
        more: (P, B, q) => P.at({ p: [0, 0.75, 0.64], rx: -0.35 }, () => jar(P, q, 0.46)),
      },
      'carry',
    ),
    greet: who(
      {
        dress: 'girdled',
        color: 'rose',
        cover: 'bun',
        seed: 63,
        k: 0.97,
        body: { bow: 0.1, wide: 0.92 },
        L: { to: [0.28, 0.44, 0.42], curl: 0.15, back: [0.8, 0.4, 0] },
        R: { to: [-0.28, 0.4, 0.44], curl: 0.15, back: [-0.8, 0.4, 0] },
      },
      'plead',
    ),
    wave: who({ seed: 64, color: 'stand', L: { to: [0.18, 0.06, 0.16] } }, 'plead', [
      [
        'arm',
        -1,
        { to: [-0.34, 0.86, 0.14], pole: [-1, 0, 0], curl: 0.05, back: [0, 0, -1] },
        (i, t, m) => m.makeRotationZ(0.17 * sin(t * 3.4 + i * 2)),
      ],
    ]),
    lean: who(
      {
        dress: 'robe',
        color: 'cross',
        seed: 65,
        nod: 0.3,
        body: { bow: 0.4, sway: 0.03 },
        L: { to: [0.2, 0.06, 0.4], curl: 0.2, back: [0, 1, 0] },
        R: { to: [-0.16, 0.06, 0.42], curl: 0.2, back: [0, 1, 0] },
      },
      'cross',
    ),
    joy: who(
      {
        dress: 'tunic',
        color: 'rose',
        seed: 66,
        k: 0.62,
        body: { bow: 0.12 },
        L: { to: [0.36, 0.66, 0.16], curl: 0.1 },
        R: { to: [-0.38, 0.6, 0.2], curl: 0.1 },
      },
      'child',
    ),
  };
  // what they all are from afar
  const FAR = {
    stand: WALKERS[0](0),
    cross: WALKERS[2](0),
    hood: WALKERS[1](0),
    child: CHILD(0),
    plead: person({ seed: 1, color: 'rise', L: { to: [0.4, 0.4, 0.3] }, R: { to: [-0.34, 0.5, 0.36] } })(0),
    sit: person({ seed: 1, tile: false, body: SIT, ...LAP })(0),
    horn: person(horn)(0),
    bath: person({ dress: 'bath', tile: false, L: { to: [0.44, 0.24, 0.2] }, R: { to: [-0.4, 0.24, 0.3] } })(0),
    prone: prone(0),
    carry: person({
      dress: 'girdled',
      seed: 2,
      R: { to: [-0.33, 0.66, 0.02], pole: [-1, 0.2, 0] },
      more: (P, B, q) => P.at({ p: [-0.215, 1.43, 0] }, () => jar(P, q)),
    })(0),
  };
  FAR.none = FAR.bath;
  for (const k in C)
    if (C[k].plain) {
      C[k].far = k;
      FAR[k] = C[k].plain;
    }
  return { C, FAR };
};
/** Someone lies face down on a slab of y = 0, the head toward +z. */
const prone = (q) => (P) =>
  P.at({ p: [0, 0.15, -0.95], rx: PI / 2 }, () =>
    person({
      lit: 0.6,
      dress: 'towel',
      cover: 'cap',
      color: 'stand',
      seed: 59,
      tile: false,
      turn: 1.1,
      nod: -0.1,
      mantle: { s0: 0.55, s1: 1.12 },
      L: { to: [0.17, 0.62, 0.1], pole: [1, 0, 0], curl: 0.1 },
      R: { to: [-0.17, 0.6, 0.1], pole: [-1, 0, 0], curl: 0.1 },
    })(q)(P),
  );

// ------------------------------------------------------------------ furniture
const bench = (P) => {
  const b = P.detail ? 0.035 : 0;
  for (const x of [-1.25, 1.25]) P.block(0.44, 0.2, 0.44, { x, b });
  P.use('glow', { strength: 0.45 }, () => P.block(3.2, 0.03, 0.1, { y: 0.21 }));
  P.block(3.7, 0.2, 0.62, { y: 0.25, c: 0.12, b });
};
const stool = (P) => {
  P.prism(oct(0.17), 0.24, {});
  P.prism(oct(0.27), 0.16, { y: 0.28, b: P.detail ? 0.03 : 0 });
};
/** The bass of the city: one upright slab with a slot, and strings of light in the slot. It stands between the knees. */
const viol = (P) => {
  P.at({ p: [0, 0.12, 0.62], rx: -0.16 }, () => {
    P.block(0.34, 0.84, 0.075, { c: 0.025, b: 0.012, panel: P.detail ? { front: [{ m: 0.06, c: 0.05, d: 0.02, line: 0.4 }] } : null });
    P.block(0.05, 0.68, 0.045, { y: 0.88, b: 0.008 });
    P.block(0.16, 0.1, 0.07, { y: 1.6, c: 0.02, b: 0.012 });
    P.use('glow', { color: 'rise', strength: 0.5 }, () => {
      for (const x of [-0.021, -0.007, 0.007, 0.021]) P.block(0.0035, 1.46, 0.004, { x, y: 0.16, z: 0.052, b: 0 });
    });
    P.diamond({ h: 0.12, w: 0.05, d: 0.05, x: 0, y: -0.06, z: 0, mat: 'glow', color: 'rise', strength: 0.7 });
  });
};
/** A harp as high as a man: two canted fins, and between them a fan of light. */
const harp = (P) => {
  const fin = (x0, x1, y0, y1, w0, w1) => {
    const p = (x, y, w, z) => [x + w, y, z];
    P.hexa(
      [p(x0, y0, -w0, 0.05), p(x0, y0, w0, 0.05), p(x0, y0, w0, -0.05), p(x0, y0, -w0, -0.05)],
      [p(x1, y1, -w1, 0.03), p(x1, y1, w1, 0.03), p(x1, y1, w1, -0.03), p(x1, y1, -w1, -0.03)],
      { b: P.detail ? 0.012 : 0 },
    );
  };
  P.at({ p: [0, 0, 0.62], ry: PI / 2 }, () => {
    P.block(1.0, 0.16, 0.36, { x: 0.05, c: 0.08, b: 0.02 });
    fin(0.44, 0.66, 0.2, 2.35, 0.07, 0.03);
    fin(-0.34, 0.02, 0.2, 1.32, 0.09, 0.07);
    fin(0.04, 0.56, 1.38, 2.2, 0.06, 0.04);
    P.use('glow', { color: 'cross', strength: 0.8 }, () => {
      const n = P.detail ? 13 : 7;
      for (let i = 0; i < n; i++) {
        const u = (i + 0.5) / n,
          a = [lerp(-0.26, 0.0, u), lerp(0.36, 1.26, u)],
          b = [lerp(0.5, 0.62, u) - 0.03, lerp(0.62, 2.1, u)];
        P.quad([a[0], a[1] - 0.004, 0], [b[0], b[1] - 0.004, 0], [b[0], b[1] + 0.004, 0], [a[0], a[1] + 0.004, 0]);
        P.quad([a[0], a[1] + 0.004, -0.001], [b[0], b[1] + 0.004, -0.001], [b[0], b[1] - 0.004, -0.001], [a[0], a[1] - 0.004, -0.001]);
      }
    });
  });
};
/** A sheet of light to read from. */
const music = (P) => {
  P.use('light', { color: 'rise', strength: 0.75 }, () => {
    const q = [
      [-0.3, 0.98, 0],
      [0.3, 0.98, 0],
      [0.3, 1.32, 0.16],
      [-0.3, 1.32, 0.16],
    ];
    P.quad(...q, { edge: 0.7 });
  });
  P.use('glow', { color: 'rise', strength: 0.55 }, () => {
    for (let i = 0; i < 4; i++) {
      const y = 1.05 + i * 0.07,
        z = (y - 0.98) * 0.47;
      for (const s of [1, -1]) {
        const a = [-0.24, y, z - 0.004 * s],
          b = [0.24 - ((i * 7) % 3) * 0.07, y, z - 0.004 * s],
          c = [b[0], y + 0.014, b[2] + 0.006],
          d = [a[0], y + 0.014, a[2] + 0.006];
        s > 0 ? P.quad(a, b, c, d) : P.quad(b, a, d, c);
      }
    }
  });
  P.prism(oct(0.13), 0.05, { b: 0.01 });
  P.use('glow', { color: 'rise', strength: 0.4 }, () => P.block(0.012, 0.9, 0.012, { y: 0.06, b: 0 }));
};
/** Bars of stone that hang in the air and ring. */
const chimes = (P) => {
  for (const s of [1, -1]) P.block(0.2, 2.5, 0.34, { x: s * 1.75, taper: 0.03, c: 0.05, b: 0.03 });
  P.block(3.9, 0.2, 0.3, { y: 2.58, c: 0.06, b: 0.03 });
  for (let i = 0; i < 11; i++) {
    const { x, h } = bellAt(i);
    P.block(0.17, h, 0.09, { x, y: 2.34 - h, c: 0.03, b: 0.015 });
    P.use('glow', { color: 'rise', strength: 0.8 }, () => P.block(0.05, 0.12, 0.03, { x, y: 2.4 }));
  }
};
/** A drum: eight stones in a ring, and a skin of light on it. */
const drum = (P) => {
  const n = 8,
    r = 0.62;
  P.around(
    n,
    () => {
      const w = (R) => R * Math.tan(PI / n) - 0.012;
      P.hexa(
        [
          [-w(r), 0.42, 0],
          [w(r), 0.42, 0],
          [w(r - 0.13), 0.42, -0.13],
          [-w(r - 0.13), 0.42, -0.13],
        ],
        [
          [-w(r + 0.06), 1.06, 0.06],
          [w(r + 0.06), 1.06, 0.06],
          [w(r - 0.1), 1.06, -0.1],
          [-w(r - 0.1), 1.06, -0.1],
        ],
        { b: P.detail ? 0.02 : 0 },
      );
    },
    { r },
  );
  P.use('light', { color: 'rise', strength: 1 }, () =>
    P.face(
      ngon(8, r - 0.02).map(([x, z]) => [x, 1.03, z]),
      { edge: 0.6 },
    ),
  );
  P.prism(oct(0.34), 0.3, { b: 0.03 });
  P.use('glow', { color: 'rise', strength: 0.6 }, () => P.prism(oct(0.2), 0.12, { y: 0.32 }));
};
/** A desk with a tablet of light on it. */
const desk = (P) => {
  for (const x of [-0.62, 0.62]) P.block(0.16, 0.66, 0.5, { x, b: P.detail ? 0.025 : 0 });
  P.block(1.6, 0.1, 0.72, { y: 0.72, c: 0.1, b: P.detail ? 0.025 : 0 });
  P.use('light', { color: 'cross', strength: 1 }, () =>
    P.quad([-0.3, 0.85, 0.24], [0.36, 0.85, 0.24], [0.36, 0.9, -0.2], [-0.3, 0.9, -0.2], { edge: 0.8 }),
  );
  P.use('glow', { color: 'cross', strength: 0.6 }, () => {
    for (let i = 0; i < 5; i++)
      P.quad(
        [-0.24, 0.862 + i * 0.008, 0.18 - i * 0.075],
        [0.28 - ((i * 5) % 3) * 0.1, 0.862 + i * 0.008, 0.18 - i * 0.075],
        [0.28 - ((i * 5) % 3) * 0.1, 0.864 + i * 0.008, 0.163 - i * 0.075],
        [-0.24, 0.864 + i * 0.008, 0.163 - i * 0.075],
      );
  });
};
/** A judge's seat: a block, two arms, and a back that rises to a split point with an amber light in it: it can see you. */
const throne = (P) => {
  const b = P.detail ? 0.04 : 0;
  P.block(1.0, 0.48, 0.8, { z: 0.0, b, c: 0.08 });
  for (const s of [1, -1]) {
    P.block(0.2, 0.7, 0.72, { x: s * 0.62, z: 0.06, b, c: 0.05 });
    P.hexa(
      [
        [s > 0 ? 0.05 : -0.62, 0.55, -0.46],
        [s > 0 ? 0.62 : -0.05, 0.55, -0.46],
        [s > 0 ? 0.62 : -0.05, 0.55, -0.66],
        [s > 0 ? 0.05 : -0.62, 0.55, -0.66],
      ],
      [
        [s > 0 ? 0.05 : -0.42, s > 0 ? 2.5 : 2.5, -0.6],
        [s > 0 ? 0.42 : -0.05, 2.5, -0.6],
        [s > 0 ? 0.42 : -0.05, 2.5, -0.74],
        [s > 0 ? 0.05 : -0.42, 2.5, -0.74],
      ],
      { b },
    );
  }
  P.use('glow', { color: 'watch', strength: 0.55 }, () => P.block(0.05, 1.8, 0.04, { y: 0.6, z: -0.64 }));
  P.diamond({ h: 0.5, w: 0.2, d: 0.2, x: 0, y: 2.78, z: -0.68, mat: 'glow', color: 'watch', strength: 1 });
};
/** The evidence, as light: a bridge whose keystone is gone. The stone itself hangs over the plinth in front. */
const evidence = (P) => {
  const n = 9,
    r0 = 1.5,
    r1 = 2.05;
  P.use('holo', { color: 'stand', strength: 0.5 }, () => {
    for (let i = 0; i < n; i++) {
      if (i === (n - 1) / 2) continue;
      const a = (i / n) * PI + 0.03,
        b = ((i + 1) / n) * PI - 0.03,
        p = (r, t, z) => [cos(t) * r, sin(t) * r * 0.8, z];
      for (const z of [0.32, -0.32]) P.quad(p(r0, a, z), p(r1, a, z), p(r1, b, z), p(r0, b, z), { edge: 0.9 });
      P.quad(p(r1, a, 0.32), p(r1, a, -0.32), p(r1, b, -0.32), p(r1, b, 0.32), { edge: 0.5 });
      P.quad(p(r0, a, 0.32), p(r0, a, -0.32), p(r0, b, -0.32), p(r0, b, 0.32), { edge: 0.5 });
    }
    for (const s of [1, -1]) P.quad([s * 0.5, 1.66, 0.36], [s * 3, 1.66, 0.36], [s * 3, 1.66, -0.36], [s * 0.5, 1.66, -0.36], { edge: 0.8 });
  });
  P.use('holo', { color: 'rose', strength: 0.5 }, () => {
    const k = (x, y, z) => [x, y, z],
      q = [
        [-0.2, 1.16],
        [0.2, 1.16],
        [0.31, 1.68],
        [-0.31, 1.68],
      ];
    for (const z of [0.32, -0.32]) P.quad(...q.map(([x, y]) => k(x, y, z)), { edge: 1 });
  });
};
const chest = (w, h, d, color) => (P) => {
  const b = P.detail ? 0.03 : 0;
  P.block(w, h * 0.62, d, { c: 0.05, b });
  P.use('glow', { color, strength: 0.6 }, () => P.block(w - 0.08, 0.05, d - 0.08, { y: h * 0.62 + 0.005 }));
  P.block(w, h * 0.38 - 0.06, d, { y: h * 0.62 + 0.06, c: 0.05, b });
};
/** Luggage, on a small slab that hovers along behind its owner. */
const luggage = (k) => (P) => {
  P.use('glow', { color: 'stand', strength: 0.4 }, () => P.block(1.2, 0.03, 0.5, { y: 0.2 }));
  P.block(1.7, 0.12, 0.95, { y: 0.26, c: 0.14, b: P.detail ? 0.03 : 0 });
  const C = [
    [
      [0.95, 0.62, 0.6, 'cross'],
      [-0.25, 0.38, 0],
    ],
    [
      [0.5, 0.42, 0.5, 'watch'],
      [0.52, 0.38, 0.05],
    ],
    ...(k
      ? [
          [
            [0.6, 0.34, 0.42, 'rose'],
            [-0.2, 1.02, 0],
          ],
        ]
      : []),
  ];
  for (const [c, p] of C) P.at({ p, ry: p[0] * 0.3 }, () => chest(...c)(P));
};
/** Jars on a slab, waiting to be filled or taken home. */
const jars = (P) => {
  P.use('glow', { color: 'stand', strength: 0.4 }, () => P.block(1.4, 0.03, 0.6, { y: 0.2 }));
  P.block(2.1, 0.12, 1.1, { y: 0.26, c: 0.16, b: P.detail ? 0.03 : 0 });
  for (const [x, z, h] of [
    [-0.7, 0.2, 0.62],
    [-0.25, -0.22, 0.7],
    [0.2, 0.2, 0.56],
    [0.66, -0.12, 0.66],
  ])
    P.at({ p: [x, 0.38, z] }, () => jar(P, P.detail ? 2 : 0, h));
};
/** Where one is anointed. */
const couch = (P) => {
  const b = P.detail ? 0.04 : 0;
  for (const z of [-0.7, 0.7]) P.block(0.5, 0.5, 0.3, { z, b });
  P.use('glow', { strength: 0.6 }, () => P.block(0.3, 0.05, 1.7, { y: 0.52 }));
  P.block(0.86, 0.2, 2.2, { y: 0.58, c: 0.12, b });
};
/** A small table with oil and folded towels. */
const table = (P) => {
  P.prism(oct(0.2), 0.62, { b: 0.02 });
  P.prism(oct(0.42), 0.1, { y: 0.67, b: P.detail ? 0.025 : 0 });
  P.at({ p: [0.12, 0.77, 0.05] }, () => jar(P, P.detail ? 2 : 0, 0.3));
  P.use('light', { color: 'cross', strength: 1 }, () => P.block(0.3, 0.12, 0.2, { x: -0.16, y: 0.78, z: -0.05 }));
};

// ------------------------------------------------------------------ the scenes
/** Everybody indoors and where: { model: [{ p: [x, y, z] in the city's frame, face, k, stay, .. }] }. put into words: `at(model, x, y, z, face, more)`. */
export function scenes(A, place = () => {}) {
  const L = {},
    R = rng(77),
    hi = A.detail > 0;
  let slot = '';
  const at = (model, x, y, z, face, o = {}) => {
      if (!hi && !o.must && R() < 0.62) return;
      const f = { k: lerp(0.95, 1.05, R()), t0: R() * TAU, hash: R(), stay: 0.45, sway: 0.1, lean: 0.012, bob: 0, d: 0, ...o };
      f.slot = slot;
      f.p = toWorld(slot, [x, y, z]);
      f.face = face + SLOTS[slot].ry;
      (L[model] ||= []).push(f);
    },
    put = (key, shape, t) => place(slot, 'indoors.' + key, shape, t),
    to = (x, z, X, Z) => atan2(X - x, Z - z),
    pick = (a) => a[floor(R() * a.length)],
    /** People who stand together and look at each other. */
    group = (models, x, y, z, r = 0.62, o = {}) => {
      const h = R() * TAU;
      models.forEach((m, i) => {
        const a = h + (i * TAU) / models.length;
        at(m, x + sin(a) * r, y, z + cos(a) * r, a + PI + (R() - 0.5) * 0.4, { hash: h / TAU, ...o });
      });
    },
    ANY = ['toga', 'girl', 'stout', 'fold', 'hood', 'talk', 'toga', 'girl'],
    SEATED = ['sit', 'sitgirl', 'sithood', 'sit', 'sitgirl'],
    /** Benches on the south side of a nave, with people on them who look across. */
    audience = (share) => {
      for (const s of [1, -1])
        for (const x of [12.4, 17.4, 22.4])
          for (const [i, z] of [4.8, 6.6, 8.4].entries()) {
            put('bench', bench, { p: [s * x, 0.1, z] });
            for (const u of [-1.15, 0, 1.15])
              if (R() < share - 0.08 * i)
                at(pick(SEATED), s * x + u + (R() - 0.5) * 0.2, 0.1, z, to(s * x, z, 0, -7) + (R() - 0.5) * 0.3, { sway: 0.03, lean: 0.02 });
          }
      // on the stair that comes down from the front door: one step is a seat, the next the place for the feet
      for (const [i, X] of [
        [2, [-4.3, -3.4, 1.9, 2.9]],
        [4, [-3.2, 3.3, 4.2]],
        [6, [-4.4, -2.1, 2.4]],
      ])
        for (const x of X) at(pick(SEATED), x, 0.4 * i, 7.4 + i + 0.27, PI + x * 0.05, { sway: 0.03, lean: 0.02 });
      for (const [x, z] of [
        [10.4, 12.2],
        [-10.6, 12.6],
        [15.5, 12.4],
        [-19.4, 12],
      ])
        group([pick(ANY), pick(ANY), 'fold'].slice(0, 2 + (x > 12)), x, 0.1, z);
    };

  // ---- the Odeon: a rehearsal
  slot = 'sw';
  {
    const C = [0, -4],
      F = 0.24,
      spot = (a, r) => [C[0] + sin(a * deg) * r, C[1] - cos(a * deg) * r, -a * deg],
      play = { must: true, stay: 0.2, sway: 0.035, lean: 0.03, rate: PI / BEAT, t0: 0 },
      strict = { ...play, stay: 1, sway: 0, lean: 0, k: 1 };
    put('podium', (P) => P.prism(oct(0.9), 0.36, { b: 0.05 }), { p: [C[0], 0.1, C[1]] });
    at('conduct', C[0], 0.46, C[1], PI, { ...play, stay: 0, sway: 0.16 });
    const step = (r0, r1, y0, y1, n, a0, a1) => {
      for (let i = 0; i < n; i++) {
        const b0 = lerp(a0, a1, i / n) + 0.3,
          b1 = lerp(a0, a1, (i + 1) / n) - 0.35,
          p = (a, r, y) => {
            const [x, z] = spot(a, r);
            return [x, y, z];
          },
          q = (y) => [p(b0, r0, y), p(b1, r0, y), p(b1, r1, y), p(b0, r1, y)];
        place(slot, null, (P) => P.hexa(q(y0), q(y1), { b: hi ? 0.05 : 0, face: { bottom: { glow: 0.7 } } }));
      }
    };
    step(1.5, 5.6, 0.06, F, 6, -90, 90);
    step(5.75, 9.1, 0.06, F, 8, -84, 84);
    step(9.3, 11.9, 0.3, 0.72, 6, -56, 56);
    for (const a of [-78, -56, -34, -12, 12, 34, 56, 78]) {
      const [x, z, f] = spot(a, 4.3);
      put('stool', stool, { p: [x, F, z], ry: f });
      put('viol', viol, { p: [x, F, z], ry: f });
      at('viol', x, F, z, f, play);
    }
    for (const a of [-66, -45, 45, 66]) {
      const [x, z, f] = spot(a, 7.4);
      put('harp', harp, { p: [x, F, z], ry: f });
      at('harp', x, F, z, f, play);
    }
    for (const a of [-24, -8, 8, 24]) {
      const [x, z, f] = spot(a, 7.3),
        [u, v] = spot(a, 6.4);
      at('flute', x, F, z, f, play);
      put('music', music, { p: [u, F, v], ry: f + PI });
    }
    for (const a of [-49, -35, -21, -7, 7, 21, 35, 49]) {
      const [x, z, f] = spot(a, 10.5);
      at('horn', x, 0.72, z, f, play);
    }
    const [x, z, f] = spot(-68, 11.4),
      [u, v, g] = spot(68, 11.4);
    put('chimes', chimes, { p: [x, 0.1, z], ry: f });
    at('bell', x - sin(f) * 0.98, 0.1, z - cos(f) * 0.98, f, { ...strict, move: (t) => bellman(beatAt(t), MALLETS, BELLS) });
    for (const s of [-0.75, 0.75]) {
      put('drum', drum, { p: [u + cos(g) * s, 0.1, v - sin(g) * s], ry: g });
      at('drum', u + cos(g) * s - sin(g) * 0.88, 0.1, v - sin(g) * s - cos(g) * 0.88, g, strict);
    }
    audience(0.56);
    group(['talk', 'fold'], -33, 0.1, -7);
    group(['girl', 'toga', 'child'], 31, 0.1, 6.5);
    at('hood', -27, 0.1, 6.2, 2.4);
    group(['stout', 'talk'], 38, 0.1, -6.4);
  }

  // ---- the Basilica: a hearing
  slot = 'se';
  {
    const own = { must: true, stay: 0, sway: 0.03, lean: 0.01 };
    put('dais', (P) => {
      const b = hi ? 0.07 : 0;
      P.use('glow', { color: 'watch', strength: 0.35 }, () => P.block(15.4, 0.08, 5.6, { y: 0.1, z: -13.2 }));
      P.block(16.4, 0.36, 7.2, { y: 0.18, z: -13, c: 1.2, b });
      P.block(14.4, 0.4, 5.4, { y: 0.62, z: -13.4, c: 0.9, b, panel: hi ? { top: [{ m: 0.5, c: 0.6, d: 0.05, fret: 1.4, lit: 0.1 }] } : null });
    });
    for (const [x, s] of [
      [-4.2, 1],
      [0, 1.18],
      [4.2, 1],
    ]) {
      put('throne', throne, { p: [x, 1.02, -13.7], ry: -x * 0.05, s });
      at('judge', x, 1.02 + 0.03 * s, -13.68 + 0.1 * s, -x * 0.05, { ...own, k: s, sway: 0.02 });
    }
    put('floor', (P) => {
      for (const x of [-6, 0, 6]) P.block(5.85, 0.18, 5.4, { x, y: 0.04, z: -6.4, c: 0.5, b: hi ? 0.04 : 0 });
    });
    // the accused, in a ring of light
    put(
      'ring',
      (P) => {
        P.prism(oct(1.05), 0.16, { b: hi ? 0.04 : 0 });
        P.use('light', { color: 'watch', strength: 0.4 }, () => {
          const a = ngon(8, 1);
          a.forEach(([x, z], i) => {
            const [u, v] = a[(i + 1) % 8];
            P.quad([u, 0.2, v], [x, 0.2, z], [x, 1.15, z], [u, 1.15, v], { edge: [0.4, 0.4, 1, 1] });
          });
        });
      },
      { p: [0, 0.22, -5.2] },
    );
    at('accused', 0, 0.38, -5.2, PI, own);
    for (const s of [1, -1]) at('hood', s * 2, 0.22, -4.7, -s * 1.9, { ...own, k: 1.12 });
    at('plead', -4.4, 0.22, -6.8, to(-4.4, -6.8, 0, -13), { ...own, sway: 0.16, lean: 0.04 });
    at('accuse', 4.5, 0.22, -6.8, to(4.5, -6.8, 0, -5.2), { ...own, sway: 0.08, lean: 0.03 });
    at('fold', -5.7, 0.22, -5.4, to(-5.7, -5.4, 0, -10), own);
    at('toga', 6, 0.22, -5.6, to(6, -5.6, 0, -10), own);
    put(
      'plinth',
      (P) => {
        P.block(0.9, 0.9, 0.9, { c: 0.14, b: hi ? 0.04 : 0, taper: 0.04 });
        P.crystal({ h: 0.62, r: 0.2, n: 5, y: 1.2, color: 'rose', strength: 0.9, skew: 0.04 });
      },
      { p: [0, 0.22, -8.1] },
    );
    put('evidence', evidence, { p: [0, 3.1, -8.1] });
    for (const s of [1, -1])
      for (const z of [-7.8, -10.6]) {
        const f = -s * (PI / 2) - s * 0.2,
          x = s * 9.6;
        put('desk', desk, { p: [x + sin(f) * 0.62, 0.1, z + cos(f) * 0.62], ry: f + PI });
        put('stool', stool, { p: [x, 0.1, z], ry: f });
        at('scribe', x, 0.1, z, f, { ...own, sway: 0.01 });
      }
    for (const [m, x, z] of [
      ['talk', 13, -5.4],
      ['fold', 14.2, -5],
      ['girl', 15.2, -6.2],
      ['stout', 17, -5.2],
      ['toga', 13.6, -8.4],
      ['hood', 16, -9],
      ['child', 14.6, -7.2],
      ['girl', 19, -7],
      ['fold', 20.4, -5.6],
      ['toga', -13, -5.2],
      ['girl', -14.1, -5.8],
      ['talk', -15.6, -5],
      ['stout', -14, -8],
      ['fold', -17, -6.4],
      ['hood', -18.4, -5.2],
      ['girl', -16.4, -8.8],
      ['toga', -20.6, -6.8],
    ])
      at(m, x, 0.1, z, to(x, z, 0, -9), { sway: 0.07 });
    audience(0.66);
    group(['talk', 'stout', 'fold'], 33, 0.1, -6);
    group(['toga', 'talk'], -32, 0.1, 6.4);
    group(['hood', 'girl'], -37, 0.1, -7);
    at('accuse', 29, 0.1, 5.6, 2.2);
  }

  // ---- the Thermae: a morning at the baths. The water of the round pool stands at 4.1, its kerb at 4.46, the tread before it at 4.02
  slot = 'w';
  {
    const Y = 3.6,
      wet = { bob: 0.03, sway: 0.25, rate: 0.5, stay: 0.4 };
    for (const [m, x, z, f] of [
      ['bathe', 1.7, 3.7, 2.6],
      ['soak', 3.2, 4, -1.6],
      ['bathe', -2.6, 4.1, 1.9],
      ['soak', -3.9, 3.1, 1.2],
      ['bathe', -1.9, -3.6, 0.6],
      ['soak', 0.3, -4.4, 0.2],
      ['bathe', 3.3, -3.5, -0.7],
      ['bathe', 0.2, 4.7, 3],
      ['soak', -3.2, -3.9, 0.9],
      ['bathe', 1.6, -4.5, -0.4],
    ])
      at(m, x, 2.88, z, f, { ...wet, must: abs(x) < 3 });
    // on the kerb: facing outward with the feet on the tread, or with the feet in the water
    const kerb = (m, a, inward, o) => {
      const r = inward ? 6.15 : 6.75;
      at(m, sin(a) * r, inward ? 4.04 : 4.03, cos(a) * r, a + (inward ? PI : 0), { d: 0.3, sway: 0.04, stay: 0.4, ...o });
    };
    for (const [m, a, i] of [
      ['sittowel', 0.32, 1],
      ['sittowelman', 0.5, 1],
      ['sittowel', -0.42, 0],
      ['sittowelman', -0.62, 0],
      ['sittowel', 2.72, 1],
      ['sittowelman', 2.95, 0],
      ['sittowel', -2.62, 0],
      ['sittowelman', -2.85, 1],
      ['sittowel', 0.95, 0],
      ['sittowel', -0.98, 1],
    ])
      kerb(m, a, i);
    // two are anointed
    for (const [x, z, f] of [
      [-24, -5.4, 0.12],
      [27.5, -5.2, -0.1],
    ]) {
      put('couch', couch, { p: [x, Y, z], ry: PI / 2 + f });
      put('table', table, { p: [x + 1.7, Y, z - 1], ry: 1 });
      at('prone', x, Y + 0.78, z, PI / 2 + f, { sway: 0, lean: 0, must: true });
      at('rub', x - 0.05, Y, z - 0.93, 0, { sway: 0.03, lean: 0, k: 1, must: true });
    }
    put('couch', couch, { p: [-30.5, Y, 6], ry: PI / 2 - 0.2 });
    at('sittowelman', -30.5, Y + 0.34, 5.75, PI, { sway: 0.04 });
    at('towel', -29.2, Y, 4.4, -0.9);
    for (const [m, x, z] of [
      ['towel towelman', 12.4, 4.4],
      ['toga talk', 23, 4.8],
      ['towelman fold', 39, -4.6],
      ['towel towel towelman', -13.6, -4.8],
      ['girl stout', -43, 4.6],
      ['towelman towelman', -37, -4.8],
      ['towel child', 45, 4.6],
      ['toga towel', 14, -5.4],
      ['stout girl child', -53, -4.6],
    ])
      group(m.split(' '), x, Y, z, 0.6);
    at('carry', 17, Y, -5, 0.3);
    at('carry', -20, Y, 5.2, -1.4);
    // strollers between the columns
    for (const [x0, x1, z0, z1, n, f] of [
      [12, 52, 7.6, 11.6, 4, 1],
      [-52, -12, 7.6, 11.6, 4, -1],
      [12, 50, -11.6, -8.2, 3, 1],
      [-50, -14, -11.6, -8.6, 3, 1],
    ]) {
      const c = [
        [x0, z0],
        [x1, z0],
        [x1, z1],
        [x0, z1],
      ].map(([x, z]) => toWorld('w', [x, Y, z]));
      const W = way(f > 0 ? c : c.reverse(), { loop: true, round: 1.9 });
      for (let i = 0; i < n; i++)
        for (const s of [1, -1].slice(0, 1 + (i % 2)))
          at(pick(['towel', 'toga', 'towelman', 'girl', 'stout', 'talk']), 0, 0, 0, 0, {
            way: W,
            u: (i + 0.3 * f) / n,
            v: 0.75,
            lat: s * 0.45 * (i % 2),
            hash: i / n,
          });
    }
    // on the steps that go down into the great pool, and in it
    for (const [m, x, i] of [
      ['sittowel', -6.6, 4],
      ['sittowelman', -5.5, 4],
      ['sittowel', 7.4, 3],
      ['sit', 8.5, 4],
      ['sittowel', -31, 4],
      ['sittowelman', -36.5, 3],
      ['sittowel', -37.6, 3],
      ['sittowelman', 31.5, 4],
      ['sittowel', 38, 3],
      ['sitgirl', 39.2, 3],
    ])
      at(m, x, 0.8 + 0.4 * i, 36.4 - 0.86 * (i + 0.72), 0, { sway: 0.04 });
    for (const [m, x, z, f] of [
      ['bathe', -12, 41, 0.5],
      ['bathe', -13.4, 42.4, 2.3],
      ['soak', -28, 40, 1],
      ['bathe', -30, 41.4, 2],
      ['soak', 13, 40.4, 3],
      ['bathe', 27, 41, -1],
      ['bathe', 28.4, 42.2, -2.5],
      ['soak', 36, 44, 2],
      ['bathe', -38, 47, 1],
    ])
      at(m, x, 0.97 - 1.22, z, f, wet);
    for (const [x0, x1, z, f] of [
      [-50, -8, 50, 1],
      [8, 50, 48, -1],
      [8, 50, 54, 1],
      [-50, -8, 56, -1],
    ]) {
      const c = [
          [x0, z - 0.9],
          [x1, z - 0.9],
          [x1, z + 0.9],
          [x0, z + 0.9],
        ].map(([x, z]) => toWorld('w', [x, -0.13, z])),
        W = way(f > 0 ? c : c.reverse(), { loop: true, round: 0.9 });
      at('swim', 0, 0, 0, 0, { way: W, u: R(), v: 0.7, bob: 0.04, stay: 0.5 });
    }
    for (const s of [1, -1]) {
      group(['toga', 'talk'], s * 70, Y, 11.4);
      group(['towel', 'girl', 'towelman'], s * 84, Y, -5.6);
      group(['stout', 'fold'], s * 73.5, Y, -5);
    }
  }

  // ---- the Umbilicus: round the well, travellers wait for the lift. The floor inside the columns of light stands at 4.5, the ambulatory at 3.8
  slot = 'forum';
  {
    const on = (a, r) => [sin(a * deg) * r, cos(a * deg) * r],
      box = (k, a, r, y, ry) => {
        const [x, z] = on(a, r);
        put('luggage' + k, luggage(k), { p: [x, y, z], ry });
      },
      I = 4.5,
      O = 3.8,
      wait = { d: 0.06, stay: 0.3, sway: 0.08 };
    // a party of three with a child, who looks up
    for (const [m, a, r, f] of [
      ['hood', 206, 16.4, 206],
      ['girl', 202, 17.2, 230],
      ['child', 203, 16.2, 200],
      ['toga', 210, 17.4, 200],
      ['lean', 181, 12.75, 1],
      ['lean', 176, 12.75, -4],
      ['stout', 168, 14.4, 340],
      ['talk', 164.5, 15.2, 200],
      ['girl', 160, 14, 350],
      ['hood', 152, 14.4, 335],
      ['fold', 148, 15.2, 325],
      ['toga', 143, 14.2, 320],
      ['greet', 131, 17, 100],
      ['hood', 127.6, 17.1, 285],
      ['child', 129, 18, 60],
      ['stout', 116, 15.4, 300],
      ['talk', 112.4, 16.2, 330],
      ['wave', 104, 17.6, 70],
      ['girl', 98, 16.6, 90],
      ['lean', 121, 12.75, 301],
      ['hood', 40, 15.6, 220],
      ['talk', 44, 16.4, 250],
      ['toga', 330, 15, 150],
      ['girl', 326, 16, 120],
      ['fold', 283, 15.4, 105],
      ['girl', 192, 17.8, 20],
      ['stout', 195.2, 18, 330],
      ['talk', 193.4, 16.6, 200],
      ['hood', 22, 17.4, 210],
      ['girl', 25, 17, 190],
      ['fold', 23.4, 15.8, 20],
      ['fold', 236, 16.4, 60],
      ['stout', 232.6, 17, 80],
      ['stout', 262, 16.6, 80],
    ]) {
      const [x, z] = on(a, r);
      at(m, x, I, z, f * deg, m === 'lean' ? { ...wait, sway: 0.03 } : wait);
    }
    for (const [k, a, r, f] of [
      [1, 213.5, 16.4, 0.4],
      [0, 156, 15.6, 1.1],
      [1, 146, 16.8, 2],
      [1, 123.5, 18, 2.9],
      [0, 108.5, 14.6, 0.3],
      [1, 48.5, 15.8, 1],
      [0, 322, 15.2, 2.2],
    ])
      box(k, a, r, I, f);
    for (const [m, a, r, f] of [
      ['wave', 183, 34.6, 10],
      ['toga', 185, 35, 20],
      ['greet', 177.4, 35.4, 268],
      ['hood', 175.2, 35.4, 88],
      ['talk', 138, 35, 320],
      ['girl', 136.2, 35.6, 335],
      ['wave', 132, 34.6, 300],
    ]) {
      const [x, z] = on(a, r);
      at(m, x, O, z, f * deg, { stay: 0.3, sway: 0.08 });
    }
    box(1, 173, 35.6, O, 1.4);
    box(0, 141, 35.4, O, 0.6);
  }

  // ---- the Castellum: people draw water. Two steps at 0.44 and 0.96, the rim at 1.43
  slot = 'nw';
  {
    const jet = 64 / 12;
    for (const i of [-5, -3, -2, 1, 2, 4]) at('fill', i * jet + 0.05, 0.96, 21.95, PI, { d: 0.08, sway: 0.03, lean: 0.03, must: true });
    for (const [m, x] of [
      ['sitgirl', -23.6],
      ['sit', -22.5],
      ['sithood', -13.2],
      ['sitgirl', 8.2],
      ['sit', 9.3],
      ['sithood', 18.6],
    ])
      at(m, x, 0.98, 20.95, (R() - 0.5) * 0.5, { d: 0.06, sway: 0.05 });
    for (const [m, x, z, f] of [
      ['carry', -18, 27.6, 0.3],
      ['carry', -29.4, 31, -0.7],
      ['carry', 12, 29, 0.8],
      ['child', -7.2, 22.6, 2.9],
      ['joy', -8.1, 22.9, 2.7],
    ])
      at(m, x, z < 25 ? 0.96 : 0.06, z, f, { sway: 0.08 });
    for (const [x, z, f] of [
      [-12.4, 28.6, 0.5],
      [16.4, 28, -0.4],
      [-34, 28.6, 1.2],
    ])
      put('jars', jars, { p: [x, 0.05, z], ry: f });
    at('talk', -11.6, 0.06, 30.2, 3.4);
    at('stout', -13.4, 0.06, 30.2, 2.7);
    group(['girl', 'toga', 'fold'], -21, 0.06, 38.4, 0.7);
    group(['wave', 'child'], -40, 0.06, 37, 0.7);
    // children run round and round
    const W = way(
      ngon(8, 2.6).map(([x, z]) => toWorld('nw', [x - 27, 0.06, z + 35.5])),
      { loop: true, round: 1.2 },
    );
    for (const u of [0, 0.16, 0.38, 0.52, 0.8])
      at('joy', 0, 0, 0, 0, { way: W, u, v: 1.9, bob: 0.07, rate: 7, lean: 0.05, stay: 1, k: lerp(0.9, 1.1, R()) });
  }

  // ---- the Arch: people step out of the portal, and others have been waiting for them. The floor of the passage stands at 2.2
  slot = 's';
  {
    const o = { stay: 0.3 };
    for (const [m, x, z, f] of [
      ['hood', 4.3, 1.4, 0.1],
      ['girl', 5.5, 1.2, -0.1],
      ['greet', -4.6, 9.2, 2.2],
      ['hood', -3.95, 8.2, -0.9],
      ['joy', -5.3, 8, 0.8],
      ['wave', 6.2, 13.4, 3.5],
      ['toga', 7.4, 13, 3.3],
      ['child', 6.9, 12.2, 3.2],
      ['stout', -5.4, 1.7, 0.2],
      ['toga', 4.4, 20.6, -0.6],
      ['talk', 5.3, 21.4, -2.2],
      ['wave', -4.4, 17.4, 2.9],
      ['fold', -5.5, 17.8, 2.7],
      ['hood', -4.2, 23.6, 0.3],
      ['accuse', -7.4, 24, 0.9],
      ['girl', 9.2, 5.2, -0.4],
      // and on the other side those who are about to leave
      ['hood', 4.6, -7.4, PI],
      ['girl', 5.6, -6.8, PI + 0.3],
      ['talk', -4.7, -10.6, 2.6],
      ['stout', -5.4, -11.6, 0.6],
      ['toga', -4.2, -4.6, PI - 0.2],
      ['fold', 6.2, -15, PI + 1.2],
      ['wave', 5.2, -14.4, -1.9],
      ['child', 5.1, -8.2, PI],
    ])
      at(m, x, 2.2, z, f, o);
    for (const [k, x, z, f] of [
      [1, 5, -0.1 + 3.2, 0.1],
      [0, -6.4, 3.4, 0.2],
      [1, -6.2, 10.4, 1.2],
      [0, 6.6, 21.6, 0.5],
      [1, -5.9, 23, 2],
      [1, 6.8, -8.2, 0.2],
      [0, -6.4, -10.2, 1],
    ])
      put('luggage' + k, luggage(k), { p: [x, 2.2, z], ry: f });
  }
  return L;
}

/** Furniture stands in the light of those who use it. */
const lit = (shape) => (P) => P.style({ glow: 0.34, color: 'rise' }, () => shape(P));
const REACH = 260; // nobody sees farther than this into a house
export function build(A) {
  const { C, FAR } = CAST(),
    frames = {},
    L = scenes(A, (slot, key, shape, t) => A.at((frames[slot] ||= slotMatrix(slot)), () => (key ? A.place(key, lit(shape), t) : lit(shape)(A)))),
    far = {};
  const put =
    (F) =>
    (i, t, m, { w, night, eye }) => {
      const f = F[i];
      if (f.hash < night * (1 - f.stay)) return false;
      if (eye && hypot(f.p[0] - eye[0], f.p[2] - eye[2]) > REACH) return false;
      const a = t * (f.rate || 0.6 + 0.04 * f.t0) + f.t0,
        up = f.bob * sin(a * 1.3) + (f.d ? f.d * (w <= 0 ? w : w + 2.2 * w * w) : 0);
      let [x, y, z] = f.p,
        face = f.face;
      if (f.way) {
        const q = f.way.at(t * f.v + f.u * f.way.len);
        x = q[0] - q[4] * (f.lat || 0);
        y = q[1];
        z = q[2] + q[3] * (f.lat || 0);
        face = atan2(q[3], q[4]);
      } else face += f.sway * sin(a * 0.5);
      if (f.move) {
        const q = f.move(t);
        x += q.x * cos(face) + q.z * sin(face);
        z += q.z * cos(face) - q.x * sin(face);
      }
      // the matrix by hand: turned, a little bent forward and back, as one breathes
      const c = f.k * cos(face),
        s = f.k * sin(face),
        l = f.lean * sin(a);
      m.set(c, s * l, s, x, 0, f.k, 0, y + up, -s, c * l, c, z, 0, 0, 0, 1);
    };
  for (const k in L)
    (far[C[k].far] ||= []).push({ key: 'indoors.who.' + k, shape: C[k].shape, n: L[k].length, put: put(L[k]), parts: C[k].parts, room: 20 });
  // steam over the round pool: veils that rise, turn to whoever looks, and are gone
  if (A.detail) {
    const veil = (P) =>
        P.use('holo', { color: 'rise' }, () => {
          const n = 4,
            m = 5,
            p = (i, j) => [(i / n - 0.5) * 2 + 0.16 * sin(j * 1.9), j / m, 0.12 * sin(i * 2 + j)],
            s = (i, j) => 0.34 * sin((i / n) * PI) * sin((j / m) * PI) * (0.7 + 0.3 * cos(i * 2.3 + j * 1.7));
          for (let i = 0; i < n; i++)
            for (let j = 0; j < m; j++) {
              const q = [
                [i, j],
                [i + 1, j],
                [i + 1, j + 1],
                [i, j + 1],
              ];
              P.quad(...q.map((c) => p(...c)), { strength: q.map((c) => s(...c)) });
            }
        }),
      R = rng(5),
      V = Array.from({ length: 9 }, (_, i) => ({
        p: toWorld('w', [sin(i * 2.4) * (1 + 3.6 * R()), 4.1, cos(i * 2.4) * (1 + 3.6 * R())]),
        u: i / 9,
        T: 11 + 5 * R(),
      }));
    A.mover('indoors.steam', veil, V.length, (i, t, m, { eye }) => {
      const q = V[i],
        u = (t / q.T + q.u) % 1,
        g = sin(u * PI);
      if (eye && hypot(q.p[0] - eye[0], q.p[2] - eye[2]) > 90) return false;
      const a = eye ? atan2(eye[0] - q.p[0], eye[2] - q.p[2]) : i;
      m.makeRotationY(a).scale({ x: 0.6 + 1.3 * u, y: 1.1 + 2.4 * g, z: 1 });
      m.setPosition(q.p[0] + 0.6 * sin(t * 0.2 + i), q.p[1] + 0.05 + 2.8 * u * u, q.p[2]);
    });
  }
  for (const k in far) troop(A, 'indoors.far.' + k, FAR[k], far[k]);
}
