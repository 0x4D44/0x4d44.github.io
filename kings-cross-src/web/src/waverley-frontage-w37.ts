// Wave 37: the Balmoral's street fronts one warm sandstone with the Mound's, shopfronts at the North Bridge corner, the Mound's corner one
// stone, the corner turret's cap in dressed lead (F1, F6; both frontage baselines af54d1be s1/s2; wv-balmoral-east-end against R-wv2-a2,
// wv-waverley-bridge-mound against R-wv2-b).
import {shopInterior38} from './waverley-frontage-w38.ts';
import {shopFrameW51,shopGlassW51} from './waverley-shopfronts-w51.ts';

/** By day only (compiled into the day facade, paint and tower programs alone, last in each). ASSUMED values, tuned from captures.
 *  - `street` (F6 s2 gap 1: the hotel dark chocolate-brown at the east end, x 290-960 y 200-715, golden from the Mound; R-wv2-b one warm
 *    sandstone). MEASURED on af54d1be, sRGB medians: the east end's street fronts (83,74,64), luma 75, hue 32; the Mound's shaded west
 *    front (119,109,93), luma 109, hue 37. The street fronts' stone (as BALMORAL_W36: blue under `chroma` of red, so glass and pale
 *    sashes are left) takes `lift` (linear) below a linear luma of `knee[0]`, fading to none at `knee[1]`, so the midtones come up toward
 *    the Mound's (target ~0.85 of its luma, the street fronts being the north and east, out of the sun) and the lit highlights stay at
 *    BASE; `tint` turns its hue from chocolate toward the Mound's tan.
 *  - `mound` (F6 s1/s2 and F1 s1: the return yellower than the front with a hard change at the corner, Mound x 425-530; s1: the front
 *    paler and pinker than the photo's ochre). MEASURED on af54d1be: the front saturation 0.12 hue 37, the return 0.19 hue 31; R-wv2-b
 *    front 0.15 hue 34, return 0.19 hue 28. The front's chroma times `front`, the return's times `ret`, both about their own luma, the front
 *    turned `red` (pass 1: at 1.25 alone the front went yellower, saturation 0.18 hue 37).
 *  - `shop` (F1 s1/s2: the east end's ground floor one continuous arcade, x 350-960 y 660-715; R-wv2-a2: shopfronts at the corner): the
 *    Princes Street front's ground storey in the bays wholly within `reach` m of the North Bridge corner (`shopBays`) drawn as shopfronts: display glass
 *    `glass` m (from the stallriser's top to its head) `half` m either side of the bay's centre, two mullions, a dark stallriser, and a
 *    plain painted fascia `fascia` m with a dressed moulding (`dress` albedo) over it to the old arch's head, in one of `paint` (albedo) per bay; the glass shows a dim interior (`shopLight`,
 *    linear radiance) low and the street's `sky` high and in the transom lights over a bar at `transom` m. The piers between keep the
 *    rusticated stone. Pass 1 (the b1 capture: at a dim interior alone the glass read as flat brown shutters): the sky and the transom.
 *    Pass 3 (the b3 capture: the reach cut the last bay, half shop half arch): chosen whole bays, by the facade's own geometry.
 *  - `cap` (F6 s1/s2: the corner turret's lead cap flat blue-grey, east end x 393-448 y 258-330; R-wv2-a2 dark lead): standing seams every
 *    `seams` round the cap's axis (`seam` of the lead in the joint, gone where a bay falls under `fade` px), darker toward its foot (`foot`)
 *    and `dark` overall. */
export const BALMORAL_W37={chroma:.62,
 street:{lift:1.55,knee:[.16,.42] as const,tint:[1.03,1.0,.95] as const},
 mound:{front:1.1,ret:.88,red:[1.03,.99,.97] as const},
 shop:{reach:22,half:1.62,glass:[.62,3.15] as const,fascia:[3.3,4.05] as const,moulding:[4.05,4.4] as const,dress:[.3,.255,.2] as const,stall:[.035,.03,.028] as const,
  paint:[[.025,.05,.035],[.03,.03,.034],[.07,.02,.018],[.02,.03,.06]] as const,mullion:.05,transom:2.55,sky:[.1,.12,.145] as const,shopLight:[.1,.075,.045] as const},
 cap:{seams:24,seam:.62,fade:[2,4] as const,foot:.7,dark:.82}} as const;

/** The same as GLSL: `gate` (a GLSL float) the hotel's stone; `kind` the program; `P` the street (world y); `ne` the North Bridge corner
 *  turret's axis (the corner the shops start at); `tile` the facade texture's bay, foot and cornice (m); `lead` the paint's lead colour
 *  (linear); `cornice` the shaft top over P. */
export function balmoralStone37(gate:string,kind:'paint'|'facade'|'tower',o:{P:number;ne:readonly number[];tile:{bay:number;below:number;cornice:number};lead:readonly number[];shops?:readonly number[]}):string{
 const B=BALMORAL_W37,S=B.shop,C=B.cap,f=(v:number)=>v.toFixed(4),v3=(c:readonly number[])=>`vec3(${c.map(v=>v.toFixed(5)).join(',')})`;
 const T=o.tile;
 return `
// balmoral-stone-37-begin
#if NUM_HEMI_LIGHTS > 0
${kind==='paint'?'#ifdef USE_COLOR\n':'#ifdef USE_MAP\n'} {
  float qSun = smoothstep(0.3,0.45,dot(hemisphereLights[0].skyColor,vec3(0.2126,0.7152,0.0722)));
  float qDay = qSun*(${gate});
  vec3 qN = normalize((vec4(vNormal,0.0)*viewMatrix).xyz);
  vec3 qW = cameraPosition - vViewPosition*mat3(viewMatrix);
  float qH = qW.y-${f(o.P)};
  // the faces as BALMORAL_W34 parts them: the street fronts look north and east, the Mound's west and south
  float qStreet = max(smoothstep(0.45,0.8,-qN.z),smoothstep(0.45,0.8,qN.x))*(1.0-smoothstep(0.02,0.1,-qN.y));
  float qWest = smoothstep(0.45,0.8,-qN.x)*(1.0-smoothstep(0.02,0.1,-qN.y));
  float qSouth = smoothstep(0.45,0.8,qN.z)*(1.0-smoothstep(0.02,0.1,-qN.y));
  vec3 qC = diffuseColor.rgb;
  float qL = max(dot(qC,vec3(0.2126,0.7152,0.0722)),0.0001);
  float qStone = 1.0-smoothstep(${f(B.chroma)},${f(B.chroma+.08)},qC.b/max(qC.r,0.0001));
  // wave 37 (BALMORAL_W37.street): the street fronts' midtones lifted to the Mound's sandstone, the highlights kept
  vec3 qS = qC*mix(${f(B.street.lift)},1.0,smoothstep(${f(B.street.knee[0])},${f(B.street.knee[1])},qL))*${v3(B.street.tint)};
  // wave 37 (BALMORAL_W37.mound): the Mound's front and return one ochre at the corner
  vec3 qM = qL+(qC-qL)*mix(1.0,mix(${f(B.mound.front)},${f(B.mound.ret)},qSouth),max(qWest,qSouth));
  qM *= mix(vec3(1.0),${v3(B.mound.red)},qWest*(1.0-qSouth));
  qC = mix(qM,qS,qStreet);
  diffuseColor.rgb = mix(diffuseColor.rgb,qC,qStone*qDay);${kind==='facade'?`
${shop37(o,'day')}`:''}${kind==='paint'?`
  // wave 37 (BALMORAL_W37.cap): the corner turret's cap in standing seams of dark lead, darker toward its foot
  vec2 qR = qW.xz-vec2(${f(o.ne[0]!)},${f(o.ne[1]!)});
  float qLead = (1.0-step(0.003,length(vColor.rgb-${v3(o.lead)})))*step(length(qR),2.6)*step(${f(o.tile.cornice+1)},qH);
  if (qLead*qSun > 0.0) {
   float qAng = atan(qR.y,qR.x)*${f(C.seams/(2*Math.PI))};
   float qFw = max(fwidth(qAng),0.0001);
   float qSeam = (1.0-smoothstep(0.08,0.2,min(fract(qAng),1.0-fract(qAng))))*(1.0-smoothstep(${f(1/C.fade[1])},${f(1/C.fade[0])},qFw));
   float qUp = clamp((qH-${f(o.tile.cornice+2)})/6.0,0.0,1.0);
   float qK = ${f(C.dark)}*mix(${f(C.foot)},1.0,qUp)*mix(1.0,${f(C.seam)},qSeam);
   diffuseColor.rgb *= mix(1.0,qK,qSun);
   totalEmissiveRadiance *= mix(1.0,qK,qSun);
  }`:''}
 }
#endif
#endif
// balmoral-stone-37-end`;
}

/** The shopfronts (BALMORAL_W37.shop) as GLSL for the facade's day program (in balmoralStone37) or, `night`, its night program
 *  (waverley-night.ts, after the stone grade): there gated on the lamps' level, the glass lit as shops (`BALMORAL_NIGHT_37.shop`, linear
 *  radiance, the transom lights `transom` of it) and the fascias lit (`fascia` of their paint). Needs vMapUv, vNormal,
 *  viewMatrix, diffuseColor and totalEmissiveRadiance. */
export function shop37(o:{tile:{bay:number;below:number;cornice:number};shops?:readonly number[]},mode:'day'|'night'):string{
 const S=BALMORAL_W37.shop,N=BALMORAL_NIGHT_37,T=o.tile,f=(v:number)=>v.toFixed(4),v3=(c:readonly number[])=>`vec3(${c.map(v=>v.toFixed(5)).join(',')})`;
 const gate=mode==='day'?'qDay':'uStationLampLevel';
 return `${mode==='night'?`
// balmoral-shop-37-night-begin
 {
  vec3 qN = normalize((vec4(vNormal,0.0)*viewMatrix).xyz);`:''}
  // wave 37 (BALMORAL_W37.shop): shopfronts in the Princes Street front's ground storey by the North Bridge corner
  float qY = vMapUv.y*${f(T.below+T.cornice)}-${f(T.below)};
  float qU = (fract(vMapUv.x)-0.5)*${f(T.bay)};
  float qPu = max(fwidth(vMapUv.x)*${f(T.bay)},0.001);
  float qPy = max(fwidth(vMapUv.y)*${f(T.below+T.cornice)},0.001);
  float qBay = floor(vMapUv.x);
  float qShop = (1.0-smoothstep(0.5,0.7,abs(qN.y)))*min(1.0,0.0${(o.shops??[]).map(k=>`+step(abs(qBay-${k.toFixed(1)}),0.25)`).join('')})*step(0.0,qY)*step(qY,${f(S.moulding[1])})*${gate};
  if (qShop > 0.0) {
   float qA = abs(qU);
   float qIn = clamp(0.5-(qA-${f(S.half)})/qPu,0.0,1.0);
   float qGl = qIn*clamp(0.5-(${f(S.glass[0])}-qY)/qPy,0.0,1.0)*clamp(0.5-(qY-${f(S.glass[1])})/qPy,0.0,1.0);
   float qSt = qIn*clamp(0.5-(qY-${f(S.glass[0])})/qPy,0.0,1.0);
   float qHd = qIn*step(${f(S.glass[1])},qY)*step(qY,${f(S.fascia[0])});
   float qFa = qIn*clamp(0.5-(${f(S.fascia[0])}-qY)/qPy,0.0,1.0)*clamp(0.5-(qY-${f(S.fascia[1])})/qPy,0.0,1.0);
   float qMo = qIn*step(${f(S.moulding[0])},qY);
   float qMu = max(clamp(0.5-(abs(qA-${f(S.half/3)})-${f(S.mullion)})/qPu,0.0,1.0),clamp(0.5-(abs(qY-${f(S.transom)})-${f(S.mullion)})/qPy,0.0,1.0))*qGl;
   float qId = qBay;
   float qR = fract(sin(qId*12.9898+3.1)*43758.55);
   vec3 qPaint = mix(mix(${v3(S.paint[0])},${v3(S.paint[1])},step(0.3,qR)),mix(${v3(S.paint[2])},${v3(S.paint[3])},step(0.8,qR)),step(0.55,qR));
   vec3 qCol = mix(diffuseColor.rgb,${v3(S.stall)},max(max(qSt,qHd),qGl*(1.0-qMu)));
   qCol = mix(qCol,${v3(S.stall)},qMu);
   qCol = mix(qCol,qPaint,qFa);
   qCol = mix(qCol,${v3(S.dress)},qMo);
${shopFrameW51(mode)}
   diffuseColor.rgb = mix(diffuseColor.rgb,qCol,qShop);
${mode==='day'?`
   // the glass: the street's sky in its upper lights and over the top of the display, a lit interior low down
   float qUp = clamp((qY-${f(S.glass[0])})/${f(S.glass[1]-S.glass[0])},0.0,1.0);
   vec3 qGlass = mix(${v3(S.shopLight)}*(0.7+0.6*qR),${v3(S.sky)}*(0.8+0.3*fract(qR*7.0)),max(smoothstep(0.35,0.9,qUp),step(${f(S.transom)},qY)));
${shopGlassW51('day')}
   totalEmissiveRadiance = mix(totalEmissiveRadiance,qGlass,qGl*(1.0-qMu)*qShop);
   totalEmissiveRadiance *= 1.0-max(max(max(qSt,qHd),max(qFa,qMo)),qMu)*qShop;
  }`:`
   // after dark: the shops lit within, brightest low in the display, their signs lit; the frames and stallrisers dark
   float qUp = clamp((qY-${f(S.glass[0])})/${f(S.glass[1]-S.glass[0])},0.0,1.0);
   vec3 qGlass = ${v3(N.shop)}*(0.7+0.6*qR)*mix(1.0,${f(N.transom)},max(smoothstep(0.5,1.0,qUp),step(${f(S.transom)},qY)));
${shopInterior38()}
   qGlass *= qInt;
${shopGlassW51('night')}
   totalEmissiveRadiance *= 1.0-max(max(qSt,qHd),max(max(qFa,qMu),qGl))*qShop;
   totalEmissiveRadiance += (qGlass*qGl*(1.0-qMu)+qPaint*${f(N.fascia)}*qFa)*qShop;
  }
 }
// balmoral-shop-37-night-end`}`;
}

/** Wave 37 night (both frontage baselines af54d1be night: every attic and gable window dark above the lit floors, Mound x 65-385 y 135-215;
 *  east end x 65-385): the hotel's attic panes (its `pane` colour, over the cornice) numbered by window in the paint's `paintStone.y`
 *  (`code` in (0, 0.5) on x 0, a share no other rule reads: stacks are 1, the tower 2, the bridges' courses ride on x > 0), and after dark `share` of them lit as rooms, each its own
 *  warmth and brightness between `dim` and 1 of `room` (linear radiance, a little under the floors' rooms). ASSUMED, tuned from captures.
 *  Pass 4 (the b4 capture: the shopfronts by day only, the night's arcade unbroken): `shop`, `transom`, `fascia` and `sign` light them after
 *  dark (shop37). Pass 5 (the b5 capture f2e89c51: the shop glass near white and the fascias pastel beside the cream rooms above):
 *  `shop` about half, `fascia` 1 (was 2.5), `sign` 0.22 (was 0.35).
 *  Landing fixes (the p1 LAND score): the fascias plain painted bands, no lettering (no brand-like marks); the corner turret's cap after dark
 *  a neutral dark lead, `cap` (linear, times its own luma), as it is by day (it stayed the night's pale blue-grey). */
export const BALMORAL_NIGHT_37={code:[.02,.48] as const,share:.55,room:[.42,.3,.14] as const,cool:[.34,.3,.22] as const,dim:.55,
 shop:[.3,.2,.09] as const,transom:.6,fascia:1.0,cap:[.5,.47,.43] as const} as const;
/** Numbers each window's run of `pane` vertices in [from, to) over `above` (world y) in `a` (paintStone, 2 per vertex): a window is a run of
 *  consecutive pane vertices within 2.5 m of the run's first. */
export function markAtticPanes(a:Float32Array,positions:ArrayLike<number>,colors:ArrayLike<number>,from:number,to:number,pane:readonly number[],above:number):number{
 const C=BALMORAL_NIGHT_37.code;let n=0,start=-1;
 for(let i=from;i<to;i++){
  const isPane=Math.abs(colors[3*i]!-pane[0]!)+Math.abs(colors[3*i+1]!-pane[1]!)+Math.abs(colors[3*i+2]!-pane[2]!)<.003&&positions[3*i+1]!>above&&a[2*i+1]===0;
  if(!isPane){start=-1;continue;}
  if(start<0||Math.hypot(positions[3*i]!-positions[3*start]!,positions[3*i+2]!-positions[3*start+2]!)>2.5){start=i;n++;}
  const h=Math.sin(n*12.9898+78.233)*43758.5453;a[2*i+1]=C[0]+(C[1]-C[0])*(h-Math.floor(h));
 }
 return n;
}
/** BALMORAL_NIGHT_37 as GLSL for the paint's night program (waverley-night.ts): needs trimZone, trimHeight, vPaintStone, vColor and
 *  uStationLampLevel. */
export function balmoralNight37(pane:readonly number[],lead?:{colour:readonly number[];ne:readonly number[];from:number}):string{
 const N=BALMORAL_NIGHT_37,v3=(c:readonly number[])=>`vec3(${c.map(v=>v.toFixed(5)).join(',')})`;
 return `
// balmoral-night-37-begin
if (trimZone > 0.0 && abs(vPaintStone.x) < 0.001 && vPaintStone.y > ${N.code[0].toFixed(3)} && vPaintStone.y < 0.5 && length(vColor.rgb-${v3(pane)}) < 0.003) {
  float n37K = fract(vPaintStone.y*53.17);
  float n37On = step(n37K,${N.share.toFixed(3)})*uStationLampLevel;
  vec3 n37Room = mix(${v3(N.room)},${v3(N.cool)},step(0.8,fract(vPaintStone.y*91.7)))*mix(${N.dim.toFixed(3)},1.0,fract(vPaintStone.y*17.3));
  totalEmissiveRadiance = max(totalEmissiveRadiance,n37Room*n37On);
}${lead?`
// the corner turret's cap the day's dark lead after dark too (BALMORAL_NIGHT_37.cap): neutral, under the stone, not the night's blue-grey
if (trimZone > 0.0 && trimHeight > ${lead.from.toFixed(2)} && length(vStationLampWorld.xz-vec2(${lead.ne[0]!.toFixed(3)},${lead.ne[1]!.toFixed(3)})) < 2.6 && length(vColor.rgb-${v3(lead.colour)}) < 0.003) {
  vec3 n37Cap = ${v3(N.cap)}*uStationLampLevel+vec3(1.0-uStationLampLevel);
  totalEmissiveRadiance = mix(totalEmissiveRadiance,dot(totalEmissiveRadiance,vec3(0.2126,0.7152,0.0722))*n37Cap,uStationLampLevel);
  diffuseColor.rgb = mix(diffuseColor.rgb,dot(diffuseColor.rgb,vec3(0.2126,0.7152,0.0722))*n37Cap,uStationLampLevel);
}`:''}
// balmoral-night-37-end`;
}

/** The facade tile's bays (floor of u) whose north-facing ground-storey walls lie wholly within BALMORAL_W37.shop.reach m (in plan) of
 *  `ne`: the shopfronts' bays, whole. `facade` the hotel's facade batch (positions, normals, uvs, indices), `P` the street. Each north-facing
 *  triangle reaching into the ground storey is mapped u to plan along its widest u span (u runs with the wall), and each bay it covers
 *  measured at both its ends; of those, the longest run of neighbours. */
export function shopBays(facade:{positions:readonly number[];normals:readonly number[];uvs:readonly number[];indices:readonly number[]},P:number,ne:readonly number[]):number[]{
 const far=new Map<number,number>(),X=facade.positions,U=facade.uvs;
 for(let t=0;t<facade.indices.length;t+=3){
  const v=[facade.indices[t]!,facade.indices[t+1]!,facade.indices[t+2]!];
  if(v.some(i=>facade.normals[3*i+2]!>-.6)||Math.min(...v.map(i=>X[3*i+1]!))-P>4.5||Math.max(...v.map(i=>X[3*i+1]!))-P<0)continue;
  const s=[...v].sort((a,b)=>U[2*a]!-U[2*b]!),a=s[0]!,b=s[2]!,du=U[2*b]!-U[2*a]!;if(du<1e-6)continue;
  const at=(u:number)=>{const k=(u-U[2*a]!)/du;return Math.hypot(X[3*a]!+k*(X[3*b]!-X[3*a]!)-ne[0]!,X[3*a+2]!+k*(X[3*b+2]!-X[3*a+2]!)-ne[1]!);};
  for(let k=Math.floor(U[2*a]!);k<U[2*b]!;k++)far.set(k,Math.max(far.get(k)??0,at(Math.max(k,U[2*a]!)),at(Math.min(k+1,U[2*b]!))));
 }
 const near=[...far].filter(([,d])=>d<=BALMORAL_W37.shop.reach).map(([k])=>k).sort((a,b)=>a-b);
 // the longest run of neighbouring bays: the Princes Street front itself, not a bow's north-facing flank on the North Bridge front
 let best:number[]=[],run:number[]=[];
 for(const k of near){run=run.length&&k===run.at(-1)!+1?[...run,k]:[k];if(run.length>best.length)best=run;}
 return best;
}
