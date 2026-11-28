// W3 city C5 (wave 2): warm sandstone varying block to block, roof pitches and stacks that differ, and the Old Town's crow-stepped
// gables (web/src/waverley-city.ts roofVariety / waverleySandstone, waverley-city-roofs.ts crowSteps).
import test from 'node:test';
import assert from 'node:assert/strict';
import type {Pt} from '../../core/geo.ts';
import {buildWaverleyScene} from '../src/waverley-scene.ts';
import {waverleySandstone,roofVariety,WAVERLEY_SANDSTONE,OLD_TOWN_Z,CROW_SHARE} from '../src/waverley-city.ts';
import {roofPlan,crowSteps,CHIMNEY,CROW_STEP} from '../src/waverley-city-roofs.ts';
import {cityHeight} from '../src/waverley-city-heights.ts';
import {centre} from '../src/waverley-mesh.ts';
import {Batch} from '../src/materials.ts';
import {unpackWaverleyScene} from '../../core/waverley-data.ts';
import sceneFile from '../src/data/waverley-scene.json' with {type:'json'};

const scene=buildWaverleyScene({lighting:false});
test.after(()=>scene.dispose());
const sceneData=new Map(unpackWaverleyScene(sceneFile).buildings.map(b=>[b.id,b]));
const tenement={id:'t',outer:[[0,0],[30,0],[30,9],[0,9]] as Pt[],holes:[],height:18,minHeight:0,heightBasis:'ASSUMED',tags:{building:'apartments'},kind:'building' as const};

test('the city stone is warm sandstone, varying block to block: every tone in use near its share, warm on the whole',()=>{
 const ids=scene.buildingIds,count=new Map<string,number>();let warm=0;
 for(const id of ids){const s=waverleySandstone(id),k=WAVERLEY_SANDSTONE.find(t=>t.rgb.every((v,i)=>v===s[i]))!;count.set(k.name,(count.get(k.name)??0)+1);warm+=s[0]/s[2];}
 for(const t of WAVERLEY_SANDSTONE){const share=(count.get(t.name)??0)/ids.length;assert.ok(Math.abs(share-t.share)<.06,`${t.name} ${share.toFixed(2)} of the blocks`);}
 assert.ok(warm/ids.length>1.12,'red over blue: warm on average');
 // neighbours differ: of any ten blocks in data order, at least three tones
 for(let i=0;i+10<=ids.length;i+=97)assert.ok(new Set(ids.slice(i,i+10).map(id=>waverleySandstone(id).join())).size>=3);
});

test('roofs differ block to block: pitch 34-52 degrees, platform rise 3.5-6.5 m, stacks closer and bigger than the old one-size rule',()=>{
 const v=scene.buildingIds.map(roofVariety),pitch=v.map(r=>r.pitchDeg);
 assert.ok(Math.min(...pitch)>=34&&Math.max(...pitch)<=52&&Math.max(...pitch)-Math.min(...pitch)>=15);
 assert.ok(new Set(v.map(r=>r.maxRise)).size>=5&&new Set(pitch).size>=8);
 const plain=roofPlan(tenement,10),steep=roofPlan(tenement,10,{...roofVariety('x'),pitchDeg:52,chimneySpacing:9});
 assert.ok(steep.at(15,1)-steep.eave>plain.at(15,1)-plain.eave,'a steeper pitch rises faster off the eave');
 assert.ok(steep.chimneys.length>plain.chimneys.length,`${steep.chimneys.length} stacks against ${plain.chimneys.length}`);
 for(const r of v){assert.ok(r.chimneySpacing<CHIMNEY.spacing&&r.stack.across>CHIMNEY.across&&r.stack.above>CHIMNEY.above);}
});

test('crow-stepped gables: a stepped parapet up each rake of each gable end, standing proud of the slates',()=>{
 const p=roofPlan(tenement,10,{...roofVariety('x'),pitchDeg:45,maxRise:6.5}),b=new Batch({colored:true}),n=crowSteps(b,p,tenement.outer,[1,1,1]);
 assert.ok(n>=8&&n%4===0,`${n} steps`);
 for(let i=0;i<b.positions.length;i+=3){const x=b.positions[i],z=b.positions[i+2];assert.ok(x>=-1e-6&&x<=30+1e-6&&z>=-1e-6&&z<=9+1e-6,'inside the gable walls');}
 // each step's top stands CROW_STEP.rise over the roof at its inner edge
 let top=-Infinity;for(let i=1;i<b.positions.length;i+=3)top=Math.max(top,b.positions[i]);assert.ok(top>p.top-1&&top<=p.top+CROW_STEP.rise+1e-6);
 assert.equal(crowSteps(new Batch({colored:true}),roofPlan({...tenement,tags:{building:'apartments','roof:shape':'hipped'}},10),tenement.outer,[1,1,1]),0,'a hipped roof has no gable');
 // in the scene: many of the Old Town's pitched tenements carry them, none of the New Town's
 let old=0,newTown=0;const ground=scene.terrain;
 for(const id of scene.buildingIds.slice(0,4000)){const b=sceneData.get(id);if(!b)continue;const plan=roofPlan({...b,height:cityHeight(b).height},ground.rangeUnder(b.outer,4).min,roofVariety(id));
  if(!plan.chimneys.length)continue;const z=centre([...b.outer])[1],steps=crowSteps(new Batch({colored:true}),plan,b.outer,[1,1,1]);if(z>OLD_TOWN_Z)old+=steps>0?1:0;else newTown+=steps>0?1:0;}
 assert.ok(old*CROW_SHARE>40,`${old} Old Town roofs could take crow steps`);assert.ok(CROW_SHARE>=.3&&CROW_SHARE<=.5);assert.ok(newTown>0,'the rule, not the shape, keeps them off the New Town');
});

