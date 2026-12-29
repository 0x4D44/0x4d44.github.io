import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import {readFileSync} from 'node:fs';
import {gzipSync} from 'node:zlib';
import {buildWaverleyFrontage,WAVERLEY_FRONTAGE_HEIGHTS,WAVERLEY_FRONTAGE_SOURCES,WAVERLEY_FRONTAGE_OMIT_IDS} from '../src/waverley-frontage.ts';
import {BALMORAL_LEVELS,BAY_BOW,DOME_CLEAR_RADIUS,EAST_END_EYE,towerFrame} from '../src/waverley-frontage-balmoral.ts';
import {BRIDGE_COLOURS,NORTH_ARCADE,NORTH_BRIDGE,NORTH_IRONWORK,NORTH_PARAPET,NORTH_PIER,WAVERLEY_BRIDGE,WAVERLEY_BRIDGE_COLUMN,WAVERLEY_BRIDGE_GARDEN,WAVERLEY_BRIDGE_SHADE,WAVERLEY_PARAPET_SKIN,bridgeFrame} from '../src/waverley-frontage-bridges.ts';
import {rgb} from '../src/materials.ts';
import {MALL_ROOF} from '../src/waverley-frontage-mall.ts';
import {STEPS_COLOURS,STEPS_CUTTING,WAVERLEY_STEPS} from '../src/waverley-frontage-steps.ts';
import {ccw,simplifyRing} from '../src/waverley-frontage-mesh.ts';
import {southBaysW43} from '../src/waverley-balmoral-w43.ts';
import {southEdgeW41} from '../src/waverley-hotel-w41.ts';
import {buildWaverleyScene,waverleyRailwayFootprint,waverleyRailwayIntrusions,waverleyTrackSegments} from '../src/waverley-scene.ts';
import {WAVERLEY_LEVELS} from '../src/waverley-mesh.ts';
import {WAVERLEY_ROOF_PROFILE,WAVERLEY_ROOF_STRIP_LIFT} from '../src/waverley-roof.ts';
import {unpackWaverleyScene} from '../../core/waverley-data.ts';
import data from '../src/data/waverley-frontage.json' with {type:'json'};
import extra from '../src/data/waverley-frontage-extra.json' with {type:'json'};
import sceneFile from '../src/data/waverley-scene.json' with {type:'json'};
type Pt=[number,number];
const ground={heightAt:(x:number,z:number)=>8+x*.002+z*.003,rangeUnder:()=>({min:8,max:8,mean:8})};
const ringOf=(p:number[][]):Pt[]=>p.map(q=>[q[0],q[1]]);
const inRing=(x:number,z:number,p:readonly Pt[])=>{let yes=false;for(let i=0,j=p.length-1;i<p.length;j=i++)if((p[i][1]>z)!==(p[j][1]>z)&&x<(p[j][0]-p[i][0])*(z-p[i][1])/(p[j][1]-p[i][1])+p[i][0])yes=!yes;return yes;};
const segDist=(x:number,z:number,a:Pt,b:Pt)=>{const dx=b[0]-a[0],dz=b[1]-a[1],t=Math.max(0,Math.min(1,((x-a[0])*dx+(z-a[1])*dz)/(dx*dx+dz*dz||1)));return Math.hypot(x-a[0]-t*dx,z-a[1]-t*dz);};
const edgeDist=(x:number,z:number,r:readonly Pt[])=>Math.min(...r.map((p,i)=>segDist(x,z,p,r[(i+1)%r.length])));
const positionsY=(m:THREE.Mesh,i:number)=>m.geometry.getAttribute('position').getY(i);
const positions=(m:THREE.Mesh)=>{const p=m.geometry.getAttribute('position'),out:THREE.Vector3[]=[];for(let i=0;i<p.count;i++)out.push(new THREE.Vector3(p.getX(i),p.getY(i),p.getZ(i)));return out;};
const scene=unpackWaverleyScene(sceneFile as never);
let real:ReturnType<typeof buildWaverleyScene>|undefined;
const realScene=()=>real??=buildWaverleyScene({lighting:false});
const frontageOf=()=>realScene().parts.buildings.getObjectByName('waverley-frontage')!.userData.frontage;
test.after(()=>real?.dispose());

test('published tower, dial and bridge figures retain primary citations',()=>{
 assert.deepEqual(WAVERLEY_FRONTAGE_HEIGHTS,{balmoral:58,clockDiameter:3.2});
 const s=JSON.stringify(WAVERLEY_FRONTAGE_SOURCES);
 for(const re of [/historicenvironment.scot\/designation\/LB30315/,/smithofderby.com/,/LB30035/,/LB30270/,/6 arched iron girders/,/seven plate girder spans/])assert.match(s,re);
 assert.deepEqual(WAVERLEY_FRONTAGE_OMIT_IDS,['way/313744197','relation/15839904','relation/1113940'],'the tower, the hotel body and Princes Mall are drawn here, not by the city');
});
test('frontage keeps mapped bridge layers, finite bounded geometry and owned disposal',()=>{
 assert.deepEqual(data.bridges.map(b=>[b.id,b.layer]),[['way/380552925',2],['way/377738788',1]]);
 const built=buildWaverleyFrontage(ground);assert.equal(built.stats.drawCalls,9); // wave 7 re-pin: +1, the gardens' tree crowns at Waverley Bridge's north-west corner (one instanced draw, the leaf program); wave 3: +1, the steps' mall wall on its own night-lit material (wave 6: this flat test ground sits the deck on the ground, so no shade under Waverley Bridge is drawn; the real scene's count is pinned below)
 assert.ok(built.stats.triangles<240000);
 assert.deepEqual(built.omitBuildingIds,WAVERLEY_FRONTAGE_OMIT_IDS);
 let count=0,disposed=0;
 built.group.traverse((obj:THREE.Object3D)=>{if(obj instanceof THREE.Mesh){count++;const p=obj.geometry.getAttribute('position');for(let i=0;i<p.count;i++)for(const v of [p.getX(i),p.getY(i),p.getZ(i)])assert.ok(Number.isFinite(v));obj.geometry.addEventListener('dispose',()=>disposed++);}});
 assert.equal(count,built.stats.drawCalls);built.dispose();built.dispose();assert.equal(disposed,count);assert.equal(built.group.children.length,0);
});
test('the Balmoral spire reaches its published total height above its source seat',()=>{
 const built=buildWaverleyFrontage(ground);
 try {
  const spire=built.group.getObjectByName('waverley-balmoral-spire-and-hands') as THREE.Mesh;
  const north=[...data.balmoral.ring].sort((a,b)=>a[1]-b[1])[0];
  const sourcedBase=ground.heightAt(north[0],north[1]);spire.geometry.computeBoundingBox();
  assert.ok(Math.abs(spire.geometry.boundingBox!.max.y-sourcedBase-58)<1e-4,'actual geometry reaches the published 58m above its source seat');
  // nothing of the hotel stands higher than its published tower
  for(const m of built.group.children as THREE.Mesh[])if(m.name.startsWith('waverley-balmoral')){m.geometry.computeBoundingBox();assert.ok(m.geometry.boundingBox!.max.y<=sourcedBase+58+1e-4,m.name);}
 } finally {built.dispose();}
});
test('four 3.2 m dials, one on each face of the mapped tower, centred and proud of the face',()=>{
 const built=buildWaverleyFrontage(ground);
 try {
  const {centre,along,back,half}=towerFrame(ringOf(data.balmoral.ring)),dials=built.group.userData.clockDials as {centre:number[];normal:number[];radius:number}[];
  assert.equal(dials.length,4);
  assert.ok(Math.abs(2*half[0]-11.2)<.2&&Math.abs(2*half[1]-12.8)<.2,`tower ${2*half[0]} x ${2*half[1]} m, the OSM outline`);
  const faces=new Set<string>();
  for(const d of dials){
   assert.equal(d.radius*2,3.2);
   const v=[d.centre[0]-centre[0],d.centre[2]-centre[1]],a=v[0]*along[0]+v[1]*along[2],b=v[0]*back[0]+v[1]*back[2];
   const onAlong=Math.abs(Math.abs(a)-half[0]-.06)<1e-6&&Math.abs(b)<1e-6,onBack=Math.abs(Math.abs(b)-half[1]-.06)<1e-6&&Math.abs(a)<1e-6;
   assert.ok(onAlong||onBack,'a dial sits 6 cm proud of the centre of a face');faces.add(`${Math.sign(Math.round(a))},${Math.sign(Math.round(b))}`);
  }
  assert.equal(faces.size,4);
 } finally {built.dispose();}
});
test('the hotel stands on its unchanged OSM outline, walls to the main cornice, and the tower shaft never shares the body wall plane',()=>{
 const built=buildWaverleyFrontage(ground);
 try {
  const P=built.group.userData.frontage.P,body=ringOf(extra.balmoralBody.ring);
  const facade=positions(built.group.getObjectByName('waverley-balmoral-facade') as THREE.Mesh);
  // the walls' corners are OSM vertices; the only others are the projecting bays', at most 0.6 m off the outline and above the balcony.
  // Re-pinned (wave 4 pass 2, the lead's 2026-11-29 F1 ruling): each bay's oriel now carries the facade texture, 0.8 m proud of the bay
  // face (1.4 m off the outline) and from its corbelled base at P+12.6; so a bay is 24 such vertices, not 12
  // Re-pinned (wave 6, F1: bays on the North Bridge front, whose OSM wall steps 0.4-0.6 m every 4-5 m, stand on the roofline's simplified
  // edge, 0.6 m proud of the most forward stretch they cover, cheeks 1.2 m back into the wall): a vertex within such a stepped bay's
  // 3 m half-width (and its cheeks' and oriel's reach) may lie up to that wall step (1.2 m) further off the outline
  const stepped=(built.group.userData.frontage.hotel.bayGables as {x:number;z:number;stepped:boolean}[]).filter(b=>b.stepped);
  let bays=0;
  for(const v of facade){const vertex=body.some(p=>Math.abs(p[0]-v.x)<1e-3&&Math.abs(p[1]-v.z)<1e-3);
   const slack=stepped.some(b=>Math.hypot(v.x-b.x,v.z-b.z)<3+2.2)?1.2:0;
   if(!vertex){bays++;assert.ok(edgeDist(v.x,v.z,body)<=.6+.8+.05+slack&&v.y>=P+8.5-1e-3,`facade corner ${v.x.toFixed(2)},${v.z.toFixed(2)} off the outline is not a projecting bay's`);}
   assert.ok(v.y<=P+BALMORAL_LEVELS.cornice+1e-3);}
  // Re-pinned (wave 5, F1: a bay per ~9 m of street edge, so four, and canted oriels flat on the wall where one fits, 12 vertices each):
  // every off-outline vertex is still a bay's or an oriel's, and there are between two and five bays. Re-pinned (wave 6, F1: up to three
  // more on the North Bridge front, above): between two and eight
  // Re-pinned (wave 7, F1: the west face to the Mound carries canted bays, 1.2 m proud on splays, with no oriel: 12 vertices each, inside
  // the same 1.45 m reach): between two and eleven bays, the canted ones 12 vertices
  const hotel=built.group.userData.frontage.hotel,nb=hotel.bayGables.length,nc=(hotel.bayGables as {canted:boolean}[]).filter(b=>b.canted).length;
  // Re-pinned (wave 13, F1: the street bays are canted too, 1.4 m proud on splays with no oriel, the bay itself the projection, so every
  // bay is 12 vertices; the stepped bays' cheeks are plain paint, not facade; the same 1.45 m reach)
  // Re-pinned (wave 17, F1: the street bays are bowed, BAY_BOW.facets facets to each of three lights, four vertices a facet, inside the
  // same 1.45 m reach; the Mound's canted bays keep 12)
  // Re-pinned (Waverley wave 43 balmoral, F1 deliberately: the south side elevation's canted bays, waverley-balmoral-w43.ts southBaysW43,
  // 12 facade vertices each as the Mound's canted bays, inside the same 1.45 m reach and over the balcony; same assertion otherwise)
  const ns=southBaysW43(southEdgeW41(body,BALMORAL_LEVELS.bay),BALMORAL_LEVELS.bay).length;
  assert.ok(nb>=2&&nb<=11&&nc>=0&&ns>=3&&bays===12*nc+4*3*BAY_BOW.facets*(nb-nc)+12*hotel.oriels.length+12*ns,`${nb} projecting bays (${nc} canted), ${ns} south bays and ${hotel.oriels.length} wall oriels for ${bays} vertices`);
  assert.ok(facade.some(v=>Math.abs(v.y-P-BALMORAL_LEVELS.cornice)<1e-3));
  for(const v of positions(built.group.getObjectByName('waverley-balmoral-tower') as THREE.Mesh))assert.ok(v.y>=P+BALMORAL_LEVELS.cornice-1e-3,'the textured tower starts at the cornice, above the coplanar body wall');
  // HES: 5 storeys, mezzanine and attic. The cornice holds six levels; the attic is above it
  assert.equal(extra.balmoralBody.levels,6);assert.ok(BALMORAL_LEVELS.mansard>BALMORAL_LEVELS.cornice);
 } finally {built.dispose();}
});
test('North Bridge: three 53 m spans of six arched ribs on two masonry piers (HES LB30035)',()=>{
 const nb=frontageOf().northBridge,N=NORTH_BRIDGE;
 assert.equal(N.spans.length,3);for(const [a,b]of N.spans)assert.ok(Math.abs(b-a-53)<=2,`span ${b-a}`);
 assert.equal(N.piers.length,2);assert.equal(nb.ribs.length,3*6);
 // Each spring line follows the deck grade. Check the crown vertically above its graded chord.
 const f=nb.frame;
 for(const rib of nb.ribs as {s:number;t:number;y:number}[][]){
  const rise=rib[rib.length>>1].y-(rib[0].y+rib.at(-1)!.y)/2;
  assert.ok(Math.abs(rise-N.rise)<.001&&rise>4,`rise ${rise} m above the graded spring line`);
 }
 assert.ok(f.length>165&&f.length<172,`mapped length ${f.length}`);
});
type NorthRib=readonly {s:number;t:number;y:number}[];
const northStructure=()=>realScene().parts.buildings.getObjectByName('waverley-frontage-structure') as THREE.Mesh;
const stepsWall=()=>realScene().parts.buildings.getObjectByName('waverley-steps-wall') as THREE.Mesh;

test('North Bridge ribs span the three measured openings spring to spring with a reference-scaled rise',()=>{
 const ribs=frontageOf().northBridge.ribs as NorthRib[];
 const openings=new Map<number,number>();
 for(const rib of ribs){
  const first=rib[0],last=rib.at(-1)!;
  openings.set(first.s,last.s);
 }
 assert.equal(openings.size,3);
 for(const [start,end] of openings)assert.ok(Math.abs(end-start-53)<=2,`drawn opening ${start}–${end} m`);
 for(const rib of ribs){
  const first=rib[0],last=rib.at(-1)!,mid=rib[rib.length>>1];
  assert.ok(Math.abs(mid.s-(first.s+last.s)/2)<1e-6,'the chord is sampled through the crown');
  const rise=mid.y-(first.y+last.y)/2;
  assert.ok(Math.abs(rise-5.8)<.03,`photographic intrados rise ${rise.toFixed(2)} m`);
 }
});

test('North Bridge each span has six distinct painted girders with a web and flanges',()=>{
 const {frame,ribs}=frontageOf().northBridge;
 const geometry=northStructure().geometry;
 const marked=geometry.getAttribute('northBridgeDeck'),p=geometry.getAttribute('position');
 const archVertices:THREE.Vector3[]=[];
 for(let i=0;i<p.count;i++)if(marked.getX(i)>0)archVertices.push(new THREE.Vector3(p.getX(i),p.getY(i),p.getZ(i)));
 for(const [start] of NORTH_BRIDGE.spans){
  const span=(ribs as NorthRib[]).filter(r=>r[0].s===start);
  assert.equal(span.length,6);
  assert.equal(new Set(span.map(r=>r[0].t)).size,6);
  for(const rib of span){
   const {s,t,y}=rib[rib.length>>1];
   for(const [offset,halfWidth] of [[0,.32],[.12,.12],[1.18,.12],[1.3,.32]]){
    for(const sign of [-1,1]){
     const [x,z]=frame.at(s,t+sign*halfWidth/frame.width(s));
     assert.ok(archVertices.some(v=>Math.abs(v.x-x)<.001&&Math.abs(v.y-y-offset)<.001&&Math.abs(v.z-z)<.001),`missing girder section at ${s.toFixed(2)} m, rib ${t}, height ${offset} m`);
    }
   }
  }
 }
});

test('North Bridge rendered pier footprints and pilasters keep clear of ballast and platforms',()=>{
 const mesh=northStructure(),p=mesh.geometry.getAttribute('position');
 const tracks=waverleyTrackSegments(scene),half=WAVERLEY_LEVELS.ballastHalfWidth;
 const state=frontageOf().northBridge;
 const piers=state.piers as {ring:Pt[];vertices?:readonly [number,number]}[];
 assert.equal(piers.length,3,'two piers and the south abutment');
 for(const [k,{ring,vertices}] of piers.entries()){
  assert.ok(vertices&&vertices[1]-vertices[0]>20,`support ${k} has actual masonry vertices to probe`);
  const probe=(x:number,z:number)=>{
   for(const [ax,az,bx,bz] of tracks)assert.ok(segDist(x,z,[ax,az],[bx,bz])>=half,`support ${k} overlaps ballast at ${x.toFixed(2)},${z.toFixed(2)}`);
   for(const platform of scene.platforms)assert.ok(!inRing(x,z,platform.path as Pt[]),`support ${k} overlaps platform ${platform.ref}`);
  };
  for(const [i,a] of ring.entries()){
   const c=ring[(i+1)%ring.length],steps=Math.ceil(Math.hypot(c[0]-a[0],c[1]-a[1])/.2);
   for(let j=0;j<steps;j++)probe(a[0]+(c[0]-a[0])*j/steps,a[1]+(c[1]-a[1])*j/steps);
  }
  for(let i=vertices[0];i<vertices[1];i++){
   const x=p.getX(i),z=p.getZ(i);
   assert.ok(inRing(x,z,ring)||edgeDist(x,z,ring)<.001,`support ${k} extends outside the probed footprint`);
   probe(x,z);
  }
 }
});

test('North Bridge livery and abutment (R-wv1-a): cream girder webs edged maroon, a blue spandrel behind a cream arcade, the south abutment dressed as a pier',()=>{
 const g=northStructure().geometry,col=g.getAttribute('color'),marked=g.getAttribute('northBridgeDeck');
 const key=(i:number)=>[col.getX(i),col.getY(i),col.getZ(i)].map(v=>v.toFixed(3)).join(',');
 const want=(h:number)=>rgb(h).map(v=>v.toFixed(3)).join(',');
 const arch=new Map<string,number>();for(let i=0;i<col.count;i++)if(marked.getX(i)>0)arch.set(key(i),(arch.get(key(i))??0)+1);
 // re-pinned wave 4 (F3/F6 baseline d3cade4a: the navy spandrel fill read solid; R-wv1-a's is darker and greyer, behind an open arcade):
 // the spandrel plate is now grey-green 0x3e4744, one girder in (the wave-4 test below holds where it stands); same >500 floor
 // re-pinned wave 6 (F3/F6 baseline f3cf4cb2: the voids still read navy, R-wv1-a's are darker): the plate one girder in is the darker void
 // NORTH_ARCADE.void, and the lit grey-green is the new fill over each arcade head (wave 6 test below); same >500 floor
 for(const [name,h] of [['cream web and arcade',BRIDGE_COLOURS.cream],['maroon flange',0x713c37],['dark spandrel void',NORTH_ARCADE.void]] as [string,number][])
  assert.ok((arch.get(want(h))??0)>500,`${name}: ${arch.get(want(h))??0} vertices`);
 assert.equal(arch.get(want(0xb0bec3))??0,0,'no pale blue-grey webs left');
 const piers=frontageOf().northBridge.piers as {ring:Pt[];vertices:readonly [number,number]}[],south=piers[2],tones=new Set<string>();
 for(let i=south.vertices[0];i<south.vertices[1];i++)tones.add(key(i));
 assert.ok(tones.size>=4,`the south abutment shows ${tones.size} stone tones, coursed like the piers`);
 const f=frontageOf().northBridge.frame,[x,z]=south.ring[0],edge=f.at(NORTH_BRIDGE.spans[2][1],0);
 assert.ok(Math.hypot(x-edge[0],z-edge[1])>.7,'its pilasters stand proud of the deck edge');
});

test('North Bridge mapped deck underside clears the highest roof ridge across the whole crossing',()=>{
 const mesh=realScene().group.getObjectByName('waverley-bridge-decks') as THREE.Mesh;
 const ring=ringOf(data.bridges[0].ring),p=mesh.geometry.getAttribute('position');
 const roof=scene.roofs.find(r=>r.id==='relation/240040')!;
 assert.ok(ring.some(([x,z])=>inRing(x,z,roof.outer)),'the bridge crosses the mapped train shed');
 const ridge=WAVERLEY_ROOF_PROFILE.gutter+WAVERLEY_ROOF_PROFILE.rise+WAVERLEY_ROOF_STRIP_LIFT;
 for(const [x,z] of ring){
  const heights=Array.from({length:p.count},(_,i)=>i).filter(i=>Math.hypot(p.getX(i)-x,p.getZ(i)-z)<.001).map(i=>p.getY(i));
  assert.ok(heights.length>=2&&Math.max(...heights)-Math.min(...heights)>=.999,`mapped deck thickness at ${x},${z}`);
  assert.ok(Math.min(...heights)>ridge,`deck underside at ${x},${z} clears the full roof profile`);
 }
});

test('North Bridge fits the W2 triangle, draw and compressed source budgets',()=>{
 const mesh=northStructure(),frontage=mesh.parent!;
 const triangles=mesh.geometry.index!.count/3-67981;
 const draws=frontage.children.filter(o=>(o as THREE.Mesh).isMesh).length-7;
 const bytes=gzipSync(readFileSync(new URL('../src/waverley-frontage-bridges.ts',import.meta.url)),{level:9}).length;
 assert.ok(triangles<=240000,`frontage batch added ${triangles} triangles`);
 assert.ok(draws<=24,`frontage added ${draws} draws`);
 assert.ok(bytes<=36000,`the entire bridge module compresses to ${bytes} B`);
 assert.equal((mesh.material as THREE.MeshLambertMaterial).map,null,'bridge details use vertex colours');
});
test('North Bridge piers and abutment stand clear of every drawn track and platform, and of every drawn city block',()=>{
 const nb=frontageOf().northBridge,tracks=waverleyTrackSegments(scene),half=WAVERLEY_LEVELS.ballastHalfWidth;
 const drawn=new Set(realScene().buildingIds),blocks=scene.buildings.filter(b=>drawn.has(b.id));
 for(const [k,pier]of (nb.piers as {ring:Pt[];bottom:number;top:number}[]).entries()){
  const xs=pier.ring.map(p=>p[0]),zs=pier.ring.map(p=>p[1]);let probes=0;
  for(let x=Math.min(...xs);x<=Math.max(...xs);x+=.25)for(let z=Math.min(...zs);z<=Math.max(...zs);z+=.25){
   if(!inRing(x,z,pier.ring))continue;probes++;
   for(const s of tracks)assert.ok(segDist(x,z,[s[0],s[1]],[s[2],s[3]])>=half,`pier ${k} on a track's ballast at ${x.toFixed(2)},${z.toFixed(2)}`);
   for(const p of scene.platforms)assert.ok(!inRing(x,z,p.path as Pt[]),`pier ${k} on platform ${p.ref} at ${x.toFixed(2)},${z.toFixed(2)}`);
   for(const b of blocks)if(inRing(x,z,b.outer as Pt[]))assert.equal(b.id,extra.northBridgePierSeat.id,`pier ${k} inside ${b.id}`);
  }
  assert.ok(probes>100);
 }
 // pier 1 bears on the roof of the station block that fills its band, never through it
 const seat=scene.buildings.find(b=>b.id===extra.northBridgePierSeat.id)!;
 assert.ok(Math.abs(nb.piers[0].bottom-(realScene().terrain.rangeUnder(seat.outer,4).min+seat.height))<1e-6,'pier 1 stands on the seat block top');
});
test('the bridges keep over the train envelope: no rib, fascia or column top below 3.9 m over a track',()=>{
 const built=realScene(),tracks=waverleyTrackSegments(built===undefined?scene:scene),struct=built.parts.buildings.getObjectByName('waverley-frontage-structure') as THREE.Mesh;
 const nbRing=ringOf(data.bridges[0].ring),wbRing=ringOf(data.bridges[1].ring);
 let checked=0;
 for(const v of positions(struct)){
  if(!(inRing(v.x,v.z,nbRing)||inRing(v.x,v.z,wbRing)))continue;
  if(!tracks.some(s=>segDist(v.x,v.z,[s[0],s[1]],[s[2],s[3]])<1.6))continue;
  checked++;assert.ok(v.y>=3.9,`structure at ${v.x.toFixed(1)},${v.y.toFixed(2)},${v.z.toFixed(1)} inside the 3.9 m train envelope (core/train-emr.ts)`);
 }
 assert.ok(checked>1000,`${checked} vertices over tracks checked`);
 // and between the vertices: each drawn rib soffit segment is straight, so sample it along its length
 const nb=frontageOf().northBridge;let samples=0;
 for(const rib of nb.ribs as {s:number;t:number;y:number}[][])for(let i=0;i+1<rib.length;i++)for(let k=0;k<=10;k++){
  const a=rib[i],b=rib[i+1],s=a.s+(b.s-a.s)*k/10,y=a.y+(b.y-a.y)*k/10,[x,z]=nb.frame.at(s,a.t);
  if(!tracks.some(t=>segDist(x,z,[t[0],t[1]],[t[2],t[3]])<1.7))continue;
  samples++;assert.ok(y>=3.9,`rib soffit ${y.toFixed(2)} m over a track at ${x.toFixed(1)},${z.toFixed(1)}`);
 }
 assert.ok(samples>100,`${samples} soffit samples over tracks`);
});
test('Waverley Bridge: six support lines (seven spans, HES LB30270), each column on an island platform clear of every track',()=>{
 const wb=frontageOf().waverleyBridge,tracks=waverleyTrackSegments(scene);
 assert.equal(extra.waverleyBridgeColumns.length,6,'six support lines make seven spans');
 const f=bridgeFrame(ringOf(data.bridges[1].ring));
 const ss=extra.waverleyBridgeColumns.map(l=>l.s);for(let i=1;i<ss.length;i++)assert.ok(ss[i]>ss[i-1]+3,'six distinct support lines along the bridge');assert.ok(f.length>95);
 for(const c of wb.columns as {x:number;z:number;bottom:number;top:number}[]){
  const on=scene.platforms.find(p=>inRing(c.x,c.z,p.path as Pt[]));
  assert.ok(on,`column at ${c.x},${c.z} stands on a platform`);
  // the lead's ruling (round 1): the whole base at least 1.0 m in from the platform edge and off the coping, yellow tactile strip and
  // white line, which run to 1.15 m from the edge (materials.ts platformEdge); probed round the base's circumscribing circle
  for(let k=0;k<16;k++){const a=k*Math.PI/8,x=c.x+WAVERLEY_BRIDGE_COLUMN.reach*Math.cos(a),z=c.z+WAVERLEY_BRIDGE_COLUMN.reach*Math.sin(a);
   assert.ok(inRing(x,z,on.path as Pt[]),'the base stays on its platform');const d=edgeDist(x,z,on.path as Pt[]);
   assert.ok(d>=1.0&&d>=1.15,`column base ${d.toFixed(2)} m from the platform edge, inside the edge, tactile or line zone`);}
  for(const s of tracks)assert.ok(segDist(c.x,c.z,[s[0],s[1]],[s[2],s[3]])>3.2,'3.2 m from any track centre');
  assert.equal(c.bottom,WAVERLEY_LEVELS.platform);assert.ok(c.top>3.9);
 }
 assert.ok(wb.columns.length>=20);
});
test('Princes Mall: terrace at street level on its unchanged outline, rooflights on the terrace and off its inner rings',()=>{
 const mall=frontageOf().mall,ring=ringOf(extra.princesMall.ring),holes=extra.princesMall.holes.map(ringOf);
 assert.ok(mall.lights.length>10);
 for(const l of mall.lights as {x:number;z:number}[]){assert.ok(inRing(l.x,l.z,ring));assert.ok(!holes.some(h=>inRing(l.x,l.z,h)));}
 assert.ok(!waverleyRailwayIntrusions(scene).includes('relation/1113940'));
 assert.ok(mall.roof>WAVERLEY_LEVELS.platform+5,'the terrace is street level, well above the station floor');
 void waverleyRailwayFootprint;
});
test('bridge decks use unwarped public context terrain instead of the flattened railway ground',()=>{
 const flat={heightAt:()=>-.2,rangeUnder:()=>({min:-.2,max:-.2,mean:-.2})};
 const context={heightAt:(x:number,z:number)=>8+x*.002+z*.003};
 const built=buildWaverleyFrontage(flat,context);
 try {
  const mesh=built.group.getObjectByName('waverley-bridge-decks') as THREE.Mesh;
  mesh.geometry.computeBoundingBox();assert.ok(mesh.geometry.boundingBox!.min.y>6,'1m slab remains above the railway flattening');
  const p=mesh.geometry.getAttribute('position');
  // re-pinned wave 3: North Bridge keeps the outline-end rule; Waverley Bridge's deck follows the DTM at its centreline ends (MEASURED probe),
  // checked at the same 1e-4 tolerance at every outline vertex
  const wb=ringOf(data.bridges[1].ring),f=bridgeFrame(wb),[c0,c1]=[f.at(0,.5),f.at(f.length,.5)].sort((p,q)=>p[1]-q[1]);
  for(const [x,z] of wb){
   const expected=context.heightAt(...c0)+(context.heightAt(...c1)-context.heightAt(...c0))*Math.max(0,Math.min(1,(z-c0[1])/(c1[1]-c0[1])));let found=false;
   for(let i=0;i<p.count;i++)if(Math.abs(p.getX(i)-x)<1e-4&&Math.abs(p.getZ(i)-z)<1e-4&&Math.abs(p.getY(i)-expected)<1e-4)found=true;
   assert.ok(found,`Waverley Bridge deck at ${x},${z} follows the unwarped centreline rule`);
  }
  for(const bridge of data.bridges.slice(0,1)){
   const byZ=[...bridge.ring].sort((a,b)=>a[1]-b[1]);
   for(const endpoint of [byZ[0],byZ.at(-1)!]){
    const expected=context.heightAt(endpoint[0],endpoint[1]);let found=false;
    for(let i=0;i<p.count;i++)if(Math.abs(p.getX(i)-endpoint[0])<1e-4&&Math.abs(p.getZ(i)-endpoint[1])<1e-4&&Math.abs(p.getY(i)-expected)<1e-4)found=true;
    assert.ok(found,`${bridge.id} endpoint deck follows the unwarped source height`);
   }
  }
  assert.equal(built.stats.drawCalls,10);// wave 3: +1, the steps' mall wall; wave 6 re-pin: +1, the shade under Waverley Bridge; wave 7 re-pin: +1, the gardens' tree crowns
 } finally {built.dispose();}
});

test('the Waverley Steps keep public-stair dimensions, stand on the ground and stay inside the mapped cover',()=>{
 const st=frontageOf().steps,ring=ringOf(extra.waverleySteps.ring),g=realScene().terrain;
 assert.equal(extra.waverleySteps.id,'way/577519823');
 const body=ringOf(extra.balmoralBody.ring),mall=ringOf(extra.princesMall.ring);
 let run=0,rises=0;
 for(let i=0;i<st.treads.length;i++){const t=st.treads[i];assert.ok(t.s1>t.s0);
  for(const s of [t.s0+.02,(t.s0+t.s1)/2,t.s1-.02])for(const k of [.2,.5,.8]){const p=st.frame.at(s,k);
   assert.ok(inRing(p[0],p[1],ring)||edgeDist(p[0],p[1],ring)<.05,`tread at ${s.toFixed(1)} inside the cover`);
   assert.ok(t.y>=g.heightAt(p[0],p[1])-.005,`tread at s ${s.toFixed(2)} is ${(g.heightAt(p[0],p[1])-t.y).toFixed(2)} m under the ground`);}
  if(t.flight){const d=st.treads[i-1].y-t.y;assert.ok(d>0&&d<=.17+1e-9,'rise at most 170 mm');assert.ok(t.s1-t.s0>=.3-1e-9,'going at least 300 mm');run++;rises++;assert.ok(run<=12,'at most 12 risers a flight');}
  else{if(i>0&&st.treads[i-1].flight&&i<st.treads.length-1)assert.ok(t.s1-t.s0>=1.8-1e-9,'landing at least 1.8 m');run=0;}}
 assert.ok(rises>=40,`the stair falls ${rises} risers`);
 const last=st.treads.at(-1)!,foot=st.frame.at(last.s1-.05,.5);assert.ok(last.y-g.heightAt(foot[0],foot[1])<.3,'the stair lands on the station floor');
 const head=st.frame.at(.1,.5);assert.ok(Math.abs(st.treads[0].y-g.heightAt(head[0],head[1]))<.6,'the head meets Princes Street');
 for(const k of st.canopy){for(const t of st.treads)if(t.s1>=k.s-2&&t.s0<=k.s+2)assert.ok(k.y-t.y>=2.4,`canopy headroom ${(k.y-t.y).toFixed(2)} at s ${k.s}`);
}
 // every vertex of the drawn canopy and balustrade glass lies within the mapped cover and never more than 5 cm into the hotel or the mall
 const glass=positions(realScene().parts.buildings.getObjectByName('waverley-steps-canopy') as THREE.Mesh);assert.ok(glass.length>100);
 for(const v of glass){assert.ok(inRing(v.x,v.z,ring)||edgeDist(v.x,v.z,ring)<=.05,`canopy glass at ${v.x.toFixed(2)},${v.z.toFixed(2)} outside the steps cover`);
  for(const [r,name] of [[body,'hotel'],[mall,'mall']] as [Pt[],string][])assert.ok(!inRing(v.x,v.z,r)||edgeDist(v.x,v.z,r)<=.05,`canopy glass ${edgeDist(v.x,v.z,r).toFixed(2)} m inside the ${name}`);}
 assert.ok(st.trees.length>=2);
 for(const tr of st.trees){assert.ok(inRing(tr.x,tr.z,ring));assert.ok(tr.y1-tr.y0>=2.4);assert.ok(st.treads.some((t:{flight:boolean;y:number})=>!t.flight&&Math.abs(t.y-tr.y0)<1e-9),'every tree stands on a landing');}
});

test('the Market Street approach runs on from the bridge, grades down to the ground and keeps off the tracks and every mapped building',()=>{
 const r=frontageOf().waverleyBridge.ramp,tracks=waverleyTrackSegments(scene),g=realScene().terrain;
 assert.ok(r&&r.length>=10&&r.length<40,`approach ${r?.length} m`);
 assert.ok(Math.abs(r.profile[0].y-r.start)<.6,'it starts at the deck');
 const last=r.profile.at(-1)!;assert.ok(last.y-last.ground<1.2&&last.y>=last.ground-.05,'it meets the ground');
 for(const q of r.profile)assert.ok(q.y>=q.ground-.05,`road ${q.y.toFixed(2)} under the ground ${q.ground.toFixed(2)}`);
 const fp=r.footprint as Pt[];
 for(let k=0;k<=20;k++)for(let j=0;j<=4;j++){const a=fp[0],b=fp[1],c=fp[3],x=a[0]+(b[0]-a[0])*k/20+(c[0]-a[0])*j/4,z=a[1]+(b[1]-a[1])*k/20+(c[1]-a[1])*j/4;
  for(const t of tracks)assert.ok(segDist(x,z,[t[0],t[1]],[t[2],t[3]])>3.2,'3.2 m from any track centre');
  for(const p of scene.platforms)assert.ok(!inRing(x,z,p.path as Pt[]),'off the platforms');
  for(const bld of [...scene.buildings,...scene.roofs] as {id:string;outer:Pt[]}[])assert.ok(!inRing(x,z,bld.outer),`inside ${bld.id}`);
  void g;}
});
test('the Balmoral crown: the ogee bell stands clear above the clock gables and the corner spires, all under the published top',()=>{
 const T=BALMORAL_LEVELS.tower;
 assert.ok(T.dome-T.gable>=2.5,'the bell rises at least 2.5 m over the gables\' apex, so it reads above them from the street');
 // re-pinned (wave 5 pass 3, the coordinator's ruling on the pass-2 score, R-wv2-b: the crown dominates; the corner spires become short
 // pinnacle caps, their points at turretCap+0.6, and the bell gives 0.2 m to its shoulder's clearance of the stage edge): a 3.6 m bell,
 // the pinnacle points at least a metre under the bell's cornice, and still a cap over each turret, not a flat top
 // Re-pinned (wave 55, F2, the owner's ruling of 2026-12-29: keep the 58 m, lower the clock stage, enlarge the crown; R-wv2-b): the 3.6 m bell gives way to a concave base of 3 m or more under a lantern, dome and finial of 6 m or more (was 1.5)
 assert.ok(T.dome-T.cornice>=3,'a concave lead base, at least 3 m');
 // Re-pinned (wave 23, F2, the owner's ruling of 2026-12-02 20:11: the crown rebuilt broad as R-wv2-b shows it, a balustraded platform, a broad lead ogee dome about 55-60% of the stage's width, a lantern and finial, domed turret caps and Dutch-gabled clock heads; this test may be re-pinned deliberately to the new crown): the domed turret caps' points under the dome's mid-height (were a metre under the old bell's foot)
 assert.ok(T.turretCap+.6<=T.cornice+.5*(T.dome-T.cornice),'the corner pinnacles stop under the dome\'s mid-height');
 assert.ok(T.turretCap+.6-T.turret>=1.5,'an ogee cap and point on each turret');
 assert.ok(T.top>=T.dome+6,'a lantern and finial over the bell');
});

test('Princes Mall: a hipped glass roof on the terrace, inside the outline and off the inner rings',()=>{
 const mall=frontageOf().mall,ring=ringOf(extra.princesMall.ring),holes=extra.princesMall.holes.map(ringOf),y=mall.pyramid;
 assert.ok(y,'the glazed roof is drawn');
 assert.ok((y.x1-y.x0)*(y.z1-y.z0)>=400,`glazed roof ${((y.x1-y.x0)*(y.z1-y.z0)).toFixed(0)} m2`);
 // wave 6 re-pin (deliberate): the glazed roof's top is the LiDAR DSM's over the glazed areas, 1.1-1.3 m over the terrace (MEASURED,
 // waverley-frontage-mall.ts); the old floor of a 2.5 m rise pinned an ASSUMED 3.8 m pyramid the terrace does not have
 assert.ok(Math.abs(y.top-(mall.roof+MALL_ROOF.kerb+MALL_ROOF.rise))<1e-9&&MALL_ROOF.kerb+MALL_ROOF.rise>=1.1&&MALL_ROOF.kerb+MALL_ROOF.rise<=1.4,'it rises over the terrace as the LiDAR has it');
 for(let i=0;i<=10;i++)for(let j=0;j<=10;j++){const x=y.x0+(y.x1-y.x0)*i/10,z=y.z0+(y.z1-y.z0)*j/10;
  assert.ok(inRing(x,z,ring),`glazed roof at ${x.toFixed(1)},${z.toFixed(1)} outside the mall`);for(const h of holes)assert.ok(!inRing(x,z,h),'off the inner rings');}
});
test('the Balmoral roofline: a gable or a stack at least every third bay along the whole Princes Street front',()=>{
 const hotel=frontageOf().hotel;
 // the street front: the longest roofline edge facing north (Princes Street), and the features within 4 m of it, by distance along it
 const roof=ccw(simplifyRing(ringOf(extra.balmoralBody.ring),1.2));let best:[Pt,Pt]|null=null,bl=0;
 for(let i=0;i<roof.length;i++){const a=roof[i],c=roof[(i+1)%roof.length],len=Math.hypot(c[0]-a[0],c[1]-a[1]);if(-(c[0]-a[0])/len<-.8&&len>bl){bl=len;best=[a,c];}}
 assert.ok(best&&bl>30,'a Princes Street front');const [a,c]=best!,u=[(c[0]-a[0])/bl,(c[1]-a[1])/bl];
 const front=(hotel.features as {kind:string;x:number;z:number}[]).filter(q=>segDist(q.x,q.z,a,c)<4).map(q=>({...q,s:(q.x-a[0])*u[0]+(q.z-a[1])*u[1]}));
 assert.ok(front.length>=10,`${front.length} roof features along Princes Street`);
 const big=front.filter(q=>q.kind!=='dormer').map(q=>q.s).sort((p,q)=>p-q);
 assert.ok(big.length>=6,`${big.length} gables and stacks along Princes Street`);
 // the tower stands in the front: the run across it is the tower's, not a bare roof
 const {centre}=towerFrame(ringOf(data.balmoral.ring)),st=(centre[0]-a[0])*u[0]+(centre[1]-a[1])*u[1];
 for(let i=1;i<big.length;i++)if(!(big[i-1]<st&&big[i]>st))assert.ok(big[i]-big[i-1]<=3*BALMORAL_LEVELS.bay+.5,`a ${(big[i]-big[i-1]).toFixed(1)} m run without a gable or stack at ${big[i-1].toFixed(1)} m along the front`);
 assert.ok(big[0]<3*BALMORAL_LEVELS.bay&&big.at(-1)!>bl-3*BALMORAL_LEVELS.bay,'from one end of the front to the other');
});
test('the Waverley Steps fall in full flights from the head landing, the handrails of every flight in sight of the frozen head-landing eye (R-wv1-d2), the ground cut below them',()=>{
 const st=frontageOf().steps,treads=st.treads as {s0:number;s1:number;y:number;flight:boolean}[],g=realScene().terrain;
 const eye={s:.3,y:17.543};// tools/tests/frozen-waverley-cameras.json wv-waverley-steps: 1.6 m over the head landing at s 0.3
 assert.ok(Math.abs(treads[0].y+1.6-eye.y)<.005,`the head landing at ${treads[0].y.toFixed(3)} keeps the frozen eye 1.6 m over it`);
 const flights=st.flights as {s0:number;s1:number;y0:number;y1:number}[];
 // re-pinned wave 13 (deliberate; F5 item 1, both frontage scorers on 30f13284: R-wv1-d2 has a broad level head landing): the first
 // flight starts at the end of the 6.5 m head landing (was within 4 m)
 assert.ok(flights[0].s0<=STEPS_CUTTING.head+1e-9,`the first flight starts ${flights[0].s0.toFixed(1)} m from Princes Street`);
 for(const [k,fl] of flights.entries()){if(k<flights.length-1)assert.ok(Math.round((fl.y0-fl.y1)/.17)>=10,`flight ${k} has ${((fl.y0-fl.y1)/.17).toFixed(1)} risers`);
  // the escalator handrail (1 m over the pitch line) at mid-flight: the sight line from the eye to it clears every tread before it
  // re-pinned wave 13 (deliberate; F5 item 1: the eye now stands back on the 6.5 m head landing, R-wv1-d2, so from the third flight
  // on the mid-flight handrail drops up to 0.12 m behind the landing's edge): some part of each flight's handrail, sampled every 0.5 m
  // along it, clears every tread before it, for the first four flights (was: the mid-flight point, every flight); from the fifth on the
  // lines to the rails pass at most 0.08 m under the landings' edges, as R-wv1-d2's far flights drop out of sight behind the near ones
  const seen=(s:number)=>{const y=fl.y0+(fl.y1-fl.y0)*(s-fl.s0)/(fl.s1-fl.s0)+1,line=(q:number)=>eye.y+(y-eye.y)*(q-eye.s)/(s-eye.s);
   return treads.every(t=>[t.s0,t.s1].every(q=>!(q>eye.s+.5&&q<s-.2)||line(q)>t.y));};
  let any=false;for(let s=fl.s0+.25;s<fl.s1;s+=.5)if(seen(s))any=true;
  if(k<4)assert.ok(any,`flight ${k} handrail hidden behind the treads before it all along`);}
 // the drawn ground is cut below the treads along the walking line, so nothing stands above them there
 for(const t of treads)for(const tt of [.1,.5,.9]){const p=st.frame.at((t.s0+t.s1)/2,tt);assert.ok(g.heightAt(p[0],p[1])<=t.y+.005,`ground over the tread at s ${t.s0.toFixed(1)}`);}
});

test('the Waverley Steps read as the photos do: a warm timber mall wall from the head down, its panels jointed, a smooth glazed band under the eave and a coping, a nosing on every step, and a pair of escalators (R-wv1-d2, R-wv2-b3)',()=>{
 // wave 3: the mall's wall moved to its own mesh (waverley-steps-wall, lit at night), so its colours are counted there with the structure's
 const g=stepsWall().geometry,col=g.getAttribute('color'),seen=new Map<string,number>();
 const key=(r:number,gg:number,b:number)=>[r,gg,b].map(v=>v.toFixed(3)).join(',');
 for(const c of [northStructure().geometry.getAttribute('color'),col])for(let i=0;i<c.count;i++){const k=key(c.getX(i),c.getY(i),c.getZ(i));seen.set(k,(seen.get(k)??0)+1);}
 const count=(h:number)=>seen.get(key(...rgb(h)))??0,st=frontageOf().steps;
 // R-wv1-d2: warm timber, not flat saturated board: a warm hue, moderate saturation, several tones
 assert.ok(new Set(STEPS_COLOURS.cladding).size>=4);
 for(const h of STEPS_COLOURS.cladding){const c=new THREE.Color(h),hsl={h:0,s:0,l:0};c.getHSL(hsl,THREE.SRGBColorSpace);
  assert.ok(hsl.h>=20/360&&hsl.h<=40/360&&hsl.s>=.25&&hsl.s<=.6&&hsl.l>=.4&&hsl.l<=.7,`cladding ${h.toString(16)} reads as timber (h ${(hsl.h*360).toFixed(0)}, s ${hsl.s.toFixed(2)}, l ${hsl.l.toFixed(2)})`);}
 const panels=st.wall.panels.length;assert.ok(panels>20);
 assert.ok(st.wall.s0<=.01,`the wall starts at the head, not ${st.wall.s0.toFixed(2)} m down`);
 assert.ok(count(STEPS_COLOURS.joint)>=4*panels,`vertical joints: ${count(STEPS_COLOURS.joint)} vertices for ${panels} panels`);
 // re-pinned wave 15 (deliberate; F5 item 2, both frontage scorers on 55ec11cb: the timber's upper edge stepped down in a staircase
 // against the glazed band, where R-wv1-d2 shows one continuous timber wall): no glazed band (was a band 1.1-2.3 m under the eave on
 // every panel past the head's glass)
 const banded=(st.wall.panels as {s0:number}[]).filter(p=>p.s0>=st.wall.glassTo-1e-6).length;assert.ok(banded>20);
 assert.equal(count(STEPS_COLOURS.glazing),0,'no glazed band along the wall');
 assert.ok(count(STEPS_COLOURS.coping)>=8*panels,'a coping along its top');
 const steps=(st.treads as {flight:boolean}[]).filter(t=>t.flight).length;
 assert.ok(count(STEPS_COLOURS.stepNosing)>=24*steps,`a nosing on each of ${steps} steps`);
 const glass=positions(realScene().parts.buildings.getObjectByName('waverley-steps-canopy') as THREE.Mesh),f=st.frame;
 for(const fl of st.flights as {s0:number;s1:number}[]){const m=fl.s0,lines=new Set<number>();
  for(const v of glass){const a=f.at(m,0),b=f.at(m,1),t=((v.x-a[0])*(b[0]-a[0])+(v.z-a[1])*(b[1]-a[1]))/((b[0]-a[0])**2+(b[1]-a[1])**2);
   // wave 3 (R-wv1-d2): the escalator pair runs down the middle, so its balustrades sit in the middle third, not the east half
   // Re-pinned wave 10 (deliberate; frontage baseline 9ae434f3 F5 item 2: R-wv1-d2 shows the two units either side of a middle stair,
   // and the middle pair hid under its middle balustrade): a balustrade either side of each unit, so four between the side stairs (t
   // 0.2-0.8, was three in 0.3-0.7); same 5 cm match
   // re-pinned wave 13 pass 2 (deliberate; the w13 steps scorer, R-wv1-d2: twin units side by side under a shared balustrade): three
   // balustrades, the outer two and the shared one, in t 0.15-0.6 (was four in 0.2-0.8); same 5 cm match
   const p=f.at(m,t);if(Math.hypot(p[0]-v.x,p[1]-v.z)<.05&&t>.15&&t<.6)lines.add(Math.round(t*100));}
  assert.ok(lines.size>=3,`flight at s ${fl.s0.toFixed(1)}: ${lines.size} balustrades beside the escalators`);}
});

test('the Waverley Steps: the mall wall closes the west side up to the canopy, no ground shows above a tread, and the trees are round tubes',()=>{
 const st=frontageOf().steps,f=st.frame,g=realScene().terrain,ring=ringOf(extra.waverleySteps.ring),mall=ringOf(extra.princesMall.ring),body=ringOf(extra.balmoralBody.ring);
 // R-wv1-d2: the mall's clad wall rises from the steps to the canopy along the whole edge the cover shares with the mall's OSM outline
 const shared:number[]=[];for(let s=0;s<=f.length;s+=.25){const p=f.at(s,0);if(edgeDist(p[0],p[1],mall)<.5)shared.push(s);}
 assert.ok(shared.length>100,'the cover shares its west edge with the mall');
 const wall=st.wall as {s0:number;s1:number;panels:{s0:number;s1:number;y0:number;top0:number;top1:number}[]};
 assert.ok(wall&&wall.s0<=shared[0]+.3&&wall.s1>=shared.at(-1)!-.3,`the wall runs ${wall?.s0}-${wall?.s1} over the shared edge ${shared[0]}-${shared.at(-1)}`);
 const eave=(s:number)=>{const k=st.canopy as {s:number;y:number}[];let i=0;while(i+2<k.length&&k[i+1].s<s)i++;return k[i].y+(k[i+1].y-k[i].y)*(s-k[i].s)/(k[i+1].s-k[i].s);};
 let s=wall.s0;
 for(const p of wall.panels){assert.ok(Math.abs(p.s0-s)<1e-6,'the panels are contiguous');s=p.s1;
  assert.ok(Math.abs(p.top0-eave(p.s0))<.05&&Math.abs(p.top1-eave(p.s1))<.05,`wall top ${p.top0.toFixed(2)} meets the canopy eave ${eave(p.s0).toFixed(2)} at s ${p.s0.toFixed(1)}`);
  for(const t of st.treads)if(t.s1>p.s0&&t.s0<p.s1)assert.ok(p.y0<=t.y-.2,`the wall runs down past the tread at s ${t.s0.toFixed(1)}`);
  for(const q of [f.at(p.s0,0),f.at(p.s1,.03)]){assert.ok(inRing(q[0],q[1],ring)||edgeDist(q[0],q[1],ring)<=.05,'the wall stands in the cover');assert.ok(!inRing(q[0],q[1],body),'and out of the hotel');}}
 assert.ok(Math.abs(s-wall.s1)<1e-6);
 // nowhere across a tread does the scene's ground stand above the walking surface: a stone plinth takes the strip's edges where it rises
 const plinths=st.plinths as {s0:number;s1:number;t0:number;t1:number;y:number}[];
 for(const t of st.treads)for(const s of [t.s0+.02,(t.s0+t.s1)/2,t.s1-.02])for(let k=1;k<=19;k++){const tt=k/20,p=f.at(s,tt);
  const top=Math.max(t.y,...plinths.filter(q=>s>=q.s0-1e-9&&s<=q.s1+1e-9&&tt>=q.t0-1e-9&&tt<=q.t1+1e-9).map(q=>q.y));
  assert.ok(top>=g.heightAt(p[0],p[1])-.005,`ground ${(g.heightAt(p[0],p[1])-top).toFixed(2)} m above the steps at s ${s.toFixed(2)}, t ${tt}`);}
 // the trees are round: the trunk foot has at least 8 facets (R-wv1-d2: white tubes), and at least four arms leave each fork
 // re-pinned wave 14 (deliberate, F5 night: the trunks moved into the steps wall's mesh so the canopy lamps light them): the facets
 // are looked for in both meshes; same 8-facet floor
 // re-pinned wave 15 (deliberate, F5 item 3: the stone base gone, the trunk runs from 5 cm under the floor): the foot looked for there
 // (was at the landing, on the base's cap); same 8-facet floor
 const v=[...positions(realScene().parts.buildings.getObjectByName('waverley-frontage-structure') as THREE.Mesh),...positions(stepsWall())];
 for(const tr of st.trees as {x:number;z:number;y0:number;y1:number;arms:number}[]){
  const angles=new Set(v.filter(q=>Math.abs(q.y-(tr.y0-.05))<1e-3&&Math.hypot(q.x-tr.x,q.z-tr.z)<.35&&Math.hypot(q.x-tr.x,q.z-tr.z)>.05).map(q=>Math.round(Math.atan2(q.z-tr.z,q.x-tr.x)*36/Math.PI)));
  assert.ok(angles.size>=8,`trunk foot has ${angles.size} facets`);assert.ok(tr.arms>=4);}
});

test('wave 3 steps (R-wv1-d2, R-wv2-b3): stairs either side of a middle escalator pair, the timber wall stops at the terrace with glass above, no tree on the head landing, the wall lit in pools at night',async()=>{
 const fr=frontageOf(),st=fr.steps,f=st.frame,treads=st.treads as {s0:number;s1:number;y:number;flight:boolean}[];
 const wall=stepsWall();assert.ok(wall,'the mall wall is its own mesh');
 // over the head the timber never stands above the mall's terrace (it rose 4.5 m over Princes Street as a box there); down the run it
 // rises full height to the eave, an enclosed corridor (R-wv1-d2)
 const wv=positions(wall);assert.ok(wv.length>100);
 const wc=wall.geometry.getAttribute('color'),scr=rgb(STEPS_COLOURS.screen[1]),scr0=rgb(STEPS_COLOURS.screen[0]);let screenTop=0;const g0=st.wall.glassTo as number;assert.ok(g0>=3&&g0<=12,`head glass to s ${g0}`);
 const sOf=(x:number,z:number)=>{let best=Infinity,at=0;for(let q=0;q<=f.length;q+=.05){const p=f.at(q,0),d=Math.hypot(p[0]-x,p[1]-z);if(d<best){best=d;at=q;}}return at;};
 // wave 4 re-pin (deliberate, same tolerance): the check now covers timber-coloured vertices only, on either face. The steps' face over
 // the head now carries the mall entrance's grey frontage, doorway and fascia (R-wv1-d2), none of it timber; the box this guards against
 // (R-wv2-b3) was timber standing over Princes Street.
 const timber=STEPS_COLOURS.cladding.map(h=>rgb(h)),isTimber=(i:number)=>timber.some(c=>Math.abs(c[0]-wc.getX(i))<1e-3&&Math.abs(c[1]-wc.getY(i))<1e-3&&Math.abs(c[2]-wc.getZ(i))<1e-3);
 for(let i=0;i<wv.length;i++){const v=wv[i];if(sOf(v.x,v.z)<g0-.1&&isTimber(i))assert.ok(v.y<=fr.mall.roof+1e-6,`timber at s ${sOf(v.x,v.z).toFixed(1)} ${(v.y-fr.mall.roof).toFixed(2)} m over the terrace`);}
 for(const p of st.wall.panels as {s0:number;top0:number}[])if(p.s0>=g0+4)assert.ok(wv.some(v=>Math.abs(sOf(v.x,v.z)-p.s0)<.1&&Math.abs(v.y-p.top0)<.02),`the timber reaches the eave at s ${p.s0.toFixed(1)}`);
 // above the terrace over the head a tinted glazed screen closes the west side up to the eave (round 2: clear glass did not read)
 for(let i=0;i<wc.count;i++)if(Math.abs(wc.getX(i)-scr[0])<1e-3&&Math.abs(wc.getY(i)-scr[1])<1e-3&&Math.abs(wc.getZ(i)-scr[2])<1e-3)screenTop=Math.max(screenTop,positionsY(wall,i));
 assert.ok(screenTop>fr.mall.roof+3,`the screen reaches ${(screenTop-fr.mall.roof).toFixed(1)} m over the terrace`);
 // a dark nosing on every step on both stairs, left and right of the escalators
 const nose=rgb(STEPS_COLOURS.stepNosing),colour=northStructure().geometry.getAttribute('color'),pos=positions(northStructure());
 const fl=treads.findIndex(t=>t.flight),tr=treads[fl+3],a=f.at(tr.s1-.025,0),b=f.at(tr.s1-.025,1),ts:number[]=[];
 for(let i=0;i<pos.length;i++){if(Math.abs(colour.getX(i)-nose[0])>1e-3||Math.abs(colour.getY(i)-nose[1])>1e-3||Math.abs(colour.getZ(i)-nose[2])>1e-3)continue;
  const v=pos[i],t=((v.x-a[0])*(b[0]-a[0])+(v.z-a[1])*(b[1]-a[1]))/((b[0]-a[0])**2+(b[1]-a[1])**2),p=f.at(tr.s1-.025,t);
  if(Math.hypot(p[0]-v.x,p[1]-v.z)<.04&&Math.abs(v.y-tr.y)<.02)ts.push(t);}
 assert.ok(ts.some(t=>t<.36)&&ts.some(t=>t>.64),`nosings across t ${ts.map(t=>t.toFixed(2)).join(' ')}: a stair each side`);
 // Re-pinned wave 10 (deliberate, F5 item 2): the units stand either side of a middle stair (WAVERLEY_STEPS.escalator), so no nosing
 // inside either unit, and the middle stair carries its own (was: none in t 0.4-0.6, where the middle pair ran)
 assert.ok(!ts.some(t=>WAVERLEY_STEPS.escalator.some(([a,b])=>t>a+.01&&t<b-.01)),'no stair nosing on the escalators');
 assert.ok(ts.some(t=>t>.4&&t<.6),'a nosing on the middle stair');
 // no tree on the head landing: the one there stood full height in the head-landing eye's face
 for(const t of st.trees as {y0:number}[])assert.ok(Math.abs(t.y0-treads[0].y)>1e-6,'a tree on the head landing');
 // night: the wall carries the pool coordinates and the glow lights it from the canopy lamps
 const pool=wall.geometry.getAttribute('stepsPool');assert.equal(pool.count,wv.length);assert.ok((st.lamps as number[]).length>=8);
 const {createWaverleyGlow}=await import('../src/waverley-night.ts'),glow=createWaverleyGlow(realScene().group);
 try{glow.setLevel(1);const src={uniforms:{},vertexShader:THREE.ShaderLib.lambert!.vertexShader,fragmentShader:THREE.ShaderLib.lambert!.fragmentShader};
  (wall.material as THREE.Material).onBeforeCompile(src as never,undefined as never);
  assert.ok(src.fragmentShader.includes('steps-wall-pools-begin')&&src.vertexShader.includes('vStepsPool = stepsPool'),'the pools reach the wall');
  // wave 4 lead: the night lights' wash is cut on the wall (it read 150-190 top to bottom), so the pools carry it
  assert.ok(src.fragmentShader.includes('station-platform-ambient-begin'),'the wall takes the night ambient cut');}
 finally{glow.setLevel(0);glow.dispose();}
});

test('wave 3 Balmoral (R-wv2-a, R-wv2-a2, R-wv2-b): the crown clears the near clock gable from Princes Street, a flagpole over it, a gallery round the dials, bays rising into their own gables',()=>{
 const T=BALMORAL_LEVELS.tower,fr=frontageOf(),P=fr.P as number,{centre,along,back,half}=towerFrame(ringOf(data.balmoral.ring));
 // the frozen wv-balmoral-east-end eye (tools/evidence.mjs): the sight line over the near gable's apex, carried on to the tower's axis
 const eye=[70,17.86,-185];
 const faces:[number[],number][]=[[[-back[0],-back[2]],half[1]],[[back[0],back[2]],half[1]],[[-along[0],-along[2]],half[0]],[[along[0],along[2]],half[0]]];
 const [n,dist]=faces.sort((p,q)=>((q[0][0]*(eye[0]-centre[0])+q[0][1]*(eye[2]-centre[1])))-((p[0][0]*(eye[0]-centre[0])+p[0][1]*(eye[2]-centre[1]))))[0];
 const apex=[centre[0]+n[0]*dist,P+T.gable,centre[1]+n[1]*dist],dA=Math.hypot(apex[0]-eye[0],apex[2]-eye[2]),dC=Math.hypot(centre[0]-eye[0],centre[1]-eye[2]);
 const over=eye[1]+(apex[1]-eye[1])*dC/dA;
 // (the 58 m top caps how high the crown can go: the old crown showed only its finial here, the line meeting the axis at about P+57)
 // Re-pinned (wave 23, F2, the owner's ruling of 2026-12-02 20:11: the crown rebuilt broad as R-wv2-b shows it, a balustraded platform, a broad lead ogee dome about 55-60% of the stage's width, a lantern and finial, domed turret caps and Dutch-gabled clock heads; this test may be re-pinned deliberately to the new crown): the near clock gable is now a Dutch-gabled head 2.9 m over the stage, so the line over its apex meets the axis at the dome's
 // neck: the open lantern, cap and finial (2.5 m or more) show over it, and the dome's flanks beside the head (waverley-balmoral-w5).
 // Was: the line met the axis within 2.5 m of the bell's foot, 1.5 m or more under its neck
 // Re-pinned (wave 55, F2, the owner's ruling of 2026-12-29: keep the 58 m, lower the clock stage, enlarge the crown; R-wv2-b): the line meets the axis within the open lantern's arches, 4 m or more of crown over it (was at the dome's neck, 2.5 m)
 assert.ok(over<=P+T.dome+2.4&&P+T.top-over>=4,`the sight line over the gable meets the axis at P+${(over-P).toFixed(1)}: the lantern (from P+${T.dome}), dome and finial show`);
 // Re-pinned (wave 23, F2, the owner's ruling of 2026-12-02 20:11: the crown rebuilt broad as R-wv2-b shows it, a balustraded platform, a broad lead ogee dome about 55-60% of the stage's width, a lantern and finial, domed turret caps and Dutch-gabled clock heads; this test may be re-pinned deliberately to the new crown): a balustraded platform at least 2 m tall under the dome (was an arcaded drum of 2.8 m or more)
 assert.ok(T.lantern[1]-T.lantern[0]>=2,'a balustraded platform under the dome');
 const v=positions(northStructure());
 assert.ok(v.some(q=>q.y>P+T.top+3&&Math.hypot(q.x-centre[0],q.z-centre[1])<.2),'a flagpole over the finial');
 // the gallery: stonework 0.8 m or more proud of the dial faces at the corbel table
 assert.ok(v.some(q=>Math.abs(q.y-(P+T.corbel+1.02))<.1&&Math.abs((q.x-centre[0])*n[0]+(q.z-centre[1])*n[1])>dist+.8),'a gallery round the dials');
 const bays=fr.hotel.bayGables as {x:number;z:number;apex:number}[];assert.ok(bays.length>=2,`${bays.length} bay gables`);
 // re-pinned (Waverley wave 15, F1, the frontage baseline 55ec11cb s1: the west dome's bell pierced by the gable before it from the east
 // end): a bay gable drawn down under the east end's sight line to the dome's bell (DOME_CLEAR_RADIUS, EAST_END_EYE) is exempt here and held
 // under that line by waverley-frontage-w15; every other bay still rises over the roofline gables
 const dome=fr.hotel.corners.west as [number,number],dd=Math.hypot(dome[0]-EAST_END_EYE[0],dome[1]-EAST_END_EYE[2]);
 const capped=(b:{x:number;z:number})=>Math.hypot(b.x-dome[0],b.z-dome[1])<=DOME_CLEAR_RADIUS&&Math.hypot(b.x-EAST_END_EYE[0],b.z-EAST_END_EYE[2])<dd;
 assert.ok(bays.filter(b=>!capped(b)).length>=2);
 for(const b of bays)if(!capped(b))assert.ok(b.apex>P+BALMORAL_LEVELS.gable,'each bay rises over the roofline gables');
});

test('wave 3 (F4, R-wv2-b2): Waverley Bridge parapet is one continuous coping graded with the deck, nothing standing above it',()=>{
 const built=buildWaverleyFrontage(ground);
 try {
  const ring=ringOf(data.bridges[1].ring),f=bridgeFrame(ring),[a,b]=[f.at(0,.5),f.at(f.length,.5)].sort((p,q)=>p[1]-q[1]),y0=ground.heightAt(...a),y1=ground.heightAt(...b);
  // re-pinned wave 4 (F4, R-wv2-b2: the coping thinner and lower): Waverley Bridge's parapet is its own 0.95 m, not North Bridge's 1.1 m;
  // the same rule, nothing above the coping top and >300 coping-top vertices on it
  const deck=(x:number,z:number)=>y0+(y1-y0)*Math.max(0,Math.min(1,(z-a[1])/(b[1]-a[1]))),H=WAVERLEY_BRIDGE.parapet;
  const struct=built.group.getObjectByName('waverley-frontage-structure') as THREE.Mesh,col=struct.geometry.getAttribute('color');
  const cope=rgb(BRIDGE_COLOURS.coping).map(v=>v.toFixed(3)).join(',');
  let parapet=0,top=0;
  for(const [i,v] of positions(struct).entries()){
   if(!(inRing(v.x,v.z,ring)||edgeDist(v.x,v.z,ring)<.6))continue;
   const over=v.y-deck(v.x,v.z);if(over<.3||over>3)continue;parapet++;
   assert.ok(over<=H+1e-6,`parapet part ${over.toFixed(3)} m over the deck at ${v.x.toFixed(1)},${v.z.toFixed(1)}: above the coping`);
   if(Math.abs(over-H)<1e-6&&[col.getX(i),col.getY(i),col.getZ(i)].map(c=>c.toFixed(3)).join(',')===cope)top++;
  }
  assert.ok(parapet>2000&&top>300,`${parapet} parapet vertices, ${top} on the graded coping top`);
 } finally {built.dispose();}
});

test('wave 3 (F3, F6, R-wv1-a): shadowed inner girders and soffits, rusticated piers capped just over the parapet (wave 7), a cream coping on navy posts',()=>{
 const g=northStructure().geometry,col=g.getAttribute('color'),marked=g.getAttribute('northBridgeDeck'),p=g.getAttribute('position');
 const key=(i:number)=>[col.getX(i),col.getY(i),col.getZ(i)].map(v=>v.toFixed(3)).join(','),want=(h:number)=>rgb(h).map(v=>v.toFixed(3)).join(',');
 const count=(h:number,from:number,to:number,arch:boolean)=>{let n=0;for(let i=from;i<to;i++)if((marked.getX(i)>0)===arch&&key(i)===want(h))n++;return n;};
 const nb=frontageOf().northBridge;
 assert.ok(count(0x747a80,0,p.count,true)+count(0x83878a,0,p.count,true)>10000,'shadowed steel under the arches');
 // wave 10 re-pin (deliberate, same threshold; frontage baseline 9ae434f3 F3: the parapet read grey with navy posts where R-wv2-a2 shows
 // mid-blue framing round pale panels): the posts and frame now NORTH_PARAPET.frame, not navy 0x2a3b5a
 assert.ok(count(0xeee8d6,nb.archEnd,p.count,false)>500&&count(NORTH_PARAPET.frame,nb.archEnd,p.count,false)>500,'a cream coping and blue posts');
 assert.equal(count(0xb6bfc0,nb.archEnd,p.count,false),0,'no cool grey coping');
 for(const [k,pier] of (nb.piers as {bottom:number;caps:{deck:number;crown:number;spring:number}[];vertices:readonly [number,number]}[]).entries()){
  const ys:number[]=[];for(let i=pier.vertices[0];i<pier.vertices[1];i++)ys.push(p.getY(i));
  const levels=new Set(ys.map(y=>y.toFixed(2))),top=Math.max(...ys);
  assert.ok(levels.size>=(top-pier.bottom)/.64,`pier ${k}: ${levels.size} distinct levels over ${(top-pier.bottom).toFixed(1)} m, not coursed`);
  for(const c of pier.caps){
   // wave 7 re-pin (F3, frontage baseline 8965d8d0, two waves running: the pier tops rose as square posts over the parapet; R-wv1-a shows
   // them stopping at about parapet height under a modest cap): the crown 0.02-0.42 m over the parapet (was 0.8-1.2), the same 0.4 m band
   // re-pinned W55 (the owner's ruling of 2026-12-29: the photo wins on North Bridge's pier tops: R-wv2-c2 and R-wv1-a stand them 0.55-0.72 m over the parapet): 0.02-0.42 to 0.5-0.9, the same 0.4 m band
   const proud=c.crown-c.deck-NORTH_BRIDGE.parapet;assert.ok(proud>.5&&proud<.9,`pier ${k} capped ${proud.toFixed(2)} m over its parapet`);
   if(c.spring-.5>pier.bottom)assert.ok(ys.some(y=>Math.abs(y-c.spring)<1e-4),`pier ${k}: a capital at the springing, ${c.spring.toFixed(2)} m`);
  }
 }
});

test('wave 3 (F4, R-wv2-b, R-wv1-a3): Waverley Bridge deck at its measured height, the parapet over the shed glazing',()=>{
 const mesh=realScene().group.getObjectByName('waverley-bridge-decks') as THREE.Mesh,p=mesh.geometry.getAttribute('position'),wb=ringOf(data.bridges[1].ring);
 const ridge=WAVERLEY_ROOF_PROFILE.gutter+WAVERLEY_ROOF_PROFILE.rise;
 for(const [x,z] of wb){
  const top=Math.max(...Array.from({length:p.count},(_,i)=>i).filter(i=>Math.hypot(p.getX(i)-x,p.getZ(i)-z)<.001).map(i=>p.getY(i)));
  assert.ok(top>8.3&&top<10.3,`deck ${top.toFixed(2)} m at ${x.toFixed(1)},${z.toFixed(1)} (centreline probe 9.9 north to 8.7 south)`);
  if(Math.abs(z-70)<4)assert.ok(top+1.6>ridge,`the wv-waverley-bridge-east eye (deck + 1.6 m) ${(top+1.6).toFixed(2)} m over the ${ridge} m ridge`);
 }
});

test('wave 4 (F4 from the Mound, R-wv2-b; HES LB30270): 7-column support lines of octagonal columns, a 1.6 m girder band, a dark soffit, a thin low coping',()=>{
 const g=northStructure().geometry,col=g.getAttribute('color'),p=g.getAttribute('position'),wb=frontageOf().waverleyBridge,f=wb.frame;
 const key=(i:number)=>[col.getX(i),col.getY(i),col.getZ(i)].map(v=>v.toFixed(3)).join(','),want=(h:number)=>rgb(h).map(v=>v.toFixed(3)).join(',');
 const counts=extra.waverleyBridgeColumns.map(l=>l.cols.length);
 assert.ok(counts.every(n=>n>=5&&n<=7)&&counts.includes(7),`columns per support line ${counts} (HES: 7 per span, where the islands seat them)`);
 const ring=ringOf(data.bridges[1].ring);
 // each column is octagonal: at mid-height eight distinct facet corners round its centre, none of them a square box's four
 for(const c of wb.columns as {x:number;z:number;bottom:number;top:number}[]){
  const angles=new Set<string>();
  // re-pinned wave 8 (F4, frontage baseline 8b85c035: the columns read as heavy clusters from the Mound; R-wv2-b): the shafts slimmed to
  // 0.12-0.15 m to the facets and a line's rear columns to 0.6 of that, so the facet corners are sought from 0.07 m (was 0.15); still eight
  for(let i=0;i<p.count;i++){const dx=p.getX(i)-c.x,dz=p.getZ(i)-c.z,r=Math.hypot(dx,dz);if(r>.07&&r<.32&&p.getY(i)>c.bottom+.9&&p.getY(i)<c.top-.42)angles.add(((Math.atan2(dz,dx)+2*Math.PI)%(2*Math.PI)).toFixed(2));}
  assert.ok(angles.size>=8,`column at ${c.x.toFixed(1)},${c.z.toFixed(1)}: ${angles.size} facet corners on its shaft`);
 }
 // the girder band and the dark soffit along the whole bridge, both sides
 const girder=want(WAVERLEY_BRIDGE.colour.girder),soffit=want(WAVERLEY_BRIDGE.colour.soffit),cope=want(BRIDGE_COLOURS.coping);
 let dark=0,copes=0;const near=(x:number,z:number)=>inRing(x,z,ring)||edgeDist(x,z,ring)<.6;
 const tops:number[]=[];
 for(let i=0;i<p.count;i++){const x=p.getX(i),z=p.getZ(i);if(!near(x,z))continue;const k=key(i);
  if(k===soffit)dark++;
  if(k===cope)copes++,tops.push(p.getY(i));}
 assert.ok(dark>=40,`${dark} dark soffit vertices under Waverley Bridge`);
 // the coping: a 7 cm slab (its top and underside levels pair up 0.07 m apart over the deck's grade)
 const levels=[...new Set(tops.map(y=>y.toFixed(3)))].map(Number).sort((a,b)=>a-b);
 assert.ok(levels.some(y=>levels.some(u=>Math.abs(u-y-WAVERLEY_BRIDGE.coping)<1e-3)),'a coping 0.07 m thick');
 assert.ok(copes>300);
 const band=Array.from({length:p.count},(_,i)=>i).filter(i=>key(i)===girder&&near(p.getX(i),p.getZ(i)));
 assert.ok(band.length>500,`${band.length} girder-band vertices`);
 // lead fix (scorer w4-bridges p1): the cross-heads stay inside the girders' depth, nothing in girder or soffit paint hangs below a column cap
 for(const c of wb.columns as {x:number;z:number;top:number}[])for(const i of band)if(Math.hypot(p.getX(i)-c.x,p.getZ(i)-c.z)<1.2)
  assert.ok(p.getY(i)>=c.top-.05,`girder paint ${(c.top-p.getY(i)).toFixed(2)} m below the column cap at ${c.x.toFixed(1)},${c.z.toFixed(1)}`);
 assert.ok(rgb(WAVERLEY_BRIDGE.colour.girder).every((v,k)=>v>=rgb(WAVERLEY_BRIDGE.colour.soffit)[k]*4),'a light girder over a dark soffit (R-wv2-b)');
 const s=[0,.25,.5,.75,1].map(k=>f.at(f.length*k,0));
 for(const q of s){const ys=band.filter(i=>Math.hypot(p.getX(i)-q[0],p.getZ(i)-q[1])<2.5).map(i=>p.getY(i));
  assert.ok(ys.length>0&&Math.max(...ys)-Math.min(...ys)>WAVERLEY_BRIDGE.girder-.1,`girder band ${ys.length?(Math.max(...ys)-Math.min(...ys)).toFixed(2):'missing'} m deep at ${q[0].toFixed(1)},${q[1].toFixed(1)}`);}
});

test('wave 4 (F3, R-wv1-a): the North Bridge arcade is open, its spandrel plate one girder in; the piers\' cores, seen through the arches, are dark',()=>{
 const g=northStructure().geometry,col=g.getAttribute('color'),p=g.getAttribute('position'),nb=frontageOf().northBridge;
 const key=(i:number)=>[col.getX(i),col.getY(i),col.getZ(i)].map(v=>v.toFixed(3)).join(','),want=(h:number)=>rgb(h).map(v=>v.toFixed(3)).join(',');
 const f=nb.frame,sides=[f.west,f.east] as Pt[][],fromSide=(x:number,z:number)=>Math.min(...sides.map(l=>Math.min(...l.slice(1).map((q,i)=>segDist(x,z,l[i],q)))));
 let plates=0;
 for(let i=0;i<nb.archEnd;i++)if(key(i)===want(NORTH_ARCADE.void)){plates++;// wave 6 re-pin: the plate's colour (was 0x3e4744), same place and floor
 const d=fromSide(p.getX(i),p.getZ(i));assert.ok(d>2,`a spandrel plate vertex ${d.toFixed(2)} m from the elevation: in the outer girder's plane`);}
 assert.ok(plates>500,`${plates} spandrel plate vertices`);
 const dark=new Set(NORTH_PIER.core.map(want));// wave 6 re-pin: the core's greys (were the brown 0x675d53..0x585048), same count floor
 for(const [k,pier] of (nb.piers as {vertices:readonly [number,number]}[]).entries()){let n=0;for(let i=pier.vertices[0];i<pier.vertices[1];i++)if(dark.has(key(i)))n++;
  assert.ok(n>=24,`pier ${k}: ${n} dark core vertices`);}
});

test('wave 4 steps (R-wv1-d2, R-wv1-a3): a glazed canopy on transverse beams with a dense pane grid, wide trees, stepped escalators with comb plates, slim newels, the mall entrance frontage at the head, a buff ashlar east wall with shopfronts, pavilions on the mall terrace',()=>{
 const fr=frontageOf(),st=fr.steps,f=st.frame,treads=st.treads as {s0:number;s1:number;y:number;flight:boolean}[],flights=st.flights as {s0:number;s1:number}[];
 // R-wv1-d2: a continuous glazed roof, its panes at most 1.2 m long and 0.9 m across, a transverse beam at every knot
 const grid=st.grid as {along:number;across:number;beams:number};
 assert.ok(grid&&grid.across<=1.2&&f.length/grid.across>=40,`pane bars every ${grid?.across} m along`);
 assert.ok(grid.along<=.9,`pane bars every ${grid.along?.toFixed(2)} m across`);assert.ok(grid.beams>=(st.canopy as unknown[]).length-1,'a transverse beam at every knot');
 // the trees splay their arms at least 2 m across the strip to carry the roof
 for(const t of st.trees as {reach:number}[])assert.ok(t.reach>=2,`tree arms reach ${t.reach?.toFixed(2)} m across`);
 // escalators: a stepped tread on every flight step of both units, and a comb plate at the head and foot of each unit on every flight
 const esc=st.escalator as {steps:number;combs:number;newel:number};
 const steps=treads.filter(t=>t.flight).length;
 assert.ok(esc&&esc.steps===2*steps,`${esc?.steps} escalator steps for ${steps} flight steps`);
 assert.equal(esc.combs,4*flights.length);
 assert.ok(esc.newel<=.4,`newel radius ${esc.newel} m: slim, not a hoop (the scorer saw large white hoops)`);
 // the head: on the steps' side the mall's entrance frontage, one storey of grey cladding round a doorway under a fascia
 const wall=stepsWall(),wp=wall.geometry.getAttribute('position'),wc=wall.geometry.getAttribute('color'),inward=st.wall.inward as number;
 let headTop=-Infinity;
 for(let i=0;i<wp.count;i++){const x=wp.getX(i),z=wp.getZ(i),p=f.at(2,0),q=f.at(2,1),t=((x-p[0])*(q[0]-p[0])+(z-p[1])*(q[1]-p[1]))/((q[0]-p[0])**2+(q[1]-p[1])**2);
  // wave 5 re-pin (deliberate, same bounds): the entrance storey's steps face is now warm timber panels (STEPS_COLOURS.headTimber;
  // R-wv1-d2 shows timber where the grey tile stood), so the storey is found by those colours; its height limits are unchanged
  if(Math.hypot(x-p[0]-t*(q[0]-p[0]),z-p[1]-t*(q[1]-p[1]))<.8&&t>inward*.5&&STEPS_COLOURS.headTimber.map(h=>rgb(h)).some(c=>Math.abs(c[0]-wc.getX(i))<1e-3&&Math.abs(c[1]-wc.getY(i))<1e-3))headTop=Math.max(headTop,wp.getY(i));}
 // one storey round the entrance, and no higher: above it stands in plain sight of Princes Street (R-wv2-b3)
 assert.ok(headTop>treads[0].y+2.4&&headTop<=fr.mall.roof+3+1e-6,`the entrance frontage reaches ${(headTop-treads[0].y).toFixed(2)} m over the landing`);
 const ent=st.entrance as {s0:number;s1:number;y:number};
 assert.ok(ent&&ent.s0>=0&&ent.s1<=treads[0].s1+.5&&ent.s1-ent.s0>=2&&Math.abs(ent.y-treads[0].y)<1e-6,'the mall entrance opens off the head landing');
 // pass 2 (scorer): a door pair 2.5-3 m high, not a full-height slab; the newels slim; comb plates grooved; at night the entrance storey
 // pooled from fascia downlights (pool x = 3 s, so pools every 1.33 m) rather than a 4 m wash
 const e2=ent as unknown as {doorHeight:number};assert.ok(e2.doorHeight>=2.5&&e2.doorHeight<=3,`door ${e2.doorHeight} m`);
 assert.ok(esc.newel<=.3,'slim newels');
 {const sp=wall.geometry.getAttribute('stepsPool');let remapped=0;for(let i=0;i<sp.count;i++){const x=wp.getX(i),z=wp.getZ(i),p=f.at(sp.getX(i)/3,0);if(Math.abs(Math.hypot(p[0]-x,p[1]-z)-.19)<.1&&sp.getX(i)/3<st.wall.glassTo&&sp.getX(i)>3.5)remapped++;}
  assert.ok(remapped>50,`${remapped} entrance-storey vertices pooled from the fascia`);}
 // pass 3 (scorer): the pools fade within about 1.2 m of the fascia (depth at least 3 there, so the shader's exp(-depth/3.2) is under a
 // third), not full-height stripes; the fascia panel glows whole at night (pool centre, no depth)
 {const sp=wall.geometry.getAttribute('stepsPool'),F0=treads[0].y+2.85;let whole=0,checked=0,landingPlinths=0;
  for(let i=0;i<sp.count;i++){if(sp.getX(i)===2&&Math.abs(sp.getY(i)-3.2)<1e-5)whole++;// lead, pass 3: the panel's glow capped (it clipped at depth 0)
   const p=f.at(sp.getX(i)/3,0);if(sp.getX(i)>3.5&&sp.getX(i)/3<st.wall.glassTo&&Math.abs(Math.hypot(p[0]-wp.getX(i),p[1]-wp.getZ(i))-.19)<.1&&wp.getY(i)<F0-.1){checked++;const at12=(sp.getY(i)-.3)/(F0-wp.getY(i))*1.2;assert.ok(at12>=2.8,`pool depth ${at12.toFixed(2)} at 1.2 m under the fascia`);}}
  // lead, pass 3: a plinth on a landing is the landing's dark slab, not a pale stone threshold before the mall door
  {const sp2=northStructure().geometry,P2=sp2.getAttribute('position'),C2=sp2.getAttribute('color'),pv=rgb(STEPS_COLOURS.paving);
   for(const pl of st.plinths as {s0:number;s1:number;t0:number;t1:number;y:number}[]){if(!treads.some(t=>!t.flight&&Math.abs(t.s0-pl.s0)<1e-9&&Math.abs(t.s1-pl.s1)<1e-9))continue;
    const c=f.at((pl.s0+pl.s1)/2,(pl.t0+pl.t1)/2);let pav=false;
    for(let i=0;i<P2.count&&!pav;i++)if(Math.abs(P2.getY(i)-pl.y)<1e-4&&Math.hypot(P2.getX(i)-c[0],P2.getZ(i)-c[1])<4&&Math.abs(C2.getX(i)-pv[0])<1e-3&&Math.abs(C2.getY(i)-pv[1])<1e-3)pav=true;
    assert.ok(pav,`landing plinth at s ${pl.s0.toFixed(1)} in the landing's paving`);landingPlinths++;}
   assert.ok(landingPlinths>0,'a plinth on a landing');}
  assert.ok(whole>=8,`${whole} fascia vertices lit whole`);assert.ok(checked>=2,`${checked} storey vertices under the fascia`);}
 // R-wv1-d2: the east wall down the cutting is pale buff ashlar, shopfronts at its foot, never above Princes Street
 const ash=new THREE.Color(STEPS_COLOURS.ashlar),hsl={h:0,s:0,l:0};ash.getHSL(hsl,THREE.SRGBColorSpace);
 assert.ok(hsl.h>=30/360&&hsl.h<=50/360&&hsl.l>=.6&&hsl.s<=.45,`ashlar ${STEPS_COLOURS.ashlar.toString(16)} reads pale buff`);
 const lin=st.lining as {top:number;shopfronts:number;area:number};
 assert.ok(lin&&lin.top<=treads[0].y,'the lining stays below Princes Street');assert.ok(lin.shopfronts>=3,`${lin?.shopfronts} shopfronts`);assert.ok(lin.area>=200,`${lin?.area.toFixed(0)} m2 of ashlar`);
 // R-wv1-a3: pavilions stand on the terrace's lawn, inside the outline and off its inner rings
 const mall=fr.mall,ring=ringOf(extra.princesMall.ring),holes=extra.princesMall.holes.map(ringOf);
 // re-pinned wave 12 (F4, both frontage scorers on 90b121cd: from the Mound the 2015 beach huts read as buses parked on the roof; R-wv2-b
 // and R-wv2-b2 show none): the marquee alone stands on the lawn (was >= 6 with the huts); the placement rules below are unchanged
 assert.equal((mall.pavilions as unknown[])?.length,1,'the marquee on the terrace');
 for(const p of mall.pavilions as {x:number;z:number;h:number}[]){assert.ok(inRing(p.x,p.z,ring)&&!holes.some(h=>inRing(p.x,p.z,h)));assert.ok(p.h>=2&&p.h<=4.5);}
});

test('wave 5 (F4 from the Mound, R-wv2-b): a pale stone band over a shallower tan girder band, both elevations leaning to the light; slim dark columns',()=>{
 const g=northStructure().geometry,col=g.getAttribute('color'),p=g.getAttribute('position'),n=g.getAttribute('normal'),sun=g.getAttribute('bridgeSun'),wb=frontageOf().waverleyBridge,f=wb.frame,W=WAVERLEY_BRIDGE;
 const key=(i:number)=>[col.getX(i),col.getY(i),col.getZ(i)].map(v=>v.toFixed(3)).join(','),want=(h:number)=>rgb(h).map(v=>v.toFixed(3)).join(',');
 const ring=ringOf(data.bridges[1].ring),near=(x:number,z:number)=>inRing(x,z,ring)||edgeDist(x,z,ring)<.6;
 const panel=want(BRIDGE_COLOURS.panel),girder=want(W.colour.girder);
 const a=f.at(f.length/2,0),c=f.at(f.length/2,1),across=[c[0]-a[0],c[1]-a[1]].map(v=>v/Math.hypot(c[0]-a[0],c[1]-a[1]));
 // every outward-facing (west or east) girder and parapet-stone face takes W.lean extra sun (girder or stone): lit as the photo's sunlit elevation,
 // not the noon shade; its normal stays upright (the sky and the moon light it as a plain face: scorer w5 p1)
 let leaned=0,flat=0;
 // wave 13: the parapet's outward faces are now the skin (WAVERLEY_PARAPET_SKIN), its stone, panel and lit margins leaning as the stone
 // did (its shade margins stay unlit by design, as the wave-12 recesses did); the hidden prism faces behind it are no longer drawn. Its
 // stone is the balustrade's tone, which the abutment's parapets (wave 12) also carry, so only its panels and lit margins are counted
 const skin=new Set([WAVERLEY_PARAPET_SKIN.panel,WAVERLEY_PARAPET_SKIN.lit].map(want));
 for(let i=0;i<p.count;i++){const k=key(i);if((k!==girder&&k!==panel&&!skin.has(k))||!near(p.getX(i),p.getZ(i)))continue;
  const m=f.at(f.length/2,.5),west=(p.getX(i)-m[0])*across[0]+(p.getZ(i)-m[1])*across[1]<0;
  const h=(n.getX(i)*across[0]+n.getZ(i)*across[1])*(west?-1:1);if(edgeDist(p.getX(i),p.getZ(i),ring)>.6||h<.5)continue;
  const lean=k===girder?W.lean.girder:W.lean.stone;assert.ok(Math.abs(n.getY(i))<1e-6,'an upright normal');if(Math.abs(sun.getX(i)-lean)<1e-6)leaned++;else flat++;}
 assert.ok(leaned>1000&&flat===0,`${leaned} outward vertices with extra sun, ${flat} without`);
 // the stone cornice: panel stone down to W.cornice under the deck at the elevation, so the pale band (cornice to coping) is at least 1.4
 // times the tan girder band showing under it (R-wv2-b MEASURED: about 44 px of parapet over 20 px of girder)
 assert.ok((W.parapet+W.cornice)/(W.girder-W.cornice)>=1.4,'pale band over girder band');
 for(const q of [.2,.5,.8].flatMap(k=>[f.at(f.length*k,0),f.at(f.length*k,1)])){
  const ys=Array.from({length:p.count},(_,i)=>i).filter(i=>key(i)===panel&&Math.hypot(p.getX(i)-q[0],p.getZ(i)-q[1])<1.5).map(i=>p.getY(i));
  const gy=Array.from({length:p.count},(_,i)=>i).filter(i=>key(i)===girder&&Math.hypot(p.getX(i)-q[0],p.getZ(i)-q[1])<1.5).map(i=>p.getY(i));
  assert.ok(ys.length&&gy.length,'stone and girder at the elevation');
  const drop=Math.max(...gy)-Math.min(...ys);assert.ok(drop>W.cornice-.1,`the stone reaches ${drop.toFixed(2)} m down the girder at ${q[0].toFixed(1)},${q[1].toFixed(1)}`);
 }
 // the columns: dark (recessive under the deck) and slim, every shaft facet within 0.25 m of its centre at mid-height
 assert.ok(rgb(BRIDGE_COLOURS.column).every(v=>v<.32),'a dark column paint');
 for(const cl of wb.columns as {x:number;z:number;bottom:number;top:number}[]){const mid=(cl.bottom+cl.top)/2;
  for(let i=0;i<p.count;i++){if(Math.abs(p.getY(i)-mid)>1)continue;const r=Math.hypot(p.getX(i)-cl.x,p.getZ(i)-cl.z);if(r<.5)assert.ok(r<.25,`a shaft facet ${r.toFixed(2)} m out`);}}
});

test('wave 5 (F3, R-wv1-a): the third arch opens on a dark (not black) shade, the south abutment\'s face toward the span, its full height',()=>{
 const g=northStructure().geometry,col=g.getAttribute('color'),p=g.getAttribute('position'),nb=frontageOf().northBridge,f=nb.frame;
 const shade=rgb(0x3e3732).map(v=>v.toFixed(3)).join(','),key=(i:number)=>[col.getX(i),col.getY(i),col.getZ(i)].map(v=>v.toFixed(3)).join(',');
 const s=NORTH_BRIDGE.spans[2][1],abut=(nb.piers as {bottom:number;top:number}[]).at(-1)!,a=f.at(s,0),c=f.at(s,1);
 const ys:number[]=[];
 for(let i=0;i<nb.archEnd;i++)if(key(i)===shade){assert.ok(segDist(p.getX(i),p.getZ(i),a,c)<.6,'the shade lies on the abutment\'s span face');ys.push(p.getY(i));}
 assert.ok(ys.length>=4,`${ys.length} shade vertices`);
 assert.ok(Math.min(...ys)<=abut.bottom+.01&&Math.max(...ys)>=abut.top-.01,'from the abutment\'s foot to the deck');
});

test('wave 5 p1 fixes: the extra sun is the warm key\'s only, a dark line under the cornice, the arch shade dark but not black',()=>{
 const m=northStructure().material as THREE.MeshLambertMaterial,shader={vertexShader:THREE.ShaderLib.lambert.vertexShader,fragmentShader:THREE.ShaderLib.lambert.fragmentShader,uniforms:{}} as unknown as THREE.WebGLProgramParametersWithUniforms;
 m.onBeforeCompile(shader,undefined as never);
 assert.match(shader.vertexShader,/attribute float bridgeSun/);
 assert.match(shader.fragmentShader,/keyColour\.r-keyColour\.b/,'gated to a warm key: the cool moon adds nothing');
 assert.doesNotMatch(shader.fragmentShader,/hemisphereLight[^\n]*vBridgeSun|vBridgeSun[^\n]*hemisphere/,'never the sky light');
 // the shadow line: soffit-dark vertices on each elevation at the cornice's foot
 const g=northStructure().geometry,col=g.getAttribute('color'),p=g.getAttribute('position'),wb=frontageOf().waverleyBridge,f=wb.frame,W=WAVERLEY_BRIDGE;
 const dark=rgb(W.colour.soffit).map(v=>v.toFixed(3)).join(','),key=(i:number)=>[col.getX(i),col.getY(i),col.getZ(i)].map(v=>v.toFixed(3)).join(',');
 const ring=ringOf(data.bridges[1].ring),girder=rgb(W.colour.girder).map(v=>v.toFixed(3)).join(',');
 for(const q of [f.at(f.length*.3,0),f.at(f.length*.6,1)]){
  const near=(i:number)=>Math.hypot(p.getX(i)-q[0],p.getZ(i)-q[1])<1.5&&edgeDist(p.getX(i),p.getZ(i),ring)<.3&&!inRing(p.getX(i),p.getZ(i),ring);
  const top=Math.max(...Array.from({length:p.count},(_,i)=>i).filter(i=>key(i)===girder&&near(i)).map(i=>p.getY(i)));
  assert.ok(Array.from({length:p.count},(_,i)=>i).some(i=>key(i)===dark&&near(i)&&Math.abs(p.getY(i)-(top-W.cornice+.02))<.03),`a shadow line under the cornice at ${q.map((v:number)=>v.toFixed(1))}`);
 }
 assert.ok(rgb(0x3e3732).every(v=>v>.02),'the arch shade is not black');
});

test('wave 6 (F3, R-wv1-a): weathered grey piers with a projecting dressed cap, and a grey-green plate over every arcade head',()=>{
 const g=northStructure().geometry,col=g.getAttribute('color'),p=g.getAttribute('position'),n=g.getAttribute('normal'),nb=frontageOf().northBridge,f=nb.frame;
 const key=(i:number)=>[col.getX(i),col.getY(i),col.getZ(i)].map(v=>v.toFixed(3)).join(','),want=(h:number)=>rgb(h).map(v=>v.toFixed(3)).join(',');
 // grey, not brown: no channel of a pier stone more than 6 % of the brightest above the bluest
 for(const h of [...NORTH_PIER.stone,...NORTH_PIER.core,NORTH_PIER.dressing]){const [r,gg,b]=[h>>16,h>>8&255,h&255];assert.ok(r-b<=.1*Math.max(r,gg,b),`pier stone ${h.toString(16)} is grey`);}
 const stones=new Set(NORTH_PIER.stone.map(want));
 for(const [k,pier] of (nb.piers as {vertices:readonly [number,number];caps:{deck:number;crown:number}[]}[]).entries()){
  const tones=new Set<string>();for(let i=pier.vertices[0];i<pier.vertices[1];i++)if(stones.has(key(i)))tones.add(key(i));
  assert.ok(tones.size>=3,`pier ${k}: ${tones.size} stone tones, weathered rather than two-tone`);
  // the cap: a dressed cornice under the crown, proud of the shaft, and no more than a metre of crown over the parapet
  for(const c of pier.caps){const ys:number[]=[];for(let i=pier.vertices[0];i<pier.vertices[1];i++)if(key(i)===want(NORTH_PIER.dressing))ys.push(p.getY(i));
   assert.ok(ys.some(y=>Math.abs(y-(c.crown-NORTH_PIER.blocking))<1e-4),`pier ${k}: a dressed cornice under the blocking course`);
   assert.ok(c.crown-c.deck-NORTH_BRIDGE.parapet<=.9,`pier ${k}: crown ${(c.crown-c.deck-NORTH_BRIDGE.parapet).toFixed(2)} m over the parapet`);}
 }
 // the fill: on each elevation, facing out, within 0.2 m of the outer girder's plane, under the deck
 const fill=want(NORTH_ARCADE.fill),m=f.at(f.length/2,.5),a=f.at(f.length/2,0),c=f.at(f.length/2,1),across=[c[0]-a[0],c[1]-a[1]].map(v=>v/Math.hypot(c[0]-a[0],c[1]-a[1]));
 let west=0,east=0;
 for(let i=0;i<nb.archEnd;i++){if(key(i)!==fill)continue;const side=(p.getX(i)-m[0])*across[0]+(p.getZ(i)-m[1])*across[1]<0?-1:1;
  assert.ok((n.getX(i)*across[0]+n.getZ(i)*across[1])*side>.9,'the fill faces out of its elevation');
  if(side<0)west++;else east++;}
 assert.ok(west>200&&east>200,`${west} west and ${east} east fill vertices`);
 // lit as the photo reads it, not in the west face's sky-only shade: every fill vertex takes NORTH_ARCADE.lean of extra sun (bridgeSun)
 {const sun=g.getAttribute('bridgeSun');for(let i=0;i<nb.archEnd;i++)if(key(i)===fill)assert.ok(Math.abs(sun.getX(i)-NORTH_ARCADE.lean)<1e-6,'the fill takes the extra sun');}
 assert.ok(rgb(NORTH_ARCADE.fill).every((v,k)=>v>=rgb(NORTH_ARCADE.void)[k]*2),'a lit plate over darker voids');
 const [r,gg,b]=rgb(NORTH_ARCADE.fill);assert.ok(gg>=r&&gg>=b-.03,'grey-green, not navy');
});

test('wave 6 (F4, R-wv2-b): a dark shade under Waverley Bridge on its west elevation, from the girders to under the ground, facing west only',()=>{
 const fr=frontageOf(),wb=fr.waverleyBridge,shade=wb.shade as {panels:{a:Pt;c:Pt;top:[number,number];bottom:[number,number]}[];outward:[number,number,number]};
 const mesh=realScene().parts.buildings.getObjectByName('waverley-bridge-shade') as THREE.Mesh,mat=mesh.material as THREE.MeshBasicMaterial;
 // wave 7 re-pin (lead, on the p1 score: deep shade, not black; the platforms and kiosk read through it): opacity at least 0.6 (was 0.75)
 assert.ok(mat.transparent&&!mat.depthWrite&&mat.side===THREE.FrontSide&&mat.opacity>=.6&&mat.color.getHex()===0,'a dark translucent one-sided veil that writes no depth');
 assert.ok(shade.panels.length>=20,`${shade.panels.length} panels along the bridge`);
 const f=wb.frame,ring=ringOf(data.bridges[1].ring);
 for(const q of shade.panels){for(const pt of [q.a,q.c])assert.ok(inRing(pt[0],pt[1],ring)||edgeDist(pt[0],pt[1],ring)<.05,'on the deck\'s plan');
  assert.ok(Math.abs(edgeDist(q.a[0],q.a[1],[...f.west])-WAVERLEY_BRIDGE_SHADE.inset)<.05,'just in from the west edge');
  for(const k of [0,1])assert.ok(q.top[k]>q.bottom[k],'a panel with height');}
 // its top at the girders' underside (the fascia's bottom flange): the girder band and the parapet stay unveiled
 const sg=northStructure().geometry,sp=sg.getAttribute('position'),sc=sg.getAttribute('color'),flange=rgb(WAVERLEY_BRIDGE.colour.flange);
 for(const q of shade.panels.filter((_,k)=>k%5===2)){let low=Infinity;
  for(let i=0;i<sp.count;i++)if(Math.hypot(sp.getX(i)-q.a[0],sp.getZ(i)-q.a[1])<1.2&&[sc.getX(i),sc.getY(i),sc.getZ(i)].every((v,k)=>Math.abs(v-flange[k])<1e-3))low=Math.min(low,sp.getY(i));
  assert.ok(Number.isFinite(low)&&Math.abs(q.top[0]-low)<.1,`veil top ${q.top[0].toFixed(2)} at the girder underside ${low.toFixed(2)}`);}
 const pos=mesh.geometry.getAttribute('position'),nor=mesh.geometry.getAttribute('normal');
 for(let i=0;i<pos.count;i++)assert.ok(nor.getX(i)*shade.outward[0]+nor.getZ(i)*shade.outward[2]>.99,'faces west');
 // every column stands east of the veil, so the Mound sees it in the shade
 const west=[...f.west] as Pt[];
 for(const c of wb.columns as {x:number;z:number}[]){const d=Math.min(...west.slice(1).map((q,i)=>segDist(c.x,c.z,west[i],q)));
  assert.ok(d>=WAVERLEY_BRIDGE_SHADE.inset+WAVERLEY_BRIDGE_COLUMN.reach,`a column ${d.toFixed(2)} m in from the west edge, behind the veil`);}
 // p1 score fix: no hard end in the Mound view; the veil fades in over WAVERLEY_BRIDGE_SHADE.feather from each drawn end
 {const al=mesh.geometry.getAttribute('shadeAlpha'),west=[...f.west] as Pt[];const along=(i:number)=>{const x=pos.getX(i),z=pos.getZ(i);let best=Infinity,acc=0,at=0;
   for(let k=1;k<west.length;k++){const a=west[k-1]!,b=west[k]!,dx=b[0]-a[0],dz=b[1]-a[1],L=Math.hypot(dx,dz),u=Math.max(0,Math.min(1,((x-a[0])*dx+(z-a[1])*dz)/(L*L))),d=Math.hypot(x-a[0]-u*dx,z-a[1]-u*dz);if(d<best){best=d;at=acc+u*L;}acc+=L;}return at;};
  const ss=Array.from({length:pos.count},(_,i)=>along(i)),lo=Math.min(...ss),hi=Math.max(...ss);
  for(let i=0;i<pos.count;i++){const e=Math.min(ss[i]!-lo,hi-ss[i]!);
   if(e<.05)assert.ok(al.getX(i)<1e-6,`a veil end at alpha ${al.getX(i)}`);
   if(e>=WAVERLEY_BRIDGE_SHADE.feather+.5)assert.ok(Math.abs(al.getX(i)-1)<1e-6,'whole inside the feather');
   else assert.ok(al.getX(i)<=e/WAVERLEY_BRIDGE_SHADE.feather+.1,`alpha ${al.getX(i).toFixed(2)} ${e.toFixed(2)} m from the end`);}}
 // a veil, and never a black wall: it must not hide all of what stands behind it
 assert.ok(WAVERLEY_BRIDGE_SHADE.opacity<.95);
});

test('wave 7 (F3, R-wv1-a): the piers stop at about parapet height under a modest cap, their faces rusticated by dark joints, bed and perpend',()=>{
 const g=northStructure().geometry,col=g.getAttribute('color'),p=g.getAttribute('position'),n=g.getAttribute('normal'),nb=frontageOf().northBridge,f=nb.frame;
 const key=(i:number)=>[col.getX(i),col.getY(i),col.getZ(i)].map(v=>v.toFixed(3)).join(','),joint=rgb(NORTH_PIER.jointColour).map(v=>v.toFixed(3)).join(',');
 assert.ok(rgb(NORTH_PIER.jointColour).every((v,k)=>v<Math.min(...NORTH_PIER.stone.map(h=>rgb(h)[k]))),'the joints darker than every course');
 const a=f.at(f.length/2,0),c=f.at(f.length/2,1),across=[c[0]-a[0],c[1]-a[1]].map(v=>v/Math.hypot(c[0]-a[0],c[1]-a[1]));
 for(const [k,pier] of (nb.piers as {bottom:number;vertices:readonly [number,number];caps:{deck:number;crown:number}[]}[]).entries()){
  // re-pinned W55 (the owner's ruling of 2026-12-29: the photo wins on North Bridge's pier tops: R-wv2-c2 and R-wv1-a stand them 0.55-0.72 m over the parapet): under 0.2 to 0.55-0.75
  for(const cp of pier.caps)assert.ok(cp.crown-cp.deck-NORTH_BRIDGE.parapet>.55&&cp.crown-cp.deck-NORTH_BRIDGE.parapet<.75,`pier ${k}: crown ${(cp.crown-cp.deck-NORTH_BRIDGE.parapet).toFixed(2)} m over the parapet`);
  // on each outward face: a bed joint under every course but the first, and perpends (vertical joint faces taller than wide)
  let beds=0,perps=0,inward=0;const levels=new Set<string>();
  for(let i=pier.vertices[0];i<pier.vertices[1];i+=4){if(key(i)!==joint)continue;
   const out=Math.abs(n.getX(i)*across[0]+n.getZ(i)*across[1]);if(out<.99){inward++;continue;}
   const ys=[0,1,2,3].map(j=>p.getY(i+j)),h=Math.max(...ys)-Math.min(...ys);
   if(Math.abs(h-NORTH_PIER.joint)<1e-3){beds++;levels.add(Math.min(...ys).toFixed(2));}else if(h>.3)perps++;}
  assert.equal(inward,0,`pier ${k}: every joint lies on an outward face`);
  assert.ok(levels.size>=Math.floor((pier.caps[0]!.crown-NORTH_PIER.cornice-NORTH_PIER.blocking-pier.bottom)/.64)-1,`pier ${k}: ${levels.size} bed-joint levels`);
  assert.ok(perps>=2*levels.size,`pier ${k}: ${perps} perpends over ${levels.size} courses`);
 }
});

test('wave 7 (F4, R-wv2-b): a stiffener rhythm on Waverley Bridge\'s girder face, one under every parapet pilaster, a step darker than the web',()=>{
 const g=northStructure().geometry,col=g.getAttribute('color'),p=g.getAttribute('position'),wb=frontageOf().waverleyBridge,f=wb.frame,W=WAVERLEY_BRIDGE;
 const key=(i:number)=>[col.getX(i),col.getY(i),col.getZ(i)].map(v=>v.toFixed(3)).join(','),want=(h:number)=>rgb(h).map(v=>v.toFixed(3)).join(',');
 assert.ok(rgb(W.colour.stiffener).every((v,k)=>v<rgb(W.colour.girder)[k]*.85),'darker than the web');
 const st=want(W.colour.stiffener),centres:number[][]=[];
 for(let i=0;i<p.count;){if(key(i)!==st){i++;continue;}let x=0,z=0;for(let j=0;j<24;j++){x+=p.getX(i+j);z+=p.getZ(i+j);}centres.push([x/24,z/24]);i+=24;}// an obox is 24 vertices
 const pitch=f.length/Math.round(f.length/2.2),count=Math.round(f.length/pitch);
 assert.ok(centres.length>=2*count-2&&centres.length<=2*count+2,`${centres.length} stiffeners for ${count} bays a side`);
 // each one at a pilaster line: its distance along the bridge a whole number of bays
 const w=[...f.west] as Pt[],e=[...f.east] as Pt[];
 for(const [x,z] of centres){const side=Math.min(...w.slice(1).map((q,i)=>segDist(x,z,w[i]!,q)))<Math.min(...e.slice(1).map((q,i)=>segDist(x,z,e[i]!,q)))?0:1;
  let best=Infinity;for(let k=0;k<=count;k++){const q=f.at(k*pitch,side);best=Math.min(best,Math.hypot(q[0]-x,q[1]-z));}
  assert.ok(best<.4,`a stiffener ${best.toFixed(2)} m off its pilaster line`);}
});

test('wave 7 (F4, R-wv2-b): one veil in deep shade, not black; each support line reads as its one slim dark front column, the ones behind it receding',()=>{
 const wb=frontageOf().waverleyBridge,f=wb.frame,S=WAVERLEY_BRIDGE_SHADE;
 // pass 3 (lead, on the p1 score): no second veil; the under-deck in deep shade, so the platforms beyond read through it
 assert.ok(S.opacity<=.7&&!('inner' in (wb.shade as object)),'one veil, lighter than wave 6');
 const west=[...f.west] as Pt[],from=(x:number,z:number)=>Math.min(...west.slice(1).map((q,i)=>segDist(x,z,west[i]!,q)));
 const g=northStructure().geometry,col=g.getAttribute('color'),p=g.getAttribute('position'),key=(i:number)=>[col.getX(i),col.getY(i),col.getZ(i)].map(v=>v.toFixed(3)).join(','),want=(h:number)=>rgb(h).map(v=>v.toFixed(3)).join(',');
 assert.ok(rgb(BRIDGE_COLOURS.deepColumn).every((v,k)=>v>2*rgb(BRIDGE_COLOURS.column)[k]),'the receding columns paler than the front one');
 for(const line of extra.waverleyBridgeColumns){const cs=[...line.cols].sort((a,b)=>from(a[0]!,a[1]!)-from(b[0]!,b[1]!));
  for(const [k,c] of cs.entries()){const tones=new Set<string>();for(let i=0;i<p.count;i++)if(Math.hypot(p.getX(i)-c[0]!,p.getZ(i)-c[1]!)<.3&&p.getY(i)<4)tones.add(key(i));
   assert.ok(tones.has(want(k===0?BRIDGE_COLOURS.column:BRIDGE_COLOURS.deepColumn)),`line s ${line.s.toFixed(1)} column ${k}: ${[...tones]}`);}}
 // the night glow's grade on the veil: full at its foot, none at the girders
 const mesh=realScene().parts.buildings.getObjectByName('waverley-bridge-shade') as THREE.Mesh,cl=mesh.geometry.getAttribute('color');
 assert.ok(cl&&cl.itemSize===3&&(mesh.material as THREE.MeshBasicMaterial).vertexColors,'a per-vertex glow grade');
 let foot=0,top=0;for(let i=0;i<cl.count;i++){const gv=cl.getX(i);if(gv>.999)foot++;else if(gv<1e-6)top++;}
 assert.ok(foot>20&&top>20,`${foot} foot and ${top} top vertices`);
});

test('wave 7 pass 3 (F3, R-wv1-a; F4): North Bridge\'s fascia carries a dark ironwork band with cream lozenges; Waverley Bridge\'s stiffeners stop under the cornice; the piers sooty dark',()=>{
 const g=northStructure().geometry,col=g.getAttribute('color'),p=g.getAttribute('position'),fr=frontageOf(),nb=fr.northBridge,wb=fr.waverleyBridge;
 const key=(i:number)=>[col.getX(i),col.getY(i),col.getZ(i)].map(v=>v.toFixed(3)).join(','),want=(h:number)=>rgb(h).map(v=>v.toFixed(3)).join(',');
 let band=0,loz=0;for(let i=0;i<nb.archEnd;i++){const k=key(i);if(k===want(NORTH_IRONWORK.band))band++;else if(k===want(NORTH_IRONWORK.lozengeColour))loz++;}
 const bays=Math.round(2*nb.frame.length/2.65);
 assert.ok(band>=4*bays*.9&&loz>=8*bays*.9,`${band} band and ${loz} lozenge vertices for about ${bays} bays`);
 assert.ok(NORTH_IRONWORK.high<=-.3&&NORTH_IRONWORK.low>=-NORTH_BRIDGE.deckDepth,'within the fascia, under its mouldings');
 // stiffeners: none above the cornice's underside
 const st=want(WAVERLEY_BRIDGE.colour.stiffener),deck=wb.deck as (q:Pt)=>number;
 for(let i=0;i<p.count;i++)if(key(i)===st)assert.ok(p.getY(i)<=deck([p.getX(i),p.getZ(i)])-WAVERLEY_BRIDGE.cornice+.02,'a stiffener runs up into the cornice');
 // the piers lighter than wave 6's (whose darkest course was 0x53514c), still grey
 // defect fix (pass-3 LAND score): the piers stay sooty dark, as R-wv1-a (~37) and the wave-6 tones: no course above 0x80 in any channel
 assert.ok(NORTH_PIER.stone.every(h=>rgb(h).every(v=>v<=rgb(0x808080)[0])),'sooty dark courses');
 // defect fix: and no extra sun on them (bridgeSun 0 on every pier stone vertex)
 // re-pinned wave 11 (deliberate; F3, frontage baseline 50760dd3: the piers' west faces read near-black, sRGB about 28, where R-wv1-a
 // shows weathered grey-brown stone): a pier stone vertex takes either none or NORTH_PIER.lean of extra sun, held at 0.12 or under (0.3
 // read pale in wave 7)
 // re-pinned wave 12 (deliberate; F3, both frontage scorers on 90b121cd: still near-black, sRGB 45 at x 415-490, y 335-385, against
 // R-wv1-a's weathered 80-90; the courses keep the 0x80 sooty bound above): the lean may rise to 0.8 (was <= 0.12)
 assert.ok(NORTH_PIER.lean<=.8,'no more than a little extra sun on the piers');
 {const sun=g.getAttribute('bridgeSun'),stones=new Set(NORTH_PIER.stone.map(want));let n=0;
  for(const pier of nb.piers as {vertices:readonly [number,number]}[])for(let i=pier.vertices[0];i<pier.vertices[1];i++)if(stones.has(key(i))){n++;const v=sun.getX(i);assert.ok(v===0||v===Math.fround(NORTH_PIER.lean),'a pier stone vertex with extra sun');}
  assert.ok(n>500,`${n} pier stone vertices`);}
});

test('wave 7 (F4, R-wv2-b): the gardens\' trees at the bridge\'s north-west corner stand on the gardens\' ground, clear of the bridge, the mall and every roof',()=>{
 const trees=frontageOf().waverleyBridge.garden as {x:number;z:number;y:number;height:number;crown:number}[];
 const mesh=realScene().parts.buildings.getObjectByName('waverley-bridge-garden-crowns') as THREE.InstancedMesh;
 // wave 13: the abutment's shrubs (WAVERLEY_BRIDGE_GARDEN.shrubs) share the draw, after the trees
 assert.ok(mesh?.isInstancedMesh&&mesh.count===trees.length+WAVERLEY_BRIDGE_GARDEN.shrubs.length&&trees.length>=5,'one instanced draw of lobed crowns');
 assert.match((mesh.material as THREE.Material).customProgramCacheKey(),/waverley-leaf-breakup/,'in the city\'s leaf program');
 const rings:[string,Pt[]][]=[...scene.roofs,...scene.buildings].map(r=>[r.id,ringOf(r.outer)] as [string,Pt[]]);
 rings.push(['waverley-bridge',ringOf(data.bridges[1].ring)],['princes-mall',ringOf(extra.princesMall.ring)]);
 for(const t of trees){assert.ok(t.height>=12&&t.height<=18,'a mature park tree');
  for(const [id,r] of rings){assert.ok(!inRing(t.x,t.z,r),`tree ${t.x},${t.z} inside ${id}`);assert.ok(edgeDist(t.x,t.z,r)>=t.crown+.5,`tree ${t.x},${t.z}: crown ${t.crown.toFixed(1)} m reaches ${id} (${edgeDist(t.x,t.z,r).toFixed(1)} m)`);}
  // on the drawn ground, not standing in the cutting under a track: no track centre within the crown
  for(const s of waverleyTrackSegments(scene))assert.ok(segDist(t.x,t.z,[s[0],s[1]],[s[2],s[3]])>t.crown,`tree ${t.x},${t.z} over a track`);}
});
