// Waverley wave 36, tracks (both a0968d69 station baselines, "out of scope" and night lists: "sleepers and ballast break into pale slabs
// and streaks, the worst fault in these views", wv-platform-5-west x 0-560 y 480-800, wv-platform-11-east x 660-1280 y 480-800; smeared
// ballast in wv-waverley-bridge-mound; navy sleepers and a sourceless blue fill on the roof steel and column shafts after dark; an even
// brown wash over the Mound's tracks). Waverley's own material clones only: King's Cross and Perth draw the shared materials as they did.
import * as THREE from 'three';
import {WAVERLEY_W28_TRACKBED} from './waverley-station-structure.ts';

/** Day. MEASURED on BASE 43b84808 (wv-platform-5-west): the trackbed's median luma 129 against the platform's 112 (1.15 times), the
 *  concrete sleepers' sunlit tops about 200; R-wv1-b's trackbed 79 against its platform's 154 (0.51 times, hue 39, saturation 0.16) and
 *  R-wv1-b2's 67 against 162 (0.41). So the sleepers a dark weathered grey-brown (`sleeper`, sRGB, was the shared concrete 0x8e8e8a),
 *  the ballast's map taken down a little and warmed (`ballast`), and the rail heads polished steel, bright in the sun (`rail`, was the
 *  shared steel 0x3d4650: a dark line). ASSUMED colours, set to those ratios.
 *  `fade`: where a sleeper's pitch (0.65 m) falls under about 4 px on screen its stripes alias into slabs and streaks, so it takes the
 *  ballast's tone (`far`, a share of its own colour) as the screen footprint (m per px, length of fwidth of world xz) passes from
 *  fade[0] to fade[1]; east of the Mound ramp only (WAVERLEY_W28_TRACKBED.west keeps its own fade on the west fans). ASSUMED. */
export const WAVERLEY_W36_TRACKS={sleeper:0x57534d,ballast:0xc4bdb2,rail:0x9c9890,fade:[.035,.1] as const,far:[1.05,1.0,.95] as const,
 /** Night, after dark only. `moon`: inside the shed (east of the Mound ramp) the moon and sky light on the trackbed and rails greyed this
  *  share of the way to its own luminance and scaled by `keep`, with a warm fill (`fill`, linear, of the surface's own colour) in its
  *  place: the shed's lamps, not the open sky, light the tracks under the roof. `steel`: the roof steel's and the columns' moon and sky
  *  light greyed this share (the blue fill both scorers name in wv-platform-11-east x 500-560 y 0-520), its level kept. `mound`: on the
  *  west fans the wave-28 night fill falls from the platform ends toward the Mound's eye, from 1 at x mound.at[1] to mound.low at
  *  mound.at[0] (m), so it reads as the station's spill, not an even wash. ASSUMED, set from captures. */
 night:{moon:.9,keep:.55,fill:[.05,.042,.032] as const,steel:.75,mound:{at:[-250,-80] as const,low:.4}}} as const;

const f=(x:number)=>x.toFixed(4);

/** The day colours on Waverley's own clones (waverley-scene.ts). */
export function waverleyW36TrackColours(ballast:THREE.MeshLambertMaterial,sleepers:THREE.MeshLambertMaterial,rails:THREE.MeshLambertMaterial):void{
 const T=WAVERLEY_W36_TRACKS;ballast.color.setHex(T.ballast);sleepers.color.setHex(T.sleeper);rails.color.setHex(T.rail);
}

/** The sleepers' far fade east of the Mound ramp (day and night: it is the geometry's aliasing, not the light). */
export function addW36SleeperFade(material:THREE.MeshLambertMaterial):void{
 const before=material.onBeforeCompile,key=material.customProgramCacheKey(),T=WAVERLEY_W36_TRACKS,W=WAVERLEY_W28_TRACKBED.west;
 material.onBeforeCompile=(shader,renderer)=>{
  before.call(material,shader,renderer);
  shader.fragmentShader=shader.fragmentShader.replace('#include <map_fragment>',`#include <map_fragment>
// waverley-w36-sleeper-fade-begin (WAVERLEY_W36_TRACKS.fade)
{
 vec3 w36World = cameraPosition - vViewPosition * mat3(viewMatrix);
 float w36Shed = smoothstep(${f(W[1])}, ${f(W[0])}, w36World.x);
 float w36Far = smoothstep(${f(T.fade[0])}, ${f(T.fade[1])}, length(fwidth(w36World.xz)));
 diffuseColor.rgb *= mix(vec3(1.0), vec3(${T.far.map(f).join(', ')}), w36Shed * w36Far);
}
// waverley-w36-sleeper-fade-end`);
 };
 material.customProgramCacheKey=()=>key+'+waverley-w36-sleeper-fade';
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
