// Wave 18 Balmoral roofscape (F1; both frontage baselines on 7a84404b, wv-balmoral-east-end against R-wv2-a2, wv-waverley-bridge-mound
// against R-wv2-b): slate, not stone, between the gables; the North Bridge corner turret windowed under an ogee bell; the street bows
// rising over their cornice; deeper courses on the faces the Mound sees.
import assert from 'node:assert/strict';
import test,{after} from 'node:test';
import * as THREE from 'three';
import {BALMORAL_COLOURS,BALMORAL_LEVELS,BALMORAL_SILL_COURSES,MANSARD_CHEEK,NE_TURRET,PAIR_BACK,RELIEF_W18,STACK_DEEP,BALMORAL_W19} from '../src/waverley-frontage-balmoral.ts';
import {rgb} from '../src/materials.ts';
import {buildWaverleyScene} from '../src/waverley-scene.ts';
import {createWaverleyGlow} from '../src/waverley-night.ts';
import {Glsl,type Value} from './glsl.ts';
const glsl=new Glsl('');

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

test('wave 18 F1: the street bay gables\' wings are slate-hung behind their stone walls (steep-slope shading), not stone cheeks',()=>{
 assert.ok(MANSARD_CHEEK.ny<.6,'under the night rule\'s dark-roof test');
 // a hung cheek is upright: within 3 m of the bay's axis in plan, both hung faces of its wing (the bay's gable 2.4-4 m across)
 const bays=hotel.bayGables.filter(b=>!b.canted);
 const hung=bays.filter(g=>cheek.filter(q=>Math.hypot(q.x-g.x,q.z-g.z)<4.5&&q.y>top+.5&&Math.abs(q.n[1]-MANSARD_CHEEK.ny)<1e-3).length>=8).length;
 assert.ok(hung>=bays.length*.75,`${hung} of ${bays.length} street bay gables with slate-hung wings`);
});

test('wave 18 F1: the street fronts\' mansard dormers keep a stone face, their cheeks slate-hung',()=>{
 const dormers=hotel.features.filter(f=>f.kind==='dormer'&&(f.n[1]<-.8||f.n[0]>.8));
 assert.ok(dormers.length>=4);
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

test('wave 18 F1: off the street fronts the sill courses stand deeper over sooted soffits',()=>{
 for(const y of BALMORAL_SILL_COURSES){
  // the west face (normal -x): a downward headShade soffit under the course, reaching the course's depth out
  // wave 19 re-pin (deliberate, same 1 mm tolerance): BALMORAL_W19.course drops the course's foot to P+y+0.22-h, the soffit with it
  const soffit=paint.filter(q=>is(q,BALMORAL_COLOURS.headShade)&&Math.abs(q.y-(P+y+.22-BALMORAL_W19.course.h-.01))<1e-3&&q.n[1]<-.99);
  assert.ok(soffit.length>=8,`soffits under the course at P+${y}`);
 }
 assert.ok(RELIEF_W18.course>.3&&RELIEF_W18.shade>.14,'deeper than the street fronts\' 0.3 m course and the texture\'s 0.14 m line');
});

test('wave 18 F1: the bay gables\' paired stacks are slender across their run of flues (no 2 m-deep slabs seen from the side)',()=>{
 const m=built.group.getObjectByName('waverley-frontage-structure') as THREE.Mesh,p=m.geometry.getAttribute('position'),v=new THREE.Vector3();
 const stacks=frontage.hotel.stacks as [number,number][];
 assert.ok(stacks.length>=10);
 let slim=0;
 for(const [a,c] of stacks){const pts:[number,number][]=[];for(let i=a;i<c;i++){v.fromBufferAttribute(p,i).applyMatrix4(m.matrixWorld);pts.push([v.x,v.z]);}
  // the narrowest plan width over all directions
  let thin=Infinity;for(let k=0;k<180;k+=2){const t=k*Math.PI/180,d=pts.map(([x,z])=>x*Math.cos(t)+z*Math.sin(t));thin=Math.min(thin,Math.max(...d)-Math.min(...d));}
  if(thin<=1.4)slim++;
 }
 // the bay gables' paired stacks: two shafts and their shared base on each street bay (the attic and valley stacks keep their depth)
 const bays=hotel.bayGables.filter(b=>!b.canted).length;
 assert.ok(STACK_DEEP<=.55&&slim>=bays*3-2,`${slim} of ${stacks.length} stacks 1.4 m deep or less (the copes 0.15 m proud; wave 6-17 stacks were 2.1 m)`);
});

test('wave 18 F1 night: the corner turret\'s ogee cap takes the west dome\'s grey night fill, not navy, and keeps its own dark trim',()=>{
 const glow=createWaverleyGlow(built.group);glow.setLevel(1);
 try{
  const m=built.group.getObjectByName('waverley-frontage-structure') as THREE.Mesh,src={vertexShader:THREE.ShaderLib.lambert.vertexShader,fragmentShader:THREE.ShaderLib.lambert.fragmentShader,uniforms:{} as Record<string,THREE.IUniform>};
  (m.material as THREE.Material).onBeforeCompile(src as never,undefined as never);
  const cut=(tag:string)=>{const a=src.fragmentShader.indexOf(`// ${tag}-begin`);assert.ok(a>=0,tag);return src.fragmentShader.slice(src.fragmentShader.indexOf('\n',a),src.fragmentShader.indexOf(`// ${tag}-end`,a));};
  const [cx,cz]=hotel.corners.ne,lead=rgb(BALMORAL_COLOURS.lead);
  const at=(h:number,c:readonly number[]=lead)=>{const vars:Record<string,Value>={vStationLampWorld:[cx+1.2,P+h,cz],vColor:[...c],trimHeight:h,trimRadiance:[.004,.003,.002],
   reflectedLight_directDiffuse:[.01,.02,.05],reflectedLight_indirectDiffuse:[.02,.03,.08]};
   glsl.run((cut('balmoral-west-dome')+cut('balmoral-west-dome-diffuse')).replaceAll('reflectedLight.','reflectedLight_'),{vars});return vars;};
  const tr=(v:Record<string,Value>)=>v.trimRadiance as number[],ind=(v:Record<string,Value>)=>v.reflectedLight_indirectDiffuse as number[];
  for(const h of [L.cornice+2.2,L.cornice+6]){const v=at(h);
   const f=ind(v);assert.ok(Math.abs(f[2]!-f[0]!)<1e-6,`the night fill on the cap at ${h} m is grey, not blue ${f}`);
   assert.deepEqual(tr(v),[.004,.003,.002],'its trim lamps untouched');}
  // the turret's stone shaft keeps its blue night fill (not the lead's)
  const f=ind(at(L.cornice+1,rgb(BALMORAL_COLOURS.stone)));assert.ok(f[2]!>f[0]!);
 }finally{glow.setLevel(0);glow.dispose();}
});

test('wave 18 F1 night: the thinner, set-back pairs keep every stack group wave 17 lit at night (markStacks), so none turns navy',()=>{
 // wave 17 marked 22 stack ranges (MEASURED on 7a84404b); at PAIR_BACK 1.25 m the North Bridge bay's pair fell out of its lit group (19)
 assert.ok(PAIR_BACK>1.25);
 assert.ok((frontage.hotel.towerStacks as unknown[]).length>=22,`${(frontage.hotel.towerStacks as unknown[]).length} stack ranges lit`);
});
