// Wave 36 steps (F5, frontage baselines a0968d69): the canopy's shadows dapple the steps wall's surfaces by day, the dark slabs take a
// grazing sheen, and the timber panels read as distinct boards. The night program is unchanged.
import assert from 'node:assert/strict';
import test,{after} from 'node:test';
import * as THREE from 'three';
import {buildWaverleyScene} from '../src/waverley-scene.ts';
import {STEPS_COLOURS} from '../src/waverley-frontage-steps.ts';
import {WAVERLEY_REAR_COLUMN_NIGHT} from '../src/waverley-frontage-bridges.ts';
import {STEPS_DAPPLE,stepsDappleGlsl} from '../src/waverley-w36-steps.ts';
import {Glsl} from './glsl.ts';
const scene=buildWaverleyScene({lighting:false});
after(()=>scene.dispose());
const mat=()=>(scene.parts.buildings.getObjectByName('waverley-steps-wall') as THREE.Mesh).material as THREE.Material;
const compile=()=>{const m=mat(),s={uniforms:{},vertexShader:THREE.ShaderLib.lambert!.vertexShader,fragmentShader:THREE.ShaderLib.lambert!.fragmentShader};m.onBeforeCompile(s as never,undefined as never);return {s,key:m.customProgramCacheKey()};};

test('wave 36 F5: by day the steps wall takes the canopy\'s shadows and the slabs\' sheen after the lights; none of it at night',()=>{
 const day=compile();
 assert.ok(day.key.includes('+w36-light'),day.key);
 const f=day.s.fragmentShader,at=f.indexOf('// steps-w36-light-begin');
 assert.ok(at>f.indexOf('#include <lights_fragment_end>')&&f.includes('float w36Dapple(')&&f.indexOf('float w36Dapple(')<f.indexOf('void main'),'the day block after the lights, its function before main');
 assert.ok(/reflectedLight\.directDiffuse\+=\(w36Lit-1\.0\)\*max\(dot\(normal,directionalLights\[0\]\.direction\)/.test(f),'only the sun\'s direct light is cut');
 const level=WAVERLEY_REAR_COLUMN_NIGHT.level.value;WAVERLEY_REAR_COLUMN_NIGHT.level.value=1;
 try{const night=compile();assert.ok(!night.s.fragmentShader.includes('w36')&&!night.key.includes('w36'),'not at night');}
 finally{WAVERLEY_REAR_COLUMN_NIGHT.level.value=level;}
});

test('wave 36 F5: the dapple is dark under a beam and a bar, lit between, and a pattern too fine for the pixel gives way to its mean',()=>{
 const w=6.3,D=STEPS_DAPPLE,g=new Glsl(stepsDappleGlsl(w)),run=(a:number,c:number,fw:number)=>{const vars:Record<string,unknown>={a,c,fw:[fw,fw],lit:0};
  g.run('lit=w36Dapple(a,c,fw);',{vars} as never);return vars.lit as number;};
 const pane=.02*w+.96*w/D.strips/2,beam=run(4,pane,.005),open=run(4.75,pane,.005),bar=run(4.5,pane,.005);
 assert.ok(open>=.75&&open<=.95,`between the members ${open.toFixed(3)}`);
 assert.ok(beam<=.5*open,`under a beam ${beam.toFixed(3)}`);
 assert.ok(bar<=.7*open&&bar>beam,`under a pane bar ${bar.toFixed(3)}`);
 const far=[4.1,4.2,4.25,4.3,4.4].map(a=>run(a,pane,1));
 assert.ok(Math.max(...far)-Math.min(...far)<.01,`the far bars averaged out: ${far.map(v=>v.toFixed(3)).join(' ')}`);
});

test('wave 36 F5: the timber panels spread in lightness and hue, each palette still timber',()=>{
 const hsl=(h:number)=>{const o={h:0,s:0,l:0};new THREE.Color(h).getHSL(o,THREE.SRGBColorSpace);return o;};
 for(const [name,tones] of [['cladding',STEPS_COLOURS.cladding],['headTimber',STEPS_COLOURS.headTimber]] as const){
  const c=tones.map(hsl),l=c.map(v=>v.l),h=c.map(v=>v.h*360);
  assert.ok(Math.max(...l)-Math.min(...l)>=.1,`${name}: lightness ${l.map(v=>v.toFixed(2)).join(' ')}`);
  assert.ok(Math.max(...h)-Math.min(...h)>=5,`${name}: hue ${h.map(v=>v.toFixed(0)).join(' ')}`);}
});
