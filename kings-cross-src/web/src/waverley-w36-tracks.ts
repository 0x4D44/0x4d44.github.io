// Waverley wave 36, tracks (both a0968d69 station baselines, "out of scope" and night lists: "sleepers and ballast break into pale slabs
// and streaks, the worst fault in these views", wv-platform-5-west x 0-560 y 480-800, wv-platform-11-east x 660-1280 y 480-800; smeared
// ballast in wv-waverley-bridge-mound; navy sleepers and a sourceless blue fill on the roof steel and column shafts after dark; an even
// brown wash over the Mound's tracks). Waverley's own material clones only: King's Cross and Perth draw the shared materials as they did.
import * as THREE from 'three';
import type {Batch} from './materials.ts';
import {WAVERLEY_W28_TRACKBED} from './waverley-station-structure.ts';

/** Day. MEASURED on BASE 43b84808 (wv-platform-5-west): the trackbed's median luma 129 against the platform's 112 (1.15 times), the
 *  concrete sleepers' sunlit tops about 200; R-wv1-b's trackbed 79 against its platform's 154 (0.51 times, hue 39, saturation 0.16) and
 *  R-wv1-b2's 67 against 162 (0.41). So under the shed (east of the Mound ramp, where wave 28's west tint stops) the sleepers a dark
 *  weathered grey (`sleepers`, linear shares of the shared concrete 0x8e8e8a) and the ballast down (`ballast`, shares of its map); the
 *  west fans keep wave 28's colours. The rail heads polished steel, bright in the sun (`rail`, sRGB, was the shared steel 0x3d4650: a
 *  dark line). ASSUMED shares, set to those ratios (own capture p1: 0.73 times with the ballast at 0.5, too pale still).
 *  `fade`: where a sleeper's pitch (0.65 m) falls under about 4 px on screen its stripes alias into slabs and streaks, so it takes the
 *  ballast's tone (`far`, a share of its own shed colour) as the screen footprint (m per px, length of fwidth of world xz) passes from
 *  fade[0] to fade[1]; under the shed only (WAVERLEY_W28_TRACKBED.west keeps its own fade on the west fans). ASSUMED.
 *  The ballast's map was laid with one UV across the ribbon (station-railway.ts railRibbon gives both edges the centre's point), so its
 *  stones smeared into streaks across every track: Waverley's ribbon takes each corner's own world x, z (waverleyW36BallastUV). */
export const WAVERLEY_W36_TRACKS={sleepers:[.27,.26,.25] as const,ballast:[.42,.41,.39] as const,rail:0x8a867e,fade:[.035,.1] as const,far:[.62,.6,.58] as const,
 /** Night, after dark only. `moon`: inside the shed (east of the Mound ramp) the moon and sky light on the trackbed and rails greyed this
  *  share of the way to its own luminance and scaled by `keep`, with a warm fill (`fill`, linear, of the surface's own colour) in its
  *  place: the shed's lamps, not the open sky, light the tracks under the roof (own capture p1: fill 0.05, keep 0.55 left the trackbed at
  *  8-9 luma against BASE's 15-21). `steel`: the roof steel's and the columns' moon and sky light greyed this share (the blue fill both
  *  scorers name in wv-platform-11-east x 500-560 y 0-520; p1: 59,69,91 to 68,69,72), its level kept. `mound`: on the west fans the
  *  wave-28 night fill falls from the platform ends toward the Mound's eye, from 1 at x mound.at[1] to mound.low at mound.at[0] (m), so
  *  it reads as the station's spill, not an even wash. ASSUMED, set from captures. */
 night:{moon:.9,keep:.8,fill:[.13,.11,.085] as const,steel:.75,mound:{at:[-250,-80] as const,low:.6}}} as const;

const f=(x:number)=>x.toFixed(4),v3=(a:readonly number[])=>`vec3(${a.map(f).join(', ')})`;

/** The ballast ribbon's UVs: each vertex its own world x, z (the map is laid in metres). */
export function waverleyW36BallastUV(batch:Batch):void{
 for(let i=0;i<batch.uvs.length/2;i++){batch.uvs[i*2]=batch.positions[i*3]!;batch.uvs[i*2+1]=batch.positions[i*3+2]!;}
}
/** The rail heads' polished steel on Waverley's own clone (waverley-scene.ts). */
export function waverleyW36Rails(rails:THREE.MeshLambertMaterial):void{rails.color.setHex(WAVERLEY_W36_TRACKS.rail);}

/** Under the shed: the trackbed's day colours, and the sleepers' far fade (day and night alike: the geometry's aliasing, not the light). */
export function addW36Trackbed(material:THREE.MeshLambertMaterial,part:'ballast'|'sleepers'):void{
 const before=material.onBeforeCompile,key=material.customProgramCacheKey(),T=WAVERLEY_W36_TRACKS,W=WAVERLEY_W28_TRACKBED.west;
 const fade=part==='sleepers'?`
 float w36Far = smoothstep(${f(T.fade[0])}, ${f(T.fade[1])}, length(fwidth(w36World.xz)));
 diffuseColor.rgb *= mix(vec3(1.0), ${v3(T.far)}, w36Shed * w36Far);`:'';
 material.onBeforeCompile=(shader,renderer)=>{
  before.call(material,shader,renderer);
  shader.fragmentShader=shader.fragmentShader.replace('#include <map_fragment>',`#include <map_fragment>
// waverley-w36-trackbed-begin (WAVERLEY_W36_TRACKS.${part})
{
 vec3 w36World = cameraPosition - vViewPosition * mat3(viewMatrix);
 float w36Shed = smoothstep(${f(W[1])}, ${f(W[0])}, w36World.x);
 diffuseColor.rgb *= mix(vec3(1.0), ${v3(T[part])}, w36Shed);${fade}
}
// waverley-w36-trackbed-end`);
 };
 material.customProgramCacheKey=()=>key+'+waverley-w36-trackbed-'+part;
}

/** The night code for one material (waverley-night.ts calls it in the night program only). */
export function waverleyW36NightGlsl(part:'trackbed'|'steel'):string{
 const N=WAVERLEY_W36_TRACKS.night,W=WAVERLEY_W28_TRACKBED.west;
 const grey=(k:string)=>`reflectedLight.directDiffuse = mix(reflectedLight.directDiffuse, vec3(dot(reflectedLight.directDiffuse, vec3(0.2126, 0.7152, 0.0722))), ${k});
reflectedLight.indirectDiffuse = mix(reflectedLight.indirectDiffuse, vec3(dot(reflectedLight.indirectDiffuse, vec3(0.2126, 0.7152, 0.0722))), ${k});`;
 return part==='steel'?`
// waverley-w36-steel-night-begin (WAVERLEY_W36_TRACKS.night.steel)
{
 float w36S = ${f(N.steel)} * uW36NightLevel;
 ${grey('w36S')}
}
// waverley-w36-steel-night-end`:`
// waverley-w36-trackbed-night-begin (WAVERLEY_W36_TRACKS.night)
{
 vec3 w36World = cameraPosition - vViewPosition * mat3(viewMatrix);
 float w36Shed = smoothstep(${f(W[1])}, ${f(W[0])}, w36World.x) * uW36NightLevel;
 ${grey(`${f(N.moon)} * w36Shed`)}
 reflectedLight.directDiffuse *= mix(1.0, ${f(N.keep)}, w36Shed);
 reflectedLight.indirectDiffuse *= mix(1.0, ${f(N.keep)}, w36Shed);
 reflectedLight.indirectDiffuse += w36Shed * diffuseColor.rgb * vec3(${N.fill.map(f).join(', ')});
}
// waverley-w36-trackbed-night-end`;
}

/** The wave-28 west fill's fall toward the Mound's eye: a factor, GLSL, of world x `x` (night program only). */
export function waverleyW36MoundFall(x:string):string{
 const M=WAVERLEY_W36_TRACKS.night.mound;
 return `mix(${f(M.low)}, 1.0, smoothstep(${f(M.at[0])}, ${f(M.at[1])}, ${x}))`;
}
