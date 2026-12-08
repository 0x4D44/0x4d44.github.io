// Wave 41, S2 roof from below (station baselines 9aad319c s1 and s2, both, gap 1: "one small X-and-gusset band repeats in every bay",
// wv-platform-5-west x 0-1280 y 150-300; "b and b3 show larger, open riveted trusses").
//
// The gutter girders (the transverse lattice under every furrow, waverley-station-structure.ts latticeGirder) were square panels each
// crossed by both diagonals, the same in every bay. R-wv1-b3 (read in memory, never copied): the big transverse truss reads as long
// panels with ONE diagonal each between verticals, the sky open between them. So in the Waverley detail each gutter girder is now a
// truss of longer panels with a single diagonal a panel, and the bays differ: the panel length and the diagonals' run (Warren, or
// sloping down toward the middle as a Pratt truss) are taken per furrow from a hash of its x, so neighbouring bays do not repeat.
// Fewer members, so fewer triangles (no triangle or draw is added). Sizes ASSUMED, read off R-wv1-b3.

import {WAVERLEY_ROOF_PROFILE} from './waverley-roof.ts';

/** `panel`: a gutter girder's panel length as a multiple of its clear depth (WAVERLEY_STRUCTURE.gutterGirderDepth - chordDepth, the old
 *  square panel), one of these per furrow (ASSUMED, R-wv1-b3's long panels). `pratt`: the share of furrows whose diagonals slope down
 *  toward the girder's middle; the rest are Warren (alternating), starting up or down by the hash. */
// Wave 43 (waverley-lattice-w43.ts; the 38ed197f baselines, both: the same small lattice in every bay): the panels longer and further
// apart in length, 1.25/1.5/1.75 -> 1.3/1.8/2.3, so the trusses read open and the bays plainly differ; ASSUMED, read off R-wv1-b3.
export const WAVERLEY_W41_TRUSS={panel:[1.3,1.8,2.3] as const,pratt:.4} as const;

/** The hash of a furrow (its gutter line's x, m), in [0, 1). */
export function w41FurrowHash(x:number,salt=0):number{
 const s=Math.sin(Math.round(x*10)*12.9898+salt*78.233)*43758.5453;return s-Math.floor(s);
}

/** The truss of the gutter girder on furrow `x`, `length` m long (the steel it is panelled for), `clear` m between its chords: `n`
 *  panels, and `diag(i)` for panel i, 0 the diagonal rising from the panel's start (start at the bottom chord) and 1 falling from it. */
export function w41GutterTruss(x:number,length:number,clear:number):{n:number;diag:(i:number)=>0|1}{
 // the panel length steps round the three furrow to furrow (the furrow's index, its x over the roof's pitch), so no two
 // neighbouring bays share it; the diagonals' run is the hash's
 const T=WAVERLEY_W41_TRUSS,k=Math.round(x/WAVERLEY_ROOF_PROFILE.pitch),r=T.panel[((k%3)+3)%3]!;
 // wave 43: a girder whose rounding leaves a panel over 1.15 x its length takes one more (the one short girder at 3.55 m, one panel,
 // whose flat ran 4 m end to end: waverley-w13-roof-b.test.ts holds a flat's rivet u to 3 or less)
 const n=Math.max(1,Math.round(length/(clear*r)),Math.ceil(length/(clear*r*1.15))),pratt=w41FurrowHash(x,1)<T.pratt,phase=w41FurrowHash(x,2)<.5?0:1;
 // Pratt: the diagonals fall toward the middle (from the top chord at the end, down to the bottom chord nearer the middle).
 return {n,diag:i=>pratt?((i+.5)<n/2?1:0):(((i+phase)%2) as 0|1)};
}

// Pass 2 (w41 p1 score: LAND, S2 better within the step; the truss still blocks S2):
//  - "some diagonals land on the chord a few px off the post foot" (wv-roof-underside x ~230 y 105-120, and x ~520-560): in a truss each
//    diagonal's centre line now runs to the node, the chord's centre line (latticeGirder), not the chord's face, so it meets the post
//    and the plate there; the chord's 0.3 m sides hide the 0.09 m it runs into the chord.
//  - "flat gusset plates at each node where the diagonals and posts meet the chords (R-wv1-b3)": the post's quad (wave 21's gusset, the
//    same two quads, no triangles) is cut to a flat plate at each chord, `plate` m wide along the chord and `high` m up the post at full
//    width, then tapering over `taper` m into the post's bar, so the diagonals run under a plate, not between two flares;
//  - "rivet rows on the chords and plates": `rows` m up from the chord's face, a dark head every `pitch` m across the plate, `dot` m in
//    radius, at `lit` x the paint, faded where a pixel is coarse (wave 10's rivet), so only the near girders show them.
// Pass 3 (w41 p2 score: HOLD, "the 0.9 m plates read heavy, ~45-50% of a panel, the post a thin waist between two pale trapezoids, a
// chain of solid dog-bones"): the plate `plate` m along the chord (about a quarter of the post spacing or less), full width only `high`
// m up the post and tapering over `taper` m, so the post stays a full-height member and the diagonal's landing shows past the plate's
// edge; the plate at `tone` x the paint (the members' shaded tone, not paler), the post's bar kept. Bounded: only a truss's posts carry
// the plate class `cls` (latticeGirder with a truss); every other detailed gusset keeps wave 21's outline (WAVERLEY_W21_STEEL.gusset).
// `post`: the post's length between the chords (m; the gutter girders' 1.5 m less two 0.18 m chords), which turns the quad's fraction up
// the post into metres. ASSUMED sizes, read off R-wv1-b3.
export const WAVERLEY_W41_GUSSET={cls:13,plate:.4,high:.12,taper:.1,post:1.14,rows:[.045,.1] as const,pitch:.07,dot:.018,lit:.3,edge:.05,tone:.8} as const;

/** GLSL inside the iron profile's gusset branch (ironF the fraction up the post, vIronUv.x metres along the chord from the node):
 *  on a truss plate (class WAVERLEY_W41_GUSSET.cls) sets `gHalf`, the plate's half-width at this height, which wave 21's code cuts and edges. `flat` is the post's
 *  bar width (WAVERLEY_W20_STEEL.flat). */
export function w41GussetHalf(flat:number):string{
 const G=WAVERLEY_W41_GUSSET,f=(v:number)=>v.toFixed(4);
 return `float gEndM = min(ironF, 1.0-ironF)*${f(G.post)};
      if (ironCls > ${f(G.cls-.5)}) gHalf = mix(${f(G.plate/2)}, ${f(flat/2)}, clamp((gEndM-${f(G.high)})/${f(G.taper)}, 0.0, 1.0));`;
}
/** GLSL after the gusset's edge line, a truss plate only: two rivet rows across it and the plate (outside the post's bar) in the
 *  members' shaded tone (multiplies ironK). */
export function w41GussetRivets(flat:number):string{
 const G=WAVERLEY_W41_GUSSET,f=(v:number)=>v.toFixed(4);
 return `if (ironCls > ${f(G.cls-.5)}) { // wave 41: the truss plate's tone and rivet rows (WAVERLEY_W41_GUSSET)
        float w41Px = max(fwidth(vIronUv.x), 1e-4);
        ironK *= mix(1.0, ${f(G.tone)}, smoothstep(${f(flat/2)}-w41Px, ${f(flat/2)}+w41Px, gs));
        float w41R = length(vec2(abs(fract(vIronUv.x/${f(G.pitch)})-0.5)*${f(G.pitch)}, min(abs(gEndM-${f(G.rows[0])}), abs(gEndM-${f(G.rows[1])}))));
        float w41Dot = (1.0-smoothstep(${f(G.dot)}-w41Px, ${f(G.dot)}+w41Px, w41R))*(1.0-step(gHalf-${f(G.edge)}, gs));
        ironK *= 1.0+${f(G.lit-1)}*w41Dot*(1.0-smoothstep(0.03, 0.07, w41Px));
      }`;
}
