// Procedural station: platform room (island / side), vault, tiles, signs, benches, columns,
// escalator+stairs ramp, ticket-hall concourse, exit stair. Built in a LOCAL frame:
//   x_l = lateral (right of the direction of travel), y = metres above rail head, z_l = -u (forward = -z).
// Origin = platform centre on the (straightened) track. Group is rotated/positioned into the world.
// Also returns walker zones / obstacles (in x_l, z_l) and interaction anchors.
import { GeoBuilder, canvasTex, tileTexture, nameSignTexture, infoPanelTexture, styleFor, drawRoundel, wrapText, drawIndicator } from './gfx.js';
import { hallPosterZone, ceilingAtHallX, hallWallClutter, contactShade } from './hall.js';
import { hashStr, mulberry32, clamp } from './util.js';
import { kitParts, instanceKit, placeMatrix } from './kit.js';
import { buildStairs, stairZ, STAIR } from './stairs.js';
import { advertOrder, cellRect } from './adverts.js';

export const PY = 0.695;           // platform surface above rail head
export const EDGE = 1.5;          // track centre to platform edge
export const END_PAD = 5;         // room beyond platform ends

export function stationFacts(st) {
  const f = [];
  if (st.facts && st.facts.length) f.push(...st.facts);
  if (st.opened) f.push(`Opened ${st.opened.slice ? st.opened.slice(0, 4) : st.opened}${st.rebuilt && st.rebuilt.length ? ', rebuilt ' + st.rebuilt.join(', ') : ''}.`);
  if (st.depth) f.push(`Rail level is about ${Math.round(st.depth)} m below the street.`);
  if (st.platform && st.platform.type) f.push(`${st.platform.type[0].toUpperCase() + st.platform.type.slice(1)} platform, ${Math.round(st.platform.lengthM || 45)} m long.`);
  if (st.interchange && st.interchange.length) f.push('Interchange: ' + st.interchange.filter((x) => x !== 'Subway').join(', ') + '.');
  if (st.nearby && st.nearby.length) f.push('Nearby: ' + st.nearby.slice(0, 6).join(', ') + '.');
  if (st.architecture) f.push(st.architecture);
  return f.filter(Boolean);
}

/** Half length of the station room (platform + open end frames); index.js uses it to hide tunnel rings inside the station. */
export function stationHalfLength(st, trainLen, useVault = true) {
  const PL = Math.max(st.platform && st.platform.lengthM || 45, trainLen + 6) / 2;
  return useVault ? Math.ceil(PL / 0.6) * 0.6 + 0.25 : PL + END_PAD;
}

export function buildStation(THREE, o) {
  const { station: st, stop, side: S, lineKey, trainLen, idx } = o;
  const hall = o.hall || null, useHall = !!hall, HL = hall ? hall.layout : null;
  const kit = o.kit || null;
  const K = { pillar: kitParts(THREE, kit, 'pillar_round'), bench: kitParts(THREE, kit, 'bench_platform'), gate: kitParts(THREE, kit, 'fare_gate'), tm: kitParts(THREE, kit, 'ticket_machine'), bin: kitParts(THREE, kit, 'bin_litter'), clock: kitParts(THREE, kit, 'clock_platform') };
  const KM = { pillar: [], bench: [], gate: [], tm: [], bin: [], clock: [] };
  const style = styleFor(st, idx);
  const seed = hashStr(st.id); const rng = mulberry32(seed);
  const stationId = st.id;   // (the stair loop below shadows `st`)
  const type = (st.platform && st.platform.type) || 'island';
  const island = useHall ? HL.island : (type === 'island' || type === 'split');
  // ---- textured A3 vault (models/tunnel_station_vault.glb): sections instanced along the platform
  const vname = island ? 'vault_island' : 'vault_side';
  const VP = { sec: kitParts(THREE, o.vault, vname), rib: kitParts(THREE, o.vault, vname + '_rib'), end: kitParts(THREE, o.vault, vname + '_end') };
  if (o.low) for (const k of ['sec', 'rib']) if (VP[k]) VP[k] = VP[k].filter((p) => !/^(sleeper|conductor_rail|plastic_black|steel_dark)$/.test(Array.isArray(p.mat) ? '' : p.mat.name));   // low tier: drop track furniture detail
  const useVault = !useHall && !!(VP.sec && VP.end);
  const PLraw = Math.max(st.platform && st.platform.lengthM || 45, trainLen + 6) / 2;
  const PL = useHall ? 22.5 : useVault ? Math.ceil(PLraw / 0.6) * 0.6 : PLraw;
  let W, xe, xo, otherTrackX, xa, xb, vaultT = 0, hallHL = 0, hallHR = 0;   // hallHL/HR: hall half-widths to the left/right wall (hall frame)
  let hallG = null, hallMat = null, hallToL = null;                          // the placed hall clone, its tile materials and the hall->local mapping (the platform-end stairs are built in hall coordinates)
  if (useHall) {
    xe = HL.xe; xo = HL.xo; otherTrackX = HL.otherTrackX; W = Math.abs(xo - xe);
    const hh = hall.info.hallHalfWidth || [8, 8], wm = hall.tpl.userData.wallX;   // the measured wall surfaces beat the nominal half-widths (island halls: walls at 5.02, nominal 4.25)
    hallHL = wm ? -wm.l : hh[0]; hallHR = wm ? wm.r : hh[1];
    const wl = HL.sg * (-hallHL - HL.ownX), wr = HL.sg * (hallHR - HL.ownX);
    const lo = Math.min(wl, wr), hi = Math.max(wl, wr);
    xa = S > 0 ? lo : hi; xb = S > 0 ? hi : lo;
  } else if (useVault) {
    // vault origin = station centreline; own track must land on local x=0
    vaultT = island ? S * 3.25 : -S * 1.95;
    if (island) { xe = S * 1.25; xo = S * 5.25; otherTrackX = S * 6.5; xa = vaultT - S * 5.25; xb = vaultT + S * 5.25; }
    else { xe = S * 1.3; xo = S * 3.95; otherTrackX = -S * 3.9; xa = vaultT - S * 5.9; xb = vaultT + S * 5.9; }
    W = Math.abs(xo - xe);
    xa = S > 0 ? Math.min(vaultT - (island ? 5.25 : 5.9), vaultT + (island ? 5.25 : 5.9)) : Math.max(vaultT - (island ? 5.25 : 5.9), vaultT + (island ? 5.25 : 5.9));
    xb = S > 0 ? Math.max(vaultT - (island ? 5.25 : 5.9), vaultT + (island ? 5.25 : 5.9)) : Math.min(vaultT - (island ? 5.25 : 5.9), vaultT + (island ? 5.25 : 5.9));
  } else {
    W = clamp((st.platform && st.platform.widthM || 5) * 0.85, 4.4, 5.8);
    xe = S * EDGE; xo = S * (EDGE + W); otherTrackX = S * (EDGE + W + EDGE);
    xa = -S * 2.9; xb = island ? S * (EDGE + W + EDGE + 2.9) : S * (EDGE + W + 0.15);
  }
  const xmin = Math.min(xa, xb), xmax = Math.max(xa, xb), xc0 = (xmin + xmax) / 2, hw = (xmax - xmin) / 2;
  const zE = useHall ? 27 : useVault ? PL + 0.2 : PL + END_PAD;                   // room half-length
  const wallH = 3.1, archH = island ? 2.5 : 2.3;
  const ceilY = useVault ? (() => 5.0) : (x) => wallH + archH * Math.sqrt(Math.max(0, 1 - ((x - xc0) / hw) ** 2));
  const xcP = (xe + xo) / 2;                 // platform centreline
  const rampW = useHall ? 3.4 : useVault ? (island ? 2.8 : 2.0) : 3.5;
  const rcx = useHall ? S * 34 : useVault ? (island ? xcP : S * 2.85) : S * Math.max(EDGE + W / 2, 1.68 + 0.5 + 3.5 / 2); // ramp/concourse axis: clear of the bore holes
  const depth = st.depth || 10;
  const Hc = clamp(depth * 0.55, 5.2, 8.5);  // concourse floor
  const Hs = Math.max(Hc + 3.2, depth);      // street level (relative)
  const rampZ0 = zE + (useHall ? 1.5 : useVault ? 0.3 : 0), slope = 0.56, Lr = (Hc - PY) / slope, rampZ1 = rampZ0 + Lr;
  const hs = seed >>> 0, zc0 = rampZ1, conL = 20 + (hs % 7), conW = 7 + ((hs >>> 4) % 4);   // concourse length / half width vary per station
  const exitZ0 = zc0 + conL, Ls = (Hs - Hc) / 0.52, exitZ1 = exitZ0 + Ls;

  const group = new THREE.Group(); group.name = 'station_' + st.id;
  const zones = [], obstacles = [], anchors = {}, anim = [], lights = [], ownMats = [];
  const indicators = [];

  // ------------ materials (textured vault tiles tinted per station when available; canvas fallback otherwise)
  const vmat = (name) => { if (!useVault) return null; let m = null; for (const arr of [VP.sec, VP.end]) for (const p of arr) { const mm = Array.isArray(p.mat) ? p.mat : [p.mat]; for (const x of mm) if (x.name === name) m = x; } return m; };
  const tintCache = {};
  const tinted = (name, hex) => { const key = name + hex; if (tintCache[key]) return tintCache[key]; const m = vmat(name); if (!m) return null; const c = m.clone(); c.color = new THREE.Color(hex); c.side = THREE.DoubleSide; ownMats.push(c); return (tintCache[key] = c); };
  const mTile = tinted('tile_orange', style.dado) || new THREE.MeshLambertMaterial({ map: tileTexture(THREE, style.dado, '#cfc8b4', 8, seed), side: THREE.DoubleSide });
  const mUpper = tinted('tile_cream', style.upper) || new THREE.MeshLambertMaterial({ map: tileTexture(THREE, style.upper, '#d8d2c0', 8, seed + 1), side: THREE.DoubleSide });
  const stoneTex = canvasTex(THREE, 256, 256, (g, w, h) => { g.fillStyle = '#6f6f72'; g.fillRect(0, 0, w, h); const r = mulberry32(5); for (let i = 0; i < 2500; i++) { const v = 90 + r() * 60; g.fillStyle = `rgb(${v},${v},${v + 4})`; g.fillRect(r() * w, r() * h, 2, 2); } g.strokeStyle = 'rgba(0,0,0,.25)'; g.strokeRect(0, 0, w, h); g.beginPath(); g.moveTo(w / 2, 0); g.lineTo(w / 2, h); g.moveTo(0, h / 2); g.lineTo(w, h / 2); g.stroke(); }, { repeat: true });
  const mFloor = (() => { const m = vmat('platform_floor'); if (m) { const c = m.clone(); c.side = THREE.DoubleSide; ownMats.push(c); return c; } return new THREE.MeshLambertMaterial({ map: stoneTex, side: THREE.DoubleSide }); })();
  const fu = useVault ? 1 : 1 / 2.4;           // floor uv per metre
  const mVC = new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide });
  const mLamp = new THREE.MeshBasicMaterial({ color: 0xfff1c8 });
  const mStep = (() => { const t = canvasTex(THREE, 64, 64, (g, w, h) => { g.fillStyle = '#9aa0a6'; g.fillRect(0, 0, w, h); g.fillStyle = '#4a4f55'; for (let i = 0; i < 4; i++) g.fillRect(0, i * 16 + 11, w, 5); }, { repeat: true }); return new THREE.MeshLambertMaterial({ map: t, side: THREE.DoubleSide }); })();
  const col = (hex) => { const c = new THREE.Color(hex); return [c.r, c.g, c.b]; };
  const cDado = col(style.dado), cTrim = col(style.trim), cAcc = col(style.accent);
  const Bt = new GeoBuilder(), Bu = new GeoBuilder(), Bf = new GeoBuilder(), Bc = new GeoBuilder(), Bv = new GeoBuilder(), Bl = new GeoBuilder(), Bs = new GeoBuilder();
  const tileU = useVault ? 1 : 1 / 1.2;
  const pxa = Math.min(xe, xo), pxb = Math.max(xe, xo);
  const ty0 = Math.min(xe, xe + S * 0.55), ty1 = Math.max(xe, xe + S * 0.55);
  const wallQuad = (x, zA, zB, y0, y1, B, c, tx) => { B.quad([x, y0, zA], [x, y0, zB], [x, y1, zB], [x, y1, zA], [0, y0 * tx, Math.abs(zB - zA) * tx, y1 * tx], c); };
  // end wall with round bore holes (and, at +z, the ramp opening). Holes never overlap (earcut would fail).
  const endWall = (zz, withRamp) => {
    const shp = new THREE.Shape();
    shp.moveTo(xmin, -1.1); shp.lineTo(xmax, -1.1);
    const seg = 24; for (let i = 0; i <= seg; i++) { const x = xmax - (xmax - xmin) * i / seg; shp.lineTo(x, useVault ? 4.9 + 0.1 * Math.cos((x - xc0) / hw * Math.PI / 2) * 0 - 0.9 * Math.pow(Math.abs((x - xc0) / hw), 4) : ceilY(x)); }
    shp.lineTo(xmin, -1.1);
    const holes = [];
    const circ = (cx, cy, r) => { const h = new THREE.Path(); for (let i = 0; i <= 28; i++) { const a = -i / 28 * Math.PI * 2; const px = cx + Math.cos(a) * r, py = cy + Math.sin(a) * r; if (i) h.lineTo(px, py); else h.moveTo(px, py); } return h; };
    holes.push(circ(0, 1.2, 1.72)); holes.push(circ(otherTrackX, 1.2, 1.72));
    if (withRamp) {
      const h = new THREE.Path(); const a = rcx - rampW / 2 + 0.05, b = rcx + rampW / 2 - 0.05;
      h.moveTo(a, PY); h.lineTo(a, PY + 2.7); h.lineTo(b, PY + 2.7); h.lineTo(b, PY); h.lineTo(a, PY); holes.push(h);
    }
    shp.holes = holes;
    const geo = new THREE.ShapeGeometry(shp, 8);
    const pos = geo.attributes.position, uv = geo.attributes.uv;
    for (let i = 0; i < pos.count; i++) { uv.setXY(i, pos.getX(i) * tileU, pos.getY(i) * tileU); pos.setZ(i, zz); }
    const m = new THREE.Mesh(geo, mUpper); m.userData.tag = 'endwall' + (zz > 0 ? '+' : '-'); group.add(m);
  };
  const stubMat = new THREE.MeshLambertMaterial({ color: 0x2b2d30, side: THREE.BackSide });
  const addStub = (tx, zStart) => { for (const dz of [-1, 1]) {
    const cyl = new THREE.Mesh(new THREE.CylinderGeometry(1.76, 1.76, 10, 24, 1, true), stubMat);
    cyl.rotation.x = Math.PI / 2; cyl.position.set(tx, 1.2, dz * (zStart + 5)); cyl.userData.tag = 'stub'; group.add(cyl);
    const t = new GeoBuilder(); t.box(tx - 1, -0.3, dz * zStart, tx + 1, -0.1, dz * (zStart + 10), [0.15, 0.15, 0.15], 1); group.add(new THREE.Mesh(t.build(THREE), mVC)); } };

  // ------------ platform room
  if (useHall) {
    // ---- A3 per-station hall (models/station_<id>.glb): placed so the own track sits at x=0, train centred on z=0
    const hg = hall.tpl.clone(true); hg.name = 'hall';
    hg.updateMatrixWorld(true);
    try { contactShade(THREE, hg); } catch (e) { console.warn('[sim] contact shade', e && e.message); }
    // bore stubs at the hall ends: the lit-concrete lining read as a glaring white ring against the unlit tunnel; fade it toward the dark bore
    { const dm = new Map(); hg.traverse((m) => { if (m.isMesh && /^end_walls/.test(m.name) && m.material && m.material.name === 'ring_concrete') { if (!dm.has(m.material)) { const c = m.material.clone(); c.color.multiplyScalar(0.4); dm.set(m.material, c); } m.material = dm.get(m.material); } }); }
    const sg = HL.sg, own = HL.ownX, toL = (x, z) => [sg * (x - own), sg * z];
    // obstacles from the furniture meshes: occupancy cells (0.3 m) of vertices/edge samples between knee and head height
    const cells = new Set(), CS = 0.3;
    const fnode = hg.getObjectByName('hall_furniture');
    const platRanges = HL.platLocal;
    const markCell = (x, y, z) => { if (y < PY + 0.12 || y > PY + 1.9) return; const [lx, lz] = toL(x, z); if (!platRanges.some((r) => lx >= r.x0 - 0.1 && lx <= r.x1 + 0.1) || Math.abs(lz) > 22.8) return; cells.add(Math.floor(lx / CS) + ',' + Math.floor(lz / CS)); };
    if (fnode) fnode.traverse((m) => {
      if (!m.isMesh) return; const pos = m.geometry.attributes.position, idxA = m.geometry.index, v = [new THREE.Vector3(), new THREE.Vector3(), new THREE.Vector3()];
      const nT = idxA ? idxA.count / 3 : pos.count / 3;
      for (let t = 0; t < nT; t++) {
        for (let k = 0; k < 3; k++) { const vi = idxA ? idxA.getX(t * 3 + k) : t * 3 + k; v[k].fromBufferAttribute(pos, vi).applyMatrix4(m.matrixWorld); }
        for (let e = 0; e < 3; e++) { const a = v[e], b = v[(e + 1) % 3], len = a.distanceTo(b), n = Math.max(1, Math.ceil(len / 0.2)); for (let q = 0; q <= n; q++) { const f = q / n; markCell(a.x + (b.x - a.x) * f, a.y + (b.y - a.y) * f, a.z + (b.z - a.z) * f); } }
      }
    });
    { const rows = new Map(); for (const key of cells) { const [cx, cz] = key.split(',').map(Number); if (!rows.has(cz)) rows.set(cz, []); rows.get(cz).push(cx); }
      for (const [cz, xs] of rows) { xs.sort((a, b) => a - b); let a = xs[0], b = xs[0]; const flush = () => obstacles.push({ x0: a * CS, x1: (b + 1) * CS, z0: cz * CS, z1: (cz + 1) * CS, y: PY }); for (let i = 1; i < xs.length; i++) { if (xs[i] === b + 1) b = xs[i]; else { flush(); a = b = xs[i]; } } flush(); } }
    // hall frame -> local frame
    hg.rotation.y = sg < 0 ? Math.PI : 0; hg.position.set(-sg * own, 0, 0); group.add(hg);
    // platform screen doors: only the orange leaves are toggled with the train doors
    const leaves = []; const psdN = hg.getObjectByName('psd');
    if (psdN) psdN.traverse((m) => { if (m.isMesh && m.material && /orange/.test(m.material.name)) leaves.push(m); });
    group.userData.psdLeaves = leaves;
    hg.traverse((n) => { n.userData.shared = true; });
    hallG = hg; hallToL = toL; hallMat = { dado: null, wall: null };
    hg.traverse((n) => { if (!n.isMesh || !n.material || Array.isArray(n.material)) return; const nm = n.material.name || ''; if (!hallMat.dado && /^dado_/.test(nm)) hallMat.dado = n.material; else if (!hallMat.wall && /^wall_/.test(nm)) hallMat.wall = n.material; });
    // lights (hall empties light_k_j) and exit markers
    const portals = [];
    hg.traverse((n) => {
      if (/^light_\d+_\d+$/.test(n.name)) { const [lx, lz] = toL(n.position.x, n.position.z); lights.push({ x: lx, y: n.position.y - 0.7, z: lz, c: hall.hints.light, i: 6, d: 16 }); }
      else if (/^exit_marker/.test(n.name)) { const [lx, lz] = toL(n.position.x, n.position.z); portals.push({ x: lx, z: lz, y: PY }); }
    });
    for (const pl of HL.platLocal) zones.push({ kind: 'flat', x0: pl.x0, x1: pl.x1, z0: -PL, z1: PL, y: PY, name: 'platform' });
    anchors.portals = portals; anchors.hallPlat = HL.platLocal;
    // ---- hanging next-train indicators: one board per platform (two positions, both faces), hung from the real ceiling height there
    { const hi = hall.info, tx = hi.trackX || [], mBlack = new THREE.MeshLambertMaterial({ color: 0x15171a }); ownMats.push(mBlack);
      (hi.platforms || []).forEach(([a, b]) => {
        const lines = []; if (tx[1] != null && Math.min(Math.abs(a - tx[1]), Math.abs(b - tx[1])) < 2.4) lines.push('outer'); if (tx[0] != null && Math.min(Math.abs(a - tx[0]), Math.abs(b - tx[0])) < 2.4) lines.push('inner');
        if (!lines.length) return;
        const xcH = (a + b) / 2, xl = HL.sg * (xcH - HL.ownX), ceil = ceilingAtHallX(hi, xcH), top = ceil - 0.12;
        let h = 0.42; if (top - h < 2.8) h = Math.max(0.34, top - 2.8); const w = h * 640 / 192;   // a slim LED board (~1.4 m), not a billboard
        const tex = canvasTex(THREE, 640, 192, (g, cw, ch) => drawIndicator(g, cw, ch, lines.map((l) => ({ line: l, name: l === 'outer' ? 'OUTER' : 'INNER', sub: l === 'outer' ? 'clockwise' : 'anticlockwise', eta: '-' }))));
        const mat = new THREE.MeshBasicMaterial({ map: tex, toneMapped: false }); ownMats.push(mat);
        const ind = { tex, lines, draw: (rows) => { const g = tex.image.getContext('2d'); drawIndicator(g, 640, 192, rows); tex.needsUpdate = true; }, key: '' }; indicators.push(ind);
        /* a ceiling strip light that runs through a board is taken out: at +-5.5 m one ran into the back of the board and out of the front (graphics reviews r137) */
        { const hInv = new THREE.Matrix4().copy(hg.matrixWorld).invert(), Mw = new THREE.Matrix4(), va = new THREE.Vector3();
          hg.traverse((m) => { if (!m.isMesh || !m.material || m.material.name !== 'strip_light') return; Mw.multiplyMatrices(hInv, m.matrixWorld); let g = m.geometry, P = g.attributes.position, I = g.index, own = false;
            const n = I ? I.count : P.count; for (let t = 0; t < n; t += 3) { let x0 = Infinity, x1 = -Infinity, z0 = Infinity, z1 = -Infinity, y = 0;
              for (let k = 0; k < 3; k++) { va.fromBufferAttribute(P, I ? I.getX(t + k) : t + k).applyMatrix4(Mw); const [lx, lz] = toL(va.x, va.z); x0 = Math.min(x0, lx); x1 = Math.max(x1, lx); z0 = Math.min(z0, lz); z1 = Math.max(z1, lz); y += va.y / 3; }
              if (!(x1 > xl - w / 2 - 0.1 && x0 < xl + w / 2 + 0.1 && y > top - 0.3 && [-5.5, 5.5].some((zz) => z0 < zz + 0.15 && z1 > zz - 0.15))) continue;
              if (!own) { own = true; g = m.geometry = g.clone(); P = g.attributes.position; I = g.index; }   // (the template's geometry is shared: this hall's copy only)
              if (I) { const a0 = I.getX(t); I.setX(t + 1, a0); I.setX(t + 2, a0); } else for (let k = 1; k < 3; k++) P.setXYZ(t + k, P.getX(t), P.getY(t), P.getZ(t)); }
            if (own) { if (I) I.needsUpdate = true; else P.needsUpdate = true; } }); }
        for (const zz of [-5.5, 5.5]) {
          for (const fs of [1, -1]) { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), mat); m.position.set(xl, top - h / 2, zz + fs * 0.03); if (fs < 0) m.rotation.y = Math.PI; group.add(m); }
          for (const rx of [-0.45, 0.45]) { const rod = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, ceil + 0.05 - top, 6), mBlack); rod.position.set(xl + rx * w, (top + ceil + 0.05) / 2, zz); group.add(rod); }
          const box = new THREE.Mesh(new THREE.BoxGeometry(w + 0.06, h + 0.06, 0.04), mBlack); box.position.set(xl, top - h / 2, zz); group.add(box);
        }
      }); }
  } else if (useVault) {
    const n = Math.round((2 * PL) / 1.2), secM = [], ribM = [], endM = [];
    for (let k = 0; k < n; k++) { const z = -PL + 0.6 + k * 1.2; (VP.rib && k % 5 === 2 ? ribM : secM).push(placeMatrix(THREE, vaultT, 0, z, 0)); }
    endM.push(placeMatrix(THREE, vaultT, 0, PL, 0), placeMatrix(THREE, vaultT, 0, -PL, Math.PI));
    const vopts = { material: (m) => { const arr = Array.isArray(m) ? m : [m]; const out = arr.map((x) => /^tile_(cream|white)$/.test(x.name) ? (tinted(x.name, style.upper) || x) : /^tile_(orange|brown)$/.test(x.name) ? (tinted(x.name, x.name === 'tile_orange' ? style.dado : style.trim) || x) : x); return Array.isArray(m) ? out : out[0]; } };
    for (const [parts, mats] of [[VP.sec, secM], [VP.rib || VP.sec, ribM], [VP.end, endM]]) instanceKit(THREE, parts, mats, group, vopts).forEach((im) => { im.userData.shared = true; });
    endWall(-zE - 0.05, false); endWall(zE + 0.05, true);
    addStub(otherTrackX, zE + 0.05);
  } else {
    // floor of pit (track bed) and platform
    Bv.box(xmin, -0.5, -zE, xmax, -0.2, zE, [0.12, 0.12, 0.13], 2);
    Bf.quad([pxa, PY, zE], [pxb, PY, zE], [pxb, PY, -zE], [pxa, PY, -zE], [0, 0, (pxb - pxa) / 2.4, (2 * zE) / 2.4], [1, 1, 1]);
    Bv.box(Math.min(xe, xe - S * 0.08), -0.2, -zE, Math.max(xe, xe - S * 0.08), PY, zE, [0.55, 0.55, 0.55], 1); // platform face
    Bl.quad([ty0, PY + 0.012, zE], [ty1, PY + 0.012, zE], [ty1, PY + 0.012, -zE], [ty0, PY + 0.012, -zE], [0, 0, 1, 1], [1, 1, 1]);
    const rails = (tx, len) => {
      for (const dx of [-0.61, 0.61]) Bv.box(tx + dx - 0.04, 0, -len, tx + dx + 0.04, 0.13, len, [0.5, 0.5, 0.52], 1);
      Bv.box(tx + 0.9, 0.0, -len, tx + 1.0, 0.16, len, [0.35, 0.28, 0.2], 1);
      for (let z = -len; z < len; z += 0.75) Bv.box(tx - 0.95, -0.2, z, tx + 0.95, -0.08, z + 0.2, [0.22, 0.2, 0.18], 1);
    };
    rails(0, zE); if (island) rails(otherTrackX, zE);
    const dadoH = 2.2;
    for (const [x, flip] of [[xa, 0], [xb, 1]]) {
      wallQuad(x, -zE, zE, -0.2, dadoH, Bt, [1, 1, 1], tileU);
      wallQuad(x, -zE, zE, dadoH, wallH, Bu, [1, 1, 1], tileU);
      const dir = x > xc0 ? -1 : 1;
      Bl.box(x - (dir > 0 ? 0 : 0.05), dadoH, -zE, x + dir * 0.05 + (dir > 0 ? 0.05 : 0), dadoH + 0.12, zE, cTrim, 1);
    }
    const NS = 18;
    for (let i = 0; i < NS; i++) {
      const x0 = xmin + (xmax - xmin) * i / NS, x1 = xmin + (xmax - xmin) * (i + 1) / NS;
      Bu.quad([x0, ceilY(x0), zE], [x1, ceilY(x1), zE], [x1, ceilY(x1), -zE], [x0, ceilY(x0), -zE], [x0 * tileU, 0, x1 * tileU, 2 * zE * tileU], [0.95, 0.95, 0.9]);
    }
    for (let z = -PL; z <= PL + 0.1; z += 6) {
      for (let i = 0; i < NS; i++) {
        const x0 = xmin + (xmax - xmin) * i / NS, x1 = xmin + (xmax - xmin) * (i + 1) / NS;
        Bl.quad([x0, ceilY(x0) - 0.04, z + 0.16], [x1, ceilY(x1) - 0.04, z + 0.16], [x1, ceilY(x1) - 0.04, z - 0.16], [x0, ceilY(x0) - 0.04, z - 0.16], [0, 0, 1, 1], cTrim);
      }
      for (const lx of [xc0 - hw * 0.45, xc0 + hw * 0.45]) Bs.box(lx - 0.35, ceilY(lx) - 0.14, z - 0.9, lx + 0.35, ceilY(lx) - 0.04, z + 0.9, [1, 1, 1], 1);
    }
    endWall(-zE, false); endWall(zE, true);
    if (island) addStub(otherTrackX, zE);
    Bv.box(pxa, PY, -PL - 0.1, pxb, PY + 1.0, -PL, [0.3, 0.33, 0.36], 1);  // platform end barrier
  }

  // ------------ columns (island centreline) and benches
  const columns = [];
  if (island && !useVault && !useHall) for (let z = -PL + 4; z <= PL - 9; z += 7) {
    if (K.pillar) KM.pillar.push(placeMatrix(THREE, xcP, PY, z, 0, 1, (ceilY(xcP) - PY) / 4.6, 1)); else Bv.box(xcP - 0.22, PY, z - 0.22, xcP + 0.22, ceilY(xcP), z + 0.22, col(style.dado).map((v) => v * 0.9), 1);
    Bl.box(xcP - 0.25, PY + 1.2, z - 0.25, xcP + 0.25, PY + 1.32, z + 0.25, cTrim, 1);
    obstacles.push({ x0: xcP - 0.3, x1: xcP + 0.3, z0: z - 0.3, z1: z + 0.3, y: PY });
    columns.push(z);
  }
  const benchZs = [];
  for (let z = -PL + 7.5; !useHall && !island && z <= PL - 3; z += 14) {   // island platforms are narrow: no seats or bins on them
    const bx = xo - S * 0.35;
    const bz = z;
    if (K.bench) KM.bench.push(placeMatrix(THREE, bx, PY, bz, S * Math.PI / 2)); else { Bv.box(bx - 0.28, PY + 0.42, bz - 1.0, bx + 0.28, PY + 0.5, bz + 1.0, [0.55, 0.38, 0.2], 1);
    Bv.box(bx - 0.25, PY, bz - 0.9, bx + 0.25, PY + 0.42, bz - 0.8, [0.2, 0.2, 0.22], 1); Bv.box(bx - 0.25, PY, bz + 0.8, bx + 0.25, PY + 0.42, bz + 0.9, [0.2, 0.2, 0.22], 1); }
    if (K.bin) KM.bin.push(placeMatrix(THREE, bx - S * 0.1, PY, bz + 1.5, 0));
    obstacles.push({ x0: bx - 0.35, x1: bx + 0.35, z0: bz - 1.05, z1: bz + 1.05, y: PY });
    benchZs.push([bx, bz]);
  }
  if (K.clock && !useHall) { KM.clock.push(placeMatrix(THREE, xb - S * 0.08, 2.5, 1, S * Math.PI / 2)); KM.clock.push(placeMatrix(THREE, xb - S * 0.08, 2.5, 13, S * Math.PI / 2)); }

  // ------------ signs (name) along the platform walls and over the track wall
  const nameTex = nameSignTexture(THREE, st.name, style, { sub: lineKey === 'outer' ? 'Outer circle - clockwise' : 'Inner circle - anticlockwise' });
  const mName = new THREE.MeshBasicMaterial({ map: nameTex, side: THREE.DoubleSide });
  const signs = new GeoBuilder();
  const plane = (cx, cy, cz, nx, nz, w, h, mat) => { // plane facing direction (nx,0,nz)
    const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), mat);
    m.position.set(cx, cy, cz); m.rotation.y = Math.atan2(nx, nz); group.add(m); return m;
  };
  // on the wall behind the train (track-side wall xa), faces +x direction toward the platform = sign(S)
  for (let z = -PL + 6; !useHall && z <= PL - 4; z += 12) {
    plane(xa + S * 0.03, 2.55, z, S, 0, 3.2, 0.8, mName);
    if (island) plane(xb - S * 0.03, 2.55, z, -S, 0, 3.2, 0.8, mName); else plane(xb - S * 0.03, 2.55, z, -S, 0, 3.2, 0.8, mName);
    // pillar signs: island - hang from columns
  }
  if (island) for (const z of columns.filter((_, i) => i % 2 === 0)) { plane(xcP, 2.4, z - 0.26, 0, -1, 1.6, 0.4, mName); plane(xcP, 2.4, z + 0.26, 0, 1, 1.6, 0.4, mName); }
  // info panels (facts) - on the platform-side wall
  const facts = stationFacts(st);
  const panelPos = [];
  const nPanels = Math.min(4, Math.max(2, Math.ceil(facts.length / 2)));
  const infoMats = [];
  const wx = xb;   // the platform-side wall: the far wall (across the other track) for island halls, the platform's own back wall for side halls
  // hall stations: landscape posters (~1.8-2 m wide) fixed flat to the REAL wall surface, in the gaps between the adverts / mural / wall boxes
  let slots = null, pw = 0.95, ph = 1.2, py0 = 1.55;
  if (useHall) {
    const pz = hallPosterZone(hall.info); py0 = pz.y0; ph = (hall.info.coved ? 2.4 : pz.y1) - pz.y0; pw = ph * 1024 / 600;
    const hallSide = HL.sg * S, wallAbs = hallSide > 0 ? hallHR : hallHL;     // which hall wall xb is, and its distance from the hall centre line
    const occ = hallWallClutter(hall.tpl, hallSide, wallAbs, py0 - 0.02, py0 + ph + 0.02).map(([a, b]) => (HL.sg > 0 ? [a, b] : [-b, -a])).sort((p, q) => p[0] - q[0]);
    const lim = 21, gaps = []; { let a = -lim; for (const [s0, e0] of occ) { if (s0 - a >= pw + 0.4) gaps.push([a + 0.2, s0 - 0.2]); a = Math.max(a, e0); } if (lim - a >= pw + 0.4) gaps.push([a + 0.2, lim - 0.2]); }
    const cand = gaps.filter((g) => g[1] - g[0] >= pw).map((g) => (g[0] + g[1]) / 2);     // one poster per free stretch of wall, centred in it
    slots = [];
    if (cand.length <= nPanels) slots = cand.slice();
    else for (let i = 0; i < nPanels; i++) {       // more free stretches than posters: spread them evenly along the platform
      const target = -lim + 2 + (i + 0.5) * ((2 * lim - 4) / nPanels); let bk = -1, bd = 1e9;
      cand.forEach((z, k) => { const d = Math.abs(z - target); if (!slots.includes(z) && d < bd) { bd = d; bk = k; } }); slots.push(cand[bk]);
    }
    if (slots.length < 2) { const wide = gaps.filter((g) => g[1] - g[0] >= 2 * pw + 0.2).sort((p, q) => (q[1] - q[0]) - (p[1] - p[0]))[0]; if (wide) slots = [wide[0] + pw / 2, wide[1] - pw / 2]; }   // a single free stretch: two posters side by side
    if (!slots.length) for (let i = 0; i < nPanels; i++) slots.push(-PL + 8 + i * ((2 * PL - 16) / Math.max(1, nPanels - 1)) * (nPanels > 1 ? 1 : 0));    // wall fully taken: hang them anyway
    slots.sort((p, q) => p - q);
  }
  const mFrame = useHall ? new THREE.MeshLambertMaterial({ color: 0x2a2d31 }) : null; if (mFrame) ownMats.push(mFrame);
  for (let i = 0; i < (slots ? slots.length : nPanels); i++) {
    const body = facts.slice(i * 2, i * 2 + 2).join(' ') || `Welcome to ${st.name}.`;
    const tex = infoPanelTexture(THREE, i === 0 ? st.name : 'Did you know?', body, style, useHall ? { landscape: true } : {});
    const mat = new THREE.MeshBasicMaterial({ map: tex, side: THREE.DoubleSide });
    const z = useHall ? slots[i] : -PL + 8 + i * ((2 * PL - 16) / Math.max(1, nPanels - 1)) * (nPanels > 1 ? 1 : 0);
    if (useHall) {
      const cy = py0 + ph / 2, fr = new THREE.Mesh(new THREE.BoxGeometry(0.03, ph + 0.08, pw + 0.08), mFrame); fr.position.set(wx - S * 0.015, cy, z); group.add(fr);
      plane(wx - S * 0.032, cy, z, -S, 0, pw, ph, mat);       // 3 cm proud of the wall, on a dark frame
    } else plane(wx - S * 0.04, 1.55, z + 0.0, -S, 0, 0.95, 1.2, mat);
    panelPos.push({ z, x: wx, title: st.name, body });
    infoMats.push(mat);
  }
  anchors.panels = panelPos;

  // ------------ lamps
  // collect lights
  const addLight = (x, y, z, c = 0xffe3b0, i = 9, d = 28) => { lights.push({ x, y, z, c, i, d }); };
  if (!useHall) { addLight(xc0, wallH + 1, -PL * 0.5); addLight(xc0, wallH + 1, PL * 0.5); }

  // ------------ ramp (escalators + stairs)
  const rc = rcx;
  const laneW = !useVault ? [['up', 1.0], ['stairs', 1.2], ['down', 1.0]] : island ? [['up', 0.85], ['stairs', 0.8], ['down', 0.85]] : [['up', 0.95], ['stairs', 0.9]];
  const lanes = []; { let x = rc - rampW / 2; for (const [kind, w] of laneW) { lanes.push({ x0: x, x1: x + w, kind }); x += w + 0.15; } }
  const incl = Math.atan(slope), rl = Math.hypot(Lr, Hc - PY);
  // ramp tunnel: walls & ceiling & floor
  Bv.quad([rc - rampW / 2, PY, rampZ0], [rc + rampW / 2, PY, rampZ0], [rc + rampW / 2, Hc, rampZ1], [rc - rampW / 2, Hc, rampZ1], [0, 0, 1, 1], [0.35, 0.36, 0.38]);
  for (const sx of [-1, 1]) {
    const x = rc + sx * rampW / 2;
    Bt.quad([x, PY, rampZ0], [x, Hc, rampZ1], [x, Hc + 2.8, rampZ1], [x, PY + 2.8, rampZ0], [0, 0, rl * tileU, 2.8 * tileU], [1, 1, 1], false);
  }
  Bu.quad([rc - rampW / 2, PY + 2.8, rampZ0], [rc + rampW / 2, PY + 2.8, rampZ0], [rc + rampW / 2, Hc + 2.8, rampZ1], [rc - rampW / 2, Hc + 2.8, rampZ1], [0, 0, 3, 8], [0.9, 0.9, 0.85]);
  for (let k = 0; k < 6; k++) { const t = (k + 0.5) / 6; Bs.box(rc - 0.5, PY + 2.7 + t * (Hc - PY), rampZ0 + t * Lr - 0.5, rc + 0.5, PY + 2.78 + t * (Hc - PY), rampZ0 + t * Lr + 0.5, [1, 1, 1], 1); }
  // lanes: moving steps (texture scroll) on escalators, fixed steps for stairs
  const escMeshes = [];
  for (const ln of lanes) {
    const w = ln.x1 - ln.x0;
    const geo = new THREE.BufferGeometry();
    const P = [ln.x0, PY, rampZ0, ln.x1, PY, rampZ0, ln.x1, Hc, rampZ1, ln.x0, Hc, rampZ1];
    geo.setAttribute('position', new THREE.Float32BufferAttribute(P, 3));
    geo.setAttribute('uv', new THREE.Float32BufferAttribute([0, 0, w * 1.4, 0, w * 1.4, rl / 0.4, 0, rl / 0.4], 2));
    geo.setAttribute('normal', new THREE.Float32BufferAttribute([0, 1, 0, 0, 1, 0, 0, 1, 0, 0, 1, 0], 3));
    geo.setIndex([0, 1, 2, 0, 2, 3]);
    const mat = ln.kind === 'stairs' ? mStep : mStep.clone();
    if (ln.kind !== 'stairs') { mat.map = mStep.map.clone(); mat.map.needsUpdate = true; mat.map.wrapS = mat.map.wrapT = THREE.RepeatWrapping; escMeshes.push({ mat, dir: ln.kind === 'up' ? 1 : -1 }); }
    const m = new THREE.Mesh(geo, mat); group.add(m);
    // handrail
    Bs.box(ln.x0 - 0.05, 0, 0, ln.x0, 0, 0, [0, 0, 0], 1);
    zones.push({ kind: 'ramp', x0: ln.x0, x1: ln.x1, z0: rampZ0, z1: rampZ1, y0: PY, y1: Hc, push: ln.kind === 'up' ? 0.62 : ln.kind === 'down' ? -0.62 : 0, lane: ln.kind });
  }
  // lane dividers (balustrades)
  const bal = (x) => {
    const n = 14; for (let k = 0; k < n; k++) {
      const t0 = k / n, t1 = (k + 1) / n;
      Bv.quad([x, PY + 0.9 + t0 * (Hc - PY), rampZ0 + t0 * Lr], [x, PY + 0.9 + t1 * (Hc - PY), rampZ0 + t1 * Lr], [x, PY + 0.2 + t1 * (Hc - PY), rampZ0 + t1 * Lr], [x, PY + 0.2 + t0 * (Hc - PY), rampZ0 + t0 * Lr], [0, 0, 1, 1], [0.22, 0.24, 0.26]);
    }
    obstacles.push({ x0: x - 0.08, x1: x + 0.08, z0: rampZ0 - 0.1, z1: rampZ1 + 0.1, y: -99, tall: true });
  };
  for (let li = 0; li < lanes.length - 1; li++) bal(lanes[li].x1 + 0.075);
  addLight(rc, PY + 3.4, rampZ0 + Lr * 0.5, 0xffe9c0, 7, 20);
  if (useVault) {
    Bf.quad([rc - rampW / 2, PY, rampZ0 + 0.01], [rc + rampW / 2, PY, rampZ0 + 0.01], [rc + rampW / 2, PY, PL], [rc - rampW / 2, PY, PL], [0, 0, rampW, (rampZ0 - PL)], [1, 1, 1]);
  }
  if (!useHall) zones.push({ kind: 'flat', x0: pxa, x1: pxb, z0: -PL, z1: useVault ? rampZ0 + 0.01 : zE, y: PY, name: 'platform' });
  // opening neck between room and ramp is covered by ramp zone start
  anchors.platform = { x0: pxa, x1: pxb, edgeX: xe, z0: -PL, z1: PL };

  // ------------ concourse
  const cx = rc, cxa = cx - conW, cxb = cx + conW, cH = 4.4;
  const cz0 = zc0, cz1 = exitZ0;
  Bf.quad([cxa, Hc, cz1], [cxb, Hc, cz1], [cxb, Hc, cz0], [cxa, Hc, cz0], [0, 0, 2 * conW * fu, conL * fu], [0.85, 0.8, 0.7]);
  const wallBox = (x0, x1, z0, z1, y0, y1) => { Bt.box(x0, y0, z0, x1, Math.min(y1, y0 + 2.2), z1, [1, 1, 1], 1.2); if (y1 > y0 + 2.2) Bu.box(x0, y0 + 2.2, z0, x1, y1, z1, [1, 1, 1], 1.2); };
  // concourse walls drawn as quads facing inward
  wallQuad(cxa, cz0, cz1, Hc, Hc + 2.2, Bt, [1, 1, 1], tileU); wallQuad(cxa, cz0, cz1, Hc + 2.2, Hc + cH, Bu, [1, 1, 1], tileU);
  wallQuad(cxb, cz0, cz1, Hc, Hc + 2.2, Bt, [1, 1, 1], tileU); wallQuad(cxb, cz0, cz1, Hc + 2.2, Hc + cH, Bu, [1, 1, 1], tileU);
  const zq = (z, xA, xB, y0, y1, B, c) => B.quad([xA, y0, z], [xB, y0, z], [xB, y1, z], [xA, y1, z], [xA * tileU, y0 * tileU, xB * tileU, y1 * tileU], c);
  // near wall (z=cz0) with ramp opening: draw pieces left and right of opening and above
  const oA = rc - rampW / 2, oB = rc + rampW / 2;
  zq(cz0, cxa, oA, Hc, Hc + cH, Bu, [1, 1, 1]); zq(cz0, oB, cxb, Hc, Hc + cH, Bu, [1, 1, 1]); zq(cz0, oA, oB, Hc + 2.8, Hc + cH, Bu, [1, 1, 1]);
  const eA = rc - 1.2, eB = rc + 1.2;
  zq(cz1, cxa, eA, Hc, Hc + cH, Bu, [1, 1, 1]); zq(cz1, eB, cxb, Hc, Hc + cH, Bu, [1, 1, 1]); zq(cz1, eA, eB, Hc + 2.7, Hc + cH, Bu, [1, 1, 1]);
  Bu.quad([cxa, Hc + cH, cz0], [cxb, Hc + cH, cz0], [cxb, Hc + cH, cz1], [cxa, Hc + cH, cz1], [0, 0, 6, 6], [0.92, 0.92, 0.88]);
  for (let z = cz0 + 3; z < cz1 - 1; z += 4) for (const lx of [cx - 4.5, cx, cx + 4.5]) Bs.box(lx - 0.6, Hc + cH - 0.06, z - 0.25, lx + 0.6, Hc + cH, z + 0.25, [1, 1, 1], 1);
  addLight(cx, Hc + 3.3, cz0 + 5, 0xfff0d0, 10, 26); addLight(cx, Hc + 3.3, cz0 + 16, 0xfff0d0, 10, 26);
  // gate line
  const gz = cz0 + 7.5; const gates = [];
  const gateLanes = [-2.4, -0.8, 0.8, 2.4];
  Bv.box(cxa, Hc, gz - 0.2, cx - 3.5, Hc + 1.0, gz + 0.2, [0.35, 0.37, 0.4], 1); obstacles.push({ x0: cxa, x1: cx - 3.5, z0: gz - 0.25, z1: gz + 0.25, y: Hc });
  Bv.box(cx + 3.5, Hc, gz - 0.2, cxb, Hc + 1.0, gz + 0.2, [0.35, 0.37, 0.4], 1); obstacles.push({ x0: cx + 3.5, x1: cxb, z0: gz - 0.25, z1: gz + 0.25, y: Hc });
  for (let i = 0; i <= gateLanes.length; i++) {
    const gx = i === 0 ? cx - 3.2 : i === gateLanes.length ? cx + 3.2 : cx + (gateLanes[i - 1] + gateLanes[i]) / 2;
    if (!K.gate) { Bv.box(gx - 0.12, Hc, gz - 0.55, gx + 0.12, Hc + 1.0, gz + 0.55, [0.3, 0.32, 0.36], 1); Bl.box(gx - 0.1, Hc + 1.0, gz - 0.4, gx + 0.1, Hc + 1.04, gz + 0.4, cAcc, 1); }
    obstacles.push({ x0: gx - 0.14, x1: gx + 0.14, z0: gz - 0.6, z1: gz + 0.6, y: Hc });
  }
  if (K.gate) for (const gl of gateLanes) KM.gate.push(placeMatrix(THREE, cx + gl, Hc, gz, 0));
  // ticket machines + info boards along side walls
  const tm = [];
  for (let i = 0; i < 3; i++) {
    const z = cz0 + 11 + i * 2.6, x = cxa + 0.45; if (K.tm) KM.tm.push(placeMatrix(THREE, x, Hc, z, -Math.PI / 2)); else { Bv.box(x - 0.4, Hc, z - 0.45, x + 0.4, Hc + 1.7, z + 0.45, [0.2, 0.22, 0.28], 1); Bl.box(x + 0.4, Hc + 1.1, z - 0.3, x + 0.42, Hc + 1.5, z + 0.3, cAcc, 1); }
    obstacles.push({ x0: x - 0.45, x1: x + 0.45, z0: z - 0.5, z1: z + 0.5, y: Hc }); tm.push({ x, z });
  }
  // shop kiosk
  Bv.box(cxb - 2.4, Hc, cz0 + 12, cxb - 0.2, Hc + 2.3, cz0 + 16, col(style.accent).map((v) => v * 0.7), 1);
  Bl.box(cxb - 2.45, Hc + 1.4, cz0 + 12, cxb - 2.38, Hc + 1.8, cz0 + 16, [1, 0.95, 0.8], 1);
  obstacles.push({ x0: cxb - 2.45, x1: cxb - 0.1, z0: cz0 + 11.9, z1: cz0 + 16.1, y: Hc });
  // benches
  for (const z of [cz0 + 3, cz0 + 17]) { Bv.box(cx - 6.4, Hc + 0.42, z, cx - 5.4, Hc + 0.5, z + 2, [0.5, 0.36, 0.2], 1); obstacles.push({ x0: cx - 6.5, x1: cx - 5.3, z0: z - 0.05, z1: z + 2.05, y: Hc }); }
  // concourse signs
  const way = (txt, bg) => canvasTex(THREE, 512, 128, (g, w, h) => { g.fillStyle = bg; g.fillRect(0, 0, w, h); g.fillStyle = '#fff'; let fs = 64; g.font = `600 ${fs}px Arial`; while (g.measureText(txt).width > w - 150 && fs > 20) { fs -= 4; g.font = `600 ${fs}px Arial`; } g.textBaseline = 'middle'; g.fillText(txt, 130, 66); drawRoundel(g, 64, 64, 40, style.accent); });
  plane(rc, Hc + 3.4, cz1 - 0.05, 0, -1, 3.2, 0.8, new THREE.MeshBasicMaterial({ map: way('Way out', '#14532d'), side: THREE.DoubleSide }));
  plane(rc, Hc + 3.9, cz0 + 0.05, 0, 1, 3.4, 0.85, new THREE.MeshBasicMaterial({ map: way('Platforms', '#0f2a4a'), side: THREE.DoubleSide }));
  if (useHall) {
    // bottom of the stair/escalator ramp: a door back to the platform level (teleport via E)
    Bu.quad([rc - rampW / 2, PY, rampZ0], [rc + rampW / 2, PY, rampZ0], [rc + rampW / 2, PY + 2.8, rampZ0], [rc - rampW / 2, PY + 2.8, rampZ0], [0, 0, rampW, 2.8], [0.9, 0.9, 0.85]);
    const doorM = new THREE.MeshBasicMaterial({ color: 0xffd9a0, side: THREE.DoubleSide }); const dd = new THREE.Mesh(new THREE.PlaneGeometry(1.4, 2.1), doorM); dd.position.set(rc, PY + 1.05, rampZ0 + 0.03); dd.rotation.y = 0; group.add(dd);
    plane(rc, PY + 2.4, rampZ0 + 0.06, 0, 1, 2.2, 0.55, new THREE.MeshBasicMaterial({ map: way('To platforms', '#0f2a4a'), side: THREE.DoubleSide }));
    anchors.accessDoor = { x: rc, z: rampZ0 + 1.0, y: PY };
    // the way out: a real flight of steps at each platform end, rising through a stairwell opening cut in the hall ceiling (see stairs.js), with a way-out sign
    // hung over its foot. (Without a stair spec - the ceiling cut failed - the exit is only marked by the sign and a faint floor disc.)
    const specs = hall.tpl.userData.stairs || [], sgn = HL.sg, own = HL.ownX, rectL = (r) => {
      const [xa2, za2] = hallToL(r.x0, r.z0), [xb2, zb2] = hallToL(r.x1, r.z1);
      return { x0: Math.min(xa2, xb2), x1: Math.max(xa2, xb2), z0: Math.min(za2, zb2), z1: Math.max(za2, zb2) };
    };
    const signMat = new THREE.MeshBasicMaterial({ map: way('Way out / Stairs', '#14532d') }), rodMat = new THREE.MeshLambertMaterial({ color: 0x15171a }); ownMats.push(signMat, rodMat);
    anchors.stairs = [];
    for (const pt of (anchors.portals || [])) {
      const hx = sgn * pt.x + own, hz = sgn * pt.z;                      // the marker, back in the hall frame
      const sp = specs.reduce((b, q) => (!b || Math.hypot(q.x - hx, q.d * STAIR.foot - hz) < Math.hypot(b.x - hx, b.d * STAIR.foot - hz) ? q : b), null);
      if (!sp || Math.hypot(sp.x - hx, sp.d * 21 - hz) > 1.5) {         // no stair for this marker: keep the old floor disc
        const ring = new THREE.Mesh(new THREE.CircleGeometry(0.7, 24), new THREE.MeshBasicMaterial({ color: 0x2bd47a, transparent: true, opacity: 0.35, side: THREE.DoubleSide })); ring.rotation.x = -Math.PI / 2; ring.position.set(pt.x, PY + 0.02, pt.z); group.add(ring);
        for (const f of [1, -1]) plane(pt.x, 2.9, pt.z + f * 0.05, 0, f, 1.6, 0.4, signMat);
        continue;
      }
      const dado = hallMat.dado ? hallMat.dado.clone() : null, wallM = hallMat.wall ? hallMat.wall.clone() : null; if (dado) ownMats.push(dado); if (wallM) ownMats.push(wallM);
      const atl = o.adverts, stairAds = atl && atl.portrait ? { map: atl.portrait, rects: advertOrder(stationId + '/stair' + sp.d + sp.x.toFixed(1)).map(cellRect) } : null;
      const st = buildStairs(THREE, sp, { dado, wall: wallM }, { adverts: stairAds });
      st.group.rotation.y = hallG.rotation.y; st.group.position.copy(hallG.position); group.add(st.group); ownMats.push(...st.owned);
      // portal = the spot at the foot where passengers leave / join the platform
      const [px, pz] = hallToL(sp.x, stairZ(sp, -0.45)); pt.x = px; pt.z = pz;
      const ra = rectL(st.ramp), tp = rectL(st.top), dl = sgn * sp.d, footZ = sgn * stairZ(sp, 0), endZ = sgn * stairZ(sp, sp.uE);
      const up = footZ < endZ;           // local z grows with the climb?
      zones.push({ kind: 'ramp', x0: ra.x0, x1: ra.x1, z0: ra.z0, z1: ra.z1, y0: up ? st.ramp.yFoot : sp.yTop, y1: up ? sp.yTop : st.ramp.yFoot, push: 0, lane: 'stairs', prio: true, name: 'stairs' });
      zones.push({ kind: 'flat', x0: tp.x0, x1: tp.x1, z0: tp.z0, z1: tp.z1, y: sp.yTop, prio: true, name: 'stairtop' });
      for (const o of st.obstacles) { const r = rectL(o); obstacles.push({ ...r, y: -99, tall: true }); }
      for (const l of st.lights) { const [lx, lz] = hallToL(l.x, l.z); lights.push({ ...l, x: lx, z: lz }); }
      const av = rectL(st.avoid); (anchors.stairAvoid = anchors.stairAvoid || []).push(av);
      pt.stair = { x0: ra.x0, x1: ra.x1, z0: Math.min(ra.z0, tp.z0), z1: Math.max(ra.z1, tp.z1), yTop: sp.yTop, dir: dl, exitZ: sgn * stairZ(sp, sp.uT + 0.5), foot: [px, pz] };
      anchors.stairs.push(pt.stair);
      // way-out sign hung over the foot, both faces, on two rods from the ceiling
      const sz = sgn * stairZ(sp, -0.35), top = sp.ceilMin, sx = pt.x;
      for (const f of [1, -1]) plane(sx, 2.85, sz + f * 0.05, 0, f, 1.6, 0.4, signMat);
      for (const rx of [-0.7, 0.7]) { const rod = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, top - 3.05, 6), rodMat); rod.position.set(sx + rx, (top + 3.05) / 2, sz); group.add(rod); }
    }
  }
  plane(cx, Hc + 3.1, gz - 0.1, 0, -1, 4.2, 0.7, new THREE.MeshBasicMaterial({ map: way('Tickets - Gates', '#6b2020'), side: THREE.DoubleSide }));
  // interchange stations: a row of columns and a rail interchange sign; shallow stations get a bare low ceiling look through fewer lamps
  const rail = (st.interchange || []).find((x) => /National Rail/i.test(x));
  if (rail) {
    for (let z = cz0 + 4; z < cz1 - 3; z += 6) for (const lx of [cx - 4.4, cx + 4.4]) {
      Bv.box(lx - 0.25, Hc, z - 0.25, lx + 0.25, Hc + cH, z + 0.25, col(style.dado).map((v) => v * 0.8), 1);
      Bl.box(lx - 0.27, Hc + 1.1, z - 0.27, lx + 0.27, Hc + 1.2, z + 0.27, cTrim, 1);
      obstacles.push({ x0: lx - 0.3, x1: lx + 0.3, z0: z - 0.3, z1: z + 0.3, y: Hc });
    }
    plane(cx, Hc + 3.45, cz0 + 12.5, 0, 1, 4.2, 0.7, new THREE.MeshBasicMaterial({ map: way(rail.replace(/^National Rail:?\s*/i, 'Rail: '), '#1a3a6b'), side: THREE.DoubleSide }));
  }
  // station name big board on concourse side wall + info panels
  const nameBig = new THREE.MeshBasicMaterial({ map: nameTex, side: THREE.DoubleSide });
  plane(cxb - 0.04, Hc + 2.9, cz0 + 8, -1, 0, 4.0, 1.0, nameBig);
  plane(cxa + 0.04, Hc + 2.9, cz0 + 17, 1, 0, 4.0, 1.0, nameBig);
  const cpanel = [];
  facts.slice(0, 8).forEach((f, i) => {
    if (i < nPanels * 2) return;
  });
  const extra = facts.slice(nPanels * 2);
  const conPanelTexts = [];
  for (let i = 0; i < 3; i++) {
    const body = (extra.slice(i * 2, i * 2 + 2).join(' ') || facts[(i * 3 + 1) % Math.max(1, facts.length)] || `Welcome to ${st.name}.`);
    const mat = new THREE.MeshBasicMaterial({ map: infoPanelTexture(THREE, i === 0 ? 'About this station' : i === 1 ? 'Nearby' : 'Did you know?', body, style), side: THREE.DoubleSide });
    const z = cz0 + 4 + i * 5.5;
    plane(cxb - 0.04, Hc + 1.6, z + 3.2 * (i === 0 ? 1.5 : 1), -1, 0, 0.95, 1.2, mat);
    conPanelTexts.push({ z, body });
  }
  anchors.conPanels = conPanelTexts;
  zones.push({ kind: 'flat', x0: cxa, x1: cxb, z0: cz0, z1: cz1, y: Hc, name: 'concourse' });

  // ------------ exit stair to the street
  const xw = 2.4;
  Bv.quad([rc - xw / 2, Hc, exitZ0], [rc + xw / 2, Hc, exitZ0], [rc + xw / 2, Hs, exitZ1], [rc - xw / 2, Hs, exitZ1], [0, 0, 1, 1], [0.3, 0.3, 0.32]);
  const stairGeo = new THREE.BufferGeometry();
  { const P = [rc - 1.1, Hc, exitZ0, rc + 1.1, Hc, exitZ0, rc + 1.1, Hs, exitZ1, rc - 1.1, Hs, exitZ1];
    stairGeo.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); stairGeo.setAttribute('uv', new THREE.Float32BufferAttribute([0, 0, 2, 0, 2, Ls / 0.4, 0, Ls / 0.4], 2));
    stairGeo.setAttribute('normal', new THREE.Float32BufferAttribute([0, 1, 0, 0, 1, 0, 0, 1, 0, 0, 1, 0], 3)); stairGeo.setIndex([0, 1, 2, 0, 2, 3]); group.add(new THREE.Mesh(stairGeo, mStep)); }
  for (const sx of [-1, 1]) { const x = rc + sx * xw / 2; Bt.quad([x, Hc, exitZ0], [x, Hs, exitZ1], [x, Hs + 2.8, exitZ1], [x, Hc + 2.8, exitZ0], [0, 0, 6, 3], [1, 1, 1]); }
  Bu.quad([rc - xw / 2, Hc + 2.8, exitZ0], [rc + xw / 2, Hc + 2.8, exitZ0], [rc + xw / 2, Hs + 2.8, exitZ1], [rc - xw / 2, Hs + 2.8, exitZ1], [0, 0, 2, 6], [0.9, 0.9, 0.85]);
  // landing + door frame
  const landZ1 = exitZ1 + 3.2;
  Bf.quad([rc - xw / 2, Hs, landZ1], [rc + xw / 2, Hs, landZ1], [rc + xw / 2, Hs, exitZ1], [rc - xw / 2, Hs, exitZ1], [0, 0, 1, 1], [0.9, 0.9, 0.9]);
  Bt.quad([rc - xw / 2, Hs, exitZ1], [rc - xw / 2, Hs, landZ1], [rc - xw / 2, Hs + 2.8, landZ1], [rc - xw / 2, Hs + 2.8, exitZ1], [0, 0, 3, 3], [1, 1, 1]);
  Bt.quad([rc + xw / 2, Hs, exitZ1], [rc + xw / 2, Hs, landZ1], [rc + xw / 2, Hs + 2.8, landZ1], [rc + xw / 2, Hs + 2.8, exitZ1], [0, 0, 3, 3], [1, 1, 1]);
  Bu.quad([rc - xw / 2, Hs + 2.8, landZ1], [rc + xw / 2, Hs + 2.8, landZ1], [rc + xw / 2, Hs + 2.8, exitZ1], [rc - xw / 2, Hs + 2.8, exitZ1], [0, 0, 1, 1], [0.9, 0.9, 0.9]);
  // glowing daylight door
  const mDay = new THREE.MeshBasicMaterial({ color: 0xcfe7ff, side: THREE.DoubleSide });
  const dayDoor = new THREE.Mesh(new THREE.PlaneGeometry(xw - 0.2, 2.7), mDay); dayDoor.position.set(rc, Hs + 1.4, landZ1 - 0.02); group.add(dayDoor);
  plane(rc, Hs + 2.45, landZ1 - 0.08, 0, -1, 1.6, 0.35, new THREE.MeshBasicMaterial({ map: way('Exit', '#14532d'), side: THREE.DoubleSide }));
  addLight(rc, Hs + 2.3, exitZ1 + 1.2, 0xdff0ff, 6, 14);
  zones.push({ kind: 'ramp', x0: rc - 1.1, x1: rc + 1.1, z0: exitZ0, z1: exitZ1, y0: Hc, y1: Hs, push: 0, lane: 'exit' });
  zones.push({ kind: 'flat', x0: rc - xw / 2, x1: rc + xw / 2, z0: exitZ1, z1: landZ1, y: Hs, name: 'landing' });
  obstacles.push({ x0: rc - 1.3, x1: rc - 1.1, z0: exitZ0, z1: exitZ1, y: -99, tall: true }, { x0: rc + 1.1, x1: rc + 1.3, z0: exitZ0, z1: exitZ1, y: -99, tall: true });
  anchors.exit = { x: rc, z: landZ1 - 0.9, y: Hs };
  anchors.rampTop = { x: rc, z: rampZ1 };
  anchors.ceilY = ceilY; anchors.Hc = Hc; anchors.Hs = Hs;

  // ------------ kit instances (station_kit.glb)
  for (const k of Object.keys(K)) if (K[k]) instanceKit(THREE, K[k], KM[k], group);
  // ------------ build meshes
  const mk = (B, mat, name) => { if (!B.count) return; const m = new THREE.Mesh(B.build(THREE), mat); m.name = name; group.add(m); return m; };
  mk(Bt, mTile, 'dado'); mk(Bu, mUpper, 'upper'); mk(Bf, mFloor, 'floor'); mk(Bv, mVC, 'misc'); mk(Bl, mVC, 'trim');
  const lampMesh = mk(Bs, mLamp, 'lamps');
  mk(Bc, mVC, 'c');
  // tactile strip colour
  const tact = group.children.find((c) => c.name === 'trim'); // uses vertex colours (white) -> tint via separate mesh
  // convert tactile quad to yellow: rebuild small mesh
  if (!useVault && !useHall) { const tg = new GeoBuilder(); tg.quad([ty0, PY + 0.016, zE], [ty1, PY + 0.016, zE], [ty1, PY + 0.016, -zE], [ty0, PY + 0.016, -zE], [0, 0, 1, 1], [0.95, 0.78, 0.1]);
  group.add(new THREE.Mesh(tg.build(THREE), new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide }))); }

  // ---- platform side-view collider zones for people
  const info = {
    hall: useHall, PL, W, xe, xo, island, S, otherTrackX, xcP, rc: rcx, zE, rampZ0, rampZ1, zc0, cz1: exitZ0, exitZ1, Hc, Hs, PY, style, benches: benchZs, columns,
  };
  const update = (t) => { for (const e of escMeshes) e.mat.map.offset.y = (-t * 0.9 * e.dir) % 1; };
  const dispose = () => {
    group.traverse((o) => { if (o.userData.shared || o.isInstancedMesh) return; if (o.geometry) o.geometry.dispose(); if (o.material) { const ms = Array.isArray(o.material) ? o.material : [o.material]; ms.forEach((m) => { if (m.map && m.map.userData && m.map.userData.canvas) m.map.dispose(); m.dispose(); }); } });
    ownMats.forEach((m) => m.dispose()); indicators.forEach((i) => i.tex.dispose());
  };
  return { group, zones, obstacles, anchors, info, update, dispose, lights, style, facts, indicators, crowdAvoid: anchors.stairAvoid || [] };
}

/** Place the station group in the world from the Track stop's straightened frame. */
export function placeStation(THREE, built, stop) {
  const sr = stop.straight; const g = built.group;
  g.position.set(sr.cx, sr.y, sr.cz);
  g.rotation.set(0, Math.atan2(-sr.tx, -sr.tz), 0);
  g.updateMatrixWorld(true);
  built.stop = stop;
  return built;
}
