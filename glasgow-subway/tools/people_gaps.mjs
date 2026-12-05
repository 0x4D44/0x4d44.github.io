// Holes in the clothes and the hair, found by ENCLOSURE - the companion of tools/people_holes.mjs (which compares depths, so sees skin poking out through a
// garment, but not a gap where there is no garment at all: a patch of scalp with no hair over it, a hole a seated person's shorts opened over the seat).
//   node tools/people_gaps.mjs [--base URL] [--lod] [--only a,b] [--poses stand,walk,sitphone,...] [--out DIR] [--json out.json] [--max N]
// Every person, in each pose, is drawn from a ring of cameras (whole body, and close round the head) with flat ID colours: garment, hair, body skin (torso,
// legs), head skin, arm skin, and the rest (eyes, brows, bags). A patch of body or head skin that touches neither the background nor the edge of the picture -
// wholly enclosed by garment, hair, arms and the rest - and is smaller than a face, is a GAP; unless it runs into the neck (a neckline, or a neck seen from
// above ringed by hair and collar: what is meant to show there). A bare midriff, a bare leg, the face: each reaches the outline
// somewhere, or is too big. Each gap is listed (person, pose, view, area in pixels) and, with --out, cropped from an ordinary render for a look.
// Poses: stand, walk (the game's gait, two moments of a stride), phone, talk, pole, sit, sitphone, sitalt (seated as the game seats them: on a 0.45 m seat,
// with the seated garment weights). Exit 1 when any gap is found. Serves the repo root unless --base is given. Needs Playwright.
import { createRequire } from 'module';
import { spawn } from 'child_process';
import path from 'path';
import fs from 'fs';
import { fileURLToPath } from 'url';
const require = createRequire(import.meta.url);
const { chromium } = require('playwright');
const here = path.dirname(fileURLToPath(import.meta.url)), root = path.resolve(here, '../..');
const arg = (k, d) => { const i = process.argv.indexOf(k); return i > 0 ? process.argv[i + 1] : d; };
const flag = (k) => process.argv.includes(k);
const POSES = arg('--poses', 'stand,walk,phone,talk,pole,sit,sitphone,sitalt').split(',');
const ONLY = arg('--only', null), OUT = arg('--out', null), JSONOUT = arg('--json', null), MAXA = +arg('--max', 1800);
let BASE = arg('--base', null), server = null;
if (!BASE) { const port = 8330 + Math.floor(Math.random() * 50); server = spawn('python3', ['-I', '-m', 'http.server', String(port), '--directory', root], { stdio: 'ignore' }); BASE = `http://localhost:${port}`; await new Promise((r) => setTimeout(r, 1200)); }
if (OUT) fs.mkdirSync(OUT, { recursive: true });
const W = 400, H = 640;
const browser = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
const found = []; let views = 0;
try {
  const page = await browser.newPage({ viewport: { width: W, height: H } });
  page.on('pageerror', (e) => console.log('pageerror', String(e).slice(0, 300)));
  await page.goto(`${BASE}/glasgow-subway/tools/people_view.html?tint=0&bags=0&forcelod=${flag('--lod') ? 1 : 0}`);
  await page.waitForFunction('window.__ready', null, { timeout: 300000 });
  const err = await page.evaluate('window.__err'); if (err) throw new Error('load: ' + err);
  await page.evaluate(([W, H]) => {
    const THREE = window.__THREE, r = window.__renderer, cr = window.__crowd;
    r.setAnimationLoop && r.setAnimationLoop(null); r.setPixelRatio(1); r.setSize(W, H, false);
    const C = { bg: [0, 0, 0], cloth: [0, 200, 0], hair: [0, 0, 255], body: [255, 0, 0], head: [255, 0, 255], arm: [255, 255, 0], neck: [255, 128, 0], under: [128, 0, 255], other: [0, 255, 255] };
    window.__C = C;
    const HEADB = /^head$/, NECKB = /^neck_01$/, ARMB = /arm|hand|thumb|index|middle|ring|pinky|clavicle/;
    const skinCol = (m) => {   // per vertex: head, arm or body skin, by where its skin weight lies
      const g = m.geometry; if (g.userData.idCol) return g.userData.idCol;
      const SI = g.attributes.skinIndex, SW = g.attributes.skinWeight, n = g.attributes.position.count, col = new Float32Array(n * 3), names = m.skeleton.bones.map((b) => cr.canon(b.name));
      for (let i = 0; i < n; i++) { let hd = 0, am = 0, nk = 0; for (let c = 0; c < 4; c++) { const w = SW.getComponent(i, c), nm = names[SI.getComponent(i, c)] || ''; if (HEADB.test(nm)) hd += w; else if (NECKB.test(nm)) nk += w; else if (ARMB.test(nm)) am += w; }
        const k = hd > 0.5 ? C.head : nk > 0.4 ? C.neck : am > 0.5 ? C.arm : C.body; col[i * 3] = k[0] / 255; col[i * 3 + 1] = k[1] / 255; col[i * 3 + 2] = k[2] / 255; }
      return (g.userData.idCol = new THREE.BufferAttribute(col, 3));
    };
    const cls = (nm) => /^(skin_|legs_skin_)/i.test(nm) || /^alpha_tattoo/i.test(nm) ? 'skin' : /^(alpha_hair|scalp_)/i.test(nm) ? 'hair' : /^cloth_|^alpha_stringvest|^belt|^sporran/i.test(nm) ? 'cloth' : 'other';
    window.__idOn = (p) => {
      p.obj.traverse((o) => {
        if (!o.isMesh || !o.visible) return; const m0 = o.material; if (Array.isArray(m0)) return; o.userData.realMat = m0;
        const k = cls(m0.name || ''), alpha = (m0.alphaTest > 0 || m0.transparent) && !/^alpha_stringvest/i.test(m0.name || '');   // (a string vest is a net: the skin through it is meant, so it is drawn solid)
        const mb = new THREE.MeshBasicMaterial({ side: m0.side, map: alpha ? m0.map : null, alphaTest: alpha ? Math.max(0.5, m0.alphaTest || 0) : 0, toneMapped: false });
        if (k === 'skin' && o.isSkinnedMesh && !/^alpha_tattoo/i.test(m0.name)) { o.geometry.setAttribute('color', skinCol(o)); mb.vertexColors = true; mb.color.set(0xffffff); }
        else { const c = k === 'skin' ? C.body : C[k]; mb.color.setRGB(c[0] / 255, c[1] / 255, c[2] / 255, THREE.LinearSRGBColorSpace); }
        if (mb.map) { mb.color.multiplyScalar(1); }
        o.material = mb;
      });
    };
    // the backstop: the skin triangles the fits dropped as hidden under the clothes, shrunk 1.5 cm in along their normals and drawn in their own colour. Inside every
    // garment and the skin left, they show only through a hole or a notch in a garment - which in the game shows the seat or the car behind
    window.__back = (p, on) => {
      if (!on) { for (const b of p.backs || []) { b.parent && b.parent.remove(b); b.material.dispose(); } p.backs = []; return; }
      p.backs = []; const list = []; p.obj.traverse((o) => { if (o.isSkinnedMesh && o.geometry.userData.origIndex && o.visible) list.push(o); });
      for (const o of list) {
        const g0 = o.geometry; let g = g0.userData.backGeo; if (g === null) continue;
        if (!g) { g = g0.clone(); const O = g0.userData.origIndex, I = g0.index, have = new Set(), k3 = (a, b, c) => a + ',' + b + ',' + c, drop = [];
          for (let t = 0; t < I.count; t += 3) have.add(k3(I.getX(t), I.getX(t + 1), I.getX(t + 2)));
          for (let t = 0; t < O.count; t += 3) if (!have.has(k3(O.getX(t), O.getX(t + 1), O.getX(t + 2)))) drop.push(O.getX(t), O.getX(t + 1), O.getX(t + 2));
          if (!drop.length) { g0.userData.backGeo = null; continue; }
          g.setIndex(O); g.computeVertexNormals(); g.setIndex(drop); const P = g.attributes.position.clone(), N = g.attributes.normal; g.setAttribute('position', P);
          for (let i = 0; i < P.count; i++) P.setXYZ(i, P.getX(i) - 0.015 * N.getX(i), P.getY(i) - 0.015 * N.getY(i), P.getZ(i) - 0.015 * N.getZ(i));
          g0.userData.backGeo = g; }
        if (g === null) continue;
        const b = new THREE.SkinnedMesh(g, new THREE.MeshBasicMaterial({ color: new THREE.Color().setRGB(128 / 255, 0, 1, THREE.LinearSRGBColorSpace), toneMapped: false, side: THREE.DoubleSide })); b.bindMode = o.bindMode; b.bind(o.skeleton, o.bindMatrix); b.frustumCulled = false;
        o.parent.add(b); b.position.copy(o.position); b.quaternion.copy(o.quaternion); b.scale.copy(o.scale); p.backs.push(b);
      }
    };
    // POKE-THROUGH: body skin (not arms, hands, neck or head - a hand on a lap is meant to be in front of the cloth) nearer the camera than the garment by under 1.2 cm
    // (a seated thigh in front of the shorts behind it is 1-3 cm off them, and is meant):
    // skin come out through the garment's surface, or a garment folded in under the skin (a seated wearer's shorts in the hip crease). As tools/people_holes.mjs,
    // but seated too, and as patches.
    const rt = new THREE.WebGLRenderTarget(W, H, { type: THREE.FloatType, format: THREE.RGBAFormat, depthBuffer: true }), dmat = new THREE.MeshDepthMaterial({ depthPacking: THREE.BasicDepthPacking }), fb = new Float32Array(W * H * 4);
    const bodyIdx = (o) => { const g = o.geometry; if (g.userData.bodyIdx !== undefined && g.userData.bodyIdxOf === g.index) return g.userData.bodyIdx; const col = skinCol(o), I = g.index, keep = [];
      const isBody = (v) => col.getX(v) > 0.9 && col.getY(v) < 0.1 && col.getZ(v) < 0.1;
      for (let t = 0; t < I.count; t += 3) { const a = I.getX(t), b = I.getX(t + 1), c = I.getX(t + 2); if (isBody(a) && isBody(b) && isBody(c)) keep.push(a, b, c); }
      g.userData.bodyIdxOf = I; return (g.userData.bodyIdx = new THREE.BufferAttribute(new Uint32Array(keep), 1)); };
    window.__poke = (p, cam) => {
      const ms = []; p.obj.traverse((o) => { if (o.isMesh && o.visible) ms.push(o); });
      const kind = ms.map((o) => { const k = cls((o.material && o.material.name) || ''); return k === 'skin' && o.isSkinnedMesh && !/^alpha_tattoo/i.test(o.material.name) ? 'skin' : k === 'cloth' ? 'cloth' : 'x'; });
      const s = window.__scene, lin = (z) => (cam.near * cam.far) / (cam.far - z * (cam.far - cam.near));
      const grab = (which) => { const saved = []; ms.forEach((o, i) => { o.visible = kind[i] === which; if (o.visible && which === 'skin') { saved.push([o, o.geometry.index]); o.geometry.index = bodyIdx(o); } });
        s.overrideMaterial = dmat; const bg = s.background; s.background = null; r.setRenderTarget(rt); r.setClearColor(0x000000, 0); r.clear(); r.render(s, cam); r.setRenderTarget(null); s.overrideMaterial = null; s.background = bg;
        for (const [o, ix] of saved) o.geometry.index = ix; r.readRenderTargetPixels(rt, 0, 0, W, H, fb); const d = new Float32Array(W * H); for (let i = 0; i < W * H; i++) d[i] = fb[i * 4 + 3] > 0.5 ? lin(1 - fb[i * 4]) : NaN; return d; };
      const dS = grab('skin'), dC = grab('cloth'); ms.forEach((o) => { o.visible = true; });
      const m = new Uint8Array(W * H); for (let i = 0; i < W * H; i++) { const a = dS[i], c = dC[i]; if (a < c - 0.0005 && c - a < (window.__POKE || 0.012)) m[i] = 1; }
      const out = [], seen = new Uint8Array(W * H);
      for (let s0 = 0; s0 < W * H; s0++) { if (!m[s0] || seen[s0]) continue; const st = [s0]; seen[s0] = 1; let area = 0, core = 0, x0 = W, x1 = 0, y0 = H, y1 = 0, rc = 0, ro = 0;
        while (st.length) { const i = st.pop(), x = i % W, y = (i / W) | 0; area++; if (x > 0 && x < W - 1 && y > 0 && y < H - 1 && m[i - 1] && m[i + 1] && m[i - W] && m[i + W]) core++; if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y;
          for (const j of [x > 0 ? i - 1 : -1, x < W - 1 ? i + 1 : -1, y > 0 ? i - W : -1, y < H - 1 ? i + W : -1]) { if (j < 0) continue; if (m[j]) { if (!seen[j]) { seen[j] = 1; st.push(j); } } else if (dC[j] === dC[j] && !(dS[j] < dC[j])) rc++; else ro++; } }
        // ringed by cloth, as a hole is: not skin running on past a hem or a leg opening, which is meant to be there
        if (core >= 3 && rc >= 0.6 * (rc + ro)) out.push({ kind: 'poke', core, area, box: [x0, H - 1 - y1, x1, H - 1 - y0], nb: {} }); }
      return out;
    };
    window.__idOff = (p) => { p.obj.traverse((o) => { if (o.isMesh && o.userData.realMat) { o.material.dispose(); o.material = o.userData.realMat; delete o.userData.realMat; } }); };
    // gaps in the picture now in the drawing buffer: enclosed skin patches
    window.__gaps = (maxA) => {
      const gl = r.getContext(), px = new Uint8Array(W * H * 4); gl.readPixels(0, 0, W, H, gl.RGBA, gl.UNSIGNED_BYTE, px);
      const keys = Object.keys(C), lab = new Uint8Array(W * H);
      for (let i = 0; i < W * H; i++) { const R = px[i * 4], G = px[i * 4 + 1], B = px[i * 4 + 2]; let best = 0, bd = 1e9; for (let k = 0; k < keys.length; k++) { const c = C[keys[k]], d = (R - c[0]) ** 2 + (G - c[1]) ** 2 + (B - c[2]) ** 2; if (d < bd) { bd = d; best = k; } } lab[i] = best; }
      const NK = keys.indexOf('neck'), SK = new Set([keys.indexOf('body'), keys.indexOf('head'), NK]), BG = keys.indexOf('bg'), seen = new Uint8Array(W * H), out = [];
      let total = 0; for (let i = 0; i < W * H; i++) if (lab[i] !== BG) total++;
      for (let s = 0; s < W * H; s++) {
        if (seen[s] || !SK.has(lab[s])) continue;
        const st = [s]; seen[s] = 1; let area = 0, open = false, neck = false, x0 = W, x1 = 0, y0 = H, y1 = 0; const nb = {};
        while (st.length) {
          const i = st.pop(), x = i % W, y = (i / W) | 0; area++; if (lab[i] === NK) neck = true; if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y;
          if (x === 0 || y === 0 || x === W - 1 || y === H - 1) open = true;
          for (const j of [x > 0 ? i - 1 : -1, x < W - 1 ? i + 1 : -1, y > 0 ? i - W : -1, y < H - 1 ? i + W : -1]) {
            if (j < 0) continue; const l = lab[j];
            if (SK.has(l)) { if (!seen[j]) { seen[j] = 1; st.push(j); } } else { if (l === BG) open = true; nb[keys[l]] = (nb[keys[l]] || 0) + 1; }
          }
        }
        if (!open && !neck && area >= 6 && area <= maxA) out.push({ kind: 'skin', area, box: [x0, H - 1 - y1, x1, H - 1 - y0], nb });
      }
      // the skin the fits dropped as hidden under the clothes, seen: a hole or a notch in a garment (each patch of it at least 3 pixels thick somewhere - a
      // one-pixel sliver along an outline is the shrunk backstop grazing past an edge, not a hole)
      const UN = keys.indexOf('under'), seen3 = new Uint8Array(W * H);
      for (let s = 0; s < W * H; s++) {
        if (seen3[s] || lab[s] !== UN) continue; const st = [s]; seen3[s] = 1; let area = 0, x0 = W, x1 = 0, y0 = H, y1 = 0; const nb = {};
        let core = 0;
        while (st.length) { const i = st.pop(), x = i % W, y = (i / W) | 0; area++; if (x > 0 && x < W - 1 && y > 0 && y < H - 1 && lab[i - 1] === UN && lab[i + 1] === UN && lab[i - W] === UN && lab[i + W] === UN) core++; if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y;
          for (const j of [x > 0 ? i - 1 : -1, x < W - 1 ? i + 1 : -1, y > 0 ? i - W : -1, y < H - 1 ? i + W : -1]) { if (j < 0) continue; const l = lab[j]; if (l === UN) { if (!seen3[j]) { seen3[j] = 1; st.push(j); } } else nb[keys[l]] = (nb[keys[l]] || 0) + 1; } }
        if (core >= 3) out.push({ kind: 'under', core, area, box: [x0, H - 1 - y1, x1, H - 1 - y0], nb });
      }
      return { out, total };
    };
  }, [W, H]);
  const ids = (await page.evaluate('window.__ids')).filter((id) => !ONLY || ONLY.split(',').includes(id));
  // camera views: [name, azimuth deg, camera height, distance, look-at height, fov]
  const viewsFor = (sit) => {
    const v = [];
    for (const az of [0, 45, 90, 135, 180, 225, 270, 315]) v.push(['body' + az, az, sit ? 1.0 : 1.1, sit ? 2.6 : 3.4, sit ? 0.65 : 0.9, 35]);
    for (const az of [0, 60, 120, 180, 240, 300]) v.push(['above' + az, az, sit ? 1.75 : 2.3, 1.3, sit ? 0.8 : 1.3, 40]);
    const hy = sit ? 1.15 : 1.6;
    for (const az of [0, 90, 180, 270]) v.push(['head' + az, az, hy + 0.1, 0.75, hy - 0.02, 35]);
    v.push(['crown', 0, hy + 0.9, 0.35, hy - 0.1, 40]);
    return v;
  };
  for (const id of ids) {
    for (const pose of POSES) {
      const sit = /^sit/.test(pose);
      const ok = await page.evaluate(([id, pose, sit]) => {
        const cr = window.__crowd; let res;
        if (pose === 'stand') res = window.__spawn(id, 'stand', 0.3, 0);
        else if (pose === 'walk') res = window.__walk(id, 1.2, 3.3, 0);
        else res = window.__clip(id, pose, 0.5, 0);
        if (!res || res.err) return false;
        const p = cr.people[0]; if (!p || !p.obj) return false; if (p.lod && !/forcelod=1/.test(location.search)) cr._swapLod(p, false);
        if (sit) { p.seatY = 0.45; for (let i = 0; i < 40; i++) { cr.update(1 / 30, i / 30, null, null); if (p.cur) { p.cur.time = 0.5 * p.cur.getClip().duration; p.cur.paused = true; } p.mixer.update(0.0001); } }
        if (!sit) p.obj.position.set(0, 0, 0); p.obj.rotation.y = 0; p.obj.updateMatrixWorld(true);
        window.__p = p; return true;
      }, [id, pose, sit]);
      if (!ok) continue;
      for (const [vn, az, cy, d, ly, fov] of viewsFor(sit)) {
        const res = await page.evaluate(([az, cy, d, ly, fov, maxA]) => {
          const p = window.__p, c = window.__cam, r = window.__renderer, s = window.__scene, a = az * Math.PI / 180;
          const box = new window.__THREE.Box3().setFromObject(p.obj), cx = (box.min.x + box.max.x) / 2, cz = (box.min.z + box.max.z) / 2, base = box.min.y;
          c.position.set(cx + d * Math.sin(a), base + cy, cz + d * Math.cos(a)); c.aspect = 400 / 640; c.fov = fov; c.near = 0.02; c.lookAt(cx, base + ly, cz); c.updateProjectionMatrix();
          const bg = s.background; s.background = new window.__THREE.Color(0, 0, 0); window.__idOn(p); window.__back(p, true); r.render(s, c); const g = window.__gaps(maxA); window.__back(p, false); window.__idOff(p); s.background = bg; g.out.push(...window.__poke(p, c));
          if (g.out.length) r.render(s, c);
          return g;
        }, [az, cy, d, ly, fov, MAXA]);
        views++;
        for (const h of res.out) {
          const f = { id, pose, view: vn, kind: h.kind, area: h.area, box: h.box, nb: h.nb };
          if (OUT && h.area >= 15 && !found.some((g) => g.id === id && g.pose === pose && g.view === vn && g.png)) { const pad = 40, [x0, y0, x1, y1] = h.box, cl = { x: Math.max(0, x0 - pad), y: Math.max(0, y0 - pad) }; cl.width = Math.min(W, x1 + pad) - cl.x; cl.height = Math.min(H, y1 + pad) - cl.y;
            f.png = path.join(OUT, `${id}_${pose}_${vn}_${x0}_${y0}.png`); await page.screenshot({ path: f.png, clip: cl }); }
          found.push(f); console.log('GAP', id, pose, vn, h.kind, 'area', h.area, 'box', h.box.join(','), JSON.stringify(h.nb));
        }
      }
    }
    process.stderr.write(`${id} done (${found.length} gaps so far, ${views} views)\n`);
  }
} finally { await browser.close(); if (server) server.kill(); }
console.log(`${found.length} gaps in ${views} views`);
if (JSONOUT) fs.writeFileSync(JSONOUT, JSON.stringify(found, null, 1));
process.exit(found.length ? 1 : 0);
