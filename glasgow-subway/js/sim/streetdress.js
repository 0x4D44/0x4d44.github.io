// Street dressing for the city chunks around a station entrance (graphics review r0, E9 scored 2: "placeholder dark
// walls, olive ground, no props, no shadows"). The chunks are Blender-built OSM masses (data/city): the 'plain' walls
// (sheds and unclassified buildings) carry a 0..1 UV per wall and no texture, and the terrain is vertex colour only.
// Here, at load: plain walls get world-metric UVs and a rendered facade with windows, lifted out of the dark tint;
// the ground near the entrance gets a paving texture; lamp posts, bins and bollards go round the entrance; and the
// sun casts shadows from the buildings nearest the camera.
import { mulberry32 } from './util.js';
import { canvasTex } from './gfx.js';

const FLOOR = 3.4;   // m, one storey of the facade texture (the city build's levels x 3.4 m)
export const PAVE_M = 1.2;   /* (1.2 from 1.8: flags of 0.3 m - at 0.45 m every reviewer from r4 to r11 still called the paving oversized) */  // m per repeat of the paving texture (4 courses of 0.45 m flags: at 0.6 m the reviewers read them as oversized - graphics review r4)
let _pav = null, _pavT = null;
/* the one paving texture (forecourt, ground, the entrance model's own square), so they meet without a seam */
function paving(THREE, rng) { if (!_pav || _pavT !== THREE) { _pav = pavingTex(THREE, rng); _pavT = THREE; } return _pav; }

function facadeTex(THREE, rng) {
  // 2 bays x 2 storeys of a Glasgow ashlar sandstone tenement front (6.8 m square): coursed blocks, a string course,
  // moulded architraves, deep reveals and sash windows that reflect the sky, each with its own blind or curtains.
  return canvasTex(THREE, 512, 512, (g, w, h) => {
    g.fillStyle = '#cdbfa8'; g.fillRect(0, 0, w, h);
    const course = 512 / 20;                                     // ~0.34 m courses
    for (let r = 0; r < 20; r++) {                               // blocks: each its own tone, joints offset course to course
      let x = -(r % 2) * 40 - rng() * 20;
      while (x < w) { const bw = 70 + rng() * 50, v = rng() * 26 - 13; g.fillStyle = `rgb(${205 + v | 0},${191 + v | 0},${168 + v * 0.8 | 0})`; g.fillRect(x + 1, r * course + 1, bw - 2, course - 2); x += bw; }
    }
    for (let i = 0; i < 9000; i++) { const v = 120 + rng() * 110 | 0; g.fillStyle = `rgba(${v},${v - 10},${v - 24},0.12)`; g.fillRect(rng() * w, rng() * h, 1 + rng() * 3, 1 + rng() * 2); }
    for (let i = 0; i < 14; i++) {                               // soot and weathering streaks running down from ledges
      const x = rng() * w, y = rng() * h * 0.6, ww = 6 + rng() * 24, hh = 60 + rng() * 160; const gr = g.createLinearGradient(0, y, 0, y + hh);
      gr.addColorStop(0, 'rgba(60,50,40,0.16)'); gr.addColorStop(1, 'rgba(60,50,40,0)'); g.fillStyle = gr; g.fillRect(x, y, ww, hh);
    }
    const kinds = [0, 1, 2, 3].sort(() => rng() - 0.5);
    for (let fy = 0; fy < 2; fy++) {
      const y0 = fy * 256;
      g.fillStyle = '#b9a78c'; g.fillRect(0, y0 + 236, w, 12);   // string course
      g.fillStyle = 'rgba(255,248,232,0.45)'; g.fillRect(0, y0 + 236, w, 2);
      g.fillStyle = 'rgba(50,40,30,0.35)'; g.fillRect(0, y0 + 248, w, 5);
      for (let bx = 0; bx < 2; bx++) {
        const x0 = bx * 256 + 70, x1 = bx * 256 + 186, wy0 = y0 + 46, wy1 = y0 + 200, kind = kinds[fy * 2 + bx];
        g.fillStyle = '#ddd0b8'; g.fillRect(x0 - 14, wy0 - 14, x1 - x0 + 28, wy1 - wy0 + 22);   // moulded architrave
        g.fillStyle = 'rgba(70,58,44,0.35)'; g.fillRect(x0 - 14, wy0 - 14, x1 - x0 + 28, 3);
        g.fillStyle = '#7a6a56'; g.fillRect(x0 - 6, wy0 - 6, x1 - x0 + 12, wy1 - wy0 + 6);        // reveal (in shadow)
        // glass: the sky above reflected at the top, the street's dark at the bottom
        const gr = g.createLinearGradient(0, wy0, 0, wy1); gr.addColorStop(0, '#9fb4c8'); gr.addColorStop(0.45, '#5c6e80'); gr.addColorStop(1, '#2e3640'); g.fillStyle = gr; g.fillRect(x0, wy0, x1 - x0, wy1 - wy0);
        if (kind === 1) { g.fillStyle = '#e8e0cf'; g.fillRect(x0, wy0, x1 - x0, (wy1 - wy0) * 0.42); g.fillStyle = 'rgba(0,0,0,0.12)'; for (let k = 0; k < 10; k++) g.fillRect(x0, wy0 + k * 6.4, x1 - x0, 1); }   // roller blind
        if (kind === 2) { g.fillStyle = '#8c3c34'; g.fillRect(x0, wy0, 20, wy1 - wy0); g.fillRect(x1 - 20, wy0, 20, wy1 - wy0); }       // curtains
        if (kind === 3) { g.fillStyle = 'rgba(240,236,226,0.55)'; g.fillRect(x0, wy0 + (wy1 - wy0) * 0.5, x1 - x0, (wy1 - wy0) * 0.5); }   // net curtain, lower sash
        const sh = g.createLinearGradient(x0, 0, x1, 0); sh.addColorStop(0, 'rgba(255,255,255,0)'); sh.addColorStop(0.3, 'rgba(255,255,255,0.10)'); sh.addColorStop(0.36, 'rgba(255,255,255,0)'); g.fillStyle = sh; g.fillRect(x0, wy0, x1 - x0, wy1 - wy0);   // sheen
        g.fillStyle = '#efe9dc'; const mx = (x0 + x1) / 2, my = (wy0 + wy1) / 2;                // sashes: frame, meeting rail, glazing bars
        g.fillRect(x0, wy0, x1 - x0, 5); g.fillRect(x0, wy1 - 5, x1 - x0, 5); g.fillRect(x0, wy0, 5, wy1 - wy0); g.fillRect(x1 - 5, wy0, 5, wy1 - wy0);
        g.fillRect(x0, my - 4, x1 - x0, 8); g.fillRect(mx - 2, wy0, 4, wy1 - wy0);
        g.fillStyle = '#c7b89e'; g.fillRect(x0 - 18, wy1, x1 - x0 + 36, 9);                    // sill
        g.fillStyle = 'rgba(40,30,20,0.25)'; g.fillRect(x0 - 18, wy1 + 9, x1 - x0 + 36, 4);
        const st = g.createLinearGradient(0, wy1 + 13, 0, wy1 + 40); st.addColorStop(0, 'rgba(60,48,36,0.22)'); st.addColorStop(1, 'rgba(60,48,36,0)'); g.fillStyle = st; g.fillRect(x0 - 10, wy1 + 13, x1 - x0 + 20, 27);
      }
    }
  }, { repeat: true, aniso: 8 });
}

function pavingTex(THREE, rng) {
  // 600 mm Caithness-style flags in courses, worn and stained
  return canvasTex(THREE, 512, 512, (g, w, h) => {
    g.fillStyle = '#6e6c68'; g.fillRect(0, 0, w, h);
    const s = 128;
    for (let r = 0; r < 4; r++) for (let c = -1; c < 4; c++) {
      const x = c * s + (r % 2 ? s / 2 : 0), y = r * s, v = 150 + (rng() * 26 | 0);
      g.fillStyle = `rgb(${v},${v - 2},${v - 6})`; g.fillRect(x + 2, y + 2, s - 4, s - 4);
    }
    for (let i = 0; i < 5000; i++) { const v = 60 + rng() * 120 | 0; g.fillStyle = `rgba(${v},${v},${v},0.16)`; g.fillRect(rng() * w, rng() * h, 1 + rng() * 2, 1 + rng() * 2); }
    for (let i = 0; i < 26; i++) {   // stains, gum
      const x = rng() * w, y = rng() * h, r = 6 + rng() * 30; const gr = g.createRadialGradient(x, y, 0, x, y, r);
      gr.addColorStop(0, 'rgba(40,36,32,0.10)'); gr.addColorStop(1, 'rgba(40,36,32,0)'); g.fillStyle = gr; g.fillRect(x - r, y - r, 2 * r, 2 * r);
    }
    g.fillStyle = 'rgba(30,30,30,0.35)'; for (let i = 0; i < 24; i++) g.fillRect(rng() * w, rng() * h, 2, 2);
  }, { repeat: true, aniso: 8 });
}

/* the flags repeat every PAVE_M; over the square that read as one grey tile stamped out (graphics review r104:
 * "paving repetition"), so each flag gets its own tone from its world cell, with broad worn and damp patches over them */
export function pavingWear(mt) {
  if (!mt || mt.userData.wear) return; mt.userData.wear = true;
  mt.onBeforeCompile = (sh) => {
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vPW;')
      .replace('#include <begin_vertex>', '#include <begin_vertex>\nvPW = (modelMatrix * vec4(transformed, 1.0)).xyz;');
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', `#include <common>
varying vec3 vPW;
float pH(vec2 p) { p = fract(p * vec2(0.3183, 0.3679) + 0.1); p *= 17.0; return fract(p.x * p.y * (p.x + p.y)); }
float pN(vec2 x) { vec2 i = floor(x), f = fract(x); f = f * f * (3.0 - 2.0 * f);
  return mix(mix(pH(i), pH(i + vec2(1, 0)), f.x), mix(pH(i + vec2(0, 1)), pH(i + vec2(1, 1)), f.x), f.y); }
float pDamp;`)
      .replace('#include <map_fragment>', `#include <map_fragment>
{ vec2 q = vPW.xz / ${(PAVE_M / 4).toFixed(3)}; q.x += 0.5 * mod(floor(q.y), 2.0); vec2 cell = floor(q);
  float ft = pH(cell + 7.3), n = pN(vPW.xz * 0.18) * 0.6 + pN(vPW.xz * 0.9) * 0.4;
  pDamp = smoothstep(0.5, 0.7, pN(vPW.xz * 0.16 + 3.7)) * (0.6 + 0.4 * pN(vPW.xz * 1.7));
  float g = (0.8 + 0.34 * ft) * mix(0.72, 1.15, n) * (1.0 - 0.45 * pDamp);
  diffuseColor.rgb *= g * mix(vec3(1.0), vec3(1.03, 1.0, 0.94), ft); }`)
      .replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\nroughnessFactor *= mix(1.0, 0.4, pDamp);');
  };
  mt.customProgramCacheKey = () => 'pavingWear2'; mt.needsUpdate = true;
}

function tarmacTex(THREE, rng) {
  // 1024 px over 4 m (4 mm a texel): fine aggregate, not 5 cm grains coarser than the flags beside it (graphics review r23),
  // with a few hairline cracks (patches tiled into a visible grid of dark squares)
  return canvasTex(THREE, 1024, 1024, (g, w, h) => {
    g.fillStyle = '#76787c'; g.fillRect(0, 0, w, h);   /* (neutral, a shade cool: the warm low sun and sky turned the old warm grey into a brown smear - graphics review r13) */
    for (let i = 0; i < 14; i++) { const x = rng() * w, y = rng() * h, r = 80 + rng() * 220; const gr = g.createRadialGradient(x, y, 0, x, y, r); const d = rng() < 0.5; gr.addColorStop(0, d ? 'rgba(40,40,40,0.10)' : 'rgba(150,150,150,0.07)'); gr.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = gr; g.fillRect(x - r, y - r, 2 * r, 2 * r); }
    for (let i = 0; i < 160000; i++) { const v = 40 + rng() * 120 | 0; g.fillStyle = `rgba(${v},${v},${v + 3},${0.25 + rng() * 0.35})`; g.fillRect(rng() * w, rng() * h, 1 + (rng() < 0.15), 1 + (rng() < 0.15)); }
    for (let i = 0; i < 1800; i++) { const v = 170 + rng() * 60 | 0; g.fillStyle = `rgba(${v},${v - 4},${v - 10},0.55)`; g.fillRect(rng() * w, rng() * h, 2, 2); }   // light chippings
    g.strokeStyle = 'rgba(20,20,20,0.55)'; g.lineWidth = 1.5;
    for (let i = 0; i < 3; i++) { let x = rng() * w, y = rng() * h, a = rng() * 6.28; g.beginPath(); g.moveTo(x, y);   // hairline cracks
      for (let k = 0; k < 14; k++) { a += (rng() - 0.5) * 0.9; x += Math.cos(a) * 9; y += Math.sin(a) * 9; g.lineTo(x, y); } g.stroke(); }
  }, { repeat: true, aniso: 8 });
}

/* world-metric UVs (u along the wall, v up) for every triangle of geometry group `gi`; returns the vertex set touched */
/* relief for facadeTex, as a tangent-space normal map: the same layout (it uses only the fixed positions, none of the
 * random tones) drawn as heights - courses sunk, string courses, architraves and sills proud, reveals and glass deep -
 * so the low sun models each window instead of lighting a painted card (graphics review r7: "boxy cardboard facades") */
function facadeNormals(THREE) {
  if (typeof document === 'undefined') return null;
  const N = 512, c = document.createElement('canvas'); c.width = c.height = N; const g = c.getContext('2d');
  const H = (v) => { const k = Math.round(v * 255); return `rgb(${k},${k},${k})`; };
  g.fillStyle = H(0.5); g.fillRect(0, 0, N, N);
  const course = N / 20; g.fillStyle = H(0.38); for (let r = 0; r < 20; r++) g.fillRect(0, r * course, N, 2);
  for (let fy = 0; fy < 2; fy++) {
    const y0 = fy * 256;
    g.fillStyle = H(0.78); g.fillRect(0, y0 + 236, N, 12); g.fillStyle = H(0.66); g.fillRect(0, y0 + 248, N, 3);
    for (let bx = 0; bx < 2; bx++) {
      const x0 = bx * 256 + 70, x1 = bx * 256 + 186, wy0 = y0 + 46, wy1 = y0 + 200;
      g.fillStyle = H(0.68); g.fillRect(x0 - 14, wy0 - 14, x1 - x0 + 28, wy1 - wy0 + 22);
      g.fillStyle = H(0.12); g.fillRect(x0 - 6, wy0 - 6, x1 - x0 + 12, wy1 - wy0 + 6);
      g.fillStyle = H(0.04); g.fillRect(x0, wy0, x1 - x0, wy1 - wy0);
      g.fillStyle = H(0.16); const mx = (x0 + x1) / 2, my = (wy0 + wy1) / 2;
      g.fillRect(x0, wy0, x1 - x0, 5); g.fillRect(x0, wy1 - 5, x1 - x0, 5); g.fillRect(x0, wy0, 5, wy1 - wy0); g.fillRect(x1 - 5, wy0, 5, wy1 - wy0);
      g.fillRect(x0, my - 4, x1 - x0, 8); g.fillRect(mx - 2, wy0, 4, wy1 - wy0);
      g.fillStyle = H(0.86); g.fillRect(x0 - 18, wy1, x1 - x0 + 36, 9);
    }
  }
  const src = g.getImageData(0, 0, N, N).data, out = g.createImageData(N, N), o = out.data, K = 6;
  const hc = document.createElement('canvas'); hc.width = hc.height = N; hc.getContext('2d').drawImage(c, 0, 0);
  const ht = new THREE.CanvasTexture(hc); ht.wrapS = ht.wrapT = THREE.RepeatWrapping; ht.anisotropy = 8;
  const h = (x, y) => src[(((y + N) % N) * N + ((x + N) % N)) * 4] / 255;
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
    const nx = -(h(x + 1, y) - h(x - 1, y)) * K, ny = (h(x, y + 1) - h(x, y - 1)) * K, l = Math.hypot(nx, ny, 1), i = (y * N + x) * 4;
    o[i] = (nx / l * 0.5 + 0.5) * 255; o[i + 1] = (ny / l * 0.5 + 0.5) * 255; o[i + 2] = (1 / l * 0.5 + 0.5) * 255; o[i + 3] = 255;
  }
  g.putImageData(out, 0, 0);
  const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 8; t.userData.height = ht; return t;
}

/* parallax occlusion on the dressed walls: the height map above marches the texture lookup into the wall, so the window
 * reveals read as recesses ~0.25 m deep and the architraves stand proud as you walk past (graphics review r8: the normal
 * map alone left "flat textured boxes"). The tangent frame comes from screen derivatives; flat faces fall back to plain uv. */
const POM_DEPTH = 0.6 / (2 * FLOOR);   /* (0.25 m did not read at street distance; 2.5 m stepped on oblique walls) */
function facadeParallax(THREE, mat, height, ground = null) {
  if (!height) return;
  mat.onBeforeCompile = (sh) => {
    sh.uniforms.pomHeight = { value: height }; sh.uniforms.pomDepth = { value: POM_DEPTH };
    /* the walls met the ground in a clean seam, lit as brightly at the pavement as at the eaves (graphics review r87: "no ambient
       occlusion where buildings meet the ground"): darken the bottom 1.2 m, near the entrance where the ground is the square's level */
    sh.uniforms.uGround = { value: new THREE.Vector3(ground ? ground.x : 0, ground && ground.y != null ? ground.y : -1e4, ground ? ground.z : 0) };
    sh.vertexShader = 'varying vec3 vFacW;\n' + sh.vertexShader.replace('#include <project_vertex>', '#include <project_vertex>\nvFacW = (modelMatrix * vec4(transformed, 1.0)).xyz;');
    sh.fragmentShader = sh.fragmentShader.replace('#include <aomap_fragment>', `#include <aomap_fragment>
      { float gh = vFacW.y - uGround.y, gr = length(vFacW.xz - uGround.xz), gk = 1.0 - smoothstep(55.0, 75.0, gr);
        float occ = mix(0.55, 1.0, smoothstep(-0.25, 1.2, gh)); reflectedLight.indirectDiffuse *= mix(1.0, occ, gk); reflectedLight.directDiffuse *= mix(1.0, mix(0.8, 1.0, smoothstep(-0.25, 0.7, gh)), gk); }`);
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nuniform sampler2D pomHeight; uniform float pomDepth; uniform vec3 uGround; varying vec3 vFacW;')
      .replace('#include <map_fragment>', `
      vec2 pomUv = vMapUv; vec3 pomV = vec3(0.0, 0.0, 1.0); vec3 roomE = vec3(0.0); float roomK = 0.0;
      {
        vec3 dp1 = dFdx(-vViewPosition), dp2 = dFdy(-vViewPosition); vec2 du1 = dFdx(vMapUv), du2 = dFdy(vMapUv);
        vec3 Ng = normalize(cross(dp1, dp2));
        vec3 d2p = cross(dp2, Ng), d1p = cross(Ng, dp1);
        vec3 T = d2p * du1.x + d1p * du2.x, B = d2p * du1.y + d1p * du2.y; float m2 = max(dot(T, T), dot(B, B));
        if (m2 > 1e-14) {
          float im = inversesqrt(m2); vec3 V = normalize(vViewPosition);
          vec3 vt = vec3(dot(V, T * im), dot(V, B * im), dot(V, Ng)); pomV = vt;
          if (vt.z > 0.05) {
            vec2 dir = -vt.xy / max(vt.z, 0.25) * pomDepth; const int L = 14; float stepD = 1.0 / float(L), d = 0.0;
            vec2 uv = vMapUv, duv = dir * stepD; float h = 1.0 - texture2D(pomHeight, uv).r, prevH = h; vec2 prevUv = uv;
            for (int i = 0; i < L; i++) { if (d >= h) break; prevUv = uv; prevH = h; uv += duv; d += stepD; h = 1.0 - texture2D(pomHeight, uv).r; }
            float a = h - d, b = prevH - (d - stepD); float w = a / (a - b + 1e-5); pomUv = mix(uv, prevUv, clamp(w, 0.0, 1.0));
          }
        }
      }
      #ifdef USE_MAP
        vec4 sampledDiffuseColor = texture2D(map, pomUv);
        /* interior mapping (blind reviews r132, r133: "painted-on windows", "no depth in the window recesses"): the painted glass is the only
           blue in the texture - stone, sashes, blinds and curtains are all warm - so where a texel is blue the view ray is traced on into a room
           4 m deep behind the pane (sill 0.9 m above its floor), and the wall, floor or ceiling it meets shows through, dim by day, a third of
           rooms with a lamp on. Emitted, not lit: the sun on the facade does not reach inside */
        { vec3 sc = sampledDiffuseColor.rgb; float gl = smoothstep(0.08, 0.2, (sc.b - sc.r) / (sc.b + 0.02));
          if (gl > 0.0 && pomV.z > 0.02) {
            const float F = ${FLOOR.toFixed(2)}, D = 4.0; vec2 cell = floor(pomUv * 2.0), tl = fract(pomUv * 2.0);
            float hs = fract(sin(dot(cell, vec2(127.1, 311.7))) * 43758.5453), hs2 = fract(hs * 91.7), hs3 = fract(hs * 53.3);
            vec3 P = vec3(tl * F, 0.0), r = normalize(-pomV);
            float x0 = -0.3 * F, x1 = 1.3 * F, y0 = 0.219 * F - 0.9, y1 = y0 + 2.9;
            float tx = (r.x > 0.0 ? x1 - P.x : x0 - P.x) / (abs(r.x) < 1e-4 ? 1e-4 : r.x);
            float ty = (r.y > 0.0 ? y1 - P.y : y0 - P.y) / (abs(r.y) < 1e-4 ? 1e-4 : r.y);
            float tz = -D / min(r.z, -1e-4), t = min(tz, min(tx, ty)); vec3 Hh = P + r * t;
            vec3 paper = mix(vec3(0.55, 0.47, 0.36), mix(vec3(0.36, 0.42, 0.40), vec3(0.52, 0.36, 0.30), hs2), step(0.45, hs));
            vec3 c;
            if (t == tz) { c = paper;
              vec2 q = Hh.xy - vec2(0.5 * F + (hs3 - 0.5) * 1.6, y0 + 1.6);
              if (abs(q.x) < 0.42 && abs(q.y) < 0.3) c = abs(q.x) < 0.36 && abs(q.y) < 0.24 ? mix(vec3(0.25, 0.32, 0.38), vec3(0.45, 0.38, 0.24), hs3) : vec3(0.2, 0.15, 0.1);   /* a framed picture */
              float dx = Hh.x - (hs2 < 0.5 ? x0 + 0.5 : x1 - 1.4); if (dx > 0.0 && dx < 0.9 && Hh.y < y0 + 2.05) c = vec3(0.22, 0.16, 0.11);   /* a door */ }
            else if (t == ty) { if (r.y < 0.0) { c = vec3(0.34, 0.22, 0.13) * (0.85 + 0.15 * step(0.5, fract(Hh.x / 0.14))); }   /* floorboards */
                                else c = vec3(0.78, 0.76, 0.72); }
            else c = paper * 0.62;
            float depth = clamp(-Hh.z / D, 0.0, 1.0), lit = step(0.66, hs2);
            float lamp = lit * (0.35 + 0.65 * exp(-dot(Hh.xz - vec2(0.5 * F, -0.45 * D), Hh.xz - vec2(0.5 * F, -0.45 * D)) / 3.0));
            roomE = c * (mix(0.26, 0.09, depth) + lamp * vec3(0.30, 0.22, 0.12) / max(c, vec3(0.05)) * 0.35);
            roomK = gl * mix(0.5, 0.88, clamp(pomV.z, 0.0, 1.0)); } }
        sampledDiffuseColor.rgb *= 1.0 - roomK;
        diffuseColor *= sampledDiffuseColor;
      #endif`)
      .replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\n      totalEmissiveRadiance += roomE * roomK;')
      .replace('#include <normal_fragment_maps>', THREE.ShaderChunk.normal_fragment_maps.replace(/vNormalMapUv/g, 'pomUv'));
  };
  mat.customProgramCacheKey = () => 'facadePOM3';
}

function wallUVs(THREE, mesh, grp) {
  const geo = mesh.geometry, P = geo.attributes.position, idx = geo.index;
  const old = geo.attributes.uv, n = P.count, uv = new Float32Array(n * 2);
  if (old) for (let i = 0; i < n; i++) { uv[2 * i] = old.getX(i); uv[2 * i + 1] = old.getY(i); }
  const M = mesh.matrixWorld, a = new THREE.Vector3(), b = new THREE.Vector3(), c = new THREE.Vector3(), nrm = new THREE.Vector3(), t = new THREE.Vector3();
  const touched = new Set(), V = [];
  for (let k = grp.start; k < grp.start + grp.count; k += 3) {
    const i0 = idx ? idx.getX(k) : k, i1 = idx ? idx.getX(k + 1) : k + 1, i2 = idx ? idx.getX(k + 2) : k + 2;
    a.fromBufferAttribute(P, i0).applyMatrix4(M); b.fromBufferAttribute(P, i1).applyMatrix4(M); c.fromBufferAttribute(P, i2).applyMatrix4(M);
    nrm.subVectors(b, a).cross(t.subVectors(c, a)); nrm.y = 0;
    if (nrm.lengthSq() < 1e-9) {   // a horizontal face (a canopy's soffit, a ledge): one plain-stone texel, and its dark tint lifted with the walls'
      for (const i of [i0, i1, i2]) { uv[2 * i] = 0.06; uv[2 * i + 1] = 0.02; touched.add(i); }
      continue;
    }
    nrm.normalize();
    const tx = -nrm.z, tz = nrm.x;
    V[0] = [i0, a]; V[1] = [i1, b]; V[2] = [i2, c];
    for (const [i, p] of V) { uv[2 * i] = (p.x * tx + p.z * tz) / (2 * FLOOR); uv[2 * i + 1] = (p.y - 0.3) / (2 * FLOOR); touched.add(i); }
  }
  geo.setAttribute('uv', new THREE.BufferAttribute(uv, 2));
  return touched;
}

/* a 3 m tile of mown park grass: dark and light tufts over a mid green, a few bare scuffs */
function grassTex(THREE, rng) {
  if (typeof document === 'undefined') return null;
  const S = 256, c = document.createElement('canvas'); c.width = c.height = S; const g = c.getContext('2d');
  g.fillStyle = '#6a8a46'; g.fillRect(0, 0, S, S);
  for (let i = 0; i < 40; i++) { const x = rng() * S, y = rng() * S, r = 18 + rng() * 40, l = rng() < 0.5;
    for (const dx of [-S, 0, S]) for (const dy of [-S, 0, S]) { const gr = g.createRadialGradient(x + dx, y + dy, 0, x + dx, y + dy, r); gr.addColorStop(0, l ? 'rgba(122,142,74,0.22)' : 'rgba(40,62,30,0.22)'); gr.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = gr; g.fillRect(x + dx - r, y + dy - r, 2 * r, 2 * r); } }
  for (let i = 0; i < 6000; i++) { const x = rng() * S, y = rng() * S, l = rng(); g.strokeStyle = l < 0.45 ? 'rgba(34,54,24,0.5)' : l < 0.9 ? 'rgba(104,132,62,0.45)' : 'rgba(150,160,96,0.5)'; g.lineWidth = 1;
    g.beginPath(); g.moveTo(x, y); g.lineTo(x + (rng() - 0.5) * 2.5, y - 1.5 - rng() * 3); g.stroke(); }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 8; return t;
}

/* Glasgow sandstone is soot-dulled: pull the stone tint toward its own grey, a little toward grey-pink (graphics review r16: "oversaturated mustard or orange") */
function weatherStone(THREE, geo, verts) {
  const C = geo.attributes.color; if (!C) return; const done = geo.userData.weathered || (geo.userData.weathered = new Set());
  const tone = [0.74, 0.66, 0.62];
  for (const i of verts) { if (done.has(i)) continue; done.add(i); const r = C.getX(i), g = C.getY(i), b = C.getZ(i), L = 0.2126 * r + 0.7152 * g + 0.0722 * b;
    C.setXYZ(i, 0.3 * r + 0.4 * L + 0.3 * L * tone[0] / 0.68, 0.3 * g + 0.4 * L + 0.3 * L * tone[1] / 0.68, 0.3 * b + 0.4 * L + 0.3 * L * tone[2] / 0.68); }
  C.needsUpdate = true;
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
// ground UVs are taken from a local origin (a multiple of 72 m, which every paving scale here divides, so the flags still run on across meshes):
// in raw world metres they reached -1100, and across the long triangles of the forecourt's disc they smeared into stripes (graphics review r6)
let UV_O = null;
export function setGroundOrigin(x, z) { UV_O = { x: Math.round(x / 72) * 72, z: Math.round(z / 72) * 72 }; }
export function groundUVs(THREE, mesh, scale) {
  const geo = mesh.geometry, P = geo.attributes.position, uv = new Float32Array(P.count * 2), v = new THREE.Vector3(), ox = UV_O ? UV_O.x : 0, oz = UV_O ? UV_O.z : 0;
  for (let i = 0; i < P.count; i++) { v.fromBufferAttribute(P, i).applyMatrix4(mesh.matrixWorld); uv[2 * i] = (v.x - ox) / scale; uv[2 * i + 1] = (v.z - oz) / scale; }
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
  // The building is grown from the roof it was hit on, through corners shared in 3D: first over all its faces (walls join
  // the levels of a stepped roof), and if that runs into a merged block, over upward faces only. (Corners shared in plan
  // took in the next building's roof and left its gables standing in the sky; roof faces alone missed the upper level of a
  // stepped roof, whose walls were then cleared and the roof left floating.)
  const key = (i) => { const v = new THREE.Vector3().fromBufferAttribute(P0, i).applyMatrix4(m0.matrixWorld); return `${Math.round(v.x * 20)},${Math.round(v.y * 20)},${Math.round(v.z * 20)}`; };
  const nt = I0.count / 3, ua = new THREE.Vector3(), ub = new THREE.Vector3(), uc = new THREE.Vector3();
  const up = (t) => { ua.fromBufferAttribute(P0, I0.getX(3 * t)).applyMatrix4(m0.matrixWorld); ub.fromBufferAttribute(P0, I0.getX(3 * t + 1)).applyMatrix4(m0.matrixWorld); uc.fromBufferAttribute(P0, I0.getX(3 * t + 2)).applyMatrix4(m0.matrixWorld);
    const n = ub.sub(ua).cross(uc.sub(ua)); return Math.abs(n.y) > 0.3 * n.length(); };
  const w = (i) => new THREE.Vector3().fromBufferAttribute(P0, i).applyMatrix4(m0.matrixWorld);
  const grow = (ok, cap) => {
    const byKey = new Map();
    for (let t = 0; t < nt; t++) { if (!ok(t)) continue; for (let k = 0; k < 3; k++) { const kk = key(I0.getX(3 * t + k)); if (!byKey.has(kk)) byKey.set(kk, []); byKey.get(kk).push(t); } }
    const seen = new Set([hit.faceIndex]), q = [hit.faceIndex], out = [];
    while (q.length) {
      const t = q.pop(); out.push(t);
      for (let k = 0; k < 3; k++) for (const u of byKey.get(key(I0.getX(3 * t + k))) || []) if (!seen.has(u)) { seen.add(u); q.push(u); }
      if (seen.size > cap) return null;
    }
    return out;
  };
  const comp = grow(() => true, 600) || grow(up, 4000); if (!comp) return 0;
  const tris = comp.filter(up).map((t) => [w(I0.getX(3 * t)), w(I0.getX(3 * t + 1)), w(I0.getX(3 * t + 2))]);
  if (!tris.length) return 0;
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
  setGroundOrigin(centre.x, centre.z);
  const rng = mulberry32(seed);
  const facade = facadeTex(THREE, rng), facadeN = facadeNormals(THREE), tarmac = tarmacTex(THREE, rng);
  const plainMats = new Map();
  group.updateMatrixWorld(true);
  group.traverse((m) => {
    if (!m.isMesh) return;
    const name = m.name || '', mats = Array.isArray(m.material) ? m.material : [m.material];
    if (/^buildings/.test(name)) {
      m.castShadow = m.receiveShadow = true;
      mats.forEach((mt, gi) => {
        // plain walls and the city build's stone walls (its 128 px facade had black holes for windows) both take the ashlar facade;
        // the stone walls keep their own tint (red and blond sandstone), the plain ones are lifted out of their dark tint
        if (mt && /roof/.test(mt.name || '')) {   // Welsh slate in courses running along each pitch (graphics review r15: "flat untextured roofs")
          const geo = m.geometry, grp = Array.isArray(m.material) ? geo.groups.find((g) => (g.materialIndex ?? 0) === gi) : { start: 0, count: geo.index ? geo.index.count : geo.attributes.position.count }; if (!grp) return;
          roofUVs(THREE, m, grp);
          let rm = plainMats.get(mt); if (!rm) { rm = new THREE.MeshStandardMaterial({ name: 'mat_roof_slate', map: slateTex(THREE, rng), color: 0xe4e8ee, roughness: 0.5, metalness: 0.05 }); plainMats.set(mt, rm); }
          if (Array.isArray(m.material)) m.material[gi] = rm; else m.material = rm;
          return;
        }
        const stone = /wall_stone/.test(mt && mt.name || '');
        if (!mt || !(stone || /wall_plain/.test(mt.name || ''))) return;
        const geo = m.geometry, all = { start: 0, count: geo.index ? geo.index.count : geo.attributes.position.count };
        let grp = Array.isArray(m.material) ? geo.groups.find((g) => (g.materialIndex ?? 0) === gi) : all; if (!grp) return;
        // most city blocks have no roof material: their pitches came in as wall, so the facade (windows and all) was stretched
        // up each slope as flat orange triangles (graphics review r57). The sloped faces are split off and slated.
        const sl = splitSloped(THREE, m, grp);
        if (sl) {
          if (!Array.isArray(m.material)) { m.material = [mt]; geo.clearGroups(); grp = { start: 0, count: sl.start, materialIndex: 0 }; geo.groups.push(grp); }
          else grp.count = sl.start - grp.start;
          let rm = plainMats.get('slate'); if (!rm) { rm = new THREE.MeshStandardMaterial({ name: 'mat_roof_slate', map: slateTex(THREE, rng), color: 0xe4e8ee, roughness: 0.5, metalness: 0.05 }); plainMats.set('slate', rm); }
          let ri = m.material.indexOf(rm); if (ri < 0) { ri = m.material.length; m.material.push(rm); }
          const sg = { start: sl.start, count: sl.count, materialIndex: ri }; geo.groups.push(sg); roofUVs(THREE, m, sg);
        }
        const verts = wallUVs(THREE, m, grp); if (!stone) liftColours(THREE, geo, verts); else weatherStone(THREE, geo, verts);
        let nm = plainMats.get(mt); if (!nm) { nm = new THREE.MeshStandardMaterial({ name: stone ? 'mat_wall_stone_dressed' : 'mat_wall_plain_dressed', map: facade, normalMap: facadeN, normalScale: new THREE.Vector2(1.4, 1.4), vertexColors: true, roughness: 0.88 }); facadeParallax(THREE, nm, facadeN && facadeN.userData.height, centre); plainMats.set(mt, nm); }
        if (Array.isArray(m.material)) m.material[gi] = nm; else m.material = nm;
      });
    } else if (/^(roads|terrain|green|rail|water)/.test(name)) {
      m.receiveShadow = true;
      /* some park tiles come in without normals, which a lit material shades pure black whatever its colour
       * (graphics review r26: "a black void under the plaza edge, a hole in the world") */
      if (!m.geometry.attributes.normal) m.geometry.computeVertexNormals();
      if (/^terrain/.test(name)) {
        // the vertex tint is landuse colour (olive in the built-up core); near the entrance it is tarmac, back lanes and yards
        // (paved like the forecourt: tarmac here met the forecourt's flags in a hard seam across the view)
        groundUVs(THREE, m, PAVE_M);
        m.material = new THREE.MeshStandardMaterial({ name: 'mat_terrain_dressed', map: paving(THREE, rng), color: 0xd4d0c8, roughness: 0.92 }); pavingWear(m.material);
      } else if (/^green/.test(name)) {   // park grass: tufted, patchy, with worn edges (graphics review r16: "the grass is a flat green pad")
        groundUVs(THREE, m, 3);
        m.material = new THREE.MeshStandardMaterial({ name: 'mat_grass_dressed', map: grassTex(THREE, rng), color: 0xdfe6d4, roughness: 0.95 });
      } else if (/^roads/.test(name)) {
        groundUVs(THREE, m, 4);
        mats.forEach((mt, gi) => {
          if (!mt || !/road|pavement/.test(mt.name || '')) return;
          const nm = mt.clone(); if (/pavement/.test(mt.name)) { nm.map = paving(THREE, rng).clone(); nm.map.repeat.set(4 / PAVE_M, 4 / PAVE_M); pavingWear(nm); } else nm.map = tarmac;   /* (the same flags as the forecourt, at the same size) */ nm.needsUpdate = true;
          nm.vertexColors = false; nm.color.set(/pavement/.test(mt.name) ? 0xd8d4cc : 0xc8cacf);   /* (asphalt ~0.1 albedo: map x tint was 0.04, a black slab - graphics review r15) */ nm.roughness = /pavement/.test(mt.name) ? nm.roughness : 0.86;   // (the vertex tint is a dark brown; under a map it went near-black and muddy)
          // near the entrance the road layer (built 0.30 / 0.42 m above the terrain) is brought down to the ground the walker stands on, so the forecourt shows
          const drop = /pavement/.test(mt.name) ? 0.40 : 0.255,   /* (road 0.255: it now lies 1.5 cm over the forecourt disc, so the carriageway runs through the square instead of stopping at its edge - graphics review r7) */ P = m.geometry.attributes.position, inv = m.matrixWorld.clone().invert(), v = new THREE.Vector3();
          let moved = false;
          for (let i = 0; i < P.count; i++) {
            v.fromBufferAttribute(P, i).applyMatrix4(m.matrixWorld); const d = Math.hypot(v.x - centre.x, v.z - centre.z); if (d > 32) continue;
            v.y -= drop * (d < 20 ? 1 : (32 - d) / 12) + (/pavement/.test(mt.name) ? 0 : kerbDrop(d));   /* (and the carriageway a kerb's height under the forecourt's flags, which are cut away over it: the two lay level and crossed in a raw diagonal - graphics review r22) */ v.applyMatrix4(inv); P.setXYZ(i, v.x, v.y, v.z); moved = true;
          }
          if (moved) { P.needsUpdate = true; m.geometry.computeBoundingSphere(); }
          if (Array.isArray(m.material)) m.material[gi] = nm; else m.material = nm;
        });
      }
    }
  });
  try { group.add(kerbs(THREE, group, centre)); } catch (e) { console.warn('kerbs', e); }
  try { group.userData.parkCentre = centre; group.add(parkTrees(THREE, group, rng)); } catch (e) { console.warn('park trees', e); }
}

/* the city model's park trees (green_tree_*) were 30-triangle cones and balls in the grass material: "low-poly green blobs" in every street shot
   that looks past the square (blind reviews r145, r146). Each one is swapped, at its own size and place, for a trunk, a dark crown core and a
   shell of leaf cards in the street trees' sprig texture, shaded top-lit; all of them merged into three meshes */
function parkTrees(THREE, group, rng) {
  const found = []; group.traverse((m) => { if (m.isMesh && /^green_tree/.test(m.name || '')) found.push(m); });
  const G = new THREE.Group(); G.name = 'street_park_trees'; if (!found.length) return G;
  const inv = new THREE.Matrix4().copy(group.matrixWorld).invert(), M = new THREE.Matrix4(), box = new THREE.Box3();
  const TP = [], TN = [], CP = [], CN = [], P = [], N = [], U = [], C = [], v = new THREE.Vector3(), t1 = new THREE.Vector3(), t2 = new THREE.Vector3();
  const push = (g, A, B) => { const q = g.index ? g.toNonIndexed() : g; A.push(...q.attributes.position.array); B.push(...q.attributes.normal.array); };
  const IM = new THREE.Matrix4(), near = group.userData.parkCentre;
  for (const m of found) for (let ii = 0, nI = m.isInstancedMesh ? m.count : 1; ii < nI; ii++) {   /* (the city model instances each tree kind across its whole chunk) */
    m.geometry.computeBoundingBox(); M.multiplyMatrices(inv, m.matrixWorld); if (m.isInstancedMesh) { m.getMatrixAt(ii, IM); M.multiply(IM); } box.copy(m.geometry.boundingBox).applyMatrix4(M); m.visible = false;
    if (near && Math.hypot((box.min.x + box.max.x) / 2 - near.x, (box.min.z + box.max.z) / 2 - near.z) > 260) continue;   /* (past the far city's ring nothing is drawn) */
    const cx = (box.min.x + box.max.x) / 2, cz = (box.min.z + box.max.z) / 2, y0 = box.min.y, H = Math.max(2, box.max.y - y0), R = Math.max(0.8, Math.min(box.max.x - box.min.x, box.max.z - box.min.z) / 2);
    const conifer = /conifer/.test(m.name), ch = conifer ? 0.12 : 0.38, cy = y0 + H * (conifer ? 0.55 : 0.64), rv = H * (conifer ? 0.45 : 0.36), rh = R * (conifer ? 0.75 : 0.95);
    push(new THREE.CylinderGeometry(Math.max(0.08, R * 0.07), Math.max(0.12, R * 0.11), H * (ch + 0.3), 7).translate(cx, y0 + H * (ch + 0.3) / 2, cz), TP, TN);
    const core = new THREE.IcosahedronGeometry(1, 1); core.scale(rh * 0.72, rv * 0.72, rh * 0.72); core.translate(cx, cy, cz); push(core, CP, CN); core.dispose();
    const n = Math.round(Math.min(260, 70 + rh * rv * 28));
    for (let k = 0; k < n; k++) {
      v.set(rng() * 2 - 1, rng() * 2 - 1, rng() * 2 - 1); if (v.lengthSq() > 1 || v.lengthSq() < 0.05) { k--; continue; } v.normalize();
      const f = 0.82 + rng() * 0.22, px = cx + v.x * rh * f, py = cy + v.y * rv * f * (conifer ? 1 - 0.5 * Math.max(0, v.y) : 1), pz = cz + v.z * rh * f * (conifer ? 1 : 1);
      const sz = 0.35 + rng() * 0.3, lit = 0.7 + 0.55 * Math.max(0, Math.min(1, v.y * 0.55 + 0.5 + v.x * 0.12)), hj = rng() * 0.16 - 0.08, tint = [lit * (1 + hj * 1.5), lit * (1 + hj * 0.4), lit * (1 - hj)];
      t1.set(rng() - 0.5, rng() - 0.5, rng() - 0.5).cross(v).normalize().multiplyScalar(sz); t2.crossVectors(v, t1).normalize().multiplyScalar(sz);
      const q = [[-1, -1, 0, 0], [1, -1, 1, 0], [1, 1, 1, 1], [-1, 1, 0, 1]].map(([a_, b_, u_, w_]) => [px + t1.x * a_ + t2.x * b_, py + t1.y * a_ + t2.y * b_, pz + t1.z * a_ + t2.z * b_, u_, w_]);
      for (const i of [0, 1, 2, 0, 2, 3]) { P.push(q[i][0], q[i][1], q[i][2]); N.push(v.x * 0.8, v.y * 0.8 + 0.2, v.z * 0.8); U.push(q[i][3], q[i][4]); C.push(...tint); }
    }
  }
  const mk = (pos, nrm, mat, extra) => { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(nrm, 3)); if (extra) extra(g); const o = new THREE.Mesh(g, mat); o.castShadow = true; o.receiveShadow = true; G.add(o); return o; };
  mk(TP, TN, new THREE.MeshStandardMaterial({ name: 'mat_bark', color: 0x4a3f35, roughness: 0.95 }));
  mk(CP, CN, new THREE.MeshStandardMaterial({ name: 'mat_leaves', color: 0x2c4020, roughness: 0.9, map: leafTex(THREE) }));
  mk(P, N, new THREE.MeshStandardMaterial({ name: 'mat_leaf_cards', map: leafCardTex(THREE), alphaTest: 0.45, side: THREE.DoubleSide, roughness: 0.85, color: 0xb4c49a, vertexColors: true }),
    (g) => { g.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2)); g.setAttribute('color', new THREE.Float32BufferAttribute(C, 3)); });
  return G;
}

/* Stone trim in relief on the dressed tenement walls near the entrance (graphics review r14: "flat-faced boxes with painted
   windows, no cornices or sills"): a projecting sill under every window of the facade texture, a string course along each storey
   and a moulded cornice at the eaves, laid to the texture's own layout (two 3.4 m bays a storey, window 0.93-2.47 m along a bay
   and 0.74-2.79 m up it, string course 0.11-0.27 m up). Walls are found as runs of coplanar wall triangles. */
const SHOP_COL = [[0.03, 0.12, 0.06], [0.22, 0.03, 0.04], [0.03, 0.05, 0.16], [0.02, 0.02, 0.02], [0.02, 0.13, 0.13], [0.2, 0.1, 0.02]];   /* fascia paint (linear): bottle green, maroon, navy, black, teal, brown */
let shopN = 0, shopBay = 0;   /* (a running count of bays over every wall: the name was (shopN * 3 + bays) % 8, restarted per wall, and two walls at a corner both read PHARMACY side by side - blind review r147) */
/* the room behind each shop's glass, by the name over it (shopSigns' order): 0 shelving, 1 a menu board over a counter, 2 clothes rails, 3 a barber's mirrors
   (blind reviews r138 - r142: "bookshelves in every shop, including the bakery and pharmacy") */
const SHOP_KIND = [0, 1, 1, 0, 0, 3, 0, 1];
/* shop windows: interior mapping. Each pane traces the view ray into a virtual room 3 m deep behind the glass (back wall with
   stocked shelves, side walls, floor, ceiling with a light strip, a counter) and mixes in a sky reflection by Fresnel, so the
   frontage has depth that moves with the eye. The plate glass was a dark slab before (blind graphics review r30, r31: "the
   shop windows show no interiors") */
function shopInteriorMat(THREE) {
  return new THREE.ShaderMaterial({ name: 'mat_shop_glass', side: THREE.DoubleSide,
    vertexShader: `attribute vec4 aRoom; attribute vec4 aFrame; attribute float aSeed;
      varying vec4 vRoom; varying vec3 vView; varying vec3 vT; varying vec3 vN; varying float vSeed;
      void main() { vRoom = aRoom; vSeed = aSeed; vec4 wp = modelMatrix * vec4(position, 1.0);
        vT = normalize(mat3(modelMatrix) * vec3(aFrame.x, 0.0, aFrame.y)); vN = normalize(mat3(modelMatrix) * vec3(aFrame.z, 0.0, aFrame.w));
        vView = wp.xyz - cameraPosition; gl_Position = projectionMatrix * viewMatrix * wp; }`,
    fragmentShader: `varying vec4 vRoom; varying vec3 vView; varying vec3 vT; varying vec3 vN; varying float vSeed;
      float h1(float n) { return fract(sin(n) * 43758.5453); }
      void main() {
        vec3 V = normalize(vView); vec3 d = vec3(dot(V, vT), V.y, dot(V, vN));   /* local: x along the wall, y up, z out of it (into the room is -z) */
        float W = vRoom.z, H = vRoom.w, D = 3.0; vec2 p = vRoom.xy;
        d.z = min(d.z, -0.05);
        float tb = -D / d.z, ts = ((d.x > 0.0 ? W : 0.0) - p.x) / (abs(d.x) < 1e-4 ? 1e-4 : d.x), tf = ((d.y > 0.0 ? H + 0.35 : -0.5) - p.y) / (abs(d.y) < 1e-4 ? 1e-4 : d.y);
        ts = ts < 0.0 ? 1e9 : ts; tf = tf < 0.0 ? 1e9 : tf;
        float t = min(tb, min(ts, tf)); vec3 q = vec3(p, 0.0) + d * t; float dep = -q.z / D;
        float s1 = h1(vSeed), s2 = h1(vSeed + 3.1), s3 = h1(vSeed + 7.7);
        vec3 wall = mix(vec3(0.78, 0.72, 0.6), vec3(0.62, 0.7, 0.72), s1) * (0.85 + 0.2 * s2);
        vec3 c;
        if (vSeed < 0.0) {   /* a tenement flat: papered walls, a framed picture, carpet, a sofa, curtains and nets on the glass; lamp-lit or dim */
          float lit = step(0.62, h1(vSeed + 11.0)), sx = q.x / 0.09 + q.z / 0.09;
          vec3 paper = mix(vec3(0.72, 0.64, 0.5), vec3(0.55, 0.62, 0.6), s1) * (0.92 + 0.08 * step(0.5, fract(sx)));
          if (t == tb) { c = paper; vec2 pc = vec2(W * (0.3 + 0.3 * s3), 1.25); vec2 dd = abs(q.xy - pc);
            if (dd.x < 0.32 && dd.y < 0.24) c = (dd.x < 0.27 && dd.y < 0.19) ? mix(vec3(0.3, 0.38, 0.3), vec3(0.6, 0.5, 0.36), fract(q.y * 3.0 + s2)) : vec3(0.32, 0.22, 0.1); }
          else if (t == ts) c = paper * 0.82;
          else if (d.y < 0.0) c = mix(vec3(0.36, 0.16, 0.14), vec3(0.22, 0.24, 0.32), s2) * (0.9 + 0.1 * h1(floor(q.x * 8.0) + floor(q.z * 8.0) * 7.0));
          else { c = vec3(0.86, 0.84, 0.78); vec2 lp = vec2(q.x - W * 0.5, q.z + 1.5); if (lit > 0.5 && dot(lp, lp) < 0.04) c = vec3(2.0, 1.7, 1.2); }
          float tc = (-(1.2 + 0.8 * s2)) / d.z; vec3 qc = vec3(p, 0.0) + d * tc;
          if (tc < t && qc.y < 0.15 && qc.x > W * 0.1 && qc.x < W * 0.9) { c = mix(vec3(0.42, 0.2, 0.16), vec3(0.3, 0.34, 0.26), s3) * (qc.y > 0.05 ? 1.1 : 0.75); dep = (1.2 + 0.8 * s2) / D; }
          c *= mix(1.0, 0.5, dep) * (lit > 0.5 ? vec3(1.25, 1.0, 0.72) : vec3(0.42, 0.44, 0.48));
          float cw = W * (0.12 + 0.12 * s2);
          if (p.x < cw || p.x > W - cw) { float e = p.x < cw ? p.x / cw : (W - p.x) / cw; c = mix(vec3(0.42, 0.2, 0.18), vec3(0.5, 0.46, 0.34), h1(vSeed + 5.0)) * (0.68 + 0.1 * sin(p.x * 38.0) + 0.12 * e) * (lit > 0.5 ? 0.95 : 0.6); }
          else if (h1(vSeed + 9.0) > 0.45 && p.y < H * 0.55) c = mix(c, vec3(0.86, 0.86, 0.82) * (0.9 + 0.1 * sin(p.x * 140.0)), 0.62);
          float fr = 0.12 + 0.55 * pow(1.0 - clamp(-d.z, 0.0, 1.0), 3.0);
          vec3 refl = mix(vec3(0.3, 0.28, 0.26), vec3(0.62, 0.68, 0.74), clamp(V.y * 2.5 + 0.5, 0.0, 1.0));
          gl_FragColor = vec4(pow(mix(c * 0.8, refl, fr), vec3(2.2)), 1.0);
          #include <tonemapping_fragment>
          #include <colorspace_fragment>
          return;
        }
        if (t == tb) {   /* the back wall: shelving */
          float sy = (q.y + 0.5) / 0.42, row = floor(sy), fy = fract(sy);
          float sx = q.x / (0.16 + 0.1 * s3) + row * 3.3, fx = fract(sx), it = h1(floor(sx) * 1.7 + row * 9.1 + vSeed);
          vec3 goods = mix(vec3(0.5, 0.46, 0.4), vec3(0.35 + 0.6 * h1(it * 11.0), 0.3 + 0.55 * h1(it * 23.0), 0.25 + 0.5 * h1(it * 37.0)), 0.55);   /* (muted: packaging in a shop's own light, not swatches) */
          c = wall;
          /* three kinds of shop, not one (blind reviews r115, r116: "every shopfront shows the same bookshelf"): shelving, a cafe's menu board over a lit
             counter, or a clothes shop's rails of hanging garments */
          float kind = floor(vSeed / 100.0);
          if (kind < 0.5) { if (q.y > -0.2 && q.y < H - 0.1) { c = fy < 0.08 ? vec3(0.25, 0.2, 0.16) : (fy < 0.75 && fx > 0.1 && fx < 0.9 && it > 0.25 ? goods : wall * 0.55); } }
          else if (kind < 1.5) { c = mix(vec3(0.55, 0.3, 0.2), vec3(0.24, 0.3, 0.28), s3) * (0.9 + 0.1 * step(0.5, fract(q.x / 0.15)));
            vec2 mb = abs(q.xy - vec2(W * 0.5, H * 0.62)); if (mb.x < W * 0.32 && mb.y < 0.34) { c = vec3(0.1, 0.11, 0.1); if (mb.x < W * 0.3 && mb.y < 0.3 && fract(q.y / 0.1) < 0.35 && fract(q.x / 0.5) < 0.7) c = vec3(0.85, 0.82, 0.72); } }
          else if (kind > 2.5) { c = vec3(0.86, 0.86, 0.82) * (0.92 + 0.08 * step(0.06, fract(q.x / 0.15)) * step(0.06, fract(q.y / 0.15)));   /* white tiles, and a long mirror holding a dim copy of the room */
            if (q.y > 0.85 && q.y < 1.75) c = (q.y < 0.88 || q.y > 1.72) ? vec3(0.6, 0.6, 0.62) : mix(vec3(0.42, 0.46, 0.5), vec3(0.62, 0.66, 0.7), smoothstep(0.85, 1.75, q.y)) * (0.9 + 0.1 * sin(q.x * 3.0 + s2 * 6.0));
            float cx = fract(q.x / 1.1 + s3); if (q.y < 0.95 && q.y > 0.25 && abs(cx - 0.5) < 0.18) c = vec3(0.12, 0.1, 0.1) * (q.y > 0.5 ? 1.4 : 1.0); }   /* the chairs */
          else { c = wall * 0.95; if (q.y > 0.35 && q.y < 1.55) { float gx = q.x / 0.07, gi = h1(floor(gx) + vSeed * 3.0), drop = 1.55 - (0.7 + 0.45 * gi);
              if (q.y > drop && fract(gx) > 0.12) c = mix(vec3(0.15, 0.17, 0.22), vec3(0.3 + 0.5 * h1(gi * 7.0), 0.25 + 0.4 * h1(gi * 13.0), 0.25 + 0.45 * h1(gi * 29.0)), 0.7) * (0.75 + 0.25 * fract(gx));
              if (abs(q.y - 1.58) < 0.015) c = vec3(0.7, 0.7, 0.72); } }
        } else if (t == ts) { c = wall * (0.72 + 0.12 * smoothstep(-0.5, H, q.y)); }   /* (shelf lines on the side walls aliased into streaks at a glance down the street) */
        else if (d.y < 0.0) { float tile = step(0.5, fract(q.x / 0.6 + 0.5 * step(0.5, fract(q.z / 0.6)))) ; c = mix(vec3(0.32, 0.27, 0.22), vec3(0.4, 0.36, 0.3), tile * 0.6); }
        else { c = vec3(0.86, 0.85, 0.8); if (abs(q.x - W * 0.5) < 0.12) c = vec3(1.6, 1.55, 1.4); }
        /* a counter across the room, part way back */
        float tc = (-(1.4 + 0.6 * s2)) / d.z; vec3 qc = vec3(p, 0.0) + d * tc;
        if (tc < t && qc.y < 0.45 && qc.x > W * (0.15 + 0.3 * s3) && qc.x < W * (0.75 + 0.2 * s3)) { c = mix(vec3(0.42, 0.28, 0.18), vec3(0.6, 0.6, 0.62), s1) * (qc.y > 0.4 ? 1.2 : 0.8); dep = (1.4 + 0.6 * s2) / D; }
        c *= mix(1.0, 0.55, dep) * (0.75 + 0.35 * smoothstep(-0.5, H, q.y));
        float fr = 0.08 + 0.5 * pow(1.0 - clamp(-d.z, 0.0, 1.0), 3.0);   /* (the far side of the street, more than sky, is what plate glass at eye height reflects) */
        vec3 refl = mix(vec3(0.24, 0.22, 0.2), vec3(0.5, 0.56, 0.62), clamp(V.y * 3.0 + 0.3, 0.0, 1.0));
        gl_FragColor = vec4(pow(mix(c * 0.8, refl, fr), vec3(2.2)), 1.0);   /* (authored as sRGB: to linear, before the tone map and the output conversion brighten it again) */
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }` });
}
function shopSigns(THREE) {   /* 8 shop names, one per row, gilt on a clear ground (the fascia's paint shows through) */
  const names = ['NEWSAGENT', 'CAFE', 'BAKERY', 'PHARMACY', 'BOOKSELLER', 'BARBER', 'OFF SALES', 'FISH  &  CHIPS'];
  return canvasTex(THREE, 2048, 2048, (g, w, h) => {   /* (at 1024 the gilt names read "fuzzy, low-resolution shopfront text" - blind reviews r140, r141) */
    g.clearRect(0, 0, w, h); g.textAlign = 'center'; g.textBaseline = 'middle'; g.scale(2, 2); w /= 2;
    names.forEach((t, i) => { const y = i * 128 + 64; g.font = 'bold 74px Georgia, "Times New Roman", serif';
      g.fillStyle = 'rgba(0,0,0,0.45)'; g.fillText(t, w / 2 + 2, y + 3, w * 0.86); g.fillStyle = '#e8cf8a'; g.fillText(t, w / 2, y, w * 0.86);
      g.strokeStyle = 'rgba(120,96,40,0.9)'; g.lineWidth = 1.2; g.strokeText(t, w / 2, y, w * 0.86);
      g.strokeStyle = 'rgba(232,207,138,0.8)'; g.lineWidth = 3; g.strokeRect(14, i * 128 + 14, w - 28, 100); });
  }, { aniso: 16 });
}
export function facadeTrim(THREE, group, centre, R = 75, plazaY = null) {   // (built once the entrance's own building is cleared: street.js clears it a second time after the kiosk loads)
  group.updateMatrixWorld(true);
  const planes = new Map(), a = new THREE.Vector3(), b = new THREE.Vector3(), c = new THREE.Vector3(), n = new THREE.Vector3(), e = new THREE.Vector3();
  group.traverse((m) => {
    if (!m.isMesh || !/^buildings/.test(m.name || '')) return;
    const mats = Array.isArray(m.material) ? m.material : [m.material], geo = m.geometry, P = geo.attributes.position, C = geo.attributes.color, idx = geo.index;
    mats.forEach((mt, gi) => {
      if (!mt || !/^mat_wall_(stone|plain)_dressed$/.test(mt.name || '')) return;
      const grp = Array.isArray(m.material) ? geo.groups.find((g) => (g.materialIndex ?? 0) === gi) : { start: 0, count: idx ? idx.count : P.count }; if (!grp) return;
      for (let k = grp.start; k < grp.start + grp.count; k += 3) {
        const ii = [0, 1, 2].map((j) => (idx ? idx.getX(k + j) : k + j));
        a.fromBufferAttribute(P, ii[0]).applyMatrix4(m.matrixWorld); b.fromBufferAttribute(P, ii[1]).applyMatrix4(m.matrixWorld); c.fromBufferAttribute(P, ii[2]).applyMatrix4(m.matrixWorld);
        if (Math.hypot(a.x - centre.x, a.z - centre.z) > R) continue;
        n.subVectors(b, a).cross(e.subVectors(c, a)); n.y = 0; if (n.lengthSq() < 1e-6) continue; n.normalize();
        const tx = -n.z, tz = n.x, d = a.x * n.x + a.z * n.z, key = Math.round(Math.atan2(n.z, n.x) * 200) + '|' + Math.round(d * 10);
        let pl = planes.get(key); if (!pl) planes.set(key, pl = { n: n.clone(), d, tris: [], col: [0, 0, 0, 0] });
        const ss = [a, b, c].map((p) => p.x * tx + p.z * tz), ys = [a.y, b.y, c.y];
        pl.tris.push({ s0: Math.min(...ss), s1: Math.max(...ss), ys, ss });
        if (C) for (const i of ii) { pl.col[0] += C.getX(i); pl.col[1] += C.getY(i); pl.col[2] += C.getZ(i); pl.col[3]++; }
      }
    });
  });
  const pos = [], col = [], gpos = [], groom = [], gfr = [], gsd = [], spos = [], suv = [], apos = [], acol = [];
  const gnd = []; group.traverse((m) => { if (m.isMesh && /^(terrain|roads|green$|green_\d|street_plaza|street_underlay)/.test(m.name || '')) gnd.push(m); });
  const rc = new THREE.Raycaster(), ro = new THREE.Vector3(), rd = new THREE.Vector3(0, -1, 0);
  const groundAt = (x, z, y) => { ro.set(x, y + 40, z); rc.set(ro, rd); rc.far = 80; const h = rc.intersectObjects(gnd, false)[0]; let gy = h ? h.point.y : null; if (plazaY != null && Math.hypot(x - centre.x, z - centre.z) < 19) gy = Math.max(gy ?? -Infinity, plazaY); return gy; };   /* (the entrance plaza, 18 m round, is laid later, and stands above the terrain) */   /* (a wall's foot can run below the street: the city's buildings stand on the terrain under it) */
  const box = (n, d, s0, s1, y0, y1, out, rgb, inset = 0, tp = pos) => {   // a slab proud of the wall plane: s along the wall, y up, out from the face
    const tx = -n.z, tz = n.x, P = (s, y, o) => [n.x * (d + o) + tx * s, y, n.z * (d + o) + tz * s];
    const q = (p0, p1, p2, p3) => { tp.push(...p0, ...p1, ...p2, ...p0, ...p2, ...p3); if (tp === pos) for (let i = 0; i < 6; i++) col.push(...rgb); };
    const f0 = P(s0, y0, out), f1 = P(s1, y0, out), f2 = P(s1, y1, out), f3 = P(s0, y1, out), b0 = P(s0 - inset, y0, 0), b1 = P(s1 + inset, y0, 0), b2 = P(s1 + inset, y1, 0), b3 = P(s0 - inset, y1, 0);
    q(f0, f1, f2, f3); q(f3, f2, b2, b3); q(b0, b1, f1, f0); q(b0, f0, f3, b3); q(f1, b1, b2, f2);   // front, top, underside, ends
  };
  for (const pl of planes.values()) {
    pl.tris.sort((p, q) => p.s0 - q.s0);
    const runs = []; for (const t of pl.tris) { const r = runs[runs.length - 1]; if (r && t.s0 <= r.s1 + 0.05) { r.s1 = Math.max(r.s1, t.s1); r.tris.push(t); } else runs.push({ s0: t.s0, s1: t.s1, tris: [t] }); }
    const base = pl.col[3] ? pl.col.slice(0, 3).map((v) => v / pl.col[3]) : [0.8, 0.75, 0.66];
    const stone = [0.61, 0.52, 0.39].map((k, i) => Math.min(1, base[i] * k * 1.12)), dark = stone.map((v) => v * 0.84), paint = [0.5, 0.49, 0.45];   // (the wall's tint times the facade texture's mean, in linear: as pale as the walls, not paler)
    for (const r of runs) {
      if (r.s1 - r.s0 < 2.5) continue;
      let y0 = Infinity, yMax = -Infinity; for (const t of r.tris) for (const y of t.ys) { y0 = Math.min(y0, y); yMax = Math.max(yMax, y); }
      // the eaves: the lowest of the wall's upper corners (a gable's apex stands above them)
      let eave = yMax; for (const t of r.tris) t.ys.forEach((y, j) => { if (y > y0 + 2.5 && (Math.abs(t.ss[j] - r.s0) < 0.3 || Math.abs(t.ss[j] - r.s1) < 0.3)) eave = Math.min(eave, y); });
      if (eave - y0 < 3) continue;
      const L0 = r.s0 + 0.02, L1 = r.s1 - 0.02;
      const cov = (sq, y) => r.tris.some((t) => { const [s0, s1, s2] = t.ss, [y0_, y1_, y2_] = t.ys, d = (s1 - s0) * (y2_ - y0_) - (s2 - s0) * (y1_ - y0_); if (Math.abs(d) < 1e-9) return false;
        const u = ((sq - s0) * (y2_ - y0_) - (s2 - s0) * (y - y0_)) / d, v = ((s1 - s0) * (y - y0_) - (sq - s0) * (y1_ - y0_)) / d; return u >= -1e-3 && v >= -1e-3 && u + v <= 1 + 1e-3; });
      const band = (y0b, y1b, out, rgb, ext = 0) => {   // a horizontal member, only along the stretches where the wall stands at that height
        const ym = (y0b + y1b) / 2; let a0 = null;
        for (let sq = L0; sq <= L1 + 0.25; sq += 0.25) { const ok = sq <= L1 && cov(sq, ym);
          if (ok && a0 === null) a0 = sq; else if (!ok && a0 !== null) { const a1 = Math.min(L1, sq - 0.25); if (a1 - a0 > 0.4) box(pl.n, pl.d, a0 - (a0 <= L0 + 0.01 ? ext : 0), a1 + (a1 >= L1 - 0.01 ? ext : 0), y0b, y1b, out, rgb); a0 = null; } } };
      // shopfronts on the ground storey of the walls nearest the entrance (graphics review r54: "nothing at eye level", "painted windows"):
      // stone pilasters between the bays, a painted fascia carrying a sign, plate glass in a timber frame over a stall riser
      const sm = (r.s0 + r.s1) / 2, mx = pl.n.x * pl.d - pl.n.z * sm, mz = pl.n.z * pl.d + pl.n.x * sm, shop = Math.hypot(mx - centre.x, mz - centre.z) < 55;
      // contact shade where the wall meets the ground: a darkening up the stone's foot and out across the flags
      // (graphics review r26: "no ambient occlusion where walls meet the ground", "flat-lit boxes")
      if (Math.hypot(mx - centre.x, mz - centre.z) < 140) {
        const tx = -pl.n.z, tz = pl.n.x, P = (s_, y, o) => [pl.n.x * (pl.d + o) + tx * s_, y, pl.n.z * (pl.d + o) + tz * s_];
        const aq = (p0, p1, p2, p3, a0, a1) => { apos.push(...p0, ...p1, ...p2, ...p0, ...p2, ...p3); acol.push(0, 0, 0, a0, 0, 0, 0, a0, 0, 0, 0, a1, 0, 0, 0, a0, 0, 0, 0, a1, 0, 0, 0, a1); };
        let prev = null;
        for (let s_ = L0; ; s_ = Math.min(L1, s_ + 2)) {
          const [wx, , wz] = P(s_, 0, 0.6), gy = groundAt(wx, wz, y0), cur = gy != null && gy > y0 - 0.5 && cov(s_, Math.max(y0, gy) + 0.3) ? [s_, gy] : null;
          if (prev && cur) { const [sa, ga] = prev, [sb_, gb] = cur;
            aq(P(sa, ga - 0.05, 0.012), P(sb_, gb - 0.05, 0.012), P(sb_, gb + 1.3, 0.012), P(sa, ga + 1.3, 0.012), 0.42, 0);   /* up the wall */
            aq(P(sa, ga + 0.025, 0.012), P(sb_, gb + 0.025, 0.012), P(sb_, gb + 0.025, 1.1), P(sa, ga + 0.025, 1.1), 0.38, 0); }   /* out over the ground */
          prev = cur; if (s_ >= L1) break;
        }
      }
      let shopTop = -Infinity;
      if (shop) {
        const gy = groundAt(mx + pl.n.x * 1.5, mz + pl.n.z * 1.5, y0), yb = gy == null ? y0 : Math.max(y0, gy);
        let st = 0.3; while (st <= yb + 2.9) st += FLOOR; shopTop = Math.min(st + 0.06, eave - 0.45);   /* (a single-storey frontage: under its own cornice) */
        if (shopTop - yb < 2.9) shopTop = -Infinity;
        const fc = SHOP_COL[shopN % SHOP_COL.length], fr = fc.map((v) => v * 0.75);
        let prevEnd = -Infinity, bays = 0;
        if (shopTop > -Infinity) for (let s = Math.ceil(L0 / FLOOR) * FLOOR; s + FLOOR <= L1 + 0.01; s += FLOOR) {
          if (!cov(s + 0.3, yb + 0.3) || !cov(s + FLOOR - 0.3, yb + 0.3) || !cov(s + 1.7, shopTop - 0.3)) continue;
          if (Math.abs(prevEnd - s) > 0.01) box(pl.n, pl.d, s - 0.17, s + 0.17, y0 - 0.05, shopTop, 0.14, stone);
          box(pl.n, pl.d, s + FLOOR - 0.17, s + FLOOR + 0.17, y0 - 0.05, shopTop, 0.14, stone); prevEnd = s + FLOOR;
          const a0 = s + 0.17, a1 = s + FLOOR - 0.17, ft = shopTop - 0.04, fb = shopTop - 0.64, gt = fb - 0.04;
          box(pl.n, pl.d, a0, a1, fb, ft, 0.16, fc);                                   // fascia
          box(pl.n, pl.d, a0, a1, ft, ft + 0.06, 0.2, dark);                            // its cornice
          box(pl.n, pl.d, a0, a1, y0 - 0.05, yb + 0.5, 0.07, fr);                      // stall riser
          box(pl.n, pl.d, a0, a1, yb + 0.5, yb + 0.58, 0.09, fc);                      // sill rail
          box(pl.n, pl.d, a0, a1, gt - 0.06, gt, 0.06, fc);                            // head rail
          box(pl.n, pl.d, a0, a1, gt - 0.42, gt - 0.36, 0.06, fc);                     // transom
          for (const f of [0, 1 / 3, 2 / 3, 1]) { const x = a0 + (a1 - a0) * f; box(pl.n, pl.d, x - (f === 0 ? 0 : 0.035), x + (f === 1 ? 0 : 0.035), yb + 0.58, gt - 0.06, 0.06, fc); }   // mullions
          { const tx = -pl.n.z, tz = pl.n.x, o = pl.d + 0.021, P = (s_, y) => [pl.n.x * o + tx * s_, y, pl.n.z * o + tz * s_], W = a1 - a0, H = gt - (yb + 0.5), sd = 100 * SHOP_KIND[(shopBay + bays) % 8] + (shopN * 7.31 + bays * 1.7) % 97;   // plate glass, with a room behind it (interior mapping, below); the hundreds carry the room's kind, matched to the name on the fascia above
            const q = [[a0, yb + 0.5, 0, 0], [a1, yb + 0.5, W, 0], [a1, gt, W, H], [a0, yb + 0.5, 0, 0], [a1, gt, W, H], [a0, gt, 0, H]];
            for (const [s_, y, u, v] of q) { gpos.push(...P(s_, y)); groom.push(u, v, W, H); gfr.push(tx, tz, pl.n.x, pl.n.z); gsd.push(sd); } }
          { const tx = -pl.n.z, tz = pl.n.x, o = pl.d + 0.163, P = (s_, y) => [pl.n.x * o + tx * s_, y, pl.n.z * o + tz * s_], row = (shopBay + bays) % 8, v0 = 1 - (row + 1) / 8, v1 = 1 - row / 8;
            const c0 = P(a0 + 0.08, fb + 0.06), c1 = P(a1 - 0.08, fb + 0.06), c2 = P(a1 - 0.08, ft - 0.06), c3 = P(a0 + 0.08, ft - 0.06);
            spos.push(...c0, ...c1, ...c2, ...c0, ...c2, ...c3); suv.push(1, v0, 0, v0, 0, v1, 1, v0, 0, v1, 1, v1); }   /* (s runs leftwards for a viewer facing the wall: u runs the other way, or the name reads mirrored) */
          bays++;
        }
        if (bays) { shopN++; shopBay += bays; } else shopTop = -Infinity;
      }
      for (let k = 0; 0.3 + k * FLOOR + 0.27 < eave - 0.4; k++) {
        const sb = 0.3 + k * FLOOR; if (k > 0 && sb + 0.27 > y0 + 0.3) band(sb + 0.11, sb + 0.27, 0.07, dark);   // string course
        if (sb + FLOOR > eave + 0.05 || sb + 0.6 < y0) continue;
        for (let s = Math.ceil((L0 - 0.69) / FLOOR) * FLOOR; s + 2.71 <= L1; s += FLOOR) {
          if (s + 0.69 < L0 || !cov(s + 1.7, sb + 1.7) || sb + 0.6 < shopTop) continue;
          box(pl.n, pl.d, s + 0.69, s + 2.71, sb + 0.61, sb + 0.74, 0.09, stone);   // sill
          box(pl.n, pl.d, s + 0.83, s + 2.57, sb + 2.79 + 0.12, sb + 2.79 + 0.26, 0.06, stone);   // a moulded hood over the architrave
          // the architrave's jambs and head stand 7 cm proud, and the painted sashes 3 cm: the glass reads set back in a reveal
          // instead of painted flat on the wall (graphics review r24: "windows with no depth at grazing angles")
          box(pl.n, pl.d, s + 0.74, s + 0.9, sb + 0.74, sb + 2.91, 0.07, stone); box(pl.n, pl.d, s + 2.5, s + 2.66, sb + 0.74, sb + 2.91, 0.07, stone);
          box(pl.n, pl.d, s + 0.9, s + 2.5, sb + 2.79, sb + 2.91, 0.07, stone);
          box(pl.n, pl.d, s + 0.93, s + 2.47, sb + 0.744, sb + 0.81, 0.03, paint); box(pl.n, pl.d, s + 0.93, s + 2.47, sb + 2.72, sb + 2.79, 0.03, paint);
          box(pl.n, pl.d, s + 0.93, s + 1.0, sb + 0.81, sb + 2.72, 0.03, paint); box(pl.n, pl.d, s + 2.4, s + 2.47, sb + 0.81, sb + 2.72, 0.03, paint);
          box(pl.n, pl.d, s + 1.0, s + 2.4, sb + 1.72, sb + 1.82, 0.035, paint); box(pl.n, pl.d, s + 1.675, s + 1.725, sb + 0.81, sb + 2.72, 0.025, paint);
          { const tx = -pl.n.z, tz = pl.n.x, o = pl.d + 0.012, P = (s_, y) => [pl.n.x * o + tx * s_, y, pl.n.z * o + tz * s_], a0 = s + 1.0, a1 = s + 2.4, y0_ = sb + 0.81, y1_ = sb + 2.72, W = a1 - a0, H = y1_ - y0_, sd = -(1 + ((Math.abs(Math.round(s * 7.3 + sb * 13.1 + pl.d * 3.7)) % 997)));   // the glass, with a room behind it (negative seed: a flat, not a shop)
            const q = [[a0, y0_, 0, 0], [a1, y0_, W, 0], [a1, y1_, W, H], [a0, y0_, 0, 0], [a1, y1_, W, H], [a0, y1_, 0, H]];
            for (const [s_, y, u, v] of q) { gpos.push(...P(s_, y)); groom.push(u, v, W, H); gfr.push(tx, tz, pl.n.x, pl.n.z); gsd.push(sd); } }
        }
      }
      band(eave - 0.42, eave - 0.18, 0.12, dark); band(eave - 0.2, eave - 0.02, 0.3, stone, 0.1);   // cornice: a frieze and a projecting cap
    }
  }
  if (!pos.length) return null;
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); g.computeVertexNormals();
  const mesh = new THREE.Mesh(g, new THREE.MeshStandardMaterial({ name: 'mat_facade_trim', vertexColors: true, roughness: 0.85, side: THREE.DoubleSide }));
  mesh.name = 'street_facade_trim'; mesh.castShadow = true; mesh.receiveShadow = true;
  if (apos.length) { const ag = new THREE.BufferGeometry(); ag.setAttribute('position', new THREE.Float32BufferAttribute(apos, 3)); ag.setAttribute('color', new THREE.Float32BufferAttribute(acol, 4));
    const ao = new THREE.Mesh(ag, new THREE.MeshBasicMaterial({ name: 'mat_wall_contact', vertexColors: true, transparent: true, depthWrite: false, side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 }));
    ao.name = 'street_wall_contact'; ao.renderOrder = 1; mesh.add(ao); }
  if (!gpos.length) return mesh;
  const G = new THREE.Group(); G.name = 'street_facade_dressing'; G.add(mesh);
  const gg = new THREE.BufferGeometry(); gg.setAttribute('position', new THREE.Float32BufferAttribute(gpos, 3)); gg.computeVertexNormals();
  gg.setAttribute('aRoom', new THREE.Float32BufferAttribute(groom, 4)); gg.setAttribute('aFrame', new THREE.Float32BufferAttribute(gfr, 4)); gg.setAttribute('aSeed', new THREE.Float32BufferAttribute(gsd, 1));
  const glass = new THREE.Mesh(gg, shopInteriorMat(THREE));
  glass.name = 'street_shop_glass'; glass.receiveShadow = true; G.add(glass);
  const sg = new THREE.BufferGeometry(); sg.setAttribute('position', new THREE.Float32BufferAttribute(spos, 3)); sg.setAttribute('uv', new THREE.Float32BufferAttribute(suv, 2)); sg.computeVertexNormals();
  const sign = new THREE.Mesh(sg, new THREE.MeshStandardMaterial({ name: 'mat_shop_sign', map: shopSigns(THREE), transparent: true, roughness: 0.6, side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -4 }));
  sign.name = 'street_shop_signs'; G.add(sign);
  return G;
}

/* granite kerbs along the carriageway's edge near the entrance (graphics review r6: "no kerbs, no road edge" - the tarmac met the
   flags in a bare seam). An edge of the road's triangles is a kerb only where no road lies just beyond it (not across a junction
   or where one road tile meets the next). */
/** a test for whether a spot lies on the city's carriageway (not its pavements): (x, z, y) -> boolean */
export function roadProbe(THREE, group) {
  group.updateMatrixWorld(true);
  const roads = []; group.traverse((m) => { if (m.isMesh && /^roads/.test(m.name)) roads.push(m); });
  const isRoad = (m, fi) => { const mt = Array.isArray(m.material) ? (m.geometry.groups.find((g) => fi * 3 >= g.start && fi * 3 < g.start + g.count) || {}).materialIndex : null; const x = mt == null ? m.material : m.material[mt]; return !!x && /road/.test(x.name || '') && !/pavement/.test(x.name || ''); };
  const rc = new THREE.Raycaster(), o = new THREE.Vector3(), dn = new THREE.Vector3(0, -1, 0);
  const f = (x, z, y) => { o.set(x, y + 3, z); rc.set(o, dn); rc.far = 6; for (const h of rc.intersectObjects(roads, false)) if (isRoad(h.object, h.faceIndex)) { f.y = h.point.y; return true; } return false; };   // (f.y: the carriageway's height at the last hit)
  // a top-down mask of the carriageway round (cx, cz), half-width h m: white flags, black road (the forecourt is cut away over it)
  f.mask = (cx, cz, h, N = 512) => {
    const cv = document.createElement('canvas'); cv.width = cv.height = N; const g = cv.getContext('2d'); g.fillStyle = '#fff'; g.fillRect(0, 0, N, N); g.fillStyle = '#000';
    const v = new THREE.Vector3(), px = (q) => [(q.x - cx) / (2 * h) * N + N / 2, (q.z - cz) / (2 * h) * N + N / 2];
    for (const m of roads) { const G = m.geometry, P = G.attributes.position, I = G.index, n = I ? I.count : P.count;
      for (let k = 0; k < n; k += 3) { if (!isRoad(m, k / 3)) continue; const pts = [0, 1, 2].map((j) => px(v.fromBufferAttribute(P, I ? I.getX(k + j) : k + j).applyMatrix4(m.matrixWorld)));
        if (pts.every(([x]) => x < 0) || pts.every(([x]) => x > N) || pts.every(([, y]) => y < 0) || pts.every(([, y]) => y > N)) continue;
        g.beginPath(); g.moveTo(...pts[0]); g.lineTo(...pts[1]); g.lineTo(...pts[2]); g.closePath(); g.fill(); } }
    g.strokeStyle = '#fff'; g.lineWidth = 4; g.strokeRect(0, 0, N, N);   /* (a white rim: clamped beyond the mask, nothing is cut) */
    const t = new THREE.CanvasTexture(cv); t.flipY = false; t.channel = 1; t.wrapS = t.wrapT = THREE.ClampToEdgeWrapping;
    const D = g.getImageData(0, 0, N, N).data;   // (on the road? - for the walker, who steps down the kerb onto it)
    t.userData.road = (x, z) => { const i = Math.floor((x - cx) / (2 * h) * N + N / 2), j = Math.floor((z - cz) / (2 * h) * N + N / 2); return i >= 0 && j >= 0 && i < N && j < N && D[4 * (j * N + i)] < 128; };
    return t;
  };
  return f;
}

/* the kerb-run lamp columns of the last kerbs() built, so streetFurniture's forecourt lamps keep clear of them (r146: two columns side by side in 09b) */
let _kerbPosts = [];
function kerbs(THREE, group, centre, R = 45) {
  group.updateMatrixWorld(true);
  const roads = []; group.traverse((m) => { if (m.isMesh && /^roads/.test(m.name)) roads.push(m); });
  const isRoad = (m, fi) => { const mt = Array.isArray(m.material) ? (m.geometry.groups.find((g) => fi * 3 >= g.start && fi * 3 < g.start + g.count) || {}).materialIndex : null; const x = mt == null ? m.material : m.material[mt]; return !!x && /road/.test(x.name || '') && !/pavement/.test(x.name || ''); };
  const rc = new THREE.Raycaster(), o = new THREE.Vector3(), dn = new THREE.Vector3(0, -1, 0);
  const roadAt = (x, z, y) => { o.set(x, y + 3, z); rc.set(o, dn); rc.far = 6; for (const h of rc.intersectObjects(roads, false)) if (isRoad(h.object, h.faceIndex)) return true; return false; };
  const lpos = [], cpos = [], cdash = [], grates = [], posts = []; let run = 0, cl = 0, prun = 7; _kerbPosts = posts;
  const pos = [], idx = [], H = 0.13, W = 0.24, a = new THREE.Vector3(), b = new THREE.Vector3(), c = new THREE.Vector3();
  const nrm = [], quad = (p0, p1, p2, p3, nv) => { const n = pos.length / 3; pos.push(...p0, ...p1, ...p2, ...p3); for (let q = 0; q < 4; q++) nrm.push(...nv);
    const ux = p1[0] - p0[0], uy = p1[1] - p0[1], uz = p1[2] - p0[2], vx = p2[0] - p0[0], vy = p2[1] - p0[1], vz = p2[2] - p0[2];   /* wind each quad to face its normal (DoubleSide flips a back face's) */
    if ((uy * vz - uz * vy) * nv[0] + (uz * vx - ux * vz) * nv[1] + (ux * vy - uy * vx) * nv[2] >= 0) idx.push(n, n + 1, n + 2, n, n + 2, n + 3); else idx.push(n, n + 2, n + 1, n, n + 3, n + 2); };
  for (const m of roads) {
    const g = m.geometry, P = g.attributes.position, I = g.index; if (!I) continue; const cnt = new Map(), key = (i, j) => (i < j ? i + ',' + j : j + ',' + i);
    for (let f = 0; f < I.count / 3; f++) { if (!isRoad(m, f)) continue; const t = [I.getX(3 * f), I.getX(3 * f + 1), I.getX(3 * f + 2)];
      for (let e = 0; e < 3; e++) { const i = t[e], j = t[(e + 1) % 3], k = key(i, j); const q = cnt.get(k); if (q) q.n++; else cnt.set(k, { n: 1, i, j, o: t[(e + 2) % 3] }); } }
    // the outward normals summed at each corner, so neighbouring lengths meet in a mitre instead of a sawtooth of
    // offset rectangles (graphics review r25: "the kerb's stepped, sawtooth edge, like stacked rectangles")
    const vn = new Map(), addN = (i, x, z) => { const q = vn.get(i) || [0, 0]; q[0] += x; q[1] += z; vn.set(i, q); };
    for (const { n, i, j, o: ko } of cnt.values()) { if (n !== 1) continue;
      a.fromBufferAttribute(P, i).applyMatrix4(m.matrixWorld); b.fromBufferAttribute(P, j).applyMatrix4(m.matrixWorld); c.fromBufferAttribute(P, ko).applyMatrix4(m.matrixWorld);
      const L = Math.hypot(b.x - a.x, b.z - a.z); if (L < 1e-4) continue; let nx = -(b.z - a.z) / L, nz = (b.x - a.x) / L;
      if ((c.x - (a.x + b.x) / 2) * nx + (c.z - (a.z + b.z) / 2) * nz > 0) { nx = -nx; nz = -nz; } addN(i, nx, nz); addN(j, nx, nz); }
    const miter = (i, nx, nz) => { const q = vn.get(i); if (!q) return [nx * W, nz * W]; const l = Math.hypot(q[0], q[1]); if (l < 1e-6) return [nx * W, nz * W];
      const mx = q[0] / l, mz = q[1] / l, cos = Math.max(0.5, mx * nx + mz * nz); return [mx * W / cos, mz * W / cos]; };
    for (const { n, i, j, o: ko } of cnt.values()) { if (n !== 1) continue;
      a.fromBufferAttribute(P, i).applyMatrix4(m.matrixWorld); b.fromBufferAttribute(P, j).applyMatrix4(m.matrixWorld); c.fromBufferAttribute(P, ko).applyMatrix4(m.matrixWorld);
      const mx = (a.x + b.x) / 2, mz = (a.z + b.z) / 2, L = Math.hypot(b.x - a.x, b.z - a.z); const dc = Math.min(Math.hypot(a.x - centre.x, a.z - centre.z), Math.hypot(b.x - centre.x, b.z - centre.z)); if (L < 0.2 || dc > R) continue;   /* (not under the forecourt's disc, which paves over the road there) */
      let nx = -(b.z - a.z) / L, nz = (b.x - a.x) / L; if ((c.x - mx) * nx + (c.z - mz) * nz > 0) { nx = -nx; nz = -nz; }   // outward, away from the road
      if (roadAt(mx + nx * 0.4, mz + nz * 0.4, (a.y + b.y) / 2)) continue;
      const ya = a.y + 0.005, yb = b.y + 0.005, [oax, oaz] = miter(i, nx, nz), [obx, obz] = miter(j, nx, nz);
      quad([a.x, ya + H, a.z], [b.x, yb + H, b.z], [b.x + obx, yb + H, b.z + obz], [a.x + oax, ya + H, a.z + oaz], [0, 1, 0]);   /* top: one shared up normal, so the short lengths shade as a single stone */
      quad([a.x, ya - 0.05, a.z], [b.x, yb - 0.05, b.z], [b.x, yb + H, b.z], [a.x, ya + H, a.z], [-nx, 0, -nz]);  /* face to the road */
      // double yellow lines in the gutter, and a drain grate every 9 m or so (graphics review r13: "a muddy slab with no markings or gutters")
      for (const off of [0.16, 0.34]) { const ix = -nx * off, iz = -nz * off, jx = -nx * (off + 0.1), jz = -nz * (off + 0.1);
        lpos.push(a.x + ix, ya + 0.008, a.z + iz, b.x + ix, yb + 0.008, b.z + iz, b.x + jx, yb + 0.008, b.z + jz, a.x + jx, ya + 0.008, a.z + jz); }
      /* a dashed white centre line: the carriageway in front of every street shot was a bare grey plane (blind reviews r38 - r40: "a vast empty road") */
      cl += L; if (cl > 4.5) { cl = 0; let w = 0.5; const yy = (a.y + b.y) / 2; while (w < 18 && roadAt(mx - nx * w, mz - nz * w, yy)) w += 0.5;
        const cx = mx - nx * w / 2, cz = mz - nz * w / 2; if (w > 5.5 && w < 18 && !cdash.some(([qx, qz]) => Math.hypot(qx - cx, qz - cz) < 3)) { cdash.push([cx, cz]); const dx = (b.x - a.x) / L * 1.4, dz = (b.z - a.z) / L * 1.4, px = nx * 0.06, pz = nz * 0.06, Y = yy + 0.009;
          cpos.push(cx - dx - px, Y, cz - dz - pz, cx + dx - px, Y, cz + dz - pz, cx + dx + px, Y, cz + dz + pz, cx - dx + px, Y, cz - dz + pz); } }
      /* lamp columns and the odd litter bin along the pavement beyond the forecourt, set back from the kerb face: the streets away from the entrance stood bare (blind review r125: "no street furniture density") */
      prun += L; if (prun > 10 && dc > 14) { const px = mx + nx * 0.62, pz = mz + nz * 0.62; if (!posts.some((q) => Math.hypot(q[0] - px, q[2] - pz) < 11) && !roadAt(px + nx * 0.5, pz + nz * 0.5, (a.y + b.y) / 2)) { prun = 0; posts.push([px, (a.y + b.y) / 2 + H, pz, Math.atan2(-nx, -nz), posts.length % 2 === 1]); } }
      run += L; if (run > 9) { run = 0; grates.push([mx - nx * 0.25, (a.y + b.y) / 2 + 0.01, mz - nz * 0.25, Math.atan2(b.x - a.x, b.z - a.z)]); }
    }
  }
  const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); geo.setIndex(idx); geo.setAttribute('normal', new THREE.Float32BufferAttribute(nrm, 3));
  const k = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ name: 'mat_kerb', color: 0x8f8d88, roughness: 0.8, side: THREE.DoubleSide })); k.name = 'street_kerbs'; k.receiveShadow = true; k.castShadow = true;
  if (cpos.length) { const cg = new THREE.BufferGeometry(), ci = []; for (let n = 0; n < cpos.length / 3; n += 4) ci.push(n, n + 1, n + 2, n, n + 2, n + 3);
    cg.setAttribute('position', new THREE.Float32BufferAttribute(cpos, 3)); cg.setIndex(ci); cg.computeVertexNormals();
    const cm = new THREE.Mesh(cg, new THREE.MeshStandardMaterial({ name: 'mat_road_centre', color: 0xdcdcd4, roughness: 0.7, side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 })); cm.name = 'street_centre_lines'; cm.receiveShadow = true; k.add(cm); }
  if (lpos.length) { const lg = new THREE.BufferGeometry(), li = []; for (let n = 0; n < lpos.length / 3; n += 4) li.push(n, n + 1, n + 2, n, n + 2, n + 3);
    lg.setAttribute('position', new THREE.Float32BufferAttribute(lpos, 3)); lg.setIndex(li); lg.computeVertexNormals();
    const lm = new THREE.Mesh(lg, new THREE.MeshStandardMaterial({ name: 'mat_road_lines', color: 0xd9a514, roughness: 0.7, side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 })); lm.name = 'street_lines'; lm.receiveShadow = true; k.add(lm); }
  if (grates.length) { const gm = new THREE.MeshStandardMaterial({ name: 'mat_grate', color: 0x2a2826, roughness: 0.55, metalness: 0.6 }), sm = new THREE.MeshStandardMaterial({ color: 0x0c0c0c, roughness: 1 });
    for (const [x, y, z, yaw] of grates) { const g = new THREE.Group(); g.add(new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.01, 0.62), sm));
      for (let i = -3; i <= 3; i++) g.add(new THREE.Mesh(new THREE.BoxGeometry(0.035, 0.018, 0.56).translate(i * 0.055, 0.008, 0), gm));
      g.add(new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.016, 0.03).translate(0, 0.008, 0.3), gm), new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.016, 0.03).translate(0, 0.008, -0.3), gm));
      g.position.set(x, y, z); g.rotation.y = yaw + Math.PI / 2; g.name = 'street_grate'; k.add(g); } }
  if (posts.length) {   /* instanced: one draw per part for every column, not a mesh each (the station hand-over budget) */
    const green = new THREE.MeshStandardMaterial({ name: 'mat_lamp_column', color: 0x2b3530, roughness: 0.45, metalness: 0.55 }), lens = new THREE.MeshStandardMaterial({ color: 0xfff3dc, emissive: 0xffe6bf, emissiveIntensity: 0.5, roughness: 0.3 }),
      binM = new THREE.MeshStandardMaterial({ name: 'mat_street_bin', color: 0x1c1d1f, roughness: 0.55, metalness: 0.35 }), bandM = new THREE.MeshStandardMaterial({ color: 0xa8842c, roughness: 0.45, metalness: 0.6 });
    const parts = [[new THREE.CylinderGeometry(0.15, 0.19, 0.9, 10).translate(0, 0.45, 0), green, 0], [new THREE.CylinderGeometry(0.065, 0.11, 7.2, 10).translate(0, 4.5, 0), green, 0],
      [new THREE.CylinderGeometry(0.11, 0.11, 0.08, 10).translate(0, 0.94, 0), green, 0],
      [new THREE.CylinderGeometry(0.035, 0.045, 1.5, 8).rotateX(Math.PI / 2 - 0.12).translate(0, 8.15, 0.72), green, 0],
      [new THREE.BoxGeometry(0.26, 0.11, 0.62).translate(0, 8.22, 1.6), green, 0], [new THREE.BoxGeometry(0.21, 0.025, 0.5).translate(0, 8.155, 1.6), lens, 0],
      [new THREE.CylinderGeometry(0.24, 0.21, 0.82, 14).translate(0.55, 0.41, -0.15), binM, 1], [new THREE.CylinderGeometry(0.265, 0.265, 0.09, 14).translate(0.55, 0.86, -0.15), binM, 1],
      [new THREE.CylinderGeometry(0.245, 0.245, 0.05, 14).translate(0.55, 0.62, -0.15), bandM, 1]];
    const mtx = new THREE.Matrix4(), qy = new THREE.Quaternion(), up = new THREE.Vector3(0, 1, 0), one = new THREE.Vector3(1, 1, 1), at = new THREE.Vector3();
    const byMat = new Map();   /* merged into one plain mesh per material: an InstancedMesh compiled fresh shader variants and slowed the stairs hand-over */
    for (const [g, m, isBin] of parts) { const src = g.index ? g.toNonIndexed() : g; for (const [x, y, z, yaw, hasBin] of posts) { if (isBin && !hasBin) continue;
        qy.setFromAxisAngle(up, yaw); at.set(x, y, z); mtx.compose(at, qy, one); const c = src.clone().applyMatrix4(mtx); const e = byMat.get(m) || { P: [], N: [], bin: isBin }; e.P.push(...c.attributes.position.array); e.N.push(...c.attributes.normal.array); byMat.set(m, e); c.dispose(); } }
    for (const [m, e] of byMat) { const bg = new THREE.BufferGeometry(); bg.setAttribute('position', new THREE.Float32BufferAttribute(e.P, 3)); bg.setAttribute('normal', new THREE.Float32BufferAttribute(e.N, 3));
      const mm = new THREE.Mesh(bg, m); mm.castShadow = true; mm.receiveShadow = true; mm.name = e.bin ? 'street_bin_row' : 'street_lamp_row'; k.add(mm); }
  }
  return k;
}

/* how far the carriageway is let down below the forecourt's flags, d m from the entrance: a kerb's height in the square, easing out by 30 m */
export const kerbDrop = (d) => 0.145 * (d < 18.5 ? 1 : Math.max(0, (30 - d) / 11.5));

/* cuts a ground mesh away over the carriageway mask (half-width h round centre): the flags stop at the kerb */
export function cutForRoad(THREE, mesh, mask, centre, h) {
  const mats = Array.isArray(mesh.material) ? mesh.material : [mesh.material];
  const cut = mats.map((m) => { const c = m.clone(); c.alphaMap = mask; c.alphaTest = 0.5; return c; }); mesh.material = Array.isArray(mesh.material) ? cut : cut[0];
  mesh.updateMatrixWorld(true); const P = mesh.geometry.attributes.position, uv1 = new Float32Array(P.count * 2), v = new THREE.Vector3();
  for (let i = 0; i < P.count; i++) { v.fromBufferAttribute(P, i).applyMatrix4(mesh.matrixWorld); uv1[2 * i] = (v.x - centre.x) / (2 * h) + 0.5; uv1[2 * i + 1] = (v.z - centre.z) / (2 * h) + 0.5; }
  mesh.geometry.setAttribute('uv1', new THREE.BufferAttribute(uv1, 2));
}

/* a paved forecourt round the entrance and the furniture on it; returns the group */
export function streetFurniture(THREE, centre, y0, blockers, seed, onRoad = null, carTpl = null) {
  const rng = mulberry32(seed + 7), G = new THREE.Group(); G.name = 'street_furniture';
  const pmat = new THREE.MeshStandardMaterial({ name: 'mat_paving', map: paving(THREE, rng), color: 0xd4d0c8, roughness: 0.9, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -1 }); pavingWear(pmat);
  const plaza = new THREE.Mesh(new THREE.RingGeometry(0, 18, 56, 36).rotateX(-Math.PI / 2), pmat)   /* (rings, not a fan of 18 m slivers; 0.5 m rings, as a 1.5 m first ring that crossed the near plane at your feet drew one flat untextured triangle - graphics review r9) */;
  plaza.position.set(centre.x, y0 + 0.035, centre.z); plaza.receiveShadow = true; plaza.name = 'street_plaza'; plaza.updateMatrixWorld(true); groundUVs(THREE, plaza, PAVE_M); G.add(plaza);
  if (onRoad && onRoad.mask) {   // the flags stop at the carriageway, which runs a kerb's height below them (graphics review r22: "asphalt runs into the paving in a raw diagonal")
    G.userData.roadMask = onRoad.mask(centre.x, centre.z, 32); cutForRoad(THREE, plaza, G.userData.roadMask, centre, 32);
  }
  G.userData.paving = pmat;
  // under everything, a ground of the same flags: the city's road and terrain pieces do not quite meet once lowered round the entrance, and the sky showed in the cracks
  { const um = new THREE.MeshStandardMaterial({ name: 'mat_underlay', map: pmat.map, color: 0xb8b4ac, roughness: 0.95 });
    const ul = new THREE.Mesh(new THREE.RingGeometry(0, 160, 64, 40).rotateX(-Math.PI / 2), um); ul.position.set(centre.x, y0 - 0.45, centre.z); ul.name = 'street_underlay'; ul.receiveShadow = true; ul.updateMatrixWorld(true); groundUVs(THREE, ul, PAVE_M); G.add(ul); }
  const green = new THREE.MeshStandardMaterial({ color: 0x1f2a24, roughness: 0.45, metalness: 0.6 });
  const black = new THREE.MeshStandardMaterial({ color: 0x1a1b1d, roughness: 0.5, metalness: 0.5 });
  const glow = new THREE.MeshStandardMaterial({ color: 0xfff1d6, emissive: 0xffe2b0, emissiveIntensity: 0.6, roughness: 0.3 });
  const rc = new THREE.Raycaster(), from = new THREE.Vector3(), dir = new THREE.Vector3();
  const clear = (x, z, r) => {   // nothing solid between the spot and the entrance (short of the entrance building itself), nor within r of it
    if (!blockers.length) return true;
    from.set(x, y0 + 1.2, z); dir.set(centre.x - x, 0, centre.z - z); const d = dir.length(); dir.normalize();
    rc.set(from, dir); rc.far = Math.max(0.5, d - 6); if (rc.intersectObjects(blockers, false).length) return false;   /* (cast from the entrance it began inside the kiosk and hit its walls: every piece was rejected, and the square stood empty - graphics review r2) */
    for (let k = 0; k < 4; k++) { dir.set(Math.cos(k * 1.571), 0, Math.sin(k * 1.571)); rc.set(from, dir); rc.far = r; if (rc.intersectObjects(blockers, false).length) return false; }
    return true;
  };
  const put = (o, x, z, yaw = 0) => { o.position.set(x, y0 + 0.035, z); o.rotation.y = yaw; o.traverse((q) => { if (q.isMesh && !q.userData.noShadow) { q.castShadow = true; q.receiveShadow = true; } }); G.add(o); };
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
  // a zebra crossing over the nearest carriageway, with a Belisha beacon at each kerb: what stands outside a station entrance
  // (graphics review r23: "half the frame is an untextured asphalt sheet")
  const rm = G.userData.roadMask && G.userData.roadMask.userData.road;
  if (rm && onRoad) {
    let best = null; const hits = [];
    for (let k = 0; k < 180; k++) { const a = (k / 180) * Math.PI * 2, cx = Math.cos(a), cz = Math.sin(a);
      for (let r = 4; r < 28; r += 0.25) if (rm(centre.x + cx * r, centre.z + cz * r)) { let w = r; while (w < r + 16 && rm(centre.x + cx * (w + 0.25), centre.z + cz * (w + 0.25))) w += 0.25; hits.push({ r, cx, cz, w: w - r }); break; } }
    /* square across the carriageway: of the headings that reach the near kerb within 3 m of the nearest, the one that crosses the road in the shortest span.
       The nearest heading alone crossed on the skew, its stripes cut off at the kerb on a slant and its far beacon metres along the pavement from them (blind reviews r137 - r138) */
    { const r0 = Math.min(...hits.map((h) => h.r)); for (const h of hits) if (h.r <= r0 + 3 && h.w > 4 && (!best || h.w < best.w - 1e-6 || (Math.abs(h.w - best.w) < 1e-6 && h.r < best.r))) best = h; }
    if (best) { const { cx, cz } = best; while (best.r > 0.5 && rm(centre.x + cx * (best.r - 0.25), centre.z + cz * (best.r - 0.25))) best.r -= 0.25;   /* (back to the true near kerb: the search starts 4 m out, so a road closer than that began the stripes mid-carriageway) */
      let r1 = best.r; while (r1 < best.r + 16 && rm(centre.x + cx * (r1 + 0.25), centre.z + cz * (r1 + 0.25))) r1 += 0.25;
      if (r1 - best.r > 4 && r1 - best.r < 15.5) {
        const tx = -cz, tz = cx, pos = [], ix = [], at = (u, v) => { const x = centre.x + cx * u + tx * v, z = centre.z + cz * u + tz * v; return [x, onRoad(x, z, y0) ? onRoad.y + 0.012 : y0, z]; };
        for (let u = best.r + 0.4; u + 0.5 < r1 - 0.3; u += 1.0) { const n = pos.length / 3; pos.push(...at(u, -1.3), ...at(u, 1.3), ...at(u + 0.5, 1.3), ...at(u + 0.5, -1.3)); ix.push(n, n + 1, n + 2, n, n + 2, n + 3); }
        for (const v of [-1.55, 1.55]) for (let u = best.r + 0.4; u < r1 - 0.5; u += 0.6) { const n = pos.length / 3; pos.push(...at(u, v - 0.05), ...at(u, v + 0.05), ...at(u + 0.3, v + 0.05), ...at(u + 0.3, v - 0.05)); ix.push(n, n + 1, n + 2, n, n + 2, n + 3); }   // the studs' dashed edge lines
        /* the zig-zag lines along each kerb on both approaches: without them the stripes stopped dead in plain asphalt (blind review r139: "zebra crossing ends abruptly") */
        const seg = (u0, v0, u1, v1) => { const du = u1 - u0, dv = v1 - v0, l = Math.hypot(du, dv), nu = -dv / l * 0.05, nv = du / l * 0.05;
          if (!rm(centre.x + cx * u0 + tx * v0, centre.z + cz * u0 + tz * v0) || !rm(centre.x + cx * u1 + tx * v1, centre.z + cz * u1 + tz * v1)) return;
          const n = pos.length / 3; pos.push(...at(u0 - nu, v0 - nv), ...at(u0 + nu, v0 + nv), ...at(u1 + nu, v1 + nv), ...at(u1 - nu, v1 - nv)); ix.push(n, n + 1, n + 2, n, n + 2, n + 3); };
        const kerbU = (v, near) => { const on = (u) => rm(centre.x + cx * u + tx * v, centre.z + cz * u + tz * v);   /* the kerb at v along the road: it curves, and a straight run drifted 2 m off it */
          if (near) { for (let u = best.r - 4; u < best.r + 4; u += 0.1) if (on(u)) return u + 0.45; } else { for (let u = r1 + 4; u > r1 - 4; u -= 0.1) if (on(u)) return u - 0.45; } return null; };
        /* 16 legs of 1 m each side (16 m, the standard run), the kerb line smoothed over its neighbours: legs of 0.75 m on a kerb found to 0.1 m
           jittered into a ragged scribble (blind review r144: "zig-zag road markings are crude polylines"), and legs of 2 m foreshortened
           down the road into a straight line with odd kinks (blind review r145: "the edge line kinks in a sharp zigzag") */
        for (const dir of [1, -1]) for (const sg of [-1, 1]) {
          const K = []; for (let i = 0; i <= 16; i++) K.push(kerbU(sg * (2.1 + i * 1.0), dir > 0));
          /* a least-squares quadratic through the kerb samples, not a 3-point average: the average kept the kerb's 0.1 m steps, and the legs came out at uneven
             angles - "jagged", "irregular, kinked geometry" (blind review r148) */
          const Ks = (() => { const pts = []; K.forEach((k, i) => { if (k != null) pts.push([i, k]); }); if (pts.length < 4) return K.map(() => null);
            const S = [0, 0, 0, 0, 0], R = [0, 0, 0]; for (const [x, y] of pts) { let p = 1; for (let e = 0; e < 5; e++) { S[e] += p; if (e < 3) R[e] += y * p; p *= x; } }
            const A = [[S[0], S[1], S[2], R[0]], [S[1], S[2], S[3], R[1]], [S[2], S[3], S[4], R[2]]];
            for (let c = 0; c < 3; c++) { let m = c; for (let r = c + 1; r < 3; r++) if (Math.abs(A[r][c]) > Math.abs(A[m][c])) m = r; [A[c], A[m]] = [A[m], A[c]]; if (Math.abs(A[c][c]) < 1e-9) return K.map(() => null);
              for (let r = 0; r < 3; r++) if (r !== c) { const f = A[r][c] / A[c][c]; for (let k = c; k < 4; k++) A[r][k] -= f * A[c][k]; } }
            const q = [A[0][3] / A[0][0], A[1][3] / A[1][1], A[2][3] / A[2][2]], lo = pts[0][0], hi = pts[pts.length - 1][0];
            return K.map((k, i) => (i < lo || i > hi ? null : q[0] + q[1] * i + q[2] * i * i)); })();
          for (let i = 0; i < 16; i++) { const ka = Ks[i], kb = Ks[i + 1]; if (ka == null || kb == null) continue;
            seg(ka + dir * (i % 2 ? 0.35 : 0), sg * (2.1 + i * 1.0), kb + dir * (i % 2 ? 0 : 0.35), sg * (2.1 + (i + 1) * 1.0)); } }
        const zg = new THREE.BufferGeometry(); zg.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); zg.setIndex(ix); zg.computeVertexNormals();
        const zm = new THREE.Mesh(zg, new THREE.MeshStandardMaterial({ name: 'mat_zebra', color: 0xe8e6e0, roughness: 0.55, side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 }));
        zm.name = 'street_zebra'; zm.receiveShadow = true; G.add(zm);
        const amber = new THREE.MeshStandardMaterial({ name: 'mat_belisha', color: 0xffa21a, emissive: 0xff8a00, emissiveIntensity: 0.9, roughness: 0.3 }),
          white = new THREE.MeshStandardMaterial({ color: 0xe8e8e4, roughness: 0.5 });
        const beacon = () => { const o = new THREE.Group();
          for (let i = 0; i < 8; i++) o.add(new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.055, 0.3, 12).translate(0, 0.15 + i * 0.3, 0), i % 2 ? white : black));
          o.add(new THREE.Mesh(new THREE.SphereGeometry(0.17, 24, 16).translate(0, 2.58, 0), amber));
          o.add(new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.09, 0.05, 16).translate(0, 2.425, 0), black));   // the collar the globe sits in
          o.add(new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.07, 0.05, 16).translate(0, 2.77, 0), black)); return o; };   // and its cap (an orange ball on a stick read as a toy - blind review r138)
        for (const [u, side] of [[best.r - 0.3, 1], [r1 + 0.3, 1], [best.r - 0.3, -1], [r1 + 0.3, -1]]) {
          const x = centre.x + cx * u + tx * 1.75 * side, z = centre.z + cz * u + tz * 1.75 * side; if (rm(x, z)) continue;
          const b = beacon(); b.name = 'street_belisha'; b.position.set(x, y0 + 0.035, z); b.traverse((q) => { if (q.isMesh) q.castShadow = true; }); G.add(b);
          if (side < 0) break; }
      } }
  }
  const bench = () => {
    const o = new THREE.Group(), wood = new THREE.MeshStandardMaterial({ color: 0x6b4a30, roughness: 0.75 });
    for (let i = 0; i < 4; i++) o.add(new THREE.Mesh(new THREE.BoxGeometry(1.8, 0.04, 0.09).translate(0, 0.45, -0.15 + i * 0.1), wood));
    for (let i = 0; i < 2; i++) o.add(new THREE.Mesh(new THREE.BoxGeometry(1.8, 0.09, 0.04).translate(0, 0.62 + i * 0.13, 0.24), wood));
    for (const x of [-0.8, 0.8]) o.add(new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.45, 0.5).translate(x, 0.225, 0.04), black), new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.4, 0.05).translate(x, 0.64, 0.26), black));
    return o;
  };
  let lamps = 0, bins = 0, benches = 0;
  for (let k = 0; k < 24; k++) {
    const a = (k / 24) * Math.PI * 2 + rng() * 0.12, r = 8.5 + rng() * 6.5, x = centre.x + Math.cos(a) * r, z = centre.z + Math.sin(a) * r;
    if (!clear(x, z, 1.2)) continue;
    if (onRoad && [[0, 0], [1.3, 0], [-1.3, 0], [0, 1.3], [0, -1.3]].some(([dx, dz]) => onRoad(x + dx, z + dz, y0))) continue;   /* (once the road showed through the forecourt, a lamp post stood in the carriageway - graphics review r7) */
    const face = Math.atan2(centre.x - x, centre.z - z);
    if (k % 4 === 0 && lamps < 6) { if (onRoad && _kerbPosts.some((q) => Math.hypot(q[0] - x, q[2] - z) < 8)) continue; const l = lamp(); put(l, x, z, face + Math.PI / 2); l.name = 'street_forecourt_lamp'; lamps++; }
    else if (k % 6 === 1 && bins < 4) { put(bin(), x, z); bins++; }
    else if (k % 8 === 3 && benches < 3) { put(bench(), x, z, face + Math.PI); benches++; }
    else if (r > 12.5) put(bollard(), x, z);
  }
  // the square's edge with the carriageway: a line of bollards where the flags give onto the road (graphics review r17: "the plaza runs into the road with no edge")
  if (onRoad) { let nb = 0;
    for (let k = 0; k < 120 && nb < 28; k++) { const a = (k / 120) * Math.PI * 2, cx = Math.cos(a), cz = Math.sin(a);
      for (let r = 6; r <= 17.5; r += 0.5) { const x = centre.x + cx * r, z = centre.z + cz * r;
        if (onRoad(x, z, y0)) break;
        if (onRoad(x + cx * 0.9, z + cz * 0.9, y0)) { if (clear(x, z, 0.4) && !G.children.some((q) => q.name === 'street_bollard' && Math.hypot(q.position.x - x, q.position.z - z) < 1.5)) { const b = bollard(); put(b, x, z); b.name = 'street_bollard'; nb++; } break; } } } }
  // stone planters with clipped box shrubs: something to stand among in the open middle of the square
  { const stoneM = new THREE.MeshStandardMaterial({ name: 'mat_planter', color: 0xb9ad98, roughness: 0.9 }), soilM = new THREE.MeshStandardMaterial({ color: 0x3a2e24, roughness: 1 }),
      shrubM = new THREE.MeshStandardMaterial({ name: 'mat_shrub', color: 0x3d5a2c, roughness: 0.9, map: leafTex(THREE) });
    const planter = () => { const o = new THREE.Group(), L = 2.2, W = 0.9;
      o.add(new THREE.Mesh(new THREE.BoxGeometry(L, 0.55, W).translate(0, 0.275, 0), stoneM), new THREE.Mesh(new THREE.BoxGeometry(L + 0.12, 0.08, W + 0.12).translate(0, 0.59, 0), stoneM), new THREE.Mesh(new THREE.BoxGeometry(L - 0.1, 0.02, W - 0.1).translate(0, 0.6, 0), soilM));
      for (let i = 0; i < 4; i++) { const g = new THREE.IcosahedronGeometry(0.42 + rng() * 0.1, 2), P = g.attributes.position, ph = rng() * 9;
        for (let j = 0; j < P.count; j++) { const X = P.getX(j), Y = P.getY(j), Z = P.getZ(j), f = 0.9 + 0.1 * Math.sin(X * 9 + ph) * Math.sin(Y * 8 + Z * 7); P.setXYZ(j, X * f, Y * f * 0.8, Z * f); }
        const mg = mergeVerts(THREE, g); mg.computeVertexNormals(); o.add(new THREE.Mesh(mg.translate(-0.78 + i * 0.52, 0.86, (rng() - 0.5) * 0.12), shrubM)); }
      return o; };
    let np = 0;
    for (let k = 0; k < 30 && np < 4; k++) { const a = (k / 30) * Math.PI * 2 * 2 + 0.4 + rng() * 0.2, r = 9.5 + rng() * 4, x = centre.x + Math.cos(a) * r, z = centre.z + Math.sin(a) * r;
      if (!clear(x, z, 1.8) || G.children.some((q) => q !== G.children[0] && q.name !== 'street_underlay' && Math.hypot(q.position.x - x, q.position.z - z) < 3)) continue;
      if (onRoad && [[0, 0], [1.8, 0], [-1.8, 0], [0, 1.8], [0, -1.8]].some(([dx, dz]) => onRoad(x + dx, z + dz, y0))) continue;
      const pl = planter(); put(pl, x, z, Math.atan2(centre.x - x, centre.z - z) + Math.PI / 2); pl.name = 'street_planter'; np++; } }
  // the everyday clutter of a Glasgow pavement: a row of Sheffield cycle stands, a green roadside cabinet and a cafe's A-board (blind
  // reviews r128, r129: "large empty paved areas", "almost no props or clutter")
  { const taken = (x, z, d) => G.children.some((q) => q !== G.children[0] && q.name !== 'street_underlay' && Math.hypot(q.position.x - x, q.position.z - z) < d);
    const nearRoad = (x, z, r) => onRoad && [[0, 0], [r, 0], [-r, 0], [0, r], [0, -r]].some(([dx, dz]) => onRoad(x + dx, z + dz, y0));
    let aoM = null;   /* a soft dark smudge under each hoop: a 2.4 cm tube is below the sun's shadow-map texel, so the stands cast nothing and floated (blind review r142) */
    if (typeof document !== 'undefined') { const cv = document.createElement('canvas'); cv.width = 64; cv.height = 16; const g = cv.getContext('2d'), id = g.createImageData(64, 16);
      for (let y = 0; y < 16; y++) for (let x = 0; x < 64; x++) { const fy = 1 - Math.abs((y + 0.5) / 8 - 1), fx = Math.min(1, Math.min(x + 0.5, 63.5 - x) / 8), v = Math.round(255 * fy * fy * fx), k = (y * 64 + x) * 4; id.data[k] = id.data[k + 1] = id.data[k + 2] = v; id.data[k + 3] = 255; }
      g.putImageData(id, 0, 0);   /* (grey, not alpha: an alphaMap is read from its green channel) */
      aoM = new THREE.MeshBasicMaterial({ name: 'mat_stand_ao', color: 0x000000, alphaMap: new THREE.CanvasTexture(cv), transparent: true, opacity: 0.7, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2 }); }
    const stands = () => { const o = new THREE.Group();
      for (let i = 0; i < 4; i++) { const c = new THREE.CatmullRomCurve3([new THREE.Vector3(-0.35, -0.05, 0), new THREE.Vector3(-0.35, 0.62, 0), new THREE.Vector3(-0.25, 0.8, 0), new THREE.Vector3(0.25, 0.8, 0), new THREE.Vector3(0.35, 0.62, 0), new THREE.Vector3(0.35, -0.05, 0)], false, 'catmullrom', 0.2);
        o.add(new THREE.Mesh(new THREE.TubeGeometry(c, 24, 0.024, 8, false).translate(0, 0, -1.35 + i * 0.9), black));
        for (const x of [-0.35, 0.35]) o.add(new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.06, 0.02, 12).translate(x, 0.01, -1.35 + i * 0.9), black));
        if (aoM) { const sh = new THREE.Mesh(new THREE.PlaneGeometry(0.95, 0.26).rotateX(-Math.PI / 2).translate(0, 0.004, -1.35 + i * 0.9), aoM); sh.userData.noShadow = true; sh.renderOrder = 1; o.add(sh); } }   /* (sunk 5 cm and set in a cast collar: on bare tube ends the hoops read as floating - blind review r142) */
      return o; };
    const cabinet = () => { const o = new THREE.Group();
      o.add(new THREE.Mesh(new THREE.BoxGeometry(1.1, 1.25, 0.45).translate(0, 0.66, 0), green), new THREE.Mesh(new THREE.BoxGeometry(1.18, 0.05, 0.52).translate(0, 1.31, 0), green), new THREE.Mesh(new THREE.BoxGeometry(1.14, 0.06, 0.48).translate(0, 0.03, 0), black));
      for (const x of [-0.27, 0.27]) o.add(new THREE.Mesh(new THREE.BoxGeometry(0.5, 1.1, 0.01).translate(x, 0.68, 0.23), green), new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.12, 0.02).translate(x + (x < 0 ? 0.2 : -0.2), 0.75, 0.24), black));
      return o; };
    let boardM = null;
    if (typeof document !== 'undefined') { const cv = document.createElement('canvas'); cv.width = 128; cv.height = 192; const g = cv.getContext('2d');
      g.fillStyle = '#1d2420'; g.fillRect(0, 0, 128, 192); g.strokeStyle = '#8a6a3a'; g.lineWidth = 6; g.strokeRect(3, 3, 122, 186);
      g.fillStyle = '#f2ead8'; g.textAlign = 'center'; g.font = 'bold 22px Arial, sans-serif'; g.fillText('COFFEE', 64, 40); g.font = '15px Arial, sans-serif';
      ['Flat white', 'Tablet', 'Tattie scone', 'Soup o’ the day'].forEach((t, i) => g.fillText(t, 64, 78 + i * 26)); g.fillStyle = '#e8b04a'; g.font = 'bold 16px Arial, sans-serif'; g.fillText('Open 7 - 6', 64, 180);
      const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; boardM = new THREE.MeshStandardMaterial({ name: 'mat_aboard', map: t, roughness: 0.7 }); }
    const aboard = () => { const o = new THREE.Group();
      for (const s of [-1, 1]) { const f = new THREE.Group(), face = new THREE.Mesh(new THREE.BoxGeometry(0.58, 0.88, 0.025), [black, black, black, black, boardM || black, black]);
        face.position.set(0, 0.44, 0); f.add(face); f.rotation.x = s * 0.17; f.position.z = s * 0.08; if (s < 0) f.rotation.y = Math.PI; o.add(f); }
      return o; };
    const spot = (r0, r1, clr, road, gap, tries = 40) => { for (let k = 0; k < tries; k++) { const a = rng() * 6.283, r = r0 + rng() * (r1 - r0), x = centre.x + Math.cos(a) * r, z = centre.z + Math.sin(a) * r;
      if (clear(x, z, clr) && !taken(x, z, gap) && !nearRoad(x, z, road)) return [x, z]; } return null; };
    let q = spot(8, 15, 1.6, 2.2, 3.2); if (q) { const o = stands(); put(o, q[0], q[1], Math.atan2(centre.x - q[0], centre.z - q[1]) + Math.PI / 2); o.name = 'street_cycle_stands'; }
    q = spot(11, 17, 0.9, 1.2, 2.5); if (q) { const o = cabinet(); put(o, q[0], q[1], Math.atan2(centre.x - q[0], centre.z - q[1])); o.name = 'street_cabinet'; }
    q = spot(6, 12, 0.6, 1.5, 2.0); if (q) { const o = aboard(); put(o, q[0], q[1], Math.atan2(centre.x - q[0], centre.z - q[1])); o.name = 'street_aboard'; } }
  // street trees in iron grilles round the square (graphics review r12: "an empty plaza, nothing but flags")
  { const bark = new THREE.MeshStandardMaterial({ name: 'mat_bark', color: 0x4a3f35, roughness: 0.95 }), grille = new THREE.MeshStandardMaterial({ color: 0x232426, roughness: 0.6, metalness: 0.5 });
    const leafM = [0x3f5a2a, 0x4b6630, 0x36502a].map((c) => new THREE.MeshStandardMaterial({ name: 'mat_leaves', color: c, roughness: 0.85, map: leafTex(THREE) }));
    const cardM = new THREE.MeshStandardMaterial({ name: 'mat_leaf_cards', map: leafCardTex(THREE), alphaTest: 0.45, side: THREE.DoubleSide, roughness: 0.85, color: 0xb4c49a, vertexColors: true });
    const tree = () => {
      const o = new THREE.Group(), h = 3.0 + rng() * 0.9, blobs = [];   /* (a 2.6 m trunk under a 2 m crown stood half the height of a first-floor sill: blind reviews r112 - r114 'toy trees') */
      o.add(new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.22, h, 10).translate(0, h / 2, 0), bark));
      /* a branching crown (graphics reviews r86 - r91: "lumpy blobs", "faceted blob trees"): limbs forking from the trunk head, a cluster of
         leaf cards at each twig end, and only small dark cores inside so the crown has holes and a ragged edge rather than a solid ball */
      const Y = new THREE.Vector3(0, 1, 0), qq = new THREE.Quaternion(), limbs = [];   /* (one bark mesh per tree: ~165 limb meshes each slowed the station hand-over past the stairs test's 900 ms) */
      const limb = (p0, dir, len, r0, depth) => {
        const p1 = p0.clone().addScaledVector(dir, len), g = new THREE.CylinderGeometry(r0 * 0.62, r0, len, 6).translate(0, len / 2, 0);
        qq.setFromUnitVectors(Y, dir); g.applyQuaternion(qq); g.translate(p0.x, p0.y, p0.z); limbs.push(g.toNonIndexed());
        if (depth === 0) { blobs.push([p1.x, p1.y + 0.1, p1.z, 0.6 + rng() * 0.25]); return; }
        const n = depth >= 2 ? 3 + (rng() < 0.5 ? 1 : 0) : 2;
        for (let k = 0; k < n; k++) { const a = rng() * 6.28, tilt = 0.4 + rng() * 0.6;
          const d = new THREE.Vector3(Math.cos(a) * Math.sin(tilt), Math.cos(tilt), Math.sin(a) * Math.sin(tilt)).lerp(dir, 0.35).normalize();
          limb(p1, d, len * (0.62 + rng() * 0.18), r0 * 0.62, depth - 1); }
      };
      for (let b = 0; b < 4; b++) { const a = (b / 4) * 6.28 + rng() * 0.8, tilt = 0.6 + rng() * 0.35;
        limb(new THREE.Vector3(0, h - 0.15, 0), new THREE.Vector3(Math.cos(a) * Math.sin(tilt), Math.cos(tilt), Math.sin(a) * Math.sin(tilt)), 1.35 + rng() * 0.35, 0.12, 3); }
      { const P = [], N = []; for (const g of limbs) { P.push(...g.attributes.position.array); N.push(...g.attributes.normal.array); g.dispose(); }
        const bg = new THREE.BufferGeometry(); bg.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); bg.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3)); const bm = new THREE.Mesh(bg, bark); bm.castShadow = true; o.add(bm); }
      { let cx = 0, cy = 0, cz = 0; for (const q of blobs) { cx += q[0]; cy += q[1]; cz += q[2]; } cx /= blobs.length; cy /= blobs.length; cz /= blobs.length;
        for (let c = 0; c < 6; c++) { const r = 0.75 + rng() * 0.25,   /* (0.7 - 1.0: the dark cores were the lumps every review saw; the sprigs now carry the crown's volume) */ g = new THREE.IcosahedronGeometry(r, 2), P = g.attributes.position, ph = rng() * 9;
          for (let i = 0; i < P.count; i++) { const X = P.getX(i), Yv = P.getY(i), Z = P.getZ(i), j = 0.8 + 0.2 * Math.sin(X * 4.1 + ph) * Math.sin(Yv * 3.7 - ph) * Math.sin(Z * 4.4 + 1.3); P.setXYZ(i, X * j, Yv * j * 0.8, Z * j); }
          const mg = mergeVerts(THREE, g); mg.computeVertexNormals(); const a = (c / 6) * 6.28 + ph;
          o.add(new THREE.Mesh(mg.translate(cx + Math.cos(a) * 1.1, cy - 0.5 + rng() * 0.6, cz + Math.sin(a) * 1.2), leafM[2])); } }
      // leaf cards over each blob (graphics review r56: "lumpy sphere clusters"): sprigs that break the outline, lit as the canopy's volume (each card's normal points out from its blob)
      { const P = [], N = [], U = [], C = [], v = new THREE.Vector3(), t1 = new THREE.Vector3(), t2 = new THREE.Vector3(), up = new THREE.Vector3(0, 1, 0);
        for (const [bx, by, bz, br] of blobs) for (let k = 0; k < 22; k++) {   /* (14 cards of 0.42 - 0.74 m: a few big flat sprigs read as "lumpy" - blind review r44) */
          v.set(rng() * 2 - 1, rng() * 1.6 - 0.6, rng() * 2 - 1).normalize(); const sz = 0.28 + rng() * 0.24, cx = bx + v.x * br * 0.86, cy2 = by + v.y * br * 0.86 * 0.85, cz = bz + v.z * br * 0.86;
          const lit = 0.78 + 0.5 * Math.max(0, Math.min(1, (cy2 - by) / br * 0.6 + 0.5 + v.x * 0.15)), hj = rng() * 0.16 - 0.08, tint = [lit * (1 + hj * 1.5), lit * (1 + hj * 0.4), lit * (1 - hj)];   /* the crown shades itself: sprigs underneath darker, those on top lighter, each with its own yellow-to-blue drift */
          t1.set(rng() - 0.5, rng() - 0.5, rng() - 0.5).cross(v).normalize(); t2.crossVectors(v, t1).normalize(); t1.multiplyScalar(sz); t2.multiplyScalar(sz);
          const q = [[-1, -1, 0, 0], [1, -1, 1, 0], [1, 1, 1, 1], [-1, 1, 0, 1]].map(([a_, b_, u_, w_]) => [cx + t1.x * a_ + t2.x * b_ + v.x * 0.1 * (1 - Math.abs(a_ * b_)), cy2 + t1.y * a_ + t2.y * b_, cz + t1.z * a_ + t2.z * b_, u_, w_]);
          for (const i of [0, 1, 2, 0, 2, 3]) { P.push(q[i][0], q[i][1], q[i][2]); N.push(v.x * 0.8 + up.x * 0.2, v.y * 0.8 + 0.2, v.z * 0.8); U.push(q[i][3], q[i][4]); C.push(...tint); } }
        const cg = new THREE.BufferGeometry(); cg.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); cg.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3)); cg.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2)); cg.setAttribute('color', new THREE.Float32BufferAttribute(C, 3));
        const cm = new THREE.Mesh(cg, cardM); cm.castShadow = true; o.add(cm); }
      o.add(new THREE.Mesh(new THREE.BoxGeometry(1.2, 0.03, 1.2).translate(0, 0.015, 0), grille));
      return o;
    };
    /* the crown, 3 - 5 m up, against the shop fascias: clear() looks at waist height only, and a tree stood in front of one with its sign split round the leaves (blind reviews r143, r144: "BOOKS  ER") */
    const crownClear = (x, z, r, hs = [4.2]) => { if (!blockers.length) return true; for (const hy of hs) { from.set(x, y0 + hy, z); for (let k = 0; k < 16; k++) { dir.set(Math.cos(k * 0.3927), 0, Math.sin(k * 0.3927)); rc.set(from, dir); rc.far = r; if (rc.intersectObjects(blockers, false).length) return false; } } return true; };
    let trees = 0;
    for (let k = 0; k < 80 && trees < 5; k++) {   /* (80 sites, from 40: the crown test turns more of them away) */
      const a = (k / 80) * Math.PI * 2 * 3 + rng() * 0.3, r = 11 + rng() * 5, x = centre.x + Math.cos(a) * r, z = centre.z + Math.sin(a) * r;
      if (!clear(x, z, 2.2) || !crownClear(x, z, 2.8) || G.children.some((q) => q !== G.children[0] && q.name !== 'street_underlay' && Math.hypot(q.position.x - x, q.position.z - z) < 2.6)) continue;
      if (onRoad && [[0, 0], [2, 0], [-2, 0], [0, 2], [0, -2]].some(([dx, dz]) => onRoad(x + dx, z + dz, y0))) continue;
      const t = tree();   /* the crown measured as built, and tested out to its own reach at three heights through it: at one height and a fixed 2.8 m a wide crown still ran through a facade and its fascia (blind review r148) */
      { const bb = new THREE.Box3().setFromObject(t), rr = Math.max(-bb.min.x, bb.max.x, -bb.min.z, bb.max.z) + 0.35, c0 = Math.max(2.2, bb.min.y + (bb.max.y - bb.min.y) * 0.45);
        if (!crownClear(x, z, rr, [c0, (c0 + bb.max.y) / 2, bb.max.y - 0.2])) continue; }
      put(t, x, z, rng() * 6.28); t.name = 'street_tree'; trees++;
    }
  }
  // parked cars along the carriageway near the entrance (graphics review r12: "no road, no cars")
  if (onRoad) {
    const paints = [0x7a1f22, 0x1f3550, 0x8e9196, 0x2b2d30, 0x355a3a, 0x3f5f86, 0x5a5f66, 0xc9c6bd], glass = new THREE.MeshStandardMaterial({ name: 'mat_carglass', color: 0x1a2128, roughness: 0.08, metalness: 0.6 });
    const tyre = new THREE.MeshStandardMaterial({ color: 0x141414, roughness: 0.9 }), hub = new THREE.MeshStandardMaterial({ color: 0x9a9ca0, roughness: 0.35, metalness: 0.8 });
    const lampF = new THREE.MeshStandardMaterial({ color: 0xe8e8e0, emissive: 0x404038, roughness: 0.2 }), lampR = new THREE.MeshStandardMaterial({ color: 0x9a1010, emissive: 0x500606, roughness: 0.3 }), trim = new THREE.MeshStandardMaterial({ color: 0x1b1c1e, roughness: 0.6 });
    const lampA = new THREE.MeshStandardMaterial({ color: 0xc87010, emissive: 0x301804, roughness: 0.3 }), seam = new THREE.MeshBasicMaterial({ color: 0x0a0a0a }), plateF = new THREE.MeshStandardMaterial({ color: 0xeeeeea, roughness: 0.5 }), plateR = new THREE.MeshStandardMaterial({ color: 0xe8c020, roughness: 0.5 });
    const aoMat = new THREE.MeshBasicMaterial({ color: 0x000000, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -3, polygonOffsetUnits: -3,
      alphaMap: canvasTex(THREE, 128, 64, (g, w, h) => { g.fillStyle = '#000'; g.fillRect(0, 0, w, h); g.filter = 'blur(9px)'; g.fillStyle = '#d8d8d8'; g.fillRect(w * 0.16, h * 0.2, w * 0.68, h * 0.6); g.filter = 'none'; }) });
    const car = (paint) => {
      const o = new THREE.Group(), L = 3.8 + rng() * 0.5, W = 1.78, body = new THREE.MeshStandardMaterial({ name: 'mat_carpaint', color: paint, roughness: 0.28, metalness: 0.55 });
      if (carTpl) {   /* the modelled hatchback (tools/make_car.py, built in Blender): every blind review from r104 to r110 called the built-up cars "low-poly boxes" */
        const m = carTpl.clone(true); m.scale.x = L / 4.1; o.add(m);
        m.traverse((q) => { if (!q.isMesh) return; const sw = (mt) => (mt && mt.name === 'mat_carpaint' ? body : mt && mt.name === 'mat_carglass' ? glass : mt);
          q.material = Array.isArray(q.material) ? q.material.map(sw) : sw(q.material); });
        { const ao = new THREE.Mesh(new THREE.PlaneGeometry(L + 0.7, W + 0.6).rotateX(-Math.PI / 2).translate(0, 0.012, 0), aoMat); ao.renderOrder = 1; o.add(ao); }
        return o;
      }
      // a side profile extruded across the car and rounded at its edges - bonnet, raked screen, roof, boot - with the glasshouse
      // set in from the flanks and dark wheel arches (graphics review r27: "the parked car is a low-poly brick")
      const ext = (pts, depth, bev, mat) => { const sh = new THREE.Shape(pts.map(([x, y]) => new THREE.Vector2(x * L, y)));
        const g = new THREE.ExtrudeGeometry(sh, { depth: depth - 2 * bev, bevelEnabled: true, bevelThickness: bev, bevelSize: bev, bevelSegments: 3, curveSegments: 4 }); g.translate(0, 0, -(depth - 2 * bev) / 2);
        { const P = g.attributes.position; for (let i = 0; i < P.count; i++) { const x = P.getX(i), y = P.getY(i), u = Math.min(1, Math.abs(x) / (L / 2 + 0.1));   /* plan-view curve to the ends and tumblehome over the waist: a straight extrusion read as "boxy, low-poly blocks" (blind reviews r87 - r90) */
          P.setZ(i, P.getZ(i) * (1 - 0.1 * Math.pow(u, 3)) * (1 - 0.16 * Math.max(0, Math.min(1, (y - 0.88) / 0.6)))); } }
        g.computeVertexNormals(); return new THREE.Mesh(g, mat); };
      o.add(ext([[-0.5, 0.3], [0.5, 0.3], [0.5, 0.62], [0.47, 0.78], [0.38, 0.86], [0.2, 0.93], [-0.3, 0.96], [-0.47, 0.93], [-0.5, 0.78]], W, 0.08, body));
      o.add(ext([[0.19, 0.93], [0.04, 1.4], [-0.21, 1.42], [-0.34, 0.95]], W * 0.84, 0.05, glass));
      o.add(ext([[0.05, 1.39], [0.03, 1.45], [-0.2, 1.47], [-0.225, 1.4]], W * 0.86, 0.04, body));   /* the roof panel over the glass */
      o.add(new THREE.Mesh(new THREE.BoxGeometry(L * 0.72, 0.13, W + 0.04).translate(0, 0.34, 0), trim));   /* sills */ for (const ex of [-1, 1]) o.add(new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.13, W * 0.9).translate(ex * (L / 2 - 0.09), 0.34, 0), trim));   /* bumpers, as narrow as the tapered ends */
      const arch = new THREE.MeshBasicMaterial({ color: 0x050505, side: THREE.DoubleSide });
      for (const sx of [-1, 1]) for (const sz of [-1, 1]) o.add(new THREE.Mesh(new THREE.CircleGeometry(0.4, 16, 0, Math.PI).translate(sx * L * 0.33, 0.31, sz * (W / 2 + 0.005)), arch));
      for (const sx of [-1, 1]) for (const sz of [-1, 1]) { const w = new THREE.Mesh(new THREE.CylinderGeometry(0.31, 0.31, 0.2, 16).rotateX(Math.PI / 2).translate(sx * L * 0.33, 0.31, sz * (W / 2 - 0.08)), tyre); o.add(w);
        o.add(new THREE.Mesh(new THREE.CylinderGeometry(0.17, 0.17, 0.21, 12).rotateX(Math.PI / 2).translate(sx * L * 0.33, 0.31, sz * (W / 2 - 0.07)), hub)); }
      { const ao = new THREE.Mesh(new THREE.PlaneGeometry(L + 0.7, W + 0.6).rotateX(-Math.PI / 2).translate(0, 0.012, 0), aoMat); ao.renderOrder = 1; o.add(ao); }   // contact shade: the car sat on its sun shadow alone and read as floating (graphics review r23)
      /* the outline's bevel grows the body 8 cm past +-L/2, which buried the lamps inside it: blind review r30 saw the back of a car as a blank white slab ("placeholder art") */
      const X = L / 2 + 0.075, box = (w, h, d, x, y, z, m) => { const q = new THREE.Mesh(new THREE.BoxGeometry(w, h, d).translate(x, y, z), m); o.add(q); return q; };
      for (const sz of [-1, 1]) { box(0.04, 0.15, 0.4, X, 0.7, sz * 0.58, lampF); box(0.04, 0.17, 0.34, -X - 0.01, 0.74, sz * 0.6, lampR); box(0.03, 0.05, 0.14, -X - 0.012, 0.62, sz * 0.62, lampA); }
      box(0.03, 0.14, 0.62, X + 0.005, 0.52, 0, trim);   /* grille and front plate */ box(0.02, 0.11, 0.5, X + 0.025, 0.44, 0, plateF); box(0.02, 0.11, 0.5, -X - 0.02, 0.56, 0, plateR);   /* rear plate, yellow */
      for (const sz of [-1, 1]) { const zz = sz * (W / 2 + 0.006);
        box(L * 0.9, 0.05, 0.012, 0, 0.55, zz, trim);   /* rubbing strip */
        for (const fx of [0.13, -0.17]) box(0.012, 0.5, 0.01, fx * L, 0.68, zz, seam);   /* door shut lines */
        for (const fx of [0.05, -0.27]) box(0.12, 0.025, 0.02, fx * L, 0.8, sz * (W / 2 + 0.012), trim);   /* door handles */
        box(0.1, 0.1, 0.16, 0.17 * L, 0.98, sz * (W / 2 + 0.08), body); }   /* mirrors */
      return o;
    };
    let cars = 0; const spots = [];
    for (let k = 0; k < 1400 && cars < 24; k++) {   /* (24, packed to the near kerbs: with 14 spread over 20 - 65 m, shot 09b looked over an empty carriageway - blind review r29) */
      const a = rng() * Math.PI * 2, r = 20 + Math.pow(rng(), 1.6) * 50, x = centre.x + Math.cos(a) * r, z = centre.z + Math.sin(a) * r;
      if (!onRoad(x, z, y0)) continue; const y = onRoad.y; /* (beyond the forecourt disc: it paves over the road, and a car inside it stood on the flags) */
      let best = null;   // the heading along which the road runs: the car's length on the road, and road on one side only (so it parks at a kerb)
      for (let h = 0; h < 12; h++) { const th = (h / 12) * Math.PI, cx = Math.cos(th), cz = Math.sin(th);
        if (![-2.6, 2.6].every((s) => onRoad(x + cx * s, z + cz * s, y0))) continue;
        for (const side of [-1, 1]) if (onRoad(x - cz * side * 2.2, z + cx * side * 2.2, y0) && !onRoad(x + cz * side * 1.6, z - cx * side * 1.6, y0)) { best = { th, side }; break; }
        if (best) break; }
      if (!best || spots.some(([px, pz]) => Math.hypot(px - x, pz - z) < 5.4) || !clear(x, z, 1.4)) continue;
      { const cx = Math.cos(best.th), cz = Math.sin(best.th);   /* all four corners on the carriageway: on a curving kerb the centre-line test passed while a corner hung over the edge, and blind review r147 saw "a car half on the road edge" */
        if (![-2.25, 2.25].every((s) => [-1.05, 1.05].every((t) => onRoad(x + cx * s - cz * t, z + cz * s + cx * t, y0)))) continue; }
      const c = car(paints[cars % paints.length]); c.traverse((q) => { if (q.isMesh) { q.castShadow = true; q.receiveShadow = true; } });
      c.position.set(x - Math.sin(best.th) * best.side * -0.15, y + 0.01, z); c.rotation.y = -best.th + (rng() < 0.5 ? Math.PI : 0); c.name = 'street_car'; G.add(c); spots.push([x, z]); cars++;
    }
    // lamp columns down the pavements, one every 20 m or so at the kerb, the lantern out over the road
    // (graphics review r27: "fill it with lamp columns at ~25 m spacing")
    const posts = []; G.children.forEach((q) => { if (q.name === 'street_lamp') posts.push([q.position.x, q.position.z]); });
    /* nor within 10 m of the kerb runs' columns or the forecourt's own lamps, which this loop did not see: a road lamp stood 6 m from a kerb one and the two read as a doubled pair down the street (blind review r146) */
    const others = _kerbPosts.map((q) => [q[0], q[2]]); G.children.forEach((q) => { if (q.name === 'street_forecourt_lamp') others.push([q.position.x, q.position.z]); });
    for (let k = 0; k < 900 && posts.length < 26; k++) {
      const a = rng() * Math.PI * 2, r = 16 + rng() * 60, x = centre.x + Math.cos(a) * r, z = centre.z + Math.sin(a) * r;
      if (onRoad(x, z, y0) || posts.some(([px, pz]) => Math.hypot(px - x, pz - z) < 18) || others.some(([px, pz]) => Math.hypot(px - x, pz - z) < 10)) continue;
      let dir = null; for (let h = 0; h < 16 && !dir; h++) { const th = (h / 16) * Math.PI * 2, cx = Math.cos(th), cz = Math.sin(th); if (onRoad(x + cx * 0.7, z + cz * 0.7, y0) && onRoad(x + cx * 3, z + cz * 3, y0) && !onRoad(x - cx * 0.8, z - cz * 0.8, y0)) dir = th; }
      if (dir == null || !clear(x, z, 0.6)) continue;
      const gy = onRoad.y != null ? onRoad.y : y0, l = lamp(); put(l, x, z, -dir); l.position.y = Math.max(y0 - 4, Math.min(y0 + 4, gy + 0.15)); l.name = 'street_lamp'; posts.push([x, z]);
    }
  }
  return G;
}

/* The city ground (terrain, road layer, the forecourt above) is built over the entrance model's own paved square and
 * stairwell, and covered it: you saw handrails standing out of the tarmac. A stencil mask the shape of that square
 * (convex hull of its 'pavement' mesh, just above the ground) is drawn first; the ground skips the masked pixels. */
export function maskEntranceGround(THREE, group, kiosk, y0) {
  // The mask is the stairwell's footprint (the entrance's own square is now paved like the forecourt, so the ground need only
  // give way over the stairs). It sits at the pavement's top: 0.12 m up, its far edge projected past the square's from eye
  // height and the sky showed in the sliver between.
  const src = kiosk && (kiosk.getObjectByName('stair_well') || kiosk.getObjectByName('pavement')); if (!src) return null;
  kiosk.updateMatrixWorld(true);
  const v = new THREE.Vector3(), pts = [];
  src.traverse((m) => { if (!m.isMesh || !m.geometry) return; const P = m.geometry.attributes.position; for (let i = 0; i < P.count; i++) { v.fromBufferAttribute(P, i).applyMatrix4(m.matrixWorld); pts.push([v.x, v.z]); } });
  if (pts.length < 3) return null;
  pts.sort((a, b) => a[0] - b[0] || a[1] - b[1]);
  const cr = (o, a, b) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]), lo = [], hi = [];
  for (const p of pts) { while (lo.length >= 2 && cr(lo[lo.length - 2], lo[lo.length - 1], p) <= 0) lo.pop(); lo.push(p); }
  for (let i = pts.length - 1; i >= 0; i--) { const p = pts[i]; while (hi.length >= 2 && cr(hi[hi.length - 2], hi[hi.length - 1], p) <= 0) hi.pop(); hi.push(p); }
  const hull = lo.slice(0, -1).concat(hi.slice(0, -1)); if (hull.length < 3) return null;
  const shape = new THREE.Shape(hull.map(([x, z]) => new THREE.Vector2(x, -z)));
  const geo = new THREE.ShapeGeometry(shape).rotateX(-Math.PI / 2); geo.translate(0, y0 + 0.04, 0);
  const mask = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ side: THREE.DoubleSide, colorWrite: false, depthWrite: false, stencilWrite: true, stencilRef: 1, stencilFunc: THREE.AlwaysStencilFunc, stencilZPass: THREE.ReplaceStencilOp }));
  mask.name = 'entrance_ground_mask'; mask.renderOrder = -10; mask.frustumCulled = false; group.add(mask);
  const skip = (mt) => { mt.stencilWrite = true; mt.stencilRef = 1; mt.stencilFunc = THREE.NotEqualStencilFunc; mt.stencilWriteMask = 0; mt.stencilFail = mt.stencilZFail = mt.stencilZPass = THREE.KeepStencilOp; mt.needsUpdate = true; };
  const seen = new Set();
  group.traverse((m) => {
    if (!m.isMesh || !(/^(terrain|roads|green)/.test(m.name) || /^street_(plaza|underlay)$/.test(m.name))) return;
    for (const mt of Array.isArray(m.material) ? m.material : [m.material]) if (mt && !seen.has(mt)) { seen.add(mt); skip(mt); }
  });
  return mask;
}

/* A sky dome: a Glasgow afternoon - pale blue overhead, hazy warm white at the horizon, banks of cumulus and a thin cirrus veil
 * (graphics review r2: the flat blue fill read as an empty test map). Equirectangular canvas on an inside-out sphere, unfogged. */
export function skyDome(THREE, seed) {
  /* a broken stratocumulus deck from tileable value-noise fBm (the painted puffs read as cartoon blobs - graphics review r3):
   * stretched along the horizon, thinning into haze below, each texel lit from above by how much cloud lies over it */
  const rng = mulberry32(seed + 99), W = 1024, H = 256, PX = 256, lat = new Float32Array(PX * 64).map(() => rng());   /* (PX >= the finest octave's period, 8 * 2^5: at 64 the fine octaves read past the lattice, NaN, drawn as black streaks) */
  const vn = (x, y, per) => { const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi, u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const L = (i, j) => lat[(((i % per) + per) % per) + ((j & 63) * PX)];
    return (L(xi, yi) * (1 - u) + L(xi + 1, yi) * u) * (1 - v) + (L(xi, yi + 1) * (1 - u) + L(xi + 1, yi + 1) * u) * v; };
  const fbm = (x, y) => { let s = 0, a = 0.5, f = 1; for (let o = 0; o < 6; o++) { s += a * vn(x * f, y * f, 8 * f); a *= 0.5; f *= 2; } return s; };
  const dens = (x, y) => { const e = y / (H * 0.5); if (e >= 1) return 0; const k = Math.pow(1 - e, 0.6);   // elevation: e 0 zenith .. 1 horizon
    const d = fbm(x / W * 8, (y / (H * 0.5)) * 3.2 / Math.max(0.25, 1 - e * 0.75)); return Math.max(0, Math.min(1, (d - 0.47) * 3.2)) * (0.55 + 0.45 * k); };
  const tex = canvasTex(THREE, W, H, (g) => {
    const img = g.createImageData(W, H), D = img.data;
    for (let y = 0; y < H; y++) { const e = Math.min(1, y / (H * 0.5)), sk = [0x6f + 0x5e * e ** 1.6, 0x97 + 0x4a * e ** 1.6, 0xc6 + 0x22 * e ** 1.6];
      for (let x = 0; x < W; x++) { const i = (y * W + x) * 4; let r = sk[0], gg = sk[1], b = sk[2];
        if (y >= H * 0.5) { const t = (y - H * 0.5) / (H * 0.5); r = 0xd8 - 0x18 * t; gg = 0xd9 - 0x18 * t; b = 0xd6 - 0x18 * t; }
        else { const d = dens(x, y); if (d > 0) { const over = dens(x, Math.max(0, y - 5)), lit = 1 - 0.18 * Math.min(1, over * 1.4) + 0.06 * (1 - d);   /* shaded where cloud lies above - never below the sky's own tone (at 0.38 the shaded underside fell to grey 146, darker than the blue round it: a dirty smudge mid-sky, blind review r146) */
          const c = 236 * lit; r += (c - r) * d; gg += (c + 2 - gg) * d; b += (c + 6 - b) * d; } }
        D[i] = r; D[i + 1] = gg; D[i + 2] = b; D[i + 3] = 255; } }
    g.putImageData(img, 0, 0);
  });
  tex.wrapS = THREE.RepeatWrapping;
  const m = new THREE.Mesh(new THREE.SphereGeometry(560, 48, 24), new THREE.MeshBasicMaterial({ map: tex, side: THREE.BackSide, fog: false, depthWrite: false }));
  m.name = 'street_sky'; m.renderOrder = -20; m.frustumCulled = false; return m;
}

/* the far city: rows of tenement blocks, the odd tower and spire, 280 - 520 m out round the entrance, past the loaded city chunks (blind review
 * r119: "a vast empty plane with a hard horizon and nothing in the distance"). Unlit and unfogged, each block's colour already carried most of
 * the way to the horizon haze by its distance (aerial perspective), its faces two-toned so the blocks read as solids, not a cut-out frieze */
export function farSkyline(THREE, seed, groundAt = () => 0) {   // groundAt(x, z): the ground's height under a local point, relative to the group
  const rng = mulberry32(seed + 57), haze = new THREE.Color().setRGB(205 / 255, 225 / 255, 232 / 255, THREE.SRGBColorSpace);
  const box = new THREE.BoxGeometry(1, 1, 1).translate(0, 0.5, 0), roof = new THREE.CylinderGeometry(0.5, 0.5, 1, 3, 1).rotateZ(Math.PI / 2).translate(0, 0.25, 0).scale(1, 1 / 0.75, 1 / 0.866);   // a prism, ridge along x, 0 - 1 high, +-0.5 deep
  roof.computeVertexNormals();
  const spire = new THREE.ConeGeometry(0.5, 1, 6).translate(0, 0.5, 0);
  const tone = (g) => { const N = g.attributes.normal, c = []; for (let i = 0; i < N.count; i++) { const x = N.getX(i), y = N.getY(i), z = N.getZ(i); const k = y > 0.5 ? 1.08 : y < -0.5 ? 0.6 : 0.8 + 0.2 * x + 0.06 * z; c.push(k, k, k); } g.setAttribute('color', new THREE.Float32BufferAttribute(c, 3)); return g; };
  [box, roof, spire].forEach(tone);
  const items = { box: [], roof: [], spire: [] }, base = -8;
  const stone = [[0.36, 0.29, 0.22], [0.38, 0.22, 0.16], [0.3, 0.27, 0.24], [0.42, 0.36, 0.28]], slate = [0.2, 0.21, 0.24];
  for (const R of [290, 345, 410, 480]) {
    const hz = 0.22 + 0.3 * (R - 290) / 190;   /* (0.42 - 0.82 sank them into the sky, a ghost of a tower) */
    for (let a = rng() * 0.05; a < Math.PI * 2; ) {
      const w = 22 + rng() * 34, r = R + (rng() - 0.5) * 30, da = w / r; if (rng() < 0.12) { a += da * 0.7; continue; }   // a gap: a street or park
      const x = Math.sin(a + da / 2) * r, z = Math.cos(a + da / 2) * r, yaw = a + da / 2, d = 11 + rng() * 5;
      const col = stone[Math.floor(rng() * stone.length)], g0 = groundAt(x, z);   /* (set on the ground under it: at Hillhead the hills 300 m out stand 20 m over the entrance, and blocks at its height were buried) */
      if (rng() < 0.07) {   // a tower block or an office slab
        const h = 34 + rng() * 40; items.box.push([x, z, yaw, Math.min(w, 26), h, 16, [0.45, 0.46, 0.47], hz, g0]);
      } else {
        const h = 12 + rng() * 6; items.box.push([x, z, yaw, w, h, d, col, hz, g0]); items.roof.push([x, z, yaw, w, 4 + rng() * 1.5, d, slate, hz, g0 + h]);
        if (rng() < 0.03) { items.box.push([x, z, yaw, 6, h + 14, 6, col, hz, g0]); items.spire.push([x, z, yaw, 6.5, 22, 6.5, slate, hz, g0 + h + 14]); }   // a church tower and its spire
      }
      a += da + 0.004;
    }
  }
  const G = new THREE.Group(); G.name = 'street_far_skyline';
  const o = new THREE.Object3D(), c = new THREE.Color();
  for (const [key, geo] of [['box', box], ['roof', roof], ['spire', spire]]) {
    const L = items[key]; if (!L.length) continue;
    const im = new THREE.InstancedMesh(geo, new THREE.MeshBasicMaterial({ vertexColors: true, fog: false }), L.length);
    L.forEach(([x, z, yaw, sx, sy, sz, col, hz, y = 0], i) => {
      o.position.set(x, key === 'box' ? y + base : y, z); o.rotation.set(0, yaw, 0); o.scale.set(sx, key === 'box' ? sy - base : sy, sz); o.updateMatrix(); im.setMatrixAt(i, o.matrix);
      c.setRGB(...col, THREE.SRGBColorSpace).lerp(haze, hz); im.setColorAt(i, c); });
    im.frustumCulled = false; im.renderOrder = -10; G.add(im);
  }
  return G;
}

/* Rooflines: a moulded cornice along the top edge of every building wall (the walls stopped dead in a flat cut), and chimney
 * stacks with pots at intervals along it - the tenement skyline. Built from the dressed walls' own top edges. */
export function rooflines(THREE, group, centre, seed, R = 140) {
  const rng = mulberry32(seed + 31), pos = [], chim = [], a = new THREE.Vector3(), b = new THREE.Vector3(), c = new THREE.Vector3(), n = new THREE.Vector3(), t = new THREE.Vector3();
  group.updateMatrixWorld(true);
  group.traverse((m) => {
    if (!m.isMesh || !/^buildings/.test(m.name || '')) return;
    const geo = m.geometry, P = geo.attributes.position, NA = geo.attributes.normal, idx = geo.index, cnt = idx ? idx.count : P.count, M = m.matrixWorld;
    const mats = Array.isArray(m.material) ? m.material : [m.material];
    const isWall = (k) => { if (!Array.isArray(m.material)) return /wall_(plain|stone)_dressed/.test(m.material.name || ''); const gp = geo.groups.find((g) => k >= g.start && k < g.start + g.count); return gp && /wall_(plain|stone)_dressed/.test((mats[gp.materialIndex] || {}).name || ''); };
    for (let k = 0; k < cnt; k += 3) {
      if (!isWall(k)) continue;
      const ii = [0, 1, 2].map((j) => idx ? idx.getX(k + j) : k + j), v = [a, b, c];
      ii.forEach((i, j) => v[j].fromBufferAttribute(P, i).applyMatrix4(M));
      if (Math.hypot(a.x - centre.x, a.z - centre.z) > R) continue;
      n.subVectors(b, a).cross(t.subVectors(c, a)); n.y = 0; if (n.lengthSq() < 1e-9) continue; n.normalize();
      if (NA) { t.fromBufferAttribute(NA, ii[0]).transformDirection(M); if (t.x * n.x + t.z * n.z < 0) n.negate(); }   // outward, by the model's own normals (the winding is not to be trusted)
      const top = Math.max(a.y, b.y, c.y), hi = v.filter((p) => Math.abs(p.y - top) < 0.02); if (hi.length !== 2) continue;
      const bot = Math.min(a.y, b.y, c.y); if (top - bot < 4) continue;
      const [p, q] = hi, L = Math.hypot(q.x - p.x, q.z - p.z); if (L < 0.5) continue;
      // profile (offset out from the wall, height below the top): frieze 0.04 out, then a corbel step, then the projecting cap
      const prof = [[0.0, -0.75], [0.05, -0.75], [0.05, -0.38], [0.16, -0.3], [0.26, -0.12], [0.28, 0], [0.0, 0.04]];
      for (let s = 0; s < prof.length - 1; s++) { const [o0, h0] = prof[s], [o1, h1] = prof[s + 1];
        const P0 = [p.x + n.x * o0, top + h0, p.z + n.z * o0], Q0 = [q.x + n.x * o0, top + h0, q.z + n.z * o0], P1 = [p.x + n.x * o1, top + h1, p.z + n.z * o1], Q1 = [q.x + n.x * o1, top + h1, q.z + n.z * o1];
        pos.push(...P0, ...Q0, ...Q1, ...P0, ...Q1, ...P1, ...P0, ...Q1, ...Q0, ...P0, ...P1, ...Q1); }   // both windings: the wall's own winding is not known
      for (let d = 2 + rng() * 4; d < L - 1.5; d += 7 + rng() * 6) if (rng() < 0.55) { const f = d / L; chim.push([p.x + (q.x - p.x) * f - n.x * 0.6, top, p.z + (q.z - p.z) * f - n.z * 0.6, Math.atan2(q.x - p.x, q.z - p.z)]); }
    }
  });
  const out = new THREE.Group(); out.name = 'street_rooflines';
  if (pos.length) { const ge = new THREE.BufferGeometry(); ge.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); ge.computeVertexNormals();
    const cm = new THREE.Mesh(ge, new THREE.MeshStandardMaterial({ name: 'mat_cornice', color: 0xc8b89c, roughness: 0.9 })); cm.castShadow = cm.receiveShadow = true; out.add(cm); }
  if (chim.length) {
    const stack = new THREE.BoxGeometry(1.0, 1.7, 0.6).translate(0, 0.85, 0), pot = new THREE.CylinderGeometry(0.1, 0.12, 0.42, 8);
    const sm = new THREE.MeshStandardMaterial({ name: 'mat_chimney', color: 0x9c7f66, roughness: 0.95 }), pm = new THREE.MeshStandardMaterial({ color: 0x8a4a32, roughness: 0.9 });
    const S = new THREE.InstancedMesh(stack, sm, chim.length), Pt = new THREE.InstancedMesh(pot, pm, chim.length * 3), o = new THREE.Object3D();
    chim.forEach(([x, y, z, yaw], i) => { o.position.set(x, y, z); o.rotation.set(0, yaw, 0); o.scale.set(1, 1, 1); o.updateMatrix(); S.setMatrixAt(i, o.matrix);
      for (let j = 0; j < 3; j++) { o.position.set(x + Math.sin(yaw) * (j - 1) * 0.3, y + 1.9, z + Math.cos(yaw) * (j - 1) * 0.3); o.updateMatrix(); Pt.setMatrixAt(i * 3 + j, o.matrix); } });
    S.castShadow = Pt.castShadow = true; out.add(S, Pt);
  }
  return out;
}

/* welds a non-indexed geometry's coincident vertices, so its normals come out smooth */
function mergeVerts(THREE, g) {
  const P = g.attributes.position, key = new Map(), idx = [], pos = [];
  for (let i = 0; i < P.count; i++) { const k = P.getX(i).toFixed(4) + ',' + P.getY(i).toFixed(4) + ',' + P.getZ(i).toFixed(4); let n = key.get(k); if (n === undefined) { n = pos.length / 3; key.set(k, n); pos.push(P.getX(i), P.getY(i), P.getZ(i)); } idx.push(n); }
  const o = new THREE.BufferGeometry(); o.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); o.setIndex(idx);
  const uv = []; for (let i = 0; i < pos.length; i += 3) uv.push(Math.atan2(pos[i + 2], pos[i]) * 0.8, pos[i + 1] * 0.7); o.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  return o;
}
/* a dappled leaf texture: light and dark leaf flecks over the canopy's base colour */
let _leaf = null;
let _leafCard = null;
function leafCardTex(THREE) {   /* a sprig of leaves on a clear ground, for the canopy's leaf cards */
  if (_leafCard || typeof document === 'undefined') return _leafCard;
  _leafCard = canvasTex(THREE, 512, 512, (ctx) => { ctx.clearRect(0, 0, 512, 512); const r = mulberry32(11);
    /* (256 px, 150 leaves of one green: the sprigs read as flat green confetti - blind review r44) twigs first, then 380 leaves with a lit
       tip, a darker base and a drift from yellow-green to blue-green, the outer ones smaller so each sprig's edge breaks up */
    ctx.strokeStyle = 'rgba(60,48,36,0.9)'; ctx.lineWidth = 3; for (let t = 0; t < 7; t++) { const a = r() * 6.28; ctx.beginPath(); ctx.moveTo(256, 256); ctx.lineTo(256 + Math.cos(a) * 190, 256 + Math.sin(a) * 190); ctx.stroke(); }
    for (let i = 0; i < 380; i++) { const a = r() * 6.28, d = Math.sqrt(r()) * 205, x = 256 + Math.cos(a) * d, y = 256 + Math.sin(a) * d, L = (16 + r() * 14) * (1 - d / 520), rot = a + (r() - 0.5) * 1.6, g = 60 + r() * 80, hy = r() * 2 - 1;
      ctx.save(); ctx.translate(x, y); ctx.rotate(rot);
      const gr = ctx.createLinearGradient(-L, 0, L, 0), c = (k) => `rgb(${g * (0.5 + 0.18 * hy) * k | 0},${(g + 24) * k | 0},${g * (0.32 - 0.12 * hy) * k | 0})`;
      gr.addColorStop(0, c(0.7)); gr.addColorStop(1, c(1.3)); ctx.fillStyle = gr; ctx.beginPath(); ctx.moveTo(-L, 0); ctx.quadraticCurveTo(0, -L * 0.55, L, 0); ctx.quadraticCurveTo(0, L * 0.55, -L, 0); ctx.fill();
      ctx.strokeStyle = 'rgba(25,40,12,0.45)'; ctx.lineWidth = 1.2; ctx.beginPath(); ctx.moveTo(-L, 0); ctx.lineTo(L * 0.9, 0); ctx.stroke(); ctx.restore(); } }, { aniso: 4 });
  return _leafCard;
}
function leafTex(THREE) {
  if (_leaf || typeof document === 'undefined') return _leaf;
  _leaf = canvasTex(THREE, 256, 256, (ctx) => { ctx.fillStyle = '#b8b8b8'; ctx.fillRect(0, 0, 256, 256); const r = mulberry32(5);
    for (let i = 0; i < 2600; i++) { const v = 120 + r() * 135 | 0; ctx.fillStyle = `rgb(${v},${v},${v})`; ctx.beginPath(); ctx.ellipse(r() * 256, r() * 256, 2 + r() * 4, 1 + r() * 2.5, r() * 3.14, 0, 6.28); ctx.fill(); } });
  _leaf.wrapS = _leaf.wrapT = THREE.RepeatWrapping;
  return _leaf;
}

/* uv for a roof: u along the eaves, v up the pitch (4 m of slate a tile across, 3 m up); flat roofs take plan coordinates */
// a vertical gable apex: two corners level on the eave, the third well above and between them (not plumb over one, as a wall
// quad's top corner is). From the street these read as roof, and in the facade they cut the window grid off at a slant.
function gableApex(a, b, c, n) {
  const hl = Math.hypot(n.x, n.z); if (hl < 1e-9 || Math.abs(n.y) > 0.15 * n.length()) return false;
  const tx = -n.z / hl, tz = n.x / hl, P = [a, b, c].sort((p, q) => p.y - q.y);
  if (Math.abs(P[0].y - P[1].y) > 0.05 || P[2].y - P[1].y < 0.8) return false;
  const s0 = P[0].x * tx + P[0].z * tz, s1 = P[1].x * tx + P[1].z * tz, sa = P[2].x * tx + P[2].z * tz;
  return sa > Math.min(s0, s1) + 0.3 && sa < Math.max(s0, s1) - 0.3;
}

// reorders a group's triangles so its sloped ones (a pitch, |n.y| 0.15-0.98, or a gable apex) come last; returns their range, or null if none
function splitSloped(THREE, mesh, grp) {
  const geo = mesh.geometry, P = geo.attributes.position;
  if (!geo.index) { const ix = new Uint32Array(P.count); for (let i = 0; i < P.count; i++) ix[i] = i; geo.setIndex(new THREE.BufferAttribute(ix, 1)); }
  const idx = geo.index, M = mesh.matrixWorld, a = new THREE.Vector3(), b = new THREE.Vector3(), c = new THREE.Vector3(), n = new THREE.Vector3(), t = new THREE.Vector3();
  const flat = [], slope = [];
  for (let k = grp.start; k < grp.start + grp.count; k += 3) {
    const tri = [idx.getX(k), idx.getX(k + 1), idx.getX(k + 2)];
    a.fromBufferAttribute(P, tri[0]).applyMatrix4(M); b.fromBufferAttribute(P, tri[1]).applyMatrix4(M); c.fromBufferAttribute(P, tri[2]).applyMatrix4(M);
    n.subVectors(b, a).cross(t.subVectors(c, a)); const l = n.length(); const ny = l > 1e-9 ? Math.abs(n.y) / l : 1;
    (ny > 0.15 && ny < 0.98 || gableApex(a, b, c, n) ? slope : flat).push(tri);
  }
  if (!slope.length) return null;
  let k = grp.start; for (const tri of flat.concat(slope)) for (const i of tri) idx.setX(k++, i);
  idx.needsUpdate = true;
  return { start: grp.start + flat.length * 3, count: slope.length * 3 };
}

function roofUVs(THREE, mesh, grp) {
  const geo = mesh.geometry, P = geo.attributes.position, idx = geo.index, n0 = P.count, uv = new Float32Array(n0 * 2), old = geo.attributes.uv;
  if (old) for (let i = 0; i < n0; i++) { uv[2 * i] = old.getX(i); uv[2 * i + 1] = old.getY(i); }
  const M = mesh.matrixWorld, a = new THREE.Vector3(), b = new THREE.Vector3(), c = new THREE.Vector3(), n = new THREE.Vector3(), t = new THREE.Vector3();
  for (let k = grp.start; k < grp.start + grp.count; k += 3) {
    const ii = [0, 1, 2].map((j) => (idx ? idx.getX(k + j) : k + j)); a.fromBufferAttribute(P, ii[0]).applyMatrix4(M); b.fromBufferAttribute(P, ii[1]).applyMatrix4(M); c.fromBufferAttribute(P, ii[2]).applyMatrix4(M);
    n.subVectors(b, a).cross(t.subVectors(c, a)); if (n.lengthSq() < 1e-10) continue; n.normalize(); if (n.y < 0) n.negate();
    const hx = n.x, hz = n.z, hl = Math.hypot(hx, hz);
    [a, b, c].forEach((p, j) => { const i = ii[j];
      if (hl < 0.15) { uv[2 * i] = p.x / 4; uv[2 * i + 1] = p.z / 3; return; }
      const tx = -hz / hl, tz = hx / hl, bx = -n.x * n.y / hl, by = hl, bz = -n.z * n.y / hl;   // along the eaves; up the pitch, in its plane
      uv[2 * i] = (p.x * tx + p.z * tz) / 4; uv[2 * i + 1] = (p.x * bx + p.y * by + p.z * bz) / 3; });
  }
  geo.setAttribute('uv', new THREE.BufferAttribute(uv, 2));
}
/* slate courses: overlapping blue-grey slates, each its own tone, joints staggered course to course, a lap shadow under each */
let _slate = null;
function slateTex(THREE, rng) {
  if (_slate || typeof document === 'undefined') return _slate;
  _slate = canvasTex(THREE, 512, 512, (g, w, h) => {
    const rows = 24, rh = h / rows, sw = w / 16;   // ~0.125 m courses, 0.25 m slates
    for (let r = 0; r < rows; r++) { const off = (r % 2) * sw / 2;
      for (let x = -sw; x < w + sw; x += sw) { const v = rng() * 22 - 11, d = rng() < 0.06 ? -18 : 0;
        g.fillStyle = `rgb(${74 + v + d | 0},${80 + v + d | 0},${90 + v * 0.8 + d | 0})`; g.fillRect(x + off + 1, r * rh, sw - 2, rh);
        if (rng() < 0.3) { g.fillStyle = 'rgba(132,136,112,0.3)'; g.fillRect(x + off + 2, r * rh + rh * 0.4, sw * rng() * 0.6, rh * 0.5); } }   // lichen and weathering
      const gr = g.createLinearGradient(0, r * rh, 0, r * rh + rh * 0.35); gr.addColorStop(0, 'rgba(10,12,16,0.55)'); gr.addColorStop(1, 'rgba(10,12,16,0)'); g.fillStyle = gr; g.fillRect(0, r * rh, w, rh * 0.35); }
    for (let i = 0; i < 18; i++) {   // weathering at a scale that survives the mip chain: pale salt-bleached runs, lichen, darker damp (graphics review r106: "roofs untextured")
      const x = rng() * w, y = rng() * h, rr = 40 + rng() * 110, k = rng(), gr = g.createRadialGradient(x, y, 0, x, y, rr);
      const c = k < 0.4 ? 'rgba(170,176,180,' : k < 0.7 ? 'rgba(128,132,96,' : 'rgba(20,22,28,'; gr.addColorStop(0, c + (k < 0.7 ? '0.28)' : '0.3)')); gr.addColorStop(1, c + '0)');
      g.fillStyle = gr; g.fillRect(x - rr, y - rr, 2 * rr, 2 * rr); }
    for (let i = 0; i < 10; i++) { const x = rng() * w, ww = 10 + rng() * 40, gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, 'rgba(180,184,188,0)'); gr.addColorStop(0.5, 'rgba(180,184,188,0.14)'); gr.addColorStop(1, 'rgba(180,184,188,0)'); g.fillStyle = gr; g.fillRect(x, 0, ww, h); }   // runs down the pitch
  }, { repeat: true, aniso: 8 });
  return _slate;
}
