// Wave 39, station roof (both 0cbce0ad station baselines, S1 and one S2 defect): the glass slope by slope and darker far off behind lit
// gable heads, dark ridge caps by day, the night bar ruling back without lowering the mean, a plain valance, the wall head not a void.
import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import {readFileSync} from 'node:fs';
import {addArcadeAshlar,addArcadeFarHeads,addArcadeInnerFill,addGableFaces,addRoofSheen,addStripGrating,w38RoofNightGlass,WAVERLEY_ROOF_PROFILE,WAVERLEY_ROOF_TONES,WAVERLEY_W35_WALL,
 WAVERLEY_W39_GABLE,WAVERLEY_W39_GLASS,WAVERLEY_W39_NIGHT_BARS,WAVERLEY_W39_RIDGE,WAVERLEY_W39_WALL_HEAD} from '../src/waverley-roof.ts';
import {WAVERLEY_GABLE_FACE,WAVERLEY_STATION_TEXTURES} from '../src/waverley-station-textures.ts';
import {addIronProfile,WAVERLEY_W39_VALANCE,WAVERLEY_W8_IRON_UV} from '../src/waverley-station-structure.ts';
import {WAVERLEY_W29_ROOF_NIGHT_BARS} from '../src/waverley-night.ts';
import {DERIVATIVES,Glsl} from './glsl.ts';

const compile=(m:THREE.Material)=>{const t={vertexShader:THREE.ShaderLib.lambert.vertexShader,fragmentShader:THREE.ShaderLib.lambert.fragmentShader,uniforms:{}} as unknown as THREE.WebGLProgramParametersWithUniforms;
 m.onBeforeCompile(t,{} as THREE.WebGLRenderer);return t;};
const between=(s:string,tag:string)=>{const a=s.indexOf(`// ${tag}-begin`);assert.ok(a>=0,tag);return s.slice(s.indexOf('\n',a),s.indexOf(`// ${tag}-end`,a));};
const plain=(b:string)=>b.split('\n').filter(l=>!l.trim().startsWith('#')).join('\n');
const luma=(c:readonly number[])=>.2126*c[0]!+.7152*c[1]!+.0722*c[2]!;
const withWidth=<T>(w:number,f:()=>T):T=>{const was=DERIVATIVES.width;DERIVATIVES.width=w;try{return f();}finally{DERIVATIVES.width=was;}};

test('W39 S1: by day each glazed slope its own tone, mean near R-wv1-a2\'s glass to wall; darker far off; the glare and the night kept',()=>{
 const m=new THREE.MeshLambertMaterial();addRoofSheen(m);const fs=compile(m).fragmentShader,G=WAVERLEY_W39_GLASS,P=WAVERLEY_ROOF_PROFILE,T=WAVERLEY_STATION_TEXTURES.cassettes.tile;
 assert.ok(fs.indexOf('waverley-roof-w39-glass-begin')>fs.indexOf('waverley-roof-w38-glass-end')&&fs.indexOf('waverley-roof-w39-glass-begin')<fs.indexOf('#include <fog_fragment>'),'after wave 38, on the displayed colour');
 const code=new Glsl('').snippet(plain(between(fs,'waverley-roof-w39-glass')));
 const run=(x:number,z:number,v:number,{dist=30,day=1}:{dist?:number;day?:number}={})=>{const vars:Record<string,unknown>={gl_FragColor:[v,v,v,1],vMapUv:[x/T[0],z/T[1]],vViewPosition:[0,0,dist],WAVERLEY_SHEEN_DAY:day};
  code({vars:vars as never});return (vars.gl_FragColor as number[])[0]!;};
 const slope=(k:number,z=5)=>run(P.phase+P.pitch/2*(k+.5),z,.6)/.6;
 const ks=Array.from({length:40},(_,k)=>slope(k));
 assert.ok(Math.abs(slope(3,2)-slope(3,40))<1e-9&&Math.abs(run(P.phase+P.pitch/2*3.1,5,.6)-run(P.phase+P.pitch/2*3.9,5,.6))<1e-9,'one tone along and across a slope');
 assert.ok(Math.max(...ks)-Math.min(...ks)>.09,`slope to slope ${Math.min(...ks).toFixed(3)}-${Math.max(...ks).toFixed(3)}`);
 const mean=ks.reduce((s,k)=>s+k,0)/ks.length;
 // MEASURED: BASE near glass to wall 161 : 158 (1.02); R-wv1-a2's 141 : 164 (0.86)
 assert.ok(Math.abs(1.02*mean-.86)<.03,`the slopes' mean x ${mean.toFixed(3)}, glass to wall ${(1.02*mean).toFixed(3)}`);
 assert.ok(Math.max(...ks)<1&&Math.min(...ks)>=G.vary[0]-1e-9,'darker, never paler');
 assert.ok(Math.abs(run(30,5,.6,{dist:200})/run(30,5,.6)-G.farTone)<1e-6,'the far field darker');
 assert.equal(run(30,5,.6,{dist:G.far[0]-1}),run(30,5,.6),'the near field not');
 assert.ok(Math.abs(run(30,5,.98)-.98)<1e-9,'the sun\'s glare keeps BASE\'s level');
 assert.equal(run(30,5,.6,{day:0}),.6,'night');
 let last=-1;for(let v=0;v<=1.0001;v+=.01){const o=run(42,5,v);assert.ok(o>=last-1e-9,`monotonic at ${v}`);last=o;}
});

test('W39 S1: the far gable heads lit against the darker far glass, the near ones and the night untouched',()=>{
 const m=new THREE.MeshLambertMaterial();addGableFaces(m);const fs=compile(m).fragmentShader,G=WAVERLEY_W39_GABLE;
 assert.ok(fs.indexOf('waverley-gable-w39-begin')>fs.indexOf('waverley-gable-w38-end'),'after wave 38\'s grey');
 const code=new Glsl('').snippet(plain(between(fs,'waverley-gable-w39')));
 const run=(v:number,{out=1,dist=150,day=1}:{out?:number;dist?:number;day?:number}={})=>{const vars:Record<string,unknown>={gl_FragColor:[v,v*.98,v*.94,1],gableOut:out,vViewPosition:[0,0,dist],WAVERLEY_GABLE_SKY_DAY:day};
  code({vars:vars as never});return (vars.gl_FragColor as number[]).slice(0,3);};
 const head=.66;assert.ok(Math.abs(luma(run(head))/luma([head,head*.98,head*.94])-G.lift)<1e-6,'lifted');
 // with the far glass at WAVERLEY_W39_GLASS.farTone, gable to slope from BASE's ~1.2 toward R-wv1-a2's ~1.5
 assert.ok(1.2*G.lift/WAVERLEY_W39_GLASS.farTone>1.5&&1.2*G.lift/WAVERLEY_W39_GLASS.farTone<1.9,'the tone break');
 assert.ok(Math.max(...run(.84))<=Math.max(G.cap,.84)+1e-9&&Math.max(...run(.95))<=.95+1e-9,'never clipped paler than the cap');
 assert.deepEqual(run(head,{dist:G.far[0]-1}),run(head,{dist:G.far[0]-1,day:0}),'the near gables');
 assert.deepEqual(run(head,{out:0}),[head,head*.98,head*.94],'the glazed inner face');
 assert.deepEqual(run(head,{day:0}),[head,head*.98,head*.94],'night');
});

test('W39 S1: by day the ridge capping is a dark cap, the rails, gutters and sheet keep theirs; the strips\' night program fades it out',()=>{
 const m=new THREE.MeshLambertMaterial({vertexColors:true});addStripGrating(m);const fs=compile(m).fragmentShader,R=WAVERLEY_W39_RIDGE,P=WAVERLEY_ROOF_PROFILE;
 assert.ok(fs.indexOf('waverley-roof-w39-ridge-begin')>fs.indexOf('waverley-roof-grate-end'),'after the grating block');
 const code=new Glsl('').snippet(plain(between(fs,'waverley-roof-w39-ridge')).replace(/#ifdef USE_COLOR|#endif/g,''));
 const ridge=P.phase+P.pitch/2+3*P.pitch;
 const run=(tone:number,x:number,day=1)=>withWidth(.01,()=>{const vars:Record<string,unknown>={vColor:[tone,tone,tone],vRoofGrateX:x,diffuseColor:[.6,.6,.6,1],WAVERLEY_W39_STRIP_DAY:day};
  code({vars:vars as never});return (vars.diffuseColor as number[])[0]!;});
 const cap=WAVERLEY_ROOF_TONES.ridge[0];
 assert.ok(Math.abs(run(cap,ridge)-R.tone)<1e-6&&Math.abs(run(cap,ridge+.2)-R.tone)<1e-6,'the capping dark');
 assert.equal(run(.54,ridge-.15),.6,'the vent beside it (wave 35\'s pinned cap)');
 assert.equal(run(cap,ridge+.4),.6,'out past the cap');
 assert.equal(run(WAVERLEY_ROOF_TONES.rail[0],ridge),.6,'the rails');assert.equal(run(WAVERLEY_ROOF_TONES.gutter[0],ridge),.6,'the gutters');
 assert.equal(run(cap,ridge,0),.6,'night');
 assert.ok(R.tone<.2*.75,'darker than the glass under it (R-wv1-a)');
 // the strips' night program sets the gate from its own lamp level (it is compiled only after dark)
 const nightSrc=readFileSync(new URL('../src/waverley-night.ts',import.meta.url),'utf8');
 assert.match(nightSrc,/#define WAVERLEY_W39_STRIP_DAY \(1\.0-uW22ValleyLevel\)/);
 assert.match(between(fs,'waverley-roof-w39-ridge'),/#ifndef WAVERLEY_W39_STRIP_DAY\n#define WAVERLEY_W39_STRIP_DAY 1\.0\n#endif/);
});

test('W39 S1 night: the glass ruled by bars along the fall line, each period keeping its mean light; level 0 unchanged',()=>{
 const text=w38RoofNightGlass(WAVERLEY_W29_ROOF_NIGHT_BARS),B=WAVERLEY_W39_NIGHT_BARS;
 assert.ok(text.indexOf('waverley-roof-w39-night-bars-begin')>text.indexOf('waverley-roof-w38-night-end'),'after wave 38\'s night glass');
 const code=new Glsl('').snippet(plain(between(text,'waverley-roof-w39-night-bars')));
 const run=(z:number,fw:number,level=1)=>withWidth(fw,()=>{const vars:Record<string,unknown>={vStationLampNormal:[.37,.93,0],vStationLampWorld:[0,0,z],uStationLampLevel:level,uStationLampSnow:0,totalEmissiveRadiance:[.2,.2,.2],diffuseColor:[.5,.5,.5,1]};
  code({vars:vars as never});return [(vars.totalEmissiveRadiance as number[])[0]!/.2,(vars.diffuseColor as number[])[0]!/.5];});
 // fwidth is the evaluator's constant per coordinate: a 0.6 m period over ~6 px (fw 1/6), so the 0.6 m level is in
 for(const fw of [1/6,1/12]){const n=2400,ks=Array.from({length:n},(_,i)=>run(B.levels[2]*(i+.5)/n,fw)); // over the coarsest period, so every level's bars are counted
  const mean=ks.reduce((s,k)=>s+k[0]!,0)/n,lo=Math.min(...ks.map(k=>k[0]!)),hi=Math.max(...ks.map(k=>k[0]!));
  assert.ok(Math.abs(mean-1)<.03,`the period's mean ${mean.toFixed(3)} at fw ${fw.toFixed(3)}`);
  assert.ok(lo<.6*hi,`ruled: bar ${lo.toFixed(3)}, pane ${hi.toFixed(3)}`);
  assert.ok(ks.every(k=>Math.abs(k[0]!-k[1]!)<1e-9),'the glow and the lit glass alike');}
 assert.deepEqual(run(.01,1/6,0),[1,1],'level 0');
 assert.deepEqual(run(.01,4),[1,1],'none where the coarsest period is under a few pixels');
});

test('W39 S2: the valance a plain plate with crisp joints and a lit lip, no grime or smear',()=>{
 const m=new THREE.MeshLambertMaterial({vertexColors:true});addIronProfile(m);const fs=compile(m).fragmentShader,V=WAVERLEY_W39_VALANCE;
 assert.ok(V.cls>20.5&&(V.cls as number)!==WAVERLEY_W8_IRON_UV.web,'its own class, past the gutter trough\'s');
 const code=new Glsl('').snippet(plain(between(fs,'waverley-iron-w39-valance')));
 const run=(u:number,f:number)=>withWidth(.004,()=>{const vars:Record<string,unknown>={vIronUv:[u,V.cls+f*WAVERLEY_W8_IRON_UV.span],ironF:f,ironW:.004,ironK:1};
  code({vars:vars as never});return vars.ironK as number;});
 const face=[.2,.35,.5,.65,.8].map(u=>run(u+3,.5));
 assert.ok(face.every(k=>Math.abs(k-V.face)<1e-9),`plain across the panel: ${face}`);
 assert.ok(Math.abs(run(4,.5)-V.face*V.jointTone)<1e-6&&Math.abs(run(4.03,.5)-V.face)<1e-9,'a crisp joint at the panel point');
 assert.ok(run(3.5,.02)>V.face&&run(3.5,.97)<V.face,'a lit lip at the foot, a shadow under the glass');
 // the soot patches and the along-the-member grade pass the valance by
 assert.match(fs,/grimeK = mix\(grimeK,1\.0,step\(21\.5000,vIronUv\.y\)\);/);
 assert.match(fs,/along\.paint|vIronUv\.y < 21\.5000\) \{ \/\/ wave 39: not the valance/);
 assert.ok(fs.indexOf('waverley-iron-w39-valance-begin')<fs.indexOf('the gusset plates and the valley trough'),'ahead of the trough\'s classes');
});

test('W39 S2: the wall head behind the edge truss reads as shaded stone, not a void; the outer face and the courses below untouched',()=>{
 const m=new THREE.MeshLambertMaterial({map:new THREE.Texture()});addArcadeInnerFill(m);addArcadeFarHeads(m);addArcadeAshlar(m);
 const fs=compile(m).fragmentShader,A=WAVERLEY_W35_WALL,F=WAVERLEY_GABLE_FACE,W=WAVERLEY_W39_WALL_HEAD;
 assert.ok(fs.indexOf('waverley-arcade-w39-head-begin')>fs.indexOf('waverley-arcade-w38-end'),'after wave 38');
 const dark=[.06,.045,.025];
 const exec=(n:number[],y:number,c:number[]=dark)=>{const vars:Record<string,unknown>={normal:n,cameraPosition:[0,0,0],vViewPosition:[-60,-y,-30],diffuseColor:[...c,1]};
  // an identity view: the normal's view-space form is its world one, the world position the view-space one negated
  const src=plain(between(fs,'waverley-arcade-w39-head')).replace('transpose( mat3( viewMatrix ) )*( -vViewPosition )','( -vViewPosition )').replace('( vec4( normal, 0.0 ) * viewMatrix ).xyz','normal');
  new Glsl('').snippet(src)({vars:vars as never});return (vars.diffuseColor as number[]).slice(0,3);};
 const inn=[-F.out[0],0,-F.out[1]],out=[F.out[0],0,F.out[1]];
 const head=exec(inn,7.9);assert.ok(head.every((v,i)=>Math.abs(v-A.stone[i]!*W.floor)<1e-4),`lifted to shaded stone ${head}`);
 const pale=[.6,.55,.4];assert.deepEqual(exec(inn,7.9,pale),pale,'a paler texel kept');
 assert.deepEqual(exec(out,7.9),dark,'the outer face (S1\'s)');assert.deepEqual(exec(inn,7),dark,'the courses below');assert.deepEqual(exec([0,1,0],8.05),dark,'the coping');
});
