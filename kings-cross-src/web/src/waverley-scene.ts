// Waverley is an independent local scene. Lazy-load this MODULE, then call buildWaverleyScene();
// it owns no renderer, animation loop, feed, camera or DOM. No London/NR data is imported.
// Horizontal geometry is OSM (ODbL); the 16 m context grid is Scottish Phase V DTM (OGLv3).
//
// VERTICAL LIMIT: the DTM is not a rail survey: verified source pixels retain/interpolate raised
// ground at bridges and the station. Like the KX preview, rail heads use a schematic common y=0.
// Flatten ground under the mapped station/platforms and within 8 m of open rail, blending over
// 40 m to the physical context. Those widths, 0.915 m platform height, rail/sleeper dimensions,
// and fallback building heights are ASSUMED, not measured Waverley dimensions. The station's
// ridge-and-furrow type is sourced; its numeric profile is ASSUMED (waverley-roof.ts).
import {addRoofSun,waverleyW30Watch,type WaverleyW30Sun} from './waverley-w30-sun.ts';
import * as THREE from 'three';
import type {Pt} from '../../core/geo.ts';
import type {WaverleyScene as WaverleyData} from '../../core/waverley-data.ts';
import {unpackWaverleyScene} from '../../core/waverley-data.ts';
import {createTerrain, buildTerrainMesh, overMesh, terrainFromFunction} from '../../core/terrain.ts';
import {walledGround} from './waverley-south-wall.ts';
import type {Terrain, TerrainFile} from '../../core/terrain.ts';
import {Batch, material, terrainMaterial} from './materials.ts';
import type {V3} from './materials.ts';
import {WAVERLEY_LEVELS,meshAdder} from './waverley-mesh.ts';
import {RAILWAY_OVERLAP_TOLERANCE,addTrackLines,lineSegments,stationGround,stationRailwayFootprint,stationRailwayIntrusions,stationTrackCurves,stationTrackSegments} from './station-railway.ts';
import type {TrackSegment} from './station-railway.ts';
import {buildWaverleyStation,WAVERLEY_ROOF_CUTOUTS,WAVERLEY_STATION_ROOF_ID,WAVERLEY_STATION_OMIT_IDS} from './waverley-station.ts';
import {addTrackbedWarm} from './waverley-station-structure.ts';
import {buildWaverleyFrontage,waverleyFrontageStepsPlan,WAVERLEY_FRONTAGE_OMIT_IDS} from './waverley-frontage.ts';
import {stepsCutting} from './waverley-frontage-steps.ts';
import {buildWaverleyCity,buildWaverleyCityLandmarks,WAVERLEY_CITY_OMIT_IDS,castleAir,blockCovers} from './waverley-city.ts';
import {dropCovered,drapeCovers,DRAPE_HIDES} from './waverley-city-ground.ts';
import {addWaverleyLights} from './station-weather.ts';
import {addW36Trackbed,waverleyW36BallastUV,waverleyW36Rails} from './waverley-w36-tracks.ts';
import {WAVERLEY_W43_BALLAST} from './waverley-ramps-w43.ts';
import {buildWaverleyBackdrop} from './waverley-backdrop.ts';
import type {Extent} from '../../core/terrain.ts';
export {polygonSurface} from './waverley-mesh.ts';
export {WAVERLEY_LEVELS};
// Separate lazy assets: neither OSM nor Scottish terrain enters the London entry chunk.
// Awaiting the module resolves both before the synchronous builder becomes available.
const [{default:dataFile},{default:terrainFile}]=await Promise.all([
 import('./data/waverley-scene.json',{with:{type:'json'}}),
 import('./data/waverley-terrain.json',{with:{type:'json'}}),
]);

export type {TrackSegment};
export interface WaverleyOptions {
 data?:WaverleyData;
 /** Optional source terrain (in Waverley's local metric frame), for testing/custom source adapters. */
 terrain?:Terrain;
 /** Default true. Omit lights if the caller supplies them. */
 lighting?:boolean;
 /** Default true; hide mapped roof for track/platform inspection without removing its floor mask. */
 roofVisible?:boolean;
 cityVisible?:boolean;
 /** Default true: draw the track on the live graph's faired curves (core/curves.ts); false draws the OSM chords. */
 curves?:boolean;
}
export interface WaverleyScene {
 group:THREE.Group;
 parts:{terrain:THREE.Group;track:THREE.Group;platforms:THREE.Group;roof:THREE.Group;buildings:THREE.Group};
 origin:WaverleyData['origin'];
 attribution:string;
 groundAttribution:string;
 /** Ground of the drawn mesh, including the documented railway flattening, not a rail survey. */
 terrain:Terrain;
 stats:{triangles:number;drawCalls:number;platforms:number;buildings:number;roofs:number;sleepers:number};
 /** The mapped city blocks drawn as generic fabric: not those an element replaces, nor those standing on the railway. */
 buildingIds:string[];
 /** Ground drawn beyond `terrain`'s extent (the Holyrood Park patch, waverley-backdrop.ts), for the world's carve; none on synthetic data. */
 terrainMore?:Extent[];
 /** The drawn ground's height wherever it is drawn, beyond `terrain` too (the camera clamp). */
 groundAt?(x:number,z:number):number;
 dispose():void;
}
/** No tram/tunnel is drawn as a surface train track, nor a duplicate junction edge (station-railway.ts stationTrackSegments). */
export const waverleyTrackSegments=(data:WaverleyData):TrackSegment[]=>stationTrackSegments(data);
/** The DTM keeps the decks of the bridges over the station (see VERTICAL LIMIT): North Bridge's stands 19-23 m over the rails and,
 *  blended out from the station floor, drew a brown earth bank under the bridge's south span (baseline 665140cd, wv-platform-11-east).
 *  Inside each bridge's ring (W2's OSM outlines, WAVERLEY_ROOF_CUTOUTS) the source is taken from beside the deck instead: on the line
 *  of constant z, interpolated across between one 16 m DTM cell beyond each flank (both bridges run about north-south). The ground under
 *  a bridge is then what lies either side of it; the deck itself is W2's geometry. */
export function waverleyUnbridged(raw:Terrain,bridges:readonly (readonly Pt[])[]):Terrain{
 if(!bridges.length)return raw;const cell=16;
 const heightAt=(x:number,z:number):number=>{
  for(const r of bridges){
   let lo=Infinity,hi=-Infinity,inside=false;
   for(let i=0,j=r.length-1;i<r.length;j=i++){const a=r[j],b=r[i];if((a[1]>z)!==(b[1]>z)){const cx=a[0]+(b[0]-a[0])*(z-a[1])/(b[1]-a[1]);lo=Math.min(lo,cx);hi=Math.max(hi,cx);if(cx>x)inside=!inside;}}
   if(!inside)continue;const x0=lo-cell,x1=hi+cell;return raw.heightAt(x0,z)+(raw.heightAt(x1,z)-raw.heightAt(x0,z))*(x-x0)/(x1-x0);
  }
  return raw.heightAt(x,z);
 };
 return {...raw,heightAt};
}
/** Keep source terrain intact; derive the preview's station-floor plateau separately (station-railway.ts stationGround): the platforms and
 *  the station roof's outline are level, the rest blends to the source away from the open rail. */
export function waverleyGround(data:WaverleyData,raw:Terrain,bridges:readonly (readonly Pt[])[]=WAVERLEY_ROOF_CUTOUTS):Terrain {
 const source=waverleyUnbridged(raw,bridges),g=stationGround(source,waverleyTrackSegments(data),[...data.platforms.map(p=>p.path),...data.roofs.filter(r=>r.id===WAVERLEY_STATION_ROOF_ID).map(r=>r.outer)]);
 // The south side is walled, not banked (waverley-south-wall.ts), wherever the bridges are (the real station, not a test fixture without them).
 return bridges.length?terrainFromFunction(walledGround(g,source),raw.extent,8,{q:.001,groundY:WAVERLEY_LEVELS.ground,datumAod:raw.datumAod}):g;
}
export {RAILWAY_OVERLAP_TOLERANCE};
/** The railway's plan footprint as convex pieces (station-railway.ts stationRailwayFootprint). */
export const waverleyRailwayFootprint=(data:WaverleyData):Pt[][]=>stationRailwayFootprint(data);
/** The mapped city blocks that stand on the railway (station-railway.ts stationRailwayIntrusions). */
export const waverleyRailwayIntrusions=(data:WaverleyData,footprint:readonly Pt[][]=waverleyRailwayFootprint(data)):string[]=>stationRailwayIntrusions(data,footprint);
/** The drawn track's centre lines (station-railway.ts stationTrackCurves): the faired curves by default, the chords with curves false. */
export const waverleyTrackLines=(data:WaverleyData,curves=true):Pt[][]=>stationTrackCurves(data,{curves});

/** W13 budget: the sleepers between these x (m, east) keep their ends; beyond them, on the open line west of the Mound and east of the
 *  platforms' east end, an end (0.25 x 0.04 m over the ballast) is under 0.31 px in every frozen view (the nearest, wv-waverley-bridge-mound's telephoto, 0.09 px west of -240) (MEASURED: each end projected into
 *  tools/tests/frozen-waverley-cameras.json at 1280 x 800, no occlusion), so those sleepers are drawn without them (4 triangles each). */
export const WAVERLEY_SLEEPER_ENDS={x0:-240,x1:340} as const;
/** Lazy import contract: const {buildWaverleyScene}=await import('./waverley-scene.ts'); const w=buildWaverleyScene(); scene.add(w.group); */
export function buildWaverleyScene(options:WaverleyOptions={}):WaverleyScene {
 const data=options.data??unpackWaverleyScene(dataFile);
 const contextTerrain=options.terrain??createTerrain(terrainFile as unknown as TerrainFile);
 const field=waverleyGround(data,contextTerrain);
 const group=new THREE.Group();group.name='edinburgh-waverley';
 const geometries=new Set<THREE.BufferGeometry>(),ownedMaterials=new Set<THREE.Material>();
 const stats={triangles:0,drawCalls:0,platforms:data.platforms.length,buildings:data.buildings.length,roofs:data.roofs.length,sleepers:0};
 const add=meshAdder(stats,geometries);
 // This source extent is in whole 16 m blocks, not necessarily whole KX 64 m blocks.
 const landmarks=!options.data;
 // the Waverley Steps' cutting (waverley-frontage-steps.ts): planned over the uncut ground, then cut into the drawn ground
 const uncut=buildTerrainMesh(field,{maxLeaf:16,tolerance:()=>.08}),stepsPlan=landmarks?waverleyFrontageStepsPlan(overMesh(field,uncut)):null;
 const tm=stepsPlan?buildTerrainMesh(stepsCutting(field,stepsPlan),{maxLeaf:16,tolerance:()=>.08}):uncut;
 const ground=overMesh(field,tm);
 // The elements, each in its own file. They are built in this order (city, then ground and track, station, frontage, city landmarks) so
 // that their materials keep the order, and so the draw order, they had when all of this was one function; the scene graph keeps its old order.
 // Elements draw their own replacements of mapped city blocks; the synthetic-data path (tests) draws no landmarks.
 // City blocks standing on the track or a platform are not drawn (waverleyRailwayIntrusions), whatever the data.
 const city=buildWaverleyCity(data,ground,{omitBuildingIds:[...landmarks?[...WAVERLEY_STATION_OMIT_IDS,...WAVERLEY_FRONTAGE_OMIT_IDS,...WAVERLEY_CITY_OMIT_IDS]:[],...waverleyRailwayIntrusions(data)]});
 const terrain=new THREE.Group(),track=new THREE.Group(),buildings=new THREE.Group();
 const tg=new THREE.BufferGeometry();tg.setAttribute('position',new THREE.BufferAttribute(tm.positions,3));tg.setIndex(new THREE.BufferAttribute(tm.indices,1));tg.computeVertexNormals();
 const groundMaterial=terrainMaterial('ground').clone() as THREE.MeshLambertMaterial;
 // Neutral warm ground separates sandstone/slate/glazing without inventing land-use
 // polygons; real roads/parks are not classified by this context-only DTM.
 groundMaterial.color.setHex(0x757568);ownedMaterials.add(groundMaterial);castleAir(groundMaterial);addTrackbedWarm(groundMaterial,'ground'); // wave 28: the west fans' ground laid as ballast (WAVERLEY_W28_TRACKBED). W3 C1: the Castle Rock under clearer air (waverley-city.ts CASTLE_AIR)
 const terrainMesh=new THREE.Mesh(tg,groundMaterial);terrainMesh.name='waverley-ground';terrain.add(terrainMesh);geometries.add(tg);stats.triangles+=tm.triangles;stats.drawCalls++;
 // The drawn centre lines are the live graph's curves (edinburgh-live.ts builds it with {curves: true} on the same rails).
 const ballast=new Batch(),rails=new Batch(),lines:number[]=[],sleepers:V3[]=[],railLines:Pt[][]=[];
 addTrackLines(waverleyTrackLines(data,options.curves!==false),WAVERLEY_LEVELS,{ballast,rails,sleepers,railLines});
 for(const [ax,az,bx,bz]of lineSegments(railLines))lines.push(ax,.004,az,bx,.004,bz);
 {const m=material('ballast').clone() as THREE.MeshLambertMaterial;ownedMaterials.add(m);addTrackbedWarm(m,'ballast');addW36Trackbed(m,'ballast');waverleyW36BallastUV(ballast);add(track,ballast,m,'waverley-ballast');} // wave 28: Waverley's own, warmed west of the throat (WAVERLEY_W28_TRACKBED); wave 36: darker under the shed, its stones laid by world x, z
 {const r=material('steel').clone() as THREE.MeshLambertMaterial;ownedMaterials.add(r);waverleyW36Rails(r);add(track,rails,r,'waverley-rail-heads');} // wave 36: Waverley's own, for its polished heads (waverley-w36-tracks.ts)
 if(lines.length){const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(lines,3));geometries.add(g);const lineMaterial=new THREE.LineBasicMaterial({color:WAVERLEY_W43_BALLAST.rails}); /* wave 43: a dull steel, was 0xc3c8cc (waverley-ramps-w43.ts) */ownedMaterials.add(lineMaterial);const m=new THREE.LineSegments(g,lineMaterial);m.name='waverley-distant-rails';track.add(m);stats.drawCalls++;}
 if(sleepers.length){
  // The downward face is buried below the ballast; retain top and four sides. W13 budget: beyond WAVERLEY_SLEEPER_ENDS the open line's
  // sleepers keep the top and the two long sides, as King's Cross draws every sleeper (track.ts), their ends left out.
  // BoxGeometry's faces, six indices each: 0 +x and 1 -x (the ends), 2 +y, 3 -y (buried), 4 +z, 5 -z.
  const box=(drop:readonly number[])=>{const g=new THREE.BoxGeometry(2.6,.05,.25);g.setIndex(Array.from(g.index!.array).filter((_n,i)=>!drop.includes(Math.floor(i/6))));g.clearGroups();return g;};
  const E=WAVERLEY_SLEEPER_ENDS,ended=(s:V3)=>s[0]>=E.x0&&s[0]<=E.x1;
  const sleeperMaterial=material('concrete').clone() as THREE.MeshLambertMaterial;ownedMaterials.add(sleeperMaterial);addTrackbedWarm(sleeperMaterial,'sleepers'); // wave 28: the far west fan's sleepers fade into the ballast (WAVERLEY_W28_TRACKBED)
  addW36Trackbed(sleeperMaterial,'sleepers'); // wave 36: under the shed dark sleepers that fade into the ballast where their pitch aliases (waverley-w36-tracks.ts)
  for(const [list,g,name] of [[sleepers.filter(ended),box([3]),'waverley-sleepers'],[sleepers.filter(s=>!ended(s)),box([0,1,3]),'waverley-sleepers-far']] as const){if(!list.length){g.dispose();continue;}
   const m=new THREE.InstancedMesh(g,sleeperMaterial,list.length),matrix=new THREE.Matrix4(),q=new THREE.Quaternion(),up=new THREE.Vector3(0,1,0);
   list.forEach(([x,yaw,z],i)=>{q.setFromAxisAngle(up,yaw);matrix.compose(new THREE.Vector3(x,-.125,z),q,new THREE.Vector3(1,1,1));m.setMatrixAt(i,matrix);});m.instanceMatrix.needsUpdate=true;m.name=name;track.add(m);geometries.add(g);stats.triangles+=list.length*g.index!.count/3;stats.drawCalls++;}
  stats.sleepers=sleepers.length;
 }
 const station=buildWaverleyStation(data,ground,contextTerrain);
 // Wave 30 (waverley-w30-sun.ts): the roof's steel shades the sun on the ballast and sleepers too, so the stripes run on across the tracks.
 {const sun=station.platforms.userData.w30Sun as WaverleyW30Sun|undefined,done=new Set<THREE.Material>();
  if(sun)for(const name of ['waverley-ballast','waverley-sleepers','waverley-sleepers-far']){const m=(track.getObjectByName(name) as THREE.Mesh|undefined)?.material as THREE.MeshLambertMaterial|undefined;if(m&&!done.has(m)){done.add(m);addRoofSun(m,sun);}}
  if(sun)waverleyW30Watch(track,sun);}
 const parts={terrain,track,platforms:station.platforms,roof:station.roof,buildings};
 for(const [key,value]of Object.entries(parts)){value.name=`waverley-${key}`;group.add(value);}
 parts.roof.visible=options.roofVisible!==false;parts.buildings.visible=options.cityVisible!==false;
 const frontage=landmarks?buildWaverleyFrontage(ground,contextTerrain,stepsPlan):undefined;
 const cityLandmarks=landmarks?buildWaverleyCityLandmarks(ground):undefined;
 // The ground beyond the extent (Arthur's Seat, the apron, the far hills), with the real data only.
 const backdrop=landmarks?buildWaverleyBackdrop(ground):undefined;if(backdrop)terrain.add(backdrop.group);
 // W13 budget (dropCovered): the terrain the drape hides, then the drape the drawn city blocks shut in, are left out (no pixel changes)
 const drape=cityLandmarks?.group.getObjectByName('waverley-ground-cover') as THREE.Mesh|undefined;
 if(cityLandmarks&&drape){stats.triangles-=dropCovered(tg,drapeCovers(drape.geometry,DRAPE_HIDES.open));cityLandmarks.stats.triangles-=dropCovered(drape.geometry,blockCovers(data,ground,city.buildingIds));}
 const elements=[station,city,frontage,cityLandmarks,backdrop].filter(e=>e!==undefined);
 for(const e of [city,frontage,cityLandmarks])if(e)parts.buildings.add(e.group);
 for(const e of elements){stats.triangles+=e.stats.triangles;stats.drawCalls+=e.stats.drawCalls;}
 if(options.lighting!==false)addWaverleyLights(group);
 let disposed=false;
 return {group,parts,origin:{...data.origin},attribution:`${data.attribution}; ${terrainFile.attribution}`,groundAttribution:terrainFile.attribution,terrain:ground,stats,buildingIds:city.buildingIds,...backdrop?{terrainMore:backdrop.extents,groundAt:backdrop.groundAt}:{},dispose(){if(disposed)return;disposed=true;group.removeFromParent();for(const e of elements)e.dispose();for(const g of geometries)g.dispose();for(const m of ownedMaterials)m.dispose();group.clear();}};
}
