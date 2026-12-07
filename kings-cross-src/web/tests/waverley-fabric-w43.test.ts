// Wave 43 fabric (C5; both 38ed197f city baselines, the context view wv-calton-hill-from-north-bridge): the North Bridge office slab's
// windows each their own blind, raised sash or glass value, its storeys their own stone, by day and near only (web/src/waverley-fabric-w43.ts),
// run through the GLSL evaluator, and in the walls' program.
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import test from 'node:test';
import * as THREE from 'three';
import {unpackWaverleyScene} from '../../core/waverley-data.ts';
import {buildWaverleyScene} from '../src/waverley-scene.ts';
import {FACADE_GLASS} from '../src/materials.ts';
import {FACADE_AGE} from '../src/waverley-city.ts';
import {WAVERLEY_W43_SLAB,waverleyW43SlabCore,waverleyW43SlabGlsl} from '../src/waverley-fabric-w43.ts';
import {Glsl} from './glsl.ts';

const G=FACADE_GLASS.stone,S=WAVERLEY_W43_SLAB;
const luma=(c:readonly number[])=>.2126*c[0]!+.7152*c[1]!+.0722*c[2]!;
/** The grade at map UV `u` on a face `face` (fabricAge.z) with BASE's diffuse `d`, gate `g`. */
const grade=(u:[number,number],o:{d?:number[];g?:number;face?:number}={}):number[]=>{
 const vars:Record<string,unknown>={diffuseColor:[...(o.d??[.2,.2,.2]),1],w43U:u,w43G:o.g??1,vFabricAge:[30,.7,o.face??.39]};
 new Glsl('').run(waverleyW43SlabCore(G,FACADE_AGE.panes),{vars:vars as never,fns:{fwidth:()=>[.001,.001]}});return (vars.diffuseColor as number[]).slice(0,3);};
/** A point in the glass of bay `c` at glass-local `q` (0-1 across, 0-1 up). */
const at=(c:[number,number],q:[number,number]):[number,number]=>[c[0]+G[0]+(G[1]-G[0])*q[0],c[1]+G[2]+(G[3]-G[2])*q[1]];
const cells=Array.from({length:12*8},(_,i)=>[i%12,Math.floor(i/12)] as [number,number]);

test('W43 C5: the slab\'s windows differ: about two in five blinded to their own depth in three fabric tones, some sashes raised, bare glass at its own value',()=>{
 // dark glass .1 (bare .072-.125), a blind at least ~.2, the raised sash's room .05; sampled off the sash bars (x .27)
 const d=[.1,.1,.1],top=cells.map(c=>grade(at(c,[.27,.95]),{d})),blinded=top.filter(c=>luma(c)>.16);
 const share=blinded.length/cells.length;assert.ok(cells.length===96&&share>S.blind.share-.13&&share<S.blind.share+.13,`blinded share ${share.toFixed(2)}`);
 const tones=new Set(blinded.map(c=>(c[0]!-c[2]!).toFixed(4))); /* the glass's grey share leaves r-b the fabric's own */assert.equal(tones.size,3,'three blind tones');
 for(const c of blinded){assert.ok(c[0]!>=c[2]!,'a blind warm or neutral, never blue');}
 // each blind's foot its own: the depth at which the glass returns differs window to window
 const feet=new Set(cells.filter((_,i)=>blinded.includes(top[i]!)).map(c=>{for(let q=.94;q>0;q-=.02){const v=grade(at(c,[.27,q]),{d});if(luma(v)<.16)return q.toFixed(2);}return '0';}));
 assert.ok(feet.size>=6,`blind depths ${feet.size} distinct`);
 const foot=cells.map(c=>grade(at(c,[.27,.05]),{d})),open=foot.filter(c=>Math.abs(luma(c)-WAVERLEY_W43_SLAB.open.tone)<1e-6);
 assert.ok(open.length>=3&&open.length<=cells.length*.2,`raised sashes ${open.length}`);
 const bare=cells.map((c,i)=>luma(top[i]!)<.16&&!open.includes(foot[i]!)?luma(grade(at(c,[.27,.4]),{d}))/luma(d):NaN).filter(v=>!isNaN(v));
 assert.ok(Math.min(...bare)<.85&&Math.max(...bare)>1.12,`bare glass ${Math.min(...bare).toFixed(2)}-${Math.max(...bare).toFixed(2)} of BASE's`);
});

test('W43 C5: each storey\'s stone its own value, every bay of a storey alike; off the gate BASE\'s',()=>{
 const d=[.3,.27,.23],row=(y:number)=>Array.from({length:8},(_,x)=>luma(grade([x+.02,y+.95],{d}))/luma(d));
 const rows=Array.from({length:8},(_,y)=>row(y));
 for(const r of rows)assert.ok(Math.max(...r)-Math.min(...r)<1e-9,'one value along a storey');
 const v=rows.map(r=>r[0]!);assert.ok(Math.max(...v)-Math.min(...v)>.06&&Math.min(...v)>=S.storey[0]-1e-9&&Math.max(...v)<=S.storey[1]+1e-9,`storeys ${v.map(x=>x.toFixed(3)).join(' ')}`);
 for(const c of cells.slice(0,20))for(const q of [[.27,.95],[.27,.05],[.02,.5]] as [number,number][])assert.deepEqual(grade(at(c,q),{d,g:0}).map(x=>+x.toFixed(9)),d,'gate 0: BASE\'s');
});

/** The whole chunk's gate, with the day level `day`, the pixel's span in bays `w`, the world point `x`,`z`, the face's soot `soot`. */
const gate=(o:{day:number;w:number;x:number;z:number;soot?:number}):number=>{
 const src=waverleyW43SlabGlsl(G,FACADE_AGE.panes).split('\n').filter(l=>!l.startsWith('#')&&!l.startsWith('//')).join('\n')
  .replace(/smoothstep\( 0\.50, 1\.50, dot\( directionalLights\[ 0 \]\.color, vec3\( 0\.3333 \) \) \)/,'w43Day').replace(/diffuseColor\.rgb = mix\( diffuseColor\.rgb, w43D, w43G \);/,'w43Out = w43G;');
 assert.ok(src.includes('w43Out = w43G;')&&src.includes('w43Day *'),'the chunk has its day level and its gate');
 const vars:Record<string,unknown>={w43Day:o.day,w43Out:-1,vMapUv:[3.5,2.5],vFabricAge:[30,o.soot??.7,.4],vBounceW:[o.x,10,o.z],diffuseColor:[.2,.2,.2,1]};
 new Glsl('').run(src,{vars:vars as never,fns:{fwidth:()=>[o.w,o.w]}});return vars.w43Out as number;};
test('W43 C5: the grade only on the slab\'s box, by day, near; night, far views, plain faces and other blocks keep BASE\'s',()=>{
 const x=150,z=-110;assert.equal(gate({day:1,w:.01,x,z}),1);
 for(const o of [{day:0,w:.01,x,z},{day:1,w:S.far[1]+.01,x,z},{day:1,w:.01,x,z,soot:0},{day:1,w:.01,x:S.box[1]+1,z},{day:1,w:.01,x,z:S.box[2]-1}])assert.equal(gate(o),0,JSON.stringify(o));
});

test('W43 C5: the box holds way/62065007\'s footprint, and no block but the two 8-storey offices reaches into it',()=>{
 const d=unpackWaverleyScene(JSON.parse(readFileSync(new URL('../src/data/waverley-scene.json',import.meta.url),'utf8'))),b=S.box;
 const inBox=(p:readonly number[])=>p[0]!>=b[0]&&p[0]!<=b[1]&&p[1]!>=b[2]&&p[1]!<=b[3];
 const slab=d.buildings.find(o=>o.id==='way/62065007')!;assert.ok(slab.outer.every(inBox),'the whole footprint');
 const reach=d.buildings.filter(o=>o.outer.some(inBox)).map(o=>o.id).sort();assert.deepEqual(reach,['way/1321444013','way/62065007']);
});

test('W43 C5: the chunk in the walls\' program after the facade\'s sashes and wave 39\'s walls, before the vertex colour',()=>{
 const built=buildWaverleyScene({lighting:false});
 try{const m=(built.group.getObjectByName('waverley-building-walls') as THREE.Mesh).material as THREE.Material,lib=THREE.ShaderLib.lambert,s={vertexShader:lib.vertexShader,fragmentShader:lib.fragmentShader,uniforms:{}};
  m.onBeforeCompile(s as never,undefined as never);const w=s.fragmentShader,a=w.indexOf('waverley-w43-slab-begin');
  assert.ok(a>w.indexOf('float ageTop')&&w.indexOf('float ageTop')>0,'after the facade age');assert.ok(a<w.indexOf('#include <color_fragment>'),'before the vertex colour');
 }finally{built.dispose();}
});
