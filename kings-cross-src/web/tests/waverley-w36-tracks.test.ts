import assert from 'node:assert/strict';
import test,{after} from 'node:test';
import * as THREE from 'three';
import {material} from '../src/materials.ts';
import {buildWaverleyScene} from '../src/waverley-scene.ts';
import {createWaverleyGlow} from '../src/waverley-night.ts';
import {WAVERLEY_W28_TRACKBED} from '../src/waverley-station-structure.ts';
import {WAVERLEY_W36_TRACKS} from '../src/waverley-w36-tracks.ts';

const compile=(m:THREE.Material)=>{const t={vertexShader:THREE.ShaderLib.lambert.vertexShader,fragmentShader:THREE.ShaderLib.lambert.fragmentShader,uniforms:{}} as unknown as THREE.WebGLProgramParametersWithUniforms;
 m.onBeforeCompile(t,undefined as never);return t;};
const luma=(h:number)=>{const c=new THREE.Color(h);return .2126*c.r+.7152*c.g+.0722*c.b;};
const scene=buildWaverleyScene({lighting:false}),glow=createWaverleyGlow(scene.group);
after(()=>{glow.dispose();scene.dispose();});
const mat=(name:string)=>(scene.group.getObjectByName(name) as THREE.Mesh).material as THREE.MeshLambertMaterial;

test('W36 tracks day: under the shed dark sleepers and darker ballast, its stones laid by world x, z; bright rail heads; the shared materials (King\'s Cross, Perth) untouched',()=>{
 const T=WAVERLEY_W36_TRACKS,W=WAVERLEY_W28_TRACKBED.west;
 for(const [name,shared] of [['waverley-sleepers','concrete'],['waverley-ballast','ballast'],['waverley-rail-heads','steel']] as const)assert.notEqual(mat(name),material(shared),`${name} a clone`);
 assert.equal(mat('waverley-sleepers-far'),mat('waverley-sleepers'),'the far sleepers share the near ones\' material');
 // the shared materials King's Cross (track.ts) and Perth (perth-station.ts) draw keep their colours and programs
 assert.equal((material('concrete') as THREE.MeshLambertMaterial).color.getHex(),0x8e8e8a);
 assert.equal((material('steel') as THREE.MeshLambertMaterial).color.getHex(),0x3d4650);
 assert.equal((material('ballast') as THREE.MeshLambertMaterial).color.getHex(),0x5f5b54);
 for(const shared of ['concrete','steel','ballast'] as const)assert.ok(!compile(material(shared)).fragmentShader.includes('w36'),`${shared}: no wave-36 code`);
 assert.equal(mat('waverley-rail-heads').color.getHex(),T.rail);assert.ok(luma(T.rail)>3*luma(0x3d4650),'rail heads bright');
 for(const part of ['ballast','sleepers'] as const){
  const fs=compile(mat(part==='ballast'?'waverley-ballast':'waverley-sleepers')).fragmentShader;
  assert.ok(fs.includes(`waverley-w36-trackbed-begin (WAVERLEY_W36_TRACKS.${part})`),part);
  assert.ok(fs.includes(`float w36Shed = smoothstep(${W[1].toFixed(4)}, ${W[0].toFixed(4)}, w36World.x);`),`${part}: east of the ramp, where wave 28's west tint stops`);
 }
 // R-wv1-b's trackbed 0.51 of the platform's luma, BASE 1.15: the sleepers (concrete 0x8e8e8a) and the ballast (map average 0x5f5b54) well down
 const lin=(h:number,k:readonly number[])=>{const c=new THREE.Color(h);return .2126*c.r*k[0]!+.7152*c.g*k[1]!+.0722*c.b*k[2]!;};
 const sl=lin(0x8e8e8a,T.sleepers),ba=lin(0x5f5b54,T.ballast);
 assert.ok(sl<.35*luma(0x8e8e8a)&&ba<.5*luma(0x5f5b54),'both well down');
 assert.ok(sl>ba&&sl<2.2*ba,'sleepers a step over the ballast, not pale slabs');
 // the ribbon's UVs are its corners' own world x, z, so the stones do not smear across the track
 const g=(scene.group.getObjectByName('waverley-ballast') as THREE.Mesh).geometry,p=g.getAttribute('position'),uv=g.getAttribute('uv');
 for(let i=0;i<p.count;i+=97){assert.ok(Math.abs(uv.getX(i)-p.getX(i))<1e-3&&Math.abs(uv.getY(i)-p.getZ(i))<1e-3,`vertex ${i}`);}
});

test('W36 tracks day: under the shed the sleepers fade into the ballast where their pitch aliases',()=>{
 const fs=compile(mat('waverley-sleepers')).fragmentShader,T=WAVERLEY_W36_TRACKS;
 assert.ok(fs.includes('float w36Far = smoothstep(') && fs.includes('w36Shed * w36Far'));
 assert.ok(T.fade[0]<T.fade[1]&&T.fade[0]>=.65/20,'faded only under about 20 px a sleeper pitch');
 // faded, a sleeper takes about the ballast's tone
 const lin=(h:number,k:readonly number[])=>{const c=new THREE.Color(h);return .2126*c.r*k[0]!+.7152*c.g*k[1]!+.0722*c.b*k[2]!;};
 const faded=lin(0x8e8e8a,T.sleepers.map((k,i)=>k*T.far[i]!)),ba=lin(0x5f5b54,T.ballast);
 assert.ok(faded>.8*ba&&faded<1.25*ba,`faded ${faded} against ballast ${ba}`);
 assert.ok(!compile(mat('waverley-ballast')).fragmentShader.includes('w36Far'),'the sleepers only');
});

test('W36 tracks night: the shed\'s tracks and steel greyed, in their own night program only; the Mound fill falls toward the eye',()=>{
 for(const [name,mark] of [['waverley-ballast','trackbed'],['waverley-sleepers','trackbed'],['waverley-rail-heads','trackbed'],['waverley-roof-ironwork','steel'],['waverley-columns-and-furniture','steel']] as const){
  const m=mat(name);
  glow.setLevel(0);const day=compile(m).fragmentShader,dayKey=m.customProgramCacheKey();
  glow.setLevel(1);const night=compile(m).fragmentShader;
  assert.ok(!day.includes(`waverley-w36-${mark}-night`),`${name}: the day program has no wave-36 night code`);
  assert.ok(!day.includes('uW36NightLevel'),`${name}: day untouched`);
  assert.ok(night.includes(`waverley-w36-${mark}-night-begin`),`${name}: night code`);
  assert.notEqual(m.customProgramCacheKey(),dayKey,`${name}: its own night program`);
 }
 glow.setLevel(1);
 const tb=compile(mat('waverley-ballast')).fragmentShader;
 assert.ok(tb.includes(`smoothstep(${WAVERLEY_W28_TRACKBED.west[1].toFixed(4)}, ${WAVERLEY_W28_TRACKBED.west[0].toFixed(4)}, w36World.x) * uW36NightLevel`),'under the shed only, east of the Mound ramp');
 const N=WAVERLEY_W36_TRACKS.night;
 assert.ok(N.fill[0]>N.fill[2]&&N.fill.every(k=>k<=.15),'a warm fill (a share of the surface\'s own colour), not a wash');assert.ok(N.moon>.5&&N.keep<1&&N.steel>.5&&N.steel<=1);
 assert.ok(tb.includes('mix(0.6000, 1.0, smoothstep(-250.0000, -80.0000, tbnWorld.x))'),'the west fill falls toward the Mound');
 assert.ok(N.mound.low>=.3&&N.mound.at[1]<=WAVERLEY_W28_TRACKBED.west[0],'never near-black; full at the platform ends');
 glow.setLevel(0);
});
