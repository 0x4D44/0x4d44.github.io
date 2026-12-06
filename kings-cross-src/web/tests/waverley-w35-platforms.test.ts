// Wave 35, platforms (station baselines 27fa62cf s1 and s2, S3): the deck's repairs, stains and scuffs; asphalt after dark too; the
// platform faces' lip shadow, pipe run and grime.
import assert from 'node:assert/strict';
import test,{after} from 'node:test';
import * as THREE from 'three';
import {buildWaverleyScene} from '../src/waverley-scene.ts';
import {createWaverleyGlow} from '../src/waverley-night.ts';
import {waverleyW35NightDeck} from '../src/waverley-w30-sun.ts';
import {WAVERLEY_STATION_TEXTURES,WAVERLEY_W35_FACE,WAVERLEY_W7_PAVING} from '../src/waverley-station-textures.ts';
import {Glsl} from './glsl.ts';

const scene=buildWaverleyScene({lighting:false}),glow=createWaverleyGlow(scene.group);
after(()=>{glow.dispose();scene.dispose();});
const fragment=(level:number,name='waverley-platform-surfaces')=>{glow.setLevel(level);const t={vertexShader:THREE.ShaderLib.lambert.vertexShader,fragmentShader:THREE.ShaderLib.lambert.fragmentShader,uniforms:{}} as unknown as THREE.WebGLProgramParametersWithUniforms;
 ((scene.group.getObjectByName(name) as THREE.Mesh).material as THREE.Material).onBeforeCompile(t,undefined as never);glow.setLevel(0);return t.fragmentShader;};
const between=(s:string,name:string)=>s.split(`// ${name}-begin`)[1]!.split(`// ${name}-end`)[0]!;

test('W35 S3: the deck carries squared repairs, stains and scuffs, never paler, quiet at distance',()=>{
 const day=fragment(0),noise=between(day,'waverley-flag-wear-functions').replace('vec2 i=floor(p),q=fract(p);','vec2 i=floor(p);vec2 q=fract(p);');
 const g=new Glsl(noise+between(day,'waverley-w35-deck')),at=(x:number,z:number,px:number)=>g.call('w35Deck',[[x,z],px],{vars:{}}) as number;
 let sum=0,dark=0,n=0,top=0,far=0;
 for(let x=120;x<150;x+=.31)for(let z=-4;z<12;z+=.29){const v=at(x,z,.004);sum+=v;if(v<.85)dark++;top=Math.max(top,v);far=Math.max(far,1-at(x,z,1.2));n++;}
 assert.ok(top<=1+1e-9,'nothing over the deck\'s own tone');assert.ok(sum/n>.9&&sum/n<.99,`mean ${(sum/n).toFixed(3)}: worn, not repainted`);
 assert.ok(dark/n>.02&&dark/n<.2,`marked share ${(dark/n).toFixed(3)}`);assert.ok(far<1e-6,'gone where a pixel is over a metre');
 const strip=fragment(0,'waverley-guidance-strip-and-canopy-soffits');assert.ok(strip.indexOf('diffuseColor.rgb *= w35Deck(')>strip.indexOf('float w35Deck(')&&strip.includes('float w35Deck('),'the guidance strip wears with it, keeping its contrast');
 assert.ok(!fragment(1,'waverley-guidance-strip-and-canopy-soffits').includes('w35Deck'),'the strip by day only');
 assert.ok(day.includes('w34Asphalt *= w35Deck('),'laid on the asphalt only');
});

test('W35 S3 night: the deck is asphalt after dark too, with no flag joints; other programs untouched',()=>{
 const night=fragment(1),day=fragment(0);
 assert.ok(!day.includes('waverley-w35-night-deck'),'the day program keeps its own asphalt');
 const order=['float flagWearNoise(','float w35Deck(','float w35Inboard = 1e9;','w35Inboard = coperD;','waverley-w35-night-deck-begin','waverleyW29JointSun *= 1.0 - w35In;','// waverley-flag-wear-end'].map(s=>night.indexOf(s));
 assert.ok(order.every((v,i)=>v>0&&(i===0||v>order[i-1]!)),`declared, read, then laid: ${order}`);
 assert.equal(night.split('float w35Deck(').length,2,'its functions there once');
 assert.equal(waverleyW35NightDeck('void main() {}'),'void main() {}');
});

test('W35 S3: the faces take a deep shadow under the lip, then a pipe on straps, clear of the shadow and the ballast',async()=>{
 const P=WAVERLEY_W35_FACE.pipe,T=WAVERLEY_STATION_TEXTURES.coursing,shade=WAVERLEY_W7_PAVING.coperShadow+WAVERLEY_W35_FACE.fade;
 assert.ok(P.at-P.r>shade&&P.at+P.r<.915,`the pipe (${P.at} m down) under the shadow (${shade} m), over the rail`);
 for(const m of [P.strap,P.collar])assert.ok(Math.abs(T.tile[0]/m-Math.round(T.tile[0]/m))<1e-9,'whole to the tile, so no seam');
 const rects:{style:unknown;a:number[]}[]=[];let style:unknown;
 const ctx=new Proxy({},{get:(_,k:string)=>/^create/.test(k)?()=>({addColorStop(){}}):(...a:number[])=>{if(k==='fillRect')rects.push({style,a});},set:(_,k:string,v)=>{if(k==='fillStyle')style=v;return true;}});
 const d=globalThis as {document?:unknown},had=d.document;d.document={createElement:()=>({width:0,height:0,getContext:()=>ctx})};
 // a fresh copy of the module: the scene above has cached this one's map as null
 try{const {stationTexture}=await import('../src/waverley-station-textures.ts'+'?w35') as typeof import('../src/waverley-station-textures.ts');assert.ok(stationTexture('coursing'));}finally{d.document=had;}
 const mh=T.px[1]/T.tile[1],tall=2*P.r*mh,tube=rects.filter(r=>r.a[0]===0&&r.a[2]===T.px[0]&&Math.abs(r.a[3]!-tall)<.01&&Math.abs(r.a[1]!-(T.px[1]-(P.at+P.r)*mh))<.01);
 assert.equal(tube.length,1,'one pipe the whole length');
 assert.equal(rects.filter(r=>r.style==='#1f1c19').length,T.tile[0]/P.strap,'its straps');
});
