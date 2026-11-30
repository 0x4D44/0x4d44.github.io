// Wave 17 Balmoral form (F1; both frontage baselines on 1e96ba5b, wv-balmoral-east-end against R-wv2-a2): the street bays are bowed, not
// canted boxes, with arched heads on their upper storeys; the street gables are thin walls fronting slate-roofed wings, not stepped stone
// slabs; the gables' upper attic lights are oculi.
import assert from 'node:assert/strict';
import test,{after} from 'node:test';
import * as THREE from 'three';
import {BALMORAL_COLOURS,BALMORAL_LEVELS,BAY_BOW,GABLE_WING,bayBow} from '../src/waverley-frontage-balmoral.ts';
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

test('wave 17 F1: the bow is a convex superellipse from the wall to its crown, in three lights of equal girth',()=>{
 const bow=bayBow(4.2,1.4),K=3*BAY_BOW.facets;
 assert.equal(bow.verts.length,K+1);
 assert.deepEqual([bow.verts[0],bow.verts[K]],[{x:-4.2,o:0},{x:4.2,o:0}]);
 assert.ok(Math.abs(bow.oAt(0)-1.4)<1e-3,'its crown 1.4 m out');
 for(let j=0;j<K;j++){const p=bow.verts[j]!,q=bow.verts[j+1]!;const c=Math.hypot(q.x-p.x,q.o-p.o);assert.ok(c<=2*bow.A/K+1e-6&&c>.9*2*bow.A/K,'equal girth facets');}
 // convex: each facet turns the same way, further than the last
 for(let j=1;j<K;j++){const a=bow.fn(j-1),c=bow.fn(j);assert.ok(a[0]*c[1]-a[1]*c[0]<=1e-9&&a[0]<c[0],'turns steadily toward the far wall');}
});

test('wave 17 F1: every street bay is bowed (eight or more facet planes, its crown the bay\'s full 1.4 m out), not a three-faced canted box',()=>{
 assert.ok(street.length>=5);
 for(const b of street){
  const f=facade.filter(q=>Math.hypot(q.x-b.x,q.z-b.z)<5.2&&Math.abs(q.y-(P+8.5))<1e-3);
  const planes=new Set(f.map(q=>`${q.n[0].toFixed(2)},${q.n[2].toFixed(2)}`));
  assert.ok(planes.size>=8,`the bay at ${b.x.toFixed(1)},${b.z.toFixed(1)}: ${planes.size} facet planes`);
 }
});

test('wave 17 F1: an arched hood and an archivolt over the bays\' upper windows',()=>{
 const stone=rgb(BALMORAL_COLOURS.stone),dress=rgb(BALMORAL_COLOURS.cornice),near=(q:V,b:{x:number;z:number})=>Math.hypot(q.x-b.x,q.z-b.z)<3;
 for(const b of street){
  // the hood's crown 0.55 m over its foot at P+19.08; the archivolt's crown 0.95 m over the arch's spring at P+21.625
  assert.ok(paint.some(q=>near(q,b)&&Math.abs(q.y-(P+19.63))<1e-3&&q.c.every((v,i)=>Math.abs(v-stone[i]!)<1e-3)),'an arched third-floor hood');
  assert.ok(paint.some(q=>near(q,b)&&Math.abs(q.y-(P+22.575))<1e-3&&q.c.every((v,i)=>Math.abs(v-dress[i]!)<1e-3)),'an archivolt over the fourth-floor arch');
 }
});

test('wave 17 F1: the street gables front steep slate roofs (dark at night, normal.y under 0.6), not stone slabs',()=>{
 assert.ok(GABLE_WING.wall<=.7&&GABLE_WING.ny<.6);
 const slate=paint.filter(q=>is(q,BALMORAL_COLOURS.slate)&&Math.abs(q.n[1]-GABLE_WING.ny)<1e-3&&q.y>top+2);
 const gables=(frontage.hotel.features as {kind:string;x:number;z:number}[]).filter(f=>f.kind==='gable');
 const roofed=gables.filter(g=>slate.some(q=>Math.hypot(q.x-g.x,q.z-g.z)<4)).length,bays=street.filter(g=>slate.some(q=>Math.hypot(q.x-g.x,q.z-g.z)<5)).length;
 assert.ok(roofed>=gables.length*.75&&bays>=street.length*.75,`${roofed} of ${gables.length} body gables and ${bays} of ${street.length} bay gables roofed in slate`);
 // and never over the gables in front: near each bay (where a body gable may stand just behind the bay's), the slate stays clear under
 // the highest gable stone there
 for(const b of street){const r=slate.filter(q=>Math.hypot(q.x-b.x,q.z-b.z)<2),g=paint.filter(q=>is(q,BALMORAL_COLOURS.stone)&&Math.hypot(q.x-b.x,q.z-b.z)<2);
  if(r.length)assert.ok(Math.max(...r.map(q=>q.y))<Math.max(...g.map(q=>q.y))-GABLE_WING.clear+1e-6,`the slate at ${b.x.toFixed(1)},${b.z.toFixed(1)} under the gables`);}
});

test('wave 17 F1: the gables\' upper attic lights are oculi, round panes in a dressed ring',()=>{
 const pane=paint.filter(q=>is(q,BALMORAL_COLOURS.pane)&&Math.abs(q.y-(top+5.2))<.5);
 const gables=(frontage.hotel.features as {kind:string;x:number;z:number}[]).filter(f=>f.kind==='gable');
 // a 12-sided pane: its corners at 12 distinct heights about the centre (6 pairs, mirrored)
 const round=gables.filter(g=>new Set(pane.filter(q=>Math.hypot(q.x-g.x,q.z-g.z)<1).map(q=>q.y.toFixed(3))).size>=7).length;
 assert.ok(round>=gables.length*.75,`${round} of ${gables.length} gables with an oculus`);
});
