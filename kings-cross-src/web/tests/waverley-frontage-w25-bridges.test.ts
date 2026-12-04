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
 assert.ok(luma(G.colour)>.8*luma(W.colour.girder)&&luma(G.colour)<=luma(W.colour.girder),'a step under the web');
 const lit=all(G.colour).filter(i=>SUN.getX(i)===Math.fround(W.lean.girder));
 assert.ok(lit.length>=2*4*(Math.round(wb.frame.length/2.2)-1),`${lit.length} lit plate vertices`);
 const drop=all(W.colour.stiffener).map(i=>deck([P.getX(i),P.getZ(i)])-P.getY(i));
 assert.ok(Math.max(...drop)>W.girder+G.drop-.1,`stiffeners to ${Math.max(...drop).toFixed(2)} m under the deck`);
});

test('wave 25 F3: North Bridge\'s piers carry a dark bed joint every course and no geometry perpends, under a heavier, sooty cap',()=>{
 for(const pier of frontage.northBridge.piers as {vertices:readonly [number,number];bottom:number;caps:{deck:number;crown:number}[]}[]){
  const j:number[]=[];for(let i=pier.vertices[0];i<pier.vertices[1];i++)if(is(i,NORTH_PIER.jointColour))j.push(i);
  // pass 2 (the p1 HOLD score: plain dark blocks at native size): bed joints only, each a horizontal strip NORTH_PIER.bedJoint deep
  const ys=[...new Set(j.map(i=>P.getY(i).toFixed(3)))].map(Number).sort((a,b)=>a-b);
  assert.ok(ys.length>=2*6,`${ys.length} joint levels`);
  for(let k=0;k<ys.length;k+=2)assert.ok(Math.abs(ys[k+1]!-ys[k]!-NORTH_PIER.bedJoint)<1e-3,'a bed joint strip, not a perpend');
  assert.ok(NORTH_PIER.bedJoint>=.1,'about 2 px at the near pier');
  for(const c of pier.caps){const proud=c.crown-c.deck-NORTH_BRIDGE.parapet;assert.ok(proud>=.35&&proud<.42,`crown ${proud.toFixed(2)} m over the parapet`);}
  // pass 2: the cornice in the body's sooty stone, unlit
  let cornice=0;for(let i=pier.vertices[0];i<pier.vertices[1];i++)if(is(i,NORTH_PIER.capStone)){cornice++;assert.equal(SUN.getX(i),0,'unlit');}
  assert.ok(cornice>=16,`${cornice} cornice vertices`);
 }
 assert.ok(luma(NORTH_PIER.capStone)<=Math.min(...NORTH_PIER.stone.map(luma)),'a step under the shaft');
 assert.ok(NORTH_PIER.cornice>=.5&&NORTH_PIER.capReach-.7>=.2,'a deep cornice overhanging the rustication');
});

test('wave 25 F4 pass 2: no dark line across the middle of Waverley Bridge\'s girder face; it sits over the plate\'s foot',()=>{
 const W=WAVERLEY_BRIDGE,G=WAVERLEY_GIRDER_PLATE,wb=frontage.waverleyBridge,deck=wb.deck as (p:[number,number])=>number;
 const d=all(WAVERLEY_GIRDER_SHADOW.colour).map(i=>deck([P.getX(i),P.getZ(i)])-P.getY(i));
 assert.ok(d.length>0&&d.every(h=>h>W.girder+G.drop-W.flange-WAVERLEY_GIRDER_SHADOW.flange-.05),`shadow line from ${Math.min(...d).toFixed(2)} m under the deck`);
});
