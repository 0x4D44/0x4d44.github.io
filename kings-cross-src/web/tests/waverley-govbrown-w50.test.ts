// Wave 50 govbrown (C4; 9fbd9a3b city baselines and the W49 govstone p3 score, wv-calton-hill-d2 against R-wv3-d and R-wv3-d2): the
// Governor's House browner at the same luma, its rubble varied, and St Andrew's House's walls weathered, by day only
// (web/src/waverley-govbrown-w50.ts), run through the GLSL evaluator, and in the city's programs after W49's rubble.
import assert from 'node:assert/strict';
import test from 'node:test';
import * as THREE from 'three';
import {unpackWaverleyScene} from '../../core/waverley-data.ts';
import sceneFile from '../src/data/waverley-scene.json' with {type:'json'};
import {buildWaverleyScene} from '../src/waverley-scene.ts';
import {W50_NEIGHBOURS_BOX,W50_RUBBLE_VARY,w50GovbrownCore,w50RubbleCore} from '../src/waverley-govbrown-w50.ts';
import {WAVERLEY_W49_RUBBLE,w49RubbleCore} from '../src/waverley-govstone-w49.ts';
import {DERIVATIVES,Glsl} from './glsl.ts';

const HOUSE=[300,340,-150,-125],GREY:[number,number,number]=[.2,.2,.2],glsl=new Glsl('');
const luma=(c:number[])=>c[0]!*.2126+c[1]!*.7152+c[2]!*.0722;
const run=(code:string,o:{day?:number;at:[number,number,number];n?:[number,number,number];c?:number[];px?:number}):number[]=>{
 const was=DERIVATIVES.width;DERIVATIVES.width=o.px??.05;
 try{const vars:Record<string,unknown>={w47C:[...(o.c??GREY)],w47Day:o.day??1,vW45:o.at,w47Nw:o.n??[0,0,1]};
  glsl.run(code,{vars:vars as never});return vars.w47C as number[];}finally{DERIVATIVES.width=was;}};
const core=w50GovbrownCore(HOUSE);
// the display blue/red of a colour (the capture's display ~ linear^(1/2.2))
const br=(c:number[])=>Math.pow(c[2]!/c[0]!,1/2.2);

test('W50 C4: the house browner by its own zero-luma tint: luma kept, blue/red down, R > G > B; night and outside unchanged',()=>{
 const W:[number,number,number]=[.21,.2,.185],o=run(core,{at:[320,30,-140],c:W});
 assert.ok(Math.abs(luma(o)-luma(W))<1e-4*luma(W),`luma kept (${luma(o).toFixed(5)} vs ${luma(W).toFixed(5)})`);
 assert.ok(br(o)<br(W)-.03,`blue/red down: ${br(W).toFixed(3)} to ${br(o).toFixed(3)}`);
 assert.ok(o[0]!>o[1]!&&o[1]!>o[2]!,`brown: ${o.map(v=>v.toFixed(4)).join(', ')}`);
 assert.deepEqual(run(core,{at:[320,30,-140],day:0}),GREY,'night');
 assert.deepEqual(run(core,{at:[320,30,-100]}),GREY,'north of the house box, outside the neighbours');
});

test('W50 C4: the house rubble varies: course heights and joint darkness differ, its display mean kept at W49\'s',()=>{
 const V=w50RubbleCore([0,40,0,40]),E=w49RubbleCore([0,40,0,40]);
 // the course boundaries up a column: read the course coordinate out of the block (its last line swapped for a probe)
 const joints=(code:string)=>{const probe=code.replace('w47C = mix( w47C, w49C, w49On ); }','w47C = vec3( w49Cy, 0.0, 0.0 ); }');assert.notEqual(probe,code);
  const out:number[]=[];let prev=NaN;for(let y=2;y<30;y+=.005){const c=Math.floor(run(probe,{at:[3.3,y,5]})[0]!);if(c!==prev&&!Number.isNaN(prev))out.push(y);prev=c;}
  const g:number[]=[];for(let i=1;i<out.length;i++)g.push(out[i]!-out[i-1]!);return g;};
 const gv=joints(V),ge=joints(E);
 assert.ok(ge.length>10&&Math.max(...ge)-Math.min(...ge)<.05,`W49 even (${Math.min(...ge).toFixed(2)}-${Math.max(...ge).toFixed(2)} m, ${ge.length})`);
 assert.ok(gv.length>10&&Math.min(...gv)>.5&&Math.max(...gv)<1.1&&Math.max(...gv)-Math.min(...gv)>.2,`W50 varied (${Math.min(...gv).toFixed(2)}-${Math.max(...gv).toFixed(2)} m, ${gv.length})`);
 // joint darkness: the head joints across a course differ block to block
 const dark=new Set<string>();for(let i=0;i<60;i++){let m=1;for(let x=i*1.3;x<i*1.3+1.3;x+=.01)m=Math.min(m,luma(run(V,{at:[x,10.35,5]}))/luma(GREY));dark.add(m.toFixed(2));}
 assert.ok(dark.size>6,`joint darkness varies (${dark.size} values)`);
 const mean=(code:string)=>{let s=0;for(let i=0;i<1500;i++){const x=1+((i*7.31)%37),y=2+((i*3.17)%30);s+=Math.pow(luma(run(code,{at:[x,y,5]}))/luma(GREY),1/2.2);}return s/1500;};
 const mv=mean(V),me=mean(E);assert.ok(Math.abs(mv-me)<.01,`display mean ${mv.toFixed(3)} against W49's ${me.toFixed(3)}`);
 assert.ok(W50_RUBBLE_VARY.joint[0]!<WAVERLEY_W49_RUBBLE.jointK&&W50_RUBBLE_VARY.joint[1]!>WAVERLEY_W49_RUBBLE.jointK,'joints about W49\'s');
 for(let i=0;i<30;i++){const v=luma(run(V,{at:[1+i*.73,3+i*.41,5],px:.5}))/luma(GREY);assert.ok(Math.abs(v-1)<1e-3,`faded far: ${v.toFixed(4)}`);}
});

test('W50 C4: St Andrew\'s House walls weathered at the same display mean, browner; roofs, the house, far views and night untouched',()=>{
 const k:number[]=[];
 for(let i=0;i<3000;i++){const x=400+((i*7.31)%80),y=30+((i*3.17)%20);k.push(luma(run(core,{at:[x,y,-180]}))/luma(GREY));}
 const mean=k.reduce((a,b)=>a+Math.pow(b,1/2.2),0)/k.length;
 assert.ok(Math.abs(mean-1)<.01,`display mean kept (do not darken): ${mean.toFixed(3)}`);
 assert.ok(Math.min(...k)<.8&&Math.max(...k)>1.1,`a visible soot mottle and runs (${Math.min(...k).toFixed(2)}-${Math.max(...k).toFixed(2)})`);
 // the tint alone (far: the texture faded) moves chroma, not luma
 const far=run(core,{at:[450,40,-180],px:2});assert.ok(Math.abs(luma(far)-luma(GREY))<1e-4,'far: luma kept');assert.ok(br(far)<.98&&far[0]!>far[2]!,`far: browner (${br(far).toFixed(3)})`);
 assert.deepEqual(run(core,{at:[450,40,-180],n:[0,1,0]}),GREY,'a flat roof untouched');
 assert.deepEqual(run(core,{at:[450,40,-180],day:0}),GREY,'night');
 assert.deepEqual(run(core,{at:[489,40,-180]}),GREY,'east of the box');
 // inside both boxes (the house's west of x 340): the house's tint only, no mottle
 const h=run(core,{at:[335,30,-140]}),h2=run(core,{at:[335,31.3,-140]});assert.ok(Math.abs(luma(h)-luma(GREY))<1e-4&&Math.abs(luma(h2)-luma(GREY))<1e-4,'the house takes no neighbour mottle');
});

test('W50 C4: the neighbours\' box holds St Andrew\'s House\'s mapped parts and not the Governor\'s House',()=>{
 const s=unpackWaverleyScene(sceneFile as never),B=W50_NEIGHBOURS_BOX;
 const parts=s.buildings.filter(b=>/^way\/9381286(7[7-9]|8\d|9[0-3])$/.test(b.id));
 assert.equal(parts.length,17,'St Andrew\'s House: 17 mapped parts');
 for(const b of parts)for(const p of b.outer)assert.ok(p[0]>=B[0]&&p[0]<=B[1]&&p[1]>=B[2]&&p[1]<=B[3],`${b.id} inside`);
 const gov=s.buildings.find(b=>b.id==='way/239888878')!;
 assert.ok(gov.outer.some(p=>p[0]<B[0]),'the Governor\'s House reaches west of the box (its overlap is excluded in the shader)');
});

test('W50 C4: the block follows W49\'s rubble in the walls\', ashlar\'s and monuments\' programs, inside the day gate, before the output',()=>{
 const built=buildWaverleyScene({lighting:false});
 try{
  for(const n of ['waverley-building-walls','waverley-building-ashlar','waverley-city-monuments']){
   const m=(built.group.getObjectByName(n) as THREE.Mesh).material as THREE.Material,lib=THREE.ShaderLib.lambert,s={vertexShader:lib.vertexShader,fragmentShader:lib.fragmentShader,uniforms:{}};
   m.onBeforeCompile(s as never,undefined as never);const w=s.fragmentShader,a=w.indexOf('float w49Tex'),b=w.indexOf('float w50House'),c=w.indexOf('float w50Tex');
   assert.ok(w.includes('float w49Y0')&&w.includes('float w49U0'),`${n}: the varied rubble`);
   assert.ok(a>0&&b>a&&c>b&&c<w.indexOf('outgoingLight = w47C;'),`${n}: after W49's rubble, before the output`);}
 }finally{built.dispose();}
});
