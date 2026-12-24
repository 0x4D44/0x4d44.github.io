// The hover tour: a slab of the paving lifts out and takes a visitor through the city, indoors and out. It steers itself; the visitor looks round.
// The route is a list of points in the frames of the buildings. Between them runs a smooth curve, and tools/test/ride.test.mjs flies it against the stones.
import { toWorld } from '../city/layout.js';

const { atan2, asin, cos, hypot, max, min, PI, sin } = Math,
  clamp = (x, a, b) => min(b, max(a, x)),
  mix = (a, b, t) => a + (b - a) * t,
  smooth = (a, b, x) => {
    const t = clamp((x - a) / (b - a), 0, 1);
    return t * t * (3 - 2 * t);
  },
  turn = (a, b) => ((((b - a) % (2 * PI)) + 3 * PI) % (2 * PI)) - PI,
  polar = (deg, r, y) => [r * sin((deg * PI) / 180), y, r * cos((deg * PI) / 180)];

export const EYE = 1.85; // the eye over the top of the slab
// Each leg: the frame, and points [x, y, z, speed in m/s, what else]. y is the top of the slab. look: where the eyes are led meanwhile (same frame);
// say: a line of the guide's, from here on; hour: the light from here on; in: the hall one is in, for the sound and the echo.
const F = 'forum';
export const LEGS = [
  [
    's',
    [0, 9, -190, 9, { hour: 7.6, say: 'arch', look: [0, 30, 0] }],
    [0, 7, -140, 14, { look: [0, 24, 0] }],
    [0, 3.4, -88, 11],
    [0, 2.6, -40, 9, { in: 'arch' }],
    [0, 2.7, 0, 9],
    [0, 2.7, 26, 9, { look: [0, 40, 386] }],
    [2, 2, 44, 9, { in: '' }],
    [18, 1.5, 61.5, 8.5],
    [40, 1.4, 65, 9, { say: 'street' }],
    [66, 1.6, 64, 10],
    [89, 2.4, 52, 12],
    [102, 5.4, 22, 12],
    [113.5, 9.9, 1, 12],
    [130, 7, -0.4, 13],
    [150, 6.6, -0.3, 13],
  ],
  [
    'sw',
    [-130, 5.4, 0, 12],
    [-113.5, 8.6, 0, 9.5, { say: 'odeon', hour: 8.2 }],
    [-94, 1.7, 0, 9],
    [-66, 0.7, 0, 7, { in: 'odeon' }],
    [-36, 0.7, 0, 4.6],
    [-13, 0.8, 0, 4, { look: [2, 1.5, -9] }],
    [0, 0.8, 0, 3.5, { look: [2, 1.5, -9] }],
    [10, 0.8, 0, 4, { look: [5, 1.5, -9] }],
    [36, 0.7, 0, 4.6],
    [66, 0.7, 0, 8, { in: '' }],
    [92, 1.6, 0, 10],
    [113.5, 9.2, 0, 11],
    [140, 6.4, 0, 13],
  ],
  [
    'w',
    [-140, 5, 0, 12, { say: 'thermae', hour: 9 }],
    [-113.5, 8.8, 0, 9],
    [-102, 5.2, 0, 8],
    [-90, 4.4, 0, 7, { in: 'thermae' }],
    [-50, 4.4, 0, 5],
    [0, 5.1, 0, 4.4],
    [50, 4.4, 0, 5],
    [90, 4.4, 0, 8],
    [101, 5.1, 0, 10, { in: '' }],
    [113.5, 9.2, 0, 11],
    [140, 7.4, 0, 13],
  ],
  [
    'nw',
    [-136, 4.4, 0, 12, { say: 'castellum', hour: 10 }],
    [-113.5, 8.8, 0.5, 10],
    [-98, 4.6, 14, 9, { look: [0, 14, -6] }],
    [-86, 2, 39, 8, { look: [0, 14, -6] }],
    [-64, 1.5, 48, 7, { look: [0, 14, -6], in: 'castellum' }],
    [-34, 1.4, 48, 5, { look: [0, 15, -8] }],
    [-10, 1.8, 53, 4.6, { look: [70, 12, 10] }],
    [2, 2.6, 66, 7],
    [0, 3, 86, 11, { in: '', say: 'umbilicus', hour: 12 }],
    [0, 3, 110, 14],
  ],
  [
    F,
    [...polar(-135, 200, 6), 15],
    [...polar(-135, 160, 5), 14],
    [...polar(-135, 110, 4), 13, { look: [0, 60, 0] }],
    [...polar(-135, 72, 5.6), 9, { look: [0, 46, 0] }],
    [...polar(-135, 52, 6), 7],
    [...polar(-136, 38, 5), 6, { in: 'umbilicus' }],
    [...polar(-146, 29, 5), 5],
    [...polar(-172, 26, 5), 4.6, { look: [0, 26, 0] }],
    [...polar(-215, 26, 5.1), 4.6, { look: [0, 40, 0] }],
    [...polar(-250, 26.5, 5), 5, { look: [0, 16, 0] }],
    [...polar(-268, 30.5, 5), 6],
    [...polar(-270, 40, 5), 8],
    [...polar(-270, 54, 5.8), 10, { in: '' }],
    [...polar(-270, 74, 4.4), 13, { say: 'dive' }],
    [104, 3.4, 13, 14],
    [126, 4, 36, 15],
    [146, 7, 48, 16],
    [164, 8.4, 57, 17],
    [182, -3, 66, 23],
    [198, -46, 82, 31, { hour: 14 }],
    [206, -104, 108, 34],
    [192, -140, 136, 31, { in: 'water' }],
    [160, -145.5, 160, 24],
    [126, -145, 192, 24],
    [112, -128, 236, 26, { in: '' }],
    [122, -84, 290, 26],
    [140, -36, 338, 22],
    [157, -1, 372, 16, { say: 'basilica', hour: 16.6 }],
  ],
  [
    'se',
    [134, 6, 1, 12],
    [113.5, 8.6, 0, 9.5],
    [94, 1.7, 0, 9],
    [66, 0.7, 0, 7, { in: 'basilica' }],
    [36, 0.7, 0, 4.6],
    [13, 0.8, 0, 4, { look: [-1, 1.6, -9] }],
    [0, 0.8, 0, 3.5, { look: [-1, 1.6, -9] }],
    [-10, 0.8, 0, 4, { look: [-5, 1.6, -9] }],
    [-36, 0.7, 0, 4.6],
    [-66, 0.7, 0, 8, { in: '' }],
    [-92, 1.6, 0, 10],
    [-113.5, 9.2, 0, 11],
    [-140, 6.4, 0, 13],
  ],
  [
    'e',
    [138, 4, 0, 12, { say: 'eighty', hour: 19 }],
    [113.5, 8.6, 0, 9.5],
    [97, 2.4, 0, 8],
    [84, 1.2, 0, 6.5, { in: 'eighty' }],
    [58, 1.2, 0, 6],
    [44, 1.4, 0, 5],
    [37, 2.2, 1, 4.6, { say: 'match', look: [0, 3, 0] }],
    [33.6, 4.2, 7, 4.6, { look: [0, 3, 0] }],
    [26, 7.4, 15.5, 4.6, { look: [-2, 2, 0] }],
    [14, 10, 23, 4, { look: [0, 1, 0] }],
    [2, 11, 27, 2.4, { look: [0, 1, 0] }],
    [0, 11, 27.6, 1, { look: [0, 1, 0] }],
  ],
];

// ---------------------------------------------------------------- the curve
const world = (k, p) => (k === F ? p : toWorld(k, p));
const NODES = LEGS.flatMap(([k, ...P]) => P.map(([x, y, z, v, o = {}]) => ({ p: world(k, [x, y, z]), v, ...o, look: o.look && world(k, o.look) })));
/** Catmull-Rom through four points at uneven distances (centripetal), so that it neither loops nor overshoots. */
function curve(a, b, c, d, t) {
  const k = (p, q) => max(1e-3, hypot(q[0] - p[0], q[1] - p[1], q[2] - p[2]) ** 0.5),
    t1 = k(a, b),
    t2 = t1 + k(b, c),
    t3 = t2 + k(c, d),
    u = mix(t1, t2, t);
  return [0, 1, 2].map((i) => {
    const A1 = ((t1 - u) * a[i] + u * b[i]) / t1,
      A2 = ((t2 - u) * b[i] + (u - t1) * c[i]) / (t2 - t1),
      A3 = ((t3 - u) * c[i] + (u - t2) * d[i]) / (t3 - t2),
      B1 = ((t2 - u) * A1 + u * A2) / t2,
      B2 = ((t3 - u) * A2 + (u - t1) * A3) / (t3 - t1);
    return ((t2 - u) * B1 + (u - t1) * B2) / (t2 - t1);
  });
}
// The whole way at equal steps of time: position, speed, heading, bank, where the eyes are led and how firmly
const STEP = 0.1;
export const WAY = (() => {
  const N = NODES,
    ghost = (i, j) => N[i].p.map((v, c) => 2 * v - N[j].p[c]),
    raw = [];
  for (let i = 0; i < N.length - 1; i++) {
    const a = i ? N[i - 1].p : ghost(0, 1),
      d = i < N.length - 2 ? N[i + 2].p : ghost(N.length - 1, N.length - 2),
      n = Math.ceil(hypot(...N[i + 1].p.map((v, c) => v - N[i].p[c])) / 0.5);
    for (let j = 0; j < n; j++) {
      const t = j / n;
      raw.push({ p: curve(a, N[i].p, N[i + 1].p, d, t), v: mix(N[i].v, N[i + 1].v, smooth(0, 1, t)), i, t });
    }
  }
  raw.push({ p: N.at(-1).p, v: N.at(-1).v, i: N.length - 2, t: 1 });
  let s = 0;
  raw[0].T = 0;
  raw[0].s = 0;
  for (let i = 1; i < raw.length; i++) {
    const d = hypot(...raw[i].p.map((v, c) => v - raw[i - 1].p[c]));
    raw[i].s = s += d;
    raw[i].T = raw[i - 1].T + d / ((raw[i].v + raw[i - 1].v) / 2);
  }
  const total = raw.at(-1).T,
    out = [];
  let j = 0;
  for (let t = 0; t <= total; t += STEP) {
    while (raw[j + 1].T < t && j < raw.length - 2) j++;
    const a = raw[j],
      b = raw[j + 1],
      f = clamp((t - a.T) / (b.T - a.T || 1), 0, 1);
    out.push({ p: a.p.map((v, c) => mix(v, b.p[c], f)), v: mix(a.v, b.v, f), i: a.i, f: mix(a.t, b.i === a.i ? b.t : 1, f) });
  }
  // a body has mass: its heading, its bank and its height follow softly
  const soften = (get, put, r, wrap = false) => {
    const V = out.map(get);
    if (wrap) for (let i = 1; i < V.length; i++) V[i] = V[i - 1] + turn(V[i - 1], V[i]);
    const S = [0];
    for (const v of V) S.push(S.at(-1) + v);
    const box = V.map((_, i) => {
      const a = max(0, i - r),
        b = min(V.length - 1, i + r);
      return (S[b + 1] - S[a]) / (b - a + 1);
    });
    out.forEach((q, i) => put(q, box[i]));
  };
  out.forEach((q, i) => {
    const a = out[max(0, i - 1)].p,
      b = out[min(out.length - 1, i + 1)].p,
      h = hypot(b[0] - a[0], b[2] - a[2]);
    q.yaw = h > 1e-4 ? atan2(b[0] - a[0], b[2] - a[2]) : i ? out[i - 1].yaw : 0; // the way the slab points
    q.climb = atan2(b[1] - a[1], max(h, 1e-4));
  });
  for (const r of [7, 5]) soften((q) => q.yaw, (q, v) => (q.yaw = v), r, true); // prettier-ignore
  for (const r of [9, 6]) soften((q) => q.climb, (q, v) => (q.climb = v), r); // prettier-ignore
  out.forEach((q, i) => {
    const d = turn(out[max(0, i - 1)].yaw, out[min(out.length - 1, i + 1)].yaw) / (2 * STEP);
    q.bank = clamp((d * q.v) / 9.8, -0.5, 0.5); // leans as far as the turn asks
  });
  for (const r of [8, 5]) soften((q) => q.bank, (q, v) => (q.bank = v), r); // prettier-ignore
  // where the eyes are led: ahead along the way, or to the thing worth seeing
  out.forEach((q) => {
    const e = [q.p[0], q.p[1] + EYE, q.p[2]],
      dir = (p) => {
        const d = p.map((v, c) => v - e[c]),
          l = hypot(...d) || 1;
        return [atan2(d[0], d[2]), asin(clamp(d[1] / l, -1, 1))];
      },
      A = [q.yaw, clamp(q.climb * 0.75, -0.8, 0.6) - 0.05],
      n0 = N[q.i],
      n1 = N[q.i + 1],
      B0 = n0.look ? dir(n0.look) : A,
      B1 = n1.look ? dir(n1.look) : A,
      f = smooth(0, 1, q.f);
    q.gaze = B0[0] + turn(B0[0], B1[0]) * f;
    q.tilt = mix(B0[1], B1[1], f);
  });
  for (const r of [9, 7]) soften((q) => q.gaze, (q, v) => (q.gaze = v), r, true); // prettier-ignore
  for (const r of [9, 7]) soften((q) => q.tilt, (q, v) => (q.tilt = v), r); // prettier-ignore
  let hall = '',
    say = '',
    hour = null,
    last = -1;
  for (const q of out) {
    for (; last < q.i;) {
      const n = N[++last];
      if (n.in !== undefined) hall = n.in;
      if (n.say) say = n.say;
      if (n.hour !== undefined) hour = n.hour;
    }
    q.in = hall;
    q.say = say;
    q.hour = hour;
  }
  return out;
})();
export const LENGTH = (WAY.length - 1) * STEP;
/** The slab at a moment of the ride: { p, yaw, bank, climb, gaze, tilt, v, in, say, hour }. After the end it stays where it is. */
export function rideAt(t) {
  const x = clamp(t / STEP, 0, WAY.length - 1.001),
    i = Math.floor(x),
    f = x - i,
    a = WAY[i],
    b = WAY[i + 1],
    m = (k) => mix(a[k], b[k], f);
  return {
    p: a.p.map((v, c) => mix(v, b.p[c], f)),
    yaw: m('yaw'),
    bank: m('bank'),
    climb: m('climb'),
    gaze: m('gaze'),
    tilt: m('tilt'),
    v: t >= LENGTH ? 0 : m('v'),
    in: a.in,
    say: a.say,
    hour: a.hour,
  };
}
/** When each part of the ride begins: [{ id, t }]. */
export const CHAPTERS = WAY.reduce((L, q, i) => (q.say !== L.at(-1)?.id ? [...L, { id: q.say, t: i * STEP }] : L), []);

/** When the stone goes through the portal of the Arch, in s. */
export const THROUGH = (() => {
  const c = toWorld('s', [0, 0, 0]);
  return WAY.findIndex((q) => q.p[2] < c[2]) * STEP;
})();
/** A moment in each part that shows it well, for those who would rather be shown pictures than moved. */
export const STANDS = CHAPTERS.map((c, i) => {
  const end = CHAPTERS[i + 1]?.t ?? LENGTH,
    a = Math.round(c.t / STEP),
    j = WAY.slice(a, Math.round(end / STEP)).findIndex((q) => q.in);
  return c.id === 'match' ? LENGTH : min(end - 1, j < 0 ? c.t + 3 : (a + j) * STEP + 5);
});
export const RIDE = { at: rideAt, length: LENGTH, eye: EYE, back: 0.9, through: THROUGH };
