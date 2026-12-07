// Wave 40, platforms (station baseline b3b73706 s1, S3): the Mound ramps near-black slabs where wv2-b shows pale concrete; at night the
// tactile strip and yellow line grey, and the far platform face near black.
import assert from 'node:assert/strict';
import test,{after} from 'node:test';
import * as THREE from 'three';
import {buildWaverleyScene} from '../src/waverley-scene.ts';
import {createWaverleyGlow} from '../src/waverley-night.ts';
import {WAVERLEY_W38_NIGHT} from '../src/waverley-w38-night.ts';
import {WAVERLEY_W39_RAMPS} from '../src/waverley-w39-platforms.ts';
import {WAVERLEY_W40_FACE,WAVERLEY_W40_RAMPS,WAVERLEY_W40_TACTILE,afterMark,waverleyW40RampLuma,waverleyW40TactileNightGlsl} from '../src/waverley-platforms-w40.ts';
import {Glsl} from './glsl.ts';

const scene=buildWaverleyScene({lighting:false}),glow=createWaverleyGlow(scene.group);
after(()=>{glow.dispose();scene.dispose();});
const mesh=(name:string)=>scene.group.getObjectByName(name) as THREE.Mesh;
const compile=(name:string,level:number)=>{glow.setLevel(level);const t={vertexShader:THREE.ShaderLib.lambert.vertexShader,fragmentShader:THREE.ShaderLib.lambert.fragmentShader,uniforms:{}} as unknown as THREE.WebGLProgramParametersWithUniforms;
 (mesh(name).material as THREE.Material).onBeforeCompile(t,undefined as never);glow.setLevel(0);return t;};
const luma=(c:readonly number[])=>.2126*c[0]!+.7152*c[1]!+.0722*c[2]!;
const hue=(c:readonly number[])=>{const [r,g,b]=c as [number,number,number],mx=Math.max(r,g,b),mn=Math.min(r,g,b),d=mx-mn||1e-9;
 const h=mx===r?((g-b)/d)%6:mx===g?(b-r)/d+2:(r-g)/d+4;return (h*60+360)%360;};
const srgb=(c:readonly number[])=>c.map(x=>x<=.0031308?12.92*x:1.055*Math.pow(x,1/2.4)-.055);

test('W40 S3 1: every Mound ramp pale concrete at the photo\'s ramp-to-deck ratio, not a near-black slab',()=>{
 const [lo,hi]=waverleyW40RampLuma(),R=WAVERLEY_W40_RAMPS;
 assert.ok(lo>=R.luma[0]-.01&&hi<=R.luma[1]+.01,`ramp/deck luma ${lo.toFixed(2)}-${hi.toFixed(2)} within R-wv2-b's ${R.luma.join('-')}`);
 // Re-pinned wave 43 ramps pass 3 (deliberate, same form; the lead's ask on the w43-ramps p1 score: with every ramp term taking the 1:24
 // ramps again they read uniformly 0.6-0.7, darker than R-wv2-b's concrete ends at 0.75-1.0; the dark only for the tarmac patches,
 // waverley-ramps-w43.ts). Was R.luma[0]>=.55&&R.luma[1]<=.75 ('0.6-0.7').
 assert.ok(R.luma[0]>=.7&&R.luma[1]<=1.05,'concrete ends 0.75-1.0 of the deck, not near black and not above it (R-wv2-b, the w43-ramps p1 score)');
 assert.ok(WAVERLEY_W39_RAMPS.patchShare===0&&WAVERLEY_W39_RAMPS.toeTone[1]<1,'no blotchy patches; every foot darker than the deck');
});

test('W40 S3 2: after dark the tactile strip keeps its own buff-yellow hue, a little above the lit deck; day programs untouched',()=>{
 assert.ok(!compile('waverley-platform-tactile',0).fragmentShader.includes('w40'),'by day');
 const fs=compile('waverley-platform-tactile',1).fragmentShader;
 assert.ok(fs.indexOf('waverley-w40-tactile-night-begin')>fs.indexOf('waverley-w39-strip-night-end')&&fs.indexOf('waverley-w39-strip-night-end')>0,'after wave 39\'s strip block');
 // a buff-yellow albedo under the lamps' amber: the strip's hue stays near its albedo's, not the lamp's
 const albedo=[.62,.5,.24],lamp=WAVERLEY_W38_NIGHT.lamp,lit=albedo.map((a,i)=>.02*a*lamp[i]!);
 const vars:Record<string,unknown>={diffuseColor:[...albedo,1],uW40Level:1,rlDirect:[0,0,0],rlIndirect:[0,0,0],totalEmissiveRadiance:lit};
 new Glsl('').run(waverleyW40TactileNightGlsl().replaceAll('reflectedLight.directDiffuse','rlDirect').replaceAll('reflectedLight.indirectDiffuse','rlIndirect'),{vars:vars as never});
 const out=vars.totalEmissiveRadiance as number[],ha=hue(srgb(albedo)),hl=hue(srgb(lit)),ho=hue(srgb(out));
 assert.ok(Math.abs(ho-ha)<Math.abs(hl-ha)*.35,`hue ${ho.toFixed(1)} near the albedo's ${ha.toFixed(1)}, not the lamp-lit ${hl.toFixed(1)}`);
 const k=luma(out)/luma(lit);assert.ok(k>1.3&&k<2,`the strip ${k.toFixed(2)} times its old light (BASE: 28 luma against the deck's 33-35 in one view, 56 against 35 in another; day 1.23 times)`);
 assert.ok(WAVERLEY_W40_TACTILE.keep<1&&WAVERLEY_W40_TACTILE.sat<=1.4,'a touch of the warm light kept; no garish yellow');
});

test('W40 S3 3: after dark the faces an even dark grey fill, no pools, off the pipe\'s highlight, well under the deck',()=>{
 assert.ok(!compile('waverley-platform-faces',0).fragmentShader.includes('w40'),'by day');
 const s=compile('waverley-platform-faces',1),fs=s.fragmentShader;
 assert.ok(fs.indexOf('waverley-w40-face-night-begin')>fs.indexOf('waverley-w39-face-night-end')&&fs.indexOf('waverley-w39-face-night-end')>0,'after wave 39\'s face block');
 assert.ok('uW40Level' in s.uniforms&&!fs.includes('uW39PoolMap'),'even: no pool map on the faces');
 assert.ok(fs.includes('float w40Pipe'),'eased off the painted pipe (wave 39 pass 5: glossy streaks)');
  const W=WAVERLEY_W40_FACE,block=fs.slice(fs.indexOf('waverley-w40-face-night-begin'),fs.indexOf('waverley-w40-face-night-end'));
 assert.ok(!block.includes('diffuseColor'),'a flat warm grey, not the map: its pale beds and painted pipe highlight streaked (the p1-cmp score)');
 const k=W.fill*luma(W.grey);assert.ok(k>=.001&&k<=.003,`the fill ${k.toFixed(4)}: about 15-25 luma after the night exposure (p4 MEASURED: .027 read 60-68), under the deck and the ballast`);
 assert.ok(W.topKeep<=.5&&W.top>=.15&&W.top<=.2&&W.pipeKeep<=.2,'darker in the top 0.15-0.2 m under the lip; nothing on the pipe');
 assert.ok(W.grey[0]>=W.grey[1]&&W.grey[1]>=W.grey[2],'warm');
 assert.equal(afterMark('void main() {}','// x-end','y'),'void main() {}');
});
