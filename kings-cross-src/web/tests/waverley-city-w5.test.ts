// Wave 5 city (C2, C3, C5, C6): the New Town's stone toned house by house, the massed crowns' knot and wobble, the Salisbury Crags'
// warm faces with ledges and joints, and the Scott Monument's taller pinnacles and day soot.
import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import {buildWaverleyScene} from '../src/waverley-scene.ts';
import {CITY_BANDS,CITY_BANDS_KEY,cityBandTone,SCOTT_SOOT,SCOTT_PINNACLE} from '../src/waverley-city.ts';
import {WOOD_LOBES,CROWN_WOBBLE} from '../src/waverley-city-trees.ts';
import {CRAG_AIR,CRAG_FACE} from '../src/waverley-backdrop.ts';
import {CASTLE_CRAG} from '../src/waverley-city-monuments.ts';

const scene=buildWaverleyScene({lighting:false});
test.after(()=>scene.dispose());
const find=(name:string)=>(scene.parts.buildings.getObjectByName(name)??scene.group.getObjectByName(name)) as THREE.Mesh;
/** The program a material compiles to (its onBeforeCompile over a stub of three's Lambert chunks). */
const program=(m:THREE.Material)=>{const sh={vertexShader:'#include <common>\n#include <begin_vertex>\n#include <fog_vertex>',fragmentShader:'#include <common>\n#include <color_fragment>\n#include <normal_fragment_maps>\n#include <emissivemap_fragment>\n#include <fog_fragment>',uniforms:{}} as unknown as THREE.WebGLProgramParametersWithUniforms;
 m.onBeforeCompile(sh,{} as THREE.WebGLRenderer);return sh;};
const lum=(c:readonly number[])=>.2126*c[0]+.7152*c[1]+.0722*c[2];

test('W5 C5: the city walls and slates are toned house by house (CITY_BANDS), a third of the ground sooted, not one honey tan; the Castle keeps its own',()=>{
 assert.ok(Math.abs(CITY_BANDS.tones.reduce((s,t)=>s+t.share,0)-1)<1e-9);
 const soot=CITY_BANDS.tones.find(t=>t.name==='soot')!,clean=CITY_BANDS.tones.find(t=>t.name==='cleaned')!;
 assert.ok(lum(soot.rgb)<.5&&lum(clean.rgb)>1.1,'sooted near half, cleaned brighter');
 // the tones fall as their shares over the ground, and a 100 m terrace crosses several houses
 let dark=0,n=0;for(let x=-800;x<1000;x+=7)for(let z=-600;z<600;z+=7){n++;if(cityBandTone(x,z)===soot.rgb)dark++;}
 assert.ok(Math.abs(dark/n-soot.share)<.04,`${(100*dark/n).toFixed(0)}% sooted`);
 const along=new Set<string>();for(let x=0;x<100;x+=1)along.add(String(cityBandTone(x,200)));assert.ok(along.size>=3,`${along.size} tones along a 100 m terrace`);
 for(const [name,part] of [['waverley-building-walls','walls'],['waverley-building-tops','slate']] as const){const m=find(name).material as THREE.Material;
  assert.ok(m.customProgramCacheKey().includes(`${CITY_BANDS_KEY}-${part}`),name);
  const sh=program(m);assert.match(sh.fragmentShader,/diffuseColor\.rgb \*= cityBandTone\( vCityBandW \)/,name);
  assert.ok(sh.fragmentShader.includes(CASTLE_CRAG.box[0].toFixed(4)),`${name}: the Castle's box is left out`);}
});

test('W5 C3: a massed crown is a broad icosahedral lobe and a tetrahedral knot (24 triangles), and every crown wobbles by its place in the world',()=>{
 const woods=find('waverley-wood-crowns');assert.equal(woods.geometry.getAttribute('position').count/3,24);
 assert.ok(WOOD_LOBES.some(l=>'faces' in l&&l.faces===4)&&WOOD_LOBES[0].r>WOOD_LOBES[1].r);
 const p=woods.geometry.getAttribute('position');for(let i=0;i<p.count;i++)assert.ok(Math.hypot(p.getX(i),p.getZ(i))<=1+1e-6&&Math.abs(p.getY(i))<=1+1e-6);
 for(const name of ['waverley-tree-crowns','waverley-wood-crowns']){const sh=program(find(name).material as THREE.Material);
  assert.ok(sh.vertexShader.includes(`transformed *= 1.0 + ${CROWN_WOBBLE.amp.toFixed(3)}`),`${name} wobbles`);
  // the wobble comes after the crown's world place is read, and before the projection
  assert.ok(sh.vertexShader.indexOf('vLeafW = ')<sh.vertexShader.indexOf('transformed *='));}
 assert.ok(CROWN_WOBBLE.amp<=.25,'a wobble, not a shatter');
});

test('W5 C6: the Salisbury Crags\' faces are a warm dolerite brown, blue well under green (no mauve through the haze), with ledges and joints on the faces only',()=>{
 const [r,g,b]=CRAG_FACE.face;assert.ok(r>g&&g-b>=.04,'warm brown, blue under green');assert.ok(lum(CRAG_FACE.face)<.13,'still a dark band');
 const mesh=scene.parts.terrain.getObjectByName('waverley-backdrop-ground') as THREE.Mesh,air=mesh.geometry.getAttribute('air'),col=mesh.geometry.getAttribute('color');
 let face=0;for(let i=0;i<air.count;i++)if(Math.abs(air.getY(i)-CRAG_AIR.cap)<1e-6){face++;assert.ok(col.getX(i)>col.getY(i)&&col.getY(i)>col.getZ(i),'a face vertex is warm');}
 assert.ok(face>30,`${face} face vertices`);
 const sh=program(mesh.material as THREE.Material);assert.match(sh.fragmentShader,/float cragLedge/);assert.match(sh.fragmentShader,/float cragJoint/);
 assert.ok(sh.fragmentShader.includes(`smoothstep( ${(CRAG_AIR.cap+.005).toFixed(3)}`),'the relief only where the vertices carry the crag\'s air');
});

test('W5 C2: the Scott Monument\'s head pinnacles stand 5.75 m and its day soot runs from near-black to a warmer weathered brown',()=>{
 assert.ok(SCOTT_PINNACLE.height>=5.5&&SCOTT_PINNACLE.lesserHeight>=3.5);
 assert.ok(lum(SCOTT_SOOT.dark)<.45&&SCOTT_SOOT.warm[0]>SCOTT_SOOT.warm[2]*1.2,'dark streaks, warm stone');
 const sh=program(find('waverley-scott-monument').material as THREE.Material);
 assert.match(sh.fragmentShader,/vec3 scottSoot\( vec3 p \)/);assert.ok(sh.fragmentShader.includes(SCOTT_SOOT.warm.map(v=>v.toFixed(3)).join(', ')));
});
