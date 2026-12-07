// Wave 38, Calton (C4, C5 night; city baselines 37a7706a s1 and s2, both scorers):
//  2. Night panorama: "the near trees and slope are almost pure black" (wv-calton-hill-panorama x 500-1280, y 450-800; MEASURED on BASE:
//     the crowns' median luma 0-1, the slope's 6, the sky's 15). A little moon and sky light on the hill's own crowns and turf, so the
//     forms read and stay darker than the sky.
//  3. Day panorama: "the near crowns are speckled and faceted" (x 945-1280, y 450-800): on the hill near the eye the crowns' boughs and
//     leaf sprays (waverley-city-trees.ts LEAF_MASS) are calmer (WAVERLEY_W38_LEAF_CALM).
// The fill is in the night programs only (the day programs' bytes are main's). Shader only: no triangles, no draws.
import * as THREE from 'three';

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
  float w38Up = mix( ${f(N.up)}, 1.0, clamp( 0.5 + 0.5 * ( normal * mat3( viewMatrix ) ).y, 0.0, 1.0 ) );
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
   shader.fragmentShader=shader.fragmentShader.replace('#include <common>','#include <common>\nuniform float uW38CaltonLevel;')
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
