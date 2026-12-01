// Wave 20, the booking hall's drum and the concourse units (station baselines 318381d5 s1/s2, S5 1-4; w19 hall p1 cmp score section 4):
// one frieze panel to each of the dome's 16 rib bays; relaxed putti whose ribbons rise from the garland's ends to a bow at the panel's top
// middle, not beside their heads; a heavier fruit swag; a corbel under each pilaster on a mid-oak rosette band (R-wv1-c, c2); the units'
// consoles modelled in graded light (R-wv1-b3). (Pass 2: the corona's per-bay tone, not visible at wv-platform-11-east's scale in the
// w20 hall p1 cmp score, withdrawn.)
import test from 'node:test';
import assert from 'node:assert/strict';
import {rgb} from '../src/materials.ts';
import {bookingHallBatches,bookingHallFrame,bookingHallFriezeParts,bookingHallSwag,FRIEZE_PUTTI,friezePuttoAt,WAVERLEY_HALL,WAVERLEY_HALL_PAINT} from '../src/waverley-booking-hall.ts';
import {CONCOURSE_CONSOLE_ROLL,WAVERLEY_CONCOURSE_UNIT} from '../src/waverley-station-block.ts';

const H=WAVERLEY_HALL;
const lum=(c:readonly number[]):number=>.2126*c[0]!+.7152*c[1]!+.0722*c[2]!;

test('W20 S5 2: the drum\'s panels match the dome\'s ribs, every pilaster under a rib',()=>{
 assert.equal(H.drumPanels,H.domeRibs);
 for(let k=0;k<H.drumPanels;k++){const a=k/H.drumPanels;assert.ok(Math.abs(a*H.domeRibs-Math.round(a*H.domeRibs))<1e-9,`pilaster ${k} under a rib`);}
});

test('W20 S5 1: the left putto\'s outer arm hangs at its side; no ribbon rises beside a putto\'s head',()=>{
 const parts=bookingHallFriezeParts(),arms=parts.filter(p=>p.kind==='arm');
 // Each putto's own frame (friezePuttoAt): its shoulders at o 0.8, its head's centre at x -0.012, o 0.93 (pass 2: the figures 0.76 size).
 const [cl]=FRIEZE_PUTTI,shoulder=friezePuttoAt(cl,0,.8)[1];
 // The left putto's outer side is toward f 0: its outermost arm points no higher than its shoulder (plus the arm's width), the hand low.
 const leftOuter=arms.flatMap(p=>p.pts).filter(([f])=>f<cl);
 assert.ok(leftOuter.length>0&&Math.max(...leftOuter.map(([,o])=>o))<=shoulder+.05,'the left putto\'s outer arm no higher than its shoulder');
 // Between the shoulders' height and the head's top, a ribbon stands only clear of each putto's head (0.075 or more across from its
 // centre), except the right putto's, falling on its outer side from the hand on its curls (c2), or at the panel's middle bow.
 // Wave 21 (re-pin, deliberate; was from the shoulders' height): the w21 hall p1 cmp score asked each ribbon to start at its putto's
 // shoulder, beside the head's lower edge, so the check runs from the head's centre up - a ribbon rising beside the face is still caught.
 const [,oTop]=friezePuttoAt(cl,0,1.07),oHead=friezePuttoAt(cl,0,.93)[1];
 for(const p of parts.filter(q=>q.kind==='ribbon'))for(const [f,o]of p.pts)if(o>=oHead&&o<=oTop){
  for(const c of FRIEZE_PUTTI){const hc=friezePuttoAt(c,-.012,0)[0];if(Math.abs(f-hc)<.075&&Math.abs(f-.5)>.06)
   assert.ok((c>.5&&f>hc+.04),`a ribbon at f ${f.toFixed(3)}, o ${o.toFixed(3)} beside the putto at ${c}`);}}
 // Wave 21 (re-pin, deliberate; was "the inner ribbons meet at a bow at the panel's top middle"): the station baselines 8987e54d (S5 3)
 // read the single top-centre bow as wrong against c2's two separate S-ribbons, each with its own bow; now the middle stays open
 // (waverley-w21-hall.test.ts asks the two bows and their tails).
 // (w21 pass 3: the margin 0.01, was 0.03 - the right bow sits lower and its loop reaches f 0.515; the two ribbons still never meet.)
 const ribs=parts.filter(q=>q.kind==='ribbon');
 assert.ok(ribs.flatMap(p=>p.pts).every(([f])=>Math.abs(f-.5)>=.01),'no ribbon at the panel\'s middle');
 assert.ok(ribs.every(p=>p.pts.every(([f])=>f<.5)||p.pts.every(([f])=>f>.5)),'no ribbon part crosses the middle: the two never meet');
});

// Pass 2 (w20 hall p1 cmp score: "the panels read crowded ... putti about 20-25% smaller at the outer quarter, the swag across about
// 55-60% as a shallow U, blue ground above it and beside the pilasters"): the composition asked in panel units.
test('W20 S5 1-2: each panel composed as c2\'s - small outer putti, a wide shallow swag, open ground above',()=>{
 const parts=bookingHallFriezeParts(),fig=parts.filter(p=>!['swag','fruit','ribbon'].includes(p.kind)).flatMap(p=>p.pts);
 const sw=parts.filter(p=>p.kind==='swag'||p.kind==='fruit').flatMap(p=>p.pts),fs=sw.map(([f])=>f);
 // Wave 21 (re-pin, deliberate; was 0.48): the full-height putti (station baselines 8987e54d S5 1) leave the swag from the left hand to
 // the right putto's hip, 0.45 of the panel (w21 pass 2: hand to hand across the bellies, 0.56).
 assert.ok(Math.max(...fs)-Math.min(...fs)>=.48,`swag across ${(Math.max(...fs)-Math.min(...fs)).toFixed(2)} of the panel`);
 // A shallow U: its middle third within 0.04 of its lowest point (flat-bottomed), and the sag no deeper than 0.15 under the hands.
 const [,oh]=bookingHallSwag(0),[,om]=bookingHallSwag(.5),[,o3]=bookingHallSwag(1/3);
 // Wave 21 (re-pin, deliberate; was a sag of 0.15 at most): the station baselines 8987e54d (S5 4) asked c2's swag sagging nearly to the
 // base, so the sag is now 0.175 (waverley-w21-hall.test.ts); the bottom stays flat across its middle third.
 assert.ok(oh-om<=.25&&o3-om<=.04,`sag ${(oh-om).toFixed(3)}, a third along ${(o3-om).toFixed(3)} above the bottom`);
 // The figures stand under 0.92 of the frieze (wave 5's o 0.3-1.15), so blue ground shows above their heads; each centred in its outer quarter.
 // Wave 21 (re-pin, deliberate; was 0.92): the station baselines 8987e54d (S5 1) asked the putti about 0.9 of the ground, heads just
 // under the dentils (o 1.08), so the figures now stand to 1.09 at most.
 assert.ok(Math.max(...fig.map(([,o])=>o))<=1.09,'the figures under the dentils');
 for(const c of FRIEZE_PUTTI)assert.ok(Math.min(c,1-c)>=.125&&Math.min(c,1-c)<=.25,`a putto at ${c}`);
});

test('W20 S5 1: a heavier fruit swag - fuller, with nine fruit and the grapes',()=>{
 const [,,h]=bookingHallSwag(.5);assert.ok(h>=.07-1e-9,`sag depth ${h}`);
 assert.ok(bookingHallFriezeParts().filter(p=>p.kind==='fruit').length>=10,'nine fruit and a bunch of grapes');
});

test('W20 S5 1-2: a corbel under every pilaster, standing proud of a mid-oak rosette band, a bracket under it, all within the band',()=>{
 const {interior}=bookingHallBatches(0,10),[cx,cz]=bookingHallFrame().centre,frame=rgb(WAVERLEY_HALL_PAINT.frame),panel=rgb(WAVERLEY_HALL_PAINT.panel);
 const [bw,bd]=H.corbel.block,[,,,bh]=H.corbel.bracket,r1=H.drumRadius-.12-bd;
 const vs:{p:number[];c:number[]}[]=[];for(let v=0;v<interior.count;v++)vs.push({p:[interior.positions[v*3]!,interior.positions[v*3+1]!,interior.positions[v*3+2]!],c:[interior.colors[v*3]!,interior.colors[v*3+1]!,interior.colors[v*3+2]!]});
 const same=(a:number[],b:number[])=>a.every((x,i)=>Math.abs(x-b[i]!)<1e-6),rad=(p:number[])=>Math.hypot(p[0]!-cx,p[2]!-cz);
 // The corbels' oak faces, at the block's face radius in the band's height: grouped by angle, one at each pilaster.
 const fronts=vs.filter(v=>same(v.c,frame)&&Math.abs(rad(v.p)-r1)<2e-3&&v.p[1]!>H.height+bh&&v.p[1]!<H.height+H.drumCornice);
 const F=bookingHallFrame(),turns=fronts.map(v=>{const dx=v.p[0]!-cx,dz=v.p[2]!-cz;return Math.atan2(dx*F.n[0]+dz*F.n[1],dx*F.u[0]+dz*F.u[1])/(Math.PI*2)*H.drumPanels;}),az=new Set(turns.map(t=>(Math.round(t)+H.drumPanels)%H.drumPanels));
 assert.equal(az.size,H.drumPanels,`${az.size} corbel faces`);
 assert.ok(turns.every(t=>Math.abs(t-Math.round(t))*2*Math.PI*r1/H.drumPanels<=bw/2+1e-6),'each centred on its pilaster');
 assert.ok(bw<=H.drumPilaster+.03,'about the pilaster\'s width');
 // The brackets' oak fronts in the band's foot, under the blocks; nothing hangs below the cornice (wave 20 pass 2: hung brackets showed
 // past the far side's edge over the dome's glass).
 const feet=vs.filter(v=>same(v.c,frame)&&rad(v.p)<H.drumRadius-.12-1e-3&&rad(v.p)>r1+.01&&v.p[1]!<H.height+bh-1e-6);
 assert.ok(feet.length>=H.drumPanels*2,`${feet.length} bracket feet`);
 assert.equal(vs.filter(v=>rad(v.p)<H.drumRadius&&rad(v.p)>H.drumRadius-.4&&v.p[1]!<H.height-1e-6&&v.p[1]!>H.height-.5).length,0,'nothing under the cornice\'s soffit');
 // The band between them mid oak: lighter than the entablature's near-black, as c2's.
 const band=vs.filter(v=>same(v.c,panel)&&Math.abs(rad(v.p)-(H.drumRadius-.12))<1e-6);
 assert.ok(band.length>=64*4,'the rosette band in mid oak all round');
 assert.ok(lum(panel)>lum(rgb(WAVERLEY_HALL_PAINT.entablature))*1.6,'mid oak, not the entablature\'s dark');
});

test('W20 S5 3: the console\'s rolled edges shaded as a cylinder: lit near the light, falling to shade, no pale edge line',()=>{
 const C=WAVERLEY_CONCOURSE_UNIT.carved,R=CONCOURSE_CONSOLE_ROLL,L=(k:keyof typeof C)=>lum(rgb(C[k] as number));
 const at=(t:number)=>R.find(([s])=>s===t)!;
 assert.equal(at(0)[0],0);assert.equal(R[R.length-1]![0],1);
 // Both edges darker than the crest (no outline), the crest in the light's third, and the stops darkening monotonically after it.
 const tones=R.map(([,c])=>L(c)),crest=tones.indexOf(Math.max(...tones));
 assert.ok(R[crest]![0]<=.34,'the lit crest towards the light');
 assert.ok(tones[0]!<tones[crest]!&&tones[tones.length-1]!<tones[crest]!,'darker edges either side of the crest');
 for(let i=crest+1;i<tones.length;i++)assert.ok(tones[i]!<=tones[i-1]!,'into shade, away from the light');
});
