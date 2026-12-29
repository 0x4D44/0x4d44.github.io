// Wave 39, platforms (S3; station baselines 0cbce0ad s1 and s2, both scorers):
//  1. "Deck wear is soft blotches with no grit" (wv-platform-signal x 400-1280, y 530-760): fine grit that reads at native size, and
//     wave 34's soft cloud and blur grain cut back (waverley-w30-sun.ts WAVERLEY_W34_DECK.wear, .grain).
//  2. "The Mound ramps are near-identical copies" (wv-waverley-bridge-mound x 110-1170, y 540-672): each ramp its own tone, wear and toe.
//  3. Night: "the platform faces near black" (wv-platform-5-west night x 0-640, y 460-620) and "the tactile strip and yellow line lose
//     their colour" (wv-platform-11-east night x 650-1000, y 470-800): the lamp pools light the face tops and the edge strips.
// Shader and colour only: no triangles, no draws.
import * as THREE from 'three';
import {WAVERLEY_W38_NIGHT} from './waverley-w38-night.ts';
import {WAVERLEY_LEVELS} from './waverley-mesh.ts';
import {WAVERLEY_W35_FACE} from './waverley-station-textures.ts';
import {waverleyW43RampGlsl,WAVERLEY_W43_TILT} from './waverley-ramps-w43.ts';
import {waverleyW44RampGlsl} from './waverley-deck-w44.ts'; // wave 44: the ramps' grime (item 2)

import {waverleyW55RampGlsl} from './waverley-lineside-w55.ts'; // wave 55: the ramps' feet off black

type Pt=[number,number];
const f=(x:number)=>x.toFixed(4),v3=(a:readonly number[])=>`vec3(${a.map(f).join(', ')})`;

/** The deck's grit (item 1): round aggregate specks in world cells `base` m times a power of two, the power picked per pixel so a cell
 *  spans `span` to twice `span` pixels (by the footprint's geometric mean, pass 2: by its long axis the specks drew as dashes across the view) (two powers blended), so the grit is the same fine size on screen from the eye's feet to mid-deck
 *  (wave 37's fixed 3 and 7 cm cells were drawn only where they spanned 3-5 px: the last metre or two of the frame). A speck is `r` of
 *  its cell (so never under 1.5 px across), `dark` of the cells `deep` darker, `light` of them `lift` paler; gone where a pixel's
 *  footprint passes `far` m (fine patterns at distance read as noise). ASSUMED, read off R-wv1-b2's asphalt (a fine even salt and pepper
 *  in the near field, std 8-11 at luma 150-167). */
export const WAVERLEY_W39_GRIT={base:.008,span:2.6,r:.33,dark:.34,deep:.2,light:.16,lift:.13,far:[.018,.04] as const} as const;

/** The end ramps (item 2), each its own by a hash of its index: `tone` [min, max] times the ramp's asphalt (after wave 37's), `warm`
 *  +- a brown tint (older and newer asphalt), a paler trodden band down the middle `tread` m either side of the centre line on `treadShare`
 *  of ramps, `treadLift` paler, broken along it; squared repairs (`patch` m cells, `patchShare` of them on a ramp that has them, `patchTone`
 *  [min, max]); at the toe a band `toe` m deep, dark (a drain channel) or pale (a concrete apron) by ramp, `toeTone`. ASSUMED, read off
 *  R-wv2-b (the ends' dark centres differ in tone and wear, some with a paler worn middle). */
/* Pass 2 (own capture p1: the ramps still near copies at native size): the spread, the tread and the toe stronger. */
/* Wave 40 (waverley-platforms-w40.ts item 1, BASE b3b73706 s1: "two Mound ramps near-black slabs where wv2-b shows pale concrete"): `tone`
 * [.65, 1.75] -> [1.8, 3.2] over wave 37's .45 asphalt, so every ramp reads 0.74-0.97 of the deck's luma (WAVERLEY_W40_RAMPS, MEASURED
 * on R-wv2-b); the toe [.4, 2] -> [.7, 1.2] and the tread .3 -> .15, so no toe band near black or a tread brighter than the deck. */
/* Wave 40 pass 2 (own capture p1, MEASURED wv-waverley-bridge-mound: the ramps 149, 113, 123 against the deck's 145; the palest 1.03 times): tone's top 3.2 -> 2.9. */
/* Wave 40 pass 4 (the p1-cmp score: the ramps overshoot, the left one 1.0 of its deck, MEASURED by the scorer; R-wv2-b about 0.6-0.7, the
 * same for all, the foot darker than the deck's edge; the left ramp's squared patches blotchy): tone [1.8, 2.9] -> [1, 1.3] (0.62-0.69 of
 * the deck by WAVERLEY_W40_RAMPS), the toe [.7, 1.2] -> [.7, .85] (darker on every ramp), no patches (patchShare .45 -> 0). */
/* Wave 40 pass 5 (own capture p4, MEASURED 0.51-0.60 of the deck): tone [1, 1.3] -> [1.3, 1.6]. */
/* Wave 43 pass 3 (waverley-ramps-w43.ts; the w43-ramps p1 score, the lead's ask: with the 1:24 ramps gated again every ramp read 0.6-0.7
 * of the deck, MEASURED 87-102 against 146; R-wv2-b's concrete ends 0.75-1.0 of its deck, only its tarmac patch about 0.6): tone
 * [1.3, 1.6] -> [2.2, 3.2] (0.79-0.94 by WAVERLEY_W40_RAMPS); the dark kept for the patches (WAVERLEY_W43_RAMPS.pad). */
export const WAVERLEY_W39_RAMPS={tone:[2.2,3.2] as const,warm:.07,tread:.55,treadShare:.6,treadLift:.15,patch:[1.3,.9] as const,patchShare:0,
 patchTone:[.75,1.25] as const,toe:.6,toeTone:[.7,.85] as const,max:24} as const;

/** The ramps' frames for the shader: per ramp (top middle x, z; downhill unit x, z) and (half width, length, seed, 0). */
export function waverleyW39RampFrames(ramps:readonly (readonly [Pt,Pt,Pt,Pt])[]):{at:THREE.Vector4[];size:THREE.Vector4[]}{
 const at:THREE.Vector4[]=[],size:THREE.Vector4[]=[];
 ramps.slice(0,WAVERLEY_W39_RAMPS.max).forEach(([a,b,b2,a2],i)=>{
  const top:Pt=[(a[0]+b[0])/2,(a[1]+b[1])/2],foot:Pt=[(a2[0]+b2[0])/2,(a2[1]+b2[1])/2],len=Math.hypot(foot[0]-top[0],foot[1]-top[1])||1;
  at.push(new THREE.Vector4(top[0],top[1],(foot[0]-top[0])/len,(foot[1]-top[1])/len));
  size.push(new THREE.Vector4(Math.hypot(b[0]-a[0],b[1]-a[1])/2,len,i*7.31+.5,0));
 });
 return {at,size};
}

/** The deck's grit and the ramps' variation (after wave 37's deck block), on the paving, day and night alike. */
export function addW39Deck(material:THREE.MeshLambertMaterial,ramps:readonly (readonly [Pt,Pt,Pt,Pt])[]):void{
 const before=material.onBeforeCompile,key=material.customProgramCacheKey(),frames=waverleyW39RampFrames(ramps),n=frames.at.length;
 material.onBeforeCompile=(shader,renderer)=>{
  before.call(material,shader,renderer);
  if(n)Object.assign(shader.uniforms,{uW39RampAt:{value:frames.at},uW39RampSize:{value:frames.size}});
  shader.fragmentShader=shader.fragmentShader.replace('#include <common>',`#include <common>
${n?`uniform vec4 uW39RampAt[${n}];\nuniform vec4 uW39RampSize[${n}];`:''}`).replace('#include <emissivemap_fragment>',`${waverleyW39DeckGlsl(n)}
#include <emissivemap_fragment>`);
 };
 material.customProgramCacheKey=()=>key+'+waverley-w39-deck';
}

/** GLSL: the grit (WAVERLEY_W39_GRIT) and, with `n` ramps, their variation (WAVERLEY_W39_RAMPS). */
export function waverleyW39DeckGlsl(n:number):string{
 const G=WAVERLEY_W39_GRIT,R=WAVERLEY_W39_RAMPS;
 const level=(k:string,w:string)=>` {
  float cell = ${f(G.base)} * exp2(${k});
  vec2 q = w39P / cell;
  vec2 gi = floor(q);
  float h = fract(sin(dot(gi, vec2(127.1, 311.7)) + ${k} * 17.3) * 43758.5453);
  vec2 c = 0.5 + 0.34 * (vec2(fract(h * 7.13), fract(h * 19.7)) - 0.5);
  float e = length(fract(q) - c) - ${f(G.r)};
  float s = max(0.5 * fwidth(e), 1e-4);
  float d = 1.0 - smoothstep(-s, s, e);
  w39Grit += ${w} * d * (step(${f(1-G.dark)}, h) * -${f(G.deep)} * (0.6 + 0.8 * fract(h * 3.7)) + step(h, ${f(G.light)}) * ${f(G.lift)});
 }`;
 return `// waverley-w39-deck-begin (WAVERLEY_W39_GRIT, WAVERLEY_W39_RAMPS)
{
 vec2 w39P = (cameraPosition - vViewPosition * mat3(viewMatrix)).xz;
 vec2 w39Dx = dFdx(w39P), w39Dy = dFdy(w39P);
 float w39Px = max(sqrt(abs(w39Dx.x * w39Dy.y - w39Dx.y * w39Dy.x)), 1e-5); // the footprint's geometric mean: round-ish specks, not dashes
 float w39Lod = max(log2(${f(G.span)} * w39Px / ${f(G.base)}), 0.0);
 float w39N = floor(w39Lod), w39T = fract(w39Lod);
 float w39Grit = 0.0;
${level('w39N','(1.0 - w39T)')}
${level('(w39N + 1.0)','w39T')}
 diffuseColor.rgb *= 1.0 + w39Grit * (1.0 - smoothstep(${f(G.far[0])}, ${f(G.far[1])}, w39Px));
${n?` vec3 w39Up = normalize((viewMatrix * vec4(0.0, 1.0, 0.0, 0.0)).xyz);
 float w39Ramp = smoothstep(${f(WAVERLEY_W43_TILT[0])}, ${f(WAVERLEY_W43_TILT[1])}, 1.0 - dot(normalize(vNormal), w39Up)); // wave 43: the shared gate (1:24 ramps)
 if (w39Ramp > 0.0) {
  // the nearest ramp's frame
  float w39Best = 1e9; vec4 w39At = vec4(0.0), w39Sz = vec4(1.0);
  for (int i = 0; i < ${n}; i++) {
   vec4 a = uW39RampAt[i], s = uW39RampSize[i];
   vec2 o = w39P - a.xy;
   float along = dot(o, a.zw), across = dot(o, vec2(-a.w, a.z));
   float d = max(max(-along, along - s.y), abs(across) - s.x);
   if (d < w39Best) { w39Best = d; w39At = a; w39Sz = s; }
  }
  vec2 w39O = w39P - w39At.xy;
  float w39Along = dot(w39O, w39At.zw), w39Across = dot(w39O, vec2(-w39At.w, w39At.z));
  float w39H = fract(sin(w39Sz.z * 91.7 + 3.1) * 43758.5453);
  float w39H2 = fract(w39H * 37.13), w39H3 = fract(w39H * 71.9), w39H4 = fract(w39H * 13.37);
  float w39Aa = max(w39Px, 0.01);
  // tone and tint by ramp
  vec3 w39K = vec3(mix(${f(R.tone[0])}, ${f(R.tone[1])}, w39H)) * (vec3(1.0) + ${f(R.warm)} * (2.0 * w39H2 - 1.0) * vec3(1.0, 0.0, -1.0));
  // a paler trodden band down the middle, broken along it
  float w39Tread = step(${f(1-R.treadShare)}, w39H3) * (1.0 - smoothstep(${f(R.tread)} * (0.7 + 0.6 * w39H4) - w39Aa, ${f(R.tread)} * (0.7 + 0.6 * w39H4) + w39Aa, abs(w39Across + 0.3 * (w39H2 - 0.5))));
  w39Tread *= step(0.3, fract(sin(floor(w39Along / 1.1 + w39H * 5.0) * 12.9898) * 43758.5453));
  w39K *= 1.0 + ${f(R.treadLift)} * w39Tread;
  // squared repairs on some ramps
  vec2 w39Pc = vec2(w39Along, w39Across) / vec2(${f(R.patch[0])}, ${f(R.patch[1])});
  vec2 w39Pi = floor(w39Pc);
  float w39Ph = fract(sin(dot(w39Pi + w39Sz.z, vec2(41.3, 289.1))) * 43758.5453);
  vec2 w39Pl = abs(fract(w39Pc) - 0.5) * vec2(${f(R.patch[0])}, ${f(R.patch[1])});
  float w39Pd = max(w39Pl.x - ${f(R.patch[0]*.32)}, w39Pl.y - ${f(R.patch[1]*.3)});
  float w39Patch = step(1.0 - ${f(R.patchShare)} * step(0.4, w39H4), w39Ph) * (1.0 - smoothstep(-w39Aa, w39Aa, w39Pd));
  w39K *= mix(1.0, mix(${f(R.patchTone[0])}, ${f(R.patchTone[1])}, fract(w39Ph * 17.1)), w39Patch);
  // the toe: a drain channel or a pale apron, by ramp
  float w39Toe = smoothstep(w39Sz.y - ${f(R.toe)} - w39Aa, w39Sz.y - ${f(R.toe)} + w39Aa, w39Along);
  w39K *= mix(1.0, mix(${f(R.toeTone[0])}, ${f(R.toeTone[1])}, step(0.5, w39H2)), w39Toe);
${waverleyW43RampGlsl()}
${waverleyW44RampGlsl()}
${waverleyW55RampGlsl()}
  diffuseColor.rgb *= mix(vec3(1.0), w39K, w39Ramp);
 }`:''}
}
// waverley-w39-deck-end`;
}

/** Night (item 3). `face`: the platform faces lit by the lamps' pool map (waverley-furniture.ts lightClusterPools) at their own plan
 *  point, widened by four taps `reach` m off (the pools sit on the deck and spill over its edge), `gain` of the faces' albedo in the
 *  lamps' colour, full from `top` m under the deck to the deck and gone by `low` m under it, so the face tops catch each pool and
 *  the faces between pools and their feet stay dark (wave 37's flat fill read as a constant amber band). `strip`: the coper, the
 *  yellow line and the tactile strip (their wave-34 night program) take the pools as the paving does (`soft` of the map plus `core`
 *  of its cube, waverley-w38-night.ts), in a light `keep` of the way from the lamps' amber to white, so the buff-yellow keeps its hue.
 *  ASSUMED, set from captures. */
/* Pass 2 (own capture p1: the faces and strips unchanged, MEASURED; the pool map is near zero at the platform's edge, its pools round the
 * lamps a few metres in): the faces sample it `in` m inboard (against their normal), the strips the most of four taps at each of `ring` m. */
/* Pass 3 (own capture p2, MEASURED wv-platform-11-east night: the strip 32 -> 68 luma, hue 33 -> 40 degrees against noon's 44, good; the coper
 * 33 -> 64 against the deck's 33, 1.9 times, near white, where wave 37 set 1.2-1.3; the faces' median unchanged at 3-12 in wv-platform-5-west
 * x 128-512, only the lip caught it): the coper takes `edge` of the strips' light; the faces `gain` 0.9 -> 1.6, lit further down (`low`). */
/* Pass 4 (the p1-cmp score on 585306f39, HOLD): the face pools read as smears lit where the deck above has none, often brighter than it
 * (wv-platform-signal x 645-850 y 480-520: face 100 against the deck edge's 35-49); the tactile strip about 4 times the deck (wv-platform-11-east
 * x 840-910 row 745: 111-149 against 35-39). The face pools are dropped for an even low fill `fill` of the faces' albedo in a light `keep`
 * of the way from the lamps' amber to white (the score's ask: L 10-20), and the tactile strip takes `tactile` of the strips' pool light (for
 * about 1.5-2 times the deck beside it, as by day); the coper keeps `edge`. */
/* Pass 5 (the p2-cmp score, LAND with one ask): on the open west end the fill drew thin glossy streaks along the faces, like polished metal
 * (wv-waverley-bridge-mound night x 330-1180 y 560-640, wv-north-bridge-side night x 0-640 y 500-600): the fill lit wave 35's painted pipe
 * run, whose map carries a bright highlight (R-wv1-b's pipe 60-120 against the face's 28-32). The fill keeps `pipeKeep` over the pipe's
 * band (WAVERLEY_W35_FACE.pipe, `pipeSoft` m eased), so the face reads as matte stone. */
export const WAVERLEY_W39_NIGHT={face:{fill:.07,keep:.5,pipeKeep:.2,pipeSoft:.025},strip:{soft:.3,core:.3,keep:.55,ring:[1.5,3] as const,edge:.4,tactile:.22}} as const;

const at=(p:string)=>`texture2D(uW39PoolMap,(${p}-uW39PoolRect.xy)*uW39PoolRect.zw).r`;
const inside=(uv:string)=>`step(0.0,${uv}.x)*step(${uv}.x,1.0)*step(0.0,${uv}.y)*step(${uv}.y,1.0)`;

/** GLSL after lights_fragment_end on the faces' night program (uniform uW39Level): an even low fill (WAVERLEY_W39_NIGHT.face). */
export function waverleyW39FaceNightGlsl():string{
 const F=WAVERLEY_W39_NIGHT.face,light=WAVERLEY_W38_NIGHT.lamp.map(k=>k+(1-k)*F.keep),P=WAVERLEY_W35_FACE.pipe,top=WAVERLEY_LEVELS.platform-P.at+P.r,low=WAVERLEY_LEVELS.platform-P.at-P.r;
 return `
// waverley-w39-face-night-begin (WAVERLEY_W39_NIGHT.face)
{
 float w39Y = (cameraPosition - vViewPosition * mat3(viewMatrix)).y;
 float w39Pipe = smoothstep(${f(low-F.pipeSoft)}, ${f(low+F.pipeSoft)}, w39Y) * (1.0 - smoothstep(${f(top-F.pipeSoft)}, ${f(top+F.pipeSoft)}, w39Y));
 totalEmissiveRadiance += uW39Level * ${f(F.fill)} * mix(1.0, ${f(F.pipeKeep)}, w39Pipe) * ${v3(light)} * diffuseColor.rgb;
}
// waverley-w39-face-night-end`;
}
/** GLSL after wave 34's edge night block on the coper's and tactile strip's night programs (uniforms as the faces'). */
export function waverleyW39StripNightGlsl(k=1):string{
 const S=WAVERLEY_W39_NIGHT.strip,light=WAVERLEY_W38_NIGHT.lamp.map(k=>k+(1-k)*S.keep);
 return `
// waverley-w39-strip-night-begin (WAVERLEY_W39_NIGHT.strip)
{
 vec2 w39Uv = (vStationLampWorld.xz - uW39PoolRect.xy) * uW39PoolRect.zw;
 vec2 w39P = vStationLampWorld.xz;
 float w39Pool = texture2D(uW39PoolMap, w39Uv).r;
${S.ring.map(r=>` w39Pool = max(w39Pool, max(max(${at(`(w39P + vec2(${f(r)}, 0.0))`)}, ${at(`(w39P - vec2(${f(r)}, 0.0))`)}), max(${at(`(w39P + vec2(0.0, ${f(r)}))`)}, ${at(`(w39P - vec2(0.0, ${f(r)}))`)})));`).join('\n')}
 w39Pool *= ${inside('w39Uv')};
 totalEmissiveRadiance += uW39Level * ${f(k)} * (${f(S.soft)} * w39Pool + ${f(S.core)} * w39Pool * w39Pool * w39Pool) * ${v3(light)} * diffuseColor.rgb;
}
// waverley-w39-strip-night-end`;
}
/** Wave 34's edge night block's closing mark, and the text with `add` put after it (unchanged when the mark is missing). */
export function afterW34EdgeNight(text:string,add:string):string{
 const mark='// waverley-w34-edge-night-end';
 return text.includes(mark)?text.replace(mark,()=>mark+add):text;
}

/** Wires item 3 into the faces' and the edge strips' programs, after dark only (`hasNight`); call after wave 34's edge night hook. */
export function w39PlatformsNight(scene:THREE.Object3D,level:{value:number},hasNight:()=>boolean,nightPrograms:THREE.Material[],undo:(()=>void)[],
 pools:{map:THREE.Texture;rect:THREE.Vector4}|undefined):void{
 if(!pools)return;
 for(const [name,glsl] of [['waverley-platform-faces',waverleyW39FaceNightGlsl],['waverley-platform-edges',()=>waverleyW39StripNightGlsl(WAVERLEY_W39_NIGHT.strip.edge)],['waverley-platform-tactile',()=>waverleyW39StripNightGlsl(WAVERLEY_W39_NIGHT.strip.tactile)]] as const){
  const m=(scene.getObjectByName(name) as THREE.Mesh|undefined)?.material as THREE.MeshLambertMaterial|undefined;
  if(!m?.isMeshLambertMaterial)continue;
  const before=m.onBeforeCompile,key=m.customProgramCacheKey,face=name==='waverley-platform-faces';
  m.onBeforeCompile=(shader,renderer)=>{
   before.call(m,shader,renderer);
   if(!hasNight())return;
   Object.assign(shader.uniforms,face?{uW39Level:level}:{uW39Level:level,uW39PoolMap:{value:pools.map},uW39PoolRect:{value:pools.rect}});
   shader.fragmentShader=shader.fragmentShader.replace('#include <common>',`#include <common>\nuniform float uW39Level;${face?'':'\nuniform sampler2D uW39PoolMap;\nuniform vec4 uW39PoolRect;'}`);
   shader.fragmentShader=face?shader.fragmentShader.replace('#include <lights_fragment_end>',`#include <lights_fragment_end>${glsl()}`):afterW34EdgeNight(shader.fragmentShader,glsl());
  };
  m.customProgramCacheKey=()=>key.call(m)+(hasNight()?'-w39-platforms-night':'');
  nightPrograms.push(m);
  m.needsUpdate=true;
  undo.push(()=>{m.onBeforeCompile=before;m.customProgramCacheKey=key;m.needsUpdate=true;});
 }
}
