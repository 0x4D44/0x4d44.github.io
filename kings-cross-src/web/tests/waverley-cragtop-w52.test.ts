// Waverley wave 52, Castle crag top broken (C6, C1): rock outcrops of their own heights stand out from the wall foot in the crag's batch,
// so the crag's top line under the walls steps up and down in the castle view (web/src/waverley-cragtop-w52.ts). No draw.
import test,{after} from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import {buildWaverleyScene} from '../src/waverley-scene.ts';
import {CRAG_TOP_W52,CRAG_TOP_MARK,cragTopRings,cragBlockW52} from '../src/waverley-cragtop-w52.ts';

const scene=buildWaverleyScene({lighting:false});
after(()=>scene.dispose());
const mesh=(n:string)=>scene.group.getObjectByName(n) as THREE.Mesh;

test('W52 C6: the outcrops vary in height and width, no two neighbours alike, inside the 1500-triangle allocation',()=>{
 const O=CRAG_TOP_W52.outcrops,C=CRAG_TOP_W52;
 assert.ok(O.length>=10,`${O.length} outcrops`);
 for(let i=1;i<O.length;i++)assert.ok(Math.abs(O[i].h-O[i-1].h)>=2,`neighbours ${O[i-1].sx} and ${O[i].sx} differ in height by 2 m or more`);
 const hs=O.map(o=>o.h);assert.ok(Math.min(...hs)<=2.5&&Math.max(...hs)>=8,'some barely over the crag top, some well up the wall');
 const tris=O.length*((3-1)*(C.seg-1)*2+(C.seg-2))+C.blocks.length*(4*2+3);assert.ok(tris<=1500,`${tris} triangles`);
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
 // within 2 px of y 413 (the even line both baselines name); each column sits on a tall outcrop (CRAG_TOP_W52 sx 722, 822, 1070)
 // pass 2: and at x 1070, where the right-hand run was level (x 870-1000, 1060-1150: the landing scorer on cbc2ba0a2); (pass 3: x 1000
 // left out, its outcrop now a low knob under the parapet, the landing scorer on e18b3f89c)
 const base:[number,number][]=[[720,412],[820,414],[1070,414]];
 for(const [x,y] of base){const t=top(x);assert.ok(t<=y-8,`x ${x}: the crag's top at y ${t}, BASE ${y}`);}
});

test('W52 pass 2 C6: the face\'s blocks stand proud at their own depths and crowns, and the shoulder steps down to the right',()=>{
 // W54 re-pin (15 to 14, same form): the blocks over BASE's moss mass and the two panel blocks (screen x 780-1000) dropped, W53 pass-3
 // landing scorer on b08836336 (waverley-cragscrub-w54.test.ts pins that gap)
 const B=CRAG_TOP_W52.blocks;assert.ok(B.length>=14,`${B.length} blocks`);
 const ds=B.map(b=>b.d),tops=B.map(b=>b.top);
 assert.ok(Math.max(...ds)-Math.min(...ds)>=3,'depths differ by 3 m or more');
 assert.ok(Math.max(...tops)-Math.min(...tops)>=8,'crowns differ by 8 m or more');
 for(let i=1;i<B.length;i++)assert.ok(Math.abs(B[i].d-B[i-1].d)>=.5||Math.abs(B[i].top-B[i-1].top)>=3,`neighbours ${B[i-1].sx} and ${B[i].sx} differ`);
 // the shoulder (x >= 1000): each block's crown lower than the one to its left, and each crown falling to the right
 const sh=B.filter(b=>b.sx>=1000);assert.ok(sh.length>=4);
 for(let i=1;i<sh.length;i++)assert.ok(sh[i].top<sh[i-1].top,`shoulder at ${sh[i].sx}`);
 // a block on a face falling to -z: its front d m proud (toward -z), its back in the face
 const ground={heightAt:(_x:number,z:number)=>100+2*z},k=cragBlockW52({at:[0,0],top:110,w:8,d:4,slope:.3},ground);
 assert.ok(Math.min(...k.plan.map(p=>p[1]))<=-4,'the prow stands proud');assert.ok(Math.max(...k.plan.map(p=>p[1]))<=CRAG_TOP_W52.blockBack+1e-6);
 assert.ok(k.top[0]!<k.top[4]!,'the crown falls to the screen\'s right (world -x: plan[0], at -x along this face)');
 assert.ok(cragBlockW52({at:[0,0],top:10,w:8,d:4,slope:0},{heightAt:()=>0}).foot.every(f=>f>=CRAG_TOP_W52.floor),'no foot under the floor');
 for(let i=0;i<5;i++)assert.ok(k.top[i]!>k.foot[i]!,'standing');
});

test('W52 pass 3 C6: the outcrops and blocks carry their marks (no ledge cushions; on the right no w50 jointing), the rest of the rock none',()=>{
 const g=mesh('waverley-castle-crag').geometry,A=g.getAttribute('cragTopMark'),C=CRAG_TOP_W52;
 assert.ok(A&&A.count===g.getAttribute('position').count,'a mark per crag vertex');
 let plain=0,relief=0,other=0;for(let i=0;i<A.count;i++){const v=A.getX(i);if(v===CRAG_TOP_MARK.plain)plain++;else if(v===CRAG_TOP_MARK.relief)relief++;else if(v!==0)other++;}
 assert.equal(other,0);
 // every outcrop vertex (2 bands of 8 quads and a crown of seg) and every block vertex (4 quads and a 5-point crown) marked, none else
 const perO=2*(C.seg-1)*4+C.seg,perB=4*4+5,right=(sx:number)=>sx>=C.right;
 assert.equal(plain+relief,C.outcrops.length*perO+C.blocks.length*perB,'all W52 vertices marked');
 assert.equal(relief,C.outcrops.filter(o=>right(o.sx)).length*perO+C.blocks.filter(b=>right(b.sx)).length*perB,'the right-hand ones without jointing');
 const ground=mesh('waverley-ground-cover').geometry.getAttribute('cragTopMark');assert.ok(ground,'the ground\'s rock carries zeros');
 for(let i=0;i<ground.count;i+=97)assert.equal(ground.getX(i),0);
 const sh={vertexShader:THREE.ShaderLib.lambert.vertexShader,fragmentShader:THREE.ShaderLib.lambert.fragmentShader,uniforms:{} as Record<string,THREE.IUniform>};
 (mesh('waverley-castle-crag').material as THREE.Material).onBeforeCompile(sh as never,undefined as never);
 assert.match(sh.vertexShader,/vCragTopMark = cragTopMark;/);
 assert.match(sh.fragmentShader,/cragBreakCushionW51\( w, k \* step\( vCragTopMark, 0\.5 \)/,'no cushions on marked rock');
 assert.match(sh.fragmentShader,/\* step\( vCragTopMark, 1\.5 \);/,'no jointing on the right-hand marked rock');
});

test('W52 pass 3 C6: the x 1000 outcrop a low rounded knob, not a spire; the crowns and block sides turned up for scrub',()=>{
 const o=CRAG_TOP_W52.outcrops.find(q=>q.sx===1000)!;assert.ok(o.knob&&o.h<=5,'low knob');
 const ground={heightAt:()=>0},R=cragTopRings(o,ground),top=R[2]!.map(p=>p[1]),span=(a:number[])=>Math.max(...a)-Math.min(...a);
 assert.ok(span(top)<=.2*o.h,`a rounded crown: its points within ${span(top).toFixed(2)} m`);
 assert.ok(CRAG_TOP_W52.upper>=.45&&CRAG_TOP_W52.upper<=.6,'faces under 60 degrees take the scrub, not lying flat');
});
