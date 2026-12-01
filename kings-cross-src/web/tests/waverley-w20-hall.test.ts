// Wave 20, the booking hall's drum and the concourse units (station baselines 318381d5 s1/s2, S5 1-4; w19 hall p1 cmp score section 4):
// one frieze panel to each of the dome's 16 rib bays; relaxed putti whose ribbons rise from the garland's ends to a bow at the panel's top
// middle, not beside their heads; a heavier fruit swag; a corbel under each pilaster on a mid-oak rosette band (R-wv1-c, c2); the units'
// consoles modelled in graded light; the corona's lit face toned bay by bay (R-wv1-b3).
import test from 'node:test';
import assert from 'node:assert/strict';
import {rgb} from '../src/materials.ts';
import {bookingHallBatches,bookingHallFrame,bookingHallFriezeParts,bookingHallSwag,WAVERLEY_HALL,WAVERLEY_HALL_PAINT} from '../src/waverley-booking-hall.ts';
import {CONCOURSE_CONSOLE_ROLL,CONCOURSE_CORONA_TONED,concourseUnitBatches,WAVERLEY_CONCOURSE_UNIT,WAVERLEY_CONCOURSE_UNIT_IDS} from '../src/waverley-station-block.ts';
import {unpackWaverleyScene} from '../../core/waverley-data.ts';
import dataFile from '../src/data/waverley-scene.json' with {type:'json'};

const H=WAVERLEY_HALL;
const lum=(c:readonly number[]):number=>.2126*c[0]!+.7152*c[1]!+.0722*c[2]!;

test('W20 S5 2: the drum\'s panels match the dome\'s ribs, every pilaster under a rib',()=>{
 assert.equal(H.drumPanels,H.domeRibs);
 for(let k=0;k<H.drumPanels;k++){const a=k/H.drumPanels;assert.ok(Math.abs(a*H.domeRibs-Math.round(a*H.domeRibs))<1e-9,`pilaster ${k} under a rib`);}
});

test('W20 S5 1: the left putto\'s outer arm hangs at its side; no ribbon rises beside a putto\'s head',()=>{
 const parts=bookingHallFriezeParts(),arms=parts.filter(p=>p.kind==='arm');
 // The left putto's outer side is toward f 0: its outermost arm point is below the shoulder (o 0.8), the hand at the thigh.
 const leftOuter=arms.flatMap(p=>p.pts).filter(([f])=>f<.25);
 assert.ok(leftOuter.length>0&&Math.max(...leftOuter.map(([,o])=>o))<=.87,'the left putto\'s outer arm no higher than its shoulder (0.8, drawn 0.028 up, its width)');
 // Over the head's height (o 0.85 up), a ribbon may stand only clear of each putto's head (0.1 or more across from its centre) or at
 // the panel's middle bow.
 for(const p of parts.filter(q=>q.kind==='ribbon'))for(const [f,o]of p.pts)if(o>=.85&&o<=1.0){
  for(const c of [.25,.75]){const hc=c+(c<.5?1:-1)*.012;if(Math.abs(f-hc)<.1&&Math.abs(f-.5)>.06){
   // The right putto's hand rests on its curls (c2), its ribbon falling on the outer side: allowed only outward of its head.
   assert.ok((c>.5&&f>hc+.06),`a ribbon at f ${f.toFixed(3)}, o ${o.toFixed(3)} beside the putto at ${c}`);}}}
 // The inner ribbons meet at the bow at the panel's top middle.
 const top=parts.filter(q=>q.kind==='ribbon').flatMap(p=>p.pts).filter(([,o])=>o>1.02);
 assert.ok(top.some(([f])=>Math.abs(f-.5)<.02),'a bow at the panel\'s top middle');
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
 assert.ok(bw<=H.drumPilaster+.05,'about the pilaster\'s width');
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

test('W20 S5 4: the corona\'s lit face steps in tone with its bays',()=>{
 const data=unpackWaverleyScene(dataFile as never),U=WAVERLEY_CONCOURSE_UNIT;
 assert.ok(CONCOURSE_CORONA_TONED.length>0);
 const [o1,d1]=U.moulding[CONCOURSE_CORONA_TONED[0]!]!,[,d2]=U.moulding[CONCOURSE_CORONA_TONED[0]!+1]!,face=d1-d2;
 let steps=0;
 for(const id of WAVERLEY_CONCOURSE_UNIT_IDS){const b=data.buildings.find(x=>x.id===id)!,{stone}=concourseUnitBatches([b],()=>0);
  const h=Number(b.tags['building:levels'])>0?3*Number(b.tags['building:levels']):U.height,tones:number[]=[];
  for(let q=0;q+3<stone.count;q+=4){const ys=[0,1,2,3].map(k=>stone.positions[(q+k)*3+1]!);
   if(Math.abs(Math.max(...ys)-(h-d2))<1e-6&&Math.abs(Math.min(...ys)-(h-d1))<1e-6&&Math.abs(Math.max(...ys)-Math.min(...ys)-face)<1e-6)tones.push(stone.colors[q*3+1]!);}
  for(let k=1;k<tones.length;k++)if(Math.abs(tones[k]!/tones[k-1]!-1)>=.2)steps++;}
 assert.ok(o1>0);
 assert.ok(steps>=20,`${steps} tone steps along the corona`);
});
