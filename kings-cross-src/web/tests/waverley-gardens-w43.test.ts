// Waverley wave 43, gardens (C3; both city baselines on 38ed197f, wv-castle-from-princes-st against R-wv3-a): the castle-side crowns
// toned by depth (sunlit front rows, darker rows behind) with broken tops; the tall tree's bole under its leaves and its hollow shaded;
// the birch a fresh green; the flowering bank parted into dark masses with blossom on their tops
// (web/src/waverley-gardens-w43.ts, in waverley-city-trees.ts leafSprites and leafBloom).
import test,{after} from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import {buildWaverleyScene} from '../src/waverley-scene.ts';
import * as G from '../src/waverley-city-ground.ts';
import * as Tr from '../src/waverley-city-trees.ts';
import {WAVERLEY_W42_BIRCH} from '../src/waverley-gardens-w42.ts';
import {WAVERLEY_W43_CROWNS,WAVERLEY_W43_TALL,WAVERLEY_W43_BIRCH,WAVERLEY_W43_BANK,WAVERLEY_W43_OPEN} from '../src/waverley-gardens-w43.ts';

const scene=buildWaverleyScene({lighting:false});
after(()=>scene.dispose());
const program=(m:THREE.Material)=>{const sh={vertexShader:THREE.ShaderLib.lambert.vertexShader,fragmentShader:THREE.ShaderLib.lambert.fragmentShader,uniforms:{} as Record<string,THREE.IUniform>};
 m.onBeforeCompile(sh as never,undefined as never);return sh;};
const mesh=(name:string)=>{const m=scene.group.getObjectByName(name) as THREE.InstancedMesh|undefined;assert.ok(m,name);return m;};
const lum=(c:readonly number[])=>.2126*c[0]+.7152*c[1]+.0722*c[2];

test('W43 C3: castle-side crowns lit in the front rows, darker and cooler behind, each tree its own value; tops broken, by vertex only',()=>{
 const C=WAVERLEY_W43_CROWNS;
 assert.ok(lum(C.lit)>=1.2&&lum(C.back)<=.9,'front rows lit, the rows behind shaded (R-wv3-a: 0.85 against 0.58 of the lawn)');
 assert.ok(C.lit[2]<C.lit[1]&&C.back[2]>C.back[1],'the front yellow-green, the back cooler');
 assert.ok(C.nearLit>=1&&C.nearLit<lum(C.lit),'the near trees only a little lit');
 assert.ok(C.front[0]>=210&&C.front[1]<=300&&C.front[0]<C.front[1],'the belt\'s front rows 210-240 m out, its back rows 265-310 m');
 assert.ok(C.vary>0&&C.vary<=.25,'each tree its own value');
 assert.ok(C.upper.out[0]>0&&C.upper.out[1]<=.35&&C.upper.size<1&&C.upper.size>=.75,'the top clumps stand a little out, a little smaller');
 for(const n of ['waverley-garden-crowns','waverley-tree-crowns','waverley-wood-crowns']){const vs=program(mesh(n).material as THREE.Material).vertexShader;
  const at=vs.indexOf('W43 C3: castle-side crowns toned by their depth');
  assert.ok(at>0,n);
  assert.ok(at>vs.indexOf('vLeafTint = vec4( mix( vec3( 1.0 ), leafSp'),'after the species tint, which it multiplies');
  assert.ok(at<vs.indexOf('W35 C3: a conifer\'s sprays keep their own place'),'before a conifer takes its own place and tint back');
  assert.ok(vs.includes('float w43Tree = vLeafCastle * ( 1.0 - leafCone )'),'castle-side trees only, no conifer');
  assert.ok(vs.includes('w43Tree * ( 1.0 - w43Birch ) );'),'the depth tone gated on the castle-side trees');}
 // the tone is in the species tint, which the fragment applies by day only
 const fs=program(mesh('waverley-garden-crowns').material as THREE.Material).fragmentShader;
 assert.ok(fs.includes('diffuseColor.rgb *= mix( vec3( 1.0 ), vLeafTint.rgb, 1.0 - leafDark );'),'the tint is the day\'s');
});

test('W43 C3: the tall tree\'s lower leaves drawn before its bole, its hollow shaded; the birch a fresh green, not the pale budding tint',()=>{
 const T=WAVERLEY_W43_TALL,B=WAVERLEY_W43_BIRCH;
 assert.ok(T.pull>0&&T.pull<=2&&T.low<=0&&T.close>0&&T.close<.6&&T.core>=.45&&T.core<1,'drawn in, not folded past the bole');
 assert.deepEqual([...B.at],[...WAVERLEY_W42_BIRCH.at]);assert.deepEqual([...B.at],[...G.BIRCH_SPECIMEN.at]);
 const budding=Tr.LEAF_SPECIES.kinds[Tr.LEAF_SPECIES.kinds.length-1].tint;
 assert.ok(B.tint[1]>B.tint[0]&&B.tint[1]>B.tint[2],'green dominant');
 assert.ok(B.inner>=.6&&B.inner<1&&B.low>=.8&&B.low<1,'a shaded middle, the lower lobes only a little darker (W42: no near-black lobe)');
 assert.ok(B.tint[2]/B.tint[1]<.7&&budding[2]/budding[1]>2,'not the budding kind\'s blue-heavy (pale) tint');
 // re-pinned (own test, deliberately: landing scorer p2 asked the birch's hue warmed to its neighbours' 79-86 degrees): red to .85 of green, was .7
 assert.ok(B.tint[0]/B.tint[1]<=.85&&B.tint[0]/B.tint[1]>=.75&&B.tint[2]/B.tint[1]<=.2,'a saturated warm green through the tall form\'s grey (p1: pale, median 99)');
 assert.ok(B.leaf[0]<.8&&B.leaf[1]>1.1,'each clump its own tone: leaf-level contrast');
 const vs=program(mesh('waverley-garden-crowns').material as THREE.Material).vertexShader;
 assert.ok(vs.includes(`mix( ${B.leaf[0].toFixed(3)}, ${B.leaf[1].toFixed(3)}, w43Clump ), w43Birch )`),'in the birch\'s tint only');
 assert.ok(vs.includes('w43Tall = w43Tree * vLeafTall * leafNearC * step( 2.6, leafS ) * ( 1.0 - w43Birch )'),'W42\'s tall-tree gate');
});

test('W43 C3: the flowering bank parted by day into dark masses with deep shade between, blossom on their tops; the bloom draw only',()=>{
 const K=WAVERLEY_W43_BANK;
 assert.ok(K.hollow<=.4&&K.mass<=1&&K.mass>K.hollow&&K.foot<1,'shade between the masses and at the foot');
 // mean darkening about halfway between hollow and mass: the bank's median toward R-wv3-a's 0.72 of the lawn from 38ed197f's 0.98
 const mid=(K.hollow+K.mass)/2;assert.ok(mid>=.5&&mid<=.7,`${mid}`);
 assert.ok(K.cell>=2&&K.cell<=3.5,'masses some 20-35 px across at the bank\'s range');
 assert.ok(K.headTone.every(v=>v>=.9)&&K.headPeak<=.9,'white heads, not hard dots');
 const fs=program(mesh('waverley-bloom-shrubs').material as THREE.Material).fragmentShader;
 const at=fs.indexOf('W43 C3: the bank parted into dark-green masses');
 assert.ok(at>fs.indexOf('W37 C3: sparse white trusses'),'after the trusses, which it shades with the leaves');
 assert.ok(fs.includes(`diffuseColor.rgb *= mix( 1.0, mix( ${K.hollow.toFixed(3)}, ${K.mass.toFixed(3)}, w43M ) * w43Foot, bloomDay );`),'by day only');
 assert.ok(/float w43Head = [^;]*\* bloomDay;/.test(fs),'the heads by day only');
 assert.ok(K.breakCell>=.3&&K.breakCell<=.6&&K.breakDark<=.5&&K.breakAt[0]<K.breakAt[1],'white patches broken into small clusters (p1: smears)');
 assert.ok(fs.includes('w43Bright * bloomDay ); }')&&fs.indexOf('float w43Bright')>fs.indexOf('float w43Head'),'after every white term, by day only');
 for(const n of ['waverley-garden-crowns','waverley-tree-crowns','waverley-wood-crowns'])
  assert.ok(!program(mesh(n).material as THREE.Material).fragmentShader.includes('W43 C3: the bank'),`${n}: not the bank's lines`);
 assert.ok(!program(mesh('waverley-bloom-shrubs').material as THREE.Material).vertexShader.includes('W43 C3: castle-side crowns'),'the bank\'s clumps not moved');
});

test('W43 C3 pass 5: the crowns opened by clump placement (no alpha): outer clumps further out and smaller, their widths varied; the tall tree gently',()=>{
 const O=WAVERLEY_W43_OPEN;
 assert.ok(O.spread>1&&O.spread<=1.2&&O.size<1&&O.size>=.75,'outer clumps a little further out and smaller, each still touching the centre');
 assert.ok(O.tallSpread>1&&O.tallSpread<O.spread&&O.tallSize>O.size&&O.tallSize<1,'the tall tree gentler (W42 p1: parted, floating lumps)');
 assert.ok(O.wide[0]<1&&O.wide[1]>1,'each clump its own width');
 assert.ok(O.drop>0&&O.drop<=.35&&O.tallDrop>0&&O.tallDrop<O.drop,'more outer clumps left out, the tall tree fewer');
 // the centre clump is never left out (every outer clump overlaps it, so none floats free): it sits inside W42's `outer` radius
 const g=Tr.spriteCrownGeometry(Tr.LEAF_SPRITES.garden),p=g.getAttribute('position');let inner=0;for(let i=0;i<p.count;i+=4)if(Math.hypot(p.getX(i),p.getY(i),p.getZ(i))<.25)inner++;g.dispose();assert.equal(inner,1);
 const vs=program(mesh('waverley-garden-crowns').material as THREE.Material).vertexShader;
 assert.ok(vs.includes('float w43Open = w43Crown * w43Outer, w43OpenT = w43Tall * w43Outer;'),'outer clumps of the castle-side crowns and the tall tree only');
 assert.ok(vs.includes(`leafK *= 1.0 - w43Open * step( w43Gone, ${O.drop.toFixed(3)} ) - w43OpenT * step( w43Gone, ${O.tallDrop.toFixed(3)} );`),'left out as zero-size quads');
 assert.ok(!program(mesh('waverley-bloom-shrubs').material as THREE.Material).vertexShader.includes('w43Open'),'not the bank');
 const fs=program(mesh('waverley-garden-crowns').material as THREE.Material).fragmentShader;
 assert.equal(fs.match(/discard;/g)?.length??0,1,'no new alpha cut (city-w4:29)');
});
