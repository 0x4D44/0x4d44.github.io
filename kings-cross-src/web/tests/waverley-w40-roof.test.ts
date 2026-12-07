// Wave 40, station roof (both b3b73706 station baselines, S1): the near glass pane to pane and slope to slope, the far rows ramped from a
// dark gutter to a lit ridge, and at night a warm glow graded under each ridge, mean-preserving.
import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import {addRoofSheen,w38RoofNightGlass,WAVERLEY_ROOF_PROFILE} from '../src/waverley-roof.ts';
import {WAVERLEY_W40_GLASS,WAVERLEY_W40_NIGHT} from '../src/waverley-roof-w40.ts';
import {addStripGrating} from '../src/waverley-roof.ts';
import {WAVERLEY_STATION_TEXTURES} from '../src/waverley-station-textures.ts';
import {WAVERLEY_W29_ROOF_NIGHT_BARS} from '../src/waverley-night.ts';
import {DERIVATIVES,Glsl,toValue} from './glsl.ts';

const compile=(m:THREE.Material)=>{const t={vertexShader:THREE.ShaderLib.lambert.vertexShader,fragmentShader:THREE.ShaderLib.lambert.fragmentShader,uniforms:{}} as unknown as THREE.WebGLProgramParametersWithUniforms;
 m.onBeforeCompile(t,{} as THREE.WebGLRenderer);return t;};
const between=(s:string,tag:string)=>{const a=s.indexOf(`// ${tag}-begin`);assert.ok(a>=0,tag);return s.slice(s.indexOf('\n',a),s.indexOf(`// ${tag}-end`,a));};
const plain=(b:string)=>b.split('\n').filter(l=>!l.trim().startsWith('#')).join('\n');
const luma=(c:readonly number[])=>.2126*c[0]!+.7152*c[1]!+.0722*c[2]!;
const withWidth=<T>(w:number,f:()=>T):T=>{const was=DERIVATIVES.width;DERIVATIVES.width=w;try{return f();}finally{DERIVATIVES.width=was;}};
const P=WAVERLEY_ROOF_PROFILE,T=WAVERLEY_STATION_TEXTURES.cassettes.tile,G=WAVERLEY_W40_GLASS;

const day=()=>{const m=new THREE.MeshLambertMaterial();addRoofSheen(m);const fs=compile(m).fragmentShader;
 assert.ok(fs.indexOf('waverley-roof-w40-glass-begin')>fs.indexOf('waverley-roof-w39-glass-end')&&fs.indexOf('waverley-roof-w40-glass-begin')<fs.indexOf('#include <fog_fragment>'),'after wave 39, on the displayed colour');
 const code=new Glsl('').snippet(plain(between(fs,'waverley-roof-w40-glass')));
 // fw: the pixel's footprint in metres (a 0.3 m pane column over 0.3/fw px); look 1 looks west (world -x) under the identity view
 return (x:number,z:number,v:number,{dist=30,dayLevel=1,look=1,fw=.03,n=[look,0,Math.sqrt(1-look*look)],above=8}:{dist?:number;dayLevel?:number;look?:number;fw?:number;n?:number[];above?:number}={})=>withWidth(fw,()=>{
  const vars:Record<string,unknown>={gl_FragColor:[v,v,v,1],vMapUv:[x/T[0],z/T[1]],vViewPosition:[dist*look,above,dist*Math.sqrt(1-look*look)],viewMatrix:toValue(new THREE.Matrix4()),WAVERLEY_SHEEN_DAY:dayLevel,normal:n};
  code({vars:vars as never});return (vars.gl_FragColor as number[])[0]!;});};
const pct=(a:number[],p:number)=>{const s=[...a].sort((x,y)=>x-y);return s[Math.min(s.length-1,Math.floor(p*s.length))]!;};

test('W40 S1 day: the near panes spread pane to pane toward R-wv1-a\'s p25/p75, the bars and the glare kept, the mean held',()=>{
 const run=day(),v=.37;
 // panes across one near slope (x 0.5-5.5 m up, z over 60 m), seen with a 0.3 m column over 10 px
 const ks:number[]=[];for(let i=0;i<40;i++)for(let j=0;j<120;j++)ks.push(run(P.phase+.5+5*i/40,j*.5+.07,v)/v);
 const p25=pct(ks,.25),p75=pct(ks,.75),mean=ks.reduce((s,k)=>s+k,0)/ks.length;
 // MEASURED: BASE's even panes p25/p75 0.76 with the bars in; R-wv1-a's glazed slopes ~0.6. The panes alone spread to under 0.75 of each other
 assert.ok(p25/p75<.75,`p25/p75 ${p25.toFixed(3)}/${p75.toFixed(3)}`);
 assert.ok(mean>.8&&mean<.95,`the near panes' mean x ${mean.toFixed(3)}, darker glass as R-wv1-a, the bars kept`);
 // one tone across a pane (a 0.3 m column by a 3.6 m lap), so crisp sheets and not speckle
 assert.ok(Math.abs(run(1.0,6.05,v)-run(1.02,6.06,v))<.01*v,'one sheet one tone');
 assert.ok(Math.abs(run(2,5,G.bar[1])-G.bar[1])<1e-9&&Math.abs(run(2,5,.8)-.8)<1e-9,'the bright bars keep their tone');
 assert.ok(Math.abs(run(2,5,.99)-.99)<1e-9,'the sun\'s glare keeps BASE\'s level');
 for(const x of [.3,2.1,4.4])for(const z of [1,7,13])assert.ok(run(x,z,.95)<=.95+1e-9,'never lifts a highlight');
 assert.equal(run(2,5,v,{dayLevel:0}),v,'night');
 // w40 p1 score: glass seen at a glance (wv-north-bridge-side) keeps an even tone, only the gentle ramp up the slope left
 const graze:number[]=[];const e=Math.hypot(30,8);for(let j=0;j<60;j++)graze.push(run(2,j*.37+.05,v,{n:[-8/e,30/e,0]})/v); // a normal square to the eye ray (30, 8, 0): |N.V| 0
 assert.ok(Math.max(...graze)-Math.min(...graze)<1e-9,`grazing glass even: ${Math.min(...graze).toFixed(3)}-${Math.max(...graze).toFixed(3)}`);
 for(const z of [1,4,9])assert.equal(run(2,z,v,{above:-6}),v,'w40 p1 score: seen from under the roof\'s height (wv-north-bridge-side, eye 2.5 m) BASE kept');
 assert.equal(run(2,5,v,{look:-.5}),v,'looking east keeps BASE');assert.equal(run(2,5,v,{look:0}),v,'and looking square across');
});

test('W40 S1 day: the sky reflection graded up each slope and drifting along it; where the panes are unresolved, no pane noise',()=>{
 const run=day(),v=.37,P2=P.pitch/2;
 const along=(x:number,fw:number)=>{let s=0;for(let j=0;j<400;j++)s+=run(x,j*.37+.11,v,{fw})/v;return s/400;};
 // gutter (x = phase) to ridge (x = phase + pitch/2), on both slopes of a bay
 assert.ok(along(P.phase+.3,.03)<along(P.phase+P2-.3,.03)-.12,'darker at the gutter, lighter at the ridge');
 assert.ok(along(P.phase+P.pitch-.3,.03)<along(P.phase+P2+.3,.03)-.12,'the other slope too');
 // along a slope where panes are under a few pixels (0.3 m over 2 px): smooth, no per-pane jumps
 let jump=0;for(let j=0;j<200;j++)jump=Math.max(jump,Math.abs(run(3,j*.05,v,{fw:.15})-run(3,j*.05+.05,v,{fw:.15})));
 assert.ok(jump<.01,`smooth along the slope where the panes are unresolved: ${jump.toFixed(4)}`);
 // slope to slope the reflection differs
 const means=Array.from({length:8},(_,k)=>along(P.phase+P.pitch*k+2,.15));
 assert.ok(Math.max(...means)-Math.min(...means)>.05,`slope to slope ${means.map(m=>m.toFixed(3))}`);
});

test('W40 S1 day: the far rows part by value, a dark gutter under a lit ridge; the near field keeps the pane spread',()=>{
 const run=day(),v=.45,dist=G.far[1]+5;
 const gut=run(P.phase+.2,3,v,{dist,fw:.5})/v,ridge=run(P.phase+P.pitch/2-.2,3,v,{dist,fw:.5})/v;
 assert.ok(ridge/gut>1.5,`far ridge to gutter ${ridge.toFixed(3)} : ${gut.toFixed(3)}`);
 assert.ok(Math.abs(gut-G.farRamp[0])<1e-6,'the far ramp alone');
 // own debug render dbg2: the far rows show their slopes' upper part only (up-slope p10-p90 .64-.88), so the ramp spans that part
 const up=(u:number)=>run(P.phase+P.pitch/2*u,3,v,{dist,fw:.5})/v;
 assert.ok(up(.85)/up(.6)>1.6,`over the seen part: ${up(.6).toFixed(3)} -> ${up(.85).toFixed(3)}`);
 assert.equal(run(2,5,v,{dist,dayLevel:0,fw:.5}),v,'night');
 // w40 p1 score: past farEnd the far ramp is gone and only the gentle near grade is left (as at 40 m); in wv-overview, 500 m and more
 // off, the west gate is all but closed as well, and its west half held BASE (own r6 capture, x 400-640 y 320-460: 129.0 -> 128.9 mean)
 assert.ok(Math.abs(run(P.phase+.2,3,v,{dist:G.farEnd[1]+1,fw:.5})-run(P.phase+.2,3,v,{dist:40,fw:.5}))<1e-9,'no far ramp past farEnd');
});

const night=()=>{const text=w38RoofNightGlass(WAVERLEY_W29_ROOF_NIGHT_BARS);
 assert.ok(text.indexOf('waverley-roof-w40-night-begin')>text.indexOf('waverley-roof-w39-night-bars-end'),'after wave 39\'s ruling');
 const code=new Glsl('').snippet(plain(between(text,'waverley-roof-w40-night')));
 return (x:number,level=1,nx=.37)=>{const vars:Record<string,unknown>={vStationLampNormal:[nx,.93,0],vStationLampWorld:[x,8,3],uStationLampLevel:level,uStationLampSnow:0,totalEmissiveRadiance:[.2,.2,.2],diffuseColor:[.5,.5,.5,1]};
  code({vars:vars as never});return {glow:(vars.totalEmissiveRadiance as number[]).map(c=>c/.2),lit:(vars.diffuseColor as number[]).slice(0,3).map(c=>c/.5)};};};

test('W40 S1 night: the glow graded under each ridge and warmed there, the slope\'s mean held, level 0 and the flat roofs unchanged',()=>{
 const run=night(),n=1200;
 const ls=Array.from({length:n},(_,i)=>run(P.phase+P.pitch*(i+.5)/n));
 const mean=ls.reduce((s,r)=>s+luma(r.glow),0)/n;
 assert.ok(Math.abs(mean-1)<.01,`the bay's mean ${mean.toFixed(4)}`);
 const ridge=run(P.phase+P.pitch/2),gutter=run(P.phase+.01);
 assert.ok(luma(ridge.glow)/luma(gutter.glow)>1.4,`ridge ${luma(ridge.glow).toFixed(3)} to gutter ${luma(gutter.glow).toFixed(3)}`);
 // MEASURED on BASE b3b73706, wv-roof-from-north-bridge x 580-1100 y 480-560: the night ridge band 80-87 luma where noon draws 105-128
 assert.ok(87*luma(ridge.glow)<105,`under the ridge ${(87*luma(ridge.glow)).toFixed(1)}, under noon`);
 assert.ok(ridge.glow[0]!>ridge.glow[1]!&&ridge.glow[1]!>ridge.glow[2]!,'warm under the ridge');
 assert.ok(ridge.glow[0]!/ridge.glow[2]!>gutter.glow[0]!/gutter.glow[2]!,'warmer under the ridge than by the gutter');
 assert.ok(ridge.glow.every((c,i)=>Math.abs(c-ridge.lit[i]!)<1e-9),'the glow and the lit glass alike');
 assert.deepEqual(run(P.phase+P.pitch/2,0),{glow:[1,1,1],lit:[1,1,1]},'level 0');
 assert.deepEqual(run(P.phase+P.pitch/2,1,0),{glow:[1,1,1],lit:[1,1,1]},'flat roofs');
 assert.ok(WAVERLEY_W40_NIGHT.grade[1]<1.3,'a gentle grade over wave 38\'s fold');
});

test('W40 S1 day: the far strips and rails ramped dark at the gutter to light at the ridge; the gable wall\'s faces, the near rows, east views and night kept',()=>{
 const m=new THREE.MeshLambertMaterial({vertexColors:true});addStripGrating(m);const fs=compile(m).fragmentShader;
 assert.ok(fs.indexOf('waverley-roof-w40-strips-begin')>fs.indexOf('waverley-roof-w39-ridge-end'),'after wave 39\'s ridge cap');
 const code=new Glsl('').snippet(plain(between(fs,'waverley-roof-w40-strips')));
 const run=(x:number,{dist=G.far[1]+5,n=[.37,.93,0],look=1,dayLevel=1,above=8}:{dist?:number;n?:number[];look?:number;dayLevel?:number;above?:number}={})=>{
  const vars:Record<string,unknown>={vRoofGrateX:x,vNormal:n,diffuseColor:[.5,.5,.5,1],vViewPosition:[dist*look,above,dist*Math.sqrt(1-look*look)],viewMatrix:toValue(new THREE.Matrix4()),WAVERLEY_W39_STRIP_DAY:dayLevel};
  code({vars:vars as never});return (vars.diffuseColor as number[])[0]!/.5;};
 const gut=run(P.phase+.1),ridge=run(P.phase+P.pitch/2-.1);
 assert.ok(ridge/gut>1.6&&gut<.5&&ridge>1,`far gutter ${gut.toFixed(3)}, ridge ${ridge.toFixed(3)}`);
 assert.equal(run(P.phase+.1,{dist:G.far[0]-1}),1,'the near rows');
 assert.equal(run(P.phase+.1,{n:[0,0,1]}),1,'faces along z: the gable wall\'s coping rail and relief');
 assert.equal(run(P.phase+.1,{look:-.5}),1,'looking east');
 assert.equal(run(P.phase+.1,{dayLevel:0}),1,'night');
 assert.equal(run(P.phase+.1,{dist:G.farEnd[1]+1}),1,'wv-overview\'s distance');
 assert.equal(run(P.phase+.1,{above:-6}),1,'seen from under the roof\'s height (wv-north-bridge-side)');
});
