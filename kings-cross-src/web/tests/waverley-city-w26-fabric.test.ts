// Wave 26 city fabric (C5): each windowed face its own sash pattern near the eye, its own glass and blinds window by window, and soot:
// a dark band under the head, streaks down from it and under the cills, broad weathering patches (web/src/waverley-city.ts FACADE_AGE).
import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import {buildWaverleyCity,FACADE_AGE,FACADE_AGE_GLSL,facadeAge,stackRhythm,STACK_RHYTHM,WAVERLEY_CITY_OMIT_IDS} from '../src/waverley-city.ts';
import {FACADE_GLASS} from '../src/materials.ts';
import {createTerrain} from '../../core/terrain.ts';
import type {TerrainFile} from '../../core/terrain.ts';
import terrainFile from '../src/data/waverley-terrain.json' with {type:'json'};
import {unpackWaverleyScene} from '../../core/waverley-data.ts';
import sceneFile from '../src/data/waverley-scene.json' with {type:'json'};
import {Glsl,DERIVATIVES} from './glsl.ts';

const age=new Glsl(`vec3 age( vec2 vMapUv, vec3 vFabricAge, vec3 sampled ) { vec4 diffuseColor = vec4( sampled, 1.0 ); vec4 sampledDiffuseColor = vec4( sampled, 1.0 );${FACADE_AGE_GLSL.replace(/#.*\n/g,'')} return diffuseColor.rgb; }`);
const run=(u:number,v:number,a:readonly number[],c:readonly number[],w:number)=>{const was=DERIVATIVES.width;DERIVATIVES.width=w;try{return age.call('age',[[u,v],[...a],[...c]],{vars:{}}) as number[];}finally{DERIVATIVES.width=was;}};
const lum=(c:readonly number[])=>.2126*c[0]+.7152*c[1]+.0722*c[2];
const G=FACADE_GLASS.stone,stone=[.5,.45,.36],glass=[.15,.2,.27],NEAR=.002,FAR=.5;

test('W26 C5: a face without fabricAge (modern, the Castle\'s, the turret) renders exactly as BASE, near and far',()=>{
 for(const w of [NEAR,.05,FAR])for(const [u,v] of [[3.05,2.2],[3.5,2.5],[7.5,4.9],[2.5,(G[2]+G[3])/2]]){
  const c=u%1>.1&&u%1<.9?glass:stone,r=run(u,v,FACADE_AGE.off,c,w);assert.deepEqual(r.map(x=>+x.toFixed(9)),c,`${u},${v} at ${w}`);}
});

test('W26 C5: soot darkens the head under the cornice, graded down the face, and never to black',()=>{
 const a=[6,1,.37];
 for(const w of [NEAR,FAR]){const head=lum(run(4.05,5.9,a,stone,w)),mid=lum(run(4.05,2.95,a,stone,w));
  assert.ok(head<mid*.85,`head ${head} under mid-wall ${mid} at ${w}`);
  assert.ok(head>=lum(stone)*(1-FACADE_AGE.cap)-1e-9,`capped: ${head}`);}
 // a lightly sooted face darkens less than a heavily sooted one
 assert.ok(lum(run(4.05,5.9,[6,.3,.37],stone,FAR))>lum(run(4.05,5.9,a,stone,FAR)));
 // the stone varies across a face (patches and streaks), but within a broad band
 const vals=Array.from({length:60},(_,i)=>lum(run(.05+i*.37,1.05+(i%9)*.31,a,stone,FAR)));
 assert.ok(Math.max(...vals)-Math.min(...vals)>.02,'weathering varies');assert.ok(Math.min(...vals)>lum(stone)*.55,'no black patch');
});

test('W26 C5: far windows keep BASE\'s glass (blinds and per-window glass fade out); near and mid ones differ window by window',()=>{
 const a=[40,.6,.53],gy=(G[2]+G[3])/2+.02,gx=(G[0]+G[1])/2+.013;
 // far: a window's glass takes only the stone's soot factor, so far window contrast is BASE's
 for(let k=0;k<12;k++){const u=k+gx,v=3+gy,fg=run(u,v,a,glass,FAR),fs=run(u,v,a,stone,FAR);
  assert.ok(Math.abs(lum(fg)/lum(glass)-lum(fs)/lum(stone))<1e-6,`window ${k} far`);}
 // mid distance (map panes, per-window glass): windows differ, and none is blanked to stone
 const mids=Array.from({length:24},(_,k)=>lum(run(k+gx,3+gy+.25,a,glass,.08))/lum(run(k+.05,3.05,a,stone,.08)));
 assert.ok(Math.max(...mids)-Math.min(...mids)>.15,`window to window ${Math.min(...mids)}-${Math.max(...mids)}`);
 assert.ok(Math.max(...mids)<.75,'every window darker than its stone');
});

test('W26 C5: near the eye each face glazes its sashes in its own pattern',()=>{
 const pats=new Set<string>();
 for(let f=0;f<40;f++){const z=(f+.5)/40,row:number[]=[];
  for(let i=0;i<=120;i++){const gx=G[0]+(G[1]-G[0])*(.035+.93*i/120);row.push(lum(run(2+gx,2+G[2]+(G[3]-G[2])*.3,[40,.6,z],glass,NEAR))>.5?1:0);}
  let bars=0;for(let i=1;i<row.length;i++)if(row[i]&&!row[i-1])bars++;
  const col:number[]=[];for(let i=0;i<=200;i++){const gyy=G[2]+(G[3]-G[2])*(.02+.96*i/200);col.push(lum(run(2+G[0]+(G[1]-G[0])*.23,2+gyy,[40,.6,z],glass,NEAR))>.5?1:0);}
  let rails=0;for(let i=1;i<col.length;i++)if(col[i]&&!col[i-1])rails++;pats.add(`${bars}x${rails}`);}
 assert.ok(pats.size>=4,`sash patterns ${[...pats]}`);
});

test('W26 C5: every windowed Old and New Town face carries fabricAge; the walls\' program reads it after the map',()=>{
 const as=Array.from({length:300},(_,i)=>facadeAge(`way/${i}`,`way/${i}#1`,5));
 for(const x of as)assert.ok(x[1]>=.25&&x[1]<=1&&x[2]>=0&&x[2]<1&&x[0]===5);
 assert.ok(Math.max(...as.map(x=>x[1]))-Math.min(...as.map(x=>x[1]))>.5,'blocks differ in soot');
 const data=unpackWaverleyScene(sceneFile),T=createTerrain(terrainFile as unknown as TerrainFile),city=buildWaverleyCity(data,T,{omitBuildingIds:WAVERLEY_CITY_OMIT_IDS});
 try{const walls=city.group.getObjectByName('waverley-building-walls') as THREE.Mesh,ag=walls.geometry.getAttribute('fabricAge'),pos=walls.geometry.getAttribute('position'),uv=walls.geometry.getAttribute('uv');
  assert.ok(ag);assert.equal(ag.count,pos.count);let on=0;
  for(let i=0;i<ag.count;i++)if(ag.getY(i)>0){on++;assert.ok(ag.getX(i)>=uv.getY(i)-1e-4,`top over every vertex of its face, ${i}`);}
  assert.ok(on/ag.count>.6&&on<ag.count,`faces with soot ${on} of ${ag.count}`);
  const m=walls.material as THREE.Material,{vertexShader,fragmentShader}=THREE.ShaderLib.lambert!,sh={vertexShader,fragmentShader,uniforms:{}} as never as THREE.WebGLProgramParametersWithUniforms;m.onBeforeCompile(sh,undefined as never);
  assert.match(sh.vertexShader,/attribute vec3 fabricAge;[\s\S]*vFabricAge = fabricAge;/);
  assert.ok(sh.fragmentShader.indexOf('float ageA = vFabricAge.y;')>sh.fragmentShader.indexOf('#include <map_fragment>'));
 }finally{city.dispose();}
});

test('W26 C5: the far crest\'s stacks stand at mixed heights, widths and spacing, not an even comb (STACK_RHYTHM)',()=>{
 // MEASURED: the comb at panorama x 88-150 is way/70881208's and way/70881211's six stacks each (Node raycast)
 for(const id of ['way/70881208','way/70881211','way/294344731','way/42261851']){const r=Array.from({length:6},(_,k)=>stackRhythm(id,k));
  const tiers=new Set(r.map(x=>STACK_RHYTHM.tiers.findIndex(t=>Math.abs(x.above/t-1)<=STACK_RHYTHM.wobble+1e-9)));
  assert.ok(tiers.size>=2&&!tiers.has(-1),`${id}: tiers ${[...tiers]}`);
  assert.ok(Math.max(...r.map(x=>x.above))/Math.min(...r.map(x=>x.above))>=1.6,`${id}: heights ${r.map(x=>x.above.toFixed(2))}`);
  assert.ok(Math.max(...r.map(x=>x.shift))-Math.min(...r.map(x=>x.shift))>=.2,`${id}: shifts`);}
 const all=Array.from({length:600},(_,i)=>stackRhythm(`way/${i}`,i%7));
 for(const t of STACK_RHYTHM.tiers)assert.ok(all.filter(x=>Math.abs(x.above/t-1)<=STACK_RHYTHM.wobble+1e-9).length>120,`tier ${t} used`);
 assert.ok(all.every(x=>Math.abs(x.shift)<=STACK_RHYTHM.shift&&x.across>=STACK_RHYTHM.across[0]&&x.across<=STACK_RHYTHM.across[1]));
});
