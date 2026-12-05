// Faces, closer to real (user: "faces don't look very natural - can we have some more realistic faces?"). The full-detail heads are MakeHuman bodies cut down to a few
// hundred triangles a head, with one skin texture for the whole body (about 200 px across the face) and no normal or roughness maps. What can be done at load time:
//   smoothHead  - the head's triangles split in four, each new point set on the curved surface the vertex normals describe (Phong tessellation: Boubekeur & Alexa,
//                 "Phong Tessellation", SIGGRAPH Asia 2008), so the jaw, the nose and the cheeks have round outlines and not facets. Triangles beside the head are split
//                 in two or three to meet the new points, so no crack opens. Every attribute is carried: the bone weights of a new point are its two ends' merged.
//   faceDetail  - per vertex, three numbers the skin shader reads (people.js _skinShader, attribute aFace):
//                   x: cavity - how far the surface dips below its neighbours (eye sockets, nostrils, the corners of the mouth, the folds of the ear), which a real face
//                      shades with its own occlusion of the light
//                   y: flush - the blood under thin skin: ears, nose, lips, a little on the cheeks
//                   z: shine - the oilier, smoother skin of the forehead, the nose and the lips (the T-zone), which takes a tighter highlight
// Measurements are in eye-to-eye distances (d) from the point between the eyes, as smile.js and bodyfit.js fitScalp measure the face.

export const FACE = {
  alpha: 0.75,     // Phong tessellation's shape factor (0 = flat midpoints, 1 = the full curve); 3/4 is the paper's choice
  minHead: 0.5,    // a triangle is the head's if each corner is at least this much on the head bone
  maxLift: 0.3,
  liftFrom: [-0.3, -0.6],   // only below the eyes (eye-distance units): the forehead, brows and lids carry hair, brow and lash cards just over them, which a lifted skin came through    // a new point moves off the flat edge by at most this much of the edge's length (a sharp crease - the lips' line - would bulge)
  cavity: [0.04, 0.32],  // the dip (in mean edge lengths) where the cavity term starts, and where it is full
  cavityMax: 0.55,
};

const smooth = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
const blob = (x, c, r) => { const q = (x - c) / r; return Math.exp(-q * q); };

function headBone(mesh) { return mesh.skeleton ? mesh.skeleton.bones.findIndex((b) => /^head(_\d+)?$/.test(b.name)) : -1; }
function headWeights(g, hi) {
  const SI = g.attributes.skinIndex, SW = g.attributes.skinWeight, n = g.attributes.position.count, w = new Float32Array(n);
  if (!SI || !SW || hi < 0) return w;
  for (let i = 0; i < n; i++) { let s = 0; for (let k = 0; k < 4; k++) if (SI.getComponent(i, k) === hi) s += SW.getComponent(i, k); w[i] = s; }
  return w;
}
/** vertices at one place share one id (the mesh is split at its UV seams and hard edges); returns { id, count } */
function weld(P, eps = 2e-5) {
  // (a number for a key, not a string: within +-2 m - a body in its own space - each axis takes 2e5 + 1 steps, and three of them fit in a double exactly)
  const n = P.count, id = new Int32Array(n), map = new Map(), R = 1e5, D = 2 * R + 1; let k = 0;
  for (let i = 0; i < n; i++) { const key = (Math.round(P.getX(i) / eps) + R) * D * D + (Math.round(P.getY(i) / eps) + R) * D + (Math.round(P.getZ(i) / eps) + R); let v = map.get(key); if (v === undefined) map.set(key, v = k++); id[i] = v; }
  return { id, count: k };
}
/** one normal per place: the mean of the normals of the vertices there */
function weldedNormals(g, W) {
  const N = g.attributes.normal, P = g.attributes.position, out = new Float32Array(W.count * 3);
  if (N) for (let i = 0; i < P.count; i++) { const w = W.id[i] * 3; out[w] += N.getX(i); out[w + 1] += N.getY(i); out[w + 2] += N.getZ(i); }
  for (let w = 0; w < W.count; w++) { const l = Math.hypot(out[w * 3], out[w * 3 + 1], out[w * 3 + 2]) || 1; out[w * 3] /= l; out[w * 3 + 1] /= l; out[w * 3 + 2] /= l; }
  return out;
}

/** Smooth the head of a skinned mesh (in place: the geometry is shared by every clone). Returns the number of triangles added (0 if there was nothing to do). */
export function smoothHead(T, mesh, o = {}) {   // o.eyes: the eye mesh, to keep the lift below the eyes (FACE.liftFrom)
  const S = Object.assign({}, FACE, o), g = mesh.geometry;
  if (!g || !g.index || g.userData.headSmooth !== undefined || (g.morphAttributes.position && g.morphAttributes.position.length)) return 0;
  g.userData.headSmooth = 0;
  const hi = headBone(mesh); if (hi < 0) return 0;
  const P = g.attributes.position, I = g.index, n0 = P.count, hw = headWeights(g, hi), W = weld(P), WN = weldedNormals(g, W);
  // how much of the lift a new point takes: below the eyes, not on the ears (thin folds, which a lift turned inside out), and fading out where the head blends into the neck
  // (a lifted head meeting an unlifted neck made a ridge along the jaw)
  const F = o.eyes ? eyeFrame(o.eyes.geometry, g, hw) : null;
  const liftAt = (m, ha) => { let k = smooth(S.minHead, 0.95, ha); if (!F) return k; const x = m[0] - F.mid[0], z = m[2] - F.mid[2], sx = Math.abs(x * F.f[1] - z * F.f[0]) / F.d, w = (x * F.f[0] + z * F.f[1]) / F.d;
    return k * smooth(-S.liftFrom[0], -S.liftFrom[1], -(m[1] - F.mid[1]) / F.d) * (1 - smooth(0.85, 1.0, sx) * smooth(-0.4, -0.7, w)); };
  // the edges to split: every edge of a head triangle, by place (so the triangle across a UV seam splits the same edge)
  const ek = (a, b) => { const x = W.id[a], y = W.id[b]; return x < y ? x * W.count + y : y * W.count + x; };
  const cut = new Set();
  for (let t = 0; t < I.count; t += 3) { const a = I.getX(t), b = I.getX(t + 1), c = I.getX(t + 2); if (hw[a] >= S.minHead && hw[b] >= S.minHead && hw[c] >= S.minHead) { cut.add(ek(a, b)); cut.add(ek(b, c)); cut.add(ek(c, a)); } }
  if (!cut.size) return 0;
  // a new vertex per split edge per pair of vertex indices (the two sides of a seam keep their own UVs; their positions come out the same)
  const mids = new Map(), newPairs = [];
  const mid = (a, b) => { const k = a < b ? a * n0 + b : b * n0 + a; let v = mids.get(k); if (v === undefined) { v = n0 + newPairs.length / 2; mids.set(k, v); newPairs.push(a, b); } return v; };
  const out = [];
  for (let t = 0; t < I.count; t += 3) {
    let v = [I.getX(t), I.getX(t + 1), I.getX(t + 2)];
    let s = [cut.has(ek(v[0], v[1])), cut.has(ek(v[1], v[2])), cut.has(ek(v[2], v[0]))];
    const ns = s[0] + s[1] + s[2];
    if (!ns) { out.push(v[0], v[1], v[2]); continue; }
    if (ns === 3) { const ab = mid(v[0], v[1]), bc = mid(v[1], v[2]), ca = mid(v[2], v[0]); out.push(v[0], ab, ca, ab, v[1], bc, ca, bc, v[2], ab, bc, ca); continue; }
    // turn the triangle so that its first edge is split, and (with two) the second too: the winding is kept
    for (let r = 0; r < 3 && !(s[0] && (ns === 1 || s[1])); r++) { v = [v[1], v[2], v[0]]; s = [s[1], s[2], s[0]]; }
    const [a, b, c] = v, ab = mid(a, b);
    if (ns === 1) out.push(a, ab, c, ab, b, c);
    else { const bc = mid(b, c); out.push(ab, b, bc, a, ab, bc, a, bc, c); }
  }
  const add = newPairs.length / 2, n = n0 + add;
  // the new vertices' attributes (the merged bone weights are written last, into the new skinWeight)
  const wts = [];
  for (const name of Object.keys(g.attributes)) {
    const A = g.attributes[name], sz = A.itemSize, arr = new A.array.constructor(n * sz);
    if (A.isInterleavedBufferAttribute) { const D = A.data.array, st = A.data.stride; for (let i = 0; i < n0; i++) for (let k = 0; k < sz; k++) arr[i * sz + k] = D[i * st + A.offset + k]; }   // (a glTF's Int8 normals are padded to 4 bytes, so interleaved)
    else arr.set(A.array.subarray(0, n0 * sz));
    const B = new T.BufferAttribute(arr, sz, A.normalized);
    for (let j = 0; j < add; j++) {
      const a = newPairs[j * 2], b = newPairs[j * 2 + 1], i = n0 + j;
      if (name === 'position') {
        const wa = W.id[a] * 3, wb = W.id[b] * 3, p0 = [P.getX(a), P.getY(a), P.getZ(a)], p1 = [P.getX(b), P.getY(b), P.getZ(b)], m = [0, 1, 2].map((k) => (p0[k] + p1[k]) / 2);
        const na = [WN[wa], WN[wa + 1], WN[wa + 2]], nb = [WN[wb], WN[wb + 1], WN[wb + 2]];
        const da = (m[0] - p0[0]) * na[0] + (m[1] - p0[1]) * na[1] + (m[2] - p0[2]) * na[2], db = (m[0] - p1[0]) * nb[0] + (m[1] - p1[1]) * nb[1] + (m[2] - p1[2]) * nb[2];
        const q = [0, 1, 2].map((k) => ((m[k] - na[k] * da) + (m[k] - nb[k] * db)) / 2);
        let off = [0, 1, 2].map((k) => S.alpha * (q[k] - m[k])); const L = Math.hypot(p1[0] - p0[0], p1[1] - p0[1], p1[2] - p0[2]), ol = Math.hypot(off[0], off[1], off[2]);
        if (ol > S.maxLift * L) off = off.map((x) => x * S.maxLift * L / ol);
        const lf = liftAt(m, Math.min(hw[a], hw[b])); off = off.map((x) => x * lf);
        // outward only: in a hollow (the fold beside the nose) the curve dips in, and the mouth's inside, which lies just under it, came through red (an old man's smile lines)
        const nx = na[0] + nb[0], ny = na[1] + nb[1], nz = na[2] + nb[2], nl = Math.hypot(nx, ny, nz) || 1, dn = (off[0] * nx + off[1] * ny + off[2] * nz) / nl;
        if (dn < 0) off = [off[0] - dn * nx / nl, off[1] - dn * ny / nl, off[2] - dn * nz / nl];
        B.setXYZ(i, m[0] + off[0], m[1] + off[1], m[2] + off[2]);
      } else if (name === 'normal') {
        const wa = W.id[a] * 3, wb = W.id[b] * 3; let x = WN[wa] + WN[wb], y = WN[wa + 1] + WN[wb + 1], z = WN[wa + 2] + WN[wb + 2]; const l = Math.hypot(x, y, z) || 1; B.setXYZ(i, x / l, y / l, z / l);
      } else if (name === 'skinIndex' || name === 'skinWeight') {
        if (name === 'skinWeight') continue;   // (both written with skinIndex)
        const SI = g.attributes.skinIndex, SW = g.attributes.skinWeight, m = new Map();
        for (const e of [a, b]) for (let k = 0; k < 4; k++) { const w = SW.getComponent(e, k) / 2; if (w > 0) m.set(SI.getComponent(e, k), (m.get(SI.getComponent(e, k)) || 0) + w); }
        const top = [...m.entries()].sort((x, y) => y[1] - x[1]).slice(0, 4), tot = top.reduce((s_, x) => s_ + x[1], 0) || 1;
        for (let k = 0; k < 4; k++) { B.setComponent(i, k, top[k] ? top[k][0] : 0); }
        wts.push([i, top.map((x) => x[1] / tot)]);
      } else for (let k = 0; k < sz; k++) B.setComponent(i, k, (A.getComponent(a, k) + A.getComponent(b, k)) / 2);
    }
    g.setAttribute(name, B);
  }
  if (g.attributes.skinWeight) {
    const SW = g.attributes.skinWeight, arr = SW.array, q = SW.normalized && !(arr instanceof Float32Array) ? (arr instanceof Uint8Array ? 255 : 65535) : 0;
    for (const [i, w] of wts) {
      if (!q) { for (let k = 0; k < 4; k++) arr[i * 4 + k] = w[k] || 0; continue; }
      // stored as integers, they must still sum to exactly one: three.js does not renormalise, and a set short by a step skinned the point toward the world's origin -
      // millimetres at head height, which opened cracks and ridges (the largest weight takes the remainder)
      const v = [0, 1, 2, 3].map((k) => Math.round((w[k] || 0) * q)); v[0] += q - (v[0] + v[1] + v[2] + v[3]); for (let k = 0; k < 4; k++) arr[i * 4 + k] = v[k];
    }
  }
  const IA = n > 65535 ? new Uint32Array(out) : new Uint16Array(out); g.setIndex(new T.BufferAttribute(IA, 1));
  if (g.userData.origIndex) g.userData.origIndex = g.index.clone();   // (the index before the fits trim it, kept by tools/people_view.html: this runs before any trim)
  g.computeBoundingSphere(); g.computeBoundingBox && g.computeBoundingBox();
  g.userData.headSmooth = out.length / 3 - I.count / 3;
  return g.userData.headSmooth;
}

/** the eyes of a person (an eye mesh's vertices), as fitScalp reads them: { mid: [x, y, z], d, f: [fx, fz] } in the skin's geometry space, or null */
export function eyeFrame(eyeGeo, skinGeo, hw) {
  const E = eyeGeo.attributes.position; let mx = 0; for (let i = 0; i < E.count; i++) mx += E.getX(i); mx /= E.count || 1;
  const c = [[0, 0, 0, 0], [0, 0, 0, 0]]; for (let i = 0; i < E.count; i++) { const k = E.getX(i) < mx ? 0 : 1; c[k][0] += E.getX(i); c[k][1] += E.getY(i); c[k][2] += E.getZ(i); c[k][3]++; }
  if (c[0][3] < 3 || c[1][3] < 3) return null; for (const k of c) { k[0] /= k[3]; k[1] /= k[3]; k[2] /= k[3]; }
  const d = Math.hypot(c[0][0] - c[1][0], c[0][1] - c[1][1], c[0][2] - c[1][2]); if (!(d > 0.02 && d < 0.12)) return null;
  const mid = [(c[0][0] + c[1][0]) / 2, (c[0][1] + c[1][1]) / 2, (c[0][2] + c[1][2]) / 2];
  // forward: from the middle of the head (the head-weighted skin) to the eyes
  const P = skinGeo.attributes.position; let hx = 0, hz = 0, hn = 0; for (let i = 0; i < P.count; i++) if (hw[i] > 0.8) { hx += P.getX(i); hz += P.getZ(i); hn++; }
  if (!hn) return null; let fx = mid[0] - hx / hn, fz = mid[2] - hz / hn; const fl = Math.hypot(fx, fz) || 1; fx /= fl; fz /= fl;
  return { mid, d, f: [fx, fz] };
}

/** the face's place-terms (flush, shine) at a point of the face in eye-distance units: s across (either side), u up from the eyes, w forward of them; mouthY below the eyes */
export function faceTerms(s, u, w, mouthY = 1.17) {
  const as = Math.abs(s);
  const ears = smooth(1.02, 1.3, as) * blob(u, -0.35, 0.75) * blob(w, -1.0, 0.7);
  const nose = blob(s, 0, 0.3) * blob(u, -0.72, 0.42) * smooth(-0.25, 0.25, w);
  const lips = blob(s, 0, 0.48) * blob(u, -mouthY, 0.2) * smooth(-0.45, -0.05, w);
  const cheeks = blob(as, 0.78, 0.3) * blob(u, -0.72, 0.32) * smooth(-0.7, -0.2, w);
  const brow = blob(s, 0, 0.75) * blob(u, 0.95, 0.42) * smooth(-0.6, -0.1, w);
  const chin = blob(s, 0, 0.42) * blob(u, -mouthY - 0.62, 0.25) * smooth(-0.6, -0.2, w);
  const flush = Math.min(1, 0.55 * ears + 0.38 * nose + 0.6 * lips + 0.24 * cheeks);
  const shine = Math.min(1, 0.45 * brow + 0.8 * nose + 0.7 * lips + 0.3 * chin);
  return [flush, shine];
}

/** aFace (cavity, flush, shine) for the skin's vertices: head only (the rest is 0, as is any mesh without it). Writes the attribute; returns how many vertices carry any. */
export function faceDetail(T, mesh, eyeMesh, o = {}) {
  const S = Object.assign({}, FACE, o), g = mesh.geometry; if (!g || g.attributes.aFace) return 0;
  const hi = headBone(mesh); if (hi < 0) return 0;
  const P = g.attributes.position, n = P.count, hw = headWeights(g, hi), F = eyeMesh && eyeFrame(eyeMesh.geometry, g, hw); if (!F) return 0;
  const W = weld(P), WN = weldedNormals(g, W), I = g.index;
  // cavity: the mean of a place's neighbours, against the place, along its normal - in units of the mean edge length there
  const sum = new Float32Array(W.count * 3), cnt = new Float32Array(W.count), el = new Float32Array(W.count), wp = new Float32Array(W.count * 3), seen = new Set();
  for (let i = 0; i < n; i++) { const w = W.id[i] * 3; wp[w] = P.getX(i); wp[w + 1] = P.getY(i); wp[w + 2] = P.getZ(i); }
  const arr = I.array || I;
  for (let t = 0; t + 2 < arr.length; t += 3) for (let e = 0; e < 3; e++) {
    const a = W.id[arr[t + e]], b = W.id[arr[t + (e + 1) % 3]]; if (a === b) continue; const k = a < b ? a * W.count + b : b * W.count + a; if (seen.has(k)) continue; seen.add(k);
    const L = Math.hypot(wp[a * 3] - wp[b * 3], wp[a * 3 + 1] - wp[b * 3 + 1], wp[a * 3 + 2] - wp[b * 3 + 2]);
    for (const [x, y] of [[a, b], [b, a]]) { sum[x * 3] += wp[y * 3]; sum[x * 3 + 1] += wp[y * 3 + 1]; sum[x * 3 + 2] += wp[y * 3 + 2]; cnt[x]++; el[x] += L; }
  }
  const cav = new Float32Array(W.count);
  for (let w = 0; w < W.count; w++) { if (cnt[w] < 3) continue; const L = el[w] / cnt[w] || 1; const dx = sum[w * 3] / cnt[w] - wp[w * 3], dy = sum[w * 3 + 1] / cnt[w] - wp[w * 3 + 1], dz = sum[w * 3 + 2] / cnt[w] - wp[w * 3 + 2];
    cav[w] = (dx * WN[w * 3] + dy * WN[w * 3 + 1] + dz * WN[w * 3 + 2]) / L; }
  const A = new Float32Array(n * 3); let k = 0; const [mx, my, mz] = F.mid, d = F.d, [fx, fz] = F.f;
  for (let i = 0; i < n; i++) {
    const h = Math.min(1, Math.max(0, (hw[i] - 0.3) / 0.4)); if (h <= 0) continue;
    const x = P.getX(i) - mx, y = P.getY(i) - my, z = P.getZ(i) - mz, s = (x * fz - z * fx) / d, u = y / d, w = (x * fx + z * fz) / d;
    const c = S.cavityMax * smooth(S.cavity[0], S.cavity[1], cav[W.id[i]]), [fl, sh] = faceTerms(s, u, w);
    A[i * 3] = c * h; A[i * 3 + 1] = fl * h; A[i * 3 + 2] = sh * h; if (A[i * 3] + A[i * 3 + 1] + A[i * 3 + 2] > 0.02) k++;
  }
  g.setAttribute('aFace', new T.BufferAttribute(A, 3));
  return k;
}

/** a tiling bump texture of skin: pores (small soft pits) over a faint fine grain. size px square, drawn once. null where there is no canvas (Node). */
export function poreCanvas(size = 256, seed = 7) {
  if (typeof document === 'undefined') return null;
  const cv = document.createElement('canvas'); cv.width = cv.height = size; const g = cv.getContext('2d'); if (!g) return null;
  let s = seed >>> 0; const rnd = () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; };
  const img = g.createImageData(size, size), h = new Float32Array(size * size).fill(0.5);
  for (let i = 0; i < h.length; i++) h[i] += (rnd() - 0.5) * 0.08;   // grain
  const pores = Math.round(size * size / 70);
  for (let p = 0; p < pores; p++) { const cx = rnd() * size, cy = rnd() * size, r = 0.8 + rnd() * 1.3, dep = 0.25 + rnd() * 0.25;
    for (let dy = -3; dy <= 3; dy++) for (let dx = -3; dx <= 3; dx++) { const x = (Math.floor(cx) + dx + size) % size, y = (Math.floor(cy) + dy + size) % size, q = ((x - cx + size * 1.5) % size - size / 2) ** 2 + ((y - cy + size * 1.5) % size - size / 2) ** 2; h[y * size + x] -= dep * Math.exp(-q / (r * r)); } }
  for (let i = 0; i < h.length; i++) { const v = Math.max(0, Math.min(255, Math.round(h[i] * 255))); img.data[i * 4] = img.data[i * 4 + 1] = img.data[i * 4 + 2] = v; img.data[i * 4 + 3] = 255; }
  g.putImageData(img, 0, 0); return cv;
}
