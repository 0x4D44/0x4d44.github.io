// Wave 21 city (C5, C6): d2's modern offices ribbon-glazed, the New Town offices and the named cream blocks weathered, the Calton
// lane's bank grass and the burial ground's cope raked to the ground (web/src/waverley-city.ts MODERN_GLASS, MODERN_OFFICES,
// WEATHERED_NAMED; waverley-city-ground.ts CALTON_VERGE; waverley-city-burial.ts BURIAL_COPE).
import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import {buildWaverleyCity,modernBlock,MODERN_GLASS,FACADE_WINDOWS,weatheredStone,WEATHERED_NAMED,WEATHERED_STONE,WAVERLEY_CITY_OMIT_IDS} from '../src/waverley-city.ts';
import {CALTON_VERGE} from '../src/waverley-city-ground.ts';
import {buildBurialGround,BURIAL,BURIAL_WALLS,BURIAL_PLOTS} from '../src/waverley-city-burial.ts';
import {Batch} from '../src/materials.ts';
import {createTerrain} from '../../core/terrain.ts';
import type {TerrainFile} from '../../core/terrain.ts';
import terrainFile from '../src/data/waverley-terrain.json' with {type:'json'};
import {unpackWaverleyScene} from '../../core/waverley-data.ts';
import sceneFile from '../src/data/waverley-scene.json' with {type:'json'};

const data=unpackWaverleyScene(sceneFile),T=createTerrain(terrainFile as unknown as TerrainFile);
const lum=(c:readonly number[])=>.2126*c[0]+.7152*c[1]+.0722*c[2];
const block=(id:string)=>{const b=data.buildings.find(b=>b.id===id);assert.ok(b,id);return b;};

test('W21 C5: d2\'s East Market Street blocks are modern and ribbon-glazed; the New Town\'s offices are not modern',()=>{
 for(const id of MODERN_GLASS.ids)assert.ok(modernBlock(block(id)),`${id} modern`);
 assert.ok(!modernBlock(block('way/289545765')),'the New Town office at panorama x ~980 keeps the city stone');
 assert.ok(modernBlock(block('way/986884030')),'an East Market Street office is still modern by kind');
 // the remap keeps the widened window inside its bay
 const B=FACADE_WINDOWS.block;assert.ok(MODERN_GLASS.width*(.5-B.x[0])<.5-.02&&B.y[0]+(B.y[1]-B.y[0])*MODERN_GLASS.height<1-.01);
 const city=buildWaverleyCity(data,T,{omitBuildingIds:WAVERLEY_CITY_OMIT_IDS});
 try{const walls=city.group.getObjectByName('waverley-building-walls') as THREE.Mesh,lot=walls.geometry.getAttribute('fabricLot');let n=0;
  for(let i=0;i<lot.count;i++)if(Math.abs(lot.getX(i)-MODERN_GLASS.width)<1e-6&&Math.abs(lot.getY(i)-MODERN_GLASS.height)<1e-6&&Math.abs(lot.getZ(i)-MODERN_GLASS.glass)<1e-6)n++;
  assert.ok(n>=200,`ribbon-glazed wall vertices ${n}`);
  // pass 2: a pitched-roofed modern block (the hotel, under slate) keeps the city's windows; a flat-roofed office has the ribbons;
  // pass 2 (WEATHERED_NAMED): the named Leith Street block's runs change its light only, so every wall vertex keeps one hue
  const pos=walls.geometry.getAttribute('position'),col=walls.geometry.getAttribute('color'),pip=(x:number,z:number,r:readonly (readonly number[])[])=>{let y=false;for(let i=0,j=r.length-1;i<r.length;j=i++)if((r[i][1]>z)!==(r[j][1]>z)&&x<(r[j][0]-r[i][0])*(z-r[i][1])/(r[j][1]-r[i][1])+r[i][0])y=!y;return y;};
  const centreOf=(id:string)=>{const o=block(id).outer;return (i:number)=>{const x=pos.getX(i),z=pos.getZ(i);let best=Infinity;for(let k=0;k<o.length;k++){const a=o[k],b=o[(k+1)%o.length],dx=b[0]-a[0],dz=b[1]-a[1],t=Math.max(0,Math.min(1,((x-a[0])*dx+(z-a[1])*dz)/(dx*dx+dz*dz||1)));best=Math.min(best,Math.hypot(x-a[0]-t*dx,z-a[1]-t*dz));}return best<.05||pip(x,z,o);};};
  const ribbon=(i:number)=>Math.abs(lot.getX(i)-MODERN_GLASS.width)<1e-6;
  const onHotel=centreOf('way/402060030'),onOffice=centreOf('way/986884030');let hotel=0,office=0;
  for(let i=0;i<lot.count;i++){if(onHotel(i)&&ribbon(i))hotel++;if(onOffice(i)&&ribbon(i))office++;}
  // W22 C5 re-pin (city scorer s2, d2579a64, C5 gap 3: the hotel, wv-calton-hill-d2 x 1105-1280, still read as a tenement): the hotel
  // is MODERN_GLASS.flat, so it no longer stands under slate and takes the ribbons like the offices beside it (same tolerance as the
  // office's); the rule this pinned, a pitched-roofed modern block keeps the city's windows, is unchanged in waverley-city.ts. Was: hotel === 0.
  // Ruled by the lead on the landing scorer's finding (waverley-w22-fabric-p1-cmp-score.md: wv1-a and wv3-d2 show these blocks flat-roofed with ribbon glazing).
  assert.ok((MODERN_GLASS.flat as readonly string[]).includes('way/402060030'));assert.ok(hotel>20,`hotel ribbon vertices ${hotel}`);assert.ok(office>20,`office ribbon vertices ${office}`);
  const onLeith=centreOf('way/762653926'),hues=new Map<string,number>();let all=0;
  for(let i=0;i<col.count;i++)if(onLeith(i)&&!onHotel(i)){const r=col.getX(i),b=col.getZ(i);if(b>1e-4){const k=(r/b).toFixed(3);hues.set(k,(hues.get(k)??0)+1);all++;}}
  // (a few corner vertices sit on a neighbour's shared outline and carry its hue)
  const top=Math.max(...hues.values());assert.ok(all>30&&top/all>=.75,`hues on the named block ${JSON.stringify([...hues])}`);
 }finally{city.dispose();}
});

test('W21 C5: the named cream blocks are held to their own lower cap and greyer; other blocks keep the city\'s rule',()=>{
 const cream=[1.3,1.2,.95];
 for(const id of WEATHERED_NAMED.ids){const w=weatheredStone(cream,id),g=lum(w);
  assert.ok(Math.abs(g-WEATHERED_NAMED.cap)<1e-9,`${id} ${g}`);assert.ok(w[0]-w[2]<=(cream[0]-cream[2])*WEATHERED_NAMED.cap/lum(cream)*WEATHERED_NAMED.chroma+1e-9);}
 assert.deepEqual(weatheredStone(cream,'way/1'),weatheredStone(cream));assert.ok(Math.abs(lum(weatheredStone(cream))-WEATHERED_STONE.cap)<1e-9);
});

test('W21 C6: the bank by the Calton lane is in the verge box, clear of the burial plots\' lawn',()=>{
 const [x0,x1,z0,z1]=CALTON_VERGE.box,inBox=([x,z]:readonly number[])=>x>=x0&&x<=x1&&z>=z0&&z<=z1;
 // MEASURED (Node raycast from the panorama eye): the tan and the wedge
 for(const p of [[312.2,-211.4],[308.5,-209.4],[313.4,-213.4],[308.2,-215.2]])assert.ok(inBox(p),`${p}`);
 // west of it the burial ground's west plot: its lawn is its own mesh, and the box starts at the east wall
 assert.ok(CALTON_VERGE.mottle>0&&CALTON_VERGE.cell<=2,'the verge mottled finer than the facets');assert.ok(x0>=303&&BURIAL_PLOTS[0].filter(p=>p[1]<-185).every(p=>p[0]<=305.5+1e-9));
});

test('W21 C6: the burial ground\'s wall cope follows the ground as one line, no steps',()=>{
 const heightAt=(x:number,z:number)=>.12*x-.2*z+3,stone=new Batch({colored:true});buildBurialGround(stone,heightAt,[],[1,1,1]);
 const P=stone.positions,near=(x:number,z:number)=>BURIAL_WALLS.some(r=>r.some((a,i)=>{const b=r[i+1];if(!b)return false;const dx=b[0]-a[0],dz=b[1]-a[1],t=Math.max(0,Math.min(1,((x-a[0])*dx+(z-a[1])*dz)/(dx*dx+dz*dz||1)));return Math.hypot(x-a[0]-t*dx,z-a[1]-t*dz)<BURIAL.wall.thick/2+.01;}));
 let tops=0,worst=0;
 for(let i=0;i<P.length;i+=3){const x=P[i],y=P[i+1],z=P[i+2];if(!near(x,z))continue;const over=y-heightAt(x,z);if(Math.abs(over-BURIAL.wall.height)>.6)continue;
  tops++;worst=Math.max(worst,Math.abs(over-BURIAL.wall.height));}
 assert.ok(tops>200,`${tops} cope vertices`);
 // each cope corner stands the wall's height over its own ground, but for its half-thickness across the slope (0.07 m here); a level piece
 // 4 m long on this slope (0.23) missed by up to 0.47 m
 assert.ok(worst<.09,`cope off its ground by ${worst}`);
});
