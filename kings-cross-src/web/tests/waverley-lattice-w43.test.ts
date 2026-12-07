// Wave 43, S2 roof from below (waverley-lattice-w43.ts): a main truss every third furrow with broader, darker web flats and longer,
// more varied panels; the gable wall's ashlar in course-shared tones, oblong blocks, a paler cream; the night spill up the whole plinth.
import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import {unpackWaverleyScene} from '../../core/waverley-data.ts';
import dataFile from '../src/data/waverley-scene.json' with {type:'json'};
import {WAVERLEY_FOOTBRIDGE_FOOTPRINTS,WAVERLEY_ROOF_CUTOUTS,WAVERLEY_STATION_ROOF_ID,waverleyStationRoof} from '../src/waverley-station.ts';
import {waverleyStationPlan,waverleyStructureBatches,WAVERLEY_STRUCTURE,WAVERLEY_W11_WEB_RIVETS,WAVERLEY_W20_STEEL} from '../src/waverley-station-structure.ts';
import {w43GutterTone,w43MainTruss,WAVERLEY_W43_LATTICE} from '../src/waverley-lattice-w43.ts';
import {w41GutterTruss,WAVERLEY_W41_TRUSS} from '../src/waverley-underside-w41.ts';
import {addArcadeAshlar,addArcadeFarHeads,addArcadeInnerFill} from '../src/waverley-roof.ts';
import {addWallW42,w42WallRise,WAVERLEY_W42_WALL} from '../src/waverley-wall-w42.ts';
import {DERIVATIVES,Glsl} from './glsl.ts';
import {WAVERLEY_LEVELS} from '../src/waverley-mesh.ts';

const data=unpackWaverleyScene(dataFile as never),roof=waverleyStationRoof(data.roofs.find(r=>r.id===WAVERLEY_STATION_ROOF_ID));
const plan=waverleyStationPlan(data,roof,WAVERLEY_ROOF_CUTOUTS,WAVERLEY_FOOTBRIDGE_FOOTPRINTS);
const S=WAVERLEY_STRUCTURE,clear=S.gutterGirderDepth-S.chordDepth;

test('W43 S2: a main truss every third furrow, its web flats broader and its paint darker; the others as before (R-wv1-b3)',()=>{
 const xs=[...new Set(plan.gutters.map(g=>g[0]))].sort((a,b)=>a-b),main=xs.filter(w43MainTruss);
 assert.ok(main.length>=3&&main.length<=Math.ceil(xs.length/2),`${main.length} main trusses of ${xs.length} furrows`);
 for(let i=1;i<xs.length;i++)assert.ok(!(w43MainTruss(xs[i]!)&&w43MainTruss(xs[i-1]!)),'no two main trusses side by side');
 assert.ok(WAVERLEY_W43_LATTICE.web>=1.5&&w43GutterTone(main[0]!)<1&&w43GutterTone(xs.find(x=>!w43MainTruss(x))!)===1);
 // in the built ironwork: the web flats (broad faces, the web class) on a main girder are web x the flat, on the others the flat
 const {ironwork:b}=waverleyStructureBatches(plan,{detail:true}),p=b.positions,width:Record<string,Set<string>>={main:new Set(),other:new Set()};let poke=0;
 for(let i=0;i+3<p.length/3;i+=4){if(Math.floor(b.uvs[i*2+1]!)!==WAVERLEY_W11_WEB_RIVETS.cls)continue;
  const v=[0,1,2,3].map(k=>new THREE.Vector3(p[(i+k)*3]!,p[(i+k)*3+1]!,p[(i+k)*3+2]!));
  if(Math.max(...v.map(q=>q.y))-Math.min(...v.map(q=>q.y))<.5)continue;
  const x=xs.find(g=>v.every(q=>Math.abs(q.x-g)<.2));if(x===undefined)continue;
  // past the girder by .2 m or more: other steel on the furrow line (not this girder's web); within that, a flat's corner past its chord
  const out=Math.max(...v.map(q=>Math.max(S.gutterGirderTop-S.gutterGirderDepth-q.y,q.y-S.gutterGirderTop)));if(out>=.2)continue;if(out>1e-3){poke++;continue;}
  const area=new THREE.Vector3().subVectors(v[1]!,v[0]!).cross(new THREE.Vector3().subVectors(v[3]!,v[0]!)).length(),long=Math.max(v[0]!.distanceTo(v[1]!),v[0]!.distanceTo(v[3]!));
  width[w43MainTruss(x)?'main':'other']!.add((area/long).toFixed(3));}
 assert.equal(poke,0,'no web flat pokes out past its chords');
 assert.ok(width.main!.has((WAVERLEY_W20_STEEL.flat*WAVERLEY_W43_LATTICE.web).toFixed(3)),`main webs ${[...width.main!]}`);
 assert.ok(width.other!.has(WAVERLEY_W20_STEEL.flat.toFixed(3))&&!width.other!.has((WAVERLEY_W20_STEEL.flat*WAVERLEY_W43_LATTICE.web).toFixed(3)),`other webs ${[...width.other!]}`);
});

test('W43 S2: the panels longer and further apart in length (open trusses, the bays plainly differ)',()=>{
 const P=WAVERLEY_W41_TRUSS.panel;assert.ok(Math.min(...P)>=1.3&&Math.max(...P)>=2.2&&Math.max(...P)/Math.min(...P)>=1.7,`${P}`);
 const xs=[...new Set(plan.gutters.map(g=>g[0]))],n=new Set(xs.map(x=>w41GutterTruss(x,30,clear).n));assert.ok(n.size>=3,`${[...n]} panel counts on a 30 m girder`);
});

const compile=(m:THREE.Material)=>{const t={vertexShader:THREE.ShaderLib.lambert.vertexShader,fragmentShader:THREE.ShaderLib.lambert.fragmentShader,uniforms:{}} as unknown as THREE.WebGLProgramParametersWithUniforms;
 m.onBeforeCompile(t,undefined as never);return t;};

test('W43 S2 wall: each course one tone, blocks only jittered on it and oblong; a pale grey-cream stone (R-wv1-b2)',()=>{
 const A=WAVERLEY_W42_WALL;
 assert.ok(A.block/A.course>=1.7,'oblong blocks, about 2:1');assert.ok(A.jitter<=A.tone/2,'the block jitter under half the course tone');
 const [r,g,b]=A.stone,mx=Math.max(r,g,b),mn=Math.min(r,g,b),sat=(mx-mn)/(mx+mn);
 assert.ok(sat<=.11&&.2126*r+.7152*g+.0722*b>=.52&&r>g&&g>b,`a pale, low-saturation warm cream: saturation ${sat.toFixed(3)}`);
 const m=new THREE.MeshLambertMaterial({map:new THREE.Texture()});addArcadeInnerFill(m);addArcadeFarHeads(m);addArcadeAshlar(m);addWallW42(m);
 const fs=compile(m).fragmentShader,blk=fs.split('// waverley-wall-w42-begin')[1]!.split('// waverley-wall-w42-end')[0]!;
 const fns=fs.slice(fs.indexOf('float w35Hash'),fs.indexOf('}',fs.indexOf('return mix( mix( w35Hash'))+1);
 const code=new Glsl(fns).snippet(blk.split('\n').slice(1).filter(l=>!l.trim().startsWith('#')).join('\n').replace(/vec3 w42N = [^\n]*/,'').replace(/vec3 w42World = [^\n]*/,''));
 const at=(x:number,y:number)=>{const was=DERIVATIVES.width;DERIVATIVES.width=.0005;
  const vars:Record<string,unknown>={w42N:[-.2641,0,-.9645],w42World:[x,y,0],vMapUv:[x/3,y/8.4],diffuseColor:[9,9,9,1]};
  try{code({vars:vars as never});return (vars.diffuseColor as number[])[0]!;}finally{DERIVATIVES.width=was;}};
 // blocks along one course (mid-block, in the wall between the pairs, above the string course) against the spread down the courses
 const yc=(k:number)=>A.string[0]+A.string[1]+.1+A.course*(k+.5),along:number[]=[],down:number[]=[];
 for(let k=0;k<4;k++){const row=Array.from({length:40},(_,i)=>at(.02+.031*i,yc(k)));along.push(Math.max(...row)-Math.min(...row));down.push(row.reduce((s,v)=>s+v,0)/row.length);}
 const across=Math.max(...down)-Math.min(...down),inRow=along.reduce((s,v)=>s+v,0)/along.length;
 assert.ok(across>0&&inRow<1.5*across+.2*down[0]!*A.mottle,`blocks in a course ${inRow.toFixed(3)} vary less than the courses ${across.toFixed(3)}`);
});

test('W43 pass 3 wall: ochre streaks run down over each shaft from the string course, warmer and darker than the clean shaft lower down (R-wv1-b2)',()=>{
 const A=WAVERLEY_W42_WALL;
 const m=new THREE.MeshLambertMaterial({map:new THREE.Texture()});addArcadeInnerFill(m);addArcadeFarHeads(m);addArcadeAshlar(m);addWallW42(m);
 const fs=compile(m).fragmentShader,blk=fs.split('// waverley-wall-w42-begin')[1]!.split('// waverley-wall-w42-end')[0]!;
 const fns=fs.slice(fs.indexOf('float w35Hash'),fs.indexOf('}',fs.indexOf('return mix( mix( w35Hash'))+1);
 const code=new Glsl(fns).snippet(blk.split('\n').slice(1).filter(l=>!l.trim().startsWith('#')).join('\n').replace(/vec3 w42N = [^\n]*/,'').replace(/vec3 w42World = [^\n]*/,''));
 const rgb=(x:number,y:number)=>{const was=DERIVATIVES.width;DERIVATIVES.width=.0005;
  const vars:Record<string,unknown>={w42N:[-.2641,0,-.9645],w42World:[x,y,0],vMapUv:[x/3,y/8.4],diffuseColor:[9,9,9,1]};
  try{code({vars:vars as never});return (vars.diffuseColor as number[]).slice(0,3);}finally{DERIVATIVES.width=was;}};
 const o=A.half+A.chamfer,k=A.across/A.pitch,shaft=.75-(o+A.shaft/2)/k;// the left shaft's centre, along world x
 let hiL=0,hiW=0,loL=0,loW=0,n=0;
 for(let b=0;b<30;b++){const x=b*A.pitch+shaft;for(const [y,hi] of [[A.spring-A.capital-.4,true],[A.plinth[1]+A.base+.5,false]] as const){
  const [r,g,bl]=rgb(x,y),L=.2126*r!+.7152*g!+.0722*bl!,w=r!/bl!;if(hi){hiL+=L;hiW+=w;}else{loL+=L;loW+=w;}}n++;}
 assert.ok(hiL/n<.9*loL/n,`streaked under the capitals ${(hiL/n).toFixed(3)} against the shaft's foot ${(loL/n).toFixed(3)}`);
 assert.ok(hiW/n>1.1*loW/n,`warmer (red over blue ${(hiW/n).toFixed(3)} against ${(loW/n).toFixed(3)})`);
 assert.ok(A.ochre.share>0&&A.ochre.share<.35,'a fifth or so of the blocks ochre');
});

test('W43 S2 wall night: the lamps\' spill full up the whole plinth',()=>{
 assert.equal(w42WallRise(WAVERLEY_LEVELS.ground+WAVERLEY_W42_WALL.plinth[0]-.05),1,'full at the plinth\'s top');assert.ok(w42WallRise(6)<.6,'falling above it');
});
