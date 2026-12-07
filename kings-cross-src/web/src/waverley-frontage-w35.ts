// Wave 35: the Balmoral's Mound side (F1, F6; both frontage baselines 27fa62cf; wv-waverley-bridge-mound against R-wv2-b).
import type {Pt} from '../../core/geo.ts';
import type {Batch,Rgb,V3} from './materials.ts';
import {rgb} from './materials.ts';
import {BALMORAL_W25,BALMORAL_W34} from './waverley-frontage-tone.ts';
import {insetRing,revolve} from './waverley-frontage-mesh.ts';

/** - `wall` (both: the attic bare slate with small white dormers, Mound x 20-525 y 135-215; R-wv2-b: mostly stone, arched windows between
 *    the dormers): on the west and south fronts a stone attic wall `inset` m behind the wall line (0.45 m behind the dormers' fronts, clear
 *    in depth at the Mound's 6.5 cm a step), `h` m tall, under a coping `cope` m deep standing `proud` out. Its colour is its own, so the
 *    shader finds it: under the stone's, so after dark the floodlit dormers stand off it, and lifted to the stone's (`stone`) by day; by day an arched window (`window`: half width, foot, spring m over the cornice) between each two dormers.
 *  - `dome` (s2: the right-hand stone dome missing): over the south-west corner, its axis `inset` m in, `profile` [radius, m over the
 *    cornice]. The stack within `clear` m of its axis is left off (it would grow out of the dome), and the upper dormers there.
 *  ASSUMED sizes, read off R-wv2-b. */
export const BALMORAL_W35_ATTIC={colour:0x7a6b57,stone:0xae9a7c,wall:{inset:.75,h:3.1,cope:.4,proud:.18},window:[.5,.75,1.95] as const,
 dome:{colour:0xae9a7b,inset:4,clear:5.2,dormer:4.2,sides:16,profile:[[3.2,2.9],[3.4,3.1],[3.4,3.45],[3.2,3.45],[3.05,4.55],[2.6,5.7],[1.75,6.7],[.5,7.25]] as readonly (readonly [number,number])[],
  finial:[[.4,7.2],[.4,7.6],[0,8.1]] as readonly (readonly [number,number])[]}} as const;
export interface AtticEdge {a:Pt;along:Pt;n:Pt;len:number;bays:number}
const faces=(roof:readonly Pt[])=>roof.map((a,i)=>{const c=roof[(i+1)%roof.length]!,len=Math.hypot(c[0]-a[0],c[1]-a[1]),along:Pt=[(c[0]-a[0])/len,(c[1]-a[1])/len];return {i,a,len,along,n:[along[1],-along[0]] as Pt};});
/** The Mound's two long fronts of the roofline: [west, south]. */
const moundEdges=(roof:readonly Pt[])=>{const f=faces(roof).filter(e=>e.len>20);return [f.find(e=>e.n[0]<-.8),f.find(e=>e.n[1]>.8)].filter(e=>!!e);};
/** Where the Mound fronts' mansard starts, behind the attic wall's coping: its foot ring and height over the attic's foot; null elsewhere. */
export function atticMansardFoot(roof:readonly Pt[],slope:number):((i:number)=>{foot:Pt[];h:number}|null){
 const own=new Set(moundEdges(roof).map(e=>e.i)),h=BALMORAL_W35_ATTIC.wall.h-.1,foot=insetRing(roof,h/slope);return i=>own.has(i)?{foot,h}:null;
}
/** The south-west dome's axis, where the two fronts meet. */
export function atticDomeAxis(roof:readonly Pt[]):Pt{const west=moundEdges(roof)[0]!;return insetRing(roof,BALMORAL_W35_ATTIC.dome.inset)[west.i]!;}
/** The attic wall and the dome; `y1` the attic's foot, `slope` the mansard's rise per metre in. */
export function atticW35(b:Batch,roof:readonly Pt[],y1:number,slope:number,bay:number,stone:Rgb,shade:Rgb):AtticEdge[]{
 const A=BALMORAL_W35_ATTIC,W=A.wall,wall=rgb(A.colour),lip=insetRing(roof,W.inset-W.proud),face=insetRing(roof,W.inset),back=insetRing(roof,W.h/slope+.05);
 const yt=y1+W.h,yc=yt-W.cope,v=(p:Pt,y:number):V3=>[p[0],y,p[1]],out:AtticEdge[]=[];
 for(const {i,a,len,along,n} of moundEdges(roof)){
  const j=(i+1)%roof.length,n3:V3=[n[0],0,n[1]];
  b.poly([v(face[i]!,y1-.05),v(face[j]!,y1-.05),v(face[j]!,yc),v(face[i]!,yc)],undefined,{normal:n3,color:wall});
  b.poly([v(face[i]!,yc),v(face[j]!,yc),v(lip[j]!,yc),v(lip[i]!,yc)],undefined,{facing:[0,-1,0],color:shade});
  b.poly([v(lip[i]!,yc),v(lip[j]!,yc),v(lip[j]!,yt),v(lip[i]!,yt)],undefined,{normal:n3,color:stone});
  b.poly([v(lip[i]!,yt),v(lip[j]!,yt),v(back[j]!,yt),v(back[i]!,yt)],undefined,{facing:[0,1,0],color:stone});
  // its free end (the other end meets the other front's wall at the south-west corner), a quad closed down behind the slate, so the paint
  // stays in whole quads for the scans that step through it by four (waverley-frontage-w26.test.ts's course shadows)
  const west=n[0]<-.8,k=west?j:i,e:V3=west?[along[0],0,along[1]]:[-along[0],0,-along[1]];
  b.poly([v(roof[k]!,y1-.05),v(lip[k]!,yt),v(back[k]!,yt),v(back[k]!,y1-.05)],undefined,{normal:e,color:stone});
  out.push({a,along,n,len,bays:Math.max(1,Math.floor(len/bay))});
 }
 const c=atticDomeAxis(roof),D=A.dome,up=(p:readonly (readonly [number,number])[])=>p.map(([r,y])=>[r,y1+y] as const);
 // pass 2 (the p1 score: yellower and chequered beside the left dome): its bell its own colour, the gables' stone after
 // dark (the left dome's lead read bright blue there at night) and the left dome's tone by day
 revolve(b,c[0],c[1],up(D.profile.slice(0,4)),D.sides,stone,Math.PI/D.sides);
 revolve(b,c[0],c[1],up(D.profile.slice(3)),D.sides,rgb(D.colour),Math.PI/D.sides);
 revolve(b,c[0],c[1],up(D.finial),4,stone);
 return out;
}

/** By day only (compiled into the day paint program alone, after balmoralStone34). ASSUMED values, tuned from captures.
 *  - `band` (F6, both: glaring pale bands, Mound x 20-530 y 220-370): the Mound's painted dressings (courses, heads, dormers) over `knee`
 *    (`south` on the sunlit fronts) of albedo luma keep `keep` of the excess; `attic` the same over the cornice. Pass 1b (the a1 capture: one knee of 0.3 turned the gables
 *    a flat brown, 0.72 of BASE; R-wv2-b's attic is 0.9 of its wall, MEASURED): two milder ones.
 *  - `lead` (s1, s2: the left dome smooth blue-grey lead, R-wv2-b's is stone): the west dome in the Mound's tan at `lead` of its own luma,
 *    in `course` m courses, `even` of the way
 *    (R-wv2-b's dome saturation 0.17, MEASURED; whole, 0.36); the south-west dome, with it.
 *  - `sky` (both: the Mound windows black): the attic and dormer panes' glass (linear radiance), `sash` their bars' albedo,
 *    `shade` times on the west front, which takes no noon sun. */
export const BALMORAL_W35_TONE={band:{knee:.58,south:.38,keep:.3},attic:{knee:.7,keep:.25},lead:.95,even:.6,course:.62,joint:.82,sky:[.052,.058,.066] as const,sash:[.5,.46,.38] as const,shade:2.2,tan:[150,130,102] as const} as const;
/** The same as GLSL: `gate` (a GLSL float) the hotel body's stone; `y1` the attic's foot and `P` the street (world y); `west` the west dome's
 *  axis and `dome` its springing over P. */
export function balmoralStone35(gate:string,o:{P:number;y1:number;edges:readonly AtticEdge[];west:readonly number[];dome:number;lead:readonly number[];pane:readonly number[]}):string{
 const A=BALMORAL_W35_ATTIC,T=BALMORAL_W35_TONE,f=(v:number)=>v.toFixed(4),v3=(c:readonly number[])=>`vec3(${c.map(v=>v.toFixed(5)).join(',')})`;
 const l=T.tan.map(v=>Math.pow(v/255,2.2)),tan=l.map(v=>v/(.2126*l[0]!+.7152*l[1]!+.0722*l[2]!));
 const is=(c:readonly number[])=>`(1.0-step(0.002,length(vColor.rgb-${v3(c)})))`,[W,S]=o.edges as [AtticEdge,AtticEdge];
 const pick=(g:(e:AtticEdge)=>readonly number[])=>`mix(vec2(${g(S).map(f).join(',')}),vec2(${g(W).map(f).join(',')}),qWest)`;
 const [hw,foot,spring]=A.window,bell=BALMORAL_W25.lead.pale.map((v,i)=>v*BALMORAL_W34.lead[i]!);
 return `
// balmoral-stone-35-begin
#if NUM_HEMI_LIGHTS > 0
#ifdef USE_COLOR
 {
  float qDay = smoothstep(0.3,0.45,dot(hemisphereLights[0].skyColor,vec3(0.2126,0.7152,0.0722)));
  vec3 qN = normalize((vec4(vNormal,0.0)*viewMatrix).xyz);
  vec3 qW = cameraPosition - vViewPosition*mat3(viewMatrix);
  float qMound = max(smoothstep(0.45,0.8,-qN.x),smoothstep(0.45,0.8,qN.z))*qDay;
  diffuseColor.rgb *= mix(vec3(1.0),${v3(rgb(A.stone).map((v,i)=>v/rgb(A.colour)[i]!))},${is(rgb(A.colour))}*qDay);
  // the south-west dome's bell takes the lead's day colour, so it goes to stone with the west dome's
  float qBell = ${is(rgb(A.dome.colour))}*qDay;
  diffuseColor.rgb = mix(diffuseColor.rgb,${v3(bell)},qBell);
  totalEmissiveRadiance = mix(totalEmissiveRadiance,${v3(bell.map(v=>v*BALMORAL_W25.lead.sheen))},qBell);
  // the Mound's pale dressings toned toward the wall
  float qL = dot(diffuseColor.rgb,vec3(0.2126,0.7152,0.0722));
  float qUp = step(${f(o.y1-.02)},qW.y);
  float qKn = mix(mix(${f(T.band.knee)},${f(T.band.south)},smoothstep(0.6,0.85,qN.z)),${f(T.attic.knee)},qUp);
  float qK = (qKn+mix(${f(T.band.keep)},${f(T.attic.keep)},qUp)*(qL-qKn))/max(qL,0.001);
  diffuseColor.rgb *= mix(1.0,min(1.0,qK),qMound*(${gate})*step(${f(o.P+8)},qW.y));
  // the west dome stone
  float qDome = (1.0-step(0.004,length(vColor.rgb-${v3(o.lead)})))*step(length(qW.xz-vec2(${f(o.west[0]!)},${f(o.west[1]!)})),4.0)*step(${f(o.P+o.dome-.05)},qW.y)*qDay;
  qDome = max(qDome,qBell);
  float qC = fract(qW.y/${f(T.course)});
  float qJ = ${f(T.lead)}*mix(1.0,${f(T.joint)},1.0-smoothstep(0.1,0.3,qC));
  diffuseColor.rgb = mix(diffuseColor.rgb,qJ*mix(diffuseColor.rgb,qL*${v3(tan)},${f(T.even)}),qDome);
  totalEmissiveRadiance = mix(totalEmissiveRadiance,qJ*mix(totalEmissiveRadiance,dot(totalEmissiveRadiance,vec3(0.2126,0.7152,0.0722))*${v3(tan)},${f(T.even)}),qDome);
  // the attic's windows: arched between the dormers on the attic wall, and the dormers' and gables' panes
  float qWall = ${is(rgb(A.colour))}*qMound;
  float qPane = ${is(o.pane)}*qMound*step(${f(o.P+19)},qW.y)*step(qW.y,${f(o.P+38)});
  if (qWall+qPane > 0.0) {
   float qWest = step(0.5,-qN.x);
   vec2 qR = qW.xz-${pick(e=>e.a)};
   float qS = dot(qR,${pick(e=>e.along)});
   float qO = dot(qR,${pick(e=>e.n)});
   qPane *= step(-8.0,qO); // pass 2: the Mound fronts' own panes only (the p1 score: the North Bridge turret's lancet filled with sash)
   float qSp = mix(${f(S.len/S.bays)},${f(W.len/W.bays)},qWest);
   float qT = qS/qSp+0.5*qWall;
   float qU = (fract(qT)-0.5)*qSp;
   float qY = qW.y-${f(o.y1)};
   float qPx = max(fwidth(qS),0.001);
   float qPy = max(fwidth(qW.y),0.001);
   float qP = max(qPx,qPy);
   float qFace = 1.0-smoothstep(1.6,2.2,qPx/qPy);
   float qRand = fract(sin(floor(qT)*12.9898+3.1*qWest+1.7*step(3.2,qY))*43758.55);
   float qD = max(abs(qU)-${f(hw)},${f(foot)}-qY);
   qD = max(qD,length(vec2(qU,max(qY-${f(spring)},0.0)))-${f(hw)});
   float qOpen = clamp(0.5-qD/qP,0.0,1.0);
   float qRing = clamp(0.5-(qD-0.24)/qP,0.0,1.0)*(1.0-qOpen);
   float qBar = max(qFace*clamp(0.5-(abs(qU)-0.06)/qPx,0.0,1.0),clamp(0.5-(abs(qY-1.6)-0.06)/qPy,0.0,1.0));
   float qSash = max(qBar,clamp(0.5-(-qD-0.1)/qP,0.0,1.0));
   // a dormer's pane stands behind the wall line and low; a gable's has its own bar, an upper dormer's none
   float qLow = step(qO,0.1)*step(qY,2.6);
   float qDorm = max(qBar,max(clamp(0.5-(0.64-abs(qU))/qPx,0.0,1.0),clamp(0.5-min(qY-0.56,2.34-qY)/qPy,0.0,1.0)))*qLow;
   float qGlass = qWall*qOpen*(1.0-qSash)+qPane*(1.0-qDorm);
   vec3 qBars = ${v3(T.sash)}*mix(vec3(1.0),${v3([1,.92,.78].map(v=>v*T.shade))},qWest);
   diffuseColor.rgb *= 1.0+0.25*qWall*qRing;
   diffuseColor.rgb = mix(diffuseColor.rgb,mix(vec3(0.02),qBars,qSash),qWall*qOpen);
   diffuseColor.rgb = mix(diffuseColor.rgb,qBars,qPane*qDorm);
   totalEmissiveRadiance += ${v3(T.sky)}*mix(0.6,1.3,qRand)*qGlass;
  }
 }
#endif
#endif
// balmoral-stone-35-end`;
}
