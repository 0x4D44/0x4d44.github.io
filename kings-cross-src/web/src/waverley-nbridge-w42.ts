// Wave 42 North Bridge (F3, frontage baselines e20b453b s1 and s2): the piers rusticated, the rib faces modelled, by day (two chunks
// for the shared paint's day program, waverley-frontage.ts, after wave 41's), and the deck's lamp pools short along the bridge at
// night (waverley-lamps.ts). No geometry: no triangle or draw moves, and the frontage night program keeps its bytes.
import type { Pt } from '../../core/geo.ts';
import type { LampSpot } from '../../core/streetlights.ts';
import { rgb } from './materials.ts';
import { NORTH_PIER } from './waverley-frontage-bridges.ts';
import { NORTH_CAP_W39, type PierBox } from './waverley-bridges-w39.ts';
import { NB_PIERS_W41, NB_RIB_W41 } from './waverley-nbpiers-w41.ts';
import { northBridgeSpots } from './waverley-bridge-lamps.ts';

const n = (v: number) => v.toFixed(4);
const LUMA = 'vec3(0.2126,0.7152,0.0722)';
const hash = (a: string) => `fract(sin(dot(${a},vec2(127.1,311.7)))*43758.5453)`;
const isColour = (hex: number) => `(length(vColor.rgb-vec3(${rgb(hex).map(n).join(',')}))<0.003)`;

/** Both scorers, gap 1 (wv-north-bridge-west x 413-490 y 323-388 and x 900-935 y 285-370): "the piers still read as banded boxes with
 *  flat faces; R-wv1-a shows rough, sooted rusticated masonry". On each pier's shaft faces (NORTH_PIER.fine coursing, the same boxes and
 *  the same stone grid as waves 39 and 41: 0.64 m courses, NORTH_PIER.block blocks staggered half a block a course), by day:
 *  - each block a projecting rusticated stone with a V-joint all round: a chamfer `chamfer` m wide (never under `px` pixels, never over
 *    a quarter course) on each edge, its top chamfer (facing up) lit `up`, its bottom (facing down) shaded `down`, its two sides
 *    `side[0]` (the left, toward the sun from the south-west) and `side[1]`, and the joint's root `root` dark over `rootPx` pixels, so
 *    each stone reads as a block standing proud, not a band;
 *  - the geometry's own joint strips (NORTH_PIER.jointColour, laid on frame stations that the shader grid does not share) taken to the
 *    face's level, so only this grid's joints draw;
 *  - broad soot streaks every `streak` m along the face, `long` courses long, those hashed under `soot[0]` sooted `soot[1]`, those over
 *    `wash[0]` washed `wash[1]` (wave 41's 0.3 m streaks are under 3 px on the far pier and do not read there);
 *  - `gain` to hold the face's median at wave 41's (R-wv1-a in memory: the near pier median 37-41).
 *  ASSUMED sizes and gains, photo-scaled from R-wv1-a (the piers' stones about 2:1, the joints deep and shadowed under each stone). */
export const NB_RUSTIC_W42 = {
  chamfer: 0.12, px: 1.4, up: 1.55, down: 0.62, side: [1.15, 0.8] as readonly number[], root: 0.65, rootPx: 0.9,
  streak: 0.7, long: 8, soot: [0.3, 0.55] as readonly number[], wash: [0.82, 1.35] as readonly number[], gain: 1.14,
} as const;
/** Pass 2 (own capture p1 on e9659bb67: the near pier's median fell 39 to 32 luma and its p10 24 to 11, x 420-488 y 350-380, against
 *  R-wv1-a's 37-41 and p10 about 0.8 of the median: the joints read as a black grid): the root 0.55 (was 0.3), the bottom chamfer 0.62
 *  (was 0.5), the sides 1.15 and 0.8 (were 1.18 and 0.72), the top 1.55 (was 1.5), `gain` 1.14 (was 1.06). ASSUMED.
 *  Pass 3 (the p2 HOLD score on 4d38452f: the far pier's streaks do not read, x 905-935 y 300-368, asking 2-3 px and 15 luma against
 *  the stone; the near pier's joint roots near black, min luma 3): the streaks 0.7 m wide (was 0.9; about 6 px there), 8 courses long
 *  (was 6), sooted 0.55 (was 0.68) and washed 1.35 (was 1.22), a few more of each; the root 0.65 (was 0.55). */

/** The pier chunk: `boxes` as wave 39's (northPierBoxes), `axis` north to south along the bridge, `west` across toward its west side. */
export function northPierW42(boxes: readonly PierBox[], axis: readonly [number, number], west: readonly [number, number], K: typeof NB_RUSTIC_W42 = NB_RUSTIC_W42): string {
  const P = NORTH_PIER, stone = rgb(P.stone[0]!), S = 0.2126 * stone[0]! + 0.7152 * stone[1]! + 0.0722 * stone[2]!;
  const under = P.bed[0]! + NORTH_CAP_W39.shadow[0]! + 0.01;
  return `
// north-piers-w42-begin
if (abs(vPaintStone.x-${n(P.fine)}) < 0.005) {
 vec3 w42W = cameraPosition - vViewPosition*mat3(viewMatrix);
 vec3 w42N = normalize((vec4(vNormal,0.0)*viewMatrix).xyz);
 if (abs(w42N.y) < 0.5) {${boxes.map((b, i) => `
  {
   vec2 w42D = w42W.xz-vec2(${n(b.c[0])},${n(b.c[1])});
   float w42T = dot(w42D,vec2(${west.map(n).join(',')}));
   if (abs(dot(w42D,vec2(${axis.map(n).join(',')}))) < ${n(b.along)} && abs(w42T) < ${n(b.across)} && w42W.y-(w42T > 0.0 ? ${n(b.cap[0])} : ${n(b.cap[1])}) < ${n(-under)}) {
    if (${isColour(P.jointColour)}) diffuseColor.rgb *= ${n(S * NB_PIERS_W41.level)}/max(dot(diffuseColor.rgb,${LUMA}),1e-3);
    float w42Y = w42W.y-vPaintStone.y;
    float w42Row = floor(w42Y/${n(P.fine)});
    float w42A = dot(w42W.xz,normalize(vec2(-w42N.z,w42N.x)+vec2(0.00001,0.0)));
    float w42B = w42A/${n(P.block)}+0.5*(w42Row-2.0*floor(w42Row/2.0));
    float w42F = max(max(fwidth(w42A),fwidth(w42Y)),1e-4);
    float w42C = min(max(${n(K.chamfer)},${n(K.px)}*w42F),${n(P.fine / 4)});
    float w42U = fract(w42B)*${n(P.block)};
    float w42V = fract(w42Y/${n(P.fine)})*${n(P.fine)};
    float w42Lo = min(w42V,${n(P.fine)}-w42V);
    float w42Si = min(w42U,${n(P.block)}-w42U);
    float w42E = min(w42Lo,w42Si);
    float w42M = ${n(K.gain)};
    if (w42E < w42C) w42M *= w42Lo <= w42Si ? (w42V > ${n(P.fine / 2)} ? ${n(K.up)} : ${n(K.down)}) : (w42U < ${n(P.block / 2)} ? ${n(K.side[0]!)} : ${n(K.side[1]!)});
    w42M *= mix(${n(K.root)},1.0,smoothstep(0.25*${n(K.rootPx)}*w42F,${n(K.rootPx)}*w42F,w42E));
    float w42Q = ${hash(`vec2(floor(w42A/${n(K.streak)})+${n(11 + i)},floor(w42Row/${n(K.long)}+0.43*${hash(`vec2(floor(w42A/${n(K.streak)}),${n(5 + i)})`)}))`)};
    w42M *= w42Q < ${n(K.soot[0]!)} ? ${n(K.soot[1]!)} : (w42Q > ${n(K.wash[0]!)} ? ${n(K.wash[1]!)} : 1.0);
    diffuseColor.rgb *= w42M;
   }
  }`).join('')}
 }
}
// north-piers-w42-end`;
}

/** Both scorers, gap 2 ("the rib faces read flat; wave 41's shaded round is not legible", wv-north-bridge-west x 600-870 y 338-378 and
 *  x 930-1120 y 305-370): each outer rib's west web and cover straps (wave 39's marks, v 0 at the bottom flange to 1 at the top), with
 *  wave 41's soft foot shade taken back out, modelled as a plate under two flanges in sun: the top flange's shadow on the web, `shadow[0]`
 *  of its depth (never under `px` pixels) at `shadow[1]`; under it the lit plate; at its foot, over the bottom flange, a lit lip
 *  `lip[0]` deep (at least a pixel) at `lip[1]`; between, the plate turned under `turn` toward its foot. Each band is a pixel or more at
 *  F3's range, so the rib reads as a plate between flanges at native size. ASSUMED, photo-scaled from R-wv1-a. */
/** Pass 2 (own capture p1: the shadow drew one pixel, wv-north-bridge-west x 782 y 343, the web 11 px tall): `shadow` 0.3 of the web
 *  (was 0.2), at least `px` 2.5 pixels (was 1.6), at 0.6 (was 0.55). */
/** Pass 3 (the p2 HOLD score: x 760-800 y 340-352, the box's p5 and p95 unmoved, the band lost on a 12 px rib): the top `shadow` 0.45
 *  of the web (was 0.3), at least 4 px (was 2.5), at 0.5 (was 0.6), so the upper part of each rib reads as shade under the flange. */
export const NB_RIB_W42 = { shadow: [0.45, 0.5] as readonly number[], px: 4, lip: [0.08, 1.18] as readonly number[], turn: 0.9 } as const;
export function northRibW42(): string {
  const K = NB_RIB_W42, W = NB_RIB_W41;
  return `
// north-rib-w42-begin
if (vPaintStone.y > 99.0 && vPaintStone.y < 302.0 && vPaintStone.x < -0.09 && vPaintStone.x > -0.41) {
 float r42V = clamp((-vPaintStone.x-0.1)/0.3,0.0,1.0);
 float r42F = max(fwidth(r42V),1e-4);
 float r42M = 1.0/mix(${n(W.foot)},1.0,smoothstep(0.0,${n(W.rise)},r42V));
 float r42S = max(${n(K.shadow[0]!)},${n(K.px)}*r42F);
 r42M *= mix(${n(K.shadow[1]!)},1.0,smoothstep(r42S-0.5*r42F,r42S+0.5*r42F,1.0-r42V));
 float r42L = max(${n(K.lip[0]!)},r42F);
 r42M *= r42V < r42L ? ${n(K.lip[1]!)} : mix(${n(K.turn)},1.0,smoothstep(r42L,0.5,r42V));
 diffuseColor.rgb *= r42M;
}
// north-rib-w42-end`;
}

/** s2 night (wv-north-bridge-west x 100-420 y 330-356; s1 x 150-1130 y 290-350): "an orange strip of deck lamp spill along the deck
 *  reads as streaks". Wave 40 cut each deck pool to 4.5 m to its edge, but seen along the deck at a grazing angle a round pool still
 *  runs out into a thin streak, and the two sides' pools join. Each lamp on the deck (northBridgeSpots) keeps its pool `across` m wide
 *  across the bridge (about the world x axis: the bridge runs 16 degrees off z) but only `along` m along it, so it lies as a short pool
 *  under its own lamp with dark deck to the next. ASSUMED sizes.
 *  Pass 2 (own capture p1: at 3.6 m the near deck's pools still ran together, wv-north-bridge-west x 200-410 y 335-350): `along` 2.6 m
 *  (was 3.6).
 *  Pass 3 (the p2 HOLD score: from above, night wv-overview x 660-720 y 340-490, the 2.6 x 9 m pools read as thin orange painted slashes
 *  beside the round pools): nearly round but short, `along` 4.6 m and `across` 6.6 m, the generic soft falloff kept. */
export const NB_DECK_POOLS_W42 = { across: 6.6, along: 4.6 } as const;
export function northBridgeDeckPoolSize(spots: readonly LampSpot[], frame: { length: number; at: (s: number, t: number) => Pt } | undefined,
  fallback?: (s: LampSpot, i: number) => readonly [number, number] | undefined): (s: LampSpot, i: number) => readonly [number, number] | undefined {
  const deck = northBridgeSpots(spots, frame), size = [NB_DECK_POOLS_W42.across, NB_DECK_POOLS_W42.along] as const;
  return (s, i) => deck.has(s) ? size : fallback?.(s, i);
}
