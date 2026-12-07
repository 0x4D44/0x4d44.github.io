// Wave 41, fabric (C5; both 9aad319c city baselines, wv-calton-hill-panorama against R-wv3-c2/-c3, wv-overview as context):
//  2. "Mid blocks (x 490-775, y 410-510) one window pitch throughout; the Old Town (x 0-500, y 385-470) a comb of near-identical tall
//     masses with one window pitch". Far off, each windowed block's bay pitch and storey height are its own (WAVERLEY_W41_PITCH).
//  3. "Overview roofs (x 0-1280, y 460-800) near-uniform mid-grey with many flat slabs". MEASURED (Node, the built scene): 431 distinct
//     vertex colours on waverley-building-tops, 32,460 of its 166,624 vertices plain white, so wave 40's per-roof draw (keyed by the roof's
//     colour, waverley-fabric-w40.ts) gave one value to every white roof. Each roof now carries a key in its colour too small to see
//     (WAVERLEY_W41_ROOF_KEY), so the draw is the roof's own, and far roofs by day take a per-roof slate tint (WAVERLEY_W41_ROOFS).
// Gap 1 (the tone) is wave 40's grade with its hue band moved (WAVERLEY_W40_STONE, waverley-fabric-w40.ts).
// Shader and vertex colour only: no triangles, no draws.
import type * as THREE from 'three';
import {waverleyW40RoofsCore} from './waverley-fabric-w40.ts';

const f=(x:number)=>x.toFixed(4);

/** Past `near` m from the eye (eased over the range; the near views keep BASE's grid), each windowed Old or New Town block (its faces
 *  carry fabricAge; modern and Castle faces do not) has its own bay pitch, `bays` times BASE's bays per metre, and storey height,
 *  1 / `storeys` of BASE's, by two draws from the block's dressing draw (fract(fabricAge.z * 5.13), STRING_COURSES.pick), so a building's
 *  faces agree round its corners. The storeys are measured down from the face's top (fabricAge.x, in the map's raw UV over `tile`), so the
 *  cornice, the head's soot and the attic row stay at the head. ASSUMED, after R-wv3-c2/-c3 (Old Town lands 5-8 storeys under one
 *  height, New Town 3-4 with tall first floors; bays from narrow tenement lights to broad Georgian ones). */
/* Pass 2 (own capture p1: at bays .74-1.36, storeys .84-1.22 the panorama's walls hardly moved at native size): wider. */
export const WAVERLEY_W41_PITCH={near:[170,280] as const,bays:[.62,1.5] as const,storeys:[.8,1.3] as const} as const;

/** The pitch chunk, before FACADE_WINDOWS_GLSL (which #undefs the macro before its own): from `vMapUv` (the map's UV, in tiles) to
 *  `w41P`, then `vMapUv` names it; with `vFabricAge` and `vViewPosition` in scope; `tile` the map's storey in raw UV
 *  (CITY_TEXTURES.stone.tile[1]). */
export const waverleyW41PitchGlsl=(tile:number):string=>`
#ifdef FABRIC_LOT${waverleyW41PitchCore(tile)}
#define vMapUv w41P
#endif
`;
/** The pitch's arithmetic (as waverleyW41PitchGlsl, without its guard and macro). */
export const waverleyW41PitchCore=(tile:number):string=>{const P=WAVERLEY_W41_PITCH;return `
 vec2 w41P = vMapUv;
 { float w41G = step( 0.001, vFabricAge.y ) * smoothstep( ${f(P.near[0])}, ${f(P.near[1])}, length( vViewPosition ) );
  float w41B = fract( vFabricAge.z * 5.13 );
  float w41T = vFabricAge.x / ${f(tile)};
  vec2 w41S = vec2( mix( ${f(P.bays[0])}, ${f(P.bays[1])}, fract( w41B * 7.31 + 0.23 ) ), mix( ${f(P.storeys[0])}, ${f(P.storeys[1])}, fract( w41B * 3.97 + 0.61 ) ) );
  w41P = mix( vMapUv, vec2( vMapUv.x * w41S.x, w41T - ( w41T - vMapUv.y ) * w41S.y ), w41G ); }
`;};

/** A roof's own draw 0-1, by a hash of its block id, carried on the tops as the `w41RoofKey` attribute (pass 3: a key folded into the
 *  roof's colour broke the exact colour pins of waverley-city-w12.test.ts:81, and missed the plain white roofs). */
const hash=(s:string):number=>{let h=2166136261;for(let i=0;i<s.length;i++){h^=s.charCodeAt(i);h=Math.imul(h,16777619);}h^=h>>>15;h=Math.imul(h,2246822507);h^=h>>>13;return h>>>0;};
export const w41RoofKey=(id:string):number=>(hash(`${id}#w41roof`)%100003)/100003;

/** Past `near` m, by day, a far roof's light takes a slate tint by a second draw from its own: `blue` (Welsh blue-grey), `purple`
 *  (Welsh purple-grey) or none, `share` each, at its own luminance, and `k` times wave 40's value
 *  spread about its mean (WAVERLEY_W40_ROOFS.k), so roofs part in tone and colour at the overview. ASSUMED, after R-wv3-c/-c3 (grey,
 *  some darker, some bluer, some brown). Not in the Castle's box. */
/* Pass 2 (own capture p1: blue 1.12 and green 1.04 read as painted blue and teal roofs in wv-overview x 900-1000, y 600-640): milder tints.
 * Pass 4 (landing scorer, waverley-w41-fabric-p1 HOLD: an olive roof, wv-overview x 535-605, y 470-500): blue-grey and purple-grey slate only. */
export const WAVERLEY_W41_ROOFS={near:[160,260] as const,blue:[.95,.99,1.07] as const,purple:[1.02,.97,1.06] as const,share:[.35,.3] as const,k:1.35} as const;

/** The roof tint on `w41L` (the roof's light, already times wave 40's value `w40K`, drawn from the roof's colour), with `w41Day`,
 *  `w41R` (the roof's own draw 0-1), `w40Kr` (wave 40's value on that draw), `vSlateW` and `vViewPosition` in scope; `castle`
 *  [x0,x1,z0,z1]: wave 40's value is replaced by the roof's own, spread `k` times about 1. */
export const waverleyW41RoofsCore=(castle:readonly number[]):string=>{const R=WAVERLEY_W41_ROOFS,v=(c:readonly number[])=>`vec3( ${f(c[0]!)}, ${f(c[1]!)}, ${f(c[2]!)} )`,
 a=R.share[0],b=a+R.share[1];return `
 { float w41G = w41Day * smoothstep( ${f(R.near[0])}, ${f(R.near[1])}, length( vViewPosition ) )
    * ( 1.0 - step( ${f(castle[0]!)}, vSlateW.x ) * step( vSlateW.x, ${f(castle[1]!)} ) * step( ${f(castle[2]!)}, vSlateW.z ) * step( vSlateW.z, ${f(castle[3]!)} ) );
  float w41D = fract( w41R * 11.3 + 0.37 );
  vec3 w41C = w41D < ${f(a)} ? ${v(R.blue)} : w41D < ${f(b)} ? ${v(R.purple)} : vec3( 1.0 );
  w41C /= dot( w41C, vec3( 0.2126, 0.7152, 0.0722 ) );
  float w41K = max( 1.0 + ( w40Kr - 1.0 ) * ${f(R.k)}, 0.3 ) / max( w40K, 0.0001 );
  w41L = mix( w41L, w41L * w41C * w41K, w41G ); }
`;};

/** Wave 40's draw from the fragment's vertex colour (as waverley-fabric-w40.ts's), to undo its value. */
const COLOR_DRAW='fract( sin( dot( vColor.rgb, vec3( 12.9898, 78.233, 37.719 ) ) * 7.31 ) * 43758.5453 )';
const DAY='smoothstep( 0.50, 1.50, dot( directionalLights[ 0 ].color, vec3( 0.3333 ) ) )';

/** Patch the city's slates (after w40Roofs: vSlateW) with the per-roof value and tint, outside the Castle's box `castle`. The tops carry
 *  the `w41RoofKey` attribute (0 where absent: one draw, as wave 40's white roofs had). */
export function w41Roofs<M extends THREE.Material>(m:M,castle:readonly number[]):M{
 const before=m.onBeforeCompile,key=m.customProgramCacheKey();
 m.onBeforeCompile=(sh,r)=>{before.call(m,sh,r);
  sh.vertexShader=sh.vertexShader.replace('#include <common>','#include <common>\nattribute float w41RoofKey;\nvarying float vW41Key;').replace('#include <begin_vertex>','#include <begin_vertex>\n vW41Key = w41RoofKey;');
  sh.fragmentShader=sh.fragmentShader.replace('#include <common>','#include <common>\nvarying float vW41Key;').replace('#include <aomap_fragment>',`
#if NUM_DIR_LIGHTS > 0 && defined( USE_COLOR )
// waverley-w41-roofs-begin (WAVERLEY_W41_ROOFS)
 { float w41Day = ${DAY};
  float w40Day = w41Day;
  float w41R = vW41Key;
  float w40R = w41R;
  float w40K = 1.0;${waverleyW40RoofsCore(castle)}
  float w40Kr = w40K;
  w40R = ${COLOR_DRAW};${waverleyW40RoofsCore(castle)}
  vec3 w41L = reflectedLight.directDiffuse;${waverleyW41RoofsCore(castle)}
  reflectedLight.directDiffuse = w41L;
  w41L = reflectedLight.indirectDiffuse;${waverleyW41RoofsCore(castle)}
  reflectedLight.indirectDiffuse = w41L; }
// waverley-w41-roofs-end
#endif
#include <aomap_fragment>`);};
 m.customProgramCacheKey=()=>`${key}+waverley-w41-roofs`;
 return m;
}
