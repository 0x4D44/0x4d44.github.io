// Platform murals, painted at load on a canvas (graphics review r2: the baked ones - flat rectangles and bare arcs - read as programmer art).
// Each is a stylised poster-painting of the neighbourhood above the station: graded sky with soft cloud, a far skyline in aerial blue, the
// landmark in front, water or ground with a broken reflection, then a canvas-grain pass so it reads as paint on board, not vector fill.
// Original compositions; the kinds match tools/assets_tex.py art_img (hillhead, govan, partick, kelvinhall), which still makes the baked fallback.

const W = 2048, H = 512;

function rng(seed) { let h = seed >>> 0 || 1; return () => ((h = Math.imul(h ^ (h >>> 15), 2246822507) + 0x9e3779b9 >>> 0) / 4294967296); }
const mix = (a, b, t) => a.map((v, i) => Math.round(v + (b[i] - v) * t));
const rgb = (c, a = 1) => `rgba(${c[0]},${c[1]},${c[2]},${a})`;

function sky(g, top, bot, horizon, R) {
  const gr = g.createLinearGradient(0, 0, 0, horizon); gr.addColorStop(0, rgb(top)); gr.addColorStop(1, rgb(bot)); g.fillStyle = gr; g.fillRect(0, 0, W, horizon + 2);
  for (let i = 0; i < 26; i++) {   // soft cloud banks: stacked translucent ellipses
    const cx = R() * W, cy = 30 + R() * horizon * 0.45, rx = 80 + R() * 220, ry = 12 + R() * 26;
    for (let k = 0; k < 5; k++) { g.fillStyle = `rgba(255,248,236,${0.05 + R() * 0.06})`; g.beginPath(); g.ellipse(cx + (R() - 0.5) * rx, cy + (R() - 0.5) * ry, rx * (0.4 + R() * 0.5), ry * (0.6 + R() * 0.6), 0, 0, 6.283); g.fill(); }
  }
}

/** a row of tenement-ish blocks: varied height, chimneys, window grid (lit or not) */
function skyline(g, R, base, col, minH, maxH, lit, winCol) {
  let x = -20;
  while (x < W) {
    const bw = 60 + R() * 120, bh = minH + R() * (maxH - minH), top = base - bh; g.fillStyle = rgb(col); g.fillRect(x, top, bw + 1, bh + 2);
    if (R() < 0.6) { const n = 1 + Math.floor(R() * 3); for (let k = 0; k < n; k++) g.fillRect(x + 8 + R() * (bw - 24), top - 10 - R() * 8, 8, 14); }   // chimney stacks
    if (R() < 0.3) { g.beginPath(); g.moveTo(x, top); g.lineTo(x + bw / 2, top - 18 - R() * 14); g.lineTo(x + bw, top); g.fill(); }   // a gable
    if (winCol) for (let wy = top + 10; wy < base - 16; wy += 20) for (let wx = x + 8; wx < x + bw - 10; wx += 16) if (R() < lit) { g.fillStyle = rgb(winCol, 0.55 + R() * 0.4); g.fillRect(wx, wy, 6, 9); }
    x += bw;
  }
}

function water(g, R, y0, col, sky1) {
  const gr = g.createLinearGradient(0, y0, 0, H); gr.addColorStop(0, rgb(sky1)); gr.addColorStop(0.15, rgb(col)); gr.addColorStop(1, rgb(mix(col, [10, 18, 30], 0.5))); g.fillStyle = gr; g.fillRect(0, y0, W, H - y0);
}

/** mirror the band [y0 - h, y0) into the water below y0, broken into ripple strips */
function reflect(g, R, y0, h) {
  const src = g.getImageData(0, y0 - h, W, h); const c = document.createElement('canvas'); c.width = W; c.height = h; c.getContext('2d').putImageData(src, 0, 0);
  for (let y = 0; y < Math.min(h, H - y0); y += 3) { const dx = Math.sin(y * 0.35) * 6 + (R() - 0.5) * 8; g.globalAlpha = 0.42 * (1 - y / h); g.drawImage(c, 0, h - 1 - y, W, 3, dx, y0 + y, W, 3); }
  g.globalAlpha = 1;
  for (let i = 0; i < 260; i++) { g.fillStyle = `rgba(255,255,255,${0.06 + R() * 0.1})`; g.fillRect(R() * W, y0 + 4 + R() * (H - y0 - 4), 10 + R() * 50, 1.5); }   // glints
}

function grain(g, R) {   // paint-on-board: brush streaks and fine tooth, then a slight vignette
  for (let i = 0; i < 2600; i++) { const x = R() * W, y = R() * H, v = R() < 0.5 ? 0 : 255; g.strokeStyle = `rgba(${v},${v},${v},${0.025 + R() * 0.03})`; g.lineWidth = 1 + R() * 2.5; g.beginPath(); g.moveTo(x, y); g.lineTo(x + 8 + R() * 26, y + (R() - 0.5) * 6); g.stroke(); }
  const img = g.getImageData(0, 0, W, H), d = img.data; for (let i = 0; i < d.length; i += 4) { const n = (R() - 0.5) * 14; d[i] += n; d[i + 1] += n; d[i + 2] += n; } g.putImageData(img, 0, 0);
  const vg = g.createRadialGradient(W / 2, H / 2, H * 0.6, W / 2, H / 2, W * 0.62); vg.addColorStop(0, 'rgba(0,0,0,0)'); vg.addColorStop(1, 'rgba(0,0,0,0.28)'); g.fillStyle = vg; g.fillRect(0, 0, W, H);
  g.strokeStyle = 'rgba(20,16,12,0.9)'; g.lineWidth = 10; g.strokeRect(5, 5, W - 10, H - 10);
}

function partick(g, R) {
  sky(g, [86, 112, 168], [246, 186, 128], 330, R);
  skyline(g, R, 300, [120, 128, 160], 40, 120, 0.12, [255, 214, 150]);                     // far West End, in aerial blue
  skyline(g, R, 330, [96, 72, 78], 50, 140, 0.25, [255, 200, 120]);                          // nearer red sandstone tenements
  skyline(g, rng(11), 352, [84, 62, 70], 20, 70, 0.2, [255, 200, 120]);                     // low riverside buildings, seen through the arches
  // the viaduct: red sandstone, drawn on its own layer with the arches cut out of it, then laid over
  const deck = 250, foot = 352, n = 8, span = W / n, L = document.createElement('canvas'); L.width = W; L.height = H; const v = L.getContext('2d');
  v.fillStyle = rgb([142, 72, 52]); v.fillRect(0, deck, W, foot - deck);
  v.strokeStyle = 'rgba(60,24,16,0.35)'; v.lineWidth = 1.5; for (let y = deck + 9; y < foot; y += 9) { v.beginPath(); v.moveTo(0, y); v.lineTo(W, y); v.stroke(); }
  v.globalCompositeOperation = 'destination-out';
  for (let k = 0; k < n; k++) { const x0 = k * span + span * 0.16, x1 = (k + 1) * span - span * 0.16, r = (x1 - x0) / 2; v.beginPath(); v.moveTo(x0, foot + 1); v.lineTo(x0, deck + 34 + r); v.arc(x0 + r, deck + 34 + r, r, Math.PI, 0); v.lineTo(x1, foot + 1); v.fill(); }
  v.globalCompositeOperation = 'source-over'; g.drawImage(L, 0, 0);
  g.fillStyle = 'rgba(255,190,140,0.25)'; g.fillRect(0, deck, W, 5); g.fillStyle = rgb([70, 34, 26]); g.fillRect(0, deck - 8, W, 8);   // parapet and lit coping
  // a train on the deck: orange, windows lit, low sun on its flank
  const tx = 560, tl = 760, ty = deck - 52; g.fillStyle = rgb([226, 96, 28]); g.beginPath(); g.roundRect(tx, ty, tl, 44, [16, 16, 4, 4]); g.fill();
  g.fillStyle = 'rgba(255,230,200,0.35)'; g.fillRect(tx + 6, ty + 4, tl - 12, 4);
  for (let x = tx + 22; x < tx + tl - 30; x += 34) { g.fillStyle = rgb([255, 226, 160]); g.fillRect(x, ty + 12, 22, 14); }
  g.fillStyle = rgb([40, 30, 30]); for (let x = tx + 40; x < tx + tl; x += 190) g.fillRect(x, ty + 40, 60, 8);
  water(g, R, 352, [52, 84, 108], [236, 176, 128]); reflect(g, R, 352, 120);
  grain(g, R);
}

function govan(g, R) {
  sky(g, [70, 86, 128], [236, 150, 96], 360, R);
  skyline(g, R, 330, [118, 112, 140], 30, 90, 0.08, [255, 214, 150]);
  const crane = (x, h, jib, s) => { g.strokeStyle = rgb([28, 26, 32]); g.lineWidth = 6 * s; g.beginPath(); g.moveTo(x, 360); g.lineTo(x, 360 - h); g.stroke();
    g.lineWidth = 2 * s; for (let y = 360 - h + 12; y < 360; y += 18 * s) { g.beginPath(); g.moveTo(x - 9 * s, y); g.lineTo(x + 9 * s, y + 18 * s); g.stroke(); }
    g.lineWidth = 7 * s; g.beginPath(); g.moveTo(x - jib * 0.3, 360 - h); g.lineTo(x + jib, 360 - h); g.stroke(); g.lineWidth = 2 * s; g.beginPath(); g.moveTo(x, 360 - h - 40 * s); g.lineTo(x + jib, 360 - h); g.moveTo(x, 360 - h - 40 * s); g.lineTo(x - jib * 0.3, 360 - h); g.stroke();
    g.beginPath(); g.moveTo(x + jib * 0.7, 360 - h); g.lineTo(x + jib * 0.7, 360 - h + 70); g.stroke(); };
  crane(300, 230, 320, 1.1); crane(980, 260, 360, 1.2); crane(1620, 210, 280, 1);
  const hull = (x, l, h, c) => { g.fillStyle = rgb(c); g.beginPath(); g.moveTo(x, 362); g.lineTo(x + l, 362); g.lineTo(x + l + 30, 362 - h); g.lineTo(x - 20, 362 - h); g.fill(); g.fillStyle = 'rgba(255,220,180,0.18)'; g.fillRect(x - 18, 362 - h, l + 46, 4); };
  hull(420, 420, 70, [150, 36, 34]); g.fillStyle = rgb([236, 232, 224]); g.fillRect(560, 230, 150, 62); g.fillStyle = rgb([40, 40, 46]); g.fillRect(640, 196, 34, 36);
  hull(1180, 380, 56, [40, 66, 120]);
  water(g, R, 362, [44, 62, 92], [232, 148, 98]); reflect(g, R, 362, 130);
  grain(g, R);
}

function hillhead(g, R) {
  sky(g, [92, 138, 196], [236, 214, 170], 380, R);
  // the university's gothic tower and spire, on its hill above the park
  g.fillStyle = rgb([128, 116, 124]); g.beginPath(); g.moveTo(0, 340); g.quadraticCurveTo(700, 250, 1400, 320); g.lineTo(W, 360); g.lineTo(W, 400); g.lineTo(0, 400); g.fill();
  g.fillStyle = rgb([150, 134, 138]); g.fillRect(700, 210, 520, 90); for (let x = 708; x < 1210; x += 26) g.fillRect(x, 200, 10, 12);
  g.fillRect(930, 110, 64, 110); g.beginPath(); g.moveTo(924, 112); g.lineTo(962, 20); g.lineTo(1000, 112); g.fill();
  g.fillStyle = 'rgba(70,60,70,0.5)'; for (let x = 720; x < 1210; x += 30) g.fillRect(x, 232, 10, 22);
  skyline(g, R, 400, [164, 104, 76], 70, 160, 0.18, [255, 222, 160]);                       // red sandstone terraces of the West End
  for (let i = 0; i < 46; i++) { const x = R() * W, y = 400 + R() * 30, r = 26 + R() * 40; g.fillStyle = rgb(mix([46, 92, 52], [120, 150, 70], R())); g.beginPath(); g.arc(x, y, r, 0, 6.283); g.fill(); }   // park trees
  g.fillStyle = rgb([62, 96, 58]); g.fillRect(0, 430, W, H - 430);
  for (let i = 0; i < 14; i++) { const x = 60 + R() * (W - 120), y = 452 + R() * 30, c = [[200, 48, 44], [40, 80, 170], [236, 186, 48], [230, 230, 230]][i % 4];   // figures strolling
    g.fillStyle = rgb([226, 190, 160]); g.beginPath(); g.arc(x, y - 30, 6, 0, 6.283); g.fill(); g.fillStyle = rgb(c); g.fillRect(x - 7, y - 24, 14, 22); g.fillStyle = rgb([40, 40, 46]); g.fillRect(x - 6, y - 2, 4, 14); g.fillRect(x + 2, y - 2, 4, 14); }
  grain(g, R);
}

function kelvinhall(g, R) {
  sky(g, [104, 128, 176], [240, 200, 150], 380, R);
  skyline(g, R, 370, [126, 128, 156], 30, 90, 0.05, null);
  // the gallery's red sandstone mass: central hall, twin corner towers with spirelets
  const st = [176, 82, 58]; g.fillStyle = rgb(st); g.fillRect(420, 220, 1200, 180);
  for (const [x, h] of [[440, 260], [1480, 260], [880, 300], [1140, 300]]) { g.fillRect(x, 400 - h, 120, h); g.beginPath(); g.moveTo(x - 6, 402 - h); g.lineTo(x + 60, 400 - h - 90); g.lineTo(x + 126, 402 - h); g.fill(); }
  g.fillStyle = 'rgba(40,20,20,0.45)'; for (let x = 470; x < 1600; x += 46) { g.beginPath(); g.moveTo(x, 360); g.lineTo(x, 280); g.arc(x + 12, 280, 12, Math.PI, 0); g.lineTo(x + 24, 360); g.fill(); }
  g.fillStyle = 'rgba(255,210,170,0.22)'; g.fillRect(420, 220, 1200, 6);
  for (let i = 0; i < 40; i++) { const x = R() * W, y = 400 + R() * 24, r = 22 + R() * 36; g.fillStyle = rgb(mix([40, 84, 48], [110, 140, 64], R())); g.beginPath(); g.arc(x, y, r, 0, 6.283); g.fill(); }
  water(g, R, 420, [56, 80, 92], [220, 190, 150]); reflect(g, R, 420, 140);   // the Kelvin
  grain(g, R);
}

const PAINT = { partick, govan, hillhead, kelvinhall };

/** paint the mural for kind into a new canvas; null for an unknown kind */
export function paintMural(kind) {
  const f = PAINT[kind]; if (!f || typeof document === 'undefined') return null;
  const c = document.createElement('canvas'); c.width = W; c.height = H; const g = c.getContext('2d', { willReadFrequently: true });
  f(g, rng(kind.length * 977 + kind.charCodeAt(0))); return c;
}
