// Wave 36, S5 (station baselines a0968d69, both scorers, wv-booking-hall): the globes light the ceiling round them by day; no hoop of
// glass and stubs over the drum's near rim, no lit sliver on the ring's step; the windows' panes vary.
import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import {rgb} from '../src/materials.ts';
import {WAVERLEY_BLOCK_HEIGHT} from '../src/waverley-station-block.ts';
import {bookingHallBatches,bookingHallFrame,WAVERLEY_HALL,WAVERLEY_HALL_PAINT} from '../src/waverley-booking-hall.ts';
import {w36GlobeCentres,w36HallDay,w36PaneTone,WAVERLEY_W36_HALL_DAY,WAVERLEY_W36_WINDOW} from '../src/waverley-w36-hall.ts';
import {WAVERLEY_LEVELS} from '../src/waverley-mesh.ts';
import {Glsl} from './glsl.ts';

const light=(hex:number,p:number[],level:number):number[]=>{
 const vars={vStationLampWorld:p,vStationLampNormal:[0,-1,0],diffuseColor:[...rgb(hex),1],uStationLampLevel:level,totalEmissiveRadiance:[0,0,0]};
 new Glsl('').run(w36HallDay(0),{vars});return vars.totalEmissiveRadiance as number[];};

test('W36 S5: by day each globe lights the ceiling round it, graded with distance; not the globes, not below, not after dark',()=>{
 const H=WAVERLEY_HALL,P=WAVERLEY_HALL_PAINT,[gx,gy,gz]=w36GlobeCentres(0)[0]!,c=bookingHallFrame().centre,g=(a:number[])=>a[1]!;
 const over=light(P.coffer,[gx,H.height,gz],0);
 // a ceiling point between globes: 2.6 m off the nearest globe in plan
 const far=w36GlobeCentres(0).reduce((best,[x,,z])=>Math.min(best,Math.hypot(x-c[0]-0,z-c[1])),Infinity);
 assert.ok(g(over)>.01,`over a globe ${over}`);
 const mid=light(P.coffer,[c[0],H.height,c[1]],0);assert.ok(far>3&&g(mid)<.05*g(over),`the hall's middle (${far.toFixed(1)} m off) ${mid}`);
 // 1.2 m off it in plan, away from its neighbours (the first lamp is a corner of the dome compartment's ring of 16)
 const {u,n:nn}=bookingHallFrame(),half=light(P.coffer,[gx-1.2*(u[0]+nn[0]),H.height,gz-1.2*(u[1]+nn[1])],0);
 assert.ok(g(half)<.6*g(over)&&g(half)>.15*g(over),`graded: ${g(half)} of ${g(over)}`);
 assert.ok(over[0]!>over[1]!&&over[1]!>over[2]!,'warm');
 assert.deepEqual(light(P.pendant,[gx,gy,gz],0),[0,0,0],'not on a globe');
 assert.deepEqual(light(P.coffer,[gx,H.height,gz],1),[0,0,0],'none after dark');
 assert.deepEqual(light(P.coffer,[gx,WAVERLEY_W36_HALL_DAY.from-.1,gz],0),[0,0,0],'nothing on the walls below');
});

const base=WAVERLEY_LEVELS.ground,EYE=new THREE.Vector3(84.99,1.42,-34.79),LOOK=new THREE.Vector3(87.01,6.8,-27.57);
const camera=new THREE.PerspectiveCamera(60,1280/800,.1,500);camera.position.copy(EYE);camera.lookAt(LOOK);camera.updateMatrixWorld(true);
const mesh=(b:{positions:number[];indices:number[]}):THREE.Mesh=>{const geo=new THREE.BufferGeometry();geo.setAttribute('position',new THREE.Float32BufferAttribute(b.positions,3));geo.setIndex(b.indices);return new THREE.Mesh(geo,new THREE.MeshBasicMaterial());};

test('W36 S5: from the hall camera the drum\'s near rim is closed: no glass seen between the soffit\'s ring and the ceiling\'s step',()=>{
 const {interior,glass}=bookingHallBatches(base,WAVERLEY_BLOCK_HEIGHT),room=mesh(interior),dome=mesh(glass),H=WAVERLEY_HALL,F=bookingHallFrame();
 room.name='room';dome.name='glass';const cs=F.lu/2,ct=F.lv/2;
 const at=(r:number,th:number,y:number):THREE.Vector3=>{const [x,z]=F.at(cs+r*Math.cos(th),ct+r*Math.sin(th));return new THREE.Vector3(x,base+y,z);};
 // The near side: the ring's points nearest the camera's top edge.
 let n=0;
 for(let k=-6;k<=6;k++){const th=Math.atan2(...((): [number,number]=>{const d=[EYE.x-F.centre[0],EYE.z-F.centre[1]],u=F.u,v=F.n;return [d[0]*v[0]+d[1]*v[1],d[0]*u[0]+d[1]*u[1]];})())+k*.06;
  for(const y of [.06,.12,.18,.24]){const p=at(H.drumRadius+.01,th,H.height+y),hit=new THREE.Raycaster(EYE,p.clone().sub(EYE).normalize()).intersectObjects([room,dome],false)[0];
   assert.ok(hit&&hit.object.name==='room'&&hit.point.y<base+H.height+H.cofferStep+.02,`near rim ${k},${y}: ${hit?.object.name} at y ${hit?(hit.point.y-base).toFixed(2):'-'}`);n++;}}
 assert.equal(n,52);
});

test('W36 S5: the coffered ring\'s riser runs on every chord of the ring\'s edge, so no crack opens under it, in the frame\'s lit oak',()=>{
 const {interior}=bookingHallBatches(0,WAVERLEY_BLOCK_HEIGHT),H=WAVERLEY_HALL,F=bookingHallFrame(),rc=H.drumRadius+H.cofferRing,frame=rgb(WAVERLEY_HALL_PAINT.frame);
 const N=H.ringSegments,angles=new Set<number>();let step=0,pale=0;
 for(let v=0;v<interior.count;v++){const x=interior.positions[3*v]!,y=interior.positions[3*v+1]!,z=interior.positions[3*v+2]!,dx=x-F.centre[0],dz=z-F.centre[1];
  if(Math.abs(Math.hypot(dx,dz)-rc)<.01&&Math.abs(y-(H.height+H.cofferStep))<.001&&Math.abs(interior.normals[3*v+1]!)<.1){step++;
   const d=[dx*F.u[0]+dz*F.u[1],dx*F.n[0]+dz*F.n[1]];angles.add(((Math.round(Math.atan2(d[1]!,d[0]!)/(2*Math.PI)*N)%N)+N)%N);
   if([0,1,2].every(i=>Math.abs(interior.colors[3*v+i]!-frame[i]!)<1e-6))pale++;}}
 assert.equal(angles.size,N,`the riser's top meets ${angles.size} of the ring's ${N} vertices`);assert.ok(step>=2*N&&pale===step,`${step} riser vertices, ${pale} in the frame's oak`);
});

test('W36 S5: the dim window\'s panes take several tones, none over its paint, no two neighbours alike',()=>{
 const tones=new Set<number>();for(let c=0;c<4;c++)for(let r=0;r<6;r++)tones.add(w36PaneTone(c,r));
 assert.ok(tones.size>=4&&Math.max(...tones)<=1&&Math.min(...tones)>=.7,`${[...tones]}`);
 // neighbours differ
 for(let c=0;c<4;c++)for(let r=0;r+1<6;r++)assert.notEqual(w36PaneTone(c,r),w36PaneTone(c,r+1),`${c},${r}`);
 for(let c=0;c+1<4;c++)for(let r=0;r<6;r++)assert.notEqual(w36PaneTone(c,r),w36PaneTone(c+1,r),`${c},${r}`);
 assert.ok(WAVERLEY_W36_WINDOW.tones.every(t=>t<=1),'none over the paint');
});
