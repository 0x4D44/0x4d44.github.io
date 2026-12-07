// Wave 40 bridge (F4, F6; frontage baselines b3b73706 s1 and s2): Waverley Bridge's girder from the Mound (wv-waverley-bridge-mound
// against R-wv2-b) given a lower flange, and by night (wv-waverley-bridge-east) the mall's lit arches given glazing bars.
// Kept out of waverley-frontage-bridges.ts, which sits at its compressed-size budget.
import type { Batch } from './materials.ts';
import { rgb } from './materials.ts';
import { WAVERLEY_BRIDGE, WAVERLEY_GIRDER_PLATE } from './waverley-frontage-bridges.ts';
import { MALL_FACE } from './waverley-frontage-mall.ts';

/** Lower flange (both scorers, gap 2: "no projecting lower flange", Mound x 205-1280 y 425-487). R-wv2-b MEASURED in memory (the w40 p1
 *  landing scorer and own columns at photo x 420-1500): one pink-brown web band, then at its foot a warm pale lip 1-2 px (about 175,155,138:
 *  a lighter shade of the web, about 1.1 of its luma, red over blue by ~38; 8-10 % of the girder's depth) over a 1 px dark underside,
 *  then the black under the deck. BASE drew the plate (WAVERLEY_GIRDER_PLATE) fading down its last 0.5 m into a rust strip and a dark box,
 *  so the face ran on into the black with no member at its foot. So the girder's marked faces (the plate, the dark box 0.1 m proud of it,
 *  the stiffeners' feet: all marked with their height in paintStone, waverley-bridges-w34.ts) take, from the foot up: an underside
 *  `under` m at `dark` of the web's paint, the lip `lip` m at `lift` of it (the web's own hue), and to `top` m over the foot the web's
 *  paint itself (over the dark box and the rust strip's last fade: WAVERLEY_WEATHER_W34.low). The paint replaces the web's there (no
 *  tint laid over it, no new face). Day and night programs alike (it is the member's paint). ASSUMED sizes (photo-scaled, ~12 px a metre
 *  from the Mound) and tones. */
// Pass 2 (the w40 p1 LAND score's new defect: the 0.24-0.32 m grey lip between dark lines covered half the girder, Mound x 500 y 470-477,
// so it read as two stripes, brown over pale grey): the lip 0.14 m in the web's own hue at `lift`, the dark line over it dropped.
export const WB_FLANGE_W40 = { under: 0.08, lip: 0.14, top: 0.27, dark: 0.3, lift: 1.18 } as const;
/** The flange's height band over the deck: [foot, underside's top, lip's top, the painted band's top]. */
export function flangeBandsW40(): [number, number, number, number] {
  const F = WB_FLANGE_W40, foot = -(WAVERLEY_BRIDGE.girder + WAVERLEY_GIRDER_PLATE.drop);
  return [foot, foot + F.under, foot + F.under + F.lip, foot + F.top];
}
export function flangeW40(): string {
  const F = WB_FLANGE_W40, n = (v: number) => v.toFixed(4), v3 = (c: readonly number[]) => `vec3(${c.map(n).join(',')})`;
  const [, u, l, top] = flangeBandsW40(), web = rgb(WAVERLEY_BRIDGE.colour.girder);
  return `
// waverley-flange-w40-begin
if (vPaintStone.y < -5.0 && vPaintStone.x > -0.25) {
 float w40H = -10.0*vPaintStone.x-3.0;
 if (w40H < ${n(top + 0.1)}) {
  float w40F = max(fwidth(w40H),1e-4);
  float w40In = 1.0-smoothstep(${n(top)}-0.5*w40F,${n(top)}+0.5*w40F,w40H);
  float w40Under = 1.0-smoothstep(${n(u)}-0.5*w40F,${n(u)}+0.5*w40F,w40H);
  float w40Lip = (1.0-w40Under)*(1.0-smoothstep(${n(l)}-0.5*w40F,${n(l)}+0.5*w40F,w40H));
  vec3 w40Web = ${v3(web)};
  diffuseColor.rgb = mix(diffuseColor.rgb,w40Web*(w40Under*${n(F.dark)}+w40Lip*${n(F.lift)}+(1.0-w40Under-w40Lip)),w40In);
 }
}
// waverley-flange-w40-end`;
}

/** Night (s2: "the arcade arches glow as solid cream tablets", wv-waverley-bridge-east x 0-560 y 375-400; the same tablets from the
 *  Mound, x 175-355 y 390-420): the mall's lit rooms (waverley-frontage-mall.ts, about one window in three, drawn in the steps wall's
 *  mesh, which lights each whole at the pool's peak: MEASURED p95 149 luma, a grey cream) read as rooms behind glazing: each window's own
 *  warm level (`tones`, a fixed hash of the window), dark glazing bars `bar` m wide (a frame, mullions at quarters and the transom at
 *  the springing; never under `minPx` px, so they do not bead), and the arched fanlight over the transom at `fan` of the room.
 *  The window's place rides in its own `mallWindow` attribute (u 0-1 across, 1 + 4 tone + v with v m over the sill; 0 elsewhere): the
 *  stepsPool pair keeps its whole-window glow (2, 0) as wave 7 set it. Night program only (the attribute is declared after dark only).
 *  ASSUMED tones (the Balmoral's lit windows beside them warm amber), tuned from captures. */
export const MALL_WINDOWS_W40 = { tones: [0.24, 0.31, 0.38, 0.46] as readonly number[], tint: [1.15, 0.86, 0.58] as readonly number[], bar: 0.18, minPx: 1.2, barGlow: 0.06, fan: 0.6 } as const;
export function markMallWindowsW40(b: Batch, ranges: readonly (readonly [number, number])[]): Float32Array {
  const M = MALL_WINDOWS_W40, out = new Float32Array(2 * b.count);
  ranges.forEach(([v0, v1], k) => {
    if (v1 <= v0) return;
    const nx = b.normals[3 * v0]!, nz = b.normals[3 * v0 + 2]!, l = Math.hypot(nx, nz) || 1, dx = -nz / l, dz = nx / l;
    let lo = Infinity, hi = -Infinity, sill = Infinity;
    for (let v = v0; v < v1; v++) {
      const a = b.positions[3 * v]! * dx + b.positions[3 * v + 2]! * dz;
      lo = Math.min(lo, a); hi = Math.max(hi, a); sill = Math.min(sill, b.positions[3 * v + 1]!);
    }
    const h = Math.sin(k * 91.7 + 3.3) * 43758.5453, tone = Math.floor((h - Math.floor(h)) * M.tones.length);
    for (let v = v0; v < v1; v++) {
      const a = b.positions[3 * v]! * dx + b.positions[3 * v + 2]! * dz;
      out[2 * v] = hi > lo ? (a - lo) / (hi - lo) : 0.5;
      out[2 * v + 1] = 1 + 4 * tone + Math.max(0, b.positions[3 * v + 1]! - sill);
    }
  });
  return out;
}
/** The night program's vertex additions for the attribute (waverley-night.ts, the steps wall's patch). */
export const MALL_WINDOW_VERTEX_W40 = { declaration: 'attribute vec2 mallWindow;', varying: 'varying vec2 vMallWindow;', assignment: 'vMallWindow = mallWindow;' } as const;
export function mallWindowsNightW40(): string {
  const M = MALL_WINDOWS_W40, n = (v: number) => v.toFixed(4), W = MALL_FACE.window[0], spring = MALL_FACE.window[1], q = W / 4;
  return `
// waverley-mall-windows-w40-begin
if (vMallWindow.y > 0.5) {
 float w40Q = vMallWindow.y-1.0;
 float w40K = floor(w40Q/4.0);
 float w40V = w40Q-4.0*w40K;
 float w40X = clamp(vMallWindow.x,0.0,1.0)*${n(W)};
 vec2 w40F = max(vec2(fwidth(w40X),fwidth(w40V)),vec2(1e-4));
 vec2 w40B = max(vec2(${n(M.bar / 2)}),${n(M.minPx / 2)}*w40F);
 float w40Dx = abs(fract(w40X/${n(q)}+0.5)-0.5)*${n(q)};
 float w40Dy = abs(w40V-${n(spring)});
 float w40Bar = max(1.0-smoothstep(w40B.x-0.5*w40F.x,w40B.x+0.5*w40F.x,w40Dx),1.0-smoothstep(w40B.y-0.5*w40F.y,w40B.y+0.5*w40F.y,w40Dy));
 float w40T = w40K < 0.5 ? ${n(M.tones[0]!)} : w40K < 1.5 ? ${n(M.tones[1]!)} : w40K < 2.5 ? ${n(M.tones[2]!)} : ${n(M.tones[3]!)};
 float w40G = w40T*mix(1.0,${n(M.fan)},step(${n(spring)},w40V))*mix(1.0,${n(M.barGlow)},w40Bar);
 totalEmissiveRadiance *= mix(vec3(1.0),w40G*vec3(${M.tint.map(n).join(',')}),uStationLampLevel);
}
// waverley-mall-windows-w40-end`;
}
