// The city's tune, and who in the Odeon strikes what on which beat. The sound (app/sound.js) and the arms of the players (indoors.js) both read it
// here, so that a mallet lands when its bell is heard. Plain numbers, no 3D library.
import { toWorld } from './layout.js';

const { asin, atan2, cos, floor, hypot, max, min, sin, PI } = Math,
  clamp = (x, a, b) => min(b, max(a, x)),
  smooth = (a, b, x) => {
    const u = clamp((x - a) / (b - a), 0, 1);
    return u * u * (3 - 2 * u);
  };
export const BEAT = 1.5; // seconds
/** The tune, a bar of six beats to a chord: [semitones above the D over the root, beats] */
// prettier-ignore
export const TUNE = [
  [[0, 3], [1, 1], [0, 2]],
  [[-1, 3], [-4, 3]],
  [[-5, 2], [0, 2], [3, 2]],
  [[5, 3], [3, 1], [1, 2]],
  [[0, 2], [5, 2], [8, 2]],
  [[8, 2], [3, 2], [-1, 2]],
  [[-1, 3], [2, 1], [-1, 2]],
  [[1, 2], [0, 4]],
];
export const ROUND = 6 * TUNE.length; // beats until it all comes again

/** Where the music is. shift: s by which it is ahead of the city's clock. With the sound off the players go on by the clock alone. */
export const MUSIC = { shift: 0 };
export const beatAt = (t) => (t + MUSIC.shift) / BEAT;
/** The music is at `at` seconds when the city's clock says `time`. The clock moves in frames, so small differences are only followed slowly. */
export function follow(at, time) {
  const d = at - time - MUSIC.shift;
  MUSIC.shift += Math.abs(d) > 0.15 ? d : d * 0.08;
}

// ------------------------------------------------------------------ the parts
/** The bars of the chimes, from the longest, in semitones like the tune. */
export const TUBES = [-5, -4, -1, 0, 1, 2, 3, 5, 7, 8, 12];
/** A tube in the frame of its stand: { x, y: where it is struck, h: its length }. */
export const tube = (i) => {
  const u = i / (TUBES.length - 1),
    h = 1.7 - 0.95 * u;
  return { x: -1.42 + 2.84 * u, y: max(1.36, 2.34 - h + 0.17), h };
};
/** Every stroke of a round, in order: { beat, hand: 0 left, 1 right, g: how hard, and tube for the bells }. `high` is tuned to the root, `low` to the fifth under it. */
export const PARTS = { bells: [], high: [], low: [] };
TUNE.forEach((bar, i) => {
  let beat = 6 * i;
  for (const [n, long] of bar) {
    PARTS.bells.push({ beat, g: beat % 6 ? 0.8 : 1, tube: TUBES.indexOf(n) });
    beat += long;
  }
  PARTS.high.push({ beat: 6 * i, g: 1 });
  PARTS.low.push({ beat: 6 * i + 3, g: 0.75 });
  if (i % 2)
    for (let k = 0; k < 8; k++) PARTS.low.push({ beat: 6 * i + 5 + k / 8, g: 0.2 + 0.06 * k }); // a roll into the next chord
  else PARTS.high.push({ beat: 6 * i + 5, g: 0.45 }, { beat: 6 * i + 5.5, g: 0.6 });
});
for (const k in PARTS) PARTS[k].forEach((s, i) => (s.hand = i % 2));
/** Where they stand in the Odeon, in the city's frame. */
export const STAND = {
  bells: toWorld('sw', [-10.57, 1.6, -8.27]),
  high: toWorld('sw', [10.29, 1.1, -8.97]),
  low: toWorld('sw', [10.85, 1.1, -7.57]),
};

// ------------------------------------------------------------------ the arms
const A = { last: null, next: null, since: 0, until: 0 };
/** The strokes before and after beat b, by one hand or by either (-1), and how many seconds ago and ahead they are. The answer is reused. */
export function strokes(list, b, hand = -1) {
  const u = b - ROUND * floor(b / ROUND);
  let last = null,
    next = null,
    first = null,
    end = null;
  for (const s of list) {
    if (hand >= 0 && s.hand !== hand) continue;
    first ??= s;
    end = s;
    if (s.beat <= u) last = s;
    else next ??= s;
  }
  A.last = last || end;
  A.next = next || first;
  A.since = (u - (last ? last.beat : end.beat - ROUND)) * BEAT;
  A.until = ((next ? next.beat : first.beat + ROUND) - u) * BEAT;
  return A;
}
/** How far a mallet is raised, 0 on the skin and 1 at the top: it springs back, waits half way, is drawn up and falls. In a roll it stays low. */
export const lift = (since, until) => {
  const gap = since + until;
  return (
    min(1, 0.12 + gap * 0.6) *
    smooth(0, min(0.4, gap * 0.5), since) *
    smooth(0, min(0.17, gap * 0.45), until) *
    (0.55 + 0.45 * smooth(0.8, 0.2, until))
  );
};
const Q = { a: 0, b: 0, z: 0 };
/** Turn an arm so that the end of its mallet comes to x and y. v: from the shoulder to that end when the arm is not turned; x, y as seen from the shoulder.
 *  Gives the turn about y (b), then about x (a, down is positive), and how far forward the end then is (z). The answer is reused. */
export function reach([vx, vy, vz], x, y) {
  const l = hypot(vx, vz);
  Q.b = asin(clamp(x / l, -0.9, 0.9)) - atan2(vx, vz);
  const z = cos(Q.b) * vz - sin(Q.b) * vx,
    r = hypot(vy, z),
    e = asin(clamp(y / r, -0.95, 0.95));
  Q.a = atan2(vy, z) - e;
  Q.z = r * cos(e);
  return Q;
}
const NEAR = 0.7, // the bell player goes this part of the way to a tube, and his arm does the rest
  P = { x: 0, z: 0 };
/** Where the bell player stands at beat b: { x along the chimes, z towards them }, seen from his place. arms: for each hand [shoulder, v] as in reach(). The answer is reused. */
export function bellman(b, arms, gap) {
  const { last, next, since, until } = strokes(PARTS.bells, b),
    all = since + until,
    f = smooth(0.12 * all, all - 0.25, since),
    at = (s) => {
      const T = tube(s.tube),
        [S, v] = arms[s.hand];
      P.x = NEAR * T.x;
      P.z = gap - S[2] - reach(v, T.x - P.x - S[0], T.y - S[1]).z;
      return P;
    };
  const { x, z } = at(last);
  at(next);
  P.x = x + (P.x - x) * f;
  P.z = z + (P.z - z) * f - 0.1 * smooth(0, 0.4, since) * smooth(0, 0.3, until); // he leans away between two strokes
  return P;
}
const R = { a: 0, b: 0 };
/** How the arm of the bell player is turned at beat b: { a, b } as in reach(). */
export function bellarm(b, hand, arms, gap) {
  const x0 = bellman(b, arms, gap).x,
    [S, v] = arms[hand],
    { last, next, since, until } = strokes(PARTS.bells, b, hand),
    f = smooth(0.3, max(0.4, since + until - 0.2), since),
    p = tube(last.tube),
    q = tube(next.tube),
    up = lift(since, until),
    o = reach(v, clamp(p.x + (q.x - p.x) * f - x0 - S[0], -0.62, 0.62), p.y + (q.y - p.y) * f - S[1]);
  R.a = o.a - 0.5 * up;
  R.b = o.b + (hand ? -0.22 : 0.22) * up;
  return R;
}
/** How far the arm of a drummer is turned about x at beat b. part: which drum; skin: how high it is, seen from the shoulder. */
export const drumarm = (b, part, hand, v, skin) => {
  const { since, until } = strokes(PARTS[part], b, hand);
  return reach(v, v[0], skin).a - 0.75 * lift(since, until);
};
/** A bow, a stick or a hand that goes to and fro and turns on the beat: 1 on one beat, -1 on the next. */
export const swing = (t, i = 0) => cos(beatAt(t) * PI + (i % 3) * 0.1);
