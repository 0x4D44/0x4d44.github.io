// Wave 49, platform deck wear that reads (S3; both station baselines d5a4b8d6: "the deck variation is very faint: it still reads as an
// even pale grey beside b's patchy, worn surface", wv-platform-5-west x 560-1280 y 450-800; "the face stains are soft horizontal smears
// rather than coursed, dirty stone", wv-platform-11-east x 900-1280 y 520-650; the w48-deckflags p2 score: "in mid-distance
// wv-north-bridge-side x 620-960 y 480-570 the flags have not faded out where they get small ... a faint mosaic").
// 1. The deck: wave 48's per-flag tone and stains (not its rims) scaled about their coarse level by the flag's size on screen: stronger where a
//    flag is many pixels tall, gone sooner where it is only a few, so the near deck reads worn flag by flag and the far deck smooth.
// 2. The faces: the soot blots laid block by block inside the coursing (each block its own soot, the joints kept), the bed and head
//    joints darker toward the foot, and the drips down from the coper darker and wider, so the grime follows the stone.
// Shader and texture only: no triangles, no draws.
import type {WAVERLEY_W48_DECKFLAGS} from './waverley-deckflags-w48.ts';
import {WAVERLEY_W50_FACEFIX,waverleyW50DeckFixGlsl} from './waverley-deckfix-w50.ts';
import {WAVERLEY_W51_FACEFIX} from './waverley-facefix-w51.ts';

/** ASSUMED, read off R-wv1-b (in memory): the near deck's flags differ plainly, the far deck is smooth.
 *  `gain` the flag tone's deviation scale where a flag's shorter side covers `near[1]` px or more (1 at `near[0]`); `mid` [px] the
 *  deviation gone under mid[0] and whole by mid[1] (wave 48's own fade, 3.3 to 8.3 px, still applies beneath it). The tone is scaled
 *  about its coarse octave's level, not the deck's mean, so a region keeps its BASE level (own capture d1, MEASURED: scaled about the
 *  deck's mean, the coarse field sat low in wv-platform-5-west x 560-1280 y 450-800 and the box fell 1.9 luma). `stain` the share of
 *  the gain the stains take (d1: at the full gain the stained flags read as brown slabs).
 *  Pass 3 (own capture d2, MEASURED wv-platform-5-west x 560-1280 y 450-800: the box held, 126.40 -> 126.20, but HEAD - BASE block
 *  means only p5/p95 -3.9/+2.6, still faint at 1x with the coarse octave held): `gain` 2.2 -> 3.2, the stains' share .35 -> .2 (their
 *  gain 1.4, near d1's 1.42). */
export const WAVERLEY_W49_DECKWEAR={gain:3.2,near:[12,30] as const,mid:[6,12] as const,stain:.2} as const;

const f=(x:number)=>x.toFixed(4);
/** The deck's mean tone under wave 48: 1 + its lift less its stains' mean darkening (share x mean depth x the mean of mix(keep, 1,
 *  smoothstep over the flag), (keep + 1) / 2). Where flags are small their tone settles on this, so the far deck stays at BASE's level. */
export function waverleyW49DeckCentre(D:typeof WAVERLEY_W48_DECKFLAGS):number{const S=D.stain;return 1+D.lift-S.share*(S.dark[0]+S.dark[1])/2*(S.keep+1)/2;}

/** GLSL, inside wave 48's block: rescales its tone (about the coarse octave's level) and stains by the flag's size on screen
 *  (1 / w48Px) into `w48T`; the rims keep wave 48's. Takes wave 48's constants as an argument (that module imports this one). */
export function waverleyW49DeckWearGlsl(flags:typeof WAVERLEY_W48_DECKFLAGS):string{
 const D=WAVERLEY_W49_DECKWEAR,G=flags.group;
 return `// waverley-w49-deckwear-begin (WAVERLEY_W49_DECKWEAR)
  float w49Fp = 1.0 / max(w48Px, 1e-5); // pixels across a flag's shorter side
  float w49Mid = smoothstep(${f(D.mid[0])}, ${f(D.mid[1])}, w49Fp), w49NearT = smoothstep(${f(D.near[0])}, ${f(D.near[1])}, w49Fp);
  float w49Gt = w49Mid * (1.0 + ${f(D.gain-1)} * w49NearT), w49Gs = w49Mid * (1.0 + ${f((D.gain-1)*D.stain)} * w49NearT);
  float w49C = 1.0 + ${f(flags.lift)} + ${f(G.amp)} * clamp((0.65 * w48N1 + 0.35 * 0.5 - 0.5) * ${f(G.spread)}, -1.0, 1.0); // the coarse level
  float w49Dev = (w48K / w48Sf - w49C) * w49Gt;
${waverleyW50DeckFixGlsl()}
  float w49Tone = mix(${f(waverleyW49DeckCentre(flags))}, w49C, w49Mid) + w49Dev; // small flags: the deck's mean
  w48T = w49Tone * (1.0 - (1.0 - w48Sf) * w49Gs) * mix(vec3(1.0), w48Tint, w49Gs);
  // waverley-w49-deckwear-end`;
}

/** ASSUMED, read off R-wv1-b's near face. `blot` the W35 soot blots' alpha scale once laid per block (a block takes the blot's alpha
 *  times (1 - its centre's distance in the blot's ellipse); pass 2 1.1 -> 1.4: own capture d1 MEASURED wv-platform-11-east x 900-1280
 *  y 520-650 59.59 -> 59.61, the blocks read apart only faintly); `joint` the bed
 *  and head joints' soot by course, foot to top; `drip` the damp drips' alpha and width scale. */
export const WAVERLEY_W49_FACEWEAR={blot:1.4,rgb:'19,17,15',joint:{rgb:'21,19,17',alpha:[.5,.28,0] as const},drip:{alpha:2.2,width:2.2}} as const;

type Ctx=CanvasRenderingContext2D;
/** A block of the coursing map: [x, y, width, height, course (0 the top, 2 the foot)] in canvas pixels. */
export type W49Block=readonly [number,number,number,number,number];

/** Lays one W35 soot blot (its centre `x`, `y`, semi-axes `bw`, `bh`, peak `a`) on the blocks it covers, each block whole. */
export function waverleyW49BlockSoot(g:Ctx,blocks:readonly W49Block[],w:number,x:number,y:number,bw:number,bh:number,a:number):void{
 const F=WAVERLEY_W49_FACEWEAR;
 for(const [bx,by,bwid,bht] of blocks)for(const o of [0,-w,w]){
  const dx=(bx+bwid/2+o-x)/bw,dy=(by+bht/2-y)/bh,d=Math.hypot(dx,dy);
  if(d>=1)continue;
  const A=Math.min(.6,a*F.blot*(1-d))*WAVERLEY_W50_FACEFIX.soot*WAVERLEY_W51_FACEFIX.soot,flat=WAVERLEY_W50_FACEFIX.flat;// wave 50: partly flat, the rest graded to the block's foot (was all flat)
  g.fillStyle=`rgba(${F.rgb},${(A*flat).toFixed(3)})`;g.fillRect(bx+o,by,bwid,bht);
  const gr=g.createLinearGradient(0,by,0,by+bht);gr.addColorStop(0,`rgba(${F.rgb},${(2*A*(1-flat)).toFixed(3)})`);gr.addColorStop(1,`rgba(${F.rgb},0)`);g.fillStyle=gr;g.fillRect(bx+o,by,bwid,bht);}
}

/** The joints darker toward the foot: the bed under each block and its head joint, by course. */
export function waverleyW49Joints(g:Ctx,blocks:readonly W49Block[],bed:number,perp:number):void{
 const J=WAVERLEY_W49_FACEWEAR.joint;
 for(const [bx,by,bwid,bht,c] of blocks){const a=J.alpha[2-c]??0;if(a<=0)continue;
  g.fillStyle=`rgba(${J.rgb},${a})`;g.fillRect(bx-perp,by-2*bed,bwid+perp,2*bed);
  g.fillStyle=`rgba(${J.rgb},${+(a*WAVERLEY_W51_FACEFIX.head).toFixed(3)})`;g.fillRect(bx-perp,by,perp,bht);}// wave 51: the head joint lighter than the bed (was the bed's soot)
}
