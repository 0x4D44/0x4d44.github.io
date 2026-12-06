// Wave 14 city (C3, C4, C6): Castle Rock's foot screened by a hanging belt of trees and shrub banks from Princes Street, the castle
// side's massed crowns in mixed forms, bushes over the Calton crag's lip, and Arthur's Seat's and the far hills' cover with soft edges
// (web/src/waverley-city-ground.ts, waverley-backdrop.ts).
import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import {buildWaverleyScene} from '../src/waverley-scene.ts';
import {placeTrees,Footprints,crownDepth,CALTON_CREST,ROCK_FOOT,CALTON_LIP,type Tree} from '../src/waverley-city-ground.ts';
import {BACKDROP_BREAKUP,gorseShare,isGorse} from '../src/waverley-backdrop.ts';
import {unpackWaverleyScene} from '../../core/waverley-data.ts';
import sceneFile from '../src/data/waverley-scene.json' with {type:'json'};

const scene=buildWaverleyScene({lighting:false}),data=unpackWaverleyScene(sceneFile),T=scene.terrain;
test.after(()=>scene.dispose());
const trees=placeTrees(T,new Footprints([...data.buildings,...data.roofs].map(b=>b.outer)));
const inBox=(t:{x:number;z:number},b:readonly number[])=>t.x>=b[0]&&t.x<=b[1]&&t.z>=b[2]&&t.z<=b[3];
const depth=(t:Tree)=>(t.full?CALTON_CREST.depth:crownDepth(t.kind))*t.height;
/** The share of sight lines through the frame box [x0, x1, y0, y1] (step px) from a frozen eye that meet a crown's core before the ground. */
function screened(eye:{pos:readonly number[];target:readonly number[];fov:number},box:readonly number[],step:number,near:Tree[],reach:[number,number]):number{
 const cam=new THREE.PerspectiveCamera(eye.fov,1280/800,.1,5000);cam.position.set(eye.pos[0],eye.pos[1],eye.pos[2]);cam.lookAt(eye.target[0],eye.target[1],eye.target[2]);cam.updateMatrixWorld();cam.updateProjectionMatrix();
 let hit=0,n=0;
 for(let y=box[2];y<=box[3];y+=step)for(let x=box[0];x<=box[1];x+=step){
  const d=new THREE.Vector3(x/640-1,1-y/400,.5).unproject(cam).sub(cam.position).normalize();
  let ground=false;const meets=(q:THREE.Vector3)=>near.some(t=>{const ch=depth(t),cy=t.y+t.height-ch;return ((q.x-t.x)/(.8*t.crown))**2+((q.z-t.z)/(.8*t.crown))**2+((q.y-cy)/(.8*ch))**2<1;});
  let met=false;for(let s=reach[0];s<reach[1];s+=.5){const q=cam.position.clone().addScaledVector(d,s);if(T.heightAt(q.x,q.z)>q.y){ground=true;break;}if(meets(q)){met=true;break;}}
  if(!ground&&!met)continue; // sky or the crag's own geometry: not the slope
  n++;if(met)hit++;}
 return hit/n;
}
const CASTLE_EYE={pos:[-600,12.4,30],target:[-595,80,372],fov:45} as const;

test('W14 C3: the rock-foot belt screens the lower slope of Castle Rock from Princes Street (R-wv3-a), the crag above left bare',()=>{
 const belt=trees.filter(t=>t.hung&&t.x<0);
 assert.ok(belt.every(t=>t.full&&inBox(t,[ROCK_FOOT.box[0]-8,ROCK_FOOT.box[1]+8,ROCK_FOOT.box[2]-8,ROCK_FOOT.box[3]+8])),'full, at its box');
 assert.ok(belt.length>=250,`${belt.length} belt trees and shrubs`);
 for(const t of belt){assert.ok(t.y<=ROCK_FOOT.top+1e-6,'planted on the lower slope');assert.ok(t.kind==='scrub'||t.y+t.height<=Math.max(ROCK_FOOT.cap,t.y+ROCK_FOOT.size[0])+1e-6,'its top under the bare crag');}
 assert.ok(belt.some(t=>t.kind==='scrub')&&belt.some(t=>t.kind==='wood'),'trees and shrub banks');
 // the scorers' band, wv-castle-from-princes-st x 560-1000, y 480-620: most sight lines that reach the slope meet foliage first
 const near=trees.filter(t=>t.x>-780&&t.x<-500&&t.z>150&&t.z<360);
 const share=screened(CASTLE_EYE,[560,1000,480,620],20,near,[150,400]);
 assert.ok(share>=.65,`${(share*100).toFixed(0)}% of the rock-foot band screened`); // MEASURED: 0.73 with the belt, 0.39 without it
 // the crag's upper slope (y 420-450 in the frame) stays mostly rock
 const top=screened(CASTLE_EYE,[600,960,420,445],20,near,[150,400]);assert.ok(top<=.5,`${(top*100).toFixed(0)}% of the upper crag hidden`);
});

test('W14 C3: the castle side\'s massed crowns come in broad, round and tall forms, none a massed conifer',()=>{
 // re-pinned W31 (deliberate): the belt's park trees (BELT_CANOPY) are drawn with the garden crowns, so both draws are read, and the
 // floor is every belt crown drawn (153 on 9f1ab05b; MEASURED, Node: 65 once gathered into park trees, which are round or broad)
 const M=new THREE.Matrix4(),p=new THREE.Vector3(),q=new THREE.Quaternion(),s=new THREE.Vector3();
 const belt=trees.filter(t=>t.hung&&t.x<0&&t.kind==='wood');let flat=0,tall=0,n=0;
 for(const m of ['waverley-tree-crowns','waverley-garden-crowns'].map(k=>scene.group.getObjectByName(k) as THREE.InstancedMesh))for(let i=0;i<m.count;i++){m.getMatrixAt(i,M);M.decompose(p,q,s);const t=belt.find(b=>Math.hypot(b.x-p.x,b.z-p.z)<1e-3);if(!t)continue;n++;
  assert.ok(s.x>0,'not mirrored (a conifer)');const aspect=s.y/Math.max(s.x,s.z);/* a round crown is at least 0.85 (crownShape), a broad one from 0.62 */if(aspect<.82)flat++;if(aspect>1.5)tall++;}
 assert.ok(n>=belt.length&&n>=50,`${n} belt crowns drawn`);assert.ok(flat>=.1*n,`${flat} of ${n} broad flat crowns`);assert.ok(tall>=.05*n,`${tall} of ${n} tall crowns`);
});

test('W14 C4: bushes hang over the Calton crag\'s lip, where wv-calton-hill-d2 showed tan earth (x 150-235, y 320-360)',()=>{
 const lip=trees.filter(t=>t.hung&&inBox(t,CALTON_LIP.box)&&t.kind==='scrub');
 assert.ok(lip.length>=20,`${lip.length} lip bushes`);
 const share=screened({pos:[122,19,-54],target:[520.2,12,-92.3],fov:42.1},[155,235,325,355],8,trees.filter(t=>t.x>230&&t.x<330&&t.z>-190&&t.z<-110),[100,260]);
 assert.ok(share>=.45,`${(share*100).toFixed(0)}% of the tan patch behind foliage`); // MEASURED: 0.50 with the lip bushes, 0.27 without; the lip's scrub paint (browser only) does the rest
});

test('W14 C6: Arthur\'s Seat\'s gorse and the far hills\' patches ramp softly (no one-pixel decal edge)',()=>{
 const B=BACKDROP_BREAKUP;assert.ok(B.soft>=.15,'the masks ramp over a wide share of their noise');
 const mesh=scene.parts.terrain.getObjectByName('waverley-backdrop-ground') as THREE.Mesh,m=mesh.material as THREE.Material;
 const {vertexShader,fragmentShader}=THREE.ShaderLib.lambert!,sh={vertexShader,fragmentShader,uniforms:{}};m.onBeforeCompile(sh as never,undefined as never);
 assert.doesNotMatch(sh.fragmentShader,/\+ 0\.06, bkBush/,'the bush mask no longer steps over 0.06');assert.ok(sh.fragmentShader.includes(`* ${B.bushMix.toFixed(3)} )`));
 // the gorse share is continuous: along a line across the park, partial values between the patches, and isGorse its half-way mark
 let partial=0,n=0;for(let x=1200;x<2400;x+=4){const w=gorseShare(x,600,60);n++;if(w>.05&&w<.95)partial++;assert.equal(isGorse(x,600,60),w>=.5);}
 assert.ok(partial>=.08*n,`${partial} of ${n} samples part gorse`);
 // the vertex colours between grass and gorse: some park vertices neither
 const C=mesh.geometry.getAttribute('color');let mid=0;for(let i=0;i<Math.min(C.count,60000);i++){const r=C.getX(i),g=C.getY(i);if(r/g>.8&&r/g<1.15)mid++;}
 assert.ok(mid>200,`${mid} vertices between grass and gorse`);
});

test('W14 pass 2: no belt crown on the near-vertical crag under the wall foot; a dark shrub bank along the lawn edge; the lip no bead row',()=>{
 const belt=trees.filter(t=>t.hung&&t.x<0);
 // the scorer's footless crowns (castle view x 880-1100, y < 440): none whose top projects there
 const cam=new THREE.PerspectiveCamera(45,1280/800,.1,5000);cam.position.set(-600,12.4,30);cam.lookAt(-595,80,372);cam.updateMatrixWorld();cam.updateProjectionMatrix();
 const high=belt.filter(t=>{const p=new THREE.Vector3(t.x,t.y+t.height,t.z).project(cam),x=(p.x+1)*640,y=(1-p.y)*400;return x>=880&&x<=1100&&y<440;});
 assert.equal(high.length,0,`${high.length} crowns under the wall foot`); // 8 before pass 2 (MEASURED)
 const bank=belt.filter(t=>t.kind==='scrub'&&t.tone===ROCK_FOOT.bank.tone);assert.ok(bank.length>=60,`${bank.length} shrubs in the bank`);
 // pass 3: a shrub's foot sunk to the lowest ground within 0.8 of its radius (so up to a few metres under its planted ground)
 assert.ok(bank.every(t=>t.y>=ROCK_FOOT.bank.from-4&&t.y<=ROCK_FOOT.bank.to+1e-6&&t.height>=2.2-1e-6),'on the belt\'s lowest ground, rhododendron or gorse high');
 // pass 3 (landing scorer: specks and trunkless clumps floating off the slope): every hung crown's foot at or under the ground beneath it
 assert.ok(belt.every(t=>t.y<=T.heightAt(t.x,t.z)+1e-6),'no belt crown hung above the ground under it');
 // the lip: not one size in a row, and gaps between (the bead row)
 const lip=trees.filter(t=>t.hung&&inBox(t,CALTON_LIP.box)),h=lip.map(t=>t.height);
 assert.ok(lip.length>=40,`${lip.length} lip bushes`);assert.ok(Math.max(...h)-Math.min(...h)>=1,'mixed sizes');assert.ok(CALTON_LIP.gaps>0&&CALTON_LIP.step<3);
});
