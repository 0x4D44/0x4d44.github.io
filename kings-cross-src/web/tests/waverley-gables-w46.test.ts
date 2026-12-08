// Wave 46, station roof seen from above (both 39c3e14a station baselines, S1): the gable heads lifted to R-wv1-a2's pale warm teeth
// over the wall, and the near walkway decks' slatted night glow (the striped boards) eased to a pooled grating.
import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import {readFileSync} from 'node:fs';
import {addGableFaces,WAVERLEY_ROOF_PROFILE,WAVERLEY_ROOF_TONES} from '../src/waverley-roof.ts';
import {w42WalkwayNight,WAVERLEY_W42_WALKWAY,WAVERLEY_W42_WALKWAY_NIGHT} from '../src/waverley-roof-w42.ts';
import {WAVERLEY_W43_GABLE} from '../src/waverley-roof-w43.ts';
import {WAVERLEY_W44_ROOFNIGHT} from '../src/waverley-roofnight-w44.ts';
import {w46WalkwayNight,WAVERLEY_W46_GABLE,WAVERLEY_W46_WALKWAY_NIGHT} from '../src/waverley-gables-w46.ts';
import {DERIVATIVES,Glsl,Sampler} from './glsl.ts';

const compile=(m:THREE.Material)=>{const t={vertexShader:THREE.ShaderLib.lambert.vertexShader,fragmentShader:THREE.ShaderLib.lambert.fragmentShader,uniforms:{}} as unknown as THREE.WebGLProgramParametersWithUniforms;
 m.onBeforeCompile(t,{} as THREE.WebGLRenderer);return t.fragmentShader;};
const between=(s:string,tag:string)=>{const a=s.indexOf(`// ${tag}-begin`);assert.ok(a>=0,tag);return s.slice(s.indexOf('\n',a),s.indexOf(`// ${tag}-end`,a));};
const plain=(b:string)=>b.split('\n').filter(l=>!l.trim().startsWith('#')).join('\n');
const luma=(c:readonly number[])=>.2126*c[0]!+.7152*c[1]!+.0722*c[2]!;

test('W46 S1 day: the gable heads from over the crests a pale warm white over the wall they stand on; platforms, station side, night kept',()=>{
 const m=new THREE.MeshLambertMaterial();addGableFaces(m);const fs=compile(m);
 assert.ok(fs.indexOf('waverley-gable-w46-begin')>fs.indexOf('waverley-gable-w43-end'),'after wave 43, on the displayed colour');
 const code=new Glsl('').snippet(between(fs,'waverley-gable-w46'));
 const run=(c:number[],{out=1,day=1,eye=16.7}:{out?:number;day?:number;eye?:number}={})=>{
  const vars:Record<string,unknown>={gl_FragColor:[...c,1],gableOut:out,WAVERLEY_GABLE_SKY_DAY:day,cameraPosition:[0,eye,0]};
  code({vars:vars as never});return (vars.gl_FragColor as number[]).slice(0,3);};
 // MEASURED, BASE 39c3e14a wv-roof-from-north-bridge: the heads p50 145 (rgb 145,146,148), the wall beside them p50-p75 ~170-190, sky 172
 const head=[145/255,146/255,148/255],wall=175/255,glass=105/255,o=run(head);
 assert.ok(luma(o)>wall&&luma(o)<1.15*wall,`the heads ${(255*luma(head)).toFixed(0)} -> ${(255*luma(o)).toFixed(0)}: over the wall (R-wv1-a2 ~1.05 x), not white`);
 assert.ok(luma(o)/glass>1.6,'well over the near glass (a2 ~1.5 x)');
 // R-wv1-a2's heads rgb ~211,207,188: warm white, the blue held back ~10%
 assert.ok(o[0]!>o[1]!&&o[1]!>o[2]!&&o[0]!/o[2]!>1.08&&o[0]!/o[2]!<1.16,`a2's warm white: ${o.map(v=>(255*v).toFixed(0))}`);
 // the slats' shading kept: a groove at .6 of the face stays .6 of it
 const groove=run(head.map(v=>.6*v));assert.ok(Math.abs(luma(groove)/luma(o)-.6)<.01,'grooves kept');
 // nothing taken over the cap unless BASE was
 let last=0;for(let v=.02;v<1;v+=.02){const l=luma(run([v,v,v]));assert.ok(l>=last-1e-9,`monotonic at ${v.toFixed(2)}`);last=l;
  assert.ok(Math.max(...run([v,v,v]))<=Math.max(WAVERLEY_W46_GABLE.cap,v)+1e-9,`capped at ${v.toFixed(2)}`);}
 const same=(c:number[])=>c.every((v,i)=>Math.abs(v-head[i]!)<1e-9);
 assert.ok(same(run(head,{out:0})),'the station-side face kept');
 assert.ok(same(run(head,{day:0})),'night kept');
 assert.ok(same(run(head,{eye:WAVERLEY_ROOF_PROFILE.gutter+WAVERLEY_W43_GABLE.eye[0]-1})),'from the platforms kept (wave 43\'s eye gate)');
});

test('W46 S1 night: the walkway deck\'s slatted glow eased to a pooled grating, its mean, peak and gates held',()=>{
 assert.ok(/\$\{w42WalkwayNight\(\)\}\n\$\{w46WalkwayNight\(\)\}/.test(readFileSync(new URL('../src/waverley-night.ts',import.meta.url),'utf8')),'in the strips\' night program, after wave 42');
 const both=new Glsl('').snippet(plain(between(w42WalkwayNight(),'waverley-roof-w42-walkway-night'))+'\n'+plain(between(w46WalkwayNight(),'waverley-roof-w46-walkway-night')));
 const N=WAVERLEY_W42_WALKWAY_NIGHT,R=WAVERLEY_W44_ROOFNIGHT,d=WAVERLEY_W42_WALKWAY.deck,g=N.glow;
 const run=(tone:readonly number[],z:number,{level=1,fw=.002}={})=>{const was=DERIVATIVES.width;DERIVATIVES.width=fw;
  const vars:Record<string,unknown>={vColor:[...tone],uW22ValleyLevel:level,totalEmissiveRadiance:[0,0,0],vW22ValleyWorld:[90,10,z],uW22ValleyRect:[0,0,1,1],uW22ValleyLight:new Sampler(1)};
  try{both({vars:vars as never,fns:{texture2D:(s:unknown,_uv:unknown)=>[((s as Sampler).data as number),0,0,1]}});return vars.totalEmissiveRadiance as number[];}finally{DERIVATIVES.width=was;}};
 // one bay of slats, sampled at a slat and a gap in each 0.2 m period
 const bay=R.bay,n=Math.round(bay/N.slat),gap=(k:number)=>luma(run(d,k*N.slat+N.slat*(N.cover+.3))),slat=(k:number)=>luma(run(d,k*N.slat+N.slat*N.cover*.5));
 const gaps=Array.from({length:n},(_,k)=>gap(k)),slats=Array.from({length:n},(_,k)=>slat(k));
 // the boards: wave 42 alone a lit gap beside a black slat; now each slat at most (1-keep) of the way down from its gap
 for(let k=0;k<n;k++)assert.ok(slats[k]!>.6*gaps[k]!,`slat ${k}: ${slats[k]!.toFixed(4)} against its gap ${gaps[k]!.toFixed(4)}, not black`);
 // pooled along the bay as wave 44's glass beside it, the pool's core mid-bay
 assert.ok(gaps[Math.round(n/2)]!>2*gaps[0]!,'a pool mid-bay, dim at the bay\'s ends');
 // the mean over the bay holds (wave 42's (1 - cover) of the glow) and no point outshines wave 42's glow (its pass 4 ruling)
 const mean=(gaps.reduce((s,v)=>s+v,0)*(1-N.cover)+slats.reduce((s,v)=>s+v,0)*N.cover)/n;
 assert.ok(Math.abs(mean/(luma(g)*(1-N.cover))-1)<.03,`the deck's mean ${(mean/luma(g)).toFixed(3)} of the glow (was ${(1-N.cover).toFixed(2)})`);
 assert.ok(Math.max(...gaps)<=luma(g)+1e-9,'the peak under wave 42\'s glow');
 assert.ok(WAVERLEY_W46_WALKWAY_NIGHT.keep>0&&WAVERLEY_W46_WALKWAY_NIGHT.keep<.5,'still a grating, softened');
 // nothing but the deck, nothing by day, never negative
 for(const t of [WAVERLEY_ROOF_TONES.gutter,WAVERLEY_W42_WALKWAY.fascia,WAVERLEY_W42_WALKWAY.handrail])assert.deepEqual(run(t,.05),[0,0,0],`tone ${t} unlit`);
 assert.deepEqual(run(d,.05,{level:0}),[0,0,0],'by day');
 for(let z=0;z<bay;z+=.013)assert.ok(run(d,z).every(c=>c>=-1e-12),`no negative light at z ${z.toFixed(3)}`);
});
