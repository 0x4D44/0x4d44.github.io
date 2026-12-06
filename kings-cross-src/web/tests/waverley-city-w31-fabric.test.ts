// Wave 31 city fabric (C5): the crest blocks' wall-head gables at a tenement's real scale (web/src/waverley-city.ts RIDGE_GABLES,
// oldTownGablets), so the panorama's mid and left ridge reads as stepped and shaped gable ends, not a comb of boxes.
import test from 'node:test';
import assert from 'node:assert/strict';
import {oldTownGablets,oldTownTiers,OLD_TOWN_GABLETS,RIDGE_GABLES,FACE_TONES,OLD_TOWN_FACES,faceTone,faceToned,waverleyHeight,roofVariety} from '../src/waverley-city.ts';
import {roofPlan,withCreases,gablet} from '../src/waverley-city-roofs.ts';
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
 assert.ok(big.length>=16,`${big.length} gables 6 m wide under a 3.7 m head`);
 assert.ok(new Set(gs.map(q=>q.id)).size>=9,`${new Set(gs.map(q=>q.id)).size} crest blocks carry gables`);
 for(const {g} of gs){assert.ok(g.hw<=RIDGE_GABLES.hw[1]+1e-9,'within the half-width cap');assert.ok(Math.abs(g.gable/g.hw-RIDGE_GABLES.pitch)<1e-9||g.gable<g.hw*RIDGE_GABLES.pitch,'at the Scots pitch or under the roof');
  if(g.steps)assert.equal(g.steps,RIDGE_GABLES.steps);}
 // crow-stepped and Dutch heads both stand among them
 assert.ok(gs.filter(q=>q.g.steps).length>=10&&gs.filter(q=>q.g.dutch).length>=5,'crow-stepped and Dutch heads');
});

test('W31 C5: the crest gables stay inside the wave-19 gable budget',()=>{
 const tris=crestGables().reduce((s,q)=>s+q.tris,0);assert.ok(tris>0&&tris<=1500,`${tris}`);
});

test('W31 C5: the right group\'s faces each take their own stone, and the Old Town\'s swing wider, so a block reads as a row of buildings',()=>{
 // BASE (9f1ab05b): only Old Town faces took a tone, 0.14 either way; way/762653926 (New Town, panorama x 1036-1276) one tone a run
 const id=FACE_TONES.ids[0];assert.ok(faceToned(id,false),'the right group\'s block is toned');assert.ok(!faceToned('way/1',false),'not every New Town block');
 const ts=Array.from({length:40},(_,k)=>faceTone(id,k%6,Math.floor(k/6)));
 assert.ok(Math.max(...ts)-Math.min(...ts)>=.3,`faces ${Math.min(...ts).toFixed(2)}-${Math.max(...ts).toFixed(2)}`);
 for(const t of ts)assert.ok(Math.abs(t-1)<=FACE_TONES.tone+1e-9);
 assert.ok(FACE_TONES.tone>OLD_TOWN_FACES.tone&&FACE_TONES.tone<=.2,'wider than wave 18\'s, inside its bound');
});
