// Wave 23 Balmoral clock-tower crown (F2; owner ruling 2026-12-02 20:11, both frontage baselines d752f33c, wv-waverley-bridge-mound
// against R-wv2-b, wv-balmoral-east-end against R-wv2-a): a balustraded platform, a broad lead ogee dome about 55-60% of the clock
// stage's width, a lantern and finial; polygonal corner turrets under domed ogee caps; a framed, Dutch-gabled head over each dial.
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import test,{after} from 'node:test';
import * as THREE from 'three';
import {BALMORAL_COLOURS,BALMORAL_LEVELS,towerFrame} from '../src/waverley-frontage-balmoral.ts';
import {rgb} from '../src/materials.ts';
import {buildWaverleyScene} from '../src/waverley-scene.ts';

type Pt=[number,number];
const data=JSON.parse(readFileSync(new URL('../src/data/waverley-frontage.json',import.meta.url),'utf8'));
const built=buildWaverleyScene({lighting:false});
after(()=>built.dispose());
const P=built.group.getObjectByName('waverley-frontage')!.userData.frontage.P as number;
const T=BALMORAL_LEVELS.tower,{centre,along,back,half}=towerFrame(data.balmoral.ring.map((p:number[])=>[p[0],p[1]] as Pt));
type V={x:number;y:number;z:number;c:number[]};
const verts=(name:string):V[]=>{const m=built.group.getObjectByName(name) as THREE.Mesh,p=m.geometry.getAttribute('position'),c=m.geometry.getAttribute('color'),out:V[]=[];const v=new THREE.Vector3();
 for(let i=0;i<p.count;i++){v.fromBufferAttribute(p,i).applyMatrix4(m.matrixWorld);out.push({x:v.x,y:v.y,z:v.z,c:c?[c.getX(i),c.getY(i),c.getZ(i)]:[1,1,1]});}return out;};
const spire=verts('waverley-balmoral-spire-and-hands').filter(q=>Math.hypot(q.x-centre[0],q.z-centre[1])<6);
const paint=verts('waverley-frontage-structure');
const is=(q:V,hex:number)=>q.c.every((v,i)=>Math.abs(v-rgb(hex)[i]!)<1e-3);
const rad=(q:V)=>Math.hypot(q.x-centre[0],q.z-centre[1]);
const rAt=(y0:number,y1:number)=>Math.max(...spire.filter(q=>q.y>=P+y0-1e-6&&q.y<=P+y1+1e-6&&is(q,BALMORAL_COLOURS.lead)).map(rad));
// the clock stage's width as the frozen Mound view sees it (tools/tests/frozen-waverley-cameras.json wv-waverley-bridge-mound): both
// faces in oblique view, their widths across the line of sight added (about 15.8 m; x 93-204 of the frozen view MEASURED)
const mound=[-296.39,122.87],sight=[centre[0]-mound[0]!,centre[1]-mound[1]!],sl=Math.hypot(sight[0]!,sight[1]!),across=[-sight[1]!/sl,sight[0]!/sl];
const stageSeen=2*half[0]*Math.abs(along[0]*across[0]!+along[2]*across[1]!)+2*half[1]*Math.abs(back[0]*across[0]!+back[2]*across[1]!);

test('wave 23 F2: a broad lead ogee dome, 55-65% of the stage face\'s width at its shoulder, as tall as it is half wide and more',()=>{
 const shoulder=rAt(T.cornice,T.cornice+1.6),h=T.dome-T.cornice;
 // Re-pinned (Waverley wave 24 crown2, F2, deliberately under the lead ruling of 2026-12-03 03:15, itself under the owner's broad-crown ruling of 2026-12-02 20:11: the clock-gable rise 1.0 m or more, R-wv2-b's heads about P+48.4, ASSUMED; the dome's width measured as 55-60% of the 12.8 m stage face; same tolerances otherwise): was 55-65% of the stage's seen width (about 15.8 m), now of its 12.8 m face, the same band
 // Re-pinned again (Waverley wave 29 frontage, F2, deliberately under the wave-29 brief, itself under the owner's broad-crown ruling of 2026-12-02 20:11: both 47e0174d baselines MEASURED the dome at 43% of the clock stage as the Mound sees it, x 123-175 on x 88-208, and the brief asks for 55-60% of that seen width): back to wave 23's measure, 55-65% of the stage's seen width (about 15.8 m), the same band; the 12.8 m face no longer bounds it
 const stageFace=2*Math.max(...half);void stageFace;
 assert.ok(2*shoulder>=.55*stageSeen&&2*shoulder<=.65*stageSeen,`dome ${(2*shoulder).toFixed(1)} m across on a ${stageSeen.toFixed(1)} m seen stage`);
 assert.ok(shoulder<=Math.min(...half)-.5,'the dome stands inside the stage\'s faces');
 assert.ok(h>=shoulder,`a ${h.toFixed(1)} m dome on a ${shoulder.toFixed(2)} m shoulder`);
 // the ogee: by 60% of its height drawn in to under 70% of the shoulder, and its neck under a quarter of it
 assert.ok(rAt(T.cornice+.6*h,T.cornice+.62*h)<.7*shoulder,'a concave upper dome');
 assert.ok(rAt(T.dome-.05,T.dome)<.25*shoulder,'a narrow neck under the lantern');
 // a lantern and finial over it, to the published top
 assert.ok(T.top-T.dome>=2.5,'a lantern, cap and finial at least 2.5 m over the neck');
 assert.ok(Math.abs(Math.max(...spire.map(q=>q.y))-(P+T.top))<1e-3,'to the published 58 m');
});

test('wave 23 F2: the dome stands on a balustraded platform: a plinth on the stage, 24 or more balusters round the dome\'s foot, a rail',()=>{
 const [l0,l1]=T.lantern;
 assert.ok(Math.abs(l0-T.stage)<1e-6&&Math.abs(l1-T.cornice)<1e-6&&l1-l0>=1.2,'the platform runs from the stage to the dome\'s foot');
 // Re-pinned (Waverley wave 29 frontage, F2, deliberately under the wave-29 brief and the owner's broad-crown ruling of 2026-12-02 20:11: the dome 9.9 m across needs the balustrade out on a 5.75 m ring to keep the walk round it; same count and walk): balusters found 5.4-6.0 m out (was 4.9-5.4)
 const bal=paint.filter(q=>is(q,BALMORAL_COLOURS.stone)&&Math.abs(q.y-(P+l1-.15))<1e-3&&rad(q)>5.4&&rad(q)<6.0);
 const dirs=new Set(bal.map(q=>Math.round(Math.atan2(q.z-centre[1],q.x-centre[0])/(Math.PI/16))));
 assert.ok(dirs.size>=24,`${dirs.size} balusters`);
 assert.ok(paint.some(q=>is(q,BALMORAL_COLOURS.cornice)&&Math.abs(q.y-(P+l1))<1e-3&&rad(q)>5.2),'a pale rail over them');
 // Re-pinned (Waverley wave 24 crown2, F2, deliberately under the lead ruling of 2026-12-03 03:15, itself under the owner's broad-crown ruling of 2026-12-02 20:11: the clock-gable rise 1.0 m or more, R-wv2-b's heads about P+48.4, ASSUMED; the dome's width measured as 55-60% of the 12.8 m stage face; same tolerances otherwise): the narrower dome stands inside the rail with a walk round its foot (was: it swelled out to within 0.6 m of the rail)
 assert.ok(rAt(T.cornice,T.cornice+1.6)<Math.min(...bal.map(rad))-.6,'the dome stands inside the rail, a walk round its foot');
});

test('wave 23 F2: the corner turrets carry domed ogee caps: full at mid-height, not cones, their points beside the dome\'s shoulder',()=>{
 for(const [s,t] of [[-1,-1],[1,-1],[1,1],[-1,1]]){
  const ax=[centre[0]+along[0]*s!*(half[0]-.3)+back[0]*t!*(half[1]-.3),centre[1]+along[2]*s!*(half[0]-.3)+back[2]*t!*(half[1]-.3)];
  const cap=paint.filter(q=>is(q,BALMORAL_COLOURS.lead)&&Math.hypot(q.x-ax[0]!,q.z-ax[1]!)<1.5&&q.y>=P+T.turret-1e-3);
  const r=(y:number)=>Math.max(...cap.filter(q=>Math.abs(q.y-(P+y))<1e-3).map(q=>Math.hypot(q.x-ax[0]!,q.z-ax[1]!)));
  const shaft=.9,bulb=r(T.turret+.6),tip=Math.max(...cap.map(q=>q.y))-P;
  // a cone from the bulb to the point would be at about 70% of the bulb a third of the way up; the dome still holds 90%
  assert.ok(bulb>=shaft+.2&&r(T.turret+1.25)>=.9*shaft,`a dome ${bulb.toFixed(2)} m out, ${r(T.turret+1.25).toFixed(2)} m at 1.25 m up`);
  assert.ok(T.turret-T.stage>=1,'the turrets carried a metre or more over the stage cornice');
  assert.ok(tip<=T.cornice+.5*(T.dome-T.cornice),`the point at P+${tip.toFixed(2)}, under the dome's mid-height`);
 }
});

test('wave 23 F2: each dial stands in a framed bay: pilasters each side and a Dutch-gabled head 2.5 m or more over the stage',()=>{
 const faces:[number[],number[],number][]=[[[-back[0],-back[2]],[along[0],along[2]],half[1]],[[back[0],back[2]],[along[0],along[2]],half[1]],[[-along[0],-along[2]],[back[0],back[2]],half[0]],[[along[0],along[2]],[back[0],back[2]],half[0]]];
 assert.ok(T.gable-T.stage>=2.5,'a tall head');
 for(const [n,r,dist] of faces){
  const local=(q:V)=>{const dx=q.x-centre[0],dz=q.z-centre[1];return [dx*n[0]!+dz*n[1]!-dist,dx*r[0]!+dz*r[1]!];};
  const head=paint.filter(q=>is(q,BALMORAL_COLOURS.stone)&&q.y>P+T.stage+.5&&Math.abs(local(q)[0]!-.32)<.02);
  assert.ok(head.length>0&&Math.abs(Math.max(...head.map(q=>q.y))-(P+T.gable))<1e-3,'the head\'s front face to its apex');
  // its outline narrows from the shoulders to the neck: the Dutch gable's sweep
  const w=(y:number)=>Math.max(...head.filter(q=>Math.abs(q.y-(P+y))<.02).map(q=>Math.abs(local(q)[1]!)));
  assert.ok(w(T.stage+.75)>=2.4&&w(T.stage+1.75)<=1.35,'shoulders, then a neck');
  for(const k of [-1,1]){
   const pil=paint.filter(q=>is(q,BALMORAL_COLOURS.stone)&&Math.abs(local(q)[0]!-.34)<.02&&Math.abs(local(q)[1]!-k*2.3)<.25&&q.y<P+T.stage-.3&&q.y>P+T.corbel+1);
   assert.ok(pil.length>0&&Math.max(...pil.map(q=>q.y))-Math.min(...pil.map(q=>q.y))>=4,`a pilaster at ${k} on the face`);
  }
 }
});

// Waverley wave 24 crown p1 HOLD pass 2: the narrower dome must still show the east end as much lead as wave 23's broad one did beside the
// clock heads. MEASURED at the frozen wv-balmoral-east-end, lead pixels in x 600-720 y 140-215: wave 23 751, a 3.6 m shoulder 697
test('wave 24 F2: the dome\'s shoulder full enough (3.8 m or more) that the east end sees at least wave 23\'s lead beside the clock heads',()=>{
 const shoulder=rAt(T.cornice,T.cornice+1.6);
 assert.ok(shoulder>=3.8,`the shoulder ${shoulder.toFixed(2)} m round`);
});
