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
export const BALMORAL_W22_FACADE={stain:{cornice:[.42,2.4] as const,course:[.26,1.1] as const,bands:[4.3,8.2,12.0,15.6,19.2] as const,along:2.2,pale:.5},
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
export const BALMORAL_W24_RELIEF={down:[-.75,-.95] as const,soffit:.3} as const;
/** Wave 24 (F1, as BALMORAL_W24_RELIEF; R-wv2-a2: under every cornice, course and head a shadow band on the wall): on the street fronts
 *  (world normal north or east, balmoralTone21's tStreet) by day, a cast shadow under every paler (projecting) dressing in the facade
 *  texture, reaching further than wave 22's contact shadow: where the texel `reach` m above is paler by more than `edge`, the wall is
 *  darkened up to `shade`, falling off over the reach. Not on the Mound's west face or the south return, whose tone the earlier tone work
 *  matched. Pass 1b (the r2 capture: the bands read, a little faint at native size): shade 0.5 (was 0.4). ASSUMED weights. */
export const BALMORAL_W24_CAST={reach:[.2,.4,.6] as const,edge:[.012,.06] as const,shade:.5} as const;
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
