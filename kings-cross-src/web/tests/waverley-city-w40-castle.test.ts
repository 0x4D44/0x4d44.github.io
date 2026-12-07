// Waverley wave 40, city (C6): the far hill without pale streaks (waverley-backdrop.ts BACKDROP_BREAKUP). The wave's crag scrub and
// night lamp pools were withdrawn to b3b73706 and carry to wave 41.
import test,{after} from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import {buildWaverleyScene} from '../src/waverley-scene.ts';
import {BACKDROP_BREAKUP} from '../src/waverley-backdrop.ts';

const scene=buildWaverleyScene({lighting:false});
after(()=>scene.dispose());
const compile=(root:THREE.Object3D,name:string)=>{const m=root.getObjectByName(name) as THREE.Mesh;assert.ok(m,name);
 const sh={vertexShader:THREE.ShaderLib.lambert.vertexShader,fragmentShader:THREE.ShaderLib.lambert.fragmentShader,uniforms:{} as Record<string,THREE.IUniform>};
 (m.material as THREE.Material).onBeforeCompile(sh as never,undefined as never);return sh.fragmentShader;};
const luma=(c:readonly number[])=>.2126*c[0]!+.7152*c[1]!+.0722*c[2]!;

test('W40 C6: no far field veiled past the haze\'s own amount, the fine field noise quiet',()=>{
 const B=BACKDROP_BREAKUP;
 // b3b73706: veil .8-1.2 (the light fields hazed toward the sky in long pale streaks), the fine noise at .33
 assert.ok(B.veil[1]<=1&&B.veil[1]-B.veil[0]<=.16,`veil ${B.veil}`);
 assert.ok(B.fineK<=.2,`fine ${B.fineK}`);
 // re-pinned W42 (deliberate): the same field weights, on the squeezed domain w42FarW (waverley-hills-w42.ts: plan noise streaked under the panorama's grazing view)
 assert.ok(compile(scene.group,'waverley-backdrop-ground').includes(`${(1-B.fineK).toFixed(3)} * cragNoise( w42FarW( vCragW ) / ${B.farPatch.toFixed(3)} )`),'the field weights in the program');
});

// (the day scrub pass went back to b3b73706's CASTLE_VEG at the end of wave 40: the p3 landing scorer read it as thin dark staining;
// it carries to wave 41)
