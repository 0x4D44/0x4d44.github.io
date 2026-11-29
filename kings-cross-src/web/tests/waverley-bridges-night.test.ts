// Wave 6 (F4 night, frontage baseline f3cf4cb2: Waverley Bridge wholly unlit from the Mound): its deck lamps, a faint warm parapet, and the
// shade under its deck thinning after dark.
import assert from 'node:assert/strict';
import test,{after} from 'node:test';
import * as THREE from 'three';
import {buildWaverleyScene} from '../src/waverley-scene.ts';
import {createWaverleyGlow} from '../src/waverley-night.ts';
import {WAVERLEY_BRIDGE_SHADE} from '../src/waverley-frontage-bridges.ts';
import {WAVERLEY_BRIDGE_LAMPS} from '../src/waverley-lamps.ts';
import {Glsl} from './glsl.ts';
type Pt=[number,number];
const scene=buildWaverleyScene({lighting:false}),glow=createWaverleyGlow(scene.group);
after(()=>{glow.dispose();scene.dispose();});

test('the shade under Waverley Bridge thins after dark, and is whole by day',()=>{
 const m=(scene.group.getObjectByName('waverley-bridge-shade') as THREE.Mesh).material as THREE.MeshBasicMaterial;
 glow.setLevel(0);assert.equal(m.opacity,WAVERLEY_BRIDGE_SHADE.opacity);
 glow.setLevel(1);assert.ok(Math.abs(m.opacity-WAVERLEY_BRIDGE_SHADE.opacity*(1-WAVERLEY_BRIDGE_SHADE.night))<1e-9&&m.opacity<.5,`night veil ${m.opacity}`);
 glow.setLevel(0);
});

test('Waverley Bridge\'s outward parapet stone takes a faint warm wash at night, its girder and every other face none',()=>{
 const mesh=scene.group.getObjectByName('waverley-frontage-structure') as THREE.Mesh;
 const s={uniforms:{},vertexShader:THREE.ShaderLib.lambert!.vertexShader,fragmentShader:THREE.ShaderLib.lambert!.fragmentShader};
 (mesh.material as THREE.Material).onBeforeCompile(s as never,undefined as never);
 const code=s.fragmentShader.split('// waverley-bridge-parapet-begin')[1]!.split('// waverley-bridge-parapet-end')[0]!;
 const wash=(sun:number,level=1)=>{const vars={vBridgeSun:sun,uStationLampLevel:level,diffuseColor:[.7,.68,.6,1],totalEmissiveRadiance:[0,0,0]};new Glsl('').run(code,{vars});return vars.totalEmissiveRadiance as number[];};
 const stone=wash(.3);
 assert.ok(stone[0]!>.02&&stone[0]!<.12&&stone[0]!>stone[2]!,`a faint warm wash ${stone.map(v=>v.toFixed(3))}`);
 assert.deepEqual(wash(.19),[0,0,0],'not the girder');assert.deepEqual(wash(0),[0,0,0]);assert.deepEqual(wash(.3,0),[0,0,0],'not by day');
});

test('lamp standards stand on both kerbs of Waverley Bridge, their heads over its deck',async()=>{
 const {loadNightLightScene}=await import('../../tools/night-light-scenes.ts'),{lightSourcesFor}=await import('../../core/light-sources.ts');
 const {scene:night,dispose}=await loadNightLightScene('wv');
 try{
  const wb=night.getObjectByName('waverley-frontage')!.userData.frontage.waverleyBridge as {frame:{length:number;at:(s:number,t:number)=>Pt};deck:(p:Pt)=>number};
  const want=WAVERLEY_BRIDGE_LAMPS.at(wb.frame.length).flatMap(s=>WAVERLEY_BRIDGE_LAMPS.sides.map(t=>wb.frame.at(s,t)));
  assert.ok(want.length>=8,`${want.length} lamp places along the bridge`);
  const sources=lightSourcesFor(night).filter(l=>l.id.startsWith('wv/approach/'));
  for(const p of want){const l=sources.find(l=>Math.hypot(l.pos[0]-p[0],l.pos[2]-p[1])<2.5);// the head hangs about 1.7 m out over the road from its foot
   assert.ok(l,`a lamp at ${p.map(v=>v.toFixed(1))}`);
   const over=l!.pos[1]-wb.deck(p);assert.ok(over>6&&over<10,`its head ${over.toFixed(2)} m over the deck`);
   // its pool stays on the deck (pass 3: an 8 m pool draped off the north end's edge): the radius within the head's distance in from the elevation
   const sides=[0,1].map(t=>Array.from({length:41},(_,k)=>wb.frame.at(wb.frame.length*k/40,t)));
   const inset=Math.min(...sides.flatMap(e=>e.slice(1).map((q,i)=>{const a=e[i],dx=q[0]-a[0],dz=q[1]-a[1],u=Math.max(0,Math.min(1,((l!.pos[0]-a[0])*dx+(l!.pos[2]-a[1])*dz)/(dx*dx+dz*dz)));return Math.hypot(l!.pos[0]-a[0]-u*dx,l!.pos[2]-a[1]-u*dz);})));
   assert.ok(WAVERLEY_BRIDGE_LAMPS.pool<=inset,`a ${WAVERLEY_BRIDGE_LAMPS.pool} m pool from a head ${inset.toFixed(2)} m in from the edge`);}
  // no wet-road streak from these heads (pass 2: seen edge-on from the Mound it fell off the deck, through the shade under it)
  let heads=0;
  night.traverse(o=>{if(o.name!=='street-lamp-reflections')return;const h=(o as THREE.Mesh).geometry.getAttribute('reflectionHead');
   for(let i=0;i<h.count;i++){heads++;for(const p of want)assert.ok(Math.hypot(h.getX(i)-p[0],h.getZ(i)-p[1])>2.5,`a reflection from the bridge lamp at ${p.map(v=>v.toFixed(1))}`);}});
  assert.ok(heads>0,'the scene has street-lamp reflections to check');
 }finally{dispose();}
});
