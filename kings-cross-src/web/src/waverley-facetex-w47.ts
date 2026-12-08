// Wave 47, platform face texture (S3; both station baselines 8095ac11: "the face texture is streaky, smeared horizontally, and warmer
// tan than b's dark grey-brown, grimy stone; its joints blur at mid distance", wv-platform-5-west x 0-560 y 480-600).
// The coursing map (waverley-station-textures.ts `coursing`) keeps wave 46's blocks, courses, pipe and lip shadow; three things change:
//  - the stone greyer: a block's green and blue nearer its red, and the mortar a neutral pale grey, not a buff;
//  - each perpend shaded, so the vertical joints hold against the blocks where the face is seen at a slant;
//  - the map sampled with up to 16x anisotropic filtering (three clamps it to the GPU's limit), not 8x, so the face seen along its length
//    keeps twice the detail along it before the mip blurs it into horizontal streaks.
// Texture, sampler and one day-only shader line: no triangles, no draws.
import type * as THREE from 'three';

/** MEASURED in memory, R-wv1-b's shaded left platform face (x 0-500 y 800-930): median rgb 32,30,28, hue 30 deg, saturation 0.07-0.12.
 *  MEASURED on BASE 8095ac11 (day): wv-platform-5-west x 0-560 y 460-580 median 48-51,44-46,34-38, hue 37-43, saturation 0.25-0.29;
 *  wv-platform-11-east x 830-1280 y 480-680 58,51,43, saturation 0.26. The lights add warmth of their own, so the map goes near neutral.
 *  `green`, `blue` a block's green and blue as a share of its red (wave 46's .94 and .86); `mortar` the bed and perpend fill (was
 *  #a39a88, saturation .17); `perp` the shade in each perpend (rgb, alpha); `anisotropy` the map's sampler (was 8). ASSUMED, set from
 *  those numbers. */
export const WAVERLEY_W47_FACETEX={green:.94,blue:.86,lift:1.04,mortar:'#a29f99',perp:{rgb:'28,27,26',alpha:.3},anisotropy:16,
 tint:[.9,1,1.3] as readonly [number,number,number],neighbour:.6,drift:{n:18,len:[.8,2] as const}} as const;
/* Pass 1b (own capture f1, MEASURED: the greyer map moved wv-platform-5-west x 0-200 y 500-580 only 51,46,38 -> 51,46,41 and the boxes
 * further along not at all: the face is mostly the soot, lip shadow and pipe painted over the blocks, and the light on a face in shade is
 * itself warm, about b/r .83). `tint` the face material's colour (linear rgb), cooling everything the map holds at once: sRGB green x1.035
 * and blue x1.12 against red, so the rendered b/r ~.77 -> ~.86 and g/r ~.90 -> ~.94 (R-wv1-b .875, .94), red lowered so the linear luma
 * (.2126 r + .7152 g + .0722 b) stays 1.0. ASSUMED, set from those numbers. */
/* Pass 1c (own capture f2, MEASURED day medians: wv-platform-5-west x 0-200 y 500-580 51,46,41 -> 50,46,43, saturation .20 -> .14; but
 * wv-platform-signal x 1000-1200 y 560-610 24,21,18 -> 22,21,23, a blue-violet foot, where the lowest course's map already ran blue over
 * red): `blue` .965 -> .93, so the foot comes back to about neutral and the top courses keep a little warmth. */
/* Pass 2 (the w47-facetex p1 HOLD score, wv-platform-signal x 900-1269 y 560-637, the sooted foot's dark pixels BASE 20.8,17.8,15.5 ->
 * HEAD 19.0,17.9,18.6: "a slate-violet cast where the face is lit mostly by skylight"): the map's hue back to wave 46's (`green` .94, `blue`
 * .86), so only the material tint cools the face: on BASE's foot that is about sRGB red x.97, blue x1.08, i.e. 20.1,17.8,16.7, blue under
 * green. `lift` the blocks x1.04 (the day floor, wv-platform-11-east x 1000-1200 y 560-610 p50 24.0 against 24, had no margin).
 * The smear (the same score: "long horizontal value runs, wv-platform-5-west x 0-560 y 480-600, wv-platform-11-east x 830-1100 y 490-560"):
 * a block's tone drawn from the half of the range away from its neighbour's (`neighbour` the share of the range it may draw from, so
 * it overlaps the middle and never strictly alternates); the soot drifts block-sized, `drift.n` of `len` [min, spread] m a tile, not six
 * of 3-9 m (the same total length); the perpend shade .42 -> .5. ASSUMED. */
/* Wave 51 (waverley-facefix-w51.ts; both station baselines 53eef0fc: "sharp short vertical ticks", wv-platform-11-east x 900-1280
 * y 480-660): the perpend shade .5 -> .3, so a perpend sits near the bed joints' tone rather than a dark tick. */
/** A block's tone in 0..1 from `r` in 0..1, drawn from the part of the range away from the previous block's tone `prev`. */
export function waverleyW47Tone(prev:number,r:number):number{const n=WAVERLEY_W47_FACETEX.neighbour;return prev>=.5?r*n:1-n+r*n;}
/* Pass 2b (own capture p2, MEASURED, dark pixels (mean < 40) of wv-platform-signal x 900-1269 y 560-637: BASE 20.8,17.8,15.5, p2 HEAD
 * 20.4,18.5,18.7 with the map's hue back: the material tint still turned the foot violet, because at the foot's level sRGB is near linear,
 * so a linear x1.19 is a sRGB x1.19 there, not the x1.08 of the midtones; and that foot is lit by the sky, already cool). The tint now
 * falls on the sun's light only (`tint`, linear rgb, luma 1.0): the warm direct light on a sunlit face is cooled, the skylit shade and
 * its soot keep BASE's warm grey-brown. Day only: marked as a wave-30 day block, which waverley-night.ts cuts from the night program
 * (WAVERLEY_W30_DAY_BLOCK), so the night program's text is unchanged. ASSUMED, set from those numbers. */
/** The day block: the face's direct light times `tint`. */
export const waverleyW47FaceSunGlsl=():string=>{const [r,g,b]=WAVERLEY_W47_FACETEX.tint;
 return `// waverley-w30-facetex-begin\nreflectedLight.directDiffuse *= vec3(${r.toFixed(3)}, ${g.toFixed(3)}, ${b.toFixed(3)}); // wave 47: the sun on the faces cooled\n// waverley-w30-facetex-end\n`;};
/** Cool `m`'s direct light by day (only where the roof's sun is on it: its day blocks are the ones the night program cuts). */
export function addFaceSunW47(m:THREE.MeshLambertMaterial):void{
 if(!m.userData.w30RoofSun)return;
 const before=m.onBeforeCompile,key=m.customProgramCacheKey();
 m.onBeforeCompile=(shader,renderer)=>{before.call(m,shader,renderer);shader.fragmentShader=shader.fragmentShader.replace('#include <lights_fragment_end>',`#include <lights_fragment_end>\n${waverleyW47FaceSunGlsl()}`);};
 m.customProgramCacheKey=()=>key+'+waverley-w47-facetex';
}
