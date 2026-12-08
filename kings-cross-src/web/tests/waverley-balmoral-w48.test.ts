// Wave 48 Balmoral weathering (F1, F6; both frontage baselines f3d31027, the W47 soot p1 score; wv-balmoral-east-end against R-wv2-a2
// and R-wv2-a): on the street fronts by day, the sill streaks 1.5x, broad weathering by bay and storey with the mean held, and the stone
// from salmon-pink toward sooted brown; the Mound face, the night and wave 42's own maps untouched.
import assert from 'node:assert/strict';
import test,{after} from 'node:test';
import * as THREE from 'three';
import {BALMORAL_LEVELS as L} from '../src/waverley-frontage-balmoral.ts';
import {BALMORAL_W46_SOOT,BALMORAL_W46_SURROUND as S,sootW46} from '../src/waverley-balmoral-w46.ts';
import {BALMORAL_W48_WEATHER as W,balmoralWeatherW48,blotchMeanW48,blotchRawW48,blotchW48,streakW48,toneW48} from '../src/waverley-balmoral-w48.ts';
import {buildWaverleyScene} from '../src/waverley-scene.ts';
import {DERIVATIVES,Glsl,Mat,type Value} from './glsl.ts';

const code=balmoralWeatherW48('1.0',{below:L.below,cornice:L.cornice,bay:L.bay}).split('// balmoral-weather-48-begin')[1]!
 .split('// balmoral-weather-48-end')[0]!.replace(/^\s*#.*$/gm,'').replaceAll('hemisphereLights[0].skyColor','sky');
const I4=new Mat(4,[1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1]),H=L.below+L.cornice,G=[.4,.4,.4];
const luma=(c:readonly number[])=>.2126*c[0]!+.7152*c[1]!+.0722*c[2]!;
/** the block's output on one wall fragment: bay `bay`, `x` m off the window's axis, `y` m over the street, `px` m per pixel */
const run=(bay:number,x:number,y:number,o:{n?:number[];sky?:number;own?:number;px?:number;c?:readonly number[]}={})=>{
 DERIVATIVES.width=(o.px??.11)/H;
 const vars:Record<string,Value>={diffuseColor:[...(o.c??G),1],vNormal:[...o.n??[0,0,-1]],viewMatrix:I4,balmoral42Own:o.own??0,
  vMapUv:[bay+.5+x/L.bay,(y+L.below)/H],sky:[o.sky??.7,o.sky??.7,o.sky??.7]};
 try{new Glsl('').run(code,{vars});}finally{DERIVATIVES.width=.002;}
 return (vars.diffuseColor as number[]).slice(0,3);};
/** the streak and blotch factor there: the output's luma over the toned input's (grey input: no chroma, so no greying) */
const factor=(bay:number,x:number,y:number,px=.11)=>luma(run(bay,x,y,{px}))/luma(toneW48(G));
const norm=blotchMeanW48(L.cornice);
const twin=(bay:number,x:number,y:number)=>{const u=bay+.5+x/L.bay;return streakW48(sootW46(u*L.bay,y,x,L.bay),L.bay,L.cornice)*blotchRawW48(blotchW48(u,y))/norm;};

test('wave 48 F1: the street fronts\' sill streaks 1.5x wave 46\'s, each face\'s mean held, as the GLSL\'s twin',()=>{
 assert.equal(W.streak.depth/BALMORAL_W46_SOOT.depth,1.5);
 let n=0;for(const [bay,x,y] of [[20,1.6,12.2],[21,-1.7,15.9],[33,1.9,19.5],[7,-.2,23.1],[12,1.0,8.6],[14,2.05,16.0]] as [number,number,number][]){
  const g=factor(bay,x,y),t=twin(bay,x,y);assert.ok(Math.abs(g-t)<3e-3,`bay ${bay} (${x}, ${y}): ${g.toFixed(4)} against the twin ${t.toFixed(4)}`);n++;}
 assert.equal(n,6);
 // under a sill (soot 0.6) the stone 1.5x as far below wave 46's lifted clean stone as wave 46 drew it
 const s=.6;assert.ok(streakW48(s,L.bay,L.cornice)<.82,`the streak factor at soot ${s}: ${streakW48(s,L.bay,L.cornice).toFixed(3)}`);
 assert.ok(Math.abs(streakW48(0,L.bay,L.cornice)-1)<.03,'clean stone barely moves (the lift)');
});

test('wave 48 F1: broad weathering by bay and storey, smooth, the mean held, nothing finer than a bay',()=>{
 const v:number[]=[];let jump=0;
 for(let u=.013;u<40;u+=.037){let prev=-1;for(let y=.05;y<L.cornice;y+=.11){const k=blotchRawW48(blotchW48(u,y))/norm;v.push(k);if(prev>=0)jump=Math.max(jump,Math.abs(k-prev));prev=k;}}
 const m=v.reduce((a,b)=>a+b,0)/v.length,q=[...v].sort((a,b)=>a-b),p=(f:number)=>q[Math.floor(f*q.length)]!;
 assert.ok(v.length>20000,`samples ${v.length}`);
 assert.ok(Math.abs(m-1)<.01,`the face's mean held: ${m.toFixed(4)}`);
 // MEASURED p5 0.80, p95 1.12 (pass 2; pass 1's 0.88-1.07 moved the east end's bay means only +-5% at native size): darker patches
 // deeper than the lighter ones lift (no pale streaks)
 assert.ok(p(.05)<.85&&p(.95)>1.08&&p(.95)<1.15,`p5 ${p(.05).toFixed(3)}, p95 ${p(.95).toFixed(3)}`);
 assert.ok(q.at(-1)!<1.2,`never near-white: max ${q.at(-1)!.toFixed(3)}`);
 // smooth: an east-end pixel (0.11 m) moves it under 3% (MEASURED 0.022 at the dark side's steepest, about 2 levels a pixel: a ramp, not a seam); broad: at 1 m apart along the face it is still well correlated
 assert.ok(jump<.03,`largest step between neighbouring pixels ${jump.toFixed(4)}`);
 const a:number[]=[],b:number[]=[];for(let u=.013;u<40;u+=.05)for(let y=1;y<L.cornice;y+=.7){a.push(blotchW48(u,y));b.push(blotchW48(u+1/L.bay,y));}
 const ma=a.reduce((s,x)=>s+x,0)/a.length,mb=b.reduce((s,x)=>s+x,0)/b.length;
 const cov=a.reduce((s,x,i)=>s+(x-ma)*(b[i]!-mb),0),r=cov/Math.sqrt(a.reduce((s,x)=>s+(x-ma)**2,0)*b.reduce((s,x)=>s+(x-mb)**2,0));
 assert.ok(r>.8,`correlation 1 m apart: ${r.toFixed(3)}`);
});

test('wave 48 F1: the streaks and blotches fade out in far views, the openings left clean',()=>{
 // a metre under 3.5 px and a bay under 8 px (0.6 m a pixel): the tone only
 assert.ok(Math.abs(factor(20,1.6,12.2,.6)-1)<1e-6,`far: ${factor(20,1.6,12.2,.6).toFixed(4)}`);
 assert.ok(Math.abs(factor(20,1.6,12.2)-1)>.02,'near: it acts');
 for(const [sill,,head] of S.rows){const y=(sill+head)/2;assert.ok(Math.abs(factor(20,0,y)-1)<1e-6,`the opening at ${y.toFixed(1)} m untouched`);}
});

test('wave 48 F6: the street fronts toward sooted brown at their own luma; the Mound face, the night and wave 42\'s maps untouched',()=>{
 const hsv=(c:readonly number[])=>{const mx=Math.max(...c),mn=Math.min(...c),d=mx-mn;return [60*(c[1]!-c[2]!)/d,d/mx];};
 // MEASURED BASE f3d31027 east end x 560-900 y 470-600: 118/92/75, hue 23.8, sat 0.365
 const base=[118,92,75],t=toneW48(base),[h,s]=hsv(t);
 assert.ok(h>28&&h<33,`hue ${h.toFixed(1)} (BASE 23.8)`);assert.ok(s>.24&&s<.29,`saturation ${s.toFixed(3)} (BASE 0.365)`);
 assert.ok(t[0]>t[1]&&t[1]>t[2],'still red-brown');assert.ok(Math.abs(luma(t)-luma(base))<1e-9,'luma held');
 // in the block, on a far east face (no streaks or blotches): the tone alone
 const c=[.46,.36,.29],e=run(20,1.6,12.2,{n:[1,0,0],px:.6,c}),te=toneW48(c);
 assert.ok(e.every((v,k)=>Math.abs(v-te[k]!)<1e-6),`east face: ${e.map(v=>v.toFixed(4))}`);
 for(const o of [{n:[-1,0,0]},{n:[0,0,1]},{sky:.1},{own:1}]){const r=run(20,1.6,12.2,{...o,c});
  assert.deepEqual(r.map(v=>+v.toFixed(9)),c,`untouched: ${JSON.stringify(o)}`);}
});

const built=buildWaverleyScene({lighting:false});
after(()=>built.dispose());
test('wave 48: the facade\'s day program carries the weathering once, after wave 46\'s surrounds',()=>{
 const mat=(built.group.getObjectByName('waverley-balmoral-facade') as THREE.Mesh).material as THREE.Material,lib=THREE.ShaderLib.lambert;
 const src={vertexShader:lib.vertexShader,fragmentShader:lib.fragmentShader,uniforms:{}};mat.onBeforeCompile(src as never,undefined as never);
 const f=src.fragmentShader,i=f.indexOf('// balmoral-weather-48-begin');
 assert.equal(f.split('// balmoral-weather-48-begin').length,2);assert.ok(i>f.indexOf('// balmoral-surround-46-end'));
});
