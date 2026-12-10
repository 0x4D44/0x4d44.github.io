import * as THREE from 'three';
import { buildTrack, buildScenery, buildPickups, nearestIdx, HALF_W, N } from './track.js';
import { createKart, placeKart, stepKart, aiInput } from './kart.js';
import { createFX } from './fx.js';
import * as AU from './audio.js';

const ROSTER = [
  { name: 'YOU', color: 0xe53935, player: true, skill: 1.0 },
  { name: 'BLAZE', color: 0x1e88e5, skill: 0.97 },
  { name: 'NITRO', color: 0xfdd835, skill: 0.94 },
  { name: 'ZOOM', color: 0x43a047, skill: 0.96 },
  { name: 'KIKO', color: 0x8e24aa, skill: 0.92 },
  { name: 'VROOM', color: 0xff7043, skill: 0.95 },
];
const ITEM_LABEL = { mushroom: 'TURBO', rocket: 'ROCKET', banana: 'BANANA' };
const ITEM_COLOR = { mushroom: '#ff5c8a', rocket: '#ff9f1c', banana: '#ffe14d' };
const ORD = ['ST', 'ND', 'RD', 'TH', 'TH', 'TH'];
const MISSILE_SPEED = 62;
const BRAKE_NONE = { throttle: 0, brake: false, steer: 0, drift: false };

let karts = [], player = null, missiles = [], bananas = [];
let phase = 'menu', countT = 0, lastN = 0, raceT = 0, msgT = 0, autoOn = false;
let finishCount = 0, finishWait = 0, resultsShown = false, useQueued = false, gameTime = 0, menuT = 0;
const keys = {};

window.bench = {
  start() { startRace(); },
  autopilot(on) { autoOn = !!on; },
  state() {
    const p = player;
    return {
      phase,
      lap: p ? Math.min(3, Math.max(1, Math.floor(p.dist / T.L) + 1)) : 1,
      position: p ? p.rank : 1,
      speed: p ? p.speed * 3.6 : 0,
      finished: !!(p && p.finished),
    };
  },
};

const renderer = new THREE.WebGLRenderer({ canvas: document.getElementById('game'), antialias: true });
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.25));
renderer.setSize(window.innerWidth, window.innerHeight, false);

const SKY = 0x8fd2ff;
const scene = new THREE.Scene();
scene.background = new THREE.Color(SKY);
scene.fog = new THREE.Fog(SKY, 260, 1000);
const camera = new THREE.PerspectiveCamera(70, window.innerWidth / window.innerHeight, 0.3, 2600);
scene.add(new THREE.HemisphereLight(0xeaf6ff, 0x4d7a3a, 1.2));
const sun = new THREE.DirectionalLight(0xfff1d0, 2.0);
sun.position.set(180, 320, 120);
scene.add(sun);

const T = buildTrack(scene);
buildScenery(scene, T);
const PK = buildPickups(scene, T);
const fx = createFX(scene);
const FIN_DIST = 3 * T.L;

const $ = id => document.getElementById(id);
const ui = {
  hud: $('hud'), menu: $('menu'), results: $('results'), msg: $('msg'), place: $('place'), lap: $('lap'),
  time: $('time'), coins: $('coins'), item: $('item'), kmh: $('kmh'), drift: $('drift'), table: $('table'),
  mini: $('minimap'),
};
const mctx = ui.mini.getContext('2d');
const mapCanvas = document.createElement('canvas');
mapCanvas.width = mapCanvas.height = 240;
let minX = 1e9, maxX = -1e9, minZ = 1e9, maxZ = -1e9;
for (let i = 0; i < N; i++) {
  minX = Math.min(minX, T.px[i]); maxX = Math.max(maxX, T.px[i]);
  minZ = Math.min(minZ, T.pz[i]); maxZ = Math.max(maxZ, T.pz[i]);
}
const MS = 196 / Math.max(maxX - minX, maxZ - minZ);
const mp = (x, z) => [22 + (x - minX) * MS, 22 + (z - minZ) * MS];
{
  const g = mapCanvas.getContext('2d');
  g.lineCap = 'round';
  g.beginPath();
  for (let i = 0; i <= N; i++) {
    const [x, y] = mp(T.px[i % N], T.pz[i % N]);
    if (i === 0) g.moveTo(x, y); else g.lineTo(x, y);
  }
  g.strokeStyle = '#2b2f36'; g.lineWidth = 16; g.stroke();
  g.strokeStyle = '#c9ced6'; g.lineWidth = 6; g.stroke();
  const [sx, sy] = mp(T.px[0], T.pz[0]);
  g.fillStyle = '#fff'; g.fillRect(sx - 4, sy - 4, 8, 8);
}

const blobTex = (() => {
  const c = document.createElement('canvas');
  c.width = c.height = 128;
  const g = c.getContext('2d');
  const r = g.createRadialGradient(64, 64, 4, 64, 64, 62);
  r.addColorStop(0, 'rgba(0,0,0,0.55)');
  r.addColorStop(1, 'rgba(0,0,0,0)');
  g.fillStyle = r;
  g.fillRect(0, 0, 128, 128);
  return new THREE.CanvasTexture(c);
})();
const blobGeo = new THREE.PlaneGeometry(3.4, 4.4).rotateX(-Math.PI / 2);
const blobMat = new THREE.MeshBasicMaterial({ map: blobTex, transparent: true, depthWrite: false });

const missileGeo = new THREE.CylinderGeometry(0.35, 0.35, 2.2, 8).rotateX(Math.PI / 2);
const missileMat = new THREE.MeshStandardMaterial({ color: 0xff3b3b, emissive: 0x551000 });
const noseGeo = new THREE.ConeGeometry(0.4, 1, 8).rotateX(Math.PI / 2).translate(0, 0, 1.6);
const noseMat = new THREE.MeshStandardMaterial({ color: 0xffffff, emissive: 0x333333 });
const bananaGeo = new THREE.TorusGeometry(0.6, 0.14, 6, 12, Math.PI * 1.2).rotateX(Math.PI / 2);
const bananaMat = new THREE.MeshStandardMaterial({ color: 0xffe14d, roughness: 0.4 });

function wrapA(a) { return Math.atan2(Math.sin(a), Math.cos(a)); }
function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
function fmtTime(t) {
  const m = Math.floor(t / 60), s = t - m * 60;
  return `${m}:${s < 10 ? '0' : ''}${s.toFixed(2)}`;
}
function hexColor(c) { return '#' + c.toString(16).padStart(6, '0'); }

function setPhaseUI() {
  ui.menu.hidden = phase !== 'menu';
  ui.hud.hidden = phase === 'menu';
  ui.results.hidden = !resultsShown;
}

function showMsg(text, t) {
  ui.msg.textContent = text;
  ui.msg.hidden = false;
  msgT = t;
}

function clearWorld() {
  for (const k of karts) { scene.remove(k.mesh); scene.remove(k.shadow); }
  for (const m of missiles) scene.remove(m.mesh);
  for (const b of bananas) scene.remove(b.mesh);
  missiles = [];
  bananas = [];
  fx.clear();
  for (const b of PK.boxes) { b.active = true; b.respawn = 0; b.mesh.visible = true; }
  for (const c of PK.coins) { c.active = true; c.respawn = 0; c.mesh.visible = true; }
}

function buildGrid() {
  clearWorld();
  karts = ROSTER.map((r, slot) => {
    const k = createKart({ name: r.name, color: r.color, isPlayer: !!r.player, skill: r.skill });
    const row = Math.floor(slot / 2), side = slot % 2 === 0 ? -3.6 : 3.6;
    placeKart(k, T, -(7 + 8 * row), side);
    k.shadow = new THREE.Mesh(blobGeo, blobMat);
    scene.add(k.mesh, k.shadow);
    return k;
  });
  player = karts[0];
  finishCount = 0;
}

function startRace() {
  AU.initAudio();
  AU.stopMusic();
  buildGrid();
  phase = 'countdown';
  countT = 3.0;
  lastN = 3;
  raceT = 0;
  finishWait = 0;
  resultsShown = false;
  setPhaseUI();
  showMsg('3', 0.9);
  AU.sfx.count(false);
  updateCamera(10);
}

function onEnter() {
  if (phase === 'menu' || (phase === 'finished' && resultsShown)) startRace();
}

function playerInput() {
  const left = keys.ArrowLeft || keys.KeyA, right = keys.ArrowRight || keys.KeyD;
  const up = keys.ArrowUp || keys.KeyW, down = keys.ArrowDown || keys.KeyS;
  return { throttle: up ? 1 : 0, brake: !!down, steer: (left ? 1 : 0) - (right ? 1 : 0), drift: !!keys.Space };
}

function pickItem() {
  const r = Math.random();
  return r < 0.4 ? 'mushroom' : r < 0.7 ? 'rocket' : 'banana';
}

function aiUse(k) {
  if (!k.item) return false;
  if (k.item === 'mushroom') return Math.random() < 0.012 || (k.rank > 4 && Math.random() < 0.03);
  if (k.item === 'rocket') {
    const ahead = karts.find(o => o.rank === k.rank - 1);
    return !!ahead && ahead.dist - k.dist < 70 && Math.random() < 0.04;
  }
  const behind = karts.find(o => o.rank === k.rank + 1);
  if (behind && k.dist - behind.dist < 25 && Math.random() < 0.05) return true;
  return Math.random() < 0.004;
}

function useItem(k) {
  const kind = k.item;
  k.item = null;
  if (kind === 'mushroom') {
    k.boostT = 1.6;
    k.boostMul = 1.3;
    if (k.isPlayer) AU.sfx.boost();
  } else if (kind === 'rocket') {
    const s = Math.sin(k.h), c = Math.cos(k.h);
    const mesh = new THREE.Group();
    mesh.add(new THREE.Mesh(missileGeo, missileMat), new THREE.Mesh(noseGeo, noseMat));
    scene.add(mesh);
    missiles.push({
      owner: k, x: k.x + s * 2.8, y: k.y + 1, z: k.z + c * 2.8, h: k.h, life: 4, mesh, idx: k.idx,
      target: karts.find(o => o.rank === k.rank - 1 && !o.finished) || null,
    });
    if (k.isPlayer) AU.sfx.rocket();
  } else if (kind === 'banana') {
    const x = k.x - Math.sin(k.h) * 2.6, z = k.z - Math.cos(k.h) * 2.6;
    const idx = nearestIdx(T, x, z, k.idx);
    const mesh = new THREE.Mesh(bananaGeo, bananaMat);
    mesh.position.set(x, T.hgt[idx] + 0.2, z);
    scene.add(mesh);
    bananas.push({ owner: k, x, z, life: 45, mesh, idx });
  }
}

function hitKart(o, dur) {
  o.spinT = dur;
  o.spinDir = Math.random() < 0.5 ? -1 : 1;
  o.drift.on = false;
  o.drift.tier = 0;
  o.boostT = 0;
  o.vx *= 0.4;
  o.vz *= 0.4;
  if (o.isPlayer) { showMsg('SPIN OUT!', 0.9); AU.sfx.hit(); }
}

function explode(x, y, z) {
  for (let i = 0; i < 28; i++) {
    const a = Math.random() * Math.PI * 2, s = Math.random() * 12;
    const grey = Math.random() < 0.4;
    fx.spawn(x, y, z, Math.cos(a) * s, 3 + Math.random() * 8, Math.sin(a) * s,
      grey ? 0.55 : 1, grey ? 0.55 : 0.5 + Math.random() * 0.4, grey ? 0.55 : 0.1, 0.8 + Math.random() * 0.4, 1.0 + Math.random());
  }
  AU.sfx.explode();
}

function near(k, o, r) {
  const dx = k.x - o.x, dz = k.z - o.z;
  return dx * dx + dz * dz < r * r && Math.abs(k.y - o.y) < 2.5;
}

function checkPickups(k) {
  for (const b of PK.boxes) {
    if (b.active && near(k, b, 2.3)) {
      b.active = false; b.respawn = 3; b.mesh.visible = false;
      if (!k.item) {
        k.item = pickItem();
        if (k.isPlayer) AU.sfx.pickup();
      }
    }
  }
  for (const c of PK.coins) {
    if (c.active && near(k, c, 2.2)) {
      c.active = false; c.respawn = 8; c.mesh.visible = false;
      k.coins++;
      if (k.isPlayer) AU.sfx.coin();
      if (k.coins % 10 === 0) { k.boostT = Math.max(k.boostT, 1.2); k.boostMul = 1.15; }
    }
  }
  if (k.padCD <= 0) {
    for (const p of PK.pads) {
      if (k.idx >= p.i0 && k.idx <= p.i1 && Math.abs(k.off) < HALF_W * 0.95) {
        k.padCD = 0.8;
        k.boostT = Math.max(k.boostT, 1.0);
        k.boostMul = 1.22;
        if (k.isPlayer) AU.sfx.boost();
        break;
      }
    }
  }
}

function collide(a, b) {
  const dx = b.x - a.x, dz = b.z - a.z, d2 = dx * dx + dz * dz, R = 2.2;
  if (d2 >= R * R || d2 < 1e-6 || Math.abs(a.y - b.y) > 1.2) return;
  const d = Math.sqrt(d2), nx = dx / d, nz = dz / d, push = (R - d) / 2;
  a.x -= nx * push; a.z -= nz * push;
  b.x += nx * push; b.z += nz * push;
  const rel = ((a.vx - b.vx) * nx + (a.vz - b.vz) * nz) * 0.5;
  if (rel > 0) {
    a.vx -= nx * rel; a.vz -= nz * rel;
    b.vx += nx * rel; b.vz += nz * rel;
  }
}

function finishKart(k) {
  k.finished = true;
  k.finishRank = ++finishCount;
  k.finishTime = raceT;
  if (k.isPlayer) {
    phase = 'finished';
    finishWait = 0;
    showMsg('FINISH!', 2.5);
    AU.sfx.finish();
    AU.stopMusic();
    setPhaseUI();
  }
}

function rankKarts() {
  const key = k => (k.finished ? 1e6 - k.finishRank : k.dist);
  const sorted = karts.slice().sort((a, b) => key(b) - key(a));
  sorted.forEach((k, i) => { k.rank = i + 1; });
}

function updateProjectiles(dt) {
  for (let i = missiles.length - 1; i >= 0; i--) {
    const m = missiles[i];
    m.life -= dt;
    if (m.target && !m.target.finished) {
      const want = Math.atan2(m.target.x - m.x, m.target.z - m.z);
      m.h += clamp(wrapA(want - m.h), -3 * dt, 3 * dt);
    }
    m.x += Math.sin(m.h) * MISSILE_SPEED * dt;
    m.z += Math.cos(m.h) * MISSILE_SPEED * dt;
    m.idx = nearestIdx(T, m.x, m.z, m.idx);
    m.y = T.hgt[m.idx] + 1.0;
    m.mesh.position.set(m.x, m.y, m.z);
    m.mesh.rotation.y = m.h;
    if (Math.random() < 0.8) fx.spawn(m.x, m.y, m.z, 0, 0.5, 0, 1, 0.8, 0.5, 0.35, 0.7);
    let hit = null;
    for (const o of karts) {
      if (o === m.owner) continue;
      const dx = o.x - m.x, dz = o.z - m.z;
      if (dx * dx + dz * dz < 2.8 * 2.8 && Math.abs(o.y - m.y) < 2.5) { hit = o; break; }
    }
    if (hit) {
      hitKart(hit, 1.6);
      explode(m.x, m.y, m.z);
      scene.remove(m.mesh);
      missiles.splice(i, 1);
    } else if (m.life <= 0) {
      scene.remove(m.mesh);
      missiles.splice(i, 1);
    }
  }
  for (let i = bananas.length - 1; i >= 0; i--) {
    const b = bananas[i];
    b.life -= dt;
    b.mesh.rotation.y += dt * 2;
    let hit = null;
    for (const o of karts) {
      if (o === b.owner && b.life > 43.8) continue;
      const dx = o.x - b.x, dz = o.z - b.z;
      if (dx * dx + dz * dz < 2.0 * 2.0 && Math.abs(o.y - b.mesh.position.y) < 1.6) { hit = o; break; }
    }
    if (hit) {
      hitKart(hit, 1.1);
      AU.sfx.land();
      scene.remove(b.mesh);
      bananas.splice(i, 1);
    } else if (b.life <= 0) {
      scene.remove(b.mesh);
      bananas.splice(i, 1);
    }
  }
}

function animatePickups(dt) {
  for (const b of PK.boxes) {
    if (!b.active) {
      b.respawn -= dt;
      if (b.respawn <= 0) { b.active = true; b.mesh.visible = true; }
      continue;
    }
    b.mesh.rotation.y += dt * 1.6;
    b.mesh.position.y = b.baseY + Math.sin(gameTime * 3 + b.x) * 0.25;
  }
  for (const c of PK.coins) {
    if (!c.active) {
      c.respawn -= dt;
      if (c.respawn <= 0) { c.active = true; c.mesh.visible = true; }
      continue;
    }
    c.mesh.rotation.y = c.rotY;
    c.mesh.scale.x = Math.max(0.15, Math.abs(Math.cos(gameTime * 4 + c.z)));
    c.mesh.position.y = c.baseY + Math.sin(gameTime * 3 + c.x) * 0.2;
  }
}

function spawnEffects() {
  for (const k of karts) {
    const s = Math.sin(k.h), c = Math.cos(k.h);
    const rxv = -c, rzv = s;
    if (k.drift.on && k.grounded) {
      const t = k.drift.tier;
      const r = t === 2 ? 1 : t === 1 ? 0.3 : 0.92, g = t === 2 ? 0.55 : t === 1 ? 0.75 : 0.92, b = t === 2 ? 0.1 : 1;
      for (const sd of [-1, 1]) {
        if (Math.random() < 0.6) {
          fx.spawn(k.x - s * 1.0 + rxv * sd * 0.8, k.y + 0.3, k.z - c * 1.0 + rzv * sd * 0.8,
            (Math.random() - 0.5) * 2, 1 + Math.random() * 2, (Math.random() - 0.5) * 2, r, g, b, 0.5, 0.7);
        }
      }
    }
    if (k.boostT > 0 && k.grounded && Math.random() < 0.8) {
      fx.spawn(k.x - s * 1.8, k.y + 0.6, k.z - c * 1.8, -s * 3, 0.5, -c * 3, 1, 0.6, 0.15, 0.35, 0.8);
    }
    if (k.offroad && k.grounded && Math.abs(k.speed) > 6 && Math.random() < 0.5) {
      fx.spawn(k.x - s, k.y + 0.2, k.z - c, (Math.random() - 0.5) * 3, 1, (Math.random() - 0.5) * 3, 0.6, 0.5, 0.35, 0.6, 1.2);
    }
  }
}

function syncVisuals(dt) {
  for (const k of karts) {
    k.mesh.position.set(k.x, k.y, k.z);
    const want = k.drift.on ? k.drift.dir * 0.35 : 0;
    k.visYaw += (want - k.visYaw) * Math.min(1, dt * 8);
    k.mesh.rotation.y = k.h + k.visYaw;
    for (const w of k.wheels) w.rotation.x = k.wheelAng;
    k.shadow.position.set(k.x, k.prevG + 0.06, k.z);
  }
}

function updateCamera(dt) {
  if (phase === 'menu') {
    menuT += dt;
    const a = menuT * 0.12;
    camera.position.set(Math.cos(a) * 300, 140, Math.sin(a) * 300);
    camera.lookAt(0, 0, 0);
    return;
  }
  const p = player;
  const s = Math.sin(p.h), c = Math.cos(p.h);
  const k = 1 - Math.exp(-dt * 7);
  const tx = p.x - s * 8.5, tz = p.z - c * 8.5, ty = p.y + 3.6;
  camera.position.x += (tx - camera.position.x) * k;
  camera.position.y += (ty - camera.position.y) * k;
  camera.position.z += (tz - camera.position.z) * k;
  camera.lookAt(p.x + s * 6, p.y + 1.4, p.z + c * 6);
  const fovT = 68 + clamp(p.speed, 0, 40) * 0.15 + (p.boostT > 0 ? 6 : 0);
  camera.fov += (fovT - camera.fov) * Math.min(1, dt * 4);
  camera.updateProjectionMatrix();
}

function setText(el, key, val) {
  if (ui.cache[key] !== val) { ui.cache[key] = val; el.textContent = val; }
}
ui.cache = {};

function updateHUD() {
  const p = player;
  const place = p.rank;
  const pl = `${place}<small>${ORD[place - 1]}</small>`;
  if (ui.cache.place !== pl) { ui.cache.place = pl; ui.place.innerHTML = pl; }
  setText(ui.lap, 'lap', p.finished ? 'FINISHED!' : `LAP ${Math.min(3, Math.max(1, Math.floor(p.dist / T.L) + 1))}/3`);
  setText(ui.time, 'time', fmtTime(p.finished ? p.finishTime : (phase === 'countdown' ? 0 : raceT)));
  setText(ui.coins, 'coins', `COINS ${p.coins}`);
  setText(ui.kmh, 'kmh', String(Math.round(Math.max(0, p.speed) * 3.6)));
  const d = p.drift;
  const dt = d.on ? (d.tier === 2 ? 'SUPER TURBO!' : d.tier === 1 ? 'MINI TURBO' : 'DRIFT') : '';
  setText(ui.drift, 'drift', dt);
  ui.drift.style.color = d.tier === 2 ? '#ff9a1a' : d.tier === 1 ? '#5ad0ff' : '#ffffff';
  setText(ui.item, 'item', p.item ? ITEM_LABEL[p.item] : 'EMPTY');
  ui.item.style.color = p.item ? ITEM_COLOR[p.item] : '#fff';
}

function drawMinimap() {
  mctx.clearRect(0, 0, 240, 240);
  mctx.drawImage(mapCanvas, 0, 0);
  for (const k of karts) {
    const [x, y] = mp(k.x, k.z);
    mctx.beginPath();
    mctx.arc(x, y, k.isPlayer ? 7 : 5, 0, Math.PI * 2);
    mctx.fillStyle = hexColor(k.color);
    mctx.fill();
    if (k.isPlayer) { mctx.lineWidth = 2.5; mctx.strokeStyle = '#fff'; mctx.stroke(); }
  }
}

function showResults() {
  resultsShown = true;
  setPhaseUI();
  ui.table.innerHTML = karts.slice().sort((a, b) => a.rank - b.rank).map(k =>
    `<tr class="${k.isPlayer ? 'me' : ''}"><td>${k.rank}</td><td>${k.name}</td><td>${k.finished ? fmtTime(k.finishTime) : 'DNF'}</td></tr>`
  ).join('');
}

function update(dt) {
  gameTime += dt;
  if (phase === 'countdown') {
    countT -= dt;
    const n = Math.ceil(countT);
    if (n !== lastN && countT > 0) {
      lastN = n;
      showMsg(String(n), 0.9);
      AU.sfx.count(false);
    }
    if (countT <= 0) {
      phase = 'racing';
      showMsg('GO!', 1.0);
      AU.sfx.count(true);
      AU.startMusic();
      setPhaseUI();
    }
  } else if (phase === 'racing' || phase === 'finished') {
    raceT += dt;
  }

  const live = phase === 'racing' || phase === 'finished';
  for (const k of karts) {
    let inp = BRAKE_NONE;
    if (live && !k.finished) {
      if (k.isPlayer && !autoOn) {
        inp = playerInput();
        if (useQueued && k.item) useItem(k);
      } else {
        inp = aiInput(k, T);
        if (aiUse(k)) useItem(k);
      }
    } else if (k.finished) {
      inp = { throttle: 0, brake: true, steer: 0, drift: false };
    }
    stepKart(k, inp, dt, T);
    if (k.boostEvt) {
      if (k.isPlayer) AU.sfx.tier(k.boostEvt);
      k.boostEvt = 0;
    }
    if (k.landed) {
      if (k.isPlayer) AU.sfx.land();
      k.landed = false;
    }
  }
  useQueued = false;

  for (let a = 0; a < karts.length; a++) {
    for (let b = a + 1; b < karts.length; b++) collide(karts[a], karts[b]);
  }

  for (const k of karts) {
    checkPickups(k);
    k.lap = Math.min(3, Math.max(1, Math.floor(k.dist / T.L) + 1));
    if (live && !k.finished && k.dist >= FIN_DIST) finishKart(k);
  }
  rankKarts();

  updateProjectiles(dt);
  animatePickups(dt);
  spawnEffects();

  const p = player;
  const throttle = live && !p.finished && (autoOn || keys.ArrowUp || keys.KeyW) ? 1 : 0;
  AU.setDrift(p.drift.on && p.grounded ? 1 : 0);
  AU.setEngine(p.speed, throttle, p.boostT > 0);

  if (phase === 'finished' && !resultsShown) {
    finishWait += dt;
    if (finishWait > 10 || karts.every(k => k.finished)) showResults();
  }

  syncVisuals(dt);
  fx.update(dt);
  updateCamera(dt);
  updateHUD();
  if (msgT > 0) {
    msgT -= dt;
    if (msgT <= 0) ui.msg.hidden = true;
  }
}

window.addEventListener('keydown', e => {
  AU.initAudio();
  keys[e.code] = true;
  if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Space'].includes(e.code)) e.preventDefault();
  if (e.code === 'Enter' || e.code === 'NumpadEnter') onEnter();
  if ((e.code === 'KeyE' || e.code === 'ShiftLeft' || e.code === 'ShiftRight') && !e.repeat) useQueued = true;
});
window.addEventListener('keyup', e => { keys[e.code] = false; });
window.addEventListener('blur', () => { for (const k in keys) keys[k] = false; });
ui.menu.addEventListener('click', () => { AU.initAudio(); onEnter(); });
ui.results.addEventListener('click', () => { AU.initAudio(); onEnter(); });
window.addEventListener('resize', () => {
  renderer.setSize(window.innerWidth, window.innerHeight, false);
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
});

buildGrid();
setPhaseUI();

let last = performance.now();
function frame(now) {
  const dt = Math.min(0.05, Math.max(0.001, (now - last) / 1000));
  last = now;
  update(dt);
  renderer.render(scene, camera);
  if (phase !== 'menu') drawMinimap();
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
