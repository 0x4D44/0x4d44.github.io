// Wave 34, platform decks (station baselines dc25aa63 s1 and s2, S3: mid-grey asphalt inboard, jointed copers, the roof shadow's grid broken;
// night: the copers' blue glow).
import assert from 'node:assert/strict';
import test,{after} from 'node:test';
import * as THREE from 'three';
import {buildWaverleyScene} from '../src/waverley-scene.ts';
import {createWaverleyGlow} from '../src/waverley-night.ts';
import {waverleyW30SunGlsl,WAVERLEY_W34_DECK} from '../src/waverley-w30-sun.ts';
import {WAVERLEY_COPER_SLAB,WAVERLEY_EDGE_BANDS} from '../src/waverley-station-structure.ts';
import {DERIVATIVES,Glsl,Sampler,type Value} from './glsl.ts';

const scene=buildWaverleyScene({lighting:false}),glow=createWaverleyGlow(scene.group);
after(()=>{glow.dispose();scene.dispose();});
const mesh=(name:string)=>scene.group.getObjectByName(name) as THREE.Mesh;
const compile=(name:string,level:number)=>{glow.setLevel(level);const t={vertexShader:THREE.ShaderLib.lambert.vertexShader,fragmentShader:THREE.ShaderLib.lambert.fragmentShader,uniforms:{}} as unknown as THREE.WebGLProgramParametersWithUniforms;
 (mesh(name).material as THREE.Material).onBeforeCompile(t,undefined as never);glow.setLevel(0);return t;};

test('W34 S3 1: asphalt inboard of the warning strip by day, about half the flags\' albedo, its rim hidden under the strip',()=>{
 const fs=compile('waverley-platform-surfaces',0).fragmentShader,at=(s:string)=>fs.indexOf(s);
 assert.ok(at('float w34Inboard = 1e9;')>0&&at('w34Inboard = coperD;')>at('float w34Inboard')&&at('waverley-w30-asphalt-begin')>at('w34Inboard = coperD;'),'declared, read off the coper distance, then used');
 assert.ok(at('waverley-w30-paving-begin')>at('waverley-w30-asphalt-end'),'before wave 30\'s open tone, which it takes');
 const [r,g,b]=WAVERLEY_W34_DECK.tone;assert.ok(g>.12&&g<.24&&r<g&&b>g,'mid-grey, a shade cool before the warm sun');
 const strip=WAVERLEY_EDGE_BANDS[1];assert.ok(WAVERLEY_W34_DECK.from-.03>strip.from&&WAVERLEY_W34_DECK.from+.03<strip.to,'under the strip');
 // Wave 35 (deliberate): the night deck is asphalt too, in a block of its own (w35, waverley-w35-platforms.test.ts); wave 34's stays out of it.
 assert.ok(!compile('waverley-platform-surfaces',1).fragmentShader.includes('w34'),'wave 34\'s block by day only');
});

test('W34 S3 2: the coper in whole slabs of about 0.9 m along every edge',()=>{
 const geo=mesh('waverley-platform-edges').geometry,uv=geo.getAttribute('uv'),p=geo.getAttribute('position');let quads=0;
 for(let i=0;i+3<uv.count;i+=4){if(uv.getY(i)<.5)continue;quads++;
  let long=0,slabs=0;for(let j=1;j<4;j++){const d=Math.hypot(p.getX(i+j)-p.getX(i),p.getZ(i+j)-p.getZ(i));long=Math.max(long,d);slabs=Math.max(slabs,Math.abs(uv.getX(i+j)-uv.getX(i)));}
  assert.ok(Number.isInteger(slabs)&&slabs>=1);if(long>9)assert.ok(Math.abs(long/slabs-WAVERLEY_COPER_SLAB)<.1,`${long} m in ${slabs}`);}
 assert.ok(quads>100,`${quads}`);
 const fs=compile('waverley-platform-edges',0).fragmentShader;assert.ok(fs.includes('waverley-coper-slabs-begin'));
 DERIVATIVES.width=.005;
 const body=fs.split('// waverley-coper-slabs-begin')[1]!.split('\n').slice(1).join('\n').split('// waverley-coper-slabs-end')[0]!;
 const shade=(u:number,v:number)=>{const vars:Record<string,Value>={vCoperSlab:[u,v],diffuseColor:[.5,.5,.5,1]};new Glsl('').run(body,{vars});return (vars.diffuseColor as number[])[0]!;};
 assert.ok(shade(3,1)<.6*shade(3.5,1),'a dark joint');assert.ok(Math.abs(shade(3.4,1)-shade(3.6,1))<1e-9,'an even slab between');assert.equal(shade(3,0),.5,'the nosing\'s face untouched');
});

test('W34 S3 3: no ruled grid: few bars cross the furrows\' run, and broad soft patches in their place',()=>{
 DERIVATIVES.width=.002;const g=new Glsl(waverleyW30SunGlsl(0,0)),l=new THREE.Vector3(205,571,348).normalize().toArray();
 const env={vars:{uW30SunCover:new Sampler(null),uW30SunRect:[-1000,-1000,1/2000,1/2000]},fns:{texture2D:()=>[1,0,0,1],mod:(a:Value,b:Value)=>(a as number)-(b as number)*Math.floor((a as number)/(b as number))}};
 let edges=0,n=0;for(let x=37.1;x<60;x+=2.3){let was=true;for(let z=0;z<6;z+=.03){const is=(g.call('w30RoofSun',[[x,.915,z],l,1],env) as number)>.6;if(is!==was)edges++;was=is;}n++;}
 assert.ok(edges/n/2<4.5,`bars crossed in 6 m along z: ${(edges/n/2).toFixed(2)}`);
 let pane=0,clear=0,k=0;for(let x=0;x<60;x+=.7)for(let z=0;z<60;z+=.9){const v=g.call('w34Pane',[[x,z]],env) as number;if(v>.5)pane++;if(v===0)clear++;k++;}
 assert.ok(pane/k>.1&&pane/k<.4&&clear/k>.5,`patches ${(pane/k).toFixed(2)}, clear ${(clear/k).toFixed(2)}`);
});

test('W34 night: the copers and warning strip take the paving\'s night light, after dark only',()=>{
 for(const name of ['waverley-platform-edges','waverley-platform-tactile']){
  assert.ok(!compile(name,0).fragmentShader.includes('waverley-w34-edge-night'),name);
  const s=compile(name,1);assert.ok(s.fragmentShader.includes('waverley-w34-edge-night-begin')&&'uStationLampLevel' in s.uniforms&&s.vertexShader.includes('vStationLampWorld ='),name);
 }
});
