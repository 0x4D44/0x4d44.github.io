import * as THREE from 'three';

export const HALF_W = 8;
export const N = 1200;
const RX = 230, RZ = 150, NCTRL = 24;
const RISE = 18, LIP = 7.2, CLIFF = 3;

const wrapA = a => Math.atan2(Math.sin(a), Math.cos(a));

function canvasTex(w, h, draw, rep = 1) {
  const c = document.createElement('canvas');
  c.width = w; c.height = h;
  draw(c.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.repeat.set(rep, rep);
  t.anisotropy = 8;
  return t;
}

export function nearestIdx(T, x, z, hint) {
  let best = 0, bd = Infinity;
  const full = hint == null;
  for (let d = full ? 0 : -50; d <= (full ? N - 1 : 50); d++) {
    const i = full ? d : (hint + d + N) % N;
    const dx = T.px[i] - x, dz = T.pz[i] - z, dd = dx * dx + dz * dz;
    if (dd < bd) { bd = dd; best = i; }
  }
  return best;
}

export function buildTrack(scene) {
  const ctrl = [];
  for (let k = 0; k < NCTRL; k++) {
    const th = (k / NCTRL) * Math.PI * 2;
    const d1 = wrapA(th - 0.9), d2 = wrapA(th - 3.7);
    const r = 1 - 0.3 * Math.exp(-(d1 * d1) / 0.06) - 0.22 * Math.exp(-(d2 * d2) / 0.08);
    ctrl.push(new THREE.Vector3(RX * r * Math.cos(th), 0, RZ * r * Math.sin(th)));
  }
  const curve = new THREE.CatmullRomCurve3(ctrl, true, 'centripetal');
  const sp = curve.getSpacedPoints(N);

  const px = new Float64Array(N), pz = new Float64Array(N);
  const tx = new Float64Array(N), tz = new Float64Array(N);
  const nx = new Float64Array(N), nz = new Float64Array(N), hgt = new Float64Array(N);
  for (let i = 0; i < N; i++) { px[i] = sp[i].x; pz[i] = sp[i].z; }
  let L = 0;
  for (let i = 0; i < N; i++) {
    const j = (i + 1) % N;
    L += Math.hypot(px[j] - px[i], pz[j] - pz[i]);
  }
  const ds = L / N;
  for (let i = 0; i < N; i++) {
    const a = (i - 1 + N) % N, b = (i + 1) % N;
    const dx = px[b] - px[a], dz = pz[b] - pz[a], len = Math.hypot(dx, dz);
    tx[i] = dx / len; tz[i] = dz / len;
    nx[i] = -tz[i]; nz[i] = tx[i];
  }
  let iTop = 0;
  for (let i = 0; i < N; i++) if (pz[i] > pz[iTop]) iTop = i;
  const jumpS = iTop * ds - 6;
  for (let i = 0; i < N; i++) {
    let u = (i * ds - jumpS) % L;
    if (u < 0) u += L;
    hgt[i] = u < RISE ? (LIP / RISE) * u : u < RISE + CLIFF ? LIP * (1 - (u - RISE) / CLIFF) : 0;
  }

  const T = {
    N, ds, L, px, pz, tx, tz, nx, nz, hgt,
    pads: [{ i0: 60, i1: 74 }, { i0: 600, i1: 614 }, { i0: 880, i1: 894 }],
    start: { x: px[0], z: pz[0], h: Math.atan2(tx[0], tz[0]) },
  };

  const group = new THREE.Group();
  scene.add(group);
  const trackMat = new THREE.MeshStandardMaterial({ vertexColors: true, side: THREE.DoubleSide, roughness: 0.88 });

  function makeMesh(pos, nor, col, ind, mat) {
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    g.setAttribute('normal', new THREE.BufferAttribute(nor, 3));
    g.setAttribute('color', new THREE.BufferAttribute(col, 3));
    g.setIndex(ind);
    const m = new THREE.Mesh(g, mat);
    group.add(m);
    return m;
  }
  function strip(i0, i1, offA, offB, lift, colorAt, mat = trackMat) {
    const n = i1 - i0 + 1;
    const pos = new Float32Array(n * 6), nor = new Float32Array(n * 6), col = new Float32Array(n * 6);
    const ind = [];
    for (let k = 0; k < n; k++) {
      const i = (i0 + k) % N;
      const y = hgt[i] + lift;
      const ax = px[i] + nx[i] * offA, az = pz[i] + nz[i] * offA;
      const bx = px[i] + nx[i] * offB, bz = pz[i] + nz[i] * offB;
      pos.set([ax, y, az, bx, y, bz], k * 6);
      nor.set([0, 1, 0, 0, 1, 0], k * 6);
      const c = colorAt(k, i);
      col.set([c[0], c[1], c[2], c[0], c[1], c[2]], k * 6);
      if (k < n - 1) ind.push(2 * k, 2 * k + 2, 2 * k + 1, 2 * k + 1, 2 * k + 2, 2 * k + 3);
    }
    return makeMesh(pos, nor, col, ind, mat);
  }
  function wall(off, yb, colorAt) {
    const n = N + 1;
    const pos = new Float32Array(n * 6), nor = new Float32Array(n * 6), col = new Float32Array(n * 6);
    const ind = [];
    const sg = Math.sign(off);
    for (let k = 0; k < n; k++) {
      const i = k % N;
      const x = px[i] + nx[i] * off, z = pz[i] + nz[i] * off;
      const top = hgt[i] + 0.03;
      pos.set([x, yb, z, x, top, z], k * 6);
      const vx = nx[i] * sg, vz = nz[i] * sg;
      nor.set([vx, 0, vz, vx, 0, vz], k * 6);
      const c = colorAt(k, i);
      col.set([c[0], c[1], c[2], c[0], c[1], c[2]], k * 6);
      if (k < n - 1) ind.push(2 * k, 2 * k + 2, 2 * k + 1, 2 * k + 1, 2 * k + 2, 2 * k + 3);
    }
    return makeMesh(pos, nor, col, ind, trackMat);
  }

  const asphalt = [0.25, 0.26, 0.29];
  const white = [0.95, 0.95, 0.92];
  strip(0, N, -HALF_W, HALF_W, 0.03, () => asphalt);
  strip(0, N, -0.22, 0.22, 0.035, k => (Math.floor(k / 6) % 2 ? white : asphalt));
  const stripes = k => (Math.floor(k / 3) % 2 ? [0.9, 0.12, 0.1] : [0.95, 0.95, 0.95]);
  strip(0, N, HALF_W, HALF_W + 1.2, 0.03, stripes);
  strip(0, N, -HALF_W - 1.2, -HALF_W, 0.03, stripes);
  const skirt = [0.42, 0.36, 0.3];
  wall(HALF_W + 1.2, -1.5, () => skirt);
  wall(-HALF_W - 1.2, -1.5, () => skirt);

  const checker = canvasTex(256, 64, (g, w, h) => {
    for (let i = 0; i < 8; i++) for (let j = 0; j < 2; j++) {
      g.fillStyle = (i + j) % 2 ? '#111' : '#fff';
      g.fillRect(i * w / 8, j * h / 2, w / 8, h / 2);
    }
  });
  const line = new THREE.Mesh(
    new THREE.PlaneGeometry(2 * HALF_W, 2.4).rotateX(-Math.PI / 2),
    new THREE.MeshStandardMaterial({ map: checker, roughness: 0.6 }));
  line.position.set(px[0], hgt[0] + 0.05, pz[0]);
  line.rotation.y = T.start.h;
  scene.add(line);

  for (const p of T.pads) {
    strip(p.i0, p.i1, -HALF_W * 0.85, HALF_W * 0.85, 0.05,
      k => (Math.floor(k / 2) % 2 ? [1, 0.9, 0.1] : [1, 0.5, 0]),
      new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.DoubleSide }));
  }

  const gantry = new THREE.Group();
  gantry.position.set(px[0], hgt[0], pz[0]);
  gantry.rotation.y = T.start.h;
  const postMat = new THREE.MeshStandardMaterial({ color: 0xf2f2f2, roughness: 0.5 });
  const barMat = new THREE.MeshStandardMaterial({ color: 0xd62828, roughness: 0.5 });
  const half = HALF_W + 2.5;
  for (const sx of [-half, half]) {
    const post = new THREE.Mesh(new THREE.BoxGeometry(0.8, 9, 0.8), postMat);
    post.position.set(sx, 4.5, 0);
    gantry.add(post);
  }
  const bar = new THREE.Mesh(new THREE.BoxGeometry(2 * half + 0.8, 1.2, 1.0), barMat);
  bar.position.set(0, 9, 0);
  gantry.add(bar);
  const banner = canvasTex(512, 96, (g, w, h) => {
    g.fillStyle = '#1a1a1a'; g.fillRect(0, 0, w, h);
    g.fillStyle = '#ffd84a'; g.font = 'italic 900 64px Arial Black, Arial';
    g.textAlign = 'center'; g.textBaseline = 'middle';
    g.fillText('KART RUSH  START', w / 2, h / 2 + 4);
  });
  const sign = new THREE.Mesh(new THREE.PlaneGeometry(2 * half, 2.2),
    new THREE.MeshStandardMaterial({ map: banner, side: THREE.DoubleSide, roughness: 0.6 }));
  sign.position.set(0, 10.4, 0.05);
  gantry.add(sign);
  scene.add(gantry);

  return T;
}

export function buildPickups(scene, T) {
  const { N: n, px, pz, nx, nz, hgt } = T;
  const boxes = [], coins = [];
  const qTex = canvasTex(128, 128, (g, w, h) => {
    g.fillStyle = '#ffb300'; g.fillRect(0, 0, w, h);
    g.fillStyle = '#fff3b0'; g.fillRect(10, 10, w - 20, h - 20);
    g.fillStyle = '#ff4d00'; g.font = '900 96px Arial Black, Arial';
    g.textAlign = 'center'; g.textBaseline = 'middle';
    g.fillText('?', w / 2, h / 2 + 6);
  });
  const boxMat = new THREE.MeshStandardMaterial({ map: qTex, roughness: 0.35, emissive: 0x332200 });
  const boxGeo = new THREE.BoxGeometry(1.7, 1.7, 1.7);
  for (const f of [0.14, 0.38, 0.58, 0.8]) {
    const i0 = Math.round(f * n) % n;
    for (const off of [-4.5, 0, 4.5]) {
      const x = px[i0] + nx[i0] * off, z = pz[i0] + nz[i0] * off;
      const baseY = hgt[i0] + 1.9;
      const mesh = new THREE.Mesh(boxGeo, boxMat);
      mesh.position.set(x, baseY, z);
      scene.add(mesh);
      boxes.push({ x, y: baseY, z, baseY, mesh, active: true, respawn: 0 });
    }
  }
  const coinGeo = new THREE.CylinderGeometry(0.75, 0.75, 0.16, 18).rotateX(Math.PI / 2);
  const coinMat = new THREE.MeshStandardMaterial({ color: 0xffd23f, metalness: 0.7, roughness: 0.25, emissive: 0x553300 });
  for (const f of [0.46, 0.93]) {
    const i0 = Math.round(f * n) % n;
    for (let j = 0; j < 7; j++) {
      const i = (i0 + j * 5) % n;
      const x = px[i], z = pz[i], y = hgt[i] + 1.3;
      const mesh = new THREE.Mesh(coinGeo, coinMat);
      mesh.position.set(x, y, z);
      const rotY = Math.atan2(T.tx[i], T.tz[i]);
      mesh.rotation.y = rotY;
      scene.add(mesh);
      coins.push({ x, y, z, baseY: y, rotY, mesh, active: true, respawn: 0 });
    }
  }
  return { boxes, coins, pads: T.pads };
}

export function buildScenery(scene, T) {
  const grass = canvasTex(256, 256, (g, w, h) => {
    g.fillStyle = '#4f9d3a'; g.fillRect(0, 0, w, h);
    for (let i = 0; i < 1400; i++) {
      g.fillStyle = Math.random() < 0.5 ? `rgba(30,110,40,${0.15 + Math.random() * 0.25})` : `rgba(120,190,70,${0.15 + Math.random() * 0.25})`;
      g.fillRect(Math.random() * w, Math.random() * h, 2 + Math.random() * 3, 2 + Math.random() * 3);
    }
  }, 120);
  const ground = new THREE.Mesh(new THREE.PlaneGeometry(6000, 6000).rotateX(-Math.PI / 2),
    new THREE.MeshStandardMaterial({ map: grass, roughness: 1 }));
  ground.position.y = -0.3;
  scene.add(ground);

  const mtnMats = [0x5d7e9e, 0x6f8fa8, 0x4d6b7f].map(c => new THREE.MeshStandardMaterial({ color: c, flatShading: true, roughness: 1 }));
  const snow = new THREE.MeshStandardMaterial({ color: 0xf2f6fa, flatShading: true, roughness: 0.8 });
  for (let i = 0; i < 34; i++) {
    const a = Math.random() * Math.PI * 2, r = 1000 + Math.random() * 700;
    const h = 160 + Math.random() * 240, rad = h * (0.55 + Math.random() * 0.3);
    const m = new THREE.Mesh(new THREE.ConeGeometry(rad, h, 7), mtnMats[i % 3]);
    m.position.set(Math.cos(a) * r, h / 2 - 0.3, Math.sin(a) * r);
    scene.add(m);
    if (h > 300) {
      const cap = new THREE.Mesh(new THREE.ConeGeometry(rad * 0.35, h * 0.25, 7), snow);
      cap.position.set(m.position.x, h * 0.875 - 0.3, m.position.z);
      scene.add(cap);
    }
  }

  const trunkGeo = new THREE.CylinderGeometry(0.35, 0.5, 3, 6).translate(0, 1.5, 0);
  const leafGeo = new THREE.ConeGeometry(2.2, 6, 7).translate(0, 5.5, 0);
  const trunkMat = new THREE.MeshStandardMaterial({ color: 0x7a5230, roughness: 1 });
  const leafMat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.9 });
  const spots = [];
  let guard = 0;
  while (spots.length < 300 && guard++ < 20000) {
    const x = (Math.random() * 2 - 1) * 680, z = (Math.random() * 2 - 1) * 680;
    let ok = true;
    for (let i = 0; i < N && ok; i += 3) {
      const dx = T.px[i] - x, dz = T.pz[i] - z;
      if (dx * dx + dz * dz < 24 * 24) ok = false;
    }
    if (ok) spots.push([x, z]);
  }
  const trunks = new THREE.InstancedMesh(trunkGeo, trunkMat, spots.length);
  const leaves = new THREE.InstancedMesh(leafGeo, leafMat, spots.length);
  const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), p = new THREE.Vector3(), sc = new THREE.Vector3();
  const col = new THREE.Color();
  spots.forEach(([x, z], i) => {
    const s = 0.8 + Math.random() * 0.7;
    p.set(x, -0.3, z); sc.set(s, s * (0.9 + Math.random() * 0.3), s);
    m4.compose(p, q, sc);
    trunks.setMatrixAt(i, m4);
    leaves.setMatrixAt(i, m4);
    col.setHSL(0.26 + Math.random() * 0.08, 0.5, 0.25 + Math.random() * 0.12);
    leaves.setColorAt(i, col);
  });
  leaves.instanceColor.needsUpdate = true;
  scene.add(trunks, leaves);

  const cloudMat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 1, emissive: 0x777777 });
  const sphere = new THREE.SphereGeometry(1, 8, 6);
  for (let c = 0; c < 14; c++) {
    const g = new THREE.Group();
    const parts = 4 + Math.floor(Math.random() * 3);
    for (let j = 0; j < parts; j++) {
      const s = new THREE.Mesh(sphere, cloudMat);
      s.position.set((Math.random() - 0.5) * 22, (Math.random() - 0.5) * 4, (Math.random() - 0.5) * 12);
      s.scale.setScalar(7 + Math.random() * 6);
      g.add(s);
    }
    g.position.set((Math.random() * 2 - 1) * 800, 120 + Math.random() * 50, (Math.random() * 2 - 1) * 800);
    scene.add(g);
  }
}
