// Wave 45 Balmoral carving and corner cap (F1, F6; both frontage baselines 6e336ca8 s1/s2): the street fronts' window pediments read as
// pediments at native size (R-wv2-a2: a pale raking cornice over a shadowed tympanum, triangular and segmental heads alternating), and the
// North Bridge corner turret's cap in stone, not a dark slate onion (R-wv2-a2: a stone turret cap).
import type {Batch,Rgb,V3} from './materials.ts';

type P2=readonly [number,number];

/** The window pediments (both baselines, wv-balmoral-east-end x 300-940 y 420-650: "the surrounds are still plain inset frames; R-wv2-a2
 *  shows pediments"). Wave 13's heads (0.75 m deep slabs) were one stone with the wall, so from the street below, where their dark tops are
 *  hidden, a head read only as a flat cap over its soffit. Now each head's front is a raking cornice `border` m wide (measured square to
 *  each raking edge; the base edge is the shelf's) in the pale dressing over a tympanum in `tympanum`, so the triangle or arc reads by
 *  its outline. At the east end's ~8 px/m the border holds ~2.5-3 px (the bead limit), the tympanum 5-6 px tall. The slab's back face,
 *  flat on the wall and never seen, is not drawn, so a pediment costs only a few triangles more.
 *  `alternate`: R-wv2-a2's main-floor heads alternate triangular and segmental from window to window; on every other bay the first floor
 *  takes the segmental head and the second floor the triangular one. `seg1` the first floor's segment [half width, shoulder rise, crown
 *  rise] and `tri2` the second floor's triangle [half width, rise], each sized to stand over the facade tile's painted head behind it
 *  (the tile's triangle peaks 1.06 m and its segment 0.82 m over the opening). ASSUMED sizes and tone, read off R-wv2-a2. */
export const BALMORAL_W45_PEDIMENT={border:.32,tympanum:0x5c4f40,alternate:true,seg1:[1.45,.52,.8] as const,tri2:[1.35,.85] as const} as const;

/** The pediments' outlines [across, y] over `y0` (world): wave 13's triangle and segment and BALMORAL_W45_PEDIMENT's swapped pair. */
export function pedimentOutlinesW45(sx:number,P:number,swap:boolean):{first:[number,number][];second:[number,number][]}{
 const S=BALMORAL_W45_PEDIMENT,y1=P+12.0,y2=P+15.62;
 const tri=(hw:number,rise:number,y:number):[number,number][]=>[[-hw*sx,y],[hw*sx,y],[0,y+rise]];
 const seg=(hw:number,sh:number,crown:number,y:number):[number,number][]=>[[-hw*sx,y],[hw*sx,y],[hw*sx*.7037,y+sh],[0,y+crown],[-hw*sx*.7037,y+sh]];
 return swap?{first:seg(S.seg1[0],S.seg1[1],S.seg1[2],y1),second:tri(S.tri2[0],S.tri2[1],y2)}:{first:tri(1.45,.8,y1),second:seg(1.35,.48,.73,y2)};
}

/** The inner outline of `outline` (counter-clockwise, [across, y], its first edge the base): every edge but the base moved `border` in. */
export function pedimentInnerW45(outline:readonly P2[],border:number):[number,number][]{
 const n=outline.length,lines=outline.map((p,i)=>{const q=outline[(i+1)%n]!,l=Math.hypot(q[0]-p[0],q[1]-p[1]),d=[(q[0]-p[0])/l,(q[1]-p[1])/l] as const,off=i===0?0:border;
  return {p:[p[0]-d[1]*off,p[1]+d[0]*off] as const,d};});
 return outline.map((_,i)=>{const a=lines[(i+n-1)%n]!,b=lines[i]!,den=a.d[0]*b.d[1]-a.d[1]*b.d[0],t=((b.p[0]-a.p[0])*b.d[1]-(b.p[1]-a.p[1])*b.d[0])/den;
  return [a.p[0]+a.d[0]*t,a.p[1]+a.d[1]*t];});
}

/** wave 13's slab (waverley-frontage-mesh.ts slab) for a pediment, its front split into the raking cornice (`border` colour) and the
 *  tympanum (`tympanum` colour), with no back face: `origin` the front plane at across 0, `across` and `out` as slab's. */
export function pedimentW45(b:Batch,outline:readonly P2[],origin:V3,across:V3,out:V3,depth:number,c:{border:Rgb;tympanum:Rgb;edge:Rgb}):void{
 const at=(p:P2,back:number):V3=>[origin[0]+across[0]*p[0]-out[0]*back,p[1],origin[2]+across[2]*p[0]-out[2]*back];
 const inner=pedimentInnerW45(outline,BALMORAL_W45_PEDIMENT.border),n=outline.length;
 for(let i=1;i+1<n;i++)b.poly([at(inner[0]!,0),at(inner[i]!,0),at(inner[i+1]!,0)],undefined,{normal:out,color:c.tympanum});
 for(let i=1;i<n;i++){const j=(i+1)%n;b.poly([at(outline[i]!,0),at(outline[j]!,0),at(inner[j]!,0),at(inner[i]!,0)],undefined,{normal:out,color:c.border});}
 for(let i=0;i<n;i++){const p=outline[i]!,q=outline[(i+1)%n]!,dx=q[0]-p[0],dy=q[1]-p[1],l=Math.hypot(dx,dy);if(l<1e-6)continue;
  const nx=dy/l,ny=-dx/l,len=Math.hypot(across[0]*nx,ny,across[2]*nx);
  b.poly([at(p,0),at(q,0),at(q,depth),at(p,depth)],undefined,{normal:[across[0]*nx/len,ny/len,across[2]*nx/len],color:c.edge});}
}

/** The painted pediments over every street window (both baselines, east end x 300-940 y 420-650: "plain inset frames"; R-wv2-a2): wave
 *  13's relief heads stand only where a whole bay fits on an OSM edge, a few windows of the east end, so the rest carry only the facade
 *  tile's heads, a pale shape on the pale wall under wave 44's cornice shadow band, which read as flat caps. By day, in the facade
 *  program on the street fronts, over each first- (`rows[0]`) and second-floor (`rows[1]`) window ([head, half width, rise] m over
 *  the street; the base `base` m over the head, on the tile's dark head bar): the tile's painted head (`tile`: [half width, rise] over
 *  its base 0.32 m over the head, a triangle on the first floor and a parabolic segment on the second) taken back to the walling
 *  (`wall`, STONE over LIGHT, linear), then a triangular or segmental pediment drawn, alternating bay by bay as the relief heads do
 *  (BALMORAL_W45_PEDIMENT.alternate): a raking cornice `border` m deep (measured down) in the dressing (`dress`, linear, over the stone),
 *  a shadow line `shadow` m under it at `dark`, the tympanum at `tym`, and wave 44's band shade (BALMORAL_W44_TONE.bands) lifted inside
 *  the pediment, as the pediment stands proud of it. ASSUMED, read off R-wv2-a2; `wall` (#ae9a7c over #c4b294) and `dress` (#c0ad8f over
 *  #ae9a7c, lifted 1.1) from the tile's colours. Pass 3 (the p2 capture: the shapes read at 4x, faintly at native): the cornice
 *  lifted 1.23 over the dressing (was 1.1), the line 0.45 (0.5) and the tympanum 0.62 (0.72). */
export const BALMORAL_W45_PAINT={rows:[[11.8,1.25,.64],[15.45,1.15,.68]] as readonly (readonly [number,number,number])[],base:.3,
 tile:[[1.25,.74],[1.15,.495]] as readonly (readonly [number,number])[],wall:[.77,.73,.68] as const,dress:[1.52,1.59,1.68] as const,
 border:.2,shadow:.1,dark:.45,tym:.62} as const;

/** BALMORAL_W45_PAINT as GLSL for the day facade program, after balmoralToneW44: `gate` a GLSL float; `band` wave 44's band shade
 *  [heights, depth, k]. Needs vMapUv, vNormal, viewMatrix, hemisphereLights, balmoral42Own and fwidth. */
export function balmoralPedimentW45(gate:string,o:{below:number;cornice:number;bay:number;band:{at:readonly number[];h:number;k:number}}):string{
 const T=BALMORAL_W45_PAINT,f=(v:number)=>v.toFixed(4),v3=(c:readonly number[])=>`vec3(${c.map(v=>v.toFixed(5)).join(',')})`;
 const alt=BALMORAL_W45_PEDIMENT.alternate?'(floor(vMapUv.x)-2.0*floor(0.5*floor(vMapUv.x)))':'0.0';
 return `
// balmoral-pediment-45-begin
#if NUM_HEMI_LIGHTS > 0
#ifdef USE_MAP
 {
  float pDay = smoothstep(0.3,0.45,dot(hemisphereLights[0].skyColor,vec3(0.2126,0.7152,0.0722)))*(${gate});
  vec3 pN = normalize((vec4(vNormal,0.0)*viewMatrix).xyz);
  float pOn = pDay*max(smoothstep(0.45,0.8,-pN.z),smoothstep(0.45,0.8,pN.x))*(1.0-smoothstep(0.02,0.1,abs(pN.y)))*(1.0-balmoral42Own);
  float pY = vMapUv.y*${f(o.below+o.cornice)}-${f(o.below)};
  float pX = (fract(vMapUv.x)-0.5)*${f(o.bay)};
  float pPy = max(fwidth(vMapUv.y)*${f(o.below+o.cornice)},0.001);
  float pPu = max(fwidth(vMapUv.x)*${f(o.bay)},0.001);
  float pOdd = ${alt};
  float pTex = 0.0;
  float pB = 0.0;
  float pS = 0.0;
  float pT = 0.0;
  float pIn = 0.0;
  float pt = 0.0;
  float ps = 0.0;
  float pTop = 0.0;
  float pBelow = 0.0;
  float pI = 0.0;${T.rows.map(([head,hw,rise],r)=>{const [tw,tr]=T.tile[r]!,yb=head+T.base,y0=head+.32;
  return `
  // row ${r+1}: the tile's ${r?'segment':'triangle'} back to the wall, then this bay's ${r?'segment (triangle on odd bays)':'triangle (segment on odd bays)'}
  pt = ${r?`${f(tr)}*(1.0-(pX/${f(tw)})*(pX/${f(tw)}))`:`${f(tr)}*(1.0-abs(pX)/${f(tw)})`};
  pTex = max(pTex,clamp((${f(y0)}+pt-pY)/pPy+0.5,0.0,1.0)*clamp((pY-${f(y0-.02)})/pPy+0.5,0.0,1.0)*clamp((${f(tw)}-abs(pX))/pPu+0.5,0.0,1.0));
  ps = ${r?'1.0-pOdd':'pOdd'};
  pTop = ${f(yb)}+${f(rise)}*mix(1.0-abs(pX)/${f(hw)},1.0-(pX/${f(hw)})*(pX/${f(hw)}),ps);
  pBelow = pTop-pY;
  pI = clamp(pBelow/pPy+0.5,0.0,1.0)*clamp((pY-${f(yb)})/pPy+0.5,0.0,1.0)*clamp((${f(hw)}-abs(pX))/pPu+0.5,0.0,1.0);
  pIn = max(pIn,pI);
  pB = max(pB,pI*(1.0-clamp((pBelow-${f(T.border)})/pPy+0.5,0.0,1.0)));
  pS = max(pS,pI*clamp((pBelow-${f(T.border)})/pPy+0.5,0.0,1.0)*(1.0-clamp((pBelow-${f(T.border+T.shadow)})/pPy+0.5,0.0,1.0)));
  pT = max(pT,pI*clamp((pBelow-${f(T.border+T.shadow)})/pPy+0.5,0.0,1.0));`;}).join('')}
  // wave 44's cornice shadow band, lifted inside the pediment
  float pBand = 0.0;${o.band.at.map(y=>`
  pBand = max(pBand,clamp((pY-${f(y-o.band.h)})/pPy+0.5,0.0,1.0)*clamp((${f(y)}-pY)/pPy+0.5,0.0,1.0));`).join('')}
  vec3 pK = mix(vec3(1.0),${v3(T.wall)},pTex);
  pK *= mix(1.0,1.0/(1.0-pBand*${f(1-o.band.k)}),pIn);
  pK *= mix(vec3(1.0),${v3(T.dress)},pB)*mix(1.0,${f(T.dark)},pS)*mix(1.0,${f(T.tym)},pT);
  diffuseColor.rgb *= mix(vec3(1.0),pK,pOn);
 }
#endif
#endif
// balmoral-pediment-45-end`;
}
