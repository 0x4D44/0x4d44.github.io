// Track geometry and frames. Plain maths (no three.js) so it can also be tested in node.
// The layout is a list of curvature commands integrated like a turtle. Banking comes from
// the physics: the track's "up" points along the rider's apparent gravity, v^2 * curvature + g.

export const G = 9.81;
export const DS = 0.5;
export const DRAG = 0.0006;
export const LIFT_SPEED = 2.6;
export const START_S = 40;
export const BASE_Y = 1.2;
export const CORK_R = 12;

const PI = Math.PI;
const UP = [0, 1, 0];

const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const add = (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const mul = (a, k) => [a[0] * k, a[1] * k, a[2] * k];
const unit = (a) => { const l = Math.hypot(a[0], a[1], a[2]) || 1; return [a[0] / l, a[1] / l, a[2] / l]; };
const dropAlong = (v, t) => sub(v, mul(t, dot(v, t)));
const smooth = (x) => { x = Math.min(1, Math.max(0, x)); return x * x * (3 - 2 * x); };
const loopLen = (R) => 2 * PI * R + Math.min(10, R);

export function layoutCommands(p) {
  return [
    { k: 'straight', len: 60 },
    { k: 'pitchTo', deg: 40, len: 30, lift: true },
    { k: 'straight', len: 50, lift: true },
    { k: 'pitchTo', deg: 0, len: 28, lift: true },
    { k: 'straight', len: 6 },
    { k: 'pitchTo', deg: -58, len: 36 },
    { k: 'straight', len: 24 },
    { k: 'pitchTo', deg: -1, len: 30 },
    { k: 'straight', len: 10 },
    { k: 'turnBy', deg: 90, len: 70, id: 't1' },
    { k: 'straight', len: 10 },
    { k: 'loop', R: p.loopR, len: loopLen(p.loopR), id: 'loop' },
    { k: 'straight', len: 14, id: 'loopEnd' },
    { k: 'pitchTo', deg: 30, len: 40 },
    { k: 'pitchTo', deg: 0, len: 24 },
    { k: 'cork', R: CORK_R, len: loopLen(CORK_R), id: 'cork' },
    { k: 'pitchTo', deg: 0, len: 20, id: 'corkEnd' },
    { k: 'straight', len: 14 },
    { k: 'turnBy', deg: p.t2, len: 70, id: 't2' },
    { k: 'pitchTo', deg: -p.th3, len: 30 },
    { k: 'straight', len: p.len3 },
    { k: 'pitchTo', deg: 0, len: 30 },
    { k: 'turnBy', deg: p.t3, len: 70, id: 't3' },
    { k: 'straight', len: p.len4 },
    { k: 'turnBy', deg: p.t4, len: 70, id: 't4' },
  ];
}

// Integrate the commands into centreline samples {s, p, t, c}; c = dT/ds (curvature vector).
export function run(cmds) {
  let P = [0, BASE_Y, 0], T = [0, 0, -1], s = 0, liftEnd = START_S;
  const S = [], marks = {};
  for (const cmd of cmds) {
    if (cmd.id) marks[cmd.id] = { T, P, s };
    const n = Math.max(1, Math.round(cmd.len / DS));
    const h = cmd.len / n;
    const th0 = Math.asin(Math.max(-1, Math.min(1, T[1])));
    const pitchD = cmd.k === 'pitchTo' ? cmd.deg * PI / 180 - th0 : 0;
    const turnD = cmd.k === 'turnBy' ? cmd.deg * PI / 180 : 0;
    const lat = unit(cross(T, UP));
    const fixedLat = lat;
    for (let i = 0; i < n; i++) {
      const u = (i + 0.5) / n, sl = (i + 0.5) * h;
      let C = [0, 0, 0];
      if (cmd.k === 'pitchTo') {
        C = mul(unit(dropAlong(UP, T)), pitchD / cmd.len * PI / 2 * Math.sin(PI * u));
      } else if (cmd.k === 'turnBy') {
        C = mul(unit(cross(UP, T)), turnD / cmd.len * PI / 2 * Math.sin(PI * u));
      } else if (cmd.k === 'loop' || cmd.k === 'cork') {
        const rr = Math.min(10, cmd.R);
        const kap = smooth(sl / rr) * smooth((cmd.len - sl) / rr) / cmd.R;
        const plane = unit(cross(fixedLat, T));
        if (cmd.k === 'loop') {
          C = mul(plane, kap);
        } else {
          const a = 2 * PI * sl / cmd.len;
          const e2 = cross(T, plane);
          C = mul(add(mul(plane, Math.cos(a)), mul(e2, Math.sin(a))), kap);
        }
      }
      C = dropAlong(C, T);
      S.push({ s, p: P, t: T, c: C });
      const Tn = unit(add(T, mul(C, h)));
      P = add(P, mul(add(T, Tn), h / 2));
      T = Tn;
      s += h;
    }
    if (cmd.lift) liftEnd = s;
  }
  S.push({ s, p: P, t: T, c: [0, 0, 0] });
  return { S, P, T, s, liftEnd, marks };
}

const heading = (t) => Math.atan2(t[0], -t[2]);
const wrap = (a) => { while (a > PI) a -= 2 * PI; while (a <= -PI) a += 2 * PI; return a; };

// Turn angles set each leg onto an axis, then the straight lengths put the end at x=0, z=60
// heading -Z; a Hermite S-curve (closeLoop) finishes the circuit into the station.
function solveLayout(loopR) {
  const p = { loopR, th3: 8, len3: 200, len4: 60, t2: 90, t3: 90, t4: 90 };
  const targets = { t2: PI, t3: PI / 2, t4: 0 };
  let r;
  for (let it = 0; it < 10; it++) {
    r = run(layoutCommands(p));
    for (const id of ['t2', 't3', 't4']) {
      p[id] = wrap(heading(r.marks[id].T) - targets[id]) * 180 / PI;
    }
    r = run(layoutCommands(p));
    p.len4 -= r.P[0] - 3;
    p.len3 -= r.P[2] - 60;
    r = run(layoutCommands(p));
    p.th3 = Math.min(25, Math.max(0, p.th3 + (r.P[1] - BASE_Y) / (p.len3 * 0.0175 * 0.8)));
  }
  r = run(layoutCommands(p));
  return { p, run: r };
}

function closeLoop(r) {
  const P1 = r.P, T1 = r.T, P0 = [0, BASE_Y, 0], T0 = [0, 0, -1];
  const D = Math.hypot(...sub(P0, P1));
  const m0 = mul(T1, D), m1 = mul(T0, D);
  const N = Math.max(4, Math.ceil(D / DS) * 2);
  const S = r.S.slice(0, -1);
  let s = r.s, prev = P1;
  for (let k = 1; k < N; k++) {
    const t = k / N, t2 = t * t, t3 = t2 * t;
    const pos = add(add(mul(P1, 2 * t3 - 3 * t2 + 1), mul(m0, t3 - 2 * t2 + t)),
      add(mul(P0, -2 * t3 + 3 * t2), mul(m1, t3 - t2)));
    const d = add(add(mul(P1, 6 * t2 - 6 * t), mul(m0, 3 * t2 - 4 * t + 1)),
      add(mul(P0, -6 * t2 + 6 * t), mul(m1, 3 * t2 - 2 * t)));
    S.push({ s, p: pos, t: unit(d), c: [0, 0, 0] });
    s += Math.hypot(...sub(pos, prev));
    prev = pos;
  }
  s += Math.hypot(...sub(P0, prev));
  for (let i = 0; i < S.length - 1; i++) {
    const ds = S[i + 1].s - S[i].s;
    S[i].c = dropAlong(mul(sub(S[i + 1].t, S[i].t), 1 / Math.max(ds, 1e-3)), S[i].t);
  }
  return { S, L: s };
}

// Physics along the centreline (nominal, no brakes) to set banking. Returns frames too.
function finish(S, L, liftEndS) {
  const N = S.length;
  let i0 = 0;
  while (S[i0].s < START_S) i0++;
  const v2 = new Float64Array(N);
  let cur = 0, prevJ = -1;
  for (let k = 0; k < N; k++) {
    const i = (i0 + k) % N;
    const su = S[i].s + (i < i0 ? L : 0);
    if (su >= START_S && su < liftEndS) cur = LIFT_SPEED * LIFT_SPEED;
    else if (k > 0) {
      const j = (i - 1 + N) % N;
      const sj = S[j].s + (j < i0 ? L : 0);
      const dy = S[i].p[1] - S[j].p[1];
      cur = Math.max(0, cur - 2 * G * dy - 2 * DRAG * cur * (su - sj));
    }
    v2[i] = cur;
  }
  const sArr = new Float64Array(N), P = new Float64Array(N * 3), T = new Float64Array(N * 3);
  const U = new Float64Array(N * 3), R = new Float64Array(N * 3), C = new Float64Array(N * 3);
  let prevU = UP;
  for (let i = 0; i < N; i++) {
    const smp = S[i], t = smp.t, c = smp.c;
    sArr[i] = smp.s;
    const F = add(mul(c, v2[i]), [0, G, 0]);
    let u = dropAlong(F, t);
    if (Math.hypot(...u) < 1e-3) u = dropAlong(UP, t);
    u = unit(u);
    if (dot(u, prevU) < -0.5 && i > 0) u = mul(u, -1);
    prevU = u;
    const r = unit(cross(t, u));
    P.set(smp.p, i * 3); T.set(t, i * 3); U.set(u, i * 3); R.set(r, i * 3); C.set(c, i * 3);
  }
  return { length: L, liftEnd: liftEndS, n: N, s: sArr, p: P, t: T, u: U, r: R, c: C, v2 };
}

export function buildTrack(loopR = 12) {
  const { run: r, p } = solveLayout(loopR);
  const { S, L } = closeLoop(r);
  const track = finish(S, L, r.liftEnd);
  const m = r.marks;
  track.params = p;
  track.zones = { loop: [m.loop.s, m.loopEnd.s], cork: [m.cork.s, m.corkEnd.s] };
  track.at = (sm, out = {}) => at(track, sm, out);
  return track;
}

function locate(tr, sm) {
  let lo = 0, hi = tr.n - 1;
  while (lo < hi) {
    const mid = (lo + hi + 1) >> 1;
    if (tr.s[mid] <= sm) lo = mid; else hi = mid - 1;
  }
  return lo;
}

const lerpV = (a, b, k, ia, ib, out, key) => {
  for (let c = 0; c < 3; c++) out[key][c] = a[ia + c] + (b[ib + c] - a[ia + c]) * k;
};

export function at(tr, sm, out = {}) {
  sm = ((sm % tr.length) + tr.length) % tr.length;
  const i = locate(tr, sm);
  const j = (i + 1) % tr.n;
  const s1 = j === 0 ? tr.length : tr.s[j];
  const k = Math.min(1, Math.max(0, (sm - tr.s[i]) / Math.max(1e-6, s1 - tr.s[i])));
  const ia = i * 3, ib = j * 3;
  out.p = out.p || [0, 0, 0]; out.t = out.t || [0, 0, 0]; out.u = out.u || [0, 0, 0];
  out.r = out.r || [0, 0, 0]; out.c = out.c || [0, 0, 0];
  const arrs = { p: tr.p, t: tr.t, u: tr.u, r: tr.r, c: tr.c };
  for (const key of ['p', 't', 'u', 'r', 'c']) {
    const A = arrs[key];
    for (let c = 0; c < 3; c++) out[key][c] = A[ia + c] + (A[ib + c] - A[ia + c]) * k;
  }
  out.t = unit(out.t); out.u = unit(out.u); out.r = unit(out.r);
  return out;
}
