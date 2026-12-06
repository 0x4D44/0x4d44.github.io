// Waverley wave 31, city (C3; both city baselines on 9f1ab05b): the castle view's tree belt rebuilt as fewer, larger park trees
// (web/src/waverley-city-ground.ts BELT_CANOPY), the Scott view's near path branching off out of the frame (SCOTT_PATH_BRANCH), and the
// East gardens' near crowns frayed at the rim (web/src/waverley-city-trees.ts EAST_FRAY).
import test,{after} from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import {buildWaverleyScene} from '../src/waverley-scene.ts';
import * as G from '../src/waverley-city-ground.ts';
import * as Tr from '../src/waverley-city-trees.ts';
import {unpackWaverleyScene} from '../../core/waverley-data.ts';
import sceneFile from '../src/data/waverley-scene.json' with {type:'json'};

const scene=buildWaverleyScene({lighting:false}),data=unpackWaverleyScene(sceneFile);
after(()=>scene.dispose());
const trees=G.placeTrees(scene.terrain,new G.Footprints([...data.buildings,...data.roofs].map(b=>b.outer)));
const X=(o:unknown)=>o as Record<string,unknown>;

test('W31 C3: the castle belt is a few large park trees, not a wall of small crowns',()=>{
 const C=X(G).BELT_CANOPY as typeof G.BELT_CANOPY|undefined;assert.ok(C,'BELT_CANOPY');
 const belt=trees.filter(t=>t.hung&&t.kind==='wood'),parks=belt.filter(t=>t.canopy);
 // MEASURED (Node) on 9f1ab05b: 153 belt crowns, 6.7 m the commonest radius
 assert.ok(belt.length<=100,`${belt.length} belt crowns`);
 assert.ok(parks.length>=15,`${parks.length} park trees`);
 const mean=parks.reduce((s,t)=>s+t.crown,0)/parks.length;assert.ok(mean>=9,`mean park crown ${mean.toFixed(1)} m`);
 for(const t of parks){assert.ok(t.trunk&&t.garden&&t.full&&t.group,'drawn on a trunk with the garden crowns, its own colour');
  assert.ok(t.y+t.height<=G.ROCK_FOOT.cap+1e-6,'under the bare crag');}
 // drawn in the garden crowns' draw
 const m=scene.group.getObjectByName('waverley-garden-crowns') as THREE.InstancedMesh,M=new THREE.Matrix4(),p=new THREE.Vector3();let n=0;
 for(let i=0;i<m.count;i++){m.getMatrixAt(i,M);p.setFromMatrixPosition(M);if(parks.some(t=>Math.hypot(t.x-p.x,t.z-p.z)<1e-3))n++;}
 assert.equal(n,parks.length,'every park tree drawn');
});

test('W31 C3: the Scott view\'s near path branches off in a curve to the mapped path below the frame',()=>{
 const B=X(G).SCOTT_PATH_BRANCH as typeof G.SCOTT_PATH_BRANCH|undefined;assert.ok(B,'SCOTT_PATH_BRANCH');
 const segs=G.gardenPathSegments(),has=(p:readonly number[])=>segs.some(([ax,az,bx,bz])=>Math.hypot(ax-p[0],az-p[1])<1e-6||Math.hypot(bx-p[0],bz-p[1])<1e-6);
 assert.ok(has(B.from)&&has(B.to),'from the near path to the mapped path');
 // its ends lie on the mapped lines they join
 const on=(p:readonly number[],a:readonly number[],b:readonly number[])=>Math.abs((b[0]-a[0])*(p[1]-a[1])-(b[1]-a[1])*(p[0]-a[0]))/Math.hypot(b[0]-a[0],b[1]-a[1])<.05;
 // W35 re-pin (deliberate, same tolerance; both baselines on 27fa62cf: the path "ends in a point"): the branch leaves before the mapped
 // corner (-204, -4), in view, not past it at the lawn's crest, so `from` lies on the leg that runs up to it
 assert.ok(on(B.from,[-308,22],[-204,-4])&&on(B.to,[-170,12],[-134,-4]),'on the mapped lines');
});

test('W31 C3: the East gardens\' near crowns frayed at the rim',()=>{
 const F=X(Tr).EAST_FRAY as typeof Tr.EAST_FRAY|undefined;assert.ok(F,'EAST_FRAY');
 const m=scene.group.getObjectByName('waverley-tree-crowns') as THREE.Mesh;
 const sh={vertexShader:THREE.ShaderLib.lambert.vertexShader,fragmentShader:THREE.ShaderLib.lambert.fragmentShader,uniforms:{} as Record<string,THREE.IUniform>};
 (m.material as THREE.Material).onBeforeCompile(sh as never,undefined as never);
 assert.ok(sh.vertexShader.includes('vLeafEast = step( 0.01, leafOpenC ) * ( 1.0 - vLeafCastle );'),'East crowns flagged');
 assert.ok(sh.fragmentShader.includes(`leafR -= leafEastNear * ${F.amp.toFixed(3)} *`),'their rims frayed');
});
