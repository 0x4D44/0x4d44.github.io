// Wave 11 city (C4, C5, C6): the plain melts into the horizon sky, no wall reads black and the modern blocks are pale, Calton Hill's
// hanging wood grows in clumps with rock between, and Arthur's Seat's gorse keeps its gold through the haze.
import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import {buildWaverleyScene} from '../src/waverley-scene.ts';
import {WAVERLEY_W40_MODERN} from '../src/waverley-calton-w40.ts';
import {buildWaverleyCity,cityBlockColours,waverleySandstone,cityBandTone,cityToned,flooredBand,modernBlock,STONE_FLOOR,MODERN_STONE,WAVERLEY_CITY_OMIT_IDS} from '../src/waverley-city.ts';
import {placeTrees,Footprints,caltonClump,CALTON_CLUMPS} from '../src/waverley-city-ground.ts';
import {NATIONAL_FORM,CALTON_CRAG,clumpField,caltonCrag} from '../src/waverley-city-monuments.ts';
import type {CragClump} from '../src/waverley-city-monuments.ts';
import {Batch} from '../src/materials.ts';
import {LAND_AIR,HORIZON_AIR,GORSE_AIR,PARK_AIR,FAR_REACH,HOLYROOD_PARK,landAir,isGorse} from '../src/waverley-backdrop.ts';
import {unpackWaverleyScene} from '../../core/waverley-data.ts';
import sceneFile from '../src/data/waverley-scene.json' with {type:'json'};

const scene=buildWaverleyScene({lighting:false}),data=unpackWaverleyScene(sceneFile);
test.after(()=>scene.dispose());
const lum=(c:readonly number[])=>.2126*c[0]+.7152*c[1]+.0722*c[2];

test('W11 C6: the plain eases to the fog colour itself by its far edge, so it melts into the horizon sky; capped, so at night it stays a silhouette',()=>{
 assert.deepEqual(landAir(0),{depth:LAND_AIR.depth,cap:LAND_AIR.cap,shade:LAND_AIR.shade},'the near plain as before');
 assert.deepEqual(landAir(HORIZON_AIR.from),landAir(0));
 const edge=landAir(FAR_REACH);assert.ok(edge.shade===1&&edge.cap>.99&&edge.cap<1,`the edge veils to the fog colour (${edge.cap}, ${edge.shade}) and is still capped`);
 const mid=landAir((HORIZON_AIR.from+FAR_REACH)/2);assert.ok(mid.cap>LAND_AIR.cap&&mid.cap<edge.cap,'a gradient, not a step');
 // the drawn plain: a vertex of the land (not a hill) at the far edge carries the horizon's air
 const mesh=scene.parts.terrain.getObjectByName('waverley-backdrop-ground') as THREE.Mesh,p=mesh.geometry.getAttribute('position'),air=mesh.geometry.getAttribute('air');
 let edgeN=0,nearN=0;
 for(let i=0;i<p.count;i++){if(air.getW(i)!==1||p.getY(i)>0)continue;const r=Math.hypot(p.getX(i),p.getZ(i));
  if(r>=FAR_REACH-1){edgeN++;assert.ok(air.getZ(i)>.999&&air.getY(i)>.99,`the plain's edge at ${p.getX(i)},${p.getZ(i)} veils to the fog`);}
  if(r<HORIZON_AIR.from){nearN++;assert.ok(Math.abs(air.getY(i)-LAND_AIR.cap)<1e-6&&Math.abs(air.getZ(i)-LAND_AIR.shade)<1e-6,'the near plain unchanged');}}
 assert.ok(edgeN>50&&nearN>50,`${edgeN} edge and ${nearN} near plain vertices`);
});

test('W11 C6: Arthur\'s Seat\'s gorse is veiled less than its grass, so its gold holds (R-wv3-d2)',()=>{
 assert.ok(GORSE_AIR.cap<PARK_AIR.cap&&GORSE_AIR.depth===PARK_AIR.depth&&GORSE_AIR.shade===PARK_AIR.shade);
 const mesh=scene.parts.terrain.getObjectByName('waverley-backdrop-ground') as THREE.Mesh,p=mesh.geometry.getAttribute('position'),air=mesh.geometry.getAttribute('air');
 const pip=(x:number,z:number,r:readonly (readonly number[])[])=>{let y=false;for(let i=0,j=r.length-1;i<r.length;j=i++)if((r[i][1]>z)!==(r[j][1]>z)&&x<(r[j][0]-r[i][0])*(z-r[i][1])/(r[j][1]-r[i][1])+r[i][0])y=!y;return y;};
 let gorse=0,grass=0;
 for(let i=0;i<p.count;i++){if(air.getW(i)!==0||Math.abs(air.getX(i)-PARK_AIR.depth)>1e-6)continue;const x=p.getX(i),z=p.getZ(i),y=p.getY(i);if(!pip(x,z,HOLYROOD_PARK))continue;
  const cap=air.getY(i);if(Math.abs(cap-GORSE_AIR.cap)<1e-6){gorse++;assert.ok(isGorse(x,z,y));}else if(Math.abs(cap-PARK_AIR.cap)<1e-6){grass++;assert.ok(!isGorse(x,z,y));}}
 assert.ok(gorse>500&&grass>500,`${gorse} gorse and ${grass} grass vertices in the park`);
});

test('W11 C4/C5: no wall\'s stone and band fall under STONE_FLOOR (soot on soot read black); the modern offices and New Waverley are pale stone',()=>{
 const blocks=data.buildings.filter(b=>!WAVERLEY_CITY_OMIT_IDS.includes(b.id));let lifted=0;
 for(const b of blocks){const s=waverleySandstone(b.id),band=cityBandTone(b.id,cityToned(b)),f=flooredBand(s,band);
  assert.ok(lum([s[0]*f[0],s[1]*f[1],s[2]*f[2]])>=STONE_FLOOR.floor-1e-9);if(f!==band)lifted++;
  for(let k=0;k<3;k++)assert.ok(f[k]>=band[k]-1e-12,'only ever lifted');}
 assert.ok(lifted>100&&lifted<blocks.length*.12,`${lifted} blocks lifted`);
 // a soot-on-soot block, built: its walls at the floor, not at 0.25
 const flat={heightAt:()=>0,rangeUnder:()=>({min:0,max:0,mean:0})} as unknown as Parameters<typeof buildWaverleyCity>[1];
 const rect=(x:number,z:number,w:number,d:number)=>[[x,z],[x+w,z],[x+w,z+d],[x,z+d]] as [number,number][];
 const soot=blocks.find(b=>lum(waverleySandstone(b.id))<.5&&lum(cityBandTone(b.id,cityToned(b)))<.5&&!modernBlock(b)&&b.tags.building==='yes')!;assert.ok(soot,'a soot-on-soot block');
 const mk=(id:string,tags:Record<string,string>)=>({id,outer:rect(0,0,14,9),holes:[],height:12,minHeight:0,heightBasis:'ASSUMED',tags:{...tags,'roof:shape':'flat'}});
 for(const [b,want] of [[mk(soot.id,{building:'yes'}),'floor'],[mk('way/702218800',{building:'office'}),'modern']] as const){
  const city=buildWaverleyCity({buildings:[b]} as unknown as Parameters<typeof buildWaverleyCity>[0],flat);
  try{const c=(city.group.getObjectByName('waverley-building-walls') as THREE.Mesh).geometry.getAttribute('color'),k=cityBlockColours(b.id).color;
   const ratio=[0,1,2].map(q=>c.getComponent(0,q)/k[q]);
   if(want==='floor')assert.ok(Math.abs(lum(ratio)-STONE_FLOOR.floor)<1e-4,`soot on soot lifted to the floor (${lum(ratio).toFixed(3)})`);
   // W40 C4 re-pin (deliberate, same tolerance): a modern block's facing is MODERN_STONE.rgb times one of WAVERLEY_W40_MODERN.tones (the
   // d2 offices in varied facings, both b3b73706 city baselines: "uniform beige grids"), where it was MODERN_STONE.rgb itself
   else assert.ok(WAVERLEY_W40_MODERN.tones.some(t=>ratio.every((v,q)=>Math.abs(v-MODERN_STONE.rgb[q]*t[q])<1e-6)),'an office in pale modern stone');
  }finally{city.dispose();}}
 // the d2 right-hand blocks (x 650-790, y 395-428) and the panorama's dark office (x 680-740, y 480-520) are modern
 for(const id of ['way/702218800','way/986884030','way/1562554297','way/1321444013'])assert.ok(modernBlock(data.buildings.find(b=>b.id===id)!),id);
 for(const id of ['way/62065007','way/81357301'])assert.ok(!modernBlock(data.buildings.find(b=>b.id===id)!),`${id} keeps its own glazing and tone`);
});

test('W11 C4: Calton Hill\'s hanging wood grows in clumps of mixed size with rock between, not a lattice of equal crowns',()=>{
 const trees=placeTrees(scene.terrain,new Footprints([...data.buildings,...data.roofs].map(b=>b.outer)));
 const [x0,x1,z0,z1]=CALTON_CLUMPS.box,inBox=trees.filter(t=>t.hanging&&t.x>=x0&&t.x<=x1&&t.z>=z0&&t.z<=z1);
 assert.ok(inBox.length>100,`${inBox.length} hanging trees on the face`);
 for(const t of inBox){const c=caltonClump(t.x,t.z);assert.ok(c!==undefined&&c>=CALTON_CLUMPS.gap,'no tree in a gap');}
 const h=inBox.map(t=>t.height).sort((a,b)=>a-b),q=(f:number)=>h[Math.floor(f*(h.length-1))];
 assert.ok(q(.9)-q(.1)>=3,`heights spread ${q(.1).toFixed(1)}-${q(.9).toFixed(1)} m`);assert.ok(h.at(-1)!>=10,'big crowns at the clumps\' hearts');
 // gaps: a fair share of the face's lattice is rock
 let gaps=0,n=0;for(let x=x0;x<=x1;x+=6)for(let z=z0;z<=z1;z+=6){n++;if(caltonClump(x,z)!<CALTON_CLUMPS.gap)gaps++;}
 assert.ok(gaps/n>.15&&gaps/n<.5,`${(100*gaps/n).toFixed(0)}% of the face in gaps`);
 assert.ok(trees.filter(t=>t.hanging).length>900,'the hanging wood elsewhere stands');
 // pass 2: a clump's heart is dense (a second tree half a step off), so its crowns merge; and the panorama eye's foreground (z < -245) is untouched
 const dense=inBox.filter(t=>caltonClump(t.x,t.z)!>=CALTON_CLUMPS.dense);let paired=0;for(const t of dense)if(dense.some(u=>u!==t&&Math.hypot(u.x-t.x,u.z-t.z)<4.5))paired++;
 assert.ok(paired>=20,`${paired} trees in merged pairs at clump hearts`);
 assert.ok(z0>=-250,'the box stops short of the panorama eye (z -301)');
 // pass 3: they wear the mapped trees' 9-clump crown (the lobed draw), not the massed wood's lozenge
 const crowns=scene.group.getObjectByName('waverley-tree-crowns') as THREE.InstancedMesh,m=new THREE.Matrix4(),v=new THREE.Vector3(),at=new Set<string>();
 for(let i=0;i<crowns.count;i++){crowns.getMatrixAt(i,m);v.setFromMatrixPosition(m);at.add(`${v.x.toFixed(1)},${v.z.toFixed(1)}`);}
 const missing=inBox.filter(t=>!at.has(`${t.x.toFixed(1)},${t.z.toFixed(1)}`)).length;assert.equal(missing,0,`${missing} of the face's hanging trees not in the lobed draw`);
});

test('W11 C4: the National Monument\'s columns are stout Greek Doric (4.2), so the front reads against the sky',()=>{
 assert.ok(NATIONAL_FORM.slender<=4.2&&NATIONAL_FORM.slender>=4);
});

// W13 re-pin (deliberate, same tolerances): the Calton clumps left the dome mesh (24 faces, 72 vertices each) for the trees' leaf-clump
// crowns (both city scorers, 30f13284: "glossy green domes"), so each clump's place and radius come from the crag's own clump list
// (caltonCrag with an array), and each must stand in the drawn crowns at its place
test('W11 C4: the Calton crag\'s scrub clumps gather into masses of mixed size, bare rock between (not rows of equal lozenges)',()=>{
 const F=CALTON_CRAG.clumpField!;assert.ok(F,'the Calton crag has a clump field');
 const clumps:CragClump[]=[];caltonCrag(new Batch({colored:true}),scene.terrain,clumps);const [x0,x1,z0,z1]=CALTON_CRAG.box;
 const crowns=scene.group.getObjectByName('waverley-tree-crowns') as THREE.InstancedMesh,m=new THREE.Matrix4(),at:THREE.Vector3[]=[];
 for(let i=0;i<crowns.count;i++){crowns.getMatrixAt(i,m);at.push(new THREE.Vector3().setFromMatrixPosition(m));}
 const radii:number[]=[];let inGap=0;
 for(const c of clumps){const cx=c.x,cz=c.z;if(cx<x0-10||cx>x1+10||cz<z0-30||cz>z1+30)continue;
  assert.ok(at.some(p=>Math.hypot(p.x-cx,p.z-cz)<1e-3),`a crown drawn at the clump at ${cx.toFixed(1)}, ${cz.toFixed(1)}`);
  radii.push(c.r);if(clumpField(cx,cz,F.cell)<F.gap-.08)inGap++;}
 assert.ok(radii.length>40,`${radii.length} clumps on the Calton crag`);
 // pass 2 (landing scorer: big clumps read faceted): none over 1.1 of the largest base clump's radius (clumpR[1] / 2), satellites included
 assert.ok(F.grow[1]<=1.1&&radii.at(-1)!<=CALTON_CRAG.clumpR[1]/2*1.1*1.3+1e-6,`largest clump ${radii.at(-1)!.toFixed(1)} m`);
 radii.sort((a,b)=>a-b);const q=(f:number)=>radii[Math.floor(f*(radii.length-1))];
 assert.ok(q(.9)/q(.1)>=2.5,`sizes ${q(.1).toFixed(1)}-${q(.9).toFixed(1)} m: mixed`);
 assert.ok(inGap<=radii.length*.05,`${inGap} clumps well inside a gap`);
 let gaps=0,n=0;for(let x=x0;x<=x1;x+=3)for(let z=z0;z<=z1;z+=3){n++;if(clumpField(x,z,F.cell)<F.gap)gaps++;}assert.ok(gaps/n>.15&&gaps/n<.6,`${(100*gaps/n).toFixed(0)}% bare rock`);
});

test('W11 C6 pass 2: by day the plain\'s horizon share veils to the sky\'s own horizon colour (scene background), not the bluer fog',()=>{
 const mesh=scene.parts.terrain.getObjectByName('waverley-backdrop-ground') as THREE.Mesh;
 const sh={vertexShader:THREE.ShaderLib.lambert.vertexShader,fragmentShader:THREE.ShaderLib.lambert.fragmentShader,uniforms:{}} as unknown as THREE.WebGLProgramParametersWithUniforms;
 (mesh.material as THREE.Material).onBeforeCompile(sh,undefined as unknown as THREE.WebGLRenderer);
 assert.match(sh.fragmentShader,/uniform vec3 horizonSky;/);assert.match(sh.fragmentShader,/\* airSkyTint, airAmount \)/);
 // the night factor zeroes the tint: at night the plain keeps its dark target
 assert.match(sh.fragmentShader,/airHorizon = clamp\( \( vAir\.y - 0\.900 \) \/ 0\.100, 0\.0, 1\.0 \) \* \( airNight - 0\.300 \) \/ 0\.700/);
 const u=(sh.uniforms as Record<string,{value:THREE.Color}>).horizonSky;assert.ok(u);
 const s=new THREE.Scene();s.background=new THREE.Color(.7,.8,.9);mesh.onBeforeRender(undefined as unknown as THREE.WebGLRenderer,s,new THREE.Camera(),mesh.geometry,mesh.material as THREE.Material,undefined as unknown as THREE.Group);
 const want=new THREE.Color(.7,.8,.9).convertLinearToSRGB().toArray();u.value.toArray().forEach((v,k)=>assert.ok(Math.abs(v-want[k])<1e-9,'the uniform follows the scene background, in display values as fogColor is'));
});
