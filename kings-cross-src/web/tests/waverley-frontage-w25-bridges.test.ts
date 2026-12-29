// Wave 25 (F3/F4, both frontage baselines 023634bf): Waverley Bridge's plate girder face deeper and lit (the plate under the web lit as the
// web, the stiffeners down to its foot); North Bridge's piers finely jointed (no geometry joint quads) under a heavier projecting cap.
import assert from 'node:assert/strict';
import test,{after} from 'node:test';
import * as THREE from 'three';
import {NORTH_BRIDGE,NORTH_PIER,WAVERLEY_BRIDGE,WAVERLEY_GIRDER_PLATE,WAVERLEY_GIRDER_SHADOW} from '../src/waverley-frontage-bridges.ts';
import {rgb} from '../src/materials.ts';
import {buildWaverleyScene} from '../src/waverley-scene.ts';

const built=buildWaverleyScene({lighting:false});
after(()=>built.dispose());
const frontage=built.group.getObjectByName('waverley-frontage')!.userData.frontage;
const g=(built.group.getObjectByName('waverley-frontage-structure') as THREE.Mesh).geometry;
const P=g.getAttribute('position'),C=g.getAttribute('color'),SUN=g.getAttribute('bridgeSun');
const is=(i:number,hex:number)=>{const c=rgb(hex);return Math.abs(C.getX(i)-c[0]!)<1e-3&&Math.abs(C.getY(i)-c[1]!)<1e-3&&Math.abs(C.getZ(i)-c[2]!)<1e-3;};
const all=(hex:number)=>Array.from({length:P.count},(_,i)=>i).filter(i=>is(i,hex));
const luma=(h:number)=>{const [r,gg,b]=rgb(h);return .2126*r!+.7152*gg!+.0722*b!;};

test('wave 25 F4: Waverley Bridge\'s plate is a lit lower web, a tan near the web\'s, and the stiffeners run down it to its foot',()=>{
 const G=WAVERLEY_GIRDER_PLATE,W=WAVERLEY_BRIDGE,wb=frontage.waverleyBridge,deck=wb.deck as (p:[number,number])=>number;
 // pass 3 (the p2 HOLD score: a seam where the darker plate met the web): the web's tone
 assert.ok(Math.abs(luma(G.colour)-luma(W.colour.girder))<.01&&(G.colour as number)!==(W.colour.girder as number),'the web\'s tone, its own colour');
 const lit=all(G.colour).filter(i=>SUN.getX(i)===Math.fround(W.lean.girder));
 assert.ok(lit.length>=2*4*(Math.round(wb.frame.length/2.2)-1),`${lit.length} lit plate vertices`);
 const drop=all(W.colour.stiffener).map(i=>deck([P.getX(i),P.getZ(i)])-P.getY(i));
 assert.ok(Math.max(...drop)>W.girder+G.drop-.1,`stiffeners to ${Math.max(...drop).toFixed(2)} m under the deck`);
});

test('wave 25 F3: North Bridge\'s piers carry a dark bed joint every course and staggered perpends, under a heavier cap lit as the shaft',()=>{
 for(const pier of frontage.northBridge.piers as {vertices:readonly [number,number];bottom:number;caps:{deck:number;crown:number}[]}[]){
  const j:number[]=[];for(let i=pier.vertices[0];i<pier.vertices[1];i++)if(is(i,NORTH_PIER.jointColour))j.push(i);
  // pass 2 (the p1 HOLD score: plain dark blocks at native size): bed joints only, each a horizontal strip NORTH_PIER.joint deep
  // a bed joint vertex lies joint/2 over or under a course line (every 0.64 m from the pier's foot)
  const beds=j.filter(i=>{const r=(P.getY(i)-pier.bottom)/.64,n=Math.round(r);return n>0&&Math.abs(Math.abs(P.getY(i)-pier.bottom-.64*n)-NORTH_PIER.joint/2)<1e-3;});
  assert.ok(beds.length>=4*6,`${beds.length} bed joint vertices`);
  // pass 3 (the p2 HOLD score: without perpends the piers read as stripes): perpends back, so more joint vertices than the beds alone
  assert.ok(j.length>=beds.length+4*6,`${j.length-beds.length} perpend vertices`);
  assert.ok(NORTH_PIER.joint>=.1,'about 2 px at the near pier');
  // pass 3b: the crown back under wave 7's pinned 0.2 m over the parapet (pass 1-3's 0.4 broke it), the cap still 0.84 m deep
  for(const c of pier.caps){const proud=c.crown-c.deck-NORTH_BRIDGE.parapet;assert.ok(proud>.67&&proud<.77,/* re-pinned W55 (the owner's ruling of 2026-12-29: the photo wins on North Bridge's pier tops: R-wv2-c2 and R-wv1-a stand them 0.55-0.72 m over the parapet): was 0.1-0.2 */`crown ${proud.toFixed(2)} m over the parapet`);}
  assert.ok(NORTH_PIER.cornice+NORTH_PIER.blocking>=.8,'a heavy cap');
  // pass 3 (the p2 HOLD score: the unlit cap a near-black slab): the cornice in the shaft's tone, its outward faces lit as the shaft's
  let cornice=0,lit=0;for(let i=pier.vertices[0];i<pier.vertices[1];i++)if(is(i,NORTH_PIER.capStone)){cornice++;if(SUN.getX(i)===Math.fround(NORTH_PIER.capLean))lit++;}
  assert.ok(cornice>=16&&lit>=8,`${cornice} cornice vertices, ${lit} lit`);
 }
 assert.ok(NORTH_PIER.capLean>0&&NORTH_PIER.capLean<NORTH_PIER.lean,'lit, a little less than the shaft');
 assert.ok(luma(NORTH_PIER.capStone)>=Math.min(...NORTH_PIER.stone.map(luma))&&luma(NORTH_PIER.capStone)<=1.1*Math.max(...NORTH_PIER.stone.map(luma)),'the shaft\'s tone, not darker');
 assert.ok(NORTH_PIER.cornice>=.5&&NORTH_PIER.capReach>=.8&&NORTH_PIER.blockReach>.65,'a deep cornice to the footprint\'s reach, the blocking past the shaft');
});

test('wave 25 F4 pass 2: no dark line across the middle of Waverley Bridge\'s girder face; it sits over the plate\'s foot',()=>{
 const W=WAVERLEY_BRIDGE,G=WAVERLEY_GIRDER_PLATE,wb=frontage.waverleyBridge,deck=wb.deck as (p:[number,number])=>number;
 const d=all(WAVERLEY_GIRDER_SHADOW.colour).map(i=>deck([P.getX(i),P.getZ(i)])-P.getY(i));
 assert.ok(d.length>0&&d.every(h=>h>W.girder+G.drop-W.flange-WAVERLEY_GIRDER_SHADOW.flange-.05),`shadow line from ${Math.min(...d).toFixed(2)} m under the deck`);
});

test('wave 25 F4 pass 3: the bottom flange between the web and the plate stands no prouder than the web\'s face',()=>{
 const f=frontage.waverleyBridge.frame,sides=[f.west,f.east] as [number,number][][];
 const seg=(x:number,z:number,a:[number,number],b:[number,number])=>{const dx=b[0]-a[0],dz=b[1]-a[1],t=Math.max(0,Math.min(1,((x-a[0])*dx+(z-a[1])*dz)/(dx*dx+dz*dz||1)));return Math.hypot(x-a[0]-t*dx,z-a[1]-t*dz);};
 const out=(i:number)=>Math.min(...sides.map(l=>Math.min(...l.slice(1).map((q,k)=>seg(P.getX(i),P.getZ(i),l[k]!,q)))));
 const v=all(WAVERLEY_BRIDGE.colour.flange).filter(i=>{const x=P.getX(i),z=P.getZ(i);return sides.some(l=>l.slice(1).some((q,k)=>seg(x,z,l[k]!,q)<.5));});
 assert.ok(v.length>0&&v.every(i=>out(i)<=.11+1e-3),`flange ${Math.max(...v.map(out)).toFixed(3)} m out`);
});
