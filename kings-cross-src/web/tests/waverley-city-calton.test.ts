// W3 city, round 4: Calton Hill's hanging wood and rough grass, the Governor's House battlements and round tower, the Scott galleries'
// lancets (web/src/waverley-city*.ts).
import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import type {Pt} from '../../core/geo.ts';
import {buildWaverleyScene} from '../src/waverley-scene.ts';
import {Footprints,placeTrees,mownLawns} from '../src/waverley-city-ground.ts';
import {governorsHouse,roundBays,GOVERNORS_HOUSE} from '../src/waverley-city-monuments.ts';
import {cityHeight,tinyBlock} from '../src/waverley-city-heights.ts';
import {buildWaverleyCityLandmarks,SCOTT_W27,SCOTT_TIERS,WAVERLEY_CITY_STONE,WAVERLEY_CITY_ASHLAR,TINY_CLIFF_IDS,onCliff} from '../src/waverley-city.ts';
import {Batch,TEXTURES,CITY_TEXTURES} from '../src/materials.ts';
import {unpackWaverleyScene} from '../../core/waverley-data.ts';
import sceneFile from '../src/data/waverley-scene.json' with {type:'json'};
import cityData from '../src/data/waverley-city.json' with {type:'json'};

const data=unpackWaverleyScene(sceneFile);
const flat={heightAt:()=>0,rangeUnder:()=>({min:0,max:0,mean:0})};
const pip=(x:number,z:number,r:readonly Pt[])=>{let y=false;for(let i=0,j=r.length-1;i<r.length;j=i++){const a=r[i],b=r[j];if((a[1]>z)!==(b[1]>z)&&x<(b[0]-a[0])*(z-a[1])/(b[1]-a[1])+a[0])y=!y;}return y;};

test('Calton Hill’s south face is a hanging wood: crowns close enough to meet, where round 3 had 22 scattered trees',()=>{
 const scene=buildWaverleyScene({lighting:false});
 try{
  const trees=placeTrees(scene.terrain,new Footprints([...data.buildings,...data.roofs].map(b=>b.outer)));
  // the scrub strip under the Calton Craigs, from Regent Road down to Calton Road (R-wv3-d2)
  const face=trees.filter(t=>t.kind==='wood'&&t.x>240&&t.x<560&&t.z>-150&&t.z<-100);
  assert.ok(face.length>=80,`${face.length} trees on the face`);
  // each tree's nearest neighbour is within its own and that one's crown reach plus 1 m: a canopy, not dots
  const apart=face.filter(t=>!face.some(q=>q!==t&&Math.hypot(q.x-t.x,q.z-t.z)<t.crown+q.crown+1)).length;
  assert.ok(apart<=face.length*.1,`${apart} of ${face.length} crowns stand alone`);
 }finally{scene.dispose();}
});

test('mown stripes only on lawns and kept parks: Princes Street Gardens, not Calton Hill’s rough open-park grass',()=>{
 const mown=(x:number,z:number)=>mownLawns().some(([o,...h])=>pip(x,z,o)&&!h.some(r=>pip(x,z,r)));
 assert.ok(mown(-512,124),'the West Princes Street Gardens lawn (way/1486124339, landuse=grass)');
 // the bank below the Castle, mapped only as the gardens' park outline (relation/963806, a kept park: it has opening hours)
 assert.ok(mown(-587,268)&&mown(-611,275),'West Princes Street Gardens under the Castle');
 for(const [x,z]of [[493,-373],[609,-302],[551,-324]])assert.ok(!mown(x,z),`Calton Hill (way/1519743672, leisure=park only) at ${x},${z}`);
});

test('round bays: a run of outline points on one circle is found, a plain corner is not',()=>{
 // a 20 x 12 block with a half-round bay of radius 4 centred on its north side
 const bay:Pt[]=Array.from({length:9},(_,i)=>{const a=Math.PI*i/8;return [10+4*Math.cos(a),-4*Math.sin(a)] as Pt;});
 const found=roundBays([[0,0],...bay.reverse(),[20,0],[20,12],[0,12]]);
 assert.equal(found.length,1);assert.ok(Math.abs(found[0].r-4)<.05&&Math.hypot(found[0].c[0]-10,found[0].c[1])<.05,`${JSON.stringify(found)}`);
 assert.equal(roundBays([[0,0],[20,0],[20,12],[0,12]]).length,0,'a rectangle has none');
});

test('the Governor’s House is battlemented, with a round tower over its north-west bay standing 3.5 m above the roof',()=>{
 const house=data.buildings.find(b=>b.id==='way/239888878')!;assert.ok(house);
 const b=new Batch({colored:true});governorsHouse(b,house,17,flat);
 const P=b.positions;let towerTop=0,merlonTops=0;
 // re-pinned W20 (same count and tolerance): city scorer 1 (318381d5) found the towers under-detailed; the round tower now rises
 // GOVERNORS_HOUSE.towerRise 5 m (was 3.5) over the 17 m roof, a storey clear of the house as in R-wv3-d2
 for(let i=0;i<P.length;i+=3){const r=Math.hypot(P[i]-327,P[i+2]+134.8);if(Math.abs(P[i+1]-22)<1e-6&&r<5)towerTop++;if(Math.abs(P[i+1]-17.8)<1e-6)merlonTops++;}
 assert.ok(towerTop>=16,`the tower's top at 17 + 5 m (${towerTop} points)`);
 // re-pinned wave 4: the highest merlons are now the square tower's (GOVERNORS_HOUSE.square, 17 + 5.5 + 0.8 m, beside the round one in
 // R-wv3-d2); the round tower keeps its ring of merlon tops 0.8 m over its top (22 m since W20), same tolerance
 // re-pinned W26 (same tolerance): the west tower round and 8.5 m over the roof (GOVERNORS_HOUSE.west; R-wv3-d2's two round towers
 // of different heights), its merlons 17 + 8.5 + 0.8 m
 assert.ok(Math.abs(Math.max(...P.filter((_,i)=>i%3===1))-(17+GOVERNORS_HOUSE.west.rise+.8))<1e-6&&GOVERNORS_HOUSE.west.rise===8.5,'the west tower\'s merlons the highest');
 {let ring=0;for(let i=0;i<P.length;i+=3)if(Math.abs(P[i+1]-22.8)<1e-6&&Math.hypot(P[i]-327,P[i+2]+134.8)<5)ring++;/* re-pinned W20 with the 5 m tower: its merlon tops 22 + 0.8 m (were 20.5 + 0.8) */assert.ok(ring/4>=8,`the round tower's merlons, 0.8 m over its top (${ring/4})`);}
 assert.ok(merlonTops/4>=30,`merlons along the roof edge (${merlonTops/4})`);
 // re-pinned W20 (same tolerance): the towers' dark openings (GOVERNORS_HOUSE.windows, city scorer 1 at 318381d5: "few openings")
 // take their own tone (re-pinned W35, same tolerance: so do the white sashes and the string courses, both 27fa62cf city baselines,
 // "smooth drums with two slots"); everything else is the sooted city stone
 assert.ok(b.colors.every(c=>Math.abs(c-.7)<1e-6||Math.abs(c-GOVERNORS_HOUSE.windows.tone)<1e-6||Math.abs(c-GOVERNORS_HOUSE.windows.sash.tone)<1e-6||Math.abs(c-GOVERNORS_HOUSE.windows.band.tone)<1e-6),'the sooted city stone, not the pale Calton tone');
});

test('the Scott galleries are arcades: three pointed lancets with mullions between them on each face of every tier',()=>{
 const built=buildWaverleyCityLandmarks(flat);
 try{
  const scott=built.group.getObjectByName('waverley-scott-monument') as THREE.Mesh,col=scott.geometry.getAttribute('color'),pos=scott.geometry.getAttribute('position');
  // per tier, the dark points at the tier's highest dark level are the lancet apexes: 3 on each of 4 faces
  SCOTT_TIERS.forEach((t,ti)=>{const lo=ti?SCOTT_TIERS[ti-1].top:0,dark:THREE.Vector3[]=[];
   // W27 C2 re-pin (deliberate, the same exact apex count): the open stages' reveals are lit stone, SCOTT_W27.reveal, not the
   // near-black SCOTT_GALLERY.tone (1abe832f city baselines: the openings read as voids), so the lancets are found by that tone
   for(let i=0;i<col.count;i++)if(Math.abs(col.getX(i)-SCOTT_W27.reveal)<1e-6&&pos.getY(i)>lo&&pos.getY(i)<=t.top)dark.push(new THREE.Vector3(pos.getX(i),pos.getY(i),pos.getZ(i)));
   assert.ok(dark.length,`tier ${ti} has its gallery`);const top=Math.max(...dark.map(v=>v.y)),apex=new Set(dark.filter(v=>Math.abs(v.y-top)<1e-6).map(v=>`${v.x.toFixed(3)},${v.z.toFixed(3)}`));
   // W8 C2 re-pin (deliberate, still exact): the stages are open (SCOTT_OPEN), so each lancet's dark head reveal runs through the
   // wall and its apex shows on both the outer and the inner plane: 3 lancets x 4 faces x 2 planes
   assert.equal(apex.size,24,`tier ${ti}: ${apex.size} lancet apexes`);});
 }finally{built.dispose();}
});

// W5 C2 re-pin (deliberate, same exact-height checks): the head pinnacles rose from 3.5 to 5.75 m and the lesser from 2.3 to 3.75 m (SCOTT_PINNACLE,
// scorer wave 4: the outline far less spiky than R-wv3-b)
test('each Scott tier corner is a cluster of pinnacles: a 5.75 m head and two 3.75 m lesser ones, on each of the four corners',()=>{
 const built=buildWaverleyCityLandmarks(flat);
 try{
  const pos=(built.group.getObjectByName('waverley-scott-monument') as THREE.Mesh).geometry.getAttribute('position');
  const apexes=(y:number)=>{const s=new Set<string>();for(let i=0;i<pos.count;i++)if(Math.abs(pos.getY(i)-y)<1e-6)s.add(`${pos.getX(i).toFixed(3)},${pos.getZ(i).toFixed(3)}`);return s.size;};
  // the head pinnacles on the spire part's wall top (21.11 m) and every tier top; the lesser ones on each ledge below a tier above
  // W25 C2 re-pin (deliberate, same exact heights): the last stage's top 52 to 50 m, the needle over it longer (SCOTT_TIERS)
  for(const y of [21.11,29,38,46,50])assert.equal(apexes(y+5.75),4,`head pinnacles over ${y} m`);
  const spire=cityData.scott.parts.find(p=>p.id==='way/445166834')!.ring as Pt[],c=spire.reduce((a,p)=>[a[0]+p[0]/spire.length,a[1]+p[1]/spire.length],[0,0]),scaled=(k:number)=>spire.map(p=>[c[0]+(p[0]-c[0])*k,c[1]+(p[1]-c[1])*k] as Pt);
  // tier plan scales .86, .7, .55, .42 on the OSM spire part (SCOTT_TIERS)
  [[21.11,1,.86],[29,.86,.7],[38,.7,.55],[46,.55,.42]].forEach(([y,lower,upper])=>{assert.equal(apexes(y+3.75),8,`lesser pinnacles over ${y} m`);
   for(let i=0;i<pos.count;i++)if(Math.abs(pos.getY(i)-y-3.75)<1e-6)assert.ok(pip(pos.getX(i),pos.getZ(i),scaled(lower))&&!pip(pos.getX(i),pos.getZ(i),scaled(upper)),`a lesser pinnacle over ${y} m stands on its ledge`);});
  assert.equal(apexes(50+3.75),0,'no ledge round the last tier, under the spire');
 }finally{built.dispose();}
});

test('a tiny footprint with no height is one storey, not a 12 m post; a tiny building:part keeps its height up on its building',()=>{
 for(const id of ['way/258095237','way/258095246']){const b=data.buildings.find(q=>q.id===id)!;assert.ok(b,id);assert.deepEqual(cityHeight(b),{height:3,basis:'ASSUMED'},`${id} on Castle Rock`);}
 const sq=(w:number):Pt[]=>[[0,0],[w,0],[w,w],[0,w]];
 const base={id:'way/1',height:12,minHeight:0,heightBasis:'ASSUMED 12m; OSM height absent; ASSUMED minHeight 0m'};
 assert.equal(cityHeight({...base,outer:sq(1.9),tags:{building:'yes'}}).height,3,'3.6 m2');
 assert.equal(cityHeight({...base,outer:sq(1.9),tags:{'building:part':'yes'}}).height,12,'a part');
 assert.equal(cityHeight({...base,outer:sq(2.1),tags:{building:'yes'}}).height,12,'4.4 m2: the fallback');
});

test('a tiny unmeasured block on a cliff face is not drawn; one on ordinary ground is',()=>{
 const scene=buildWaverleyScene({lighting:false});
 try{
  const drawn=new Set(scene.buildingIds);
  // way/258095237 (Castle summit edge, ground about 55 degrees) and way/258095246 (west face, about 62): the round 3-4 post and fleck
  for(const id of ['way/258095237','way/258095246'])assert.ok(!drawn.has(id),`${id} on Castle Rock's face`);
  // the rule over the real terrain finds exactly these two, and the listed omissions are the rule's
  assert.deepEqual(data.buildings.filter(b=>onCliff(b,scene.terrain)).map(b=>b.id),['way/258095237','way/258095246']);
  assert.deepEqual([...TINY_CLIFF_IDS],['way/258095237','way/258095246']);
  const tiny=data.buildings.filter(b=>tinyBlock(b)),kept=tiny.filter(b=>drawn.has(b.id));
  assert.ok(tiny.length>=40&&kept.length===tiny.length-2,`${kept.length} of ${tiny.length} tiny blocks drawn`);
 }finally{scene.dispose();}
});

test('the city stone renders a neutral grey, not mauve: red no further over green than blue is (round 4 scorer, R-wv3-c3)',()=>{
 const ch=(h:number)=>[(h>>16)&255,(h>>8)&255,h&255];
 for(const [name,tint,avg]of [['facade',WAVERLEY_CITY_STONE,CITY_TEXTURES.stone.average],['ashlar',WAVERLEY_CITY_ASHLAR,TEXTURES.stone.average]] as const){
  const [r,g,b]=ch(avg).map((a,i)=>a*ch(tint)[i]/255);
  assert.ok(r-g<=1&&Math.abs(r-b)<=3&&g>=b-1,`${name} renders ${[r,g,b].map(Math.round)}`);
 }
});
