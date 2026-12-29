import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createTerrain} from '../../core/terrain.ts';
import type {TerrainFile} from '../../core/terrain.ts';
import {unpackWaverleyScene} from '../../core/waverley-data.ts';
import {buildWaverleyScene,waverleyGround} from '../src/waverley-scene.ts';
import {southWallBatches,SOUTH_WALL_PAVING,WAVERLEY_SOUTH_WALL} from '../src/waverley-south-wall.ts';
import * as THREE from 'three';
import type {Pt} from '../../core/geo.ts';
import {buildWaverleyStation,WAVERLEY_FOOTBRIDGE_FOOTPRINTS,WAVERLEY_ROOF_CUTOUTS,WAVERLEY_STATION_ROOF_ID,waverleyStationRoof} from '../src/waverley-station.ts';
import {waverleyFitClear,waverleyRailPieces,waverleyStationPlan,waverleyStructureBatches,WAVERLEY_STRUCTURE} from '../src/waverley-station-structure.ts';
import {clusterPoolAt,lightClusterPools,waverleyFurnitureBatches,waverleyFurniturePlan,WAVERLEY_CLUSTER_POOL,WAVERLEY_FURNITURE,WAVERLEY_GLOBE} from '../src/waverley-furniture.ts';
import {boardAtlasUV,WAVERLEY_STATION_TEXTURES} from '../src/waverley-station-textures.ts';
import {waverleyW55Lamps} from '../src/waverley-roof-w55.ts';
import {WAVERLEY_LEVELS} from '../src/waverley-mesh.ts';
import {SHED_POOL} from '../src/kx-shed-pools.ts';
const SHED_GAIN=SHED_POOL.gain;

const json=(name:string)=>JSON.parse(readFileSync(new URL(`../src/data/${name}`,import.meta.url),'utf8'));
const data=unpackWaverleyScene(json('waverley-scene.json'));

test('S3 defect: no earth bank inside the station south of the tracks: floor level under North Bridge, a wall in front of the risen ground',()=>{
 const raw=createTerrain(json('waverley-terrain.json') as TerrainFile),ground=waverleyGround(data,raw),floor=WAVERLEY_LEVELS.ground+1e-3;
 // The ground the round-1 day captures showed as a brown bank (ray-probed: the ground cover's hits in wv-platform-11-east at (1000-1170,
 // 340-470) and wv-platform-5-west at (290-380, 375-430), under North Bridge's south span): now the station floor.
 for(const [x,z]of [[124,59],[142,63],[137,64],[148,67],[134,70],[125,67],[142,72],[164,53],[152,53],[143,56],[185,43]] as const)
  assert.ok(ground.heightAt(x,z)<=floor,`ground ${ground.heightAt(x,z).toFixed(2)} m at ${x},${z}`);
 assert.ok(Math.abs(ground.heightAt(130,0)+.2)<1e-6);
});

test('S3 defect, as the cameras see it: the round-1 mound pixels hit the wall, the bridge or the floor, never risen ground',()=>{
 const s=buildWaverleyScene({lighting:false});
 try{
  s.group.updateMatrixWorld(true);const rc=new THREE.Raycaster();let rays=0;
  const views=[{pos:[20,2.515,35.3],target:[65,6,23.44],fov:60,box:[1000,1170,340,470]},{pos:[290,2.515,-51.61],target:[160,7,-16.25],fov:60,box:[290,380,375,430]},
   {pos:[119,2.515,5],target:[141.29,3.5,4.47],fov:45,box:[950,1100,300,460]}];
  for(const v of views){
   const cam=new THREE.PerspectiveCamera(v.fov,1280/800,.1,5000);cam.position.set(v.pos[0],v.pos[1],v.pos[2]);cam.lookAt(v.target[0],v.target[1],v.target[2]);cam.updateMatrixWorld(true);
   for(let px=v.box[0];px<=v.box[1];px+=17)for(let py=v.box[2];py<=v.box[3];py+=13){
    rc.setFromCamera(new THREE.Vector2(px/640-1,1-py/400),cam);const h=rc.intersectObject(s.group,true)[0];if(!h)continue;rays++;
    if(h.object.name.startsWith('waverley-ground'))assert.ok(h.point.y<WAVERLEY_LEVELS.ground+.05,`(${px},${py}) hits ground at ${h.point.x.toFixed(0)},${h.point.y.toFixed(1)},${h.point.z.toFixed(0)}`);
   }
  }
  assert.ok(rays>100);
 }finally{s.dispose();}
});

// The plan and fit-out as the station builds them (waverley-station.ts): the fit-out laid out on the plan without footbridges, then cleared of them.
const stationRoof=waverleyStationRoof(data.roofs.find(r=>r.id===WAVERLEY_STATION_ROOF_ID)),plan=waverleyStationPlan(data,stationRoof,WAVERLEY_ROOF_CUTOUTS,WAVERLEY_FOOTBRIDGE_FOOTPRINTS),tracks=waverleyRailPieces(data);
const fp=waverleyFitClear(waverleyFurniturePlan(waverleyStationPlan(data,stationRoof,WAVERLEY_ROOF_CUTOUTS),tracks),plan,WAVERLEY_FOOTBRIDGE_FOOTPRINTS);
const segDist=(p:Pt,a:Pt,b:Pt):number=>{const dx=b[0]-a[0],dz=b[1]-a[1],l=dx*dx+dz*dz,t=l?Math.max(0,Math.min(1,((p[0]-a[0])*dx+(p[1]-a[1])*dz)/l)):0;return Math.hypot(p[0]-a[0]-t*dx,p[1]-a[1]-t*dz);};
const trackDist=(p:Pt):number=>Math.min(...tracks.map(([a,b])=>segDist(p,a,b)));
const inRing=(p:Pt,r:readonly Pt[]):boolean=>{let yes=false;for(let i=0,j=r.length-1;i<r.length;j=i++)if((r[i][1]>p[1])!==(r[j][1]>p[1])&&p[0]<(r[j][0]-r[i][0])*(p[1]-r[i][1])/(r[j][1]-r[i][1])+r[i][0])yes=!yes;return yes;};
const onPlatform=(p:Pt):boolean=>data.platforms.some(q=>inRing(p,q.path));
/** The W1 tests' train envelope: half-width from the track centre line (waverley-station.test.ts ENVELOPE_HALF). */
const ENVELOPE=1.7;

test('S4 fit-out: pendant clusters on trays, column screens, kiosks, gatelines and more benches, each on its platform and out of the train envelope',()=>{
 const F=WAVERLEY_FURNITURE,S=WAVERLEY_STRUCTURE;
 assert.equal(fp.clusters.length,plan.lamps.length,'a cluster in every span');assert.ok(fp.trays.length>=100,`${fp.trays.length} trays`);
 // Re-pinned wave 7 (S4 item 3, rows of five): a row by a footbridge stays the old cluster of bridgeCount (waverley-fitout-w7.test.ts).
 for(const c of fp.clusters){assert.ok(c.heads.length===F.clusterCount||c.heads.length===F.bridgeCount);for(const h of c.heads){assert.ok(onPlatform(h),`pendant at ${h}`);assert.ok(trackDist(h)>=ENVELOPE+F.shadeRadius,`pendant at ${h} over a train`);}}
 assert.ok(fp.columnScreens.length>=20,`${fp.columnScreens.length} column screens`);
 for(const s of fp.columnScreens){assert.ok(plan.columns.some(c=>c.x===s.x&&c.z===s.z),'on a column');assert.ok(trackDist([s.x,s.z])>=ENVELOPE+F.screenWidth/2);}
 assert.ok(fp.kiosks.length>=8,`${fp.kiosks.length} kiosks`);assert.ok(new Set(fp.kiosks.map(k=>k.ref)).size===fp.kiosks.length,'one a platform');
 for(const k of fp.kiosks){
  const d:Pt=[Math.sin(k.rotY),Math.cos(k.rotY)],n:Pt=[d[1],-d[0]];
  for(const [u,v]of [[-1,-1],[1,-1],[1,1],[-1,1]]){const c:Pt=[k.x+d[0]*u*k.length/2+n[0]*v*F.kioskDepth/2,k.z+d[1]*u*k.length/2+n[1]*v*F.kioskDepth/2];assert.ok(onPlatform(c),`kiosk corner ${c}`);assert.ok(trackDist(c)>=ENVELOPE,`kiosk corner ${c} in the envelope`);}
  for(const c of plan.columns)assert.ok(Math.hypot(c.x-k.x,c.z-k.z)>F.kioskLength/2,`a column in the kiosk on ${k.ref}`);
  for(const o of plan.offices.filter(o=>o.ref===k.ref))assert.ok(Math.hypot(o.x-k.x,o.z-k.z)>=F.kioskGap-2,`${Math.hypot(o.x-k.x,o.z-k.z).toFixed(2)} m from the office`);
 }
 assert.ok(fp.gates.length>=10&&new Set(fp.gates.map(g=>g.ref)).size>=3,`${fp.gates.length} gates`);
 for(const g of fp.gates){assert.ok(onPlatform([g.x,g.z]));assert.ok(trackDist([g.x,g.z])>=ENVELOPE+F.gateWidth/2,`gate at ${g.x},${g.z}`);}
 assert.ok(fp.benches.length>=10,`${fp.benches.length} more benches`);
 for(const b of fp.benches){
  const p:Pt=[b.x,b.z];assert.ok(onPlatform(p)&&trackDist(p)>=ENVELOPE+S.benchLength/2,`bench at ${p}`);
  for(const q of [...plan.benches,...fp.benches])if(q!==b)assert.ok(Math.hypot(q.x-b.x,q.z-b.z)>=S.benchLength,'benches do not overlap');
  for(const k of fp.kiosks)assert.ok(Math.hypot(k.x-b.x,k.z-b.z)>F.kioskLength/2+S.benchLength/2,'bench in a kiosk');
 }
 for(const [a,b]of fp.railings)for(const p of [a,b])assert.ok(onPlatform(p)&&trackDist(p)>=ENVELOPE,`railing end ${p}`);
 const {overhead,fittings}=waverleyFurnitureBatches(fp);
 // Every pendant hangs under its tray, over the platform's 4 m.
 for(let i=1;i<overhead.positions.length;i+=3)assert.ok(overhead.positions[i]>WAVERLEY_LEVELS.platform+F.globeBottom-1e-6&&overhead.positions[i]<S.platformGirderTop-S.platformGirderDepth+1e-6);
 assert.ok(fittings.triangles>1000);
});

test('S4: the station draws the clusters in place of the single cones, at no extra draw, the night heads unchanged',()=>{
 const flat={rangeUnder:()=>({min:WAVERLEY_LEVELS.ground,max:WAVERLEY_LEVELS.ground,mean:WAVERLEY_LEVELS.ground})},s=buildWaverleyStation(data,flat);
 try{
  const road=waverleyW55Lamps(plan.outline);assert.equal(road.length,4);
  // re-pinned wave 55 (deliberately): the night heads are the platforms' and the open slot's four road lamps
  assert.equal(s.roof.userData.platformLampHeads.length,(plan.lamps.length+road.length)*3);assert.equal(s.stats.drawCalls,43); // re-pinned wave 36 kiosks: 42 -> 43, the bench legs' own draw after the lamps' pool decals (WAVERLEY_W36_LEGS; the wave's +1 a worker). Re-pinned wave 34 hall: 41 -> 42, the kiosks' and offices' painted fronts' own draw (waverley-w34-fronts.ts; the wave's +1 a worker). Re-pinned wave 26 platforms: 40 -> 41, the pedestals' own draw under their relief map (waverley-station-structure.ts WAVERLEY_W26_PEDESTAL; the brief's +1). Re-pinned wave 24 platforms pass 2: 39 -> 40, the cess band's multiply over the trackbed in its own blended material (waverley-station-structure.ts waverleyCessMaterial; w24 p1 cmp score section 3 item 2: an opaque band hid the sleepers; the brief's +1); re-pinned wave 23 footbridge: 38 -> 39, the lift cases' glass in its own night-lit material (waverley-footbridges.ts caseGlassMaterial; station baseline d752f33c s2: the lift glass unlit at night; the brief's +1); re-pinned wave 14 block pass 2: 37 -> 38, the concourse units' carving on its own map (waverley-station-block.ts concourseCarvingTexture, the brief's +1); re-pinned wave 13 hall: 36 -> 37, the concourse units' balustrade on its own painted map (waverley-station-block.ts concourseBalustradeTexture, the brief's +1); re-pinned wave 8 hall p5: 35 -> 36, the guidance strip and west canopy soffits in one mapped draw (waverley-station.ts WAVERLEY_W8_GUIDE_MESH, the brief's +1); re-pinned wave 7 roof fix: 34 -> 35, the pale gable cladding on its own map (defect 2); re-pinned wave 7 roof: 33 -> 34, the gable-edge masonry wall's own arcade-mapped draw (waverley-roof.ts gableWallBatches; lead ruling 2026-11-29 05:52). Re-pinned wave 6 hall: 32 -> 33, the booking hall eye's own brighter glass (waverley-booking-hall.ts eye batch, scorer W6 hall p1: the eye no brighter than the dome). Re-pinned wave 6 fit-out: 31 -> 32, the cable trays' undersides in their own mapped draw (waverley-furniture.ts trayMaterial; station baseline f3cf4cb2: no trays seen, and the pale strip read as a white roof member). Re-pinned wave 6: 29 -> 31, the structure worker's instanced capitals and textured roof cladding (waverley-station.ts). Re-pinned wave 5: 28 -> 29, the footbridge soffit's own night-lit material (waverley-footbridges.ts soffitMaterial; fit-out p1 score: a near-black soffit at night). Re-pinned wave 4: 26 -> 28, the signal cages' cut-out material and the overhead line's LineSegments (waverley-furniture.ts). main's 22 station draws (S5 hall, S6 footbridges, roof rails) + the globes + the wave-3 footbridge balustrade's own material + (wave 3) the boards' faces + the S5 shopfront pools (wave 3); the clusters themselves add none
  // No vertex at the old cones' rim (4.1 m over the deck): the clusters' globes start at 4.0 and their shades at 4.16.
  const iron=(s.roof.getObjectByName('waverley-roof-ironwork') as THREE.Mesh).geometry.getAttribute('position');let rim=0;
  for(let i=0;i<iron.count;i++)if(Math.abs(iron.getY(i)-(WAVERLEY_LEVELS.platform+WAVERLEY_STRUCTURE.lampRim))<1e-4&&!road.some(([x,z])=>Math.hypot(iron.getX(i)-x,iron.getZ(i)-z)<WAVERLEY_STRUCTURE.lampRadius+.01))rim++; // wave 55: the road lamps are shades
  assert.equal(rim,0,'no single cone shades left');
 }finally{s.dispose();}
});

test('S4 night: each cluster pools on the floor, dark between clusters, in the paving\'s own shader',()=>{
 const P=WAVERLEY_CLUSTER_POOL;
 for(const c of fp.clusters.slice(0,20))assert.ok(clusterPoolAt(fp.clusters,c.x,c.z)>.9);
 // Midway between neighbouring clusters along a platform (half a span, about 6 m): a dark floor between the pools.
 // Re-pinned wave 7 (station baseline 8965d8d0, S4 item 3: R-wv1-b2's long row of lamps per bay, so the pendants now hang the span's
 // length and their pools join along it): the dark floor is now beside the row, 4 m across the platform from it, not at the column.
 for(const [a,b]of plan.spans.slice(0,20)){const m:Pt=[(a[0]+b[0])/2,(a[1]+b[1])/2],l=fp.clusters.find(c=>Math.hypot(c.x-m[0],c.z-m[1])<.01)!;const len=Math.hypot(b[0]-a[0],b[1]-a[1]),q:Pt=[m[0]-(b[1]-a[1])/len*4,m[1]+(b[0]-a[0])/len*4];
  assert.ok(l&&clusterPoolAt(fp.clusters,q[0],q[1])<.1,`pool ${clusterPoolAt(fp.clusters,q[0],q[1]).toFixed(2)} 4 m across from the row`);}
 const m=new THREE.MeshLambertMaterial(),map=lightClusterPools(m,fp.clusters)!;
 try{
  assert.ok(map.image.width<=2048&&map.image.height<=2048,`${map.image.width}x${map.image.height}`);
  const shader={uniforms:{} as Record<string,unknown>,fragmentShader:'#include <common>\n#include <lights_fragment_end>',vertexShader:''};
  m.onBeforeCompile(shader as never,undefined as never);
  assert.match(shader.fragmentShader,/waverley-cluster-pools-begin/);assert.ok(shader.uniforms.uClusterPoolMap&&shader.uniforms.uClusterPoolNight);
  assert.match(m.customProgramCacheKey(),/waverley-cluster-pools/);assert.ok(P.gain<SHED_GAIN,'modest: under the King\'s Cross shed\'s pools');
 }finally{map.dispose();m.dispose();}
});

test('S3: the platform faces are coursed stone with the coper\'s shadow line, one face height to the tile',()=>{
 const T=WAVERLEY_STATION_TEXTURES.coursing;assert.ok(T.tile[1]>=WAVERLEY_LEVELS.platform-WAVERLEY_LEVELS.ground,'the face fits one tile, so the shadow line falls once, under the coper');
 assert.ok(T.px[0]<=2048&&T.px[1]<=2048);
});

test('S3 south wall (round 2): buff sandstone with pilasters and a cope, a paved grey terrace and apron, starting clear of the west view',()=>{
 const raw=createTerrain(json('waverley-terrain.json') as TerrainFile),ground=waverleyGround(data,raw),W=WAVERLEY_SOUTH_WALL;
 assert.ok(W.line[0][0]>=90,'the west end stays out of wv-roof-from-north-bridge (round 2: a block at its left edge)');
 const {wall,paving}=southWallBatches(ground,WAVERLEY_ROOF_CUTOUTS,tracks);
 // Face and parapet back (2 quads) and the cope (3 faces) a piece; the pilasters are in the map, one every 7.2 m tile (round 3: triangle cap).
 const pieces=paving.triangles/4;assert.ok(pieces>40,`${pieces} pieces`);assert.ok(wall.triangles>=pieces*(4+6)-8,`${wall.triangles} wall triangles`);
 assert.ok(wall.triangles<=pieces*12,'no pilaster geometry');assert.equal(WAVERLEY_STATION_TEXTURES.ashlar.tile[0],7.2);
 // The paving is dark grey, never the earth's brown; the apron stays off the track beds.
 assert.ok(SOUTH_WALL_PAVING.every(c=>Math.abs(c-SOUTH_WALL_PAVING[0])<.03&&c<.4));
 for(let i=0;i<paving.positions.length;i+=3){const p:Pt=[paving.positions[i],paving.positions[i+2]];if(paving.positions[i+1]<0)assert.ok(trackDist(p)>=W.trackClear-1e-6,`apron at ${p}`);}
 const flat={rangeUnder:()=>({min:WAVERLEY_LEVELS.ground,max:WAVERLEY_LEVELS.ground,mean:WAVERLEY_LEVELS.ground})},st=buildWaverleyStation(data,{...flat,heightAt:ground.heightAt});
 try{
  const m=(st.platforms.getObjectByName('waverley-south-wall') as THREE.Mesh).material as THREE.MeshLambertMaterial,h=m.color.getHex(),c={r:(h>>16)/255,g:(h>>8&255)/255,b:(h&255)/255};
  // sRGB: buff (about 179/170/152 before light), where round 2's wall was chocolate (38/29/16 lit).
  assert.ok(c.r>.6&&c.g>.55&&c.b>.5&&c.r-c.b<.15,`wall colour ${h.toString(16)} is buff, not brown`);
  assert.ok(st.platforms.getObjectByName('waverley-south-wall-paving'));
 }finally{st.dispose();}
});

test('S4 budget (round 3): the fit-out adds at most 6,500 triangles to the station over the structure it replaces',()=>{
 const E={clusters:[],trays:[],columnScreens:[],benches:[],kiosks:[],gates:[],railings:[]},b=waverleyFurnitureBatches({...E,...fp,benches:[]});
 const S=WAVERLEY_STRUCTURE,none={...plan,lamps:[],benches:[],signs:[],screens:[],columns:[],railings:[],offices:[],spans:[],gutters:[],purlins:[],outline:[],holes:[],cutouts:[],edgeGirders:[]};
 const cones=waverleyStructureBatches({...none,lamps:plan.lamps}).ironwork.triangles,benches=waverleyStructureBatches({...none,benches:fp.benches}).fittings.triangles;
 const added=b.overhead.triangles+b.globes.triangles+b.fittings.triangles+b.trays.triangles+benches-cones;
 // Re-pinned wave 4: 6,500 -> 11,500, inside the wave's +15,000 fit-out allocation (Arthur's 23:12 cap raise): the pendants became
 // eight-sided round bowls (26 triangles each, 13 before) and the benches doubled (every second qualifying span).
 // Re-pinned wave 5: 11,500 -> 14,000, the cable trays' side lips and hanger rods (fit-out p1 score: trays unseen; 13,054 MEASURED), inside
 // the wave-5 fit-out allocation of +15,000; the overhead line's supports are counted in their own test (waverley-fitout-w5.test.ts).
 // Re-pinned wave 6: 14,000 -> 20,000, the pendants as white opal globes (40 triangles each, 24 before: 360 pendants, +5,760; station
 // baseline f3cf4cb2, S4 item 1 carried two waves), inside the wave-6 fit-out allocation of +8,000; the trays now count from their own batch.
 // Re-pinned wave 7: 20,000 -> 21,000, rows of five pendants (600, 360 before; S4 item 3) each a 12-triangle traced globe and a
 // 12-triangle cap (S4 item 1), the trays' risers and second run (S4 item 2): inside the wave-7 fit-out allocation of +5,000.
 assert.ok(added<=21000,`${added} triangles added`);assert.ok(S.benchLength>0);
});

test('S4 wave 3: each pendant hangs on its own drop rod as an opal lantern, no hanger across the cluster, no pyramid',()=>{
 const F=WAVERLEY_FURNITURE,b=waverleyFurnitureBatches({...fp,trays:[],columnScreens:[],kiosks:[],gates:[],railings:[],hungScreens:[],signs:[]}),P=b.overhead.positions,G=b.globes.positions;
 const deck=WAVERLEY_LEVELS.platform,top=deck+F.globeBottom+2*F.globeRadius-.04+F.shadeHeight;
 for(const c of fp.clusters.slice(0,30))for(const [hx,hz]of c.heads){
  let atTray=0;for(let i=0;i<P.length;i+=3)if(Math.abs(P[i+1]-F.trayBottom)<1e-6&&Math.hypot(P[i]-hx,P[i+2]-hz)<.05)atTray++;
  assert.ok(atTray>=2,`pendant at ${hx.toFixed(1)},${hz.toFixed(1)}: ${atTray} rod corners at the tray`);
  // The lantern: never a pale shade wider than the lamp. Re-pinned wave 6 (station baseline f3cf4cb2, S4 item 1: R-wv1-b2's lamps are
  // white globes): the widest ring was the flat top of a bowl; it is now a globe's equator, under the top and inside the pendant's
  // clearance, its top drawn in to the rod and its foot rounded (waverley-fitout-w6.test.ts), so from below it is a round globe.
  // Re-pinned wave 7 (station baseline 8965d8d0, S4 item 1: faceted globes): the globe is a sphere traced in a box (waverley-fitout-w7
  // .test.ts), so the drawn sphere is checked, not the box's corners: `ball` inside the pendant's clearance, its top at the rod's foot and
  // its widest (the centre) more than 0.1 m under it; the box no higher than the sphere's top, its corners only a margin past the sphere.
  const Gb=WAVERLEY_GLOBE,cy=deck+F.globeBottom+Gb.equator;assert.ok(Gb.ball<=F.shadeRadius&&Gb.ball>=F.globeRadius&&top-cy>.1&&Math.abs(cy+Gb.ball-top)<1e-9);
  let maxR=0,yTop=-Infinity;for(let i=0;i<G.length;i+=3){const r=Math.hypot(G[i]-hx,G[i+2]-hz);if(r>.3)continue;maxR=Math.max(maxR,r);yTop=Math.max(yTop,G[i+1]);}
  assert.ok(maxR<=Gb.ball*Gb.proxy*Math.SQRT2+1e-9&&yTop<=top+Gb.ball*(Gb.proxy-1)+1e-9,`box ${maxR.toFixed(3)} m out, its top ${(yTop-top).toFixed(3)} m over the globe's`);
 }
 // The overhead part is only the rods (and, when asked, the trays): nothing there wider than a rod. Re-pinned wave 7 (S4 item 1, "a metal
 // cap", R-wv1-b2): except each globe's dark cap, narrower than the globe, between just under its top and just over it.
 const Gb=WAVERLEY_GLOBE,gTop=deck+F.globeBottom+Gb.equator+Gb.ball;assert.ok(Gb.capRim<Gb.ball);
 for(let i=0;i<P.length;i+=3){const r=Math.min(...fp.clusters.flatMap(c=>c.heads.map(h=>Math.hypot(P[i]-h[0],P[i+2]-h[1])))),cap=P[i+1]>=gTop-Gb.capDrop-1e-9&&P[i+1]<=gTop+Gb.capRise+1e-9;
  assert.ok(r<.05||(cap&&r<=Gb.capRim+1e-9),`overhead vertex ${r.toFixed(2)} m from any rod`);}
});

test('S4 wave 3: the bench nearest wv-footbridge-p11\'s eye (the nearest bench in any frozen view) stays',()=>{
 // wv-footbridge-p11 (tools/evidence.mjs): eye (73.5, 21.2) looking east; e99bccb0 drew a bench 4.6 m away, at (77.8, 19.6), in the
 // foreground (round-1 score: thinning the benches took it out).
 const eye:Pt=[73.5,21.2],near=[...plan.benches,...fp.benches].map(b=>({b,d:Math.hypot(b.x-eye[0],b.z-eye[1])})).sort((p,q)=>p.d-q.d)[0];
 assert.ok(near&&near.d<5,`nearest bench ${near?.d.toFixed(1)} m from the eye`);
});
test('S4 wave 3: every screen shows departures and every numbered sign its platform, faces on both sides from the board atlas',()=>{
 const {boards}=waverleyFurnitureBatches({...fp,clusters:[],trays:[],kiosks:[],gates:[],railings:[]});
 const numbered=plan.signs.filter(s=>parseInt(s.ref,10)>=1&&parseInt(s.ref,10)<=20);
 assert.ok(plan.screens.length>20&&numbered.length>20&&fp.columnScreens.length>=20,`${plan.screens.length} hung, ${fp.columnScreens.length} column screens, ${numbered.length} signs`);
 assert.equal(boards.triangles,2*2*(plan.screens.length+fp.columnScreens.length+numbered.length),'a quad on each face');
 const U=boards.uvs,P=boards.positions,board=boardAtlasUV();
 // Faces in order: column screens, hung screens, then signs (two each); each sign's face carries its own platform's number.
 const quad=(q:number)=>[0,1,2,3].map(k=>[U[(q*4+k)*2],U[(q*4+k)*2+1]]);
 const inRect=(uv:number[][],[u0,v0,u1,v1]:number[])=>uv.every(([u,v])=>u>=u0-1e-9&&u<=u1+1e-9&&v>=v0-1e-9&&v<=v1+1e-9);
 const C=2*fp.columnScreens.length;for(let q=0;q<C+2*plan.screens.length;q++)assert.ok(inRect(quad(q),board),'a screen shows the board');
 numbered.forEach((s,i)=>{for(const k of [0,1]){const q=C+2*plan.screens.length+2*i+k;assert.ok(inRect(quad(q),boardAtlasUV(parseInt(s.ref,10))),`sign on ${s.ref}`);
  const c=[0,1,2,3].map(j=>P[(q*4+j)*3+1]);assert.ok(Math.min(...c)>WAVERLEY_LEVELS.platform+WAVERLEY_STRUCTURE.signBottom-1e-6,'at the sign');}});
 const flat={rangeUnder:()=>({min:WAVERLEY_LEVELS.ground,max:WAVERLEY_LEVELS.ground,mean:WAVERLEY_LEVELS.ground})},st=buildWaverleyStation(data,flat);
 try{assert.ok(st.platforms.getObjectByName('waverley-departure-boards'));}finally{st.dispose();}
});
