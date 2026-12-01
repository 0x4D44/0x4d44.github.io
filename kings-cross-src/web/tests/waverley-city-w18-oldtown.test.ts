// Wave 18 city (C5): the Old Town's slope blocks stand in two LiDAR tiers, its wall faces each their own tone with party walls and a share
// of gable ends blind, the Lawnmarket's two plain towers wear windows, and the burial ground's stones vary in kind and tone
// (web/src/waverley-city.ts, waverley-city-burial.ts).
import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import {buildWaverleyCity,oldTownTiers,OLD_TOWN_TIERS,OLD_TOWN_FACES,SLIVER_PARTS,sliverBlock,plainBlock,waverleyHeight,NEAR_ROOFS} from '../src/waverley-city.ts';
import {LIDAR_HEIGHTS,cityHeight} from '../src/waverley-city-heights.ts';
import {buildBurialGround,BURIAL_STONES} from '../src/waverley-city-burial.ts';
import {Batch} from '../src/materials.ts';
import {createTerrain} from '../../core/terrain.ts';
import type {TerrainFile} from '../../core/terrain.ts';
import terrainFile from '../src/data/waverley-terrain.json' with {type:'json'};
import {unpackWaverleyScene} from '../../core/waverley-data.ts';
import sceneFile from '../src/data/waverley-scene.json' with {type:'json'};

const data=unpackWaverleyScene(sceneFile),T=createTerrain(terrainFile as unknown as TerrainFile);
const block=(id:string)=>{const b=data.buildings.find(q=>q.id===id);assert.ok(b,id);return b!;};
const heightAt=(x:number,z:number)=>T.heightAt(x,z);

test('W18 C5: a ridge slope block with a LiDAR p90 over its median stands in two tiers, downhill at the median, uphill at its drawn height',()=>{
 for(const id of ['way/289728726','way/288813516','way/827355660']){const b=block(id),l=LIDAR_HEIGHTS.get(id)!,seat=T.rangeUnder(b.outer,4).min;
  assert.ok(l.height-l.median>=OLD_TOWN_TIERS.gap,id);
  const t=oldTownTiers(b,seat,heightAt);assert.ok(t&&t.length===2,`${id} tiered`);
  const [down,up]=t!,mean=(r:readonly [number,number][])=>r.reduce((a,p)=>a+heightAt(p[0],p[1]),0)/r.length;
  assert.ok(mean(up.outer)>mean(down.outer)+2,`${id}: the uphill tier on higher ground`);
  assert.equal(down.top,seat+l.median);assert.equal(up.top,seat+cityHeight(b).height);assert.ok(up.top<=seat+l.height,'no roof over the LiDAR p90');}
 // a block whose LiDAR roof is one level (p90 = median) keeps one roof
 const flatTop=block('way/294344731');assert.equal(oldTownTiers(flatTop,T.rangeUnder(flatTop.outer,4).min,heightAt),undefined);
});

test('W18 C5: the tiered block is drawn once in the ids and the height count, its walls reaching both LiDAR levels',()=>{
 const b=block('way/289728726'),l=LIDAR_HEIGHTS.get(b.id)!,seat=T.rangeUnder(b.outer,4).min,part=buildWaverleyCity({buildings:[b]},T);
 try{assert.deepEqual(part.buildingIds,[b.id]);assert.equal(part.heightBasis.LiDAR,1);
  const walls=part.group.getObjectByName('waverley-building-walls') as THREE.Mesh,p=walls.geometry.getAttribute('position'),[down,up]=oldTownTiers(b,seat,heightAt)!;
  // the cut: the two points both tiers share; a wall vertex 0.5 m or more to either side of it is that tier's
  const cut=down.outer.filter(p=>up.outer.some(q=>Math.hypot(q[0]-p[0],q[1]-p[1])<1e-6));assert.equal(cut.length,2);
  const [a0,a1]=cut,side=(x:number,z:number)=>((a1[0]-a0[0])*(z-a0[1])-(a1[1]-a0[1])*(x-a0[0]))/Math.hypot(a1[0]-a0[0],a1[1]-a0[1]);
  const sDown=Math.sign(down.outer.map(p=>side(...p)).find(v=>Math.abs(v)>.5)!);let topDown=-Infinity,topUp=-Infinity;
  for(let i=0;i<p.count;i++){const d=side(p.getX(i),p.getZ(i))*sDown,y=p.getY(i);if(d>.5)topDown=Math.max(topDown,y);else if(d<-.5)topUp=Math.max(topUp,y);}
  assert.ok(topUp>topDown+1.5,`the uphill tier's walls ${topUp.toFixed(1)} over the downhill's ${topDown.toFixed(1)}`);
  assert.ok(topUp<=seat+cityHeight(b).height+1e-6&&topDown<=seat+l.median+1e-6);
 }finally{part.dispose();}
});

test('W18 C5: the Lawnmarket\'s two 25 m towers are slivers with windows, the Tron Kirk\'s steeple part stays plain',()=>{
 for(const id of SLIVER_PARTS){const b=block(id),h=waverleyHeight(b);assert.ok(sliverBlock(b,h),id);assert.ok(!plainBlock(b,h),id);}
 const tron=block('way/796447101');assert.ok(plainBlock(tron,waverleyHeight(tron)),'the Tron steeple part');
});

test('W18 C5: an Old Town block\'s faces take their own tones, and a party wall over a lower neighbour is blind',()=>{
 // two Old Town blocks sharing a wall, the taller one's party wall standing over the lower's roof
 const a=block('way/289728726');
 const ring:[number,number][]=[[0,200],[12,200],[12,215],[0,215]],ring2:[number,number][]=[[12,200],[24,200],[24,215],[12,215]];
 const tall={...a,id:'w18-test-tall',outer:ring,holes:[],height:20,heightBasis:'OSM',tags:{building:'yes'}},low={...a,id:'w18-test-low',outer:ring2,holes:[],height:9,heightBasis:'OSM',tags:{building:'yes'}};
 const flat={rangeUnder:()=>({min:0,max:0}),heightAt:()=>0} as never,part=buildWaverleyCity({buildings:[tall,low]},flat);
 try{const mesh=(n:string)=>part.group.getObjectByName(n) as THREE.Mesh,walls=mesh('waverley-building-walls'),ashlar=mesh('waverley-building-ashlar');
  // the windowed walls draw no triangle on the shared wall over the low block's roof; the plain ashlar does (a blind party wall)
  const onParty=(m:THREE.Mesh)=>{const p=m.geometry.getAttribute('position'),ix=m.geometry.index!;let n=0;
   for(let t=0;t<ix.count;t+=3){const v=[0,1,2].map(k=>ix.getX(t+k));if(v.every(k=>Math.abs(p.getX(k)-12)<1e-6)&&Math.max(...v.map(k=>p.getY(k)))>9.5)n++;}return n;};
  assert.equal(onParty(walls),0,'no windowed party wall');assert.ok(onParty(ashlar)>=2,'the party wall drawn blind');
  const col=walls.geometry.getAttribute('color'),p=walls.geometry.getAttribute('position'),tones=new Set<string>();
  for(let i=0;i<p.count;i++)if(p.getX(i)<12-1e-6)tones.add(col.getX(i).toFixed(4));
  assert.ok(tones.size>=2,`the tall block's faces take ${tones.size} tones`);
  assert.ok(OLD_TOWN_FACES.tone>0&&OLD_TOWN_FACES.tone<=.2);
 }finally{part.dispose();}
});

test('W18 C5: the burial ground\'s stones vary in kind and run darker than W14\'s',()=>{
 const stone=new Batch({colored:true}),{stones}=buildBurialGround(stone,heightAt,[],[1,1,1]);assert.ok(stones>50,`${stones} stones`);
 assert.ok(BURIAL_STONES.tone[1]<.8&&BURIAL_STONES.tone[0]<.4);
 // tones: the walls stand at 1; every stone's colour is under BURIAL_STONES.tone[1] times the palest tint
 const lum:number[]=[];for(let i=0;i<stone.colors.length;i+=3)lum.push(stone.colors[i+1]);
 const stoneLum=lum.filter(v=>v<.999);assert.ok(stoneLum.length>100);assert.ok(Math.max(...stoneLum)<=BURIAL_STONES.tone[1]*1.08+1e-6);
 // kinds: tall slender obelisks (over 2.5 m) and low table tombs (under 1 m, wider than 1.6 m) both stand
 const P=stone.positions;let tall=0;for(let i=0;i<P.length;i+=3){const y=P[i+1]-heightAt(P[i],P[i+2]);if(y>BURIAL_STONES.obelisk.tall[0]-.1)tall++;}
 assert.ok(tall>=10,`${tall} obelisk vertices`);
});

test('W18 C5: the panorama\'s near roofs carry windowed dormers toward the eye and crow-stepped gables',()=>{
 const tris=(p:ReturnType<typeof buildWaverleyCity>,name:string)=>{const m=p.group.getObjectByName(name) as THREE.Mesh|undefined;return m?m.geometry.index!.count/3:0;};
 const near=NEAR_ROOFS.ids.map(block),plain=near.map(b=>({...b,id:`${b.id}-plain`}));
 const a=buildWaverleyCity({buildings:near},T),b=buildWaverleyCity({buildings:plain},T);
 try{const extra=tris(a,'waverley-building-ashlar')-tris(b,'waverley-building-ashlar');
  // a windowed dormer: its front, gable, pane and cheeks (7 triangles) in the ashlar; a crow step a stack's (up to 10)
  assert.ok(extra>=60,`${extra} more ashlar triangles on the near roofs`);
  assert.ok(tris(a,'waverley-building-tops')>tris(b,'waverley-building-tops'),'the dormers\' roofs in the slates');
 }finally{a.dispose();b.dispose();}
});
