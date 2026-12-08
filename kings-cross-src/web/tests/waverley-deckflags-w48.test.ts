// Wave 48, platform deck flags (both station baselines f3d31027, S3: "the deck flags are a very even pale grey under the roof"): each
// flag its own tone, a few stained, the rims darker; vertical soot streaks up the faces (waverley-deckflags-w48.ts).
import assert from 'node:assert/strict';
import test,{after} from 'node:test';
import * as THREE from 'three';
import {buildWaverleyScene} from '../src/waverley-scene.ts';
import {createWaverleyGlow} from '../src/waverley-night.ts';
import {WAVERLEY_W48_DECKFLAGS,WAVERLEY_W48_STREAKS} from '../src/waverley-deckflags-w48.ts';

test('W48 S3 1: the paving carries the per-flag tone, stains and rims after wave 42\'s deck, day and night, faded with distance',()=>{
 const scene=buildWaverleyScene({lighting:false}),glow=createWaverleyGlow(scene.group);after(()=>{glow.dispose();scene.dispose();});
 const m=(scene.group.getObjectByName('waverley-platform-surfaces') as THREE.Mesh).material as THREE.Material;
 for(const level of [0,1]){glow.setLevel(level);
  const t={vertexShader:THREE.ShaderLib.lambert.vertexShader,fragmentShader:THREE.ShaderLib.lambert.fragmentShader,uniforms:{}} as unknown as THREE.WebGLProgramParametersWithUniforms;
  m.onBeforeCompile(t,undefined as never);glow.setLevel(0);const fs=t.fragmentShader;
  assert.ok(fs.indexOf('waverley-w48-deckflags-begin')>fs.indexOf('waverley-w42-deck-end')&&fs.indexOf('waverley-w42-deck-end')>0,`after wave 42's deck (level ${level})`);
  assert.equal(fs.split('waverley-w48-deckflags-begin').length,2,'laid once');
  assert.ok(fs.includes("w48Level")&&fs.includes("w48Near")&&fs.includes("waverleyW42CoperD / ")&&fs.includes('w48Sd')&&fs.includes('w48RimNear'),'level deck only, faded, stains, rims gated by pixels');
  // fwidth outside the non-uniform branch
  const b=fs.slice(fs.indexOf('waverley-w48-deckflags-begin'));
  const blk=b.slice(0,b.indexOf('waverley-w48-deckflags-end'));
  assert.ok(!blk.includes('vMapUv')&&blk.includes('waverleyW42EdgeDir'),'cells keyed in the track edge\'s frame (square to the platform, on wave 42\'s joints), not the world-square map UV (p1 HOLD: rhombi across the joints)');
  assert.ok(b.indexOf('fwidth')<b.indexOf('if (w48Near > 0.0)')&&b.indexOf('fwidth',b.indexOf('if (w48Near > 0.0)'))<0,'derivatives taken before the branch');
 }
 assert.ok(m.customProgramCacheKey().includes('waverley-w48-deckflags'),'its own program key');
 const D=WAVERLEY_W48_DECKFLAGS;
 assert.ok(D.group.amp>=.06&&D.group.amp<=.13&&D.own.amp<=D.group.amp*.6,'flag tones drift in groups (a flag\'s own tone the lesser share): wave 26\'s .11 per flag read as a patchwork');
 assert.ok(D.stain.share<=.15&&D.stain.dark[1]<=.18&&D.stain.keep>=.4,'a few soft stains, not paint (p1 HOLD: R-wv1-b is pale and only gently uneven)');
 assert.ok(D.fade[1]>=.25&&D.rim.px[0]>=1,'gone where a flag covers few pixels; the rim never under a pixel');
});

test('W48 S3 2: soot streaks up the face from its foot, on their own stream, darkest at the foot',async()=>{
 type Stop=[number,string];const stops:Stop[]=[],rects:{style:string}[]=[];let style='';
 const ctx=new Proxy({},{get:(_,k:string)=>/^create/.test(k)?()=>({addColorStop:(o:number,c:string)=>stops.push([o,c]),toString:()=>'grad'}):(...a:number[])=>{if(k==='fillRect')rects.push({style});void a;},
  set:(_,k:string,v)=>{if(k==='fillStyle')style=String(v);return true;}});
 const d=globalThis as {document?:unknown},had=d.document;d.document={createElement:()=>({width:0,height:0,getContext:()=>ctx})};
 try{const {stationTexture}=await import('../src/waverley-station-textures.ts'+'?w48') as typeof import('../src/waverley-station-textures.ts');assert.ok(stationTexture('coursing'));}
 finally{d.document=had;}
 const S=WAVERLEY_W48_STREAKS,foot=stops.filter(([o,c])=>o===0&&c.startsWith(`rgba(${S.rgb},`)),top=stops.filter(([o,c])=>o===1&&c===`rgba(${S.rgb},0)`);
 assert.equal(foot.length,S.n,`${foot.length} streaks`);assert.equal(top.length,S.n,'each fades to nothing upward');
 assert.ok(foot.every(([,c])=>Number(c.match(/,([\d.]+)\)$/)![1])>=S.alpha[0]-1e-9),'darkest at the foot');
 assert.ok(S.alpha[0]>=.35,'dark enough at the foot to read at 1x (p1: invisible)');
 assert.ok(rects.length>0&&S.reach[0]>.55,'each streak longer than the wave-47 drifts (.25-.55 of the height)');
 assert.ok(!([5150,4748] as number[]).includes(S.seed),'not the map\'s shared streams');
});
