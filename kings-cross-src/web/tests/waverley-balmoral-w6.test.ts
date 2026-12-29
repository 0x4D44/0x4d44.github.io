// Wave 6 Balmoral (F2, F1, F6 and night): the attic lowered so the tower rises a windowed stage clear of it from the Mound, bartizans
// under the corner caps, bays on the North Bridge front, framed main-storey windows, and the floodlight graded up from the street.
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
const frontage=built.group.getObjectByName('waverley-frontage')!.userData.frontage,P=frontage.P as number;
const T=BALMORAL_LEVELS.tower,{centre,along,back,half}=towerFrame(data.balmoral.ring.map((p:number[])=>[p[0],p[1]] as Pt));
type V={x:number;y:number;z:number;c:number[]};
const verts=(name:string):V[]=>{const m=built.group.getObjectByName(name) as THREE.Mesh,p=m.geometry.getAttribute('position'),c=m.geometry.getAttribute('color'),out:V[]=[];const v=new THREE.Vector3();
 for(let i=0;i<p.count;i++){v.fromBufferAttribute(p,i).applyMatrix4(m.matrixWorld);out.push({x:v.x,y:v.y,z:v.z,c:c?[c.getX(i),c.getY(i),c.getZ(i)]:[1,1,1]});}return out;};
const paint=verts('waverley-frontage-structure');
const is=(q:V,hex:number)=>{const c=rgb(hex);return q.c.every((v,i)=>Math.abs(v-c[i]!)<1e-3);};
const luma=([r,g,b]:readonly number[])=>.2126*r!+.7152*g!+.0722*b!;

test('wave 6 F2: from the frozen Mound camera the body roofline stands a clear stage under the tower\'s corbel table',()=>{
 // tools/tests/frozen-waverley-cameras.json wv-waverley-bridge-mound, solved from R-wv2-b
 const cam=new THREE.PerspectiveCamera(15.34,1280/800,.1,5000);cam.position.set(-296.39,8.62,122.87);cam.lookAt(-206.41,10.43,79.26);cam.updateMatrixWorld();
 const sy=(x:number,y:number,z:number)=>{const v=new THREE.Vector3(x,y,z).project(cam);return [(v.x+1)*640,(1-v.y)*400] as const;};
 // the tower's screen column, and the foot of its corbel table (P+T.shaft) on its axis
 const corners=[[-1,-1],[1,-1],[1,1],[-1,1]].map(([s,t])=>[centre[0]+along[0]*s!*half[0]+back[0]*t!*half[1],centre[1]+along[2]*s!*half[0]+back[2]*t!*half[1]] as Pt);
 const cols=corners.map(([x,z])=>sy(x,P+T.shaft,z));
 const x0=Math.min(...cols.map(c=>c[0])),x1=Math.max(...cols.map(c=>c[0])),foot=sy(centre[0],P+T.shaft,centre[1])[1];
 // every body roof vertex in that column (beyond the tower and its bartizans), by its screen height
 const inCol=paint.filter(q=>q.y>P+BALMORAL_LEVELS.cornice&&Math.hypot(q.x-centre[0],q.z-centre[1])>11).map(q=>sy(q.x,q.y,q.z)).filter(([x])=>x>=x0&&x<=x1);
 const top=Math.min(...inCol.map(([,y])=>y));
 // wave 5: the stack pots stood level with the corbel table's foot; R-wv2-b shows a windowed stage of shaft clear above the roofline
 assert.ok(top-foot>=3,`the roofline in the tower's column at y ${top.toFixed(0)}, the corbel table's foot at y ${foot.toFixed(0)}`);
});

test('wave 6 F2: the corner turrets are bartizans, each on a corbelled cone under the corbel table, with a small swelling cap',()=>{
 const pale=BALMORAL_COLOURS.cornice;
 for(const [s,t] of [[-1,-1],[1,-1],[1,1],[-1,1]]){
  const ax=[centre[0]+along[0]*s!*(half[0]-.3)+back[0]*t!*(half[1]-.3),centre[1]+along[2]*s!*(half[0]-.3)+back[2]*t!*(half[1]-.3)];
  const near=paint.filter(q=>Math.hypot(q.x-ax[0]!,q.z-ax[1]!)<1.3);
  assert.ok(near.some(q=>is(q,pale)&&Math.abs(q.y-(P+T.shaft-1.5))<1e-3),'the corbel cone comes to a point 1.5 m under the shaft top');
  const ring=near.filter(q=>is(q,pale)&&Math.abs(q.y-(P+T.shaft-.2))<1e-3).map(q=>Math.hypot(q.x-ax[0]!,q.z-ax[1]!));
  assert.ok(ring.length&&Math.max(...ring)>=1.0,'and spreads to over a metre under the turret');
 // Re-pinned (wave 55, F2, the owner's ruling of 2026-12-29: keep the 58 m, lower the clock stage, enlarge the crown; R-wv2-b): small stone caps, about the clock heads' height, for the lead onions; the cap's foot swells past the drum
  const bulb=near.filter(q=>is(q,BALMORAL_COLOURS.stone)&&Math.abs(q.y-(P+T.turret+.14))<1e-3).map(q=>Math.hypot(q.x-ax[0]!,q.z-ax[1]!));
  assert.ok(bulb.length&&Math.max(...bulb)>.9,'the cap swells past the turret before its waist');
 }
});

test('wave 6 F1: projecting bays along the North Bridge front, and the main-storey windows framed in relief',()=>{
 const bays=frontage.hotel.bayGables as {x:number;z:number;stepped:boolean}[];
 // the North Bridge front: the east outline, x over 76 (wave 5: one bay there)
 assert.ok(bays.filter(b=>b.x>76).length>=3,`${bays.filter(b=>b.x>76).length} bays on the North Bridge front`);
 // the pilaster strips: each box's foot at P+9.1 (first floor) or P+12.95 (second), 12 vertices a box, two a window
 const feet=(y:number)=>paint.filter(q=>is(q,BALMORAL_COLOURS.cornice)&&Math.abs(q.y-(P+y))<1e-3).length/12;
 assert.ok(feet(9.1)>=2*20&&feet(12.95)>=2*20,`${feet(9.1)} first-floor and ${feet(12.95)} second-floor pilasters`);
});

const display=(c:number[])=>toSrgb(acesFilmic(c as unknown as V3,NIGHT_EXPOSURE)).map(v=>v*255);
function source(name:string){const m=(built.group.getObjectByName(name) as THREE.Mesh).material as THREE.Material;
 const s={vertexShader:THREE.ShaderLib.lambert.vertexShader,fragmentShader:THREE.ShaderLib.lambert.fragmentShader,uniforms:{}};m.onBeforeCompile(s as never,undefined as never);return s.fragmentShader;}
const block=(s:string,tag:string)=>s.split(`// ${tag}-begin`)[1]!.split(`// ${tag}-end`)[0]!;

test('wave 6 night: the floodlight grades up the wall from the street; the cornice and the gables are not the brightest stone',()=>{
 const undo=lightWaverleyNight(built.group,.60),glow=createWaverleyGlow(built.group);glow.setLevel(1);
 try{
  const glsl=new Glsl('');
  const f=source('waverley-balmoral-facade');
  const wash=glsl.snippet(['balmoral-facade-wash','balmoral-bands','balmoral-body-uplight'].map(t=>block(f,t)).join('\n'));
  const grade=glsl.snippet((block(f,'balmoral-stone-grade')+block(f,'balmoral-stone-diffuse')).replaceAll('reflectedLight.directDiffuse','direct').replaceAll('reflectedLight.indirectDiffuse','indirect'));
  // as night-lighting-round37: a pool's centre on the Princes Street front, the sooted stone's albedo
  const wall=(h:number)=>{const albedo=[.41,.30,.21],vars:Record<string,any>={vStationLampWorld:[58,P+h,-132],hotelHeight:h,diffuseColor:[...albedo,1],uStationLampLevel:1,uWinNight:1,
   totalEmissiveRadiance:[0,0,0],balmoralStoneEmission:[0,0,0],balmoralBuiltFlood:[0,0,0],direct:albedo.map(c=>c*.10),indirect:albedo.map(c=>c*.12)};
   wash({vars});vars.balmoralStoneEmission=[...vars.totalEmissiveRadiance];grade({vars});
   return luma(display((vars.totalEmissiveRadiance as number[]).map((c,i)=>c+vars.direct[i]+vars.indirect[i])));};
  const s=source('waverley-frontage-structure'),trimRun=glsl.snippet(block(s,'balmoral-trim'));
  const trim=(h:number,hex:number,normal=[.96,0,-.27])=>{const albedo=rgb(hex),vars:Record<string,any>={vStationLampWorld:[84,P+h,-106.7],vStationLampNormal:normal,
   diffuseColor:[...albedo,1],vColor:[...albedo],vBalmoralTrimUv:[0,0],uStationLampLevel:1,totalEmissiveRadiance:[0,0,0]};
   trimRun({vars});return luma(display((vars.totalEmissiveRadiance as number[]).map((c,i)=>c+albedo[i]!*.025)));};
  const street=wall(3),mid=wall(14),top=wall(22),cornice=trim(25.2,BALMORAL_COLOURS.cornice),gable=trim(29,BALMORAL_COLOURS.stone);
  console.log('night luma: street',street.toFixed(0),'mid',mid.toFixed(0),'top',top.toFixed(0),'cornice',cornice.toFixed(0),'gable',gable.toFixed(0));
  // lit from below: the mid wall holds at least half the street's light, the top storey a third
  assert.ok(mid>=.5*street&&top>=.33*street,`wall ${street.toFixed(0)} / ${mid.toFixed(0)} / ${top.toFixed(0)}`);
  // the roof edge is not the brightest thing: the gables no brighter than the mid wall, the pale cornice (twice the walling's albedo) at
  // most a third over it, not a bright band (wave 5: about twice it)
  assert.ok(cornice<=1.35*mid&&gable<=mid,`cornice ${cornice.toFixed(0)}, gable ${gable.toFixed(0)}, mid wall ${mid.toFixed(0)}`);
 }finally{glow.setLevel(0);glow.dispose();undo();}
});

after(()=>built.dispose());

test('wave 6 night (steps scorer): a lit ground-floor arch has dark glazing bars and a glow fading up into its fanlight, not a flat lightbox',()=>{
 const undo=lightWaverleyNight(built.group,.60),glow=createWaverleyGlow(built.group);glow.setLevel(1);
 try{
  const f=source('waverley-balmoral-facade');
  const decl=f.split('#include <common>')[1]!.split('#include')[0]!.replace(/^\s*#.*$/gm,'');
  const run=new Glsl(decl).snippet(block(f,'balmoral-amber-rooms')+block(f,'balmoral-room-contrast'));
  // as night-lighting-round34: a pane texel (dark glass) or a bar texel (the pale frame), u across the bay, v from the height
  const at=(bay:number,h:number,u=.45,texel=[.025,.032,.042])=>{const vars:Record<string,any>={hotelHeight:h,vMapUv:[bay+u,(h+18)/43.5],uWinNight:1,
   sampledDiffuseColor:[...texel,1],totalEmissiveRadiance:[0,0,0],balmoralStoneEmission:[0,0,0]};run({vars,fns:{fwidth:()=>[.03,.08]}});return luma(vars.totalEmissiveRadiance);};
  const lit=Array.from({length:56},(_,b)=>b).filter(b=>at(b,1.6)>.02);
  assert.ok(lit.length>0,'some ground-floor rooms are lit');
  for(const b of lit){
   assert.ok(at(b,3.9)<.55*at(b,1.6),`bay ${b}: the fanlight ${at(b,3.9).toFixed(3)} under the lower lights ${at(b,1.6).toFixed(3)}`);
   assert.ok(at(b,1.6,.45,[.85,.80,.70])<.2*at(b,1.6),`bay ${b}: a glazing bar reads dark against the lit room`);
  }
 }finally{glow.setLevel(0);glow.dispose();undo();}
});
