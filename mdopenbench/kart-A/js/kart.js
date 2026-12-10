import * as THREE from 'three';
import { N, HALF_W, nearestIdx } from './track.js';

export const MAX_SPEED = 36;
const ACC = 30;
const GRAV = 38;
const CURB_EDGE = HALF_W + 1.2;
const BARRIER = 22;
const BRAKE = { throttle: 0, brake: true, steer: 0, drift: false };

const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
const wrapA = a => Math.atan2(Math.sin(a), Math.cos(a));

export function makeKartMesh(color) {
  const g = new THREE.Group();
  const paint = new THREE.MeshStandardMaterial({ color, roughness: 0.4, metalness: 0.1 });
  const white = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.5 });
  const dark = new THREE.MeshStandardMaterial({ color: 0x23262b, roughness: 0.8 });
  const skin = new THREE.MeshStandardMaterial({ color: 0xffcf9e, roughness: 0.7 });
  const add = (geo, mat, x, y, z) => {
    const m = new THREE.Mesh(geo, mat);
    m.position.set(x, y, z);
    g.add(m);
    return m;
  };
  add(new THREE.BoxGeometry(1.7, 0.5, 2.4), paint, 0, 0.7, 0);
  add(new THREE.BoxGeometry(1.2, 0.35, 0.9), paint, 0, 0.6, 1.5);
  add(new THREE.BoxGeometry(1.0, 0.4, 0.9), dark, 0, 1.1, -0.2);
  add(new THREE.SphereGeometry(0.42, 14, 10), skin, 0, 1.6, -0.3);
  add(new THREE.SphereGeometry(0.5, 14, 10, 0, Math.PI * 2, 0, Math.PI * 0.5), paint, 0, 1.68, -0.3);
  add(new THREE.BoxGeometry(1.9, 0.12, 0.5), white, 0, 1.45, -1.25);
  add(new THREE.BoxGeometry(0.12, 0.6, 0.12), dark, -0.75, 1.1, -1.1);
  add(new THREE.BoxGeometry(0.12, 0.6, 0.12), dark, 0.75, 1.1, -1.1);
  add(new THREE.BoxGeometry(0.3, 0.14, 0.1), white, -0.45, 0.75, 2.26);
  add(new THREE.BoxGeometry(0.3, 0.14, 0.1), white, 0.45, 0.75, 2.26);
  const wheelGeo = new THREE.CylinderGeometry(0.42, 0.42, 0.36, 14).rotateZ(Math.PI / 2);
  const wheels = [];
  for (const [x, z] of [[-0.95, 0.85], [0.95, 0.85], [-0.95, -0.9], [0.95, -0.9]]) {
    wheels.push(add(wheelGeo, dark, x, 0.42, z));
  }
  return { group: g, wheels };
}

export function createKart({ name, color, isPlayer, skill }) {
  const { group, wheels } = makeKartMesh(color);
  return {
    name, color, isPlayer, skill, mesh: group, wheels, wheelAng: 0, shadow: null,
    x: 0, y: 0, z: 0, vx: 0, vy: 0, vz: 0, h: 0, steer: 0, visYaw: 0,
    idx: 0, dist: 0, lap: 1, rank: 1, off: 0, offroad: false, speed: 0,
    prevG: 0, grounded: true, airborne: false, landed: false,
    spinT: 0, spinDir: 1, boostT: 0, boostMul: 1, boostEvt: 0, padCD: 0, coins: 0,
    drift: { on: false, dir: 0, charge: 0, tier: 0 },
    item: null, finished: false, finishRank: 0, finishTime: 0,
  };
}

export function placeKart(k, T, s, side) {
  let idx = Math.round(s / T.ds);
  idx = ((idx % N) + N) % N;
  k.idx = idx;
  k.dist = s;
  k.x = T.px[idx] + T.nx[idx] * side;
  k.z = T.pz[idx] + T.nz[idx] * side;
  k.h = Math.atan2(T.tx[idx], T.tz[idx]);
  k.y = T.hgt[idx];
  k.prevG = k.y;
  k.vx = k.vy = k.vz = 0;
  k.speed = 0;
  k.grounded = true;
  k.airborne = false;
  k.steer = 0;
  k.spinT = 0;
  k.boostT = 0;
  k.boostMul = 1;
  k.drift.on = false;
  k.drift.tier = 0;
  k.drift.charge = 0;
}

function groundH(T, x, z, i) {
  const t = (x - T.px[i]) * T.tx[i] + (z - T.pz[i]) * T.tz[i];
  const j = t >= 0 ? (i + 1) % N : (i - 1 + N) % N;
  const f = clamp(Math.abs(t) / T.ds, 0, 1);
  return T.hgt[i] + (T.hgt[j] - T.hgt[i]) * f;
}

export function stepKart(k, inp, dt, T) {
  k.spinT = Math.max(0, k.spinT - dt);
  k.padCD = Math.max(0, k.padCD - dt);
  k.steer += (clamp(inp.steer, -1, 1) - k.steer) * Math.min(1, dt * 10);
  const d = k.drift;
  let fx = Math.sin(k.h), fz = Math.cos(k.h);
  let vf = k.vx * fx + k.vz * fz;
  const spd = Math.abs(vf);

  if (k.spinT > 0 && d.on) { d.on = false; d.charge = 0; d.tier = 0; }
  if (d.on) {
    if (!inp.drift || vf < 5) {
      if (d.tier > 0 && vf >= 5) {
        k.boostT = Math.max(k.boostT, d.tier === 2 ? 1.6 : 1.0);
        k.boostMul = d.tier === 2 ? 1.3 : 1.16;
        k.boostEvt = d.tier;
      }
      d.on = false; d.charge = 0; d.tier = 0;
    } else if (k.grounded) {
      d.charge += dt;
      d.tier = d.charge >= 1.5 ? 2 : d.charge >= 0.7 ? 1 : 0;
    }
  } else if (inp.drift && k.grounded && k.spinT <= 0 && vf > 12 && Math.abs(k.steer) > 0.25) {
    d.on = true; d.dir = Math.sign(k.steer); d.charge = 0; d.tier = 0;
  }

  const sf = clamp(spd / 5, 0, 1);
  let w;
  if (k.spinT > 0) w = k.spinDir * 7;
  else if (d.on) w = (k.steer * 1.0 + d.dir * 0.9) * sf;
  else w = k.steer * (1.5 - 0.6 * clamp(spd / MAX_SPEED, 0, 1)) * sf;
  k.h += w * dt;

  fx = Math.sin(k.h); fz = Math.cos(k.h);
  const rx = -fz, rz = fx;
  vf = k.vx * fx + k.vz * fz;
  let vr = k.vx * rx + k.vz * rz;
  let grip = d.on ? 2.2 : 7.5;
  if (!k.grounded) grip = 0.6;
  if (k.offroad) grip = 3.5;
  vr *= Math.exp(-grip * dt);

  const boosting = k.boostT > 0;
  if (boosting) k.boostT -= dt; else k.boostMul = 1;
  const mul = boosting ? k.boostMul : 1;
  const target = MAX_SPEED * k.skill * mul * (k.offroad ? 0.62 : 1);
  if (k.spinT > 0) {
    vf *= Math.exp(-2.5 * dt);
  } else if (k.grounded) {
    if (inp.throttle > 0.5) {
      if (vf < target) vf += ACC * (boosting ? 1.6 : 1) * dt * clamp(1 - vf / target, 0, 1);
      else vf -= (vf - target) * Math.min(1, dt * 1.5);
    } else {
      vf -= vf * 0.35 * dt;
    }
    if (inp.brake) vf = Math.max(0, vf - 28 * dt);
    if (k.offroad) vf -= vf * 0.6 * dt;
  }
  k.vx = fx * vf + rx * vr;
  k.vz = fz * vf + rz * vr;
  k.x += k.vx * dt;
  k.z += k.vz * dt;

  const prevIdx = k.idx;
  k.idx = nearestIdx(T, k.x, k.z, k.idx);
  let di = k.idx - prevIdx;
  if (di > N / 2) di -= N; else if (di < -N / 2) di += N;
  k.dist += di * T.ds;
  const i = k.idx;
  let off = (k.x - T.px[i]) * T.nx[i] + (k.z - T.pz[i]) * T.nz[i];
  if (Math.abs(off) > BARRIER) {
    const sg = Math.sign(off);
    k.x = T.px[i] + T.nx[i] * BARRIER * sg;
    k.z = T.pz[i] + T.nz[i] * BARRIER * sg;
    const vn = k.vx * T.nx[i] + k.vz * T.nz[i];
    if (vn * sg > 0) { k.vx -= T.nx[i] * vn * 1.5; k.vz -= T.nz[i] * vn * 1.5; }
    off = BARRIER * sg;
  }
  k.off = off;
  k.offroad = Math.abs(off) > CURB_EDGE;

  const gH = groundH(T, k.x, k.z, i);
  if (k.airborne || k.y > gH + 0.3) {
    k.airborne = true;
    k.grounded = false;
    k.vy -= GRAV * dt;
    k.y += k.vy * dt;
    if (k.vy <= 0 && k.y <= gH) {
      k.airborne = false;
      k.grounded = true;
      k.landed = true;
      k.y = gH;
      k.vy = 0;
    }
  } else {
    k.grounded = true;
    k.vy = clamp((gH - k.prevG) / dt, -25, 25);
    k.y = gH;
  }
  k.prevG = gH;
  k.speed = vf;
  k.wheelAng += vf * dt / 0.42;
}

export function aiInput(k, T) {
  const la = Math.round(9 + Math.max(0, k.speed) * 0.6);
  const ti = (k.idx + la) % N;
  const dx = T.px[ti] - k.x, dz = T.pz[ti] - k.z;
  const diff = wrapA(Math.atan2(dx, dz) - k.h);
  const steer = clamp(diff * 2.4 + (Math.random() - 0.5) * 0.08, -1, 1);
  const ci = (k.idx + 22) % N;
  const cAng = Math.abs(wrapA(Math.atan2(T.tx[ci], T.tz[ci]) - Math.atan2(T.tx[k.idx], T.tz[k.idx])));
  const target = MAX_SPEED * k.skill * (1 - clamp(cAng * 1.0, 0, 0.35));
  const throttle = k.speed < target ? 1 : 0;
  const brake = k.speed > target + 9;
  const drift = k.grounded && cAng > 0.38 && k.speed > 16 && k.skill > 0.9 && Math.abs(diff) > 0.2;
  return { throttle, brake, steer, drift };
}
