// Wave 51 Balmoral sunlit weathering (F6, F1; both frontage baselines 53eef0fc and the W50 balmorcourse p1 score). Shader only: no
// triangle, no draw. By day, on the facade's Mound faces (south and west: the faces W50 mottles, which are the sunlit faces seen from
// both wv-waverley-bridge-east and wv-waverley-bridge-mound), the sun-faded honey stone takes the soot R-wv2-b shows:
//  - `band`: a soot band under every course and the cornice (BALMORAL_W49_SOOT.soot.at), at least `px` pixels deep on screen, over a
//    graded tail, heavier with height;
//  - `sill`: a dirty wash under each window sill (BALMORAL_W46_SURROUND.rows), the window's width, fading down, per window its own strength;
//  - `drip`: fine drip streaks hanging from the courses, sharp at the top and fading down, at least `px` pixels half-wide.
//  The soot is warm brown-black (`warm`), and the clean stone keeps BASE's value: every darkening is tied to a course, sill or drip.
// Pass 2 (MEASURED capture bs1: wv-waverley-bridge-east x 480-745 y 240-410 p10 64.2 -> 61.8, mean 122.4 -> 121.4; the Mound box
// 115.8 -> 114.8: the pattern drew but read faintly at 1x, and the normalisation lifted the clean stone): every term deeper (patch .6 over
// more of the face, band .62 at least 3.5 px, sill .5, drips .4-.65), greyer (.8), and the mean .87 (was .95) so the clean stone is lifted less (1.31, was 1.11).
// Pass 3 (the 9e287e9a HOLD score: the patches read as soft, airbrushed, cool lilac-grey clouds across the courses, and the Mound face's
// R-B fell 34.8 -> 25.9 against the photo's 35.1): the free noise patches dropped, the grey and the mean's normalisation dropped (the clean
// stone keeps BASE's value and chroma), the soot warm brown-black by a per-channel power (`warm`), the course bands .7 (was .62).
// The W50 s2 defect (a soft dark smudge at Mound x 225-240 y 235-280) is wave 28's soot streaks: stripes 0.8-2.5 m wide (BALMORAL_W28
// .streak, 0.5-0.95 of a 1.6/2.7 m column) on the Mound faces; on the facade's walls they are withdrawn (BALMORAL_W28.facadeStreak 0) and
// replaced by `drip`; the paint (relief, dressings) keeps them.
// MEASURED on 53eef0fc (wv-r50 cap-w50done): wv-waverley-bridge-east x 480-745 y 240-410 luma mean 122.4 p10 64.2; wv-waverley-bridge-mound
// x 20-530 y 220-420 mean 115.8 p10 54.7. ASSUMED weights unless marked.

import {hashW49,BALMORAL_W49_SOOT} from './waverley-balmoral-w49.ts';
import {BALMORAL_W46_SURROUND} from './waverley-balmoral-w46.ts';

const f=(v:number)=>v.toFixed(4);
const smooth=(t:number)=>{const x=Math.min(1,Math.max(0,t));return x*x*(3-2*x);};
const ss=(a:number,b:number,x:number)=>smooth((x-a)/(b-a));

export const BALMORAL_W51={
 band:{h:.5,px:3.5,full:.45,k:.7,tail:1.6,tailK:.22,rise:.5},
 sill:{len:1.0,wid:1.05,k:.5,lo:.45},
 drip:{cell:1.15,on:.5,hw:.1,px:1.2,len:[1.4,3.6] as const,k:[.4,.65] as const},
 /** the soot's colour: each channel darkened by the soot's factor to this power, so a band goes warm brown-black, not grey: from the
  *  scorer's targets on the Mound's stone (160,140,116): (115,103,80) mid, (60,54,35) dark, solved in linear light (B 1.12-1.23, G 0.98) */
 warm:[1.0,.98,1.2] as const,
 /** the near-view gate, px a metre (as W49's soot): full from `near[1]`, none under `near[0]` */
 near:[.8,1.6] as const,
} as const;

/** The soot darkness (0..1) at `u` m along the face, `y` m over the street, `px` m a pixel up the wall; `top` the main cornice, `bay` m. */
export function sootW51(u:number,y:number,px:number,top:number,bay:number):number{
 const W=BALMORAL_W51,B=W.band,Sl=W.sill,AT=BALMORAL_W49_SOOT.soot.at;
 const hgt=1-B.rise+B.rise*Math.min(1,Math.max(0,y/top));
 const bh=Math.max(B.h,B.px*px);let db=0;
 for(const a of AT){const d=a-y;if(d<0)continue;db=Math.max(db,hgt*Math.max(B.k*(1-ss(B.full*bh,bh,d)),B.tailK*Math.exp(-d/B.tail)));}
 const x=(u/bay-Math.floor(u/bay)-.5)*bay,bi=Math.floor(u/bay);let dsl=0;
 BALMORAL_W46_SURROUND.rows.forEach(([sill,hw],r)=>{const d=sill-y;if(d<0||d>Sl.len)return;
  const str=Sl.lo+(1-Sl.lo)*hashW49(bi+r*17.0,4.7);
  dsl=Math.max(dsl,Sl.k*str*(1-ss(.5,1,Math.abs(x)/(hw*Sl.wid)))*(1-d/Sl.len)**1.3);});
 const dd=dripW51(u,y,px);
 return 1-(1-db)*(1-dsl)*(1-dd);
}
/** The drip streaks' darkness (0..1) at `u` m along, `y` m over the street, `px` m a pixel (part of sootW51). */
export function dripW51(u:number,y:number,px:number):number{
 const D=BALMORAL_W51.drip,AT=BALMORAL_W49_SOOT.soot.at;
 const c=Math.floor(u/D.cell),on=hashW49(c,2.3)>1-D.on?1:0,xc=(c+.2+.6*hashW49(c,4.1))*D.cell,hw=Math.max(D.hw,D.px*px);
 const across=on*(1-ss(.4*hw,hw,Math.abs(u-xc))),k=D.k[0]+(D.k[1]-D.k[0])*hashW49(c,8.8);let dd=0;
 AT.forEach((a,i)=>{const d=a-y;if(d<0)return;const len=D.len[0]+(D.len[1]-D.len[0])*hashW49(c+i*7.3,5.9);
  dd=Math.max(dd,Math.max(0,1-d/len)**1.5);});
 return dd*k*across;
}
/** Is (u, y) in a window opening (the GLSL's cOpen, hard-edged)? */
export function openW51(u:number,y:number,bay:number):boolean{
 const x=Math.abs((u/bay-Math.floor(u/bay)-.5)*bay);
 return BALMORAL_W46_SURROUND.rows.some(([sill,hw,head,arched])=>{
  if(arched&&y>head-hw)return Math.hypot(x,y-(head-hw))<hw&&y>sill;
  return x<hw&&y>sill&&y<head;});
}

const hs=(x:string,y:number)=>`fract(sin((${x})*12.9898+${f(y)}*78.233)*43758.5453)`;

/** The day facade program's block, after balmoralCourseW50: `gate` a GLSL float. Needs vMapUv, vNormal, viewMatrix, hemisphereLights,
 *  diffuseColor and fwidth. */
export function balmoralSunW51(gate:string,o:{below:number;cornice:number;bay:number}):string{
 const W=BALMORAL_W51,B=W.band,Sl=W.sill,D=W.drip,AT=BALMORAL_W49_SOOT.soot.at,H=o.below+o.cornice;
 return `
// balmoral-sun-51-begin
#if NUM_HEMI_LIGHTS > 0
#ifdef USE_MAP
 {float sDay = smoothstep(0.3,0.45,dot(hemisphereLights[0].skyColor,vec3(0.2126,0.7152,0.0722)))*(${gate});
  vec3 sN = normalize((vec4(vNormal,0.0)*viewMatrix).xyz);
  float sWall = sDay*(1.0-smoothstep(0.02,0.1,abs(sN.y)));
  float sMound = sWall*(1.0-max(smoothstep(0.3,0.45,-sN.z),smoothstep(0.3,0.45,sN.x)))*max(smoothstep(0.45,0.8,sN.z),smoothstep(0.45,0.8,-sN.x));
  float sY = vMapUv.y*${f(H)}-${f(o.below)};
  float sX = (fract(vMapUv.x)-0.5)*${f(o.bay)};
  float sAx = abs(sX);
  float sU = vMapUv.x*${f(o.bay)};
  float sBi = floor(vMapUv.x);
  float sPx = max(fwidth(vMapUv.y)*${f(H)},0.001);
  float sNear = 1.0-smoothstep(${f(1/W.near[1])},${f(1/W.near[0])},sPx);
  float sOpen = 0.0;
  float sD = 0.0;${BALMORAL_W46_SURROUND.rows.map(([sill,hw,head,arched])=>`
  sD = max(sAx-${f(hw)},max(${f(sill)}-sY,sY-${f(head)}));${arched?`
  if(sY>${f(head-hw)})sD = max(length(vec2(sX,sY-${f(head-hw)}))-${f(hw)},${f(sill)}-sY);`:''}
  sOpen = max(sOpen,clamp(-sD/sPx+0.5,0.0,1.0));`).join('')}
  // band: under every course and the cornice, at least ${B.px} px deep, over a graded tail, heavier with height
  float sHgt = ${f(1-B.rise)}+${f(B.rise)}*clamp(sY/${f(o.cornice)},0.0,1.0);
  float sBh = max(${f(B.h)},${f(B.px)}*sPx);
  float sDb = 0.0;
  float sd = 0.0;${AT.map(a=>`
  sd = ${f(a)}-sY;
  sDb = max(sDb,step(0.0,sd)*sHgt*max(${f(B.k)}*(1.0-smoothstep(${f(B.full)}*sBh,sBh,sd)),${f(B.tailK)}*exp(-sd/${f(B.tail)})));`).join('')}
  // sill: a wash under each window sill, the window's width, its own strength per window
  float sDs = 0.0;${BALMORAL_W46_SURROUND.rows.map(([sill,hw],r)=>`
  sd = ${f(sill)}-sY;
  sDs = max(sDs,step(0.0,sd)*step(sd,${f(Sl.len)})*${f(Sl.k)}*(${f(Sl.lo)}+${f(1-Sl.lo)}*${hs(`sBi+${f(r*17)}`,4.7)})*(1.0-smoothstep(0.5,1.0,sAx/${f(hw*Sl.wid)}))*pow(max(0.0,1.0-sd/${f(Sl.len)}),1.3));`).join('')}
  // drip: fine streaks hanging from the courses, sharp at the top, fading down, at least ${D.px} px half-wide
  float sC = floor(sU/${f(D.cell)});
  float sXc = (sC+0.2+0.6*${hs('sC',4.1)})*${f(D.cell)};
  float sHw = max(${f(D.hw)},${f(D.px)}*sPx);
  float sAcross = step(${f(1-D.on)},${hs('sC',2.3)})*(1.0-smoothstep(0.4*sHw,sHw,abs(sU-sXc)));
  float sDd = 0.0;${AT.map((a,i)=>`
  sd = ${f(a)}-sY;
  sDd = max(sDd,step(0.0,sd)*pow(max(0.0,1.0-sd/(${f(D.len[0])}+${f(D.len[1]-D.len[0])}*${hs(`sC+${f(i*7.3)}`,5.9)})),1.5));`).join('')}
  sDd *= (${f(D.k[0])}+${f(D.k[1]-D.k[0])}*${hs('sC',8.8)})*sAcross;
  float sSoot = 1.0-(1.0-sDb)*(1.0-sDs)*(1.0-sDd);
  float sOn = sMound*(1.0-sOpen)*sNear*step(0.0,sY)*(1.0-step(${f(o.cornice)},sY));
  diffuseColor.rgb *= mix(vec3(1.0),pow(vec3(max(1.0-sSoot,0.001)),vec3(${W.warm.map(f).join(',')})),sOn);
 }
#endif
#endif
// balmoral-sun-51-end`;
}
