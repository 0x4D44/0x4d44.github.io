// Wave 41, Calton (C4, C6; both 9aad319c city baselines, wv-calton-hill-d2 against R-wv3-d2, wv-calton-hill-panorama against R-wv3-c):
//  1. Gorse (d2 x 690-1120, y 320-392) "square-pixel camouflage blocks, ochre-orange": the gold mask's edge widened to about a pixel
//     (no stair-stepped hard edges), its noise turned off the screen's axes, the gold a more saturated yellow and the gaps an olive-tan
//     near the photo's ratio to the gold (WAVERLEY_W41_GORSE).
//  2. Calton crag (d2 x 190-420, y 375-460) "a smooth terracotta slab": the crag's tones darker and less red (WAVERLEY_W41_CRAG).
//  3. The panorama's far hill (x 0-450, y 338-385) "a pale grey-white mound": its own colours bluer and more saturated, as R-wv3-c's
//     hazed far hills (WAVERLEY_W41_FAR).
// No triangles, no draws: tones and one shader edge only.

/** Gorse. MEASURED (9aad319c capture, d2 x 760-1080, y 330-372, land pixels; R-wv3-d2 x 900-1330, y 320-362): the gold pixels (hue
 *  28-70, sat over .45) hue 38, sat .63, luma 146 against the photo's hue 40, sat .74, luma 126; the rest luma 79 (.54 of the gold)
 *  against the photo's 102 (.81 of it), an olive-tan (hue 44, sat .26). The 2x crop's blocks are the mask's crisp edge (.08 of noise,
 *  under a pixel at 1.6-1.9 km, 1.6 m a pixel at d2's fov 42.1) stepping along the value noise's lattice, which hillFace lays along the
 *  screen's axes. So: the mask's half-edge is at least `aa` noise units per metre a pixel spans (a pixel's span from its distance at
 *  `px` radians, d2's), about a pixel wide; the noise turned `turn` degrees in the face plane; the gold (linear) hue 41 at full
 *  saturation; the gaps (`scrub`, `grass`) an olive-tan about 2.3 times BASE's dark scrub. ASSUMED tones, to the measured ratios. */
// Landing pass 2 (w41 p1 scorer, its box: the gorse sat .34, share .43 against R-wv3-d2's .50, .48; the soft edges and olive-tan gaps
// lowered the patch/gap contrast): the gaps (`scrub`) a dark green, as R-wv3-d2's, and the mask lifted .14 (was .1) for the share
export const WAVERLEY_W41_GORSE={gold:[.47,.215,.003] as const,scrub:[.06,.085,.03] as const,grass:[.1,.095,.045] as const,aa:.045,px:.00096,turn:35,lift:.16} as const;
// own capture c1 (MEASURED, the same box): the gold share fell .54 to .28 (the photo's .58) with the turned noise and softer edge;
// the mask's value lifted `lift`, so the share comes back without moving the pinned edge (HILL_COVER.seat.edge)
// own capture c2: at .05 the share .38; `lift` .1
// W42 C4 landing pass 2 (waverley-hills-w42.ts WAVERLEY_W42_GORSE): `lift` .14 to .16, the share toward R-wv3-d2's
const f=(v:number)=>v.toFixed(5);
/** GLSL for the seat cover (waverley-salisbury.ts seatCover): `w41GorseTurn( p )` turns the hill-face noise domain, `w41GorseEdge( v,
 *  w, e0, e1 )` the gold mask with its edge at least a pixel wide at world point w. Needs three's `cameraPosition` uniform. */
export function w41GorseGlsl():string{
 const G=WAVERLEY_W41_GORSE,a=G.turn*Math.PI/180;
 return `// waverley-w41-gorse-begin (WAVERLEY_W41_GORSE)
vec3 w41GorseTurn( vec3 p ) { return vec3( ${f(Math.cos(a))} * p.x - ${f(Math.sin(a))} * p.y, ${f(Math.sin(a))} * p.x + ${f(Math.cos(a))} * p.y, p.z ); }
float w41GorseEdge( float v, vec3 w, float e0, float e1 ) {
 float h = max( 0.5 * ( e1 - e0 ), length( w - cameraPosition ) * ${f(G.px)} * ${f(G.aa)} );
 return smoothstep( 0.5 * ( e0 + e1 ) - h, 0.5 * ( e0 + e1 ) + h, v + ${f(G.lift)} );
}
// waverley-w41-gorse-end
`;
}

/** Calton crag. MEASURED (9aad319c capture, d2 x 200-410, y 380-455, rock pixels, red over green: (63,50,34), hue 33, sat .46, luma 52,
 *  1.02 of the Governor's House walls' 51; R-wv3-d2 x 225-510, y 330-430: (69,61,45), hue 41, sat .35, luma 62, .69 of its walls' 90).
 *  So the crag's five tones (CALTON_CRAG.tones, which the ground ramp's rock takes as its mean, CALTON_ROCK_FACE) about 0.75 of the W31
 *  value (mean luma 82 to 63; c1: 73) and less red: red 10-11 over green (the W29 pin's floor), the blue 12-16 under the green. ASSUMED.
 *  The W26/W29 pin (waverley-city-w26-calton.test.ts:53 and :55) holds the rest: the value no lower than .9 of the W26 tones (58), and
 *  red at least 10 over green, so the photo's hue 41 and saturation .35 cannot be reached at this value. */
// own capture c1 (MEASURED, the same box: at mean luma 63 the rock fell 52 to 31, a saturated chocolate, sat .56): the tones at about
// 0.89 of W31's (mean luma 73), red 10-11 over green, for the rock near 40 (.75 of BASE)
// Landing pass 2 (w41 p1 scorer: the rock luma 40 against the photo's ~61, crag/wall .71 against .85, now a little too dark): the tones
// back near W31's value (mean luma 81), red at the pin's floor (10 over green) and the blue 14 under the green, a greyer olive-brown
export const WAVERLEY_W41_CRAG={tones:['#5a5042','#5e5446','#574d40','#5c5244','#594f41']} as const;

/** Far hills. MEASURED (9aad319c capture, panorama x 0-280, y 345-375: (159,169,176), hue 206, sat .10, .83 of the sky above them, 200;
 *  R-wv3-c x 0-300, y 180-200 and x 1300-1600, y 190-215: (200,212,228), hue 213-215, sat .11-.13, .85 of its sky; in rows, .87 at the
 *  ridge to .75 at the foot). The value already matches; the hue and saturation do not: the capture's hill is less saturated than its
 *  sky (.10 against .19), so it reads grey-white. The far hills' own colours (FAR_COLOURS, linear) bluer and a little darker, so under
 *  FAR_AIR's veil they read as a hazed blue-grey hill, hue about 213. ASSUMED tones; the photo's hills are blue haze, not green. */
/** Landing pass 2 (w41 p1 scorer: the far hill, luma ~165, wants a darker, bluer silhouette against the sky; MEASURED, R-wv3-c x 0-300,
 *  rows y 170-250: .87 of the sky at the ridge to .75 at the foot, about .80; R-wv3-c2's far hill is snow under a blown sky, no reading):
 *  the hills' own colours about .6 of pass 1's, so under FAR_AIR's veil (.6 of the haze) the hill sits near .75 of the sky. By day only:
 *  after dark the capped hills veil fully to their dark target (waverley-backdrop.ts airTarget), so their own colour does not show. */
export const WAVERLEY_W41_FAR={far:[.045,.063,.095] as const,farGold:[.07,.072,.085] as const,farWood:[.033,.045,.068] as const} as const;
