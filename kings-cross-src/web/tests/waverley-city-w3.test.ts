// W3 city, wave 3 (C5, C1, C3, C6): the Old Town's roofscape and stone spread, the Castle a dark crowning mass, lopsided crowns and a
// rare deep copper beech, broken far ridgelines and an edge skirt that veils like the land (web/src/waverley-city*.ts, waverley-backdrop.ts).
// Namespace imports, so a missing export fails its own assertion and not the whole file's link.
import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import {buildWaverleyScene} from '../src/waverley-scene.ts';
import * as City from '../src/waverley-city.ts';
import * as Trees from '../src/waverley-city-trees.ts';
import * as Backdrop from '../src/waverley-backdrop.ts';
import {project} from '../../core/geo.ts';

const scene=buildWaverleyScene({lighting:false});
test.after(()=>scene.dispose());
const lum=(c:readonly number[])=>.2126*c[0]+.7152*c[1]+.0722*c[2];

test('C5: the stone runs from warm honey to sooty grey, and the Old Town roofs are taller, with closer, higher stacks',()=>{
 const tones=City.WAVERLEY_SANDSTONE.map(t=>t.rgb),honey=City.WAVERLEY_SANDSTONE.find(t=>t.name==='honey')!.rgb;
 assert.ok(Math.max(...tones.map(lum))/Math.min(...tones.map(lum))>=1.7,'the spread from soot to cream');
 assert.ok(honey[2]/honey[0]<=.6,'honey is warm');
 const R=(City as Record<string,unknown>).OLD_TOWN_ROOF as {rise:number[];spacing:number[];above:number[]}|undefined;assert.ok(R,'OLD_TOWN_ROOF is exported');
 for(const id of scene.buildingIds.slice(0,2000)){const v=City.roofVariety(id);
  assert.ok(v.maxRise>=R.rise[0]-1e-9&&v.maxRise<=R.rise[1]+1e-9&&v.chimneySpacing<=R.spacing[1]+1e-9&&v.stack.above>=R.above[0]-1e-9);}
 assert.ok(R.rise[1]>=8&&R.spacing[1]<=10&&R.above[0]>=2.2);
 assert.ok(City.CROW_SHARE>=.5);
});

test('C1: the Castle\'s buildings are paler than the city round them, walls and slates (R-wv3-a, re-pinned wave 7)',()=>{
 const inCastle=(City as Record<string,unknown>).inCastle as ((p:[number,number])=>boolean)|undefined;assert.ok(inCastle,'inCastle is exported');
 for(const name of ['waverley-building-walls','waverley-building-tops']){
  const m=scene.parts.buildings.getObjectByName(name) as THREE.Mesh|undefined??scene.group.getObjectByName(name) as THREE.Mesh;
  const p=m.geometry.getAttribute('position'),c=m.geometry.getAttribute('color'),ix=m.geometry.index!;let n=0,a=0,na=0,b=0,nb=0;
  for(let i=0;i<p.count;i++)if(inCastle([p.getX(i),p.getZ(i)]))n++;
  // re-pinned 2026-12-29, Waverley wave 55, by the lead's ruling: each triangle's tone weighted by its area, the band unchanged. A mean over
  // corners depends on how finely the walls are subdivided, not on what is seen (walls by corner: BASE 2.387, wave 55 2.430; by area:
  // BASE 2.344, wave 55 2.341)
  const v=[0,1,2].map(()=>new THREE.Vector3()),tri=new THREE.Triangle(v[0],v[1],v[2]);
  for(let t=0;t<ix.count;t+=3){const k=[ix.getX(t),ix.getX(t+1),ix.getX(t+2)];k.forEach((i,j)=>v[j]!.fromBufferAttribute(p,i));
   const w=tri.getArea(),l=w*k.reduce((q,i)=>q+lum([c.getX(i),c.getY(i),c.getZ(i)]),0)/3;if(inCastle([v[0]!.x,v[0]!.z])){a+=l;na+=w;}else{b+=l;nb+=w;}}
  assert.ok(n>50,`${n} Castle vertices in ${name}`);// re-pinned wave 7 pass 2 under the lead's 06:38 ruling: the Castle's tone follows R-wv3-a from the castle view, where its curtains
  // measure sRGB about (158,161,147) lit and its slates (191,207,212), far paler than the shaded render; distance haze, not a darker
  // material, subdues it in the panorama (R-wv3-c3). So the Castle now stands paler than the city, within the band below (was < 0.8).
  assert.ok(a/na>1.2*(b/nb)&&a/na<2.4*(b/nb),`${name}: the Castle ${(a/na).toFixed(3)} against the city ${(b/nb).toFixed(3)}`);
 }
});

test('C3: crowns are lopsided (lobes of mixed sizes) and the copper beech is rare and deep, not a saturated rust-red',()=>{
 const lobes=(Trees as Record<string,unknown>).CROWN_LOBES as readonly {r:number}[]|undefined;assert.ok(lobes,'CROWN_LOBES is exported');
 const rs=lobes.slice(0,3).map(l=>l.r);assert.ok(Math.max(...rs)/Math.min(...rs)>=1.3,'mixed lobe sizes');
 const copper=Trees.LEAF_PALETTE.reduce((m,e)=>e.rgb[0]-e.rgb[1]>m.rgb[0]-m.rgb[1]?e:m);
 assert.ok(copper.share<=.02,`copper share ${copper.share}`);assert.ok(copper.rgb[0]<=.22&&copper.rgb[0]-copper.rgb[2]<=.08,'deep and dull');
});

test('C6: the far ridges are broken, the far hills on the haze curve, and the edge skirt veils like the land (wv-overview\'s pale rim)',()=>{
 const origin={lat:55.9519018,lon:-3.1904199},hill=Backdrop.FAR_HILLS.find(h=>h.name==='Allermuir Hill')!,[cx,cz]=project(hill.at[0],hill.at[1],origin);
 // a single smooth bump is the same height all round a ring about its summit; a broken ridge is not
 const ring=Array.from({length:24},(_,i)=>Backdrop.farHillHeight(cx+Math.cos(i*Math.PI/12)*700,cz+Math.sin(i*Math.PI/12)*700,scene.terrain.datumAod));
 assert.ok((Math.max(...ring)-Math.min(...ring))/Math.max(...ring)>.06,`ring heights ${Math.min(...ring).toFixed(0)}-${Math.max(...ring).toFixed(0)} m`);
 // round 3: the far hills veil 40-60% beyond 4 km (the haze curve), the park as wave 2's
 assert.ok(Backdrop.FAR_AIR.cap>=.4&&Backdrop.FAR_AIR.cap<=.6&&Backdrop.PARK_AIR.cap<=.45);
 const mesh=scene.parts.terrain.getObjectByName('waverley-backdrop-ground') as THREE.Mesh,air=mesh.geometry.getAttribute('air'),col=mesh.geometry.getAttribute('color');
 let skirt=0;for(let i=0;i<air.count;i++)if(Math.abs(col.getX(i)-.13)<1e-6&&Math.abs(col.getZ(i)-.14)<1e-6){skirt++;
  // the debug capture showed the rim is this wall: it veils and shades exactly as the plain beyond it
  assert.deepEqual([air.getX(i),air.getY(i),air.getZ(i)].map(v=>+v.toFixed(4)),[Backdrop.LAND_AIR.depth,Backdrop.LAND_AIR.cap,Backdrop.LAND_AIR.shade],'the skirt veils as the land');}
 assert.ok(skirt>300,`${skirt} skirt vertices`);
});
