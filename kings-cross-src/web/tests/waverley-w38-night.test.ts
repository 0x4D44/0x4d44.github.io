import assert from 'node:assert/strict';
import test,{after} from 'node:test';
import * as THREE from 'three';
import {buildWaverleyScene} from '../src/waverley-scene.ts';
import {createWaverleyGlow} from '../src/waverley-night.ts';
import {WAVERLEY_W38_NIGHT} from '../src/waverley-w38-night.ts';
import {WAVERLEY_W36_TRACKS} from '../src/waverley-w36-tracks.ts';

const compile=(m:THREE.Material)=>{const t={vertexShader:THREE.ShaderLib.lambert.vertexShader,fragmentShader:THREE.ShaderLib.lambert.fragmentShader,uniforms:{}} as unknown as THREE.WebGLProgramParametersWithUniforms;
 m.onBeforeCompile(t,undefined as never);return t;};
const scene=buildWaverleyScene({lighting:false}),glow=createWaverleyGlow(scene.group);
after(()=>{glow.dispose();scene.dispose();});
const mat=(name:string)=>(scene.group.getObjectByName(name) as THREE.Mesh).material as THREE.MeshLambertMaterial;
const luma=(c:readonly number[])=>.2126*c[0]!+.7152*c[1]!+.0722*c[2]!;

test('W38 station night: each new block in its night program only, the day text unchanged',()=>{
 for(const [name,mark] of [['waverley-platform-surfaces','waverley-w38-paving-night-begin'],['waverley-columns-and-furniture','waverley-w38-floor-night-begin'],
  ['waverley-ground',`smoothstep(${WAVERLEY_W38_NIGHT.mound.from.toFixed(4)}, ${WAVERLEY_W38_NIGHT.mound.to.toFixed(4)}, tbnWorld.x)`],['waverley-ballast','uW38PoolMap'],['waverley-sleepers','uW38PoolMap']] as const){
  const m=mat(name);
  glow.setLevel(0);const day=compile(m),dayKey=m.customProgramCacheKey();
  glow.setLevel(1);const night=compile(m),nightKey=m.customProgramCacheKey();
  assert.ok(!day.fragmentShader.includes('w38')&&!day.fragmentShader.includes('W38'),`${name}: no wave-38 code by day`);
  assert.ok(night.fragmentShader.includes(mark),`${name}: ${mark} after dark`);
  assert.notEqual(nightKey,dayKey,`${name}: its own night program`);
 }
 glow.setLevel(0);
});

test('W38 decks: the pools in the pendants\' warm colour, with cores that fall off between the globes, and the moon cut under the shed',()=>{
 const N=WAVERLEY_W38_NIGHT,m=mat('waverley-platform-surfaces');
 glow.setLevel(1);const s=compile(m);glow.setLevel(0);
 const tint=(s.uniforms as Record<string,{value:THREE.Color}>).uClusterPoolTint!.value;
 assert.ok(tint.r>tint.g&&tint.g>tint.b&&tint.b<.75*tint.r,`warm, not the old near white: ${tint.toArray().map(v=>v.toFixed(2))}`);
 // midway between two globes of a row the baked map reads about 0.74 of a core (waverley-furniture.ts WAVERLEY_CLUSTER_POOL): the lit
 // floor there now well under the core, where the old linear pool kept 0.74 of it
 const at=(v:number)=>N.pool.soft*v+N.pool.core*v**N.pool.power;
 assert.ok(at(.74)/at(1)<.6,`midway ${(at(.74)/at(1)).toFixed(2)} of a core`);
 assert.ok(at(1)<=.9,'a core no brighter than the old pool by much (0.55 of the near white)');
 assert.ok(N.moon.keep<1&&N.moon.keep>=.4&&N.moon.grey>0,'the moon cut and greyed, not gone');
 assert.match(s.fragmentShader,/waverley-w38-paving-night-begin[\s\S]*float w38Shed = uStationLampLevel\*smoothstep\(\(\(-74\.750/,'under the shed only');
});

test('W38 floor and railings: the cab road\'s and railings\' paint glow cut, the lamps\' pools laid on them',()=>{
 const F=WAVERLEY_W38_NIGHT.floor,m=mat('waverley-columns-and-furniture');
 glow.setLevel(1);const s=compile(m);glow.setLevel(0);
 assert.ok((s.uniforms as Record<string,{value:unknown}>).uW38PoolMap?.value,'the baked pool map');
 assert.ok(F.glow<1&&F.moon<1&&F.gain>F.fill,'graded by the lamps, not an even glow');
 assert.equal((s.fragmentShader.match(/abs\(vColor\.r-/g)??[]).length,2,'the cab road and the railings only');
});

test('W38 Mound: the west fill falls and cools toward the eye, never near-black, the canopies\' pools added',()=>{
 const M=WAVERLEY_W38_NIGHT.mound,L=WAVERLEY_W36_TRACKS.night.mound;
 assert.ok(M.from<M.to&&M.to<=-40,'full at the platform ends');
 assert.ok(M.low*L.low>=.2,`the foreground keeps ${(M.low*L.low).toFixed(2)} of the fill`);
 assert.ok(M.cool[2]>M.cool[0]&&luma(M.cool)<=1,'cooler, no brighter');
 glow.setLevel(1);const s=compile(mat('waverley-ballast')).fragmentShader;glow.setLevel(0);
 assert.ok(s.includes('mix(0.6000, 1.0, smoothstep(-250.0000, -80.0000, tbnWorld.x))'),'wave 36\'s fall kept');
 assert.ok(s.includes(`mix(${M.low.toFixed(4)}, 1.0, smoothstep(${M.from.toFixed(4)}, ${M.to.toFixed(4)}, tbnWorld.x))`),'wave 38\'s fall');
});
