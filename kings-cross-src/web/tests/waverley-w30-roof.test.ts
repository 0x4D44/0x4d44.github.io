// Wave 30, station roof (station baselines 4a847bfc s1 and s2; pass 2 after the w30 roof p1 HOLD): a capped sun glare on the near
// glass, white gables with dark bars legible by day, and the valley troughs' glow deeper with wave 21's shading and bolts kept.
import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import {addIronProfile,WAVERLEY_W8_IRON_UV,WAVERLEY_W21_STEEL,WAVERLEY_W30_GUTTER} from '../src/waverley-station-structure.ts';
import {addGableFaces,addRoofSheen,WAVERLEY_W30_GABLE,WAVERLEY_W30_GLARE} from '../src/waverley-roof.ts';
import {WAVERLEY_GABLE_FACE} from '../src/waverley-station-textures.ts';
import {DERIVATIVES,Glsl} from './glsl.ts';

const compile=(m:THREE.Material)=>{const t={vertexShader:THREE.ShaderLib.lambert.vertexShader,fragmentShader:THREE.ShaderLib.lambert.fragmentShader,uniforms:{}} as unknown as THREE.WebGLProgramParametersWithUniforms;
 m.onBeforeCompile(t,{} as THREE.WebGLRenderer);return t;};
const between=(s:string,tag:string)=>s.split(`// ${tag}-begin`)[1]!.split(`// ${tag}-end`)[0]!;

test('W30 S1: the glare is a capped gain on the glass\'s own light, by day only, with no added sun tone',()=>{
 const m=new THREE.MeshLambertMaterial();addRoofSheen(m);const fs=compile(m).fragmentShader,G=WAVERLEY_W30_GLARE;
 assert.ok(fs.indexOf('waverley-roof-w30-glare-begin')>fs.indexOf('waverley-roof-w29-glass-end'),'after wave 29');
 const block=between(fs,'waverley-roof-w30-glare');
 // p1 HOLD: the added sun colour washed the near glass (pane SD 30 -> 16, a warm cast, gables lost their edge)
 assert.ok(!/\+=/.test(block)&&!/directionalLights\[0\]\.color/.test(block),'no added tone');
 assert.match(block,/\*WAVERLEY_SHEEN_DAY;/,'faded with the day');
 assert.ok(block.includes(`mix(${G.dark.toFixed(4)},${G.peak.toFixed(4)},w30Lobe*w30Lobe)`),'dark off the lobe, peak at it');
 assert.ok(G.peak>1&&G.peak<=1.35&&G.dark<1,`peak ${G.peak}: a glare, capped so the near glass stays 50+ luma under the gables`);
});

test('W30 S1: the gables\' outward face is white with dark bars at least 2 px wide, so they read by day',()=>{
 const m=new THREE.MeshLambertMaterial();addGableFaces(m);const fs=compile(m).fragmentShader,W=WAVERLEY_W30_GABLE,F=WAVERLEY_GABLE_FACE;
 const code=new Glsl('').snippet(between(fs,'waverley-gable-w30'));
 const plain=new THREE.Color(F.plain),d=[F.out[1],-F.out[0]];
 const run=(along:number,y:number,fw:number)=>{const vars:Record<string,unknown>={vGableWorld:[d[0]!*along,y,d[1]!*along],diffuseColor:[plain.r,plain.g,plain.b,1],gableOut:1};
  const was=DERIVATIVES.width;DERIVATIVES.width=fw;try{code({vars:vars as never});}finally{DERIVATIVES.width=was;}return (vars.diffuseColor as number[])[0]!;};
 // a 12.5 px period, as the near gable from wv-roof-from-north-bridge (MEASURED ~12 px between bars on the r30a capture)
 const fw=.08,n=200,white=plain.r*W.white,bar=plain.r*W.bar;let sum=0;
 for(let i=0;i<n;i++)sum+=run(6+i/n,9,fw);
 const share=(white-sum/n)/(white-bar);
 assert.ok(share/fw>=1.9,`bars ${(share/fw).toFixed(2)} px wide on screen`);
 assert.ok(W.bar/W.white<.25,'dark bars on the white');
});

test('W30 S2: the trough\'s glow is deeper, the sole darker than the wall, and wave 21\'s shadow line and bolt groups stay in it',()=>{
 const m=new THREE.MeshLambertMaterial({vertexColors:true});addIronProfile(m);const fs=compile(m).fragmentShader,U=WAVERLEY_W8_IRON_UV,K=WAVERLEY_W21_STEEL,G=WAVERLEY_W30_GUTTER;
 const full=fs.split('// waverley-iron-profile-begin')[1]!.split('// waverley-iron-profile-end')[0]!;
 const base=full.split('// waverley-iron-w30-gutter-begin')[0]!+full.split('// waverley-iron-w30-gutter-end')[1]!;
 const [withW30,without]=[new Glsl('').snippet(full),new Glsl('').snippet(base)];
 const run=(code:ReturnType<Glsl['snippet']>,u:number,v:number)=>{DERIVATIVES.width=.002;const vars:Record<string,unknown>={vIronUv:[u,v],diffuseColor:[1,1,1,1]};const out=code({vars:vars as never});
  return {k:(vars.diffuseColor as number[])[0]!,glow:out.waverleyIronGlowK as number};};
 const at=(c:number,f:number)=>c+U.span*f,[wall,sole,under,face]=K.gutter.cls,B=K.gutter.bolts;
 for(const [c,f,u,k] of [[wall,.5,0,G.wall],[wall,B.wall[0],B.pitch/2,G.wall],[sole,.5,0,G.sole],[sole,B.sole[0],B.pitch/2,G.sole]] as const){
  const a=run(withW30,u,at(c,f)),b=run(without,u,at(c,f));
  assert.ok(Math.abs(a.glow-b.glow*k)<1e-6,`class ${c} at ${f}: glow ${a.glow} = ${k} x ${b.glow}`);
  assert.equal(a.k,b.k,'the diffuse shade as before');
 }
 // p1 HOLD: the flat troughs lost the perforated plate's bolt groups; they stay in the glow
 const on=run(withW30,B.pitch/2,at(wall,B.wall[0])).glow,off=run(withW30,0,at(wall,B.wall[0])).glow;
 assert.ok(on<off*.7,`bolts in the glow: ${on}/${off}`);
 assert.ok(G.sole<G.wall&&G.wall<1&&G.sole>=.4,'a darker soffit, never the near-black of pass 1');
 for(const c of [under,face])assert.equal(run(withW30,1,at(c,.5)).glow,run(without,1,at(c,.5)).glow,'the lip as before');
});
