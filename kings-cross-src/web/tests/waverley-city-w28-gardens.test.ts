// Waverley wave 28, city (C3, C6; both city baselines on b415d3d0): the Castle crag's lit faces lifted and its west ramp jointed; the
// castle belt's specimen canopies drawn together with readable sun and shade halves, the rhododendron band in flower; the Scott path
// paler and the East lawn's bands out of the middle distance; the panorama's near grass a turf grain, fewer straw patches and blades
// (web/src/waverley-city.ts CASTLE_BASALT, CALTON_LAWN; waverley-city-ground.ts BELT_SPECIMEN, GARDEN_FOOT, GARDEN_PATHS, LAWN_MOWN;
// waverley-city-trees.ts CROWN_HALVES).
import test,{after} from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import {buildWaverleyScene} from '../src/waverley-scene.ts';
import * as C from '../src/waverley-city.ts';
import * as G from '../src/waverley-city-ground.ts';
import * as Tr from '../src/waverley-city-trees.ts';
import {unpackWaverleyScene} from '../../core/waverley-data.ts';
import sceneFile from '../src/data/waverley-scene.json' with {type:'json'};

const scene=buildWaverleyScene({lighting:false}),data=unpackWaverleyScene(sceneFile),T=scene.terrain;
after(()=>scene.dispose());
const fsOf=(name:string)=>{const m=scene.group.getObjectByName(name) as THREE.Mesh|undefined;assert.ok(m,name);
 const sh={vertexShader:THREE.ShaderLib.lambert.vertexShader,fragmentShader:THREE.ShaderLib.lambert.fragmentShader,uniforms:{} as Record<string,THREE.IUniform>};
 (m.material as THREE.Material).onBeforeCompile(sh as never,undefined as never);return sh.fragmentShader;};
const X=(o:unknown)=>o as Record<string,unknown>;
const trees=G.placeTrees(T,new G.Footprints([...data.buildings,...data.roofs].map(b=>b.outer)));

test('W28 C6: the crag\'s faces the fill reaches square on lifted, turned and west faces kept; the west ramp jointed in blocks',()=>{
 const B=X(C.CASTLE_BASALT) as {sunFace?:number;ramp?:{cell:number;amp:number;joint:number;width:number};fill:number};
 assert.ok(B.sunFace&&B.sunFace>1&&B.sunFace*B.fill<=1.2,'CASTLE_BASALT.sunFace, the lit faces still at or below the walls (W23)');
 assert.ok(B.ramp&&B.ramp.cell>=1.5&&B.ramp.cell<=4&&B.ramp.joint<1&&B.ramp.amp>0&&B.ramp.amp<.3,'CASTLE_BASALT.ramp');
 for(const name of ['waverley-castle-crag','waverley-ground-cover']){const fs=fsOf(name);
  assert.ok(fs.includes(`fillK *= mix( ${B.sunFace.toFixed(2)}, 1.0, max( awayK,`),`${name}: the lift spares the turned and west faces`);
  assert.ok(fs.indexOf('W28 C6: the faces the fill reaches')>fs.indexOf('fillK *= mix( 1.0,'),`${name}: after the turned faces' shade`);
  assert.ok(fs.includes('W28 C6: the ramp there broken into jointed blocks')&&fs.includes(`*mix( 1.0, ${B.ramp.joint.toFixed(2)}, rJ ), rAa ); }`),`${name}: the ramp's blocks`);}
});

test('W28 C3: the belt\'s specimens fewer, each canopy drawn tighter and shaded toward its edge',()=>{
 const S=G.BELT_SPECIMEN as unknown as {cell:number;pull:number;edge:number};
 assert.ok(S.cell>=26&&S.pull>=.45&&S.edge>=.4,'BELT_SPECIMEN');
 // re-pinned W31 (deliberate): the belt's park trees (BELT_CANOPY) are each their own specimen, so the count holds for the crowns left
 // ungathered (MEASURED, Node: 15 groups of 26 crowns), and the park trees are fewer than b415d3d0's 153 crowns
 const belt=trees.filter(t=>t.hung&&t.kind==='wood'&&!t.canopy),groups=new Set(belt.map(t=>t.group!.seed));
 // MEASURED (Node) on b415d3d0: 23 specimens of 153 belt crowns
 assert.ok(groups.size<23,`${groups.size} specimens of ${belt.length} crowns`);
 const H=Tr.CROWN_HALVES as unknown as {lit:number;shade:number};assert.ok(H.lit>=1.3&&H.shade<=.66,'CROWN_HALVES');
});

// W28 pass 2 (landing scorer on g3): the band's bloom, a per-shrub colour, read as grey-mauve boulders, not flowers: withdrawn
test('W28 pass 2 C3: the rhododendron band all dark green again, no shrub in a bloom tone',()=>{
 const F=G.GARDEN_FOOT.band as unknown as {tone:readonly number[];bloom?:unknown};assert.equal(F.bloom,undefined,'GARDEN_FOOT.band.bloom withdrawn');
 const band=trees.filter(t=>t.tone===G.GARDEN_FOOT.band.tone);assert.ok(band.length>=60);
 let dark=0;const c=new THREE.Color();
 scene.group.traverse(o=>{if(!(o instanceof THREE.InstancedMesh)||!o.instanceColor)return;for(let i=0;i<o.count;i++){o.getColorAt(i,c);if(Math.abs(c.r-F.tone[0]*.85)<1e-4&&Math.abs(c.g-F.tone[1]*.85)<1e-4)dark++;}});
 assert.ok(dark>=band.length,`${dark} drawn dark of ${band.length}`);
});

test('W28 C3: the Scott path a step paler, warm grey; the East lawn\'s bands out of the middle distance, W25\'s amplitude kept',()=>{
 const t=G.GARDEN_PATHS.tone,l=.2126*t[0]+.7152*t[1]+.0722*t[2];assert.ok(l>=.29,`path luma ${l.toFixed(3)} (b415d3d0: .224)`);
 // pass 2 (landing scorer on g3: lilac, green under red and blue): green over red and blue under red by at most .03, so the lit tarmac reads neutral
 assert.ok(t[1]>t[0]&&t[2]-t[0]<=.03,'a neutral grey against the warm sun and blue fill');
 // and by night near BASE's dark (LAWN_NIGHT.path: the albedo about twice BASE's, so the night lift almost gone)
 assert.ok(G.LAWN_NIGHT.path<=.1,'LAWN_NIGHT.path');
 const E=G.LAWN_MOWN.east as unknown as {amp:number;near?:readonly number[]};assert.ok(E.near&&E.near[0]>=G.LAWN_MOWN.near[0]&&E.near[1]>G.LAWN_MOWN.near[1]&&E.amp>=.2,'LAWN_MOWN.east.near');
 const fs=fsOf('waverley-ground-cover');assert.ok(fs.includes(`smoothstep( ${E.near[0].toFixed(3)}, ${E.near[1].toFixed(3)}, mownW ), mownEastN ) );`),'in the cover\'s program');
 assert.ok(fs.indexOf('W28 C3: the East lawn\'s bands')>fs.indexOf('W27 C3: no band near the eye'),'after the near fade');
});

test('W28 C6: the panorama\'s near grass a turf grain, fewer straw patches, fainter blades',()=>{
 const L=C.CALTON_LAWN as unknown as {patch:{straw:number};blade:{amp:number};turf?:{cells:readonly number[];amp:number}};
 assert.ok(L.turf&&L.turf.cells[0]<L.turf.cells[1]&&L.turf.cells[1]<=.4&&L.turf.amp>0&&L.turf.amp<=.3,'CALTON_LAWN.turf');
 assert.ok(L.patch.straw<=.3&&L.blade.amp<=.1,'the dusty patches and the streaks down');
 assert.ok(fsOf('waverley-ground-cover').includes('W28 C6: a turf grain at the scale that reads at native size'));
});
