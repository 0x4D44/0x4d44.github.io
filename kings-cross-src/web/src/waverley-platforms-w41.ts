// Wave 41, platforms (S3; station baselines 9aad319c s1 and s2, both): "on every Mound ramp the yellow stripes run right down to the toe,
// and the ramps are short and blunt (wv-waverley-bridge-mound x 110-1170, y 600-672); wv2-b's ramps taper over a longer run."
// Geometry only: the same quads per ramp (no triangles, no draws), each ramp laid longer and narrower at its foot.

/** The end ramps' run and taper (waverleyPlatformRamps). R-wv2-b from the Mound (read in memory, ASSUMED from the photo's proportions; no
 *  Waverley drawing): each ramp falls over roughly three to four times its head's width and draws in to about two thirds of it at the toe;
 *  BASE's 1 in 8 runs about 9 m off a 4-5 m head, square-ended. `grades`: the falls tried, longest first, per platform end (1 in n of the
 *  deck's 1.115 m over the ground): the first that keeps clear of every track (WAVERLEY_STRUCTURE rampTrack) and off every other platform
 *  is laid, so no ramp is lost (1 in 8, wave 5's, is still the last tried). `taper`: each foot corner drawn in along the end edge by at
 *  least this share of the head's half width before the track clearance draws it in further. ASSUMED. */
/* Pass 2 (own capture p1, wv-waverley-bridge-mound: the ramps about 20 px longer, but from the Mound they run toward the eye, so the
 * nearer foot drawn in to 0.7 of the head still read as wide as the head, blunt): grades [18 .. 8] -> [24 .. 8], `taper` .3 -> .55 (the
 * foot about 0.45 of the head, never under rampMin). */
export const WAVERLEY_W41_RAMPS={grades:[24,20,16,12,10,8] as const,taper:.55} as const;

/* s2's item 3 ("a near-white band between the tactile strip and the coper", wv-platform-11-east x 860-1000 y 560-800) is withdrawn after
 * pass 2. MEASURED on R-wv1-b2 (rows 1100-1180): deck 163, band 199, coper 212 (band 1.22 x the deck, 0.94 x the coper). MEASURED on BASE
 * 9aad319c: wv-platform-11-east (row 720) deck 184, band 198, coper 183; wv-north-bridge-side (row 700) deck 145, band 140, coper 194. So the
 * band is already under the photo's ratio to the deck in both views; in wv-platform-11-east it is the coper that is dark (1.0 x the deck
 * against the photo's 1.3), not the band that is pale. Passes 1-2 darkened the band to 0.76 (linear) and it read as a dark grey stripe
 * against the deck in wv-north-bridge-side (113-138 against 145). Left for the lead (the coper tone is wave 37's, WAVERLEY_W37_COPER). */

/** Pass 3 (own capture p2, wv-waverley-bridge-mound x 1020-1060 y 590-640: on the narrow far ramp, foot 1.3 m, the two flanks' warning
 *  strips, each 0.6-1.0 m in, crossed in a yellow X): an offset `s` m in from a flank at the head is `s` times foot / head at the foot. */
export function w41FootOffset(head:number,foot:number,s:number):number{return s*Math.min(1,foot/head);}
