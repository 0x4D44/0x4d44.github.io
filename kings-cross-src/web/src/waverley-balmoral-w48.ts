// Wave 48 Balmoral weathering (F1, F6; both frontage baselines f3d31027 and the W47 soot p1 score): after wave 47 took out the blocky
// tiles, the street fronts (north and east) read "rather clean and even" beside R-wv2-a2's blotchy sooted face, the streak tongues under
// the sills read only faintly at 1x (wv-balmoral-east-end x 560-900 y 470-600), and the east-end body reads a rather saturated
// salmon-pink (x 300-940 y 380-700) against the browner sooted stone of R-wv2-a and R-wv2-a2. Day-only, street fronts only: the Mound
// face (west) keeps its measured honey-buff (148/131/111 against R-wv2-b's 149/132/112).

import {BALMORAL_W46_SOOT,BALMORAL_W46_SURROUND,hashW46,sootGlslW46,sootMeanW46} from './waverley-balmoral-w46.ts';

const f=(v:number)=>v.toFixed(4);

/** The weathering, by day on the street fronts' walls (as wave 46's surrounds: normal within ~40 degrees of north or east), outside
 *  wave 42's own ground and attic maps:
 *  - `streak`: wave 46's soot (BALMORAL_W46_SOOT) taken to `depth` (0.5 there) here, 1.5x, so the tongues under the sills, courses and
 *    frieze read at native size; each face's mean held as wave 46 holds it (the lift 1/(1 - depth x mean soot)). Faded out where a metre
 *    draws under `px[0]` px (full from `px[1]`), so far views keep wave 46's soot and do not alias.
 *  - `blotch`: broad weathering at the scale of whole bays and storeys, as R-wv2-a2's face: smooth value noise over cells `cells[i]` =
 *    [bays, m] (one bay by one storey, and about two and a half bays by two storeys), weighted `mix`, darkening to `dark` and lifting to
 *    `light` (lighter patches held lower than dark ones: no pale streaks, the wave-31 lesson), the face's mean held (`norm`, MEASURED by
 *    blotchMeanW48). The darker patches also grey toward their own luma by `grey` (soot is near-neutral). Faded out where a bay draws
 *    under `bayPx[0]` px (full from `bayPx[1]`): nothing finer than ~8 px at native size.
 *  - `tone`: the street fronts' stone from salmon-pink toward sooted brown at its own luma: chroma times `sat`, then `tint`, then the luma
 *    restored. MEASURED (BASE f3d31027 wv-balmoral-east-end x 560-900 y 470-600, the brighter 60%): 118/92/75, hue 23.8, HSV sat 0.365;
 *    the albedo map sends it to about 108/94/80 (hue ~31, sat ~0.27): browner and less saturated, still red-brown (both scorers: "the
 *    north face is red-brown, as in R-wv2-a2"). Pass 2: pass 1's albedo hue 27.8 rendered only 23.8 -> 24.1 (MEASURED, capture bt1;
 *    the later lighting holds the hue), so the chroma 0.72 (was 0.8) under a greener tint. The photos' own casts (R-wv2-a
 *    purple-graded, R-wv2-a2 at dusk) rule out a raw hue match; ASSUMED target.
 *  Pass 2 blotch: dark 0.45, light 0.15, grey 0.5 (were 0.32, 0.12, 0.35): pass 1 moved the east end's bay means only +-5% (bt1).
 *  ASSUMED weights, read off R-wv2-a2 and R-wv2-a. */
export const BALMORAL_W48_WEATHER={
 streak:{depth:.75,px:[3.5,6] as const},
 blotch:{cells:[[1,3.7],[2.6,7.9]] as readonly (readonly [number,number])[],mix:[1,.8] as const,dark:.45,light:.15,grey:.5,bayPx:[8,16] as const},
 tone:{sat:.72,tint:[.975,1.02,.99] as const}} as const;

const smooth=(t:number)=>t*t*(3-2*t);
const LUMA=[.2126,.7152,.0722] as const;

/** Value noise on integer lattice cells, smooth between them (the GLSL's twin): 0..1. */
function vnoise(x:number,y:number,seed:number):number{
 const i=Math.floor(x),j=Math.floor(y),tx=smooth(x-i),ty=smooth(y-j),h=(a:number,b:number)=>hashW46(a+seed*17.0,b+seed*31.0);
 const a=h(i,j)*(1-tx)+h(i+1,j)*tx,b=h(i,j+1)*(1-tx)+h(i+1,j+1)*tx;return a*(1-ty)+b*ty;
}

/** The blotch's signed weight at `uBays` bays along the face and `y` m over the street: about -1..1, mean near 0. */
export function blotchW48(uBays:number,y:number):number{
 const B=BALMORAL_W48_WEATHER.blotch;let s=0,w=0;
 B.cells.forEach(([cb,cm],i)=>{s+=B.mix[i]!*(vnoise(uBays/cb,y/cm,i+1)-.5);w+=B.mix[i]!*.5;});
 return s/w;
}

/** The blotch's raw factor (before the mean is held): `dark` at the darkest, `light` at the lightest. */
export function blotchRawW48(n:number):number{const B=BALMORAL_W48_WEATHER.blotch;return n<0?1+B.dark*n:1+B.light*n;}

/** The mean of blotchRawW48 over `bays` bays from the street to `top` m. */
export function blotchMeanW48(top:number,bays=40):number{
 let s=0,n=0;for(let u=.013;u<bays;u+=.037)for(let y=.05;y<top;y+=.1){s+=blotchRawW48(blotchW48(u,y));n++;}return s/n;
}

/** The tone's map of a street-front stone colour (linear or display alike; luma held). */
export function toneW48(c:readonly number[]):[number,number,number]{
 const T=BALMORAL_W48_WEATHER.tone,l=LUMA[0]*c[0]!+LUMA[1]*c[1]!+LUMA[2]*c[2]!;
 const d=[0,1,2].map(k=>(l+(c[k]!-l)*T.sat)*T.tint[k]!),l2=LUMA[0]*d[0]!+LUMA[1]*d[1]!+LUMA[2]*d[2]!;
 return d.map(v=>v*l/l2) as [number,number,number];
}

/** The streak factor over wave 46's own soot factor, at soot weight `s` (sootW46), full strength. */
export function streakW48(s:number,bay:number,top:number):number{
 const m=sootMeanW46(bay,top),d0=BALMORAL_W46_SOOT.depth,d1=BALMORAL_W48_WEATHER.streak.depth;
 return ((1-d1*s)/(1-d1*m))/((1-d0*s)/(1-d0*m));
}

/** BALMORAL_W48_WEATHER as GLSL for the day facade program, after balmoralSurroundW46: `gate` a GLSL float. Needs vMapUv, vNormal,
 *  viewMatrix, hemisphereLights, balmoral42Own, diffuseColor and fwidth. */
export function balmoralWeatherW48(gate:string,o:{below:number;cornice:number;bay:number}):string{
 const W=BALMORAL_W48_WEATHER,B=W.blotch,T=W.tone,S=BALMORAL_W46_SURROUND,K=BALMORAL_W46_SOOT;
 const m=sootMeanW46(o.bay,o.cornice),l0=1/(1-K.depth*m),l1=1/(1-W.streak.depth*m),norm=blotchMeanW48(o.cornice);
 const inn=(d:string)=>`clamp(${d}/sPx+0.5,0.0,1.0)`;
 const v3=(c:readonly number[])=>`vec3(${c.map(f).join(',')})`;
 const hs=(x:string,y:string)=>`fract(sin((${x})*12.9898+(${y})*78.233)*43758.5453)`;
 // value noise, inline (the twin of vnoise): lattice cell wI, wJ and its smooth fraction, the seed's offsets folded into the hash
 const vn=(x:string,y:string,seed:number,k:number)=>{const ox=f(seed*17.0),oy=f(seed*31.0);return `
  wX = ${x}; wY = ${y}; wI = floor(wX); wJ = floor(wY); wTx = smoothstep(0.0,1.0,wX-wI); wTy = smoothstep(0.0,1.0,wY-wJ);
  wV${k} = mix(mix(${hs(`wI+${ox}`,`wJ+${oy}`)},${hs(`wI+1.0+${ox}`,`wJ+${oy}`)},wTx),mix(${hs(`wI+${ox}`,`wJ+1.0+${oy}`)},${hs(`wI+1.0+${ox}`,`wJ+1.0+${oy}`)},wTx),wTy);`;};
 return `
// balmoral-weather-48-begin
#if NUM_HEMI_LIGHTS > 0
#ifdef USE_MAP
 {
  float sDay = smoothstep(0.3,0.45,dot(hemisphereLights[0].skyColor,vec3(0.2126,0.7152,0.0722)))*(${gate});
  vec3 sN = normalize((vec4(vNormal,0.0)*viewMatrix).xyz);
  float sOn = sDay*(1.0-smoothstep(0.02,0.1,abs(sN.y)))*(1.0-balmoral42Own)*max(smoothstep(0.45,0.8,-sN.z),smoothstep(0.45,0.8,sN.x));
  float sY = vMapUv.y*${f(o.below+o.cornice)}-${f(o.below)};
  float sX = (fract(vMapUv.x)-0.5)*${f(o.bay)};
  float sPx = max(max(fwidth(vMapUv.y)*${f(o.below+o.cornice)},fwidth(vMapUv.x)*${f(o.bay)}),0.001);
  float sAx = abs(sX);
  // the street windows' openings (wave 46's rows), left clean of the streaks and blotches
  float sOpen = 0.0;
  float sD = 0.0;${S.rows.map(([sill,hw,head,arched])=>`
  sD = max(sAx-${f(hw)},max(${f(sill)}-sY,sY-${f(head)}));${arched?`
  if(sY>${f(head-hw)})sD = max(length(vec2(sX,sY-${f(head-hw)}))-${f(hw)},${f(sill)}-sY);`:''}
  sOpen = max(sOpen,${inn('(-sD)')});`).join('')}
${sootGlslW46(o.bay)}
  // the streaks 1.5x: wave 46's soot taken from depth ${K.depth} to ${W.streak.depth}, each face's mean held; faded where a metre draws small
  float wNear = 1.0-smoothstep(${f(1/W.streak.px[1])},${f(1/W.streak.px[0])},sPx);
  float wSt = mix(1.0,(${f(l1)}*(1.0-${f(W.streak.depth)}*sSoot))/(${f(l0)}*(1.0-${f(K.depth)}*sSoot)),wNear);
  // broad weathering by bay and storey, the mean held; faded where a bay draws under ${B.bayPx[0]} px
  float wFar = 1.0-smoothstep(${f(o.bay/B.bayPx[1])},${f(o.bay/B.bayPx[0])},sPx);
  float wX = 0.0;
  float wY = 0.0;
  float wI = 0.0;
  float wJ = 0.0;
  float wTx = 0.0;
  float wTy = 0.0;${B.cells.map((_,i)=>`
  float wV${i} = 0.0;`).join('')}${B.cells.map(([cb,cm],i)=>vn(`vMapUv.x/${f(cb)}`,`sY/${f(cm)}`,i+1,i)).join('')}
  float wN = (${B.cells.map((_,i)=>`${f(B.mix[i]!)}*(wV${i}-0.5)`).join('+')})/${f(B.mix.reduce((a,b)=>a+b,0)*.5)};
  float wB = mix(1.0,(1.0+mix(${f(B.light)},${f(B.dark)},step(wN,0.0))*wN)/${f(norm)},wFar);
  // the stone toward sooted brown at its own luma; the darker patches greyer
  vec3 wC = diffuseColor.rgb;
  float wL = dot(wC,vec3(0.2126,0.7152,0.0722));
  vec3 wT = (vec3(wL)+(wC-vec3(wL))*${f(T.sat)}*(1.0-${f(B.grey)}*wFar*max(0.0,-wN)))*${v3(T.tint)};
  wT *= wL/max(dot(wT,vec3(0.2126,0.7152,0.0722)),1e-4);
  diffuseColor.rgb = mix(wC,wT*mix(1.0,wSt*wB,1.0-sOpen),sOn);
 }
#endif
#endif
// balmoral-weather-48-end`;
}
