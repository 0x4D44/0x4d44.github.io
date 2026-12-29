// Wave 55 Old Town (C5; owner's ruling 2026-12-29: the skyline stepped to match the photos): web/src/waverley-oldtown-w55.ts.
import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import {lotStackW55,lotGablesW55,BLIND_W55,GABLE_W55,OLD_TOWN_W55,NEAR_W55,oldTownLotsW55,w55Block,w55Tone,nearRoofW55,nearStackW55} from '../src/waverley-oldtown-w55.ts';
import {roofPlan,rectangleOf,withCreases} from '../src/waverley-city-roofs.ts';
import {buildWaverleyCity,FACADE_RHYTHM} from '../src/waverley-city.ts';
import {Batch,FACADE_GLASS} from '../src/materials.ts';
import {createTerrain} from '../../core/terrain.ts';
import type {TerrainFile} from '../../core/terrain.ts';
import type {Pt} from '../../core/geo.ts';
import terrainFile from '../src/data/waverley-terrain.json' with {type:'json'};
import {unpackWaverleyScene} from '../../core/waverley-data.ts';
import sceneFile from '../src/data/waverley-scene.json' with {type:'json'};
const data=unpackWaverleyScene(sceneFile),T=createTerrain(terrainFile as unknown as TerrainFile);
const area=(r:readonly Pt[])=>Math.abs(r.reduce((s,p,i)=>{const q=r[(i+1)%r.length]!;return s+p[0]*q[1]-q[0]*p[1];},0)/2);

test('W55 C5: each long ridge block is a row of tenements that covers its plan, stepped and toned lot to lot',()=>{
 let total=0,tones=0,broad=0,stacks=0,panes=0;const ids=Object.keys(OLD_TOWN_W55.blocks);assert.equal(ids.length,17);
 for(const id of ids){const b=data.buildings.find(q=>q.id===id);assert.ok(b,id);const lots=oldTownLotsW55(b!)!;assert.ok(lots.length>=2,`${id}: ${lots.length} lots`);
  assert.ok(Math.abs(lots.reduce((s,l)=>s+area(l.outer),0)-area(b!.outer))<1,`${id}: the lots cover the plan`);
  const row=lots.filter(l=>!l.holes);total+=row.length;
  for(const [k,l] of row.entries()){const [lo,hi]=OLD_TOWN_W55.blocks[id]!;assert.ok(l.step>=lo-1e-9&&l.step<=hi+1e-9,`${l.id} step ${l.step}`);assert.equal(w55Block(l.id),id);
   if(k){assert.ok(Math.abs(l.step-row[k-1]!.step)>=OLD_TOWN_W55.least-1e-9,`${l.id} steps from its neighbour`);if(w55Tone(l.id)![0]!==w55Tone(row[k-1]!.id)![0])tones++;}
   const p=roofPlan({...b!,...l,holes:[],height:30} as never,0);assert.equal(p.shape,'planes');assert.ok(p.top-p.eave>=OLD_TOWN_W55.rise[0]-.01&&p.frame!.w<.01,`${l.id}: a sharp ridge`);if(p.frame!.hipped)broad++;else assert.ok(p.frame!.W<=8,`${l.id}: a gable ${(2*p.frame!.W).toFixed(1)} m wide`);
   // every stack rises out of the ridge: its foot under the ridge by its own spread, its face behind the gable's
   const taken:{x:number;z:number}[]=[];for(const c of p.chimneys){const s=lotStackW55(p,c,2,taken);if(!s)continue;stacks++;const f=p.frame!,e=Math.abs((s.x-f.c[0])*f.u[0]+(s.z-f.c[1])*f.u[1]);assert.ok(s.foot>p.eave-.5&&s.foot<p.top-.4&&e+.45<f.L-.5,`${l.id}: stack ${e} of ${f.L}`);}
   // pass 3: the gable is the wall's own stone over the eave (its colour, soot and storey scale, only the stone between two windows), its windows whole and under the rake
   const g=new Batch({colored:true}),ring=withCreases(l.outer,p.creases),ages:number[]=[];for(const [i,a] of ring.entries()){const q=ring[(i+1)%ring.length]!,w=Math.hypot(q[0]-a[0],q[1]-a[1]);g.poly([[a[0],0,a[1]],[q[0],0,q[1]],[q[0],p.eave,q[1]],[a[0],p.eave,a[1]]],[[0,0],[w,0],[w,p.eave],[0,p.eave]],{color:[.5,.4,.3]});for(let c=0;c<4;c++)ages.push(p.eave,.7,.3);}
   const end=g.positions.length/3,lots=Array.from({length:end*3},()=>.9),attics=Array.from({length:end},()=>0);lotGablesW55(g,{from:0,lots,ages,attics},p,ring,[3,3.6],FACADE_GLASS.stone);
   assert.equal(g.positions.length,ages.length);assert.equal(lots.length,ages.length);assert.equal(attics.length,ages.length/3);let mine=0;
   for(let k=end;k<ages.length/3;k++){const y=g.positions[k*3+1]!,top=p.at(g.positions[k*3]!,g.positions[k*3+2]!);assert.ok(y>=p.eave-1e-6,`${l.id}: over the eave`);assert.ok(Math.abs(g.colors[k*3]!-.5)<1e-6,`${l.id}: the wall's colour`);
    if(ages[k*3+1]===0){if(k%4===0)mine++;assert.ok(y<=top+.1,`${l.id}: a window ${y} over the rake ${top}`);}else{assert.ok(Math.abs(ages[k*3]!-g.uvs[k*2+1]!-GABLE_W55.soot)<1e-6,`${l.id}: the head's soot all the way up`);assert.deepEqual(ages.slice(k*3+1,k*3+3),[.7,.3]);assert.ok(Math.abs(g.uvs[k*2]!)<=GABLE_W55.pier+1e-6);assert.ok(Math.abs(g.uvs[k*2+1]!-y)<1e-6,`${l.id}: the wall's storey scale`);}}
   panes+=mine;if(l.id==='way/289728726~0')assert.ok(mine>=6,`the widest gable: ${mine} windows`);}}
 assert.ok(total>=50,`${total} tenements`);assert.ok(panes>=total,`${panes} attic windows`);assert.ok(stacks>=total,`${stacks} stacks`);assert.ok(broad>=6&&broad<=total/3,`${broad} broad hipped blocks among them`);assert.ok(!('way/827355660' in OLD_TOWN_W55.blocks),'the Bank under its dome stays whole');assert.ok(tones>=total-ids.length-1,'neighbours differ in stone');
 assert.equal(oldTownLotsW55({id:'way/1',outer:data.buildings[0]!.outer}),undefined);
});

test('W55 C5: a cut block is still one block in the ids and the height count; the City Chambers keep their court',()=>{
 const b=data.buildings.find(q=>q.id==='relation/1013995')!,part=buildWaverleyCity({buildings:[b]},T);
 try{assert.deepEqual(part.buildingIds,[b.id]);assert.equal(Object.values(part.heightBasis).reduce((s,n)=>s+n,0),1);}finally{part.dispose();}
 assert.equal(oldTownLotsW55(b)!.filter(l=>l.holes?.length===b.holes.length).length,1);
});

test('W55 C5: the near houses carry skylights on their slopes and separate pots on their stacks',()=>{
 let quads=0;for(const id of NEAR_W55.ids){const b=data.buildings.find(q=>q.id===id)!,plan=roofPlan({...b,height:12} as never,0),batch=new Batch({colored:true});nearRoofW55(batch,plan,[],()=>true);quads+=batch.triangles/2;
  const P=batch.positions;for(let i=0;i<P.length;i+=3){const h=P[i+1]!-plan.at(P[i]!,P[i+2]!);assert.ok(h>.03,`${id}: ${h} over the slates`);}}
 assert.ok(quads>=8,`${quads} skylight quads`);
 const s=new Batch({colored:true}),R=rectangleOf([[0,0],[4,0],[4,2],[0,2]]);nearStackW55(s,'x',{x:0,z:0},R.u,10,{along:.9,across:2.4},[1,1,1]);
 assert.equal(s.triangles%10,0);assert.ok(s.triangles>=30,'a cope and two cans or more');
});

test('W55 C5: the wall half behind its neighbour\'s roof shows no window',()=>{
 const id=w55Block(BLIND_W55.id)!,b=data.buildings.find(q=>q.id===id)!,part=buildWaverleyCity({buildings:[b]},T);
 try{const g=(part.group.getObjectByName('waverley-building-walls') as THREE.Mesh).geometry,P=g.getAttribute('position'),U=g.getAttribute('uv'),M=FACADE_RHYTHM.map[0];let seen=0;
  for(let k=0;k<P.count;k+=4)if(P.getY(k)<20&&Math.hypot((P.getX(k)+P.getX(k+1))/2+63.5,(P.getZ(k)+P.getZ(k+1))/2-150.2)<.3){seen++;for(let q=k;q<k+4;q++)assert.ok(Math.abs(U.getX(q))<FACADE_GLASS.stone[0]*M,`u ${U.getX(q)}`);}
  assert.equal(seen,1);}finally{part.dispose();}
});
