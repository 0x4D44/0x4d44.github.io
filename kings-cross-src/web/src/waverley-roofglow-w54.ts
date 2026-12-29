// Wave 54, station roof from above at night (S1 night): the roof glow pooled along each row at the pendants' pitch, and carried to the
// far rows across the whole width. Shader only (inside wave 52's block, waverley-roofglow-w52.ts): no texture tap, no loop, no geometry.

/** Wave 54, S1 night (540e195d station baselines s1/s2 and the W53 roofglow2 p2 score, wv-roof-from-north-bridge: "the near planes
 *  (x 575-1000 y 485-600) are two evenly lit tan rectangles; across the plane the light varies only about +-10 (47-68); the glow needs
 *  lamp-spaced pools along the length with dark gaps at least 40% below the pool peak" and "the far rows (x 450-1250 y 390-480) warm
 *  only on the left; right of about x 900 they stay flat dark blue").
 *  - `pitch`, `z0`, `skew`: the pendant rows along a roof row (world z, along the ridges). MEASURED on the scene's own lamp list
 *    (waverley-station.ts platformLampHeads, own .scratch/map5.ts): under the ridge at x 102 the pendants stand at z 13.3 and 24.0, at
 *    x 90 16.5 / 27.0, x 78 19.6 / 30.2, x 66 22.6 / 33.5, x 42 28.8 / 40.0 - 10.7 m apart, the rows shifting +.26 m in z per metre west
 *    (the platforms' skew). Each bay (the two slopes either side of one ridge, which the pendant under that ridge lights) takes the
 *    phase at its ridge, so the pools run straight across a bay.
 *  - the glow along a row: `gap` of its level midway between two pendant rows, `peak` over one, the bell `0.5+0.5cos` to the power
 *    `shape`; where the pitch is under `aa` (cycles per pixel) on screen the bell gives way to its mean, so it never aliases.
 *  - `floor`: the far rows (MEASURED, own .scratch/map4.ts: under the roof at x 35-75, z -5..-45 the light map holds no lamp, and the
 *    W53 reference columns are dark there too, so those rows got only the .011 dark floor) take at least this much of the hall's light,
 *    over W53's distance fall (none near, all of it by WAVERLEY_W53_ROOFGLOW.fall[1]); ASSUMED: the tracks under the roof lit too.
 *  ASSUMED levels (no night reference photo). */
// Pass 1b (own rg3a capture; peak 1.3 / gap .3 / shape 1.5 / floor .6): the pools read (y 505-515 peak 103, gaps 35-39 luma), but the
// near box's p90 fell 81 -> 61 and the peak broke wave 52's dimness pin (122 luma at its test pane, cap 107); the far rows right of
// x 900 moved only p50 12.1 -> 13.9: there W52's `see` gate (.2-.45) passes the slopes facing the eye at ~.5 and those facing away at
// ~0 (eye cosine .36 / .23, computed for x 45 z -25 from the frozen camera). So: peak 1.05, gap .25, the bell broader (shape .7), the
// floor 1, and the far rows pass from cosine `see` (mixed in over W53's fall).
// Pass 2 (W54 p1 score: isolated near-white single-pixel pinpricks on the night glass in every changed view, d2 0 -> 21; MEASURED own
// cap-rg3a and cap-rg3b: the same 37 pixels in both, whatever the bell's power, so not the shape): at the middle of a gap
// 0.5+0.5*cos rounds a hair below zero on the GPU and pow() of a negative base is NaN, drawn white. The base is clamped at zero.
// The near box's mean fell (39.3 -> 35.2): gap .25 -> .4 and the bell broader (shape .7 -> .5), still >= 40% below the peak.
export const WAVERLEY_W54_ROOFGLOW={pitch:10.7,z0:13.3,ridge:102,skew:.26,gap:.4,peak:1.05,shape:.5,aa:[.15,.35] as const,floor:1,
 see:[.05,.25] as const} as const;

const f=(v:number)=>v.toFixed(4);

/** GLSL: `w54Pool`, the factor on wave 52's glow along the row (world position `pos`, the profile's `pitch` and `phase`, m). */
export function w54RoofPool(pos:string,pitch:number,phase:number):string{
 const Q=WAVERLEY_W54_ROOFGLOW;
 let m=0;for(let i=0;i<512;i++)m+=(.5+.5*Math.cos(2*Math.PI*(i+.5)/512))**Q.shape/512;
 const mean=Q.gap+(Q.peak-Q.gap)*m; // the bell's mean over a cycle
 return `  // wave 54 (waverley-roofglow-w54.ts): pooled along the row at the pendants' pitch, phase taken at the bay's ridge
  float w54Ridge = ${f(phase)}+${f(pitch)}*(floor((${pos}.x-${f(phase)})/${f(pitch)})+0.5);
  float w54U = (${pos}.z-${f(Q.z0)}-${f(Q.skew)}*(${f(Q.ridge)}-w54Ridge))/${f(Q.pitch)};
  float w54B = max(0.5+0.5*cos(6.2831853*w54U),0.0); // never below zero: pow() of a negative base is NaN (W54 p1's white pinpricks)
  float w54Pool = mix(${f(Q.gap)}+${f(Q.peak-Q.gap)}*pow(w54B,${f(Q.shape)}),${f(mean)},smoothstep(${f(Q.aa[0])},${f(Q.aa[1])},fwidth(w54U)));`;
}
