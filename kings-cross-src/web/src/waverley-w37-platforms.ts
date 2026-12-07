// Wave 37, platforms (S3; station baselines af54d1be s1 and s2, both scorers):
//  1. "The coper is stark white and reads as paint" (wv-platform-signal x 170-370, y 450-800): weathered pale concrete, chipped and dirty.
//  2. "Deck wear is soft blotches with no grit" (x 400-1280, y 530-760): a crisp aggregate grit near the eye.
//  3. Mound ramps (wv-waverley-bridge-mound x 110-1170, y 540-672): "painted white edges and yellow stripes to the toe; wv2-b's have dark
//     centres": the coper down each flank takes the weathered slabs (waverley-station-structure.ts), and the sloping top a dark asphalt.
//     (The strip down the slope stays: waverley-station.test.ts pins it, "the warning strip runs down the ramps", for the lead to rule.)
//  4. Night: "the platform faces solid black in every interior view": a warm lamp fill on the faces, after dark only.
// Shader and colour only: no triangles, no draws.
import * as THREE from 'three';

const f=(x:number)=>x.toFixed(4);

/** The coper's weathering, over wave 34's slabs (waverley-w30-sun.ts addCoperSlabs; `vCoperSlab` x counts slabs, y runs 0.75 at the track
 *  edge to 1.25 at the back on the coper, 2 on the nosing's top). MEASURED in memory on R-wv1-b2: the coper's luma 194-210 against the asphalt's
 *  151-167, 1.27 times it, std 6-12, a shade cooler than the deck; on BASE af54d1be (wv-platform-signal) the coper 222 against the deck 157,
 *  1.41 times. `tone`: the coper's linear albedo times this, a shade cool (pass 2: capture p1's 0.79 took the sunlit coper only 222 -> 214,
 *  MEASURED, the lit top near the tone curve's shoulder; this is set for about 200). `slab`: +- this per slab on top of wave 34's spread.
 *  `stain`: dirt in broad crisp-edged patches `size` m across over `cover` of the slab, `dark` deep, a shade warm. `chip`: dark pits in cells
 *  `cell` m (world plan), one in `rate` of them, a pit of radius `r` of the cell, `dark` deep, drawn where a cell spans `px` pixels (faded
 *  in between). `arris`: the track edge's broken arris, the outer `width` m of the 0.3 m coper dark by `dark` in runs `run` m long, `rate` of them. ASSUMED
 *  sizes, read off R-wv1-b2. */
export const WAVERLEY_W37_COPER={tone:[.595,.605,.62] as const,slab:.045,stain:{size:.22,cover:.3,dark:.13,warm:.04},chip:{cell:.05,rate:.12,r:.32,dark:.42,px:[4,6] as const},
 arris:{width:.06,run:.07,rate:.45,dark:.38}} as const;

/** The coper's weathering (WAVERLEY_W37_COPER), after wave 34's slabs: the coper top and the nosing's top only (vCoperSlab.y over 0.5). */
export function addW37Coper(material:THREE.MeshLambertMaterial):void{
 const before=material.onBeforeCompile,key=material.customProgramCacheKey();
 material.onBeforeCompile=(shader,renderer)=>{
  before.call(material,shader,renderer);
  shader.fragmentShader=shader.fragmentShader.replace('#include <emissivemap_fragment>',`${waverleyW37CoperGlsl()}
#include <emissivemap_fragment>`);
 };
 material.customProgramCacheKey=()=>key+'+waverley-w37-coper';
}
/** GLSL: the coper's weathering (WAVERLEY_W37_COPER). Reads vCoperSlab (addCoperSlabs) and vViewPosition. */
export function waverleyW37CoperGlsl():string{
 const C=WAVERLEY_W37_COPER,S=C.stain,K=C.chip,A=C.arris;
 return `// waverley-w37-coper-begin (WAVERLEY_W37_COPER)
if (vCoperSlab.y > 0.5) {
 vec3 w37Cw = cameraPosition - vViewPosition * mat3(viewMatrix);
 vec2 w37Cp = w37Cw.xz;
 float w37Fw = max(length(fwidth(w37Cp)), 1e-5);
 float w37Slab = floor(vCoperSlab.x);
 float w37H = fract(sin(w37Slab * 78.233 + 1.7) * 43758.5453);
 diffuseColor.rgb *= vec3(${C.tone.map(f).join(', ')}) * (1.0 + ${f(2*C.slab)} * (w37H - 0.5));
 // dirt: broad patches with crisp edges, more on some slabs than others
 vec2 w37Sg = w37Cp / ${f(S.size)};
 vec2 w37Si = floor(w37Sg), w37Sf = fract(w37Sg);
 float w37Sn = fract(sin(dot(w37Si, vec2(127.1, 311.7))) * 43758.5453);
 float w37Sr = length(w37Sf - 0.5 - 0.3 * (vec2(fract(w37Sn * 13.7), fract(w37Sn * 29.3)) - 0.5));
 float w37Stain = step(1.0 - ${f(S.cover)} * (0.4 + 1.2 * w37H), w37Sn) * (1.0 - smoothstep(0.3, 0.3 + 1.5 * w37Fw / ${f(S.size)}, w37Sr));
 diffuseColor.rgb *= 1.0 - w37Stain * ${f(S.dark)} * vec3(1.0 - ${f(S.warm)}, 1.0, 1.0 + ${f(S.warm)});
 // chips: small dark pits, only where a cell spans enough pixels to draw one crisply
 float w37CellPx = ${f(K.cell)} / w37Fw;
 float w37Near = smoothstep(${f(K.px[0])}, ${f(K.px[1])}, w37CellPx);
 vec2 w37Kg = w37Cp / ${f(K.cell)};
 vec2 w37Ki = floor(w37Kg);
 float w37Kn = fract(sin(dot(w37Ki, vec2(269.5, 183.3))) * 43758.5453);
 vec2 w37Kc = 0.5 + 0.36 * (vec2(fract(w37Kn * 7.1), fract(w37Kn * 17.9)) - 0.5);
 float w37Kr = length(fract(w37Kg) - w37Kc);
 float w37Chip = step(1.0 - ${f(K.rate)}, w37Kn) * (1.0 - smoothstep(${f(K.r)} * (0.6 + 0.6 * fract(w37Kn * 41.3)) - 0.5 / w37CellPx, ${f(K.r)} * (0.6 + 0.6 * fract(w37Kn * 41.3)) + 0.5 / w37CellPx, w37Kr));
 diffuseColor.rgb *= 1.0 - w37Chip * w37Near * ${f(K.dark)};
 // the broken arris along the track edge (the coper's outer strip and the nosing's top)
 float w37Run = floor(vCoperSlab.x * ${f(.9/A.run)});
 float w37An = fract(sin(w37Run * 91.7 + 3.3) * 43758.5453);
 float w37Edge = vCoperSlab.y > 1.5 ? 1.0 : 1.0 - step(${f(.75+A.width/.3*.5)}, vCoperSlab.y);
 diffuseColor.rgb *= 1.0 - w37Edge * step(1.0 - ${f(A.rate)}, w37An) * (0.5 + 0.5 * fract(w37An * 23.1)) * ${f(A.dark)} * smoothstep(${f(K.px[0])}, ${f(K.px[1])}, ${f(A.run)} / w37Fw);
}
// waverley-w37-coper-end`;
}

/** The deck's grit (both scorers: "soft blotches with no grit"): crisp round aggregate specks, radius `r` of a world plan cell, two sizes
 *  (`cell` m), one in `dark` cells darker by `deep`, one in `light` paler by `lift` (pass 2: no whole-cell tone, which read as square
 *  pixel patches at 4x in capture p1), drawn only where a cell spans `px` pixels (faded in between), so it shows near the eye and never as noise at distance. `ramp`: the end ramps (sloping, tilt over
 *  wave 27's ramp tilt) a worn dark asphalt (R-wv2-b from the Mound: dark centres between pale edges; MEASURED in memory there, the ramp
 *  about 0.45 of the pale coper's luma; BASE's 127 against its coper's ~200), their linear albedo times `tone` (about 0.7 in luma). ASSUMED sizes and depths, read off
 *  R-wv1-b2's asphalt (std 8-11 at luma 150-167). */
export const WAVERLEY_W37_DECK={fine:{cell:.03,r:.3,dark:.16,deep:.32,light:.1,lift:.2,px:[3,5] as const},
 coarse:{cell:.07,r:.26,dark:.1,deep:.2,light:.06,lift:.12,px:[3,5] as const},ramp:{tone:.45,tilt:[.0008,.002] as const}} as const;

/** The deck's grit and the ramps' asphalt (WAVERLEY_W37_DECK), on the paving (after addFlagWear). */
export function addW37Deck(material:THREE.MeshLambertMaterial):void{
 const before=material.onBeforeCompile,key=material.customProgramCacheKey();
 material.onBeforeCompile=(shader,renderer)=>{
  before.call(material,shader,renderer);
  shader.fragmentShader=shader.fragmentShader.replace('#include <emissivemap_fragment>',`${waverleyW37DeckGlsl()}
#include <emissivemap_fragment>`);
 };
 material.customProgramCacheKey=()=>key+'+waverley-w37-deck';
}
/** GLSL: the deck's grit and the ramps' asphalt (WAVERLEY_W37_DECK). */
export function waverleyW37DeckGlsl():string{
 const D=WAVERLEY_W37_DECK,grit=(n:string,G:typeof D.fine|typeof D.coarse,seed:number)=>` {
  float w37Px${n} = ${f(G.cell)} / w37Fw;
  vec2 w37Gi${n} = floor(w37Dp / ${f(G.cell)});
  float w37Gn${n} = fract(sin(dot(w37Gi${n}, vec2(127.1, 311.7)) + ${seed.toFixed(1)}) * 43758.5453);
  vec2 w37Gc${n} = 0.5 + 0.4 * (vec2(fract(w37Gn${n} * 7.1), fract(w37Gn${n} * 17.9)) - 0.5);
  float w37Gd${n} = 1.0 - smoothstep(${f(G.r)} - 0.5 / w37Px${n}, ${f(G.r)} + 0.5 / w37Px${n}, length(fract(w37Dp / ${f(G.cell)}) - w37Gc${n}));
  float w37Gk${n} = - step(1.0 - ${f(G.dark)}, w37Gn${n}) * ${f(G.deep)} + step(w37Gn${n}, ${f(G.light)}) * ${f(G.lift)};
  diffuseColor.rgb *= 1.0 + w37Gk${n} * w37Gd${n} * smoothstep(${f(G.px[0])}, ${f(G.px[1])}, w37Px${n});
 }`;
 return `// waverley-w37-deck-begin (WAVERLEY_W37_DECK)
{
 vec3 w37Dw = cameraPosition - vViewPosition * mat3(viewMatrix);
 vec2 w37Dp = w37Dw.xz;
 float w37Fw = max(length(fwidth(w37Dp)), 1e-5);
${grit('F',D.fine,3.1)}
${grit('C',D.coarse,9.7)}
 vec3 w37Up = normalize((viewMatrix * vec4(0.0, 1.0, 0.0, 0.0)).xyz);
 float w37Ramp = smoothstep(${f(D.ramp.tilt[0])}, ${f(D.ramp.tilt[1])}, 1.0 - dot(normalize(vNormal), w37Up));
 diffuseColor.rgb *= mix(1.0, ${f(D.ramp.tone)}, w37Ramp);
}
// waverley-w37-deck-end`;
}

/** Night (s1 section 3: "interior platform views: the platform faces are solid black"; MEASURED on BASE af54d1be, wv-platform-5-west
 *  x 0-300, y 520-600: luma p50 2, p90 15, against the deck's 35-44 between pools; capture p1's [.06,.046,.032] lifted it only to p50 7, MEASURED): the platform lamps' spill across the track on the
 *  faces, a warm fill `fill` times the faces' own albedo (linear; the map's soot already darkens the foot). After dark only (waverley-night.ts). ASSUMED, set for a face about a third of the deck's luma. */
export const WAVERLEY_W37_FACE_NIGHT={fill:[.24,.185,.13] as const} as const;
/** GLSL after lights_fragment_end on the faces' night program: uW37NightLevel the night level. */
export function waverleyW37FaceNightGlsl():string{
 const N=WAVERLEY_W37_FACE_NIGHT;
 return `
// waverley-w37-face-night-begin (WAVERLEY_W37_FACE_NIGHT)
totalEmissiveRadiance += uW37NightLevel * diffuseColor.rgb * vec3(${N.fill.map(f).join(', ')});
// waverley-w37-face-night-end`;
}
