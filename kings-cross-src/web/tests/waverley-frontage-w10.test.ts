// Wave 10 frontage (F3, F4): North Bridge's parapet blue framing round pale outlined panels, an impost course across each pier at the
// spandrel arcade's springing, the arcade's dark backs; Waverley Bridge's girder shadow lines, its north end pier and the gardens' sixth tree.
import assert from 'node:assert/strict';
import test,{after} from 'node:test';
import * as THREE from 'three';
import {NORTH_ARCADE_BACK,NORTH_ARCADE_BACK_FLAG,WAVERLEY_REAR_COLUMN_NIGHT,NORTH_BRIDGE,NORTH_IMPOST,NORTH_PARAPET,WAVERLEY_BRIDGE,WAVERLEY_BRIDGE_END,WAVERLEY_BRIDGE_GARDEN,WAVERLEY_GIRDER_PLATE,WAVERLEY_GIRDER_SHADOW} from '../src/waverley-frontage-bridges.ts';
import {rgb} from '../src/materials.ts';
import {buildWaverleyScene,waverleyTrackSegments} from '../src/waverley-scene.ts';
import {unpackWaverleyScene} from '../../core/waverley-data.ts';
import sceneFile from '../src/data/waverley-scene.json' with {type:'json'};

type Pt=[number,number];
const built=buildWaverleyScene({lighting:false});
after(()=>built.dispose());
const frontage=built.group.getObjectByName('waverley-frontage')!.userData.frontage;
const mesh=built.group.getObjectByName('waverley-frontage-structure') as THREE.Mesh,g=mesh.geometry;
const P=g.getAttribute('position'),C=g.getAttribute('color'),N=g.getAttribute('normal'),SUN=g.getAttribute('bridgeSun');
const is=(i:number,hex:number)=>{const c=rgb(hex);return Math.abs(C.getX(i)-c[0]!)<1e-3&&Math.abs(C.getY(i)-c[1]!)<1e-3&&Math.abs(C.getZ(i)-c[2]!)<1e-3;};
const all=(hex:number)=>Array.from({length:P.count},(_,i)=>i).filter(i=>is(i,hex));
const luma=([r,g,b]:readonly number[])=>.2126*r!+.7152*g!+.0722*b!;
const segDist=(x:number,z:number,a:Pt,b:Pt)=>{const dx=b[0]-a[0],dz=b[1]-a[1],t=Math.max(0,Math.min(1,((x-a[0])*dx+(z-a[1])*dz)/(dx*dx+dz*dz||1)));return Math.hypot(x-a[0]-t*dx,z-a[1]-t*dz);};

test('wave 10 F3: North Bridge\'s parapet is blue framing round pale panels, each outlined dark, its outward faces lit (R-wv2-a2)',()=>{
 const frame=rgb(NORTH_PARAPET.frame),panel=rgb(NORTH_PARAPET.panel),border=rgb(NORTH_PARAPET.border);
 assert.ok(frame[2]!>frame[0]!*1.3&&luma(frame)>.2,'a mid blue frame, not navy');
 assert.ok(luma(panel)>luma(frame)&&luma(border)<.05,'pale panels in a dark outline');
 assert.equal(all(0x2a3b5a).length,0,'no navy posts left');
 const nb=frontage.northBridge,f=nb.frame;
 for(const hex of [NORTH_PARAPET.frame,NORTH_PARAPET.panel,NORTH_PARAPET.border]){const v=all(hex).filter(i=>i>=nb.archEnd);
  assert.ok(v.length>2000,`${v.length} parapet vertices of ${hex.toString(16)}`);
  // the outward (west or east) faces take the extra sun
  const a=f.at(f.length/2,0),c=f.at(f.length/2,1),ax=[c[0]-a[0],c[1]-a[1]].map(q=>q/Math.hypot(c[0]-a[0],c[1]-a[1]));
  const out=v.filter(i=>{const m=f.at(f.length/2,.5),west=(P.getX(i)-m[0])*ax[0]!+(P.getZ(i)-m[1])*ax[1]!<0;return (N.getX(i)*ax[0]!+N.getZ(i)*ax[1]!)*(west?-1:1)>.9;});
  assert.ok(out.length>100&&out.every(i=>Math.abs(SUN.getX(i)-NORTH_PARAPET.lean)<1e-6),`${out.length} outward faces lit`);}
});

test('wave 10 F3: each pier carries a pale impost course at the spandrel arcade\'s springing, prouder than the shaft and lit',()=>{
 const nb=frontage.northBridge,I=NORTH_IMPOST;
 assert.ok(luma(rgb(I.colour))>luma(rgb(0xa29f95)),'paler than the wave-8 springing course');
 for(const [k,pier] of (nb.piers as {vertices:readonly [number,number];caps:{deck:number}[]}[]).entries()){
  const v=Array.from({length:pier.vertices[1]-pier.vertices[0]},(_,j)=>pier.vertices[0]+j).filter(i=>is(i,I.colour));
  for(const c of pier.caps){const y=c.deck-NORTH_BRIDGE.deckDepth-I.drop;
   assert.ok(v.some(i=>Math.abs(P.getY(i)-(y+I.depth/2))<1e-3)&&v.some(i=>Math.abs(P.getY(i)-(y-I.depth/2))<1e-3),`pier ${k}: the course about ${y.toFixed(2)}`);}
  assert.ok(v.some(i=>SUN.getX(i)===Math.fround(I.lean)),`pier ${k}: its face lit`);
 }
});

test('wave 10 F3: the outer girders\' spandrel arcade has a dark grey-blue back behind its openings',()=>{
 // fix 1 (p2 LAND score: pure black at noon): dark grey-blue, lit by the fill's extra sun (was: near black, luma < 0.012)
 const back=rgb(NORTH_ARCADE_BACK.colour);assert.ok(luma(back)>.03&&luma(back)<.1&&back[2]!>back[0]!,'dark grey-blue, not black');
 const v=all(NORTH_ARCADE_BACK.colour).filter(i=>i<frontage.northBridge.archEnd);
 assert.ok(v.length>=3*2*20*2,`${v.length} back-plate vertices (3 spans, 2 sides)`);
 // facing outward only, so the platforms under the bridge see through the arcade (pass 2: a black band from wv-platform-signal)
 const f=frontage.northBridge.frame,m=f.at(f.length/2,.5),a=f.at(f.length/2,0),c=f.at(f.length/2,1),ax=[c[0]-a[0],c[1]-a[1]];
 assert.ok(v.every(i=>Math.abs(SUN.getX(i)-NORTH_ARCADE_BACK.lean)<1e-6),'it takes the fill\'s extra sun');
 for(const i of v){const west=(P.getX(i)-m[0])*ax[0]!+(P.getZ(i)-m[1])*ax[1]!<0,o=(N.getX(i)*ax[0]!+N.getZ(i)*ax[1]!)*(west?-1:1);assert.ok(o>0,'an outward face');}
});

test('wave 10 F4: Waverley Bridge\'s girder face carries solid shadow bands under the cornice and over the flange',()=>{
 const G=WAVERLEY_GIRDER_SHADOW;assert.ok(G.top>=.14&&G.flange>=.12,'two pixels or more from the Mound');
 assert.ok(luma(rgb(G.colour))<.5*luma(rgb(WAVERLEY_BRIDGE.colour.stiffener)),'darker than the stiffeners');
 const f=frontage.waverleyBridge.frame,deck=frontage.waverleyBridge.deck as (p:Pt)=>number,count=Math.round(f.length/2.2);
 const v=[...all(G.colour),...all(WAVERLEY_BRIDGE.colour.soffit).filter(i=>{const h=P.getY(i)-deck([P.getX(i),P.getZ(i)]);return h>-WAVERLEY_BRIDGE.cornice-G.top-.03&&h<-WAVERLEY_BRIDGE.cornice+.03;})];
 assert.ok(all(G.colour).length>=24*2*(count-1)&&v.length>=24*2*2*(count-1),`${v.length} shadow-band vertices`);
 // fix 3 (p2 LAND score: dotted lines): each band at least 0.08 m in front of the web's face, so depth cannot fight it at the Mound's range
 const side=(x:number,z:number)=>Math.min(...[f.west,f.east].map((l:Pt[])=>Math.min(...l.slice(1).map((q,k)=>segDist(x,z,l[k]!,q)))));
 const out=v.map(i=>side(P.getX(i),P.getZ(i)));
 assert.ok(out.every(d=>d>.1-1e-3)&&out.filter(d=>d>.2).length>=v.length/2-1,'front faces 0.1 m before the web face (0.11 m out)');
 // the flange line sits on the web just over the flange
 // re-pinned wave 25 pass 2 (deliberate, same tolerance; the w25 bridges p1 HOLD score: the line read as a 3 px dark seam across the middle
 // of the deepened girder face, Mound y 460-462): it now sits over the plate's foot (WAVERLEY_GIRDER_PLATE.drop under the girder's), was
 // over the girder's own foot
 const over=v.map(i=>P.getY(i)-deck([P.getX(i),P.getZ(i)])+WAVERLEY_BRIDGE.girder+WAVERLEY_GIRDER_PLATE.drop);
 assert.ok(over.some(h=>Math.abs(h-WAVERLEY_BRIDGE.flange)<.05)&&over.every(h=>h>WAVERLEY_BRIDGE.flange-.05),'over the flange');
});

test('wave 10 F4: Waverley Bridge\'s north end is cased in a stone end pier, kept above the train envelope',()=>{
 const E=WAVERLEY_BRIDGE_END,wb=frontage.waverleyBridge,f=wb.frame,end=wb.end as {low:number;high:number};
 assert.ok(end&&end.high-end.low>WAVERLEY_BRIDGE.girder+WAVERLEY_BRIDGE.parapet,'girder to over the parapet');
 const v=all(E.stone).filter(i=>Math.hypot(P.getX(i)-f.at(0,.5)[0],P.getZ(i)-f.at(0,.5)[1])<f.width(0)/2+2);
 assert.ok(v.length>=48,`${v.length} end-pier vertices`);
 const tracks=waverleyTrackSegments(unpackWaverleyScene(sceneFile as never));
 for(const i of v){const x=P.getX(i),z=P.getZ(i);if(tracks.some(s=>segDist(x,z,[s[0],s[1]],[s[2],s[3]])<1.6))assert.ok(P.getY(i)>3.9,`end pier at ${P.getY(i).toFixed(2)} over a track`);}
});

test('wave 10 F4: a sixth garden tree stands behind the bridge\'s north end, in the garden\'s dark green',()=>{
 assert.equal(WAVERLEY_BRIDGE_GARDEN.trees.length,6);
 assert.equal(frontage.waverleyBridge.garden.length,6);
 // fix 4: the sixth crown takes a garden tree's leaf, not an olive-khaki one
 const crowns=built.group.getObjectByName('waverley-bridge-garden-crowns') as THREE.InstancedMesh,c=new THREE.Color(),d=new THREE.Color();
 crowns.getColorAt(5,c);crowns.getColorAt(0,d);assert.ok(c.equals(d),'the same leaf as the first garden tree');
 assert.ok(c.g>1.5*c.b&&c.r<c.g*.75,`green, not khaki: ${c.toArray().map(v=>v.toFixed(3))}`);
});

test('wave 10 fix 2 (night): the arcade backs are flagged and not drawn after dark, so the east span\'s warm glow reads through; by day the program has no such code',()=>{
 const flag=g.getAttribute('rearColumn'),v=all(NORTH_ARCADE_BACK.colour).filter(i=>i<frontage.northBridge.archEnd);
 assert.ok(v.length>0&&v.every(i=>flag.getX(i)===NORTH_ARCADE_BACK_FLAG),'every back-plate vertex flagged');
 let flagged=0;for(let i=0;i<flag.count;i++)if(flag.getX(i)===NORTH_ARCADE_BACK_FLAG)flagged++;assert.equal(flagged,v.length,'only they');
 const compile=(level:number)=>{WAVERLEY_REAR_COLUMN_NIGHT.level.value=level;const sh={uniforms:{},vertexShader:THREE.ShaderLib.lambert!.vertexShader,fragmentShader:THREE.ShaderLib.lambert!.fragmentShader};
  (mesh.material as THREE.Material).onBeforeCompile(sh as never,undefined as never);WAVERLEY_REAR_COLUMN_NIGHT.level.value=0;return sh.fragmentShader;};
 assert.doesNotMatch(compile(0),/discard/,'the day program keeps its bytes');
 assert.match(compile(1),/if\(vRearColumn>1\.5\)discard;/,'dropped after dark');
});
