// Wave 33 city fabric (C5): the right group's long block (panorama x 1030-1280, y 395-500) and the comb's front blocks (x 0-660,
// y 360-470) read as rows of separate buildings, each lot its own bays, storeys, sashes and soot (web/src/waverley-city.ts RIGHT_W33),
// and the right group's rose cast is cut toward R-wv3-c3's grey-brown.
import test from 'node:test';
import {oldTownLotsW55} from '../src/waverley-oldtown-w55.ts';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import {buildWaverleyCity,RIGHT_W33,facadeRhythm,facadeWindows,lotRing,ridgeHeads,RIDGE_HEADS,roofVariety,ridgeEave,waverleyHeight} from '../src/waverley-city.ts';
import {roofPlan} from '../src/waverley-city-roofs.ts';
import {createTerrain} from '../../core/terrain.ts';
import type {TerrainFile} from '../../core/terrain.ts';
import terrainFile from '../src/data/waverley-terrain.json' with {type:'json'};
import {unpackWaverleyScene} from '../../core/waverley-data.ts';
import sceneFile from '../src/data/waverley-scene.json' with {type:'json'};

const data=unpackWaverleyScene(sceneFile),T=createTerrain(terrainFile as unknown as TerrainFile);
const RIGHT='way/762653926',MARKET='way/294344731';
const key=(id:string,face:number)=>face?`${id}#${face}`:id;

test('W33 C5: neighbouring lots of the right group and the comb front differ in storey, bay and sash, not one grid',()=>{
 for(const [id,old] of [[RIGHT,false],[MARKET,true]] as const){
  const b=data.buildings.find(q=>q.id===id);assert.ok(b,id);const n=lotRing(b.outer,id).length;
  for(let f=0;f+1<n;f++){const a=facadeRhythm(key(id,f),old),c=facadeRhythm(key(id,f+1),old);
   const sa=3.6/a.v,sc=3.6/c.v,ba=3/a.u,bc=3/c.u,wa=facadeWindows(key(id,f),old),wc=facadeWindows(key(id,f+1),old);
   // BASE (fe31e32c): the right group's faces 5 and 6 (panorama x 1083-1109) 4.10 and 4.24 m storeys, 3.24 and 3.30 m bays
   assert.ok(Math.abs(sa-sc)>=.3||Math.abs(ba-bc)>=.6,`${id} faces ${f},${f+1}: storeys ${sa.toFixed(2)}/${sc.toFixed(2)}, bays ${ba.toFixed(2)}/${bc.toFixed(2)}`);
   assert.ok(Math.abs(wa[0]-wc[0])+Math.abs(wa[2]-wc[2])>=.15,`${id} faces ${f},${f+1}: sashes alike`);}}
});

test('W33 C5: the right group\'s lots alternate soot and paler stone, and its walls lose the rose cast toward grey',()=>{
 const b=data.buildings.find(q=>q.id===RIGHT)!,city=buildWaverleyCity({buildings:[b]},T);
 try{const w=city.group.getObjectByName('waverley-building-walls') as THREE.Mesh,c=w.geometry.getAttribute('color');
  // the camera-facing Leith Street front: faces' vertices grouped by lot (4 a face), their mean luminance and saturation
  const lums:number[]=[];let sat=0,n=0,rb=0;
  for(let v=0;v+3<c.count;v+=4){const s=[0,0,0];for(let q=0;q<4;q++){s[0]+=c.getX(v+q)/4;s[1]+=c.getY(v+q)/4;s[2]+=c.getZ(v+q)/4;}
   const mx=Math.max(...s),mn=Math.min(...s);if(mx<=0)continue;sat+=(mx-mn)/mx;rb+=s[0]/s[2];n++;lums.push(.2126*s[0]+.7152*s[1]+.0722*s[2]);}
  // BASE (fe31e32c): the walls' vertex r/b 1.135, saturation .133 (on screen .19-.21 against the photo's ~.10, the stone map adding its own)
  assert.ok(sat/n<=.13&&rb/n<1,`saturation ${(sat/n).toFixed(3)}, r/b ${(rb/n).toFixed(3)}`);
  let jumps=0;for(let i=1;i<lums.length;i++)if(Math.max(lums[i],lums[i-1])/Math.min(lums[i],lums[i-1])>=1.25)jumps++;
  // BASE: 16 of 47 neighbouring faces stepped a quarter or more in tone
  assert.ok(jumps>=lums.length/2,`${jumps} of ${lums.length} neighbouring faces step in tone`);
 }finally{city.dispose();}
 assert.ok(RIGHT_W33.groups[0].lots.every((l,i,a)=>i===0||l.tone!==a[i-1].tone));
});

test('W33 C5: the comb\'s flat boxes carry real-scale wall-head gables facing the panorama, each under a low stack with pots',()=>{
 const eye=[365,-301];let n=0;
 for(const id of Object.keys(RIDGE_HEADS.edges)){const b=data.buildings.find(q=>q.id===id);assert.ok(b,id);const seat=T.rangeUnder(b.outer,4).min,plan=roofPlan({...b,height:ridgeEave(id,waverleyHeight(b)).height},seat,roofVariety(id));
  const gs=ridgeHeads(id,plan,b.outer);assert.equal(gs.length,RIDGE_HEADS.edges[id].length,id);
  for(const g of gs){n++;const dx=eye[0]-g.x,dz=eye[1]-g.z;assert.ok((g.n[0]*dx+g.n[1]*dz)/Math.hypot(dx,dz)>=.5,`${id} faces the eye`);
   assert.ok(g.hw>=2.4&&g.hw<=3.6&&g.gable>=2.3&&g.gable<=4.8&&g.height>0,`${id} hw ${g.hw} gable ${g.gable} height ${g.height}`);
   if(!g.depth)assert.ok(g.y+g.height+g.gable<=plan.top,'a slope\'s head stays under its ridge');}
  // re-pinned wave 55 (owner's ruling 2026-12-29: the Old Town skyline stepped to match the photos): a cut block's gables are its tenements' own, sharp and at least as tall as these heads were
  const lots=oldTownLotsW55(b)?.filter(l=>l.tags);if(lots){assert.ok(lots.length>=2,id);for(const l of lots)assert.ok(Number(l.tags!['roof:height'])>=2.3,`${l.id} gable`);continue;}
  // built: a pot's top stands over every head, on the block alone
  const city=buildWaverleyCity({buildings:[b]},T);try{const P=(city.group.getObjectByName('waverley-building-ashlar') as THREE.Mesh).geometry.getAttribute('position'),S=RIDGE_HEADS;
   for(const g of gs){const top=g.y+g.height+g.gable+S.stack.above+S.pots.height;let hit=0;for(let i=0;i<P.count;i++)if(Math.abs(P.getY(i)-top)<1e-3&&Math.hypot(P.getX(i)-g.x,P.getZ(i)-g.z)<2)hit++;assert.ok(hit>=8,`${id} pots ${hit}`);}}finally{city.dispose();}}
 assert.ok(n>=10,`${n} heads`);assert.ok(RIDGE_HEADS.stack.above<=2,'no chimney towers (w19)');
});
