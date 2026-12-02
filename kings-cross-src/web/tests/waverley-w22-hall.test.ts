// Wave 22, the booking hall's frieze (station baselines d2579a64 s1/s2, S5 1-3; w21 hall p3 cmp score section 4; R-wv1-c2): long
// S-streamers from each putto into the panel's upper middle; rounder putti (a round head, a pear-shaped torso); a fuller swag that reads
// from hand to hand, with fruit over the putti's bellies.
import test from 'node:test';
import assert from 'node:assert/strict';
import {bookingHallFriezeParts,bookingHallSwag,FRIEZE_PUTTI,friezePuttoAt,WAVERLEY_HALL} from '../src/waverley-booking-hall.ts';

const H=WAVERLEY_HALL,panel=2*Math.PI*H.drumRadius/H.drumPanels,frieze=(H.drumHeight-2*H.drumCornice)/.85;// metres per f, per o
const parts=bookingHallFriezeParts();
const span=(pts:readonly (readonly [number,number])[],i:0|1):number=>Math.max(...pts.map(p=>p[i]))-Math.min(...pts.map(p=>p[i]));

test('W22 S5 1: a long S-streamer from each putto into the panel\'s upper middle, 2-3 px wide, crests and troughs along it',()=>{
 const rib=parts.filter(p=>p.kind==='ribbon'&&p.pts.every(([,o])=>o>.8));
 for(const side of [-1,1]){const c=side<0?FRIEZE_PUTTI[0]:FRIEZE_PUTTI[1],mine=rib.filter(p=>p.pts.every(([f])=>side<0?f<.5:f>.5)),pts=mine.flatMap(p=>p.pts);
  // It reaches from the putto at least 0.27 of the panel toward the middle (c2: about 35-40% of the panel with the figure's own side).
  const inner=side<0?Math.max(...pts.map(([f])=>f)):Math.min(...pts.map(([f])=>f));
  assert.ok(Math.abs(inner-c)>=.27,`the ${side<0?'left':'right'} streamer reaches ${Math.abs(inner-c).toFixed(3)} from its putto`);
  // Its run (the quads, four points) is a band 0.03 or more wide at its broad folds: 2 px or more at the front panels (about 65 px a panel).
  const quads=mine.filter(p=>p.pts.length===4),wide=Math.max(...quads.map(p=>Math.hypot(p.pts[0]![0]-p.pts[3]![0],p.pts[0]![1]-p.pts[3]![1])));
  assert.ok(wide>=.03,`the streamer ${wide.toFixed(3)} wide`);
  // It fills the upper middle: a point at o 0.95 or over between 0.28 and 0.72 across.
  assert.ok(pts.some(([f,o])=>o>=.95&&f>=.28&&f<=.72),'the streamer rises into the upper middle');
  // An S: its middle line rises and falls at least three times along its run.
  const mids=quads.map(p=>(p.pts[0]![1]+p.pts[1]![1]+p.pts[2]![1]+p.pts[3]![1])/4);let turns=0;
  for(let i=2;i<mids.length;i++)if(Math.sign(mids[i]!-mids[i-1]!)!==Math.sign(mids[i-1]!-mids[i-2]!))turns++;
  assert.ok(turns>=2,`${turns} turns along the streamer`);}
});

test('W22 S5 2: the putti are rounded - a round head, a pear-shaped torso of 16, wider at the belly than the chest',()=>{
 for(const p of parts.filter(q=>q.kind==='head')){
  const r=(span(p.pts,0)*panel)/(span(p.pts,1)*frieze);assert.ok(r>=.85&&r<=1.15,`the head ${r.toFixed(2)} as wide as tall`);}
 for(const p of parts.filter(q=>q.kind==='body')){assert.ok(p.pts.length>=16,`a torso of ${p.pts.length} sides`);
  const os=p.pts.map(([,o])=>o),mid=(Math.max(...os)+Math.min(...os))/2,w=(lo:boolean)=>span(p.pts.filter(([,o])=>lo?o<mid:o>=mid),0);
  assert.ok(w(true)>=1.08*w(false),`the belly ${w(true).toFixed(3)} against the chest ${w(false).toFixed(3)}`);}
 // The curls stand proud round the crown: five a head, each 0.05 or more across in the putto's frame.
 for(const p of parts.filter(q=>q.kind==='curl'))assert.ok(span(p.pts,1)>=.05,'a curl 0.05 tall');
});

test('W22 S5 3: a fuller swag from hand to hand, heavy at its ends, with fruit over each putto\'s belly',()=>{
 assert.ok(bookingHallSwag(0)[2]>=.04&&bookingHallSwag(1)[2]>=.04,`the swag ${bookingHallSwag(0)[2].toFixed(3)} deep at the hands`);
 assert.ok(bookingHallSwag(.5)[2]>=.085,`the swag ${bookingHallSwag(.5)[2].toFixed(3)} deep at its sag`);
 const fruit=parts.filter(p=>p.kind==='fruit');assert.ok(fruit.length>=14,`${fruit.length} fruit parts`);
 for(const c of FRIEZE_PUTTI){const [b0]=friezePuttoAt(c,-.06,0),[b1]=friezePuttoAt(c,.06,0),[lo,hi]=[Math.min(b0,b1),Math.max(b0,b1)];
  assert.ok(fruit.some(p=>{const fs=p.pts.map(([f])=>f),m=(Math.min(...fs)+Math.max(...fs))/2;return m>lo&&m<hi;}),`fruit over the belly of the putto at ${c}`);}
 // The putti stand a little further out (0.185 or less from their pilasters' centres), so more of the swag shows on the ground.
 assert.ok(FRIEZE_PUTTI[0]<=.185&&FRIEZE_PUTTI[1]>=.815,`putti at ${FRIEZE_PUTTI.join(', ')}`);
});

// Pass 2 (w22 hall p1 cmp score: "the right streamer reads as a detached letter 'r' ... a gap of about 3 px before the raised elbow;
// join it to the hand at the elbow with no gap"): the right streamer starts on the raised forearm - a ribbon point inside the arm - and
// runs from there as one band into the upper middle.
test('W22 S5 1 p2: the right streamer is joined to the raised forearm, no gap, and runs on into the upper middle',()=>{
 type P=[number,number];
 const inside=([x,y]:P,pts:readonly P[]):boolean=>{let c=false;for(let i=0,j=pts.length-1;i<pts.length;j=i++){const [xi,yi]=pts[i]!,[xj,yj]=pts[j]!;if((yi>y)!==(yj>y)&&x<(xj-xi)*(y-yi)/(yj-yi)+xi)c=!c;}return c;};
 const raised=parts.filter(p=>p.kind==='arm'&&p.pts.every(([f])=>f>.5)&&p.pts.some(([,o])=>o>.85));
 const rib=parts.filter(p=>p.kind==='ribbon'&&p.pts.every(([f,o])=>f>.5&&o>.8));
 const joined=rib.filter(p=>p.pts.length===4&&p.pts.some(q=>raised.some(a=>inside(q,a.pts))));
 assert.ok(joined.length>0,'a streamer quad starts inside the raised arm');
 // The band runs on from the join to within 0.05 of the panel's middle (one band, not a stroke beside the arm).
 assert.ok(Math.min(...rib.flatMap(p=>p.pts.map(([f])=>f)))<=.55,'the right streamer reaches the middle');
});
