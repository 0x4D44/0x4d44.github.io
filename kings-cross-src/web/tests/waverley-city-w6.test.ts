// Wave 6 city (C2, C3, C5, C6): lobed crowns where people stand, the copper beech kept to the gardens' lawns, the shrub band at the
// castle bank's paths, graded and striped lawns with tree shadows, the Scott Monument's split soot, a big block's frontage runs, a
// stronger middle-distance haze and the Salisbury Crags' umber held through it.
import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import {buildWaverleyScene} from '../src/waverley-scene.ts';
import {LANDUSE,Footprints,placeTrees,GARDEN_BANK,mownLawns} from '../src/waverley-city-ground.ts';
import * as Ground from '../src/waverley-city-ground.ts';
import {caltonCrag} from '../src/waverley-city-monuments.ts';
import type {CragClump} from '../src/waverley-city-monuments.ts';
import {Batch} from '../src/materials.ts';
import * as City from '../src/waverley-city.ts';
import * as Trees from '../src/waverley-city-trees.ts';
import * as Backdrop from '../src/waverley-backdrop.ts';
import {unpackWaverleyScene} from '../../core/waverley-data.ts';
import sceneFile from '../src/data/waverley-scene.json' with {type:'json'};

const scene=buildWaverleyScene({lighting:false}),data=unpackWaverleyScene(sceneFile);
test.after(()=>scene.dispose());
const G=Ground as Record<string,unknown>,C=City as Record<string,unknown>;
const pip=(x:number,z:number,p:readonly (readonly number[])[])=>{let y=false;for(let i=0,j=p.length-1;i<p.length;j=i++)if((p[i][1]>z)!==(p[j][1]>z)&&x<(p[j][0]-p[i][0])*(z-p[i][1])/(p[j][1]-p[i][1])+p[i][0])y=!y;return y;};
const seg=(x:number,z:number,a:readonly number[],c:readonly number[])=>{const dx=c[0]-a[0],dz=c[1]-a[1],t=Math.max(0,Math.min(1,((x-a[0])*dx+(z-a[1])*dz)/(dx*dx+dz*dz||1)));return Math.hypot(x-a[0]-t*dx,z-a[1]-t*dz);};
const outlookDist=(x:number,z:number)=>Math.min(...LANDUSE.outlooks.map(r=>r.length===1?Math.hypot(x-r[0][0],z-r[0][1]):Math.min(...r.map((a,i)=>seg(x,z,a,r[(i+1)%r.length])))));
const trees=placeTrees(scene.terrain,new Footprints([...data.buildings,...data.roofs].map(b=>b.outer)));
const instances=(name:string)=>{const m=scene.parts.buildings.getObjectByName(name) as THREE.InstancedMesh,out:{x:number;z:number;c:THREE.Color}[]=[],M=new THREE.Matrix4(),p=new THREE.Vector3();
 for(let i=0;i<m.count;i++){m.getMatrixAt(i,M);p.setFromMatrixPosition(M);const c=new THREE.Color();m.getColorAt(i,c);out.push({x:p.x,z:p.z,c});}return out;};

test('W6 C3: a massed crown within CLOSE_CROWN.reach of a viewing place is drawn lobed, with the mapped trees, not as one icosahedron',()=>{
 const reach=(G.CLOSE_CROWN as {reach:number}|undefined)?.reach;assert.ok(reach&&reach>=20,'CLOSE_CROWN.reach');
 const close=trees.filter(t=>t.kind!=='tree'&&outlookDist(t.x,t.z)<reach);assert.ok(close.length>=100,`${close.length} close massed crowns`);
 const lobed=instances('waverley-tree-crowns'),coarse=instances('waverley-wood-crowns');
 // W7 re-pin (deliberate, still exact): the garden trees (Tree.garden: West Princes Street Gardens' mapped trees and the bank's tallest)
 // moved to their own rounded draw, waverley-garden-crowns; every other mapped and close crown is still lobed here
 // W11 re-pin (deliberate, still exact): Calton Hill's hanging wood inside CALTON_CLUMPS.box also wears the lobed crown (the d2 face's
 // near crowns read as lozenges), so it is counted here too
 const calton=(t:{x:number;z:number;hanging?:true})=>!!t.hanging&&(G as unknown as {caltonClump(x:number,z:number):number|undefined}).caltonClump(t.x,t.z)!==undefined;
 // W12 re-pin (deliberate, still exact): a conifer of either draw moved to its own tiered cone, waverley-conifer-crowns (the landing
 // scorer read its clumps as a stack of balls), so each count here is its draw's plus its conifers
 const cones=instances('waverley-conifer-crowns'),at=(t:{x:number;z:number})=>cones.some(c=>Math.abs(c.x-t.x)<1e-3&&Math.abs(c.z-t.z)<1e-3);
 const gardenCones=trees.filter(t=>t.garden&&at(t)).length;
// W13 re-pin (deliberate, still exact): the Calton crest and shoulder trees (Tree.full) and the Calton crag's clumps (CragClump, drawn
 // from the crag, not placeTrees) also wear the lobed crown (both city scorers, 30f13284: bare stalks, a bare lawn band, glossy domes)
 const clumps:CragClump[]=[];caltonCrag(new Batch({colored:true}),scene.terrain,clumps);
 // W32 re-pin (deliberate, still exact): the lawn-edge shrubs in flower (SHRUB_BLOOM) moved to their own draw, waverley-bloom-shrubs,
 // the same lobed crown with blossom in its program, so the lobed count is both draws'
 const blooms=instances('waverley-bloom-shrubs');
 assert.equal(lobed.length+blooms.length+cones.length-gardenCones,trees.filter(t=>!t.garden&&(t.kind==='tree'||close.includes(t)||calton(t)||t.full)).length+clumps.length);
 assert.equal(instances('waverley-garden-crowns').length+gardenCones,trees.filter(t=>t.garden).length);
 // none of the coarse crowns stands that close (a crown's centre is over its tree)
 assert.ok(!coarse.some(c=>outlookDist(c.x,c.z)<reach-.5),'a coarse crown at a viewing place');
});

test('W6 C3: the copper beech only on a mown lawn (the panorama\'s dark-brown crown, x 935-1095, is off every lawn)',()=>{
 const copper=Trees.LEAF_PALETTE.findIndex(e=>e.rgb[0]>e.rgb[1]);let lo=0;for(let k=0;k<copper;k++)lo+=Trees.LEAF_PALETTE[k].share;
 const r=lo+Trees.LEAF_PALETTE[copper].share/2,c=new THREE.Color();
 Trees.leafColour(r,.5,c);assert.ok(c.r>c.g,'on a lawn the seed draws copper');
 (Trees.leafColour as (r:number,s:number,c:THREE.Color,copper?:boolean)=>THREE.Color)(r,.5,c,false);assert.ok(c.r<c.g,'off a lawn it draws green');
 const lawns=mownLawns();let reds=0;
 for(const t of instances('waverley-tree-crowns'))if(t.c.r>t.c.g){reds++;assert.ok(lawns.some(rs=>pip(t.x,t.z,rs[0])),`a copper crown off the lawns at ${t.x.toFixed(0)},${t.z.toFixed(0)}`);}
 assert.ok(reds>=1,'some copper beeches remain on the lawns');
});

test('W6 C3: a shrub band lines the uphill side of the castle bank\'s level paths (R-wv3-a), never on a path',()=>{
 const B=G.SHRUB_BAND as {off:number;size:readonly [number,number];spread:number}|undefined;assert.ok(B,'SHRUB_BAND');
 const ring=LANDUSE.areas.grass.find(rs=>pip(...GARDEN_BANK.at,rs[0]))![0];
 const shrubs=trees.filter(t=>t.kind==='scrub'&&pip(t.x,t.z,ring)&&t.height>=B.size[0]-1e-6&&t.height<=B.size[1]+1e-6);
 assert.ok(shrubs.length>=60,`${shrubs.length} shrubs on the bank`);
 const segs=LANDUSE.paths.flatMap(p=>p.line.slice(1).map((b,i)=>[p.line[i],b] as const));
 for(const s of shrubs)assert.ok(!segs.some(([a,b])=>seg(s.x,s.z,a,b)<B.off-.06),`a shrub on a path at ${s.x.toFixed(0)},${s.z.toFixed(0)}`);
 // a band, not scattered: most shrubs have a neighbour within two steps
 const near=shrubs.filter(s=>shrubs.some(o=>o!==s&&Math.hypot(o.x-s.x,o.z-s.z)<10)).length;assert.ok(near/shrubs.length>.8,`${near} of ${shrubs.length} in a band`);
});

test('W6 C3: the lawns are graded, boldly striped light and dark, and carry the trees\' shadows cast north',()=>{
 const L=G.LAWN as {patch:number;grade:number;stripe:number;light:number;dark:number;shadow:number;cast:number}|undefined;assert.ok(L,'LAWN');
 assert.ok(L.light>=.08&&L.dark>=.07,'both stripes show (round 1: 0.07 light only, invisible)');assert.ok(L.stripe>=3&&L.stripe<=6);
 assert.ok(L.grade>=.1&&L.patch>=10,'broad patches');assert.ok(L.shadow>=.25&&Math.abs(L.cast-1/Math.tan(55*Math.PI/180))<.05,'the noon sun\'s shadows');
});

test('W6 C2: the Scott Monument\'s soot splits near-black from weathered stone (a narrow ramp), the stone tone unchanged',()=>{
 const S=City.SCOTT_SOOT;assert.ok(S.contrast<=.4,`contrast ${S.contrast}`);
 const lum=(c:readonly number[])=>.2126*c[0]+.7152*c[1]+.0722*c[2];assert.ok(lum(S.dark)<.38&&lum(S.warm)>1.4,'dark soot, pale weathered stone');
 assert.equal(City.SCOTT_STONE,0x8c92a9);
});

test('W6 C5: a big toned block takes a tone per run of its outline (way/762653926, the Leith Street shops), changing only at a corner',()=>{
 const F=C.FRONTAGE_RUNS as {area:number;run:number}|undefined,runOf=C.frontageRunOf as ((r:readonly (readonly number[])[])=>number[])|undefined;assert.ok(F&&runOf,'FRONTAGE_RUNS');
 const b=data.buildings.find(q=>q.id==='way/762653926')!,runs=runOf(b.outer);
 // the long Leith Street edges (27.9, 18.8, 33.7 m) are three runs; a curved corner's short edges stay in one
 assert.ok(new Set(runs).size>=4,`${new Set(runs).size} runs`);
 for(let i=1;i<b.outer.length;i++){const p=b.outer[i],q=b.outer[(i+1)%b.outer.length];if(Math.hypot(q[0]-p[0],q[1]-p[1])<F.run)assert.equal(runs[i],runs[i-1]);}
 // in the drawn walls: the frontage carries more than one tone
 const walls=scene.parts.buildings.getObjectByName('waverley-building-walls') as THREE.Mesh,pos=walls.geometry.getAttribute('position'),col=walls.geometry.getAttribute('color');
 const ratios=new Set<string>();for(let i=0;i<pos.count;i++){const x=pos.getX(i),z=pos.getZ(i);if(!b.outer.some((p,k)=>seg(x,z,p,b.outer[(k+1)%b.outer.length])<.02))continue;ratios.add((col.getX(i)/col.getZ(i)).toFixed(2)+'/'+col.getY(i).toFixed(2));}
 assert.ok(ratios.size>=2,`${ratios.size} tones on the block`);
});

test('W6 C6: the city at 1 km sits in one even haze (no CITY_HAZE grade before 2 km, the Castle and Balmoral take none), and the Salisbury Crags\' umber holds through the haze (CRAG_AIR)',()=>{
 // pass 2 (scorer, W6 p1: pass 1's grade from 250 m ghosted Nelson and the Hub at 1 km beside an ungraded Castle)
 for(const d of [500,1000,1500,1999])assert.equal(City.cityHazeGrade(d,0),1,`no grade at ${d} m`);assert.ok(City.cityHazeGrade(3500,0)>1.5,'the far land beyond still hazes');
 assert.ok(Backdrop.CRAG_AIR.cap<=.15,`crag cap ${Backdrop.CRAG_AIR.cap}`);assert.ok(Backdrop.CRAG_FACE.jointTone[0]<=.55,'dark joint bands');
});

test('W6 C3: a massed crown is still 20 faces but lopsided and notched (the castle bank\'s hexagons), its corners inside the unit sphere',()=>{
 const make=(Trees as Record<string,unknown>).massedCrownGeometry as (()=>THREE.BufferGeometry)|undefined;assert.ok(make,'massedCrownGeometry');
 const g=make(),p=g.getAttribute('position'),rs:number[]=[];for(let i=0;i<p.count;i++)rs.push(Math.hypot(p.getX(i),p.getY(i),p.getZ(i)));
 assert.equal((g.index?g.index.count:p.count)/3,20);assert.ok(Math.max(...rs)<=1+1e-6&&Math.min(...rs)<.75,`radii ${Math.min(...rs).toFixed(2)}-${Math.max(...rs).toFixed(2)}`);g.dispose();
 const drawn=scene.parts.buildings.getObjectByName('waverley-wood-crowns') as THREE.InstancedMesh,q=drawn.geometry.getAttribute('position');
 let lo=Infinity;for(let i=0;i<q.count;i++)lo=Math.min(lo,Math.hypot(q.getX(i),q.getY(i),q.getZ(i)));assert.ok(lo<.75,'the scene draws the lopsided crown');
});
