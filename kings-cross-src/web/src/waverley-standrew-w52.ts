// Wave 52 standrew2 (C4; both 18d8ca11 city baselines, wv-calton-hill-d2 against R-wv3-d2).
// 1. St Andrew's House (d2 x 365-495, y 310-378) "dark flat-topped blocks; the W51 pier rhythm does not read at this distance, wv3-d2
//    shows paler, stepped stone". MEASURED (18d8ca11 d2 capture; R-wv3-d2 at 1600 px, each against its own sky): the upper block's
//    face to the eye (x 368-418, y 318-343) p50 28 luma, stone 25-60 between windows at 6, sky 210: .13 of the sky; the photo's upper
//    block (x 452-512, y 274-310) about 65 against a sky of about 190: .34. The lower ranges (x 420-495, y 345-375) p50 74, stone 80-140;
//    the photo's (x 516-548, y 314-380) stone 100-180 against 190. So by day, on the walls' FABRIC_LOT program in W51's box (St Andrew's
//    House, not the Governor's House), the STONE (never the glass) takes a plain factor: `lift` on a face out of the sun turned toward
//    d2's eye (W51's shaded rule), `liftLit` on the others, so the stone reads paler weathered grey while the windows stay dark and
//    the W51 pier/bay strips read against it; and a darker eave band `eave` m deep under each face's head (the face's top, vFabricAge.x)
//    at `eaveTone`, under W51's cornice, darker too (W51_SAH_CORNICE.tone), so each set-back tier reads by its own shaded head.
// 2. The Political Martyrs' obelisk (d2 x 75-105, y 165-315) "an untextured dark shaft" (s2). MEASURED (R-wv3-d2 x 96-122, y 120-210 of
//    1600): its shaded face about 45, its lit face about 85 (.53), both mottled course by course (p10-p90 about 25-70); the capture's
//    shaded face 27 against its lit 87 (.31), flat (p10-p90 26-29). So by day, on the monuments' program inside OBELISK_BOX: ashlar
//    courses `course` m high, blocks `block` m long staggered by half a block, each block its own tone in [`lo`, `hi`] (smooth hash, low
//    amplitude), the bed joints a `joint`-m line at `jointTone` (faded below about 1.5 px), and a face out of the sun lifted by `shade`
//    so the split reads near the photo's .5 rather than .3.
// Day only (w47Day: at night every factor is 1). No triangles, no draws.
import {W50_NEIGHBOURS_BOX} from './waverley-govbrown-w50.ts';
import {W51_SAH_CORNICE,WAVERLEY_W51_STANDREW} from './waverley-standrew-w51.ts';
import {CITY_TEXTURES} from './materials.ts';

const f=(x:number)=>x.toFixed(4);
const inBox=(b:readonly number[])=>`step( ${f(b[0]!)}, vW45.x ) * step( vW45.x, ${f(b[1]!)} ) * step( ${f(b[2]!)}, vW45.z ) * step( vW45.z, ${f(b[3]!)} )`;

/** ASSUMED, from the MEASURED ratios above: `lift` the stone factor (linear) on St Andrew's House's shaded faces toward d2 (display
 *  about x1.5), `liftLit` on its other faces (about x1.1), `eave` storeys (the map's 3.6 m) under the head at `eaveTone`
 *  (W51's cornice covers its top .6 m, so about .5 m of shade shows under the cornice's own dark face). */
export const WAVERLEY_W52_STANDREW={lift:4,knee:.24,liftLit:1.25,pierLit:.85,pierRatio:1.35,eave:.3,eaveTone:.5} as const;
/* Own capture sa1 (lift 2.4 on piers and spandrels alike): d2's upper block p50 28 to 38, short of the +20; and the piers, already W51's
 * x3 (shaded) or x1.2 (sunlit) over the wall, went near white in wv-waverley-bridge-mound (portico x 940-960, y 383-400 p50 151 to 179;
 * 18d8ca11 scorer s3b: bring them to about 1.1-1.15 of the wall) and in wv-overview (x 1196-1203, y 336-343). So the piers (W51's
 * stone between window columns) take their own factor: on a sunlit face `pierLit` (W51's 1.2 to about 1.02, against its spandrels'
 * .75 x 1.25 = .94: 1.09), on a shaded face toward d2 `pierRatio` times its lifted spandrels (W51's x3 pier against .4 x 3 = 1.2);
 * the shaded stone's `lift` 2.4 to 4, so the whole stone, not the piers, carries the paler grey. */
/* Own capture sa2: d2's upper block's west face pale grey (p50 28 to 39, its stone 60-90), but the Mound portico (x 940-960, y 383-400)
 * a shaded face toward d2 that W51 had already lifted to p50 151, went to 178 and a white slab; the overview specks (x 1196-1203,
 * y 336-343) 100 to 153. So the shaded lift rolls off: the stone's linear value v goes to v k / (1 + v k / `knee`) (monotonic, so
 * the texture keeps its order), which lifts the dark stone (display 30 to about 60, 60 to about 90) and brings the already-pale
 * stone down toward the knee (151 to about 125, 1.1-1.15 of the range's wall). */
/* Own capture sa3: the panorama's near block (x 51-71, y 554-566) went near black (p50 33 to 12): the eave band ran on every face, and
 * there it covers most of a short wall under its roof. The band now only on faces toward d2's eye (W51_SAH_CORNICE.eye, the same gate
 * as W51's cornice and shaded lift), and W51's cornice tone .42 to .6. */
/** Pass 2 (p1 landing score on 91f63d2ab, wv-calton-hill-d2 against R-wv3-d2; C4 holds at 8.0):
 *  1. the upper block's right section (x 396-414, y 318-343) a dark flat face, p50 21: MEASURED by a Node raycast from d2's frozen
 *     camera, it is one wall face, normal (-.31, 0, .95), x 414-423, z -153 to -150, y 30-37, n.L .38 to the sun (sunlit by its
 *     normal) yet at luma 21: in cast shadow. Inside `shadowBox` and facing `shadowN` (dot over .95) it takes the shaded lift.
 *  2. the lower ranges (x 365-495, y 345-372) a flat band: within `band` m of the eye (d2 and the North Bridge view of Calton Hill at
 *     310-365 m; not the panorama at 140 m, the overview at 660 m or the Mound view at 760-815 m, where s3b asked the piers held near
 *     the wall), the piers take `pierBoost` and the window bays' stone `bayTone`, so lit piers stand between shaded bays (the bays
 *     about 9 px a bay at d2, the pier half of it).
 *  3. the steps between tiers: in the same band the eave band ran .45 storeys deep at .4 (pass 3: replaced, below).
 *  4. the overview specks (x 1196-1203, y 336-343; BASE p90 151, sa4 142): seen from above (the camera over `above` m), the stone's
 *     highlights roll off over `knee[0]` (linear, display about 110) with softness `knee[1]`, so no speck stands out of the wall. */
export const WAVERLEY_W52_D2={shadowBox:[413,426,-154.5,-149] as const,shadowN:[-.31,.95] as const,band:[200,260,420,520] as const,pierBoost:1.6,bayTone:.6,above:200,knee:[.157,.02] as const,
 line:.35,lineTone:.55,cornice:1.35,corniceFrom:24,portico:[465,474,-163,-149] as const} as const;
/* Pass 3 (p2 landing score on 891b6f968, d2): (1) the head band read as a soft grime smudge over the lower tier (x 398-421, y 345-356,
 * p50 36 against BASE's 45): inside `band` it is gone; instead W51's cornice (the ashlar's vertical faces at `corniceFrom` m or more in
 * the box, toward d2's eye) reads `cornice` times the wall's own lift, lighter than the face, and only a thin shadow line `line` m
 * deep at `lineTone` runs under it (W51_SAH_CORNICE.under below the head), so each step reads as a lit cornice over a shadow.
 * (2) the portico's pale front (x 430-470, y 350-373; MEASURED by the raycast: the west faces at x 466-472, z -162 to -150) takes
 * neither the shadow line nor the bays (`portico`). (3) the piers against the bays at 1x: `pierBoost` 1.35 to 1.6, `bayTone` .7 to .6. */
/** MEASURED from the scene's OSM outline (way/239888879, corners x 285.9-290.3, z -165.4 to -161), .5 m round: [x0, x1, z0, z1]. */
export const OBELISK_BOX=[285.4,290.8,-165.9,-160.5] as const;
/** ASSUMED ashlar, after R-wv3-d2 (about 1 m courses at 6 px a metre): sizes in m, tones as factors on the lit stone. */
/* Own capture sa1 (jointTone .62, shade 2.4): the shaded face 27 to 57 against its lit 83 (.69, the photo's .53) and the joints a
 * hard even stripe: `shade` 1.5 (about 45), `jointTone` .7. */
export const WAVERLEY_W52_OBELISK={course:.9,block:1.3,lo:.8,hi:1.14,joint:.09,jointTone:.7,shade:1.5} as const;

/** On `w47C` (in/out), by day `w47Day`, at `vW45` with the world normal `w47Nw` and the face's sun `w48Lit`: St Andrew's House's
 *  stone (walls' FABRIC_LOT program, W50_NEIGHBOURS_BOX less the house's `box`) and the obelisk's ashlar (OBELISK_BOX, any program:
 *  only the monuments draw there); `glass` FACADE_GLASS.stone [u0, u1, v0, v1]; `skip` (W53) a GLSL 0-1 the cornice lift leaves out. */
export const w52StandrewCore=(box:readonly number[],glass:readonly number[],skip='0.0'):string=>{const S=WAVERLEY_W52_STANDREW,W=WAVERLEY_W51_STANDREW,O=WAVERLEY_W52_OBELISK,E=W51_SAH_CORNICE.eye,P=WAVERLEY_W52_D2;return `
#ifdef FABRIC_LOT
 { float w52On = ${inBox(W50_NEIGHBOURS_BOX)} * ( 1.0 - ${inBox(box)} ) * ( 1.0 - step( 0.5, abs( w47Nw.y ) ) ) * w47Day;
  vec2 w52G = fract( vMapUv );
  float w52Glass = step( ${f(glass[0]!)}, w52G.x ) * step( w52G.x, ${f(glass[1]!)} ) * step( ${f(glass[2]!)}, w52G.y ) * step( w52G.y, ${f(glass[3]!)} );
  float w52Top = vFabricAge.x / ${f(CITY_TEXTURES.stone.tile[1])};
  float w52Eye = step( 0.0, w47Nw.x * ( ${f(E[0])} - vW45.x ) + w47Nw.z * ( ${f(E[1])} - vW45.z ) );
  float w52Cast = ${inBox(P.shadowBox)} * step( 0.95, dot( w47Nw.xz, vec2( ${f(P.shadowN[0])}, ${f(P.shadowN[1])} ) ) );
  float w52Sh = max( 1.0 - smoothstep( 0.05, 0.25, w48Lit ), w52Cast ) * w52Eye;
  float w52Dist = length( cameraPosition - vW45 );
  float w52Band = smoothstep( ${f(P.band[0])}, ${f(P.band[1])}, w52Dist ) * ( 1.0 - smoothstep( ${f(P.band[2])}, ${f(P.band[3])}, w52Dist ) );
  float w52Por = ${inBox(P.portico)};
  float w52Eave = step( w52Top - ${f(S.eave)}, vMapUv.y ) * step( vMapUv.y, w52Top ) * step( 0.0, vMapUv.y ) * w52Eye;
  float w52Line = step( w52Top - ${f((W51_SAH_CORNICE.under+P.line)/CITY_TEXTURES.stone.tile[1])}, vMapUv.y ) * step( vMapUv.y, w52Top - ${f(W51_SAH_CORNICE.under/CITY_TEXTURES.stone.tile[1])} ) * step( 0.0, vMapUv.y ) * w52Eye * ( 1.0 - w52Por );
  vec2 w52W = fwidth( vMapUv );
  float w52Near = 1.0 - smoothstep( ${f(W.fade[0])}, ${f(W.fade[1])}, max( w52W.x, w52W.y ) );
  float w52Grid = step( 0.0, vMapUv.y ) * step( vMapUv.y, w52Top );
  float w52Pier = ( 1.0 - step( ${f(glass[0]!-W.margin)}, w52G.x ) * step( w52G.x, ${f(glass[1]!+W.margin)} ) ) * step( 0.0, vMapUv.y ) * step( vMapUv.y, w52Top ) * w52Near;
  float w52Raw = mix( ${f(S.lift)}, ${f(W.spandrel*W.shade*S.lift*S.pierRatio/Math.min(W.pier*W.shade,W.capShade))}, w52Pier );
  float w52K = mix( mix( ${f(S.liftLit)}, ${f(S.pierLit)}, w52Pier ), w52Raw / ( 1.0 + dot( w47C, vec3( 0.2126, 0.7152, 0.0722 ) ) * w52Raw / ${f(S.knee)} ), w52Sh );
  w52K *= mix( 1.0, mix( ${f(P.bayTone)}, ${f(P.pierBoost)}, w52Pier / max( w52Near, 1e-3 ) ), w52Band * w52Grid * w52Near * ( 1.0 - w52Por ) );
  w52K = mix( w52K, 1.0, w52Glass );
  w52K *= mix( mix( 1.0, ${f(S.eaveTone)}, w52Eave ), mix( 1.0, ${f(P.lineTone)}, w52Line ), w52Band );
  float w52V = dot( w47C, vec3( 0.2126, 0.7152, 0.0722 ) ) * w52K;
  float w52Hi = max( w52V - ${f(P.knee[0])}, 0.0 );
  w52K *= mix( 1.0, ( w52V - w52Hi + w52Hi / ( 1.0 + w52Hi / ${f(P.knee[1])} ) ) / max( w52V, 1e-4 ), step( ${f(P.above)}, cameraPosition.y ) );
  w47C *= mix( 1.0, w52K, w52On ); }
#else
 { float w52Cn = ${inBox(W50_NEIGHBOURS_BOX)} * ( 1.0 - ${inBox(box)} ) * ( 1.0 - step( 0.5, abs( w47Nw.y ) ) ) * w47Day * step( ${f(P.corniceFrom)}, vW45.y )
   * step( 0.0, w47Nw.x * ( ${f(E[0])} - vW45.x ) + w47Nw.z * ( ${f(E[1])} - vW45.z ) );
  float w52CDist = length( cameraPosition - vW45 );
  w52Cn *= smoothstep( ${f(P.band[0])}, ${f(P.band[1])}, w52CDist ) * ( 1.0 - smoothstep( ${f(P.band[2])}, ${f(P.band[3])}, w52CDist ) );
  w52Cn *= 1.0 - ( ${skip} );
  float w52CCast = ${inBox(P.shadowBox)} * step( 0.95, dot( w47Nw.xz, vec2( ${f(P.shadowN[0])}, ${f(P.shadowN[1])} ) ) );
  float w52CSh = max( 1.0 - smoothstep( 0.05, 0.25, w48Lit ), w52CCast );
  float w52CRaw = ${f(S.lift*P.cornice)};
  float w52CK = mix( ${f(S.liftLit*P.cornice)}, w52CRaw / ( 1.0 + dot( w47C, vec3( 0.2126, 0.7152, 0.0722 ) ) * w52CRaw / ${f(S.knee)} ), w52CSh ) / ${f(Math.max(...W51_SAH_CORNICE.tone))};
  w47C *= mix( 1.0, w52CK, w52Cn ); }
#endif
 { float w52Ob = ${inBox(OBELISK_BOX)} * ( 1.0 - step( 0.5, abs( w47Nw.y ) ) ) * w47Day;
  vec2 w52T = vec2( -w47Nw.z, w47Nw.x ) / max( length( w47Nw.xz ), 1e-3 );
  float w52Along = dot( vW45.xz, w52T );
  float w52Cy = vW45.y / ${f(O.course)};
  float w52Ci = floor( w52Cy );
  float w52Bi = floor( w52Along / ${f(O.block)} + 0.5 * ( w52Ci - 2.0 * floor( w52Ci * 0.5 ) ) );
  float w52H = fract( sin( dot( vec2( w52Ci, w52Bi ), vec2( 12.9898, 78.233 ) ) ) * 43758.5453 );
  float w52Fy = fwidth( w52Cy );
  float w52J = ( 1.0 - smoothstep( 0.0, ${f(O.joint/O.course)} + w52Fy, fract( w52Cy ) ) ) * ( 1.0 - smoothstep( 0.25, 0.45, w52Fy ) );
  float w52Ok = mix( ${f(O.lo)}, ${f(O.hi)}, w52H ) * mix( 1.0, ${f(O.jointTone)}, w52J );
  w52Ok *= mix( 1.0, ${f(O.shade)}, 1.0 - smoothstep( 0.05, 0.25, w48Lit ) );
  w47C *= mix( 1.0, w52Ok, w52Ob ); }
`;};
