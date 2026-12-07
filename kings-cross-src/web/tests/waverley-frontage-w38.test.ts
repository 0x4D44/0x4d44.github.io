// Wave 38 frontage (F6, F1; both frontage baselines 37a7706a; R-wv2-a2, R-wv2-b): by day the street fronts the Mound's sandstone in hue
// and saturation and the clock stage no paler than the body; after dark the clock stage and shaft graded floods under clipping, the
// mansard and stacks off the sky, the shopfronts lit with interiors.
import assert from 'node:assert/strict';
import test,{after} from 'node:test';
import * as THREE from 'three';
import {rgb} from '../src/materials.ts';
import {BALMORAL_COLOURS,BALMORAL_LEVELS} from '../src/waverley-frontage-balmoral.ts';
import {WAVERLEY_REAR_COLUMN_NIGHT} from '../src/waverley-frontage-bridges.ts';
import {BALMORAL_NIGHT_38 as N,BALMORAL_W38 as B,balmoralNight38,balmoralStone38,shopInterior38} from '../src/waverley-frontage-w38.ts';
import {lightWaverleyNight} from '../src/station-weather.ts';
import {createWaverleyGlow} from '../src/waverley-night.ts';
import {buildWaverleyScene} from '../src/waverley-scene.ts';
import {DERIVATIVES,Glsl,Mat,type Value} from './glsl.ts';

const built=buildWaverleyScene({lighting:false});after(()=>built.dispose());
const frontage=built.group.getObjectByName('waverley-frontage')!.userData.frontage,P=frontage.P as number;
const tower=[55,-126];// a point inside the tower's plan (as waverley-balmoral-w4's shaft probe)
const luma=(c:readonly number[])=>.2126*c[0]!+.7152*c[1]!+.0722*c[2]!;
const sRGB=(c:readonly number[])=>c.map(v=>Math.pow(Math.max(v,0),1/2.2));
const hue=(c:readonly number[])=>{const [r,g,b]=sRGB(c) as [number,number,number];return 60*((g-b)/(r-b));};
const sat=(c:readonly number[])=>{const s=sRGB(c);return (Math.max(...s)-Math.min(...s))/Math.max(...s);};
const strip=(t:string,tag:string)=>t.split(`// ${tag}-begin`)[1]!.split(`// ${tag}-end`)[0]!.replace(/^\s*#.*$/gm,'');

const day=(kind:'paint'|'facade'|'tower',albedo:readonly number[],n:readonly number[],at:readonly number[],sky=.7)=>{DERIVATIVES.width=.002;
 const vars:Record<string,Value>={diffuseColor:[...albedo,1],vNormal:[...n],viewMatrix:new Mat(4,[1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1]),cameraPosition:[...at],vViewPosition:[0,0,0],sky:[sky,sky,sky]};
 new Glsl('').run(strip(balmoralStone38('1.0',kind,{P,tower}),'balmoral-stone-38').replaceAll('hemisphereLights[0].skyColor','sky'),{vars});return (vars.diffuseColor as number[]).slice(0,3);};
const tan=[.16,.12,.085],far=[tower[0]!-60,P+12,tower[1]!-10];

test('wave 38 F6: the street fronts take the Mound\'s hue and saturation; the Mound\'s faces, glass, sashes and the night left',()=>{
 for(const kind of ['facade','paint','tower'] as const){
  for(const n of [[0,0,-1],[1,0,0]]){
   const c=day(kind,tan,n,far);
   assert.ok(hue(c)>hue(tan)+2.5&&hue(c)<hue(tan)+8,`${kind} ${n}: yellower by a few degrees (${hue(tan).toFixed(1)} -> ${hue(c).toFixed(1)})`);
   assert.ok(sat(c)>1.2*sat(tan),`${kind} ${n}: richer (${sat(tan).toFixed(3)} -> ${sat(c).toFixed(3)})`);
   assert.ok(Math.abs(luma(c)/luma(tan)-1.06)<.04,`${kind} ${n}: about its value`);
   for(const g of [[.02,.02,.02],[.8,.75,.66]])assert.deepEqual(day(kind,g,n,far),g,`${kind}: glass and sash ${g} kept`);
   assert.deepEqual(day(kind,tan,n,far,.05),tan,`${kind}: not at night`);
  }
  assert.deepEqual(day(kind,tan,[-1,0,0],far),tan,`${kind}: the Mound's west front left`);
 }
});

test('wave 38 F2/F6: the clock stage no paler than the body by day; the shaft and crown left',()=>{
 for(const kind of ['paint','tower'] as const){
  const at=(h:number)=>day(kind,tan,[-1,0,0],[tower[0]!+3,P+h,tower[1]!]);
  const s=at(45);
  assert.ok(luma(s)<.85*luma(tan),`${kind}: the stage darker (${(luma(s)/luma(tan)).toFixed(2)})`);
  assert.ok(sat(s)>sat(tan),`${kind}: and richer`);
  for(const h of [36,52])assert.deepEqual(at(h),tan,`${kind}: ${h} m left`);
  assert.deepEqual(day(kind,tan,[-1,0,0],[tower[0]!+30,P+45,tower[1]!]),tan,`${kind}: away from the tower left`);
 }
});

/** the night block on one fragment: the lit colour split as diffuse `d` and emission `e` (linear), at height h, in the tower zone or not */
const nightRun=(kind:'tower'|'paint',h:number,d:readonly number[],e:readonly number[],x:{zone?:number;level?:number;col?:readonly number[];stone?:number;uv?:readonly number[];up?:number;trimZone?:number}={})=>{
 const code=strip(balmoralNight38(kind,{height:'hH',zone:'hZone',colours:{slate:rgb(BALMORAL_COLOURS.slate),stone:rgb(BALMORAL_COLOURS.stone)},mansard:BALMORAL_LEVELS.mansard,cornice:BALMORAL_LEVELS.cornice}),'balmoral-night-38')
  .replaceAll('reflectedLight.directDiffuse','rD').replaceAll('reflectedLight.indirectDiffuse','rI');
 const vars:Record<string,Value>={hH:h,hZone:x.zone??1,rD:[...d],rI:[0,0,0],totalEmissiveRadiance:[...e],uStationLampLevel:x.level??1,trimZone:x.trimZone??1,trimHeight:h,
  vColor:[...x.col??[.3,.25,.2]],vPaintStone:[0,x.stone??0],vBalmoralTrimUv:[...x.uv??[.5,.5]],vStationLampNormal:[0,x.up??0,1]};
 new Glsl('').run(code,{vars});const t=vars.totalEmissiveRadiance as number[];return [0,1,2].map(i=>t[i]!+(vars.rD as number[])[i]!);};

test('wave 38 night: the clock stage under clipping and graded up from the gallery, its relief kept; nothing by day or off the tower',()=>{
 const hot=[.6,.45,.3],mid=[.2,.15,.1];
 const foot=nightRun('tower',41.5,[0,0,0],hot),top=nightRun('tower',49,[0,0,0],hot),m=nightRun('tower',41.5,[0,0,0],mid);
 assert.ok(luma(foot)<.6*luma(hot),`a near-clipped face well under (${(luma(foot)/luma(hot)).toFixed(2)})`);
 assert.ok(luma(top)<.8*luma(foot),'graded: dimmer up the stage');
 assert.ok(luma(foot)/luma(m)>1.6,`a lit face still well over a mid one: relief kept (${(luma(foot)/luma(m)).toFixed(2)})`);
 assert.ok(foot[0]!>foot[1]!&&foot[1]!>foot[2]!,'warm');
 assert.ok(sat(foot)>=sat(hot)-1e-9,'no greyer');
 for(const [what,r] of [['by day',nightRun('tower',41.5,[0,0,0],hot,{level:0})],['off the tower',nightRun('tower',41.5,[0,0,0],hot,{zone:0})],['the crown',nightRun('tower',52,[0,0,0],hot)]] as const)
  assert.deepEqual(r.map(v=>+v.toFixed(9)),hot,what);
});

test('wave 38 night: the shaft graded up from its foot and warmer toward the body, still buff-brown (the 2026-11-29 ruling)',()=>{
 const lit=[.18,.14,.1];
 const lo=nightRun('tower',27,[0,0,0],lit),hi=nightRun('tower',38,[0,0,0],lit);
 assert.ok(luma(hi)<.85*luma(lo),'graded: dimmer up the shaft');
 assert.ok(lo[1]!/lo[0]!<lit[1]!/lit[0]!&&lo[2]!/lo[0]!<lit[2]!/lit[0]!,'warmer');
 // the shaft tone's own colour (waverley-night balmoral-shaft-tone, 1.27/0.94/0.64) stays buff-brown after the grade
 const tone=[1.27,.94,.64].map(v=>v*.1);
 for(const c of [nightRun('tower',27,[0,0,0],tone),nightRun('tower',38,[0,0,0],tone)])assert.ok(c[1]!/c[0]!>.6&&c[2]!/c[0]!>.35,`buff-brown, not orange ${c}`);
 assert.deepEqual(nightRun('tower',20,[0,0,0],lit).map(v=>+v.toFixed(9)),lit,'the body below left');
});

test('wave 38 night: the mansard\'s slate a cool sheen over the sky, more facing up; the unlit stacks a warm flood from their foot, under the gables',()=>{
 const slate=rgb(BALMORAL_COLOURS.slate),stone=rgb(BALMORAL_COLOURS.stone),dark=[.002,.002,.003];
 const s=nightRun('paint',30,dark,[0,0,0],{zone:0,col:slate,up:.5}),side=nightRun('paint',30,dark,[0,0,0],{zone:0,col:slate,up:0});
 assert.ok(luma(s)>2.5*luma(dark)&&s[2]!>s[0]!,`the slate lifted, cool (${s.map(v=>v.toFixed(4))})`);
 assert.ok(luma(side)<luma(s),'more where it faces up');
 assert.ok(sRGB([luma(s)])[0]!*255<45,'still a dark roof');
 assert.deepEqual(nightRun('paint',30,dark,[0,0,0],{zone:0,col:slate,level:0}),dark,'not by day');
 assert.deepEqual(nightRun('paint',20,dark,[0,0,0],{zone:0,col:slate}),dark,'not under the cornice');
 const foot=BALMORAL_LEVELS.mansard-1.05,st=(h:number,x={})=>nightRun('paint',h,dark,[0,0,0],{zone:0,col:stone,...x});
 const a=st(foot+.2),b=st(foot+4);
 assert.ok(luma(a)>luma(b)&&luma(b)>luma(dark),'graded from the foot up');
 assert.ok(a[0]!>a[1]!&&a[1]!>a[2]!,'warm');
 // under a floodlit gable: the night's gables MEASURED ~(68,43,32) sRGB on f3184577, luma ~0.033 linear
 assert.ok(luma(a)<.033,`the stack foot under the gables (${luma(a).toFixed(4)})`);
 for(const [what,r] of [['a lit stack (paintStone.y 1)',st(foot+.2,{stone:1})],['plain trim (no UV)',st(foot+.2,{uv:[0,0]})],['the tower\'s',st(foot+.2,{zone:1})]] as const)
  assert.deepEqual(r,dark,what);
});

test('wave 38 night: the shop glass shows an interior: dark stands, a lit ceiling and floor, a dimmer back wall, each shop its own',()=>{
 const code=`{${shopInterior38()}\nqOut=qInt;}`;
 const at=(u:number,y:number,r:number)=>{const vars:Record<string,Value>={qU:u,qY:y,qR:r,qPu:.05,qPy:.05,qOut:[0,0,0]};new Glsl('').run(code,{vars});return vars.qOut as number[];};
 const rs=[.13,.37,.61,.88];
 for(const r of rs){
  const row=[...Array(33).keys()].map(i=>luma(at(-1.6+i*.1,1.2,r)));
  assert.ok(Math.min(...row)<.35*Math.max(...row),`r ${r}: a dark stand across the display (${Math.min(...row).toFixed(2)} / ${Math.max(...row).toFixed(2)})`);
  const wall=Math.max(...[...Array(33).keys()].map(i=>luma(at(-1.6+i*.1,2.15,r))));
  assert.ok(luma(at(-1.6,2.4,r))>2*wall&&luma(at(-1.6,2.8,r))<=wall+1e-9,`r ${r}: a strip of ceiling light over the back wall, the transom lights dim`);
  assert.ok(luma(at(-1.6,1.0,r))>2*wall||luma(at(1.6,1.0,r))>2*wall,`r ${r}: the display lit low`);
 }
 assert.ok(new Set([...Array(10).keys()].map(i=>at(1.5,2.4,.05+i*.1).map(v=>v.toFixed(3)).join())).size>1,'shops differ');
});

const programs=(name:string)=>{const m=(built.group.getObjectByName(name) as THREE.Mesh).material as THREE.Material;
 return (level:number)=>{WAVERLEY_REAR_COLUMN_NIGHT.level.value=level;const s={vertexShader:THREE.ShaderLib.lambert.vertexShader,fragmentShader:THREE.ShaderLib.lambert.fragmentShader,uniforms:{}};
  try{m.onBeforeCompile(s as never,undefined as never);return s.fragmentShader;}finally{WAVERLEY_REAR_COLUMN_NIGHT.level.value=0;}};};

test('wave 38: the day block in the day programs only, last in each; the night block in the night programs only',()=>{
 for(const name of ['waverley-frontage-structure','waverley-balmoral-facade','waverley-balmoral-tower']){const t=programs(name);
  assert.ok(t(0).includes('balmoral-stone-38-begin')&&!t(.5).includes('balmoral-stone-38'),name);
  assert.ok(t(0).indexOf('balmoral-stone-38-begin')>t(0).indexOf('balmoral-stone-37-end'),`${name}: after wave 37`);
  assert.ok(!t(0).includes('balmoral-night-38'),`${name}: no night block by day`);}
 const undo=lightWaverleyNight(built.group,.6),glow=createWaverleyGlow(built.group);glow.setLevel(1);
 try{
  for(const name of ['waverley-frontage-structure','waverley-balmoral-tower']){const t=programs(name)(0);
   assert.ok(t.includes('balmoral-night-38-begin'),`${name}: the night block after dark`);
   assert.ok(t.indexOf('balmoral-night-38-begin')>t.indexOf('#include <lights_fragment_end>'),`${name}: after the lights`);}
  assert.ok(programs('waverley-balmoral-facade')(0).includes('wave 38 (BALMORAL_SHOP_38)'),'the shop interiors in the facade\'s night program');
 }finally{glow.setLevel(0);glow.dispose();undo();}
});
void N;void B;
