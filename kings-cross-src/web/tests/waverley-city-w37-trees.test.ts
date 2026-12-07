// Waverley wave 37, city (C3; both city baselines on af54d1be): the flowering shrubs closed into one bank, the castle view's tall
// tree leafy down its bole, the Scott view's bank filled between its mapped rows
// (web/src/waverley-city-trees.ts LEAF_BLOOM.grow, LEAF_MASS.skirt, CANOPY_CLUMPS.tall; waverley-city-ground.ts
// EAST_BANK_FILL).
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
const X=(o:unknown)=>o as Record<string,unknown>;
const trees=G.placeTrees(scene.terrain,new G.Footprints([...data.buildings,...data.roofs].map(b=>b.outer)));
const program=(m:THREE.Material)=>{const sh={vertexShader:THREE.ShaderLib.lambert.vertexShader,fragmentShader:THREE.ShaderLib.lambert.fragmentShader,uniforms:{} as Record<string,THREE.IUniform>};
 m.onBeforeCompile(sh as never,undefined as never);return sh;};
const mesh=(name:string)=>{const m=scene.group.getObjectByName(name) as THREE.InstancedMesh|undefined;assert.ok(m,name);return m;};
const each=(m:THREE.InstancedMesh,fn:(p:THREE.Vector3,s:THREE.Vector3)=>void)=>{const M=new THREE.Matrix4(),p=new THREE.Vector3(),q=new THREE.Quaternion(),s=new THREE.Vector3();
 for(let i=0;i<m.count;i++){m.getMatrixAt(i,M);M.decompose(p,q,s);fn(p,s);}};

test('W37 C3: the flowering shrubs\' clumps grown into one mass in their own draw only',()=>{
 const L=X(Tr).LEAF_BLOOM as {grow?:number;cell:number;soft:number};assert.ok(L.grow!==undefined&&L.grow>=1.3&&L.grow<=1.6,'LEAF_BLOOM.grow');
 const line=`leafK *= ${L.grow.toFixed(3)}; // W37 C3`;
 const bloom=mesh('waverley-bloom-shrubs').material as THREE.Material;
 assert.ok(program(bloom).vertexShader.includes(line),'the bloom draw grows its clumps');
 for(const n of ['waverley-tree-crowns','waverley-garden-crowns','waverley-conifer-crowns'])assert.ok(!program(mesh(n).material as THREE.Material).vertexShader.includes('W37 C3'),`${n} as before`);
 assert.notEqual(bloom.customProgramCacheKey(),(mesh('waverley-tree-crowns').material as THREE.Material).customProgramCacheKey());
 assert.ok(L.soft>.12&&L.cell>1,'larger, softer heads');
});

test('W37 C3: a near tall castle-side crown hangs its skirt down the bole, one coherent crown',()=>{
 const A=Tr.LEAF_MASS,K=Tr.CANOPY_CLUMPS;assert.ok(A.skirt.drop>.45&&A.skirt.drop<=.8,'LEAF_MASS.skirt.drop: lower than af54d1be, no lobe to the shrubs (pass 3)');
 assert.ok(K.tall.spread<=1.25&&K.tall.size>=.75,'CANOPY_CLUMPS.tall not parted into lobes (pass 3: 1.42 / .7 read as a hooded figure)');
 const vs=program(mesh('waverley-garden-crowns').material as THREE.Material).vertexShader;
 assert.ok(vs.includes(`* ${A.skirt.drop.toFixed(3)} * min( 0.0, leafC.y - leafO.y ); // W34 C3: LEAF_MASS.skirt`));
});

test('W37 C3: sparse white trusses on the bank\'s upper face, by day, in the bloom draw only',()=>{
 const T=X(Tr).LEAF_TRUSS as {cut:number;soft:number;peak:number;tone:readonly number[];up:readonly number[]}|undefined;assert.ok(T,'LEAF_TRUSS');
 assert.ok(T.cut>=.7&&T.peak<1&&T.tone.every(v=>v>.9)&&T.up[0]>-.3,'sparse, near white, high on the shrub');
 const fs=program(mesh('waverley-bloom-shrubs').material as THREE.Material).fragmentShader;
 assert.ok(fs.includes('W37 C3: sparse white trusses')&&fs.includes('* bloomDay;'),'by day');
 assert.ok(!program(mesh('waverley-tree-crowns').material as THREE.Material).fragmentShader.includes('trussK'));
});

test('W37 C3: the Scott view\'s bank filled between its mapped rows, clear of the monument',()=>{
 const E=X(G).EAST_BANK_FILL as readonly {at:readonly [number,number];height:number}[]|undefined;assert.ok(E&&E.length>=4&&E.length<=6,'EAST_BANK_FILL');
 const cam=new THREE.PerspectiveCamera(50,1280/800,.1,1e5);cam.position.set(-240,5.81,10);cam.lookAt(-176,40,-51);cam.updateMatrixWorld();
 const sx=(x:number,y:number,z:number)=>{const v=new THREE.Vector3(x,y,z).project(cam);return (v.x+1)*640;};
 const drawn:THREE.Vector3[]=[];each(mesh('waverley-tree-crowns'),p=>drawn.push(p.clone()));
 for(const {at:[x,z],height}of E){const t=trees.find(q=>Math.abs(q.x-x)<1e-9&&Math.abs(q.z-z)<1e-9);assert.ok(t,`fill tree at (${x}, ${z})`);
  assert.ok(t.kind==='tree'&&t.height===height&&height<=G.TREE_SIZE.tree[1],'a mapped tree\'s size');
  assert.ok(drawn.some(p=>Math.hypot(p.x-x,p.z-z)<1e-3),'drawn with the trees\' crowns');
  // MEASURED: the monument stands at Scott view x 575-735; a fill crown's right edge stays left of it
  const s=sx(x-t.crown,t.y+t.height*.6,z),c=sx(x,t.y+t.height*.6,z);assert.ok(c>0&&c<560&&Math.max(s,c)<575,`at x ${c.toFixed(0)}`);}
});
