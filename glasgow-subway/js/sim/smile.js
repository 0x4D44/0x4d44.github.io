// A smile.  The people are baked meshes with no face bones and no morph targets of their own, but the full-detail faces do have lips: real geometry, a few
// hundred triangles round the mouth.  So a smile is made here as one morph target on the skin: the corners of the mouth go up, out and back, the cheeks lift
// a little, and the middle of the lips stays nearly where it was.  The shape is plain maths in units of the distance between the eyes (smileDelta), fitted to
// each face from where its eyes are; three.js blends it in on the GPU, on top of the skinning.  The far (LOD) model has no smile.
//
// What it is not: there are no teeth to show. It is a closed-mouth smile. (The lids narrow with it - people.js - and the normals are morphed with it, so the shading follows.)

export const SMILE = {
  mouthY: 1.17,    // the line of the mouth, below the line of the eyes, in eye-to-eye distances (used when the mouth cannot be found in the mesh)
  half: 0.40,      // half the width of the mouth
  sigma: 0.17,     // how far round a corner of the mouth the pull spreads
  up: 0.135, out: 0.07, back: 0.05,   // a corner's travel at a full smile: about 9 mm up, 4.5 out, 3 back on an adult (review 6: 7 mm up read as no smile at all past a metre)
  cheekX: 0.62, cheekY: 0.55, cheekS: 0.26, cheekUp: 0.05, cheekOut: 0.03,   // the cheek that the corner pushes up
};

/** How far a point of the face moves at a full smile. x: across from the middle of the face, y: up from the line of the mouth, both in eye-to-eye distances.
 *  half: half the width of this mouth. Returns [across, up, out of the face] in the same units; across is away from the middle on either side. */
export function smileDelta(x, y, half = SMILE.half) {
  const S = SMILE, sx = x < 0 ? -1 : 1, ax = Math.abs(x);
  const g = (cx, cy, s) => Math.exp(-((ax - cx) ** 2 + (y - cy) ** 2) / (2 * s * s));
  const c = g(half, 0, S.sigma), k = g(S.cheekX, S.cheekY, S.cheekS);
  // the lift runs along the whole line of the lips, a U from the middle to the corners (x^2), and only then falls away past them: a lift only at the corners bent
  // the lower lip into a V (review 16)
  const along = ax <= half ? (ax / half) ** 2 : Math.exp(-((ax - half) ** 2) / (2 * S.sigma * S.sigma)), u = along * Math.exp(-(y * y) / (2 * S.sigma * S.sigma));
  return [sx * S.out * c, S.up * u + S.cheekUp * k, -S.back * c + S.cheekOut * k];
}

export const JAW = {
  drop: 0.15, back: 0.05,       // the lower lip and chin's travel at a full open: about 9 mm down and 3 back on an adult (speech opens a few mm; a laugh or an "ah" ~1 cm)
  wide: 0.55, fade: 0.32,       // the jaw moves whole across this half-width of the face, then less toward the angle of the jaw
  chin: 1.0, neck: 0.35,        // ... whole down to this far below the mouth, then less under the chin and onto the neck
  corner: 0.5,                  // the corners of the mouth go this share of the way (the lips stretch round them)
  lift: 0.012,                  // the upper lip rises this little
};
/** How far a point of the face moves with the mouth open (the jaw dropped). x, y as smileDelta's; lower: the point is on the lower lip or below the mouth.
 *  Returns [across, up, out of the face]. */
export function openDelta(x, y, lower, half = SMILE.half) {
  const J = JAW, ax = Math.abs(x), sx = x < 0 ? -1 : 1;
  const across = ax < J.wide ? 1 : Math.exp(-((ax - J.wide) ** 2) / (2 * J.fade * J.fade));
  if (!lower) { const u = ax < half ? 1 - (ax / half) ** 2 : 0; return [0, J.lift * u * Math.exp(-(y * y) / (2 * 0.2 * 0.2)), 0]; }
  const down = y > -J.chin ? 1 : Math.exp(-((y + J.chin) ** 2) / (2 * J.neck * J.neck));
  const corner = 1 - (1 - J.corner) * Math.exp(-((ax - half) ** 2) / (2 * 0.12 * 0.12)) * Math.exp(-(y * y) / (2 * 0.2 * 0.2)), w = across * down * corner;
  return [-sx * 0.02 * w * Math.exp(-((ax - half) ** 2) / (2 * 0.15 * 0.15)), -J.drop * w, -J.back * w];
}
export const FROWN = {
  corner: 0.06,                 // the corners of the mouth pulled down (depressor anguli oris)
  browX: 0.3, browY: 0.45, browS: 0.22, browDown: 0.075, browIn: 0.05,   // the inner brows drawn down and together (corrugator), ~4.5 mm and 3 mm
  from: 0.12, to: 0.26,         // the brow's pull fades out below this (eye-to-eye distances above the line of the eyes): the lids are left alone
};
/** How far a point of the face moves at a full frown. x: across, yE: up from the line of the eyes (not the mouth), mouthY: how far the mouth is below the eyes.
 *  Returns [across, up, out of the face]. */
export function frownDelta(x, yE, mouthY = SMILE.mouthY, half = SMILE.half) {
  const F = FROWN, S = SMILE, sx = x < 0 ? -1 : 1, ax = Math.abs(x), y = yE + mouthY;
  const c = Math.exp(-((ax - half) ** 2 + y * y) / (2 * S.sigma * S.sigma)), g = Math.exp(-((ax - F.browX) ** 2 + (yE - F.browY) ** 2) / (2 * F.browS * F.browS));
  const lid = yE <= F.from ? 0 : yE >= F.to ? 1 : ((yE - F.from) / (F.to - F.from)) ** 2 * (3 - 2 * (yE - F.from) / (F.to - F.from)), b = g * lid;
  return [-sx * F.browIn * b * Math.min(1, ax / 0.12), -F.corner * c - F.browDown * b, 0.01 * b];
}

/** Where the mouth is, from the colour of the skin's picture at points of the lower face: pts = [{ x, y, r, g, b }] (x, y as smileDelta's x and y but with y measured
 *  from the line of the eyes; colours 0..255). Lips are redder than the skin round them. Returns { y, half } (the line of the mouth, half its width), or null when
 *  no lips can be told from the skin (then SMILE.mouthY and SMILE.half serve). */
export function findMouth(pts) {
  const red = (p) => (p.r - (p.g + p.b) / 2) / Math.max(30, p.r + p.g + p.b), R = pts.filter((p) => Math.abs(p.x) < 0.75 && p.y < -0.8 && p.y > -1.6); if (R.length < 12) return null;
  const all = R.map(red).sort((a, b) => a - b), base = all[Math.floor(all.length * 0.35)], top = all[Math.floor(all.length * 0.97)]; if (top - base < 0.03) return null;
  const lips = R.filter((p) => red(p) > base + 0.5 * (top - base) && Math.abs(p.x) < 0.6); if (lips.length < 4) return null;
  // the lips are one patch about the middle of the face: take the row with the most of them, and what joins on to it
  const ys = lips.map((p) => p.y).sort((a, b) => a - b), y0 = ys[Math.floor(ys.length / 2)], L = lips.filter((p) => Math.abs(p.y - y0) < 0.2); if (L.length < 4) return null;
  let y = 0; for (const p of L) y += p.y; y /= L.length;
  const xs = L.map((p) => Math.abs(p.x)).sort((a, b) => a - b), half = xs[Math.floor(xs.length * 0.85)];   // (not the furthest: a flushed cheek is red too)
  if (y > -1.0 || y < -1.5) return null;   // (above -1.0 it is the nose or the top of a full upper lip: woman_dress smiled with her top lip - review 6)
  return { y, half: Math.min(0.48, Math.max(0.32, half)) };
}

/** Give a character's skin the smile. rest: a clone of the character standing in its rest pose (its skin geometry is the one every clone shares).
 *  Returns { geo, moved, mouthY, found } or null (no eyes, no skin, no head). */
export function buildSmile(THREE, rest) {
  const T = THREE; let eye = null, skin = null, head = null;
  rest.updateMatrixWorld(true);
  rest.traverse((o) => { if (o.isSkinnedMesh && o.material) { const n = o.material.name || ''; if (/^eye_/.test(n)) eye = o; else if (/^skin_/.test(n)) skin = o; } if (o.isBone && /^head(_\d+)?$/.test(o.name) && !head) head = o; });
  if (!eye || !skin || !head) return null;
  const geo = skin.geometry; if (geo.morphAttributes.position && geo.userData.smile) return geo.userData.smile;
  if (geo.morphAttributes.position) return null;   // (morph targets of its own: not ours to add to)
  eye.skeleton.update(); skin.skeleton.update();
  const v = new T.Vector3(), ep = eye.geometry.attributes.position; let mx = 0; const E = [];
  for (let i = 0; i < ep.count; i++) { const p = eye.getVertexPosition(i, new T.Vector3()).applyMatrix4(eye.matrixWorld); E.push(p); mx += p.x; }
  if (E.length < 8) return null; mx /= E.length;
  const cen = [];
  for (const side of [-1, 1]) { const S = E.filter((p) => (p.x - mx) * side > 0); if (S.length < 4) return null; const c = new T.Vector3(); for (const p of S) c.add(p); cen.push(c.multiplyScalar(1 / S.length)); }
  const mid = cen[0].clone().add(cen[1]).multiplyScalar(0.5), d = cen[0].distanceTo(cen[1]), hw = new T.Vector3(); head.getWorldPosition(hw);
  if (!(d > 0.02 && d < 0.12)) return null;
  const fz = Math.sign(mid.z - hw.z) || 1;   // (as eyeRig: at rest the face looks along z, the way the eyes are from the head joint)
  // which vertices belong to the head, and where they are on the face
  const hi = skin.skeleton.bones.indexOf(head), si = geo.attributes.skinIndex, sw = geo.attributes.skinWeight, pos = geo.attributes.position; if (hi < 0 || !si || !sw) return null;
  const F = new Float32Array(pos.count * 3), on = new Uint8Array(pos.count), pts = [], uv = geo.attributes.uv, px = texels(skin.material);
  for (let i = 0; i < pos.count; i++) {
    let w = 0; for (let k = 0; k < 4; k++) if (si.getComponent(i, k) === hi) w += sw.getComponent(i, k);
    if (w < 0.6) continue;
    skin.getVertexPosition(i, v).applyMatrix4(skin.matrixWorld);
    const x = fz * (v.x - mid.x) / d, y = (v.y - mid.y) / d, z = fz * (v.z - mid.z) / d; if (z < -0.75) continue;   // (the back of the head is not the face)
    on[i] = 1; F[i * 3] = x; F[i * 3 + 1] = y; F[i * 3 + 2] = z;
    if (px && uv && z > -0.25 && y < -0.8 && y > -1.6 && Math.abs(x) < 0.75) { const c = px(uv.getX(i), uv.getY(i)); pts.push({ x, y, r: c[0], g: c[1], b: c[2] }); }
  }
  const found = findMouth(pts), mouthY = found ? -found.y : SMILE.mouthY, half = found ? found.half : SMILE.half;
  // a move in the world, as a move of the vertex before skinning: undo the head bone's transform (three: world = M * Bi * (bone * boneInverse) * B * v)
  const L = new T.Matrix4().copy(skin.matrixWorld).multiply(skin.bindMatrixInverse).multiply(head.matrixWorld).multiply(skin.skeleton.boneInverses[hi]).multiply(skin.bindMatrix);
  const inv = new T.Matrix3().setFromMatrix4(L).invert(), D = new Float32Array(pos.count * 3); let moved = 0;
  for (let i = 0; i < pos.count; i++) {
    if (!on[i]) continue; const m = smileDelta(F[i * 3], F[i * 3 + 1] + mouthY, half); if (Math.abs(m[0]) + Math.abs(m[1]) + Math.abs(m[2]) < 0.002) continue;
    v.set(fz * m[0] * d, m[1] * d, fz * m[2] * d).applyMatrix3(inv); D[i * 3] = v.x; D[i * 3 + 1] = v.y; D[i * 3 + 2] = v.z; moved++;
  }
  if (!moved) return null;
  // the open mouth and the frown, the same way (lower: below the line of the mouth - the slit between the lips)
  const O = new Float32Array(pos.count * 3), R = new Float32Array(pos.count * 3), put = (A, i, m) => { v.set(fz * m[0] * d, m[1] * d, fz * m[2] * d).applyMatrix3(inv); A[i * 3] = v.x; A[i * 3 + 1] = v.y; A[i * 3 + 2] = v.z; };
  for (let i = 0; i < pos.count; i++) { if (!on[i]) continue; const x = F[i * 3], yE = F[i * 3 + 1], y = yE + mouthY;
    const o = openDelta(x, y, y < 0, half); if (Math.abs(o[0]) + Math.abs(o[1]) + Math.abs(o[2]) >= 0.002) put(O, i, o);
    const f = frownDelta(x, yE, mouthY, half); if (Math.abs(f[0]) + Math.abs(f[1]) + Math.abs(f[2]) >= 0.002) put(R, i, f); }
  const a = new T.Float32BufferAttribute(D, 3); a.name = 'smile'; const ao = new T.Float32BufferAttribute(O, 3); ao.name = 'open'; const ar = new T.Float32BufferAttribute(R, 3); ar.name = 'frown';
  geo.morphAttributes.position = [a, ao, ar]; geo.morphTargetsRelative = true;
  // and the shading moves with it: the normals of the smiling face, less those of the face at rest, as a second morph (review 14: with the shading of the face at rest the
  // smile showed only on the side the light caught - a crease at one corner - and read as a one-sided smirk)
  const nm = [D, O, R].map((X) => smileNormals(T, geo, X) || new Float32Array(pos.count * 3)); geo.morphAttributes.normal = nm.map((X, k) => { const an = new T.Float32BufferAttribute(X, 3); an.name = ['smile', 'open', 'frown'][k]; return an; });
  // the brows (their own little mesh, on the head) go with the frown; the inside of the mouth (a dark hollow, and the upper teeth) is hung on the head behind the lips
  const brow = browMorph(T, rest, mid, d, fz, mouthY, half);
  const lip = { z: -1e9 }; for (let i = 0; i < pos.count; i++) if (on[i] && Math.abs(F[i * 3]) < 0.25 && Math.abs(F[i * 3 + 1] + mouthY) < 0.25) lip.z = Math.max(lip.z, F[i * 3 + 2]);
  const toHead = (cx, cy, cz, rx, ry, rz) => new T.Matrix4().copy(head.matrixWorld).invert().multiply(new T.Matrix4().compose(new T.Vector3(mid.x + fz * cx * d, mid.y + cy * d, mid.z + fz * cz * d), new T.Quaternion(), new T.Vector3(rx * d, ry * d, rz * d)));
  const mouth = lip.z > -1e8 ? { hollow: toHead(0, -mouthY - 0.05, lip.z - 0.6, 0.42, 0.3, 0.42), teeth: toHead(0, -mouthY + 0.1, lip.z - 0.34, 0.3, 0.085, 0.12), headName: head.name } : null;
  geo.userData.smile = { geo, moved, mouthY, half, found: !!found, d, brow, mouth };
  return geo.userData.smile;
}

/** the change in the vertex normals a move D (per vertex, in the geometry's own space) makes, both sets worked out the same way (from the faces), so that the seams cancel */
export function smileNormals(T, geo, D) {
  const pos = geo.attributes.position; if (!geo.index || !geo.attributes.normal) return null;
  const n = pos.count, P0 = new Float32Array(n * 3); for (let i = 0; i < n; i++) { P0[i * 3] = pos.getX(i); P0[i * 3 + 1] = pos.getY(i); P0[i * 3 + 2] = pos.getZ(i); }
  const norm = (P) => { const g = new T.BufferGeometry(); g.setIndex(geo.index); g.setAttribute('position', new T.BufferAttribute(P, 3)); g.computeVertexNormals(); return g.attributes.normal.array; };
  const N0 = norm(P0), N1 = norm(P0.map((x, j) => x + D[j])), out = new Float32Array(n * 3); let any = false;
  for (let j = 0; j < n * 3; j++) { const d = N1[j] - N0[j]; if (Math.abs(d) > 1e-4) { out[j] = d; any = true; } }
  return any ? out : null;
}

const PIX = new WeakMap();
/** a reader of a material's picture: (u, v) -> [r, g, b] (0..255), or null where there is no picture or no canvas to read it with */
function texels(mat) {
  const map = mat && mat.map, img = map && map.image; if (!img || typeof document === 'undefined') return null;
  let d = PIX.get(img);
  if (d === undefined) { d = null; try { const c = document.createElement('canvas'), w = c.width = Math.min(1024, img.width), h = c.height = Math.min(1024, img.height), g = c.getContext('2d', { willReadFrequently: true }); g.drawImage(img, 0, 0, w, h); d = { w, h, px: g.getImageData(0, 0, w, h).data }; } catch (e) { d = null; } PIX.set(img, d); }
  if (!d) return null;
  return (u, v) => { const x = Math.min(d.w - 1, Math.max(0, Math.floor((u - Math.floor(u)) * d.w))), vv = map.flipY ? 1 - v : v, y = Math.min(d.h - 1, Math.max(0, Math.floor((vv - Math.floor(vv)) * d.h))), i = (y * d.w + x) * 4; return [d.px[i], d.px[i + 1], d.px[i + 2]]; };
}

/** the frown's share for the brows' own mesh: one morph target on it (index 0), or null */
function browMorph(T, rest, mid, d, fz, mouthY, half) {
  let br = null, head = null; rest.traverse((o) => { if (!br && o.isSkinnedMesh && o.material && /^alpha_brows/.test(o.material.name || '')) br = o; if (o.isBone && /^head(_\d+)?$/.test(o.name) && !head) head = o; });
  if (!br || !head) return null; const geo = br.geometry; if (geo.morphAttributes.position) return geo.userData.frown ? geo : null;
  br.skeleton.update(); const pos = geo.attributes.position, v = new T.Vector3(), D = new Float32Array(pos.count * 3), hi = br.skeleton.bones.indexOf(head); if (hi < 0) return null;
  const L = new T.Matrix4().copy(br.matrixWorld).multiply(br.bindMatrixInverse).multiply(head.matrixWorld).multiply(br.skeleton.boneInverses[hi]).multiply(br.bindMatrix), inv = new T.Matrix3().setFromMatrix4(L).invert();
  let n = 0; for (let i = 0; i < pos.count; i++) { br.getVertexPosition(i, v).applyMatrix4(br.matrixWorld); const f = frownDelta(fz * (v.x - mid.x) / d, (v.y - mid.y) / d, mouthY, half); if (Math.abs(f[0]) + Math.abs(f[1]) < 1e-4) continue;
    v.set(fz * f[0] * d, f[1] * d, fz * f[2] * d).applyMatrix3(inv); D[i * 3] = v.x; D[i * 3 + 1] = v.y; D[i * 3 + 2] = v.z; n++; }
  if (!n) return null; const a = new T.Float32BufferAttribute(D, 3); a.name = 'frown'; geo.morphAttributes.position = [a]; geo.morphTargetsRelative = true; geo.userData.frown = true; return geo;
}

const MOUTH = new WeakMap();
/** the inside of the mouth for one clone: a dark hollow and the upper teeth, on its head bone, hidden while the mouth is shut. Returns { set(open) } or null. */
export function mouthParts(T, obj, rig) {
  if (!rig || !rig.mouth) return null; let head = null; obj.traverse((o) => { if (!head && o.isBone && o.name === rig.mouth.headName) head = o; }); if (!head) return null;
  let shared = MOUTH.get(T); if (!shared) { shared = { g: new T.SphereGeometry(1, 12, 8), hollow: new T.MeshStandardMaterial({ color: 0x2a0f0d, roughness: 1, metalness: 0 }), teeth: new T.MeshStandardMaterial({ color: 0xd9cfbd, roughness: 0.55, metalness: 0 }) }; shared.hollow.name = 'mouth_hollow'; shared.teeth.name = 'mouth_teeth'; MOUTH.set(T, shared); }
  const mk = (M, mat) => { const m = new T.Mesh(shared.g, mat); m.matrixAutoUpdate = false; m.matrix.copy(M); m.visible = false; m.castShadow = false; m.frustumCulled = false; head.add(m); return m; };
  const h = mk(rig.mouth.hollow, shared.hollow), t = mk(rig.mouth.teeth, shared.teeth);
  return { set(open) { const v = open > 0.02; if (h.visible !== v) { h.visible = v; t.visible = v; } }, parts: [h, t] };
}

/** the skin of a clone, ready to smile: its mesh, with morphTargetInfluences [smile, open, frown]; null if the character has no smile. Its brows' mesh, if they frown,
 *  is skin.userData.brow (morphTargetInfluences[0] the frown). */
export function smileMesh(obj, rig) {
  if (!rig) return null; let skin = null, brow = null;
  obj.traverse((o) => { if (!skin && o.isSkinnedMesh && o.material && /^skin_/.test(o.material.name || '') && o.geometry === rig.geo) skin = o; if (rig.brow && !brow && o.isMesh && o.geometry === rig.brow) brow = o; });
  if (!skin) return null;
  if (!skin.morphTargetInfluences || skin.morphTargetInfluences.length !== 3) skin.updateMorphTargets();
  skin.morphTargetInfluences.fill(0);
  if (brow) { if (!brow.morphTargetInfluences || brow.morphTargetInfluences.length !== 1) brow.updateMorphTargets(); brow.morphTargetInfluences[0] = 0; }
  skin.userData.brow = brow; return skin;
}
