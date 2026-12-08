// Wave 51, platform faces and residual flags (S3; both station baselines 53eef0fc: "the face soot reads as streaky vertical dark smears
// and near-black rectangular blocks with sharp short vertical ticks, not dirty coursed sandstone", wv-platform-11-east x 900-1280
// y 480-660; "faint rectangular tone patches remain", wv-platform-5-west x 645-710 y 535-610, x 835-920 y 612-660, x 780-860 y 670-700).
// 1. The faces (the coursing map, waverley-station-textures.ts `coursing`):
//    - the perpends lighter: wave 47's perpend shade .5 -> WAVERLEY_W47_FACETEX.perp.alpha, and wave 49's head-joint soot `head` of its
//      bed-joint soot (it was the same), so a perpend sits near the bed joints' tone, not a black tick;
//    - each block's ends blended into its neighbour's tone over `soften` m, so a course reads as stone, not tiles;
//    - wave 49's per-block soot `soot` of what it was;
//    - a grime wash over the stone and its soot (before the pipe and the coper's lip shadow, which keep theirs): the map pulled toward a
//      sooty sandstone mid-tone, `wash.alpha` [foot, top], so the darkest soot comes up and the palest stone down, the mean about kept.
// 2. The deck: the darker flags' deviation and stains, and wave 42's dark repairs, pulled in to about -0.05 of the deck, then graded
//    across the flag as wave 50 grades them.
// 3. (pass 2) The faces' shade floored by day (WAVERLEY_W51_FLOOR).
// Texture and shader only: no triangles, no draws.

import type * as THREE from 'three';

type Ctx=CanvasRenderingContext2D;
type Block=readonly [number,number,number,number,number];

/** ASSUMED, read off R-wv1-b's near face (in memory: a dirty, fairly even grey-brown coursed face, joints faintly darker, the soot a
 *  general grime deepening toward the ballast). MEASURED BASE 53eef0fc, wv-platform-11-east, the face itself (x 900-1280, between the
 *  coper's edge and the ballast): mean 28.0, p5 3.1, p50 23.6, p95 65.0 (target p5 +15 or more, mean within +-4).
 *  `head` the head joint's share of wave 49's joint soot; `soot` wave 49's block soot scale; `soften` [m] each block end's blend into its
 *  neighbour, at `edge` alpha at the joint; `wash` rgb and alpha [at the foot, at the top]. */
export const WAVERLEY_W51_FACEFIX={head:.35,soot:.6,soften:.08,edge:.25,wash:{rgb:'84,79,72',alpha:[.4,.18] as const},
 block:1.2,phase:.25,joint:{rgb:'128,122,112',alpha:.6,w:.05},band:{seed:5151,keep:[.15,.85] as const},restore:.3,
 strap:{over:.012,shade:.45}} as const;
/* Pass 3 (the 737da2ba1 LAND score: "the faces now read as a smeared band of horizontal streaks, not coursed stone", wv-platform-11-east
 * x 900-1280 y 500-660; "long horizontal sheen runs that look brushed", wv-platform-signal x 900-1280 y 520-590; "faint dark ticks",
 * wv-platform-11-east x 1000-1040 y 510-545): the blocks `block` m long, each course staggered half a block on the one below (they were
 * 0.9-1.5 m from a random start; the draws are kept so every later stream keeps BASE's values); over the wash a crisp, even mid-tone line
 * along every bed and down every perpend (`joint`: rgb, alpha, width m); each block's lit arris and shaded foot kept only a share of
 * them, `band.keep` [min, max] from its own stream (`seed`), so those bands break at the block ends instead of running along the course;
 * the blend at a block's ends shorter and fainter (`soften` .14 -> .08 m, `edge` .45 -> .25). `phase` the top course's start, in blocks:
 * MEASURED on the map's block tones, the foot course against the top .986 at phase 0 and .999 at .5, .968 at .25, under the .97 that
 * waverley-faces-w46.test.ts:60 pins. The pipe's dark straps (#1f1c19, every 1.8 m) are pinned by waverley-w35-platforms.test.ts:50, so kept.
 * ASSUMED, read off R-wv1-b's coursed face. */
/* Pass 4 (the 51749c3ba LAND score, captured f4: "next to wv1-b2 the faces read as a dark, softly streaked band, and the blocks show only
 * when zoomed in"; the joints "about as dark as the block body"; far faces lose them, wv-platform-5-west x 0-560 y 440-540,
 * wv-roof-underside x 630-1280 y 520-640, wv-north-bridge-side x 0-660 y 450-600; ticks at wv-platform-11-east (987,550), (1034,560)):
 *  - the joints a lighter mortar line over the dark beds wave 49 sooted (`joint` rgb '40,37,34' .3 -> '128,122,112' .6: over a ~93
 *    block about 112, over a ~60 sooted bed about 101), and wider (.035 -> .05 m), so they hold where the map is minified;
 *  - each block's own tone laid back over it at `restore` after the soot, drifts and streaks, before the wash: the lengthwise grime's
 *    amplitude cut by that share inside the blocks and the body lifted toward its buff-grey stone (the floor's k .9 -> .86 holds the face's
 *    mean, WAVERLEY_W51_FLOOR);
 *  - the pipe's straps (their colour pinned, waverley-w35-platforms.test.ts:50) a band round the pipe: `strap.over` m past its top and
 *    foot (was .03 below and .07 above, so they read as marks on the stone), shaded across with the tube's gradient at `strap.shade`. */

import {rng} from './materials.ts';

const rgbOf=(css:string)=>css.match(/[\d.]+/g)!.slice(0,3).join(',');

/** Each block's ends blended into its course neighbours' tones (`tones[i]` the block's `rgb(...)` fill; blocks in paint order, a course's
 *  blocks consecutive). */
export function waverleyW51Soften(g:Ctx,blocks:readonly Block[],tones:readonly string[],px:number):void{
 const F=WAVERLEY_W51_FACEFIX,s=F.soften*px;
 for(let i=1;i<blocks.length;i++){const a=blocks[i-1]!,b=blocks[i]!;if(a[4]!==b[4])continue;
  const ca=rgbOf(tones[i-1]!),cb=rgbOf(tones[i]!),y=b[1],hgt=b[3];
  const into=g.createLinearGradient(b[0],0,b[0]+s,0);into.addColorStop(0,`rgba(${ca},${F.edge})`);into.addColorStop(1,`rgba(${ca},0)`);g.fillStyle=into;g.fillRect(b[0],y,Math.min(s,b[2]),hgt);
  const back=g.createLinearGradient(a[0]+a[2],0,a[0]+a[2]-s,0);back.addColorStop(0,`rgba(${cb},${F.edge})`);back.addColorStop(1,`rgba(${cb},0)`);g.fillStyle=back;g.fillRect(a[0]+a[2]-Math.min(s,a[2]),y,Math.min(s,a[2]),hgt);}
}

/** Over the wash: each block's arris and foot bands kept only a share (the wash's tone laid back over them), then the joint lines.
 *  `arris`, `under` the bands' heights, `bed` the half bed joint and `perp` the perpend's width (canvas px, as the coursing lays them). */
/** Each block's own tone laid back over it (`tones[i]` the block's `rgb(...)`), at WAVERLEY_W51_FACEFIX.restore. */
export function waverleyW51Restore(g:Ctx,blocks:readonly Block[],tones:readonly string[]):void{
 const a=WAVERLEY_W51_FACEFIX.restore;
 blocks.forEach(([bx,by,bw,bh],i)=>{g.fillStyle=`rgba(${rgbOf(tones[i]!)},${a})`;g.fillRect(bx,by,bw,bh);});
}

export function waverleyW51Coursing(g:Ctx,blocks:readonly Block[],w:number,px:number,mh:number,bed:number,perp:number,arris:number,under:number):void{
 const F=WAVERLEY_W51_FACEFIX,J=F.joint,r=rng(F.band.seed),jw=Math.max(2,J.w*mh),pw=Math.max(2,J.w*px);
 for(const [bx,by,bw,bh] of blocks){const keep=F.band.keep[0]+r()*(F.band.keep[1]-F.band.keep[0]);
  g.fillStyle=`rgba(${F.wash.rgb},${(1-keep).toFixed(3)})`;g.fillRect(bx,by+bh-arris,bw,arris);g.fillRect(bx,by,bw,under);}
 g.fillStyle=`rgba(${J.rgb},${J.alpha})`;
 const beds=new Set<number>();for(const [,by,,bh] of blocks){beds.add(+(by-bed).toFixed(3));beds.add(+(by+bh+bed).toFixed(3));}
 for(const y of [...beds].sort((a,b)=>a-b))g.fillRect(0,y-jw/2,w,jw);
 for(const [bx,by,,bh] of blocks)for(const o of [0,-w,w])g.fillRect(bx-perp/2-pw/2+o,by,pw,bh);
}

/** The grime wash: canvas row 0 is the wall's foot, row h its top (under the coper). */
export function waverleyW51Wash(g:Ctx,w:number,h:number):void{
 const W=WAVERLEY_W51_FACEFIX.wash,d=g.createLinearGradient(0,0,0,h);
 d.addColorStop(0,`rgba(${W.rgb},${W.alpha[0]})`);d.addColorStop(1,`rgba(${W.rgb},${W.alpha[1]})`);g.fillStyle=d;g.fillRect(0,0,w,h);
}

/** ASSUMED, read off R-wv1-b2 (a pale deck, gently uneven). Soft clips [knee, soft] (as wave 50's: the tail tends to -(knee + soft)) on
 *  a darker flag's deviation and on its stain's darkening, before wave 50 grades both across the flag; `repair` the share of wave 42's
 *  dark repairs' darkening kept (darkTone .8-.86, so -.14..-.2 -> about -.06..-.08 before the grade). */
export const WAVERLEY_W51_DECK={dev:[.015,.035] as const,stain:[.015,.035] as const,repair:.4} as const;

const f=(x:number)=>x.toFixed(4);
/** The clip, mirrored for a darkening `x` >= 0 with [knee, soft]. */
export function waverleyW51Clip(x:number,[k,s]:readonly [number,number]):number{return Math.min(x,k)+s*(1-Math.exp(-Math.max(x-k,0)/s));}

/** GLSL, inside wave 50's deck block (after its clip, before its grade): `w49Dev` and the stains' darkening `(1 - w48Sf) * w49Gs`
 *  pulled in. */
export function waverleyW51DeckGlsl():string{
 const D=WAVERLEY_W51_DECK,[dk,ds]=D.dev,[sk,ss]=D.stain;
 return `  // waverley-w51-deck-begin (WAVERLEY_W51_DECK)
  w49Dev = max(w49Dev, ${f(-dk)}) - ${f(ds)} * (1.0 - exp(min(w49Dev + ${f(dk)}, 0.0) / ${f(ds)})); // the darker flags in to about -${f(dk+ds)}
  float w51Sd = (1.0 - w48Sf) * w49Gs;
  w49Gs *= w51Sd > 1e-4 ? (min(w51Sd, ${f(sk)}) + ${f(ss)} * (1.0 - exp(-max(w51Sd - ${f(sk)}, 0.0) / ${f(ss)}))) / w51Sd : 1.0; // the stains too
  // waverley-w51-deck-end
`;
}

/** GLSL, inside wave 50's repair block (after its grade): the dark repair's darkening scaled to `repair`. */
export function waverleyW51RepairGlsl():string{
 return `    w42T = 1.0 - (1.0 - w42T) * ${f(WAVERLEY_W51_DECK.repair)}; // waverley-w51-repair (WAVERLEY_W51_DECK)\n`;
}

/* Pass 2 (own capture f1, MEASURED wv-platform-11-east, the face itself: mean 28.0 -> 27.9, p5 3.1 -> 4.1): the map alone barely moves
 * the floor. The darkest pixels are the roof's sun shadows on the face (x 1030-1230 y 545-630), where the map's stone, sooted or not,
 * lies in the ACES toe; so the floor is raised in the light itself. By day only (a wave-30 day block, cut from the night program), the
 * face's outgoing light (linear, before the tone map) is a soft maximum of itself and a floor: L' = k * (L^3 + (F a)^3)^(1/3), hue kept,
 * `a` the pixel's albedo against `mid` to the power `exp`, clamped to `clamp`, so a sooted block keeps a little of its darkness in shade.
 * MEASURED by inverting the tone map on f1 (ACES at exposure 1.25, the rig's): F .016 and k .9 give the face mean 30.7, p5 18.5,
 * p50 25.9, p95 54.8 (from 27.9, 4.1, 24.6, 59.3). Pass 4: k .9 -> .86 against the map's lifted body (ASSUMED ~+12% on its mean). `mid` ASSUMED: the material's colour (luma ~.054 linear) times a ~100 sRGB texel. */
export const WAVERLEY_W51_FLOOR={F:.016,k:.86,mid:.007,exp:.15,clamp:[.8,1.2] as const} as const;

/** The day block, before the envmap and tone map: the face's outgoing light floored. */
export const waverleyW51FloorGlsl=():string=>{const L=WAVERLEY_W51_FLOOR,Y='vec3(0.2126, 0.7152, 0.0722)';
 return `// waverley-w30-facefloor-begin
{ float w51T = dot(outgoingLight, ${Y});
  float w51A = clamp(pow(max(dot(diffuseColor.rgb, ${Y}), 1e-6) / ${f(L.mid)}, ${f(L.exp)}), ${f(L.clamp[0])}, ${f(L.clamp[1])});
  float w51F = ${f(L.F)} * w51A;
  outgoingLight *= ${f(L.k)} * pow(w51T * w51T * w51T + w51F * w51F * w51F, 1.0 / 3.0) / max(w51T, 1e-6); // wave 51: the face's shade floored
}
// waverley-w30-facefloor-end
`;};
/** Floor `m`'s shade by day (only where the roof's sun is on it: its day blocks are the ones the night program cuts). */
export function addFaceFloorW51(m:THREE.MeshLambertMaterial):void{
 if(!m.userData.w30RoofSun)return;
 const before=m.onBeforeCompile,key=m.customProgramCacheKey();
 m.onBeforeCompile=(shader,renderer)=>{before.call(m,shader,renderer);shader.fragmentShader=shader.fragmentShader.replace('#include <envmap_fragment>',`${waverleyW51FloorGlsl()}#include <envmap_fragment>`);};
 m.customProgramCacheKey=()=>key+'+waverley-w51-facefloor';
}
