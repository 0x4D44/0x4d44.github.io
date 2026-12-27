// mdhwpc — Interactive 3D FlexATX Board Explorer
// Pure static ES module using Three.js importmap (zero bundler).

import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import {
  BOARD,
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

    // Copper traces under solder mask (bright teal-green tint)
    ctx.strokeStyle = '#184b3a';
    ctx.lineWidth = 2.4;
    // PCI bus traces from SOM U2 (X=-3.2) to CB3T (X=-42) to J_PCI (X=-99)
    for (let i = 0; i < 28; i++) {
      const z = -39 + i * 2.75;
      ctx.beginPath();
      ctx.moveTo(mx(-3.2), mz(z));
      ctx.lineTo(mx(-38), mz(z));
      ctx.lineTo(mx(-46), mz(z - 8));
      ctx.lineTo(mx(BOARD.slotX.pci), mz(z - 8));
      ctx.stroke();
    }
    // ISA mux bus traces
    ctx.strokeStyle = '#1d5642';
    for (let i = 0; i < 16; i++) {
      const z = 18 + i * 3.1;
      ctx.beginPath();
      ctx.moveTo(mx(-3.2), mz(Math.min(36, z - 24)));
      ctx.lineTo(mx(-28), mz(z));
      ctx.lineTo(mx(BOARD.slotX.isa), mz(z));
      ctx.stroke();
    }
    // HDMI 4x differential pairs from U4 (X=+55.2) to Rear HDMI (X=-32, Z=-90)
    ctx.strokeStyle = '#1c6352';
    ctx.lineWidth = 2.0;
    for (let p = 0; p < 4; p++) {
      const dz = p * 3.0;
      for (const off of [-0.6, 0.6]) {
        ctx.beginPath();
        ctx.moveTo(mx(55.2), mz(-34 + dz + off));
        ctx.lineTo(mx(64 + p * 1.8), mz(-34 + dz + off));
        ctx.lineTo(mx(64 + p * 1.8), mz(-72 - dz + off));
        ctx.lineTo(mx(-32 + p * 2.2 + off), mz(-72 - dz + off));
        ctx.lineTo(mx(-32 + p * 2.2 + off), mz(-90));
        ctx.stroke();
      }
    }
    // RMII Ethernet & Audio traces from U4 to Rear I/O
    ctx.strokeStyle = '#175442';
    for (let i = 0; i < 10; i++) {
      const z = -22 + i * 2.2;
      ctx.beginPath();
      ctx.moveTo(mx(55.2), mz(z));
      ctx.lineTo(mx(74 + (i % 4) * 2), mz(z - 12));
      ctx.lineTo(mx(74 + (i % 4) * 2), mz(-60));
      ctx.stroke();
    }
    // Supervisor QSPI traces from U4 to Pi Zero 2 W
    for (let i = 0; i < 8; i++) {
      const x = 55.2 + i * 2.6;
      ctx.beginPath();
      ctx.moveTo(mx(55.2), mz(12 + i * 2.8));
      ctx.lineTo(mx(x), mz(38));
      ctx.lineTo(mx(x + 12), mz(50));
      ctx.stroke();
    }

    // Gold ENIG pads for SOM U2 & U4 headers
    ctx.fillStyle = '#d4af37';
    for (const hx of [BOARD.som.centerX - BOARD.som.headerPitchX / 2, BOARD.som.centerX + BOARD.som.headerPitchX / 2]) {
      for (let pin = 0; pin < 32; pin++) {
        const pz = BOARD.som.centerZ - 39.37 + pin * 2.54;
        for (const dx of [-1.27, 1.27]) {
          ctx.beginPath();
          ctx.arc(mx(hx + dx), mz(pz), 4.2, 0, Math.PI * 2);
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

    // Crisp silkscreen typography
    ctx.fillStyle = 'rgba(241, 245, 249, 0.85)';
    ctx.font = '700 22px monospace';
    ctx.fillText('mdhwpc Rev A — FlexATX (228.6×190.5mm)', mx(-32), mz(86));
    ctx.font = '600 15px monospace';
    ctx.fillStyle = 'rgba(226, 232, 240, 0.78)';
    ctx.fillText('QMTECH XC7A200T FBG484 SOM', mx(BOARD.som.centerX - 28), mz(BOARD.som.centerZ - 34));
    ctx.fillText('U2 (B14/15)', mx(-16), mz(-46));
    ctx.fillText('U4 (B34/35)', mx(45), mz(-46));
    ctx.fillText('RPi ZERO 2 W SUPERVISOR', mx(BOARD.piZero.centerX - 28), mz(BOARD.piZero.centerZ - 17));
    ctx.fillText('J_PCI (32b 33MHz)', mx(-108), mz(22));
    ctx.fillText('J_ISA (16b 98p)', mx(-88), mz(62));
    ctx.fillText('J_DIAGS (x4)', mx(-66), mz(-16));
    ctx.fillText('7x SN74CB3T3245', mx(-49), mz(-64));
    ctx.fillText('ISA MUX BRIDGE', mx(-48), mz(76));
    ctx.fillText('J_ATX24', mx(92), mz(-42));
    ctx.fillText('0x4D44 // 4-LAYER ENIG', mx(42), mz(86));

    // Gold mounting hole rings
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
  } else if (layerId === 'L2') {
    // Solid Copper GND Plane with anti-pad thermal reliefs
    ctx.fillStyle = '#9c5a27';
    ctx.fillRect(0, 0, W, H);
    // Copper sheen bands
    const grad = ctx.createLinearGradient(0, 0, W, H);
    grad.addColorStop(0, 'rgba(255,210,140,0.16)');
    grad.addColorStop(0.5, 'rgba(120,55,15,0.08)');
    grad.addColorStop(1, 'rgba(255,195,120,0.18)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, W, H);

    // Clearance border
    ctx.strokeStyle = '#1f160f';
    ctx.lineWidth = 18;
    ctx.strokeRect(9, 9, W - 18, H - 18);

    // Anti-pads along PCI, ISA, Diags slots and SOM headers
    ctx.fillStyle = '#24180f';
    for (const sx of [BOARD.slotX.pci, BOARD.slotX.isa, BOARD.slotX.diags]) {
      const len = sx === BOARD.slotX.isa ? 132 : sx === BOARD.slotX.pci ? 80 : 36;
      const cz = sx === BOARD.slotX.isa ? -14 : sx === BOARD.slotX.pci ? -30 : -46;
      for (let p = -len / 2; p <= len / 2; p += 3.5) {
        ctx.beginPath();
        ctx.arc(mx(sx - 1.5), mz(cz + p), 4.2, 0, Math.PI * 2);
        ctx.arc(mx(sx + 1.5), mz(cz + p), 4.2, 0, Math.PI * 2);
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

    drawZone(-110, -90, -52, 22, '#991b1b', '+5V PCI/ISA');
    drawZone(-110, 24, -52, 88, '#0e7490', '-5V SB16 + ±12V');
    drawZone(-49, -90, 62, 34, '#b45309', '+3.3V LOGIC / CB3T / HDMI');
    drawZone(65, -90, 110, 24, '#9f1239', '+5V SOM VIN / ATX');
    drawZone(34, 37, 110, 88, '#6d28d9', '+5VSB SUPERVISOR');
    drawZone(-49, 37, 31, 88, '#065f46', '+12V / -12V AUX');

    ctx.fillStyle = 'rgba(255,255,255,0.8)';
    ctx.font = '700 28px monospace';
    ctx.fillText('L3 — SPLIT POWER PLANE', mx(-42), mz(-12));
  } else {
    // L4 Bottom Signals
    ctx.fillStyle = '#0b1c26';
    ctx.fillRect(0, 0, W, H);
    ctx.strokeStyle = '#1c4d6e';
    ctx.lineWidth = 2.4;
    for (let i = 0; i < 36; i++) {
      const z = -82 + i * 4.6;
      ctx.beginPath();
      ctx.moveTo(mx(-104), mz(z));
      ctx.lineTo(mx(104), mz(z));
      ctx.stroke();
    }
    ctx.strokeStyle = '#266996';
    for (let i = 0; i < 20; i++) {
      const x = -96 + i * 10.2;
      ctx.beginPath();
      ctx.moveTo(mx(x), mz(-86));
      ctx.lineTo(mx(x), mz(86));
      ctx.stroke();
    }
    ctx.fillStyle = 'rgba(186, 230, 253, 0.72)';
    ctx.font = '700 30px monospace';
    ctx.fillText('L4 — BOTTOM SIGNALS & STITCHED GND', mx(-54), mz(6));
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
// 2. Carrier Fixed Headers, Bus Glue Logic, Power & Peripherals
// ============================================================================
const carrierParts = new THREE.Group();
scene.add(carrierParts);

// Dual 2×32 SOM carrier receptacles (U2 & U4)
const u2X = BOARD.som.centerX - BOARD.som.headerPitchX / 2; // -3.21 mm
const u4X = BOARD.som.centerX + BOARD.som.headerPitchX / 2; // +55.21 mm
for (const hx of [u2X, u4X]) {
  const hdr = new THREE.Group();
  addBox(hdr, 5.2, 8.6, 81.5, hx, 4.3, BOARD.som.centerZ, MAT.blackPlastic);
  // Gold pin socket rows
  for (let i = 0; i < 32; i++) {
    const pz = BOARD.som.centerZ - 39.37 + i * 2.54;
    addBox(hdr, 0.7, 0.5, 0.7, hx - 1.27, 8.7, pz, MAT.gold, false);
    addBox(hdr, 0.7, 0.5, 0.7, hx + 1.27, 8.7, pz, MAT.gold, false);
  }
  carrierParts.add(tagPickable(hdr, 'som'));
}

// Carrier 6-pin JTAG Supervisor header (J_JTAG_SUP) near SOM top-right
const jtagCarrierPos = new THREE.Vector3(64.5, 5.0, -32.0);
addBox(carrierParts, 4.0, 6.0, 15.6, jtagCarrierPos.x, 3.0, jtagCarrierPos.z, MAT.blackPlastic);

// 7× SN74CB3T3245PWR (TSSOP-20) PCI Clamping Switches (U10–U16)
const cb3tGroup = new THREE.Group();
const cbTex = makeChipTexture('CB3T3245', '5V→3.3V', 'TSSOP-20');
const cbTopMat = new THREE.MeshStandardMaterial({ map: cbTex, roughness: 0.45, metalness: 0.12 });
for (let i = 0; i < 7; i++) {
  const z = -56 + i * 9.8;
  const chip = new THREE.Mesh(
    new THREE.BoxGeometry(5.2, 1.3, 6.8),
    [MAT.icPackage, MAT.icPackage, cbTopMat, MAT.icPackage, MAT.icPackage, MAT.icPackage]
  );
  chip.position.set(-41.5, 0.75, z);
  chip.castShadow = true;
  cb3tGroup.add(chip);
  // Gull-wing lead strips
  addBox(cb3tGroup, 0.9, 0.4, 6.2, -44.4, 0.25, z, MAT.steel, false);
  addBox(cb3tGroup, 0.9, 0.4, 6.2, -38.6, 0.25, z, MAT.steel, false);
}
// CDCLVC1102 PCI Clock Buffer + 33.33 MHz Osc
addBox(cb3tGroup, 4.4, 1.2, 3.4, -31.0, 0.7, -64.0, MAT.icPackage);
addBox(cb3tGroup, 3.4, 1.1, 2.6, -24.5, 0.65, -64.0, MAT.steel);
carrierParts.add(tagPickable(cb3tGroup, 'cb3t_bank'));

// ISA Bridge Array (3× 74HCT573 + 2× 74LVC4245 + 2× 74HC165/595)
const isaBridgeGroup = new THREE.Group();
const isaIcLabels = [
  ['74HCT573', 'ADDR LO', -41.5, 22],
  ['74HCT573', 'ADDR MI', -41.5, 34],
  ['74HCT573', 'ADDR HI', -41.5, 46],
  ['74LVC4245', 'DATA LO', -27.0, 26],
  ['74LVC4245', 'DATA HI', -27.0, 40],
  ['74HC165', 'IRQ SER', -41.5, 60],
  ['74HC595', 'DMA CTRL', -27.0, 56],
];
for (const [l1, l2, x, z] of isaIcLabels) {
  const mat = new THREE.MeshStandardMaterial({ map: makeChipTexture(l1, l2), roughness: 0.45 });
  const m = new THREE.Mesh(
    new THREE.BoxGeometry(6.0, 1.5, 8.2),
    [MAT.icPackage, MAT.icPackage, mat, MAT.icPackage, MAT.icPackage, MAT.icPackage]
  );
  m.position.set(x, 0.85, z);
  m.castShadow = true;
  isaBridgeGroup.add(m);
  addBox(isaBridgeGroup, 1.0, 0.4, 7.5, x - 3.4, 0.25, z, MAT.steel, false);
  addBox(isaBridgeGroup, 1.0, 0.4, 7.5, x + 3.4, 0.25, z, MAT.steel, false);
}
carrierParts.add(tagPickable(isaBridgeGroup, 'isa_bridge'));

// ATX 24-Pin Main Power Connector (J_ATX24)
const atxGroup = new THREE.Group();
addBox(atxGroup, 10.2, 13.0, 51.8, 101.0, 6.5, -10.0, MAT.blackPlastic);
addBox(atxGroup, 2.2, 8.0, 8.0, 106.5, 8.0, -10.0, MAT.blackPlastic); // latch
for (let i = 0; i < 12; i++) {
  const z = -33.1 + i * 4.2;
  addBox(atxGroup, 1.6, 1.5, 1.6, 98.8, 13.1, z, MAT.gold, false);
  addBox(atxGroup, 1.6, 1.5, 1.6, 103.2, 13.1, z, MAT.gold, false);
}
carrierParts.add(tagPickable(atxGroup, 'atx24'));

// LM79L05 -5V Sound Blaster Regulator (U30) + electrolytic filter caps
const regGroup = new THREE.Group();
const regMat = new THREE.MeshStandardMaterial({ map: makeChipTexture('LM79L05', '-5V SB16', '100mA'), roughness: 0.45 });
const regBody = new THREE.Mesh(
  new THREE.BoxGeometry(7.2, 2.6, 6.2),
  [MAT.icPackage, MAT.icPackage, regMat, MAT.icPackage, MAT.icPackage, MAT.icPackage]
);
regBody.position.set(86.0, 1.4, 18.0);
regGroup.add(regBody);
addBox(regGroup, 7.2, 0.6, 2.5, 86.0, 0.5, 14.0, MAT.steel); // heatsink tab
for (const dx of [-7, 7]) {
  const cap = new THREE.Mesh(new THREE.CylinderGeometry(2.6, 2.6, 6.0, 16), MAT.darkMetal);
  cap.position.set(86.0 + dx, 3.0, 18.0);
  regGroup.add(cap);
  const capTop = new THREE.Mesh(new THREE.CylinderGeometry(2.3, 2.3, 0.2, 16), MAT.steel);
  capTop.position.set(86.0 + dx, 6.05, 18.0);
  regGroup.add(capTop);
}
carrierParts.add(tagPickable(regGroup, 'lm79l05'));

// 4-Port USB 2.0 Hub IC (USB2514B) + 24 MHz crystal
const hubGroup = new THREE.Group();
const hubTop = new THREE.MeshStandardMaterial({ map: makeChipTexture('USB2514B', '4x USB2', 'QFN-36'), roughness: 0.42 });
const hubMesh = new THREE.Mesh(
  new THREE.BoxGeometry(7.0, 1.2, 7.0),
  [MAT.icPackage, MAT.icPackage, hubTop, MAT.icPackage, MAT.icPackage, MAT.icPackage]
);
hubMesh.position.set(16.0, 0.7, -60.0);
hubGroup.add(hubMesh);
addBox(hubGroup, 3.4, 1.0, 2.4, 24.0, 0.6, -60.0, MAT.steel);
carrierParts.add(tagPickable(hubGroup, 'usb_hub'));

// ES8388 Audio Codec (U33)
const codecGroup = new THREE.Group();
const codecTop = new THREE.MeshStandardMaterial({ map: makeChipTexture('ES8388', 'I2S CODEC', 'QFN-28'), roughness: 0.42 });
const codecMesh = new THREE.Mesh(
  new THREE.BoxGeometry(5.6, 1.1, 5.6),
  [MAT.icPackage, MAT.icPackage, codecTop, MAT.icPackage, MAT.icPackage, MAT.icPackage]
);
codecMesh.position.set(36.0, 0.65, -60.0);
codecGroup.add(codecMesh);
carrierParts.add(tagPickable(codecGroup, 'es8388'));

// LAN8720A RMII Ethernet PHY (U32) + 50 MHz osc
const ethPhyGroup = new THREE.Group();
const phyTop = new THREE.MeshStandardMaterial({ map: makeChipTexture('LAN8720A', 'RMII PHY', 'QFN-24'), roughness: 0.42 });
const phyMesh = new THREE.Mesh(
  new THREE.BoxGeometry(5.6, 1.1, 5.6),
  [MAT.icPackage, MAT.icPackage, phyTop, MAT.icPackage, MAT.icPackage, MAT.icPackage]
);
phyMesh.position.set(60.0, 0.65, -60.0);
ethPhyGroup.add(phyMesh);
addBox(ethPhyGroup, 3.4, 1.0, 2.6, 68.0, 0.6, -60.0, MAT.steel);
carrierParts.add(tagPickable(ethPhyGroup, 'lan8720a'));

// Pi Zero 2 W 2x20 GPIO Header on carrier
const piHdr = new THREE.Group();
addBox(piHdr, 51.0, 7.6, 5.2, BOARD.piZero.centerX, 3.8, BOARD.piZero.centerZ - 11.2, MAT.blackPlastic);
for (let i = 0; i < 20; i++) {
  const px = BOARD.piZero.centerX - 24.13 + i * 2.54;
  addBox(piHdr, 0.65, 1.4, 0.65, px, 8.2, BOARD.piZero.centerZ - 12.4, MAT.gold, false);
  addBox(piHdr, 0.65, 1.4, 0.65, px, 8.2, BOARD.piZero.centerZ - 10.0, MAT.gold, false);
}
carrierParts.add(tagPickable(piHdr, 'pi_zero'));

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

// Underside pin strips mating into U2/U4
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
addBox(somGroup, 5.2, 1.3, 6.0, -16.0, 1.45, -19.0, MAT.icPackage); // SPI Flash
addBox(somGroup, 3.6, 1.2, 2.8, -16.5, 1.4, 8.0, MAT.steel);        // 50 MHz Osc
// Shielded power inductors (MP8712 1.0V + 3x TPS563201)
for (let i = 0; i < 4; i++) {
  addBox(somGroup, 5.4, 3.2, 5.4, -15.0 + i * 9.5, 2.4, 29.0, MAT.darkMetal);
}
// User tactile key SW2 + User LEDs D5/D6
addBox(somGroup, 4.2, 2.2, 4.2, 18.0, 1.9, 29.0, MAT.steel);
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

// SOM J1 6-Pin JTAG Header
const somJ1Local = new THREE.Vector3(21.0, 4.2, -29.0);
addBox(somGroup, 3.2, 5.4, 15.6, somJ1Local.x, 3.4, somJ1Local.z, MAT.blackPlastic);

// Dynamic 6-Pin JTAG Ribbon Cable (carrier J_JTAG_SUP ↔ SOM J1)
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
  const archH = Math.max(p0.y, p3.y) + 12.0 + Math.abs(p3.y - p0.y) * 0.25;
  const p1 = new THREE.Vector3(p0.x + 2, archH, p0.z - 2);
  const p2 = new THREE.Vector3(p3.x + 4, archH, p3.z + 2);
  const curve = new THREE.CatmullRomCurve3([p0, p1, p2, p3]);

  // 6 parallel thin insulated conductors (Pin 1 = red stripe)
  for (let w = 0; w < 6; w++) {
    const zOff = (w - 2.5) * 2.1;
    const pts = curve.getPoints(20).map((v) => new THREE.Vector3(v.x, v.y, v.z + zOff));
    const subCurve = new THREE.CatmullRomCurve3(pts);
    const geom = new THREE.TubeGeometry(subCurve, 20, 0.78, 6, false);
    const wire = new THREE.Mesh(geom, w === 0 ? jtagStripeMat : jtagRibbonMat);
    wire.castShadow = true;
    wire.userData.componentId = 'jtag_ribbon';
    jtagRibbonGroup.add(wire);
  }
}
rebuildJtagRibbon(BOARD.som.standoffY);

// ============================================================================
// 4. Plug-in Raspberry Pi Zero 2 W Supervisor (65 × 30 mm)
// ============================================================================
const piGroup = new THREE.Group();
piGroup.position.set(BOARD.piZero.centerX, BOARD.piZero.standoffY, BOARD.piZero.centerZ);
scene.add(piGroup);

const piPcbMat = new THREE.MeshStandardMaterial({ color: 0x166534, metalness: 0.14, roughness: 0.45 });
addBox(piGroup, BOARD.piZero.width, BOARD.piZero.thickness, BOARD.piZero.depth, 0, 0, 0, piPcbMat);
// RP3A0-AU Silver SiP
const rpMat = new THREE.MeshStandardMaterial({
  map: makeChipTexture('RP3A0-AU', 'RPi Zero 2W', '4x A53', '#b8c4d4', '#1e293b'),
  metalness: 0.72,
  roughness: 0.28,
});
const rpSip = new THREE.Mesh(
  new THREE.BoxGeometry(14.0, 1.4, 14.0),
  [MAT.steel, MAT.steel, rpMat, MAT.steel, MAT.steel, MAT.steel]
);
rpSip.position.set(-4.0, 1.4, 2.0);
piGroup.add(rpSip);
// Wi-Fi RF Shield Can
addBox(piGroup, 11.5, 1.8, 10.5, 14.5, 1.6, 2.0, MAT.steel);
// Mini-HDMI & Dual micro-USB ports along front edge
addBox(piGroup, 11.0, 3.2, 6.8, -18.0, 2.2, 12.2, MAT.steel);
addBox(piGroup, 7.8, 2.6, 5.2, 2.0, 1.9, 12.5, MAT.steel);
addBox(piGroup, 7.8, 2.6, 5.2, 14.0, 1.9, 12.5, MAT.steel);
// 40-pin underside socket strip
addBox(piGroup, 51.0, 3.0, 5.2, 0, -2.0, -11.2, MAT.blackPlastic);
// Pi ACT LED
const piLedMat = new THREE.MeshStandardMaterial({ color: 0x22c55e, emissive: 0x22c55e, emissiveIntensity: 1.8 });
addBox(piGroup, 2.0, 0.8, 1.2, -26.0, 1.1, 8.0, piLedMat, false);
tagPickable(piGroup, 'pi_zero');

// ============================================================================
// 5. Three Expansion Slots at Exact 20.32 mm ATX Pitch + Removable Cards
// ============================================================================
// Slot 1: 32-bit 5V PCI Connector (J_PCI)
const pciSlotGroup = new THREE.Group();
addBox(pciSlotGroup, 7.6, 11.2, 84.8, BOARD.slotX.pci, 5.6, -30.0, MAT.creamPlastic);
addBox(pciSlotGroup, 2.4, 11.4, 80.0, BOARD.slotX.pci, 5.7, -30.0, MAT.blackPlastic, false); // card slot groove
addBox(pciSlotGroup, 2.6, 11.5, 2.4, BOARD.slotX.pci, 5.7, 0.5, MAT.creamPlastic, false); // 5V key bridge
carrierParts.add(tagPickable(pciSlotGroup, 'pci_slot'));

// Slot 2: 16-bit 98-Pin ISA Connector (J_ISA)
const isaSlotGroup = new THREE.Group();
addBox(isaSlotGroup, 8.4, 15.0, 86.0, BOARD.slotX.isa, 7.5, -40.0, MAT.blackPlastic); // 62-pin 8-bit
addBox(isaSlotGroup, 8.4, 15.0, 49.0, BOARD.slotX.isa, 7.5, 31.0, MAT.blackPlastic);  // 36-pin 16-bit
addBox(isaSlotGroup, 2.6, 15.2, 82.0, BOARD.slotX.isa, 7.6, -40.0, MAT.gold, false);
addBox(isaSlotGroup, 2.6, 15.2, 45.0, BOARD.slotX.isa, 7.6, 31.0, MAT.gold, false);
carrierParts.add(tagPickable(isaSlotGroup, 'isa_slot'));

// Slot 3: Keyed PCIe-x4 Diags Slot (J_DIAGS)
const diagsSlotGroup = new THREE.Group();
addBox(diagsSlotGroup, 7.8, 11.0, 39.0, BOARD.slotX.diags, 5.5, -46.0, MAT.cobaltPlastic);
addBox(diagsSlotGroup, 2.4, 11.2, 35.0, BOARD.slotX.diags, 5.6, -46.0, MAT.blackPlastic, false);
addBox(diagsSlotGroup, 2.6, 11.3, 2.0, BOARD.slotX.diags, 5.6, -54.0, MAT.cobaltPlastic, false); // PCIe key
carrierParts.add(tagPickable(diagsSlotGroup, 'diags_slot'));

// --- Removable Card 1: 3dfx Voodoo / Retro PCI Graphics Card ---
const pciCardGroup = new THREE.Group();
pciCardGroup.position.set(BOARD.slotX.pci, 11.0, 0);
scene.add(pciCardGroup);
{
  const pcbMat = new THREE.MeshStandardMaterial({ color: 0x0f4c45, metalness: 0.16, roughness: 0.44 });
  addBox(pciCardGroup, 1.6, 94.0, 154.0, 0, 47.0, -17.0, pcbMat);
  // Gold PCI edge finger tab
  addBox(pciCardGroup, 1.7, 7.0, 78.0, 0, -2.5, -30.0, MAT.gold);
  // Metal ATX rear bracket at Z = -95.25
  addBox(pciCardGroup, 18.0, 114.0, 1.4, 0, 50.0, BOARD.rearZ, MAT.steel);
  addBox(pciCardGroup, 18.0, 1.5, 11.0, 0, 107.0, BOARD.rearZ + 5.0, MAT.steel); // top mounting tab
  // VGA DE-15 connector on rear bracket
  addBox(pciCardGroup, 11.0, 30.0, 10.0, 0, 46.0, BOARD.rearZ - 3.5, new THREE.MeshStandardMaterial({ color: 0x1d4ed8, roughness: 0.45 }));
  // 3dfx SST-1 GPU + TMU chips (facing +X)
  const voodooMat = new THREE.MeshStandardMaterial({
    map: makeChipTexture('3dfx', 'Voodoo SST-1', 'FBI + TMU'),
    roughness: 0.4,
  });
  const gpu1 = new THREE.Mesh(
    new THREE.BoxGeometry(2.4, 24.0, 24.0),
    [voodooMat, MAT.icPackage, MAT.icPackage, MAT.icPackage, MAT.icPackage, MAT.icPackage]
  );
  gpu1.position.set(1.8, 52.0, -34.0);
  pciCardGroup.add(gpu1);
  const gpu2 = gpu1.clone();
  gpu2.position.set(1.8, 52.0, 4.0);
  pciCardGroup.add(gpu2);
  // 4× EDO DRAM chips
  for (let i = 0; i < 4; i++) {
    addBox(pciCardGroup, 1.8, 12.0, 16.0, 1.5, 22.0, -56.0 + i * 24.0, MAT.icPackage);
  }
}
tagPickable(pciCardGroup, 'pci_card');

// --- Removable Card 2: Sound Blaster 16 ISA Card ---
const isaCardGroup = new THREE.Group();
isaCardGroup.position.set(BOARD.slotX.isa, 14.5, 0);
scene.add(isaCardGroup);
{
  const sbPcbMat = new THREE.MeshStandardMaterial({ color: 0x12472d, metalness: 0.16, roughness: 0.46 });
  addBox(isaCardGroup, 1.6, 102.0, 166.0, 0, 51.0, -11.0, sbPcbMat);
  // Authentic 62-pin + 36-pin Gold ISA Edge Fingers
  addBox(isaCardGroup, 1.7, 9.0, 81.0, 0, -3.5, -40.0, MAT.gold);
  addBox(isaCardGroup, 1.7, 9.0, 44.0, 0, -3.5, 31.0, MAT.gold);
  // Metal Rear Bracket (Gameport DA-15 + 3x Audio Jacks + Volume Wheel)
  addBox(isaCardGroup, 18.0, 114.0, 1.4, 0, 47.0, BOARD.rearZ, MAT.steel);
  addBox(isaCardGroup, 18.0, 1.5, 11.0, 0, 104.0, BOARD.rearZ + 5.0, MAT.steel);
  addBox(isaCardGroup, 10.5, 34.0, 10.0, 0, 68.0, BOARD.rearZ - 3.5, MAT.gold); // DA-15 gameport
  for (let j = 0; j < 3; j++) {
    const jack = new THREE.Mesh(new THREE.CylinderGeometry(3.2, 3.2, 8.0, 14), MAT.darkMetal);
    jack.rotation.x = Math.PI / 2;
    jack.position.set(0, 22.0 + j * 11.5, BOARD.rearZ - 3.0);
    isaCardGroup.add(jack);
  }
  // Creative CT1741 DSP + Yamaha YMF262 OPL3 + CT1745A Mixer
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

  // Radial gold/black audio electrolytic caps
  const capBodyMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, metalness: 0.45, roughness: 0.3 });
  for (let c = 0; c < 6; c++) {
    const cap = new THREE.Mesh(new THREE.CylinderGeometry(3.1, 3.1, 7.5, 14), capBodyMat);
    cap.rotation.z = Math.PI / 2;
    cap.position.set(4.6, 20.0 + (c % 2) * 14.0, -76.0 + Math.floor(c / 2) * 10.0);
    isaCardGroup.add(cap);
  }
  // 40-pin IDE CD-ROM header
  addBox(isaCardGroup, 6.5, 8.6, 52.0, 3.8, 72.0, 42.0, MAT.blackPlastic);
}
tagPickable(isaCardGroup, 'isa_card');

// --- Removable Card 3: Add-In Hardware Diagnostics Card (100 × 95 mm) ---
const diagsCardGroup = new THREE.Group();
diagsCardGroup.position.set(BOARD.slotX.diags, 11.0, 0);
scene.add(diagsCardGroup);
{
  const diagsPcbMat = new THREE.MeshStandardMaterial({ color: 0x11151d, metalness: 0.22, roughness: 0.45 });
  // 100 mm along Z (-92 to +8), 95 mm tall along Y (0 to 95)
  addBox(diagsCardGroup, 1.6, BOARD.diagsCard.height, BOARD.diagsCard.length, 0, BOARD.diagsCard.height / 2, -42.0, diagsPcbMat);
  // Gold PCIe-x4 edge fingers
  addBox(diagsCardGroup, 1.7, 7.0, 34.0, 0, -2.5, -46.0, MAT.gold);

  // Brushed Aluminum Rear Bracket + Reset & Single-Step Tactile Buttons
  addBox(diagsCardGroup, 18.0, 114.0, 1.5, 0, 50.0, BOARD.rearZ, MAT.steel);
  addBox(diagsCardGroup, 18.0, 1.5, 11.0, 0, 107.0, BOARD.rearZ + 5.0, MAT.steel);
  // Red Reset button + Cyan Step button protruding out rear bracket (-Z)
  const rstBtn = new THREE.Mesh(new THREE.CylinderGeometry(2.6, 2.6, 5.0, 14), new THREE.MeshStandardMaterial({ color: 0xef4444, roughness: 0.35 }));
  rstBtn.rotation.x = Math.PI / 2;
  rstBtn.position.set(0, 62.0, BOARD.rearZ - 2.6);
  diagsCardGroup.add(rstBtn);
  const stepBtn = new THREE.Mesh(new THREE.CylinderGeometry(2.6, 2.6, 5.0, 14), new THREE.MeshStandardMaterial({ color: 0x38bdf8, roughness: 0.35 }));
  stepBtn.rotation.x = Math.PI / 2;
  stepBtn.position.set(0, 48.0, BOARD.rearZ - 2.6);
  diagsCardGroup.add(stepBtn);

  // Live 4-Digit 7-Segment POST Display (mounted on +X face for clear legibility)
  renderSevenSeg(state.postCode, true);
  const segDisplayMat = new THREE.MeshStandardMaterial({
    map: segTexture,
    emissive: 0xffffff,
    emissiveMap: segTexture,
    emissiveIntensity: 1.4,
    roughness: 0.2,
  });
  const segBox = new THREE.Mesh(
    new THREE.BoxGeometry(5.2, 18.0, 52.0),
    [segDisplayMat, MAT.blackPlastic, MAT.blackPlastic, MAT.blackPlastic, MAT.blackPlastic, MAT.blackPlastic]
  );
  segBox.position.set(3.2, 62.0, -44.0);
  diagsCardGroup.add(segBox);

  // 6× Glowing Power-Rail LEDs (+3.3V, +5V, +5VSB, +12V, -12V, -5V)
  const railColors = [
    { name: '+3.3V', col: 0x38bdf8 },
    { name: '+5V', col: 0x10b981 },
    { name: '+5VSB', col: 0xf59e0b },
    { name: '+12V', col: 0x22c55e },
    { name: '-12V', col: 0xa855f7 },
    { name: '-5V', col: 0x06b6d4 },
  ];
  railColors.forEach((r, idx) => {
    const lMat = new THREE.MeshStandardMaterial({
      color: r.col,
      emissive: r.col,
      emissiveIntensity: 2.0,
      roughness: 0.25,
    });
    const led = new THREE.Mesh(new THREE.CylinderGeometry(2.1, 2.1, 3.6, 12), lMat);
    led.rotation.z = Math.PI / 2;
    led.position.set(2.4, 34.0, -76.0 + idx * 12.5);
    diagsCardGroup.add(led);
    diagsRailLeds.push({ name: r.name, mat: lMat, col: r.col });
  });

  // 2× INA3221 Telemetry Sensors + Current Shunt Resistors
  const inaMat = new THREE.MeshStandardMaterial({ map: makeChipTexture('INA3221', '3-CH I2C', 'SENSE'), roughness: 0.4 });
  for (let i = 0; i < 2; i++) {
    const ina = new THREE.Mesh(
      new THREE.BoxGeometry(1.8, 7.5, 7.5),
      [inaMat, MAT.icPackage, MAT.icPackage, MAT.icPackage, MAT.icPackage, MAT.icPackage]
    );
    ina.position.set(1.6, 16.0, -64.0 + i * 24.0);
    diagsCardGroup.add(ina);
    addBox(diagsCardGroup, 1.6, 4.0, 7.0, 1.5, 16.0, -52.0 + i * 24.0, MAT.darkMetal); // 10mΩ shunt
  }

  // 2×20 Interleaved-GND Logic Analyzer Probe Header along top edge of Diags Card
  addBox(diagsCardGroup, 8.8, 9.0, 58.0, 0, BOARD.diagsCard.height + 4.5, -42.0, MAT.blackPlastic);
  for (let p = 0; p < 20; p++) {
    const pz = -66.1 + p * 2.54;
    addBox(diagsCardGroup, 0.7, 5.5, 0.7, -1.3, BOARD.diagsCard.height + 7.2, pz, MAT.gold, false);
    addBox(diagsCardGroup, 0.7, 5.5, 0.7, 1.3, BOARD.diagsCard.height + 7.2, pz, MAT.gold, false);
  }
}
tagPickable(diagsCardGroup, 'diags_card');

// ============================================================================
// 6. Full Rear I/O Panel (158.75 × 44.45 mm ATX Opening along Z = -95.25)
// ============================================================================
const rearIOGroup = new THREE.Group();
scene.add(rearIOGroup);

// Subtle brushed-steel ATX Rear I/O Bezel Frame (outline so ports stay clearly visible)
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

// 6.1 HDMI Type-A (J_HDMI) at X = -32
{
  const g = new THREE.Group();
  addBox(g, 15.2, 6.4, 11.4, -32.0, 3.4, BOARD.rearZ + 5.2, MAT.steel);
  addBox(g, 13.4, 4.2, 2.0, -32.0, 3.4, BOARD.rearZ - 0.1, MAT.blackPlastic, false);
  addBox(g, 10.6, 1.2, 2.4, -32.0, 3.4, BOARD.rearZ - 0.2, MAT.gold, false);
  rearIOGroup.add(tagPickable(g, 'rear_hdmi'));
}

// 6.2 Dual Stacked USB-A #1 (Keyboard + Mouse) & #2 (Mic + Camera)
function buildStackedUsb(xPos, compId) {
  const g = new THREE.Group();
  addBox(g, 14.6, 16.0, 17.0, xPos, 8.1, BOARD.rearZ + 8.0, MAT.steel);
  for (const yOff of [4.2, 12.0]) {
    addBox(g, 12.6, 5.2, 2.0, xPos, yOff, BOARD.rearZ - 0.2, MAT.blackPlastic, false);
    addBox(g, 11.2, 1.4, 2.5, xPos, yOff + 1.0, BOARD.rearZ - 0.3, new THREE.MeshStandardMaterial({ color: 0x0284c7, roughness: 0.4 }), false);
  }
  rearIOGroup.add(tagPickable(g, compId));
}
buildStackedUsb(-10.0, 'rear_usb12');
buildStackedUsb(9.0, 'rear_usb34');

// 6.3 2× 3.5 mm Audio Jacks (Pink Line/Mic IN + Lime Line OUT)
{
  const g = new THREE.Group();
  const audioSpecs = [
    { x: 28.0, col: 0xec4899 },
    { x: 40.0, col: 0x84cc16 },
  ];
  for (const a of audioSpecs) {
    addBox(g, 9.6, 11.0, 14.5, a.x, 5.6, BOARD.rearZ + 7.2, MAT.blackPlastic);
    const barrel = new THREE.Mesh(
      new THREE.CylinderGeometry(3.4, 3.4, 3.2, 16),
      new THREE.MeshStandardMaterial({ color: a.col, roughness: 0.35 })
    );
    barrel.rotation.x = Math.PI / 2;
    barrel.position.set(a.x, 5.6, BOARD.rearZ - 1.2);
    g.add(barrel);
    const hole = new THREE.Mesh(new THREE.CylinderGeometry(1.8, 1.8, 3.4, 12), MAT.blackPlastic);
    hole.rotation.x = Math.PI / 2;
    hole.position.set(a.x, 5.6, BOARD.rearZ - 1.3);
    g.add(hole);
  }
  rearIOGroup.add(tagPickable(g, 'rear_audio'));
}

// 6.4 RJ45 Ethernet MagJack (HR911105A) with Live Link & Activity LEDs
{
  const g = new THREE.Group();
  addBox(g, 16.4, 13.8, 21.5, 58.0, 7.0, BOARD.rearZ + 10.4, MAT.steel);
  addBox(g, 12.0, 8.6, 2.0, 58.0, 6.2, BOARD.rearZ - 0.1, MAT.blackPlastic, false);
  // Link (Green) & Activity (Amber) LEDs on top corners of RJ45 rear face
  const linkMat = new THREE.MeshStandardMaterial({ color: 0x22c55e, emissive: 0x22c55e, emissiveIntensity: 2.0 });
  const actMat = new THREE.MeshStandardMaterial({ color: 0xf59e0b, emissive: 0xf59e0b, emissiveIntensity: 1.5 });
  addBox(g, 2.4, 1.8, 1.2, 52.4, 12.0, BOARD.rearZ - 0.4, linkMat, false);
  addBox(g, 2.4, 1.8, 1.2, 63.6, 12.0, BOARD.rearZ - 0.4, actMat, false);
  rj45Leds.link = linkMat;
  rj45Leds.act = actMat;
  rearIOGroup.add(tagPickable(g, 'rear_rj45'));
}

// 6.5 Dual Rear microSD Slots (Personality SD + Disk SD) with Animated Card!
const persSdCardGroup = new THREE.Group();
let persSdCardMat = new THREE.MeshStandardMaterial({ color: 0xf59e0b, roughness: 0.4 });
{
  // Personality SD Cage (X = 78.0)
  const cage1 = new THREE.Group();
  addBox(cage1, 14.0, 2.4, 15.0, 78.0, 2.4, BOARD.rearZ + 7.2, MAT.steel);
  rearIOGroup.add(tagPickable(cage1, 'rear_sd_pers'));

  // Animated removable Personality microSD card
  persSdCardGroup.position.set(78.0, 2.3, BOARD.rearZ + 3.0);
  const cardMesh = new THREE.Mesh(new THREE.BoxGeometry(11.0, 1.0, 15.0), persSdCardMat);
  cardMesh.userData.componentId = 'rear_sd_pers';
  persSdCardGroup.add(cardMesh);
  // Subtle colored rear grip ridge
  const lip = new THREE.Mesh(new THREE.BoxGeometry(11.0, 1.4, 2.0), persSdCardMat);
  lip.position.set(0, 0.1, -7.2);
  lip.userData.componentId = 'rear_sd_pers';
  persSdCardGroup.add(lip);
  rearIOGroup.add(tagPickable(persSdCardGroup, 'rear_sd_pers'));

  // Disk SD Cage + Card (X = 94.0)
  const cage2 = new THREE.Group();
  addBox(cage2, 14.0, 2.4, 15.0, 94.0, 2.4, BOARD.rearZ + 7.2, MAT.steel);
  addBox(cage2, 11.0, 1.0, 15.0, 94.0, 2.3, BOARD.rearZ + 3.0, new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.45 }));
  rearIOGroup.add(tagPickable(cage2, 'rear_sd_disk'));
}

// 6.6 Rear USB-C Diags Port (J_USBC_DIAGS) at X = 108.0
{
  const g = new THREE.Group();
  addBox(g, 9.4, 3.8, 9.0, 108.0, 2.8, BOARD.rearZ + 4.2, MAT.steel);
  addBox(g, 8.2, 2.4, 1.6, 108.0, 2.8, BOARD.rearZ - 0.1, MAT.blackPlastic, false);
  // Glowing lime/cyan ring around USB-C Diags port so it stands out as interactive!
  const ringMat = new THREE.MeshStandardMaterial({ color: 0x84cc16, emissive: 0x84cc16, emissiveIntensity: 1.5 });
  addBox(g, 10.6, 0.9, 1.0, 108.0, 5.2, BOARD.rearZ - 0.1, ringMat, false);
  rearIOGroup.add(tagPickable(g, 'rear_usbc_diags'));
}

// 6.7 8× Rear Diagnostic LEDs (5VSB, PWR_OK, FPGA_DONE, ACT, PCI_ACT, ISA_ACT, SUP_OK, FAULT)
{
  const g = new THREE.Group();
  // Vertical light-pipe housing right above the microSD/USB-C block
  addBox(g, 41.0, 7.6, 8.0, 92.0, 13.5, BOARD.rearZ + 4.0, MAT.blackPlastic);
  const rearLedDefs = [
    { id: '5VSB', col: 0xf59e0b },
    { id: 'PWR_OK', col: 0x10b981 },
    { id: 'FPGA_DONE', col: 0x38bdf8 },
    { id: 'ACT', col: 0xfbbf24 },
    { id: 'PCI_ACT', col: 0x22c55e },
    { id: 'ISA_ACT', col: 0xa3e635 },
    { id: 'SUP_OK', col: 0x818cf8 },
    { id: 'FAULT', col: 0xef4444 },
  ];
  rearLedDefs.forEach((def, idx) => {
    const lMat = new THREE.MeshStandardMaterial({
      color: def.col,
      emissive: def.col,
      emissiveIntensity: def.id === 'FAULT' ? 0.08 : 2.0,
      roughness: 0.25,
    });
    const lens = new THREE.Mesh(new THREE.SphereGeometry(1.45, 12, 10), lMat);
    lens.position.set(74.8 + idx * 4.9, 13.5, BOARD.rearZ - 0.3);
    g.add(lens);
    rearLedMeshes.push({ id: def.id, mat: lMat, col: def.col });
  });
  rearIOGroup.add(tagPickable(g, 'rear_leds'));
}

// ============================================================================
// 7. Glowing 3D Signal Bus Overlays (5 Toggleable Animated Buses)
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

    // Travelling pulse bead along each trace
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

buildSignalBus(SIGNAL_BUSES[0], [
  // Shared AD[15:0] PCI+ISA
  [[u2X, 9.5, -24], [-22, 6.0, -24], [-41.5, 4.0, -24], [BOARD.slotX.pci, 12.0, -28]],
  [[u2X, 9.5, -10], [-22, 6.0, -10], [-41.5, 4.0, -10], [BOARD.slotX.pci, 12.0, -14]],
  [[-41.5, 4.0, 2], [-41.5, 4.5, 32], [-27.0, 4.5, 34], [BOARD.slotX.isa, 15.0, 24]],
  [[u2X, 9.5, 14], [-27.0, 5.0, 26], [BOARD.slotX.isa, 15.0, -22]],
]);

buildSignalBus(SIGNAL_BUSES[1], [
  // HDMI TMDS_33 (4 diff pairs from U4 Bank 34 to J_HDMI)
  [[u4X, 9.5, -34], [62, 7.0, -48], [62, 7.0, -76], [-32, 6.0, -76], [-32, 4.5, -90]],
  [[u4X, 9.5, -28], [66, 7.0, -44], [66, 7.0, -72], [-29, 6.0, -72], [-29, 4.5, -90]],
]);

buildSignalBus(SIGNAL_BUSES[2], [
  // Supervisor QSPI + JTAG J1 + 4x USB
  [[BOARD.piZero.centerX - 10, 12.0, BOARD.piZero.centerZ - 10], [64, 10.0, 22], [u4X, 9.5, 16]],
  [[BOARD.piZero.centerX - 18, 12.0, BOARD.piZero.centerZ - 12], [65, 9.0, -10], [jtagCarrierPos.x, 8.0, jtagCarrierPos.z]],
  [[BOARD.piZero.centerX - 24, 12.0, BOARD.piZero.centerZ - 4], [18, 6.0, 24], [16, 4.0, -60], [-10, 8.0, -88]],
  [[16, 4.0, -60], [9, 8.0, -88]],
  [[BOARD.piZero.centerX + 20, 12.0, BOARD.piZero.centerZ - 12], [108, 6.0, -40], [108, 4.0, -90]],
]);

buildSignalBus(SIGNAL_BUSES[3], [
  // Power Rails (+3.3/+5/±12/-5V)
  [[101, 13.0, -14], [78, 8.0, -14], [u4X, 11.0, -38]],
  [[101, 13.0, -4], [86, 6.0, 18], [BOARD.slotX.isa, 14.0, 26]],
  [[101, 13.0, -24], [20, 5.0, -52], [BOARD.slotX.pci, 11.0, -48]],
  [[101, 13.0, 6], [BOARD.piZero.centerX + 12, 11.0, BOARD.piZero.centerZ]],
]);

buildSignalBus(SIGNAL_BUSES[4], [
  // Diags Snoop Bus (0 extra pins)
  [[BOARD.slotX.pci, 11.5, -42], [BOARD.slotX.diags, 11.5, -44], [BOARD.slotX.diags, 34.0, -44]],
  [[BOARD.slotX.isa, 14.5, -48], [BOARD.slotX.diags, 12.0, -50]],
  [[jtagCarrierPos.x, 6.0, jtagCarrierPos.z], [0, 5.0, -76], [BOARD.slotX.diags, 11.5, -56]],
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
  document.getElementById('fb-badge').textContent = `HDMI CAP · ${p.short.toUpperCase()} @ ${p.mhz} MHz`;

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
  runBootSequence(PERSONALITIES[state.activePersonalityIdx], true);
});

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
  } else {
    setPostCode('----');
    document.getElementById('sd-state-text').textContent = 'ATX Standby (+5VSB only)';
    appendJtagLog('PS_ON# released -> Main rails OFF (Pi Zero 2 W alive on +5VSB)', 'log-warn');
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
    if (l.id === '5VSB' || l.id === 'SUP_OK') intensity = 2.0;
    else if (l.id === 'PWR_OK') intensity = pwr ? 2.1 : 0.05;
    else if (l.id === 'FPGA_DONE') intensity = pwr && !jtagBusy ? 2.2 : 0.06;
    else if (l.id === 'ACT') intensity = pwr ? (jtagBusy ? (Math.sin(elapsed * 42) > 0 ? 2.6 : 0.1) : (Math.sin(elapsed * 9) > 0.2 ? 2.0 : 0.2)) : 0.05;
    else if (l.id === 'PCI_ACT') intensity = pwr && state.cards.pci && Math.sin(elapsed * 14 + 1) > 0.4 ? 2.0 : 0.12;
    else if (l.id === 'ISA_ACT') intensity = pwr && state.cards.isa && Math.sin(elapsed * 11 + 2.4) > 0.35 ? 2.0 : 0.12;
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
