// Wave 4 city (C2, C3, C5, C6): the Scott Monument's soot and spire gablets, the leafy crowns, the stone range and chimney pots,
// Arthur's Seat's colour and Princes Street's kerbs.
import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import {buildWaverleyScene} from '../src/waverley-scene.ts';
import {LEAF_PALETTE,LEAF_BREAKUP_KEY,LEAF_BREAKUP,fogCapT} from '../src/waverley-city-trees.ts';
import * as Trees from '../src/waverley-city-trees.ts';
import {streetEdges,STREET_EDGE,STREET_PAINT,GROUND_COLOURS} from '../src/waverley-city-ground.ts';
import {CRAG_AIR,PARK_AIR} from '../src/waverley-backdrop.ts';
import {SCOTT_TIERS,SCOTT_GABLET,SCOTT_SOOT_KEY,WAVERLEY_SANDSTONE,CITY_HAZE,cityHazeGrade,HOLYROOD_AIR} from '../src/waverley-city.ts';
import {WAVERLEY_HAZE} from '../src/station-weather.ts';

const scene=buildWaverleyScene({lighting:false});
test.after(()=>scene.dispose());
const rim=(fs:string,m:THREE.Material)=>{ // W20 C3 re-pin (deliberate; lead ruling re-ruling W4 pass 3 for this rim, after G/scores/waverley-w20-gardens-p1-cmp-score.md
  // found no band, wedge or dot pattern in the panorama at 2-6x and credited the soft rim): the one cut is the leaf clump's rim, now a
  // coverage ramp at most LEAF_SOFT.px (about 2 px) wide, only on clumps LEAF_SOFT.radiusPx[0] px across or more; a far, small clump keeps the
  // hard cut (its ramp floored at 1e-3 px: coverage 0 or 1, no alpha); the alpha written is that ramp's and nothing else
  const L=(Trees as unknown as {LEAF_SOFT:{px:number;radiusPx:readonly [number,number]}}).LEAF_SOFT,f=(v:number)=>v.toFixed(3);
  assert.ok(L.px>0&&L.px<=2.5&&L.radiusPx[0]>=3&&L.radiusPx[1]>L.radiusPx[0],'a bounded rim, near clumps only');
  assert.match(fs,/float leafE = 1\.0 - leafR \+ leafDetail \* [0-9.]+ \* \( leafCut - 0\.5 \) - [0-9.]+;/);
  assert.ok(fs.includes(`leafAlpha = clamp( 0.5 + leafE / ( max( ${f(L.px)} * smoothstep( ${f(L.radiusPx[0])}, ${f(L.radiusPx[1])}, 1.0 / leafPx ), 1e-3 ) * leafPx ), 0.0, 1.0 );`),'the bounded ramp');
  assert.equal(fs.match(/discard;/g)?.length??0,1);assert.ok(fs.includes('if ( leafAlpha <= 0.0 ) discard;'));
  assert.equal(fs.match(/diffuseColor\.a \*=/g)?.length??0,1);assert.ok(fs.includes('diffuseColor.a *= leafAlpha;'),'the only alpha write is the rim ramp');
  assert.equal(fs.match(/leafAlpha = /g)?.length??0,2,'leafAlpha set only at its declaration (1.0) and by the ramp');
  assert.ok(m.alphaToCoverage&&m.blending===THREE.CustomBlending&&m.blendSrcAlpha===THREE.ZeroFactor&&m.blendDstAlpha===THREE.OneFactor,'coverage through the rim only; the frame alpha kept');
 };
/** The program text a material compiles to: its onBeforeCompile over three's own shader for its type. */
const compiled=(m:THREE.Material,lib:keyof typeof THREE.ShaderLib)=>{const sh={vertexShader:THREE.ShaderLib[lib].vertexShader,fragmentShader:THREE.ShaderLib[lib].fragmentShader,uniforms:{}} as unknown as THREE.WebGLProgramParametersWithUniforms;m.onBeforeCompile(sh,{} as THREE.WebGLRenderer);return sh;};

test('W4 C3: the Waverley crowns are broken up per fragment, clumped tones and a darker underside (no outline cut); Perth\'s are not touched',()=>{
 for(const name of ['waverley-tree-crowns','waverley-wood-crowns']){
  const m=(scene.parts.buildings.getObjectByName(name) as THREE.InstancedMesh).material as THREE.MeshLambertMaterial;
  assert.ok(m.customProgramCacheKey().includes(LEAF_BREAKUP_KEY),name);
  const sh=compiled(m,'lambert');
  assert.match(sh.fragmentShader,/leafNoise\( vLeafW/);
  // pass 3: the outline cut is removed (lead: it left a floating chevron and a coverage dot grid in the panorama), so no fragment is discarded
  // W8 C3 re-pin (deliberate; the wave 8 brief asks for the outline broken by shader alpha): the one cut is the leaf clump's rim
  // (leafSprites), and it fades to a clean disc as the clump shrinks on screen (leafDetail), so no far crown speckles: the pass 3
  // failure (a coverage dot grid, slivers) cannot come back
  rim(sh.fragmentShader,m); // W20 C3 re-pin (see rim): the cut's same terms, now the bounded coverage ramp
  assert.match(sh.vertexShader,/instanceMatrix \* leafW/);
 }
 // the copper beech no longer a red that pulls the eye (panorama x 935-1095): red at most 1.25 of green
 const copper=LEAF_PALETTE.find(e=>e.rgb[0]>e.rgb[1])!;assert.ok(copper.rgb[0]/copper.rgb[1]<=1.25,`copper ${copper.rgb}`);
});

test('W4 C2: the Scott Monument\'s stone is sooted in streaks and patches, and a gablet stands over every tier face, its spire crocketed',()=>{
 const mesh=scene.parts.buildings.getObjectByName('waverley-scott-monument') as THREE.Mesh,m=mesh.material as THREE.MeshLambertMaterial;
 assert.ok(m.customProgramCacheKey().includes(SCOTT_SOOT_KEY));
 const sh=compiled(m,'lambert');assert.match(sh.fragmentShader,/scottSoot\(/);assert.match(sh.vertexShader,/vScottW/);
 const p=mesh.geometry.getAttribute('position');let sb=Infinity;for(let i=0;i<p.count;i++)sb=Math.min(sb,p.getY(i));
 // a gablet over each of the four faces of every tier: an upright triangle (front and back) on the tier's top, its apex SCOTT_GABLET's rise over it
 const g=mesh.geometry,ix=g.index,tri=(k:number)=>[0,1,2].map(j=>new THREE.Vector3().fromBufferAttribute(p,ix?ix.getX(k*3+j):k*3+j));
 for(const t of SCOTT_TIERS){const top=sb+t.top;let n=0;
  for(let k=0;k<(ix?ix.count:p.count)/3;k++){const v=tri(k),N=new THREE.Vector3().crossVectors(v[1].clone().sub(v[0]),v[2].clone().sub(v[0])).normalize();
   const ys=v.map(q=>q.y).sort((a,b)=>a-b);if(Math.abs(N.y)<.05&&Math.abs(ys[0]-top)<.02&&Math.abs(ys[1]-top)<.02&&ys[2]-top>=SCOTT_GABLET.minRise&&ys[2]-top<=SCOTT_GABLET.maxRise)n++;}
  assert.ok(n>=8,`${n} gablet faces on the tier at ${t.top} m`);}
});

test('W4 C6: a carriageway (Princes Street\'s 7 m) has pale granite kerbs and cool flagged footways either side, painted under the land use; a lane has none',()=>{
 const e=streetEdges(7)!;assert.equal(e.kerb,7+2*STREET_EDGE.kerb);assert.equal(e.footway,7+2*STREET_EDGE.footway);
 assert.equal(streetEdges(4.5),undefined);assert.equal(streetEdges(5.5),undefined);
 const lum=(h:string)=>[1,3,5].reduce((s,i)=>s+parseInt(h.slice(i,i+2),16),0)/3,warmth=(h:string)=>parseInt(h.slice(1,3),16)-parseInt(h.slice(5,7),16);
 assert.ok(lum(STREET_PAINT.kerb)>lum(STREET_PAINT.footway)&&lum(STREET_PAINT.footway)>lum(GROUND_COLOURS.lane),'kerb over footway over tarmac');
 assert.ok(warmth(STREET_PAINT.footway)<warmth(GROUND_COLOURS.paving),'the flags cooler than the city\'s tan paving');
});

test('W4 C6: Salisbury Crags are dark bands veiled less than the park\'s grass, and the steep ground darkens toward them',()=>{
 assert.ok(CRAG_AIR.cap<PARK_AIR.cap&&CRAG_AIR.shade<PARK_AIR.shade);
 const mesh=scene.parts.terrain.getObjectByName('waverley-backdrop-ground') as THREE.Mesh,air=mesh.geometry.getAttribute('air'),col=mesh.geometry.getAttribute('color');
 let crag=0,band=0;for(let i=0;i<air.count;i++){if(Math.abs(air.getY(i)-CRAG_AIR.cap)<1e-6){crag++;assert.ok(.2126*col.getX(i)+.7152*col.getY(i)+.0722*col.getZ(i)<.13,'a crag vertex is dark');}
  // a band vertex: in the park's air, darker than any plain grass or gorse tone (0.9 of the darkest, 0.38 green at 0.67)
  else if(Math.abs(air.getY(i)-PARK_AIR.cap)<1e-6&&col.getY(i)<.38*.67*.9&&col.getY(i)>.12)band++;}
 assert.ok(crag>30,`${crag} crag vertices`);assert.ok(band>30,`${band} darkened band vertices`);
});

test('W4 C5: the stone runs from honey to sooty grey-brown block by block: a third of the blocks dark, the darkest half the city stone',()=>{
 const lum=(c:readonly number[])=>.2126*c[0]+.7152*c[1]+.0722*c[2];
 const dark=WAVERLEY_SANDSTONE.filter(t=>lum(t.rgb)<.8);
 assert.ok(dark.reduce((s,t)=>s+t.share,0)>=.33,'a third of the blocks sooted or grey-brown');
 assert.ok(Math.min(...WAVERLEY_SANDSTONE.map(t=>lum(t.rgb)))<=.52&&Math.max(...WAVERLEY_SANDSTONE.map(t=>lum(t.rgb)))>=1.05,'honey to soot');
 // the grey-brown is warm, not a neutral grey
 assert.ok(dark.some(t=>t.rgb[0]/t.rgb[2]>=1.15));
});

test('W4 C6: the city\'s fabric, monuments and crowns grade their haze up with distance past CITY_HAZE.from m (never in the Castle\'s clearer air, never from high views); the ground does not, and veils as the park east of HOLYROOD_AIR',()=>{
 assert.deepEqual([...CITY_HAZE.fade],[...WAVERLEY_HAZE.fade],'fades out above the camera heights the haze itself does');
 const fog=(name:string,root=scene.parts.buildings)=>{const o=root.getObjectByName(name) as THREE.Mesh;assert.ok(o,name);const v=compiled(o.material as THREE.Material,'lambert').vertexShader;return v.slice(v.indexOf('#include <fog_vertex>'));};
 for(const name of ['waverley-building-walls','waverley-building-ashlar','waverley-building-tops','waverley-city-monuments'])assert.match(fog(name),/cityHazeGrade\( vFogDepth \)/,name);
 // round 1: graded, the Crags' north end inside the extent went pale in wv-north-bridge-west
 for(const [name,root] of [['waverley-ground-cover',scene.parts.buildings],['waverley-ground',scene.parts.terrain]] as const){const f=fog(name,root);
  assert.doesNotMatch(f,/cityHazeGrade\( vFogDepth \)/,name);assert.match(f,new RegExp(`mix\\( 1\\.0, ${HOLYROOD_AIR.depth.toFixed(3)}`),name);}
 assert.equal(HOLYROOD_AIR.depth,PARK_AIR.depth);
 // the grade itself: none near, CITY_HAZE.boost more at and past CITY_HAZE.to
 assert.equal(cityHazeGrade(CITY_HAZE.from-1,0),1);assert.ok(Math.abs(cityHazeGrade(CITY_HAZE.to+100,0)-(1+CITY_HAZE.boost))<1e-9);assert.equal(cityHazeGrade(2000,400),1);
});

test('W4 C6: the Salisbury Crags\' west face, outside the rough park outline, is crag, not roofscape (wv-north-bridge-west x 340-660)',()=>{
 const mesh=scene.parts.terrain.getObjectByName('waverley-backdrop-ground') as THREE.Mesh,p=mesh.geometry.getAttribute('position'),air=mesh.geometry.getAttribute('air');
 let face=0;for(let i=0;i<p.count;i++){const x=p.getX(i),z=p.getZ(i);if(x>=940&&x<=1080&&z>=620&&z<=850&&p.getY(i)>40&&Math.abs(air.getY(i)-CRAG_AIR.cap)<1e-6)face++;}
 assert.ok(face>=6,`${face} crag vertices on the west face`);
});

test('W4 pass 2-3: the crowns have no outline cut or coverage write (pass 3), and a far crown is veiled at most LEAF_BREAKUP.fogCap in clear air, not graded',()=>{
 for(const name of ['waverley-tree-crowns','waverley-wood-crowns']){
  const m=(scene.parts.buildings.getObjectByName(name) as THREE.InstancedMesh).material as THREE.MeshLambertMaterial,sh=compiled(m,'lambert');
  // pass 3: the outline cut is gone (lead: its soft edge still left a floating chevron and a coverage dot grid), so the crowns write
  // no coverage and no alpha; the underside shade and the haze cap below are unchanged
  // W20 C3 re-pin (deliberate; lead re-ruling of this pass-3 ruling for the bounded rim, G/scores/waverley-w20-gardens-p1-cmp-score.md):
  // coverage and alpha only through the LEAF_SOFT rim ramp, far small clumps hard-cut
  rim(sh.fragmentShader,m);
  assert.match(sh.fragmentShader,/smoothstep\( -0\.9, 0\.6, vLeafUp \)/,'the darker underside');
  const v=sh.vertexShader.slice(sh.vertexShader.indexOf('#include <fog_vertex>'));assert.match(v,/vFogDepth = min\( vFogDepth/);assert.doesNotMatch(v,/cityHazeGrade/);
 }
 const t=fogCapT(LEAF_BREAKUP.fogCap);assert.ok(Math.abs(t*t*(3-2*t)-LEAF_BREAKUP.fogCap)<1e-6);
});
