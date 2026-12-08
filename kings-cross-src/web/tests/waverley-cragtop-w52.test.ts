// Waverley wave 52, Castle crag top broken (C6, C1): rock outcrops of their own heights stand out from the wall foot in the crag's batch,
// so the crag's top line under the walls steps up and down in the castle view (web/src/waverley-cragtop-w52.ts). No draw.
import test,{after} from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import {buildWaverleyScene} from '../src/waverley-scene.ts';
import {CRAG_TOP_W52,cragTopRings} from '../src/waverley-cragtop-w52.ts';

const scene=buildWaverleyScene({lighting:false});
after(()=>scene.dispose());
const mesh=(n:string)=>scene.group.getObjectByName(n) as THREE.Mesh;

test('W52 C6: the outcrops vary in height and width, no two neighbours alike, inside the 1500-triangle allocation',()=>{
 const O=CRAG_TOP_W52.outcrops,C=CRAG_TOP_W52;
 assert.ok(O.length>=10,`${O.length} outcrops`);
 for(let i=1;i<O.length;i++)assert.ok(Math.abs(O[i].h-O[i-1].h)>=2,`neighbours ${O[i-1].sx} and ${O[i].sx} differ in height by 2 m or more`);
 const hs=O.map(o=>o.h);assert.ok(Math.min(...hs)<=2.5&&Math.max(...hs)>=8,'some barely over the crag top, some well up the wall');
 const tris=O.length*((3-1)*(C.seg-1)*2+(C.seg-2));assert.ok(tris<=1500,`${tris} triangles`);
});

test('W52 C6: each outcrop\'s footprint stays in front of the wall: no point more than `back` m behind its anchor',()=>{
 const ground={heightAt:(_x:number,z:number)=>100+2*z}; // a face falling to -z: outward is -z
 const R=cragTopRings({at:[0,0],h:6,w:6,d:4},ground);
 assert.equal(R.length,3);
 for(const ring of R)for(const p of ring)assert.ok(p[2]<=CRAG_TOP_W52.back+1e-6,`z ${p[2].toFixed(2)}`);
 assert.ok(Math.max(...R[2].map(p=>p[1]))>100+3,'the crown rises over the ground at the anchor');
});

test('W52 C6/C1: in the castle view the crag\'s top rises at the tall outcrops, well over its BASE line there',()=>{
 const cam=new THREE.PerspectiveCamera(45,1280/800,.5,20000);cam.position.set(-600,12.4,30);cam.lookAt(-595,80,372);cam.updateProjectionMatrix();cam.updateMatrixWorld();
 scene.group.updateMatrixWorld(true);
 const rc=new THREE.Raycaster(),of=['waverley-castle-crag','waverley-city-monuments','waverley-ground-cover'].map(mesh);
 // the first screen row (down the column) where the ray meets the crag
 const top=(x:number)=>{for(let y=340;y<=480;y++){rc.setFromCamera(new THREE.Vector2(x/640-1,1-y/400),cam);if(rc.intersectObjects(of,false)[0]?.object.name==='waverley-castle-crag')return y;}return 480;};
 // MEASURED on main 18d8ca11 (Node raycast, the same scan at 2 px rows): the crag's top under the long curtain at these columns, all
 // within 2 px of y 413 (the even line both baselines name); each column sits on a tall outcrop (CRAG_TOP_W52 sx 722, 822, 1038)
 const base:[number,number][]=[[720,412],[820,414],[1040,412]];
 for(const [x,y] of base){const t=top(x);assert.ok(t<=y-8,`x ${x}: the crag's top at y ${t}, BASE ${y}`);}
});
