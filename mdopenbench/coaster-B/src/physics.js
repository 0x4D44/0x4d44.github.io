import * as THREE from 'three';

const GRAVITY = 9.81;

export function createPhysicsState(track) {
  const sampleOut = {
    pos: new THREE.Vector3(),
    T: new THREE.Vector3(),
    N: new THREE.Vector3(),
    B: new THREE.Vector3(),
    kappaVec: new THREE.Vector3(),
    zone: 'station',
    s: 0
  };
  track.sampleAt(0, sampleOut);

  return {
    s: 0,
    v: 0,
    gVert: 1.0,
    gLat: 0.0,
    altitude: sampleOut.pos.y,
    zone: 'station',
    elapsed: 0,
    maxSpeed: 0,
    maxG: 1.0,
    minG: 1.0,
    finished: false,
    carSpacing: 3.15
  };
}

export function stepPhysics(state, track, dt) {
  if (state.finished) return;

  const clampedDt = Math.min(dt, 0.05);
  const substeps = Math.max(1, Math.ceil(clampedDt / (1 / 240)));
  const h = clampedDt / substeps;
  const L = track.totalLength;
  const cars = track.config.cars ?? 5;
  const propulsion = track.config.propulsion ?? 'lift';
  const dropHeight = track.config.dropHeight ?? 60;
  const dragCoeff = 0.00028 / (0.85 + 0.04 * cars);
  const rollMu = 0.0028;

  const tmp = {
    pos: new THREE.Vector3(),
    T: new THREE.Vector3(),
    N: new THREE.Vector3(),
    B: new THREE.Vector3(),
    kappaVec: new THREE.Vector3(),
    zone: 'station',
    s: 0
  };

  for (let step = 0; step < substeps; step++) {
    // Average gravitational tangent acceleration across all cars of the train
    let sumTy = 0;
    for (let c = 0; c < cars; c++) {
      const sCar = state.s - c * state.carSpacing;
      track.sampleAt(sCar, tmp);
      sumTy += tmp.T.y;
    }
    const avgTy = sumTy / cars;

    // Sample lead car frame for local G-force and zone detection
    track.sampleAt(state.s, tmp);
    const v = state.v;
    const gVert = (v * v * tmp.kappaVec.dot(tmp.N)) / GRAVITY + tmp.N.y;
    const gLat = (v * v * tmp.kappaVec.dot(tmp.B) + GRAVITY * tmp.B.y) / GRAVITY;

    // Tangential forces
    let a = -GRAVITY * avgTy;
    a -= dragCoeff * v * Math.abs(v);
    if (Math.abs(v) > 0.05) {
      a -= rollMu * GRAVITY * Math.max(0.25, Math.abs(gVert)) * Math.sign(v);
    }

    const s = state.s;
    const { liftStart, liftEnd, brakeStart } = track.zones;

    if (s < liftStart) {
      // Station dispatch drive tires
      const targetV = 6.2;
      a += (targetV - v) * 3.2;
    } else if (s < liftEnd) {
      if (propulsion === 'lift') {
        // Chain lift engages if speed is below chain speed (~5.8 m/s)
        const chainSpeed = 5.8;
        if (v < chainSpeed) {
          a = Math.max(a, (chainSpeed - v) * 7.5);
        }
      } else {
        // LSM electromagnetic launch: propel train along energy curve to crest smoothly at ~12 m/s
        const vCrestTarget = 11.5;
        const dh = Math.max(0, dropHeight - tmp.pos.y);
        const targetEnergyV = Math.sqrt(vCrestTarget * vCrestTarget + 2 * GRAVITY * dh);
        if (v < targetEnergyV && s < liftEnd - 4.0) {
          a += Math.min(16.0, (targetEnergyV - v) * 5.5);
        }
      }
    } else if (s >= brakeStart) {
      // Magnetic eddy-current brake run + final station park
      const distLeft = Math.max(0, L - s);
      if (distLeft > 22) {
        const targetBrakeV = 5.2;
        if (v > targetBrakeV) {
          a = -(v - targetBrakeV) * 2.4;
        } else {
          a += (targetBrakeV - v) * 1.5;
        }
      } else {
        // Smooth stopping curve into exact station spot s = L
        const desiredV = Math.max(0.6, Math.sqrt(2 * 1.35 * distLeft));
        a = (desiredV - v) * 4.0;
        if (distLeft < 0.22) {
          state.s = L;
          state.v = 0;
          state.gVert = 1.0;
          state.gLat = 0.0;
          state.zone = 'station';
          state.finished = true;
          return;
        }
      }
    } else {
      // Free coasting physics with gentle safety minimum speed so track never stalls
      if (v < 4.0) {
        a += (4.0 - v) * 2.5;
      }
    }

    state.v = Math.max(0, state.v + a * h);
    state.s += state.v * h;
    state.elapsed += h;

    if (state.s >= L - 0.15) {
      state.s = L;
      state.v = 0;
      state.gVert = 1.0;
      state.gLat = 0.0;
      state.zone = 'station';
      state.finished = true;
      return;
    }

    state.gVert = gVert;
    state.gLat = gLat;
    state.altitude = tmp.pos.y;
    state.zone = tmp.zone;

    if (state.v > state.maxSpeed) state.maxSpeed = state.v;
    if (state.s > liftStart + 10 && state.s < brakeStart) {
      if (gVert > state.maxG) state.maxG = gVert;
      if (gVert < state.minG) state.minG = gVert;
    }
  }
}
