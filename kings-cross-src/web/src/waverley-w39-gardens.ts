// Wave 39, gardens (C3; city baselines 0cbce0ad s1 and s2, both scorers):
//  3. wv-scott-monument: "the lawn (x 0-1100, y 470-800) is flat, with no tree shadows; the bank (x 0-580, y 175-580) a single row of
//     trees, where R-wv3-b shows a layered bank". A back row of park trees on the bank's top terrace (WAVERLEY_W39_BANK_BACK).
//     Own captures g1-g3: the trees' shade baked under and north-north-west of the East gardens' crowns (the frozen noon sun) lay on the
//     terrace behind the bank's brow, out of the Scott eye's sight (0.6% of the frame changed): withdrawn.
// (The flowering bank is in waverley-city-trees.ts BLOOM_BANK. The castle view's crowns, opened by smaller clumps and then by a cut through the crown, stayed
// closed at native size, and the cut breaks waverley-city-w4.test.ts:29's ruling, one alpha cut, the clump's rim: withdrawn.)
type Pt=[number,number];

/** A back row on the East bank's top terrace, behind the mapped rows and W37's fill (waverley-city-ground.ts EAST_BANK_FILL), where the
 *  Scott view sees Princes Street's fronts between the crowns. MEASURED, Node projection from the Scott eye (-240, 5.81, 10) on 0cbce0ad:
 *  the fronts show at x 170-330, y 340-560 and x 390-560, y 480-580; trees here (ground 14.1-14.3 m, clear of every footprint by a crown)
 *  stand at view x 200-500, their crowns' right edges left of x 530 (the monument stands at x 575-735). Park limes and sycamores of the
 *  mapped trees' size (TREE_SIZE.tree), seated as a mapped tree is. Positions and heights ASSUMED. */
export const WAVERLEY_W39_BANK_BACK=[{at:[-222,-58] as Pt,height:14},{at:[-210,-60] as Pt,height:13.5},{at:[-200,-55] as Pt,height:14},{at:[-193,-60] as Pt,height:13}] as const;
/** Pass 2 (landing scorer, w39 p1: the fronts still show through at Scott view x 315-337, y 546-557; x 410-417, y 555-570; x 480-525,
 *  y 505-585): an understorey of foliage masses on the terrace behind the back row, `full` (leaves to the ground, no trunk: 18 faces
 *  each), a wood tree's species size, the crown its spread (CROWN_SPREAD.wood). MEASURED, Node projection from the Scott eye: they stand
 *  at view x ~320, ~410 and ~475, clear of every footprint by a crown, left of the monument (x 575). Positions ASSUMED. */
export const WAVERLEY_W39_BANK_UNDER=[{at:[-207,-57] as Pt,height:10},{at:[-197,-59] as Pt,height:10},{at:[-188,-63] as Pt,height:10.5}] as const;
