// Wave 38, Calton (C4, C5 night; city baselines 37a7706a s1 and s2, both scorers):
//  2. Night panorama: "the near trees and slope are almost pure black" (wv-calton-hill-panorama x 500-1280, y 450-800; MEASURED on BASE:
//     the crowns' median luma 0-1, the slope's 6, the sky's 15). A little moon and sky light on the hill's own crowns and turf, so the
//     forms read and stay darker than the sky.
//  3. Day panorama: "the near crowns are speckled and faceted" (x 945-1280, y 450-800): on the hill near the eye the crowns' boughs and
//     leaf sprays (waverley-city-trees.ts LEAF_MASS) are calmer (WAVERLEY_W38_LEAF_CALM).
// The fill is in the night programs only (the day programs' bytes are main's). Shader only: no triangles, no draws.
import * as THREE from 'three';
import {W43_PATH_NIGHT_DEFINE} from './waverley-hillside-w43.ts';
import {w50CrownLampGlsl} from './waverley-lawnnight-w50.ts';

const f=(x:number)=>x.toFixed(4);

/** The moon and sky fill on Calton Hill after dark (WAVERLEY_W38_CALTON_NIGHT). `box`, [x0, x1, z0, z1] (world, m): the hill (the Calton
 *  tone's and the hill grass's boxes, waverley-city-ground.ts CALTON_HILL_TONE and waverley-hill-grass.ts HILL_GRASS), eased over `edge` m.
 *  `near`: the fill is full within near[0] m of the eye and gone by near[1] m (the panorama's near crowns stand 18-60 m off its eye, its
 *  turf 10-100 m; d2 sees the hill from 300 m and more, and is left as it was). `sky`: the fill's colour, a cool moonlit grey-blue (linear,
 *  times the surface's own colour); `leaf` and `turf` its gain on the crowns and on the turf. `up`: the share a face turned away from the
 *  sky keeps (the crowns' tops lit, their undersides darker, so they read as forms); `floor`: the least albedo it lights (the darkest
 *  crowns' night grey, about .01, stayed black). Own capture c1 (leaf .1, turf .015): the near crowns' median luma 0 to 3, the slope's 6 to 8,
 *  still near black at native size: leaf .3, turf .03. ASSUMED amounts. */
export const WAVERLEY_W38_CALTON_NIGHT={box:[240,720,-560,-85] as const,edge:20,near:[90,140] as const,sky:[.62,.72,1] as const,leaf:.3,turf:.03,up:.3,floor:.02} as const;

/** The fill's GLSL for `part` (after the emissive map: `totalEmissiveRadiance`, `diffuseColor`, `normal` (view space) and `vViewPosition`
 *  are in scope). Scaled by the uniform `uW38CaltonLevel` (the night level). */
export function w38CaltonNightGlsl(part:'leaf'|'turf'):string{
 const N=WAVERLEY_W38_CALTON_NIGHT,[x0,x1,z0,z1]=N.box,e=N.edge;
 return `
// waverley-w38-calton-night-begin (WAVERLEY_W38_CALTON_NIGHT)
{
  vec3 w38World = cameraPosition - vViewPosition * mat3( viewMatrix );
  float w38Hill = smoothstep( ${f(x0)}, ${f(x0+e)}, w38World.x ) * ( 1.0 - smoothstep( ${f(x1-e)}, ${f(x1)}, w38World.x ) )
    * smoothstep( ${f(z0)}, ${f(z0+e)}, w38World.z ) * ( 1.0 - smoothstep( ${f(z1-e)}, ${f(z1)}, w38World.z ) );
  float w38Near = 1.0 - smoothstep( ${f(N.near[0])}, ${f(N.near[1])}, length( vViewPosition ) );
  float w38Up = mix( ${f(N.up)}, 1.0, clamp( 0.5 + 0.5 * ( normal * mat3( viewMatrix ) ).y, 0.0, 1.0 ) );${part==='leaf'?`${w50CrownLampGlsl('w38World','normalize( normal * mat3( viewMatrix ) )')}
  w38Up *= w50Lamp; // W50 C3: the crowns near-black away from the street lamps, lit edges toward them (waverley-lawnnight-w50.ts)`:''}
  totalEmissiveRadiance += uW38CaltonLevel * ${f(part==='leaf'?N.leaf:N.turf)} * w38Hill * w38Near * w38Up * vec3( ${N.sky.map(f).join(', ')} ) * max( diffuseColor.rgb, vec3( ${f(N.floor)} ) );
}
// waverley-w38-calton-night-end`;
}

/** Wires the fill into the hill's crowns ('waverley-tree-crowns', the clumped and massed crowns' shared program) and turf
 *  ('waverley-ground-cover'): their own program after dark only (`hasNight`), as wave 28's trackbed. */
export function w38CaltonNight(scene:THREE.Object3D,level:{value:number},hasNight:()=>boolean,nightPrograms:THREE.Material[],undo:(()=>void)[]):void{
 for(const [name,part] of [['waverley-tree-crowns','leaf'],['waverley-ground-cover','turf']] as const){
  const m=(scene.getObjectByName(name) as THREE.Mesh|undefined)?.material as THREE.MeshLambertMaterial|undefined;
  if(!m?.isMeshLambertMaterial)continue;
  const before=m.onBeforeCompile,key=m.customProgramCacheKey;
  m.onBeforeCompile=(shader,renderer)=>{
   before.call(m,shader,renderer);
   if(!hasNight())return;
   shader.uniforms.uW38CaltonLevel=level;
   shader.fragmentShader=shader.fragmentShader.replace('#include <common>',`#include <common>\nuniform float uW38CaltonLevel;${part==='turf'?W43_PATH_NIGHT_DEFINE:''}`) // W43 C6: the path's earth dimmed after dark (waverley-hillside-w43.ts)
    .replace('#include <emissivemap_fragment>',`#include <emissivemap_fragment>${w38CaltonNightGlsl(part)}`);
  };
  m.customProgramCacheKey=()=>key.call(m)+(hasNight()?'-w38-calton-night':'');
  nightPrograms.push(m);
  m.needsUpdate=true;
  undo.push(()=>{m.onBeforeCompile=before;m.customProgramCacheKey=key;m.needsUpdate=true;});
 }
}

/** W38 C3/C5 (both 37a7706a city baselines: "speckled, faceted near crowns", wv-calton-hill-panorama x 945-1280, y 450-800, 18-60 m off
 *  its eye): on the hill (WAVERLEY_W38_CALTON_NIGHT.box) within `near` m of the eye (full calm inside near[0], none past near[1]: d2's
 *  hillside, 300 m off, keeps its look, and the gardens' crowns are off the hill), the crowns' boughs' bump and tone and their leaf sprays'
 *  tilt and tone (LEAF_MASS) are `calm` as strong, so the near crowns read as soft masses of leaves, not flecks and facets. ASSUMED. */
export const WAVERLEY_W38_LEAF_CALM={calm:.45,near:[60,110] as const} as const;
/** The calm factor (1 off the hill or far off) at the world point `at` (a vec3 expression). */
export function w38LeafCalmGlsl(at:string):string{
 const [x0,x1,z0,z1]=WAVERLEY_W38_CALTON_NIGHT.box,e=WAVERLEY_W38_CALTON_NIGHT.edge,L=WAVERLEY_W38_LEAF_CALM;
 return `mix( 1.0, ${f(L.calm)}, smoothstep( ${f(x0)}, ${f(x0+e)}, ${at}.x ) * ( 1.0 - smoothstep( ${f(x1-e)}, ${f(x1)}, ${at}.x ) ) * smoothstep( ${f(z0)}, ${f(z0+e)}, ${at}.z ) * ( 1.0 - smoothstep( ${f(z1-e)}, ${f(z1)}, ${at}.z ) ) * ( 1.0 - smoothstep( ${f(L.near[0])}, ${f(L.near[1])}, length( ${at} - cameraPosition ) ) ) )`;
}

/** W38 landing fix (the w38 calton p1 landing scorer: with the gorse ball gone, a "smooth, untextured, uniform bright-green strip with hard
 *  straight edges beside the road", wv-calton-hill-panorama x 170-410, y 530-600, smoother than the grainy ground round it). MEASURED (Node
 *  raycast): the ground cover's green paint on the Regent Road bank outside the burial ground's east wall, x 305-320, z -220 to -180,
 *  105-130 m off the eye (past the hill grass's relief), at 89 luma (80,99,54) beside the burial lawn's grainy 71 (67,78,46). Inside `box`
 *  ([x0, x1, z0, z1], eased over `edge` m) the cover's green paint takes the burial lawn's rough-cut grain (waverley-city-burial.ts
 *  BURIAL_TURF: three noise octaves, `cells` m, `tone` low to high, `sat`, a straw `dry` share) and is `gain` as bright, so it sits between
 *  the lawn and the near turf. ASSUMED. */
export const WAVERLEY_W38_VERGE={box:[296,330,-232,-172] as const,edge:6,cells:[7,2.2,.8] as const,tone:[.7,1.28] as const,sat:.72,dry:[1.12,1,.5] as const,dryMix:.6,gain:.82} as const;
/** Wraps the ground cover's program (after waverley-hill-grass.ts hillGrass: needs groundCrisp's tuftNoise, crispGreen and vCrispW). */
export function w38Verge<M extends THREE.Material>(m:M):M{
 const before=m.onBeforeCompile,key=m.customProgramCacheKey(),V=WAVERLEY_W38_VERGE,[x0,x1,z0,z1]=V.box,e=V.edge;
 m.onBeforeCompile=(sh,r)=>{before.call(m,sh,r);
  sh.fragmentShader=sh.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
// waverley-w38-verge-begin (WAVERLEY_W38_VERGE)
#if defined( WAVERLEY_CRISP_LAWN )
{ float vgOn = smoothstep( ${f(x0)}, ${f(x0+e)}, vCrispW.x ) * ( 1.0 - smoothstep( ${f(x1-e)}, ${f(x1)}, vCrispW.x ) ) * smoothstep( ${f(z0)}, ${f(z0+e)}, vCrispW.z ) * ( 1.0 - smoothstep( ${f(z1-e)}, ${f(z1)}, vCrispW.z ) )
   * smoothstep( 0.1, 0.22, crispGreen( diffuseColor.rgb ) );
 if ( vgOn > 0.0 ) {
  float vgA = tuftNoise( vCrispW.xz / ${f(V.cells[0])} );
  float vgB = tuftNoise( vCrispW.xz / ${f(V.cells[1])} + 5.3 );
  float vgC = tuftNoise( vCrispW.xz / ${f(V.cells[2])} + 9.7 );
  float vgL = dot( diffuseColor.rgb, vec3( 0.2126, 0.7152, 0.0722 ) );
  vec3 vgG = mix( vec3( vgL ), diffuseColor.rgb, ${f(V.sat)} );
  vgG = mix( vgG, vgL * vec3( ${V.dry.map(f).join(', ')} ), ${f(V.dryMix)} * smoothstep( 0.3, 0.75, 0.6 * vgA + 0.4 * vgB ) );
  diffuseColor.rgb = mix( diffuseColor.rgb, ${f(V.gain)} * vgG * mix( ${f(V.tone[0])}, ${f(V.tone[1])}, 0.35 * vgA + 0.35 * vgB + 0.3 * vgC ), vgOn );
 } }
#endif
// waverley-w38-verge-end`);};
 m.customProgramCacheKey=()=>`${key}+w38-verge`;
 return m;
}
