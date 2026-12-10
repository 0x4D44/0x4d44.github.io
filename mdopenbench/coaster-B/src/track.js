import * as THREE from 'three';

export const LIVERIES = {
  crimson: {
    name: 'Solaris Red',
    rail: 0xf4f6f8,
    spine: 0xd93829,
    support: 0x3b4859,
    carBody: 0xe63928,
    carTrim: 0xffc857,
    carAccent: 0x1b2230
  },
  teal: {
    name: 'Pacific Teal',
    rail: 0xeaf6f7,
    spine: 0x149c98,
    support: 0x2d3a4b,
    carBody: 0x18b0a8,
    carTrim: 0xffa64d,
    carAccent: 0x151e29
  },
  cobalt: {
    name: 'Cobalt Gold',
    rail: 0xf2f4f8,
    spine: 0x2355a6,
    support: 0x384354,
    carBody: 0x255ec2,
    carTrim: 0xffd166,
    carAccent: 0x171c28
  }
};

// Terrain height function shared with environment so supports and track clearance align cleanly
export function getTerrainHeight(x, z) {
  // Open coastal bay & sunset ocean to the south (z > 215) and far west/southwest (x < -85)
  const n1 = Math.sin(x * 0.022 + 0.6) * Math.cos(z * 0.019 - 0.4) * 4.2;
  const n2 = Math.sin(x * 0.055 - z * 0.048) * 1.6;
  const n3 = Math.cos(x * 0.11 + z * 0.09) * 0.55;

  const eastPlateau = Math.max(0, Math.min(1, (x + 15) / 55)) * 7.8;
  // Canyon ridge behind the west track near x = -74..-108, tapering down before south bay
  const westSouthFade = 1 - Math.max(0, Math.min(1, (z - 165) / 70));
  const westBluff = Math.exp(-((x + 86) * (x + 86)) / 950) * (17 + Math.sin(z * 0.04) * 4) * westSouthFade;
  const northRidge = Math.max(0, Math.min(1, (-z - 105) / 65)) * 20;

  let h = 1.8 + eastPlateau + westBluff + northRidge + n1 + n2 + n3;

  // Smooth coastline dropping into open ocean toward South (z > 205) and Southwest
  const coastEdgeZ = 208 + Math.sin(x * 0.03) * 16 - Math.max(0, (x - 10) * 0.25);
  if (z > coastEdgeZ - 35) {
    const seaMix = Math.max(0, Math.min(1, (z - (coastEdgeZ - 35)) / 58));
    const smoothSea = seaMix * seaMix * (3 - 2 * seaMix);
    h = h * (1 - smoothSea) + (-4.5) * smoothSea;
  }

  // Central lagoon cove extending inward to z ~ 165..225 around x = -12
  const coveDip = Math.exp(-((x + 14) * (x + 14)) / 2400 - ((z - 215) * (z - 215)) / 3200) * 11.5;
  h -= coveDip;

  // Lighthouse rocky island headland at (-124, 248)
  const lhDist = Math.hypot(x + 124, z - 248);
  if (lhDist < 26) {
    const lhMask = Math.max(0, 1 - lhDist / 26);
    h = Math.max(h, -2.0 + lhMask * lhMask * 8.5);
  }

  // Flatten station terrace around (x = 35, z = -75..5) to ~8.8m so track at 12m has >3.2m clearance
  const dxSt = (x - 35) / 26;
  const dzSt = (z + 36) / 48;
  const stMask = Math.exp(-(dxSt * dxSt + dzSt * dzSt));
  h = h * (1 - stMask * 0.88) + 8.6 * (stMask * 0.88);

  // Carve valley channel under east track (lift/drop/loop/airtime, x ~ 30..36, z ~ 0..220)
  const dxEast = (x - 33) / 18;
  const dzEast = (z - 125) / 115;
  const eastChannel = Math.exp(-(dxEast * dxEast) - Math.pow(dzEast, 4));
  h = h * (1 - eastChannel * 0.78) + 1.4 * (eastChannel * 0.78);

  // Carve canyon channel under west track (corkscrew & canyon return, x ~ -52..-22, z ~ -90..195)
  const dxWest = (x + 42) / 24;
  const dzWest = (z - 55) / 150;
  const westChannel = Math.exp(-(dxWest * dxWest) - Math.pow(dzWest, 4));
  h = h * (1 - westChannel * 0.75) + 4.5 * (westChannel * 0.75);

  // Distant scenic mountain range ONLY in North (z < -150) & East (x > 135) — keep South & West ocean completely open!
  const northMtn = Math.max(0, (-z - 150) / 140);
  const eastMtn = Math.max(0, (x - 135) / 140) * Math.max(0, 1 - Math.max(0, (z - 180) / 120));
  const mtn = Math.max(northMtn, eastMtn);
  if (mtn > 0) {
    h += mtn * mtn * 46 + Math.sin(x * 0.032) * Math.cos(z * 0.028) * 9 * mtn;
  }

  return h;
}

function smootherstep(edge0, edge1, x) {
  const t = Math.max(0, Math.min(1, (x - edge0) / (edge1 - edge0)));
  return t * t * t * (t * (t * 6 - 15) + 10);
}

// Hermite cubic segment with explicit start/end positions & tangents
function sampleHermite(p0, t0, p1, t1, steps, zoneName, forcedUp = null, tangentScale = 0.88) {
  const pts = [];
  const scale = p0.distanceTo(p1) * tangentScale;
  const m0 = t0.clone().normalize().multiplyScalar(scale);
  const m1 = t1.clone().normalize().multiplyScalar(scale);
  for (let i = 0; i < steps; i++) {
    const u = i / steps;
    const u2 = u * u;
    const u3 = u2 * u;
    const h00 = 2 * u3 - 3 * u2 + 1;
    const h10 = u3 - 2 * u2 + u;
    const h01 = -2 * u3 + 3 * u2;
    const h11 = u3 - u2;
    const p = new THREE.Vector3(
      h00 * p0.x + h10 * m0.x + h01 * p1.x + h11 * m1.x,
      h00 * p0.y + h10 * m0.y + h01 * p1.y + h11 * m1.y,
      h00 * p0.z + h10 * m0.z + h01 * p1.z + h11 * m1.z
    );
    pts.push({ p, zone: zoneName, forcedUp: forcedUp ? forcedUp.clone() : null });
  }
  return pts;
}

export function buildTrackData(config) {
  const dropHeight = config.dropHeight ?? 60; // 44..68m
  const corkscrewCount = config.corkscrewCount ?? 1; // 1 or 2
  const propulsion = config.propulsion ?? 'lift'; // 'lift' or 'launch'

  const stationY = 12.0;
  const baseDropY = 6.5;
  const crestZ = 78.0;
  const dropBottomZ = 160.0;

  const rawPoints = [];
  const yzPlaneUp = new THREE.Vector3(0, 1, 0);

  // Helper to push planar YZ-curve points with exact zero roll
  function pushYZ(pts) {
    for (let i = 0; i < pts.length; i++) {
      const pPrev = pts[Math.max(0, i - 1)].p;
      const pNext = pts[Math.min(pts.length - 1, i + 1)].p;
      const dy = pNext.y - pPrev.y;
      const dz = pNext.z - pPrev.z;
      const len = Math.hypot(dy, dz) || 1;
      pts[i].forcedUp = new THREE.Vector3(0, dz / len, -dy / len).normalize();
      rawPoints.push(pts[i]);
    }
  }

  // 1. STATION: (35, 12, -40) -> (35, 12, -10) heading +Z
  const stStart = new THREE.Vector3(35, stationY, -40);
  const stEnd = new THREE.Vector3(35, stationY, -10);
  for (let i = 0; i < 30; i++) {
    rawPoints.push({
      p: new THREE.Vector3().lerpVectors(stStart, stEnd, i / 30),
      zone: 'station',
      forcedUp: yzPlaneUp.clone()
    });
  }

  // 2. LIFT / LAUNCH RAMP + CREST + FIRST DROP
  const liftMidStart = new THREE.Vector3(35, stationY + 2.2, 4);
  const liftTopRamp = new THREE.Vector3(35, dropHeight - 4.2, 64);
  const crestPeak = new THREE.Vector3(35, dropHeight, crestZ);
  const dropMid = new THREE.Vector3(35, (dropHeight + baseDropY) * 0.50, 116);
  const dropPullout = new THREE.Vector3(35, baseDropY, dropBottomZ);

  const rampSlopeVec = new THREE.Vector3().subVectors(liftTopRamp, liftMidStart).normalize();
  const zoneLift = propulsion === 'launch' ? 'launch' : 'lift';

  pushYZ(sampleHermite(stEnd, new THREE.Vector3(0, 0, 1), liftMidStart, rampSlopeVec, 16, zoneLift, null, 0.95));

  const climbSteps = 56;
  const climbPts = [];
  for (let i = 0; i < climbSteps; i++) {
    climbPts.push({
      p: new THREE.Vector3().lerpVectors(liftMidStart, liftTopRamp, i / climbSteps),
      zone: zoneLift,
      forcedUp: null
    });
  }
  pushYZ(climbPts);

  const crestTan = new THREE.Vector3(0, -0.05, 1).normalize();
  const dropSteepTan = new THREE.Vector3(0, -1.18, 1.0).normalize();
  pushYZ(sampleHermite(liftTopRamp, rampSlopeVec, crestPeak, crestTan, 18, zoneLift, null, 0.95));
  pushYZ(sampleHermite(crestPeak, crestTan, dropMid, dropSteepTan, 38, 'drop', null, 0.96));
  pushYZ(sampleHermite(dropMid, dropSteepTan, dropPullout, new THREE.Vector3(0, 0, 1), 48, 'drop', null, 0.98));

  // 3. CLOTHOID VERTICAL LOOP
  const loopScale = (dropHeight - 44) / 24; // 0..1
  const R_top = 8.8 + loopScale * 2.8;     // 8.8m .. 11.6m
  const R_entry = 25.0 + loopScale * 6.0;  // 25.0m .. 31.0m
  const loopSteps = 152;
  let lx = 0, ly = 0, lz = 0;
  const loopPts = [];
  let prevTheta = 0;
  for (let i = 0; i <= loopSteps; i++) {
    const u = i / loopSteps;
    const theta = u * Math.PI * 2;
    if (i > 0) {
      const dTheta = theta - prevTheta;
      const midTheta = 0.5 * (theta + prevTheta);
      const rMid = R_top + (R_entry - R_top) * Math.pow(0.5 + 0.5 * Math.cos(midTheta), 1.55);
      ly += rMid * Math.sin(midTheta) * dTheta;
      lz += rMid * Math.cos(midTheta) * dTheta;
      lx = -4.5 * smootherstep(0.0, 1.0, u);
    }
    loopPts.push({
      p: new THREE.Vector3(dropPullout.x + lx, dropPullout.y + ly, dropPullout.z + lz),
      theta
    });
    prevTheta = theta;
  }
  const loopEndYErr = loopPts[loopPts.length - 1].p.y - baseDropY;
  for (let i = 0; i < loopSteps; i++) {
    const lp = loopPts[i];
    lp.p.y -= loopEndYErr * (i / loopSteps);
    const forcedUp = new THREE.Vector3(0, Math.cos(lp.theta), -Math.sin(lp.theta)).normalize();
    rawPoints.push({
      p: lp.p,
      zone: 'loop',
      forcedUp
    });
  }

  const loopExit = loopPts[loopPts.length - 1].p.clone();
  loopExit.y = baseDropY;

  // 4. AIRTIME CAMELBACK HILL (pure smooth cosine bell -> floaty -0.6G to -0.9G airtime, ~3.4G valley!)
  const hillH = 12.5 + loopScale * 4.5; // peak Y = 19.0m .. 23.5m
  const hillSpan = 108.0;
  const hillSteps = 96;
  const hillPts = [];
  for (let i = 0; i < hillSteps; i++) {
    const u = i / hillSteps;
    const y = baseDropY + hillH * 0.5 * (1 - Math.cos(Math.PI * 2 * u));
    const z = loopExit.z + hillSpan * u;
    hillPts.push({
      p: new THREE.Vector3(loopExit.x, y, z),
      zone: 'airtime',
      forcedUp: null
    });
  }
  pushYZ(hillPts);
  const bayEntry = new THREE.Vector3(loopExit.x, baseDropY, loopExit.z + hillSpan);

  // 5. SWEEPING OVERBANKED 180-DEGREE BAY TURNAROUND
  const bayTurnApex = new THREE.Vector3(-12, 14.5, bayEntry.z + 52);
  const bayTurnExit = new THREE.Vector3(-52, 6.8, bayEntry.z);
  const baySkim = new THREE.Vector3(-52, 7.2, 200);
  const archApproach = new THREE.Vector3(-46, 13.0, 166);

  rawPoints.push(...sampleHermite(bayEntry, new THREE.Vector3(0, 0, 1), bayTurnApex, new THREE.Vector3(-1, 0, 0), 52, 'bayturn', null, 1.0));
  rawPoints.push(...sampleHermite(bayTurnApex, new THREE.Vector3(-1, 0, 0), bayTurnExit, new THREE.Vector3(0, 0, -1), 52, 'bayturn', null, 1.0));
  rawPoints.push(...sampleHermite(bayTurnExit, new THREE.Vector3(0, 0, -1), baySkim, new THREE.Vector3(0, 0.03, -1).normalize(), 36, 'canyon', null, 0.95));
  rawPoints.push(...sampleHermite(baySkim, new THREE.Vector3(0, 0.03, -1).normalize(), archApproach, new THREE.Vector3(0, 0.05, -1).normalize(), 34, 'canyon', null, 0.95));

  // 6. CANYON ARCH & ROTATED-AXIS CORKSCREW (angled toward open valley +X so 1 or 2 corkscrews clear all cliffs!)
  const R_cork = 4.2;
  const L_rev = 46.0;
  const bPitch = L_rev / (Math.PI * 2);
  const alphaYaw = Math.atan2(R_cork, bPitch);
  const cosA = Math.cos(alphaYaw);
  const sinA = Math.sin(alphaYaw);

  const corkEntry = new THREE.Vector3(-44, 13.5, 146);
  const minusZ = new THREE.Vector3(0, 0, -1);

  rawPoints.push(...sampleHermite(archApproach, new THREE.Vector3(0, 0.05, -1).normalize(), corkEntry, minusZ, 22, 'canyon', null, 0.95));

  const corkTotalSteps = corkscrewCount * 100;
  const totalCorkAngle = corkscrewCount * Math.PI * 2;
  const corkExitPos = new THREE.Vector3();

  for (let i = 0; i <= corkTotalSteps; i++) {
    const theta = (i / corkTotalSteps) * totalCorkAngle;
    // Flip lateral helix sign (-R_cork*sin) & rotate by -alphaYaw so exit drifts gently toward open valley (-44 -> -20..0)
    const lx0 = -R_cork * Math.sin(theta);
    const ly0 = R_cork * (1 - Math.cos(theta));
    const lz0 = -bPitch * theta;

    const wx = corkEntry.x + lx0 * cosA - lz0 * sinA;
    const wy = corkEntry.y + ly0;
    const wz = corkEntry.z + lx0 * sinA + lz0 * cosA;
    const p = new THREE.Vector3(wx, wy, wz);

    if (i < corkTotalSteps) {
      const ux0 = Math.sin(theta);
      const uy0 = Math.cos(theta);
      const upVec = new THREE.Vector3(ux0 * cosA, uy0, ux0 * sinA).normalize();
      rawPoints.push({
        p,
        zone: 'corkscrew',
        forcedUp: upVec
      });
    } else {
      corkExitPos.copy(p);
    }
  }

  // 7. SMOOTH CANYON RETURN & MAGNETIC BRAKE RUN TO STATION
  const canyonMid = new THREE.Vector3(corkExitPos.x - 4, 14.2, corkExitPos.z - 52);
  const canyonNorth = new THREE.Vector3(-24, 14.5, -66);
  const northApex = new THREE.Vector3(6, 13.4, -104);
  const brakeEntry = new THREE.Vector3(35, stationY, -72);

  rawPoints.push(...sampleHermite(corkExitPos, minusZ, canyonMid, new THREE.Vector3(-0.15, 0.0, -1).normalize(), 44, 'canyon', null, 0.95));
  rawPoints.push(...sampleHermite(canyonMid, new THREE.Vector3(-0.15, 0.0, -1).normalize(), canyonNorth, new THREE.Vector3(0.12, 0.0, -1).normalize(), 48, 'canyon', null, 0.95));
  rawPoints.push(...sampleHermite(canyonNorth, new THREE.Vector3(0.12, 0.0, -1).normalize(), northApex, new THREE.Vector3(1, -0.02, 0).normalize(), 44, 'canyon', null, 0.98));
  rawPoints.push(...sampleHermite(northApex, new THREE.Vector3(1, -0.02, 0).normalize(), brakeEntry, new THREE.Vector3(0, 0, 1), 44, 'brakes', null, 0.98));

  for (let i = 0; i < 32; i++) {
    rawPoints.push({
      p: new THREE.Vector3().lerpVectors(brakeEntry, stStart, i / 32),
      zone: 'brakes',
      forcedUp: yzPlaneUp.clone()
    });
  }

  // Uniform arc-length resampling (~0.45m spacing)
  const rawCount = rawPoints.length;
  const rawCum = new Float64Array(rawCount + 1);
  for (let i = 0; i < rawCount; i++) {
    const a = rawPoints[i].p;
    const b = rawPoints[(i + 1) % rawCount].p;
    rawCum[i + 1] = rawCum[i] + a.distanceTo(b);
  }
  const totalRawLen = rawCum[rawCount];
  const sampleCount = Math.max(1800, Math.round(totalRawLen / 0.45));
  const ds = totalRawLen / sampleCount;

  const samples = [];
  let rawIdx = 0;
  for (let i = 0; i < sampleCount; i++) {
    const targetS = i * ds;
    while (rawIdx < rawCount - 1 && rawCum[rawIdx + 1] < targetS) {
      rawIdx++;
    }
    const segLen = rawCum[rawIdx + 1] - rawCum[rawIdx];
    const alpha = segLen > 1e-6 ? (targetS - rawCum[rawIdx]) / segLen : 0;
    const pA = rawPoints[rawIdx];
    const pB = rawPoints[(rawIdx + 1) % rawCount];
    const pos = new THREE.Vector3().lerpVectors(pA.p, pB.p, alpha);

    let forcedUp = null;
    if (pA.forcedUp && pB.forcedUp) {
      forcedUp = new THREE.Vector3().lerpVectors(pA.forcedUp, pB.forcedUp, alpha).normalize();
    } else if (pA.forcedUp) {
      forcedUp = pA.forcedUp.clone();
    }

    samples.push({
      s: targetS,
      pos,
      zone: pA.zone,
      forcedUp,
      T: new THREE.Vector3(),
      N: new THREE.Vector3(),
      B: new THREE.Vector3(),
      kappaVec: new THREE.Vector3(),
      roll: 0
    });
  }

  // Tangents T & gentle curvature smoothing across segment seams
  for (let i = 0; i < sampleCount; i++) {
    const prev = samples[(i - 1 + sampleCount) % sampleCount];
    const next = samples[(i + 1) % sampleCount];
    samples[i].T.subVectors(next.pos, prev.pos).normalize();
  }

  const tmpT = samples.map((s) => s.T.clone());
  for (let pass = 0; pass < 3; pass++) {
    for (let i = 0; i < sampleCount; i++) {
      if (samples[i].zone === 'station' || samples[i].zone === 'brakes') continue;
      const p = tmpT[(i - 1 + sampleCount) % sampleCount];
      const c = tmpT[i];
      const n = tmpT[(i + 1) % sampleCount];
      samples[i].T.set(
        p.x * 0.22 + c.x * 0.56 + n.x * 0.22,
        p.y * 0.22 + c.y * 0.56 + n.y * 0.22,
        p.z * 0.22 + c.z * 0.56 + n.z * 0.22
      ).normalize();
    }
    for (let i = 0; i < sampleCount; i++) tmpT[i].copy(samples[i].T);
  }

  for (let i = 0; i < sampleCount; i++) {
    const prev = samples[(i - 1 + sampleCount) % sampleCount];
    const next = samples[(i + 1) % sampleCount];
    samples[i].kappaVec.subVectors(next.T, prev.T).divideScalar(2 * ds);
  }

  // Parallel Transport (Bishop Frame) with exact holonomy closure
  const bishopU = new Array(sampleCount);
  bishopU[0] = new THREE.Vector3(0, 1, 0);
  const qRot = new THREE.Quaternion();
  for (let i = 0; i < sampleCount - 1; i++) {
    const tA = samples[i].T;
    const tB = samples[i + 1].T;
    qRot.setFromUnitVectors(tA, tB);
    const uNext = bishopU[i].clone().applyQuaternion(qRot);
    uNext.addScaledVector(tB, -uNext.dot(tB)).normalize();
    bishopU[i + 1] = uNext;
  }

  qRot.setFromUnitVectors(samples[sampleCount - 1].T, samples[0].T);
  const uEnd = bishopU[sampleCount - 1].clone().applyQuaternion(qRot);
  uEnd.addScaledVector(samples[0].T, -uEnd.dot(samples[0].T)).normalize();
  const r0 = new THREE.Vector3().crossVectors(samples[0].T, bishopU[0]).normalize();
  const holonomyAngle = Math.atan2(uEnd.dot(r0), uEnd.dot(bishopU[0]));

  for (let i = 0; i < sampleCount; i++) {
    const corr = -holonomyAngle * (i / sampleCount);
    const u = bishopU[i];
    const r = new THREE.Vector3().crossVectors(samples[i].T, u).normalize();
    bishopU[i] = u.clone().multiplyScalar(Math.cos(corr)).addScaledVector(r, Math.sin(corr)).normalize();
  }

  // Estimate speed profile for realistic physics-based banking
  const estSpeed = new Float64Array(sampleCount);
  const maxY = dropHeight;
  for (let i = 0; i < sampleCount; i++) {
    const z = samples[i].zone;
    if (z === 'station' || z === 'brakes') {
      estSpeed[i] = 6.0;
    } else if (z === 'lift') {
      estSpeed[i] = 5.8;
    } else if (z === 'launch') {
      estSpeed[i] = 20.0;
    } else {
      const dh = Math.max(2.0, maxY - samples[i].pos.y);
      estSpeed[i] = Math.max(11.0, Math.sqrt(2 * 9.81 * dh + 36) * 0.92);
    }
  }

  // Target roll angle relative to Bishop frame
  const rawRoll = new Float64Array(sampleCount);
  for (let i = 0; i < sampleCount; i++) {
    const s = samples[i];
    const uBase = bishopU[i];
    const rBase = new THREE.Vector3().crossVectors(s.T, uBase).normalize();

    if (s.forcedUp) {
      const proj = s.forcedUp.clone().addScaledVector(s.T, -s.forcedUp.dot(s.T)).normalize();
      rawRoll[i] = Math.atan2(proj.dot(rBase), proj.dot(uBase));
    } else {
      const kappaLat = s.kappaVec.dot(rBase);
      const v = estSpeed[i];
      const latAccel = v * v * kappaLat;
      const targetBank = Math.atan2(latAccel, 9.81);
      rawRoll[i] = Math.max(-1.26, Math.min(1.26, targetBank));
    }
  }

  // Unwrap continuous roll angles around the closed circuit
  const unwrappedRoll = new Float64Array(sampleCount);
  unwrappedRoll[0] = rawRoll[0];
  for (let i = 1; i < sampleCount; i++) {
    let diff = rawRoll[i] - (unwrappedRoll[i - 1] % (Math.PI * 2));
    while (diff > Math.PI) diff -= Math.PI * 2;
    while (diff < -Math.PI) diff += Math.PI * 2;
    unwrappedRoll[i] = unwrappedRoll[i - 1] + diff;
  }

  const totalLoopTurns = Math.round((unwrappedRoll[sampleCount - 1] - unwrappedRoll[0]) / (Math.PI * 2));
  const totalRollDelta = totalLoopTurns * Math.PI * 2;

  // Smooth roll transitions cleanly across turn entries/exits while preserving exact upright station & planar sections
  const smoothRoll = new Float64Array(sampleCount);
  const win = 14;
  for (let i = 0; i < sampleCount; i++) {
    const z = samples[i].zone;
    if (z === 'station' || z === 'lift' || z === 'launch' || z === 'drop' || z === 'loop' || z === 'airtime') {
      smoothRoll[i] = unwrappedRoll[i];
      continue;
    }
    let sum = 0;
    let wSum = 0;
    for (let k = -win; k <= win; k++) {
      const idx = i + k;
      let val;
      if (idx < 0) {
        val = unwrappedRoll[idx + sampleCount] - totalRollDelta;
      } else if (idx >= sampleCount) {
        val = unwrappedRoll[idx - sampleCount] + totalRollDelta;
      } else {
        val = unwrappedRoll[idx];
      }
      const w = 1 - Math.abs(k) / (win + 1);
      sum += val * w;
      wSum += w;
    }
    smoothRoll[i] = sum / wSum;
  }

  // Build final orthonormal (T, N, B) frame at every sample
  for (let i = 0; i < sampleCount; i++) {
    const s = samples[i];
    const uBase = bishopU[i];
    const rBase = new THREE.Vector3().crossVectors(s.T, uBase).normalize();
    const phi = smoothRoll[i];
    s.roll = phi;
    s.N.copy(uBase).multiplyScalar(Math.cos(phi)).addScaledVector(rBase, Math.sin(phi)).normalize();
    s.B.crossVectors(s.T, s.N).normalize();
  }

  // Zone boundaries
  const zones = {
    stationEnd: 0,
    liftStart: 0,
    liftEnd: 0,
    brakeStart: totalRawLen
  };
  for (let i = 0; i < sampleCount; i++) {
    if (samples[i].zone === 'station') zones.stationEnd = samples[i].s;
    if ((samples[i].zone === 'lift' || samples[i].zone === 'launch') && zones.liftStart === 0) zones.liftStart = samples[i].s;
    if (samples[i].zone === 'lift' || samples[i].zone === 'launch') zones.liftEnd = samples[i].s;
  }
  for (let i = sampleCount - 1; i >= 0; i--) {
    if (samples[i].zone === 'brakes') zones.brakeStart = samples[i].s;
    else break;
  }

  let maxEstSpeed = 0;
  let maxEstG = 1;
  for (let i = 0; i < sampleCount; i++) {
    const s = samples[i];
    const v = estSpeed[i];
    if (v > maxEstSpeed) maxEstSpeed = v;
    const gEst = (v * v * s.kappaVec.dot(s.N)) / 9.81 + s.N.y;
    if (gEst > maxEstG) maxEstG = gEst;
  }

  return {
    samples,
    sampleCount,
    totalLength: totalRawLen,
    ds,
    zones,
    config: { ...config, dropHeight, corkscrewCount, propulsion },
    stats: {
      length: Math.round(totalRawLen),
      estTopSpeedKmh: Math.round(maxEstSpeed * 3.6),
      inversions: 1 + corkscrewCount,
      estPeakG: Math.min(5.0, Math.max(3.6, Number(maxEstG.toFixed(1))))
    },
    sampleAt(sInput, out) {
      const L = totalRawLen;
      let sMod = sInput % L;
      if (sMod < 0) sMod += L;
      const fIdx = sMod / ds;
      const i0 = Math.floor(fIdx) % sampleCount;
      const i1 = (i0 + 1) % sampleCount;
      const a = fIdx - Math.floor(fIdx);
      const A = samples[i0];
      const B = samples[i1];
      out.pos.lerpVectors(A.pos, B.pos, a);
      out.T.lerpVectors(A.T, B.T, a).normalize();
      out.N.lerpVectors(A.N, B.N, a).normalize();
      out.B.crossVectors(out.T, out.N).normalize();
      out.N.crossVectors(out.B, out.T).normalize();
      out.kappaVec.lerpVectors(A.kappaVec, B.kappaVec, a);
      out.zone = A.zone;
      out.s = sMod;
      return out;
    }
  };
}

function buildClosedTubeGeometry(points, radius, radialSegments = 8) {
  const n = points.length;
  const ringVerts = radialSegments + 1;
  const positions = new Float32Array(n * ringVerts * 3);
  const normals = new Float32Array(n * ringVerts * 3);
  const indices = [];

  const tangents = new Array(n);
  for (let i = 0; i < n; i++) {
    const prev = points[(i - 1 + n) % n];
    const next = points[(i + 1) % n];
    tangents[i] = new THREE.Vector3().subVectors(next, prev).normalize();
  }

  let up = new THREE.Vector3(0, 1, 0);
  if (Math.abs(up.dot(tangents[0])) > 0.9) up.set(1, 0, 0);
  const q = new THREE.Quaternion();
  const normal = new THREE.Vector3();
  const binormal = new THREE.Vector3();

  for (let i = 0; i < n; i++) {
    const T = tangents[i];
    if (i > 0) {
      q.setFromUnitVectors(tangents[i - 1], T);
      up.applyQuaternion(q);
    }
    up.addScaledVector(T, -up.dot(T)).normalize();
    binormal.crossVectors(T, up).normalize();

    const p = points[i];
    for (let j = 0; j <= radialSegments; j++) {
      const ang = (j / radialSegments) * Math.PI * 2;
      const ca = Math.cos(ang);
      const sa = Math.sin(ang);
      normal.copy(up).multiplyScalar(ca).addScaledVector(binormal, sa).normalize();

      const idx = (i * ringVerts + j) * 3;
      positions[idx] = p.x + normal.x * radius;
      positions[idx + 1] = p.y + normal.y * radius;
      positions[idx + 2] = p.z + normal.z * radius;
      normals[idx] = normal.x;
      normals[idx + 1] = normal.y;
      normals[idx + 2] = normal.z;
    }
  }

  for (let i = 0; i < n; i++) {
    const nextI = (i + 1) % n;
    for (let j = 0; j < radialSegments; j++) {
      const a = i * ringVerts + j;
      const b = nextI * ringVerts + j;
      const c = nextI * ringVerts + (j + 1);
      const d = i * ringVerts + (j + 1);
      indices.push(a, b, d, b, c, d);
    }
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  geo.setAttribute('normal', new THREE.BufferAttribute(normals, 3));
  geo.setIndex(indices);
  return geo;
}

export function buildTrackMeshes(track, liveryKey = 'crimson') {
  const livery = LIVERIES[liveryKey] || LIVERIES.crimson;
  const group = new THREE.Group();
  const samples = track.samples;
  const step = 2;
  const ringPts = [];
  for (let i = 0; i < samples.length; i += step) {
    ringPts.push(samples[i]);
  }

  const halfGauge = 0.60;
  const spineDrop = 0.56;

  const leftPts = ringPts.map((s) => s.pos.clone().addScaledVector(s.B, -halfGauge));
  const rightPts = ringPts.map((s) => s.pos.clone().addScaledVector(s.B, halfGauge));
  const spinePts = ringPts.map((s) => s.pos.clone().addScaledVector(s.N, -spineDrop));

  const railMat = new THREE.MeshStandardMaterial({
    color: livery.rail,
    metalness: 0.85,
    roughness: 0.22
  });
  const spineMat = new THREE.MeshStandardMaterial({
    color: livery.spine,
    metalness: 0.45,
    roughness: 0.32
  });
  const supportMat = new THREE.MeshStandardMaterial({
    color: livery.support,
    metalness: 0.55,
    roughness: 0.48
  });
  const footingMat = new THREE.MeshStandardMaterial({
    color: 0x9aa0a6,
    roughness: 0.88,
    metalness: 0.05
  });

  const leftRailMesh = new THREE.Mesh(buildClosedTubeGeometry(leftPts, 0.088, 9), railMat);
  const rightRailMesh = new THREE.Mesh(buildClosedTubeGeometry(rightPts, 0.088, 9), railMat);
  const spineMesh = new THREE.Mesh(buildClosedTubeGeometry(spinePts, 0.22, 10), spineMat);
  leftRailMesh.castShadow = true;
  rightRailMesh.castShadow = true;
  spineMesh.castShadow = true;
  spineMesh.receiveShadow = true;
  group.add(leftRailMesh, rightRailMesh, spineMesh);

  // Crossties
  const tieIndices = [];
  for (let i = 0; i < samples.length; i += 3) {
    tieIndices.push(i);
  }
  const tieCount = tieIndices.length;

  const crossbarGeo = new THREE.BoxGeometry(halfGauge * 2 + 0.08, 0.09, 0.14);
  const crossbarInst = new THREE.InstancedMesh(crossbarGeo, spineMat, tieCount);
  crossbarInst.castShadow = true;

  const strutLen = Math.hypot(halfGauge, spineDrop);
  const strutGeo = new THREE.BoxGeometry(0.08, strutLen, 0.12);
  const leftStrutInst = new THREE.InstancedMesh(strutGeo, spineMat, tieCount);
  const rightStrutInst = new THREE.InstancedMesh(strutGeo, spineMat, tieCount);

  const mat4 = new THREE.Matrix4();
  const basis = new THREE.Matrix4();
  const q = new THREE.Quaternion();
  const pos = new THREE.Vector3();
  const scale = new THREE.Vector3(1, 1, 1);

  const strutAngle = Math.atan2(halfGauge, spineDrop);
  const qLeft = new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 0, 1), strutAngle);
  const qRight = new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 0, 1), -strutAngle);
  const qTmp = new THREE.Quaternion();

  for (let k = 0; k < tieCount; k++) {
    const s = samples[tieIndices[k]];
    basis.makeBasis(s.B, s.N, s.T.clone().negate());
    q.setFromRotationMatrix(basis);

    pos.copy(s.pos).addScaledVector(s.N, -0.06);
    mat4.compose(pos, q, scale);
    crossbarInst.setMatrixAt(k, mat4);

    pos.copy(s.pos).addScaledVector(s.B, -halfGauge * 0.5).addScaledVector(s.N, -spineDrop * 0.5);
    qTmp.copy(q).multiply(qLeft);
    mat4.compose(pos, qTmp, scale);
    leftStrutInst.setMatrixAt(k, mat4);

    pos.copy(s.pos).addScaledVector(s.B, halfGauge * 0.5).addScaledVector(s.N, -spineDrop * 0.5);
    qTmp.copy(q).multiply(qRight);
    mat4.compose(pos, qTmp, scale);
    rightStrutInst.setMatrixAt(k, mat4);
  }
  crossbarInst.instanceMatrix.needsUpdate = true;
  leftStrutInst.instanceMatrix.needsUpdate = true;
  rightStrutInst.instanceMatrix.needsUpdate = true;
  group.add(crossbarInst, leftStrutInst, rightStrutInst);

  // Lift chain trough / LSM stators / Brake fins
  const liftSamples = [];
  const brakeSamples = [];
  for (let i = 0; i < samples.length; i += 2) {
    const z = samples[i].zone;
    if (z === 'lift' || z === 'launch') liftSamples.push(samples[i]);
    if (z === 'brakes') brakeSamples.push(samples[i]);
  }

  if (liftSamples.length > 0) {
    const isLaunch = track.config.propulsion === 'launch';
    const finGeo = isLaunch
      ? new THREE.BoxGeometry(0.16, 0.22, 0.65)
      : new THREE.BoxGeometry(0.18, 0.08, 0.92);
    const finMat = isLaunch
      ? new THREE.MeshStandardMaterial({
          color: 0x1ee3cf,
          emissive: 0x0ea89d,
          emissiveIntensity: 1.3,
          metalness: 0.4,
          roughness: 0.25
        })
      : new THREE.MeshStandardMaterial({
          color: 0x2a313c,
          metalness: 0.7,
          roughness: 0.4
        });
    const liftInst = new THREE.InstancedMesh(finGeo, finMat, liftSamples.length);
    for (let k = 0; k < liftSamples.length; k++) {
      const s = liftSamples[k];
      basis.makeBasis(s.B, s.N, s.T.clone().negate());
      q.setFromRotationMatrix(basis);
      pos.copy(s.pos).addScaledVector(s.N, isLaunch ? 0.03 : -0.02);
      mat4.compose(pos, q, scale);
      liftInst.setMatrixAt(k, mat4);
    }
    liftInst.instanceMatrix.needsUpdate = true;
    group.add(liftInst);

    if (!isLaunch) {
      const catStep = 2;
      const catCount = Math.floor(liftSamples.length / catStep);
      const stepGeo = new THREE.BoxGeometry(0.85, 0.06, 1.7);
      const railPostGeo = new THREE.BoxGeometry(0.05, 0.95, 0.05);
      const catMat = new THREE.MeshStandardMaterial({ color: 0x5c6672, metalness: 0.4, roughness: 0.65 });
      const catInst = new THREE.InstancedMesh(stepGeo, catMat, catCount);
      const postInst = new THREE.InstancedMesh(railPostGeo, railMat, catCount);
      for (let k = 0; k < catCount; k++) {
        const s = liftSamples[k * catStep];
        basis.makeBasis(s.B, s.N, s.T.clone().negate());
        q.setFromRotationMatrix(basis);
        pos.copy(s.pos).addScaledVector(s.B, 1.15).addScaledVector(s.N, -0.15);
        mat4.compose(pos, q, scale);
        catInst.setMatrixAt(k, mat4);

        pos.copy(s.pos).addScaledVector(s.B, 1.54).addScaledVector(s.N, 0.34);
        mat4.compose(pos, q, scale);
        postInst.setMatrixAt(k, mat4);
      }
      catInst.instanceMatrix.needsUpdate = true;
      postInst.instanceMatrix.needsUpdate = true;
      group.add(catInst, postInst);
    }
  }

  if (brakeSamples.length > 0) {
    const brkGeo = new THREE.BoxGeometry(0.14, 0.22, 0.72);
    const brkMat = new THREE.MeshStandardMaterial({
      color: 0xff9f38,
      emissive: 0x552200,
      emissiveIntensity: 0.45,
      metalness: 0.6,
      roughness: 0.35
    });
    const brkInst = new THREE.InstancedMesh(brkGeo, brkMat, brakeSamples.length);
    for (let k = 0; k < brakeSamples.length; k++) {
      const s = brakeSamples[k];
      basis.makeBasis(s.B, s.N, s.T.clone().negate());
      q.setFromRotationMatrix(basis);
      pos.copy(s.pos).addScaledVector(s.N, 0.02);
      mat4.compose(pos, q, scale);
      brkInst.setMatrixAt(k, mat4);
    }
    brkInst.instanceMatrix.needsUpdate = true;
    group.add(brkInst);
  }

  // Steel Support Columns + Concrete Footings
  const supportSpecs = [];
  const supportSpacing = 32;
  for (let i = 10; i < samples.length - 10; i += supportSpacing) {
    const s = samples[i];
    if (s.zone === 'station') continue;
    // Keep top of vertical loop soaring cleanly without overhanging poles blocking front-seat view
    if (s.zone === 'loop' && s.N.y < 0.0) continue;
    const attach = s.pos.clone().addScaledVector(s.N, -spineDrop);
    let lateralClear = 0;
    if (s.zone === 'loop') {
      lateralClear = 4.6;
    } else if (s.N.y < 0.25) {
      lateralClear = -4.4;
    }
    const groundY = Math.max(-4.0, getTerrainHeight(attach.x + lateralClear, attach.z));
    if (attach.y - groundY > 1.8) {
      supportSpecs.push({
        top: attach,
        foot: new THREE.Vector3(attach.x + lateralClear, groundY - 0.5, attach.z),
        groundY
      });
    }
  }

  if (supportSpecs.length > 0) {
    const colGeo = new THREE.CylinderGeometry(0.28, 0.36, 1, 10);
    const footGeo = new THREE.CylinderGeometry(0.75, 0.92, 1.4, 12);
    const colInst = new THREE.InstancedMesh(colGeo, supportMat, supportSpecs.length);
    const footInst = new THREE.InstancedMesh(footGeo, footingMat, supportSpecs.length);
    colInst.castShadow = true;
    colInst.receiveShadow = true;
    footInst.receiveShadow = true;

    const upY = new THREE.Vector3(0, 1, 0);
    const dir = new THREE.Vector3();
    for (let k = 0; k < supportSpecs.length; k++) {
      const sp = supportSpecs[k];
      dir.subVectors(sp.top, sp.foot);
      const len = dir.length();
      dir.normalize();
      q.setFromUnitVectors(upY, dir);
      pos.copy(sp.foot).addScaledVector(dir, len * 0.5);
      mat4.compose(pos, q, new THREE.Vector3(1, len, 1));
      colInst.setMatrixAt(k, mat4);

      q.identity();
      pos.set(sp.foot.x, sp.groundY + 0.15, sp.foot.z);
      mat4.compose(pos, q, new THREE.Vector3(1, 1, 1));
      footInst.setMatrixAt(k, mat4);
    }
    colInst.instanceMatrix.needsUpdate = true;
    footInst.instanceMatrix.needsUpdate = true;
    group.add(colInst, footInst);
  }

  return group;
}
