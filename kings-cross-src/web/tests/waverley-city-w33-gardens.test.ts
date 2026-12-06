// Waverley wave 33, city (C3; both city baselines on fe31e32c, wv-scott-monument): the bridge garden's crowns drawn as the gardens' own
// leaf clumps, not lobed polyhedra; the near path's branch leaving it without a kink, the far leg's crest crossing not drawn, and the
// lawn's 8 m facets under the near path smoothed (SCOTT_LAWN_SMOOTH;
// web/src/waverley-frontage-bridges.ts waverleyBridgeGarden; waverley-city-ground.ts SCOTT_PATH_BRANCH, SCOTT_PATH_TRIM).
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

test('W33 C3: the lawn under the Scott view\'s near path is smoothed, closed at its rim and over the ground beneath',()=>{
 const S=G.SCOTT_LAWN_SMOOTH,g=mesh('waverley-ground-cover'),Y=new THREE.Vector3(0,-1,0),parts=[g,scene.group.getObjectByName('waverley-ground')!],[a,,c]=S.line;
 scene.group.updateMatrixWorld(true);
 // MEASURED on fe31e32c (Node): the path's drape dips to 4.79 at x -220 and rises to 5.05 at x -208 over the 8 m facets
 const bend=(y:number[])=>Math.max(...y.slice(2).map((v,i)=>Math.abs(v-2*y[i+1]+y[i])));
 const ys:number[]=[],was:number[]=[];
 for(let k=0;k<=20;k++){const x=a[0]+(c[0]-a[0])*k/20,z=2.3+(x+230)*(-4.5/18);for(const o of [-1,0,1]){const h=new THREE.Raycaster(new THREE.Vector3(x,60,z+o),Y).intersectObjects(parts,false);
  assert.equal(h[0]?.object.name,'waverley-ground-cover',`the ground shows through at (${x.toFixed(1)}, ${(z+o).toFixed(1)})`);
  const was0=scene.terrain.heightAt(x,z+o);assert.ok(Math.abs(h[0]!.point.y-was0)<1,`moved ${(h[0]!.point.y-was0).toFixed(2)} m`);
  if(!o){ys.push(h[0]!.point.y);was.push(was0);}}}
 assert.ok(bend(ys)<.75*bend(was),`sharpest bend ${bend(ys).toFixed(3)} against ${bend(was).toFixed(3)} m`);
 // a flat sheet split: every original outline edge still there, one triangle to a rim edge, two to an inner one
 const pos:number[]=[],idx:number[]=[];for(let j=0;j<=10;j++)for(let i=0;i<=10;i++)pos.push(-250+8*i,5+Math.sin(i+j),-40+8*j);
 for(let j=0;j<10;j++)for(let i=0;i<10;i++){const v=j*11+i;idx.push(v,v+11,v+1,v+1,v+11,v+12);}
 const q=G.smoothDrape(pos,idx,(x,z)=>Math.sin((x+250)/8+(z+40)/8)+5,0),uses=new Map<string,number>();assert.ok(q.index.length>idx.length,'split');
 for(let i=0;i<q.index.length;i+=3)for(let k=0;k<3;k++){const e=[q.index[i+k],q.index[i+(k+1)%3]].sort((m,n)=>m-n).join();uses.set(e,(uses.get(e)??0)+1);}
 assert.equal([...uses.values()].filter(n=>n===1).length,40,'no crack: only the sheet\'s own outline is open');
 assert.ok([...uses.values()].every(n=>n<=2));
});

test('W33 C3 pass 2: the bridge garden\'s clump rims are broken less deep than the gardens\'; the Scott path is drawn narrower',()=>{
 const fs=(name:string)=>{const sh={vertexShader:THREE.ShaderLib.lambert.vertexShader,fragmentShader:THREE.ShaderLib.lambert.fragmentShader,uniforms:{}};const m=mesh(name).material as THREE.Material;m.onBeforeCompile(sh as never,undefined as never);return {fs:sh.fragmentShader,key:m.customProgramCacheKey()};};
 const a=fs('waverley-bridge-garden-crowns'),b=fs('waverley-garden-crowns'),L=Tr.LEAF_TIGHT;
 assert.ok(L.ragged<Tr.LEAF_CLUMP.ragged&&L.fray<Tr.EAST_FRAY.amp,'LEAF_TIGHT');
 for(const [k,mark] of [[L.ragged,'leafDetail * '],[L.fray,'leafR -= leafEastNear * '],[L.fray,'leafR -= leafEastFar * '],[L.inset,'min( leafE - ']] as const){assert.ok(a.fs.includes(mark+k.toFixed(3)),mark);assert.ok(!b.fs.includes(mark+k.toFixed(3)),`the gardens\' own kept: ${mark}`);}
 assert.notEqual(a.key,b.key,'a program of its own');
 const N=G.SCOTT_PATH_NARROW,c=fs('waverley-ground-cover').fs,at=c.indexOf(`gpD *= mix( 1.0, ${(G.GARDEN_PATHS.half/N.half).toFixed(3)}`);
 assert.ok(N.half<G.GARDEN_PATHS.half&&at>0&&at<c.indexOf('float gpW ='),'narrowed before its edge is drawn');
});
