// Wave 20 city C3 (Princes Street Gardens): soft crown rims, the castle view's lawn open to the tree foot, no saplings on the cliff
// face, crisp mown bands on the near lawns (web/src/waverley-city-trees.ts, waverley-city-ground.ts).
import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import {buildWaverleyScene} from '../src/waverley-scene.ts';
import * as G from '../src/waverley-city-ground.ts';
import * as Tr from '../src/waverley-city-trees.ts';
import {unpackWaverleyScene} from '../../core/waverley-data.ts';
import sceneFile from '../src/data/waverley-scene.json' with {type:'json'};

const scene=buildWaverleyScene({lighting:false}),data=unpackWaverleyScene(sceneFile),T=scene.terrain;
test.after(()=>scene.dispose());
const trees=G.placeTrees(T,new G.Footprints([...data.buildings,...data.roofs].map(b=>b.outer)));
const inBox=(t:{x:number;z:number},b:readonly number[])=>t.x>=b[0]&&t.x<=b[1]&&t.z>=b[2]&&t.z<=b[3];
const program=(m:THREE.Material)=>{const {vertexShader,fragmentShader}=THREE.ShaderLib.lambert!,sh={vertexShader,fragmentShader,uniforms:{}};m.onBeforeCompile(sh as never,undefined as never);return sh;};
const f=(v:number)=>v.toFixed(3);
const pip=(x:number,z:number,p:readonly (readonly number[])[])=>{let y=false;for(let i=0,j=p.length-1;i<p.length;j=i++)if((p[i][1]>z)!==(p[j][1]>z)&&x<(p[j][0]-p[i][0])*(z-p[i][1])/(p[j][1]-p[i][1])+p[i][0])y=!y;return y;};
const mappedWood=(x:number,z:number)=>G.LANDUSE.areas.wood.some(rs=>pip(x,z,rs[0])&&!rs.slice(1).some(h=>pip(x,z,h)));

test('W20 C3: a leaf clump\'s rim is a coverage ramp (alphaToCoverage), not a hard discard',()=>{
 const S=(Tr as unknown as {LEAF_SOFT?:{px:number;radiusPx:readonly [number,number]}}).LEAF_SOFT;assert.ok(S,'LEAF_SOFT');
 assert.ok(S.px>=1&&S.px<=3,'a pixel or two: an antialiased rim, not a dithered blur');
 // own capture (p1e): far crowns keep the hard cut (the overview's woods read blurred)
 assert.ok(S.radiusPx[0]>=3&&S.radiusPx[1]>S.radiusPx[0]);
 for(const name of ['waverley-garden-crowns','waverley-tree-crowns','waverley-wood-crowns']){
  const m=(scene.group.getObjectByName(name) as THREE.Mesh).material as THREE.Material;assert.equal(m.alphaToCoverage,true,name);
  // own capture (p1b): the frame's alpha untouched (a stored rim alpha drew a pale outline), the colour written as an opaque draw
  assert.equal(m.blending,THREE.CustomBlending);assert.equal(m.transparent,false);
  assert.deepEqual([m.blendSrc,m.blendDst,m.blendSrcAlpha,m.blendDstAlpha],[THREE.OneFactor,THREE.ZeroFactor,THREE.ZeroFactor,THREE.OneFactor]);
  const fs=program(m).fragmentShader;
  assert.ok(fs.includes(`leafAlpha = clamp( 0.5 + leafE / ( max( ${f(S.px)} * smoothstep( ${f(S.radiusPx[0])}, ${f(S.radiusPx[1])}, 1.0 / leafPx ), 1e-3 ) * leafPx ), 0.0, 1.0 )`),'the ramp');
  assert.ok(fs.includes('if ( leafAlpha <= 0.0 ) discard;'),'only the uncovered part discarded');
  assert.ok(fs.indexOf('diffuseColor.a *= leafAlpha;')>0&&fs.indexOf('diffuseColor.a *= leafAlpha;')<fs.indexOf('#include <opaque_fragment>'),'the coverage is the alpha written');
  assert.ok(!/< [0-9.]+ \) discard;/.test(fs),'no hard cut left');}
});

test('W20 C3: the castle view\'s lawn runs back to the tree foot; the rhododendron bank moves with it',()=>{
 const L=(G as unknown as {LAWN_OPEN?:{box:readonly number[];top:number}}).LAWN_OPEN;assert.ok(L,'LAWN_OPEN');
 // no placed (non-OSM) woodland tree or belt tree stands on the low lawn in the box; the OSM-mapped wood keeps its trees (SOURCED)
 const low=trees.filter(t=>t.kind==='wood'&&inBox(t,L.box)&&T.heightAt(t.x,t.z)<L.top&&!mappedWood(t.x,t.z));
 assert.equal(low.length,0,`${low.length} trees on the lawn`);
 const bankLow=trees.filter(t=>t.tone===G.ROCK_FOOT.bank.tone&&inBox(t,L.box)&&T.heightAt(t.x,t.z)<L.top-1.5);
 assert.equal(bankLow.length,0,`${bankLow.length} belt shrubs out on the lawn`);
 const band=trees.filter(t=>t.tone===G.GARDEN_FOOT.band.tone);
 assert.ok(G.GARDEN_FOOT.band.from>=L.top-1.5,'the band at the new tree foot');
 assert.ok(band.length>=60&&band.every(t=>T.heightAt(t.x,t.z)>=G.GARDEN_FOOT.band.from-1e-6),`${band.length} shrubs`);
 // the box covers the castle view's lawn band only (MEASURED: x -640 to -430 projects to the view's x ~100-800)
 assert.ok(L.box[0]>=G.ROCK_FOOT.box[0]&&L.box[1]<=G.GARDEN_FOOT.box[1]);
});

test('W20 C3: no hanging-wood sapling on the face the rock-foot belt clothes',()=>{
 assert.equal(trees.filter(t=>t.hanging&&inBox(t,G.ROCK_FOOT.box)).length,0);
 assert.ok(trees.filter(t=>t.hanging).length>900,'the hanging wood elsewhere stands');
});

test('W20 C3: near mown lawns carry crisp world-space bands, faded out far off',()=>{
 const M=(G as unknown as {LAWN_MOWN?:{box:readonly number[];width:number;amp:number;fade:readonly [number,number];turf:{cells:readonly number[];amp:number;fade:readonly [number,number]}}}).LAWN_MOWN;assert.ok(M,'LAWN_MOWN');
 const cover=scene.group.getObjectByName('waverley-ground-cover') as THREE.Mesh,fs=program(cover.material as THREE.Material).fragmentShader;
 // re-pinned W25 (both city baselines, 023634bf, deliberately: the Scott lawn reads flat with no mowing stripes; R-wv3-b's are strong):
 // the West gardens keep M.amp, the East gardens (the Scott view) take LAWN_MOWN.east.amp; same checks otherwise
 assert.ok(fs.includes(`float mownU = vCrispW.x / ${f(M.width)}`)&&fs.includes(`mix( ${f(M.amp)}, ${f(G.LAWN_MOWN.east.amp)}, mownEast ) * ( 2.0 * mownSq - 1.0 )`)&&fs.includes('* mownIn; }')&&fs.includes(`step( ${f(M.box[0])}, vCrispW.x )`),'on the mown lawn mask, in the gardens');
 // own capture (p1c): not on Calton Hill (the panorama's foreground grass, x 300 and east), the gardens only
 assert.ok(M.box[1]<0&&M.box[0]<=-930&&M.box[3]>=480,'Princes Street Gardens, West and East');
 assert.ok(fs.includes(`smoothstep( ${f(M.fade[0])}, ${f(M.fade[1])}, mownW )`),'faded by the pixel\'s span of a band');
 assert.ok(fs.includes(`${f(M.turf.amp)} * ( 2.0 * turfN - 1.0 )`)&&fs.includes(`smoothstep( ${f(M.turf.fade[0])}, ${f(M.turf.fade[1])}, turfPx )`),'the turf mottle, faded far off');
 assert.ok(M.width>=3&&M.width<=6&&M.amp>0&&M.amp<=.12,'broad, subtle-but-visible mower bands (the West gardens)');
 assert.ok(G.LAWN_MOWN.east.amp>M.amp&&G.LAWN_MOWN.east.amp<=.25,'re-pinned W25: strong bands in the East gardens (R-wv3-b)');
});
