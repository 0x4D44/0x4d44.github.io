// Wave 34 bridges (frontage baselines dc25aa63, F4): Waverley Bridge's pale columns at the girder line, the weathering on its girder face
// and the stone and joints of its parapet's deck side. Kept out of waverley-frontage-bridges.ts, which sits at its compressed-size budget.
import type { Pt } from '../../core/geo.ts';
import { rgb } from './materials.ts';
import type { Batch } from './materials.ts';
import { BRIDGE_COLOURS, leanOut, WAVERLEY_BRIDGE, WAVERLEY_GIRDER_PLATE } from './waverley-frontage-bridges.ts';
import { revolve, unit } from './waverley-frontage-mesh.ts';
import { WAVERLEY_LEVELS } from './waverley-mesh.ts';

type Frame = { length: number; west: Pt[]; east: Pt[]; at(s: number, t: number): Pt; width(s: number): number };

/** Both scorers, gap 1 (Mound x 220-1280 y 487-560): R-wv2-b's pale columns under the girder's edge do not read, only dark set-back ones.
 *  One column at the west edge of five of the six support lines (pass 2, the LAND score: the second line's, at s 28.1, pierced a platform
 *  canopy and no point the rule allows there clears it, MEASURED 0.23 m at most from its edge; the first moved from 16 off another's valance), `out` m outside the deck edge so it stands in front of the under-deck veil
 *  (WAVERLEY_BRIDGE_SHADE, 0.15 m in), from the platform to the girder plate's foot. Stations `s` (m from the north end): where
 *  WAVERLEY_BRIDGE_COLUMN.allowed holds on the edge (lead ruling 2026-11-09; MEASURED against the drawn platforms and tracks, tested).
 *  R-wv2-b MEASURED: the columns 8-10 px of 1600 wide, median about sRGB 155,130,107 against the girder's 157,133,114, so they take the girder's paint a
 *  little lighter and its extra sun. Radii and heights ASSUMED, photo-scaled; each a tapered octagon (HES LB30270: octagonal, tapering) on
 *  a splayed square foot under a splayed square head: 32 triangles. */
export const WAVERLEY_FRONT_COLUMN = { s: [16.3, 56.5, 61.9, 75.25, 86] as readonly number[], out: 0.1, foot: 0.27, neck: 0.24, base: 0.4, baseHeight: 0.7, head: 0.42, headHeight: 0.55, colour: 0xd3bca4 } as const;
export function frontColumns(b: Batch, f: Frame, deck: (p: Pt) => number): { x: number; z: number; bottom: number; top: number }[] {
  const K = WAVERLEY_FRONT_COLUMN, colour = rgb(K.colour), from = b.count;
  const m0 = f.at(f.length / 2, 0), m1 = f.at(f.length / 2, 1), out = unit([m0[0] - m1[0], 0, m0[1] - m1[1]]), phase = Math.atan2(out[2], out[0]);
  const columns = K.s.map((s) => {
    const [x, z] = f.at(s, -K.out / f.width(s)), bottom = WAVERLEY_LEVELS.platform, top = deck([x, z]) - WAVERLEY_BRIDGE.girder - WAVERLEY_GIRDER_PLATE.drop + 0.02;
    revolve(b, x, z, [[K.foot, bottom], [K.neck, top]], 8, colour, phase + Math.PI / 8);
    revolve(b, x, z, [[K.base * Math.SQRT2, bottom], [K.foot, bottom + K.baseHeight]], 4, colour, phase + Math.PI / 4);
    revolve(b, x, z, [[K.neck, top - K.headHeight], [K.head * Math.SQRT2, top]], 4, colour, phase + Math.PI / 4);
    return { x, z, bottom, top };
  });
  leanOut(b, from, out);
  return columns;
}

/** The marked vertices of Waverley Bridge's girder faces and its parapets' deck side: [vertex, height over the deck, m from the north end].
 *  Carried in `paintStone` as (-(h + 3) / 10, -(10 + s)): its first component stays in (-0.5, 0], which no other mark uses, so neither the
 *  coursing (over 0) nor the hotel's stone (-0.5 and under) reads it, and the second under -5 marks the face. */
const MARKS = new WeakMap<Batch, [number, number, number][]>();
export function markW34(b: Batch, from: number, f: Frame, deck: (p: Pt) => number, parapet: boolean): void {
  let r = MARKS.get(b); if (!r) MARKS.set(b, r = []);
  const station = (p: Pt, path: readonly Pt[]): [number, number] => {
    let best = Infinity, at = 0, run = 0;
    for (let i = 1; i < path.length; i++) {
      const a = path[i - 1]!, c = path[i]!, dx = c[0] - a[0], dz = c[1] - a[1], l = Math.hypot(dx, dz);
      const u = Math.max(0, Math.min(1, ((p[0] - a[0]) * dx + (p[1] - a[1]) * dz) / (l * l))), d = Math.hypot(p[0] - a[0] - u * dx, p[1] - a[1] - u * dz);
      if (d < best) { best = d; at = run + u * l; }
      run += l;
    }
    return [best, at / run * f.length];
  };
  const m0 = f.at(f.length / 2, 0), m1 = f.at(f.length / 2, 1), out = unit([m1[0] - m0[0], 0, m1[1] - m0[1]]);
  const cornice = rgb(BRIDGE_COLOURS.panel);
  for (let v = from; v < b.count; v++) {
    const p: Pt = [b.positions[3 * v]!, b.positions[3 * v + 2]!], w = station(p, f.west), e = station(p, f.east), [, s] = w[0] < e[0] ? w : e;
    // the parapet's outward faces keep the wave-28 skin, clean from the Mound as R-wv2-b shows them
    if (parapet && (b.normals[3 * v]! * out[0] + b.normals[3 * v + 2]! * out[2]) * (w[0] < e[0] ? -1 : 1) > 0.5) continue;
    // nor the stone cornice's boxes, whose tops glint through the skin's step (own capture br34a: marked, they drew dashes across its panels)
    if (!parapet && cornice.every((k, i) => Math.abs(b.colors[3 * v + i]! - k) < 1e-6)) continue;
    r.push([v, b.positions[3 * v + 1]! - deck(p), s]);
  }
}
export function paintStoneW34(b: Batch, a: Float32Array): void {
  for (const [v, h, s] of MARKS.get(b) ?? []) if (a[2 * v] === 0) { a[2 * v] = -(Math.max(-2.95, Math.min(1.9, h)) + 3) / 10; a[2 * v + 1] = -(10 + s); }
}

/** Girder (both scorers, Mound x 205-1280 y 425-487: "unweathered", "a uniform row of tiles"; R-wv2-b: dark runs under some joints, rust
 *  along the foot in patches): `run` the tint of a run below a stiffener, on the joints a hash picks, `rust` the tint of the ragged patches
 *  up from the plate's foot. Parapet's deck side (wv-waverley-bridge-east x 0-1280 y 440-800: "smooth, untextured boxes"): coping stones
 *  `block` to a bay with `joint` m dark joints and their own tones, joints across the pilasters, a moulding sunk in each panel (R-wv2-b's
 *  nested panels), grime under the coping and up from the pavement, and a fine grain, each faded out before it is under a pixel.
 *  ASSUMED sizes and tones, tuned from captures. */
// Wave 39 (F4, both frontage baselines 0cbce0ad: the girder band read "pink-rust streaked", R-wv2-b's tan band plain; waverley-wbridge-w39.ts):
// the rust patches reach `edge` m up from their line ([base, by patch, wobble]; were 0.2, 0.75, 0.14, most of the plate) and the runs
// take `runs` of their tint (was 0.85). ASSUMED.
// Wave 40 (F4/F6, both frontage baselines b3b73706: "rust-pink streaks" on the web, Mound y 462-480; waverley-wbridge-w40.ts): the patches
// no longer climb (`edge` was [0.2, 0.15, 0.05]): the rust stays in the plate's foot, under the new lower flange's paint. ASSUMED.
// Pass 2 (the flange's lip cut to 0.14 m): the rust's full strength ends `low` m over the plate's foot (was 0.26), its 0.2 m fade under
// the flange's painted band (WB_FLANGE_W40.top 0.27). ASSUMED.
export const WAVERLEY_WEATHER_W34 = { low: 0.04, edge: [0.2, 0, 0], runs: 0.3, run: [0.46, 0.38, 0.33], rust: [0.66, 0.4, 0.25], joint: 0.012, shade: 0.45, block: 2, tone: 0.07, grain: 0.065 } as const;
export function bridgeWeatherW34(length: number): string {
  const W = WAVERLEY_WEATHER_W34, n = (v: number) => v.toFixed(4), v3 = (c: readonly number[]) => `vec3(${c.map(n).join(',')})`;
  const step = length / Math.max(1, Math.round(length / 2.2)), half = step / 2, panel = (half - 0.4) / 2, foot = WAVERLEY_BRIDGE.girder + WAVERLEY_GIRDER_PLATE.drop;
  return `
// waverley-bridge-w34-begin
if (vPaintStone.y < -5.0) {
 float w34S = -vPaintStone.y-10.0;
 float w34H = -10.0*vPaintStone.x-3.0;
 if (w34H < -0.6) {
  float w34J = floor(w34S/${n(step)}+0.5);
  float w34D = abs(w34S-w34J*${n(step)});
  float w34Q = fract(sin(w34J*12.9898+4.1)*43758.5453);
  float w34R = fract(sin(w34J*78.233+1.7)*24634.6345);
  float w34Run = smoothstep(0.3,0.8,w34Q)*exp(-w34D*w34D/(0.03+0.16*w34R))*(1.0-smoothstep(0.5+1.5*w34R,1.2+1.5*w34R,-0.8-w34H));
  float w34Low = w34H+${n(foot - W.low)};// from low over the plate's foot (wave 40; was the dark line's top, 0.26)
  float w34Patch = smoothstep(-0.35,0.7,sin(w34S*0.47+1.9*sin(w34S*0.23+0.6)));
  float w34Edge = ${n(W.edge[0]!)}+${n(W.edge[1]!)}*w34Patch+${n(W.edge[2]!)}*sin(w34S*2.3+2.0*sin(w34S*1.3));
  float w34Rust = (0.3+0.7*w34Patch)*(0.82+0.18*sin(w34S*6.7+2.0*sin(w34S*2.9)))*(1.0-smoothstep(0.0,max(w34Edge,0.2),w34Low));
  diffuseColor.rgb *= mix(vec3(1.0),${v3(W.run)},${n(W.runs)}*w34Run);
  diffuseColor.rgb *= mix(vec3(1.0),${v3(W.rust)},0.85*w34Rust);
 } else {
  vec3 w34P = cameraPosition - vViewPosition*mat3(viewMatrix);
  vec3 w34N = normalize((vec4(vNormal,0.0)*viewMatrix).xyz);
  vec2 w34U = abs(w34N.y) > 0.5 ? w34P.xz : vec2(w34S,w34H);
  float w34F = max(max(fwidth(w34S),fwidth(w34P.x)+fwidth(w34P.z)),0.0001);
  // the grain: two scales of smooth value noise
  float w34G = 0.0;
  for (int i = 0; i < 2; i += 1) {
   float w34K = i == 0 ? 11.0 : 60.0;
   vec2 w34C = w34U*w34K;
   vec2 w34I = floor(w34C);
   vec2 w34T = fract(w34C);
   w34T = w34T*w34T*(3.0-2.0*w34T);
   float w34A = fract(sin(dot(w34I,vec2(127.1,311.7)))*43758.5453);
   float w34B = fract(sin(dot(w34I+vec2(1.0,0.0),vec2(127.1,311.7)))*43758.5453);
   float w34E = fract(sin(dot(w34I+vec2(0.0,1.0),vec2(127.1,311.7)))*43758.5453);
   float w34O = fract(sin(dot(w34I+vec2(1.0,1.0),vec2(127.1,311.7)))*43758.5453);
   w34G += (mix(mix(w34A,w34B,w34T.x),mix(w34E,w34O,w34T.x),w34T.y)-0.5)*(1.0-smoothstep(0.2,0.6,w34F*w34K));
  }
  float w34M = 1.0+${n(2 * W.grain)}*w34G;
  float w34Line = 0.0;
  float w34Fine = 1.0-smoothstep(0.03,0.09,w34F);
  if (w34H > ${n(WAVERLEY_BRIDGE.parapet - WAVERLEY_BRIDGE.coping - 0.002)}) {
   float w34X = w34S/${n(step / W.block)};
   float w34Y = min(fract(w34X),1.0-fract(w34X))*${n(step / W.block)};
   w34Line = (1.0-smoothstep(${n(W.joint / 2)},${n(W.joint / 2)}+w34F,w34Y))*w34Fine;
   w34M *= 1.0+${n(W.tone)}*(2.0*fract(sin(floor(w34X)*37.719)*43758.5453)-1.0);
   w34M *= 1.0-0.16*(1.0-smoothstep(0.0,0.09,w34Y))*w34Fine;
  } else {
   float w34V = abs(fract(w34S/${n(half)})-0.5)*${n(half)};
   if (abs(w34N.y) < 0.5 && w34V > ${n(half / 2 - 0.1)}) {
    float w34Z = min(abs(w34H-0.47),abs(w34H-0.74));
    w34Line = (1.0-smoothstep(0.005,0.005+w34F,w34Z))*w34Fine;
   }
   float w34Sunk = min(${n(panel)}-w34V,min(w34H-0.3,0.82-w34H));
   if (abs(w34N.y) < 0.5 && w34Sunk > 0.0) {
    float w34Groove = smoothstep(0.05,0.05+w34F,w34Sunk)*(1.0-smoothstep(0.075,0.075+w34F,w34Sunk));
    float w34Lip = smoothstep(0.075,0.075+w34F,w34Sunk)*(1.0-smoothstep(0.095,0.095+w34F,w34Sunk));
    w34M *= 1.0-w34Fine*(0.38*w34Groove-0.12*w34Lip);
   }
   // grime in the coping's shelter and splashed up from the pavement
   w34M *= 1.0-0.26*smoothstep(0.82,1.06,w34H);
   w34M *= 1.0-0.3*(1.0-smoothstep(0.0,0.3+0.2*w34G,w34H));
  }
  diffuseColor.rgb *= w34M*mix(1.0,${n(W.shade)},w34Line);
 }
}
// waverley-bridge-w34-end`;
}

/** Wave 34 (F4 night, wv-waverley-bridge-east x 0-1280 y 440-800: "a broad cream-to-lavender wash with no lamp pool"): after dark the marked
 *  deck side and coping keep `moon` of the moon and sky light, taken toward its own luma by `grey`, so the lamp's pool is the light there
 *  and the stone falls to dark between lamps. Night program only. ASSUMED, tuned from captures. */
export const WAVERLEY_PARAPET_NIGHT_W34 = { moon: 0.38, grey: 0.4 } as const;
export const parapetNightW34 = (): string => {
  const N = WAVERLEY_PARAPET_NIGHT_W34;
  return `
// waverley-bridge-parapet-w34-begin
if (vPaintStone.y < -5.0 && vPaintStone.x < -0.27) {
  float w34Moon = mix(1.0,${N.moon.toFixed(3)},uStationLampLevel);
  reflectedLight.directDiffuse = w34Moon*mix(reflectedLight.directDiffuse,vec3(dot(reflectedLight.directDiffuse,vec3(0.2126,0.7152,0.0722))),${N.grey.toFixed(3)}*uStationLampLevel);
  reflectedLight.indirectDiffuse = w34Moon*mix(reflectedLight.indirectDiffuse,vec3(dot(reflectedLight.indirectDiffuse,vec3(0.2126,0.7152,0.0722))),${N.grey.toFixed(3)}*uStationLampLevel);
}
// waverley-bridge-parapet-w34-end`;
};
