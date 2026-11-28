// W2 frontage: the Waverley Steps, from Princes Street down between the Balmoral (east) and Princes Mall (west) to the station.
// Plan: the OSM steps cover, way/577519823 (building=roof; ODbL), unchanged; the flights, landings and cover stand inside it.
// Form: R-wv1-d2 (wv1-d2-waverley-steps-escalator-2013.jpg, M J Richardson, CC BY-SA 2.0): stone stair flights with escalators
// beside them, glass-and-steel balustrades, under a glazed canopy carried on white tubular-steel "trees". Covered escalators fitted
// 2012-14 (Wikipedia, in refs/waverley/DIMENSIONS.md).
// ASSUMED: the stair dimensions follow the public-stair limits of the UK building regulations (rise 170 mm, going 300 mm, at most 12
// risers to a flight: Approved Document K, table 1.1 and para 1.14; Scottish Technical Handbook 4.3 is alike), landings at least
// 1.8 m; the stair sits on the ground under it (never below the scene's ground anywhere across the strip), so its flights fall where
// the ground falls; stairs either side and the pair of escalators in the middle (two 1.1 m units on the 6.3 m strip) (R-wv1-d2: the escalators run down the middle with
// a stair flight each side); the canopy 4.5 m over the highest tread within 8 m, a shallow barrel across the strip (R-wv2-b3: curved
// glass), trees on every second landing below the head, paint and glass tones.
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

export const WAVERLEY_STEPS={rise:.17,going:.3,flight:12,landing:1.8,clearance:4.5,stairs:[[.03,.31],[.69,.97]] as const,escalator:[.33,.67] as const,tree:.22,barrel:.7} as const;
export const STEPS_COLOURS={stone:0x8c8a86,nosing:0xd9b21a,escalator:0x3b3d40,steel:0xb9bec2,handrail:0x222426,tree:0xdfe2e2,mullion:0xc9cdcf,
 /** the mall's side (R-wv1-d2): warm timber panels of varying tone with dark vertical joints, a grey coping, a pale glazed band (a dark
  *  one read as a black stripe the photo does not show); tones ASSUMED */
 cladding:[0xb98a5e,0xa97c54,0xc4966a,0xb28259] as const,joint:0x4a3628,coping:0xa7a9a5,glazing:0x9fb3b2,
 /** the head's glazed screen (R-wv2-b3): tinted glass, darker low and catching the sky high, so it reads as glass and hides the terrace */
 screen:[0x4c5c5e,0x7d9497] as const,
 /** the stair: risers a shade darker than the treads, a pale nosing on every step (ASSUMED) */
 riser:0x6d6b67,stepNosing:0x56534e,
 /** the canopy lamps under the eave (ASSUMED) */lamp:0xe8e4d8,
 /** the escalator newels: brushed steel, lighter than the balustrade (ASSUMED) */newel:0xc4c8cc} as const;
/** The mall's wall along the steps: its share of the strip's width (from the west edge) and its panel width; the trees' facets. */
export const STEPS_WALL={share:.03,panel:1.2,treeSides:10,/** the head's glazed run, where the timber stops at the terrace (ASSUMED) */headGlass:11} as const;// (s 0-10.4 is in plain sight of Princes Street past the hotel's north-west corner)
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

export interface StepsInput {ring:Pt[];ground:Pick<Terrain,'heightAt'>;/** the mall's terrace (its roof, at Princes Street): the timber wall stops there and glass closes it above */mallRoof?:number;/** the mall's OSM outline: the wall runs where the strip's west edge lies on it */mall?:readonly Pt[];/** the planned treads (waverleyStepsPlan), laid over the cut ground */plan?:StepsPlan|null}
const segDist=(p:Pt,a:Pt,b:Pt)=>{const dx=b[0]-a[0],dz=b[1]-a[1],t=Math.max(0,Math.min(1,((p[0]-a[0])*dx+(p[1]-a[1])*dz)/(dx*dx+dz*dz||1)));return Math.hypot(p[0]-a[0]-t*dx,p[1]-a[1]-t*dz);};
/** A round tube of `sides` facets from p to q, radius r, open-ended. */
function tube(b:Batch,p:V3,q:V3,r:number,sides:number,col:Rgb){
 const d=unit([q[0]-p[0],q[1]-p[1],q[2]-p[2]]),u=unit(Math.abs(d[1])<.9?[d[2],0,-d[0]]:[1,0,0]),w:V3=[d[1]*u[2]-d[2]*u[1],d[2]*u[0]-d[0]*u[2],d[0]*u[1]-d[1]*u[0]];
 const dirAt=(a:number):V3=>[u[0]*Math.cos(a)+w[0]*Math.sin(a),u[1]*Math.cos(a)+w[1]*Math.sin(a),u[2]*Math.cos(a)+w[2]*Math.sin(a)];
 for(let i=0;i<sides;i++){const a0=i*2*Math.PI/sides,a1=(i+1)*2*Math.PI/sides,n0=dirAt(a0),n1=dirAt(a1),at=(c:V3,n:V3):V3=>[c[0]+n[0]*r,c[1]+n[1]*r,c[2]+n[2]*r];
  b.poly([at(p,n0),at(p,n1),at(q,n1),at(q,n0)],undefined,{normals:[n0,n1,n1,n0],color:col});}// smooth-shaded, so it reads round
}
/** The steps: stone flights and landings, escalators between the flights, balustrades, and the glazed canopy on its trees; the mall's
 *  wall goes in `wallBatch` (its own mesh, so the night can light it from the canopy lamps). */
export function waverleySteps(paint:Batch,glass:Batch,input:StepsInput,wallBatch:Batch=paint){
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
   for(const [t0,t1] of S.stairs)box(tr.s0,tr.s1,t0,t1,foot,tr.y,stone);
   box(tr.s0,tr.s1,S.stairs[0][1],S.stairs[1][0],foot,tr.y-.02,C(STEPS_COLOURS.escalator));
   const prev=treads[i-1];if(!prev.flight)flights.push({s0:tr.s0,s1:tr.s0,y0:prev.y,y1:tr.y});const fl=flights[flights.length-1];fl.s1=tr.s1;fl.y1=tr.y;
  }else box(tr.s0,tr.s1,.03,.97,foot,tr.y,stone);
 }
 // the escalators: two units, each a dark belt with steel tread lines (below), steel sides closing the sawtooth between the pitch line
 // and the treads (R-wv1-d2)
 for(const fl of flights){const [t0,t1]=S.escalator,q=(s:number,t:number,y:number):V3=>{const p=f.at(s,t);return [p[0],y,p[1]];};
  const line=(s:number)=>fl.y0+(fl.y1-fl.y0)*(s-fl.s0)/(fl.s1-fl.s0);
  // the head-landing eye looks almost along the pitch (0.59 against 0.57), so the treads proper hide under the landing lip: each unit's
  // dark moving belt is drawn on the pitch line with a steel tread line every 0.4 m, which reads from there (R-wv1-d2)
  for(const [u0,u1] of [[t0+.005,.495],[.505,t1-.005]]){
   paint.poly([q(fl.s0,u0,fl.y0+.012),q(fl.s0,u1,fl.y0+.012),q(fl.s1,u1,fl.y1+.012),q(fl.s1,u0,fl.y1+.012)],undefined,{facing:[0,1,0],color:C(STEPS_COLOURS.handrail)});
   for(let s=fl.s0+.2;s<fl.s1-.1;s+=.4){const y=(x:number)=>line(x)+.02;
    paint.poly([q(s,u0,y(s)),q(s,u1,y(s)),q(s+.06,u1,y(s+.06)),q(s+.06,u0,y(s+.06))],undefined,{facing:[0,1,0],color:C(STEPS_COLOURS.steel)});}}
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
 // risers a shade darker than the treads, and a dark nosing on every step's front edge: from the head the eye looks down over the
 // nosings, never at a riser, so the line at each edge is what makes the flight read as steps (R-wv1-d2)
 for(const [i,tr] of treads.entries()){if(!tr.flight)continue;const prev=treads[i-1];
  for(const [t0,t1] of S.stairs){const a0=f.at(tr.s0,t0),a1=f.at(tr.s0,t1),b0=f.at(tr.s0+.3,t0);
   // the riser is the downhill face of the step above, at s0: seen from below, not from the head
   const down:V3=unit([b0[0]-a0[0],0,b0[1]-a0[1]]),o=(p:Pt,y:number):V3=>[p[0]+down[0]*.008,y,p[1]+down[2]*.008];
   paint.poly([o(a0,tr.y),o(a1,tr.y),o(a1,prev.y-.03),o(a0,prev.y-.03)],undefined,{normal:down,color:C(STEPS_COLOURS.riser)});
   box(tr.s1-.05,tr.s1,t0,t1,tr.y-.01,tr.y+.004,C(STEPS_COLOURS.stepNosing));}}
 // nosings: a yellow strip at the top and foot of every flight (R-wv1-d2)
 for(const fl of flights)for(const [s,y] of [[fl.s0,fl.y0],[fl.s1-S.going,fl.y1+S.rise]] as [number,number][])for(const [t0,t1] of S.stairs)box(s,s+.05,t0,t1,y-.01,y+.006,C(STEPS_COLOURS.nosing));
 // balustrades either side of the escalators: glass panel and a black handrail, following the flight's pitch
 // R-wv1-d2: a pair of escalators in the middle, so a balustrade on either side and one down the middle between them
 for(const fl of flights)for(const t of [S.stairs[0][1]+.01,(S.escalator[0]+S.escalator[1])/2,S.stairs[1][0]-.01]){
  const a=f.at(fl.s0,t),b=f.at(fl.s1,t),n=4;// the pitch line is straight: four pieces follow the strip's slight curve in plan (50 cost 14,000 triangles)
  const pt=(p:Pt,y:number):V3=>[p[0],y,p[1]];
  glass.poly([pt(a,fl.y0),pt(b,fl.y1),pt(b,fl.y1+1.0),pt(a,fl.y0+1.0)],undefined,{normal:unit([-(b[1]-a[1]),0,b[0]-a[0]])});
  for(let k=0;k<n;k++){const p=f.at(fl.s0+(fl.s1-fl.s0)*k/n,t),q=f.at(fl.s0+(fl.s1-fl.s0)*(k+1)/n,t),y0=fl.y0+(fl.y1-fl.y0)*k/n+1.0,y1=fl.y0+(fl.y1-fl.y0)*(k+1)/n+1.0;
   const d=unit([q[0]-p[0],y1-y0,q[1]-p[1]]),side=unit([-(q[1]-p[1]),0,q[0]-p[0]]),hl=Math.hypot(q[0]-p[0],y1-y0,q[1]-p[1])/2;
   obox(paint,[(p[0]+q[0])/2,(y0+y1)/2+.04,(p[1]+q[1])/2],d,up,side,[hl,.05,.045],C(STEPS_COLOURS.handrail));
   // a slim steel decking along the balustrade's foot, over the pitch line
   obox(paint,[(p[0]+q[0])/2,(y0+y1)/2-.95,(p[1]+q[1])/2],d,up,side,[hl,.03,.04],C(STEPS_COLOURS.steel));}
  // the handrail runs on flat over the head of the flight and round the top of its newel, so it reads as one continuous rail
  {const h0=f.at(fl.s0,t),hb=f.at(Math.max(0,fl.s0-.45),t),dd=unit([h0[0]-hb[0],0,h0[1]-hb[1]]),sd=unit([-dd[2],0,dd[0]]);
   obox(paint,[(h0[0]+hb[0])/2,fl.y0+1.04,(h0[1]+hb[1])/2],dd,up,sd,[Math.hypot(h0[0]-hb[0],h0[1]-hb[1])/2+.04,.05,.045],C(STEPS_COLOURS.handrail));
   // the newel: a solid half-round end of brushed steel closing the balustrade (radius 0.5 m, top at the rail), the black rail hugging
   // only the upper part of its edge and running into it at 0.8 m; nothing black below that, nothing to the floor
   const R=.5,cy=fl.y0+.55,arc=(k:number,r=R):V3=>{const a=Math.PI*k/8;return [hb[0]-dd[0]*r*Math.sin(a),cy+r*Math.cos(a),hb[1]-dd[2]*r*Math.sin(a)];};
   for(let k=0;k<8;k++)for(const sg of [-1,1]){const o=(v:V3):V3=>[v[0]+sd[0]*sg*.03,v[1],v[2]+sd[2]*sg*.03];
    paint.poly([o([hb[0],cy,hb[1]]),o(arc(k)),o(arc(k+1))],undefined,{normal:unit([sd[0]*sg,.9,sd[2]*sg]),color:C(STEPS_COLOURS.newel)});}// brushed: a normal tipped up, so the face catches the sky as polished steel does
   for(let k=0;k<8;k++){const a=arc(k),b=arc(k+1),m=Math.PI*(k+.5)/8,out:V3=[-dd[0]*Math.sin(m),Math.cos(m),-dd[2]*Math.sin(m)];
    paint.poly([[a[0]-sd[0]*.03,a[1],a[2]-sd[2]*.03],[b[0]-sd[0]*.03,b[1],b[2]-sd[2]*.03],[b[0]+sd[0]*.03,b[1],b[2]+sd[2]*.03],[a[0]+sd[0]*.03,a[1],a[2]+sd[2]*.03]],undefined,{facing:out,color:C(STEPS_COLOURS.newel)});}
   const rail=(k:number)=>arc(k,R+.02);for(let k=0;k<3;k++){const e=(a:V3,b:V3):V3=>[a[0]+(a[0]-b[0])*.25,a[1]+(a[1]-b[1])*.25,a[2]+(a[2]-b[2])*.25];
    const p=rail(k),q=rail(Math.min(k+1,2.65));tube(paint,k?e(p,q):p,e(q,p),.045,8,C(STEPS_COLOURS.handrail));}}
 }
 // the canopy: knots every 4 m along the strip, each 4.5 m over the highest tread within 8 m; a low ridge on the centreline
 const level=(s:number)=>{let y=-Infinity;for(const tr of treads)if(tr.s1>=s-8&&tr.s0<=s+8)y=Math.max(y,tr.y);return y;};
 const knots:number[]=[];for(let s=0;s<f.length;s+=4)knots.push(s);knots.push(f.length);
 const ch=knots.map(s=>level(s)+S.clearance);
 for(let i=1;i<ch.length;i++)ch[i]=Math.min(ch[i],ch[i-1]);// never rising toward the foot
 const arch=(t:number)=>S.barrel*Math.sin(Math.PI*Math.max(0,Math.min(1,(t-.02)/.96)));
 for(let i=0;i+1<knots.length;i++){
  const s0=knots[i],s1=knots[i+1],y0=ch[i],y1=ch[i+1],row=(s:number,t:number,y:number):V3=>{const p=f.at(s,t);return [p[0],y,p[1]];};
  // a shallow barrel across the strip in eight strips (R-wv2-b3: curved glass), meeting the walls at the eave
  for(let j=0;j<8;j++){const ta=.02+.96*j/8,tb=.02+.96*(j+1)/8;
   glass.poly([row(s0,ta,y0+arch(ta)),row(s1,ta,y1+arch(ta)),row(s1,tb,y1+arch(tb)),row(s0,tb,y0+arch(tb))],undefined,{facing:[0,1,0]});}// one face: the glass material is two-sided
  for(const t of [.02,.5,.98]){const a=row(s0,t,y0+arch(t)),b=row(s1,t,y1+arch(t));
   obox(paint,[(a[0]+b[0])/2,(a[1]+b[1])/2-.06,(a[2]+b[2])/2],unit([b[0]-a[0],b[1]-a[1],b[2]-a[2]]),up,unit([-(b[2]-a[2]),0,b[0]-a[0]]),[Math.hypot(b[0]-a[0],b[1]-a[1],b[2]-a[2])/2,.07,.07],C(STEPS_COLOURS.mullion));}
  // the arched rib under each knot
  for(let j=0;j<8;j++){const a=row(s0,.02+.96*j/8,y0+arch(.02+.96*j/8)-.12),b=row(s0,.02+.96*(j+1)/8,y0+arch(.02+.96*(j+1)/8)-.12),d=unit([b[0]-a[0],b[1]-a[1],b[2]-a[2]]);
   obox(paint,[(a[0]+b[0])/2,(a[1]+b[1])/2,(a[2]+b[2])/2],d,unit([-d[1]*d[0],1-d[1]*d[1],-d[1]*d[2]]),unit([-(b[2]-a[2]),0,b[0]-a[0]]),[Math.hypot(b[0]-a[0],b[1]-a[1],b[2]-a[2])/2+.03,.09,.07],C(STEPS_COLOURS.mullion));}
 }
 // the trees: a round white tube on every second landing's centre below the head landing (one on the head stood full height in the
 // head-landing eye's face), splaying in six round arms to the canopy (R-wv1-d2)
 const trees:{x:number;z:number;y0:number;y1:number;arms:number}[]=[],white=C(STEPS_COLOURS.tree),TS=STEPS_WALL.treeSides;
 const eave=(s:number)=>{let i=0;while(i+1<knots.length-1&&knots[i+1]<s)i++;return ch[i]+(ch[i+1]-ch[i])*(s-knots[i])/(knots[i+1]-knots[i]);};
 treads.filter(t=>!t.flight&&t.s0>0&&t.s1-t.s0>=S.landing-1e-6).forEach((tr,k)=>{
  if(k%2)return;const s=(tr.s0+tr.s1)/2,c=f.at(s,.5),yc=eave(s),fork=tr.y+(yc-tr.y)*.55;
  tube(paint,[c[0],tr.y,c[1]],[c[0],fork+S.tree,c[1]],S.tree,TS,white);
  const arms:[number,number][]=[[-1.6,.3],[1.6,.3],[-1.6,-.3],[1.6,-.3],[-2.4,0],[2.4,0]];
  for(const [ds,dt] of arms){const e=f.at(s+ds,.5+dt),top:V3=[e[0],yc+arch(.5+dt)-.1,e[1]];tube(paint,[c[0],fork,c[1]],top,S.tree*.7,8,white);}
  trees.push({x:c[0],z:c[1],y0:tr.y,y1:yc,arms:arms.length});
 });
 // the mall's wall on the west edge, panel by panel from under the treads up to the canopy's eave; its inner face toward the steps, its
 // outer face toward the mall's terrace. The timber stops at the terrace (the mall's roof, Princes Street level): above it, at the head,
 // glass closes the canopy's west side (R-wv2-b3), so no timber box stands up out of the street
 const wall:{s0:number;s1:number;glassTo?:number;panels:{s0:number;s1:number;y0:number;top0:number;top1:number}[]}={s0:w0,s1:w1,panels:[]},wb=wallBatch;
 // the cut: only over the head (the first STEPS_WALL.headGlass m), where the wall would stand up out of Princes Street beside the hotel:
 // there the timber stops at the terrace and a tinted glazed screen, framed, closes the side to the eave; down the run the timber rises
 // full height to the eave, so the walk is an enclosed corridor (R-wv1-d2)
 const roofCap=input.mallRoof??Infinity,lamps:number[]=[],glassTo=Number.isFinite(roofCap)?w0+STEPS_WALL.headGlass:-Infinity;let headEnd=-Infinity;
 if(w1>w0){const cuts=[w0,...knots.filter(k=>k>w0+1e-6&&k<w1-1e-6),w1],tW=STEPS_WALL.share;let n=0;
  for(let i=0;i+1<cuts.length;i++){const m=Math.max(1,Math.round((cuts[i+1]-cuts[i])/STEPS_WALL.panel));
   for(let j=0;j<m;j++){const s0=cuts[i]+(cuts[i+1]-cuts[i])*j/m,s1=cuts[i]+(cuts[i+1]-cuts[i])*(j+1)/m,top0=eave(s0),top1=eave(s1);
    // c0, c1: the timber's top, the eave or the terrace, whichever is lower
    const head=s1<=glassTo+1e-6;if(head)headEnd=Math.max(headEnd,s1);const c0=head?Math.min(top0,roofCap):top0,c1=head?Math.min(top1,roofCap):top1;
    let y0=low(s0,s1)-.3;for(const tr of treads)if(tr.s1>s0&&tr.s0<s1)y0=Math.min(y0,tr.y-.3);
    const q=(s:number,t:number,y:number):V3=>{const p=f.at(s,t);return [p[0],y,p[1]];},col=C(STEPS_COLOURS.cladding[[0,2,1,3,2,0,3,1][n++%8]]);
    const inward=unit([f.at(s0,1)[0]-f.at(s0,0)[0],0,f.at(s0,1)[1]-f.at(s0,0)[1]]),along=unit([f.at(s1,0)[0]-f.at(s0,0)[0],0,f.at(s1,0)[1]-f.at(s0,0)[1]]);
    wb.poly([q(s0,tW,y0),q(s0,tW,c0),q(s1,tW,c1),q(s1,tW,y0)],undefined,{normal:inward,color:col});
    wb.poly([q(s0,0,y0),q(s1,0,y0),q(s1,0,c1),q(s0,0,c0)],undefined,{normal:[-inward[0],0,-inward[2]],color:col});
    // over the head the timber's top lies at the floor: a grey sill under the glass, not a tan strip
    wb.poly([q(s0,0,c0),q(s1,0,c1),q(s1,tW,c1),q(s0,tW,c0)],undefined,{facing:[0,1,0],color:head?C(STEPS_COLOURS.coping):col});
    if(c0<top0-.01||c1<top1-.01){const mid0=(c0+top0)/2,mid1=(c1+top1)/2;
     wb.poly([q(s0,tW,c0),q(s1,tW,c1),q(s1,tW,mid1),q(s0,tW,mid0)],undefined,{normal:inward,color:C(STEPS_COLOURS.screen[0])});
     wb.poly([q(s0,tW,mid0),q(s1,tW,mid1),q(s1,tW,top1),q(s0,tW,top0)],undefined,{normal:inward,color:C(STEPS_COLOURS.screen[1])});
     wb.poly([q(s0,0,c0),q(s0,0,top0),q(s1,0,top1),q(s1,0,c1)],undefined,{normal:[-inward[0],0,-inward[2]],color:C(STEPS_COLOURS.screen[1])});
     // a steel mullion at the panel's edge, so the glazed side reads
     const m=q(s0,tW,(c0+top0)/2);obox(paint,m,along,up,inward,[.05,(top0-c0)/2,.06],C(STEPS_COLOURS.mullion));
     const tr=q((s0+s1)/2,tW,(top0+top1)/2-.1),rl=Math.hypot(f.at(s1,tW)[0]-f.at(s0,tW)[0],f.at(s1,tW)[1]-f.at(s0,tW)[1])/2;
     obox(paint,tr,along,up,inward,[rl,.06,.06],C(STEPS_COLOURS.mullion));}
    // the timber's end where the head's glass meets it, and the run's two ends
    if(j===0&&i===0||j===m-1&&i===cuts.length-2){const se=j===0&&i===0?s0:s1,te=se===s0?c0:c1,sg=se===s0?-1:1;
     wb.poly([q(se,0,y0),q(se,tW,y0),q(se,tW,te),q(se,0,te)],undefined,{normal:[along[0]*sg,0,along[2]*sg],color:col});}
    // on the steps' face: a dark vertical joint at each panel's edge, a pale glazed band 1.1-2.3 m under the eave where the timber reaches
    // it (so it runs parallel to the canopy, one smooth slope, never stepping with the treads), and a coping along the timber's top
    const o=(s:number,k:number)=>tW+k/f.width(s);
    wb.poly([q(s0,o(s0,.012),y0),q(s0,o(s0,.012),c0-.28),q(s0+.03,o(s0,.012),c0-.28),q(s0+.03,o(s0,.012),y0)],undefined,{normal:inward,color:C(STEPS_COLOURS.joint)});
    if(top0-1.1<=c0+1e-6&&top1-1.1<=c1+1e-6)wb.poly([q(s0,o(s0,.006),top0-2.3),q(s0,o(s0,.006),top0-1.1),q(s1,o(s1,.006),top1-1.1),q(s1,o(s1,.006),top1-2.3)],undefined,{normal:inward,color:C(STEPS_COLOURS.glazing)});
    wb.poly([q(s0,tW+.025/f.width(s0),c0-.28),q(s0,tW+.025/f.width(s0),c0),q(s1,tW+.025/f.width(s1),c1),q(s1,tW+.025/f.width(s1),c1-.28)],undefined,{normal:inward,color:C(STEPS_COLOURS.coping)});
    wb.poly([q(s0,tW+.025/f.width(s0),c0-.28),q(s1,tW+.025/f.width(s1),c1-.28),q(s1,tW,c1-.28),q(s0,tW,c0-.28)],undefined,{facing:[0,-1,0],color:C(STEPS_COLOURS.coping)});
    wall.panels.push({s0,s1,y0,top0,top1});}}
  // the canopy lamps: a fitting on the wall under the eave midway between knots, whose pools the night draws on the wall (waverley-night.ts)
  for(let s=w0+2;s<w1-.5;s+=4){const p=f.at(s,STEPS_WALL.share),y=eave(s)-.35;lamps.push(s);
   obox(paint,[p[0],y,p[1]],unit([f.at(s+1,0)[0]-f.at(s,0)[0],0,f.at(s+1,0)[1]-f.at(s,0)[1]]),up,unit([f.at(s,1)[0]-f.at(s,0)[0],0,f.at(s,1)[1]-f.at(s,0)[1]]),[.22,.08,.12],C(STEPS_COLOURS.lamp));}}
 // per wall vertex: (s along the strip, depth under the eave), the night's pool coordinates
 const pool=new Float32Array(wb.count*2);
 if(wb!==paint&&w1>w0){const at:Pt[]=[];for(let s=0;s<=f.length+1e-9;s+=.25)at.push(f.at(Math.min(s,f.length),0));
  for(let v=0;v<wb.count;v++){const x=wb.positions[3*v],y=wb.positions[3*v+1],z=wb.positions[3*v+2];let k=0,d=Infinity;
   for(let i=0;i<at.length;i++){const e=(at[i][0]-x)**2+(at[i][1]-z)**2;if(e<d){d=e;k=i;}}
   const s=Math.min(k*.25,f.length);pool[2*v]=s;pool[2*v+1]=eave(s)-y;}}
 wall.glassTo=headEnd;// the head's screen ends at a panel edge
 return {frame:f,treads,flights,canopy:knots.map((s,i)=>({s,y:ch[i]})),trees,wall,plinths,lamps,pool};
}
