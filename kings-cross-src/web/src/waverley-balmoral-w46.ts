// Wave 46 Balmoral surrounds and soot (F1, F6; both frontage baselines 39c3e14a s1/s2 and the W45 balmoral p1 score): the street windows'
// surrounds read carved at native size in wv-balmoral-east-end (R-wv2-a2: lugged architraves standing proud over a shadow, projecting
// sills), the third and fourth floors carry aedicules (pilasters and a pediment) as R-wv2-a2's upper storeys do, and the stone carries
// soot: darker under every course and sill and streaked down from them (R-wv2-a2, R-wv2-b), graded, with each face's mean held.

const f=(v:number)=>v.toFixed(4);

/** The street windows' surrounds and aedicules, by day, in the facade program (ASSUMED sizes and tones, read off R-wv2-a2):
 *  - `rows`: the facade tile's upper openings [sill, half width, head, arched] m over the street (balmoralFacadeTexture's win(), as
 *    BALMORAL_W44_TONE.reveal.rows); the fourth floor's head is a semicircle of the half width.
 *  - `arch`: the architrave, `w` m round each opening (the tile's FRAME band, 0.34 m), lifted `k` (it stands proud and takes the sun), and
 *    its outer fillet `fillet` m beyond it down each side, in shade at `right` on the right (the frozen sun's lee) and `left` on the left,
 *    so at the east end's ~8 px/m the surround reads as a raised band with a cast edge, not a drawn frame. Not over the head: the
 *    pediments and hoods stand there.
 *  - `sill` (the first floor only; the upper sills are the sill courses, BALMORAL_SILL_COURSES): the tile's sill bar `w` m either side of the
 *    opening lifted `k`, and under it the shadow it casts, `shadow` m deep at `dark`, fading to nothing over its lower half.
 *  - `aedicule` (the third and fourth floors, rows[2] and rows[3]): a pilaster `w` m wide outside the architrave each side, from the sill
 *    to the pediment's base, lifted `k`, its outer edge in the fillet's shade; over it a pediment, a triangle over the third floor
 *    [base, half width, rise] and a segment over the fourth, drawn as wave 45's (BALMORAL_W45_PAINT): a raking cornice `border` m deep in
 *    the dressing `dress`, a shadow line `shadow` m at `dark`, the tympanum at `tym`, and a base cornice `cornice` m under the base lifted
 *    as the dressing over a `under` m shadow at `dark`. The third floor's base takes the tile's hood (19.08-19.32 m), its apex under
 *    the 20.08 m course's cyma (from 19.8 m); the fourth floor's over the keystone's foot, its crown under the frieze's shade (23.35 m).
 *    The tympanum holds at least 0.4 m at the axis (about 3 px at the east end).
 *    Pass 3 (the p1 score: the fourth floor's painted heads, east front x 650-770 y 425-440, "dark, flat arcs with no lit upper edge,
 *    like soot smudges"): each reads as a hood, a lit raking cornice (`dress` 1.48, was 1.4) over a near-stone tympanum (`tym` 0.84,
 *    was 0.6), and under its base cornice a cast shadow `under` m deep (0.15, was 0.1) at `udark` (0.4) that also takes back the
 *    architrave's lift there. Kept off BALMORAL_W46_SITES.
 *  - `courses` (pass 3; the p1 score: "the storey cornices are still soft, low-contrast bands", x 560-940 y 560-640): a hard shadow `h` m
 *    deep at `k` just under each projecting course and the balcony band (m over the street), on the street fronts, over wave 44's soft band. */
export const BALMORAL_W46_SURROUND={
 rows:[[9.2,.85,11.8,0],[13.0,.75,15.45,0],[16.7,.7,18.8,0],[20.3,.66,22.2,1]] as readonly (readonly [number,number,number,number])[],
 arch:{w:.34,k:1.32,fillet:.2,right:.45,left:.66},
 sill:{w:.5,k:1.36,shadow:.3,dark:.5},
 aedicule:{w:.3,k:1.36,heads:[[19.12,1.3,.66],[22.62,1.25,.7]] as readonly (readonly [number,number,number])[],
  border:.16,shadow:.08,dark:.5,tym:.84,dress:1.48,cornice:.12,under:.15,udark:.4},
 courses:{at:[8.2,12.78,16.48,20.08] as readonly number[],h:.2,k:.7}} as const;

/** Wave 46 pass 3 (the p1 score, HOLD: "the painted segmental aedicule arcs land on top-floor bay windows that already carry relief heads",
 *  east end x 438-531 y 372-392): the painted aedicules keep off every plan site balmoralBody lists (its reliefW46: [x, z, radius]):
 *  a relief-headed window's own bay (`relief` m round its axis, inside half a 4.2 m bay so the next window keeps its aedicule), an oriel
 *  (`oriel`) and a projecting bay, bowed or canted (its half width plus `bay`). ASSUMED radii, from the bay and the oriel's 2.05 m span. */
export const BALMORAL_W46_SITES={relief:2.0,oriel:2.4,bay:1.6} as const;

/** The soot (F6; s1 39c3e14a: "the Balmoral stone has no soot or weathering variation, where R-wv2-a2 and R-wv2-b both show it"), by day on
 *  every wall of the facade program (street fronts and the Mound face alike), outside wave 42's own ground and attic maps:
 *  - under each source `at` (the first floor's sills, the three sill courses and the frieze under the main cornice, m over the street) a
 *    wash falling off as exp(-depth/`fall`) to `reach` m under it, streaked: the wall is cut into `cell` m columns, each with its own
 *    strength (value noise, smooth between columns) and its own streak length (`len`, m, fading out), so soot runs down in uneven
 *    tongues, never as an even band; heavier under the windows (`under`, within `spread` m of a window's axis, eased over 0.6 m) than
 *    on the piers (`pier`); the street windows' openings themselves are left clean.
 *  - each storey and bay its own weight, `weight[0]` to `weight[1]`, smoothly per bay so no bay reads as a patch.
 *  - the darkening is `depth` at full soot, and the stone is lifted by `lift` everywhere so each face's mean holds (MEASURED by
 *    sootMeanW46 over 40 bays of the face from the street to the cornice: the lift is 1/(1 - depth x mean soot)).
 *  Pass 2 (the p1 capture: the washes moved the piers only 2-6 levels, invisible at native size; the architraves +12 and the fillets
 *  -18 to -37 read only at 4x): the soot deeper (0.5, was 0.34), falling slower (1.4 m, was 0.9) and further (3.2 m, 2.6; streaks 1.3-3.0 m,
 *  0.8-2.4), the architraves and sill lifted 1.32 and 1.36 (1.16, 1.22), the fillets 0.2 m (0.16) at 0.45 and 0.66 (0.52, 0.74), the
 *  pilasters 1.36 (1.24), the pediments' dressing 1.4 (1.3) over a 0.6 tympanum (0.64).
 *  ASSUMED weights, read off R-wv2-a2 and R-wv2-b; no painted blotches (the wave-30 lesson): soft, low-frequency, all from known edges. */
// wave 47 soot (F1, F6; both frontage baselines 8095ac11: the soot read as blocky ~4 px tiles at native size): the streak columns 0.9 m
// (was 0.32 m, under 3 px at the east end's ~9 px/m, where the column-to-column strength aliased into speckle), so each streak runs down
// as a tongue ~8 px wide, as R-wv2-a2's do. ASSUMED width.
export const BALMORAL_W46_SOOT={at:[8.98,12.78,16.48,20.08,23.6] as readonly number[],fall:1.4,reach:3.2,cell:.9,len:[1.3,3.0] as const,
 under:1.0,pier:.6,spread:1.15,weight:[.55,1.0] as const,depth:.5} as const;

/** GLSL-equivalent hash (fract(sin(x*12.9898+y*78.233)*43758.5453)) in double precision. */
export function hashW46(x:number,y:number):number{const s=Math.sin(x*12.9898+y*78.233)*43758.5453;return s-Math.floor(s);}
const smooth=(t:number)=>t*t*(3-2*t);

/** The soot weight (0..~1) at `u` m along the facade's run and `y` m over the street, the window axis `xb` m away: the GLSL's twin. */
export function sootW46(u:number,y:number,xb:number,bay:number):number{
 const S=BALMORAL_W46_SOOT,c=Math.floor(u/S.cell),t=smooth(u/S.cell-c);
 const str=hashW46(c,3.1)*(1-t)+hashW46(c+1,3.1)*t,len=S.len[0]+(S.len[1]-S.len[0])*(hashW46(c,7.7)*(1-t)+hashW46(c+1,7.7)*t);
 const b=Math.floor(u/bay),tb=smooth(u/bay-b-0);let s=0;
 S.at.forEach((a,i)=>{const d=a-y;if(d<=0||d>=S.reach)return;
  const w=S.weight[0]+(S.weight[1]-S.weight[0])*(hashW46(b,i+.5)*(1-tb)+hashW46(b+1,i+.5)*tb);
  const win=S.pier+(S.under-S.pier)*smooth(Math.min(1,Math.max(0,(S.spread+.3-Math.abs(xb))/.6)));
  s=Math.max(s,w*win*Math.exp(-d/S.fall)*(.35+.65*str)*Math.max(0,1-d/len)**.7);});
 return s;
}

/** The mean of sootW46 over `bays` bays of the face from the street (0 m) to the main cornice (`top` m). */
export function sootMeanW46(bay:number,top:number,bays=40):number{
 let s=0,n=0;for(let u=.05;u<bays*bay;u+=.11)for(let y=.05;y<top;y+=.1){s+=sootW46(u,y,(u/bay-Math.floor(u/bay)-.5)*bay,bay);n++;}
 return s/n;
}

/** The lift that holds a face's mean under BALMORAL_W46_SOOT (see its `depth`). */
export function sootLiftW46(bay:number,top:number):number{return 1/(1-BALMORAL_W46_SOOT.depth*sootMeanW46(bay,top));}

/** BALMORAL_W46_SURROUND and BALMORAL_W46_SOOT as GLSL for the day facade program, after balmoralPedimentW45: `gate` a GLSL float.
 *  Needs vMapUv, vNormal, viewMatrix, hemisphereLights, balmoral42Own, diffuseColor and fwidth, and (pass 3, `sites`) cameraPosition
 *  and vViewPosition. */
export function balmoralSurroundW46(gate:string,o:{below:number;cornice:number;bay:number;sites?:readonly (readonly [number,number,number])[]}):string{
 const S=BALMORAL_W46_SURROUND,A=S.arch,Sl=S.sill,E=S.aedicule,K=BALMORAL_W46_SOOT,lift=sootLiftW46(o.bay,o.cornice);
 const inn=(d:string)=>`clamp(${d}/sPx+0.5,0.0,1.0)`;
 return `
// balmoral-surround-46-begin
#if NUM_HEMI_LIGHTS > 0
#ifdef USE_MAP
 {
  float sDay = smoothstep(0.3,0.45,dot(hemisphereLights[0].skyColor,vec3(0.2126,0.7152,0.0722)))*(${gate});
  vec3 sN = normalize((vec4(vNormal,0.0)*viewMatrix).xyz);
  float sWall = sDay*(1.0-smoothstep(0.02,0.1,abs(sN.y)))*(1.0-balmoral42Own);
  float sOn = sWall*max(smoothstep(0.45,0.8,-sN.z),smoothstep(0.45,0.8,sN.x));
  float sY = vMapUv.y*${f(o.below+o.cornice)}-${f(o.below)};
  float sX = (fract(vMapUv.x)-0.5)*${f(o.bay)};
  float sPx = max(max(fwidth(vMapUv.y)*${f(o.below+o.cornice)},fwidth(vMapUv.x)*${f(o.bay)}),0.001);
  float sAx = abs(sX);
  // pass 3: the aedicules kept off the relief-headed windows, the oriels and the projecting bays (BALMORAL_W46_SITES)
  vec3 sW = cameraPosition - vViewPosition*mat3(viewMatrix);
  float sAed = 1.0;${(o.sites??[]).map(([x,z,r])=>`
  sAed *= step(${f(r)},length(sW.xz-vec2(${f(x)},${f(z)})));`).join('')}
  float sArch = 0.0;
  float sFil = 0.0;
  float sFk = 1.0;
  float sPil = 0.0;
  float sD = 0.0;
  float sV = 0.0;
  float sOpen = 0.0;${S.rows.map(([sill,hw,head,arched],r)=>{const top=r>=2?E.heads[r-2]![0]-E.cornice:head+A.w;
  return `
  // row ${r+1}: the opening's distance, its architrave and the fillet down its sides${r>=2?', the aedicule\'s pilasters':''}
  sD = max(sAx-${f(hw)},max(${f(sill)}-sY,sY-${f(head)}));${arched?`
  if(sY>${f(head-hw)})sD = max(length(vec2(sX,sY-${f(head-hw)}))-${f(hw)},${f(sill)}-sY);`:''}
  sOpen = max(sOpen,${inn('(-sD)')});
  sV = ${inn(`(sY-${f(sill-A.w)})`)}*${inn(`(${f(top)}-sY)`)};
  sArch = max(sArch,sV*${inn('sD')}*${inn(`(${f(A.w)}-sD)`)});${r>=2?`
  sPil = max(sPil,sAed*sV*${inn(`(sAx-${f(hw+A.w)})`)}*${inn(`(${f(hw+A.w+E.w)}-sAx)`)});
  sFil = max(sFil,sAed*sV*${inn(`(sAx-${f(hw+A.w+E.w)})`)}*${inn(`(${f(hw+A.w+E.w+A.fillet)}-sAx)`)});`:`
  sFil = max(sFil,sV*${inn(`(sY-${f(sill)})`)}*${inn(`(${f(head)}-sY)`)}*${inn(`(sAx-${f(hw+A.w)})`)}*${inn(`(${f(hw+A.w+A.fillet)}-sAx)`)});`}`;}).join('')}
  sFk = mix(${f(A.left)},${f(A.right)},step(0.0,sX));
  // the first floor's sill and the shadow it casts
  {float sl = ${f(S.rows[0]![0])};
   float sB = ${inn(`(sl-sY)`)}*${inn(`(sY-${f(S.rows[0]![0]-.22)})`)}*${inn(`(${f(S.rows[0]![1]+Sl.w)}-sAx)`)};
   float sh = clamp((sY-${f(S.rows[0]![0]-.22-Sl.shadow)})/${f(Sl.shadow/2)},0.0,1.0)*${inn(`(${f(S.rows[0]![0]-.22)}-sY)`)}*${inn(`(${f(S.rows[0]![1]+Sl.w-.05)}-sAx)`)};
   sArch = max(sArch*(1.0-sB),sB*${f((Sl.k-1)/(A.k-1))});
   sFil = max(sFil,sh); sFk = mix(sFk,${f(Sl.dark)},sh);}
  // the aedicules' pediments: a raking cornice over a shadow line and a tympanum, on a base cornice over its shadow
  float eB = 0.0;
  float eS = 0.0;
  float eT = 0.0;
  float eC = 0.0;
  float eTop = 0.0;
  float eBelow = 0.0;
  float eI = 0.0;
  float eU = 0.0;${E.heads.map(([base,hw,rise],i)=>`
  eTop = ${f(base)}+${f(rise)}*${i?`(1.0-(sX/${f(hw)})*(sX/${f(hw)}))`:`(1.0-sAx/${f(hw)})`};
  eBelow = eTop-sY;
  eI = ${inn('eBelow')}*${inn(`(sY-${f(base)})`)}*${inn(`(${f(hw)}-sAx)`)};
  eB = max(eB,eI*(1.0-${inn(`(eBelow-${f(E.border)})`)}));
  eS = max(eS,eI*${inn(`(eBelow-${f(E.border)})`)}*(1.0-${inn(`(eBelow-${f(E.border+E.shadow)})`)}));
  eT = max(eT,eI*${inn(`(eBelow-${f(E.border+E.shadow)})`)});
  eC = max(eC,${inn(`(sY-${f(base-E.cornice)})`)}*${inn(`(${f(base)}-sY)`)}*${inn(`(${f(hw+.08)}-sAx)`)});
  eU = max(eU,${inn(`(sY-${f(base-E.cornice-E.under)})`)}*${inn(`(${f(base-E.cornice)}-sY)`)}*${inn(`(${f(hw)}-sAx)`)});`).join('')}
  eB *= sAed; eS *= sAed; eT *= sAed; eC *= sAed; eU *= sAed;
  // pass 3: the hard shadow under each projecting course, outside the openings
  float sCo = 0.0;${S.courses.at.map(y=>`
  sCo = max(sCo,${inn(`(sY-${f(y-S.courses.h)})`)}*${inn(`(${f(y)}-sY)`)});`).join('')}
  vec3 sK = vec3(mix(1.0,${f(A.k)},sArch*(1.0-eU))*mix(1.0,${f(E.k)},sPil*(1.0-sArch))*mix(1.0,sFk,sFil*(1.0-sPil)));
  sK *= mix(1.0,${f(E.dress)},max(eB,eC))*mix(1.0,${f(E.dark)},eS)*mix(1.0,${f(E.tym)},eT)*mix(1.0,${f(E.udark)},eU)*mix(1.0,${f(S.courses.k)},sCo*(1.0-sOpen));
${sootGlslW46(o.bay)}
  float sootK = ${f(lift)}*(1.0-${f(K.depth)}*sSoot);
  diffuseColor.rgb *= mix(vec3(1.0),sK,sOn)*mix(1.0,sootK,sWall*(1.0-sOpen));
 }
#endif
#endif
// balmoral-surround-46-end`;
}

/** BALMORAL_W46_SOOT's GLSL: declares sSoot (and its working floats) from vMapUv, sY and sAx, for a facade tile `bay` m wide. Shared with
 *  wave 48's weathering (waverley-balmoral-w48.ts), which reads the same streaks. */
export function sootGlslW46(bay:number):string{
 const K=BALMORAL_W46_SOOT,o={bay};
 return `  // the soot: washes under the sills, courses and frieze, streaked by column, weighted by storey and bay; the face's mean held
  float sU = vMapUv.x*${f(o.bay)};
  float sC = floor(sU/${f(K.cell)});
  float sT = smoothstep(0.0,1.0,sU/${f(K.cell)}-sC);
  float sStr = mix(fract(sin(sC*12.9898+3.1*78.233)*43758.5453),fract(sin((sC+1.0)*12.9898+3.1*78.233)*43758.5453),sT);
  float sLen = ${f(K.len[0])}+${f(K.len[1]-K.len[0])}*mix(fract(sin(sC*12.9898+7.7*78.233)*43758.5453),fract(sin((sC+1.0)*12.9898+7.7*78.233)*43758.5453),sT);
  float sBay = floor(vMapUv.x);
  float sTb = smoothstep(0.0,1.0,fract(vMapUv.x));
  float sWin = mix(${f(K.pier)},${f(K.under)},1.0-smoothstep(${f(K.spread-.3)},${f(K.spread+.3)},sAx));
  float sSoot = 0.0;
  float sd = 0.0;${K.at.map((a,i)=>`
  sd = ${f(a)}-sY;
  sSoot = max(sSoot,step(0.0,sd)*step(sd,${f(K.reach)})*mix(${f(K.weight[0])},${f(K.weight[1])},mix(fract(sin(sBay*12.9898+${f(i+.5)}*78.233)*43758.5453),fract(sin((sBay+1.0)*12.9898+${f(i+.5)}*78.233)*43758.5453),sTb))*sWin*exp(-sd/${f(K.fall)})*(0.35+0.65*sStr)*pow(max(0.0,1.0-sd/sLen),0.7));`).join('')}`;
}
