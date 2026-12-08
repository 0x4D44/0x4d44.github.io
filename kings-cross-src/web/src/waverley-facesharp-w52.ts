// Wave 52, platform faces read at distance (S3; both station baselines 18d8ca11: "in a 2x crop the face is a soft, low-resolution
// texture smeared along its length; the paler, wider joints barely register as coursing", wv-platform-11-east x 760-1280 y 480-660,
// wv-platform-5-west x 0-560 y 480-620; the w51-facefix p3 score: "the joints show only within about 30 m of the eye ... they need more
// contrast against the block (a lit top edge on each bed) and must survive mipmapping"; "the grime should be cut much further").
// 1. The coursing map (waverley-station-textures.ts `coursing`), after wave 51's joints, before the pipe and the coper's lip shadow:
//    - each block evened: a tone half way between its own and its course's mean laid over it at `even`, so the grime inside the blocks
//      (soot blots, drifts, drips, streaks: the lengthwise runs once the map is seen along the face) and the block-to-block patchwork
//      fall by that share; the grime kept as a band at the toe instead (`toe`);
//    - each course lit along its top and shaded along its foot over `lit.h` and `foot.h` m: a relief as broad as a fifth of the course,
//      so it survives the mip levels a face seen at a slant is sampled from (the 0.05 m joint is ~1 texel by the third level, the bands
//      ~2-3), the amplitude each block's own (`vary`, its own stream).
// 2. The shade (a wave-30 day block after wave 51's floor): where the floor holds the light up (in the roof's sun shadows the face's
//    light sits under the floor, so the floor's near-flat albedo term ate the map), the map's contrast laid back at `gamma`, weighted by
//    the floor's share of the light, `mid` the map's mean albedo so the shade's mean is kept.
// Texture and shader only: no triangles, no draws.
import type * as THREE from 'three';
import {rng} from './materials.ts';
import {WAVERLEY_W51_FLOOR} from './waverley-facefix-w51.ts';

type Ctx=CanvasRenderingContext2D;
type Block=readonly [number,number,number,number,number];

/** ASSUMED, read off R-wv1-b / b2's coursed face (in memory: each course's top edge catches the light, its foot sits in the shadow of
 *  the bed above; the grime heaviest at the toe). `even` the share an evened tone is laid over each block (`pull` its share of the
 *  course mean); `lit`, `foot` the relief bands (rgb, alpha at the edge, height m); `vary` [min, max] a block's share of them (`seed`);
 *  `toe` the grime band at the foot (rgb, alpha, height m). */
export const WAVERLEY_W52_FACESHARP={even:.75,lit:{rgb:'238,228,208',alpha:.18,h:.01},foot:{rgb:'16,14,12',alpha:.75,h:.012},
 vary:[.8,1] as const,seed:5252,toe:{rgb:'26,23,20',alpha:.25,h:.15},end:{rgb:'20,17,15',alpha:.6,w:.012},
 tone:{seed:5253,light:.11,warm:.035,grey:.35,gain:.745,soot:{p:.12,k:.7}}} as const;
/* Pass 2 (the facesharp p1 score, LAND, S3 held at 9.0: "near the camera the face is blurry and pixel-blocky, a few texels per block,
 * no crisp block edges", wv-platform-11-east x 1000-1280 y 540-660, wv-platform-5-west x 0-300 y 500-620; "the vertical joints fade
 * beyond about 40 m, so the face reads banded rather than blocked"; "more per-block tone variation"): the map twice as fine (3072 x 256; refit 2048 x 256 within WebGL2's 2048 a side: 213 px a metre up the face, 142 along it,
 * WAVERLEY_STATION_TEXTURES.coursing); each block's ends shaded over `end.w` m (rgb, alpha at the joint), a vertical mark as broad as
 * the course relief, so the perpends hold where the map is minified along the face; `pull` .5 -> .3 (pass 3: gone), so a block keeps more of its own
 * tone; and by day the map sampled `bias` mip levels finer (WAVERLEY_W52_MIP). ASSUMED. */
/* Pass 3 (the facesharp p2 score, LAND, S3 held at 9.0: "each course reads as a rounded rail or log, a light top fading to a dark
 * bottom", wv-platform-5-west x 0-330 y 500-620, wv-platform-11-east x 1000-1280 y 560-660, where wv1-b2 shows flat dressed faces; "block
 * tone still too even, and too brown and dark against wv1-b2's buff"): the relief cut to a dressed block's - a 1 cm lit arris and a
 * 1.2 cm dark bed line at its foot (2-3 texels at 213 a metre), the ends a 1.2 cm dark perpend line, the toe band .15 m; and each block
 * laid over at `even` (.5 -> .75, so the grime's gradients inside the blocks flatten) with its own tone (`tone`, its own stream `seed`):
 * the course's mean, `grey` of the way toward its own grey (buff, not brown), lightness x(1 +- `light`), hue a little warmer or greyer
 * (`warm`: red up and blue down by up to `warm`, or back by up to .4 of it, never blue), a `soot.p` share of the blocks x`soot.k` (a sooted block);
 * `gain` holds the map's mean. ASSUMED, read off R-wv1-b2. */
/* Wave 53 (the w53 facefar p1 score: "the bottom course still carries dark lengthwise smears"): the toe band's alpha .5 -> .25, its grime
 * painted as vertical stains instead (waverley-facefar-w53.ts WAVERLEY_W53_STAINS). */
/** The shade's map contrast (linear albedo luma): `gamma` the exponent laid back, `mid` the map's mean (MEASURED on the dumped map: linear luma .0742; BASE .0731; pass 2's 3072 x 256 map .0720; pass 3 .0731),
 *  `clamp` the multiplier's bounds. */
export const WAVERLEY_W52_SHADE={gamma:.6,mid:.073,clamp:[.55,1.6] as const} as const;

const rgbOf=(css:string)=>css.match(/[\d.]+/g)!.slice(0,3).map(Number);

/** The map's pass: `blocks` [x, y, w, h, course] (canvas rows run up the wall: y the block's foot), `tones` their `rgb(...)` fills. */
export function waverleyW52Sharpen(g:Ctx,blocks:readonly Block[],tones:readonly string[],w:number,mh:number):void{
 const F=WAVERLEY_W52_FACESHARP,r=rng(F.seed),mean=new Map<number,number[]>();
 blocks.forEach(([,,,,c],i)=>{const m=mean.get(c)??[0,0,0,0],t=rgbOf(tones[i]!);mean.set(c,[m[0]!+t[0]!,m[1]!+t[1]!,m[2]!+t[2]!,m[3]!+1]);});
 const TN=F.tone,tr=rng(TN.seed);
 blocks.forEach(([bx,by,bw,bh,c],i)=>{const m=mean.get(c)!,cm=[0,1,2].map(k=>m[k]!/m[3]!),y=.2126*cm[0]!+.7152*cm[1]!+.0722*cm[2]!;
  const L=(1+(tr()*2-1)*TN.light)*(tr()<TN.soot.p?TN.soot.k:1)*TN.gain,h=(tr()*1.4-.4)*TN.warm,shift=[1+h,1,1-h];
  const e=cm.map((v,k)=>Math.max(0,Math.min(255,Math.round((v+(y-v)*TN.grey)*L*shift[k]!))));
  g.fillStyle=`rgba(${e.join(',')},${F.even})`;g.fillRect(bx,by,bw,bh);});
 for(const [bx,by,bw,bh] of blocks){const k=F.vary[0]+r()*(F.vary[1]-F.vary[0]),lh=Math.min(F.lit.h*mh,bh/2),fh=Math.min(F.foot.h*mh,bh/2);
  const top=by+bh,l=g.createLinearGradient(0,top,0,top-lh);l.addColorStop(0,`rgba(${F.lit.rgb},${(F.lit.alpha*k).toFixed(3)})`);l.addColorStop(1,`rgba(${F.lit.rgb},0)`);
  g.fillStyle=l;g.fillRect(bx,top-lh,bw,lh);
  const f=g.createLinearGradient(0,by,0,by+fh);f.addColorStop(0,`rgba(${F.foot.rgb},${(F.foot.alpha*k).toFixed(3)})`);f.addColorStop(1,`rgba(${F.foot.rgb},0)`);
  g.fillStyle=f;g.fillRect(bx,by,bw,fh);
  const E=F.end,ew=Math.min(E.w*mh,bw/3);for(const [x0,x1] of [[bx,bx+ew],[bx+bw,bx+bw-ew]] as const){const e=g.createLinearGradient(x0,0,x1,0);
   e.addColorStop(0,`rgba(${E.rgb},${(E.alpha*k).toFixed(3)})`);e.addColorStop(1,`rgba(${E.rgb},0)`);g.fillStyle=e;g.fillRect(Math.min(x0,x1),by,ew,bh);}}
 const T=F.toe,th=T.h*mh,d=g.createLinearGradient(0,0,0,th);d.addColorStop(0,`rgba(${T.rgb},${T.alpha})`);d.addColorStop(1,`rgba(${T.rgb},0)`);
 g.fillStyle=d;g.fillRect(0,0,w,th);
}

const f=(x:number)=>x.toFixed(4);
/** The day block, after wave 51's floor: `s` the floor's share of the light (exact: the floor gives T'^3 = k^3 (T^3 + (F a)^3)). */
export const waverleyW52ShadeGlsl=():string=>{const L=WAVERLEY_W51_FLOOR,S=WAVERLEY_W52_SHADE,Y='vec3(0.2126, 0.7152, 0.0722)';
 return `// waverley-w30-facesharp-begin
{ float w52Al = max(dot(diffuseColor.rgb, ${Y}), 1e-6);
  float w52A = clamp(pow(w52Al / ${f(L.mid)}, ${f(L.exp)}), ${f(L.clamp[0])}, ${f(L.clamp[1])});
  float w52S = clamp(${f(L.k*L.F)} * w52A / max(dot(outgoingLight, ${Y}), 1e-6), 0.0, 1.0);
  w52S = w52S * w52S * w52S;
  outgoingLight *= pow(clamp(pow(w52Al / ${f(S.mid)}, ${f(S.gamma)}), ${f(S.clamp[0])}, ${f(S.clamp[1])}), w52S); // wave 52: the map's contrast back in the shade
}
// waverley-w30-facesharp-end
`;};
/** Lay the map's contrast back in `m`'s floored shade by day (after addFaceFloorW51; only where the roof's sun is on it). */
/** Pass 2: the face's map sampled `bias` mip levels finer by day (the 16x anisotropic sampler alone still blurs the perpends beyond
 *  ~40 m along the face). ASSUMED: half a level, past which a static frame starts to alias along the face. */
export const WAVERLEY_W52_MIP={bias:-.5} as const;
/** The day block, after three's map sample (before its colour chunk, so the night program is byte for byte as before): the map re-sampled with the bias, in place of the plain sample. */
export const waverleyW52MipGlsl=():string=>`// waverley-w30-facemip-begin
#ifdef USE_MAP
diffuseColor.rgb *= texture2D( map, vMapUv, ${WAVERLEY_W52_MIP.bias.toFixed(2)} ).rgb / max( sampledDiffuseColor.rgb, vec3( 1e-4 ) ); // wave 52: the face's map sharper
#endif
// waverley-w30-facemip-end
`;
export function addFaceSharpW52(m:THREE.MeshLambertMaterial):void{
 if(!m.userData.w30RoofSun)return;
 const before=m.onBeforeCompile,key=m.customProgramCacheKey();
 m.onBeforeCompile=(shader,renderer)=>{before.call(m,shader,renderer);shader.fragmentShader=shader.fragmentShader.replace('#include <envmap_fragment>',`${waverleyW52ShadeGlsl()}#include <envmap_fragment>`).replace('#include <color_fragment>',`${waverleyW52MipGlsl()}#include <color_fragment>`);};
 m.customProgramCacheKey=()=>key+'+waverley-w52-facesharp';
}

/** 3. The residual flag patches (s1, 18d8ca11: "faint flag tone patches remain on the deck", wv-platform-5-west x 650-700 y 595-640,
 *  x 780-860 y 670-700; MEASURED there about -10 and -6 luma against the flags beside them): a darker flag's deviation and its stains'
 *  strength kept at `keep` once wave 51 has clipped them (to about -0.05 -> -0.03 of the deck), before wave 50's grade. ASSUMED. */
export const WAVERLEY_W52_DECK={keep:.55} as const;
/** GLSL, inside wave 50's deck block, after wave 51's: the darker flags and the stains pulled in again. */
export function waverleyW52DeckGlsl():string{const k=WAVERLEY_W52_DECK.keep.toFixed(4);
 return `  w49Dev *= w49Dev < 0.0 ? ${k} : 1.0; w49Gs *= ${k}; // waverley-w52-deck (WAVERLEY_W52_DECK)\n`;}
