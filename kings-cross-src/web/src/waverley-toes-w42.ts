// Wave 42, platform toes and deck (S3; station baselines e20b453b s1 and s2):
//  1. s1: "the toes are now knife-thin wedges, sharper and longer than wv2-b's" (wv-waverley-bridge-mound x 60-150 y 640-710, x 680-760
//     y 650-712): each foot drawn in less, so the toe ends blunt; the runs (wave 41's grades) unchanged.
//  2. s2: "the deck is uniform, with no patching or wear" (wv-platform-signal x 400-1280 y 500-800): squared patch repairs, a trodden band
//     along the walking line and stained joints, on the level deck in the near and middle field.
// Geometry (item 1: the same quads, no triangles, no draws) and shader (item 2: the paving's program, day and night alike).
import * as THREE from 'three';
import {WAVERLEY_W43_TILT} from './waverley-ramps-w43.ts';
import {waverleyW50RepairGlsl} from './waverley-deckfix-w50.ts';// wave 50: the dark repairs graded across (one call line)

/** Item 1. `taper`: each ramp foot corner drawn in along the end edge by at least this share of the head's half width (wave 41's
 *  WAVERLEY_W41_RAMPS.taper .55 left the foot about 0.45 of the head, a knife-thin wedge from the Mound). R-wv2-b (read in memory,
 *  ASSUMED from the photo's proportions): the ends finish square and near the head's width, drawn in by about a quarter. Track
 *  clearance (WAVERLEY_STRUCTURE rampTrack) still draws a foot in further where it must. ASSUMED. */
export const WAVERLEY_W42_TOES={taper:.25} as const;

/** Item 2, the deck (ASSUMED tones, read off R-wv1-b and b2: the flags carry darker squared repairs and a few paler newer ones, a
 *  darker trodden band inboard of the guidance line and dirt lodged in some long joints). World metres, x along the flags (1.2 m),
 *  z across them (0.4 m rows; WAVERLEY_STATION_TEXTURES.flags).
 *  `patch`: one repair in a `share` of `cell` m cells, `size` [min, max] m along and across (snapped to `snap` m), `dark` of them
 *  `darkTone` [min, max] times the paving and `warm` browner, the rest `paleTone` (newer concrete); a cut seam round each, `seam` times
 *  darker over `seamW` m or 1.2 px, whichever wider. `walk`: a band `band` m in from the track edge (soft from band[0], full band[1] to
 *  band[2], gone by band[3]) `dark` darker, broken along it from `low` by noise `size` m across. `joint`: `share` of the long joints
 *  (between 0.4 m rows) stained where noise `size` m across along them passes `on`, `dark` darker over `w` m or 1.2 px. Every term on
 *  the level deck only (not the end ramps) and gone where a pixel's footprint passes `far` m (fine patterns at distance read as noise). */
/* Pass 2 (own capture toes1, wv-platform-signal: the repairs' fills 1-3 levels off the deck, only their seams read, as drawn lines, and
 * square to the world, not the platform, so their sides ran across its perspective; the far fade cut them off at y 570, about 20 m out;
 * no stained joint in frame): repairs and joints laid in the nearest track edge's frame (along its run, its run's angle held to
 * `turn` degree steps so an island's two edges share one; across, the distance to it), the fills `darkTone` [.84, .9] -> [.8, .86] and
 * `paleTone` [1.05, 1.08] -> [1.07, 1.1], the seam .18 -> .07, `far` [.05, .12] -> [.1, .22], the joints `share` .3 -> .45 and `w`
 * .012 -> .02; repairs only `inboard` m or more from the edge (behind the coper and tactile strip). */
export const WAVERLEY_W42_DECK={
 patch:{cell:[5.4,3.6] as const,share:.42,size:[[1.2,3.0],[.8,2.0]] as const,snap:.4,dark:.7,darkTone:[.8,.86] as const,warm:.035,paleTone:[1.07,1.1] as const,seam:.07,seamW:.015,inboard:.9},
 walk:{band:[2.9,3.4,4.6,5.4] as const,dark:.07,low:.4,size:3.1},
 joint:{share:.45,size:2.4,on:.5,dark:.14,w:.02,pitch:.4},
 far:[.1,.22] as const,turn:.5,
} as const;

const f=(x:number)=>x.toFixed(4);

/** GLSL: the deck's repairs, trodden band and stained joints (WAVERLEY_W42_DECK). Uses the flag-wear block's `waverleyW42CoperD` and
 *  `waverleyW42EdgeDir` (the nearest track edge's distance and run; 1e9 where there are no edges, and then nothing is laid). */
export function waverleyW42DeckGlsl():string{
 const D=WAVERLEY_W42_DECK,P=D.patch,K=D.walk,J=D.joint,turn=D.turn*Math.PI/180;
 return `// waverley-w42-deck-begin (WAVERLEY_W42_DECK)
{
 vec2 w42W = (cameraPosition - vViewPosition * mat3(viewMatrix)).xz;
 vec2 w42Fw = max(fwidth(w42W), vec2(1e-5));
 float w42Px = max(w42Fw.x, w42Fw.y);
 vec3 w42Up = normalize((viewMatrix * vec4(0.0, 1.0, 0.0, 0.0)).xyz);
 float w42Level = 1.0 - smoothstep(${f(WAVERLEY_W43_TILT[0])}, ${f(WAVERLEY_W43_TILT[1])}, 1.0 - dot(normalize(vNormal), w42Up)); // the level deck, not the end ramps (wave 43: the shared gate, so 1:24 ramps count)
 float w42Near = w42Level * (1.0 - smoothstep(${f(D.far[0])}, ${f(D.far[1])}, w42Px)) * step(waverleyW42CoperD, 100.0);
 if (w42Near > 0.0) {
  // the nearest edge's frame: along its run (angle held to steps), across it by the distance to it
  vec2 w42Dir = waverleyW42EdgeDir;
  float w42A = atan(w42Dir.y, w42Dir.x);
  w42A = mod(w42A + 1.5707963, 3.1415927) - 1.5707963;
  w42A = floor(w42A / ${f(turn)} + 0.5) * ${f(turn)};
  vec2 w42P = vec2(dot(w42W, vec2(cos(w42A), sin(w42A))), waverleyW42CoperD);
  float w42PxA = max(length(fwidth(w42P)), 1e-4);
  float w42K = 1.0;
  vec3 w42Tint = vec3(1.0);
  // squared repairs, one in some cells, behind the coper and tactile strip
  vec2 w42Cell = vec2(${f(P.cell[0])}, ${f(P.cell[1])});
  vec2 w42Ci = floor((w42P - vec2(0.0, ${f(P.inboard)})) / w42Cell);
  float w42H = fract(sin(dot(w42Ci, vec2(37.17, 211.3))) * 43758.5453);
  if (w42H < ${f(P.share)}) {
   float w42H2 = fract(w42H * 71.37), w42H3 = fract(w42H * 13.91), w42H4 = fract(w42H * 5.13), w42H5 = fract(w42H * 29.7);
   vec2 w42Sz = floor(vec2(mix(${f(P.size[0][0])}, ${f(P.size[0][1])}, w42H2), mix(${f(P.size[1][0])}, ${f(P.size[1][1])}, w42H3)) / ${f(P.snap)} + 0.5) * ${f(P.snap)};
   vec2 w42Lo = vec2(0.0, ${f(P.inboard)}) + w42Ci * w42Cell + floor((w42Cell - w42Sz) * vec2(w42H4, w42H5) / ${f(P.snap)}) * ${f(P.snap)};
   vec2 w42Q = abs(w42P - (w42Lo + 0.5 * w42Sz)) - 0.5 * w42Sz;
   float w42D = max(w42Q.x, w42Q.y); // < 0 inside
   float w42In = 1.0 - smoothstep(-0.5 * w42PxA, 0.5 * w42PxA, w42D);
   float w42SeamW = max(${f(P.seamW)}, w42PxA);
   float w42Seam = 1.0 - smoothstep(0.5 * w42SeamW, 0.5 * w42SeamW + w42PxA, abs(w42D));
   bool w42Dark = fract(w42H * 97.1) < ${f(P.dark)};
   float w42T = w42Dark ? mix(${f(P.darkTone[0])}, ${f(P.darkTone[1])}, fract(w42H * 41.3)) : mix(${f(P.paleTone[0])}, ${f(P.paleTone[1])}, fract(w42H * 41.3));
${waverleyW50RepairGlsl()}
   w42K *= mix(1.0, w42T, w42In) * (1.0 - ${f(P.seam)} * w42Seam);
   if (w42Dark) w42Tint = mix(vec3(1.0), vec3(1.0 + ${f(P.warm)}, 1.0, 1.0 - ${f(P.warm)}), w42In);
  }
  // the trodden band inboard of the guidance line, broken along it
  float w42Walk = smoothstep(${f(K.band[0])}, ${f(K.band[1])}, w42P.y) * (1.0 - smoothstep(${f(K.band[2])}, ${f(K.band[3])}, w42P.y));
  w42Walk *= mix(${f(K.low)}, 1.0, flagWearNoise(w42W / ${f(K.size)} + 19.3));
  w42K *= 1.0 - ${f(K.dark)} * w42Walk;
  // dirt lodged in some long joints (every \`pitch\` m across), broken along them
  {
   float w42Row = w42P.y / ${f(J.pitch)};
   float w42Ri = floor(w42Row + 0.5);
   float w42RowPx = max(fwidth(w42Row), 1e-5);
   float w42Rd = abs(w42Row - w42Ri) / w42RowPx; // pixels to the nearest long joint
   float w42Jw = max(${f(J.w/J.pitch)} / w42RowPx, 1.2);
   float w42Line = 1.0 - smoothstep(0.5 * w42Jw, 0.5 * w42Jw + 1.0, w42Rd);
   float w42Rh = fract(sin(w42Ri * 78.233 + 4.1) * 43758.5453);
   float w42On = step(w42Rh, ${f(J.share)}) * smoothstep(${f(J.on)}, ${f(J.on+.12)}, flagWearNoise(vec2(w42P.x / ${f(J.size)}, w42Ri * 3.7)));
   w42K *= 1.0 - ${f(J.dark)} * w42Line * w42On * step(${f(P.inboard)}, w42P.y);
  }
  diffuseColor.rgb *= mix(vec3(1.0), w42K * w42Tint, w42Near);
 }
}
// waverley-w42-deck-end`;
}

/** Wires item 2 into the paving's program (after waves 37 and 39's deck blocks). */
export function addW42Deck(material:THREE.MeshLambertMaterial):void{
 const before=material.onBeforeCompile,key=material.customProgramCacheKey();
 material.onBeforeCompile=(shader,renderer)=>{
  before.call(material,shader,renderer);
  shader.fragmentShader=shader.fragmentShader.replace('#include <emissivemap_fragment>',`${waverleyW42DeckGlsl()}
#include <emissivemap_fragment>`);
 };
 material.customProgramCacheKey=()=>key+'+waverley-w42-deck';
}
