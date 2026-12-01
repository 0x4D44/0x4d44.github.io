// Wave 19 Balmoral roofscape (F1; the w18 balmoral p1 score's gaps, wv-balmoral-east-end against R-wv2-a2, wv-waverley-bridge-mound
// against R-wv2-b): slate bow roofs under set-back gables, an upper slate stage on the street fronts, lit courses off them.
import assert from 'node:assert/strict';
import test,{after} from 'node:test';
import * as THREE from 'three';
import {BALMORAL_BOW_SLATE,BALMORAL_COLOURS,BALMORAL_LEVELS,BALMORAL_SILL_COURSES,BALMORAL_W19,BALMORAL_W20} from '../src/waverley-frontage-balmoral.ts';
import {rgb} from '../src/materials.ts';
import {buildWaverleyScene} from '../src/waverley-scene.ts';

const built=buildWaverleyScene({lighting:false});
after(()=>built.dispose());
const frontage=built.group.getObjectByName('waverley-frontage')!.userData.frontage,P=frontage.P as number,L=BALMORAL_LEVELS,top=P+L.cornice,y1=top+.6;
type V={x:number;y:number;z:number;n:number[];c:number[]};
const m=built.group.getObjectByName('waverley-frontage-structure') as THREE.Mesh,pos=m.geometry.getAttribute('position'),nrm=m.geometry.getAttribute('normal'),col=m.geometry.getAttribute('color');
const paint:V[]=[];{const v=new THREE.Vector3();for(let i=0;i<pos.count;i++){v.fromBufferAttribute(pos,i).applyMatrix4(m.matrixWorld);paint.push({x:v.x,y:v.y,z:v.z,n:[nrm.getX(i),nrm.getY(i),nrm.getZ(i)],c:[col.getX(i),col.getY(i),col.getZ(i)]});}}
const is=(q:V,hex:number)=>{const c=rgb(hex);return q.c.every((v,i)=>Math.abs(v-c[i]!)<1e-3);};
const hotel=frontage.hotel as {bayGables:{x:number;z:number;canted:boolean}[];features:{kind:string;x:number;z:number}[]};

test('wave 19 F1: every Princes Street bow is roofed in slate over a blocking course, dark at night (normal.y under 0.6), rising to its gable',()=>{
 // pass 2: the Princes Street bays only (the North Bridge bows, seen edge-on from the east end, read as a strip): x under 70 m, west of the North Bridge front
 const bays=hotel.bayGables.filter(b=>!b.canted&&b.x<70),dome=frontage.hotel.corners.west as [number,number];assert.ok(bays.length>=3,`${bays.length} Princes Street bays`);
 for(const g of bays){
  const roof=paint.filter(q=>is(q,BALMORAL_BOW_SLATE.colour)&&Math.hypot(q.x-g.x,q.z-g.z)<4.5&&q.y>=y1-1e-3&&q.y<=y1+BALMORAL_W19.bow.rise+1e-3&&q.n[1]>.2&&q.n[1]<.6);
  assert.ok(roof.length>=12,`bay at ${g.x.toFixed(1)},${g.z.toFixed(1)}: ${roof.length} slate roof vertices`);
  const rise=Math.max(...roof.map(q=>q.y))-y1;
  // pass 2b: the gable under the west dome's sight line keeps its plane on the crown, its roof the same pitch over a 0.2 m run
  assert.ok(rise>=(Math.hypot(g.x-dome[0],g.z-dome[1])<12?.45:BALMORAL_W19.bow.rise-.05),`its roof rises ${rise.toFixed(2)} m`);
  assert.ok(y1>P+26.05,'over the night roofline rule\'s foot');
 }
});

test('wave 19 F1: the street fronts carry an upper slate stage over the mansard top, under 0.6 normal.y, clear of the west dome',()=>{
 // Re-pinned (wave 20, F1, both frontage baselines 318381d5: R-wv2-a2's slate mansards stand between and behind the gables): the
 // stage's ridge at BALMORAL_W20.ridge (was U.ridge, 35.2); same count and tolerance
 const U=BALMORAL_W19.upper,ridge=paint.filter(q=>is(q,BALMORAL_COLOURS.slate)&&Math.abs(q.y-(P+BALMORAL_W20.ridge))<.01&&q.n[1]<.6);
 assert.ok(ridge.length>=8,`${ridge.length} slate vertices on the upper ridge`);
 const dome=frontage.hotel.corners.west as [number,number];
 assert.ok(ridge.every(q=>Math.hypot(q.x-dome[0],q.z-dome[1])>=U.dome-.6),'none inside the west dome\'s drum');
});

test('wave 19 F1: off the street fronts each sill course is 0.5 m tall under a weathered top, pale only on the highest course',()=>{
 for(const y of BALMORAL_SILL_COURSES){
  const colour=y===BALMORAL_SILL_COURSES[2]?BALMORAL_W19.course.pale:BALMORAL_COLOURS.stone;
  assert.equal(paint.some(q=>is(q,BALMORAL_W19.course.pale)&&q.y>P+y+.22+1e-3&&q.y<=P+y+.22+BALMORAL_W19.course.wash+1e-3),y===BALMORAL_SILL_COURSES[2],`pale top at P+${y}`);
  // pass 2c: the lower courses' fronts toned between the walling and the dressing, the highest in the dressing
  assert.equal(paint.some(q=>is(q,BALMORAL_W19.course.lower)&&Math.abs(q.y-(P+y+.22))<1e-3),y!==BALMORAL_SILL_COURSES[2],`toned front at P+${y}`);
  const wash=paint.filter(q=>is(q,colour)&&q.y>=P+y+.22-1e-3&&q.y<=P+y+.22+BALMORAL_W19.course.wash+1e-3&&q.n[1]>.6&&q.n[1]<.8);
  assert.ok(wash.length>=8,`a weathered top on the course at P+${y}`);
  const soffit=paint.filter(q=>is(q,BALMORAL_COLOURS.headShade)&&Math.abs(q.y-(P+y+.22-BALMORAL_W19.course.h-.01))<1e-3&&q.n[1]<-.99);
  assert.ok(soffit.length>=8,`the course's soffit at its dropped foot, P+${(y+.22-BALMORAL_W19.course.h).toFixed(2)}`);
 }
});

test('wave 19 pass 3 night: the bow roofs take a faint sky glow in the night program only; the dome-side gable keeps main\'s oculus',async()=>{
 const {createWaverleyGlow}=await import('../src/waverley-night.ts');const glow=createWaverleyGlow(built.group);
 try{
  const mesh=built.group.getObjectByName('waverley-frontage-structure') as THREE.Mesh,mat=mesh.material as THREE.Material&{onBeforeCompile?:(s:{vertexShader:string;fragmentShader:string;uniforms:Record<string,unknown>},r?:unknown)=>void};
  const text=(level:number)=>{glow.setLevel(level);const sh={vertexShader:THREE.ShaderLib.lambert.vertexShader,fragmentShader:THREE.ShaderLib.lambert.fragmentShader,uniforms:{}};mat.onBeforeCompile?.(sh as never,undefined);return sh.fragmentShader;};
  const glowLine=`trimRadiance = vec3(${BALMORAL_BOW_SLATE.night.join(',')})`;
  assert.ok(text(1).includes(glowLine),'the night program lifts the bow slate');
  assert.ok(!text(0).includes(glowLine),'the day program does not');
 }finally{glow.setLevel(0);glow.dispose();}
 // main's oculus on the gable nearest the west dome: a pane disc at cornice + 5.3
 const dome=frontage.hotel.corners.west as [number,number];
 const g=hotel.bayGables.filter(b=>!b.canted).sort((a,b)=>Math.hypot(a.x-dome[0],a.z-dome[1])-Math.hypot(b.x-dome[0],b.z-dome[1]))[0]!;
 assert.ok(paint.some(q=>is(q,BALMORAL_COLOURS.pane)&&Math.hypot(q.x-g.x,q.z-g.z)<2.5&&Math.abs(q.y-(top+5.3))<.5),'an oculus at cornice + 5.3 on the dome-side gable');
});
