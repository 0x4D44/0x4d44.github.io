// Wave 48 North Bridge pier faces (F3, frontage baseline f3d31027 s1): one chunk for the shared paint's day program
// (waverley-frontage.ts), run after waves 39-43's pier and rib chunks. No geometry, so no triangle or draw moves, and the frontage
// night program keeps its bytes.
import { rgb } from './materials.ts';
import { NORTH_PIER } from './waverley-frontage-bridges.ts';
import { NORTH_CAP_W39, type PierBox } from './waverley-bridges-w39.ts';
import { NB_PIERS_W41 } from './waverley-nbpiers-w41.ts';
import { NB_RUSTIC_W42 } from './waverley-nbridge-w42.ts';

const n = (v: number) => v.toFixed(4);
const LUMA = 'vec3(0.2126,0.7152,0.0722)';
const hash = (a: string) => `fract(sin(dot(${a},vec2(127.1,311.7)))*43758.5453)`;

/** s1 gap (wv-north-bridge-west x 415-490 y 330-385): "the left pier face is a grey checker texture rather than sooted rustication".
 *  MEASURED on BASE f3d31027: the near pier's stones each a hashed tone (waves 39 and 41's per-stone tones, wave 41's 0.62 m wash
 *  patches and 0.3 m streaks, wave 42's 0.7 m soot and wash streaks, all square-edged on the stone grid), so the face reads as
 *  light and dark squares. R-wv1-a in memory: dark sooted ashlar, its courses parted by deep horizontal channels, the stone even
 *  stone to stone, lighter under the cap and darkening downward in long soft streaks. On each pier's shaft faces (NORTH_PIER.fine
 *  coursing, the same boxes as waves 39-42, under the cap's shadow), by day, every earlier term is replaced by:
 *  - the face's own flat level (`level` of the stone's luma: wave 41's level times wave 42's gain), one tone for every stone;
 *  - channelled rustication on wave 42's grid (0.64 m courses, NORTH_PIER.block blocks, staggered half a block): each bed joint a
 *    channel `channel` m (never under `px` pixels) in shadow at `root`, the stone's lower arris over it shaded `under`, the stone
 *    under it lit `top` along its upper arris (`arris` m, never under `px` pixels); the perpends a single fine line at `perp`;
 *    the relief eased `far[1]` of the way toward flat as a pixel grows from `far[0]` to `far[2]` m, so the far pier's 5 px courses
 *    part without striping;
 *  - soot falling with depth under the cap: `head` at the cap's shadow to `foot` at `fall` m down;
 *  - long soft streaks: smooth value noise `streak[0]` m along the face by `streak[1]` m down it, `amp` either way, faded in over the
 *    first `fadeIn` m under the cap, so streaks run down the face and never square off on a stone.
 *  ASSUMED gains, photo-scaled from R-wv1-a (the rustication's channels about a sixth of a course). */
export const NB_PIERFACE_W48 = {
  level: NB_PIERS_W41.level * NB_RUSTIC_W42.gain,
  channel: 0.07, arris: 0.06, px: 1.0, root: 0.38, under: 0.72, top: 1.3, perp: 0.74,
  far: [0.08, 0.45, 0.16] as readonly number[],
  head: 0.95, foot: 0.76, fall: 5,
  streak: [1.1, 5] as readonly number[], amp: 0.16, fadeIn: 1.5,
} as const;
/** Pass 2 (own capture p1 on 525298fe: the checker gone, but the near pier's median rose 36 to 50 luma, x 420-488 y 345-382,
 *  against R-wv1-a's 37-41): `head` 0.95 (was 1.14), `foot` 0.76 (was 0.8) over `fall` 5 m (was 7), so the near pier's visible top
 *  sits at the photo's level and the soot fall reads within it; the channel's `root` 0.38 (was 0.42) and the perpends 0.74 (was
 *  0.78), the p10 having risen 18 to 27. ASSUMED. */

/** The constants as numbers, so a test can pass a variant. */
export type PierFaceW48 = { readonly [k in keyof typeof NB_PIERFACE_W48]: (typeof NB_PIERFACE_W48)[k] extends number ? number : readonly number[] };
/** The pier chunk: `boxes` as wave 39's (northPierBoxes), `axis` north to south along the bridge, `west` across toward its west side. */
export function northPierFaceW48(boxes: readonly PierBox[], axis: readonly [number, number], west: readonly [number, number], K: PierFaceW48 = NB_PIERFACE_W48): string {
  const P = NORTH_PIER, stone = rgb(P.stone[0]!), S = 0.2126 * stone[0]! + 0.7152 * stone[1]! + 0.0722 * stone[2]!;
  const under = P.bed[0]! + NORTH_CAP_W39.shadow[0]! + 0.01;
  return `
// north-pierface-w48-begin
if (abs(vPaintStone.x-${n(P.fine)}) < 0.005) {
 vec3 p48W = cameraPosition - vViewPosition*mat3(viewMatrix);
 vec3 p48N = normalize((vec4(vNormal,0.0)*viewMatrix).xyz);
 if (abs(p48N.y) < 0.5) {${boxes.map((b) => `
  {
   vec2 p48D = p48W.xz-vec2(${n(b.c[0])},${n(b.c[1])});
   float p48T = dot(p48D,vec2(${west.map(n).join(',')}));
   float p48Cap = (p48T > 0.0 ? ${n(b.cap[0])} : ${n(b.cap[1])})-${n(under)};
   if (abs(dot(p48D,vec2(${axis.map(n).join(',')}))) < ${n(b.along)} && abs(p48T) < ${n(b.across)} && p48W.y < p48Cap) {
    float p48Y = p48W.y-vPaintStone.y;
    float p48Row = floor(p48Y/${n(P.fine)});
    float p48A = dot(p48W.xz,normalize(vec2(-p48N.z,p48N.x)+vec2(0.00001,0.0)));
    float p48F = max(max(fwidth(p48A),fwidth(p48Y)),1e-4);
    float p48V = fract(p48Y/${n(P.fine)})*${n(P.fine)};
    float p48U = fract(p48A/${n(P.block)}+0.5*(p48Row-2.0*floor(p48Row/2.0)))*${n(P.block)};
    float p48Lo = min(p48V,${n(P.fine)}-p48V);
    float p48Si = min(p48U,${n(P.block)}-p48U);
    float p48C = max(${n(K.channel)},${n(K.px)}*p48F)*0.5;
    float p48R = max(${n(K.arris)},${n(K.px)}*p48F);
    float p48Arr = p48V < ${n(P.fine / 2)} ? ${n(K.under)} : ${n(K.top)};
    float p48M = mix(p48Arr,1.0,smoothstep(p48C+p48R-0.5*p48F,p48C+p48R+0.5*p48F,p48Lo));
    p48M = mix(${n(K.root)},p48M,smoothstep(p48C-0.5*p48F,p48C+0.5*p48F,p48Lo));
    p48M *= mix(${n(K.perp)},1.0,smoothstep(0.25*p48F,0.75*p48F+0.01,p48Si));
    p48M = mix(p48M,1.0,${n(K.far[1]!)}*smoothstep(${n(K.far[0]!)},${n(K.far[2]!)},p48F));
    float p48Dn = max(p48Cap-p48W.y,0.0);
    p48M *= mix(${n(K.head)},${n(K.foot)},smoothstep(0.0,${n(K.fall)},p48Dn));
    vec2 p48G = vec2(p48A/${n(K.streak[0]!)},p48Dn/${n(K.streak[1]!)});
    vec2 p48I = floor(p48G);
    vec2 p48H = fract(p48G);
    p48H = p48H*p48H*(3.0-2.0*p48H);
    float p48Q = mix(mix(${hash('p48I')},${hash('p48I+vec2(1.0,0.0)')},p48H.x),mix(${hash('p48I+vec2(0.0,1.0)')},${hash('p48I+vec2(1.0,1.0)')},p48H.x),p48H.y);
    p48M *= 1.0+${n(K.amp)}*(2.0*p48Q-1.0)*smoothstep(0.0,${n(K.fadeIn)},p48Dn);
    diffuseColor.rgb *= ${n(S * K.level)}*p48M/max(dot(diffuseColor.rgb,${LUMA}),1e-3);
   }
  }`).join('')}
 }
}
// north-pierface-w48-end`;
}
