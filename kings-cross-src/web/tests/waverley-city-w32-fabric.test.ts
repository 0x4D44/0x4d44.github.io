// Wave 32 city fabric (C5): the panorama's mid-ridge comb (x 0-660, y 360-470) and the right group's long block each take their own
// sooted stone, hue and window rhythm (web/src/waverley-city.ts RIDGE_W32), and the largest front block gables every wall-head lot.
import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import {buildWaverleyCity,RIDGE_W32,ridgeTone,facadeRhythm,oldTownGablets,oldTownTiers,waverleyHeight,roofVariety,OLD_TOWN_GRIME} from '../src/waverley-city.ts';
import {roofPlan,withCreases} from '../src/waverley-city-roofs.ts';
import {createTerrain} from '../../core/terrain.ts';
import type {TerrainFile} from '../../core/terrain.ts';
import terrainFile from '../src/data/waverley-terrain.json' with {type:'json'};
import {unpackWaverleyScene} from '../../core/waverley-data.ts';
import sceneFile from '../src/data/waverley-scene.json' with {type:'json'};

const data=unpackWaverleyScene(sceneFile),T=createTerrain(terrainFile as unknown as TerrainFile);
const lum=(c:readonly number[])=>.2126*c[0]+.7152*c[1]+.0722*c[2];
/** The mean wall vertex colour of one block, built alone on the real ground. */
const wallColour=(id:string):[number,number,number]=>{const b=data.buildings.find(q=>q.id===id);assert.ok(b,id);
 const city=buildWaverleyCity({buildings:[b]},T);
 try{const w=city.group.getObjectByName('waverley-building-walls') as THREE.Mesh,c=w.geometry.getAttribute('color');const s=[0,0,0];
  for(let i=0;i<c.count;i++){s[0]+=c.getX(i);s[1]+=c.getY(i);s[2]+=c.getZ(i);}return [s[0]/c.count,s[1]/c.count,s[2]/c.count];}finally{city.dispose();}};

test('W32 C5: the ridge comb\'s blocks are sooted and spread in tone, none the cleaned cream, the yellow cut toward R-wv3-c3',()=>{
 const ids=Object.keys(RIDGE_W32.tone);assert.ok(ids.length>=8);
 for(const id of ids){const t=ridgeTone(id)!;assert.ok(lum(t)<OLD_TOWN_GRIME.cream*.8,`${id} under the cream`);}
 const ls=ids.map(id=>lum(wallColour(id)));
 // BASE (8c4c42f5): way/289728726, relation/1013995, way/70870585 and four more were cleaned cream (1.5 times)
 assert.ok(Math.max(...ls)/Math.min(...ls)>=1.5,`spread ${Math.min(...ls).toFixed(3)}-${Math.max(...ls).toFixed(3)}`);
 const c=wallColour('way/289728726');assert.ok(lum(c)<.6,`the front block sooted (BASE cream about 1.2) (${lum(c).toFixed(3)})`);
 assert.ok(c[2]/c[0]>.78,`less yellow (b/r ${(c[2]/c[0]).toFixed(3)})`);
});

test('W32 C5: neighbouring ridge blocks keep their own window bay and storey, not one shared grid',()=>{
 const ids=Object.keys(RIDGE_W32.rhythm),bays=ids.map(id=>3/facadeRhythm(id,true).u),storeys=ids.map(id=>3.6/facadeRhythm(id,true).v);
 assert.ok(Math.max(...bays)-Math.min(...bays)>=1.6,`bays ${bays.map(b=>b.toFixed(2)).join(',')}`);
 assert.ok(Math.max(...storeys)-Math.min(...storeys)>=1.2,`storeys ${storeys.map(b=>b.toFixed(2)).join(',')}`);
 // a face of the block keeps its block's rhythm within the jitter
 const a=facadeRhythm('way/289728726#3',true).u,b=facadeRhythm('way/289728726',true).u;assert.ok(Math.abs(a/b-1)<=2*RIDGE_W32.jitter+1e-9);
});

test('W32 C5: the largest front block of the comb gables every wall-head lot facing the panorama',()=>{
 const id='way/289728726',b=data.buildings.find(q=>q.id===id)!,seat=T.rangeUnder(b.outer,4).min,tiers=oldTownTiers(b,seat,(x,z)=>T.heightAt(x,z))!;
 let n=0;for(const p of tiers){const base=T.rangeUnder(p.outer,4).min,plan=roofPlan({...b,outer:p.outer,holes:[],height:p.top-base},base,roofVariety(id));
  n+=oldTownGablets(id,plan,plan.shape==='planes'?withCreases(p.outer,plan.creases):p.outer,[],undefined).length;}
 // BASE: 3 gables over both tiers
 assert.ok(n>=6,`${n} gables`);assert.ok(waverleyHeight(b).height>0);
});
