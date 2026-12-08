// Wave 47 soot (F1, F6; both frontage baselines 8095ac11: the Balmoral stone read as blocky square tiles about 4 px across at native
// size, wv-balmoral-east-end x 300-940 y 440-700): the street fronts' hard-edged ashlar block tones (BALMORAL_W32.ashlar) fade out
// before a course draws 8 px, and the wave-46 soot's streak columns (BALMORAL_W46_SOOT.cell) are wide enough to read as tongues.
import assert from 'node:assert/strict';
import test from 'node:test';
import {rgb} from '../src/materials.ts';
import {BALMORAL_COLOURS,BALMORAL_LEVELS as L} from '../src/waverley-frontage-balmoral.ts';
import {BALMORAL_W32,balmoralStone32} from '../src/waverley-frontage-tone.ts';
import {BALMORAL_W46_SOOT as K,sootW46} from '../src/waverley-balmoral-w46.ts';
import {DERIVATIVES,Glsl,Mat,type Value} from './glsl.ts';

const glsl=new Glsl('');
const block=(s:string,n:string)=>{const b=s.split(`// ${n}-begin`)[1]?.split(`// ${n}-end`)[0];assert.ok(b,n);return b.replace(/^\s*#.*$/gm,'');};
const luma=(c:readonly number[])=>.2126*c[0]!+.7152*c[1]!+.0722*c[2]!;
const stone=rgb(BALMORAL_COLOURS.stone),P=10,S=[0,0,-1],E=[1,0,0];
/** the facade chunk's luma at world [x, m over P, z] with normal n, fwidth fw (the harness returns it for any argument) */
const run=(n:readonly number[],at:[number,number,number],fw:number)=>{DERIVATIVES.width=fw;
 const cam=[at[0]-100*n[0]!,P+at[1],at[2]-100*n[2]!];
 const vars:Record<string,Value>={diffuseColor:[...stone,1],vColor:[...stone],vNormal:[...n],viewMatrix:new Mat(4,[1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1]),cameraPosition:cam,
  vViewPosition:[cam[0]!-at[0],cam[1]!-(P+at[1]),cam[2]!-at[2]],sky:[.7,.7,.7]};
 try{glsl.run(block(balmoralStone32('1.0',P,'facade'),'balmoral-stone-32').replaceAll('hemisphereLights[0].skyColor','sky'),{vars});}finally{DERIVATIVES.width=.002;}
 return luma((vars.diffuseColor as number[]).slice(0,3));};

test('wave 47 soot: no ashlar block tiles where a course draws under 8 px (the east end draws ~5.8 px), blocks still from 10 px',()=>{
 const A=BALMORAL_W32.ashlar;
 for(const n of [S,E])for(const px of [4,5,5.8,7,7.9]){
  const row=Array.from({length:16},(_,i)=>{const u=(i+.5)*A.block;return run(n,n===S?[u,6.5*A.course,0]:[0,6.5*A.course,u],1/px);});
  assert.ok(Math.max(...row)-Math.min(...row)<1e-9,`a ${px} px course (normal ${n}): ${Math.min(...row).toFixed(4)}-${Math.max(...row).toFixed(4)}`);}
 const near=Array.from({length:16},(_,i)=>run(S,[(i+.5)*A.block,6.5*A.course,0],1/10));
 assert.equal(near.length,16);assert.ok(Math.max(...near)/Math.min(...near)>1.15,'a 10 px course keeps its blocks');
});

test('wave 47 soot: the streak columns at least 0.8 m (over 7 px at the east end), and no column-scale speckle along a row',()=>{
 assert.ok(K.cell>=.8,`cell ${K.cell} m`);
 // along the row 0.3 m under the second-floor sills, sampled per east-end pixel (~0.11 m): the strength's step between neighbours
 let jump=0,n=0,prev=-1;for(let u=.01;u<30*L.bay;u+=.11){const x=(u/L.bay-Math.floor(u/L.bay)-.5)*L.bay,v=sootW46(u,12.48,x,L.bay);
  if(prev>=0)jump=Math.max(jump,Math.abs(v-prev));prev=v;n++;}
 assert.ok(n>1000,`samples ${n}`);
 assert.ok(jump<.12,`the largest step between neighbouring pixels ${jump.toFixed(3)}`);
});
