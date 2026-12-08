// Wave 10, the booking hall (station baseline 9ae434f3, "What blocks 9", S5 items 1-4): taller, chubbier putti with curls and fruit
// clusters (R-wv1-c2), bolder dentils and rosettes, a brass gallery round each globe's crown, and ornament on the dark ceiling round the
// dome (R-wv1-c).
import {WAVERLEY_W43_HALL} from '../src/waverley-hall-w43.ts';
import test from 'node:test';
import assert from 'node:assert/strict';
import {rgb} from '../src/materials.ts';
import {WAVERLEY_BLOCK_HEIGHT} from '../src/waverley-station-block.ts';
import {FRIEZE_PUTTO_SCALE,bookingHallBatches,bookingHallFrame,bookingHallFriezeParts,bookingHallLamps,WAVERLEY_HALL,WAVERLEY_HALL_PAINT} from '../src/waverley-booking-hall.ts';

const same=(a:ArrayLike<number>,b:ArrayLike<number>)=>[0,1,2].every(i=>Math.abs(a[i]!-b[i]!)<1e-6);
const hall=bookingHallBatches(0,WAVERLEY_BLOCK_HEIGHT).interior;
const verts=(hex:number)=>{const c=rgb(hex),out:number[][]=[];for(let v=0;v<hall.count;v++)if(same(hall.colors.slice(v*3,v*3+3),c))out.push(Array.from(hall.positions.slice(v*3,v*3+3)));return out;};

test('W10 S5: each putto stands most of the frieze tall, curls round its head, with three clusters of fruit and grapes (R-wv1-c2)',()=>{
 const parts=bookingHallFriezeParts(),o=(k:string)=>parts.filter(p=>p.kind===k).flatMap(p=>p.pts.map(([,y])=>y));
 const feet=Math.min(...o('leg')),crown=Math.max(...o('head'),...o('curl'));
 // Wave 9: feet 0.37 to crown 0.93 (0.56 of the panel, about 0.82 m); c2's putti fill most of the frieze.
 // Wave 20 pass 2 (re-pin, deliberate, same form; the w20 hall p1 cmp score read the 16 panels as crowded and asked "the putti about 20-25%
 // smaller ... the swag a shallow U"): the figures FRIEZE_PUTTO_SCALE (0.76) of
 // this size, so the floor is 0.62 x that (was 0.62).
 assert.ok(crown-feet>=.62*FRIEZE_PUTTO_SCALE,`putto ${(crown-feet).toFixed(2)} panel units tall`);
 assert.equal(parts.filter(p=>p.kind==='curl').length,2*5,'five curls round each head');
 assert.ok(parts.filter(p=>p.kind==='leg').length>=2*2*3,'foot, calf and thigh to each leg');
 assert.ok(parts.filter(p=>p.kind==='fruit').length>=8,'three clusters of fruit and the grapes');
});

// Hall p3 (w10 hall p2 score: the p2 dish, wider than the globe, read as a Saturn ring): a cup seated on the crown, no wider than the globe.
test('W10 S5: a brass gallery cup on every globe\'s crown under its rod, no wider than the globe',()=>{
 const H=WAVERLEY_HALL,brass=verts(WAVERLEY_HALL_PAINT.brass),yc=H.height-H.beamDepth-.04-H.lampDrop-H.globeRadius;
 for(const [x,z]of bookingHallLamps()){
  const mine=brass.filter(p=>Math.hypot(p[0]!-x,p[2]!-z)<.4),r=Math.max(...mine.map(p=>Math.hypot(p[0]!-x,p[2]!-z)));
  assert.ok(mine.length>=40,`gallery at ${x.toFixed(1)},${z.toFixed(1)}`);assert.ok(r<=H.globeRadius,`gallery out to ${r.toFixed(2)} m, inside the globe's ${H.globeRadius}`);
  assert.ok(mine.every(p=>p[1]!>yc+H.globeRadius*.4),'on the globe\'s top half');assert.ok(Math.max(...mine.map(p=>p[1]!))>yc+H.globeRadius,'up over its crown, to the rod');
  // Its mouth sits outside the glass at that height, so it shows, and it narrows upwards (a cup, not a dish).
  const low=Math.min(...mine.map(p=>p[1]!)),rl=Math.max(...mine.filter(p=>p[1]!<low+.03).map(p=>Math.hypot(p[0]!-x,p[2]!-z))),dy=low+H.gallery[2]-yc;
  assert.ok(rl>=Math.sqrt(H.globeRadius**2-dy*dy),`mouth ${rl.toFixed(3)} m outside the glass`);
  const top=Math.max(...mine.map(p=>p[1]!)),rt=Math.max(...mine.filter(p=>p[1]!>top-.01).map(p=>Math.hypot(p[0]!-x,p[2]!-z)));assert.ok(rt<rl-.05,'tapered');}
 assert.ok(rgb(WAVERLEY_HALL_PAINT.brass)[0]!<.75,'not lit as a globe at night');
});

// Re-pinned in wave 12 (was: gilt rosettes at least 0.17 m tall with giltShade hearts): the station baseline 90b121cd read them as
// "large, bright gold discs" where R-wv1-c2 shows small rosettes in relief on the wood (S5 item 3), so they are 0.12 m oak flowers with
// dark (flute) hearts; their size and wood are asked in waverley-w12-hall.test.ts. The same count of dark hearts is asked here.
test('W10 S5: the rosettes have dark hearts; the dentils 0.1 m wide',()=>{
 const H=WAVERLEY_HALL,[cx,cz]=bookingHallFrame().centre;
 const shade=verts(WAVERLEY_HALL_PAINT.flute).filter(p=>p[1]!<H.height+H.drumCornice&&p[1]!>H.height&&Math.abs(Math.hypot(p[0]!-cx,p[2]!-cz)-(H.drumRadius-.13))<.01);assert.ok(shade.length>=60*6,'a dark heart in each');
 const f1=H.height+H.drumHeight-H.drumCornice,dent=verts(WAVERLEY_HALL_PAINT.frame).filter(p=>Math.abs(p[1]!-(f1-.05))<=.051&&Math.abs(Math.hypot(p[0]!-cx,p[2]!-cz)-(H.drumRadius-.11))<.12);
 // Width from the dentil nearest the +s axis: its vertices' tangential spread.
 const F=bookingHallFrame(),tan=dent.map(p=>{const dx=p[0]!-cx,dz=p[2]!-cz,s=dx*F.u[0]+dz*F.u[1],t=dx*F.n[0]+dz*F.n[1];return s>3.5?t:NaN;}).filter(t=>Math.abs(t)<.08);
 assert.ok(Math.max(...tan)-Math.min(...tan)>=.095,`dentil ${(Math.max(...tan)-Math.min(...tan)).toFixed(3)} m wide`);
});

test('W10 S5: the ceiling round the dome is ornamented in every quarter, just under the ceiling and clear of the drum',()=>{
 const H=WAVERLEY_HALL,F=bookingHallFrame(),[cx,cz]=F.centre,orn=verts(WAVERLEY_HALL_PAINT.stencil);
 const quarters=new Set<string>();
 for(const p of orn){const dx=p[0]!-cx,dz=p[2]!-cz,s=dx*F.u[0]+dz*F.u[1],t=dx*F.n[0]+dz*F.n[1],r=Math.hypot(s,t);
  // re-pinned (Waverley wave 43 hall: coffers sunk 0.16 m, deliberately; same intent; was only H.height-0.012): a sunk coffer rib's
  // soffit hangs WAVERLEY_W43_HALL.ribDrop under that, still on the field.
  assert.ok([H.height-.012,H.height-.012-WAVERLEY_W43_HALL.ribDrop].some(y=>Math.abs(p[1]!-y)<1e-9),'just under the ceiling');
  assert.ok(r>H.drumRadius+H.cofferRing&&Math.max(Math.abs(s),Math.abs(t))<H.centralBay/2-H.beamWidth/2-.05,`at ${s.toFixed(2)},${t.toFixed(2)} on the field`);
  if(r>5.3)quarters.add(`${Math.sign(s)},${Math.sign(t)}`);}
 // Re-pinned wave 38 (deliberate; station baselines 37a7706a s1/s2 S5: the corner paterae "do not appear in c", so WAVERLEY_W38_HALL leaves them out):
 // the ring, chain and square fillets alone are 672 vertices a copy (was 1,320 with the paterae); the floor scaled with them, same form.
 assert.equal(quarters.size,4,'ornament in each corner');assert.ok(orn.length>=600,`${orn.length} ornament vertices`);
});
