// W3 city, round 7 (Waverley to 9): the Castle's plain buttressed curtains and its crag, the Scott Monument's clean pointed arches and
// pinnacles, and the warm, graded floodlighting of the Castle, the Scott Monument and Calton Hill's monuments (web/src/waverley-city*.ts,
// web/src/waverley-night.ts). Written against the mesh names and the shaders only, so it runs (and fails) on the round-6 code too.
import test,{after} from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import {buildWaverleyScene} from '../src/waverley-scene.ts';
import {buildWaverleyCityLandmarks} from '../src/waverley-city.ts';
import {castleWalls,CASTLE_WALL,CASTLE_FACE} from '../src/waverley-city-monuments.ts';
import {Batch} from '../src/materials.ts';
import {createWaverleyGlow} from '../src/waverley-night.ts';
import {lightWaverleyNight} from '../src/station-weather.ts';
import {Glsl} from './glsl.ts';
import cityData from '../src/data/waverley-city.json' with {type:'json'};

const scene=buildWaverleyScene({lighting:false});
after(()=>scene.dispose());
const mesh=(root:THREE.Object3D,name:string)=>root.getObjectByName(name) as THREE.Mesh<THREE.BufferGeometry,THREE.MeshLambertMaterial>|undefined;
const flat={heightAt:()=>0,rangeUnder:()=>({min:0,max:0,mean:0})};
const luma=([r,g,b]:readonly number[])=>.2126*r!+.7152*g!+.0722*b!;

test('a long curtain is plain and buttressed on its outer face; only a short run is crenellated',()=>{
 // a straight wall along x on a cliff edge: the ground falls 1.2 m per metre to +z (the outer side)
 const cliff={heightAt:(_x:number,z:number)=>z>0?-1.2*z:0,rangeUnder:()=>({min:0,max:0,mean:0})};
 const tops=(len:number)=>{const b=new Batch();castleWalls(b,[{curtain:true,line:[[0,0],[len,0]]}],cliff);return b;};
 const long=tops(60),short=tops(15);
 // the wall top stands CASTLE_WALL.curtain over the inner ground: merlons rise 0.8 m over it. Re-pinned wave 4: the literal 4.5 assumed
 // the 4 m curtain; the curtain is now 7 m (R-wv3-a's tall curtains), so the cut is the wall top + 0.5 m, the same margin as before
 const merlon=(b:Batch)=>{let n=0;for(let i=1;i<b.positions.length;i+=3)if(b.positions[i]>CASTLE_WALL.curtain+.5)n++;return n;};
 assert.equal(merlon(long),0,'no merlons along a 60 m curtain');
 // Wave 5, deliberate: R-wv3-a shows the upper curtains toothed and the long lower one plain, so the round-7 rule above now holds only
 // below CASTLE_FACE.upper; the same 60 m run on the summit (its inner ground 75 m) carries merlons: the same 0.5 m cut, the same
 // 40-corner floor as the short run
 {const summit={heightAt:(x:number,z:number)=>75+cliff.heightAt(x,z),rangeUnder:cliff.rangeUnder},b=new Batch();castleWalls(b,[{curtain:true,line:[[0,0],[60,0]]}],summit);
  let n=0;for(let i=1;i<b.positions.length;i+=3)if(b.positions[i]>75+CASTLE_WALL.curtain+.5)n++;
  assert.ok(75>=CASTLE_FACE.upper&&n>=40,`merlons along a 60 m curtain on the summit (${n} merlon corners)`);}
 assert.ok(merlon(short)>=40,`a 15 m run keeps its battlements (${merlon(short)} merlon corners)`);
 // buttresses: masonry standing more than 0.5 m proud of the outer face (z = 1), every few metres along the run
 const proud=new Set<number>();for(let i=0;i<long.positions.length;i+=3)if(long.positions[i+2]>1.5)proud.add(Math.round(long.positions[i]));
 assert.ok(proud.size>=12,`buttresses along the outer face (${proud.size} metre marks)`);
 for(let i=0;i<long.positions.length;i+=3)assert.ok(long.positions[i+2]>-1.2,'nothing proud of the inner face but the coping');
});

test('Castle Rock: a crag mass stands under the cliff-edge curtains, steep-faced, on the rock only',()=>{
 const crag=mesh(scene.group,'waverley-castle-crag');assert.ok(crag,'the crag mesh');
 const g=crag.geometry.toNonIndexed(),P=g.getAttribute('position');
 let steep=0,all=0;const a=new THREE.Vector3(),b=new THREE.Vector3(),c=new THREE.Vector3();
 for(let i=0;i<P.count;i+=3){a.fromBufferAttribute(P,i);b.fromBufferAttribute(P,i+1);c.fromBufferAttribute(P,i+2);
  const n=b.clone().sub(a).cross(c.clone().sub(a)),area=n.length()/2;if(!area)continue;all+=area;if(Math.abs(n.y)/(2*area)<Math.cos(65*Math.PI/180))steep+=area;
  for(const v of [a,b,c])assert.ok(v.x>-775&&v.x<-505&&v.z>255&&v.z<460&&v.y>15,`within the Castle precinct, on the rock (${v.toArray().map(t=>t.toFixed(0))})`);}
 g.dispose();
 // one smooth surface, not box facets: smooth-shaded, and its vertex normals vary across each run (not one normal per face)
 assert.equal(crag.material.flatShading,false);
 const N=crag.geometry.getAttribute('normal');let bent=0;for(let i=0;i+2<N.count;i+=3){const n0=new THREE.Vector3().fromBufferAttribute(N,i),n1=new THREE.Vector3().fromBufferAttribute(N,i+1);if(n0.dot(n1)<.999)bent++;}
 assert.ok(bent>.5*N.count/3,`smooth normals on ${bent} of ${N.count/3} triangles`);
 assert.ok(all>1500,`${all.toFixed(0)} m2 of crag`);
 assert.ok(steep>.45*all,`its faces steeper than 65 degrees: ${(steep/all*100).toFixed(0)} % of its area`);
});

test('the Scott Monument: clean pointed arches in place of OSM’s stepped ones, and a pinnacle over every buttress shaft',()=>{
 const built=buildWaverleyCityLandmarks(flat);
 try{
  const s=mesh(built.group,'waverley-scott-monument')!,P=s.geometry.getAttribute('position'),c=[-176.63,-50.95];
  // the stepped arch parts' floors: 13, 14 and 14.5 m (the canopy's arches), 16 and 17.5 m (the flying arches)
  let steps=0;for(let i=0;i<P.count;i++){const r=Math.hypot(P.getX(i)-c[0],P.getZ(i)-c[1]),y=P.getY(i);if(r<11&&[13,14,14.5,16,17.5].some(h=>Math.abs(y-h)<1e-6))steps++;}
  assert.equal(steps,0,`${steps} corners on a stepped arch floor`);
  // the white marble statue sits under the canopy, in the pale stone: what shows the arches as open
  // W15 pass 2 re-pin (deliberate, same count and box): the statue moved into the monument's own mesh so it takes the night flood
  // (in the pale monuments' mesh it read as a navy hole at night); it is told from the stone by its marble tone
  const sm=mesh(built.group,'waverley-scott-monument')!.geometry,pale=sm.getAttribute('position'),tone=sm.getAttribute('color');let statue=0;
  for(let i=0;i<pale.count;i++)if(tone.getX(i)>1.5&&Math.hypot(pale.getX(i)-c[0],pale.getZ(i)-c[1])<2.5&&pale.getY(i)>5&&pale.getY(i)<9.5)statue++;
  assert.ok(statue>=16,`the statue under the canopy (${statue} corners)`);
  // every slim shaft (OSM skillion part) ends in a pinnacle at least 2.5 m over its mapped top
  const shafts=cityData.scott.parts.filter(p=>p.roofShape==='skillion');assert.equal(shafts.length,24);
  for(const p of shafts){const k=p.ring.reduce((a,q)=>[a[0]+q[0]/p.ring.length,a[1]+q[1]/p.ring.length],[0,0]);let top=0;
   for(let i=0;i<P.count;i++)if(Math.hypot(P.getX(i)-k[0],P.getZ(i)-k[1])<.3)top=Math.max(top,P.getY(i));
   assert.ok(top>p.height+2.5,`${p.id}: tip at ${top.toFixed(1)} m over a ${p.height} m shaft`);}
  // the corner buttress spires are slender: half way up (25 m) each, crockets and all, is under 0.45 of its tower's plan (round 6: 0.5)
  for(const p of cityData.scott.parts.filter(p=>p.roofShape==='pyramidal'&&p.height===30)){const k=p.ring.reduce((a,q)=>[a[0]+q[0]/p.ring.length,a[1]+q[1]/p.ring.length],[0,0]);
   const half=Math.max(...p.ring.map(q=>Math.hypot(q[0]-k[0],q[1]-k[1])));let r=0;
   for(let i=0;i<P.count;i++){const d=Math.hypot(P.getX(i)-k[0],P.getZ(i)-k[1]);if(Math.abs(P.getY(i)-25)<.6&&d<half)r=Math.max(r,d);}
   assert.ok(r<.45*half,`${p.id}: ${r.toFixed(2)} m out at 25 m, of ${half.toFixed(2)}`);}
 }finally{built.dispose();}
});

test('after dark the Castle is warm amber-white, graded up its walls and onto the rock; Scott and Calton are floodlit from their feet',()=>{
 const local=buildWaverleyScene({lighting:false}),undo=lightWaverleyNight(local.group,.6),glow=createWaverleyGlow(local.group);glow.setLevel(1);
 const glsl=new Glsl('');
 const run=(name:string,tag:string,at:readonly number[],normal:readonly number[]=[.64,0,-.75],albedo=[.3,.28,.24])=>{
  const m=mesh(local.group,name);assert.ok(m,name);const sh={vertexShader:THREE.ShaderLib.lambert.vertexShader,fragmentShader:THREE.ShaderLib.lambert.fragmentShader,uniforms:{}};
  m.material.onBeforeCompile(sh as never,undefined as never);const src=sh.fragmentShader,start=src.indexOf(`// ${tag}-begin`);if(start<0)return [0,0,0];
  const vars={vStationLampWorld:[...at],vStationLampNormal:[...normal],diffuseColor:[...albedo,1],totalEmissiveRadiance:[0,0,0],uStationLampLevel:1,uStationLampFog:0,fogNear:-17,fogFar:2200,vFogDepth:600};
  glsl.run(src.slice(src.indexOf('\n',start),src.indexOf(`// ${tag}-end`,start)).replace(/^\s*#.*$/gm,''),{vars});return vars.totalEmissiveRadiance as number[];};
 try{
  const low=run('waverley-city-monuments','castle-wash',[-640,62,355]),high=run('waverley-city-monuments','castle-wash',[-640,92,355]);
  assert.ok(high[2]!<.7*high[0]!&&high[2]!>.3*high[0]!,`amber-white, not the cool white that read as snow (${high.map(v=>v.toFixed(3))})`);
  assert.ok(luma(low)>1.35*luma(high),`falls off up the walls: ${luma(low).toFixed(3)} at 62 m, ${luma(high).toFixed(3)} at 92 m`);
  assert.ok(luma(run('waverley-castle-crag','castle-wash',[-640,52,355]))>.1,'the rock under the walls is lit');
  assert.ok(luma(run('waverley-ground','castle-wash',[-640,52,300],[0,.5,-.87]))>.05,'and the ground the crag stands on, so the lit rock does not float in black');
  const nelson=(y:number)=>luma(run('waverley-city-monuments','calton-flood',[488,y,-273],[0,0,-1]));
  // re-pinned W29 (deliberate, same tolerances): Nelson now stands on the summit (NELSON_SEAT), its drum's foot 4.2 m higher, so both
  // samples move up by that (60 and 84 m to 64.2 and 88.2 m); and its base is left unlit (CALTON_NELSON_FLOOD)
  assert.ok(nelson(64.2)>.15&&nelson(64.2)>1.3*nelson(88.2),`Nelson lit from its foot: ${nelson(64.2).toFixed(3)} at 64.2 m, ${nelson(88.2).toFixed(3)} at 88.2 m`);
  assert.ok(luma(run('waverley-city-monuments','calton-flood',[481,59,-273],[-1,0,0]))<.01,'its base unlit (W29)');
  assert.ok(luma(run('waverley-city-monuments','calton-flood',[537,58,-315],[1,0,0]))>.15,'the National Monument lit');
  const foot=new THREE.Box3().setFromObject(mesh(local.group,'waverley-scott-monument')!).min.y;
  const scott=(h:number)=>luma(run('waverley-scott-monument','scott-monument-wash',[-176,foot+h,-40],[0,0,-1]));
  assert.ok(scott(2)>2*scott(45),`Scott graded from its base: ${scott(2).toFixed(3)} at 2 m, ${scott(45).toFixed(3)} at 45 m`);
 }finally{glow.dispose();undo();local.dispose();}
});
