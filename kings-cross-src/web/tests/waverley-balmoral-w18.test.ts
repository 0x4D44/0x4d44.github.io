// Wave 18 Balmoral roofscape (F1; both frontage baselines on 7a84404b, wv-balmoral-east-end against R-wv2-a2, wv-waverley-bridge-mound
// against R-wv2-b): slate, not stone, between the gables; the North Bridge corner turret windowed under an ogee bell; the street bows
// rising over their cornice; deeper courses on the faces the Mound sees.
import assert from 'node:assert/strict';
import test,{after} from 'node:test';
import * as THREE from 'three';
import {BALMORAL_COLOURS,BALMORAL_LEVELS,BALMORAL_SILL_COURSES,BOW_PARAPET,MANSARD_CHEEK,NE_TURRET,RELIEF_W18,STACK_DEEP} from '../src/waverley-frontage-balmoral.ts';
import {rgb} from '../src/materials.ts';
import {buildWaverleyScene} from '../src/waverley-scene.ts';

const built=buildWaverleyScene({lighting:false});
after(()=>built.dispose());
const frontage=built.group.getObjectByName('waverley-frontage')!.userData.frontage,P=frontage.P as number,L=BALMORAL_LEVELS,top=P+L.cornice;
type V={x:number;y:number;z:number;n:number[];c:number[]};
const verts=(name:string):V[]=>{const m=built.group.getObjectByName(name) as THREE.Mesh,p=m.geometry.getAttribute('position'),nn=m.geometry.getAttribute('normal'),c=m.geometry.getAttribute('color'),out:V[]=[],v=new THREE.Vector3();
 for(let i=0;i<p.count;i++){v.fromBufferAttribute(p,i).applyMatrix4(m.matrixWorld);out.push({x:v.x,y:v.y,z:v.z,n:[nn.getX(i),nn.getY(i),nn.getZ(i)],c:c?[c.getX(i),c.getY(i),c.getZ(i)]:[1,1,1]});}return out;};
const paint=verts('waverley-frontage-structure');
const is=(q:V,hex:number)=>{const c=rgb(hex);return q.c.every((v,i)=>Math.abs(v-c[i]!)<1e-3);};
const hotel=frontage.hotel as {features:{kind:string;x:number;z:number;n:[number,number]}[];bayGables:{x:number;z:number;canted:boolean}[];corners:{ne:[number,number]}};
const cheek=paint.filter(q=>is(q,BALMORAL_COLOURS.slate)&&Math.abs(q.n[1]-MANSARD_CHEEK.ny)<1e-3);

test('wave 18 F1: the street gables\' wings are slate-hung behind their stone walls (steep-slope shading), not stone cheeks',()=>{
 assert.ok(MANSARD_CHEEK.ny<.6,'under the night rule\'s dark-roof test');
 const gables=hotel.features.filter(f=>f.kind==='gable'),bays=hotel.bayGables.filter(b=>!b.canted);
 const hung=[...gables,...bays].filter(g=>cheek.some(q=>Math.hypot(q.x-g.x,q.z-g.z)<6&&q.y>top+.5)).length;
 assert.ok(hung>=(gables.length+bays.length)*.75,`${hung} of ${gables.length+bays.length} street gables with slate-hung wings`);
});

test('wave 18 F1: the mansard dormers keep a stone face, their cheeks slate-hung',()=>{
 const dormers=hotel.features.filter(f=>f.kind==='dormer');
 assert.ok(dormers.length>=10);
 const ok=dormers.filter(d=>cheek.some(q=>Math.hypot(q.x-d.x,q.z-d.z)<3.5&&q.y>top+.5)&&paint.some(q=>is(q,BALMORAL_COLOURS.stone)&&Math.hypot(q.x-d.x,q.z-d.z)<2.5&&q.n[0]*d.n[0]+q.n[2]*d.n[1]>.99&&q.y>top+.5)).length;
 assert.ok(ok>=dormers.length*.9,`${ok} of ${dormers.length} dormers stone-fronted and slate-cheeked`);
});

test('wave 18 F1: the North Bridge corner turret is windowed at the fourth floor and the attic, under a tall ogee bell',()=>{
 const [cx,cz]=hotel.corners.ne,near=(q:V,r:number)=>Math.hypot(q.x-cx,q.z-cz)<r;
 for(const [y0,y1] of NE_TURRET.windows){
  const faces=new Set(paint.filter(q=>near(q,2.1)&&is(q,BALMORAL_COLOURS.pane)&&q.y>=P+y0-1e-3&&q.y<=P+y1+1e-3).map(q=>`${q.n[0].toFixed(2)},${q.n[2].toFixed(2)}`));
  assert.ok(faces.size>=4,`windows at P+${y0}: on ${faces.size} faces`);
 }
 const lead=paint.filter(q=>near(q,2.4)&&is(q,BALMORAL_COLOURS.lead));
 const tip=Math.max(...lead.map(q=>q.y)),wide=Math.max(...lead.map(q=>Math.hypot(q.x-cx,q.z-cz)));
 assert.ok(tip>=top+8,`the cap's point at ${(tip-top).toFixed(2)} m over the cornice`);
 assert.ok(wide<=2.16,`the cap ${wide.toFixed(2)} m from the axis, inside the night rule's turret envelope`);
});

test('wave 18 F1: every street bow rises over its cornice as a parapet under a dressed coping',()=>{
 const bays=hotel.bayGables.filter(b=>!b.canted);
 for(const b of bays){
  const near=(q:V)=>Math.hypot(q.x-b.x,q.z-b.z)<5.5;
  assert.ok(paint.some(q=>near(q)&&is(q,BALMORAL_COLOURS.stone)&&Math.abs(q.y-(top+BOW_PARAPET.h-.15))<1e-3),`a parapet on the bay at ${b.x.toFixed(1)},${b.z.toFixed(1)}`);
  assert.ok(paint.some(q=>near(q)&&is(q,BALMORAL_COLOURS.cornice)&&Math.abs(q.y-(top+BOW_PARAPET.h))<1e-3),'its coping');
 }
});

test('wave 18 F1: off the street fronts the sill courses stand deeper over sooted soffits',()=>{
 for(const y of BALMORAL_SILL_COURSES){
  // the west face (normal -x): a downward headShade soffit under the course, reaching the course's depth out
  const soffit=paint.filter(q=>is(q,BALMORAL_COLOURS.headShade)&&Math.abs(q.y-(P+y-.01))<1e-3&&q.n[1]<-.99);
  assert.ok(soffit.length>=8,`soffits under the course at P+${y}`);
 }
 assert.ok(RELIEF_W18.course>.3&&RELIEF_W18.shade>.14,'deeper than the street fronts\' 0.3 m course and the texture\'s 0.14 m line');
});

test('wave 18 F1: the stacks are slender across their run of flues (no 2 m-deep slabs seen from the side)',()=>{
 const m=built.group.getObjectByName('waverley-frontage-structure') as THREE.Mesh,p=m.geometry.getAttribute('position'),v=new THREE.Vector3();
 const stacks=frontage.hotel.stacks as [number,number][];
 assert.ok(stacks.length>=10);
 for(const [a,c] of stacks){const pts:[number,number][]=[];for(let i=a;i<c;i++){v.fromBufferAttribute(p,i).applyMatrix4(m.matrixWorld);pts.push([v.x,v.z]);}
  // the narrowest plan width over all directions
  let thin=Infinity;for(let k=0;k<180;k+=2){const t=k*Math.PI/180,d=pts.map(([x,z])=>x*Math.cos(t)+z*Math.sin(t));thin=Math.min(thin,Math.max(...d)-Math.min(...d));}
  assert.ok(thin<=1.4&&STACK_DEEP<=.55,`a stack ${thin.toFixed(2)} m deep (the copes 0.15 m proud; wave 6-17 stacks were 2.1 m)`);
 }
});
