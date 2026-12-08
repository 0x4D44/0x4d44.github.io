// Waverley wave 38 Calton Hill (C4, C5 night): Nelson's night flood graded below its noon, the panorama's near crowns and turf a little
// moon and sky light after dark, no gorse ball at the panorama eye's feet, the burial-ground wall's tone varied along it, and the hill's
// crowns in a wider spread of light and shade (web/src/waverley-w38-calton.ts, waverley-night.ts, waverley-city-ground.ts,
// waverley-city-burial.ts).
import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import {buildWaverleyCityLandmarks} from '../src/waverley-city.ts';
import {buildWaverleyScene} from '../src/waverley-scene.ts';
import {CALTON_NELSON_FLOOD,createWaverleyGlow} from '../src/waverley-night.ts';
import {lightWaverleyNight} from '../src/station-weather.ts';
import {w38CaltonNightGlsl,w38LeafCalmGlsl,WAVERLEY_W38_CALTON_NIGHT,WAVERLEY_W38_LEAF_CALM} from '../src/waverley-w38-calton.ts';
import {leafSprites,LEAF_MASS} from '../src/waverley-city-trees.ts';
import {placeTrees,Footprints,PANORAMA_FEET} from '../src/waverley-city-ground.ts';
import {unpackWaverleyScene} from '../../core/waverley-data.ts';
import sceneFile from '../src/data/waverley-scene.json' with {type:'json'};
import {createTerrain} from '../../core/terrain.ts';
import type {TerrainFile} from '../../core/terrain.ts';
import terrainFile from '../src/data/waverley-terrain.json' with {type:'json'};
import {buildBurialGround,BURIAL_WALL_TONE} from '../src/waverley-city-burial.ts';
import {Batch} from '../src/materials.ts';
import {Glsl,Mat} from './glsl.ts';

const luma=([r,g,b]:readonly number[])=>.2126*r!+.7152*g!+.0722*b!;
const flat={heightAt:()=>0,rangeUnder:()=>({min:0,max:0,mean:0})};
const shaderOf=(m:THREE.Material)=>{const sh={vertexShader:THREE.ShaderLib.lambert.vertexShader,fragmentShader:THREE.ShaderLib.lambert.fragmentShader,uniforms:{}};m.onBeforeCompile(sh as never,undefined as never);return sh.fragmentShader;};

test('W38 C4: by night Nelson\'s shaft falls off sooner, its lit side below the old cream; the National Monument unchanged',()=>{
 const built=buildWaverleyCityLandmarks(flat),undo=lightWaverleyNight(built.group,.6),glow=createWaverleyGlow(built.group);glow.setLevel(1);
 try{const m=built.group.getObjectByName('waverley-city-monuments') as THREE.Mesh<THREE.BufferGeometry,THREE.MeshLambertMaterial>;
  const src=shaderOf(m.material),start=src.indexOf('// calton-flood-begin');assert.ok(start>=0);const body=src.slice(src.indexOf('\n',start),src.indexOf('// calton-flood-end',start)).replace(/^\s*#.*$/gm,'');
  const run=(at:readonly number[],n:readonly number[])=>{const vars={vStationLampWorld:[...at],vStationLampNormal:[...n],diffuseColor:[.3,.28,.24,1],totalEmissiveRadiance:[0,0,0],uStationLampLevel:1};new Glsl('').run(body,{vars});return luma(vars.totalEmissiveRadiance as number[]);};
  const [fx,fz]=CALTON_NELSON_FLOOD.from;
  // BASE (37a7706a) drew the lit side 12 m up the shaft at .187 on this albedo
  const mid=run([488,CALTON_NELSON_FLOOD.foot+12,-273],[fx,0,fz]);assert.ok(mid<.1,`the lit side 12 m up ${mid.toFixed(3)}`);
  assert.ok(run([537,58,-315],[fx,0,fz])>.15,'the National Monument still lit');
 }finally{glow.dispose();undo();built.dispose();}
});

test('W38 C5 night: Calton\'s near crowns and turf take a moon and sky fill, top-lit, on the hill and near the eye only',()=>{
 const N=WAVERLEY_W38_CALTON_NIGHT,eye=[365,45.4,-301];
 const run=(part:'leaf'|'turf',cam:readonly number[],at:readonly number[],n:readonly number[])=>{
  const vars={cameraPosition:[...cam],vViewPosition:cam.map((c,i)=>c-at[i]!),viewMatrix:new Mat(4,[1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1]),normal:[...n],
   diffuseColor:[.04,.04,.04,1],totalEmissiveRadiance:[0,0,0],uW38CaltonLevel:1};
  new Glsl('').run(w38CaltonNightGlsl(part).replace(/^\s*\/\/.*$/gm,''),{vars});return luma(vars.totalEmissiveRadiance as number[]);};
 const top=run('leaf',eye,[340,40,-290],[0,1,0]),under=run('leaf',eye,[340,40,-290],[0,-1,0]);
 assert.ok(top>0&&under<.5*top,`a crown's top ${top.toFixed(4)} over its underside ${under.toFixed(4)}`);
 assert.ok(run('turf',eye,[350,42,-290],[0,1,0])>0,'the turf too');
 assert.ok(run('leaf',eye,[340,40,-290],[0,1,0])<.3*.04,'a little: well under the crown\'s own colour');
 assert.equal(run('leaf',[-300,20,100],[-320,20,110],[0,1,0]),0,'off the hill (the gardens by the Castle view) nothing');
 assert.equal(run('leaf',[122,19,-54],[480,60,-270],[0,1,0]),0,`d2's hillside, ${N.near[1]} m and more off its eye, nothing`);
 const built=buildWaverleyScene({lighting:false}),glow=createWaverleyGlow(built.group);
 try{for(const name of ['waverley-tree-crowns','waverley-ground-cover']){const m=(built.group.getObjectByName(name) as THREE.Mesh).material as THREE.Material;
   glow.setLevel(0);assert.ok(!shaderOf(m).includes('waverley-w38-calton-night-begin'),`${name}: not in the day program`);
   glow.setLevel(1);assert.ok(shaderOf(m).includes('waverley-w38-calton-night-begin'),`${name}: in the night program`);}}
 finally{glow.dispose();built.dispose();}
});

test('W38 C4: no gorse bush within PANORAMA_FEET.clear m of the panorama eye',()=>{
 const data=unpackWaverleyScene(sceneFile),T=createTerrain(terrainFile as unknown as TerrainFile);
 const trees=placeTrees(T,new Footprints([...data.buildings,...data.roofs].map(b=>b.outer)));
 const near=trees.filter(t=>t.kind==='scrub'&&Math.hypot(t.x-PANORAMA_FEET.eye[0],t.z-PANORAMA_FEET.eye[1])<PANORAMA_FEET.clear);
 assert.equal(near.length,0,`gorse at the eye's feet: ${near.map(t=>`${t.x.toFixed(1)},${t.z.toFixed(1)}`).join(' ')}`);
 assert.ok(trees.some(t=>t.kind==='scrub'&&Math.hypot(t.x-PANORAMA_FEET.eye[0],t.z-PANORAMA_FEET.eye[1])<3*PANORAMA_FEET.clear),'the gorse beyond it kept');
});

test('W38 C4: the burial-ground wall varies in tone along its length and darkens toward its foot, continuous through its joints',()=>{
 const stone=new Batch({colored:true}),base=[.86,.84,.8] as const;buildBurialGround(stone,()=>0,[],[...base]);
 const P=stone.positions,C=stone.colors,l=(i:number)=>(.2126*C[i]!+.7152*C[i+1]!+.0722*C[i+2]!)/(.2126*base[0]+.7152*base[1]+.0722*base[2]);
 // the wall's vertices: the cope at the wall's height, the foot under the ground
 const tops:number[]=[],feet:number[]=[];for(let i=0;i<P.length;i+=3){if(Math.abs(P[i+1]!-2.4)<1e-6)tops.push(l(i));else if(P[i+1]!<-.3)feet.push(l(i));}
 assert.ok(tops.length>50&&feet.length>50,`${tops.length} tops, ${feet.length} feet`);
 const lo=Math.min(...tops),hi=Math.max(...tops),mean=tops.reduce((a,b)=>a+b,0)/tops.length;
 assert.ok(hi-lo>.15,`the tone along the wall ${lo.toFixed(2)}-${hi.toFixed(2)}`);
 assert.ok(mean>.8&&mean<1.1,`about its own mean: ${mean.toFixed(2)}`);
 assert.ok(feet.reduce((a,b)=>a+b,0)/feet.length<BURIAL_WALL_TONE.foot*mean+.05,'darker toward the foot');
 // continuous: cope vertices within 0.1 m of each other (a joint between pieces) carry nearly the same colour
 const cope:number[]=[];for(let i=0;i<P.length;i+=3)if(Math.abs(P[i+1]!-2.4)<1e-6)cope.push(i);let joints=0;
 // re-pinned (Waverley wave 44 calton, deliberately; same .03 bound): WAVERLEY_W44_WALL darkens the south-west faces only, so a face's top
 // edge now steps against the cope it shares a corner with; the joints compared are those between pieces on one face (same normal)
 const Nn=stone.normals,same=(i:number,j:number)=>Nn[i]!*Nn[j]!+Nn[i+1]!*Nn[j+1]!+Nn[i+2]!*Nn[j+2]!>.99;
 for(const i of cope)for(const j of cope)if(j>i&&same(i,j)&&Math.hypot(P[i]!-P[j]!,P[i+2]!-P[j+2]!)<.1){joints++;assert.ok(Math.abs(l(i)-l(j))<.03,`a step at a joint: ${l(i).toFixed(3)} / ${l(j).toFixed(3)}`);}
 assert.ok(joints>20,`${joints} joints`);
});

test('W38 C3/C5: the panorama\'s near crowns\' boughs and sprays calmer, on the hill near the eye only',()=>{
 const calm=(cam:readonly number[],at:readonly number[])=>{const vars:Record<string,unknown>={cameraPosition:[...cam],vLeafW:[...at],k:0};new Glsl('').run(`k = ${w38LeafCalmGlsl('vLeafW')};`,{vars:vars as never});return vars.k as number;};
 const eye=[365,45.4,-301];
 assert.ok(Math.abs(calm(eye,[320,38,-285])-WAVERLEY_W38_LEAF_CALM.calm)<1e-9,'a near crown on the hill calm');
 assert.equal(calm(eye,[-300,20,100]),1,'the gardens unchanged');
 assert.equal(calm([122,19,-54],[480,60,-270]),1,'d2\'s hillside unchanged');
 const m=new THREE.MeshLambertMaterial();leafSprites(m);const src=shaderOf(m);
 assert.ok(src.includes('float leafCalm = ')&&(src.match(/leafKs \* leafCalm/g)?.length??0)>=2+2*LEAF_MASS.sprays.length,'the boughs and every spray scaled');
});

test('W38 landing fix: the Regent Road bank\'s green paint takes the burial lawn\'s grain and a duller tone; off the bank unchanged',()=>{
 const built=buildWaverleyScene({lighting:false});
 try{const m=(built.group.getObjectByName('waverley-ground-cover') as THREE.Mesh).material as THREE.Material,src=shaderOf(m),start=src.indexOf('// waverley-w38-verge-begin');
  assert.ok(start>=0,'in the cover\'s program');const body=src.slice(src.indexOf('\n',start),src.indexOf('// waverley-w38-verge-end',start)).replace(/^\s*#.*$/gm,'');
  const run=(at:readonly number[],c:readonly number[],n=.5)=>{const vars={vCrispW:[...at],diffuseColor:[...c,1]};new Glsl('').run(body,{vars,fns:{tuftNoise:()=>n,crispGreen:(v)=>{const [r,g,b]=v as number[];return (g!-.5*(r!+b!))/(.2126*r!+.7152*g!+.0722*b!+.02);}}});return (vars.diffuseColor as number[]).slice(0,3);};
  const green=[.08,.13,.04],on=run([312,23,-200],green),lo=run([312,23,-200],green,.1),hi=run([312,23,-200],green,.9);
  assert.ok(luma(on)<.95*luma(green),`duller: ${luma(on).toFixed(4)} against ${luma(green).toFixed(4)}`);
  assert.ok(luma(hi)>1.3*luma(lo),'grained by the noise');
  assert.deepEqual(run([360,43,-290],green),green,'the near slope unchanged');
  assert.deepEqual(run([312,23,-200],[.1,.1,.1]),[.1,.1,.1],'the road paint unchanged');
 }finally{built.dispose();}
});
