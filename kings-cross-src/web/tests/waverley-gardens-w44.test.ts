// Waverley wave 44, gardens (C3; both city baselines on d9e12bbb, wv-castle-from-princes-st against R-wv3-a): the castle-side crowns
// each their own scale with three standing above the belt, the palette greyed toward wv3-a with cool dark trees and shaded crown cores;
// the flowering bank's shrubs each their own height, width and value, their foot shaded (web/src/waverley-gardens-w44.ts, in
// waverley-city-trees.ts leafSprites and leafBloom).
import test,{after} from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import {buildWaverleyScene} from '../src/waverley-scene.ts';
import * as Tr from '../src/waverley-city-trees.ts';
import {WAVERLEY_W43_BIRCH} from '../src/waverley-gardens-w43.ts';
import {WAVERLEY_W44_CROWNS,WAVERLEY_W44_TONE,WAVERLEY_W44_BANK,WAVERLEY_W44_FLANK} from '../src/waverley-gardens-w44.ts';

const scene=buildWaverleyScene({lighting:false});
after(()=>scene.dispose());
const program=(m:THREE.Material)=>{const sh={vertexShader:THREE.ShaderLib.lambert.vertexShader,fragmentShader:THREE.ShaderLib.lambert.fragmentShader,uniforms:{} as Record<string,THREE.IUniform>};
 m.onBeforeCompile(sh as never,undefined as never);return sh;};
const mesh=(name:string)=>{const m=scene.group.getObjectByName(name) as THREE.InstancedMesh|undefined;assert.ok(m,name);return m;};
const eye=new THREE.Vector3(-600,12.4,30),cam=new THREE.PerspectiveCamera(45,1280/800,.1,1e5);cam.position.copy(eye);cam.lookAt(-595,80,372);cam.updateMatrixWorld();
const px=(p:THREE.Vector3)=>{const v=p.clone().project(cam);return [(v.x+1)*640,(1-v.y)*400];};
const inCastle=(x:number,z:number)=>{const b=Tr.CANOPY_OPEN.box;return x>=b[0]&&x<=b[1]&&z>=b[2]&&z<=b[3];};
const lum=(c:readonly number[])=>.2126*c[0]+.7152*c[1]+.0722*c[2];

test('W44 C3: castle-side crowns each their own scale, widely; three back-row trees stand clear above the belt',()=>{
 const C=WAVERLEY_W44_CROWNS;
 assert.ok(C.scale[0]<=.75&&C.scale[1]>=1.1&&C.scale[1]<=1.2,'a wide spread of crown sizes, none much over its place');
 assert.ok(C.anchor>0&&C.anchor<1,'a smaller crown rises off its bole (more trunk shows under it)');
 assert.equal(C.emerge.length,3,'three crowns over the rest');
 // p2: the x 603 tree the brightest in the belt (median 115 against 75): darkened to its neighbours, narrower; the x 1200 one lit, with the west trees
 const e603=C.emerge.find(([x])=>Math.abs(x+586.8)<.1)!,e1200=C.emerge.find(([x])=>Math.abs(x+748.6)<.1)!;
 assert.ok(e603[3]<=Math.pow(75/115,2.2)*.68+.1&&e603[3]>=.25&&e603[4]<1&&e603[4]>=.7,'the x 603 tree to its neighbours\' tone (p2; p3a measured 83 against 75), narrower');
 assert.ok(e1200[0]<C.west.x&&e1200[3]===C.west.value,'the x 1200 emergent lit as the west trees');
 assert.ok(C.west.value>1&&C.west.value<=1.25&&C.west.tint[1]>C.west.tint[2]&&C.west.tint[0]>=C.west.tint[1],'the right-edge trees lit yellow-green broadleaf (p2: dark cool columns), not greyed');
 // each emergent tree is a castle-side crown in the castle view's belt, back rows, and rises 20-40 px above its own top
 const m=mesh('waverley-garden-crowns'),M=new THREE.Matrix4();let found=0;
 for(let i=0;i<m.count;i++){const p=new THREE.Vector3(),q=new THREE.Quaternion(),s=new THREE.Vector3();m.getMatrixAt(i,M);M.decompose(p,q,s);
  const e=C.emerge.find(([x,z])=>Math.hypot(p.x-x,p.z-z)<.5);if(!e)continue;found++;
  assert.ok(inCastle(p.x,p.z)&&s.y>=Tr.CANOPY_NIGHT.tree,'a castle-side tree');
  assert.ok(Math.hypot(p.x+600,p.z-30)>=240,'a back-row tree, against the crag');
  const [x,top]=px(new THREE.Vector3(p.x,p.y+s.y/2,p.z)),[,up]=px(new THREE.Vector3(p.x,p.y-s.y/2+(e[2]*s.y),p.z));
  assert.ok(x>=260&&x<=1250,'in the belt (x 260-1250)');
  assert.ok(top-up>=20&&top-up<=45,`rises ${(top-up).toFixed(0)} px`);}
 assert.equal(found,C.emerge.length,'every emergent tree is placed');
 assert.ok(C.emerge.every(([x,z])=>Math.hypot(x-WAVERLEY_W43_BIRCH.at[0],z-WAVERLEY_W43_BIRCH.at[1])>5),'not the birch');
 for(const n of ['waverley-garden-crowns','waverley-tree-crowns','waverley-wood-crowns']){const vs=program(mesh(n).material as THREE.Material).vertexShader;
  const at=vs.indexOf('W44 C3: castle-side crowns each their own scale');
  assert.ok(at>vs.indexOf('W43 C3: castle-side crowns toned'),`${n}: after W43, whose tint it multiplies`);
  assert.ok(at<vs.indexOf('W35 C3: a conifer\'s sprays keep their own place'),'before a conifer takes its own place and tint back');
  assert.ok(vs.includes('float w44Tree = vLeafCastle * ( 1.0 - leafCone ) * ( 1.0 - w44Birch )'),'castle-side broadleaves only');
  assert.ok(vs.includes('leafS *= w44K; leafSy *= w44K;'),'the clumps scaled with their crown');
  assert.ok(vs.includes('* ( 1.0 - w44West ) * ( 1.0 - w44Em );'),'the right-edge and emergent trees never in the dark group');
  assert.ok(!vs.includes('W44 C3: each bank shrub'),`${n}: not the bank's lines`);}
});

test('W44 C3: the palette greyed toward wv3-a, cool dark trees, each its own value, shaded cores; by day only',()=>{
 const T=WAVERLEY_W44_TONE;
 // saturation from about .59 toward wv3-a's .44: red and blue up against green, blue most
 assert.ok(T.grey[0]>1&&T.grey[2]>T.grey[0]&&T.grey[1]===1,'toward grey');
 const g=[.043,.066,.012].map((v,i)=>v*T.grey[i]),sat=(c:number[])=>(Math.max(...c)-Math.min(...c))/Math.max(...c);
 const srgb=(c:number[])=>c.map(v=>Math.pow(v,1/2.2));
 assert.ok(sat(srgb(g))<=.5&&sat(srgb(g))>=.4,`belt saturation ${sat(srgb(g)).toFixed(2)} (d9e12bbb median .043,.066,.012 linear; wv3-a .44)`);
 assert.ok(T.cool[0]<T.cool[1]&&T.cool[2]<T.cool[1]&&lum(T.cool)<=.8&&lum(T.cool)>=.6,'the dark trees cool by their red, not teal (p1: a teal-grey cast), not near-black (W42: no black lobes)');
 assert.ok(T.dark<T.darkBack&&T.darkBack<=.4,'more dark trees in the back rows, a minority');
 assert.ok(T.value[0]<1&&T.value[1]>1&&T.core>=.6&&T.core<1,'each tree its own value; the core shaded');
 const vs=program(mesh('waverley-garden-crowns').material as THREE.Material).vertexShader,fs=program(mesh('waverley-garden-crowns').material as THREE.Material).fragmentShader;
 assert.ok(vs.includes('vLeafTint.rgb *= mix( vec3( 1.0 ), w44Tone'),'in the species tint');
 assert.ok(fs.includes('diffuseColor.rgb *= mix( vec3( 1.0 ), vLeafTint.rgb, 1.0 - leafDark );'),'which the fragment applies by day only');
});

test('W44 C3: the bank\'s shrubs each their own height (lowered only), width and value, a ragged top, the foot shaded by day',()=>{
 const K=WAVERLEY_W44_BANK;
 assert.ok(K.tall[0]>=.8&&K.tall[1]>1&&K.tall[1]<=1.5&&K.cap<=3.4,'rising and falling, every shrub under the 3.4 m bank-shrub cap (waverley-city-fabric.test.ts)');
 // every bank shrub drawn (1.8 of its half-height over its foot, leafBloom's bloomH) no taller than the cap at its tallest
 {const bm=mesh('waverley-bloom-shrubs'),M=new THREE.Matrix4();let top=0;
  for(let i=0;i<bm.count;i++){const p=new THREE.Vector3(),q=new THREE.Quaternion(),s=new THREE.Vector3();bm.getMatrixAt(i,M);M.decompose(p,q,s);
   const h=1.8*s.y,T=Math.min(K.tall[1],Math.max(1,K.cap/Math.max(h,.1)));if(T>1)top=Math.max(top,T*(h+.5*K.stagger*s.y));}
  assert.ok(top<=3.4+1e-9&&top>0,`tallest grown bank shrub ${top.toFixed(2)} m (a shrub is grown only to the cap, never cut below its own height)`);
  assert.ok(program(bm.material as THREE.Material).vertexShader.includes(`max( 1.0, ${K.cap.toFixed(3)} / max( 1.8 * w44Hy, 0.1 ) )`),'the cap in the program');}
 assert.ok(K.wide[0]>1&&K.wide[1]>=1.5&&K.stagger>0&&K.stagger<=.5,'wider, so neighbours overlap into one hedge (p1: pills); its top ragged');
 assert.ok(K.reach>=3&&K.reach<=3.5&&!('sink' in K),'the right part run together (p2: floating discs 4-6 m apart); not sunk (p3b: a black band along the lawn)');
 assert.ok(K.run>=4&&K.run<=10,'the top rises and falls over several shrubs (3 m apart), not shrub by shrub');
 assert.ok(K.value[0]<1&&K.value[1]>1&&K.foot<1&&K.footH<=.2,'its own value; contact shade at the foot');
 const sh=program(mesh('waverley-bloom-shrubs').material as THREE.Material);
 assert.ok(sh.vertexShader.includes('W44 C3: each bank shrub its own height'),'the bank\'s clumps');
 assert.ok(!sh.vertexShader.includes('leafC.y -= step( leafC.y, leafO.y )')&&sh.vertexShader.includes(`leafWide = max( leafWide, ${K.reach.toFixed(3)} / max( leafS, 0.1 ) )`),'sunk and reaching');
 assert.ok(sh.vertexShader.includes(`leafNoiseV( vec3( leafO.xz / ${K.run.toFixed(3)}, 4.5 ) )`),'its height by a noise along the bank');
 assert.ok(!sh.vertexShader.includes('W44 C3: castle-side crowns'),'not the crowns\' lines');
 const at=sh.fragmentShader.indexOf('W44 C3: each bank shrub its own leaf value');
 assert.ok(at>sh.fragmentShader.indexOf('W43 C3: the bank parted'),'after W43\'s bank');
 assert.ok(/W44 C3: each bank shrub its own leaf value[^]*?bloomH \) \), bloomDay \); \}/.test(sh.fragmentShader),'by day only');
 for(const n of ['waverley-garden-crowns','waverley-tree-crowns','waverley-wood-crowns'])
  assert.ok(!program(mesh(n).material as THREE.Material).fragmentShader.includes('W44 C3: each bank'),`${n}: not the bank's lines`);
});

test('W44 C3 pass 2: each castle-side crown lit on its left flank and shaded on its right, real contrast inside the crown, by day only',()=>{
 const F=WAVERLEY_W44_FLANK;
 assert.ok(F.dir[0]<0&&F.dir[1]>0&&Math.abs(Math.hypot(F.dir[0],F.dir[1])-1)<.01,'lit from the viewer\'s upper left (R-wv3-a)');
 assert.ok(F.lit*lum(F.tint)/F.shade>=2,'lit flank at least twice the shaded (p1: the contrast inside each crown was missing)');
 assert.ok(F.tint[1]>=F.tint[2]+.15&&F.tint[0]>F.tint[2]&&F.tint[2]>=.8,'the lit flank yellow-green, gently (p2a: saturation back up)');
 assert.ok(F.shade>=.5,'deep shade, not black (W42: no near-black lobes)');
 const fs=program(mesh('waverley-garden-crowns').material as THREE.Material).fragmentShader;
 const at=fs.indexOf('W44 C3: each castle-side crown lit on its left flank');
 assert.ok(at>fs.indexOf('W27 pass 2 C3: the crown\'s sun half')&&at<fs.indexOf('W34 C3: the crown\'s boughs'),'inside the castle-side block, after the halves');
 assert.ok(at>fs.indexOf('if ( vLeafCastle > 0.5 ) {'),'castle-side crowns only');
 assert.ok(/W44 C3: each castle-side crown lit on its left flank[^]*?1\.0 - clamp\( uLeafNight, 0\.0, 1\.0 \) \); \}/.test(fs),'by day only');
});
