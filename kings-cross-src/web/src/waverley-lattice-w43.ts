// Wave 43, S2 roof from below (station baselines 38ed197f s1 and s2, both: "the same small X-and-gusset lattice still repeats across
// every bay", wv-platform-5-west x 0-1280 y 150-300; "b3 shows deeper, open riveted trusses").
//
// R-wv1-b3 (read in memory, never copied): the transverse trusses are not all alike. Every few bays a main truss reads heavier, its
// broad riveted web flats plainly wider than the lighter trusses between, and the panels are long, the sky open between the members.
// The gutter girders keep their 1.5 m depth (WAVERLEY_STRUCTURE.gutterGirderDepth, pinned in many tests); instead:
//  - the panels are longer and step round three lengths furrow to furrow (WAVERLEY_W41_TRUSS.panel, wave 41's, lengthened this wave);
//  - every `every`-th furrow is a main truss: its web flats `web` x the broad flat (WAVERLEY_W20_STEEL.flat) and its paint `tone` x the
//    gutter girders' (a shade darker, so the heavier members lead as the primary steel). The same members: no triangle, no draw.
// Pass 2 (own p1 capture: the main trusses did not stand out at native size): tone .86 -> .78; web 1.7 -> 1.6, the most
// that keeps a diagonal's end corners inside the 0.18 m chord on the main trusses' steepest panels (2.2 poked 5 cm under the chord).
// Pass 3 (w43 p1 score: "the darker main trusses are subtle; b3's deep trusses' diagonals clearly dominate"): the web is held at the
// chord limit, so the main trusses lead by tone instead: .78 -> .6 of the gutter girders' paint, a mid steel grey against the pale rest.
// Pass 3b (own p4 capture): with the phase at 0 the main trusses fell at x 288 (overhead) and 252 (y 310-340 in wv-platform-5-west),
// none in the scored band y 150-300: the phase 0 -> 1 puts one at x 264, mid-band (MEASURED from the frozen camera at x 290); those
// furrows take wave 41's 1.8 panel, so the web 1.6 -> 1.5 keeps its corners inside the chord.
// Sizes and the rhythm ASSUMED, read off R-wv1-b3.

import {WAVERLEY_ROOF_PROFILE} from './waverley-roof.ts';
import {w41GutterTruss} from './waverley-underside-w41.ts';

export const WAVERLEY_W43_LATTICE={every:3,web:1.5,tone:.6} as const;

/** Is the gutter girder on furrow `x` (its gutter line's x, m) a main truss? */
export function w43MainTruss(x:number):boolean{
 const k=Math.round(x/WAVERLEY_ROOF_PROFILE.pitch),L=WAVERLEY_W43_LATTICE;return ((k%L.every)+L.every)%L.every===1;
}

/** The gutter girder's truss on furrow `x` (wave 41's panels and diagonals) with its web width factor. */
export function w43GutterTruss(x:number,length:number,clear:number):{n:number;diag:(i:number)=>0|1;web:number}{
 return {...w41GutterTruss(x,length,clear),web:w43MainTruss(x)?WAVERLEY_W43_LATTICE.web:1};
}

/** The paint factor of the gutter girder on furrow `x`. */
export function w43GutterTone(x:number):number{return w43MainTruss(x)?WAVERLEY_W43_LATTICE.tone:1;}
