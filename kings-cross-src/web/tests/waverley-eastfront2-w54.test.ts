// Wave 54 the soot under the Balmoral's cornice on the Mound faces (waverley-eastfront2-w54.ts; F6, F3): the near-black streak lifted to a
// brown soot (the 540e195d s2 baseline); pass 2 (the p1 HOLD: the red east front removed; the lift "a flat painted band" with a straight
// lower edge and black stubs on the cheeks): streaked, its lower edge fading unevenly, the cheeks lifted too. By day only, after W53.
import assert from 'node:assert/strict';
import test,{after} from 'node:test';
import * as THREE from 'three';
import {BALMORAL_LEVELS as L} from '../src/waverley-frontage-balmoral.ts';
import {STONE_LUMA} from '../src/waverley-eastfront-w53.ts';
import {EASTFRONT2_W54 as E,eastFront2W54} from '../src/waverley-eastfront2-w54.ts';
import {buildWaverleyScene} from '../src/waverley-scene.ts';
import {createWaverleyGlow} from '../src/waverley-night.ts';
import {lightWaverleyNight} from '../src/station-weather.ts';
import {DERIVATIVES,Glsl,Mat,type Value} from './glsl.ts';

const P=10,C=L.cornice,B=L.bay,TAG='balmoral-eastfront2-54';
const strip=(s:string)=>s.split(`// ${TAG}-begin`)[1]!.split(`// ${TAG}-end`)[0]!.replace(/^\s*#.*$/gm,'').replaceAll('hemisphereLights[0].skyColor','sky');
const I4=new Mat(4,[1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1]);
const code=(gate='1.0')=>strip(eastFront2W54(gate,STONE_LUMA,P,C,B,TAG));
const luma=(c:readonly number[])=>.2126*c[0]!+.7152*c[1]!+.0722*c[2]!;
const run=(h:number,n:number[],c:number[],o:{sky?:number;gate?:string;tex?:number;u?:number;px?:number}={})=>{
 const s=o.sky??.7;DERIVATIVES.width=o.px??.1;
 const vars:Record<string,Value>={diffuseColor:[...c,1],vNormal:n,viewMatrix:I4,vMapUv:[(o.u??1.2)/B,.5],cameraPosition:[0,P+h,0],vViewPosition:[0,0,0],sky:[s,s,s],sampledDiffuseColor:[...[1,1,1].map(()=>STONE_LUMA*(o.tex??1)),1]};
 try{new Glsl('').run(code(o.gate),{vars});}finally{DERIVATIVES.width=.002;}return (vars.diffuseColor as number[]).slice(0,3);};
const SOUTH=[0,0,1],WEST=[-1,0,0],NORTH=[0,0,-1],EAST=[1,0,0],CHEEK=[-.87,0,-.49],SUNLIT=[-.49,0,.87];
const rb=(c:readonly number[])=>c[0]!/c[2]!;
const same=(a:readonly number[],b:readonly number[])=>a.every((v,i)=>Math.abs(v-b[i]!)<1e-9);

const scene=buildWaverleyScene({lighting:false}),undo=lightWaverleyNight(scene.group,.6),glow=createWaverleyGlow(scene.group);
after(()=>{glow.dispose();undo();scene.dispose();});
const source=(name:string,level:number)=>{glow.setLevel(level);const m=(scene.group.getObjectByName(name) as THREE.Mesh).material as THREE.Material;
 const sh={vertexShader:THREE.ShaderLib.lambert.vertexShader,fragmentShader:THREE.ShaderLib.lambert.fragmentShader,uniforms:{}};
 m.onBeforeCompile(sh as never,undefined as never);return sh.fragmentShader;};

const BLACK=[.004,.0035,.003],HONEY=[.36,.26,.17],US=Array.from({length:80},(_,i)=>.05+i*.13);
const sd=(v:number[])=>{const m=v.reduce((a,b)=>a+b)/v.length;return Math.sqrt(v.reduce((a,b)=>a+(b-m)**2,0)/v.length)/m;};

test('wave 54 (pass 2): the street fronts are W53\'s, untouched; so are the walls below, the glass, roofs, over the cornice, the night, off the hotel',()=>{
 const st=[.074,.058,.046];
 for(const nn of [NORTH,EAST,[-.27,0,-.96],[.87,0,-.49],[-.656,0,-.755]])for(const h of [2,6,12,20,C-2.6,C-2.1,C-.5,C+1])for(const tex of [.3,1,1.38])
  assert.deepEqual(run(h,nn,st,{tex}),st,`street ${nn} at ${h}`);
 for(const nn of [SOUTH,WEST,CHEEK]){
  assert.ok(same(run(15,nn,st),st),'the wall below');
  assert.ok(same(run(C-2.8,nn,st,{tex:.3}),st),'glass under the band');
  assert.ok(same(run(C+.2,nn,BLACK),BLACK),'over the cornice');
  assert.ok(same(run(C-2,nn,BLACK,{sky:.1}),BLACK),'by night');
  assert.ok(same(run(C-2,nn,BLACK,{gate:'0.0'}),BLACK),'off the hotel');}
 assert.ok(same(run(C-2,[0,1,0],BLACK),BLACK),'a roof');
});

test('wave 54 F6: the near-black streak lifted to a brown soot on every Mound face, the cheeks too, in uneven streaks',()=>{
 for(const nn of [SOUTH,WEST,CHEEK,SUNLIT]){const sun=nn[2]!>.8?E.floor.sun:1,ls:number[]=[];
  for(const u of US){const c=run(C-2,nn,BLACK,{tex:.3,u});ls.push(luma(c));
   assert.ok(luma(c)>.95*E.floor.k*E.streak.range[0]*sun*STONE_LUMA,`lifted at u ${u}: ${luma(c).toFixed(4)}`);
   assert.ok(rb(c)>1.8&&c[1]!>c[2]!,`brown: ${c.map(v=>v.toFixed(4))}`);}
  assert.ok(sd(ls)>.15,`streaked across the face: ${sd(ls).toFixed(3)}`);
  assert.ok(ls.slice(1).every((v,i)=>v/ls[i]!<1.9&&ls[i]!/v<1.9),'soft from pixel to pixel');}
 const far=US.map(u=>luma(run(C-2,WEST,BLACK,{tex:.3,u,px:.6})));
 assert.ok(sd(far)<1e-6,'one tone where a streak is under a pixel');
 const r=luma(run(C-1,WEST,HONEY))/luma(HONEY);
 assert.ok(r>=E.floor.lift-1e-6&&r<1.25*E.floor.lift,`mid stone lifted a little: x${r.toFixed(3)}`);
});

test('wave 54 F6 (pass 2): the soot\'s lower edge fades down the wall, uneven from streak to streak',()=>{
 const PALE=[.8,.7,.6];// far paler than the soot, so the band's own lift does not hide a short tail
 const start=C-E.tail.at,ends:number[]=[];
 for(const u of US){let end=0,last=0;
  for(let d=.02;d<1.4;d+=.02){const k=1-luma(run(start-d,WEST,PALE,{u}))/luma(PALE);
   if(d>.47)assert.ok(k<=last+1e-6,'only fading');last=k;if(k>.05)end=d;}
  ends.push(end);}
 assert.ok(Math.min(...ends)>.2&&Math.max(...ends)<E.tail.fade[1],`tails ${Math.min(...ends)}-${Math.max(...ends)} m`);
 assert.ok(Math.max(...ends)-Math.min(...ends)>.35,'uneven');
 assert.ok(same(run(start-E.tail.fade[1]-.01,WEST,PALE),PALE),'nothing past the longest tail');
});

test('wave 54: the day facade program carries the block once, after W53; the night facade none of it',()=>{
 const day=source('waverley-balmoral-facade',0),night=source('waverley-balmoral-facade',1);
 assert.equal(day.split(`// ${TAG}-begin`).length,2);
 assert.ok(day.indexOf(`// ${TAG}-begin`)>day.indexOf('// balmoral-eastfront-53-end'),'after W53');
 assert.ok(!night.includes(TAG),'the night facade keeps its bytes');
 assert.ok(!source('waverley-frontage-structure',0).includes(TAG),'the paint untouched');
 assert.ok(!source('waverley-balmoral-tower',0).includes(TAG),'the tower untouched');
});
