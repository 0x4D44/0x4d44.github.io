// Wave 4, S5 (and S1's block roof): pitched roofs that read from North Bridge, rendered concourse units under a dark girder band with
// divided shopfront glass, fine pale dome ribs and a raised eye-lantern, and the globes' light on the hall's walls after dark.
import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import {unpackWaverleyScene} from '../../core/waverley-data.ts';
import dataFile from '../src/data/waverley-scene.json' with {type:'json'};
import {rgb} from '../src/materials.ts';
import {buildWaverleyStation} from '../src/waverley-station.ts';
import {centralBlockBatches,concourseUnitBatches,WAVERLEY_BLOCK,WAVERLEY_BLOCK_HEIGHT,WAVERLEY_BLOCK_PAINT,WAVERLEY_CENTRAL_BLOCK_ID,WAVERLEY_CONCOURSE_UNIT,WAVERLEY_CONCOURSE_UNIT_IDS} from '../src/waverley-station-block.ts';
import {BOOKING_HALL_RIB_UV,bookingHallBatches,bookingHallDomeY,bookingHallFrame,bookingHallPendants,bookingHallWell,WAVERLEY_HALL,WAVERLEY_HALL_PAINT} from '../src/waverley-booking-hall.ts';
import {WAVERLEY_LEVELS} from '../src/waverley-mesh.ts';
import {createWaverleyGlow} from '../src/waverley-night.ts';
import {Glsl} from './glsl.ts';

const data=unpackWaverleyScene(dataFile as never),block=data.buildings.find(b=>b.id===WAVERLEY_CENTRAL_BLOCK_ID)!,base=WAVERLEY_LEVELS.ground;
const flat={rangeUnder:()=>({min:base,max:base,mean:base})};
const same=(a:readonly number[],b:readonly number[]):boolean=>a.every((v,i)=>Math.abs(v-b[i]!)<1e-6);
const triArea=(p:number[],i:number[],k:number):number=>{
 const v=[0,1,2].map(j=>new THREE.Vector3(p[i[k+j]!*3]!,p[i[k+j]!*3+1]!,p[i[k+j]!*3+2]!));
 return v[1]!.clone().sub(v[0]!).cross(v[2]!.clone().sub(v[0]!)).length()/2;
};

test('S5 wave 4: the block\'s slate roofs are pitched to their ridges, not flat crowns, with lead rolls on every hip and ridge',()=>{
 const {top}=centralBlockBatches(block,0,[bookingHallWell()]),slate=rgb(WAVERLEY_BLOCK_PAINT.slate),roll=rgb(WAVERLEY_BLOCK_PAINT.roll),lead=rgb(WAVERLEY_BLOCK_PAINT.lead);
 let pitched=0,crown=0,rolls=0,deck=0;
 for(let i=0;i<top.indices.length;i+=3){
  const v=top.indices[i]!,c=top.colors.slice(v*3,v*3+3),ny=top.normals[v*3+1]!,a=triArea(top.positions,top.indices,i);
  if(same(c,slate)){if(ny>.999)crown+=a;else pitched+=a;}else if(same(c,roll))rolls++;else if(same(c,lead))deck+=a;
 }
 // The wave 3 roof's 11.5 m spans capped at 1 m left most of each a flat crown, which reads as a slab from North Bridge.
 assert.ok(crown<.05*pitched,`flat slate ${crown.toFixed(0)} m2 against ${pitched.toFixed(0)} m2 pitched`);
 assert.ok(rolls>=2*5*20,`${rolls} lead-roll triangles`);
 assert.ok(deck>0,'the lead deck round the well');
 const ys=top.positions.filter((_,i)=>i%3===1);
 assert.ok(Math.max(...ys)<=WAVERLEY_BLOCK_HEIGHT+.03+WAVERLEY_BLOCK.roofRise+1e-9,'rolls and all within the rise');
});

test('S5 wave 4: the concourse units are rendered under a dark girder band, and their shop glass is divided by mullions',()=>{
 const units=data.buildings.filter(b=>WAVERLEY_CONCOURSE_UNIT_IDS.includes(b.id)),U=WAVERLEY_CONCOURSE_UNIT;
 const {trim}=concourseUnitBatches(units,()=>0),render=rgb(U.paint.render),girder=rgb(U.paint.girder),glass=rgb(U.paint.glass),frame=rgb(U.paint.mullion);
 let rendered=0,girderTop=-1,girders=0;
 for(let v=0;v<trim.count;v++){const c=trim.colors.slice(v*3,v*3+3);if(same(c,render))rendered++;if(same(c,girder)){girders++;girderTop=Math.max(girderTop,trim.positions[v*3+1]!);}}
 // Wave 15 (re-pin, deliberate): the render is drawn only where nothing stands in front of it (the plinth, piers, surrounds, risers,
 // string course, fascia and drip band cover the rest, and the panes are set into the wall), so the count is of the uncovered walls:
 // every wall of the two-storey unit is rendered over its fascia (where its sashes are), and the rest is pinned by waverley-w15-block.test.ts.
 const tall=units.filter(u=>Number(u.tags['building:levels'])>1).flatMap(u=>u.outer.filter((p,i,r)=>{const q=r[(i+1)%r.length]!;return Math.hypot(q[0]!-p[0]!,q[1]!-p[1]!)>=2;}));
 assert.ok(tall.length>0&&rendered>=4*tall.length,`${rendered/4} rendered wall faces for ${tall.length} walls of the two-storey unit`);
 assert.ok(girders>0&&girderTop<=U.girderClear+1e-9,`a girder band, its top ${girderTop.toFixed(2)} m under the soffits`);
 // The night patch lights the trim's one bluer-than-green colour, the glass: the steel must not be taken for it.
 for(const c of [U.paint.girder,U.paint.stiffener,U.paint.render,U.paint.mullion]){const [r,g,b]=rgb(c);assert.ok(g!>=b!,`0x${c.toString(16)} is not bluer than green`);void r;}
 // tools/evidence.mjs 'wv-platform-11-east' (frozen): across 0-60 px at y 480 the shop glass (the station baseline's "flat black opening")
 // is crossed by at least one mullion.
 const s=buildWaverleyStation(data,flat);s.platforms.updateMatrixWorld(true);s.roof.updateMatrixWorld(true);
 const meshes:THREE.Object3D[]=[];for(const g of [s.platforms,s.roof])g.traverse(o=>{if(o instanceof THREE.Mesh&&o.visible)meshes.push(o);});
 const cam=new THREE.PerspectiveCamera(60,1.6,.1,1000);cam.position.set(20,2.515,35.3);cam.lookAt(65,6,23.44);cam.updateMatrixWorld();
 const tr=s.platforms.getObjectByName('waverley-concourse-units') as THREE.Mesh,col=tr.geometry.getAttribute('color');let panes=0,bars=0;
 for(let px=0;px<=60;px++){const r=new THREE.Raycaster();r.setFromCamera(new THREE.Vector2(px/640-1,1-480/400),cam);
  const h=r.intersectObjects(meshes,false).find(h=>h.object.name!=='waverley-shop-pools');if(h?.object!==tr||!h.face)continue;
  const c=[col.getX(h.face.a),col.getY(h.face.a),col.getZ(h.face.a)];if(same(c,glass))panes++;if(same(c,frame))bars++;}
 assert.ok(panes>10&&bars>=1,`${panes} glass and ${bars} mullion samples`);
 s.dispose();
});

test('S5 wave 4: the dome\'s ribs are fine and pale, and its eye rises as a glazed lantern under the roof lantern\'s glass',()=>{
 const H=WAVERLEY_HALL,{interior,glass,lantern}=bookingHallBatches(0,WAVERLEY_BLOCK_HEIGHT),[cx,cz]=bookingHallFrame().centre;
 const iron=rgb(WAVERLEY_HALL_PAINT.iron);
 let black=0,ribs=0;
 for(let i=0;i<interior.indices.length;i+=3){
  const v=interior.indices[i]!,p=interior.positions.slice(v*3,v*3+3),c=interior.colors.slice(v*3,v*3+3);
  if(Math.hypot(p[0]!-cx,p[2]!-cz)<H.drumRadius-.1&&p[1]!>H.height+H.drumHeight&&same(c,iron))black++;
 }
 // Re-pinned in wave 6 (was: interior triangles in WAVERLEY_HALL_PAINT.rib): the room's downward faces drew the rib colour near-black
 // (19/15/10, station baseline f3cf4cb2), so the ribs are now glass faces mapped to the atlas's pale rib swatch; the same count is asked
 // of them there (waverley-s5-wave6.test.ts holds the swatch pale).
 for(let i=0;i<glass.indices.length;i+=3){
  const v=glass.indices[i]!,p=glass.positions.slice(v*3,v*3+3),uv=glass.uvs.slice(v*2,v*2+2);
  if(Math.hypot(p[0]!-cx,p[2]!-cz)<H.drumRadius-.1&&p[1]!>H.height+H.drumHeight&&uv[0]===BOOKING_HALL_RIB_UV[0]&&uv[1]===BOOKING_HALL_RIB_UV[1])ribs++;
 }
 assert.equal(black,0,'no black iron in the dome');
 // Wave 19: the ribs counted by their own number (H.domeRibs, 16 as before); the frieze went to 12 panels.
 assert.ok(ribs>=H.domeRibs*4*2,`${ribs} pale rib triangles`);
 // Re-pinned in wave 12 (was domeRib <= 0.06): the station baseline 90b121cd read the 0.05 m ribs as lost in the lattice (S5 item 2), so
 // they are 0.08 m; still under wave 4's heavy 0.12 m.
 assert.ok(H.domeRib<=.1&&H.eyeRing<=.1,'fine ribs');
 // Re-pinned in wave 5 (was >= 1): the w4 hall score found the 1.1 m eye-lantern read as a large flat-white drum against R-wv1-c's small
 // ringed eye, so the eye is now a short lantern (waverley-s5-wave5.test.ts holds it small); it must still stand up as upright glass.
 assert.ok(H.cupolaHeight>=.5,'the eye stands up as a lantern');
 // Its top stays at least 0.3 m under the roof lantern's glass (this replaces the 0.55 m eye's "inside the curb" bound).
 const m=new THREE.Mesh(lantern.build(),new THREE.MeshBasicMaterial({side:THREE.DoubleSide}));
 const top=bookingHallDomeY(H.cupolaRadius)+H.cupolaHeight;
 for(let k=0;k<8;k++){const th=k/8*Math.PI*2,o=new THREE.Vector3(cx+H.cupolaRadius*Math.cos(th),top,cz+H.cupolaRadius*Math.sin(th));
  const hit=new THREE.Raycaster(o,new THREE.Vector3(0,1,0)).intersectObject(m)[0];assert.ok(hit&&hit.distance>=.3,`the roof lantern's glass ${hit?.distance.toFixed(2)} m over the eye`);}
});

/** The hall room's night patch, from the station itself (as in the wave 3 tests). */
function roomCode():string{
 const station=buildWaverleyStation(data,flat),scene=new THREE.Scene();scene.add(station.platforms);
 const m=(scene.getObjectByName('waverley-booking-hall') as THREE.Mesh).material as THREE.Material,glow=createWaverleyGlow(scene);glow.setLevel(1);
 const shader={vertexShader:THREE.ShaderLib.lambert.vertexShader,fragmentShader:THREE.ShaderLib.lambert.fragmentShader,uniforms:{}} as unknown as THREE.WebGLProgramParametersWithUniforms;
 m.onBeforeCompile(shader,{} as THREE.WebGLRenderer);glow.setLevel(0);glow.dispose();
 const code=shader.fragmentShader.split('// booking-hall-lamps-begin')[1]!.split('// booking-hall-lamps-end')[0]!;station.dispose();return code;
}

test('S5 wave 4 night: each globe pools its light on the hall walls round it, not a wash',()=>{
 const code=roomCode(),F=bookingHallFrame(),H=WAVERLEY_HALL,wall=rgb(WAVERLEY_HALL_PAINT.wall);
 const run=(p:number[],n:number[],d:readonly number[]):number=>{const vars={vStationLampWorld:p,vStationLampNormal:n,diffuseColor:[...d,1],uStationLampLevel:1,totalEmissiveRadiance:[0,0,0]};
  new Glsl('').run(code,{vars});const e=vars.totalEmissiveRadiance as number[];return .2126*e[0]!+.7152*e[1]!+.0722*e[2]!;};
 // The south wall (t = 0) at the first outer bay's middle, level with the globe; and at the central bay's middle, between globes, low.
 const yg=base+H.height-H.pendantDrop-.3,[ax,az]=F.at((F.gs[0]!+F.gs[1]!)/2,.02),[bx,bz]=F.at(F.lu/2,.02),n=[F.n[0],0,F.n[1]];
 const lit=run([ax,yg,az],n,wall),between=run([bx,base+.5,bz],n,wall);
 assert.ok(lit>3*Math.max(between,1e-5),`a pool on the wall by the globe (${lit.toFixed(4)}) and little between (${between.toFixed(4)})`);
 assert.ok(lit>.008,`the pool reads (${lit.toFixed(4)})`);
 // Pools, not a wash: the beams' upright faces up by the ceiling take none of it.
 const beam=run([ax,base+H.height-.4,az],n,wall);assert.ok(beam<.1*lit,`the ceiling's beams stay dark (${beam.toFixed(4)})`);
 assert.equal(bookingHallPendants().length,8);
});
