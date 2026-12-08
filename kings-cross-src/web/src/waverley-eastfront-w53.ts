// Wave 53 Balmoral weathering by bay, the east front's tone (F6, F1; both frontage baselines b772c898 and the W52 balmortone p3 score:
// "the shaded east front a mauve-grey cast, one flat shaded warm grey with a low standard deviation" (wv-balmoral-east-end x 430-720
// y 330-520, MEASURED 63/58/54, R-B 9.4, luma 58.6), "weathering too even: R-wv2-b carries large patchy dark weathering across whole bays,
// with paler projecting dressings"). Shader only: no triangle, no draw; by day only (the night programs keep their bytes), after W52 in
// the day facade program and the day paint program, keyed to the hotel's stone and the facade's own bay frame:
//  - every wall face above the shops' storey takes whole-bay weathering patches (one level per bay and per two-storey band, the bands
//    staggered per bay, soft across a bay edge): about a third of the bays darker, so the dark reads as patches across whole bays, not
//    columns; on the Mound faces the darkening is warm (blue most, W52's honey rule), on the street fronts neutral;
//  - the street fronts' walls (the recessed planes between the bays) a further step darker and a browner soot (`street.tint`, luma 1),
//    and the paint's street-front projections (bays, sills, string courses, cornice lips under the cornice) lifted, so the relief reads
//    through tone; the Mound faces' projections lifted a little;
//  - gables, dormers and stacks (the paint above the cornice), the shops' storey, roofs and the tower untouched.
// Targets (from the brief, MEASURED in the frozen views on b772c898): east front R-B 11-14 at luma within +-3 of 58.6; Mound box x 30-520
// y 220-410 saturation .27-.30 (now .279); gable faces x 240-420 y 185-205 R-B ~25 (24.9). Weights ASSUMED, tuned from captures.

const f=(v:number)=>v.toFixed(4);
const fract=(x:number)=>x-Math.floor(x);
const smooth=(t:number)=>{const x=Math.min(1,Math.max(0,t));return x*x*(3-2*x);};
const ss=(a:number,b:number,x:number)=>smooth((x-a)/(b-a));

export const EASTFRONT_W53={
 /** the two-storey bands the patches step at (m over the street; W52's storeys, the shops' storey first) */
 bands:[4.3,8.2,12.78,16.48,20.08,23.6] as readonly number[],
 /** whole-bay patches: a bay's level is smoothstep(lo, hi, hash); `soft` m (at least `softPx` px) across a bay edge; darkening `k`
  *  (linear albedo) on the Mound faces; on the street fronts `kStreet` about the bays' `mean` level, so light bays lift as dark ones
  *  fall and the front keeps its luma (pass 3: capture ef2 at a plain darkening of .5 took the east box's luma 58.6 -> 54.7, R-B 9.9;
  *  the tint warmer, MEASURED on wv-balmoral-east-end x 430-720 y 330-520) */
 patch:{lo:.55,hi:.8,soft:.4,softPx:2.5,kStreet:.55,mean:.3},
 /** pass 4 (the p1 LAND score: the Mound and bridge-east patches 5-7 luma against R-wv2-b's 15-20% bay-to-bay steps): the Mound faces'
  *  own spread of levels, smoothstep(`lo`, `hi`, hash), darkening `k` (linear) times `rise` [street, cornice], heavier toward the
  *  cornice (R-wv2-b's sooted upper storeys) */
 mound:{lo:.3,hi:.85,k:.55,rise:[.7,1.2] as const,ease:[2.0,.2,.45] as const},/* pass 6 (the p2 score: the darkest bay under the Mound cornice near-black, x 200-255 y 225-245, a smudge over W52's cornice band): the rise to 1.2 (was 1.3) and eased by ease[2] from ease[0] to ease[1] m under the cornice, so the stain feathers into W52's band *//* pass 5 (MEASURED ef4 at k .4: the Mound box x 30-520 y 220-410 luma 102.4 -> 102.2, the bay steps still faint once the dressings keep their tone): deeper, the warm term eased to hold saturation under .30 */
 /** pass 4 (the p1 score: inside a patch the pale surrounds and pediments fell with the wall, ~25 luma of contrast lost at the corner bay,
  *  x 430-540 y 380-520): the facade tile's dressings (its LIGHT and FRAME, linear luma 1.38 and 1.30 x the walling's STONE), picked
  *  by their texel's luma over the walling's (`from`..`to`), keep `keep` of their tone through a patch and are lifted x`street` on the
  *  street fronts (string courses, sills, frieze: the p1 lift measured ~3 luma against 10+ asked), x`mound` on the Mound faces */
 proj:{from:1.12,to:1.25,keep:.75,street:1.3,mound:1.1},
 /** the street fronts (walls and projections): `t` of the way toward luma x `tint` (linear, normalised to luma 1: a browner soot) */
 street:{t:1.0,tint:[1.283,.958,.657] as const,proj:[1.18,.98,.74] as const,low:[7.6,8.6,.5] as const},/* pass 6 (the p2 score: the east front's shade toward R-wv2-a2's warm red-brown, R-B ~13 -> 18-20 at x 600-900 y 400-600, dressings pale, not orange): the walls' tint redder (MEASURED ef5 66.9/59.6/53.3 scaled per channel to ~69.5/59/50.5, linear), the tile's dressings and the paint's projections keep pass 5's tint (`proj`); the patches at `low[2]` strength in the lowest band, full from low[0]..low[1] m (the p2 score's blotchy ground-floor patch, x 675-740 y 600-650) */
 /** the paint's projections under the cornice lifted: x`street` on the street fronts, x`mound` on the Mound faces */
 lift:{street:1.55,mound:1.08},
 /** the Mound darkening per channel to the power `warm` (W52's honey rule) */
 warm:[1.0,1.02,1.12] as const,
} as const;

import {BALMORAL_COLOURS} from './waverley-frontage-balmoral.ts';
/** the facade tile's walling (STONE, BALMORAL_COLOURS.stone) in linear luma */
export const STONE_LUMA=((c:number)=>{const l=(v:number)=>{v/=255;return v<=.04045?v/12.92:((v+.055)/1.055)**2.4;};return .2126*l(c>>16&255)+.7152*l(c>>8&255)+.0722*l(c&255);})(BALMORAL_COLOURS.stone);
const norm=(t:readonly number[])=>t.map(v=>v/(.2126*t[0]!+.7152*t[1]!+.0722*t[2]!));
const TINT=norm(EASTFRONT_W53.street.tint),PTINT=norm(EASTFRONT_W53.street.proj);
const hash=(x:number,y:number)=>fract(Math.sin(x*12.9898+y*78.233)*43758.5453);
/** a bay's patch level (0..1) at `h` m over the street; bands of two storeys, staggered per bay */
export function bayLevelW53(b:number,h:number,lo:number=EASTFRONT_W53.patch.lo,hi:number=EASTFRONT_W53.patch.hi):number{
 const E=EASTFRONT_W53,s=E.bands.reduce((n,a)=>n+(h>=a?1:0),0),g=Math.floor((s+(hash(b,2.9)>.5?1:0))/2);
 return ss(lo,hi,hash(b+g*17,5.3));
}
/** the facade's patch level at `u` m along its bay frame (`bay` m bays), soft across the bay edges; `px` m a pixel. The GLSL's twin. */
export function patchW53(u:number,h:number,bay:number,px=.1,lo:number=EASTFRONT_W53.patch.lo,hi:number=EASTFRONT_W53.patch.hi):number{
 const P=EASTFRONT_W53.patch,b=Math.floor(u/bay),e=u-b*bay,soft=Math.max(P.soft,P.softPx*px);
 const nb=e<bay/2?b-1:b+1,dE=Math.min(e,bay-e);
 const a=bayLevelW53(b,h,lo,hi),n=bayLevelW53(nb,h,lo,hi);
 return n+(a-n)*(.5+.5*ss(0,soft,dE));
}

const hs=(x:string,seed:number)=>`fract(sin((${x})*12.9898+${f(seed)}*78.233)*43758.5453)`;
const steps=(h:string,levels:readonly number[])=>levels.map(a=>`step(${f(a)},${h})`).join('+');

/** The block, for a Lambert program after W52's: `gate` a GLSL float (1 on the hotel's stone), `P` the hotel's street level (m),
 *  `cornice` m over it, `tag` its marker. With `bay` the facade (needs vMapUv): the patches and the street walls; without it the
 *  paint: its projections under the cornice lifted. Needs vNormal, vViewPosition, viewMatrix, cameraPosition, hemisphereLights,
 *  diffuseColor and fwidth. */
export function eastFrontW53(gate:string,P:number,cornice:number,tag:string,bay?:number):string{
 const E=EASTFRONT_W53,K=E.patch,S=E.street;
 const M=E.mound,Q=E.proj,stone=STONE_LUMA;
 const lvl=(b:string,lo:number=K.lo,hi:number=K.hi)=>{const g=`floor((eS+step(0.5,${hs(`${b}`,2.9)}))*0.5)`;return `smoothstep(${f(lo)},${f(hi)},${hs(`${b}+${g}*17.0`,5.3)})`;};
 const body=bay!==undefined?`
   float eS = ${steps('eH',E.bands)};
   float eU = vMapUv.x*${f(bay)};
   float eB = floor(eU/${f(bay)});
   float eE = eU-eB*${f(bay)};
   float eNb = eE<${f(bay/2)} ? eB-1.0 : eB+1.0;
   float eA = ${lvl('eB')};
   float eN = ${lvl('eNb')};
   float eMix = 0.5+0.5*smoothstep(0.0,max(${f(K.soft)},${f(K.softPx)}*max(fwidth(eH),0.001)),min(eE,${f(bay)}-eE));
   float eLv = mix(eN,eA,eMix);
   float eLm = mix(${lvl('eNb',M.lo,M.hi)},${lvl('eB',M.lo,M.hi)},eMix);
   // the tile's dressings: their texel over the walling's
   float eProj = 0.0;
#ifdef USE_MAP
   eProj = smoothstep(${f(Q.from)},${f(Q.to)},dot(sampledDiffuseColor.rgb,vec3(0.2126,0.7152,0.0722))/${f(stone)});
#endif
   float eW = 1.0-${f(Q.keep)}*eProj;
   float eUp = smoothstep(${f(E.bands[0]!-.4)},${f(E.bands[0]!)},eH)*step(eH,${f(cornice)});
   // the Mound faces: whole-bay patches, darkened warm
   float eRise = (${f(M.rise[0])}+${f(M.rise[1]-M.rise[0])}*clamp(eH/${f(cornice)},0.0,1.0))*(1.0-${f(M.ease[2])}*smoothstep(${f(cornice-M.ease[0])},${f(cornice-M.ease[1])},eH));
   vec3 eM = diffuseColor.rgb*pow(vec3(max(1.0-${f(M.k)}*eRise*eLm*eW,0.001)),vec3(${E.warm.map(f).join(',')}))*(1.0+${f(Q.mound-1)}*eProj);
   diffuseColor.rgb = mix(diffuseColor.rgb,eM,eMound*eUp);
   // the street fronts' walls: darker, whole-bay patches, a browner soot at the same luma
   float eLow = mix(${f(S.low[2])},1.0,smoothstep(${f(S.low[0])},${f(S.low[1])},eH));
   vec3 eC = diffuseColor.rgb*(1.0+${f(K.kStreet)}*(${f(K.mean)}-eLv)*eW*eLow)*(1.0+${f(Q.street-1)}*eProj);
   eC = mix(eC,dot(eC,vec3(0.2126,0.7152,0.0722))*mix(vec3(${TINT.map(f).join(',')}),vec3(${PTINT.map(f).join(',')}),eProj),${f(S.t)});
   diffuseColor.rgb = mix(diffuseColor.rgb,eC,eStreet*eUp);`:`
   // the paint: its projections under the cornice lifted
   float eUp = smoothstep(${f(E.bands[0]!-.4)},${f(E.bands[0]!)},eH)*(1.0-smoothstep(${f(cornice-.05)},${f(cornice+.05)},eH));
   diffuseColor.rgb *= 1.0+(${f(E.lift.street-1)}*eStreet+${f(E.lift.mound-1)}*eMound)*eUp;
   diffuseColor.rgb = mix(diffuseColor.rgb,dot(diffuseColor.rgb,vec3(0.2126,0.7152,0.0722))*vec3(${PTINT.map(f).join(',')}),${f(S.t)}*eStreet*eUp);`;
 return `
// ${tag}-begin
#if NUM_HEMI_LIGHTS > 0
 {float eDay = smoothstep(0.3,0.45,dot(hemisphereLights[0].skyColor,vec3(0.2126,0.7152,0.0722)))*(${gate});
  vec3 eNw = normalize((vec4(vNormal,0.0)*viewMatrix).xyz);
  float eWall = eDay*(1.0-smoothstep(0.02,0.1,abs(eNw.y)));
  float eStreet = eWall*max(smoothstep(0.45,0.8,-eNw.z),smoothstep(0.45,0.8,eNw.x));
  float eMound = eWall*(1.0-max(smoothstep(0.3,0.45,-eNw.z),smoothstep(0.3,0.45,eNw.x)))*max(smoothstep(0.45,0.8,eNw.z),smoothstep(0.45,0.8,-eNw.x));
  if (eWall > 0.0) {
   float eH = (cameraPosition - vViewPosition*mat3(viewMatrix)).y-${f(P)};${body}
  }
 }
#endif
// ${tag}-end`;
}
