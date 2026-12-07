// Wave 37, station roof (both af54d1be station baselines, S1): whole sunlit slopes shine with raised bar caps and dark cross-bars all
// along, the plant hut stands on a railed flat roof that shows over the near ridge, and the ridge caps are no longer moon blue at night.
import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import {readFileSync} from 'node:fs';
import {addRoofSheen,roofFurnitureBatch,roofHeight,WAVERLEY_ROOF_PROFILE,WAVERLEY_W22_ROOF_KIT,WAVERLEY_W35_ROOF_KIT,WAVERLEY_W35_SHINE,WAVERLEY_W37_SLOPE} from '../src/waverley-roof.ts';
import {unpackWaverleyScene} from '../../core/waverley-data.ts';
import {WAVERLEY_ROOF_CUTOUTS,WAVERLEY_STATION_ROOF_ID,waverleyStationRoof} from '../src/waverley-station.ts';
import * as night from '../src/waverley-night.ts';
import {DERIVATIVES,Glsl,toValue} from './glsl.ts';
import {WAVERLEY_W25_RIDGE_LOUVRE} from '../src/waverley-roof.ts';

const compile=(m:THREE.Material)=>{const t={vertexShader:THREE.ShaderLib.lambert.vertexShader,fragmentShader:THREE.ShaderLib.lambert.fragmentShader,uniforms:{}} as unknown as THREE.WebGLProgramParametersWithUniforms;
 m.onBeforeCompile(t,{} as THREE.WebGLRenderer);return t;};
const between=(s:string,tag:string)=>s.split(`// ${tag}-begin`)[1]!.split(`// ${tag}-end`)[0]!;
const plain=(b:string)=>b.split('\n').filter(l=>!l.trim().startsWith('#')).join('\n').replaceAll('reflectedLight.directDiffuse','rlD').replaceAll('reflectedLight.indirectDiffuse','rlI').replaceAll('directionalLights[0].direction','sunDir');
const data=unpackWaverleyScene(JSON.parse(readFileSync(new URL('../src/data/waverley-scene.json',import.meta.url),'utf8')));
const raw=data.roofs.find(r=>r.id===WAVERLEY_STATION_ROOF_ID)!,roof=waverleyStationRoof(raw)!;

test('W37 S1: the slope chunk follows every earlier glass chunk, reads waves 30-31\'s glare, and is a gain only',()=>{
 const m=new THREE.MeshLambertMaterial();addRoofSheen(m);const fs=compile(m).fragmentShader,block=between(fs,'waverley-roof-w37-slope');
 assert.ok(fs.indexOf('waverley-roof-w37-slope-begin')>fs.indexOf('waverley-roof-w35-shine-end'),'after wave 35');
 assert.ok(fs.indexOf('float w37Glare = 1.0;')<fs.indexOf('waverley-roof-w30-glare-begin'),'declared before wave 30');
 for(const t of ['w30-glare','w31-glare'])assert.match(between(fs,`waverley-roof-${t}`),/w37Glare \*= w3[01]K;/,`${t} hands on its gain`);
 assert.ok(!/\+=/.test(block)&&!/directionalLights\[0\]\.color/.test(block),'a gain, no added tone');
});

test('W37 S1: a sunlit slope shines whole, the glare patch eased, with raised caps and dark cross-bars where they span pixels; night and low eyes untouched',()=>{
 const m=new THREE.MeshLambertMaterial();addRoofSheen(m);const fs=compile(m).fragmentShader,K=WAVERLEY_W37_SLOPE,P=WAVERLEY_ROOF_PROFILE;
 const fns=between(fs,'waverley-roof-bars'),code=new Glsl(fns).snippet(plain(between(fs,'waverley-roof-w37-slope')));
 const tile=/w37Plan = vMapUv\*vec2\(([\d.]+),([\d.]+)\)/.exec(fs)!.slice(1).map(Number);
 // x is plan x (east), z plan z (along the ridge); fw the pixel's footprint in metres; glare waves 30-31's gain there
 const run=(x:number,z:number,{fw=.002,glare=1,day=1,eye=16.7}={})=>{const was=DERIVATIVES.width;DERIVATIVES.width=fw;
  const vars:Record<string,unknown>={normal:[0,1,0],sunDir:[0,1,0],vViewPosition:[0,0,30],cameraPosition:[0,eye,0],viewMatrix:toValue(new THREE.Matrix4()),
   WAVERLEY_SHEEN_DAY:day,w37Glare:glare,vMapUv:[x/tile[0]!,z/tile[1]!],rlD:[1,1,1],rlI:[0,0,0]};
  try{code({vars:vars as never});return (vars.rlD as number[])[0]!;}finally{DERIVATIVES.width=was;}};
 const ridge=P.phase+P.pitch/2+8*P.pitch,pane=(d:number)=>ridge-d,mid=.15; // between the 0.3 m caps
 const free=pane(1.7); // between cross-bars 1.2 and 2.2 below the ridge, clear of wave 35's at 2
 const expect=(x:number,glare:number)=>{const fold=1-2*Math.abs(((x-P.phase)/P.pitch%1+1)%1-.5);return K.shine*(K.fold[0]+(K.fold[1]-K.fold[0])*fold)/glare**(1-K.keep);};
 assert.ok(Math.abs(run(free,mid)-expect(free,1))<1e-6,`a pane ${run(free,mid)}`);
 // the patch: where waves 30-31 had lifted the glass 2.5x, it keeps only `keep` of that as a power, so it sits close to the rest
 assert.ok(run(free,mid,{glare:2.5})*2.5<expect(free,1)*2.5**K.keep*1.001,'the hot spot eased');
 assert.ok(run(pane(1),mid)>run(pane(4.5),mid),'brighter toward its ridge');
 // the caps: a lit edge and its shadow, at 0.3 m where it spans 9+ px, at 1.2 m where only that does
 assert.ok(run(free,.01)>run(free,mid)*1.2,'a lit cap');assert.ok(run(free,K.cap.width+.01)<run(free,mid)*.7,'its shadow beside it');
 const coarse=1.2/10; // a 1.2 m period over 10 px: the 0.3 and 0.6 m levels are out
 assert.ok(run(free,.01,{fw:coarse})>run(free,.6,{fw:coarse})*1.1,'mid-slope the 1.2 m caps carry on');
 assert.ok(run(free,coarse*1.5,{fw:coarse})<run(free,.6,{fw:coarse})*.75,'with their shadow at least a pixel wide');
 // the cross-bars: every metre from 1.2 m below the ridge, dark; wave 35's at 2 and 3.4 divided out
 for(const d of [1.2,2.2,3.2,4.2])assert.ok(run(pane(d),mid)<run(free,mid)*.6,`a cross-bar ${d} m below the ridge`);
 {const W=WAVERLEY_W35_SHINE.cross,x=pane(W.at[1]);assert.ok(Math.abs(run(x,mid)*W.tone/expect(x,1)-1)<1e-6,'wave 35\'s darkening at 3.4 m is undone (the light it left is lifted back by 1/tone)');}
 assert.equal(run(free,mid,{day:0}),1,'night');assert.equal(run(free,mid,{eye:2}),1,'from below');
});

test('W37 S1: the hut stands on a railed flat roof that shows over the near ridge from North Bridge, under the statutory height',()=>{
 const b=roofFurnitureBatch(roof.outer,raw.holes,WAVERLEY_ROOF_CUTOUTS),H=WAVERLEY_W35_ROOF_KIT.hut,C=WAVERLEY_W22_ROOF_KIT.cabin,P=WAVERLEY_ROOF_PROFILE,v:number[][]=[];
 for(let i=0;i<b.positions.length;i+=3)v.push([b.positions[i]!,b.positions[i+1]!,b.positions[i+2]!,b.colors[i]!]);
 const [cx,cz]=C.at,deck=v.filter(q=>q[3]===H.deck[0]&&Math.abs(q[1]!-H.y)<1e-9),xs=deck.map(q=>q[0]!),zs=deck.map(q=>q[2]!);
 const x1=Math.max(...xs)+H.bevel,x0=Math.min(...xs),z0=Math.min(...zs),z1=Math.max(...zs)+H.bevel; // pass 3b: the deck top stops at the bevel on its south and east edges
 assert.ok(x0<cx-C.size[0]/2&&x1>cx+C.size[0]/2&&z0<cz-C.size[2]/2&&z1>cz+C.size[2]/2,'the deck runs all round the cabin');
 // the wv-roof-from-north-bridge frozen camera (125.47, 16.73, 35) sees over the ridge at 102: the deck's near edge must clear that line
 const eye=[125.47,16.73],crest=[102,P.gutter+P.rise];
 const sight=(x:number)=>crest[1]!+(eye[1]!-crest[1]!)*(x-crest[0]!)/(eye[0]!-crest[0]!);
 assert.ok(H.y>sight(x1)+.2,`the deck at ${H.y} clears the sight line over the ridge (${sight(x1).toFixed(2)} at its east edge)`);
 assert.ok(H.y>=P.gutter+P.rise,'a flat roof at the ridge\'s height');
 const side=v.filter(q=>q[3]===H.side[0]);
 assert.ok(side.some(q=>Math.abs(q[0]!-x1)<1e-9&&Math.abs(q[1]!-H.y+H.bevel)<1e-9)&&side.some(q=>Math.abs(q[2]!-z1)<1e-9&&Math.abs(q[1]!-H.y+H.bevel)<1e-9),'the near edges bevelled, a face that takes the night sky');
 for(const [x,z]of [[x1,cz],[x0,cz],[(x0+x1)/2,z0],[(x0+x1)/2,z1]] as const)assert.ok(side.some(q=>(Math.abs(q[0]!-x)<1e-9||Math.abs(q[2]!-z)<1e-9)&&Math.abs(q[1]!-roofHeight(q[0]!))<1e-6),`a fascia down to the glass by ${x},${z}`);
 const rail=v.filter(q=>q[3]===H.railTone[0]&&Math.abs(q[1]!-H.y-H.rail)<1e-9);
 for(const [x,z]of [[x0,null],[x1,null],[null,z0],[null,z1]] as const)assert.ok(rail.some(q=>x===null?Math.abs(q[2]!-z!)<1e-9:Math.abs(q[0]!-x)<1e-9),`a handrail along the ${x===null?'z':'x'} edge`);
 const top=P.gutter+C.size[1];assert.ok(top-H.y>=C.door[1]+.1,`the cabin stands ${(top-H.y).toFixed(2)} m on the deck, its door clear`);
 assert.ok(Math.max(...v.map(q=>q[1]!))<12.8,'under the wave 35 height');
});

test('W37 S1 night: the ridge metal turns from moon blue to a dark neutral after dark, the rest of the strips and the day untouched',()=>{
 const scene=new THREE.Scene(),group=new THREE.Group();group.name='waverley-roof';group.userData.platformLampHeads=[90,7,0];scene.add(group);
 const top=new THREE.Mesh(new THREE.BufferGeometry(),new THREE.MeshLambertMaterial());top.name='waverley-mapped-roofs';group.add(top);
 const sm=new THREE.MeshLambertMaterial({vertexColors:true}),strips=new THREE.Mesh(new THREE.BufferGeometry(),sm);strips.name='waverley-roof-strips';group.add(strips);
 const dayText=compile(sm).fragmentShader,glow=night.createWaverleyGlow(scene);
 try{
  assert.equal(compile(sm).fragmentShader,dayText,'the day program is untouched');
  glow.setLevel(1);const code=new Glsl('').snippet(between(compile(sm).fragmentShader,'waverley-roof-w37-ridge-night').replace(/#ifdef USE_COLOR\n|#else\n[^\n]*\n#endif\n/g,''));
  const louvre=WAVERLEY_W25_RIDGE_LOUVRE.louvre[0];
  const at=(x:number,level=1,tone:number=louvre,n:number[]=[.37,.93,0])=>{const vars:Record<string,unknown>={vW22ValleyWorld:[x,10,0],vW22ValleyN:n,vColor:[tone,tone,tone],uW22ValleyLevel:level,diffuseColor:[1,1,1,1]};code({vars:vars as never});return vars.diffuseColor as number[];};
  const ridge=WAVERLEY_ROOF_PROFILE.pitch/2+8*WAVERLEY_ROOF_PROFILE.pitch,[r,g,bl]=at(ridge+.1);
  assert.ok(r!>g!&&g!>bl!&&bl!<.3,`the cap's blue taken back: ${[r,g,bl]}`);
  assert.deepEqual(at(ridge+2).slice(0,3),[1,1,1],'the sheet down the slope');assert.deepEqual(at(ridge+.1,0).slice(0,3),[1,1,1],'by day');
  // pass 3 (w37 roof p1 HOLD: the gantry walkway beside the hut went near-black): walkways, rails and posts by the ridge keep their colour
  const K=WAVERLEY_W22_ROOF_KIT.gantry;
  for(const t of [K.deck[0],K.skirt[0],K.rail[0],WAVERLEY_W35_ROOF_KIT.ridge.tone[0]])assert.deepEqual(at(ridge+.1,1,t).slice(0,3),[1,1,1],`tone ${t} by the ridge`);
  assert.deepEqual(at(ridge+.1,1,louvre,[1,0,0]).slice(0,3),[1,1,1],'an upright face in the louvre tone (a gantry side)');
 }finally{glow.dispose();}
});
