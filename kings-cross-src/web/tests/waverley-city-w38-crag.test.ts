// Waverley wave 38, city (C6, C1): the Castle crag without painted turf and scrub, its mesh facets eased into one broad facing and its
// pale lit plates cut (web/src/waverley-w35-crag.ts CRAG_RELIEF), and the curtain's floodlight graded up its own height by night
// (web/src/waverley-night.ts CASTLE_NIGHT_WALLS).
import test,{after} from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import {buildWaverleyScene} from '../src/waverley-scene.ts';
import {CRAG_RELIEF,cragReliefGlsl} from '../src/waverley-w35-crag.ts';
import {createWaverleyGlow} from '../src/waverley-night.ts';
import {lightWaverleyNight} from '../src/station-weather.ts';
import {Glsl} from './glsl.ts';

const scene=buildWaverleyScene({lighting:false});
after(()=>scene.dispose());
const compile=(root:THREE.Object3D,name:string)=>{const m=root.getObjectByName(name) as THREE.Mesh;assert.ok(m,name);
 const sh={vertexShader:THREE.ShaderLib.lambert.vertexShader,fragmentShader:THREE.ShaderLib.lambert.fragmentShader,uniforms:{} as Record<string,THREE.IUniform>};
 (m.material as THREE.Material).onBeforeCompile(sh as never,undefined as never);return sh;};
const luma=(c:number[])=>.2126*c[0]!+.7152*c[1]!+.0722*c[2]!;

test('W38 C6: no turf or scrub painted on the rock; the facets eased into one facing; the lit plates cut',()=>{
 const g=cragReliefGlsl([.1,.1,.09],[450,800]);
 // 37a7706a mixed the map's turf (B) and scrub (A) channels into the rock in their own olive tones: the hard-edged patches
 assert.ok(!/r\.b|r\.a/.test(g),'the turf and scrub channels not read');
 for(const c of [CRAG_RELIEF.grass,CRAG_RELIEF.scrub])assert.ok(!g.includes(c.map(v=>v.toFixed(3)).join(', ')),'no olive tone in the rock');
 for(const name of ['waverley-castle-crag','waverley-ground-cover'])assert.match(compile(scene.group,name).fragmentShader,/W38: no turf or scrub painted/,name);
 assert.ok(CRAG_RELIEF.soften>=.8,`soften ${CRAG_RELIEF.soften} (37a7706a .55: facet plates)`);
 assert.ok(CRAG_RELIEF.shade[1]<=1.55&&CRAG_RELIEF.shade[0]>=.6,`shade ${CRAG_RELIEF.shade} (37a7706a .6-1.85: pale plates)`);
});

test('W38 C1 night: the curtain\'s flood falls up its own height, from the lamps at its foot (57 m) to its coping (67 m)',()=>{
 const local=buildWaverleyScene({lighting:false}),undo=lightWaverleyNight(local.group,.6),glow=createWaverleyGlow(local.group);glow.setLevel(1);
 try{const src=compile(local.group,'waverley-city-monuments').fragmentShader,a=src.indexOf('// castle-wash-begin'),body=src.slice(src.indexOf('\n',a),src.indexOf('// castle-wash-end',a)).replace(/^\s*#.*$/gm,''),g=new Glsl('');
  const run=(y:number)=>{const vars={vStationLampWorld:[-640,y,330],vStationLampNormal:[.64,0,-.75],diffuseColor:[.3,.28,.24,1],totalEmissiveRadiance:[0,0,0],uStationLampLevel:1,uStationLampFog:0,fogNear:-17,fogFar:2200,vFogDepth:600};g.run(body,{vars});return luma(vars.totalEmissiveRadiance as number[]);};
  const foot=run(57),top=run(67);
  // 37a7706a: 1.39 (fall 40-82 m: nearly even over the wall)
  assert.ok(foot>=1.6*top,`foot ${foot.toFixed(4)} against the coping ${top.toFixed(4)}`);
  assert.ok(foot<=run(52)*1.01,'no brighter at the foot than below it (the wash never rises)');
 }finally{glow.dispose();undo();local.dispose();}
});
