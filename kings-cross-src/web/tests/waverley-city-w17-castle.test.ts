// Waverley wave 17, city (C1): the Castle's rubble walls, the stepped battery and its bartizans, the ranges seated on their terrace, the
// slab under the summit curtain's bend lifted, and the low curtains graded at night (web/src/waverley-city-monuments.ts, waverley-city.ts,
// waverley-night.ts).
import test,{after} from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import {buildWaverleyScene} from '../src/waverley-scene.ts';
import {CASTLE_BATTERY,CASTLE_WALL,CRAG_SLAB} from '../src/waverley-city-monuments.ts';
import {CASTLE_RUBBLE,CASTLE_RUBBLE_FACE,castleSeated} from '../src/waverley-city.ts';
import {CASTLE_NIGHT_WALLS} from '../src/waverley-night.ts';
import {unpackWaverleyScene} from '../../core/waverley-data.ts';
import sceneFile from '../src/data/waverley-scene.json' with {type:'json'};

const scene=buildWaverleyScene({lighting:false});
after(()=>scene.dispose());
const mesh=(name:string)=>scene.group.getObjectByName(name) as THREE.Mesh<THREE.BufferGeometry,THREE.MeshLambertMaterial>;
const luma=(r:number,g:number,b:number)=>.2126*r+.7152*g+.0722*b;
const topNear=(x:number,z:number,r:number)=>{const P=mesh('waverley-city-monuments').geometry.getAttribute('position');let top=-Infinity;
 for(let v=0;v<P.count;v++)if(Math.hypot(P.getX(v)-x,P.getZ(v)-z)<r)top=Math.max(top,P.getY(v));return top;};

test('the battery steps in height from run to run, each run level, not one near-level coping',()=>{
 const L=CASTLE_BATTERY.line,tops:number[]=[];
 for(let i=1;i<L.length;i++){const a=L[i-1],q=L[i],at=(f:number)=>topNear(a[0]+(q[0]-a[0])*f,a[1]+(q[1]-a[1])*f,2);
  const t=[.35,.5,.65].map(at);assert.ok(Math.max(...t)-Math.min(...t)<.3,`run ${i} level: ${t.map(v=>v.toFixed(2))}`);tops.push(t[1]);}
 const steps=tops.slice(1).map((t,i)=>Math.abs(t-tops[i]));
 assert.ok(steps.filter(s=>s>=.5).length>=4,`steps between runs ${steps.map(v=>v.toFixed(2))}`);
});

test('corbelled bartizans with conical caps stand out from the battery’s outer face at its corners',()=>{
 const B=CASTLE_BATTERY.bartizan,L=CASTLE_BATTERY.line;assert.ok(B.at.length>=3);
 for(const j of B.at){const p=L[j],wall=topNear(p[0],p[1],.8);
  // the cap's apex stands out of the wall line by the turret's offset, over the coping by at least its drum's rise and most of its cap
  let apex=-Infinity;const P=mesh('waverley-city-monuments').geometry.getAttribute('position');
  for(let v=0;v<P.count;v++){const d=Math.hypot(P.getX(v)-p[0],P.getZ(v)-p[1]);if(d>CASTLE_WALL.thickness/2&&d<CASTLE_WALL.thickness/2+B.r*1.5)apex=Math.max(apex,P.getY(v));}
  assert.ok(apex>=wall-.5+B.over+B.cap*.8,`bartizan at ${p}: apex ${apex.toFixed(1)} over the wall's ${wall.toFixed(1)}`);}
});

test('a Castle range stands its height over the highest ground under it, its walls down to the lowest (castleSeat)',()=>{
 // way/41299980, behind the battery: OSM height 12 m with a 4 m roof; main 67bd8e23 seated it on its lowest ground
 const b=unpackWaverleyScene(sceneFile as never).buildings.find(b=>b.id==='way/41299980')!,T=scene.terrain,g=b.outer.map(p=>T.heightAt(p[0],p[1])),lo=Math.min(...g),hi=Math.max(...g);
 const xs=b.outer.map(p=>p[0]),zs=b.outer.map(p=>p[1]),P=mesh('waverley-building-walls').geometry.getAttribute('position');let top=-Infinity,foot=Infinity;
 // on its outline (within 0.3 m of an edge): its own walls, not a neighbour's in its bounding box
 const onRing=(x:number,z:number)=>b.outer.some((p,i)=>{const q=b.outer[(i+1)%b.outer.length],dx=q[0]-p[0],dz=q[1]-p[1],l2=dx*dx+dz*dz||1,t=Math.max(0,Math.min(1,((x-p[0])*dx+(z-p[1])*dz)/l2));return Math.hypot(p[0]+dx*t-x,p[1]+dz*t-z)<.3;});
 for(let v=0;v<P.count;v++){const x=P.getX(v),z=P.getZ(v);if(x<Math.min(...xs)-.5||x>Math.max(...xs)+.5||z<Math.min(...zs)-.5||z>Math.max(...zs)+.5||!onRing(x,z))continue;top=Math.max(top,P.getY(v));foot=Math.min(foot,P.getY(v));}
 assert.ok(hi-lo>=3,`the DTM falls ${(hi-lo).toFixed(1)} m across it`);
 // its gable ends rise to the ridge: 12 m over the high ground (main 67bd8e23: 75.5 m, 12 m over the low)
 assert.ok(top>=hi+12-.5,`its ridge at ${top.toFixed(1)}, the ground ${lo.toFixed(1)} to ${hi.toFixed(1)}`);
 assert.ok(foot<=lo+.5,`its walls down to ${foot.toFixed(1)} (low ground ${lo.toFixed(1)})`);
});

test('a hut on the battery’s lip is not seated high: only the ranges on the terrace behind it (pass 2, the gable under the bartizan)',()=>{
 const centre=(id:string)=>{const b=unpackWaverleyScene(sceneFile as never).buildings.find(b=>b.id===id)!;return b.outer.reduce((a,p)=>[a[0]+p[0]/b.outer.length,a[1]+p[1]/b.outer.length],[0,0]) as [number,number];};
 // way/761574427 (2.5 m, 2.5 m behind the line) stood 10.8 m and showed through under the bartizan at x 754-769; way/41299981 likewise
 assert.ok(!castleSeated(centre('way/761574427'))&&!castleSeated(centre('way/41299981')),'the lip’s huts keep their seat');
 assert.ok(castleSeated(centre('way/41299980'))&&castleSeated(centre('way/934778553')),'the terrace’s ranges are seated high');
});

test('the Castle’s monuments are laid in rubble courses inside its box, darker and warmer than the wave 16 curtain',()=>{
 const m=mesh('waverley-city-monuments').material,sh={vertexShader:THREE.ShaderLib.lambert.vertexShader,fragmentShader:THREE.ShaderLib.lambert.fragmentShader,uniforms:{}};
 m.onBeforeCompile(sh as never,undefined as never);const src=sh.fragmentShader,rub=src.slice(src.indexOf('// castle-rubble-begin'),src.indexOf('// castle-rubble-end'));
 assert.ok(rub.length>100,'the rubble block is in the monuments’ program');
 assert.ok(rub.includes(`q.y/${CASTLE_RUBBLE_FACE.course.toFixed(3)}`)&&rub.includes('-760.0')&&rub.includes('448.0'),'in courses, inside the Castle’s box');
 assert.ok(m.customProgramCacheKey().includes('castle-rubble'));
 // wave 16's curtain was 1.22, 1.3, 1.34 (99,106,116 on the battery): darker and no bluer than it is red
 const C=CASTLE_RUBBLE.curtain;assert.ok(luma(...C)<luma(1.22,1.3,1.34)*.92&&C[2]<=C[0],`${C}`);
});

test('the slab under the summit curtain’s bend is lifted toward the lit crag, eased back to the crag’s own tone',()=>{
 const m=mesh('waverley-castle-crag'),P=m.geometry.getAttribute('position'),C=m.geometry.getAttribute('color');const near:number[]=[],ring:number[]=[];
 for(let v=0;v<P.count;v++){const d=Math.hypot(P.getX(v)-CRAG_SLAB.at[0],P.getZ(v)-CRAG_SLAB.at[1]),l=luma(C.getX(v),C.getY(v),C.getZ(v));if(d<CRAG_SLAB.full)near.push(l);else if(d>CRAG_SLAB.fade&&d<CRAG_SLAB.fade+20)ring.push(l);}
 const mean=(a:number[])=>a.reduce((s,v)=>s+v,0)/a.length;
 assert.ok(near.length>=6&&ring.length>=20,`${near.length} slab and ${ring.length} surrounding vertices`);
 // main 67bd8e23: the slab's own tone sat at the crag's (no lift)
 assert.ok(mean(near)>=mean(ring)*1.25,`slab ${mean(near).toFixed(3)} against its surroundings ${mean(ring).toFixed(3)}`);
});

test('after dark the low curtains (feet at 58-62 m) fall up their faces: the wash at the battery’s mid-face is well under wave 16’s',()=>{
 const W=CASTLE_NIGHT_WALLS,s=(y:number)=>{const t=Math.max(0,Math.min(1,(y-W.fallFrom)/(W.fallTo-W.fallFrom)));return t*t*(3-2*t);},fall=(y:number)=>1+(W.top-1)*s(y);
 // wave 16 (fall 58-90 m): .90 at 66 m and 1.0 at the battery's foot, 58 m: the whole wash on the low curtains
 assert.ok(fall(66)<=.65&&fall(58)<=.8,`fall at 66 m ${fall(66).toFixed(2)}, at the foot ${fall(58).toFixed(2)}`);
 assert.ok(fall(90)>=.35,'the summit copings keep their level');
});
