// Wave 46 fabric (C5; both 39c3e14a city baselines): the far stone warmed toward R-wv3-c3's honey at its own luminance with each block
// its own value; each far roof one of the city's slates and each flat lead or felt; the North Bridge office slab's glass a broad
// reflection field (web/src/waverley-fabric-w46.ts), run through the GLSL evaluator, and in the city's programs.
import assert from 'node:assert/strict';
import test from 'node:test';
import * as THREE from 'three';
import {buildWaverleyScene} from '../src/waverley-scene.ts';
import {W46_HONEY_CHROMA,WAVERLEY_W46_ROOFS,WAVERLEY_W46_SLAB,WAVERLEY_W46_STONE,waverleyW46RoofsCore,waverleyW46SlabCore,waverleyW46StoneCore,waverleyW46StoneGate,W46_PUNCHED} from '../src/waverley-fabric-w46.ts';
import {Glsl} from './glsl.ts';

const luma=(c:readonly number[])=>.2126*c[0]!+.7152*c[1]!+.0722*c[2]!;
const warmth=(c:readonly number[])=>(c[0]!-c[2]!)/luma(c);
const CASTLE=[-1000,-900,-1000,-900];
const same=(a:readonly number[],b:readonly number[])=>a.every((v,i)=>Math.abs(v-b[i]!)<1e-12);

/** The grade on the final colour `c` (display values), gate `post`, block draw `r`. */
const stone=(c:number[],o:{r?:number;post?:number}={}):number[]=>{
 const vars:Record<string,unknown>={w46C:[...c],w46Post:o.post??1,w46R:o.r??.5};
 new Glsl('').run(waverleyW46StoneCore(),{vars:vars as never});return vars.w46C as number[];};
/** The gate before the haze on the lit colour `lit`. */
const gate=(lit:number[],o:{day?:number;dist?:number;x?:number;rib?:number}={}):number=>{ // pass 5: past `far` m the ridge haze keeps BASE's
 const vars:Record<string,unknown>={w46Lit:lit,w46Day:o.day??1,w46On:1,w46Post:0,fabRib:o.rib??0,fabOn:1,vBounceW:[o.x??0,10,o.x??0],vViewPosition:[0,0,-(o.dist??450)]};
 new Glsl('').run(waverleyW46StoneGate(CASTLE,o.rib===undefined?undefined:W46_PUNCHED),{vars:vars as never});return vars.w46Post as number;};

test('W46 C5 pass 3: on the windowed walls a far punched facade\'s teal window glass is stone to the grade; a ribbon-glazed office keeps BASE\'s',()=>{
 const teal=[.03,.045,.05];
 assert.equal(gate(teal),0,'the hue test (ashlar) shuts a cool pixel');
 assert.equal(gate(teal,{rib:0}),1,'a punched facade\'s window');
 assert.equal(gate([.2,.18,.15],{rib:1}),0,'a ribbon office');
 assert.equal(gate(teal,{rib:0,day:0}),0,'night');
});

test('W46 C5: the far haze-grey dark (the window-dark quartile, R-wv3-c3 (r-b)/luma .17 against BASE .02) warmed toward the photo\'s honey; a face already warmer keeps its warmth',()=>{
 const honey=W46_HONEY_CHROMA[0]-W46_HONEY_CHROMA[2];
 assert.ok(honey>.12&&honey<.16,`honey (r-b)/luma, display ${honey.toFixed(3)}`);
 const k1=(1-WAVERLEY_W46_STONE.k[0])/(WAVERLEY_W46_STONE.k[1]-WAVERLEY_W46_STONE.k[0]);
 const grey=[.22,.22,.22],w=stone(grey,{r:k1});
 assert.ok(warmth(w)>honey*.7,`dark warmth ${warmth(w).toFixed(3)} of honey ${honey.toFixed(3)}`);
 assert.ok(Math.abs(luma(w)-luma(grey))<1e-3,'its value kept at k 1');
 const lit=[.55,.5,.42];assert.ok(Math.abs(warmth(stone(lit,{r:k1}))-warmth(lit))<1e-3,'a face warmer than the honey keeps its chroma');
 const mid=[.6,.6,.6];assert.ok(warmth(stone(grey))>warmth(stone(mid))+.01,'the dark most');
});

test('W46 C5: each far block its own value, sooty to clean; off the gate BASE\'s; the gate: near, night, a blue face and the Castle shut, graded by distance',()=>{
 const d=[.5,.46,.4],K=WAVERLEY_W46_STONE.k;
 const lo=luma(stone(d,{r:0}))/luma(d),hi=luma(stone(d,{r:1}))/luma(d);
 assert.ok(Math.abs(lo-K[0])<1e-3&&Math.abs(hi-K[1])<1e-3,`block values ${lo.toFixed(3)}-${hi.toFixed(3)}`);
 assert.ok(hi/lo>1.2,'blocks part');
 assert.ok(same(stone(d,{post:0}),d),'gate 0');
 const lit=[.2,.18,.15];
 assert.equal(gate(lit),1,'far stone by day');
 assert.equal(gate(lit,{dist:200}),0,'mid-distance fronts (wave 44: 178-206 m) keep BASE\'s');
 assert.equal(gate(lit,{day:0}),0,'night');
 assert.equal(gate([.05,.06,.09]),0,'a blue modern face');
 assert.equal(gate(lit,{x:-950}),0,'the Castle');
 const g=gate(lit,{dist:330});assert.ok(g>0&&g<1,`graded: ${g.toFixed(3)} at 330 m`);
 // pass 5: the Old Town (426-464 m) full, the far ridge haze (past 900 m) BASE's
 assert.equal(gate(lit,{dist:464}),1,'the Old Town');
 assert.equal(gate(lit,{dist:WAVERLEY_W46_STONE.far[1]+50}),0,'the far ridge haze');
});

const roof=(o:{key:number;up?:number;day?:number;dist?:number;x?:number;z?:number;fw?:number}):number[]=>{
 const vars:Record<string,unknown>={w46T:[1,1,1],w46Day:o.day??1,w46Key:o.key,vSlateUp:o.up??.6,vSlateW:[o.x??0,20,o.z??0],vViewPosition:[0,0,-(o.dist??400)]};
 new Glsl('').run(waverleyW46RoofsCore(CASTLE),{vars:vars as never,fns:{fwidth:()=>o.fw??.05}});return vars.w46T as number[];};

test('W46 C5 pass 5: a flat roof is crisp lead bays with rolls, or crisp felt patches, not a cloud mottle; the rolls go where a bay is under a few pixels',()=>{
 const F=WAVERLEY_W46_ROOFS.flats,keys=Array.from({length:64},(_,i)=>i/64);
 const isLead=(k:number)=>luma(roof({key:k,up:1,x:.3,z:.3}))>.85;
 const lead=keys.find(isLead)!,felt=keys.find(k=>!isLead(k))!;
 assert.ok(lead!==undefined&&felt!==undefined,'both kinds drawn');
 for(const k of [lead,felt]){
  // inside one bay or patch the value is flat (no smooth cloud): two points 0.15 m apart, clear of a roll, the same
  const a=luma(roof({key:k,up:1,x:1.05,z:1.05})),b=luma(roof({key:k,up:1,x:1.2,z:1.2}));
  // and across 40 cells it takes several distinct values
  const vals=new Set(Array.from({length:40},(_,i)=>luma(roof({key:k,up:1,x:i*7.3+.9,z:i*3.1+.9})).toFixed(4)));
  assert.ok(vals.size>=8,`${k===lead?'lead':'felt'} cells ${vals.size}`);
  if(Math.abs(a-b)>1e-9)assert.fail(`${k===lead?'lead':'felt'} not flat within a cell: ${a.toFixed(4)} vs ${b.toFixed(4)}`);
 }
 // a roll on a lead roof: lighter than the bay beside it when a bay spans many pixels, gone when it spans under fade/2 px
 // a point at bay coordinate t (x = z, so either laying axis): the bays run at key * 23.1 off
 const at=(t:number,fw:number)=>{const m=(10+t-lead*23.1)*F.bay[0];return luma(roof({key:lead,up:1,x:m,z:m,fw}));};
 assert.ok(at(.01,.02)/at(.3,.02)>F.roll.k*.97,`roll near ${(at(.01,.02)/at(.3,.02)).toFixed(3)}`);
 assert.ok(Math.abs(at(.01,1)/at(.3,1)-1)<1e-9,`roll gone far ${(at(.01,1)/at(.3,1)).toFixed(3)}`);
});

test('W46 C5: each far pitched roof one of four slates by its draw; each flat lead or felt with patches; near and night keep BASE\'s',()=>{
 const tints=new Set(Array.from({length:64},(_,i)=>roof({key:i/64}).map(v=>v.toFixed(3)).join(',')));
 assert.equal(tints.size,WAVERLEY_W46_ROOFS.slates.length,`slates ${[...tints].join(' ')}`);
 // the slates differ in hue, not only value: blue-grey and warm lichened part in (b - r)
 const br=[...tints].map(t=>{const c=t.split(',').map(Number);return c[2]!-c[0]!;});
 assert.ok(Math.max(...br)-Math.min(...br)>.1,`slate hues ${br.map(v=>v.toFixed(2)).join(' ')}`);
 const flats=Array.from({length:32},(_,i)=>luma(roof({key:i/32,up:1})));
 assert.ok(Math.min(...flats)<=WAVERLEY_W46_ROOFS.flats.felt+1e-9&&Math.max(...flats)>1,`flats ${Math.min(...flats).toFixed(2)}-${Math.max(...flats).toFixed(2)}`);
 const lead=Array.from({length:32},(_,i)=>i/32).find(k=>luma(roof({key:k,up:1}))>.8)!;
 const p=[0,9,18,27,36].map(x=>luma(roof({key:lead,up:1,x})));assert.ok(Math.max(...p)-Math.min(...p)>.06,'lead patches part');
 for(const o of [{key:.3,dist:40},{key:.3,day:0},{key:.3,up:1,day:0}])assert.deepEqual(roof(o),[1,1,1],JSON.stringify(o));
});

const slab=(x:number,y:number,o:{g?:number;inG?:number;alb?:number[]}={}):number[]=>{
 const vars:Record<string,unknown>={w46D:[.1,.1,.1],w46G:o.g??1,w46In:o.inG??1,w46Alb:o.alb??[.08,.09,.1],vBounceW:[x,y,-120]};
 new Glsl('').run(waverleyW46SlabCore(),{vars:vars as never});return vars.w46D as number[];};

test('W46 C5: the slab\'s glass a broad reflection field: groups of windows bright or dark together, never per window; stone and off-gate keep BASE\'s',()=>{
 const S=WAVERLEY_W46_SLAB;
 const along=Array.from({length:40},(_,i)=>luma(slab(100+i*2.5,20)));
 assert.ok(Math.max(...along)/Math.min(...along)>1.8,`field ${Math.min(...along).toFixed(3)}-${Math.max(...along).toFixed(3)}`);
 assert.ok(Math.max(...along)<=.1*S.k[1]*1.1+1e-9&&Math.min(...along)>=.1*S.k[0]-1e-9,'within k');
 // neighbouring windows (one 3 m bay apart) close: the field is broad
 let step=0;for(let i=1;i<along.length;i++)step=Math.max(step,Math.abs(along[i]!-along[i-1]!));
 const span=Math.max(...along)-Math.min(...along);assert.ok(step<span*.35,`bay to bay ${step.toFixed(4)} of a span ${span.toFixed(4)}`);
 assert.deepEqual(slab(130,20,{inG:0}),[.1,.1,.1],'stone');
 assert.deepEqual(slab(130,20,{g:0}),[.1,.1,.1],'gate 0');
});

test('W46 C5 pass 4: a pale pane (a drawn blind, wave 43\'s tones) is never lifted toward white; it still takes the field\'s darkening, so the groups part',()=>{
 const blind=[.4,.38,.33];
 const along=Array.from({length:40},(_,i)=>luma(slab(100+i*2.5,20,{alb:blind})));
 assert.ok(Math.max(...along)<=.1+1e-9,`blind lifted to ${Math.max(...along).toFixed(4)} of .1`);
 assert.ok(Math.min(...along)<.1*.8,`blind darkened in the dark groups ${Math.min(...along).toFixed(4)}`);
 // a dark bare pane still takes the full lift
 const glass=Array.from({length:40},(_,i)=>luma(slab(100+i*2.5,20)));
 assert.ok(Math.max(...glass)>.1*WAVERLEY_W46_SLAB.k[1]*.7,`dark glass lift ${Math.max(...glass).toFixed(4)}`);
});

test('W46 C5: the chunks are in the city\'s programs, day-gated, after waves 44 and 45',()=>{
 const built=buildWaverleyScene({lighting:false});
 try{
  const prog=(n:string)=>{const m=(built.group.getObjectByName(n) as THREE.Mesh).material as THREE.Material,lib=THREE.ShaderLib.lambert,s={vertexShader:lib.vertexShader,fragmentShader:lib.fragmentShader,uniforms:{}};m.onBeforeCompile(s as never,undefined as never);return s.fragmentShader;};
  const walls=prog('waverley-building-walls'),ashlar=prog('waverley-building-ashlar'),tops=prog('waverley-building-tops');
  for(const [w,tag,after] of [[walls,'stone','waverley-w45-'],[ashlar,'stone','waverley-w45-'],[tops,'roofs','waverley-w44-roofs-end']] as const){
   const a=w.indexOf(`waverley-w46-${tag}-begin`);
   assert.ok(a>0&&w.indexOf('w46Day = smoothstep( 0.50, 1.50, dot( directionalLights[ 0 ].color',a)>a,`${tag} day-gated`);
   assert.ok(w.indexOf(after)>0&&a>w.indexOf(after),`${tag} after ${after}`);}
  assert.ok(walls.includes('waverley-w46-slab')&&!ashlar.includes('waverley-w46-slab'),'the slab only on the windowed walls');
  // pass 3b (own capture p3: '#endif }' on one line failed the walls' compile, so the walls went undrawn): every directive alone on its line
  for(const w of [walls,ashlar,tops])for(const line of w.split('\n'))if(/^\s*#\s*(endif|else)\b/.test(line))assert.match(line,/^\s*#\s*(endif|else)\s*(\/\/.*)?$/,`directive with code after it: ${line}`);
  // the grade on the final colour: after the haze
  for(const w of [walls,ashlar]){const p=w.indexOf('waverley-w46-stone-post-begin');assert.ok(p>w.indexOf('#include <fog_fragment>')&&w.indexOf('#include <fog_fragment>')>0,'after the fog');assert.ok(w.indexOf('w46Day * w46On * w46Own')>0,'day-gated');}
 }finally{built.dispose();}
});
