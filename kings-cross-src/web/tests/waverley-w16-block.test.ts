// Wave 16, the concourse units (station baselines 1e96ba5b, "what blocks 9", S5; w15 block p3 cmp score): crisp cast shade under the
// cornice and the consoles, a coursed even-toned plinth the full length that stops at each door (the door down to the deck), bay tones
// that alternate, and the consoles scrolled brackets in profile rather than flat-fronted boxes.
import test from 'node:test';
import assert from 'node:assert/strict';
import {unpackWaverleyScene} from '../../core/waverley-data.ts';
import dataFile from '../src/data/waverley-scene.json' with {type:'json'};
import {rgb} from '../src/materials.ts';
import type {Rgb} from '../src/materials.ts';
import {CONCOURSE_CARVING_CELLS,concourseUnitBatches,WAVERLEY_BLOCK_PAINT,WAVERLEY_CONCOURSE_UNIT,WAVERLEY_CONCOURSE_UNIT_IDS} from '../src/waverley-station-block.ts';

const data=unpackWaverleyScene(dataFile as never),U=WAVERLEY_CONCOURSE_UNIT,K=CONCOURSE_CARVING_CELLS;
const areas=WAVERLEY_CONCOURSE_UNIT_IDS.map(id=>data.buildings.find(b=>b.id===id)!);
const same=(a:ArrayLike<number>,b:ArrayLike<number>)=>[0,1,2].every(i=>Math.abs(a[i]!-b[i]!)<1e-6);
type Batchish={count:number;positions:number[];normals:number[];colors:number[];uvs:number[]};
const quad=(b:Batchish,q:number)=>({p:[0,1,2,3].map(k=>[0,1,2].map(i=>b.positions[(q+k)*3+i]!)),c:b.colors.slice(q*3,q*3+3),c2:b.colors.slice((q+2)*3,(q+2)*3+3),n:[0,1,2].map(i=>b.normals[q*3+i]!),uv:[0,1,2,3].map(k=>[b.uvs[(q+k)*2]!,b.uvs[(q+k)*2+1]!])});

test('W16 S5: every door leaf reaches the deck and no plinth course runs across it; the plinth stands in front of the piers',()=>{
 assert.ok(U.plinthSteps[1][1]>U.pilasterDepth&&U.plinthSteps[0][1]>U.plinthSteps[1][1],'both courses proud of the piers');
 const door=rgb(U.paint.door),courses:Rgb[]=[rgb(WAVERLEY_BLOCK_PAINT.plinth),rgb(U.carved.stone).map(v=>v*U.plinthTone) as Rgb];
 for(const area of areas){const {trim}=concourseUnitBatches([area],()=>0);let doors=0,faces=0;
  const leaves:ReturnType<typeof quad>[]=[],plinths:ReturnType<typeof quad>[]=[];
  for(let q=0;q+3<trim.count;q+=4){const Q=quad(trim,q),ys=Q.p.map(p=>p[1]!);if(Math.abs(Q.n[1]!)>.9)continue;
   if(same(Q.c,door)){leaves.push(Q);assert.ok(Math.min(...ys)<=1e-6,`${area.id}: a door leaf stops ${Math.min(...ys).toFixed(2)} m over the deck`);}
   {const l=Math.hypot(Q.p[1]![0]!-Q.p[0]![0]!,Q.p[1]![2]!-Q.p[0]![2]!);if(courses.some(c=>same(Q.c,c))&&!U.plinthSteps.some(([,o])=>Math.abs(l-o)<1e-6))plinths.push(Q);}}// (a run, not a door's return)
  for(const L of leaves){doors++;const mx=L.p.reduce((a,p)=>a+p[0]!,0)/4,mz=L.p.reduce((a,p)=>a+p[2]!,0)/4;
   for(const P of plinths){const [a,b]=[P.p[0]!,P.p[1]!],dx=b[0]!-a[0]!,dz=b[2]!-a[2]!,l2=dx*dx+dz*dz,t=((mx-a[0]!)*dx+(mz-a[2]!)*dz)/l2;
    const off=Math.abs((mx-a[0]!)*dz-(mz-a[2]!)*dx)/Math.sqrt(l2);
    assert.ok(!(t>0&&t<1&&off<.5),`${area.id}: a plinth course runs across the door at ${mx.toFixed(1)},${mz.toFixed(1)}`);}}
  faces=plinths.length;assert.ok(faces>=2,`${area.id}: ${faces} plinth runs`);
  // Each run's end at a door returned to the wall, facing into the gap (towards the door), in shade; own blk4 capture: facing away,
  // they were culled and the hollow course let the interior's ground show as pale stubs (wv-north-bridge-side x 1053-1055, y 436-443).
  let returns=0;
  for(let q=0;q+3<trim.count;q+=4){const Q=quad(trim,q),l=Math.max(...Q.p.map(a=>Math.max(...Q.p.map(b=>Math.hypot(a[0]!-b[0]!,a[2]!-b[2]!)))));
   // (Pass 2: in the pier sides' shaded sandstone, U.carved.side, its normal tilted out of the wall as theirs: w16 block p1 cmp score,
   // at the course's tone x U.cast they rendered near black, luma under 26, as slots beside the doors.)
   if(Math.abs(Q.n[1]!)>.1||!U.plinthSteps.some(([,o])=>Math.abs(l-o)<1e-6)||!same(Q.c,rgb(U.carved.side)))continue;
   const mx=Q.p.reduce((a,p)=>a+p[0]!,0)/4,mz=Q.p.reduce((a,p)=>a+p[2]!,0)/4;
   const wallOut=Math.hypot(Q.n[0]!,Q.n[2]!);assert.ok(wallOut>.99,'a level normal');
   const near=leaves.map(L=>[L.p.reduce((a,p)=>a+p[0]!,0)/4,L.p.reduce((a,p)=>a+p[2]!,0)/4]).sort((A,B)=>Math.hypot(A[0]!-mx,A[1]!-mz)-Math.hypot(B[0]!-mx,B[1]!-mz))[0]!;
   assert.ok((near[0]!-mx)*Q.n[0]!+(near[1]!-mz)*Q.n[2]!>0,`${area.id}: a plinth return at ${mx.toFixed(1)},${mz.toFixed(1)} faces away from its door at ${near.map(v=>v.toFixed(2))}, n ${Q.n.map(v=>v.toFixed(2))}`);returns++;}
  assert.equal(returns,4*leaves.length,`${area.id}: ${returns} plinth returns for ${leaves.length} doors`);
  // Each door's gap in the plinth floored with a dark threshold (blk1 capture: the pale paving in the gap read as a stub).
  const sill=rgb(WAVERLEY_BLOCK_PAINT.doorway);let floors=0;
  for(let q=0;q+3<trim.count;q+=4){const Q=quad(trim,q);if(same(Q.c,sill)&&Q.p.every(p=>Math.abs(p[1]!-.015)<1e-6))floors++;}
  assert.equal(floors,leaves.length,`${area.id}: ${floors} thresholds for ${leaves.length} doors`);
  if(area.id==='way/636953336')assert.ok(doors>=1,'the long unit has doors');
 }
});

test('W16 S5: the plinth coursed and even-toned: untextured, each upper course with its joint',()=>{
 const channel=rgb(WAVERLEY_BLOCK_PAINT.channel),plinth=rgb(WAVERLEY_BLOCK_PAINT.plinth);
 for(const area of areas){const {trim,stone}=concourseUnitBatches([area],()=>0);let joints=0,inStone=0;
  for(let q=0;q+3<trim.count;q+=4){const Q=quad(trim,q),ys=Q.p.map(p=>p[1]!);if(same(Q.c,channel)&&Math.abs(Math.min(...ys)-(U.plinthJoint[0]-U.plinthJoint[1]/2))<1e-6)joints++;}
  for(let q=0;q+3<stone.count;q+=4)if(same(quad(stone,q).c,plinth))inStone++;
  assert.ok(joints>=1,`${area.id}: ${joints} plinth joints`);assert.equal(inStone,0,`${area.id}: plinth faces on the textured stone`);
 }
});

test('W16 S5: a crisp cast-shadow band 0.3-0.5 m under the cornice on the fascia and under each console on the pier head, about 35% darker',()=>{
 assert.ok(U.castDepth>=.3&&U.castDepth<=.5&&U.consoleShadow>=.3&&U.consoleShadow<=.5,'0.3-0.5 m deep');
 assert.ok(Math.abs(U.cast**(1/2.2)-.65)<.05,'about 35% darker as seen (the factor scales linear colour)');
 const dressed=rgb(U.carved.stone),band=dressed.map(v=>v*U.cast);
 for(const area of areas){const {stone,carved,pools}=concourseUnitBatches([area],()=>0);let fascia=0,heads=0;
  for(let q=0;q+3<stone.count;q+=4){const Q=quad(stone,q),ys=Q.p.map(p=>p[1]!);
   if(same(Q.c,band)&&same(Q.c2,band)&&Math.abs(Math.max(...ys)-U.fascia[1])<1e-6&&Math.abs(Math.min(...ys)-(U.fascia[1]-U.castDepth))<1e-6)fascia++;}
  // A pier head: a quad on the pier cell, flat (no grade) at its die's tone x U.cast, U.consoleShadow deep, under the console's foot.
  const levels=Number(area.tags['building:levels']),yc=(levels>0?3*levels:U.height)-U.cornice-U.capital[1];
  for(let q=0;q+3<carved.count;q+=4){const Q=quad(carved,q),ys=Q.p.map(p=>p[1]!);
   if(Q.uv.every(([u])=>u!>=K.pier[0]-1e-9&&u!<=K.pier[1]+1e-9)&&Math.abs(Math.max(...ys)-yc)<1e-6&&Math.abs(Math.min(...ys)-(yc-U.consoleShadow))<1e-6&&Math.abs(Q.c[0]!-Q.c2[0]!)<1e-9)heads++;}
  assert.ok(fascia>=1,`${area.id}: ${fascia} fascia shadow bands`);assert.ok(heads>pools.length,`${area.id}: ${heads} flat-shaded pier heads for ${pools.length} bays`);
 }
});

test('W16 S5: neighbouring bays on a wall always part in tone',()=>{
 let pairs=0;
 for(const area of areas){const {carved}=concourseUnitBatches([area],()=>0),runs:{t:number;d:number[]}[]=[];
  for(let q=0;q+3<carved.count;q+=4){const Q=quad(carved,q);if(!Q.uv.every(([u])=>u!>=K.string[0]-1e-9&&u!<=K.string[1]+1e-9))continue;
   const dx=Q.p[1]![0]!-Q.p[0]![0]!,dz=Q.p[1]![2]!-Q.p[0]![2]!,l=Math.hypot(dx,dz);runs.push({t:Q.c[0]!,d:[dx/l,dz/l]});}
  // Consecutive string courses on one wall (the same direction): the next bay's.
  for(let k=1;k<runs.length;k++){const a=runs[k-1]!,b=runs[k]!;if(a.d[0]!*b.d[0]!+a.d[1]!*b.d[1]!<.9999)continue;pairs++;
   assert.ok(Math.abs(b.t-a.t)/a.t>=.15,`${area.id}: bays ${k-1}-${k} tints ${a.t.toFixed(3)} and ${b.t.toFixed(3)}`);}
 }
 assert.ok(pairs>=20,`${pairs} neighbouring bays`);
});

test('W16 S5: each console a scrolled bracket: its front slopes from the corona\'s depth at the head to the pier\'s face at the foot, its sides on the scroll',()=>{
 for(const area of areas){const {carved}=concourseUnitBatches([area],()=>0);let fronts=0,sides=0;
  for(let q=0;q+3<carved.count;q+=4){const Q=quad(carved,q);
   if(Q.uv.every(([u,v])=>u!>=K.console[0]-1e-9&&u!<=K.console[1]+1e-9&&v!>=K.console[2]-1e-9)){
    // The head's corners stand further out of the wall than the foot's, by the console's projection (U.capital[2]).
    const foot=Q.p.filter(p=>Math.abs(p[1]!-Math.min(...Q.p.map(r=>r[1]!)))<1e-6),head=Q.p.filter(p=>!foot.includes(p));
    const mid=(ps:number[][])=>[0,2].map(i=>ps.reduce((a,p)=>a+p[i]!,0)/ps.length),[fx,fz]=mid(foot),[hx,hz]=mid(head);
    assert.ok(Math.abs(Math.hypot(hx!-fx!,hz!-fz!)-U.capital[2])<.02,`${area.id}: a console front ${Math.hypot(hx!-fx!,hz!-fz!).toFixed(2)} m from head to foot in plan`);fronts++;}
   if(Q.uv.every(([u,v])=>u!>=K.scroll[0]-1e-9&&u!<=K.scroll[1]+1e-9&&v!>=K.scroll[2]-1e-9&&v!<=K.scroll[3]+1e-9))sides++;}
  assert.ok(fronts>0&&sides===2*fronts,`${area.id}: ${fronts} console fronts, ${sides} scroll sides`);
 }
});
