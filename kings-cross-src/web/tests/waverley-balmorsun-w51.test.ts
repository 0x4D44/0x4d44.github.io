// Wave 51 Balmoral sunlit weathering (waverley-balmorsun-w51.ts; F6, F1; frontage baselines 53eef0fc and the W50 balmorcourse p1 score):
// the facade's sunlit Mound faces sooted by day (course bands, sill washes, fine drips; pass 3: no free patches, warm brown soot), W28's wide streaks off
// the facade's walls, and the street fronts, openings, far views and the night untouched.
import assert from 'node:assert/strict';
import test,{after} from 'node:test';
import * as THREE from 'three';
import {BALMORAL_LEVELS as L} from '../src/waverley-frontage-balmoral.ts';
import {BALMORAL_W28,balmoralStone28} from '../src/waverley-frontage-tone.ts';
import {BALMORAL_W49_SOOT} from '../src/waverley-balmoral-w49.ts';
import {BALMORAL_W51 as W,balmoralSunW51,dripW51,openW51,sootW51} from '../src/waverley-balmorsun-w51.ts';
import {buildWaverleyScene} from '../src/waverley-scene.ts';
import {createWaverleyGlow} from '../src/waverley-night.ts';
import {lightWaverleyNight} from '../src/station-weather.ts';
import {DERIVATIVES,Glsl,Mat,type Value} from './glsl.ts';

const strip=(s:string,tag:string)=>s.split(`// ${tag}-begin`)[1]!.split(`// ${tag}-end`)[0]!.replace(/^\s*#.*$/gm,'').replaceAll('hemisphereLights[0].skyColor','sky');
const I4=new Mat(4,[1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1]),H=L.below+L.cornice,AT=BALMORAL_W49_SOOT.soot.at;
const code=strip(balmoralSunW51('1.0',{below:L.below,cornice:L.cornice,bay:L.bay}),'balmoral-sun-51');
/** the block's factor (green, on a grey stone) at `u` m along, `y` m over the street, world normal `n`, `px` m a pixel up the wall */
const run=(u:number,y:number,n:number[],o:{px?:number;sky?:number}={})=>{DERIVATIVES.width=(o.px??.12)/H;const s=o.sky??.7;
 const vars:Record<string,Value>={diffuseColor:[.4,.4,.4,1],vNormal:n,viewMatrix:I4,vMapUv:[u/L.bay,(y+L.below)/H],sky:[s,s,s]};
 try{new Glsl('').run(code,{vars});}finally{DERIVATIVES.width=.002;}return (vars.diffuseColor as number[]);};
/** the twin's green factor (the soot's factor to green's power) */
const twin=(u:number,y:number,px=.12)=>Math.max(1-sootW51(u,y,px,L.cornice,L.bay),.001)**W.warm[1];

const scene=buildWaverleyScene({lighting:false}),undo=lightWaverleyNight(scene.group,.6),glow=createWaverleyGlow(scene.group);
after(()=>{glow.dispose();undo();scene.dispose();});
const source=(name:string,level:number)=>{glow.setLevel(level);const m=(scene.group.getObjectByName(name) as THREE.Mesh).material as THREE.Material;
 const sh={vertexShader:THREE.ShaderLib.lambert.vertexShader,fragmentShader:THREE.ShaderLib.lambert.fragmentShader,uniforms:{}};
 m.onBeforeCompile(sh as never,undefined as never);return sh.fragmentShader;};

test('wave 51 F6: the GLSL matches its twin on the south and west faces, near and at the Waverley Bridge east range',()=>{
 let n=0;
 for(const [u,y] of [[1.3,3.1],[7.7,12.5],[15.2,16.4],[33.3,20.0],[48.1,24.7],[2.1,20.0],[9.9,8.0]] as [number,number][])for(const px of [.12,.33]){
  if(openW51(u,y,L.bay))continue;
  const t=twin(u,y,px);assert.ok(Math.abs(run(u,y,[0,0,1],{px})[1]!/.4-t)<2e-3,`south (${u}, ${y}) at ${px} m/px: ${(run(u,y,[0,0,1],{px})[1]!/.4).toFixed(4)} against ${t.toFixed(4)}`);
  assert.ok(Math.abs(run(u,y,[-1,0,0],{px})[1]!/.4-t)<2e-3,'the west face alike');n++;}
 assert.ok(n>=12,`${n} points`);
});

test('wave 51 F6 (pass 3): the clean stone keeps BASE\'s value (no lift, no free patches); soot that reads under the courses; warm brown-black, not grey',()=>{
 const v:number[]=[];for(let u=.05;u<120;u+=.29)for(let y=.05;y<L.cornice;y+=.13){if(!openW51(u,y,L.bay))v.push(1-sootW51(u,y,.12,L.cornice,L.bay));}
 v.sort((a,b)=>a-b);const p10=v[Math.floor(v.length*.1)]!,p50=v[Math.floor(v.length*.5)]!,top=v[v.length-1]!;
 assert.ok(top<=1&&p50>.93,`the body held: p50 ${p50.toFixed(3)}, max ${top.toFixed(3)}`);
 assert.ok(p10<.7*p50&&p10>.3,`soot that reads, not black: p10 ${p10.toFixed(3)}`);
 // mid-storey between the bands, a window's width off any sill: untouched by any noise
 let clean=0,n=0;for(let u=.05;u<120;u+=.05){const s0=sootW51(u,14.6,.12,L.cornice,L.bay);if(s0<.08)clean++;n++;}
 assert.ok(clean/n>.4,`most of a mid-storey row clean: ${(clean/n).toFixed(2)}`);
 // a honey stone under a course: warmer, blue down more than red (the Mound's stone (160,140,116) toward (60,54,35))
 DERIVATIVES.width=.12/H;const vars:Record<string,Value>={diffuseColor:[.36,.26,.17,1],vNormal:[0,0,1],viewMatrix:I4,vMapUv:[7.7/L.bay,(AT[2]!-.05+L.below)/H],sky:[.7,.7,.7]};
 try{new Glsl('').run(code,{vars});}finally{DERIVATIVES.width=.002;}
 const c=vars.diffuseColor as number[];assert.ok(c[0]!<.36*.5,`darker: R ${c[0]!.toFixed(3)}`);
 assert.ok(c[2]!/c[0]!<.17/.36&&c[1]!/c[0]!>.26/.36*.97,`warm brown, not grey or violet: B/R ${(c[2]!/c[0]!).toFixed(3)} G/R ${(c[1]!/c[0]!).toFixed(3)}`);
});

test('wave 51 F6: a soot band under every course at least 3 px deep at the Waverley Bridge east range; drips sharp at the top, fading down and fine',()=>{
 const rowMean=(y:number,px:number)=>{let s=0,c=0;for(let u=.05;u<120;u+=.07){if(openW51(u,y,L.bay))continue;s+=1-sootW51(u,y,px,L.cornice,L.bay);c++;}return s/c;};
 for(const a of AT.slice(1)){assert.ok(rowMean(a-.05,.12)<.75*rowMean(a-1.6,.12),`under ${a} m, near: ${(rowMean(a-.05,.12)/rowMean(a-1.6,.12)).toFixed(3)}`);
  // at 0.33 m a pixel (wv-waverley-bridge-east): still banded two pixels (0.66 m) under the course
  assert.ok(rowMean(a-.33*2,.33)<.8*rowMean(a-1.6,.33),`under ${a} m, far: ${(rowMean(a-.33*2,.33)/rowMean(a-1.6,.33)).toFixed(3)}`);}
 // a drip: find a column with one and walk down it (the drip term alone; the patches and sill washes vary under it)
 const D=W.drip,y0=AT[3]!;let seen=0;
 for(let c=0;c<200&&seen<5;c++){let best=0,bu=0;for(let x=c*D.cell;x<(c+1)*D.cell;x+=.01){const v=dripW51(x,y0-.6,.12);if(v>best){best=v;bu=x;}}
  if(best<.15)continue;
  const at=(d:number)=>dripW51(bu,y0-d,.12);
  assert.ok(at(.02)>=at(.3)&&at(.3)>at(1.0)&&at(1.0)>at(1.8)-1e-9&&at(.02)>.3,`sharp at the top, fading down: ${at(.02).toFixed(3)} ${at(.3).toFixed(3)} ${at(1.0).toFixed(3)} ${at(1.8).toFixed(3)}`);
  // fine: under 0.35 m wide at half depth
  let w=0;for(let x=bu-.6;x<bu+.6;x+=.01)if(dripW51(x,y0-.6,.12)>.5*best)w+=.01;
  assert.ok(w<.35,`a fine streak: ${w.toFixed(2)} m wide at half depth`);seen++;}
 assert.ok(seen>=3,`${seen} drips found`);
});

test('wave 51: the street fronts, roofs, openings, far views, the night and below the street untouched',()=>{
 const same=(c:number[])=>c.slice(0,3).every(v=>Math.abs(v-.4)<1e-9);
 assert.ok(same(run(7.7,12.5,[0,0,-1])),'the north front');assert.ok(same(run(7.7,12.5,[1,0,0])),'the east front');
 assert.ok(same(run(7.7,12.5,[0,1,0])),'a roof face');
 assert.ok(same(run(10*L.bay+L.bay/2,14.2,[0,0,1])),'a window opening');
 assert.ok(same(run(7.7,12.5,[0,0,1],{px:3})),'far');
 assert.ok(same(run(7.7,12.5,[0,0,1],{sky:.1})),'by night');
 assert.ok(same(run(7.7,-4,[0,0,1])),'below the street');
 assert.ok(!same(run(7.7,12.5,[0,0,1])),'but the south face is sooted');
});

test('wave 51: W28\'s wide streaks off the facade\'s walls only; the paint keeps them',()=>{
 assert.equal(BALMORAL_W28.facadeStreak,0);
 const fac=balmoralStone28('1.0',10,{cornice:L.cornice,bay:L.bay}),paint=balmoralStone28('1.0',10,false);
 assert.ok(fac.includes('qK *= mix(1.0,qK0,qMound*0.0000);'),'the facade\'s streak weight 0');
 assert.ok(paint.includes('qK *= mix(1.0,qK0,qMound);'),'the paint\'s kept');
});

test('wave 51: the day facade program carries the block once, after W50\'s; the night program none of it',()=>{
 const day=source('waverley-balmoral-facade',0),night=source('waverley-balmoral-facade',1);
 assert.equal(day.split('// balmoral-sun-51-begin').length,2);
 assert.ok(day.indexOf('// balmoral-sun-51-begin')>day.indexOf('// balmoral-course-50-end'));
 assert.ok(!night.includes('balmoral-sun-51'),'the night program keeps its bytes');
 assert.ok(!source('waverley-balmoral-tower',0).includes('balmoral-sun-51'),'the tower untouched');
});
