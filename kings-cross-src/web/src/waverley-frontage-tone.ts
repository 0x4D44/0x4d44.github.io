// Wave 21 (F6): the Balmoral's day stone tone by face, one rule for the facade, the hotel's own stone in the shared paint and the tower,
// so walls, gables, stacks and the tower take it together (no seam at the cornice: the wave-14/15 lesson). By full day only: the night
// programs never include it (waverley-frontage.ts compiles it into the day programs alone), so the night keeps main's shader bytes.
/** Wave 21 (F6, both frontage baselines 8987e54d; R-wv2-b, R-wv2-a2). Per face (world normal) the stone is lifted `lift` times
 *  (linear), then taken `k` of the way to its own luma times a warm grey `tint`, so honey stone greys toward pink while grey stone
 *  (gables, stacks) only warms a little (pass 1's per-channel multipliers, blue up the most, turned the grey gables lavender, MEASURED hue
 *  352 at Mound x 200-260 y 150-185; pass 2's shares, west 0.4, south 0.55, street 0.6, read washed grey, MEASURED wall saturation 0.08
 *  against the photo's 0.15):
 *  - `west` (wv-waverley-bridge-mound x 50-280 y 220-400: HSL lightness 0.44 hue 33, honey; R-wv2-b about 0.49): lighter, less honey.
 *  - `south` (the Mound view's south return, x 390-520 y 220-400: 0.48 hue 36; R-wv2-b about 0.55 hue 30): lighter again, greyer-pink.
 *  - `street` (the North Bridge and Princes Street fronts, wv-balmoral-east-end: upper wall MEASURED (58,51,42), hue 34, a dark taupe;
 *    R-wv2-a2 keeps a reddish warmth up the wall): `low` under `fade[0]` m over the street (P), lifted a little and its wave-20 orange
 *    tamed, `high` from `fade[1]` m up, lifted and redder, kept short of wave 16's terracotta (hue 26, saturation 0.53): aim hue 22-28,
 *    saturation (HSV) under 0.3, in `streetTint`.
 *  Pass 3 (the tone3 score: the south return a touch light and grey, wall L 0.624 against the photo's 0.604; the ground floor of the
 *  east end a slight pink-brown, x 300-940 y 600-700; the tower in the Mound view L 0.39 against the body's 0.59, where R-wv2-b shows
 *  them about equally light): the south lift 1.24 and share 0.2 (were 1.34, 0.3); the street fronts' tint neutral at the foot, rising
 *  to `streetTint` up the wall with the lift, the low share 0.4 (was 0.3 toward `streetTint`; p3b's 0.15 MEASURED only 0.02 greyer), so
 *  the ground floor greys about 0.05;
 *  and the tower's west and south faces lifted `tower` times more (its crown untouched: the crown is not in the gate).
 *  Pass 4 (the tone5 score: the tower's Mound faces a cool grey, MEASURED saturation 0.04 at x 70-190 y 60-170 against the body's
 *  0.10-0.12, and the west face's saturation 0.10 against R-wv2-b's 0.14): the tint warmer (was 1.14,.97,.9) and the tower's extra lift
 *  per channel (was 1.6 on all three), aimed at hue 22-24, saturation 0.09-0.10, lightness 0.44 on the tower, a little under the body.
 *  ASSUMED values, tuned from captures against the photos' boxes. */
export const BALMORAL_W21_TONE={tint:[1.3,.95,.8] as const,west:{lift:1.26,k:.15},south:{lift:1.24,k:.2},tower:[1.44,1.24,1.15] as const,
 streetTint:[1.3,.94,.82] as const,street:{low:{lift:1.22,k:.4},high:{lift:1.38,k:.45},fade:[5,12] as const}} as const;
/** BALMORAL_W21_TONE as GLSL for a Lambert fragment program after its colour or map step: needs `vNormal`, `vViewPosition` and the
 *  hemisphere light. `gate` (a GLSL float) limits it to the hotel's stone; `P` is the hotel's street level (m). By full day only (none
 *  under sky luma 0.3); west and south above the street only (the steps' walls below keep their tone). `tower` (a GLSL float) is 1 on the
 *  tower's stone. */
export function balmoralTone21(gate:string,P:number,tower='0.0'):string{
 const T=BALMORAL_W21_TONE,f=(v:number)=>v.toFixed(3),v3=(a:readonly number[])=>`vec3(${a.map(f).join(',')})`;
 // one face's step: lifted, then toward its own luma in the tint, weighted by the face's share w
 const face=(lift:string,k:string,tint:string,w:string)=>`
  tL = tC*${lift};
  tC = mix(tC,mix(tL,vec3(dot(tL,vec3(0.2126,0.7152,0.0722)))*${tint},${k}),${w});`;
 const S=T.street,ramp=`smoothstep(${f(S.fade[0])},${f(S.fade[1])},tH)`;
 return `
// balmoral-tone-21-begin
#if NUM_HEMI_LIGHTS > 0
 {
  float tFull = smoothstep(0.3,0.45,dot(hemisphereLights[0].skyColor,vec3(0.2126,0.7152,0.0722)))*(${gate});
  vec3 tN = normalize((vec4(vNormal,0.0)*viewMatrix).xyz);
  float tH = (cameraPosition - vViewPosition*mat3(viewMatrix)).y-${f(P)};
  float tAbove = smoothstep(-1.0,1.0,tH);
  float tStreet = max(smoothstep(0.45,0.8,-tN.z),smoothstep(0.45,0.8,tN.x));
  vec3 tC = diffuseColor.rgb;
  vec3 tL = tC;
  vec3 tTower = mix(vec3(1.0),${v3(T.tower)},${tower});${face(`${f(T.west.lift)}*tTower`,f(T.west.k),v3(T.tint),'smoothstep(0.45,0.8,-tN.x)*tAbove')}${face(`${f(T.south.lift)}*tTower`,f(T.south.k),v3(T.tint),'smoothstep(0.45,0.8,tN.z)*tAbove')}${face(`mix(${f(S.low.lift)},${f(S.high.lift)},${ramp})`,`mix(${f(S.low.k)},${f(S.high.k)},${ramp})`,`mix(vec3(1.0),${v3(T.streetTint)},${ramp})`,'tStreet')}
  diffuseColor.rgb = mix(diffuseColor.rgb,tC,tFull);
 }
#endif
// balmoral-tone-21-end`;
}
