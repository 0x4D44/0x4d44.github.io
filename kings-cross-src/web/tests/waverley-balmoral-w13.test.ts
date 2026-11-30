// Wave 13 Balmoral (F1, F6; the frontage baselines on 30f13284, wv-balmoral-east-end against R-wv2-a2): canted street bays 1.4 m proud with
// shaded splays, bartizans with ogee caps at the bay heads and a stack behind each, no dormer squeezed between two bay gables, deeper
// window heads with dark soffits, and a bracketed frieze under a shaded cornice soffit.
import assert from 'node:assert/strict';
import test,{after} from 'node:test';
import * as THREE from 'three';
import {BALMORAL_COLOURS,BALMORAL_LEVELS,BAY_TURRET} from '../src/waverley-frontage-balmoral.ts';
import {rgb} from '../src/materials.ts';
import {buildWaverleyScene} from '../src/waverley-scene.ts';

const built=buildWaverleyScene({lighting:false});
after(()=>built.dispose());
const frontage=built.group.getObjectByName('waverley-frontage')!.userData.frontage,P=frontage.P as number,L=BALMORAL_LEVELS,top=P+L.cornice;
type V={x:number;y:number;z:number;n:number[];c:number[]};
const verts=(name:string):V[]=>{const m=built.group.getObjectByName(name) as THREE.Mesh,p=m.geometry.getAttribute('position'),nn=m.geometry.getAttribute('normal'),c=m.geometry.getAttribute('color'),out:V[]=[],v=new THREE.Vector3();
 for(let i=0;i<p.count;i++){v.fromBufferAttribute(p,i).applyMatrix4(m.matrixWorld);out.push({x:v.x,y:v.y,z:v.z,n:[nn.getX(i),nn.getY(i),nn.getZ(i)],c:c?[c.getX(i),c.getY(i),c.getZ(i)]:[1,1,1]});}return out;};
const paint=verts('waverley-frontage-structure'),facade=verts('waverley-balmoral-facade');
const is=(q:V,hex:number)=>{const c=rgb(hex);return q.c.every((v,i)=>Math.abs(v-c[i]!)<1e-3);};
const street=(frontage.hotel.bayGables as {x:number;z:number;apex:number;canted:boolean}[]).filter(b=>!b.canted);

test('wave 13 F1: every street bay is canted from the balcony to the cornice, its splays glazed and turned down from the sky',()=>{
 assert.ok(street.length>=5,`${street.length} street bays`);
 for(const b of street){
  const near=facade.filter(q=>Math.hypot(q.x-b.x,q.z-b.z)<5);
  const splay=near.filter(q=>q.n[1]<-.5&&Math.abs(q.y-(P+8.5))<1e-3);
  assert.ok(splay.length>=4,`two shaded splays at ${b.x.toFixed(1)},${b.z.toFixed(1)}`);
  // no oriel on the bay: nothing facade-textured starts at the oriel's P+12.6 base
  assert.ok(!near.some(q=>Math.abs(q.y-(P+12.6))<1e-3),'no oriel on a canted bay');
 }
});

test('wave 13 F1: ogee-capped bartizans at the street bay heads, and a stack behind each street bay over its gable',()=>{
 // Re-pinned (wave 14, F1, both frontage baselines 7f37b527: the grey lead onions read as slate and crowded the skyline; R-wv2-a2 has stone
 // cupolas): the cap is the sandstone, its ball and point the dressing (BALMORAL_COLOURS.cornice), one a bay; same count and tolerance
 const lead=rgb(BALMORAL_COLOURS.cornice),tips=paint.filter(q=>q.c.every((v,i)=>Math.abs(v-lead[i]!)<1e-3)&&Math.abs(q.y-(top+BAY_TURRET.tip))<1e-3);
 const capped=street.filter(b=>tips.some(q=>Math.hypot(q.x-b.x,q.z-b.z)<5));
 assert.ok(capped.length>=4,`${capped.length} street bays with bartizan caps`);
 const cans=paint.filter(q=>is(q,0x7a6a5c));
 const stacked=street.filter(b=>cans.some(q=>Math.hypot(q.x-b.x,q.z-b.z)<5.5&&q.y>b.apex+1));
 assert.ok(stacked.length>=4,`${stacked.length} street bays with a stack over the gable`);
});

test('wave 13 F1: no dormer squeezed between two street bay gables (east-end x 837-852 y 394-431)',()=>{
 const dormers=(frontage.hotel.features as {kind:string;x:number;z:number}[]).filter(f=>f.kind==='dormer');
 for(const d of dormers){const near=street.filter(b=>Math.hypot(b.x-d.x,b.z-d.z)<7);
  assert.ok(near.length<2,`a dormer at ${d.x.toFixed(1)},${d.z.toFixed(1)} between ${near.length} bay gables`);}
});

test('wave 13 F1: the window heads stand on dark soffits, the shelves 0.8 m proud',()=>{
 for(const y of [11.85,15.47])assert.ok(paint.filter(q=>is(q,BALMORAL_COLOURS.headShade)&&q.n[1]<-.99&&Math.abs(q.y-(P+y-.02))<1e-3).length>=4*25,`soffits under the heads at P+${y}`);
});

test('wave 13 F6: consoles in the dressing stone along a shaded frieze, under a shaded cornice soffit',()=>{
 const consoles=paint.filter(q=>is(q,BALMORAL_COLOURS.cornice)&&Math.abs(q.y-(top-1.6))<1e-3).length/12;
 assert.ok(consoles>=200,`${consoles} consoles`);
 assert.ok(paint.filter(q=>is(q,BALMORAL_COLOURS.frieze)&&Math.abs(q.y-(top-1.6))<1e-3).length>=40,'the frieze in shade');
 assert.ok(paint.filter(q=>is(q,BALMORAL_COLOURS.frieze)&&q.n[1]<-.99&&Math.abs(q.y-(top-.52))<1e-3).length>=4*6,'the cornice soffit in shade, along every roofline edge');
});
