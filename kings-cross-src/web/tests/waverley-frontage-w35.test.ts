// Wave 35 frontage (F1, F6; both frontage baselines 27fa62cf; R-wv2-b): the Balmoral's Mound side: a stone attic with arched windows, a
// south-west dome, the west dome stone, sky in the dormers' panes, the pale bands toned. The shading by day only.
import assert from 'node:assert/strict';
import test,{after} from 'node:test';
import * as THREE from 'three';
import {rgb} from '../src/materials.ts';
import {BALMORAL_COLOURS,BALMORAL_LEVELS} from '../src/waverley-frontage-balmoral.ts';
import {WAVERLEY_REAR_COLUMN_NIGHT} from '../src/waverley-frontage-bridges.ts';
import {BALMORAL_W35_ATTIC as A,BALMORAL_W35_TONE as T,balmoralStone35,type AtticEdge} from '../src/waverley-frontage-w35.ts';
import {buildWaverleyScene} from '../src/waverley-scene.ts';
import {DERIVATIVES,Glsl,Mat,type Value} from './glsl.ts';

const built=buildWaverleyScene({lighting:false});after(()=>built.dispose());
const frontage=built.group.getObjectByName('waverley-frontage')!.userData.frontage,P=frontage.P as number,y1=P+BALMORAL_LEVELS.cornice+.6;
const hotel=frontage.hotel as {attic:AtticEdge[];corners:{west:number[]}},lead=rgb(BALMORAL_COLOURS.lead),pane=rgb(BALMORAL_COLOURS.pane),stone=rgb(BALMORAL_COLOURS.stone),wall=rgb(A.colour),bell=rgb(A.dome.colour);
const luma=(c:readonly number[])=>.2126*c[0]!+.7152*c[1]!+.0722*c[2]!;
const code=balmoralStone35('1.0',{P,y1,edges:hotel.attic,west:hotel.corners.west,dome:BALMORAL_LEVELS.westDome,lead,pane}).split('// balmoral-stone-35-begin')[1]!.split('// balmoral-stone-35-end')[0]!.replace(/^\s*#.*$/gm,'').replaceAll('hemisphereLights[0].skyColor','sky');
const run=(col:readonly number[],n:readonly number[],at:readonly number[],o:{albedo?:readonly number[];sky?:number}={})=>{DERIVATIVES.width=.002;
 const s=o.sky??.7,vars:Record<string,Value>={diffuseColor:[...o.albedo??col,1],totalEmissiveRadiance:[0,0,0],vColor:[...col],vNormal:[...n],viewMatrix:new Mat(4,[1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1]),cameraPosition:[...at],vViewPosition:[0,0,0],sky:[s,s,s]};
 new Glsl('').run(code,{vars});return [(vars.diffuseColor as number[]).slice(0,3),vars.totalEmissiveRadiance as number[]] as const;};
const on=(e:AtticEdge,s:number,y:number,o:number)=>[e.a[0]+e.along[0]*s+e.n[0]*o,y1+y,e.a[1]+e.along[1]*s+e.n[1]*o];

test('wave 35 F1: a stone attic wall along the whole west and south fronts, clear behind the dormers\' fronts',()=>{
 assert.equal(hotel.attic.length,2);
 const g=(built.group.getObjectByName('waverley-frontage-structure') as THREE.Mesh).geometry,p=g.getAttribute('position'),c=g.getAttribute('color');
 for(const e of hotel.attic){let lo=Infinity,hi=-Infinity;
  for(let i=0;i<p.count;i++){if(Math.hypot(c.getX(i)-wall[0]!,c.getY(i)-wall[1]!,c.getZ(i)-wall[2]!)>1e-4)continue;
   const q=[p.getX(i)-e.a[0],p.getZ(i)-e.a[1]],o=q[0]!*e.n[0]+q[1]!*e.n[1];if(Math.abs(o+A.wall.inset)>.01)continue;
   const s=q[0]!*e.along[0]+q[1]!*e.along[1];lo=Math.min(lo,s);hi=Math.max(hi,s);}
  assert.ok(lo<1.5&&hi>e.len-1.5,`${lo.toFixed(1)}-${hi.toFixed(1)} of ${e.len.toFixed(1)}`);}
 assert.ok(A.wall.inset>=.3+.3,'0.3 m or more behind the dormers\' fronts, 0.3 m in (the Mound\'s depth step is 6.5 cm)');
});

test('wave 35 F1: an arched window between each two dormers, its glass lit; plain wall behind a dormer',()=>{
 for(const e of hotel.attic){const n=[e.n[0],0,e.n[1]],sp=e.len/e.bays;
  for(let k=1;k<e.bays;k++){const s=k*sp;
   assert.ok(luma(run(wall,n,on(e,s+.25,1.2,-A.wall.inset))[1])>.02,`glass at ${k}`);
   assert.ok(luma(run(wall,n,on(e,s,1.2,-A.wall.inset))[0])>.3,'its bar');
   assert.equal(luma(run(wall,n,on(e,s+.4,A.window[2]+.45,-A.wall.inset))[1]),0,'round-headed');
   assert.equal(luma(run(wall,n,on(e,s+sp/2,1.2,-A.wall.inset))[1]),0,'plain behind the dormer');}
  assert.ok(luma(run(pane,n,on(e,sp/2+.3,1.2,-.3))[1])>.02&&luma(run(pane,n,on(e,sp/2,1.2,-.3))[0])>.3,'the dormer\'s pane glass behind a bar');
  for(let s=0;s<4;s+=.1)assert.deepEqual([...run(pane,n,on(e,s,1.2,-50))[0]],[...run(pane,n,on(e,.5,1.2,-50))[0]],'no bars on panes far behind the front (the North Bridge turret)');
  assert.equal(luma(run(pane,n,on(e,sp/2,1.2,-50))[1]),0);
  assert.equal(luma(run(stone,n,on(e,sp+.25,1.2,-A.wall.inset))[1]),0,'no window on other stone');}
});

test('wave 35 F1: both Mound domes stone: the west one\'s lead turned tan by day, a stone one over the south-west corner, no can through it',()=>{
 const w=hotel.corners.west,at=[w[0]!-3,P+35,w[1]!],cold=[.14,.15,.17],[c]=run(lead,[-.8,.6,0],at,{albedo:cold});
 assert.ok(c[0]!>1.15*c[2]!&&luma(c)>.7*luma(cold));
 {const [d,em]=run(bell,[-.8,.6,0],on(hotel.attic[0]!,4,6,-2));assert.ok(d[0]!>1.15*d[2]!&&luma(d)<.13&&luma(em)>0,'the south-west one the same tone');}
 assert.deepEqual([...run(lead,[-.8,.6,0],[w[0]!+30,P+50,w[1]!],{albedo:cold})[0]],cold,'the tower\'s lead kept');
 const g=(built.group.getObjectByName('waverley-frontage-structure') as THREE.Mesh).geometry,p=g.getAttribute('position'),col=g.getAttribute('color'),e=hotel.attic[0]!;
 const near=(i:number,s:number,o:number,r:number)=>Math.hypot(p.getX(i)-(e.a[0]+e.along[0]*s-e.n[0]*o),p.getZ(i)-(e.a[1]+e.along[1]*s-e.n[1]*o))<r;
 const can=rgb(0x7a6a5c);let ring=0;
 for(let i=0;i<p.count;i++){if(!near(i,4,4,3.6))continue;
  if(Math.abs(p.getY(i)-y1-5.7)<1e-3&&Math.abs(col.getX(i)-bell[0]!)+Math.abs(col.getZ(i)-bell[2]!)<1e-3)ring++;
  assert.ok(Math.hypot(col.getX(i)-can[0]!,col.getY(i)-can[1]!,col.getZ(i)-can[2]!)>1e-3,'a can in the dome');}
 assert.ok(ring>=A.dome.sides*2,`${ring}`);
});

test('wave 35 F6: the Mound\'s pale bands come down toward the wall, in order; darker stone and the street fronts kept',()=>{
 const at=on(hotel.attic[0]!,10,-10,.3),f=(v:number,n:number[]=[-1,0,0])=>run(stone,n,at,{albedo:[v,v,v]})[0][0]!;
 // corrected (the wave-35 stack suite: 0.7 of .95 was pass 1's knee of 0.3; pass 1b's milder knee, scored and cleared, keeps .95 at 0.727 of
 // itself, so the old bound was false when written): the excess over the knee kept at `keep`, the top under 0.75 of itself
 assert.ok(Math.abs(f(.95)-(T.band.knee+T.band.keep*(.95-T.band.knee)))<1e-3&&f(.95)<.75*.95&&f(.95)>f(.7)&&f(.7)>f(T.band.knee));
 assert.ok(Math.abs(f(.2)-.2)<1e-6);assert.ok(Math.abs(f(.6,[0,0,-1])-.6)<1e-6);
});

test('wave 35: by day only; the night program keeps its bytes',()=>{
 for(const [col,n] of [[stone,[-1,0,0]],[wall,[-1,0,0]],[pane,[-1,0,0]],[lead,[-1,0,0]],[bell,[-1,0,0]]] as const){const [c,e]=run(col,n,[hotel.corners.west[0]!-3,P+35,hotel.corners.west[1]!],{sky:.05});assert.deepEqual([...c],[...col]);assert.deepEqual([...e],[0,0,0]);}
 const m=(built.group.getObjectByName('waverley-frontage-structure') as THREE.Mesh).material as THREE.Material;
 const text=(level:number)=>{WAVERLEY_REAR_COLUMN_NIGHT.level.value=level;const s={vertexShader:THREE.ShaderLib.lambert.vertexShader,fragmentShader:THREE.ShaderLib.lambert.fragmentShader,uniforms:{}};
  try{m.onBeforeCompile(s as never,undefined as never);return s.fragmentShader;}finally{WAVERLEY_REAR_COLUMN_NIGHT.level.value=0;}};
 assert.ok(text(0).includes('balmoral-stone-35')&&!text(.5).includes('balmoral-stone-35'));
});
