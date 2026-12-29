// W1 station: the platforms (tops and faces) and the mapped roofs, the 1890s ridge-and-furrow train shed (waverley-roof.ts) among them.
// Horizontal geometry is OSM (ODbL). The 0.915 m platform height and the roof's numeric profile are ASSUMED (waverley-scene.ts,
// waverley-roof.ts). waverley-scene.ts calls buildWaverleyStation once and adds its two groups as the scene's platforms and roof parts.
import * as THREE from 'three';
import {addFaceSunW47} from './waverley-facetex-w47.ts';// wave 47: the sun on the faces cooled
import {addFaceFloorW51} from './waverley-facefix-w51.ts';// wave 51: the faces' shade floored
import {addFaceSharpW52} from './waverley-facesharp-w52.ts';// wave 52: the map's contrast back in the faces' shade
import {addFaceFarW53} from './waverley-facefar-w53.ts';// wave 53: the faces' course beds at distance
import type {Pt} from '../../core/geo.ts';
import type {WaverleyScene as WaverleyData} from '../../core/waverley-data.ts';
import type {Terrain} from '../../core/terrain.ts';
import {Batch,material} from './materials.ts';
import type {WaverleyArea} from '../../core/waverley-data.ts';
import {setWaverleyBoardTime,stationTexture,WAVERLEY_STATION_TEXTURES,WAVERLEY_W7_GLAZING} from './waverley-station-textures.ts';
import {addArcadeAshlar,addArcadeFarHeads,addArcadeInnerFill,addGableFaces,addRoofSheen,addStripGrating,addUndersideSky,convexHull,gableWallBatches,ridgeRoofBatches,roofFurnitureBatch,WAVERLEY_GLAZING_MILK,WAVERLEY_W29_UNDERSIDE_SKY,WAVERLEY_ROOF_PROFILE,WAVERLEY_ROOF_SHEEN,WAVERLEY_STATION_ROOF_LOOK} from './waverley-roof.ts';
import {waverleyW55Lamps,waverleyW55Slot,waverleyW55Verge} from './waverley-roof-w55.ts';
import {w34FrontMaterial,w34FrontUV,waverleyW34Fronts} from './waverley-w34-fronts.ts';
import {waverleyW36BoardBatch,waverleyW36Boards,waverleyW36Depth,WAVERLEY_W36_LEGS} from './waverley-w36-kiosks.ts';
import frontage from './data/waverley-frontage.json' with {type:'json'};
import {WAVERLEY_LEVELS,fillSurface,meshAdder} from './waverley-mesh.ts';
import {addShaftFlutesW48} from './waverley-flutes-w48.ts'; // wave 48 S2: the shafts' finer flutes
import {addCabRoadGrain,addFlagWear,addGuideWear,addIronProfile,capitalTexture,deckFootprints,guideTexture,paintMaterial,WAVERLEY_W8_GUIDE_MESH,WAVERLEY_W7_IRON_GLOW,waverleyCapital,waverleyFitClear,waverleyOpenPlatformLamps,waverleyRailPieces,waverleyStationPlan,waverleyStructureBatches,waverleyCessGrime,waverleyCessMaterial,waverleyPedestalTexture,WAVERLEY_STRUCTURE,WAVERLEY_W25_PAVING,WAVERLEY_W26_PEDESTAL_MESH} from './waverley-station-structure.ts';
import {WAVERLEY_END_LAMP_W55,endLampBatchW55,endLampsW55} from './waverley-bridgefront-w55.ts';
import {WAVERLEY_FURNITURE,boardMaterial,cageMaterial,catenaryLines,globeMaterial,lightClusterPools,trayMaterial,waverleyFurnitureBatches,waverleyFurniturePlan,waverleyWestCanopies,westCanopyBatch,westCanopyLamps} from './waverley-furniture.ts';
import {lightOpenPlatformPaving} from './station-lamps.ts';
import {centralBlockBatches,concourseBalustradeTexture,concourseCarvingTexture,concourseUnitBatches,shopfrontPools,WAVERLEY_BLOCK_HEIGHT,WAVERLEY_CENTRAL_BLOCK_ID,WAVERLEY_CONCOURSE_UNIT,WAVERLEY_CONCOURSE_UNIT_IDS} from './waverley-station-block.ts';
import {BOOKING_HALL_EYE_GAIN,bookingHallBatches,bookingHallFriezeTexture,bookingHallGlassTexture,bookingHallWell} from './waverley-booking-hall.ts';
import {addWaverleyFootbridges,waverleyCaseSpill,waverleyBridgeDeck,WAVERLEY_ENCLOSED_SPAN,WAVERLEY_FOOTBRIDGE,WAVERLEY_FOOTBRIDGE_DECKS,WAVERLEY_FOOTBRIDGE_SHAFTS,WAVERLEY_FOOTBRIDGE_STAIR} from './waverley-footbridges.ts';
import {southWallBatches} from './waverley-south-wall.ts';
import {addWallW42} from './waverley-wall-w42.ts';
import {addArcadeW52} from './waverley-arcade-w52.ts'; // wave 52 (S2): the gable wall's coursing and voussoirs at native size
import {addArcadeW53} from './waverley-arcade-w53.ts'; // wave 53 (S2, S1): taller courses, even sooting, the outer face coursed
import {addArcadeW54} from './waverley-arcade-w54.ts'; // wave 54 (S2): the gable wall's soot varied by bay and pilaster, its mid-wall buff
import {addWallW44,waverleyOleW44} from './waverley-ole-w44.ts';import {addWallW45} from './waverley-tray-w45.ts'; // wave 45 (S2): the wall's broad stain runs // wave 44 (S2): cross trays, earth wires, the wall's staining // wave 42 (S2): the gable wall's narrow moulded arcade, its night spill
import {waverleyCabRoad} from './waverley-station-structure.ts';
import {addW37Coper,addW37Deck} from './waverley-w37-platforms.ts';
import {addW39Deck} from './waverley-w39-platforms.ts';
import {addW42Deck} from './waverley-toes-w42.ts';
import {addW48DeckFlags} from './waverley-deckflags-w48.ts';
import {addCoperSlabs,addRoofSun,waverleyW30Casters,waverleyW30Sun,waverleyW30Watch,WAVERLEY_W30_SUN} from './waverley-w30-sun.ts';

/** The mapped Waverley station roof (OSM relation/240040): drawn as the ridge-and-furrow shed, and flattened under by waverley-scene.ts. */
export const WAVERLEY_STATION_ROOF_ID='relation/240040';
/** The flat 8 m slab OSM maps over Waverley Steps: not drawn here; the steps and their cover are W2's (waverley-frontage.ts). */
export const WAVERLEY_STEPS_ROOF_ID='way/577519823';
/** The bridges that cross over the station roof, North Bridge (way/380552925) and Waverley Bridge (way/377738788), as convex outlines:
 * the roof stops at them (R-wv2-c2: the roof meets North Bridge's flank; R-wv1-a3: the roof ends east of Waverley Bridge). The rings are
 * W2's OSM data (data/waverley-frontage.json), read only; each is all but straight-sided, so its hull is its outline. */
export const WAVERLEY_ROOF_CUTOUTS:readonly Pt[][]=frontage.bridges.map(b=>convexHull(b.ring.map(p=>[p[0],p[1]] as Pt)));
/** Mapped city blocks W1 draws itself, so waverley-scene.ts leaves them out of the city loop, as it does for WAVERLEY_FRONTAGE_OMIT_IDS
 *  and WAVERLEY_CITY_OMIT_IDS: the central block and the concourse units under the roof (waverley-station-block.ts). */
export const WAVERLEY_STATION_OMIT_IDS:readonly string[]=[WAVERLEY_CENTRAL_BLOCK_ID,...WAVERLEY_CONCOURSE_UNIT_IDS];
/**
 * The roof's west end on the south half, run out to Waverley Bridge's east face (a lead ruling for round 2, against the rubric's "unchanged
 * OSM outline": R-wv1-a3 shows the glazing reaching the bridge, where OSM's outline stops about 15 m short and leaves a strip of open track).
 * The extension is the quadrilateral between OSM's west edge (-57.9,-3.4)-(-48.2,31.5), the corner (-61.9,47.7) where OSM's outline already
 * meets the bridge, and the bridge's east face at z = -3.4, 5 cm off it so the roof's edge never lies on the face. The corner is entered
 * 0.5 m short of (-61.9,47.7) so the ring never passes through one point twice.
 */
export const WAVERLEY_ROOF_EXTENSION={from:[-48.2,31.5] as Pt,to:[-57.9,-3.4] as Pt,corner:[-61.9,47.7] as Pt,faceZ:-3.4,faceGap:.05,cornerInset:.5};
/** The station roof's outline with the west extension spliced in after `from` (OSM's corners matched to 0.2 m). An outline without those
 *  corners (a test fixture, or OSM redrawn) comes back unchanged; waverley-station.test.ts checks the real one is extended. */
export function waverleyRoofOutline(outer:readonly Pt[]):Pt[]{return extendRoof(outer).ring;}
function extendRoof(outer:readonly Pt[]):{ring:Pt[];slot:Pt[]|null}{
 const E=WAVERLEY_ROOF_EXTENSION,ring=outer.length>1&&outer[0][0]===outer.at(-1)![0]&&outer[0][1]===outer.at(-1)![1]?outer.slice(0,-1):[...outer];
 const find=(q:Pt):number=>ring.findIndex(p=>Math.hypot(p[0]-q[0],p[1]-q[1])<.2);
 const i=find(E.from),j=find(E.to),k=find(E.corner);if(i<0||j<0||k<0||(i+1)%ring.length!==j)return {ring,slot:null};const c=ring[k];
 // Waverley Bridge's east face: the hull edge whose x is greatest at z = faceZ, among the edges spanning it.
 const wb=WAVERLEY_ROOF_CUTOUTS.find(h=>h.some(p=>p[0]<-90));if(!wb)return {ring,slot:null};let fx=-Infinity;
 for(let k=0;k<wb.length;k++){const a=wb[k],b=wb[(k+1)%wb.length];if((a[1]-E.faceZ)*(b[1]-E.faceZ)<=0&&a[1]!==b[1]){const x=a[0]+(b[0]-a[0])*(E.faceZ-a[1])/(b[1]-a[1]);if(x>fx)fx=x;}}
 const face:Pt=[fx+E.faceGap,E.faceZ],l=Math.hypot(c[0]-face[0],c[1]-face[1]),c2:Pt=[c[0]+(face[0]-c[0])/l*E.cornerInset,c[1]+(face[1]-c[1])/l*E.cornerInset];
 const slot=rampSlotEnd(ring[(i+ring.length-1)%ring.length],ring[i],c2,face);
 return {ring:[...ring.slice(0,i+1),...slot?[slot]:[c2],face,...ring.slice(i+1)],slot:slot&&[ring[i],slot,c2]};
}
/**
 * Wave 3 (lead ruling): OSM's outline leaves an open slot for the south ramp (R-wv1-a3's open ramp trench), its south side the edge
 * (20.5,12.1)-(-48.2,31.5). The extension carries that side on to the bridge: it starts where the side's line meets the extension's
 * bridge edge c2-face, so the slot's continuation from the bridge face to where OSM's slot begins stays open, nothing wider. The ramp
 * now leaves Waverley Bridge's MEASURED deck (about 9.2 m there) above the gutter girders. Null if the line misses that edge.
 */
function rampSlotEnd(a:Pt,b:Pt,c2:Pt,face:Pt):Pt|null{
 const d:Pt=[b[0]-a[0],b[1]-a[1]],e:Pt=[face[0]-c2[0],face[1]-c2[1]],den=d[0]*e[1]-d[1]*e[0];if(Math.abs(den)<1e-9)return null;
 const u=((c2[0]-a[0])*d[1]-(c2[1]-a[1])*d[0])/den;return u>0&&u<1?[c2[0]+e[0]*u,c2[1]+e[1]*u]:null;
}
/** The station roof with its outline extended (waverleyRoofOutline); the mapped one if it is missing. `rampSlot`: the south ramp slot's
 *  continuation the extension leaves open (a triangle), so the plan counts its columns' places as before (waverleyStationPlan). */
export function waverleyStationRoof<T extends Pick<WaverleyArea,'outer'|'holes'>>(roof:T|undefined):(T&{rampSlot:Pt[]|null})|undefined{
 if(!roof)return undefined;const {ring,slot}=extendRoof(roof.outer);return {...roof,outer:waverleyW55Slot(ring),rampSlot:slot}; // wave 55: the slot carried on east under the second gable row
}
export interface WaverleyStation {
 platforms:THREE.Group;
 roof:THREE.Group;
 stats:{triangles:number;drawCalls:number};
 /** City building ids this element draws itself, so the generic city loop leaves them out: the central block. */
 omitBuildingIds:string[];
 dispose():void;
}
/** The footbridges' plan footprints (waverley-footbridges.ts: decks, the stair, the enclosed span, the shafts), which the roof's columns and
 *  platform girders keep clear of (waverley-station-structure.ts). */
export const WAVERLEY_FOOTBRIDGE_FOOTPRINTS:readonly (readonly Pt[])[]=[...WAVERLEY_FOOTBRIDGE_DECKS.flatMap(d=>deckFootprints(d.path,d.width)),...deckFootprints(WAVERLEY_FOOTBRIDGE_STAIR.path,WAVERLEY_FOOTBRIDGE.spur),
 WAVERLEY_ENCLOSED_SPAN.ring,...WAVERLEY_FOOTBRIDGE_SHAFTS.map(({at:[x,z]}):Pt[]=>{const h=WAVERLEY_FOOTBRIDGE.shaftHalf;return [[x-h,z-h],[x+h,z-h],[x+h,z+h],[x-h,z+h]];})];
/** `context`: the unwarped DTM, for Waverley Bridge's drawn deck where the ramps leave it (waverley-footbridges.ts). */
export function buildWaverleyStation(data:Pick<WaverleyData,'platforms'|'roofs'|'rails'|'buildings'>,ground:Pick<Terrain,'rangeUnder'>&Partial<Pick<Terrain,'heightAt'>>,context?:Pick<Terrain,'heightAt'>):WaverleyStation {
 const platforms=new THREE.Group(),roofGroup=new THREE.Group();platforms.name='waverley-platforms';roofGroup.name='waverley-roof';
 const stats={triangles:0,drawCalls:0},geometries=new Set<THREE.BufferGeometry>(),add=meshAdder(stats,geometries),owned:THREE.Material[]=[];
 const own=<T extends THREE.Material>(m:T):T=>{owned.push(m);return m;};
 // Own variant of the KX glazing; never mutate the cached shared material.
 // From below the glazing is milky, not sky blue (R-wv1-b, R-wv1-b3): the KX pane's blue is divided out of its colour and glow (waverley-roof.ts).
 const glazing=own(material('shedGlass').clone() as THREE.MeshLambertMaterial);glazing.color.setHex(WAVERLEY_GLAZING_MILK.color);glazing.emissive.setHex(WAVERLEY_GLAZING_MILK.emissive).multiplyScalar(WAVERLEY_W29_UNDERSIDE_SKY);glazing.vertexColors=false;
 glazing.opacity=WAVERLEY_GLAZING_MILK.opacity;glazing.forceSinglePass=true;glazing.side=THREE.BackSide;
 // Wave 6, S2: the glazing bars under the glass (waverley-station-textures.ts `glazing`, plan-metre UVs as the cassettes), in the light and the glow.
 {const bars=stationTexture('glazing');if(bars){glazing.map=bars;glazing.emissiveMap=bars;glazing.emissiveIntensity=WAVERLEY_W7_GLAZING.gain;}}// wave 7: brighter milky panes under white bars
 addUndersideSky(glazing); // wave 31 S2: brighter, varied sky through the glass by day (waverley-roof.ts WAVERLEY_W31_UNDERSIDE_SKY)
 // From above, the aluminium cassettes (R-wv1-a, R-wv1-a3): silver-grey, near opaque, the bars visible (waverley-station-textures.ts). The
 // underside is the milky glazing above. Each mesh shows one face (but see depthWrite below).
 const cassettes=own(material('shedGlass').clone() as THREE.MeshLambertMaterial),cassetteMap=stationTexture('cassettes');cassettes.vertexColors=false;cassettes.side=THREE.FrontSide;
 // Silver from above (wave 3, R-wv1-a): a lighter pane response plus the sky sheen (waverley-roof.ts WAVERLEY_ROOF_SHEEN, addRoofSheen below).
 cassettes.color.setHex(cassetteMap?WAVERLEY_ROOF_SHEEN.color:0x75797d);cassettes.map=cassetteMap;cassettes.emissive.setHex(0x101214);cassettes.emissiveMap=cassetteMap;cassettes.opacity=.97;cassettes.forceSinglePass=true;
 // The cassettes write depth, so the underside of a slope hidden behind a ridge is never painted over the slope in front (from North
 // Bridge it showed as blue glass with the girders through it); the offset keeps the strips and rails on top at any distance.
 cassettes.depthWrite=true;cassettes.polygonOffset=true;cassettes.polygonOffsetFactor=1;cassettes.polygonOffsetUnits=1;
 // Snow collects in longitudinal bands; the lower panes remain visible between
 // them. Use the drawn roof's pitch and phase rather than a second profile.
 cassettes.userData.snowRidges=new THREE.Vector2(WAVERLEY_ROOF_PROFILE.pitch,WAVERLEY_ROOF_PROFILE.phase);
 const block=data.buildings.find(b=>b.id===WAVERLEY_CENTRAL_BLOCK_ID);
 const stationRoof=waverleyStationRoof(data.roofs.find(r=>r.id===WAVERLEY_STATION_ROOF_ID)),plan=waverleyStationPlan(data,stationRoof,WAVERLEY_ROOF_CUTOUTS,WAVERLEY_FOOTBRIDGE_FOOTPRINTS);
 // S4 fit-out (waverley-furniture.ts): its pendant clusters replace the structure's single lamps (same places, same night heads); its benches join the structure's.
 // The block (three storeys, waverley-station-block.ts) stands above the glazing round the roof's hole, so the hole takes no valance.
 // The fit-out is laid out on the plan without the footbridges, then cleared of them, so its counted choices stay put (waverleyFitClear).
 const fit=waverleyFitClear(waverleyFurniturePlan(waverleyStationPlan(data,stationRoof,WAVERLEY_ROOF_CUTOUTS),waverleyRailPieces(data)),plan,WAVERLEY_FOOTBRIDGE_FOOTPRINTS),fitted=waverleyFurnitureBatches(fit),structure=waverleyStructureBatches({...plan,...(block?{holes:[]}:{}),lamps:[],benches:[...plan.benches,...fit.benches]},{detail:true});
 const westCanopies=waverleyWestCanopies(plan);structure.fittings.append(fitted.fittings);structure.fittings.append(waverleyW36Depth(fit.kiosks,plan.offices));// wave 36 S4: set-back fronts (waverley-w36-kiosks.ts)
westCanopyBatch(structure.fittings,westCanopies,undefined,structure.guide);const endLamps=endLampsW55(westCanopies,plan.frames);endLampBatchW55(structure.fittings,structure.guide,endLamps,WAVERLEY_LEVELS.platform);// wave 8 S4: the west-end canopies (waverley-furniture.ts)
structure.ironwork.append(fitted.overhead);structure.ironwork.append(fitted.ole);structure.ironwork.append(structure.secondary);
 const oleW44Wires=waverleyOleW44(plan,fit,WAVERLEY_FOOTBRIDGE_FOOTPRINTS,{trays:fitted.trays,iron:structure.ironwork}); // wave 44 S2 (waverley-ole-w44.ts)
 roofGroup.userData.platformLampHeads=[...plan.lamps,...waverleyW55Lamps(plan.outline).map(([x,z])=>({x,z}))].flatMap(p=>[p.x,WAVERLEY_LEVELS.platform+WAVERLEY_STRUCTURE.lampRim-.02,p.z]); // wave 55: and the slot's road lamps
 if(stationRoof)roofGroup.userData.roofFootprint={outer:stationRoof.outer,holes:stationRoof.holes??[]}; // wave 13: the night glow held to the roof's ends (waverley-night.ts WAVERLEY_ROOF_BAY_HOLD)
 const openPlatformLamps=waverleyOpenPlatformLamps(plan);
 roofGroup.userData.openPlatformLamps=openPlatformLamps;
 // Platforms: pale slab paving (R-wv1-b, R-wv1-b2: light grey flags, not asphalt), the KX coper/tactile/white-line strip on every track edge,
 // and darker faces (R-wv1-b: the platform wall under the coper is dark, weathered stone). Faces skip the seam between two polygons of one island.
 const platformTops=new Batch();
 for(const p of data.platforms)fillSurface(platformTops,p.path,[],()=>WAVERLEY_LEVELS.platform);
 platformTops.append(structure.ramps);// Wave 5, S3: the end ramps in the same flags (waverley-station-structure.ts waverleyPlatformRamps).
 const faceStone=own(material('stone').clone() as THREE.MeshLambertMaterial),courseMap=stationTexture('coursing');
 // S3 (R-wv1-b): coursed stone under the coper, its shadow line along the top. The faces' v is height; the map wants depth under the coper.
 if(courseMap){courseMap.repeat.y=-1/WAVERLEY_STATION_TEXTURES.coursing.tile[1];courseMap.offset.y=WAVERLEY_LEVELS.platform/WAVERLEY_STATION_TEXTURES.coursing.tile[1];faceStone.map=courseMap;faceStone.color.setHex(0xffffff);}else faceStone.color.multiply(new THREE.Color(0x7a6e60));
 // Paving: 0.6 m flags (waverley-station-textures.ts `flags`) where there is a document; the KX slab texture otherwise.
 const flagMap=stationTexture('flags'),paving=own(material('concourseFloor').clone() as THREE.MeshLambertMaterial);if(flagMap){paving.map=flagMap;paving.color.setHex(0xffffff);}paving.color.multiply(new THREE.Color().setRGB(...WAVERLEY_W25_PAVING.tint));// wave 25: cooler, darker (waverley-station-structure.ts)
 addFlagWear(paving,plan.frames.flatMap(f=>f.edges.filter(e=>e.kind==='track'&&e.length>1e-6).map(e=>[e.a,e.b] as const)));addW37Deck(paving);addW39Deck(paving,plan.ramps??[]);addW42Deck(paving);addW48DeckFlags(paving);// wave 48: per-flag tone, stains and rims (waverley-deckflags-w48.ts); wave 37 S3: grit near the eye, the end ramps' dark asphalt (waverley-w37-platforms.ts); wave 39: grit at every depth, each ramp its own (waverley-w39-platforms.ts); wave 42: repairs, trodden band, stained joints (waverley-toes-w42.ts)
 // wave 11 S3: wear and staining; wave 21: grime behind the coper (waverley-station-structure.ts)
 // The concourse units (waverley-station-block.ts).
 const units=concourseUnitBatches(data.buildings.filter(b=>WAVERLEY_CONCOURSE_UNIT_IDS.includes(b.id)),u=>ground.rangeUnder(u.outer,4).min);
 const openPoolMap=lightOpenPlatformPaving(paving,openPlatformLamps);// wave 23: the cluster pools are baked after the footbridges, which add the lift cases' spill (below)
 const blister=own(material('platformEdgeStrip').clone() as THREE.MeshLambertMaterial),blisterMap=stationTexture('blister');blister.map=blisterMap;blister.color.setHex(blisterMap?0xffffff:0xcfae3a);blister.vertexColors=true;// wave 8: tinted under open sky (WAVERLEY_W8_OPEN_TACTILE)
 // Wave 30 (waverley-w30-sun.ts): the roof's steel shades the sun on the platforms, their edges and faces and the south wall, by day.
 const S=WAVERLEY_STRUCTURE,F=WAVERLEY_FURNITURE,B=WAVERLEY_FOOTBRIDGE;
 const casters=waverleyW30Casters({deck:WAVERLEY_LEVELS.platform,columns:plan.columns,benches:[...plan.benches,...fit.benches],kiosks:fit.kiosks,offices:plan.offices,
  bridges:WAVERLEY_FOOTBRIDGE_DECKS,column:{top:S.platformGirderTop-S.platformGirderDepth,pedestal:S.pedestalHeight},
  bench:{length:S.benchLength,depth:S.benchDepth,seat:S.benchSeat,back:S.benchBack},kiosk:{depth:F.kioskDepth,height:F.kioskHeight},office:{depth:S.buildingDepth,height:S.buildingHeight},
  bridge:{soffit:B.soffit,top:B.soffit+B.deck+B.girder}});
 const sun=stationRoof?waverleyW30Sun(stationRoof,WAVERLEY_ROOF_CUTOUTS,plan,casters):undefined;
 platforms.userData.w30Sun=sun;// waverley-scene.ts lays it on the trackbed
 const roofSun=(m:THREE.MeshLambertMaterial,paving=false,gain=1,guide=false,coarse=false)=>{if(sun)addRoofSun(m,sun,paving,gain,guide,coarse);return m;};
 roofSun(paving,true);roofSun(faceStone,false,1,false,true);addFaceSunW47(faceStone);addFaceFloorW51(faceStone);addFaceSharpW52(faceStone);addFaceFarW53(faceStone);roofSun(blister);// wave 33 S3: the faces take the fine members at their mean (WAVERLEY_W33_SUN.face)
 add(platforms,platformTops,paving,'waverley-platform-surfaces');add(platforms,structure.faces,faceStone,'waverley-platform-faces');
 structure.edges.append(structure.lip);
 add(platforms,waverleyCessGrime(plan,waverleyRailPieces(data)),own(waverleyCessMaterial()),'waverley-platform-cess');// wave 24 p2: the brake-dusted cess, a multiply over the trackbed (waverley-station-structure.ts)
 {const m=own(paintMaterial(material('platformEdgeStrip')));addCoperSlabs(m);addW37Coper(m);add(platforms,structure.edges,roofSun(m,false,WAVERLEY_W30_SUN.coper),'waverley-platform-edges');} // wave 34: the coper in jointed slabs; wave 37: weathered (waverley-w37-platforms.ts)
 add(platforms,structure.tactile,blister,'waverley-platform-tactile');
 // Wave 8, S3: b2's ribbed guidance strip, its own map (waverley-station-structure.ts guideTexture), the edges' paint glow.
 // Wave 8: b2's ribbed guidance strip on its own map (waverley-station-structure.ts guideTexture), with the west canopies' undersides
 // (UV 0, the map's white texel, their paint in vertex colour), apart from the fittings so the night lights them (waverley-night.ts).
 const guideMap=guideTexture();{const m=own(new THREE.MeshLambertMaterial({map:guideMap,vertexColors:true,emissive:0x2a2c2e}));addGuideWear(m);roofSun(m,false,1,true);add(platforms,structure.guide,m,WAVERLEY_W8_GUIDE_MESH);} // wave 27 pass 4: the strip broken into a worn scuff (waverley-station-structure.ts addGuideWear)
 waverleyCabRoad(structure.fittings,stationRoof?{...plan,outline:waverleyRoofOutline(data.roofs.find(r=>r.id===WAVERLEY_STATION_ROOF_ID)!.outer)}:plan); // wave 55: the open slot's road paved too
 // wave 26 S3 item 4: the floor under the roof asphalt, not the bare ground's khaki; in this draw (no polygon offset), under the ballast (waverley-station-structure.ts)
 {const m=own(paintMaterial(material('whiteSteel')));addCabRoadGrain(m);addShaftFlutesW48(m);add(platforms,structure.fittings,m,'waverley-columns-and-furniture');} // wave 27 S3: the cab road's tarmac grain (waverley-station-structure.ts)
 // wave 26 S4: the turned pedestals in their own draw, the fittings' paint under a relief map (waverley-station-structure.ts WAVERLEY_W26_PEDESTAL)
 if(structure.pedestals.triangles){const m=own(paintMaterial(material('whiteSteel')));m.map=waverleyPedestalTexture();add(platforms,structure.pedestals,m,WAVERLEY_W26_PEDESTAL_MESH);}
 // Wave 6, S2: the gilt Corinthian capitals, one geometry instanced on every column (waverley-station-structure.ts waverleyCapital), both
 // faces lit (the leaves are single sheets), a warm glow standing in for the light the gilt catches from the glazing (ASSUMED).
 if(structure.capitalAt.length){
  const cap=waverleyCapital(),g=cap.build();geometries.add(g);
  const carving=capitalTexture(),m=new THREE.InstancedMesh(g,own(new THREE.MeshLambertMaterial({vertexColors:true,side:THREE.DoubleSide,emissive:0x3a2c0e,map:carving,emissiveMap:carving})),structure.capitalAt.length);m.name='waverley-capitals';// wave 15: the carving map (waverley-station-structure.ts capitalTexture)
  structure.capitalAt.forEach(([x,y,z],i)=>m.setMatrixAt(i,new THREE.Matrix4().makeTranslation(x,y,z)));m.instanceMatrix.needsUpdate=true;m.computeBoundingSphere();
  platforms.add(m);stats.triangles+=cap.triangles*structure.capitalAt.length;stats.drawCalls++;
 }
 // Wave 3: the screens' departures and the signs' platform numbers (waverley-furniture.ts boards), one draw.
 add(platforms,fitted.boards,own(boardMaterial()),'waverley-departure-boards');
 // Wave 34 S4: the kiosks' and offices' painted fronts (waverley-w34-fronts.ts), one draw.
 // Wave 36 S4: with them, the poster cases and cabinets on the near decks (waverley-w36-kiosks.ts), the same draw.
 {const fronts=waverleyW34Fronts(fit.kiosks,plan.offices);waverleyW36BoardBatch(waverleyW36Boards(plan,fit,[...plan.benches,...fit.benches],WAVERLEY_FOOTBRIDGE_FOOTPRINTS),w34FrontUV,fronts);
  add(platforms,fronts,own(w34FrontMaterial()),'waverley-platform-fronts');}
 // Wave 36 S4 night: the benches' legs in their own draw after the lamps' pool decals (WAVERLEY_W36_LEGS), so no pool lies over their feet.
 {const m=own(paintMaterial(material('whiteSteel')));m.transparent=true;add(platforms,structure.legs,m,WAVERLEY_W36_LEGS.name);const legs=platforms.getObjectByName(WAVERLEY_W36_LEGS.name);if(legs)legs.renderOrder=WAVERLEY_W36_LEGS.renderOrder;}
 // wave 30 S4: the departures follow the scene's time (clocks.ts calls the hook each frame; waverley-station-textures.ts setWaverleyBoardTime)
 {const boards=platforms.getObjectByName('waverley-departure-boards');if(boards)boards.userData.sceneTime=setWaverleyBoardTime;}
 // The south retaining wall (waverley-south-wall.ts), on the scene's walled ground; a ground without heights (a test stub) has none.
 if(ground.heightAt){
  const {wall,paving:apron}=southWallBatches(ground as Pick<Terrain,'heightAt'>,WAVERLEY_ROOF_CUTOUTS,waverleyRailPieces(data));
  apron.append(waverleyW55Verge(ground as Pick<Terrain,'heightAt'>,waverleyRailPieces(data))); // wave 55
  // Buff sandstone (R-wv1-b2, b3), its own coursed map (waverley-station-textures.ts `ashlar`); the paving dark grey, offset over the ground.
  if(wall.triangles){const ashlar=stationTexture('ashlar'),m=roofSun(own(new THREE.MeshLambertMaterial({color:ashlar?0xffffff:0xb3aa98,map:ashlar})));add(platforms,wall,m,'waverley-south-wall');
   const pm=own(new THREE.MeshLambertMaterial({vertexColors:true,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-1}));add(platforms,apron,pm,'waverley-south-wall-paving');}
 }
 // The concourse units under the roof (their stone shares the block's sandstone) and the central block (waverley-station-block.ts),
 // standing on the flattened station floor.
 if(block){
  const base=ground.rangeUnder(block.outer,4).min,parts=centralBlockBatches(block,base,[bookingHallWell()]),sandstone=own(material('stone').clone() as THREE.MeshLambertMaterial);sandstone.vertexColors=true;
  // Divide out the stone texture's own average (materials.ts stone, 0xa99a7c), so the block's colour is its paint and the texture adds only coursing.
  const avg=new THREE.Color(0xa99a7c);if(sandstone.map)sandstone.color.setRGB(1/avg.r,1/avg.g,1/avg.b);else sandstone.color.setHex(0xffffff);
  // The roof: dark slate, hipped round the well (R-wv1-a3; e99bccb0 score, S1 item 3), a3's even dark grey without the tile map's noise;
  // its slate, lead deck and lead rolls in vertex colour (WAVERLEY_BLOCK_PAINT).
  const blockTop=own(material('slate').clone() as THREE.MeshLambertMaterial);blockTop.map=null;blockTop.color.setHex(0xffffff);blockTop.vertexColors=true;
  parts.stone.append(units.stone);  add(platforms,parts.stone,sandstone,'waverley-central-block');add(platforms,parts.windows,material('sash'),'waverley-central-block-windows');add(platforms,parts.top,blockTop,'waverley-central-block-top');
  // The booking hall inside it (waverley-booking-hall.ts): mahogany and iron in vertex colour; the dome and laylights lit by the well's
  // daylight (emissive, so the glass reads bright from the dark hall as in R-wv1-c); the lantern over the well in the roof's cassette glass.
  const hall=bookingHallBatches(base,WAVERLEY_BLOCK_HEIGHT),hallMap=bookingHallGlassTexture();
  // Wave 5: a white emissive, so the atlas's own shades set the glass (waverley-booking-hall.ts WAVERLEY_HALL_GLASS); at 0x9aa6aa the dome
  // could get no brighter than an even grey-blue (w4 hall score).
  const hallGlass=own(new THREE.MeshLambertMaterial({color:hallMap?0xffffff:0xd9e2e2,map:hallMap,emissive:hallMap?0xffffff:0x9aa6aa,emissiveMap:hallMap}));
  const lanternGlass=own(cassettes.clone());delete lanternGlass.userData.snowRidges;
  add(platforms,hall.interior,own(new THREE.MeshLambertMaterial({vertexColors:true,map:bookingHallFriezeTexture()})),'waverley-booking-hall');// wave 8: the frieze map (white elsewhere)
  add(platforms,hall.glass,hallGlass,'waverley-booking-hall-glass');
  // Wave 6: the eye's glass on the same atlas, its daylight emission raised so it is the brightest thing in the hall.
  {const eyeGlass=own(hallGlass.clone());if(hallMap)eyeGlass.emissiveIntensity=BOOKING_HALL_EYE_GAIN;add(platforms,hall.eye,eyeGlass,'waverley-booking-hall-eye');}add(platforms,hall.lantern,lanternGlass,'waverley-booking-hall-lantern');
 }
 add(platforms,units.trim,own(new THREE.MeshLambertMaterial({vertexColors:true})),'waverley-concourse-units');
 // Wave 13 S5: the units' balustrade on its painted map (waverley-station-block.ts concourseBalustradeTexture), the dressings' stone without one.
 {const map=concourseBalustradeTexture();add(platforms,units.balustrade,own(new THREE.MeshLambertMaterial({map,color:map?0xffffff:WAVERLEY_CONCOURSE_UNIT.carved.lit})),'waverley-concourse-balustrade');}
 // Wave 14 pass 2 S5: the piers' faces, consoles and string courses on their carving map (waverley-station-block.ts concourseCarvingTexture).
 {const map=concourseCarvingTexture();add(platforms,units.carved,own(new THREE.MeshLambertMaterial({map,vertexColors:true,color:map?0xffffff:WAVERLEY_CONCOURSE_UNIT.carved.stone})),'waverley-concourse-carving');}
 {const pools=shopfrontPools(units.pools);add(platforms,pools.batch,own(pools.material),'waverley-shop-pools');}
 // S6: the footbridges and the ramps (waverley-footbridges.ts).
 const bridges=addWaverleyFootbridges(platforms,add,own,{data,ground,bridgeDeck:context&&waverleyBridgeDeck(context),roofOuter:stationRoof?.outer,roofHoles:stationRoof?.holes,roofColumns:plan.columns.filter(c=>!c.ghost)});
 // wave 11: the pendants' and the west canopies' lamps (waverley-furniture.ts); wave 23: and the lit lift cases' spill, kept inside the pendants' extent
 const poolLamps=[...fit.clusters,...westCanopyLamps(westCanopies),...endLamps.map(heads=>({x:heads[0]![0],z:heads[0]![1],rotY:0,ref:'west-end',heads,sigma:WAVERLEY_END_LAMP_W55.sigma}))],poolHeads=poolLamps.flatMap(c=>c.heads);
 const clusterPoolMap=lightClusterPools(paving,[...poolLamps,...waverleyCaseSpill(bridges.shafts,[Math.min(...poolHeads.map(h=>h[0])),Math.min(...poolHeads.map(h=>h[1])),Math.max(...poolHeads.map(h=>h[0])),Math.max(...poolHeads.map(h=>h[1]))])]);
 const roof=new Batch(),roofRunners=new Batch(),roofStrips=new Batch({colored:true}),roofRails=new Batch({colored:true});
 for(const r of data.roofs){
  if(r.id===WAVERLEY_STATION_ROOF_ID){
   const shaped=ridgeRoofBatches(stationRoof!.outer,r.holes,undefined,undefined,WAVERLEY_ROOF_CUTOUTS,WAVERLEY_STATION_ROOF_LOOK); // wave 6: thin ridges, a third solid slope
   for(const [from,to]of [[shaped.glass,roof],[shaped.ribs,roofRunners],[shaped.solid,roofStrips],[shaped.rails,roofRails]])to.append(from);
   roofRails.append(roofFurnitureBatch(stationRoof!.outer,r.holes,WAVERLEY_ROOF_CUTOUTS,WAVERLEY_ROOF_PROFILE,roofStrips)); // wave 5: gantries and plant boxes on top (waverley-roof.ts); wave 37: the hut and its deck with the strips (same material, no new draw)
   // Wave 7 (lead ruling 2026-11-29 05:52): the masonry wall under the gable edge, its arcade map, its railing with the roof's rails.
   {const g=gableWallBatches(stationRoof!.outer,waverleyRailPieces(data),WAVERLEY_ROOF_CUTOUTS),arcade=stationTexture('arcade');roofRails.append(g.rail);roofRails.append(g.relief);roofRails.append(g.corbels); // wave 11: the arcade's mouldings, no new draw
    if(g.wall.triangles){const m=new THREE.MeshLambertMaterial({color:arcade?0xffffff:0xb9ad93,map:arcade});addArcadeInnerFill(m);addArcadeFarHeads(m);addArcadeAshlar(m);addWallW42(m);addWallW44(m);addWallW45(m);addArcadeW52(m);addArcadeW53(m);addArcadeW54(m);add(platforms,g.wall,own(m),'waverley-gable-wall');}} // wave 12: stone-filled blind arches inside; wave 13: round heads on the far bays outside (waverley-roof.ts)
  }else if(r.id!==WAVERLEY_STEPS_ROOF_ID){const base=ground.rangeUnder(r.outer,16).mean;fillSurface(roof,r.outer,r.holes,()=>base+r.height);}
 }
 addRoofSheen(cassettes);add(roofGroup,roof,cassettes,'waverley-mapped-roofs');
 // The underside shares the top's geometry: one buffer, two draws.
 const top=roofGroup.getObjectByName('waverley-mapped-roofs') as THREE.Mesh|undefined;
 if(top){const under=new THREE.Mesh(top.geometry,glazing);under.name='waverley-roof-underside';roofGroup.add(under);stats.triangles+=roof.triangles;stats.drawCalls++;}
 // The fold rafters and purlins are white-painted steel (R-wv1-b, R-wv1-b3). Seen from below they face away from the sun and the blue sky,
 // so the paint's own glow is the ironwork's (paintMaterial) and the white is a shade warm, or they read slate blue (round 1 score).
 const steel=own(material('whiteSteel').clone() as THREE.MeshLambertMaterial);steel.color.setHex(0xf6f3ea);steel.emissive.setHex(0x2a2c2e);
 add(roofGroup,roofRunners,steel,'waverley-roof-runners');
 // The opaque gutter walkways and ridge cappings over the glazing (waverley-roof.ts WAVERLEY_ROOF_BANDS): aluminium grey, both sides.
 // Pale aluminium toned per strip by vertex colour (waverley-roof.ts WAVERLEY_ROOF_TONES): bright ridges, dark gutter walkways, mid-grey rails.
 const strips=own(material('whiteSteel').clone() as THREE.MeshLambertMaterial);strips.color.setHex(0xdfe3e6);strips.vertexColors=true;strips.side=THREE.DoubleSide;addStripGrating(strips); // wave 7: grating cross-bars (waverley-roof.ts)
 add(roofGroup,roofStrips,strips,'waverley-roof-strips');add(roofGroup,roofRails,strips,'waverley-roof-rails');
 // Wave 7 (S2 item 1): the girders' and rafters' side faces, out of the sun, rendered near-black bars across the glass; a warmer, stronger
 // glow (WAVERLEY_W7_IRON_GLOW) keeps them pale steel from the platforms.
 {const iron=own(paintMaterial(material('whiteSteel')));iron.emissive.setHex(WAVERLEY_W7_IRON_GLOW);addIronProfile(iron);add(roofGroup,structure.ironwork,iron,'waverley-roof-ironwork');} // wave 8: section shading (waverley-station-structure.ts)
 // Wave 6: the gable and flank cladding, ribbed aluminium (waverley-station-textures.ts `cladding`), with the paint's glow from the glazing.
 {const ribs=stationTexture('cladding');add(roofGroup,structure.cladding,own(new THREE.MeshLambertMaterial({color:ribs?0xffffff:0xa9afb4,map:ribs,emissive:0x2a2c2e})),'waverley-roof-cladding');}
 // Wave 7 fix (p3 score, defect 2): the pale gable infills along the ruled gable edge on their own map; the other screens stay grey ribbed.
 {const pale=stationTexture('gableCladding');if(structure.gableCladding.triangles){const m=new THREE.MeshLambertMaterial({color:pale?0xffffff:0xcfcac0,map:pale,emissive:0x2a2c2e});addGableFaces(m);add(roofGroup,structure.gableCladding,own(m),'waverley-gable-cladding');}} // wave 9: plain outward faces (waverley-roof.ts)
 add(roofGroup,fitted.globes,own(globeMaterial()),'waverley-pendant-globes');
 add(roofGroup,fitted.trays,own(trayMaterial()),'waverley-cable-trays'); // wave 6 S4: the trays' undersides as ladder trays of cable (waverley-furniture.ts)
 // Wave 4 S4 (waverley-furniture.ts): the signal cages, one draw, and the overhead line, one LineSegments draw.
 add(roofGroup,fitted.cages,own(cageMaterial()),'waverley-signal-cages');
 {const w=catenaryLines([...fit.wires,...oleW44Wires]);if(w){geometries.add(w.geometry);own(w.material as THREE.Material);roofGroup.add(w);stats.drawCalls++;}}
 let disposed=false;
 // Wave 30 pass 2: the casters nearest the eye are refilled before each sun-shaded draw (WAVERLEY_W30_SUN.casters; waverley-scene.ts does the trackbed's)
 if(sun)waverleyW30Watch(platforms,sun);
 return {platforms,roof:roofGroup,stats,omitBuildingIds:[...WAVERLEY_STATION_OMIT_IDS],dispose(){if(disposed)return;disposed=true;guideMap.dispose();sun?.cover.dispose();openPoolMap?.dispose();clusterPoolMap?.dispose();for(const g of [platforms,roofGroup]){g.removeFromParent();g.clear();}for(const g of geometries)g.dispose();for(const m of owned)m.dispose();}};
}
