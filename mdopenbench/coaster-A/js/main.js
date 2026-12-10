import * as THREE from 'three';
import { buildTrack } from './track.js';
import { Ride } from './ride.js';
import { buildEnvironment, buildTrackMeshes, buildTrain, placeTrain, COLOURS } from './world.js';
import { Sound } from './audio.js';

const LOOPS = { 'Tight loop': 13, 'Classic loop': 15 };
const app = {
  loop: 'Classic loop',
  colour: 'Neon',
  started: false,
  camMode: 'front',
  autoplay: false,
  autoTimer: 0,
  finishTimer: 0,
  topKmh: 0,
  shownFinish: false,
};

const $ = (id) => document.getElementById(id);
const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.5));
renderer.setSize(window.innerWidth, window.innerHeight);
document.body.prepend(renderer.domElement);
const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(72, window.innerWidth / window.innerHeight, 0.1, 4000);
const sound = new Sound();

let track = null, ride = null, trackGroup = null, cars = null, env = null;
const az = { yaw: 0.9, pitch: 0.28, dist: 34, drag: null };

function rebuild() {
  track = buildTrack(LOOPS[app.loop]);
  if (trackGroup) { scene.remove(trackGroup); trackGroup.traverse((o) => { if (o.geometry) o.geometry.dispose(); }); }
  if (cars) cars.forEach((c) => scene.remove(c));
  trackGroup = buildTrackMeshes(track, COLOURS[app.colour]);
  scene.add(trackGroup);
  cars = buildTrain(COLOURS[app.colour]);
  cars.forEach((c) => scene.add(c));
  ride = new Ride(track);
}

function buildOptions() {
  const mk = (host, names, current, onPick) => {
    host.innerHTML = '';
    for (const name of names) {
      const b = document.createElement('button');
      b.textContent = name;
      if (name === current) b.classList.add('on');
      b.onclick = () => { onPick(name); buildOptions(); };
      host.appendChild(b);
    }
  };
  mk($('loop-opts'), Object.keys(LOOPS), app.loop, (n) => { app.loop = n; rebuild(); });
  mk($('colour-opts'), Object.keys(COLOURS), app.colour, (n) => { app.colour = n; rebuild(); });
}

function start() {
  if (!app.started || ride.finished) {
    if (ride.phase !== 'station' || ride.finished) ride.reset();
    app.started = true;
    app.shownFinish = false;
    app.topKmh = 0;
    $('menu').classList.add('hidden');
    $('end').classList.add('hidden');
    sound.init();
    sound.bell();
  }
}

function rideAgain() {
  ride.reset();
  app.started = true;
  app.shownFinish = false;
  app.topKmh = 0;
  $('end').classList.add('hidden');
  sound.init();
  sound.bell();
}

function toMenu() {
  app.started = false;
  ride.reset();
  $('end').classList.add('hidden');
  $('menu').classList.remove('hidden');
  buildOptions();
}

function currentPhase() {
  if (!app.started) return 'menu';
  return ride.phase;
}

window.__app = {
  start() { if (!app.started || ride.finished) start(); },
  autopilot(on) {
    app.autoplay = !!on;
    if (app.autoplay && !app.started) start();
  },
  state() {
    return {
      phase: currentPhase(),
      progress: app.started ? ride.progress : 0,
      speed: app.started ? ride.v : 0,
      g: app.started ? ride.g : 1,
      finished: app.started && ride.finished,
    };
  },
};

$('ride-btn').onclick = () => start();
$('again-btn').onclick = () => rideAgain();
$('design-btn').onclick = () => toMenu();

addEventListener('keydown', (e) => {
  if (e.key === 'c' || e.key === 'C') app.camMode = app.camMode === 'front' ? 'outside' : 'front';
  if (e.key === 'm' || e.key === 'M') sound.toggleMute();
  if (e.key === 'Escape' && app.started) toMenu();
});

renderer.domElement.addEventListener('pointerdown', (e) => {
  az.drag = { x: e.clientX, y: e.clientY, yaw: az.yaw, pitch: az.pitch };
  if (app.started) app.camMode = 'outside';
});
addEventListener('pointermove', (e) => {
  if (!az.drag) return;
  az.yaw = az.drag.yaw - (e.clientX - az.drag.x) * 0.006;
  az.pitch = Math.min(1.2, Math.max(0.02, az.drag.pitch + (e.clientY - az.drag.y) * 0.004));
});
addEventListener('pointerup', () => { az.drag = null; });
renderer.domElement.addEventListener('wheel', (e) => {
  az.dist = Math.min(90, Math.max(12, az.dist + e.deltaY * 0.03));
}, { passive: true });

addEventListener('resize', () => {
  renderer.setSize(window.innerWidth, window.innerHeight);
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
});

rebuild();
env = buildEnvironment(scene, track);
buildOptions();

const tmpA = new THREE.Vector3(), tmpB = new THREE.Vector3();
let last = performance.now(), prevS = 0, dropped = false;

function updateCamera(dt, out) {
  if (app.camMode === 'front') {
    const pos = tmpA.set(out.centre[0], out.centre[1], out.centre[2]);
    pos.addScaledVector(out.up, 1.05).addScaledVector(out.fwd, 0.7);
    camera.up.copy(out.up);
    camera.position.copy(pos);
    camera.lookAt(tmpB.copy(pos).addScaledVector(out.fwd, 30).addScaledVector(out.up, -0.8));
    camera.fov = 74;
  } else {
    if (!az.drag && app.started) az.yaw += dt * 0.07;
    const c = out.centre;
    const target = tmpA.set(c[0], c[1] + 1.2, c[2]);
    const want = tmpB.set(
      target.x + Math.cos(az.yaw) * Math.cos(az.pitch) * az.dist,
      target.y + Math.sin(az.pitch) * az.dist,
      target.z + Math.sin(az.yaw) * Math.cos(az.pitch) * az.dist,
    );
    camera.position.lerp(want, 1 - Math.pow(0.001, dt));
    camera.up.set(0, 1, 0);
    camera.lookAt(target);
    camera.fov = 62;
  }
  camera.updateProjectionMatrix();
}

const hud = {
  kmh: $('kmh'), ms: $('ms'), top: $('top'), g: $('g-val'), gFill: $('g-fill'), gLat: $('g-lat'), gPeak: $('g-peak'),
  prog: $('prog-fill'), pct: $('prog-pct'), phase: $('phase'),
};
let peakG = 1, lastPhase = '';

function frame(now) {
  requestAnimationFrame(frame);
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;

  let out = { centre: [0, 0, 0], fwd: null, up: null };
  if (app.started && ride.phase !== 'finished') ride.update(dt);
  else if (app.started) ride.update(0);
  if (!app.started) ride.sampleAll();
  const frameOut = placeTrain(track, cars, ride.s);
  Object.assign(out, frameOut);

  cars[0].visible = app.camMode !== 'front' || !app.started;

  if (app.started && !dropped && ride.phase === 'riding' && ride.s > track.liftEnd + 2) {
    dropped = true;
    sound.whoosh();
  }
  if (!app.started) dropped = false;

  env.wheel.rotation.z += dt * 0.22;

  if (app.started) {
    const kmh = ride.v * 3.6;
    app.topKmh = Math.max(app.topKmh, kmh);
    if (ride.phase === 'riding') peakG = Math.max(peakG, ride.g);
  }

  if (app.started && ride.finished && !app.shownFinish) {
    app.shownFinish = true;
    app.finishTimer = 0;
    $('end-stats').innerHTML = `Top speed <b>${Math.round(app.topKmh)} km/h</b><br>Peak vertical g <b>${peakG.toFixed(1)}</b><br>Ride time <b>${ride.time.toFixed(0)} s</b>`;
    $('end').classList.remove('hidden');
    sound.update(0, false, 0);
  }
  if (app.autoplay && app.shownFinish) {
    app.finishTimer += dt;
    if (app.finishTimer > 4) rideAgain();
  }
  if (app.autoplay && !app.started) start();

  if (!app.started) {
    camera.position.set(0, 9, 22);
    camera.up.set(0, 1, 0);
    camera.lookAt(0, 2, -24);
    camera.fov = 60;
    camera.updateProjectionMatrix();
  } else {
    updateCamera(dt, out);
  }

  const dist = ride.s - prevS;
  prevS = ride.s;
  sound.update(ride.v, ride.phase === 'station' || (app.started && ride.s < track.liftEnd), Math.max(0, dist));

  const v = app.started ? ride.v : 0;
  const g = app.started ? ride.g : 1;
  hud.kmh.textContent = Math.round(v * 3.6);
  hud.ms.textContent = v.toFixed(1);
  hud.top.textContent = Math.round(app.topKmh);
  hud.g.textContent = `${g.toFixed(1)} g`;
  hud.g.style.color = g < 0.2 ? '#55d8ff' : g > 4 ? '#ff5a7a' : '#f4f0ff';
  hud.gFill.style.width = `${Math.min(100, Math.max(0, ((g + 1) / 7) * 100))}%`;
  hud.gLat.textContent = (app.started ? ride.lateralG : 0).toFixed(2);
  hud.gPeak.textContent = peakG.toFixed(1);
  const p = app.started ? ride.progress : 0;
  hud.prog.style.width = `${(p * 100).toFixed(1)}%`;
  hud.pct.textContent = `${Math.round(p * 100)}%`;
  const phase = !app.started ? '' : ride.phase === 'station' ? 'Boarding' : ride.phase === 'riding' ? (ride.s < track.liftEnd ? 'Chain lift' : 'Riding') : 'Finished';
  if (phase !== lastPhase) { hud.phase.textContent = phase; lastPhase = phase; }
  $('hud-speed').style.display = app.started ? '' : 'none';
  $('hud-g').style.display = app.started ? '' : 'none';
  $('hud-prog').style.display = app.started ? '' : 'none';
  $('hint').style.display = app.started ? '' : 'none';

  renderer.render(scene, camera);
}

requestAnimationFrame(frame);
if (window.__benchQueue) {
  const q = window.__benchQueue;
  window.__benchQueue = null;
  if (q[0] === 'start') window.__app.start();
  if (q[0] === 'autopilot') window.__app.autopilot(q[1]);
}
if (location.search.includes('autopilot')) window.__app.autopilot(true);
