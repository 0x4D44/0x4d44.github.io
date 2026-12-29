// Waverley wave 54, Castle crag lit rock (C6, C1; the W53 cragscrub pass-3 landing scorer on b08836336: "lift the rock read toward
// R-wv3-a overall: lighter, warmer grey-brown ledges with stronger lit faces against shadowed joints"; s2's 540e195d baseline: "wv3-a
// shows lit grey-brown rock"). No geometry, no draw: the near crag's rock albedo (both rock programs, inside cragScrubW49, before its
// scrub and cushions, so the scrub keeps its colour) lifted by day. After dark (cragScrubDay 0) the rock is as it was.

/** MEASURED (own crops, 1280x800 castle view against R-wv3-a, non-green pixels): in the photo the crag's rock (x 940-1160 y 440-530) has a
 *  median luma 0.97 of the sunlit curtain wall's (x 960-1130 y 395-450) and its lit 30% hue 55 deg, saturation .16; on 540e195d + W53 pass 3
 *  the rock (x 870-1150 y 420-500) is 48 against the wall's 79 (0.61), p90 80 against 106, its lit hue 47 deg, saturation .20. `lift` the
 *  albedo's gain per channel (ASSUMED from those: p90 to about the wall's p90, hue to about 54 deg, saturation about .18; the joints, darker
 *  by the same gain, stay well under the lit faces); scaled by the near weight k and the day level. */
export const CRAG_LIFT_W54={lift:[1.28,1.32,1.32] as const} as const;

const f=(v:number)=>v.toFixed(3);

/** GLSL: `cragLiftW54` the rock's albedo lifted by day at near weight `k`. */
export function cragLiftGlsl():string{
 const L=CRAG_LIFT_W54.lift;
 return `vec3 cragLiftW54( vec3 rock, float k, float day ) { return rock * mix( vec3( 1.0 ), vec3( ${L.map(f).join(', ')} ), clamp( k, 0.0, 1.0 ) * day ); }`;
}

/** The call at the head of cragScrubW49's function (after its k <= 0 return), for the reader and the tests. */
/** Pass 2 (own capture c3 on 5004b91a9: with the crown cover gone the x 878 knob still showed a dark moss ring round its pale upright face,
 *  x 862-905 y 435-457, w49's own clumps on its turned-up upper band): no w49 cover on the W52 knobs and blocks (marked), so they read as
 *  bare rock; their faces keep the W53 masses (cragMossW53, after this). Put just before CRAG_TUFT_CALL. */
export const CRAG_BARE_CALL='cover *= step( vCragTopMark, 0.5 ); // W54 pass 2: the W52 knobs and blocks bare of w49 clumps (waverley-cragscrub-w54.ts)';
export const CRAG_LIFT_CALL='rock = cragLiftW54( rock, k, day ); // W54 (waverley-cragscrub-w54.ts)';
