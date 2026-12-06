// Waverley wave 30, city (C6; city baseline s1 on 4a847bfc): the ramp under the Castle's west curtain, "a dark grey striped facet plate"
// (castle view x 660-695, y 378-392), reads as the rock beside it (web/src/waverley-city.ts CASTLE_BASALT.ramp, .scrub.topRock). The
// wave's other gardens changes (clefts, broken lips, day tint, curtain stone, the Scott path's verge and join) were withdrawn.
import test,{after} from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import {buildWaverleyScene} from '../src/waverley-scene.ts';
import * as C from '../src/waverley-city.ts';
import * as G from '../src/waverley-city-ground.ts';

const scene=buildWaverleyScene({lighting:false});
after(()=>scene.dispose());
const fsOf=(name:string)=>{const m=scene.group.getObjectByName(name) as THREE.Mesh|undefined;assert.ok(m,name);
 const sh={vertexShader:THREE.ShaderLib.lambert.vertexShader,fragmentShader:THREE.ShaderLib.lambert.fragmentShader,uniforms:{} as Record<string,THREE.IUniform>};
 (m.material as THREE.Material).onBeforeCompile(sh as never,undefined as never);return sh.fragmentShader;};
const X=(o:unknown)=>o as Record<string,unknown>;

test('W30 C6: the west ramp\'s joints and blocks quiet and its shade eased, so it reads as the rock beside it',()=>{
 const B=C.CASTLE_BASALT;
 // re-pinned W31 pass 2 (deliberately, the lead's go; the w31 crag p1 scorer: the ramp at 109 against the west rock's ~91, still lighter
 // than the face): the ramp's shade .68-.76 (was >= .8); its joints and blocks stay quiet, so no striped plate
 assert.ok(B.ramp.joint>=.75&&B.ramp.amp<=.15&&B.scrub.topRock>=.68&&B.scrub.topRock<=.76,'the ramp (city s1: a dark striped facet plate)');
 for(const name of ['waverley-castle-crag','waverley-ground-cover']){const fs=fsOf(name);
  assert.ok(fs.includes(`*mix( 1.0, ${B.ramp.joint.toFixed(2)}, rJ ), rAa ); }`)&&fs.includes(`rock *= mix( 1.0, ${B.scrub.topRock.toFixed(2)}, smoothstep(`),`${name}: the ramp`);}
});

test('W30 withdrawals: no painted clefts, day tint or curtain day stone; BASE ledges; the Scott path as BASE (no verge, join in three chords)',()=>{
 const B=X(C.CASTLE_BASALT);
 assert.ok(B.lip===.3&&B.grade===.15&&B.gully===undefined&&B.dayTint===undefined,'BASE ledges, no clefts or tint');
 assert.equal(X(C.CASTLE_RUBBLE_FACE).day,undefined,'the curtains keep BASE\'s stone');
 for(const name of ['waverley-castle-crag','waverley-ground-cover'])assert.ok(!fsOf(name).includes('castleBasaltGully')&&!fsOf(name).includes('vec3 dayTint'),name);
 assert.equal(X(G.GARDEN_PATHS).verge,undefined,'no verge');
 assert.ok(!fsOf('waverley-ground-cover').includes('gpVerge'),'no verge in the program');
 assert.equal(G.GARDEN_PATH_CURVE.join.steps,3,'the W29 join');
});
