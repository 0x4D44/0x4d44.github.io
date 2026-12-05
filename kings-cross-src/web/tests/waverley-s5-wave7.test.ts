// Wave 7, S5 (station baseline 8965d8d0, "What blocks 9"): the dome's ring whole in the frozen view, not cut by the near beam; a framed
// lantern eye; putti in relief on a plinth line with fruit at the garland's sag; lamps at the laylights' corners; panelled walls.
import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import {unpackWaverleyScene} from '../../core/waverley-data.ts';
import dataFile from '../src/data/waverley-scene.json' with {type:'json'};
import {rgb} from '../src/materials.ts';
import {buildWaverleyStation} from '../src/waverley-station.ts';
import {WAVERLEY_BLOCK_HEIGHT} from '../src/waverley-station-block.ts';
import {bookingHallBatches,bookingHallFrame,bookingHallLamps,WAVERLEY_HALL,WAVERLEY_HALL_GLASS,WAVERLEY_HALL_PAINT,WAVERLEY_W27_WALLS} from '../src/waverley-booking-hall.ts';
import {WAVERLEY_LEVELS} from '../src/waverley-mesh.ts';
import {bookingHallRoomNight} from '../src/waverley-night.ts';
import {Glsl} from './glsl.ts';

const data=unpackWaverleyScene(dataFile as never),base=WAVERLEY_LEVELS.ground,flat={rangeUnder:()=>({min:base,max:base,mean:base})};
const same=(a:ArrayLike<number>,b:ArrayLike<number>)=>[0,1,2].every(i=>Math.abs(a[i]!-b[i]!)<1e-6);
/** tools/evidence.mjs 'wv-booking-hall' (frozen; 1280 x 800 captures). */
const EYE=new THREE.Vector3(84.99,1.42,-34.79),LOOK=new THREE.Vector3(87.01,6.8,-27.57);
const camera=new THREE.PerspectiveCamera(60,1280/800,.1,500);camera.position.copy(EYE);camera.lookAt(LOOK);camera.updateMatrixWorld(true);
/** Screen pixel (x, y) of a world point at the hall camera. */
const px=(p:THREE.Vector3):[number,number]=>{const v=p.clone().project(camera);return [(v.x+1)/2*1280,(1-v.y)/2*800];};

// First: the station build below caches the atlas as null (no document in Node), so the atlas is drawn before it.
test('S5 wave 7: the eye is a framed lantern: a dark frame band round its disc, mullions and rails round its drum',async()=>{
 const calls:{f:string;a:unknown[];fill?:unknown}[]=[],style:Record<string,unknown>={};
 const ctx=new Proxy({},{get:(_,f:string)=>f==='createLinearGradient'||f==='createRadialGradient'?()=>({addColorStop(){}}):(...a:unknown[])=>{calls.push({f,a,fill:style.fillStyle});},set:(_,k:string,v)=>{style[k]=v;return true;}});
 const g=globalThis as {document?:unknown};const had=g.document;
 g.document={createElement:()=>({width:0,height:0,getContext:()=>ctx})};
 try{const {bookingHallGlassTexture}=await import('../src/waverley-booking-hall.ts');assert.ok(bookingHallGlassTexture(),'the atlas is drawn');}
 finally{g.document=had;}
 const GL=WAVERLEY_HALL_GLASS,rects=calls.filter(c=>c.f==='fillRect'&&c.fill===GL.eyeBar).map(c=>c.a as number[]);
 // The drum strip (canvas y 922-1004): a mullion at both edges of the pane and a rail at top and foot.
 assert.ok(rects.some(([x,,w])=>x===1536&&w!>=48)&&rects.some(([x,,w])=>(x!+w!)===2048&&w!>=48),'a mullion at each edge of the pane');
 assert.ok(rects.filter(([x,,w])=>x===1536&&w===512).length>=2,'rails at the strip\'s top and foot');
 const band=calls.filter(c=>c.f==='arc'&&(c.a[0] as number)===1792&&(c.a[1] as number)===512).map(c=>c.a[2] as number);
 assert.ok(band.includes(256)&&band.some(r=>r<=220&&r>=200),'a frame band about 40 px deep round the disc');
});

test('S5 wave 7: from the hall camera the dome\'s opening is whole in the frame, nothing in front of it, in a margin of dark ceiling',()=>{
 const s=buildWaverleyStation(data,flat);s.platforms.updateMatrixWorld(true);s.roof.updateMatrixWorld(true);
 const meshes:THREE.Object3D[]=[];for(const g of [s.platforms,s.roof])g.traverse(o=>{if(o instanceof THREE.Mesh)meshes.push(o);});
 const H=WAVERLEY_HALL,F=bookingHallFrame(),[cs,ct]=[F.lu/2,F.lv/2];
 const at=(r:number,th:number,y:number):THREE.Vector3=>{const [x,z]=F.at(cs+r*Math.cos(th),ct+r*Math.sin(th));return new THREE.Vector3(x,base+y,z);};
 const first=(p:THREE.Vector3)=>new THREE.Raycaster(EYE,p.clone().sub(EYE).normalize()).intersectObjects(meshes,false)[0];
 let top=Infinity;
 for(let k=0;k<32;k++){
  // The opening's edge: the drum's lower cornice, where the ceiling meets the drum.
  const th=k/32*Math.PI*2,p=at(H.drumRadius-.12,th,H.height-.01),[x,y]=px(p),hit=first(p),d=EYE.distanceTo(p);
  assert.ok(x>0&&x<1280&&y>10&&y<790,`ring point ${k} at ${x.toFixed(0)},${y.toFixed(0)} in the frame`);
  assert.ok(hit&&hit.distance>d-.08,`ring point ${k} hidden by ${hit?.object.name} at ${hit?.distance.toFixed(2)} of ${d.toFixed(2)} m`);
  top=Math.min(top,y);
 }
 // Above the ring's top, up to the frame's edge, the central bay's own ceiling round the drum (at or over the ceiling's plane), not the
 // near beam's soffit 0.9 m under it: rays through screen pixels from 2 px under the frame's top down to the ring.
 assert.ok(top>=40,`a band of ceiling over the ring (ring top at y ${top.toFixed(0)})`);
 for(let sy=2;sy<top-8;sy+=6)for(const sx of [400,640,880]){
  const dir=new THREE.Vector3(sx/1280*2-1,1-sy/800*2,.5).unproject(camera).sub(EYE).normalize(),hit=new THREE.Raycaster(EYE,dir).intersectObjects(meshes,false)[0];
  assert.ok(hit&&hit.object.name==='waverley-booking-hall'&&hit.point.y>=base+H.height-.3,`pixel ${sx},${sy} meets ${hit?.object.name} at y ${hit?(hit.point.y-base).toFixed(2):'-'}`);
 }
 s.dispose();
});

test('S5 wave 7: one kind of lamp, hung close under the beams round the dome compartment, about ten of them in the hall camera\'s frame',()=>{
 const H=WAVERLEY_HALL,lamps=bookingHallLamps(),{interior}=bookingHallBatches(base,WAVERLEY_BLOCK_HEIGHT),globe=rgb(WAVERLEY_HALL_PAINT.pendant);
 // Re-pinned in pass 2 (was 32 at the laylight corners, 2.4 m down): the w7 hall p1 score read them as a low double row in front of
 // the windows; R-wv1-c has about ten small lamps close to the ceiling.
 assert.equal(lamps.length,16);
 const y=base+H.height-H.beamDepth-.04-H.lampDrop-H.globeRadius;
 assert.ok(H.height-H.beamDepth-H.lampDrop>H.height-1.5,'the globes hang within 1.5 m of the ceiling');let seen=0;
 for(const [x,z]of lamps){const [sx,sy]=px(new THREE.Vector3(x,y,z)),v=new THREE.Vector3(x,y,z).project(camera);if(v.z<1&&sx>0&&sx<1280&&sy>0&&sy<800)seen++;
  // A globe hangs there.
  let n=0;for(let i=0;i<interior.count;i++)if(same(interior.colors.slice(i*3,i*3+3),globe)&&Math.hypot(interior.positions[i*3]!-x,interior.positions[i*3+2]!-z)<=H.globeRadius+1e-6)n++;
  assert.ok(n>=12,`a globe at ${x.toFixed(1)},${z.toFixed(1)} (${n} vertices)`);}
 assert.ok(seen>=8&&seen<=12,`${seen} lamps in the frame`);
});

test('S5 wave 7: the walls are panelled between the pilasters, windows and openings',()=>{
 const {interior}=bookingHallBatches(0,WAVERLEY_BLOCK_HEIGHT),field=rgb(WAVERLEY_W27_WALLS.wallPanel);let n=0;// re-pinned wave 27 (was WAVERLEY_HALL_PAINT.wallPanel): the hall walls' own lighter paint (station baseline 1abe832f s1 S5 3), same count
 for(let i=0;i<interior.indices.length;i+=3)if(same(interior.colors.slice(interior.indices[i]!*3,interior.indices[i]!*3+3),field))n++;
 // Four walls of three bays: in each, a panel between the windows (the outer ones' frames reach the pilasters) and one either side of
 // the opening; two triangles a panel.
 assert.ok(n>=4*3*3*2,`${n} panel-field triangles`);
});

test('S5 wave 7: the putti are modelled, a darker gilt below and left of every part and a pale one lighting body and head, on a plinth, with fruit at the sag',()=>{
 const H=WAVERLEY_HALL,{interior}=bookingHallBatches(0,WAVERLEY_BLOCK_HEIGHT),[shade,light,gilt]=[WAVERLEY_HALL_PAINT.giltShade,WAVERLEY_HALL_PAINT.giltLight,WAVERLEY_HALL_PAINT.gilt].map(rgb);
 const count=(c:number[])=>{let n=0;for(let i=0;i<interior.indices.length;i+=3){const v=interior.indices[i]!;if(interior.positions[v*3+1]!>H.height&&same(interior.colors.slice(v*3,v*3+3),c))n++;}return n;};
 // Per panel, two putti: four limbs, a body, a head (six triangles), a plinth and (pass 2, w7 hall p1 score: blobs, a V of dots) a
 // five-part ribbon curl shaded (26 triangles); the garland one solid ten-segment swag (20) and five fruit (10), all shaded.
 assert.ok(count(shade!)>=H.drumPanels*(2*26+20+10),`${count(shade!)} shade triangles`);
 assert.ok(count(light!)>=H.drumPanels*2*2*2,`${count(light!)} lit triangles`);
 // Re-pinned in wave 12 (was gilt > shade): the drum's cornice rosettes, gilt over a gilt-shade heart (ten more gilt triangles than
 // shade each), are carved oak now (station baseline 90b121cd, S5 item 3), so the relief's one gilt triangle over each shade one leaves
 // the counts level; every shade triangle still has its gilt.
 assert.ok(count(gilt!)>=count(shade!),'the gilt over its shade');
 assert.ok(H.relief[0]>0&&H.relief[1]>0,'the shade falls left and down');
});


test('S5 wave 7: at night only the globes glow: no other paint in the room reaches the globe test\'s red (waverley-night.ts, 0.75)',()=>{
 // hall1 capture: a pale gilt of 0xe6 lit the putti's bodies up like lamps after dark.
 for(const [k,v]of Object.entries(WAVERLEY_HALL_PAINT))if(k!=='pendant')assert.ok(rgb(v)[0]!<.75,`${k} red ${rgb(v)[0]!.toFixed(3)}`);
 assert.ok(rgb(WAVERLEY_HALL_PAINT.pendant)[0]!>=.75,'the globes do');
});

test('S5 wave 7 pass 3: the globes shade round (smooth normals, radial from each centre) under an iron cap, and glow brightest facing down at night',()=>{
 const H=WAVERLEY_HALL,{interior}=bookingHallBatches(0,WAVERLEY_BLOCK_HEIGHT),globe=rgb(WAVERLEY_HALL_PAINT.pendant),iron=rgb(WAVERLEY_HALL_PAINT.iron);
 const yc=H.height-H.beamDepth-.04-H.lampDrop-H.globeRadius;let n=0,caps=0;
 for(const [x,z]of bookingHallLamps())for(let i=0;i<interior.count;i++){
  const p=[interior.positions[i*3]!-x,interior.positions[i*3+1]!-yc,interior.positions[i*3+2]!-z],d=Math.hypot(...p);
  if(Math.hypot(p[0]!,p[2]!)>H.globeRadius+.02||Math.abs(p[1]!)>H.globeRadius+.1)continue;
  const c=interior.colors.slice(i*3,i*3+3);
  if(same(c,globe)){n++;const q=interior.normals.slice(i*3,i*3+3);assert.ok(d<1e-9||[0,1,2].every(k=>Math.abs(q[k]!-p[k]!/d)<1e-6),'a globe normal points from its centre');}
  else if(same(c,iron)&&p[1]!>H.globeRadius*.7)caps++;
 }
 assert.ok(n>=16*8*12,`${n} globe vertices`);assert.ok(caps>=16*4*3,`${caps} cap vertices`);
 const code=bookingHallRoomNight(0).split('// booking-hall-lamps-begin')[1]!.split('// booking-hall-lamps-end')[0]!;
 const glow=(normal:number[]):number=>{const vars={vStationLampWorld:[0,4,0],vStationLampNormal:normal,diffuseColor:[...globe,1],uStationLampLevel:1,totalEmissiveRadiance:[0,0,0]};
  new Glsl('').run(code,{vars});const e=vars.totalEmissiveRadiance as number[];return .2126*e[0]!+.7152*e[1]!+.0722*e[2]!;};
 assert.ok(glow([0,-1,0])>5*glow([1,0,0]),`down ${glow([0,-1,0]).toFixed(3)}, side ${glow([1,0,0]).toFixed(3)}`);
});

test('S5 wave 7 pass 3: past the dome compartment\'s far beam, the far row of laylights shows as deep as on main (BASE, 0.9 m beams, 9 m bay)',()=>{
 // w7 hall p2 cmp score: the wider bay's far beam hid that row to a thin strip (mean luminance 59.5 -> 38.3 at y 555-600).
 const s=buildWaverleyStation(data,flat);s.platforms.updateMatrixWorld(true);s.roof.updateMatrixWorld(true);
 const meshes:THREE.Object3D[]=[];for(const g of [s.platforms,s.roof])g.traverse(o=>{if(o instanceof THREE.Mesh)meshes.push(o);});
 // Sweep screen rows 520-680 down four columns inside the three far laylights (clear of the middle lamp at x 640), counting those that
 // meet the laylight or its iron just under the glass. Main 8965d8d0 (0.9 m beams, a 9 m bay) counts 132 (MEASURED, .scratch probe);
 // pass 2 (0.9 m beams, an 11 m bay) 68.
 let rows=0;
 for(const sx of [300,580,700,980])for(let sy=520;sy<680;sy++){const dir=new THREE.Vector3(sx/640-1,1-sy/400,.5).unproject(camera).sub(EYE).normalize(),hit=new THREE.Raycaster(EYE,dir).intersectObjects(meshes,false)[0];
  if(hit&&hit.point.y>=base+WAVERLEY_HALL.height+WAVERLEY_HALL.laylightRecess-.05)rows++;}
 assert.ok(rows>=132,`${rows} screen rows of the far laylights (main 132)`);
 s.dispose();
});
