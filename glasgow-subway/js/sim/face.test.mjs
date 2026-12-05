import * as THREE from '../../vendor/three/build/three.module.js';
import assert from 'node:assert/strict';
import test from 'node:test';
import { smoothHead, faceTerms, FACE } from './face.js';

// a "head": a unit sphere (UV seams and all), its top half on the bone 'head', the bottom half on 'neck_01'
function ball(seg = 10) {
  const g = new THREE.SphereGeometry(1, seg, Math.round(seg * 0.75)), P = g.attributes.position, n = P.count;
  const si = new Uint8Array(n * 4), sw = new Float32Array(n * 4);
  for (let i = 0; i < n; i++) { const y = P.getY(i); if (Math.abs(y) < 0.3) { si[i * 4] = 0; si[i * 4 + 1] = 1; sw[i * 4] = 0.6; sw[i * 4 + 1] = 0.4; } else { si[i * 4] = y > 0 ? 0 : 1; sw[i * 4] = 1; } }   // (a band round the middle on both, as a neck is)
  g.setAttribute('skinIndex', new THREE.BufferAttribute(si, 4)); g.setAttribute('skinWeight', new THREE.BufferAttribute(sw, 4));
  return { geometry: g, skeleton: { bones: [{ name: 'head' }, { name: 'neck_01' }] } };
}
const key = (P, i) => [P.getX(i), P.getY(i), P.getZ(i)].map((x) => Math.round(x * 1e5)).join(',');
function edgeUse(g) {   // how many triangles use each edge, by place; degenerate (pole) edges are skipped
  const P = g.attributes.position, I = g.index, m = new Map();
  for (let t = 0; t < I.count; t += 3) for (let e = 0; e < 3; e++) { const a = key(P, I.getX(t + e)), b = key(P, I.getX(t + (e + 1) % 3)); if (a === b) continue; const k = a < b ? a + '|' + b : b + '|' + a; m.set(k, (m.get(k) || 0) + 1); }
  return m;
}

test('smoothHead: the head is split, the rest meets it without a crack, and nothing outside the head moves', () => {
  const M = ball(), g = M.geometry, t0 = g.index.count / 3, before = edgeUse(g);
  assert.ok([...before.values()].every((c) => c === 2), 'the test sphere is closed');
  const n0 = g.attributes.position.count, P0 = g.attributes.position.array.slice();
  const add = smoothHead(THREE, M);
  assert.ok(add > t0 * 0.9, 'triangles added ' + add + ' of ' + t0);
  const after = edgeUse(g), bad = [...after.values()].filter((c) => c !== 2).length;
  assert.equal(bad, 0, 'edges not shared by exactly two triangles: ' + bad);
  for (let i = 0; i < n0 * 3; i++) assert.equal(g.attributes.position.array[i], P0[i]);   // the old vertices stay where they were
  assert.equal(smoothHead(THREE, M), 0, 'once only');
});

test('smoothHead: the new points lie on the curve, not on the flat chord', () => {
  const M = ball(8), g = M.geometry, n0 = g.attributes.position.count, P0 = g.attributes.position, I0 = g.index;
  // a flat midpoint of an edge of the head: how far inside the unit sphere it falls
  let flat = 0, f = 0; for (let t = 0; t < I0.count; t += 3) for (let e = 0; e < 3; e++) { const a = I0.getX(t + e), b = I0.getX(t + (e + 1) % 3); if (P0.getY(a) < 0.45 || P0.getY(b) < 0.45) continue; flat += 1 - Math.hypot((P0.getX(a) + P0.getX(b)) / 2, (P0.getY(a) + P0.getY(b)) / 2, (P0.getZ(a) + P0.getZ(b)) / 2); f++; }
  smoothHead(THREE, M);
  const P = g.attributes.position; let err = 0, k = 0;
  for (let i = n0; i < P.count; i++) { if (P.getY(i) < 0.45) continue; err += Math.abs(1 - Math.hypot(P.getX(i), P.getY(i), P.getZ(i))); k++; }
  const meanErr = err / k, meanFlat = flat / f;
  assert.ok(k > 20 && meanFlat > 0.02);
  assert.ok(meanErr < meanFlat * 0.45, 'off the sphere ' + meanErr.toFixed(4) + ' (a flat midpoint: ' + meanFlat.toFixed(4) + ')');
});

test('smoothHead: a new point between the head and the neck takes both their bones, and every weight set sums to one', () => {
  const M = ball(), g = M.geometry, n0 = g.attributes.position.count; smoothHead(THREE, M);
  const SI = g.attributes.skinIndex, SW = g.attributes.skinWeight; let mixed = 0;
  for (let i = n0; i < SI.count; i++) { let s = 0; const b = new Set(); for (let k = 0; k < 4; k++) { s += SW.getComponent(i, k); if (SW.getComponent(i, k) > 0) b.add(SI.getComponent(i, k)); } assert.ok(Math.abs(s - 1) < 1e-5, 'sum ' + s); if (b.size === 2) mixed++; }
  assert.ok(mixed > 0, 'some new points on the boundary carry both bones');
});

test('smoothHead: the triangles keep facing out', () => {
  const M = ball(), g = M.geometry; smoothHead(THREE, M);
  const P = g.attributes.position, I = g.index, a = new THREE.Vector3(), b = new THREE.Vector3(), c = new THREE.Vector3(); let wrong = 0;
  for (let t = 0; t < I.count; t += 3) { a.fromBufferAttribute(P, I.getX(t)); b.fromBufferAttribute(P, I.getX(t + 1)); c.fromBufferAttribute(P, I.getX(t + 2)); const nrm = b.clone().sub(a).cross(c.clone().sub(a)); if (nrm.lengthSq() < 1e-12) continue; if (nrm.dot(a.clone().add(b).add(c)) < 0) wrong++; }
  assert.equal(wrong, 0);
});

test('faceTerms: lips and ears flush, the nose and the lips shine, the back of the head has neither', () => {
  const lips = faceTerms(0, -1.17, 0.1), ear = faceTerms(1.25, -0.3, -1.0), cheek = faceTerms(0.8, -0.7, -0.3), nose = faceTerms(0, -0.75, 0.35), back = faceTerms(0, 0.2, -2.2), forehead = faceTerms(0, 1.0, -0.2);
  assert.ok(lips[0] > 0.45 && ear[0] > 0.35 && cheek[0] > 0.15 && cheek[0] < lips[0]);
  assert.ok(nose[1] > 0.6 && lips[1] > 0.5 && forehead[1] > 0.3 && cheek[1] < 0.2);
  assert.ok(back[0] < 0.02 && back[1] < 0.02);
});

test('smoothHead: interleaved attributes (a glTF\'s Int8 normals, padded to 4 bytes) keep their old values', () => {
  const M = ball(), g = M.geometry, N = g.attributes.normal, n0 = N.count, D = new Int8Array(n0 * 4);
  for (let i = 0; i < n0; i++) for (let k = 0; k < 3; k++) D[i * 4 + k] = Math.round(N.getComponent(i, k) * 127);
  g.setAttribute('normal', new THREE.InterleavedBufferAttribute(new THREE.InterleavedBuffer(D, 4), 3, 0, true));
  const before = []; for (let i = 0; i < n0; i++) before.push([0, 1, 2].map((k) => g.attributes.normal.getComponent(i, k)));
  smoothHead(THREE, M);
  const A = g.attributes.normal; for (let i = 0; i < n0; i++) for (let k = 0; k < 3; k++) assert.ok(Math.abs(A.getComponent(i, k) - before[i][k]) < 1e-6);
  for (let i = n0; i < A.count; i++) assert.ok(Math.abs(Math.hypot(A.getX(i), A.getY(i), A.getZ(i)) - 1) < 0.03, 'new normal unit');
});

test('smoothHead: byte weights (a glTF\'s) on the new points sum to exactly 255', () => {
  const M = ball(), g = M.geometry, W = g.attributes.skinWeight, n0 = W.count, B = new Uint8Array(n0 * 4);
  for (let i = 0; i < n0 * 4; i++) B[i] = Math.round(W.array[i] * 255);
  for (let i = 0; i < n0; i++) if (B[i * 4 + 1]) { B[i * 4] = 170; B[i * 4 + 1] = 85; }   // (thirds: the halves of two of them round apart)
  g.setAttribute('skinWeight', new THREE.BufferAttribute(B, 4, true)); smoothHead(THREE, M);
  const A = g.attributes.skinWeight.array; for (let i = n0; i < g.attributes.skinWeight.count; i++) assert.equal(A[i * 4] + A[i * 4 + 1] + A[i * 4 + 2] + A[i * 4 + 3], 255, 'point ' + i);
});
