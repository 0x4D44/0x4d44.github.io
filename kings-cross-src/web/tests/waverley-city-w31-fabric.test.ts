// Wave 31 city fabric (C5): the crest blocks' wall-head gables at a tenement's real scale (web/src/waverley-city.ts RIDGE_GABLES,
// oldTownGablets), so the panorama's mid and left ridge reads as stepped and shaped gable ends, not a comb of boxes.
import test from 'node:test';
import assert from 'node:assert/strict';
import {oldTownGablets,oldTownTiers,OLD_TOWN_GABLETS,RIDGE_GABLES,FACE_TONES,OLD_TOWN_FACES,faceTone,faceToned,waverleyHeight,roofVariety} from '../src/waverley-city.ts';
import {roofPlan,withCreases,gablet,GABLET_SEAM,GABLET_BLOCK} from '../src/waverley-city-roofs.ts';
import {Batch} from '../src/materials.ts';
import {createTerrain} from '../../core/terrain.ts';
import type {TerrainFile} from '../../core/terrain.ts';
import terrainFile from '../src/data/waverley-terrain.json' with {type:'json'};
import {unpackWaverleyScene} from '../../core/waverley-data.ts';
import sceneFile from '../src/data/waverley-scene.json' with {type:'json'};

const data=unpackWaverleyScene(sceneFile),T=createTerrain(terrainFile as unknown as TerrainFile);
/** Every crest gable, each block drawn as the fabric draws it (its tiers where it has them). */
const crestGables=()=>{const out:{id:string;g:ReturnType<typeof oldTownGablets>[number];tris:number}[]=[];
 for(const id of OLD_TOWN_GABLETS.ids){const b=data.buildings.find(q=>q.id===id);if(!b)continue;const seat=T.rangeUnder(b.outer,4).min,tiers=oldTownTiers(b,seat,(x,z)=>T.heightAt(x,z));
  const parts=tiers?tiers.map(t=>({outer:t.outer,holes:[] as typeof b.holes,base:T.rangeUnder(t.outer,4).min,top:t.top})):[{outer:b.outer,holes:b.holes,base:seat,top:seat+waverleyHeight(b).height}];
  for(const p of parts){const plan=roofPlan({...b,outer:p.outer,holes:p.holes,height:p.top-p.base},p.base,roofVariety(id)),outer=plan.shape==='planes'?withCreases(p.outer,plan.creases):p.outer;
   for(const g of oldTownGablets(id,plan,outer,p.holes,undefined)){const f=new Batch({colored:true});out.push({id,g,tris:gablet(f,f,g,plan.at,[1,1,1],[1,1,1])});}}}
 return out;};

test('W31 C5: the crest gables stand at a tenement gable\'s scale, legible at the panorama\'s 420-690 m',()=>{
 const gs=crestGables();
 // BASE (9f1ab05b): 27 gables on 5 blocks, at most 6.4 m wide under a 3.2 m head (3-6 px in the panorama)
 const big=gs.filter(({g})=>2*g.hw>=6&&g.gable>=3.7);
 // pass 2: the heads vary (RIDGE_GABLES' ranges), so fewer stand at the full size: 14 of 31 (was 16 at pass 1's one size)
 assert.ok(big.length>=12,`${big.length} gables 6 m wide under a 3.7 m head`);
 assert.ok(new Set(gs.map(q=>q.id)).size>=9,`${new Set(gs.map(q=>q.id)).size} crest blocks carry gables`);
 for(const {g} of gs){assert.ok(g.hw<=RIDGE_GABLES.hw[1]+1e-9,'within the half-width cap');assert.ok(g.gable<=g.hw*RIDGE_GABLES.pitch[1]+1e-9,'no steeper than the pitch range');
  if(g.steps)assert.ok(g.steps>=RIDGE_GABLES.steps[0]&&g.steps<=RIDGE_GABLES.steps[1]);}
 // pass 2 (landing scorer, w31 p1: the Market Street heads a sawtooth of equal teeth): the heads differ in width, rise and steps
 const ms=gs.filter(q=>q.id==='way/294344731').map(q=>q.g);assert.ok(ms.length>=4);
 assert.ok(Math.max(...ms.map(g=>g.hw))-Math.min(...ms.map(g=>g.hw))>=1.5,'widths vary');
 assert.ok(Math.max(...ms.map(g=>g.gable))-Math.min(...ms.map(g=>g.gable))>=1.5,'heads vary');
 assert.ok(new Set(gs.filter(q=>q.g.steps).map(q=>q.g.steps)).size>=2,'step counts vary');
 // crow-stepped and Dutch heads both stand among them
 assert.ok(gs.filter(q=>q.g.steps).length>=10&&gs.filter(q=>q.g.dutch).length>=5,'crow-stepped and Dutch heads');
});

test('W31 C5: the crest gables stay inside the gable budget (w19\'s 1500, re-pinned to 2100 for pass 2\'s riser blocks)',()=>{
 // re-pinned deliberately in W32 (RIDGE_W32.gables: way/289728726 gables every wall-head lot, 3 to 6 gables, +150 triangles inside
 // the W32 fabric item's 400-triangle allocation): 2100 to 2200, same form of bound
 const tris=crestGables().reduce((s,q)=>s+q.tris,0);assert.ok(tris>0&&tris<=2200,`${tris}`);
});

test('W31 C5: the right group\'s faces each take their own stone, and the Old Town\'s swing wider, so a block reads as a row of buildings',()=>{
 // BASE (9f1ab05b): only Old Town faces took a tone, 0.14 either way; way/762653926 (New Town, panorama x 1036-1276) one tone a run
 const id=FACE_TONES.ids[0];assert.ok(faceToned(id,false),'the right group\'s block is toned');assert.ok(!faceToned('way/1',false),'not every New Town block');
 const ts=Array.from({length:40},(_,k)=>faceTone(id,k%6,Math.floor(k/6)));
 assert.ok(Math.max(...ts)-Math.min(...ts)>=.3,`faces ${Math.min(...ts).toFixed(2)}-${Math.max(...ts).toFixed(2)}`);
 for(const t of ts)assert.ok(Math.abs(t-1)<=FACE_TONES.tone+1e-9);
 assert.ok(FACE_TONES.tone>OLD_TOWN_FACES.tone&&FACE_TONES.tone<=.2,'wider than wave 18\'s, inside its bound');
});

test('W31 pass 2: a crow step and a Dutch neck reach into the tier below, so no foot corner is a T-junction (the sky pinhole)',()=>{
 // landing scorer, w31 p1: sky at wv-north-bridge-side x 57, y 197, a step's inner corner on the step below's top edge
 for(const kind of [{steps:4},{steps:0,dutch:true}]){const g={x:0,z:0,y:0,n:[0,1] as [number,number],hw:4,height:2,gable:5,depth:0,...kind},f=new Batch({colored:true});
  gablet(f,f,g,(_x,z)=>-z*1.2,[1,1,1],[1,1,1]);const P=f.positions,front:[number,number][]=[];for(let i=0;i<P.length;i+=3)if(Math.abs(P[i+2])<1e-9)front.push([P[i],P[i+1]]);
  // every narrower tier's foot corner (|x| under hw, over the wall head) has a twin GABLET_SEAM lower or reaches under its tier's line
  const feet=[...new Set(front.filter(([x,y])=>Math.abs(x)<g.hw-1e-6&&Math.abs(x)>1e-6&&y>g.height+1e-6).map(([x])=>Math.abs(x).toFixed(4)))];
  assert.ok(feet.length>=1,'tiers');
  for(const a of feet){const ys=front.filter(([x])=>Math.abs(Math.abs(x)-Number(a))<1e-4).map(([,y])=>y);
   // the tier's foot never lies on a wider tier's top edge (a T-junction): on BASE each step's foot stood at the level of the top of the step below
   const lo=Math.min(...ys),wider=front.filter(([x])=>Math.abs(x)>Number(a)+1e-4).map(([,y])=>y);assert.ok(!wider.some(y=>Math.abs(y-lo)<1e-6),`${kind.steps?'crow':'dutch'} tier at ${a}`);
   if(kind.steps)assert.ok(wider.some(y=>y>=lo+GABLET_SEAM-1e-6),'reaches GABLET_SEAM into the step below');}}
});

test('W31 pass 2: every crow step and Dutch tier carries a riser block at its outer edge (no see-through notch from the side)',()=>{
 // own capture f3: the step seams closed, the sky still showed through a notch seen from the side, wv-north-bridge-side x 54-55, y 198
 for(const kind of [{steps:4},{steps:0,dutch:true}]){const g={x:0,z:0,y:0,n:[0,1] as [number,number],hw:4,height:2,gable:5,depth:0,...kind},f=new Batch({colored:true});
  gablet(f,f,g,(_x,z)=>-z*1.2,[1,1,1],[1,1,1]);const P=f.positions,N=f.normals;let risers=0;
  // a riser: a side-facing (normal along x) face standing over the wall head, behind the front plane
  for(let i=0;i<P.length;i+=3)if(Math.abs(Math.abs(N[i])-1)<1e-6&&P[i+1]>g.height+1e-6&&P[i+2]<-GABLET_BLOCK+1e-6&&Math.abs(P[i])<g.hw+1e-6)risers++;
  assert.ok(risers>=(kind.steps?4*2:2*2),`${kind.steps?'crow':'dutch'} riser corners ${risers}`);}
});
