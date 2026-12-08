// Wave 45 Calton (C4; both 6e336ca8 city baselines, wv-calton-hill-d2 against R-wv3-d2): the Governor's House's shaded faces take a
// day bounce, its lit faces keep BASE's; the modern blocks' ribbon faces each their own spandrels and each pane its own blind or state
// (web/src/waverley-calton-w45.ts), run through the GLSL evaluator, and in the city's programs.
import assert from 'node:assert/strict';
import test from 'node:test';
import * as THREE from 'three';
import {buildWaverleyScene} from '../src/waverley-scene.ts';
import {WAVERLEY_W45_GOVERNOR,WAVERLEY_W45_MODERN,w45GovernorBox,w45GovernorCore,w45ModernCore} from '../src/waverley-calton-w45.ts';
import {GOVERNORS_HOUSE} from '../src/waverley-city-monuments.ts';
import {FACADE_GLASS} from '../src/materials.ts';
import {unpackWaverleyScene} from '../../core/waverley-data.ts';
import sceneFile from '../src/data/waverley-scene.json' with {type:'json'};
import {Glsl} from './glsl.ts';

const BOX=[0,10,0,10],G=FACADE_GLASS.stone;
const governor=(o:{day?:number;away:number;x?:number}):number[]=>{
 const vars:Record<string,unknown>={w45Add:[0,0,0],w45Day:o.day??1,w45Away:o.away,w45Sun:[1,.9,.8],vW45:[o.x??5,20,5]};
 new Glsl('').run(w45GovernorCore(BOX),{vars:vars as never});return vars.w45Add as number[];};

test('W45 C4: the Governor\'s House\'s faces turned from the sun take share of its diffuse by day; lit faces, night and outside keep BASE\'s',()=>{
 const S=WAVERLEY_W45_GOVERNOR.share;
 assert.deepEqual(governor({away:1}).map(v=>+v.toFixed(9)),[S,S*.9,S*.8].map(v=>+v.toFixed(9)),'a shaded face');
 assert.ok(governor({away:.5})[0]!>0&&governor({away:.5})[0]!<S,'a grazing face, part');
 for(const [o,why] of [[{away:0},'a face square to the sun'],[{away:1,day:0},'night'],[{away:1,x:11},'outside the box']] as const)
  assert.deepEqual(governor(o),[0,0,0],why);
});

test('W45 C4: the box holds the house\'s outline and its west tower, and no other Calton monument',()=>{
 const house=unpackWaverleyScene(sceneFile).buildings.find(b=>b.id===GOVERNORS_HOUSE.id)!;assert.ok(house,'the house');
 const [x0,x1,z0,z1]=w45GovernorBox(house.outer,GOVERNORS_HOUSE.west),inB=(x:number,z:number)=>x>=x0&&x<=x1&&z>=z0&&z<=z1;
 assert.ok(house.outer.length>4&&house.outer.every(p=>inB(p[0],p[1])),'the outline');
 const w=GOVERNORS_HOUSE.west;assert.ok(inB(w.at[0]-w.r,w.at[1])&&inB(w.at[0]+w.r,w.at[1]),'the west tower');
 assert.ok(x1-x0<120&&z1-z0<120,`a house-sized box ${(x1-x0).toFixed(0)} x ${(z1-z0).toFixed(0)} m`);
 assert.deepEqual(w45GovernorBox(undefined),[0,-1,0,-1],'no house: an empty box');
});

/** The ribbon factor at remapped bay uv `uv`, face draw `key`, pixel span `fw`. */
const modern=(uv:[number,number],o:{key:number;fw?:number;day?:number;rib?:number}):number=>{
 const vars:Record<string,unknown>={w45K:1,w45Day:o.day??1,w45Rib:o.rib??1,w45Uv:uv,w45Fw:o.fw??.1,w45Key:o.key};
 new Glsl('').run(w45ModernCore(G),{vars:vars as never});return vars.w45K as number;};
const spandrelY=G[2]/2,glassMid:[number,number]=[(G[0]+G[1])/2,(G[2]+G[3])/2],glassTop:[number,number]=[(G[0]+G[1])/2,G[3]-.01];

test('W45 C4: each ribbon face its own spandrel: dark panels, grey render or BASE\'s stone, by its draw, in the shares asked',()=>{
 const M=WAVERLEY_W45_MODERN;
 assert.equal(modern([.5,spandrelY],{key:.1}),M.spandrel[0][1],'dark panels');
 assert.equal(modern([.5,spandrelY],{key:.5}),M.spandrel[1][1],'grey render');
 assert.equal(modern([.5,spandrelY],{key:.9}),1,'BASE\'s stone');
 // the mullion between panes keeps its stone: only the band between the glass rows changes
 assert.equal(modern([.05,glassMid[1]],{key:.1}),1,'mullion');
 const tones=new Set(Array.from({length:100},(_,i)=>modern([3.5,spandrelY],{key:(i+.5)/100})));assert.equal(tones.size,3,'three spandrel kinds');
 // far off, the band's share of the bay, not a speckle of rows
 const far=modern([.5,glassMid[1]],{key:.1,fw:.8});assert.ok(Math.abs(far-(1-(1-(G[3]-G[2]))*(1-M.spandrel[0][1])))<1e-3,`far ${far}`); // the shader's share to 4 places
});

test('W45 C4: each pane its own state: blinds at the head, a few bright and a few dark; far, night and punched faces keep BASE\'s',()=>{
 const M=WAVERLEY_W45_MODERN,key=.8;let blinds=0,bright=0,dark=0;const N=400;
 for(let i=0;i<N;i++){const bx=i%40,st=Math.floor(i/40),top=modern([bx+glassTop[0],st+glassTop[1]],{key}),mid=modern([bx+glassMid[0],st+G[2]+.01],{key});
  if(top===M.blind.tone&&mid===1)blinds++;else if(top===M.bright[1]&&mid===top)bright++;else if(top===M.dark[1]&&mid===top)dark++;}
 assert.ok(Math.abs(blinds/N-M.blind.share)<.08,`blinds ${blinds}`);
 assert.ok(Math.abs(bright/N-M.bright[0])<.05&&bright>0,`bright ${bright}`);
 assert.ok(Math.abs(dark/N-M.dark[0])<.05&&dark>0,`dark ${dark}`);
 // the same face's rows are not one repeated row
 const row=(st:number)=>Array.from({length:40},(_,b)=>modern([b+glassTop[0],st+glassTop[1]],{key})).join();assert.notEqual(row(0),row(1),'rows differ');
 for(let i=0;i<40;i++){const p:[number,number]=[i+glassTop[0],glassTop[1]];
  assert.equal(modern(p,{key,fw:.8}),1,'far: no pane speckle');assert.equal(modern(p,{key,day:0}),1,'night');assert.equal(modern(p,{key,rib:0}),1,'a punched face');}
});

test('W45 C4: the chunks are in the city\'s programs, day-gated: the bounce in the walls\', ashlar\'s and monuments\', the panes in the walls\' before its lights',()=>{
 const built=buildWaverleyScene({lighting:false});
 try{
  const prog=(n:string)=>{const m=(built.group.getObjectByName(n) as THREE.Mesh).material as THREE.Material,lib=THREE.ShaderLib.lambert,s={vertexShader:lib.vertexShader,fragmentShader:lib.fragmentShader,uniforms:{}};m.onBeforeCompile(s as never,undefined as never);return s;};
  for(const n of ['waverley-building-walls','waverley-building-ashlar','waverley-city-monuments']){const p=prog(n),w=p.fragmentShader,a=w.indexOf('waverley-w45-governor-begin');
   assert.ok(a>w.indexOf('#include <lights_fragment_end>')&&a<w.indexOf('#include <aomap_fragment>')&&w.indexOf('w45Day = smoothstep( 0.50, 1.50, dot( directionalLights[ 0 ].color',a)>a,`${n}: after the lights, day-gated`);
   assert.ok(p.vertexShader.includes('vW45 = ( modelMatrix * vec4( transformed, 1.0 ) ).xyz;'),`${n}: the world position`);}
  const w=prog('waverley-building-walls').fragmentShader,m=w.indexOf('waverley-w45-modern-begin');
  assert.ok(m>w.indexOf('#include <map_fragment>')&&m<w.indexOf('#include <lights_fragment_begin>'),'the panes after the map, before the lights');
 }finally{built.dispose();}
});
