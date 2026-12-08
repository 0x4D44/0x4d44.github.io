// Wave 48 govdark (C4; f3d31027 city baselines, wv-calton-hill-d2 against R-wv3-d2): the Governor's House lit faces darker by day, the
// face taking the sun squarely most, inside its box only (web/src/waverley-govdark-w48.ts), run through the GLSL evaluator, and in the
// city's programs after W47's soot.
import assert from 'node:assert/strict';
import test from 'node:test';
import * as THREE from 'three';
import {buildWaverleyScene} from '../src/waverley-scene.ts';
import {WAVERLEY_W48_GOVDARK,w48GovdarkCore} from '../src/waverley-govdark-w48.ts';
import {Glsl} from './glsl.ts';

const BOX=[0,40,0,40],GREY:[number,number,number]=[.2,.19,.18];
const stone=(o:{day?:number;at?:[number,number,number];lit?:number}):number[]=>{
 const vars:Record<string,unknown>={w47C:[...GREY],w47Day:o.day??1,vW45:o.at??[5,20,5],w48Lit:o.lit??1};
 new Glsl('').run(w48GovdarkCore(BOX),{vars:vars as never});return vars.w47C as number[];};

test('W48 C4: by day in the box a face turned to the sun is darker, one taking it squarely darker still, a shaded face unchanged',()=>{
 const G=WAVERLEY_W48_GOVDARK,k=(lit:number)=>stone({lit})[0]!/GREY[0];
 assert.ok(Math.abs(k(0)-1)<1e-6,'shaded: BASE');
 assert.ok(Math.abs(k(.5)-G.lit)<1e-6,`turned to the sun: x${G.lit} (${k(.5).toFixed(3)})`);
 assert.ok(Math.abs(k(1)-G.lit*G.hot)<1e-6&&k(1)<.7,`squarely lit: x${(G.lit*G.hot).toFixed(3)} (${k(1).toFixed(3)})`);
 for(let l=0;l<1;l+=.05)assert.ok(k(l+.05)<=k(l)+1e-9,`monotone in the facing at ${l.toFixed(2)}`);
 // one factor on the whole colour: the hue and W47's soot contrast are kept
 const c=stone({lit:1});assert.ok(Math.abs(c[0]!/c[2]!-GREY[0]/GREY[2])<1e-6,'hue kept');
});

test('W48 C4: at night and outside the box the stone keeps BASE\'s colour',()=>{
 assert.deepEqual(stone({day:0}),GREY,'night');
 assert.deepEqual(stone({at:[41,20,5]}),GREY,'east of the box');
 assert.deepEqual(stone({at:[5,20,-1]}),GREY,'north of the box');
});

test('W48 C4: the block follows W47\'s in the walls\', ashlar\'s and monuments\' programs, inside its day gate, before the output',()=>{
 const built=buildWaverleyScene({lighting:false});
 try{
  for(const n of ['waverley-building-walls','waverley-building-ashlar','waverley-city-monuments']){
   const m=(built.group.getObjectByName(n) as THREE.Mesh).material as THREE.Material,lib=THREE.ShaderLib.lambert,s={vertexShader:lib.vertexShader,fragmentShader:lib.fragmentShader,uniforms:{}};
   m.onBeforeCompile(s as never,undefined as never);const w=s.fragmentShader,a=w.indexOf('float w47Soot'),b=w.indexOf('float w48K');
   assert.ok(a>0&&b>a&&b<w.indexOf('outgoingLight = w47C;')&&b<w.indexOf('waverley-w47-governor-end'),`${n}: after W47's soot, before the output`);
   assert.ok(w.includes('float w48Lit = clamp( dot( normal, directionalLights[ 0 ].direction )'),`${n}: keyed on the sun facing`);}
 }finally{built.dispose();}
});
