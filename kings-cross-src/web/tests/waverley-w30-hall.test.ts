// Wave 30, the booking hall's frieze (station baselines 4a847bfc s1/s2 S5 1-3; R-wv1-c2): the putti's legs apart with blue ground
// between them, a garland of distinct fruit clusters with a pendant bunch at its middle, and the drum's pilasters c2's greyer mid oak.
import test from 'node:test';
import assert from 'node:assert/strict';
import {bookingHallFriezeParts,bookingHallSwag,FRIEZE_PUTTI,friezePuttoAt,WAVERLEY_HALL,WAVERLEY_HALL_PAINT} from '../src/waverley-booking-hall.ts';
import * as hall from '../src/waverley-booking-hall.ts';

type P=readonly [number,number];
const H=hall as unknown as Record<string,Record<string,unknown>|undefined>;
const inside=([x,y]:P,pts:readonly P[]):boolean=>{let c=false;for(let i=0,j=pts.length-1;i<pts.length;j=i++){const [xi,yi]=pts[i]!,[xj,yj]=pts[j]!;if((yi>y)!==(yj>y)&&x<(xj-xi)*(y-yi)/(yj-yi)+xi)c=!c;}return c;};
const luma=(n:number):number=>.299*(n>>16&255)+.587*(n>>8&255)+.114*(n&255);
const hue=(n:number):number=>{const [r,g,b]=[n>>16&255,n>>8&255,n&255].map(v=>v/255) as [number,number,number],mx=Math.max(r,g,b),mn=Math.min(r,g,b),d=mx-mn;
 if(d===0)return 0;const h=mx===r?((g-b)/d)%6:mx===g?(b-r)/d+2:(r-g)/d+4;return (h*60+360)%360;};

test('W30 S5 1: each putto\'s legs stand apart - open blue ground between them, clear of their darker copies, from the knees down',()=>{
 const relief=(WAVERLEY_HALL as unknown as {reliefW30?:readonly [number,number]}).reliefW30;
 assert.ok(relief,'the wave 30 relief drop');
 // The copy drops less far than wave 7's, so it no longer fills the gaps (still left and down: waverley-s5-wave7.test.ts).
 assert.ok(relief![0]<WAVERLEY_HALL.relief[0]&&relief![1]<WAVERLEY_HALL.relief[1]&&relief![0]>0&&relief![1]>0,'a shorter drop');
 const parts=bookingHallFriezeParts().filter(p=>p.layer==='relief'),shapes=[...parts.map(p=>p.pts),...parts.map(p=>p.pts.map(([f,o]):P=>[f-relief![0],o-relief![1]]))];
 for(const c of FRIEZE_PUTTI)for(const lo of [.4,.44,.48]){
  // Across the putto at this height (its own frame), the widest run of ground between the legs (x -0.04 to 0.06).
  let run=0,best=0;for(let x=-.04;x<=.06;x+=.002){const pt=friezePuttoAt(c,x,lo);if(shapes.some(s=>inside(pt,s))){run=0;}else{run+=.002;best=Math.max(best,run);}}
  // 0.05 of the putto's frame is about 3 px at the front panels (a panel about 78 px across at the hall camera).
  assert.ok(best>=.05,`the putto at ${c}: ${best.toFixed(3)} of open ground between the legs at o ${lo}`);}
});

test('W30 S5 2: the garland swells under its clusters and draws in between them, its fruit in clusters, a large pendant bunch',()=>{
 const G=H.WAVERLEY_W30_GARLAND as {depth:readonly number[];fruit:readonly (readonly [number,number,number])[];bunch:{r:readonly [number,number]}}|undefined;
 assert.ok(G,'the wave 30 garland');
 const parts=bookingHallFriezeParts(),swag=parts.filter(p=>p.kind==='swag'),fruit=parts.filter(p=>p.kind==='fruit');
 // The band's depth at each of its points: deepest under a cluster at least 1.7 times the narrowest waist between clusters.
 const depth=(i:number)=>{const p=swag[Math.min(i,swag.length-1)]!.pts,k=i<swag.length?[0,3]:[1,2];return p[k[1]!]![1]-p[k[0]!]![1];};
 const d=Array.from({length:swag.length+1},(_,i)=>depth(i)/bookingHallSwag(i/swag.length)[2]);
 assert.ok(Math.max(...d)>=1.7*Math.min(...d.slice(2,-2)),`band depths ${d.map(v=>v.toFixed(2)).join(' ')}`);
 // Clusters: every round fruit (six-sided, not the hands') has a neighbour within 0.08 of the panel, and the middle holds five.
 const ctr=(p:typeof fruit[number])=>{const fs=p.pts.map(([f])=>f),os=p.pts.map(([,o])=>o);return [(Math.min(...fs)+Math.max(...fs))/2,(Math.min(...os)+Math.max(...os))/2] as const;};
 const round=G!.fruit.filter(([t])=>t>.1&&t<.9);
 assert.equal(round.length,11,'eleven fruit in the clusters');
 assert.ok(round.filter(([t])=>Math.abs(t-.5)<.11).length>=5,'five fruit in the middle cluster');
 const cs=fruit.filter(p=>p.pts.length===6).map(ctr);
 for(const a of cs)assert.ok(cs.some(b=>b!==a&&Math.hypot(a[0]-b[0],a[1]-b[1])<.08),`a fruit at ${a.map(v=>v.toFixed(3))} in a cluster`);
 // The bunch at least 0.09 across (wave 21-29: 0.08).
 const bunch=fruit.find(p=>p.pts.length===8)!,bf=bunch.pts.map(([f])=>f);assert.ok(Math.max(...bf)-Math.min(...bf)>=.09-1e-9,'a large bunch');
});

test('W30 S5 3: the drum pilasters c2\'s greyer mid oak - about 0.88 of the blue ground\'s luma at a red-brown hue',()=>{
 const P=H.WAVERLEY_W29_PILASTER as {face:number;field:number};
 // R-wv1-c2 (MEASURED): oak 125,104,99 at hue 11-17 against the ground's 106,129,140; wave 29's face 0xb08a5e (hue 33) read orange.
 // The paint's hue stands about 8-13 degrees over the screen's (MEASURED, own hall2 capture: paint 0xbea69e, hue 15, showed 128,107,104,
 // hue 8), so paint at hue 12-24 shows at c2's 11-17 or near it.
 const h=hue(P.face);assert.ok(h>=12&&h<=24,`the face at hue ${h.toFixed(0)}`);
 const r=luma(P.face)/luma(WAVERLEY_HALL_PAINT.drumFrieze);assert.ok(r>=.85&&r<=.9,`the face ${r.toFixed(2)} of the ground`);
 assert.ok(hue(P.field)>=12&&hue(P.field)<=24&&luma(P.field)<luma(P.face),'the raised field the same oak a step under the face');
});
