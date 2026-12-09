// Street scene above a station entrance: terrain patch, entrance kiosk model, city chunks (if present) or
// a procedural tenement block, sky, sun. Returns { scene, update(), ground(x,z), spawn, stair, dispose }.
import { mulberry32, hashStr, clamp } from './util.js';
import { canvasTex } from './gfx.js';
import { PAVE_M, dressCity, facadeTrim, roadProbe, streetFurniture, cutForRoad, kerbDrop, clearEntranceBuilding, maskEntranceGround, groundUVs, pavingWear, skyDome, rooflines, farSkyline } from './streetdress.js';

export async function buildStreet(THREE, o) {
  const { entrance, station, terrain, GLTFLoader, kioskTpl, base, newEntrance } = o;
  const scene = new THREE.Scene();
  const sky = new THREE.Color(0xa9c4dc); scene.background = sky; scene.fog = new THREE.Fog(0xd0d9df, 60, 380);   /* (the sky dome's horizon haze) */
  scene.add(new THREE.HemisphereLight(0xdbe9ff, 0x6a6258, 0.85));   /* (sky 1.25 to sun 2.2 lit every face of a block alike: "flat lighting, no modelling" - blind reviews r45 - r47) */
  const sun = new THREE.DirectionalLight(0xfff0d8, 3.0); sun.position.set(-80, 120, 60); scene.add(sun);
  const ex = entrance.x, ez = entrance.z;
  const gh = (x, z) => { const h = terrain && terrain.groundHeight ? terrain.groundHeight(x, z) : 0; return h > 0.5 ? h : (station.surfaceY || 20); };
  const y0 = gh(ex, ez);
  if (typeof document !== 'undefined') {   // the street had no environment, so car paint, glass and chrome reflected nothing and read as flat dark plastic (blind review r106: "cars low-poly boxes with flat colour")
    const c = document.createElement('canvas'); c.width = 512; c.height = 256; const g = c.getContext('2d');
    const sk = g.createLinearGradient(0, 0, 0, 128); sk.addColorStop(0, '#6f97c4'); sk.addColorStop(0.75, '#b4cbe0'); sk.addColorStop(1, '#d8e2e8'); g.fillStyle = sk; g.fillRect(0, 0, 512, 128);
    for (let x = 0; x < 512; x += 6) { const hh = 14 + 10 * Math.abs(Math.sin(x * 0.037)) + 6 * Math.abs(Math.sin(x * 0.11)); g.fillStyle = x % 36 < 18 ? '#8c7458' : '#7d5a44'; g.fillRect(x, 128 - hh, 6, hh); }   // a skyline of sandstone and red tenements
    const gd = g.createLinearGradient(0, 128, 0, 256); gd.addColorStop(0, '#77736c'); gd.addColorStop(1, '#4a4844'); g.fillStyle = gd; g.fillRect(0, 128, 512, 128);
    const et = new THREE.CanvasTexture(c); et.mapping = THREE.EquirectangularReflectionMapping; et.colorSpace = THREE.SRGBColorSpace;
    scene.environment = et; scene.environmentIntensity = 0.45;
  }
  { const sd = skyDome(THREE, hashStr(station.id)); sd.position.set(ex, y0, ez); scene.add(sd); }
  { const fs = farSkyline(THREE, hashStr(station.id), (x, z) => gh(ex + x, ez + z) - y0); fs.position.set(ex, y0, ez); scene.add(fs); }   // (inside the camera's 600 m far plane)
  const group = new THREE.Group(); scene.add(group);
  const dispose = [];
  let cityLoaded = false;
  // try city chunks around the entrance
  try {
    const man = await (await fetch(new URL(base + 'data/city/manifest.json', location.href))).json();
    const near = (man.chunks || []).filter((c) => c.maxX > ex - 260 && c.minX < ex + 260 && c.maxZ > ez - 260 && c.minZ < ez + 260).slice(0, 9);
    for (const c of near) {
      const gltf = await new Promise((res, rej) => new GLTFLoader().load(new URL(base + 'data/city/' + c.file, location.href).href, res, undefined, rej));
      group.add(gltf.scene); cityLoaded = true;
    }
  } catch (e) { /* no city yet: procedural */ }
  const rng = mulberry32(hashStr(station.id));
  if (cityLoaded) { clearEntranceBuilding(THREE, group, { x: ex, z: ez }, y0); dressCity(THREE, group, { x: ex, z: ez, y: y0 }, hashStr(station.id)); }
  // the sun casts shadows over the ground round the entrance (graphics review r0: nothing in the street was grounded)
  sun.castShadow = true; sun.shadow.mapSize.set(4096, 4096);   /* (2048 over 140 m: "stair-stepped shadow edges" - blind review r47) */ sun.shadow.bias = -0.0004; sun.shadow.normalBias = 0.04;
  { const c = sun.shadow.camera; c.left = c.bottom = -70; c.right = c.top = 70; c.near = 1; c.far = 400; c.updateProjectionMatrix(); }
  sun.position.set(ex - 90, y0 + 75, ez + 70);   /* (a lower afternoon sun: long shadows across the square) */ sun.target.position.set(ex, y0, ez); scene.add(sun.target);
  const ground = (x, z) => (cityLoaded ? gh(x, z) : gh(x, z));
  let roadMask = null;
  if (!cityLoaded) {
    // terrain patch
    const N = 48, S = 280, geo = new THREE.PlaneGeometry(S, S, N, N); geo.rotateX(-Math.PI / 2);
    const pos = geo.attributes.position, colr = [];
    for (let i = 0; i < pos.count; i++) { const x = ex + pos.getX(i), z = ez + pos.getZ(i); pos.setXYZ(i, x, gh(x, z) - 0.05, z); const v = 0.85 + rng() * 0.1; colr.push(0.36 * v, 0.42 * v, 0.3 * v); }
    geo.setAttribute('color', new THREE.Float32BufferAttribute(colr, 3)); geo.computeVertexNormals(); geo.computeBoundingSphere();
    group.add(new THREE.Mesh(geo, new THREE.MeshLambertMaterial({ vertexColors: true })));
    // pavement plaza + road
    const plaza = new THREE.Mesh(new THREE.CircleGeometry(24, 40), new THREE.MeshLambertMaterial({ color: 0x8c8a86 })); plaza.rotation.x = -Math.PI / 2; plaza.position.set(ex, y0 + 0.02, ez); group.add(plaza);
    const road = new THREE.Mesh(new THREE.PlaneGeometry(14, 260), new THREE.MeshLambertMaterial({ color: 0x3a3b3e })); road.rotation.x = -Math.PI / 2; road.position.set(ex + 22, y0 + 0.04, ez); group.add(road);
    // tenements
    const stoneTex = canvasTex(THREE, 256, 256, (g, w, h) => {
      g.fillStyle = '#b79a7a'; g.fillRect(0, 0, w, h);
      for (let y = 0; y < 5; y++) for (let x = 0; x < 4; x++) { g.fillStyle = '#2a3342'; g.fillRect(x * 64 + 14, y * 51 + 10, 36, 32); g.fillStyle = 'rgba(255,255,255,.18)'; g.fillRect(x * 64 + 14, y * 51 + 10, 36, 4); }
      g.fillStyle = 'rgba(0,0,0,.08)'; for (let i = 0; i < 600; i++) g.fillRect(rng() * w, rng() * h, 3, 2);
    }, { repeat: true });
    const roofM = new THREE.MeshLambertMaterial({ color: 0x4d4b52 });
    for (let i = 0; i < 26; i++) {
      const a = rng() * Math.PI * 2, r = 46 + rng() * 90; const bx = ex + Math.cos(a) * r, bz = ez + Math.sin(a) * r;
      if (Math.abs(bx - (ex + 22)) < 12 || Math.abs(bx - ex) < 22 && bz > ez - 30) continue;
      const w = 16 + rng() * 14, d = 12 + rng() * 10, h = 15 + rng() * 14;
      const t = stoneTex.clone(); t.needsUpdate = true; t.repeat.set(w / 14, h / 14);
      const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), new THREE.MeshLambertMaterial({ map: t, color: new THREE.Color().setHSL(0.07 + rng() * 0.04, 0.3, 0.55 + rng() * 0.15) }));
      m.position.set(bx, gh(bx, bz) + h / 2, bz); m.rotation.y = Math.atan2(ex - bx, ez - bz) * 0.5; group.add(m);
      const rf = new THREE.Mesh(new THREE.BoxGeometry(w + 0.6, 1.2, d + 0.6), roofM); rf.position.set(bx, gh(bx, bz) + h + 0.6, bz); rf.rotation.y = m.rotation.y; group.add(rf);
    }
  }
  // kiosk
  let stairPos = new THREE.Vector3(ex, y0, ez + 2), kiosk = null;
  if (kioskTpl) {
    kiosk = kioskTpl.clone(true); kiosk.position.set(ex, y0 + 0.03, ez); kiosk.rotation.y = Math.PI / 2; group.add(kiosk);
    if (newEntrance) {
      // pick the orientation whose approach (7.5 m in front of the fascia, local -Z) is the clearest of nearby city buildings
      const bld = []; group.traverse((m) => { if (m.isMesh && /^buildings?/.test(m.name)) bld.push(m); });
      group.updateMatrixWorld(true);
      let best = Math.PI / 2, bestScore = -1, bestDist = 7.5; const rc = new THREE.Raycaster();
      const dirs = []; for (let k = 0; k < 8; k++) dirs.push(new THREE.Vector3(Math.cos(k * Math.PI / 4), 0, Math.sin(k * Math.PI / 4)));
      const probe = (from, dir, far) => { rc.set(from, dir); rc.far = far; const h = bld.length ? rc.intersectObjects(bld, false) : []; return h.length ? h[0].distance : far; };
      for (let k = 0; k < 16; k++) {
        const rot = k * Math.PI / 8; kiosk.rotation.y = rot; kiosk.updateMatrixWorld(true);
        for (const dist of [7.5, 6, 9]) {
          const P = kiosk.localToWorld(new THREE.Vector3(0, 1.6, -dist)); const C = kiosk.localToWorld(new THREE.Vector3(0, 1.6, 0));
          const toC = C.clone().sub(P), dC = toC.length(); toC.normalize();
          const los = probe(P, toC, dC) >= dC - 0.6;                       // can see the entrance from the spawn point
          const clear = Math.min(...dirs.map((d) => probe(P, d, 6)));       // not standing against a facade
          const score = (los ? 10 : 0) + clear + (dist === 7.5 ? 0.2 : 0);
          if (score > bestScore) { bestScore = score; best = rot; bestDist = dist; }
        }
      }
      kiosk.rotation.y = best; kiosk.userData.spawnDist = bestDist;
    }
    kiosk.updateMatrixWorld(true);
    // an entrance building (Hillhead's foyer, the brick kiosks) set into a city block stood inside that block's mass, so only its end wall
    // and fascia poked out of the facade: clear the block standing on the entrance building's footprint as well
    { const eb = kiosk.getObjectByName('building'); if (eb) { const bb = new THREE.Box3().setFromObject(eb), c = bb.getCenter(new THREE.Vector3());   // lit inside: a warm downlight panel under its roof (the doorway was a black void - graphics review r2)
      const pl = new THREE.PointLight(0xffe0b4, 14, 10, 1.6); pl.position.set(c.x, bb.max.y - 0.9, c.z); group.add(pl);
      const pn = new THREE.Mesh(new THREE.BoxGeometry(1.4, 0.03, 0.5), new THREE.MeshBasicMaterial({ color: 0xfff2dc })); pn.position.set(c.x, bb.max.y - 0.55, c.z); pn.rotation.y = kiosk.rotation.y; group.add(pn); } }
    if (cityLoaded) { const eb = kiosk.getObjectByName('building'); if (eb) { const bb = new THREE.Box3().setFromObject(eb), c = bb.getCenter(new THREE.Vector3()); clearEntranceBuilding(THREE, group, { x: c.x, z: c.z }, y0); } try { const ft = facadeTrim(THREE, group, { x: ex, z: ez }, 75, y0); if (ft) group.add(ft); } catch (e) { console.warn('facade trim', e); } }
    const sw = kiosk.getObjectByName('stair_top'); if (sw) { stairPos = new THREE.Vector3(); sw.getWorldPosition(stairPos); }
    // the stair well opened straight out of the paving, unattached to anything (graphics review r3): a painted railing round its three
    // open sides and a glazed canopy on posts carrying it back to the entrance building
    { const wl = kiosk.getObjectByName('stair_well'); if (wl && newEntrance) { const bb = new THREE.Box3(); wl.traverse((m) => { if (m.isMesh) { m.geometry.computeBoundingBox(); bb.union(m.geometry.boundingBox); } });
      const eb = kiosk.getObjectByName('building'), bz = new THREE.Box3(); if (eb) eb.traverse((m) => { if (m.isMesh) { m.geometry.computeBoundingBox(); bz.union(m.geometry.boundingBox); } });
      const x0 = bb.min.x - 0.05, x1 = bb.max.x + 0.05, z0 = bb.min.z - 0.05, z1 = bb.max.z, H = 1.05;
      const iron = new THREE.MeshStandardMaterial({ name: 'stair_railing', color: 0x1d3328, roughness: 0.45, metalness: 0.6 }), rg = new THREE.Group(); rg.name = 'stair_enclosure';
      const bar = (ax, az, bx, bz2, y, t) => { const L = Math.hypot(bx - ax, bz2 - az), m = new THREE.Mesh(new THREE.BoxGeometry(t, t, L), iron); m.position.set((ax + bx) / 2, y, (az + bz2) / 2); m.rotation.y = Math.atan2(bx - ax, bz2 - az); m.castShadow = true; rg.add(m); };
      const post = (x, z, h = H, t = 0.06) => { const m = new THREE.Mesh(new THREE.BoxGeometry(t, h, t), iron); m.position.set(x, h / 2, z); m.castShadow = true; rg.add(m); };
      const run = (ax, az, bx, bz2) => { bar(ax, az, bx, bz2, H, 0.06); bar(ax, az, bx, bz2, 0.12, 0.04); const L = Math.hypot(bx - ax, bz2 - az), n = Math.max(2, Math.round(L / 0.13));
        for (let i = 0; i <= n; i++) { const t = i / n, m = new THREE.Mesh(new THREE.BoxGeometry(0.018, H - 0.12, 0.018), iron); m.position.set(ax + (bx - ax) * t, 0.12 + (H - 0.12) / 2, az + (bz2 - az) * t); rg.add(m); }
        for (let i = 0; i <= Math.ceil(L / 1.5); i++) { const t = Math.min(1, i * 1.5 / L); post(ax + (bx - ax) * t, az + (bz2 - az) * t); } };
      run(x0, z1, x0, z0); run(x0, z0, x1, z0); run(x1, z0, x1, z1);
      // canopy: a steel frame and smoked glass over the well, from its far end to the building face
      const zb = eb && isFinite(bz.min.z) && bz.min.z > z1 && bz.min.z < z1 + 3 ? bz.min.z : z1 + 0.6, cy = 2.75, cw = (x1 - x0) + 0.5, cl = zb - z0 + 0.3, cz = (zb + z0 - 0.3) / 2, cx = (x0 + x1) / 2;
      const glass = new THREE.Mesh(new THREE.BoxGeometry(cw, 0.03, cl), new THREE.MeshStandardMaterial({ name: 'stair_canopy_glass', color: 0xcfe0e4, roughness: 0.04, metalness: 0.0, transparent: true, opacity: 0.22, depthWrite: false }));
      glass.position.set(cx, cy + 0.12, cz); rg.add(glass);
      for (const sx of [-1, 1]) { bar(cx + sx * cw / 2, z0 - 0.3, cx + sx * cw / 2, zb, cy, 0.12); post(cx + sx * (cw / 2 - 0.05), z0 - 0.2, cy + 0.06, 0.1); }
      bar(cx - cw / 2, z0 - 0.3, cx + cw / 2, z0 - 0.3, cy, 0.12); for (let z = z0; z < zb; z += 1.2) bar(cx - cw / 2, z, cx + cw / 2, z, cy + 0.08, 0.05);
      if (eb && zb === bz.min.z) {   // the building's face at the head of the stairs was bare brick under the canopy, which read as a placeholder (graphics review r10): clad it in the halls' white tile, with the orange band and a roundel
        const tw = cw - 0.1, th = cy - 0.02, tex = canvasTex(THREE, 512, 512, (g, w, h) => {
          g.fillStyle = '#9a9c9a'; g.fillRect(0, 0, w, h); const cx2 = w / tw, ry = h / th, tW = 0.30 * cx2, tH = 0.15 * ry;
          for (let r = 0; r * tH < h; r++) for (let c = -1; c * tW < w; c++) { const x = c * tW + (r % 2) * tW / 2, y = h - (r + 1) * tH, v = 232 + ((r * 7 + c * 13) % 5) * 3; g.fillStyle = `rgb(${v},${v},${v - 4})`; g.fillRect(x + 1.5, y + 1.5, tW - 3, tH - 3); }
          const by = h - 1.25 * ry; g.fillStyle = '#e8641a'; g.fillRect(0, by - 0.22 * ry, w, 0.22 * ry);
          const rx = w / 2, rcy = h - 1.95 * ry, R = 0.32 * ry; g.fillStyle = '#e8641a'; g.beginPath(); g.arc(rx, rcy, R, 0, Math.PI * 2); g.fill(); g.fillStyle = '#fff'; g.beginPath(); g.arc(rx, rcy, R * 0.62, 0, Math.PI * 2); g.fill();
          g.fillStyle = '#e8641a'; g.font = `700 ${Math.round(R * 0.95)}px Arial`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('S', rx, rcy + R * 0.04);
          const grd = g.createLinearGradient(0, h, 0, h - 0.5 * ry); grd.addColorStop(0, 'rgba(40,36,30,0.35)'); grd.addColorStop(1, 'rgba(40,36,30,0)'); g.fillStyle = grd; g.fillRect(0, h - 0.5 * ry, w, 0.5 * ry); });
        const tile = new THREE.Mesh(new THREE.PlaneGeometry(tw, th), new THREE.MeshStandardMaterial({ name: 'stair_head_tile', map: tex, roughness: 0.35, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -2 }));
        tile.rotation.y = Math.PI; tile.position.set(cx, th / 2 + 0.01, zb - 0.012); tile.receiveShadow = true; rg.add(tile); }
      const lamp = new THREE.Mesh(new THREE.BoxGeometry(0.6, 0.04, 0.18), new THREE.MeshBasicMaterial({ color: 0xfff1d6 })); lamp.position.set(cx, cy - 0.04, (z0 + z1) / 2); rg.add(lamp);
      const pl = new THREE.PointLight(0xffe6c0, 6, 7, 1.6); pl.position.set(cx, cy - 0.3, (z0 + z1) / 2); rg.add(pl);
      kiosk.add(rg); } }
    // station name plates
    const fas = kiosk.getObjectByName('sign_fascia'), pyl = kiosk.getObjectByName('pylon_roundel');
    const nameTex = canvasTex(THREE, 512, 128, (g, w, h) => { g.fillStyle = '#0f2a4a'; g.fillRect(0, 0, w, h); g.fillStyle = '#fff'; g.font = '600 60px Arial'; g.textBaseline = 'middle'; g.textAlign = 'center'; g.fillText(station.name, w / 2, h / 2 + 2); });
    nameTex.flipY = false;
    for (const n of [fas]) if (n) n.traverse((m) => { if (m.isMesh) m.material = new THREE.MeshBasicMaterial({ map: nameTex }); });
  } else {
    const b = new THREE.Mesh(new THREE.BoxGeometry(5, 3.3, 3), new THREE.MeshLambertMaterial({ color: 0xe8741a })); b.position.set(ex, y0 + 1.65, ez + 1); group.add(b);
  }
  { const bl = []; group.traverse((m) => { if (m.isMesh && /^(buildings?|landmarks)/.test(m.name)) bl.push(m); }); if (kiosk) kiosk.traverse((m) => { if (m.isMesh) { bl.push(m); m.castShadow = m.receiveShadow = true; } });
    if (cityLoaded) group.add(rooflines(THREE, group, { x: ex, z: ez }, hashStr(station.id)));   // (after every clearing: a cornice made first floated where its building had gone)
    let carTpl = null; try { carTpl = (await new Promise((res, rej) => new GLTFLoader().load(new URL(base + 'models/car.glb', location.href).href, res, undefined, rej))).scene; } catch (e) { carTpl = null; }   /* (the built-up cars stand in if it fails) */
    const sf = streetFurniture(THREE, { x: ex, z: ez }, y0, bl, hashStr(station.id), cityLoaded ? roadProbe(THREE, group) : null, carTpl); group.add(sf); roadMask = sf.userData.roadMask || null; if (cityLoaded && sf.userData.roadMask) group.traverse((m) => { if (m.isMesh && /^terrain/.test(m.name)) cutForRoad(THREE, m, sf.userData.roadMask, { x: ex, z: ez }, 32); }); if (cityLoaded) maskEntranceGround(THREE, group, kiosk, y0);
    // the entrance model's own square in the same flags as the forecourt round it (it was a brown tarmac, a hard edge across the view)
    const pv = kiosk && kiosk.getObjectByName('pavement');
    if (pv) pv.traverse((m) => { if (m.isMesh && m.geometry.attributes.position) { m.geometry = m.geometry.clone(); groundUVs(THREE, m, PAVE_M); const pm = sf.userData.paving.clone();   /* (PAVE_M, was 2.4: its flags came out a third larger and the square read as a grey slab in the forecourt - graphics review r9) */ pm.userData.wear = false; pavingWear(pm); pm.stencilWrite = false; pm.stencilFunc = THREE.AlwaysStencilFunc; m.material = pm; m.receiveShadow = true;   /* (its own copy: the forecourt's is masked off over this square) */ } }); }
  const center = new THREE.Vector3(ex, y0, ez);
  let spawn = { x: ex + (kiosk ? -1.5 : 0), z: ez - 7.5, yaw: Math.PI, y: y0 };
  if (kiosk) { const sp = kiosk.localToWorld(new THREE.Vector3(0, 0, newEntrance ? -(kiosk.userData.spawnDist || 7.5) : 9)); const dx = ex - sp.x, dz = ez - sp.z; spawn = { x: sp.x, z: sp.z, yaw: Math.atan2(-dx, -dz), y: gh(sp.x, sp.z) }; }
  { const near = []; group.traverse((o) => { if (o.name === 'street_bollard' && Math.hypot(o.position.x - spawn.x, o.position.z - spawn.z) < 4.5) near.push(o); }); near.forEach((o) => o.parent.remove(o)); }   // (not a bollard at your feet as you come up the stairs)
  return {
    scene, ground: (x, z) => { const g = gh(x, z), rm = roadMask && roadMask.userData.road; return rm && rm(x, z) ? g - kerbDrop(Math.hypot(x - ex, z - ez)) : g; }, spawn, stair: stairPos, center, radius: 85,
    update(t) {}, dispose() { scene.traverse((o) => { if (o.geometry) o.geometry.dispose(); }); },
  };
}
