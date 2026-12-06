// Wave 30 city fabric (C5, C1): the mid ridge's eaves step block by block, and the Hub's tower reads dark and pinnacled
// (web/src/waverley-city.ts RIDGE_EAVES, HUB).
import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import {RIDGE_EAVES,ridgeEave,HUB,hubTower,hubPinnacle,buildWaverleyCity,inOldTown,OLD_TOWN_TIERS} from '../src/waverley-city.ts';
import {centre} from '../src/waverley-mesh.ts';
import {unpackWaverleyScene} from '../../core/waverley-data.ts';
import sceneFile from '../src/data/waverley-scene.json' with {type:'json'};

const flat={heightAt:()=>0,rangeUnder:()=>({min:0,max:0,mean:0})};
const data=unpackWaverleyScene(sceneFile);
type B=typeof data.buildings[number];
const byId=(id:string):B=>{const b=data.buildings.find(b=>b.id===id);assert.ok(b,id);return b!;};
// the drawn top of one block on flat ground (its walls, slates and stacks), and the mean colour of its plain walls
const built=(b:B)=>{const one=buildWaverleyCity({buildings:[b]},flat);
 try{one.group.updateMatrixWorld(true);const box=new THREE.Box3().setFromObject(one.group);
  const m=one.group.getObjectByName('waverley-building-ashlar') as THREE.Mesh|undefined,c=m?.geometry.getAttribute('color'),p=m?.geometry.getAttribute('position');let s=0,n=0;
  // only the vertices on the block's own plan (the city's fixed monuments share the batch)
  const [cx,cz]=centre([...b.outer]);if(c&&p)for(let i=0;i<c.count;i++)if(Math.hypot(p.getX(i)-cx,p.getZ(i)-cz)<6){s+=c.getX(i)+c.getY(i)+c.getZ(i);n++;}
  return {top:box.max.y,ashlar:n?s/n/3:NaN};}finally{one.dispose();}};
// the same block built with a rule's value swapped out (restored after)
const without=<T,>(f:()=>T,swap:()=>()=>void):T=>{const undo=swap();try{return f();}finally{undo();}};
const offsets=RIDGE_EAVES.offsets as unknown as Record<string,number>,hub=HUB as unknown as {tone:number;pinnacles:string[]};
const noOffset=(id:string)=>()=>{const v=offsets[id];delete offsets[id];return ()=>{offsets[id]=v;};};
const noTone=()=>{const v=hub.tone;hub.tone=1;return ()=>{hub.tone=v;};};
const noPinnacles=()=>{const v=[...hub.pinnacles];hub.pinnacles.length=0;return ()=>{hub.pinnacles.push(...v);};};

test('W30 C5: the mid ridge\'s blocks step: offsets within a storey down and a third of one up, mixed signs, Old Town, untiered',()=>{
 const o=Object.entries(RIDGE_EAVES.offsets);
 assert.ok(o.length>=15,`${o.length} blocks`);
 assert.ok(o.every(([,v])=>v>=-3.6&&v<=1.2&&v!==0),'small offsets, not tiers');
 assert.ok(o.filter(([,v])=>v>0).length>=5&&o.filter(([,v])=>v<0).length>=8,'both ways');
 for(const [id] of o){const b=byId(id);assert.ok(inOldTown(centre([...b.outer])),`${id} in the Old Town`);
  assert.ok(b.heightBasis.startsWith('ASSUMED'),`${id} has no OSM height (LiDAR's is offset)`);}
 assert.ok(OLD_TOWN_TIERS.gap>0);
});

test('W30 C5: a listed block stands its offset over or under the same block unlisted; an unlisted block is unchanged',()=>{
 for(const id of ['way/70870585','way/289728725','relation/1013995']){const b=byId(id),d=built(b).top-without(()=>built(b).top,noOffset(id));
  assert.ok(Math.abs(d-RIDGE_EAVES.offsets[id])<.05,`${id}: drawn ${d.toFixed(2)} m, offset ${RIDGE_EAVES.offsets[id]}`);}
 assert.deepEqual(ridgeEave('way/1',{height:20,basis:'LiDAR'}),{height:20,basis:'LiDAR'});
});

test('W30 C1: the Hub\'s tower parts are the OSM parts round its spire, and nothing else',()=>{
 const parts=data.buildings.filter(b=>hubTower(b));
 const ids=parts.map(b=>b.id);
 assert.ok(ids.includes('way/827337396'),'the spire');
 for(const p of HUB.pinnacles)assert.ok(ids.includes(p),p);
 assert.ok(parts.every(b=>b.tags['building:part']),'parts only');
 assert.ok(parts.length>=30&&parts.length<=60,`${parts.length} parts`);
 assert.ok(!ids.includes('way/1494610789')&&!ids.includes('way/1494363461'),'the church\'s other parts keep their stone');
});

test('W30 C1: the Hub\'s tower walls take HUB.tone of their stone; its pinnacles stand HUB.top m',()=>{
 const wall=byId('way/1494610801'),a=built(wall).ashlar,b=without(()=>built(wall).ashlar,noTone);
 assert.ok(Math.abs(a/b-HUB.tone)<.01,`tone ${(a/b).toFixed(3)}`);
 const pin=byId(HUB.pinnacles[0]);
 assert.equal(pin.height,45,'OSM: a 45 m post');
 assert.ok(Math.abs(built(pin).top-HUB.top)<.05,`pinnacle top ${built(pin).top.toFixed(2)}`);
 assert.ok(Math.abs(without(()=>built(pin).top,noPinnacles)-45)<.05,'unlisted, as mapped');
 assert.equal(hubPinnacle(wall),wall,'only the pinnacles rise');
});
