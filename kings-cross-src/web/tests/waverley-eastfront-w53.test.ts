// Wave 53 Balmoral weathering by bay, the east front's tone (waverley-eastfront-w53.ts; F6, F1; frontage baselines b772c898: the east
// front "one flat shaded warm grey", a mauve-grey cast; the Mound faces' weathering "too even", R-wv2-b's patches across whole bays):
// by day whole-bay patches on the walls above the shops, the street fronts' walls darker and browner, the paint's projections under the
// cornice paler; gables above the cornice, the shops' storey, roofs, the night and the tower untouched.
import assert from 'node:assert/strict';
import test,{after} from 'node:test';
import * as THREE from 'three';
import {BALMORAL_LEVELS as L} from '../src/waverley-frontage-balmoral.ts';
import {EASTFRONT_W53 as E,STONE_LUMA,eastFrontW53,patchW53} from '../src/waverley-eastfront-w53.ts';
import {buildWaverleyScene} from '../src/waverley-scene.ts';
import {createWaverleyGlow} from '../src/waverley-night.ts';
import {lightWaverleyNight} from '../src/station-weather.ts';
import {DERIVATIVES,Glsl,Mat,type Value} from './glsl.ts';

const P=10,C=L.cornice,B=L.bay,TAG='balmoral-eastfront-53';
const strip=(s:string)=>s.split(`// ${TAG}-begin`)[1]!.split(`// ${TAG}-end`)[0]!.replace(/^\s*#.*$/gm,'').replaceAll('hemisphereLights[0].skyColor','sky');
const I4=new Mat(4,[1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1]);
const facade=(gate='1.0')=>strip(eastFrontW53(gate,P,C,TAG,B)),paint=strip(eastFrontW53('1.0',P,C,TAG));
const luma=(c:readonly number[])=>.2126*c[0]!+.7152*c[1]!+.0722*c[2]!;
const run=(u:number,h:number,n:number[],c:number[]=[.4,.4,.4],o:{sky?:number;gate?:string;px?:number;code?:string;tex?:number}={})=>{
 const s=o.sky??.7;DERIVATIVES.width=o.px??.1;
 const vars:Record<string,Value>={diffuseColor:[...c,1],vNormal:n,viewMatrix:I4,vMapUv:[u/B,.5],cameraPosition:[0,P+h,0],vViewPosition:[0,0,0],sky:[s,s,s],sampledDiffuseColor:[...[1,1,1].map(()=>STONE_LUMA*(o.tex??1)),1]};
 try{new Glsl('').run(o.code??facade(o.gate),{vars});}finally{DERIVATIVES.width=.002;}return (vars.diffuseColor as number[]).slice(0,3);};
const SOUTH=[0,0,1],WEST=[-1,0,0],NORTH=[0,0,-1],EAST=[1,0,0];

const scene=buildWaverleyScene({lighting:false}),undo=lightWaverleyNight(scene.group,.6),glow=createWaverleyGlow(scene.group);
after(()=>{glow.dispose();undo();scene.dispose();});
const source=(name:string,level:number)=>{glow.setLevel(level);const m=(scene.group.getObjectByName(name) as THREE.Mesh).material as THREE.Material;
 const sh={vertexShader:THREE.ShaderLib.lambert.vertexShader,fragmentShader:THREE.ShaderLib.lambert.fragmentShader,uniforms:{}};
 m.onBeforeCompile(sh as never,undefined as never);return sh.fragmentShader;};

test('wave 53 F6: whole-bay patches - one level across a bay\'s middle, about a third of the bays dark, bands of two storeys, soft at bay edges',()=>{
 let dark=0,light=0,n=0,flat=0;
 for(let b=0;b<60;b++){const lv=[.3,.5,.7].map(t=>patchW53((b+t)*B,14.6,B));
  if(Math.abs(lv[0]!-lv[2]!)<1e-9&&Math.abs(lv[1]!-lv[0]!)<1e-9)flat++;
  if(lv[1]!>.9)dark++;else if(lv[1]!<.1)light++;n++;}
 assert.equal(n,60);
 assert.ok(flat>=50,`one level across a bay's middle: ${flat} of 60`);
 assert.ok(dark>=10&&dark<=30&&light>=20,`dark bays ${dark}, light ${light}`);
 // bands span two storeys: in each bay the level changes up the wall at most every other storey line
 let changes=0;for(let b=0;b<60;b++){const v=E.bands.map(h=>patchW53((b+.5)*B,h+.5,B));for(let i=1;i<v.length;i++)if(Math.abs(v[i]!-v[i-1]!)>1e-9)changes++;}
 assert.ok(changes>20&&changes<=60*3,`the bands step: ${changes}`);
 // soft across a bay edge: under 0.06 per centimetre at 0.1 and at 0.33 m a pixel
 for(const px of [.1,.33]){let jump=0;for(let u=0;u<120;u+=.01)jump=Math.max(jump,Math.abs(patchW53(u+.01,14.6,B,px)-patchW53(u,14.6,B,px)));
  assert.ok(jump<.06,`soft at ${px} m/px: ${jump.toFixed(3)} per cm`);}
});

test('wave 53 F6 (pass 4): the GLSL patches match the twin, on the Mound faces warm (blue most), heavier toward the cornice, never a slab',()=>{
 const honey=[.36,.26,.17],M=E.mound,rise=M.rise[0]+(M.rise[1]-M.rise[0])*14.6/C;let darker=0;
 for(let u=.3;u<120;u+=1.37){const lv=patchW53(u,14.6,B,.1,M.lo,M.hi),g=run(u,14.6,SOUTH,honey),w=run(u,14.6,WEST,honey);
  const t=honey.map((v,i)=>v*Math.max(1-M.k*rise*lv,.001)**E.warm[i]!);
  for(const c of [g,w])assert.ok(c.every((v,i)=>Math.abs(v-t[i]!)<1e-6),`u ${u}: ${c} against ${t}`);
  if(lv>.9){darker++;assert.ok(g[2]!/honey[2]!<g[0]!/honey[0]!,'blue down most');assert.ok(luma(g)>.4*luma(honey),'a patch, not a black slab (linear .4, display ~.66)');}}
 assert.ok(darker>=8,`dark bays met: ${darker}`);
 // bay-to-bay steps of 15-20% (the p1 score, R-wv2-b): neighbouring bays' mid-storey display values differ by at least 15% somewhere often
 const disp=(v:number)=>v**(1/2.2);let big=0;
 for(let b=0;b<60;b++){const a=luma(run((b+.5)*B,14.6,SOUTH,honey)),n=luma(run((b+1.5)*B,14.6,SOUTH,honey));if(Math.abs(disp(a)/disp(n)-1)>.15)big++;}
 assert.ok(big>=10,`bay-to-bay steps over 15%: ${big} of 60`);
 // heavier toward the cornice
 let lo=0,hi=0,both=0;for(let b=0;b<200;b++){const u=(b+.5)*B;if(patchW53(u,6,B,.1,M.lo,M.hi)<.95||patchW53(u,23,B,.1,M.lo,M.hi)<.95)continue;both++;lo+=luma(run(u,6,SOUTH,honey));hi+=luma(run(u,23,SOUTH,honey));}
 assert.ok(both>=3&&hi<.85*lo,`a dark bay darker under the cornice than low down: ${(hi/both).toFixed(4)} against ${(lo/both).toFixed(4)} (${both} bays)`);
});

test('wave 53 F6 (pass 4): the tile\'s dressings keep their tone through a patch and stand paler; the walling\'s texel is not a dressing',()=>{
 const st=[.06,.055,.05],ho=[.36,.26,.17];let n=0;
 for(let u=.3;u<120;u+=1.37){const lv=patchW53(u,12,B);if(lv<.95)continue;n++;
  // a street-front patch: the wall falls, the dressing (LIGHT, 1.38 x the walling) keeps 3/4 of its tone and is lifted
  const wall=luma(run(u,12,NORTH,st)),dress=luma(run(u,12,NORTH,st,{tex:1.38}));
  assert.ok(wall<.8*luma(st),`the wall in the patch: x${(wall/luma(st)).toFixed(3)}`);
  assert.ok(dress>1.15*luma(st),`the dressing stands pale: x${(dress/luma(st)).toFixed(3)}`);
  const mw=luma(run(u,12,SOUTH,ho)),md=luma(run(u,12,SOUTH,ho,{tex:1.38}));
  assert.ok(md>1.2*mw,`Mound dressing over its wall: ${(md/mw).toFixed(3)}`);}
 assert.ok(n>=8,`dark bays met: ${n}`);
 assert.deepEqual(run(3,12,NORTH,st,{tex:1.05}),run(3,12,NORTH,st),'walling texels (block tone +-6%) are no dressing');
});

test('wave 53 F6 (s2): the street fronts\' walls darker and a browner soot; red over blue up against W52\'s neutral grey-brown',()=>{
 const w52=[.0622,.0545,.0442];// W52's street tint on a mid wall (linear)
 for(const n of [NORTH,EAST]){let any=0;
  for(let u=.3;u<80;u+=1.1){const c=run(u,12,n,w52),lv=patchW53(u,12,B);// walling texel: no dressing
   const k=1+E.patch.kStreet*(E.patch.mean-lv);
   assert.ok(Math.abs(luma(c)/luma(w52)-k)<5e-4,`luma x${(luma(c)/luma(w52)).toFixed(4)} against x${k.toFixed(4)}`);
   assert.ok(c[0]!/c[2]!>1.1*w52[0]!/w52[2]!,`browner: R/B ${(c[0]!/c[2]!).toFixed(3)} against ${(w52[0]!/w52[2]!).toFixed(3)}`);any++;}
  assert.ok(any>50);
  assert.deepEqual(run(3,2,n,w52),w52,'the shops\' storey untouched');
  assert.deepEqual(run(3,C+1,n,w52),w52,'nothing over the cornice');}
});

test('wave 53 F6: the paint\'s projections under the cornice paler (the street fronts most); gables over the cornice and the shops untouched',()=>{
 const c=[.2,.18,.15],p=(h:number,n:number[])=>run(0,h,n,c,{code:paint});
 for(const n of [NORTH,EAST]){const s=p(12,n);assert.ok(Math.abs(luma(s)/luma(c)-E.lift.street)<5e-4,'street projections lifted');assert.ok(s[0]!/s[2]!>1.15*c[0]!/c[2]!,'and browner');}
 for(const n of [SOUTH,WEST])assert.ok(Math.abs(luma(p(12,n))/luma(c)-E.lift.mound)<1e-6,'Mound projections lifted a little');
 assert.ok(E.lift.street>E.lift.mound&&E.lift.mound>1);
 for(const n of [NORTH,EAST,SOUTH,WEST]){assert.deepEqual(p(C+2,n),c,'a gable or dormer face over the cornice');assert.deepEqual(p(2,n),c,'the shops\' storey');}
});

test('wave 53: roofs, the night, the gate off untouched',()=>{
 const same=(c:number[])=>c.every(v=>Math.abs(v-.4)<1e-9);let hit=0;
 for(const code of [facade(),paint]){
  assert.ok(same(run(3,12,[0,1,0],undefined,{code})),'a roof face');assert.ok(same(run(3,12,[0,.6,.8],undefined,{code})),'a mansard slope');
  assert.ok(same(run(3,12,NORTH,undefined,{sky:.1,code})),'by night');}
 assert.ok(same(run(3,12,NORTH,undefined,{gate:'0.0'})),'off the hotel\'s stone');
 for(let u=.5;u<40;u+=.5)if(!same(run(u,12,NORTH)))hit++;assert.ok(hit>60,`the street front is toned: ${hit}`);
});

test('wave 53: the day facade and paint programs carry the block once, after W52; the night programs and the tower none of it',()=>{
 const day=source('waverley-balmoral-facade',0),night=source('waverley-balmoral-facade',1);
 assert.equal(day.split(`// ${TAG}-begin`).length,2);
 assert.ok(day.indexOf(`// ${TAG}-begin`)>day.indexOf('// balmoral-tone-52-end'),'after W52');
 assert.ok(day.split(`// ${TAG}-begin`)[1]!.split(`// ${TAG}-end`)[0]!.includes('vMapUv.x'),'the facade keyed to its own bays');
 assert.ok(!night.includes('eastfront-53'),'the night facade keeps its bytes');
 const pd=source('waverley-frontage-structure',0),pn=source('waverley-frontage-structure',1);
 assert.equal(pd.split('// balmoral-paint-eastfront-53-begin').length,2);
 assert.ok(pd.indexOf('// balmoral-paint-eastfront-53-begin')>pd.indexOf('// balmoral-paint-tone-52-end'),'after W52');
 const pb=pd.split('// balmoral-paint-eastfront-53-begin')[1]!.split('-end')[0]!;
 assert.ok(pb.includes('*(step(vPaintStone.x,-0.5)*(1.0-step(1.5,vPaintStone.y)));')&&!pb.includes('vMapUv'),'the paint\'s hotel stone only');
 assert.ok(!pn.includes('eastfront-53'),'the night paint keeps its bytes');
 assert.ok(!source('waverley-balmoral-tower',0).includes('eastfront-53'),'the tower untouched');
});

test('wave 53 F6 (pass 6): the street walls a redder brown than their dressings; the Mound stain eased under the cornice; the lowest band\'s patches halved',()=>{
 const st=[.06,.055,.05],rb=(c:number[])=>c[0]!/c[2]!;
 const wall=run(3,12,NORTH,st),dress=run(3,12,NORTH,st,{tex:1.38});
 assert.ok(rb(wall)>1.15*rb(dress),`walls redder: R/B ${rb(wall).toFixed(3)} against the dressings' ${rb(dress).toFixed(3)}`);
 assert.ok(Math.abs(luma(wall)/luma(st)-(1+E.patch.kStreet*(E.patch.mean-patchW53(3,12,B))))<5e-4,'the redder tint keeps the luma');
 // the darkest Mound bay: its darkening just under the cornice eased against 2 m lower
 const honey=[.36,.26,.17],M=E.mound;let n=0;
 for(let b=0;b<200&&n<3;b++){const u=(b+.5)*B;if(patchW53(u,C-.3,B,.1,M.lo,M.hi)<.95||patchW53(u,C-2.6,B,.1,M.lo,M.hi)<.95)continue;n++;
  const top=luma(run(u,C-.3,SOUTH,honey)),below=luma(run(u,C-2.6,SOUTH,honey));
  assert.ok(top>1.2*below,`eased under the cornice: ${top.toFixed(4)} against ${below.toFixed(4)} 2.3 m lower`);}
 assert.ok(n>=1,'a dark bay at the cornice met');
 // the lowest band (4.3-7.6 m): the street patches at half strength
 let k=0;for(let u=.3;u<120;u+=1.37){const lv=patchW53(u,6,B);if(lv<.95)continue;k++;
  const dev=Math.abs(luma(run(u,6,NORTH,st))/luma(st)-1),full=E.patch.kStreet*Math.abs(E.patch.mean-lv);
  assert.ok(dev<.6*full&&dev>.3*full,`about half-strength low down: ${dev.toFixed(4)} against ${full.toFixed(4)} at full`);}
 assert.ok(k>=5,`dark bays low down: ${k}`);
});
