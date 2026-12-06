// Wave 12 city (C3, C5, C6): no stacks on the gardens' pavilions and no slate post for the Wellhouse ruin, tree species (conifers, broad
// crowns, birches), the Old Town's tall blocks pitched with dense stacks, pale flat roofs, varied bays along a frontage, and the hills'
// cover broken into bushes, gorse, crag bands and far patches.
import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import {buildWaverleyScene} from '../src/waverley-scene.ts';
import {buildWaverleyCity,cityBlockColours,cityBandTone,cityToned,CITY_BANDS,FABRIC_BOUNCE,gardenPavilion,roofless,waverleyHeight,roofVariety,lotRing,FACADE_LOTS,GARDEN_PAVILION,RUIN,OLD_TOWN_ROOF,OLD_TOWN_STACKS,FLAT_ROOF,STACKS} from '../src/waverley-city.ts';
import {inWestGardens,BIRCH_BARK,BIRCH,GRASS_TUFT} from '../src/waverley-city-ground.ts';
import {crownShape,SPECIES,CONE,CONIFER,BARK_PALETTE} from '../src/waverley-city-trees.ts';
import {roofPlan} from '../src/waverley-city-roofs.ts';
import {cityHeight} from '../src/waverley-city-heights.ts';
import {BACKDROP_BREAKUP} from '../src/waverley-backdrop.ts';
import {unpackWaverleyScene} from '../../core/waverley-data.ts';
import sceneFile from '../src/data/waverley-scene.json' with {type:'json'};

const scene=buildWaverleyScene({lighting:false}),data=unpackWaverleyScene(sceneFile);
test.after(()=>scene.dispose());
const block=(id:string)=>{const b=data.buildings.find(q=>q.id===id);assert.ok(b,id);return b!;};
const program=(m:THREE.Material)=>{const {vertexShader,fragmentShader}=THREE.ShaderLib.lambert!,sh={vertexShader,fragmentShader,uniforms:{}};m.onBeforeCompile(sh as never,undefined as never);return sh;};

test('W12 C3: the Ross Bandstand blocks in the gardens are pavilions (no Old Town stacks); the Wellhouse ruin is 6 m with no slate roof',()=>{
 for(const id of ['way/62066720','way/284695003','way/284695004']){const b=block(id);assert.ok(inWestGardens(...b.outer[0]),id);assert.ok(gardenPavilion(b,cityHeight(b).height),`${id} is a pavilion`);}
 // a tall block in the gardens' ring and an Old Town tenement are not
 assert.ok(!gardenPavilion(block('way/322205080'),cityHeight(block('way/322205080')).height),'23 m: not a pavilion');
 assert.ok(!gardenPavilion(block('way/304084598'),33),'an Old Town tenement');
 const ruin=block('way/1025631685');assert.ok(roofless(ruin));assert.equal(cityHeight(ruin).height,12,'the fallback it had');
 assert.deepEqual(waverleyHeight(ruin),{height:RUIN.height,basis:'ASSUMED'});assert.ok(RUIN.height<=6&&GARDEN_PAVILION.height<=8);
 // drawn: nothing of the pavilions' or the ruin's stands in the slates; nothing in the walls batches rises past their plan heights
 const city=scene.parts.buildings,box=(id:string)=>{const b=block(id);const xs=b.outer.map(p=>p[0]),zs=b.outer.map(p=>p[1]);return [Math.min(...xs)-.3,Math.max(...xs)+.3,Math.min(...zs)-.3,Math.max(...zs)+.3];};
 const tops=city.getObjectByName('waverley-building-tops') as THREE.Mesh,ashlar=city.getObjectByName('waverley-building-ashlar') as THREE.Mesh;
 const inBox=(g:THREE.BufferGeometry,[x0,x1,z0,z1]:number[])=>{const p=g.getAttribute('position'),ys:number[]=[];for(let i=0;i<p.count;i++){const x=p.getX(i),z=p.getZ(i);if(x>=x0&&x<=x1&&z>=z0&&z<=z1)ys.push(p.getY(i));}return ys;};
 assert.equal(inBox(tops.geometry,box('way/1025631685')).length,0,'no slates on the ruin');
 const rys=inBox(ashlar.geometry,box('way/1025631685'));assert.ok(rys.length>0&&Math.max(...rys)-Math.min(...rys)<=RUIN.height+.3,`the ruin's stone spans ${Math.max(...rys)-Math.min(...rys)} m`);
 for(const id of ['way/62066720','way/284695003','way/284695004'])assert.equal(inBox(ashlar.geometry,box(id)).length,0,`no stack on ${id}`);
});

test('W12 C3: the gardens\' trees take species forms, conifers mirrored and drawn as cones, birches with white bark',()=>{
 assert.equal(crownShape(.5,.5,.5,.5).form,'round','no species seed: as before');
 assert.deepEqual(crownShape(.3,.6,.4,.7),{...crownShape(.3,.6,.4,.7,.99),form:'round'},'a round crown is unchanged by its species seed');
 const c=crownShape(.5,.5,.5,.5,SPECIES.conifer.share/2);assert.equal(c.form,'conifer');assert.ok(c.sy/c.sx>3,'tall and narrow');
 {const u=crownShape(0,.5,.5,1,SPECIES.conifer.share/2);assert.equal(Math.abs(u.lean.x)+Math.abs(u.lean.z),0,'a conifer stands upright (a leaning cone read as a shard)');}
 assert.equal(crownShape(.5,.5,.5,.5,undefined,true).form,'conifer','an OSM needleleaved tree');
 const b=crownShape(.5,.5,.5,.5,SPECIES.conifer.share+SPECIES.broad.share/2);assert.equal(b.form,'broad');assert.ok(b.sy/b.sx<.8,'low and wide');
 assert.equal(crownShape(.5,.5,.95,.5,.9).form,'tall');
 // landing fix: a conifer is a tiered cone of its own draw (coniferGeometry), not leaf clumps (they read as a stack of dark green balls)
 const mirrored:Record<string,number>={};
 for(const name of ['waverley-garden-crowns','waverley-tree-crowns','waverley-conifer-crowns']){const m=scene.parts.terrain.getObjectByName(name) as THREE.InstancedMesh|undefined??scene.group.getObjectByName(name) as THREE.InstancedMesh;assert.ok(m,name);
  const M=new THREE.Matrix4();mirrored[name]=0;for(let i=0;i<m.count;i++){m.getMatrixAt(i,M);if(M.determinant()<0)mirrored[name]++;}
  const sh=program(m.material as THREE.Material);assert.match(sh.vertexShader,/determinant\( mat3\( instanceMatrix \) \)/,'the cone is keyed on a mirrored instance');
  assert.ok(sh.vertexShader.includes(CONE.top.toFixed(3)));}
 const cones=(scene.parts.terrain.getObjectByName('waverley-conifer-crowns')??scene.group.getObjectByName('waverley-conifer-crowns')) as THREE.InstancedMesh;
 assert.equal(mirrored['waverley-conifer-crowns'],cones.count,'every cone mirrored');assert.ok(cones.count>150,`${cones.count} conifers`);
 assert.equal(mirrored['waverley-garden-crowns']+mirrored['waverley-tree-crowns'],0,'no conifer left among the leaf clumps');
 assert.equal(cones.geometry.index!.count/3,2*CONIFER.sides*CONIFER.tiers,'a tiered column, sides only');
 // p2 scorer: no cone slimmer than CONIFER.aspect (a mast, an obelisk sliver, a leaning shard)
 {const M=new THREE.Matrix4(),p=new THREE.Vector3(),q=new THREE.Quaternion(),k=new THREE.Vector3();let slim=0;
  for(let i=0;i<cones.count;i++){cones.getMatrixAt(i,M);M.decompose(p,q,k);if(k.y/Math.min(Math.abs(k.x),k.z)>CONIFER.aspect+1e-6)slim++;}
  assert.equal(slim,0,`${slim} cones slimmer than ${CONIFER.aspect}:1`);assert.ok(CONIFER.aspect<=3);}
 const yp=cones.geometry.getAttribute('position');let lo=Infinity,hi=-Infinity;for(let i=0;i<yp.count;i++){lo=Math.min(lo,yp.getY(i));hi=Math.max(hi,yp.getY(i));}
 assert.deepEqual([lo,hi],[-1,1],'over the crowns\' unit height');
 // birch bark: a tall crown's trunk is white on BIRCH_BARK of them
 const trunks=scene.group.getObjectByName('waverley-tree-trunks') as THREE.InstancedMesh,col=new THREE.Color(),birch=new THREE.Color().setRGB(...BIRCH.tone,THREE.SRGBColorSpace);
 let w=0;for(let i=0;i<trunks.count;i++){trunks.getColorAt(i,col);if(Math.abs(col.r-birch.r)<1e-4&&Math.abs(col.b-birch.b)<1e-4)w++;}
 assert.ok(w/trunks.count>.02&&BIRCH_BARK>.5,`${w} of ${trunks.count} birch trunks`);
});

test('W12 C5: the Old Town\'s tall and deep blocks keep pitched roofs, with denser stacks and more pots',()=>{
 const v=roofVariety('way/289728726');assert.equal(v.maxHeight,OLD_TOWN_ROOF.maxHeight);assert.equal(v.maxArea,OLD_TOWN_ROOF.maxArea);
 const b=block('way/289728726'),h=cityHeight(b).height;assert.ok(h>30,'a 41 m Old Town block');
 assert.equal(roofPlan({...b,height:h},0).shape,'flat','flat under the New Town rule');assert.equal(roofPlan({...b,height:h},0,v).shape,'planes','pitched in the Old Town');
 assert.equal(roofPlan({...block('way/1321444013'),height:34},0,roofVariety('way/1321444013')).shape,'flat','an office stays flat');
 assert.ok(OLD_TOWN_STACKS.skip<STACKS.skip&&OLD_TOWN_STACKS.pots>STACKS.pots);
});

test('W12 C5: flat roofs are paler than the slates; long frontages are cut into lots, each face its own bay rhythm',()=>{
 assert.ok(FLAT_ROOF.tone>1.3);
 // the flat retail block way/289077682's roof (W34, W35: way/1321444013 and way/289077671, the samples until then, are hipped, MID_ROOFS), built alone: its slates' tint times FLAT_ROOF.tone; a pitched block's is not
 const tint=(id:string,shape?:string)=>{const b=block(id),one=buildWaverleyCity({buildings:[shape?{...b,tags:{...b.tags,'roof:shape':shape}}:b]},{rangeUnder:()=>({min:0,max:0,mean:0})});
  try{const c=(one.group.getObjectByName('waverley-building-tops') as THREE.Mesh).geometry.getAttribute('color'),{roofColor}=cityBlockColours(id),bs=cityBandTone(id,cityToned(b)).map(v=>1+(v-1)*CITY_BANDS.slate);return c.getX(0)/(roofColor[0]*bs[0]);}finally{one.dispose();}};
 assert.ok(Math.abs(tint('way/289077682')-FLAT_ROOF.tone)<1e-5,'flat');assert.ok(Math.abs(tint('way/304084598','gabled')-1)<1e-5,'pitched');
 const ring:[number,number][]=[[0,0],[50,0],[50,10],[0,10]],r=lotRing(ring,'way/1');
 assert.ok(r.length>=8,'the 50 m sides cut into lots');for(const q of r)assert.ok(q[1]===0||q[1]===10||q[0]===0||q[0]===50,'collinear');
 const cuts=r.filter(q=>q[1]===0).map(q=>q[0]).sort((a,b)=>a-b);for(let i=1;i<cuts.length;i++)assert.ok(cuts[i]-cuts[i-1]>=FACADE_LOTS.width[0]-1e-9,'lots at least the narrowest');
 assert.deepEqual(lotRing([[0,0],[15,0],[15,10],[0,10]],'way/1'),[[0,0],[15,0],[15,10],[0,10]],'a short edge stays whole');
 // the right-hand mass, way/762653926: its wall faces carry several bay widths (u per metre)
 const walls=scene.parts.buildings.getObjectByName('waverley-building-walls') as THREE.Mesh,wp=walls.geometry.getAttribute('position'),uv=walls.geometry.getAttribute('uv');
 const rates=new Set<string>();for(let i=0;i+3<wp.count;i+=4){const x=wp.getX(i),z=wp.getZ(i);if(x<120||x>230||z>-220||z<-320)continue;const len=Math.hypot(wp.getX(i+1)-x,wp.getZ(i+1)-z);if(len<5)continue;rates.add(((uv.getX(i+1)-uv.getX(i))/len).toFixed(3));}
 assert.ok(rates.size>=6,`${rates.size} bay rhythms on the Leith Street block's faces`);
});

test('W12 C5: the city\'s walls and ashlar take the sun\'s bounce on their shaded side, outside the Castle\'s box; the slates do not',()=>{
 for(const name of ['waverley-building-walls','waverley-building-ashlar']){const m=scene.parts.buildings.getObjectByName(name) as THREE.Mesh,sh=program(m.material as THREE.Material);
  assert.match(sh.fragmentShader,/bounceAway/,name);assert.ok(sh.fragmentShader.includes(FABRIC_BOUNCE.share.toFixed(3)));assert.match(sh.vertexShader,/vBounceW = /);}
 const tops=scene.parts.buildings.getObjectByName('waverley-building-tops') as THREE.Mesh;assert.doesNotMatch(program(tops.material as THREE.Material).fragmentShader,/bounceAway/);
});

test('W12 C6: the backdrop breaks the park\'s cover into bushes, gorse and crag bands, the far hills into patches and woods',()=>{
 const mesh=scene.parts.terrain.getObjectByName('waverley-backdrop-ground') as THREE.Mesh,sh=program(mesh.material as THREE.Material);
 assert.match(sh.fragmentShader,/bkBush/);assert.match(sh.fragmentShader,/bkBand/);assert.match(sh.fragmentShader,/bkWood/);
 assert.ok(sh.fragmentShader.includes(BACKDROP_BREAKUP.bushCell.toFixed(3))&&BACKDROP_BREAKUP.farPatch>100);
 // the panorama's foreground lawn: the ground cover's tufts near the eye (GRASS_TUFT)
 const cover=scene.group.getObjectByName('waverley-ground-cover') as THREE.Mesh,gs=program(cover.material as THREE.Material);
 assert.match(gs.fragmentShader,/tuftNoise\( vCrispW\.xz/);assert.ok(gs.fragmentShader.includes(GRASS_TUFT.amp.toFixed(3))&&GRASS_TUFT.fade[1]<1);
});
