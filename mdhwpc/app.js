// mdhwpc — Interactive 3D FlexATX Board Explorer
// Pure static ES module using Three.js importmap (zero bundler).

import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import {
  BOARD,
  DIAGS_LAYOUT,
  BOM_STATS,
  COPPER_TRACES,
  PCB_LAYERS,
  CAMERA_PRESETS,
  SIGNAL_BUSES,
  PERSONALITIES,
  COMPONENTS,
} from './board-data.js';

// ============================================================================
// Global Application State
// ============================================================================
const state = {
  explodeTarget: 0,
  explodeCurrent: 0,
  xrayTarget: 0,
  xrayCurrent: 0,
  somLifted: false,
  somLiftCurrent: 0,
  cards: {
    pci: true,
    isa: true,
    diags: true,
  },
  cardAnim: {
    pci: 1,
    isa: 1,
    diags: 1,
  },
  atxPowerOn: true,
  activePersonalityIdx: 4, // Default: 486DX2 / Pentium + SB16
  postCode: '4865',
  sdSwapPhase: 0,          // 0=idle, >0 animating eject/insert
  sdSwapTimer: 0,
  jtagBusyUntil: 0,
  faultPulseUntil: 0,
  activeBuses: new Set(),
  selectedComponentId: null,
  hoveredObject: null,
  diagsOpen: false,
  fbVideoMode: false,
  fbTypedText: '',
  fbCursorX: 160,
  fbCursorY: 100,
  fbFrameCount: 0,
  stepCounter: 0x4865,
};

// Camera smooth lerp state
const camAnim = {
  active: false,
  pos: new THREE.Vector3(),
  target: new THREE.Vector3(),
};

// Scene registries
const pickables = [];
const layerPlates = {};
const layerSprites = [];
const busGroups = {};
const busPulses = [];
const rearLedMeshes = [];
const diagsRailLeds = [];
const rj45Leds = {};
const somLeds = [];

// ============================================================================
// Procedural Texture Generators (Canvas 2D)
// ============================================================================
function makeBoardTexture(layerId) {
  const W = 1536;
  const H = 1280;
  const canvas = document.createElement('canvas');
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext('2d');

  // Helper: convert board mm (x, z) to canvas px
  const mx = (x) => ((x - BOARD.leftX) / BOARD.width) * W;
  const mz = (z) => ((z - BOARD.rearZ) / BOARD.depth) * H;
  const mw = (w) => (w / BOARD.width) * W;
  const mh = (h) => (h / BOARD.depth) * H;

  if (layerId === 'L1') {
    // Rich dark matte obsidian-emerald solder mask
    ctx.fillStyle = '#0c231c';
    ctx.fillRect(0, 0, W, H);

    // Subtle fiberglass weave texture
    ctx.strokeStyle = 'rgba(255,255,255,0.018)';
    ctx.lineWidth = 1;
    for (let i = 0; i < W; i += 12) {
      ctx.beginPath(); ctx.moveTo(i, 0); ctx.lineTo(i, H); ctx.stroke();
    }
    for (let j = 0; j < H; j += 12) {
      ctx.beginPath(); ctx.moveTo(0, j); ctx.lineTo(W, j); ctx.stroke();
    }

    // Real KiCad routed F.Cu copper traces synced from mdhwpc/hw/carrier/out/routes.json
    ctx.strokeStyle = '#1b5a46';
    ctx.lineWidth = 2.0;
    const l1Traces = (COPPER_TRACES && COPPER_TRACES.L1) || [];
    for (let i = 0; i < l1Traces.length; i++) {
      const [x1, z1, x2, z2] = l1Traces[i];
      ctx.beginPath();
      ctx.moveTo(mx(x1), mz(z1));
      ctx.lineTo(mx(x2), mz(z2));
      ctx.stroke();
    }

    // Gold ENIG pads for SOM J_U2 & J_U4 headers at exact KiCad coordinates
    ctx.fillStyle = '#d4af37';
    for (const hx of [BOARD.som.u2X, BOARD.som.u4X]) {
      for (let pin = 0; pin < 32; pin++) {
        const pz = BOARD.som.centerZ - 39.37 + pin * 2.54;
        for (const dx of [-1.27, 1.27]) {
          ctx.beginPath();
          ctx.arc(mx(hx + dx), mz(pz), 4.0, 0, Math.PI * 2);
          ctx.fill();
        }
      }
    }

    // Silkscreen outlines & labels
    ctx.strokeStyle = 'rgba(235, 245, 240, 0.72)';
    ctx.lineWidth = 2.2;
    // SOM outline
    ctx.strokeRect(
      mx(BOARD.som.centerX - BOARD.som.width / 2),
      mz(BOARD.som.centerZ - BOARD.som.depth / 2),
      mw(BOARD.som.width),
      mh(BOARD.som.depth)
    );
    // Pi Zero outline
    ctx.strokeRect(
      mx(BOARD.piZero.centerX - BOARD.piZero.width / 2),
      mz(BOARD.piZero.centerZ - BOARD.piZero.depth / 2),
      mw(BOARD.piZero.width),
      mh(BOARD.piZero.depth)
    );
    // Rear I/O keepout border
    ctx.setLineDash([8, 6]);
    ctx.strokeRect(mx(BOARD.rearIO.startX), mz(BOARD.rearZ), mw(BOARD.rearIO.width), mh(22));
    ctx.setLineDash([]);

    // Crisp silkscreen typography positioned from synced coordinates
    ctx.fillStyle = 'rgba(241, 245, 249, 0.85)';
    ctx.font = '700 21px monospace';
    ctx.fillText(`mdhwpc Rev A — FlexATX (${BOARD.width}×${BOARD.depth}mm)`, mx(-34), mz(86));
    ctx.font = '600 15px monospace';
    ctx.fillStyle = 'rgba(226, 232, 240, 0.78)';
    ctx.fillText('QMTECH XC7A200T FBG484 SOM', mx(BOARD.som.centerX - 28), mz(BOARD.som.centerZ - 45));
    ctx.fillText('J_U2', mx(BOARD.som.u2X - 4), mz(BOARD.som.centerZ - 44));
    ctx.fillText('J_U4', mx(BOARD.som.u4X - 4), mz(BOARD.som.centerZ - 44));
    ctx.fillText('RPi ZERO 2 W SUPERVISOR', mx(BOARD.piZero.centerX - 28), mz(BOARD.piZero.centerZ - 18));
    ctx.fillText('J_DIAGS1', mx(BOARD.slotX.diags - 9), mz(BOARD.slotZ.diags + 24));
    ctx.fillText('J_ISA1', mx(BOARD.slotX.isa - 7), mz(BOARD.slotZ.isa + 74));
    ctx.fillText('J_PCI1', mx(BOARD.slotX.pci - 7), mz(BOARD.slotZ.pci + 47));
    ctx.fillText('J_ATX1', mx(86), mz(-42));
    ctx.fillText(`0x4D44 // 4L ENIG · ${BOM_STATS.carrier.bomParts} PARTS`, mx(36), mz(86));

    // Gold mounting hole rings (6 ATX holes + 4 Pi standoffs)
    for (const [hx, hz] of BOARD.mountingHoles) {
      ctx.beginPath();
      ctx.arc(mx(hx), mz(hz), mw(3.6), 0, Math.PI * 2);
      ctx.fillStyle = '#d4af37';
      ctx.fill();
      ctx.beginPath();
      ctx.arc(mx(hx), mz(hz), mw(1.8), 0, Math.PI * 2);
      ctx.fillStyle = '#05080d';
      ctx.fill();
    }
    for (const ph of (BOARD.piMountingHoles || [])) {
      ctx.beginPath();
      ctx.arc(mx(ph.x), mz(ph.z), mw(2.4), 0, Math.PI * 2);
      ctx.fillStyle = '#d4af37';
      ctx.fill();
      ctx.beginPath();
      ctx.arc(mx(ph.x), mz(ph.z), mw(1.2), 0, Math.PI * 2);
      ctx.fillStyle = '#05080d';
      ctx.fill();
    }
  } else if (layerId === 'L2') {
    // Solid Copper GND Plane with anti-pad thermal reliefs
    ctx.fillStyle = '#9c5a27';
    ctx.fillRect(0, 0, W, H);
    const grad = ctx.createLinearGradient(0, 0, W, H);
    grad.addColorStop(0, 'rgba(255,210,140,0.16)');
    grad.addColorStop(0.5, 'rgba(120,55,15,0.08)');
    grad.addColorStop(1, 'rgba(255,195,120,0.18)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, W, H);

    ctx.strokeStyle = '#1f160f';
    ctx.lineWidth = 18;
    ctx.strokeRect(9, 9, W - 18, H - 18);

    // Anti-pads along synced J_PCI1, J_ISA1, J_DIAGS1 slots
    ctx.fillStyle = '#24180f';
    for (const s of (BOARD.keyParts.slots || [])) {
      const len = s.d - 4;
      for (let p = -len / 2; p <= len / 2; p += 3.5) {
        ctx.beginPath();
        ctx.arc(mx(s.x - 1.5), mz(s.z + p), 4.2, 0, Math.PI * 2);
        ctx.arc(mx(s.x + 1.5), mz(s.z + p), 4.2, 0, Math.PI * 2);
        ctx.fill();
      }
    }
    for (const [hx, hz] of BOARD.mountingHoles) {
      ctx.beginPath();
      ctx.arc(mx(hx), mz(hz), mw(4.6), 0, Math.PI * 2);
      ctx.fillStyle = '#20140a';
      ctx.fill();
    }

    ctx.fillStyle = 'rgba(255, 240, 210, 0.72)';
    ctx.font = '700 34px monospace';
    ctx.fillText('L2 — SOLID UNBROKEN GND PLANE', mx(-44), mz(12));
    ctx.font = '600 18px monospace';
    ctx.fillText('REFERENCE RETURN FOR 33 MHz PCI & 100Ω TMDS_33', mx(-44), mz(24));
  } else if (layerId === 'L3') {
    // Split Power Plane
    ctx.fillStyle = '#161b22';
    ctx.fillRect(0, 0, W, H);

    const drawZone = (x1, z1, x2, z2, fill, label) => {
      ctx.fillStyle = fill;
      ctx.fillRect(mx(x1), mz(z1), mw(x2 - x1), mh(z2 - z1));
      ctx.strokeStyle = '#0c1016';
      ctx.lineWidth = 6;
      ctx.strokeRect(mx(x1), mz(z1), mw(x2 - x1), mh(z2 - z1));
      ctx.fillStyle = 'rgba(255,255,255,0.88)';
      ctx.font = '700 22px monospace';
      ctx.fillText(label, mx(x1 + 4), mz(z1 + 14));
    };

    drawZone(-110, -80, -55, 88, '#991b1b', '+5V PCI/ISA');
    drawZone(-54, -80, 18, 48, '#b45309', '+3V3_IO / CB3T / HDMI');
    drawZone(20, -80, 110, 16, '#6d28d9', '3V3SB / +5VSB');
    drawZone(-32, 50, 40, 88, '#9f1239', '+3V3 RAW / SOM VIN');
    drawZone(42, 18, 110, 88, '#065f46', '+5VSB PI SUPERVISOR');

    ctx.fillStyle = 'rgba(255,255,255,0.8)';
    ctx.font = '700 28px monospace';
    ctx.fillText('L3 — SPLIT POWER PLANE (In2.Cu)', mx(-48), mz(-12));
  } else {
    // L4 Bottom Signals — real KiCad B.Cu routed segments
    ctx.fillStyle = '#0b1c26';
    ctx.fillRect(0, 0, W, H);
    ctx.strokeStyle = '#2570a3';
    ctx.lineWidth = 2.0;
    const l4Traces = (COPPER_TRACES && COPPER_TRACES.L4) || [];
    for (let i = 0; i < l4Traces.length; i++) {
      const [x1, z1, x2, z2] = l4Traces[i];
      ctx.beginPath();
      ctx.moveTo(mx(x1), mz(z1));
      ctx.lineTo(mx(x2), mz(z2));
      ctx.stroke();
    }
    ctx.fillStyle = 'rgba(186, 230, 253, 0.78)';
    ctx.font = '700 28px monospace';
    ctx.fillText(`L4 — B.Cu SIGNALS (${(BOM_STATS.carrier.copper.layerCounts['B.Cu'] || 0).toLocaleString()} SEGS)`, mx(-62), mz(6));
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  return tex;
}

function makeSomTexture() {
  const W = 768;
  const H = 960;
  const c = document.createElement('canvas');
  c.width = W;
  c.height = H;
  const ctx = c.getContext('2d');

  // Royal QMTech blue solder mask
  ctx.fillStyle = '#102e63';
  ctx.fillRect(0, 0, W, H);

  // Serpentine DDR3 & fanout traces
  ctx.strokeStyle = '#1e4fa3';
  ctx.lineWidth = 2.6;
  for (let i = 0; i < 24; i++) {
    const y = 130 + i * 28;
    ctx.beginPath();
    ctx.moveTo(52, y);
    ctx.lineTo(W / 2 - 40, y);
    ctx.moveTo(W - 52, y);
    ctx.lineTo(W / 2 + 40, y);
    ctx.stroke();
  }
  // Serpentine squiggles between FPGA and DDR3
  ctx.strokeStyle = '#2d68c4';
  for (let i = 0; i < 12; i++) {
    const x = 230 + i * 26;
    ctx.beginPath();
    ctx.moveTo(x, 380);
    ctx.lineTo(x + 8, 350);
    ctx.lineTo(x - 8, 320);
    ctx.lineTo(x, 280);
    ctx.stroke();
  }

  // Gold header pads U2 (left) and U4 (right)
  ctx.fillStyle = '#d4af37';
  for (const hx of [48, W - 48]) {
    for (let i = 0; i < 32; i++) {
      const y = 78 + i * 26;
      ctx.beginPath();
      ctx.arc(hx - 11, y, 5.2, 0, Math.PI * 2);
      ctx.arc(hx + 11, y, 5.2, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  // Silkscreen markings
  ctx.fillStyle = 'rgba(241, 245, 249, 0.9)';
  ctx.font = '700 22px monospace';
  ctx.fillText('QMTECH Artix-7 DDR3', 190, 56);
  ctx.font = '600 18px monospace';
  ctx.fillText('XC7A200T-FBG484 Core', 196, 82);
  ctx.fillText('U2', 36, 48);
  ctx.fillText('U4', W - 64, 48);
  ctx.fillText('J1 JTAG', W - 180, 128);
  ctx.fillText('MT41K128M16JT DDR3', 198, 224);

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  return tex;
}

function makeChipTexture(line1, line2 = '', line3 = '', bg = '#151921', fg = '#cbd5e1') {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 256;
  const ctx = c.getContext('2d');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, 256, 256);

  // Subtle laser border
  ctx.strokeStyle = 'rgba(255,255,255,0.12)';
  ctx.lineWidth = 6;
  ctx.strokeRect(10, 10, 236, 236);

  // Pin 1 indicator dot
  ctx.fillStyle = 'rgba(255,255,255,0.45)';
  ctx.beginPath();
  ctx.arc(34, 34, 9, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = fg;
  ctx.textAlign = 'center';
  ctx.font = '700 30px monospace';
  ctx.fillText(line1, 128, 112);
  if (line2) {
    ctx.font = '600 22px monospace';
    ctx.fillStyle = 'rgba(203,213,225,0.82)';
    ctx.fillText(line2, 128, 152);
  }
  if (line3) {
    ctx.font = '500 17px monospace';
    ctx.fillStyle = 'rgba(148,163,184,0.75)';
    ctx.fillText(line3, 128, 188);
  }

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function makeSpriteLabel(text, colorHex) {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 64;
  const ctx = c.getContext('2d');
  ctx.fillStyle = 'rgba(9, 13, 20, 0.88)';
  ctx.strokeStyle = colorHex;
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.roundRect(4, 4, 248, 56, 12);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = colorHex;
  ctx.font = '700 26px monospace';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(text, 128, 33);

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  const mat = new THREE.SpriteMaterial({ map: tex, transparent: true, opacity: 0, depthTest: false });
  const sprite = new THREE.Sprite(mat);
  sprite.scale.set(34, 8.5, 1);
  return sprite;
}

// ============================================================================
// Live 4-Digit 7-Segment POST Display Texture (Diags Card)
// ============================================================================
const SEG_MAP = {
  '0': [1, 1, 1, 1, 1, 1, 0],
  '1': [0, 1, 1, 0, 0, 0, 0],
  '2': [1, 1, 0, 1, 1, 0, 1],
  '3': [1, 1, 1, 1, 0, 0, 1],
  '4': [0, 1, 1, 0, 0, 1, 1],
  '5': [1, 0, 1, 1, 0, 1, 1],
  '6': [1, 0, 1, 1, 1, 1, 1],
  '7': [1, 1, 1, 0, 0, 0, 0],
  '8': [1, 1, 1, 1, 1, 1, 1],
  '9': [1, 1, 1, 1, 0, 1, 1],
  'A': [1, 1, 1, 0, 1, 1, 1],
  'B': [0, 0, 1, 1, 1, 1, 1],
  'C': [1, 0, 0, 1, 1, 1, 0],
  'D': [0, 1, 1, 1, 1, 0, 1],
  'E': [1, 0, 0, 1, 1, 1, 1],
  'F': [1, 0, 0, 0, 1, 1, 1],
  'G': [1, 0, 1, 1, 1, 1, 0],
  'H': [0, 1, 1, 0, 1, 1, 1],
  'I': [0, 1, 1, 0, 0, 0, 0],
  'J': [0, 1, 1, 1, 1, 0, 0],
  'L': [0, 0, 0, 1, 1, 1, 0],
  'M': [1, 0, 1, 0, 1, 0, 1],
  'N': [0, 0, 1, 0, 1, 0, 1],
  'O': [1, 1, 1, 1, 1, 1, 0],
  'P': [1, 1, 0, 0, 1, 1, 1],
  'R': [0, 0, 0, 0, 1, 0, 1],
  'S': [1, 0, 1, 1, 0, 1, 1],
  'T': [0, 0, 0, 1, 1, 1, 1],
  'U': [0, 1, 1, 1, 1, 1, 0],
  'W': [0, 1, 0, 1, 0, 1, 1],
  'Y': [0, 1, 1, 1, 0, 1, 1],
  '-': [0, 0, 0, 0, 0, 0, 1],
  ' ': [0, 0, 0, 0, 0, 0, 0],
};

const segCanvas = document.createElement('canvas');
segCanvas.width = 512;
segCanvas.height = 176;
const segCtx = segCanvas.getContext('2d');
const segTexture = new THREE.CanvasTexture(segCanvas);
segTexture.colorSpace = THREE.SRGBColorSpace;

function renderSevenSeg(text, powered = true) {
  const ctx = segCtx;
  ctx.fillStyle = '#0d0406';
  ctx.fillRect(0, 0, 512, 176);
  ctx.strokeStyle = '#2a1216';
  ctx.lineWidth = 6;
  ctx.strokeRect(3, 3, 506, 170);

  const str = (text || '----').toUpperCase().padEnd(4, ' ').slice(0, 4);
  const drawSeg = (x, y, w, h, on) => {
    ctx.fillStyle = on ? '#ff2a4b' : '#260b10';
    ctx.shadowColor = on ? '#ff1744' : 'transparent';
    ctx.shadowBlur = on ? 16 : 0;
    ctx.beginPath();
    ctx.roundRect(x, y, w, h, 4);
    ctx.fill();
  };

  for (let i = 0; i < 4; i++) {
    const ox = 28 + i * 120;
    const oy = 24;
    const ch = powered ? str[i] : ' ';
    const bits = SEG_MAP[ch] || SEG_MAP['-'];
    const t = 13;
    const len = 62;
    drawSeg(ox + t, oy, len, t, bits[0]);                 // a
    drawSeg(ox + t + len, oy + t, t, len - 6, bits[1]);   // b
    drawSeg(ox + t + len, oy + t + len, t, len - 6, bits[2]); // c
    drawSeg(ox + t, oy + 2 * len + 4, len, t, bits[3]);   // d
    drawSeg(ox, oy + t + len, t, len - 6, bits[4]);       // e
    drawSeg(ox, oy + t, t, len - 6, bits[5]);             // f
    drawSeg(ox + t, oy + len + 2, len, t, bits[6]);       // g
  }
  ctx.shadowBlur = 0;
  segTexture.needsUpdate = true;
}

// ============================================================================
// Three.js Scene Setup
// ============================================================================
const viewport = document.getElementById('viewport');
const scene = new THREE.Scene();
scene.background = new THREE.Color(0x070a0f);
scene.fog = new THREE.FogExp2(0x070a0f, 0.0011);

const camera = new THREE.PerspectiveCamera(42, window.innerWidth / window.innerHeight, 1, 2000);
camera.position.set(...CAMERA_PRESETS[1].pos);

const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.15;
viewport.appendChild(renderer.domElement);

// Studio PMREM reflections for metallic shields, ENIG gold, heatsinks
const pmrem = new THREE.PMREMGenerator(renderer);
scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
scene.environmentIntensity = 0.55;

const controls = new OrbitControls(camera, renderer.domElement);
controls.enableDamping = true;
controls.dampingFactor = 0.07;
controls.target.set(...CAMERA_PRESETS[1].target);
controls.minDistance = 45;
controls.maxDistance = 540;
controls.maxPolarAngle = Math.PI * 0.88;

// Studio Hardware Lab Lighting
const hemiLight = new THREE.HemisphereLight(0xcbe8ff, 0x1e293b, 0.65);
scene.add(hemiLight);

const keyLight = new THREE.DirectionalLight(0xfff6e8, 2.0);
keyLight.position.set(160, 240, 140);
keyLight.castShadow = true;
keyLight.shadow.mapSize.set(2048, 2048);
keyLight.shadow.camera.left = -190;
keyLight.shadow.camera.right = 190;
keyLight.shadow.camera.top = 190;
keyLight.shadow.camera.bottom = -190;
keyLight.shadow.camera.near = 40;
keyLight.shadow.camera.far = 620;
keyLight.shadow.bias = -0.0005;
scene.add(keyLight);

const rimLight = new THREE.DirectionalLight(0x38bdf8, 0.9);
rimLight.position.set(-180, 110, -180);
scene.add(rimLight);

const underFill = new THREE.DirectionalLight(0xf59e0b, 0.45);
underFill.position.set(40, -140, 80);
scene.add(underFill);

// Lab bench reference grid (shifts down dynamically when PCB layers peel)
const gridHelper = new THREE.GridHelper(480, 32, 0x1e3a5f, 0x111827);
gridHelper.position.y = -18;
scene.add(gridHelper);

// ============================================================================
// Shared PBR Materials
// ============================================================================
const MAT = {
  gold: new THREE.MeshStandardMaterial({ color: 0xe5be52, metalness: 0.92, roughness: 0.22 }),
  steel: new THREE.MeshStandardMaterial({ color: 0xcbd5e1, metalness: 0.88, roughness: 0.28 }),
  darkMetal: new THREE.MeshStandardMaterial({ color: 0x334155, metalness: 0.75, roughness: 0.35 }),
  blackPlastic: new THREE.MeshStandardMaterial({ color: 0x14181f, metalness: 0.08, roughness: 0.65 }),
  creamPlastic: new THREE.MeshStandardMaterial({ color: 0xe6dec8, metalness: 0.04, roughness: 0.55 }),
  cobaltPlastic: new THREE.MeshStandardMaterial({ color: 0x1d4ed8, metalness: 0.1, roughness: 0.48 }),
  icPackage: new THREE.MeshStandardMaterial({ color: 0x181c24, metalness: 0.15, roughness: 0.45 }),
  fr4Edge: new THREE.MeshStandardMaterial({ color: 0x3b4938, metalness: 0.05, roughness: 0.8 }),
  copper: new THREE.MeshStandardMaterial({ color: 0xc87a3b, metalness: 0.85, roughness: 0.32 }),
};

function tagPickable(obj, componentId) {
  obj.traverse((child) => {
    if (child.isMesh) {
      child.userData.componentId = componentId;
      pickables.push(child);
    }
  });
  return obj;
}

function addBox(parent, w, h, d, x, y, z, mat, cast = true) {
  const mesh = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
  mesh.position.set(x, y, z);
  mesh.castShadow = cast;
  mesh.receiveShadow = true;
  parent.add(mesh);
  return mesh;
}

// ============================================================================
// 1. FlexATX 4-Layer Mainboard Stackup (228.6 × 190.5 × 1.6 mm)
// ============================================================================
const mainboardRoot = new THREE.Group();
scene.add(mainboardRoot);

const layerSpecs = [
  { id: 'L1', yBase: -0.2, h: 0.42 },
  { id: 'L2', yBase: -0.62, h: 0.36 },
  { id: 'L3', yBase: -1.0, h: 0.36 },
  { id: 'L4', yBase: -1.4, h: 0.40 },
];

for (const spec of layerSpecs) {
  const tex = makeBoardTexture(spec.id);
  const topMat = new THREE.MeshStandardMaterial({
    map: tex,
    metalness: spec.id === 'L2' || spec.id === 'L3' ? 0.65 : 0.18,
    roughness: spec.id === 'L2' || spec.id === 'L3' ? 0.34 : 0.48,
    transparent: true,
    opacity: 1.0,
  });
  const sideMat = new THREE.MeshStandardMaterial({
    color: spec.id === 'L2' ? 0xb86e35 : spec.id === 'L3' ? 0x9f1239 : 0x162921,
    metalness: 0.3,
    roughness: 0.6,
    transparent: true,
    opacity: 1.0,
  });
  const mesh = new THREE.Mesh(
    new THREE.BoxGeometry(BOARD.width, spec.h, BOARD.depth),
    [sideMat, sideMat, topMat, topMat, sideMat, sideMat]
  );
  mesh.position.set(0, spec.yBase, 0);
  mesh.receiveShadow = true;
  mesh.castShadow = spec.id === 'L1';
  mesh.userData.baseY = spec.yBase;
  mesh.userData.topMat = topMat;
  mesh.userData.sideMat = sideMat;
  mainboardRoot.add(mesh);
  tagPickable(mesh, 'mainboard');
  layerPlates[spec.id] = mesh;

  // Floating 3D layer legend sprite (fades in when peeled)
  const meta = PCB_LAYERS.find((l) => l.id === spec.id);
  const sprite = makeSpriteLabel(meta.short, meta.color);
  sprite.position.set(BOARD.rightX + 24, spec.yBase, 20);
  sprite.userData.layerId = spec.id;
  scene.add(sprite);
  layerSprites.push(sprite);
}

// Brass ATX Standoffs under mounting holes
for (const [hx, hz] of BOARD.mountingHoles) {
  const ring = new THREE.Mesh(new THREE.CylinderGeometry(3.5, 3.5, 0.3, 18), MAT.gold);
  ring.position.set(hx, 0.15, hz);
  mainboardRoot.add(ring);
  const standoff = new THREE.Mesh(new THREE.CylinderGeometry(2.6, 2.6, 7.0, 6), MAT.gold);
  standoff.position.set(hx, -5.2, hz);
  mainboardRoot.add(standoff);
}

// ============================================================================
// 2. Carrier Fixed Headers, Bus Glue Logic, Power & Peripherals (Synced KiCad)
// ============================================================================
const carrierParts = new THREE.Group();
scene.add(carrierParts);

// Helper to place a labeled SMD IC from BOARD.keyParts
function addSyncedChip(group, part, topMat, fallbackMat = MAT.icPackage) {
  const h = Math.max(part.h || 1.0, 0.7);
  const mesh = new THREE.Mesh(
    new THREE.BoxGeometry(part.w, h, part.d),
    topMat ? [MAT.icPackage, MAT.icPackage, topMat, MAT.icPackage, MAT.icPackage, MAT.icPackage] : fallbackMat
  );
  mesh.position.set(part.x, h / 2 + 0.05, part.z);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  group.add(mesh);
  return mesh;
}

// Dual 2×32 SOM carrier receptacles (J_U2 & J_U4) at synced KiCad coordinates
const u2X = BOARD.som.u2X;
const u4X = BOARD.som.u4X;
for (const hx of [u2X, u4X]) {
  const hdr = new THREE.Group();
  addBox(hdr, 5.2, 8.5, 81.3, hx, 4.25, BOARD.som.centerZ, MAT.blackPlastic);
  for (let i = 0; i < 32; i++) {
    const pz = BOARD.som.centerZ - 39.37 + i * 2.54;
    addBox(hdr, 0.7, 0.5, 0.7, hx - 1.27, 8.6, pz, MAT.gold, false);
    addBox(hdr, 0.7, 0.5, 0.7, hx + 1.27, 8.6, pz, MAT.gold, false);
  }
  carrierParts.add(tagPickable(hdr, 'som'));
}

// Carrier 6-pin JTAG Supervisor header (J_JTAG_SOM1) at synced KiCad coordinates
const jtagSpec = BOARD.som.jtagCarrier;
const jtagCarrierPos = new THREE.Vector3(jtagSpec.x, 5.5, jtagSpec.z);
addBox(carrierParts, jtagSpec.w, 6.0, Math.max(jtagSpec.d, 3.0), jtagSpec.x, 3.0, jtagSpec.z, MAT.blackPlastic);

// 7× SN74CB3T3245PWR (U1–U7) + CDCLVC1104 (U8) + 33.333 MHz Osc (Y1) + U9
const cb3tGroup = new THREE.Group();
const cbTex = makeChipTexture('CB3T3245', '5V→3.3V', 'TSSOP-20');
const cbTopMat = new THREE.MeshStandardMaterial({ map: cbTex, roughness: 0.45, metalness: 0.12 });
for (const part of BOARD.keyParts.cb3t) {
  if (part.ref.startsWith('Y')) {
    addSyncedChip(cb3tGroup, part, null, MAT.steel);
  } else if (part.label.includes('CB3T')) {
    addSyncedChip(cb3tGroup, part, cbTopMat);
    addBox(cb3tGroup, 0.7, 0.35, part.d - 0.6, part.x - part.w / 2 - 0.35, 0.2, part.z, MAT.steel, false);
    addBox(cb3tGroup, 0.7, 0.35, part.d - 0.6, part.x + part.w / 2 + 0.35, 0.2, part.z, MAT.steel, false);
  } else {
    addSyncedChip(cb3tGroup, part, null, MAT.icPackage);
  }
}
carrierParts.add(tagPickable(cb3tGroup, 'cb3t_bank'));

// ISA Bridge Array (U10–U25 + Y2 14.31818 MHz) at synced KiCad coordinates
const isaBridgeGroup = new THREE.Group();
const isaLabelMats = new Map();
for (const part of BOARD.keyParts.isaBridge) {
  if (part.ref.startsWith('Y')) {
    addSyncedChip(isaBridgeGroup, part, null, MAT.steel);
    continue;
  }
  if (!isaLabelMats.has(part.label)) {
    isaLabelMats.set(
      part.label,
      new THREE.MeshStandardMaterial({ map: makeChipTexture(part.label, part.ref, 'ISA'), roughness: 0.45 })
    );
  }
  addSyncedChip(isaBridgeGroup, part, isaLabelMats.get(part.label));
}
carrierParts.add(tagPickable(isaBridgeGroup, 'isa_bridge'));

// Power Subsystem: J_ATX1 (24-pin), U34 (AMS1117-3.3), U42 (TPS22965), Q11, JP2, J_FP1
const atxGroup = new THREE.Group();
for (const part of BOARD.keyParts.power) {
  if (part.ref === 'J_ATX1') {
    addBox(atxGroup, part.w, part.h, part.d, part.x, part.h / 2, part.z, MAT.blackPlastic);
    addBox(atxGroup, 2.0, 8.0, 8.0, part.x + part.w / 2 + 1.0, 8.0, part.z, MAT.blackPlastic);
    for (let i = 0; i < 12; i++) {
      const pz = part.z - 23.1 + i * 4.2;
      addBox(atxGroup, 1.5, 1.4, 1.5, part.x - 2.1, part.h + 0.2, pz, MAT.gold, false);
      addBox(atxGroup, 1.5, 1.4, 1.5, part.x + 2.1, part.h + 0.2, pz, MAT.gold, false);
    }
  } else if (part.ref === 'J_FP1' || part.ref === 'JP2') {
    addBox(atxGroup, part.w, 6.5, part.d, part.x, 3.25, part.z, MAT.blackPlastic);
  } else {
    addSyncedChip(atxGroup, part, null, MAT.icPackage);
  }
}
carrierParts.add(tagPickable(atxGroup, 'atx24'));

// LM79L05 -5V Sound Blaster Regulator (U26) at synced KiCad coordinates
const regGroup = new THREE.Group();
const regMat = new THREE.MeshStandardMaterial({ map: makeChipTexture('LM79L05', '-5V SB16', 'U26'), roughness: 0.45 });
for (const part of BOARD.keyParts.lm79l05) {
  addSyncedChip(regGroup, part, regMat);
  addBox(regGroup, part.w, 0.5, 1.8, part.x, 0.4, part.z - part.d / 2 - 0.8, MAT.steel, false);
}
carrierParts.add(tagPickable(regGroup, 'lm79l05'));

// 4-Port USB 2.0 Hub IC (U31 USB2514B) + 24 MHz crystal (Y4) + TPS2051C + USBLC6
const hubGroup = new THREE.Group();
const hubTop = new THREE.MeshStandardMaterial({ map: makeChipTexture('USB2514B', '4x USB2', 'U31'), roughness: 0.42 });
for (const part of BOARD.keyParts.usbHub) {
  if (part.ref === 'U31') addSyncedChip(hubGroup, part, hubTop);
  else if (part.ref === 'Y4') addSyncedChip(hubGroup, part, null, MAT.steel);
  else addSyncedChip(hubGroup, part, null, MAT.icPackage);
}
carrierParts.add(tagPickable(hubGroup, 'usb_hub'));

// ES8388 Audio Codec (U28) + Y6 (12.288 MHz) + Y5 (11.2896 MHz DNP!)
const codecGroup = new THREE.Group();
const codecTop = new THREE.MeshStandardMaterial({ map: makeChipTexture('ES8388', 'I2S CODEC', 'U28'), roughness: 0.42 });
const y5DnpGroup = new THREE.Group();
for (const part of BOARD.keyParts.es8388) {
  if (part.ref === 'Y5' || part.dnp) {
    // Unpopulated DNP footprint: 4 ENIG gold pads + translucent amber outline box so user can inspect Y5 DNP
    for (const dx of [-0.9, 0.9]) {
      for (const dz of [-1.1, 1.1]) {
        addBox(y5DnpGroup, 0.75, 0.16, 0.8, part.x + dx, 0.08, part.z + dz, MAT.gold, false);
      }
    }
    const ghostMat = new THREE.MeshStandardMaterial({
      color: 0xf59e0b,
      emissive: 0xf59e0b,
      emissiveIntensity: 0.45,
      transparent: true,
      opacity: 0.35,
      roughness: 0.4,
    });
    addBox(y5DnpGroup, part.w + 0.4, 0.85, part.d + 0.4, part.x, 0.45, part.z, ghostMat, false);
  } else if (part.ref === 'U28') {
    addSyncedChip(codecGroup, part, codecTop);
  } else if (part.ref.startsWith('Y')) {
    addSyncedChip(codecGroup, part, null, MAT.steel);
  } else if (part.ref === 'JP1') {
    addBox(codecGroup, part.w, 6.0, part.d, part.x, 3.0, part.z, MAT.blackPlastic);
  } else {
    addSyncedChip(codecGroup, part, null, MAT.icPackage);
  }
}
carrierParts.add(tagPickable(codecGroup, 'es8388'));
carrierParts.add(tagPickable(y5DnpGroup, 'y5_dnp'));

// LAN8720A RMII Ethernet PHY (U27) + 50 MHz osc (Y3)
const ethPhyGroup = new THREE.Group();
const phyTop = new THREE.MeshStandardMaterial({ map: makeChipTexture('LAN8720A', 'RMII PHY', 'U27'), roughness: 0.42 });
for (const part of BOARD.keyParts.lan8720a) {
  if (part.ref === 'U27') addSyncedChip(ethPhyGroup, part, phyTop);
  else addSyncedChip(ethPhyGroup, part, null, MAT.steel);
}
carrierParts.add(tagPickable(ethPhyGroup, 'lan8720a'));

// USB-C UART Bridge (U30 CP2102N + U40/U41/D7)
const usbcBridgeGroup = new THREE.Group();
const cpTop = new THREE.MeshStandardMaterial({ map: makeChipTexture('CP2102N', 'USB-UART', 'U30'), roughness: 0.42 });
for (const part of BOARD.keyParts.usbcBridge) {
  addSyncedChip(usbcBridgeGroup, part, part.ref === 'U30' ? cpTop : null, MAT.icPackage);
}
carrierParts.add(tagPickable(usbcBridgeGroup, 'rear_usbc_diags'));

// Supervisor I2C Expander (U29 TCA9535) + J_PIUSB1
const supGlueGroup = new THREE.Group();
const tcaTop = new THREE.MeshStandardMaterial({ map: makeChipTexture('TCA9535', 'I2C GPIO', 'U29'), roughness: 0.45 });
for (const part of BOARD.keyParts.supervisorGlue) {
  if (part.ref === 'U29') addSyncedChip(supGlueGroup, part, tcaTop);
  else if (part.ref === 'J_PIUSB1') addBox(supGlueGroup, part.w, 6.5, part.d, part.x, 3.25, part.z, MAT.blackPlastic);
  else addSyncedChip(supGlueGroup, part, null, MAT.icPackage);
}
carrierParts.add(tagPickable(supGlueGroup, 'pi_zero'));

// HDMI ESD & Protection Switches (U35/U36 TMUX1574 + U37/U38/D1/D2/Q1/Q2)
const hdmiGlueGroup = new THREE.Group();
for (const part of BOARD.keyParts.hdmiGlue) {
  addSyncedChip(hdmiGlueGroup, part, null, MAT.icPackage);
}
carrierParts.add(tagPickable(hdmiGlueGroup, 'rear_hdmi'));

// Onboard Piezo PC Speaker (LS1) + Q5 Driver
const spkrGroup = new THREE.Group();
for (const part of BOARD.keyParts.pcSpeaker) {
  if (part.ref === 'LS1') {
    const cyl = new THREE.Mesh(new THREE.CylinderGeometry(part.w / 2, part.w / 2, part.h, 22), MAT.blackPlastic);
    cyl.position.set(part.x, part.h / 2, part.z);
    cyl.castShadow = true;
    spkrGroup.add(cyl);
    const hole = new THREE.Mesh(new THREE.CylinderGeometry(1.5, 1.5, 0.4, 12), MAT.steel);
    hole.position.set(part.x, part.h + 0.1, part.z);
    spkrGroup.add(hole);
  } else {
    addSyncedChip(spkrGroup, part, null, MAT.icPackage);
  }
}
carrierParts.add(tagPickable(spkrGroup, 'pc_speaker'));

// Pi Zero 2 W 2×20 GPIO Header (J_PI1) on carrier at synced coordinates
const piHdr = new THREE.Group();
addBox(piHdr, 50.8, 7.6, 5.1, BOARD.piZero.headerX, 3.8, BOARD.piZero.headerZ, MAT.blackPlastic);
for (let i = 0; i < 20; i++) {
  const px = BOARD.piZero.headerX - 24.13 + i * 2.54;
  addBox(piHdr, 0.65, 1.4, 0.65, px, 8.2, BOARD.piZero.headerZ - 1.27, MAT.gold, false);
  addBox(piHdr, 0.65, 1.4, 0.65, px, 8.2, BOARD.piZero.headerZ + 1.27, MAT.gold, false);
}
carrierParts.add(tagPickable(piHdr, 'pi_zero'));

// Real Synced SMD Passives (~260 C/R/FB/RN parts) via single fast InstancedMesh
if (BOARD.passives && BOARD.passives.length > 0) {
  const pGeom = new THREE.BoxGeometry(1, 1, 1);
  const pMat = new THREE.MeshStandardMaterial({ color: 0xffffff, metalness: 0.25, roughness: 0.5 });
  const inst = new THREE.InstancedMesh(pGeom, pMat, BOARD.passives.length);
  const dummy = new THREE.Object3D();
  const colR = new THREE.Color(0x1f2937); // dark resistor
  const colC = new THREE.Color(0x9a6b3e); // tan MLCC capacitor
  const colFb = new THREE.Color(0x334155); // ferrite bead
  BOARD.passives.forEach((p, idx) => {
    const [x, z, w, d, h, kind] = p;
    const hh = Math.max(h || 0.6, 0.45);
    dummy.position.set(x, hh / 2 + 0.02, z);
    dummy.scale.set(Math.max(w, 0.8), hh, Math.max(d, 0.8));
    dummy.updateMatrix();
    inst.setMatrixAt(idx, dummy.matrix);
    inst.setColorAt(idx, kind === 1 ? colC : kind === 2 ? colFb : colR);
  });
  inst.instanceMatrix.needsUpdate = true;
  if (inst.instanceColor) inst.instanceColor.needsUpdate = true;
  inst.receiveShadow = true;
  carrierParts.add(inst);
}

// ============================================================================
// 3. QMTech Artix-7 XC7A200T FBG484 Core Board SOM (84.1 × 67.1 mm)
// ============================================================================
const somGroup = new THREE.Group();
somGroup.position.set(BOARD.som.centerX, BOARD.som.standoffY, BOARD.som.centerZ);
scene.add(somGroup);

const somTex = makeSomTexture();
const somTopMat = new THREE.MeshStandardMaterial({ map: somTex, metalness: 0.16, roughness: 0.44 });
const somEdgeMat = new THREE.MeshStandardMaterial({ color: 0x0e2348, roughness: 0.7 });
const somPcb = new THREE.Mesh(
  new THREE.BoxGeometry(BOARD.som.width, BOARD.som.thickness, BOARD.som.depth),
  [somEdgeMat, somEdgeMat, somTopMat, somTopMat, somEdgeMat, somEdgeMat]
);
somPcb.castShadow = true;
somPcb.receiveShadow = true;
somGroup.add(tagPickable(somPcb, 'som'));

// Underside pin strips mating into J_U2/J_U4
for (const dx of [-BOARD.som.headerPitchX / 2, BOARD.som.headerPitchX / 2]) {
  addBox(somGroup, 4.6, 3.2, 80.5, dx, -2.4, 0, MAT.blackPlastic);
}

// Artix-7 XC7A200T-1FBG484C FPGA (23 × 23 mm)
const fpgaGroup = new THREE.Group();
addBox(fpgaGroup, 23.4, 0.7, 23.4, 0, 1.15, 6.0, new THREE.MeshStandardMaterial({ color: 0x1e4d3b, roughness: 0.5 }));
const fpgaTopMat = new THREE.MeshStandardMaterial({
  map: makeChipTexture('XILINX', 'XC7A200T', '1FBG484C', '#14171d', '#e2e8f0'),
  metalness: 0.25,
  roughness: 0.35,
});
const fpgaBody = new THREE.Mesh(
  new THREE.BoxGeometry(21.6, 1.8, 21.6),
  [MAT.icPackage, MAT.icPackage, fpgaTopMat, MAT.icPackage, MAT.icPackage, MAT.icPackage]
);
fpgaBody.position.set(0, 2.3, 6.0);
fpgaBody.castShadow = true;
fpgaGroup.add(fpgaBody);
somGroup.add(tagPickable(fpgaGroup, 'fpga_die'));

// MT41K128M16JT 256 MB DDR3 SDRAM (13.5 × 9.5 mm)
const ddrTopMat = new THREE.MeshStandardMaterial({
  map: makeChipTexture('MICRON', 'MT41K128M16', '256MB DDR3', '#161a21', '#cbd5e1'),
  roughness: 0.42,
});
const ddrMesh = new THREE.Mesh(
  new THREE.BoxGeometry(14.0, 1.3, 9.6),
  [MAT.icPackage, MAT.icPackage, ddrTopMat, MAT.icPackage, MAT.icPackage, MAT.icPackage]
);
ddrMesh.position.set(0, 1.45, -18.5);
ddrMesh.castShadow = true;
somGroup.add(tagPickable(ddrMesh, 'som_ddr3'));

// Onboard SOM chips: IS25LP128 SPI Flash, 50 MHz Osc (SG-310SCN), MP8712 + Inductors, TPS563201s
addBox(somGroup, 5.2, 1.3, 6.0, -16.0, 1.45, -19.0, MAT.icPackage);
addBox(somGroup, 3.6, 1.2, 2.8, -16.5, 1.4, 8.0, MAT.steel);
for (let i = 0; i < 4; i++) {
  addBox(somGroup, 5.4, 3.2, 5.4, -15.0 + i * 9.5, 2.4, 24.0, MAT.darkMetal);
}
addBox(somGroup, 4.2, 2.2, 4.2, 18.0, 1.9, 24.0, MAT.steel);
for (let i = 0; i < 2; i++) {
  const lMat = new THREE.MeshStandardMaterial({
    color: i === 0 ? 0x22d3ee : 0x10b981,
    emissive: i === 0 ? 0x22d3ee : 0x10b981,
    emissiveIntensity: 1.6,
  });
  const led = new THREE.Mesh(new THREE.BoxGeometry(2.0, 0.9, 1.3), lMat);
  led.position.set(-18.0 + i * 4.5, 1.25, -31.0);
  somGroup.add(led);
  somLeds.push(lMat);
}

// SOM J1 6-Pin JTAG Header along front edge facing J_JTAG_SOM1
const somJ1Local = new THREE.Vector3(jtagSpec.x - BOARD.som.centerX, 4.2, 34.0);
addBox(somGroup, 15.6, 5.4, 3.2, somJ1Local.x, 3.4, somJ1Local.z, MAT.blackPlastic);

// Dynamic 6-Pin JTAG Ribbon Cable (carrier J_JTAG_SOM1 ↔ SOM J1)
const jtagRibbonMat = new THREE.MeshStandardMaterial({
  color: 0x94a3b8,
  roughness: 0.72,
  metalness: 0.08,
  side: THREE.DoubleSide,
});
const jtagStripeMat = new THREE.MeshStandardMaterial({
  color: 0xdc2626,
  roughness: 0.65,
});
const jtagRibbonGroup = new THREE.Group();
scene.add(jtagRibbonGroup);

function rebuildJtagRibbon(somY) {
  while (jtagRibbonGroup.children.length > 0) {
    const child = jtagRibbonGroup.children.pop();
    if (child.geometry) child.geometry.dispose();
  }
  const p0 = jtagCarrierPos.clone();
  const p3 = new THREE.Vector3(
    BOARD.som.centerX + somJ1Local.x,
    somY + somJ1Local.y + 1.5,
    BOARD.som.centerZ + somJ1Local.z
  );
  const archH = Math.max(p0.y, p3.y) + 10.0 + Math.abs(p3.y - p0.y) * 0.25;
  const p1 = new THREE.Vector3(p0.x, archH, p0.z + 2);
  const p2 = new THREE.Vector3(p3.x, archH, p3.z - 2);
  const curve = new THREE.CatmullRomCurve3([p0, p1, p2, p3]);

  for (let w = 0; w < 6; w++) {
    const xOff = (w - 2.5) * 2.1;
    const pts = curve.getPoints(20).map((v) => new THREE.Vector3(v.x + xOff, v.y, v.z));
    const subCurve = new THREE.CatmullRomCurve3(pts);
    const geom = new THREE.TubeGeometry(subCurve, 20, 0.76, 6, false);
    const wire = new THREE.Mesh(geom, w === 0 ? jtagStripeMat : jtagRibbonMat);
    wire.castShadow = true;
    wire.userData.componentId = 'jtag_ribbon';
    jtagRibbonGroup.add(wire);
  }
}
rebuildJtagRibbon(BOARD.som.standoffY);

// ============================================================================
// 4. Plug-in Raspberry Pi Zero 2 W Supervisor (65 × 30 mm, inverted mount)
// ============================================================================
const piGroup = new THREE.Group();
piGroup.position.set(BOARD.piZero.centerX, BOARD.piZero.standoffY, BOARD.piZero.centerZ);
scene.add(piGroup);

const piPcbMat = new THREE.MeshStandardMaterial({ color: 0x166534, metalness: 0.14, roughness: 0.45 });
addBox(piGroup, BOARD.piZero.width, BOARD.piZero.thickness, BOARD.piZero.depth, 0, 0, 0, piPcbMat);
const rpMat = new THREE.MeshStandardMaterial({
  map: makeChipTexture('RP3A0-AU', 'RPi Zero 2W', '4x A53', '#b8c4d4', '#1e293b'),
  metalness: 0.72,
  roughness: 0.28,
});
const rpSip = new THREE.Mesh(
  new THREE.BoxGeometry(14.0, 1.4, 14.0),
  [MAT.steel, MAT.steel, rpMat, MAT.steel, MAT.steel, MAT.steel]
);
rpSip.position.set(-4.0, 1.4, -2.0);
piGroup.add(rpSip);
addBox(piGroup, 11.5, 1.8, 10.5, 14.5, 1.6, -2.0, MAT.steel);
addBox(piGroup, 11.0, 3.2, 6.8, -18.0, 2.2, -12.0, MAT.steel);
addBox(piGroup, 7.8, 2.6, 5.2, 2.0, 1.9, -12.3, MAT.steel);
addBox(piGroup, 7.8, 2.6, 5.2, 14.0, 1.9, -12.3, MAT.steel);
// 40-pin underside socket strip aligned directly over J_PI1
addBox(piGroup, 51.0, 3.0, 5.2, 0, -2.0, BOARD.piZero.headerZ - BOARD.piZero.centerZ, MAT.blackPlastic);
const piLedMat = new THREE.MeshStandardMaterial({ color: 0x22c55e, emissive: 0x22c55e, emissiveIntensity: 1.8 });
addBox(piGroup, 2.0, 0.8, 1.2, -26.0, 1.1, 6.0, piLedMat, false);
tagPickable(piGroup, 'pi_zero');

// ============================================================================
// 5. Three Expansion Slots at Real Synced FlexATX Coordinates + Removable Cards
// ============================================================================
const slotByRef = Object.fromEntries((BOARD.keyParts.slots || []).map((s) => [s.ref, s]));
const pciSpec = slotByRef.J_PCI1 || { x: BOARD.slotX.pci, z: BOARD.slotZ.pci, w: 8.9, d: 84.8, h: 15.0 };
const isaSpec = slotByRef.J_ISA1 || { x: BOARD.slotX.isa, z: BOARD.slotZ.isa, w: 8.6, d: 138.6, h: 15.0 };
const diagsSpec = slotByRef.J_DIAGS1 || { x: BOARD.slotX.diags, z: BOARD.slotZ.diags, w: 8.8, d: 39.0, h: 11.2 };

// Slot 1: 32-bit 5V PCI Connector (J_PCI1)
const pciSlotGroup = new THREE.Group();
addBox(pciSlotGroup, pciSpec.w, 11.2, pciSpec.d, pciSpec.x, 5.6, pciSpec.z, MAT.creamPlastic);
addBox(pciSlotGroup, 2.4, 11.4, pciSpec.d - 4.8, pciSpec.x, 5.7, pciSpec.z, MAT.blackPlastic, false);
addBox(pciSlotGroup, 2.6, 11.5, 2.4, pciSpec.x, 5.7, pciSpec.z + 25.0, MAT.creamPlastic, false);
carrierParts.add(tagPickable(pciSlotGroup, 'pci_slot'));

// Slot 2: 16-bit 98-Pin ISA Connector (J_ISA1)
const isaSlotGroup = new THREE.Group();
const isa8Z = isaSpec.z - 25.0;
const isa16Z = isaSpec.z + 44.0;
addBox(isaSlotGroup, isaSpec.w, 15.0, 86.0, isaSpec.x, 7.5, isa8Z, MAT.blackPlastic);
addBox(isaSlotGroup, isaSpec.w, 15.0, 49.0, isaSpec.x, 7.5, isa16Z, MAT.blackPlastic);
addBox(isaSlotGroup, 2.6, 15.2, 82.0, isaSpec.x, 7.6, isa8Z, MAT.gold, false);
addBox(isaSlotGroup, 2.6, 15.2, 45.0, isaSpec.x, 7.6, isa16Z, MAT.gold, false);
carrierParts.add(tagPickable(isaSlotGroup, 'isa_slot'));

// Slot 3: Keyed PCIe-x4 Diags Slot (J_DIAGS1)
const diagsSlotGroup = new THREE.Group();
addBox(diagsSlotGroup, diagsSpec.w, diagsSpec.h, diagsSpec.d, diagsSpec.x, diagsSpec.h / 2, diagsSpec.z, MAT.cobaltPlastic);
addBox(diagsSlotGroup, 2.4, diagsSpec.h + 0.2, diagsSpec.d - 4.0, diagsSpec.x, diagsSpec.h / 2 + 0.1, diagsSpec.z, MAT.blackPlastic, false);
addBox(diagsSlotGroup, 2.6, diagsSpec.h + 0.3, 2.0, diagsSpec.x, diagsSpec.h / 2 + 0.1, diagsSpec.z - 8.0, MAT.cobaltPlastic, false);
carrierParts.add(tagPickable(diagsSlotGroup, 'diags_slot'));

// --- Removable Card 1: 3dfx Voodoo / Retro PCI Graphics Card (components face -X per verify.py) ---
const pciCardGroup = new THREE.Group();
pciCardGroup.position.set(pciSpec.x, 11.0, 0);
scene.add(pciCardGroup);
{
  const pcbMat = new THREE.MeshStandardMaterial({ color: 0x0f4c45, metalness: 0.16, roughness: 0.44 });
  addBox(pciCardGroup, 1.6, 94.0, 154.0, 0, 47.0, -17.0, pcbMat);
  // Gold PCI edge finger tab aligned to J_PCI1
  addBox(pciCardGroup, 1.7, 7.0, 78.0, 0, -2.5, pciSpec.z, MAT.gold);
  // Metal ATX rear bracket at Z = -95.25
  addBox(pciCardGroup, 18.0, 114.0, 1.4, -3.5, 50.0, BOARD.rearZ, MAT.steel);
  addBox(pciCardGroup, 18.0, 1.5, 11.0, -3.5, 107.0, BOARD.rearZ + 5.0, MAT.steel);
  addBox(pciCardGroup, 11.0, 30.0, 10.0, -3.5, 46.0, BOARD.rearZ - 3.5, new THREE.MeshStandardMaterial({ color: 0x1d4ed8, roughness: 0.45 }));
  // 3dfx SST-1 GPU + TMU chips (mounted on -X component side)
  const voodooMat = new THREE.MeshStandardMaterial({
    map: makeChipTexture('3dfx', 'Voodoo SST-1', 'FBI + TMU'),
    roughness: 0.4,
  });
  const gpu1 = new THREE.Mesh(
    new THREE.BoxGeometry(2.4, 24.0, 24.0),
    [MAT.icPackage, voodooMat, MAT.icPackage, MAT.icPackage, MAT.icPackage, MAT.icPackage]
  );
  gpu1.position.set(-1.8, 52.0, -34.0);
  pciCardGroup.add(gpu1);
  const gpu2 = gpu1.clone();
  gpu2.position.set(-1.8, 52.0, 4.0);
  pciCardGroup.add(gpu2);
  for (let i = 0; i < 4; i++) {
    addBox(pciCardGroup, 1.8, 12.0, 16.0, -1.5, 22.0, -56.0 + i * 24.0, MAT.icPackage);
  }
}
tagPickable(pciCardGroup, 'pci_card');

// --- Removable Card 2: Sound Blaster 16 ISA Card (components face +X per verify.py) ---
const isaCardGroup = new THREE.Group();
isaCardGroup.position.set(isaSpec.x, 14.5, 0);
scene.add(isaCardGroup);
{
  const sbPcbMat = new THREE.MeshStandardMaterial({ color: 0x12472d, metalness: 0.16, roughness: 0.46 });
  addBox(isaCardGroup, 1.6, 102.0, 166.0, 0, 51.0, -11.0, sbPcbMat);
  // Authentic 62-pin + 36-pin Gold ISA Edge Fingers aligned to J_ISA1
  addBox(isaCardGroup, 1.7, 9.0, 81.0, 0, -3.5, isa8Z, MAT.gold);
  addBox(isaCardGroup, 1.7, 9.0, 44.0, 0, -3.5, isa16Z, MAT.gold);
  // Metal Rear Bracket (Gameport DA-15 + 3x Audio Jacks)
  addBox(isaCardGroup, 18.0, 114.0, 1.4, 3.5, 47.0, BOARD.rearZ, MAT.steel);
  addBox(isaCardGroup, 18.0, 1.5, 11.0, 3.5, 104.0, BOARD.rearZ + 5.0, MAT.steel);
  addBox(isaCardGroup, 10.5, 34.0, 10.0, 3.5, 68.0, BOARD.rearZ - 3.5, MAT.gold);
  for (let j = 0; j < 3; j++) {
    const jack = new THREE.Mesh(new THREE.CylinderGeometry(3.2, 3.2, 8.0, 14), MAT.darkMetal);
    jack.rotation.x = Math.PI / 2;
    jack.position.set(3.5, 22.0 + j * 11.5, BOARD.rearZ - 3.0);
    isaCardGroup.add(jack);
  }
  const dspMat = new THREE.MeshStandardMaterial({ map: makeChipTexture('CREATIVE', 'CT1741 DSP', 'SB16'), roughness: 0.4 });
  const dsp = new THREE.Mesh(
    new THREE.BoxGeometry(2.6, 22.0, 22.0),
    [dspMat, MAT.icPackage, MAT.icPackage, MAT.icPackage, MAT.icPackage, MAT.icPackage]
  );
  dsp.position.set(1.9, 58.0, -28.0);
  isaCardGroup.add(dsp);

  const oplMat = new THREE.MeshStandardMaterial({ map: makeChipTexture('YAMAHA', 'YMF262-M', 'OPL3 FM'), roughness: 0.4 });
  const opl = new THREE.Mesh(
    new THREE.BoxGeometry(2.2, 13.0, 18.0),
    [oplMat, MAT.icPackage, MAT.icPackage, MAT.icPackage, MAT.icPackage, MAT.icPackage]
  );
  opl.position.set(1.8, 30.0, -52.0);
  isaCardGroup.add(opl);

  const mixMat = new THREE.MeshStandardMaterial({ map: makeChipTexture('CT1745A', 'MIXER', 'ANALOG'), roughness: 0.4 });
  const mix = new THREE.Mesh(
    new THREE.BoxGeometry(2.2, 14.0, 14.0),
    [mixMat, MAT.icPackage, MAT.icPackage, MAT.icPackage, MAT.icPackage, MAT.icPackage]
  );
  mix.position.set(1.8, 62.0, 6.0);
  isaCardGroup.add(mix);

  const capBodyMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, metalness: 0.45, roughness: 0.3 });
  for (let c = 0; c < 6; c++) {
    const cap = new THREE.Mesh(new THREE.CylinderGeometry(3.1, 3.1, 7.5, 14), capBodyMat);
    cap.rotation.z = Math.PI / 2;
    cap.position.set(4.6, 20.0 + (c % 2) * 14.0, -76.0 + Math.floor(c / 2) * 10.0);
    isaCardGroup.add(cap);
  }
  addBox(isaCardGroup, 6.5, 8.6, 52.0, 3.8, 72.0, 42.0, MAT.blackPlastic);
}
tagPickable(isaCardGroup, 'isa_card');

// --- Removable Card 3: Add-In Hardware Diagnostics Card (Synced from diags-card/out/layout-3d.json) ---
// Component side faces -X (outer left side, clearly visible in Slots view & 3.22 mm clear of ISA card!)
const diagsCardGroup = new THREE.Group();
diagsCardGroup.position.set(diagsSpec.x, 11.0, 0);
scene.add(diagsCardGroup);
{
  const dw = DIAGS_LAYOUT.width;   // 100.0 mm along +Z from bracketZ
  const dh = DIAGS_LAYOUT.height;  // 95.0 mm tall (y=0 top -> Y=dh, y=95 bottom -> Y=0)
  const z0 = DIAGS_LAYOUT.bracketZ;
  const diagsPcbMat = new THREE.MeshStandardMaterial({ color: 0x11151d, metalness: 0.22, roughness: 0.45 });

  // Main card body (100 × 86.6 mm above edge shoulder) + gold PCIe-x4 edge finger tab
  addBox(diagsCardGroup, DIAGS_LAYOUT.thickness, dh - 8.4, dw, 0, 8.4 + (dh - 8.4) / 2, z0 + dw / 2, diagsPcbMat);
  addBox(diagsCardGroup, 1.7, 9.4, 35.3, 0, 1.8, diagsSpec.z, MAT.gold);

  // Brushed Aluminum Rear Bracket at Z = BOARD.rearZ
  addBox(diagsCardGroup, 18.0, 114.0, 1.5, -3.5, 50.0, BOARD.rearZ, MAT.steel);
  addBox(diagsCardGroup, 18.0, 1.5, 11.0, -3.5, 107.0, BOARD.rearZ + 5.0, MAT.steel);

  // Map real diags-card layout-3d.json coordinates (dx: 0..100 -> Z=z0+dx, dy: 0..95 -> Y=dh-dy)
  const railColorMap = {
    '+3V3': { name: '+3.3V', col: 0x38bdf8 },
    '+5V': { name: '+5V', col: 0x10b981 },
    '+5VSB': { name: '+5VSB', col: 0xf59e0b },
    '+12V': { name: '+12V', col: 0x22c55e },
    '-12V': { name: '-12V', col: 0xa855f7 },
    '-5V': { name: '-5V', col: 0x06b6d4 },
  };
  const inaMat = new THREE.MeshStandardMaterial({ map: makeChipTexture('INA3221', '3-CH I2C', 'SENSE'), roughness: 0.4 });
  const htMat = new THREE.MeshStandardMaterial({ map: makeChipTexture('HT16K33', '7-SEG DRV', 'U3'), roughness: 0.4 });

  renderSevenSeg(state.postCode, true);
  const segDisplayMat = new THREE.MeshStandardMaterial({
    map: segTexture,
    emissive: 0xffffff,
    emissiveMap: segTexture,
    emissiveIntensity: 1.4,
    roughness: 0.2,
  });

  for (const dp of DIAGS_LAYOUT.majorParts) {
    const cz = z0 + dp.x;
    const cy = dh - dp.y;
    if (dp.ref === 'DS1') {
      // Live 4-Digit 7-Segment POST Display mounted on -X face
      const segBox = new THREE.Mesh(
        new THREE.BoxGeometry(dp.z || 7.2, dp.h || 14.0, dp.w || 30.2),
        [MAT.blackPlastic, segDisplayMat, MAT.blackPlastic, MAT.blackPlastic, MAT.blackPlastic, MAT.blackPlastic]
      );
      segBox.position.set(-(dp.z || 7.2) / 2 - 0.8, cy, cz);
      diagsCardGroup.add(segBox);
    } else if (dp.ref.startsWith('LED')) {
      const rInfo = railColorMap[dp.label] || { name: dp.label, col: 0x38bdf8 };
      const lMat = new THREE.MeshStandardMaterial({
        color: rInfo.col,
        emissive: rInfo.col,
        emissiveIntensity: 2.0,
        roughness: 0.25,
      });
      const led = new THREE.Mesh(new THREE.CylinderGeometry(1.9, 1.9, 3.2, 12), lMat);
      led.rotation.z = Math.PI / 2;
      led.position.set(-2.2, cy, cz);
      diagsCardGroup.add(led);
      diagsRailLeds.push({ name: rInfo.name, mat: lMat, col: rInfo.col });
    } else if (dp.ref === 'U1' || dp.ref === 'U2') {
      const ina = new THREE.Mesh(
        new THREE.BoxGeometry(1.8, Math.max(dp.h, 5.5), Math.max(dp.w, 5.5)),
        [MAT.icPackage, inaMat, MAT.icPackage, MAT.icPackage, MAT.icPackage, MAT.icPackage]
      );
      ina.position.set(-1.6, cy, cz);
      diagsCardGroup.add(ina);
    } else if (dp.ref === 'U3') {
      const ht = new THREE.Mesh(
        new THREE.BoxGeometry(dp.z || 2.6, dp.h, dp.w),
        [MAT.icPackage, htMat, MAT.icPackage, MAT.icPackage, MAT.icPackage, MAT.icPackage]
      );
      ht.position.set(-(dp.z || 2.6) / 2 - 0.8, cy, cz);
      diagsCardGroup.add(ht);
    } else if (dp.ref.startsWith('RS')) {
      addBox(diagsCardGroup, 1.2, Math.max(dp.h, 2.2), Math.max(dp.w, 2.2), -1.3, cy, cz, MAT.darkMetal);
    } else if (dp.ref === 'J_LA1' || dp.ref === 'J_LA2' || dp.ref === 'J_OLED1' || dp.ref === 'J_PSON1') {
      const hdrH = dp.z || 8.5;
      addBox(diagsCardGroup, hdrH, dp.h, dp.w, -hdrH / 2 - 0.8, cy, cz, MAT.blackPlastic);
    } else if (dp.ref.startsWith('SW')) {
      const btnCol = dp.label === 'RESET' ? 0xef4444 : dp.label === 'NMI' ? 0xf59e0b : 0x38bdf8;
      const btn = new THREE.Mesh(
        new THREE.CylinderGeometry(2.4, 2.4, 5.0, 14),
        new THREE.MeshStandardMaterial({ color: btnCol, roughness: 0.35 })
      );
      btn.rotation.x = Math.PI / 2;
      btn.position.set(-3.5, cy, BOARD.rearZ - 2.4);
      diagsCardGroup.add(btn);
    }
  }
}
tagPickable(diagsCardGroup, 'diags_card');

// ============================================================================
// 6. Full Rear I/O Panel (Synced Coordinates along Z = -95.25)
// ============================================================================
const rearIOGroup = new THREE.Group();
scene.add(rearIOGroup);
const rio = BOARD.rearIoCoords;

// Subtle brushed-steel ATX Rear I/O Bezel Frame
const bezelFrameMat = new THREE.MeshStandardMaterial({
  color: 0x64748b,
  metalness: 0.78,
  roughness: 0.35,
  transparent: true,
  opacity: 0.32,
});
const rioCenterX = (BOARD.rearIO.startX + BOARD.rearIO.endX) / 2;
addBox(rearIOGroup, BOARD.rearIO.width, 1.6, 1.6, rioCenterX, BOARD.rearIO.height, BOARD.rearZ, bezelFrameMat, false);
addBox(rearIOGroup, 1.6, BOARD.rearIO.height, 1.6, BOARD.rearIO.startX, BOARD.rearIO.height / 2, BOARD.rearZ, bezelFrameMat, false);
addBox(rearIOGroup, 1.6, BOARD.rearIO.height, 1.6, BOARD.rearIO.endX, BOARD.rearIO.height / 2, BOARD.rearZ, bezelFrameMat, false);

// 6.1 HDMI Type-A (J_HDMI1)
{
  const p = rio.J_HDMI1;
  const g = new THREE.Group();
  addBox(g, p.w, p.h, p.d, p.x, p.h / 2 + 0.2, p.z, MAT.steel);
  addBox(g, p.w - 1.8, 4.0, 2.0, p.x, p.h / 2 + 0.2, BOARD.rearZ - 0.1, MAT.blackPlastic, false);
  addBox(g, p.w - 4.4, 1.1, 2.4, p.x, p.h / 2 + 0.2, BOARD.rearZ - 0.2, MAT.gold, false);
  rearIOGroup.add(tagPickable(g, 'rear_hdmi'));
}

// 6.2 Dual Stacked USB-A #1 (J_USB1) & #2 (J_USB2)
function buildStackedUsb(part, compId) {
  const g = new THREE.Group();
  addBox(g, part.w, part.h, part.d, part.x, part.h / 2 + 0.1, part.z, MAT.steel);
  for (const yOff of [4.2, 11.8]) {
    addBox(g, part.w - 2.2, 5.0, 2.0, part.x, yOff, BOARD.rearZ - 0.2, MAT.blackPlastic, false);
    addBox(g, part.w - 3.6, 1.4, 2.5, part.x, yOff + 1.0, BOARD.rearZ - 0.3, new THREE.MeshStandardMaterial({ color: 0x0284c7, roughness: 0.4 }), false);
  }
  rearIOGroup.add(tagPickable(g, compId));
}
buildStackedUsb(rio.J_USB1, 'rear_usb12');
buildStackedUsb(rio.J_USB2, 'rear_usb34');

// 6.3 Dual 3.5 mm Audio Jacks (J_LINEIN1 Pink + J_LINEOUT1 Lime)
{
  const g = new THREE.Group();
  for (const [part, col] of [[rio.J_LINEIN1, 0xec4899], [rio.J_LINEOUT1, 0x84cc16]]) {
    addBox(g, part.w, Math.max(part.h, 6.2), part.d, part.x, 3.6, part.z, MAT.blackPlastic);
    const barrel = new THREE.Mesh(
      new THREE.CylinderGeometry(2.8, 2.8, 3.0, 16),
      new THREE.MeshStandardMaterial({ color: col, roughness: 0.35 })
    );
    barrel.rotation.x = Math.PI / 2;
    barrel.position.set(part.x, 3.6, BOARD.rearZ - 1.1);
    g.add(barrel);
    const hole = new THREE.Mesh(new THREE.CylinderGeometry(1.5, 1.5, 3.2, 12), MAT.blackPlastic);
    hole.rotation.x = Math.PI / 2;
    hole.position.set(part.x, 3.6, BOARD.rearZ - 1.2);
    g.add(hole);
  }
  rearIOGroup.add(tagPickable(g, 'rear_audio'));
}

// 6.4 RJ45 Ethernet MagJack (J_ETH1) with Live Link & Activity LEDs
{
  const p = rio.J_ETH1;
  const g = new THREE.Group();
  addBox(g, p.w, p.h, p.d, p.x, p.h / 2 + 0.1, p.z, MAT.steel);
  addBox(g, 12.0, 8.6, 2.0, p.x, 6.2, BOARD.rearZ - 0.1, MAT.blackPlastic, false);
  const linkMat = new THREE.MeshStandardMaterial({ color: 0x22c55e, emissive: 0x22c55e, emissiveIntensity: 2.0 });
  const actMat = new THREE.MeshStandardMaterial({ color: 0xf59e0b, emissive: 0xf59e0b, emissiveIntensity: 1.5 });
  addBox(g, 2.4, 1.8, 1.2, p.x - 5.4, p.h - 1.8, BOARD.rearZ - 0.4, linkMat, false);
  addBox(g, 2.4, 1.8, 1.2, p.x + 5.4, p.h - 1.8, BOARD.rearZ - 0.4, actMat, false);
  rj45Leds.link = linkMat;
  rj45Leds.act = actMat;
  rearIOGroup.add(tagPickable(g, 'rear_rj45'));
}

// 6.5 Dual Rear microSD Slots (J_SD1 Personality SD + J_SD2 Disk SD) with Animated Card
const persSdCardGroup = new THREE.Group();
let persSdCardMat = new THREE.MeshStandardMaterial({ color: 0xf59e0b, roughness: 0.4 });
{
  const sd1 = rio.J_SD1;
  const sd2 = rio.J_SD2;
  const cage1 = new THREE.Group();
  addBox(cage1, sd1.w, Math.max(sd1.h, 2.2), sd1.d, sd1.x, 1.3, sd1.z, MAT.steel);
  rearIOGroup.add(tagPickable(cage1, 'rear_sd_pers'));

  persSdCardGroup.position.set(sd1.x, 1.4, BOARD.rearZ + 3.0);
  const cardMesh = new THREE.Mesh(new THREE.BoxGeometry(11.0, 1.0, 15.0), persSdCardMat);
  cardMesh.userData.componentId = 'rear_sd_pers';
  persSdCardGroup.add(cardMesh);
  const lip = new THREE.Mesh(new THREE.BoxGeometry(11.0, 1.4, 2.0), persSdCardMat);
  lip.position.set(0, 0.1, -7.2);
  lip.userData.componentId = 'rear_sd_pers';
  persSdCardGroup.add(lip);
  rearIOGroup.add(tagPickable(persSdCardGroup, 'rear_sd_pers'));

  const cage2 = new THREE.Group();
  addBox(cage2, sd2.w, Math.max(sd2.h, 2.2), sd2.d, sd2.x, 1.3, sd2.z, MAT.steel);
  addBox(cage2, 11.0, 1.0, 15.0, sd2.x, 1.4, BOARD.rearZ + 3.0, new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.45 }));
  rearIOGroup.add(tagPickable(cage2, 'rear_sd_disk'));
}

// 6.6 Rear USB-C Diags Port (J_USBC1)
{
  const p = rio.J_USBC1;
  const g = new THREE.Group();
  addBox(g, p.w, Math.max(p.h, 3.6), p.d, p.x, 2.0, p.z, MAT.steel);
  addBox(g, p.w - 1.2, 2.2, 1.6, p.x, 2.0, BOARD.rearZ - 0.1, MAT.blackPlastic, false);
  const ringMat = new THREE.MeshStandardMaterial({ color: 0x84cc16, emissive: 0x84cc16, emissiveIntensity: 1.6 });
  addBox(g, p.w + 1.4, 0.9, 1.0, p.x, 4.4, BOARD.rearZ - 0.1, ringMat, false);
  rearIOGroup.add(tagPickable(g, 'rear_usbc_diags'));
}

// 6.7 8× Rear Diagnostic LEDs (LED1–LED8) + Rear MENU Switch (SW1)
{
  const g = new THREE.Group();
  const ledColors = {
    '5VSB': 0xf59e0b,
    'PWR_OK': 0x10b981,
    'DONE': 0x38bdf8,
    'ACT': 0xfbbf24,
    'ST1': 0x22c55e,
    'ST2': 0xa3e635,
    'ST3': 0x818cf8,
    'FAULT': 0xef4444,
  };
  for (let i = 1; i <= 8; i++) {
    const p = rio[`LED${i}`];
    if (!p) continue;
    const col = ledColors[p.label] || 0x38bdf8;
    const lMat = new THREE.MeshStandardMaterial({
      color: col,
      emissive: col,
      emissiveIntensity: p.label === 'FAULT' ? 0.08 : 2.0,
      roughness: 0.25,
    });
    const lens = new THREE.Mesh(new THREE.BoxGeometry(1.6, 1.4, 1.2), lMat);
    lens.position.set(p.x, 1.2, BOARD.rearZ + 0.6);
    g.add(lens);
    rearLedMeshes.push({ id: p.label, mat: lMat, col });
  }
  if (rio.SW1) {
    const sw = rio.SW1;
    addBox(g, sw.w, sw.h, sw.d, sw.x, sw.h / 2, sw.z, MAT.darkMetal);
    const plunger = new THREE.Mesh(new THREE.CylinderGeometry(1.8, 1.8, 3.2, 12), new THREE.MeshStandardMaterial({ color: 0x38bdf8, roughness: 0.35 }));
    plunger.rotation.x = Math.PI / 2;
    plunger.position.set(sw.x, sw.h / 2, BOARD.rearZ - 1.2);
    g.add(plunger);
  }
  rearIOGroup.add(tagPickable(g, 'rear_leds'));
}

// ============================================================================
// 7. Glowing 3D Signal Bus Overlays (5 Toggleable Animated Buses, Synced Coords)
// ============================================================================
function buildSignalBus(busDef, paths) {
  const grp = new THREE.Group();
  grp.visible = false;

  const tubeMat = new THREE.MeshStandardMaterial({
    color: busDef.color,
    emissive: busDef.color,
    emissiveIntensity: 1.5,
    roughness: 0.2,
    transparent: true,
    opacity: 0.88,
  });
  const pulseMat = new THREE.MeshBasicMaterial({ color: 0xffffff });
  const pulseGeom = new THREE.SphereGeometry(1.75, 10, 10);

  for (const pts of paths) {
    const vecs = pts.map((p) => new THREE.Vector3(p[0], p[1], p[2]));
    const curve = new THREE.CatmullRomCurve3(vecs, false, 'catmullrom', 0.18);
    const tube = new THREE.Mesh(new THREE.TubeGeometry(curve, 36, 0.85, 8, false), tubeMat);
    grp.add(tube);

    for (let k = 0; k < 2; k++) {
      const bead = new THREE.Mesh(pulseGeom, pulseMat);
      grp.add(bead);
      busPulses.push({
        busId: busDef.id,
        mesh: bead,
        curve,
        offset: k * 0.5 + Math.random() * 0.3,
        speed: 0.28 + Math.random() * 0.16,
      });
    }
  }
  scene.add(grp);
  busGroups[busDef.id] = grp;
}

const atxRef = BOARD.keyParts.power.find((p) => p.ref === 'J_ATX1') || { x: 103.6, z: -10.3 };
const hubRef = BOARD.keyParts.usbHub.find((p) => p.ref === 'U31') || { x: 32.7, z: -57.2 };
const lmRef = BOARD.keyParts.lm79l05[0] || { x: -88.0, z: -63.0 };

buildSignalBus(SIGNAL_BUSES[0], [
  // Shared AD[15:0] PCI+ISA
  [[u2X, 9.5, -20], [-40.0, 4.0, -20], [pciSpec.x, 12.0, -20]],
  [[u2X, 9.5, 12], [-40.0, 4.0, 12], [pciSpec.x, 12.0, 12]],
  [[pciSpec.x, 11.0, -2], [-64.8, 4.5, -2], [isaSpec.x, 15.0, -2]],
  [[u2X, 9.5, 24], [-64.8, 5.0, 24], [isaSpec.x, 15.0, 24]],
]);

buildSignalBus(SIGNAL_BUSES[1], [
  // HDMI TMDS_33 (4 diff pairs from U4 Bank 34 to J_HDMI1)
  [[u4X, 9.5, -34], [18, 7.0, -56], [rio.J_HDMI1.x, 5.5, -76], [rio.J_HDMI1.x, 4.0, -90]],
  [[u4X, 9.5, -28], [22, 7.0, -52], [rio.J_HDMI1.x + 3, 5.5, -72], [rio.J_HDMI1.x + 3, 4.0, -90]],
]);

buildSignalBus(SIGNAL_BUSES[2], [
  // Supervisor QSPI + JTAG J1 + 4x USB + USB-C Diags
  [[BOARD.piZero.centerX - 10, 11.0, BOARD.piZero.centerZ], [48, 9.5, 26], [u4X, 9.5, 16]],
  [[BOARD.piZero.centerX - 18, 11.0, BOARD.piZero.centerZ + 6], [20, 8.5, 48], [jtagCarrierPos.x, 8.0, jtagCarrierPos.z]],
  [[BOARD.piZero.centerX - 20, 11.0, BOARD.piZero.centerZ - 10], [hubRef.x, 4.5, hubRef.z], [rio.J_USB1.x, 7.5, -88]],
  [[hubRef.x, 4.5, hubRef.z], [rio.J_USB2.x, 7.5, -88]],
  [[BOARD.piZero.centerX + 12, 11.0, BOARD.piZero.centerZ - 12], [rio.J_USBC1.x, 5.5, -40], [rio.J_USBC1.x, 3.5, -90]],
]);

buildSignalBus(SIGNAL_BUSES[3], [
  // Power Rails (+3.3/+5/±12/-5V)
  [[atxRef.x, 13.0, atxRef.z - 8], [60, 8.0, -20], [u4X, 10.5, -34]],
  [[atxRef.x, 13.0, atxRef.z + 6], [BOARD.piZero.centerX + 12, 10.5, BOARD.piZero.centerZ]],
  [[atxRef.x, 13.0, atxRef.z - 18], [0, 5.5, -52], [pciSpec.x, 11.5, -40]],
  [[lmRef.x, 4.5, lmRef.z], [isaSpec.x, 14.5, -52], [diagsSpec.x, 11.5, -44]],
]);

buildSignalBus(SIGNAL_BUSES[4], [
  // Diags Snoop Bus (0 extra pins)
  [[pciSpec.x, 11.5, -32], [diagsSpec.x, 11.5, -32], [diagsSpec.x, 34.0, -32]],
  [[isaSpec.x, 14.5, -38], [diagsSpec.x, 12.0, -38]],
  [[jtagCarrierPos.x, 6.0, jtagCarrierPos.z], [-44, 5.0, 56], [diagsSpec.x, 11.5, -18]],
]);

// ============================================================================
// 8. UI Wiring, Personality Switcher & USB-C Diags Framebuffer Engine
// ============================================================================
const elExplode = document.getElementById('slider-explode');
const elValExplode = document.getElementById('val-explode');
const elXray = document.getElementById('slider-xray');
const elValXray = document.getElementById('val-xray');
const elLayerLegend = document.getElementById('layer-legend');
const elPersSelect = document.getElementById('select-personality');
const elBusList = document.getElementById('bus-list');
const elInspectorBody = document.getElementById('inspector-body');
const elDockRight = document.getElementById('dock-right');
const elTooltip = document.getElementById('hover-tooltip');
const elDiagsModal = document.getElementById('diags-modal');
const elJtagLog = document.getElementById('jtag-log');
const elRailsGrid = document.getElementById('rails-grid');
const fbCanvas = document.getElementById('fb-canvas');
const fbCtx = fbCanvas.getContext('2d');
const elRtlVideo = document.getElementById('rtl-demo-video');
const elRtlCaption = document.getElementById('rtl-demo-caption');
const elBtnFbSynth = document.getElementById('btn-fb-synth');
const elBtnFbRtl = document.getElementById('btn-fb-rtl');
const elBtnPlayRtlDemo = document.getElementById('btn-play-rtl-demo');

// Render synced KiCad BOM & Copper summary in left dock and topbar
(function renderSyncedBomSummary() {
  const cb = BOM_STATS.carrier;
  const db = BOM_STATS.diags;
  const brandSpec = document.getElementById('brand-spec');
  if (brandSpec) {
    brandSpec.textContent = `FlexATX ${BOARD.width}×${BOARD.depth} mm · 4L · ${cb.bomParts}+${db.bomParts} parts (~$${cb.est2AssembledUsd}+$${db.est2AssembledUsd}) · XC7A200T + Pi Zero 2 W`;
  }
  const shaEl = document.getElementById('bom-sha');
  if (shaEl && cb.copper.placementSha) {
    shaEl.textContent = `sha:${cb.copper.placementSha.slice(0, 8)}`;
  }
  const body = document.getElementById('bom-sync-body');
  if (body) {
    const dnpText = cb.dnpParts.length
      ? cb.dnpParts.map((d) => `${d.ref} ${d.value} DNP`).join(', ')
      : 'All SMT parts assigned LCSC#';
    const drcStr = cb.copper.drcViolations === 0 && cb.copper.unconnectedItems === 0
      ? '0 DRC / 0 unconn'
      : `${cb.copper.drcViolations ?? '?'} DRC / ${cb.copper.unconnectedItems ?? '?'} unconn`;
    body.innerHTML = `
      <div class="bom-sync-row"><span>Carrier (${cb.bomParts} parts)</span><strong class="bom-price">~$${cb.est2AssembledUsd} est.</strong></div>
      <div class="bom-sync-row"><span>Diags Card (${db.bomParts} parts)</span><strong class="bom-price">~$${db.est2AssembledUsd} est.</strong></div>
      <div class="bom-sync-row"><span>Carrier Copper</span><strong>${cb.copper.trackSegments.toLocaleString()} segs · ${cb.copper.routedNets} nets</strong></div>
      <div class="bom-sync-row"><span>Route Check</span><strong>${drcStr}</strong></div>
      <div class="bom-dnp-pill">BOM Note: ${dnpText}</div>
    `;
  }
})();

function setFbVideoMode(enabled, { autoPlay = true, logEvent = false } = {}) {
  const canPlay = Boolean(enabled && state.atxPowerOn);
  state.fbVideoMode = Boolean(enabled);

  fbCanvas.classList.toggle('hidden', canPlay);
  elRtlVideo.classList.toggle('hidden', !canPlay);
  elRtlCaption.classList.toggle('hidden', !canPlay);
  elBtnFbSynth.classList.toggle('active', !canPlay);
  elBtnFbSynth.setAttribute('aria-selected', String(!canPlay));
  elBtnFbRtl.classList.toggle('active', canPlay);
  elBtnFbRtl.setAttribute('aria-selected', String(canPlay));
  if (elBtnPlayRtlDemo) elBtnPlayRtlDemo.classList.toggle('active', canPlay);

  const p = PERSONALITIES[state.activePersonalityIdx];
  const badge = document.getElementById('fb-badge');
  if (canPlay) {
    badge.textContent = 'RTL CAPTURE · 640×480 · 370M CLKS · 0 FAULTS';
    if (autoPlay && state.diagsOpen) {
      const playPromise = elRtlVideo.play();
      if (playPromise && typeof playPromise.catch === 'function') {
        playPromise.catch(() => {});
      }
    }
    if (logEvent) {
      appendJtagLog('mdhwpc-ctl: Playing Verilated Win33 FreeCell Game #1 capture (370M clocks, 5 mouse moves, 0 faults)', 'log-ok');
    }
  } else {
    elRtlVideo.pause();
    badge.textContent = state.atxPowerOn
      ? `HDMI CAP · ${p.short.toUpperCase()} @ ${p.mhz} MHz`
      : 'HDMI CAP · STANDBY';
    drawFramebuffer();
  }
}

function launchRtlDemo() {
  const mdttlpcIdx = PERSONALITIES.findIndex((p) => p.id === 'mdttlpc');
  const alreadyVideo = state.fbVideoMode && state.diagsOpen;
  if (!state.atxPowerOn) {
    toggleAtxPower();
  }
  if (mdttlpcIdx >= 0 && state.activePersonalityIdx !== mdttlpcIdx) {
    state.activePersonalityIdx = mdttlpcIdx;
    elPersSelect.value = String(mdttlpcIdx);
    runBootSequence(PERSONALITIES[mdttlpcIdx], true);
  }
  state.fbVideoMode = true;
  setDiagsOpen(true);
  setFbVideoMode(true, { autoPlay: true, logEvent: !alreadyVideo });
}

function appendJtagLog(msg, cls = '') {
  const now = new Date();
  const ts = now.toTimeString().slice(0, 8);
  const line = document.createElement('div');
  if (cls) line.className = cls;
  line.textContent = `[${ts}] ${msg}`;
  elJtagLog.appendChild(line);
  while (elJtagLog.children.length > 40) elJtagLog.removeChild(elJtagLog.firstChild);
  elJtagLog.scrollTop = elJtagLog.scrollHeight;
}

// Populate Personality Selector
PERSONALITIES.forEach((p, idx) => {
  const opt = document.createElement('option');
  opt.value = String(idx);
  opt.textContent = `${p.name} (${p.mhz} MHz)`;
  elPersSelect.appendChild(opt);
});
elPersSelect.value = String(state.activePersonalityIdx);

// Populate Bus Overlay Buttons
SIGNAL_BUSES.forEach((bus) => {
  const btn = document.createElement('button');
  btn.className = 'bus-btn';
  btn.style.setProperty('--bus-col', bus.hex);
  btn.dataset.busId = bus.id;
  btn.innerHTML = `<span class="bus-left"><span class="bus-dot"></span><span>${bus.name}</span></span><span class="bus-pins">${bus.pins}</span>`;
  btn.addEventListener('click', () => {
    if (state.activeBuses.has(bus.id)) {
      state.activeBuses.delete(bus.id);
      btn.classList.remove('on');
      busGroups[bus.id].visible = false;
    } else {
      state.activeBuses.add(bus.id);
      btn.classList.add('on');
      busGroups[bus.id].visible = true;
    }
  });
  elBusList.appendChild(btn);
});

document.getElementById('btn-clear-buses').addEventListener('click', () => {
  state.activeBuses.clear();
  for (const b of Object.values(busGroups)) b.visible = false;
  elBusList.querySelectorAll('.bus-btn').forEach((btn) => btn.classList.remove('on'));
});

function setPostCode(code) {
  state.postCode = code;
  renderSevenSeg(code, state.atxPowerOn);
  document.getElementById('hud-post').textContent = state.atxPowerOn ? code : '----';
  document.getElementById('log-post-code').textContent = `POST: ${state.atxPowerOn ? code : 'OFF'}`;
}

let postTimers = [];
function runBootSequence(p, animateSd = true) {
  postTimers.forEach(clearTimeout);
  postTimers = [];

  if (animateSd) {
    state.sdSwapPhase = 1;
    state.sdSwapTimer = 0;
  }

  // Update resource HUD immediately
  document.getElementById('m-lut').textContent = `${p.lutPct}%`;
  document.getElementById('bar-lut').style.width = `${p.lutPct}%`;
  document.getElementById('m-bram').textContent = `${p.bramPct}%`;
  document.getElementById('bar-bram').style.width = `${p.bramPct}%`;
  document.getElementById('m-ddr').textContent = `${p.ddrMb} MB`;
  document.getElementById('bar-ddr').style.width = `${Math.round((p.ddrMb / 256) * 100)}%`;
  document.getElementById('m-clk').textContent = `${p.mhz} MHz`;
  document.getElementById('bar-clk').style.width = `${Math.min(100, p.mhz)}%`;
  document.getElementById('sd-mhz-text').textContent = `${p.mhz} MHz`;
  document.getElementById('pers-summary').textContent = p.summary;
  if (!state.fbVideoMode) {
    document.getElementById('fb-badge').textContent = `HDMI CAP · ${p.short.toUpperCase()} @ ${p.mhz} MHz`;
  }

  if (!state.atxPowerOn) {
    appendJtagLog(`Swapped Personality SD -> ${p.name} (standby, ATX OFF)`, 'log-warn');
    persSdCardMat.color.set(p.sdColor);
    return;
  }

  state.jtagBusyUntil = performance.now() + 1450;
  state.fbTypedText = '';
  document.getElementById('sd-state-text').textContent = 'JTAG Loading .bit…';
  appendJtagLog(`PiZero2W: SD swap detected -> ${p.bitstream}`, 'log-hi');
  appendJtagLog(`JTAG J1: PROG_B pulse, streaming 9.6 MB to XC7A200T…`);

  p.postSeq.forEach((code, idx) => {
    const t = setTimeout(() => {
      if (!state.atxPowerOn) return;
      setPostCode(code);
      if (idx === 1) {
        persSdCardMat.color.set(p.sdColor);
        appendJtagLog(`JTAG J1: CRC OK, FPGA_DONE=1 (${p.lutPct}% LUT, ${p.bramPct}% BRAM)`, 'log-ok');
      } else if (idx === p.postSeq.length - 1) {
        document.getElementById('sd-state-text').textContent = `SD Mounted · DONE=1`;
        appendJtagLog(`POST ${code}: ${p.arch} online.`, 'log-ok');
      }
    }, idx * 380);
    postTimers.push(t);
  });
}

elPersSelect.addEventListener('change', () => {
  state.activePersonalityIdx = Number(elPersSelect.value);
  const p = PERSONALITIES[state.activePersonalityIdx];
  runBootSequence(p, true);
  if (p.hasRtlDemo) {
    setFbVideoMode(true, { autoPlay: state.diagsOpen, logEvent: state.diagsOpen });
  } else if (state.fbVideoMode) {
    setFbVideoMode(false, { autoPlay: false });
  }
});

elBtnFbSynth.addEventListener('click', () => {
  setFbVideoMode(false, { autoPlay: false });
  appendJtagLog('HDMI Monitor: Switched to Live Synth HDMI framebuffer');
});

elBtnFbRtl.addEventListener('click', () => {
  launchRtlDemo();
});

if (elBtnPlayRtlDemo) {
  elBtnPlayRtlDemo.addEventListener('click', () => {
    launchRtlDemo();
  });
}

// Sliders
function setExplode(pct) {
  const clamped = Math.max(0, Math.min(100, pct));
  state.explodeTarget = clamped / 100;
  elExplode.value = String(Math.round(clamped));
  elValExplode.textContent = `${Math.round(clamped)}%`;
}
function setXray(pct) {
  const clamped = Math.max(0, Math.min(100, pct));
  state.xrayTarget = clamped / 100;
  elXray.value = String(Math.round(clamped));
  elValXray.textContent = `${Math.round(clamped)}%`;
  elLayerLegend.style.display = clamped > 4 ? 'grid' : 'none';
}

elExplode.addEventListener('input', () => setExplode(Number(elExplode.value)));
elXray.addEventListener('input', () => setXray(Number(elXray.value)));

// Card & Module toggles
function bindToggle(id, getter, setter) {
  const btn = document.getElementById(id);
  btn.addEventListener('click', () => {
    const next = !getter();
    setter(next);
    btn.classList.toggle('on', next);
  });
}
bindToggle('tog-som-lift', () => state.somLifted, (v) => { state.somLifted = v; });
bindToggle('tog-pci', () => state.cards.pci, (v) => { state.cards.pci = v; });
bindToggle('tog-isa', () => state.cards.isa, (v) => { state.cards.isa = v; });
bindToggle('tog-diags', () => state.cards.diags, (v) => { state.cards.diags = v; });

// Camera Presets
function goCameraPreset(num) {
  const p = CAMERA_PRESETS[num];
  if (!p) return;
  camAnim.pos.set(...p.pos);
  camAnim.target.set(...p.target);
  camAnim.active = true;
  document.querySelectorAll('.cam-btn[data-preset]').forEach((b) => {
    b.classList.toggle('active', Number(b.dataset.preset) === num);
  });
  if (p.autoExplode !== undefined && state.explodeTarget < 0.2) {
    setExplode(Math.round(p.autoExplode * 100));
  }
}

document.querySelectorAll('.cam-btn[data-preset]').forEach((btn) => {
  btn.addEventListener('click', () => goCameraPreset(Number(btn.dataset.preset)));
});
document.getElementById('btn-cam-reset').addEventListener('click', () => {
  setExplode(0);
  setXray(0);
  state.somLifted = false;
  document.getElementById('tog-som-lift').classList.remove('on');
  goCameraPreset(1);
});

// Topbar & Diags Modal Buttons
document.getElementById('btn-toggle-dock').addEventListener('click', () => {
  const dock = document.getElementById('dock-left');
  dock.style.display = dock.style.display === 'none' ? 'flex' : 'none';
});

function setDiagsOpen(open) {
  state.diagsOpen = open;
  elDiagsModal.classList.toggle('hidden', !open);
  document.getElementById('btn-open-diags').classList.toggle('active', open);
  const activePers = PERSONALITIES[state.activePersonalityIdx];
  if (open) {
    if ((state.fbVideoMode || activePers.hasRtlDemo) && state.atxPowerOn) {
      setFbVideoMode(true, { autoPlay: true, logEvent: !state.fbVideoMode });
    } else {
      drawFramebuffer();
    }
  } else {
    elRtlVideo.pause();
  }
}
document.getElementById('btn-open-diags').addEventListener('click', () => setDiagsOpen(!state.diagsOpen));
document.getElementById('btn-close-diags').addEventListener('click', () => setDiagsOpen(false));

function toggleAtxPower() {
  state.atxPowerOn = !state.atxPowerOn;
  const topBtn = document.getElementById('btn-power-quick');
  const diagsDot = document.getElementById('diags-pwr-dot');
  topBtn.classList.toggle('active', state.atxPowerOn);
  topBtn.innerHTML = `<span id="top-pwr-dot" class="status-dot ${state.atxPowerOn ? '' : 'off'}"></span> ATX ${state.atxPowerOn ? 'ON' : 'STBY'}`;
  diagsDot.classList.toggle('off', !state.atxPowerOn);

  if (state.atxPowerOn) {
    appendJtagLog('PS_ON# asserted low -> ATX PWR_OK high', 'log-ok');
    runBootSequence(PERSONALITIES[state.activePersonalityIdx], false);
    if (state.fbVideoMode) {
      setFbVideoMode(true, { autoPlay: state.diagsOpen });
    }
  } else {
    setPostCode('----');
    document.getElementById('sd-state-text').textContent = 'ATX Standby (+5VSB only)';
    appendJtagLog('PS_ON# released -> Main rails OFF (Pi Zero 2 W alive on +5VSB)', 'log-warn');
    if (state.fbVideoMode) {
      setFbVideoMode(false, { autoPlay: false });
      state.fbVideoMode = true; // remember preference for power-on
    }
  }
}

document.getElementById('btn-power-quick').addEventListener('click', toggleAtxPower);
document.getElementById('inj-power').addEventListener('click', toggleAtxPower);

document.getElementById('inj-reset').addEventListener('click', () => {
  if (!state.atxPowerOn) return appendJtagLog('Ignored RESET: ATX is in standby.', 'log-warn');
  state.faultPulseUntil = performance.now() + 450;
  appendJtagLog('USB-C Diags: Pulsed SYS_RST# + PCI_RST# (100 ms)', 'log-warn');
  runBootSequence(PERSONALITIES[state.activePersonalityIdx], false);
});

document.getElementById('inj-step').addEventListener('click', () => {
  if (!state.atxPowerOn) return;
  state.stepCounter = (state.stepCounter + 4) & 0xffff;
  const hex = state.stepCounter.toString(16).toUpperCase().padStart(4, '0');
  setPostCode(hex);
  appendJtagLog(`Single-Step CLK -> PC = 0x${hex}`, 'log-hi');
});

const SAMPLE_KEYS = ['dir\n', 'ver\n', 'ls -la\n', 'diagnose /sb16\n', 'probe-pci\n'];
let keyIdx = 0;
document.getElementById('inj-key').addEventListener('click', () => {
  if (!state.atxPowerOn) return;
  const txt = SAMPLE_KEYS[keyIdx++ % SAMPLE_KEYS.length];
  state.fbTypedText = (state.fbTypedText + txt).slice(-44);
  appendJtagLog(`USB HID Inject: "${txt.trim()}" -> Supervisor bridge`);
});

document.getElementById('inj-mouse').addEventListener('click', () => {
  if (!state.atxPowerOn) return;
  state.fbCursorX = 40 + Math.floor(Math.random() * 240);
  state.fbCursorY = 30 + Math.floor(Math.random() * 140);
  appendJtagLog(`USB HID Mouse Move -> (${state.fbCursorX}, ${state.fbCursorY})`);
});

// Keyboard Shortcuts (1-6, E, X, R)
window.addEventListener('keydown', (ev) => {
  if (ev.target.tagName === 'INPUT' || ev.target.tagName === 'SELECT' || ev.target.tagName === 'TEXTAREA') return;
  if (ev.key >= '1' && ev.key <= '6') {
    goCameraPreset(Number(ev.key));
  } else if (ev.key.toLowerCase() === 'e') {
    setExplode(state.explodeTarget > 0.1 ? 0 : 82);
  } else if (ev.key.toLowerCase() === 'x') {
    setXray(state.xrayTarget > 0.1 ? 0 : 100);
  } else if (ev.key.toLowerCase() === 'r') {
    document.getElementById('btn-cam-reset').click();
  }
});

// ============================================================================
// 9. Simulated Rail Telemetry (INA3221) & Retro Framebuffer Renderer
// ============================================================================
const RAILS_DEF = [
  { id: '3v3', name: '+3.3V', nominal: 3.31, baseMa: 640, col: '#38bdf8', stby: false },
  { id: '5v', name: '+5.0V', nominal: 5.02, baseMa: 1420, col: '#10b981', stby: false },
  { id: '5vsb', name: '+5VSB', nominal: 5.06, baseMa: 310, col: '#f59e0b', stby: true },
  { id: '12v', name: '+12.0V', nominal: 12.04, baseMa: 280, col: '#22c55e', stby: false },
  { id: 'n12v', name: '-12.0V', nominal: -11.96, baseMa: 65, col: '#a855f7', stby: false },
  { id: 'n5v', name: '-5.0V', nominal: -4.98, baseMa: 42, col: '#06b6d4', stby: false },
];

const railDom = {};
RAILS_DEF.forEach((r) => {
  const box = document.createElement('div');
  box.className = 'rail-box';
  box.innerHTML = `<div class="rail-name"><span>${r.name}</span><span class="status-dot" style="background:${r.col};box-shadow:0 0 6px ${r.col}"></span></div><div class="rail-v">--</div><div class="rail-i">--</div>`;
  elRailsGrid.appendChild(box);
  railDom[r.id] = {
    v: box.querySelector('.rail-v'),
    i: box.querySelector('.rail-i'),
    dot: box.querySelector('.status-dot'),
  };
});

function updateRailTelemetry() {
  const cardExtraMa = (state.cards.pci ? 480 : 0) + (state.cards.isa ? 320 : 0) + (state.cards.diags ? 95 : 0);
  for (const r of RAILS_DEF) {
    const on = state.atxPowerOn || r.stby;
    const jitterV = on ? (Math.random() - 0.5) * 0.018 : 0;
    const v = on ? r.nominal + jitterV : 0.0;
    const ma = on ? Math.round(r.baseMa + (r.id === '5v' ? cardExtraMa : 0) + (Math.random() - 0.5) * 14) : 0;
    railDom[r.id].v.textContent = `${v >= 0 && r.nominal > 0 ? '+' : ''}${v.toFixed(2)} V`;
    railDom[r.id].i.textContent = `${ma} mA`;
    railDom[r.id].dot.style.opacity = on ? '1' : '0.18';
  }
}

function drawFramebuffer() {
  const ctx = fbCtx;
  const W = 320;
  const H = 200;
  state.fbFrameCount++;

  if (!state.atxPowerOn) {
    ctx.fillStyle = '#04060a';
    ctx.fillRect(0, 0, W, H);
    ctx.fillStyle = '#475569';
    ctx.font = 'bold 12px monospace';
    ctx.fillText('NO HDMI SIGNAL (ATX STANDBY)', 54, 96);
    ctx.font = '10px monospace';
    ctx.fillText('Press PWR ATX to boot via Pi Zero 2 W', 48, 114);
    return;
  }

  const p = PERSONALITIES[state.activePersonalityIdx];
  const blink = (Math.floor(state.fbFrameCount / 16) % 2) === 0;

  if (p.screenMode === 'win33') {
    ctx.fillStyle = '#008080';
    ctx.fillRect(0, 0, W, H);
    // Win33 Window
    ctx.fillStyle = '#c0c0c0';
    ctx.fillRect(18, 16, 260, 148);
    ctx.fillStyle = '#000080';
    ctx.fillRect(21, 19, 254, 16);
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 10px monospace';
    ctx.fillText('Win33 — mdttlpc 16-bit Softcore', 26, 30);
    ctx.fillStyle = '#000000';
    ctx.fillRect(24, 40, 248, 118);
    ctx.fillStyle = '#38bdf8';
    ctx.font = '10px monospace';
    ctx.fillText('MDTTLPC BIOS v3.3 — 4096K OK', 30, 56);
    ctx.fillStyle = '#e2e8f0';
    ctx.fillText('HDMI TMDS_33 640x480 Active', 30, 72);
    ctx.fillText(`C:\\WIN33> ${state.fbTypedText.slice(-18)}${blink ? '_' : ''}`, 30, 96);
  } else if (p.screenMode === 'sparc20' || p.screenMode === 'ultrasparc') {
    ctx.fillStyle = '#f8fafc';
    ctx.fillRect(0, 0, W, H);
    ctx.fillStyle = '#4c1d95';
    ctx.fillRect(14, 14, 42, 42);
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 11px monospace';
    ctx.fillText('SUN', 22, 39);
    ctx.fillStyle = '#111827';
    ctx.font = '10px monospace';
    const title = p.screenMode === 'ultrasparc' ? 'UltraSPARC-IIi (64-bit) OpenBoot 3.25' : 'SPARCstation 20 (SuperSPARC) OBP 2.25';
    ctx.fillText(title, 64, 28);
    ctx.fillText(`${p.ddrMb} MB DDR3 · Ethernet 08:00:20:4d:44:01`, 64, 44);
    ctx.fillText('PCI Slot 1: 3dfx / Bus OK', 16, 78);
    ctx.fillText('Boot device: /pci/sd-disk0  File: /kernel', 16, 94);
    ctx.fillText(`ok ${state.fbTypedText.slice(-24)}${blink ? '█' : ''}`, 16, 122);
  } else if (p.screenMode === 'indy') {
    ctx.fillStyle = '#134e4a';
    ctx.fillRect(0, 0, W, H);
    // SGI Indigo Magic window
    ctx.fillStyle = '#cbd5e1';
    ctx.fillRect(22, 18, 272, 152);
    ctx.fillStyle = '#0f766e';
    ctx.fillRect(25, 21, 266, 16);
    ctx.fillStyle = '#f8fafc';
    ctx.font = 'bold 10px monospace';
    ctx.fillText('4Dwm — SGI Indy R4600 (IRIX 6.5)', 30, 32);
    ctx.fillStyle = '#0f172a';
    ctx.fillRect(28, 41, 260, 123);
    ctx.fillStyle = '#2dd4bf';
    ctx.font = '10px monospace';
    ctx.fillText('MIPS R4600SC 100 MHz · 128 MB DDR3', 34, 58);
    ctx.fillText('Newport XL24 · Vino USB Cam Ready', 34, 74);
    ctx.fillText(`indy% ${state.fbTypedText.slice(-22)}${blink ? '_' : ''}`, 34, 102);
  } else if (p.screenMode === 'dos_sb16') {
    ctx.fillStyle = '#06090e';
    ctx.fillRect(0, 0, W, H);
    ctx.fillStyle = '#f59e0b';
    ctx.font = 'bold 10px monospace';
    ctx.fillText('mdhwpc 486DX2/66 BIOS — PCI + ISA SB16', 12, 20);
    ctx.fillStyle = '#cbd5e1';
    ctx.font = '10px monospace';
    ctx.fillText('RAM: 65536 KB DDR3  [OK]', 12, 38);
    ctx.fillText(`PCI Slot 1: ${state.cards.pci ? '3dfx Voodoo (SST-1)' : 'Empty'}`, 12, 54);
    ctx.fillText(`ISA Slot 2: ${state.cards.isa ? 'Sound Blaster 16 (220h IRQ5)' : 'Empty'}`, 12, 70);
    ctx.fillStyle = '#4ade80';
    ctx.fillText('OPL3 FM Synth @ 388h · -5V Rail OK', 12, 88);
    ctx.fillStyle = '#f8fafc';
    ctx.fillText(`C:\\> ${state.fbTypedText.slice(-26)}${blink ? '_' : ''}`, 12, 120);
  } else if (p.screenMode === 'mac68k') {
    ctx.fillStyle = '#64748b';
    ctx.fillRect(0, 0, W, H);
    ctx.fillStyle = '#f8fafc';
    ctx.fillRect(0, 0, W, 16);
    ctx.fillStyle = '#0f172a';
    ctx.font = 'bold 10px monospace';
    ctx.fillText('  File  Edit  View  Special', 8, 12);
    ctx.fillStyle = '#f1f5f9';
    ctx.fillRect(30, 32, 240, 126);
    ctx.strokeStyle = '#0f172a';
    ctx.strokeRect(30, 32, 240, 126);
    ctx.fillText('Macintosh Quadra (68040 · 50 MHz)', 44, 54);
    ctx.font = '10px monospace';
    ctx.fillText('System 7.5.5 · 64 MB DDR3', 44, 76);
    ctx.fillText('USB HID -> ADB Bridge Active', 44, 94);
    ctx.fillText(`> ${state.fbTypedText.slice(-22)}${blink ? '_' : ''}`, 44, 122);
  } else {
    // mdarch custom RISC console
    ctx.fillStyle = '#0b1020';
    ctx.fillRect(0, 0, W, H);
    ctx.fillStyle = '#a855f7';
    ctx.font = 'bold 11px monospace';
    ctx.fillText('mdarch-32 WORKSTATION MONITOR v2.0', 14, 22);
    ctx.fillStyle = '#cbd5e1';
    ctx.font = '10px monospace';
    ctx.fillText('CPU: 32-bit Pipelined RISC @ 80 MHz', 14, 42);
    ctx.fillText('MMU: 4-KB Pages · 64 MB DDR3 Mapped', 14, 58);
    ctx.fillText(`POST: 0x${state.postCode}  JTAG: READY`, 14, 74);
    ctx.fillStyle = '#38bdf8';
    ctx.fillText(`mdarch# ${state.fbTypedText.slice(-22)}${blink ? '█' : ''}`, 14, 108);
  }

  // Draw virtual mouse cursor
  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.moveTo(state.fbCursorX, state.fbCursorY);
  ctx.lineTo(state.fbCursorX + 8, state.fbCursorY + 6);
  ctx.lineTo(state.fbCursorX + 3, state.fbCursorY + 7);
  ctx.lineTo(state.fbCursorX, state.fbCursorY + 11);
  ctx.closePath();
  ctx.fill();

  // Subtle CRT scanlines
  ctx.fillStyle = 'rgba(0,0,0,0.14)';
  for (let y = 0; y < H; y += 2) ctx.fillRect(0, y, W, 1);
}

// ============================================================================
// 10. Raycaster Picking, Hover Highlight & Inspector Rendering
// ============================================================================
const raycaster = new THREE.Raycaster();
const pointer = new THREE.Vector2();
let pointerDownPos = { x: 0, y: 0 };
const hoveredMeshes = new Map();

function clearHoverHighlight() {
  for (const [mesh, prevEmissive] of hoveredMeshes.entries()) {
    if (mesh.material && mesh.material.emissive) {
      mesh.material.emissive.copy(prevEmissive);
    }
  }
  hoveredMeshes.clear();
}

function applyHoverHighlight(compId) {
  clearHoverHighlight();
  if (!compId || compId === 'mainboard') return;
  for (const m of pickables) {
    if (m.userData.componentId === compId && m.material && m.material.emissive && !Array.isArray(m.material)) {
      if (!hoveredMeshes.has(m)) {
        hoveredMeshes.set(m, m.material.emissive.clone());
        m.material.emissive.lerp(new THREE.Color(0x38bdf8), 0.35);
      }
    }
  }
}

function selectComponent(compId, hitPoint = null) {
  state.selectedComponentId = compId;
  const info = COMPONENTS[compId];
  if (!info) {
    elDockRight.classList.remove('has-selection');
    return;
  }
  elDockRight.classList.add('has-selection');

  elInspectorBody.innerHTML = `
    <div class="insp-header">
      <div>
        <span class="insp-ref">${info.refDes}</span>
        <h3 class="insp-name">${info.name}</h3>
        <div class="insp-cat">${info.category}</div>
      </div>
      <button id="btn-clear-insp" class="insp-close" title="Clear selection">×</button>
    </div>
    <table class="spec-table">
      <tr><th>Part</th><td class="mono">${info.partNumber}</td></tr>
      <tr><th>LCSC/Src</th><td class="mono">${info.lcsc}</td></tr>
      <tr><th>Pins</th><td>${info.pinBudget}</td></tr>
      <tr><th>Bus Role</th><td>${info.busRole}</td></tr>
      <tr><th>Est. BOM</th><td class="mono" style="color:#4ade80">${info.bomCost}</td></tr>
    </table>
    <div class="insp-notes">${info.notes}</div>
    <div class="insp-actions">
      <button id="btn-focus-comp" class="pill-btn">Focus</button>
      ${info.opensDiags || compId === 'diags_card' ? '<button id="btn-insp-diags" class="pill-btn diags-btn">Open USB-C Diags</button>' : ''}
    </div>
  `;

  document.getElementById('btn-clear-insp').addEventListener('click', () => {
    state.selectedComponentId = null;
    elDockRight.classList.remove('has-selection');
    elInspectorBody.innerHTML = 'Click any chip, slot, card, header, or rear I/O port to inspect its <strong>RefDes</strong>, part/LCSC#, pin budget, bus role, and BOM estimate.';
  });

  document.getElementById('btn-focus-comp').addEventListener('click', () => {
    const tgt = hitPoint ? hitPoint.clone() : new THREE.Vector3(0, 12, 0);
    camAnim.target.copy(tgt);
    camAnim.pos.copy(tgt).add(new THREE.Vector3(65, 58, 72));
    camAnim.active = true;
  });

  const btnDiags = document.getElementById('btn-insp-diags');
  if (btnDiags) btnDiags.addEventListener('click', () => setDiagsOpen(true));

  if (info.opensDiags) {
    setDiagsOpen(true);
  }
}

function raycastPickables() {
  raycaster.setFromCamera(pointer, camera);
  const targets = pickables.concat(jtagRibbonGroup.children);
  const hits = raycaster.intersectObjects(targets, false);
  return hits.find((h) => {
    let cur = h.object;
    while (cur) {
      if (!cur.visible) return false;
      cur = cur.parent;
    }
    return Boolean(h.object.userData.componentId);
  });
}

renderer.domElement.addEventListener('pointermove', (ev) => {
  const rect = renderer.domElement.getBoundingClientRect();
  pointer.x = ((ev.clientX - rect.left) / rect.width) * 2 - 1;
  pointer.y = -((ev.clientY - rect.top) / rect.height) * 2 + 1;

  const hit = raycastPickables();

  if (hit) {
    const cid = hit.object.userData.componentId;
    const info = COMPONENTS[cid];
    if (info) {
      elTooltip.innerHTML = `<span class="tt-ref">${info.refDes}</span>${info.name}<span class="tt-cost">${info.bomCost}</span>`;
      elTooltip.style.left = `${ev.clientX}px`;
      elTooltip.style.top = `${ev.clientY}px`;
      elTooltip.classList.add('visible');
      renderer.domElement.style.cursor = 'pointer';
      if (state.hoveredObject !== cid) {
        state.hoveredObject = cid;
        applyHoverHighlight(cid);
      }
      return;
    }
  }

  elTooltip.classList.remove('visible');
  renderer.domElement.style.cursor = 'grab';
  if (state.hoveredObject) {
    state.hoveredObject = null;
    clearHoverHighlight();
  }
});

renderer.domElement.addEventListener('pointerdown', (ev) => {
  pointerDownPos = { x: ev.clientX, y: ev.clientY };
  camAnim.active = false; // user took manual control
});

renderer.domElement.addEventListener('pointerup', (ev) => {
  const dist = Math.hypot(ev.clientX - pointerDownPos.x, ev.clientY - pointerDownPos.y);
  if (dist > 6) return; // drag orbit, not a click

  const rect = renderer.domElement.getBoundingClientRect();
  pointer.x = ((ev.clientX - rect.left) / rect.width) * 2 - 1;
  pointer.y = -((ev.clientY - rect.top) / rect.height) * 2 + 1;

  const hit = raycastPickables();
  if (hit) {
    selectComponent(hit.object.userData.componentId, hit.point);
  }
});

// ============================================================================
// 11. Main Animation Loop
// ============================================================================
const clock = new THREE.Clock();
let lastRibbonSomY = BOARD.som.standoffY;
let lastTelemetryTick = 0;

function animate() {
  requestAnimationFrame(animate);
  const dt = Math.min(clock.getDelta(), 0.05);
  const elapsed = clock.elapsedTime;
  const nowMs = performance.now();

  // Smooth camera transition
  if (camAnim.active) {
    camera.position.lerp(camAnim.pos, 1 - Math.exp(-6.5 * dt));
    controls.target.lerp(camAnim.target, 1 - Math.exp(-6.5 * dt));
    if (camera.position.distanceTo(camAnim.pos) < 0.6 && controls.target.distanceTo(camAnim.target) < 0.4) {
      camAnim.active = false;
    }
  }
  controls.update();

  // Smooth Explode, SOM Lift & Card Toggle Animations
  const lerpK = 1 - Math.exp(-8 * dt);
  state.explodeCurrent += (state.explodeTarget - state.explodeCurrent) * lerpK;
  state.xrayCurrent += (state.xrayTarget - state.xrayCurrent) * lerpK;
  state.somLiftCurrent += ((state.somLifted ? 1 : 0) - state.somLiftCurrent) * lerpK;

  // SOM elevation (combines Explode + independent SOM Lift toggle)
  const somY = BOARD.som.standoffY + state.explodeCurrent * 42 + state.somLiftCurrent * 38;
  somGroup.position.y = somY;
  if (Math.abs(somY - lastRibbonSomY) > 0.15) {
    rebuildJtagRibbon(somY);
    lastRibbonSomY = somY;
  }

  // Pi Zero 2 W elevation
  piGroup.position.y = BOARD.piZero.standoffY + state.explodeCurrent * 36;

  // Expansion cards smooth install/remove + explode lift
  const cardConfigs = [
    { key: 'pci', group: pciCardGroup, baseY: 11.0, expLift: 58 },
    { key: 'isa', group: isaCardGroup, baseY: 14.5, expLift: 48 },
    { key: 'diags', group: diagsCardGroup, baseY: 11.0, expLift: 38 },
  ];
  for (const cfg of cardConfigs) {
    const tgt = state.cards[cfg.key] ? 1 : 0;
    state.cardAnim[cfg.key] += (tgt - state.cardAnim[cfg.key]) * lerpK;
    const a = state.cardAnim[cfg.key];
    cfg.group.visible = a > 0.02;
    cfg.group.position.y = cfg.baseY + state.explodeCurrent * cfg.expLift + (1 - a) * 110;
  }

  // 4-Layer PCB X-Ray & Stackup Peeler
  const xr = state.xrayCurrent;
  for (const layerMeta of PCB_LAYERS) {
    const plate = layerPlates[layerMeta.id];
    plate.position.y = plate.userData.baseY + layerMeta.peelOffset * xr;
    const alpha = layerMeta.id === 'L1' ? 1 - xr * 0.56 : 1 - xr * 0.18;
    plate.userData.topMat.opacity = alpha;
    plate.userData.sideMat.opacity = alpha;
  }
  layerSprites.forEach((sp) => {
    const plate = layerPlates[sp.userData.layerId];
    sp.position.y = plate.position.y;
    sp.material.opacity = Math.max(0, (xr - 0.15) / 0.6);
  });
  gridHelper.position.y = -18 - xr * 56;

  // Personality microSD card eject/insert animation
  let sdZOffset = 0;
  if (state.sdSwapPhase > 0) {
    state.sdSwapTimer += dt * 2.2;
    if (state.sdSwapTimer >= Math.PI) {
      state.sdSwapPhase = 0;
      state.sdSwapTimer = 0;
    } else {
      sdZOffset = -Math.sin(state.sdSwapTimer) * 15.0;
    }
  }
  persSdCardGroup.position.z = BOARD.rearZ + 3.0 + sdZOffset - state.explodeCurrent * 8.0;

  // Animate 3D Signal Bus Pulses
  for (const p of busPulses) {
    if (!state.activeBuses.has(p.busId)) continue;
    const t = (elapsed * p.speed + p.offset) % 1.0;
    p.curve.getPointAt(t, p.mesh.position);
  }

  // Live LED Blinking (RJ45, Rear 8× Diags, Diags Card 6× Rail LEDs, SOM LEDs)
  const jtagBusy = nowMs < state.jtagBusyUntil;
  const faultActive = nowMs < state.faultPulseUntil;
  const pwr = state.atxPowerOn;

  rj45Leds.link.emissiveIntensity = pwr ? 2.0 : 0.05;
  rj45Leds.act.emissiveIntensity = pwr && Math.sin(elapsed * 22) > 0.3 ? 2.2 : 0.06;

  for (const l of rearLedMeshes) {
    let intensity = 0.06;
    if (l.id === '5VSB' || l.id === 'SUP_OK' || l.id === 'ST3') intensity = 2.0;
    else if (l.id === 'PWR_OK') intensity = pwr ? 2.1 : 0.05;
    else if (l.id === 'FPGA_DONE' || l.id === 'DONE') intensity = pwr && !jtagBusy ? 2.2 : 0.06;
    else if (l.id === 'ACT') intensity = pwr ? (jtagBusy ? (Math.sin(elapsed * 42) > 0 ? 2.6 : 0.1) : (Math.sin(elapsed * 9) > 0.2 ? 2.0 : 0.2)) : 0.05;
    else if (l.id === 'PCI_ACT' || l.id === 'ST1') intensity = pwr && state.cards.pci && Math.sin(elapsed * 14 + 1) > 0.4 ? 2.0 : 0.12;
    else if (l.id === 'ISA_ACT' || l.id === 'ST2') intensity = pwr && state.cards.isa && Math.sin(elapsed * 11 + 2.4) > 0.35 ? 2.0 : 0.12;
    else if (l.id === 'FAULT') intensity = faultActive ? 2.8 : 0.06;
    l.mat.emissiveIntensity = intensity;
  }

  for (const r of diagsRailLeds) {
    const on = pwr || r.name === '+5VSB';
    r.mat.emissiveIntensity = on ? 2.1 : 0.06;
  }

  somLeds.forEach((m, idx) => {
    m.emissiveIntensity = pwr ? (jtagBusy ? (Math.sin(elapsed * 35 + idx * 3) > 0 ? 2.4 : 0.1) : 1.5) : 0.04;
  });

  // Periodic INA3221 Telemetry & Retro Framebuffer Draw
  if (nowMs - lastTelemetryTick > 140) {
    lastTelemetryTick = nowMs;
    updateRailTelemetry();
    if (state.diagsOpen) drawFramebuffer();
  }

  renderer.render(scene, camera);
}

// Resize handler
window.addEventListener('resize', () => {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
});

// Boot Initial State
appendJtagLog('mdhwpc Hardware Lab initialized — FlexATX Rev A', 'log-hi');
runBootSequence(PERSONALITIES[state.activePersonalityIdx], false);
updateRailTelemetry();
drawFramebuffer();
animate();
