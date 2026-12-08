// Wave 49 Balmoral sooted stone (F6, F1; both frontage baselines d5a4b8d6 and the W48 balmoraltone p1 score): wv-balmoral-east-end's
// street fronts (x 300-940 y 380-700, MEASURED 120/96/80 on its stone pixels, luma 100) read lighter and cleaner than R-wv2-a and
// R-wv2-a2's sooted brown-grey stone; the soot under the sills, courses and cornice is not dark at 1x; the rusticated ground floor reads
// no darker than the storeys over it; and the roofscape stone (gables, dormers, stacks: the frontage paint) must take the same browning or
// a step opens at the cornice. By day only, on the north and east street fronts and their roofscape (the faces wave 48 grades); the Mound
// face (west) keeps its honey-buff (148/131/111 MEASURED, wv-waverley-bridge-mound x 150-400 y 300-340, against R-wv2-b), and the clock
// tower (its own mesh, and its stone in the paint, marked 2) is not touched.

import {BALMORAL_W46_SURROUND} from './waverley-balmoral-w46.ts';

const f=(v:number)=>v.toFixed(4);

/** ASSUMED weights, read off R-wv2-a2 and R-wv2-a as ratios (the capture renders at ~0.63 of the photos' brightness):
 *  - `tone`: the stone greyer-brown and darker: chroma times `sat` under `tint`, then the luma times `dim`. MEASURED BASE d5a4b8d6
 *    120/96/80 (sat 0.335) goes to about 110/92/79 (sat ~0.28): still red-brown, not grey.
 *  - `soot`: under each projecting course, sill course, the frieze and the main cornice (`at`, m over the street), a wash `depth` deep at
 *    full soot: a sharp underside (`edge`, falling over `k0` m, share `peak`) over a long tail (falling over `fall` m) that runs about a
 *    storey (`len`, m, per `cell` m column: tongues, not a band) and fades; each column's strength `lo`..1. Under a course the stone is
 *    30-40% darker than the stone a storey down (the W48 p1 score's ask). Where a metre draws under `px[0]` px (full from `px[1]`) the
 *    wash gives way to its own mean (`sootMeanW49`), so far views darken alike without aliasing.
 *  - `ground`: the rusticated ground floor, the street to the first course (`top` m, eased over `ease` m under it), times `k`.
 *  Pass 2 (MEASURED capture bs1, east end x 300-940 y 380-700: stone luma 100 -> 94, all pixels 71.9 -> 66.5, only -7.5%; the course
 *  soot hardly showed at 1x; the ground floor 90 against 96 over it): the soot deeper (0.56, was 0.42) and longer (3.0-4.2 m, 2.6-3.8;
 *  tail 2.2 m, 1.8; underside 0.5 m, 0.3, about 3-4 px at the east end), the tone's dim 0.97 (0.94) so the face's mean still falls
 *  ~12% (dim x (1 - depth x mean soot) = 0.88), the ground floor 0.8 (0.86).
 *  Pass 3 (MEASURED capture bs2, east end x 560-900: HEAD/BASE luma a flat 0.93 from y 440 to 610, the wash faded to its mean there;
 *  the capture's tone curve halves a linear change, 0.878 linear reading 0.935): the fade keyed on the wall's height a pixel only,
 *  the soot 0.7 deep (0.56) and the dim 0.87 (0.97), so the face's mean falls ~23% linear, ~12% on screen, and a course's underside
 *  ~35% on screen.
 *  Pass 4 (the w49 p1 HOLD score on bs3: the drip band under each course still not read at 1x past the first; the stone's saturation
 *  0.295 wants ~0.25; the untouched tower shaft now a lighter, pinker block on the sooted body, shaft/storeys 1.09 -> 1.25): under every
 *  course a drip band `band.h` m tall (~3.5 px at the east end's ~12.7 px/m up the wall) at `band.depth` (linear; ~0.65 of the wall on
 *  screen), full for its upper half and fading down, over the wash; the chroma 0.7 (0.82); and the tower's shaft under the clock stage
 *  (balmoralTowerSootW49, P + BALMORAL_LEVELS.tower.shaft) takes the paint's grade, its stage, crown, turrets and lantern untouched.
 *  Pass 5 (MEASURED capture bs4, east end x 560-900 y 440-610: HEAD/BASE a flat 0.84-0.91, no band at 1x, so the wash and band still
 *  gave way to their mean up the face, though the shader's metres a pixel there should be ~0.08; the ASSUMED reading: the wall's
 *  derivative is larger than the tile's nominal scale. The fade now from 1.6 px a metre (`px`, was 2.5-4.5), still out by the Calton
 *  panorama's far hotel); the tower's shaft takes the square root of the walls' mean soot (bs4: shaft 85 against the storeys' 93, 0.92,
 *  BASE 1.03: overshot).
 *  - `paint`: the roofscape and relief stone in the frontage paint takes the tone and the walls' mean soot, and the ground floor's `k` under
 *    `ground.top`, so no step opens at the cornice or at a relief's edge. */
export const BALMORAL_W49_SOOT={
 tone:{sat:.7,tint:[.98,1.012,.995] as const,dim:.87},
 soot:{at:[8.2,12.78,16.48,20.08,23.6,25.5] as readonly number[],depth:.7,peak:.45,k0:.5,fall:2.2,len:[3.0,4.2] as const,cell:.9,lo:.5,
  px:[.8,1.6] as const,band:{h:.28,depth:.5}},
 ground:{top:8.2,ease:.3,k:.8}} as const;

/** GLSL-equivalent hash, as wave 46's, on its own seeds (5.3, 9.1). */
export function hashW49(x:number,y:number):number{const s=Math.sin(x*12.9898+y*78.233)*43758.5453;return s-Math.floor(s);}
const smooth=(t:number)=>t*t*(3-2*t);

/** The soot weight (0..1) at `u` m along the face and `y` m over the street: the GLSL's twin. */
export function sootW49(u:number,y:number):number{
 const S=BALMORAL_W49_SOOT.soot,c=Math.floor(u/S.cell),t=smooth(u/S.cell-c);
 const str=hashW49(c,5.3)*(1-t)+hashW49(c+1,5.3)*t,len=S.len[0]+(S.len[1]-S.len[0])*(hashW49(c,9.1)*(1-t)+hashW49(c+1,9.1)*t);
 let s=0;for(const a of S.at){const d=a-y;if(d<0)continue;
  s=Math.max(s,(S.peak*Math.exp(-d/S.k0)+(1-S.peak)*Math.exp(-d/S.fall))*Math.max(0,1-d/len)**.5);}
 return s*(S.lo+(1-S.lo)*str);
}

/** The drip band's weight (0..1) at `y` m over the street: full for the upper 45% of `band.h` under a course, fading out by `band.h`. */
export function bandW49(y:number):number{
 const S=BALMORAL_W49_SOOT.soot;let b=0;
 for(const a of S.at){const d=a-y;if(d<0||d>S.band.h)continue;const t=Math.min(1,Math.max(0,(d-.45*S.band.h)/(.55*S.band.h)));b=Math.max(b,1-smooth(t));}
 return b;
}

/** The walls' soot factor (wash and drip band) at `u` m along the face and `y` m over the street. */
export function factorW49(u:number,y:number):number{const S=BALMORAL_W49_SOOT.soot;return (1-S.depth*sootW49(u,y))*(1-S.band.depth*bandW49(y));}

/** The mean of factorW49 over a face from the street to the main cornice (`top` m), over `run` m of it. */
export function factorMeanW49(top:number,run=160):number{
 let s=0,n=0;for(let u=.05;u<run;u+=.11)for(let y=.05;y<top;y+=.1){s+=factorW49(u,y);n++;}return s/n;
}

/** The mean of sootW49 over a face from the street to the main cornice (`top` m), over `run` m of it. */
export function sootMeanW49(top:number,run=160):number{
 let s=0,n=0;for(let u=.05;u<run;u+=.11)for(let y=.05;y<top;y+=.1){s+=sootW49(u,y);n++;}return s/n;
}

/** The tone's map of a street-front colour (linear): chroma times `sat` under `tint`, the luma times `dim`. */
export function toneW49(c:readonly number[]):[number,number,number]{
 const T=BALMORAL_W49_SOOT.tone,L=[.2126,.7152,.0722],l=L[0]!*c[0]!+L[1]!*c[1]!+L[2]!*c[2]!;
 const d=[0,1,2].map(k=>(l+(c[k]!-l)*T.sat)*T.tint[k]!),l2=L[0]!*d[0]!+L[1]!*d[1]!+L[2]!*d[2]!;
 return d.map(v=>v*l*T.dim/l2) as [number,number,number];
}

const tone=(c:string,out:string)=>{const T=BALMORAL_W49_SOOT.tone;return `
  float ${out}L = dot(${c},vec3(0.2126,0.7152,0.0722));
  vec3 ${out} = (vec3(${out}L)+(${c}-vec3(${out}L))*${f(T.sat)})*vec3(${T.tint.map(f).join(',')});
  ${out} *= ${out}L*${f(T.dim)}/max(dot(${out},vec3(0.2126,0.7152,0.0722)),1e-4);`;};
const dayStreet=(p:string,gate:string,vertical:boolean)=>`
  float ${p}Day = smoothstep(0.3,0.45,dot(hemisphereLights[0].skyColor,vec3(0.2126,0.7152,0.0722)))*(${gate});
  vec3 ${p}N = normalize((vec4(vNormal,0.0)*viewMatrix).xyz);
  float ${p}On = ${p}Day*${vertical?`(1.0-smoothstep(0.02,0.1,abs(${p}N.y)))*`:''}max(smoothstep(0.45,0.8,-${p}N.z),smoothstep(0.45,0.8,${p}N.x));`;

/** The street walls' soot and tone as GLSL for the day facade program, after balmoralWeatherW48: `gate` a GLSL float. Needs vMapUv,
 *  vNormal, viewMatrix, hemisphereLights, diffuseColor and fwidth. The street windows' openings (wave 46's rows) keep their luma. */
export function balmoralSootW49(gate:string,o:{below:number;cornice:number;bay:number}):string{
 const S=BALMORAL_W49_SOOT.soot,G=BALMORAL_W49_SOOT.ground,H=o.below+o.cornice,mean=factorMeanW49(o.cornice);
 const hs=(x:string,seed:number)=>`fract(sin((${x})*12.9898+${f(seed)}*78.233)*43758.5453)`;
 return `
// balmoral-soot-49-begin
#if NUM_HEMI_LIGHTS > 0
#ifdef USE_MAP
 {${dayStreet('b',gate,true)}
  float bY = vMapUv.y*${f(H)}-${f(o.below)};
  float bX = (fract(vMapUv.x)-0.5)*${f(o.bay)};
  float bAx = abs(bX);
  // pass 3: metres a pixel up the wall only (the wash varies with height; its columns are smooth): pass 2's horizontal term faded the
  // wash to its mean over the whole upper face of the east end (MEASURED bs2: a flat 0.93 ratio from y 440 to 610)
  float bPx = max(fwidth(vMapUv.y)*${f(H)},0.001);
  // the street windows' openings, as wave 48's
  float bOpen = 0.0;
  float bD = 0.0;${BALMORAL_W46_SURROUND.rows.map(([sill,hw,head,arched])=>`
  bD = max(bAx-${f(hw)},max(${f(sill)}-bY,bY-${f(head)}));${arched?`
  if(bY>${f(head-hw)})bD = max(length(vec2(bX,bY-${f(head-hw)}))-${f(hw)},${f(sill)}-bY);`:''}
  bOpen = max(bOpen,clamp(-bD/bPx+0.5,0.0,1.0));`).join('')}
  // the soot under each course: a sharp underside over a storey-long tail, in tongues by column
  float bU = vMapUv.x*${f(o.bay)};
  float bC = floor(bU/${f(S.cell)});
  float bT = smoothstep(0.0,1.0,bU/${f(S.cell)}-bC);
  float bStr = mix(${hs('bC',5.3)},${hs('bC+1.0',5.3)},bT);
  float bLen = ${f(S.len[0])}+${f(S.len[1]-S.len[0])}*mix(${hs('bC',9.1)},${hs('bC+1.0',9.1)},bT);
  float bS = 0.0;
  float bd = 0.0;${S.at.map(a=>`
  bd = ${f(a)}-bY;
  bS = max(bS,step(0.0,bd)*(${f(S.peak)}*exp(-bd/${f(S.k0)})+${f(1-S.peak)}*exp(-bd/${f(S.fall)}))*pow(max(0.0,1.0-bd/bLen),0.5));`).join('')}
  bS *= ${f(S.lo)}+${f(1-S.lo)}*bStr;
  // the drip band under each course: full for its upper part, fading down
  float bB = 0.0;${S.at.map(a=>`
  bd = ${f(a)}-bY;
  bB = max(bB,step(0.0,bd)*step(bd,${f(S.band.h)})*(1.0-smoothstep(${f(.45*S.band.h)},${f(S.band.h)},bd)));`).join('')}
  float bNear = 1.0-smoothstep(${f(1/S.px[1])},${f(1/S.px[0])},bPx);
  float bK = mix(${f(mean)},(1.0-${f(S.depth)}*bS)*(1.0-${f(S.band.depth)}*bB),bNear);
  // the rusticated ground floor darker than the storeys over it
  bK *= mix(${f(G.k)},1.0,smoothstep(${f(G.top-G.ease)},${f(G.top)},bY));
  vec3 bc = diffuseColor.rgb;${tone('bc','bt')}
  diffuseColor.rgb = mix(bc,mix(bt*bK,bt/${f(BALMORAL_W49_SOOT.tone.dim)},bOpen),bOn);
 }
#endif
#endif
// balmoral-soot-49-end`;
}

/** The roofscape and relief stone of the street fronts in the day frontage paint, after the paint's other day blocks: `gate` a GLSL
 *  float (the hotel's body stone and marked stacks, not the tower), `P` the street level (world y). Needs vNormal, viewMatrix,
 *  hemisphereLights, cameraPosition, vViewPosition and diffuseColor. The tone and the walls' mean soot (no streaks: no map here). */
export function balmoralPaintSootW49(gate:string,P:number,cornice:number,top?:number,tag='balmoral-paint-soot-49'):string{
 const G=BALMORAL_W49_SOOT.ground,mean=top===undefined?factorMeanW49(cornice):Math.sqrt(factorMeanW49(cornice));
 return `
// ${tag}-begin
#if NUM_HEMI_LIGHTS > 0
 {${dayStreet('q',gate,false)}
  vec3 qW = cameraPosition - vViewPosition*mat3(viewMatrix);
  float qK = ${f(mean)}*mix(${f(G.k)},1.0,smoothstep(${f(P+G.top-G.ease)},${f(P+G.top)},qW.y));
  vec3 qc = diffuseColor.rgb;${tone('qc','qt')}
  diffuseColor.rgb = mix(qc,qt*qK,qOn${top===undefined?'':`*(1.0-step(${f(P+top)},qW.y))`});
 }
#endif
// ${tag}-end`;
}

/** The tower's shaft under the clock stage (world y under P + `top`, BALMORAL_LEVELS.tower.shaft), for the tower's own day program and
 *  the tower's stone in the paint: the paint's grade (balmoralPaintSootW49), so the shaft is one stone with the body as in R-wv2-a; the
 *  stage, crown, turrets and lantern over it keep their bytes' output (the gate is 0 there). */
export function balmoralTowerSootW49(gate:string,P:number,cornice:number,top:number):string{return balmoralPaintSootW49(gate,P,cornice,top,'balmoral-tower-soot-49');}
