// Wave 22 city (C5, C6), re-landed in wave 23: the far-face window variation withdrawn (every face's lots as BASE); the named cream block cooled to grey-brown;
// near stacks with copes and separate cans; the hotel flat-roofed and ribbon-glazed; denser Old Town dormers; the Calton lane's edges
// withdrawn (pass 4); East Princes Street Gardens' lawn grained and less saturated (web/src/waverley-city.ts FACADE_WINDOWS,
// WEATHERED_NAMED_COOL, NEAR_POTS, MODERN_GLASS, OLD_TOWN_DORMERS; waverley-city-ground.ts LAWN_TONE).
import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import {buildWaverleyCity,FACADE_WINDOWS,FACADE_WINDOWS_GLSL,WEATHERED_NAMED,WEATHERED_NAMED_COOL,namedCool,NEAR_POTS,nearPots,OLD_TOWN_DORMERS,WAVERLEY_CITY_OMIT_IDS} from '../src/waverley-city.ts';
import {LAWN_TONE,groundCrisp} from '../src/waverley-city-ground.ts';
import {createTerrain} from '../../core/terrain.ts';
import type {TerrainFile} from '../../core/terrain.ts';
import terrainFile from '../src/data/waverley-terrain.json' with {type:'json'};
import {unpackWaverleyScene} from '../../core/waverley-data.ts';
import sceneFile from '../src/data/waverley-scene.json' with {type:'json'};
import {Glsl} from './glsl.ts';

const data=unpackWaverleyScene(sceneFile),T=createTerrain(terrainFile as unknown as TerrainFile);
const lum=(c:readonly number[])=>.2126*c[0]+.7152*c[1]+.0722*c[2];
const remap=new Glsl(`vec2 remap( vec2 vMapUv, vec3 vFabricLot ) {${FACADE_WINDOWS_GLSL.replace(/#.*\n/g,'')} return fabUv; }`);
const at=(u:number,v:number,g:number,far=1000)=>remap.call('remap',[[u,v],[1.1,.9,g]],{vars:{vViewPosition:[0,0,-far]}}) as number[];
// the window block's span across bay `k` on map row `v` (undefined: a blind bay)
const span=(k:number,v:number,g:number)=>{const B=FACADE_WINDOWS.block;let lo=2,hi=-1;for(let i=0;i<=200;i++){const x=at(k+i/200,v,g)[0]-k;if(x>=B.x[0]&&x<=B.x[1]){lo=Math.min(lo,i/200);hi=Math.max(hi,i/200);}}return hi<0?undefined:[lo,hi];};

// BASE's remap (main d752f33c, FACADE_WINDOWS_GLSL before wave 22), written out: lots of 3-5 bays, each shrinking its window about the
// bay's centre to lot.width/lot.height by its hash, faded in over FACADE_WINDOWS.near (the block's corners as the shader writes them, 4 dp)
const fract=(x:number)=>x-Math.floor(x),smooth=(a:number,b:number,x:number)=>{const t=Math.min(1,Math.max(0,(x-a)/(b-a)));return t*t*(3-2*t);};
const baseRemap=(u:number,v:number,lot:readonly number[],far:number)=>{const W=FACADE_WINDOWS,B=W.block,L=W.lot,cell=[Math.floor(u),Math.floor(v)],F=[u-cell[0],v-cell[1]];
 const gate=smooth(W.near.from,W.near.to,far),n=L.bays[0]+Math.floor((L.bays[1]-L.bays[0]+1)*fract(lot[2]*13.1)),k=Math.floor(cell[0]/n),H=fract(Math.sin(k*12.9898+lot[2]*78.233)*43758.5453);
 const on=Math.abs(lot[0]-1)+Math.abs(lot[1]-1)+Math.abs(lot[2]-1)>=.001?1:0,m=(a:number,b:number,t:number)=>a+(b-a)*t;
 const S=[m(1,lot[0]*m(1,m(L.width[0],1,H),on),gate),m(1,lot[1]*m(1,m(L.height[0],1,fract(H*7.13)),on),gate)];
 const r4=(x:number)=>+x.toFixed(4),A=[r4(B.x[0]),r4(B.y[0])],Bb=[r4(B.x[1]),r4(B.y[1])],C=[.5-(.5-A[0])*S[0],A[1]],D=[.5+(Bb[0]-.5)*S[0],A[1]+(Bb[1]-A[1])*S[1]];
 return [0,1].map(a=>cell[a]+(F[a]<C[a]?F[a]*A[a]/C[a]:F[a]<D[a]?A[a]+(F[a]-C[a])*(Bb[a]-A[a])/(D[a]-C[a]):Bb[a]+(F[a]-D[a])*(1-Bb[a])/(1-D[a])));};

test('W23 C5: the far-face variation is withdrawn: every non-ribbon face, near, mid and far, remaps exactly as BASE',()=>{
 // replaces wave 22's "far lots vary" (blind, paired, tall-floor) test and its pass 3/4 far-face tests, deliberately: the wave 23 brief
 // withdraws the variation (waverley-w22-fabric-p3-cmp-s2-score.md HOLD, the pale block at panorama x 276-297, y 400-465)
 for(const far of [60,FACADE_WINDOWS.near.from,140,FACADE_WINDOWS.near.to,300,420,1000])for(const lot of [[1.1,.9,.83],[.7,.72,1.2],[1.2,1,.95],[1,1,1]])
  for(let i=0;i<=240;i++){const u=i*12/240+.0013,v=1+i*7/240+.0007,r=remap.call('remap',[[u,v],lot],{vars:{vViewPosition:[0,0,-far]}}) as number[],b=baseRemap(u,v,lot,far);
   assert.ok(Math.abs(r[0]-b[0])<1e-9&&Math.abs(r[1]-b[1])<1e-9,`lot ${lot} at ${far} m, uv ${u},${v}: ${r} vs BASE ${b}`);}
 // so no far bay is blind: every bay on a far face keeps its window, centred
 for(let j=0;j<60;j++){const g=.7+j*.011;for(let k=0;k<12;k++){const s=span(k,7.5,g);assert.ok(s&&Math.abs((s[0]+s[1])/2-.5)<.01,`far bay ${k} lot ${g}`);}}
});
test('W22 C5: the named cream blocks are cooled at their luminance; other blocks untouched',()=>{
 assert.ok(Math.abs(lum(WEATHERED_NAMED_COOL)-1)<1e-9&&WEATHERED_NAMED_COOL[2]>1.08&&WEATHERED_NAMED_COOL[0]<1);
 const c=[.9,.82,.7];for(const id of WEATHERED_NAMED.ids){const w=namedCool(c,id);assert.ok(Math.abs(lum(w)-lum(c))<1e-9&&w[2]/w[0]>c[2]/c[0]*1.1,id);}
 assert.deepEqual(namedCool(c,'way/1'),c);
});

test('W22 C5: a stack near a frozen eye carries a cope and separate cans; the hotel is flat-roofed; dormers denser',()=>{
 const stack:[number,number]=[306.7,-286.4];assert.ok(nearPots({x:stack[0],z:stack[1]}),'the panorama\'s near stack');assert.ok(!nearPots({x:-2000,z:2000}));
 assert.ok(NEAR_POTS.reach<=65,'reach held to the triangle allocation');
 assert.ok(OLD_TOWN_DORMERS.spacing[1]<=6&&OLD_TOWN_DORMERS.spacing[0]<=4.2);
 const city=buildWaverleyCity(data,T,{omitBuildingIds:WAVERLEY_CITY_OMIT_IDS});
 try{const ash=city.group.getObjectByName('waverley-building-ashlar') as THREE.Mesh,pos=ash.geometry.getAttribute('position'),idx=ash.geometry.index;
  // the cans' tops: level quads NEAR_POTS.can m square within 4 m of the stack, counted by their centres
  const tops=new Set<string>(),n=idx?idx.count:pos.count,vi=(i:number)=>idx?idx.getX(i):i;
  for(let t=0;t<n;t+=3){const v=[vi(t),vi(t+1),vi(t+2)],ys=v.map(k=>pos.getY(k));if(Math.max(...ys)-Math.min(...ys)>1e-4)continue;
   const xs=v.map(k=>pos.getX(k)),zs=v.map(k=>pos.getZ(k)),cx=(Math.max(...xs)+Math.min(...xs))/2,cz=(Math.max(...zs)+Math.min(...zs))/2;
   if(Math.hypot(cx-stack[0],cz-stack[1])>4)continue;const e=Math.max(Math.hypot(xs[0]-xs[1],zs[0]-zs[1]),Math.hypot(xs[1]-xs[2],zs[1]-zs[2]),Math.hypot(xs[0]-xs[2],zs[0]-zs[2]));
   if(Math.abs(e-NEAR_POTS.can*Math.SQRT2)<.02)tops.add(`${cx.toFixed(2)},${cz.toFixed(2)}`);}
  assert.ok(tops.size>=2,`separate cans by the panorama's near stack: ${tops.size}`);
 }finally{city.dispose();}
});

test('W22 C6: the ground program carries the East gardens lawn tone, and no Calton lane lift (withdrawn, pass 4)',()=>{
 const m=groundCrisp(new THREE.MeshLambertMaterial({map:new THREE.Texture()}));
 const sh={vertexShader:'#include <common>\n#include <begin_vertex>',fragmentShader:'#include <common>\n#include <map_fragment>\n#include <normal_fragment_maps>',uniforms:{}} as unknown as THREE.WebGLProgramParametersWithUniforms;
 m.onBeforeCompile(sh,{} as THREE.WebGLRenderer);
 assert.match(sh.fragmentShader,new RegExp(`mix\\( diffuseColor\\.rgb, vec3\\( dot\\( diffuseColor\\.rgb, vec3\\( 0\\.2126, 0\\.7152, 0\\.0722 \\) \\) \\), ${(1-LAWN_TONE.sat).toFixed(3)} \\* ltIn \\)`));
 // the boxes: the lane's measured points inside, the castle view's West lawn outside the lawn box
 assert.doesNotMatch(sh.fragmentShader,/laneIn/);
 assert.ok(LAWN_TONE.box[0]>-344&&LAWN_TONE.box[0]<=-326,'West Princes Street Gardens (to -344) untouched');
});

test('W22 C5 pass 2: a ribbon-glazed face keeps its bands unbroken: no blind, paired or shrunk bay',()=>{
 const rib=(u:number,v:number,g:number)=>remap.call('remap',[[u,v],[2.05,1.06,g]],{vars:{vViewPosition:[0,0,-1000]}}) as number[];
 const B=FACADE_WINDOWS.block;
 for(let j=0;j<40;j++){const g=.7+j*.02;for(let k=0;k<10;k++){let lo=2,hi=-1;for(let i=0;i<=200;i++){const x=rib(k+i/200,7.5,g)[0]-k;if(x>=B.x[0]&&x<=B.x[1]){lo=Math.min(lo,i/200);hi=Math.max(hi,i/200);}}
  assert.ok(hi>0&&Math.abs((lo+hi)/2-.5)<.01&&(hi-lo)/2>(.5-B.x[0])*2.05-.02,`ribbon bay ${k} lot ${g}: ${lo}-${hi}`);}}
});
