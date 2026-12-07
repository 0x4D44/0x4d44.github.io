// Wave 39 fabric (C5; both 0cbce0ad city baselines, wv-calton-hill-panorama): the far cornice line, the blocks' weathering grades and the
// far crowns' dulling (web/src/waverley-w39-fabric.ts), each run through the GLSL evaluator, and each in its program.
import assert from 'node:assert/strict';
import test from 'node:test';
import * as THREE from 'three';
import {buildWaverleyScene} from '../src/waverley-scene.ts';
import {WAVERLEY_W39_FAR_CROWNS_GLSL,WAVERLEY_W39_TONE,WAVERLEY_W39_WALLS_GLSL} from '../src/waverley-w39-fabric.ts';
import {Glsl} from './glsl.ts';

const luma=(c:readonly number[])=>.2126*c[0]!+.7152*c[1]!+.0722*c[2]!;
const body=(src:string)=>src.replace(/^\s*#.*$/gm,'').replace(/^\s*\/\/.*$/gm,'');
/** The walls' block on a stone of `rgb`, `top` storeys under the face's head (fabricAge.x in raw UV, 3.6 a storey), a pixel `span` storeys tall, `dist` m from the eye. */
function walls(o:{rgb?:readonly number[];top:number;span:number;dist:number;draw?:number;aged?:boolean}):number[]{
 const vars:Record<string,unknown>={diffuseColor:[...(o.rgb??[.4,.37,.33]),1],vMapUv:[3.3,10-o.top],vFabricAge:[10*3.6,o.aged===false?0:.6,(2+(o.draw??.5))/5.13],vViewPosition:[0,0,o.dist]};
 new Glsl('').run(body(WAVERLEY_W39_WALLS_GLSL),{vars:vars as never,fns:{fwidth:(x:unknown)=>typeof x==='number'?o.span:(x as number[]).map(()=>o.span)}});
 return (vars.diffuseColor as number[]).slice(0,3);
}

test('W39 C5: a far face\'s head carries a lit cornice over a dark shadow band at least a pixel each; a near face is as it was',()=>{
 const rgb=[.4,.37,.33],far={span:.2,dist:600,draw:.6},near={span:.02,dist:40,draw:.6};
 const plain=luma(walls({...far,top:1.5})),lit=luma(walls({...far,top:.2})),shadow=luma(walls({...far,top:.56})); // a pixel .2 storey: the lit band .085-.4, the shadow .4-.72
 assert.ok(lit>1.12*plain,`the cornice ${lit.toFixed(3)} over the wall ${plain.toFixed(3)}`);
 assert.ok(shadow<.7*plain,`the soffit shadow ${shadow.toFixed(3)} under the wall ${plain.toFixed(3)}`);
 for(const top of [.05,.15,.3,.5,1.5])assert.deepEqual(walls({...near,rgb,top}).map(v=>+v.toFixed(6)),rgb.map(v=>+v.toFixed(6)),`near, ${top} storey under the head`);
 assert.deepEqual(walls({...far,rgb,top:.56,aged:false}).map(v=>+v.toFixed(6)),rgb.map(v=>+v.toFixed(6)),'a face with no fabricAge (modern, the Castle\'s) untouched');
});

test('W39 C5: far blocks spread into sooted, as-built and cleaned grades, block by block, about the view\'s light; near walls keep theirs',()=>{
 const rgb=[.4,.37,.33],L=luma(rgb),grades=Array.from({length:200},(_,i)=>{const c=walls({rgb,top:2,span:.02,dist:600,draw:(i+.5)/200});return {k:luma(c)/L,chroma:Math.hypot(c[0]!-c[2]!,c[1]!-c[2]!)/Math.hypot(rgb[0]!-rgb[2]!,rgb[1]!-rgb[2]!)};});
 const mean=grades.reduce((a,g)=>a+g.k,0)/grades.length,dark=grades.filter(g=>g.k<.82),pale=grades.filter(g=>g.k>1.08);
 assert.ok(mean>.94&&mean<1.01,`the grades average ${mean.toFixed(3)}`);
 assert.ok(dark.length>.18*grades.length&&pale.length>.15*grades.length,`${dark.length} sooted, ${pale.length} cleaned of ${grades.length}`);
 assert.ok(dark.every(g=>g.chroma<.8)&&pale.every(g=>g.chroma>1.3),'the sooted cold, the cleaned warm');
 assert.ok(Math.max(...grades.map(g=>g.k))<=WAVERLEY_W39_TONE.clean[1]+1e-6,'no block lifted past the cleaned grade');
 for(const d of [.1,.4,.9])assert.deepEqual(walls({rgb,top:2,span:.02,dist:WAVERLEY_W39_TONE.near[0]-1,draw:d}).map(v=>+v.toFixed(6)),rgb.map(v=>+v.toFixed(6)),'a near wall as it was');
});

test('W39 C5: a crown past 700 m reads a darker green; one in the near views is untouched',()=>{
 const run=(dist:number)=>{const vars:Record<string,unknown>={outgoingLight:[.2,.32,.08],vViewPosition:[0,0,dist]};new Glsl('').run(body(WAVERLEY_W39_FAR_CROWNS_GLSL),{vars:vars as never});return vars.outgoingLight as number[];};
 assert.deepEqual(run(400),[.2,.32,.08]);
 const far=run(750),sat=(c:readonly number[])=>(Math.max(...c)-Math.min(...c))/Math.max(...c);
 // pass 4c (landing score: grey far woods): darker, still green, its blue well under its green
 assert.ok(luma(far)<.6*luma([.2,.32,.08])&&sat(far)>.7*sat([.2,.32,.08])&&far[2]!<.6*far[1]!,far.map(v=>v.toFixed(3)).join(', '));
});

test('W39 C5: the blocks are in the city walls\' program and the dulling in every Waverley crown program',()=>{
 const built=buildWaverleyScene({lighting:false});
 const shaderOf=(m:THREE.Material)=>{const lib=THREE.ShaderLib.lambert,s={vertexShader:lib.vertexShader,fragmentShader:lib.fragmentShader,uniforms:{}};m.onBeforeCompile(s as never,undefined as never);return s.fragmentShader;};
 try{const of=(name:string)=>(built.group.getObjectByName(name) as THREE.Mesh).material as THREE.Material;
  assert.ok(shaderOf(of('waverley-building-walls')).includes('waverley-w39-fabric-begin'));
  for(const name of ['waverley-tree-crowns','waverley-conifer-crowns'])assert.ok(shaderOf(of(name)).includes('waverley-w39-far-crowns-begin'),name);}
 finally{built.dispose();}
});
