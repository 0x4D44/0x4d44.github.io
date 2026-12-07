// Wave 41 North Bridge piers and ribs (F3, frontage baselines 9aad319c s1 and s2). Day only: three chunks for the shared paint's day
// program (waverley-frontage.ts), run after wave 39's pier, rib and parapet chunks. No geometry, so no triangle or draw moves, and the
// night program keeps its bytes.
import type { Pt } from '../../core/geo.ts';
import { rgb } from './materials.ts';
import { NORTH_BRIDGE, NORTH_IMPOST, NORTH_PIER } from './waverley-frontage-bridges.ts';
import { NORTH_CAP_W39, type PierBox } from './waverley-bridges-w39.ts';

type Frame = { length: number; at(s: number, t: number): Pt; width(s: number): number };
const n = (v: number) => v.toFixed(4);
const LUMA = 'vec3(0.2126,0.7152,0.0722)';
const hash = (a: string) => `fract(sin(dot(${a},vec2(127.1,311.7)))*43758.5453)`;
const isColour = (hex: number) => `(length(vColor.rgb-vec3(${rgb(hex).map(n).join(',')}))<0.003)`;

/** Both scorers, gap 1 (wv-north-bridge-west x 413-490 y 323-388 and x 900-935 y 285-370): "the piers are clean banded boxes; the
 *  photos show rough, sooted rusticated masonry". MEASURED on BASE 9aad319c: the far pier (x 905-935 y 300-368) row means' spread 18.7
 *  luma against the column means' 6.9, p10 22 under a median 40 (a 1-2 px near-black joint line at every course, 10-20 luma, and pale
 *  dressing bands at 109-136); the near pier (x 420-488 y 350-380) p10 14, median 41. R-wv1-a in memory, the same piers (x 405-465
 *  y 385-475 and x 978-1012 y 360-470): rows 4.3 and 3.9 against columns 6.0 and 2.9, p10 29-34 under a median 37-41, so the photo's
 *  courses part the stones without striping the face. On each pier's upright faces under its cap's shadow (NORTH_CAP_W39), by day:
 *  - the shaft (NORTH_PIER.fine coursing): its tone, all of wave 39's terms together (joints, margins, feet, streaks), drawn `flatten`
 *    of the way toward `level` of the stone's own luma, so a joint is a soft parting, not a black line;
 *  - then each stone its own crisp tone, `tone` either way by a hash of its block, and every `wash` m along the face, over `run`
 *    courses, a hashed weathering: under `soot` sooted `sootK`, over `lit` washed `litK`, so the face varies stone to stone and
 *    streak to streak, across the courses, as the photo's does (real tone, no soft noise);
 *  - the dressing bands (the impost, the springing course, the moulding at the deck: `dressings`) drawn `dressFlatten` of the way
 *    toward `dress` of the stone, so the one band the photo shows stays a band and the rest stop striping the pier.
 *  ASSUMED gains, tuned from captures against those measures. Pass 2 (own capture p1: at `level` 1 the shafts' median rose 41 to
 *  59 luma, x 420-488 y 350-380, paler than the photo's soot): `level` 0.72, the dressings 1.3 (was 1.5) and 0.75 of the way (was 0.6).
 *  Pass 4 (the p1 LAND score's asks on dc1130cb): the near pier a little light and flat, median 48 against R-wv1-a's 37: `level` 0.6;
 *  and long soot streaks as the photo's, every `streak` m along a face, `long` courses long, those hashed under `streaks[0]` sooted
 *  `streaks[1]`, those over `streaks[2]` washed `streaks[3]`. And the pier's core faces toward the spans (NORTH_PIER.core, 0.32 m
 *  prisms in four tones), which fill wv-platform-signal x 1090-1280 y 100-470 in regular horizontal bands (MEASURED rows 8.2 against
 *  columns 4.8 luma on dc1130cb): drawn `flatten` toward `coreLevel` of the stone and given the shaft's stones (0.64 m courses from
 *  datum 0, NORTH_PIER.block blocks), with `joint` m joints darkened to `jointK`, faded out as a pixel nears `jointFade` m, the same
 *  stone tone and streaks. ASSUMED. */
export const NB_PIERS_W41 = {
  level: 0.6, flatten: 0.75, tone: 0.2, wash: 0.62, run: 4, soot: 0.3, sootK: 0.8, lit: 0.8, litK: 1.3,
  dress: 1.3, dressFlatten: 0.75,
  streak: 0.3, long: 9, streaks: [0.22, 0.68, 0.9, 1.2] as readonly number[],
  core: NORTH_PIER.core as readonly number[], coreLevel: 0.85, joint: 0.035, jointK: 0.6, jointFade: [0.03, 0.07] as readonly number[],
  dressings: [NORTH_PIER.dressing, NORTH_PIER.springCourse, NORTH_IMPOST.colour] as readonly number[],
} as const;

/** The pier chunk: `boxes` as wave 39's (northPierBoxes), `axis` north to south along the bridge, `west` across toward its west side. */
export function northPierW41(boxes: readonly PierBox[], axis: readonly [number, number], west: readonly [number, number]): string {
  const K = NB_PIERS_W41, P = NORTH_PIER, stone = rgb(P.stone[0]!), S = 0.2126 * stone[0]! + 0.7152 * stone[1]! + 0.0722 * stone[2]!;
  const under = P.bed[0]! + NORTH_CAP_W39.shadow[0]! + 0.01;
  return `
// north-piers-w41-begin
{
 vec3 w41W = cameraPosition - vViewPosition*mat3(viewMatrix);
 vec3 w41N = normalize((vec4(vNormal,0.0)*viewMatrix).xyz);
 bool w41Shaft = abs(vPaintStone.x-${n(P.fine)}) < 0.005;
 bool w41Dress = ${K.dressings.map(isColour).join(' || ')};
 bool w41Core = ${K.core.map(isColour).join(' || ')};
 if ((w41Shaft || w41Dress || w41Core) && abs(w41N.y) < 0.5) {${boxes.map((b, i) => `
  {
   vec2 w41D = w41W.xz-vec2(${n(b.c[0])},${n(b.c[1])});
   float w41T = dot(w41D,vec2(${west.map(n).join(',')}));
   if (abs(dot(w41D,vec2(${axis.map(n).join(',')}))) < ${n(b.along)} && abs(w41T) < ${n(b.across)} && w41W.y-(w41T > 0.0 ? ${n(b.cap[0])} : ${n(b.cap[1])}) < ${n(-under)}) {
    float w41L = max(dot(diffuseColor.rgb,${LUMA}),1e-3);
    if (w41Shaft || w41Core) {
     diffuseColor.rgb *= pow(${n(S)}*(w41Core ? ${n(K.coreLevel * K.level)} : ${n(K.level)})/w41L,${n(K.flatten)});
     float w41Y = w41Core ? w41W.y : w41W.y-vPaintStone.y;
     float w41Row = floor(w41Y/${n(P.fine)});
     float w41A = dot(w41W.xz,normalize(vec2(-w41N.z,w41N.x)+vec2(0.00001,0.0)));
     float w41B = w41A/${n(P.block)}+0.5*(w41Row-2.0*floor(w41Row/2.0));
     float w41K = floor(w41B);
     float w41H = ${hash(`vec2(floor(w41A/${n(K.wash)}),floor(w41Row/${n(K.run)})+${n(41 + i)})`)};
     float w41Q = ${hash(`vec2(floor(w41A/${n(K.streak)})+${n(7 + i)},floor(w41Row/${n(K.long)}+0.37*${hash(`vec2(floor(w41A/${n(K.streak)}),${n(3 + i)})`)}))`)};
     diffuseColor.rgb *= (1.0+${n(K.tone)}*(2.0*${hash('vec2(w41Row+9.3,w41K-4.1)')}-1.0))*(w41H < ${n(K.soot)} ? ${n(K.sootK)} : (w41H > ${n(K.lit)} ? ${n(K.litK)} : 1.0))
      *(w41Q < ${n(K.streaks[0]!)} ? ${n(K.streaks[1]!)} : (w41Q > ${n(K.streaks[2]!)} ? ${n(K.streaks[3]!)} : 1.0));
     if (w41Core) {
      float w41F = max(max(fwidth(w41A),fwidth(w41Y)),1e-4);
      float w41E = min(min(fract(w41B),1.0-fract(w41B))*${n(P.block)},min(fract(w41Y/${n(P.fine)}),1.0-fract(w41Y/${n(P.fine)}))*${n(P.fine)});
      diffuseColor.rgb *= mix(1.0,mix(${n(K.jointK)},1.0,smoothstep(${n(K.joint)}-w41F,${n(K.joint)}+w41F,w41E)),1.0-smoothstep(${n(K.jointFade[0]!)},${n(K.jointFade[1]!)},w41F));
     }
    } else diffuseColor.rgb *= pow(${n(K.dress * S)}/w41L,${n(K.dressFlatten)});
   }
  }`).join('')}
 }
}
// north-piers-w41-end`;
}

/** Both scorers, gap 2 ("the rib faces read flat", wv-north-bridge-west x 600-870 y 338-378 and x 930-1120 y 305-370): each outer
 *  rib's west web and its cover straps (wave 39's marks: v 0 at the bottom flange to 1 at the top) shaded `foot` at the soffit edge,
 *  rising to its own tone `rise` of the way up, so the face reads turned under toward the arch's soffit and the sunlit upper face keeps
 *  BASE's tone (the w39 p3 score held a pass for darkening it, about 170 to 141 luma). ASSUMED. */
export const NB_RIB_W41 = { foot: 0.7, rise: 0.6 } as const;
export function northRibW41(): string {
  const K = NB_RIB_W41;
  return `
// north-rib-w41-begin
if (vPaintStone.y > 99.0 && vPaintStone.y < 302.0 && vPaintStone.x < -0.09 && vPaintStone.x > -0.41) {
 diffuseColor.rgb *= mix(${n(K.foot)},1.0,smoothstep(0.0,${n(K.rise)},(-vPaintStone.x-0.1)/0.3));
}
// north-rib-w41-end`;
}

/** s1 (wv-platform-signal x 380-1280 y 0-470): "the arch reads as flat navy from below". Under each span (its footprint `across` m to
 *  either side of the centre line, under the deck's soffit), the girders' shadowed steel (the undersides and the inner and backing
 *  webs, NORTH_PAINT's soffit and underside) graded by height: `spring` of its tone at the springing, darkening to `crown` at the deck's
 *  soffit, so each girder reads lit low and turned up into the deck's shade; and the middle of the bridge `inner` of the outer girders',
 *  further from the open sides. Pass 2 (own capture p1: from wv-platform-signal, near the crowns, the bands still flat, 35 to 33 luma at
 *  x 600-700 y 20-60): the undersides (facing down, lit from the platforms) `under` and the webs `web`, so each girder parts into a lit
 *  flange under a shaded web. ASSUMED. */
/** Pass 3 (own capture p2: the webs, the broad bands from wv-platform-signal, still flat near the crowns, 28-31 luma down a band at
 *  x 700 y 32-72): each web graded up its own depth, `web[0]` at the bottom flange to `web[1]` at the top, darker toward the deck's
 *  soffit, so each girder reads turned; the web's place found from the rib's own arc (northGirder: the intrados under a soffit graded
 *  along the span, `slope` m a metre, radius `radius`). ASSUMED.
 *  Pass 4 (the p1 LAND score on dc1130cb: the barrel's grading does not read in wv-north-bridge-west): `crown` 0.5 (was 0.85), so the
 *  barrel darkens plainly from its springing to its crown. */
export const NB_SOFFIT_W41 = { spring: 1.6, crown: 0.5, inner: 0.8, under: 1.5, web: [1.35, 0.6] as readonly number[], colours: [0x747a80, 0x83878a] as readonly number[] } as const;
export type SpanBox = { c: Pt; along: number; across: number; spring: number; top: number; slope: number; radius: number };
export function northSpanBoxes(f: Frame, deck: (p: Pt) => number): SpanBox[] {
  const N = NORTH_BRIDGE;
  return N.spans.map(([sa, sb]) => {
    const sm = (sa + sb) / 2, c = f.at(sm, 0.5), top = deck(c) - N.deckDepth;
    const spring = Math.min(deck(f.at(sa, 0.5)), deck(f.at(sb, 0.5))) - N.deckDepth - N.rib.depth - N.rise;
    const half = (sb - sa) / 2, slope = (deck(f.at(sb, 0.5)) - deck(f.at(sa, 0.5))) / (sb - sa);
    return { c, along: half, across: f.width(sm) / 2 + 0.5, spring, top, slope, radius: (half * half + N.rise * N.rise) / (2 * N.rise) };
  });
}
export function northSoffitW41(boxes: readonly SpanBox[], axis: readonly [number, number], west: readonly [number, number]): string {
  const K = NB_SOFFIT_W41;
  return `
// north-soffit-w41-begin
if (${K.colours.map(isColour).join(' || ')}) {
 vec3 w41P = cameraPosition - vViewPosition*mat3(viewMatrix);
 bool w41U = normalize((vec4(vNormal,0.0)*viewMatrix).xyz).y < -0.5;${boxes.map((b) => `
 {
  vec2 w41E = w41P.xz-vec2(${n(b.c[0])},${n(b.c[1])});
  float w41X = abs(dot(w41E,vec2(${west.map(n).join(',')})));
  float w41S = dot(w41E,vec2(${axis.map(n).join(',')}));
  if (abs(w41S) < ${n(b.along)} && w41X < ${n(b.across)} && w41P.y < ${n(b.top + 0.05)}) {
   float w41V = (w41P.y-(${n(b.top - NORTH_BRIDGE.rib.depth)}+${n(b.slope)}*w41S+sqrt(max(${n(b.radius * b.radius)}-w41S*w41S,0.0))-${n(b.radius)}))/${n(NORTH_BRIDGE.rib.depth)};
   float w41G = w41U ? ${n(K.under)} : mix(${n(K.web[0]!)},${n(K.web[1]!)},clamp(w41V,0.0,1.0));
   diffuseColor.rgb *= mix(${n(K.spring)},${n(K.crown)},smoothstep(${n(b.spring)},${n(b.top)},w41P.y))*mix(${n(K.inner)},1.0,w41X/${n(b.across)})*w41G;
  }
 }`).join('')}
}
// north-soffit-w41-end`;
}

