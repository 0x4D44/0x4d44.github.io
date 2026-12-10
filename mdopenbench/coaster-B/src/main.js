import * as THREE from 'three';
import { buildTrackData, buildTrackMeshes, getTerrainHeight } from './track.js';
import { createTrain } from './train.js';
import { createPhysicsState, stepPhysics } from './physics.js';
import { createEnvironment } from './environment.js';
import { createAudioEngine } from './audio.js';

const canvas = document.getElementById('scene');
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.08;
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;

const scene = new THREE.Scene();
scene.fog = new THREE.FogExp2(0xd68964, 0.00125);

const camera = new THREE.PerspectiveCamera(68, window.innerWidth / window.innerHeight, 0.15, 1600);
scene.add(camera);

const env = createEnvironment(scene);
camera.add(env.speedParticles);

// Lighting matching sunset sky
const hemiLight = new THREE.HemisphereLight(0xffc79e, 0x264454, 0.85);
scene.add(hemiLight);

const sunLight = new THREE.DirectionalLight(0xffd7a3, 2.75);
sunLight.position.copy(env.sunDir).multiplyScalar(280);
sunLight.position.add(new THREE.Vector3(0, 40, 80));
sunLight.castShadow = true;
sunLight.shadow.mapSize.set(2048, 2048);
sunLight.shadow.camera.near = 40;
sunLight.shadow.camera.far = 520;
sunLight.shadow.camera.left = -190;
sunLight.shadow.camera.right = 190;
sunLight.shadow.camera.top = 190;
sunLight.shadow.camera.bottom = -190;
sunLight.shadow.bias = -0.0005;
scene.add(sunLight);

const audio = createAudioEngine();

// App & Coaster Configuration
const config = {
  propulsion: 'lift',
  dropHeight: 60,
  corkscrewCount: 1,
  cars: 5,
  livery: 'crimson'
};

let track = null;
let trackMeshGroup = null;
let train = null;
let phys = null;
let menuDemoPhys = null;

let phase = 'menu'; // 'menu' | 'station' | 'riding' | 'finished'
let autopilotEnabled = false;
let viewMode = 'front'; // 'front' | 'outside' | 'trackside'

// Camera look & chase smoothing state
let lookYaw = 0;
let lookPitch = 0;
let chaseYaw = 0.28;
let chasePitch = 0.18;
let isDragging = false;
let lastPtrX = 0;
let lastPtrY = 0;

const chaseCamPos = new THREE.Vector3(35, 18, -55);
const chaseLookTarget = new THREE.Vector3(35, 13, -25);
let chaseInitialized = false;

// DOM Elements
const menuOverlay = document.getElementById('menu-overlay');
const rideHud = document.getElementById('ride-hud');
const stationPrompt = document.getElementById('station-prompt');
const finishCard = document.getElementById('finish-card');
const speedVignette = document.getElementById('speed-vignette');
const cameraHint = document.getElementById('camera-hint');

const elDropSlider = document.getElementById('drop-height');
const elDropVal = document.getElementById('drop-height-val');
const elSpecLength = document.getElementById('spec-length');
const elSpecSpeed = document.getElementById('spec-speed');
const elSpecInv = document.getElementById('spec-inversions');
const elSpecG = document.getElementById('spec-g');

const hudZone = document.getElementById('hud-zone');
const hudProgressFill = document.getElementById('hud-progress-fill');
const hudProgressPct = document.getElementById('hud-progress-pct');
const hudAltitude = document.getElementById('hud-altitude');
const hudSpeedKmh = document.getElementById('hud-speed-kmh');
const hudSpeedMs = document.getElementById('hud-speed-ms');
const hudSpeedBar = document.getElementById('hud-speed-bar');
const hudG = document.getElementById('hud-g');
const hudLatG = document.getElementById('hud-lat-g');
const gSparkCanvas = document.getElementById('g-sparkline');
const gSparkCtx = gSparkCanvas.getContext('2d');

const finSpeed = document.getElementById('fin-speed');
const finMaxG = document.getElementById('fin-maxg');
const finMinG = document.getElementById('fin-ming');
const finTime = document.getElementById('fin-time');

const btnAudio = document.getElementById('btn-audio');
const viewButtons = Array.from(document.querySelectorAll('.view-switcher .hud-btn'));

const gHistory = new Array(80).fill(1.0);

function rebuildCoaster() {
  if (trackMeshGroup) {
    scene.remove(trackMeshGroup);
    trackMeshGroup.traverse((obj) => {
      if (obj.geometry) obj.geometry.dispose();
      if (obj.material) {
        if (Array.isArray(obj.material)) obj.material.forEach((m) => m.dispose());
        else obj.material.dispose();
      }
    });
  }
  if (train) {
    scene.remove(train.group);
    train.group.traverse((obj) => {
      if (obj.geometry) obj.geometry.dispose();
    });
  }

  track = buildTrackData(config);
  trackMeshGroup = buildTrackMeshes(track, config.livery);
  scene.add(trackMeshGroup);

  train = createTrain(config.cars, config.livery);
  scene.add(train.group);

  phys = createPhysicsState(track);
  menuDemoPhys = createPhysicsState(track);
  menuDemoPhys.s = track.zones.liftEnd * 0.85;
  menuDemoPhys.v = 11.0;

  // Update designer specs readout
  elSpecLength.textContent = `${track.stats.length} m`;
  elSpecSpeed.textContent = `${track.stats.estTopSpeedKmh} km/h`;
  elSpecInv.textContent = `${track.stats.inversions}`;
  elSpecG.textContent = `+${track.stats.estPeakG.toFixed(1)} G`;

  chaseInitialized = false;
  gHistory.fill(1.0);
}

function setPhase(nextPhase) {
  phase = nextPhase;

  menuOverlay.classList.toggle('hidden', phase !== 'menu');
  menuOverlay.classList.toggle('visible', phase === 'menu');
  rideHud.classList.toggle('hidden', phase === 'menu');

  stationPrompt.classList.toggle('hidden', phase !== 'station');
  finishCard.classList.toggle('hidden', phase !== 'finished');
  cameraHint.classList.toggle('hidden', phase === 'finished');

  if (phase === 'menu') {
    speedVignette.style.opacity = '0';
  }
}

function resetRideToStation() {
  phys = createPhysicsState(track);
  gHistory.fill(1.0);
  chaseInitialized = false;
  lookYaw = 0;
  lookPitch = 0;
  train.update(track, 0, phys.carSpacing, 1.0, 0.016);
}

function dispatchTrain() {
  audio.triggerDispatch();
  if (phase !== 'riding') {
    if (phase === 'finished' || phase === 'menu') {
      resetRideToStation();
    }
    setPhase('riding');
  }
}

function startRideImmediate() {
  audio.unlock();
  resetRideToStation();
  setPhase('riding');
}

function setViewMode(mode) {
  viewMode = mode;
  viewButtons.forEach((b) => {
    b.classList.toggle('active', b.dataset.view === mode);
  });
  lookYaw = 0;
  lookPitch = 0;
  chaseInitialized = false;
}

// Wire Designer Controls
function bindSegmented(groupId, key, parseFn = (v) => v) {
  const container = document.getElementById(groupId);
  const buttons = Array.from(container.querySelectorAll('.seg-btn'));
  buttons.forEach((btn) => {
    btn.addEventListener('click', () => {
      audio.unlock();
      buttons.forEach((b) => b.classList.remove('active'));
      btn.classList.add('active');
      config[key] = parseFn(btn.dataset.value);
      rebuildCoaster();
    });
  });
}

bindSegmented('propulsion-group', 'propulsion');
bindSegmented('corkscrew-group', 'corkscrewCount', Number);
bindSegmented('cars-group', 'cars', Number);
bindSegmented('livery-group', 'livery');

elDropSlider.addEventListener('input', () => {
  config.dropHeight = Number(elDropSlider.value);
  elDropVal.textContent = `${config.dropHeight} m`;
  rebuildCoaster();
});

document.getElementById('btn-board').addEventListener('click', () => {
  audio.unlock();
  resetRideToStation();
  if (autopilotEnabled) {
    dispatchTrain();
  } else {
    setPhase('station');
  }
});

document.getElementById('btn-dispatch').addEventListener('click', () => {
  dispatchTrain();
});

document.getElementById('btn-ride-again').addEventListener('click', () => {
  audio.unlock();
  resetRideToStation();
  dispatchTrain();
});

document.getElementById('btn-edit-design').addEventListener('click', () => {
  setPhase('menu');
});

document.getElementById('btn-customize').addEventListener('click', () => {
  setPhase('menu');
});

btnAudio.addEventListener('click', () => {
  const on = audio.setEnabled(!audio.isEnabled());
  btnAudio.textContent = on ? 'Sound: On' : 'Sound: Off';
});

viewButtons.forEach((btn) => {
  btn.addEventListener('click', () => {
    audio.unlock();
    setViewMode(btn.dataset.view);
  });
});

// Keyboard shortcuts
window.addEventListener('keydown', (e) => {
  if (e.code === 'Space' || e.code === 'Enter') {
    if (phase === 'station') {
      e.preventDefault();
      dispatchTrain();
    } else if (phase === 'finished') {
      e.preventDefault();
      resetRideToStation();
      dispatchTrain();
    }
  } else if (e.key === '1') {
    setViewMode('front');
  } else if (e.key === '2') {
    setViewMode('outside');
  } else if (e.key === '3') {
    setViewMode('trackside');
  } else if (e.key === 'v' || e.key === 'V') {
    const order = ['front', 'outside', 'trackside'];
    setViewMode(order[(order.indexOf(viewMode) + 1) % order.length]);
  } else if (e.key === 'r' || e.key === 'R') {
    lookYaw = 0;
    lookPitch = 0;
    chaseYaw = 0.28;
    chasePitch = 0.18;
  } else if (e.key === 'm' || e.key === 'M') {
    const on = audio.setEnabled(!audio.isEnabled());
    btnAudio.textContent = on ? 'Sound: On' : 'Sound: Off';
  } else if (e.key === 'd' || e.key === 'D') {
    if (phase !== 'menu') setPhase('menu');
  }
});

// Pointer look / orbit drag on canvas
canvas.addEventListener('pointerdown', (e) => {
  audio.unlock();
  isDragging = true;
  lastPtrX = e.clientX;
  lastPtrY = e.clientY;
});
window.addEventListener('pointermove', (e) => {
  if (!isDragging) return;
  const dx = e.clientX - lastPtrX;
  const dy = e.clientY - lastPtrY;
  lastPtrX = e.clientX;
  lastPtrY = e.clientY;

  if (viewMode === 'front') {
    lookYaw = Math.max(-1.25, Math.min(1.25, lookYaw - dx * 0.004));
    lookPitch = Math.max(-0.65, Math.min(0.75, lookPitch - dy * 0.004));
  } else if (viewMode === 'outside') {
    chaseYaw -= dx * 0.006;
    chasePitch = Math.max(-0.25, Math.min(0.95, chasePitch + dy * 0.005));
  }
});
window.addEventListener('pointerup', () => {
  isDragging = false;
});

window.addEventListener('resize', () => {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
});

// Zone display names
const ZONE_LABELS = {
  station: 'STATION',
  lift: 'CHAIN LIFT',
  launch: 'LSM LAUNCH',
  drop: 'FIRST DROP',
  loop: 'CLOTHOID LOOP',
  airtime: 'AIRTIME HILL',
  bayturn: 'BAY OVERBANK',
  corkscrew: 'CORKSCREW',
  canyon: 'CANYON RUN',
  brakes: 'BRAKE RUN'
};

// Trackside camera stations placed at dramatic vistas
const TRACKSIDE_SPOTS = [
  new THREE.Vector3(64, 28, 36),   // Overlooking lift hill & first drop
  new THREE.Vector3(62, 16, 165),  // Looking right at clothoid loop & airtime hill
  new THREE.Vector3(-12, 22, 260), // Bay pier looking at overbanked turn
  new THREE.Vector3(-22, 18, 128), // Canyon arch & corkscrew vista
  new THREE.Vector3(8, 22, -45)    // Final turnaround & station approach
];

function drawGSparkline() {
  const w = gSparkCanvas.width;
  const h = gSparkCanvas.height;
  gSparkCtx.clearRect(0, 0, w, h);

  // 1G baseline (range: -2G bottom to +6G top)
  const mapY = (gVal) => h - ((gVal + 2.0) / 8.0) * h;
  const base1G = mapY(1.0);
  gSparkCtx.strokeStyle = 'rgba(255, 255, 255, 0.18)';
  gSparkCtx.lineWidth = 1;
  gSparkCtx.beginPath();
  gSparkCtx.moveTo(0, base1G);
  gSparkCtx.lineTo(w, base1G);
  gSparkCtx.stroke();

  gSparkCtx.lineWidth = 2;
  gSparkCtx.beginPath();
  for (let i = 0; i < gHistory.length; i++) {
    const x = (i / (gHistory.length - 1)) * w;
    const y = Math.max(2, Math.min(h - 2, mapY(gHistory[i])));
    if (i === 0) gSparkCtx.moveTo(x, y);
    else gSparkCtx.lineTo(x, y);
  }
  const latestG = gHistory[gHistory.length - 1];
  gSparkCtx.strokeStyle = latestG < 0.35 ? '#34d6c8' : latestG > 3.2 ? '#ff6b35' : '#ffbe55';
  gSparkCtx.stroke();
}

// Reusable scratch objects
const leadPos = new THREE.Vector3();
const leadQuat = new THREE.Quaternion();
const leadCarMid = new THREE.Vector3();
const qTurn180 = new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), Math.PI);
const qLookEuler = new THREE.Euler(0, 0, 0, 'YXZ');
const qLook = new THREE.Quaternion();
const sampleOut = {
  pos: new THREE.Vector3(), T: new THREE.Vector3(), N: new THREE.Vector3(), B: new THREE.Vector3(), kappaVec: new THREE.Vector3(), zone: '', s: 0
};
const desiredCamPos = new THREE.Vector3();
const desiredLookAt = new THREE.Vector3();

function updateCamera(dt, elapsed, activePhys) {
  if (phase === 'menu') {
    const angle = 0.55 + elapsed * 0.08;
    const cx = 8 + Math.cos(angle) * 145;
    const cz = 145 + Math.sin(angle) * 165;
    const cy = 44 + Math.sin(elapsed * 0.2) * 8;
    camera.position.set(cx, cy, cz);
    camera.up.set(0, 1, 0);
    camera.lookAt(-12, 22, 130);
    return;
  }

  train.getLeadPose(leadPos, leadQuat, leadCarMid);

  if (viewMode === 'front') {
    // Gently auto-recenter look offset when not dragging
    if (!isDragging) {
      lookYaw *= Math.exp(-dt * 2.5);
      lookPitch *= Math.exp(-dt * 2.5);
    }

    camera.position.copy(leadPos);
    // Subtle track vibration at high speed
    if (phase === 'riding' && activePhys.v > 6) {
      const vib = Math.min(0.012, (activePhys.v / 35) * 0.01);
      camera.position.y += Math.sin(elapsed * 48) * vib;
      camera.position.x += Math.cos(elapsed * 39) * vib * 0.6;
    }

    // Rotate 180 around car's local Y so -Z points forward along carT, keeping +Y along carN
    camera.quaternion.copy(leadQuat).multiply(qTurn180);
    qLookEuler.set(lookPitch, lookYaw, 0, 'YXZ');
    qLook.setFromEuler(qLookEuler);
    camera.quaternion.multiply(qLook);
    // Keep camera.up consistent with car's N vector
    camera.up.set(0, 1, 0).applyQuaternion(camera.quaternion);
    return;
  }

  if (viewMode === 'outside') {
    track.sampleAt(activePhys.s, sampleOut);
    const trainMidS = activePhys.s - ((config.cars - 1) * activePhys.carSpacing) * 0.45;
    const midSample = {
      pos: new THREE.Vector3(), T: new THREE.Vector3(), N: new THREE.Vector3(), B: new THREE.Vector3(), kappaVec: new THREE.Vector3(), zone: '', s: 0
    };
    track.sampleAt(trainMidS, midSample);

    const baseHeading = Math.atan2(midSample.T.x, midSample.T.z);
    const totalYaw = baseHeading + Math.PI + chaseYaw;
    const dist = 16.5 + config.cars * 1.4;
    const horizDist = Math.cos(chasePitch) * dist;

    desiredCamPos.set(
      midSample.pos.x + Math.sin(totalYaw) * horizDist,
      midSample.pos.y + Math.sin(chasePitch) * dist + 2.8,
      midSample.pos.z + Math.cos(totalYaw) * horizDist
    );
    const minGroundY = Math.max(2.2, getTerrainHeight(desiredCamPos.x, desiredCamPos.z) + 2.4);
    if (desiredCamPos.y < minGroundY) desiredCamPos.y = minGroundY;

    desiredLookAt.copy(midSample.pos).addScaledVector(midSample.T, 3.0).addScaledVector(midSample.N, 0.9);

    if (!chaseInitialized) {
      chaseCamPos.copy(desiredCamPos);
      chaseLookTarget.copy(desiredLookAt);
      chaseInitialized = true;
    } else {
      const k = 1 - Math.exp(-dt * 6.5);
      chaseCamPos.lerp(desiredCamPos, k);
      chaseLookTarget.lerp(desiredLookAt, k * 1.4);
    }

    camera.up.set(0, 1, 0);
    camera.position.copy(chaseCamPos);
    camera.lookAt(chaseLookTarget);
    return;
  }

  // Trackside cinematic camera: pick closest scenic tower to lead car
  let bestSpot = TRACKSIDE_SPOTS[0];
  let bestDist = Infinity;
  for (const sp of TRACKSIDE_SPOTS) {
    const d = sp.distanceTo(leadCarMid);
    if (d < bestDist) {
      bestDist = d;
      bestSpot = sp;
    }
  }
  chaseCamPos.lerp(bestSpot, 1 - Math.exp(-dt * 2.8));
  chaseLookTarget.lerp(leadCarMid, 1 - Math.exp(-dt * 9.0));
  camera.up.set(0, 1, 0);
  camera.position.copy(chaseCamPos);
  camera.lookAt(chaseLookTarget);
}

function updateHud(activePhys) {
  const progress = phase === 'finished' ? 1 : phase === 'menu' || phase === 'station' ? 0 : Math.min(1, activePhys.s / track.totalLength);
  const pct = Math.round(progress * 100);

  hudZone.textContent = phase === 'station' ? 'STATION' : phase === 'finished' ? 'FINISHED' : (ZONE_LABELS[activePhys.zone] || 'RIDING');
  hudProgressFill.style.width = `${pct}%`;
  hudProgressPct.textContent = `${pct}%`;
  hudAltitude.textContent = `ALT ${activePhys.altitude.toFixed(1)} m`;

  const speedMs = phase === 'riding' ? activePhys.v : 0;
  const speedKmh = Math.round(speedMs * 3.6);
  hudSpeedKmh.textContent = `${speedKmh}`;
  hudSpeedMs.textContent = `${speedMs.toFixed(1)} m/s`;
  hudSpeedBar.style.width = `${Math.min(100, (speedMs / 35) * 100)}%`;

  const gVert = phase === 'riding' ? activePhys.gVert : 1.0;
  const gLat = phase === 'riding' ? activePhys.gLat : 0.0;
  const gSign = gVert >= 0 ? '+' : '';
  hudG.textContent = `${gSign}${gVert.toFixed(1)}`;
  hudLatG.textContent = `LAT ${gLat >= 0 ? '+' : ''}${gLat.toFixed(2)} G`;

  if (phase === 'riding') {
    gHistory.push(gVert);
    if (gHistory.length > 80) gHistory.shift();
  }
  drawGSparkline();

  const vigOpacity = phase === 'riding' && viewMode === 'front' ? Math.max(0, Math.min(0.85, (speedMs - 19) / 16)) : 0;
  speedVignette.style.opacity = vigOpacity.toFixed(2);
}

// Initialize track & train immediately before first frame
rebuildCoaster();
setPhase('menu');

// Attach bench test hook
if (window.bench && typeof window.bench._attach === 'function') {
  window.bench._attach({
    start() {
      startRideImmediate();
    },
    autopilot(on) {
      autopilotEnabled = Boolean(on);
      if (autopilotEnabled && phase === 'station') {
        dispatchTrain();
      }
    },
    state() {
      const progress = phase === 'finished'
        ? 1
        : phase === 'menu' || phase === 'station'
          ? 0
          : Math.max(0, Math.min(1, phys.s / track.totalLength));
      return {
        phase,
        progress,
        speed: phase === 'riding' ? phys.v : 0,
        g: phase === 'riding' ? phys.gVert : 1.0,
        finished: phase === 'finished'
      };
    }
  });
}

let lastTime = performance.now();
let totalTime = 0;

function animate(now) {
  requestAnimationFrame(animate);

  const dt = Math.min(0.05, Math.max(0.001, (now - lastTime) / 1000));
  lastTime = now;
  totalTime += dt;

  let activePhys = phys;

  if (phase === 'menu') {
    stepPhysics(menuDemoPhys, track, dt);
    if (menuDemoPhys.finished) {
      menuDemoPhys = createPhysicsState(track);
    }
    train.update(track, menuDemoPhys.s, menuDemoPhys.carSpacing, menuDemoPhys.gVert, dt);
    activePhys = menuDemoPhys;
    audio.update('menu', 0, 0, 1.0, 'station', config.propulsion);
  } else if (phase === 'station') {
    train.update(track, 0, phys.carSpacing, 1.0, dt);
    audio.update('station', 0, 0, 1.0, 'station', config.propulsion);
    if (autopilotEnabled) {
      dispatchTrain();
    }
  } else if (phase === 'riding') {
    stepPhysics(phys, track, dt);
    train.update(track, phys.s, phys.carSpacing, phys.gVert, dt);
    audio.update('riding', phys.s, phys.v, phys.gVert, phys.zone, config.propulsion);

    if (phys.finished) {
      setPhase('finished');
      finSpeed.textContent = `${Math.round(phys.maxSpeed * 3.6)} km/h`;
      finMaxG.textContent = `+${phys.maxG.toFixed(1)} G`;
      finMinG.textContent = `${phys.minG >= 0 ? '+' : ''}${phys.minG.toFixed(1)} G`;
      finTime.textContent = `${phys.elapsed.toFixed(1)} s`;
    }
  } else if (phase === 'finished') {
    train.update(track, track.totalLength, phys.carSpacing, 1.0, dt);
    audio.update('finished', track.totalLength, 0, 1.0, 'station', config.propulsion);
  }

  env.update(totalTime, activePhys.v, phase === 'riding' && viewMode === 'front');
  updateCamera(dt, totalTime, activePhys);
  if (phase !== 'menu') {
    updateHud(activePhys);
  }

  renderer.render(scene, camera);
}

requestAnimationFrame(animate);
