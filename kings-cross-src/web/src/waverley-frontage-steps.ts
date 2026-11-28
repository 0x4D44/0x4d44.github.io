// W2 frontage: the Waverley Steps, from Princes Street down between the Balmoral (east) and Princes Mall (west) to the station.
// Plan: the OSM steps cover, way/577519823 (building=roof; ODbL), unchanged; the flights, landings and cover stand inside it.
// Form: R-wv1-d2 (wv1-d2-waverley-steps-escalator-2013.jpg, M J Richardson, CC BY-SA 2.0): stone stair flights with escalators
// beside them, glass-and-steel balustrades, under a glazed canopy carried on white tubular-steel "trees". Covered escalators fitted
// 2012-14 (Wikipedia, in refs/waverley/DIMENSIONS.md).
// ASSUMED: the stair dimensions follow the public-stair limits of the UK building regulations (rise 170 mm, going 300 mm, at most 12
// risers to a flight: Approved Document K, table 1.1 and para 1.14; Scottish Technical Handbook 4.3 is alike), landings at least
// 1.8 m; the stair sits on the ground under it (never below the scene's ground anywhere across the strip), so its flights fall where
// the ground falls; the west 55% is stair and the east part escalators (R-wv1-d2); the canopy 4.5 m over the highest tread within
// 8 m, trees on every second landing, paint and glass tones.
// The mall's side: R-wv1-d2 shows the mall's clad wall rising from the steps to the canopy along the edge the cover shares with the mall's
// OSM outline (relation/1113940). ASSUMED: the wall stands in the cover's west 3% (about 0.2 m), its 1.2 m panels and their warm
// timber-like tones (read off the photo; no brand or sign is drawn), and a stone plinth along either edge wherever the scene's ground,
// which rounds the cutting off, would stand above a tread (the plinth tops it by 5 cm). The city drape (lifted 0.25 m) is cut out over
// the cover (waverley-city.ts), so it never lies over the treads.
import type {Pt} from '../../core/geo.ts';
import type {Terrain} from '../../core/terrain.ts';
import type {Batch,Rgb,V3} from './materials.ts';
import {rgb} from './materials.ts';
import {bridgeFrame} from './waverley-frontage-bridges.ts';
import {obox,unit} from './waverley-frontage-mesh.ts';

export const WAVERLEY_STEPS={rise:.17,going:.3,flight:12,landing:1.8,clearance:4.5,stairShare:.55,escalator:[.6,.97] as const,tree:.2} as const;
export const STEPS_COLOURS={stone:0x8c8a86,nosing:0xd9b21a,escalator:0x3b3d40,steel:0xb9bec2,handrail:0x222426,tree:0xdfe2e2,mullion:0xc9cdcf,
 /** the mall's side (R-wv1-d2): warm timber panels of varying tone with dark vertical joints, a grey coping, a dark glazed band; tones ASSUMED */
 cladding:[0xb98a5e,0xa97c54,0xc4966a,0xb28259] as const,joint:0x4a3628,coping:0xa7a9a5,glazing:0x3c4544,
 /** the stair: risers a shade darker than the treads, a pale nosing on every step (ASSUMED) */
 riser:0x6d6b67,stepNosing:0xb4b1aa} as const;
/** The mall's wall along the steps: its share of the strip's width (from the west edge) and its panel width; the trees' facets. */
export const STEPS_WALL={share:.03,panel:1.2,treeSides:10} as const;
const C=(h:number):Rgb=>rgb(h);

export interface Tread {s0:number;s1:number;y:number;flight:boolean}
/**
 * The treads from the top (north) down: the longest flight of 3 to `flight` risers whose every tread clears the ground under it and is
 * followed by a landing that clears it too (or ends the strip); where none fits the landing runs on. `top(s0, s1)` is the highest
 * ground under the walking line between s0 and s1.
 */
export function layTreads(length:number,top:(s0:number,s1:number)=>number):Tread[]{
 const S=WAVERLEY_STEPS,out:Tread[]=[];let s=0,y=top(0,S.landing)+.02;
 // the head landing on Princes Street
 out.push({s0:0,s1:S.landing,y,flight:false});s=S.landing;
 const fits=(n:number)=>{if(s+n*S.going>length+1e-9)return false;
  for(let k=0;k<n;k++)if(y-(k+1)*S.rise<top(s+k*S.going,s+(k+1)*S.going)+.02)return false;
  const after=s+n*S.going;return after>=length-1e-9||y-n*S.rise>=top(after,Math.min(length,after+S.landing))+.02;};
 while(s<length-1e-6){
  let n=S.flight;while(n>=3&&!fits(n))n--;
  if(n>=3){for(let k=0;k<n;k++)out.push({s0:s+k*S.going,s1:s+(k+1)*S.going,y:y-(k+1)*S.rise,flight:true});s+=n*S.going;y-=n*S.rise;
   const s1=Math.min(length,s+S.landing);out.push({s0:s,s1,y,flight:false});s=s1;}
  else{const s1=Math.min(length,s+S.going),last=out[out.length-1];last.s1=s1;s=s1;}
 }
 return out;
}

/**
 * The steps' cutting (R-wv1-d2): from the head landing the stair falls in full flights all the way to the station, as the photo looks
 * straight down flights and escalators from Princes Street. The context DTM (16 m nodes) rounds the cutting between the hotel and the
 * mall off into a near-flat first 24 m, so the treads are planned from the head and foot levels alone and the drawn ground is cut below
 * them (stepsCutting). ASSUMED: a 3 m head landing; flights of up to 12 equal risers (at most 170 mm, Approved Document K) on 300 mm
 * goings, the landings between them of equal length (at least 1.8 m), and the cut 1.5 m wider than the cover each side, under the
 * hotel's and the mall's walls, so no drawn ground facet slopes into the strip.
 */
export const STEPS_CUTTING={head:3,depth:.3,margin:1.5} as const;
export interface StepsPlan {/** the ground the plan was made over, before the cut */uncut:Pick<Terrain,'heightAt'|'rangeUnder'>;treads:Tread[];frame:ReturnType<typeof bridgeFrame>;/** the cut ground's height here, or null outside the cut */floor(x:number,z:number):number|null}
/** The treads planned from the head and foot of the cover (`ground` uncut), or null where full flights do not fit. */
export function waverleyStepsPlan(ring:readonly Pt[],ground:Pick<Terrain,'heightAt'|'rangeUnder'>):StepsPlan|null{
 const S=WAVERLEY_STEPS,C2=STEPS_CUTTING,f=bridgeFrame(ring),L=f.length;
 const top=(s0:number,s1:number)=>{let y=-Infinity;for(let s=s0;s<=s1+1e-9;s+=.15)for(const t of [.2,.35,.5,.65,.8]){const p=f.at(Math.min(s,L),t);y=Math.max(y,ground.heightAt(p[0],p[1]));}return y;};
 const y0=top(0,S.landing)+.02,y1=top(L-S.landing,L)+.02,n=Math.ceil((y0-y1)/S.rise-1e-9),flights=Math.ceil(n/S.flight);
 if(n<3*flights)return null;
 const rise=(y0-y1)/n,landing=flights>1?(L-C2.head-S.landing-n*S.going)/(flights-1):0;
 if(flights>1&&landing<S.landing)return null;
 const treads:Tread[]=[{s0:0,s1:C2.head,y:y0,flight:false}];let s:number=C2.head,y=y0;
 for(let k=0;k<flights;k++){const m=Math.floor(n/flights)+(k<n%flights?1:0);
  for(let j=0;j<m;j++){y-=rise;treads.push({s0:s,s1:s+S.going,y,flight:true});s+=S.going;}
  const s1=k<flights-1?s+landing:L;treads.push({s0:s,s1,y,flight:false});s=s1;}
 // (x, z) to the strip's (s, t): the nearest of its cross-sections every 0.25 m
 const cuts:{s:number;a:Pt;b:Pt}[]=[];for(let q=0;q<=L+1e-9;q+=.25)cuts.push({s:Math.min(q,L),a:f.at(Math.min(q,L),0),b:f.at(Math.min(q,L),1)});
 const xs=cuts.flatMap(c=>[c.a[0],c.b[0]]),zs=cuts.flatMap(c=>[c.a[1],c.b[1]]),M=C2.margin+.5;
 const box=[Math.min(...xs)-M,Math.max(...xs)+M,Math.min(...zs)-M,Math.max(...zs)+M];
 const floor=(x:number,z:number)=>{
  if(x<box[0]||x>box[1]||z<box[2]||z>box[3])return null;
  let best=Infinity,at=cuts[0];for(const c of cuts){const d=Math.abs((c.b[0]-c.a[0])*(z-c.a[1])-(c.b[1]-c.a[1])*(x-c.a[0]))/Math.hypot(c.b[0]-c.a[0],c.b[1]-c.a[1]);if(d<best){best=d;at=c;}}
  if(best>.2||at.s<C2.head)return null;
  const w=Math.hypot(at.b[0]-at.a[0],at.b[1]-at.a[1]),t=((x-at.a[0])*(at.b[0]-at.a[0])+(z-at.a[1])*(at.b[1]-at.a[1]))/(w*w);
  if(t<-C2.margin/w||t>1+C2.margin/w)return null;
  const tr=treads.find(q=>at.s>=q.s0-1e-9&&at.s<=q.s1+1e-9)!;return tr.y-C2.depth;};
 return {uncut:ground,treads,frame:f,floor};
}
/** The field with the steps' cutting: never above the plan's floor inside the cut, refined to 1 m there so the cut keeps its edges. */
export function stepsCutting<T extends Pick<Terrain,'extent'|'heightAt'|'stepIn'>>(field:T,plan:StepsPlan):Pick<Terrain,'extent'|'heightAt'|'stepIn'>{
 const xs=plan.frame.west.concat(plan.frame.east).map(p=>p[0]),zs=plan.frame.west.concat(plan.frame.east).map(p=>p[1]),M=STEPS_CUTTING.margin+2;
 const near=(x0:number,z0:number,x1:number,z1:number)=>x1>=Math.min(...xs)-M&&x0<=Math.max(...xs)+M&&z1>=Math.min(...zs)-M&&z0<=Math.max(...zs)+M;
 return {extent:field.extent,
  heightAt:(x,z)=>{const h=field.heightAt(x,z),c=plan.floor(x,z);return c===null?h:Math.min(h,c);},
  stepIn:(x0,z0,x1,z1)=>near(x0,z0,x1,z1)?Math.min(1,field.stepIn(x0,z0,x1,z1)):field.stepIn(x0,z0,x1,z1)};
}

export interface StepsInput {ring:Pt[];ground:Pick<Terrain,'heightAt'>;/** the mall's OSM outline: the wall runs where the strip's west edge lies on it */mall?:readonly Pt[];/** the planned treads (waverleyStepsPlan), laid over the cut ground */plan?:StepsPlan|null}
const segDist=(p:Pt,a:Pt,b:Pt)=>{const dx=b[0]-a[0],dz=b[1]-a[1],t=Math.max(0,Math.min(1,((p[0]-a[0])*dx+(p[1]-a[1])*dz)/(dx*dx+dz*dz||1)));return Math.hypot(p[0]-a[0]-t*dx,p[1]-a[1]-t*dz);};
/** A round tube of `sides` facets from p to q, radius r, open-ended. */
function tube(b:Batch,p:V3,q:V3,r:number,sides:number,col:Rgb){
 const d=unit([q[0]-p[0],q[1]-p[1],q[2]-p[2]]),u=unit(Math.abs(d[1])<.9?[d[2],0,-d[0]]:[1,0,0]),w:V3=[d[1]*u[2]-d[2]*u[1],d[2]*u[0]-d[0]*u[2],d[0]*u[1]-d[1]*u[0]];
 const dirAt=(a:number):V3=>[u[0]*Math.cos(a)+w[0]*Math.sin(a),u[1]*Math.cos(a)+w[1]*Math.sin(a),u[2]*Math.cos(a)+w[2]*Math.sin(a)];
 for(let i=0;i<sides;i++){const a0=i*2*Math.PI/sides,a1=(i+1)*2*Math.PI/sides,n0=dirAt(a0),n1=dirAt(a1),at=(c:V3,n:V3):V3=>[c[0]+n[0]*r,c[1]+n[1]*r,c[2]+n[2]*r];
  b.poly([at(p,n0),at(p,n1),at(q,n1),at(q,n0)],undefined,{normals:[n0,n1,n1,n0],color:col});}// smooth-shaded, so it reads round
}
/** The steps: stone flights and landings, escalators beside the flights, balustrades, and the glazed canopy on its trees. */
export function waverleySteps(paint:Batch,glass:Batch,input:StepsInput){
 const S=WAVERLEY_STEPS,f=bridgeFrame(input.ring),g=input.ground,up:V3=[0,1,0];
 // the ground under the walking line (the middle 60% of the strip) between s0 and s1, sampled every 0.15 m along; the strip's edges stand
 // against the hotel's and the mall's walls, where the ground model rounds the cutting off, so a stone cheek wall takes them (below)
 const sample=(s0:number,s1:number)=>{const out:number[]=[],n=Math.max(2,Math.ceil((s1-s0)/.15));
  for(let k=0;k<=n;k++)for(const t of [.2,.35,.5,.65,.8]){const p=f.at(Math.max(0,Math.min(f.length,s0+(s1-s0)*k/n)),t);out.push(g.heightAt(p[0],p[1]));}return out;};
 const top=(s0:number,s1:number)=>Math.max(...sample(s0,s1)),low=(s0:number,s1:number)=>Math.min(...sample(s0,s1));
 const treads=input.plan?input.plan.treads.map(t=>({...t})):layTreads(f.length,top);
 const box=(s0:number,s1:number,t0:number,t1:number,y0:number,y1:number,col:Rgb)=>{
  const sm=(s0+s1)/2,tm=(t0+t1)/2,c=f.at(sm,tm),w=f.width(sm),ax=unit([f.at(s1,tm)[0]-f.at(s0,tm)[0],0,f.at(s1,tm)[1]-f.at(s0,tm)[1]]),az=unit([f.at(sm,t1)[0]-f.at(sm,t0)[0],0,f.at(sm,t1)[1]-f.at(sm,t0)[1]]);
  obox(paint,[c[0],(y0+y1)/2,c[1]],ax,up,az,[(s1-s0)/2,(y1-y0)/2,(t1-t0)*w/2],col);
 };
 const flights:{s0:number;s1:number;y0:number;y1:number}[]=[];
 for(const [i,tr] of treads.entries()){
  const foot=low(tr.s0,tr.s1)-.3,stone=C(STEPS_COLOURS.stone);
  if(tr.flight){
   box(tr.s0,tr.s1,.03,S.stairShare,foot,tr.y,stone);
   box(tr.s0,tr.s1,S.escalator[0],S.escalator[1],foot,tr.y-.02,C(STEPS_COLOURS.escalator));
   const prev=treads[i-1];if(!prev.flight)flights.push({s0:tr.s0,s1:tr.s0,y0:prev.y,y1:tr.y});const fl=flights[flights.length-1];fl.s1=tr.s1;fl.y1=tr.y;
  }else box(tr.s0,tr.s1,.03,.97,foot,tr.y,stone);
 }
 // the escalators run as smooth inclines over their stepped base: the moving deck from the flight's head to its foot, its steel sides
 // closing the sawtooth between the incline and the treads under it (R-wv1-d2)
 for(const fl of flights){const [t0,t1]=S.escalator,q=(s:number,t:number,y:number):V3=>{const p=f.at(s,t);return [p[0],y,p[1]];};
  const line=(s:number)=>fl.y0+(fl.y1-fl.y0)*(s-fl.s0)/(fl.s1-fl.s0);
  paint.poly([q(fl.s0,t0,fl.y0+.01),q(fl.s0,t1,fl.y0+.01),q(fl.s1,t1,fl.y1+.01),q(fl.s1,t0,fl.y1+.01)],undefined,{facing:[0,1,0],color:C(STEPS_COLOURS.escalator)});
  for(const tr of treads)if(tr.flight&&tr.s0>=fl.s0-1e-9&&tr.s1<=fl.s1+1e-9)for(const [t,sd] of [[t0,-1],[t1,1]] as [number,number][]){
   const n=unit([f.at(tr.s0,t1)[0]-f.at(tr.s0,t0)[0],0,f.at(tr.s0,t1)[1]-f.at(tr.s0,t0)[1]]);
   paint.poly([q(tr.s0,t,line(tr.s0)+.01),q(tr.s1,t,line(tr.s1)+.01),q(tr.s1,t,tr.y-.03),q(tr.s0,t,tr.y-.03)],undefined,{normal:[n[0]*sd,0,n[2]*sd],color:C(STEPS_COLOURS.steel)});}
 }
 // the mall's wall: the s range where the strip's west edge lies on the mall's outline (within 0.5 m)
 let w0=Infinity,w1=-Infinity;
 if(input.mall){const m=input.mall;for(let s=0;s<=f.length+1e-9;s+=.25){const p=f.at(Math.min(s,f.length),0);if(m.some((a,i)=>segDist(p,a,m[(i+1)%m.length])<.5)){w0=Math.min(w0,s);w1=Math.max(w1,Math.min(s,f.length));}}
  if(w1>=f.length-.25)w1=f.length;
  // R-wv1-d2: the mall's wall and its entrance stand beside the head landing too, so the wall runs from the head (ASSUMED)
  if(w0<=STEPS_CUTTING.head+1)w0=0;}
 // the cheek walls along both edges: from under the tread to the handrail or the ground beside it, whichever is higher (ASSUMED 0.4 m thick);
 // on the west, only where the mall's wall does not take the edge
 for(const tr of treads)for(const [t0,t1] of [[0,.03],[.97,1]] as [number,number][]){if(t0===0&&tr.s0>=w0-1e-9&&tr.s1<=w1+1e-9)continue;let gy=-Infinity;
  for(let k=0;k<=4;k++){const sk=tr.s0+(tr.s1-tr.s0)*k/4,o=(STEPS_CUTTING.margin+1.7)/f.width(sk),p=f.at(sk,(t0+t1)/2),q=f.at(sk,t0<.5?0:1),r=f.at(sk,t0<.5?-o:1+o);gy=Math.max(gy,g.heightAt(p[0],p[1]),g.heightAt(q[0],q[1]),input.plan?g.heightAt(r[0],r[1]):-Infinity);}
  box(tr.s0,tr.s1,t0,t1,low(tr.s0,tr.s1)-.3,Math.max(tr.y+1.1,gy+.15),C(STEPS_COLOURS.stone));}
 // the plinths: along either edge band, wherever the ground stands above the tread, a stone plinth 5 cm over it
 const plinths:{s0:number;s1:number;t0:number;t1:number;y:number}[]=[];
 for(const tr of treads)for(const [t0,t1] of [[STEPS_WALL.share,.2],[.8,.97]] as [number,number][]){let gy=-Infinity;
  for(let k=0;k<=6;k++)for(let j=0;j<=4;j++){const p=f.at(tr.s0+(tr.s1-tr.s0)*k/6,t0+(t1-t0)*j/4);gy=Math.max(gy,g.heightAt(p[0],p[1]));}
  if(gy>tr.y-.005){const y=gy+.05;box(tr.s0,tr.s1,t0,t1,low(tr.s0,tr.s1)-.3,y,C(STEPS_COLOURS.stone));plinths.push({s0:tr.s0,s1:tr.s1,t0,t1,y});}}
 // risers a shade darker than the treads and a pale nosing on every step, so the flights read as steps (R-wv1-d2)
 for(const [i,tr] of treads.entries()){if(!tr.flight)continue;const prev=treads[i-1],a0=f.at(tr.s0,.03),a1=f.at(tr.s0,S.stairShare),b0=f.at(tr.s0+.3,.03);
  // the riser is the downhill face of the step above, at s0: seen from below, not from the head
  const down:V3=unit([b0[0]-a0[0],0,b0[1]-a0[1]]),o=(p:Pt,y:number):V3=>[p[0]+down[0]*.008,y,p[1]+down[2]*.008];
  paint.poly([o(a0,tr.y),o(a1,tr.y),o(a1,prev.y-.03),o(a0,prev.y-.03)],undefined,{normal:down,color:C(STEPS_COLOURS.riser)});
  box(tr.s0,tr.s0+.04,.03,S.stairShare,tr.y-.01,tr.y+.004,C(STEPS_COLOURS.stepNosing));}
 // nosings: a yellow strip at the top and foot of every flight (R-wv1-d2)
 for(const fl of flights)for(const [s,y] of [[fl.s0,fl.y0],[fl.s1-S.going,fl.y1+S.rise]] as [number,number][])box(s,s+.05,.03,S.stairShare,y-.01,y+.006,C(STEPS_COLOURS.nosing));
 // balustrades either side of each escalator: glass panel and a black handrail, following the flight's pitch
 // R-wv1-d2: a pair of escalators, so a balustrade on either side and one down the middle between them
 for(const fl of flights)for(const t of [S.stairShare+.02,(S.escalator[0]+S.escalator[1])/2,S.escalator[1]-.005]){
  const a=f.at(fl.s0,t),b=f.at(fl.s1,t),n=50;
  const pt=(p:Pt,y:number):V3=>[p[0],y,p[1]];
  glass.poly([pt(a,fl.y0),pt(b,fl.y1),pt(b,fl.y1+1.0),pt(a,fl.y0+1.0)],undefined,{normal:unit([-(b[1]-a[1]),0,b[0]-a[0]])});
  for(let k=0;k<n;k++){const p=f.at(fl.s0+(fl.s1-fl.s0)*k/n,t),q=f.at(fl.s0+(fl.s1-fl.s0)*(k+1)/n,t),y0=fl.y0+(fl.y1-fl.y0)*k/n+1.0,y1=fl.y0+(fl.y1-fl.y0)*(k+1)/n+1.0;
   obox(paint,[(p[0]+q[0])/2,(y0+y1)/2+.04,(p[1]+q[1])/2],unit([q[0]-p[0],y1-y0,q[1]-p[1]]),up,unit([-(q[1]-p[1]),0,q[0]-p[0]]),[Math.hypot(q[0]-p[0],y1-y0,q[1]-p[1])/2,.05,.06],C(STEPS_COLOURS.handrail));}
 }
 // the canopy: knots every 4 m along the strip, each 4.5 m over the highest tread within 8 m; a low ridge on the centreline
 const level=(s:number)=>{let y=-Infinity;for(const tr of treads)if(tr.s1>=s-8&&tr.s0<=s+8)y=Math.max(y,tr.y);return y;};
 const knots:number[]=[];for(let s=0;s<f.length;s+=4)knots.push(s);knots.push(f.length);
 const ch=knots.map(s=>level(s)+S.clearance);
 for(let i=1;i<ch.length;i++)ch[i]=Math.min(ch[i],ch[i-1]);// never rising toward the foot
 for(let i=0;i+1<knots.length;i++){
  const s0=knots[i],s1=knots[i+1],y0=ch[i],y1=ch[i+1],row=(s:number,t:number,y:number):V3=>{const p=f.at(s,t);return [p[0],y,p[1]];};
  for(const [ta,tb,ra,rb] of [[.02,.5,0,.5],[.5,.98,.5,0]] as [number,number,number,number][]){
   const q=[row(s0,ta,y0+ra),row(s1,ta,y1+ra),row(s1,tb,y1+rb),row(s0,tb,y0+rb)];glass.poly(q,undefined,{facing:[0,1,0]});// one face: the glass material is two-sided
  }
  for(const t of [.02,.5,.98]){const a=row(s0,t,y0+(t===.5?.5:0)),b=row(s1,t,y1+(t===.5?.5:0));
   obox(paint,[(a[0]+b[0])/2,(a[1]+b[1])/2-.06,(a[2]+b[2])/2],unit([b[0]-a[0],b[1]-a[1],b[2]-a[2]]),up,unit([-(b[2]-a[2]),0,b[0]-a[0]]),[Math.hypot(b[0]-a[0],b[1]-a[1],b[2]-a[2])/2,.07,.07],C(STEPS_COLOURS.mullion));}
  const a=row(s0,.02,y0),b=row(s0,.98,y0);obox(paint,[(a[0]+b[0])/2,y0+.2,(a[2]+b[2])/2],unit([b[0]-a[0],0,b[2]-a[2]]),up,unit([-(b[2]-a[2]),0,b[0]-a[0]]),[f.width(s0)*.48,.09,.07],C(STEPS_COLOURS.mullion));
 }
 // the trees: a round white tube on every second landing's centre, splaying in six round arms to the canopy (R-wv1-d2)
 const trees:{x:number;z:number;y0:number;y1:number;arms:number}[]=[],white=C(STEPS_COLOURS.tree),TS=STEPS_WALL.treeSides;
 const eave=(s:number)=>{let i=0;while(i+1<knots.length-1&&knots[i+1]<s)i++;return ch[i]+(ch[i+1]-ch[i])*(s-knots[i])/(knots[i+1]-knots[i]);};
 treads.filter(t=>!t.flight&&t.s1-t.s0>=S.landing-1e-6).forEach((tr,k)=>{
  if(k%2)return;const s=(tr.s0+tr.s1)/2,c=f.at(s,.5),yc=eave(s),fork=tr.y+(yc-tr.y)*.55;
  tube(paint,[c[0],tr.y,c[1]],[c[0],fork+S.tree,c[1]],S.tree,TS,white);
  const arms:[number,number][]=[[-1.6,.3],[1.6,.3],[-1.6,-.3],[1.6,-.3],[-2.4,0],[2.4,0]];
  for(const [ds,dt] of arms){const e=f.at(s+ds,.5+dt),top:V3=[e[0],yc+.45-Math.abs(dt)*.9,e[1]];tube(paint,[c[0],fork,c[1]],top,S.tree*.6,8,white);}
  trees.push({x:c[0],z:c[1],y0:tr.y,y1:yc,arms:arms.length});
 });
 // the mall's wall on the west edge, panel by panel from under the treads up to the canopy's eave; its inner face toward the steps, its
 // outer face toward the mall's terrace (above which it closes the canopy's west side)
 const wall:{s0:number;s1:number;panels:{s0:number;s1:number;y0:number;top0:number;top1:number}[]}={s0:w0,s1:w1,panels:[]};
 if(w1>w0){const cuts=[w0,...knots.filter(k=>k>w0+1e-6&&k<w1-1e-6),w1],tW=STEPS_WALL.share;let n=0;
  for(let i=0;i+1<cuts.length;i++){const m=Math.max(1,Math.round((cuts[i+1]-cuts[i])/STEPS_WALL.panel));
   for(let j=0;j<m;j++){const s0=cuts[i]+(cuts[i+1]-cuts[i])*j/m,s1=cuts[i]+(cuts[i+1]-cuts[i])*(j+1)/m,top0=eave(s0),top1=eave(s1);
    let y0=low(s0,s1)-.3;for(const tr of treads)if(tr.s1>s0&&tr.s0<s1)y0=Math.min(y0,tr.y-.3);
    const q=(s:number,t:number,y:number):V3=>{const p=f.at(s,t);return [p[0],y,p[1]];},col=C(STEPS_COLOURS.cladding[[0,2,1,3,2,0,3,1][n++%8]]);
    const inward=unit([f.at(s0,1)[0]-f.at(s0,0)[0],0,f.at(s0,1)[1]-f.at(s0,0)[1]]),along=unit([f.at(s1,0)[0]-f.at(s0,0)[0],0,f.at(s1,0)[1]-f.at(s0,0)[1]]);
    paint.poly([q(s0,tW,y0),q(s0,tW,top0),q(s1,tW,top1),q(s1,tW,y0)],undefined,{normal:inward,color:col});
    paint.poly([q(s0,0,y0),q(s1,0,y0),q(s1,0,top1),q(s0,0,top0)],undefined,{normal:[-inward[0],0,-inward[2]],color:col});
    paint.poly([q(s0,0,top0),q(s1,0,top1),q(s1,tW,top1),q(s0,tW,top0)],undefined,{facing:[0,1,0],color:col});
    if(j===0&&i===0||j===m-1&&i===cuts.length-2){const se=j===0&&i===0?s0:s1,te=se===s0?top0:top1,sg=se===s0?-1:1;
     paint.poly([q(se,0,y0),q(se,tW,y0),q(se,tW,te),q(se,0,te)],undefined,{normal:[along[0]*sg,0,along[2]*sg],color:col});}
    // on the steps' face: a dark vertical joint at each panel's edge, a glazed band 1.1-2.3 m under the eave (so it runs parallel to the
    // canopy, one smooth slope, never stepping with the treads), and a coping along the top
    const o=(s:number,k:number)=>tW+k/f.width(s);
    paint.poly([q(s0,o(s0,.012),y0),q(s0,o(s0,.012),top0-.28),q(s0+.03,o(s0,.012),top0-.28),q(s0+.03,o(s0,.012),y0)],undefined,{normal:inward,color:C(STEPS_COLOURS.joint)});
    paint.poly([q(s0,o(s0,.006),top0-2.3),q(s0,o(s0,.006),top0-1.1),q(s1,o(s1,.006),top1-1.1),q(s1,o(s1,.006),top1-2.3)],undefined,{normal:inward,color:C(STEPS_COLOURS.glazing)});
    paint.poly([q(s0,tW+.025/f.width(s0),top0-.28),q(s0,tW+.025/f.width(s0),top0),q(s1,tW+.025/f.width(s1),top1),q(s1,tW+.025/f.width(s1),top1-.28)],undefined,{normal:inward,color:C(STEPS_COLOURS.coping)});
    paint.poly([q(s0,tW+.025/f.width(s0),top0-.28),q(s1,tW+.025/f.width(s1),top1-.28),q(s1,tW,top1-.28),q(s0,tW,top0-.28)],undefined,{facing:[0,-1,0],color:C(STEPS_COLOURS.coping)});
    wall.panels.push({s0,s1,y0,top0,top1});}}}
 return {frame:f,treads,flights,canopy:knots.map((s,i)=>({s,y:ch[i]})),trees,wall,plinths};
}
