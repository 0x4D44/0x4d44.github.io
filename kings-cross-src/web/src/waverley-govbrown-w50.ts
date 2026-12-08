// Wave 50 govbrown (C4; 9fbd9a3b city baselines s1 and s2 and the W49 govstone p3 landing score, wv-calton-hill-d2 against R-wv3-d and
// R-wv3-d2). Three asks, all by day only (at night every factor here is 1), no triangles, no draws:
// 1. The Governor's House browner, luma held. MEASURED (9fbd9a3b d2 capture, sky and foliage masked out): blue/red .875 on the sunlit
//    centre bay (x 294-313, y 285-345), .889 over the house (x 240-366, y 243-335); R-wv3-d's house (x 700-790, y 230-380 of 1600) .78,
//    R-wv3-d2's .89-.91. The p3 scorer asks .78-.80 on the lit faces. W49's chroma-only tint took the house .96 to .89; its own capture gs3
//    at twice that tint read the centre bay .80. So a further `tint` (W49's zero-luma direction, x1.1) on the house: no face changes value.
// 2. The rubble less stamped in the panorama (x 0-134, y 394-495): W49's courses all .7 m and every block in a course one length, its
//    joints one darkness. W50_RUBBLE_VARY warps the course and block coordinates (two incommensurate sines, so heights run about .55-1.0 m
//    and lengths vary within a course, never a period a viewer picks out) and sets each block's joint darkness in a range about W49's .72.
// 3. The buildings right of the house (d2 x 365-495, y 315-360: St Andrew's House's parts, OSM way/938128677-938128693, with two small
//    Calton Hill blocks inside the same box) read as plain flat-topped boxes; R-wv3-d shows the same sooted brown stone as the house.
//    MEASURED (9fbd9a3b d2): the hipped upper range (x 365-420, y 315-345) B/R .80, luma 28; the lower ranges (x 420-495, y 340-360) .85,
//    58; R-wv3-d's lower range (x 1020-1290, y 390-500) .77. So on their walls (not roofs), outside the house's box: a smooth soot mottle
//    `cell` m (about 10 x 20 px at d2's 3.3 px a metre there), soot runs down from each storey line, and half the house's extra tint; the
//    texture divided by `norm` so the display mean is kept (scorers disagree on darkness: do not darken), and faded out where a cell
//    falls under `fade` px, so the far views take none of it (no aliasing). Flat roofs stay: R-wv3-d2 shows St Andrew's House flat-topped
//    too, and from d2's eye (below the hill) a parapet would not show.
import {w49RubbleCore,type W49RubbleVary} from './waverley-govstone-w49.ts';

const f=(x:number)=>x.toFixed(4);

/** ASSUMED, sized from the MEASURED ratios above: the house's extra zero-luma tint (W49's direction x1.1). */
export const WAVERLEY_W50_GOVBROWN={tint:[.0396,-.00374,-.07975] as const} as const;
/** ASSUMED: [amp, period, amp, period] in courses (bed) and in blocks (head); slopes 1 +- .30 so no course under ~.54 m (2.6 px at d2,
 *  inside W49's fade); `joint` [lo, hi] a block's joint factor (mean .73, W49's .72). */
export const W50_RUBBLE_VARY:W49RubbleVary={bed:[.08,2.7,.08,4.3],head:[.10,2.3,.06,3.7],joint:[.60,.86]};
/** MEASURED from the scene's OSM outlines (way/938128677-938128693, x 327.0-486.5, z -222.0 to -127.7), 1 m round: [x0, x1, z0, z1]. */
export const W50_NEIGHBOURS_BOX=[326,487.5,-223,-126.7] as const;
/** ASSUMED: `cell` [across, up] m of the soot mottle and its range `lo`-`hi`; soot runs `run` m wide, a share `runShare` of them, `runK`
 *  dark, from a storey line every `storey` m, gone `runLen` of a storey down; `tintK` of the house's extra tint; `fade` [0]-[1] px a cell
 *  across; `norm` keeps the display mean (web/tests/waverley-govbrown-w50.test.ts measures it). */
export const WAVERLEY_W50_NEIGHBOURS={cell:[3,6] as const,lo:.62,hi:1.30,run:1.5,runShare:.4,runK:.64,storey:3.5,runLen:.7,tintK:.5,
 fade:[3,6] as const,norm:.915} as const;
/* Own capture gb1 (lo .80, hi 1.14, runK .78, norm .947): the house read .875 to .803 B/R on the centre bay at luma 75.5 to 75.7, but
 * the neighbours moved at most 11-12 levels (x 365-495, y 315-365), too faint at native size: the range widened and the runs darkened. */

const hash=(v:string)=>`fract( sin( dot( ${v}, vec2( 12.9898, 78.233 ) ) ) * 43758.5453 )`;
const inBox=(b:readonly number[])=>`step( ${f(b[0]!)}, vW45.x ) * step( vW45.x, ${f(b[1]!)} ) * step( ${f(b[2]!)}, vW45.z ) * step( vW45.z, ${f(b[3]!)} )`;

/** The house's rubble with wave 50's variation (W49's block, its own marks). */
export const w50RubbleCore=(box:readonly number[]):string=>w49RubbleCore(box,W50_RUBBLE_VARY);

/** On `w47C` (in/out), by day `w47Day`, at `vW45` with the world normal `w47Nw`: the house (`box`) its extra tint; the neighbours (outside
 *  `box`) their walls' soot mottle, runs and tint. */
export const w50GovbrownCore=(box:readonly number[]):string=>{const T=WAVERLEY_W50_GOVBROWN.tint,N=WAVERLEY_W50_NEIGHBOURS;return `
 { float w50House = ${inBox(box)} * w47Day;
  float w50L = dot( w47C, vec3( 0.2126, 0.7152, 0.0722 ) );
  vec3 w50Tint = vec3( ${T.map(f).join(', ')} );
  w47C += w50House * w50L * w50Tint;
  float w50On = ${inBox(W50_NEIGHBOURS_BOX)} * ( 1.0 - ${inBox(box)} ) * ( 1.0 - step( 0.5, abs( w47Nw.y ) ) ) * w47Day;
  float w50U = mix( vW45.x, vW45.z, step( abs( w47Nw.z ), abs( w47Nw.x ) ) );
  float w50Fp = max( max( fwidth( w50U ), fwidth( vW45.y ) ), 1e-4 );
  float w50Fade = smoothstep( ${f(N.fade[0])}, ${f(N.fade[1])}, ${f(N.cell[0])} / w50Fp );
  vec2 w50Q = vec2( w50U / ${f(N.cell[0])}, vW45.y / ${f(N.cell[1])} );
  vec2 w50I = floor( w50Q );
  vec2 w50F = w50Q - w50I;
  w50F = w50F * w50F * ( 3.0 - 2.0 * w50F );
  float w50N = mix( mix( ${hash('w50I')}, ${hash('w50I + vec2( 1.0, 0.0 )')}, w50F.x ), mix( ${hash('w50I + vec2( 0.0, 1.0 )')}, ${hash('w50I + vec2( 1.0, 1.0 )')}, w50F.x ), w50F.y );
  float w50T = mix( ${f(N.lo)}, ${f(N.hi)}, smoothstep( 0.15, 0.85, w50N ) );
  float w50Rc = floor( w50U / ${f(N.run)} );
  float w50Rf = fract( w50U / ${f(N.run)} );
  float w50Rs = vW45.y / ${f(N.storey)} + ${hash('vec2( w50Rc, 11.0 )')};
  float w50Run = step( ${f(1-N.runShare)}, ${hash('vec2( w50Rc, floor( w50Rs ) )')} ) * smoothstep( 0.0, 0.3, min( w50Rf, 1.0 - w50Rf ) ) * ( 1.0 - smoothstep( 0.0, ${f(N.runLen)}, 1.0 - fract( w50Rs ) ) );
  w50T *= mix( 1.0, ${f(N.runK)}, w50Run );
  float w50Tex = mix( 1.0, w50T / ${f(N.norm)}, w50Fade );
  vec3 w50C = ( w47C + w50L * ${f(N.tintK)} * w50Tint ) * w50Tex;
  w47C = mix( w47C, w50C, w50On ); }
`;};
