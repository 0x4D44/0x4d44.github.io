// Wave 36, S4 (station baselines 43b84808, both scorers): kiosks and offices with set-back fronts between corner posts (the office a plinth
// and a head band too), poster cases and cabinets on the decks, and the bench legs drawn after the lamps' pool decals.
import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import type {Pt} from '../../core/geo.ts';
import {unpackWaverleyScene} from '../../core/waverley-data.ts';
import dataFile from '../src/data/waverley-scene.json' with {type:'json'};
import {buildWaverleyStation,WAVERLEY_FOOTBRIDGE_FOOTPRINTS,WAVERLEY_ROOF_CUTOUTS,WAVERLEY_STATION_ROOF_ID,waverleyStationRoof} from '../src/waverley-station.ts';
import {nearFootbridge,waverleyFitClear,waverleyRailPieces,waverleyStationPlan,waverleyStructureBatches,WAVERLEY_STRUCTURE,WAVERLEY_W24_FURNITURE} from '../src/waverley-station-structure.ts';
import {waverleyFurnitureBatches,waverleyFurniturePlan,WAVERLEY_FURNITURE,WAVERLEY_W12_KIOSK} from '../src/waverley-furniture.ts';
import {w34FrontUV,waverleyW34Fronts,WAVERLEY_W34_FRONTS} from '../src/waverley-w34-fronts.ts';
import {w36SetBack,waverleyW36BoardBatch,waverleyW36Boards,waverleyW36Depth,WAVERLEY_W36_KIOSKS,WAVERLEY_W36_LEGS} from '../src/waverley-w36-kiosks.ts';
import {Batch} from '../src/materials.ts';
import {WAVERLEY_LEVELS} from '../src/waverley-mesh.ts';
import {FIGURES} from '../src/furniture.ts';

const data=unpackWaverleyScene(dataFile as never),roof=waverleyStationRoof(data.roofs.find(r=>r.id===WAVERLEY_STATION_ROOF_ID));
const plan=waverleyStationPlan(data,roof,WAVERLEY_ROOF_CUTOUTS,WAVERLEY_FOOTBRIDGE_FOOTPRINTS);
const fp=waverleyFitClear(waverleyFurniturePlan(waverleyStationPlan(data,roof,WAVERLEY_ROOF_CUTOUTS),waverleyRailPieces(data)),plan,WAVERLEY_FOOTBRIDGE_FOOTPRINTS);
const none={clusters:[],trays:[],columnScreens:[],benches:[],wires:[],kiosks:[],gates:[],railings:[],hungScreens:[],signs:[],cages:[],ole:[]};
const T=WAVERLEY_W36_KIOSKS,S=WAVERLEY_STRUCTURE,deck=WAVERLEY_LEVELS.platform;
/** A batch's faces as (u along, v across) of a placement, the face's normal in the same frame and its height range. */
function faces(b:Batch,o:{x:number;z:number;rotY:number}){
 const along=o.rotY+Math.PI/2,ax=Math.cos(along),az=-Math.sin(along),P=b.positions,N=b.normals,out:{u:number[];v:number[];y:number[];nu:number;nv:number;ny:number}[]=[];
 for(let t=0;t<b.indices.length;t+=6){const ids=new Set(b.indices.slice(t,t+6));const u:number[]=[],v:number[]=[],y:number[]=[];
  for(const i of ids){const dx=P[3*i]!-o.x,dz=P[3*i+2]!-o.z;u.push(dx*ax+dz*az);v.push(-dx*az+dz*ax);y.push(P[3*i+1]!-deck);}
  const i=b.indices[t]!;out.push({u,v,y,nu:N[3*i]!*ax+N[3*i+2]!*az,nv:-N[3*i]!*az+N[3*i+2]!*ax,ny:N[3*i+1]!});}
 return out;
}

test('W36 S4: a kiosk\'s long sides stand back between corner posts, the painted shopfront on the set-back face, +20 triangles',()=>{
 const k=fp.kiosks[0]!,one={...none,kiosks:[k]},D=WAVERLEY_FURNITURE.kioskDepth,R=T.kiosk.recess,L=k.length;
 assert.equal(T.kiosk.post,WAVERLEY_W12_KIOSK.pier,'the posts are the shopfront\'s piers');
 // the body keeps its ends and top: nothing of the kiosk's own colour on its long faces (|v| = D/2, facing across)
 const body=faces(waverleyFurnitureBatches(one).fittings,k);
 assert.ok(!body.some(f=>Math.abs(Math.abs(f.nv)-1)<1e-6&&f.v.every(v=>Math.abs(Math.abs(v)-D/2)<1e-6)&&f.y.some(y=>y>2)),'no long face at the body\'s side');
 // 24 triangles in the set-back fronts, less the body's two long faces (4): +20 a kiosk
 const d=waverleyW36Depth([k],[]),F=faces(d,k);assert.equal(d.triangles,24);
 for(const sg of [-1,1]){
  // the set-back panel, facing out, from the deck to under the fascia, between the posts
  assert.ok(F.some(f=>f.nv*sg>.99&&f.v.every(v=>Math.abs(v-sg*(D/2-R))<1e-6)&&Math.min(...f.u)<-L/2+T.kiosk.post+1e-6),'set-back panel');
  // two reveals facing into the opening, from the set-back face to the post's face
  const rev=F.filter(f=>Math.abs(Math.abs(f.nu)-1)<1e-6&&f.v.some(v=>Math.abs(v-sg*(D/2-R))<1e-6)&&f.v.some(v=>Math.abs(v-sg*D/2)<1e-6));
  assert.equal(rev.length,2,'a reveal at each end of the opening');for(const f of rev)assert.ok(f.u.every(u=>Math.abs(Math.abs(u)-(L/2-T.kiosk.post))<1e-6)&&f.nu*Math.sign(f.u[0]!)<0,'facing into the opening');
 }
 // the painted shopfront just proud of the set-back face
 const fr=faces(waverleyW34Fronts([k],[]),k).filter(f=>Math.abs(Math.abs(f.nv)-1)<1e-6);assert.equal(fr.length,2);
 for(const f of fr)assert.ok(f.v.every(v=>Math.abs(Math.abs(v)-(w36SetBack(false)+T.front))<1e-6)&&T.front<R,'on the set-back face, behind the posts');
});

test('W36 S4: an office stands its glazing back between corner posts, over a plinth with a sill, under a head band with a soffit, +36 triangles',()=>{
 // 40 in the set-back fronts, less the body's two long faces (4): +36 an office
 const o=plan.offices[0]!,D=S.buildingDepth,R=T.office.recess,L=o.length,d=waverleyW36Depth([],[o]),F=faces(d,o);assert.equal(d.triangles,40);
 for(const sg of [-1,1]){
  // the sill: an upward face across the recess at the plinth's top, under the glazing (from its west edge to the east post)
  assert.ok(F.some(f=>f.ny>.99&&f.y.every(y=>Math.abs(y-T.office.plinth)<1e-6)&&f.v.some(v=>Math.abs(v-sg*(D/2-R))<1e-6)&&f.v.some(v=>Math.abs(v-sg*D/2)<1e-6)),'a sill');
  // the soffit: a downward face over the glazing's head, out to the fascia
  assert.ok(F.some(f=>f.ny<-.99&&f.y.every(y=>Math.abs(y-T.office.head)<1e-6)&&f.v.some(v=>Math.abs(v-sg*(D/2+.03))<1e-6)),'a soffit');
 }
 // the glazing's painted front on the set-back face, between the plinth and the head
 assert.equal(WAVERLEY_W34_FRONTS.front[0],T.office.plinth);assert.equal(WAVERLEY_W34_FRONTS.front[1],T.office.head);
 const fr=faces(waverleyW34Fronts([],[o]),o).filter(f=>Math.abs(Math.abs(f.nv)-1)<1e-6&&f.y.every(y=>y>=T.office.plinth-1e-6)&&Math.max(...f.u)-Math.min(...f.u)>2);// the glazing, not the lantern's sides
 assert.equal(fr.length,2);for(const f of fr)assert.ok(f.v.every(v=>Math.abs(Math.abs(v)-(w36SetBack(true)+T.front))<1e-6));
 // the body's long faces are gone; the blue frame and door stand just proud of the set-back face, behind the painted glazing
 const body=faces(waverleyStructureBatches({...plan,columns:[],signs:[],screens:[],railings:[],lamps:[],benches:[],offices:[o]}).fittings,o).filter(f=>Math.abs(Math.abs(f.nv)-1)<1e-6&&f.y.some(y=>y<2.5));
 for(const f of body)assert.ok(f.v.every(v=>Math.abs(v)>D/2-R&&Math.abs(v)<w36SetBack(true)+T.front),`a long face at ${f.v[0]!.toFixed(3)}`);
});

test('W36 S4: poster cases and cabinets stand on the decks clear of benches, kiosks, offices, gates, columns, footbridges, the eyes and the safety lines',()=>{
 const benches=[...plan.benches,...fp.benches],boards=waverleyW36Boards(plan,fp,benches,WAVERLEY_FOOTBRIDGE_FOOTPRINTS);
 assert.ok(boards.length>=24,`${boards.length} boards`);assert.ok(boards.some(b=>b.kind==='case')&&boards.some(b=>b.kind==='cabinet'));assert.ok(boards.some(b=>b.across));
 const tracks=waverleyRailPieces(data),segDist=(p:Pt,a:Pt,b:Pt)=>{const dx=b[0]-a[0],dz=b[1]-a[1],l=dx*dx+dz*dz,t=l?Math.max(0,Math.min(1,((p[0]-a[0])*dx+(p[1]-a[1])*dz)/l)):0;return Math.hypot(p[0]-a[0]-t*dx,p[1]-a[1]-t*dz);};
 for(const b of boards){
  const [w,,d]=b.kind==='case'?T.case:T.cabinet,along=b.rotY+Math.PI/2+(b.across?Math.PI/2:0),ax=Math.cos(along),az=-Math.sin(along);
  // every corner clear of the safety line from every track, and off every footbridge
  for(const [u,v]of [[-1,-1],[1,-1],[1,1],[-1,1]]){const c:Pt=[b.x+ax*u*w/2-az*v*d/2,b.z+az*u*w/2+ax*v*d/2];
   assert.ok(Math.min(...tracks.map(([p,q])=>segDist(c,p,q)))>=FIGURES.safetyLine,`a ${b.kind} corner inside the safety line on ${b.ref}`);assert.ok(!nearFootbridge(c,WAVERLEY_FOOTBRIDGE_FOOTPRINTS));}
  const p:Pt=[b.x,b.z],far=(q:{x:number;z:number},r:number)=>Math.hypot(q.x-p[0],q.z-p[1])>=r;
  assert.ok(benches.every(q=>far(q,S.benchLength/2+T.clear+1))&&fp.kiosks.every(q=>far(q,q.length/2+T.clear+1))&&plan.offices.every(q=>far(q,q.length/2+T.clear+1)),'clear of benches, kiosks and offices');
  assert.ok(plan.columns.every(c=>far(c,S.pedestalRadius+S.plinthOut+T.clear+.5))&&fp.gates.every(g=>far(g,4)),'clear of columns and gatelines');
  assert.ok(WAVERLEY_W24_FURNITURE.eyes.every(([x,z])=>far({x,z},T.eye)),'clear of the frozen eyes');
  assert.ok(boards.every(q=>q===b||far(q,4)),'apart');
 }
 // 10 triangles each, on the atlas's own cells
 const into=new Batch();waverleyW36BoardBatch(boards,w34FrontUV,into);assert.equal(into.triangles,10*boards.length);
 // pass 3 (w36 kiosks p1 cmp score: the frames rendered black, RGB ~(0,2,1)): a dark grey-green paint, not near-black, that keeps the glow
 const luma=(h:string)=>{const n=parseInt(h.slice(1),16);return .2126*(n>>16)+.7152*(n>>8&255)+.0722*(n&255);};
 for(const h of Object.values(T.paint))assert.ok(luma(h)>=55&&luma(h)<=100,`${h}: luma ${luma(h).toFixed(0)}`);
 const cells=Object.values(WAVERLEY_W34_FRONTS.cells);for(const [i,a]of cells.entries())for(const b of cells.slice(i+1))assert.ok(a[0]+a[2]<=b[0]||b[0]+b[2]<=a[0]||a[1]+a[3]<=b[1]||b[1]+b[3]<=a[1],'atlas cells apart');
 for(const c of cells)assert.ok(c[0]+c[2]<=WAVERLEY_W34_FRONTS.px[0]&&c[1]+c[3]<=WAVERLEY_W34_FRONTS.px[1]);
});

test('W36 S4 night: the bench legs are their own draw, after the pool decals and before their halos, opaque',()=>{
 const benches={...plan,benches:[...plan.benches,...fp.benches]},detail=waverleyStructureBatches(benches,{detail:true});
 assert.ok(detail.legs.triangles>=12*4*40,`${detail.legs.triangles} leg triangles`);
 // every leg stands on the deck, and no leg is left in the fittings
 const P=detail.legs.positions;let feet=0;for(let i=1;i<P.length;i+=3){assert.ok(P[i]!>=deck-1e-6&&P[i]!<=deck+S.benchSeat);if(Math.abs(P[i]!-deck)<1e-6)feet++;}assert.ok(feet>0);
 assert.equal(waverleyStructureBatches(benches).legs.triangles,0,'the plain build keeps them in the fittings');
 const flat={rangeUnder:()=>({min:WAVERLEY_LEVELS.ground,max:WAVERLEY_LEVELS.ground,mean:WAVERLEY_LEVELS.ground})},s=buildWaverleyStation(data,flat);
 try{
  const m=s.platforms.getObjectByName(WAVERLEY_W36_LEGS.name) as THREE.Mesh,mat=m.material as THREE.MeshLambertMaterial;
  assert.ok(m.renderOrder>4&&m.renderOrder<5,'after the pools (4), before the halos (5): streetlights.ts');
  assert.ok(mat.transparent&&mat.opacity===1&&mat.depthWrite&&mat.blending===THREE.NormalBlending,'drawn in the transparent pass, but opaque');
 }finally{s.dispose();}
});
