// Wave 35, station roof (both 27fa62cf station baselines): slim pale railed ridges, whole slopes that shine between bars, gutter girders
// carried into the gable wall, the wall's inner face in small ashlar with pilasters to its plinth, and a railed deck round the roof hut.
import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import {readFileSync} from 'node:fs';
import {addArcadeAshlar,addArcadeInnerFill,addRoofSheen,addStripGrating,gableWallBatches,roofFurnitureBatch,roofHeight,WAVERLEY_ROOF_PROFILE,WAVERLEY_W22_ROOF_KIT,WAVERLEY_W25_RIDGE_LOUVRE,WAVERLEY_W35_CORBEL,WAVERLEY_W35_RIDGE,WAVERLEY_W35_ROOF_KIT,WAVERLEY_W35_SHINE,WAVERLEY_W35_WALL} from '../src/waverley-roof.ts';
import {unpackWaverleyScene} from '../../core/waverley-data.ts';
import {WAVERLEY_FOOTBRIDGE_FOOTPRINTS,WAVERLEY_ROOF_CUTOUTS,WAVERLEY_STATION_ROOF_ID,waverleyStationRoof} from '../src/waverley-station.ts';
import {waverleyRailPieces,waverleyStationPlan,waverleyStructureBatches,waverleyW35GirderEnd,WAVERLEY_STRUCTURE} from '../src/waverley-station-structure.ts';
import {DERIVATIVES,Glsl} from './glsl.ts';

const compile=(m:THREE.Material)=>{const t={vertexShader:THREE.ShaderLib.lambert.vertexShader,fragmentShader:THREE.ShaderLib.lambert.fragmentShader,uniforms:{}} as unknown as THREE.WebGLProgramParametersWithUniforms;
 m.onBeforeCompile(t,{} as THREE.WebGLRenderer);return t.fragmentShader;};
const between=(s:string,tag:string)=>s.split(`// ${tag}-begin`)[1]!.split(`// ${tag}-end`)[0]!;
const plain=(b:string)=>b.split('\n').filter(l=>!l.trim().startsWith('#')).join('\n').replaceAll('reflectedLight.directDiffuse','rlD').replaceAll('reflectedLight.indirectDiffuse','rlI').replaceAll('directionalLights[0].direction','sunDir');
const data=unpackWaverleyScene(JSON.parse(readFileSync(new URL('../src/data/waverley-scene.json',import.meta.url),'utf8')));
const raw=data.roofs.find(r=>r.id===WAVERLEY_STATION_ROOF_ID)!,roof=waverleyStationRoof(raw)!;

test('W35 S1: near east vents are a slim pale cap, a thin line and metal; the west slopes, far and low views keep the louvre',()=>{
 const m=new THREE.MeshLambertMaterial({vertexColors:true});addStripGrating(m);const code=new Glsl('').snippet(plain(between(compile(m),'waverley-roof-grate'))),R=WAVERLEY_W35_RIDGE,t=WAVERLEY_W25_RIDGE_LOUVRE.louvre[0];
 const L=WAVERLEY_W25_RIDGE_LOUVRE.louvre,slat=(d:number)=>L[Math.floor((Math.abs(d)-.12)/.06)%2]!/t;
 const run=(d:number,{eye=16.7,dist=30}={})=>{const was=DERIVATIVES.width;DERIVATIVES.width=.002;const vars:Record<string,unknown>={vColor:[t,t,t],vRoofGrateX:102+d,vRoofGrateZ:3.05,diffuseColor:[1,1,1,1],vViewPosition:[0,0,dist],cameraPosition:[0,eye,0]};
  try{code({vars:vars as never});return (vars.diffuseColor as number[])[0]!/slat(d);}finally{DERIVATIVES.width=was;}};
 assert.ok(Math.abs(run(.16)-R.capTone)<1e-6,'the pale cap');assert.ok(run(.24)<R.sheet,'the line');assert.ok(run(.4)>=R.sheet-1e-6&&run(.4)<R.capTone,'the metal');
 assert.ok(R.cap<.25,'slim');
 const base=run(-.4);assert.ok(base<=WAVERLEY_W25_RIDGE_LOUVRE.rib.edge+1e-6,'the west slope keeps wave 25');
 assert.ok(Math.abs(run(.4,{dist:R.far[1]+1})-base)<1e-9,'far off');assert.ok(Math.abs(run(.4,{eye:2.5})-base)<1e-9,'from below');
});

test('W35 S1: the whole sunlit slope shines, its bars and cross-bars read, and the night and the hot spot are untouched',()=>{
 const m=new THREE.MeshLambertMaterial();addRoofSheen(m);const fs=compile(m),K=WAVERLEY_W35_SHINE,bars=fs.split('// waverley-roof-bars-begin')[1]!.split('// waverley-roof-bars-end')[0]!;
 const code=new Glsl(bars).snippet(plain(between(fs,'waverley-roof-w35-shine')));
 const run=(x:number,z:number,l:number,day=1)=>{const was=DERIVATIVES.width;DERIVATIVES.width=.002;const T=tile(fs);const vars:Record<string,unknown>={normal:[0,1,0],sunDir:[0,1,0],vViewPosition:[0,0,30],cameraPosition:[0,16.7,0],WAVERLEY_SHEEN_DAY:day,vMapUv:[x/T[0]!,z/T[1]!],rlD:[l,l,l],rlI:[0,0,0]};
  try{code({vars:vars as never});return (vars.rlD as number[])[0]!/l;}finally{DERIVATIVES.width=was;}};
 const mid=K.cap.every*.6;
 assert.ok(Math.abs(run(105,mid,.1)-K.shine)<1e-3,`a pane ${run(105,mid,.1)}`);
 assert.ok(run(105,.5*K.cap.width,.1)>K.shine*1.3,'a lit cap');assert.ok(run(105,1.5*K.cap.width,.1)<K.shine*.7,'its shaded side');
 assert.ok(run(102+K.cross.at[0],mid,.1)<K.shine*.7,'a cross-bar');
 assert.ok(Math.abs(run(105,mid,1)-1)<1e-3,'the hot spot');assert.equal(run(105,mid,.1,0),1,'night');
});
const tile=(fs:string)=>/w35Plan = vMapUv\*vec2\(([\d.]+),([\d.]+)\)/.exec(fs)!.slice(1).map(Number);

test('W35 S1: rails on the near ridges and a railed deck round a taller hut, under the statutory height',()=>{
 const b=roofFurnitureBatch(roof.outer,raw.holes,WAVERLEY_ROOF_CUTOUTS),K=WAVERLEY_W35_ROOF_KIT,P=WAVERLEY_ROOF_PROFILE,v:number[][]=[];
 for(let i=0;i<b.positions.length;i+=3)v.push([b.positions[i]!,b.positions[i+1]!,b.positions[i+2]!,b.colors[i]!]);
 for(const x of K.ridge.at)assert.ok(v.filter(q=>q[0]===x&&Math.abs(q[1]!-P.gutter-P.rise-K.ridge.height)<1e-6&&q[3]===K.ridge.tone[0]).length>=8,`a rail on the ridge at ${x}`);
 const [cx,cz]=WAVERLEY_W22_ROOF_KIT.cabin.at,deck=v.filter(q=>q[3]===K.hut.deck[0]&&Math.abs(q[1]!-K.hut.y)<1e-9);
 assert.equal(deck.length,4,'the deck');for(const [x,,z]of deck)assert.ok(roofHeight(x!)<K.hut.y&&Math.abs(x!-cx)>WAVERLEY_W22_ROOF_KIT.cabin.size[0]/2-1e-9&&Math.abs(z!-cz)>WAVERLEY_W22_ROOF_KIT.cabin.size[2]/2-1e-9,'over the glass, by the hut');
 assert.ok(v.some(q=>q[3]===K.hut.railTone[0]&&Math.abs(q[1]!-K.hut.y-K.hut.rail)<1e-9),'its handrail');
 assert.ok(Math.max(...v.map(q=>q[1]!))<12.8);
});

test('W35 S2: every gutter girder at the gable wall runs into the wall, and no further',()=>{
 const plan=waverleyStationPlan(data,roof,WAVERLEY_ROOF_CUTOUTS,WAVERLEY_FOOTBRIDGE_FOOTPRINTS),relief=gableWallBatches(roof.outer,waverleyRailPieces(data),WAVERLEY_ROOF_CUTOUTS).corbels.positions;
 const q=waverleyStructureBatches(plan,{detail:true}).ironwork.positions,S=WAVERLEY_STRUCTURE;let n=0;
 for(const [x,,z1]of plan.gutters){const end=waverleyW35GirderEnd(plan,x,z1);if(end===z1)continue;n++;
  const past=end-z1;assert.ok(past>.7&&past<1.3,`x ${x} runs on ${past}`);
  let m=-Infinity;for(let i=0;i<q.length;i+=3)if(Math.abs(Math.abs(q[i]!-x)-S.chordWidth/2)<1e-3&&Math.abs(q[i+2]!-end)<1)m=Math.max(m,q[i+2]!);
  assert.ok(Math.abs(m-end)<1e-3,`the girder at x ${x} is drawn to ${m}, wanted ${end}`);}
 // Re-pinned wave 38 (MEASURED, 57616 -> 57668): the cut edges' valance and struts (WAVERLEY_W38_CUT_VALANCE, 52 triangles) are new steel
 // in this draw; the girders' run-on into the wall still adds none.
 // Re-pinned wave 41 (deliberately, MEASURED 57668 -> 44012; station baselines 9aad319c s1 and s2, S2: "one small X-and-gusset band
 // repeats in every bay"): the gutter girders are open trusses of long panels with one diagonal each (waverley-underside-w41.ts), less
 // steel in this draw; the girders' run-on into the wall still adds none.
 // Re-pinned wave 43 (deliberately, MEASURED 44012 -> 42428; station baselines 38ed197f s1 and s2, S2: one lattice in every bay): the
 // trusses' panels longer (waverley-lattice-w43.ts, WAVERLEY_W41_TRUSS.panel 1.3/1.8/2.3), fewer members in this draw; same assertion.
 // re-pinned (Waverley wave 43 lattice: the 3.25 m girder at x 120 takes a second panel so its flat stays within w13 roof B's
 // 3 m rivet count; MEASURED; same assertion; was 42428)
 // Re-pinned wave 55 (deliberately, MEASURED 42444 -> 43864): the open slot's edge girders, verge rafters and road lamps
 // (WAVERLEY_W55_STEEL) are new steel in this draw; the girders' run-on into the wall still adds none.
 assert.equal(waverleyStructureBatches(plan,{detail:true}).ironwork.triangles,43864,'no more steel than wave 41\'s open trusses (MEASURED)');
 let corbels=0;for(let i=1;i<relief.length;i+=3)if(Math.abs(relief[i]!-WAVERLEY_W35_CORBEL.profile[0][1])<1e-9)corbels++;
 assert.equal(corbels%4,0);assert.ok(corbels>=8*4,`corbels under the girders: ${corbels}`);
 assert.equal(n,14,'every girder along the wall, x -48 to 108');
});

test('W35 S2: the wall toward the station has small varied blocks, pilasters to the plinth and recessed bays; the outer face is untouched',()=>{
 const m=new THREE.MeshLambertMaterial();addArcadeInnerFill(m);addArcadeAshlar(m);const fs=compile(m),A=WAVERLEY_W35_WALL;
 const fns=fs.slice(fs.indexOf('float w35Hash'),fs.indexOf('}',fs.indexOf('return mix( mix( w35Hash'))+1);
 const at=(u:number,y:number,inner=true,w=.0005)=>{const was=DERIVATIVES.width;DERIVATIVES.width=w;const vars:Record<string,unknown>={w35N:inner?[-.2641,0,-.9645]:[.2641,0,.9645],w35World:[u,y,0],vMapUv:[u/A.bay,y/A.height],diffuseColor:[9,9,9,1]};
  try{stripped({vars:vars as never});return (vars.diffuseColor as number[])[0]!;}finally{DERIVATIVES.width=was;}};
 const stripped=new Glsl(fns).snippet(plain(between(fs,'waverley-arcade-w35')).replace(/vec3 w35N = [^\n]*/,'').replace(/vec3 w35World = [^\n]*/,''));
 const mean=(x:number,y0:number,y1:number)=>{let s=0,n=0;for(let b=0;b<40;b++)for(let y=y0;y<y1;y+=.07){s+=at(b*A.bay+x,y);n++;}return s/n;};
 assert.ok(mean(.1,2.4,4)>1.15*mean(1.5,2.4,4),'the pilaster stands out of the recess in the lower half');
 const tones=Array.from({length:60},(_,i)=>at(1.5+A.bay*i,3.01));assert.ok(Math.max(...tones)-Math.min(...tones)>.06,'the blocks vary');
 assert.equal(WAVERLEY_ROOF_PROFILE.pitch%A.bay,0,'a pilaster under every girder');const pier=at(12,4),jamb=at(13.5,4);assert.ok(pier!==jamb&&Math.abs(at(12,6.1)-at(12.4,6.1))<.12,'the impost spans the pier');
 assert.ok(A.course<.35&&A.block+A.vary<1,'small blocks');
 assert.equal(at(1.5,3,false),9,'the outer face');assert.equal(at(1.5,A.top+.1),9,'the cornice');const ring=Array.from({length:20},(_,i)=>at(1.5+A.bay*i,A.spring+A.half+.06));assert.ok(Math.max(...ring)-Math.min(...ring)<1e-6&&ring[0]!<9,'a plain archivolt');
});
