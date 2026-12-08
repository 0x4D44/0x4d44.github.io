// Wave 37 frontage (F1, F6; both frontage baselines af54d1be; R-wv2-a2, R-wv2-b): by day the street fronts one sandstone with the Mound's,
// the Mound's corner one ochre, shopfronts in the Princes Street ground storey by the North Bridge corner, the corner turret's cap in
// standing-seamed dark lead.
import assert from 'node:assert/strict';
import test,{after} from 'node:test';
import * as THREE from 'three';
import {rgb} from '../src/materials.ts';
import {BALMORAL_COLOURS,BALMORAL_LEVELS} from '../src/waverley-frontage-balmoral.ts';
import {WAVERLEY_REAR_COLUMN_NIGHT} from '../src/waverley-frontage-bridges.ts';
import {BALMORAL_NIGHT_37,BALMORAL_W37 as B,balmoralStone37,shopBays} from '../src/waverley-frontage-w37.ts';
import {lightWaverleyNight} from '../src/station-weather.ts';
import {createWaverleyGlow} from '../src/waverley-night.ts';
import {buildWaverleyScene} from '../src/waverley-scene.ts';
import {DERIVATIVES,Glsl,Mat,type Value} from './glsl.ts';

const built=buildWaverleyScene({lighting:false});after(()=>built.dispose());
const frontage=built.group.getObjectByName('waverley-frontage')!.userData.frontage,P=frontage.P as number;
const ne=(frontage.hotel as {corners:{ne:number[]}}).corners.ne,lead=rgb(BALMORAL_COLOURS.lead);
const luma=(c:readonly number[])=>.2126*c[0]!+.7152*c[1]!+.0722*c[2]!;
const o={P,ne,tile:BALMORAL_LEVELS,lead,shops:[3,4]};
const T=BALMORAL_LEVELS,span=T.below+T.cornice;
const code=(kind:'paint'|'facade'|'tower')=>balmoralStone37('1.0',kind,o).split('// balmoral-stone-37-begin')[1]!.split('// balmoral-stone-37-end')[0]!.replace(/^\s*#.*$/gm,'').replaceAll('hemisphereLights[0].skyColor','sky');
/** the block on one fragment at world `at`, normal n, albedo `albedo`; `uv` the facade tile's (bay index + fraction, height share) */
const run=(kind:'paint'|'facade'|'tower',albedo:readonly number[],n:readonly number[],at:readonly number[],x:{col?:readonly number[];uv?:readonly number[];sky?:number;em?:readonly number[];fw?:number}={})=>{DERIVATIVES.width=x.fw??.002;
 const s=x.sky??.7,vars:Record<string,Value>={diffuseColor:[...albedo,1],totalEmissiveRadiance:[...x.em??[0,0,0]],vColor:[...x.col??albedo],vMapUv:[...x.uv??[.5,.5]],vNormal:[...n],viewMatrix:new Mat(4,[1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1]),cameraPosition:[...at],vViewPosition:[0,0,0],sky:[s,s,s]};
 new Glsl('').run(code(kind),{vars});return [(vars.diffuseColor as number[]).slice(0,3),vars.totalEmissiveRadiance as number[]] as const;};
const hue=(c:readonly number[])=>{const [r,g,b]=c.map(v=>Math.pow(v,1/2.2)) as [number,number,number];return 60*((g-b)/(r-b));};// sRGB hue; r is the max for the tans here
const tan=[.16,.12,.085],far=[ne[0]!-60,P+12,ne[1]!-10];

test('wave 37 F6: the street fronts\' midtones lifted toward the Mound\'s tan, their highlights kept; glass, sashes and the night left',()=>{
 for(const kind of ['facade','paint','tower'] as const)for(const n of [[0,0,-1],[1,0,0]]){
  const [c]=run(kind,tan,n,far);
  assert.ok(luma(c)>1.35*luma(tan),`${kind} ${n}: the midtone up (${(luma(c)/luma(tan)).toFixed(2)})`);
  assert.ok(hue(c)>hue(tan)-.5,`${kind} ${n}: no redder, so tan, not chocolate (${hue(tan).toFixed(1)} -> ${hue(c).toFixed(1)})`);
  const pale=tan.map(v=>v*3.2),[h]=run(kind,pale,n,far);
  assert.ok(luma(h)<1.05*luma(pale),`${kind}: a lit highlight kept (${(luma(h)/luma(pale)).toFixed(3)})`);
  for(const g of [[.02,.02,.02],[.8,.75,.66]])assert.deepEqual(run(kind,g,n,far)[0],g,`${kind}: glass and sash ${g} kept`);
  assert.deepEqual(run(kind,tan,n,far,{sky:.05})[0],tan,`${kind}: not at night`);
 }
});

test('wave 37 F6: the Mound\'s front richer and its return calmer about their own luma, so the corner is one ochre',()=>{
 const sat=(c:readonly number[])=>(c[0]!-c[2]!)/luma(c);
 for(const kind of ['facade','paint'] as const){
  const [w]=run(kind,tan,[-1,0,0],far),[s]=run(kind,tan,[0,0,1],far);
  assert.ok(sat(w)>1.15*sat(tan)&&Math.abs(luma(w)/luma(tan)-1)<.03,`${kind}: the front richer at its value`);
  assert.ok(sat(s)<.95*sat(tan)&&Math.abs(luma(s)/luma(tan)-1)<.03,`${kind}: the return calmer at its value`);
 }
});

test('wave 37 F1: shopfronts in the Princes Street ground storey by the North Bridge corner; the arcade further on, upstairs and level faces kept',()=>{
 const S=B.shop,at=[ne[0]!-8,P+2,ne[1]!],uvAt=(u:number,y:number,bay=3)=>[bay+u,(y+T.below)/span],stone=[.2,.16,.12];
 // re-pinned (Waverley wave 51 shopfronts pass 3, deliberately: the stallriser rises to 1.85 m (BALMORAL_W51_SHOP.riser, the frozen view sees
 // these bays only above ~1.45 m), so the display glass is sampled at 2.3 m, was 1.8; same assertion)
 const glass=run('facade',stone,[0,0,-1],at,{uv:uvAt(.5+.9/T.bay,2.3),em:[.1,.12,.15]});
 assert.ok(luma(glass[0])<.05&&luma(glass[1])>.02&&glass[1][0]!>glass[1][2]!,'display glass: dark, a warm interior');
 assert.ok(luma(run('facade',stone,[0,0,-1],at,{uv:uvAt(.5,.3)})[0])<.05,'a dark stallriser');
 const fascia=run('facade',stone,[0,0,-1],at,{uv:uvAt(.5+1.3/T.bay,(S.fascia[0]+S.fascia[1])/2),em:[.1,.12,.15]});
 assert.ok(luma(fascia[0])<.08&&luma(fascia[1])===0,'a painted fascia over it, no sky in it');
 for(const u of [.2,.4,.6,.8])assert.deepEqual(run('facade',stone,[0,0,-1],at,{uv:uvAt(.5+(u-.5)*2.6/T.bay,(S.fascia[0]+S.fascia[1])/2)})[0],fascia[0],'a plain painted band, no lettering');
 assert.deepEqual(run('facade',stone,[0,0,-1],at,{uv:uvAt(.5+(S.half+.2)/T.bay,1.8)})[0].map(v=>+v.toFixed(5)),run('facade',stone,[0,0,-1],far)[0].map(v=>+v.toFixed(5)),'the pier between is the wall');
 for(const [where,n,p,y] of [['another bay',[0,0,-1],at,1.8],['upstairs',[0,0,-1],at,6],['a sill or soffit',[0,1,0],at,1.8]] as const){
  const em=[.1,.12,.15],[,e]=run('facade',[.02,.02,.02],n,p,{uv:uvAt(.5,y,where==='another bay'?5:3),em});
  assert.deepEqual(e,em,`${where}: no shopfront`);
 }
});

test('wave 37 F1: the shop bays whole bays of the Princes Street front by the North Bridge corner, in one run',()=>{
 const g=(built.group.getObjectByName('waverley-balmoral-facade') as THREE.Mesh).geometry;
 const f={positions:[...g.getAttribute('position').array],normals:[...g.getAttribute('normal').array],uvs:[...g.getAttribute('uv').array],indices:[...g.index!.array]};
 const k=shopBays(f,P,ne);
 assert.ok(k.length>=4&&k.length<=8,`${k.length} bays (${k})`);
 k.forEach((v,i)=>i&&assert.equal(v,k[i-1]!+1,'one run'));
 // every north-facing ground-storey vertex of those bays within the reach
 for(let i=0;i<f.uvs.length/2;i++){const u=f.uvs[2*i]!,y=f.positions[3*i+1]!-P;
  if(f.normals[3*i+2]!<-.6&&y>=0&&y<=4.5&&u>k[0]!+.01&&u<k.at(-1)!+.99)assert.ok(Math.hypot(f.positions[3*i]!-ne[0]!,f.positions[3*i+2]!-ne[1]!)<=B.shop.reach+1e-6,'within the reach');}
});

test('wave 37 F6: the corner turret\'s cap in standing seams, darker toward its foot; other lead kept',()=>{
 const cap=(a:number,y:number,fw=.002)=>{const r=1.8;return run('paint',lead,[Math.cos(a),.4,Math.sin(a)],[ne[0]!+Math.cos(a)*r,P+T.cornice+y,ne[1]!+Math.sin(a)*r],{fw})[0];};
 const step=2*Math.PI/B.cap.seams,seam=cap(0,5),mid=cap(step/2,5);
 assert.ok(luma(seam)<.8*luma(mid)&&luma(mid)<.9*luma(lead),'seams darker than the sheet, the sheet darker than plain lead');
 assert.ok(luma(cap(step/2,2.2))<.85*luma(mid),'darker toward its foot');
 assert.ok(Math.abs(luma(cap(0,5,.5))/luma(cap(step/2,5,.5))-1)<.01,'no seams where a bay falls under a few pixels');
 assert.deepEqual(run('paint',lead,[.7,.7,0],[ne[0]!+12,P+50,ne[1]!])[0],lead,'other lead kept');
});

const programs=(name:string)=>{const m=(built.group.getObjectByName(name) as THREE.Mesh).material as THREE.Material;
 return (level:number)=>{WAVERLEY_REAR_COLUMN_NIGHT.level.value=level;const s={vertexShader:THREE.ShaderLib.lambert.vertexShader,fragmentShader:THREE.ShaderLib.lambert.fragmentShader,uniforms:{}};
  try{m.onBeforeCompile(s as never,undefined as never);return s.fragmentShader;}finally{WAVERLEY_REAR_COLUMN_NIGHT.level.value=0;}};};

test('wave 37: in the day programs only, last in each',()=>{
 for(const name of ['waverley-frontage-structure','waverley-balmoral-facade','waverley-balmoral-tower']){const t=programs(name);
  assert.ok(t(0).includes('balmoral-stone-37-begin')&&!t(.5).includes('balmoral-stone-37'),name);
  assert.ok(t(0).indexOf('balmoral-stone-37-begin')>t(0).indexOf('balmoral-stone-34-end'),`${name}: after wave 34`);}
});

test('wave 37 night: the attic panes numbered by window, and after dark about half of them lit as rooms, each its own; nothing else',()=>{
 const g=(built.group.getObjectByName('waverley-frontage-structure') as THREE.Mesh).geometry,a=g.getAttribute('paintStone'),c=g.getAttribute('color'),y=g.getAttribute('position');
 const pane=rgb(BALMORAL_COLOURS.pane),codes=new Set<number>();
 // the bridges' masonry carries course heights in y with its course in x (0.4 m at x 0.75): the numbers ride on x 0
 for(let i=0;i<a.count;i++){const v=a.getY(i);if(v>0&&v<.5&&a.getX(i)===0){codes.add(+v.toFixed(5));
  assert.ok(Math.abs(c.getX(i)-pane[0]!)+Math.abs(c.getY(i)-pane[1]!)+Math.abs(c.getZ(i)-pane[2]!)<.003&&y.getY(i)>P+T.cornice,'only attic panes are numbered');}}
 assert.ok(codes.size>40,`windows numbered (${codes.size})`);
 const undo=lightWaverleyNight(built.group,.6),glow=createWaverleyGlow(built.group);glow.setLevel(1);
 try{
  const text=programs('waverley-frontage-structure')(0);
  const code=text.split('// balmoral-night-37-begin')[1]!.split('// balmoral-night-37-end')[0]!.replace(/^\s*#.*$/gm,'');
  const cool=[.01,.012,.02];
  const run=(col:readonly number[],id:number,level=1)=>{const vars:Record<string,Value>={trimZone:1,trimHeight:30,vColor:[...col],diffuseColor:[...col,1],vPaintStone:[0,id],uStationLampLevel:level,totalEmissiveRadiance:[...cool],vStationLampWorld:[ne[0]!+40,P+30,ne[1]!]};
   new Glsl('').run(code,{vars});return vars.totalEmissiveRadiance as number[];};
  const lit=[...codes].map(v=>run(pane,v)).filter(e=>luma(e)>.1);
  assert.ok(lit.length>.4*codes.size&&lit.length<.7*codes.size,`about half lit (${lit.length} of ${codes.size})`);
  assert.ok(new Set(lit.map(e=>luma(e).toFixed(3))).size>5,'each its own brightness');
  assert.ok(Math.max(...lit.map(luma))<=luma(BALMORAL_NIGHT_37.room)+1e-6,'no brighter than a room');
  const on=[...codes].find(v=>luma(run(pane,v))>.1)!;
  assert.deepEqual(run(pane,on,0),cool,'not by day');
  assert.deepEqual(run(rgb(BALMORAL_COLOURS.stone),on),cool,'stone kept');
  assert.deepEqual(run(pane,0),cool,'an unnumbered pane kept');
  assert.deepEqual(run(pane,1),cool,'a stack kept');
  // the corner turret's cap: the day's dark neutral lead, not the night's blue-grey
  const capRun=(x:number,z:number,h:number,col=lead)=>{const blue=[.03,.035,.06],vars:Record<string,Value>={trimZone:1,trimHeight:h,vColor:[...col],diffuseColor:[...blue,1],vPaintStone:[0,0],uStationLampLevel:1,totalEmissiveRadiance:[...blue],vStationLampWorld:[x,P+h,z]};
   new Glsl('').run(code,{vars});return [vars.totalEmissiveRadiance as number[],(vars.diffuseColor as number[]).slice(0,3)] as const;};
  const [e,d]=capRun(ne[0]!+1.5,ne[1]!,T.cornice+4);
  assert.ok(e[2]!<e[0]!&&d[2]!<d[0]!&&luma(e)<.6*luma([.03,.035,.06]),`the cap dark neutral lead (${e.map(v=>v.toFixed(4))})`);
  assert.deepEqual(capRun(ne[0]!+12,ne[1]!,T.cornice+4)[0],[.03,.035,.06],'other lead kept');
  assert.deepEqual(capRun(ne[0]!+1.5,ne[1]!,T.cornice+4,rgb(BALMORAL_COLOURS.stone))[0],[.03,.035,.06],'its stone kept');
 }finally{glow.setLevel(0);glow.dispose();undo();}
});

test('wave 37 night: the shopfronts lit within after dark, their signs lit, frames dark; the arcade beyond kept',()=>{
 const undo=lightWaverleyNight(built.group,.6),glow=createWaverleyGlow(built.group);glow.setLevel(1);
 try{
  const text=programs('waverley-balmoral-facade')(0);
  const code=text.split('// balmoral-shop-37-night-begin')[1]!.split('// balmoral-shop-37-night-end')[0]!.replace(/^\s*#.*$/gm,'');
  const bay=(frontage.shops as number[])[0]!,wall=[.02,.015,.012];
  const run=(u:number,y:number,b=bay,level=1)=>{const vars:Record<string,Value>={diffuseColor:[.2,.16,.12,1],totalEmissiveRadiance:[...wall],vMapUv:[b+u,(y+T.below)/span],vNormal:[0,0,-1],viewMatrix:new Mat(4,[1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1]),uStationLampLevel:level};
   new Glsl('').run(code,{vars});return vars.totalEmissiveRadiance as number[];};
  // re-pinned (Waverley wave 51 shopfronts pass 3, deliberately: the stallriser rises to 1.85 m, BALMORAL_W51_SHOP.riser, so the lit glass
  // is sampled at 2.3 m, was 1.5; same assertion)
  const g=run(.5+.9/T.bay,2.3);
  assert.ok(luma(g)>.1&&g[0]!>1.5*g[2]!,`the glass lit warm (${g.map(v=>v.toFixed(3))})`);
  assert.ok(luma(run(.5,.3))<.005,'the stallriser dark');
  const fy=(B.shop.fascia[0]+B.shop.fascia[1])/2;
  assert.deepEqual(run(.5-.5/T.bay,fy),run(.5+.31/T.bay,fy),'the fascia lit plain, no lettering');
  assert.deepEqual(run(.5+.9/T.bay,1.5,bay-3),wall,'not in another bay');
  assert.deepEqual(run(.5+.9/T.bay,1.5,bay,0),wall,'not before dark');
 }finally{glow.setLevel(0);glow.dispose();undo();}
});
