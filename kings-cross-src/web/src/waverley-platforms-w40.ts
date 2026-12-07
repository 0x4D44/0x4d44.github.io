// Wave 40, platforms (S3; station baseline b3b73706 s1):
//  1. Day: "two Mound ramps are near-black slabs (wv-waverley-bridge-mound x 115-240 and x 705-830, y 630-672) where wv2-b shows pale
//     concrete": every ramp lifted to the photo's ramp-to-deck ratio (WAVERLEY_W40_RAMPS; the per-ramp tone in waverley-w39-platforms.ts).
//  2. Night: "the tactile strip and the yellow line lose their colour and read grey" (wv-platform-11-east night x 650-1000 y 470-800,
//     wv-platform-5-west night x 380-640 y 440-800): the strip keeps its own hue under the warm pools, a little above the deck beside it.
//  3. Night: "the far platform face is still near-black" (wv-platform-5-west night x 0-560 y 470-560): an even fill to a dark grey, below the deck.
// Shader and colour only: no triangles, no draws. Night blocks after dark only (the day programs untouched).
import * as THREE from 'three';
import {WAVERLEY_W37_DECK} from './waverley-w37-platforms.ts';
import {WAVERLEY_W38_NIGHT} from './waverley-w38-night.ts';
import {WAVERLEY_W39_NIGHT,WAVERLEY_W39_RAMPS} from './waverley-w39-platforms.ts';
import {WAVERLEY_LEVELS} from './waverley-mesh.ts';
import {WAVERLEY_W35_FACE} from './waverley-station-textures.ts';

const f=(x:number)=>x.toFixed(4),v3=(a:readonly number[])=>`vec3(${a.map(f).join(', ')})`;

/** Item 1. MEASURED in memory on R-wv2-b (from the Mound): the concrete ramps' luma 90-110 against the deck beside them 110-118, and the one
 *  asphalt-centred ramp about 87: ramp-to-deck 0.75-0.95 in luma. MEASURED on BASE b3b73706 (wv-waverley-bridge-mound): ramps 54, 68 and 103
 *  against the deck's 145 (0.37-0.71), and the sloping ramps catch about `slope` of the deck's light per unit albedo (103 against 145 at
 *  0.45 x 1.69 albedo). `luma`: the ramp-to-deck luma range wanted; the ramps' albedo against the deck's is wave 37's asphalt
 *  (WAVERLEY_W37_DECK.ramp.tone) times wave 39's per-ramp tone (WAVERLEY_W39_RAMPS.tone, set for this in wave 40). */
/* Pass 4 (the p1-cmp score: R-wv2-b read in the scorer's boxes puts every ramp at about 0.6-0.7 of the deck, deck 140-150 and ramp 90-100;
 * my earlier boxes caught the pale flank copers): `luma` [.74, .97] -> [.6, .72]; `slope` .63 -> .76, refit on own capture p3 (MEASURED: the
 * palest ramp 143 against 145 at 0.45 x about 2.85 albedo). */
/* Pass 5 (own capture p4, MEASURED: the ramps 87, 74, 77 against the deck's 145, 0.51-0.60, at tone [1, 1.3]): `slope` .76 -> .6, refit. */
/* Wave 43 pass 3 (the w43-ramps p1 score, the lead's ask, R-wv2-b re-read: concrete ends 0.75-1.0 of the deck, tarmac patches about 0.6):
 * `luma` [.6, .72] -> [.75, 1]. */
export const WAVERLEY_W40_RAMPS={luma:[.75,1] as const,slope:.6} as const;
/** The ramps' luma against the deck's at each end of the per-ramp tone (gamma 2.2 on the albedo ratio, times the slope's light). */
export function waverleyW40RampLuma():[number,number]{
 const k=WAVERLEY_W37_DECK.ramp.tone*WAVERLEY_W40_RAMPS.slope;
 return [WAVERLEY_W39_RAMPS.tone[0],WAVERLEY_W39_RAMPS.tone[1]].map(t=>Math.pow(k*t,1/2.2)) as [number,number];
}

/** Item 2. By day the strip is buff-yellow (MEASURED BASE wv-platform-5-west x 470-520 y 700-760: luma 225, hue 46 degrees, against the
 *  deck's 183, 1.23 times); after dark it reads 28 luma, hue 36, darker than the deck's 33-35 (hue 33). After the lamps' light is summed,
 *  the strip's light keeps its luma times `gain` but takes `keep` of the way to its own albedo's chroma (the lamp's amber divided out), its
 *  saturation scaled by `sat` about grey, so a buff and a yellow stay buff and yellow, about 1.3 times the lit deck, far below noon. ASSUMED. */
/* Pass 2 (own capture p1, MEASURED: hue 45-46 against BASE's 33-36, good; but wv-platform-11-east x 840-910 y 740-760 56 -> 109 against the
 * deck's 35, 3.1 times, and wv-platform-5-west x 470-520 28 -> 63 against 33-35): `gain` 2.4 -> 1.6. */
export const WAVERLEY_W40_TACTILE={gain:1.6,keep:.85,sat:1.25} as const;

/** Item 3. After dark the faces read 12 luma (p10 2) in wv-platform-5-west x 0-560 y 470-555 (MEASURED BASE), the deck above them 57: a
 *  further even fill `fill` of the faces' albedo (on wave 39's `fill`), in the same light, eased off wave 35's painted pipe (wave 39's
 *  pipeKeep: its highlight read as glossy streaks), for a dark grey about 25, half the deck. No pool map: an even fill. ASSUMED. */
/* Pass 2 (own capture p1, MEASURED wv-platform-5-west x 0-560 y 480-555: 12 -> 19, still near black against the deck's 61): `fill` .26 -> .55. */
/* Pass 3 (own capture p2, MEASURED: wv-platform-5-west 12 -> 26 against the deck's 61, good; but the fill lit the coursing map's pale mortar
 * beds and block tops (WAVERLEY_W35/W7, sRGB 100-163) into glossy streaks, wv-north-bridge-side night x 0-380 y 470-640 p90 25 -> 68, above
 * the dark deck there): the fill lights the albedo with its luma capped at `cap` (linear, about the courses' darker blocks), so no bed or
 * block top stands out, and `fill` .55 -> .35. */
/* Pass 4 (the p1-cmp score, HOLD on this item; the p2 and p3 captures alike, MEASURED by the scorer: a pale smeared band brightest just under
 * the coper lip and a streak along the pipe, above the deck: wv-roof-underside night x 640-1150 y 600-650 face 48 against the deck's 27,
 * wv-north-bridge-side x 0-380 y 560-610 30-48 against the ballast's 20-27; the score's ask: a flat low warm grey, about 15-25 luma, darker
 * in the top 0.15-0.2 m under the lip, nothing on the pipe): the fill no longer lights the map (whose pale beds, block tops and painted
 * pipe highlight made the streaks) but a flat warm grey `grey` (linear, ASSUMED, the courses' mean a shade darker) times `fill`; `top`
 * m under the deck it eases to `topKeep` over `soft` m (the coper's shadow); none on the pipe's band. */
/* Pass 5 (own capture p4, MEASURED wv-roof-underside night x 760-1100 y 590-650: the face flat and the lip band darker, good, but at 60-68
 * luma against the deck's 12-35; the night exposure lifts a low emission far more than assumed): `fill` .25 -> .016, for about 18. */
export const WAVERLEY_W40_FACE={fill:.016,grey:[.12,.11,.098] as const,top:.18,soft:.05,topKeep:.35,pipeKeep:0} as const;

const LUMA='vec3(0.2126, 0.7152, 0.0722)';
/** GLSL after wave 39's strip night block on the tactile strip's night program (uniform uW40Level). */
export function waverleyW40TactileNightGlsl():string{
 const T=WAVERLEY_W40_TACTILE;
 return `
// waverley-w40-tactile-night-begin (WAVERLEY_W40_TACTILE)
{
 vec3 w40Lit = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + totalEmissiveRadiance;
 float w40Al = max(dot(diffuseColor.rgb, ${LUMA}), 1e-4);
 vec3 w40Hue = max(mix(vec3(1.0), diffuseColor.rgb / w40Al, ${f(T.sat)}), vec3(0.0));
 vec3 w40Own = dot(w40Lit, ${LUMA}) * ${f(T.gain)} * w40Hue;
 vec3 w40Warm = w40Lit * ${f(T.gain)};
 vec3 w40Out = mix(w40Lit, mix(w40Warm, w40Own, ${f(T.keep)}), uW40Level);
 reflectedLight.directDiffuse = vec3(0.0);
 reflectedLight.indirectDiffuse = vec3(0.0);
 totalEmissiveRadiance = w40Out;
}
// waverley-w40-tactile-night-end`;
}
/** GLSL after wave 39's face night block on the faces' night program (uniform uW40Level). */
export function waverleyW40FaceNightGlsl():string{
 const F=WAVERLEY_W39_NIGHT.face,W=WAVERLEY_W40_FACE,light=WAVERLEY_W38_NIGHT.lamp.map(k=>k+(1-k)*F.keep),P=WAVERLEY_W35_FACE.pipe,top=WAVERLEY_LEVELS.platform-P.at+P.r,low=WAVERLEY_LEVELS.platform-P.at-P.r;
 return `
// waverley-w40-face-night-begin (WAVERLEY_W40_FACE)
{
 float w40Y = (cameraPosition - vViewPosition * mat3(viewMatrix)).y;
 float w40Pipe = smoothstep(${f(low-F.pipeSoft)}, ${f(low+F.pipeSoft)}, w40Y) * (1.0 - smoothstep(${f(top-F.pipeSoft)}, ${f(top+F.pipeSoft)}, w40Y));
 float w40Top = mix(1.0, ${f(W.topKeep)}, smoothstep(${f(WAVERLEY_LEVELS.platform-W.top-W.soft)}, ${f(WAVERLEY_LEVELS.platform-W.top)}, w40Y));
 totalEmissiveRadiance += uW40Level * ${f(W.fill)} * w40Top * mix(1.0, ${f(W.pipeKeep)}, w40Pipe) * ${v3(light)} * ${v3(W.grey)};
}
// waverley-w40-face-night-end`;
}
/** `text` with `add` put after `mark` (unchanged when the mark is missing). */
export function afterMark(text:string,mark:string,add:string):string{
 return text.includes(mark)?text.replace(mark,()=>mark+add):text;
}

/** Wires items 2 and 3 into the tactile strip's and the faces' night programs, after dark only; call after w39PlatformsNight. */
export function w40PlatformsNight(scene:THREE.Object3D,level:{value:number},hasNight:()=>boolean,nightPrograms:THREE.Material[],undo:(()=>void)[]):void{
 for(const [name,mark,glsl] of [['waverley-platform-faces','// waverley-w39-face-night-end',waverleyW40FaceNightGlsl],
  ['waverley-platform-tactile','// waverley-w39-strip-night-end',waverleyW40TactileNightGlsl]] as const){
  const m=(scene.getObjectByName(name) as THREE.Mesh|undefined)?.material as THREE.MeshLambertMaterial|undefined;
  if(!m?.isMeshLambertMaterial)continue;
  const before=m.onBeforeCompile,key=m.customProgramCacheKey;
  m.onBeforeCompile=(shader,renderer)=>{
   before.call(m,shader,renderer);
   if(!hasNight())return;
   shader.uniforms.uW40Level=level;
   shader.fragmentShader=afterMark(shader.fragmentShader.replace('#include <common>','#include <common>\nuniform float uW40Level;'),mark,glsl());
  };
  m.customProgramCacheKey=()=>key.call(m)+(hasNight()?'-w40-platforms-night':'');
  if(!nightPrograms.includes(m))nightPrograms.push(m);
  m.needsUpdate=true;
  undo.push(()=>{m.onBeforeCompile=before;m.customProgramCacheKey=key;m.needsUpdate=true;});
 }
}
