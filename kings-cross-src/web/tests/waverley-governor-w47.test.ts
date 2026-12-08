// Wave 47 governor (C4; 8095ac11 city baseline s1, wv-calton-hill-d2 against R-wv3-d2): the Governor's House stone grey and sooted by
// day, inside its box only (web/src/waverley-governor-w47.ts), run through the GLSL evaluator, and in the city's programs.
import assert from 'node:assert/strict';
import test from 'node:test';
import * as THREE from 'three';
import {buildWaverleyScene} from '../src/waverley-scene.ts';
import {WAVERLEY_W47_GOVERNOR,w47GovernorCore} from '../src/waverley-governor-w47.ts';
import {Glsl} from './glsl.ts';

const BOX=[0,40,0,40],BEIGE:[number,number,number]=[.24,.2,.15];
const stone=(o:{day?:number;at?:[number,number,number];n?:[number,number,number]}):number[]=>{
 const vars:Record<string,unknown>={w47C:[...BEIGE],w47Day:o.day??1,vW45:o.at??[5,20,5],w47Nw:o.n??[1,0,0]};
 new Glsl('').run(w47GovernorCore(BOX),{vars:vars as never});return vars.w47C as number[];};
const sat=(c:number[])=>(Math.max(...c)-Math.min(...c))/Math.max(...c);
const luma=(c:number[])=>c[0]!*.2126+c[1]!*.7152+c[2]!*.0722;

test('W47 C4: inside the house\'s box by day the stone is grey, not beige, and mottled by soot within [lo, hi] of its value',()=>{
 const G=WAVERLEY_W47_GOVERNOR,L=luma(BEIGE),k:number[]=[];
 for(let i=0;i<60;i++){const c=stone({at:[2+i*.31,4+i*.53,8],n:[0,0,1]});
  assert.ok(sat(c)<sat(BEIGE)*.4,`grey ${sat(c).toFixed(3)}`);k.push(luma(c)/L);}
 assert.ok(Math.min(...k)>=G.lo-1e-6&&Math.max(...k)<=G.hi+1e-6,'within the soot range');
 assert.ok(Math.max(...k)-Math.min(...k)>.2,`a mottle, not one flat tone (${Math.min(...k).toFixed(2)}-${Math.max(...k).toFixed(2)})`);
 const mean=k.reduce((a,b)=>a+b,0)/k.length;assert.ok(mean>.85&&mean<1.02,`the mean near BASE's value, not darkened (${mean.toFixed(2)})`);
 // round a tower (radius 3 m) the mottle turns slowly: 2 degrees of facing move it little, so no flutes (own capture c2)
 for(let d=0;d<360;d+=15){const r=(d:number)=>{const t=d*Math.PI/180;return luma(stone({at:[20+3*Math.cos(t),12,20+3*Math.sin(t)],n:[Math.cos(t),0,Math.sin(t)]}));};
  assert.ok(Math.abs(r(d)-r(d+2))/L<.06,`smooth round the curve at ${d} degrees`);}
 // smooth: a step of 5 cm along the face moves the factor only a little (no per-block patches)
 const a=luma(stone({at:[10,10,8],n:[0,0,1]})),b=luma(stone({at:[10.05,10,8],n:[0,0,1]}));assert.ok(Math.abs(a-b)/L<.05,'smooth');
});

test('W47 C4: at night and outside the box the stone keeps BASE\'s colour',()=>{
 assert.deepEqual(stone({day:0}),BEIGE,'night');
 assert.deepEqual(stone({at:[41,20,5]}),BEIGE,'east of the box');
 assert.deepEqual(stone({at:[5,20,-1]}),BEIGE,'north of the box');
});

test('W47 C4: the block is in the walls\', ashlar\'s and monuments\' programs, day-gated, before their lights and after W45\'s world position',()=>{
 const built=buildWaverleyScene({lighting:false});
 try{
  for(const n of ['waverley-building-walls','waverley-building-ashlar','waverley-city-monuments']){
   const m=(built.group.getObjectByName(n) as THREE.Mesh).material as THREE.Material,lib=THREE.ShaderLib.lambert,s={vertexShader:lib.vertexShader,fragmentShader:lib.fragmentShader,uniforms:{}};
   m.onBeforeCompile(s as never,undefined as never);const w=s.fragmentShader,a=w.indexOf('waverley-w47-governor-begin');
   assert.ok(a>w.indexOf('vec3 outgoingLight = ')&&a<w.indexOf('#include <opaque_fragment>')&&w.indexOf('outgoingLight = w47C;',a)>a,`${n}: on the lit colour, after every stone grade, before the output`);
   assert.ok(w.indexOf('w47Day = smoothstep( 0.50, 1.50, dot( directionalLights[ 0 ].color',a)>a&&w.includes('w47Wz'),`${n}: day-gated`);
   assert.ok(m.customProgramCacheKey().includes('waverley-w47-governor'),`${n}: its own program key`);}
 }finally{built.dispose();}
});
