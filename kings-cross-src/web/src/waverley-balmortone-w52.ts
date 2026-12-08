// Wave 52 Balmoral sunlit stone tone (F6, F1; both frontage baselines 18d8ca11: "the sunlit Balmoral is a clean, even pale cream",
// wv-waverley-bridge-mound x 20-530 y 100-420 mean 129/122/110 and wv-waverley-bridge-east x 480-745 y 210-410; s2's near flaw: the east
// front reads mauve-brown, wv-balmoral-east-end x 300-940 y 380-700). Shader only: no triangle, no draw. By day only (the night programs
// keep their bytes), one block in the day facade program and one in the day paint program (the hotel's own stone there, not the tower's),
// keyed to world position so walls, gables and stacks weather together:
//  - The Mound faces (south and west: the sunlit faces both views see): broad weathering patches several courses across (two octaves of
//    smooth value noise on `mottle.cell` m cells, sharpened so they read as patches with soft edges, never a uniform film), heavier with
//    height (R-wv2-b's upper storeys and gables greyer), a graded weathering band under the main cornice, both in W51's warm brown-black
//    soot (each channel darkened to its own power), then the whole face a little lower and greyer (`grey`). Built on W50/W51's
//    geometry-tied soot and drips, which it multiplies, not replaces.
//  - The street fronts (north and east) above the shops' storey: hue toward a grey-brown at the same linear luma (`street.tint`, luma 1),
//    so the mauve-brown reads as the sooted grey-brown R-wv2-a2 shows. The shopfronts (W51, under `street.from` m) keep their paints.
// MEASURED on 18d8ca11 (wv-r51 cap-w51done): Mound box x 20-530 y 100-420 luma 122.6 (129/122/110), x 30-520 y 220-410 115.8, hue 37.4
// sat .238; R-wv2-b's Balmoral (x 70-660 y 330-580 of 1600x1200) hue 35.3 sat .234, its wall/parapet luma ratio .74 against the model's
// .76-.83 (wall x 30-520 y 220-410 / x 60-350 y 250-400 over the parapet x 210-1280 y 428-445), so the hue holds and the value comes down;
// east end x 330-600 y 420-640 hue 24.4 sat .197 (R-wv2-a2 is a dusk photo with a blue cast, so its hue is no reference; the target is
// ASSUMED: hue ~32, sat ~.15, the brief's "greyer sooted brown"). Weights ASSUMED, tuned from captures.
// Pass 2 (MEASURED capture bt1, pass 1 at patches .3 over .3-.72, grey .9, street .55): the Mound box x 20-530 y 100-420 luma 122.6 -> 113.2,
// x 30-520 y 220-410 115.8 -> 105.4, wv-waverley-bridge-east x 480-745 y 210-410 128.2 -> 119.9, but the patches barely read at 1x and the
// east end's stone moved under 1 degree of hue (its lit stone (98,88,80) is less mauve than the box mean): patches deeper and crisper
// (.42 over .36-.64), the face's own greying eased (.93, desat .12) to hold the mean, the street fronts .9 of the way to a yellower grey-brown.
// Pass 3 (the c364c107 LAND score, p1: "the cream is gone, but the stone still reads fairly even beside R-wv2-b"; the gables' soft
// blotch at Mound x 225-248 y 165-180 at 4x): the low-frequency airbrush is replaced by discrete tone. On the facade's walls each pier
// (centred on a bay edge) and each window column (centred on the bay) is its own half-bay column; its tone is hashed per column and per
// storey between the courses, so darker grey piers and bays stand beside lighter honey ones, about 2-3x pass 2's contrast, edges soft
// over at least a pixel; darker columns also greyer (`grey.dark`). Vertical soot runs hang under the sills, string courses and the
// cornice (R-wv2-b), at least 1.5 px half-wide. On the paint (gables, stacks, bays) each planar face takes one tone per band between its
// ledges (keyed to the face's plane), so no blotch crosses a face. The street fronts go further toward a neutral grey-brown (sRGB ~(1,
// .95, .88), hue ~35, all the way at the same luma).

// Pass 4 (the c71f1cc0 HOLD, p2, wv-waverley-bridge-mound x 30-520 y 220-410: saturation BASE .260 -> .217 against the photo's .305, R-B
// 30 -> 21 against 36; the columns hard-edged cool-grey rectangles, worst x 196-208 y 262-300; the cornice soot near-black slabs, x 198-215
// y 228-250 at (74,67,60) against BASE (113,97,78)): no greying at all; the Mound stone a little richer (`honey.sat`) and every darkening
// warm (`honey.warm`: blue down most, so dark columns read deeper honey-brown); the column edges soft over at least `softPx` px and
// jittered per stone row (`jitter`), each stone block (`block`) its own small tone step; the cornice band broken into lengths
// (`cornice.break`), the runs shorter, and the whole darkening capped (`cap`, ~30-45% darker at most).

import {BALMORAL_W49_SOOT} from './waverley-balmoral-w49.ts';
import {BALMORAL_W19_PAINT} from './waverley-frontage-balmoral.ts';

const f=(v:number)=>v.toFixed(4);
const smooth=(t:number)=>{const x=Math.min(1,Math.max(0,t));return x*x*(3-2*x);};
const ss=(a:number,b:number,x:number)=>smooth((x-a)/(b-a));
const fract=(x:number)=>x-Math.floor(x);

export const BALMORAL_W52={
 /** tone: each column's level `col` of a per-column hash plus the rest per storey, sharpened over [lo, hi]; darkening `k`, `rise` the
  *  share growing with height (none at the street, all at the cornice and above); `soft` m (at least `softPx` px) across a column edge,
  *  the edge shifted per stone row by up to +-`jitter`/2 m; each stone block [`block.w`, `block.h`] m its own level step of +-`block.amp`/2 */
 tone:{col:.75,lo:.45,hi:.75,k:.75,rise:.4,soft:.35,softPx:3.0,jitter:.5,block:{w:1.1,h:.6,amp:.22}},
 /** the storeys the facade's tone steps at: the first course and W49's courses (m over the street) */
 storeys:[4.3,...BALMORAL_W49_SOOT.soot.at] as readonly number[],
 /** vertical soot runs under each course and the cornice: `cell` m, `on` share of cells, half-width `hw` m (at least `px` px), length
  *  `len` m, darkness `k` */
 run:{cell:1.6,on:.5,hw:.22,px:1.5,len:[1.0,2.0] as const,k:.3},
 /** under the main cornice: `depth` m of graded weathering, `k` at the cornice, broken along the wall into `break[0]` m lengths of
  *  `break[1]`..1 strength */
 cornice:{depth:1.8,k:.2,break:[.7,.35] as const},
 /** the whole darkening eased toward `cap` (cap x (1 - exp(-s / cap))): a dark column under the cornice ~46% in linear albedo (~25% in display value), never a flat slab */
 cap:.7,
 /** the Mound stone: chroma times `sat` about its luma, darkening per channel to the power `warm` (blue most) */
 honey:{sat:1.0,warm:[1.0,1.03,1.2] as const},/* pass 5 (MEASURED bt4 at sat 1.12, warm 1/1.06/1.4: Mound box x 30-520 y 220-410 saturation .327, R-B 36.9 against .28-.30 and 32-36, and olive dormer and bay faces at x 240-420 y 185-205): chroma left as is, the warm term eased */
 /** the paint's faces: plane offsets quantised to `plane` m; the warm term damped by `damp` on the darkest faces (levels over
  *  `dark`..1): pass 5's capture (bt5, 1d63ee54) still read the dark dormer and bay faces at Mound x 240-420 y 185-205 khaki (hue 37.4,
  *  saturation .21 against BASE's 35.4 and .15, MEASURED x 264-274 y 186-200), so they darken neutrally at BASE's hue */
 paint:{plane:.8,damp:1.0,dark:[.5,.85] as const},
 /** the street fronts: from `from` m over the street (`fade` m soft), `t` of the way to luma x `tint` (linear, luma 1: sRGB ~(1, .95, .88), hue ~35) */
 street:{from:4.3,fade:.4,t:1.0,tint:[1.1044,.9858,.8330] as const},
} as const;

const hash=(x:number,y:number)=>fract(Math.sin(x*12.9898+y*78.233)*43758.5453);
const storeyOf=(h:number)=>BALMORAL_W52.storeys.reduce((n,a)=>n+(h>=a?1:0),0);
/** a column's tone level (0..1) in storey `s` */
const levelW52=(c:number,s:number)=>{const T=BALMORAL_W52.tone;return ss(T.lo,T.hi,T.col*hash(c,1.7)+(1-T.col)*hash(c+s*31,3.3));};
/** The facade's Mound-face weathering parts at `u` m along (the facade's own bay frame: `bay` m bays, windows centred), `h` m over the
 *  street, `px` m a pixel: [the tone level 0..1, the whole darkness 0..cap (eased), the soot runs' darkness 0..1]. The GLSL's twin. */
export function weatherW52(u:number,h:number,cornice:number,bay:number,px=.1):[number,number,number]{
 const W=BALMORAL_W52,T=W.tone,K=T.block,R=W.run,C=W.cornice,s=storeyOf(h);
 const row=Math.floor(h/K.h),u2=u+T.jitter*(hash(row,9.2)-.5);
 const q=2*u2/bay+.5,c=Math.floor(q),e=q-c,dE=Math.min(e,1-e)*bay/2,nb=e<.5?c-1:c+1,soft=Math.max(T.soft,T.softPx*px);
 const bc=Math.floor(u/K.w+.5*(((row%2)+2)%2));
 const lv=Math.min(1,Math.max(0,levelW52(nb,s)+(levelW52(c,s)-levelW52(nb,s))*(.5+.5*ss(0,soft,dE))+K.amp*(hash(bc,row*.37+5.1)-.5)));
 const hgt=1-T.rise+T.rise*Math.min(1,Math.max(0,h/cornice));
 const r=Math.floor(u/R.cell),xc=(r+.25+.5*hash(r,6.6))*R.cell,hw=Math.max(R.hw,R.px*px);
 const across=(hash(r,7.7)>1-R.on?1:0)*(1-ss(.5*hw,hw,Math.abs(u-xc)));let run=0;
 [...W.storeys,cornice].forEach((a,i)=>{const d=a-h;if(d<0)return;const len=R.len[0]+(R.len[1]-R.len[0])*hash(r+i*5.1,8.8);run=Math.max(run,Math.max(0,1-d/len)**1.2);});
 const d=cornice-h,brk=C.break[1]+(1-C.break[1])*hash(Math.floor(u/C.break[0]),4.4);
 const band=d>=0&&d<=C.depth?C.k*brk*(1-d/C.depth)**1.5:0;
 const raw=1-(1-T.k*hgt*lv)*(1-band)*(1-R.k*run*across);
 return [lv,W.cap*(1-Math.exp(-raw/W.cap)),R.k*run*across];
}

const hs=(x:string,seed:number)=>`fract(sin((${x})*12.9898+${f(seed)}*78.233)*43758.5453)`;
const steps=(h:string,levels:readonly number[])=>levels.map(a=>`step(${f(a)},${h})`).join('+');

/** The block, for a Lambert program after its colour or map step: `gate` a GLSL float (1 on the hotel's stone), `P` the hotel's street
 *  level (m), `tag` its marker. On the facade (`bay` given: needs vMapUv) per pier and bay column; on the paint per planar face. Needs
 *  vNormal, vViewPosition, viewMatrix, cameraPosition, hemisphereLights, diffuseColor and fwidth. */
export function balmorToneW52(gate:string,P:number,cornice:number,tag:string,bay?:number):string{
 const W=BALMORAL_W52,T=W.tone,K=T.block,R=W.run,C=W.cornice,Hn=W.honey,S=W.street;
 const lv=(c:string,s:string)=>`smoothstep(${f(T.lo)},${f(T.hi)},${f(T.col)}*${hs(c,1.7)}+${f(1-T.col)}*${hs(`${c}+(${s})*31.0`,3.3)})`;
 const facade=bay!==undefined?`
   float tS0 = ${steps('tH',W.storeys)};
   float tU = vMapUv.x*${f(bay)};
   float tPx = max(fwidth(tH),0.001);
   float tRow = floor(tH/${f(K.h)});
   float tQ = 2.0*(tU+${f(T.jitter)}*(${hs('tRow',9.2)}-0.5))/${f(bay)}+0.5;
   float tCc = floor(tQ);
   float tE = tQ-tCc;
   float tNb = tE<0.5 ? tCc-1.0 : tCc+1.0;
   float tLc = ${lv('tCc','tS0')};
   float tLn = ${lv('tNb','tS0')};
   float tBc = floor(tU/${f(K.w)}+0.5*(tRow-2.0*floor(tRow*0.5)));
   float tLv = clamp(mix(tLn,tLc,0.5+0.5*smoothstep(0.0,max(${f(T.soft)},${f(T.softPx)}*tPx),min(tE,1.0-tE)*${f(bay/2)}))+${f(K.amp)}*(fract(sin(tBc*12.9898+(tRow*0.37+5.1)*78.233)*43758.5453)-0.5),0.0,1.0);
   // vertical soot runs under the courses and the cornice
   float tR = floor(tU/${f(R.cell)});
   float tXc = (tR+0.25+0.5*${hs('tR',6.6)})*${f(R.cell)};
   float tHw = max(${f(R.hw)},${f(R.px)}*tPx);
   float tAcross = step(${f(1-R.on)},${hs('tR',7.7)})*(1.0-smoothstep(0.5*tHw,tHw,abs(tU-tXc)));
   float tRun = 0.0;
   float tDr = 0.0;${[...W.storeys,cornice].map((a,i)=>`
   tDr = ${f(a)}-tH;
   tRun = max(tRun,step(0.0,tDr)*pow(max(0.0,1.0-tDr/(${f(R.len[0])}+${f(R.len[1]-R.len[0])}*${hs(`tR+${f(i*5.1)}`,8.8)})),1.2));`).join('')}
   tRun *= ${f(R.k)}*tAcross;
   float tWarmK = 1.0;
   float tBrk = ${f(C.break[1])}+${f(1-C.break[1])}*${hs(`floor(tU/${f(C.break[0])})`,4.4)};`:`
   // the paint: one tone per planar face, per band between its ledges
   float tS0 = ${steps('tH',[...W.storeys,...BALMORAL_W19_PAINT.hotel])};
   float tKey = floor(dot(tW.xz,tN.xz)/${f(W.paint.plane)})+7.0*floor(tN.x*4.0+0.5)+13.0*floor(tN.z*4.0+0.5);
   float tLv = ${lv('tKey','tS0')};
   float tRun = 0.0;
   float tBrk = 1.0;
   float tWarmK = 1.0-${f(W.paint.damp)}*smoothstep(${f(W.paint.dark[0])},${f(W.paint.dark[1])},tLv);`;
 return `
// ${tag}-begin
#if NUM_HEMI_LIGHTS > 0
 {float tDay = smoothstep(0.3,0.45,dot(hemisphereLights[0].skyColor,vec3(0.2126,0.7152,0.0722)))*(${gate});
  vec3 tN = normalize((vec4(vNormal,0.0)*viewMatrix).xyz);
  float tWall = tDay*(1.0-smoothstep(0.02,0.1,abs(tN.y)));
  float tStreet = max(smoothstep(0.45,0.8,-tN.z),smoothstep(0.45,0.8,tN.x));
  float tMound = tWall*(1.0-max(smoothstep(0.3,0.45,-tN.z),smoothstep(0.3,0.45,tN.x)))*max(smoothstep(0.45,0.8,tN.z),smoothstep(0.45,0.8,-tN.x));
  if (tWall > 0.0) {
   vec3 tW = cameraPosition - vViewPosition*mat3(viewMatrix);
   float tH = tW.y-${f(P)};${facade}
   // the Mound faces: deeper and lighter honey columns or faces, heavier with height, soot runs, the broken band under the cornice; capped
   float tHgt = ${f(1-T.rise)}+${f(T.rise)}*clamp(tH/${f(cornice)},0.0,1.0);
   float tD = ${f(cornice)}-tH;
   float tBand = step(0.0,tD)*step(tD,${f(C.depth)})*${f(C.k)}*tBrk*pow(max(0.0,1.0-tD/${f(C.depth)}),1.5);
   float tSoot = ${f(W.cap)}*(1.0-exp(-(1.0-(1.0-${f(T.k)}*tHgt*tLv)*(1.0-tBand)*(1.0-tRun))/${f(W.cap)}));
   vec3 tC = diffuseColor.rgb*pow(vec3(max(1.0-tSoot,0.001)),mix(vec3(1.0),vec3(${Hn.warm.map(f).join(',')}),tWarmK));
   float tL = dot(tC,vec3(0.2126,0.7152,0.0722));
   tC = max(vec3(tL)+(tC-vec3(tL))*${f(Hn.sat)},vec3(0.0));
   diffuseColor.rgb = mix(diffuseColor.rgb,tC,tMound);
   // the street fronts above the shops: toward a neutral grey-brown at the same luma
   float tSt = tWall*tStreet*smoothstep(${f(S.from-S.fade)},${f(S.from)},tH)*${f(S.t)};
   diffuseColor.rgb = mix(diffuseColor.rgb,dot(diffuseColor.rgb,vec3(0.2126,0.7152,0.0722))*vec3(${S.tint.map(f).join(',')}),tSt);
  }
 }
#endif
// ${tag}-end`;
}
