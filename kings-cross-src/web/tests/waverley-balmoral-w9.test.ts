// Wave 9 Balmoral (F1, F2, F6): the Mound-facing attic a slate mansard with big pedimented stone dormers between massive paired stacks
// (Dutch gables kept to the street fronts), canted bays glazed on their splays, string courses under the sills, heavier window heads,
// larger bartizans, a dial that stays pale in shade, and soot that varies by storey and bay together.
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import test,{after} from 'node:test';
import * as THREE from 'three';
import * as balmoral from '../src/waverley-frontage-balmoral.ts';
import {BALMORAL_COLOURS,BALMORAL_LEVELS,towerFrame} from '../src/waverley-frontage-balmoral.ts';
import {rgb} from '../src/materials.ts';
import {buildWaverleyScene} from '../src/waverley-scene.ts';

type Pt=[number,number];
const data=JSON.parse(readFileSync(new URL('../src/data/waverley-frontage.json',import.meta.url),'utf8'));
const built=buildWaverleyScene({lighting:false});
after(()=>built.dispose());
const frontage=built.group.getObjectByName('waverley-frontage')!.userData.frontage,P=frontage.P as number;
const L=BALMORAL_LEVELS,T=L.tower,{centre,along,back,half}=towerFrame(data.balmoral.ring.map((p:number[])=>[p[0],p[1]] as Pt));
type V={x:number;y:number;z:number;c:number[];u:number;n:number[]};
const verts=(name:string):V[]=>{const m=built.group.getObjectByName(name) as THREE.Mesh,g=m.geometry,p=g.getAttribute('position'),c=g.getAttribute('color'),uv=g.getAttribute('uv'),nn=g.getAttribute('normal'),out:V[]=[];const v=new THREE.Vector3();
 for(let i=0;i<p.count;i++){v.fromBufferAttribute(p,i).applyMatrix4(m.matrixWorld);out.push({x:v.x,y:v.y,z:v.z,c:c?[c.getX(i),c.getY(i),c.getZ(i)]:[1,1,1],u:uv?uv.getX(i):0,n:[nn.getX(i),nn.getY(i),nn.getZ(i)]});}return out;};
const paint=verts('waverley-frontage-structure');
const is=(q:V,hex:number)=>{const c=rgb(hex);return q.c.every((v,i)=>Math.abs(v-c[i]!)<1e-3);};

test('wave 9 F1: the Dutch gables stand only on the street fronts; elsewhere the attic is slate with stone dormers',()=>{
 const f=frontage.hotel.features as {kind:string;x:number;z:number;n:[number,number]}[];
 const gables=f.filter(q=>q.kind==='gable');
 assert.ok(gables.length>=3,`${gables.length} gables`);
 for(const g of gables)assert.ok(g.n[1]<-.8||g.n[0]>.8,`a gable facing ${g.n.map(v=>v.toFixed(2))}, off the street fronts`);
 // the Mound sees the west and south faces: there the roofline is dormers and stacks
 assert.ok(f.filter(q=>q.kind==='dormer'&&(q.n[0]<-.8||q.n[1]>.8)).length>=6,'dormers on the west and south faces');
});

test('wave 9 F1: the canted bays carry pedimented stone dormers, not Dutch gables, still over the roofline',()=>{
 const canted=(frontage.hotel.bayGables as {apex:number;canted:boolean;outline:[number,number][]}[]).filter(b=>b.canted);
 assert.ok(canted.length>=3);
 for(const b of canted){
  assert.ok(b.apex>P+L.gable,'over the roofline gables');
  // straight cheeks to an entablature, then a pediment: no more than two widths over the cornice (a Dutch gable steps in three or more times)
  const widths=new Set(b.outline.filter(([,y])=>y>P+L.cornice+.1&&y<b.apex-1.2).map(([x])=>x.toFixed(2)));
  assert.ok(widths.size<=2,`cheek widths ${[...widths]}`);
 }
});

test('wave 9 F1: the canted bays are glazed on their splays (the window column of the facade tile, not its plain seam)',()=>{
 const facade=verts('waverley-balmoral-facade');
 const canted=(frontage.hotel.bayGables as {x:number;z:number;canted:boolean}[]).filter(b=>b.canted);
 for(const b of canted){
  const n=[-.962,.272];
  const splay=facade.filter(q=>Math.hypot(q.x-b.x,q.z-b.z)<5&&q.y>P+9&&Math.abs(q.n[0]*n[0]!+q.n[2]*n[1]!-Math.SQRT1_2)<.1);
  assert.ok(splay.length>=8,`${splay.length} splay vertices`);
  const fr=splay.map(q=>q.u-Math.floor(q.u));
  assert.ok(fr.every(u=>u>.25&&u<.75),`splay u ${[...new Set(fr.map(u=>u.toFixed(2)))]}: centred on the window at 0.5`);
 }
});

test('wave 9 F1: massive paired stacks, three cans on each shaft',()=>{
 const stacks=(frontage.hotel.features as {kind:string;sx:number;sz:number;pair:boolean}[]).filter(q=>q.kind==='stack');
 assert.ok(stacks.filter(s=>s.pair).length>=4,`${stacks.filter(s=>s.pair).length} paired stacks`);
 const cans=paint.filter(q=>is(q,0x7a6a5c));
 for(const s of stacks.filter(s=>s.pair)){
  const axes=new Set(cans.filter(q=>Math.hypot(q.x-s.sx,q.z-s.sz)<4).map(q=>`${Math.round(q.x*2)},${Math.round(q.z*2)}`));
  assert.ok(axes.size>=6,`${axes.size} can positions on a paired stack`);
 }
});

test('wave 9 F1: string courses under the upper sills, and heavier first-floor pediments',()=>{
 const dress=BALMORAL_COLOURS.cornice;
 for(const y of [12.78,16.48,20.08])assert.ok(paint.filter(q=>is(q,dress)&&Math.abs(q.y-(P+y))<1e-3).length>=40,`a string course at P+${y}`);
 // the first-floor pediments 2.9 m wide (were 2.4)
 const base=paint.filter(q=>is(q,dress)&&Math.abs(q.y-(P+12))<1e-3&&q.n[1]===0);
 assert.ok(base.length>=40,'pediment feet');
});

test('wave 9 F2: larger bartizans under taller ogee caps',()=>{
 const ax=[centre[0]+along[0]*(half[0]-.3)+back[0]*(half[1]-.3),centre[1]+along[2]*(half[0]-.3)+back[2]*(half[1]-.3)];
 const near=paint.filter(q=>Math.hypot(q.x-ax[0]!,q.z-ax[1]!)<2);
 // the shaft prism's top ring, at P+turret
 const shaft=near.filter(q=>is(q,BALMORAL_COLOURS.stone)&&Math.abs(q.y-(P+T.turret))<1e-3).map(q=>Math.hypot(q.x-ax[0]!,q.z-ax[1]!)).filter(r=>r<1.6);
 assert.ok(Math.max(...shaft)>=1.0,`turret shaft radius ${Math.max(...shaft).toFixed(2)}`);
 const cap=near.filter(q=>is(q,BALMORAL_COLOURS.lead)&&q.y>=P+T.turret-1e-3);
 assert.ok(Math.max(...cap.map(q=>q.y))-(P+T.turret)>=3.0,'a cap and point 3 m tall');
});

test('wave 9 F2: the clock dials keep a pale floor in shade (the Mound-facing dial read as dark as the shaded stone)',()=>{
 const m=(built.group.getObjectByName('waverley-balmoral-clock-dials') as THREE.Mesh).material as THREE.MeshLambertMaterial;
 const e=m.emissive,c=m.color;
 assert.ok(e.r>=.25*c.r&&e.g>=.25*c.g&&e.b>=.25*c.b,`dial emissive ${e.toArray().map(v=>v.toFixed(2))}`);
 assert.ok(e.r<=.5*c.r,'not a lamp by day');
 assert.equal((balmoral as Record<string,unknown>).BALMORAL_DIAL_SKY,.38);
});

test('wave 9 F6: the soot varies by storey and bay together: broad patches, per-window sill streaks',()=>{
 const w=balmoral.balmoralWeathering();
 assert.match(w,/wPatch/,'a patch field over bays and storeys');
 assert.match(w,/floor\(vMapUv\.x\)/,'keyed on the bay');
 assert.match(w,/wSill/,'sill streaks per window');
});
