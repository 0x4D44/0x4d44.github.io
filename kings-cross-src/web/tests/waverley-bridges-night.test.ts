// Wave 6 (F4 night, frontage baseline f3cf4cb2: Waverley Bridge wholly unlit from the Mound): its deck lamps, a faint warm parapet, and the
// shade under its deck thinning after dark.
import assert from 'node:assert/strict';
import test,{after} from 'node:test';
import * as THREE from 'three';
import {buildWaverleyScene} from '../src/waverley-scene.ts';
import {createWaverleyGlow} from '../src/waverley-night.ts';
import {BRIDGE_COLOURS,WAVERLEY_BRIDGE_SHADE,WAVERLEY_REAR_COLUMN_NIGHT} from '../src/waverley-frontage-bridges.ts';
import {rgb} from '../src/materials.ts';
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

test('wave 7 (F4 night): the shade under Waverley Bridge takes a warm tint from the platforms\' lamps after dark, black by day',()=>{
 const m=(scene.group.getObjectByName('waverley-bridge-shade') as THREE.Mesh).material as THREE.MeshBasicMaterial;
 glow.setLevel(0);assert.equal(m.color.getHex(),0,'black by day');
 glow.setLevel(1);const {r,g,b}=m.color;assert.ok(r>g&&g>b&&b>0&&r<.3,`a dim warm tint ${[r,g,b].map(v=>v.toFixed(3))}`);
 glow.setLevel(.5);assert.ok(Math.abs(m.color.r-r/2)<1e-6,'graded with the night');
 glow.setLevel(0);assert.equal(m.color.getHex(),0);
});

test('Waverley Bridge\'s outward parapet stone takes faint warm patches round its deck lamps at night, nothing between them, its girder and every other face none',()=>{
 const mesh=scene.group.getObjectByName('waverley-frontage-structure') as THREE.Mesh;
 const compile=(level:number)=>{glow.setLevel(level);const s={uniforms:{},vertexShader:THREE.ShaderLib.lambert!.vertexShader,fragmentShader:THREE.ShaderLib.lambert!.fragmentShader};
  (mesh.material as THREE.Material).onBeforeCompile(s as never,undefined as never);glow.setLevel(0);return s;};
 assert.doesNotMatch(compile(0).fragmentShader,/waverley-bridge-parapet/,'the day program keeps its bytes');
 const s=compile(1);
 const code=s.fragmentShader.split('// waverley-bridge-parapet-begin')[1]!.split('// waverley-bridge-parapet-end')[0]!;
 const f=scene.group.getObjectByName('waverley-frontage')!.userData.frontage.waverleyBridge.frame as {length:number;at:(s:number,t:number)=>Pt};
 const s0=WAVERLEY_BRIDGE_LAMPS.at(f.length)[1]!,lamp=f.at(s0,0),between=f.at(s0+WAVERLEY_BRIDGE_LAMPS.pitch/2,0);
 const wash=(sun:number,level=1,at:Pt=lamp)=>{const vars={vBridgeSun:sun,uStationLampLevel:level,vStationLampNormal:[0,1,0],vStationLampWorld:[at[0],9,at[1]],diffuseColor:[.7,.68,.6,1],totalEmissiveRadiance:[0,0,0]};new Glsl('').run(code,{vars});return vars.totalEmissiveRadiance as number[];};
 const stone=wash(.3);
 // graded: between two lamps (12 m from each) under a tenth of the patch at a lamp (p1 score: an even wash)
 assert.ok(wash(.3,1,between)[0]!<.1*stone[0]!,`between lamps ${wash(.3,1,between)[0]!.toFixed(4)} against ${stone[0]!.toFixed(4)} at one`);
 assert.ok(stone[1]!<.7*stone[0]!&&stone[2]!<.4*stone[0]!,'warm (amber), not mauve-pink');
 assert.ok(stone[0]!>.02&&stone[0]!<.12&&stone[0]!>stone[2]!,`a faint warm wash ${stone.map(v=>v.toFixed(3))}`);
 assert.deepEqual(wash(.19),[0,0,0],'not the girder');assert.deepEqual(wash(0),[0,0,0]);assert.deepEqual(wash(.3,0),[0,0,0],'not by day');
});

test('wave 11 (F4 night): each pool is a tight warm core, and the parapet\'s deck-side faces take it too, only in the parapet\'s height band',()=>{
 const mesh=scene.group.getObjectByName('waverley-frontage-structure') as THREE.Mesh;
 glow.setLevel(1);const s={uniforms:{},vertexShader:THREE.ShaderLib.lambert!.vertexShader,fragmentShader:THREE.ShaderLib.lambert!.fragmentShader};
 (mesh.material as THREE.Material).onBeforeCompile(s as never,undefined as never);glow.setLevel(0);
 const code=s.fragmentShader.split('// waverley-bridge-parapet-begin')[1]!.split('// waverley-bridge-parapet-end')[0]!;
 const wb=scene.group.getObjectByName('waverley-frontage')!.userData.frontage.waverleyBridge as {frame:{length:number;at:(s:number,t:number)=>Pt};deck:(p:Pt)=>number};
 const s0=WAVERLEY_BRIDGE_LAMPS.at(wb.frame.length)[2]!,t=WAVERLEY_BRIDGE_LAMPS.sides[1]!,lamp=wb.frame.at(s0,t),y=wb.deck(lamp);
 const wash=(sun:number,h:number,at:Pt=lamp)=>{const vars={vBridgeSun:sun,uStationLampLevel:1,vStationLampNormal:[0,1,0],vStationLampWorld:[at[0],y+h,at[1]],diffuseColor:[.7,.68,.6,1],totalEmissiveRadiance:[0,0,0]};new Glsl('').run(code,{vars});return vars.totalEmissiveRadiance as number[];};
 const inner=wash(0,.5);
 assert.ok(inner[0]!>.05&&inner[1]!<.7*inner[0]!&&inner[2]!<.4*inner[0]!,`a warm pool on the deck-side face ${inner.map(v=>v.toFixed(3))}`);
 assert.deepEqual(wash(0,-.5),[0,0,0],'nothing under the deck');assert.deepEqual(wash(0,1.4),[0,0,0],'nothing over the coping');
 assert.deepEqual(wash(.19,.5),[0,0,0],'not the girder\'s leaned faces');
 // the outward face's pool a tight core: 4 m along the bridge from the lamp under a third of the core (wave 10's 5 m reach left about
 // 0.53 there); the deck-side face's, under the lamp heads, wider (two fifths or more at 4 m) but nothing half way to the next lamp
 const out=wash(.3,.5),off=wb.frame.at(s0+4,t);
 assert.ok(wash(.3,.5,off)[0]!<out[0]!/3,`4 m off ${wash(.3,.5,off)[0]!.toFixed(4)} against ${out[0]!.toFixed(4)}`);
 assert.ok(wash(0,.5,off)[0]!>.4*inner[0]!,'the deck-side pool reaches 4 m');
 assert.deepEqual(wash(0,.5,wb.frame.at(s0+WAVERLEY_BRIDGE_LAMPS.pitch/2,t)),[0,0,0],'nothing between lamps');
 // inside a pool the moon and sky light on the stone falls, after dark only
 // Re-pinned (wave 32, F4 night, both frontage baselines 8c4c42f5: the Mound view's parapet an even pinkish wash, the pools' orange over
 // the moonlit stone reading pink): the moon's share inside a pool cut to 0.2 (was 0.5), so the core reads amber
 assert.match(s.fragmentShader,/waverley-bridge-parapet-moon-begin[\s\S]*reflectedLight\.indirectDiffuse \*= 1\.0-0\.80\*wbPoolLit/);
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
   }
  // no ground pool under these heads (passes 2-4: the pool decal, on the wet surface's heights, draped under the deck's edge)
  let pools=0;const m=new THREE.Matrix4();
  night.traverse(o=>{if(!o.name.startsWith('street-lamp-pools')||!(o instanceof THREE.InstancedMesh))return;
   for(let i=0;i<o.count;i++){o.getMatrixAt(i,m);pools++;const e=m.elements;for(const p of want)assert.ok(Math.hypot(e[12]!-p[0],e[14]!-p[1])>2.5,`a pool by the bridge lamp at ${p.map(v=>v.toFixed(1))}`);}});
  assert.ok(pools>0,'the scene has lamp pools to check');
  // and so no wet-road streak from them
  let heads=0;
  night.traverse(o=>{if(o.name!=='street-lamp-reflections')return;const h=(o as THREE.Mesh).geometry.getAttribute('reflectionHead');
   for(let i=0;i<h.count;i++){heads++;for(const p of want)assert.ok(Math.hypot(h.getX(i)-p[0],h.getZ(i)-p[1])>2.5,`a reflection from the bridge lamp at ${p.map(v=>v.toFixed(1))}`);}});
  assert.ok(heads>0,'the scene has street-lamp reflections to check');
 }finally{dispose();}
});

test('wave 7 (F4 night): the rear columns under Waverley Bridge darken after dark, and only they, not at all by day',()=>{
 const mesh=scene.group.getObjectByName('waverley-frontage-structure') as THREE.Mesh,g=mesh.geometry,flag=g.getAttribute('rearColumn'),col=g.getAttribute('color');
 const deep=rgb(BRIDGE_COLOURS.deepColumn);let rear=0;
 for(let i=0;i<flag.count;i++){const isDeep=[col.getX(i),col.getY(i),col.getZ(i)].every((v,k)=>Math.abs(v-deep[k]!)<1e-3);assert.equal(flag.getX(i)===1,isDeep,'flagged exactly on the rear-column paint');if(isDeep)rear++;}
 assert.ok(rear>1000,`${rear} rear-column vertices`);
 glow.setLevel(0);assert.equal(WAVERLEY_REAR_COLUMN_NIGHT.level.value,0);
 glow.setLevel(1);assert.equal(WAVERLEY_REAR_COLUMN_NIGHT.level.value,1);glow.setLevel(0);
 const compile=(lv:number)=>{glow.setLevel(lv);const s={uniforms:{} as Record<string,unknown>,vertexShader:THREE.ShaderLib.lambert!.vertexShader,fragmentShader:THREE.ShaderLib.lambert!.fragmentShader};
  (mesh.material as THREE.Material).onBeforeCompile(s as never,undefined as never);glow.setLevel(0);return s;};
 // by day none of it is in the program (the night-lighting day fingerprints pin those bytes)
 const day=compile(0);assert.doesNotMatch(day.fragmentShader+day.vertexShader,/rearColumn|RearColumn/,'the day program keeps its bytes');assert.equal(day.uniforms.uRearColumnNight,undefined);
 const s=compile(1);
 assert.equal(s.uniforms.uRearColumnNight,WAVERLEY_REAR_COLUMN_NIGHT.level,'the shared night level');
 assert.match(s.fragmentShader,/diffuseColor\.rgb\*=mix\(1\.0,0\.120,vRearColumn\*uRearColumnNight\)/);
 assert.ok(WAVERLEY_REAR_COLUMN_NIGHT.dark<.3);
});

test('wave 11 fix (night): Waverley Bridge\'s lamps pool on its deck after dark, at its undarkened albedo; by day the deck program has no such code',()=>{
 const deck=scene.group.getObjectByName('waverley-bridge-decks') as THREE.Mesh,m=deck.material as THREE.Material;
 const compile=(level:number)=>{glow.setLevel(level);const s={uniforms:{},vertexShader:THREE.ShaderLib.lambert!.vertexShader,fragmentShader:THREE.ShaderLib.lambert!.fragmentShader};
  m.onBeforeCompile(s as never,undefined as never);const key=m.customProgramCacheKey();glow.setLevel(0);return {s,key};};
 const day=compile(0);assert.doesNotMatch(day.s.fragmentShader,/wb-deck-pool/,'the day program keeps its bytes');
 const night=compile(1);assert.notEqual(night.key,day.key,'a night program of its own');
 const v0=m.version;glow.setLevel(1);glow.setLevel(0);assert.ok(m.version>v0,'recompiled at the night switch');
 const code=night.s.fragmentShader.split('// wb-deck-pool-begin')[1]!.split('// wb-deck-pool-end')[0]!;
 const wb=scene.group.getObjectByName('waverley-frontage')!.userData.frontage.waverleyBridge as {frame:{length:number;at:(s:number,t:number)=>Pt}};
 const s0=WAVERLEY_BRIDGE_LAMPS.at(wb.frame.length)[3]!,t=WAVERLEY_BRIDGE_LAMPS.sides[1]!;
 const pool=(at:Pt)=>{const vars={vWbDeckWorld:[at[0],9,at[1]],uWbDeckNight:1,diffuseColor:[.06,.06,.06,1],totalEmissiveRadiance:[0,0,0]};new Glsl('').run(code,{vars});return vars.totalEmissiveRadiance as number[];};
 const core=pool(wb.frame.at(s0+2,t));
 assert.ok(core[0]!>.02&&core[1]!<.7*core[0]!&&core[2]!<.4*core[0]!,`a warm pool on the dark deck ${core.map(v=>v.toFixed(3))}`);
 assert.deepEqual(pool(wb.frame.at(s0+WAVERLEY_BRIDGE_LAMPS.pitch/2,t)),[0,0,0],'nothing half way between lamps');
});
