// Waverley wave 39, gardens (C3; both city baselines on 0cbce0ad): the flowering shrubs drawn as one bank, and a back row on the
// Scott view's bank (web/src/waverley-city-trees.ts BLOOM_BANK; waverley-w39-gardens.ts WAVERLEY_W39_BANK_BACK).
import test,{after} from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import {buildWaverleyScene} from '../src/waverley-scene.ts';
import * as G from '../src/waverley-city-ground.ts';
import * as Tr from '../src/waverley-city-trees.ts';
import * as W39 from '../src/waverley-w39-gardens.ts';
import {unpackWaverleyScene} from '../../core/waverley-data.ts';
import sceneFile from '../src/data/waverley-scene.json' with {type:'json'};

const scene=buildWaverleyScene({lighting:false}),data=unpackWaverleyScene(sceneFile);
after(()=>scene.dispose());
const X=(o:unknown)=>o as Record<string,unknown>;
const trees=G.placeTrees(scene.terrain,new G.Footprints([...data.buildings,...data.roofs].map(b=>b.outer)));
const program=(m:THREE.Material)=>{const sh={vertexShader:THREE.ShaderLib.lambert.vertexShader,fragmentShader:THREE.ShaderLib.lambert.fragmentShader,uniforms:{} as Record<string,THREE.IUniform>};
 m.onBeforeCompile(sh as never,undefined as never);return sh;};
const mesh=(name:string)=>{const m=scene.group.getObjectByName(name) as THREE.Mesh|undefined;assert.ok(m,name);return m;};
const f=(v:number)=>v.toFixed(3);

test('W39 C3: the flowering shrubs run into one bank, dark at the foot, flowering on top, in their own draw only',()=>{
 const B=X(Tr).BLOOM_BANK as typeof Tr.BLOOM_BANK|undefined;assert.ok(B,'BLOOM_BANK');
 // GARDEN_FOOT.band: shrubs on a 3 m lattice, crowns .75 of 2.6-3.4 m (about 2 m radius): 1.5 wider closes the band
 assert.ok(B.wide>=1.3&&B.wide<=1.8,'BLOOM_BANK.wide');
 // pass 2: the rock-foot bank's gorse-sized flowering shrubs (crown about 1.1-1.4 m) reach as far as the band's (x 870-1130)
 assert.ok(B.reach>=2.5&&B.reach<=3.6,'BLOOM_BANK.reach');
 const T=Tr.LEAF_TRUSS as typeof Tr.LEAF_TRUSS&{group?:number};assert.ok(T.cell>=1.4&&T.group!==undefined&&T.group>T.cell,'pass 2: the trusses in clustered heads');
 assert.ok(G.GARDEN_FOOT.band.size[0]>=3,'pass 2: the band at the tall end of its species size');
 assert.ok(B.base<.7&&B.top>=1&&B.at[0]<B.at[1]&&B.bloomFrom[0]<B.bloomFrom[1]&&B.bloomFrom[0]>=.3,'BLOOM_BANK tones');
 const bloom=program(mesh('waverley-bloom-shrubs').material as THREE.Material),other=program(mesh('waverley-tree-crowns').material as THREE.Material);
 const wide=`leafWide = max( ${f(B.wide)}, ${f(B.reach)} / max( leafS, 0.1 ) ); leafC.xz = leafO.xz + ( leafC.xz - leafO.xz ) * leafWide;`;
 assert.ok(bloom.vertexShader.includes(wide)&&!other.vertexShader.includes(wide),'wider in the bloom draw only');
 assert.ok(bloom.vertexShader.includes('leafS * leafK * leafWide +')&&bloom.vertexShader.includes('vLeafCr = vec3( leafPl / vec2( leafS * leafWide,'),'the clumps drawn wider, and the crown\'s shading with them');
 assert.ok(bloom.vertexShader.includes('vBloomFoot = vec2( bloomMI[ 3 ].y - bloomHy, 1.8 * bloomHy );'),'the bank\'s foot from its instance');
 const fs=bloom.fragmentShader;
 assert.ok(fs.includes(`diffuseColor.rgb *= mix( 1.0, mix( ${f(B.base)}, ${f(B.top)}, smoothstep( ${f(B.at[0])}, ${f(B.at[1])}, bloomH ) ), bloomDay );`),'shaded by its height, by day');
 const up=`smoothstep( ${f(B.bloomFrom[0])}, ${f(B.bloomFrom[1])}, bloomH ) * bloomDay;`;
 assert.equal(fs.split(up).length-1,2,'the heads and the trusses on the upper face only');
 assert.ok(fs.indexOf('float bloomH =')<fs.indexOf('float bloomK ='),'the height before the heads');
 assert.ok(!other.fragmentShader.includes('bloomH'),'not the other crowns');
});

test('W39 C3: a back row on the Scott view\'s bank, mapped-tree size, broadleaf, clear of the monument',()=>{
 const E=X(W39).WAVERLEY_W39_BANK_BACK as typeof W39.WAVERLEY_W39_BANK_BACK|undefined;assert.ok(E&&E.length>=3&&E.length<=5,'WAVERLEY_W39_BANK_BACK');
 const cam=new THREE.PerspectiveCamera(50,1280/800,.1,1e5);cam.position.set(-240,5.81,10);cam.lookAt(-176,40,-51);cam.updateMatrixWorld();
 const sx=(x:number,y:number,z:number)=>(new THREE.Vector3(x,y,z).project(cam).x+1)*640;
 const crowns=mesh('waverley-tree-crowns') as THREE.InstancedMesh,M=new THREE.Matrix4(),p=new THREE.Vector3(),q=new THREE.Quaternion(),s=new THREE.Vector3(),drawn:THREE.Vector3[]=[];
 for(let i=0;i<crowns.count;i++){crowns.getMatrixAt(i,M);M.decompose(p,q,s);drawn.push(p.clone());}
 for(const {at:[x,z],height}of E){const t=trees.find(q=>Math.abs(q.x-x)<1e-9&&Math.abs(q.z-z)<1e-9);assert.ok(t,`back tree at (${x}, ${z})`);
  assert.ok(t.kind==='tree'&&t.height===height&&height<=G.TREE_SIZE.tree[1],'a mapped tree\'s size');
  // behind W37's fill (z -38 to -47, toward Princes Street at -z)
  assert.ok(z<Math.min(...G.EAST_BANK_FILL.map(e=>e.at[1])),'behind the fill');
  assert.ok(drawn.some(p=>Math.hypot(p.x-x,p.z-z)<1e-3),'drawn with the trees\' crowns, not as a conifer');
  // MEASURED: the monument stands at Scott view x 575-735
  const c=sx(x,t.y+t.height*.6,z),r=sx(x+t.crown,t.y+t.height*.6,z);assert.ok(c>0&&Math.max(c,r)<560,`at x ${c.toFixed(0)}`);}
});

test('W39 pass 2: an understorey behind the back row, foliage to the ground, clear of the monument',()=>{
 const U=X(W39).WAVERLEY_W39_BANK_UNDER as typeof W39.WAVERLEY_W39_BANK_UNDER|undefined;assert.ok(U&&U.length>=2&&U.length<=4,'WAVERLEY_W39_BANK_UNDER');
 const cam=new THREE.PerspectiveCamera(50,1280/800,.1,1e5);cam.position.set(-240,5.81,10);cam.lookAt(-176,40,-51);cam.updateMatrixWorld();
 const sx=(x:number,y:number,z:number)=>(new THREE.Vector3(x,y,z).project(cam).x+1)*640;
 for(const {at:[x,z],height}of U){const t=trees.find(q=>Math.abs(q.x-x)<1e-9&&Math.abs(q.z-z)<1e-9);assert.ok(t,`understorey at (${x}, ${z})`);
  assert.ok(t.kind==='wood'&&t.full&&t.height===height&&height>=G.TREE_SIZE.wood[0]&&height<=G.TREE_SIZE.wood[1],'a wood tree\'s size, foliage to the ground');
  assert.ok(Math.max(sx(x,t.y+t.height/2,z),sx(x+t.crown,t.y+t.height/2,z))<560,'left of the monument');}
});
