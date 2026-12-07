// Street dressing for the city chunks around a station entrance (graphics review r0, E9 scored 2: "placeholder dark
// walls, olive ground, no props, no shadows"). The chunks are Blender-built OSM masses (data/city): the 'plain' walls
// (sheds and unclassified buildings) carry a 0..1 UV per wall and no texture, and the terrain is vertex colour only.
// Here, at load: plain walls get world-metric UVs and a rendered facade with windows, lifted out of the dark tint;
// the ground near the entrance gets a paving texture; lamp posts, bins and bollards go round the entrance; and the
// sun casts shadows from the buildings nearest the camera.
import { mulberry32 } from './util.js';
import { canvasTex } from './gfx.js';

const FLOOR = 3.4;   // m, one storey of the facade texture (the city build's levels x 3.4 m)

function facadeTex(THREE, rng) {
  // 2 bays x 2 storeys of a painted-render / stone facade: windows with frames, sills and a string course
  return canvasTex(THREE, 256, 256, (g, w, h) => {
    g.fillStyle = '#d2cabd'; g.fillRect(0, 0, w, h);
    for (let i = 0; i < 2200; i++) { const v = 150 + rng() * 80 | 0; g.fillStyle = `rgba(${v},${v - 6},${v - 14},0.10)`; g.fillRect(rng() * w, rng() * h, 2 + rng() * 5, 1 + rng() * 3); }
    for (let fy = 0; fy < 2; fy++) {
      const y0 = fy * 128;
      g.fillStyle = 'rgba(70,60,50,0.22)'; g.fillRect(0, y0 + 122, w, 6);            // string course + its shadow
      g.fillStyle = 'rgba(255,250,240,0.35)'; g.fillRect(0, y0 + 120, w, 2);
      for (let bx = 0; bx < 2; bx++) {
        const x0 = bx * 128 + 34, x1 = bx * 128 + 94, wy0 = y0 + 24, wy1 = y0 + 100;
        g.fillStyle = '#efe9de'; g.fillRect(x0 - 6, wy0 - 7, x1 - x0 + 12, wy1 - wy0 + 12);   // margin / architrave
        g.fillStyle = '#26303b'; g.fillRect(x0, wy0, x1 - x0, wy1 - wy0);                  // glass
        const gr = g.createLinearGradient(x0, wy0, x1, wy1); gr.addColorStop(0, 'rgba(170,195,220,0.35)'); gr.addColorStop(0.5, 'rgba(170,195,220,0.05)'); gr.addColorStop(1, 'rgba(170,195,220,0.22)');
        g.fillStyle = gr; g.fillRect(x0, wy0, x1 - x0, wy1 - wy0);                        // sky in the glass
        g.fillStyle = '#e8e4dc'; g.fillRect(x0 + (x1 - x0) / 2 - 2, wy0, 4, wy1 - wy0); g.fillRect(x0, wy0 + 30, x1 - x0, 4);   // sash bars
        g.fillStyle = '#b9b1a4'; g.fillRect(x0 - 9, wy1 + 4, x1 - x0 + 18, 6);           // sill
        g.fillStyle = 'rgba(40,30,20,0.18)'; g.fillRect(x0 - 9, wy1 + 10, x1 - x0 + 18, 10);   // streak under the sill
      }
    }
  }, { repeat: true, aniso: 8 });
}

function pavingTex(THREE, rng) {
  // 600 mm Caithness-style flags in courses, worn and stained
  return canvasTex(THREE, 512, 512, (g, w, h) => {
    g.fillStyle = '#7c7a76'; g.fillRect(0, 0, w, h);
    const s = 128;
    for (let r = 0; r < 4; r++) for (let c = -1; c < 4; c++) {
      const x = c * s + (r % 2 ? s / 2 : 0), y = r * s, v = 105 + (rng() * 34 | 0);
      g.fillStyle = `rgb(${v},${v - 2},${v - 6})`; g.fillRect(x + 2, y + 2, s - 4, s - 4);
    }
    for (let i = 0; i < 5000; i++) { const v = 60 + rng() * 120 | 0; g.fillStyle = `rgba(${v},${v},${v},0.16)`; g.fillRect(rng() * w, rng() * h, 1 + rng() * 2, 1 + rng() * 2); }
    for (let i = 0; i < 26; i++) {   // stains, gum
      const x = rng() * w, y = rng() * h, r = 6 + rng() * 30; const gr = g.createRadialGradient(x, y, 0, x, y, r);
      gr.addColorStop(0, 'rgba(40,36,32,0.22)'); gr.addColorStop(1, 'rgba(40,36,32,0)'); g.fillStyle = gr; g.fillRect(x - r, y - r, 2 * r, 2 * r);
    }
    g.fillStyle = 'rgba(30,30,30,0.5)'; for (let i = 0; i < 40; i++) g.fillRect(rng() * w, rng() * h, 3, 3);
  }, { repeat: true, aniso: 8 });
}

function tarmacTex(THREE, rng) {
  return canvasTex(THREE, 256, 256, (g, w, h) => {
    g.fillStyle = '#7d7b76'; g.fillRect(0, 0, w, h);
    for (let i = 0; i < 9000; i++) { const v = 50 + rng() * 90 | 0; g.fillStyle = `rgba(${v},${v},${v - 4},0.35)`; g.fillRect(rng() * w, rng() * h, 1 + rng() * 2, 1 + rng() * 2); }
    for (let i = 0; i < 12; i++) { const x = rng() * w, y = rng() * h, r = 20 + rng() * 50; const gr = g.createRadialGradient(x, y, 0, x, y, r); gr.addColorStop(0, 'rgba(30,30,28,0.18)'); gr.addColorStop(1, 'rgba(30,30,28,0)'); g.fillStyle = gr; g.fillRect(x - r, y - r, 2 * r, 2 * r); }
  }, { repeat: true, aniso: 8 });
}

/* world-metric UVs (u along the wall, v up) for every triangle of geometry group `gi`; returns the vertex set touched */
function wallUVs(THREE, mesh, grp) {
  const geo = mesh.geometry, P = geo.attributes.position, idx = geo.index;
  const old = geo.attributes.uv, n = P.count, uv = new Float32Array(n * 2);
  if (old) for (let i = 0; i < n; i++) { uv[2 * i] = old.getX(i); uv[2 * i + 1] = old.getY(i); }
  const M = mesh.matrixWorld, a = new THREE.Vector3(), b = new THREE.Vector3(), c = new THREE.Vector3(), nrm = new THREE.Vector3(), t = new THREE.Vector3();
  const touched = new Set(), V = [];
  for (let k = grp.start; k < grp.start + grp.count; k += 3) {
    const i0 = idx ? idx.getX(k) : k, i1 = idx ? idx.getX(k + 1) : k + 1, i2 = idx ? idx.getX(k + 2) : k + 2;
    a.fromBufferAttribute(P, i0).applyMatrix4(M); b.fromBufferAttribute(P, i1).applyMatrix4(M); c.fromBufferAttribute(P, i2).applyMatrix4(M);
    nrm.subVectors(b, a).cross(t.subVectors(c, a)); nrm.y = 0; if (nrm.lengthSq() < 1e-9) continue; nrm.normalize();
    const tx = -nrm.z, tz = nrm.x;
    V[0] = [i0, a]; V[1] = [i1, b]; V[2] = [i2, c];
    for (const [i, p] of V) { uv[2 * i] = (p.x * tx + p.z * tz) / (2 * FLOOR); uv[2 * i + 1] = (p.y - 0.3) / (2 * FLOOR); touched.add(i); }
  }
  geo.setAttribute('uv', new THREE.BufferAttribute(uv, 2));
  return touched;
}

/* lift a dark vertex tint to a facade-render brightness, keeping some of its hue, warmed toward Glasgow sandstone */
function liftColours(THREE, geo, verts) {
  const C = geo.attributes.color; if (!C) return;
  const out = new Float32Array(C.count * C.itemSize);
  for (let i = 0; i < C.count; i++) for (let k = 0; k < C.itemSize; k++) out[i * C.itemSize + k] = k === 0 ? C.getX(i) : k === 1 ? C.getY(i) : k === 2 ? C.getZ(i) : C.getW(i);
  const warm = [0.80, 0.70, 0.56];
  for (const i of verts) {
    const o = i * C.itemSize, r = out[o], g = out[o + 1], bl = out[o + 2], L = Math.max(0.05, 0.2126 * r + 0.7152 * g + 0.0722 * bl), s = 0.72 / L;
    out[o] = 0.45 * Math.min(1, r * s) + 0.55 * warm[0]; out[o + 1] = 0.45 * Math.min(1, g * s) + 0.55 * warm[1]; out[o + 2] = 0.45 * Math.min(1, bl * s) + 0.55 * warm[2];
  }
  geo.setAttribute('color', new THREE.BufferAttribute(out, C.itemSize));
}

/* planar world UVs (x, z) for a ground mesh, at `scale` m per texture repeat */
function groundUVs(THREE, mesh, scale) {
  const geo = mesh.geometry, P = geo.attributes.position, uv = new Float32Array(P.count * 2), v = new THREE.Vector3();
  for (let i = 0; i < P.count; i++) { v.fromBufferAttribute(P, i).applyMatrix4(mesh.matrixWorld); uv[2 * i] = v.x / scale; uv[2 * i + 1] = v.z / scale; }
  geo.setAttribute('uv', new THREE.BufferAttribute(uv, 2));
}

/* Remove the city building the entrance stands inside (Hillhead: the OSM station building is a solid mass, so you came
 * up inside a box of dark walls). Its roof is found by a ray straight down on the entrance, grown into the whole
 * footprint by shared corners; then every building triangle on or inside that footprint whose face looks out of it is
 * collapsed (a neighbour's party wall looks into it and is kept). Returns the number of triangles removed. */
export function clearEntranceBuilding(THREE, group, centre, y0) {
  const bl = []; group.traverse((m) => { if (m.isMesh && /^buildings/.test(m.name)) bl.push(m); });
  group.updateMatrixWorld(true);
  const rc = new THREE.Raycaster(new THREE.Vector3(centre.x, y0 + 300, centre.z), new THREE.Vector3(0, -1, 0)); rc.far = 299;
  const hit = rc.intersectObjects(bl, false)[0]; if (!hit || hit.point.y < y0 + 1.5) return 0;
  const m0 = hit.object, g0 = m0.geometry, P0 = g0.attributes.position, I0 = g0.index; if (!I0) return 0;
  const key = (i) => { const v = new THREE.Vector3().fromBufferAttribute(P0, i).applyMatrix4(m0.matrixWorld); return `${Math.round(v.x * 20)},${Math.round(v.z * 20)}`; };
  const byKey = new Map(), nt = I0.count / 3;
  for (let t = 0; t < nt; t++) for (let k = 0; k < 3; k++) { const kk = key(I0.getX(3 * t + k)); if (!byKey.has(kk)) byKey.set(kk, []); byKey.get(kk).push(t); }
  const seen = new Set([hit.faceIndex]), q = [hit.faceIndex], tris = [];
  const w = (i) => new THREE.Vector3().fromBufferAttribute(P0, i).applyMatrix4(m0.matrixWorld);
  while (q.length) {
    const t = q.pop(); const a = w(I0.getX(3 * t)), b = w(I0.getX(3 * t + 1)), c = w(I0.getX(3 * t + 2)); tris.push([a, b, c]);
    for (let k = 0; k < 3; k++) for (const u of byKey.get(key(I0.getX(3 * t + k))) || []) if (!seen.has(u)) { seen.add(u); q.push(u); }
    if (seen.size > 4000) return 0;   // ran into a merged block: leave it alone
  }
  const inTri = (x, z, [a, b, c]) => { const d = (p, q2, r) => (p.x - r.x) * (q2.z - r.z) - (q2.x - r.x) * (p.z - r.z); const P = { x, z }; const d1 = d(P, a, b), d2 = d(P, b, c), d3 = d(P, c, a); return !((d1 < 0 || d2 < 0 || d3 < 0) && (d1 > 0 || d2 > 0 || d3 > 0)); };
  const segD = (x, z, a, b) => { const vx = b.x - a.x, vz = b.z - a.z, L = vx * vx + vz * vz || 1, t = Math.max(0, Math.min(1, ((x - a.x) * vx + (z - a.z) * vz) / L)); return Math.hypot(x - a.x - vx * t, z - a.z - vz * t); };
  const inside = (x, z, tol) => tris.some((T) => inTri(x, z, T) || (tol > 0 && (segD(x, z, T[0], T[1]) < tol || segD(x, z, T[1], T[2]) < tol || segD(x, z, T[2], T[0]) < tol)));
  let removed = 0; const a = new THREE.Vector3(), b = new THREE.Vector3(), c = new THREE.Vector3(), n = new THREE.Vector3(), e = new THREE.Vector3();
  for (const m of bl) {
    const g = m.geometry, P = g.attributes.position, I = g.index; if (!I) continue;
    g.computeBoundingSphere(); const bs = g.boundingSphere.clone().applyMatrix4(m.matrixWorld); if (Math.hypot(bs.center.x - centre.x, bs.center.z - centre.z) > bs.radius + 80) continue;
    const arr = I.array; let changed = false;
    for (let t = 0; t < I.count / 3; t++) {
      a.fromBufferAttribute(P, arr[3 * t]).applyMatrix4(m.matrixWorld); b.fromBufferAttribute(P, arr[3 * t + 1]).applyMatrix4(m.matrixWorld); c.fromBufferAttribute(P, arr[3 * t + 2]).applyMatrix4(m.matrixWorld);
      const cx = (a.x + b.x + c.x) / 3, cz = (a.z + b.z + c.z) / 3;
      if (Math.hypot(cx - centre.x, cz - centre.z) > 120 || !inside(cx, cz, 0.35)) continue;
      n.subVectors(b, a).cross(e.subVectors(c, a)); n.y = 0;
      if (n.lengthSq() > 1e-8) { n.normalize(); if (inside(cx + n.x * 0.6, cz + n.z * 0.6, 0)) continue; }   // a neighbour's wall looking in: keep
      arr[3 * t + 1] = arr[3 * t + 2] = arr[3 * t]; removed++; changed = true;
    }
    if (changed) I.needsUpdate = true;
  }
  return removed;
}

export function dressCity(THREE, group, centre, seed) {
  const rng = mulberry32(seed);
  const facade = facadeTex(THREE, rng), tarmac = tarmacTex(THREE, rng);
  const plainMats = new Map();
  group.updateMatrixWorld(true);
  group.traverse((m) => {
    if (!m.isMesh) return;
    const name = m.name || '', mats = Array.isArray(m.material) ? m.material : [m.material];
    if (/^buildings/.test(name)) {
      m.castShadow = m.receiveShadow = true;
      mats.forEach((mt, gi) => {
        if (!mt || !/wall_plain/.test(mt.name || '')) return;
        const geo = m.geometry, all = { start: 0, count: geo.index ? geo.index.count : geo.attributes.position.count };
        const grp = Array.isArray(m.material) ? geo.groups.find((g) => (g.materialIndex ?? 0) === gi) : all; if (!grp) return;
        const verts = wallUVs(THREE, m, grp); liftColours(THREE, geo, verts);
        let nm = plainMats.get(mt); if (!nm) { nm = new THREE.MeshStandardMaterial({ name: 'mat_wall_plain_dressed', map: facade, vertexColors: true, roughness: 0.88 }); plainMats.set(mt, nm); }
        if (Array.isArray(m.material)) m.material[gi] = nm; else m.material = nm;
      });
    } else if (/^(roads|terrain|green|rail|water)/.test(name)) {
      m.receiveShadow = true;
      if (/^terrain/.test(name)) {
        // the vertex tint is landuse colour (olive in the built-up core); near the entrance it is tarmac, back lanes and yards
        groundUVs(THREE, m, 4);
        m.material = new THREE.MeshStandardMaterial({ name: 'mat_terrain_dressed', map: tarmac, color: 0xe6e2da, roughness: 0.95 });
      } else if (/^roads/.test(name)) {
        groundUVs(THREE, m, 4);
        mats.forEach((mt, gi) => {
          if (!mt || !/road|pavement/.test(mt.name || '')) return;
          const nm = mt.clone(); nm.map = /pavement/.test(mt.name) ? pavingTex(THREE, rng) : tarmac; nm.map.repeat.set(/pavement/.test(mt.name) ? 2 / 3 : 1, /pavement/.test(mt.name) ? 2 / 3 : 1); nm.needsUpdate = true;
          nm.vertexColors = false; nm.color.set(/pavement/.test(mt.name) ? 0xd8d4cc : 0x8c8a86);   // (the vertex tint is a dark brown; under a map it went near-black and muddy)
          // near the entrance the road layer (built 0.30 / 0.42 m above the terrain) is brought down to the ground the walker stands on, so the forecourt shows
          const drop = /pavement/.test(mt.name) ? 0.40 : 0.28, P = m.geometry.attributes.position, inv = m.matrixWorld.clone().invert(), v = new THREE.Vector3();
          let moved = false;
          for (let i = 0; i < P.count; i++) {
            v.fromBufferAttribute(P, i).applyMatrix4(m.matrixWorld); const d = Math.hypot(v.x - centre.x, v.z - centre.z); if (d > 32) continue;
            v.y -= drop * (d < 20 ? 1 : (32 - d) / 12); v.applyMatrix4(inv); P.setXYZ(i, v.x, v.y, v.z); moved = true;
          }
          if (moved) { P.needsUpdate = true; m.geometry.computeBoundingSphere(); }
          if (Array.isArray(m.material)) m.material[gi] = nm; else m.material = nm;
        });
      }
    }
  });
}

/* a paved forecourt round the entrance and the furniture on it; returns the group */
export function streetFurniture(THREE, centre, y0, blockers, seed) {
  const rng = mulberry32(seed + 7), G = new THREE.Group(); G.name = 'street_furniture';
  const pav = pavingTex(THREE, rng); pav.repeat.set(18 / 1.2, 18 / 1.2);
  const plaza = new THREE.Mesh(new THREE.CircleGeometry(18, 56).rotateX(-Math.PI / 2), new THREE.MeshStandardMaterial({ map: pav, roughness: 0.9, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -1 }));
  plaza.position.set(centre.x, y0 + 0.035, centre.z); plaza.receiveShadow = true; plaza.name = 'street_plaza'; G.add(plaza);
  const kerb = new THREE.Mesh(new THREE.TorusGeometry(18, 0.09, 4, 72).rotateX(Math.PI / 2), new THREE.MeshStandardMaterial({ color: 0x8e8a83, roughness: 0.85 }));
  kerb.position.set(centre.x, y0 + 0.04, centre.z); kerb.scale.y = 0.6; kerb.receiveShadow = true; G.add(kerb);
  const green = new THREE.MeshStandardMaterial({ color: 0x1f2a24, roughness: 0.45, metalness: 0.6 });
  const black = new THREE.MeshStandardMaterial({ color: 0x1a1b1d, roughness: 0.5, metalness: 0.5 });
  const glow = new THREE.MeshStandardMaterial({ color: 0xfff1d6, emissive: 0xffe2b0, emissiveIntensity: 0.6, roughness: 0.3 });
  const rc = new THREE.Raycaster(), from = new THREE.Vector3(), dir = new THREE.Vector3();
  const clear = (x, z, r) => {   // nothing solid between the entrance and the spot, nor within r of it
    from.set(centre.x, y0 + 1.2, centre.z); dir.set(x - centre.x, 0, z - centre.z); const d = dir.length(); dir.normalize();
    rc.set(from, dir); rc.far = d + r; return !(blockers.length && rc.intersectObjects(blockers, false).length);
  };
  const put = (o, x, z, yaw = 0) => { o.position.set(x, y0 + 0.035, z); o.rotation.y = yaw; o.traverse((q) => { if (q.isMesh) { q.castShadow = true; q.receiveShadow = true; } }); G.add(o); };
  const lamp = () => {
    const o = new THREE.Group();
    o.add(new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.2, 0.7, 10).translate(0, 0.35, 0), green));
    o.add(new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.09, 6.2, 10).translate(0, 3.8, 0), green));
    o.add(new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 1.1, 6).rotateZ(Math.PI / 2).translate(0.5, 6.6, 0), green));
    o.add(new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.12, 0.28).translate(1.05, 6.55, 0), green));
    o.add(new THREE.Mesh(new THREE.BoxGeometry(0.48, 0.03, 0.22).translate(1.05, 6.485, 0), glow));
    return o;
  };
  const bin = () => {
    const o = new THREE.Group();
    o.add(new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.27, 0.95, 16).translate(0, 0.475, 0), black));
    o.add(new THREE.Mesh(new THREE.CylinderGeometry(0.33, 0.33, 0.1, 16).translate(0, 1.0, 0), black));
    o.add(new THREE.Mesh(new THREE.CylinderGeometry(0.31, 0.31, 0.06, 16).translate(0, 0.72, 0), new THREE.MeshStandardMaterial({ color: 0xb08a2a, roughness: 0.5, metalness: 0.6 })));
    return o;
  };
  const bollard = () => {
    const o = new THREE.Group();
    o.add(new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.12, 0.95, 12).translate(0, 0.475, 0), black));
    o.add(new THREE.Mesh(new THREE.SphereGeometry(0.11, 12, 6, 0, Math.PI * 2, 0, Math.PI / 2).translate(0, 0.95, 0), black));
    return o;
  };
  const bench = () => {
    const o = new THREE.Group(), wood = new THREE.MeshStandardMaterial({ color: 0x6b4a30, roughness: 0.75 });
    for (let i = 0; i < 4; i++) o.add(new THREE.Mesh(new THREE.BoxGeometry(1.8, 0.04, 0.09).translate(0, 0.45, -0.15 + i * 0.1), wood));
    for (let i = 0; i < 2; i++) o.add(new THREE.Mesh(new THREE.BoxGeometry(1.8, 0.09, 0.04).translate(0, 0.62 + i * 0.13, 0.24), wood));
    for (const x of [-0.8, 0.8]) o.add(new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.45, 0.5).translate(x, 0.225, 0.04), black), new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.4, 0.05).translate(x, 0.64, 0.26), black));
    return o;
  };
  let lamps = 0, bins = 0, benches = 0;
  for (let k = 0; k < 24; k++) {
    const a = (k / 24) * Math.PI * 2 + rng() * 0.12, r = 13 + rng() * 4, x = centre.x + Math.cos(a) * r, z = centre.z + Math.sin(a) * r;
    if (!clear(x, z, 1.2)) continue;
    const face = Math.atan2(centre.x - x, centre.z - z);
    if (k % 4 === 0 && lamps < 5) { put(lamp(), x, z, face + Math.PI / 2); lamps++; }
    else if (k % 6 === 1 && bins < 3) { put(bin(), x, z); bins++; }
    else if (k % 8 === 3 && benches < 2) { put(bench(), x, z, face + Math.PI); benches++; }
    else if (r > 15.5) put(bollard(), x, z);
  }
  return G;
}

/* The city ground (terrain, road layer, the forecourt above) is built over the entrance model's own paved square and
 * stairwell, and covered it: you saw handrails standing out of the tarmac. A stencil mask the shape of that square
 * (convex hull of its 'pavement' mesh, just above the ground) is drawn first; the ground skips the masked pixels. */
export function maskEntranceGround(THREE, group, kiosk, y0) {
  const pav = kiosk && kiosk.getObjectByName('pavement'); if (!pav || !pav.geometry) return null;
  kiosk.updateMatrixWorld(true);
  const P = pav.geometry.attributes.position, v = new THREE.Vector3(), pts = [];
  for (let i = 0; i < P.count; i++) { v.fromBufferAttribute(P, i).applyMatrix4(pav.matrixWorld); pts.push([v.x, v.z]); }
  pts.sort((a, b) => a[0] - b[0] || a[1] - b[1]);
  const cr = (o, a, b) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]), lo = [], hi = [];
  for (const p of pts) { while (lo.length >= 2 && cr(lo[lo.length - 2], lo[lo.length - 1], p) <= 0) lo.pop(); lo.push(p); }
  for (let i = pts.length - 1; i >= 0; i--) { const p = pts[i]; while (hi.length >= 2 && cr(hi[hi.length - 2], hi[hi.length - 1], p) <= 0) hi.pop(); hi.push(p); }
  const hull = lo.slice(0, -1).concat(hi.slice(0, -1)); if (hull.length < 3) return null;
  const shape = new THREE.Shape(hull.map(([x, z]) => new THREE.Vector2(x, -z)));
  const geo = new THREE.ShapeGeometry(shape).rotateX(-Math.PI / 2); geo.translate(0, y0 + 0.12, 0);
  const mask = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ side: THREE.DoubleSide, colorWrite: false, depthWrite: false, stencilWrite: true, stencilRef: 1, stencilFunc: THREE.AlwaysStencilFunc, stencilZPass: THREE.ReplaceStencilOp }));
  mask.name = 'entrance_ground_mask'; mask.renderOrder = -10; mask.frustumCulled = false; group.add(mask);
  const skip = (mt) => { mt.stencilWrite = true; mt.stencilRef = 1; mt.stencilFunc = THREE.NotEqualStencilFunc; mt.stencilWriteMask = 0; mt.stencilFail = mt.stencilZFail = mt.stencilZPass = THREE.KeepStencilOp; mt.needsUpdate = true; };
  const seen = new Set();
  group.traverse((m) => {
    if (!m.isMesh || !(/^(terrain|roads|green)/.test(m.name) || m.name === 'street_plaza')) return;
    for (const mt of Array.isArray(m.material) ? m.material : [m.material]) if (mt && !seen.has(mt)) { seen.add(mt); skip(mt); }
  });
  return mask;
}
