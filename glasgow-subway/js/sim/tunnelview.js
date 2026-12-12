// Tunnel: instances models/tunnel_segment.glb rings (0.62 m) along the track in a window around the train.
// Falls back to procedural rings. Rings inside station spans are hidden (the station vault replaces them).
export const RING = 0.61;
export const LAMP_EVERY = 8;
export const FAR_LEN = 2.44;
const WALL_R = 1.63;   // the face trackside fixings mount on: the near rings' cast-iron flanges (r 1.62 - 1.68 about y 1.2), which line the bore wherever they are drawn
const LINING_TINT = [0.36, 0.385, 0.42];   /* sooty grey, not warm: the ring_concrete map is beige, and under the headlight a neutral tint still read as mustard/olive (graphics review r3) */
const LINING_TINT_C = (THREE) => new THREE.Color().setRGB(...LINING_TINT);
/** Per-slot tone of the lining rings (instance colours): each ring a slightly different grime, some markedly darker (water staining, soot). */
function ringTones(THREE, im, n, seed) {
  const c = new THREE.Color();
  for (let i = 0; i < n; i++) {
    let h = Math.imul(i + 1, 2654435761) ^ Math.imul(seed, 40503); h = Math.imul(h ^ (h >>> 15), 2246822519); h ^= h >>> 13;
    const r = ((h >>> 0) % 1000) / 1000, r2 = (((h >>> 10) >>> 0) % 1000) / 1000;
    const k = 0.82 + r * 0.30 - (r2 > 0.86 ? 0.22 : 0);
    c.setRGB(k * (1.0 + (r2 - 0.5) * 0.06), k, k * (1.0 - (r2 - 0.5) * 0.06)); im.setColorAt(i, c);
  }
  if (im.instanceColor) im.instanceColor.needsUpdate = true;
}

/* grime laid over the lining in world space (blind reviews r45, both: "identical rings repeating, no grime or variation"). Every near ring is one
   instance of the same model and texture, so whatever it carries repeats every 0.61 m; this does not. Patchy soot and seepage from 3D value noise at
   2.5 m and 0.45 m, so a stain runs across several rings; a soot band over the crown, where the trains' roofs pass; and damp darkening up from the track
   bed. Height is the ring model's own y (track bed -0.18, crown 2.90). */
function tunnelGrime(mt) {
  if (!mt || mt.userData.grime || !/^(ring_|cast_iron|steel_dark|concrete_dark)/.test(mt.name || '')) return; mt.userData.grime = true;
  mt.onBeforeCompile = (sh) => {
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vGW; varying float vLY;')
      .replace('#include <begin_vertex>', '#include <begin_vertex>\nvLY = transformed.y; { vec4 gw = vec4(transformed, 1.0);\n#ifdef USE_INSTANCING\ngw = instanceMatrix * gw;\n#endif\nvGW = (modelMatrix * gw).xyz; }');
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', `#include <common>
varying vec3 vGW; varying float vLY;
float gH(vec3 p) { p = fract(p * 0.3183099 + 0.1); p *= 17.0; return fract(p.x * p.y * p.z * (p.x + p.y + p.z)); }
float gN(vec3 x) { vec3 i = floor(x), f = fract(x); f = f * f * (3.0 - 2.0 * f);
  return mix(mix(mix(gH(i), gH(i + vec3(1,0,0)), f.x), mix(gH(i + vec3(0,1,0)), gH(i + vec3(1,1,0)), f.x), f.y),
             mix(mix(gH(i + vec3(0,0,1)), gH(i + vec3(1,0,1)), f.x), mix(gH(i + vec3(0,1,1)), gH(i + vec3(1,1,1)), f.x), f.y), f.z); }`)
      .replace('#include <map_fragment>', `#include <map_fragment>
{ float n = gN(vGW * 0.4) * 0.65 + gN(vGW * 2.2) * 0.35, st = smoothstep(0.55, 0.8, gN(vec3(vGW.x * 1.7, vGW.y * 0.25, vGW.z * 1.7)));
  float g = mix(0.45, 1.38, n) * (1.0 - 0.3 * smoothstep(2.0, 2.85, vLY)) * (1.0 - 0.22 * smoothstep(0.7, -0.1, vLY)) * (1.0 - 0.4 * st * smoothstep(0.2, 1.4, vLY));
  /* seepage runs down from the joints as rust-brown streaks, narrow across the bore and long down it (blind reviews r114, r115: "clean, identical rings, no staining or water ingress") */
  float rs = smoothstep(0.62, 0.86, gN(vec3(vGW.x * 5.0 + vGW.z * 0.2, vGW.y * 0.35, vGW.z * 5.0))) * smoothstep(0.4, 1.6, vLY) * smoothstep(0.55, 0.75, gN(vGW * 0.3));
  diffuseColor.rgb *= g * mix(vec3(1.02, 1.0, 0.95), vec3(1.18, 0.86, 0.6), rs); }`);
  };
  mt.customProgramCacheKey = () => 'tunnelGrime2'; mt.needsUpdate = true;
}

/* bolt heads on the rings' joint flanges (blind reviews r117, r118: "identical repeated rings with no segment bolts"): the GLB's cast-iron
   flange stands 6 cm in from the lining (r 1.62 - 1.68) at each end of the ring, faces at z = +-0.275, centred on y 1.2. A hex head every
   ~0.17 m round each face, none under the track bed; one merged mesh per ring, pooled with the ring so it follows it and hides with it */
function ringBolts(THREE, tpl) {
  const iron = (tpl.parts.seg_plain || []).map((x) => x.material).find((m) => m && m.name === 'cast_iron'); if (!iron) return [];
  const hex = new THREE.CylinderGeometry(0.016, 0.016, 0.022, 6).rotateX(Math.PI / 2).toNonIndexed(), HP = hex.attributes.position, HN = hex.attributes.normal;
  const pos = [], nor = [], v = new THREE.Vector3(), q = new THREE.Vector3(), M = new THREE.Matrix4(), R = 1.649, n = Math.round(2 * Math.PI * R / 0.17);
  for (const zs of [-1, 1]) for (let i = 0; i < n; i++) {
    const a = (i + 0.5) / n * Math.PI * 2, y = 1.2 + Math.sin(a) * R; if (y < 0.05) continue;
    M.makeRotationZ(a + (zs > 0 ? 0.3 : 0.9)).setPosition(Math.cos(a) * R, y, zs * (0.275 - 0.011));   /* (a turned hex: not every flat lined up) */
    for (let k = 0; k < HP.count; k++) { v.fromBufferAttribute(HP, k).applyMatrix4(M); q.fromBufferAttribute(HN, k).transformDirection(M); pos.push(v.x, v.y, v.z); nor.push(q.x, q.y, q.z); }
  }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3));
  const m = new THREE.Mesh(g, iron); m.name = 'ring_bolts'; return [m];
}

export async function loadTunnelTemplate(THREE, GLTFLoader, url) {
  try {
    const gltf = await new Promise((res, rej) => new GLTFLoader().load(url, res, undefined, rej));
    gltf.scene.updateMatrixWorld(true);
    const parts = {};
    for (const name of ['seg_plain', 'seg_lamp', 'seg_iron', 'seg_iron_lamp', 'seg_mouth']) {
      const n = gltf.scene.getObjectByName(name); if (!n) continue;
      const meshes = []; n.traverse((o) => { if (o.isMesh) meshes.push(o); });
      parts[name] = meshes;
    }
    if (!parts.seg_plain) throw new Error('no seg_iron');
    return { parts, ok: true };
  } catch (e) {
    console.warn('[sim] tunnel_segment.glb unavailable, procedural rings', e && e.message);
    const geo = new THREE.CylinderGeometry(1.68, 1.68, RING, 20, 1, true); geo.rotateX(Math.PI / 2); geo.translate(0, 1.2, 0);
    const mat = new THREE.MeshLambertMaterial({ color: 0x555a60, side: THREE.BackSide });
    const m = new THREE.Mesh(geo, mat);
    return { parts: { seg_plain: [m], seg_lamp: [m] }, ok: false };
  }
}

export class TunnelView {
  /** How much of the scene's ambient light the tunnel's surfaces take (1 = all of it, in and near a station; ~0.13 in a running tunnel, which has no lighting of its own).
   *  Done on the tunnel's materials - an occlusion map of one black texel, whose strength three.js applies to ambient light only - so the headlight and the lamps still light
   *  the lining, and nothing else in the scene (the train's saloon, the people in it) is dimmed with it. */
  setAmbient(k) {
    k = Math.max(0, Math.min(1, k)); const T = this.THREE;
    if (!this._ao) { this._ao = new T.DataTexture(new Uint8Array([0, 0, 0, 255]), 1, 1); this._ao.needsUpdate = true; this._aoMats = new Set(); this._aoN = -1; this._aoK = null; }
    let n = 0; this.group.traverse(() => { n++; });
    if (n !== this._aoN) { this._aoN = n; this._aoK = null; this.group.traverse((m) => { if (!m.isMesh) return; for (const mt of Array.isArray(m.material) ? m.material : [m.material]) if (mt && !mt.isMeshBasicMaterial && 'aoMap' in mt && !this._aoMats.has(mt)) { mt.aoMap = this._ao; mt.needsUpdate = true; this._aoMats.add(mt); } }); }
    if (this._aoK !== null && Math.abs(k - this._aoK) < 0.002) return;
    this._aoK = k; for (const mt of this._aoMats) mt.aoMapIntensity = 1 - k;
  }
  constructor(THREE, tpl, scene, opts) {
    this.THREE = THREE; this.scene = scene;
    // quality tier: near rings are the detailed GLB (1054 tris each); everything beyond is a cheap low-poly tube.
    this.quality = (opts && opts.quality) || 'high';
    this.nearA = this.quality === 'low' ? 11 : 24; this.nearB = this.quality === 'low' ? 4 : 8; this.ahead = 75; this.behind = 22;
    this.cap = 90; this.capL = Math.ceil(this.cap / LAMP_EVERY) + 4;
    this.N = Math.ceil((this.nearA + this.nearB) / RING) + 4; this.NL = Math.ceil(this.N / LAMP_EVERY) + 3;
    this.group = new THREE.Group(); this.group.name = 'tunnel'; scene.add(this.group);
    const bolts = this.quality === 'low' ? [] : ringBolts(THREE, tpl);
    this.plain = this._pool([...tpl.parts.seg_plain, ...bolts], this.cap);
    this.lamp = this._pool([...(tpl.parts.seg_lamp || tpl.parts.seg_iron_lamp || tpl.parts.seg_plain), ...bolts.map((b) => b.clone())], this.capL);
    this.head = -1e9; this.skip = [];
    this.lights = [];
    this.lights = [];   // no lamp lights: the train's headlights light the bore
    this._m = new THREE.Matrix4(); this._pa = {}; this._pb = {};
    this.zero = new THREE.Matrix4().makeScale(0, 0, 0);
    { const m = (tpl.parts.seg_plain || []).map((x) => x.material).find((x) => x && x.name === 'ring_concrete'); this.liningMat = m || null; }
    // a running tunnel is a century of brake dust and soot, not fresh concrete: the lining's base colour down to a warm dark grey (once per template)
    for (const ms of Object.values(tpl.parts)) for (const x of ms || []) { const mt = x.material; if (mt && /^ring_/.test(mt.name || '') && !mt.userData.sooted) { mt.userData.sooted = true; mt.color.multiply(LINING_TINT_C(THREE)); } }
    // the rail heads and cable runs gave the headlight nothing to catch (graphics review r3: no track or cable detail reads): polished rail tops, a faint sheen on the cable sheaths
    for (const ms of Object.values(tpl.parts)) for (const x of ms || []) { const mt = x.material; if (!mt || mt.userData.tuned) continue; mt.userData.tuned = true;
      if (mt.name === 'rail_steel') { mt.color.setRGB(0.62, 0.62, 0.64); mt.metalness = 0.85; mt.roughness = 0.26; }
      else if (mt.name === 'conductor_rail') { mt.metalness = 0.6; mt.roughness = 0.4; }
      else if (mt.name === 'rubber_black' || mt.name === 'plastic_black') { mt.roughness = Math.min(mt.roughness ?? 1, 0.45); } }
    this._buildFar();
    this.setWindow(this.ahead, this.behind);
  }
  _buildFar() {
    const THREE = this.THREE, L = FAR_LEN, R = 1.95, n = 44;
    // far lining: textured with the same ring_concrete map as the near GLB rings (u = once round the bore, v = one ring per 0.61 m)
    const tpos = [], tnor = [], tuv = [], tidx = [];
    for (let i = 0; i < n; i++) {
      const a0 = (i / n) * Math.PI * 2, a1 = ((i + 1) / n) * Math.PI * 2;
      const nx0 = -Math.cos(a0), ny0 = -Math.sin(a0), nx1 = -Math.cos(a1), ny1 = -Math.sin(a1);   // smooth inward normals
      const b = tpos.length / 3, vr = L / RING;
      tpos.push(Math.cos(a0) * R, 1.225 + Math.sin(a0) * R, -L / 2, Math.cos(a1) * R, 1.225 + Math.sin(a1) * R, -L / 2, Math.cos(a1) * R, 1.225 + Math.sin(a1) * R, L / 2, Math.cos(a0) * R, 1.225 + Math.sin(a0) * R, L / 2);
      tnor.push(nx0, ny0, 0, nx1, ny1, 0, nx1, ny1, 0, nx0, ny0, 0);
      tuv.push(i / n, 0, (i + 1) / n, 0, (i + 1) / n, vr, i / n, vr);
      tidx.push(b, b + 1, b + 2, b, b + 2, b + 3);
      /* a flange lip at every ring joint, facing along the bore: the smooth far tube took the headlight edge-on and went black, so the lit near rings ended in a
         hard black disc ~30 m out (graphics review r100). The near rings' flanges are what catch the beam; these carry that on into the fog */
      for (let k = 0; k < Math.round(L / RING); k++) { const z = -L / 2 + k * RING, r0 = R - 0.11, c = tpos.length / 3;
        tpos.push(Math.cos(a0) * R, 1.225 + Math.sin(a0) * R, z, Math.cos(a1) * R, 1.225 + Math.sin(a1) * R, z, Math.cos(a1) * r0, 1.225 + Math.sin(a1) * r0, z, Math.cos(a0) * r0, 1.225 + Math.sin(a0) * r0, z);
        tnor.push(0, 0, 1, 0, 0, 1, 0, 0, 1, 0, 0, 1); tuv.push(i / n, 0, (i + 1) / n, 0, (i + 1) / n, 0.05, i / n, 0.05); tidx.push(c, c + 1, c + 2, c, c + 2, c + 3); }
    }
    const tg = new THREE.BufferGeometry();
    tg.setAttribute('position', new THREE.Float32BufferAttribute(tpos, 3)); tg.setAttribute('normal', new THREE.Float32BufferAttribute(tnor, 3)); tg.setAttribute('uv', new THREE.Float32BufferAttribute(tuv, 2)); tg.setIndex(tidx);
    const src = this.liningMat;
    const tmat = new THREE.MeshLambertMaterial(src && src.map ? { map: src.map, side: THREE.DoubleSide, color: 0xd8d8d8 } : { color: 0x6f6e6a, side: THREE.DoubleSide });
    const pos = [], nor = [], col = [], idx = [];
    const push = (x, y, z, nx, ny, nz, c) => { pos.push(x, y, z); nor.push(nx, ny, nz); col.push(c[0], c[1], c[2]); return pos.length / 3 - 1; };
    const box = (x0, y0, z0, x1, y1, z1, c) => { // top + sides only
      const q = (a, b, cc, d, nn) => { const k = [a, b, cc, d].map((p) => push(p[0], p[1], p[2], nn[0], nn[1], nn[2], c)); idx.push(k[0], k[1], k[2], k[0], k[2], k[3]); };
      q([x0, y1, z0], [x0, y1, z1], [x1, y1, z1], [x1, y1, z0], [0, 1, 0]);
      q([x0, y0, z1], [x0, y1, z1], [x0, y1, z0], [x0, y0, z0], [-1, 0, 0]);
      q([x1, y0, z0], [x1, y1, z0], [x1, y1, z1], [x1, y0, z1], [1, 0, 0]);
    };
    box(-1.0, -0.19, -L / 2, 1.0, -0.17, L / 2, [0.14, 0.14, 0.15]);           // slab
    /* a centre drain between the rails, a dark channel under a grating with a bar every 0.12 m (blind reviews r118: "no ballast detail, drainage or cable clutter") */
    box(-0.16, -0.17, -L / 2, 0.16, -0.165, L / 2, [0.07, 0.07, 0.075]);   /* (bars and channel close in tone: at 0.035 against 0.26 the grating aliased into a barcode down the cab view - blind review r121) */
    for (let k = 0; k < Math.round(L / 0.12); k++) { const z = -L / 2 + 0.06 + k * 0.12; box(-0.17, -0.17, z - 0.012, 0.17, -0.155, z + 0.012, [0.14, 0.135, 0.125]); }
    box(-0.19, -0.17, -L / 2, -0.16, -0.15, L / 2, [0.22, 0.22, 0.22]); box(0.16, -0.17, -L / 2, 0.19, -0.15, L / 2, [0.22, 0.22, 0.22]);   // its kerbs
    /* rails: rust-brown web and foot, only the running band polished (blind review r147: "bright light-grey rails pasted onto the dark invert") */
    box(-0.645, 0, -L / 2, -0.575, 0.12, L / 2, [0.2, 0.15, 0.12]);          // rails (inside the near rails' volume)
    box(0.575, 0, -L / 2, 0.645, 0.12, L / 2, [0.2, 0.15, 0.12]);
    box(-0.632, 0.12, -L / 2, -0.588, 0.124, L / 2, [0.5, 0.5, 0.52]); box(0.588, 0.12, -L / 2, 0.632, 0.124, L / 2, [0.5, 0.5, 0.52]);
    /* cable runs: three sheathed cables on hangers along each wall, inside the near rings' bore (graphics review r39: "no cables, walkways or signals", every round since r3) */
    for (const sd of [-1, 1]) {
      [[1.36, 0.05, [0.16, 0.16, 0.17]], [1.48, 0.045, [0.2, 0.12, 0.06]], [1.6, 0.06, [0.13, 0.13, 0.14]]].forEach(([y, r, c]) => {
        /* each cable sags between its hangers (at -L/4 and L/4, period L/2), a little more on the heavier ones: drawn dead straight, the three read as one
           clean painted stripe down the bore (blind reviews r120: "the cable stripe is too clean and continuous") */
        const x = sd * Math.sqrt(1.52 * 1.52 - (y - 1.225) * (y - 1.225)), sag = 0.012 + r * 0.35 * (sd > 0 ? 1.1 : 0.9), N = 48;
        const dy = (z) => { const u = ((z + L / 4) / (L / 2)) % 1, v = (u < 0 ? u + 1 : u) * 2 - 1; return -sag * (1 - v * v); };
        /* a round 8-sided sheath swept along the sag, with smooth normals: the sag had been drawn as 24 overlapping boxes, each as tall as its rise, and down
           the bore they read as a jagged stair-stepped band (blind reviews r132: "stair-stepped and jagged", "broken geometry along the whole run") */
        const S = 8, row = [];
        for (let k = 0; k <= N; k++) { const z = -L / 2 + k * L / N, yc = y + dy(z), b = [];
          const gk = 0.82 + 0.3 * (0.5 + 0.5 * Math.sin(k * 0.9 + y * 17 + sd * 3.1) * Math.sin(k * 0.37 + y * 5)), ck = c.map((v) => Math.min(1, v * gk + 0.03 * Math.max(0, gk - 1)));   /* (dust and handling along the sheath, a shade either way: one flat colour read as "uniform black bands" - blind review r143) */
          for (let a = 0; a < S; a++) { const t = (a / S) * Math.PI * 2, cx = Math.cos(t), cy = Math.sin(t); b.push(push(x + cx * r, yc + cy * r, z, cx, cy, 0, cy > 0.3 ? ck.map((v) => v * 1.18) : ck)); }   /* (the upper face catches dust) */
          row.push(b); }
        for (let k = 0; k < N; k++) for (let a = 0; a < S; a++) { const a1 = (a + 1) % S, p = row[k], q = row[k + 1]; idx.push(p[a], q[a], q[a1], p[a], q[a1], p[a1]); } });
      for (const zz of [-L / 4, L / 4]) { const x0 = sd * Math.sqrt(1.52 * 1.52 - 0.0225), x1 = sd * 1.62;
        box(Math.min(x0, x1) - 0.03, 1.33, zz - 0.015, Math.max(x0, x1), 1.35, zz + 0.015, [0.2, 0.19, 0.17]);
        box(Math.min(x0, x1) - 0.03, 1.5, zz - 0.015, Math.max(x0, x1), 1.515, zz + 0.015, [0.2, 0.19, 0.17]); }
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
    g.setIndex(idx);
    const mat = new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide });
    this.farCap = 70;
    this.farTube = new THREE.InstancedMesh(tg, tmat, this.farCap); this.farTube.frustumCulled = false; this.group.add(this.farTube);
    tmat.color.multiply(LINING_TINT_C(THREE)); ringTones(THREE, this.farTube, this.farCap, 11);
    this.far = new THREE.InstancedMesh(g, mat, this.farCap); this.far.frustumCulled = false; this.group.add(this.far);
    // far lamps: emissive boxes on the wall every 4 segments
    const lg = new THREE.BoxGeometry(0.12, 0.3, 0.5);
    this.farLamp = new THREE.InstancedMesh(lg, new THREE.MeshBasicMaterial({ color: 0xffd9a0 }), this.farCap); this.farLamp.frustumCulled = false; this.group.add(this.farLamp);
    /* trackside equipment at irregular intervals, hashed per far segment (blind reviews r50-r52: "the lining repeats identically down the bore, no
       brackets, signals or boxes to give it scale"): grey junction boxes, white distance plates with a black band, and signal heads whose lit aspect
       is the only colour in the dark. One unit cube (with instance colours) and one unit sphere carry them all */
    this.prop = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 1, 1), new THREE.MeshStandardMaterial({ name: 'tunnel_props', roughness: 0.92, metalness: 0 })   /* (sooted matte: at roughness 0.6 the faces square to the headlamps threw them straight back, and dark boxes glowed as white placeholders - blind review r148) */, this.farCap * 4); this.prop.frustumCulled = false; this.group.add(this.prop);
    this.lens = new THREE.InstancedMesh(new THREE.SphereGeometry(0.5, 12, 8), new THREE.MeshBasicMaterial({ name: 'tunnel_signal_lens', toneMapped: false }), this.farCap); this.lens.frustumCulled = false; this.group.add(this.lens);
    { const c = new THREE.Color(0, 0, 0); for (let i = 0; i < this.farCap * 4; i++) { this.prop.setMatrixAt(i, this.zero); this.prop.setColorAt(i, c); } for (let i = 0; i < this.farCap; i++) { this.lens.setMatrixAt(i, this.zero); this.lens.setColorAt(i, c); } }
    this.farHead = -1e9;
  }
  _props(slot, j, m, hidden) {
    const T = this.THREE, P = this.prop, Ln = this.lens, M = new T.Matrix4(), S = new T.Matrix4(), c = new T.Color();
    let h = Math.imul(j + 7919, 2654435761); h = Math.imul(h ^ (h >>> 15), 2246822519); h ^= h >>> 13; h >>>= 0;
    const r = (h % 1000) / 1000, sd = ((h >>> 10) & 1) ? 1 : -1, z = (((h >>> 12) % 100) / 100 - 0.5) * 1.6;
    const put = (i, x, y, zz, sx, sy, sz, col) => { S.makeScale(sx, sy, sz).setPosition(x, y, zz); M.multiplyMatrices(m, S); P.setMatrixAt(slot * 4 + i, M); c.setRGB(col[0] * 0.38, col[1] * 0.38, col[2] * 0.38);   /* (a third: a face square to the headlamps takes far more light than the curving lining, and at the authored tones the boxes still read near-white - r148) */ P.setColorAt(slot * 4 + i, c); };
    for (let i = 0; i < 4; i++) P.setMatrixAt(slot * 4 + i, this.zero); Ln.setMatrixAt(slot, this.zero);
    /* each item stands against the wall at its own height: the rings' flanges are at r 1.62 about the bore's centre, and at fixed x of 1.3 - 1.45 the plates and boxes
       hung 0.1 - 0.3 m out in the bore, "white blocks floating in space like placeholder geometry" (blind reviews r123) */
    const wall = (y, d) => sd * (Math.sqrt(WALL_R * WALL_R - (y - 1.225) * (y - 1.225)) - d / 2);
    if (!hidden) {
      if (r < 0.22) { const bx = wall(0.95, 0.16); put(0, bx, 0.95, z, 0.16, 0.42, 0.34, [0.11, 0.135, 0.115]);   /* (weathered green-grey: flat grey read as an untextured box, r148) */ put(1, bx - sd * 0.09, 0.95, z, 0.02, 0.06, 0.2, [0.12, 0.12, 0.12]); put(2, bx - sd * 0.082, 1.1, z, 0.006, 0.012, 0.35, [0.16, 0.16, 0.15]); put(3, bx, 0.45, z + 0.1, 0.05, 0.6, 0.05, [0.18, 0.18, 0.17]); }   /* a junction box, its handle, the lid seam, and the conduit dropping out of it (r145: "floating white boxes" - an item with no feed reads as placed, not installed) */
      else if (r < 0.4) { const px = wall(1.75, 0.03); put(0, px, 1.75, z, 0.03, 0.3, 0.22, [0.05, 0.05, 0.048]); put(1, px - sd * 0.016, 1.77, z - 0.048, 0.01, 0.13, 0.055, [0.4, 0.38, 0.33]); put(2, px - sd * 0.016, 1.77, z + 0.048, 0.01, 0.13, 0.055, [0.4, 0.38, 0.33]); put(3, wall(1.75, 0.04), 1.6, z, 0.04, 0.06, 0.16, [0.12, 0.11, 0.1]); }   /* (r148: as a pale plate on a bracket wider than itself it read as a white cross - "white placeholders": now a black board with pale figures, its bracket tucked under it) */   /* a distance plate - soot-dulled, two painted figures, on its wall bracket (r145: the clean 0.9 white glowed in the headlamps like unlit placeholder geometry) */
      else if (r < 0.5) { const sx = sd * 1.3, wx = wall(1.55, 0), ax = (Math.abs(sx) + 0.1 + Math.abs(wx)) / 2 * sd, aw = Math.abs(wx) - Math.abs(sx) - 0.1; put(0, sx, 1.55, z, 0.2, 0.46, 0.18, [0.05, 0.05, 0.05]); put(1, sx, 1.84, z + 0.1, 0.24, 0.03, 0.08, [0.05, 0.05, 0.05]); put(2, ax, 1.55, z, aw, 0.06, 0.06, [0.2, 0.2, 0.2]);   // a signal head on its bracket, the arm running back to the wall
        S.makeScale(0.11, 0.11, 0.05).setPosition(sx, 1.66, z - 0.09); M.multiplyMatrices(m, S); Ln.setMatrixAt(slot, M); c.setRGB(...(((h >>> 20) % 3) ? [0.15, 2.2, 0.6] : [2.4, 0.2, 0.1])); Ln.setColorAt(slot, c); }
      else if (r < 0.62) { const tx = wall(0.62, 0.22); put(0, tx, 0.62, z, 0.22, 0.12, 0.6, [0.12, 0.115, 0.11]); put(1, tx, 0.62, z + 0.4, 0.1, 0.5, 0.06, [0.1, 0.095, 0.09]); }   /* (sooty: at 0.24 grey the joint and its riser shone in the headlamps as a pale cross, r148) */   // a cable trough joint with its riser
    }
    P.instanceMatrix.needsUpdate = true; if (P.instanceColor) P.instanceColor.needsUpdate = true; Ln.instanceMatrix.needsUpdate = true; if (Ln.instanceColor) Ln.instanceColor.needsUpdate = true;
  }
  _placeFar(track, j) {
    const s = j * FAR_LEN, L = track.length;
    const slot = ((j % this.farN) + this.farN) % this.farN;
    const hidden = this._skipped(s - FAR_LEN / 2, L) || this._skipped(s + FAR_LEN / 2, L);
    const a = track.pose(s + FAR_LEN / 2 - 0.05, this._pa), b = track.pose(s - FAR_LEN / 2 + 0.05, this._pb);
    const fx = a.x - b.x, fy = a.y - b.y, fz = a.z - b.z, fl = Math.hypot(fx, fy, fz) || 1;
    const f = [fx / fl, fy / fl, fz / fl];
    let rx = -f[2], rz = f[0]; const rl = Math.hypot(rx, rz) || 1; rx /= rl; rz /= rl;
    const ux = -rz * f[1], uy = rz * f[0] - rx * f[2], uz = rx * f[1];
    const m = this._m;
    m.set(rx, ux, -f[0], (a.x + b.x) / 2, 0, uy, -f[1], (a.y + b.y) / 2, rz, uz, -f[2], (a.z + b.z) / 2, 0, 0, 0, 1);
    this.far.setMatrixAt(slot, hidden ? this.zero : m); this.far.instanceMatrix.needsUpdate = true;
    this.farTube.setMatrixAt(slot, hidden ? this.zero : m); this.farTube.instanceMatrix.needsUpdate = true;
    this.farLamp.setMatrixAt(slot, this.zero);
    this.farLamp.instanceMatrix.needsUpdate = true;
    this._props(slot, j, m, hidden);
  }
  _pool(meshes, n) {
    const THREE = this.THREE, out = [];
    for (const m of meshes) {
      const im = new THREE.InstancedMesh(m.geometry, m.material, n);
      im.frustumCulled = false; im.count = n;
      const zero = new THREE.Matrix4().makeScale(0, 0, 0);
      for (let i = 0; i < n; i++) im.setMatrixAt(i, zero);
      if (/^ring_/.test((m.material && m.material.name) || '')) ringTones(THREE, im, n, 7);
      tunnelGrime(m.material);
      // apply the node's own transform baked into instance matrices
      m.updateMatrixWorld(true); im.userData.local = m.matrixWorld.clone();
      this.group.add(im); out.push(im);
    }
    return out;
  }
  setWindow(ahead, behind) {
    this.ahead = ahead; this.behind = behind;
    this.N = Math.min(this.cap, Math.ceil((this.nearA + this.nearB) / RING) + 4); this.NL = Math.min(this.capL, Math.ceil(this.N / LAMP_EVERY) + 3);
    this.farN = Math.min(this.farCap, Math.ceil((ahead + behind) / FAR_LEN) + 3); this.far.count = this.farLamp.count = this.farTube.count = this.lens.count = this.farN; this.prop.count = this.farN * 4; this.farHead = -1e9;
    for (const im of this.plain) im.count = this.N; for (const im of this.lamp) im.count = this.NL;
    this.reset();
  }
  setSkips(spans) { this.skip = spans; this.reset(); }
  reset() { this.head = -1e9; this.farHead = -1e9; }
  /** 0 = no collar, 1 = ring just before a station span (collar faces the station), 2 = just after it. returns [kind, slot] */
  _mouthKind(s, L) {
    if (!this.mouth) return [0, 0];
    for (let i = 0; i < this.skip.length; i++) {
      const [a, b] = this.skip[i];
      let d = a - s; d -= Math.floor(d / L) * L;                  // distance from s forward to span start
      if (d > 0 && d <= RING * 1.01) return [1, 0 + 2 * (i % 2)];
      let e = s - b; e -= Math.floor(e / L) * L;                  // distance from span end forward to s
      if (e > 0 && e <= RING * 1.01) return [2, 1 + 2 * (i % 2)];
    }
    return [0, 0];
  }
  _skipped(s, L) {
    for (const [a, b] of this.skip) { let d = s - a; d -= Math.floor(d / L) * L; if (d <= b - a) return true; }
    return false;
  }
  _place(track, k) {
    const THREE = this.THREE, s = k * RING, L = track.length;
    const isLamp = false;   // running tunnels are unlit (research/drive-realism.md): no wall lamps
    const slot = ((k % this.N) + this.N) % this.N;
    const hidden = this._skipped(s, L);
    const [mk, mslot] = this._mouthKind(s, L);
    const a = track.pose(s + 0.01, this._pa), b = track.pose(s - 0.01, this._pb);
    const fx = a.x - b.x, fy = a.y - b.y, fz = a.z - b.z, fl = Math.hypot(fx, fy, fz) || 1;
    const f = [fx / fl, fy / fl, fz / fl];
    let rx = -f[2], rz = f[0]; const rl = Math.hypot(rx, rz) || 1; rx /= rl; rz /= rl;
    const ux = -rz * f[1], uy = rz * f[0] - rx * f[2], uz = rx * f[1];
    const m = this._m;
    m.set(rx, ux, -f[0], (a.x + b.x) / 2, 0, uy, -f[1], (a.y + b.y) / 2, rz, uz, -f[2], (a.z + b.z) / 2, 0, 0, 0, 1);
    const lslot = ((Math.floor(k / LAMP_EVERY) % this.NL) + this.NL) % this.NL;
    const tmp = new THREE.Matrix4();
    if (mk && !hidden) { const rot = new THREE.Matrix4().makeRotationY(mk === 1 ? Math.PI : 0); for (const im of this.mouth) { tmp.multiplyMatrices(m, rot).multiply(im.userData.local); im.setMatrixAt(mslot, tmp); im.instanceMatrix.needsUpdate = true; } }
    for (const im of this.plain) { if (hidden || isLamp || mk) im.setMatrixAt(slot, this.zero); else { tmp.multiplyMatrices(m, im.userData.local); im.setMatrixAt(slot, tmp); } im.instanceMatrix.needsUpdate = true; }
    if (isLamp && !mk) {
      for (const im of this.lamp) { if (hidden) im.setMatrixAt(lslot, this.zero); else { tmp.multiplyMatrices(m, im.userData.local); im.setMatrixAt(lslot, tmp); } im.instanceMatrix.needsUpdate = true; }
      if (!hidden) {
        const li = Math.floor(k / LAMP_EVERY), light = this.lights[((li % 2) + 2) % 2];
        light.position.set(m.elements[12] + rx * 1.3 + 0 * ux, m.elements[13] + 2.0, m.elements[14] + rz * 1.3);
        light.userData.lamp = li;
      }
    }
  }
  update(track, s) {
    const kEnd = Math.floor((s + this.nearA) / RING), kStart = Math.floor((s - this.nearB) / RING);
    if (this.head < kStart - 5 || this.head > kEnd + 5 || this.track !== track) {
      this.track = track; this.head = kStart - 1;
      for (const im of [...this.plain, ...this.lamp]) for (let i = 0; i < im.instanceMatrix.count; i++) im.setMatrixAt(i, this.zero);
    }
    // far low-poly tube
    const jEnd = Math.floor((s + this.ahead) / FAR_LEN), jStart = Math.floor((s - this.behind) / FAR_LEN);
    if (this.farHead < jStart - 4 || this.farHead > jEnd + 4 || this.track !== track || this._farTrack !== track) {
      this._farTrack = track; this.farHead = jStart - 1;
      for (let i = 0; i < this.farCap * 4; i++) this.prop.setMatrixAt(i, this.zero); for (let i = 0; i < this.farCap; i++) { this.lens.setMatrixAt(i, this.zero); this.far.setMatrixAt(i, this.zero); this.farTube.setMatrixAt(i, this.zero); this.farLamp.setMatrixAt(i, this.zero); }
    }
    let nf = 0; while (this.farHead < jEnd && nf++ < 200) { this.farHead++; this._placeFar(track, this.farHead); }
    let n = 0;
    while (this.head < kEnd && n++ < 400) { this.head++; this._place(track, this.head); }
    const bs = s;
    
  }
  dispose() { this.scene.remove(this.group); }
}
