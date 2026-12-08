// Wave 44, S2 roof from below: the fit-out under the roof and the gable wall's staining. Station baselines d9e12bbb s1 and s2, both:
// "cable trays and overhead-line hardware are sparse against b2 and b3" and "one small X-and-gusset lattice repeats in every bay"
// (wv-platform-5-west x 0-1280 y 150-300); s2: "I could not see the ochre streaks at this view's scale. The wall stays clean and uniform,
// where b2 shows mottled, stained stone" (wv-roof-underside x 880-1280 y 140-560).
//
// 1. Cross trays (R-wv1-b3, read in memory, never copied: ladder trays of cable hung under the cross girders, running over the tracks
//    between the columns, not on every girder). On most furrows a ladder tray hangs beside the gutter girder's bottom chord, across the
//    tracks, broken round every column (and its knee braces), signal cage, drop tube, hung screen or sign and footbridge; each piece hung
//    on slanted straps to the chord. Its underside in the existing tray draw (waverley-cable-trays, the ladder-of-cable map), its lips and
//    straps in the ironwork's. So the repeated lattice is crossed by grey cable runs at varying furrows.
// 2. Earth wires (R-wv1-b2: the many wires over the tracks above the catenary): over each messenger run a second conductor `earth` m
//    above it, in the overhead line's one LineSegments draw (no triangles, no draw).
// 3. The wall (R-wv1-b2): dark ochre-brown runs down the shafts' edges from the capitals, down the blind panels from their heads, and
//    drips into the spandrels from the string course; the spandrels grimed; each blind panel its own tone. A day block after wave 42's
//    (waverley-wall-w42.ts), on the station face only; the night program takes the darker stone through diffuseColor.
// MEASURED (scratch script over BASE d9e12bbb's capture and the photo): R-wv1-b2's wall x 900-1550 y 550-780: p10/p50 luma .65-.71,
// the std of its column means .11-.13 of p50; BASE's wall wv-roof-underside x 880-1280 y 140-560: p10/p50 .79-.83, column std .05.
// Every size below is ASSUMED, read off those photos (no Network Rail data).
import type {Pt} from '../../core/geo.ts';
import {Batch,rgb} from './materials.ts';
import type {V3} from './materials.ts';
import {WAVERLEY_FURNITURE,WAVERLEY_FURNITURE_PAINT} from './waverley-furniture.ts';
import type {WaverleyFurniturePlan} from './waverley-furniture.ts';
import {nearFootbridge,WAVERLEY_STRUCTURE,WAVERLEY_W24_KNEE} from './waverley-station-structure.ts';
import type {WaverleyStationPlan} from './waverley-station-structure.ts';
import {WAVERLEY_W42_WALL,w42RingOuter} from './waverley-wall-w42.ts';
import {WAVERLEY_GABLE_FACE} from './waverley-station-textures.ts';
import type * as THREE from 'three';

/** The cross trays. `share` of the furrows carry one (by a hash of the furrow), on the side `side` picks; `inner` m from the girder's
 *  axis to the tray's near edge (clear of the 1.15 m signal cages hung on the axis), `width` m wide, its underside `bottom` m up, lips
 *  `lip` m (the platform trays' 6.1 m, under the 6.45 m girder); a piece stops `clear` m (plan) short of a column, `cage` of a cage,
 *  `tube` of a drop tube, `fitting` of a hung screen or sign, and is kept if `min` m or longer; a strap every `strap` m (at least two), a
 *  flat bar `strapWidth` m across, from the inner lip to the chord's underside `chord` m off the axis. */
export const WAVERLEY_OLE_W44={
 share:.8,inner:.62,width:.3,bottom:6.12,lip:.1,clear:WAVERLEY_W24_KNEE.reach+.55,cage:2,tube:.6,fitting:1.6,min:2.5,step:.25,strap:8,strapWidth:.06,chord:.1,
 /** the earth wire over each messenger run, m above it */
 earth:.65,
 /** pass 2 (own p1 capture: the trays in the mid grey of the platform trays read as pale grids against the white steel, wv-platform-5-west
  *  x 450-780 y 245-255): the cross trays' underside and lips a darker galvanised grey than those (0xbec4c8, 0xa3aaae), R-wv1-b3's grey runs */
 underColor:0x8a9196,lipColor:0xb3babe, // wave 45: the cables dark grey under the chord's mid grey (pass 2, own p1 capture: 0x4f565b rendered near black, 10-30 luma), the rails pale (were 0x99a1a6, 0x858c91)
 /** pass 3 (w44 ole p1 score: "the near trays are empty rung frames with dark gaps ... a louvred grille; in wv1-b3 and wv1-b2 the trays
  *  are visibly loaded with cable bundles", wv-roof-underside x 750-1220 y 80-160, wv-platform-11-east x 0-410 y 20-110): the underside
  *  samples the ladder map at one row `loaded` of its tile between the rungs (WAVERLEY_TRAY_MAP: rungs in rows 0-2 and 32-34 of 64), all
  *  along the piece, so it shows the rails and the dark cables laid along the tray and no rungs: a tray full of cable. No triangles. */
 loaded:.25,
 /** Wave 45 (station baseline 6e336ca8 s2: the near cross tray "a smooth, grooved grey bar running through the middle of the view ... a
  *  heavy duct, not b3's thin, high, cable-laden trays", wv-roof-underside x 0-1280 y 85-230): the tray thin, high and open. `w45` holds
  *  what changed from wave 44 (width .45 -> .3 m, underside 6.0 -> 6.12 m, so tucked under the 6.45 m chord with its .1 m lips (were .12)
  *  under the 6.25 m earth wire); the underside is now only the cable bundle, `bundle` of the tray's width on its axis, its u `cableU` over
  *  the map's cable columns (3-28 of 32; no rails), dark (`underColor`), with open gaps each side to the pale galvanised lips (`lipColor`),
  *  the rails: R-wv1-b3's trays read as dark cable between two pale rails, the glass showing past them. Same triangles. ASSUMED. */
 bundle:.55,cableU:[.12,.86] as const,
} as const;
/** The wall's staining: runs `width` [min, max] m wide (+-`ragged` of a run's width by noise down it), `deep` darker and tinted
 *  `tint`; the shafts' runs at `edge` m inside each edge, `edgeShare` of them drawn, `edgeLen` [min, + up to] m down from the capital;
 *  in each blind panel up to two runs within `panelSpan` m of its axis, `panelShare` each, `panelLen` m down from the head; drips from
 *  the string course into the spandrels, `dripShare` of `drips` slots a bay, `dripLen` m; the spandrels darker by `spandrel` at the
 *  string course; each blind panel's tone +-`panelTone`. ASSUMED, read off R-wv1-b2. */
export const WAVERLEY_OLE_W44_WALL={
 width:[.08,.15] as const,ragged:.3,deep:.26,tint:[1.04,.97,.84] as const,
 edge:.045,edgeShare:.7,edgeLen:[1.2,3.2] as const,
 panelSpan:.3,panelShare:.7,panelLen:[1.4,3.6] as const,
 drips:6,dripShare:.55,dripLen:[.4,1.6] as const,spandrel:.22,panelTone:.09,
 /** pass 3 (w44 ole p1 score: "add a darker plinth band and pipe or cable runs along the wall, as wv1-b2 shows"): under the plinth's top
  *  course the stone `plinthDeep` darker (+-30% by a broad noise) and `plinthFoot` more at the foot, fading out by 0.8 m; a pipe along
  *  the plinth, centre `pipe[0]` m up, `pipe[1]` m across, in `pipeTone` grey, lit on top and dark below it, its shadow `pipeShadow` m
  *  deep under it, a bracket `bracket` m wide at each pair of shafts. ASSUMED, read off R-wv1-b2 (the grey pipe along the wall's foot). */
 plinthDeep:.16,plinthFoot:.14,pipe:[1.62,.11] as const,pipeTone:[.5,.51,.5] as const,pipeShadow:.12,bracket:.05,
 /** pass 4 (w44 ole p2 score: the plinth "only ~6 luma darker than BASE"; "a clearly darker, sooty band with a hard top line under the
  *  pilaster bases, and a visible contact shadow under the pipe", wv-roof-underside x 880-1280 y 520-580): under the plinth's top course
  *  the day and moon light on the stone (not its colour) kept `soot` (+-`sootVary` by noise), so the lamps' night spill, which takes
  *  the stone's colour (waverley-wall-w42.ts), is as it was; a hard dark line `line[1]` m deep at `line[0]` of the light, just under the
  *  top course; the pipe's contact shadow `pipeContact` deep at its foot over `pipeShadow` m, crisp at the pipe. ASSUMED, R-wv1-b2. */
 soot:.68,sootVary:.08,line:[.04,.45] as const,pipeContact:.5,
 /** Wave 53 arcade2 (station baseline b772c898 s2: "soft brown vertical streaks wash down the arcade panels, heavier than b2's even
  *  grime"): the runs and drips kept at `runKeep` of their depth and tint, wave 53's even soot (waverley-arcade-w53.ts) in their place. */
 runKeep:.3,
} as const;

const hash=(n:number)=>{const s=Math.sin(n*127.1+311.7)*43758.5453;return s-Math.floor(s);};
const inRing=(p:Pt,r:readonly Pt[]):boolean=>{let yes=false;for(let i=0,j=r.length-1;i<r.length;j=i++)if((r[i]![1]>p[1])!==(r[j]![1]>p[1])&&p[0]<(r[j]![0]-r[i]![0])*(p[1]-r[i]![1])/(r[j]![1]-r[i]![1])+r[i]![0])yes=!yes;return yes;};

/** Does furrow `x` carry a cross tray, and on which side (+1 east, -1 west)? */
export function oleW44Furrow(x:number):{tray:boolean;side:1|-1}{const k=Math.round(x/12)/* the furrows' 12 m pitch (plan.gutters) */;return {tray:hash(k*3.1)<WAVERLEY_OLE_W44.share,side:hash(k*7.7+1)<.5?1:-1};}

export interface OleW44Tray {x:number;z0:number;z1:number;side:1|-1}
/** The cross trays' pieces (pure). `bridges`: the footbridges' footprints. */
export function oleW44Trays(plan:Pick<WaverleyStationPlan,'gutters'|'columns'|'screens'|'signs'|'outline'|'holes'|'cutouts'>,fit:Pick<WaverleyFurniturePlan,'cages'|'ole'|'hungScreens'|'signs'>,bridges:readonly (readonly Pt[])[]):OleW44Tray[]{
 const T=WAVERLEY_OLE_W44,out:OleW44Tray[]=[],mid=T.inner+T.width/2;
 const fittings=[...plan.screens,...plan.signs,...fit.hungScreens,...fit.signs];
 const blocked=(p:Pt):boolean=>{
  const far=(q:Pt,d:number)=>Math.hypot(q[0]-p[0],q[1]-p[1])<d;
  if(!inRing(p,plan.outline)||plan.holes.some(h=>inRing(p,h))||plan.cutouts.some(c=>inRing(p,c)))return true;
  if(nearFootbridge(p,bridges))return true;
  return plan.columns.some(c=>far([c.x,c.z],T.clear))||fit.cages.some(c=>far([c.x,c.z],T.cage))||fit.ole.some(o=>far(o.tube,T.tube)||far(o.at,T.tube))
   ||fittings.some(s=>far([s.x,s.z],T.fitting));
 };
 for(const [gx,za,zb]of plan.gutters){
  const f=oleW44Furrow(gx);if(!f.tray)continue;
  const x=gx+f.side*mid,lo=Math.min(za,zb)+T.clear/2,hi=Math.max(za,zb)-T.clear/2,n=Math.ceil((hi-lo)/T.step);if(n<1)continue;
  let k0=-1;
  for(let k=0;k<=n+1;k++){
   const ok=k<=n&&!blocked([x,lo+(hi-lo)*k/n])&&!blocked([gx+f.side*T.inner,lo+(hi-lo)*k/n])&&!blocked([gx+f.side*(T.inner+T.width),lo+(hi-lo)*k/n]);
   if(ok&&k0<0)k0=k;
   if(!ok&&k0>=0){const a=lo+(hi-lo)*k0/n,b=lo+(hi-lo)*(k-1)/n;if(b-a>=T.min)out.push({x:gx,z0:a,z1:b,side:f.side});k0=-1;}
  }
 }
 return out;
}

/** The cross trays' geometry: `trays` the undersides (the tray draw: the ladder map, u across, v along, the normal up as the platform
 *  trays'), `iron` the lips and straps (the ironwork's draw). */
export function oleW44Batches(trays:readonly OleW44Tray[]):{trays:Batch;iron:Batch}{
 const T=WAVERLEY_OLE_W44,F=WAVERLEY_FURNITURE,C=WAVERLEY_FURNITURE_PAINT,S=WAVERLEY_STRUCTURE,under=new Batch({colored:true}),iron=new Batch({colored:true,uv:false});
 const tray=rgb(T.underColor),lip=rgb(T.lipColor),steel=rgb(C.ole),y=T.bottom,top=S.gutterGirderTop-S.gutterGirderDepth;
 for(const t of trays){
  const xa=t.x+t.side*T.inner,xb=t.x+t.side*(T.inner+T.width),k=under.normals.length;
  // wave 45: the underside only the cable bundle on the tray's axis, open each side to the lips
  const g=t.side*T.width*(1-T.bundle)/2,ca=xa+g,cb=xb-g,[u0,u1]=T.cableU;
  under.poly([[ca,y,t.z0],[ca,y,t.z1],[cb,y,t.z1],[cb,y,t.z0]],[[u0,T.loaded],[u0,T.loaded],[u1,T.loaded],[u1,T.loaded]],{facing:[0,-1,0],color:tray});
  for(let i=k;i<under.normals.length;i+=3){under.normals[i]=0;under.normals[i+1]=1;under.normals[i+2]=0;}
  for(const [x,s]of [[xa,-t.side],[xb,t.side]] as const)iron.poly([[x,y,t.z0],[x,y,t.z1],[x,y+T.lip,t.z1],[x,y+T.lip,t.z0]],undefined,{facing:[s,0,0],color:lip});
  const n=Math.max(2,Math.round((t.z1-t.z0)/T.strap));
  // each strap a flat bar `strapWidth` across (along the tray), its face turned down and out: seen from the platforms under it (one quad)
  const cx=t.x+t.side*T.chord,dx=cx-xa,dy=top-y-T.lip,l=Math.hypot(dx,dy),down:V3=[-t.side*dy/l,-Math.abs(dx)/l,0],h=T.strapWidth/2;
  for(let j=0;j<n;j++){const z=t.z0+(t.z1-t.z0)*(j+.5)/n;iron.poly([[xa,y+T.lip,z-h],[cx,top,z-h],[cx,top,z+h],[xa,y+T.lip,z+h]],undefined,{facing:down,color:steel});}
 }
 return {trays:under,iron};
}

/** The earth wires: one over each messenger piece, `earth` m above it. */
export function oleW44EarthWires(wires:readonly [V3,V3][]):[V3,V3][]{
 const m=WAVERLEY_FURNITURE.messenger,e=WAVERLEY_OLE_W44.earth;
 return wires.filter(([a,b])=>a[1]===m&&b[1]===m).map(([a,b])=>[[a[0],m+e,a[2]],[b[0],m+e,b[2]]]);
}

/** Everything the station adds for wave 44's fit-out: appends to its tray and ironwork batches; returns the extra wires. One call from
 *  waverley-station.ts. */
export function waverleyOleW44(plan:WaverleyStationPlan,fit:WaverleyFurniturePlan,bridges:readonly (readonly Pt[])[],into:{trays:Batch;iron:Batch}):[V3,V3][]{
 const b=oleW44Batches(oleW44Trays(plan,fit,bridges));into.trays.append(b.trays);into.iron.append(b.iron);
 return oleW44EarthWires(fit.wires);
}

const f=(x:number)=>x.toFixed(4),v3=(a:readonly number[])=>`vec3(${a.map(f).join(', ')})`;
/** The wall's day block, after wave 42's: on the station face under the cornice. Uses wave 35's w35Hash and w35Noise. */
export function oleW44WallGlsl():string{
 const A=WAVERLEY_W42_WALL,W=WAVERLEY_OLE_W44_WALL,F=WAVERLEY_GABLE_FACE,o=A.half+A.chamfer,s1=o+A.shaft,ro=w42RingOuter(),capFoot=A.spring-A.capital;
 // a run's mask: `c` its centre, `d` the pixel's distance from it (m), width w; anti-aliased to coverage under a pixel
 return `
// waverley-ole-w44-wall-begin (WAVERLEY_OLE_W44_WALL)
float w44Soot = 1.0;
#ifdef USE_MAP
{
  vec3 w44N = ( vec4( normal, 0.0 ) * viewMatrix ).xyz;
  vec3 w44World = cameraPosition+transpose( mat3( viewMatrix ) )*( -vViewPosition );
  float w44Y = vMapUv.y*8.4;
  float w44U = vMapUv.x*3.0;
  float w44In = step( w44N.x*${f(F.out[0])}+w44N.z*${f(F.out[1])}, 0.0 )*( 1.0-step( ${f(A.top)}, w44Y ) );
  if ( w44In > 0.0 ) {
  float w44Bay = floor( w44World.x/${f(A.pitch)} );
  float w44X = ( fract( w44World.x/${f(A.pitch)} )-0.5 )*${f(A.across)};
  float w44D = abs( w44X );
  float w44S = step( 0.0, w44X );
  float w44Fu = max( fwidth( w44U ), 1e-4 );
  float w44Rag = 1.0+${f(W.ragged*2)}*( w35Noise( vec2( w44U*7.0, w44Y*1.7 ) )-0.5 );
  float w44Run = 0.0;
  // the shafts: a run inside each edge, down from the capital's foot, each its own length
${[0,1].map(e=>`  {
    float w44IdE${e} = w44Bay*4.0+w44S*2.0+${e}.0;
    float w44CE${e} = ${f(e?s1-W.edge:o+W.edge)};
    float w44WE${e} = ( ${f(W.width[0])}+${f(W.width[1]-W.width[0])}*w35Hash( vec2( w44IdE${e}, 41.0 ) ) )*w44Rag;
    float w44ME${e} = clamp( ( w44WE${e}*0.5-abs( w44D-w44CE${e} ) )/max( w44Fu, w44WE${e}*0.45 )+0.5, 0.0, min( 1.0, w44WE${e}/w44Fu ) );
    float w44DownE${e} = ${f(capFoot)}-w44Y;
    float w44LE${e} = ${f(W.edgeLen[0])}+${f(W.edgeLen[1])}*w35Hash( vec2( w44IdE${e}, 43.0 ) );
    float w44OnE${e} = step( w35Hash( vec2( w44IdE${e}, 47.0 ) ), ${f(W.edgeShare)} );
    w44Run = max( w44Run, w44ME${e}*w44OnE${e}*step( 0.0, w44DownE${e} )*( 1.0-smoothstep( w44LE${e}*0.55, w44LE${e}, w44DownE${e}+0.4*w35Noise( vec2( w44IdE${e}, w44Y*2.0 ) ) ) ) );
  }
`).join('')}  // the blind panels: up to two runs down from the head
${[0,1].map(e=>`  {
    float w44IdP${e} = w44Bay*2.0+${e}.0;
    float w44CP${e} = ${f(W.panelSpan)}*( 2.0*w35Hash( vec2( w44IdP${e}, 53.0 ) )-1.0 );
    float w44WP${e} = ( ${f(W.width[0])}+${f(W.width[1]-W.width[0])}*w35Hash( vec2( w44IdP${e}, 59.0 ) ) )*w44Rag;
    float w44MP${e} = clamp( ( w44WP${e}*0.5-abs( w44X-w44CP${e} ) )/max( w44Fu, w44WP${e}*0.45 )+0.5, 0.0, min( 1.0, w44WP${e}/w44Fu ) );
    float w44HeadP${e} = ${f(A.spring)}+sqrt( max( ${f(A.half*A.half)}-w44CP${e}*w44CP${e}, 0.0 ) );
    float w44DownP${e} = w44HeadP${e}-w44Y;
    float w44LP${e} = ${f(W.panelLen[0])}+${f(W.panelLen[1])}*w35Hash( vec2( w44IdP${e}, 61.0 ) );
    float w44OnP${e} = step( w35Hash( vec2( w44IdP${e}, 67.0 ) ), ${f(W.panelShare)} )*step( w44D, ${f(A.half)} );
    w44Run = max( w44Run, w44MP${e}*w44OnP${e}*smoothstep( 0.0, 0.4, w44DownP${e} )*( 1.0-smoothstep( w44LP${e}*0.5, w44LP${e}, w44DownP${e}+0.4*w35Noise( vec2( w44IdP${e}+9.0, w44Y*2.0 ) ) ) ) );
  }
`).join('')}  // the spandrels: grimed toward the string course, drips from it
  float w44R = length( vec2( w44X, w44Y-${f(A.spring)} ) );
  float w44Span = step( ${f(A.spring)}, w44Y )*step( w44Y, ${f(A.string[0])} )*smoothstep( ${f(ro)}, ${f(ro+.03)}, w44R );
  float w44Slot = floor( ( w44X+${f(A.across/2)} )/${f(A.across/W.drips)} );
  float w44Did = w44Bay*16.0+w44Slot;
  float w44Dc = ( w44Slot+0.25+0.5*w35Hash( vec2( w44Did, 71.0 ) ) )*${f(A.across/W.drips)}-${f(A.across/2)};
  float w44Dw = ${f(W.width[0])}*w44Rag;
  float w44Dm = clamp( ( w44Dw*0.5-abs( w44X-w44Dc ) )/max( w44Fu, w44Dw*0.45 )+0.5, 0.0, min( 1.0, w44Dw/w44Fu ) );
  float w44Dd = ${f(A.string[0])}-w44Y;
  float w44Dl = ${f(W.dripLen[0])}+${f(W.dripLen[1])}*w35Hash( vec2( w44Did, 73.0 ) );
  float w44Ring = step( ${f(A.spring)}, w44Y )*( 1.0-smoothstep( ${f(ro)}, ${f(ro+.03)}, w44R ) );
  w44Run = max( w44Run, ( 1.0-w44Ring )*w44Dm*step( w35Hash( vec2( w44Did, 79.0 ) ), ${f(W.dripShare)} )*step( 0.0, w44Dd )*( 1.0-smoothstep( w44Dl*0.5, w44Dl, w44Dd ) )*step( ${f(A.spring-1.0)}, w44Y )*( 1.0-step( ${f(o)}, w44D )*step( w44D, ${f(s1)} )*step( w44Y, ${f(A.spring)} ) ) );
  w44Run *= ${f(W.runKeep)};
  float w44Grime = w44Span*${f(W.spandrel)}*smoothstep( ${f(A.spring)}, ${f(A.string[0])}, w44Y )*( 0.6+0.4*w35Noise( vec2( w44U*3.0, w44Y*2.5 ) ) );
  // each blind panel its own tone
  float w44Panel = step( w44D, ${f(A.half)} )*( 1.0-step( ${f(A.spring)}+sqrt( max( ${f(A.half*A.half)}-w44X*w44X, 0.0 ) ), w44Y ) );
  float w44Tone = 1.0+${f(W.panelTone*2)}*( w35Hash( vec2( w44Bay, 83.0 ) )-0.5 )*w44Panel;
  float w44Up = step( ${f(A.plinth[1])}, w44Y );
  diffuseColor.rgb *= mix( vec3( 1.0 ), w44Tone*( 1.0-w44Grime )*( 1.0-${f(W.deep)}*w44Run )*mix( vec3( 1.0 ), ${v3(W.tint)}, w44Run ), w44Up );
  // pass 3: the plinth darker, most at the foot; a pipe along it on brackets, its shadow under it
  float w44Fy = max( fwidth( w44Y ), 1e-4 );
  float w44Lo = 1.0-step( ${f(A.plinth[0])}, w44Y );
  diffuseColor.rgb *= 1.0-w44Lo*( ${f(W.plinthDeep)}*( 0.7+0.6*w35Noise( vec2( w44U*0.9, w44Y*1.5 ) ) )+${f(W.plinthFoot)}*( 1.0-smoothstep( 0.0, 0.8, w44Y ) ) );
  float w44Pd = abs( w44Y-${f(W.pipe[0])} );
  float w44Pipe = clamp( ( ${f(W.pipe[1]/2)}+0.5*w44Fy-w44Pd )/w44Fy, 0.0, min( 1.0, ${f(W.pipe[1])}/w44Fy ) );
  float w44Under = ${f(W.pipe[0]-W.pipe[1]/2)}-w44Y;
  diffuseColor.rgb *= 1.0-0.3*step( 0.0, w44Under )*( 1.0-smoothstep( 0.0, ${f(W.pipeShadow)}, w44Under ) )*( 1.0-w44Pipe );
  // pass 4: the light on the plinth sooted (the night spill keeps the stone's colour), a hard line under its top course, the pipe's contact shadow
  float w44Line = clamp( ( ${f(W.line[0])}+0.5*w44Fy-( ${f(A.plinth[0])}-w44Y ) )/w44Fy, 0.0, 1.0 )*step( w44Y, ${f(A.plinth[0])} );
  float w44Contact = step( 0.0, w44Under )*( 1.0-smoothstep( 0.0, ${f(W.pipeShadow)}, w44Under ) )*( 1.0-w44Pipe );
  w44Soot = mix( 1.0, ${f(W.soot)}*( 1.0+${f(W.sootVary*2)}*( w35Noise( vec2( w44U*0.7, w44Y*1.2+5.0 ) )-0.5 ) ), w44Lo )*( 1.0-${f(1-W.line[1])}*w44Line )*( 1.0-${f(W.pipeContact)}*w44Contact );
  float w44Br = step( ${f(A.across/2-W.bracket/2)}, w44D )*step( w44Pd, ${f(W.pipe[1]/2+.05)} );
  float w44Pl = clamp( ( w44Y-${f(W.pipe[0]-W.pipe[1]/2)} )/${f(W.pipe[1])}, 0.0, 1.0 );
  diffuseColor.rgb = mix( diffuseColor.rgb, ${v3(W.pipeTone)}*mix( 0.55, 1.25, w44Pl*w44Pl ), w44Pipe );
  diffuseColor.rgb = mix( diffuseColor.rgb, ${v3(W.pipeTone)}*0.6, w44Br );
  }
}
#endif
// waverley-ole-w44-wall-end`;
}
/** Put the block after wave 42's (its own marks, so a helper outside the material's hook: tools/tests/three-squeeze.test.ts). */
/** Pass 4: the sooted light, after the lights (so after the night block's spill, which adds after it, is untouched). */
export const OLE_W44_SOOT_GLSL=`
// waverley-ole-w44-soot-begin
reflectedLight.directDiffuse *= w44Soot;
reflectedLight.indirectDiffuse *= w44Soot;
// waverley-ole-w44-soot-end`;
export function oleW44WallInsert(text:string):string{
 return text.replace('// waverley-wall-w42-end',()=>`// waverley-wall-w42-end${oleW44WallGlsl()}`).replace('#include <lights_fragment_end>',()=>`#include <lights_fragment_end>${OLE_W44_SOOT_GLSL}`);
}
/** The gable wall's material, after addWallW42 (waverley-station.ts). */
export function addWallW44(material:THREE.MeshLambertMaterial):void{
 const before=material.onBeforeCompile,key=material.customProgramCacheKey();
 material.onBeforeCompile=(shader,renderer)=>{before.call(material,shader,renderer);shader.fragmentShader=oleW44WallInsert(shader.fragmentShader);};
 material.customProgramCacheKey=()=>key+'-waverley-ole-w44';
}
