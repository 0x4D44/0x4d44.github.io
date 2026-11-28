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
 beamWidth:.7,beamDepth:.9,cofferBand:1.2,cofferEvery:1.1,ribWidth:.14,ribDepth:.22,laylightRecess:.35,
 /** Giant Order pilasters 0.9 m wide, 0.3 m proud, floor to entablature; the entablature 1.1 m deep (ASSUMED). */
 pilasterWidth:.9,pilasterDepth:.3,entablature:1.1,dado:1.1,
 /** The drum: 8 m across (MEASURED), 1.45 m high with 16 panels (MEASURED, rough); the dome over it rises 1.9 m to a 1.7 m cupola ring
  *  0.55 m high (ASSUMED, R-wv1-c: a shallow saucer). */
 drumRadius:4,drumHeight:1.45,drumPanels:16,domeRise:1.9,cupolaRadius:.85,cupolaHeight:.55,segments:32,
 /** Upper-storey windows 1.3 x 1.7 m from 4.4 m; ground-floor openings to the shops 3.4 m tall (ASSUMED, R-wv1-c's lower edge). */
 window:[1.3,1.7,4.4] as const,opening:3.4,
 /** Pendants hang 2.4 m under the ceiling, one in each outer bay (R-wv1-c shows them under the laylights). */
 pendantDrop:2.4,
 /** The roof lantern over the well: a 0.7 m curb (the cupola's top stands just inside it), glass hipped up 1.6 m to a 2.8 m flat top (ASSUMED; R-wv1-a shows glazing in the
  *  block's flat roof). */
 curb:.7,lanternRise:1.6,lanternTop:1.4,
} as const;
/** Mahogany and stained glass as in R-wv1-c / R-wv1-c2: mid-brown panelling with lit detail, not black. The ceiling's faces look down
 *  and get only the sky's ground bounce, so they are painted lighter than the wood they show, to read as R-wv1-c's brown coffers. ASSUMED. */
export const WAVERLEY_HALL_PAINT={
 floor:0x8a8278,wall:0x7a4c33,dado:0x55321f,pilaster:0x8c5a3a,capital:0xb08656,entablature:0x6a4029,frieze:0x936443,beam:0x6c4430,
 ceiling:0x8e5f40,coffer:0xa87850,window:0x4b5a66,frame:0xa07e5a,opening:0x16110d,iron:0x2f2a26,drumFrieze:0x9fc4be,gilt:0xc9a54f,
 pendant:0xf0e2bd,curb:0x7b7e80,bar:0x5c6166,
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
    rect(c-ww/2-.12,c+ww/2+.12,wy-.12,wy+wh+.12,.02,C.frame);rect(c-ww/2,c+ww/2,wy,wy+wh,.04,C.window);
   }
   // The ground floor's openings to the shops and the ticket area (HES: "altered"): one to a bay, a fascia over each.
   const ow=k===1?4:3;rect(m-ow/2,m+ow/2,0,H.opening,.1,C.opening);rect(m-ow/2-.2,m+ow/2+.2,H.opening,H.opening+.4,.12,C.frieze);
  }
 }
 // The nine-compartment ceiling: main beams on the grid, the outer eight bays each a coffered band round a recessed laylight.
 for(const [i,g]of gs.entries()){const s=i===0?H.beamWidth/2:i===3?lu-H.beamWidth/2:g;box(s,lv/2,Y-H.beamDepth/2,H.beamWidth,H.beamDepth,lv,C.beam,['+y']);}
 for(const [j,g]of gt.entries()){const t=j===0?H.beamWidth/2:j===3?lv-H.beamWidth/2:g;box(lu/2,t,Y-H.beamDepth/2+.01,lu,H.beamDepth-.02,H.beamWidth,C.beam,['+y']);}
 for(let i=0;i<3;i++)for(let j=0;j<3;j++){
  if(i===1&&j===1)continue;
  const s0=gs[i],s1=gs[i+1],t0=gt[j],t1=gt[j+1],m=H.cofferBand+H.beamWidth/2,a0=s0+m,a1=s1-m,b0=t0+m,b1=t1-m,R=H.laylightRecess;
  for(const q of [[s0,t0,s1,b0],[s0,b1,s1,t1],[s0,b0,a0,b1],[a1,b0,s1,b1]])face(interior,[P(q[0],q[1],Y),P(q[2],q[1],Y),P(q[2],q[3],Y),P(q[0],q[3],Y)],down,C.ceiling);
  // The recess walls, facing into the laylight, and the laylight itself (uv: the right half of the glass atlas).
  for(const [p,q,f]of [[[a0,b0],[a1,b0],[0,1]],[[a1,b0],[a1,b1],[-1,0]],[[a1,b1],[a0,b1],[0,-1]],[[a0,b1],[a0,b0],[1,0]]] as [Pt,Pt,Pt][])
   face(interior,[P(p[0],p[1],Y),P(q[0],q[1],Y),P(q[0],q[1],Y+R),P(p[0],p[1],Y+R)],D(f[0],f[1]),C.coffer);
  face(glass,[P(a0,b0,Y+R),P(a1,b0,Y+R),P(a1,b1,Y+R),P(a0,b1,Y+R)],down,undefined,[[.5,0],[1,0],[1,1],[.5,1]]);
  // Coffers: a moulded rim round the laylight and ribs across the band.
  const rib=H.ribWidth,dep=H.ribDepth,yr=Y-dep/2;
  box((a0+a1)/2,b0-rib/2,yr,a1-a0+2*rib,dep,rib,C.coffer,['+y']);box((a0+a1)/2,b1+rib/2,yr,a1-a0+2*rib,dep,rib,C.coffer,['+y']);
  box(a0-rib/2,(b0+b1)/2,yr,rib,dep,b1-b0,C.coffer,['+y']);box(a1+rib/2,(b0+b1)/2,yr,rib,dep,b1-b0,C.coffer,['+y']);
  const sm=(s0+a0)/2+H.beamWidth/4,sM=(a1+s1)/2-H.beamWidth/4,tm=(t0+b0)/2+H.beamWidth/4,tM=(b1+t1)/2-H.beamWidth/4;
  for(let k=1,n=Math.round((a1-a0)/H.cofferEvery);k<n;k++){const s=a0+k*(a1-a0)/n;box(s,tm,yr,rib,dep,m-H.beamWidth/2,C.coffer,['+y']);box(s,tM,yr,rib,dep,m-H.beamWidth/2,C.coffer,['+y']);}
  for(let k=1,n=Math.round((b1-b0)/H.cofferEvery);k<n;k++){const t=b0+k*(b1-b0)/n;box(sm,t,yr,m-H.beamWidth/2,dep,rib,C.coffer,['+y']);box(sM,t,yr,m-H.beamWidth/2,dep,rib,C.coffer,['+y']);}
  // A pendant under the laylight: a rod and a pale shade.
  const cs=(s0+s1)/2,ct=(t0+t1)/2;box(cs,ct,Y+R-(H.pendantDrop+R)/2,.04,H.pendantDrop+R,.04,C.iron);box(cs,ct,Y-H.pendantDrop-.15,.45,.3,.45,C.pendant);
 }
 // The central bay: the ceiling closes in from the bay's square to the drum's circle; the drum, the dome and its cupola above.
 const cs=(gs[1]+gs[2])/2,ct=(gt[1]+gt[2])/2,N=H.segments,half=H.centralBay/2,Rd=H.drumRadius;
 const Q=(r:number,th:number,y:number):V3=>P(cs+r*Math.cos(th),ct+r*Math.sin(th),y),ang=(k:number)=>k/N*Math.PI*2;
 const toAxis=(th:number,dy=0):V3=>D(-Math.cos(th),-Math.sin(th),dy);
 for(let k=0;k<N;k++){
  const a=ang(k),b=ang(k+1),sq=(th:number)=>half/Math.max(Math.abs(Math.cos(th)),Math.abs(Math.sin(th)));
  face(interior,[Q(sq(a),a,Y),Q(sq(b),b,Y),Q(Rd,b,Y),Q(Rd,a,Y)],down,C.ceiling);
  // The drum: a projecting lower cornice, the frieze, a projecting upper cornice that the dome springs from.
  const band=(r:number,y0:number,y1:number,color:Rgb):void=>face(interior,[Q(r,a,y0),Q(r,b,y0),Q(r,b,y1),Q(r,a,y1)],toAxis((a+b)/2),color);
  const ring=(r0:number,r1:number,y:number,color:Rgb,f:V3):void=>face(interior,[Q(r0,a,y),Q(r0,b,y),Q(r1,b,y),Q(r1,a,y)],f,color);
  band(Rd-.12,Y,Y+.3,C.entablature);ring(Rd-.12,Rd,Y,C.entablature,down);
  band(Rd,Y+.3,Y+1.15,C.drumFrieze);
  band(Rd-.2,Y+1.15,Y+H.drumHeight,C.beam);ring(Rd-.2,Rd,Y+1.15,C.beam,down);
 }
 // 16 panels: a wooden pilaster strip between each, and in each a gilt garland swag between two putti (R-wv1-c2).
 const P16=H.drumPanels;
 for(let k=0;k<P16;k++){
  const a=k/P16*Math.PI*2,b=(k+1)/P16*Math.PI*2,tan=D(-Math.sin(a),Math.cos(a));
  interior.box(Q(Rd-.07,a,Y+.725),[.32,.85,.14],{rotY:Math.atan2(-tan[2],tan[0]),color:C.pilaster});
  const r=Rd-.03,lerp=(f:number)=>a+(b-a)*f;
  const swag=(f0:number,y0:number,f1:number,y1:number):void=>face(interior,[Q(r,lerp(f0),y0-.05),Q(r,lerp(f1),y1-.05),Q(r,lerp(f1),y1+.05),Q(r,lerp(f0),y0+.05)],toAxis(lerp((f0+f1)/2)),C.gilt);
  swag(.22,Y+.95,.5,Y+.62);swag(.5,Y+.62,.78,Y+.95);
  for(const f of [.15,.85])face(interior,[Q(r,lerp(f-.035),Y+.4),Q(r,lerp(f+.035),Y+.4),Q(r,lerp(f+.035),Y+.95),Q(r,lerp(f-.035),Y+.95)],toAxis(lerp(f)),C.gilt);
 }
 // The dome: glass rings from the drum's cornice to the cupola, facing down into the hall; each cell one tracery motif (left half of the atlas).
 const rings=[Rd-.2,3.1,2.3,1.5,H.cupolaRadius],yDome=(r:number)=>bookingHallDomeY(r);
 for(let i=0;i+1<rings.length;i++)for(let k=0;k<N;k++){
  const a=ang(k),b=ang(k+1),r0=rings[i],r1=rings[i+1],mid=(a+b)/2;
  face(glass,[Q(r0,a,yDome(r0)),Q(r0,b,yDome(r0)),Q(r1,b,yDome(r1)),Q(r1,a,yDome(r1))],toAxis(mid,-1.2),undefined,[[0,0],[.5,0],[.5,1],[0,1]]);
 }
 // Cast-iron ribs under the glass: 16 meridians and a ring round the cupola.
 for(let k=0;k<P16;k++){
  const th=k/P16*Math.PI*2;
  for(let i=0;i+1<rings.length;i++){
   const r0=rings[i],r1=rings[i+1],w0=.06/r0,w1=.06/r1,y0=yDome(r0)-.05,y1=yDome(r1)-.05;
   face(interior,[Q(r0,th-w0,y0),Q(r0,th+w0,y0),Q(r1,th+w1,y1),Q(r1,th-w1,y1)],down,C.iron);
  }
 }
 const yc=yDome(H.cupolaRadius);
 for(let k=0;k<N;k++){
  const a=ang(k),b=ang(k+1);
  face(interior,[Q(H.cupolaRadius+.18,a,yc-.04),Q(H.cupolaRadius+.18,b,yc-.04),Q(H.cupolaRadius,b,yc-.04),Q(H.cupolaRadius,a,yc-.04)],down,C.iron);
  face(glass,[Q(H.cupolaRadius,a,yc),Q(H.cupolaRadius,b,yc),Q(H.cupolaRadius,b,yc+H.cupolaHeight),Q(H.cupolaRadius,a,yc+H.cupolaHeight)],toAxis((a+b)/2),undefined,[[0,0],[.5,0],[.5,1],[0,1]]);
  face(glass,[P(cs,ct,yc+H.cupolaHeight),Q(H.cupolaRadius,a,yc+H.cupolaHeight),Q(H.cupolaRadius,b,yc+H.cupolaHeight)],down,undefined,[[.25,.5],[0,0],[.5,0]]);
 }
 // The lantern over the well, on the block's flat roof: a lead curb, then glass hipped up to a flat glass top, with glazing bars.
 const s0=gs[1],s1=gs[2],t0=gt[1],t1=gt[2],c0=roof,c1=roof+H.curb,inset=.3,top=c1+H.lanternRise,ht=H.lanternTop/2;
 const sides:[Pt,Pt,Pt][]=[[[s0,t0],[s1,t0],[0,-1]],[[s1,t0],[s1,t1],[1,0]],[[s1,t1],[s0,t1],[0,1]],[[s0,t1],[s0,t0],[-1,0]]];
 const toward=(p:Pt,c:Pt,f:number):Pt=>[p[0]+(c[0]-p[0])*f,p[1]+(c[1]-p[1])*f];
 for(const [p,q,o]of sides){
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

// The glass atlas (procedural canvas, 512 x 256, no image assets): left half one cell of the dome's geometric tracery (R-wv1-c: pale
// glass in a dark cast-iron lattice of diagonals and roundels), right half a laylight (a grid of ornamental leaded squares, R-wv1-c's
// outer bays, warmer glass). Null in Node, where the material keeps its plain colour.
let atlas:THREE.CanvasTexture|null|undefined;
export function bookingHallGlassTexture():THREE.CanvasTexture|null{
 if(atlas!==undefined)return atlas;atlas=null;
 if(typeof document==='undefined')return atlas;
 const c=document.createElement('canvas');c.width=512;c.height=256;const g=c.getContext('2d');if(!g)return atlas;
 const glow=g.createRadialGradient(128,128,10,128,128,180);glow.addColorStop(0,'#f4f8f8');glow.addColorStop(1,'#cfdadc');g.fillStyle=glow;g.fillRect(0,0,256,256);
 g.strokeStyle='#3b3430';g.lineWidth=7;g.strokeRect(3,3,250,250);g.lineWidth=4;
 g.beginPath();g.moveTo(128,0);g.lineTo(256,128);g.lineTo(128,256);g.lineTo(0,128);g.closePath();g.stroke();
 g.beginPath();g.moveTo(0,0);g.lineTo(256,256);g.moveTo(256,0);g.lineTo(0,256);g.stroke();
 g.beginPath();g.arc(128,128,46,0,Math.PI*2);g.stroke();
 for(const [x,y]of [[0,0],[256,0],[256,256],[0,256]]){g.beginPath();g.arc(x,y,40,0,Math.PI*2);g.stroke();}
 for(const [x,y]of [[128,40],[216,128],[128,216],[40,128]]){g.beginPath();g.arc(x,y,16,0,Math.PI*2);g.stroke();}
 g.fillStyle='#d8d2a4';g.fillRect(256,0,256,256);
 for(let i=0;i<4;i++)for(let j=0;j<4;j++){
  const x=256+i*64,y=j*64;g.fillStyle=(i+j)%2?'#e6e0b4':'#cfd0a2';g.fillRect(x+3,y+3,58,58);
  g.strokeStyle='#4a3a2c';g.lineWidth=3;g.beginPath();g.arc(x+32,y+32,14,0,Math.PI*2);g.stroke();
  g.beginPath();g.moveTo(x+32,y+6);g.lineTo(x+32,y+58);g.moveTo(x+6,y+32);g.lineTo(x+58,y+32);g.stroke();
 }
 g.strokeStyle='#3b3430';g.lineWidth=6;for(let k=0;k<=4;k++){g.beginPath();g.moveTo(256+k*64,0);g.lineTo(256+k*64,256);g.stroke();g.beginPath();g.moveTo(256,k*64);g.lineTo(512,k*64);g.stroke();}
 const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=8;atlas=t;return t;
}
