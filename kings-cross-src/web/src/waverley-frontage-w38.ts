// Wave 38: the Balmoral one warm sandstone in every view, its clock stage no paler than the body by day; after dark graded floods under
// clipping on the clock stage and shaft, the mansard and stacks off the sky, the shopfronts lit with interiors (F6, F1; both frontage
// baselines 37a7706a s1/s2; wv-balmoral-east-end against R-wv2-a2, wv-waverley-bridge-mound and wv-waverley-bridge-east against R-wv2-b).

/** By day only (compiled into the day facade, paint and tower programs alone, last in each). ASSUMED values, tuned from captures.
 *  - `street` (F6 s1/s2 gap 1: the hotel darker brown at the east end, golden from the Mound and bridge-east). MEASURED on 37a7706a, hue
 *    of the box's mean sRGB: R-wv2-b's front x 200-600 y 400-560 hue 37.0 saturation 0.27 (luma 0.63 of its sky); the Mound's front x 30-400
 *    y 240-380 hue 35.3 saturation 0.27 (0.58 of its sky); bridge-east x 480-640 y 300-405 hue 33.1 saturation 0.27; the east end's street
 *    fronts x 290-940 y 380-660 hue 29.6 saturation 0.18 (0.63 of its sky). So the Mound and bridge-east views already sit within ~3 degrees
 *    and 0.01 of the photo and the east end is the odd one out: redder and greyer. The street fronts' stone (as BALMORAL_W37: blue under
 *    `chroma` of red) takes `k` times its chroma about its own luma, `tint` (linear) toward yellow and `gain`: a script on the box's mean
 *    gives hue 34-36, saturation 0.26-0.28, luma +4%.
 *  - `stage` (F2/F6 s2: "the stage paler and creamier than the body"; MEASURED Mound x 85-212 y 50-125 luma 131 saturation 0.15 against the
 *    body's 112 and 0.26; east end x 560-735 y 170-290 luma 103 against 94; R-wv2-b's tower 0.95 of its wall, greyer than it): the clock
 *    stage's stone, within `r` m of the tower's axis from `from` to `to` m over the street, times `dim` (linear) and its chroma `k`. */
export const BALMORAL_W38={chroma:.62,
 street:{k:1.3,tint:[1.0,1.0,.92] as const,gain:1.06},
 stage:{r:10.5,from:[39.4,39.8] as const,to:[49.6,50.2] as const,/* wave 55: down with the stage (were 40.6-41.0, 50.2-50.8) */dim:.8,k:1.2}} as const;

const f=(v:number)=>v.toFixed(4),v3=(c:readonly number[])=>`vec3(${c.map(v=>v.toFixed(5)).join(',')})`;

/** The same as GLSL: `gate` (a GLSL float) the hotel's stone; `kind` the program; `P` the street (world y); `tower` the clock tower's axis
 *  (plan x, z). Needs vNormal, viewMatrix, cameraPosition, vViewPosition, hemisphereLights and diffuseColor. */
export function balmoralStone38(gate:string,kind:'paint'|'facade'|'tower',o:{P:number;tower:readonly number[]}):string{
 const B=BALMORAL_W38,S=B.stage;
 return `
// balmoral-stone-38-begin
#if NUM_HEMI_LIGHTS > 0
${kind==='paint'?'#ifdef USE_COLOR':'#ifdef USE_MAP'}
 {
  float xSun = smoothstep(0.3,0.45,dot(hemisphereLights[0].skyColor,vec3(0.2126,0.7152,0.0722)));
  float xDay = xSun*(${gate});
  vec3 xN = normalize((vec4(vNormal,0.0)*viewMatrix).xyz);
  vec3 xW = cameraPosition - vViewPosition*mat3(viewMatrix);
  float xH = xW.y-${f(o.P)};
  // the street fronts look north and east (as BALMORAL_W34 parts the faces)
  float xStreet = max(smoothstep(0.45,0.8,-xN.z),smoothstep(0.45,0.8,xN.x))*(1.0-smoothstep(0.02,0.1,-xN.y));
  float xStage = (1.0-step(${f(S.r)},length(xW.xz-vec2(${f(o.tower[0]!)},${f(o.tower[1]!)}))))*smoothstep(${f(S.from[0])},${f(S.from[1])},xH)*(1.0-smoothstep(${f(S.to[0])},${f(S.to[1])},xH));
  vec3 xC = diffuseColor.rgb;
  float xL = max(dot(xC,vec3(0.2126,0.7152,0.0722)),0.0001);
  float xStone = 1.0-smoothstep(${f(B.chroma)},${f(B.chroma+.08)},xC.b/max(xC.r,0.0001));
  // wave 38 (BALMORAL_W38.street): the street fronts the Mound's sandstone in hue and saturation
  vec3 xS = (xL+(xC-xL)*${f(B.street.k)})*${v3(B.street.tint)}*${f(B.street.gain)};
  // wave 38 (BALMORAL_W38.stage): the clock stage no paler than the body
  vec3 xT = (xL+(xC-xL)*${f(S.k)})*${f(S.dim)};
  xC = mix(mix(xC,xS,xStreet),xT,xStage);
  diffuseColor.rgb = mix(diffuseColor.rgb,max(xC,vec3(0.0)),xStone*xDay);
 }
#endif
#endif
// balmoral-stone-38-end`;
}

/** After dark (night programs only, waverley-night.ts, appended to the lights' end hook so it sees the whole lit colour). ASSUMED values,
 *  tuned from captures; MEASURED on 37a7706a night, wv-balmoral-east-end:
 *  - `stage` (both s1/s2: the clock stage washed pale cream near clipping, relief lost, x 560-735 y 150-290; Mound x 85-212 y 50-125):
 *    stage luma median 122, p90 178, max 232 against the body's 79 / 172. Over `from` m, the lit colour's luma above `knee` (linear) keeps
 *    `slope` of its excess, then all of it times a flood graded from `foot` at the gallery to `top` at `span` m up, chroma `k`.
 *  - `shaft` (both: the shaft flat beige with a hard break against the orange body, x 605-730 y 250-400): median 91 hue 29 saturation 0.46
 *    against the body's 0.57 hue 27. A flood graded from `foot` at the shaft's foot to `top` at `span`, turned `tint` (linear) toward the
 *    body's warmth, but within the 2026-11-29 buff-brown ruling (waverley-balmoral-w4: g/r over 0.6, b/r over 0.35; held in the test).
 *  - `slate` (s2: the mansard behind the stacks near-black, merging with the sky, x 540-620 y 280-370; sky luma 12): the hotel's slate over
 *    the cornice a cool sky sheen `fill` (linear radiance, added), more on faces turned up (`up`).
 *  - `stack` (s2: the stacks dim silhouettes, x 395-520 y 230-275, luma 39): the unlit stack shafts (balmoral-night-26's selection) a warm
 *    graded flood from their foot, `gain` of their albedo falling over `reach` m, under the gables (pass 4: 0.08, was 0.11, the p3 capture's stacks by the Mound's right-hand gables near their tone). */
export const BALMORAL_NIGHT_38={
 stage:{from:[40.7,41.0] as const,to:[50.0,50.6] as const,knee:.12,slope:.35,foot:.68,top:.5,span:9,k:1.12},
 shaft:{from:[25.4,26.4] as const,foot:1.0,top:.8,span:12,tint:[1.05,.9,.76] as const},
 slate:{fill:[.0055,.0068,.0095] as const,up:.6},
 stack:{gain:.08,reach:2.6,tone:[1.0,.72,.45] as const}} as const;

/** BALMORAL_NIGHT_38 as GLSL for the lights' end hook of the tower's (`tower`) or the hotel paint's (`paint`) night program. `height` the
 *  height over the street (GLSL), `zone` (GLSL float) the tower's plan bounds; for `paint`, `colours` the slate and stone vertex colours
 *  (linear) and `mansard` the attic foot (m). Needs reflectedLight, totalEmissiveRadiance, uStationLampLevel and, for `paint`, trimZone,
 *  trimHeight, vColor, vPaintStone, vBalmoralTrimUv and vStationLampNormal. */
export function balmoralNight38(kind:'tower'|'paint',o:{height:string;zone:string;colours?:{slate:readonly number[];stone:readonly number[]};mansard?:number;cornice?:number}):string{
 const N=BALMORAL_NIGHT_38,S=N.stage,T=N.shaft;
 const is=(c:readonly number[])=>`(1.0-step(0.003,length(vColor.rgb-${v3(c)})))`;
 const paint=kind==='paint'&&o.colours?`
 if (trimZone > 0.0) {
  // the mansard's slate a cool sky sheen, more where it faces up, so it stands off the sky
  float mSlate = ${is(o.colours.slate)}*step(${f(o.cornice??25.5)},trimHeight)*uStationLampLevel;
  float mUp = mix(${f(1-N.slate.up)},1.0,clamp(normalize(vStationLampNormal).y*2.0,0.0,1.0));
  totalEmissiveRadiance += ${v3(N.slate.fill)}*mUp*mSlate;
  // the unlit stack shafts (balmoral-night-26's selection) a warm flood from their foot
  float mStack = step(${f((o.mansard??31.9)-1.05)},trimHeight)*step(0.00001,length(vBalmoralTrimUv))*${is(o.colours.stone)}*(1.0-step(0.5,vPaintStone.y))*(1.0-mTower)*uStationLampLevel;
  totalEmissiveRadiance += vColor.rgb*${v3(N.stack.tone)}*${f(N.stack.gain)}*exp(-max(0.0,trimHeight-${f((o.mansard??31.9)-1.05)})/${f(N.stack.reach)})*mStack;
 }`:'';
 return `
// balmoral-night-38-begin
{
 float mH = ${o.height};
 float mTower = ${o.zone};
 float mZ = uStationLampLevel*mTower;
 vec3 mO = reflectedLight.directDiffuse+reflectedLight.indirectDiffuse+totalEmissiveRadiance;
 float mL = max(dot(mO,vec3(0.2126,0.7152,0.0722)),0.00001);
 // the clock stage: the excess over the knee eased, then a flood graded up from the gallery, a little warmer
 float mStage = smoothstep(${f(S.from[0])},${f(S.from[1])},mH)*(1.0-smoothstep(${f(S.to[0])},${f(S.to[1])},mH))*mZ;
 vec3 mS = mO*((min(mL,${f(S.knee)})+max(mL-${f(S.knee)},0.0)*${f(S.slope)})/mL)*mix(${f(S.foot)},${f(S.top)},clamp((mH-${f(S.from[1])})/${f(S.span)},0.0,1.0));
 float mSL = dot(mS,vec3(0.2126,0.7152,0.0722));
 mS = max(vec3(mSL)+(mS-vec3(mSL))*${f(S.k)},vec3(0.0));
 // the shaft (the tower's own walls; not the paint's trim beside it): a flood graded up from its foot, warmer, toward the body
 float mShaft = ${kind==='tower'?`smoothstep(${f(T.from[0])},${f(T.from[1])},mH)*(1.0-smoothstep(${f(S.from[0])},${f(S.from[1])},mH))*mZ`:'0.0'};
 vec3 mT = mO*${v3(T.tint)}*(mL/max(dot(mO*${v3(T.tint)},vec3(0.2126,0.7152,0.0722)),0.00001))*mix(${f(T.foot)},${f(T.top)},clamp((mH-${f(T.from[1])})/${f(T.span)},0.0,1.0));
 totalEmissiveRadiance += mix(mix(mO,mS,mStage),mT,mShaft)-mO;${paint}
}
// balmoral-night-38-end`;
}

/** After dark (shop37's night branch): the shop glass's interior. Within each display light the back of the shop: ceiling lights in a strip
 *  under the transom (`ceiling`: up from [0] to [1], down from [2] to [3] m), a lit display low (`floor`: fading out from [0] to [1] m),
 *  a dim back wall above it and in the transom lights (`wall`), and two dark display stands
 *  or racks per bay (`stand`: their share of the light, `wide` m, up to a height in `tall` m, placed by the bay's hash), each shop
 *  warmer or cooler (`cool` its share of light turned cool, `coolTint`). MEASURED 37a7706a night, east end x 355-670 y 668-715 (both
 *  s1/s2: "flat, even cream panels with no interior"): luma median 108, p90 194. GLSL multiplier `qInt` (vec3) on the glass's light. Needs
 *  qU, qY, qR, qPu, qPy (shop37). */
export const BALMORAL_SHOP_38={ceiling:[2.25,2.32,2.48,2.55] as const,ceilingGain:1.0,floor:[1.5,2.0] as const,floorGain:.95,wall:.32,stand:.12,wide:[.32,.55] as const,tall:[1.5,2.2] as const,cool:.35,coolTint:[.82,.95,1.25] as const,dim:1.0} as const;
export function shopInterior38():string{
 const S=BALMORAL_SHOP_38;
 const stand=(i:number)=>`
   {
    float qC${i} = (fract(qR*${(7.31+i*3.17).toFixed(2)})-0.5)*2.2;
    float qWd${i} = mix(${f(S.wide[0])},${f(S.wide[1])},fract(qR*${(13.7+i*5.3).toFixed(2)}))*0.5;
    float qTl${i} = mix(${f(S.tall[0])},${f(S.tall[1])},fract(qR*${(19.1+i*2.9).toFixed(2)}));
    qSt38 = max(qSt38,clamp(0.5-(abs(qU-qC${i})-qWd${i})/qPu,0.0,1.0)*clamp(0.5-(qY-qTl${i})/qPy,0.0,1.0));
   }`;
 return `
   // wave 38 (BALMORAL_SHOP_38): the shop's interior behind the glass
   float qSt38 = 0.0;${stand(0)}${stand(1)}
   float qCe38 = smoothstep(${f(S.ceiling[0])},${f(S.ceiling[1])},qY)*(1.0-smoothstep(${f(S.ceiling[2])},${f(S.ceiling[3])},qY));
   float qFl38 = 1.0-smoothstep(${f(S.floor[0])},${f(S.floor[1])},qY);
   vec3 qInt = vec3(${f(S.dim)}*mix(${f(S.wall)},1.0,max(qCe38*${f(S.ceilingGain)},qFl38*${f(S.floorGain)}))*mix(1.0,${f(S.stand)},qSt38));
   qInt *= mix(vec3(1.0),${v3(S.coolTint)},step(1.0-${f(S.cool)},fract(qR*3.7)));`;
}
