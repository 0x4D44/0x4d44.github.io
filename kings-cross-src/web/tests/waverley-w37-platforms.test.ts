// Wave 37, platforms (station baselines af54d1be s1 and s2, S3: the coper stark white, the deck's wear soft blotches with no grit, the
// Mound ramps pale with painted edges). Night faces: a fill tried and withdrawn (pass 3).
import assert from 'node:assert/strict';
import test,{after} from 'node:test';
import * as THREE from 'three';
import {buildWaverleyScene} from '../src/waverley-scene.ts';
import {createWaverleyGlow} from '../src/waverley-night.ts';
import {WAVERLEY_W37_COPER,WAVERLEY_W37_DECK} from '../src/waverley-w37-platforms.ts';
import {WAVERLEY_LEVELS} from '../src/waverley-mesh.ts';

const scene=buildWaverleyScene({lighting:false}),glow=createWaverleyGlow(scene.group);
after(()=>{glow.dispose();scene.dispose();});
const mesh=(name:string)=>scene.group.getObjectByName(name) as THREE.Mesh;
const compile=(name:string,level:number)=>{glow.setLevel(level);const t={vertexShader:THREE.ShaderLib.lambert.vertexShader,fragmentShader:THREE.ShaderLib.lambert.fragmentShader,uniforms:{}} as unknown as THREE.WebGLProgramParametersWithUniforms;
 (mesh(name).material as THREE.Material).onBeforeCompile(t,undefined as never);glow.setLevel(0);return t;};

const C0=WAVERLEY_W37_COPER;
test('W37 S3 1: the coper weathered to R-wv1-b2\'s ratio, on the coper and nosing tops only, by day',()=>{
 // MEASURED: R-wv1-b2 coper 1.27 x the asphalt; BASE af54d1be's 1.41 x (wv-platform-signal).
 // Pass 2: capture p1 MEASURED 0.79 of the albedo taking the lit coper only 222 -> 214 (the tone curve's shoulder), so the tone is set lower.
 const t=WAVERLEY_W37_COPER.tone,k=t[0]*.2126+t[1]*.7152+t[2]*.0722;assert.ok(k>.45&&k<.6,`${k.toFixed(3)}`);
 assert.ok(t[2]>=t[0],'a shade cool, not warm');
 // Pass 4 (the p2-cmp score: at night the coper sank to the deck's level): by day only; the night program keeps BASE's coper.
 assert.ok(!compile('waverley-platform-edges',1).fragmentShader.includes('coper-weathering'),'not after dark');
 for(const level of [0]){const fs=compile('waverley-platform-edges',level).fragmentShader,at=(s:string)=>fs.indexOf(s);
  assert.ok(at('waverley-w30-coper-weathering-begin')>at('waverley-coper-slabs-end')&&at('waverley-coper-slabs-end')>0,`after wave 34's slabs (level ${level})`);
  const body=fs.split('waverley-w30-coper-weathering-begin')[1]!.split('waverley-w30-coper-weathering-end')[0]!;
  assert.ok(body.includes('if (vCoperSlab.y > 0.5) {'),'the nosing\'s face and soffit (v 0) untouched');
  assert.ok(body.includes(`mix(1.0, ${C0.ramp.k.toFixed(4)}, smoothstep(`),'the ramps\' flank copers darker');}
 const C=WAVERLEY_W37_COPER;assert.ok(C.chip.px[0]*C.chip.r*2>=1.5&&C.ramp.k<1&&C.arris.width<=.1&&C.chip.rate<=.2,'chips crisp and sparse');
});

test('W37 S3 1: the coper\'s v runs across it (0.75 at the track edge, 1.25 behind), the end ramps\' flank copers in slabs too',()=>{
 const geo=mesh('waverley-platform-edges').geometry,uv=geo.getAttribute('uv'),p=geo.getAttribute('position');
 let across=0,ramp=0;const deck=WAVERLEY_LEVELS.platform;
 for(let i=0;i+3<uv.count;i+=4){const v=[0,1,2,3].map(j=>uv.getY(i+j));if(Math.min(...v)<.5||Math.max(...v)>1.5)continue;
  if(Math.abs(Math.min(...v)-.75)<1e-6&&Math.abs(Math.max(...v)-1.25)<1e-6)across++;
  if([0,1,2,3].some(j=>p.getY(i+j)<deck-.5))ramp++;}
 assert.ok(across>100,`${across} coper quads with v across`);
 assert.ok(ramp>=8,`${ramp} ramp flank copers in slabs`);
});

test('W37 S3 2-3: grit near the eye only, and the end ramps a dark asphalt, on the paving day and night',()=>{
 const D=WAVERLEY_W37_DECK;
 for(const g of [D.fine,D.coarse])assert.ok(g.px[0]*g.r*2>=1.5&&g.dark<=.2&&g.light<=.12&&g.deep<=.35,'crisp round specks, faded out before they are under 1.5 px across');
 assert.ok(D.ramp.tone>=.4&&D.ramp.tone<=.7,'R-wv2-b: dark centres, not black');
 for(const level of [0,1]){const fs=compile('waverley-platform-surfaces',level).fragmentShader;
  assert.ok(fs.includes('waverley-w37-deck-begin')&&fs.indexOf('waverley-w37-deck-begin')>fs.indexOf('waverley-flag-wear-end'),`after the flag wear (level ${level})`);}
});
