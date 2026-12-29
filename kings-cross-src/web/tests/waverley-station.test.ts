import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import type {Pt} from '../../core/geo.ts';
import {unpackWaverleyScene} from '../../core/waverley-data.ts';
import dataFile from '../src/data/waverley-scene.json' with {type:'json'};
import {buildWaverleyStation,WAVERLEY_FOOTBRIDGE_FOOTPRINTS,WAVERLEY_ROOF_CUTOUTS,WAVERLEY_ROOF_EXTENSION,WAVERLEY_STATION_OMIT_IDS,WAVERLEY_STATION_ROOF_ID,waverleyRoofOutline,waverleyStationRoof} from '../src/waverley-station.ts';
import {waverleyCapital,waverleyFitClear,waverleyRailPieces,waverleyStationPlan,waverleyStructureBatches,WAVERLEY_W6_CAPITAL,WAVERLEY_W14_PEDESTAL,WAVERLEY_W6_FENCE,WAVERLEY_CAPITAL_GILT,WAVERLEY_EDGE_BANDS,WAVERLEY_STRUCTURE,WAVERLEY_W5_COLOURS,WAVERLEY_PAINT} from '../src/waverley-station-structure.ts';
import {WAVERLEY_STATION_TEXTURES} from '../src/waverley-station-textures.ts';
import {centralBlockBatches,WAVERLEY_BLOCK,WAVERLEY_BLOCK_HEIGHT,WAVERLEY_CENTRAL_BLOCK_ID,WAVERLEY_CONCOURSE_UNIT_IDS} from '../src/waverley-station-block.ts';
import {bookingHallWell} from '../src/waverley-booking-hall.ts';
import {ridgeRoofBatches,roofHeight,WAVERLEY_ROOF_BANDS,WAVERLEY_ROOF_PROFILE,WAVERLEY_ROOF_STRIP_LIFT} from '../src/waverley-roof.ts';
import {waverleyW36Depth} from '../src/waverley-w36-kiosks.ts';
import {WAVERLEY_W55_STEEL} from '../src/waverley-roof-w55.ts';
import {WAVERLEY_LEVELS} from '../src/waverley-mesh.ts';
import {WAVERLEY_FOOTBRIDGE,WAVERLEY_FOOTBRIDGE_DECKS} from '../src/waverley-footbridges.ts';
import {waverleyFurniturePlan} from '../src/waverley-furniture.ts';

const data=unpackWaverleyScene(dataFile as never),mapped=data.roofs.find(r=>r.id===WAVERLEY_STATION_ROOF_ID)!,roof=waverleyStationRoof(mapped)!,plan=waverleyStationPlan(data,roof,WAVERLEY_ROOF_CUTOUTS,WAVERLEY_FOOTBRIDGE_FOOTPRINTS),tracks=waverleyRailPieces(data);
const flat={rangeUnder:()=>({min:WAVERLEY_LEVELS.ground,max:WAVERLEY_LEVELS.ground,mean:WAVERLEY_LEVELS.ground})};
/** A train's half-width from the track centre line, metres: the KX figure for a platform face (furniture.ts FIGURES.trackProbe), ASSUMED. */
const ENVELOPE_HALF=1.7;
/** The top of a train and its overhead wires above the rail, metres. ASSUMED (a W6a vehicle is under 4 m; contact wire about 4.7 m). */
const ENVELOPE_TOP=4.8;
const segDist=(p:Pt,[a,b]:[Pt,Pt]):number=>{const dx=b[0]-a[0],dz=b[1]-a[1],l=dx*dx+dz*dz,t=l?Math.max(0,Math.min(1,((p[0]-a[0])*dx+(p[1]-a[1])*dz)/l)):0;return Math.hypot(p[0]-a[0]-t*dx,p[1]-a[1]-t*dz);};
const trackDist=(p:Pt):number=>Math.min(...tracks.map(s=>segDist(p,s)));
const inRing=(p:Pt,r:readonly Pt[]):boolean=>{let yes=false;for(let i=0,j=r.length-1;i<r.length;j=i++)if((r[i][1]>p[1])!==(r[j][1]>p[1])&&p[0]<(r[j][0]-r[i][0])*(p[1]-r[i][1])/(r[j][1]-r[i][1])+r[i][0])yes=!yes;return yes;};
const onPlatform=(p:Pt):boolean=>data.platforms.some(q=>inRing(p,q.path));
const onRing=(p:Pt,r:readonly Pt[],tol=.01):boolean=>r.some((a,i)=>segDist(p,[a,r[(i+1)%r.length]])<tol);
const meshOf=(g:THREE.Group,name:string):THREE.Mesh=>{const m=g.getObjectByName(name);assert.ok(m instanceof THREE.Mesh,`mesh ${name}`);return m;};

test('W1 columns stand on platforms, under the roof, at about the roof pitch, clear of every train',()=>{
 const S=WAVERLEY_STRUCTURE;
 assert.ok(plan.columns.length>=100,`${plan.columns.length} columns`);
 for(const c of plan.columns){
  const p:Pt=[c.x,c.z];
  assert.ok(onPlatform(p),`column at ${p} stands on a platform`);
  assert.ok(trackDist(p)>=ENVELOPE_HALF+S.capitalRadius,`column at ${p} is ${trackDist(p).toFixed(2)} m from a track`);
  assert.ok(inRing(p,roof.outer)&&!roof.holes.some(h=>inRing(p,h)),'under the roof, not in the central block');
 }
 // Platform girders join neighbouring columns: about one roof pitch apart, never a jump over a missing column.
 for(const [a,b]of plan.spans){const l=Math.hypot(b[0]-a[0],b[1]-a[1]);assert.ok(l>WAVERLEY_ROOF_PROFILE.pitch*.5&&l<=S.maxSpan,`span ${l.toFixed(1)} m`);}
});

test('W1 furniture keeps out of the train envelope and stays on its platform',()=>{
 const S=WAVERLEY_STRUCTURE;
 for(const [list,half]of [[plan.benches,S.benchLength/2],[plan.screens,S.screenWidth/2],[plan.signs,S.signSize/2],[plan.lamps,S.lampRadius]] as const)for(const s of list){
  const p:Pt=[s.x,s.z];assert.ok(onPlatform(p),`item at ${p} on a platform`);assert.ok(trackDist(p)>=ENVELOPE_HALF+half,`item at ${p} is ${trackDist(p).toFixed(2)} m from a track (needs ${ENVELOPE_HALF+half})`);
 }
 assert.ok(plan.benches.length>20&&plan.signs.length>20&&plan.screens.length>20&&plan.lamps.length>100);
});

test('W1 ironwork: under the glazing, above every train, and no chord coplanar with another',()=>{
 const {ironwork}=waverleyStructureBatches(plan),S=WAVERLEY_STRUCTURE,holes=plan.holes;
 // Above the girders there are only the valance on the hole's edge and the gable cladding on the outline or on a bridge's flank inside it,
 // exactly on those lines.
 const onScreenLine=(p:Pt):boolean=>holes.some(h=>onRing(p,h,1e-6))||onRing(p,plan.outline,1e-6)||plan.cutouts.some(c=>onRing(p,c as Pt[],1e-6)&&inRing(p,plan.outline));
 // Every edge of every face stays under the glass along its whole length, not only at its ends: sampled every 0.5 m and at each fold it crosses.
 const P=WAVERLEY_ROOF_PROFILE,half=P.pitch/2,pos=ironwork.positions,idx=ironwork.indices;let sampled=0;
 for(let i=0;i<idx.length;i+=3)for(let k=0;k<3;k++){
  const a=idx[i+k]*3,b=idx[i+(k+1)%3]*3,ax=pos[a],bx=pos[b],len=Math.hypot(bx-ax,pos[b+2]-pos[a+2]),ts=[...Array(Math.ceil(len/.5)+1).keys()].map(j=>Math.min(1,j*.5/(len||1)));
  if(Math.abs(bx-ax)>1e-9)for(let f=Math.ceil((Math.min(ax,bx)-P.phase)/half);P.phase+f*half<=Math.max(ax,bx);f++)ts.push((P.phase+f*half-ax)/(bx-ax));
  for(const t of ts){const x=ax+(bx-ax)*t,y=pos[a+1]+(pos[b+1]-pos[a+1])*t;sampled++;assert.ok(y<=roofHeight(x)+1e-6,`an ironwork edge at x ${x.toFixed(2)} is ${(y-roofHeight(x)).toFixed(3)} m through the glazing`);}
 }
 assert.ok(sampled>idx.length);
 // Everything but the rafters: above the girders only on the screen lines. The rafters alone are checked in the rafter test.
 const rest=waverleyStructureBatches({...plan,purlins:[]}).ironwork;let over=0;
 for(let i=0;i<rest.positions.length;i+=3){
  const x=rest.positions[i],y=rest.positions[i+1],z=rest.positions[i+2],p:Pt=[x,z];
  if(y>S.gutterGirderTop+1e-6)assert.ok(onScreenLine(p),`ironwork at ${p} rises above the girders off the hole, outline and bridge lines`);
  if(trackDist(p)<ENVELOPE_HALF){over++;assert.ok(y>=ENVELOPE_TOP,`ironwork over a track at ${p} is ${y.toFixed(2)} m up`);}
 }
 assert.ok(over>1000,'girders do span the tracks');
 assert.ok(S.gutterGirderTop<WAVERLEY_ROOF_PROFILE.gutter,'gutter girders stay under the gutter');
 const chords=[S.gutterGirderTop,S.gutterGirderTop-S.chordDepth,S.gutterGirderTop-S.gutterGirderDepth,S.gutterGirderTop-S.gutterGirderDepth+S.chordDepth];
 const other=[S.platformGirderTop,S.platformGirderTop-S.chordDepth,S.platformGirderTop-S.platformGirderDepth,S.platformGirderTop-S.platformGirderDepth+S.chordDepth];
 for(const a of chords)for(const b of other)assert.ok(Math.abs(a-b)>=.07-1e-9,`chord faces at ${a} and ${b} are too close`);
 // Three storeys (HES LB30270): the block's cornice stands over the ridges round the hole, so the hole needs no valance under the glazing.
 assert.ok(WAVERLEY_LEVELS.ground+WAVERLEY_BLOCK_HEIGHT>WAVERLEY_ROOF_PROFILE.gutter+WAVERLEY_ROOF_PROFILE.rise+.3,'the block rises past the roof round its hole');
});

test('W1 columns are fluted, with a leafy capital (R-wv1-b)',()=>{
 const S=WAVERLEY_STRUCTURE,c=plan.columns[0],{fittings}=waverleyStructureBatches({...plan,signs:[],screens:[],benches:[],railings:[],offices:[],columns:[c]});
 const rs:number[]=[];for(let i=0;i<fittings.positions.length;i+=3)rs.push(Math.hypot(fittings.positions[i]-c.x,fittings.positions[i+2]-c.z));
 const near=(r:number)=>rs.some(v=>Math.abs(v-r)<1e-6);
 assert.ok(near(S.shaftRadius)&&near(S.shaftRadius*S.fluteDepth)&&S.fluteDepth<=.9,'arrises and flute bottoms');
 assert.ok(near(S.capitalRadius+S.leafOut)&&S.leafOut>0,'leaves curl out past the bell');
});

test('W1 columns: pedestal, shaft and capital fill the platform-to-girder height',()=>{
 const S=WAVERLEY_STRUCTURE,{fittings}=waverleyStructureBatches({...plan,signs:[],screens:[],benches:[],railings:[],offices:[],columns:plan.columns.slice(0,1)});
 const ys=fittings.positions.filter((_,i)=>i%3===1);
 assert.ok(Math.abs(Math.min(...ys)-WAVERLEY_LEVELS.platform)<1e-6);
 assert.ok(Math.abs(Math.max(...ys)-(S.platformGirderTop-S.platformGirderDepth))<1e-6,'the abacus carries the platform girder');
});

test('W1 roof: the solid gutter and ridge strips are a fixed share of each pitch, just over the glazing',()=>{
 const outer:Pt[]=[[0,0],[36,0],[36,24],[0,24]],{solid}=ridgeRoofBatches(outer,[]);
 let area=0;
 for(let i=0;i<solid.indices.length;i+=3){const [a,b,c]=solid.indices.slice(i,i+3).map(n=>solid.positions.slice(n*3,n*3+3));area+=Math.abs((b[0]-a[0])*(c[2]-a[2])-(b[2]-a[2])*(c[0]-a[0]))/2;}
 const share=2*(WAVERLEY_ROOF_BANDS.gutter+WAVERLEY_ROOF_BANDS.ridge)/WAVERLEY_ROOF_PROFILE.pitch;
 assert.ok(Math.abs(area-36*24*share)<1e-6,`solid ${area} m2`);
 assert.ok(WAVERLEY_ROOF_STRIP_LIFT>=.02,'the strips stand clear of the glazing, never in its plane');
 for(let i=0;i<solid.positions.length;i+=3)assert.ok(Math.abs(solid.positions[i+1]-roofHeight(solid.positions[i])-WAVERLEY_ROOF_STRIP_LIFT)<1e-6);
});

test('W1 platform edge bands lie on their platforms, along track edges only',()=>{
 const {edges}=waverleyStructureBatches(plan);assert.ok(edges.triangles>200);
 for(let i=0;i<edges.indices.length;i+=3){
  const vs=edges.indices.slice(i,i+3).map(n=>edges.positions.slice(n*3,n*3+3)),c:Pt=[(vs[0][0]+vs[1][0]+vs[2][0])/3,(vs[0][2]+vs[1][2]+vs[2][2])/3];
  assert.ok(onPlatform(c),`edge band at ${c}`);assert.ok(vs.every(v=>Math.abs(v[1]-WAVERLEY_LEVELS.platform-WAVERLEY_STRUCTURE.stripLift)<1e-9));
 }
 assert.equal(WAVERLEY_EDGE_BANDS[1].to-WAVERLEY_EDGE_BANDS[1].from,.4,'the DfT 400 mm warning strip');
});

test('W1 draws the central block itself: the mapped block leaves the city loop and the replacement covers its footprint, but for the hall\'s well',async()=>{
 assert.deepEqual([...WAVERLEY_STATION_OMIT_IDS],[WAVERLEY_CENTRAL_BLOCK_ID,...WAVERLEY_CONCOURSE_UNIT_IDS]);
 const {buildWaverleyScene}=await import('../src/waverley-scene.ts');const scene=buildWaverleyScene({lighting:false});
 assert.ok(!scene.buildingIds.includes(WAVERLEY_CENTRAL_BLOCK_ID),'the generic block is not drawn');
 const block=data.buildings.find(b=>b.id===WAVERLEY_CENTRAL_BLOCK_ID)!,top=scene.parts.platforms.getObjectByName('waverley-central-block-top') as THREE.Mesh;
 assert.ok(top,'the replacement is drawn');scene.group.updateMatrixWorld(true);
 const xs=block.outer.map(p=>p[0]),zs=block.outer.map(p=>p[1]);let hits=0,inside=0;
 for(let x=Math.min(...xs);x<=Math.max(...xs);x+=3)for(let z=Math.min(...zs);z<=Math.max(...zs);z+=3){
  if(!inRing([x,z],block.outer)||inRing([x,z],bookingHallWell()))continue;inside++;
  const h=new THREE.Raycaster(new THREE.Vector3(x,50,z),new THREE.Vector3(0,-1,0)).intersectObject(top);
  // Re-pinned in wave 3 (S1 item 3): the roof is hipped slate round a lead deck, so it stands from its eaves (just over the walls) to
  // the ridges, no longer flat at the walls' height.
  const eaves=scene.terrain.rangeUnder(block.outer,4).min+WAVERLEY_BLOCK_HEIGHT;
  if(h.length&&h[0].point.y>=eaves&&h[0].point.y<=eaves+.03+WAVERLEY_BLOCK.roofRise+1e-6)hits++;
 }
 assert.ok(inside>100);assert.equal(hits,inside,'every point of the footprint is roofed by the block, between its eaves and its ridges');
 scene.dispose();
});

test('W1 central block: windows sit on the walls between plinth and cornice, never coplanar with them',()=>{
 const block=data.buildings.find(b=>b.id===WAVERLEY_CENTRAL_BLOCK_ID)!,{windows,stone}=centralBlockBatches(block,0);
 assert.ok(windows.triangles>=40&&stone.triangles>100);
 // The balustraded parapet stands on the cornice, above the roof round its hole (the block is three storeys, HES LB30270).
 const top=Math.max(...stone.positions.filter((_,i)=>i%3===1));
 assert.ok(Math.abs(top-(WAVERLEY_BLOCK_HEIGHT+.04+WAVERLEY_BLOCK.parapetHeight))<1e-6,`parapet top ${top}`);
 assert.ok(top>WAVERLEY_ROOF_PROFILE.gutter+WAVERLEY_ROOF_PROFILE.rise,'the parapet stands over the roof round the hole');
 assert.ok(WAVERLEY_BLOCK.pilasterDepth>=.3,'pilasters stand proud enough to cast a shadow (R-wv1-b3)');
 const ys=windows.positions.filter((_,i)=>i%3===1);assert.ok(Math.max(...ys)<=WAVERLEY_BLOCK_HEIGHT-WAVERLEY_BLOCK.cornice,'windows stop under the cornice');
 assert.ok(WAVERLEY_BLOCK.windowLift>0&&WAVERLEY_BLOCK.doorLift>WAVERLEY_BLOCK.plinthDepth,'a door stands clear of the plinth in front of it');
});

test('W1 station: every part is counted, and dispose frees the owned materials',()=>{
 const s=buildWaverleyStation(data,flat);let tris=0,draws=0;
 // wave 4: the overhead line is a LineSegments draw (no triangles), counted as waverley-scene.test.ts counts lines
 // wave 6: the capitals are instanced, counted once per instance as waverley-scene.test.ts counts them
 for(const g of [s.platforms,s.roof])g.traverse(o=>{if(o instanceof THREE.Mesh){tris+=o.geometry.index!.count/3*(o instanceof THREE.InstancedMesh?o.count:1);draws++;}else if(o instanceof THREE.LineSegments)draws++;});
 assert.equal(s.stats.triangles,tris);assert.equal(s.stats.drawCalls,draws);
 // The station's share of the Waverley scene cap (+400,000 over the 834,228 baseline since 2026-11-28 23:12, waverley-scene.test.ts),
 // allocated by wave (W3: 290,000; W4: 340,000).
 // Re-pinned in wave 7 (deliberately), one allocation per landed worker inside the unchanged +400,000 scene cap: main 8965d8d0's station
 // was 337,061; the structure worker's +5,000 (crossed braces, b2's guidance strip, WAVERLEY_W7_MEMBERS), the hall worker's share of its
 // +3,000 and the fit-out's +5,000 (rows of traced globes with caps, the trays' second runs and risers, 1.7 m footbridge panels): 350,000.
 // Re-pinned in wave 8 (deliberately, same form): main 8b85c035's station + the hall/platforms worker's +2,400 allocation (west-end
 // canopies, b2's ribbed guidance strip, moulded hall panels; brief wv-r8 brief-hall.md), inside the unchanged +400,000 scene cap.
 // Re-pinned in wave 9 (deliberately, same form): main 06b3b692's station (351,695) + the hall worker's +6,000 allocation (c2's putti,
 // fruit garland and ribbons; twelve-sided capped globes; rosettes; brief wv-r9 brief-hall.md), inside the unchanged +400,000 scene cap.
 // Re-pinned in wave 10 (deliberately, same form): main 9ae434f3's station + the hall worker's +6,000 allocation (c2's taller putti and
 // fruit clusters, brass globe galleries, bolder dentils and rosettes, the ornament round the dome; brief wv-r10 brief-hall.md), inside the
 // unchanged +400,000 scene cap.
 // Re-pinned in wave 10 again (deliberately, same form; both re-pins kept): + the roof worker's +8,000 allocation (a second, lower brace
 // layer under every slope, R-wv1-b3's two-level criss-cross; brief wv-r10 brief-roof.md), inside the unchanged +400,000 scene cap.
 // Re-pinned in wave 11 (deliberately, same form): + the wave-11 station allocations, hall +5,000 (contrapposto putti, modillions;
 // brief wv-r11 brief-hall.md), platforms +8,000 (longer west canopies, round deck globes; brief-platforms.md) and roof +6,000
 // (arcade relief; brief-roof.md), inside the unchanged +400,000 scene cap.
 assert.ok(s.stats.triangles<390700,`${s.stats.triangles} triangles`);
 // Re-pinned in wave 6 (deliberately, +2): the instanced capitals and the textured roof cladding are a draw each (was 6+24; the scene's
 // 150-draw cap in waverley-scene.test.ts is unchanged). Re-pinned again in wave 6 (deliberately, +1 each): the fit-out's cable trays (landed
 // at the old ceiling's limit) and the booking hall eye's own brighter glass (scorer W6 hall p1: the eye no brighter than the dome).
 // Re-pinned wave 7 roof (same form): 6+27 -> 6+28, the gable-edge masonry wall's own arcade-mapped draw (waverley-roof.ts gableWallBatches).
 // Re-pinned wave 7 roof fix (same form): 6+28 -> 6+29, the pale gable cladding's own map (p3 score, defect 2: the grey ribbed screens elsewhere).
 // Re-pinned wave 8 hall p5 (same form): 6+29 -> 6+30, the guidance strip's striped map and the west canopies' soffits, lit at night,
 // in one draw (the brief's +1 draw; the p1 strip as geometry in the edge batch cost +3,228 triangles).
 // Re-pinned wave 13 hall (same form): 6+30 -> 6+31, the concourse units' balustrade on its own painted map (the brief's +1 draw;
 // as geometry its balusters would cost about 2,800 triangles).
 // Re-pinned wave 14 block pass 2 (same form): 6+31 -> 6+32, the concourse units' carving on its own map (waverley-station-block.ts
 // concourseCarvingTexture; block p1 cmp score, "blocks S5" 1: no carving; the brief's +1 draw, and it cuts 632 triangles).
 // Re-pinned wave 23 footbridge (same form): 6+32 -> 6+33, the lift cases' glass in its own night-lit material (waverley-footbridges.ts
 // caseGlassMaterial; station baseline d752f33c s2: the lift glass in wv-footbridge-p11 unlit at night; the brief's +1 draw).
 assert.ok(s.stats.drawCalls<=6+37,`${s.stats.drawCalls} draws`);// re-pinned wave 36 kiosks: +1, the bench legs' own draw after the lamps' pool decals (WAVERLEY_W36_LEGS; the brief's +1).// re-pinned wave 34 hall: +1, the kiosks' and offices' painted fronts (waverley-w34-fronts.ts; the wave's +1 a worker). Re-pinned wave 24 platforms pass 2: +1, the cess band's own multiply draw (waverleyCessMaterial; the brief's +1)
 // re-pinned wave 26 platforms (deliberately): +1, the pedestals' own draw under their relief map (WAVERLEY_W26_PEDESTAL; the brief's +1)
 const m=(s.roof.getObjectByName('waverley-roof-ironwork') as THREE.Mesh).material as THREE.Material;let freed=0;m.addEventListener('dispose',()=>freed++);
 s.dispose();assert.equal(freed,1);
});

test('W1 roof stops at North Bridge and Waverley Bridge, keeps the published 34,000 m2 within 5%, and leaves the Waverley Steps to W2',async()=>{
 const {default:frontage}=await import('../src/data/waverley-frontage.json',{with:{type:'json'}});
 const s=buildWaverleyStation(data,flat),bridges=frontage.bridges.map(b=>b.ring as Pt[]);
 let area=0;
 for(const name of ['waverley-mapped-roofs','waverley-roof-underside','waverley-roof-strips','waverley-roof-ironwork','waverley-roof-runners']){
  const g=(s.roof.getObjectByName(name) as THREE.Mesh).geometry,pos=g.getAttribute('position'),idx=g.index!;
  for(let i=0;i<idx.count;i+=3){
   const v=[0,1,2].map(k=>[pos.getX(idx.getX(i+k)),pos.getY(idx.getX(i+k)),pos.getZ(idx.getX(i+k))]),c:Pt=[(v[0][0]+v[1][0]+v[2][0])/3,(v[0][2]+v[1][2]+v[2][2])/3];
   if(c[0]<-90||c[0]>320)continue;
   // Every corner, not just the centre: a face that straddles a bridge edge has a corner more than a centimetre inside it.
   for(const p of v){const q:Pt=[p[0],p[2]];assert.ok(!bridges.some(b=>inRing(q,b)&&b.every((a,j)=>segDist(q,[a,b[(j+1)%b.length]])>.01)),`${name} corner at ${q} lies inside a bridge outline`);}
   if(name==='waverley-mapped-roofs'&&inRing(c,roof.outer)&&v.every(p=>p[1]>=WAVERLEY_ROOF_PROFILE.gutter-1e-6))area+=Math.abs((v[1][0]-v[0][0])*(v[2][2]-v[0][2])-(v[1][2]-v[0][2])*(v[2][0]-v[0][0]))/2;
  }
 }
 assert.ok(Math.abs(area/34000-1)<=.05,`station roof ${area.toFixed(0)} m2 against Network Rail's 34,000`);
 for(const c of plan.columns)assert.ok(!bridges.some(b=>inRing([c.x,c.z],b)),'no column stands under a bridge deck');
 const steps=data.roofs.find(r=>r.id==='way/577519823')!,mid=steps.outer.reduce((a,p)=>[a[0]+p[0]/steps.outer.length,a[1]+p[1]/steps.outer.length],[0,0]);
 s.roof.updateMatrixWorld(true);
 assert.equal(new THREE.Raycaster(new THREE.Vector3(mid[0],60,mid[1]),new THREE.Vector3(0,-1,0)).intersectObject(s.roof.getObjectByName('waverley-mapped-roofs')!).length,0,'the steps slab is not drawn');
 s.dispose();
});

test('W1 roof runs out to Waverley Bridge on the south half: the extension is spliced into the real outline and closes the open strip',()=>{
 const E=WAVERLEY_ROOF_EXTENSION;assert.equal(waverleyRoofOutline(mapped.outer).length,mapped.outer.length+2,'two corners added');
 // wave 55 (deliberately; owner ruling 2026-12-29): the slot carried on east takes one corner out and adds three
 assert.equal(roof.outer.length,mapped.outer.length+4);
 assert.deepEqual(waverleyRoofOutline([[0,0],[10,0],[10,10]]),[[0,0],[10,0],[10,10]],'an outline without those corners is left alone');
 const wb=WAVERLEY_ROOF_CUTOUTS.find(h=>h.some(p=>p[0]<-90))!,face=roof.outer.find(p=>Math.abs(p[1]-E.faceZ)<1e-9&&p[0]<-70)!;
 assert.ok(face&&!inRing(face,wb)&&onRing(face,wb,E.faceGap+1e-6),`the new corner ${face} stands just off the bridge's east face`);
 // A point in the old strip of open track is under the roof now, and so is one in the mapped roof; the strip has columns.
 for(const p of [[-66,20],[-60,5],[-30,-40]] as Pt[])assert.ok(inRing(p,roof.outer),`${p} roofed`);
 assert.ok(!inRing([-66,20],mapped.outer),'that point was open in OSM');
 assert.ok(plan.columns.some(c=>!inRing([c.x,c.z],mapped.outer)),'columns carry the extension');
 assert.ok(plan.gutters.some(([x,z0,z1])=>x===-60&&z1>30),'a gutter girder runs under the extension');
});

test('W1 glazing: near-opaque silver cassettes from above, the translucent glazing from below, one shared buffer',()=>{
 const s=buildWaverleyStation(data,flat),top=meshOf(s.roof,'waverley-mapped-roofs'),under=meshOf(s.roof,'waverley-roof-underside');
 const tm=top.material as THREE.MeshLambertMaterial,um=under.material as THREE.MeshLambertMaterial;
 assert.equal(tm.side,THREE.FrontSide);assert.equal(um.side,THREE.BackSide);assert.equal(top.geometry,under.geometry);
 assert.ok(tm.opacity>=.9&&um.opacity<.85,`top ${tm.opacity}, underside ${um.opacity}`);
 const n=top.geometry.getAttribute('normal');for(let i=0;i<n.count;i+=97)assert.ok(n.getY(i)>.9,'the glazing faces up');
 const [u,v]=WAVERLEY_STATION_TEXTURES.cassettes.tile;assert.ok(Math.abs(u*v-1.2)<.3,`cassette ${u} x ${v} m against 28,000 panes on 34,000 m2`);
 s.dispose();
});

test('W1 rafters and the south edge girder: under the glazing, gutter to ridge on each slope, clear of every train',()=>{
 const S=WAVERLEY_STRUCTURE;assert.ok(plan.purlins.length>300,`${plan.purlins.length} rafter pairs`);assert.ok(plan.edgeGirders.length>100,`${plan.edgeGirders.length} m of south edge girder`);
 assert.ok(S.rafterDepth>=.3&&S.rafterGap>=.02,'rafters 0.3 m deep, clear of the glazing (R-wv1-b3)');
 // Every corner of every rafter, all of them drawn alone, lies in the band just under the glass: at least half the gap, at most the gap and
 // the depth measured vertically (plus the end corners' run past the fold), and every pair climbs gutter to ridge.
 const all=waverleyStructureBatches({...plan,gutters:[],spans:[],bridged:[],lamps:[],holes:[],outline:[],cutouts:[],edgeGirders:[]}).ironwork;
 const cos=Math.cos(Math.atan2(WAVERLEY_ROOF_PROFILE.rise,WAVERLEY_ROOF_PROFILE.pitch/2)),deepest=(S.rafterGap+S.rafterDepth)/cos+.06;
 for(let i=0;i<all.positions.length;i+=3){const below=roofHeight(all.positions[i])-all.positions[i+1];assert.ok(below>=S.rafterGap*.5&&below<=deepest,`rafter corner ${below.toFixed(3)} m under the glass`);}
 assert.equal(all.positions.length/3,plan.purlins.length*2*3*4,'every rafter pair is drawn: two bars, three faces of four corners');
 for(const [x0,x1]of plan.purlins){const xm=(x0+x1)/2;assert.ok(roofHeight(xm)-roofHeight(x0)>=WAVERLEY_ROOF_PROFILE.rise-.1,'each pair climbs from gutter to ridge');}
 for(const [x0,x1,z]of plan.purlins){
  assert.ok(Math.abs(x1-x0-(WAVERLEY_ROOF_PROFILE.pitch-S.chordWidth))<1e-9,'a rafter pair spans gutter girder to gutter girder');
  for(const x of [x0,x1])assert.ok(inRing([x,z],roof.outer)&&!plan.cutouts.some(c=>inRing([x,z],c)),'under the roof, not under a deck');
 }
 for(const [a,b]of plan.edgeGirders)for(const p of [a,b]){assert.ok(inRing(p,roof.outer),'inside the outline');assert.ok(!plan.cutouts.some(c=>inRing(p,c)),'not under a bridge');}
});

test('W1 railings stand on their platforms along edges with no track, and benches are slatted on end frames',()=>{
 const S=WAVERLEY_STRUCTURE;assert.ok(plan.railings.length>=5,`${plan.railings.length} railings`);
 for(const [a,b]of plan.railings)for(const p of [a,b,[(a[0]+b[0])/2,(a[1]+b[1])/2] as Pt]){assert.ok(onPlatform(p),`railing at ${p}`);assert.ok(trackDist(p)>=ENVELOPE_HALF,`railing at ${p} is ${trackDist(p).toFixed(2)} m from a track`);}
 const one={...plan,columns:[],signs:[],screens:[],railings:[],lamps:[],offices:[],benches:plan.benches.slice(0,1)},{fittings}=waverleyStructureBatches(one);
 // Four seat slats, three back slats, per end two legs, a seat rail and a back post: 15 boxes of 12 triangles.
 assert.equal(fittings.triangles,15*12);
 const seat=fittings.positions.filter((_,i)=>i%3===1).filter(y=>Math.abs(y-(WAVERLEY_LEVELS.platform+S.benchSeat+.0175))<1e-6).length;assert.ok(seat>0,'slats at seat height');
});

test('W1 split islands: a column may straddle the seam between two halves, clear of both halves\' tracks',()=>{
 const island=plan.columns.filter(c=>c.ref.includes('/'));assert.ok(island.length>=1,'at least one island column');
 for(const c of island)assert.ok(trackDist([c.x,c.z])>=ENVELOPE_HALF+WAVERLEY_STRUCTURE.capitalRadius);
});

test('W1 platform tactile strip: blister texture in metres, 0.4 m deep, on the platforms',()=>{
 const {tactile}=waverleyStructureBatches(plan);assert.ok(tactile.triangles>100);
 const uv=tactile.uvs!,vs=uv.filter((_,i)=>i%2===1);assert.ok(Math.min(...vs)===0&&Math.abs(Math.max(...vs)-.4)<1e-9,'v runs across the 0.4 m strip');
 for(let i=0;i<tactile.positions.length;i+=3)assert.ok(Math.abs(tactile.positions[i+1]-WAVERLEY_LEVELS.platform-WAVERLEY_STRUCTURE.stripLift)<1e-9);
 const [tu,tv]=WAVERLEY_STATION_TEXTURES.blister.tile;assert.ok(tu<=.4&&tv<=.4,'a texture tile is no bigger than the strip');
});

/** A made-up layout: platforms as rectangles x 0..40 m, tracks as straight lines, one big roof over all. */
const layout=(platforms:{ref:string;z0:number;z1:number}[],tracks:[number,number,number][])=>({
 platforms:platforms.map(({ref,z0,z1})=>({id:ref,ref,tags:{},path:[[0,z0],[40,z0],[40,z1],[0,z1]] as Pt[]})),
 rails:tracks.map(([z,x0,x1],i)=>({id:`r${i}`,tags:{railway:'rail'},path:[[x0,z],[x1,z]] as Pt[]})),
});
const bigRoof={outer:[[-20,-20],[60,-20],[60,30],[-20,30]] as Pt[],holes:[]};

test('W1 split islands, made up: a wide island takes a column on its seam, a narrow one none',()=>{
 const S=WAVERLEY_STRUCTURE,need=1.6+.1+S.pedestalRadius;// the KX safety line and slack, plus the pedestal
 for(const [half,expect]of [[2.3,true],[1.8,false]] as const){
  // Each 2.3 m half is too narrow for a column of its own beside its track; the 4.6 m island is not.
  const d=layout([{ref:'a',z0:0,z1:half},{ref:'b',z0:half,z1:2*half}],[[-1.7,-10,50],[2*half+1.7,-10,50]]);
  const cols=waverleyStationPlan(d,bigRoof).columns.filter(c=>c.ref==='a/b');
  assert.equal(cols.length>0,expect,`${2*half} m island: ${cols.length} seam columns`);
  for(const c of cols)assert.ok(Math.min(c.z,2*half-c.z)>=need-1e-9,`seam column ${c.z.toFixed(2)} m in`);
 }
});

test('W1 railings, made up: none where a track runs close past the end of an open edge',()=>{
 // The far side faces a track for only 12 of its 40 m, so it is an open edge; that track passes 1.2 m off it.
 const d=layout([{ref:'a',z0:0,z1:6}],[[-1.7,-10,50],[7.2,-10,12]]),plan=waverleyStationPlan(d,bigRoof);
 const near=(p:Pt):number=>Math.min(...d.rails.map(r=>segDist(p,r.path as [Pt,Pt])));
 for(const [a,b]of plan.railings)for(const p of [a,b])assert.ok(near(p)>=ENVELOPE_HALF,`railing end at ${p} is ${near(p).toFixed(2)} m from a track`);
});

test('W1 platform buildings: one a platform at most, on it, clear of trains, columns, benches and screens, under the lamps',()=>{
 const S=WAVERLEY_STRUCTURE;assert.ok(plan.offices.length>=5,`${plan.offices.length} platform buildings`);
 assert.ok(new Set(plan.offices.map(o=>o.ref)).size===plan.offices.length,'one a platform');
 for(const o of plan.offices){
  const ax=Math.cos(o.rotY),az=-Math.sin(o.rotY),ux=-az,uz=ax,at=(u:number,v:number):Pt=>[o.x+ux*u+ax*v,o.z+uz*u+az*v];
  const corners=[at(-o.length/2,-S.buildingDepth/2),at(o.length/2,-S.buildingDepth/2),at(o.length/2,S.buildingDepth/2),at(-o.length/2,S.buildingDepth/2)];
  for(const c of corners){assert.ok(onPlatform(c),`office corner ${c} on a platform`);assert.ok(trackDist(c)>=ENVELOPE_HALF,`office corner ${c} is ${trackDist(c).toFixed(2)} m from a track`);}
  // Local frame: u along the platform, v across it.
  const local=(p:Pt):[number,number]=>{const dx=p[0]-o.x,dz=p[1]-o.z;return [dx*ux+dz*uz,dx*ax+dz*az];};
  for(const c of plan.columns){const [u,v]=local([c.x,c.z]);assert.ok(Math.abs(u)>=o.length/2+S.pedestalRadius||Math.abs(v)>=S.buildingDepth/2+S.pedestalRadius,`a column stands in the office on ${o.ref}`);}
  for(const [list,half]of [[plan.benches,S.benchLength/2],[plan.screens,S.screenWidth/2]] as const)for(const b of list){const [u,v]=local([b.x,b.z]);assert.ok(Math.abs(u)>o.length/2+half||Math.abs(v)>S.buildingDepth/2+.5,`furniture in the office on ${o.ref}`);}
 }
 assert.ok(S.buildingHeight+.15<S.lampRim-S.lampShade,'the roof slab clears the lamp shades');
 // Railings stand in front of the offices that have room for them, one on each long side (R-wv1-b).
 const railed=plan.offices.filter(o=>plan.railings.filter(([a,b])=>{const m:Pt=[(a[0]+b[0])/2,(a[1]+b[1])/2];return Math.abs(Math.hypot(m[0]-o.x,m[1]-o.z)-(S.buildingDepth/2+S.officeRail))<.3;}).length===2);
 assert.ok(railed.length>=3,`${railed.length} offices with railings`);
 // Windows and a door on each long side: the office alone is more than its body, roof slab and nothing else.
 const {fittings}=waverleyStructureBatches({...plan,columns:[],signs:[],screens:[],railings:[],lamps:[],benches:[],offices:plan.offices.slice(0,1)});
 // Re-pinned wave 36 kiosks (deliberately, same bound): the body's long faces moved into the set-back fronts drawn by waverleyW36Depth
 // (its posts, panels, plinth and head), so the office is counted over both.
 const depth=waverleyW36Depth([],plan.offices.slice(0,1)).triangles;
 assert.ok(fittings.triangles+depth>=10+12+2*4*3,`${fittings.triangles}+${depth} office triangles`);
});

test('W1 coper nosing: a lip just proud of each track face, from the coper down 0.1 m',()=>{
 const S=WAVERLEY_STRUCTURE,{lip}=waverleyStructureBatches(plan);assert.ok(lip.triangles>200);
 const edges=plan.frames.flatMap(f=>f.edges.filter(e=>e.kind==='track'));
 for(let i=0;i<lip.positions.length;i+=3){
  const p:Pt=[lip.positions[i],lip.positions[i+2]],y=lip.positions[i+1];
  assert.ok(y>=WAVERLEY_LEVELS.platform-S.coperNose-1e-9&&y<=WAVERLEY_LEVELS.platform+S.stripLift+1e-9,`lip at ${y}`);
  assert.ok(edges.some(e=>segDist(p,[e.a,e.b])<=S.coperLip+1e-6),`lip vertex ${p} off every track edge`);
 }
 assert.ok(S.coperLip>0&&S.coperLip<=.05,'proud, but only just');
});

test('W1 roof S1/S2: the cassettes hide the slopes behind them, milky white glazing and white steel from below, rails on top',()=>{
 const s=buildWaverleyStation(data,flat),tm=meshOf(s.roof,'waverley-mapped-roofs').material as THREE.MeshLambertMaterial,um=meshOf(s.roof,'waverley-roof-underside').material as THREE.MeshLambertMaterial;
 // From North Bridge the camera is under the plane of every slope facing away: without depth from the cassettes in front, those slopes'
 // undersides (and the girders under them) were painted over the roof.
 assert.equal(tm.depthWrite,true,'the cassettes write depth');assert.ok(tm.polygonOffset&&tm.polygonOffsetFactor>0,'the strips and rails win over the glass');
 // Milky, not sky blue: the KX pane (linear 0.445, 0.63, 0.79) times the underside's colour and glow comes out neutral within 5%.
 const pane=[178,208,230].map(c=>new THREE.Color().setRGB(c/255,c/255,c/255,THREE.SRGBColorSpace).r);
 for(const c of [um.color,um.emissive]){const v=[c.r*pane[0],c.g*pane[1],c.b*pane[2]];assert.ok(Math.max(...v)/Math.min(...v)<1.05,`underside ${v.map(n=>n.toFixed(3))} is grey`);}
 const runners=meshOf(s.roof,'waverley-roof-runners').material as THREE.MeshLambertMaterial;assert.ok(runners.color.r>.8&&runners.color.b>.8,'white-painted rafters and purlins');
 assert.ok(runners.color.r>=runners.color.b&&runners.emissive.getHex()===0x2a2c2e,'warm white with the ironwork\'s glow, so the purlins do not read slate blue from below');
 const rails=meshOf(s.roof,'waverley-roof-rails');assert.ok(rails.geometry.index!.count/3>2000,'furrow rails and gable ribs are drawn (round 4: single plates, within the station budget)');
 s.dispose();
});

test('W1 roof round 3: from wv-waverley-bridge-east every purlin a pixel sees has glazing or roof cover in front of it, every rail stands on the glazing',async()=>{
 // Reworked in wave 3: the camera rose 3.23 m with Waverley Bridge's measured deck and now looks down on the roof, so the round-2 box
 // (x 40-260, y 180-370, looking up at the underside) sees sky. The whole frame is cast instead, each ray against the steel and the cover.
 const {default:cams}=await import('../../tools/tests/frozen-waverley-cameras.json',{with:{type:'json'}});
 const c=cams['wv-waverley-bridge-east'];
 const s=buildWaverleyStation(data,flat);s.roof.updateMatrixWorld(true);
 const cam=new THREE.PerspectiveCamera(c.fov,1280/800,.1,2000);cam.position.set(c.pos[0],c.pos[1],c.pos[2]);cam.lookAt(c.target[0],c.target[1],c.target[2]);cam.updateMatrixWorld();
 const under=meshOf(s.roof,'waverley-roof-underside'),over=meshOf(s.roof,'waverley-mapped-roofs'),cover=[over,under,meshOf(s.roof,'waverley-roof-strips')];
 const runners=meshOf(s.roof,'waverley-roof-runners'),rails=meshOf(s.roof,'waverley-roof-rails'),rc=new THREE.Raycaster();
 let roofSeen=0;
 for(let px=0;px<=1280;px+=10)for(let py=0;py<=800;py+=10){
  rc.setFromCamera(new THREE.Vector2(px/640-1,1-py/400),cam);
  const hit=rc.intersectObjects([runners,rails,...cover],false)[0];if(!hit)continue;roofSeen++;
  // A purlin hangs under the glazing: one seen first must be a grazing view through a seam between cover pieces, with the glazing's
  // underside straight above it within 3 m (round 3's probe). A purlin past the glazing's edge, or one above the glass, has none.
  if(hit.object===runners){
   assert.ok(new THREE.Raycaster(hit.point.clone().add(new THREE.Vector3(0,-.01,0)),new THREE.Vector3(0,1,0),0,3).intersectObject(under).length>0,`pixel (${px}, ${py}) sees a purlin at ${hit.point.toArray().map(n=>n.toFixed(2))} with no glazing over it`);continue;}
  if(hit.object!==rails)continue;
  // A rail stands on the glazing: probed from 3 m above, it may be 0.15 m off the glass (the gable ribs stand up to 0.07 m outside), no more.
  const covered=[[0,0],[.15,0],[-.15,0],[0,.15],[0,-.15]].some(([dx,dz])=>new THREE.Raycaster(hit.point.clone().add(new THREE.Vector3(dx,3,dz)),new THREE.Vector3(0,-1,0),0,6).intersectObject(over).length>0);
  assert.ok(covered,`pixel (${px}, ${py}) sees a rail at ${hit.point.toArray().map(n=>n.toFixed(2))} off the glazing`);
 }
 assert.ok(roofSeen>10,`${roofSeen} pixels see the roof`);
 s.dispose();
});

test('W3 roof columns, platform girders and pendants stand clear of every footbridge deck (R-wv1-d)',()=>{
 // Each deck as its centre line and half-width, straight from waverley-footbridges.ts. A column (out to its capital's leaves) must not reach
 // into a deck's footprint: the deck and its 1.6 m lattice (4.8-6.4 m) are under the column's 6.55 m head, so any overlap in plan is a clash.
 const S=WAVERLEY_STRUCTURE,F=WAVERLEY_FOOTBRIDGE,reach=S.capitalRadius+S.leafOut+S.curl;
 const decks=WAVERLEY_FOOTBRIDGE_DECKS.flatMap(d=>d.path.slice(1).map((b,i):{seg:[Pt,Pt];half:number;id:string}=>({seg:[d.path[i],b],half:d.width/2,id:d.id})));
 for(const c of plan.columns.filter(c=>!c.ghost))for(const d of decks){const g=segDist([c.x,c.z],d.seg);assert.ok(g>=d.half+reach,`column ${c.ref} at ${c.x.toFixed(1)},${c.z.toFixed(1)} is ${(g-d.half).toFixed(2)} m from ${d.id}'s deck edge`);}
 // A platform girder (and the tray and pendant cluster hung from it, 5.55 m and 4.0-4.5 m up, in the deck's lattice) never passes over a deck.
 for(const [a,b]of plan.spans)for(let k=0;k<=20;k++){const p:Pt=[a[0]+(b[0]-a[0])*k/20,a[1]+(b[1]-a[1])*k/20];for(const d of decks)assert.ok(segDist(p,d.seg)>=d.half,`span ${a.map(v=>v.toFixed(1))} -> ${b.map(v=>v.toFixed(1))} passes over ${d.id}`);}
 for(const l of plan.lamps)for(const d of decks)assert.ok(segDist([l.x,l.z],d.seg)>=d.half+F.spur/2,`pendants at ${l.x.toFixed(1)},${l.z.toFixed(1)} under ${d.id}`);
 // The main bridge does cross platforms under the roof: without the footprints some column would stand in it.
 const bare=waverleyStationPlan(data,roof,WAVERLEY_ROOF_CUTOUTS);
 assert.ok(bare.columns.some(c=>decks.some(d=>segDist([c.x,c.z],d.seg)<d.half+reach)),'the test sees the clash it guards');
});

test('W3 S2: secondary steel under the glazing in every bay, bunched capitals and banded pedestals (R-wv1-b, b3)',()=>{
 const S=WAVERLEY_STRUCTURE,{secondary}=waverleyStructureBatches(plan);
 // Ties (three faces) and king posts (four) on every second rafter pair: 14 triangles a truss; the purlins come on top.
 assert.ok(secondary.triangles>plan.purlins.length/S.trussEvery*14,`${secondary.triangles} secondary triangles for ${plan.purlins.length} rafter pairs`);
 for(let i=0;i<secondary.positions.length;i+=3){const x=secondary.positions[i],y=secondary.positions[i+1];
  assert.ok(y>=S.gutterGirderTop-S.tieDrop-S.tieDepth-1e-6&&y<roofHeight(x)-S.rafterGap,`secondary steel at ${y.toFixed(2)} m, between the ties and the glass`);
  assert.ok(y>WAVERLEY_LEVELS.platform+ENVELOPE_TOP,'above every train');}
 const c=plan.columns[0],{fittings}=waverleyStructureBatches({...plan,signs:[],screens:[],benches:[],railings:[],offices:[],columns:[c]});
 const rs:number[]=[];for(let i=0;i<fittings.positions.length;i+=3)rs.push(Math.hypot(fittings.positions[i]-c.x,fittings.positions[i+2]-c.z));
 const near=(r:number)=>rs.some(v=>Math.abs(v-r)<1e-6);
 assert.ok(near(S.pedestalRadius+S.plinthOut)&&near(S.pedestalRadius+S.bandOut)&&near(S.pedestalRadius+S.corniceOut),'plinth, gilt band and cornice');
 assert.ok(near(S.shaftRadius+S.lowLeafOut)&&near(S.capitalRadius+S.leafOut+S.curl),'a lower row of leaves and curled upper tips');
});

test('W3 the footbridge keep-out takes only what stands in a bridge: signs, screens, benches and lamps stay where they were (S4)',()=>{
 // The fit-out as the station lays it out (waverley-station.ts): on the bare plan, then cleared of the footbridges.
 const S=WAVERLEY_STRUCTURE,bare=waverleyStationPlan(data,roof,WAVERLEY_ROOF_CUTOUTS),fpBare=waverleyFurniturePlan(bare,tracks),fp=waverleyFitClear(fpBare,plan,WAVERLEY_FOOTBRIDGE_FOOTPRINTS);
 // "In a bridge": within S.bridgeClear plus the item's own reach of a footprint (WAVERLEY_FOOTBRIDGE_FOOTPRINTS, the station's).
 const segs=WAVERLEY_FOOTBRIDGE_FOOTPRINTS.flatMap(r=>r.map((a,i):[Pt,Pt]=>[a,r[(i+1)%r.length]]));
 const inBridge=(x:number,z:number,reach:number)=>WAVERLEY_FOOTBRIDGE_FOOTPRINTS.some(r=>inRing([x,z],r))||segs.some(s=>segDist([x,z],s)<S.bridgeClear+reach);
 const kept=(name:string,before:{x:number;z:number}[],after:{x:number;z:number}[],reach:number)=>{
  for(const b of before)if(!inBridge(b.x,b.z,reach))assert.ok(after.some(a=>Math.hypot(a.x-b.x,a.z-b.z)<.01),`${name} at ${b.x.toFixed(1)},${b.z.toFixed(1)} is gone though clear of every bridge`);
  assert.ok(after.length>=before.filter(b=>!inBridge(b.x,b.z,reach)).length,`${name}: ${after.length} of ${before.length}`);
 };
 kept('sign',bare.signs,plan.signs,S.capitalRadius);kept('screen',bare.screens,plan.screens,S.screenWidth/2);
 kept('bench',[...bare.benches,...fpBare.benches],[...plan.benches,...fp.benches],S.benchLength/2);
 kept('departure board',fpBare.columnScreens,fp.columnScreens,S.capitalRadius);
 kept('lamp',bare.lamps,plan.lamps,1.2);
 // Every cluster the station keeps has a tray over it; no tray piece reaches into a bridge.
 assert.deepEqual(fp.clusters.map(c=>[c.x,c.z]),plan.lamps.map(l=>[l.x,l.z]),'clusters are the station lamps');
 for(const c of fp.clusters)assert.ok(fp.trays.some(([a,b])=>segDist([c.x,c.z],[a,b])<.01),`a tray over the cluster at ${c.x.toFixed(1)},${c.z.toFixed(1)}`);
 for(const [a,b]of fp.trays)for(const p of [a,b])assert.ok(!inBridge(p[0],p[1],-1e-6),'trays stop short of the bridges');
 assert.ok(plan.columns.some(c=>c.ghost)&&plan.columns.length===bare.columns.length,'displaced columns keep their place in the run');
 // The girder runs on over the bridge, above its lattice.
 assert.ok(plan.bridged.length>0&&S.platformGirderTop-S.platformGirderDepth>WAVERLEY_FOOTBRIDGE.soffit+WAVERLEY_FOOTBRIDGE.girder);
});

test('wave 3: opening the south ramp slot takes only the columns in it; every sign, screen, departure board, bench and lamp elsewhere stays put',()=>{
 // The keep-out test above compares two plans under one roof outline, so a change to the outline itself (the ramp slot) was invisible to it.
 const slot=roof.rampSlot!;assert.ok(slot,'the extension leaves the slot open');
 const closed={...roof,outer:roof.outer.map(p=>p===slot[1]||(p[0]===slot[1][0]&&p[1]===slot[1][1])?slot[2]:p),rampSlot:null};
 const S=WAVERLEY_STRUCTURE,lay=(r:typeof roof)=>{const p=waverleyStationPlan(data,r,WAVERLEY_ROOF_CUTOUTS,WAVERLEY_FOOTBRIDGE_FOOTPRINTS);
  return {plan:p,fit:waverleyFitClear(waverleyFurniturePlan(waverleyStationPlan(data,r,WAVERLEY_ROOF_CUTOUTS),tracks),p,WAVERLEY_FOOTBRIDGE_FOOTPRINTS)};};
 const before=lay(closed),after=lay(roof),segs=slot.map((a,i):[Pt,Pt]=>[a,slot[(i+1)%slot.length]]);
 const inSlot=(x:number,z:number,reach:number)=>inRing([x,z],slot)||segs.some(s=>segDist([x,z],s)<reach+1);
 const kept=(name:string,b:{x:number;z:number}[],a:{x:number;z:number}[],reach:number)=>{for(const o of b)if(!inSlot(o.x,o.z,reach))
  assert.ok(a.some(q=>Math.hypot(q.x-o.x,q.z-o.z)<.01),`${name} at ${o.x.toFixed(1)},${o.z.toFixed(1)} is gone though clear of the slot`);};
 assert.ok(before.plan.columns.length>after.plan.columns.length,'columns in the slot go');
 kept('column',before.plan.columns,after.plan.columns,S.capitalRadius);kept('sign',before.plan.signs,after.plan.signs,S.capitalRadius);
 kept('screen',before.plan.screens,after.plan.screens,S.screenWidth/2);kept('lamp',before.plan.lamps,after.plan.lamps,1.2);
 kept('bench',[...before.plan.benches,...before.fit.benches],[...after.plan.benches,...after.fit.benches],S.benchLength/2);
 kept('departure board',before.fit.columnScreens,after.fit.columnScreens,S.capitalRadius);
 kept('kiosk',before.fit.kiosks,after.fit.kiosks,2);kept('gate',before.fit.gates,after.fit.gates,1);
});

test('W4 S2: every rafter pair trussed with gusset plates, a lower purlin line and a longitudinal tie; Waverley builds the detail (R-wv1-b3)',()=>{
 const S=WAVERLEY_STRUCTURE,plain=waverleyStructureBatches(plan).secondary,{secondary}=waverleyStructureBatches(plan,{detail:true});
 // A tie (three faces), a king post (four) and three gusset plates (two faces of one triangle) on every rafter pair: 20 triangles a truss.
 assert.ok(secondary.triangles>=plan.purlins.length*20,`${secondary.triangles} secondary triangles for ${plan.purlins.length} rafter pairs`);
 assert.ok(secondary.triangles>plain.triangles*1.8,'about twice the wave-3 secondary steel');
 const xs=new Set<number>();
 for(let i=0;i<secondary.positions.length;i+=3){const x=secondary.positions[i],y=secondary.positions[i+1];
  assert.ok(y>=S.gutterGirderTop-S.tieDrop-S.tieDepth-1e-6&&y<roofHeight(x)-S.rafterGap,`secondary steel at ${y.toFixed(2)} m, between the ties and the glass`);
  assert.ok(y>WAVERLEY_LEVELS.platform+ENVELOPE_TOP,'above every train');xs.add(Math.round(x*100));}
 // The lower purlin line: a purlin plateLow up each slope from the gutter (its faces 0.06 m either side).
 const [x0]=plan.purlins[0],low=x0+(WAVERLEY_ROOF_PROFILE.pitch-S.chordWidth)*S.plateLow;
 assert.ok(xs.has(Math.round((low-S.purlinWidth/2)*100))&&xs.has(Math.round((low+S.purlinWidth/2)*100)),'a purlin low on the slope');
 const s=buildWaverleyStation(data,flat),iron=meshOf(s.roof,'waverley-roof-ironwork').geometry.getAttribute('position');
 let low2=0;for(let i=0;i<iron.count;i++)if(Math.abs(iron.getX(i)-(low-S.purlinWidth/2))<1e-3)low2++;assert.ok(low2>=12,`the station draws the lower purlin in that bay (${low2} corners: three faces of four)`);
});

test('W4 S2: gilt lozenges on the green pedestals (R-wv1-b); W6: the gilt Corinthian head is the instanced capital, not in the fittings',()=>{
 // Re-pinned in wave 6 (deliberately): the wave-4 head (bell cone, blades, hexagon volutes, a box abacus) left the fittings for the
 // instanced waverleyCapital (the station baseline, two waves running: "faceted bronze cones, not gilt Corinthian"). Its checks (gilt,
 // volutes, a square abacus, inside the clearance reach) move to the wave-6 capital test below; the pedestal's stay here, same tolerances.
 // (no ramps: their wave-6 palisades are fittings too, and this counts one column's ornament)
 const S=WAVERLEY_STRUCTURE,c=plan.columns[0],one={...plan,signs:[],screens:[],benches:[],railings:[],offices:[],ramps:[],columns:[c],outline:waverleyRoofOutline(mapped.outer)}; // wave 55: the outline without the slot, whose own columns would count
 // Re-pinned wave 26 (deliberately; station baselines f3184577, S4 item 3): the detail pedestal moved to its own draw (`pedestals`, for
 // its relief map), so the pedestal's gilt and roundels are looked for in fittings + pedestals, and the ornament count over both; same tolerances.
 const built=waverleyStructureBatches(one,{detail:true}),capitalAt=built.capitalAt,plainTris=waverleyStructureBatches(one).fittings.triangles;
 const fittings={positions:[...built.fittings.positions,...built.pedestals.positions],colors:[...built.fittings.colors,...built.pedestals.colors],triangles:built.fittings.triangles+built.pedestals.triangles};
 const gilt=new THREE.Color(WAVERLEY_CAPITAL_GILT),rs:number[]=[];let giltV=0;
 for(let i=0;i<fittings.positions.length;i+=3){rs.push(Math.hypot(fittings.positions[i]-c.x,fittings.positions[i+2]-c.z));
  if(Math.abs(fittings.colors[i]-gilt.r)<1e-6&&Math.abs(fittings.colors[i+1]-gilt.g)<1e-6&&Math.abs(fittings.colors[i+2]-gilt.b)<1e-6)giltV++;}
 const near=(r:number)=>rs.some(v=>Math.abs(v-r)<1e-6);
 assert.ok(giltV>=32,`${giltV} bright gilt vertices on the pedestal`);
 // Re-pinned wave 14 (deliberately; station baseline 7f37b527, S4 item 3: "plain octagons with diamond decals"): the lozenges are
 // hexagon roundels on the turned pedestal's die (WAVERLEY_W14_PEDESTAL), proud of its faces by the same kind of margin.
 {const P=WAVERLEY_W14_PEDESTAL.profile,d=P.findIndex(p=>p[2]==='g'&&p[0]>.5)-1,[ya,ra]=P[d]!,[yb,rb]=P[d+1]!,rd=ra+(rb-ra)*(WAVERLEY_W14_PEDESTAL.at-ya)/(yb-ya);
  // a hexagon's side corners, at its half-diagonal either side of its centre on the face, proud of the die
  const B=WAVERLEY_W14_PEDESTAL,ap=rd*Math.cos(Math.PI/8)+B.proud;assert.ok(near(Math.hypot(ap,B.boss/2/Math.cos(Math.PI/6))),'roundels proud of the die faces');}
 assert.equal(capitalAt.length,1,'one capital instance on the column');
 assert.ok(fittings.triangles-plainTris<=70,`${fittings.triangles-plainTris} triangles of ornament a column`);
});

test('W6 S2: the instanced Corinthian capital: gilt in three shades, two rows of leaves, corner volutes under a hollowed square abacus, inside the clearance reach',()=>{
 const S=WAVERLEY_STRUCTURE,K=WAVERLEY_W6_CAPITAL,cap=waverleyCapital(),pos=cap.positions,col=cap.colors;
 const shades=new Set<string>();for(let i=0;i<col.length;i+=3)shades.add(col.slice(i,i+3).map(v=>v.toFixed(4)).join());
 for(const hex of Object.values(K.gilt)){const c=new THREE.Color(hex);assert.ok(shades.has([c.r,c.g,c.b].map(v=>v.toFixed(4)).join()),`gilt shade ${hex.toString(16)}`);}
 let reach=0,top=-Infinity,bottom=Infinity,abacusCorner=0;
 for(let i=0;i<pos.length;i+=3){const r=Math.hypot(pos[i],pos[i+2]);reach=Math.max(reach,r);top=Math.max(top,pos[i+1]);bottom=Math.min(bottom,pos[i+1]);
  if(Math.abs(pos[i+1]-(S.capitalHeight+S.abacus))<1e-9)abacusCorner=Math.max(abacusCorner,r);}
 // The wave-4 head's farthest point was its box abacus's corner (capitalRadius x 2.1 square), past its leaves' reach.
 assert.ok(reach<=Math.max(S.capitalRadius+S.leafOut+S.curl,S.capitalRadius*2.1/2*Math.SQRT2)+1e-9,`reach ${reach.toFixed(3)} m within the wave-4 head's`);
 assert.ok(Math.abs(top-(S.capitalHeight+S.abacus))<1e-9,'the abacus carries the platform girder');
 assert.ok(Math.abs(bottom+S.astragalHeight)<1e-9,'the astragal under the necking');
 assert.ok(Math.abs(abacusCorner-K.abacus.half*Math.SQRT2)<1e-9,'a square abacus, corner on the diagonal');
 // Volutes: the ribbons reach out along each diagonal under the abacus.
 const diag=[0,1,2,3].map(k=>{const a=(k+.5)*Math.PI/2;let best=0;for(let i=0;i<pos.length;i+=3){const r=Math.hypot(pos[i],pos[i+2]),d=Math.atan2(pos[i+2],pos[i]);
  if(Math.abs(Math.atan2(Math.sin(d-a),Math.cos(d-a)))<.2&&pos[i+1]<S.capitalHeight-1e-6)best=Math.max(best,r);}return best;});
 for(const r of diag)assert.ok(r>=K.volute.reach-K.volute.radius,`a volute out to ${r.toFixed(2)} m under each corner (past its scroll's centre)`);
 // Leaves: sixteen tips standing proud of the bell.
 let tips=0;for(let i=0;i<pos.length;i+=3)for(const L of [K.lowLeaf,K.highLeaf])if(Math.abs(pos[i+1]-L.tip)<1e-9&&Math.abs(Math.hypot(pos[i],pos[i+2])-L.out)<1e-9)tips++;
 assert.ok(tips>=16,`${tips} leaf-tip corners`);
 assert.ok(cap.triangles<=170,`${cap.triangles} triangles a capital (the wave-6 budget)`);
 // The station draws it instanced on every standing column, one draw.
 const st=buildWaverleyStation(data,flat),m=st.platforms.getObjectByName('waverley-capitals');
 assert.ok(m instanceof THREE.InstancedMesh,'an instanced mesh');assert.equal(m.count,plan.columns.filter(c=>!c.ghost).length+WAVERLEY_W55_STEEL.columns.length); // re-pinned wave 55: and the slot's five
 st.dispose();
});

test('W6 S3: ramp heads carry a green palisade with a gate (R-wv2-b); the paving is long narrow flags, the face weathered stone; the cladding is textured',()=>{
 const F=WAVERLEY_W6_FENCE,ramps=plan.ramps??[];assert.ok(ramps.length>=4);
 const plain=waverleyStructureBatches({...plan,signs:[],screens:[],benches:[],railings:[],offices:[],columns:[]},{detail:true}).fittings,none=waverleyStructureBatches({...plan,ramps:[],signs:[],screens:[],benches:[],railings:[],offices:[],columns:[]},{detail:true}).fittings;
 assert.ok(plain.triangles>none.triangles+ramps.length*40,'a palisade at the ramp heads');
 const green=new THREE.Color(0x2c5a3f);let tall=0;
 for(let i=0;i<plain.positions.length;i+=3)if(Math.abs(plain.positions[i+1]-(WAVERLEY_LEVELS.platform+F.height))<1e-6&&Math.abs(plain.colors[i]-green.r)<1e-6)tall++;
 assert.ok(tall>=ramps.length*20,`${tall} pale tops at the fence's height`);
 const T=WAVERLEY_STATION_TEXTURES;
 assert.ok(T.flags.tile[0]/4>=1.2-1e-9&&T.flags.tile[1]/12<=.4+1e-9,'flags 1.2 m along by 0.4 m across');
 assert.ok(T.coursing.tile[1]>=WAVERLEY_LEVELS.platform-WAVERLEY_LEVELS.ground,'the face fits one tile');
 const {cladding,ironwork}=waverleyStructureBatches(plan,{detail:true});
 assert.ok(cladding.triangles>100&&cladding.textured,'the gables and flanks in their own textured batch');
 assert.ok(ironwork.triangles<waverleyStructureBatches(plan).ironwork.triangles,'and out of the ironwork');
});

test('W4 S3: the platform wall stands back under a deep coper, closed at its ends (R-wv1-b)',()=>{
 const S=WAVERLEY_STRUCTURE,{faces}=waverleyStructureBatches(plan,{detail:true}),edges=plan.frames.flatMap(f=>f.edges.filter(e=>e.kind==='track'));
 let soffit=0,set=0;
 for(let i=0;i<faces.positions.length;i+=3){const p:Pt=[faces.positions[i],faces.positions[i+2]],y=faces.positions[i+1];
  assert.ok(y<=WAVERLEY_LEVELS.platform+1e-9,'no face above the deck');
  if(Math.abs(y-(WAVERLEY_LEVELS.platform-S.coperNose))<1e-9)soffit++;
  if(edges.some(e=>Math.abs(segDist(p,[e.a,e.b])-S.faceSet)<1e-6))set++;}
 assert.ok(soffit>edges.length*4&&set>edges.length*4,`${soffit} soffit and ${set} set-back vertices for ${edges.length} track edges`);
 assert.ok(S.faceSet+S.coperLip>=.15,'the coper overhangs the wall by at least 0.15 m');
 const s=buildWaverleyStation(data,flat),fp=meshOf(s.platforms,'waverley-platform-faces').geometry.getAttribute('position');
 let low=0;for(let i=0;i<fp.count;i++)if(Math.abs(fp.getY(i)-(WAVERLEY_LEVELS.platform-S.coperNose))<1e-6)low++;assert.ok(low>edges.length*4,'the station draws the set-back wall');
});

test('W5 S2: an infill rafter between every two neighbouring pairs, purlins about a metre apart up each slope, braces in each slope, no dark gutter trough (R-wv1-b3)',()=>{
 const S=WAVERLEY_STRUCTURE,P=WAVERLEY_ROOF_PROFILE,{secondary}=waverleyStructureBatches(plan,{detail:true}),pos=secondary.positions,col=secondary.colors;
 const key=(x:number,z:number)=>`${Math.round(x*1000)}:${Math.round(z*1000)}`,pairs=new Set(plan.purlins.map(([x0,,z])=>key(x0,z)));
 const infill=plan.purlins.filter(([x0,,z])=>pairs.has(key(x0,z+S.purlinSpacing)));assert.ok(infill.length>plan.purlins.length*.7,`${infill.length} infill rafters`);
 // An infill rafter's side faces stand infillWidth/2 either side of the halfway line, the whole way from gutter girder to gutter girder.
 const zs=new Map<number,number>();for(let i=0;i<pos.length;i+=3){const k=Math.round(pos[i+2]*1000);zs.set(k,(zs.get(k)??0)+1);}
 const [x0,,z]=infill[0],zi=z+S.purlinSpacing/2;
 assert.ok((zs.get(Math.round((zi-S.infillWidth/2)*1000))??0)>=8&&(zs.get(Math.round((zi+S.infillWidth/2)*1000))??0)>=8,'an infill rafter halfway between two pairs');
 // Purlins: plateLow up from each gutter and then at most 0.9 m apart up the slope to the ridge, on both slopes.
 const span=P.pitch-S.chordWidth,lines=new Set<number>();
 for(let i=0;i<pos.length;i+=3)if(Math.abs(pos[i+2]-z)>S.purlinSpacing)lines.add(Math.round((pos[i]-x0)*100));
 const centres=[...Array(20).keys()].map(k=>S.plateLow+k*S.purlinStep).filter(f=>f<.5-S.purlinStep/2);
 assert.ok(centres.length>=5&&S.purlinStep*span<=.9,`${centres.length} purlins a slope, ${(S.purlinStep*span).toFixed(2)} m apart`);
 for(const f of centres)for(const g of [f,1-f])assert.ok([-1,0,1].some(d=>lines.has(Math.round((span*g-S.purlinWidth/2)*100)+d)),`a purlin at ${g.toFixed(3)} of the bay`);
 // No trough (the wave-5 scorer: downward soffits read near-black under the glass): nothing in the secondary steel darker than the iron.
 // Re-pinned wave 16 (S2 item 4, the steel re-toned grey-white): the iron's paint is WAVERLEY_PAINT.iron, not the old literal 0xe8eae8; same tolerance.
 const iron=new THREE.Color(WAVERLEY_PAINT.iron);for(let i=0;i<col.length;i+=3)assert.ok(Math.abs(col[i]-iron.r)<1e-6&&Math.abs(col[i+2]-iron.b)<1e-6,'all white iron');
 // Braces: two diagonal flats (one quad each, facing down) a pair with a neighbour, so about four triangles each.
 const plainInfill=waverleyStructureBatches({...plan,purlins:[]},{detail:true}).secondary.triangles;
 assert.ok(secondary.triangles-plainInfill>=infill.length*(12+4)+plan.purlins.length*20,'infill rafters and braces on top of the trusses');
 // A brace runs diagonally in plan: its long corners differ by a whole rafter spacing in z and by most of a half-bay in x.
 const idx=secondary.indices;let braces=0;
 for(let i=0;i<idx.length;i+=3){const v=[0,1,2].map(k=>idx[i+k]*3),dz=Math.max(...v.map(a=>pos[a+2]))-Math.min(...v.map(a=>pos[a+2])),dx=Math.max(...v.map(a=>pos[a]))-Math.min(...v.map(a=>pos[a]));
  if(dz>S.purlinSpacing*.9&&dz<S.purlinSpacing*1.1&&dx>2&&dx<P.pitch/2)braces++;}
 assert.ok(braces>=infill.length*4,`${braces} diagonal brace triangles for ${infill.length} panels`);
});

test('W5 S3: ramps run down off the platform ends where the lines go on in the platform\'s flags with the coper carried down and the warning strip stopped at the head, never across a track, seams closed; the coper\'s nosing a dark band (R-wv1-b, R-wv2-b)',()=>{
 const S=WAVERLEY_STRUCTURE,ramps=plan.ramps??[];assert.ok(ramps.length>=10,`${ramps.length} end ramps`);
 const L=(WAVERLEY_LEVELS.platform-WAVERLEY_LEVELS.ground)*S.rampGrade;
 for(const [a,b,b2,a2]of ramps){
  const ends=plan.frames.flatMap(f=>f.edges).filter(e=>e.kind==='end');
  // Its top corners are end-edge corners: one edge's, or (an island drawn as two polygons) the outer corners of the two halves' edges.
  const corner=(p:Pt)=>ends.some(e=>[e.a,e.b].some(c=>Math.hypot(c[0]-p[0],c[1]-p[1])<1e-9));
  assert.ok(corner(a)&&corner(b),'starts on a platform end');
  for(const [p,q]of [[a,a2],[b,b2]])assert.ok(Math.hypot(q[0]-p[0],q[1]-p[1])>=L-1e-6,'no steeper than 1 in rampGrade');
  assert.ok(Math.hypot(b2[0]-a2[0],b2[1]-a2[1])>=S.rampMin-1e-9,'its foot at least rampMin wide');
  const floor=Math.min(trackDist(a),trackDist(b),S.rampTrack)-.03;
  for(let i=0;i<=6;i++)for(let j=0;j<=10;j++){const u=i/6,v=j/10,t:Pt=[a[0]+(b[0]-a[0])*u,a[1]+(b[1]-a[1])*u],f:Pt=[a2[0]+(b2[0]-a2[0])*u,a2[1]+(b2[1]-a2[1])*u],p:Pt=[t[0]+(f[0]-t[0])*v,t[1]+(f[1]-t[1])*v];
   assert.ok(trackDist(p)>=floor,`ramp at ${p.map(n=>n.toFixed(1))} is ${trackDist(p).toFixed(2)} m from a track`);
   if(v>0)assert.ok(!onPlatform(p),'off every platform');}
  // A running line goes on past its foot.
  assert.ok(trackDist([(a2[0]+b2[0])/2,(a2[1]+b2[1])/2])<=S.rampRails,'only where the lines carry on');
 }
 // Both the west (Mound) and east ends carry ramps.
 assert.ok(ramps.some(r=>r[0][0]<-150)&&ramps.some(r=>r[0][0]>300),'ramps at both ends of the station');
 const built=waverleyStructureBatches(plan,{detail:true}),{edges,faces,tactile}=built,plain=waverleyStructureBatches(plan);
 // The sloping tops in their own batch, drawn with the platform tops' flags: UVs are world metres, as fillSurface's.
 assert.equal(built.ramps.triangles,ramps.length*2,'one sloping top a ramp');
 for(let i=0,j=0;i<built.ramps.positions.length;i+=3,j+=2){assert.ok(Math.abs(built.ramps.uvs[j]-built.ramps.positions[i])<1e-9&&Math.abs(built.ramps.uvs[j+1]-built.ramps.positions[i+2])<1e-9,'world-metre UVs');}
 const deck=WAVERLEY_LEVELS.platform;
 for(let i=0;i<faces.positions.length;i+=3)assert.ok(faces.positions[i+1]<=deck+1e-9,'no face above the deck');
 // Coper and warning strip down every outer flank (none at a seam): each a quad of the edge strip and the tactile, lifted off the slope.
 assert.ok(edges.triangles-plain.edges.triangles>=ramps.length*4,`${edges.triangles-plain.edges.triangles} coper triangles on ${ramps.length} ramps`);
 // re-pinned wave 55 (the owner's ruling of 2026-12-29: the photo wins on the yellow ramp-edge strips): R-wv2-b's yellow stops at the ramp's
 // head, so where wave 5 asserted the strip down every flank to the ground, none leaves the deck.
 assert.ok(tactile.positions.length>0);for(let i=1;i<tactile.positions.length;i+=3)assert.ok(Math.abs(tactile.positions[i]!-(deck+S.stripLift))<1e-9,'no yellow on a ramp');
 // One piece per island end (the scorer: two half ramps left a seam, or a half with no ramp showed its end wall): no two ramps share a
 // top corner, and at least two ramps span both halves of an island (their top edge longer than either half's end edge).
 for(const r of ramps)for(const q of ramps)if(r!==q)for(const k of [0,1])for(const n of [0,1])assert.ok(Math.hypot(r[k][0]-q[n][0],r[k][1]-q[n][1])>.05,'no seam between two ramps');
 const endEdges=plan.frames.flatMap(f=>f.edges).filter(e=>e.kind==='end');
 assert.ok(ramps.filter(([a,b])=>endEdges.every(e=>!(Math.hypot(e.a[0]-a[0],e.a[1]-a[1])<1e-9&&Math.hypot(e.b[0]-b[0],e.b[1]-b[1])<1e-9)&&!(Math.hypot(e.a[0]-b[0],e.a[1]-b[1])<1e-9&&Math.hypot(e.b[0]-a[0],e.b[1]-a[1])<1e-9))).length>=2,'whole-island ramps');
 // The nosing: face and soffit darker than the coper's top, top kept pale.
 const {lip}=waverleyStructureBatches(plan,{detail:true}),nose=new THREE.Color(WAVERLEY_W5_COLOURS.nosing),cop=new THREE.Color(WAVERLEY_EDGE_BANDS[0].color);
 let dark=0,pale=0;for(let i=0;i<lip.colors.length;i+=3){if(Math.abs(lip.colors[i]-nose.r)<1e-6&&Math.abs(lip.colors[i+2]-nose.b)<1e-6)dark++;if(Math.abs(lip.colors[i]-cop.r)<1e-6&&Math.abs(lip.colors[i+2]-cop.b)<1e-6)pale++;}
 assert.ok(dark===pale*2&&pale>0,`${dark} dark nosing and ${pale} pale coper-top corners`);
 assert.ok(nose.r<cop.r*.25,'a distinctly darker edge (linear)');assert.ok(S.coperNose>=.15,'deep enough to read at platform eye');
});
