// Wave 7 Balmoral (F1, F2, F6 and night): canted bays on the west face to the Mound, the roofline in front of the tower kept under the
// shaft from R-wv2-b's eye, deeper window heads, larger dormers and stacks, a crown whose bell clears the clock stage from Princes Street,
// larger bartizan caps, and the North Bridge turret's night envelope kept off the gable behind it.
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import test,{after} from 'node:test';
import * as THREE from 'three';
import {NIGHT_EXPOSURE} from '../../core/daylight.ts';
import {BALMORAL_COLOURS,BALMORAL_LEVELS,towerFrame} from '../src/waverley-frontage-balmoral.ts';
import {rgb} from '../src/materials.ts';
import {lightWaverleyNight} from '../src/station-weather.ts';
import {buildWaverleyScene} from '../src/waverley-scene.ts';
import {createWaverleyGlow} from '../src/waverley-night.ts';
import {acesFilmic,toSrgb,type V3} from './aces.ts';
import {Glsl} from './glsl.ts';

type Pt=[number,number];
const data=JSON.parse(readFileSync(new URL('../src/data/waverley-frontage.json',import.meta.url),'utf8'));
const built=buildWaverleyScene({lighting:false});
after(()=>built.dispose());
const frontage=built.group.getObjectByName('waverley-frontage')!.userData.frontage,P=frontage.P as number;
const L=BALMORAL_LEVELS,T=L.tower,{centre,along,back,half}=towerFrame(data.balmoral.ring.map((p:number[])=>[p[0],p[1]] as Pt));
type V={x:number;y:number;z:number;c:number[]};
const verts=(name:string):V[]=>{const m=built.group.getObjectByName(name) as THREE.Mesh,p=m.geometry.getAttribute('position'),c=m.geometry.getAttribute('color'),out:V[]=[];const v=new THREE.Vector3();
 for(let i=0;i<p.count;i++){v.fromBufferAttribute(p,i).applyMatrix4(m.matrixWorld);out.push({x:v.x,y:v.y,z:v.z,c:c?[c.getX(i),c.getY(i),c.getZ(i)]:[1,1,1]});}return out;};
const paint=verts('waverley-frontage-structure');
const is=(q:V,hex:number)=>{const c=rgb(hex);return q.c.every((v,i)=>Math.abs(v-c[i]!)<1e-3);};

test('wave 7 F1: the west face to the Mound carries canted bays, 1.2 m proud on splays, rising into their gables',()=>{
 const west=(frontage.hotel.bayGables as {x:number;z:number;canted:boolean}[]).filter(b=>b.canted);
 // the west face: the body outline's 54.7 m edge from (37.2,-69.8) to (22.3,-122.4)
 assert.ok(west.length>=3&&west.every(b=>b.x<40&&b.z>-123&&b.z<-69),`${west.length} canted bays on the west face`);
 const facade=verts('waverley-balmoral-facade');
 for(const b of west){
  // the front face 1.2 m out from the wall along the west normal (-0.96, 0.27), and a splay vertex back on the wall line 4.2 m along
  const n=[-.962,.272],front=facade.filter(q=>Math.hypot(q.x-(b.x+n[0]!*1.2),q.z-(b.z+n[1]!*1.2))<3.1);
  assert.ok(front.length>=4,`a front face 1.2 m proud of the bay at ${b.x.toFixed(1)},${b.z.toFixed(1)}`);
 }
});

test('wave 7 F2: from the frozen Mound camera the tower\'s shaft clears the roofline in front of it by 0.36 of the clock stage',()=>{
 // tools/tests/frozen-waverley-cameras.json wv-waverley-bridge-mound, solved from R-wv2-b
 const cam=new THREE.PerspectiveCamera(15.34,1280/800,.1,5000);cam.position.set(-296.39,8.62,122.87);cam.lookAt(-206.41,10.43,79.26);cam.updateMatrixWorld();
 const sy=(x:number,y:number,z:number)=>{const v=new THREE.Vector3(x,y,z).project(cam);return [(v.x+1)*640,(1-v.y)*400] as const;};
 const corners=[[-1,-1],[1,-1],[1,1],[-1,1]].map(([s,t])=>[centre[0]+along[0]*s!*half[0]+back[0]*t!*half[1],centre[1]+along[2]*s!*half[0]+back[2]*t!*half[1]] as Pt);
 const cols=corners.map(([x,z])=>sy(x,P+T.shaft,z));
 const x0=Math.min(...cols.map(c=>c[0])),x1=Math.max(...cols.map(c=>c[0])),corbel=sy(centre[0],P+T.corbel,centre[1])[1],stage=sy(centre[0],P+T.stage,centre[1])[1];
 const inCol=paint.filter(q=>q.y>P+L.cornice&&Math.hypot(q.x-centre[0],q.z-centre[1])>11).map(q=>sy(q.x,q.y,q.z)).filter(([x])=>x>=x0&&x<=x1);
 const top=Math.min(...inCol.map(([,y])=>y));
 // the frontage baseline: about 0.4 (MEASURED 0.32 at 8965d8d0); R-wv2-b about 0.6
 // Re-pinned (wave 55, F2, the owner's ruling of 2026-12-29: keep the 58 m, lower the clock stage, enlarge the crown; R-wv2-b): the roofline stays where it was under the lowered corbel table; R-wv2-b MEASURED again, 38 px of shaft under an 82 px stage, 0.46. At least 0.36 (was 0.55)
 assert.ok(top-corbel>=.36*(corbel-stage),`the roofline at y ${top.toFixed(0)}, the corbel table at ${corbel.toFixed(0)}, the stage top at ${stage.toFixed(0)}`);
});

test('wave 7 F1: the window heads stand on entablature shelves; the dormers are large and the stacks massive',()=>{
 const dress=BALMORAL_COLOURS.cornice;
 // a shelf under each first-floor pediment: a box 0.16 m tall from P+11.85, 12 vertices a box
 // Re-pinned (wave 13 pass 2b, F1: the heads and shelves in the walling's sandstone, BALMORAL_COLOURS.stone, so they stop reading as pale
 // awnings and cubes from the east end; same count)
 assert.ok(paint.filter(q=>is(q,BALMORAL_COLOURS.stone)&&Math.abs(q.y-(P+11.85))<1e-3).length/12>=20,'shelves under the first-floor pediments');
 // the dormers' windows 2 m tall: their glass top at P + cornice + 0.6 + 2.45
 assert.ok(paint.filter(q=>is(q,BALMORAL_COLOURS.pane)&&Math.abs(q.y-(P+L.cornice+3.05))<1e-3).length>=8*10,'2 m dormer windows');
 // the cans spread 2.1 m on each stack (were 1.7)
 const cans=paint.filter(q=>is(q,0x7a6a5c)&&q.y>P+L.mansard);
 const span=Math.max(...cans.map(a=>Math.max(...cans.filter(b=>Math.hypot(a.x-b.x,a.z-b.z)<3).map(b=>Math.hypot(a.x-b.x,a.z-b.z)))));
 assert.ok(span>=2.3,`cans span ${span.toFixed(2)} m on a stack`);
});

test('wave 7 F2: from the frozen wv-balmoral-east-end eye the bell\'s shoulder stands half a metre over the clock stage\'s edge',()=>{
 const eye=[70,17.86,-185],dC=Math.hypot(centre[0]-eye[0]!,centre[1]-eye[2]!);
 const faces:[number[],number][]=[[[-back[0],-back[2]],half[1]],[[back[0],back[2]],half[1]],[[-along[0],-along[2]],half[0]],[[along[0],along[2]],half[0]]];
 const [n,dist]=faces.sort((p,q)=>((q[0][0]!*(eye[0]!-centre[0])+q[0][1]!*(eye[2]!-centre[1])))-((p[0][0]!*(eye[0]!-centre[0])+p[0][1]!*(eye[2]!-centre[1]))))[0]!;
 // the shoulder's silhouette stands beside the axis; the stage edge under it is the clock gable's foot, P+stage+0.3 (balmoralTower)
 // wave 23 (owner ruling 2026-12-02 20:11): the crown's vertices within 5.5 m of the axis (was 4 m), so the broad dome's 5 m shoulder
 // counts; the clock hands stand on the faces, 5.6 m or more out
 const spire=verts('waverley-balmoral-spire-and-hands').filter(q=>Math.hypot(q.x-centre[0],q.z-centre[1])<5.5);
 const shoulder=Math.max(...spire.filter(q=>q.y>=P+T.cornice&&q.y<=P+T.cornice+1).map(q=>Math.hypot(q.x-centre[0],q.z-centre[1])));
 const edge=[centre[0]+n[0]!*dist,centre[1]+n[1]!*dist],dE=Math.hypot(edge[0]!-eye[0]!,edge[1]!-eye[2]!);
 const over=eye[1]!+(P+T.stage+.3-eye[1]!)*dC/dE,shoulderY=P+T.cornice+.1*(T.dome-T.cornice);
 // Re-pinned (wave 23, F2, the owner's ruling of 2026-12-02 20:11: the crown rebuilt broad as R-wv2-b shows it, a balustraded platform, a broad lead ogee dome about 55-60% of the stage's width, a lantern and finial, domed turret caps and Dutch-gabled clock heads; this test may be re-pinned deliberately to the new crown): the broad dome's foot stands behind the stage edge from this close eye; the line over the edge meets the axis in the dome's
 // lower half (so its upper half shows over the stage), and the shoulder is at least 4.4 m. Was the shoulder 0.5 m over that line
 // Re-pinned (Waverley wave 24 crown2, F2, deliberately under the lead ruling of 2026-12-03 03:15, itself under the owner's broad-crown ruling of 2026-12-02 20:11: the clock-gable rise 1.0 m or more, R-wv2-b's heads about P+48.4, ASSUMED; the dome's width measured as 55-60% of the 12.8 m stage face; same tolerances otherwise): the shoulder at least 3.5 m (was 4.4 m)
 // Re-pinned (wave 55, F2, the owner's ruling of 2026-12-29: keep the 58 m, lower the clock stage, enlarge the crown; R-wv2-b): the line meets the axis under the lantern's floor, so the whole open lantern shows over the stage (was the dome's mid-height)
 assert.ok(shoulder>=3.5&&over<=P+T.dome,`the line over the stage edge meets the axis at P+${(over-P).toFixed(2)}, the ${shoulder.toFixed(2)} m shoulder at P+${(shoulderY-P).toFixed(2)}`);
});

test('wave 7 F2: the bartizans carry small domed caps swelling past their drums',()=>{
 for(const [s,t] of [[-1,-1],[1,-1],[1,1],[-1,1]]){
  const ax=[centre[0]+along[0]*s!*(half[0]-.3)+back[0]*t!*(half[1]-.3),centre[1]+along[2]*s!*(half[0]-.3)+back[2]*t!*(half[1]-.3)];
  const cap=paint.filter(q=>is(q,BALMORAL_COLOURS.stone)&&Math.hypot(q.x-ax[0]!,q.z-ax[1]!)<1.2&&q.y>=P+T.turret-1e-3);
  const bulb=Math.max(...cap.map(q=>Math.hypot(q.x-ax[0]!,q.z-ax[1]!))),tall=Math.max(...cap.map(q=>q.y))-(P+T.turret);
 // Re-pinned (wave 55, F2, the owner's ruling of 2026-12-29: keep the 58 m, lower the clock stage, enlarge the crown; R-wv2-b): small stone caps, about the clock heads' height, for the lead onions; 0.98 m out and 1.7-2 m tall (was 1.1 m, 2.2 m)
  assert.ok(bulb>=.95&&bulb<=1.05&&tall>=1.7&&tall<=2,`a cap ${bulb.toFixed(2)} m out and ${tall.toFixed(2)} m tall with its point`);
 }
});

const display=(c:number[])=>toSrgb(acesFilmic(c as unknown as V3,NIGHT_EXPOSURE)).map(v=>v*255);
const luma=([r,g,b]:readonly number[])=>.2126*r!+.7152*g!+.0722*b!;
function source(name:string){const m=(built.group.getObjectByName(name) as THREE.Mesh).material as THREE.Material;
 const s={vertexShader:THREE.ShaderLib.lambert.vertexShader,fragmentShader:THREE.ShaderLib.lambert.fragmentShader,uniforms:{}};m.onBeforeCompile(s as never,undefined as never);return s.fragmentShader;}
const block=(s:string,tag:string)=>s.split(`// ${tag}-begin`)[1]!.split(`// ${tag}-end`)[0]!;

test('wave 7 night: the gable 3.2 m from the North Bridge corner turret is lit as the other gables, not in the turret\'s bright envelope',()=>{
 const undo=lightWaverleyNight(built.group,.60),glow=createWaverleyGlow(built.group);glow.setLevel(1);
 try{
  const run=new Glsl('').snippet(block(source('waverley-frontage-structure'),'balmoral-trim'));
  const ne=frontage.hotel.corners.ne as number[],stone=rgb(BALMORAL_COLOURS.stone);
  const at=(x:number,z:number)=>{const vars:Record<string,any>={vStationLampWorld:[x,P+29,z],vStationLampNormal:[.96,0,-.27],diffuseColor:[...stone,1],vColor:[...stone],
   vBalmoralTrimUv:[0,0],uStationLampLevel:1,totalEmissiveRadiance:[0,0,0]};run({vars});return luma(display((vars.totalEmissiveRadiance as number[]).map((c,i)=>c+stone[i]!*.025)));};
  // a gable face 3.2 m south of the turret's axis along the North Bridge front, and one well clear of it (as wave 6's night test)
  const near=at(ne[0]!+.87,ne[1]!+3.08),far=at(84,-106.7);
  assert.ok(near<=1.1*far,`the gable by the turret ${near.toFixed(0)}, clear of it ${far.toFixed(0)}`);
 }finally{glow.setLevel(0);glow.dispose();undo();}
});
