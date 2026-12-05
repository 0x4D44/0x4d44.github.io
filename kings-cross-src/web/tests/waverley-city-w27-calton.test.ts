// Waverley wave 27, city (C4, wv-calton-hill-d2): the Calton crag a cliff down to the road in grey-brown rock, the Salisbury Crags' band a
// crisp dark cliff line, the burial ground's monuments varied (obelisks on plinths, mausoleum drums, wall tablets; no pedestal "huts"),
// and the Calton Road turret shading round under a flared cone (waverley-city-monuments.ts, waverley-salisbury.ts,
// waverley-city-burial.ts, waverley-city.ts).
import test,{after} from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import {buildWaverleyScene} from '../src/waverley-scene.ts';
import {caltonCrag} from '../src/waverley-city-monuments.ts';
import {SALISBURY_BAND} from '../src/waverley-salisbury.ts';
import {buildBurialGround,BURIAL_STONES} from '../src/waverley-city-burial.ts';
import {CALTON_ROAD_BLOCK,TURRET_SHADE} from '../src/waverley-city.ts';
import {Batch} from '../src/materials.ts';

const scene=buildWaverleyScene({lighting:false});
after(()=>scene.dispose());

test('W27 C4: the Calton crag drops as a cliff most of the way to the road (mean face 20 m or more under its section\'s top)',()=>{
 const b=new Batch({colored:true});caltonCrag(b,scene.terrain);const P=b.positions,top=new Map<number,number>(),low=new Map<number,number>();
 for(let i=0;i<P.length;i+=3){const k=Math.round(P[i]/3);top.set(k,Math.max(top.get(k)??-Infinity,P[i+1]));low.set(k,Math.min(low.get(k)??Infinity,P[i+1]));}
 const drops=[...top.keys()].map(k=>top.get(k)!-low.get(k)!),mean=drops.reduce((a,c)=>a+c,0)/drops.length;
 assert.ok(drops.length>=20,`${drops.length} sections`);assert.ok(mean>=20,`the face drops ${mean.toFixed(1)} m on average`);
});

test('W27 C4: the Salisbury band is a crisp, steady, dark grey-brown stripe',()=>{
 const B=SALISBURY_BAND;
 assert.ok(B.top[1]<=2,'a crisp top edge under the crest');
 assert.ok(B.foot[0]>=14&&B.foot[1]-B.foot[0]<=8,'a deep foot that does not wander into blotches');
 assert.ok(B.jointTone[1]-B.jointTone[0]<=.3,'gentle joints at a pixel a metre');
 assert.ok(B.tone[0]-B.tone[2]<=.012&&B.tone[0]<=.06,'dark grey-brown, not umber');
});

test('W27 C4: the burial ground stands obelisks, table tombs, mausoleum drums and wall tablets, no pedestal huts, all under 4.5 m',()=>{
 const stone=new Batch({colored:true}),heightAt=()=>0,{kinds}=buildBurialGround(stone,heightAt,[],[1,1,1]);
 assert.deepEqual(Object.keys(kinds).sort(),['drum','obelisk','table','tablet'],JSON.stringify(kinds));
 for(const k of Object.values(kinds))assert.ok(k>=5,JSON.stringify(kinds));
 let top=0;for(let i=1;i<stone.positions.length;i+=3)top=Math.max(top,stone.positions[i]);assert.ok(top<4.5,`tallest ${top.toFixed(2)} m`);
 assert.ok(BURIAL_STONES.obelisk.tall[1]<=3.8);
});

test('W27 C4: the Calton Road turret shades round (radial normals on its shaft) under a cone flared past the shaft',()=>{
 const T=CALTON_ROAD_BLOCK;let shaft=0,radial=0;
 for(const name of ['waverley-building-walls','waverley-building-ashlar']){const m=scene.group.getObjectByName(name) as THREE.Mesh,P=m.geometry.getAttribute('position'),N=m.geometry.getAttribute('normal');
  for(let i=0;i<P.count;i++){const dx=P.getX(i)-T.at[0],dz=P.getZ(i)-T.at[1],l=Math.hypot(dx,dz);if(Math.abs(l-T.r)>1e-3)continue;shaft++;if(Math.abs(N.getX(i)*dx/l+N.getZ(i)*dz/l-1)<1e-3)radial++;}}
 assert.ok(shaft>=64,`${shaft} shaft vertices`);assert.equal(radial,shaft,'every shaft vertex takes its radial normal');
 // and graded round: the south limb's stone lighter than the north limb's (pass 2)
 {const m=scene.group.getObjectByName('waverley-building-ashlar') as THREE.Mesh,P=m.geometry.getAttribute('position'),C=m.geometry.getAttribute('color');let s=0,n=0;
  for(let i=0;i<P.count;i++){const dx=P.getX(i)-T.at[0],dz=P.getZ(i)-T.at[1];if(Math.abs(Math.hypot(dx,dz)-T.r)>1e-3)continue;if(dz>.9*T.r)s=Math.max(s,C.getY(i));if(dz<-.9*T.r)n=Math.max(n,C.getY(i));}
  assert.ok(TURRET_SHADE[1]>0&&s>=1.2*n,`south ${s.toFixed(3)} against north ${n.toFixed(3)}`);}
 const m=scene.group.getObjectByName('waverley-building-tops') as THREE.Mesh,P=m.geometry.getAttribute('position');let rim=0;
 for(let i=0;i<P.count;i++)if(Math.abs(Math.hypot(P.getX(i)-T.at[0],P.getZ(i)-T.at[1])-(T.r+T.flare))<1e-3)rim++;
 assert.ok(T.flare>=.25&&rim>=2*T.sides,`${rim} cone eave vertices at the flare`);
});
