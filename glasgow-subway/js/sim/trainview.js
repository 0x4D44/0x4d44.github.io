// 3D train: loads models/train.glb (A3) and splits it into two articulated car groups that are
// posed along the track by bogie chords. Falls back to a procedural box train if the GLB is missing.
// Model conventions (models/train.glb): units metres, origin at train centre on the rail head,
// front = -Z, +X = right when facing front, nodes: cab_eye, cab_screen, cab_speedo, door_L_n/door_R_n,
// headlight_*, interior_light_n, car_0 (front car) / car_1 (rear car).
/** Tail lamps: the baked `taillight` material is a hot emissive red, which ACES tone mapping bleaches to pink. Swap it for an unlit, un-tone-mapped LED red (a lamp is its own light). */
export function ledTailLamps(THREE, root) {
  const led = new THREE.MeshBasicMaterial({ color: 0xff0a00, toneMapped: false, side: THREE.DoubleSide }); led.name = 'taillight_led';
  root.traverse((o) => { if (!o.isMesh) return; if (Array.isArray(o.material)) o.material = o.material.map((m) => (m && /^taillight$/.test(m.name || '') ? led : m)); else if (o.material && /^taillight$/.test(o.material.name || '')) o.material = led; });
}
export async function loadTrainTemplate(THREE, GLTFLoader, url) {
  try {
    const gltf = await new Promise((res, rej) => new GLTFLoader().load(url, res, undefined, rej));
    return { scene: gltf.scene, ok: true };
  } catch (e) {
    console.warn('[sim] train.glb unavailable, using placeholder', e && e.message);
    return { scene: proceduralTrain(THREE), ok: false };
  }
}

function proceduralTrain(THREE) {
  const root = new THREE.Group(); root.name = 'train';
  const mat = new THREE.MeshStandardMaterial({ color: 0xe8741a, roughness: 0.6, metalness: 0.2 });
  const dark = new THREE.MeshStandardMaterial({ color: 0x20242a, roughness: 0.8 });
  for (let c = 0; c < 2; c++) {
    const car = new THREE.Group(); car.name = 'car_' + c;
    const body = new THREE.Mesh(new THREE.BoxGeometry(2.3, 2.0, 13.8), mat); body.position.set(0, 1.5, (c ? 1 : -1) * 6.9); body.name = 'car_' + c + '_exterior';
    const win = new THREE.Mesh(new THREE.BoxGeometry(2.32, 0.7, 11), dark); win.position.set(0, 1.9, (c ? 1 : -1) * 6.9);
    car.add(body, win); root.add(car);
  }
  const eye = new THREE.Object3D(); eye.name = 'cab_eye'; eye.position.set(0, 1.98, -12.15); root.add(eye);
  return root;
}


/* the route diagram redrawn at 4x (4096 x 512) in the layout of tools/assets_tex.py tex_route_map: the baked 1024 x 128 strip, stretched over a 1.3 m panel
   at arm's length, blurred the station names (blind reviews r139, r140: "the line-map strips are stretched and blurry - Kelvinhall, Ibrox") */
let ROUTE_CANVAS;
function routeMapCanvas() {
  if (ROUTE_CANVAS !== undefined || typeof document === 'undefined') return ROUTE_CANVAS || null;
  const K = 4, W = 1024 * K, H = 128 * K, c = document.createElement('canvas'); c.width = W; c.height = H; const g = c.getContext('2d'); if (!g) return (ROUTE_CANVAS = null);
  const orange = 'rgb(232,102,26)', navy = 'rgb(24,44,110)', F = (px) => `bold ${px * K}px Inter, "DejaVu Sans", Arial, sans-serif`;
  g.fillStyle = 'rgb(245,243,236)'; g.fillRect(0, 0, W, H); g.fillStyle = orange; g.fillRect(0, 0, W, 4 * K); g.fillRect(0, H - 3 * K, W, 3 * K);
  const names = ['Govan', 'Ibrox', 'Cessnock', 'Kinning Park', 'Shields Rd', 'West St', 'Bridge St', 'St Enoch', 'Buchanan St', 'Cowcaddens', "St George's X", 'Kelvinbridge', 'Hillhead', 'Kelvinhall', 'Partick'];
  const n = names.length, x0 = 50 * K, x1 = W - 50 * K;
  /* the line high on the strip and every name below the band it covers: the grab-rail crosses the strip's upper half from a seat or the aisle, and hid every other name and the header (blind review r144: "station labels cut off or hidden by the orange grab-rail") */
  g.fillStyle = orange; g.fillRect(x0, 20 * K, x1 - x0, 8 * K);
  g.textAlign = 'center'; g.textBaseline = 'middle';
  names.forEach((nm, i) => { const x = x0 + (x1 - x0) * i / (n - 1), up = i % 2 === 0;
    g.fillStyle = navy; g.fillRect(x - 0.5 * K, 30 * K, 1 * K, (up ? 34 : 58) * K);
    g.beginPath(); g.arc(x, 24 * K, 7 * K, 0, Math.PI * 2); g.fillStyle = '#fff'; g.fill(); g.lineWidth = 3 * K; g.strokeStyle = navy; g.stroke();
    g.fillStyle = navy; g.font = F(14); g.fillText(nm, x, (up ? 74 : 98) * K); });
  /* (no header line: the rail covers y 30 - 65 of the strip, and below the names there is no room left for it) */
  return (ROUTE_CANVAS = c);
}

/** averages each vertex normal with the normals of the coincident vertices within maxDeg of it (the GLB's split vertices kept every facet
 *  flat), leaving creases sharper than that alone */
function smoothNormals(geo, maxDeg) {
  const P = geo.attributes.position, N = geo.attributes.normal; if (!P || !N) return;
  const key = (i) => `${Math.round(P.getX(i) * 2000)},${Math.round(P.getY(i) * 2000)},${Math.round(P.getZ(i) * 2000)}`, groups = new Map();
  for (let i = 0; i < P.count; i++) { const k = key(i); let g = groups.get(k); if (!g) groups.set(k, g = []); g.push(i); }
  const c = Math.cos(maxDeg * Math.PI / 180), out = new Float32Array(N.count * 3);
  for (const g of groups.values()) for (const i of g) { let x = 0, y = 0, z = 0; const ax = N.getX(i), ay = N.getY(i), az = N.getZ(i);
    for (const j of g) { const bx = N.getX(j), by = N.getY(j), bz = N.getZ(j); if (ax * bx + ay * by + az * bz >= c) { x += bx; y += by; z += bz; } }
    const l = Math.hypot(x, y, z) || 1; out[i * 3] = x / l; out[i * 3 + 1] = y / l; out[i * 3 + 2] = z / l; }
  N.array.set(out); N.needsUpdate = true;
}

export class TrainView {
  /** Generic over the number of cars / doors in the GLB (car_0..car_N, door_L_i / door_R_i). */
  constructor(THREE, template, ctx) {
    this.THREE = THREE;
    const root = template.clone(true);
    root.updateMatrixWorld(true);
    const box = new THREE.Box3().setFromObject(root);
    this.zMin = box.min.z; this.zMax = box.max.z; this.length = box.max.z - box.min.z; this.frontOffset = -box.min.z;
    const wz = new THREE.Vector3(), worldDoorZ = {};
    root.traverse((o) => { if (/^door_[LR]_\d+$/.test(o.name)) { o.getWorldPosition(wz); worldDoorZ[o.name] = wz.z; }
      const m2 = /^(door_[LR]_\d+)_([ab])$/.exec(o.name); if (m2) { o.getWorldPosition(wz); const q = (worldDoorZ[m2[1] + '#'] = worldDoorZ[m2[1] + '#'] || []); q.push(wz.z); if (q.length === 2) worldDoorZ[m2[1]] = (q[0] + q[1]) / 2; } });   // rev 7: two bi-parting leaves per opening, centre = mean of the leaves
    const top = (root.children.length === 1 && root.children[0].name === 'train') ? root.children[0] : root;
    const carNodes = top.children.filter((c) => /^car_\d+$/.test(c.name)).sort((a, b) => a.name.localeCompare(b.name, undefined, { numeric: true }));
    this.carInfo = carNodes.map((n) => { const b = new THREE.Box3().setFromObject(n); return { node: n, zc: (b.min.z + b.max.z) / 2, len: b.max.z - b.min.z, zmin: b.min.z }; });
    if (!this.carInfo.length) this.carInfo = [{ node: null, zc: -this.length / 4, len: this.length / 2 }, { node: null, zc: this.length / 4, len: this.length / 2 }];
    this.cars = this.carInfo.map((c, i) => { const g = new THREE.Group(); g.name = 'carGroup' + i; g.matrixAutoUpdate = false; return g; });
    this.byName = {};
    const nearest = (z) => { let bi = 0, bd = 1e9; this.carInfo.forEach((c, i) => { const d = Math.abs(c.zc - z); if (d < bd) { bd = d; bi = i; } }); return bi; };
    for (const k of [...top.children]) {
      const m = /^car_(\d+)/.exec(k.name);
      const ci = m && this.carInfo[+m[1]] ? +m[1] : nearest(k.position.z || 0);
      k.position.z -= this.carInfo[ci].zc; k._car = ci;
      this.cars[ci].add(k);
    }
    this.root = new THREE.Group(); this.root.name = 'trainView';
    this.cars.forEach((g) => this.root.add(g));
    this.root.traverse((o) => { if (o.name) this.byName[o.name] = o; });
    this.doorsL = []; this.doorsR = []; this.doorZ = [];
    this.doubleDoors = !!this.byName['door_R_0_a'] || !!this.byName['door_L_0_a'];
    for (let i = 0; i < 40; i++) {
      if (this.doubleDoors) {   // A3 rev 7: leaf a (nose side) opens -Z by 0.6 m, leaf b (rear side) opens +Z by 0.6 m
        const la = this.byName['door_L_' + i + '_a'], lb = this.byName['door_L_' + i + '_b'], ra = this.byName['door_R_' + i + '_a'], rb = this.byName['door_R_' + i + '_b'];
        if (!la && !ra) break;
        if (la) this.doorsL.push({ leaves: [{ n: la, z0: la.position.z, dir: -1 }, { n: lb, z0: lb.position.z, dir: 1 }] });
        if (ra) this.doorsR.push({ leaves: [{ n: ra, z0: ra.position.z, dir: -1 }, { n: rb, z0: rb.position.z, dir: 1 }] });
        continue;
      }
      const l = this.byName['door_L_' + i], r = this.byName['door_R_' + i];
      if (!l && !r) break;
      const dir = 1; // revision 2: every leaf slides 1.2 m toward the rear
      if (l) this.doorsL.push({ leaves: [{ n: l, z0: l.position.z, dir, travel: 1.2 }] });
      if (r) this.doorsR.push({ leaves: [{ n: r, z0: r.position.z, dir, travel: 1.2 }] });
    }
    // door opening centres in root coordinates (one leaf per opening, centre of the opening = leaf closed pos)
    const refKey = this.doorsR.length ? 'door_R_' : 'door_L_';
    for (let i = 0; i < 40 && worldDoorZ[refKey + i] != null; i++) this.doorZ.push(worldDoorZ[refKey + i]);
    this.cabEye = this.byName.cab_eye || null;
    this.cabScreen = this.byName.cab_screen || null;
    this.cabSpeedo = this.byName.cab_speedo || null;
    this.eyeLocal = this.cabEye ? this.cabEye.position.clone() : new THREE.Vector3(0, 1.98, this.zMin + 1.8);
    this.root.traverse((o) => {
      if (!o.isMesh) return;
      o.frustumCulled = false;
      if (!o.geometry.userData.smoothed && (Array.isArray(o.material) ? o.material : [o.material]).some((m) => m && m.name === 'interior_ceiling')) { o.geometry.userData.smoothed = true; smoothNormals(o.geometry, 30); }   /* (the dome's facets shaded as flat bands converging down the car - blind reviews r140, r141: "visible faceted shading bands") */
      if (!o.geometry.userData.poleSmoothed && (Array.isArray(o.material) ? o.material : [o.material]).some((m) => m && m.name === 'orange_pole')) { o.geometry.userData.poleSmoothed = true; smoothNormals(o.geometry, 95); }   /* (the grab rails shaded flat-faced, read as "square-section boxes rather than round tube" - blind review r144) */
      // the route-diagram strips above the windows were baked mirrored left-to-right (text reads backwards): flip the map in U
      for (const m of (Array.isArray(o.material) ? o.material : [o.material])) {
        if (m && m.name === 'route_map_panel' && m.map && !m.map.userData.flipped) { m.map.repeat.x = -1; m.map.offset.x = 1; m.map.userData.flipped = true; const rc = routeMapCanvas(); if (rc) { m.map.image = rc; m.map.anisotropy = 16; } m.map.needsUpdate = true; }
        if (m && m.name === 'interior_ceiling' && !m.userData.toned) { m.userData.toned = true; m.map = null; m.color.set(0xc4c2bc); m.roughness = 0.62;
          /* moulded panels: a shut line every 1.2 m, each panel a shade apart, a slotted vent grille either side of the light and the coves shaded where the dome meets the cant rail
             (blind graphics review r30: "the ceiling is a bare smooth grey shell") */
          const prevC = m.onBeforeCompile, prevK = m.customProgramCacheKey ? m.customProgramCacheKey() : '';
          m.onBeforeCompile = function (sh, r) { if (prevC) prevC.call(this, sh, r);
            sh.vertexShader = 'varying vec3 vCeilP;\n' + sh.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nvCeilP = position;');
            sh.fragmentShader = 'varying vec3 vCeilP;\n' + sh.fragmentShader.replace('#include <map_fragment>', `#include <map_fragment>
{ float pz = vCeilP.z / 1.2, fz = fract(pz), jw = max(fwidth(pz) * 1.2, 0.004);
  float joint = smoothstep(0.0, jw, fz) * smoothstep(1.0, 1.0 - jw, fz);
  float ax = abs(vCeilP.x), id = floor(pz);
  float tone = 0.94 + 0.1 * fract(sin(id * 12.9898 + 4.1) * 43758.5453);
  float lip = smoothstep(jw, jw * 4.0, fz) * (1.0 - smoothstep(jw * 4.0, jw * 9.0, fz));   /* the lit edge of the next panel's moulded return */
  vec2 mq = vec2(vCeilP.x * 3.1, vCeilP.z * 1.7); float mot = 0.95 + 0.05 * sin(mq.x * 2.3 + sin(mq.y * 1.9)) * sin(mq.y * 2.7 + 1.3) + 0.025 * sin(mq.x * 7.1 - mq.y * 5.3);
  float fm = fract(pz + 0.5), mid = 1.0 - (smoothstep(0.0, jw, fm) * smoothstep(1.0, 1.0 - jw, fm));   /* each panel in two pressings, a lighter seam between */   /* a low mottle over the moulding */
  float trim = smoothstep(0.545, 0.55, ax) * (1.0 - smoothstep(0.575, 0.58, ax));   /* a trim strip down the car where the dome meets the cove */
  float gs = vCeilP.z / 0.028, sw = fwidth(gs), slot = mix(0.5, smoothstep(0.35, 0.65, abs(fract(gs) - 0.5) * 2.0), clamp(1.0 - sw * 1.5, 0.0, 1.0));
  float gx = smoothstep(0.395, 0.405, ax) * (1.0 - smoothstep(0.475, 0.485, ax)) * step(0.22, fz) * step(fz, 0.78);
  float spk = length(vec2(ax - 0.27, (fz - 0.5) * 1.2)), sg = smoothstep(0.075, 0.068, spk) * (0.55 + 0.45 * smoothstep(0.3, 0.7, abs(fract(spk / 0.012) - 0.5) * 2.0)) + smoothstep(0.082, 0.077, spk) * smoothstep(0.072, 0.077, spk) * 0.6;   /* a PA speaker grille in each panel, a ring round it */
  float pool = 1.0 + 0.22 * exp(-ax * ax / 0.06) - 0.12 * smoothstep(0.25, 0.6, ax);   /* the light falls off from the LED strips toward the coves */
  diffuseColor.rgb *= pool * tone * mot * mix(0.55, 1.0, joint) * (1.0 + 0.12 * lip) * (1.0 - 0.35 * trim) * (1.0 - 0.2 * mid) * mix(1.0, 0.7, smoothstep(0.5, 0.77, ax)) * (1.0 - gx * (0.22 + 0.5 * slot)) * (1.0 - 0.55 * sg); }`); };
          m.customProgramCacheKey = () => prevK + 'ceilpanels5'; m.needsUpdate = true; }   /* (r148: "a bare, untextured grey vault" - the joints deepened to 0.55 with a lit lip, panel tones spread, a mottle and a trim strip) */   /* (joints at 0.5 read as "a stray dark arc line across the ceiling" - graphics review r86, r89) */   /* (0xc4c2bc from 0xe9e7e1, rougher: the dome clipped to flat white under the LED strips - graphics review r9) */   /* (the perforated-dot map read as the station's acoustic panels, noisy - graphics review r2: smooth moulded panels) */
        if (m && m.name === 'livery_white' && !m.userData.shaded) { const g = o.geometry; g.computeBoundingBox(); const y0 = g.boundingBox.min.y, y1 = g.boundingBox.max.y;   // the body read as an unshaded white box clipping to flat white (graphics review r12): darken toward the solebar (the underframe's occlusion) and over the roof curve, and take the base down a touch
          const c = m.clone(); c.userData.shaded = true; c.color.multiplyScalar(0.9); const prevC = m.onBeforeCompile, prevK = m.customProgramCacheKey ? m.customProgramCacheKey() : ''; c.onBeforeCompile = function (sh, r) { if (prevC) prevC.call(this, sh, r); sh.uniforms.uBodyY = { value: new THREE.Vector2(y0, Math.max(y1, y0 + 0.01)) };
            sh.vertexShader = 'varying float vBodyY, vBodyZ;\n' + sh.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nvBodyY = position.y; vBodyZ = position.z;');
            sh.fragmentShader = 'uniform vec2 uBodyY;\nvarying float vBodyY, vBodyZ;\n' + sh.fragmentShader.replace('#include <map_fragment>', '#include <map_fragment>\n{ float t = clamp( ( vBodyY - uBodyY.x ) / ( uBodyY.y - uBodyY.x ), 0.0, 1.0 ); diffuseColor.rgb *= mix( 0.5, 1.0, smoothstep( 0.0, 0.4, t ) ) * mix( 1.0, 0.72, smoothstep( 0.62, 1.0, t ) ); float sz = vBodyZ / 1.45, wz = max(fwidth(sz), 1e-4); float dz = abs(fract(sz + 0.5) - 0.5) * 1.45, lz = 1.0 - (1.0 - smoothstep(0.009, 0.009 + 1.5 * fwidth(vBodyZ), dz)) * clamp(1.0 - wz * 8.0, 0.0, 1.0); float dy = min(abs(t - 0.36), abs(t - 0.86)) * (uBodyY.y - uBodyY.x), ly = 1.0 - (1.0 - smoothstep(0.008, 0.008 + 1.5 * fwidth(vBodyY), dy)) * clamp(1.0 - fwidth(vBodyY) * 12.0, 0.0, 1.0); diffuseColor.rgb *= mix(0.38, 1.0, min(lz, ly)) * (0.97 + 0.03 * smoothstep(0.0, 0.02, dy)) ; float gh = fract(sin(floor(vBodyZ * 31.0) * 12.9898) * 43758.5453), gh2 = fract(sin(floor(vBodyZ * 31.0 + 1.0) * 12.9898) * 43758.5453), gs = mix(gh, gh2, smoothstep(0.0, 1.0, fract(vBodyZ * 31.0))); float gl = 0.5 + 0.5 * sin(vBodyZ * 2.3 + sin(vBodyZ * 0.71) * 2.0); float grime = (1.0 - smoothstep(0.0, 0.5, t)) * (0.45 + 0.55 * gs) * (0.6 + 0.4 * gl); diffuseColor.rgb *= mix(vec3(1.0), vec3(0.8, 0.75, 0.68), grime) * (0.975 + 0.025 * gl); }'); };
          c.roughness = Math.min(c.roughness, 0.38); c.customProgramCacheKey = () => prevK + 'bodyshade3';   /* panel seams and a waist/cantrail line, a touch of gloss: "untextured flat white, no seams or sheen" - graphics review r86 */   /* (and streaky brake-dust grime low on the sides, with a faint mottle along the car: the flanks read as flat clean white - blind review r143) */ if (Array.isArray(o.material)) o.material = o.material.map((x) => (x === m ? c : x)); else o.material = c; }
        if (m && m.name === 'seat_moquette' && !m.userData.scaled) { m.userData.scaled = true; for (const k of ['map', 'normalMap', 'roughnessMap']) { const t = m[k]; if (t && !t.userData.scaled) { t.userData.scaled = true; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.multiplyScalar(2.5); t.needsUpdate = true; } } }   /* (the ring pattern came out about 15 cm across, several times the real moquette's - graphics review r10) */
        if (m && m.name === 'floor_light' && !m.userData.toned) { m.userData.toned = true; m.color.multiplyScalar(0.62); m.roughness = 0.5; m.metalness = 0.35; }   /* (the door-well threshold plates read as untextured placeholder patches at full lightness - graphics review r2: a darker brushed plate) */
      }
    });
    this._m = new THREE.Matrix4();
    this.bogie = this.carInfo.map((c) => Math.max(2, c.len * 0.34));
    const bA = this.byName['car_0_bogie_a'], bB = this.byName['car_0_bogie_b'];
    if (bA && bB) { const half = Math.abs(bA.position.z - bB.position.z) / 2; this.bogie = this.carInfo.map(() => half); }
  }

  /** Measures the interior ceiling height (m above rail head) vs lateral x by casting rays up through the middle cars.
   *  Returns { xs[], head[] } where head = height of the lowest surface above PY+1.2, or null if none. */
  computeHeadroom(floorY = 0.695) {
    const THREE = this.THREE, rc = new THREE.Raycaster(); rc.firstHitOnly = true;
    // put the cars into the root frame temporarily
    this.cars.forEach((g, i) => { g.matrix.makeTranslation(0, 0, this.carInfo[i].zc); g.matrixWorldNeedsUpdate = true; });
    this.root.updateMatrixWorld(true);
    const meshes = []; this.root.traverse((m) => { if (m.isMesh && /(saloon|exterior|cab)(_\d+)?$/.test(m.name || '') || /(saloon|exterior|cab)$/.test((m.parent && m.parent.name) || '')) meshes.push(m); });
    const mid = this.carInfo.slice(1, -1).length ? this.carInfo.slice(1, -1) : this.carInfo;
    const zs = []; for (const c of mid) for (const f of [-0.3, -0.15, 0.15, 0.3]) zs.push(c.zc + f * c.len);
    const xs = [], head = [];
    for (let x = -1.15; x <= 1.1501; x += 0.05) {
      let best = Infinity;
      for (const z of zs) { rc.set(new THREE.Vector3(x, floorY + 1.2, z), new THREE.Vector3(0, 1, 0)); rc.near = 0; rc.far = 3; const h = rc.intersectObjects(meshes, false); if (h.length) best = Math.min(best, h[0].point.y); }
      xs.push(+x.toFixed(3)); head.push(isFinite(best) ? best : null);
    }
    this.headroom = head.some((h) => h != null) ? { xs, head, floorY } : null;
    return this.headroom;
  }
  /** Procedural driver's cab (drive mode only): low sloping desk, TMS on the desk, full-width windscreen with slim pillars,
   *  dark lining. Replaces A3's cab shell, glass and furniture while driving (the nose shell seen from inside is a white vault). */
  buildCab(texTms, texSpeedo) {
    if (this.cabKit) return;
    const THREE = this.THREE, g = new THREE.Group(); g.name = 'cabKit'; g.visible = false;
    const zc = this.carInfo[0].zc, F = this.cars[0];
    if (this.cabEye) this.cabEye.position.z += 0.09;      // driver sits closer to the glass (0.88 m)
    this.eyeLocal = this.cabEye ? this.cabEye.position.clone() : this.eyeLocal;
    const ey = this.eyeLocal;
    const std = (c, o = {}) => new THREE.MeshStandardMaterial({ color: c, roughness: 0.85, metalness: 0.05, side: THREE.DoubleSide, ...o });
    // procedural panel textures (seams) so the lining does not read as a flat slab
    const tex = (base, seam, nx, ny) => { const c = document.createElement('canvas'); c.width = c.height = 128; const x = c.getContext('2d'); x.fillStyle = base; x.fillRect(0, 0, 128, 128); x.strokeStyle = seam; x.lineWidth = 3; x.strokeRect(1, 1, 126, 126); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(nx, ny); return t; };
    // painted GRP: a faint mottle, no seams (each profile segment has its own 0..1 UV, so a seamed texture tiled into a tile-like grid)
    const grp = (base, n) => { const c = document.createElement('canvas'); c.width = c.height = 128; const x = c.getContext('2d'); x.fillStyle = base; x.fillRect(0, 0, 128, 128);
      let h = 9; const rnd = () => ((h = Math.imul(h ^ (h >>> 13), 1274126177) + 1) >>> 0) / 4294967296; for (let i = 0; i < n; i++) { const v = rnd() < 0.5 ? 0 : 255; x.fillStyle = `rgba(${v},${v},${v},0.035)`; x.fillRect(rnd() * 128, rnd() * 128, 2 + rnd() * 6, 2 + rnd() * 6); }
      const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; return t; };
    void tex;
    void grp;
    // moulded GRP lining, mapped in metres (strip UVs run along the arc and along z, so nothing streaks): a fine stipple, soft smudges, panel joints every 0.9 m
    const lining = (() => { const N = 256, c = document.createElement('canvas'); c.width = c.height = N; const x = c.getContext('2d'); x.fillStyle = '#e4e4e4'; x.fillRect(0, 0, N, N);
      let h = 31; const rnd = () => ((h = Math.imul(h ^ (h >>> 13), 1274126177) + 1) >>> 0) / 4294967296;
      for (let i = 0; i < 70; i++) { const r = 10 + rnd() * 40, cx = rnd() * N, cy = rnd() * N, gr = x.createRadialGradient(cx, cy, 0, cx, cy, r), v = rnd() < 0.6 ? '0,0,0' : '255,255,255'; gr.addColorStop(0, `rgba(${v},0.05)`); gr.addColorStop(1, `rgba(${v},0)`); x.fillStyle = gr; x.fillRect(cx - r, cy - r, 2 * r, 2 * r); }
      for (let i = 0; i < 5000; i++) { const v = rnd() < 0.5 ? 0 : 255; x.fillStyle = `rgba(${v},${v},${v},${0.05 + rnd() * 0.05})`; x.fillRect(rnd() * N, rnd() * N, 1, 1); }
      x.fillStyle = 'rgba(0,0,0,0.55)'; x.fillRect(0, 0, N, 2); x.fillStyle = 'rgba(255,255,255,0.18)'; x.fillRect(0, 2, N, 1);   // joint + its lit lip
      /* (a second joint across the arc, darker joints, and screw heads along both: a faint stipple alone read as an untextured grey dome - graphics review r7) */
      x.fillStyle = 'rgba(0,0,0,0.5)'; x.fillRect(0, 0, 3, N); x.fillStyle = 'rgba(255,255,255,0.16)'; x.fillRect(3, 0, 1, N);
      for (let k = 0; k < 8; k++) for (const [sx, sy] of [[16 + k * 32, 8], [9, 16 + k * 32]]) { x.fillStyle = 'rgba(0,0,0,0.45)'; x.beginPath(); x.arc(sx, sy, 2.4, 0, 7); x.fill(); x.fillStyle = 'rgba(255,255,255,0.35)'; x.beginPath(); x.arc(sx - 0.6, sy - 0.6, 1.1, 0, 7); x.fill(); }
      { const gr = x.createLinearGradient(0, 0, 0, N); gr.addColorStop(0, 'rgba(0,0,0,0.10)'); gr.addColorStop(0.15, 'rgba(0,0,0,0)'); gr.addColorStop(0.85, 'rgba(0,0,0,0)'); gr.addColorStop(1, 'rgba(0,0,0,0.12)'); x.fillStyle = gr; x.fillRect(0, 0, N, N); }   // each panel darkens toward its edges (grime in the joints)
      const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 4; t.repeat.set(1 / 0.9, 1 / 0.9); return t; })();
    const ceilM = std(0x7c7f84, { emissive: 0x0c0d0f, roughness: 0.6, map: lining });   /* (darker, 0x7c7f84 from 0x9c9fa3: the lit dome clipped toward white over the driver - graphics review r7) */   /* (cool grey laminate: beige read as an untextured shell - graphics review r6) */   /* warm light grey GRP (the blue-navy palette read as flat unlit boxes - graphics review r4) */
    const wallM = std(0x6b6a67, { emissive: 0x0e0d0c, roughness: 0.66, map: lining });
    const surroundM = std(0x2b2c2e, { roughness: 0.5, emissive: 0x060606, map: lining });
    const blackM = std(0x0b0c0e, { roughness: 0.6 }), deskM = std(0x5a5c61, { emissive: 0x0d0d0f, roughness: 0.48, metalness: 0.15 }), deskTop = std(0xffffff, { map: this._deskPanel(), emissive: 0x16181b, roughness: 0.9 });   /* (0.65: the cab light's gloss lay across the door legends as a bright smear - blind review r47) */
    const R = 1.085, YC = 1.487, FL = 0.695, zf = -19.62, zr = -17.85;
    const add = (o) => { g.add(o); return o; };
    const prof = []; prof.push([-R, FL], [-R, YC]); for (let i = 1; i < 24; i++) { const a = Math.PI - Math.PI * i / 24; prof.push([R * Math.cos(a), YC + R * Math.sin(a)]); } prof.push([R, YC], [R, FL]);
    const arc = [0]; for (let i = 1; i < prof.length; i++) arc.push(arc[i - 1] + Math.hypot(prof[i][0] - prof[i - 1][0], prof[i][1] - prof[i - 1][1]));
    // tube strip between z0..z1; skip(i) drops profile segment i (side window opening)
    const strip = (z0, z1, mat, pick, skip) => { const pos = [], uv = [], idx = []; let n = 0;
      for (let i = 0; i < prof.length - 1; i++) { if (skip && skip(i)) continue; const A = prof[i], B = prof[i + 1], my = (A[1] + B[1]) / 2; if (pick && !pick(my)) continue;
        pos.push(A[0], A[1], z0 - zc, B[0], B[1], z0 - zc, B[0], B[1], z1 - zc, A[0], A[1], z1 - zc); uv.push(arc[i], z0, arc[i + 1], z0, arc[i + 1], z1, arc[i], z1);   /* metres: arc length x cab z */ idx.push(n, n + 1, n + 2, n, n + 2, n + 3); n += 4; }
      // radial normals (inward), so the shell shades as one smooth curve: per-quad normals showed every one of the 24 facets as a band
      const nor = []; for (let k = 0; k < pos.length; k += 3) { const x = pos[k], y = pos[k + 1]; if (y > YC + 1e-4) { const l = Math.hypot(x, y - YC) || 1; nor.push(-x / l, -(y - YC) / l, 0); } else nor.push(-Math.sign(x), 0, 0); }
      const ge = new THREE.BufferGeometry(); ge.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); ge.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3)); ge.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); ge.setIndex(idx); return add(new THREE.Mesh(ge, mat)); };
    const w0 = ey.z - 0.62, w1 = ey.z + 0.30;                                   // left side window z range
    const inWin = (i) => { const l = prof[i][0] <= 0 && prof[i + 1][0] <= 0, r = prof[i][0] >= 0 && prof[i + 1][0] >= 0; const y0 = Math.min(prof[i][1], prof[i + 1][1]), y1 = Math.max(prof[i][1], prof[i + 1][1]); return (l || r) && y0 >= 1.2 && y1 <= 2.03 && Math.abs(prof[i][0]) > 0.9; };
    const lowSeg = (my) => my < 1.30, hiSeg = (my) => my >= 1.30;
    strip(zf, zr, wallM, lowSeg); strip(zf, w0, ceilM, hiSeg); strip(w0, w1, ceilM, hiSeg, inWin); strip(w1, zr, ceilM, hiSeg);
    // window frame bars: a slim satin-metal glazing bar (12 mm in flat black, 0.7 m from the eye, they read as "a thick, blocky black tube" - blind reviews r141, r142)
    const frameM = std(0x3a3e44, { metalness: 0.55, roughness: 0.4 });
    const bar = (a, b, r, m) => { const d = new THREE.Vector3().subVectors(b, a), L = d.length(); const c = new THREE.Mesh(new THREE.CylinderGeometry(r, r, L, 12), m); c.position.copy(a).addScaledVector(d, 0.5); c.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize()); return add(c); };
    for (const side of [-1, 1]) { const ids = []; for (let i = 0; i < prof.length - 1; i++) if (inWin(i) && Math.sign(prof[i][0] + prof[i + 1][0]) === side) ids.push(i);
      const pts = ids.map((i) => prof[i]).concat([prof[ids[ids.length - 1] + 1]]);
      for (const zz of [w0, w1]) for (let k = 0; k < pts.length - 1; k++) bar(new THREE.Vector3(pts[k][0], pts[k][1], zz - zc), new THREE.Vector3(pts[k + 1][0], pts[k + 1][1], zz - zc), 0.006, frameM);
      for (const p of [pts[0], pts[pts.length - 1]]) bar(new THREE.Vector3(p[0], p[1], w0 - zc), new THREE.Vector3(p[0], p[1], w1 - zc), 0.006, frameM); }
    /* the left side wall under the window was one blank grey sheet (blind reviews r91 - r93: "a huge blank grey panel", "looks unfinished"): a side
       switch panel with its labels, a handset in a cradle, a grab rail along the window sill, and a fire extinguisher on its bracket by the floor */
    { const c = document.createElement('canvas'); c.width = 512; c.height = 256; const x = c.getContext('2d');
      x.fillStyle = '#2e3034'; x.fillRect(0, 0, 512, 256); x.strokeStyle = '#6a6e74'; x.lineWidth = 4; x.strokeRect(6, 6, 500, 244);
      x.fillStyle = '#9097a0'; for (const [px, py] of [[20, 20], [492, 20], [20, 236], [492, 236]]) { x.beginPath(); x.arc(px, py, 6, 0, 7); x.fill(); }
      x.font = '600 22px Arial, sans-serif'; x.textAlign = 'center'; x.fillStyle = '#c8ccd2';
      ['DOOR ISOL', 'SALOON LT', 'P.A.', 'HEATER'].forEach((t, i) => { const cx = 70 + i * 124; x.fillText(t, cx, 206); x.fillStyle = '#15171a'; x.fillRect(cx - 22, 70, 44, 90); x.fillStyle = '#c8ccd2'; });
      x.font = '700 20px Arial, sans-serif'; x.fillStyle = '#e8c850'; x.fillText('CAB SIDE PANEL', 256, 44);
      const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 4;
      const sx = -R + 0.006, z0 = zf + 0.2, z1 = zf + 0.85, zm = (z0 + z1) / 2 - zc, panelM = std(0xffffff, { map: tex, roughness: 0.55, side: THREE.FrontSide });
      const pl = add(new THREE.Mesh(new THREE.PlaneGeometry(z1 - z0, 0.32), panelM)); pl.rotation.y = Math.PI / 2; pl.position.set(sx + 0.012, 1.02, zm);
      add(new THREE.Mesh(new THREE.BoxGeometry(0.02, 0.34, z1 - z0 + 0.03), surroundM)).position.set(sx + 0.003, 1.02, zm);
      const sw = std(0xb8bcc2, { roughness: 0.3, metalness: 0.7 });
      for (let i = 0; i < 4; i++) { const zz = z0 + (70 + i * 124) / 512 * (z1 - z0) - zc; const t = add(new THREE.Mesh(new THREE.CylinderGeometry(0.005, 0.007, 0.045, 8), sw)); t.rotation.z = Math.PI / 2 - (i % 2 ? 0.45 : -0.45); t.position.set(sx + 0.035, 1.045, zz); }
      const rail = std(0x9aa0a8, { roughness: 0.25, metalness: 0.85 });
      bar(new THREE.Vector3(sx + 0.06, 1.24, z0 - zc), new THREE.Vector3(sx + 0.06, 1.24, w1 - 0.05 - zc), 0.014, rail);
      for (const zz of [z0, w1 - 0.05]) bar(new THREE.Vector3(sx, 1.24, zz - zc), new THREE.Vector3(sx + 0.06, 1.24, zz - zc), 0.01, rail);
      const hs = add(new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.2, 0.07), blackM)); hs.position.set(sx + 0.03, 0.95, z1 + 0.12 - zc);
      add(new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.05, 0.22), blackM)).position.set(sx + 0.055, 1.07, z1 + 0.12 - zc);
      const red = std(0xb01818, { roughness: 0.35, metalness: 0.2 }), ex = add(new THREE.Mesh(new THREE.CylinderGeometry(0.065, 0.065, 0.42, 16), red)); ex.position.set(sx + 0.09, FL + 0.27, z1 + 0.45 - zc);
      add(new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.05, 0.06, 12), blackM)).position.set(sx + 0.09, FL + 0.51, z1 + 0.45 - zc);
      add(new THREE.Mesh(new THREE.BoxGeometry(0.02, 0.06, 0.16), blackM)).position.set(sx + 0.012, FL + 0.38, z1 + 0.45 - zc); }
    /* and the strip of wall between the side window and the windscreen, the blank grey in both cab shots: a notice plate and a grab handle */
    { const c = document.createElement('canvas'); c.width = 256; c.height = 160; const x = c.getContext('2d');
      x.fillStyle = '#d8d6cf'; x.fillRect(0, 0, 256, 160); x.fillStyle = '#e2b51c'; x.fillRect(0, 0, 256, 44);
      x.fillStyle = '#111'; x.font = '700 26px Arial, sans-serif'; x.textAlign = 'center'; x.fillText('CAB 1', 128, 32);
      x.font = '600 20px Arial, sans-serif'; ['NO UNAUTHORISED', 'PERSONS', 'BEYOND THIS POINT'].forEach((t, i) => x.fillText(t, 128, 78 + i * 26));
      x.fillStyle = '#7a7f86'; for (const [px, py] of [[10, 10], [246, 10], [10, 150], [246, 150]]) { x.beginPath(); x.arc(px, py, 4, 0, 7); x.fill(); }
      const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 4;
      const zm = (zf + w0) / 2 - zc, wz = Math.max(0.1, Math.min(0.22, w0 - zf - 0.04)), y = 1.86, px = -Math.sqrt(R * R - (y - YC) * (y - YC)) + 0.012;
      const pl = add(new THREE.Mesh(new THREE.PlaneGeometry(wz, wz * 0.625), std(0xffffff, { map: tex, roughness: 0.5, side: THREE.FrontSide }))); { const n = new THREE.Vector3(-px, YC - y, 0).normalize(), u = new THREE.Vector3(0, 1, 0).addScaledVector(n, -n.y).normalize(); pl.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(new THREE.Vector3().crossVectors(u, n), u, n)); } pl.position.set(px, y, zm);   /* square to the curved wall, which leans in above the waist */
      const rail = std(0x9aa0a8, { roughness: 0.25, metalness: 0.85 }), hz = zf + 0.035 - zc, hx = -R + 0.07;
      bar(new THREE.Vector3(hx, 1.15, hz), new THREE.Vector3(hx, 1.75, hz), 0.013, rail);
      for (const yy of [1.15, 1.75]) bar(new THREE.Vector3(-R + 0.005, yy, hz), new THREE.Vector3(hx, yy, hz), 0.009, rail); }
    // front wall with three windscreen bays (driver / centre evacuation door / right); frames are the black wall between them
    { const sh = new THREE.Shape(); sh.moveTo(prof[0][0], prof[0][1]); for (const p of prof) sh.lineTo(p[0], p[1]);
      const arch = (x) => Math.abs(x) >= R ? FL : YC + Math.sqrt(R * R - x * x);
      // each bay's head follows the arch (straight heads between two corners crossed the bays as a black X - graphics review r5), corners rounded
      for (const [xa, xb] of [[-1.0, -0.247], [-0.232, 0.232], [0.247, 1.0]]) {   /* (1.5 cm mullions, were 3.5 cm and read as a thick post across the forward view - graphics review r8) */ const top = (x) => arch(x) - 0.07, rc = 0.05, h = new THREE.Path();
        h.moveTo(xa + rc, 1.40); h.lineTo(xb - rc, 1.40); h.quadraticCurveTo(xb, 1.40, xb, 1.40 + rc); h.lineTo(xb, top(xb) - rc);
        h.quadraticCurveTo(xb, top(xb), xb - Math.sign(xb - xa) * rc * 0.7, top(xb - rc * 0.7));
        for (let k = 1; k < 16; k++) { const x = (xb - rc * 0.7) + ((xa + rc * 0.7) - (xb - rc * 0.7)) * k / 16; h.lineTo(x, top(x)); }
        h.lineTo(xa + rc * 0.7, top(xa + rc * 0.7)); h.quadraticCurveTo(xa, top(xa), xa, top(xa) - rc); h.lineTo(xa, 1.40 + rc); h.quadraticCurveTo(xa, 1.40, xa + rc, 1.40); sh.holes.push(h); }
      // a moulded surround: extruded with a bevel, so each windscreen bay has a rounded reveal that catches the cab light
      const fg = new THREE.ExtrudeGeometry(sh, { depth: 0.035, bevelEnabled: true, bevelThickness: 0.014, bevelSize: 0.005, bevelSegments: 3, curveSegments: 6 });
      const fm = new THREE.Mesh(fg, surroundM); fm.position.z = zf - zc - 0.01; add(fm);
      // central door: thin grey handle strip + hinge line
      { const hm = std(0x3c4046, { metalness: 0.6, roughness: 0.4 }), hd = new THREE.Mesh(new THREE.BoxGeometry(0.018, 0.2, 0.012), hm); hd.position.set(0.21, 1.62, zf + 0.035 - zc); add(hd);   /* (in pale grey it caught the cab light: a stray white rod floating in front of the desk - graphics review r56) */
        for (const dy of [-0.085, 0.085]) { const so = new THREE.Mesh(new THREE.BoxGeometry(0.014, 0.014, 0.03), hm); so.position.set(0.21, 1.62 + dy, zf + 0.018 - zc); add(so); } } }   /* stand-offs into the door */
    // rear partition (solid, with a small door window) and floor
    { const sh = new THREE.Shape(); sh.moveTo(prof[0][0], prof[0][1]); for (const p of prof) sh.lineTo(p[0], p[1]);
      const h = new THREE.Path(); h.moveTo(-0.55, 1.5); h.lineTo(-0.15, 1.5); h.lineTo(-0.15, 2.05); h.lineTo(-0.55, 2.05); h.lineTo(-0.55, 1.5); sh.holes.push(h);
      const pm = new THREE.Mesh(new THREE.ShapeGeometry(sh), wallM); pm.position.z = zr - zc; add(pm); }
    { const fl = new THREE.Mesh(new THREE.PlaneGeometry(2 * R, zr - zf), std(0x23262a)); fl.rotation.x = -Math.PI / 2; fl.position.set(0, FL + 0.01, (zf + zr) / 2 - zc); add(fl); }
    // desk: extruded side profile (z, y): cowl at the glass, sloping down toward the driver
    { const sh = new THREE.Shape(); const P = [[0.02, FL], [0.02, 1.50], [0.28, 1.50], [0.58, 1.37], [0.60, 1.34], [0.60, FL]]; sh.moveTo(zf + P[0][0], P[0][1]); for (const p of P) sh.lineTo(zf + p[0], p[1]);
      const ge = new THREE.ExtrudeGeometry(sh, { depth: 2 * R - 0.02, bevelEnabled: false }); ge.rotateY(-Math.PI / 2); ge.translate(R - 0.01, 0, -zc);
      { const c = document.createElement('canvas'); c.width = c.height = 256; const g = c.getContext('2d'), id = g.createImageData(256, 256);   // a moulded-plastic grain: the desk was one flat dark plane (graphics review r11: 'a huge featureless slab')
        let sd = 9; const rnd = () => ((sd = (sd * 16807) % 2147483647) / 2147483647); for (let i = 0; i < 256 * 256; i++) { const v = 150 + rnd() * 70; id.data.set([v, v, v, 255], i * 4); } g.putImageData(id, 0, 0);
        const bump = new THREE.CanvasTexture(c); bump.wrapS = bump.wrapT = THREE.RepeatWrapping; bump.repeat.set(9, 9); deskM.bumpMap = bump; deskM.bumpScale = 0.6; deskM.roughnessMap = bump; deskM.roughness = 0.62; deskM.needsUpdate = true; }
      { const seam = std(0x050506, { roughness: 0.7 }), trim = std(0x8a8d92, { roughness: 0.35, metalness: 0.7 }), Wd = 2 * R - 0.08, zF = zf + 0.603 - zc;   // the knee panel: two shut lines, a brushed kick strip and a louvre for the cab heater
        for (const y of [1.18, 0.92]) { const m = new THREE.Mesh(new THREE.BoxGeometry(Wd, 0.006, 0.006), seam); m.position.set(0, y, zF); add(m); }
        for (const x of [-0.42, 0.42]) { const m = new THREE.Mesh(new THREE.BoxGeometry(0.006, 0.26, 0.006), seam); m.position.set(x, 1.05, zF); add(m); }
        { const m = new THREE.Mesh(new THREE.BoxGeometry(Wd, 0.05, 0.01), trim); m.position.set(0, FL + 0.06, zF); add(m); }
        for (let i = 0; i < 7; i++) { const m = new THREE.Mesh(new THREE.BoxGeometry(0.30, 0.008, 0.012), seam); m.position.set(0.62, 0.80 + i * 0.015, zF); add(m); } }
      add(new THREE.Mesh(ge, deskM)); const top = new THREE.Mesh(new THREE.BoxGeometry(2 * R - 0.04, 0.012, 0.32), [deskM, deskM, deskTop, deskM, deskM, deskM]); { const rk = Math.atan2(0.13, 0.30); top.position.set(0, 1.50 - 0.16 * 0.13 / 0.30 + 0.001 - 0.006 / Math.cos(rk), zf + 0.44 - zc); top.rotation.x = rk; } add(top); }   /* (on the desk's rake, its face 1 mm proud: tilted the other way it rose 6 cm above the desk's nose, buried the door buttons and every legend behind them, and the buttons' undersides hung below its edge as dark half-ovals - blind reviews r140, r141) */   /* (texture on the top face only: the 12 mm front edge carried a squashed second copy of the legends - blind review r117) */
    const deskY = (u) => 1.50 - Math.max(0, u - 0.28) * (0.13 / 0.30);    // desk top height at u metres behind the glass
    // TMS screens: bezel + display, turned toward the driver's eye
    const eyeV = new THREE.Vector3(ey.x, ey.y, ey.z);
    const screen = (x, u, w, h, tx, ratio) => { const gr = new THREE.Group(); gr.position.set(x, deskY(u) + h * 0.45, zf + u - zc); const bz = new THREE.Mesh(new THREE.BoxGeometry(w + 0.03, h + 0.03, 0.03), blackM); bz.position.z = -0.016; gr.add(bz);
      const pl = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: tx, toneMapped: false })); pl.position.z = 0.002; gr.add(pl);
      const uv = pl.geometry.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setY(i, 1 - uv.getY(i)); add(gr); gr.lookAt(eyeV.x, eyeV.y - 0.12, eyeV.z - zc); return gr; };
    screen(-0.92, 0.22, 0.34, 0.34 * 320 / 512, texTms);
    // controls on the driver's right: master controller (traction) and brake handle, door buttons, emergency mushroom
    const cyl = (r, h, x, y, z, m, rx = 0) => { const c = new THREE.Mesh(new THREE.CylinderGeometry(r, r, h, 16), m); c.position.set(x, y, z - zc); c.rotation.x = rx; return add(c); };
    const steel = std(0xb9bdc2, { metalness: 0.6, roughness: 0.35 }), redM = std(0xb02020, { emissive: 0x300808 }), grip = std(0x1a1b1e, { roughness: 0.55 });
    const rubber = std(0x15171a, { roughness: 0.9 });
    const handle = (x, u, kind) => { const y0 = deskY(u);
      // a quadrant housing standing proud of the desk, the lever in a slot along it (graphics review r6: "cones on stalks")
      { /* a bevelled quadrant, its curved top carrying the slot and the notch marks (graphics review r17: "controllers are cubes on sticks") */
        const R = 0.16, t0 = Math.asin(0.11 / R), arc = (r, h0) => { const sh = new THREE.Shape(); sh.moveTo(-r * Math.sin(t0), 0); for (let i = 0; i <= 18; i++) { const t = -t0 + 2 * t0 * i / 18; sh.lineTo(r * Math.sin(t), r * Math.cos(t) - R * Math.cos(t0) + h0); } sh.lineTo(r * Math.sin(t0), 0); return sh; };
        const quad = (sh, w, bev, m, dx = 0) => { const g = new THREE.ExtrudeGeometry(sh, { depth: w, bevelEnabled: bev > 0, bevelThickness: bev, bevelSize: bev, bevelSegments: 3, curveSegments: 8 }); g.translate(0, 0, -w / 2); g.rotateY(Math.PI / 2);
          const ms = new THREE.Mesh(g, m); ms.position.set(x + dx, y0 + 0.004, zf + u - zc); ms.rotation.x = -0.4; return add(ms); };
        quad(arc(R, 0), 0.09, 0.008, std(0x2a2c30, { metalness: 0.45, roughness: 0.42 }));
        quad(arc(R + 0.0015, 0.0015), 0.016, 0, std(0x050506, { roughness: 0.8 }));   // the gate slot
        const cy0 = y0 + 0.004 - R * Math.cos(t0);
        for (let k = 0; k < 7; k++) { const t = -t0 * 0.85 + (2 * t0 * 0.85) * k / 6, nt = new THREE.Mesh(new THREE.BoxGeometry(0.022, 0.003, 0.005), std(k === 3 ? 0xe0b020 : 0xd8d8d0, { emissive: 0x202020 }));
          const ly = (R + 0.009) * Math.cos(t), lz = (R + 0.009) * Math.sin(t), c = Math.cos(-0.4), s_ = Math.sin(-0.4);
          nt.position.set(x + 0.03, cy0 + ly * c - lz * s_ + R * Math.cos(t0) * (1 - c), zf + u - zc + ly * s_ + lz * c - R * Math.cos(t0) * s_); nt.rotation.x = -0.4 + t; add(nt); } }
      /* a ribbed rubber bellows boot, and grips turned with a barrel and finger ridges (blind reviews r112, r113: "levers are boxes and cylinders, basic primitives") */
      const lathe = (prof, seg = 20) => new THREE.LatheGeometry(prof.map(([r_, y_]) => new THREE.Vector2(r_, y_)), seg);
      const ga = new THREE.Mesh(lathe(Array.from({ length: 13 }, (_, i) => [0.017 + 0.006 * (i / 12) + (i % 2 ? 0.0045 : 0), -0.0125 + 0.025 * (i / 12)]).reverse()), rubber); ga.position.set(x, y0 + 0.06, zf + u - zc); add(ga);   // boot
      const grip2 = (a, b, r, m) => { const d = new THREE.Vector3().subVectors(b, a), L = d.length(), n = 28;
        const prof = []; for (let i = 0; i <= n; i++) { const t = i / n; prof.push([r * (0.82 + 0.22 * Math.sin(Math.PI * t)) * (1 - 0.07 * (0.5 + 0.5 * Math.cos(2 * Math.PI * 4 * t))), -L / 2 + L * t]); }
        prof.unshift([0.0001, -L / 2]); prof.push([0.0001, L / 2]);
        const c = new THREE.Mesh(lathe(prof, 18), m); c.position.copy(a).addScaledVector(d, 0.5); c.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize()); return add(c); };
      const SL = 0.10;   /* (0.12: the T's red knob stood over the BC gauge from the seat - blind reviews r140, r141) */
      { const st = cyl(0.009, SL, x, y0 + 0.06 + SL / 2, zf + u + 0.02, steel); st.rotation.x = 0.35; }
      const ty = y0 + 0.06 + SL / 2 + SL / 2 * Math.cos(0.35) + 0.008, tz = zf + u + 0.02 + SL / 2 * Math.sin(0.35) - zc;   // the raked stem's tip: the grip sits on it
      if (kind === 'T') { const yw = 0.6, cx = Math.cos(yw), sz = Math.sin(yw);   /* the bar turned, its knob end toward the driver's hand */
        grip2(new THREE.Vector3(x - 0.065 * cx, ty, tz - 0.065 * sz), new THREE.Vector3(x + 0.065 * cx, ty, tz + 0.065 * sz), 0.018, grip);   // T-handle, dead-man grip
        const k = new THREE.Mesh(new THREE.SphereGeometry(0.021, 12, 8), redM); k.position.set(x + 0.068 * cx, ty, tz + 0.068 * sz); add(k);
        const e = new THREE.Mesh(new THREE.SphereGeometry(0.018, 12, 8), grip); e.position.set(x - 0.066 * cx, ty, tz - 0.066 * sz); add(e); }
      else { grip2(new THREE.Vector3(x, ty, tz - 0.05), new THREE.Vector3(x, ty, tz + 0.05), 0.018, grip);
        for (const d of [-0.05, 0.05]) { const e = new THREE.Mesh(new THREE.SphereGeometry(0.018, 12, 8), grip); e.position.set(x, ty, tz + d); add(e); } } };
    handle(-0.20, 0.40, 'T');       // master controller
    handle(-0.56, 0.40, 'lever');   // brake handle
    const bez = std(0x5a5f66, { metalness: 0.5, roughness: 0.4 });
    [[0x2d9a55], [0x2d9a55], [0xc98a1c], [0xd8d8d0], [0x2c6fb0]].forEach(([c], i) => { cyl(0.024, 0.008, -0.40 + i * 0.075, deskY(0.47) + 0.002, zf + 0.47, bez, 0.4); cyl(0.016, 0.014, -0.40 + i * 0.075, deskY(0.47) + 0.008, zf + 0.47, std(c, { emissive: c, emissiveIntensity: 0.12 }), 0.4); });
    cyl(0.016, 0.04, 0.05, deskY(0.34) + 0.02, zf + 0.34, bez);                       // emergency mushroom: stem, domed red head
    { const mh = new THREE.Mesh(new THREE.SphereGeometry(0.04, 18, 8, 0, Math.PI * 2, 0, Math.PI / 2), redM); mh.scale.y = 0.55; mh.position.set(0.05, deskY(0.34) + 0.04, zf + 0.34 - zc); add(mh); }
    /* toggle switches: each on a knurled bezel nut, a slim lever with a black ball tip thrown to ON or OFF, and a pilot lamp above its legend
       (blind reviews r146, r147: "the ON / LIGHTS panel is a bare slab with stub toggles") */
    [[1, 0x3fbf5a], [0, 0x3a3a30], [1, 0xd89a2a], [0, 0x3a3a30]].forEach(([up, lc], i) => { const x = 0.36 + i * 0.12, y = deskY(0.44), ballM = std(0x0d0e10, { roughness: 0.35 });
      cyl(0.015, 0.006, x, y + 0.003, zf + 0.44, bez); cyl(0.009, 0.006, x, y + 0.008, zf + 0.44, steel);
      const tilt = up ? -0.45 : 0.45, lv = new THREE.Mesh(new THREE.CylinderGeometry(0.0028, 0.0042, 0.034, 8).translate(0, 0.017, 0), steel); lv.position.set(x, y + 0.01, zf + 0.44 - zc); lv.rotation.x = tilt; add(lv);
      const tip = new THREE.Mesh(new THREE.SphereGeometry(0.0062, 10, 8), ballM); tip.position.set(x, y + 0.01 + Math.cos(tilt) * 0.034, zf + 0.44 - zc + Math.sin(tilt) * 0.034); add(tip);
      cyl(0.011, 0.004, x, deskY(0.555) + 0.002, zf + 0.555, bez); cyl(0.0075, 0.007, x, deskY(0.555) + 0.005, zf + 0.555, std(lc, { emissive: lc, emissiveIntensity: up ? 1.2 : 0.05, roughness: 0.3 })); });
    /* the driver's things on the bare right of the desk (blind reviews r125, r126: "a large empty flat slab"): a radio handset in its cradle with a coiled cord,
       and the duty card in a clip, both lying on the desk's rake */
    { const rake = Math.atan2(0.13, 0.30), plas = std(0x1c1d20, { roughness: 0.5 }), on = (o, x, u, lift) => { o.position.set(x, deskY(u) + lift, zf + u - zc); o.rotation.x = rake; return add(o); };
      const cr = new THREE.Group(); { const b = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.026, 0.085), plas); cr.add(b);
        const hs = new THREE.Mesh(new THREE.CapsuleGeometry(0.019, 0.15, 4, 10).rotateZ(Math.PI / 2), grip); hs.position.set(0, 0.03, -0.004); cr.add(hs);
        for (const sx of [-1, 1]) { const ear = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.026, 0.03, 14), grip); ear.position.set(sx * 0.095, 0.032, 0.006); cr.add(ear); }
        const kp = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.004, 0.035), std(0x2d6a3e, { emissive: 0x2d6a3e, emissiveIntensity: 0.25 })); kp.position.set(0, 0.0145, 0.03); cr.add(kp);
        const pts = []; for (let i = 0; i <= 160; i++) { const t = i / 160, a = t * Math.PI * 2 * 14; pts.push(new THREE.Vector3(-0.12 - t * 0.09 + Math.cos(a) * 0.008, 0.0 + Math.sin(a) * 0.008, 0.0 - t * 0.02)); }
        cr.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 320, 0.0028, 5), plas)); }
      /* a soft contact shadow under each, on the desk (blind review r129, r130: "the duty card floats on the desk without a shadow") */
      const shc = document.createElement('canvas'); shc.width = 64; shc.height = 64; { const q = shc.getContext('2d'); q.filter = 'blur(6px)'; q.fillStyle = 'rgba(0,0,0,0.75)'; q.fillRect(12, 12, 40, 40); }
      const shT = new THREE.CanvasTexture(shc), shM = new THREE.MeshBasicMaterial({ map: shT, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -4 });
      const shadow = (w, d, dy) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, d).rotateX(-Math.PI / 2), shM); m.position.y = dy; m.renderOrder = 1; return m; };
      cr.add(shadow(0.4, 0.15, -0.0125));
      on(cr, 0.30, 0.31, 0.014).rotation.y = 0.1;
      const cv = document.createElement('canvas'); cv.width = 256; cv.height = 340; const g = cv.getContext('2d'); g.fillStyle = '#efeadb'; g.fillRect(0, 0, 256, 340);
      g.fillStyle = '#1f2a44'; g.fillRect(0, 0, 256, 34); g.fillStyle = '#fff'; g.font = '700 18px Arial'; g.fillText('DUTY 14   OUTER', 12, 24); g.fillStyle = '#222'; g.font = '13px monospace';
      const st = ['Govan', 'Ibrox', 'Cessnock', 'Kinning Pk', 'Shields Rd', 'W Street', 'Bridge St', 'St Enoch', 'Buchanan St', 'Cowcaddens', "St George's X", 'Kelvinbridge', 'Hillhead', 'Kelvinhall', 'Partick'];
      st.forEach((n, i) => { const y = 54 + i * 18.5; g.fillText(n, 12, y); g.fillText('07:' + String(12 + i * 2 + (i > 6 ? 1 : 0)).padStart(2, '0'), 190, y); g.fillStyle = 'rgba(0,0,0,0.12)'; g.fillRect(10, y + 4, 236, 1); g.fillStyle = '#222'; });
      const ct = new THREE.CanvasTexture(cv); ct.colorSpace = THREE.SRGBColorSpace; ct.anisotropy = 8;
      const card = new THREE.Group(); { const pm = new THREE.Mesh(new THREE.BoxGeometry(0.15, 0.003, 0.2), [plas, plas, std(0xc9c4b6, { map: ct, roughness: 0.85 }), plas, plas, plas]); card.add(pm);
        const clip = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.008, 0.022), steel); clip.position.set(0, 0.005, -0.09); card.add(clip); card.add(shadow(0.22, 0.28, -0.0022)); }
      on(card, -0.38, 0.31, 0.0035).rotation.y = 0.1; card.scale.setScalar(0.85); }   /* (a size smaller: at full size it lay over the brake quadrant's 'EMER' - blind review r142) */
    // two analogue gauges in the cowl (brake cylinder / main reservoir), faces turned to the driver; right of the master controller's red knob, which stood over the BC dial from the seat (blind reviews r140, r141)
    { const dial = (label, red) => { const c = document.createElement('canvas'); c.width = c.height = 128; const x = c.getContext('2d'); x.fillStyle = '#0d0f11'; x.fillRect(0, 0, 128, 128); x.fillStyle = '#f1efe6'; x.beginPath(); x.arc(64, 64, 58, 0, 7); x.fill();
        x.strokeStyle = '#1a1a1a'; x.lineWidth = 2; for (let k = 0; k <= 10; k++) { const a = Math.PI * (0.75 + 1.5 * k / 10); x.beginPath(); x.moveTo(64 + Math.cos(a) * 44, 64 + Math.sin(a) * 44); x.lineTo(64 + Math.cos(a) * (k % 5 ? 52 : 56), 64 + Math.sin(a) * (k % 5 ? 52 : 56)); x.stroke(); }
        x.strokeStyle = '#c0281e'; x.lineWidth = 5; x.beginPath(); x.arc(64, 64, 50, Math.PI * (0.75 + 1.5 * red), Math.PI * 2.25); x.stroke();
        x.fillStyle = '#222'; x.font = '700 14px Arial'; x.textAlign = 'center'; x.fillText(label, 64, 92); x.font = '600 10px Arial'; x.fillText('bar', 64, 40);
        x.strokeStyle = '#111'; x.lineWidth = 3; const a = Math.PI * (0.75 + 1.5 * (label === 'BC' ? 0.42 : 0.7)); x.beginPath(); x.moveTo(64, 64); x.lineTo(64 + Math.cos(a) * 46, 64 + Math.sin(a) * 46); x.stroke(); x.fillStyle = '#111'; x.beginPath(); x.arc(64, 64, 5, 0, 7); x.fill();
        const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; };
      [['BC', 0.85, 0.03], ['MR', 0.9, 0.165]].forEach(([lab, red, x]) => { const gr = new THREE.Group(); gr.position.set(x, 1.556, zf + 0.15 - zc);
        const rim = new THREE.Mesh(new THREE.CylinderGeometry(0.052, 0.056, 0.03, 24), std(0x2a2e33, { metalness: 0.5, roughness: 0.4 })); rim.rotation.x = Math.PI / 2; gr.add(rim);
        const face = new THREE.Mesh(new THREE.CircleGeometry(0.046, 24), new THREE.MeshStandardMaterial({ map: dial(lab, red), roughness: 0.3, emissive: 0xffffff, emissiveIntensity: 0.08, emissiveMap: null })); face.position.z = 0.016; gr.add(face);
        add(gr); gr.lookAt(eyeV.x, eyeV.y, eyeV.z - zc); }); }
    // on the cowl, right of the gauges: the platform CCTV monitor (four camera tiles) and a strip of lit rocker switches
    { const cv = document.createElement('canvas'); cv.width = 512; cv.height = 320; const x = cv.getContext('2d'); x.fillStyle = '#050607'; x.fillRect(0, 0, 512, 320);
      let h = 77; const rnd = () => ((h = Math.imul(h ^ (h >>> 13), 1274126177) + 1) >>> 0) / 4294967296;
      /* each tile a camera looking down the platform (blind reviews r114, r115: "the CCTV monitor shows placeholder grey wedges"): the vault and its
         light strips, the tiled wall with its orange frieze, the train's side with its doors, the yellow edge line, riders - in a cool CCTV grade */
      for (let k = 0; k < 4; k++) { const ox = 8 + (k % 2) * 250, oy = 8 + Math.floor(k / 2) * 152, w = 244, hh = 146, vx = ox + w * (0.42 + 0.16 * rnd()), vy = oy + hh * 0.42, flip = k % 2 ? -1 : 1;
        x.save(); x.beginPath(); x.rect(ox, oy, w, hh); x.clip();
        x.fillStyle = '#8e969c'; x.fillRect(ox, oy, w, hh);
        const poly = (pts, c) => { x.fillStyle = c; x.beginPath(); x.moveTo(pts[0][0], pts[0][1]); for (const q of pts.slice(1)) x.lineTo(q[0], q[1]); x.closePath(); x.fill(); };
        const L = flip > 0 ? ox : ox + w, R = flip > 0 ? ox + w : ox;
        poly([[L, oy], [R, oy], [vx, vy]], '#b9bfc2');                                    /* vault */
        for (let j = 0; j < 7; j++) { const t = 1 - j / 7, t2 = 1 - (j + 0.45) / 7; x.strokeStyle = '#f4f6f2'; x.lineWidth = 3 * t; x.beginPath(); x.moveTo(vx + (ox + w * 0.5 - vx) * t, vy + (oy - vy) * t); x.lineTo(vx + (ox + w * 0.5 - vx) * t2, vy + (oy - vy) * t2); x.stroke(); }
        poly([[R, oy], [R, oy + hh * 0.86], [vx, vy]], '#d2d4d0');                        /* tiled wall */
        x.strokeStyle = 'rgba(90,96,100,0.35)'; x.lineWidth = 1; for (let j = 1; j < 12; j++) { const t = j / 12; x.beginPath(); x.moveTo(vx, vy); x.lineTo(R, oy + hh * 0.86 * t); x.stroke(); }
        poly([[R, oy + hh * 0.28], [R, oy + hh * 0.36], [vx, vy + 1], [vx, vy - 1]], '#c2783a');   /* orange frieze */
        poly([[L, oy + hh * 0.08], [L, oy + hh * 0.78], [vx, vy + 3], [vx, vy - 4]], '#e4e4df');   /* train side */
        poly([[L, oy + hh * 0.2], [L, oy + hh * 0.42], [vx, vy - 1], [vx, vy - 3]], '#3a3f45');    /* its window band */
        for (let d = 0; d < 4; d++) { const t0 = 1 - d * 0.24, t1 = t0 - 0.1; const ex = (t) => vx + (L - vx) * t, ey = (t, f) => vy + (oy + hh * f - vy) * t;
          poly([[ex(t0), ey(t0, 0.14)], [ex(t1), ey(t1, 0.14)], [ex(t1), ey(t1, 0.78)], [ex(t0), ey(t0, 0.78)]], '#c77a36'); }   /* door leaves */
        poly([[L, oy + hh * 0.78], [R, oy + hh * 0.86], [R, oy + hh], [L, oy + hh], [vx, vy + 3]], '#9a9c98');   /* platform floor */
        poly([[L, oy + hh * 0.82], [L + flip * w * 0.12, oy + hh], [L + flip * w * 0.16, oy + hh], [vx, vy + 3]], '#e0d060');   /* yellow line */
        for (let q = 0; q < 4; q++) { const t = 0.25 + rnd() * 0.7, px = vx + (ox + w * (flip > 0 ? 0.68 : 0.32) - vx) * t + (rnd() - 0.5) * 30 * t, py = vy + (oy + hh - vy) * t * 0.95, sc = t * 1.6;
          x.fillStyle = ['#2a2d33', '#4a3a36', '#33404e', '#5a5a52'][q]; x.fillRect(px - 4 * sc, py - 26 * sc, 8 * sc, 26 * sc); x.fillStyle = '#7a6f68'; x.beginPath(); x.arc(px, py - 29 * sc, 3.2 * sc, 0, 7); x.fill(); }
        const img = x.getImageData(ox, oy, w, hh), d = img.data; for (let i = 0; i < d.length; i += 4) { const lum = 0.3 * d[i] + 0.59 * d[i + 1] + 0.11 * d[i + 2], n = (rnd() - 0.5) * 18, row = ((i / 4 / w) | 0) % 3 === 0 ? 0.88 : 1;
          d[i] = (lum * 0.55 + d[i] * 0.45) * row + n; d[i + 1] = (lum * 0.6 + d[i + 1] * 0.4) * row + n; d[i + 2] = (lum * 0.55 + d[i + 2] * 0.45 + 10) * row + n; } x.putImageData(img, ox, oy);
        x.restore();
        x.fillStyle = 'rgba(0,0,0,0.45)'; x.fillRect(ox, oy, 62, 16); x.fillStyle = '#e6e6e6'; x.font = '600 12px monospace'; x.fillText('CAM ' + (k + 1), ox + 5, oy + 12);
        x.fillStyle = 'rgba(0,0,0,0.45)'; x.fillRect(ox + w - 70, oy + hh - 16, 70, 16); x.fillStyle = '#e6e6e6'; x.font = '11px monospace'; x.fillText('08:4' + k + ':1' + (k * 3), ox + w - 66, oy + hh - 4); }
      const tx = new THREE.CanvasTexture(cv); tx.colorSpace = THREE.SRGBColorSpace;
      const gr = new THREE.Group(); gr.position.set(0.52, 1.575, zf + 0.12 - zc);
      const bz = new THREE.Mesh(new THREE.BoxGeometry(0.27, 0.18, 0.035), blackM); bz.position.z = -0.018; gr.add(bz);
      const sc = new THREE.Mesh(new THREE.PlaneGeometry(0.24, 0.15), new THREE.MeshBasicMaterial({ map: tx, toneMapped: false, color: 0xcfcfcf })); sc.position.z = 0.001; gr.add(sc);
      add(gr); gr.lookAt(eyeV.x, eyeV.y, eyeV.z - zc);
      for (let i = 0; i < 6; i++) { const on = i % 3 !== 2, rk = new THREE.Mesh(new THREE.BoxGeometry(0.022, 0.012, 0.034), std(on ? 0x3fbf6a : 0x5a5d62, on ? { emissive: 0x1f7a3c, emissiveIntensity: 0.8 } : {})); rk.position.set(0.25 + i * 0.035, 1.507, zf + 0.2 - zc); add(rk); }
      const pl = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.006, 0.06), std(0x1b1c1f, { roughness: 0.4 })); pl.position.set(0.338, 1.502, zf + 0.2 - zc); add(pl); }
    /* (a roller sun blind here hung clear of the windscreen frame: both reviewers read it as a floating black plank - graphics review r3; removed) */
    // driver's seat (seen when looking round) and side-wall furniture
    { const sm = std(0x1d2024), sx = ey.x, sz = ey.z + 0.28; const cu = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.09, 0.46), sm); cu.position.set(sx, FL + 0.45, sz - zc); add(cu);
      const bk = new THREE.Mesh(new THREE.BoxGeometry(0.44, 0.60, 0.09), sm); bk.position.set(sx, FL + 0.82, sz + 0.24 - zc); bk.rotation.x = -0.12; add(bk);
      const hr = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.17, 0.08), sm); hr.position.set(sx, FL + 1.22, sz + 0.27 - zc); add(hr);
      cyl(0.04, 0.45, sx, FL + 0.22, sz, std(0x777b80)); }
    { const pa = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.22, 0.17), std(0x16181b)); pa.position.set(-R + 0.02, 1.55, ey.z + 0.55 - zc); add(pa);
      const ex = cyl(0.05, 0.3, R - 0.07, 1.05, zr - 0.15, redM); ex.position.y = 1.0;
      bar(new THREE.Vector3(R - 0.06, 1.2, zf + 0.9 - zc), new THREE.Vector3(R - 0.06, 1.2, zr - 0.4 - zc), 0.013, steel); }
    // ceiling LED strip
    { const led = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.012, 1.0), new THREE.MeshBasicMaterial({ color: 0xf4f6ff })); led.position.set(0, YC + R - 0.015, (zf + zr) / 2 - zc); add(led); }
    // a dimmed cab light over the desk: in a tunnel the cab took only the bore's faint ambient, so the desk, handles and labels were a black slab.
    // Short range, so it lights the cab and not the lining outside the glass.
    { const cl = new THREE.PointLight(0xfff0dc, 2.2, 2.6, 2); cl.position.set(-0.15, YC + R - 0.45, zf + 0.85 - zc); cl.name = 'cab_fill'; add(cl); }
    // instrument glow: the TMS and button legends wash the desk top (a dark desk in a dark bore read as one flat slab)
    { const gl = new THREE.PointLight(0xbcd2ee, 0.18, 0.9, 2); gl.position.set(-0.78, 1.62, zf + 0.42 - zc); gl.name = 'cab_tms_glow'; add(gl);
      const lip = new THREE.Mesh(new THREE.BoxGeometry(2 * R - 0.3, 0.006, 0.01), new THREE.MeshBasicMaterial({ color: 0xffd9a8 })); lip.position.set(0, 1.495, zf + 0.285 - zc); add(lip);
      const ll = new THREE.PointLight(0xffd9a8, 0.6, 0.7, 2); ll.position.set(-0.2, 1.47, zf + 0.33 - zc); add(ll); }
    // headlights: the bore ahead lit 20 - 40 m out, so the lining rings and the running rails read from the cab (graphics review r5: "a murky ring tunnel with no track readable")
    { const hl = new THREE.SpotLight(0xfff2dc, 90, 55, 0.42, 0.65, 1.3); hl.position.set(0, 1.05, zf - 0.35 - zc); hl.target.position.set(0, 0.55, zf - 30 - zc); hl.name = 'cab_headlight'; add(hl); add(hl.target); }
    this.cabKit = g; F.add(g);
    this.setDest('INNER CIRCLE');
  }
  /** Desk-top panel (canvas): the BoxGeometry top face maps u along +x and v = 1 at the windscreen edge, so the canvas top is the glass side.
   *  Laid out under the controls buildCab places: controller wells at x -0.56 / -0.20, the button row at x -0.40..-0.10, the mushroom at 0.05, toggles 0.36..0.72. */
  _deskPanel() {
    const THREE = this.THREE, W = 1024, H = 154, c = document.createElement('canvas'); c.width = 3 * W; c.height = 3 * H; const g = c.getContext('2d'); g.scale(3, 3);   /* (drawn at 3x: at 1x the labels were a blur from the driver's seat, and at 2x the door legend still "tiny, blurry" - blind reviews r115, r116) */
    const X = (x) => (x + 1.065) / 2.13 * W, V = (u) => (u - 0.28) / 0.32 * H;
    g.fillStyle = '#303033'; g.fillRect(0, 0, W, H);
    let h = 5; const rnd = () => ((h = Math.imul(h ^ (h >>> 13), 1274126177) + 1) >>> 0) / 4294967296;
    for (let i = 0; i < 900; i++) { const v = rnd() < 0.5 ? 0 : 255; g.fillStyle = `rgba(${v},${v},${v},0.03)`; g.fillRect(rnd() * W, rnd() * H, 2 + rnd() * 5, 2 + rnd() * 4); }
    const sub = (x0, x1, u0, u1, fill) => { g.fillStyle = fill || '#28282b'; g.fillRect(X(x0), V(u0), X(x1) - X(x0), V(u1) - V(u0)); g.strokeStyle = '#5f5f62'; g.lineWidth = 2; g.strokeRect(X(x0), V(u0), X(x1) - X(x0), V(u1) - V(u0));
      g.fillStyle = '#8c9198'; for (const [x, u] of [[x0, u0], [x1, u0], [x0, u1], [x1, u1]]) { g.beginPath(); g.arc(X(x) + (x === x0 ? 6 : -6), V(u) + (u === u0 ? 6 : -6), 2.6, 0, 7); g.fill(); } };
    const lab = (x, u, t, px, col, mw, sy = 1) => { g.font = `${sy > 1 ? 700 : 600} ${px || 11}px Arial, sans-serif`; g.fillStyle = col || '#c4c8ce'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.save(); g.translate(X(x), V(u)); g.scale(1, sy); g.fillText(t, 0, 0, mw); g.restore(); };   /* (sy: drawn tall, for the desk's nosing, seen almost edge-on from the seat - blind reviews r139, r140: the door legend "smeared and hard to read") */
    sub(-1.04, -0.68, 0.30, 0.58, '#202022');                                     // TMS plinth
    /* the plinth's near half, in front of the TMS: fault lamps and the master key (blind review r143: "the lower-left desk panel is an empty slab") */
    { const lamps = [['DOORS', '#3fbf5a'], ['BRAKE', '#3fbf5a'], ['ATP', '#3fbf5a'], ['FIRE', '#5a2020'], ['COMP', '#3fbf5a'], ['AUX', '#d89a2a'], ['HVAC', '#3fbf5a'], ['BATT', '#3fbf5a']];
      lamps.forEach(([t, col], i) => { const x = -1.005 + (i % 4) * 0.07, u = 0.44 + Math.floor(i / 4) * 0.055; g.fillStyle = '#111214'; g.beginPath(); g.arc(X(x), V(u) - 7, 7.5, 0, 7); g.fill(); g.fillStyle = col; g.beginPath(); g.arc(X(x), V(u) - 7, 5.5, 0, 7); g.fill(); g.fillStyle = 'rgba(255,255,255,0.45)'; g.beginPath(); g.arc(X(x) - 1.6, V(u) - 8.6, 1.8, 0, 7); g.fill(); lab(x, u + 0.017, t, 7.5, '#aab0b8'); });
      g.fillStyle = '#16171a'; g.beginPath(); g.arc(X(-0.72), V(0.475), 13, 0, 7); g.fill(); g.strokeStyle = '#8c9198'; g.lineWidth = 2; g.stroke(); g.fillStyle = '#b8bcc2'; g.fillRect(X(-0.72) - 2, V(0.475) - 10, 4, 20);
      lab(-0.745, 0.43, 'OFF', 7, '#8c9198'); lab(-0.695, 0.43, 'ON', 7, '#8c9198'); lab(-0.72, 0.535, 'MASTER', 7.5, '#aab0b8'); }
    sub(-0.675, -0.10, 0.31, 0.43);                                                 // controller wells
    for (const [x, a, b] of [[-0.56, 'REL', 'EMER'], [-0.20, 'OFF', 'MAX']]) { lab(x - 0.088, 0.318, a, 9); lab(x + 0.088, 0.318, b, 9, b === 'EMER' ? '#e0685a' : null);   /* (clear of the quadrant housing, 0.11 m either side of the lever: at 0.075 it stood over 'REL', 'EMER' and 'MAX' - blind review r142) */
      for (let k = 0; k < 7; k++) { g.fillStyle = '#9aa0a7'; g.fillRect(X(x - 0.06 + k * 0.02), V(0.355), 2, 6); } }
    lab(-0.56 + 0.088, 0.418, 'BRAKE', 8); lab(-0.20 - 0.1, 0.40, 'POWER', 9);   /* (beside the quadrant, on the side away from the driver's eye: at its foot, or on its left, the housing stood over the word) */
    sub(-0.45, -0.05, 0.44, 0.585);                                                // door / mode buttons
    ['LEFT', 'RIGHT', 'CLOSE', 'OPEN', 'HORN'].forEach((t, i) => lab(-0.40 + i * 0.075, 0.548, t, 10, '#f4f6f8', 27, 1.25));   /* (no 'DOORS' heading: with the panel on the desk's rake the buttons stand over it) */   /* (one word each, under 36 px: 'DOOR L'/'DOOR R' ran into each other even staggered - graphics review r9) */   /* (10 px on two staggered rows, 7.5 px could not be read - graphics review r7) */   /* (buttons 36 px apart: 'DOORS L' at 9 px ran into its neighbours - graphics review r1) */
    g.fillStyle = '#d6a818'; g.beginPath(); g.arc(X(0.05), V(0.34), 26, 0, 7); g.fill(); g.strokeStyle = '#3a300a'; g.lineWidth = 2; g.stroke();
    lab(0.05, 0.42, 'EMERGENCY', 9, '#e8c850');
    sub(0.28, 0.80, 0.30, 0.58);                                                   // switch panel
    ['LIGHTS', 'WIPER', 'CAB LT', 'DEMIST', 'RADIO'].slice(0, 4).forEach((t, i) => { lab(0.36 + i * 0.12, 0.50, t, 9); lab(0.36 + i * 0.12, 0.36, 'ON', 8, '#8c9198'); });
    sub(0.84, 1.04, 0.30, 0.58, '#202022');                                        // radio handset recess
    for (let k = 0; k < 6; k++) { g.fillStyle = '#15181c'; g.fillRect(X(0.87), V(0.33 + k * 0.025), X(1.0) - X(0.87), 3); }
    lab(0.94, 0.53, 'TRAIN RADIO', 9);
    g.fillStyle = 'rgba(0,0,0,0.35)'; g.fillRect(0, H - 6, W, 6);                // nosing shadow on the driver's edge
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 16; return t;   /* (seen at a grazing angle from the seat: 4x smeared the legends) */
  }
  /** Paints the amber LED destination display above the cab glazing (cab_dest / cab_dest_rear, UV 0..1, flipY=false). */
  setDest(text) {
    const THREE = this.THREE; if (this._destText === text) return; this._destText = text;
    const nodes = [this.byName.cab_dest, this.byName.cab_dest_rear].filter(Boolean); if (!nodes.length) return;
    if (!this._destCanvas) { const c = document.createElement('canvas'); c.width = 512; c.height = 68; this._destCanvas = c; this._destTex = new THREE.CanvasTexture(c); this._destTex.colorSpace = THREE.SRGBColorSpace; this._destTex.flipY = false;
      for (const n of nodes) n.traverse((o) => { if (o.isMesh) { if (n === this.byName.cab_dest_rear) { o.geometry = o.geometry.clone(); const uv = o.geometry.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setX(i, 1 - uv.getX(i)); uv.needsUpdate = true; }   /* the rear blind is the front quad seen from the other side: it read mirrored */
        o.material = o.material.clone(); o.material.map = this._destTex; o.material.emissiveMap = this._destTex; o.material.emissive.set(0xffffff); o.material.needsUpdate = true; } }); }
    const g = this._destCanvas.getContext('2d'); g.fillStyle = '#120900'; g.fillRect(0, 0, 512, 68); g.fillStyle = '#ffb02e'; g.font = '700 40px monospace'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(text, 256, 36); this._destTex.needsUpdate = true;
  }
  /**
   * Unit and car numbers on the bodywork (research/train-numbering.md): "305A".."305D" on both flanks of cars 0..3 and
   * the unit number "305" on each cab front; null hides them (a train that is not in service). The plates are decals
   * on the A3 model's plain white flank panels (below the window band, clear of door pairs and roundels) and on the dark
   * panel beside the cab-front roundel, found by scanning models/train.glb; each site is re-checked with rays against the
   * live mesh and silently dropped if the surface there is not what was scanned (a different model: no plates, no harm).
   * Where the real units carry their numbers is not verified: this is a plausible, legible choice.
   */
  setUnit(unit) {
    unit = unit == null ? null : unit; if (this._unit === unit && this._plates) return; this._unit = unit;
    if (!this._plates) { if (unit == null) return; this._buildPlates(); }
    for (const p of this._plates) {
      if (unit != null) { const t = p.nose ? String(unit) : `${unit}${String.fromCharCode(65 + p.car)}`; if (p.set.text !== t) paintPlate(p.set, t); }
      p.mesh.visible = unit != null && !(this._driveCab && p.car === 0);
    }
  }
  _buildPlates() {
    const THREE = this.THREE, plates = this._plates = [];
    const four = this.carInfo.length === 4 && this.carInfo.every((c) => c.node) && Math.abs(this.zMax - 20.108) < 0.3 && Math.abs(this.zMin + 20.108) < 0.3;
    if (!four || typeof document === 'undefined') return;
    const saved = this.cars.map((g) => g.matrix.clone());
    this.cars.forEach((g, i) => { g.matrix.makeTranslation(0, 0, this.carInfo[i].zc); g.matrixWorldNeedsUpdate = true; });   // root frame = train frame while we measure
    this.root.updateMatrixWorld(true);
    const rc = new THREE.Raycaster(), V = THREE.Vector3, geo = new THREE.PlaneGeometry(1, 1);
    const meshesOf = (ci, re) => { const a = []; this.cars[ci].traverse((o) => { if (o.isMesh && re.test(o.name)) a.push(o); }); return a; };
    const hit = (list, o, d, far, want) => { rc.set(o, d); rc.near = 0; rc.far = far; const h = rc.intersectObjects(list, false)[0]; if (!h) return null; const m = Array.isArray(h.object.material) ? h.object.material[h.face.materialIndex] : h.object.material; return m && m.name === want ? h : null; };
    const newSet = (w, h, ink) => { const c = document.createElement('canvas'); c.width = 512; c.height = Math.round(512 * h / w); const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 8;
      const mat = new THREE.MeshStandardMaterial({ map: tex, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -4, roughness: 0.6, metalness: 0 }); return { c, tex, mat, ink, text: null, w, h }; };
    const sideSets = [0, 1, 2, 3].map(() => newSet(PLATE.sideW, PLATE.sideH, PLATE.sideInk)), noseSets = [newSet(PLATE.noseW, PLATE.noseH, PLATE.noseInk), newSet(PLATE.noseW, PLATE.noseH, PLATE.noseInk)];
    const add = (set, car, nose, pos, rotY) => { const m = new THREE.Mesh(geo, set.mat); m.scale.set(set.w, set.h, 1); m.position.copy(pos); m.rotation.y = rotY; m.renderOrder = 2; m.frustumCulled = false; m.name = nose ? 'unit_nose' : 'unit_plate'; m.visible = false;
      this.cars[car].add(m); plates.push({ mesh: m, set, car, nose }); };
    // flanks: the clear white panel of each car (y 0.98..1.22 all livery_white across the plate's width) - both sides
    PLATE.sideZ.forEach((z, ci) => {
      const ext = meshesOf(ci, /_exterior(_\d+)?$/);
      for (const s of [1, -1]) {
        let x = null, ok = true;
        for (const y of [PLATE.y - 0.12, PLATE.y, PLATE.y + 0.12]) for (const dz of [-PLATE.sideW / 2, 0, PLATE.sideW / 2]) {
          const h = hit(ext, new V(s * 3, y, z + dz), new V(-s, 0, 0), 4, 'livery_white'); if (!h) ok = false; else if (dz === 0 && y === PLATE.y) x = h.point.x;
        }
        if (ok && x != null) add(sideSets[ci], ci, false, new V(x + s * 0.004, PLATE.y, z - this.carInfo[ci].zc), s * Math.PI / 2);   // +X flank faces +X: rotY +90 deg; the text then reads left-to-right seen from outside on both flanks
      }
    });
    // cab fronts: the dark panel beside the roundel, beyond the door-pillar strip (front: car 0, -Z end; rear: car 3, +Z end - the rear is the front mirrored in z, not turned round, so the same x)
    [{ ci: 0, dir: 1, x: PLATE.noseX, z0: this.zMin - 6, rot: Math.PI, set: noseSets[0] }, { ci: 3, dir: -1, x: PLATE.noseX, z0: this.zMax + 6, rot: 0, set: noseSets[1] }].forEach((e) => {
      const list = meshesOf(e.ci, /_(exterior|cab|glass)(_\d+)?$/);
      let ok = true, z = null;
      for (const dx of [-PLATE.noseW / 2, 0, PLATE.noseW / 2]) for (const y of [PLATE.noseY - 0.04, PLATE.noseY + 0.04]) {
        const h = hit(list, new V(e.x + dx, y, e.z0), new V(0, 0, e.dir), 12, 'glass_black'); if (!h) ok = false; else if (dx === 0 && y === PLATE.noseY + 0.04) z = h.point.z;
      }
      if (ok && z != null) add(e.set, e.ci, true, new V(e.x, PLATE.noseY, z - e.dir * 0.004 - this.carInfo[e.ci].zc), e.rot);
    });
    this.cars.forEach((g, i) => { g.matrix.copy(saved[i]); g.matrixWorldNeedsUpdate = true; });
    this._plateGeo = geo;
  }
  /** Drive mode swaps A3's cab shell for the procedural cab (see buildCab). */
  setDriveCab(on) {
    on = !!on && !!this.cabKit; if (this._driveCab === on) return; this._driveCab = on;
    if (this._plates) for (const p of this._plates) if (p.car === 0) p.mesh.visible = !on && this._unit != null;   // car 0's shell is hidden from the cab: its decals must go with it
    if (this.cabKit) this.cabKit.visible = on;
    for (const nm of ['car_0_exterior', 'car_0_glass', 'car_0_cab', 'car_0_saloon', 'cab_dest']) { const n = this.byName[nm]; if (n) n.visible = !on; }
    for (const n of [this.cabScreen, this.cabSpeedo]) if (n) n.visible = !on;
    this._cullT0 = 0;
  }
  setWalkable(j) { this.walk = j; }
  /** measured ceiling height above the floor at |x| (from computeHeadroom's ray casts), null if unavailable */
  headroomMeasured(x) { const h = this.headroom; if (!h) return 9; const t = (x - h.xs[0]) / 0.05, i = Math.floor(t); if (i < 0 || i >= h.xs.length - 1) return 0; const a = h.head[i], b = h.head[i + 1]; if (a == null || b == null) return 0; return (a + (b - a) * (t - i)) - h.floorY; }
  /** y (car-local) of the first saloon surface hit by a ray going down at (x, z) from 1.4 m above the floor: the bench seat top */
  seatTopY(ci, x) {
    const THREE = this.THREE, car = this.cars[ci], info = this.carInfo[ci], wc = this.walk && this.walk.cars && this.walk.cars[ci]; if (!car) return 0.695 + 0.43;
    const rng = wc && wc.benchZRanges && wc.benchZRanges[0]; const z = rng ? (rng[0] + rng[1]) / 2 - info.zc : 0;
    const meshes = []; const n = this.byName['car_' + ci + '_saloon']; if (n) n.traverse((m) => { if (m.isMesh) meshes.push(m); });
    car.updateMatrixWorld(true); const rc = new THREE.Raycaster(), o = new THREE.Vector3(x, 1.1 + 0.695, z).applyMatrix4(car.matrixWorld), d = new THREE.Vector3(0, -1, 0).transformDirection(car.matrixWorld);
    rc.set(o, d); rc.near = 0; rc.far = 1.2; const hit = rc.intersectObjects(meshes, false)[0]; if (!hit) return 0.695 + 0.43;
    const loc = car.worldToLocal(hit.point.clone()); return loc.y > 0.695 + 0.3 && loc.y < 0.695 + 0.6 ? loc.y : 0.695 + 0.43;
  }
  /** max head height above the floor at lateral x (interpolated); 0 outside the carbody */
  headroomAt(x) {
    const wk = this.walk && this.walk.headroomVsX;
    if (wk) { const ax = Math.abs(x); if (ax >= wk[wk.length - 1][0]) return 0; for (let i = 0; i < wk.length - 1; i++) if (ax <= wk[i + 1][0]) { const f = (ax - wk[i][0]) / (wk[i + 1][0] - wk[i][0]); return wk[i][1] + (wk[i + 1][1] - wk[i][1]) * f; } return 0; }
    const h = this.headroom; if (!h) return 9;
    const ax = Math.abs(x); const f = (ax - h.xs[0] * 0) ; 
    const t = (x - h.xs[0]) / 0.05, i = Math.floor(t); if (i < 0 || i >= h.xs.length - 1) return 0;
    const a = h.head[i], b = h.head[i + 1]; if (a == null || b == null) return 0;
    return (a + (b - a) * (t - i)) - h.floorY;
  }
  setDoors(L, R) {
    const ease = (f) => (f <= 0 ? 0 : f >= 1 ? 1 : f * f * (3 - 2 * f));   // smooth start/stop over the service's ~2.6 s door travel
    const move = (list, f) => { const e = ease(f); for (const d of list) for (const lf of d.leaves) lf.n.position.z = lf.z0 + lf.dir * (lf.travel || 0.6) * e; };
    move(this.doorsL, L); move(this.doorsR, R);
  }

  /** Pose all cars given chainage of the FRONT tip of the train and a Track. */
  place(track, sFront) {
    this.carInfo.forEach((c, i) => {
      const sc = sFront - (c.zc - this.zMin);
      this._poseCar(track, this.cars[i], sc, this.bogie[i]);
    });
    this.root.updateMatrixWorld(true);
  }
  _poseCar(track, g, sc, hb) {
    const a = track.pose(sc + hb, this._pa || (this._pa = {})), b = track.pose(sc - hb, this._pb || (this._pb = {}));
    const fx = a.x - b.x, fy = a.y - b.y, fz = a.z - b.z, fl = Math.hypot(fx, fy, fz) || 1;
    const f = [fx / fl, fy / fl, fz / fl];
    let rx = -f[2], rz = f[0]; const rl = Math.hypot(rx, rz) || 1; rx /= rl; rz /= rl;
    const ux = -rz * f[1], uy = rz * f[0] - rx * f[2], uz = rx * f[1];
    g.matrix.set(rx, ux, -f[0], (a.x + b.x) / 2, 0, uy, -f[1], (a.y + b.y) / 2, rz, uz, -f[2], (a.z + b.z) / 2, 0, 0, 0, 1);
    g.matrixWorldNeedsUpdate = true;
  }
  /** Distance based detail: hides saloon/cab interiors and bogies of cars the camera cannot meaningfully see. */
  cull(camPos, mode, low) {
    const R = { drive: low ? 14 : 30, ride: low ? 24 : 1e9, explore: low ? 22 : 1e9 }[mode] ?? 1e9;
    const Rb = mode === 'explore' ? (low ? 18 : 45) : 0;       // bogies only matter seen from the platform
    this.cars.forEach((g, i) => {
      const e = g.matrix.elements, d = Math.hypot(e[12] - camPos.x, e[13] - camPos.y, e[14] - camPos.z);
      if (!(i === 0 && this._driveCab)) for (const nm of ['car_' + i + '_saloon', 'car_' + i + '_cab']) { const n = this.byName[nm]; if (n) n.visible = d < R || (nm.endsWith('cab') && i === 0 && mode === 'drive'); }
      for (const nm of ['car_' + i + '_bogie_a', 'car_' + i + '_bogie_b']) { const n = this.byName[nm]; if (n) n.visible = d < Rb; }
    });
  }
  /** car index + car-local z for a root-frame z */
  carAt(z) { let bi = 0, bd = 1e9; this.carInfo.forEach((c, i) => { const d = Math.abs(c.zc - z); if (d < bd) { bd = d; bi = i; } }); return bi; }
  eyeWorld(outPos, outQuat) {
    const g = this.cars[0];
    if (this.cabEye) this.cabEye.getWorldPosition(outPos); else outPos.copy(this.eyeLocal).applyMatrix4(g.matrix);
    if (outQuat) outQuat.setFromRotationMatrix(this._m.extractRotation(g.matrix));
  }
  dispose() {
    this.root.traverse((o) => { if (o.geometry) o.geometry.dispose(); });
    if (this._plates) { const seen = new Set(); for (const p of this._plates) if (!seen.has(p.set)) { seen.add(p.set); p.set.tex.dispose(); p.set.mat.dispose(); } }
  }
}

/** where the numbers go on models/train.glb (see TrainView.setUnit): flank z of the plate on cars 0..3 (root frame), height, and the cab-front site */
const PLATE = { sideZ: [-13.08, -2.28, 2.28, 13.08], y: 1.10, sideW: 0.62, sideH: 0.25, sideInk: '#1b1e22', noseX: -0.54, noseY: 0.98, noseW: 0.2, noseH: 0.085, noseInk: '#f3f5f7' };
const PLATE_FONT = '"Helvetica Neue", Helvetica, Arial, "Liberation Sans", "DejaVu Sans", sans-serif';
/** draw `text` centred on a plate's transparent canvas, as large as fits */
function paintPlate(set, text) {
  const { c, ink } = set, g = c.getContext('2d'); g.clearRect(0, 0, c.width, c.height);
  g.fillStyle = ink; g.textAlign = 'center'; g.textBaseline = 'middle';
  let px = Math.round(c.height * 0.76); g.font = `700 ${px}px ${PLATE_FONT}`;
  const w = g.measureText(text).width; if (w > c.width * 0.92) { px = Math.floor(px * c.width * 0.92 / w); g.font = `700 ${px}px ${PLATE_FONT}`; }
  g.fillText(text, c.width / 2, c.height * 0.54); set.text = text; set.tex.needsUpdate = true;
}
