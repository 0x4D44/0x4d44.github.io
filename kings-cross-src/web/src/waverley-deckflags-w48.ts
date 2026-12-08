// Wave 48, platform deck flags (S3; both station baselines f3d31027: "the deck flags are a very even pale grey under the roof",
// wv-platform-5-west x 560-1280 y 470-800; R-wv1-b's surface varies in tone, worn and stained flags among clean ones).
// Each flag of the paving map (WAVERLEY_STATION_TEXTURES.flags: 1.2 x 0.4 m, rows shifted a third) takes a tone that drifts smoothly
// across the deck in groups of flags, plus a small tone of its own, so neighbours differ a little and the deck reads as laid flags of
// varied age, not a printed grid of light and dark (wave 26's per-flag .11 read as a patchwork; wave 45: never independent per small
// element). A few flags are stained, darkest toward one end and fading across the flag, a shade browner; each flag's rim a little darker
// than its middle (dirt worked into the arrises, the middle trodden clean). Faded out where a flag's short side covers few pixels, so
// far paving stays even (fine patterns at distance read as noise). On the level deck only, day and night alike (the surface's own colour).
// Item 2 (the w47-facetex p2 score: "long horizontal light streaks still run along the faces at mid distance ... add vertical soot and
// weathering streaks, darker toward the foot, as wv1-b shows", wv-platform-5-west x 0-560 y 480-600): narrow soot streaks painted up the
// coursing map from the foot, darkest at the foot and fading upward, on their own random stream (wave 47 lesson: a new draw on the
// map's shared stream reshuffles every later draw and can tip waverley-faces-w46.test.ts:60).
// Shader and texture only: no triangles, no draws.
import type * as THREE from 'three';
import {rng} from './materials.ts';
import {WAVERLEY_W43_TILT} from './waverley-ramps-w43.ts';
import {waverleyW49DeckWearGlsl} from './waverley-deckwear-w49.ts';

/** ASSUMED, read off R-wv1-b and R-wv1-b2 (in memory). Linear factors on the paving's albedo.
 *  `group`: a tone field over the flags' indices, `size` [along, across] flags a cell, +- `amp` (the value noise, which mostly sits near
 *  its middle, stretched by `spread` and clamped, so the field reaches its range); `own`: each flag's own +- `amp`.
 *  Pass 2 (own capture d1, MEASURED wv-platform-5-west x 560-1280 y 500-800 HEAD - BASE: p5/p95 -7/+6 luma, unseen at 1x): group amp
 *  .09 -> .12 with the stretch, own .045 -> .05, stains .1 -> .12 of the flags at .15-.28, rims .06 -> .08.
 *  `stain`: `share` of the flags stained from `dark[0]` to `dark[1]` at their darker end, fading to `keep` of it at the other, `warm` browner.
 *  `rim`: the rim `dark` darker over the outer `band` of the flag's half-width across (7 cm; the same in metres along), soft, gone where
 *  that band covers under `px[0]` pixels (full by `px[1]`), so it never beads into a drawn grid.
 *  `fade`: the flag terms fade out where a flag's shorter side on screen covers fewer than 1/fade[0] .. 1/fade[1] pixels.
 *  `lift`: the whole term's mean held at the paving's (the stains' average darkening given back).
 *  Pass 3 (the w48-deckflags p1 HOLD score: "the tone and stain patches have hard diagonal edges, cut into triangles and rhombi across
 *  the joints", wv-platform-signal x 380-1000 y 540-700, wv-platform-5-west x 687-783 y 598-703): the cells were keyed on the map's UV,
 *  which is world metres (waverley-mesh.ts fillSurface), so they lay square to world x and z, skew to the platforms, and crossed the
 *  joints wave 42 draws in the track edge's frame. Now keyed in that frame (`flag` [along, across] m; the edge's angle held to `turn`
 *  degree steps, wave 42's), so each cell is a whole flag between those joints; the stains softer (`dark` .15-.28 -> .08-.15, `keep`
 *  .25 -> .45, `warm` .04 -> .025) and the tone gentler (group .12 -> .1, own .05 -> .04; R-wv1-b is pale and only gently uneven).
 *  Pass 4 (own capture d3, MEASURED wv-platform-5-west x 560-1280 y 470-800 HEAD - BASE mean -1.9 luma, the view 123.9 -> 123.4: the
 *  rims and stains darken on average): `lift` .012 -> .035. */
export const WAVERLEY_W48_DECKFLAGS={group:{size:[2.5,4] as const,amp:.1,spread:3},own:{amp:.04},stain:{share:.12,dark:[.08,.15] as const,keep:.45,warm:.025},
 rim:{dark:.07,band:.35,px:[1,2.5] as const},fade:[.12,.3] as const,lift:.035,flag:[1.2,.4] as const,turn:.5} as const;

const f=(x:number)=>x.toFixed(4);

/** GLSL: the deck's per-flag tone, stains and rims (WAVERLEY_W48_DECKFLAGS). Uses the flag-wear block's flagWearHash and flagWearNoise. */
export function waverleyW48DeckFlagsGlsl():string{
 const D=WAVERLEY_W48_DECKFLAGS,G=D.group,S=D.stain;
 return `// waverley-w48-deckflags-begin (WAVERLEY_W48_DECKFLAGS)
{
 vec3 w48Up = normalize((viewMatrix * vec4(0.0, 1.0, 0.0, 0.0)).xyz);
 float w48Level = 1.0 - smoothstep(${f(WAVERLEY_W43_TILT[0])}, ${f(WAVERLEY_W43_TILT[1])}, 1.0 - dot(normalize(vNormal), w48Up)); // the level deck, not the end ramps
 // the flags in the nearest track edge's frame (as wave 42's repairs and joints: along its run, the run's angle held to steps, and
 // across it by the distance to it), so a flag's cell lies square to the platform and its 0.4 m rows on wave 42's long joints
 vec2 w48W = (cameraPosition - vViewPosition * mat3(viewMatrix)).xz;
 float w48A = atan(waverleyW42EdgeDir.y, waverleyW42EdgeDir.x);
 w48A = mod(w48A + 1.5707963, 3.1415927) - 1.5707963;
 w48A = floor(w48A / ${f(D.turn*Math.PI/180)} + 0.5) * ${f(D.turn*Math.PI/180)};
 vec2 w48Uv = vec2(dot(w48W, vec2(cos(w48A), sin(w48A))) / ${f(D.flag[0])}, waverleyW42CoperD / ${f(D.flag[1])}); // a flag a unit
 vec2 w48Fw = max(fwidth(w48Uv), vec2(1e-5)); // a flag's share of a pixel, along and across
 float w48Px = max(w48Fw.x, w48Fw.y);
 float w48Near = w48Level * step(waverleyW42CoperD, 100.0) * (1.0 - smoothstep(${f(D.fade[0])}, ${f(D.fade[1])}, w48Px));
 if (w48Near > 0.0) {
  float w48Row = floor(w48Uv.y);
  float w48Shift = mod(w48Row, 3.0) / 3.0; // a third bond
  float w48Col = floor(w48Uv.x - w48Shift);
  vec2 w48F = vec2(fract(w48Uv.x - w48Shift), fract(w48Uv.y)); // within the flag, 0..1 each way
  vec2 w48C = vec2(w48Col + 0.5 + w48Shift, w48Row + 0.5); // the flag's centre, in flags
  float w48H = flagWearHash(vec2(w48Col, w48Row) + vec2(17.3, 61.9));
  float w48N1 = flagWearNoise(w48C / vec2(${f(G.size[0])}, ${f(G.size[1])}) + 5.1); // the coarse octave (wave 49 holds it)
  float w48G = clamp((0.65 * w48N1 + 0.35 * flagWearNoise(w48C / vec2(${f(G.size[0]*.45)}, ${f(G.size[1]*.45)}) + 33.7) - 0.5) * ${f(G.spread)}, -1.0, 1.0);
  float w48K = 1.0 + ${f(D.lift)} + ${f(G.amp)} * w48G + ${f(D.own.amp)} * (fract(w48H * 71.3) - 0.5) * 2.0;
  // a few stained flags, darkest toward one end
  float w48S = step(${f(1-S.share)}, fract(w48H * 13.7));
  float w48End = fract(w48H * 5.9) < 0.5 ? w48F.x : 1.0 - w48F.x;
  float w48Sd = mix(${f(S.dark[0])}, ${f(S.dark[1])}, fract(w48H * 29.3)) * mix(${f(S.keep)}, 1.0, smoothstep(0.0, 1.0, w48End));
  float w48Sf = 1.0 - w48S * w48Sd;
  w48K *= w48Sf;
  // each flag's rim a little darker than its trodden middle
  vec2 w48E = 1.0 - abs(w48F - 0.5) * 2.0; // 0 at the rim, 1 in the middle
  float w48Rim = 1.0 - smoothstep(0.0, ${f(D.rim.band)}, min(w48E.x * 3.0, w48E.y)); // the along-axis band scaled to the 1.2 m length
  float w48RimNear = smoothstep(${f(D.rim.px[0])}, ${f(D.rim.px[1])}, min(${f(D.rim.band*.5)} / w48Fw.y, ${f(D.rim.band*.5/3)} / w48Fw.x)); // the band's pixels: none under rim.px[0]
  float w48Rk = 1.0 - ${f(D.rim.dark)} * w48Rim * w48RimNear * (0.5 + 0.5 * fract(w48H * 47.1));
  vec3 w48Tint = mix(vec3(1.0), vec3(1.0 + ${f(S.warm)}, 1.0, 1.0 - ${f(S.warm)}), w48S);
  vec3 w48T = w48K * w48Tint; // the tone and stains (wave 49 scales them by the flag's size on screen; the rims kept)
${waverleyW49DeckWearGlsl(D)}
  diffuseColor.rgb *= mix(vec3(1.0), w48T * w48Rk, w48Near);
 }
}
// waverley-w48-deckflags-end`;
}

/** Wires the block into the paving's program, after wave 42's deck block. */
export function addW48DeckFlags(material:THREE.MeshLambertMaterial):void{
 const before=material.onBeforeCompile,key=material.customProgramCacheKey();
 material.onBeforeCompile=(shader,renderer)=>{
  before.call(material,shader,renderer);
  shader.fragmentShader=shader.fragmentShader.replace('#include <emissivemap_fragment>',`${waverleyW48DeckFlagsGlsl()}
#include <emissivemap_fragment>`);
 };
 material.customProgramCacheKey=()=>key+'+waverley-w48-deckflags';
}

/** Item 2 (ASSUMED, read off R-wv1-b's near face). `n` streaks a 14.4 m tile, `seed` their own stream, `width` [min, spread] m, `reach`
 *  [min, spread] of the map's height up from the foot. Pass 3 (the p1 score: "invisible at 1x in wv-platform-signal x 580-1000 y 380-440
 *  and the Mound view"): alpha .12-.28 -> .4-.6 and width .04-.16 -> .07-.21 m, so they stand out of the foot's soot. Pass 4 (own
 *  capture d3, MEASURED wv-platform-signal x 580-1280 y 380-560 HEAD - BASE p2 -4 luma: the foot is already near black, so a streak
 *  only reads where it climbs into the mid courses): `mid` of the foot's alpha held at half height, the reach .75-1.0 of the map,
 *  alpha .45-.65, width .08-.24 m, and fewer (`n` 34 -> 22) so the face's mean falls less. (the gradient's length; it fades out well below that, so a streak reads in the
 *  lower half; kept over the wave-47 drifts' .25-.55, which waverley-facetex-w47.test.ts:54 picks out by that height), `alpha` [min, spread] at the foot (fading to none at the top), `rgb` the soot. */
export const WAVERLEY_W48_STREAKS={n:22,seed:4848,width:[.08,.16] as const,reach:[.75,.25] as const,alpha:[.45,.2] as const,mid:.75,rgb:'20,18,16'} as const;

type Ctx=CanvasRenderingContext2D;
/** Paints item 2 on the coursing map (`px` pixels a metre along; canvas row 0 is the face's foot). */
export function waverleyW48SootStreaks(g:Ctx,w:number,h:number,px:number):void{
 const S=WAVERLEY_W48_STREAKS,random=rng(S.seed);
 for(let k=0;k<S.n;k++){const x=random()*w,sw=Math.max(2,(S.width[0]+random()*S.width[1])*px),len=h*(S.reach[0]+random()*S.reach[1]),a=S.alpha[0]+random()*S.alpha[1];
  const d=g.createLinearGradient(0,0,0,len);d.addColorStop(0,`rgba(${S.rgb},${a.toFixed(2)})`);d.addColorStop(.5,`rgba(${S.rgb},${(a*S.mid).toFixed(2)})`);d.addColorStop(1,`rgba(${S.rgb},0)`);g.fillStyle=d;
  for(const o of [0,-w,w])g.fillRect(x+o,0,sw,len);}
}
