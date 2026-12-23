import * as THREE from '../../vendor/three.min.js';
/** Tiling value noise, four octaves, as a small 3D texture. */
export function noiseTexture(N = 64) {
  let s = 1234567;
  const rnd = () => {
    s = Math.imul(s ^ (s >>> 15), 1 | s);
    s = (s + Math.imul(s ^ (s >>> 7), 61 | s)) ^ s;
    return ((s ^ (s >>> 14)) >>> 0) / 4294967296;
  };
  const out = new Float32Array(N * N * N),
    sm = (t) => t * t * (3 - 2 * t);
  for (const [f, a] of [
    [4, 1],
    [8, 0.55],
    [16, 0.3],
    [32, 0.16],
  ]) {
    const g = new Float32Array(f * f * f);
    for (let i = 0; i < g.length; i++) g[i] = rnd() - 0.5;
    const ix = [],
      fx = [];
    for (let i = 0; i < N; i++) {
      const p = (i * f) / N,
        k = Math.floor(p);
      ix.push([k % f, (k + 1) % f]);
      fx.push(sm(p - k));
    }
    for (let z = 0, q = 0; z < N; z++) {
      const [z0, z1] = ix[z],
        w = fx[z];
      for (let y = 0; y < N; y++) {
        const [y0, y1] = ix[y],
          v = fx[y],
          a0 = (z0 * f + y0) * f,
          a1 = (z0 * f + y1) * f,
          a2 = (z1 * f + y0) * f,
          a3 = (z1 * f + y1) * f;
        for (let x = 0; x < N; x++, q++) {
          const [x0, x1] = ix[x],
            u = fx[x];
          const l = (o) => g[o + x0] + (g[o + x1] - g[o + x0]) * u,
            m0 = l(a0) + (l(a1) - l(a0)) * v,
            m1 = l(a2) + (l(a3) - l(a2)) * v;
          out[q] += a * (m0 + (m1 - m0) * w);
        }
      }
    }
  }
  const d = new Uint8Array(out.length);
  for (let i = 0; i < d.length; i++) d[i] = Math.max(0, Math.min(255, 127.5 + out[i] * 190));
  const t = new THREE.Data3DTexture(d, N, N, N);
  t.format = THREE.RedFormat;
  t.type = THREE.UnsignedByteType;
  t.wrapS = t.wrapT = t.wrapR = THREE.RepeatWrapping;
  t.minFilter = THREE.LinearMipmapLinearFilter;
  t.magFilter = THREE.LinearFilter;
  t.generateMipmaps = true;
  t.unpackAlignment = 1;
  t.needsUpdate = true;
  return t;
}
