// Waverley wave 29, city (C4, wv-calton-hill-d2): the Calton crag's rock warmer and broken into jointed blocks (CALTON_CRAG.tones,
// CALTON_BLOCKS); fewer, larger crowns on the hill above it (CALTON_THIN); the Nelson Monument seated on the summit (NELSON_SEAT).
// waverley-city-monuments.ts, waverley-city-ground.ts, waverley-city.ts.
import test,{after} from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import {buildWaverleyScene} from '../src/waverley-scene.ts';
import {CALTON_BLOCKS,NELSON,NELSON_SEAT,nelsonSeat} from '../src/waverley-city-monuments.ts';
import {Footprints,placeTrees,CALTON_THIN,TREE_SIZE} from '../src/waverley-city-ground.ts';
import {unpackWaverleyScene} from '../../core/waverley-data.ts';
import sceneFile from '../src/data/waverley-scene.json' with {type:'json'};

const scene=buildWaverleyScene({lighting:false}),data=unpackWaverleyScene(sceneFile);
after(()=>scene.dispose());
const fragment=(name:string)=>{const m=scene.group.getObjectByName(name) as THREE.Mesh<THREE.BufferGeometry,THREE.MeshLambertMaterial>;assert.ok(m,name);
 const sh={vertexShader:THREE.ShaderLib.lambert.vertexShader,fragmentShader:THREE.ShaderLib.lambert.fragmentShader,uniforms:{} as Record<string,THREE.IUniform>};
 m.material.onBeforeCompile(sh as never,undefined as never);return sh.fragmentShader;};

test('W29 C4: the Calton crag\'s rock and its ground ramp are broken into jointed blocks near the eye, faded out before they speckle',()=>{
 for(const name of ['waverley-calton-crag','waverley-ground-cover']){const fs=fragment(name);
  assert.match(fs,/vec3 caltonBlocks\( vec2 uv, float t, float px \)/,name);
  assert.ok(/caltonCleft\(\s*cbUv, cbT, cbPx\s*\)\s*\*\s*caltonBlocks\(\s*cbUv, cbT, cbPx\s*\)/.test(fs),`${name}: the blocks on the rock between the bushes`);}
 assert.ok(!fragment('waverley-castle-crag').includes('caltonBlocks'),'the Castle crag untouched');
 // blocks a few pixels across at the d2 eye's ~5 px a metre, and gone before a block is under 3 px tall
 const K=CALTON_BLOCKS;assert.ok(K.cell[1]>=1&&K.cell[0]<=3&&K.minPx[0]>=3&&K.amp<=.2&&K.dark<.5);
});

test('W29 C4: the hill above the Calton crag keeps fewer, larger hanging-wood crowns',()=>{
 const trees=placeTrees(scene.terrain,new Footprints([...data.buildings,...data.roofs].map(b=>b.outer)));
 const [x0,x1,z0,z1]=CALTON_THIN.box,hill=trees.filter(t=>t.hanging&&t.x>=x0&&t.x<=x1&&t.z>=z0&&t.z<=z1);
 // MEASURED: 128 hanging trees here on 47e0174d, 8.4 m median height; 58, 11.7 m, with CALTON_THIN
 assert.ok(hill.length>=40&&hill.length<=80,`${hill.length} hanging trees on the hill`);
 const h=hill.map(t=>t.height).sort((a,b)=>a-b);assert.ok(h[Math.floor(h.length/2)]>=10.5,`median ${h[Math.floor(h.length/2)].toFixed(1)} m`);
 assert.ok(h.at(-1)!<=TREE_SIZE.wood[1]+1e-9,'no taller than woodland');
 assert.ok(z1<-150,'north of the crag strip the W11 face test pins');
});

test('W29 C4: Nelson stands on the summit, its battlements at the OSM 32 m over it, its base down to the ground',()=>{
 const m=scene.group.getObjectByName('waverley-city-monuments') as THREE.Mesh,P=m.geometry.getAttribute('position');
 const drum=data.buildings.find(b=>b.id===NELSON.drum)!,base=data.buildings.find(b=>b.id===NELSON.base)!,tower=data.buildings.find(b=>b.id===NELSON.tower)!;
 const c=drum.outer.reduce((a,v)=>[a[0]+v[0]/drum.outer.length,a[1]+v[1]/drum.outer.length],[0,0]) as [number,number];
 const seat=nelsonSeat(scene.terrain,c),under=scene.terrain.rangeUnder(base.outer,1);
 assert.ok(seat>=under.max-1e-6&&seat-under.min>=3,`seat ${seat.toFixed(2)} over the base's ground ${under.min.toFixed(2)}-${under.max.toFixed(2)}`);
 let top=-Infinity,low=Infinity;for(let i=0;i<P.count;i++){const d=Math.hypot(P.getX(i)-c[0],P.getZ(i)-c[1]);if(d>1&&d<6&&P.getY(i)<seat+tower.height+1)top=Math.max(top,P.getY(i));if(d<12)low=Math.min(low,P.getY(i));}
 assert.ok(Math.abs(top-(seat+tower.height))<1e-4,`battlements at ${top.toFixed(2)}, seat + ${tower.height} m`);
 assert.ok(low<=under.min,'the base reaches the lowest ground under it');assert.ok(NELSON_SEAT.reach<=40);
});
