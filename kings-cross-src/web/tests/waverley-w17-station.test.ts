// Wave 17, station steel (the w16 station p1 score, S2 "what still blocks 9" 1): R-wv1-b's dark plate girder on one column line only,
// the other platform girders pale lattice again (R-wv1-b's right-hand line, R-wv1-b3).
import test from 'node:test';
import assert from 'node:assert/strict';
import {unpackWaverleyScene} from '../../core/waverley-data.ts';
import dataFile from '../src/data/waverley-scene.json' with {type:'json'};
import {WAVERLEY_FOOTBRIDGE_FOOTPRINTS,WAVERLEY_ROOF_CUTOUTS,WAVERLEY_STATION_ROOF_ID,waverleyStationRoof} from '../src/waverley-station.ts';
import {waverleyStationPlan,waverleyStructureBatches,WAVERLEY_PAINT,WAVERLEY_STRUCTURE,WAVERLEY_W11_WEB_RIVETS,WAVERLEY_W7_MEMBERS,WAVERLEY_W16_PLATE_GIRDER,WAVERLEY_W17_GIRDER_END,WAVERLEY_W17_GIRDER_LINES,waverleyPlateLine} from '../src/waverley-station-structure.ts';
import {rgb} from '../src/materials.ts';

const data=unpackWaverleyScene(dataFile as never),roof=waverleyStationRoof(data.roofs.find(r=>r.id===WAVERLEY_STATION_ROOF_ID));
const plan=waverleyStationPlan(data,roof,WAVERLEY_ROOF_CUTOUTS,WAVERLEY_FOOTBRIDGE_FOOTPRINTS);
const S=WAVERLEY_STRUCTURE;
const segDist=(p:readonly number[],a:readonly number[],b:readonly number[])=>{const dx=b[0]!-a[0]!,dz=b[1]!-a[1]!,l=dx*dx+dz*dz,t=Math.max(0,Math.min(1,((p[0]!-a[0]!)*dx+(p[1]!-a[1]!)*dz)/l));return Math.hypot(p[0]!-a[0]!-t*dx,p[1]!-a[1]!-t*dz);};
const all=[...plan.spans,...plan.bridged],plate=all.filter(([a])=>waverleyPlateLine(plan,a)),pale=all.filter(([a])=>!waverleyPlateLine(plan,a));

test('W17 S2: the dark plate girder is on platform 10\'s line only; every other platform girder is a pale lattice (R-wv1-b, b3)',()=>{
 assert.deepEqual([...WAVERLEY_W17_GIRDER_LINES.refs],['10']);
 assert.ok(plate.length>=10&&pale.length>=plate.length*5,`${plate.length} plate, ${pale.length} pale spans`);
 const b=waverleyStructureBatches(plan,{detail:true}),p=b.ironwork.positions,col=b.ironwork.colors,uv=b.ironwork.uvs,c=rgb(WAVERLEY_W16_PLATE_GIRDER.color);
 // no vertex in the plate's paint (or its lifted stiffeners) near a pale span, away from every plate span
 let dark=0;
 for(let i=0;i<p.length/3;i++){
  if(Math.abs(col[i*3+2]!/col[i*3]!-c[2]!/c[0]!)>1e-3)continue;
  const q=[p[i*3]!,p[i*3+2]!];if(pale.some(([a,e])=>segDist(q,a,e)<.3)&&!plate.some(([a,e])=>segDist(q,a,e)<1))dark++;
 }
 assert.equal(dark,0,'no plate paint on a pale line');
 // each pale span carries lattice flats in the iron paint, its four corners on the span's line, inside the girder's envelope
 const iron=rgb(WAVERLEY_PAINT.iron),flats=new Map<number,number>();
 for(let i=0;i+3<p.length/3;i+=4){
  if(Math.floor(uv[i*2+1]!)!==WAVERLEY_W11_WEB_RIVETS.cls)continue;
  const k=pale.findIndex(([a,e])=>[0,1,2,3].every(j=>segDist([p[(i+j)*3]!,p[(i+j)*3+2]!],a,e)<S.latticeWidth/2+.01));if(k<0)continue;
  for(let j=0;j<4;j++){const y=p[(i+j)*3+1]!;assert.ok(y<=S.platformGirderTop+1e-6&&y>=S.platformGirderTop-S.platformGirderDepth-1e-6);
   assert.ok([1,WAVERLEY_W7_MEMBERS.side].some(t=>[0,1,2].every(m=>Math.abs(col[(i+j)*3+m]!-iron[m]!*t)<1e-4)),'iron paint (its web side shaded)');}
  flats.set(k,(flats.get(k)??0)+1);
 }
 const bare=pale.filter((_,k)=>!flats.has(k)).length;
 assert.equal(bare,0,`${bare} pale spans without lattice flats`);
});

test('W17 S2: the pale lattice is a light Warren truss within the station allocation (+2,000 triangles over wave 16\'s plates)',()=>{
 const none={...plan,spans:[],bridged:[]},base=waverleyStructureBatches(none,{detail:true}).ironwork.triangles;
 const tris=waverleyStructureBatches(plan,{detail:true}).ironwork.triangles-base;
 // wave 16 drew 8 + 4 a stiffener face a span; MEASURED 54,132 ironwork triangles on main 67bd8e23 with every span a plate
 // Re-pinned wave 24 (deliberately; lead ruling 2026-12-03 03:45): + 1,626 for the S2 knee braces at the column heads (WAVERLEY_W24_KNEE,
 // 271 braces x 6 triangles, in the ironwork's draw), inside the wave's +3,000 steel allocation; the scene cap is unaffected. Same form.
 assert.ok(tris+base<=54132+2000+1626,`${tris+base} ironwork triangles`);
 // and lighter than the gutter girders' doubled lattice: fewer than 6 triangles a metre of girder
 const metres=pale.reduce((s,[a,e])=>s+Math.hypot(e[0]-a[0],e[1]-a[1]),0);
 const paleTris=waverleyStructureBatches({...none,spans:pale},{detail:true}).ironwork.triangles-base;
 assert.ok(paleTris/metres<6,`${(paleTris/metres).toFixed(2)} a metre`);
});

test('W17 S2: each end of a plate-girder run is closed by an end plate in the stiffeners\' paint, no deeper than the girder (w16 p1: blunt stubs in wv-platform-signal)',()=>{
 const G=WAVERLEY_W16_PLATE_GIRDER,E=WAVERLEY_W17_GIRDER_END,c=rgb(G.color),lit=c.map(v=>Math.min(1,v*G.stiffTone));
 const key=(q:readonly number[])=>`${q[0]!.toFixed(3)},${q[1]!.toFixed(3)}`,count=new Map<string,number>();
 for(const [a,e]of plate)for(const q of [a,e])count.set(key(q),(count.get(key(q))??0)+1);
 const ends=[...count].filter(([,n])=>n===1).map(([k])=>k.split(',').map(Number));
 assert.ok(ends.length>=2,`${ends.length} run ends`);
 const b=waverleyStructureBatches(plan,{detail:true}),p=b.ironwork.positions,col=b.ironwork.colors;
 for(const end of ends){
  // a face across the girder at its end: lit-paint corners within the plate's half width of the end point, at both the top and the underside
  let top=0,under=0,deeper=0;
  for(let i=0;i<p.length/3;i++){
   if(![0,1,2].every(m=>Math.abs(col[i*3+m]!-lit[m]!)<1e-4))continue;
   if(Math.hypot(p[i*3]!-end[0]!,p[i*3+2]!-end[1]!)>G.width/2+E.endOut+E.endThick+1e-3)continue;
   const y=p[i*3+1]!;if(Math.abs(y-S.platformGirderTop)<1e-4)top++;if(Math.abs(y-(S.platformGirderTop-S.platformGirderDepth))<1e-4)under++;
   if(y<S.platformGirderTop-S.platformGirderDepth-1e-4||y>S.platformGirderTop+1e-4)deeper++;
  }
  assert.ok(top>=4&&under>=4,`end plate at ${end}: ${top} top, ${under} underside corners`);assert.equal(deeper,0);
 }
});
