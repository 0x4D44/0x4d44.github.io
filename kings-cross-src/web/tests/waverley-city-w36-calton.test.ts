// Waverley wave 36 Calton Hill (C4, wv-calton-hill-d2): the Governor's House towers' small sashes in tiers under corbelled crenels, Nelson
// windowed and rounded by its night flood, the hill's crowns in olive and bracken tones, and the jail's retaining walls and bastion under
// St Andrew's House (web/src/waverley-city-monuments.ts, waverley-city-ground.ts, waverley-night.ts).
import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import {buildWaverleyCityLandmarks} from '../src/waverley-city.ts';
import {governorsHouse,nelsonMonument,sahWalls,stoneShell,GOVERNORS_HOUSE,NELSON,NELSON_FORM,SAH_WALLS} from '../src/waverley-city-monuments.ts';
import {caltonHillTone,caltonHillWeight,CALTON_HILL_TONE} from '../src/waverley-city-ground.ts';
import {CALTON_NELSON_FLOOD} from '../src/waverley-night.ts';
import {lightWaverleyNight} from '../src/station-weather.ts';
import {createWaverleyGlow} from '../src/waverley-night.ts';
import {Batch} from '../src/materials.ts';
import {Glsl} from './glsl.ts';
import {unpackWaverleyScene} from '../../core/waverley-data.ts';
import sceneFile from '../src/data/waverley-scene.json' with {type:'json'};
import {createTerrain} from '../../core/terrain.ts';
import type {TerrainFile} from '../../core/terrain.ts';
import terrainFile from '../src/data/waverley-terrain.json' with {type:'json'};

const T=createTerrain(terrainFile as unknown as TerrainFile),data=unpackWaverleyScene(sceneFile),flat={heightAt:()=>0,rangeUnder:()=>({min:0,max:0,mean:0})};
const luma=([r,g,b]:readonly number[])=>.2126*r!+.7152*g!+.0722*b!;
// the corners one merlon (a stoneShell box) has at its top
const perMerlon=(()=>{const b=new Batch({colored:true});stoneShell(b,[[0,0],[1,0],[1,1],[0,1]],0,1);let n=0;for(let i=1;i<b.positions.length;i+=3)if(b.positions[i]===1)n++;return n;})();

test('W36 C4: the Governor\'s House towers carry small dull sashes, two tiers on the west tower, under twelve small merlons on a corbel course',()=>{
 const W=GOVERNORS_HOUSE.windows,b=new Batch({colored:true});governorsHouse(b,data.buildings.find(x=>x.id===GOVERNORS_HOUSE.id)!,17,flat);
 assert.ok(W.w<=.7&&W.h<=1.5&&W.sash.frame<=.2&&W.sash.tone<1,'small openings in a dull dressing, not a bold white ring');
 const P=b.positions,dark=(lo:number,hi:number,c:readonly number[],r:number)=>{let n=0;for(let i=0;i<P.length;i+=3)if(Math.abs(b.colors[i]-W.tone)<1e-9&&P[i+1]>lo&&P[i+1]<hi&&Math.hypot(P[i]-c[0],P[i+2]-c[1])<r+1)n++;return n;};
 const w=GOVERNORS_HOUSE.west;
 assert.ok(dark(17+W.sill-.01,17+W.sill+W.h+.01,w.at,w.r)>=W.round*4,'the first tier round the west tower');
 assert.ok(dark(17+W.sill+W.tier-.01,17+W.sill+W.tier+W.h+.01,w.at,w.r)>=W.round*4,'a second tier over it');
 assert.ok(17+W.sill+W.tier+W.h<=17+w.rise-W.corbel.h,'the second tier under the corbel course');
 // the west tower's corbel course flares out W.corbel.out under its top, its merlons stand on that ring
 let flare=0,merlons=0;for(let i=0;i<P.length;i+=3){const d=Math.hypot(P[i]-w.at[0],P[i+2]-w.at[1]),y=P[i+1];
  if(Math.abs(y-(17+w.rise))<1e-6&&d>w.r+W.corbel.out-.01&&d<w.r+W.corbel.out+.01)flare++;if(Math.abs(y-(17+w.rise+W.crenel.height))<1e-6&&d<w.r+1)merlons++;}
 assert.ok(flare>=W.corbel.n,`the corbel course's lip (${flare})`);assert.equal(merlons/perMerlon,12,'twelve merlons');
 assert.ok(W.crenel.merlon<.7,'smaller than BATTLEMENT\'s');
});

test('W36 C4: Nelson\'s stages carry dark windows toward d2, each clear of its string course',()=>{
 const parts=new Map(data.buildings.map(x=>[x.id,{...x,outer:x.outer}] as const)),b=new Batch({colored:true});nelsonMonument(b,parts as never,flat);
 const F=NELSON_FORM,Wn=F.window,P=b.positions,drum=parts.get(NELSON.drum)!,c=drum.outer.reduce((a,v)=>[a[0]+v[0]/drum.outer.length,a[1]+v[1]/drum.outer.length],[0,0]);
 let n=0,toward=0;for(let i=0;i<P.length;i+=3)if(Math.abs(b.colors[i]-Wn.tone)<1e-9){n++;const dx=P[i]-c[0],dz=P[i+2]-c[1],l=Math.hypot(dx,dz);if((dx*Wn.toward[0]+dz*Wn.toward[1])/l>.5)toward++;}
 assert.ok(Wn.per>=2&&n>=6*2*4,`${n/4} windows`);assert.equal(toward,n,'each faces d2\'s side');
 const stage=(drum.height-drum.minHeight)/5;
 for(let i=0;i<P.length;i+=3)if(Math.abs(b.colors[i]-Wn.tone)<1e-9){const y=P[i+1];if(y>drum.height)continue;const k=Math.min(4,Math.floor((y-1e-6-drum.minHeight)/stage)),top=drum.minHeight+(k+1)*stage;
  assert.ok(y<=top-(k<4?F.courseH:F.parapetH+F.corbelH5)+1e-6,`a window at ${y.toFixed(2)} m under stage ${k+1}'s course`);}
});

test('W36 C4: by night Nelson rounds from its lit side to its far side and dims toward its crown',()=>{
 const built=buildWaverleyCityLandmarks(flat),undo=lightWaverleyNight(built.group,.6),glow=createWaverleyGlow(built.group);glow.setLevel(1);
 try{const m=built.group.getObjectByName('waverley-city-monuments') as THREE.Mesh<THREE.BufferGeometry,THREE.MeshLambertMaterial>;
  const sh={vertexShader:THREE.ShaderLib.lambert.vertexShader,fragmentShader:THREE.ShaderLib.lambert.fragmentShader,uniforms:{}};m.material.onBeforeCompile(sh as never,undefined as never);
  const src=sh.fragmentShader,start=src.indexOf('// calton-flood-begin');assert.ok(start>=0);const body=src.slice(src.indexOf('\n',start),src.indexOf('// calton-flood-end',start)).replace(/^\s*#.*$/gm,'');
  const run=(at:readonly number[],n:readonly number[])=>{const vars={vStationLampWorld:[...at],vStationLampNormal:[...n],diffuseColor:[.3,.28,.24,1],totalEmissiveRadiance:[0,0,0],uStationLampLevel:1};new Glsl('').run(body,{vars});return luma(vars.totalEmissiveRadiance as number[]);};
  const [fx,fz]=CALTON_NELSON_FLOOD.from,y=CALTON_NELSON_FLOOD.foot+4;
  const lit=run([488,y,-273],[fx,0,fz]),far=run([488,y,-273],[-fx,0,-fz]);
  assert.ok(far<.4*lit&&far>.2*lit,`the far side ${far.toFixed(3)} of the lit side's ${lit.toFixed(3)}`);
  const crown=run([488,CALTON_NELSON_FLOOD.foot+27,-273],[fx,0,fz]);assert.ok(crown<.45*lit,`the crown ${crown.toFixed(3)}`);
  assert.ok(Math.abs(run([537,58,-315],[fx,0,fz])-run([537,58,-315],[-fx,0,-fz]))<1e-9,'the National Monument unchanged: lit all round');
 }finally{glow.dispose();undo();built.dispose();}
});

test('W36 C4: a Calton hill crown is greyed toward olive at its own brightness, a share in bracken brown',()=>{
 const C=CALTON_HILL_TONE,l=(c:THREE.Color)=>c.r*.2126+c.g*.7152+c.b*.0722,sat=(c:THREE.Color)=>{const h={h:0,s:0,l:0};c.getHSL(h,THREE.SRGBColorSpace);return h;};
 let brown=0,n=0;for(let k=0;k<200;k++){const r=k/200,s=(k*37%200)/200,base=new THREE.Color().setRGB(.3,.45,.15,THREE.SRGBColorSpace),c=caltonHillTone(base.clone(),r,s);n++;
  assert.ok(Math.abs(l(c)/l(base)-(1-C.spread+2*C.spread*s))<1e-6,'its brightness kept, in the spread');
  const h=sat(c);assert.ok(h.s<sat(base).s,'greyer');assert.ok(c.r<c.g,'never red over green (the W6 copper-beech pin)');
  if(c.r>.99*c.g)brown++;else assert.ok(h.h<sat(base).h&&h.h>60/360,'toward olive, still green');}
 assert.ok(Math.abs(brown/n-C.brown)<.02,`${brown} of ${n} brown`);
 const g=new THREE.Color(.1,.2,.05);assert.ok(caltonHillTone(g.clone(),.1,.5,false).r!==g.r,'a park crown greyed');{const p=caltonHillTone(g.clone(),.1,.5,false);assert.ok(p.r<.99*p.g,'but never straw');}
 // the panorama's own foreground keeps its crowns; d2's hillside, 60-210 m off its eye, takes the tone
 const [ex,ez]=C.eye;assert.equal(caltonHillWeight(ex+30,ez),0);assert.equal(caltonHillWeight(ex,ez+C.near[1]),1);
 assert.ok(caltonHillTone(g.clone(),.1,.5,true,0).equals(g),'unweighted, unchanged');
});

test('W36 C4: the jail\'s walls stand from the slope\'s foot to the terrace in coursed dark stone under a pale coping, the bastion squat and crenellated',()=>{
 const slope={heightAt:(_x:number,z:number)=>(z+140)*-1.2+10};const b=new Batch({colored:true});sahWalls(b,slope);const P=b.positions,S=SAH_WALLS,B=S.bastion;
 let top=-Infinity,foot=Infinity;for(let i=0;i<P.length;i+=3){top=Math.max(top,P[i+1]);foot=Math.min(foot,P[i+1]);}
 assert.ok(Math.abs(top-B.top-S.crenel.height)<1e-9&&B.top<=S.top+1.5,'the bastion crenellated, its parapet just over the wall');
 // squat on the real slope (MEASURED, the DTM: its foot 7.7 m, so about 15 m to its parapet over its 11 m diameter), not a chimney
 {const R=new Batch({colored:true});sahWalls(R,T);let lo=Infinity;for(let i=0;i<R.positions.length;i+=3)if(Math.hypot(R.positions[i]-B.at[0],R.positions[i+2]-B.at[1])<B.r+.01)lo=Math.min(lo,R.positions[i+1]);
  assert.ok(B.top-lo<=1.5*2*B.r,`squat: ${(B.top-lo).toFixed(1)} m tall, ${2*B.r} m across`);
  // on the real slope (the stub's steep fall draws more courses), inside the item's allocation
  assert.ok(R.indices.length/3<=300,`${R.indices.length/3} triangles, inside the allocation`);}
 let merlons=0;for(let i=1;i<P.length;i+=3)if(Math.abs(P[i]-top)<1e-9)merlons++;assert.equal(merlons/perMerlon,B.merlons);
 assert.ok(foot<=Math.min(...S.line.map(p=>slope.heightAt(p[0],p[1])))-S.sink+1e-6,'down to the slope\'s foot');
 // the dark grey-brown stone, never the pale map's own tone; the face toward d2 in courses of two tones; a coping paler than the wall under it
 const lum=(i:number)=>b.colors[i*3]*.2126+b.colors[i*3+1]*.7152+b.colors[i*3+2]*.0722,n=P.length/3;
 // pass 3: a neutral cool grey (no red bias: red at most green, blue over it), the bastion shaded round its curve
 const drum=(i:number)=>Math.hypot(P[i*3]-B.at[0],P[i*3+2]-B.at[1])<B.r+1; // the drum's stone is paler: its d2 face is in shade
 for(let i=0;i<n;i++)assert.ok(lum(i)<(drum(i)?.95:.5)&&b.colors[i*3]<=b.colors[i*3+1]+1e-9&&b.colors[i*3+2]>=b.colors[i*3+1],'dark, neutral cool grey');
 {let lit=0,shade=Infinity;for(let i=0;i<n;i++){const dx=P[i*3]-B.at[0],dz=P[i*3+2]-B.at[1],d=Math.hypot(dx,dz);if(d>B.r*.9&&d<B.r+.01&&P[i*3+1]<S.top-1){const c=(dx*B.sun[0]+dz*B.sun[1])/d;if(c>.9)lit=Math.max(lit,lum(i));if(c<-.9)shade=Math.min(shade,lum(i));}}
  assert.ok(lit>1.3*shade,`the bastion rounds: ${lit.toFixed(3)} to ${shade.toFixed(3)}`);}
 const face=new Set<string>();for(let i=0;i<n;i++)if(P[i*3+1]<S.top-S.coping.h&&Math.abs(P[i*3+2]-(S.line[0][1]+S.thick/2))<1e-6)face.add(lum(i).toFixed(3));assert.ok(face.size>=4,`${face.size} course tones`);
 // the coping flush (no open underside) and paler than the courses under it
 let cop=0,wall=0;for(let i=0;i<n;i++){const y=P[i*3+1];if(S.step.some(d=>Math.abs(y-S.top-d-.05)<1e-6)&&Math.hypot(P[i*3]-B.at[0],P[i*3+2]-B.at[1])>B.r+1)cop=Math.max(cop,lum(i));else if(y<S.top+Math.min(...S.step)-S.coping.h-1e-6&&!drum(i))wall=Math.max(wall,lum(i));}
 assert.equal(S.coping.out,0,'flush');
 // the last run stepped down so the drum stands clear over it from d2
 assert.ok(S.step[S.step.length-1]<=-3&&S.bastion.top-(S.top+S.step[S.step.length-1])>=4,'stepped clear of the drum');
 assert.ok(cop>1.15*wall,'a coping line');
});
