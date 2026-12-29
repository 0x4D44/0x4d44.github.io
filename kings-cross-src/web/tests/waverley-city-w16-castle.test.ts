// Waverley wave 16, city (C1): the battery on the Castle's north crest, one grey-brown Castle stone, the crag's fan at the summit
// curtain's bend, the graded floodlit walls and the Princes Street lamps' pools in the Castle view (web/src/waverley-city-monuments.ts,
// waverley-city.ts, waverley-night.ts, waverley-lamps.ts).
import test,{after} from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import {buildWaverleyScene} from '../src/waverley-scene.ts';
import {CASTLE_BATTERY,CRAG_FAN} from '../src/waverley-city-monuments.ts';
import {CASTLE_RUBBLE} from '../src/waverley-city.ts';
import {CASTLE_W55_TONE} from '../src/waverley-castle-w55.ts';
import {CASTLE_NIGHT_WALLS,createWaverleyGlow} from '../src/waverley-night.ts';
import {lightWaverleyNight} from '../src/station-weather.ts';
import {castleViewPool} from '../src/waverley-lamps.ts';

const scene=buildWaverleyScene({lighting:false});
after(()=>scene.dispose());
const mesh=(name:string)=>scene.group.getObjectByName(name) as THREE.Mesh<THREE.BufferGeometry,THREE.MeshLambertMaterial>;
const luma=(r:number,g:number,b:number)=>.2126*r+.7152*g+.0722*b;

test('a battery stands on the Castle’s north crest between the summit curtain and the west range, its parapet over the terrace',()=>{
 const P=mesh('waverley-city-monuments').geometry.getAttribute('position'),T=scene.terrain;
 // along the battery's line, each 6 m: the highest monument vertex within 1.5 m in plan stands at least rise - 1 m over the terrace there
 const L=CASTLE_BATTERY.line;let checked=0;
 for(let i=1;i<L.length;i++){const a=L[i-1],q=L[i];for(let f=0;f<1;f+=.5){const x=a[0]+(q[0]-a[0])*f,z=a[1]+(q[1]-a[1])*f;let top=-Infinity,foot=Infinity;
  for(let v=0;v<P.count;v++)if(Math.hypot(P.getX(v)-x,P.getZ(v)-z)<1.5){top=Math.max(top,P.getY(v));foot=Math.min(foot,P.getY(v));}
  const g=T.heightAt(x,z);assert.ok(top>=g+CASTLE_BATTERY.rise-1,`at ${x.toFixed(0)}, ${z.toFixed(0)}: top ${top.toFixed(1)} over ground ${g.toFixed(1)}`);
  assert.ok(foot<=g,`its face runs down to the ground at ${x.toFixed(0)}, ${z.toFixed(0)} (foot ${foot.toFixed(1)}, ground ${g.toFixed(1)})`);checked++;}}
 assert.ok(checked>=10,`${checked} points along it`);
});

test('the Castle’s ranges are one grey-brown stone: no block’s walls under 0.75 of the brightest, none warm (the near-black gabled block)',()=>{
 const m=mesh('waverley-building-walls'),P=m.geometry.getAttribute('position'),C=m.geometry.getAttribute('color'),per=new Map<string,number[]>();
 // the walls' vertex colours inside the Castle's summit and north ranges (x -730..-560, z 290..440)
 for(let v=0;v<P.count;v++){const x=P.getX(v),z=P.getZ(v);if(x<-730||x>-560||z<290||z>440)continue;const k=`${Math.round(x/4)},${Math.round(z/4)}`;if(!per.has(k))per.set(k,[C.getX(v),C.getY(v),C.getZ(v)]);}
 const l=[...per.values()].map(c=>luma(c[0],c[1],c[2])),max=Math.max(...l);
 // re-pinned wave 55 (50 to 40 samples), owner's ruling 2026-12-29 ("the Castle may be reshaped"): the main ranges are rebuilt in the
 // monuments' mesh (waverley-castle-w55.ts), so fewer mapped blocks stand here; the rebuilt ranges share one tone, held to brown-grey below
 assert.ok(per.size>=40,`${per.size} wall samples`);
 {const c=CASTLE_W55_TONE.range;assert.ok(c[0]>c[2]&&c[0]-c[2]<=.15*c[1],`the rebuilt ranges a brown-grey, not honey: ${c}`);}
 assert.ok(Math.min(...l)>=.75*max,`darkest ${Math.min(...l).toFixed(2)} against ${max.toFixed(2)}`);
 for(const c of per.values())assert.ok(c[0]-c[2]<=.12*c[1],`a cool grey-brown, not honey: ${c.map(v=>v.toFixed(2))}`);
 assert.ok(luma(...CASTLE_RUBBLE.walls)>=1.6,'lifted toward R-wv3-a’s shaded rubble');
});

test('the crag fills the fan at the summit curtain’s bend: no face quad there spans more than the fan’s gap along the run (the black slab)',()=>{
 const g=mesh('waverley-castle-crag').geometry.toNonIndexed(),P=g.getAttribute('position');let worst=0;
 for(let t=0;t<P.count;t+=3){const v=[0,1,2].map(k=>new THREE.Vector3().fromBufferAttribute(P,t+k)),n=v[1].clone().sub(v[0]).cross(v[2].clone().sub(v[0])).normalize();
  if(Math.abs(n.y)>.15)continue; // an upright face, not a ledge or the ledge's fall from the wall foot
  if(!v.every(p=>CRAG_FAN.at.some(q=>Math.hypot(p.x-q[0],p.z-q[1])<45)))continue; // the faces round the bend (the slab stood 25-35 m out)
  for(const [a,b] of [[0,1],[1,2],[2,0]]){const d=Math.hypot(v[a].x-v[b].x,v[a].z-v[b].z);if(Math.abs(v[a].y-v[b].y)<2)worst=Math.max(worst,d);}}
 g.dispose();
 // main 1e96ba5b: 19.2 m (the slab, -584..-568, 318..329, 69-75 m up); the filled fan leaves the faces round the bend under 16 m
 assert.ok(worst<16,`widest level face edge ${worst.toFixed(1)} m`);
});

test('after dark the Castle’s walls are graded, bright at the foot and falling up the wall, under the day stone’s lift (night only)',()=>{
 const local=buildWaverleyScene({lighting:false}),undo=lightWaverleyNight(local.group,.6),glow=createWaverleyGlow(local.group);glow.setLevel(1);
 try{
  for(const name of ['waverley-building-walls','waverley-city-monuments']){
   const m=local.group.getObjectByName(name) as THREE.Mesh<THREE.BufferGeometry,THREE.MeshLambertMaterial>,sh={vertexShader:THREE.ShaderLib.lambert.vertexShader,fragmentShader:THREE.ShaderLib.lambert.fragmentShader,uniforms:{}};
   m.material.onBeforeCompile(sh as never,undefined as never);const src=sh.fragmentShader,wash=src.slice(src.indexOf('// castle-wash-begin'),src.indexOf('// castle-wash-end'));
   assert.ok(wash.includes(`mix(1.0,${CASTLE_NIGHT_WALLS.top.toFixed(2)},smoothstep(${CASTLE_NIGHT_WALLS.fallFrom.toFixed(1)},${CASTLE_NIGHT_WALLS.fallTo.toFixed(1)},`),`${name}: the walls' own grade`);}
  assert.ok(CASTLE_NIGHT_WALLS.top<=.45&&CASTLE_NIGHT_WALLS.gain['waverley-building-walls']*luma(...CASTLE_RUBBLE.walls)<=1.52*.6,'the ranges’ wash under the round 7 level over the lifted stone');
 }finally{glow.dispose?.();undo?.();local.dispose();}
});

test('the Princes Street lamps in the Castle view keep their ground pools; the scene’s far lamps still do not',()=>{
 for(const s of [{x:-595.9,z:50.3},{x:-582.5,z:57.3},{x:-609.7,z:57.2}])assert.ok(castleViewPool(s),`${s.x}, ${s.z}`);
 assert.ok(!castleViewPool({x:-392,z:349})&&!castleViewPool({x:-800,z:120}),'only that view’s');
});
