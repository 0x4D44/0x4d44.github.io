// Wave 22 city (C5, C6): lots with blind bays, paired windows and a tall principal floor; the named cream block cooled to grey-brown;
// near stacks with copes and separate cans; the hotel flat-roofed and ribbon-glazed; denser Old Town dormers; the Calton lane's edges
// withdrawn (pass 4); East Princes Street Gardens' lawn grained and less saturated (web/src/waverley-city.ts FACADE_WINDOWS,
// WEATHERED_NAMED_COOL, NEAR_POTS, MODERN_GLASS, OLD_TOWN_DORMERS; waverley-city-ground.ts LAWN_TONE).
import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import {buildWaverleyCity,FACADE_WINDOWS,FACADE_WINDOWS_GLSL,WEATHERED_NAMED,WEATHERED_NAMED_COOL,namedCool,NEAR_POTS,nearPots,OLD_TOWN_DORMERS,WAVERLEY_CITY_OMIT_IDS} from '../src/waverley-city.ts';
import {LAWN_TONE,groundCrisp} from '../src/waverley-city-ground.ts';
import {createTerrain} from '../../core/terrain.ts';
import type {TerrainFile} from '../../core/terrain.ts';
import terrainFile from '../src/data/waverley-terrain.json' with {type:'json'};
import {unpackWaverleyScene} from '../../core/waverley-data.ts';
import sceneFile from '../src/data/waverley-scene.json' with {type:'json'};
import {Glsl} from './glsl.ts';

const data=unpackWaverleyScene(sceneFile),T=createTerrain(terrainFile as unknown as TerrainFile);
const lum=(c:readonly number[])=>.2126*c[0]+.7152*c[1]+.0722*c[2];
const remap=new Glsl(`vec2 remap( vec2 vMapUv, vec3 vFabricLot ) {${FACADE_WINDOWS_GLSL.replace(/#.*\n/g,'')} return fabUv; }`);
let far=1000,faceFar=1,faceBays=12;const at=(u:number,v:number,g:number)=>remap.call('remap',[[u,v],[1.1,.9,g]],{vars:{vViewPosition:[0,0,-far],vFabricFar:faceFar,vFabricBays:faceBays}}) as number[];
// the window block's span across bay `k` on map row `v` (undefined: a blind bay)
const span=(k:number,v:number,g:number)=>{const B=FACADE_WINDOWS.block;let lo=2,hi=-1;for(let i=0;i<=200;i++){const x=at(k+i/200,v,g)[0]-k;if(x>=B.x[0]&&x<=B.x[1]){lo=Math.min(lo,i/200);hi=Math.max(hi,i/200);}}return hi<0?undefined:[lo,hi];};
const tall=(k:number,row:number,g:number,c:number)=>{const B=FACADE_WINDOWS.block;let lo=2,hi=-1;for(let i=0;i<=200;i++){const y=at(k+c,row+i/200,g)[1]-row;if(y>=B.y[0]&&y<=B.y[1]){lo=Math.min(lo,i/200);hi=Math.max(hi,i/200);}}return hi-lo;};

test('W22 C5: far lots vary: some bays blind, some lots paired, some with a tall principal floor; near walls keep the map',()=>{
 let bays=0,blind=0,paired=0,tallFirst=0;
 for(let j=0;j<60;j++){const g=.7+j*.011;const centres:number[]=[];
  for(let k=0;k<12;k++){bays++;const s=span(k,7.5,g);if(!s){blind++;centres.push(NaN);continue;}centres.push((s[0]+s[1])/2-.5);}
  // paired: consecutive bays' windows slide toward each other (bay 2k right, 2k+1 left)
  for(let k=0;k+1<12;k+=2)if(centres[k]>.02&&centres[k+1]<-.02)paired++;
  const s0=span(0,1.5,g);if(s0){const c=(s0[0]+s0[1])/2,t1=tall(0,1,g,c),t3=tall(0,3,g,c);if(t1>t3*1.2)tallFirst++;}}
 assert.ok(blind/bays>.03&&blind/bays<.2,`blind share ${blind}/${bays}`);
 assert.ok(paired>=20,`paired bay pairs ${paired}`);assert.ok(tallFirst>=5,`lots with a tall principal floor ${tallFirst}`);
 // the bay's edges stay put in every lot, blind or not
 for(let j=0;j<60;j++){const g=.7+j*.011;for(const k of [0,3,7]){const p=at(k,7,g);assert.ok(Math.abs(p[0]-k)<1e-9&&Math.abs(p[1]-7)<1e-9);}}
 // near (under FACADE_WINDOWS.near.from) none of it: every bay windowed and centred
 far=FACADE_WINDOWS.near.from-5;for(let j=0;j<60;j++){const g=.7+j*.011;for(let k=0;k<12;k++){const s=span(k,7.5,g);assert.ok(s&&Math.abs((s[0]+s[1])/2-.5)<.01,`near bay ${k} lot ${g}`);}}far=1000;
});

test('W22 C5: the named cream blocks are cooled at their luminance; other blocks untouched',()=>{
 assert.ok(Math.abs(lum(WEATHERED_NAMED_COOL)-1)<1e-9&&WEATHERED_NAMED_COOL[2]>1.08&&WEATHERED_NAMED_COOL[0]<1);
 const c=[.9,.82,.7];for(const id of WEATHERED_NAMED.ids){const w=namedCool(c,id);assert.ok(Math.abs(lum(w)-lum(c))<1e-9&&w[2]/w[0]>c[2]/c[0]*1.1,id);}
 assert.deepEqual(namedCool(c,'way/1'),c);
});

test('W22 C5: a stack near a frozen eye carries a cope and separate cans; the hotel is flat-roofed; dormers denser',()=>{
 const stack:[number,number]=[306.7,-286.4];assert.ok(nearPots({x:stack[0],z:stack[1]}),'the panorama\'s near stack');assert.ok(!nearPots({x:-2000,z:2000}));
 assert.ok(NEAR_POTS.reach<=65,'reach held to the triangle allocation');
 assert.ok(OLD_TOWN_DORMERS.spacing[1]<=6&&OLD_TOWN_DORMERS.spacing[0]<=4.2);
 const city=buildWaverleyCity(data,T,{omitBuildingIds:WAVERLEY_CITY_OMIT_IDS});
 try{const ash=city.group.getObjectByName('waverley-building-ashlar') as THREE.Mesh,pos=ash.geometry.getAttribute('position'),idx=ash.geometry.index;
  // the cans' tops: level quads NEAR_POTS.can m square within 4 m of the stack, counted by their centres
  const tops=new Set<string>(),n=idx?idx.count:pos.count,vi=(i:number)=>idx?idx.getX(i):i;
  for(let t=0;t<n;t+=3){const v=[vi(t),vi(t+1),vi(t+2)],ys=v.map(k=>pos.getY(k));if(Math.max(...ys)-Math.min(...ys)>1e-4)continue;
   const xs=v.map(k=>pos.getX(k)),zs=v.map(k=>pos.getZ(k)),cx=(Math.max(...xs)+Math.min(...xs))/2,cz=(Math.max(...zs)+Math.min(...zs))/2;
   if(Math.hypot(cx-stack[0],cz-stack[1])>4)continue;const e=Math.max(Math.hypot(xs[0]-xs[1],zs[0]-zs[1]),Math.hypot(xs[1]-xs[2],zs[1]-zs[2]),Math.hypot(xs[0]-xs[2],zs[0]-zs[2]));
   if(Math.abs(e-NEAR_POTS.can*Math.SQRT2)<.02)tops.add(`${cx.toFixed(2)},${cz.toFixed(2)}`);}
  assert.ok(tops.size>=2,`separate cans by the panorama's near stack: ${tops.size}`);
 }finally{city.dispose();}
});

test('W22 C6: the ground program carries the East gardens lawn tone, and no Calton lane lift (withdrawn, pass 4)',()=>{
 const m=groundCrisp(new THREE.MeshLambertMaterial({map:new THREE.Texture()}));
 const sh={vertexShader:'#include <common>\n#include <begin_vertex>',fragmentShader:'#include <common>\n#include <map_fragment>\n#include <normal_fragment_maps>',uniforms:{}} as unknown as THREE.WebGLProgramParametersWithUniforms;
 m.onBeforeCompile(sh,{} as THREE.WebGLRenderer);
 assert.match(sh.fragmentShader,new RegExp(`mix\\( diffuseColor\\.rgb, vec3\\( dot\\( diffuseColor\\.rgb, vec3\\( 0\\.2126, 0\\.7152, 0\\.0722 \\) \\) \\), ${(1-LAWN_TONE.sat).toFixed(3)} \\* ltIn \\)`));
 // the boxes: the lane's measured points inside, the castle view's West lawn outside the lawn box
 assert.doesNotMatch(sh.fragmentShader,/laneIn/);
 assert.ok(LAWN_TONE.box[0]>-344&&LAWN_TONE.box[0]<=-326,'West Princes Street Gardens (to -344) untouched');
});

test('W22 C5 pass 2: a ribbon-glazed face keeps its bands unbroken: no blind, paired or shrunk bay',()=>{
 const rib=(u:number,v:number,g:number)=>remap.call('remap',[[u,v],[2.05,1.06,g]],{vars:{vViewPosition:[0,0,-1000],vFabricFar:1,vFabricBays:12}}) as number[];
 const B=FACADE_WINDOWS.block;
 for(let j=0;j<40;j++){const g=.7+j*.02;for(let k=0;k<10;k++){let lo=2,hi=-1;for(let i=0;i<=200;i++){const x=rib(k+i/200,7.5,g)[0]-k;if(x>=B.x[0]&&x<=B.x[1]){lo=Math.min(lo,i/200);hi=Math.max(hi,i/200);}}
  assert.ok(hi>0&&Math.abs((lo+hi)/2-.5)<.01&&(hi-lo)/2>(.5-B.x[0])*2.05-.02,`ribbon bay ${k} lot ${g}: ${lo}-${hi}`);}}
});

test('W22 C5 pass 3: a face nearer than FACADE_WINDOWS.far keeps the base lot exactly; a far blind lot blinds one whole bay; the far hash holds across a face',()=>{
 const call=(u:number,v:number,g:number,ff:number)=>remap.call('remap',[[u,v],[1.1,.9,g]],{vars:{vViewPosition:[0,0,-1000],vFabricFar:ff,vFabricBays:12}}) as number[];
 // near: no bay blind or slid (the base lot only shrinks windows about the bay's centre)
 for(let j=0;j<60;j++){const g=.7+j*.011;for(let k=0;k<12;k++){const B=FACADE_WINDOWS.block;let lo=2,hi=-1;for(let i=0;i<=100;i++){const x=call(k+i/100,7.5,g,0)[0]-k;if(x>=B.x[0]&&x<=B.x[1]){lo=Math.min(lo,i/100);hi=Math.max(hi,i/100);}}assert.ok(hi>0&&Math.abs((lo+hi)/2-.5)<.015,`near bay ${k} lot ${g}`);}}
 // far: a bay is blind or windowed whole: its window's span is the same at every storey, and the glass tone a hair off (interpolation) gives the same bay
 for(let j=0;j<60;j++){const g=.7+j*.011;for(let k=0;k<12;k++){const s1=span(k,3.5,g),s2=span(k,7.5,g),s3=span(k,7.5,g+2e-7);
  assert.equal(!!s1,!!s2,`bay ${k} lot ${g} blind on one storey only`);assert.deepEqual(s2,s3,`bay ${k} lot ${g} unstable under a 2e-7 tone change`);}}
});

test('W22 C5 pass 4: a far face never goes blind: under FACADE_WINDOWS.far.blind.minBays whole bays none, and never past a lot the face holds; at most a third',()=>{
 for(const bays of [1,2,3,4,5,7,12]){faceBays=bays;
  for(let j=0;j<80;j++){const g=.7+j*.008;let blind=0;for(let k=0;k<bays;k++)if(!span(k,7.5,g))blind++;
   if(bays<FACADE_WINDOWS.far.blind.minBays)assert.equal(blind,0,`${bays}-bay face lot ${g}`);
   assert.ok(blind<=Math.floor(bays/3),`${bays}-bay face lot ${g}: ${blind} blind`);}}
 faceBays=12;
});
