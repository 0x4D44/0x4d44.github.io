// Wave 39, platforms (station baselines 0cbce0ad s1 and s2, S3): the deck's wear soft blotches with no grit; the Mound ramps near-identical
// copies; at night the platform faces near black and the tactile strip and yellow line grey.
import assert from 'node:assert/strict';
import test,{after} from 'node:test';
import * as THREE from 'three';
import {buildWaverleyScene} from '../src/waverley-scene.ts';
import {createWaverleyGlow} from '../src/waverley-night.ts';
import {WAVERLEY_W34_DECK} from '../src/waverley-w30-sun.ts';
import {WAVERLEY_W38_NIGHT} from '../src/waverley-w38-night.ts';
import {WAVERLEY_W39_GRIT,WAVERLEY_W39_NIGHT,WAVERLEY_W39_RAMPS,afterW34EdgeNight} from '../src/waverley-w39-platforms.ts';

const scene=buildWaverleyScene({lighting:false}),glow=createWaverleyGlow(scene.group);
after(()=>{glow.dispose();scene.dispose();});
const mesh=(name:string)=>scene.group.getObjectByName(name) as THREE.Mesh;
const compile=(name:string,level:number)=>{glow.setLevel(level);const t={vertexShader:THREE.ShaderLib.lambert.vertexShader,fragmentShader:THREE.ShaderLib.lambert.fragmentShader,uniforms:{}} as unknown as THREE.WebGLProgramParametersWithUniforms;
 (mesh(name).material as THREE.Material).onBeforeCompile(t,undefined as never);glow.setLevel(0);return t;};

test('W39 S3 1: crisp grit at every depth in place of the soft cloud and blurred grain, quiet at distance, day and night',()=>{
 const G=WAVERLEY_W39_GRIT;
 assert.ok(G.span*2*G.r>=1.5,'a speck never under 1.5 px across');
 assert.ok(G.far[1]<=.1,'gone where a pixel covers 10 cm (fine patterns at distance read as noise)');
 assert.ok(G.deep<=.25&&G.lift<=.15,'grit, not spots');
 assert.ok(WAVERLEY_W34_DECK.wear<=.05&&WAVERLEY_W34_DECK.grain===0,'the soft cloud cut back, the blurred grain gone');
 for(const level of [0,1]){const fs=compile('waverley-platform-surfaces',level).fragmentShader;
  assert.ok(fs.indexOf('waverley-w39-deck-begin')>fs.indexOf('waverley-w37-deck-end')&&fs.indexOf('waverley-w37-deck-end')>0,`after wave 37's deck (level ${level})`);
  assert.ok(fs.includes('exp2(w39N)')&&fs.includes('exp2((w39N + 1.0))'),'two cell sizes blended by the pixel footprint');}
});

test('W39 S3 2: every Mound ramp its own tone, tread, repairs and toe',()=>{
 const t=compile('waverley-platform-surfaces',0),at=(t.uniforms.uW39RampAt as {value:THREE.Vector4[]}).value,size=(t.uniforms.uW39RampSize as {value:THREE.Vector4[]}).value;
 assert.ok(at.length>=5&&at.length===size.length&&at.length<=WAVERLEY_W39_RAMPS.max,`${at.length} ramps`);
 for(const [i,a] of at.entries()){assert.ok(Math.abs(Math.hypot(a.z,a.w)-1)<1e-6,'a unit downhill');assert.ok(size[i]!.y>4&&size[i]!.x>.3,'a ramp\'s length and half width');}
 // the shader's per-ramp hash (w39H, w39H2): tones spread and not all one tint
 const fr=(x:number)=>x-Math.floor(x),h=size.map(s=>fr(Math.sin(s.z*91.7+3.1)*43758.5453)),R=WAVERLEY_W39_RAMPS;
 const tone=h.map(x=>R.tone[0]+(R.tone[1]-R.tone[0])*x);
 assert.ok(Math.max(...tone)-Math.min(...tone)>.25,`tones ${tone.map(x=>x.toFixed(2))}`);
 assert.ok(new Set(h.map(x=>fr(x*37.13)>=.5)).size===2,'some toes a dark channel, some a pale apron');
 assert.ok(t.fragmentShader.includes('uniform vec4 uW39RampAt['),'declared');
});

test('W39 S3 3: after dark the faces an even low fill, the pools light the edge strips, the strip in a near-white light; day programs untouched',()=>{
 for(const name of ['waverley-platform-faces','waverley-platform-edges','waverley-platform-tactile']){
  assert.ok(!compile(name,0).fragmentShader.includes('w39'),`${name} by day`);
  const s=compile(name,1);assert.ok(s.fragmentShader.includes('waverley-w39-')&&'uW39Level' in s.uniforms,`${name} after dark`);}
 const edge=compile('waverley-platform-tactile',1).fragmentShader;
 assert.ok(edge.indexOf('waverley-w39-strip-night-begin')>edge.indexOf('waverley-w34-edge-night-end'),'after wave 34\'s edge block, which sets the fill');
 const F=WAVERLEY_W39_NIGHT.face;assert.ok(F.fill>0&&F.fill<=.1,'the faces an even low fill, not pools (the p1-cmp score: pools read as smears)');
 assert.ok(!compile('waverley-platform-faces',1).fragmentShader.includes('uW39PoolMap'),'no pool map on the faces');
 assert.ok(WAVERLEY_W39_NIGHT.face.pipeKeep<=.3&&compile('waverley-platform-faces',1).fragmentShader.includes('float w39Pipe'),'the fill off the painted pipe\'s highlight, so no glossy streak (the p2-cmp score)');
 assert.ok(WAVERLEY_W39_NIGHT.strip.tactile<=.3,'the tactile strip about 1.5-2 times the deck beside it, not 4 times');
 const k=WAVERLEY_W39_NIGHT.strip.keep,blue=WAVERLEY_W38_NIGHT.lamp[2]+(1-WAVERLEY_W38_NIGHT.lamp[2])*k;assert.ok(blue>.8,`the strip's light near white (blue ${blue.toFixed(2)})`);
 assert.ok(WAVERLEY_W39_NIGHT.strip.edge<.6,'the coper takes less, so it stays near 1.2-1.3 times the lit deck (wave 37), not white');
 assert.equal(afterW34EdgeNight('void main() {}','x'),'void main() {}');
});
