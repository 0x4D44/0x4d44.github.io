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
/*  Wave 24 (F6, both frontage baselines 915006f2: Mound tower x 95-200 y 60-130 MEASURED (123,108,101), b/r 0.82, and its shaded west
 *  face x 92-125 y 100-170 (98,87,80), mauve beside the body's west wall (132,120,103), b/r 0.78; R-wv2-b shows one sandstone): the
 *  tower's west face (its shaft, clock-bay gables and turrets) a further `towerWest` (linear), lighter and less blue; its sunlit south
 *  face, (201,179,152) b/r 0.76, already the body's hue, is left as it was. ASSUMED values, tuned from captures. */
export const BALMORAL_W21_TONE={tint:[1.3,.95,.8] as const,west:{lift:1.26,k:.15},south:{lift:1.24,k:.2},tower:[1.44,1.24,1.15] as const,towerWest:[1.3,1.36,1.18] as const,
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
  vec3 tTower = mix(vec3(1.0),${v3(T.tower)},${tower});
  vec3 tTowerWest = mix(vec3(1.0),${v3(T.towerWest)},${tower});${face(`${f(T.west.lift)}*tTower*tTowerWest`,f(T.west.k),v3(T.tint),'smoothstep(0.45,0.8,-tN.x)*tAbove')}${face(`${f(T.south.lift)}*tTower`,f(T.south.k),v3(T.tint),'smoothstep(0.45,0.8,tN.z)*tAbove')}${face(`mix(${f(S.low.lift)},${f(S.high.lift)},${ramp})`,`mix(${f(S.low.k)},${f(S.high.k)},${ramp})`,`mix(vec3(1.0),${v3(T.streetTint)},${ramp})`,'tStreet')}
  diffuseColor.rgb = mix(diffuseColor.rgb,tC,tFull);
 }
#endif
// balmoral-tone-21-end`;
}
/** Wave 22 (F1, F3, F6; both frontage baselines d2579a64, R-wv2-a2, R-wv2-b, R-wv1-a). Day-only, like balmoralTone21: compiled into the
 *  day programs alone (waverley-frontage.ts), so the night programs keep main's shader bytes. ASSUMED weights, tuned from captures.
 *  - `slate` (F1, both scorers: east end x 300-560 y 210-350, the mansard planes flat uniform dark cut-outs): the hotel's slate (the
 *    mansard's and the bows' vertex colours) graded up the roof, `foot` times at the cornice's coping (m over P, `from`) to `top` times at
 *    the upper stage's ridge (`to`), so each pitch reads darker at its gutter and catches the sky toward its top; faces tipped further up
 *    (world normal.y over `tilt[0]`) take up to `tilt[1]` more sky. Within `pad` m of the hotel's plan box only.
 *  - `attic` (F6, s1: Mound x 20-530 y 140-230, s2: one flat tone; R-wv2-a2 and R-wv2-b: darker attic gables and stacks): the hotel's own
 *    stone in the paint (gables, dormers, stacks, bows' heads; not the tower) darkened with height from `from` to `to` m over P, to at
 *    most `dark` of its tone, on every face. One smooth function of height, so a stack and the gable it stands on part at no seam.
 *  - `pier` (F3/F6, both scorers: north-bridge-west x 410-490 y 325-395 and x 895-930 y 280-370, warm brown brick-like blockwork; R-wv1-a:
 *    dark grey sooted rusticated ashlar): North Bridge's pier shafts (their paint coursing, NORTH_PIER.fine) taken `grey` of the way to
 *    their own luma, then `tone` (linear); the proud courses' lit tops (world normal.y over 0.5) a further `tops`, so the pale lines
 *    between courses go; a soot that deepens toward the foot (`foot` at the ground, none from `clean` m under the cap) and streaks hashed
 *    every `streak` m along the face; the dressed caps and courses (the dressing colour) `dressing`.
 *  Pass 2 (the p1 capture): the slate's grade wider (foot .72 and top 1.55 read faint), the attic darker (was .62), the pier tone
 *  neutral (p1's .8,.8,.83 MEASURED hue 280 on the far pier, x 900-935 y 290-370). */
export const BALMORAL_W22={slate:{from:26.1,to:36.6,foot:.6,top:1.9,tilt:[.35,.25] as const,pad:2},
 attic:{from:26.5,to:37.5,dark:.55},
 pier:{grey:.85,tone:[.82,.81,.8] as const,tops:.6,foot:.62,clean:6,streak:.9,dressing:.8}} as const;
/** BALMORAL_W22 for the shared paint's day program (after balmoralTone21): `P` the hotel's street level, `box` the hotel's plan box
 *  [x0,z0,x1,z1], `slates` the slate vertex colours (linear), `pierCourse` the pier shafts' paintStone course (NORTH_PIER.fine),
 *  `dressing` the piers' dressing colour (linear). Needs vColor, vPaintStone, vNormal, vViewPosition and the hemisphere light. */
export function frontagePaint22(P:number,box:readonly [number,number,number,number],slates:readonly (readonly number[])[],pierCourse:number,dressing:readonly number[]):string{
 const S=BALMORAL_W22.slate,A=BALMORAL_W22.attic,R=BALMORAL_W22.pier,f=(v:number)=>v.toFixed(3),v3=(a:readonly number[])=>`vec3(${a.map(v=>v.toFixed(4)).join(',')})`;
 return `
// frontage-22-begin
#if NUM_HEMI_LIGHTS > 0
#ifdef USE_COLOR
 {
  float xFull = smoothstep(0.3,0.45,dot(hemisphereLights[0].skyColor,vec3(0.2126,0.7152,0.0722)));
  vec3 xW = cameraPosition - vViewPosition*mat3(viewMatrix);
  vec3 xN = normalize((vec4(vNormal,0.0)*viewMatrix).xyz);
  float xH = xW.y-${f(P)};
  float xIn = step(${f(box[0]-S.pad)},xW.x)*step(xW.x,${f(box[2]+S.pad)})*step(${f(box[1]-S.pad)},xW.z)*step(xW.z,${f(box[3]+S.pad)});
  // wave 22 (BALMORAL_W22.slate): the slate graded up the roof
  float xSlate = 0.0;${slates.map(c=>`
  xSlate = max(xSlate,1.0-step(0.004,length(vColor.rgb-${v3(c)})));`).join('')}
  xSlate *= xIn*step(${f(S.from-1)},xH);
  float xG = mix(${f(S.foot)},${f(S.top)},smoothstep(${f(S.from)},${f(S.to)},xH))*(1.0+${f(S.tilt[1])}*smoothstep(${f(S.tilt[0])},1.0,xN.y));
  diffuseColor.rgb *= mix(1.0,xG,xSlate*xFull);
  // wave 22 (BALMORAL_W22.attic): the hotel's own stone darker with height over the cornice (not the tower's)
  float xHotel = step(vPaintStone.x,-0.5)*(1.0-step(1.5,vPaintStone.y));
  diffuseColor.rgb *= 1.0-(1.0-${f(A.dark)})*smoothstep(${f(A.from)},${f(A.to)},xH)*xHotel*xFull;
  // wave 22 (BALMORAL_W22.pier): North Bridge's pier shafts a dark sooted grey, their dressings sooted
  float xPier = 1.0-step(0.005,abs(vPaintStone.x-${f(pierCourse)}));
  if (xPier > 0.0) {
   float xY = xW.y-vPaintStone.y;
   vec3 xC = mix(diffuseColor.rgb,vec3(dot(diffuseColor.rgb,vec3(0.2126,0.7152,0.0722))),${f(R.grey)})*${v3(R.tone)};
   float xA = dot(xW.xz,normalize(vec2(-xN.z,xN.x)+vec2(0.00001,0.0)));
   float xS = fract(sin(floor(xA/${f(R.streak)})*12.9898)*43758.55);
   xC *= mix(${f(R.foot)},1.0,smoothstep(0.0,${f(R.clean)},xY))*(1.0-0.18*step(0.55,xS)*(0.5+0.5*fract(xS*7.0)));
   xC *= mix(1.0,${f(R.tops)},smoothstep(0.5,0.8,xN.y));
   diffuseColor.rgb = mix(diffuseColor.rgb,xC,xFull);
  }
  diffuseColor.rgb *= mix(1.0,${f(R.dressing)},(1.0-step(0.004,length(vColor.rgb-${v3(dressing)})))*(1.0-xIn)*xFull);
 }
#endif
#endif
// frontage-22-end`;
}
/** Wave 22 (F6, F1; both frontage baselines d2579a64: the soot uniform per block, and the string courses, heads and balcony flat-shaded
 *  in the street fronts' shade, east end x 300-940 y 380-620; R-wv2-a2, R-wv2-b: graded staining under the cornices and string courses,
 *  deep shadow under every projecting head). On the facade by day only:
 *  - `stain`: under the main cornice's frieze (`cornice`: weight, depth m) and under each band course (`course`: weight, depth m, at
 *    `bands`, m over P) a stain that fades downward, its weight and depth following a broad value noise along the wall (`along` bays a
 *    cell), so whole stretches run dirtier and the stain is graded, not a hard band; the pale dressings take `pale` of it.
 *  - `relief`: a contact shadow under every paler (projecting) dressing in the facade texture: where the texel `reach` m above is paler
 *    by more than `edge` (texture luma), the wall is darkened up to `shade`, falling off over the reach, as a projecting course, sill or
 *    head shades the stone under it in sky light. Read from the texture itself, so it follows every course and head as drawn.
 *  Pass 2 (the p1 capture: east end x 300-940 y 380-620 MEASURED median L 0.345 -> 0.339, barely moved): the stains and the shadow
 *  heavier (were cornice .3, course .16, shade .42, edge .015-.07).
 *  ASSUMED weights, tuned from captures. */
export const BALMORAL_W22_FACADE={stain:{cornice:[.42,2.4] as const,course:[.26,1.1] as const,bands:[4.3,8.2,12.78,16.48,20.08] as const,along:2.2,pale:.5}/* wave 50 balmorcourse (F6; W49 balmorsoot p2: the drip bands read only under the first course): the stains under the storey courses at the courses' own levels (BALMORAL_SILL_COURSES, 12.78/16.48/20.08 since wave 9), not wave 7's 12.0/15.6/19.2, where they hung as a detached dark band ~0.8 m under each course; 4.3 and 8.2 unchanged */,
 relief:{reach:[.08,.2,.34] as const,edge:[.012,.06] as const,shade:.55}} as const;
/** BALMORAL_W22_FACADE as GLSL for the facade's day program, after the map step: `below` and `cornice` the facade texture's span (m under
 *  and over P), `texH` its height in texels. Needs `map`, `vMapUv` and the hemisphere light. */
export function balmoralFacade22(below:number,cornice:number):string{
 const F=BALMORAL_W22_FACADE,S=F.stain,R=F.relief,f=(v:number)=>v.toFixed(4),span=below+cornice;
 const noise=(x:string,k:number)=>`mix(fract(sin(floor(${x})*${f(k)})*43758.55),fract(sin((floor(${x})+1.0)*${f(k)})*43758.55),smoothstep(0.0,1.0,fract(${x})))`;
 return `
#ifdef USE_MAP
// balmoral-facade-22-begin
#if NUM_HEMI_LIGHTS > 0
 {
  float yFull = smoothstep(0.3,0.45,dot(hemisphereLights[0].skyColor,vec3(0.2126,0.7152,0.0722)));
  float yH = vMapUv.y*${f(span)}-${f(below)};
  float yL = dot(texture2D(map,vMapUv).rgb,vec3(0.2126,0.7152,0.0722));
  // wave 22 (BALMORAL_W22_FACADE.relief): the contact shadow under paler, projecting dressings
  float yUp = 0.0;${R.reach.map(r=>`
  yUp = max(yUp,(dot(texture2D(map,vMapUv+vec2(0.0,${f(r/span)})).rgb,vec3(0.2126,0.7152,0.0722))-yL)*${f(1-.5*r/R.reach.at(-1)!)});`).join('')}
  float yRelief = ${f(R.shade)}*smoothstep(${f(R.edge[0])},${f(R.edge[1])},yUp);
  // wave 22 (BALMORAL_W22_FACADE.stain): graded stains under the cornice and the band courses
  float yN = ${noise(`vMapUv.x/${f(S.along)}`,17.17)};
  float yM = ${noise(`vMapUv.x/${f(S.along*.6)}+0.37`,29.31)};
  float yStain = 0.0;
  float yD = ${f(cornice-1.6)}-yH;
  if (yD > 0.0) yStain = ${f(S.cornice[0])}*(0.55+0.9*yN)*exp(-yD/(${f(S.cornice[1])}*(0.6+0.8*yM)));
  const float yBands[${S.bands.length}] = float[${S.bands.length}](${S.bands.map(b=>b.toFixed(1)).join(',')});
  for (int i = 0; i < ${S.bands.length}; i++) {
   float d = yBands[i]-yH;
   if (d > 0.0 && d < 4.0) yStain = max(yStain,${f(S.course[0])}*(0.4+1.2*yM)*exp(-d/(${f(S.course[1])}*(0.5+yN))));
  }
  float yPale = smoothstep(0.37,0.42,yL);
  diffuseColor.rgb *= (1.0-yRelief*yFull)*(1.0-min(yStain,0.6)*(1.0-${f(S.pale)}*yPale)*yFull);
 }
#endif
// balmoral-facade-22-end
#endif`;
}
/** Wave 24 (F1, both frontage baselines 915006f2: east end x 300-940 y 380-620, the cornices, sill pediments and balcony shallow
 *  flat-shaded boxes; R-wv2-a2: deep cornices with shadowed soffits and strongly modelled bays). Day-only, like BALMORAL_W22: on the
 *  hotel's own stone in the shared paint (not the tower's), every face turned down (world normal.y from `down[0]` to `down[1]`: the
 *  soffits of the cornice, the string and sill courses, the window heads' shelves and pediments, the balcony slab and the bays'
 *  corbelled feet; never the bows' tipped facets, about -0.6) takes `soffit` of its tone, as a soffit stands in the shadow of the
 *  projection it is the underside of.
 *  ASSUMED weight. */
// wave 25 (F1, both frontage baselines 023634bf: east end x 300-940 y 380-620, the cornices, heads and balcony still shallow; R-wv2-a2:
// deep cornices with shadowed soffits): the soffits darker, 0.18 (was 0.3). ASSUMED.
// wave 36 (F1, both frontage baselines a0968d69 s1/s2: heavy black shadows under every course stripe the east end, x 290-940 y 380-660;
// R-wv2-a2 MEASURED over x 560-1000 y 330-700: the darkest row median 0.69 of the wall's, against 0.45 here): the soffits 0.7 (was 0.18; pass 2, the p1 capture 3bf63cdd:
// the darkest row 0.56 of the wall at 0.4; pass 3, the p2 capture ed3d1308: 0.58 at 0.7): 0.85. ASSUMED.
export const BALMORAL_W24_RELIEF={down:[-.75,-.95] as const,soffit:.85} as const;
/** Wave 24 (F1, as BALMORAL_W24_RELIEF; R-wv2-a2: under every cornice, course and head a shadow band on the wall): on the street fronts
 *  (world normal north or east, balmoralTone21's tStreet) by day, a cast shadow under every paler (projecting) dressing in the facade
 *  texture, reaching further than wave 22's contact shadow: where the texel `reach` m above is paler by more than `edge`, the wall is
 *  darkened up to `shade`, falling off over the reach. Not on the Mound's west face or the south return, whose tone the earlier tone work
 *  matched. Pass 1b (the r2 capture: the bands read, a little faint at native size): shade 0.5 (was 0.4). ASSUMED weights. */
// wave 25 (F1, as BALMORAL_W24_RELIEF): the cast shadows deeper and longer under every projection, shade 0.7 (was 0.5) reaching 1.1 m
// (was 0.6). ASSUMED.
// wave 36 (F1, both frontage baselines a0968d69 s1/s2: heavy black shadows under every course stripe the east end, x 290-940 y 380-660;
// R-wv2-a2 MEASURED over x 560-1000 y 330-700: the darkest row median 0.69 of the wall's, against 0.45 here): the cast shadows to 0.25 (was 0.7; pass 2: 0.4 left the
// darkest row 0.56 of the wall). ASSUMED.
export const BALMORAL_W24_CAST={reach:[.3,.65,1.1] as const,edge:[.012,.06] as const,shade:.25} as const;
/** BALMORAL_W24_CAST as GLSL for the facade's day program, after balmoralFacade22: `below` and `cornice` the texture's span (m). */
export function balmoralFacade24(below:number,cornice:number):string{
 const R=BALMORAL_W24_CAST,f=(v:number)=>v.toFixed(4),span=below+cornice;
 return `
#ifdef USE_MAP
// balmoral-facade-24-begin
#if NUM_HEMI_LIGHTS > 0
 {
  float cFull = smoothstep(0.3,0.45,dot(hemisphereLights[0].skyColor,vec3(0.2126,0.7152,0.0722)));
  vec3 cN = normalize((vec4(vNormal,0.0)*viewMatrix).xyz);
  float cStreet = max(smoothstep(0.45,0.8,-cN.z),smoothstep(0.45,0.8,cN.x));
  float cL = dot(texture2D(map,vMapUv).rgb,vec3(0.2126,0.7152,0.0722));
  float cUp = 0.0;${R.reach.map(r=>`
  cUp = max(cUp,(dot(texture2D(map,vMapUv+vec2(0.0,${f(r/span)})).rgb,vec3(0.2126,0.7152,0.0722))-cL)*${f(1-.6*r/R.reach.at(-1)!)});`).join('')}
  diffuseColor.rgb *= 1.0-${f(R.shade)}*smoothstep(${f(R.edge[0])},${f(R.edge[1])},cUp)*cStreet*cFull;
 }
#endif
// balmoral-facade-24-end
#endif`;
}
/** BALMORAL_W24_RELIEF for the shared paint's day program (after frontagePaint22). Needs vPaintStone, vNormal and the hemisphere light. */
export function frontageRelief24():string{
 const R=BALMORAL_W24_RELIEF,f=(v:number)=>v.toFixed(3);
 return `
// frontage-relief-24-begin
#if NUM_HEMI_LIGHTS > 0
 {
  float rFull = smoothstep(0.3,0.45,dot(hemisphereLights[0].skyColor,vec3(0.2126,0.7152,0.0722)));
  float rHotel = step(vPaintStone.x,-0.5)*(1.0-step(1.5,vPaintStone.y));
  float rDown = smoothstep(${f(-R.down[0])},${f(-R.down[1])},-normalize((vec4(vNormal,0.0)*viewMatrix).xyz).y);
  diffuseColor.rgb *= 1.0-(1.0-${f(R.soffit)})*rDown*rHotel*rFull;
 }
#endif
// frontage-relief-24-end`;
}
/** Wave 25 (F6, both frontage baselines 023634bf; R-wv2-b, R-wv2-a, R-wv2-a2). Day-only, like BALMORAL_W22: compiled into the day programs
 *  alone (waverley-frontage.ts), so the night programs keep their bytes. ASSUMED values, tuned from captures against the photos' boxes.
 *  - `lead` (both scorers: the crown's dome and the turret caps near-black slate, wv-waverley-bridge-mound x 130-170 y 45-55 MEASURED
 *    (48,53,61), against about (123,132,149) in R-wv2-b): the lead's vertex colour (BALMORAL_COLOURS.lead) stays the night's key (its
 *    luma is held under the tower-foot flood's 0.15, waverley-frontage-w16), and it was dark by day because most of the dome faces away
 *    from the sun and sees only the sky (MEASURED irradiance about 0.21-0.28 of white on its shaded facets). By full day the lead takes a
 *    pale weathered lead, `pale` (linear), and a sky sheen `sheen` of it, as the oxidised lead's matt surface takes the overcast sky.
 *    Pass 2 (the p1 capture: the shaded dome MEASURED (153,160,174), near white, the east end's caps white): `pale` (.21,.25,.335), from
 *    p1's (.34,.38,.47), which MEASURED (120,133,151) on the dome; pass 3 a touch less blue (the p2 east end's sunlit cap (122,133,155)).
 *    Pass 4 (the w25 lead p1 HOLD score: matched to the photo's absolute colour the lead read icy, as bright as this capture's darker,
 *    bluer sky, the crown's silhouette lost in wv-scott-monument and wv-waverley-bridge-east, the east end's onion 1.6x its stone; R-wv2-b's
 *    lead sits at about 0.58 of its sky and under the lit stone): picked by contrast, `pale` (.1,.115,.148), about 0.47 of pass 3's, for a
 *    sunlit lead of about (85-100,92-108,112-125) in these captures, at or under the stone, the shaded side darker.
 *  - `gable` (both scorers: from the Mound the gable heads (104,95,89) at x 205-235 and x 330-350, y 150-195, darker and greyer than
 *    the walls (149,133,115); R-wv2-b shows them the same stone): on the Mound's faces (west, south) the hotel's own stone over the
 *    cornice (`from`, m over P, faded in over a metre) takes `lift` (linear), so the heads meet the walls; the street fronts keep theirs. */
export const BALMORAL_W25={lead:{pale:[.1,.115,.148] as const,sheen:.36},
 gable:{from:26.0,lift:[1.62,1.6,1.42] as const}} as const;
/** BALMORAL_W25 for the shared paint's day program (after frontageRelief24): `P` the hotel's street level, `lead` the lead's vertex colour
 *  (linear). Needs vColor, vPaintStone, vNormal, vViewPosition and the hemisphere light. */
export function frontagePaint25(P:number,lead:readonly number[]):string{
 const W=BALMORAL_W25,f=(v:number)=>v.toFixed(3),v3=(a:readonly number[])=>`vec3(${a.map(v=>v.toFixed(4)).join(',')})`;
 return `
// frontage-25-begin
#if NUM_HEMI_LIGHTS > 0
#ifdef USE_COLOR
 {
  float eFull = smoothstep(0.3,0.45,dot(hemisphereLights[0].skyColor,vec3(0.2126,0.7152,0.0722)));
  // wave 25 (BALMORAL_W25.lead): the lead a pale weathered grey with a sky sheen
  float eLead = (1.0-step(0.004,length(vColor.rgb-${v3(lead)})))*eFull;
  diffuseColor.rgb = mix(diffuseColor.rgb,${v3(W.lead.pale)},eLead);
  totalEmissiveRadiance += ${v3(W.lead.pale)}*${f(W.lead.sheen)}*eLead;
  // wave 25 (BALMORAL_W25.gable): the Mound faces' attic stone (gables, dormers, stacks) lifted to the walls' stone
  vec3 eN = normalize((vec4(vNormal,0.0)*viewMatrix).xyz);
  float eH = (cameraPosition - vViewPosition*mat3(viewMatrix)).y-${f(P)};
  float eHotel = step(vPaintStone.x,-0.5)*(1.0-step(1.5,vPaintStone.y));
  float eMound = max(smoothstep(0.45,0.8,-eN.x),smoothstep(0.45,0.8,eN.z));
  diffuseColor.rgb *= mix(vec3(1.0),${v3(W.gable.lift)},eHotel*eMound*smoothstep(${f(W.gable.from)},${f(W.gable.from+1)},eH)*eFull);
 }
#endif
#endif
// frontage-25-end`;
}
/** Wave 25 (F6, F1; both frontage baselines 023634bf). The facade's day program, after balmoralFacade24. ASSUMED weights, tuned from captures.
 *  - `soot` (both scorers: the Mound walls, x 40-520 y 230-415, one even tone; R-wv2-b and R-wv2-a2: graded soot under the cornices and
 *    string courses, darker upper storeys, dirtier stretches): on the Mound's faces (west, south) a broad darkening over the top storeys
 *    toward the cornice (`top`: weight, from m over P), a stain under each sill course and the balcony (`course`: weight, depth m, at
 *    `bands`), and soot streaks (`streaks`, weight) hanging from them in `streak` m cells, all weighted by a value noise along the wall (`along` m a cell) so
 *    whole stretches run dirtier; the clean stone lifted `lift` (linear) so the walls' median stays near
 *    (149,133,115), which matches the photo. Pass 2 (the p1 and p2 captures: the soot faint at native size, the
 *    walls' median down, MEASURED (130,115,98) from (134,124,105) at Mound x 40-520 y 230-415): heavier (top .55, course .5, streaks .45;
 *    p1's .3, .26, .22), and the lift 1.16 at every height (p1's 1.08 under the sooted storeys only). Every term is a metre or more across: about 7 px at the Mound's range, no fine pattern.
 *  - `reveal` (F1, both scorers: east end x 300-940 y 380-620, the window glass flush; R-wv2-a2: glass set well back in deep reveals):
 *    on the street fronts the top `head` m and the right `jamb` m of every window opening in the facade texture (`windows`: centre u in
 *    the bay, foot, width, height, m) in the reveal's shadow, `shade` of its tone, the sash frame included, so the glass reads set back. Pass 2 (p1: faint): shade .2, head
 *    .55, jamb .32 (were .35, .45, .28). */
// wave 26 (F6, F1; both frontage baselines f3184577: the Mound soot still light and even, x 40-520 y 120-415, R-wv2-b darker upper
// storeys; the east end's glass still near flush, x 300-940 y 380-620, R-wv2-a2 deep reveals): the soot over the top storeys heavier and
// from lower down (top .75 from 11 m, was .55 from 13.5), the course stains and streaks heavier (.6, .55; were .5, .45) and the clean
// stone lifted 1.24 (was 1.16) so the walls' median holds; the reveals deeper and darker (head .8, jamb .46, shade .1; were .55, .32,
// .2). ASSUMED, tuned from captures.
// pass 2 (the p1 capture: the soot still faint at native size, the walls' median (127,114,97), under R-wv2-b's (146,129,108)): heavier
// again (top .95 from 9.5 m, course .7, streaks .65) and the clean stone lifted 1.32.
export const BALMORAL_W25_FACADE={soot:{top:[.95,9.5] as const,course:[.7,1.6] as const,streaks:.65,bands:[8.2,12.78,16.48,20.08,23.6] as const,streak:.8,along:5,lift:1.32},
 reveal:{head:.8,jamb:.46,shade:.1,windows:[[5.3,1.5,1.9],[9.2,1.7,2.6],[13.0,1.5,2.45],[16.7,1.4,2.1],[20.3,1.32,1.9]]/* wave 39: the facade texture's sizes (balmoralFacadeTexture) */ as readonly (readonly [number,number,number])[]}} as const;
/** BALMORAL_W25_FACADE as GLSL for the facade's day program: `below` and `cornice` the texture's span (m), `bay` its width (m). */
export function balmoralFacade25(below:number,cornice:number,bay:number):string{
 const F=BALMORAL_W25_FACADE,S=F.soot,R=F.reveal,f=(v:number)=>v.toFixed(4),span=below+cornice;
 const hash=(x:string,k:number)=>`fract(sin((${x})*${f(k)})*43758.55)`;
 const noise=(x:string,k:number)=>`mix(${hash(`floor(${x})`,k)},${hash(`floor(${x})+1.0`,k)},smoothstep(0.0,1.0,fract(${x})))`;
 return `
#ifdef USE_MAP
// balmoral-facade-25-begin
#if NUM_HEMI_LIGHTS > 0
 {
  float gFull = smoothstep(0.3,0.45,dot(hemisphereLights[0].skyColor,vec3(0.2126,0.7152,0.0722)));
  vec3 gN = normalize((vec4(vNormal,0.0)*viewMatrix).xyz);
  float gMound = max(smoothstep(0.45,0.8,-gN.x),smoothstep(0.45,0.8,gN.z))*gFull;
  float gStreet = max(smoothstep(0.45,0.8,-gN.z),smoothstep(0.45,0.8,gN.x))*gFull;
  float gH = vMapUv.y*${f(span)}-${f(below)};
  float gA = vMapUv.x*${f(bay)};
  // wave 25 (BALMORAL_W25_FACADE.soot): the Mound faces' graded soot
  float gN1 = ${noise(`gA/${f(S.along)}`,23.17)};
  float gN2 = ${noise(`gA/${f(S.along*.45)}+0.61`,41.53)};
  float gSoot = ${f(S.top[0])}*(0.5+gN1)*smoothstep(${f(S.top[1])},${f(cornice-1.2)},gH);
  const float gBands[${S.bands.length}] = float[${S.bands.length}](${S.bands.map(b=>b.toFixed(2)).join(',')});
  float gCell = floor(gA/${f(S.streak)});
  float gStreakOn = step(0.55,${hash('gCell',3.71)});
  float gStreakLen = 0.8+2.6*${hash('gCell',7.13)};
  for (int i = 0; i < ${S.bands.length}; i++) {
   float d = gBands[i]-gH;
   if (d > 0.0 && d < 4.5) {
    gSoot = max(gSoot,${f(S.course[0])}*(0.35+1.1*gN2)*exp(-d/${f(S.course[1])}));
    gSoot = max(gSoot,${f(S.streaks)}*gStreakOn*(0.4+gN1)*clamp(1.0-d/gStreakLen,0.0,1.0));
   }
  }
  diffuseColor.rgb *= mix(1.0,${f(S.lift)}*(1.0-min(gSoot,0.6)),gMound*step(0.0,gH));
  // wave 25 (BALMORAL_W25_FACADE.reveal): the street fronts' windows set back in shadowed reveals
  float gU = fract(vMapUv.x)*${f(bay)};
  float gRev = 0.0;
  const vec3 gWin[${R.windows.length}] = vec3[${R.windows.length}](${R.windows.map(w=>`vec3(${w.map(f).join(',')})`).join(',')});
  for (int i = 0; i < ${R.windows.length}; i++) {
   vec3 w = gWin[i];
   float x0 = ${f(bay/2)}-0.5*w.y;
   float inside = step(x0,gU)*step(gU,x0+w.y)*step(w.x,gH)*step(gH,w.x+w.z);
   gRev = max(gRev,inside*max(smoothstep(w.x+w.z-${f(R.head)},w.x+w.z-${f(R.head*.4)},gH),smoothstep(x0+w.y-${f(R.jamb)},x0+w.y-${f(R.jamb*.4)},gU)));
  }
  diffuseColor.rgb *= 1.0-(1.0-${f(R.shade)})*gRev*gStreet;
 }
#endif
// balmoral-facade-25-end
#endif`;
}
/** Wave 26 (F6, F1; both frontage baselines f3184577; R-wv2-a2, R-wv2-b). Day-only, like BALMORAL_W22: compiled into the day programs
 *  alone (waverley-frontage.ts), so the night programs keep their bytes. ASSUMED values, tuned from captures against the photos' boxes.
 *  - `warm` (F6, s2: the east end's street fronts in shade, x 300-950 y 380-700, a cool grey-mauve, MEASURED wall median (98,84,74),
 *    b/r 0.76; R-wv2-a2's shaded face stays a warmer red-brown): on the street fronts (world normal north or east, balmoralTone21's
 *    tStreet) the hotel's stone, facade and paint alike (so walls, bays, gables and stacks part at no seam), times `warm` (linear).
 *  - `attic` (F6, both scorers: the soot too light on the gables, Mound x 40-520 y 120-215; R-wv2-b darker gables and stacks): on the
 *    Mound's faces (west, south) the hotel's paint stone darkened with height over the cornice, from `from` to `to` m over P, to `dark`
 *    of its tone; one smooth function of height, so a stack and the gable under it part at no seam (wave 22's attic rule). */
// pass 2 (the p1 capture: the tower's street faces, untinted, b/r 0.72 beside the body's 0.61, east end x 600-700 y 250-380): the warm
// on the tower's stone too, texture and paint; the attic darker (.64, was .74; the Mound gables MEASURED only 139 -> 134)
export const BALMORAL_W26={warm:[1.1,.97,.84] as const,attic:{from:28.5,to:36,dark:.64}} as const;
/** BALMORAL_W26.warm as GLSL for a Lambert fragment program after its colour or map step: `gate` (a GLSL float) limits it to the hotel's
 *  stone. Needs vNormal and the hemisphere light. */
export function balmoralWarm26(gate:string):string{
 const v3=(a:readonly number[])=>`vec3(${a.map(v=>v.toFixed(3)).join(',')})`;
 return `
// balmoral-warm-26-begin
#if NUM_HEMI_LIGHTS > 0
 {
  float wFull = smoothstep(0.3,0.45,dot(hemisphereLights[0].skyColor,vec3(0.2126,0.7152,0.0722)))*(${gate});
  vec3 wN = normalize((vec4(vNormal,0.0)*viewMatrix).xyz);
  float wStreet = max(smoothstep(0.45,0.8,-wN.z),smoothstep(0.45,0.8,wN.x));
  diffuseColor.rgb *= mix(vec3(1.0),${v3(BALMORAL_W26.warm)},wStreet*wFull);
 }
#endif
// balmoral-warm-26-end`;
}
/** BALMORAL_W26.attic for the shared paint's day program (after frontagePaint25): `P` the hotel's street level. Needs vPaintStone,
 *  vNormal, vViewPosition and the hemisphere light. */
export function frontagePaint26(P:number):string{
 const A=BALMORAL_W26.attic,f=(v:number)=>v.toFixed(3);
 return `
// frontage-26-begin
#if NUM_HEMI_LIGHTS > 0
 {
  float aFull = smoothstep(0.3,0.45,dot(hemisphereLights[0].skyColor,vec3(0.2126,0.7152,0.0722)));
  vec3 aN = normalize((vec4(vNormal,0.0)*viewMatrix).xyz);
  float aH = (cameraPosition - vViewPosition*mat3(viewMatrix)).y-${f(P)};
  float aHotel = step(vPaintStone.x,-0.5)*(1.0-step(1.5,vPaintStone.y));
  float aMound = max(smoothstep(0.45,0.8,-aN.x),smoothstep(0.45,0.8,aN.z));
  diffuseColor.rgb *= 1.0-${f(1-A.dark)}*smoothstep(${f(A.from)},${f(A.to)},aH)*aHotel*aMound*aFull;
 }
#endif
// frontage-26-end`;
}
/** Wave 27 (F6; both frontage baselines 1abe832f; R-wv2-a2, R-wv2-b). Day-only, like BALMORAL_W22: compiled into the day programs alone
 *  (waverley-frontage.ts), on the hotel's stone in the facade, the tower and the paint alike, so walls, bays, gables, stacks and the tower
 *  take one rule and part at no seam. ASSUMED values, tuned from captures against the photos' boxes.
 *  - `street` (s2: the east end's street fronts in shade, x 300-950 y 380-700, one flat saturated milk-chocolate brown, wall pixels
 *    MEASURED median (97,76,61), hue 25, saturation 0.37, b/r 0.63; R-wv2-a2's shaded face MEASURED near-neutral, wall pixels (48,51,54)
 *    and (41,47,53) under that photo's cool dusk cast, its luma spread (p75-p25)/p50 0.45): on the street fronts (world normal north or
 *    east) the stone taken `k` of the way to its own luma in a warm grey `tint` (luma 1), then `dark` (linear): about (85,76,70) on that
 *    wall, b/r 0.83, saturation 0.15, a grey-brown, not the photo's blue cast. Wave 26's `warm` stays under it.
 *  - `mottle` (both scorers: the soot one smooth grade, Mound x 40-520 y 230-300 and the east face; R-wv2-b: mottled, uneven darkening,
 *    darker on the gable heads and upper storeys): a two-octave value noise in world space (`cell` and `fine` [along, up] m a cell, the
 *    fine octave `fineShare` of it), so every wall, gable and stack takes its own patches and adjoining faces meet at no seam. The patches
 *    darken and lighten about the stone, `street` on the street fronts at every height, and on the Mound faces (west, south) `mound`
 *    over the upper storeys (faded in from `from[0]` to `from[1]` m over P), more on the attic (`attic`, from the cornice `attic[1]` m
 *    over P, its heads `bias` darker on the whole); the Mound faces' stone lifted `lift` (linear), so their median nears R-wv2-b's (s2: Mound wall
 *    median MEASURED (132,120,103) against about (160,141,119); pass 2: 1.5, was 1.06, which MEASURED (128,113,92) at y 230-300; 1.35 MEASURED (145,129,107))). Every cell is a metre or more (about 7 px at the Mound's range, more at
 *    the east end), and the pattern fades out where a cell falls under `fade` px, so no speckle at distance. */
export const BALMORAL_W27={street:{tint:[1.1,.99,.84] as const,k:.85,dark:.9},
 mottle:{cell:[2.8,2.2] as const,fine:[1.2,1.0] as const,fineShare:.38,street:.38,mound:.3,attic:[.38,26.0] as const,bias:.1,from:[9,20] as const,lift:1.5,fade:[3,6] as const}} as const;
/** BALMORAL_W27 as GLSL for a Lambert fragment program after its colour or map step (after balmoralWarm26): `gate` (a GLSL float) limits
 *  it to the hotel's stone; `P` the hotel's street level. Needs vNormal, vViewPosition and the hemisphere light. */
export function balmoralStone27(gate:string,P:number):string{
 const W=BALMORAL_W27,S=W.street,M=W.mottle,f=(v:number)=>v.toFixed(4),v3=(a:readonly number[])=>`vec3(${a.map(f).join(',')})`;
 const h=(p:string)=>`fract(sin(dot(${p},vec2(127.1,311.7)))*43758.55)`;
 // a value noise at p (a vec2 expression), into the float `out`
 const noise=(out:string,p:string)=>`
  vec2 ${out}P = ${p};
  vec2 ${out}I = floor(${out}P);
  vec2 ${out}F = fract(${out}P);
  ${out}F = ${out}F*${out}F*(3.0-2.0*${out}F);
  float ${out} = mix(mix(${h(`${out}I`)},${h(`${out}I+vec2(1.0,0.0)`)},${out}F.x),mix(${h(`${out}I+vec2(0.0,1.0)`)},${h(`${out}I+vec2(1.0,1.0)`)},${out}F.x),${out}F.y);`;
 return `
// balmoral-stone-27-begin
#if NUM_HEMI_LIGHTS > 0
 {
  float kFull = smoothstep(0.3,0.45,dot(hemisphereLights[0].skyColor,vec3(0.2126,0.7152,0.0722)))*(${gate});
  vec3 kN = normalize((vec4(vNormal,0.0)*viewMatrix).xyz);
  vec3 kW = cameraPosition - vViewPosition*mat3(viewMatrix);
  float kH = kW.y-${f(P)};
  float kStreet = max(smoothstep(0.45,0.8,-kN.z),smoothstep(0.45,0.8,kN.x))*step(0.0,kH);
  float kMound = max(smoothstep(0.45,0.8,-kN.x),smoothstep(0.45,0.8,kN.z))*step(0.0,kH);
  // wave 27 (BALMORAL_W27.street): the street fronts a grey-brown in shade
  vec3 kC = diffuseColor.rgb;
  float kL = dot(kC,vec3(0.2126,0.7152,0.0722));
  kC = mix(kC,kL*${v3(S.tint)},${f(S.k)})*${f(S.dark)};
  // wave 27 (BALMORAL_W27.mottle): world-space patches, faded out where a cell is under a few pixels
  float kA = kW.x+kW.z;${noise('kN1',`vec2(kA/${f(M.cell[0])},kW.y/${f(M.cell[1])})`)}${noise('kN2',`vec2(kA/${f(M.fine[0])}+7.31,kW.y/${f(M.fine[1])}+3.17)`)}
  float kPx = max(fwidth(kA)/${f(M.fine[0])},fwidth(kW.y)/${f(M.fine[1])});
  float kNear = 1.0-smoothstep(${f(1/M.fade[1])},${f(1/M.fade[0])},kPx);
  float kS = mix(kN1,kN2,${f(M.fineShare)})*2.0-1.0;
  float kAttic = smoothstep(${f(M.attic[1])},${f(M.attic[1]+1.5)},kH)*kMound;
  float kAmp = ${f(M.street)}*kStreet+${f(M.mound)}*smoothstep(${f(M.from[0])},${f(M.from[1])},kH)*kMound+${f(M.attic[0]-M.mound)}*kAttic;
  float kLift = mix(1.0,${f(M.lift)},kMound);
  vec3 kOut = mix(diffuseColor.rgb,kC,kStreet)*kLift*(1.0-kAmp*kNear*kS-${f(M.bias)}*kAttic);
  diffuseColor.rgb = mix(diffuseColor.rgb,kOut,kFull);
 }
#endif
// balmoral-stone-27-end`;
}
/** Wave 27 (F1 defect, s2: in wv-calton-hill-panorama the Balmoral's stacks read as broad brown slabs floating over grey roof, x 667-762
 *  y 380-395; MEASURED by raycasting: the grey under them is the east-facing slate of the gable wings' cheeks, world normal
 *  (0.92,0.31,-0.25), sunlit (72-96 luma) under the stacks' shaded faces (62,55,53), so a pale band parts each stack from its roof).
 *  By day, on the hotel's slate facing east (world normal x over `east`) and seen from beyond `far` m (the panorama's 340 m; the east
 *  end's views stand under 150 m), the slate takes `dark` of its tone, so the stacks stand on a roof darker than they are. ASSUMED. */
export const BALMORAL_SLATE_27={east:.75,far:[200,260] as const,dark:.55} as const;
/** BALMORAL_SLATE_27 for the shared paint's day program: `slates` the slate vertex colours (linear). Needs vColor, vNormal and
 *  vViewPosition and the hemisphere light. */
export function frontageSlate27(slates:readonly (readonly number[])[]):string{
 const S=BALMORAL_SLATE_27,f=(v:number)=>v.toFixed(3),v3=(a:readonly number[])=>`vec3(${a.map(v=>v.toFixed(4)).join(',')})`;
 return `
// frontage-slate-27-begin
#if NUM_HEMI_LIGHTS > 0
#ifdef USE_COLOR
 {
  float sFull = smoothstep(0.3,0.45,dot(hemisphereLights[0].skyColor,vec3(0.2126,0.7152,0.0722)));
  float sSlate = 0.0;${slates.map(c=>`
  sSlate = max(sSlate,1.0-step(0.004,length(vColor.rgb-${v3(c)})));`).join('')}
  float sEast = smoothstep(${f(S.east)},${f(S.east+.1)},normalize((vec4(vNormal,0.0)*viewMatrix).xyz).x);
  float sFar = smoothstep(${f(S.far[0])},${f(S.far[1])},length(vViewPosition));
  diffuseColor.rgb *= 1.0-${f(1-S.dark)}*sSlate*sEast*sFar*sFull;
 }
#endif
#endif
// frontage-slate-27-end`;
}
/** Wave 28 (F6, F1; frontage baseline b415d3d0 s1 and the w27-frontage p2 score; R-wv2-b, R-wv2-a2). Day-only, like BALMORAL_W22:
 *  compiled into the day programs alone (waverley-frontage.ts), after balmoralStone27, so the night programs keep their bytes. ASSUMED
 *  values, tuned from captures against the photo's boxes.
 *  - `gable` (F6 gap 1: from the Mound the gable heads, x 300-350 y 150-200, MEASURED (146,144,129), as light as the body's (147,129,106)
 *    at x 40-520 y 230-300 and greyer; R-wv2-b MEASURED (by this worker, in memory) attic and gables about (122,112,104) against its body's
 *    (155,136,115), luma about 0.8 of the body, a warm grey): on the Mound's faces (west, south) the hotel's own paint stone over the
 *    cornice (`from` m over P, faded in over a metre: gables, dormer cheeks, stacks) times `gable` (linear). It undoes wave 25's lift there
 *    and darker: wave 25's scorers asked for the heads to meet the walls; both b415d3d0 scorers ask for them darker than the walls.
 *  - `streak` (F6 gap 2: the soot one smooth grade on the Mound faces and gables; R-wv2-b: mottled streaking under the cornices and
 *    sills): on the Mound's faces, soot streaks hanging from each course in `sources` (m over P), in world-space columns `cell` m wide
 *    along the wall (one in `on` of them streaked), each a soft-edged stripe `width` of its column, `len` [min, max] m long, darkening up
 *    to `dark`; a column at least about 6 px at the Mound's range, faded out where a column falls under `fade` px, so no speckle far off.
 *  - `bays` (F1 gap: the Mound faces a flat window grid; R-wv2-b: shallow bay projections, a broken, shadowed surface): on the facade's
 *    Mound faces the bays in groups of `group`, alternately standing forward and set back: a set-back group `back` of its tone, and in it
 *    a shadow `shadow` [m wide, weight] cast by the forward group on its `side` (+1: higher u), soft over its width.
 *  - `soffit` (F1 gap 1: the cornices shallow, east end x 300-940 y 380-620; R-wv2-a2: deep, shadowed cornices): under the main cornice
 *    (the facade's top `cornice[0]` m, `cornice[1]` of its tone on the street fronts, `mound` on the Mound's sunlit faces) and under each
 *    string course in `courses` (m over P: `course` [depth m, tone]), a hard-topped shadow on the wall, softening downward. */
// pass 2 (the p1 capture: the gables (122,103,91) at Mound x 300-350 y 150-200, 0.85 of the body's luma but pinker than R-wv2-b's
// warm grey (G/R 0.92, B/R 0.87); the streaks, bays and soffits faint at native size, the body's median down 7): the gable's tint
// greyer and a little darker, the streaks wider, longer and darker, the set-back bays and their shadow deeper, the Mound's soffits
// deeper, and the facade's clean Mound stone lifted `lift` (linear) so the body's median holds.
// pass 3 (the p2 capture: the body's median (137,120,98) at Mound x 40-520 y 230-300, down from main's (147,129,106), which matched
// R-wv2-b): the lift 1.22 (was 1.1) and the set-back bays .85 (was .8).
// pass 4 (the p3 LAND score's defects: the streaks repeat at an even ~12 px pitch on the Mound gables, x 190-250 y 125-220, and band
// wv-overview x 590-670 y 290-340): two layers of columns at incommensurate pitches (`cells`, m), each column's centre shifted
// as far as its width leaves room in the cell, its width, length and darkness its own, and each course a column hangs from kept or skipped per column (`skip`),
// so the streaks fall unevenly, each tapered across its whole width (width .5-.95 of a cell); faded out where a column falls under `fade` px (was 4-7), so far views take none.
export const BALMORAL_W28={gable:[.58,.57,.63] as const,gableFrom:26.0,
// wave 32 (BALMORAL_W32.mound; the 8c4c42f5 frontage baseline s1: the streaks off the gables' ledges read as blotchy grey smears on
 // the Mound's gables, x 60-520 y 130-200): no streaks hang from over the cornice (25.5, 29.0, 32.5 dropped); the gables take one even soot
 streak:{sources:[8.2,12.78,16.48,20.08,23.6] as const,cells:[1.6,2.7] as const,on:[.4,.35] as const,skip:.4,width:[.5,.95] as const,len:[1.4,4.6] as const,dark:.48,fade:[6,10] as const},
 bays:{group:3,back:.85,shadow:[1.0,.5] as const,side:1,far:[.5,.8] as const},
 soffit:{cornice:[.9,.5] as const,mound:.6,courses:[4.3,8.2,12.78,16.48,20.08] as const,course:[.5,.7] as const}/* wave 50 balmorcourse: the soffit shadows under the storey courses at the courses' own levels (was 12.0/15.6/19.2, MEASURED in wv-balmoral-east-end as a dark line and ramp ~12 px under each course, x 700/745) */,lift:1.22,facadeStreak:0/* wave 51 balmorsun: the facade's walls take none of these streaks (the W50 s2 score: a soft dark smudge, Mound x 225-240 y 235-280, a 0.8-2.5 m stripe); waverley-balmorsun-w51.ts draws fine drips there instead; the paint keeps them */} as const;
// wave 36 (F1, both frontage baselines a0968d69 s1/s2: heavy black shadows under every course stripe the east end, x 290-940 y 380-660;
// R-wv2-a2 MEASURED: the darkest row median 0.69 of the wall's, 0.56 here after pass 1): the string courses' shadow 0.7 (was 0.55). ASSUMED.
/** BALMORAL_W28 as GLSL for a Lambert fragment program after balmoralStone27: `gate` (a GLSL float) limits it to the hotel's stone (not
 *  the tower's); `P` the hotel's street level; `facade` true in the facade's program (the bays and soffits run on its texture: `cornice`
 *  the facade's top, m over P, `bay` its tile's width, m). Needs vNormal, vViewPosition and the hemisphere light (and vMapUv in the facade's program). */
/** `volute` (the paint's program only): the gable volutes' vertex colour (linear), taken to the gables' tone on the Mound's faces. */
export function balmoralStone28(gate:string,P:number,facade:false|{cornice:number;bay:number},volute?:readonly number[]):string{
 const W=BALMORAL_W28,S=W.streak,B=W.bays,O=W.soffit,f=(v:number)=>v.toFixed(4),v3=(a:readonly number[])=>`vec3(${a.map(f).join(',')})`;
 const h=(x:string,k:number)=>`fract(sin((${x})*${f(k)})*43758.55)`;
 return `
// balmoral-stone-28-begin
#if NUM_HEMI_LIGHTS > 0
 {
  float qFull = smoothstep(0.3,0.45,dot(hemisphereLights[0].skyColor,vec3(0.2126,0.7152,0.0722)))*(${gate});
  vec3 qN = normalize((vec4(vNormal,0.0)*viewMatrix).xyz);
  vec3 qW = cameraPosition - vViewPosition*mat3(viewMatrix);
  float qH = qW.y-${f(P)};
  float qMound = max(smoothstep(0.45,0.8,-qN.x),smoothstep(0.45,0.8,qN.z))*step(0.0,qH);
  float qStreet = max(smoothstep(0.45,0.8,-qN.z),smoothstep(0.45,0.8,qN.x))*step(0.0,qH);
  float qK = 1.0;
  // wave 28 (BALMORAL_W28.streak): soot streaks hanging from the courses and the gables' ledges, world-space columns
  float qK0 = 1.0;${S.cells.map((c,j)=>`
  {
   float qA${j} = (qW.x+qW.z)/${f(c)}+${f(.37*j)};
   float qCol${j} = floor(qA${j})+${f(31*j)};
   float qWid${j} = 0.5*mix(${f(S.width[0])},${f(S.width[1])},${h(`qCol${j}`,5.17)});
   float qX${j} = fract(qA${j})-0.5-(0.5-qWid${j})*(2.0*${h(`qCol${j}`,7.77)}-1.0);
   float qIn${j} = (1.0-smoothstep(0.0,qWid${j},abs(qX${j})))*step(1.0-${f(S.on[j]!)},${h(`qCol${j}`,9.31)});
   float qLen${j} = mix(${f(S.len[0])},${f(S.len[1])},${h(`qCol${j}`,2.71)});
   float qSt${j} = 0.0;${S.sources.map((y,i)=>`
   qSt${j} = max(qSt${j},step(${f(S.skip)},${h(`qCol${j}+${f(i*13.1)}`,3.33)})*clamp(1.0-(${f(y)}-qH)/qLen${j},0.0,1.0)*smoothstep(0.0,0.15,${f(y)}-qH));`).join('')}
   qK0 = min(qK0,1.0-${f(S.dark)}*(0.6+0.4*${h(`qCol${j}`,4.41)})*qSt${j}*qIn${j}*(1.0-smoothstep(${f(1/S.fade[1])},${f(1/S.fade[0])},fwidth(qA${j}))));
  }`).join('')}
  qK *= mix(1.0,qK0,qMound${facade?`*${f(W.facadeStreak)}`:''});${facade?`
  // wave 28 (BALMORAL_W28.bays): the Mound faces' bays in groups, alternately forward and set back, the forward group's shadow on the next
  float qU = vMapUv.x/${f(B.group)};
  float qBack = floor(qU)-2.0*floor(0.5*qU);
  float qE = ${B.side>0?'fract(qU)':'1.0-fract(qU)'}*${f(B.group*facade.bay)};
  // pass 4d (the p3 score: wv-overview x 590-670 y 290-340 banded, a dark line at x ~598: these bays, not the streaks): faded out where
  // the shadow strip falls under a few pixels (BALMORAL_W28.bays.far, m a pixel), so only the near views take them (4e: .5-.8, was .22-.4,
  // which faded them from the Mound view too, about 0.3 m a pixel there; wv-overview about 1.1)
  float qNearB = 1.0-smoothstep(${f(B.far[0])},${f(B.far[1])},fwidth(qE));
  qK *= mix(1.0,${f(B.back)}*(1.0-${f(B.shadow[1])}*(1.0-smoothstep(0.0,${f(B.shadow[0])},qE))),qBack*qMound*qNearB);
  // wave 28 (BALMORAL_W28.soffit): a hard-topped shadow under the main cornice and each string course
  float qC = ${f(facade.cornice)}-qH;
  float qSoff = (1.0-${f(O.cornice[1])})*step(0.0,qC)*(1.0-smoothstep(${f(O.cornice[0]*.55)},${f(O.cornice[0])},qC));
${O.courses.map(y=>`
  qSoff = max(qSoff,${f(1-O.course[1])}*step(0.0,${f(y)}-qH)*(1.0-smoothstep(${f(O.course[0]*.5)},${f(O.course[0])},${f(y)}-qH)));`).join('')}
  qK *= 1.0-qSoff*(qStreet+${f((1-O.mound)/(1-O.cornice[1]))}*qMound);
  qK *= mix(1.0,${f(W.lift)},qMound);`:`
  // wave 28 (BALMORAL_W28.gable): the Mound faces' gables, dormer cheeks and stacks darker than the walls, a warm grey
  vec3 qG = mix(vec3(1.0),${v3(W.gable)},smoothstep(${f(W.gableFrom)},${f(W.gableFrom+1)},qH)*qMound);
  diffuseColor.rgb *= mix(vec3(1.0),qG,qFull);${volute?`
#ifdef USE_COLOR
  // pass 4b: the Mound faces' volutes (their own dressing colour, not the hotel's stone) to the gables' tone, so no pale flecks
  // (every face but the street fronts': the canted bays' gables face between west and north, under qMound's gate; p4b Mound (200,161))
  float qVol = (1.0-step(0.002,length(vColor.rgb-vec3(${volute.map(v=>v.toFixed(5)).join(',')}))))*smoothstep(0.3,0.45,dot(hemisphereLights[0].skyColor,vec3(0.2126,0.7152,0.0722)));
  diffuseColor.rgb *= mix(vec3(1.0),mix(vec3(1.0),${v3(W.gable)},1.0-max(smoothstep(0.45,0.8,-qN.z),smoothstep(0.45,0.8,qN.x))),qVol);
#endif`:''}`}
  diffuseColor.rgb *= mix(1.0,qK,qFull);
 }
#endif
// balmoral-stone-28-end`;
}
/** Wave 29 (F6, F1; both frontage baselines 47e0174d; R-wv2-b, R-wv2-a2). Day-only, like BALMORAL_W22: compiled into the day programs
 *  alone (waverley-frontage.ts), after balmoralStone28, so the night programs keep their bytes. ASSUMED values, tuned from captures.
 *  - `pale` (F6, s2 gap 1: from the Mound the body reads cream with near-white bands, x 20-530 y 200-420: the pale dressings, sills and
 *    sash paint lifted with the stone (wave 25-28's Mound lifts, about 2.3 linear) to near white; R-wv2-b: an even honey-brown stone, the
 *    dressings barely parted from the walling): on the Mound's faces any colour (the facade's texel, the paint's vertex colour) paler than
 *    the hotel's stone (`stone`, linear luma of BALMORAL_COLOURS.stone) is scaled down to `knee` times its luma, keeping its hue; darker
 *    colours (glass, soot, shade) are untouched, so the body's median (the stone) holds. Pass 2 (the p1 capture: the pale pixels a
 *    near-neutral cream, Mound x 40-520 y 230-330 p75 (186,172,150) p90 (207,196,174), G/R 0.93-0.95, where R-wv2-b's are a warm salmon
 *    at the same value, p75 (186,159,140), G/R 0.85, B/R 0.72-0.75, MEASURED): the same faces, and the courses' and heads' soffits
 *    (world normal y under -`under`) seen from the west, taken `k` of the way to their own luma in R-wv2-b's hue (`tint`, luma 1, linear).
 *    Pass 3 (the p2 capture: k 0.6 moved p75 only to (190,171,149), the linear hue being already warm; R-wv2-b's p75/p50 1.2 against the
 *    model's 1.31): `k` 0.9 and the same faces' value taken 0.85 (linear). Pass 4 (the p3 capture: the walls went lavender, p75
 *    (173,158,152), B/R 0.88: the albedo there is more saturated than the lit pixel, so a hue set on the albedo turns blue under the sky
 *    light): the tint withdrawn; the same faces times `hue` (linear), the ratio that takes p1's p75 (186,172,150) to R-wv2-b's (186,159,140).
 *    Pass 6 (the w29 frontage p1 HOLD score: the mid-tones went rose, Mound p50 (144,119,103), hue about 23 deg, against R-wv2-b's
 *    (143,126,108), about 31 deg; the course faces in the paint a mauve (150,132,127) where shadowed sandstone is about (120,104,86)):
 *    `hue` only on colours paler than the stone (faded in over `split` times its luma); the stone itself takes `mid`, the ratio from p50
 *    (144,119,103) to the photo's; in the paint the pale dressings (the courses' faces) take `course` in place of `hue`, the ratio from
 *    (147,128,124) to (120,104,86) (pass 6b: the p7 capture measured (114,96,76) at Mound x 260-320 y 252-254, so (0.72,0.6,0.48), was
 *    (0.64,0.53,0.38)). The bands and set-back strips darken warm: each channel by the band's darkness to the power `warm`,
 *    so a shadow goes brown, not grey (the set-back strip 3.5 px, was 2.5).
 *  - `bands` (F6, s1 gap 2 and s2: the east end's shaded face one flat tone, x 300-940 y 400-600; R-wv2-a2: blackened cornice and sill
 *    horizontals; F1, s1 gap 1: the cornices' shadows 1-2 px): under the main cornice (`cornice`) and the balcony course (`balcony`,
 *    `at` m over P) a hard shadow band, and under each sill course (`sills`) a blackened line (`sill`), each `px` pixels deep on screen
 *    held within `m` [min, max] metres, darkened to `tone`; on the street fronts and the Mound faces alike. The street fronts' stone
 *    lifted `lift` (linear) so their mean holds (pass 4: 1.1, was 1.06; the p3 east end's mean fell 2.5 with the blackened dressings).
 *  - `step` (F1, s1 gap 3: the Mound's bay set-backs only at 3x; R-wv2-b: deep vertical bay modelling): at the edge of each set-back bay
 *    group (wave 28's), a hard vertical shadow strip `px` pixels wide within `m` metres, darkened to `tone`; none where a pixel spans
 *    more than `far` m (wv-overview), so no banding far off.
 *  - `gable` (F6, s1 gap 1, s2 gap 2: the Mound's gables and stacks darker since wave 28 but a cool grey, (109,100,93) at Mound x 300-350
 *    y 150-200; R-wv2-b: a sooted warm brown): in the paint's program, on the Mound's faces over `from` m (wave 28's gable rule), the
 *    stone times `tint` (linear, about luma-neutral: red up, blue down), so they take about (114,100,86), the body's hue at their value.
 *    The `pale` rule runs in the paint only under `below` m (the main cornice), so the gables' value is wave 28's.
 *  Pass 3: pass 2's soffit rule withdrawn: the hotel's soffits already take wave 24's 0.18 (frontageRelief24), and the p2 capture
 *  moved the east end 0.11%.
 *  - `courses` (pass 3; F6 s1 gap 2, s2: the p2 capture's bands barely showed at the east end, x 300-940 y 400-600, because its street
 *    fronts are the paint's canted bays and their moulded bands, sill courses, heads and balconies in the pale dressing, standing in front
 *    of the facade): in the paint's program, on the street fronts, the hotel stone paler than `pale` times the stone's luma (the dressing's
 *    courses, cornice, heads, balusters) up to `top` m over P darkened to `tone`, so they read as R-wv2-a2's blackened horizontals. */
export const BALMORAL_W29={pale:{knee:1.0,hue:[1.0,.84,.86] as const,mid:[1.0,.95,.955] as const,course:[.72,.6,.48] as const,split:[1.0,1.3] as const,under:.5},warm:[.85,1.0,1.35] as const,cornice:{px:4,m:[.3,.9] as const,tone:.42},balcony:{at:8.2,px:3.5,m:[.3,.8] as const,tone:.64},
 sills:[12.78,16.48,20.08] as const,sill:{px:2,m:[.12,.4] as const,tone:.66},lift:1.1,step:{px:3.5,m:[.25,.8] as const,tone:.55,far:.8},
 gable:{tint:[1.1,1.0,.84] as const,from:26.0,below:25.5},courses:{pale:1.05,tone:.85,top:26.6}} as const;
// wave 36 (F1, both frontage baselines a0968d69 s1/s2: heavy black shadows under every course stripe the east end, x 290-940 y 380-660;
// R-wv2-a2 MEASURED over x 560-1000 y 330-700: the darkest row median 0.69 of the wall's, against 0.45 here): the balcony band 0.64 (was 0.5), the sill lines 0.66 (was 0.55), the street fronts' pale dressings in the paint 0.85
// (was 0.5; pass 2: 0.72 left the darkest row 0.56 of the wall). The cornice's own band kept: R-wv2-a2's one heavy shadow. ASSUMED.
/** BALMORAL_W29 as GLSL for a Lambert fragment program after balmoralStone28: `gate` (a GLSL float) limits it to the hotel's stone; `P`
 *  the hotel's street level; `stoneLuma` the hotel stone's linear luma; `facade` set in the facade's program (its texel is read again
 *  from `map`; `cornice` the facade's top, m over P, `bay` its tile's width, m, `group` the set-back bays' group); otherwise the paint's
 *  (the vertex colour). Needs vNormal, vViewPosition and the hemisphere light. */
export function balmoralStone29(gate:string,P:number,stoneLuma:number,facade:false|{cornice:number;bay:number;group:number}):string{
 const W=BALMORAL_W29,f=(v:number)=>v.toFixed(4);
 const src=facade?'texture2D(map,vMapUv).rgb':'vColor.rgb';
 return `
// balmoral-stone-29-begin
#if NUM_HEMI_LIGHTS > 0
${facade?'':'#ifdef USE_COLOR\n'} {
  float zFull = smoothstep(0.3,0.45,dot(hemisphereLights[0].skyColor,vec3(0.2126,0.7152,0.0722)))*(${gate});
  vec3 zN = normalize((vec4(vNormal,0.0)*viewMatrix).xyz);
  vec3 zW = cameraPosition - vViewPosition*mat3(viewMatrix);
  float zH = zW.y-${f(P)};
  float zMound = max(smoothstep(0.45,0.8,-zN.x),smoothstep(0.45,0.8,zN.z))*step(0.0,zH);
  float zStreet = max(smoothstep(0.45,0.8,-zN.z),smoothstep(0.45,0.8,zN.x))*step(0.0,zH);
  // wave 29 (BALMORAL_W29.pale): the Mound faces' pale dressings down to about the stone's luma, their hue kept
  float zL = max(dot(${src},vec3(0.2126,0.7152,0.0722)),1e-4);
  float zPale = max(zMound,smoothstep(${f(W.pale.under)},${f(W.pale.under+.2)},-zN.y)*smoothstep(0.3,0.6,-normalize(cameraPosition-zW).x)*step(0.0,zH))${facade?'':`*step(zH,${f(W.gable.below)})`};
  float zK = mix(1.0,min(1.0,${f(W.pale.knee*stoneLuma)}/zL),zPale);
  vec3 zHue = mix(vec3(${W.pale.mid.map(f).join(',')}),vec3(${(facade?W.pale.hue:W.pale.course).map(f).join(',')}),smoothstep(${f(W.pale.split[0]*stoneLuma)},${f(W.pale.split[1]*stoneLuma)},zL));
  diffuseColor.rgb *= mix(vec3(1.0),zHue,zPale*zFull);${facade?`
  // wave 29 (BALMORAL_W29.bands): hard shadow bands under the main cornice and the balcony course, blackened lines under the sills, each
  // a few pixels deep on screen within its metres
  float zFw = fwidth(zH);
  float zC = ${f(facade.cornice)}-zH;
  float zB = ${f(1-W.cornice.tone)}*step(0.0,zC)*(1.0-step(clamp(${f(W.cornice.px)}*zFw,${f(W.cornice.m[0])},${f(W.cornice.m[1])}),zC));
  zB = max(zB,${f(1-W.balcony.tone)}*step(0.0,${f(W.balcony.at)}-zH)*(1.0-step(clamp(${f(W.balcony.px)}*zFw,${f(W.balcony.m[0])},${f(W.balcony.m[1])}),${f(W.balcony.at)}-zH)));${W.sills.map(y=>`
  zB = max(zB,${f(1-W.sill.tone)}*step(0.0,${f(y)}-zH)*(1.0-step(clamp(${f(W.sill.px)}*zFw,${f(W.sill.m[0])},${f(W.sill.m[1])}),${f(y)}-zH)));`).join('')}
  zK *= mix(1.0,${f(W.lift)},zStreet);
  float zD = 1.0-zB*max(zStreet,zMound);
  // wave 29 (BALMORAL_W29.step): a hard shadow strip at the foot of each set-back group's edge on the Mound faces, a few pixels wide
  float zU = vMapUv.x/${f(facade.group)};
  float zBack = floor(zU)-2.0*floor(0.5*zU);
  float zE = fract(zU)*${f(facade.group*facade.bay)};
  float zFe = fwidth(zE);
  zD *= mix(1.0,${f(W.step.tone)},zBack*zMound*(1.0-step(clamp(${f(W.step.px)}*zFe,${f(W.step.m[0])},${f(W.step.m[1])}),zE))*(1.0-step(${f(W.step.far)},zFe)));
  diffuseColor.rgb *= mix(vec3(1.0),pow(vec3(zD),vec3(${W.warm.map(f).join(',')})),zFull);`:''}
  diffuseColor.rgb *= mix(1.0,zK,zFull);${facade?'':`
  // wave 29 pass 3 (BALMORAL_W29.courses): the street fronts' pale dressings blackened
  diffuseColor.rgb *= mix(1.0,${f(W.courses.tone)},zFull*zStreet*step(${f(W.courses.pale*stoneLuma)},zL)*step(zH,${f(W.courses.top)}));`}${facade?'':`
  // wave 29 (BALMORAL_W29.gable): the Mound faces' gables, dormer cheeks and stacks warmed at their value
  diffuseColor.rgb *= mix(vec3(1.0),vec3(${W.gable.tint.map(f).join(',')}),zFull*zMound*smoothstep(${f(W.gable.from)},${f(W.gable.from+1)},zH));`}
 }
${facade?'':'#endif\n'}#endif
// balmoral-stone-29-end`;
}
/** Wave 30 (F1, F6; both frontage baselines 4a847bfc; R-wv2-a2, R-wv2-b). Day-only, like BALMORAL_W22: compiled into the day programs
 *  alone (waverley-frontage.ts), after balmoralStone29, so the night programs keep their bytes. ASSUMED values, tuned from captures.
 *  - `bands` (F1, both s1/s2 gap 1: the east end's cornices and balcony course cast 1-2 px shadows, x 300-940 y 380-620; R-wv2-a2: heavy
 *    cornices casting clear shadow bands): on the street fronts a hard-topped shadow `px` pixels deep within `m` metres, darkened to
 *    `tone`, under the frieze's foot (`frieze`: wave 29's band sat at the facade's top, 25.5 m, behind the frieze and cornice boxes, so it
 *    never showed; from `top`, the bows' head shade, down, so the bows take it too), the balcony slab and each sill course. Where wave 29's
 *    own band already darkens, only the difference is taken, so no pixel goes darker than `tone`.
 *  - `cornice` (F1, as `bands`: the cornice body in the frieze's shade read as one dark mass with the frieze, so its shadow read as none):
 *    in the paint, on the street fronts, the main cornice's upright face (the frieze-coloured box from `face[0]` to `face[1]` m over P)
 *    taken `lift` (linear) toward a lit stone lip, and the frieze under it (`frieze` m) darkened to `shade`, so a lit cornice stands over its
 *    shadow. The soffits keep wave 24's tone.
 *  - `streak` (F6, s1 gap 1/2, s2 gap 1/2: the east end's shade one uniform tone, x 300-940 y 400-600, and the Mound's face too clean,
 *    x 20-530 y 200-420; R-wv2-a2 and R-wv2-b: soot streaks run down the bays from the cornice): long streaks hanging from the cornice's
 *    foot (`from` m over P), world-space columns `cell` m apart (as wave 28's), `on` of them drawn, each its own width (`width` of the cell),
 *    length (`len` m) and darkness (to `dark`), fading out where a column falls under `fade` px.
 *  - `bays` (F6, s1/s2: no variation between bays on the street fronts): a smooth noise along the wall, `wave` m a cycle, takes the street
 *    fronts' tone +/- `k`, so whole bays part in value.
 *  - `upper` (F6, s1 gap 2: the Mound's upper storeys darker in R-wv2-b): on the Mound's faces the storeys from `from[0]` to `from[1]` m
 *    over P down to `dark`, under the cornice.
 *  - `lift`: the facade's street fronts and Mound faces lifted (linear) so their means hold under the new soot and bands.
 *  - `splay` (F1, s2 gap 3, w29 p2: the Mound's bays read as flat horizontal bands at native size, x 20-530 y 230-420; MEASURED on
 *    4a847bfc at y 230-340: the sunward splays (normal (-0.49,0,0.87)) 135-145 luma-ish against their fronts' 155-166, so the bays
 *    read inverted, and the far splays no darker than the fronts): on the Mound's canted bays the splay facing the sun (`lit` normals,
 *    plan [x, z]) `gain` (linear) and the one turned away (`dark` normals) `shade`, matched within `match` (cosine). */
// pass 2 (the p1 capture 8e19bc56, measured against BASE: the cornice lip and its 14 px shadow read, but the sill bands, streaks and
// bays barely moved the east end's wall columns, and the Mound's sunward splays rose only to about their fronts, 156/153, 144/167):
// the sill bands deeper and darker, the streaks darker and longer, the bays' noise wider, the splay gain 1.75 (was 1.32); the Mound's
// lift 1.02 (was 1.05; its p90 rose 2 where the scorers ask it down) and the street fronts' 1.12 (was 1.08) for the darker soot.
// pass 3 (the p2 capture 04e2847f: the east end's wall at mid-height only 0.94 of BASE under a streak, as a linear fade from the
// cornice left little by 8 m down; the sunward splays 1.09, 0.94 and 1.0 of their fronts): the streaks fade as the square root of
// their run (`fall`), 12-24 m long, to 0.42; the bays +/-0.28; the splay gain 2.2.
// pass 5 (the final p4 capture bbc4f3a2: the bows' band under their head shade a saturated brown, (42,33,22) at east end x 720
// y 421, as it took wave 29's warm power (blue to the 1.35) at the deeper tone): the bands darken by `warm`, nearly neutral.
// wave 36 (F1, both frontage baselines a0968d69 s1/s2: heavy black shadows under every course stripe the east end, x 290-940 y 380-660;
// R-wv2-a2 MEASURED over x 560-1000 y 330-700: the darkest row median 0.69 of the wall's, against 0.45 here): the frieze, balcony and sill bands 0.56 (was 0.4). ASSUMED.
export const BALMORAL_W30={bands:{top:24.5,frieze:23.9,balcony:8.2,sills:[12.78,16.48,20.08] as const,px:[5,5,5] as const,m:[[.3,.7],[.3,.7],[.3,.55]] as const,tone:.56},
 cornice:{face:[25.0,26.5] as const,lift:2.6,frieze:[23.3,25.0] as const,shade:.6,grey:.55},
 streak:{from:25.0,cell:2.1,on:.5,width:[.35,.7] as const,len:[12,24] as const,dark:.42,fall:.5,fade:[6,10] as const},
 bays:{wave:7.3,k:.28},upper:{from:[13,24] as const,dark:.84},lift:{street:1.12,mound:1.02},
 splay:{gain:2.2,shade:.5,match:.97},warm:[.95,1.0,1.1] as const} as const;
/** BALMORAL_W30 as GLSL for a Lambert fragment program after balmoralStone29: `gate` (a GLSL float) limits it to the hotel's stone; `P`
 *  the hotel's street level; `facade` set in the facade's program; otherwise the paint's, `frieze` the frieze's vertex colour (linear);
 *  `splays` the Mound's canted bays' splay normals, plan [x, z]. Needs vNormal, vViewPosition and the hemisphere light. */
export function balmoralStone30(gate:string,P:number,facade:boolean,frieze:readonly number[],splays:{lit:readonly (readonly [number,number])[];dark:readonly (readonly [number,number])[];box:readonly number[]}):string{
 const W=BALMORAL_W30,B=W.bands,S=W.streak,W29=BALMORAL_W29,f=(v:number)=>v.toFixed(4);
 const h=(x:string,k:number)=>`fract(sin((${x})*${f(k)})*43758.55)`;
 const band=(top:string,at:number,px:number,m:readonly number[],tone:number)=>`${f(1-tone)}*step(0.0,${top}-yH)*(1.0-step(clamp(${f(px)}*yFw,${f(m[0]!)},${f(m[1]!)}),${f(at)}-yH))`;
 const uniq=(l:readonly (readonly [number,number])[])=>[...new Map(l.map(v=>[v.map(x=>x.toFixed(4)).join(),v] as const)).values()];
 const [bx0,bz0,bx1,bz1]=splays.box,inBox=`step(${f(bx0!)},yW.x)*step(yW.x,${f(bx1!)})*step(${f(bz0!)},yW.z)*step(yW.z,${f(bz1!)})`;
 const match=(list:readonly (readonly [number,number])[])=>list.length?`${list.map(([x,z])=>`smoothstep(${f(W.splay.match)},${f((1+W.splay.match)/2)},dot(normalize(yN.xz+vec2(0.00001,0.0)),vec2(${f(x)},${f(z)})))`).reduce((a,b)=>`max(${a},${b})`)}*${inBox}*yUp`:'0.0';
 return `
// balmoral-stone-30-begin
#if NUM_HEMI_LIGHTS > 0
${facade?'':'#ifdef USE_COLOR\n'} {
  float yFull = smoothstep(0.3,0.45,dot(hemisphereLights[0].skyColor,vec3(0.2126,0.7152,0.0722)))*(${gate});
  vec3 yN = normalize((vec4(vNormal,0.0)*viewMatrix).xyz);
  vec3 yW = cameraPosition - vViewPosition*mat3(viewMatrix);
  float yH = yW.y-${f(P)};
  float yUp = 1.0-smoothstep(0.3,0.5,abs(yN.y));
  float yMound = max(smoothstep(0.45,0.8,-yN.x),smoothstep(0.45,0.8,yN.z))*step(0.0,yH)*yUp;
  float yStreet = max(smoothstep(0.45,0.8,-yN.z),smoothstep(0.45,0.8,yN.x))*step(0.0,yH)*yUp;
  float yK = 1.0;
  // wave 30 (BALMORAL_W30.streak): long soot streaks hanging from the cornice's foot down the bays, street fronts and Mound faces
  float yA = (yW.x+yW.z)/${f(S.cell)};
  float yCol = floor(yA);
  float yWid = 0.5*mix(${f(S.width[0])},${f(S.width[1])},${h('yCol+3.1',5.17)});
  float yX = fract(yA)-0.5-(0.5-yWid)*(2.0*${h('yCol+3.1',7.77)}-1.0);
  float yIn = (1.0-smoothstep(0.0,yWid,abs(yX)))*step(1.0-${f(S.on)},${h('yCol+3.1',9.31)});
  float yLen = mix(${f(S.len[0])},${f(S.len[1])},${h('yCol+3.1',2.71)});
  float yDrop = ${f(S.from)}-yH;
  float ySt = yIn*step(0.0,yDrop)*pow(clamp(1.0-yDrop/yLen,0.0,1.0),${f(S.fall)})*(1.0-smoothstep(${f(1/S.fade[1])},${f(1/S.fade[0])},fwidth(yA)));
  yK *= 1.0-(1.0-${f(S.dark)})*(0.55+0.45*${h('yCol+3.1',4.41)})*ySt*max(yStreet,yMound);
  // wave 30 (BALMORAL_W30.upper): the Mound faces' upper storeys darker
  yK *= mix(1.0,${f(W.upper.dark)},smoothstep(${f(W.upper.from[0])},${f(W.upper.from[1])},yH)*step(yH,${f(BALMORAL_W29.gable.below)})*yMound);${facade?`
  // wave 30 (BALMORAL_W30.bays): the street fronts' bays part in value along the wall
  float yB = yA*${f(S.cell/W.bays.wave)};
  float yBf = fract(yB);
  float yBn = mix(${h('floor(yB)+0.7',3.97)},${h('floor(yB)+1.7',3.97)},yBf*yBf*(3.0-2.0*yBf));
  yK *= 1.0+${f(W.bays.k)}*(2.0*yBn-1.0)*yStreet;
  // wave 30 (BALMORAL_W30.bands): hard shadows under the frieze's foot, the balcony and the sills on the street fronts, beyond wave 29's
  float yFw = fwidth(yH);
  float yB30 = ${band(f(B.top),B.frieze,B.px[0],B.m[0],B.tone)};
  yB30 = max(yB30,${band(f(B.balcony),B.balcony,B.px[1],B.m[1],B.tone)});${B.sills.map(y=>`
  yB30 = max(yB30,${band(f(y),y,B.px[2],B.m[2],B.tone)});`).join('')}
  float yB29 = ${band(f(W29.balcony.at),W29.balcony.at,W29.balcony.px,W29.balcony.m,W29.balcony.tone)};${W29.sills.map(y=>`
  yB29 = max(yB29,${band(f(y),y,W29.sill.px,W29.sill.m,W29.sill.tone)});`).join('')}
  float yD = min(1.0,(1.0-yB30)/(1.0-yB29));
  yK *= mix(1.0,${f(W.lift.street)},yStreet)*mix(1.0,${f(W.lift.mound)},yMound);
  // wave 30 (BALMORAL_W30.splay): the Mound's canted bays, the sunward splay lit and the far one in shade
  yK *= mix(1.0,${f(W.splay.gain)},${match(uniq(splays.lit))});
  yK *= mix(1.0,${f(W.splay.shade)},${match(uniq(splays.dark))});
  diffuseColor.rgb *= mix(vec3(1.0),pow(vec3(mix(1.0,yD,yStreet)),vec3(${W.warm.map(f).join(',')})),yFull);`:`
  // wave 30 (BALMORAL_W30.cornice): the main cornice's upright face a lit lip, the frieze under it in its shadow, on the street fronts
  float yFr = (1.0-step(0.002,length(vColor.rgb-vec3(${frieze.map(v=>v.toFixed(5)).join(',')}))))*yStreet;
  yK *= mix(1.0,${f(W.cornice.lift)},yFr*step(${f(W.cornice.face[0])},yH)*step(yH,${f(W.cornice.face[1])}));
  float yFz = yFr*step(${f(W.cornice.frieze[0])},yH)*step(yH,${f(W.cornice.frieze[1])})*yFull;
  yK *= mix(1.0,${f(W.cornice.shade)},yFz);
  // pass 4 (the p3 capture: the darkened frieze a saturated brown, (42,33,22) at east end x 720 y 421): taken BALMORAL_W30.cornice.grey of the way to its luma
  diffuseColor.rgb = mix(diffuseColor.rgb,vec3(dot(diffuseColor.rgb,vec3(0.2126,0.7152,0.0722)))*vec3(1.03,0.99,0.94),${f(W.cornice.grey)}*yFz);`}
  diffuseColor.rgb *= mix(1.0,yK,yFull);
 }
${facade?'':'#endif\n'}#endif
// balmoral-stone-30-end`;
}
/** Wave 31 (F6, F1; both frontage baselines 9f1ab05b s1/s2 and the w30 p1 landing score; R-wv2-a2, R-wv2-a, R-wv2-b). Day-only, like
 *  BALMORAL_W30: compiled into the day programs alone (waverley-frontage.ts), after balmoralStone30, so the night programs keep their bytes.
 *  ASSUMED values, tuned from captures.
 *  - `warm` (F6 gap 1, both: the east end's shaded street fronts one flat cool taupe, p50 41,35,31 over x 320-940 y 400-680, R-B 9;
 *    R-wv2-a2 and R-wv2-a: red-brown sandstone even in shade): the street fronts' stone under the cornice's top (`top` m over P) taken
 *    toward a red-brown at about its luma (linear multipliers), fully from `from` luma up, so the darkest bands do not go a saturated brown.
 *  - `bays` (F6 gap 1, both: +/- 8-12 luma wanted between adjacent bays): in the facade's program each bay (its tile, floor of u; a bow is
 *    one tile, so it takes one tone) its own tone, +/- `k` (linear) from a hash, the two street fronts hashed apart.
 *  - `soot` (F6, s2 gap 1: soot under the cornices in R-wv2-a2): the facade's street fronts darkened to `dark` from `from[0]` m up to
 *    `from[1]` m, under the frieze.
 *  - `grey` (F6, s1 gap 2, s2 gap 3: the Mound's upper band too dark and too brown, p50 121,101,82 over x 20-530 y 200-290, against R-wv2-b's
 *    about 133,119,106, MEASURED here): on the Mound faces from `from[0]` m (fully from `from[1]`) up, through the attic and gables, the
 *    stone taken by `tint` (linear), so its soot greys and lifts and the drop from the lower storeys is about R-wv2-b's 19-26.
 *  - `knee` (F6, s2 gap 2: the Mound's lower storeys bleach to cream, p90 216,197,176 over x 50-500 y 300-420, against R-wv2-b's about
 *    196,179,167 (MEASURED here)): on the Mound faces under `below` m, albedo luma over `at` (linear) compressed to `slope` of its excess.
 *  - `teeth` (F1 gap 1, both: the cornices thin, R-wv2-a2 a heavy modillion cornice): in the paint's program, on the street fronts, the
 *    dressings (frieze, cornice and head-shade colours) between `band[0]` and `band[1]` m over P carry a modillion row: a block `width` of
 *    each `pitch` m drawn in the cornice stone at `lit` of its colour, over the frieze's shadow, and the same blocks on the main cornice's
 *    soffit (`soffit` m, the frieze-coloured underside the street sees from below); gone where a pitch falls under `fade` px, so it never
 *    beads at distance. Pass 2 (the p1a capture: at 0.75 m the bows' blocks read as 2-4 px dots): the pitch 1.05 m, the consoles' quarter bay.
 *  Pass 2 (the p1a capture, MEASURED: east end x 320-920 y 400-680 43,32,24 (R-B 17) but luma 34 against BASE 36; the Mound's lower band
 *  x 50-500 y 300-420 p50 fell 127 to 104 luma, as the knee caught the plain lifted stone; its upper band R-B 18 against R-wv2-b's 27):
 *  `warm` 1.06 lighter, `knee` at 1.3 (the lit splays only) and half the excess, `grey` less blue.
 *  Pass 3 (the p2 capture, MEASURED: the Mound's lower band p50 held at 127 luma but its p90 R 206 against the asked 195-200):
 *  `knee` at 1.2 and 0.4 of the excess.
 *  Pass 4 (the w31 p1 LAND score's new defect: the east end's Dutch gables, dormer heads, stacks and turret drums, x 470-540 y 210-290,
 *  left a grey-taupe 74,66,63 over the red-brown body and tower; and the Mound's upper band, 123,108,93, still about 10 short of R-wv2-b's
 *  133,119,106): `warm.top` raised over the whole roofscape (60 m), so the roofline is the body's one stone, its soot the attic's own
 *  (waves 22-26); `grey` lighter by about the asked 10 (linear 1.19, 1.23, 1.33 more). No per-bay tone on the roofscape: the paint has no
 *  bay index, and a world-space cell would split a gable along a seam.
 *  Pass 4b (the p5 capture: the clock stage's stonework, the paint's tower stone, 95,83,75 at east end x 580-720 y 170-260, against the
 *  shaft's 93,73,55 and the gables' 87,68,53): `warmGate`, the paint's warm taken on the tower's own stonework too. */
export const BALMORAL_W31={warm:{tint:[1.3,1.03,.78] as const,top:60,from:[.04,.12] as const},bays:{k:.42},soot:{from:[20.5,24.2] as const,dark:.72},
 grey:{from:[12,16] as const,tint:[1.19,1.36,1.62] as const},knee:{below:13.5,at:1.2,slope:.4},
 teeth:{band:[24.6,25.0] as const,soffit:[24.9,25.05] as const,pitch:1.05,width:.42,lit:.8,fade:[7,11] as const}} as const;
/** BALMORAL_W31 as GLSL for a Lambert fragment program after balmoralStone30: `gate` (a GLSL float) limits it to the hotel's stone; `P`
 *  the hotel's street level; `facade` set in the facade's program; otherwise the paint's, `dress` its dressing vertex colours (linear).
 *  Needs vNormal, vViewPosition and the hemisphere light. */
export function balmoralStone31(gate:string,P:number,facade:boolean|'tower',dress:{frieze:readonly number[];cornice:readonly number[];headShade:readonly number[]},warmGate=gate):string{
 if(facade==='tower')return balmoralTower31(P);
 const W=BALMORAL_W31,T=W.teeth,f=(v:number)=>v.toFixed(4),v3=(c:readonly number[])=>`vec3(${c.map(v=>v.toFixed(5)).join(',')})`;
 const is=(c:readonly number[])=>`(1.0-step(0.002,length(vColor.rgb-${v3(c)})))`;
 return `
// balmoral-stone-31-begin
#if NUM_HEMI_LIGHTS > 0
${facade?'':'#ifdef USE_COLOR\n'} {
  float qFull = smoothstep(0.3,0.45,dot(hemisphereLights[0].skyColor,vec3(0.2126,0.7152,0.0722)))*(${warmGate});
  float qG = ${gate};
  vec3 qN = normalize((vec4(vNormal,0.0)*viewMatrix).xyz);
  vec3 qW = cameraPosition - vViewPosition*mat3(viewMatrix);
  float qH = qW.y-${f(P)};
  float qUp = 1.0-smoothstep(0.3,0.5,abs(qN.y));
  float qMound = max(smoothstep(0.45,0.8,-qN.x),smoothstep(0.45,0.8,qN.z))*step(0.0,qH)*qUp;
  float qStreet = max(smoothstep(0.45,0.8,-qN.z),smoothstep(0.45,0.8,qN.x))*step(0.0,qH)*qUp;
  vec3 qC = diffuseColor.rgb;
  float qL = dot(qC,vec3(0.2126,0.7152,0.0722));
  // wave 31 (BALMORAL_W31.warm): the street fronts a red-brown sandstone in their shade
  qC *= mix(vec3(1.0),vec3(${W.warm.tint.map(f).join(',')}),qStreet*step(qH,${f(W.warm.top)})*smoothstep(${f(W.warm.from[0])},${f(W.warm.from[1])},qL));
  // wave 31 (BALMORAL_W31.grey): the Mound faces' upper storeys, attic and gables a greyer, lighter soot
  qC *= mix(vec3(1.0),vec3(${W.grey.tint.map(f).join(',')}),qG*qMound*smoothstep(${f(W.grey.from[0])},${f(W.grey.from[1])},qH));
  // wave 31 (BALMORAL_W31.knee): the Mound faces' lower storeys' highlights held under cream
  float qK = ${f(W.knee.at)}+(qL-${f(W.knee.at)})*${f(W.knee.slope)};
  qC *= mix(1.0,min(1.0,qK/max(qL,1e-4)),qG*qMound*step(qH,${f(W.knee.below)}));${facade?`
  // wave 31 (BALMORAL_W31.bays): each bay of the street fronts its own tone
  float qI = floor(vMapUv.x)+37.0*step(0.5,qN.x);
  qC *= 1.0+${f(W.bays.k)}*(2.0*fract(sin(qI*12.9898+4.1)*43758.55)-1.0)*qStreet;
  // wave 31 (BALMORAL_W31.soot): the street fronts sooted under the frieze
  qC *= mix(1.0,${f(W.soot.dark)},qG*qStreet*smoothstep(${f(W.soot.from[0])},${f(W.soot.from[1])},qH));`:`
  // wave 31 (BALMORAL_W31.teeth): a modillion row under the main cornice on the street fronts
  float qA = (qW.x+qW.z)/${f(T.pitch)};
  float qFa = fwidth(qA);
  float qT = (1.0-smoothstep(${f(T.width)}-qFa,${f(T.width)}+qFa,fract(qA)))*(1.0-smoothstep(${f(1/T.fade[1])},${f(1/T.fade[0])},qFa));
  float qSoffit = smoothstep(0.8,0.9,-qN.y)*step(${f(T.soffit[0])},qH)*step(qH,${f(T.soffit[1])})*${is(dress.frieze)};
  qT *= max(qStreet*step(${f(T.band[0])},qH)*step(qH,${f(T.band[1])})*max(max(${is(dress.frieze)},${is(dress.cornice)}),${is(dress.headShade)}),qSoffit);
  qC = mix(qC,${v3(dress.cornice)}*${f(T.lit)},qT*qG);`}
  diffuseColor.rgb = mix(diffuseColor.rgb,qC,qFull);
 }
${facade?'':'#endif\n'}#endif
// balmoral-stone-31-end`;
}
/** BALMORAL_W31.warm on the tower's street faces at every height (the tower's own stone, its texture's program), so the shaft keeps the
 *  body's red-brown (the p1a capture: the body warmed, the shaft left a grey taupe beside it). */
function balmoralTower31(P:number):string{
 const f=(v:number)=>v.toFixed(4),W=BALMORAL_W31.warm;
 return `
// balmoral-tower-31-begin
#if NUM_HEMI_LIGHTS > 0
 {
  float qFull = smoothstep(0.3,0.45,dot(hemisphereLights[0].skyColor,vec3(0.2126,0.7152,0.0722)));
  vec3 qN = normalize((vec4(vNormal,0.0)*viewMatrix).xyz);
  vec3 qW = cameraPosition - vViewPosition*mat3(viewMatrix);
  float qStreet = max(smoothstep(0.45,0.8,-qN.z),smoothstep(0.45,0.8,qN.x))*step(0.0,qW.y-${f(P)})*(1.0-smoothstep(0.3,0.5,abs(qN.y)));
  float qL = dot(diffuseColor.rgb,vec3(0.2126,0.7152,0.0722));
  diffuseColor.rgb *= mix(vec3(1.0),vec3(${W.tint.map(f).join(',')}),qFull*qStreet*smoothstep(${f(W.from[0])},${f(W.from[1])},qL));
 }
#endif
// balmoral-tower-31-end`;
}
/** Wave 32 (F6, F1; both frontage baselines 8c4c42f5 s1/s2 and the w31 p2 landing score; R-wv2-a2, R-wv2-a, R-wv2-b). Day-only, like
 *  BALMORAL_W31: compiled into the day programs alone (waverley-frontage.ts), after balmoralStone31 (the paint's after frontageSlate27),
 *  so the night programs keep their bytes. ASSUMED values, tuned from captures against the photos' boxes.
 *  - `pink` (F6 gap 1, both: the east end's shade, x 320-920 y 400-680, an even saturated sepia, MEASURED p50 44,34,25, hue 28, HSV
 *    saturation 0.43; R-wv2-a2 MEASURED in the same building (x 450-1500 y 250-750) a near-neutral grey, saturation 0.10-0.13, and R-wv2-a's
 *    graded stone pink, hue 315-337): on the street fronts (and the tower's) the stone over `from` luma taken by `tint` (linear) at its own
 *    luma and `grey` of the way to grey, a greyer pink-brown (aim hue about 20, saturation about 0.3), between the two photos.
 *    Pass 2 (the p1 capture: hue 10 read mauve-lilac over the lit faces and the tower, against the tan dressings): milder.
 *  - `ashlar` (F6, s2: no stone-to-stone variation on the east end): on the street fronts' walling (the facade, the paint's own stone)
 *    coursed blocks `course` m tall and `block` m long, broken joint, each its own tone +/- `k` (linear), faded out where a course falls
 *    under `fade` px, so far views take no speckle.
 *  - `soot` (F6, s1: R-wv2-a2 darker soot under the cornices; F1, both: the lower cornices and balcony courses 1-2 px bands): on the
 *    street fronts' facade a soft soot under each course in `under` (m over P), to `dark` at the course and gone `reach` m down, so each
 *    band carries a shadow under it, not a line.
 *  - `mound` (F6, s1: the Mound's lower storeys a cream-to-pink gradient (pass 2: the targets' chroma taken to the `chroma` power, as the
 *    sky's blue fill greys the rendered stone, MEASURED saturation 0.19 against the target's 0.26 on the p1 capture); its upper band only about 5 luma under the lower storeys where
 *    R-wv2-b's sits 10-14 under; the gables' soot blotchy grey smears, x 60-520 y 130-200): on the Mound faces the stone's chroma taken
 *    `even` of the way to one hue at its own luma, R-wv2-b's lower storeys' (`low`, MEASURED 150,132,111) under `split` m and its upper
 *    storeys' (`high`, MEASURED 131,118,106) over it; the band from `drop[0]` to `drop[1]` m darkened to `dark` (linear), and over the
 *    cornice (`roof` m) one even soot `soot` (linear) in place of wave 28's streaks off the gables' ledges (BALMORAL_W28.streak.sources).
 *  - `hump` (F1, s2: the bows' slate cones behind the corner balconies a flat black blob, east end x 450-537 y 320-353): the bow slate
 *    graded up its rise, `foot` to `crown` (linear) from `rise[0]` to `rise[1]` m over P, and lighter on the facets turned east by `turn`,
 *    so it reads as a rounded lead-grey cap. The cone's form is pending a ruling and is not touched.
 *  - `corner` (defect, s2 and the w31 p2 score: the corner facets turned between the street and the Mound, east end x 420-440 y 345-420,
 *    a near-white lilac 120,99,83 against the lit bows' 90,69,52): where a face is both a street face and a Mound face (a diagonal
 *    facet), wave 31's Mound grey (`BALMORAL_W31.grey.tint`) taken back off and the stone taken to `dark`, the lit bows' tone.
 *    Pass 3 (the p2 capture: the facet 106,86,72, luma 91 against the lit bows' about 73): `dark` 0.45 (was 0.62). */
/** Wave 33 (F6, both frontage baselines fe31e32c: the lit east-end stone pink-lilac, x 560-730 y 160-400, and one even tone): `pink` less
 *  blue and greyer (was .95,.97,1.3 and .15); `ashlar.k` .26 (was .16). R-wv2-a2's wall (x 450-1500 y 250-750) reads hue 215 raw, a dusk
 *  cast; balanced on its asphalt hue 17-18 and saturation about 0.22-0.26, on its road paint neutral (MEASURED; which neutral is right is ASSUMED). */
// wave 36 pass 3 (F1, both frontage baselines a0968d69: heavy black shadows under every course stripe the east end, x 290-940
// y 380-660; R-wv2-a2 MEASURED: the darkest row 0.69 of the wall's, 0.58 in the p2 capture ed3d1308): the soot under the courses 0.85
// (was 0.72). ASSUMED.
export const BALMORAL_W32={pink:{tint:[.97,.98,1.17] as const,grey:.4,from:[.04,.12] as const},
 // wave 47 soot (F1, F6; both frontage baselines 8095ac11: blocky square tiles about 4 px across at native size, east end x 300-940
 // y 440-700): a 0.62 m course at the east end draws ~5.8 px (MEASURED: window pitch ~39 px per 4.2 m bay, BASE x 640-800), where
 // the blocks' hard-edged +-26% tones read as pixel tiles, not ashlar; the blocks now show only where a course draws 10 px or more, and are
 // gone by 8 px (was 5 and 3). ASSUMED limits.
 ashlar:{course:.62,block:1.25,k:.26,fade:[8,10] as const},
 soot:{under:[8.2,12.78,16.48,20.08,23.9] as const,dark:.85,reach:1.4},
 mound:{even:.8,split:[19.6,20.4] as const,low:[150,132,111] as const,high:[131,118,106] as const,chroma:1.6,drop:[15.5,20.4] as const,dark:.78,roof:25.0,soot:.9},
 hump:{rise:[26.1,28.5] as const,foot:.95,crown:2.2,turn:.45},
 corner:{dark:.45}} as const;
/** BALMORAL_W32 as GLSL for a Lambert fragment program: `gate` (a GLSL float) limits it to the hotel's stone; `P` the hotel's street
 *  level; `kind` the program ('facade', 'paint' or 'tower'); in the paint's, `paint` the vertex colours (linear) of the hotel's own stone
 *  and the bows' slate. Needs vNormal, vViewPosition and the hemisphere light (the paint's vColor). */
export function balmoralStone32(gate:string,P:number,kind:'facade'|'paint'|'tower',paint?:{stone:readonly number[];bowSlate:readonly number[]}):string{
 const W=BALMORAL_W32,M=W.mound,A=W.ashlar,f=(v:number)=>v.toFixed(4),v3=(c:readonly number[])=>`vec3(${c.map(v=>v.toFixed(5)).join(',')})`;
 const lin=(c:readonly number[])=>c.map(v=>Math.pow(v/255,2.2)),hue=(c:readonly number[])=>{const l=lin(c),y=.2126*l[0]!+.7152*l[1]!+.0722*l[2]!,q=l.map(v=>Math.pow(v/y,M.chroma)),z=.2126*q[0]!+.7152*q[1]!+.0722*q[2]!;return q.map(v=>v/z);};
 const is=(c:readonly number[])=>`(1.0-step(0.002,length(vColor.rgb-${v3(c)})))`;
 const stone=kind==='paint'?is(paint!.stone):'1.0';
 return `
// balmoral-stone-32-begin
#if NUM_HEMI_LIGHTS > 0
${kind==='paint'?'#ifdef USE_COLOR\n':''} {
  float zDay = smoothstep(0.3,0.45,dot(hemisphereLights[0].skyColor,vec3(0.2126,0.7152,0.0722)));
  float zFull = zDay*(${gate});
  vec3 zN = normalize((vec4(vNormal,0.0)*viewMatrix).xyz);
  vec3 zW = cameraPosition - vViewPosition*mat3(viewMatrix);
  float zH = zW.y-${f(P)};
  float zUp = 1.0-smoothstep(0.3,0.5,abs(zN.y));
  float zMound = max(smoothstep(0.45,0.8,-zN.x),smoothstep(0.45,0.8,zN.z))*step(0.0,zH)*zUp;
  float zStreet = max(smoothstep(0.45,0.8,-zN.z),smoothstep(0.45,0.8,zN.x))*step(0.0,zH)*zUp;
  float zStone = ${stone};
  vec3 zC = diffuseColor.rgb;
  float zL = dot(zC,vec3(0.2126,0.7152,0.0722));
  // wave 32 (BALMORAL_W32.corner): a diagonal facet, both a street face and a Mound face, off wave 31's Mound grey and to the lit bows' tone
  float zBoth = min(zStreet,zMound)*zStone${kind==='tower'?'*0.0':''};
  zC *= mix(vec3(1.0),vec3(${BALMORAL_W31.grey.tint.map(v=>f(W.corner.dark/v)).join(',')}),zBoth*smoothstep(${f(BALMORAL_W31.grey.from[0])},${f(BALMORAL_W31.grey.from[1])},zH));
  zC *= mix(1.0,${f(W.corner.dark)},zBoth*(1.0-smoothstep(${f(BALMORAL_W31.grey.from[0])},${f(BALMORAL_W31.grey.from[1])},zH)));
  zL = dot(zC,vec3(0.2126,0.7152,0.0722));
  // wave 32 (BALMORAL_W32.pink): the street fronts' shade a greyer pink-brown at its own luma
  vec3 zP = zC*vec3(${W.pink.tint.map(f).join(',')});
  zP *= zL/max(dot(zP,vec3(0.2126,0.7152,0.0722)),1e-5);
  zP = mix(zP,vec3(zL),${f(W.pink.grey)});
  zC = mix(zC,zP,zStreet*(1.0-zBoth)*zStone*smoothstep(${f(W.pink.from[0])},${f(W.pink.from[1])},zL));
  // wave 32 (BALMORAL_W32.mound): the Mound faces one hue below and one above the top storey's course, the top band darker, the gables evenly weathered
  float zHi = smoothstep(${f(M.split[0])},${f(M.split[1])},zH);
  zC = mix(zC,zL*mix(${v3(hue(M.low))},${v3(hue(M.high))},zHi),${f(M.even)}*zMound*zStone);
  zC *= mix(1.0,${f(M.dark)},smoothstep(${f(M.drop[0])},${f(M.drop[1])},zH)*step(zH,${f(M.roof)})*zMound*zStone);
  zC *= mix(1.0,${f(M.soot)},step(${f(M.roof)},zH)*zMound*zStone);${kind==='facade'?`
  // wave 32 (BALMORAL_W32.ashlar): the street fronts' walling in coursed blocks, each its own tone
  float zCo = zH/${f(A.course)};
  float zAl = mix(zW.x,zW.z,step(0.5,zN.x))/${f(A.block)}+0.5*(floor(zCo)-2.0*floor(0.5*zCo));
  float zHs = fract(sin(floor(zCo)*17.13+floor(zAl)*7.31+3.7)*43758.55);
  float zFa = 1.0-smoothstep(${f(1/A.fade[1])},${f(1/A.fade[0])},fwidth(zCo));
  zC *= 1.0+${f(A.k)}*(2.0*zHs-1.0)*zFa*zStreet;
  // wave 32 (BALMORAL_W32.soot): a soft soot under each course on the street fronts
  float zS = 0.0;${W.soot.under.map(y=>`
  zS = max(zS,step(0.0,${f(y)}-zH)*pow(clamp(1.0-(${f(y)}-zH)/${f(W.soot.reach)},0.0,1.0),1.5));`).join('')}
  zC *= mix(1.0,${f(W.soot.dark)},zS*zStreet);`:''}${kind==='paint'?`
  // wave 32 (BALMORAL_W32.hump): the bows' slate cones graded up their rise and lighter on the facets turned east
  float zBow = ${is(paint!.bowSlate)};
  float zT = smoothstep(${f(W.hump.rise[0])},${f(W.hump.rise[1])},zH);
  diffuseColor.rgb = mix(diffuseColor.rgb,zC,zFull);
  diffuseColor.rgb *= mix(1.0,mix(${f(W.hump.foot)},${f(W.hump.crown)},zT)*(1.0+${f(W.hump.turn)}*zN.x),zBow*zDay);`:`
  diffuseColor.rgb = mix(diffuseColor.rgb,zC,zFull);`}
 }
${kind==='paint'?'#endif\n':''}#endif
// balmoral-stone-32-end`;
}
/** Wave 34 (F1, F2, F6; both frontage baselines dc25aa63; R-wv2-a2, R-wv2-b). Day-only, like BALMORAL_W32: compiled into the day programs
 *  alone (waverley-frontage.ts), last in each, so the night programs keep their bytes. ASSUMED values, tuned from captures.
 *  - `hue` (F6, both: the hotel mauve from the east end, MEASURED hue 15-22, peach-pink at the Mound's gables and tower, 18-23, pink-red in
 *    wv-north-bridge-side, 19-22; R-wv2-b MEASURED hue 23-35, saturation 0.17-0.27): all the hotel's stone, dressings with it, `even` of the
 *    way to one tan (`street`, `mound` sRGB; the Mound's a little stronger, as the sky's blue fill greys it) at its own luma; the Mound
 *    faces `dark` (linear), R-wv2-b's weathered stone.
 *  - `glass` (F1, both: the street windows black voids with floating jambs; R-wv2-a2: pale sashes, glass holding the sky): each opening of
 *    the facade tile on the street fronts and their bows (`windows`: foot, width, height m, arched) redrawn: glass holding `sky` (linear
 *    radiance) varied by window and by pane (`vary`), `blind` of the windows with a pale blind in the upper sash, pale sashes (`sash`
 *    albedo), a soft shade under the head only, the jambs one dressed stone (`jamb` albedo luma) `reach` m wide. The openings keep their
 *    size. `ground` the share in the street arches; `pane` in the tower's lancets and the
 *    street fronts' attic panes. Pass 1b (the b1 capture: the arches a bright blue, the stone saturation 0.35, the bow roofs pale brickwork):
 *    greyer glass and stone, the bow roofs the gables' own tone in plain courses.
 *    Wave 35 (both frontage baselines 27fa62cf: the Mound windows still black, x 20-530 y 180-385; R-wv2-b: white-barred, varied by storey):
 *    `mound` the same on the Mound's walls, at `sky` of the glass and `sash` of the bars (the sunlit, then the shaded faces); its mezzanine and first-floor windows `wide`
 *    times their width, in three lights. `wall` (F6, both: the Mound's walls pale cream): their albedo luma over `knee` (`south` on the sunlit faces) keeps `keep` of the excess.
 *  - `bow` (F1, both: dark smooth half-domes before the gables; R-wv2-a2 has stone there): the bow roofs' slate drawn as coursed stone
 *    (`stone` albedo, `course` and `block` m, joints to `joint`). The cone's form is pending a ruling and is not touched.
 *  - `lead` (F6, s1: the lead flat blue): the lead's blue taken down (linear). */
export const BALMORAL_W34={hue:{even:.85,street:[150,136,117] as const,mound:[150,130,102] as const,dark:.78},
 glass:{windows:[[.6,2.4,3.7,1],[5.3,1.5,1.9,0],[9.2,1.7,2.6,0],[13.0,1.5,2.45,0],[16.7,1.4,2.1,0],[20.3,1.32,1.9,1]]/* wave 39: the facade texture's sizes (balmoralFacadeTexture) */ as readonly (readonly [number,number,number,number])[],
  sky:[.1,.122,.15] as const,vary:[.3,1.1] as const,ground:.55,blind:.25,cream:[.15,.135,.11] as const,sash:[.8,.75,.66] as const,jamb:.3,reach:.4,pane:.28,mound:{sky:[.75,.7,.62] as const,sash:[.62,1.6] as const,wall:{knee:.75,south:.46,keep:.4},wide:[1.5,1.17] as const}},
 bow:{stone:[.2,.168,.124] as const,course:.62,block:1.7,joint:.72},lead:[1.06,1.0,.84] as const} as const;
/** W40 F6 (frontage baseline b3b73706 s1: the hotel's day glazing, wv-balmoral-east-end x 380-940 y 380-650, pale grey, lighter than
 *  R-wv2-a2's dark panes). MEASURED on BASE: the street fronts' panes (95,107,120) level with the stone beside them (120,106,88), luma
 *  ratio 1.0; R-wv2-a2's panes about .6 of its stone (its p15 against its median, 27-30 against 45-47, x 700-1500 y 300-700). The sky in
 *  the street fronts' glass (BALMORAL_W34.glass.sky) scaled by `street`; the Mound's (glass.mound.sky), the sashes and the blinds' share
 *  are unchanged. A pane's glass is not taken under `floor` (linear luma), so the dimmest windows keep W34's sky (waverley-frontage-w34.test.ts:
 *  every street window over .02); the street arches keep W34's glass, as their
 *  variation (max over min, the same test) needs it. Day program only, as BALMORAL_W34. ASSUMED amounts, tuned from the capture. */
export const BALMORAL_W40_GLASS={street:.45,floor:.026} as const;
/** BALMORAL_W34 as GLSL for a Lambert fragment program after balmoralStone32: `gate` (a GLSL float) limits it to the hotel's stone; `P` the
 *  hotel's street level; `kind` the program; `tile` the facade texture's bay, foot and cornice (m), and the east front's least x; `paint` the paint's vertex colours
 *  (linear) and the hotel's plan box. Needs vNormal, vViewPosition and the hemisphere light (vMapUv, or the paint's vColor). */
export function balmoralStone34(gate:string,P:number,kind:'facade'|'paint'|'tower',o:{tile?:{bay:number;below:number;cornice:number;eastFrom:number};paint?:{bowSlate:readonly number[];lead:readonly number[];pane:readonly number[];box:readonly number[]}}={}):string{
 const W=BALMORAL_W34,G=W.glass,B=W.bow,f=(v:number)=>v.toFixed(4),v3=(c:readonly number[])=>`vec3(${c.map(v=>v.toFixed(5)).join(',')})`;
 const tan=(c:readonly number[])=>{const l=c.map(v=>Math.pow(v/255,2.2)),y=.2126*l[0]!+.7152*l[1]!+.0722*l[2]!;return l.map(v=>v/y);};
 const is=(c:readonly number[])=>`(1.0-step(0.002,length(vColor.rgb-${v3(c)})))`;
 const tile=o.tile,paint=o.paint;
 return `
// balmoral-stone-34-begin
#if NUM_HEMI_LIGHTS > 0
${kind==='paint'?'#ifdef USE_COLOR\n':kind==='tower'||kind==='facade'?'#ifdef USE_MAP\n':''} {
  float kDay = smoothstep(0.3,0.45,dot(hemisphereLights[0].skyColor,vec3(0.2126,0.7152,0.0722)));
  vec3 kN = normalize((vec4(vNormal,0.0)*viewMatrix).xyz);
  vec3 kW = cameraPosition - vViewPosition*mat3(viewMatrix);
  float kH = kW.y-${f(P)};
  float kMound = max(smoothstep(0.45,0.8,-kN.x),smoothstep(0.45,0.8,kN.z))*(1.0-smoothstep(0.02,0.1,-kN.y));
${kind==='paint'?'':`  vec3 kT = texture2D(map,vMapUv).rgb;
  float kPale = smoothstep(0.0,0.02,kT.r-kT.b);
`}  // wave 34 (BALMORAL_W34.hue): the hotel's stone one tan in every view, at its own luma; the Mound faces weathered darker
  vec3 kC = diffuseColor.rgb;
  float kL = dot(kC,vec3(0.2126,0.7152,0.0722));
  kC = mix(kC,kL*mix(${v3(tan(W.hue.street))},${v3(tan(W.hue.mound))},kMound),${f(W.hue.even)});
  kC *= mix(1.0,${f(W.hue.dark)},kMound);${kind==='facade'?`
  float kKn = mix(${f(G.mound.wall.knee)},${f(G.mound.wall.south)},smoothstep(0.6,0.85,kN.z));
  float kF = dot(kC,vec3(0.2126,0.7152,0.0722));
  kC *= mix(1.0,min(1.0,(kKn+${f(G.mound.wall.keep)}*(kF-kKn))/max(kF,0.001)),kMound);`:''}
  diffuseColor.rgb = mix(diffuseColor.rgb,kC,kDay*(${gate})${kind==='paint'?'':'*kPale'});${kind==='facade'?`
  // wave 34 (BALMORAL_W34.glass): the street fronts' openings, sky in the glass behind pale sashes
  float kStreet = max(max(smoothstep(0.45,0.8,-kN.z),smoothstep(0.45,0.8,kN.x)),smoothstep(0.02,0.1,-kN.y))*kDay;
  float kY = vMapUv.y*${f(tile!.below+tile!.cornice)}-${f(tile!.below)};
  float kU = (fract(vMapUv.x)-0.5)*${f(tile!.bay)};
  float kA = abs(kU);
  float kPu = max(fwidth(vMapUv.x)*${f(tile!.bay)},0.001);
  float kPy = max(fwidth(vMapUv.y)*${f(tile!.below+tile!.cornice)},0.001);
  float kP = max(kPu,kPy);
  vec4 kO = vec4(-99.0,1.0,1.0,0.0);${G.windows.map(([y,w,h,a])=>`
  kO = mix(kO,vec4(${[y,w,h,a].map(f).join(',')}),step(${f(y-.35)},kY)*step(kY,${f(y+h+.36)}));`).join('')}
  // wave 35 (BALMORAL_W34.glass.mound): the Mound's openings too, the two lower storeys in three lights
  float kM = kMound*(1.0-step(0.5,kStreet))*kDay;
  float kG = max(kStreet,kM);
  float kTri = step(0.5,kM)*step(5.0,kO.x)*step(kO.x,10.0);
  kO.y *= mix(1.0,mix(${f(G.mound.wide[0])},${f(G.mound.wide[1])},step(8.0,kO.x)),kTri);
  float kTop = kO.x+kO.z;
  float kHalf = 0.5*kO.y;
  float kSpring = kTop-kHalf;
  float kD = max(kA-kHalf,max(kO.x-kY,kY-kTop));
  kD = mix(kD,max(kD,length(vec2(kU,max(kY-kSpring,0.0)))-kHalf),kO.w);
  float kOpen = clamp(0.5-kD/kP,0.0,1.0)*step(-50.0,kO.x);
  float kGround = step(2.0,kO.y)*(1.0-kTri);
  float kRail = mix(kO.x+0.52*kO.z,2.0,kGround);
  // pass 2 (the p1 LAND score: panes seen edge-on at the left corner hatched, x 330-355 y 660-715): no upright bars on a wall seen edge-on
  // and (the same score: a sliver of window at x 527-533 y 665-715) none on the Princes Street front's narrow returns, where the tile's
  // window wraps the corner: there it is the same window, lit as the front's part of it
  float kReturn = step(0.7,kN.x)*step(-0.02,kN.y)*step(kW.x,${f(tile!.eastFrom)});
  float kFace = (1.0-smoothstep(1.6,2.2,kPu/kPy))*(1.0-kReturn);
  float kCross = max(kFace*clamp(0.5-(abs(kA-kTri*kO.y/6.0)-0.055)/kPu,0.0,1.0),clamp(0.5-(abs(kY-kRail)-0.06)/kPy,0.0,1.0));
  kCross = max(kCross,kGround*max(kFace*clamp(0.5-(abs(kA-0.6)-0.05)/kPu,0.0,1.0),clamp(0.5-(abs(kY-kSpring)-0.06)/kPy,0.0,1.0)));
  float kSash = max(kCross,clamp(0.5-(-kD-0.1)/kP,0.0,1.0));
  // the jambs: one dressed stone, no dark cut round them
  float kJ = clamp(0.5-max(kA-kHalf-${f(G.reach)},max(kO.x-0.3-kY,kY-kTop-0.02))/kP,0.0,1.0)*(1.0-kGround)*step(-50.0,kO.x);
  diffuseColor.rgb = mix(diffuseColor.rgb,${v3(tan(W.hue.street).map(v=>v*G.jamb))},0.85*kJ*(1.0-kOpen)*kStreet);
  float kId = floor(vMapUv.x)+57.0*step(0.5,kN.x)*(1.0-kReturn)+kO.x*3.7;
  float kR1 = fract(sin(kId*12.9898+1.7)*43758.55);
  float kR2 = fract(sin(kId*7.233+5.1)*43758.55);
  float kR3 = fract(sin(kId*3.117+2.3*step(0.0,kU)+4.9*step(kRail,kY))*43758.55);
  float kUp = clamp((kY-kO.x)/kO.z,0.0,1.0);
  float kBright = mix(${f(G.vary[0])},${f(G.vary[1])},kR1)*(0.8+0.4*kR3)*mix(0.7,1.1,kUp)*mix(1.0,${f(G.ground)},kGround);
  float kBlind = step(kR2,${f(G.blind)})*step(kRail,kY)*(1.0-kGround);
  float kHead = 1.0-0.55*clamp(0.5-(kTop-0.2-kY)/kPy,0.0,1.0)*(1.0-kO.w);
  vec3 kGlass = mix(${v3(G.sky)}*kBright,${v3(G.cream)}*mix(0.7,1.0,kR1),kBlind);
  diffuseColor.rgb = mix(diffuseColor.rgb,mix(vec3(0.02),${v3(G.sash)}*mix(vec3(1.0),mix(vec3(${f(G.mound.sash[0])}),${v3([1,.92,.78].map(v=>v*G.mound.sash[1]))},smoothstep(0.6,0.85,-kN.x)),kM),kSash)*kHead,kOpen*kG);
  // W40 F6 (BALMORAL_W40_GLASS): the street fronts' sky in the glass scaled down, the dimmest panes held at W34's floor
  float kW40 = max(${f(BALMORAL_W40_GLASS.street)},min(1.0,${f(BALMORAL_W40_GLASS.floor)}/max(dot(kGlass,vec3(0.2126,0.7152,0.0722)),1e-4)));
  kW40 = mix(kW40,1.0,kGround); // the street arches (shopfronts, under the brief's box) keep W34's glass
  totalEmissiveRadiance += kGlass*(1.0-kSash)*kHead*kOpen*kG*mix(vec3(kW40),${v3(G.mound.sky)},kM);`:kind==='tower'?`
  // wave 34 (BALMORAL_W34.glass.pane): sky in the tower's lancets
  totalEmissiveRadiance += ${v3(G.sky.map(v=>v*G.pane))}*(1.0-smoothstep(0.02,0.06,kT.r))*(1.0-0.5*kMound)*kDay;`:`
  // wave 34 (BALMORAL_W34.bow): the bow roofs as coursed stone
  float kBow = ${is(paint!.bowSlate)}*kDay;
  float kCo = (kH-26.1)/${f(B.course)};
  float kRow = floor(kCo);
  float kBl = kW.x/${f(B.block)}+0.5*(kRow-2.0*floor(0.5*kRow));
  float kJt = 1.0-smoothstep(0.08,0.24,fract(kCo));
  float kTn = 1.0+0.16*(2.0*fract(sin(kRow*17.13+floor(kBl)*7.31)*43758.55)-1.0);
  diffuseColor.rgb = mix(diffuseColor.rgb,${v3(B.stone)}*kTn*mix(1.0,${f(B.joint)},kJt),kBow);
  // wave 34 (BALMORAL_W34.lead): the lead greyer
  float kLead = (1.0-step(0.004,length(vColor.rgb-${v3(paint!.lead)})))*kDay;
  diffuseColor.rgb *= mix(vec3(1.0),${v3(W.lead)},kLead);
  totalEmissiveRadiance *= mix(vec3(1.0),${v3(W.lead)},kLead);
  // wave 34 (BALMORAL_W34.glass.pane): sky in the hotel's attic panes
  float kIn = step(${f(paint!.box[0]!-4)},kW.x)*step(kW.x,${f(paint!.box[2]!+4)})*step(${f(paint!.box[1]!-4)},kW.z)*step(kW.z,${f(paint!.box[3]!+4)})*step(19.0,kH)*step(kH,45.0);
  totalEmissiveRadiance += ${v3(G.sky.map(v=>v*G.pane))}*${is(paint!.pane)}*(1.0-kMound*(1.0-step(0.3,max(-kN.z,kN.x))))*kIn*kDay;`}
 }
#endif
#endif
// balmoral-stone-34-end`;
}
/** Wave 34 (F2, both frontage baselines dc25aa63: the dials blank white discs, east end x 658-692 y 200-235, Mound x 122-148 y 80-105;
 *  R-wv2-b: a strong numeral ring in a dark rim). By day the dial carries twelve numeral bars (`bar` half width, from `numerals[0]` to
 *  `numerals[1]`, every third `quarter` wider) on a ring `tone` of the dial's white, a fine circle inside them and a dark rim, all shares
 *  of the radius, in `ink` of the white. `hands` the hands' widening on this dial. ASSUMED sizes, read off R-wv2-b; the bars hold about
 *  2 px at the Mound's 22 px dial. */
export const BALMORAL_DIAL_34={numerals:[.6,.88] as const,bar:.085,quarter:1.25,tone:.78,circle:[.53,.565] as const,rim:.93,ink:.1,hands:2} as const;
/** Wave 35 (F2 night, both frontage baselines 27fa62cf: the dials wash to white and lose their numerals): after dark the same ring, its
 *  `ink` blacker under the dial's own light, on a face at `face` of it, so the glow stays under white. ASSUMED, tuned from captures. */
export const BALMORAL_DIAL_35={face:.42,ink:.03,tone:.9} as const;
/** BALMORAL_DIAL_34 as GLSL for the dials' day program (BALMORAL_DIAL_35 over it for the `night`'s): each dial's centre and outward normal (world), and the dials' radius. */
export function balmoralDial34(dials:readonly {centre:readonly number[];normal:readonly number[]}[],radius:number,night=false):string{
 const D=night?{...BALMORAL_DIAL_34,...BALMORAL_DIAL_35}:{...BALMORAL_DIAL_34,face:1},tag=night?'balmoral-dial-35':'balmoral-dial-34',f=(v:number)=>v.toFixed(5);
 return `
// ${tag}-begin
 {
  vec3 dW = cameraPosition - vViewPosition*mat3(viewMatrix);
  vec2 dQ = vec2(0.0);${dials.map(({centre:c,normal:n})=>`
  dQ = mix(dQ,vec2(dot(dW.xz-vec2(${f(c[0]!)},${f(c[2]!)}),vec2(${f(n[2]!)},${f(-n[0]!)})),dW.y-${f(c[1]!)}),step(length(dW-vec3(${c.map(f).join(',')})),${f(radius+.1)}));`).join('')}
  dQ /= ${f(radius)};
  float dR = length(dQ);
  float dPx = max(fwidth(dW.y)/${f(radius)},0.002);
  float dT = atan(dQ.x,dQ.y)*${f(6/Math.PI)};
  float dK = floor(dT+0.5);
  float dWide = ${f(D.bar)}*(1.0+${f(D.quarter-1)}*(1.0-step(0.1,abs(dK-3.0*floor(dK/3.0+0.5)))));
  float dOff = abs(dR*sin((dT-dK)*${f(Math.PI/6)}));
  float dBand = clamp(0.5+(dR-${f(D.numerals[0])})/dPx,0.0,1.0)*clamp(0.5+(${f(D.numerals[1])}-dR)/dPx,0.0,1.0);
  float dInk = dBand*clamp(0.5+(dWide-dOff)/dPx,0.0,1.0);
  dInk = max(dInk,clamp(0.5+(dR-${f(D.rim)})/dPx,0.0,1.0));
  dInk = max(dInk,0.7*clamp(0.5+(dR-${f(D.circle[0])})/dPx,0.0,1.0)*clamp(0.5+(${f(D.circle[1])}-dR)/dPx,0.0,1.0));
  float dTone = mix(1.0,${f(D.tone)},dBand)*mix(1.0,${f(D.ink)},dInk)${night?`*${f(D.face)}`:''};
  diffuseColor.rgb *= dTone;
  totalEmissiveRadiance *= dTone;
 }
// ${tag}-end`;
}
