// Per-car body distance LOD (ALM-BUG-FLU-00023): beyond BODY_LOD_DISTANCE metres from the camera,
// each car swaps its full near body meshes (`body-shell`, `body-detail`, `livery-decals`, `cab-glass`,
// and any near-only cab fittings) for one low-poly, livery-faithful `car-far` mesh (~70-120 tris)
// using the shared `plain()` vertex-colour material.
//
// Each car group `car-<i>` sits at local origin (0, 0, 0) with vertices in z in [car.start, car.end].
// Putting a plain THREE.LOD (`car-lod`) at (0, centerY, centerZ) and giving both level children the
// exact inverse translation (0, -centerY, -centerZ) measures camera distance from the car's geometric
// centre while keeping every near mesh's geometry and world transform identical to before, preserving
// native THREE.LOD.clone(true) and coupled-unit `part.position.z += unit.offset` shifts automatically.
import * as THREE from 'three';
import { Soup, col, plain } from './train-geom.ts';
import type { V3 } from './train-geom.ts';
import { SERVICE_LAMPS, lensLook } from './train.ts';
import type { LampLens, LampRecord, TrainLampMode } from './train.ts';

/** Beyond this distance from the camera (metres) a car body draws its low-poly `car-far` hull. `globalThis.__kxBodyLodDistance` overrides it at build time (Infinity: never). */
export const BODY_LOD_DISTANCE = 120;

export function bodyLodDistance(): number {
  const o = (globalThis as { __kxBodyLodDistance?: unknown }).__kxBodyLodDistance;
  return typeof o === 'number' && o >= 0 ? o : BODY_LOD_DISTANCE;
}

export interface FarWindowBand {
  readonly y0: number;
  readonly y1: number;
  readonly z0?: number;
  readonly z1?: number;
  readonly colour: number;
  /** 1 when the car's near passenger panes carry the warm night glow tag, 0 otherwise (e.g. ScotRail 158/170). */
  readonly emit: 0 | 1;
}

export interface FarRoofStrip {
  readonly top: number;
  readonly half: number;
  readonly z0: number;
  readonly z1: number;
  readonly colour: number;
}

export interface FarHullSpec {
  readonly start: number;
  readonly end: number;
  readonly endGap?: number;
  readonly half: number;
  readonly floor: number;
  readonly crown: number;
  readonly cab: 'front' | 'rear' | null;
  readonly noseLength?: number;
  readonly interiorCab?: boolean;
  readonly skirt: number;
  readonly lower: number;
  readonly upper: number;
  readonly roof: number;
  readonly cabFace?: number;
  readonly cabGlass?: number;
  /** Optional longitudinal body-side livery zones (fractions [0..1] along the non-nose body from car.start to car.end). */
  readonly zStops?: readonly { readonly t0: number; readonly t1: number; readonly colour: number }[];
  /** Present only when the car actually has passenger saloon windows; omitted on power cars (e.g. Class 43). */
  readonly windowBand?: FarWindowBand;
  readonly roofStrip?: FarRoofStrip;
}

function clamp(v: number, lo: number, hi: number): number {
  return Math.max(lo, Math.min(hi, v));
}

function measureNearBox(nearMeshes: readonly THREE.Object3D[]): THREE.Box3 {
  const box = new THREE.Box3();
  for (const obj of nearMeshes) {
    obj.traverse((o) => {
      const m = o as THREE.Mesh;
      if (!m.isMesh || !m.geometry) return;
      if (!m.geometry.boundingBox) m.geometry.computeBoundingBox();
      if (m.geometry.boundingBox && !m.geometry.boundingBox.isEmpty()) box.union(m.geometry.boundingBox);
    });
  }
  return box;
}

/**
 * Builds one per-car owned, livery-faithful far hull (~70-120 tris) strictly inside `nearBox` (when provided)
 * so attaching `car-lod` never expands a car's bounding box even while `car-far` is hidden.
 */
export function buildFarCarHull(spec: FarHullSpec, nearBox?: THREE.Box3): THREE.Mesh {
  const gap = spec.endGap ?? 0.15;
  const eps = 0.002;
  let z0 = spec.start + (spec.cab === 'front' ? 0.02 : gap);
  let z1 = spec.end - (spec.cab === 'rear' ? 0.02 : gap);
  let half = spec.half - eps;
  let floor = spec.floor;
  let crown = spec.crown;

  if (nearBox && !nearBox.isEmpty()) {
    z0 = clamp(z0, nearBox.min.z + eps, nearBox.max.z - 0.1);
    z1 = clamp(z1, z0 + 0.1, nearBox.max.z - eps);
    half = Math.min(half, Math.max(0.2, Math.min(-nearBox.min.x, nearBox.max.x) - eps));
    floor = Math.max(floor, nearBox.min.y + eps);
    crown = Math.min(crown, nearBox.max.y - eps);
  }
  if (crown <= floor + 0.3) crown = floor + 0.3;

  const totalLen = z1 - z0;
  const noseLen = spec.cab ? clamp(spec.noseLength ?? 1.8, 0.2, totalLen * 0.25) : 0;
  const bodyZ0 = spec.cab === 'front' ? z0 + noseLen : z0;
  const bodyZ1 = spec.cab === 'rear' ? z1 - noseLen : z1;

  const soup = new Soup();
  const sillY = clamp(floor + 0.32, floor + 0.05, crown - 0.5);
  const roofY = clamp(crown - 0.22, sillY + 0.2, crown - 0.05);

  // Underframe skirt
  soup.box(-half * 0.9, half * 0.9, floor, sillY, bodyZ0, bodyZ1, col(spec.skirt));

  const win = spec.windowBand;
  const winY0 = win ? clamp(win.y0, sillY + 0.05, roofY - 0.15) : sillY;
  const winY1 = win ? clamp(win.y1, winY0 + 0.1, roofY - 0.05) : roofY;

  // Bodyside: lower zone [sillY, lowerTop] (with optional zStops) and upper/window-band zone [lowerTop, roofY]
  const lowerTop = win ? winY0 : roofY;
  if (spec.zStops && spec.zStops.length > 0) {
    const span = bodyZ1 - bodyZ0;
    for (const seg of spec.zStops) {
      const a = bodyZ0 + clamp(seg.t0, 0, 1) * span;
      const b = bodyZ0 + clamp(seg.t1, 0, 1) * span;
      if (b > a + 0.01) soup.box(-half, half, sillY, lowerTop, a, b, col(seg.colour));
    }
  } else {
    soup.box(-half, half, sillY, lowerTop, bodyZ0, bodyZ1, col(spec.lower));
  }
  if (win && roofY > lowerTop + 0.01) {
    soup.box(-half, half, lowerTop, roofY, bodyZ0, bodyZ1, col(spec.upper));
  }

  // Separated passenger window bays on both flanks (avoids a solid neon-bar look at night; emit follows near glazing)
  if (win && winY1 > winY0 + 0.04) {
    const wz0 = clamp(win.z0 ?? bodyZ0 + 1.0, bodyZ0 + 0.4, bodyZ1 - 0.6);
    const wz1 = clamp(win.z1 ?? bodyZ1 - 1.0, wz0 + 0.4, bodyZ1 - 0.4);
    const span = wz1 - wz0;
    const bays = Math.max(2, Math.min(5, Math.round(span / 4.2)));
    const step = span / bays;
    const gapZ = Math.min(1.1, step * 0.32);
    const py0 = winY0 + 0.06;
    const py1 = winY1 - 0.06;
    const xOut = half + 0.0015;
    const winCol = col(win.colour);
    soup.emit = win.emit;
    for (let i = 0; i < bays; i++) {
      const a = wz0 + i * step + gapZ * 0.5;
      const b = wz0 + (i + 1) * step - gapZ * 0.5;
      if (b <= a + 0.1) continue;
      for (const sx of [-1, 1]) {
        const x = sx * xOut;
        const p0: V3 = [x, py0, a];
        const p1: V3 = [x, py0, b];
        const p2: V3 = [x, py1, b];
        const p3: V3 = [x, py1, a];
        soup.face(sx > 0 ? [p1, p0, p3, p2] : [p0, p1, p2, p3], [0, (py0 + py1) / 2, (a + b) / 2], winCol);
      }
    }
    soup.emit = 0;
  }

  // Roof slab
  soup.box(-half * 0.92, half * 0.92, roofY, crown, bodyZ0, bodyZ1, col(spec.roof));

  // Optional simplified roof equipment block, strictly inside nearBox.max.y
  if (spec.roofStrip) {
    const rs = spec.roofStrip;
    const maxY = nearBox && !nearBox.isEmpty() ? nearBox.max.y - eps : rs.top;
    const top = Math.min(rs.top, maxY);
    const rz0 = clamp(rs.z0, bodyZ0, bodyZ1 - 0.2);
    const rz1 = clamp(rs.z1, rz0 + 0.1, bodyZ1);
    const rh = Math.min(rs.half, half * 0.85);
    if (top > crown + 0.02 && rz1 > rz0 + 0.1) {
      soup.box(-rh, rh, crown, top, rz0, rz1, col(rs.colour));
    }
  }

  // Tapered cab nose wedge + stateful lamp lens quads (daylight and night)
  const lenses: LampLens[] = [];
  if (spec.cab && noseLen > 0.05) {
    const front = spec.cab === 'front';
    const zBase = front ? bodyZ0 : bodyZ1;
    const zTip = front ? z0 : z1;
    const outZ = front ? -1 : 1;
    const tipHalf = half * 0.72;
    const yBot0 = floor + 0.08;
    const yBot1 = floor + 0.18;
    const yMid1 = clamp(floor + 0.95, yBot1 + 0.25, roofY - 0.45);
    const yTop1 = clamp(roofY - 0.15, yMid1 + 0.2, crown - 0.15);
    const cabCol = col(spec.cabFace ?? spec.lower);
    const glassCol = col(spec.cabGlass ?? 0x161b22);
    const roofCol = col(spec.roof);
    const sideCol = col(spec.lower);

    // Tapered nose sides (quads from body junction to tip)
    for (const sx of [-1, 1]) {
      const p0: V3 = [sx * half, yBot0, zBase];
      const p1: V3 = [sx * tipHalf, yBot1, zTip];
      const p2: V3 = [sx * tipHalf, yTop1, zTip];
      const p3: V3 = [sx * half, crown, zBase];
      const quad: [V3, V3, V3, V3] = (sx * outZ < 0) ? [p0, p1, p2, p3] : [p1, p0, p3, p2];
      soup.face(quad, [0, (yBot0 + crown) / 2, (zBase + zTip) / 2], sideCol);
    }
    // Roof slope over cab
    const r0: V3 = [-half * 0.92, crown, zBase];
    const r1: V3 = [half * 0.92, crown, zBase];
    const r2: V3 = [tipHalf, yTop1, zTip];
    const r3: V3 = [-tipHalf, yTop1, zTip];
    soup.face(front ? [r0, r3, r2, r1] : [r0, r1, r2, r3], [0, floor, (zBase + zTip) / 2], roofCol);

    // Lower cab front face (yellow warning panel / operator nose face)
    const f0: V3 = [-tipHalf, yBot1, zTip];
    const f1: V3 = [tipHalf, yBot1, zTip];
    const f2: V3 = [tipHalf, yMid1, zTip];
    const f3: V3 = [-tipHalf, yMid1, zTip];
    soup.face(front ? [f1, f0, f3, f2] : [f0, f1, f2, f3], [0, yMid1, zBase], cabCol);

    // Upper cab front face (dark windscreen)
    const g0: V3 = [-tipHalf, yMid1, zTip];
    const g1: V3 = [tipHalf, yMid1, zTip];
    const g2: V3 = [tipHalf, yTop1, zTip];
    const g3: V3 = [-tipHalf, yTop1, zTip];
    soup.face(front ? [g1, g0, g3, g2] : [g0, g1, g2, g3], [0, yMid1, zBase], glassCol);

    // Stateful cab lamp lenses (two head + two tail quads, 2 mm proud of zTip, strictly inside nearBox)
    const zLens = zTip + outZ * 0.002;
    const zLensClamped = nearBox && !nearBox.isEmpty()
      ? clamp(zLens, nearBox.min.z + 0.0005, nearBox.max.z - 0.0005)
      : zLens;
    const lampY = clamp(yBot1 + (yMid1 - yBot1) * 0.5, yBot1 + 0.1, yMid1 - 0.1);
    const mode: TrainLampMode = spec.interiorCab ? 'off' : SERVICE_LAMPS[spec.cab];
    const addLens = (role: 'head' | 'tail', xCentre: number, hw: number, hh: number): void => {
      const look = lensLook(role, mode);
      soup.emit = look.glow;
      const v0 = soup.glow.length;
      const q0: V3 = [xCentre - hw, lampY - hh, zLensClamped];
      const q1: V3 = [xCentre + hw, lampY - hh, zLensClamped];
      const q2: V3 = [xCentre + hw, lampY + hh, zLensClamped];
      const q3: V3 = [xCentre - hw, lampY + hh, zLensClamped];
      soup.face(front ? [q1, q0, q3, q2] : [q0, q1, q2, q3], [0, lampY, zBase], col(look.hex));
      lenses.push({ role, v0, v1: soup.glow.length });
      soup.emit = 0;
    };
    for (const sx of [-1, 1]) {
      addLens('head', sx * tipHalf * 0.62, 0.12, 0.09);
      addLens('tail', sx * tipHalf * 0.38, 0.10, 0.08);
    }
  }

  const mesh = new THREE.Mesh(soup.build(), plain());
  mesh.name = 'car-far';
  mesh.userData.lod = 'far';
  mesh.visible = false;
  if (spec.cab && lenses.length > 0) {
    mesh.userData.lamps = { end: spec.cab, interior: Boolean(spec.interiorCab), lenses } satisfies LampRecord;
  }
  return mesh;
}

/**
 * Wraps `nearMeshes` and `farSpec` in a plain `THREE.LOD` named `car-lod` placed at the car's geometric
 * centre `(0, centerY, centerZ)`, with opposite child offsets `(0, -centerY, -centerZ)` so near meshes keep
 * exact local geometry and identity world transform relative to `carGroup`.
 */
export function attachCarBodyLod(
  carGroup: THREE.Group,
  nearMeshes: readonly THREE.Object3D[],
  farSpec: FarHullSpec,
): THREE.LOD {
  const nearBox = measureNearBox(nearMeshes);
  const farMesh = buildFarCarHull(farSpec, nearBox);

  const centerZ = (farSpec.start + farSpec.end) / 2;
  const centerY = (farSpec.floor + farSpec.crown) / 2;

  const lod = new THREE.LOD();
  lod.name = 'car-lod';
  lod.position.set(0, centerY, centerZ);

  const nearGroup = new THREE.Group();
  nearGroup.name = 'car-near';
  nearGroup.userData.lod = 'near';
  nearGroup.position.set(0, -centerY, -centerZ);
  for (const m of nearMeshes) nearGroup.add(m);

  farMesh.position.set(0, -centerY, -centerZ);
  farMesh.visible = false;

  lod.addLevel(nearGroup, 0);
  lod.addLevel(farMesh, bodyLodDistance());
  carGroup.add(lod);
  return lod;
}
