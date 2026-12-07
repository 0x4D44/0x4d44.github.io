// Wave 43, Mound platform ends and ballast (S3; station baselines 38ed197f s1 and s2):
//  1. Both: "the Mound ramps read as clean uniform pale slabs" (wv-waverley-bridge-mound x 40-1180 y 540-715). The cause: wave 41 laid the
//     ramps at 1:24 (WAVERLEY_W41_RAMPS.grades), whose normal tilts 1 - cos(atan(1/24)) = .00087 off the vertical, under the .0008-.002
//     gate every ramp term was keyed on (waves 27, 37, 39; a 1:24 ramp scored .009 of it), so the asphalt, the per-ramp tone, the tread and
//     the toe waves 37-40 set from R-wv2-b all fell off and the ramps drew as the level deck. `tilt`: the one gate they now share, under
//     the gentlest grade laid; plus grime toward each toe and a squared tarmac repair on some ramps (waverleyW43RampGlsl).
//  2. s1: "the ballast around the ends is flat brown with drawn white rail lines" (x 0-1280 y 560-800): the west fans' ballast toward
//     R-wv2-b's red-brown at its ratio to the bridge parapet, and the distant rails' lines a dull steel, not white.
// Shader and colour only: no triangles, no draws.

/** Item 1, the gate. 1 - n.y of a sloping paving face (a ramp) from `tilt[0]` to `tilt[1]`; a level top is 0 (float error ~1e-7) and the
 *  gentlest ramp laid, 1:24, is .00087 (MEASURED: waverleyStationPlan's Mound ramps run 26.8 m for 1.115 m of rise). */
export const WAVERLEY_W43_TILT=[.0002,.0005] as const;

/** Item 1, grime and repairs (ASSUMED tones, read off R-wv2-b in memory: the ends darker toward their feet, where the ballast's dust and
 *  the drainage lie, and one ramp carries a dark squared pad across most of its width). `toe`: the last `toe.from` share of a ramp's
 *  length to its foot eased to `toe.dark` times its tone, a shade browner (`toe.warm`). `pad`: on ramps whose hash passes `pad.share`,
 *  one squared repair `pad.width` of the head's width, `pad.len` [min, max] m long, starting `pad.at` [min, max] of the length down,
 *  `pad.tone` times, with crisp edges (a pixel's soft). */
/* Pass 3 (the w43-ramps p1 score, the lead's ask: every ramp uniformly dark, R-wv2-b's concrete ends 0.75-1.0 of the deck and only its tarmac
 * patches about 0.6; a hard tone step at the knee, Mound x 150-250 y 626-634, x 350-575 y 624-630): the ramps' tone lifted (waverley-w39-
 * platforms.ts), the pads `tone` .72 -> .5 (about 0.6 of the deck), the toe .72 -> .8, and `knee`: over the first `knee.len` m down from
 * the head the ramp eases from `knee.k` (its albedo about the deck's) to its own; `night` 2.2 -> 1.3 for the lifted tone (own capture p2:
 * 2.2 left the ramps 14-20 luma against BASE's 15). */
/* Pass 4 (the w43-ramps p2 score, the lead's ask: only ramp 3 showed a pad, mid-ramp with pale concrete below it; R-wv2-b has dark pads on
 * more than one end, at the level foot): every ramp a pad (`share` .5 -> 1), its foot `gap` [min, max] m above the toe (was `at` .2-.45
 * of the length down from the head), `width` .7 -> .6 for the narrower foot; never inside the knee. */
export const WAVERLEY_W43_RAMPS={night:1.3,knee:{len:3,k:3.6},toe:{from:.45,dark:.8,warm:.04},pad:{share:1,width:.6,len:[3,6] as const,gap:[.8,2.4] as const,tone:.5}} as const;

/** Item 2 (MEASURED, wv-waverley-bridge-mound on BASE 38ed197f and R-wv2-b at full size, median sRGB in the same areas): R-wv2-b's ballast
 *  123,89,75 / 106,77,65 / 99,74,65 (hue 16-18 degrees, saturation .34-.39), luma 79-95 against the North Bridge parapet's 168 (0.47-0.57);
 *  BASE's ground between the fans 121,100,89 (hue 21, saturation .26), luma 104 against its parapet's 169 (0.62). `ground`, `ballast`:
 *  linear factors on wave 28's west tints (WAVERLEY_W28_TRACKBED.ground.tint, .ballast.tint), for about 120,86,72 between the fans (luma 90,
 *  0.53 of the parapet, hue 17, saturation .4). `rails`: the distant rails' line colour by day (sRGB; was 0xc3c8cc, a cool near-white
 *  that drew every rail as a white wire): R-wv2-b's rails are dark rust-brown sides under a thin bright head, 1-2 px from the Mound. */
/* Pass 2 (own capture p1, MEASURED the same box: 118,80,66, hue 16, saturation .44 against the photo's .34-.39, luma 87, 0.51 of the
 * parapet): the factors eased, ground [.98, .73, .65] -> [.97, .77, .73], ballast [.98, .75, .7] -> [.98, .77, .73]. */
/* Pass 3 (the w43-ramps p1 score: the rails still pale lines in the Mound view; MEASURED own capture p2, the lines' pixels over open ballast
 * 159,152,141 against the ballast's ~90): `rails` 0x8f887e -> 0x6e675f (about 115 rendered), a dark steel line; the rail heads' own
 * lit top (WAVERLEY_W36_TRACKS.rail) keeps the bright top where it is wider than the line. */
/* Pass 4 (the w43-ramps p2 score: the distant lines still thin light threads, p99 about 135 over ballast about 80): `rails` 0x6e675f ->
 * 0x686159, as far down as the night line (WAVERLEY_W28_NIGHT.rails 0x24272b) stays under 0.4 of it (waverley-w27-platforms.test.ts). */
export const WAVERLEY_W43_BALLAST={ground:[.97,.77,.73] as const,ballast:[.98,.77,.73] as const,rails:0x686159} as const;

const f=(x:number)=>x.toFixed(4);

/** GLSL inside wave 39's ramp branch (waverley-w39-platforms.ts), on its nearest ramp's frame: `w39Along` m down from the head, `w39Across`
 *  m off the centre line, `w39Sz` (half width, length, seed), `w39Aa` a pixel's soft (m), `w39H4` a per-ramp hash; multiplies `w39K`. */
export function waverleyW43RampGlsl():string{
 const T=WAVERLEY_W43_RAMPS.toe,P=WAVERLEY_W43_RAMPS.pad;
 return `
  // waverley-w43-ramps-begin (WAVERLEY_W43_RAMPS)
  {
   w39K = mix(vec3(${f(WAVERLEY_W43_RAMPS.knee.k)}), w39K, smoothstep(0.0, ${f(WAVERLEY_W43_RAMPS.knee.len)}, w39Along)); // the knee eased into the deck
   float w43T = smoothstep(${f(T.from)} * w39Sz.y, w39Sz.y, w39Along);
   w39K *= mix(vec3(1.0), ${f(T.dark)} * vec3(1.0 + ${f(T.warm)}, 1.0, 1.0 - ${f(T.warm)}), w43T);
   float w43H = fract(sin(w39Sz.z * 17.31 + 7.7) * 43758.5453);
   if (w43H < ${f(P.share)} + 0.001) {
    float w43Len = mix(${f(P.len[0])}, ${f(P.len[1])}, fract(w43H * 31.7));
    float w43At = max(w39Sz.y - mix(${f(P.gap[0])}, ${f(P.gap[1])}, fract(w43H * 57.3)) - w43Len, ${f(WAVERLEY_W43_RAMPS.knee.len)}); // toward the level foot
    vec2 w43Q = abs(vec2(w39Along - w43At - 0.5 * w43Len, w39Across)) - vec2(0.5 * w43Len, ${f(P.width)} * w39Sz.x);
    float w43In = 1.0 - smoothstep(-w39Aa, w39Aa, max(w43Q.x, w43Q.y));
    w39K *= mix(1.0, ${f(P.tone)}, w43In);
   }
  }
  // waverley-w43-ramps-end`;
}

/** Night (item 2): after dark the west ballast's wave-43 day factors are taken back out (`k` its weight, GLSL), before the light, so the
 *  night trackbed keeps wave 28-38's tuned tone (own capture p1: the red-brown under the blue moonlight read magenta, 15,9,16 against
 *  BASE's 15,15,25, MEASURED wv-waverley-bridge-mound night x 1000-1200 y 700-780). In the night program only (waverley-night.ts). */
export function waverleyW43TrackbedNight(part:'ground'|'ballast'|'sleepers',k:string):string{
 if(part==='sleepers')return '';
 return `\n  diffuseColor.rgb *= mix(vec3(1.0), vec3(${WAVERLEY_W43_BALLAST[part].map(x=>f(1/x)).join(', ')}), ${k}); // wave 43: the day's red-brown factors out after dark (waverley-ramps-w43.ts)`;
}

/** Night (item 1): after dark the ramps' albedo lifted `night` times (GLSL weight `k`), before the light, so restoring their day tone
 *  (0.6-0.7 of the deck's luma) does not leave them near-black slabs under the lamps (own capture p1, MEASURED wv-waverley-bridge-mound
 *  night x 100-520 y 640-690: 7 luma against BASE's 15, when the ramps drew as the level deck). ASSUMED, set from that capture. In the
 *  paving's night program only (waverley-night.ts). */
export function waverleyW43RampNight(k:string):string{
 return `
// waverley-w43-ramps-night-begin (WAVERLEY_W43_RAMPS.night)
{
 vec3 w43Up = normalize((viewMatrix * vec4(0.0, 1.0, 0.0, 0.0)).xyz);
 float w43Ramp = smoothstep(${f(WAVERLEY_W43_TILT[0])}, ${f(WAVERLEY_W43_TILT[1])}, 1.0 - dot(normalize(vNormal), w43Up));
 diffuseColor.rgb *= mix(1.0, ${f(WAVERLEY_W43_RAMPS.night)}, ${k} * w43Ramp);
}
// waverley-w43-ramps-night-end`;
}
