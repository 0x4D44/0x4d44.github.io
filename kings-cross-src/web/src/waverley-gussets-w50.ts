// Wave 50, the footbridge gussets (S6) and the column pedestal (S2); both 9fbd9a3b station baselines.
//  1. S6, both: "the gussets along the girder are near-uniform" (wv-footbridge-p11 x 140-1280, y 150-280). Wave 44's four plates differed in
//     shape but not in size (0.07-0.11 m2 a face each), so at native size every panel point read as the same plate. R-wv1-d (read in
//     memory, never copied): the plates grade with the shear, largest over the columns and smallest mid-span between them. Each panel
//     point's plate is now picked by its distance, in panels, from the nearest bearing point (a column under the girder, or a run's end):
//     the bearing post (wave 45, unchanged) at the bearing, a large plate at the next panel point either side, small plates beyond. No
//     triangles: the same four-cornered plates, resized (WAVERLEY_W44_GUSSETS.plates takes these sizes).
//  2. S2, s1: "the pedestal is heavy" (wv-platform-11-east x 480-570, y 515-745). MEASURED on that 9fbd9a3b capture: the near pedestal
//     spreads about 82 px against the shaft's 42 (1.95 shaft widths) and its cornice flares into a cup over a waisted neck. R-wv1-b (read
//     in memory): a straight die about 1.5 shaft widths, a plinth and a cap moulding standing a little proud of it (about 1.6-1.7). The
//     plinth, torus, collar and cornice draw in toward the die and the die straightens; every height (so the gilt bands, panel map and
//     roundels) is kept. No triangles.

/** Item 1, plate sizes [half-width at the chord `foot`, at the head `head`, height `rise`] in metres, ASSUMED (usual riveted lattice
 *  practice; R-wv1-d's plates over the columns about a third of the girder's depth, the mid-span ones small knee plates):
 *  `small` and `slim` the mid-span plates on the top and bottom chords (about 0.04 m2 a face), `large` the plate next to a bearing (about
 *  0.2 m2, five times the small one). Wave 44's were 0.28/0.08/0.2, 0.17/0.1/0.4 and 0.44/0.18/0.13. */
export const WAVERLEY_W50_GUSSETS={
 small:{foot:.16,head:.06,rise:.13},
 slim:{foot:.12,head:.06,rise:.24},
 large:{foot:.5,head:.16,rise:.3},
 /** Panel points from a bearing point that take the large plate. */
 within:1,
} as const;

/** The panels from each of a run's `n + 1` panel points to its nearest bearing point (`bearing[i]` true over a column or at a run's end). */
export function waverleyW50Near(bearing:readonly boolean[]):number[]{
 const n=bearing.length,d=bearing.map(b=>b?0:Infinity);
 for(let i=1;i<n;i++)d[i]=Math.min(d[i]!,d[i-1]!+1);
 for(let i=n-2;i>=0;i--)d[i]=Math.min(d[i]!,d[i+1]!+1);
 return d;
}

/** The plate variant (WAVERLEY_W44_GUSSETS.plates: 0 small, 1 slim, 2 large, 3 the bearing post) at a panel point `near` panels from
 *  the nearest bearing point, on the top chord if `up`. */
export function waverleyW50Variant(near:number,up:boolean):number{
 return near<=0?3:near<=WAVERLEY_W50_GUSSETS.within?2:up?0:1;
}

/** Item 2. The turned pedestal's profile, [height over the deck, radius, paint] (m), as WAVERLEY_W14_PEDESTAL.profile takes it. Was (wave
 *  46) [.252, .252, .232, .22, .205, .234, .202, .25, .25]: widest 1.94 shaft widths, the die tapering .22 -> .205, the cornice flaring
 *  .048 out of the neck. Now widest 1.78 (R-wv1-b about 1.6-1.7), the die straight at 1.55 (R-wv1-b about 1.5; every radius stays over
 *  0.2 m, where waverley-w14-furniture.test.ts counts the round-shaded corners), each moulding 0.02 m or more proud of it. ASSUMED. */
export const WAVERLEY_W50_PEDESTAL_PROFILE:readonly (readonly [number,number,'p'|'g'])[]=[
 [0,.232,'p'],[.16,.232,'g'],[.27,.214,'p'],[.36,.204,'p'],[.82,.201,'g'],[.9,.222,'p'],[.95,.203,'p'],[1.16,.226,'g'],[1.2,.226,'p'],
];
/** The widest point over the shaft's width (0.26 m) this wave allows: R-wv1-b about 1.6-1.7; 9fbd9a3b 1.94. */
export const WAVERLEY_W50_BASE_SPREAD=1.8;
