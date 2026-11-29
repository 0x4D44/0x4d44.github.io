// W1 station: the booking hall of 1896-1900 inside the central block (waverley-station-block.ts), a real room you can stand in.
// Sources (2026.11.28 - WV - S5 S6 sources.md): HES LB30270 (SOURCED): the hall rises two floors, Giant Order pilasters, a nine-compartment
// ceiling with coffered mahogany bands, a central cast-iron dome with geometric tracery and a small cupola, on a drum with panels of putti
// and garlands; the block has a "central well lighting the booking hall". Plan: OSM way/1251687158 (indoor=room, level 0; ODbL), a room
// about 24.1 x 23.0 m against the block's west wall, its corners projected below (SOURCED). The dome is about 8 m across (MEASURED from
// R-wv1-c as about the central bay of the 3 x 3 ceiling), with about 16 drum panels (MEASURED, rough, R-wv1-c / R-wv1-c2). Everything else
// (bay widths, beam and coffer sizes, the dome's rise, window and opening sizes, colours) is ASSUMED from R-wv1-c / R-wv1-c2.
import * as THREE from 'three';
import type {Pt} from '../../core/geo.ts';
import {Batch,rgb} from './materials.ts';
import type {Rgb,V3} from './materials.ts';

export const WAVERLEY_BOOKING_HALL_ID='way/1251687158';
export const WAVERLEY_HALL={
 /** Corners of OSM way/1251687158 in Waverley's frame (x east, z south, metres; projected with core/geo.ts project from
  *  WAVERLEY_ORIGIN): south-west, south-east, north-east, north-west along the block's long axis. SOURCED. */
 corners:[[72.3,-35.42],[95.52,-41.9],[101.71,-19.71],[78.49,-13.23]] as readonly Pt[],
 /** The ceiling, two of the block's floors up (4.2 + 3.6 m, WAVERLEY_BLOCK.storeys). */
 height:7.8,
 /** The central bay is 9 m square, the outer bays share the rest (ASSUMED: wide enough that the MEASURED ~8 m dome clears the beams). */
 centralBay:9,
 /** Main ceiling beams 0.7 m wide, 0.9 m deep; the coffered band round each laylight 1.2 m wide, its ribs every 1.1 m (ASSUMED, R-wv1-c). */
 beamWidth:.7,beamDepth:.9,cofferBand:1.2,cofferEvery:.75,ribWidth:.14,ribDepth:.22,laylightRecess:.35,
 /** Giant Order pilasters 0.9 m wide, 0.3 m proud, floor to entablature; the entablature 1.1 m deep (ASSUMED). */
 pilasterWidth:.9,pilasterDepth:.3,entablature:1.1,dado:1.1,
 /** The drum: 8 m across (MEASURED), 1.45 m high with 16 panels (MEASURED, rough); the dome over it rises 1.9 m to a 1.7 m cupola ring
  *  (ASSUMED, R-wv1-c: a shallow saucer). The eye is raised into a glazed lantern 1.1 m high (R-wv1-c: a drum of upright glass over the
  *  eye; wave 4, it was a flat 0.55 m ring), standing up into the roof lantern's glass. ASSUMED height. */
 drumRadius:4,drumHeight:1.45,drumPanels:16,domeRise:1.9,cupolaRadius:.85,cupolaHeight:1.1,segments:32,
 /** The dome's cast-iron meridians 0.05 m wide, the ring round the eye 0.08 m, the eye-lantern's mullions 0.04 m: fine and pale against
  *  the glass, as R-wv1-c (wave 4: 0.12 m black ribs read heavy). ASSUMED sizes. */
 domeRib:.05,eyeRing:.08,eyeMullion:.04,
 /** Upper-storey windows 1.3 x 1.7 m from 4.4 m; ground-floor openings to the shops 3.4 m tall (ASSUMED, R-wv1-c's lower edge). */
 window:[1.3,1.7,4.4] as const,opening:3.4,
 /** Pendants hang 2.4 m under the ceiling, one in each outer bay (R-wv1-c shows them under the laylights): a shallow bowl 0.9 m across,
  *  0.25 m deep, over an opal globe 0.4 m across (ASSUMED, R-wv1-c / c2). */
 pendantDrop:2.4,bowlRadius:.45,bowlDepth:.25,globeRadius:.2,
 /** The coffered ring round the dome's rim (R-wv1-c): the ceiling between the bay's square and the drum stepped up 0.25 m in a ring
  *  0.6 m wide, with 32 radial ribs 0.12 m wide, 0.16 m deep (ASSUMED). */
 cofferRing:.6,cofferStep:.25,cofferRibs:32,
 /** Wrought-iron infill under each laylight (R-wv1-c, c2): bars on a 6 x 6 grid, 0.05 m wide, 0.04 m under the glass (ASSUMED). */
 laylightBars:6,barWidth:.05,
 /** The roof lantern over the well: a 0.7 m curb (the cupola's top stands just inside it), glass hipped up 1.6 m to a 2.8 m flat top (ASSUMED; R-wv1-a shows glazing in the
  *  block's flat roof). */
 curb:.7,lanternRise:1.6,lanternTop:1.4,
} as const;
/** Dark umber mahogany as in R-wv1-c (very dark, brown not red), its detail just legible; the ceiling's faces look down and get only the
 *  sky's ground bounce, so they are painted a little lighter than the wood they show. Gilt and pale blue-green on the drum (R-wv1-c2).
 *  ASSUMED shades. Window panes are glass (the atlas's third cell), pale with daylight. */
export const WAVERLEY_HALL_PAINT={
 floor:0x7a7369,wall:0x4a3424,dado:0x33241a,pilaster:0x5b402b,capital:0x8a6a45,entablature:0x3d2b1e,frieze:0x5c4430,beam:0x45301f,
 ceiling:0x5e4431,coffer:0x705238,frame:0x8a7050,opening:0x16110d,iron:0x2f2a26,drumFrieze:0xa9cdc6,gilt:0xc9a54f,panel:0x7a5a3e,
 pendant:0xf0e2bd,bowl:0x6b4f2e,curb:0x7b7e80,bar:0x5c6166,well:0xb9b2a3,rib:0x8f897d,
} as const;
/** The hall's frame: origin at its south-west corner, `u` along the long axis (s), `n` square to it (t), and the room's extents. */
export function bookingHallFrame(){
 const [a,b,,d]=WAVERLEY_HALL.corners,lu=Math.hypot(b[0]-a[0],b[1]-a[1]),u:Pt=[(b[0]-a[0])/lu,(b[1]-a[1])/lu],n:Pt=[-u[1],u[0]];
 const lv=(d[0]-a[0])*n[0]+(d[1]-a[1])*n[1],grid=(l:number)=>[0,(l-WAVERLEY_HALL.centralBay)/2,(l+WAVERLEY_HALL.centralBay)/2,l];
 const at=(s:number,t:number):Pt=>[a[0]+u[0]*s+n[0]*t,a[1]+u[1]*s+n[1]*t];
 return {origin:a,u,n,lu,lv,gs:grid(lu),gt:grid(lv),rotY:Math.atan2(-u[1],u[0]),at,centre:at(lu/2,lv/2)};
}
/** The central bay's square in plan: the well over the dome, open through the block's roof under the lantern. */
export function bookingHallWell():Pt[]{const F=bookingHallFrame();return [[F.gs[1],F.gt[1]],[F.gs[2],F.gt[1]],[F.gs[2],F.gt[2]],[F.gs[1],F.gt[2]]].map(([s,t])=>F.at(s,t));}
/** The pendants in plan (x, z): one under each outer bay's laylight. */
export function bookingHallPendants():Pt[]{
 const F=bookingHallFrame(),out:Pt[]=[];
 for(let i=0;i<3;i++)for(let j=0;j<3;j++)if(i!==1||j!==1)out.push(F.at((F.gs[i]+F.gs[i+1])/2,(F.gt[j]+F.gt[j+1])/2));
 return out;
}
/** The dome's glass height over the hall floor at plan radius r from its axis (a spherical cap on the drum). */
export function bookingHallDomeY(r:number):number{
 const H=WAVERLEY_HALL,rd=H.drumRadius-.2,R=(rd*rd+H.domeRise*H.domeRise)/(2*H.domeRise);
 return H.height+H.drumHeight+H.domeRise-R+Math.sqrt(R*R-r*r);
}
export interface BookingHallBatches {interior:Batch;glass:Batch;lantern:Batch}
/** The hall on the block's `base` (y), with the lantern on the block's flat roof `roof` metres over the base. */
export function bookingHallBatches(base:number,roof:number):BookingHallBatches{
 const H=WAVERLEY_HALL,C=Object.fromEntries(Object.entries(WAVERLEY_HALL_PAINT).map(([k,v])=>[k,rgb(v)])) as Record<keyof typeof WAVERLEY_HALL_PAINT,Rgb>;
 const F=bookingHallFrame(),interior=new Batch({colored:true,uv:false}),glass=new Batch(),lantern=new Batch(),{gs,gt,lu,lv}=F;
 const P=(s:number,t:number,y:number):V3=>{const p=F.at(s,t);return [p[0],base+y,p[1]];};
 const D=(ds:number,dt:number,dy=0):V3=>[F.u[0]*ds+F.n[0]*dt,dy,F.u[1]*ds+F.n[1]*dt];
 const face=(b:Batch,pts:V3[],facing:V3,color?:Rgb,uv?:[number,number][]):void=>b.poly(pts,uv,{facing,...(color?{color}:{})});
 const box=(s:number,t:number,y:number,ds:number,dy:number,dt:number,color:Rgb,skip?:string[]):void=>interior.box(P(s,t,y),[ds,dy,dt],{rotY:F.rotY,color,...(skip?{skip}:{})});
 const up:V3=[0,1,0],down:V3=[0,-1,0],Y=H.height;
 // A pendant hung at yp: a shallow bowl (its rim at yp) and an opal globe under it, 8 sides round.
 const pendant=(cs:number,ct:number,yp:number):void=>{
  const M=8,Q=(r:number,k:number,y:number):V3=>P(cs+r*Math.cos(k/M*Math.PI*2),ct+r*Math.sin(k/M*Math.PI*2),y);
  for(let k=0;k<M;k++){
   const o=D(Math.cos((k+.5)/M*Math.PI*2),Math.sin((k+.5)/M*Math.PI*2));
   face(interior,[Q(H.bowlRadius,k,yp),Q(H.bowlRadius,k+1,yp),Q(.12,k+1,yp+H.bowlDepth),Q(.12,k,yp+H.bowlDepth)],[o[0],-.6,o[2]],C.bowl);
   const g=H.globeRadius,yc=yp-.05-g,ring=(f:number):[number,number]=>[g*Math.sin(f*Math.PI),yc+g*Math.cos(f*Math.PI)];
   for(let j=0;j<4;j++){const [r0,y0]=ring(j/4),[r1,y1]=ring((j+1)/4);face(interior,j===0?[Q(r0,k,y0),Q(r1,k+1,y1),Q(r1,k,y1)]:j===3?[Q(r0,k,y0),Q(r0,k+1,y0),Q(r1,k,y1)]:[Q(r0,k,y0),Q(r0,k+1,y0),Q(r1,k+1,y1),Q(r1,k,y1)],[o[0],Math.cos((j+.5)/4*Math.PI),o[2]],C.pendant);}
  }
 };
 // The floor (a pale stone, R-wv1-c is too dark to say more).
 face(interior,[P(0,0,.02),P(lu,0,.02),P(lu,lv,.02),P(0,lv,.02)],up,C.floor);
 // Walls: each from its start corner along d, facing in. Giant Order pilasters on the ceiling's grid lines carry the entablature.
 const walls:{o:Pt;d:Pt;len:number;grid:number[];inward:Pt}[]=[
  {o:[0,0],d:[1,0],len:lu,grid:gs,inward:[0,1]},{o:[lu,0],d:[0,1],len:lv,grid:gt,inward:[-1,0]},
  {o:[lu,lv],d:[-1,0],len:lu,grid:gs,inward:[0,-1]},{o:[0,lv],d:[0,-1],len:lv,grid:gt,inward:[1,0]},
 ];
 for(const w of walls){
  const W=(a:number,off:number,y:number):V3=>P(w.o[0]+w.d[0]*a+w.inward[0]*off,w.o[1]+w.d[1]*a+w.inward[1]*off,y),inn=D(w.inward[0],w.inward[1]);
  const wbox=(a:number,off:number,y:number,along:number,dy:number,depth:number,color:Rgb):void=>{const s=w.o[0]+w.d[0]*a+w.inward[0]*off,t=w.o[1]+w.d[1]*a+w.inward[1]*off;w.d[0]?box(s,t,y,along,dy,depth,color):box(s,t,y,depth,dy,along,color);};
  const rect=(a0:number,a1:number,y0:number,y1:number,off:number,color:Rgb):void=>face(interior,[W(a0,off,y0),W(a1,off,y0),W(a1,off,y1),W(a0,off,y1)],inn,color);
  rect(0,w.len,0,Y,0,C.wall);
  wbox(w.len/2,.04,H.dado/2,w.len,H.dado,.08,C.dado);
  wbox(w.len/2,.25,Y-H.entablature/2,w.len,H.entablature,.5,C.entablature);
  wbox(w.len/2,.26,Y-H.entablature+.45,w.len,.3,.52,C.frieze);
  const G=w.d[0]+w.d[1]<0?[...w.grid].map(g=>w.len-g).reverse():w.grid;
  for(const g of G){
   const a=Math.min(w.len-H.pilasterWidth/2,Math.max(H.pilasterWidth/2,g)),top=Y-H.entablature;
   wbox(a,H.pilasterDepth/2,top/2,H.pilasterWidth,top,H.pilasterDepth,C.pilaster);
   wbox(a,.2,.25,H.pilasterWidth+.2,.5,.4,C.dado);
   wbox(a,.21,top-.2,H.pilasterWidth+.2,.4,.42,C.capital);
  }
  for(let k=0;k<3;k++){
   const m=(G[k]+G[k+1])/2,bw=G[k+1]-G[k],count=bw>8.5?3:2,[ww,wh,wy]=H.window;
   for(let i=0;i<count;i++){
    const c=m+(i-(count-1)/2)*bw/count;
    rect(c-ww/2-.12,c+ww/2+.12,wy-.12,wy+wh+.12,.02,C.frame);
    face(glass,[W(c-ww/2,.04,wy),W(c+ww/2,.04,wy),W(c+ww/2,.04,wy+wh),W(c-ww/2,.04,wy+wh)],inn,undefined,[[2/3,0],[1,0],[1,1],[2/3,1]]);
   }
   // The ground floor's openings to the shops and the ticket area (HES: "altered"): one to a bay, a fascia over each.
   const ow=k===1?4:3;rect(m-ow/2,m+ow/2,0,H.opening,.1,C.opening);rect(m-ow/2-.2,m+ow/2+.2,H.opening,H.opening+.4,.12,C.frieze);
  }
 }
 // The nine-compartment ceiling: main beams on the grid, the outer eight bays each a coffered band round a recessed laylight.
 for(const [i,g]of gs.entries()){const s=i===0?H.beamWidth/2:i===3?lu-H.beamWidth/2:g;box(s,lv/2,Y-H.beamDepth/2,H.beamWidth,H.beamDepth,lv,C.beam,['+y']);}
 // Coffered beam soffits: a bead along each edge and cross-ribs every 0.8 m (R-wv1-c: the beams are panelled, not plain).
 for(const [i,g]of gs.entries()){const s=i===0?H.beamWidth/2:i===3?lu-H.beamWidth/2:g,yb=Y-H.beamDepth-.04;for(const e of [-.29,.29])box(s+e,lv/2,yb,.06,.08,lv,C.coffer,['+y']);for(let k=1,n=Math.round(lv/.8);k<n;k++)box(s,k*lv/n,yb,.58,.08,.07,C.coffer,['+y']);}
 for(const [j,g]of gt.entries()){const t=j===0?H.beamWidth/2:j===3?lv-H.beamWidth/2:g,yb=Y-H.beamDepth-.03;for(const e of [-.29,.29])box(lu/2,t+e,yb,lu,.06,.06,C.coffer,['+y']);for(let k=1,n=Math.round(lu/.8);k<n;k++)box(k*lu/n,t,yb,.07,.06,.58,C.coffer,['+y']);}
 for(const [j,g]of gt.entries()){const t=j===0?H.beamWidth/2:j===3?lv-H.beamWidth/2:g;box(lu/2,t,Y-H.beamDepth/2+.01,lu,H.beamDepth-.02,H.beamWidth,C.beam,['+y']);}
 for(let i=0;i<3;i++)for(let j=0;j<3;j++){
  if(i===1&&j===1)continue;
  const s0=gs[i],s1=gs[i+1],t0=gt[j],t1=gt[j+1],m=H.cofferBand+H.beamWidth/2,a0=s0+m,a1=s1-m,b0=t0+m,b1=t1-m,R=H.laylightRecess;
  for(const q of [[s0,t0,s1,b0],[s0,b1,s1,t1],[s0,b0,a0,b1],[a1,b0,s1,b1]])face(interior,[P(q[0],q[1],Y),P(q[2],q[1],Y),P(q[2],q[3],Y),P(q[0],q[3],Y)],down,C.ceiling);
  // The recess walls, facing into the laylight, and the laylight itself (uv: the right half of the glass atlas).
  for(const [p,q,f]of [[[a0,b0],[a1,b0],[0,1]],[[a1,b0],[a1,b1],[-1,0]],[[a1,b1],[a0,b1],[0,-1]],[[a0,b1],[a0,b0],[1,0]]] as [Pt,Pt,Pt][])
   face(interior,[P(p[0],p[1],Y),P(q[0],q[1],Y),P(q[0],q[1],Y+R),P(p[0],p[1],Y+R)],D(f[0],f[1]),C.coffer);
  face(glass,[P(a0,b0,Y+R),P(a1,b0,Y+R),P(a1,b1,Y+R),P(a0,b1,Y+R)],down,undefined,[[1/3,0],[2/3,0],[2/3,1],[1/3,1]]);
  // Coffers: a moulded rim round the laylight and ribs across the band.
  const rib=H.ribWidth,dep=H.ribDepth,yr=Y-dep/2;
  box((a0+a1)/2,b0-rib/2,yr,a1-a0+2*rib,dep,rib,C.coffer,['+y']);box((a0+a1)/2,b1+rib/2,yr,a1-a0+2*rib,dep,rib,C.coffer,['+y']);
  box(a0-rib/2,(b0+b1)/2,yr,rib,dep,b1-b0,C.coffer,['+y']);box(a1+rib/2,(b0+b1)/2,yr,rib,dep,b1-b0,C.coffer,['+y']);
  const sm=(s0+a0)/2+H.beamWidth/4,sM=(a1+s1)/2-H.beamWidth/4,tm=(t0+b0)/2+H.beamWidth/4,tM=(b1+t1)/2-H.beamWidth/4;
  for(let k=1,n=Math.round((a1-a0)/H.cofferEvery);k<n;k++){const s=a0+k*(a1-a0)/n;box(s,tm,yr,rib,dep,m-H.beamWidth/2,C.coffer,['+y']);box(s,tM,yr,rib,dep,m-H.beamWidth/2,C.coffer,['+y']);}
  for(let k=1,n=Math.round((b1-b0)/H.cofferEvery);k<n;k++){const t=b0+k*(b1-b0)/n;box(sm,t,yr,m-H.beamWidth/2,dep,rib,C.coffer,['+y']);box(sM,t,yr,m-H.beamWidth/2,dep,rib,C.coffer,['+y']);}
  // Wrought-iron infill: bars on a grid just under the laylight's glass.
  for(let k=0;k<=H.laylightBars;k++){
   const s=a0+k*(a1-a0)/H.laylightBars,t=b0+k*(b1-b0)/H.laylightBars,w=H.barWidth/2,yb=Y+R-.04;
   face(interior,[P(s-w,b0,yb),P(s+w,b0,yb),P(s+w,b1,yb),P(s-w,b1,yb)],down,C.iron);
   face(interior,[P(a0,t-w,yb),P(a1,t-w,yb),P(a1,t+w,yb),P(a0,t+w,yb)],down,C.iron);
  }
  // A pendant under the laylight: a rod, a bronze bowl and an opal globe under it.
  const cs=(s0+s1)/2,ct=(t0+t1)/2,yp=Y-H.pendantDrop;box(cs,ct,Y+R-(H.pendantDrop+R)/2,.04,H.pendantDrop+R,.04,C.iron);
  pendant(cs,ct,yp);
 }
 // The central bay: the ceiling closes in from the bay's square to the drum's circle; the drum, the dome and its cupola above.
 const cs=(gs[1]+gs[2])/2,ct=(gt[1]+gt[2])/2,N=H.segments,half=H.centralBay/2,Rd=H.drumRadius;
 const Q=(r:number,th:number,y:number):V3=>P(cs+r*Math.cos(th),ct+r*Math.sin(th),y),ang=(k:number)=>k/N*Math.PI*2;
 const toAxis=(th:number,dy=0):V3=>D(-Math.cos(th),-Math.sin(th),dy);
 // A moulded square frame round the dome bay, stepped off the beams' faces.
 {const e0=half-H.beamWidth/2;for(const [w,dep,off]of [[.08,.45,e0-.04],[.06,.25,e0-.11]] as const){box(cs,ct-off,Y-dep/2,2*off+w,dep,w,C.frame,['+y']);box(cs,ct+off,Y-dep/2,2*off+w,dep,w,C.frame,['+y']);box(cs-off,ct,Y-dep/2,w,dep,2*off-w,C.frame,['+y']);box(cs+off,ct,Y-dep/2,w,dep,2*off-w,C.frame,['+y']);}}
 for(let k=0;k<N;k++){
  const a=ang(k),b=ang(k+1),sq=(th:number)=>half/Math.max(Math.abs(Math.cos(th)),Math.abs(Math.sin(th)));
  // The coffered ring: the ceiling steps up round the drum, its riser facing in, its ribs below.
  const rc=Rd+H.cofferRing,yc=Y+H.cofferStep;
  face(interior,[Q(sq(a),a,Y),Q(sq(b),b,Y),Q(rc,b,Y),Q(rc,a,Y)],down,C.ceiling);
  face(interior,[Q(rc,a,Y),Q(rc,b,Y),Q(rc,b,yc),Q(rc,a,yc)],toAxis((a+b)/2),C.frame);
  face(interior,[Q(rc,a,yc),Q(rc,b,yc),Q(Rd,b,yc),Q(Rd,a,yc)],down,C.coffer);
  // The drum: a projecting lower cornice, the frieze, a projecting upper cornice that the dome springs from.
  const band=(r:number,y0:number,y1:number,color:Rgb):void=>face(interior,[Q(r,a,y0),Q(r,b,y0),Q(r,b,y1),Q(r,a,y1)],toAxis((a+b)/2),color);
  const ring=(r0:number,r1:number,y:number,color:Rgb,f:V3):void=>face(interior,[Q(r0,a,y),Q(r0,b,y),Q(r1,b,y),Q(r1,a,y)],f,color);
  band(Rd-.12,Y,Y+.3,C.entablature);ring(Rd-.12,Rd,Y,C.entablature,down);
  band(Rd,Y+.3,Y+1.15,C.drumFrieze);
  band(Rd-.2,Y+1.15,Y+H.drumHeight,C.beam);ring(Rd-.2,Rd,Y+1.15,C.beam,down);
 }
 // 16 panels (R-wv1-c2): panelled wooden pilasters between pale blue-green panels, each with a gilt garland swag hung from ribbons
 // between two putti; a dentil course under the upper cornice and a band of gilt rosettes on the lower one.
 const P16=H.drumPanels,rotAt=(th:number):number=>{const t=D(-Math.sin(th),Math.cos(th));return Math.atan2(-t[2],t[0]);};
 for(let k=0;k<P16;k++){
  const a=k/P16*Math.PI*2,b=(k+1)/P16*Math.PI*2,r=Rd-.03,lerp=(f:number)=>a+(b-a)*f;
  interior.box(Q(Rd-.07,a,Y+.665),[.32,.73,.14],{rotY:rotAt(a),color:C.pilaster});
  for(const [y0,y1]of [[Y+.38,Y+.66],[Y+.72,Y+.98]])face(interior,[Q(Rd-.15,a-.024,y0),Q(Rd-.15,a+.024,y0),Q(Rd-.15,a+.024,y1),Q(Rd-.15,a-.024,y1)],toAxis(a),C.panel);
  // The garland: a sagging arc, thickest at the middle, with a ribbon dropping at each end.
  const G=10,arc=(i:number):[number,number,number]=>{const f=.2+.6*i/G,sag=Math.sin(Math.PI*i/G);return [f,Y+.97-.3*sag,.03+.05*sag];};
  for(let i=0;i<G;i++){const [f0,y0,h0]=arc(i),[f1,y1,h1]=arc(i+1);face(interior,[Q(r,lerp(f0),y0-h0),Q(r,lerp(f1),y1-h1),Q(r,lerp(f1),y1+h1),Q(r,lerp(f0),y0+h0)],toAxis(lerp((f0+f1)/2)),C.gilt);}
  for(const f of [.2,.8])face(interior,[Q(r,lerp(f-.008),Y+.72),Q(r,lerp(f+.008),Y+.72),Q(r,lerp(f+.008),Y+1.0),Q(r,lerp(f-.008),Y+1.0)],toAxis(lerp(f)),C.gilt);
  // Putti: a body and a head.
  for(const f of [.11,.89]){face(interior,[Q(r,lerp(f-.03),Y+.36),Q(r,lerp(f+.03),Y+.36),Q(r,lerp(f+.03),Y+.82),Q(r,lerp(f-.03),Y+.82)],toAxis(lerp(f)),C.gilt);
   face(interior,[Q(r,lerp(f-.022),Y+.84),Q(r,lerp(f+.022),Y+.84),Q(r,lerp(f+.022),Y+.97),Q(r,lerp(f-.022),Y+.97)],toAxis(lerp(f)),C.gilt);}
 }
 for(let k=0;k<H.cofferRibs;k++){const th=(k+.5)/H.cofferRibs*Math.PI*2,c=Rd+H.cofferRing/2;interior.box(Q(c,th,Y+H.cofferStep-.08),[.12,.16,H.cofferRing],{rotY:rotAt(th),color:C.frame,skip:['+y']});}
 for(let k=0,n=Math.round(Math.PI*2*Rd/.16);k<n;k++){const th=k/n*Math.PI*2;interior.box(Q(Rd-.1,th,Y+1.1),[.07,.1,.2],{rotY:rotAt(th),color:C.beam,skip:['+y','-x','+x']});}
 for(let k=0,n=Math.round(Math.PI*2*Rd/.22);k<n;k++){const th=k/n*Math.PI*2,rr=Rd-.125,w=.05/rr;face(interior,[Q(rr,th,Y+.1),Q(rr,th+w,Y+.15),Q(rr,th,Y+.2),Q(rr,th-w,Y+.15)],toAxis(th),C.gilt);}
 // The dome: glass rings from the drum's cornice to the cupola, facing down into the hall; each cell one tracery motif (left half of the atlas).
 const rings=[Rd-.2,3.1,2.3,1.5,H.cupolaRadius],yDome=(r:number)=>bookingHallDomeY(r);
 for(let i=0;i+1<rings.length;i++)for(let k=0;k<N;k++){
  const a=ang(k),b=ang(k+1),r0=rings[i],r1=rings[i+1],mid=(a+b)/2;
  face(glass,[Q(r0,a,yDome(r0)),Q(r0,b,yDome(r0)),Q(r1,b,yDome(r1)),Q(r1,a,yDome(r1))],toAxis(mid,-1.2),undefined,[[0,0],[1/3,0],[1/3,1],[0,1]]);
 }
 // Cast-iron ribs under the glass: 16 fine pale meridians and a ring round the eye.
 for(let k=0;k<P16;k++){
  const th=k/P16*Math.PI*2,hw=H.domeRib/2;
  for(let i=0;i+1<rings.length;i++){
   const r0=rings[i],r1=rings[i+1],w0=hw/r0,w1=hw/r1,y0=yDome(r0)-.05,y1=yDome(r1)-.05;
   face(interior,[Q(r0,th-w0,y0),Q(r0,th+w0,y0),Q(r1,th+w1,y1),Q(r1,th-w1,y1)],down,C.rib);
  }
  // The eye-lantern's mullions, just inside its glass, midway between the meridians.
  const ym=yDome(H.cupolaRadius),wm=H.eyeMullion/2/H.cupolaRadius,tm=th+Math.PI/P16;
  face(interior,[Q(H.cupolaRadius-.03,tm-wm,ym),Q(H.cupolaRadius-.03,tm+wm,ym),Q(H.cupolaRadius-.03,tm+wm,ym+H.cupolaHeight),Q(H.cupolaRadius-.03,tm-wm,ym+H.cupolaHeight)],toAxis(tm),C.rib);
 }
 const yc=yDome(H.cupolaRadius);
 for(let k=0;k<N;k++){
  const a=ang(k),b=ang(k+1);
  face(interior,[Q(H.cupolaRadius+H.eyeRing,a,yc-.04),Q(H.cupolaRadius+H.eyeRing,b,yc-.04),Q(H.cupolaRadius,b,yc-.04),Q(H.cupolaRadius,a,yc-.04)],down,C.rib);
  face(glass,[Q(H.cupolaRadius,a,yc),Q(H.cupolaRadius,b,yc),Q(H.cupolaRadius,b,yc+H.cupolaHeight),Q(H.cupolaRadius,a,yc+H.cupolaHeight)],toAxis((a+b)/2),undefined,[[0,0],[1/3,0],[1/3,1],[0,1]]);
  face(glass,[P(cs,ct,yc+H.cupolaHeight),Q(H.cupolaRadius,a,yc+H.cupolaHeight),Q(H.cupolaRadius,b,yc+H.cupolaHeight)],down,undefined,[[1/6,.5],[0,0],[1/3,0]]);
 }
 // The lantern over the well, on the block's flat roof: a lead curb, then glass hipped up to a flat glass top, with glazing bars.
 const s0=gs[1],s1=gs[2],t0=gt[1],t1=gt[2],c0=roof,c1=roof+H.curb,inset=.3,top=c1+H.lanternRise,ht=H.lanternTop/2;
 const sides:[Pt,Pt,Pt][]=[[[s0,t0],[s1,t0],[0,-1]],[[s1,t0],[s1,t1],[1,0]],[[s1,t1],[s0,t1],[0,1]],[[s0,t1],[s0,t0],[-1,0]]];
 const toward=(p:Pt,c:Pt,f:number):Pt=>[p[0]+(c[0]-p[0])*f,p[1]+(c[1]-p[1])*f];
 for(const [p,q,o]of sides){
  // The well's walls, from the ceiling up to the curb, facing into the well.
  face(interior,[P(p[0],p[1],Y),P(q[0],q[1],Y),P(q[0],q[1],c0),P(p[0],p[1],c0)],D(-o[0],-o[1]),C.well);
  face(interior,[P(p[0],p[1],c0),P(q[0],q[1],c0),P(q[0],q[1],c1),P(p[0],p[1],c1)],D(o[0],o[1]),C.curb);
  const ip=toward(p,[cs,ct],inset/half),iq=toward(q,[cs,ct],inset/half),tp=toward(p,[cs,ct],1-ht/half),tq=toward(q,[cs,ct],1-ht/half);
  face(interior,[P(p[0],p[1],c1),P(q[0],q[1],c1),P(iq[0],iq[1],c1),P(ip[0],ip[1],c1)],up,C.curb);
  const span=Math.hypot(...D(ip[0]-tp[0],ip[1]-tp[1],c1-top)),wide=Math.hypot(...D(ip[0]-iq[0],ip[1]-iq[1]));
  face(lantern,[P(ip[0],ip[1],c1),P(iq[0],iq[1],c1),P(tq[0],tq[1],top),P(tp[0],tp[1],top)],D(o[0],o[1],1),undefined,[[0,0],[0,wide],[span,(wide+2*ht)/2],[span,(wide-2*ht)/2]]);
  // Glazing bars up the slope, 0.03 m proud of the glass.
  for(let k=0;k<=6;k++){
   const f=k/6,b0=toward(ip,iq,f),b1=toward(tp,tq,f),w=.05,along=D(iq[0]-ip[0],iq[1]-ip[1]),l=Math.hypot(...along),e:V3=[along[0]/l*w,0,along[2]/l*w];
   const out=D(o[0],o[1]),lift=(v:V3):V3=>[v[0]+out[0]*.02,v[1]+.03,v[2]+out[2]*.02];
   const A=lift(P(b0[0],b0[1],c1)),B=lift(P(b1[0],b1[1],top));
   face(interior,[[A[0]-e[0],A[1],A[2]-e[2]],[A[0]+e[0],A[1],A[2]+e[2]],[B[0]+e[0],B[1],B[2]+e[2]],[B[0]-e[0],B[1],B[2]-e[2]]],D(o[0],o[1],1),C.bar);
  }
 }
 const tc=[[-1,-1],[1,-1],[1,1],[-1,1]].map(([x,y])=>P(cs+x*ht,ct+y*ht,top));
 face(lantern,tc,up,undefined,[[0,0],[H.lanternTop,0],[H.lanternTop,H.lanternTop],[0,H.lanternTop]]);
 return {interior,glass,lantern};
}

// The glass atlas (procedural canvas, 1536 x 512, no image assets), three 512 px cells across: one cell of the dome's geometric tracery
// (R-wv1-c: pale glass in a dark cast-iron lattice of diagonals and roundels); a laylight (R-wv1-c's outer bays: warm-lit glass under fine
// lattice ironwork, six bays a side); a hall window (pale daylit panes in a sash). Null in Node, where the material keeps its colour.
let atlas:THREE.CanvasTexture|null|undefined;
export function bookingHallGlassTexture():THREE.CanvasTexture|null{
 if(atlas!==undefined)return atlas;atlas=null;
 if(typeof document==='undefined')return atlas;
 const c=document.createElement('canvas');c.width=1536;c.height=512;const g=c.getContext('2d');if(!g)return atlas;
 g.save();g.scale(2,2);
 const glow=g.createRadialGradient(128,128,10,128,128,180);glow.addColorStop(0,'#f4f8f8');glow.addColorStop(1,'#cfdadc');g.fillStyle=glow;g.fillRect(0,0,256,256);
 g.strokeStyle='#3b3430';g.lineWidth=7;g.strokeRect(3,3,250,250);g.lineWidth=4;
 g.beginPath();g.moveTo(128,0);g.lineTo(256,128);g.lineTo(128,256);g.lineTo(0,128);g.closePath();g.stroke();
 g.beginPath();g.moveTo(0,0);g.lineTo(256,256);g.moveTo(256,0);g.lineTo(0,256);g.stroke();
 g.beginPath();g.arc(128,128,46,0,Math.PI*2);g.stroke();
 for(const [x,y]of [[0,0],[256,0],[256,256],[0,256]]){g.beginPath();g.arc(x,y,40,0,Math.PI*2);g.stroke();}
 for(const [x,y]of [[128,40],[216,128],[128,216],[40,128]]){g.beginPath();g.arc(x,y,16,0,Math.PI*2);g.stroke();}
 g.restore();
 // The laylight: warm glass, darker towards the edges, under fine ironwork: a diagonal lattice across each bay with a quatrefoil round a
 // small boss at its centre (R-wv1-c). Every motif is mirror-symmetric: the earlier back-to-back C-scrolls, turned four ways round the
 // boss, read at the hall camera as a hooked-cross symbol (station baseline at d3cade4a), so nothing here may have a rotational hand.
 const lx=512,warm=g.createRadialGradient(lx+256,256,40,lx+256,256,380);warm.addColorStop(0,'#f6e7b8');warm.addColorStop(1,'#d9c590');g.fillStyle=warm;g.fillRect(lx,0,512,512);
 // Wave 4 (R-wv1-c's fine diagonal lattice with floral infill): the lattice at half the bay's pitch in thin bars, and the quatrefoils
 // smaller, their petals tinted, so the ironwork reads as a fine mesh rather than a row of bold motifs.
 const m=512/6;g.strokeStyle='#33261a';g.lineCap='round';
 g.save();g.beginPath();g.rect(lx,0,512,512);g.clip();
 g.lineWidth=1.6;g.beginPath();for(let k=-12;k<=12;k++){const o=k*m/2;g.moveTo(lx+o,0);g.lineTo(lx+o+512,512);g.moveTo(lx+512-o,0);g.lineTo(lx-o,512);}g.stroke();
 for(let i=0;i<6;i++)for(let j=0;j<6;j++){
  const x=lx+i*m+m/2,y=j*m+m/2,q=m*.12;
  g.fillStyle='rgba(176,128,58,0.45)';g.lineWidth=2.2;
  for(const [u,v] of [[1,0],[-1,0],[0,1],[0,-1]]){g.beginPath();g.arc(x+u*q,y+v*q,q,0,Math.PI*2);g.fill();g.stroke();}
  g.fillStyle='#33261a';g.beginPath();g.arc(x,y,4,0,Math.PI*2);g.fill();
 }
 g.restore();
 g.lineWidth=4;g.strokeStyle='#3b3024';for(let k=0;k<=6;k++){g.beginPath();g.moveTo(lx+k*m,0);g.lineTo(lx+k*m,512);g.stroke();g.beginPath();g.moveTo(lx,k*m);g.lineTo(lx+512,k*m);g.stroke();}
 // The window: pale daylit panes, a sash of six over six in a painted frame.
 const wx=1024,sky=g.createLinearGradient(0,0,0,512);sky.addColorStop(0,'#e8eef0');sky.addColorStop(1,'#bfcbd0');g.fillStyle=sky;g.fillRect(wx,0,512,512);
 g.strokeStyle='#5a4532';g.lineWidth=22;g.strokeRect(wx+11,11,490,490);g.lineWidth=12;g.beginPath();g.moveTo(wx,256);g.lineTo(wx+512,256);g.stroke();
 g.lineWidth=6;for(const f of [1/3,2/3]){g.beginPath();g.moveTo(wx+512*f,0);g.lineTo(wx+512*f,512);g.stroke();}for(const f of [1/4,3/4]){g.beginPath();g.moveTo(wx,512*f);g.lineTo(wx+512,512*f);g.stroke();}
 const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=8;atlas=t;return t;
}
