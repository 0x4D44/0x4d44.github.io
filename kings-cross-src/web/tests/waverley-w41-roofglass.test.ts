// Wave 41, station roof glass seen from above (both 9aad319c station baselines, S1): by day the glass darker with a sky sheen set by
// each slope's facing, the white near bars held to the photo's ratio; at night each pane graded from its low edge up, mean-preserving.
import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import {addRoofSheen,w38RoofNightGlass,WAVERLEY_ROOF_PROFILE} from '../src/waverley-roof.ts';
import {WAVERLEY_W40_GLASS} from '../src/waverley-roof-w40.ts';
import {WAVERLEY_W41_GLASS,WAVERLEY_W41_NIGHT} from '../src/waverley-roofglass-w41.ts';
import {WAVERLEY_STATION_TEXTURES} from '../src/waverley-station-textures.ts';
import {WAVERLEY_W29_ROOF_NIGHT_BARS} from '../src/waverley-night.ts';
import {DERIVATIVES,Glsl,toValue} from './glsl.ts';

const compile=(m:THREE.Material)=>{const t={vertexShader:THREE.ShaderLib.lambert.vertexShader,fragmentShader:THREE.ShaderLib.lambert.fragmentShader,uniforms:{}} as unknown as THREE.WebGLProgramParametersWithUniforms;
 m.onBeforeCompile(t,{} as THREE.WebGLRenderer);return t;};
const between=(s:string,tag:string)=>{const a=s.indexOf(`// ${tag}-begin`);assert.ok(a>=0,tag);return s.slice(s.indexOf('\n',a),s.indexOf(`// ${tag}-end`,a));};
const plain=(b:string)=>b.split('\n').filter(l=>!l.trim().startsWith('#')).join('\n');
const luma=(c:readonly number[])=>.2126*c[0]!+.7152*c[1]!+.0722*c[2]!;
const withWidth=<T>(w:number,f:()=>T):T=>{const was=DERIVATIVES.width;DERIVATIVES.width=w;try{return f();}finally{DERIVATIVES.width=was;}};
const P=WAVERLEY_ROOF_PROFILE,T=WAVERLEY_STATION_TEXTURES.cassettes.tile,F=WAVERLEY_W40_GLASS,G=WAVERLEY_W41_GLASS;
const PITCH=Math.atan2(P.rise,P.pitch/2);

const day=()=>{const m=new THREE.MeshLambertMaterial();addRoofSheen(m);const fs=compile(m).fragmentShader;
 assert.ok(fs.indexOf('waverley-roofglass-w41-day-begin')>fs.indexOf('#include <fog_fragment>')&&fs.indexOf('waverley-roofglass-w41-day-begin')>fs.indexOf('waverley-roof-w40-glass-end'),'after the haze and wave 40');
 const code=new Glsl('').snippet(plain(between(fs,'waverley-roofglass-w41-day')));
 // the eye `dist` m off, `drop` rad below level, looking west (world -x) under the identity view, at a slope facing east (toward the eye)
 return (x:number,v:number,{dist=30,drop=.25,dayLevel=1,look=1,fw=.03,face=1}:{dist?:number;drop?:number;dayLevel?:number;look?:number;fw?:number;face?:number}={})=>withWidth(fw,()=>{
  const h=Math.cos(drop),eye=[dist*h*look,dist*Math.sin(drop),dist*h*Math.sqrt(1-look*look)];
  const vars:Record<string,unknown>={gl_FragColor:[v,v,v,1],vMapUv:[x/T[0],.3],vViewPosition:eye,viewMatrix:toValue(new THREE.Matrix4()),WAVERLEY_SHEEN_DAY:dayLevel,normal:[face*Math.sin(PITCH),Math.cos(PITCH),0]};
  code({vars:vars as never});return (vars.gl_FragColor as number[])[0]!;});};

test('W41 S1 day: the glass darker toward R-wv1-a\'s ratio to the sky, with a sheen set by the mirrored view ray; bars, glare, east views and night kept',()=>{
 const run=day(),v=.37;
 // MEASURED: BASE's near rows' median ~.63-.73 of the sky, R-wv1-a's ~.5-.67, its panes' p25 ~.4-.48 (BASE ~.5-.59): the near panes x ~.6-.85
 const ks=[.15,.25,.35,.45].map(drop=>run(2,v,{drop})/v);
 for(const k of ks)assert.ok(k>=G.pane[0]-1e-9&&k<=G.pane[1]+1e-9,`pane x ${k.toFixed(3)}`);
 const mean=ks.reduce((s,k)=>s+k,0)/ks.length;
 assert.ok(mean>.6&&mean<.85,`the near panes' mean x ${mean.toFixed(3)}`);
 // the sheen: seen at a glance (the mirrored ray low toward the horizon) the glass is brighter than seen steeply (the ray to the zenith)
 assert.ok(run(2,v,{drop:.08})>run(2,v,{drop:.5})+.1*v,`glance ${run(2,v,{drop:.08}).toFixed(3)} > steep ${run(2,v,{drop:.5}).toFixed(3)}`);
 // and it varies with the slope's facing: an east-facing slope seen from the east, a west-facing slope tilted away from the eye
 assert.ok(Math.abs(run(2,v,{drop:.45})-run(2,v,{drop:.45,face:-1}))>.05*v,'with each slope\'s facing');
 // the near bars never lifted, and kept well over the darkened glass
 const bar=F.bar[1]+.05,kb=run(2,bar)/bar,kp=run(2,v)/v;
 // (pass 3: with the cap the bar's factor is near the panes', so its value is what holds: R-wv1-a's bars p90 ~1.8-1.9 x the panes' p25)
 assert.ok(kb<=1+1e-9&&run(2,bar)>1.5*run(2,v),`a bar ${run(2,bar).toFixed(3)} against the panes ${run(2,v).toFixed(3)}`);
 // pass 2: a white bar held under barCap (R-wv1-a's bars ~.6-.9 of the sky), still brighter than the darkened glass round it
 const white=.88,kw=run(2,white);
 assert.ok(Math.abs(kw-G.barCap)<1e-6&&kw>v*kp,`a white bar to ${kw.toFixed(3)}`);
 assert.ok(Math.abs(run(2,.99)-.99)<1e-9,'the sun\'s glare keeps BASE\'s level');
 assert.equal(run(2,v,{dayLevel:0}),v,'night');
 assert.equal(run(2,v,{look:-.5}),v,'looking east keeps BASE');
 assert.equal(run(2,v,{drop:-.2}),v,'seen from under the roof\'s height (wv-north-bridge-side) BASE kept');
 assert.equal(run(2,v,{dist:F.farEnd[1]+1}),v,'wv-overview\'s distance keeps BASE');
});

// the eye 30 m east of the pane and 8 m over it (wv-roof-from-north-bridge looks west over the roof)
const night=()=>{const text=w38RoofNightGlass(WAVERLEY_W29_ROOF_NIGHT_BARS);
 assert.ok(text.indexOf('waverley-roofglass-w41-night-begin')>text.indexOf('waverley-roof-w40-night-end'),'after wave 40\'s ridge grade');
 const code=new Glsl('').snippet(plain(between(text,'waverley-roofglass-w41-night')));
 return (x:number,z=.3,level=1,nx=.37,eye=[30,8,0])=>{const vars:Record<string,unknown>={cameraPosition:[x+eye[0]!,8+eye[1]!,z+eye[2]!],vStationLampNormal:[nx,.93,0],vStationLampWorld:[x,8,z],uStationLampLevel:level,uStationLampSnow:0,totalEmissiveRadiance:[.2,.2,.2],diffuseColor:[.5,.5,.5,1]};
  code({vars:vars as never});return {glow:(vars.totalEmissiveRadiance as number[]).map(c=>c/.2),lit:(vars.diffuseColor as number[]).slice(0,3).map(c=>c/.5)};};};

test('W41 S1 night (pass 4): each sheet ~2:1 from its ridge-side edge down and cooler at its foot, some sheets darker, the ridge grade kept; level 0, flat roofs, east views and far eyes unchanged',()=>{
 const run=night(),N=WAVERLEY_W41_NIGHT,S=P.pitch/2/N.panes,disp=(k:number)=>Math.pow(k,1/2.2);
 // over whole bays and many columns: the mean factor near 1 (the displayed level is set by measurement: own rg4, dark .55 gave p50 40; rg5, 1.2 gave 71; rg7, .9 on one ramp gave 79)
 let sum=0,n=0;for(let i=0;i<240;i++)for(let j=0;j<40;j++){sum+=luma(run(3*P.pitch*(i+.5)/240,j*.9+.3).lit);n++;}
 assert.ok(sum/n>.45&&sum/n<1.1,`linear x ${(sum/n).toFixed(3)}`);
 // each sheet's ridge-side edge to its low edge, the same column: at least 2:1 displayed; on both slopes (sheets aligned to the slope)
 // pass 5 (p2 score: two sheets per slope restarted bright mid-slope): one ramp over the whole slope, gutter to ridge
 assert.equal(S,P.pitch/2,'one sheet per slope');
 const mid=[1,2,3,4,5].map(x=>luma(run(x).lit));assert.ok(mid.every((v,i)=>i===0||v>mid[i-1]!),`rising gutter to ridge ${mid.map(v=>v.toFixed(2))}`);
 for(const [lo,hi] of [[.05,S-.05],[P.pitch-.05,P.pitch-S+.05]] as const){
  const l=luma(run(lo).lit),h=luma(run(hi).lit);assert.ok(disp(h/l)>=2,`sheet ${lo}-${hi}: ${disp(h/l).toFixed(2)}:1 displayed`);}
 // some sheets darker than others (one tone per sheet and column)
 const tones=Array.from({length:30},(_,j)=>luma(run(.5,j*.9+.3).lit));
 assert.ok(Math.max(...tones)/Math.min(...tones)>1.3,'sheet to sheet');
 assert.ok(Math.abs(luma(run(.5,.3).lit)-luma(run(.52,.31).lit))<.03,'one tone across a sheet column');
 // cooler toward the foot of each sheet, neutral at its ridge-side edge; the glow and the lit glass alike
 const top=run(S-.05).lit,bot=run(.05).lit;
 assert.ok(bot[2]!/bot[0]!>1.2&&top[2]!/top[0]!<1.05,`foot b/r ${(bot[2]!/bot[0]!).toFixed(2)}, ridge-side edge ${(top[2]!/top[0]!).toFixed(2)}`);
 assert.ok(run(.5).glow.every((c,i)=>Math.abs(c-run(.5).lit[i]!)<1e-9),'one grade on glow and lit glass');
 assert.deepEqual(run(2,.3,0),{glow:[1,1,1],lit:[1,1,1]},'level 0');
 const same={glow:[1,1,1],lit:[1,1,1]};
 assert.deepEqual(run(.5,.3,1,.37,[-30,8,0]),same,'looking east');
 assert.deepEqual(run(.5,.3,1,.37,[30,-2,0]),same,'from under the roof\'s height');
 assert.deepEqual(run(.5,.3,1,.37,[N.dist[1]+10,40,0]),same,'from far off (Calton Hill)');
 assert.deepEqual(run(2,.3,1,0),same,'flat roofs');
 // where the sheets are not resolved (the far rows), the far lift instead, to hold the view's mean; never on the near panes
 const far=withWidth(1/N.px[0]+.01,()=>run(.5));
 assert.ok(far.lit.every(c=>Math.abs(c-N.far)<1e-9),'unresolved: the far lift');
 assert.ok(N.far>1&&N.far<=1.6,'a slight lift');
});
