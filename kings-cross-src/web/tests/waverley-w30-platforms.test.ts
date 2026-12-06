// Waverley wave 30, platform furniture and footbridge (station baselines 4a847bfc, S4 and S6).
import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import {unpackWaverleyScene} from '../../core/waverley-data.ts';
import {createTerrain} from '../../core/terrain.ts';
import type {TerrainFile} from '../../core/terrain.ts';
import dataFile from '../src/data/waverley-scene.json' with {type:'json'};
import terrainFile from '../src/data/waverley-terrain.json' with {type:'json'};
import {buildWaverleyStation} from '../src/waverley-station.ts';
import {waverleyGround} from '../src/waverley-scene.ts';
import {createClocks} from '../src/clocks.ts';
import {footbridgeIronMaterial,soffitMaterial,WAVERLEY_W30_TRUSS} from '../src/waverley-footbridges.ts';
import type {WaverleyFootbridgePlan} from '../src/waverley-footbridges.ts';
import {setWaverleyBoardTime,waverleyDepartures,WAVERLEY_DEPARTURES} from '../src/waverley-station-textures.ts';

const data=unpackWaverleyScene(dataFile as never),context=createTerrain(terrainFile as unknown as TerrainFile),ground=waverleyGround(data,context);
const station=buildWaverleyStation(data,ground,context);
const minutes=(t:string)=>{const [h,m]=t.split(':').map(Number);return h!*60+m!;};

test('S4 wave 30: the departure board lists the departures after the scene time, not a fixed 10:04-10:36',()=>{
 // the frozen captures: noon (day) and 22:00 UTC on 23 Nov (night, GMT)
 const noon=waverleyDepartures(Date.UTC(2026,10,23,12,0)),night=waverleyDepartures(Date.UTC(2026,10,23,22,0));
 for(const [rows,now] of [[noon,12*60],[night,22*60]] as [string[][],number][]){
  assert.equal(rows.length,WAVERLEY_DEPARTURES.rows);
  const times=rows.map(r=>minutes(r[0]!));
  assert.ok(times.every((t,i)=>t>now&&t<now+60&&(i===0||t>times[i-1]!)),`${rows.map(r=>r[0]).join(' ')} after ${now}`);
 }
 assert.notDeepEqual(noon.map(r=>r[0]),night.map(r=>r[0]));
 assert.equal(noon[0]![0],'12:04');assert.equal(night[0]![0],'22:04');
 // British Summer Time: 11:00 UTC on 1 July is 12:00 on the board
 assert.equal(waverleyDepartures(Date.UTC(2026,6,1,11,0))[0]![0],'12:04');
 // after midnight the board shows the first of the morning
 assert.equal(waverleyDepartures(Date.UTC(2026,10,24,1,30))[0]![0],'06:00');
 // one row a few minutes late, its expected time after its booked time
 const late=noon[WAVERLEY_DEPARTURES.lateRow]!;assert.match(late[3]!,/^Exp \d\d:\d\d$/);assert.ok(minutes(late[3]!.slice(4))>minutes(late[0]!));
});

test('S4 wave 30: the boards hang the scene-time hook, and the clocks call it with the scene time each frame',()=>{
 const boards=station.platforms.getObjectByName('waverley-departure-boards')!;
 assert.equal(boards.userData.sceneTime,setWaverleyBoardTime);
 const scene=new THREE.Scene(),seen:number[]=[],o=new THREE.Object3D();o.userData.sceneTime=(ms:number)=>seen.push(ms);scene.add(o);
 const clocks=createClocks();clocks.frame(scene,1234);clocks.frame(scene,5678);clocks.dispose();
 assert.deepEqual(seen,[1234,5678]);
 setWaverleyBoardTime(0); // no canvas in Node: a no-op, not a throw
});

const fb=station.platforms.getObjectByName('waverley-footbridges') as THREE.Group;
const mesh=(name:string)=>fb.getObjectByName(name) as THREE.Mesh;

test('S6 wave 30: the lattice members carry the truss UVs (v >= 2: width in cm + the fraction across), the rest of the ironwork none',()=>{
 const g=mesh('waverley-footbridge-ironwork').geometry,uv=g.getAttribute('uv');assert.ok(uv,'the ironwork has UVs');
 let truss=0,plain=0;const widths=new Set<number>();
 for(let i=0;i<uv.count;i++){const v=uv.getY(i);if(v>=2){truss++;widths.add(Math.floor(v));assert.ok(uv.getX(i)>=0&&uv.getX(i)<120);}else{plain++;assert.ok(v>=0&&v<=1);}}
 // chords 22 cm, verticals 13 cm, diagonals 9 cm
 for(const w of [22,13,9])assert.ok(widths.has(w),`a ${w} cm face`);
 assert.ok(truss>10000&&plain>10000,`${truss} truss and ${plain} other vertices`);
});

test('S6 wave 30: the Doric columns are shaded round (radial vertex normals), not in ten flat facets',()=>{
 const plan=fb.userData.footbridges as WaverleyFootbridgePlan,c=plan.columns[0]!,g=mesh('waverley-footbridge-ironwork').geometry;
 const pos=g.getAttribute('position'),nor=g.getAttribute('normal');let checked=0;
 for(let i=0;i<pos.count;i++){const dx=pos.getX(i)-c.x,dz=pos.getZ(i)-c.z,r=Math.hypot(dx,dz),y=pos.getY(i);
  // the shaft's rings (radius 0.14-0.17 m, 0.42 m over the foot to 0.3 m under the head), not the square base or abacus
  if(r<.13||r>.18||y<c.y0+.4||y>c.y1-.25)continue;
  const h=Math.hypot(nor.getX(i),nor.getZ(i));assert.ok(h>.8,`normal tilt ${h.toFixed(2)}`);
  assert.ok((nor.getX(i)*dx+nor.getZ(i)*dz)/(h*r)>.999,`normal at ${dx.toFixed(3)},${dz.toFixed(3)} radial`);checked++;}
 assert.ok(checked>=20,`${checked} shaft vertices`);
});

test('S6 wave 30: the deck plate under the bridge carries its rib UVs (v = 2 + metres across)',()=>{
 const uv=mesh('waverley-footbridge-soffit').geometry.getAttribute('uv');let plate=0,max=0;
 for(let i=0;i<uv.count;i++)if(uv.getY(i)>=2){plate++;max=Math.max(max,uv.getY(i)-2);}
 assert.ok(plate>100,`${plate} plate vertices`);assert.ok(max>3.5&&max<4.5,`the main deck ${max.toFixed(2)} m across`);
});

test('S6 wave 30: the ironwork and soffit shaders finish the truss and ribs, by day and night alike',()=>{
 const T=WAVERLEY_W30_TRUSS;assert.ok(T.web<1&&T.lit>1&&T.plate<1&&T.ribTone[0]!<1&&T.ribTone[1]!>1);
 for(const [m,v] of [[footbridgeIronMaterial(),'vW30Truss'],[soffitMaterial(),'vW30Plate']] as const){
  const sh={uniforms:{} as Record<string,unknown>,fragmentShader:'#include <common>\n#include <emissivemap_fragment>\n',vertexShader:'#include <common>\n#include <uv_vertex>\n'};
  m.onBeforeCompile(sh as never,undefined as never);
  assert.match(sh.vertexShader,new RegExp(`${v} = uv;`));
  assert.match(sh.fragmentShader,new RegExp(`if \\( ${v}\\.y >= 2\\.0 \\)`));
  // not gated on the night: the finish is the iron's own
  assert.doesNotMatch(sh.fragmentShader.split(`if ( ${v}.y`)[1]!,/uWinNight|uNight/);
  assert.match(sh.fragmentShader,/diffuseColor\.rgb \*= w30Tone;\ntotalEmissiveRadiance \*= w30Tone;|diffuseColor\.rgb \*= w30Tone;\n  totalEmissiveRadiance \*= w30Tone;/);
  assert.notEqual(m.customProgramCacheKey(),new THREE.MeshLambertMaterial().customProgramCacheKey());
 }
});
