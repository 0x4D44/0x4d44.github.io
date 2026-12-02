// W3 city C3 (wave 2): Princes Street Gardens' castle bank as one canopy, lumpy crowns in mixed greens, trunks with mass
// (web/src/waverley-city-trees.ts, the drawing in waverley-city-ground.ts).
import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import {buildWaverleyScene} from '../src/waverley-scene.ts';
import {LANDUSE,Footprints,placeTrees,GARDEN_BANK,slopeOf,LAWN_OPEN} from '../src/waverley-city-ground.ts';
import {crownGeometry,LEAF_PALETTE,trunkRadius} from '../src/waverley-city-trees.ts';
import * as Trees from '../src/waverley-city-trees.ts';
import {unpackWaverleyScene} from '../../core/waverley-data.ts';
import sceneFile from '../src/data/waverley-scene.json' with {type:'json'};

const data=unpackWaverleyScene(sceneFile);
const scene=buildWaverleyScene({lighting:false});
test.after(()=>scene.dispose());
const pip=(x:number,z:number,p:readonly (readonly number[])[])=>{let y=false;for(let i=0,j=p.length-1;i<p.length;j=i++)if((p[i][1]>z)!==(p[j][1]>z)&&x<(p[j][0]-p[i][0])*(z-p[i][1])/(p[j][1]-p[i][1])+p[i][0])y=!y;return y;};

test('the castle bank of West Princes Street Gardens is one continuous canopy (R-wv3-a), the flat lawns stay open',()=>{
 const trees=placeTrees(scene.terrain,new Footprints([...data.buildings,...data.roofs].map(b=>b.outer)));
 const ring=LANDUSE.areas.grass.find(rs=>pip(...GARDEN_BANK.at,rs[0]))![0],t=scene.terrain;
 const bank=(x:number,z:number)=>pip(x,z,ring)&&slopeOf(t,x,z)>=GARDEN_BANK.minSlope+4&&t.heightAt(x,z+2)>t.heightAt(x,z-2)&&Math.abs(t.heightAt(x,z)+.2)>2;
 let on=0,covered=0,onB=0,coveredB=0;
 const openLawn=(x:number,z:number)=>x>=LAWN_OPEN.box[0]&&x<=LAWN_OPEN.box[1]&&z>=LAWN_OPEN.box[2]&&z<=LAWN_OPEN.box[3]&&t.heightAt(x,z)<LAWN_OPEN.top;
 for(let x=-900;x<-300;x+=5)for(let z=100;z<330;z+=5)if(bank(x,z)){const c=trees.some(q=>Math.hypot(q.x-x,q.z-z)<=q.crown+.5);on++;if(c)covered++;if(!openLawn(x,z)){onB++;if(c)coveredB++;}}
 // W20 C3 re-pin (deliberate; lead ruling after G/scores/waverley-w20-gardens-p1-cmp-score.md: R-wv3-a shows open lawn in front of the
 // bank, LAWN_OPEN): the whole ring's floor 80% to 72% (HEAD 76%; a stripped bank still fails); the bank behind that lawn stays one continuous canopy, over 80%
 // W22 C3 re-pin (deliberate, same form; lead ruling after G/scores/waverley-w22-gardens-p1-cmp-score.md and -p2-cmp-score.md: the scorers
 // asked for the belt thinned on the left and in the foreground and the path shrubs off the rock-foot bank, ROCK_FOOT_THIN, SHRUB_BAND):
 // the ring's floor 72% to 70% (HEAD 71.4%, BASE 72.9%; the bank behind the lawn still over 80%)
 assert.ok(on>300,`${on} bank samples`);assert.ok(covered/on>.70,`${(100*covered/on).toFixed(0)}% of the bank under a crown`);
 assert.ok(onB>250&&coveredB/onB>.8,`${(100*coveredB/onB).toFixed(0)}% of the bank behind the lawn under a crown (${onB} samples)`);
 // the lawn north of the railway keeps its specimen trees only
 const lawn=trees.filter(q=>q.kind==='wood'&&pip(q.x,q.z,ring)&&q.z<100);assert.ok(lawn.length<40,`${lawn.length} wood trees on the Princes Street side`);
 // round 1 score: the paths and their verges stay open in front of and through the canopy (R-wv3-a)
 const seg=(x:number,z:number,a:readonly number[],c:readonly number[])=>{const dx=c[0]-a[0],dz=c[1]-a[1],t=Math.max(0,Math.min(1,((x-a[0])*dx+(z-a[1])*dz)/(dx*dx+dz*dz||1)));return Math.hypot(x-a[0]-t*dx,z-a[1]-t*dz);};
 const filled=trees.filter(q=>q.kind==='wood'&&pip(q.x,q.z,ring)&&q.z>=100&&!LANDUSE.areas.wood.some(w=>pip(q.x,q.z,w[0]))); // the bank fill, not the mapped wood's own
 for(const q of filled)assert.ok(!LANDUSE.paths.some(p=>p.line.some((a,i)=>i+1<p.line.length&&seg(q.x,q.z,a,p.line[i+1])<GARDEN_BANK.pathClear-1e-6)),`a bank tree on a path at ${q.x.toFixed(0)},${q.z.toFixed(0)}`);
});

test('a mapped crown is three lobes inside the unit sphere: a lumpy outline, not one ball',()=>{
 const g=crownGeometry(3),p=g.getAttribute('position');assert.equal(p.count/3,60);
 let out=0;for(let i=0;i<p.count;i++){const r=Math.hypot(p.getX(i),p.getZ(i));assert.ok(r<=1+1e-6&&Math.abs(p.getY(i))<=1+1e-6);if(r<.75)out++;}
 assert.ok(out>10,'the outline dips between the lobes');g.dispose();
 const crowns=scene.parts.buildings.getObjectByName('waverley-tree-crowns') as THREE.InstancedMesh;
 // W8 C3 re-pin (deliberate, still exact): the scene draws its crowns as clouds of leaf clumps (spriteCrownGeometry), four corners
 // a clump; crownGeometry above is still the lobed crown (the bridge gardens' draw)
 assert.equal(crowns.geometry.getAttribute('position').count,Trees.LEAF_SPRITES.tree*4);
 // non-uniform: most crowns are wider one way than the other, and some lean
 // W12 re-pin (deliberate, same bounds): the conifers left this draw for their own tiered cone (waverley-conifer-crowns), so the
 // mapped crowns are counted over both draws (the gardens' conifers come with them); a mirrored conifer's scale is read by size
 const cones=scene.parts.buildings.getObjectByName('waverley-conifer-crowns') as THREE.InstancedMesh,all=[crowns,cones],n=crowns.count+cones.count;
 const m=new THREE.Matrix4(),s=new THREE.Vector3(),q=new THREE.Quaternion(),v=new THREE.Vector3();let oval=0,lean=0;
 for(const c of all)for(let i=0;i<c.count;i++){c.getMatrixAt(i,m);m.decompose(v,q,s);s.set(Math.abs(s.x),s.y,s.z);if(Math.abs(s.x-s.z)>.03*Math.max(s.x,s.z))oval++;if(Math.abs(new THREE.Euler().setFromQuaternion(q,'YXZ').x)>.03)lean++;}
 assert.ok(oval>n*.6&&lean>n*.3,`${oval} oval, ${lean} leaning of ${n}`);
 // round 1 score: some tall narrow crowns (birch, poplar) among the round ones
 let tall=0;for(const c of all)for(let i=0;i<c.count;i++){c.getMatrixAt(i,m);m.decompose(v,q,s);if(s.y/Math.max(Math.abs(s.x),s.z)>2)tall++;}
 assert.ok(tall>n*.08&&tall<n*.35,`${tall} tall narrow crowns of ${n}`);
});

test('the leaves are a mixed palette: fresh, mid, dark, olive, blue-green and the odd copper beech, in their shares',()=>{
 const crowns=scene.parts.buildings.getObjectByName('waverley-tree-crowns') as THREE.InstancedMesh,c=new THREE.Color(),seen=new Set<number>();
 const lin=LEAF_PALETTE.map(e=>new THREE.Color().setRGB(e.rgb[0],e.rgb[1],e.rgb[2],THREE.SRGBColorSpace));
 for(let i=0;i<crowns.count;i++){crowns.getColorAt(i,c);let best=0,bd=Infinity;lin.forEach((l,k)=>{const r=c.r/l.r,d=Math.abs(c.g/l.g-r)+Math.abs(c.b/l.b-r);if(d<bd){bd=d;best=k;}});seen.add(best);}
 assert.equal(seen.size,LEAF_PALETTE.length,'every tone in use');
 assert.ok(Math.abs(LEAF_PALETTE.reduce((s,e)=>s+e.share,0)-1)<1e-9);
});

test('trunks have mass: four sides, some 0.5-0.8 m across on a 10-14 m tree',()=>{
 const trunks=scene.parts.buildings.getObjectByName('waverley-tree-trunks') as THREE.InstancedMesh;
 assert.equal(trunks.geometry.index!.count/3,8);
 assert.ok(2*trunkRadius(10)>=.5&&2*trunkRadius(14)<=.97);
 const m=new THREE.Matrix4(),s=new THREE.Vector3(),q=new THREE.Quaternion(),v=new THREE.Vector3();let thick=0;
 for(let i=0;i<trunks.count;i++){trunks.getMatrixAt(i,m);m.decompose(v,q,s);if(s.x>=.25)thick++;}
 assert.ok(thick>trunks.count/2,`${thick} of ${trunks.count} trunks at least 0.5 m across`);
});
