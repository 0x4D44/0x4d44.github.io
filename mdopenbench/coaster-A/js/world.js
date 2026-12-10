import * as THREE from 'three';
import { at, BASE_Y, START_S } from './track.js';

export const COLOURS = {
  Neon: { rail: 0xff3fc8, glow: 0xff2aa6 },
  Ice: { rail: 0xbff1ff, glow: 0x55d8ff },
  Ember: { rail: 0xffb347, glow: 0xff6a1a },
};

const GROUND_Y = -2.4;
let seed = 7;
const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;

export function buildEnvironment(scene, track) {
  scene.background = new THREE.Color(0x070b1f);
  scene.fog = new THREE.FogExp2(0x11163a, 0.0013);
  const hemi = new THREE.HemisphereLight(0x7f8cff, 0x1a2a1c, 0.9);
  const moon = new THREE.DirectionalLight(0xbfd0ff, 1.6);
  moon.position.set(-300, 400, 200);
  scene.add(hemi, moon);

  const sky = new THREE.Mesh(new THREE.SphereGeometry(1800, 24, 14), new THREE.ShaderMaterial({
    side: THREE.BackSide,
    depthWrite: false,
    fog: false,
    uniforms: { top: { value: new THREE.Color(0x03050f) }, horizon: { value: new THREE.Color(0x3a2550) } },
    vertexShader: 'varying vec3 vP; void main(){ vP = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
    fragmentShader: 'uniform vec3 top; uniform vec3 horizon; varying vec3 vP; void main(){ float h = clamp(vP.y * 1.8, 0.0, 1.0); gl_FragColor = vec4(mix(horizon, top, pow(h, 0.5)), 1.0); }',
  }));
  scene.add(sky);

  const stars = new Float32Array(2400 * 3);
  for (let i = 0; i < 2400; i++) {
    const th = rnd() * Math.PI * 2, ph = Math.acos(rnd() * 0.95 + 0.05);
    stars.set([1200 * Math.sin(ph) * Math.cos(th), 1200 * Math.cos(ph), 1200 * Math.sin(ph) * Math.sin(th)], i * 3);
  }
  const sg = new THREE.BufferGeometry();
  sg.setAttribute('position', new THREE.BufferAttribute(stars, 3));
  scene.add(new THREE.Points(sg, new THREE.PointsMaterial({ color: 0xffffff, size: 2.2, sizeAttenuation: false, fog: false })));

  const moonMesh = new THREE.Mesh(new THREE.SphereGeometry(38, 32, 16), new THREE.MeshBasicMaterial({ color: 0xfff1d6, fog: false }));
  moonMesh.position.set(-520, 520, -820);
  scene.add(moonMesh);

  const ground = new THREE.Mesh(new THREE.CircleGeometry(2400, 64), new THREE.MeshStandardMaterial({ color: 0x143322, roughness: 1 }));
  ground.rotation.x = -Math.PI / 2;
  ground.position.y = GROUND_Y;
  scene.add(ground);

  const lake = new THREE.Mesh(new THREE.CircleGeometry(170, 64), new THREE.MeshStandardMaterial({ color: 0x0c2e52, metalness: 0.6, roughness: 0.08 }));
  lake.rotation.x = -Math.PI / 2;
  lake.position.set(230, GROUND_Y + 0.05, -150);
  scene.add(lake);

  const mtnGeo = new THREE.ConeGeometry(1, 1, 5, 1);
  const mtn = new THREE.InstancedMesh(mtnGeo, new THREE.MeshStandardMaterial({ color: 0x1d1a40, roughness: 1, flatShading: true }), 48);
  const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), sc = new THREE.Vector3(), ps = new THREE.Vector3();
  for (let i = 0; i < 48; i++) {
    const a = (i / 48) * Math.PI * 2 + rnd() * 0.1;
    const h = 120 + rnd() * 240, w = 180 + rnd() * 160;
    ps.set(Math.cos(a) * 1500, GROUND_Y + h / 2 - 20, Math.sin(a) * 1500);
    sc.set(w, h, w);
    m4.compose(ps, q, sc);
    mtn.setMatrixAt(i, m4);
  }
  scene.add(mtn);

  const trunkGeo = new THREE.CylinderGeometry(0.35, 0.5, 3, 5);
  const canopyGeo = new THREE.ConeGeometry(2.6, 8, 6);
  const trunks = new THREE.InstancedMesh(trunkGeo, new THREE.MeshStandardMaterial({ color: 0x3a2a1c, roughness: 1 }), 320);
  const canopies = new THREE.InstancedMesh(canopyGeo, new THREE.MeshStandardMaterial({ color: 0x1f5c3e, roughness: 0.9, flatShading: true }), 320);
  let n = 0;
  while (n < 320) {
    const x = (rnd() - 0.5) * 900, z = (rnd() - 0.5) * 900;
    const inTrack = x > -150 && x < 25 && z > -330 && z < 110;
    const nearLake = Math.hypot(x - 230, z + 150) < 200;
    const nearWheel = Math.hypot(x - 60, z + 60) < 40;
    if (inTrack || nearLake || nearWheel) continue;
    const k = 0.8 + rnd() * 0.9;
    ps.set(x, GROUND_Y + 1.5 * k, z);
    sc.set(k, k, k);
    m4.compose(ps, q, sc);
    trunks.setMatrixAt(n, m4);
    ps.set(x, GROUND_Y + 6 * k, z);
    m4.compose(ps, q, sc);
    canopies.setMatrixAt(n, m4);
    n++;
  }
  scene.add(trunks, canopies);

  const wheel = buildWheel(scene);
  buildStation(scene);
  buildLamps(scene);
  return { mtn, moon: moonMesh, wheel: wheel.userData.wheel };
}

function buildWheel(scene) {
  const g = new THREE.Group();
  g.position.set(60, 0, -60);
  const wheel = new THREE.Group();
  wheel.position.y = 34;
  const ring = new THREE.Mesh(new THREE.TorusGeometry(22, 0.5, 6, 48), new THREE.MeshStandardMaterial({ color: 0xc0c8e0, metalness: 0.6, roughness: 0.4 }));
  wheel.add(ring);
  const spokeMat = new THREE.MeshStandardMaterial({ color: 0x8e98b8, metalness: 0.6, roughness: 0.4 });
  const spokeGeo = new THREE.CylinderGeometry(0.2, 0.2, 44, 4);
  for (let i = 0; i < 8; i++) {
    const sp = new THREE.Mesh(spokeGeo, spokeMat);
    sp.rotation.z = (i / 8) * Math.PI;
    wheel.add(sp);
  }
  const gondGeo = new THREE.BoxGeometry(2.2, 2.6, 2.2);
  const cols = [0xff4fa3, 0x4fd6ff, 0xffd04f, 0x8dff6a];
  for (let i = 0; i < 16; i++) {
    const a = (i / 16) * Math.PI * 2;
    const c = new THREE.Mesh(gondGeo, new THREE.MeshStandardMaterial({ color: cols[i % 4], emissive: cols[i % 4], emissiveIntensity: 0.55 }));
    c.position.set(Math.cos(a) * 22, Math.sin(a) * 22, 0);
    wheel.add(c);
  }
  const legMat = new THREE.MeshStandardMaterial({ color: 0x5a6280, metalness: 0.5, roughness: 0.5 });
  for (const x of [-9, 9]) {
    const leg = new THREE.Mesh(new THREE.BoxGeometry(1, 36, 1), legMat);
    leg.position.set(x, 17, 0);
    leg.rotation.z = x > 0 ? -0.2 : 0.2;
    g.add(leg);
  }
  g.add(wheel);
  g.userData.wheel = wheel;
  scene.add(g);
  return g;
}

function buildStation(scene) {
  const mat = new THREE.MeshStandardMaterial({ color: 0x3b3f58, roughness: 0.8 });
  const deck = new THREE.Mesh(new THREE.BoxGeometry(12, 2.4, 70), mat);
  deck.position.set(0, BASE_Y - 1.4, -30);
  scene.add(deck);
  const roofMat = new THREE.MeshStandardMaterial({ color: 0x2a2140, roughness: 0.6 });
  const roof = new THREE.Mesh(new THREE.BoxGeometry(14, 0.5, 40), roofMat);
  roof.position.set(-1, 8, -18);
  scene.add(roof);
  const postGeo = new THREE.CylinderGeometry(0.25, 0.25, 7, 6);
  for (const z of [-2, -14, -26, -36]) {
    for (const x of [-6, 4]) {
      const p = new THREE.Mesh(postGeo, mat);
      p.position.set(x, 4.5, z);
      scene.add(p);
    }
  }
}

function buildLamps(scene) {
  const geo = new THREE.SphereGeometry(0.45, 8, 6);
  const mat = new THREE.MeshBasicMaterial({ color: 0xffd77a });
  const inst = new THREE.InstancedMesh(geo, mat, 40);
  const m = new THREE.Matrix4();
  for (let i = 0; i < 40; i++) {
    const z = 6 - i * 2.2;
    m.makeTranslation(i % 2 ? 6.5 : -7.5, 7.7, z);
    inst.setMatrixAt(i, m);
  }
  scene.add(inst);
  const lamp = new THREE.PointLight(0xffc878, 40, 30, 1.6);
  lamp.position.set(0, 8, -20);
  scene.add(lamp);
}

const TIE_EVERY = 3;
const PILLAR_EVERY = 8;

function sweepRail(track, lateral, color, glowMat) {
  const n = track.n;
  const pos = [], idx = [];
  const w = 0.09;
  const corners = [[-w, -w], [w, -w], [w, w], [-w, w]];
  for (let k = 0; k <= n; k++) {
    const i = k % n;
    const p = track.p.subarray(i * 3, i * 3 + 3);
    const r = track.r.subarray(i * 3, i * 3 + 3);
    const u = track.u.subarray(i * 3, i * 3 + 3);
    for (const [a, b] of corners) {
      const o = lateral + a;
      pos.push(p[0] + r[0] * o + u[0] * (b + 0.05), p[1] + r[1] * o + u[1] * (b + 0.05), p[2] + r[2] * o + u[2] * (b + 0.05));
    }
  }
  for (let k = 0; k < n; k++) {
    for (let c = 0; c < 4; c++) {
      const cb = (c + 1) % 4;
      const a0 = k * 4 + c, a1 = k * 4 + cb, b0 = (k + 1) * 4 + c, b1 = (k + 1) * 4 + cb;
      idx.push(a0, b0, a1, a1, b0, b1);
    }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setIndex(idx);
  g.computeVertexNormals();
  return new THREE.Mesh(g, glowMat);
}

export function buildTrackMeshes(track, colour) {
  const group = new THREE.Group();
  const railMat = new THREE.MeshStandardMaterial({ color: colour.rail, emissive: colour.glow, emissiveIntensity: 0.55, metalness: 0.7, roughness: 0.3, side: THREE.DoubleSide });
  group.add(sweepRail(track, 0.72, colour.rail, railMat));
  group.add(sweepRail(track, -0.72, colour.rail, railMat));

  const tieCount = Math.floor(track.n / TIE_EVERY);
  const ties = new THREE.InstancedMesh(new THREE.BoxGeometry(2.2, 0.12, 0.22), new THREE.MeshStandardMaterial({ color: 0x3a2e28, roughness: 1 }), tieCount);
  const pillarIdx = [];
  const m = new THREE.Matrix4(), basis = new THREE.Matrix4();
  for (let k = 0; k < tieCount; k++) {
    const i = k * TIE_EVERY;
    const p = track.p.subarray(i * 3, i * 3 + 3);
    const r = track.r.subarray(i * 3, i * 3 + 3);
    const u = track.u.subarray(i * 3, i * 3 + 3);
    const t = track.t.subarray(i * 3, i * 3 + 3);
    basis.makeBasis(new THREE.Vector3(r[0], r[1], r[2]), new THREE.Vector3(u[0], u[1], u[2]), new THREE.Vector3(-t[0], -t[1], -t[2]));
    m.copy(basis).setPosition(p[0] - u[0] * 0.14, p[1] - u[1] * 0.14, p[2] - u[2] * 0.14);
    ties.setMatrixAt(k, m);
  }
  group.add(ties);

  for (let i = 0; i < track.n; i += PILLAR_EVERY) {
    if (track.p[i * 3 + 1] > 2.4) pillarIdx.push(i);
  }
  const pillars = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.22, 0.32, 1, 6), new THREE.MeshStandardMaterial({ color: 0x6a7090, metalness: 0.4, roughness: 0.6 }), Math.max(1, pillarIdx.length));
  const q = new THREE.Quaternion(), sc = new THREE.Vector3(), ps = new THREE.Vector3();
  pillarIdx.forEach((i, k) => {
    const y0 = -2.4, y1 = track.p[i * 3 + 1] - 0.3;
    ps.set(track.p[i * 3], (y0 + y1) / 2, track.p[i * 3 + 2]);
    sc.set(1, y1 - y0, 1);
    m.compose(ps, q, sc);
    pillars.setMatrixAt(k, m);
  });
  group.add(pillars);
  return group;
}

const CAR_LEN = 3.6, CAR_GAP = 4.4, BOGIE = 1.5;
export const CAR_COUNT = 4;

export function buildTrain(colour) {
  const cars = [];
  const palette = [colour.rail, 0x2ee6d6, 0xffd23f, 0x7ff0a0];
  for (let i = 0; i < CAR_COUNT; i++) {
    const g = new THREE.Group();
    const body = new THREE.Mesh(new THREE.BoxGeometry(2.0, 0.9, CAR_LEN), new THREE.MeshStandardMaterial({ color: palette[i], roughness: 0.4, metalness: 0.2 }));
    body.position.y = 0.35;
    g.add(body);
    const seat = new THREE.Mesh(new THREE.BoxGeometry(1.7, 0.7, 1.4), new THREE.MeshStandardMaterial({ color: 0x1b1b2e, roughness: 0.9 }));
    seat.position.set(0, 0.85, 0.5);
    g.add(seat);
    const bar = new THREE.Mesh(new THREE.BoxGeometry(2.2, 0.25, 0.2), new THREE.MeshStandardMaterial({ color: 0x20243a, roughness: 0.7 }));
    bar.position.set(0, 1.25, 0.6);
    g.add(bar);
    g.matrixAutoUpdate = false;
    cars.push(g);
  }
  return cars;
}

export function placeTrain(track, cars, s) {
  const basisM = new THREE.Matrix4();
  const fwd = new THREE.Vector3(), up = new THREE.Vector3(), rt = new THREE.Vector3();
  const out = { centre: null, fwd: null, up: null };
  const bf = {}, br = {};
  cars.forEach((car, i) => {
    const sc = s - i * CAR_GAP;
    const f = at(track, sc + BOGIE, bf), b = at(track, sc - BOGIE, br);
    const mid = at(track, sc);
    fwd.set(f.p[0] - b.p[0], f.p[1] - b.p[1], f.p[2] - b.p[2]).normalize();
    up.set(f.u[0] + b.u[0] + mid.u[0], f.u[1] + b.u[1] + mid.u[1], f.u[2] + b.u[2] + mid.u[2]);
    up.addScaledVector(fwd, -up.dot(fwd)).normalize();
    rt.crossVectors(fwd, up).normalize();
    const cx = (f.p[0] + b.p[0]) / 2 + up.x * 0.55, cy = (f.p[1] + b.p[1]) / 2 + up.y * 0.55, cz = (f.p[2] + b.p[2]) / 2 + up.z * 0.55;
    basisM.makeBasis(rt, up, fwd.clone().negate());
    basisM.setPosition(cx, cy, cz);
    car.matrix.copy(basisM);
    car.matrixWorldNeedsUpdate = true;
    if (i === 0) {
      out.centre = [cx, cy, cz];
      out.fwd = fwd.clone();
      out.up = up.clone();
    }
  });
  return out;
}

export { START_S };
