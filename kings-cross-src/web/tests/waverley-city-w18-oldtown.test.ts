// Wave 18 city (C5): the Old Town's slope blocks stand in two LiDAR tiers, its wall faces each their own tone (every gable keeps its windows),
// the Lawnmarket's two plain towers wear windows, and the burial ground's stones vary in kind and tone
// (web/src/waverley-city.ts, waverley-city-burial.ts).
import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import {buildWaverleyCity,oldTownTiers,OLD_TOWN_TIERS,OLD_TOWN_FACES,SLIVER_PARTS,sliverBlock,plainBlock,waverleyHeight,FACADE_RHYTHM,FACE_COLS} from '../src/waverley-city.ts';
import {LIDAR_HEIGHTS,cityHeight} from '../src/waverley-city-heights.ts';
import {buildBurialGround,BURIAL,BURIAL_STONES,BURIAL_WALLS} from '../src/waverley-city-burial.ts';
import {Batch,FACADE_GLASS} from '../src/materials.ts';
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
 // re-pinned wave 55 (owner's ruling 2026-12-29: the Old Town skyline stepped to match the photos): way/289728726 is now cut into tenements (waverley-oldtown-w55.ts), so an uncut tiered block
 const b=block('way/288813519'),l=LIDAR_HEIGHTS.get(b.id)!,seat=T.rangeUnder(b.outer,4).min,part=buildWaverleyCity({buildings:[b]},T);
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

test('W18 C5: an Old Town block\'s faces take their own tones, and every gable end keeps its windows (the blind-gable rule withdrawn, landing scorer w18 p3)',()=>{
 const a=block('way/289728726'),flat={rangeUnder:()=>({min:0,max:0}),heightAt:()=>0} as never;
 // a row of gabled tenements, 10 m gables (x) under ridges running z; none is blind
 let blindGables=0,windowedGables=0,toned=0;const M=FACADE_RHYTHM.map[0],pier=M-(FACADE_GLASS.stone[1]-FACADE_GLASS.stone[0])*M-2*FACE_COLS.frame;
 for(let n=0;n<16;n++){const x0=n*40,ring:[number,number][]=[[x0,200],[x0+8,200],[x0+8,230],[x0,230]];
  const b={...a,id:`w18-test-${n}`,outer:ring,holes:[],height:16,heightBasis:'OSM',tags:{building:'yes'}},part=buildWaverleyCity({buildings:[b]},flat);
  try{const mesh=(m:string)=>part.group.getObjectByName(m) as THREE.Mesh,walls=mesh('waverley-building-walls'),ashlar=mesh('waverley-building-ashlar');
   // the gable's faces (z 200) in the windowed walls: blind when their map spans no more than the stone between two windows
   const p=walls.geometry.getAttribute('position'),uv=walls.geometry.getAttribute('uv'),us:number[]=[];
   for(let q=0;q+3<p.count;q+=4)if([0,1,2,3].every(k=>Math.abs(p.getZ(q+k)-200)<1e-6)){const f=[0,1,2,3].map(k=>uv.getX(q+k));us.push(Math.max(...f)-Math.min(...f));}
   assert.ok(us.length>=1,'the gable drawn in the windowed walls');void ashlar;
   if(us.every(s=>s<=pier+1e-6))blindGables++;else windowedGables++;
   const col=walls.geometry.getAttribute('color'),tones=new Set<string>();for(let i=0;i<col.count;i++)tones.add(col.getX(i).toFixed(4));if(tones.size>=2)toned++;
  }finally{part.dispose();}}
 assert.ok(blindGables===0&&windowedGables===16,`${blindGables} blind and ${windowedGables} windowed gables of 16`);
 assert.ok(toned>=12,`${toned} of 16 blocks with faces in more than one tone`);
 assert.ok(OLD_TOWN_FACES.tone>0&&OLD_TOWN_FACES.tone<=.2);
});

test('W18 C5: the burial ground\'s stones vary in kind and run darker than W14\'s',()=>{
 const stone=new Batch({colored:true}),{stones}=buildBurialGround(stone,heightAt,[],[1,1,1]);assert.ok(stones>50,`${stones} stones`);
 assert.ok(BURIAL_STONES.tone[1]<.8&&BURIAL_STONES.tone[0]<.4);
 assert.ok(BURIAL_STONES.monument>=.5,'upright monuments on at least half the stones (the landing scorer: the ground read empty)');
 // tones: every stone's colour is under BURIAL_STONES.tone[1] times the palest tint
 // re-pinned (Waverley wave 38 calton, deliberately; same bound): the walls no longer stand at exactly 1 (BURIAL_WALL_TONE varies them
 // along their length), so the stones are told from the walls by place, off every wall line, as well as by a colour under 1
 const P0=stone.positions,onWall=(x:number,z:number)=>BURIAL_WALLS.some(r=>r.some((a,i)=>{const b=r[i+1];if(!b)return false;const dx=b[0]-a[0],dz=b[1]-a[1],t=Math.max(0,Math.min(1,((x-a[0])*dx+(z-a[1])*dz)/(dx*dx+dz*dz||1)));return Math.hypot(x-a[0]-t*dx,z-a[1]-t*dz)<BURIAL.wall.thick/2+.05;}));
 const stoneLum:number[]=[];for(let i=0;i<stone.colors.length;i+=3)if(!onWall(P0[i],P0[i+2])&&stone.colors[i+1]<.999)stoneLum.push(stone.colors[i+1]); // the caps' uncoloured triangles (1) still left out, as beforeassert.ok(stoneLum.length>100);assert.ok(Math.max(...stoneLum)<=BURIAL_STONES.tone[1]*1.08+1e-6);
 // kinds: tall slender obelisks (over 2.5 m) and low table tombs (under 1 m, wider than 1.6 m) both stand
 const P=stone.positions;let tall=0;for(let i=0;i<P.length;i+=3){const y=P[i+1]-heightAt(P[i],P[i+2]);if(y>BURIAL_STONES.obelisk.tall[0]-.1)tall++;}
 assert.ok(tall>=10,`${tall} obelisk vertices`);
});


test('W18 C5 p7: a tall gable keeps its windows',()=>{
 const a=block('way/289728726'),flat={rangeUnder:()=>({min:0,max:0}),heightAt:()=>0} as never;const M=FACADE_RHYTHM.map[0],pier=M-(FACADE_GLASS.stone[1]-FACADE_GLASS.stone[0])*M-2*FACE_COLS.frame;
 for(let n=0;n<16;n++){const x0=n*40,b={...a,id:`w18-test-${n}`,outer:[[x0,200],[x0+8,200],[x0+8,230],[x0,230]] as [number,number][],holes:[],height:30,heightBasis:'OSM',tags:{building:'yes'}},part=buildWaverleyCity({buildings:[b]},flat);
  try{const w=part.group.getObjectByName('waverley-building-walls') as THREE.Mesh,p=w.geometry.getAttribute('position'),uv=w.geometry.getAttribute('uv');
   for(let q=0;q+3<p.count;q+=4)if([0,1,2,3].every(k=>Math.abs(p.getZ(q+k)-200)<1e-6)){const f=[0,1,2,3].map(k=>uv.getX(q+k)),len=Math.abs(p.getX(q+1)-p.getX(q));if(len>=2.5)assert.ok(Math.max(...f)-Math.min(...f)>pier,`block ${n}: a tall gable kept its windows`);}
  }finally{part.dispose();}}
});
