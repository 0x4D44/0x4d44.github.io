// Wave 32 frontage (F6, F1; both frontage baselines 8c4c42f5 and the w31 p2 landing score; R-wv2-a2, R-wv2-a, R-wv2-b): the street fronts'
// shade a greyer pink-brown in coursed blocks with soot under each course, the Mound faces one hue below and above the top storey's course
// with the top band darker and the gables evenly sooted, the bows' slate cones modelled, the diagonal corner facets toned to the lit
// bows, and the volutes wound as scrolls. By day only.
import assert from 'node:assert/strict';
import test,{after} from 'node:test';
import * as THREE from 'three';
import {rgb} from '../src/materials.ts';
import {BALMORAL_BOW_SLATE,BALMORAL_COLOURS,GABLE_SCROLL_W27,VOLUTE_W30,VOLUTE_W32} from '../src/waverley-frontage-balmoral.ts';
import {WAVERLEY_REAR_COLUMN_NIGHT} from '../src/waverley-frontage-bridges.ts';
import {BALMORAL_W28,BALMORAL_W32,balmoralStone32} from '../src/waverley-frontage-tone.ts';
import {buildWaverleyScene} from '../src/waverley-scene.ts';
import {DERIVATIVES,Glsl,Mat,type Value} from './glsl.ts';

const glsl=new Glsl('');
const block=(s:string,n:string)=>{const b=s.split(`// ${n}-begin`)[1]?.split(`// ${n}-end`)[0];assert.ok(b,n);return b.replace(/^\s*#.*$/gm,'');};
const luma=(c:readonly number[])=>.2126*c[0]!+.7152*c[1]!+.0722*c[2]!;
const stone=rgb(BALMORAL_COLOURS.stone),bowSlate=rgb(BALMORAL_BOW_SLATE.colour),paint={stone,bowSlate};
const I4=()=>new Mat(4,[1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1]);
let built:ReturnType<typeof buildWaverleyScene>|undefined;
after(()=>built?.dispose());
const scene=()=>built??=buildWaverleyScene({lighting:false});
const shaderOf=(name:string,level=0)=>{const m=scene().group.getObjectByName(name) as THREE.Mesh;WAVERLEY_REAR_COLUMN_NIGHT.level.value=level;
 const s={vertexShader:THREE.ShaderLib.lambert.vertexShader,fragmentShader:THREE.ShaderLib.lambert.fragmentShader,uniforms:{} as Record<string,THREE.IUniform>};
 (m.material as THREE.Material).onBeforeCompile(s as never,undefined as never);WAVERLEY_REAR_COLUMN_NIGHT.level.value=0;return s.fragmentShader;};
const P=10,S=[0,0,-1],E=[1,0,0],W=[-1,0,0],NW=[-Math.SQRT1_2,0,-Math.SQRT1_2];
/** the chunk on one fragment at world [x, m over P, z] with normal n, albedo col (vertex colour v); `sky` the hemisphere's sky luma, `fw` fwidth */
const run=(kind:'facade'|'paint'|'tower',col:readonly number[],n:readonly number[],at:[number,number,number],o:{sky?:number;fw?:number;v?:readonly number[]}={})=>{DERIVATIVES.width=o.fw??.002;
 const s=o.sky??.7,cam=[at[0]-100*n[0]!,P+at[1]-100*n[1]!,at[2]-100*n[2]!];
 const vars:Record<string,Value>={diffuseColor:[...col,1],vColor:[...(o.v??col)],vNormal:[...n],viewMatrix:I4(),cameraPosition:cam,vViewPosition:[cam[0]!-at[0],cam[1]!-(P+at[1]),cam[2]!-at[2]],sky:[s,s,s]};
 try{glsl.run(block(balmoralStone32('1.0',P,kind,kind==='paint'?paint:undefined),'balmoral-stone-32').replaceAll('hemisphereLights[0].skyColor','sky'),{vars});}finally{DERIVATIVES.width=.002;}
 return (vars.diffuseColor as number[]).slice(0,3);};
const srgb=(c:readonly number[])=>c.map(v=>255*Math.pow(Math.max(v,0),1/2.2));
const hsv=(c:readonly number[])=>{const [r,g,b]=srgb(c) as [number,number,number],mx=Math.max(r,g,b),mn=Math.min(r,g,b),d=mx-mn;
 const h=d===0?0:mx===r?60*(((g-b)/d+6)%6):mx===g?60*((b-r)/d+2):60*((r-g)/d+4);return {h,s:mx?d/mx:0};};
/** the east end's shade's hue, MEASURED 44,34,25 sRGB, as a linear albedo of the stone's luma (the shade is the sky's light on it) */
const sepia=(()=>{const c=[44,34,25].map(v=>Math.pow(v/255,2.2));return c.map(v=>v*luma(stone)/luma(c));})();

test('wave 32 F6: the street fronts\' shade a greyer pink-brown at its own luma; the darkest bands and the Mound faces left',()=>{
 for(const kind of ['facade','paint','tower'] as const)for(const n of [S,E]){
  const c=run(kind,sepia,n,[0,15,0],{v:kind==='paint'?stone:sepia,fw:10}),a=hsv(sepia),b=hsv(c);
  assert.ok(Math.abs(luma(c)/luma(sepia)-1)<.01,`${kind} luma held (${(luma(c)/luma(sepia)).toFixed(3)})`);
  assert.ok(b.s<a.s-.06&&b.s>.2,`${kind} greyer (saturation ${a.s.toFixed(2)} to ${b.s.toFixed(2)})`);
  assert.ok(b.h<a.h-5&&b.h>15&&b.h<25,`${kind} pinker (hue ${a.h.toFixed(1)} to ${b.h.toFixed(1)})`);
 }
 const dark=sepia.map(v=>v*.03);assert.deepEqual(run('facade',dark,S,[0,15,0],{fw:10}),dark,'a near-black band not tinted');
 assert.ok(hsv(run('paint',sepia,S,[0,15,0],{v:rgb(BALMORAL_COLOURS.cornice)})).s>hsv(sepia).s-.01,'the paint\'s dressings not tinted');
});

test('wave 32 F6: the street fronts\' walling in coursed blocks, one tone within a block, none far off and none on the Mound',()=>{
 /* re-pinned (Waverley wave 47 soot, F1/F6 deliberately: the glsl harness's fwidth is the argument's own footprint, so fwidth(zCo) for a
    10 px course is 1/10; the old 1/(course*10) sampled a 6.2 px course, the size the 8095ac11 baselines name as blocky tiles; same assertions;
    was 1/(A.course*10)) */
 const A=BALMORAL_W32.ashlar,fw=1/10;// a 10 px course
 const l=(x:number,h:number,n=S,f=fw)=>luma(run('facade',stone,n,n===S?[x,h,0]:[0,h,x],{fw:f}));
 const blocks=Array.from({length:16},(_,i)=>l((i+.5)*A.block,(6.5)*A.course));
 assert.ok(Math.max(...blocks)/Math.min(...blocks)>1.15,'blocks part');
 assert.ok(Math.max(...blocks)/Math.min(...blocks)<(1+A.k)/(1-A.k)+1e-6,'within the bound');
 assert.ok(Math.abs(l(.3*A.block,6.2*A.course)-l(.7*A.block,6.8*A.course))<1e-9,'one tone within a block');
 const east=Array.from({length:16},(_,i)=>l((i+.5)*A.block,6.5*A.course,E));assert.ok(Math.max(...east)/Math.min(...east)>1.15,'the east end too');
 const far=Array.from({length:16},(_,i)=>l((i+.5)*A.block,6.5*A.course,S,1/(A.course*2)));assert.ok(Math.max(...far)-Math.min(...far)<1e-9,'far (a course under 3 px) none');
 const m=Array.from({length:16},(_,i)=>l((i+.5)*A.block,6.5*A.course,W));assert.ok(Math.max(...m)-Math.min(...m)<1e-9,'not on the Mound');
});

test('wave 32 F6/F1: soot under each course on the street fronts, gone a metre and a half down',()=>{
 const fw=10;// no blocks (far), so only the soot moves
 const l=(h:number,n=S)=>luma(run('facade',stone,n,[0,h,0],{fw}));
 for(const y of BALMORAL_W32.soot.under){
  assert.ok(l(y-.05)<l(y-1.45)*(BALMORAL_W32.soot.dark+.05),`dark under the course at ${y} m`);
  assert.ok(l(y-.5)<l(y-.05)*1.3&&l(y-.5)>l(y-.05),'softening downward');
 }
 assert.ok(Math.abs(l(BALMORAL_W32.soot.under[1]!-.05,W)-l(BALMORAL_W32.soot.under[1]!-1.45,W))<1e-9,'not on the Mound');
});

test('wave 32 F6: the Mound faces one hue below the top storey\'s course, its top band darker, the gables one even soot',()=>{
 const M=BALMORAL_W32.mound,cream=[.62,.55,.45],pink=[.66,.5,.36];
 for(const kind of ['facade','paint'] as const){
  const v=kind==='paint'?stone:undefined,ratio=(c:readonly number[])=>c.map(x=>x/luma(c));
  const a=ratio(run(kind,cream,W,[0,16,0],{v})),b=ratio(run(kind,pink,W,[0,8,0],{v}));
  assert.ok(a.every((x,i)=>Math.abs(x-b[i]!)<.05*(1-M.even)/0.2+.02),`${kind}: cream and pink stone near one hue (${a.map(x=>x.toFixed(2))} / ${b.map(x=>x.toFixed(2))})`);
  const lo=luma(run(kind,stone,W,[0,15,0],{v})),hi=luma(run(kind,stone,W,[0,22,0],{v}));
  assert.ok(hi<lo*(M.dark+.02),`${kind}: the top band darker (${(hi/lo).toFixed(3)})`);
  const up=run(kind,stone,W,[0,22,0],{v});assert.ok(up[2]!/up[0]!>run(kind,stone,W,[0,15,0],{v})[2]!/run(kind,stone,W,[0,15,0],{v})[0]!,`${kind}: the top band greyer`);
 }
 const g=(x:number)=>luma(run('paint',stone,W,[0,30,x],{v:stone}));assert.ok(Math.abs(g(0)-g(3.3))<1e-9,'the gables one tone along the wall');
 assert.ok(g(0)<luma(run('paint',stone,W,[0,24,0],{v:stone}))/M.dark*M.soot+1e-6,'and sooted');
 assert.ok(!BALMORAL_W28.streak.sources.some(y=>y>24),'no streaks hang from over the cornice');
 assert.deepEqual(run('facade',stone,S,[0,22,0],{fw:10}).map(v=>+v.toFixed(9)),run('facade',stone,S,[0,22,0],{fw:10}).map(v=>+v.toFixed(9)));
});

test('wave 32 F1: the bows\' slate cones graded up their rise and lighter turned east; the other slate left',()=>{
 const H=BALMORAL_W32.hump,cone=[0,.37,-.93];
 const at=(h:number,n=cone)=>luma(run('paint',bowSlate,n,[0,h,0],{v:bowSlate}));
 assert.ok(at(H.rise[1])>at(H.rise[0])*1.8,`lighter at the crown (${(at(H.rise[1])/at(H.rise[0])).toFixed(2)})`);
 assert.ok(at(27,[.5,.37,-.78])>at(27,[-.5,.37,-.78])*1.3,'lighter turned east');
 const slate=rgb(BALMORAL_COLOURS.slate);assert.deepEqual(run('paint',slate,cone,[0,27,0],{v:slate}),slate,'the mansard\'s slate left');
});

test('wave 32 defect: a diagonal corner facet off the Mound grey and to the lit bows\' tone; a plain street face left by it',()=>{
 for(const h of [10,20]){
  const c=run('facade',stone,NW,[0,h,0],{fw:10});
  assert.ok(luma(c)<luma(stone)*(BALMORAL_W32.corner.dark+.1),`the facet at ${h} m darker (${(luma(c)/luma(stone)).toFixed(2)})`);
 }
 const p=run('paint',stone,NW,[0,20,0],{v:stone});assert.ok(luma(p)<luma(stone)*(BALMORAL_W32.corner.dark+.1),'the paint\'s facet too');
 assert.ok(luma(run('facade',stone,S,[0,10,0],{fw:10}))>luma(stone)*.95,'a plain street face not darkened');
});

test('wave 32 F1: the volutes wind inward as scrolls, the eye inside the last turn',()=>{
 assert.ok(VOLUTE_W32.spiral>=.3&&VOLUTE_W32.spiral<.6,'the band winds in');
 const end=1-VOLUTE_W32.spiral,inner=end*(1-GABLE_SCROLL_W27.curl.band[3]!),eye=VOLUTE_W30.eye*VOLUTE_W32.eye;
 assert.ok(eye>inner&&eye<end,`the eye (${eye.toFixed(2)}) between the last turn's inner (${inner.toFixed(2)}) and outer (${end.toFixed(2)}) edges`);
 const g=(scene().group.getObjectByName('waverley-frontage-structure') as THREE.Mesh).geometry,c=g.getAttribute('color'),k=rgb(GABLE_SCROLL_W27.colour);
 let curls=0;for(let i=0;i<c.count;i++)if(Math.abs(c.getX(i)-k[0]!)<1e-4&&Math.abs(c.getY(i)-k[1]!)<1e-4&&Math.abs(c.getZ(i)-k[2]!)<1e-4)curls++;
 assert.ok(curls>0,'the curls drawn');
});

test('wave 32: by night nothing; the facade, the paint and the tower carry it by day only, the night programs keep their bytes',()=>{
 for(const kind of ['facade','paint','tower'] as const)for(const n of [S,W,NW])assert.deepEqual(run(kind,sepia,n,[1.3,20,0],{sky:.05,v:stone}),sepia,`${kind}: the night kept`);
 for(const name of ['waverley-balmoral-facade','waverley-frontage-structure','waverley-balmoral-tower']){
  assert.ok(shaderOf(name).includes('balmoral-stone-32-begin'),`${name} day`);
  assert.ok(!shaderOf(name,.5).includes('balmoral-stone-32-begin'),`${name} night`);
 }
});
