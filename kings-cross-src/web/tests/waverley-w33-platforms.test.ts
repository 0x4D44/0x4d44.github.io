// Wave 33, platforms (station baselines fe31e32c, S3, both scorers: gap 1 "the roof shadow on the deck is a very regular rectangular
// grid", wv-platform-5-west x 300-1280, y 480-800, where R-wv1-b's is irregular bars; gap 2 "the platform faces carry a streaky
// repeating texture", wv-platform-11-east x 680-1280, y 470-650). The shader's logic is run as in waverley-w31-light.test.ts.
import assert from 'node:assert/strict';
import test from 'node:test';
import * as THREE from 'three';
import {waverleyW30SunGlsl,WAVERLEY_W30_SUN,WAVERLEY_W33_SUN} from '../src/waverley-w30-sun.ts';
import {WAVERLEY_ROOF_PROFILE} from '../src/waverley-roof.ts';
import {WAVERLEY_STATION_TEXTURES} from '../src/waverley-station-textures.ts';
import {DERIVATIVES,Glsl,Sampler,type Value} from './glsl.ts';

const L=new THREE.Vector3(205,571,348).normalize().toArray(),deck=.915;
const env={vars:{uW30SunCover:new Sampler(null),uW30SunRect:[-1000,-1000,1/2000,1/2000]},fns:{texture2D:()=>[1,0,0,1],mod:(a:Value,b:Value)=>{const x=a as number,y=b as number;return x-y*Math.floor(x/y);}}};
const glsl=(coarse:boolean)=>{const g=new Glsl(waverleyW30SunGlsl(0,0,coarse));return (p:number[])=>g.call('w30RoofSun',[p,L,1],env) as number;};
const sun=glsl(false);
// 3 m of deck along x from x0 at z, every 2 cm
const strip=(x0:number,z:number,at=sun)=>{const out:number[]=[];for(let x=x0;x<x0+3;x+=.02)out.push(at([x,deck,z]));return out;};
const differ=(a:number[],b:number[])=>a.filter((v,i)=>Math.abs(v-b[i]!)>.2).length/a.length;

test('W33 S3 1: the deck\'s shadow is not one ruled grid: a rafter bay (6 m on, every member\'s period) and a furrow on draw their own bars',()=>{
 DERIVATIVES.width=.002;
 // Every member's period divides 6 m in z (rafters 3 m, frames 0.4 m) and one pitch in x: wave 31 drew the same pattern there exactly.
 let z6=0,xp=0,n=0;
 for(const z of [.35,1.1,1.85,2.45]){z6+=differ(strip(36,z),strip(36,z+6));xp+=differ(strip(36,z),strip(36+WAVERLEY_ROOF_PROFILE.pitch,z));n++;}
 assert.ok(z6/n>.1,`a bay 6 m on differs at ${(z6/n).toFixed(3)} of the deck (wave 31: 0)`);
 assert.ok(xp/n>.1,`a furrow on differs at ${(xp/n).toFixed(3)} of the deck (wave 31: 0)`);
});

test('W33 S3 1: the bars are of mixed widths, and the density stays',()=>{
 DERIVATIVES.width=.002;
 // the frames' own bars: shade runs (under 0.8 of the sun) along x up to 14 cm wide, sampled every centimetre
 const widths:number[]=[];let sum=0,m=0;
 for(let z=.05;z<12;z+=.29){let run=0;for(let x=36;x<39;x+=.01){const v=sun([x,deck,z]);sum+=v;m++;if(v<.8)run++;else{if(run>0&&run<=14)widths.push(run);run=0;}}}
 const mean=widths.reduce((a,b)=>a+b,0)/widths.length,sd=Math.sqrt(widths.reduce((a,b)=>a+(b-mean)**2,0)/widths.length);
 assert.ok(sd/mean>.11,`bar widths vary: spread ${(sd/mean).toFixed(3)} of their mean ${mean.toFixed(1)} cm (wave 31: 0.070, one width)`);
 assert.ok(Math.abs(sum/m-WAVERLEY_W30_SUN.mean)<.05,`the deck's average ${(sum/m).toFixed(3)} still the far mean ${WAVERLEY_W30_SUN.mean}`);
});

test('W33 S3 2: the faces take the frames and purlins at their mean, so no fine streaks, and their average as the deck\'s',()=>{
 DERIVATIVES.width=.002;const face=glsl(true);
 // upright strips of face under the coper: y from the ballast toward the deck, x along 3 m (the first 1.2 m clear of the gutter girders)
 let fine=0,coarse=0,k=0,a=0,b=0,n=0;
 for(let z=.05;z<6;z+=.37)for(let y=.1;y<.8;y+=.2){const s:number[]=[],c:number[]=[];for(let x=36.4;x<39.4;x+=.02){s.push(sun([x,y,z]));c.push(face([x,y,z]));}
  fine+=Math.max(...s.slice(0,60))-Math.min(...s.slice(0,60));coarse+=Math.max(...c.slice(0,60))-Math.min(...c.slice(0,60));k++;
  for(let i=0;i<s.length;i++){a+=s[i]!;b+=c[i]!;n++;}}
 assert.ok(fine/k>.3,`the deck shader draws the fine bars there: ${(fine/k).toFixed(3)}`);
 assert.ok(coarse/k<.12,`the face's shade over 1.2 m clear of the girders is near flat: ${(coarse/k).toFixed(3)}`);
 assert.ok(Math.abs(a/n-b/n)<.06,`the face's average kept: ${(a/n).toFixed(3)} -> ${(b/n).toFixed(3)}`);
 assert.ok(WAVERLEY_W33_SUN.face>=.35,'past the purlins\' fade (WAVERLEY_W31_SUN.purlinFar)');
});

test('W33 S3 2: the face\'s coursing map repeats every 14.4 m at the same resolution, not every 3.6 m',()=>{
 const T=WAVERLEY_STATION_TEXTURES.coursing;
 assert.ok(T.tile[0]>=14.4,`tile ${T.tile[0]} m`);
 // wave 52 pass 2 re-pin (the facesharp p1 score: "near the camera the face is blurry and pixel-blocky, a few texels per block"): twice wave 6's
 // 384 px in 3.6 m, so the near blocks' joints stay crisp; the 14.4 m repeat this test is about is kept
 // refit (wave 52, waverley-furniture.test.ts:118 caps each side at 2048): 2048 px along the 14.4 m tile, 4/3 of wave 6's density
 assert.ok(Math.abs(T.px[0]/T.tile[0]-4/3*384/3.6)<1,'4/3 the pixels a metre of wave 6\'s 384 px in 3.6 m');
});
