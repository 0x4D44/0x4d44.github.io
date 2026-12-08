// Waverley wave 27, city (C3, C6; both city baselines on 1abe832f): the Castle crag lifted to R-wv3-a's lit rock/walls ratio, no scrub
// or lit ramp up the west curtain's foot, the block before the curtain left out; the castle belt grouped into specimen trees with
// trunks, a park tree before the far blocks; the Scott lawn's near bands faded and its value lifted, its near path joints rounded
// and its tarmac edged, the East gardens' near crowns opened; the panorama's grass bladed (web/src/waverley-city.ts CASTLE_BASALT,
// CASTLE_FRONT_IDS, CALTON_LAWN; waverley-city-ground.ts BELT_SPECIMEN, EDGE_SPECIMEN, LAWN_MOWN, GARDEN_PATH_CURVE, GARDEN_PATHS;
// waverley-city-trees.ts EAST_OPEN).
import test,{after} from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import {buildWaverleyScene} from '../src/waverley-scene.ts';
import * as C from '../src/waverley-city.ts';
import * as G from '../src/waverley-city-ground.ts';
import * as Tr from '../src/waverley-city-trees.ts';
import {w45LimbCount} from '../src/waverley-gardens-w45.ts';
import {unpackWaverleyScene} from '../../core/waverley-data.ts';
import sceneFile from '../src/data/waverley-scene.json' with {type:'json'};

const scene=buildWaverleyScene({lighting:false}),data=unpackWaverleyScene(sceneFile),T=scene.terrain;
after(()=>scene.dispose());
const compile=(m:THREE.Material,lib:'lambert'='lambert')=>{const sh={vertexShader:THREE.ShaderLib[lib].vertexShader,fragmentShader:THREE.ShaderLib[lib].fragmentShader,uniforms:{} as Record<string,THREE.IUniform>};
 m.onBeforeCompile(sh as never,undefined as never);return sh;};
const shOf=(name:string)=>{const m=scene.group.getObjectByName(name) as THREE.Mesh|undefined;assert.ok(m,name);return compile(m.material as THREE.Material);};
const X=G as unknown as Record<string,unknown>,K=C as unknown as Record<string,unknown>;
const trees=G.placeTrees(T,new G.Footprints([...data.buildings,...data.roofs].map(b=>b.outer)));
const cam=new THREE.PerspectiveCamera(45,1280/800,.1,5000);cam.position.set(-600,12.4,30);cam.lookAt(-595,80,372);cam.updateMatrixWorld();cam.updateProjectionMatrix();
const px=(x:number,y:number,z:number)=>{const p=new THREE.Vector3(x,y,z).project(cam);return [(p.x+1)*640,(1-p.y)*400];};

test('W27 C6: the crag\'s albedo lifted, warm-neutral; no ledge scrub up the west curtain\'s foot and the rock there in its shade',()=>{
 const B=C.CASTLE_BASALT as unknown as {tone:readonly number[];fill:number;scrub:{top?:readonly number[];topRock?:number}};
 const [r,g,b]=B.tone,l=.2126*r+.7152*g+.0722*b;
 // re-pinned W31 (deliberately; the wave-31 brief and both city baselines on 9f1ab05b: the lit crag ~104-110 luma, close to the
 // walls' ~129, where R-wv3-a's basalt sits clearly under the masonry, warmer grey-brown): the albedo window, 10 wide as before,
 // moved down to 85-95 (the W24 floor 84 under it) and red over blue up to 12 (was 100-110 and 6)
 assert.ok(l>=85&&l<=95&&r>=g&&g>=b&&r-b<=12,`albedo luma ${l.toFixed(0)} (1abe832f: 89; 9f1ab05b: 107), red >= green >= blue`);
 assert.ok(B.scrub.top&&B.scrub.top[0]>=60&&B.scrub.top[1]<=77&&B.scrub.topRock!==undefined&&B.scrub.topRock<1,'scrub.top under the ramp\'s 77-81 m');
 for(const name of ['waverley-castle-crag','waverley-ground-cover']){const fs=shOf(name).fragmentShader;
  assert.ok(fs.includes(`scL *= 1.0 - smoothstep( ${B.scrub.top[0].toFixed(1)}, ${B.scrub.top[1].toFixed(1)}, w.y );`),`${name}: the scrub's top`);
  assert.ok(fs.includes(`rock *= mix( 1.0, ${B.scrub.topRock.toFixed(2)}, smoothstep(`),`${name}: the ramp in shade`);}
});

test('W27 C1/C6: the city block standing before the west curtain is left out, and only it',()=>{
 const ids=K.CASTLE_FRONT_IDS as readonly string[]|undefined;assert.ok(ids,'CASTLE_FRONT_IDS');
 assert.deepEqual([...ids],['way/1156940131']);assert.ok(C.WAVERLEY_CITY_OMIT_IDS.includes('way/1156940131'));
 const b=data.buildings.find(q=>q.id==='way/1156940131')!;assert.ok(b&&C.inCastle([b.outer[0][0],b.outer[0][1]]),'on Castle Rock');
});

test('W27 C3: the castle belt grouped into specimen trees, each one leaf colour, with a trunk under its front crown',()=>{
 const S=X.BELT_SPECIMEN as {cell:number;pull:number;edge:number;thick:number}|undefined;assert.ok(S,'BELT_SPECIMEN');
 // re-pinned W31 (deliberate; both city baselines on 9f1ab05b: the belt still "a continuous wall of small cut-out blob crowns"): the
 // belt's crowns are gathered into big park trees (BELT_CANOPY), each its own specimen with its trunk; the grouping below holds for the
 // crowns left ungathered. MEASURED (Node): 39 park trees and 26 crowns in 15 groups, where 9f1ab05b had 153 crowns in 19 groups
 type Gt={group?:{seed:number;shade:number};trunk?:true;canopy?:true};
 const all=trees.filter(t=>t.hung&&t.kind==='wood'),belt=all.filter(t=>!(t as Gt).canopy);assert.ok(all.length>=50&&all.length-belt.length>=30,`${all.length} belt trees`);
 assert.ok(all.every(t=>(t as Gt).group),'every belt crown in a group');
 const groups=new Map<number,typeof belt>();for(const t of all){const k=(t as Gt).group!.seed;groups.set(k,[...(groups.get(k)??[]),t]);}
 assert.ok(all.filter(t=>(t as Gt).canopy).every(t=>groups.get((t as Gt).group!.seed)!.length===1),'a park tree its own specimen');
 assert.ok(groups.size>=15&&groups.size<=all.length,`${groups.size} specimen trees of ${all.length} crowns`);
 assert.ok(belt.some(t=>(t as Gt).group!.shade<1)&&belt.every(t=>(t as Gt).group!.shade>=1-S.edge-1e-9),'darker toward a group\'s edge');
 const carriers=all.filter(t=>(t as Gt).trunk);assert.equal(carriers.length,groups.size,'one trunk a specimen');
 for(const [,g]of groups){const c=g.find(t=>(t as Gt).trunk)!;assert.ok(g.every(t=>t.y>=c.y),'the trunk under the front crown');}
 // drawn: the trunk count takes the carriers, and their bark is the palette's grey-brown
 let trunks:THREE.InstancedMesh|undefined;scene.group.traverse(o=>{if(o.name==='waverley-tree-trunks')trunks=o as THREE.InstancedMesh;});
 // re-pinned pass 2 (deliberate, exact): each specimen trunk's two limbs (BELT_SPECIMEN.fork) are two more instances
 // re-pinned W45 (deliberate, exact): a lifted Scott-row tree's two limbs (waverley-gardens-w45.ts WAVERLEY_W45_LIMBS) are more instances (pass 2: two limbs of three tapering pieces, w45LimbCount)
 assert.equal(trunks?.count,trees.filter(t=>t.kind!=='scrub'&&(!t.full||(t as Gt).trunk)).length+2*carriers.length+trees.reduce((n,t)=>n+w45LimbCount(t),0));
 assert.ok(S.thick>1&&S.pull>0&&S.pull<.5&&S.cell>=18&&S.cell<=30);
 // the colour: a group's crowns at one shade (seeded by the group) take one leaf colour before their edge shade
 const crowns=scene.group.getObjectByName('waverley-tree-crowns') as THREE.InstancedMesh;assert.ok(crowns.instanceColor);
});

test('W27 C3: a park tree stands before the far blocks at the castle view\'s right edge, on the lawn, off the railway level',()=>{
 const E=X.EDGE_SPECIMEN as readonly {at:readonly [number,number];height:number;crown:number}[]|undefined;assert.ok(E&&E.length>=1,'EDGE_SPECIMEN');
 for(const e of E){const t=trees.find(q=>q.x===e.at[0]&&q.z===e.at[1]);assert.ok(t&&t.garden&&t.kind==='wood','placed, in the rounded draw');
  assert.ok(Math.abs(t.y+.2)>=.3,'off the railway bed level');
  const [sx,sy]=px(t.x,t.y+t.height*.85,t.z);assert.ok(sx>=1200&&sx<=1300&&sy<=540,`in front of the blocks at (${sx.toFixed(0)}, ${sy.toFixed(0)})`);}
});

test('W27 C3: the Scott lawn\'s bands fade out near the eye and the East lawn is lifted, hue held',()=>{
 const M=G.LAWN_MOWN as unknown as {near?:readonly number[];east:{lift?:number}};
 assert.ok(M.near&&M.near[0]<M.near[1]&&M.near[1]<=.1,'LAWN_MOWN.near');assert.ok(M.east.lift&&M.east.lift>1&&M.east.lift<=1.4,'LAWN_MOWN.east.lift');
 const fs=shOf('waverley-ground-cover').fragmentShader,f=(v:number)=>v.toFixed(3);
 assert.ok(fs.includes(`mownSq = mix( 0.5, mownSq, smoothstep( ${f(M.near[0])}, ${f(M.near[1])}, mownW ) );`),'the near fade');
 assert.ok(fs.includes(`diffuseColor.rgb *= mix( 1.0, ${f(M.east.lift)}, mownEast * mownIn );`),'the lift, one scalar');
 assert.ok(fs.indexOf('mownSq = mix( 0.5')>fs.indexOf('float mownSq = clamp('),'after the band is drawn');
});

test('W27 C3: the near path\'s joints by the Scott eye rounded; the tarmac edged and patched',()=>{
 const P=X.GARDEN_PATH_CURVE as {radius:number;eye:readonly number[];reach:number}|undefined;assert.ok(P,'GARDEN_PATH_CURVE');
 // re-pinned pass 2 (deliberate): 64 to 96, the reach and steps raised for the far corner, the program's loop gated to the segments' box
 // W31 re-pin (deliberate): 96 to 100, the Scott view's path branch (SCOTT_PATH_BRANCH, 4 pieces) so the near path curves on out of the frame
 const segs=G.gardenPathSegments();assert.ok(segs.length<=100);
 // the joint at (-204, -4) is gone: no segment ends there, and a curve's pieces run between the cut ends
 assert.ok(!segs.some(([ax,az,bx,bz])=>Math.hypot(ax+204,az+4)<1e-6||Math.hypot(bx+204,bz+4)<1e-6),'the corner point cut');
 assert.ok(segs.some(([ax,az,bx,bz])=>Math.hypot(ax+204,az+4)<=P.radius+1e-6&&Math.hypot(bx+204,bz+4)<=P.radius+1e-6),'a curve piece near it');
 const GP=G.GARDEN_PATHS as unknown as {edge?:{width:number;lift:number};patch?:{cell:number;amp:number}};assert.ok(GP.edge&&GP.patch,'GARDEN_PATHS.edge, .patch');
 assert.ok(shOf('waverley-ground-cover').fragmentShader.includes('W27 C3: the worn edge and broad patches'));
});

test('W27 C3: the East gardens\' near crowns opened part way, trees only',()=>{
 const E=(Tr as unknown as Record<string,unknown>).EAST_OPEN as {box:readonly number[];weight:number}|undefined;assert.ok(E,'EAST_OPEN');
 assert.ok(E.weight>0&&E.weight<1&&E.box[0]<-240&&E.box[1]>-240&&E.box[2]<10&&E.box[3]>10,'about the Scott eye');
 const crowns=scene.group.getObjectByName('waverley-tree-crowns') as THREE.Mesh,sh=compile(crowns.material as THREE.Material);
 assert.ok(sh.vertexShader.includes('W19 C3: a castle-side tree'),'the castle-side opening compiled');
 assert.ok(sh.vertexShader.includes('W27 C3: the East gardens\' near crowns (the Scott view\'s) opened'),'in the crowns\' program');
});

test('W27 C6: the panorama\'s near grass takes a blade grain down the fall line, the tussocks finer',()=>{
 const L=C.CALTON_LAWN as unknown as {tussock:{cells:readonly number[];dark:number};blade?:{across:number;along:number;amp:number}};
 assert.ok(L.blade&&L.blade.along>2*L.blade.across&&L.blade.amp>0&&L.blade.amp<=.25,'CALTON_LAWN.blade');
 assert.ok(L.tussock.cells[1]<=.8&&L.tussock.dark>=.8,'finer, softer tussocks');
 assert.ok(shOf('waverley-ground-cover').fragmentShader.includes('W27 C6: the grass\'s blades drawn out down the fall line'));
});

test('W27 pass 2 C3: each specimen trunk at least 3 px in the castle view and forked into two limbs leaning apart',()=>{
 const S=G.BELT_SPECIMEN as unknown as {thick:number;fork?:{at:number;len:number;radius:number;lean:number}};assert.ok(S.fork,'BELT_SPECIMEN.fork');
 assert.ok(S.thick>=2&&S.fork.lean>.2&&S.fork.lean<1&&S.fork.radius<1&&S.fork.at>.3&&S.fork.at<1);
 let trunks:THREE.InstancedMesh|undefined;scene.group.traverse(o=>{if(o.name==='waverley-tree-trunks')trunks=o as THREE.InstancedMesh;});
 const m=new THREE.Matrix4(),p=new THREE.Vector3(),q=new THREE.Quaternion(),s=new THREE.Vector3(),up=new THREE.Vector3(0,1,0);let leaning=0;
 for(let i=0;i<trunks!.count;i++){trunks!.getMatrixAt(i,m);m.decompose(p,q,s);if(up.clone().applyQuaternion(q).y<Math.cos(S.fork.lean)+1e-3)leaning++;}
 const carriers=trees.filter(t=>(t as {trunk?:true}).trunk);assert.equal(leaning,2*carriers.length,'two limbs a specimen');
 // the castle view's camera (wv-castle-from-princes-st): a bole's width on screen
 const c=new THREE.PerspectiveCamera(45,1280/800,.1,5000);c.position.set(-600,12.4,30);c.lookAt(-595,80,372);c.updateMatrixWorld();c.updateProjectionMatrix();
 const w=carriers.map(t=>{const r=Tr.trunkRadius(t.height)*S.thick,a=new THREE.Vector3(t.x,t.y+1,t.z).project(c),d=a.z<1?Math.hypot(t.x-c.position.x,t.z-c.position.z):Infinity;return 2*r/(2*d*Math.tan(22.5*Math.PI/180))*800;}).filter(Number.isFinite).sort((a,b)=>a-b);
 assert.ok(w[Math.floor(w.length/2)]>=3,`median bole ${w[Math.floor(w.length/2)]?.toFixed(1)} px`);
});

test('W27 pass 2 C3: the near path\'s worn edge soft and broken, not a strip; the corner by the Scott view rounded in more pieces',()=>{
 const GP=G.GARDEN_PATHS as unknown as {edge:{width:number;lift:number;cell?:number;break?:number}};assert.ok(GP.edge.cell&&GP.edge.break&&GP.edge.lift<=.15);
 const fs=shOf('waverley-ground-cover').fragmentShader;assert.ok(fs.includes(`tuftNoise( vCrispW.xz / ${GP.edge.break.toFixed(3)} + 9.1 )`),'broken along the edge');
 assert.ok(fs.includes('W27 pass 2: only inside the segments\' own box'),'the loop gated');
 const P=G.GARDEN_PATH_CURVE as unknown as {steps:number;reach:number};assert.ok(P.steps>=3&&P.reach>=110);
 const segs=G.gardenPathSegments();assert.ok(!segs.some(([ax,az,bx,bz])=>Math.hypot(ax+136,az+26)<1e-6||Math.hypot(bx+136,bz+26)<1e-6),'the corner at (-136, -26) cut');
});

test('W27 pass 2 C6: the panorama\'s blades fade in from the eye; the crag\'s faces turned from the sun in cooler shade; the crowns\' sun halves',()=>{
 const L=C.CALTON_LAWN as unknown as {blade:{eye?:readonly number[]}};assert.ok(L.blade.eye&&L.blade.eye[0]>=4&&L.blade.eye[1]>L.blade.eye[0],'CALTON_LAWN.blade.eye');
 assert.ok(shOf('waverley-ground-cover').fragmentShader.includes('faded in from the eye (CALTON_LAWN.blade.eye)'));
 const B=C.CASTLE_BASALT as unknown as {away?:{k:number;cool:readonly number[]};fillFoot:number};assert.ok(B.away&&B.away.k<1&&B.away.cool[2]>B.away.cool[0],'CASTLE_BASALT.away');
 const lit=(m:THREE.Material)=>{const sh={vertexShader:THREE.ShaderLib.lambert.vertexShader,fragmentShader:THREE.ShaderLib.lambert.fragmentShader,uniforms:{} as Record<string,THREE.IUniform>};m.onBeforeCompile(sh as never,undefined as never);return sh.fragmentShader;};
 const crag=scene.group.getObjectByName('waverley-castle-crag') as THREE.Mesh;assert.ok(lit(crag.material as THREE.Material).includes(`fillK *= mix( 1.0, ${B.away.k.toFixed(2)}, awayK );`));
 const H=(Tr as unknown as Record<string,unknown>).CROWN_HALVES as {lit:number;shade:number;tint:readonly number[]}|undefined;assert.ok(H&&H.lit>1&&H.shade<1&&H.tint[1]>H.tint[2],'CROWN_HALVES');
 const crowns=scene.group.getObjectByName('waverley-tree-crowns') as THREE.Mesh;assert.ok(lit(crowns.material as THREE.Material).includes('W27 pass 2 C3: the crown\'s sun half'));
});
