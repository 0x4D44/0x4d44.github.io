// Wave 38, station roof (both 37a7706a station baselines, S1): the top glass mid grey under bright bars by day, the arcaded gable wall
// grey and weathered, and the night glass graded over the lit hall instead of an even tan wash.
import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import {addArcadeAshlar,addArcadeFarHeads,addArcadeInnerFill,addRoofSheen,WAVERLEY_ROOF_PROFILE,WAVERLEY_W38_GLASS,WAVERLEY_W38_NIGHT_GLASS,WAVERLEY_W38_WALL} from '../src/waverley-roof.ts';
import {WAVERLEY_GABLE_FACE} from '../src/waverley-station-textures.ts';
import * as night from '../src/waverley-night.ts';
import {DERIVATIVES,Glsl,toValue} from './glsl.ts';

const compile=(m:THREE.Material)=>{const t={vertexShader:THREE.ShaderLib.lambert.vertexShader,fragmentShader:THREE.ShaderLib.lambert.fragmentShader,uniforms:{}} as unknown as THREE.WebGLProgramParametersWithUniforms;
 m.onBeforeCompile(t,{} as THREE.WebGLRenderer);return t;};
const between=(s:string,tag:string)=>{const a=s.indexOf(`// ${tag}-begin`);assert.ok(a>=0,tag);return s.slice(s.indexOf('\n',a),s.indexOf(`// ${tag}-end`,a));};
const plain=(b:string)=>b.split('\n').filter(l=>!l.trim().startsWith('#')).join('\n');
const luma=(c:readonly number[])=>.2126*c[0]!+.7152*c[1]!+.0722*c[2]!;

test('W38 S1: by day the panes fall to mid grey on the displayed colour, the bars, the glare and the dark rows keep BASE\'s level; night unchanged',()=>{
 const m=new THREE.MeshLambertMaterial();addRoofSheen(m);const fs=compile(m).fragmentShader,G=WAVERLEY_W38_GLASS;
 assert.ok(fs.indexOf('waverley-roof-w38-glass-begin')>fs.indexOf('#include <colorspace_fragment>')&&fs.indexOf('waverley-roof-w38-glass-begin')<fs.indexOf('#include <fog_fragment>'),'after the output colour space, before the fog');
 const code=new Glsl('').snippet(plain(between(fs,'waverley-roof-w38-glass')));
 const run=(v:number,day=1)=>{const vars:Record<string,unknown>={gl_FragColor:[v,v,v,1],WAVERLEY_SHEEN_DAY:day};code({vars:vars as never});return (vars.gl_FragColor as number[])[0]!;};
 // MEASURED on BASE 37a7706a: the near panes 173 and 192 (p50), the bars 206-229 (p90)
 assert.ok(Math.abs(run(G.mid)-G.mid*(1-G.cut))<1e-6,`the pane level ${run(G.mid)}`);
 const pane=run(173/255)*255,bar=run(229/255)*255;
 assert.ok(pane<140&&bar>222,`a pane ${pane.toFixed(0)}, a bar ${bar.toFixed(0)}`);
 assert.ok(bar/pane>1.38,`bar to pane ${(bar/pane).toFixed(2)}, wv1-a's 1.38-1.57`);
 assert.equal(run(G.hi),G.hi,'the bars keep theirs');assert.equal(run(.97),.97,'the glare keeps its');assert.equal(run(G.lo),G.lo,'the dark rows keep theirs');
 let last=-1;for(let v=0;v<=1.0001;v+=.005){const o=run(v);assert.ok(o>=last-1e-9,`monotonic at ${v}`);last=o;}
 assert.equal(run(.68,0),.68,'night');
});

test('W38 S1: the gable wall\'s outer face and coping go grey, darker and streaked by tone; the station face is untouched',()=>{
 const m=new THREE.MeshLambertMaterial({map:new THREE.Texture()});addArcadeInnerFill(m);addArcadeFarHeads(m);addArcadeAshlar(m);
 const fs=compile(m).fragmentShader,W=WAVERLEY_W38_WALL,F=WAVERLEY_GABLE_FACE;
 assert.ok(fs.indexOf('waverley-arcade-w38-begin')>fs.indexOf('waverley-arcade-w35-end'),'after the ashlar');
 assert.ok(fs.indexOf('waverley-arcade-w38-tone-begin')>fs.indexOf('#include <colorspace_fragment>')&&fs.indexOf('waverley-arcade-w38-tone-begin')<fs.indexOf('#include <fog_fragment>'),'the tone on the displayed colour');
 assert.match(between(fs,'waverley-arcade-w38-tone'),/gl_FragColor\.rgb \*= w38WallK;/);
 const fns=fs.slice(fs.indexOf('float w35Hash'),fs.indexOf('// waverley-arcade-w35-begin')).split('\n').filter(l=>/^(float|vec|\s|})/.test(l)&&!l.includes('#')).join('\n');
 // the evaluator has no transpose: with an identity view the world position is the view-space one negated
 const code=new Glsl(fns.slice(0,fns.indexOf('\n}\n')+3)).snippet(plain(between(fs,'waverley-arcade-w38')).replace('transpose( mat3( viewMatrix ) )*( -vViewPosition )','( -vViewPosition )'));
 const cream=[.8,.72,.55];
 // the outer face's normal along F.out (world xz), in view space with an identity view
 const run=(n:number[],p:number[],fw=.01)=>{const was=DERIVATIVES.width;DERIVATIVES.width=fw;
  const vars:Record<string,unknown>={normal:n,viewMatrix:toValue(new THREE.Matrix4()),cameraPosition:[0,0,0],vViewPosition:p.map(v=>-v),diffuseColor:[...cream,1],w38WallK:1};
  // pass 3: the grey on the diffuse colour, the tone on the displayed one (w38WallK, after the colour space): their product here
  try{code({vars:vars as never});return (vars.diffuseColor as number[]).slice(0,3).map(v=>v*(vars.w38WallK as number));}finally{DERIVATIVES.width=was;}};
 const out=[F.out[0],0,F.out[1]],inn=out.map(v=>-v);
 assert.deepEqual(run(inn,[60,7,30]),cream,'the station face (S2) untouched');
 const samples:number[]=[];for(let a=0;a<40;a+=.2){const c=run(out,[60+a*.96,7,30-a*.26]);samples.push(luma(c));
  const sat=Math.max(...c)-Math.min(...c);assert.ok(sat<(cream[0]!-cream[2]!)*.7,'greyer');}
 const top=luma(cream);assert.ok(Math.max(...samples)<top*W.tone+1e-6,'darker everywhere');
 assert.ok(Math.min(...samples)<Math.max(...samples)*.85,`streaked by tone: ${Math.min(...samples).toFixed(3)}-${Math.max(...samples).toFixed(3)}`);
 const cop=run([0,1,0],[60,8.05,30]);assert.ok(luma(cop)<top*.9&&luma(cop)>top*.6,'the coping greyed and darkened too');
 // far off, where the fine 0.8 m run spans under ~3 px, it holds its mean: neighbouring pixels a metre apart stay within the coarse run
 const far=(a:number)=>luma(run(out,[60+a*.96,7,30-a*.26],W.period/2));
 assert.ok(Math.abs(far(10)-far(10.2))<.02,'no fine speckle far off');
});

test('W38 S1 night: the glass glows most where the eye looks down through it and grazing glass a cool reflection; day untouched',()=>{
 const scene=new THREE.Scene(),group=new THREE.Group();group.name='waverley-roof';group.userData.platformLampHeads=[90,7,0];scene.add(group);
 const mat=new THREE.MeshLambertMaterial({map:new THREE.Texture()});addRoofSheen(mat);
 const top=new THREE.Mesh(new THREE.BufferGeometry(),mat);top.name='waverley-mapped-roofs';group.add(top);
 const dayText=compile(mat).fragmentShader,glow=night.createWaverleyGlow(scene);
 try{
  assert.ok(!dayText.includes('waverley-roof-w38-night'),'not in the day program');
  glow.setLevel(1);const fs=compile(mat).fragmentShader;
  assert.ok(fs.indexOf('waverley-roof-w38-night-begin')>fs.indexOf('waverley-roof-w32-edge-end'),'after wave 32');
  const code=new Glsl('').snippet(plain(between(fs,'waverley-roof-w38-night')));
  const run=(eye:number[],raw=.5,level=1)=>{const vars:Record<string,unknown>={vStationLampNormal:[.37,.93,0],vStationLampWorld:[0,0,0],cameraPosition:eye,uStationLampLevel:level,uStationLampSnow:0,w38RawLight:raw,totalEmissiveRadiance:[1,1,1],diffuseColor:[.5,.5,.5,1]};
   code({vars:vars as never});return vars.totalEmissiveRadiance as number[];};
  const square=run([.37*20,.93*20,0]),glance=run([0,.5,20]); // along the ridge, just over the glass
  assert.ok(luma(square)>2.5*luma(glance),`square on ${luma(square).toFixed(3)} against a glance ${luma(glance).toFixed(3)}`);
  // the reflection is the sky's cool tone: subtract the transmitted share at zero glow
  const vars:Record<string,unknown>={vStationLampNormal:[.37,.93,0],vStationLampWorld:[0,0,0],cameraPosition:[0,.5,20],uStationLampLevel:1,uStationLampSnow:0,w38RawLight:.5,totalEmissiveRadiance:[0,0,0],diffuseColor:[.5,.5,.5,1]};
  code({vars:vars as never});const sky=vars.totalEmissiveRadiance as number[];assert.ok(sky[2]!>sky[0]!&&sky[2]!>0,'a cool reflection at a glance');
  assert.deepEqual(run([10,8,0],.5,0),[1,1,1],'level 0');
  // pass 4: each slope darker at its furrow than at its ridge (WAVERLEY_ROOF_PROFILE: the ridge at phase + pitch/2)
  {const P=WAVERLEY_ROOF_PROFILE,at=(x:number)=>{const vars:Record<string,unknown>={vStationLampNormal:[.37,.93,0],vStationLampWorld:[x,0,0],cameraPosition:[x+10,8,0],uStationLampLevel:1,uStationLampSnow:0,totalEmissiveRadiance:[1,1,1],diffuseColor:[.5,.5,.5,1]};code({vars:vars as never});return luma(vars.totalEmissiveRadiance as number[]);};
   const ridge=P.phase+P.pitch/2+5*P.pitch;assert.ok(at(ridge)>2.5*at(ridge+P.pitch/2),`ridge ${at(ridge).toFixed(3)} against furrow ${at(ridge+P.pitch/2).toFixed(3)}`);
   // pass 4b: the glass's lit diffuse graded with it, at night only
   const dif=(x:number,level=1)=>{const vars:Record<string,unknown>={vStationLampNormal:[.37,.93,0],vStationLampWorld:[x,0,0],cameraPosition:[x+10,8,0],uStationLampLevel:level,uStationLampSnow:0,totalEmissiveRadiance:[1,1,1],diffuseColor:[.5,.5,.5,1]};code({vars:vars as never});return (vars.diffuseColor as number[])[0]!;};
   assert.ok(dif(ridge)>2.5*dif(ridge+P.pitch/2),'the diffuse graded');assert.equal(dif(ridge+P.pitch/2,0),.5,'by day untouched');}
  // pass 3: the pane glows and the bar is its silhouette; wave 29's split (pane .35, bar lift 2.4) is what came in, so multiply it back
  {const B=night.WAVERLEY_W29_ROOF_NIGHT_BARS,was=DERIVATIVES.width;DERIVATIVES.width=.02; // near: a 0.3 m period over 15 px
   const at=(z:number)=>{const vars:Record<string,unknown>={vStationLampNormal:[.37,.93,0],vStationLampWorld:[0,0,z],cameraPosition:[10,8,0],uStationLampLevel:1,uStationLampSnow:0,w38RawLight:.5,totalEmissiveRadiance:[1,1,1],diffuseColor:[.5,.5,.5,1]};
    try{code({vars:vars as never});}finally{}return luma(vars.totalEmissiveRadiance as number[]);};
   try{const bar=at(.01)*(B.pane+B.lift),pane=at(.15)*B.pane;assert.ok(bar<pane*.5,`a dark bar ${bar.toFixed(3)} on a lit pane ${pane.toFixed(3)}`);}finally{DERIVATIVES.width=was;}}
 }finally{glow.dispose();}
});
