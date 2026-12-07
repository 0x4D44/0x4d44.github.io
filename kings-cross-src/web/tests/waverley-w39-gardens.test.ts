// Waverley wave 39, gardens (C3; both city baselines on 0cbce0ad): the castle view's far crowns opened, the flowering shrubs drawn as
// one bank, the trees' shade on the East gardens and a back row on the Scott view's bank (web/src/waverley-city-trees.ts CROWN_GAPS,
// BLOOM_BANK; waverley-w39-gardens.ts WAVERLEY_W39_LAWN_SHADE, WAVERLEY_W39_BANK_BACK).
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

test('W39 C3: a far castle-side crown is cut open toward its rim, through all its clumps',()=>{
 const C=X(Tr).CROWN_GAPS as typeof Tr.CROWN_GAPS|undefined;assert.ok(C,'CROWN_GAPS');
 // gaps of about 10-15 px at the castle view's 150-250 m (focal ~1545 px), the middle closed, at most under half the rim open
 assert.ok(C.cell>=1.2&&C.cell<=2.5&&C.from>=.3&&C.from<.8&&C.cut>.2&&C.cut<.5&&C.soft>0,'CROWN_GAPS');
 for(const name of ['waverley-tree-crowns','waverley-wood-crowns','waverley-garden-crowns']){const sh=program(mesh(name).material as THREE.Material);
  // the far castle-side crowns only (the near ones keep W19's spread), never the tall narrow form, never a conifer
  assert.ok(sh.vertexShader.includes('vLeafGap = vLeafCastle * ( 1.0 - leafNearC ) * ( 1.0 - vLeafTall );'),name);
  assert.ok(sh.vertexShader.includes('vLeafCastle = 0.0; vLeafGap = 0.0;'),`${name}: not a conifer`);
  const fs=sh.fragmentShader,cut=fs.indexOf('W39 C3: a far castle-side crown\'s gaps');
  // by the crown's own place (vLeafW, one for every clump at a pixel), so a gap goes through the whole crown
  assert.ok(cut>0&&fs.includes(`leafNoise( vLeafW / ${f(C.cell)} + 3.9 )`)&&fs.includes(`smoothstep( ${f(C.from)}, 1.0, length( vLeafCr.xy ) )`),name);
  assert.ok(cut<fs.indexOf('if ( leafAlpha <= 0.0 ) discard; }'),`${name}: before the discard, a soft edge`);}
 // the clumps keep their places (a spread floated clumps over the right cliff, w19 p1)
 assert.equal(Tr.CANOPY_CLUMPS.spread,1);
});

test('W39 C3: the flowering shrubs run into one bank, dark at the foot, flowering on top, in their own draw only',()=>{
 const B=X(Tr).BLOOM_BANK as typeof Tr.BLOOM_BANK|undefined;assert.ok(B,'BLOOM_BANK');
 // GARDEN_FOOT.band: shrubs on a 3 m lattice, crowns .75 of 2.6-3.4 m (about 2 m radius): 1.5 wider closes the band
 assert.ok(B.wide>=1.3&&B.wide<=1.8,'BLOOM_BANK.wide');
 assert.ok(B.base<.7&&B.top>=1&&B.at[0]<B.at[1]&&B.bloomFrom[0]<B.bloomFrom[1]&&B.bloomFrom[0]>=.3,'BLOOM_BANK tones');
 const bloom=program(mesh('waverley-bloom-shrubs').material as THREE.Material),other=program(mesh('waverley-tree-crowns').material as THREE.Material);
 const wide=`leafWide = ${f(B.wide)}; leafC.xz = leafO.xz + ( leafC.xz - leafO.xz ) * leafWide;`;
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

test('W39 C3: the East gardens\' trees throw soft shade pools north-north-west, read by the ground cover by day',()=>{
 const S=X(W39).WAVERLEY_W39_LAWN_SHADE as typeof W39.WAVERLEY_W39_LAWN_SHADE|undefined;assert.ok(S,'WAVERLEY_W39_LAWN_SHADE');
 assert.ok(S.tone>.3&&S.tone<.7,'about 0.6 of the sunlit lawn in sRGB');
 assert.ok(S.toward[0]<0&&S.toward[1]<0&&Math.abs(Math.hypot(...S.toward)-1)<1e-3,'away from the late-morning sun (north is -z, west -x)');
 const [x0,,z0]=S.box,t={x:-150,z:0,y:0,height:12,crown:5,kind:'tree'};
 const {data,nx}=W39.w39ShadeData([t,{...t,x:-100,kind:'scrub'}]);
 const at=(x:number,z:number)=>data[Math.floor((z-z0)/S.texel)*nx+Math.floor((x-x0)/S.texel)];
 const cx=t.x+S.toward[0]*t.height*.65*S.cast,cz=t.z+S.toward[1]*t.height*.65*S.cast;
 assert.equal(at(cx,cz),255,'full shade at the pool\'s centre');
 assert.equal(at(t.x-S.toward[0]*8,t.z-S.toward[1]*8),0,'none on the sunward side');
 assert.ok(at(cx+S.toward[1]*(t.crown+.5*S.soft),cz-S.toward[0]*(t.crown+.5*S.soft))<128&&at(cx+S.toward[1]*(t.crown-.5*S.soft),cz-S.toward[0]*(t.crown-.5*S.soft))>128,'a soft edge at the crown\'s radius');
 assert.equal(at(-100,0),0,'no pool from a shrub');
 // the real East gardens: some pools, most of the ground in sun
 const real=W39.w39ShadeData(trees),shaded=real.data.filter(v=>v>128).length/real.data.length;
 assert.ok(shaded>.03&&shaded<.4,`${(shaded*100).toFixed(1)}% shaded`);
 const cover=mesh('waverley-ground-cover').material as THREE.Material,sh=program(cover);
 assert.ok(sh.fragmentShader.includes(`diffuseColor.rgb *= mix( 1.0, ${S.tone.toFixed(4)}, texture2D( uW39Shade, w39Uv ).r * ( 1.0 - clamp( uW39Night, 0.0, 1.0 ) ) );`),'by day only');
 assert.ok(sh.fragmentShader.indexOf('waverley-w39-lawn-shade-begin')>sh.fragmentShader.indexOf('#include <emissivemap_fragment>'),'after every albedo grade');
 const u=sh.uniforms;
 assert.ok(u.uW39Shade.value instanceof THREE.DataTexture&&u.uW39Night,'the baked shade and the night level');
 assert.ok(cover.customProgramCacheKey().includes('+w39-lawn-shade'));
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
