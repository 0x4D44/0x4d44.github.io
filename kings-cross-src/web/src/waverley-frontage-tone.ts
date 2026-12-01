// Wave 21 (F6): the Balmoral's day stone tone by face, one rule for the facade, the hotel's own stone in the shared paint and the tower,
// so walls, gables, stacks and the tower take it together (no seam at the cornice: the wave-14/15 lesson). By full day only: the night
// programs never include it (waverley-frontage.ts compiles it into the day programs alone), so the night keeps main's shader bytes.
/** Wave 21 (F6, both frontage baselines 8987e54d; R-wv2-b, R-wv2-a2). Linear multipliers on the stone's colour, by face (world normal):
 *  - `west` (wv-waverley-bridge-mound x 50-280 y 220-400: HSL lightness 0.44 hue 33, honey; R-wv2-b about 0.49): lighter, blue up the
 *    most, so the honey greys toward the photo's grey-pink sandstone; the soot (the weathering's own darkening) scales with it.
 *  - `south` (the Mound view's south return, x 390-520 y 220-400: 0.48 hue 36; R-wv2-b about 0.55 hue 30): lighter again, with a slight
 *    grey-pink cast (red over green, blue up most).
 *  - `street` (the North Bridge and Princes Street fronts, wv-balmoral-east-end: upper wall MEASURED (58,51,42), hue 34, a dark taupe;
 *    R-wv2-a2 keeps a reddish warmth up the wall): `low` under `fade[0]` m over the street (P), lifted a little at its own hue (wave 20
 *    already warmed the ground floor), `high` from `fade[1]` m up, lifted and redder, kept short of wave 16's terracotta (hue 26,
 *    saturation 0.53): MEASURED aim hue 22-28, saturation under 0.3.
 *  ASSUMED multipliers, tuned from captures against the photos' boxes. */
export const BALMORAL_W21_TONE={west:[1.24,1.2,1.38] as const,south:[1.3,1.25,1.46] as const,
 street:{low:[1.25,1.24,1.28] as const,high:[1.45,1.29,1.36] as const,fade:[5,12] as const}} as const;
/** BALMORAL_W21_TONE as GLSL for a Lambert fragment program after its colour or map step: needs `vNormal`, `vViewPosition` and the
 *  hemisphere light. `gate` (a GLSL float) limits it to the hotel's stone; `P` is the hotel's street level (m). By full day only (none
 *  under sky luma 0.3); west and south above the street only (the steps' walls below keep their tone). */
export function balmoralTone21(gate:string,P:number):string{
 const T=BALMORAL_W21_TONE,f=(v:number)=>v.toFixed(3),v3=(a:readonly number[])=>`vec3(${a.map(f).join(',')})`;
 return `
// balmoral-tone-21-begin
#if NUM_HEMI_LIGHTS > 0
 {
  float tFull = smoothstep(0.3,0.45,dot(hemisphereLights[0].skyColor,vec3(0.2126,0.7152,0.0722)))*(${gate});
  vec3 tN = normalize((vec4(vNormal,0.0)*viewMatrix).xyz);
  float tH = (cameraPosition - vViewPosition*mat3(viewMatrix)).y-${f(P)};
  float tAbove = smoothstep(-1.0,1.0,tH);
  vec3 tM = mix(vec3(1.0),${v3(T.west)},smoothstep(0.45,0.8,-tN.x)*tAbove);
  tM *= mix(vec3(1.0),${v3(T.south)},smoothstep(0.45,0.8,tN.z)*tAbove);
  float tStreet = max(smoothstep(0.45,0.8,-tN.z),smoothstep(0.45,0.8,tN.x));
  tM *= mix(vec3(1.0),mix(${v3(T.street.low)},${v3(T.street.high)},smoothstep(${f(T.street.fade[0])},${f(T.street.fade[1])},tH)),tStreet);
  diffuseColor.rgb *= mix(vec3(1.0),tM,tFull);
 }
#endif
// balmoral-tone-21-end`;
}
