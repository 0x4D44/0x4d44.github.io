// Wave 45, station roof from above (both 6e336ca8 station baselines, S1): by day the far rows lit toward each ridge and shaded toward
// each furrow after the haze, graded with distance; at night wave 39's dark ruling softened.
import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import {addRoofSheen,addStripGrating,w38RoofNightGlass,WAVERLEY_ROOF_PROFILE,WAVERLEY_W39_NIGHT_BARS} from '../src/waverley-roof.ts';
import {WAVERLEY_W45_FAR,WAVERLEY_W45_NIGHT} from '../src/waverley-roof-w45.ts';
import {WAVERLEY_W29_ROOF_NIGHT_BARS} from '../src/waverley-night.ts';
import {DERIVATIVES,Glsl,toValue} from './glsl.ts';

const compile=(m:THREE.Material)=>{const t={vertexShader:THREE.ShaderLib.lambert.vertexShader,fragmentShader:THREE.ShaderLib.lambert.fragmentShader,uniforms:{}} as unknown as THREE.WebGLProgramParametersWithUniforms;
 m.onBeforeCompile(t,{} as THREE.WebGLRenderer);return t;};
const between=(s:string,tag:string)=>{const a=s.indexOf(`// ${tag}-begin`);assert.ok(a>=0,tag);return s.slice(s.indexOf('\n',a),s.indexOf(`// ${tag}-end`,a));};
const plain=(b:string)=>b.split('\n').filter(l=>!l.trim().startsWith('#')).join('\n');
const withWidth=<T>(w:number,f:()=>T):T=>{const was=DERIVATIVES.width;DERIVATIVES.width=w;try{return f();}finally{DERIVATIVES.width=was;}};
const P=WAVERLEY_ROOF_PROFILE,G=WAVERLEY_W45_FAR,PITCH=Math.atan2(P.rise,P.pitch/2);
const glassFs=()=>{const m=new THREE.MeshLambertMaterial();addRoofSheen(m);return compile(m).fragmentShader;};

// a fragment at plan x `x` (up its slope: x 0 a gutter, P.pitch/2 a ridge), the eye `dist` m off looking west (`look` 1) or east (-1),
// `drop` rad below level, under the identity view (so vViewPosition is the world vector from the fragment to the eye)
const run=(block:string,dayName:string,fs:string)=>{const code=new Glsl('').snippet(plain(between(fs,block)));
 return (x:number,v:number,{dist=120,drop=.08,day=1,look=1,face=1,flat=false,fw=.02,z=.45}:{dist?:number;drop?:number;day?:number;look?:number;face?:number;flat?:boolean;fw?:number;z?:number}={})=>withWidth(fw,()=>{
  const eye=[look*dist*Math.cos(drop),dist*Math.sin(drop),0];
  const vars:Record<string,unknown>={gl_FragColor:[v,v,v,1],vViewPosition:eye,viewMatrix:toValue(new THREE.Matrix4()),cameraPosition:[x+eye[0]!,10+eye[1]!,z],
   [dayName]:day,normal:flat?[0,1,0]:[face*Math.sin(PITCH),Math.cos(PITCH),0]};
  code({vars:vars as never});return (vars.gl_FragColor as number[])[0]!;});};

test('W45 S1 day: each far row lit toward its ridge and shaded toward its furrow after the haze, graded with distance, glass and strips',()=>{
 const fs=glassFs();
 assert.ok(fs.indexOf('waverley-roof-w45-far-begin')>fs.indexOf('#include <fog_fragment>')&&fs.indexOf('waverley-roof-w45-far-begin')>fs.indexOf('waverley-roof-w43-glass-end'),'after the haze and wave 43');
 const s=new THREE.MeshLambertMaterial({vertexColors:true});addStripGrating(s);const ss=compile(s).fragmentShader;
 assert.ok(ss.indexOf('waverley-roof-w45-far-begin')>ss.indexOf('#include <fog_fragment>'),'the strips and rails too, after the haze');
 const f=run('waverley-roof-w45-far','WAVERLEY_SHEEN_DAY',fs),v=.49,ridge=P.pitch/2*.97,furrow=P.pitch/2*.5;
 // MEASURED: BASE's far band ~126 luma (~.49 displayed), the rows swinging little: now the ridge side over 1.6 x the furrow side at 100 m
 const lit=f(ridge,v,{dist:100}),shade=f(furrow,v,{dist:100});
 assert.ok(lit>1.6*shade,`ridge ${lit.toFixed(3)} against furrow ${shade.toFixed(3)} at 100 m`);
 assert.ok(Math.abs(shade/(v*G.shade)-1)<.02,`the furrow side at the full shade, ${shade.toFixed(3)}`);
 // pass 2: the ramp spans the part of the slope seen over the ridge in front, so just over that sight line it is still in shade, at
 // every distance, and the ridge lit
 for(const dist of [100,180]){let m=.5;for(let i=0;i<20;i++){const q=(dist*Math.sin(.08)-(1-m)*P.rise)/(dist*Math.cos(.08));m=(2*P.rise/(P.rise/(P.pitch/2)+q)-P.pitch/2)/(P.pitch/2);}
  const seen=f(P.pitch/2*(m+.04),v,{dist}),top=f(P.pitch/2*.99,v,{dist});
  assert.ok(m>.3&&m<.95&&top>1.5*seen,`at ${dist} m: seen from up ${m.toFixed(2)}, its foot ${seen.toFixed(3)} under its ridge ${top.toFixed(3)}`);}
 // aerial perspective: at 230 m the contrast is less than at 100 m, but still there
 const c230=f(ridge,v,{dist:230})/f(furrow,v,{dist:230});
 assert.ok(c230<lit/shade-.2&&c230>1.2,`contrast ${c230.toFixed(3)} at 230 m`);
 // a slope facing away from the eye is in shade
 assert.ok(f(ridge,v,{dist:100,face:-1})<f(ridge,v,{dist:100})*.6,'the far slope in shade');
 // untouched: the near rows (40 m), wv-overview's roof (400 m off), the east views, the night, flat decks and walkways
 for(const o of [{dist:40},{dist:400},{look:-1},{day:0},{flat:true}])for(const x of [ridge,furrow])
  assert.equal(f(x,v,o),v,`untouched ${JSON.stringify(o)}`);
 // nothing lifted over the cap that BASE was under
 assert.ok(f(ridge,.7,{dist:100})<=G.cap+1e-9,'capped');
 assert.ok(f(ridge,.9,{dist:100})<=.9+1e-9,'over the cap: never lifted');
});

test('W45 S1 night: wave 39\'s dark mullion ruling softened, mean-preserving, looking west over the roof only',()=>{
 const text=w38RoofNightGlass(WAVERLEY_W29_ROOF_NIGHT_BARS),B=WAVERLEY_W39_NIGHT_BARS,S=WAVERLEY_W45_NIGHT.soften;
 assert.ok(text.indexOf('waverley-roof-w45-night-begin')>text.indexOf('waverley-roofnight-w44-end'),'after wave 44');
 const mk=(both:boolean)=>{const code=new Glsl('').snippet(between(text,'waverley-roof-w39-night-bars')+(both?between(text,'waverley-roof-w45-night'):''));
  return (z:number,{level=1,eye=[30,8,0],fw=1/6}:{level?:number;eye?:number[];fw?:number}={})=>withWidth(fw,()=>{
   const vars:Record<string,unknown>={cameraPosition:[eye[0]!,8+eye[1]!,z+eye[2]!],vStationLampNormal:[.37,.93,0],vStationLampWorld:[0,8,z],
    uStationLampLevel:level,uStationLampSnow:0,totalEmissiveRadiance:[.2,.2,.2],diffuseColor:[.5,.5,.5,1]};
   code({vars:vars as never});return (vars.diffuseColor as number[])[0]!/.5;});};
 // fw: the test's fwidth of every coordinate; at 1/6 the .6 m level spans 6 px (in wave 39's resolve ramp), the 1.2 m level 12 px
 const w39=mk(false),w45=mk(true),p=B.levels[1]!,fw=1/16;
 const bar39=w39(.03,{fw}),pane39=w39(p/2+.3,{fw}),bar=w45(.03,{fw}),pane=w45(p/2+.3,{fw});
 assert.ok(bar39<.2*pane39,`wave 39's bar ${bar39.toFixed(3)} against ${pane39.toFixed(3)}`);
 assert.ok(bar/pane>2*bar39/pane39&&bar/pane<.8,`softened bar ${bar.toFixed(3)} against ${pane.toFixed(3)}`);
 // the mean over 2.4 m (every level's period) held to within 2%
 let s39=0,s45=0;const n=960;for(let i=0;i<n;i++){const z=2.4*(i+.5)/n;s39+=w39(z,{fw});s45+=w45(z,{fw});}
 assert.ok(Math.abs(s45/s39-1)<.02,`mean ${(s45/n).toFixed(3)} against wave 39's ${(s39/n).toFixed(3)}`);
 assert.ok(S>.3&&S<.8,'a share, not all of it');
 // untouched: by day, looking east, past wave 41's dist
 for(const o of [{level:0,fw},{eye:[-30,8,0],fw},{eye:[300,30,0],fw}])assert.equal(w45(.005,o),w39(.005,o),`untouched ${JSON.stringify(o)}`);
});

