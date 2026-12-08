// Wave 53, platform faces at distance (S3; the W52 facesharp p3 score: "past roughly 40 m the face is a dark, nearly even brown band
// with faint coursing", wv-platform-5-west x 0-640 y 490-610, "keep the thin bed line visible beyond about 40 m, for example by fading it
// more slowly than the per-block tone"). The map's 1.2 cm bed line is ~2.5 texels at 213 a metre; once a screen pixel spans several of
// them the mips average it into the block. So, by day, each course bed is drawn again in the shader one screen pixel wide, keyed to the
// map's own depth (vMapUv.y x the tile's 1.2 m, as waverley-station.ts lays the map) and its screen-space slope: a dark line on the upper
// block's foot and a fainter lit arris on the lower block's top, faded in only where the map's own line is lost and out again before a
// course is under ~3 px tall (no moire). Shader only: no triangles, no draws.
import type * as THREE from 'three';
import {rng} from './materials.ts';
import {WAVERLEY_STATION_TEXTURES} from './waverley-station-textures.ts';

/** The course beds' depths under the coper (m: wave 6's .1 m shadow band, then .36 m courses; the top bed sits in the coper's shadow,
 *  the fourth under the ballast). `dark`, `lit` each line's strength at full cover (a share of the albedo off or on), `px` its width in
 *  screen pixels; `fade` metres a pixel spans up the face: `in` [from, to] where the map's own line is lost (one pixel over ~4-8 of its
 *  texels), `out` [from, to] where a course falls to ~5-3 px tall. ASSUMED, read off R-wv1-b / b2 (each course's foot a dark line, its
 *  top a lit edge) and the W52 p3 score's box. */
export const WAVERLEY_W53_FACEFAR={beds:[.46,.82] as const,dark:.55,lit:.32,px:1,fade:{in:[.01,.022] as const,out:[.12,.28] as const}} as const;
/* Pass 2 (own f1 capture, wv-platform-5-west x 200-520 y 480-540: the lines drawn but only +-8-12 levels on a face at ~25, so the far
 * band still read even; box gy 13.19 -> 13.37): the lit arris .16 -> .4 (on a dark face the lit edge, not the dark bed, carries the
 * course), the bed .5 -> .55, faded in from .012-.03 -> .01-.022 m a pixel and out from .075 -> .09, so the lines reach both nearer and
 * further down the face. ASSUMED. Pass 3 (own f2 capture: the face mean +5.1 / +6.7 over BASE by day in p5w / roof-underside):
 * lit .4 -> .32. */
/* Pass 4 (the w53 facefar p1 score, LAND: "the far face in wv-platform-5-west x 250-640 y 460-545 is still a near-uniform dark band; the
 * course lines need to hold out to about 60-80 m, thinning with distance, instead of fading once a course falls under about 3 px"):
 * the fade out .09-.12 -> .11-.22 m a pixel, so the lines thin from a 3.3 px course to nothing at 1.6 px. ASSUMED. Pass 5 (own f4 capture: the far box
 * x 250-640 y 460-545 gy 15.76 -> 16.09 only, the lines gone short of the far end): out .12-.28 (a 3 px course to 1.3 px). */

const f=(x:number)=>x.toFixed(4);
/** The day block, after wave 52's biased map sample, before three's colour chunk (cut from the night program by its w30 marks). */
export const waverleyW53FarGlsl=():string=>{const F=WAVERLEY_W53_FACEFAR,T=WAVERLEY_STATION_TEXTURES.coursing.tile[1];
 return `// waverley-w30-facefar-begin
#ifdef USE_MAP
{ float w53D = vMapUv.y * ${f(T)};
  float w53W = max(length(vec2(dFdx(w53D), dFdy(w53D))), 1e-5) * ${f(F.px)};
  float w53F = smoothstep(${f(F.fade.in[0])}, ${f(F.fade.in[1])}, w53W) * (1.0 - smoothstep(${f(F.fade.out[0])}, ${f(F.fade.out[1])}, w53W));
  float w53Dk = 0.0, w53Lt = 0.0;
${F.beds.map(b=>`  w53Dk = max(w53Dk, 1.0 - abs((w53D - ${f(b)}) / w53W + 0.5)); w53Lt = max(w53Lt, 1.0 - abs((w53D - ${f(b)}) / w53W - 0.5));\n`).join('')}  diffuseColor.rgb *= 1.0 + w53F * (${f(F.lit)} * clamp(w53Lt, 0.0, 1.0) - ${f(F.dark)} * clamp(w53Dk, 0.0, 1.0)); // wave 53: the beds at distance
}
#endif
// waverley-w30-facefar-end
`;};

/** Draw the beds again at distance on `m` by day (after addFaceSharpW52, so the block lands after its biased map sample). */
export function addFaceFarW53(m:THREE.MeshLambertMaterial):void{
 if(!m.userData.w30RoofSun)return;
 const before=m.onBeforeCompile,key=m.customProgramCacheKey();
 m.onBeforeCompile=(shader,renderer)=>{before.call(m,shader,renderer);shader.fragmentShader=shader.fragmentShader.replace('#include <color_fragment>',`${waverleyW53FarGlsl()}#include <color_fragment>`);};
 m.customProgramCacheKey=()=>key+'+waverley-w53-facefar';
}

/** 2 (the w53 facefar p1 score: "the bottom course in wv-platform-5-west x 0-300 y 545-575 still carries dark lengthwise smears; break
 *  them into stains that run down the face, as wv1-b shows"): wave 52's toe band (WAVERLEY_W52_FACESHARP.toe) eased (its alpha .5 -> .25)
 *  and the grime it carried painted as vertical stains instead, on their own stream (`seed`): one every `gap` [min, + spread] m along the
 *  face, `w` [min, + spread] m wide, alpha `a` [min, + spread] at its head, `rgb`; a share `down` running down from the bottom bed
 *  (`from` m under the coper) over `len` [min, + spread] m, the rest rising from the foot of the map (1.2 m) as splash. ASSUMED, R-wv1-b.
 *  The splash from the foot rises `rise` [min, + spread] m: under wave 47's drifts (.25-.55 of the map's 1.2 m, waverley-facetex-w47.test.ts:54),
 *  which are wider, lengthwise soot, not stains (pass 5: the rising stains took `len`, and the longer ones counted as drifts there).
 *  Pass 5 (own f4 capture: the stains read only at 3x; the face mean +2-4 over BASE): `a` .18-.40 -> .25-.50. */
export const WAVERLEY_W53_STAINS={seed:5353,rgb:'23,20,17',gap:[.14,.4] as const,w:[.025,.06] as const,a:[.25,.25] as const,down:.55,from:.83,
 len:[.1,.25] as const,rise:[.08,.18] as const} as const;
type Ctx=CanvasRenderingContext2D;
/** The coursing map's pass, after wave 52's (canvas rows run up the wall: depth d m under the coper is row h - d * mh). */
export function waverleyW53Stains(g:Ctx,w:number,h:number,mh:number,px:number):void{
 const S=WAVERLEY_W53_STAINS,r=rng(S.seed),foot=h-1.2*mh;
 for(let x=r()*S.gap[0]*px;x<w;x+=(S.gap[0]+r()*S.gap[1])*px){
  const sw=(S.w[0]+r()*S.w[1])*px,a=(S.a[0]+r()*S.a[1]).toFixed(3),l=r(),down=r()<S.down,len=(down?S.len[0]+l*S.len[1]:S.rise[0]+l*S.rise[1])*mh;
  const y0=down?h-S.from*mh:foot,y1=down?y0-len:foot+len,d=g.createLinearGradient(0,y0,0,y1);
  d.addColorStop(0,`rgba(${S.rgb},${a})`);d.addColorStop(1,`rgba(${S.rgb},0)`);g.fillStyle=d;g.fillRect(x,Math.min(y0,y1),sw,Math.abs(y1-y0));}
}
