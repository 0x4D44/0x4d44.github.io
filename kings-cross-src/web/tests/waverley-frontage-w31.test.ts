// Wave 31 frontage (F6, F1; both frontage baselines 9f1ab05b; R-wv2-a2, R-wv2-b): the street fronts a red-brown sandstone in shade with
// each bay its own tone and soot under the frieze, a modillion row under the main cornice, the Mound's upper band greyer and lighter and its
// lower highlights held under cream. By day only.
import assert from 'node:assert/strict';
import test,{after} from 'node:test';
import * as THREE from 'three';
import {rgb} from '../src/materials.ts';
import {BALMORAL_COLOURS} from '../src/waverley-frontage-balmoral.ts';
import {WAVERLEY_REAR_COLUMN_NIGHT} from '../src/waverley-frontage-bridges.ts';
import {BALMORAL_W31,balmoralStone31} from '../src/waverley-frontage-tone.ts';
import {buildWaverleyScene} from '../src/waverley-scene.ts';
import {DERIVATIVES,Glsl,Mat,Sampler,type Value} from './glsl.ts';

const glsl=new Glsl('');
const block=(s:string,n:string)=>{const b=s.split(`// ${n}-begin`)[1]?.split(`// ${n}-end`)[0];assert.ok(b,n);return b.replace(/^\s*#.*$/gm,'');};
const luma=(c:readonly number[])=>.2126*c[0]!+.7152*c[1]!+.0722*c[2]!;
const stone=rgb(BALMORAL_COLOURS.stone),frieze=rgb(BALMORAL_COLOURS.frieze),cornice=rgb(BALMORAL_COLOURS.cornice),headShade=rgb(BALMORAL_COLOURS.headShade);
const dress={frieze,cornice,headShade};
const I4=()=>new Mat(4,[1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1]);
let built:ReturnType<typeof buildWaverleyScene>|undefined;
after(()=>built?.dispose());
const scene=()=>built??=buildWaverleyScene({lighting:false});
const shaderOf=(name:string,level=0)=>{const m=scene().group.getObjectByName(name) as THREE.Mesh;WAVERLEY_REAR_COLUMN_NIGHT.level.value=level;
 const s={vertexShader:THREE.ShaderLib.lambert.vertexShader,fragmentShader:THREE.ShaderLib.lambert.fragmentShader,uniforms:{} as Record<string,THREE.IUniform>};
 (m.material as THREE.Material).onBeforeCompile(s as never,undefined as never);WAVERLEY_REAR_COLUMN_NIGHT.level.value=0;return s.fragmentShader;};
const P=10,S=[0,0,-1],E=[1,0,0],W=[-1,0,0];
/** the chunk on one fragment at world [x, m over P, z] with normal n, colour col; `sky` the hemisphere's sky luma, `fw` fwidth, `u` the map's u */
const run=(facade:boolean,col:readonly number[],n:number[],at:[number,number,number],o:{sky?:number;fw?:number;u?:number;v?:readonly number[]}={})=>{DERIVATIVES.width=o.fw??.002;
 const s=o.sky??.7,cam=[at[0]-100*n[0]!,P+at[1],at[2]-100*n[2]!];
 const vars:Record<string,Value>={diffuseColor:[...col,1],vColor:[...(o.v??col)],map:new Sampler(col),vNormal:n,viewMatrix:I4(),cameraPosition:cam,vViewPosition:[cam[0]!-at[0],cam[1]!-(P+at[1]),cam[2]!-at[2]],sky:[s,s,s],vMapUv:[o.u??.2,.5]};
 try{glsl.run(block(balmoralStone31('1.0',P,facade,dress),'balmoral-stone-31').replaceAll('hemisphereLights[0].skyColor','sky'),{vars,fns:{texture2D:(m,_uv)=>[...((m as Sampler).data as number[])]}});}finally{DERIVATIVES.width=.002;}
 return (vars.diffuseColor as number[]).slice(0,3);};
const rb=(c:readonly number[])=>c[0]!-c[2]!;

test('wave 31 F6: the street fronts a red-brown sandstone at about their luma; the darkest bands are left',()=>{
 for(const facade of [true,false])for(const n of [S,E]){
  const c=run(facade,stone,n,[0,15,0],{u:.5});
  assert.ok(rb(c)/luma(c)>1.3*rb(stone)/luma(stone),`redder against blue (${(rb(c)/luma(c)).toFixed(3)} vs ${(rb(stone)/luma(stone)).toFixed(3)})`);
 }
 const c=run(false,stone,S,[0,15,0]);assert.ok(Math.abs(luma(c)/luma(stone)-1.06)<.05,`luma about held, 1.06 lighter (pass 2) (${(luma(c)/luma(stone)).toFixed(3)})`);
 const dark=stone.map(v=>v*.05);assert.ok(Math.abs(rb(run(false,dark,S,[0,15,0]))-rb(dark))<1e-4,'a near-black band not warmed');
 // not the Mound faces, not over the cornice's top
 assert.deepEqual(run(false,stone,W,[0,5,0]),stone);
 // pass 4 (the w31 p1 score: the east end's gables, dormer heads and stacks left grey-taupe over the red-brown body): the roofscape too
 for(const h of [28,33,36]){const c=run(false,stone,S,[0,h,0]);assert.ok(rb(c)/luma(c)>1.3*rb(stone)/luma(stone),`the roofscape at ${h} m red-brown`);}
 // the Mound's upper band about 10 lighter toward R-wv2-b's 133,119,106 (pass 4)
 {const up=run(false,stone,W,[0,30,0]);assert.ok(luma(up)>luma(stone)*1.25,`the Mound's upper band lifted (${(luma(up)/luma(stone)).toFixed(2)})`);}
});

test('wave 31 F6: each bay of the street fronts its own tone, one through the bay; soot under the frieze',()=>{
 const l=(u:number,h=8)=>luma(run(true,stone,S,[0,h,0],{u}));
 const bays=Array.from({length:12},(_,i)=>l(i+.5));
 for(let i=0;i<12;i++)assert.ok(Math.abs(l(i+.1)-l(i+.9))<1e-6,'one tone within a bay');
 const steps=bays.slice(1).map((v,i)=>Math.abs(v/bays[i]!-1));
 assert.ok(steps.reduce((s,v)=>s+v,0)/steps.length>.15,`adjacent bays part (mean ${(steps.reduce((s,v)=>s+v,0)/steps.length).toFixed(3)} linear)`);
 assert.ok(Math.max(...bays)/Math.min(...bays)<(1+BALMORAL_W31.bays.k)/(1-BALMORAL_W31.bays.k)+1e-6,'within the bound');
 // the two street fronts hashed apart
 assert.ok(Array.from({length:12},(_,i)=>Math.abs(luma(run(true,stone,E,[0,8,0],{u:i+.5}))-bays[i]!)).some(d=>d>.01),'the east end is not the north front');
 // the paint (bands, sills) takes no bay tone; the Mound faces neither
 assert.ok(Math.abs(luma(run(false,stone,S,[0,8,0],{u:3.5}))-luma(run(false,stone,S,[0,8,0],{u:4.5})))<1e-6);
 assert.ok(Math.abs(luma(run(true,stone,W,[0,8,0],{u:3.5}))-luma(run(true,stone,W,[0,8,0],{u:4.5})))<1e-6);
 for(let i=0;i<6;i++)assert.ok(l(i+.5,24.3)<l(i+.5,18)*(BALMORAL_W31.soot.dark+.02),'sooted under the frieze');
});

test('wave 31 F6: the Mound faces\' upper band greyer and lighter; their lower highlights held under cream',()=>{
 for(const facade of [true,false]){
  const up=run(facade,stone,W,[0,20,0]),low=run(facade,stone,W,[0,8,0]);
  assert.ok(rb(up)/luma(up)<.8*rb(stone)/luma(stone),'the upper soot greyer (lower R-B)');
  assert.ok(luma(up)>luma(stone)*1.04,'and lighter');
  assert.deepEqual(low,stone,'the plain stone under the knee kept');
  assert.deepEqual(run(facade,stone.map(v=>v*2.2),W,[0,8,0]),stone.map(v=>v*2.2),'a lifted stone under the knee kept');
  const pale=stone.map(v=>v*7),capped=run(facade,pale,W,[0,8,0]);
  assert.ok(luma(capped)<luma(pale)*.9&&luma(capped)>BALMORAL_W31.knee.at,`a lit splay held (${(luma(capped)/luma(pale)).toFixed(2)})`);
  assert.ok(luma(run(facade,pale,W,[0,20,0]))>luma(capped),'the knee only on the lower storeys');
 }
});

test('wave 31 F1: a modillion row under the main cornice on the street fronts, gone at distance',()=>{
 const fw=BALMORAL_W31.teeth.pitch/14,// a 14 px pitch, the east end's
  row=(c:readonly number[],h:number,o:{fw?:number;n?:number[]}={})=>Array.from({length:60},(_,i)=>luma(run(false,c,o.n??S,(o.n??S)===S?[i*.05,h,0]:[0,h,i*.05],{fw:o.fw??fw,v:c===stone?stone:frieze})));
 const h=(BALMORAL_W31.teeth.band[0]+BALMORAL_W31.teeth.band[1])/2,dark=frieze.map(v=>v*.6);
 for(const n of [S,E]){
  const r=row(dark,h,{n}),hi=Math.max(...r),lo=Math.min(...r);
  assert.ok(hi>luma(cornice)*.7&&lo<luma(dark)*1.3,`lit blocks over the frieze's shadow (${hi.toFixed(3)} / ${lo.toFixed(3)})`);
  const lit=r.filter(v=>v>(hi+lo)/2).length/r.length;assert.ok(lit>.3&&lit<.6,`about ${BALMORAL_W31.teeth.width} of the pitch lit (${lit.toFixed(2)})`);
 }
 // at distance (a pitch under 5 px) no blocks; not on the plain stone, not off the band, not on the Mound faces
 assert.ok(Math.max(...row(dark,h,{fw:BALMORAL_W31.teeth.pitch/5}))<luma(dark)*1.3,'none at distance');
 assert.ok(Math.max(...row(dark,h-.4))<luma(dark)*1.3&&Math.max(...row(dark,h+.4))<luma(dark)*1.3,'only on the band');
 {const m=row(dark,h,{n:W});assert.ok(Math.max(...m)-Math.min(...m)<1e-6,'not on the Mound (one tone along it; pass 4: its upper band\'s lift reaches the frieze)');}
 const st=row(stone,h);assert.ok(Math.max(...st)-Math.min(...st)<1e-6,'not on the plain stone');
 // and on the cornice's soffit, seen from below
 const so=row(dark,(BALMORAL_W31.teeth.soffit[0]+BALMORAL_W31.teeth.soffit[1])/2,{n:[0,-1,0]});
 assert.ok(Math.max(...so)>luma(cornice)*.7&&Math.min(...so)<luma(dark)*1.3,'blocks on the soffit');
});

test('wave 31 F6: the tower\'s street faces take the body\'s red-brown at every height, by day only',()=>{
 const sh=shaderOf('waverley-balmoral-tower');assert.ok(sh.includes('balmoral-tower-31-begin'),'tower day');
 assert.ok(!shaderOf('waverley-balmoral-tower',.5).includes('balmoral-tower-31-begin'),'tower night');
 const go=(n:number[],h:number,sky=.7)=>{const cam=[-100*n[0]!,P+h,-100*n[2]!],vars:Record<string,Value>={diffuseColor:[...stone,1],vNormal:n,viewMatrix:I4(),cameraPosition:cam,vViewPosition:[cam[0]!,0,cam[2]!],sky:[sky,sky,sky]};
  glsl.run(block(balmoralStone31('1.0',P,'tower',dress),'balmoral-tower-31').replaceAll('hemisphereLights[0].skyColor','sky'),{vars});return (vars.diffuseColor as number[]).slice(0,3);};
 const c=go(S,40);assert.ok(rb(c)/luma(c)>1.3*rb(stone)/luma(stone),'the shaft redder');
 assert.deepEqual(go(W,40),stone,'not the Mound faces');assert.deepEqual(go(S,40,.05),stone,'not by night');
});

test('wave 31 F6 pass 4b: the paint\'s tower stonework (the clock stage) takes the red-brown, not the body\'s other terms',()=>{
 const go=(n:number[],h:number,col=stone,v=col)=>{const cam=[-100*n[0]!,P+h,-100*n[2]!],vars:Record<string,Value>={diffuseColor:[...col,1],vColor:[...v],vNormal:n,viewMatrix:I4(),cameraPosition:cam,vViewPosition:[cam[0]!,0,cam[2]!],sky:[.7,.7,.7],vMapUv:[.5,.5]};
  DERIVATIVES.width=BALMORAL_W31.teeth.pitch/14;
  try{glsl.run(block(balmoralStone31('0.0',P,false,dress,'1.0'),'balmoral-stone-31').replaceAll('hemisphereLights[0].skyColor','sky'),{vars});}finally{DERIVATIVES.width=.002;}
  return (vars.diffuseColor as number[]).slice(0,3);};
 const c=go(S,45);assert.ok(rb(c)/luma(c)>1.3*rb(stone)/luma(stone),'the stage red-brown');
 assert.deepEqual(go(W,30),stone,'no Mound grey on the tower\'s stone');
 const go2=(x:number)=>{const n=S,h=24.8,dark=frieze.map(v=>v*.6),cam=[x,P+h,100],vars:Record<string,Value>={diffuseColor:[...dark,1],vColor:[...frieze],vNormal:n,viewMatrix:I4(),cameraPosition:cam,vViewPosition:[0,0,100],sky:[.7,.7,.7],vMapUv:[.5,.5]};
  DERIVATIVES.width=BALMORAL_W31.teeth.pitch/14;
  try{glsl.run(block(balmoralStone31('0.0',P,false,dress,'1.0'),'balmoral-stone-31').replaceAll('hemisphereLights[0].skyColor','sky'),{vars});}finally{DERIVATIVES.width=.002;}
  return luma((vars.diffuseColor as number[]).slice(0,3));};
 const r=Array.from({length:40},(_,i)=>go2(i*.05));assert.ok(Math.max(...r)<luma(cornice)*.5,'no modillions on the tower\'s stone');
 // the body's own stone with the default gate: unchanged by the new parameter
 assert.deepEqual(run(false,stone,W,[0,5,0]),stone);
});

test('wave 31: by night nothing; the facade and the paint carry it by day only, the night programs keep their bytes',()=>{
 for(const facade of [true,false])for(const c of [stone,frieze])for(const n of [S,W])assert.deepEqual(run(facade,c,n,[1.3,20,0],{sky:.05}),c,'the night kept');
 for(const name of ['waverley-balmoral-facade','waverley-frontage-structure']){
  assert.ok(shaderOf(name).includes('balmoral-stone-31-begin'),`${name} day`);
  assert.ok(!shaderOf(name,.5).includes('balmoral-stone-31-begin'),`${name} night`);
 }
});
