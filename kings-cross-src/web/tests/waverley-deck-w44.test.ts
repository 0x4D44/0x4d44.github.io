// Wave 44, platform decks, Mound ramps and ballast (station baselines d9e12bbb s1 and s2, S3): the guidance strip's night hue, grime on
// the Mound ramps, a stone speckle on the west ballast (waverley-deck-w44.ts).
import assert from 'node:assert/strict';
import test,{after} from 'node:test';
import * as THREE from 'three';
import {buildWaverleyScene} from '../src/waverley-scene.ts';
import {createWaverleyGlow} from '../src/waverley-night.ts';
import {addTrackbedWarm} from '../src/waverley-station-structure.ts';
import {WAVERLEY_W44_BALLAST,WAVERLEY_W44_GUIDE_NIGHT,WAVERLEY_W44_GUIDE_POOL,WAVERLEY_W44_RAMP_FOOT,WAVERLEY_W44_RAMPS} from '../src/waverley-deck-w44.ts';

const scene=buildWaverleyScene({lighting:false}),glow=createWaverleyGlow(scene.group);after(()=>{glow.dispose();scene.dispose();});
const compile=(m:THREE.Material,level=0)=>{glow.setLevel(level);const t={vertexShader:THREE.ShaderLib.lambert.vertexShader,fragmentShader:THREE.ShaderLib.lambert.fragmentShader,uniforms:{}} as unknown as THREE.WebGLProgramParametersWithUniforms;
 m.onBeforeCompile(t,undefined as never);glow.setLevel(0);return t.fragmentShader;};
const mat=(name:string)=>(scene.group.getObjectByName(name) as THREE.Mesh).material as THREE.Material;
const lin=(s:number)=>s<=.04045?s/12.92:Math.pow((s+.055)/1.055,2.4);
const luma=(c:readonly number[])=>.2126*c[0]!+.7152*c[1]!+.0722*c[2]!;

test('W44 S3 1: after dark the guidance strip\'s light takes the paving\'s warm hue, inside its band; the day program untouched',()=>{
 const m=mat('waverley-guidance-strip-and-canopy-soffits'),day=compile(m,0),night=compile(m,1);
 assert.ok(!day.includes('waverley-w44-guide-night'),'not by day');
 const s=night.indexOf('waverley-w29-strip-night-begin'),at=night.indexOf('waverley-w44-guide-night-begin'),e=night.indexOf('waverley-w29-strip-night-end');
 assert.ok(s>=0&&at>s&&at<e&&at>night.indexOf('// wave 32 (WAVERLEY_W32_PAVING_LIFT)',s),'in the strip\'s band, after its fill and lift');
 // pass 2: the lamps' pool map on the strip's band, after its block, in its own night program
 const pool=night.indexOf('waverley-w44-guide-pool-begin');
 assert.ok(pool>e&&night.includes('uniform sampler2D uW44PoolMap;')&&!day.includes('waverley-w44-guide-pool'),'the pools after the strip block, after dark only');
 assert.ok(night.slice(pool).indexOf('if (vMapUv.x > 0.2143)')<night.slice(pool).indexOf('totalEmissiveRadiance +='),'the band only (the soffits keep their own)');
 assert.ok(WAVERLEY_W44_GUIDE_POOL.soft>0&&WAVERLEY_W44_GUIDE_POOL.core>0,'lit by the pools');
 // MEASURED on BASE wv-platform-5-west night: the strip 30,28,30 against the paving's 39,34,29 between pools, 55,49,44 against 68,60,49 in one
 for(const [strip,deck] of [[[30,28,30],[39,34,29]],[[55,49,44],[68,60,49]]] as const){
  const st=strip.map(x=>lin(x/255)),dk=deck.map(x=>lin(x/255)),out=st.map((x,i)=>x*WAVERLEY_W44_GUIDE_NIGHT[i]!);
  const r=luma(out)/luma(dk),warm=(c:number[])=>c[0]!/c[2]!;
  assert.ok(r>=.75&&r<=.98,`the strip ${r.toFixed(2)} of the paving: under it, no longer a dark band`);
  assert.ok(warm(out)>=.85*warm(dk),`warm as the paving (${warm(out).toFixed(2)} against ${warm(dk).toFixed(2)})`);
 }
});

test('W44 S3 2: grime on every Mound ramp, heavier toward the foot and edges, after wave 43\'s pads, day and night',()=>{
 for(const level of [0,1]){
  const fs=compile(mat('waverley-platform-surfaces'),level),at=fs.indexOf('waverley-w44-ramps-begin');
  assert.ok(at>fs.indexOf('waverley-w43-ramps-end')&&at<fs.indexOf('diffuseColor.rgb *= mix(vec3(1.0), w39K, w39Ramp);'),`in the ramp branch, after wave 43 (level ${level})`);
 }
 const R=WAVERLEY_W44_RAMPS,g=(down:number,n:number,edge:number)=>Math.min((R.base+R.foot*down)*n+R.edge*edge*n,R.max);
 // sRGB ratio of the grimed ramp to BASE's (158 mid-ramp against the parapet's 162; R-wv2-b's ends 0.65-0.97 of its parapet, MEASURED)
 const s=(k:number)=>Math.pow(1-k,1/2.2),mid=s(g(.4,1,0))*158/162,foot=s(g(1,1,0))*151/162,dirty=s(g(1,R.high,1))*151/162,clean=s(g(0,R.low,0))*158/162;
 assert.ok(mid>=.8&&mid<=.92,`mid-ramp ${mid.toFixed(2)} of the parapet`);
 assert.ok(foot<mid-.03&&foot>=.68,`the foot ${foot.toFixed(2)}, darker than the middle`);
 assert.ok(dirty>=.6&&clean<=.97,`patches from ${dirty.toFixed(2)} to ${clean.toFixed(2)}: inside the photo's range, never black`);
});

test('W44 S3 3: a stone speckle on the west ground and ballast bed, never under a pixel and a half; the sleepers none',()=>{
 for(const part of ['ground','ballast','sleepers'] as const){
  const m=new THREE.MeshLambertMaterial();addTrackbedWarm(m,part);
  const t={vertexShader:THREE.ShaderLib.lambert.vertexShader,fragmentShader:THREE.ShaderLib.lambert.fragmentShader,uniforms:{}} as unknown as THREE.WebGLProgramParametersWithUniforms;
  m.onBeforeCompile(t,undefined as never);const fs=t.fragmentShader,at=fs.indexOf('waverley-w44-ballast-begin');
  if(part==='sleepers'){assert.ok(at<0,'no speckle on the sleepers');continue;}
  assert.ok(at>fs.indexOf('waverley-trackbed-begin')&&at<fs.indexOf('waverley-trackbed-end'),`${part}: inside wave 28's west block`);
  assert.ok(fs.slice(at).includes(part==='ground'?'tbWest * tbLevel)':'tbWest)'),`${part}: west fans only${part==='ground'?', at track level':''}`);
 }
 const B=WAVERLEY_W44_BALLAST;
 assert.ok(B.px>=1.5,'a stone spans at least 1.5 px: no sub-pixel salt');
 // R-wv2-b's ballast std 29-38 luma at 85-104 (MEASURED); BASE's ground std 6: a uniform per-stone tone +-speck (std speck/sqrt(3) linear)
 const sd=B.speck/Math.sqrt(3),lo=Math.pow(1-sd,1/2.2),hi=Math.pow(1+sd,1/2.2),rel=(hi-lo)/2;
 assert.ok(rel*90>=10&&rel*90<=30,`about ${(rel*90).toFixed(0)} luma of speckle at ~90`);
 assert.ok(1-B.speck>.4,'no stone near black');
});

test('W44 pass 2: a darker, streaky lower third, a stained toe, ballast spill and a crease where each ramp meets the ground',()=>{
 for(const level of [0,1]){
  const fs=compile(mat('waverley-platform-surfaces'),level),at=fs.indexOf('waverley-w44-ramp-foot-begin');
  assert.ok(at>fs.indexOf('waverley-w44-ramps-begin')&&at<fs.indexOf('waverley-w44-ramps-end'),`after the grime, in the ramp branch (level ${level})`);
 }
 const F=WAVERLEY_W44_RAMP_FOOT,s=(k:number)=>Math.pow(k,1/2.2);
 // the scorer's lower third (MEASURED on c173f817: 124 at the toe, 145 mid-ramp, the parapet 162): R-wv2-b's darker ends 0.65 of its parapet
 const third=s(1-F.third.dark)*124/162,stained=s((1-F.third.dark)*(1-F.stain.dark))*124/162,streaky=s(1-Math.min(F.third.dark*1/((1+F.third.low)/2),.6));
 assert.ok(third>=.6&&third<=.72,`the lower third ${third.toFixed(2)} of the parapet`);
 assert.ok(stained>=.5&&stained<third,`the stained toe ${stained.toFixed(2)}, darker again, not black`);
 assert.ok(streaky<s(1-F.third.dark*F.third.low/((1+F.third.low)/2))-.08,'streaks: the dark and pale runs differ at native size');
 const sp=F.spill.tint;assert.ok(sp[0]>sp[1]&&sp[1]>sp[2]&&sp[2]>=.4,'the spill a ballast red-brown, not black');
 assert.ok(F.crease.px>=1.5&&F.crease.dark<=.5,'a crease that reads (1.5 px or more), not a black line');
 assert.ok(F.stain.wobble>0&&F.spill.wobble>0,'soft, irregular edges');
});
