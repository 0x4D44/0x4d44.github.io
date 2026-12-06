// Wave 30, the booking hall's frieze (station baselines 4a847bfc s1/s2 S5 1-3; R-wv1-c2): the putti's legs apart with blue ground
// between them, chubby and softly modelled, and a thick garland of fruit with a pendant bunch at its middle. (Pass 2: pass 1's c2-oak
// pilaster face read as two-tone wood against the drum's other woodwork, whose paints older tests pin; withdrawn pending the lead.)
import test from 'node:test';
import assert from 'node:assert/strict';
import {bookingHallFriezeParts,FRIEZE_PUTTI,friezePuttoAt,WAVERLEY_HALL} from '../src/waverley-booking-hall.ts';
import * as hall from '../src/waverley-booking-hall.ts';

type P=readonly [number,number];
const H=hall as unknown as Record<string,Record<string,unknown>|undefined>;
const inside=([x,y]:P,pts:readonly P[]):boolean=>{let c=false;for(let i=0,j=pts.length-1;i<pts.length;j=i++){const [xi,yi]=pts[i]!,[xj,yj]=pts[j]!;if((yi>y)!==(yj>y)&&x<(xj-xi)*(y-yi)/(yj-yi)+xi)c=!c;}return c;};

test('W30 S5 1: each putto\'s legs stand apart - open blue ground between them, clear of their darker copies, from the knees down',()=>{
 const relief=(WAVERLEY_HALL as unknown as {reliefW30?:readonly [number,number]}).reliefW30;
 assert.ok(relief,'the wave 30 relief drop');
 // The copy drops less far than wave 7's, so it no longer fills the gaps (still left and down: waverley-s5-wave7.test.ts).
 assert.ok(relief![0]<WAVERLEY_HALL.relief[0]&&relief![1]<WAVERLEY_HALL.relief[1]&&relief![0]>0&&relief![1]>0,'a shorter drop');
 const parts=bookingHallFriezeParts().filter(p=>p.layer==='relief'),shapes=[...parts.map(p=>p.pts),...parts.map(p=>p.pts.map(([f,o]):P=>[f-relief![0],o-relief![1]]))];
 for(const c of FRIEZE_PUTTI)for(const lo of [.4,.44,.48]){
  // Across the putto at this height (its own frame), the widest run of ground between the legs (x -0.04 to 0.06).
  let run=0,best=0;for(let x=-.04;x<=.06;x+=.002){const pt=friezePuttoAt(c,x,lo);if(shapes.some(s=>inside(pt,s))){run=0;}else{run+=.002;best=Math.max(best,run);}}
  // 0.045 of the putto's frame is about 3 px at the front panels (a panel about 78 px across at the hall camera). (Pass 2: was 0.05;
  // the w30 hall p1 cmp score asked chubbier legs, still apart, and the free leg cannot stand further out than the pilaster's ground.)
  assert.ok(best>=.045,`the putto at ${c}: ${best.toFixed(3)} of open ground between the legs at o ${lo}`);}
});

// Pass 2 (w30 hall p1 cmp score: pass 1's waists read as "a thin beaded cord with three lumps"; c2's swag is "thick fruit and flowers
// along its whole length, fattest at the centre").
// Wave 31 (re-pin, deliberate): the station baselines 9f1ab05b s1/s2 S5 1-2 and the w30 hall p3 cmp score named this test's look - a
// band at least 1.26 of the swag's depth deep, fruit no further than 0.1 of t apart, a map overpainted darker than the putti - as the
// defect ("a filled crescent of bead-like cells with no blue ground showing"; "the garland darker gold than the putti"). The band is
// now a thin stem with open clusters (waverley-w31-hall.test.ts pins that); kept here, at the same tolerances: the irregular fruit
// (four or more sizes, the halves not mirrored, the largest over the bunch) and the large pendant bunch.
test('W30 S5 2: irregular fruit along the garland, a large pendant bunch',()=>{
 const G=H.WAVERLEY_W31_GARLAND as {fruit:readonly (readonly [number,number,number])[]}|undefined;
 assert.ok(G,'the wave 31 garland');
 const fruit=bookingHallFriezeParts().filter(p=>p.kind==='fruit');
 // Irregular, not a lattice (pass 3): three or more sizes, the halves not mirror images, the largest at the middle.
 const F=G!.fruit;assert.ok(new Set(F.map(([,,r])=>r)).size>=4,'four or more fruit sizes');
 assert.ok(F.some(([t,dr,r])=>!F.some(([u,er,q])=>Math.abs(u-(1-t))<1e-9&&er===dr&&q===r)),'the halves differ');
 assert.ok(F.every(([t,,r])=>t===.5||r<F.find(([u])=>u===.5)![2]),'the largest fruit over the bunch');
 // The bunch at least 0.09 across (wave 21-29: 0.08).
 const bunch=fruit.find(p=>p.pts.length===8)!,bf=bunch.pts.map(([f])=>f);assert.ok(Math.max(...bf)-Math.min(...bf)>=.09-1e-9,'a large bunch');
});

// Pass 2 (w30 hall p1 cmp score: "the legs read as thin stilts ... the figures lost their internal shading"; c2's putti are chubby
// and modelled).
test('W30 S5 1 p2: chubby legs and a round belly, the limbs shaded by one soft modelling across each putto',()=>{
 const U=H.WAVERLEY_W30_PUTTI as {legs:{weightW:readonly number[];freeW:readonly number[]};belly:number},F=H.WAVERLEY_W30_FRIEZE as {model?:{radius:number}};
 assert.ok(Math.max(...U.legs.weightW)>=.04&&Math.max(...U.legs.freeW)>=.045,'full thighs');
 assert.ok(U.legs.weightW[3]!>=.025&&U.legs.freeW[3]!>=.024,'full calves (pass 1: 0.019 and 0.024)');
 assert.ok(U.belly>=.1,`belly ${U.belly} (wave 22-29: 0.06)`);
 assert.ok(F.model&&F.model.radius>=.3,'one modelling over the whole figure');
});
