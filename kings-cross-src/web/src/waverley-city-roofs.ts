// W3 city roofs: the shape of each mapped block's roof, from its OSM roof tags where mapped (roof:shape on 600-odd ways and parts:
// gabled, hipped, skillion, pyramidal, dome ...; roof:height / roof:levels when given), else ASSUMED.
//
// ASSUMED roofs. Edinburgh's Old and New Town tenements and terraces are pitched slate roofs, many with a flat lead "platform" on top
// where the plan is deep (R-wv3-c, -c2, -c3: the roofscape seen from Calton Hill). A mapped block with no roof:shape therefore takes a
// double-pitched roof along its long axis, ASSUMED 40 degrees (a common Scottish slate pitch), its rise capped at ROOF_ASSUMED.maxRise
// (so a deep plan gets the platform), unless it is a kind that is usually flat (offices, shops, car parks), very large in plan, or tall
// (modern blocks). An OSM height is to the top of the roof (OSM convention), so the walls stop at height - rise; where the height is
// itself ASSUMED, so is the split.
//
// Geometry. A roof is a height field over the footprint made of planes: h = eave + min(rise, slope * distance-to-eave), the distances
// measured across (and, hipped, along) the footprint's minimum-area rectangle. Every line where the planes meet is a crease; the
// footprint's triangles are cut along every crease, and crossings are inserted into the wall rings, so each piece is exactly planar
// and the gable walls meet the roof edge to edge, with no gap and no overlap.
import * as THREE from 'three';
import type {Pt} from '../../core/geo.ts';
import {Batch} from './materials.ts';
import type {V3,Rgb} from './materials.ts';
import {cleanRing} from './waverley-mesh.ts';

export const ROOF_ASSUMED={pitchDeg:40,maxRise:4.5,maxArea:3000,maxHeight:30,skillionRise:1.5,flatKinds:['commercial','office','retail','industrial','warehouse','parking','garage','garages','construction','roof','supermarket','train_station','transportation','hospital','service','kiosk']} as const;
/** Chimney stacks: ASSUMED Edinburgh tenement gable and party-wall stacks, 2.4 m across the ridge, 0.9 m along it, 1.4 m above it,
 *  one at each gable end and one about every CHIMNEY.spacing along the ridge (every second or third tenement frontage; ASSUMED). Only on pitched residential-kind roofs. */
export const CHIMNEY={across:2.4,along:.9,above:1.4,spacing:18} as const;
/** Dormers: ASSUMED from R-wv3-c and -c3 (a line of dormers on the tenement and terrace roofs seen from Calton Hill): 1.4 m wide, the
 *  front 1.5 m tall standing DORMER.setback m up the slope from the eave line, under a small 0.5 m gable; one every DORMER.spacing along
 *  each slope of a sharp-ridged pitched residential-kind roof whose rise is at least DORMER.minRise, clear of the hips, the gable ends
 *  and the chimney stacks. */
export const DORMER={width:1.4,height:1.5,gable:.5,setback:.9,spacing:6,minRise:3.2,clear:2.5} as const;
const CHIMNEY_KINDS=new Set(['yes','residential','apartments','house','terrace','tenement','hotel','church','school','university','public','civic','dormitory','detached','semidetached_house','government']);
interface Line {n:Pt;o:number}
export interface RoofPlan {
 shape:'flat'|'planes'|'pyramid'|'dome';
 /** Height at a point (absolute y). */
 at(x:number,z:number):number;
 eave:number;top:number;
 creases:Line[];
 assumed:boolean;
 /** Chimney stack centres with their ridge height, and the ridge direction. */
 chimneys:{x:number;z:number;y:number}[];u:Pt;
 /** Dormers: the centre of each one's front face on the roof, and the unit direction it looks (down the slope). */
 dormers?:{x:number;z:number;y:number;n:Pt}[];
 /** A pitched roof's minimum-area rectangle (centre, ridge direction u, across it v, half-length L, half-width W), its platform half-width w,
  *  and whether it is hipped: for the crow-stepped gables (crowSteps). */
 frame?:{c:Pt;u:Pt;v:Pt;L:number;W:number;w:number;hipped:boolean};
}
/** A block's own roof (Waverley's fabric, waverley-city.ts `roofVariety`): its ASSUMED pitch and platform rise, and its stacks' spacing and size. Omitted, ROOF_ASSUMED and CHIMNEY. */
export interface RoofVariety {pitchDeg:number;maxRise:number;chimneySpacing:number;stack:{along:number;across:number;above:number};/** W12: the plan area and height past which an unshaped roof is flat (ROOF_ASSUMED's when omitted) */maxArea?:number;maxHeight?:number;
 /** W14: dormers also on a platform roof's slopes that look toward `platformDormers.toward` (a plan direction; within `cos`), every `spacing` m (PLATFORM_DORMER) */platformDormers?:{toward:Pt;cos:number;spacing:number};
 /** W17: a sharp ridge's dormers under these in place of DORMER's minRise, spacing and clear (an attic roof's, waverley-city.ts NEAR_DORMERS);
 *  W19: with `toward`, only on a slope that looks toward it (a plan direction; within `cos`) */dormer?:{minRise:number;spacing:number;clear:number;toward?:Pt;cos?:number}}
/** W14 C5 (both city scorers, 7f37b527: no dormers on the Old Town ridge, panorama x 0-650, y 370-470; R-wv3-c3: rows of dormers along the
 *  tenement roofs): dormers stood only on sharp-ridged roofs, and the Old Town's deep tenements carry a lead platform, so its roofs had
 *  none. A platform roof whose variety asks for them (waverley-city.ts roofVariety) takes a row of DORMER dormers on each slope that looks
 *  toward the frozen views north of the ridge, wherever the slope is deep enough to hold one under its platform (`margin` m spare). ASSUMED. */
export const PLATFORM_DORMER={margin:.3} as const;
/** The minimum-area rectangle of a ring: centre, unit long axis u, half-length L along it, half-width W across it. */
export function rectangleOf(r:readonly Pt[]):{c:Pt;u:Pt;L:number;W:number}{
 const pts=[...r].sort((a,b)=>a[0]-b[0]||a[1]-b[1]),cross=(o:Pt,a:Pt,b:Pt)=>(a[0]-o[0])*(b[1]-o[1])-(a[1]-o[1])*(b[0]-o[0]);
 const lo:Pt[]=[],hi:Pt[]=[];for(const p of pts){while(lo.length>1&&cross(lo.at(-2)!,lo.at(-1)!,p)<=0)lo.pop();lo.push(p);}
 for(const p of [...pts].reverse()){while(hi.length>1&&cross(hi.at(-2)!,hi.at(-1)!,p)<=0)hi.pop();hi.push(p);}
 const hull=[...lo.slice(0,-1),...hi.slice(0,-1)];let best={area:Infinity,c:[0,0] as Pt,u:[1,0] as Pt,L:0,W:0};
 for(let i=0;i<hull.length;i++){const a=hull[i],b=hull[(i+1)%hull.length],l=Math.hypot(b[0]-a[0],b[1]-a[1]);if(!l)continue;
  const ux=(b[0]-a[0])/l,uz=(b[1]-a[1])/l;let e0=Infinity,e1=-Infinity,d0=Infinity,d1=-Infinity;
  for(const p of hull){const e=p[0]*ux+p[1]*uz,d=-p[0]*uz+p[1]*ux;e0=Math.min(e0,e);e1=Math.max(e1,e);d0=Math.min(d0,d);d1=Math.max(d1,d);}
  const area=(e1-e0)*(d1-d0);if(area<best.area){const ec=(e0+e1)/2,dc=(d0+d1)/2,long=e1-e0>=d1-d0;
   const c:Pt=[ec*ux-dc*uz,ec*uz+dc*ux];best=long?{area,c,u:[ux,uz],L:(e1-e0)/2,W:(d1-d0)/2}:{area,c,u:[-uz,ux],L:(d1-d0)/2,W:(e1-e0)/2};}}
 return best;
}
const area=(r:readonly Pt[])=>{let s=0;for(let i=0;i<r.length;i++){const a=r[i],b=r[(i+1)%r.length];s+=a[0]*b[1]-b[0]*a[1];}return Math.abs(s)/2;};
const pip=(x:number,z:number,p:readonly Pt[]):boolean=>{let yes=false;for(let i=0,j=p.length-1;i<p.length;j=i++)if((p[i][1]>z)!==(p[j][1]>z)&&x<(p[j][0]-p[i][0])*(z-p[i][1])/(p[j][1]-p[i][1])+p[i][0])yes=!yes;return yes;};
const num=(v:string|undefined)=>{const n=v===undefined?NaN:parseFloat(v);return Number.isFinite(n)?n:undefined;};

export interface RoofInput {id:string;outer:Pt[];holes:Pt[][];height:number;minHeight:number;heightBasis:string;tags:Record<string,string>;kind:'building'|'part'}
/** The roof a block takes, given its base y. */
export function roofPlan(b:RoofInput,base:number,variety?:RoofVariety):RoofPlan{
 const top=base+b.height,floor=base+b.minHeight,outer=cleanRing(b.outer),t=b.tags;
 const flat=(assumed:boolean):RoofPlan=>({shape:'flat',at:()=>top,eave:top,top,creases:[],assumed,chimneys:[],u:[1,0]});
 if(outer.length<3)return flat(false);
 const tagged=t['roof:shape'];let shape=tagged;
 const assumed=!tagged;
 if(!shape){
  const kind=t.building??t['building:part']??'yes';
  if(b.kind==='part'||(ROOF_ASSUMED.flatKinds as readonly string[]).includes(kind)||area(outer)>(variety?.maxArea??ROOF_ASSUMED.maxArea)||b.height>(variety?.maxHeight??ROOF_ASSUMED.maxHeight)||b.height<5)return flat(true);
  shape='gabled';
 }
 const {c,u,L,W}=rectangleOf(outer),v:Pt=[-u[1],u[0]];
 const d=(x:number,z:number)=>(x-c[0])*v[0]+(z-c[1])*v[1],e=(x:number,z:number)=>(x-c[0])*u[0]+(z-c[1])*u[1];
 const slope=Math.tan((variety?.pitchDeg??ROOF_ASSUMED.pitchDeg)*Math.PI/180),tagRise=num(t['roof:height'])??(num(t['roof:levels'])!==undefined?num(t['roof:levels'])!*2.5:undefined);
 // the rise never takes more than half the wall
 const cap=(r:number)=>Math.max(0,Math.min(r,(top-floor)/2));
 if(shape==='flat'||W<1.5)return flat(assumed);
 if(shape==='pyramidal'||shape==='cone'||shape==='dome'||shape==='onion'){
  const rise=cap(tagRise??Math.min(W,L)*(shape==='dome'||shape==='onion'?.8:1));
  return {shape:shape==='dome'||shape==='onion'?'dome':'pyramid',at:()=>top-rise,eave:top-rise,top,creases:[],assumed,chimneys:[],u};
 }
 if(shape==='skillion'){
  const rise=cap(tagRise??ROOF_ASSUMED.skillionRise),eave=top-rise;
  return {shape:'planes',at:(x,z)=>eave+rise*(d(x,z)+W)/(2*W),eave,top,creases:[],assumed,chimneys:[],u};
 }
 const hipped=['hipped','mansard','half-hipped','pyramidal_hipped','side_hipped'].includes(shape)&&L>W*1.05;
 const rise=cap(tagRise??Math.min(variety?.maxRise??ROOF_ASSUMED.maxRise,slope*W)),eave=top-rise;
 if(rise<.3)return flat(assumed);
 const s=tagRise!==undefined?rise/W:slope,w=W-rise/s; // w: half-width of the flat platform (0: a sharp ridge)
 const at=(x:number,z:number)=>{const dd=W-Math.abs(d(x,z));let h=Math.min(rise,s*dd);if(hipped)h=Math.min(h,s*(L-Math.abs(e(x,z))));return eave+Math.max(0,h);};
 const creases:Line[]=[],line=(n:Pt,o:number)=>creases.push({n,o:o+n[0]*c[0]+n[1]*c[1]});
 line(v,0);if(w>.01){line(v,w);line(v,-w);}
 if(hipped){const l=L-rise/s;line(u,0);if(l>.01){line(u,l);line(u,-l);}
  // the four hip lines: |d|-|e| = W-L, i.e. ±d ±e = W-L
  for(const sd of [1,-1])for(const se of [1,-1]){const n:Pt=[sd*v[0]-se*u[0],sd*v[1]-se*u[1]],k=Math.SQRT1_2;line([n[0]*k,n[1]*k],(W-L)*k);}
 }
 const kind=t.building??'yes',chimneys:{x:number;z:number;y:number}[]=[];
 if(b.kind==='building'&&CHIMNEY_KINDS.has(kind)){
  const ends=L-(variety?.stack.along??CHIMNEY.along),n=Math.max(1,Math.round(2*ends/(variety?.chimneySpacing??CHIMNEY.spacing)));
  for(let i=0;i<=n;i++){const ee=-ends+2*ends*i/n,x=c[0]+u[0]*ee,z=c[1]+u[1]*ee;
   if(pip(x,z,outer)&&!b.holes.some(h=>pip(x,z,h)))chimneys.push({x,z,y:at(x,z)});}
 }
 const dormers:{x:number;z:number;y:number;n:Pt}[]=[];
 const pd=variety?.platformDormers,platform=w>.01&&!!pd&&W-w>=DORMER.setback+DORMER.height/s+PLATFORM_DORMER.margin,D={...DORMER,...variety?.dormer};
 if(b.kind==='building'&&CHIMNEY_KINDS.has(kind)&&(w<=.01||platform)&&rise>=D.minRise){
  const spacing=w>.01?pd!.spacing:D.spacing,reach=(hipped?L-rise/s:L)-D.clear,n=Math.floor(2*reach/spacing);
  for(let i=0;i<=n&&reach>0;i++){const ee=-n*spacing/2+i*spacing;if(chimneys.some(ch=>Math.abs((ch.x-c[0])*u[0]+(ch.z-c[1])*u[1]-ee)<D.clear))continue;
   for(const side of [1,-1]){if(w>.01&&v[0]*side*pd!.toward[0]+v[1]*side*pd!.toward[1]<pd!.cos)continue;
    const dt=variety?.dormer;if(w<=.01&&dt?.toward&&v[0]*side*dt.toward[0]+v[1]*side*dt.toward[1]<(dt.cos??0))continue;const dd=side*(W-DORMER.setback),x=c[0]+u[0]*ee+v[0]*dd,z=c[1]+u[1]*ee+v[1]*dd,hw=DORMER.width/2,back=DORMER.height/s;
    // every corner of the dormer, front and back, inside the plan
    const corners=[[-hw,0],[hw,0],[-hw,back],[hw,back]].map(([a,k])=>[x+u[0]*a-v[0]*side*k,z+u[1]*a-v[1]*side*k] as Pt);
    if(corners.every(q=>pip(q[0],q[1],outer)&&!b.holes.some(h=>pip(q[0],q[1],h))))dormers.push({x,z,y:at(x,z),n:[v[0]*side,v[1]*side]});}}
 }
 return {shape:'planes',at,eave,top,creases,assumed,chimneys,u,dormers,frame:{c,u,v,L,W,w:Math.max(0,w),hipped}};
}
/** Crow-stepped gables, the Old Town's (R-wv3-c2, -c3; ASSUMED dimensions): on each gable end of a pitched, unhipped roof, a stepped parapet
 *  of CROW_STEP.depth m stone blocks up each rake from the eave to the ridge (or the platform's edge), each about CROW_STEP.rise m above the
 *  slates. Only where the gable end is the footprint's own wall (its corners inside the plan). Returns the steps drawn. */
export const CROW_STEP={depth:.5,rise:.45,tread:1.3,max:5} as const;
export function crowSteps(batch:Batch,plan:RoofPlan,ring:readonly Pt[],color:Rgb):number{
 const f=plan.frame;if(!f||f.hipped||plan.top-plan.eave<1.5)return 0;
 const {c,u,v,L,W,w}=f,at=(e:number,d:number):Pt=>[c[0]+u[0]*e+v[0]*d,c[1]+u[1]*e+v[1]*d],inside=(p:Pt)=>pip(p[0],p[1],ring);
 const n=Math.max(2,Math.min(CROW_STEP.max,Math.round((W-w)/CROW_STEP.tread))),span=(W-w)/n;let drawn=0;
 for(const e of [1,-1]){if(!inside(at(e*(L-.6),W-.4))||!inside(at(e*(L-.6),-(W-.4))))continue;
  for(const sd of [1,-1])for(let i=0;i<n;i++){const dOut=W-i*span,dIn=dOut-span,p=at(e*(L-CROW_STEP.depth/2),sd*(dOut+dIn)/2),hi=at(e*(L-CROW_STEP.depth/2),sd*dIn);
   // W13 budget: a step's face toward the ridge is shut in, by the next step up over the roof (it stands higher and its foot is the roof
   // line there) and by the roof below; the top step's by its twin over the other slope where the two meet on a sharp ridge (w 0). Only a
   // step standing wholly on the plan (an irregular gable end can leave its face's foot hanging outside the walls)
   const shut=(i<n-1||w<1e-6)&&[L-CROW_STEP.depth+.02,L-.02].every(ee=>[dOut-.02,dIn+.02].every(dd=>inside(at(e*ee,sd*dd))));
   chimney(batch,{x:p[0],z:p[1],y:plan.at(hi[0],hi[1])+CROW_STEP.rise},u,plan.at(...at(e*(L-CROW_STEP.depth/2),sd*dOut))-.05,color,{along:CROW_STEP.depth,across:span,above:0},shut?[-v[0]*sd,-v[1]*sd]:undefined);drawn++;}}
 return drawn;
}
/** W17 C5: a dormer's window, where asked (waverley-city.ts NEAR_DORMERS: a dormer seen from 50 m reads as a blank box without one):
 *  a pane `width` x `height` m, its sill `sill` m over the dormer's foot, standing `out` m proud of the front, in `tone` of the front's
 *  stone (dark glass). ASSUMED, after R-wv3-c2's sash dormers. */
export const DORMER_PANE={width:.8,height:.95,sill:.3,out:.03,tone:[.22,.24,.28]} as const;
/** A dormer: its front (in `front`, the walls' batch) from the roof up DORMER.height, its cheeks and its little gabled roof (in `roof`,
 *  the slates), the cheeks and roof running back up the slope until they meet the roof plane; with `pane`, a DORMER_PANE window. */
export function dormer(front:Batch,roof:Batch,d:{x:number;z:number;y:number;n:Pt},at:(x:number,z:number)=>number,color:Rgb,pane=false,mapped=pane):void{
 const n=d.n,t:Pt=[-n[1],n[0]],hw=DORMER.width/2,top=d.y+DORMER.height,ridge=top+DORMER.gable;
 // how far back up the slope the roof reaches the dormer's eave and its ridge (the slope is one plane there: below the roof's ridge)
 const grade=at(d.x-n[0],d.z-n[1])-d.y,backTo=(y:number)=>(y-d.y)/grade;
 const kt=backTo(top),kr=backTo(ridge);
 const P=(a:number,k:number,y:number):V3=>[d.x+t[0]*a-n[0]*k,y,d.z+t[1]*a-n[1]*k];
 const Y=(a:number,k:number)=>at(d.x+t[0]*a-n[0]*k,d.z+t[1]*a-n[1]*k);
 const facing:V3=[n[0],0,n[1]];
 front.poly([P(-hw,0,Y(-hw,0)),P(hw,0,Y(hw,0)),P(hw,0,top),P(-hw,0,top)],[[0,0],[DORMER.width,0],[DORMER.width,DORMER.height],[0,DORMER.height]],{facing,color});
 front.poly([P(-hw,0,top),P(hw,0,top),P(0,0,ridge)],undefined,{facing,color});
 if(pane){const G=DORMER_PANE,pw=G.width/2,foot=Math.max(Y(-hw,0),Y(hw,0)),y0=foot+G.sill,y1=Math.min(top-.1,y0+G.height),k=-G.out;
  front.poly([P(-pw,k,y0),P(pw,k,y0),P(pw,k,y1),P(-pw,k,y1)],[[0,0],[G.width,0],[G.width,y1-y0],[0,y1-y0]],{facing,color:[color[0]*G.tone[0],color[1]*G.tone[1],color[2]*G.tone[2]]});}
 for(const sa of [-1,1]){const side:V3=[t[0]*sa,0,t[1]*sa];
  // W17 (own capture p2: a near dormer's cheek in the slates drew near black, panorama x 830-848, y 459-483, (4,5,6), where the shaded
  // roof beside it is (37,40,41)): a windowed dormer's cheeks are its front's stone
  (pane?front:roof).poly([P(sa*hw,0,Y(sa*hw,0)),P(sa*hw,0,top),P(sa*hw,kt,top)],undefined,pane?{facing:side,color}:{facing:side});
  // W19 (landing scorer, w19 oldtown2 p1: the near dormers, panorama x 745-770, y 528-535, flat near-black slabs): a windowed dormer's
  // roof takes the slates' map in plan metres, as roofSurface's do, not one texel
  const rq=[P(sa*hw,0,top),P(0,0,ridge),P(0,kr,ridge),P(sa*hw,kt,top)];roof.poly(rq,mapped?rq.map(q=>[q[0],q[2]] as [number,number]):undefined,{facing:[t[0]*sa,1,t[1]*sa]});}
}

/** Insert the points where each crease crosses the ring's edges, so a wall's top follows the roof exactly. */
export function withCreases(ring:readonly Pt[],creases:readonly Line[]):Pt[]{
 let r=cleanRing(ring);
 for(const {n,o}of creases){const out:Pt[]=[];
  for(let i=0;i<r.length;i++){const a=r[i],b=r[(i+1)%r.length],sa=a[0]*n[0]+a[1]*n[1]-o,sb=b[0]*n[0]+b[1]*n[1]-o;out.push(a);
   if(sa*sb<0){const t=sa/(sa-sb);if(t>1e-4&&t<1-1e-4)out.push([a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t]);}}
  r=out;}
 return r;
}
/** Split a convex polygon by a line; returns the non-empty sides. */
function split(p:Pt[],{n,o}:Line):Pt[][]{
 const side=(q:Pt)=>q[0]*n[0]+q[1]*n[1]-o,a:Pt[]=[],b:Pt[]=[];
 for(let i=0;i<p.length;i++){const q=p[i],r=p[(i+1)%p.length],sq=side(q),sr=side(r);
  if(sq>=0)a.push(q);if(sq<=0)b.push(q);
  if(sq*sr<0){const t=sq/(sq-sr),m:Pt=[q[0]+(r[0]-q[0])*t,q[1]+(r[1]-q[1])*t];a.push(m);b.push(m);}}
 return [a,b].filter(x=>x.length>=3);
}
/** The roof surface: the footprint (less holes) cut along every crease, each convex piece lifted onto the plan's planes. */
export function roofSurface(batch:Batch,outer:readonly Pt[],holes:readonly (readonly Pt[])[],plan:RoofPlan):void{
 const rings=[cleanRing(outer),...holes.map(cleanRing)];if(rings[0].length<3)return;
 const points=rings.flat(),faces=THREE.ShapeUtils.triangulateShape(rings[0].map(p=>new THREE.Vector2(...p)),rings.slice(1).map(r=>r.map(p=>new THREE.Vector2(...p))));
 for(const f of faces){
  let pieces:Pt[][]=[f.map(i=>points[i])];
  for(const l of plan.creases)pieces=pieces.flatMap(p=>split(p,l));
  for(const p of pieces){const v=p.map((q):V3=>[q[0],plan.at(q[0],q[1]),q[1]]);for(let i=1;i+1<v.length;i++)batch.tri(v[0],v[i],v[i+1],[p[0],p[i],p[i+1]] as [Pt,Pt,Pt],[0,1,0]);}
 }
}
/** A pyramid or (dome) a stack of shrinking rings over the vertex centroid, from the eave to the top. */
export function roofPeak(batch:Batch,ring:readonly Pt[],plan:RoofPlan):void{
 const r=cleanRing(ring),c:Pt=[r.reduce((s,p)=>s+p[0],0)/r.length,r.reduce((s,p)=>s+p[1],0)/r.length],rise=plan.top-plan.eave;
 const steps=plan.shape==='dome'?[0,.45,.7,.87,.97,1]:[0,1];
 const ringAt=(k:number):V3[]=>{const s=plan.shape==='dome'?Math.cos(Math.asin(k)):1-k;return r.map(p=>[c[0]+(p[0]-c[0])*s,plan.eave+rise*k,c[1]+(p[1]-c[1])*s]);};
 for(let i=0;i+1<steps.length;i++){const lo=ringAt(steps[i]),hi=ringAt(steps[i+1]);
  for(let j=0;j<r.length;j++){const k=(j+1)%r.length,out:V3=[(r[j][0]+r[k][0])/2-c[0],.3,(r[j][1]+r[k][1])/2-c[1]];
   if(i+2===steps.length)batch.tri(lo[j],lo[k],hi[j],undefined,out);else batch.quadUV(lo[j],lo[k],hi[k],hi[j],undefined,out);}}
}
/** A chimney stack: a box (no floor) from the eave to CHIMNEY.above over the ridge, turned to the ridge; with `shut` (a plan direction), the
 *  wall facing it is left out (crowSteps: a face another solid shuts in). */
export function chimney(batch:Batch,at:{x:number;z:number;y:number},u:Pt,eave:number,color:Rgb,size:{along:number;across:number;above:number}=CHIMNEY,shut?:Pt):void{
 const v:Pt=[-u[1],u[0]],a=size.along/2,b=size.across/2,y0=eave,y1=at.y+size.above;
 const P=(su:number,sv:number,y:number):V3=>[at.x+u[0]*a*su+v[0]*b*sv,y,at.z+u[1]*a*su+v[1]*b*sv];
 const corners:[number,number][]=[[-1,-1],[1,-1],[1,1],[-1,1]];
 for(let i=0;i<4;i++){const [p,q]=[corners[i],corners[(i+1)%4]],mid:V3=[(u[0]*(p[0]+q[0])*a+v[0]*(p[1]+q[1])*b),0,(u[1]*(p[0]+q[0])*a+v[1]*(p[1]+q[1])*b)];
  if(shut&&(mid[0]*shut[0]+mid[2]*shut[1])>.99*Math.hypot(mid[0],mid[2])*Math.hypot(shut[0],shut[1]))continue;
  const len=i%2?2*b:2*a;batch.poly([P(p[0],p[1],y0),P(q[0],q[1],y0),P(q[0],q[1],y1),P(p[0],p[1],y1)],[[0,0],[len,0],[len,y1-y0],[0,y1-y0]],{facing:mid,color});}
 batch.poly([P(-1,-1,y1),P(1,-1,y1),P(1,1,y1),P(-1,1,y1)],undefined,{facing:[0,1,0],color:[color[0]*.6,color[1]*.6,color[2]*.6]});
}

/** W19 C5 (waverley-city.ts OLD_TOWN_GABLETS): a wall-head gable. Its front stands on the wall's own plane from the wall head (`y`) up
 *  `height` m, under a gable `gable` m tall, plain or of `steps` crow steps a side; behind it a little pitched roof runs back into the
 *  main roof. Where the gable's ridge stays under the roof it meets (`depth` 0), its roof and cheeks run back up the slope until they
 *  meet it, as a dormer's do; with a `depth`, its front stands over a platform roof and its roof runs back level `depth` m from the wall
 *  to a back gable standing on the roof there, its cheeks closing down onto the roof below. No window (landing scorer, w19 oldtown2
 *  p2: a gable's one dark pane read as a spot, wv-balmoral-east-end x 94-98, y 587-595, wv-north-bridge-west x 844-855, y 94-102). ASSUMED. */
export const GABLET_CHEEK=1.2;
/** W31 pass 2: how far a crow step or a Dutch tier reaches down into the one below it (no T-junction crack at its foot). ASSUMED. */
export const GABLET_SEAM=.12;
/** W31 pass 2: a crow step's (or a Dutch tier's) depth as a block of stone, its riser at the tier's outer edge. ASSUMED (CROW_STEP.depth). */
export const GABLET_BLOCK=.5;
/** W27 C5 (both city scorers, 1abe832f, C5 gap 2: the ridge wants "crow-stepped and Dutch gable ends", R-wv3-c2): a Dutch (shaped)
 *  head, in place of a plain one: full width up `shoulder` of its gable, a neck `neck` of its half-width up to `top` of the gable, and a
 *  pediment `cap` of its half-width wide to the apex; each tier stands outside the straight rake, so the outline reads shouldered,
 *  front and back faces as a crow head's. ASSUMED proportions. */
export const DUTCH_HEAD={shoulder:.35,neck:.55,top:.8,cap:.66} as const;
export interface Gablet {x:number;z:number;y:number;n:Pt;hw:number;height:number;gable:number;steps:number;depth:number;/** W19: it carries a stack on its head (waverley-city.ts OLD_TOWN_GABLETS.stack) */stack?:boolean;/** W27: a Dutch head (DUTCH_HEAD) */dutch?:boolean}
/** How far along the plan direction -n from (x, z) the roof `at` first reaches `y` (bisection over `reach` m), or `reach`. */
// W19 p3 (landing scorer, w19 oldtown2 p2: a 30 m stone fin across a slate slope, wv-overview x 636-643, y 490-524): testing only the
// reach's far end, which can lie past the ridge on the falling slope, gave up and ran the gable's roof the whole reach; march in to the
// first point that reaches y (0.25 m steps), then bisect there
const reachUp=(at:(x:number,z:number)=>number,x:number,z:number,n:Pt,y:number,reach:number):number=>{
 let hi=-1;for(let k=0;k<=reach;k+=.25)if(at(x-n[0]*k,z-n[1]*k)>=y){hi=k;break;}if(hi<0)return reach;
 let lo=Math.max(0,hi-.25);for(let i=0;i<20;i++){const m=(lo+hi)/2;if(at(x-n[0]*m,z-n[1]*m)<y)lo=m;else hi=m;}return hi;};
export function gablet(front:Batch,roof:Batch,g:Gablet,at:(x:number,z:number)=>number,color:Rgb,slates:Rgb):number{
 const n=g.n,t:Pt=[-n[1],n[0]],hw=g.hw,top=g.y+g.height,ridge=top+g.gable,t0=front.triangles+roof.triangles;
 const P=(a:number,k:number,y:number):V3=>[g.x+t[0]*a-n[0]*k,y,g.z+t[1]*a-n[1]*k];
 const facing:V3=[n[0],0,n[1]],behind:V3=[-n[0],0,-n[1]],dark:Rgb=[color[0]*.8,color[1]*.8,color[2]*.8];
 // landing scorer (w19 oldtown2 p2: a dark spot by a gable, wv-north-bridge-west x 844-855, y 94-102, (69,65,58) beside its front's
 // (86,80,68); wv-balmoral-east-end x 94-98, y 587-595): the cheeks, turned from the sun, at GABLET_CHEEK of the stone, so one head reads one tone
 const side0:Rgb=[color[0]*GABLET_CHEEK,color[1]*GABLET_CHEEK,color[2]*GABLET_CHEEK];
 // the gable's head at the plane k: a triangle, or `steps` crow steps a side (each standing over the roof line at its outer edge)
 // W31 pass 2 (own capture f3: the pinhole stayed at wv-north-bridge-side x 54-55, y 198: seen from the side, the line of sight
 // passed through a step's notch over the little roof's straight rake, a head of zero thickness): each tier's outer edge carries a
 // riser GABLET_BLOCK m deep into the roof behind its head, in the cheeks' stone, as a crow step is a block of stone; on the front head
 // only (a platform gable's back head looks away from the frozen views; +256 scene triangles, inside the w31 allocation)
 const riser=(a:number,ya:number,yb:number,k:number)=>{if(k!==0)return;const kb=k+(k===0?1:-1)*GABLET_BLOCK;for(const sa of [-1,1]){const q=[P(sa*a,k,ya),P(sa*a,kb,ya),P(sa*a,kb,yb),P(sa*a,k,yb)];
  front.poly(q,q.map(v=>[(v[0]-g.x)*-n[0]+(v[2]-g.z)*-n[1],v[1]] as [number,number]),{facing:[t[0]*sa,0,t[1]*sa],color:side0});}};
 const head=(k:number,face:V3,c:Rgb)=>{if(g.dutch&&!g.steps){const D=DUTCH_HEAD,y1=top+g.gable*D.shoulder,y2=top+g.gable*D.top,a=hw*D.neck,b=hw*D.cap;
   for(const fc of k===0?[face,behind]:[face]){const cc=fc===face?c:dark;
    front.poly([P(-hw,k,top),P(hw,k,top),P(hw,k,y1),P(-hw,k,y1)],[[0,0],[2*hw,0],[2*hw,y1-top],[0,y1-top]],{facing:fc,color:cc});
    // W31 pass 2 (GABLET_SEAM): the neck reaches down into the shoulder and up into the pediment, so neither foot is a T-junction
    const e1=y1-Math.min(GABLET_SEAM,(y1-top)/2),e2=y2+Math.min(GABLET_SEAM,(ridge-y2)*(1-a/Math.max(b,a+1e-6))*.9);
    front.poly([P(-a,k,e1),P(a,k,e1),P(a,k,e2),P(-a,k,e2)],[[hw-a,e1-top],[hw+a,e1-top],[hw+a,e2-top],[hw-a,e2-top]],{facing:fc,color:cc});
    front.poly([P(-b,k,y2),P(b,k,y2),P(0,k,ridge)],[[hw-b,y2-top],[hw+b,y2-top],[hw,g.gable]],{facing:fc,color:cc});}riser(hw,top,y1,k);riser(a,y1,y2,k);return;}
  if(!g.steps){front.poly([P(-hw,k,top),P(hw,k,top),P(0,k,ridge)],[[0,0],[2*hw,0],[hw,g.gable]],{facing:face,color:c});return;}
  // W31 pass 2 (landing scorer, waverley-w31-fabric-p1-cmp-score.md: a sky pinhole at a step's inner corner, wv-north-bridge-side x 57,
  // y 197): a step's foot corners lay on the step below's top edge (a T-junction the rasteriser cracks), so each step above the first
  // reaches GABLET_SEAM m down into the one below, coplanar in the same stone
  const s=hw/g.steps,r=g.gable/g.steps;for(let i=0;i<g.steps;i++){const a=hw-i*s,y0=top+i*r-(i?Math.min(GABLET_SEAM,r/2):0),y1=top+(i+1)*r,h=y1-y0;front.poly([P(-a,k,y0),P(a,k,y0),P(a,k,y1),P(-a,k,y1)],[[0,0],[2*a,0],[2*a,h],[0,h]],{facing:face,color:c});
   if(k===0)front.poly([P(-a,k,y0),P(a,k,y0),P(a,k,y1),P(-a,k,y1)],[[0,0],[2*a,0],[2*a,h],[0,h]],{facing:behind,color:dark});
   riser(a,top+i*r,y1,k);}};
 front.poly([P(-hw,0,g.y),P(hw,0,g.y),P(hw,0,top),P(-hw,0,top)],[[0,0],[2*hw,0],[2*hw,g.height],[0,g.height]],{facing,color});head(0,facing,color);
 const reach=Math.max(g.depth,30),kt=reachUp(at,g.x,g.z,n,top,reach),kr=reachUp(at,g.x,g.z,n,ridge,reach);
 for(const sa of [-1,1]){const side:V3=[t[0]*sa,0,t[1]*sa],a=sa*hw;
  // W19 p2 (landing scorer, w19 oldtown2 p1: grey humps at panorama x 147-187, y 397-404): cheeks and copes take the ashlar's map in
  // metres (one texel read flat grey)
  const kU=(q:V3[]):[number,number][]=>q.map(v=>[(v[0]-g.x)*-n[0]+(v[2]-g.z)*-n[1],v[1]]),pU=(q:V3[]):[number,number][]=>q.map(v=>[v[0],v[2]]);
  if(!g.depth){const ch=[P(a,0,g.y),P(a,0,top),P(a,kt,top)],rf=[P(a,0,top),P(0,0,ridge),P(0,kr,ridge),P(a,kt,top)];front.poly(ch,kU(ch),{facing:side,color:side0});
   roof.poly(rf,pU(rf),{facing:[t[0]*sa,1,t[1]*sa],color:slates});continue;}
  // over a platform: the cheek closes down onto the slope (from the wall head to where it meets the platform) and the platform
  const kp=reachUp(at,g.x,g.z,n,at(g.x-n[0]*g.depth,g.z-n[1]*g.depth)-.01,g.depth),yb=at(g.x+t[0]*a-n[0]*g.depth,g.z+t[1]*a-n[1]*g.depth);
  const cheek=[P(a,0,g.y),P(a,0,top),P(a,g.depth,top),P(a,g.depth,yb)];if(kp>.05)cheek.push(P(a,kp,at(g.x+t[0]*a-n[0]*kp,g.z+t[1]*a-n[1]*kp)));
  front.poly(cheek,kU(cheek),{facing:side,color:side0});
  const rf=[P(a,0,top),P(0,0,ridge),P(0,g.depth,ridge),P(a,g.depth,top)];roof.poly(rf,pU(rf),{facing:[t[0]*sa,1,t[1]*sa],color:slates});}
 if(g.depth){const yb=at(g.x-n[0]*g.depth,g.z-n[1]*g.depth);front.poly([P(-hw,g.depth,yb),P(hw,g.depth,yb),P(hw,g.depth,top),P(-hw,g.depth,top)],[[0,0],[2*hw,0],[2*hw,top-yb],[0,top-yb]],{facing:behind,color:dark});head(g.depth,behind,dark);}
 return front.triangles+roof.triangles-t0;
}
/** W28 C5 (waverley-city.ts ROOF_STOREY): a roof storey along a block's own outline, for a plan no rectangle fits (a curved street
 *  frontage): from every wall head a slate slope rises `rise` m inward to the edge of a level lead platform, the outline inset by
 *  rise / tan(pitch) (each edge offset inward, corners mitred). Returns the inset ring, or undefined where the inset is not a clean
 *  copy of the outline (an edge reversed or crossing another; the block then keeps its flat roof). */
export function ringInset(ring:readonly Pt[],inset:number):Pt[]|undefined{
 const r=cleanRing(ring),n=r.length;if(n<3)return undefined;
 let s=0;for(let i=0;i<n;i++){const a=r[i],b=r[(i+1)%n];s+=a[0]*b[1]-b[0]*a[1];}const k=s>0?1:-1; // inward is the left normal of a counter-clockwise (x,z) ring
 const lines=r.map((a,i)=>{const b=r[(i+1)%n],l=Math.hypot(b[0]-a[0],b[1]-a[1])||1,t:Pt=[(b[0]-a[0])/l,(b[1]-a[1])/l],m:Pt=[-t[1]*k,t[0]*k];return {p:[a[0]+m[0]*inset,a[1]+m[1]*inset] as Pt,t};});
 const out:Pt[]=[];
 for(let i=0;i<n;i++){const A=lines[(i+n-1)%n],B=lines[i],den=A.t[0]*B.t[1]-A.t[1]*B.t[0];
  if(Math.abs(den)<1e-6){out.push(B.p);continue;}
  const q=((B.p[0]-A.p[0])*B.t[1]-(B.p[1]-A.p[1])*B.t[0])/den,p:Pt=[A.p[0]+A.t[0]*q,A.p[1]+A.t[1]*q];
  if(Math.hypot(p[0]-r[i][0],p[1]-r[i][1])>Math.abs(inset)*4)return undefined;out.push(p);}
 for(let i=0;i<n;i++){const a=out[i],b=out[(i+1)%n],t=lines[i].t;if((b[0]-a[0])*t[0]+(b[1]-a[1])*t[1]<=0)return undefined;}
 const cross=(a:Pt,b:Pt,c:Pt,d:Pt)=>{const o=(p:Pt,q:Pt,x:Pt)=>(q[0]-p[0])*(x[1]-p[1])-(q[1]-p[1])*(x[0]-p[0]);return o(a,b,c)*o(a,b,d)<0&&o(c,d,a)*o(c,d,b)<0;};
 for(let i=0;i<n;i++)for(let j=i+2;j<n;j++){if(i===0&&j===n-1)continue;if(cross(out[i],out[(i+1)%n],out[j],out[(j+1)%n]))return undefined;}
 return out;
}
/** The ring roof's surface (ringInset): one slope quad a wall, the platform filled. */
export function ringRoof(batch:Batch,ring:readonly Pt[],inner:readonly Pt[],eave:number,top:number):void{
 const r=cleanRing(ring);
 for(let i=0;i<r.length;i++){const j=(i+1)%r.length,a=r[i],b=r[j],c=inner[j],d=inner[i];
  batch.poly([[a[0],eave,a[1]],[b[0],eave,b[1]],[c[0],top,c[1]],[d[0],top,d[1]]],[a,b,c,d],{facing:[0,1,0]});}
 for(const f of THREE.ShapeUtils.triangulateShape(inner.map(p=>new THREE.Vector2(...p)),[])){const p=f.map(i=>inner[i]);batch.tri(...p.map(q=>[q[0],top,q[1]] as V3) as [V3,V3,V3],p as [Pt,Pt,Pt],[0,1,0]);}
}
