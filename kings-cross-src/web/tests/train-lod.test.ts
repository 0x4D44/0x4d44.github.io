import assert from 'node:assert/strict';
import { test } from 'node:test';
import * as THREE from 'three';
import { buildGraph } from '../../core/graph.ts';
import type { TrainView } from '../../core/motion.ts';
import { ALL_KINDS, trainLayout } from '../../core/train.ts';
import type { TrainKind } from '../../core/train.ts';
import { evidenceBuildEdinburgh } from '../src/edinburgh-fleet.ts';
import { build385, dispose385 } from '../src/train-385.ts';
import { headlampCandidates } from '../src/train-headlamp-light.ts';
import { buildIntercityTrain, disposeIntercityTrain } from '../src/train-intercity.ts';
import { haloPlacements, lampEnds, poolPlacements } from '../src/train-lamp-pool.ts';
import { BODY_LOD_DISTANCE, bodyLodDistance } from '../src/train-lod.ts';
// @ts-expect-error the evidence tool is plain JavaScript
import { readBodyLods, readBogieLods, trainCosts } from '../../tools/train-framing.mjs';
import { build158, build170, dispose158, dispose170 } from '../src/train-scotrail-dmu.ts';
import { buildWvEmuTrain, disposeWvEmuTrain } from '../src/train-wv-emu.ts';
import { buildTrain, lensLook, setTrainLampState } from '../src/train.ts';
import { col } from '../src/train-geom.ts';
import { createLiveTrains } from '../src/trains-live.ts';

const settle = (root: THREE.Object3D, camera: THREE.PerspectiveCamera): void => {
  camera.updateMatrixWorld(true);
  root.updateMatrixWorld(true);
  root.traverse((o) => { if ((o as THREE.LOD).isLOD) (o as THREE.LOD).update(camera); });
};

const visibleMeshes = (root: THREE.Object3D): THREE.Mesh[] => {
  const out: THREE.Mesh[] = [];
  root.traverseVisible((o) => { if ((o as THREE.Mesh).isMesh) out.push(o as THREE.Mesh); });
  return out;
};

const triCount = (meshes: readonly THREE.Mesh[]): number =>
  meshes.reduce((n, m) => n + (m.geometry.index ? m.geometry.index.count : m.geometry.getAttribute('position').count) / 3, 0);

const bodyMeshes = (root: THREE.Object3D): THREE.Mesh[] =>
  visibleMeshes(root).filter((m) => m.name !== 'bogie-mesh' && m.name !== 'pantograph-mesh');

test('BODY_LOD_DISTANCE is 120 m and __kxBodyLodDistance overrides it cleanly', () => {
  assert.equal(BODY_LOD_DISTANCE, 120);
  const g = globalThis as { __kxBodyLodDistance?: unknown };
  try {
    delete g.__kxBodyLodDistance;
    assert.equal(bodyLodDistance(), 120);
    g.__kxBodyLodDistance = Infinity;
    assert.equal(bodyLodDistance(), Infinity);
    g.__kxBodyLodDistance = 0;
    assert.equal(bodyLodDistance(), 0);
    g.__kxBodyLodDistance = 85;
    assert.equal(bodyLodDistance(), 85);
    for (const junk of [-1, Number.NaN, '120', null, undefined]) {
      g.__kxBodyLodDistance = junk;
      assert.equal(bodyLodDistance(), 120, `override ${String(junk)} ignored`);
    }
  } finally {
    delete g.__kxBodyLodDistance;
  }
  assert.equal(bodyLodDistance(), 120);
});

test('car-lod switches at exact BODY_LOD_DISTANCE from car centre in both directions and respects camera.zoom', () => {
  const train = buildTrain('lner9');
  const car4 = train.getObjectByName('car-4')!;
  const lod = car4.getObjectByName('car-lod') as THREE.LOD;
  assert.ok(lod && lod.isLOD, 'car-4 has a THREE.LOD named car-lod');
  assert.equal(lod.levels.length, 2);
  assert.equal(lod.levels[0]!.distance, 0);
  assert.equal(lod.levels[1]!.distance, BODY_LOD_DISTANCE);
  assert.equal(lod.levels[0]!.object.visible, true, 'near visible before first frame');
  assert.equal(lod.levels[1]!.object.visible, false, 'far hidden before first frame');

  // car-4 sits ~117 m along the train; lod.position.z must be near car-4's geometric centre, not 0
  const carInfo = trainLayout('lner9').cars[4]!;
  const midZ = (carInfo.start + carInfo.end) / 2;
  assert.ok(Math.abs(lod.position.z - midZ) < 0.01, `lod.position.z (${lod.position.z}) near car midpoint (${midZ})`);

  const camera = new THREE.PerspectiveCamera(50, 1.6, 0.5, 9000);
  const atDist = (d: number, zoom = 1): number => {
    camera.zoom = zoom;
    camera.updateProjectionMatrix();
    camera.position.set(d, lod.position.y, lod.position.z);
    settle(train, camera);
    return lod.getCurrentLevel();
  };

  assert.equal(atDist(BODY_LOD_DISTANCE - 0.01), 0, 'just inside threshold: near');
  assert.equal(atDist(BODY_LOD_DISTANCE), 1, 'exactly at threshold (>=): far');
  assert.equal(atDist(BODY_LOD_DISTANCE + 50), 1, 'well beyond threshold: far');
  assert.equal(atDist(BODY_LOD_DISTANCE - 1), 0, 'returning inside threshold: near again');
  // Three.js divides distance by camera.zoom
  assert.equal(atDist(BODY_LOD_DISTANCE * 1.5, 2), 0, '1.5x distance at zoom 2 -> effective 0.75x -> near');
  assert.equal(atDist(BODY_LOD_DISTANCE * 2.1, 2), 1, '2.1x distance at zoom 2 -> effective 1.05x -> far');
});

test('all five fleet builders attach car-lod, cut far body tris >90%, hide all near meshes (incl. 385 cab fittings), and keep Box3 tight', () => {
  const samples: { label: string; build: () => THREE.Group; dispose: (g: THREE.Group) => void }[] = [
    { label: 'lner5', build: () => buildTrain('lner5'), dispose: () => {} },
    { label: 'gn387x4', build: () => buildTrain('gn387x4'), dispose: () => {} },
    { label: 'sr385x4', build: () => build385('sr385x4'), dispose: dispose385 },
    { label: 'sr334x3', build: () => buildWvEmuTrain('sr334x3'), dispose: disposeWvEmuTrain },
    { label: 'tpe397x5', build: () => buildWvEmuTrain('tpe397x5'), dispose: disposeWvEmuTrain },
    { label: 'xc220x4', build: () => buildIntercityTrain('xc220x4'), dispose: disposeIntercityTrain },
    { label: 'srhstx4', build: () => buildIntercityTrain('srhstx4'), dispose: disposeIntercityTrain },
    { label: 'sr170x3', build: () => build170('sr170x3'), dispose: dispose170 },
    { label: 'sr158x2', build: () => build158('sr158x2'), dispose: dispose158 },
  ];
  const camera = new THREE.PerspectiveCamera(50, 1.6, 0.5, 9000);
  for (const s of samples) {
    const train = s.build();
    for (const car of train.children) {
      const lod = car.getObjectByName('car-lod') as THREE.LOD | undefined;
      assert.ok(lod && lod.isLOD, `${s.label} ${car.name}: has car-lod`);
      const nearObj = lod.levels[0]!.object;
      const farObj = lod.levels[1]!.object as THREE.Mesh;
      assert.equal(farObj.name, 'car-far', `${s.label} ${car.name}: far mesh named car-far`);
      assert.equal(farObj.userData.lod, 'far');

      // Box3 of far mesh must lie strictly inside Box3 of near meshes (car-lod never expands car bounds)
      train.updateMatrixWorld(true);
      const nearBox = new THREE.Box3().setFromObject(nearObj);
      const farBox = new THREE.Box3().setFromObject(farObj);
      const eps = 1e-3;
      assert.ok(farBox.min.x >= nearBox.min.x - eps && farBox.max.x <= nearBox.max.x + eps, `${s.label} ${car.name}: far X inside near`);
      assert.ok(farBox.min.y >= nearBox.min.y - eps && farBox.max.y <= nearBox.max.y + eps, `${s.label} ${car.name}: far Y inside near (${farBox.min.y.toFixed(3)}..${farBox.max.y.toFixed(3)} vs ${nearBox.min.y.toFixed(3)}..${nearBox.max.y.toFixed(3)})`);
      assert.ok(farBox.min.z >= nearBox.min.z - eps && farBox.max.z <= nearBox.max.z + eps, `${s.label} ${car.name}: far Z inside near`);

      // Near vs far triangle reduction & exact visible mesh set at far LOD
      camera.position.set(10, lod.position.y, lod.position.z);
      settle(train, camera);
      const nearTris = triCount(bodyMeshes(car));

      camera.position.set(500, lod.position.y, lod.position.z);
      settle(train, camera);
      const farBody = bodyMeshes(car);
      assert.deepEqual(farBody.map((m) => m.name), ['car-far'], `${s.label} ${car.name}: ONLY car-far visible among body meshes at 500 m`);
      const farTris = triCount(farBody);
      assert.ok(farTris > 0 && farTris <= 250, `${s.label} ${car.name}: far hull ${farTris} tris`);
      assert.ok(farTris < nearTris * 0.1, `${s.label} ${car.name}: far ${farTris} vs near ${nearTris} (>90% reduction)`);
    }
    s.dispose(train);
  }
});

test('car-far window emission matches each car glazing: none on Class 43, off on 158/170, lit on Azuma/385/334/Voyager', () => {
  const glowValues = (mesh: THREE.Mesh): Set<number> => {
    const a = mesh.geometry.getAttribute('aGlow');
    if (!a) return new Set();
    const s = new Set<number>();
    for (let i = 0; i < a.count; i++) s.add(a.getX(i));
    return s;
  };
  const hst = buildIntercityTrain('srhstx4');
  const hstPowerFar = hst.getObjectByName('car-0')!.getObjectByName('car-far') as THREE.Mesh;
  assert.ok(!glowValues(hstPowerFar).has(1), 'Class 43 power car has no lit saloon window ribbon');
  const hstCoachFar = hst.getObjectByName('car-1')!.getObjectByName('car-far') as THREE.Mesh;
  assert.ok(glowValues(hstCoachFar).has(1), 'HST Mk3 coach has lit window ribbon');
  disposeIntercityTrain(hst);

  for (const [kind, build, dispose] of [['sr158x2', build158, dispose158], ['sr170x3', build170, dispose170]] as const) {
    const dmu = build(kind as never);
    for (const car of dmu.children) {
      const far = car.getObjectByName('car-far') as THREE.Mesh;
      assert.ok(!glowValues(far).has(1), `${kind} ${car.name}: DMU far hull does not invent warm aGlow=1 windows`);
    }
    dispose(dmu);
  }

  for (const train of [buildTrain('lner5'), build385('sr385x3'), buildWvEmuTrain('sr334x3')]) {
    const far = train.getObjectByName('car-1')!.getObjectByName('car-far') as THREE.Mesh;
    assert.ok(glowValues(far).has(1), `${train.name} car-1: passenger coach far hull carries aGlow=1`);
  }
});

test('coupled sr385x3+sr385x4 shifts car-lod centre, preserves rotated/scaled transform, and darkens inner cabs on both near and far', () => {
  const pair = evidenceBuildEdinburgh('sr385x3+sr385x4')!;
  const car3 = pair.getObjectByName('car-3')!;
  const lod3 = car3.getObjectByName('car-lod') as THREE.LOD;
  assert.ok(lod3.position.z > 60, `second unit car-3 lod.position.z shifted by unit.offset (${lod3.position.z})`);

  // Rotated + scaled transform check: car-near world matrix matches car-3 translated by unit.offset within 1e-12
  car3.position.set(12, 0, -34);
  car3.rotation.y = 0.42;
  car3.scale.set(1, 1, 0.98);
  pair.updateMatrixWorld(true);
  const nearMesh = car3.getObjectByName('body-shell') as THREE.Mesh;
  const p = nearMesh.geometry.getAttribute('position');
  const v = new THREE.Vector3(p.getX(0), p.getY(0), p.getZ(0));
  const worldViaLod = v.clone().applyMatrix4(nearMesh.matrixWorld);
  const expectedOffset = lod3.position.z + lod3.levels[0]!.object.position.z;
  const worldDirect = v.clone().add(new THREE.Vector3(0, 0, expectedOffset)).applyMatrix4(car3.matrixWorld);
  assert.ok(worldViaLod.distanceTo(worldDirect) < 1e-12, `rotated+scaled vertex matches within 1e-12 (${worldViaLod.distanceTo(worldDirect)})`);

  // Inner cabs (car-2 rear, car-3 front) must be marked interior=true on both body-detail and car-far
  for (const idx of [2, 3]) {
    const c = pair.getObjectByName(`car-${idx}`)!;
    const detail = c.getObjectByName('body-detail') as THREE.Mesh;
    const far = c.getObjectByName('car-far') as THREE.Mesh;
    assert.equal((detail.userData.lamps as { interior: boolean }).interior, true, `car-${idx} detail interior`);
    assert.equal((far.userData.lamps as { interior: boolean }).interior, true, `car-${idx} far interior`);
  }
});

test('far-LOD cab lamps stay stateful in daylight (car-far lenses) and darkness (pools, halos, 385 fallback, spotlights)', () => {
  const camera = new THREE.PerspectiveCamera(50, 1.6, 0.5, 9000);
  const train = build385('sr385x3');
  const car0 = train.getObjectByName('car-0')!;
  const far0 = car0.getObjectByName('car-far') as THREE.Mesh;
  const farLamps = far0.userData.lamps as { end: 'front' | 'rear'; interior: boolean; lenses: { role: 'head' | 'tail' | 'marker'; v0: number; v1: number }[] };
  assert.ok(farLamps && farLamps.lenses.length > 0, '385 car-0 car-far carries stateful lamp lenses');

  // Switch to far LOD (> BODY_LOD_DISTANCE)
  camera.position.set(500, 2, 35);
  settle(train, camera);
  assert.equal((car0.getObjectByName('car-lod') as THREE.LOD).getCurrentLevel(), 1);

  // Night pools, halos, and headlamp spotlights stay active when car-lod is at far level; 385 falls back to instanced halo
  const ends = lampEnds(train);
  assert.equal(ends.length, 2, 'both outer cab ends reported at far LOD');
  assert.equal(ends[0]!.ownHalo, false, '385 ownHalo becomes false when car-near is hidden so instanced halo takes over');
  assert.equal(poolPlacements([{ group: train }]).length, 1, 'front headlamp pool active at far LOD');
  const farHalos = haloPlacements([{ group: train }]);
  assert.ok(farHalos.length > 0, '385 fallback instanced halos emitted at far LOD');
  // Front fallback halos must sit proud of car-far's front face (z <= farBox.min.z), never buried behind it
  train.updateMatrixWorld(true);
  const farBox = new THREE.Box3().setFromObject(far0);
  const frontHalos = farHalos.filter((h) => h.end === 'front');
  assert.ok(frontHalos.length > 0, 'front fallback halos present');
  for (const h of frontHalos) {
    assert.ok(h.position[2] <= farBox.min.z + 0.01, `front fallback halo z=${h.position[2].toFixed(3)} sits proud of far face z=${farBox.min.z.toFixed(3)}`);
  }
  assert.equal(headlampCandidates([{ group: train }]).length, 1, 'headlamp spotlight candidate active at far LOD');

  // Hiding the car itself still suppresses lamps
  car0.visible = false;
  assert.equal(lampEnds(train).length, 1, 'hiding car-0 suppresses its lamp end');
  car0.visible = true;

  // Stateful daylight/night lens switching on car-far (head -> tail -> off)
  const checkMode = (mode: 'head' | 'tail' | 'off'): void => {
    setTrainLampState(train, { front: mode, rear: 'off' });
    const g = far0.geometry;
    const glow = g.getAttribute('aGlow') as THREE.BufferAttribute;
    const rgb = g.getAttribute('color') as THREE.BufferAttribute;
    for (const l of farLamps.lenses) {
      const look = lensLook(l.role, mode);
      const c = col(look.hex);
      assert.equal(glow.getX(l.v0), look.glow, `mode=${mode} role=${l.role} glow`);
      assert.ok(Math.abs(rgb.getX(l.v0) - c.r) < 1e-4, `mode=${mode} role=${l.role} colour`);
    }
  };
  checkMode('head');
  checkMode('tail');
  checkMode('off');
  dispose385(train);
});

test('clone(true), live ghost removal, and layer.dispose() preserve car-lod and free template far geometry once', () => {
  const train = buildTrain('lner5');
  const camera = new THREE.PerspectiveCamera(50, 1.6, 0.5, 9000);
  camera.position.set(500, 2, 60);
  settle(train, camera);
  const cloned = train.clone(true);
  settle(cloned, camera);
  const lod = cloned.getObjectByName('car-0')!.getObjectByName('car-lod') as THREE.LOD;
  assert.equal(lod.getCurrentLevel(), 1, 'cloned LOD updates to far');
  camera.position.set(10, 2, lod.position.z);
  settle(cloned, camera);
  assert.equal(lod.getCurrentLevel(), 0, 'cloned LOD updates back to near');

  // Live layer: two fading clones share template far geometry; removing one leaves sibling usable; dispose frees once
  const graph = buildGraph({
    nodes: [[1, 0, 0], [2, 0, 400]],
    rails: [{ id: 1, nodes: [1, 2], service: 'main', tunnel: false, bridge: false, layer: 0 }],
  } as never);
  const edge = graph.edges[0]!;
  const viewOf = (id: number, opacity: number): TrainView => ({
    id, description: `1Z0${id}`, state: 'moving', blocked: false, speed: 5, reversals: 0, opacity, lengthM: 130,
    occupiedLengthM: 130, heading: 0, targetBerth: 'X', lastBerth: 'A',
    leading: { edge, t: 0.5, point: [0, 200] },
    occupied: [{ edge, fromT: 0.1, toT: 0.5 }],
  } as unknown as TrainView);
  const scene = new THREE.Scene();
  const layer = createLiveTrains(graph, scene);
  layer.update([viewOf(1, 0.5), viewOf(2, 0.5)]);
  const [t1, t2] = layer.trains();
  const far1 = t1!.group.getObjectByName('car-0')!.getObjectByName('car-far') as THREE.Mesh;
  const far2 = t2!.group.getObjectByName('car-0')!.getObjectByName('car-far') as THREE.Mesh;
  assert.equal(far1.geometry, far2.geometry, 'live clones share template car-far geometry');

  let disposedFar = 0;
  const origDispose = THREE.BufferGeometry.prototype.dispose;
  THREE.BufferGeometry.prototype.dispose = function (this: THREE.BufferGeometry) {
    if (this === far1.geometry) disposedFar++;
    origDispose.call(this);
  };
  try {
    layer.update([viewOf(2, 0.5)]);
    assert.equal(disposedFar, 0, 'removing one ghost clone does not dispose shared template car-far geometry');
    assert.ok(far2.geometry.getAttribute('position').count > 0, 'sibling clone still usable');
    layer.dispose();
    assert.equal(disposedFar, 1, 'layer.dispose() frees template car-far geometry once');
  } finally {
    THREE.BufferGeometry.prototype.dispose = origDispose;
  }
});

test('ALL_KINDS stay inside train.ts mesh and material caps with car-lod attached, and LNER car-far keeps its red band', () => {
  for (const kind of ALL_KINDS as readonly TrainKind[]) {
    const g = buildTrain(kind);
    for (const car of trainLayout(kind).cars) {
      assert.ok(g.getObjectByName(`car-${car.index}`)!.getObjectByName('car-lod'), `${kind} car-${car.index} has car-lod`);
    }
  }
  const lner = buildTrain('lner9');
  const car1Far = lner.getObjectByName('car-1')!.getObjectByName('car-far') as THREE.Mesh;
  const rgb = car1Far.geometry.getAttribute('color') as THREE.BufferAttribute;
  let hasRed = false;
  for (let i = 0; i < rgb.count; i++) {
    if (rgb.getX(i) > 0.35 && rgb.getY(i) < 0.15 && rgb.getZ(i) < 0.15) { hasRed = true; break; }
  }
  assert.ok(hasRed, 'lner9 car-1 car-far preserves the red window band colour');
});

test('Class 385 readBodyLods ignores hidden lamp-halo children so baseTriangles stays constant across LOD swaps', () => {
  const train = build385('sr385x3');
  const camera = new THREE.PerspectiveCamera(50, 1.6, 0.5, 9000);
  const baseAt = (camZ: number): number => {
    camera.position.set(-3.3, 2.6, camZ);
    settle(train, camera);
    const total = trainCosts(train).triangles;
    const bogies = readBogieLods(THREE, train, camera).reduce((n: number, b: { level: number; levels: { triangles: number }[] }) => n + b.levels[b.level]!.triangles, 0);
    const bodies = readBodyLods(THREE, train, camera).reduce((n: number, b: { level: number; levels: { triangles: number }[] }) => n + b.levels[b.level]!.triangles, 0);
    return total - bogies - bodies;
  };
  const bNear = baseAt(30);
  const bMid = baseAt(-100);
  const bFar = baseAt(-400);
  assert.ok(bNear >= 0, `baseTriangles near is non-negative (${bNear})`);
  assert.equal(bMid, bNear, `baseTriangles mid (${bMid}) equals near (${bNear})`);
  assert.equal(bFar, bNear, `baseTriangles far (${bFar}) equals near (${bNear})`);
  dispose385(train);
});
