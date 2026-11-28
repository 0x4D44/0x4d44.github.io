import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import type {Pt} from '../../core/geo.ts';
import {unpackWaverleyScene} from '../../core/waverley-data.ts';
import dataFile from '../src/data/waverley-scene.json' with {type:'json'};
import {WAVERLEY_ROOF_CUTOUTS,WAVERLEY_STATION_ROOF_ID,waverleyStationRoof} from '../src/waverley-station.ts';
import {roofHeight} from '../src/waverley-roof.ts';

const data=unpackWaverleyScene(dataFile as never),roof=waverleyStationRoof(data.roofs.find(r=>r.id===WAVERLEY_STATION_ROOF_ID))!;
const inRing=(p:Pt,r:readonly (readonly number[])[]):boolean=>{let yes=false;for(let i=0,j=r.length-1;i<r.length;j=i++)if((r[i][1]>p[1])!==(r[j][1]>p[1])&&p[0]<(r[j][0]-r[i][0])*(p[1]-r[i][1])/(r[j][1]-r[i][1])+r[i][0])yes=!yes;return yes;};
const segDist=(p:Pt,a:readonly number[],b:readonly number[]):number=>{const dx=b[0]-a[0],dz=b[1]-a[1],l=dx*dx+dz*dz,t=Math.max(0,Math.min(1,((p[0]-a[0])*dx+(p[1]-a[1])*dz)/l));return Math.hypot(p[0]-a[0]-t*dx,p[1]-a[1]-t*dz);};
const near=(p:Pt,r:readonly (readonly number[])[],d:number)=>r.some((a,i)=>segDist(p,a,r[(i+1)%r.length])<d);

test('no building drawn under the station roof pokes up through its glazing (baseline 665140cd: "sandstone bars")',async()=>{
 const {buildWaverleyScene}=await import('../src/waverley-scene.ts');const scene=buildWaverleyScene({lighting:false});scene.group.updateMatrixWorld(true);
 const rings=[roof.outer,...roof.holes,...WAVERLEY_ROOF_CUTOUTS];
 // Buildings that straddle the roof's edge are left out: only those wholly under it must keep under the glazing.
 const under=(p:Pt)=>inRing(p,roof.outer)&&!roof.holes.some(h=>inRing(p,h))&&!WAVERLEY_ROOF_CUTOUTS.some(c=>inRing(p,c));
 const straddling=data.buildings.filter(b=>scene.buildingIds.includes(b.id)&&b.outer.some(under)&&!b.outer.every(under)).map(b=>b.outer);const v=new THREE.Vector3(),through=new Map<string,number>();let count=0;
 scene.group.traverse(o=>{
  if(!(o instanceof THREE.Mesh)||!/^waverley-(building|concourse)/.test(o.name))return;
  const pos=o.geometry.getAttribute('position');
  for(let i=0;i<pos.count;i++){
   v.fromBufferAttribute(pos,i).applyMatrix4(o.matrixWorld);const p:Pt=[v.x,v.z];
   if(!inRing(p,roof.outer)||roof.holes.some(h=>inRing(p,h))||WAVERLEY_ROOF_CUTOUTS.some(c=>inRing(p,c))||rings.some(r=>near(p,r,.5))||straddling.some(r=>inRing(p,r)||near(p,r,.1)))continue;
   count++;if(v.y>roofHeight(v.x)+.01)through.set(o.name,Math.max(through.get(o.name)??0,v.y-roofHeight(v.x)));
  }
 });
 assert.ok(count>0,'there are buildings under the roof');
 assert.deepEqual([...through].map(([k,d])=>`${k} ${d.toFixed(2)} m`),[]);
 scene.dispose();
});

test('the concourse units have real elevations: a shopfront (glass) in front of every wall long enough for one, under a fascia',async()=>{
 const {concourseUnitBatches,WAVERLEY_CONCOURSE_UNIT,WAVERLEY_CONCOURSE_UNIT_IDS}=await import('../src/waverley-station-block.ts');
 const U=WAVERLEY_CONCOURSE_UNIT,glass=new THREE.Color(U.paint.glass);
 for(const id of WAVERLEY_CONCOURSE_UNIT_IDS){
  const area=data.buildings.find(b=>b.id===id)!,{trim,stone}=concourseUnitBatches([area],()=>0);
  assert.ok(stone.triangles>0,`${id} has stone walls`);
  const r=area.outer.length>1&&area.outer[0][0]===area.outer.at(-1)![0]&&area.outer[0][1]===area.outer.at(-1)![1]?area.outer.slice(0,-1):area.outer;
  for(let i=0;i<r.length;i++){
   const a=r[i],b=r[(i+1)%r.length];if(Math.hypot(b[0]-a[0],b[1]-a[1])<3)continue;
   let panes=0;
   for(let v=0;v<trim.count;v++){
    if(Math.abs(trim.colors[v*3]-glass.r)>1e-6||Math.abs(trim.colors[v*3+2]-glass.b)>1e-6)continue;
    const p:Pt=[trim.positions[v*3],trim.positions[v*3+2]];if(segDist(p,a,b)<.1&&trim.positions[v*3+1]<U.fascia[0])panes++;
   }
   assert.ok(panes>=4,`${id} wall ${i} (${Math.hypot(b[0]-a[0],b[1]-a[1]).toFixed(1)} m) has a shopfront`);
  }
 }
});
