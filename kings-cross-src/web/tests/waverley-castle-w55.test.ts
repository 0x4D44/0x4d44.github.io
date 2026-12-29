// Waverley wave 55, the Castle itself (web/src/waverley-castle-w55.ts): stepped, seated batteries, a skyline of differing heights that reads
// from Princes Street and Calton Hill, darker rubble ranges, and the night panes.
import test,{after} from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import {buildWaverleyScene} from '../src/waverley-scene.ts';
import {Batch} from '../src/materials.ts';
import {castleW55,castleW55NightGlsl,nightW55Castle,CASTLE_W55_HALFMOON,CASTLE_W55_IDS,CASTLE_W55_PALACE,CASTLE_W55_RANGES,CASTLE_W55_TONE,CASTLE_W55_WORKS} from '../src/waverley-castle-w55.ts';
import {castleWallPools} from '../src/waverley-w39-castle.ts';
import {WAVERLEY_CITY_OMIT_IDS} from '../src/waverley-city.ts';

const scene=buildWaverleyScene({lighting:false});after(()=>scene.dispose());
const T=scene.terrain,b=new Batch({colored:true});castleW55(b,T,true);
const P=b.positions,luma=(c:readonly number[])=>.2126*c[0]+.7152*c[1]+.0722*c[2];
/** The lowest and highest drawn vertex within r of (x, z). */
const span=(x:number,z:number,r:number)=>{let lo=Infinity,hi=-Infinity;for(let i=0;i<P.length;i+=3)if(Math.hypot(P[i]-x,P[i+2]-z)<r){lo=Math.min(lo,P[i+1]);hi=Math.max(hi,P[i+1]);}return {lo,hi};};

test('the whole Castle stays inside its 20,000 triangle allocation, in the monuments mesh, and draws nothing on a stub ground',()=>{
 assert.ok(b.triangles>5000&&b.triangles<20000,`${b.triangles} triangles`);
 const m=scene.group.getObjectByName('waverley-city-monuments') as THREE.Mesh;assert.ok(m.geometry.getAttribute('position').count>=b.count);
 const stub=new Batch({colored:true});castleW55(stub,T,false);assert.equal(stub.count,0);
 assert.ok(P.every(Number.isFinite)&&b.normals.every(Number.isFinite));
});
test('the redrawn OSM blocks leave the fabric, each once',()=>{
 assert.ok(CASTLE_W55_IDS.length>40);for(const id of CASTLE_W55_IDS)assert.equal(WAVERLEY_CITY_OMIT_IDS.filter(v=>v===id).length,1,id);
});
test('the batteries stand tall, step in height, turn at strong corners, and every foot is under the ground',()=>{
 for(const w of CASTLE_W55_WORKS){assert.equal(w.top.length,w.at.length-1);let corners=0;
  w.at.forEach((p,i)=>{const s=span(p[0],p[1],4.5),g=T.heightAt(p[0],p[1]);assert.ok(s.lo<=g-1,`foot ${s.lo.toFixed(1)} at ${p} over ground ${g.toFixed(1)}`);
   assert.ok(s.hi>=Math.min(w.top[Math.max(0,i-1)],w.top[Math.min(i,w.top.length-1)])-.01);
   if(i&&i<w.at.length-1){const a=w.at[i-1],q=w.at[i+1],t=Math.atan2(q[1]-p[1],q[0]-p[0])-Math.atan2(p[1]-a[1],p[0]-a[0]);if(Math.abs(Math.atan2(Math.sin(t),Math.cos(t)))>.26)corners++;}});
  assert.ok(corners>=4,`${corners} corners of 15 degrees or more`);assert.ok(new Set(w.top).size>=3&&Math.max(...w.top)-Math.min(...w.top)>=3.5,'stepped');}
 const H=CASTLE_W55_HALFMOON;for(let k=0;k<8;k++){const a=k*Math.PI/4,x=H.at[0]+Math.cos(a)*H.r,z=H.at[1]+Math.sin(a)*H.r;assert.ok(span(x,z,4).lo<T.heightAt(x,z),`the Half Moon's foot at ${k*45} degrees`);}
});
test('the ranges stand on the ground at differing heights, over the batteries before them; the Palace and its tower crown the Castle',()=>{
 const ridges=CASTLE_W55_RANGES.map(r=>r.ridge);assert.ok(Math.max(...ridges)-Math.min(...ridges)>=15);
 for(const r of CASTLE_W55_RANGES){assert.ok(r.ridge-r.eaves>=6,`${r.name}: steep roof`);const l=Math.hypot(...r.dir);
  for(const s of [-1,1]){const x=r.at[0]+r.dir[0]/l*r.len/2*s,z=r.at[1]+r.dir[1]/l*r.len/2*s;assert.ok(span(x,z,r.wid*.6).lo<T.heightAt(x,z),`${r.name}: its gable's foot is in the ground`);}}
 const h=CASTLE_W55_RANGES.find(r=>r.name==='hospital')!;assert.ok(h.eaves>Math.max(...CASTLE_W55_WORKS[1].top.slice(9))+8&&h.bay!.ridge>h.ridge+2&&h.stacks.length>=4&&h.dormers>=4);
 assert.ok(CASTLE_W55_PALACE.top>Math.max(...ridges)&&CASTLE_W55_PALACE.tower.top>CASTLE_W55_PALACE.top+8);
});
test('brown-grey rubble: the ranges paler than the batteries, warmer than grey, slates and panes dark',()=>{
 const C=CASTLE_W55_TONE;assert.ok(luma(C.range)/luma(C.wall)>1.2&&luma(C.range)/luma(C.wall)<2.1);assert.ok(C.range[0]>C.range[2]*1.08&&C.range[0]<C.range[2]*1.35);assert.ok(luma(C.slate)<.4*luma(C.range)&&luma(C.glass)<.1);
});
test('after dark only: panes found by their glass tone, and no other tone is taken for a pane',()=>{
 const isPane=(c:readonly number[])=>c[2]>1.8*c[0]&&c[2]<.1;let panes=0;for(let i=0;i<b.colors.length;i+=3)if(isPane(b.colors.slice(i,i+3)))panes++;
 assert.ok(panes>400,`${panes} pane vertices`);const {glass,sun,lit,...stone}=CASTLE_W55_TONE;assert.ok(isPane(glass)&&sun.length===2&&lit.length===2);for(const c of Object.values(stone))assert.ok(!isPane(c));
 assert.ok(castleW55NightGlsl().includes('vColor.b > 1.8 * vColor.r'));
 const m=new THREE.MeshLambertMaterial(),mesh=new THREE.Mesh(new THREE.BufferGeometry(),m);mesh.name='waverley-city-monuments';const root=new THREE.Group();root.add(mesh);
 m.onBeforeCompile=sh=>{sh.fragmentShader='// w45-castle-wall-end\n';};let night=false;const undo:(()=>void)[]=[];nightW55Castle(root,()=>night,[],undo);
 const run=()=>{const sh={fragmentShader:'',vertexShader:'',uniforms:{}};m.onBeforeCompile(sh as never,undefined as never);return sh.fragmentShader;};
 assert.ok(!run().includes('w55-castle'),'day bytes unchanged');night=true;assert.ok(run().includes('// w55-castle-panes-begin'));for(const u of undo)u();assert.ok(!run().includes('w55-castle'));
});
test('the wall pools never raise a negative to a power: at a ripple trough cos rounds under -1 on the GPU, and the NaN put out one wall pixel',()=>{
 assert.match(castleWallPools(),/pow\( max\( 0\.0, 0\.5 \+ 0\.5\*cos\(/);
});
