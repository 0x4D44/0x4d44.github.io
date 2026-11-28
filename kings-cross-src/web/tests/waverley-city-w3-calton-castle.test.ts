// Waverley wave 3, city (C1, C2, C4): the Castle crag's taller near-vertical face, a red-brown crag under the Governor's House on
// Calton Hill, the Castle floodlight falling off softly down the rock, and stoneShell's caps without the fan slivers that showed as
// pale specks on the Scott Monument (web/src/waverley-city-monuments.ts, web/src/waverley-night.ts).
import test,{after} from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import type {Pt} from '../../core/geo.ts';
import {buildWaverleyScene} from '../src/waverley-scene.ts';
import {stoneShell} from '../src/waverley-city-monuments.ts';
import {Batch} from '../src/materials.ts';
import {createWaverleyGlow} from '../src/waverley-night.ts';
import {lightWaverleyNight} from '../src/station-weather.ts';
import {Glsl} from './glsl.ts';

const scene=buildWaverleyScene({lighting:false});
after(()=>scene.dispose());
const mesh=(root:THREE.Object3D,name:string)=>root.getObjectByName(name) as THREE.Mesh<THREE.BufferGeometry,THREE.MeshLambertMaterial>|undefined;
const luma=([r,g,b]:readonly number[])=>.2126*r!+.7152*g!+.0722*b!;
const pip=(x:number,z:number,r:readonly Pt[])=>{let y=false;for(let i=0,j=r.length-1;i<r.length;j=i++){const a=r[i],b=r[j];if((a[1]>z)!==(b[1]>z)&&x<(b[0]-a[0])*(z-a[1])/(b[1]-a[1])+a[0])y=!y;}return y;};
/** Per 5 m of x, the height span of a crag mesh's faces steeper than 65 degrees; with the steep area and the whole area. */
const faces=(m:THREE.Mesh)=>{const g=m.geometry.toNonIndexed(),P=g.getAttribute('position'),a=new THREE.Vector3(),b=new THREE.Vector3(),c=new THREE.Vector3(),cols=new Map<number,[number,number]>();let steep=0,all=0;
 for(let i=0;i<P.count;i+=3){a.fromBufferAttribute(P,i);b.fromBufferAttribute(P,i+1);c.fromBufferAttribute(P,i+2);const n=b.clone().sub(a).cross(c.clone().sub(a)),area=n.length()/2;if(!area)continue;all+=area;
  if(Math.abs(n.y)/(2*area)>=Math.cos(65*Math.PI/180))continue;steep+=area;for(const v of [a,b,c]){const k=Math.round(v.x/5),e=cols.get(k)??[Infinity,-Infinity];cols.set(k,[Math.min(e[0],v.y),Math.max(e[1],v.y)]);}}
 g.dispose();const spans=[...cols.values()].map(([l,h])=>h-l).sort((p,q)=>p-q);return {steep,all,median:spans[spans.length>>1]??0,pos:P};};

test('a stone shell’s cap is ear-clipped: over a concave ring no cap triangle reaches outside it (the Scott Monument’s pale specks)',()=>{
 // a C-shaped ring, its first vertex at a reflex corner's neighbour, so a fan from it crosses the notch
 const ring:Pt[]=[[0,0],[10,0],[10,3],[3,3],[3,7],[10,7],[10,10],[0,10]];
 for(const r of [ring,[...ring].reverse(),[...ring.slice(3),...ring.slice(0,3)]]){
  const b=new Batch();stoneShell(b,r,0,5);const P=b.positions,I=b.indices;let out=0,caps=0;
  for(let i=0;i<I.length;i+=3){const v=[0,1,2].map(k=>[P[I[i+k]*3],P[I[i+k]*3+1],P[I[i+k]*3+2]]);if(!v.every(p=>p[1]===5))continue;caps++;
   if(!pip((v[0][0]+v[1][0]+v[2][0])/3,(v[0][2]+v[1][2]+v[2][2])/3,r))out++;}
  assert.equal(caps,r.length-2,'one cap triangle per ring vertex less two');assert.equal(out,0,`${out} cap triangles outside the ring`);}
});

test('Castle Rock: the crag under the walls is a tall near-vertical face, not a 9-14 m skirt over the 45 degree ramp (R-wv3-a)',()=>{
 const f=faces(mesh(scene.group,'waverley-castle-crag')!);
 assert.ok(f.median>=28,`median face height per 5 m: ${f.median.toFixed(1)} m`);
 assert.ok(f.steep>=18000,`${f.steep.toFixed(0)} m2 of face steeper than 65 degrees`);
});

test('Calton Hill: a red-brown crag with scrubby ledges stands under the Governor’s House, where the DTM drew a smooth brown ramp (R-wv3-d)',()=>{
 const m=mesh(scene.group,'waverley-calton-crag');assert.ok(m,'the Calton crag mesh');
 const f=faces(m);assert.ok(f.steep>=900&&f.median>=8,`${f.steep.toFixed(0)} m2 of face, ${f.median.toFixed(1)} m tall`);
 const box=new THREE.Box3().setFromBufferAttribute(f.pos as THREE.BufferAttribute);
 assert.ok(box.min.x>=255&&box.max.x<=362&&box.min.z>=-165&&box.max.z<=-95,`on the Calton Craigs only (${box.min.toArray()} .. ${box.max.toArray()})`);
 const C=m.geometry.getAttribute('color');let red=0,green=0;for(let i=0;i<C.count;i++){if(C.getX(i)>C.getY(i)*1.15&&C.getY(i)>=C.getZ(i))red++;else if(C.getY(i)>C.getX(i))green++;}
 assert.ok(red>.35*C.count,`red-brown rock on ${red} of ${C.count} vertices`);assert.ok(green>.1*C.count,`scrub on ${green} of ${C.count}`);
});

test('after dark the Castle floodlight falls off softly down the rock to its foot, in warmer light (no hard line at 40 m)',()=>{
 const local=buildWaverleyScene({lighting:false}),undo=lightWaverleyNight(local.group,.6),glow=createWaverleyGlow(local.group);glow.setLevel(1);
 const glsl=new Glsl('');
 const run=(name:string,at:readonly number[],normal:readonly number[]=[0,.5,-.87],albedo=[.3,.28,.24])=>{
  const m=mesh(local.group,name)!;const sh={vertexShader:THREE.ShaderLib.lambert.vertexShader,fragmentShader:THREE.ShaderLib.lambert.fragmentShader,uniforms:{}};
  m.material.onBeforeCompile(sh as never,undefined as never);const src=sh.fragmentShader,start=src.indexOf('// castle-wash-begin');
  const vars={vStationLampWorld:[...at],vStationLampNormal:[...normal],diffuseColor:[...albedo,1],totalEmissiveRadiance:[0,0,0],uStationLampLevel:1,uStationLampFog:0,fogNear:-17,fogFar:2200,vFogDepth:600};
  glsl.run(src.slice(src.indexOf('\n',start),src.indexOf('// castle-wash-end',start)).replace(/^\s*#.*$/gm,''),{vars});return vars.totalEmissiveRadiance as number[];};
 try{
  const rock=(y:number,z:number)=>luma(run('waverley-castle-crag',[-640,y,z]));
  // down the north face (MEASURED off the DTM at x -640: 17 m at z 270, 43 m at z 290, 56 m at z 300)
  const l56=rock(56,300),l43=rock(43,290),l30=rock(30,280),l17=rock(17,270);
  assert.ok(l43>.45*l56&&l30>.2*l56&&l17>0,`graded down the face: ${[l56,l43,l30,l17].map(v=>v.toFixed(3))}`);
  for(let y=20;y<60;y+=2)assert.ok(rock(y,265+y*.6)>=rock(y-2,265+(y-2)*.6)*.98&&rock(y,265+y*.6)-rock(y-2,265+(y-2)*.6)<.2*l56,`no step at ${y} m`);
  assert.ok(luma(run('waverley-ground',[-640,30,280]))>0,'the ground the crag stands on takes the same wash');
  const top=run('waverley-city-monuments',[-640,92,355],[.64,0,-.75]);assert.ok(top[2]!<.45*top[0]!,`warm amber (${top.map(v=>v.toFixed(3))})`);
 }finally{glow.dispose();undo();local.dispose();}
});
