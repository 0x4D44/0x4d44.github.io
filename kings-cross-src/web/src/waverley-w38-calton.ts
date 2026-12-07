// Wave 38, Calton (C4, C5 night; city baselines 37a7706a s1 and s2, both scorers):
//  2. Night panorama: "the near trees and slope are almost pure black" (wv-calton-hill-panorama x 500-1280, y 450-800; MEASURED on BASE:
//     the crowns' median luma 0-1, the slope's 6, the sky's 15). A little moon and sky light on the hill's own crowns and turf, so the
//     forms read and stay darker than the sky.
// Night program only (the day programs' bytes are main's). Shader only: no triangles, no draws.
import * as THREE from 'three';

const f=(x:number)=>x.toFixed(4);

/** The moon and sky fill on Calton Hill after dark (WAVERLEY_W38_CALTON_NIGHT). `box`, [x0, x1, z0, z1] (world, m): the hill (the Calton
 *  tone's and the hill grass's boxes, waverley-city-ground.ts CALTON_HILL_TONE and waverley-hill-grass.ts HILL_GRASS), eased over `edge` m.
 *  `near`: the fill is full within near[0] m of the eye and gone by near[1] m (the panorama's near crowns stand 18-60 m off its eye, its
 *  turf 10-100 m; d2 sees the hill from 300 m and more, and is left as it was). `sky`: the fill's colour, a cool moonlit grey-blue (linear,
 *  times the surface's own colour); `leaf` and `turf` its gain on the crowns and on the turf. `up`: the share a face turned away from the
 *  sky keeps (the crowns' tops lit, their undersides darker, so they read as forms). ASSUMED amounts. */
export const WAVERLEY_W38_CALTON_NIGHT={box:[240,720,-560,-85] as const,edge:20,near:[90,140] as const,sky:[.62,.72,1] as const,leaf:.1,turf:.015,up:.3} as const;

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
  totalEmissiveRadiance += uW38CaltonLevel * ${f(part==='leaf'?N.leaf:N.turf)} * w38Hill * w38Near * w38Up * vec3( ${N.sky.map(f).join(', ')} ) * diffuseColor.rgb;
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
