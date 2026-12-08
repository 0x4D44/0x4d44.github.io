// Wave 45, Calton (C4; both 6e336ca8 city baselines, wv-calton-hill-d2 against R-wv3-d2):
//  1. Governor's House (x 240-365, y 243-330) "darker grey than the lit sandstone in wv3-d2" (s2). MEASURED (6e336ca8 d2 capture against
//     R-wv3-d2, luma medians, each over the turreted block at lower left in the same frame, capture x 0-140, y 395-500 = 63, photo x
//     0-150, y 370-500 = 73): the photo's round tower (x 415-452, y 210-285) 81 = 1.11, square tower (x 390-410, y 185-250) 62 = .85,
//     house front (x 335-385, y 235-275) 60 = .82, all near-neutral grey (saturation .07-.11). The capture's round tower (x 328-362, y
//     268-300) 43 = .68: its sunlit east half (x 345-360) 79 = 1.25 already past the photo, its west half (x 330-345) 30 = .48; the
//     square tower's face to the eye (x 303-323, y 250-285) 40 = .63; the house's west wing (x 242-292, y 288-305) 30 = .48. So what
//     reads dark is not the lit stone but the faces d2 sees in the model's shade (the photo's afternoon sun lights the faces the model's
//     sun leaves in shade, and its sooted stone carries a strong sky and ground bounce). By day, inside the house's box (`keep` m round
//     its outline and its west tower), a face turned from the sun takes `share` of the sun's diffuse as bounce (FABRIC_BOUNCE's form,
//     which the box was cut out of when its .3 drew a pale buff, waverley-city.ts pass 3), lifting the shaded faces toward .82-.85 of the
//     turreted block; a face square to the sun takes none, so the lit faces keep BASE's value (wave-31 lesson: no bleached lit stone).
//     Followed the measurement over the brief's word ("lit faces"), as the wave-30 lesson asks.
//  2. The modern blocks (x 645-1280, y 363-440) "repetitive office grids" (both). The ribbon faces' window size and glass are pinned to
//     MODERN_GLASS exactly (waverley-city-w20-fabric.test.ts:51, waverley-city-w21-fabric.test.ts:29: with the owner), so bay widths,
//     floor heights and the glass tone stay. By day, on a ribbon face only (vFabricLot past the punched ranges), in the shader:
//     - each face its own spandrel (the stone band between the glass rows, FACADE_GLASS.stone's v outside [v0, v1]), by a hash of its
//       block's colour and its facing: `spandrel` [share, tone] dark panel cladding (a glass-and-panel front), grey render, or BASE's stone;
//     - each pane its own state: drawn blinds on `blind.share` (the top `blind.drop` of the glass at `blind.tone`), a few panes catching
//       the sky (`bright`) and a few dark open interiors (`dark`), fading to the glass's mean where a pixel spans `far` of a bay so far
//       faces do not speckle (wave-26 lesson).
//     R-wv3-d2's offices: pale stone, buff, grey render and dark glazed fronts side by side, the glass rows broken by blinds and lit panes.
// Day only (night keeps BASE's output). No triangles, no draws.
import type * as THREE from 'three';
import type {Pt} from '../../core/geo.ts';
import {w47Governor} from './waverley-governor-w47.ts';

const f=(x:number)=>x.toFixed(4);
const DAY='smoothstep( 0.50, 1.50, dot( directionalLights[ 0 ].color, vec3( 0.3333 ) ) )';

/** ASSUMED share, from the MEASURED ratios above (the model's shade at about .1 of its lit face's linear light; .18 of the sun's diffuse
 *  takes the shaded faces from 30-40 luma to about 50-55); `keep` m round the outline. */
export const WAVERLEY_W45_GOVERNOR={share:.1,keep:3,away:4} as const;
/* Own capture c1 (share .18, away over N.L x 2): the faces to the eye 69-70 luma against the photo's 52-70 (scaled), and the sunlit
 * east half of the round tower lifted 79 to 91 (a grazing face took part of it): the tower read one flat pale stone. `share` .18 to .1,
 * and the bounce gone by N.L `1 / away` (.25), so the lit faces keep BASE's. */
/** ASSUMED, after R-wv3-d2. `spandrel`: [cumulative share, tone] by the face's draw (dark panels, grey render, then BASE's stone).
 *  `blind`: share of panes, drop [lo, hi] of the glass from its head, tone over the dark glass (WAVERLEY_W40_MODERN.glass .62: a pale
 *  blind at about 1.2 of it). `bright`, `dark`: [share, tone]. `far`: the pane terms fade out as a pixel spans far[0]-far[1] of a bay. */
export const WAVERLEY_W45_MODERN={spandrel:[[.38,.4],[.62,.68]] as const,blind:{share:.3,drop:[.35,.9] as const,tone:3},bright:[.1,2.2] as const,dark:[.12,.45] as const,far:[.5,.75] as const} as const;
/* Own capture c1 (spandrels .5/.78, blind 1.9, bright 1.55, dark .62, far .3-.5; the face's draw from its colour and facing): visible
 * only at 4x. d2's bays span about .3-.45 of a bay a pixel, so the pane terms had faded; the blinds stayed darker than the stone; and
 * the blocks' colours are few, so most faces drew alike. Stronger tones, the fade later, and the draw also keyed on the face's plane
 * (its offset along its own normal, in 2 m steps), so every face of a block draws its own. */

/** The Governor's House box [x0, x1, z0, z1] (world x, z): its outline and the west tower (centre `at`, radius `r`), `keep` m round. */
export function w45GovernorBox(outer:readonly Pt[]|undefined,west?:{at:readonly number[];r:number}):[number,number,number,number]{
 if(!outer||!outer.length)return [0,-1,0,-1];
 const k=WAVERLEY_W45_GOVERNOR.keep,xs=outer.map(p=>p[0]),zs=outer.map(p=>p[1]);
 if(west){xs.push(west.at[0]!-west.r,west.at[0]!+west.r);zs.push(west.at[1]!-west.r,west.at[1]!+west.r);}
 return [Math.min(...xs)-k,Math.max(...xs)+k,Math.min(...zs)-k,Math.max(...zs)+k];
}
/** The bounce added (`w45Add`, linear) from `w45Day`, `w45Away` (0 square to the sun - 1 turned from it), `w45Sun` (the sun's colour
 *  times the Lambert albedo) and the world position `vW45`, in `box`. */
export const w45GovernorCore=(box:readonly number[]):string=>`
 { float w45In = step( ${f(box[0]!)}, vW45.x ) * step( vW45.x, ${f(box[1]!)} ) * step( ${f(box[2]!)}, vW45.z ) * step( vW45.z, ${f(box[3]!)} );
  w45Add = w45In * w45Day * w45Away * ${f(WAVERLEY_W45_GOVERNOR.share)} * w45Sun; }
`;
/** The diffuse factor `w45K` on a ribbon face from `w45Day`, `w45Rib` (1 on a ribbon face), `w45Uv` (the remapped bay uv), `w45Fw` (a
 *  pixel's span in bays) and `w45Key` (the face's draw, 0-1); `glass` FACADE_GLASS.stone [u0, u1, v0, v1]. */
export const w45ModernCore=(glass:readonly number[]):string=>{const M=WAVERLEY_W45_MODERN,[s0,s1]=M.spandrel,B=M.blind;return `
 { vec2 w45C = floor( w45Uv );
  vec2 w45G = w45Uv - w45C;
  float w45Row = step( ${f(glass[2]!)}, w45G.y ) * step( w45G.y, ${f(glass[3]!)} );
  float w45In = w45Row * step( ${f(glass[0]!)}, w45G.x ) * step( w45G.x, ${f(glass[1]!)} );
  float w45Avg = smoothstep( 0.12, 0.3, w45Fw );
  float w45Sp = mix( 1.0 - w45Row, ${f(1-(glass[3]!-glass[2]!))}, w45Avg );
  float w45SpK = w45Key < ${f(s0[0])} ? ${f(s0[1])} : ( w45Key < ${f(s1[0])} ? ${f(s1[1])} : 1.0 );
  float w45R = fract( sin( dot( w45C, vec2( 12.9898, 78.233 ) ) + w45Key * 437.585 ) * 43758.5453 );
  float w45R2 = fract( w45R * 7.13 + 0.37 );
  float w45Drop = ${f(glass[3]!)} - mix( ${f(B.drop[0])}, ${f(B.drop[1])}, w45R2 ) * ${f(glass[3]!-glass[2]!)};
  float w45PaneK = w45R < ${f(B.share)} ? mix( 1.0, ${f(B.tone)}, step( w45Drop, w45G.y ) )
   : ( w45R < ${f(B.share+M.dark[0])} ? ${f(M.dark[1])} : ( w45R > ${f(1-M.bright[0])} ? ${f(M.bright[1])} : 1.0 ) );
  float w45Near = 1.0 - smoothstep( ${f(M.far[0])}, ${f(M.far[1])}, w45Fw );
  float w45Pane = mix( 1.0, w45PaneK, w45In * w45Near );
  w45K = mix( 1.0, mix( 1.0, w45SpK, w45Sp ) * w45Pane, w45Day * w45Rib ); }
`;};

const patch=<M extends THREE.Material>(m:M,glsl:(stage:'pane'|'light')=>string):M=>{
 const before=m.onBeforeCompile,key=m.customProgramCacheKey();
 m.onBeforeCompile=(sh,r)=>{before.call(m,sh,r);
  sh.vertexShader=sh.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 vW45;').replace('#include <begin_vertex>','#include <begin_vertex>\n vW45 = ( modelMatrix * vec4( transformed, 1.0 ) ).xyz;');
  sh.fragmentShader=sh.fragmentShader.replace('#include <common>','#include <common>\nvarying vec3 vW45;')
   .replace('#include <lights_fragment_begin>',`${glsl('pane')}#include <lights_fragment_begin>`)
   .replace('#include <aomap_fragment>',`${glsl('light')}#include <aomap_fragment>`);};
 m.customProgramCacheKey=()=>`${key}+waverley-w45-calton`;
 return m;
};

/** Patch a city material (the walls, the ashlar or the monuments) with the Governor's House shade bounce (`box`, w45GovernorBox) and,
 *  on the walls' FABRIC_LOT program, the ribbon faces' spandrels and panes (`glass`, FACADE_GLASS.stone). */
export function w45Calton<M extends THREE.Material>(m:M,box:readonly number[],glass:readonly number[]):M{
 return w47Governor(patch(m,stage=>stage==='pane'?`
#if NUM_DIR_LIGHTS > 0 && defined( FABRIC_LOT ) && defined( USE_COLOR )
// waverley-w45-modern-begin (WAVERLEY_W45_MODERN)
 { float w45Day = ${DAY};
  float w45Rib = fabRib * fabOn;
  vec2 w45Uv = vMapUv;
  vec2 w45Fv = fwidth( w45Uv );
  float w45Fw = max( w45Fv.x, w45Fv.y );
  vec3 w45Nw = inverseTransformDirection( normal, viewMatrix );
  float w45Key = fract( sin( dot( vColor.rgb, vec3( 61.17, 23.71, 47.93 ) ) * 3.91 + dot( floor( w45Nw.xz * 4.0 + 0.5 ), vec2( 12.9898, 78.233 ) ) + floor( dot( vW45, w45Nw ) * 0.5 + 0.5 ) * 0.731 ) * 17431.271 );
  float w45K = 1.0;${w45ModernCore(glass)}
  diffuseColor.rgb *= w45K; }
// waverley-w45-modern-end
#endif
`:`
#if NUM_DIR_LIGHTS > 0
// waverley-w45-governor-begin (WAVERLEY_W45_GOVERNOR)
 { float w45Day = ${DAY};
  float w45Away = 1.0 - clamp( dot( normal, directionalLights[ 0 ].direction ) * ${f(WAVERLEY_W45_GOVERNOR.away)}, 0.0, 1.0 );
  vec3 w45Sun = directionalLights[ 0 ].color * BRDF_Lambert( diffuseColor.rgb );
  vec3 w45Add = vec3( 0.0 );${w45GovernorCore(box)}
  reflectedLight.indirectDiffuse += w45Add; }
// waverley-w45-governor-end
#endif
`),box); // W47 C4: the house's stone grey and sooted (waverley-governor-w47.ts)
}
