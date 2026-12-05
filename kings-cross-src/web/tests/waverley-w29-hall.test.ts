// Wave 29, the booking hall's frieze (station baselines 47e0174d s1/s2 S5 1-2; R-wv1-c2): looping streamers, not zigzags; a curved,
// swelling raised arm; curls in a hair tone; the drum's pilasters a mid oak the full height with raised fields in their sunk ones.
import test from 'node:test';
import assert from 'node:assert/strict';
import {rgb} from '../src/materials.ts';
import {WAVERLEY_BLOCK_HEIGHT} from '../src/waverley-station-block.ts';
import {bookingHallBatches,bookingHallFriezeParts,bookingHallStreamers,FRIEZE_PUTTI,friezePuttoAt,WAVERLEY_HALL,WAVERLEY_HALL_PAINT,WAVERLEY_W8_FRIEZE} from '../src/waverley-booking-hall.ts';
import * as hall from '../src/waverley-booking-hall.ts';

type P=readonly [number,number];
const W29=hall as unknown as Record<string,Record<string,unknown>|undefined>;
const luma=(c:number|string):number=>{const n=typeof c==='string'?parseInt(c.slice(1),16):c;return .299*(n>>16&255)+.587*(n>>8&255)+.114*(n&255);};
// Two segments p-q and r-s cross (proper intersection).
const cross=(p:P,q:P,r:P,s:P):boolean=>{const d=(a:P,b:P,c:P)=>(b[0]-a[0])*(c[1]-a[1])-(b[1]-a[1])*(c[0]-a[0]);return d(p,q,r)*d(p,q,s)<0&&d(r,s,p)*d(r,s,q)<0;};

test('W29 S5 1: each painted streamer runs through one open loop - its line crosses itself - on its own side of the middle',()=>{
 const R=W29.WAVERLEY_W29_RIBBONS as {paintedLeft:readonly P[];paintedRight:readonly P[]}|undefined;
 assert.ok(R,'the wave 29 ribbon runs');
 for(const run of [R.paintedLeft,R.paintedRight]){let n=0;
  for(let i=0;i+1<run.length;i++)for(let j=i+2;j+1<run.length;j++)if(cross(run[i]!,run[i+1]!,run[j]!,run[j+1]!))n++;
  assert.equal(n,1,`${n} crossings along a streamer`);
  // The loop open: about a putto's head across (0.06 of the panel or more each way, 4 px at the front panels).
  const fs=run.map(([f])=>f),os=run.map(([,o])=>o);
  assert.ok(Math.max(...fs)-Math.min(...fs)>=.06&&Math.max(...os)-Math.min(...os)>=.1);}
 // The painted runs follow wave 29's, under the bed moulding.
 assert.ok(bookingHallStreamers().every(p=>p.pts.every(([,o])=>o<1.06)));
});

test('W29 S5 1: the built streamers are smooth - every turn from one quad to the next under 35 degrees, no zigzag',()=>{
 const rib=bookingHallFriezeParts().filter(p=>p.kind==='ribbon'&&p.pts.length===4);
 // Each quad's centre line, from the middle of its first and last points to the middle of its second and third.
 const line=(q:{pts:[number,number][]}):[P,P]=>{const m=(i:number,j:number):P=>[(q.pts[i]![0]+q.pts[j]![0])/2,(q.pts[i]![1]+q.pts[j]![1])/2];return [m(0,3),m(1,2)];};
 const dir=([p,q]:[P,P])=>Math.atan2(q[1]-p[1],q[0]-p[0]);
 let pairs=0;
 for(let i=1;i<rib.length;i++){const a=line(rib[i-1]!),b=line(rib[i]!);
  // Consecutive quads of one band: the second starts where the first ends.
  if(Math.hypot(b[0][0]-a[1][0],b[0][1]-a[1][1])>1e-9)continue;pairs++;
  let d=Math.abs(dir(b)-dir(a));if(d>Math.PI)d=2*Math.PI-d;
  assert.ok(d<35*Math.PI/180,`a turn of ${(d*180/Math.PI).toFixed(0)} degrees at f ${a[1][0].toFixed(3)}`);}
 assert.ok(pairs>=15,`${pairs} joints checked`);
});

test('W29 S5 1: the raised upper arm swells and bows up through its middle; the curls in a hair tone darker than the face',()=>{
 const [,cr]=FRIEZE_PUTTI,arm=bookingHallFriezeParts().filter(p=>p.kind==='arm'&&p.pts.length===4&&p.pts.every(([f])=>f>.5));
 // The upper arm: the quads between the shoulder (-0.055, 0.8) and the elbow (-0.21, 0.88), in the panel.
 const [s0,s1]=[friezePuttoAt(cr,-.055,.8),friezePuttoAt(cr,-.21,.88)],mid=friezePuttoAt(cr,-.133,.84);
 const near=(p:P,q:P)=>Math.hypot(p[0]-q[0],p[1]-q[1])<.03;
 const upper=arm.filter(q=>q.pts.some(p=>near(p,s0))||q.pts.some(p=>near(p,s1)));
 assert.ok(upper.length>=2,`${upper.length} quads in the upper arm (wave 28: one straight bar)`);
 const top=Math.max(...upper.flatMap(q=>q.pts).filter(([f])=>Math.abs(f-mid[0])<.02).map(([,o])=>o));
 assert.ok(top>mid[1]+.03,'the arm bows up over the straight line');
 const H=W29.WAVERLEY_W29_HAIR as {lit:string;mid:string;rim:string;loopHole:number}|undefined;
 assert.ok(H,'the hair tone');
 assert.ok(luma(H.mid)<.85*luma(WAVERLEY_W8_FRIEZE.mid)&&luma(H.lit)<luma(WAVERLEY_W8_FRIEZE.lit),'the curls darker than the face');
 assert.ok(H.loopHole>=.35&&H.loopHole<=.65,'each bow loop open in its middle');
});

test('W29 S5 2: each drum pilaster a mid oak face its full height, with a raised field in each of its two sunk fields',()=>{
 const P=W29.WAVERLEY_W29_PILASTER as {face:number;field:number}|undefined;
 assert.ok(P,'the wave 29 pilaster paint');
 const H=WAVERLEY_HALL,{interior}=bookingHallBatches(0,WAVERLEY_BLOCK_HEIGHT);
 const tris=(c:number)=>{const x=rgb(c),ys:number[][]=[];for(let i=0;i<interior.indices.length;i+=3){const v=interior.indices[i]!;
  if([0,1,2].every(k=>Math.abs(interior.colors[v*3+k]!-x[k]!)<1e-6))ys.push([0,1,2].map(k=>interior.positions[interior.indices[i+k]!*3+1]!));}return ys;};
 const face=tris(P.face),field=tris(P.field);
 assert.equal(face.length,2*H.drumPanels,'one face (two triangles) to each pilaster');
 assert.equal(field.length,2*2*H.drumPanels,'two raised fields to each pilaster');
 // Full height: each face spans the frieze from its foot to its top (wave 5's o 0.3 to 1.03 of 0.85: 0.86 of the frieze or more).
 const span=Math.max(...face.flat())-Math.min(...face.flat()),frieze=H.drumHeight-2*H.drumCornice;
 assert.ok(span>=.8*frieze,`the face ${span.toFixed(2)} m tall`);
 // Lighter than wave 28's panels (c2's oak about two thirds of the ground's tone), the raised field between it and the dark sunk field.
 assert.ok(luma(P.face)>=1.4*luma(WAVERLEY_HALL_PAINT.panel)&&luma(P.field)<luma(P.face)&&luma(P.field)>luma(WAVERLEY_HALL_PAINT.wallPanel),'oak, a field and its groove');
 // In paint, under the blue ground's (the pilasters' faces stand in a dimmer light than the ground: wave 28's panel paint at 96 luma
 // showed about 44 on screen where the ground's 194 showed about 130).
 assert.ok(luma(P.face)<=.9*luma(WAVERLEY_HALL_PAINT.drumFrieze),'under the blue ground');
});
