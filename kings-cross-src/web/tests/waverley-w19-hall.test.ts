// Wave 19, the booking hall frieze and the concourse units (w18 block p2 cmp score, "what still blocks S5" 1-4; station baselines
// 7a84404b): broader frieze panels as R-wv1-c2's, the putti their size in metres with blue ground between each and its pilaster; taller
// consoles spanning the fascia, their sides an S-roll into a head volute and round a foot rosette (R-wv1-b3); a bigger tone step between
// neighbouring bays; the plinth lifted towards buff at the same hue.
import test from 'node:test';
import assert from 'node:assert/strict';
import {rgb} from '../src/materials.ts';
import {bookingHallFriezeParts,WAVERLEY_HALL} from '../src/waverley-booking-hall.ts';
import {CONCOURSE_PLINTH,concoursePlinthCourses,WAVERLEY_CONCOURSE_UNIT} from '../src/waverley-station-block.ts';

const H=WAVERLEY_HALL,U=WAVERLEY_CONCOURSE_UNIT;

test('W19 S5 4: the frieze\'s panels broad as c2\'s, at least 1.6 times as wide as the frieze is tall, the ribs still 16',()=>{
 const panel=2*Math.PI*H.drumRadius/H.drumPanels,frieze=H.drumHeight-2*H.drumCornice;
 assert.ok(panel/frieze>=1.6,`a panel ${panel.toFixed(2)} m wide on a ${frieze.toFixed(2)} m frieze`);
 assert.equal(H.domeRibs,16);
});

test('W19 S5 4: each putto keeps wave 18\'s width in metres, with ground between it and its pilaster',()=>{
 const panel=2*Math.PI*H.drumRadius/H.drumPanels,parts=bookingHallFriezeParts();
 const left=parts.filter(p=>p.kind!=='swag'&&p.kind!=='fruit'&&p.kind!=='ribbon'&&p.pts.every(([f])=>f<.5)).flatMap(p=>p.pts.map(([f])=>f));
 const [f0,f1]=[Math.min(...left),Math.max(...left)];
 // Wave 18's putto (16 panels of 1.571 m) spanned 0.268 panel units, 0.420 m, raised elbow to inner hand (MEASURED: the squeeze keeps metres, 16 / 12 x 0.201 units at 2.094 m): the same within 1 cm.
 assert.ok(Math.abs((f1-f0)*panel-.420)<.01,`putto ${((f1-f0)*panel).toFixed(3)} m wide`);
 // The pilaster's half (0.16 m) and at least 0.06 m of ground before the putto's outer edge.
 assert.ok(f0*panel>=.16+.06,`the putto's outer edge ${(f0*panel).toFixed(2)} m from the pilaster's centre`);
});

test('W19 S5 1: the console spans the fascia, from under the corona to the fascia\'s foot or lower',()=>{
 const yc=U.height-U.cornice,foot=yc-U.capital[1];
 assert.ok(foot<=U.fascia[0]&&foot>=U.glassTop-1e-9,`the console's foot at ${foot.toFixed(2)} m, the fascia's at ${U.fascia[0]} m`);
});

test('W19 S5 2-3: neighbouring bays part by about 18% as seen; the plinth lifted towards buff at the stone\'s warmth',()=>{
 assert.ok(2*U.carved.vary*U.carved.varyFloor>=.44,'neighbours part by 0.44 linear or more');
 const dressed=rgb(U.carved.stone),[low,up]=concoursePlinthCourses();
 assert.ok(CONCOURSE_PLINTH.low>=.5&&up[1]>=dressed[1]*.55,'both courses lighter than wave 18\'s 0.42 and 0.46');
 // Same hue as wave 18's: the ratios between channels unchanged (a lift, not a recolour).
 for(const c of [low,up])assert.ok(Math.abs(c[0]/c[1]-dressed[0]/dressed[1]*CONCOURSE_PLINTH.warm[0])<1e-9&&Math.abs(c[2]/c[1]-dressed[2]/dressed[1]*CONCOURSE_PLINTH.warm[2])<1e-9,'warmth kept');
});
