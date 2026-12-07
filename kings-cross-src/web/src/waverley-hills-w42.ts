// Wave 42, hills (C4, C6; both e20b453b city baselines, wv-calton-hill-panorama against R-wv3-c / -c2, wv-calton-hill-d2 against R-wv3-d2):
//  1. The panorama's far hill (x 0-450, y 338-385) "a pale grey streaked mound": the far hills' field and wood noise (waverley-backdrop.ts
//     BACKDROP_BREAKUP) is laid in plan, so seen at a grazing 1-2 degrees from 3-8 km each 240 m field is drawn a few pixels tall and
//     the flank reads as horizontal streaks. Its domain is now squeezed along the panorama's line of sight (WAVERLEY_W42_FAR), so the
//     fields and woods read as broad patches on the hill, as R-wv3-c's far hills, not contour streaks. Tones unchanged.
//  2. The panorama slope (x 0-1000, y 580-800) "uniform saturated tufted turf": the turf's greens less saturated and yellower, as rough
//     hill grass, and broken by broad patches of paler bleached grass (WAVERLEY_W42_TURF).
//  3. Arthur's Seat's gorse (d2 x 695-1120, y 320-392) "a camouflage mottle of square blocks": the seat cover's patch cells larger
//     (WAVERLEY_W42_GORSE), so the bloom reads as continuous masses with fewer, broader gaps.
// No triangles, no draws: tones and noise domains only.

/** Far hills. MEASURED (e20b453b capture, panorama x 0-140, y 345-383: hue 213-214, sat .13-.17, luma 141-151 under a 200 sky, .70-.76; rows
 *  with the streaks s.d. 17-21; R-wv3-c x 0-300, y 170-210: hue 213-217, sat .10-.15, .82-.92 of its sky, s.d. 5-8). Hue and value
 *  already match or sit darker; the streaks do not. The panorama's line of sight (`look`, MEASURED: the eye at (365, -301) looking to
 *  (-665, 551), waverley-calton-w40.ts WAVERLEY_W40_CROWNS) foreshortens the plan by about the hill face's grade over the ray's, 4-6 times;
 *  so the noise's along-sight axis is stretched `along` times and its height axis added at `up` per metre, so a field patch is about as
 *  tall as wide on screen. ASSUMED amounts. */
export const WAVERLEY_W42_FAR={look:[-.771,.637] as const,along:4.5,up:1.5,scale:1.6} as const;
// Landing pass 2 (w42 p1 scorer: the hill's internal spread 16.6 luma against R-wv3-c's 7.6): the whole domain `scale` times coarser, so a
// 140 px box holds fewer patches
/** Pass 2 (own capture c1, MEASURED, panorama x 0-140, y 345-375: the streaks gone (row s.d. 17-21 to 2-3 below the ridge), but the hill
 *  still sat .13-.16 under a sat .19 sky, a grey on blue). R-wv3-c (x 0-300, y 180-210): the hills sat .13-.15 under a sat .03 sky,
 *  several times the sky's: the far hills read bluer than the air above them. FAR_AIR's cap is pinned at .6 (waverley-city-w26-calton
 *  .test.ts:72, waverley-city-w3.test.ts:54), so the hills' own colours carry it: `far` and `farWood` at sat about .53 (were .31),
 *  luma .93 and .89 of W41's, `farGold` a blue lean (was .07, .072, .085). ASSUMED, toward the photo's ratio. */
/** Landing pass 2 (w42 p1 scorer, MEASURED: the hill luma 142 under a 201 sky, .71, R-wv3-c .87 (215/248); its saturation .21 against the
 *  photo's .12-.14): `far` sat .36 (pass 1 .52) at luma .0661 (under the W41 test's .6-of-W40 bound, .0742), `farWood` near it (.0508) so
 *  the woods lower the spread, not the mean. The lift itself is FAR_AIR's shade (waverley-backdrop.ts), the cap being pinned. ASSUMED. */
export const WAVERLEY_W42_FAR_COLOURS={far:[.045,.068,.11] as const,farGold:[.05,.062,.1] as const,farWood:[.035,.052,.085] as const} as const;

/** Near turf. MEASURED (e20b453b capture, panorama x 0-800, y 620-800: (91, 111, 46), hue 78, sat .59, luma s.d. 12-18 only from the
 *  tufts). ASSUMED (no photo shows the slope in summer): rough hill grass yellower and less saturated, hue about 72, sat about .45 in the
 *  capture, its mean luma held: `grass` and `dry` (linear; were .05,.088,.02 and .085,.105,.032), and patches of bleached grass (`straw`)
 *  where a noise `cell` m across the line of sight and `cell` x `along` m down it passes `at`, `mix` of the way. Stretched down the
 *  line of sight (the panorama's, as above) so at the slope's grazing 4-17 degrees the patches read as broad soft zones, not bands. */
// Landing pass 2 (w42 p1 scorer: the slope hue 78 to 68, yellower than R-wv3-c's lawns, 83-89): the greens back toward BASE's hue (grass 81
// to 88, dry 65 to 77, straw 55 to 69), the saturation kept (.40, .37, .29), so the slope sits near hue 78-82 at sat .45
export const WAVERLEY_W42_TURF={grass:[.058,.088,.032] as const,dry:[.08,.1,.04] as const,straw:[.095,.104,.052] as const,cell:3.5,along:3,at:[.42,.78] as const,mix:.65} as const;

/** Gorse. MEASURED (e20b453b capture, d2 x 760-1080, y 330-372: gold share .58, hue 41, sat .66; R-wv3-d2 x 900-1330, y 320-362: share
 *  .61, hue 40, sat .74): the share and hue match; the pattern does not: at 1.6-1.9 km (1.6 m a pixel at d2's fov) the 5.5 and 10 m cells
 *  draw the gaps 3-6 px across, a mottle of small blocks. The cells (HILL_COVER.seat.cells, were 75, 24, 10, 5.5 m) about 1.7 times,
 *  so the gold runs in continuous masses with broad scrub gaps 6-11 px across. ASSUMED. */
/** Landing pass 2 (w42 p1 scorer: the gold share .49 by its measure against R-wv3-d2's .64, the gold mustard-ochre; brown blotches on
 *  wv-north-bridge-west x 0-198, y 191-252, where the photo has dark green-brown shade): `gold` (linear) brighter at the same hue band
 *  (42, was 41; luma 1.23 of W41's), its in-patch mottle `mottle` narrowed (was .7-1.25: the dark end read mustard), and the outcrops'
 *  `rock` a dark green-brown shade (was .07,.06,.047). The share itself through WAVERLEY_W41_GORSE.lift (.14 to .16, its test's bound). */
export const WAVERLEY_W42_GORSE={cells:[120,40,17,9.5] as const,gold:[.56,.27,.003] as const,mottle:[.88,1.15] as const,rock:[.042,.046,.026] as const} as const;

const f=(v:number)=>v.toFixed(4);
/** GLSL `vec3 w42FarW( vec3 w )`: the far hills' noise domain (WAVERLEY_W42_FAR). */
export function w42FarGlsl():string{
 const F=WAVERLEY_W42_FAR,[dx,dz]=F.look;
 return `// waverley-w42-far-begin (WAVERLEY_W42_FAR)
vec3 w42FarW( vec3 w ) { return vec3( ${f(-dz)} * w.x + ${f(dx)} * w.z, ${f(F.up)} * w.y, ( ${f(dx)} * w.x + ${f(dz)} * w.z ) / ${f(F.along)} ) / ${f(F.scale)}; }
// waverley-w42-far-end
`;
}
/** GLSL `vec3 w42TurfGreen( vec2 q, vec3 grass )`: the turf's green broken by bleached patches (WAVERLEY_W42_TURF). Needs tuftNoise. */
export function w42TurfGlsl():string{
 const T=WAVERLEY_W42_TURF,[dx,dz]=WAVERLEY_W42_FAR.look;
 return `// waverley-w42-turf-begin (WAVERLEY_W42_TURF)
vec3 w42TurfGreen( vec2 q, vec3 grass ) {
 vec2 s = vec2( ${f(-dz)} * q.x + ${f(dx)} * q.y, ( ${f(dx)} * q.x + ${f(dz)} * q.y ) / ${f(T.along)} ) / ${f(T.cell)};
 float n = 0.7 * tuftNoise( s + 9.1 ) + 0.3 * tuftNoise( s * 2.3 + 4.4 );
 return mix( grass, vec3( ${T.straw.map(f).join(', ')} ), ${f(T.mix)} * smoothstep( ${f(T.at[0])}, ${f(T.at[1])}, n ) );
}
// waverley-w42-turf-end
`;
}
