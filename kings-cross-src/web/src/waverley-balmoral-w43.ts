// Wave 43 Balmoral body and stone (F1, F6; both frontage baselines 38ed197f s1/s2): from the Mound the south side elevation stands out in
// canted bays (R-wv2-b), the street fronts' window heads cast their shadow (R-wv2-a2), the North Bridge corner turret takes a slimmer pointed
// cap (R-wv2-a2), the Mound face a honey-buff and the street fronts a red-brown by whole-face tone (R-wv2-b, R-wv2-a2, R-wv2-a), and the
// east end's door hoods and pediments the wall's own sandstone hue.
import type {Batch,Rgb,V3} from './materials.ts';
import type {southEdgeW41} from './waverley-hotel-w41.ts';
import {BALMORAL_W41} from './waverley-hotel-w41.ts';
import {BALMORAL_W34} from './waverley-frontage-tone.ts';

const f=(v:number)=>v.toFixed(4),v3=(c:readonly number[])=>`vec3(${c.map(v=>v.toFixed(5)).join(',')})`;
const unit=(v:V3):V3=>{const l=Math.hypot(v[0],v[1],v[2]);return [v[0]/l,v[1]/l,v[2]/l];};

/** The south side elevation's bays (both baselines, Mound x 425-530 y 190-425: "near-flat stripes of windows"; R-wv2-b: projecting bays
 *  with relief and shadow). Wave 41 parted the face into bays in shading only, with a 0.6 m cheek at each bay's west end; here each of
 *  wave 41's projecting bays (BALMORAL_W41.south: `pav` bays of every `period` from `u0` along the body's long south edge) is a canted bay
 *  `d` m proud (the outline test's 1.45 m reach, as the Mound face's canted bays) on 45-degree splays, from the balcony (`foot` m over the
 *  street) to the main cornice: its front and splays the facade tile at its own scale (two windows on the front, a window column on each
 *  splay, as the Mound's bays), a corbelled foot, the sill courses and a deep cap band round its plan, so the stripes break forward at each
 *  bay. From the Mound (about 64 degrees off the face) the west splay is seen near face-on, so each bay reads as a lit glazed splay and a
 *  front, the recess behind it hidden, as R-wv2-b's. Replaces wave 41's cheek fins (they stood out of the new splays' feet). ASSUMED sizes,
 *  read off R-wv2-b. Pass 2 (the p1 LAND score: the bay tops cut the dark cornice frieze into grey stubs, Mound x 425-530 y 210-240, and
 *  after dark the caps read a cool grey-lilac): each bay stops `under` m below the main cornice, under the frieze (cornice - 1.6), its cap
 *  band and shade band under that, so the frieze and its consoles run on unbroken over the bays and the caps sit in the warm flood with
 *  the sill courses. */
export const BALMORAL_W43_SOUTH={d:1.4,foot:8.5,courses:[12.78,16.48,20.08] as readonly number[],course:{h:.5,g:.12},under:1.7,cap:{g:.32,h:[.35,0] as const},shade:{g:.06,h:[.6,.35] as const},corbel:[[0,.3],[.45,.6]] as readonly (readonly [number,number])[]} as const;

/** The centres (s m along the south edge from its start `a`) and half widths (m) of BALMORAL_W43_SOUTH's bays: wave 41's projecting bays
 *  whole on the edge, 0.3 m clear of its ends. */
export function southBaysW43(south:ReturnType<typeof southEdgeW41>,bay:number):{s:number;w:number}[]{
 const S=BALMORAL_W41.south,out:{s:number;w:number}[]=[];
 for(let u=S.u0;(u+S.pav-south.u)*bay<=south.len-.5;u+=S.period){const s0=(u-south.u)*bay,s1=(u+S.pav-south.u)*bay;if(s0<.3)continue;out.push({s:(s0+s1)/2,w:(s1-s0)/2});}
 return out;
}

/** Draws BALMORAL_W43_SOUTH's bays: front and splays into `facade` (u in bay units at the wall's own run, v by `v`), the rest into `paint`.
 *  Returns the bays drawn. */
export function southBaysDrawW43(b:{facade:Batch;paint:Batch},south:ReturnType<typeof southEdgeW41>,o:{P:number;bay:number;top:number;v:(y:number)=>number;stone:Rgb;cornice:Rgb;shade:Rgb}):number{
 const B=BALMORAL_W43_SOUTH,{a,d}=south,n:V3=[d[1],0,-d[0]],along:V3=[d[0],0,d[1]],bays=southBaysW43(south,o.bay);
 for(const {s,w} of bays){
  const wf=w-B.d,y0=o.P+B.foot,y3=o.top-B.under,uc=south.u+s/o.bay,uw=wf/o.bay,us=Math.hypot(B.d,B.d)/2/o.bay;
  const pt=(x:number,off:number,y:number):V3=>[a[0]+d[0]*(s+x)+n[0]*off,y,a[1]+d[1]*(s+x)+n[2]*off];
  // the front, two windows of the tile; each splay a window column (u 0.5 +/- us round the window to its side)
  b.facade.poly([pt(-wf,B.d,y0),pt(wf,B.d,y0),pt(wf,B.d,y3),pt(-wf,B.d,y3)],[[uc-uw,o.v(y0)],[uc+uw,o.v(y0)],[uc+uw,o.v(y3)],[uc-uw,o.v(y3)]],{normal:n});
  for(const sd of [-1,1]){const q=sd<0?[pt(-w,0,y0),pt(-wf,B.d,y0),pt(-wf,B.d,y3),pt(-w,0,y3)]:[pt(wf,B.d,y0),pt(w,0,y0),pt(w,0,y3),pt(wf,B.d,y3)];
   const uw0=Math.floor(uc+sd*(w-B.d/2)/o.bay)+.5;
   b.facade.poly(q,[[uw0-us,o.v(y0)],[uw0+us,o.v(y0)],[uw0+us,o.v(y3)],[uw0-us,o.v(y3)]],{normal:unit([n[0]+along[0]*sd,0,n[2]+along[2]*sd])});}
  // the floor's soffit and two corbelled courses under it
  const plan=(g:number)=>[pt(-w-g,0,0),pt(-wf-g*.41,B.d+g,0),pt(wf+g*.41,B.d+g,0),pt(w+g,0,0)];
  b.paint.poly(plan(0).map(p=>[p[0],y0,p[2]] as V3).reverse(),undefined,{facing:[0,-1,0],color:o.cornice});
  for(const [k,dy] of B.corbel)b.paint.poly(plan(-k).map(p=>[p[0],y0-dy!,p[2]] as V3).reverse(),undefined,{facing:[0,-1,0],color:k?o.stone:o.cornice});
  // a band round the canted plan, g m proud of its faces, from ya to yb
  const band=(g:number,ya:number,yb:number,colour:Rgb)=>{const q=plan(g);
   b.paint.poly(q.map(p=>[p[0],yb,p[2]] as V3),undefined,{facing:[0,1,0],color:colour});
   b.paint.poly([...q].reverse().map(p=>[p[0],ya,p[2]] as V3),undefined,{facing:[0,-1,0],color:colour});
   for(let i=0;i<3;i++){const p0=q[i]!,p1=q[i+1]!,fN:V3=unit([p1[2]-p0[2],0,-(p1[0]-p0[0])]),on=fN[0]*n[0]+fN[2]*n[2]<0?[-fN[0],0,-fN[2]] as V3:fN;
    b.paint.poly([[p0[0],ya,p0[2]],[p1[0],ya,p1[2]],[p1[0],yb,p1[2]],[p0[0],yb,p0[2]]],undefined,{normal:on,color:colour});}};
  band(B.cap.g,y3-B.cap.h[0],y3-B.cap.h[1],o.cornice);band(B.shade.g,y3-B.shade.h[0],y3-B.shade.h[1],o.shade);
  for(const y of B.courses)band(B.course.g,o.P+y+.22-B.course.h,o.P+y+.22,o.cornice);
 }
 return bays.length;
}

/** The North Bridge corner turret's cap (s1, east end x 395-455 y 260-325: "a dark onion dome"; R-wv2-a2: a slimmer pointed turret cap):
 *  NE_TURRET.cap's [radius, height over the cornice] redrawn on the same heights and point count, its bell 1.7 m (was 2.12 on the 1.9 m
 *  shaft) over a ledge, tapering straight to a long point, so it reads as a slim spire cap over the shaft, not a bulb. Pass 2 (the p1 score: a near-straight cone): a slight
 *  ogee, the bell swelling 0.12 m over its foot to 1.78 m, then a concave sweep to the necking. ASSUMED, read off R-wv2-a2. */
export const NE_CAP_W43=[[2.0,2],[2.0,2.3],[1.66,2.45],[1.78,3.05],[1.68,3.75],[1.36,4.4],[.9,5.0],[.5,5.75],[.27,6.85],[.36,6.95],[.36,7.15],[.15,7.3],[.2,7.5],[.14,7.7],[.04,7.92],[0,8.3]] as readonly (readonly [number,number])[];

/** By day only (compiled into the day facade, paint and tower programs, after balmoralToneW42). ASSUMED values, tuned from captures.
 *  MEASURED on 38ed197f (day, mean sRGB) and in the photos:
 *  - `mound` (pass 6, the p2 LAND score: the last step to the baselines' ~140/125/104 from p6's 134/121/103: linear x1.10/1.075/1.02 more,
 *    p90 177 -> ~185 against the photo's 183): the Mound face x 40-420 y 230-400 126/114/95, hue 36.3; R-wv2-b's same face (x 70-560 y 330-560) 134/121/103, hue 35.2 (the
 *    baselines quote ~140/125/104). Against the Waverley Bridge parapet in each frame the face is 0.78 (capture) and 0.79 (photo); against
 *    the sky 0.58 and 0.65. Aim ~137/124/104 at the same hue: the west faces' stone, facade and paint, not the tower, times `mound`
 *    (linear; sRGB about 1.085/1.085/1.095, p90 167 -> ~181 against the photo's 183, so no highlight bleaches).
 *  - `street`: the north face x 300-940 y 420-700 86/74/65; against each photo's road as neutral the stone's R/G is 1.10 (R-wv2-a) and
 *    1.24-1.50 (R-wv2-a2), R/B 1.20 and 1.33-1.74, where the capture's is 1.12 and 1.21. Aim R/G ~1.20, R/B ~1.33 (relative): the street
 *    fronts' stone times `street` (linear; its luma 0.998; sRGB R/G x1.06, R/B x1.10, about 89/73/61).
 *  - `paint`: the east end's ground-floor hoods and pediments (BALMORAL_W42_GROUND's pale stone, the wave-42 scorer: "greyer than the
 *    wall") take the street wall's chroma (BALMORAL_W34.hue.street through BALMORAL_W42_TONE.street and `street`) at their own luma.
 *  - `heads`: on the street fronts, under each window head of the four storeys and the mezzanine (BALMORAL_W34.glass.windows) a shadow
 *    `drop` m deep, from `k` of the light at the head easing to none, `wide` m past the opening each side, the head's hood seen from below
 *    (R-wv2-a2: strong shadow under the window heads). Pass 2 (the p1 capture: at k 0.5 the shade read only at 3x): k 0.62. Pass 3 (the
 *    p2 capture: still faint, as the hoods' relief covers the wall over the head and the glass carries wave 34's sky as emission): the
 *    glass's emission under the head shaded alike. Pass 4 (the p3 capture: the shade a 2-3 px line, the 0.42 m band
 *    mostly behind the hoods): full shade `hold` m under the head, easing out to `drop` m, at `k` 0.7. Pass 5 (the p1 LAND score:
 *    it reads only close up): `hold` 0.5 m, `drop` 1.0, `k` 0.78. Pass 6 (the p2 LAND score: a painted gradient over glass and frame,
 *    the same on every window): the shadow each storey's relief head (balmoralBody's reliefHeads: the first and second floors'
 *    pediment shelves 0.8 m proud and 1.45 / 1.35 m to a side, the third floor's hood 0.6 m and 1.15 m, the fourth floor's archivolt,
 *    the mezzanine's plain head) casts, as `rows` [the window's head (m over the street), the head's half width, the shadow's depth
 *    under it, its strength]: a hard-edged band (anti-aliased to a pixel), no gradient, deeper and wider under the deeper heads. Pass 6b (the
 *    p7 capture: mostly over the dark glass, it barely read): each band deeper and stronger (pediments 0.55 m at 0.78).
 *  - `glass` (the p1 LAND score: the south bays' glass pale grey-blue, Mound x 435-525 y 250-360, lighter and cooler than the face's own
 *    windows): on the south bays (facade faces facing south, `reach` m proud of the south edge) the sky in the glass times `k`, warmed
 *    by `tint`. */
export const BALMORAL_W43_TONE={mound:[1.32,1.29,1.255] as const,street:[1.11,.975,.9] as const,heads:{over:.1,rows:[[7.2,.9,.22,.55],[11.8,1.45,.55,.78],[15.45,1.35,.55,.78],[18.8,1.15,.42,.72],[22.2,.95,.28,.6]] as readonly (readonly [number,number,number,number])[]},glass:{k:.7,tint:[1.04,1.0,.86] as const,reach:[.3,1.6] as const}} as const;

/** BALMORAL_W43_TONE as GLSL: `gate` (a GLSL float) the hotel's stone; `kind` the program; `P` the street (world y). Needs vNormal,
 *  viewMatrix, hemisphereLights and diffuseColor; the facade also vMapUv, totalEmissiveRadiance, balmoral42Own and balmoral42Paint
 *  (balmoralGroundW42), and with `south` (southEdgeW41) cameraPosition and vViewPosition. */
export function balmoralToneW43(gate:string,kind:'paint'|'facade'|'tower',o:{below:number;cornice:number;bay:number;south?:{a:readonly number[];d:readonly number[]}}):string{
 const T=BALMORAL_W43_TONE,H=T.heads;
 const lin=(c:readonly number[])=>c.map(v=>Math.pow(v/255,2.2)),st=lin(BALMORAL_W34.hue.street).map((v,i)=>v*[1.13,.955,.92][i]!*T.street[i]!);
 const L=.2126*st[0]!+.7152*st[1]!+.0722*st[2]!,chroma=st.map(v=>v/L);
 return `
// balmoral-tone-43-begin
#if NUM_HEMI_LIGHTS > 0
${kind==='paint'?'#ifdef USE_COLOR':'#ifdef USE_MAP'}
 {
  float zDay = smoothstep(0.3,0.45,dot(hemisphereLights[0].skyColor,vec3(0.2126,0.7152,0.0722)))*(${gate});
  vec3 zN = normalize((vec4(vNormal,0.0)*viewMatrix).xyz);
  vec3 zC = diffuseColor.rgb;
  float zStone = 1.0-smoothstep(0.62,0.70,zC.b/max(zC.r,0.0001));
  float zStreet = max(smoothstep(0.45,0.8,-zN.z),smoothstep(0.45,0.8,zN.x))*(1.0-smoothstep(0.02,0.1,-zN.y));
  vec3 zS = zC*mix(vec3(1.0),${v3(T.street)},zStreet*zStone);${kind==='tower'?'':`
  zS *= mix(vec3(1.0),${v3(T.mound)},smoothstep(0.45,0.8,-zN.x)*(1.0-smoothstep(0.4,0.7,abs(zN.y)))*zStone);`}${kind==='facade'?`
  // the ground floor's redrawn hoods and pediments in the wall's own chroma, at their own luma
  float zL = dot(zS,vec3(0.2126,0.7152,0.0722));
  zS = mix(zS,zL*${v3(chroma)},balmoral42Paint*zStreet);
  // the shadow under each window head on the street fronts
  float zY = vMapUv.y*${f(o.below+o.cornice)}-${f(o.below)};
  float zA = abs((fract(vMapUv.x)-0.5)*${f(o.bay)});
  float zPy = max(fwidth(vMapUv.y)*${f(o.below+o.cornice)},0.001);
  float zPu = max(fwidth(vMapUv.x)*${f(o.bay)},0.001);
  float zH = 0.0;${H.rows.map(([top,hw,band,k])=>`
  zH = max(zH,${f(k)}*clamp((zY-${f(top-band)})/zPy+0.5,0.0,1.0)*step(zY,${f(top+H.over)})*clamp((${f(hw)}-zA)/zPu+0.5,0.0,1.0));`).join('')}
  float zShade = 1.0-zH*zStreet*(1.0-balmoral42Own);
  zS *= zShade;${o.south?`
  // the south bays' glass darker and warmer (BALMORAL_W43_TONE.glass)
  vec3 zW = cameraPosition - vViewPosition*mat3(viewMatrix);
  float zOff = dot(zW.xz-vec2(${f(o.south.a[0]!)},${f(o.south.a[1]!)}),vec2(${f(o.south.d[1]!)},${f(-o.south.d[0]!)}));
  float zBay = smoothstep(0.45,0.8,zN.z)*step(${f(T.glass.reach[0])},zOff)*step(zOff,${f(T.glass.reach[1])})*(1.0-smoothstep(0.4,0.7,abs(zN.y)));
  totalEmissiveRadiance *= mix(vec3(1.0),${f(T.glass.k)}*${v3(T.glass.tint)},zBay*zDay);`:''}
  // pass 3: the sky in the glass (wave 34's emission) under the head shaded too, or the shadow stops at the frame
  totalEmissiveRadiance *= mix(1.0,zShade,zDay);`:''}
  diffuseColor.rgb = mix(diffuseColor.rgb,max(zS,vec3(0.0)),zDay);
 }
#endif
#endif
// balmoral-tone-43-end`;
}
