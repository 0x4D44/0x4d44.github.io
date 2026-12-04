// Wave 25 (F3/F4, both frontage baselines 023634bf): Waverley Bridge's plate girder face deeper and lit (the plate under the web lit as the
// web, the stiffeners down to its foot); North Bridge's piers finely jointed (no geometry joint quads) under a heavier projecting cap.
import assert from 'node:assert/strict';
import test,{after} from 'node:test';
import * as THREE from 'three';
import {NORTH_BRIDGE,NORTH_PIER,WAVERLEY_BRIDGE,WAVERLEY_GIRDER_PLATE} from '../src/waverley-frontage-bridges.ts';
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

test('wave 25 F3: North Bridge\'s piers carry no geometry joint quads, and their caps stand heavier and prouder over the parapet',()=>{
 for(const pier of frontage.northBridge.piers as {vertices:readonly [number,number];caps:{deck:number;crown:number}[]}[]){
  let joints=0;for(let i=pier.vertices[0];i<pier.vertices[1];i++)if(is(i,NORTH_PIER.jointColour))joints++;
  assert.equal(joints,0,'the paint\'s joints only');
  for(const c of pier.caps){const proud=c.crown-c.deck-NORTH_BRIDGE.parapet;assert.ok(proud>=.35&&proud<.42,`crown ${proud.toFixed(2)} m over the parapet`);}
 }
 assert.ok(NORTH_PIER.cornice>=.5&&NORTH_PIER.capReach-.7>=.2,'a deep cornice overhanging the rustication');
 // pass 2: the cornice's outward faces lit as the shaft's, so the cap reads as a dressed band under the blocking
 for(const pier of frontage.northBridge.piers as {vertices:readonly [number,number];caps:{deck:number;crown:number}[]}[]){let lit=0;
  for(let i=pier.vertices[0];i<pier.vertices[1];i++)if(is(i,NORTH_PIER.dressing)&&SUN.getX(i)===Math.fround(NORTH_PIER.lean)&&pier.caps.some(c=>Math.abs(P.getY(i)-(c.crown-NORTH_PIER.blocking))<.01))lit++;
  assert.ok(lit>=4,`${lit} lit cornice vertices`);}
});
