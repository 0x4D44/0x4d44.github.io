// Wave 40, S2 columns (station baselines b3b73706 s1 and s2): slender columns with a leafy gilt bell for a head.
//
// Both scorers: "the capitals are spiky gold crystals rather than acanthus" (wv-roof-underside x 540-615, y 150-230); s2: "the shafts are
// thick (wv-platform-11-east x 495-560, y 0-520) and the green bases bulky octagons (x 455-590, y 515-755). b's columns are slender".
// MEASURED off R-wv1-b (the photograph, read in memory, never copied), two columns at different depths:
//  - shaft width / column height (deck to the abacus's top): 26 / 545 and 19 / 423 px = 0.044-0.048 (the model's was 0.34 / 5.635 = 0.060);
//  - capital height / shaft width: 46 / 24 and 36 / 19 px = 1.9 (the model's 0.75 / 0.34 = 2.2), its spread at the top / shaft width:
//    74 / 24 and 55 / 19 px = 2.9-3.1 (a flaring gilt bell, its leaf tips curling out under the abacus);
//  - the pedestal's die / shaft width about 1.6-1.8 (its dark green is hard to part from the shadow behind it; the model's 0.55 / 0.34 = 1.6).
// So the shaft goes to 0.26 m across (0.26 / 5.635 = 0.046), the head to 0.52 m tall (2.0 shaft widths) under a 0.76 m abacus (2.9 shaft widths; was 0.74) and its
// volutes, and the pedestal's every radius by about the shaft's own ratio (0.76), so the die-to-shaft and plinth-to-
// shaft ratios hold while the whole base slims. Heights over the deck (the pedestal's 1.2 m: 120 / 545 px of the column, 0.22) are kept.
// No triangle is added: the capital keeps its 168 triangles (two rows of eight leaves, four volutes, the hollowed abacus), reshaped.

/** The column's new proportions (MEASURED ratios off R-wv1-b, above; the metres are ASSUMED from them against the 5.635 m column). */
export const WAVERLEY_W40_COLUMN={
 /** shaft radius (m): 0.17 before */
 shaftRadius:.13,
 /** the head from the necking to the abacus's soffit, and the abacus (m): 0.6 and 0.15 before */
 capitalHeight:.42,abacus:.1,
 /** every radius of the turned pedestal's profile (waverley-station-structure.ts WAVERLEY_W14_PEDESTAL) times this: the shaft's own ratio */
 pedestalScale:.76, // .76, not .75: the die stays over 0.2 m in radius, where waverley-w14-furniture.test.ts counts its round-shaded corners
 /** the knee braces' foot under the necking (m; WAVERLEY_W24_KNEE.foot, 0.55 before): the head is 0.23 m shorter, so the foot keeps its
  *  height over the deck and every brace stays where it was */
 kneeFoot:.78,
} as const;

/** The capital's shape (all ASSUMED, read off R-wv1-b, b3; y up from the necking, r out from the axis, m). The bell flares from just
 *  outside the shaft to the abacus's hollowed face (`bell`, r at y 0 and at the soffit). Each leaf lies on the bell: a root `root` of its
 *  half-width wide at `base`, its widest at `mid` (`half` each side, `lift` off the bell), a soft fold `fold` proud down its middle, and a
 *  short blunt tip at (`out`, `tip`) curling out just over its shoulders, not a spike standing off the bell. The tall row sits between the
 *  short one; the volutes roll under the abacus's corners. */
export const WAVERLEY_W40_CAPITAL={
 // pass 2 (own p1 capture, wv-roof-underside at 3x: a round cup, a dark band under the abacus): the bell narrower at the foot and wider
 // at the top (1.04 -> 2.3 shaft widths), the low row hugging it, the tall row up to just under the soffit, so the head flares like R-wv1-b's
 bell:[.135,.3] as const,
 lowLeaf:{base:0,mid:.16,tip:.2,out:.25,half:.1},
 highLeaf:{base:.1,mid:.33,tip:.38,out:.37,half:.11},
 root:.6,lift:.03,fold:.045,
 volute:{at:.2,top:.42,reach:.42,radius:.06,eye:.4,rise:.33,turns:7},
 abacus:{half:.38,hollow:.08},
} as const;

type W40Leaf={base:number;mid:number;tip:number;out:number;half:number};
/** One leaf's six corners in its own frame [r out, y up, o across] (W40 capital): root left and right, shoulders left and right, the
 *  fold, the tip. `bellAt(y)` is the bell's radius at height y. */
export function w40LeafCorners(L:W40Leaf,bellAt:(y:number)=>number):{bl:[number,number,number];br:[number,number,number];ml:[number,number,number];mr:[number,number,number];mc:[number,number,number];t:[number,number,number]}{
 const C=WAVERLEY_W40_CAPITAL,r0=bellAt(L.base)+.01,rm=bellAt(L.mid)+C.lift;
 return {bl:[r0,L.base,-L.half*C.root],br:[r0,L.base,L.half*C.root],ml:[rm,L.mid,-L.half],mr:[rm,L.mid,L.half],mc:[rm+C.fold,L.mid+.02,0],t:[L.out,L.tip,0]};
}
