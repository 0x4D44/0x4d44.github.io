// Wave 39 bridge (F4, frontage baselines 0cbce0ad s1 and s2): Waverley Bridge's elevation from the Mound (wv-waverley-bridge-mound) banded
// as R-wv2-b shows it, its spans parted over their supports, its north abutment coursed under a deeper end-pier cap, and its girder at night.
// Kept out of waverley-frontage-bridges.ts, which sits at its compressed-size budget.
//
// The band (both scorers: "the girder band pinkish-rust, the photo's grey-buff"). R-wv2-b MEASURED in memory, rows averaged over photo
// x 330-520 and 700-1500 of 1600: under the parapet (166-178 sRGB, hue 44-46, HLS saturation 0.08-0.10) a plain pale grey-buff band
// (176-190 sRGB, hue 43-49, saturation 0.09-0.10: about 1.05 of the parapet's luma) 14 px deep, a dark line 4 px, then the tan girder
// band (153-157,129-133,108-112: hue 27-28, saturation 0.17-0.18, about 0.83 of the parapet's luma) 22 px deep, then black. BASE drew
// the parapet (16 px), a dark line, then the tan band (142,121,105: hue 26, saturation 0.15, 0.75 of the parapet) streaked with rust
// patches and dark runs (0.85 strength, waverley-bridges-w34.ts) down its lower half: the tan's hue was the photo's already; the missing
// pale band and the rust read as "pink-rust". So: the stone cornice runs down to `cornice` m under the deck (WAVERLEY_BRIDGE.cornice,
// was 0.65) while the parapet's panelled skin keeps its foot at `skin` m (waverley-bridges-w28.ts), so a plain stone band `cornice -
// skin` m deep shows between the panels and the shadow line over the tan girder (0.8 m: 1.8 m of panelled parapet, 0.8 m plain, 0.16 m
// dark, 1.2 m tan; the photo's 26:14:4:22 px is 1.8:0.97:0.28:1.52 m); the rust is a narrow strip along the plate's foot and the runs
// faint (WAVERLEY_WEATHER_W34). Sizes ASSUMED, photo-scaled.
import type { Pt } from '../../core/geo.ts';
import { rgb } from './materials.ts';
import type { Batch, V3 } from './materials.ts';
import { obox, unit } from './waverley-frontage-mesh.ts';
import { BRIDGE_COLOURS, WAVERLEY_BRIDGE, WAVERLEY_BRIDGE_ABUTMENT, WAVERLEY_BRIDGE_END, leanOut } from './waverley-frontage-bridges.ts';

// Pass 2 (the p1 LAND score: the pale band the parapet's own tone, so the two read as one slab; R-wv2-b's band about 165,155,135 against
// the parapet's 167,163,152): by day the band's stone (the cornice's outward faces, marked `flag` in paintStone) takes `tint` (linear;
// own capture br39d rendered it 176,172,164 under a parapet of 170,166,157, so this lands about 168,158,140). ASSUMED, photo ratio.
export const WB_BAND_W39 = { cornice: 1.45, skin: 0.65, flag: -2.5, tint: [0.9, 0.83, 0.71] as readonly number[] } as const;
const BAND = new WeakMap<Batch, number[]>();
/** Mark the cornice's vertices (BRIDGE_COLOURS.panel paint, from `from` to the batch's end, under the deck or at its top) for the band's day tint. */
export function markBandW39(b: Batch, from: number, deck: (p: Pt) => number): void {
  const stone = rgb(BRIDGE_COLOURS.panel);
  let r = BAND.get(b); if (!r) BAND.set(b, r = []);
  for (let v = from; v < b.count; v++) {
    if (![0, 1, 2].every((k) => Math.abs(b.colors[3 * v + k]! - stone[k]!) < 1e-6)) continue;
    const h = b.positions[3 * v + 1]! - deck([b.positions[3 * v]!, b.positions[3 * v + 2]!]);
    if (h < -0.6 || Math.abs(h - 0.05) < 0.03) r.push(v);
  }
}
export function paintStoneW39(b: Batch, a: Float32Array): void {
  for (const v of BAND.get(b) ?? []) if (a[2 * v] === 0 && a[2 * v + 1] === 0) a[2 * v + 1] = WB_BAND_W39.flag;
}
export function bandDayW39(): string {
  const n = (v: number) => v.toFixed(4);
  return `
// waverley-band-w39-begin
if (abs(vPaintStone.x) < 0.001 && abs(vPaintStone.y-(${n(WB_BAND_W39.flag)})) < 0.01) diffuseColor.rgb *= vec3(${WB_BAND_W39.tint.map(n).join(',')});
// waverley-band-w39-end`;
}

/** Spans (both scorers, gap 2: "the columns sparse and unevenly spaced, so the seven spans do not read", Mound x 388-1155 y 480-557).
 *  HES LB30270 (SOURCED): seven plate-girder spans. The pale columns can stand only where the lead's 2026-11-09 ruling allows them (on a
 *  platform, off its edge zone, 3.2 m from every track: WAVERLEY_BRIDGE_COLUMN.allowed), which on the west edge is only s 11-16, 28, 56,
 *  62, 75 and 85-87 (MEASURED, .scratch probe), so no column can be added where R-wv2-b's pale posts stand (photo x 527, 728, 1030, 1300,
 *  1546 of 1600, MEASURED in memory: about s 19, 32, 50, 67, 81 through this camera). Instead each span's girder reads as its own
 *  plate: at each support (the support line's pale front column where it has one within `near` m, else the line itself) a span joint
 *  `joint` m wide in the girder band, a dark gap between girder ends, and each span's paint its own weathered tone, `tone` either side of
 *  the mean (a fixed hash of the span). Day program only; ASSUMED sizes and tones, tuned from captures. */
// Own capture br39a: a 0.26 m joint at 0.34 read as one more stiffener: 0.34 m (4-5 px) at 0.22.
export const WB_SPANS_W39 = { near: 5, joint: 0.34, shade: 0.22, tone: 0.05, from: -1.5 } as const;
export function spanStationsW39(lines: readonly { s: number }[], front: readonly number[]): number[] {
  return lines.map(({ s }) => front.reduce((best, f) => Math.abs(f - s) < Math.abs(best - s) ? f : best, Infinity)).map((f, i) => Math.abs(f - lines[i]!.s) <= WB_SPANS_W39.near ? f : lines[i]!.s);
}
export function spanJointsW39(stations: readonly number[]): string {
  const S = WB_SPANS_W39, n = (v: number) => v.toFixed(4), list = [...stations].sort((a, b) => a - b);
  return `
// waverley-bridge-w39-spans-begin
if (vPaintStone.y < -5.0 && vPaintStone.x > -0.25) {
 float w39S = -vPaintStone.y-10.0;
 float w39H = -10.0*vPaintStone.x-3.0;
 float w39D = 1e3;
 float w39I = 0.0;${list.map((s) => `\n w39D = min(w39D,abs(w39S-${n(s)})); w39I += step(${n(s)},w39S);`).join('')}
 float w39F = max(fwidth(w39S),1e-4);
 float w39On = step(w39H,${n(S.from)});
 float w39J = 1.0-smoothstep(${n(S.joint / 2)}-0.5*w39F,${n(S.joint / 2)}+0.5*w39F,w39D);
 diffuseColor.rgb *= w39On*(1.0+${n(S.tone)}*(2.0*fract(sin(w39I*17.31+2.3)*43758.5453)-1.0))+(1.0-w39On);
 diffuseColor.rgb *= mix(1.0,${n(S.shade)},w39J*w39On);
}
// waverley-bridge-w39-spans-end`;
}

/** Abutment (both scorers, gap 3: "a plain block", Mound x 170-222 y 425-565; R-wv2-b shows coursed blond ashlar). Its walls keep their
 *  paint coursing (PAINT_MASONRY at WAVERLEY_BRIDGE_ABUTMENT.course: 0.75 m courses, 1.95 m blocks), which at the Mound's ~13 px a metre
 *  drew its 0.04 m joints at about a quarter tone: here, by day, their joints `joint` m wide at `shade` and each block's tone `tone`
 *  either side of its mean. The cap: the end pier's over it (WAVERLEY_BRIDGE_END) `capDepth` m deep (was 0.26, 3 px), the only cap the
 *  Mound sees: own capture br39b showed a bearing cap under the lintel hidden behind the end pier and the garden tree, so none is drawn;
 *  br39c's 0.16 m shadow line under the cap (was 0.08) read as a dashed line (a quad 6 mm proud of the stone), so it stays 0.08.
 *  ASSUMED sizes and tones. */
export const WB_ABUTMENT_W39 = { joint: 0.07, shade: 0.62, tone: 0.1, capDepth: 0.42 } as const;
export function abutmentW39(): string {
  const A = WB_ABUTMENT_W39, n = (v: number) => v.toFixed(4), c = WAVERLEY_BRIDGE_ABUTMENT.course, block = 2.6 * c;
  return `
// waverley-abutment-w39-begin
if (abs(vPaintStone.x-${n(c)}) < 0.001) {
 vec3 w39P = cameraPosition - vViewPosition*mat3(viewMatrix);
 vec3 w39N = normalize((vec4(vNormal,0.0)*viewMatrix).xyz);
 if (abs(w39N.y) < 0.5) {
  float w39R = (w39P.y-vPaintStone.y)/${n(c)};
  float w39Row = floor(w39R);
  float w39A = dot(w39P.xz,normalize(vec2(-w39N.z,w39N.x)))+${n(block / 2)}*(w39Row-2.0*floor(0.5*w39Row));
  float w39K = floor(w39A/${n(block)});
  vec2 w39E = vec2(min(fract(w39A/${n(block)}),1.0-fract(w39A/${n(block)}))*${n(block)},min(fract(w39R),1.0-fract(w39R))*${n(c)});
  vec2 w39F = max(vec2(fwidth(w39A),fwidth(w39R)*${n(c)}),vec2(1e-4));
  vec2 w39L = 1.0-smoothstep(vec2(${n(A.joint / 2)})-0.5*w39F,vec2(${n(A.joint / 2)})+0.5*w39F,w39E);
  diffuseColor.rgb *= (1.0+${n(A.tone)}*(2.0*fract(sin(dot(vec2(w39Row,w39K),vec2(41.3,289.1)))*43758.5453)-1.0))*mix(1.0,${n(A.shade)},max(w39L.x,w39L.y));
 }
}
// waverley-abutment-w39-end`;
}

/** Pass 2 (the p1 LAND score, gap 3: give the abutment a projecting cap course, a pale lip over a shadow, at Mound x 170-222 y ~447): along
 *  the west face of the abutment, the lintel and the end pier (one plane, 0.24+WAVERLEY_BRIDGE_END.proud m out of the deck edge), from
 *  `along[0]` to `along[1]` m from the north end, a pale stone lip `lip` ([top, bottom] m under the deck's north end) `proud` m past the
 *  face, enclosing the string course (0.35-0.6 m under, 0.12 proud), over a dark shadow course `shade` (`shadeProud`); two boxes, no face
 *  coplanar with another, 24 triangles; the shadow its own paint (not a joint colour: no joint lines on the abutment's face). ASSUMED sizes and tones, photo-scaled. */
export const WB_COURSE_W39 = { along: [-4.62, 1.42] as readonly number[], lip: [0.31, 0.57] as readonly number[], proud: 0.18, shade: [0.62, 0.8] as readonly number[], shadeProud: 0.07, colour: 0xd6cdb8, shadow: 0x3b352e } as const;
type Frame = { at(s: number, t: number): Pt; width(s: number): number };
/** The course's face line on the west side: the point `s` m along from the north end (the frame clamps s to its own span, so the
 *  line is carried on straight from s 0 to 1; the bridge is skewed to its abutment, so the face is not square to the across axis), its
 *  along unit and its outward normal. */
export function courseFaceW39(f: Frame): { at(s: number): Pt; ax: V3; out: V3 } {
  const face = 0.24 + WAVERLEY_BRIDGE_END.proud, q = (s: number, d: number): Pt => f.at(s, -d / f.width(s)), p0 = q(0, face), p1 = q(1, face);
  const ax = unit([p1[0] - p0[0], 0, p1[1] - p0[1]]), e = q(0, face + 1);
  let out: V3 = [-ax[2], 0, ax[0]];
  if (out[0] * (e[0] - p0[0]) + out[2] * (e[1] - p0[1]) < 0) out = [ax[2], 0, -ax[0]];
  const len = Math.hypot(p1[0] - p0[0], p1[1] - p0[1]);
  return { at: (s) => [p0[0] + ax[0] * s * len, p0[1] + ax[2] * s * len], ax, out };
}
export function endPierCourseW39(b: Batch, f: Frame, deck: (p: Pt) => number): { from: number; to: number } {
  const K = WB_COURSE_W39, F = courseFaceW39(f), from = b.count, [s0, s1] = K.along as [number, number], y0 = deck(f.at(0, 0.5));
  const len = Math.hypot(...((): [number, number] => { const a = F.at(0), c = F.at(1); return [c[0] - a[0], c[1] - a[1]]; })()), m = F.at((s0 + s1) / 2);
  for (const [[top, bot], proud, col] of [[K.lip, K.proud, K.colour], [K.shade, K.shadeProud, K.shadow]] as [readonly number[], number, number][]) {
    const k = (proud - 0.05) / 2, yc = y0 - (top! + bot!) / 2;
    const at = b.count;
    obox(b, [m[0] + F.out[0] * k, yc, m[1] + F.out[2] * k], F.ax, [0, 1, 0], F.out, [(s1 - s0) * len / 2, (bot! - top!) / 2, (proud + 0.05) / 2], rgb(col));
    // the lip's face takes the stone's extra sun, as the faces round it (own capture br39e: without it the lip read a flat grey 97)
    if (col === K.colour) leanOut(b, at, F.out, WAVERLEY_BRIDGE.lean.stone);
  }
  return { from, to: b.count };
}

/** Night (both scorers: "the girder grey-lavender with weak pools", Mound night x 205-1280 y 425-487): on the girder's marked faces after
 *  dark the moon and sky keep `moon` of their light, taken `grey` toward its luma and warmed a little (`warm`), so the band reads a dark
 *  weathered paint, not lavender; and each deck lamp's light (WAVERLEY_BRIDGE_LAMPS) falls `reach` m about it down the face from the
 *  cornice, fading `fall` m a metre under it, at `gain` of the parapet's lamp colour. Night program only. ASSUMED, tuned from captures. */
export const WB_GIRDER_NIGHT_W39 = { moon: 0.55, grey: 0.85, warm: [1.0, 0.95, 0.86] as readonly number[], reach: 3.6, fall: 1.4, gain: 0.12, colour: [1.0, 0.8, 0.6] as readonly number[] } as const;// pass 2 (the p1 LAND score: under each lamp the web 150,110,71, brighter and more orange than the parapet's 124,98,77 over it): 0.12 of a warm grey [1, 0.8, 0.6] (was 0.3 of [1, 0.68, 0.36])// own capture br39a: 0.5 of [1, 0.58, 0.22] read as saturated orange bands (saturation 0.34)
export function girderNightW39(lamps: readonly Pt[]): string {
  const N = WB_GIRDER_NIGHT_W39, n = (v: number) => v.toFixed(4), v3 = (c: readonly number[]) => `vec3(${c.map(n).join(',')})`;
  return `
// waverley-girder-night-w39-begin
if (vPaintStone.y < -5.0 && vPaintStone.x > -0.25) {
 float w39H = -10.0*vPaintStone.x-3.0;
 float w39M = mix(1.0,${n(N.moon)},uStationLampLevel);
 float w39G = ${n(N.grey)}*uStationLampLevel;
 reflectedLight.directDiffuse = w39M*mix(reflectedLight.directDiffuse,dot(reflectedLight.directDiffuse,vec3(0.2126,0.7152,0.0722))*${v3(N.warm)},w39G);
 reflectedLight.indirectDiffuse = w39M*mix(reflectedLight.indirectDiffuse,dot(reflectedLight.indirectDiffuse,vec3(0.2126,0.7152,0.0722))*${v3(N.warm)},w39G);
 float w39Pool = 0.0;${lamps.map(([x, z], i) => `\n vec2 w39L${i} = vStationLampWorld.xz-vec2(${x.toFixed(2)},${z.toFixed(2)}); w39Pool += exp(-dot(w39L${i},w39L${i})/${n(N.reach ** 2)});`).join('')}
 w39Pool = min(w39Pool,1.0)*exp(-max(0.0,-w39H-${n(WB_BAND_W39.cornice)})/${n(N.fall)});
 totalEmissiveRadiance += uStationLampLevel*${v3(N.colour)}*diffuseColor.rgb*${n(N.gain)}*w39Pool;
}
// waverley-girder-night-w39-end`;
}
