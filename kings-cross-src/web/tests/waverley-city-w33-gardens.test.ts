// Waverley wave 33, city (C3; both city baselines on fe31e32c, wv-scott-monument): the bridge garden's crowns drawn as the gardens' own
// leaf clumps, not lobed polyhedra; the near path's branch leaving it without a kink, and the far leg's crest crossing not drawn
// (web/src/waverley-frontage-bridges.ts waverleyBridgeGarden; waverley-city-ground.ts SCOTT_PATH_BRANCH, SCOTT_PATH_TRIM).
import test,{after} from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import {buildWaverleyScene} from '../src/waverley-scene.ts';
import * as G from '../src/waverley-city-ground.ts';
import * as Tr from '../src/waverley-city-trees.ts';

const scene=buildWaverleyScene({lighting:false});
after(()=>scene.dispose());
const mesh=(name:string)=>{const m=scene.group.getObjectByName(name) as THREE.InstancedMesh|undefined;assert.ok(m,name);return m;};
const segDist=(x:number,z:number,a:readonly number[],b:readonly number[])=>{const dx=b[0]-a[0],dz=b[1]-a[1],t=Math.max(0,Math.min(1,((x-a[0])*dx+(z-a[1])*dz)/(dx*dx+dz*dz)));return Math.hypot(x-a[0]-t*dx,z-a[1]-t*dz);};

test('W33 C3: the bridge garden\'s crowns are the gardens\' leaf clumps, not lobed polyhedra',()=>{
 const m=mesh('waverley-bridge-garden-crowns'),g=mesh('waverley-garden-crowns');
 assert.ok(m.geometry.getAttribute('leafCorner'),'leaf clumps turned to the eye (spriteCrownGeometry)');
 assert.equal(m.geometry.index!.count,g.geometry.index!.count,'as many clumps as a garden crown');
 assert.match((m.material as THREE.Material).customProgramCacheKey(),new RegExp(Tr.LEAF_SPRITES_KEY),'in the clumps\' program');
 assert.ok((m.material as THREE.Material).alphaToCoverage,'soft clump rims (LEAF_SOFT)');
});

test('W33 C3: the Scott path\'s branch leaves the near path on its own line, in more pieces',()=>{
 const B=G.SCOTT_PATH_BRANCH,from=B.from,via=B.via;
 // the near path's mapped line, (-204, -4) to (-136, -26): the branch's first tangent lies along it, so no kink at `from`
 assert.ok(segDist(via[0],via[1],[-204,-4],[-136,-26])<.05&&via[0]>from[0],'via on the near path\'s line, past from');
 assert.ok(B.steps>=6,`${B.steps} pieces`);
 const segs=G.gardenPathSegments();assert.ok(segs.length<=100,`${segs.length} segments`);
});

test('W33 C3: the far leg\'s crest crossing by the stub is not drawn; the north-south path is',()=>{
 const T=G.SCOTT_PATH_TRIM as unknown as {until:readonly number[];far?:readonly (readonly number[])[]};assert.ok(T.far&&T.far.length>=2,'SCOTT_PATH_TRIM.far');
 const line=[T.until,...T.far],near=(x:number,z:number)=>line.slice(1).some((b,i)=>segDist(x,z,line[i]!,b)<.5);
 const segs=G.gardenPathSegments();
 for(const [ax,az,bx,bz] of segs)assert.ok(!(near(ax,az)&&near(bx,bz)),`segment (${ax.toFixed(1)}, ${az.toFixed(1)})-(${bx.toFixed(1)}, ${bz.toFixed(1)}) on the far leg`);
 // MEASURED on fe31e32c (Node): the far leg drew (-127.7, -29.5)-(-121.2, -32.2), Scott view x 1044-1070, y 742-751
 assert.ok(!segs.some(([ax,az,bx,bz])=>Math.hypot(ax+127.7,az+29.5)<.1&&Math.hypot(bx+121.2,bz+32.2)<.1),'the crest crossing');
 assert.ok(segs.some(([ax,az,bx,bz])=>Math.hypot(ax+116,az+24)<.1&&Math.hypot(bx+112,bz+38)<.1),'the north-south path kept');
});
