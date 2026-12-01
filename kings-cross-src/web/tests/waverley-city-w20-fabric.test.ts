// Wave 20 city (C5, C6): each windowed face its own window size, the pale cleaned stone weathered, the homes' night windows fuller and
// warmer, and Regent Road's street crisp under the burial ground (web/src/waverley-city.ts FACADE_WINDOWS, WEATHERED_STONE;
// waverley-night.ts WAVERLEY_HOME_WINDOWS; waverley-city-ground.ts REGENT_ROAD).
import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import {buildWaverleyCity,facadeWindows,FACADE_WINDOWS,FACADE_WINDOWS_GLSL,facadeWindowMaterial,weatheredStone,WEATHERED_STONE,WAVERLEY_SANDSTONE,CITY_BANDS,WAVERLEY_CITY_OMIT_IDS} from '../src/waverley-city.ts';
import {groundCrisp,REGENT_ROAD} from '../src/waverley-city-ground.ts';
import {WAVERLEY_WALL_WINDOWS,WAVERLEY_HOME_WINDOWS} from '../src/waverley-night.ts';
import {createTerrain} from '../../core/terrain.ts';
import type {TerrainFile} from '../../core/terrain.ts';
import terrainFile from '../src/data/waverley-terrain.json' with {type:'json'};
import {unpackWaverleyScene} from '../../core/waverley-data.ts';
import sceneFile from '../src/data/waverley-scene.json' with {type:'json'};
import {Glsl} from './glsl.ts';

const data=unpackWaverleyScene(sceneFile),T=createTerrain(terrainFile as unknown as TerrainFile);
const lum=(c:readonly number[])=>.2126*c[0]+.7152*c[1]+.0722*c[2];
const compile=(m:THREE.Material)=>{const sh={vertexShader:'#include <common>\n#include <begin_vertex>',fragmentShader:'#include <common>\n#include <map_fragment>',uniforms:{}} as unknown as THREE.WebGLProgramParametersWithUniforms;m.onBeforeCompile(sh,{} as THREE.WebGLRenderer);return sh;};

// The remap's body as a function of the bay UV and the face's (width, height), for the interpreter
const remap=new Glsl(`vec2 remap( vec2 vMapUv, vec3 vFabricLot ) {${FACADE_WINDOWS_GLSL.replace(/#.*\n/g,'')} return fabUv; }`);
const at=(u:number,v:number,w:number,h:number,g=w===1&&h===1?1:1.1)=>remap.call('remap',[[u,v],[w,h,g]],{vars:{}}) as number[];

test('W20 C5: the window remap keeps each bay\'s edges, is continuous, and draws the window block at the face\'s size',()=>{
 const B=FACADE_WINDOWS.block;
 for(const [w,h] of [[.72,.74],[1,1],[1.36,1],[.9,.85]] as const){
  // identity at the bay's edges, so neighbouring bays meet (cell 4 to cell 5)
  for(const e of [0,1]){const p=at(4+e,7+e,w,h);assert.ok(Math.abs(p[0]-(4+e))<1e-9&&Math.abs(p[1]-(7+e))<1e-9,`edge ${e} at ${w},${h}: ${p}`);}
  // continuous and increasing across the bay
  let last=at(4,7,w,h);for(let i=1;i<=200;i++){const p=at(4+i/200,7+i/200,w,h);assert.ok(p[0]>last[0]&&p[1]>last[1]&&p[0]-last[0]<.02&&p[1]-last[1]<.02,`step ${i}`);last=p;}
  // the block on screen is the face's size, shrunk by its lot by no more than FACADE_WINDOWS.lot (searched along the bay's middle)
  const L=FACADE_WINDOWS.lot;let lo=1,hi=0;for(let i=0;i<=400;i++){const x=at(4+i/400,7.5,w,h)[0]-4;if(x>=B.x[0]&&x<=B.x[1]){lo=Math.min(lo,i/400);hi=Math.max(hi,i/400);}}
  const half=(hi-lo)/2/(.5-B.x[0]);assert.ok(half<=w+.01&&half>=w*L.width[0]-.01,`width ${half} for ${w}`);}
 // (1, 1, 1), a face that keeps the map, leaves it as it was, in every lot
 for(const [u,v] of [[.1,.1],[.37,.6],[.9,.95],[7.37,2.6],[13.6,4.3]])assert.deepEqual(at(u,v,1,1).map(x=>+x.toFixed(9)),[u,v]);
 // lots along a long face differ
 assert.ok(new Set(Array.from({length:12},(_,k)=>at(k*4+.33,7.6,1.1,.9)[0].toFixed(4))).size>=3,'lots differ along a face');
});

test('W20 C5: the walls carry each face\'s window size, varied face to face, the Old Town\'s smaller; the walls\' program remaps by it',()=>{
 const city=buildWaverleyCity(data,T,{omitBuildingIds:WAVERLEY_CITY_OMIT_IDS});
 try{
  const walls=city.group.getObjectByName('waverley-building-walls') as THREE.Mesh,lot=walls.geometry.getAttribute('fabricLot'),pos=walls.geometry.getAttribute('position');
  assert.ok(lot,'fabricLot attribute');assert.equal(lot.count,pos.count);
  const sizes=new Set<string>();let varied=0;
  assert.equal(lot.itemSize,3);const tones=new Set<string>();
  for(let i=0;i<lot.count;i++){const w=lot.getX(i),h=lot.getY(i),g=lot.getZ(i);tones.add(g.toFixed(2));
   assert.ok(g>=FACADE_WINDOWS.glass[0]-1e-6&&g<=FACADE_WINDOWS.glass[1]+1e-6,`glass ${g}`);
   assert.ok(w>=FACADE_WINDOWS.old.width[0]-1e-6&&w<=FACADE_WINDOWS.new.width[1]+1e-6&&h>=FACADE_WINDOWS.old.height[0]-1e-6&&h<=1+1e-6,`${w},${h}`);
   sizes.add(`${w.toFixed(2)},${h.toFixed(2)}`);if(Math.abs(w-1)>.05||Math.abs(h-1)>.05)varied++;}
  assert.ok(sizes.size>=200,`distinct window sizes ${sizes.size}`);assert.ok(tones.size>=50,`glass tones ${tones.size}`);
  assert.ok(varied/lot.count>.7,`share of wall vertices with their own window size ${varied/lot.count}`);
  const sh=compile(walls.material as THREE.Material);
  assert.match(sh.vertexShader,/attribute vec3 fabricLot;[\s\S]*vFabricLot = fabricLot;/);
  assert.ok(sh.fragmentShader.indexOf('diffuseColor.rgb *= mix( 1.0, fabS.z')>sh.fragmentShader.indexOf('#include <map_fragment>'),'the glass toned after the map');
  assert.ok(sh.fragmentShader.indexOf('#define vMapUv fabUv')<sh.fragmentShader.indexOf('#include <map_fragment>'),'the remap stands before the map is read');
  assert.ok('FABRIC_LOT' in ((walls.material as THREE.Material).defines??{}));
 }finally{city.dispose();}
 // by a hash of the face, within each town's range
 const old=Array.from({length:400},(_,i)=>facadeWindows(`way/${i}#2`,true)),nw=Array.from({length:400},(_,i)=>facadeWindows(`way/${i}#2`,false));
 const mean=(a:number[])=>a.reduce((s,v)=>s+v,0)/a.length;
 assert.ok(mean(old.map(x=>x[0]))<mean(nw.map(x=>x[0]))-.15,'the Old Town\'s windows narrower');
 assert.ok(Math.max(...old.map(x=>x[0]))-Math.min(...old.map(x=>x[0]))>.35&&Math.max(...nw.map(x=>x[1]))-Math.min(...nw.map(x=>x[1]))>.15);
 // another material is not touched
 const m=facadeWindowMaterial(new THREE.MeshLambertMaterial());assert.match(m.customProgramCacheKey(),/waverley-facade-windows/);
});

test('W20 C5: a pale cleaned block\'s stone is held to the weathered cap; every block greyed, the darker keeping their light',()=>{
 const cleaned=CITY_BANDS.tones.find(t=>t.name==='cleaned')!.rgb;
 for(const s of WAVERLEY_SANDSTONE){const c=[s.rgb[0]*cleaned[0],s.rgb[1]*cleaned[1],s.rgb[2]*cleaned[2]],w=weatheredStone(c);
  assert.ok(lum(w)<=WEATHERED_STONE.cap+1e-9,`${s.name} ${lum(w)}`);
  assert.ok(w[0]-w[2]<(c[0]-c[2])*Math.min(1,lum(w)/lum(c))-1e-6,`${s.name} greyer`);}
 const honey=WAVERLEY_SANDSTONE.find(s=>s.name==='honey')!.rgb,hc=[honey[0]*cleaned[0],honey[1]*cleaned[1],honey[2]*cleaned[2]];
 assert.ok(lum(hc)>1.3&&lum(weatheredStone(hc))<=1,'the palest, a cleaned honey block, falls to the cap');
 const pink=[.946,.77,.64],wp=weatheredStone(pink);assert.ok(Math.abs(lum(wp)-lum(pink))<1e-9&&wp[0]-wp[2]<=(pink[0]-pink[2])*WEATHERED_STONE.chroma+1e-9,'a block under the cap keeps its light, its hue halved');
});

test('W20 C5: after dark a home lights 0.31-0.43 of its windows, mostly warm; offices as before',()=>{
 const frag=WAVERLEY_WALL_WINDOWS.profile.fragment;
 const start='float winHash(';
 // the shared helpers (materials.ts WIN_NIGHT_GLSL) come with the program; here only the profile's own function is read
 assert.match(frag,/float homeShare = 0\.31 \+ 0\.12 \* fract/);
 assert.match(frag,/float cool = mix\( 0\.12, 0\.83, office \)/);
 assert.match(frag,/vec2\( 0\.110, 0\.180 \), farWall/);
 assert.match(frag,/float gain = mix\( 0\.51 - 0\.13 \* farWall, 0\.55 - 0\.22 \* farWall, office \)/);
 assert.deepEqual(WAVERLEY_HOME_WINDOWS,{share:[.31,.12],cool:.12,far:[.11,.18],fall:.13});
 assert.ok(!frag.includes(start),'the profile carries no copy of the shared helpers');
});

test('W20 C6: the ground cover\'s program carries the near street out to REGENT_ROAD.far in its box only',()=>{
 const m=groundCrisp(new THREE.MeshLambertMaterial()),sh=compile(m);
 const B=REGENT_ROAD.box.map(v=>v.toFixed(3));
 assert.ok(sh.fragmentShader.includes(`step( ${B[0]}, vCrispW.x ) * step( vCrispW.x, ${B[1]} ) * step( ${B[2]}, vCrispW.z ) * step( vCrispW.z, ${B[3]} )`));
 assert.ok(sh.fragmentShader.includes(`smoothstep( ${REGENT_ROAD.far[0].toFixed(3)}, ${REGENT_ROAD.far[1].toFixed(3)}, length( vCrispW - cameraPosition ) )`));
 // MEASURED: the smear's ground (panorama x 310-520, y 555-640) lies at x 281-320, z -236 to -196
 for(const [x,z] of [[281.7,-209.7],[320.1,-221.1],[305.9,-236.2],[306.3,-196.4]])assert.ok(x>=REGENT_ROAD.box[0]&&x<=REGENT_ROAD.box[1]&&z>=REGENT_ROAD.box[2]&&z<=REGENT_ROAD.box[3]);
});
