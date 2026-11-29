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
  for(const p of want){const l=sources.find(l=>Math.hypot(l.pos[0]-p[0],l.pos[2]-p[1])<1.5);
   assert.ok(l,`a lamp at ${p.map(v=>v.toFixed(1))}`);
   const over=l!.pos[1]-wb.deck(p);assert.ok(over>6&&over<10,`its head ${over.toFixed(2)} m over the deck`);}
 }finally{dispose();}
});
