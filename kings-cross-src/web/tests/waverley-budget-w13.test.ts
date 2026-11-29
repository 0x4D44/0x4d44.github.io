// W13 budget: triangles no frozen view shows are left out (waverley-city-ground.ts dropCovered, waverley-city.ts blockCovers,
// waverley-city-roofs.ts crowSteps, waverley-scene.ts WAVERLEY_SLEEPER_ENDS).
import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import type {Pt} from '../../core/geo.ts';
import {buildWaverleyScene,WAVERLEY_SLEEPER_ENDS} from '../src/waverley-scene.ts';
import {blockCovers,roofVariety} from '../src/waverley-city.ts';
import {dropCovered,drapeCovers,DRAPE_HIDES} from '../src/waverley-city-ground.ts';
import {roofPlan,crowSteps} from '../src/waverley-city-roofs.ts';
import {Batch} from '../src/materials.ts';
import {unpackWaverleyScene} from '../../core/waverley-data.ts';
import sceneFile from '../src/data/waverley-scene.json' with {type:'json'};

const scene=buildWaverleyScene({lighting:false});
test.after(()=>scene.dispose());
const mesh=(name:string)=>{const m=scene.group.getObjectByName(name) as THREE.Mesh|undefined;assert.ok(m,name);return m;};
// a 10 x 10 m square at height y, split on one diagonal or the other
const square=(y:number,flip=false,size=10)=>{const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute([0,y,0,size,y,0,size,y,size,0,y,size],3));g.setIndex(flip?[0,1,3,1,2,3]:[0,1,2,0,2,3]);return g;};

test('dropCovered leaves out a facet only when covers hold all of it, clear over it: not with a gap, an overlap or too small a gap above',()=>{
 assert.equal(dropCovered(square(0),drapeCovers(square(.1,true))),2,'a drape 0.1 m over the terrain hides both facets');
 assert.equal(dropCovered(square(0),drapeCovers(square(DRAPE_HIDES.terrain*.6,true))),0,'a drape closer than DRAPE_HIDES.terrain hides none');
 assert.equal(dropCovered(square(0),drapeCovers(square(.1,true,9.99))),0,'a 1 cm gap at the edge keeps both');
 const twice=square(.1,true),idx=Array.from(twice.index!.array);twice.setIndex([...idx,...idx]);
 assert.equal(dropCovered(square(0),drapeCovers(twice)),0,'overlapping covers keep the facet');
 const g=square(0);dropCovered(g,drapeCovers(square(.1,true)));assert.equal(g.index!.count,0,'the index is rewritten');
 // a drape of 4 x 4 m tiles over 40 x 40 m: only facets more than `open` m from its rim are covers (own capture: sky seen in under the rim)
 const tiles=new THREE.BufferGeometry(),pos:number[]=[],tix:number[]=[];for(let i=0;i<=10;i++)for(let j=0;j<=10;j++)pos.push(i*4,.3,j*4);
 for(let i=0;i<10;i++)for(let j=0;j<10;j++){const a=i*11+j;tix.push(a,a+1,a+12,a,a+12,a+11);}tiles.setAttribute("position",new THREE.Float32BufferAttribute(pos,3));tiles.setIndex(tix);
 assert.equal(drapeCovers(tiles).length,200);const inner=drapeCovers(tiles,8);assert.ok(inner.length>0&&inner.length<200);
 for(const c of inner)for(const [x,z] of c.t)assert.ok(x>=8&&x<=32&&z>=8&&z<=32,'no cover within 8 m of the rim');
});

test('the scene draws no terrain facet the drape hides, and no drape facet a drawn block shuts in',()=>{
 const terrain=mesh('waverley-ground').geometry,drape=mesh('waverley-ground-cover').geometry;
 assert.equal(dropCovered(terrain.clone(),drapeCovers(drape,DRAPE_HIDES.open)),0,'every terrain facet left is seen somewhere past the drape, or near its open edge');
 // MEASURED 30f13284: 26,450 terrain facets, 22,453 of them under the drape; 52,164 drape facets, 3,966 in drawn blocks
 assert.ok(terrain.index!.count/3<12000,`${terrain.index!.count/3} terrain facets`);
 const data=unpackWaverleyScene(sceneFile);
 assert.equal(dropCovered(drape.clone(),blockCovers(data,scene.terrain,scene.buildingIds)),0);
 assert.ok(drape.index!.count/3<48500,`${drape.index!.count/3} drape facets`);
});

test('blockCovers: only a drawn, grounded, roofed block whose ground holds up to its walls\' foot covers the drape',()=>{
 const b=(id:string,extra:object={})=>({id,outer:[[0,0],[20,0],[20,10],[0,10]] as Pt[],holes:[],height:12,minHeight:0,heightBasis:'ASSUMED',tags:{building:'yes'},kind:'building' as const,...extra});
 const flat={rangeUnder:()=>({min:5,max:5,mean:5}),heightAt:()=>5};
 assert.equal(blockCovers({buildings:[b('a')]},flat,['a']).length,2,'a rectangle: two triangles');
 assert.equal(blockCovers({buildings:[b('a')]},flat,[]).length,0,'not drawn');
 assert.equal(blockCovers({buildings:[b('a',{minHeight:3})]},flat,['a']).length,0,'elevated');
 assert.equal(blockCovers({buildings:[b('a',{tags:{building:'ruins'}})]},flat,['a']).length,0,'roofless');
 const dip={rangeUnder:()=>({min:5,max:5,mean:5}),heightAt:(x:number)=>x>9.5&&x<10.5?4.5:5};
 assert.equal(blockCovers({buildings:[b('a')]},dip,['a']).length,0,'its ground dips under the walls\' foot between the 4 m samples');
 const [t]=blockCovers({buildings:[b('a')]},flat,['a']);assert.ok(t.clear(5,5,10.9)&&!t.clear(5,5,11.1),'clear below half its height over its foot');
});

test('sleepers: the station\'s keep their ends; the open line\'s beyond WAVERLEY_SLEEPER_ENDS are the top and the two long sides',()=>{
 const near=mesh('waverley-sleepers') as THREE.InstancedMesh,far=mesh('waverley-sleepers-far') as THREE.InstancedMesh,E=WAVERLEY_SLEEPER_ENDS;
 assert.equal(near.geometry.index!.count/3,10);assert.equal(far.geometry.index!.count/3,6);
 const n=far.geometry.getAttribute('normal');for(const i of far.geometry.index!.array)assert.ok(Math.abs(n.getX(i))<.1&&n.getY(i)>-.9,'no end, no underside');
 const xs=(m:THREE.InstancedMesh)=>Array.from({length:m.count},(_,i)=>m.instanceMatrix.array[i*16+12]);
 assert.ok(xs(near).every(x=>x>=E.x0&&x<=E.x1));assert.ok(xs(far).every(x=>x<E.x0||x>E.x1));
 assert.equal(near.count+far.count,scene.stats.sleepers);assert.ok(far.count>7000,`${far.count} open-line sleepers`);
});

test('crow steps: no step draws its face toward the ridge, shut in by the next step up (or its twin on a sharp ridge)',()=>{
 const tenement={id:'t',outer:[[0,0],[30,0],[30,9],[0,9]] as Pt[],holes:[],height:18,minHeight:0,heightBasis:'ASSUMED',tags:{building:'apartments'},kind:'building' as const};
 const p=roofPlan(tenement,10,{...roofVariety('x'),pitchDeg:45,maxRise:6.5}),b=new Batch({colored:true}),n=crowSteps(b,p,tenement.outer,[1,1,1]);
 assert.ok(n>=8&&p.frame!.w<1e-6,'a sharp ridge');assert.equal(b.indices.length/3,n*8,'four walls a step less the one, and the top');
 const P=b.positions,N=b.normals;
 for(let t=0;t<b.indices.length;t+=3){const v=[0,1,2].map(k=>b.indices[t+k]),z=v.reduce((s,k)=>s+P[k*3+2],0)/3,nz=N[v[0]*3+2];
  assert.ok(!(z<4.5&&nz>.9)&&!(z>4.5&&nz<-.9),`a face toward the ridge at z ${z.toFixed(2)}`);}
});
