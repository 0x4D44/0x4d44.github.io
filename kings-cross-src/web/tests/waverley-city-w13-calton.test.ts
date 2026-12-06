// Wave 13 city (C4): from wv-calton-hill-d2, the Calton crag's scrub as leaf-clump crowns (not glossy domes), the hill's shoulder and
// crest clothed to the ground (no bare lawn band, no bare stems), and the Calton Road block's lit sandstone and corner turret
// (web/src/waverley-city-ground.ts, waverley-city-monuments.ts, waverley-city.ts).
import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import {buildWaverleyScene} from '../src/waverley-scene.ts';
import {placeTrees,Footprints,crownDepth,CALTON_CREST,CALTON_SHOULDER,CRAG_CROWN,cragCrownLift,type Tree} from '../src/waverley-city-ground.ts';
import {caltonCrag,CALTON_CRAG} from '../src/waverley-city-monuments.ts';
import type {CragClump} from '../src/waverley-city-monuments.ts';
import {CALTON_ROAD_BLOCK,CITY_BANDS} from '../src/waverley-city.ts';
import {Batch} from '../src/materials.ts';
import {unpackWaverleyScene} from '../../core/waverley-data.ts';
import sceneFile from '../src/data/waverley-scene.json' with {type:'json'};

const scene=buildWaverleyScene({lighting:false}),data=unpackWaverleyScene(sceneFile),T=scene.terrain;
test.after(()=>scene.dispose());
const fp=new Footprints([...data.buildings,...data.roofs].map(b=>b.outer)),trees=placeTrees(T,fp);
const inBox=(t:{x:number;z:number},b:readonly number[])=>t.x>=b[0]&&t.x<=b[1]&&t.z>=b[2]&&t.z<=b[3];
const positions=(name:string)=>{const m=scene.group.getObjectByName(name) as THREE.InstancedMesh,M=new THREE.Matrix4(),out:THREE.Vector3[]=[];
 for(let i=0;i<m.count;i++){m.getMatrixAt(i,M);out.push(new THREE.Vector3().setFromMatrixPosition(M));}return {m,out};};

test('W13 C4: the Calton crag\'s clumps are leaf-clump crowns in their own tones, not domes in the scrub mesh',()=>{
 const clumps:CragClump[]=[];caltonCrag(new Batch({colored:true}),T,clumps);assert.ok(clumps.length>40,`${clumps.length} clumps`);
 const dome=scene.group.getObjectByName('waverley-crag-scrub') as THREE.Mesh,P=dome.geometry.getAttribute('position'),[x0,x1,z0,z1]=CALTON_CRAG.box;
 for(let i=0;i<P.count;i++)assert.ok(!(P.getX(i)>x0-40&&P.getX(i)<x1+40&&P.getZ(i)>z0-40&&P.getZ(i)<z1+40),'no dome on the Calton crag');
 const {m,out}=positions('waverley-tree-crowns'),col=new THREE.Color();
 for(const c of clumps){const i=out.findIndex(p=>Math.hypot(p.x-c.x,p.z-c.z)<1e-3);assert.ok(i>=0,'drawn as a crown');
  m.getColorAt(i,col);const k=cragCrownLift(c)*.85; // W15 re-pin (deliberate, same tolerance): a tall crown's tone is held to CRAG_CROWN.tallLum, the lift otherwise as before
 assert.ok(Math.abs(col.r-c.tone[0]*k)<1e-4&&Math.abs(col.g-c.tone[1]*k)<1e-4,'in its own hue');
  // pass 2: no near-black crown (the scorer's three dome blobs were the darkest tones)
  assert.ok(col.g>=CRAG_CROWN.floor*.85-1e-6,`a crown's green ${col.g.toFixed(3)}`);}
 // mixed hues, holly to yellow-green (CALTON_CRAG.clumpTones), not one green
 const hues=new Set(clumps.map(c=>c.tone.join()));assert.ok(hues.size>=5,`${hues.size} tones`);
});

test('W13 C4: the crest wood is foliage to the ground with no bare stems, and reaches d2\'s left edge',()=>{
 const crest=trees.filter(t=>t.kind==='wood'&&!t.hanging&&inBox(t,CALTON_CREST.box));assert.ok(crest.length>=20);
 assert.ok(crest.every(t=>t.full),'every crest tree full');assert.ok(CALTON_CREST.depth>=.48&&CALTON_CREST.depth>crownDepth('wood'));
 assert.ok(crest.some(t=>t.x<400),'the wood reaches x 400 and less (d2\'s left edge, MEASURED 397-433)');
 const {out}=positions('waverley-tree-trunks');
 for(const t of crest)assert.ok(!out.some(p=>Math.hypot(p.x-t.x,p.z-t.z)<1e-3),`no stem under the crest tree at ${t.x.toFixed(0)}, ${t.z.toFixed(0)}`);
});

// the share of d2's lawn band (x 0-240, y 326-345, the shoulder over the crag) whose sight line meets a crown before the ground
test('W13 C4: from the d2 eye the shoulder over the crag is clothed: most of the old bare lawn band is behind foliage',()=>{
 const cam=new THREE.PerspectiveCamera(42.1,1280/800,.1,5000);cam.position.set(122,19,-54);cam.lookAt(520.2,12,-92.3);cam.updateMatrixWorld();cam.updateProjectionMatrix();
 const near=trees.filter(t=>t.x>230&&t.x<330&&t.z>-190&&t.z<-110);
 const depth=(t:Tree)=>(t.full?CALTON_CREST.depth:crownDepth(t.kind))*t.height;
 let hit=0,n=0;
 for(let y=326;y<=345;y+=4)for(let x=0;x<=240;x+=12){
  const d=new THREE.Vector3(x/640-1,1-y/400,.5).unproject(cam).sub(cam.position).normalize();n++;
  for(let s=100;s<260;s+=.5){const q=cam.position.clone().addScaledVector(d,s);if(T.heightAt(q.x,q.z)>q.y)break;
   // the crown's core: 0.8 of its radius and half-depth (the leaf clumps reach past it)
   if(near.some(t=>{const ch=depth(t),cy=t.y+t.height-ch;return ((q.x-t.x)/(.8*t.crown))**2+((q.z-t.z)/(.8*t.crown))**2+((q.y-cy)/(.8*ch))**2<1;})){hit++;break;}}}
 assert.ok(hit/n>=.5,`${hit} of ${n} sight lines meet foliage`);
 assert.ok(trees.filter(t=>inBox(t,CALTON_SHOULDER.box)&&t.full).length>=15,'the shoulder planted');
});

// pass 2 (landing scorer, p1: the row hid the North Bridge arch and the obelisk's plinth in wv-calton-hill-panorama, x 290-420, y 455-490)
test('W13 C4 pass 2: no shoulder tree stands in the panorama eye\'s sight line to the North Bridge arch and the obelisk\'s plinth',()=>{
 const cam=new THREE.PerspectiveCamera(50,1280/800,.1,5000);cam.position.set(365,45.4,-301);cam.lookAt(-300,45,250);cam.updateMatrixWorld();cam.updateProjectionMatrix();
 const placed=trees.filter(t=>t.full&&inBox(t,CALTON_SHOULDER.box)&&!t.hanging);assert.ok(placed.length>=15);
 for(const t of placed){const p=new THREE.Vector3(t.x,t.y+t.height,t.z).project(cam),x=(p.x+1)*640,y=(1-p.y)*400;
  assert.ok(!(x>=290&&x<=420&&y>=455&&y<=490),`a shoulder tree's top at ${x.toFixed(0)}, ${y.toFixed(0)} in the arch's wedge`);}
 // and the hanging wood on the shoulder is full: no bare stem behind the turret
 assert.ok(trees.filter(t=>t.hanging&&inBox(t,CALTON_SHOULDER.box)).every(t=>t.full));
});

test('W13 C4: the Calton Road block is cleaned sandstone with a round turret capped in slate at its corner',()=>{
 const walls=scene.group.getObjectByName('waverley-building-walls') as THREE.Mesh,P=walls.geometry.getAttribute('position'),C=walls.geometry.getAttribute('color'),T0=CALTON_ROAD_BLOCK;
 // lit: its stone at least twice the cleaned band on the city stone (0.68, 0.61, 0.49 before), warm
 // re-pinned W20 (deliberate): city scorer 2 (318381d5) found the walls "pale cream" against R-wv3-d2's dark brownish stone, so the
 // stone is a sooted grey-brown (CALTON_ROAD_BLOCK.stone 1.15, .92, .87): still lifted over the hash's band (at least 1.6 times, was
 // 2) so the face is not the dim 58,56,49 W13 named, and still warm
 // re-pinned W31 (deliberate, same form): both 9f1ab05b city baselines found the block still too pale and yellow against R-wv3-d2's
 // darker grey-brown, so CALTON_ROAD_BLOCK.stone is .83, .79, .78: lifted 1.2 times over the hash's band (was 1.6), still warm
 const cleaned=CITY_BANDS.tones.find(t=>t.name==='cleaned')!.rgb,was=.5*cleaned[0];assert.ok(T0.stone[0]>=1.2*was&&T0.stone[0]>T0.stone[1]&&T0.stone[1]>T0.stone[2]);
 let ring=0,top=-Infinity,lit=0;for(let i=0;i<P.count;i++){const r=Math.hypot(P.getX(i)-T0.at[0],P.getZ(i)-T0.at[1]);if(Math.abs(r-T0.r)<1e-3){ring++;top=Math.max(top,P.getY(i));if(C.getX(i)>.7)lit++;/* re-pinned W31 with the stone above: 1 to .7 (the turret's vertices read about .78 at stone .83) *//* re-pinned W20 with the stone above: 1.5 to 1 (the turret's vertices read 1.081 at stone 1.15; the cleaned band alone 0.68) */}}
 assert.equal(lit,ring,'the turret in the block\'s lit stone');
 assert.ok(ring>=T0.sides*4,`${ring} turret wall vertices`);
 const tops=scene.group.getObjectByName('waverley-building-tops') as THREE.Mesh,Q=tops.geometry.getAttribute('position');let apex=false;
 for(let i=0;i<Q.count;i++)if(Math.hypot(Q.getX(i)-T0.at[0],Q.getZ(i)-T0.at[1])<1e-3&&Math.abs(Q.getY(i)-(top+T0.cap))<1e-3)apex=true;
 assert.ok(apex,'a conical cap over the turret');
});
