// Wave 55, lineside (S3, S4; station baselines b6eca342 s1 and s2, both scorers): the caged signals "read as faces: two flat red dots
// over a white bar"; "blank grey-lens signals" and "blank black boxes" on the posts; the Mound ramps "clean wedges with continuous bright
// white and yellow edges and a near-black foot". The owner's ruling of 2026-12-29: where a reference photo and an older look test
// disagree, the photo wins (signal heads, the yellow ramp-edge strips, ramp tone). Generic forms, no Network Rail data.
import * as THREE from 'three';
import type {Pt} from '../../core/geo.ts';
import type {Batch,Rgb,V3} from './materials.ts';

const f=(x:number)=>x.toFixed(4);
const hash=(x:number,z:number,k:number)=>{const s=Math.sin(x*12.9898+z*78.233+k*37.719)*43758.5453;return s-Math.floor(s);};

// ---- 1. The caged heads ----
/** A hood over each lens (R-wv1-b2: two round-topped black hoods standing clear of a narrow housing): a half drum `r` m in radius in `steps`
 *  flats, running through the head and `reach` m past each face, so the head's top is two round humps and not a box. ASSUMED sizes. */
export const WAVERLEY_W55_HOOD={r:.145,steps:6,reach:.1} as const;
export function waverleyW55Hoods(b:Batch,P:(u:number,v:number,y:number)=>V3,o:{lensAt:number;lensY:number;headDepth:number;head:Rgb;solid:[number,number]}):void{
 const H=WAVERLEY_W55_HOOD,v=o.headDepth/2+H.reach,c0=P(0,0,0),uv=[o.solid,o.solid,o.solid,o.solid];
 for(const s of [-1,1])for(let k=0;k<H.steps;k++){
  const a=[k,k+1].map(j=>Math.PI*j/H.steps),m=(a[0]!+a[1]!)/2,q=(t:number,w:number)=>P(s*o.lensAt+H.r*Math.cos(t),w,o.lensY+H.r*Math.sin(t)),n=P(Math.cos(m),0,Math.sin(m));
  b.poly([q(a[0]!,-v),q(a[0]!,v),q(a[1]!,v),q(a[1]!,-v)],uv,{color:o.head,facing:[n[0]-c0[0],n[1]-c0[1],n[2]-c0[2]]});}
}
/** The number plate (R-wv1-b2: a black plate with small white characters and an arrow, not a white bar): `ground` and `ink` linear tones,
 *  the characters easing to `far` of the ink's cover where they pass under a pixel or two (own capture p1: .3 left a grey bar, a mouth again). Block figures only: no signal's number. */
export const WAVERLEY_W55_PLATE={ground:.02,ink:.6,far:.05,glow:.06} as const;
export function waverleyW55PlateGlsl():string{
 const P=WAVERLEY_W55_PLATE;
 return `float waverleyPlateInk = 0.0;
vec2 plateAt = vMapUv, platePx = max(fwidth(vMapUv), vec2(1e-5));
if (vColor.b > 0.6) {
  float cell = (plateAt.x - 0.12) / 0.15, on = step(0.0, cell) * step(cell, 3.0) * step(0.18, plateAt.y) * step(plateAt.y, 0.82);
  vec2 q = vec2(fract(cell), (plateAt.y - 0.18) / 0.64);
  float glyph = step(0.12, q.x) * step(q.x, 0.82) * max(max(step(q.x, 0.3), step(0.64, q.x)), max(step(abs(q.y - 0.5), 0.1), step(0.4, abs(q.y - 0.5))));
  if (floor(cell) == 1.0) glyph *= 1.0 - step(q.x, 0.3) * step(0.6, q.y); // three figures, not three alike
  float arrow = step(0.66, plateAt.x) * step(plateAt.x, 0.88) * step(abs(plateAt.y - 0.5), max(0.08, 0.3 * step(0.78, plateAt.x) * (0.88 - plateAt.x) / 0.1));
  float area = step(0.12, plateAt.x) * step(plateAt.x, 0.88) * step(0.18, plateAt.y) * step(plateAt.y, 0.82);
  waverleyPlateInk = mix(max(on * glyph, arrow), ${f(P.far)} * area, smoothstep(0.02, 0.05, platePx.x));
  diffuseColor = vec4(vec3(mix(${f(P.ground)}, ${f(P.ink)}, waverleyPlateInk)), 1.0);
} // wave 55: a black plate, white characters (WAVERLEY_W55_PLATE)`;
}
/** Inside wave 41's lens branch: the lens quad's corners outside its round hood are cut away, so the drums show against the roof, and the
 *  far face's lens is not seen from behind (own capture p1: a red speck beside the near head). */
export const WAVERLEY_W55_LENS_CUT='if (lensR > 1.04 || !gl_FrontFacing) discard; // wave 55: a round hood, and no far lens seen from behind';

// ---- 2. The heads on posts (signals.ts, Waverley only) ----
/** Geometry in the head's own frame (+z its face), unlit, so its shading is in its vertex colours (linear). A housing with cut corners
 *  and a grey equipment case behind (what the Mound sees), a hood over each of two lens places, a character plate, a dull galvanised post,
 *  and a domed lens. Sizes ASSUMED (schematic heads, OSM positions; the board keeps signals.ts's 0.65 x 1.15 m).
 *  `pull`: after dark the lens's glare is drawn this many metres nearer the eye, over its own hood (own capture p1: the hood cut far glows into rings). */
export const WAVERLEY_W55_HEAD={lensY:[3.72,4.18] as const,hoodR:.215,hoodLip:.028,hoodOut:.26,lens:.19,post:.4,unlit:0x0b0d0f,pull:.4} as const;
export interface DressedHeads {box:THREE.BufferGeometry;post:THREE.BufferGeometry;lens:THREE.BufferGeometry;upper:THREE.BufferGeometry;lampY:number;unlit:number;pull:number}
export function waverleyW55Heads():DressedHeads{
 const H=WAVERLEY_W55_HEAD,make=(build:(tri:(a:V3,b:V3,c:V3,col:Rgb|readonly [Rgb,Rgb,Rgb])=>void)=>void):THREE.BufferGeometry=>{
  const pos:number[]=[],col:number[]=[];build((a,b,c,k)=>{pos.push(...a,...b,...c);const t=typeof k[0]==='number'?[k,k,k] as Rgb[]:k as readonly Rgb[];col.push(...t[0]!,...t[1]!,...t[2]!);});
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setAttribute('color',new THREE.Float32BufferAttribute(col,3));g.computeVertexNormals();return g;};
 const grey=(k:number):Rgb=>[k*.94,k,k*1.03];
 const box=make(tri=>{
  const quad=(a:V3,b:V3,c:V3,d:V3,k:Rgb)=>{tri(a,b,c,k);tri(a,c,d,k);};
  // the housing: an octagon board, z -0.02 to 0.14
  const w=.325,y0=3.225,y1=4.375,t=.15,s=.05,ring:[number,number][]=[[-w+s,y0],[w-s,y0],[w,y0+s],[w,y1-t],[w-t,y1],[-w+t,y1],[-w,y1-t],[-w,y0+s]];
  for(let i=1;i<7;i++){const [a,b,c]=[ring[0]!,ring[i]!,ring[i+1]!];tri([a[0],a[1],.14],[b[0],b[1],.14],[c[0],c[1],.14],grey(.006));tri([a[0],a[1],-.02],[c[0],c[1],-.02],[b[0],b[1],-.02],grey(.006));}
  for(let i=0;i<8;i++){const a=ring[i]!,b=ring[(i+1)%8]!,up=b[0]<a[0]?.06:.022;quad([a[0],a[1],-.02],[b[0],b[1],-.02],[b[0],b[1],.14],[a[0],a[1],.14],grey(up));}
  // the equipment case behind it: a door with a dark seam, near black (the w55 p1 score: grey backs with a pale label
  // floated under the bridge, where OSM's over-track heads have no post, and the label passed for a lit lamp)
  const cw=.215,c0=3.36,c1=4.24,z=-.2;
  quad([cw,c0,z],[-cw,c0,z],[-cw,c1,z],[cw,c1,z],grey(.014));
  quad([cw,c1,z],[-cw,c1,z],[-cw,c1,-.02],[cw,c1,-.02],grey(.03));quad([-cw,c0,z],[cw,c0,z],[cw,c0,-.02],[-cw,c0,-.02],grey(.005));
  quad([cw,c0,-.02],[cw,c0,z],[cw,c1,z],[cw,c1,-.02],grey(.01));quad([-cw,c0,z],[-cw,c0,-.02],[-cw,c1,-.02],[-cw,c1,z],grey(.01));
  quad([cw,3.77,z-.004],[-cw,3.77,z-.004],[-cw,3.81,z-.004],[cw,3.81,z-.004],grey(.005));
  // the hoods: a drum over the top 220 degrees of each lens, dark inside, its lip a shade paler
  for(const y of H.lensY)for(let k=0;k<7;k++){const [a,b]=[k,k+1].map(j=>(-20+220*j/7)*Math.PI/180) as [number,number],r=H.hoodR,R=r+H.hoodLip,p=(q:number,t2:number,zz:number):V3=>[q*Math.cos(t2),y+q*Math.sin(t2),zz],z0=.14,z1=z0+H.hoodOut;
   quad(p(R,a,z1),p(R,a,z0),p(R,b,z0),p(R,b,z1),grey(.02+.035*Math.max(0,Math.sin((a+b)/2)))); // outside
   quad(p(r,a,z0),p(r,a,z1),p(r,b,z1),p(r,b,z0),grey(.009)); // inside
   quad(p(r,a,z1),p(R,a,z1),p(R,b,z1),p(r,b,z1),grey(.05));}
  // the plate under the housing: black, four white block characters
  quad([-.23,3.01,.14],[.23,3.01,.14],[.23,3.19,.14],[-.23,3.19,.14],grey(.008));quad([.23,3.01,.135],[-.23,3.01,.135],[-.23,3.19,.135],[.23,3.19,.135],grey(.008));
  for(const [x,cwid]of [[-.155,.06],[-.055,.07],[.045,.05],[.14,.07]] as const)quad([x-cwid/2,3.055,.145],[x+cwid/2,3.055,.145],[x+cwid/2,3.145,.145],[x-cwid/2,3.145,.145],grey(.3));
 });
 const post=make(tri=>{for(let i=0;i<8;i++){const [a,b]=[i,i+1].map(j=>j/8*2*Math.PI) as [number,number],p=(r:number,t:number,y:number):V3=>[r*Math.sin(t),y,r*Math.cos(t)],sh=(t:number)=>grey(.36*H.post*(1.05+.45*Math.sin(t+.6)));
  const q=[p(.1,a,0),p(.1,b,0),p(.08,b,3.7),p(.08,a,3.7)] as const;tri(q[0],q[1],q[2],[sh(a),sh(b),sh(b)]);tri(q[0],q[2],q[3],[sh(a),sh(b),sh(a)]);}});
 const lensAt=(y:number)=>make(tri=>{const n=12,mid:Rgb=[1,1,1],rim:Rgb=[.45,.45,.45],p=(r:number,t:number,z:number):V3=>[r*Math.cos(t),y+r*Math.sin(t),z];
  for(let i=0;i<n;i++){const [a,b]=[i,i+1].map(j=>j/n*2*Math.PI) as [number,number],m=H.lens*.7;tri([0,y,.25],p(m,a,.23),p(m,b,.23),mid);
   tri(p(m,a,.23),p(H.lens,a,.18),p(H.lens,b,.18),[mid,rim,rim]);tri(p(m,a,.23),p(H.lens,b,.18),p(m,b,.23),[mid,rim,mid]);}});
 return {box,post,lens:lensAt(0),upper:lensAt(H.lensY[1]),lampY:H.lensY[0],unlit:H.unlit,pull:H.pull};
}

// ---- 3. The open west platforms' edges and ramps ----
/** MEASURED in memory on R-wv2-b (median sRGB): the ramps' edge stones 152-180 luma at about 166,154,144, a warm dirty buff, against the
 *  deck's 115-119; the ramps' dark centres 86-93 (0.74-0.80 of the deck); the yellow a buff that stops at the ramp's head. BASE b6eca342
 *  in the same frame: edge stones 189,187,183, the ramps' feet 31-46 against the deck's 145 (0.21-0.32), yellow to the toe.
 *  `stone`: linear factors on the coper's paint, on a ramp and on the open level edge. `piece`: a ramp's stones laid in pieces of `slabs`
 *  slabs, each `wide` [min, max] m across, its outer edge worn back up to `nick` m and its tone `tone` [min, max], `lost` of them gone.
 *  `foot`: one corner of each foot stops short by [min, max] of the flank, so no end is square. `yellow`: the level strip in pieces about
 *  `len` m long, tone, side wear `wear` m, and `lost` of them worn away. ASSUMED but for the measured tones. */
export const WAVERLEY_W55_EDGE={west:-50,stone:{ramp:[.72,.66,.6] as const,level:[.74,.68,.62] as const},
 piece:{slabs:2,wide:[.28,.52] as const,nick:.09,tone:[.68,1.06] as const,lost:.09},foot:[.04,.11] as const,
 yellow:{len:2.2,tone:[.74,1] as const,wear:.07,lost:.05}} as const;
const mixed=(r:readonly [number,number],h:number)=>r[0]+(r[1]-r[0])*h;
export const waverleyW55Stone=(c:Rgb,k:readonly number[],t=1):Rgb=>[c[0]*k[0]!*t,c[1]*k[1]!*t,c[2]*k[2]!*t];
/** The ramp as drawn, inside its planned footprint: on the open west one foot corner (by the ramp's own hash) set back along its flank. */
export function waverleyW55Foot([a,b,b2,a2]:readonly [Pt,Pt,Pt,Pt]):[Pt,Pt,Pt,Pt]{
 if(a[0]>=WAVERLEY_W55_EDGE.west)return [a,b,b2,a2];
 const k=mixed(WAVERLEY_W55_EDGE.foot,hash(a[0],a[1],1)),back=(p:Pt,q:Pt):Pt=>[q[0]+(p[0]-q[0])*k,q[1]+(p[1]-q[1])*k];
 return hash(b[0],b[1],2)<.5?[a,b,b2,back(a,a2)]:[a,b,back(b,b2),a2];
}
/** A ramp flank's edge stones from its head `p` to its foot `q`; `at(point, height, inset)` is the slope's own frame. */
export function waverleyW55Flank(b:Batch,p:Pt,q:Pt,at:(o:Pt,y:number,s:number)=>V3,o:{deck:number;ground:number;slab:number;width:number;color:Rgb}):void{
 const E=WAVERLEY_W55_EDGE,G=E.piece,n=Math.max(1,Math.round(Math.hypot(q[0]-p[0],q[1]-p[1])/o.slab)),west=p[0]<E.west,step=west?G.slabs:n;
 for(let i=0;i<n;i+=step){
  const j=Math.min(n,i+step),h=(k:number)=>hash(p[0]+i*3.1,p[1],k);if(west&&i>0&&h(3)<G.lost)continue;
  const pt=(t:number,s:number)=>at([p[0]+(q[0]-p[0])*t,p[1]+(q[1]-p[1])*t],o.deck+(o.ground-o.deck)*t,s),u0=west?G.nick*h(4):0,u1=west?mixed(G.wide,h(5)):o.width;
  b.poly([pt(i/n,u0),pt(i/n,u1),pt(j/n,u1),pt(j/n,u0)],[[i,.75],[i,1.25],[j,1.25],[j,.75]],{facing:[0,1,0],color:waverleyW55Stone(o.color,E.stone.ramp,west?mixed(G.tone,h(6)):1)});
 }
}
/** The open level strip's pieces along a run `len` m long from `s0`: fractions of the run, side wear (m) and tone. */
export function waverleyW55Yellow(len:number,x:number,z:number):{t0:number;t1:number;in0:number;in1:number;tone:number}[]{
 const Y=WAVERLEY_W55_EDGE.yellow,n=Math.max(1,Math.round(len/Y.len)),out:{t0:number;t1:number;in0:number;in1:number;tone:number}[]=[];
 for(let i=0;i<n;i++){const h=(k:number)=>hash(x+i*2.7,z,k);if(n>2&&h(7)<Y.lost)continue;out.push({t0:i/n,t1:(i+1)/n,in0:Y.wear*h(8),in1:Y.wear*h(9),tone:mixed(Y.tone,h(10))});}
 return out;
}
/** GLSL after wave 44's grime in wave 39's ramp branch: the stacked toe, pad and grime factors took the feet to 0.21-0.32 of the deck's
 *  luma; eased onto a floor so a foot reads about 0.6-0.75 of the deck and the concrete keeps its 0.85-0.95 (WAVERLEY_W40_RAMPS' model). */
export const WAVERLEY_W55_RAMP_TONE={floor:.8,keep:.7} as const;
export function waverleyW55RampGlsl():string{return `  w39K = vec3(${f(WAVERLEY_W55_RAMP_TONE.floor)}) * vec3(1.03, 1.0, 0.96) + ${f(WAVERLEY_W55_RAMP_TONE.keep)} * w39K; // wave 55: no near-black foot`;}
