import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import type {Pt} from '../../core/geo.ts';
import {unpackWaverleyScene} from '../../core/waverley-data.ts';
import dataFile from '../src/data/waverley-scene.json' with {type:'json'};
import {buildWaverleyStation} from '../src/waverley-station.ts';
import {WAVERLEY_BLOCK_HEIGHT,WAVERLEY_CENTRAL_BLOCK_ID} from '../src/waverley-station-block.ts';
import {bookingHallBatches,bookingHallDomeY,bookingHallFrame,bookingHallWell,WAVERLEY_HALL} from '../src/waverley-booking-hall.ts';
import {WAVERLEY_LEVELS} from '../src/waverley-mesh.ts';

const data=unpackWaverleyScene(dataFile as never),block=data.buildings.find(b=>b.id===WAVERLEY_CENTRAL_BLOCK_ID)!,base=WAVERLEY_LEVELS.ground;
const flat={rangeUnder:()=>({min:base,max:base,mean:base})};
const inRing=(p:Pt,r:readonly Pt[]):boolean=>{let yes=false;for(let i=0,j=r.length-1;i<r.length;j=i++)if((r[i][1]>p[1])!==(r[j][1]>p[1])&&p[0]<(r[j][0]-r[i][0])*(p[1]-r[i][1])/(r[j][1]-r[i][1])+r[i][0])yes=!yes;return yes;};
const segDist=(p:Pt,a:Pt,b:Pt):number=>{const dx=b[0]-a[0],dz=b[1]-a[1],l=dx*dx+dz*dz,t=Math.max(0,Math.min(1,((p[0]-a[0])*dx+(p[1]-a[1])*dz)/l));return Math.hypot(p[0]-a[0]-t*dx,p[1]-a[1]-t*dz);};
/** tools/evidence.mjs 'wv-booking-hall' (frozen there and in tools/tests/frozen-waverley-cameras.json). */
const EYE=new THREE.Vector3(84.99,1.42,-34.79),LOOK=new THREE.Vector3(87.01,6.8,-27.57);

test('S5 the hall stands where OSM maps it, inside the central block, and its well inside the hall',()=>{
 const F=bookingHallFrame(),outer=block.outer;
 assert.ok(Math.abs(F.lu-24.1)<.2&&Math.abs(F.lv-23.0)<.2,`hall ${F.lu.toFixed(2)} x ${F.lv.toFixed(2)} m (OSM way/1251687158 about 24.1 x 23.1)`);
 for(const c of WAVERLEY_HALL.corners){
  // The hall's west wall is the block's (OSM draws them within 0.03 m of each other).
  const wall=Math.min(...outer.map((a,i)=>segDist(c,a,outer[(i+1)%outer.length])));
  assert.ok(inRing(c,outer)||wall<.1,`hall corner ${c} is in the block`);
 }
 const hall=WAVERLEY_HALL.corners;for(const p of bookingHallWell())assert.ok(inRing(p,hall),'the well is over the hall');
 const H=WAVERLEY_HALL;
 // Re-pinned in wave 4 (the eye raised into a 1.1 m lantern, R-wv1-c): the cupola now stands up through the curb into the roof
 // lantern, so the bound is the lantern's glass, not the curb's top: at least 0.3 m clear of it (raycast in waverley-s5-wave4.test.ts),
 // and here the cupola's top under the lantern's highest glass by as much.
 assert.ok(bookingHallDomeY(H.cupolaRadius)+H.cupolaHeight<WAVERLEY_BLOCK_HEIGHT+H.curb+H.lanternRise-.3,'the cupola stays under the roof lantern\'s glass');
 assert.ok(H.drumRadius<H.centralBay/2-H.beamWidth/2,'the drum clears the central bay\'s beams');
});

test('S5 nine compartments: eight laylights round a central dome of about 8 m on a 12-panel drum with 16 ribs',()=>{
 const {glass}=bookingHallBatches(0,WAVERLEY_BLOCK_HEIGHT),H=WAVERLEY_HALL,F=bookingHallFrame(),[cx,cz]=F.centre;
 const laylightY=H.height+H.laylightRecess;let laylight=0,domeR=0;
 for(let i=0;i<glass.indices.length;i+=3){
  const vs=glass.indices.slice(i,i+3).map(n=>glass.positions.slice(n*3,n*3+3));
  if(vs.every(v=>Math.abs(v[1]-laylightY)<1e-9)){laylight++;continue;}
  // The hall's window panes share the glass; the dome is the glass inside the central bay.
  if(vs.some(v=>Math.hypot(v[0]-cx,v[2]-cz)>H.centralBay/2))continue;
  for(const v of vs){const r=Math.hypot(v[0]-cx,v[2]-cz);domeR=Math.max(domeR,r);assert.ok(v[1]>=H.height+H.drumHeight-1e-9,'dome glass springs from the drum');}
 }
 assert.equal(laylight,8*2,'one laylight (two triangles) in each outer compartment');
 assert.ok(domeR>3.5&&domeR<=4,`dome glass radius ${domeR.toFixed(2)} m (MEASURED ~8 m across)`);
 assert.ok(bookingHallDomeY(0)-bookingHallDomeY(domeR)>1.5,'the dome rises over its drum');
 // Wave 19 (re-pin, deliberate; was 16 panels): the station baselines 7a84404b (s2 S5 4) and the w18 block p2 cmp score read the
 // frieze as packed too densely against R-wv1-c2's broad panels, so the drum carries 12 broader panels; the dome keeps its 16 ribs.
 // Wave 20 (re-pin, deliberate; was 12): the station baselines 318381d5 (s1 S5 2) read 12 panels under 16 ribs as not dividing evenly,
 // wv1-c suggesting about 16-18, so the drum carries 16 panels again, one to each rib bay, kept broad by narrower pilasters.
 assert.equal(H.drumPanels,16);assert.equal(H.domeRibs,16);
});

test('S5 the hall is a room: from the frozen standpoint every way round meets its walls, and the view up meets the dome',()=>{
 const s=buildWaverleyStation(data,flat);s.platforms.updateMatrixWorld(true);s.roof.updateMatrixWorld(true);
 const meshes:THREE.Object3D[]=[];for(const g of [s.platforms,s.roof])g.traverse(o=>{if(o instanceof THREE.Mesh)meshes.push(o);});
 const first=(from:THREE.Vector3,dir:THREE.Vector3)=>new THREE.Raycaster(from,dir.clone().normalize()).intersectObjects(meshes,false)[0];
 for(let k=0;k<24;k++){
  const a=k/24*Math.PI*2,hit=first(EYE,new THREE.Vector3(Math.cos(a),0,Math.sin(a)));
  assert.ok(hit&&hit.object.name==='waverley-booking-hall'&&hit.distance<34,`looking ${k*15} degrees round: ${hit?.object.name} at ${hit?.distance.toFixed(1)}`);
 }
 // Up through the room: the ceiling or a laylight, never the sky or the block's roof seen from beneath.
 for(const [ds,dt]of [[4,4],[12,4],[20,12],[4,18]]){const F=bookingHallFrame(),[x,z]=F.at(ds,dt),hit=first(new THREE.Vector3(x,EYE.y,z),new THREE.Vector3(0,1,0));
  assert.ok(hit&&hit.object.name.startsWith('waverley-booking-hall')&&hit.point.y<base+WAVERLEY_HALL.height+1,`up at ${ds},${dt}: ${hit?.object.name}`);}
 const look=first(EYE,LOOK.clone().sub(EYE)),[cx,cz]=bookingHallFrame().centre,dome=first(EYE,new THREE.Vector3(cx,base+bookingHallDomeY(1.5),cz).sub(EYE));
 assert.ok(look,'the camera looks at the hall');
 // Re-pinned in wave 6 pass 2 (was: the glass batch only): this ray, aimed up the axis, meets the eye's glass, which is now its own
 // brighter batch (waverley-booking-hall-eye, w6 hall p1 score); either is the dome's glass.
 assert.ok(['waverley-booking-hall-glass','waverley-booking-hall-eye'].includes(dome?.object.name??''),`the camera sees the dome's glass (${dome?.object.name})`);
 s.dispose();
});

test('S5 from above, the well shows as a glazed lantern in the block\'s flat roof',()=>{
 const s=buildWaverleyStation(data,flat);s.platforms.updateMatrixWorld(true);s.roof.updateMatrixWorld(true);
 const meshes:THREE.Object3D[]=[];for(const g of [s.platforms,s.roof])g.traverse(o=>{if(o instanceof THREE.Mesh)meshes.push(o);});
 const [cx,cz]=bookingHallFrame().centre,down=(x:number,z:number)=>new THREE.Raycaster(new THREE.Vector3(x,80,z),new THREE.Vector3(0,-1,0)).intersectObjects(meshes,false)[0];
 const hit=down(cx,cz);
 assert.equal(hit?.object.name,'waverley-booking-hall-lantern');assert.ok(hit!.point.y>base+WAVERLEY_BLOCK_HEIGHT,'over the roof');
 const well=bookingHallWell(),off=[(well[0][0]+well[1][0])/2*1.0,(well[0][1]+well[1][1])/2] as Pt,dx=off[0]-cx,dz=off[1]-cz;
 const beside=down(cx+dx*1.6,cz+dz*1.6);assert.equal(beside?.object.name,'waverley-central-block-top','beside the well, the flat roof');
 s.dispose();
});

test('S5 nothing but the hall stands inside the hall: no block, city or frontage geometry within its walls up to the ceiling',async()=>{
 const {buildWaverleyScene}=await import('../src/waverley-scene.ts');const scene=buildWaverleyScene({lighting:false});scene.group.updateMatrixWorld(true);
 const F=bookingHallFrame(),floor=scene.terrain.rangeUnder(block.outer,4).min,inset=.05,v=new THREE.Vector3(),found=new Map<string,number>();
 const inside=(x:number,y:number,z:number):boolean=>{
  const dx=x-F.origin[0],dz=z-F.origin[1],s=dx*F.u[0]+dz*F.u[1],t=dx*F.n[0]+dz*F.n[1];
  return s>inset&&s<F.lu-inset&&t>inset&&t<F.lv-inset&&y>floor+inset&&y<floor+WAVERLEY_HALL.height-inset;
 };
 scene.group.traverse(o=>{
  if(!(o instanceof THREE.Mesh)||o.name.startsWith('waverley-booking-hall')||o.name==='waverley-ground')return;
  const pos=o.geometry.getAttribute('position'),idx=o.geometry.index;
  const at=(i:number):THREE.Vector3=>new THREE.Vector3().fromBufferAttribute(pos,i).applyMatrix4(o.matrixWorld);
  const n=idx?idx.count:pos.count;
  for(let i=0;i+2<n;i+=3){
   const [a,b,c]=[0,1,2].map(k=>at(idx?idx.getX(i+k):i+k));
   for(const p of [a,b,c,v.copy(a).add(b).add(c).divideScalar(3)])if(inside(p.x,p.y,p.z)){found.set(o.name,(found.get(o.name)??0)+1);break;}
  }
 });
 assert.deepEqual([...found].map(([k,n])=>`${k}: ${n} triangles`),[]);
 scene.dispose();
});
