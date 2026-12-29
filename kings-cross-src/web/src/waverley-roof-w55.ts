// Wave 55, station roof seen from above (S1; owner rulings of 2026-12-29: the glazed walkway comes out, a second gable row is built, and
// the photo wins over older look tests on the roof glass). One piece of outline and two day shader blocks, no draw:
//  - waverleyW55Verge: the bare ground the walkway hid, surfaced.
//  - waverleyW55Slot: the south ramp's open slot carried on east, so the roof north of it ends in a second row of full gables (R-wv1-a2).
//  - w55GlassChunk: by day, the glass as R-wv1-a: raised metal bars over greenish glass, darker cross-bars, a sky sheen by the eye's angle.
//  - w55StripChunk: by day, on the strips and rails, the far rows pale with a dark line at each ridge, the near vent plain pale metal.
import type {Pt} from '../../core/geo.ts';
import type {Terrain} from '../../core/terrain.ts';
import {Batch} from './materials.ts';
import {SOUTH_WALL_PAVING} from './waverley-south-wall.ts';
import {WAVERLEY_ROOF_BANDS,WAVERLEY_ROOF_PROFILE,WAVERLEY_ROOF_STRIP_LIFT,WAVERLEY_W39_GLASS} from './waverley-roof.ts';
import {WAVERLEY_W40_GLASS} from './waverley-roof-w40.ts';

const f=(v:number)=>v.toFixed(4);
const rgb=(c:readonly number[])=>`vec3(${c.map(f).join(',')})`;

/** The slot's end carried on from OSM's (the edge `from`-`to`, relation/240040) to plan x 71.8, just short of the furrow at 72 (so that bay's trusses and gutter girder stay whole): R-wv1-a2 (form only) shows a second
 *  row of pale gables facing south across an open slot, its near end beside the fourth gable of the front row from North Bridge. `ring` is
 *  the new corners in the outline's order: the south side runs on along OSM's own line; the north side stands 0.5-1.2 m south of the concourse
 *  unit (way/70084903), so the unit stays roofed. ASSUMED extent. */
export const WAVERLEY_W55_SLOT={from:[23.8,23.7] as Pt,mid:[22.1,17.5] as Pt,to:[20.5,12.1] as Pt,ring:[[71.8,10.2],[71.8,1.6],[21.27,14.7]] as Pt[]} as const;
/** The outline with the slot carried on; unchanged where OSM's three end corners are not found in order (a test fixture). */
/** Steel at the slot (pass 2; the p1 score: purlins, rails and a truss ended in mid-air at the new gables, nothing under them, and the road went
 *  unlit). `sides`: plan lines of the roof's two edges, from plan x `x[0]` to `x[1]`, `into` the z direction the roof lies in; along each, in every
 *  bay, a verge truss `inset` m in (waverley-station-structure.ts), which the purlins and braces run out to, and a lattice edge girder under the
 *  gables. `columns` on the north side at the furrows (the south side is 1.6 m from a track: no room), `lamps` over the road on brackets `arm` m
 *  long at mid bay, at the platforms' lamp height. ASSUMED. */
export const WAVERLEY_W55_STEEL={sides:[
 {a:WAVERLEY_W55_SLOT.ring[2]!,b:WAVERLEY_W55_SLOT.ring[1]!,x:[21.27,71.8] as const,bays:[24,36,48,60],into:-1},
 {a:WAVERLEY_W55_SLOT.from,b:WAVERLEY_W55_SLOT.ring[0]!,x:[23.8,71.8] as const,bays:[12,24,36,48,60],into:1}] as const,
 inset:.2,girderTop:7.9,reach:7,columns:[24,36,48,60,71.8],lamps:[30,42,54,66],arm:1.2} as const;
export const w55EdgeZ=(s:{a:Pt;b:Pt},x:number):number=>s.a[1]+(s.b[1]-s.a[1])*(x-s.a[0])/(s.b[0]-s.a[0]);
/** Whether an outline has the slot (a test fixture has none). */
export const w55HasSlot=(ring:readonly Pt[]):boolean=>WAVERLEY_W55_SLOT.ring.every(q=>ring.some(p=>Math.hypot(p[0]-q[0],p[1]-q[1])<.01));
/** The road lamps' plan points. */
export const waverleyW55Lamps=(ring:readonly Pt[]):Pt[]=>w55HasSlot(ring)?WAVERLEY_W55_STEEL.lamps.map((x):Pt=>[x,w55EdgeZ(WAVERLEY_W55_STEEL.sides[0],x)+WAVERLEY_W55_STEEL.arm]):[];
export function waverleyW55Slot(ring:Pt[]):Pt[]{
 const S=WAVERLEY_W55_SLOT,near=(p:Pt|undefined,q:Pt)=>!!p&&Math.hypot(p[0]-q[0],p[1]-q[1])<.2;
 const i=ring.findIndex((p,k)=>near(p,S.from)&&near(ring[k+1],S.mid)&&near(ring[k+2],S.to));
 return i<0?ring:[...ring.slice(0,i+1),...S.ring.map(p=>[...p] as Pt),...ring.slice(i+2)];
}

/** R-wv1-a, MEASURED in memory (never saved), under a sky of p50 206: the near glazing x 600-800 y 830-900 p25/p50/p75 91/113/123, rgb
 *  107,115,117 at the median (greenish: green over red), its bars to 140-164; the far glazing x 1100-1500 y 600-700 p50/p90 161/231. So
 *  the panes run ~.5 of the sky near and rise past ~.8 at a glance. Displayed colours, ratios to the capture's own sky (172):
 *  - `pane` seen square on to `sheen` at a glance, along `gain` x (1 - N.V)^`power` (the sky's reflection); a slope facing away from the
 *    eye's side of the sky keeps the same law, so each fold's two faces differ by their own angle;
 *  - `bar`: one every `period` m along the ridge (the cassettes' 0.6 m module), `width` m wide and standing `height` m: the lit cap `top`,
 *    pushed away from the eye by the bar's height, and between it and its foot the bar's side, `side`, hiding the glass behind it, so
 *    seen along the ridge the bars close up as in the photo. The cap is never under `minPx` px while a period is resolved;
 *  - `cross`: a darker rail `width` m wide at `at` m below the ridge (plan), under the bars.
 *  - `sun`: a broad lobe on the sun's half vector (wv-north-bridge-west's near slope; none in the official view, N.H ~.77 there).
 *  Every line is box-filtered over the pixel and eased to its own mean where a period spans under `px[1]` px (all by `px[0]`), so nothing
 *  aliases. ASSUMED sizes, read off the photo. */
export const WAVERLEY_W55_GLASS={pane:[.33,.362,.36] as const,sheen:[.67,.70,.705] as const,gain:1.7,power:2.2,
 bar:{period:.6,width:.075,height:.075,maxSide:.3,minPx:1.1,top:[.77,.775,.76] as const,side:[.34,.352,.355] as const,graze:[.44,.45,.455] as const,px:[2.2,3.4] as const},
 cross:{at:[1.95,3.35] as const,width:.13,tone:[.2,.205,.21] as const},sun:{gain:.85,power:90},far:[260,360] as const,level:[-1,0] as const,glare:[.9,.97] as const} as const;
/** On the mapped roofs' displayed colour after the haze, last of all: replaces waves 38-45's look wherever an eye over the glass sees it. */
export function w55GlassChunk():string{
 const G=WAVERLEY_W55_GLASS,B=G.bar,C=G.cross,P=WAVERLEY_ROOF_PROFILE;
 return `// waverley-roof-w55-glass-begin
#ifdef USE_MAP
{
  vec3 w55V = (vec4(vViewPosition,0.0)*viewMatrix).xyz; // the fragment to the eye, world
  vec3 w55N = normalize((vec4(normalize(normal),0.0)*viewMatrix).xyz);
  float w55D = length(w55V);
  vec3 w55E = w55V/max(w55D,1e-3);
  float w55C = clamp(dot(w55N,w55E),0.05,1.0);
  float w55Gate = smoothstep(${f(G.level[0])},${f(G.level[1])},w55V.y)*(1.0-smoothstep(${f(G.far[0])},${f(G.far[1])},w55D))*WAVERLEY_SHEEN_DAY;
  vec2 w55P = (cameraPosition-w55V).xz;
  vec3 w55K = mix(${rgb(G.pane)},${rgb(G.sheen)},clamp(${f(G.gain)}*pow(1.0-w55C,${f(G.power)}),0.0,1.0));
  // the cross-bars, by distance below the ridge
  float w55Fx = max(fwidth(w55P.x),1e-4);
  float w55R = abs(fract((w55P.x-${f(P.phase)})/${f(P.pitch)})*${f(P.pitch)}-${f(P.pitch/2)});
  float w55X = min(abs(w55R-${f(C.at[0])}),abs(w55R-${f(C.at[1])}));
  w55X = clamp((${f(C.width/2)}+0.5*w55Fx-w55X)/w55Fx,0.0,min(1.0,${f(C.width)}/w55Fx));
  // the raised bars: u runs away from the eye, so each bar shows its near side, then its cap
  float w55S = min(${f(B.height)}*abs(w55E.z)/w55C,${f(B.maxSide)})/${f(B.period)};
  float w55Fw = max(fwidth(w55P.y),1e-5)/${f(B.period)};
  float w55W = min(max(${f(B.width/B.period)},${f(B.minPx)}*w55Fw),0.3);
  float w55U = w55P.y*(w55E.z > 0.0 ? -1.0 : 1.0)/${f(B.period)}+0.5*w55W; // the cap centred on its line, so the bars meet where the side flips
  float w55Res = 1.0-smoothstep(${f(1/B.px[1])},${f(1/B.px[0])},w55Fw);
  float w55Side = mix(w55S,waverleyRoofBarFw(w55U,w55S,w55Fw),w55Res);
  float w55Cap = mix(w55W,waverleyRoofBarFw(w55U-w55S,w55W,w55Fw),w55Res);
  w55K = mix(w55K,mix(${rgb(B.side)},${rgb(B.graze)},smoothstep(0.1,0.4,w55S)),clamp(w55Side,0.0,1.0));
  w55K = mix(w55K,${rgb(C.tone)},w55X*0.85); // over the bars' sides, so each runs on as one rail under the caps
  w55K = mix(w55K,${rgb(B.top)},clamp(w55Cap,0.0,1.0));
  // the sun's own sheen where the glass mirrors it (R-wv1-a's bright slope), over glass and metal alike
#if NUM_DIR_LIGHTS > 0
  w55K += ${f(G.sun.gain)}*pow(max(dot(normalize(normal),normalize(directionalLights[0].direction+normalize(vViewPosition))),0.0),${f(G.sun.power)})*(vec3(1.0)-w55K);
#endif
  // the glare's core keeps its level
  float w55L = dot(gl_FragColor.rgb,vec3(0.2126,0.7152,0.0722));
  gl_FragColor.rgb = mix(gl_FragColor.rgb,w55K,w55Gate*(1.0-smoothstep(${f(G.glare[0])},${f(G.glare[1])},w55L)));
}
#endif
// waverley-roof-w55-glass-end`;
}

/** The strips and rails by day, after the haze. Far rows (both b6eca342 station baselines: "the far rows collapse into thin grey noise /
 *  merge into dark streaks, x 450-1250 y 385-445; a3 keeps each ridge distinct and pale"; MEASURED there p10/p50/p90 56/111/181; R-wv1-a3's
 *  far slopes x 300-600 y 600-680 125/158/190 under a sky of 232): past `far` m, looking west over the roof, the slope's strips take the far
 *  glass's pale `slope`, the ridge's first `capAt` m a pale `cap` over a `line` out to the vent's edge, and the thin rails that run along the
 *  ridges, under a pixel there, melt into the slope. Near the crest's own height (`eye`, as WAVERLEY_W42_VENT: wv-waverley-bridge-east,
 *  "a black-and-white zebra band") the vent takes the glass's own law and raised bars (WAVERLEY_W55_GLASS), so nothing changes at its foot. Pass 2: the far slopes
 *  carry a darker standing `seam` on the bars' module, eased to its mean where it is not resolved. ASSUMED tones, against those ratios. */
export const WAVERLEY_W55_STRIP={far:[50,75] as const,slope:[.565,.59,.595] as const,cap:[.76,.765,.755] as const,line:[.34,.35,.36] as const,capAt:.22,
 seam:{width:.14,tone:.8},eye:[[-1.6,-.8],[.4,.9]] as const} as const;
export function w55StripChunk():string{
 const S=WAVERLEY_W55_STRIP,F=WAVERLEY_W40_GLASS,W=WAVERLEY_W39_GLASS.west,P=WAVERLEY_ROOF_PROFILE,ridge=WAVERLEY_ROOF_BANDS.ridge,G=WAVERLEY_W55_GLASS,B=G.bar;
 const F1=(v:string,w:string)=>`(floor(${v})*(${w})+min(fract(${v}),${w}))`,bar=(u:string,w:string)=>`clamp((${F1(`(${u}+0.5*w55Fw)`,w)}-${F1(`(${u}-0.5*w55Fw)`,w)})/w55Fw,0.0,1.0)`; // a bar's filtered cover, as waverleyRoofBarFw
 return `// waverley-roof-w55-strips-begin
{
  vec3 w55V = (vec4(vViewPosition,0.0)*viewMatrix).xyz;
  vec3 w55N = abs((vec4(normalize(normal),0.0)*viewMatrix).xyz);
  float w55D = length(w55V);
  float w55R = abs(fract((vRoofGrateX-${f(P.phase)})/${f(P.pitch)})*${f(P.pitch)}-${f(P.pitch/2)}); // plan distance from the ridge
  float w55Slope = smoothstep(0.1,0.2,w55N.x)*smoothstep(0.4,0.6,w55N.y);
  float w55Rail = smoothstep(0.8,0.95,w55N.x);
  float w55Far = smoothstep(${f(S.far[0])},${f(S.far[1])},w55D)*(1.0-smoothstep(${f(F.farEnd[0])},${f(F.farEnd[1])},w55D))
    *smoothstep(${f(W[0])},${f(W[1])},normalize(w55V).x)*smoothstep(${f(F.above[0])},${f(F.above[1])},w55V.y)*(WAVERLEY_W39_STRIP_DAY);
  float w55Fw = max(fwidth(vRoofGrateZ),1e-5)/${f(B.period)};
  float w55Res = 1.0-smoothstep(${f(1/B.px[1])},${f(1/B.px[0])},w55Fw);
  float w55Seam = mix(${f(S.seam.width/B.period)},${bar(`vRoofGrateZ/${f(B.period)}`,f(S.seam.width/B.period))},w55Res);
  vec3 w55K = w55R < ${f(S.capAt)} ? ${rgb(S.cap)} : (w55R < ${f(ridge)} ? ${rgb(S.line)} : ${rgb(S.slope)}*mix(1.0,${f(S.seam.tone)},w55Seam));
  gl_FragColor.rgb = mix(gl_FragColor.rgb,mix(w55K,${rgb(S.slope)},w55Rail),w55Far*max(w55Slope,w55Rail));
  float w55Eye = cameraPosition.y-${f(P.gutter+P.rise)};
  float w55Near = smoothstep(${f(S.eye[0][0])},${f(S.eye[0][1])},w55Eye)*(1.0-smoothstep(${f(S.eye[1][0])},${f(S.eye[1][1])},w55Eye))
    *w55Slope*step(w55R,${f(ridge+.001)})*step(0.12,w55R)*(WAVERLEY_W39_STRIP_DAY);
  vec3 w55E = w55V/max(w55D,1e-3);
  float w55C = clamp(dot(normalize((vec4(normalize(normal),0.0)*viewMatrix).xyz),w55E),0.05,1.0);
  vec3 w55G = mix(${rgb(G.pane)},${rgb(G.sheen)},clamp(${f(G.gain)}*pow(1.0-w55C,${f(G.power)}),0.0,1.0));
  float w55S = min(${f(B.height)}*abs(w55E.z)/w55C,${f(B.maxSide)})/${f(B.period)};
  float w55W = min(max(${f(B.width/B.period)},${f(B.minPx)}*w55Fw),0.3);
  // read on the glass's plane under the strip along the sight line, so the bars run through
  float w55U = (vRoofGrateZ-w55E.z*w55N.y*${f(WAVERLEY_ROOF_STRIP_LIFT)}/w55C)*(w55E.z > 0.0 ? -1.0 : 1.0)/${f(B.period)}+0.5*w55W;
  float w55Side = mix(w55S,${bar('w55U','w55S')},w55Res);
  float w55Cap = mix(w55W,${bar('w55U-w55S','w55W')},w55Res);
  w55G = mix(w55G,mix(${rgb(B.side)},${rgb(B.graze)},smoothstep(0.1,0.4,w55S)),clamp(w55Side,0.0,1.0));
  w55G = mix(w55G,${rgb(B.top)},clamp(w55Cap,0.0,1.0));
  gl_FragColor.rgb = mix(gl_FragColor.rgb,w55G,w55Near);
}
// waverley-roof-w55-strips-end`;
}

/** The ground the enclosed span used to hide from North Bridge, bare terrain between the southmost track and the Market Street buildings
 *  (wv-roof-from-north-bridge x 0-350 y 420-690): surfaced dark, as R-wv1-a2 shows it. Draped `lift[0]` m over the drawn ground beside the
 *  track and `lift[1]` from the next piece on (over the city's ground cover, .22 m up: MEASURED by raycast), from x `x[0]` to
 *  `x[1]`, from `clear` m south of the track to `reach` m on, in `step` m pieces; joins the south wall's paving (same colour, no draw).
 *  ASSUMED extent and tone. */
export const WAVERLEY_W55_VERGE={x:[-44,92] as const,clear:2.4,reach:20,step:4,lift:[.07,.27] as const} as const;
export function waverleyW55Verge(ground:Pick<Terrain,'heightAt'>,tracks:readonly (readonly [Pt,Pt])[]):Batch{
 const V=WAVERLEY_W55_VERGE,b=new Batch({colored:true,uv:false}),color=[...SOUTH_WALL_PAVING] as [number,number,number];
 const south=(x:number)=>Math.max(...tracks.filter(([p,q])=>(p[0]-x)*(q[0]-x)<=0&&p[0]!==q[0]).map(([p,q])=>p[1]+(q[1]-p[1])*(x-p[0])/(q[0]-p[0])))+V.clear;
 const at=(x:number,k:number):[number,number,number]=>{const z=south(x)+k*V.step;return [x,ground.heightAt(x,z)+V.lift[k?1:0],z];};
 for(let x=V.x[0];x<V.x[1];x+=V.step){if(!Number.isFinite(south(x))||!Number.isFinite(south(x+V.step)))continue;
  for(let k=0;k*V.step<V.reach;k++)b.poly([at(x,k),at(x+V.step,k),at(x+V.step,k+1),at(x,k+1)],undefined,{facing:[0,1,0],color});}
 return b;
}
