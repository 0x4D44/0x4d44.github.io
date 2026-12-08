// Wave 50, platform deck repair (S3; station baseline 9fbd9a3b s2: "some near flags are now hard dark rectangles that look like patches
// or missing slabs", wv-platform-5-west x 590-720 y 585-680, "b2's deck is a soft mottle"; "the face grime is blocky, low-resolution dark
// smears ... in a crop it looks like pixel blocks", wv-platform-11-east x 1000-1280 y 480-660; s1: "the near flag mottling is a little
// blotchy").
// 1. The deck: wave 49's per-flag tone deviation has its dark tail clipped (a soft knee, so the darkest flags come back toward the rest),
//    and a darker flag's deviation and every stain are graded within the flag: darker at the joints and ends, lighter along its trodden
//    middle, with a soft low-frequency variation across it, so no flag reads as one flat dark slab. Wave 42's dark squared repairs
//    (wv-platform-5-west x 775-865 y 668-690, own capture d1: unchanged by the flag terms) graded the same way across the repair.
// 2. The faces: each block's soot partly flat (its own tone) and the rest a gradient, darkest at the block's foot, so the soot gathers
//    along the beds and a block is not one flat dark tile (own capture d1, MEASURED: the near face draws a 1.2 m block only 15-25 px wide,
//    so a twice-finer map changed nothing at 1x; the blocks, not the texels, read as pixel blocks).
// Shader and texture only: no triangles, no draws.
import {waverleyW51DeckGlsl,waverleyW51RepairGlsl} from './waverley-facefix-w51.ts';
import {waverleyW52DeckGlsl} from './waverley-facesharp-w52.ts';// wave 52: the darker flags pulled in again

/** ASSUMED, read off R-wv1-b and R-wv1-b2 (in memory: a pale deck, gently uneven, worn rather than patched).
 *  Pass 2 (own capture d2, MEASURED wv-platform-5-west, the centre flag x 640-700 y 600-640 84.8 -> 88.2 against its neighbours' ~123,
 *  the near flag x 795-845 y 684-698 61.2 -> 66.1 against ~77; a colour-keyed build showed both are wave 48/49 flags, not wave 35 or 42
 *  repairs, and their deviation sat near the knee): knee .1 -> .04, soft .08 -> .05, grade [.7, 1.4] -> [.7, 1.3]. Wave 49's deviation (the flag's
 *  tone less its coarse level, times wave 49's gain) runs to about -.45 on the darkest near flags (MEASURED from the constants: group .1 +
 *  own .04, gain 3.2). `knee` where the dark tail starts to bend, `soft` how far past it a deviation may still reach (it tends to
 *  -(knee + soft)); the light side is kept. `grade` [middle, rim] the factor on a darker deviation and on the stains, across the flag
 *  (the rim band `rim` of the flag's half-width, the along axis scaled as wave 48's rims), times (1 - `vary` .. 1 + `vary`) of a soft noise
 *  `cells` [along, across] a flag. */
export const WAVERLEY_W50_DECKFIX={knee:.04,soft:.05,grade:[.7,1.3] as const,rim:.6,vary:.25,cells:[2.2,1.6] as const,repairCell:.6} as const;

const f=(x:number)=>x.toFixed(4);

/** GLSL, inside wave 49's block (after it forms `w49Dev` and `w49Gs`): clips and grades them. Uses wave 48's `w48E`, `w48F`, `w48H`. */
export function waverleyW50DeckFixGlsl():string{
 const D=WAVERLEY_W50_DECKFIX;
 return `// waverley-w50-deckfix-begin (WAVERLEY_W50_DECKFIX)
  w49Dev = max(w49Dev, ${f(-D.knee)}) - ${f(D.soft)} * (1.0 - exp(min(w49Dev + ${f(D.knee)}, 0.0) / ${f(D.soft)})); // the dark tail clipped
${waverleyW51DeckGlsl()}${waverleyW52DeckGlsl()}  float w50Rim = 1.0 - smoothstep(0.0, ${f(D.rim)}, min(w48E.x * 3.0, w48E.y)); // 1 at the joints and ends, 0 along the trodden middle
  float w50G = mix(${f(D.grade[0])}, ${f(D.grade[1])}, w50Rim) * (1.0 + ${f(2*D.vary)} * (flagWearNoise(w48F * vec2(${f(D.cells[0])}, ${f(D.cells[1])}) + fract(w48H * 7.7) * 40.0) - 0.5));
  w49Dev *= w49Dev < 0.0 ? w50G : 1.0;
  w49Gs *= w50G;
  // waverley-w50-deckfix-end`;
}

/** The mean of the grade over a flag (the noise's mean 1/2): near 1, so a flag keeps its level and only its spread inside changes. */
export function waverleyW50GradeMean(n=400):number{
 const D=WAVERLEY_W50_DECKFIX,ss=(a:number,b:number,x:number)=>{const t=Math.min(1,Math.max(0,(x-a)/(b-a)));return t*t*(3-2*t);};
 let s=0;for(let i=0;i<n;i++)for(let j=0;j<n;j++){const ex=1-Math.abs((i+.5)/n-.5)*2,ey=1-Math.abs((j+.5)/n-.5)*2;
  s+=D.grade[0]+(D.grade[1]-D.grade[0])*(1-ss(0,D.rim,Math.min(ex*3,ey)));}
 return s/n/n;
}

/** The dark tail's clip, mirrored. */
export function waverleyW50Clip(dev:number):number{const D=WAVERLEY_W50_DECKFIX;return Math.max(dev,-D.knee)-D.soft*(1-Math.exp(Math.min(dev+D.knee,0)/D.soft));}

/** ASSUMED, read off R-wv1-b's near face. `flat` the share of a block's soot laid flat (its own tone); the rest a gradient over the
 *  block, from twice that share at its foot to none at its top (the block's mean soot kept), all of it `soot` of wave 49's.
 *  Pass 2 (own capture d2, wv-platform-11-east x 1040-1280 y 500-660: flat .5 -> .4 left the near face's blocks near-black tiles,
 *  unchanged at 1x): flat .4 -> .25, soot 1 -> .75, so a block reads dark at its bed and clean under its arris. */
export const WAVERLEY_W50_FACEFIX={flat:.25,soot:.75} as const;

/** GLSL, inside wave 42's repair (after its tone `w42T`): a dark repair's darkening graded across it as the flags' (WAVERLEY_W50_DECKFIX
 *  `grade`, `rim` of its half-size, the soft noise over `repairCell` m), so it reads as a worn patch, not a flat dark slab. */
export function waverleyW50RepairGlsl():string{
 const D=WAVERLEY_W50_DECKFIX;
 return `// waverley-w50-repair-begin (WAVERLEY_W50_DECKFIX)
   if (w42Dark) {
    vec2 w50Pe = clamp(1.0 - abs(w42P - (w42Lo + 0.5 * w42Sz)) / max(0.5 * w42Sz, vec2(1e-3)), 0.0, 1.0); // 0 at the repair's sides, 1 at its middle
    float w50PR = 1.0 - smoothstep(0.0, ${f(D.rim)}, min(w50Pe.x, w50Pe.y));
    w42T = 1.0 - (1.0 - w42T) * mix(${f(D.grade[0])}, ${f(D.grade[1])}, w50PR) * (1.0 + ${f(2*D.vary)} * (flagWearNoise(w42P / ${f(D.repairCell)} + w42H * 40.0) - 0.5));
${waverleyW51RepairGlsl()}   }
   // waverley-w50-repair-end`;
}
