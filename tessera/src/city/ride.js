// The stone of the hover tour: a slab of the paving, risen, with a rim of hard light; and the guide, who rides one a little way ahead.
// Where they are is not up to the city but to the visitor: see slab.js.
import { guide } from './folk.js';
import { SLAB } from './slab.js';
const LEAD = 4.6, // s the guide is ahead
  { min, max, sin, cos } = Math,
  smooth = (a, b, x) => {
    const t = min(1, max(0, (x - a) / (b - a)));
    return t * t * (3 - 2 * t);
  };
const W = 1.5, // half width
  F = 2.7, // to the front
  B = 2.3; // to the back
// eight corners, like the smallest stone of the Forum's floor drawn out along the way
const plan = (d) => [
  [W - d, 1.2 - d * 0.3],
  [0.62 - d * 0.4, F - d],
  [-0.62 + d * 0.4, F - d],
  [-W + d, 1.2 - d * 0.3],
  [-W + d, -1.3 + d * 0.3],
  [-0.8 + d * 0.4, -B + d],
  [0.8 - d * 0.4, -B + d],
  [W - d, -1.3 + d * 0.3],
];
function slab(P) {
  const ring = (d, y) => plan(d).map(([x, z]) => [x, y, z]),
    band = (a, b, o) => a.forEach((p, i) => P.face([p, b[i], b[(i + 1) % 8], a[(i + 1) % 8]].reverse(), o)),
    top = ring(0.09, 0),
    rim = ring(0, -0.07),
    low = ring(0, -0.2),
    keel = ring(0.5, -0.52);
  P.style({ fret: 0.9, glow: 0.7 }, () => P.face(ring(0.34, -0.03).reverse(), {}));
  band(ring(0.34, -0.03), ring(0.27, 0), {});
  band(ring(0.13, 0), top, {});
  band(top, rim, {});
  band(low, keel, { ao: 0.6 });
  P.face(keel, { ao: 0.5 });
  P.use('glow', { color: 'stand', strength: 0.75 }, () => {
    band(ring(0.27, 0), ring(0.245, 0.004), {});
    band(ring(0.155, 0.004), ring(0.13, 0), {});
  });
  P.use('glow', { color: 'stand', strength: 0.9 }, () => band(ring(0.02, -0.08), ring(0.02, -0.19), {}));
  P.stone({}, () => band(ring(0.245, 0.004), ring(0.155, 0.004), {}));
  // the keel stone that carries it, and the breath of light below
  P.use('crystal', { color: 'stand', strength: 0.7 }, () => P.at({ p: [0, -0.92, 0] }, () => P.diamond({ h: 0.8, w: 0.5, d: 0.9, y: 0 })));
  P.use('light', { color: 'stand', strength: 0.16 }, () => {
    for (const [d, y] of [
      [0.2, -0.75],
      [0.75, -1],
    ]) {
      P.face(ring(d, y), {});
      P.face(ring(d, y).reverse(), {});
    }
  });
  // the prow: two blades of light, open between them, and the eye that finds the way
  for (const s of [1, -1])
    P.use('light', { color: 'stand', strength: 0.2 }, () => {
      const n = 6,
        a = [],
        b = [];
      for (let i = 0; i <= n; i++) {
        const t = i / n,
          x = s * (1.42 - 0.82 * smooth(0, 1, t)),
          z = 1.15 + (F - 1.2) * t;
        a.push([x, 0.05, z]);
        b.push([x + s * 0.12 * t, 0.07 + 0.5 * t * t, z + 0.16 * t]);
      }
      for (let i = 0; i < n; i++) {
        const q = [a[i], a[i + 1], b[i + 1], b[i]];
        P.face(q, { edge: 1 });
        P.face(q.slice().reverse(), { edge: 1 });
      }
    });
  P.use('glow', { color: 'watch', strength: 0.9 }, () => P.at({ p: [0, 0.3, F - 0.12] }, () => P.diamond({ h: 0.34, w: 0.14, d: 0.14, y: 0 })));
}
// what others see behind a stone in flight: two threads and a veil, thinning out
const wake = (P) => {
  const n = 7;
  for (const s of [1, -1])
    for (let i = 0; i < n; i++) {
      const z0 = -B - i * 1.1,
        z1 = z0 - 1.1,
        k = 1 - i / n;
      P.use('light', { color: 'stand', strength: 0.5 * k * k }, () => {
        const q = [
          [s * 0.8 * (0.5 + k / 2), -0.1, z0],
          [s * (0.8 * (0.5 + k / 2) + 0.09), -0.1, z0],
          [s * (0.8 * (0.5 + k / 2) + 0.02), -0.1, z1],
          [s * 0.8 * (0.5 + (k - 1 / n) / 2), -0.1, z1],
        ];
        P.face(q, {});
        P.face(q.slice().reverse(), {});
      });
    }
};
export function build(A) {
  // m: the matrix; ahead: s; the guide keeps to one side where the ride ends
  const place = (m, ahead) => {
    const R = SLAB.ride;
    if (!R) return false;
    const end = R.way.length,
      t = R.t + ahead,
      q = ahead ? R.way.at(min(end, t)) : R.at,
      over = ahead ? smooth(end - 7, end, t) : 0,
      bank = (ahead ? q.bank * R.rate : q.bank) + (ahead ? 0.012 * sin(t * 0.7 + 2) : 0),
      cy = cos(q.yaw),
      sy = sin(q.yaw),
      side = over * 4.2,
      p = [q.p[0] + cy * side + sy * over * 2.4, q.p[1] - over * 0.6, q.p[2] - sy * side + cy * over * 2.4];
    m.makeRotationZ(-bank);
    ROT.makeRotationX(-q.climb * 0.7 * min(1, q.v / 6));
    m.premultiply(ROT);
    ROT.makeRotationY(q.yaw);
    m.premultiply(ROT);
    m.setPosition(p[0], p[1], p[2]);
    return true;
  };
  let ROT = null;
  A.mover('ride.slab', slab, 2, (i, t, m) => {
    ROT ||= m.clone();
    if (!place(m, i * LEAD)) return false;
    (SLAB.at[i] ||= m.clone()).copy(m);
    return true;
  });
  A.mover('ride.wake', wake, 1, (i, t, m) => {
    ROT ||= m.clone();
    return SLAB.ride && SLAB.ride.t + LEAD < SLAB.ride.way.length - 2 && SLAB.ride.rate > 0.5 ? place(m, LEAD) : false;
  });
  A.mover(
    'ride.guide',
    (P) => P.at({ p: [0, 0.01, -0.4] }, () => guide(P)),
    1,
    (i, t, m) => {
      ROT ||= m.clone();
      return place(m, LEAD);
    },
  );
}
