// Waverley wave 42, gardens (C3; both city baselines on e20b453b, wv-castle-from-princes-st): the castle-side crowns notched and of
// their own shapes, the tall tree an open broadleaf, the birch's crown hung to its stem; the flowering bank BASE's (p1 withdrawn)
// (web/src/waverley-gardens-w42.ts, in the leaf clumps' vertex program, waverley-city-trees.ts leafSprites).
import test,{after} from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import {buildWaverleyScene} from '../src/waverley-scene.ts';
import * as G from '../src/waverley-city-ground.ts';
import * as Tr from '../src/waverley-city-trees.ts';
import {WAVERLEY_W42_CROWNS,WAVERLEY_W42_OPEN,WAVERLEY_W42_BIRCH} from '../src/waverley-gardens-w42.ts';

const scene=buildWaverleyScene({lighting:false});
after(()=>scene.dispose());
const program=(m:THREE.Material)=>{const sh={vertexShader:THREE.ShaderLib.lambert.vertexShader,fragmentShader:THREE.ShaderLib.lambert.fragmentShader,uniforms:{} as Record<string,THREE.IUniform>};
 m.onBeforeCompile(sh as never,undefined as never);return sh;};
const mesh=(name:string)=>{const m=scene.group.getObjectByName(name) as THREE.InstancedMesh|undefined;assert.ok(m,name);return m;};
const eye=new THREE.Vector3(-600,12.4,30),cam=new THREE.PerspectiveCamera(45,1280/800,.1,1e5);cam.position.copy(eye);cam.lookAt(-595,80,372);cam.updateMatrixWorld();
const px=(p:THREE.Vector3)=>{const v=p.clone().project(cam);return [(v.x+1)*640,(1-v.y)*400];};
const inCastle=(x:number,z:number)=>{const b=Tr.CANOPY_OPEN.box;return x>=b[0]&&x<=b[1]&&z>=b[2]&&z<=b[3];};
const instances=(m:THREE.InstancedMesh)=>{const M=new THREE.Matrix4(),out:{p:THREE.Vector3;s:THREE.Vector3}[]=[];
 for(let i=0;i<m.count;i++){const p=new THREE.Vector3(),q=new THREE.Quaternion(),s=new THREE.Vector3();m.getMatrixAt(i,M);M.decompose(p,q,s);out.push({p,s});}return out;};
test('W42 C3: a castle-side crown loses a few outer clumps and takes its own shape and size, never wider than placed',()=>{
 const C=WAVERLEY_W42_CROWNS;
 assert.ok(C.wide[0]<1&&C.wide[1]<=1&&C.tall[0]<1&&C.tall[1]<=1&&C.size[0]<1&&C.size[1]<=1,'shrunk only: a crown still clears what it cleared');
 assert.ok(C.drop[0]>=.1&&C.drop[1]<=.35&&C.drop[0]<C.drop[1],'a few outer clumps, a share per tree');
 // the centre clump is never dropped (it fills the crown's middle; every outer clump overlaps it, so none floats free)
 const g=Tr.spriteCrownGeometry(Tr.LEAF_SPRITES.garden),p=g.getAttribute('position');let inner=0,outer=0;
 for(let i=0;i<p.count;i+=4){const r=Math.hypot(p.getX(i),p.getY(i),p.getZ(i));if(r<C.outer)inner++;else outer++;}
 assert.equal(inner,1);assert.equal(outer,Tr.LEAF_SPRITES.garden-1);g.dispose();
 for(const n of ['waverley-garden-crowns','waverley-tree-crowns']){const vs=program(mesh(n).material as THREE.Material).vertexShader;
  assert.ok(vs.includes('W42 C3: castle-side crowns of their own shape'),n);
  assert.ok(vs.includes('w42Tree = vLeafCastle * ( 1.0 - leafCone )'),'castle-side trees only, no conifer');
  assert.ok(vs.indexOf('W42 C3')<vs.indexOf('W35 C3: a conifer\'s sprays keep their own place'),'before the conifers take their own place back');
  assert.ok(!vs.includes('W42 C3: the flowering bank'),`${n}: not the bank's lines`);}
});

test('W42 C3: the near tall castle-side tree is drawn to a broad head, a few small gaps, one joined crown; the birch is not',()=>{
 const O=WAVERLEY_W42_OPEN,K=Tr.CANOPY_CLUMPS;
 assert.ok(O.head[0]<1&&O.head[0]>=.9&&O.head[1]>1&&O.head[1]<=1.25,'a broader head on a narrower foot, gently');
 assert.ok(O.drop>0&&O.drop<=.2&&O.core>=.75&&O.core<1,'small gaps inside one crown (p1: parted, it read as three floating lumps)');
 // the trees the program opens (its gate, from each instance): castle-side, a tree, tall (TAPER.aspect), near (CANOPY_CLUMPS.near), leafS >= 2.6
 const open=instances(mesh('waverley-garden-crowns')).filter(({p,s})=>{const S=(Math.abs(s.x)+Math.abs(s.z))/2;
  return inCastle(p.x,p.z)&&s.y>=Tr.CANOPY_NIGHT.tree&&s.y/Math.abs(s.x)>=Tr.TAPER.aspect&&p.distanceTo(eye)<=K.near.within*.7&&S>=2.6&&s.x>0;});
 assert.ok(open.length>=1&&open.length<=3,`${open.length} trees opened`);
 // e20b453b baselines: "the tall tree (x 123-300, y 257-650) a dense cone"
 assert.ok(open.some(({p})=>{const [x]=px(p);return x>=123&&x<=300;}),'the castle view\'s tall tree');
 assert.ok(open.every(({p})=>Math.hypot(p.x-G.BIRCH_SPECIMEN.at[0],p.z-G.BIRCH_SPECIMEN.at[1])>.5),'not the birch');
 const vs=program(mesh('waverley-garden-crowns').material as THREE.Material).vertexShader;
 assert.ok(!vs.includes('leafSy = mix( leafSy,'),'its clumps keep their shape (p1: rounded, they parted into lumps)');
 assert.ok(vs.includes('step( 2.6, leafS )')&&vs.includes('vLeafTall * leafNearC'),'the gate');
});

test('W42 C3: the birch\'s lower clumps hang to its stem, inside its placed crown',()=>{
 const B=WAVERLEY_W42_BIRCH;
 assert.deepEqual([...B.at],[...G.BIRCH_SPECIMEN.at],'the specimen birch\'s place');
 const g=Tr.spriteCrownGeometry(Tr.LEAF_SPRITES.garden),p=g.getAttribute('position');let lo=Infinity;for(let i=0;i<p.count;i++)lo=Math.min(lo,p.getY(i));g.dispose();
 const hung=lo-B.hang*(B.from-lo);
 assert.ok(hung<lo-.2,`hung ${hung.toFixed(2)} from ${lo.toFixed(2)}: down toward its stem`);
 assert.ok(hung>-.75,'still inside the placed crown, which keeps its bare trunk under it (waverley-city-w21-gardens.test.ts)');
 assert.ok(B.thin<1&&B.lift>0&&B.lift<=.6,'a thinner fringe, shaded as the crown above it (p1: the hung lobe near-black)');
 const vs=program(mesh('waverley-garden-crowns').material as THREE.Material).vertexShader;
 assert.ok(vs.includes(`step( length( leafO.xz - vec2( ${B.at[0].toFixed(3)}, ${B.at[1].toFixed(3)} ) ), 0.5 )`),'the birch by its place');
 // the hung clumps' shading height raised back (w42Hung), declared 0 for every other clump and applied before vLeafUp is read from it
 assert.ok(vs.includes('w42Hung = 0.0;')&&vs.includes('vLeafCr.y += w42Hung;'));
 assert.ok(vs.indexOf('vLeafCr.y += w42Hung;')<vs.indexOf('vLeafUp = 0.6 * vLeafCr.y'),'the under-shading reads the raised height');
});

test('W42 C3: the flowering bank is BASE\'s (p1 withdrawn: broken into clumps it read as dark blobs on the lawn)',()=>{
 const vs=program(mesh('waverley-bloom-shrubs').material as THREE.Material).vertexShader;
 // only the birch's shading height, declared 0 in every clump draw and never set here
 assert.ok(!vs.includes('W42 C3: castle-side crowns')&&!vs.includes('W42 C3: the flowering bank')&&!vs.includes('w42Hung = w42HangM'),'no wave-42 lines in the bloom draw');
});
