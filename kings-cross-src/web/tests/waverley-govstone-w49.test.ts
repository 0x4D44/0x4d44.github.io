// Wave 49 govstone (C4; d5a4b8d6 city baselines, wv-calton-hill-d2 against R-wv3-d2): the Governor's House stone darker on every face
// and most on the lit ones, a near-neutral grey-brown, by day inside its box only (web/src/waverley-govstone-w49.ts), run through the
// GLSL evaluator, and in the city's programs after W48's factor.
import assert from 'node:assert/strict';
import test from 'node:test';
import * as THREE from 'three';
import {buildWaverleyScene} from '../src/waverley-scene.ts';
import {WAVERLEY_W49_GOVSTONE,WAVERLEY_W49_RUBBLE,w49GovstoneCore,w49RubbleCore} from '../src/waverley-govstone-w49.ts';
import {DERIVATIVES,Glsl} from './glsl.ts';

const BOX=[0,40,0,40],GREY:[number,number,number]=[.2,.2,.2];
const stone=(o:{day?:number;at?:[number,number,number];lit?:number}):number[]=>{
 const vars:Record<string,unknown>={w47C:[...GREY],w47Day:o.day??1,vW45:o.at??[5,20,5],w48Lit:o.lit??1};
 new Glsl('').run(w49GovstoneCore(BOX),{vars:vars as never});return vars.w47C as number[];};
const luma=(c:number[])=>c[0]!*.2126+c[1]!*.7152+c[2]!*.0722;

test('W49 C4: by day in the box a shaded or side face is darker, a face turned to the sun keeps its value, the hue kept',()=>{
 const G=WAVERLEY_W49_GOVSTONE,k=(lit:number)=>luma(stone({lit}))/luma(GREY);
 assert.ok(k(0)<.9&&Math.abs(k(0)-G.shade)<1e-6&&G.shade>=.85,`a shaded face darker, by at most x.85: x${k(0).toFixed(3)}`);
 assert.ok(Math.abs(k(.5)-1)<1e-6&&Math.abs(k(1)-1)<1e-6,`a sunlit face keeps BASE's value (p1 HOLD: the lit faces lost): x${k(1).toFixed(3)}`);
 for(let l=0;l<1;l+=.05)assert.ok(k(l+.05)>=k(l)-1e-9,`monotone in the facing at ${l.toFixed(2)}`);
 const c=stone({lit:.2}),W:[number,number,number]=[.2,.19,.17];
 const v:Record<string,unknown>={w47C:[...W],w47Day:1,vW45:[5,20,5],w48Lit:.2};new Glsl('').run(w49GovstoneCore(BOX),{vars:v as never});
 const o=v.w47C as number[];assert.ok(c[0]!<GREY[0]&&Math.abs(o[0]!/o[2]!-W[0]/W[2])<1e-6&&Math.abs(o[1]!/o[2]!-W[1]/W[2])<1e-6,'hue kept: no tint');
});

test('W49 C4: at night and outside the box the stone keeps BASE\'s colour',()=>{
 assert.deepEqual(stone({day:0}),GREY,'night');
 assert.deepEqual(stone({at:[41,20,5]}),GREY,'east of the box');
 assert.deepEqual(stone({at:[5,20,-1]}),GREY,'north of the box');
});

test('W49 C4: the block follows W48\'s in the walls\', ashlar\'s and monuments\' programs, inside the day gate, before the output',()=>{
 const built=buildWaverleyScene({lighting:false});
 try{
  for(const n of ['waverley-building-walls','waverley-building-ashlar','waverley-city-monuments']){
   const m=(built.group.getObjectByName(n) as THREE.Mesh).material as THREE.Material,lib=THREE.ShaderLib.lambert,s={vertexShader:lib.vertexShader,fragmentShader:lib.fragmentShader,uniforms:{}};
   m.onBeforeCompile(s as never,undefined as never);const w=s.fragmentShader,a=w.indexOf('float w48K'),b=w.indexOf('float w49K'),c=w.indexOf('float w49Tex');
   assert.ok(a>0&&b>a&&b<w.indexOf('outgoingLight = w47C;')&&b<w.indexOf('waverley-w47-governor-end'),`${n}: after W48's factor, before the output`);
   assert.ok(c>b&&c<w.indexOf('outgoingLight = w47C;'),`${n}: the rubble after the shade factor, before the output`);}
 }finally{built.dispose();}
});

// Pass 3 (the p2 landing score: "neutral grey" and "smooth render"): a chroma-only brown tint and coursed rubble with soot runs.
const rubble=(o:{day?:number;at?:[number,number,number];n?:[number,number,number];c?:[number,number,number];px?:number}):number[]=>{
 const was=DERIVATIVES.width;DERIVATIVES.width=o.px??.05;
 try{const vars:Record<string,unknown>={w47C:[...(o.c??GREY)],w47Day:o.day??1,vW45:o.at??[5,20,5],w47Nw:o.n??[0,0,1]};
  new Glsl('').run(w49RubbleCore(BOX),{vars:vars as never});return vars.w47C as number[];}finally{DERIVATIVES.width=was;}};

test('W49 p3 C4: the brown tint moves chroma only: luma kept, R > G > B, a low saturation',()=>{
 const R=WAVERLEY_W49_RUBBLE;assert.ok(Math.abs(luma([...R.tint]))<1e-3,'a zero-luma tint direction');
 // far (a course under the fade), so only the tint acts
 const c=rubble({px:2});assert.ok(Math.abs(luma(c)-luma(GREY))<1e-3*luma(GREY),`luma kept (${luma(c).toFixed(5)})`);
 assert.ok(c[0]!>c[1]!&&c[1]!>c[2]!,`grey-brown: ${c.map(v=>v.toFixed(4)).join(', ')}`);
 const d=c.map(v=>Math.pow(v,1/2.2)),sat=(Math.max(...d)-Math.min(...d))/Math.max(...d);assert.ok(sat>.03&&sat<.1,`display sat ${sat.toFixed(3)}`);
});

test('W49 p3 C4: near, the face is coursed rubble with darker joints and soot runs, its mean kept; far, the texture fades out',()=>{
 const k:number[]=[];for(let i=0;i<1500;i++){const x=1+((i*7.31)%37),y=2+((i*3.17)%30);k.push(luma(rubble({at:[x,y,5]}))/luma(GREY));}
 const mean=k.reduce((a,b)=>a+Math.pow(b,1/2.2),0)/k.length;
 assert.ok(mean>.995&&mean<1.04,`the display mean kept at gs2's value (a touch over 1, own capture gs3): ${mean.toFixed(3)}`);
 assert.ok(Math.min(...k)<.8&&Math.max(...k)>1.05,`a visible texture, not a flat tone (${Math.min(...k).toFixed(2)}-${Math.max(...k).toFixed(2)})`);
 // a joint is darker than the middle of its course (a course .7 m: joints at y 0, .7, 1.4 ...)
 const at=(y:number)=>luma(rubble({at:[3.3,y,5]}));assert.ok(at(14.0)<at(14.35)*.85,`a bed joint darker (${(at(14.0)/at(14.35)).toFixed(2)})`);
 // a course under ~2 px (here 1.4 px) carries no texture, so no aliasing far off or at a silhouette
 for(let i=0;i<40;i++){const v=luma(rubble({at:[1+i*.73,3+i*.41,5],px:.5}))/luma(GREY);assert.ok(Math.abs(v-1)<1e-3,`faded far: ${v.toFixed(4)}`);}
 // the face's own frame: a face along z (normal x) is textured along z, so it varies with z at a fixed x
 const z=new Set<string>();for(let i=0;i<30;i++)z.add(luma(rubble({at:[5,10.35,2+i*.37],n:[1,0,0]})).toFixed(5));assert.ok(z.size>4,'textured along z');
 // a roof (normal up) takes none of it
 assert.ok(Math.abs(luma(rubble({at:[5,14.0,5],n:[0,1,0]}))-luma(GREY))<1e-3*luma(GREY),'roof untouched');
});

test('W49 p3 C4: at night and outside the box the stone keeps BASE\'s colour',()=>{
 assert.deepEqual(rubble({day:0}),GREY,'night');
 assert.deepEqual(rubble({at:[41,20,5]}),GREY,'east of the box');
});
