// Wave 5 city (C2, C3, C5, C6): the New Town's stone toned block by block, the crowns' wobble, the Salisbury Crags'
// warm faces with ledges and joints, and the Scott Monument's taller pinnacles and day soot.
import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import {buildWaverleyScene} from '../src/waverley-scene.ts';
import {CITY_BANDS,cityBandTone,cityToned,SCOTT_SOOT,SCOTT_PINNACLE,WAVERLEY_CITY_OMIT_IDS,inCastle} from '../src/waverley-city.ts';
import {oldTownLotsW55} from '../src/waverley-oldtown-w55.ts';
import {centre} from '../src/waverley-mesh.ts';
import {CASTLE_CRAG} from '../src/waverley-city-monuments.ts';
import {unpackWaverleyScene} from '../../core/waverley-data.ts';
import sceneFile from '../src/data/waverley-scene.json' with {type:'json'};
import {CROWN_WOBBLE,LEAF_SPRITES as CROWN_SPRITES} from '../src/waverley-city-trees.ts';
import {CRAG_AIR,CRAG_FACE} from '../src/waverley-backdrop.ts';

const scene=buildWaverleyScene({lighting:false}),data=unpackWaverleyScene(sceneFile);
/** Within `e` m of a ring's inside (a wall vertex sits on its outline). */
const pip=(x:number,z:number,p:readonly (readonly number[])[],e:number)=>{let y=false;for(let i=0,j=p.length-1;i<p.length;j=i++)if((p[i][1]>z)!==(p[j][1]>z)&&x<(p[j][0]-p[i][0])*(z-p[i][1])/(p[j][1]-p[i][1])+p[i][0])y=!y;if(y)return true;
 for(let i=0;i<p.length;i++){const a=p[i],b=p[(i+1)%p.length],dx=b[0]-a[0],dz=b[1]-a[1],t=Math.max(0,Math.min(1,((x-a[0])*dx+(z-a[1])*dz)/(dx*dx+dz*dz||1)));if(Math.hypot(x-a[0]-t*dx,z-a[1]-t*dz)<e)return true;}return false;};
test.after(()=>scene.dispose());
const find=(name:string)=>(scene.parts.buildings.getObjectByName(name)??scene.group.getObjectByName(name)) as THREE.Mesh;
/** The program a material compiles to (its onBeforeCompile over a stub of three's Lambert chunks). */
const program=(m:THREE.Material)=>{const sh={vertexShader:'#include <common>\n#include <begin_vertex>\n#include <fog_vertex>',fragmentShader:'#include <common>\n#include <color_fragment>\n#include <normal_fragment_maps>\n#include <emissivemap_fragment>\n#include <fog_fragment>',uniforms:{}} as unknown as THREE.WebGLProgramParametersWithUniforms;
 m.onBeforeCompile(sh,{} as THREE.WebGLRenderer);return sh;};
const lum=(c:readonly number[])=>.2126*c[0]+.7152*c[1]+.0722*c[2];

test('W5 C5: each fabric block takes one tone whole (CITY_BANDS), about a quarter sooted; never split mid-frontage, never on a monument, a part or the Castle',()=>{
 assert.ok(Math.abs(CITY_BANDS.tones.reduce((s,t)=>s+t.share,0)-1)<1e-9);
 const soot=CITY_BANDS.tones.find(t=>t.name==='soot')!,clean=CITY_BANDS.tones.find(t=>t.name==='cleaned')!;
 assert.ok(lum(soot.rgb)<.5&&lum(clean.rgb)>1.1,'sooted near half, cleaned brighter');
 const blocks=data.buildings.filter(b=>!WAVERLEY_CITY_OMIT_IDS.includes(b.id));
 const dark=blocks.filter(b=>cityBandTone(b.id)===soot.rgb).length/blocks.length;assert.ok(dark>.2&&dark<.35,`${(100*dark).toFixed(0)}% sooted`);
 assert.deepEqual(cityBandTone('way/1',false),[1,1,1]);
 // no tone on a building:part (a building's parts stay one stone), a monument or tower kind, a small or elevated block, or in the Castle
 const sq=(x:number,z:number,e:number)=>[[x-e,z-e],[x+e,z-e],[x+e,z+e],[x-e,z+e]] as [number,number][],[cx0,,cz0]=CASTLE_CRAG.box;
 assert.ok(cityToned({id:'a',outer:sq(0,500,10),minHeight:0,tags:{building:'yes'}}),'a plain terrace block is toned');
 for(const [why,b] of [['part',{id:'b',outer:sq(0,500,10),minHeight:0,tags:{'building:part':'yes'}}],['tower',{id:'c',outer:sq(0,500,10),minHeight:0,tags:{building:'tower'}}],
  ['small',{id:'d',outer:sq(0,500,2),minHeight:0,tags:{building:'yes'}}],['elevated',{id:'e',outer:sq(0,500,10),minHeight:4,tags:{building:'yes'}}],['Castle',{id:'f',outer:sq(cx0+5,cz0+5,3.5),minHeight:0,tags:{building:'yes'}}]] as const)
  assert.ok(!cityToned(b as Parameters<typeof cityToned>[0]),why);
 // the tone is in the block's vertex colours, not a world-space program (pass 1's 13 m squares cut seams down a frontage)
 for(const name of ['waverley-building-walls','waverley-building-tops'])assert.ok(!/cityBand/.test(program(find(name).material as THREE.Material).fragmentShader),name);
 // a long block is one tone along its whole frontage: its walls' colours in one ratio, end to end
 const walls=find('waverley-building-walls'),pos=walls.geometry.getAttribute('position'),col=walls.geometry.getAttribute('color');
 const long=blocks.filter(b=>!b.tags['building:part']&&!inCastle(centre([...b.outer]))).map(b=>({b,len:Math.max(...b.outer.map((p,i)=>{const q=b.outer[(i+1)%b.outer.length];return Math.hypot(q[0]-p[0],q[1]-p[1]);}))})).filter(x=>x.len>60).slice(0,40);
 assert.ok(long.length>=5,`${long.length} long blocks`);
 // (every wall triangle lying along the long frontage, whose three corners are on its line: the frontage's own wall; a frontage
 // split into several faces, as a creased roof splits it, must still take one tone)
 const ix=walls.geometry.index,tri=(t:number,j:number)=>ix?ix.getX(t*3+j):t*3+j,nTri=(ix?ix.count:pos.count)/3;
 let checked=0;for(const {b}of long){if(oldTownLotsW55(b))continue; // a cut block is held house by house, below
  const r=b.outer,k=r.findIndex((p,i)=>{const q=r[(i+1)%r.length];return Math.hypot(q[0]-p[0],q[1]-p[1])>60;}),a=r[k],q=r[(k+1)%r.length];const seen=new Set<string>();
  if(blocks.some(o=>o!==b&&o.outer.filter(p=>pip(p[0],p[1],[a,q],.02)).length>=2))continue; // a neighbour's wall on the same line
  for(let t=0;t<nTri;t++){const v=[0,1,2].map(j=>tri(t,j));if(!v.every(i=>pip(pos.getX(i),pos.getZ(i),[a,q],.02)))continue;
   for(const i of v)seen.add((col.getX(i)/col.getZ(i)).toFixed(3)+','+(col.getY(i)/col.getZ(i)).toFixed(3));}
  if(seen.size)checked++;assert.ok(seen.size<=1,`${b.id}: ${seen.size} wall tones along its frontage`);}
 assert.ok(checked>=5,`${checked} frontages checked`);
 // re-pinned 2026-12-29, Waverley wave 55 (owner's ruling: the Old Town may be stepped to match the photos): the ridge blocks that wave 55
 // cuts into tenements (oldTownLotsW55) take one tone a whole house, so there the same rule holds along every outside wall of every house;
 // a wall another house or block stands against, over any part of it, is left out (its own wall is on the same line)
 let houses=0;for(const b of blocks){const lots=oldTownLotsW55(b);if(!lots)continue;for(const l of lots){let faces=0;for(const [i,a] of l.outer.entries()){const q=l.outer[(i+1)%l.outer.length]!;
  if(Math.hypot(q[0]-a[0],q[1]-a[1])<2||[...lots.filter(o=>o!==l),...blocks.filter(o=>o!==b)].some(o=>Array.from({length:19},(_,j)=>(j+1)/20).some(t=>pip(a[0]+(q[0]-a[0])*t,a[1]+(q[1]-a[1])*t,o.outer,.05))))continue;const seen=new Set<string>();
  for(let t=0;t<nTri;t++){const v=[0,1,2].map(j=>tri(t,j));if(v.every(i=>pip(pos.getX(i),pos.getZ(i),[a,q],.02)))for(const i of v)seen.add((col.getX(i)/col.getZ(i)).toFixed(3)+','+(col.getY(i)/col.getZ(i)).toFixed(3));}
  if(seen.size)faces++;assert.ok(seen.size<=1,`${l.id}: ${seen.size} wall tones along one house's front`);}if(faces)houses++;}}
 assert.ok(houses>=50,`${houses} houses checked`);
});

test('W5 C3: no knot or fold: a massed crown is one icosahedron again, and every crown wobbles gently by its place in the world',()=>{
 // W8 C3 re-pin (deliberate, still exact): a massed crown is LEAF_SPRITES.wood leaf clumps, two faces each, not one icosahedron
 const woods=find('waverley-wood-crowns');assert.equal(woods.geometry.index!.count/3,2*CROWN_SPRITES.wood);
 for(const name of ['waverley-tree-crowns','waverley-wood-crowns']){const sh=program(find(name).material as THREE.Material);
  assert.ok(sh.vertexShader.includes(`transformed *= 1.0 + ${CROWN_WOBBLE.amp.toFixed(3)}`),`${name} wobbles`);
  // the wobble comes after the crown's world place is read, and before the projection
  assert.ok(sh.vertexShader.indexOf('vLeafW = ')<sh.vertexShader.indexOf('transformed *='));}
 assert.ok(CROWN_WOBBLE.amp<=.16&&CROWN_WOBBLE.cell>=2.5,'a gentle wobble, no spikes');
});

test('W5 C6: the Salisbury Crags\' faces are a warm dolerite brown, blue well under green (no mauve through the haze), with ledges and joints on the faces only',()=>{
 const [r,g,b]=CRAG_FACE.face;assert.ok(r>g&&g-b>=.04,'warm brown, blue under green');assert.ok(lum(CRAG_FACE.face)<.13,'still a dark band');
 const mesh=scene.parts.terrain.getObjectByName('waverley-backdrop-ground') as THREE.Mesh,air=mesh.geometry.getAttribute('air'),col=mesh.geometry.getAttribute('color');
 let face=0;for(let i=0;i<air.count;i++)if(Math.abs(air.getY(i)-CRAG_AIR.cap)<1e-6){face++;assert.ok(col.getX(i)>col.getY(i)&&col.getY(i)>col.getZ(i),'a face vertex is warm');}
 assert.ok(face>30,`${face} face vertices`);
 const sh=program(mesh.material as THREE.Material);assert.match(sh.fragmentShader,/float cragLedge = /);assert.match(sh.fragmentShader,/\* cragLedge \)/);assert.match(sh.fragmentShader,/float cragJoint/);
 assert.ok(sh.fragmentShader.includes(`smoothstep( ${(CRAG_AIR.cap+.005).toFixed(3)}`),'the relief only where the vertices carry the crag\'s air');
});

test('W5 C2: the Scott Monument\'s head pinnacles stand 5.75 m and its day soot runs from near-black to a warmer weathered brown',()=>{
 assert.ok(SCOTT_PINNACLE.height>=5.5&&SCOTT_PINNACLE.lesserHeight>=3.5);
 assert.ok(lum(SCOTT_SOOT.dark)<.45&&SCOTT_SOOT.warm[0]>SCOTT_SOOT.warm[2]*1.2,'dark streaks, warm stone');
 const sh=program(find('waverley-scott-monument').material as THREE.Material);
 assert.match(sh.fragmentShader,/vec3 scottSoot\( vec3 p \)/);assert.ok(sh.fragmentShader.includes(SCOTT_SOOT.warm.map(v=>v.toFixed(3)).join(', ')));
});
