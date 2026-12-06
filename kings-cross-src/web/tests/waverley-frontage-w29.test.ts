// Wave 29 frontage (F6, F1, F2; both frontage baselines 47e0174d; R-wv2-b, R-wv2-a2): the Mound's pale dressings toned to the stone in
// R-wv2-b's warm hue, hard shadow bands under the cornice, balcony and sills, set-back bay strips, warm gables. By day only.
import assert from 'node:assert/strict';
import test,{after} from 'node:test';
import * as THREE from 'three';
import {rgb} from '../src/materials.ts';
import {BALMORAL_COLOURS,BALMORAL_LEVELS} from '../src/waverley-frontage-balmoral.ts';
import {WAVERLEY_REAR_COLUMN_NIGHT} from '../src/waverley-frontage-bridges.ts';
import {BALMORAL_W28,BALMORAL_W29,balmoralStone29} from '../src/waverley-frontage-tone.ts';
import {buildWaverleyScene} from '../src/waverley-scene.ts';
import {DERIVATIVES,Glsl,Mat,Sampler,type Value} from './glsl.ts';

const glsl=new Glsl('');
const block=(s:string,n:string)=>{const b=s.split(`// ${n}-begin`)[1]?.split(`// ${n}-end`)[0];assert.ok(b,n);return b.replace(/^\s*#.*$/gm,'');};
const luma=(c:readonly number[])=>.2126*c[0]!+.7152*c[1]!+.0722*c[2]!;
const stone=rgb(BALMORAL_COLOURS.stone),pale=rgb(0xd6ccb8),SL=luma(stone);
const I4=()=>new Mat(4,[1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1]);
let built:ReturnType<typeof buildWaverleyScene>|undefined;
after(()=>built?.dispose());
const shaderOf=(name:string,level=0)=>{built??=buildWaverleyScene({lighting:false});WAVERLEY_REAR_COLUMN_NIGHT.level.value=level;const m=built.group.getObjectByName(name) as THREE.Mesh;
 const s={vertexShader:THREE.ShaderLib.lambert.vertexShader,fragmentShader:THREE.ShaderLib.lambert.fragmentShader,uniforms:{} as Record<string,THREE.IUniform>};
 (m.material as THREE.Material).onBeforeCompile(s as never,undefined as never);WAVERLEY_REAR_COLUMN_NIGHT.level.value=0;return s.fragmentShader;};
const P=10,FAC={cornice:BALMORAL_LEVELS.cornice,bay:BALMORAL_LEVELS.bay,group:BALMORAL_W28.bays.group};
const W=[-1,0,0],S=[0,0,-1],DOWN=[0,-1,0];
/** the chunk on one fragment: `col` its colour (and the texel or vertex colour), normal n, at [along, m over P, across]; the eye `eye`
 *  m west (+) of it, or east (-) */
const run=(facade:boolean,col:readonly number[],n:number[],at:[number,number,number],o:{sky?:number;fw?:number;u?:number;eye?:number}={})=>{DERIVATIVES.width=o.fw??.002;
 const s=o.sky??.7,cam=[at[0]-(o.eye??100),P+at[1],at[2]];
 const vars:Record<string,Value>={diffuseColor:[...col,1],vColor:[...col],map:new Sampler(col),vNormal:n,viewMatrix:I4(),cameraPosition:cam,vViewPosition:[cam[0]!-at[0],cam[1]!-(P+at[1]),cam[2]!-at[2]],sky:[s,s,s],vMapUv:[o.u??.2,.5]};
 try{glsl.run(block(balmoralStone29('1.0',P,SL,facade?FAC:false),'balmoral-stone-29').replaceAll('hemisphereLights[0].skyColor','sky'),{vars,fns:{texture2D:(m,_uv)=>[...((m as Sampler).data as number[])]}});}finally{DERIVATIVES.width=.002;}
 return (vars.diffuseColor as number[]).slice(0,3);};

test('wave 29 F6: by day the Mound faces\' pale dressings come down to the stone\'s luma in R-wv2-b\'s warm hue; the stone keeps its value',()=>{
 // main 47e0174d: Mound x 40-520 y 230-330 MEASURED p90 (207,196,174), G/R 0.95; R-wv2-b p75 (186,159,140), G/R 0.85
 for(const facade of [true,false]){
  const p=run(facade,pale,W,[3,14,0],{u:.5});
  assert.ok(luma(p)<=SL*BALMORAL_W29.pale.knee*1.001,`the dressing ${(luma(p)/SL).toFixed(3)} of the stone`);
  assert.ok(p[1]!/p[0]!<pale[1]!/pale[0]!-.05,'warmer than the dressing\'s own hue');assert.ok(p[2]!/p[0]!<pale[2]!/pale[0]!-.05,'less blue');
  const st=run(facade,stone,W,[3,14,0],{u:.5});
  // pass 6 (the p1 HOLD score: the mid-tones rose, p50 hue about 23 deg against the photo's 31): the stone takes the milder `mid` ratio
  const mid=BALMORAL_W29.pale.mid;assert.ok(st.every((v,i)=>Math.abs(v/stone[i]!-mid[i]!)<1e-6),'the stone takes the mid-tone ratio');
  assert.ok(st[1]!/st[0]!>.93*stone[1]!/stone[0]!,'the stone no redder than 7% in G/R');
  if(facade)assert.ok(luma(run(facade,pale,S,[3,14,0],{u:.5,eye:-100}))>luma(pale)*.95,'the street fronts\' dressings keep their value in the facade');
  assert.deepEqual(run(facade,pale,W,[3,14,0],{u:.5,sky:.05}),pale,'the night kept');
 }
 // the gables over the cornice keep wave 28's value in the paint (the knee only under the cornice)
 assert.ok(luma(run(false,pale,W,[3,27.5,0]))>luma(pale)*.95,'the gables\' value kept');
});

test('wave 29 F6: the Mound\'s gables and stacks warmed at about their value',()=>{
 const g=run(false,stone,W,[3,28,0]),f=run(false,stone,[0,0,1],[3,28,0]);
 for(const c of [g,f]){assert.ok(Math.abs(luma(c)/luma(stone)-1)<.06,`value ${(luma(c)/luma(stone)).toFixed(3)}`);assert.ok(c[2]!/c[0]!<.95*stone[2]!/stone[0]!,'warmer');}
 assert.deepEqual(run(false,stone,S,[3,28,0],{eye:-100}),stone,'the street fronts\' gables untouched');
});

test('wave 29 F1/F6: hard bands a few pixels deep under the cornice, balcony course and sills; a set-back strip at each group\'s edge',()=>{
 const B=BALMORAL_W29,fw=.12;
 const at=(h:number,n=S,u=.2)=>luma(run(true,stone,n,[3,h,0],{fw,u,eye:-100}));
 const flat=at(14.5);
 for(const [y,px,m] of [[BALMORAL_LEVELS.cornice,B.cornice.px,B.cornice.m],[B.balcony.at,B.balcony.px,B.balcony.m],...B.sills.map(y=>[y,B.sill.px,B.sill.m] as const)] as [number,number,readonly number[]][]){
  const depth=Math.min(Math.max(px*fw,m[0]!),m[1]!);
  assert.ok(at(y-.5*depth)<flat*.7,`a band under ${y} m`);
  {const c=run(true,stone,S,[3,y-.5*depth,0],{fw,u:.2,eye:-100});assert.ok(c[2]!/c[0]!<stone[2]!/stone[0]!,`the band under ${y} m a warm brown, not grey`);}
  assert.ok(Math.abs(at(y-depth-.05)/flat-1)<.01||y-depth-.05<0||B.sills.some(s=>Math.abs(s-(y-depth-.05))<.5),`its foot hard at ${y} m`);
 }
 // the set-back strip: on a set-back group's first bay edge, not on a forward group's
 const g=FAC.group*FAC.bay,u0=FAC.group;// u in bays: group 1 is set back
 const strip=(u:number,f=fw)=>luma(run(true,stone,W,[3,14.5,0],{fw:f,u}));
 assert.ok(strip(u0+.01)<strip(u0+.5)*.7,'a strip at the set-back group\'s edge');
 assert.ok(Math.abs(strip(.01)/strip(.5)-1)<.01,'none at a forward group\'s');
 assert.ok(Math.abs(strip(u0+.01,B.step.far+.1)/strip(u0+.5,B.step.far+.1)-1)<.01,`none far off (${g} m groups)`);
});

test('wave 29: the facade and the paint carry it by day only; the night programs keep their bytes',()=>{
 for(const name of ['waverley-balmoral-facade','waverley-frontage-structure']){
  assert.ok(shaderOf(name).includes('balmoral-stone-29-begin'),`${name} day`);
  assert.ok(!shaderOf(name,.5).includes('balmoral-stone-29-begin'),`${name} night`);
 }
});

test('wave 29 pass 3 F6: by day the street fronts\' pale dressings in the paint blackened up to the cornice; the stone and the Mound kept',()=>{
 const C=BALMORAL_W29.courses,east=(col:readonly number[],h=14,sky=.7)=>run(false,col,S,[3,h,0],{eye:-100,sky});
 assert.ok(Math.abs(luma(east(pale))/luma(pale)-C.tone)<.01,'a course blackened');
 assert.deepEqual(east(stone),stone,'the walling kept');
 assert.deepEqual(east(pale,C.top+.5),pale,'none over the cornice');
 assert.deepEqual(east(pale,14,.05),pale,'none at night');
 // pass 6: on the Mound faces the paint's pale courses take the knee and the warm shadow brown (`course`), not the street's 0.5
 const m=run(false,pale,W,[3,14,0]),c=BALMORAL_W29.pale.course;assert.ok(Math.abs(luma(m)/(SL*BALMORAL_W29.pale.knee*luma(c))-1)<.1,'the Mound\'s courses a warm brown');
 assert.ok(m[2]!/m[0]!<.8*pale[2]!/pale[0]!,'brown, not mauve');
});
