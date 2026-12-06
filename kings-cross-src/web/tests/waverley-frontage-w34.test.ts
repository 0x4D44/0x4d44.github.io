// Wave 34 frontage (F1, F2, F6; both frontage baselines dc25aa63; R-wv2-a2, R-wv2-b): the street windows sky-holding glass behind pale
// sashes, the bow roofs coursed stone, a numeral ring on the dials, the hotel's stone one tan on every face. By day only.
import assert from 'node:assert/strict';
import test,{after} from 'node:test';
import * as THREE from 'three';
import {rgb} from '../src/materials.ts';
import {HANDS,handMatrix} from '../src/clocks.ts';
import type {ClockDial} from '../src/clocks.ts';
import {BALMORAL_BOW_SLATE,BALMORAL_COLOURS,BALMORAL_LEVELS} from '../src/waverley-frontage-balmoral.ts';
import {WAVERLEY_REAR_COLUMN_NIGHT} from '../src/waverley-frontage-bridges.ts';
import {BALMORAL_DIAL_34,BALMORAL_W34,balmoralDial34,balmoralStone34} from '../src/waverley-frontage-tone.ts';
import {buildWaverleyScene} from '../src/waverley-scene.ts';
import {DERIVATIVES,Glsl,Mat,type Value} from './glsl.ts';

const block=(s:string,n:string)=>{const b=s.split(`// ${n}-begin`)[1]?.split(`// ${n}-end`)[0];assert.ok(b,n);return b.replace(/^\s*#.*$/gm,'');};
const luma=(c:readonly number[])=>.2126*c[0]!+.7152*c[1]!+.0722*c[2]!;
const I4=()=>new Mat(4,[1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1]);
const P=10,S=[0,0,-1],W=[-1,0,0],L=BALMORAL_LEVELS,stone=rgb(BALMORAL_COLOURS.stone),slate=rgb(BALMORAL_BOW_SLATE.colour);
const paint={bowSlate:slate,lead:rgb(BALMORAL_COLOURS.lead),pane:rgb(BALMORAL_COLOURS.pane),box:[-100,-100,100,100]};
let built:ReturnType<typeof buildWaverleyScene>|undefined;after(()=>built?.dispose());
const scene=()=>built??=buildWaverleyScene({lighting:false});
/** the chunk on one fragment: albedo col, normal n, m over P, u (bays); returns [albedo, emissive] */
const run=(kind:'facade'|'paint'|'tower',col:readonly number[],n:readonly number[],h:number,u=.02,o:{sky?:number;tex?:readonly number[];eastFrom?:number}={})=>{
 DERIVATIVES.width=.0005;const g=new Glsl(''),s=o.sky??.7;
 const vars:Record<string,Value>={diffuseColor:[...col,1],totalEmissiveRadiance:[0,0,0],vColor:[...col],vNormal:[...n],viewMatrix:I4(),cameraPosition:[3,P+h,0],vViewPosition:[0,0,0],vMapUv:[u,(h+L.below)/(L.below+L.cornice)],map:0 as never,sky:[s,s,s]};
 const code=block(balmoralStone34('1.0',P,kind,{tile:{...L,eastFrom:o.eastFrom??-99},paint}),'balmoral-stone-34').replaceAll('hemisphereLights[0].skyColor','sky').replaceAll('texture2D(map,vMapUv)',`vec4(${(o.tex??[.5,.4,.3]).join(',')},1.0)`);
 try{g.run(code,{vars});}finally{DERIVATIVES.width=.002;}
 return [(vars.diffuseColor as number[]).slice(0,3),vars.totalEmissiveRadiance as number[]] as const;};
const hue=(c:readonly number[])=>{const [r,g,b]=c.map(v=>Math.pow(Math.max(v,0),1/2.2)) as [number,number,number];return 60*(g-b)/(r-b);};

test('wave 34 F6: mauve, peach and pink-red stone land on one tan, street and Mound within a few degrees',()=>{
 const hs:number[]=[];
 for(const kind of ['facade','paint','tower'] as const)for(const n of [S,W])for(const c of [[.35,.28,.25],[.5,.38,.33],[.4,.31,.2]])hs.push(hue(run(kind,c,n,30)[0]));
 assert.ok(Math.max(...hs)-Math.min(...hs)<6&&Math.min(...hs)>28&&Math.max(...hs)<40,`${Math.min(...hs).toFixed(1)}-${Math.max(...hs).toFixed(1)}`);
 assert.ok(Math.abs(luma(run('paint',stone,S,30)[0])/luma(stone)-1)<.02,'the street luma held');
 assert.ok(luma(run('paint',stone,W,30)[0])<luma(stone)*.9,'the Mound weathered');
});

test('wave 34 F1: every street window holds the sky behind a pale sash, varied window to window, on the Mound too',()=>{
 for(const [y,w,h] of BALMORAL_W34.glass.windows){
  const ry=y+h*.25,du=w*.3/L.bay;
  const lit=Array.from({length:24},(_,i)=>luma(run('facade',[.01,.01,.01],S,ry,i+.5+du)[1]));
  assert.ok(Math.min(...lit)>.02&&Math.max(...lit)/Math.min(...lit)>1.5,`at ${y} m: ${Math.min(...lit).toFixed(3)}-${Math.max(...lit).toFixed(3)}`);
  const [sash,em]=run('facade',[.01,.01,.01],S,ry,.5);assert.ok(luma(sash)>.5&&luma(em)<.005,`the centre bar pale at ${y} m`);
  const wall=run('facade',stone,S,ry,.02);assert.equal(luma(wall[1]),0,'the wall not glazed');
  // re-pinned (wave 35, deliberately: both frontage baselines 27fa62cf name the Mound windows black; was none on the Mound)
  const mound=Array.from({length:24},(_,i)=>luma(run('facade',[.01,.01,.01],W,ry,i+.5+du*.5)[1]));
  assert.ok(Math.min(...mound)>.01&&Math.max(...mound)/Math.min(...mound)>1.5,`on the Mound at ${y} m: ${Math.min(...mound).toFixed(3)}-${Math.max(...mound).toFixed(3)}`);
 }
});

test('wave 34 F1 pass 2: a window wrapping onto a narrow return of the Princes Street front stays one window, without upright bars',()=>{
 const E=[.97,0,-.24],dark=[.01,.01,.01];// the fragment stands at x 3; `eastFrom` 50 puts it on a return
 for(let i=0;i<6;i++){const u=i+.6;
  const front=luma(run('facade',dark,S,9.9,u)[1]),ret=luma(run('facade',dark,E,9.9,u,{eastFrom:50})[1]);
  assert.ok(Math.abs(front-ret)<1e-9&&ret>.005,`lit as the front (${front} ${ret})`);}
 assert.ok([0,1,2,3].some(i=>Math.abs(luma(run('facade',dark,E,9.9,i+.6)[1])-luma(run('facade',dark,S,9.9,i+.6)[1]))>1e-3),'the east front its own windows');
 assert.ok(luma(run('facade',dark,E,9.9,.5)[0])>.5&&luma(run('facade',dark,E,9.9,.5,{eastFrom:50})[0])<.1,'no centre bar on the return');
});

test('wave 34 F1: the bow roofs a stone well over their slate; the mansard left',()=>{
 const cone=[0,.37,-.93];let min=9;for(let h=26.2;h<28.5;h+=.1)min=Math.min(min,luma(run('paint',slate,cone,h)[0]));
 assert.ok(min>luma(slate)*1.5,`${min}`);
 const mansard=rgb(BALMORAL_COLOURS.slate),c=run('paint',mansard,cone,27)[0];assert.ok(luma(c)<luma(mansard)*1.01);
});

test('wave 34 F2: twelve dark numeral bars, a dark rim and a white centre; broad hands',()=>{
 const R=1.6,c=[5,45,7],code=block(balmoralDial34([{centre:c,normal:[0,0,1]}],R),'balmoral-dial-34');
 const at=(r:number,a:number)=>{const p=[c[0]!+R*r*Math.sin(a),c[1]!+R*r*Math.cos(a),c[2]!];DERIVATIVES.width=.01;
  const vars:Record<string,Value>={diffuseColor:[1,1,1,1],totalEmissiveRadiance:[1,1,1],cameraPosition:p,vViewPosition:[0,0,0],viewMatrix:I4()};
  try{new Glsl('').run(code,{vars});}finally{DERIVATIVES.width=.002;}return (vars.diffuseColor as number[])[0]!;};
 for(let k=0;k<12;k++){assert.ok(at(.75,k*Math.PI/6)<.2,`bar ${k}`);assert.ok(at(.75,(k+.5)*Math.PI/6)>.6,`gap ${k}`);}
 assert.ok(at(.97,.3)<.2&&at(.3,.3)>.95);
 const dials=scene().group.getObjectByName('waverley-frontage')!.userData.clockDials as ClockDial[];assert.equal(dials.length,4);
 for(const d of dials){const w=new THREE.Vector3().setFromMatrixColumn(handMatrix(d,HANDS.minute,0),0).length();assert.ok(Math.abs(w-HANDS.minute.width*d.radius*BALMORAL_DIAL_34.hands)<1e-6);}
});

test('wave 34: by day only; the night programs keep their bytes',()=>{
 const shaderOf=(name:string,level:number)=>{const m=scene().group.getObjectByName(name) as THREE.Mesh;WAVERLEY_REAR_COLUMN_NIGHT.level.value=level;
  const s={vertexShader:THREE.ShaderLib.lambert.vertexShader,fragmentShader:THREE.ShaderLib.lambert.fragmentShader,uniforms:{} as Record<string,THREE.IUniform>};
  try{(m.material as THREE.Material).onBeforeCompile(s as never,undefined as never);return s.fragmentShader;}finally{WAVERLEY_REAR_COLUMN_NIGHT.level.value=0;}};
 for(const [name,mark] of [['waverley-balmoral-facade','balmoral-stone-34'],['waverley-frontage-structure','balmoral-stone-34'],['waverley-balmoral-tower','balmoral-stone-34'],['waverley-balmoral-clock-dials','balmoral-dial-34']] as const){
  assert.ok(shaderOf(name,0).includes(mark),`${name} day`);assert.ok(!shaderOf(name,.5).includes(mark),`${name} night`);
 }
 for(const kind of ['facade','paint','tower'] as const){const [c,e]=run(kind,stone,S,10,.6,{sky:.05});assert.deepEqual([...c],[...stone]);assert.deepEqual([...e],[0,0,0]);}
});
