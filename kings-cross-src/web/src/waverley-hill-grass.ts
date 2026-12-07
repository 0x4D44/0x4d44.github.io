// W34 C6/C3: the near grass drawn as relief, at no geometry cost. Both city baselines (dc25aa63): the panorama's near slope
// (wv-calton-hill-panorama x 0-850, y 575-800) "a blurred olive smear" and the Scott lawn (x 0-1100, y 470-790) "smeared".
// MEASURED, Node raycast: both lie 4-25 m from the eye and are seen at a grazing 4-17 degrees, so any pattern painted on the plane is
// stretched 3-15 times sideways. The cover's program walks each near view ray on into a layer of turf under the drawn surface and stops at
// the first blade, stone or bare earth it meets, so a tuft has an upright face and hides what lies behind it.
// Calton Hill (HILL_GRASS.box): rough tussocks, worn earth and half-buried stones. The East gardens' mown lawn (LAWN_BLADES): short even
// blades, the tone's mean held. All sizes and tones ASSUMED (no photo shows the slope under grass).
import type * as THREE from 'three';

/** W35 C6 (both city baselines, 27fa62cf: the panorama's clumps, x 0-1000, y 580-800, "oversized", "cushion-like"): the turf's height and its
 *  tufts' cells about half W34's (tall .27, depth .36, reach 3.6; cells .22 and .075 m). */
/** `depth` m the layer reaches under the drawn surface; `reach` the longest walk, m; `fade` m from the eye; `cos` the grazing cosine the
 *  relief fades in over; `worn` the noise under which the turf is worn to earth; `stone` the stones' cell (m) and share of cells. */
export const HILL_GRASS={box:[200,720,-560,-140] as const,edge:30,depth:.2,reach:2,steps:40,fade:[16,26] as const,cos:[.03,.07] as const,green:[.1,.22] as const,
 worn:[.16,.26] as const,tall:.145,clump:{cell:.35,base:.55,amp:.6} as const,near:{at:[365,-301] as const,all:[13,15] as const},stone:{cell:2.1,share:0},grass:[.05,.088,.02] as const,dry:[.085,.105,.032] as const,earth:[.075,.06,.037] as const,rock:[.1,.096,.085] as const} as const;
/** W37 C6 (both city baselines, af54d1be: the panorama's near slope, x 0-1000, y 580-800, "coarse repeated cushion tufts" and "a smeared
 *  earth path"). The cushions were the turf's height swelling over W34's 0.6 m lumps (0.3 to 1.2 of `tall`, 50-100 px across at 5-10 m);
 *  the repetition, tuftNoise's lattice hash, whose fract( i x 0.318 ) nearly repeats every 22 cells; the earth path, the worn patches
 *  (`worn`'s 2.6 m noise under 0.26-0.38, about a third of the slope) stretched sideways at the grazing view. Now the turf swells only
 *  `clump.base` to `clump.base + clump.amp` over `clump.cell` m, its blades are drawn from a sine hash with no near period (hgNoise), and
 *  the worn earth comes only under `worn` 0.16-0.26: small bare scuffs, not a band. ASSUMED. */
/** W37 pass 3 (landing scorer, w37 p1, wv-calton-hill-panorama): (1) a grey-violet blob in the turf, x 450-478, y 765-792: MEASURED, Node
 *  raycast, a half-buried stone 5.6 m from the eye (361.4, -296.4), exposed by the shorter turf; the stones go (`stone.share` .3 to 0).
 *  (2) a brown strip, x 0-230, y 590-640: MEASURED, the cover map's bare paint 9-12 m out (360-363, -290 to -292.5), which the turf's green
 *  gate left as map: within `near.all` m of the panorama's eye (`near.at`, its frozen camera) the turf covers any paint, and where the
 *  ground lies past the bank's crest, too oblique for the relief (own capture g4), it takes the turf's tone. ASSUMED. */
export const LAWN_BLADES={x:[-340,-320] as const,depth:.07,reach:.9,fade:[16,42] as const,tone:[.74,1.16] as const} as const;

const f=(v:number)=>v.toFixed(3),v3=(c:readonly number[])=>`vec3( ${c.map(v=>v.toFixed(4)).join(', ')} )`;
/** Needs groundCrisp's tuftHash, tuftNoise, crispGreen, vCrispW and crispLawn: wrap the material after it. */
export function hillGrass<M extends THREE.Material>(m:M):M{
 const before=m.onBeforeCompile,key=m.customProgramCacheKey(),H=HILL_GRASS,L=LAWN_BLADES,[x0,x1,z0,z1]=H.box;
 m.onBeforeCompile=(sh,r)=>{before.call(m,sh,r);
  sh.fragmentShader=sh.fragmentShader.replace('#include <color_pars_fragment>',`#include <color_pars_fragment>
// W37 C6: a value noise on a sine hash, no near period (HILL_GRASS.clump)
float hgHash( vec2 p ) { return fract( sin( dot( p, vec2( 127.1, 311.7 ) ) ) * 43758.5453 ); }
float hgNoise( vec2 x ) { vec2 i = floor( x ), f = fract( x ); i = mod( i, 289.0 ); f = f * f * ( 3.0 - 2.0 * f ); return mix( mix( hgHash( i ), hgHash( i + vec2( 1, 0 ) ), f.x ), mix( hgHash( i + vec2( 0, 1 ) ), hgHash( i + vec2( 1, 1 ) ), f.x ), f.y ); }
// hill-grass: x the turf's height (m), y a stone's, z 1 on turf and 0 on worn earth
vec3 hillTurf( vec2 q ) {
 vec2 a = vec2( q.x * 0.8 - q.y * 0.6, q.x * 0.6 + q.y * 0.8 );
 float worn = smoothstep( ${f(H.worn[0])}, ${f(H.worn[1])}, 0.65 * tuftNoise( q / 2.6 + 3.0 ) + 0.35 * tuftNoise( a / 0.9 ) );
 float g = 0.5 * hgNoise( a / 0.08 ) + 0.5 * hgNoise( q / 0.03 );
 float turf = worn * ( 0.02 + ${f(H.tall)} * smoothstep( 0.2, 0.75, g ) * ( ${f(H.clump.base)} + ${f(H.clump.amp)} * hgNoise( q / ${f(H.clump.cell)} + 7.0 ) ) ) + ( 1.0 - worn ) * 0.022 * tuftNoise( a / 0.07 );
 vec2 i = floor( q / ${f(H.stone.cell)} );
 float stone = 0.0;
 if ( tuftHash( i + vec2( 11.0, 2.0 ) ) < ${f(H.stone.share)} ) {
  vec2 c = ( i + 0.35 + 0.3 * vec2( tuftHash( i + vec2( 3.0, 0.0 ) ), tuftHash( i + vec2( 0.0, 5.0 ) ) ) ) * ${f(H.stone.cell)};
  float d = length( ( q - c ) * vec2( 1.0, 1.25 ) ) + 0.22 * ( tuftNoise( q / 0.22 ) - 0.5 );
  float s = clamp( 1.0 - d / ( 0.22 + 0.36 * tuftHash( i + vec2( 7.0, 1.0 ) ) ), 0.0, 1.0 );
  stone = min( s * 2.0, 0.8 + 0.2 * s ) * ( 0.09 + 0.11 * tuftHash( i + vec2( 2.0, 9.0 ) ) );
 }
 return vec3( turf, stone, worn );
}
float lawnBlade( vec2 q ) { return 0.5 * tuftNoise( q / 0.11 ) + 0.5 * tuftNoise( vec2( q.x * 0.8 - q.y * 0.6, q.x * 0.6 + q.y * 0.8 ) / 0.035 ); }`).replace('#include <color_fragment>',`#include <color_fragment>
// hill-grass-begin (W34 C6/C3: HILL_GRASS, LAWN_BLADES)
#if defined( USE_MAP ) && defined( WAVERLEY_CRISP_LAWN )
{ vec3 hgRay = vCrispW - cameraPosition;
 float hgDist = length( hgRay );
 vec3 hgD = hgRay / max( hgDist, 1e-3 );
 // the drawn facet's own normal: the smooth one closes the angle too early on the slope's far half
 vec3 hgN = normalize( cross( dFdx( vCrispW ), dFdy( vCrispW ) ) );
 hgN *= sign( hgN.y );
 float hgCos = - dot( hgD, hgN ) / max( hgN.y, 0.2 );
 float hgSee = smoothstep( ${f(H.cos[0])}, ${f(H.cos[1])}, hgCos );
 float hgOn = smoothstep( ${f(x0-H.edge)}, ${f(x0)}, vCrispW.x ) * ( 1.0 - smoothstep( ${f(x1)}, ${f(x1+H.edge)}, vCrispW.x ) ) * smoothstep( ${f(z0-H.edge)}, ${f(z0)}, vCrispW.z ) * ( 1.0 - smoothstep( ${f(z1)}, ${f(z1+H.edge)}, vCrispW.z ) );
 float hgNear = hgOn * ( 1.0 - smoothstep( ${f(H.near.all[0])}, ${f(H.near.all[1])}, length( vCrispW.xz - vec2( ${f(H.near.at[0])}, ${f(H.near.at[1])} ) ) ) ); // W37 pass 3: HILL_GRASS.near (own capture g5: the strip's paint sits at the green gate's foot, so the reach takes no colour test)
 hgOn *= hgSee * ( 1.0 - smoothstep( ${f(H.fade[0])}, ${f(H.fade[1])}, hgDist ) ) * max( smoothstep( ${f(H.green[0])}, ${f(H.green[1])}, crispGreen( diffuseColor.rgb ) ), hgNear );
 // W37 pass 3: bare paint near the eye on ground too oblique for the relief (past the bank's crest) takes the turf's own tone
 { vec2 qn = vCrispW.xz - vec2( 360.0, -295.0 );
  vec3 flatTurf = mix( ${v3(H.grass)}, ${v3(H.dry)}, 0.6 * tuftNoise( qn / 0.5 + 4.0 ) ) * ( 0.85 + 0.3 * tuftNoise( qn / 0.12 ) );
  diffuseColor.rgb = mix( diffuseColor.rgb, flatTurf, hgNear * ( 1.0 - hgOn ) ); }
 if ( hgOn > 0.0 ) {
  vec2 q0 = vCrispW.xz - vec2( 360.0, -295.0 );
  float far = min( ${f(H.depth)} / max( hgCos, 0.02 ), ${f(H.reach)} );
  float lo = 0.0;
  float hi = far;
  for ( int i = 1; i <= ${H.steps}; i ++ ) {
   float s = far * float( i ) / ${f(H.steps)};
   vec3 t = hillTurf( q0 + hgD.xz * s );
   if ( ${f(H.depth)} - s * hgCos <= max( t.x, t.y ) ) { hi = s; break; }
   lo = s;
  }
  for ( int i = 0; i < 4; i ++ ) {
   float s = 0.5 * ( lo + hi );
   vec3 t = hillTurf( q0 + hgD.xz * s );
   if ( ${f(H.depth)} - s * hgCos <= max( t.x, t.y ) ) hi = s;
   else lo = s;
  }
  vec2 q = q0 + hgD.xz * hi;
  vec3 t = hillTurf( q );
  vec3 t2 = hillTurf( q + vec2( 0.02, 0.045 ) );
  float lean = ( max( t.x, t.y ) - max( t2.x, t2.y ) ) / 0.05;
  float tip = smoothstep( 0.0, 0.11, ${f(H.depth)} - hi * hgCos );
  vec3 turf = mix( ${v3(H.grass)}, ${v3(H.dry)}, tuftNoise( q / 0.5 + 4.0 ) * ( 0.35 + 0.65 * tip ) ) * ( 0.3 + 1.0 * tip ) * ( 0.72 + 0.56 * tuftNoise( q / 0.03 ) ) * mix( 1.0, 0.6 + 0.8 * tuftNoise( q / 0.011 ), 1.0 - smoothstep( 6.0, 11.0, hgDist ) ); // blades, while one spans a pixel
  vec3 earth = ${v3(H.earth)} * ( 0.6 + 0.8 * tuftNoise( q / 0.06 ) ) * ( 0.85 + 0.3 * tuftNoise( q / 0.4 ) );
  vec3 hg = mix( earth, turf, t.z );
  if ( t.y > t.x ) hg = ${v3(H.rock)} * ( 0.65 + 0.7 * tuftNoise( q / 0.08 ) ) * clamp( 0.75 + 0.28 * lean, 0.35, 1.5 );
  diffuseColor.rgb = mix( diffuseColor.rgb, hg * clamp( 0.95 + 0.04 * lean, 0.8, 1.15 ), hgOn );
 }
 float lbOn = crispLawn * hgSee * smoothstep( ${f(L.x[0])}, ${f(L.x[1])}, vCrispW.x ) * step( vCrispW.x, -60.0 ) * ( 1.0 - smoothstep( ${f(L.fade[0])}, ${f(L.fade[1])}, hgDist ) );
 if ( lbOn > 0.0 ) {
  vec2 q0 = vCrispW.xz - vec2( -230.0, 0.0 );
  float far = min( ${f(L.depth)} / max( hgCos, 0.02 ), ${f(L.reach)} );
  float hi = far;
  for ( int i = 1; i <= 16; i ++ ) {
   float s = far * float( i ) / 16.0;
   if ( ${f(L.depth)} - s * hgCos <= ${f(L.depth)} * lawnBlade( q0 + hgD.xz * s ) ) { hi = s; break; }
  }
  float tip = 1.0 - hi * hgCos / ${f(L.depth)};
  diffuseColor.rgb *= mix( 1.0, mix( ${f(L.tone[0])}, ${f(L.tone[1])}, smoothstep( 0.2, 0.8, tip ) ) * ( 0.93 + 0.14 * tuftNoise( ( q0 + hgD.xz * hi ) / 0.025 ) ), lbOn );
 } }
#endif
// hill-grass-end`);};
 m.customProgramCacheKey=()=>`${key}+hill-grass`;
 return m;
}
