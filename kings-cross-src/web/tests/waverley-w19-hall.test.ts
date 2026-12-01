// Wave 19, the booking hall frieze and the concourse units (w18 block p2 cmp score, "what still blocks S5" 1-4; station baselines
// 7a84404b): broader frieze panels as R-wv1-c2's, the putti their size in metres with blue ground between each and its pilaster; taller
// consoles spanning the fascia, their sides an S-roll into a head volute and round a foot rosette (R-wv1-b3); a bigger tone step between
// neighbouring bays; the plinth lifted towards buff at the same hue.
import test from 'node:test';
import assert from 'node:assert/strict';
import {rgb} from '../src/materials.ts';
import {bookingHallFriezeParts,WAVERLEY_HALL} from '../src/waverley-booking-hall.ts';
import {CONCOURSE_PLINTH,concoursePlinthCourses,concourseUnitBatches,WAVERLEY_CONCOURSE_UNIT,WAVERLEY_CONCOURSE_UNIT_IDS} from '../src/waverley-station-block.ts';
import {unpackWaverleyScene} from '../../core/waverley-data.ts';
import dataFile from '../src/data/waverley-scene.json' with {type:'json'};

const H=WAVERLEY_HALL,U=WAVERLEY_CONCOURSE_UNIT;

// Wave 20 (re-pin, deliberate; was: a panel at least 1.6 times as wide as the frieze is tall, on 12 panels): the station baselines
// 318381d5 (s1 S5 2) and the w19 hall p1 cmp score (section 4, 1) ask the panels to match the 16 ribs ("12 do not divide evenly";
// wv1-c about 16-18), with the panels kept broad "by narrowing the pilasters rather than the panels". On the 8 m drum 16 panels are
// 1.57 m, so the pin is now the ground between the pilasters: at least 1.05 times the frieze's height (0.32 m pilasters gave 1.0).
test('W19 S5 4 (re-pinned w20): one panel to each rib bay, the ground between the pilasters broad, at least 1.05 times the frieze\'s height',()=>{
 const panel=2*Math.PI*H.drumRadius/H.drumPanels,frieze=H.drumHeight-2*H.drumCornice;
 assert.equal(H.drumPanels,H.domeRibs);
 assert.ok((panel-H.drumPilaster)/frieze>=1.05,`ground ${(panel-H.drumPilaster).toFixed(2)} m wide on a ${frieze.toFixed(2)} m frieze`);
 assert.equal(H.domeRibs,16);
});

// Wave 20 (re-pin, deliberate; was: the left putto 0.400 m wide within 1 cm, wave 18's raised elbow to inner hand, and 0.06 m of ground
// past a 0.32 m pilaster): the station baselines 318381d5 (S5 1) read both raised arms as stiff, and the w20 hall p1 cmp score read the
// 16 panels as crowded ("scale the putti down about 20-25% and stand them at the outer quarter, clear of the pilasters"), so each putto is
// now 0.76 of wave 18's size: asked here, each 0.25-0.32 m wide, with at least 0.04 m of ground between it and its (now 0.2 m) pilaster.
test('W19 S5 4 (re-pinned w20): each putto about three quarters of wave 18\'s size, with ground between it and its pilaster',()=>{
 const panel=2*Math.PI*H.drumRadius/H.drumPanels,parts=bookingHallFriezeParts(),fig=parts.filter(p=>p.kind!=='swag'&&p.kind!=='fruit'&&p.kind!=='ribbon');
 for(const side of [-1,1]){const fs=fig.filter(p=>p.pts.every(([f])=>side<0?f<.5:f>.5)).flatMap(p=>p.pts.map(([f])=>f)),[f0,f1]=[Math.min(...fs),Math.max(...fs)];
  // Wave 21 (re-pin, deliberate; was at most 0.32 m): the station baselines 8987e54d (S5 1-2) asked full-height putti and the right one's
  // elbow raised out to the side (c2), so a figure is now up to 0.45 m wide with its elbow; the ground to the pilaster below is unchanged.
  assert.ok((f1-f0)*panel<=.45&&(f1-f0)*panel>=.25,`putto ${((f1-f0)*panel).toFixed(3)} m wide`);
  const outer=side<0?f0:1-f1;
  assert.ok(outer*panel>=H.drumPilaster/2+.04,`the putto's outer edge ${(outer*panel).toFixed(2)} m from the pilaster's centre`);}
});

test('W19 S5 1: the console spans the fascia, from under the corona to the fascia\'s foot or lower',()=>{
 const yc=U.height-U.cornice,foot=yc-U.capital[1];
 assert.ok(foot<=U.fascia[0]&&foot>=U.glassTop-1e-9,`the console's foot at ${foot.toFixed(2)} m, the fascia's at ${U.fascia[0]} m`);
});

test('W19 S5 2-3: neighbouring bays part by about 18% as seen; the plinth lifted towards buff at the stone\'s warmth',()=>{
 assert.ok(2*U.carved.vary*U.carved.varyFloor>=.44,'neighbours part by 0.44 linear or more');
 const dressed=rgb(U.carved.stone),[low,up]=concoursePlinthCourses();
 assert.ok(CONCOURSE_PLINTH.low>=.55&&up[1]>=dressed[1]*.6,'both courses lighter than wave 18\'s 0.42 and 0.46');
 // Same hue as wave 18's: the ratios between channels unchanged (a lift, not a recolour).
 for(const c of [low,up])assert.ok(Math.abs(c[0]/c[1]-dressed[0]/dressed[1]*CONCOURSE_PLINTH.warm[0])<1e-9&&Math.abs(c[2]/c[1]-dressed[2]/dressed[1]*CONCOURSE_PLINTH.warm[2])<1e-9,'warmth kept');
});

test('W19 S5 2: the plinth steps in tone with its bays: neighbouring pieces of the upper course part by 0.44 x or more',()=>{
 const data=unpackWaverleyScene(dataFile as never),up=concoursePlinthCourses()[1],U=WAVERLEY_CONCOURSE_UNIT,hy=U.plinthSteps[1][0]-U.plinthSteps[0][0];
 let steps=0;
 for(const id of WAVERLEY_CONCOURSE_UNIT_IDS){const {trim}=concourseUnitBatches([data.buildings.find(b=>b.id===id)!],()=>0),fs:number[]=[];
  for(let q=0;q+3<trim.count;q+=4){const ys=[0,1,2,3].map(k=>trim.positions[(q+k)*3+1]!),c=trim.colors.slice(q*3,q*3+3),f=c[0]!/up[0];
   if(Math.abs(Math.max(...ys)-Math.min(...ys)-hy)<1e-6&&up.every((v,j)=>Math.abs(v*f-c[j]!)<1e-9))fs.push(f);}
  for(let k=1;k<fs.length;k++)if(Math.abs(fs[k]!-fs[k-1]!)>=2*U.carved.vary*U.carved.varyFloor-1e-6)steps++;}
 assert.ok(steps>=20,`${steps} tone steps along the plinth`);
});
