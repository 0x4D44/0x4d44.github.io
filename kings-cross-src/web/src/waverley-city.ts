// W3 city: the generic OSM city fabric (one wall draw, one roof draw) and the city's landmarks, today the Scott Monument from
// data/waverley-city.json (tools/build-waverley-landmarks.ts). OSM footprints/building parts: ODbL. Fallback building heights are
// ASSUMED (core/waverley-data.ts); the Scott heights are OSM's mapped part heights. waverley-scene.ts calls buildWaverleyCity for the
// fabric and buildWaverleyCityLandmarks for the landmarks, and puts both in its buildings part.
import {lotStackW55,lotGablesW55,BLIND_W55,GABLE_W55,BANK_DOME_W55,oldTownLotsW55,w55Block,w55Tone,nearW55,nearStackW55,nearRoofW55,NEAR_W55,OLD_TOWN_W55} from './waverley-oldtown-w55.ts';
import * as THREE from 'three';
import type {Pt} from '../../core/geo.ts';
import type {Terrain} from '../../core/terrain.ts';
import type {WaverleyScene as WaverleyData} from '../../core/waverley-data.ts';
import {Batch,material,cityMaterial,windowNight,FACADE_GLASS,CITY_TEXTURES} from './materials.ts';
import type {Rgb,MaterialName} from './materials.ts';
import {centre,cleanRing,fillSurface,meshAdder,walls} from './waverley-mesh.ts';
import {WAVERLEY_W39_WALLS_GLSL} from './waverley-w39-fabric.ts';
import {w40Roofs,w40Stone} from './waverley-fabric-w40.ts';
import {w41Roofs,w41RoofKey,waverleyW41PitchGlsl} from './waverley-fabric-w41.ts';
import {w42Roofs,w42Stone} from './waverley-oldtown-w42.ts';
import {waverleyW43SlabGlsl,WAVERLEY_W43_SLAB} from './waverley-fabric-w43.ts';
import {w44Stone,w44Roofs,w44RoofRise,waverleyW44SlabGlsl} from './waverley-fabric-w44.ts';
import {w46Stone,w46Roofs} from './waverley-fabric-w46.ts';
import {w40ModernStone,WAVERLEY_W40_MODERN} from './waverley-calton-w40.ts';
import {w45Calton,w45GovernorBox} from './waverley-calton-w45.ts';
import {cityHeight,tinyBlock,LIDAR_HEIGHTS} from './waverley-city-heights.ts';
import {roofPlan,roofSurface,roofPeak,withCreases,chimney,CHIMNEY,dormer,rectangleOf,crowSteps,ROOF_ASSUMED,gablet,DORMER,ringInset,ringRoof} from './waverley-city-roofs.ts';
import type {RoofVariety,RoofPlan,Gablet} from './waverley-city-roofs.ts';
import {buildWaverleyCityGround,Footprints,LANDUSE,slopeOf,CITY_HAZE_GLSL,ROCK_TONES,inWestGardens,cragCrowns} from './waverley-city-ground.ts';
import type {GroundCover} from './waverley-city-ground.ts';
export {CITY_HAZE,cityHazeGrade} from './waverley-city-ground.ts';
import {Streets,shopBand,shopTexture,SHOP_BAND} from './waverley-city-shops.ts';
import {buildBurialGround,burialGrassMaterial} from './waverley-city-burial.ts';
import {salisburyCover} from './waverley-salisbury.ts';
import {CRAG_JOINTS,caltonCragBreakup,caltonCrag,sahWalls,nelsonMonument,nationalColumns,castleWalls,castleBattery,CASTLE_BATTERY,obelisk,stGilesCrown,governorsHouse,stoneShell,stonePyramid,crocketedPinnacle,scottArches,scottFaces,scottStatue,canopiedNiche,SCOTT_FACES,SCOTT_GABLES,MONUMENT_OMIT_IDS,GOVERNORS_HOUSE,CASTLE_CRAG,CALTON_CRAG,NATIONAL_FORM,cragJointTexture,cragMapScale,CALTON_BUSH,caltonBushGlsl} from './waverley-city-monuments.ts';
import {CRAG_RELIEF,cragReliefGlsl,cragReliefNormal,cragReliefTexture} from './waverley-w35-crag.ts';
import {castleW55,CASTLE_W55_IDS} from './waverley-castle-w55.ts';
import {castleVegGlsl,castleVegVertex,castleVegVertexSet,castleVegWeights} from './waverley-w39-castle.ts';
import {cragScrubW49,cragCreaseWeights} from './waverley-cragscrub-w49.ts'; // W49 C6
import {cragTopW52,cragTopMarkW52} from './waverley-cragtop-w52.ts'; // W52 C6/C1
import type {CragClump,WallRun} from './waverley-city-monuments.ts';
import {runTone} from './waverley-city-monuments.ts';
import {unpackWaverleyScene} from '../../core/waverley-data.ts';
import {PARK_AIR} from './waverley-backdrop.ts';
import {WAVERLEY_STEPS_ROOF_ID} from './waverley-station.ts';
import sceneFile from './data/waverley-scene.json' with {type:'json'};
import data from './data/waverley-city.json' with {type:'json'};
import {scottW40Upper,scottW40Niches} from './waverley-scott-w40.ts';
import {scottW41Tone} from './waverley-scott-w41.ts';
import {overgroundW51,overroofsW51} from './waverley-overground-w51.ts'; // W51 C5/C6
import {W51_SAH_CORNICE,w51Cornice,w51Keep} from './waverley-standrew-w51.ts';
import {WAVERLEY_W53_ATTIC,w53Attic} from './waverley-standrew-w53.ts';
/** Grey-buff, not tan (lead, round 2). Each tint below is the target albedo over its texture's average colour, channel by channel, so
 *  the texture's warm cast cancels: the target hue is OSM's building:colour for Edinburgh sandstone (#9d9592 on the Political Martyrs'
 *  Monument, way/239888879). Brightness is ASSUMED. Round 5: that hue's red over blue read as a mauve cast across the city (scorer, round
 *  4), so the city stone is pulled to the neutral, faintly green grey of R-wv3-c3, about 0x767774 (ASSUMED; still inside the sandstone
 *  hue band the tint test holds). Facades: over the city stone facade (average 0xd2c9b0). */
export const WAVERLEY_CITY_STONE=0x8f97a8;
/** Plain ashlar (materials.ts stone, average 0xa99a7c) to the same grey, about 0x767774. */
export const WAVERLEY_CITY_ASHLAR=0xb2c5ee;
/** Blocks that are not windowed fabric: monuments, towers, columns, churches and ruins, any elevated part (a monument's stage, a
 *  spire's drum) and anything under PLAIN_AREA m2 in plan. They wear plain ashlar (materials.ts stone, 0.6 x 0.3 m blocks). */
export const PLAIN_KINDS=new Set(['church','chapel','cathedral','ruins','bridge','column','tower','monument','castle','wall','gatehouse','kiosk','toilets']);
export const PLAIN_AREA=40;
// Offices overlooking the station at the east and west ends of Princes Street.
// The eastern block is the long row of cool panes in R-nw-f Curtis.
const EAST_STATION_OFFICE = 'way/62065007';
const WEST_STATION_OFFICE = 'way/81357301';
export const WAVERLEY_CITY_HEIGHTS={scott:61.11} as const;
export const WAVERLEY_CITY_SOURCES={
 scott:{url:'https://www.openstreetmap.org/way/39044819',height:61.11,basis:'OSM height; explicit mapped part heights and min_height'},
 assumptions:'Unsupported Scott roof profiles remain flat at mapped height; pyramidal/conical roof heights use OSM tags. No decorative Scott figures inferred.',
} as const;
/** The city buildings the landmarks replace: the Scott Monument outline and its mapped parts, the Nelson Monument's parts and the
 *  National Monument's columns. */
/** ASSUMED: a tiny unmeasured block (tinyBlock) on ground steeper than this is not drawn; one mapped there (round 4: way/258095246, 2 m2 on Castle
 *  Rock's 62-degree west face, a pale fleck in wv-castle-from-princes-st) is a fixture on the rock, below the model's scale. */
export const TINY_CLIFF_DEG=50;
/** The blocks that rule leaves out on the scene's terrain, listed so the scene's omit accounting sees them (the city test re-derives
 *  this list from the rule over the real terrain, so it cannot drift from it). */
export const TINY_CLIFF_IDS=['way/258095237','way/258095246'] as const;
/** Whether a block is a tiny unmeasured one on a cliff face (TINY_CLIFF_DEG). */
export const onCliff=(b:Parameters<typeof tinyBlock>[0],ground:Pick<Terrain,'heightAt'>):boolean=>tinyBlock(b)&&slopeOf(ground,...centre([...b.outer]))>TINY_CLIFF_DEG;
/** W22 C1 check (city scorer, d2579a64: a small grey sliver with sky under it left of the Castle's west curtain, castle view x 511-518,
 *  y 381-393). MEASURED, Node raycast and the scene data: way/934778543, a 2 x 2 m OSM building:part from min_height 10 to 14 m, stood on
 *  its own ground (79-81 m) while the part that carries it (way/934778545, 0-11 m) is seated on its outline's lowest ground (65.9 m), so it
 *  hung 12 m over that part's top with nothing under it. Below the model's scale, it is left out. */
export const FLOATING_PART_IDS=['way/934778543'] as const;
/** W27 C1/C6 (city scorer s2, 1abe832f: "a grey rock wedge in front of the curtain wall", castle view x 590-612, y 367-405). MEASURED,
 *  Node raycast and the scene data: way/1156940131, a 7 x 7.5 m OSM building with no height (the ASSUMED 12 m), on Castle Rock's slope
 *  at x -587 to -580, z 325-332, drawn as a city ashlar block standing proud of the west curtain's foot. R-wv3-a shows bare rock and
 *  wall there; the Castle's own walls (waverley-city-monuments.ts) carry the masonry, so the block is left out. */
export const CASTLE_FRONT_IDS=['way/1156940131'] as const;
/** W34 pass 2 (landing scorer, w34 fabric p1: "a stray tile between the bushes", panorama x 669-698, y 655-673): the mapped shed at the near
 *  gable's foot, one storey and hidden but for a patch of its roof, is left out. */
export const HIDDEN_SHED_IDS=['way/320807241'] as const;
export const WAVERLEY_CITY_OMIT_IDS=[data.scott.id,...data.scott.parts.map(p=>p.id),...MONUMENT_OMIT_IDS,...TINY_CLIFF_IDS,...FLOATING_PART_IDS,...CASTLE_FRONT_IDS,...HIDDEN_SHED_IDS,...CASTLE_W55_IDS];
const ringOf=(p:number[][]):Pt[]=>p.map(q=>[q[0],q[1]]);
const areaOfRing=(r:readonly Pt[])=>{let a=0;for(let i=0;i<r.length;i++){const p=r[i],q=r[(i+1)%r.length];a+=p[0]*q[1]-q[0]*p[1];}return Math.abs(a)/2;};
function cityBlockHash(id:string):number{
 let hash=0;for(const c of id)hash=(hash*31+c.charCodeAt(0))>>>0;
 return hash;
}
/** A block's own tint (walls) and slate shift (roof), from a hash of its id: the walls 0.8-1.02 of the city stone, a little warmer or cooler; the
 *  roof 0.82-1.06 of the shared slate (ASSUMED, R-wv3-c: weathered grey slate, some darker, some bluer). Shared with the Perth west blocks (perth-west-buildings.ts). */
export function cityBlockColours(id:string):{color:Rgb;roofColor:Rgb}{
 const hash=cityBlockHash(id);
 const tone=.8+(hash%23)*.01,warm=((hash>>>5)%7)*.008,roofTone=.82+((hash>>>9)%13)*.02;
 return {color:[tone*(1+warm),tone,tone*(.97-warm)],roofColor:[roofTone,roofTone,roofTone*1.02]};
}
/** Waverley's sandstone, block by block (W3 C5: the spread widened, honey warmer and soot darker, after R-wv3-c3's honey-to-sooty-grey range; W2 C5: R-wv3-c2, -c3 show warm sandstone varying from building to building, buff, honey, cream,
 *  pinkish and soot-darkened, where one cool grey read as a single wall): a multiplier over the block's cityBlockColours tint, picked by a
 *  hash of its id with the given shares. ASSUMED tones; Perth's fabric (a style) keeps its own. */
/** W4 C5 (the panorama's fabric still read one honey-tan, R-wv3-c3 / -c: sooty grey-brown blocks beside the honey ones): soot darker
 *  (0.6 to 0.5) and a fifth of the blocks, and a warm grey-brown added, so a third of the city reads dark; honey, buff and cream fewer. */
/** cityBlockHash avalanched, so neighbouring ids (way/1000, way/1001) draw unrelated tones and roofs. */
const mixedHash=(id:string):number=>{let h=cityBlockHash(id);h^=h>>>16;h=Math.imul(h,0x7feb352d);h^=h>>>15;h=Math.imul(h,0x846ca68b);h^=h>>>16;return h>>>0;};
export const WAVERLEY_SANDSTONE=[
 {name:'buff',rgb:[1.12,1.02,.82],share:.17},{name:'honey',rgb:[1.26,1.06,.7],share:.13},{name:'grey',rgb:[.96,.96,.95],share:.14},
 {name:'cream',rgb:[1.18,1.12,.96],share:.1},{name:'soot',rgb:[.5,.48,.46],share:.2},{name:'pink',rgb:[1.1,.95,.85],share:.11},
 {name:'grey-brown',rgb:[.78,.71,.62],share:.15},
] as const;
export function waverleySandstone(id:string):Rgb{
 const r=((mixedHash(id)>>>13)%1000)/1000;let k=0,acc=WAVERLEY_SANDSTONE[0].share;while(k<WAVERLEY_SANDSTONE.length-1&&r>=acc)acc+=WAVERLEY_SANDSTONE[++k].share;
 const [a,b,c]=WAVERLEY_SANDSTONE[k].rgb;return [a,b,c];
}
/** The Old Town's roofs, block by block (W2 C5: the photos' roofscape is not one pitch; the New Town keeps ROOF_ASSUMED and CHIMNEY,
 *  whose roofs and stacks the frozen North Bridge camera's Market Street wet-road checks see past): an ASSUMED pitch of 34-52 degrees, a platform rise of
 *  3.5-6.5 m, and the tenement stacks every 9-13 m, 2.6-3.8 m long, 1.6-2.4 m over the ridge (R-wv3-c2, -c3: dense, long stacks). */
export function roofVariety(id:string):RoofVariety{
 const h=mixedHash(id),f=(k:number,n:number)=>((h>>>k)%n)/(n-1),sp=(OLD_TOWN_GABLETS.ids as readonly string[]).includes(id)?CREST_STACKS.spacing:OLD_TOWN_ROOF.spacing; // W21 (CREST_STACKS)
 return {pitchDeg:34+18*f(3,10),maxRise:OLD_TOWN_ROOF.rise[0]+(OLD_TOWN_ROOF.rise[1]-OLD_TOWN_ROOF.rise[0])*f(7,7),chimneySpacing:sp[0]+(sp[1]-sp[0])*f(11,5),
  stack:{along:.9,across:2.6+1.2*f(15,4),above:OLD_TOWN_ROOF.above[0]+(OLD_TOWN_ROOF.above[1]-OLD_TOWN_ROOF.above[0])*f(19,5)},maxArea:OLD_TOWN_ROOF.maxArea,maxHeight:OLD_TOWN_ROOF.maxHeight,
  platformDormers:{toward:OLD_TOWN_DORMERS.toward,cos:OLD_TOWN_DORMERS.cos,spacing:OLD_TOWN_DORMERS.spacing[0]+(OLD_TOWN_DORMERS.spacing[1]-OLD_TOWN_DORMERS.spacing[0])*f(25,5)},
  ...(OLD_TOWN_GABLETS.ids as readonly string[]).includes(id)?{dormer:{...CREST_DORMERS.dormer}}:{}}; // W27 pass 4 (CREST_DORMERS)
}
/** W27 pass 4 (landing scorer, w27 fabric p2, C5 gap 2: "dormered top storeys" on the ridge, panorama x 0-640): a crest block's
 *  (OLD_TOWN_GABLETS.ids) sharp-ridged roof carries dormers under `dormer` (DORMER's minRise 3.2, spacing 6 and clear 2.5 m elsewhere),
 *  only on a slope looking toward the panorama's eye (`toward`, the plan direction from the ridge, about (100, 150), to the eye at
 *  (365, -301); within `cos`): rows of attic dormers about 4 px wide at the panorama's 450-500 m. ASSUMED layout. */
export const CREST_DORMERS={dormer:{minRise:2.8,spacing:3.6,clear:1.6,toward:[.5,-.86] as Pt,cos:.3}} as const;
/** W14 C5 (both city scorers, 7f37b527: no dormers on the Old Town ridge; R-wv3-c3): an Old Town platform roof carries dormers
 *  (waverley-city-roofs.ts PLATFORM_DORMER) on the slopes that look north, toward Princes Street and Calton Hill, where every frozen view of
 *  the ridge stands (within `cos` of `toward`, the plan unit vector north; +z is south), one every `spacing` m (by a hash of the block).
 *  The slopes looking south carry none (only the overview, 400 m up, sees them, where a dormer is under a pixel). ASSUMED. */
/** W22 C5 (city scorer s1, d2579a64, C5 gap 4: "few dormers" on the roofline; R-wv3-c2: the Old Town's slopes thick with dormers):
 *  `spacing` 5.5-8 to 4.2-6 m. ASSUMED; +227 triangles (Node scene count). */
export const OLD_TOWN_DORMERS={toward:[0,-1] as Pt,cos:.35,spacing:[4.2,6]} as const;

/** W3 C5 (the Old Town read as one flat-faced wall from Calton Hill, R-wv3-c3): taller roofs, so more of them close to a sharp ridge
 *  under a gable (and take dormers), a stack at about every tenement's party wall, standing higher. ASSUMED: platform rise 3-10 m
 *  (wave 2: 3.5-6.5), stacks every 6.5-10 m (9-13), 2.2-3.4 m over the ridge (1.6-2.4). Round 2 (the scorer: still a level roofline at
 *  900 m): the rise's wider range staggers the eaves under the LiDAR ridges, and each Old Town block's stone takes a brightness of `tone` (by a hash of its id), so neighbours read apart through the haze. */
/** W12 C5 (both scorers, 90b121cd: flat grey boxes in the panorama's Old Town, x 380-650, y 380-420): the Old Town's tall and deep
 *  blocks are tenements and public buildings under pitched slate (R-wv3-c2, -c3), measured 30-45 m tall from the low side of the ridge
 *  (LiDAR), where ROOF_ASSUMED flattened every block over 30 m or 3,000 m2 as modern. An unshaped, unflat-kind Old Town block stays
 *  pitched to `maxHeight` m and `maxArea` m2 (its rise still capped, so a deep plan keeps its platform). ASSUMED. */
/** W21 C5 (city scorer 1, 8987e54d, C5 gap 3, and scorer 2's gap 3: the Old Town crest, panorama x 150-650, y 360-420, "a flat wall of grey
 *  blocks" where R-wv3-c2 shows tall tenements "with dense stacks"): the crest's blocks (OLD_TOWN_GABLETS.ids, the Old Town blocks with
 *  the panorama's roofline) carry their stacks every `spacing` m (OLD_TOWN_ROOF.spacing elsewhere), about one at each tenement's party
 *  wall. ASSUMED. */
export const CREST_STACKS={spacing:[3.8,5.4]} as const;
export const OLD_TOWN_ROOF={rise:[3,10],spacing:[6.5,10],above:[2.2,3.4],tone:[.72,1.18],maxHeight:48,maxArea:4500} as const;
/** W28 C5 (both b415d3d0 city baselines, s2 gap 1: the panorama's right group, x 940-1280, y 390-500, "big uniform pale blocks with
 *  flat tops"; R-wv3-c2's foreground there is slate pitches, ranks of stacks and dormers): these blocks have no roof:shape and were
 *  flattened only as a kind (retail) or by height (over ROOF_ASSUMED's 30 m), yet each stands a roof storey or more over its mapped
 *  walls (LiDAR height less building:levels x `storey`, at least `storey` m; MEASURED from the OSM levels and LiDAR heights). Each takes
 *  a pitched slate roof of `pitchDeg` rising `rise` m (a platform on the deep plans), a rank of stacks every `spacing` m standing
 *  `above` m over the ridge, and a row of dormers every `dormers` m on the slope that looks toward the panorama's eye (`toward`, within
 *  `cos`). A block mapped flat (roof:shape) or with no roof storey stays flat. ASSUMED pitch, rise and spacings. */
export const ROOF_STOREY={ids:['way/762653926','way/73088677'],storey:3.6,pitchDeg:50,rise:4.2,stacks:{spacing:12,across:2.4,along:.8,above:[1.4,2.2]},dormers:{spacing:9,setback:1.1,eye:[365,-301] as Pt,reach:300},toward:[1,0] as Pt,cos:.5} as const;
export const roofStorey=(id:string):boolean=>(ROOF_STOREY.ids as readonly string[]).includes(id);
/** ROOF_STOREY's height field: the wall head plus the slope's rise at a point's distance in from the outline, up to the platform. */
/** +1 where a ring's outward normal is (t.z, -t.x) along its edges (its signed (x,z) area positive), -1 otherwise. */
export const ringSide=(r:readonly Pt[]):number=>{let s=0;for(let i=0;i<r.length;i++){const a=r[i],b=r[(i+1)%r.length];s+=a[0]*b[1]-b[0]*a[1];}return s>0?1:-1;};
/** W28 pass 2 (landing scorer, w28 fabric f2: the Leith dormers, panorama x 1060-1260, y 410-432, read as blank stone boxes with
 *  near-black cheeks, luma 0-16): a ROOF_STOREY dormer (waverley-city-roofs.ts dormer, no extra triangles) has its front drawn in the
 *  windowed walls as one whole bay of the facade map (a sash in its surround, lit at night as the walls' panes are), its gable in the
 *  ashlar, and its cheeks and roof in the slates' map in plan metres, toned as the block's slates (they were drawn after the slates'
 *  tone, on one unlit texel). */
/** pass 2b (own capture f3: the front, one whole bay at about 5 px, read as plain stone, the sash lost in the mip): the front shows the
 *  middle `u`, `v` of the bay, the sash filling most of it under a thin surround, toned `glass` (pass 2c, own capture f4: still luma 87,
 *  a blank box at 5 px; so the face reads as a dark sash under its stone gable; grey, not blue-grey, so the block's walls keep their one
 *  hue, the W21 named-block rule, waverley-city-w21-fabric.test.ts); the cheeks take the slope's normal (`cheekNormal`:
 *  ROOF_STOREY's 50 degree pitch, sin and cos). ASSUMED. */
export const STOREY_DORMER={u:[.22,.78],v:[.18,.97],glass:[.56,.56,.56],cheekNormal:[Math.sin(ROOF_STOREY.pitchDeg*Math.PI/180),Math.cos(ROOF_STOREY.pitchDeg*Math.PI/180)]} as const;
function storeyDormer(walls:Batch,ashlar:Batch,tops:Batch,d:{x:number;z:number;y:number;n:Pt},at:(x:number,z:number)=>number,color:Rgb,slates:Rgb,
 attrs:{seed:number;wallWindowData:number[];fabricLot:number[];fabricAge:number[];fabricAttic:number[]}):void{
 const front=new Batch({colored:true}),k0=tops.positions.length/3;dormer(front,tops,d,at,color);
 const P=front.positions,V=(i:number):V3=>[P[i*3],P[i*3+1],P[i*3+2]],facing:V3=[d.n[0],0,d.n[1]],t:Pt=[-d.n[1],d.n[0]],hw=DORMER.width/2;
 const quad=[0,1,2,3].map(V),w0=walls.positions.length/3;
 const U=STOREY_DORMER.u,Vv=STOREY_DORMER.v;walls.poly(quad,quad.map(q=>[U[0]+(U[1]-U[0])*((q[0]-d.x)*t[0]+(q[2]-d.z)*t[1]+hw)/DORMER.width,Vv[0]+(Vv[1]-Vv[0])*(q[1]-d.y)/DORMER.height] as [number,number]),{facing,color:[color[0]*STOREY_DORMER.glass[0],color[1]*STOREY_DORMER.glass[1],color[2]*STOREY_DORMER.glass[2]]});
 for(let i=w0;i<walls.positions.length/3;i++){attrs.wallWindowData.push(attrs.seed,0);attrs.fabricLot.push(1,1,1);attrs.fabricAge.push(...FACADE_AGE.off);attrs.fabricAttic.push(0);}
 ashlar.poly([4,5,6].map(V),undefined,{facing,color});
 const sl=STOREY_DORMER.cheekNormal;
 for(let i=k0;i<tops.positions.length/3;i++){tops.uvs[i*2]=tops.positions[i*3];tops.uvs[i*2+1]=tops.positions[i*3+2];for(let c=0;c<3;c++)tops.colors[i*3+c]*=slates[c];
  // pass 2b (own capture f3: an upright cheek turned from the sun lit only by the sky, luma 7-12): a cheek shades as the slope it stands in
  if(Math.abs(tops.normals[i*3+1])<.01){const n=[d.n[0]*sl[0],sl[1],d.n[1]*sl[0]];tops.normals.splice(i*3,3,...n);}}
}
export const storeyRoofAt=(ring:readonly Pt[],eave:number,rise:number=ROOF_STOREY.rise,inset?:number):(x:number,z:number)=>number=>{const s=inset?rise/inset:Math.tan(ROOF_STOREY.pitchDeg*Math.PI/180);return (x,z)=>{let d=Infinity;
 for(let i=0;i<ring.length;i++){const a=ring[i],b=ring[(i+1)%ring.length],dx=b[0]-a[0],dz=b[1]-a[1],t=Math.max(0,Math.min(1,((x-a[0])*dx+(z-a[1])*dz)/(dx*dx+dz*dz||1)));d=Math.min(d,Math.hypot(a[0]+dx*t-x,a[1]+dz*t-z));}
 return eave+Math.min(rise,s*d);};};
/** W3 C1: the Castle's buildings are dark grey-brown stone, a dark crowning mass on the ridge from Calton Hill (R-wv3-c3) and Princes
 *  Street (R-wv3-a), where the city's sandstone tones read as a pale smudge in the haze. Blocks whose centre lies in the Castle's box
 *  (CASTLE_CRAG.box, the night wash's) take CASTLE_TONE over their walls, stacks and slates. ASSUMED.
 *  Wave 4 (scorer: the ranges "short and near-black" from Princes Street, where R-wv3-a shows plain grey sandstone in the sun): the walls
 *  lifted from [.58,.56,.54] to a paler grey, still under the city's honey stone. ASSUMED. */
/** Wave 7 pass 2, under the lead's 06:38 ruling (the Castle's tone follows R-wv3-a from wv-castle-from-princes-st; haze, not a darker
 *  material, subdues it in the panorama): MEASURED in R-wv3-a, the curtains read sRGB about (158,161,147) lit and (123,132,134) in
 *  shade, the barracks (166,173,172), their slates a pale grey (191,207,212); the wave 7 pass 1 render read (50,46,44), (27,26,25)
 *  and (18,21,26) there, the north faces standing in shade at the frozen view. Walls .8 to 1.5 and roofs .72 to 1.9 (linear), grey
 *  sandstone and grey slate; still darker than the photo, short of washing the floodlit walls out at night. ASSUMED within that. */
export const CASTLE_TONE={walls:[1.52,1.5,1.47],roof:[1.9,1.9,1.94]} as const;
/** Wave 16 C1 (both city scorers, 1e96ba5b, wv-castle-from-princes-st: the right range "a smooth (91,85,82)" and the left curtain
 *  (90,84,80) where R-wv3-a's grey-brown rubble reads about (123,132,134) in shade; a gabled block, x 862-918, y 372-402, near-black
 *  (38-46,42-53,47-61) beside them, way/41299980, its walls 0.55 of the range's from the city's per-block sandstone and Old Town lift).
 *  A Castle block's walls take `walls` over its cityBlockColours tint (about +-12% by block) in place of the city's per-block sandstone,
 *  band and lift, so every range is one grey-brown stone; the curtains take `curtain` over CASTLE_TONE.walls. Both lifted and cooled
 *  toward the photo's shade, short of it (the floodlit night takes them back down, waverley-night.ts CASTLE_NIGHT_WALLS). ASSUMED. */
/** Wave 17 C1 (city scorer, w16 castle p1: the battery (99,106,116), cool, where R-wv3-a's shaded rubble reads (84-102,99-111,104-114),
 *  "darker, warmer grey-brown"): the curtains' `curtain` 1.22,1.3,1.34 to 1.12,1.12,1.1 (pass 2: 1.04 with the warm stones read
 *  (90,83,73), browner than the photo's grey-brown), under the rubble's own warm stones
 *  (CASTLE_RUBBLE_FACE). ASSUMED. */
/** W32 C1 (both city baselines, 8c4c42f5: the curtains a clean buff, ~139,127,113 (luma ~129) at the castle view x 720-910, y 385-405,
 *  over the lit rock's ~100): MEASURED in R-wv3-a (in memory) the curtains in shade read ~100 luma, grey (88-95,103-105,109-110), under
 *  the lit rock's ~120 (rock:wall about 1.2; the sunlit west wall alone 170). `curtain` 1.12,1.12,1.1 to .62,.66,.62 (linear): the
 *  buff to a darker grey-brown about the lit rock's tone, blue still no more than red (the W17 pin); varied run to run by
 *  CASTLE_WALL_RUN (waverley-city-monuments.ts). ASSUMED within that. */
/** Pass 2 (landing scorer, w32 crag p1: the walls overshot, warm brown (98,91,77) and darker than the rock under them, ~89 against
 *  ~94; R-wv3-a's curtains ~1.2-1.3 of the lit rock, cool grey): `curtain` .62,.66,.62 to 1.02,1.08,1.02 (own capture c7: 1.12,1.18,1.12
 *  read 132 over the rock's 98, 1.35), a little under wave 31's brightness, green over red and blue to pull the buff toward grey; blue no more than red (the W17 pin), so the stone's own warm
 *  cast stays (R over B ~25, MEASURED c6), and the run-to-run variation (CASTLE_WALL_RUN) is kept. ASSUMED. */
/** W33 C1 (both fe31e32c city baselines: the curtains "a clean, level, pale buff band", ~(132,124,108) over the rock's ~83, 1.5):
 *  MEASURED (in memory) in R-wv3-a, the shaded curtains 91-101 luma against the shaded rock's 91-100 (about 1.0; only the sunlit west
 *  wall stands at ~170). `curtain` 1.02,1.08,1.02 to .5,.52,.5 (own capture c1: walls 76-87 over the rock's 74, 1.05-1.17), blue still
 *  no more than red (the W17 pin); by night the wash's gain doubles over the darker stone (waverley-night.ts CASTLE_NIGHT_WALLS). */
export const CASTLE_RUBBLE={walls:[1.72,1.78,1.78],curtain:[.5,.52,.5]} as const;
/** Wave 17 C1 (city scorer, w16 castle p1: R-wv3-a's baronial ranges rise over the north curtain across the middle; the frozen view
 *  showed one roof tip, x 867-900): a Castle range stands its height over the highest ground under its outline, its walls down to the
 *  lowest (as the Calton vaults do, CALTON_TOMBS), where the city seats a block on its lowest. The 16 m DTM rounds the summit's
 *  terraces down at their edges (CASTLE_WALL), so a range on the terrace's lip sank by the DTM's fall across it (up to 10 m on the
 *  barracks' outline). The ranges' heights are OSM's; only their seat changes. Only the ranges on the north terrace behind the
 *  battery, their centres in `box` (x0 x1 z0 z1: pass 1 seated every Castle block so, and the gatehouse by the summit curtain stood
 *  as a tall blank slab over the Half Moon Battery's tower). ASSUMED. */
/** Pass 2 (landing scorer, w17 castle p1: a windowed gable showing through under the bartizan at x 754-769, y 397-405, and a windowed
 *  face under the rock at x 752-770, y 419-428): way/761574427, a 2.5 m hut on the cliff's lip 2.5 m behind the battery's line, seated so
 *  stood 10.8 m. Only a range at least `behind` m (plan, centre) behind the battery's line (CASTLE_BATTERY.line) is seated high: one on
 *  the terrace, not on its lip. ASSUMED. */
export const CASTLE_SEAT={box:[-705,-615,295,372] as readonly number[],behind:6} as const;
const batteryDistance=([x,z]:Pt):number=>{const L=CASTLE_BATTERY.line;let d=Infinity;for(let i=1;i<L.length;i++){const a=L[i-1],q=L[i],dx=q[0]-a[0],dz=q[1]-a[1],t=Math.max(0,Math.min(1,((x-a[0])*dx+(z-a[1])*dz)/(dx*dx+dz*dz)));d=Math.min(d,Math.hypot(a[0]+dx*t-x,a[1]+dz*t-z));}return d;};
export const castleSeated=(p:Pt):boolean=>{const [x0,x1,z0,z1]=CASTLE_SEAT.box,[x,z]=p;return x>=x0&&x<=x1&&z>=z0&&z<=z1&&batteryDistance(p)>=CASTLE_SEAT.behind;};
export const castleSeat=<H extends {height:number}>(h:H,under:{min:number;max:number}):H=>({...h,height:h.height+under.max-under.min});
/** Wave 17 C1 (city scorer, w16 castle p1, wv-castle-from-princes-st x 693-921, y 362-405: the battery "one smooth cool-grey plane"
 *  (99,106,116), where R-wv3-a's curtains are darker, warmer grey-brown rubble). On the monuments' faces inside the Castle's box (eased
 *  over CASTLE_AIR.edge m; upright faces only, not the copings' tops), the stone is laid in rubble courses `course` m tall, each course's
 *  stones `stone` m long (shortest to longest, by course), each stone's tone +-`tone` and its hue between grey and `warm`, under broad
 *  weathering patches `patch` m across of +-`weather`: tone and hue only, on the faces' world position, so no geometry. ASSUMED, after
 *  R-wv3-a (the north curtains' rubble, read at about 0.3 m a pixel from Princes Street). */
/** W33 C1: the coursing legible from Princes Street (~.29 m a pixel): each course its own tone +-`courseTone` over a bed joint at `bed`
 *  of the stone, both faded as a course falls under a few pixels; the stones' tone `tone` .13 to .2 and the weathering .1 to .14, and
 *  the stones grey-brown (`warm` 1.05,1,.92 to 1,1,.97: the buff). ASSUMED. */
export const CASTLE_RUBBLE_FACE={course:.9,stone:[1.3,2.6],tone:.2,warm:[1,1,.97],weather:.14,patch:[7,5],courseTone:.1,bed:.7} as const;
export function castleRubble<M extends THREE.Material>(m:M):M{
 const before=m.onBeforeCompile,key=m.customProgramCacheKey(),[x0,x1,z0,z1]=CASTLE_CRAG.box.map(v=>v.toFixed(1)),e=CASTLE_AIR.edge.toFixed(1),R=CASTLE_RUBBLE_FACE,f=(v:number)=>v.toFixed(3);
 m.onBeforeCompile=(sh,r)=>{before.call(m,sh,r);
  sh.vertexShader=sh.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 vCastleRubW;\nvarying vec3 vCastleRubN;')
   .replace('#include <project_vertex>','#include <project_vertex>\nvCastleRubW = (modelMatrix * vec4(transformed,1.0)).xyz;\nvCastleRubN = normalize(mat3(modelMatrix)*objectNormal);');
  sh.fragmentShader=sh.fragmentShader.replace('#include <common>',`#include <common>
varying vec3 vCastleRubW;
varying vec3 vCastleRubN;
float castleRubHash(vec2 p){ return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453); }`).replace('#include <color_fragment>',`#include <color_fragment>
// castle-rubble-begin
{ vec3 n = normalize(vCastleRubN);
 float zone = smoothstep(${x0}-${e},${x0},vCastleRubW.x)*(1.0-smoothstep(${x1},${x1}+${e},vCastleRubW.x))*smoothstep(${z0}-${e},${z0},vCastleRubW.z)*(1.0-smoothstep(${z1},${z1}+${e},vCastleRubW.z))*(1.0-smoothstep(0.5,0.8,abs(n.y)));
 if(zone > 0.0){
  vec2 q = vec2(abs(n.x) > abs(n.z) ? vCastleRubW.z : vCastleRubW.x, vCastleRubW.y);
  float row = floor(q.y/${f(R.course)});
  float len = mix(${f(R.stone[0])},${f(R.stone[1])},castleRubHash(vec2(row,7.0)));
  float col = floor((q.x + castleRubHash(vec2(row,3.0))*len)/len);
  float h = castleRubHash(vec2(col,row));
  vec2 c = q/vec2(${f(R.patch[0])},${f(R.patch[1])}), i = floor(c), t = smoothstep(0.0,1.0,fract(c));
  float w = mix(mix(castleRubHash(i),castleRubHash(i+vec2(1.0,0.0)),t.x),mix(castleRubHash(i+vec2(0.0,1.0)),castleRubHash(i+vec2(1.0,1.0)),t.x),t.y);
  vec3 rub = mix(vec3(1.0),vec3(${R.warm.map(f).join(',')}),castleRubHash(vec2(row,col)+0.5))*(1.0+${f(R.tone)}*(2.0*h-1.0))*(1.0+${f(R.weather)}*(2.0*w-1.0));
  // W33 C1: each course its own tone and a shadowed bed joint under it, faded as a course falls under a few pixels (CASTLE_RUBBLE_FACE)
  float cAa = 1.0 - smoothstep(0.25,0.5,fwidth(q.y/${f(R.course)}));
  rub *= 1.0 + cAa*${f(R.courseTone)}*(2.0*castleRubHash(vec2(row,11.0))-1.0);
  rub *= mix(1.0, ${f(R.bed)}, cAa*(1.0-smoothstep(0.0,0.22,fract(q.y/${f(R.course)}))));
  diffuseColor.rgb *= mix(vec3(1.0),rub,zone); } }
// castle-rubble-end`);};
 m.customProgramCacheKey=()=>`${key}+castle-rubble`;
 return m;
}
export const inCastle=([x,z]:Pt):boolean=>{const [x0,x1,z0,z1]=CASTLE_CRAG.box;return x>=x0&&x<=x1&&z>=z0&&z<=z1;};
/** Whether a point lies inside a drawn Castle building (a mapped block whose centre is in the Castle's box, of 40 m2 or more: a hut or
 *  kiosk does not lower a curtain): the curtains drop to a parapet in front of them (CASTLE_FRONT). Wave 4 pass 3 (scorer: the left
 *  curtain hid the round tower's lowest window row, the tower 30 m behind it): a tall part (TALL_PART.height m or more) counts out to
 *  TALL_PART.reach m round its centre, so a curtain up to that far in front of it drops too. ASSUMED. */
export const TALL_PART={height:15,reach:20} as const;
export function castleBuildingAt():(p:Pt)=>boolean{
 const rings=scene().buildings.filter(b=>inCastle(centre([...b.outer]))&&(!WAVERLEY_CITY_OMIT_IDS.includes(b.id)||CASTLE_W55_IDS.includes(b.id))&&Math.abs(b.outer.reduce((s,p,i)=>{const q=b.outer[(i+1)%b.outer.length];return s+p[0]*q[1]-q[0]*p[1];},0))/2>=40).map(b=>b.outer);
 const tall=scene().buildings.filter(b=>inCastle(centre([...b.outer]))&&(!WAVERLEY_CITY_OMIT_IDS.includes(b.id)||CASTLE_W55_IDS.includes(b.id))&&b.tags?.['building:part']&&b.height>=TALL_PART.height).map(b=>centre([...b.outer]));
 return ([x,z])=>tall.some(c=>Math.hypot(x-c[0],z-c[1])<=TALL_PART.reach)||rings.some(r=>{let y=false;for(let i=0,j=r.length-1;i<r.length;j=i++){const a=r[i],q=r[j];if((a[1]>z)!==(q[1]>z)&&x<(q[0]-a[0])*(z-a[1])/(q[1]-a[1])+a[0])y=!y;}return y;});
}
/** W3 C1, round 2 (lead's ruling: reduce the haze per material, not WAVERLEY_HAZE): the Scottish haze's linear fog veiled the Castle about
 *  half at 1.2 km from Calton Hill, a pale smudge where R-wv3-c3 shows a dark crowning mass. On the city's own materials, a fragment in the
 *  Castle's box (CASTLE_CRAG.box, eased over CASTLE_AIR.edge m) has its fog depth scaled by CASTLE_AIR.depth. ASSUMED. Its monuments batch
 *  (the curtain walls) also takes CASTLE_TONE.walls there. */
export const CASTLE_AIR={depth:.35,edge:12} as const;
/** W4 C6: on the fabric and monuments (kind 'fabric') the same patch grades the fog depth up with distance outside the Castle's box
 *  (waverley-city-ground.ts CITY_HAZE). The ground (kind 'ground': the terrain, its cover, the crags) is not graded (round 1 of wave 4:
 *  graded, the Salisbury Crags' north end inside the extent went to a pale card in wv-north-bridge-west); instead the ground east and
 *  south of HOLYROOD_AIR's corner (eased over its `edge` m) veils as the park beyond the extent does (waverley-backdrop.ts PARK_AIR.depth),
 *  so the crag reads as one dark mass across the extent's edge. ASSUMED corner (the foot of the Crags and Calton Road's south side). */
export const HOLYROOD_AIR={x0:860,z0:380,edge:60,depth:PARK_AIR.depth} as const;
/** Wave 7 pass 2 (blind scorer: "stretched, smeared terrain texture on the central crag", castle view x 780-1000, y 400-600): the
 *  ground cover's painted map is projected from above, so on Castle Rock's steep faces each texel smears down the fall line. Inside the
 *  Castle's box (CASTLE_CRAG.box), where the ground's world normal leans past `from` (normal y) toward `to`, the cover's colour gives
 *  way to the crags' own jointed-rock map (CRAG_JOINTS), projected on whichever vertical plane the face turns to most (x-y or z-y), in
 *  the crag's mean tone (CASTLE_CRAG.tones, at its face share), so the rock between the drawn slabs is one material with them. ASSUMED.
 *  First capture: the box's hard edge cut a dark arch across the north face (z 270) and the 24 m tile read as a grid: the zone eases
 *  out over `edge` m beyond the box and the map's contrast is `contrast` of its own.
 *  Landing fix (scorer: the face "a lighter, even grey with a regular joint grid" that exposed the slabs' seams BASE's dark face hid,
 *  the lattice reading as masonry): the tone the ground's own dark grey-brown rock paint (ROCK_TONES, mean) at `tone`, the map at
 *  `contrast` .3. */
export const CASTLE_ROCK_FACE={from:.75,to:.5,edge:30,contrast:.3,tone:.75} as const;
/** W24 C1 (the w23 crag p2 landing scorer and the wave-24 brief: "sky through a fold" by day at wv-castle-from-princes-st x 752-760,
 *  y 424-428 and x 772-775, y 414-422, a pale plate by night at x 750-780, y 405-425). MEASURED, Node raycast from that eye: no hole -
 *  the crag's top under the north curtain stops at z 293-298 (world y about 57.4), and over it the foot of the wall run behind (a
 *  mapped building's wall at -629.1, 302.0 and the curtain's face and return at -631.9..-634.2, 303-304, world y 58.5-61.6, the
 *  ground there 58.7-62.3) shows as a grey sliver by day and the floodlit foot by night. A low rock ridge from `from` to `to` (x, z,
 *  in front of those faces), `depth` m deep, its crest `rise` m over the ground (each section jittered up to `rough` m), its feet
 *  `sink` m in, in the crag's basalt, covers the wall foot there as the rock does elsewhere. ASSUMED form. */
export const CRAG_PLUG={from:[-639,300.2] as Pt,to:[-623,300.2] as Pt,depth:3.2,rise:3.4,rough:.6,sink:1,sections:6} as const;
export function cragPlug(b:Batch,ground:Pick<Terrain,'heightAt'>):void{
 const P=CRAG_PLUG,h=(x:number,z:number)=>ground.heightAt(x,z),secs:[number,number,number][][]=[];
 for(let i=0;i<=P.sections;i++){const f=i/P.sections,x=P.from[0]+(P.to[0]-P.from[0])*f,z=P.from[1]+(P.to[1]-P.from[1])*f,end=i===0||i===P.sections?.35:1;
  const j=(k:number)=>(Math.sin(x*12.9898+k*78.233)*43758.5453%1)*P.rough,top=Math.max(h(x,z),h(x,z+P.depth/2+1))+P.rise*end+j(1);
  secs.push([[x,h(x,z-P.depth/2)-P.sink,z-P.depth/2],[x,top-.6*end+j(2),z-P.depth/4],[x,top,z+P.depth/8],[x,h(x,z+P.depth/2)-P.sink,z+P.depth/2]]);}
 for(let i=1;i<secs.length;i++)for(let k=1;k<4;k++)b.poly([secs[i-1][k-1],secs[i][k-1],secs[i][k],secs[i-1][k]],undefined,{facing:[0,.6,-1]});
 for(const s of [secs[0],secs.at(-1)!])b.poly(s,undefined,{facing:[s===secs[0]?-1:1,.3,0]});
}
/** W23 C1/C6 (owner's ruling 2026-12-02 20:11: the crag rebuilt to R-wv3-a; both city scorers, d752f33c: the crag (30,34,32) at
 *  castle view x 1000-1150, y 420-480 and (48,59,33) at x 690-760, y 430-500, black facet plates at its crest, a brown texture stretched
 *  down the steep faces, a green band at the wall foot, a smeared floodlit band at night). One basalt for the drawn crag
 *  (waverley-castle-crag) and the ground's steep faces in the Castle's box (castleRockFace), so they read as one rock. ASSUMED forms
 *  and tones, after R-wv3-a, unless MEASURED below.
 *  - Form, on the face's strike (each vertical plane's own pattern, blended by how far the face turns to it; v the height, so nothing
 *    is stretched down the fall line), the world point warped up to `warp` m: columns `col` m wide, their widths varied by
 *    `colVary` of a noise, each +-`columnAmp` in tone; the joints between them `joint` of a column wide, broken along their height
 *    (a `jointRun` m noise passing `jointBreak`) and darkened to `cleft` (the deep clefts); per column a shelf every `shelf` m (by
 *    hash), alternate columns offset half a band, a lit lip (+`lip`) over a shadowed undercut (-`undercut`), graded `grade` down the
 *    band, strongest on steep ground; a broad `patch` m mottle of +-`patchAmp`. Columns and shelves fade to their mean as they fall
 *    under a few pixels (screen derivatives), so the far rock does not shimmer into moire.
 *  - Scrub: soft clumps (a `scrubCell` m noise passing `scrubAt`, soft between) between `scrubDark` and `scrubLight` (linear), only
 *    on the shelves' tops and the gentler crest, never on an open face. The drawn crag's own vertex scrub cells are not used.
 *  - Light: the Castle's north face stands in shade under Waverley's noon sun, where R-wv3-a shows it in sun: `fill` of the sun's
 *    colour lights the rock from the sun's direction mirrored about the vertical (wrap `wrap`), `lit[0]` of itself in shade and
 *    `lit[1]` on the lit faces (patch and column noise passing `litAt`), less in the clefts; it scales with the sun (gone at night,
 *    where the unchanged floodlight lights the albedo) and fades out from `far[0]` to `far[1]` m from the eye, so from Calton Hill
 *    and North Bridge the Castle stays the dark mass R-wv3-c3 shows. The sun's direct light on up-facing rock is cut by up to
 *    `topDim` (the left crest's flat planes glared), and the drawn crag's normals have their up-down tilt eased to `flatten`.
 *  - The wall foot: on the ground in the Castle's box above `crest` m (world y: the curtains' feet stand at 58-80 m, the rock-foot
 *    bank's undergrowth under 30 m), ground steeper than `crestFlat` (normal y), grass or the top-down paint, is the rock too.
 *  - Tone: `tone` (sRGB), a warm grey-brown; pass 2 (landing scorer, w23-crag-p1: the lit rock chalky olive at (109,111,95), 20-40
 *    levels over the walls at (89,81,76), a blue cast on the right face, a regular joint grid, drape not ledges, hard olive scrub
 *    patches) asked for lit rock about (75-90,68-80,58-68), at or just under the walls, the clefts near (30-40,28-34,24-28). */
/** W24 C1/C6 (both city baselines, 915006f2, and the w23 crag p2 landing scorer: the face even, 5th/95th percentile luma 34/107 over
 *  x 640-1000, y 420-500; the lit rock (85,75,62) warm and dark against R-wv3-a's sunlit (139,143,111); the shelves stacked courses
 *  at x 900-1180, y 420-500; thin scrub dashes where R-wv3-a has large soft clumps): more range at both ends - the `tone` greyer and
 *  lighter, `lit` wider, the clefts (`cleft`) and undercuts (`undercut`) near black and the fill kept out of them (`cleftFill`);
 *  each shelf tilted up to `shelfTilt` (rise per run, by column), `shelfDrop` of them dropped, its lip and undercut `shelfThick`
 *  (a range) as thick by hash and faded out along the strike over a `lipFade` m noise; `jointDrop` of the joints dropped and the
 *  strike swung `colSwing` m over a 19 m noise, so the columns run 4 to 12 m wide; `recessShare` of the column-and-shelf cells stand
 *  back in shadow (`recess` of the tone, darkest under the overhang, unlit by the fill); scrub in two octaves on `scrubCell` m,
 *  seated in the clefts and recesses too and on the whole face below `scrubLow` (world y, eased between), and ivy masses over the
 *  face (an `ivyCell` m noise passing `ivyAt`), as soft clumps; the up-facing crest planes' sun cut `topDim` .45 to .6 (the left
 *  crest's fold edges, x 480-600, y 385-425). The recesses and the new scrub fade out with the fill (`far`). ASSUMED, after R-wv3-a.
 *  Pass 2 (landing scorer, w24 crag p1: the set-back cells rectangular dark boxes, soft vertical smears in the columns, lit rock about
 *  80 luma where R-wv3-a's is about (135,140,113), scrub green stains): the recesses are now shadows hanging under the shelves' lips,
 *  on their own `recessBand` m ledge lines (wandering `recessWander` m, shared by every column), `recessDepth` (a range, of the band) deep along a 2 m noise and broken along the strike by a 6 m noise passing 1 - `recessShare`,
 *  not by column; the column undercut (`undercut` .72 to .4) eased at the column's sides; the joints crisp; `lit` .5-2 to .85-3.1;
 *  each bush `bushShade` (dark base to lit crown) and the ivy under `ivyTop` (world y, the middle and lower face).
 *  Pass 3 (landing scorer, w24 crag p2: lit rock (96,97,72) chalky khaki, the brightest mass, over the walls' 94 luma; uniform black
 *  ink joints; soft blotches in the cells; a dark streak under a ledge at x 632-668, y 435-446): `tone` (90,89,79) to a cooler
 *  (86,86,81) and `lit` .85-3.1 to .55-1.85, the fill falling to `fillFoot` of itself below `fillFall` (world y); the joints `cleft`
 *  .12 to .2, their width wandering `jointWander` down their height with a ragged edge and a `jointLip` lit lip; the fill flat per
 *  column face (`litFlat`: a base, a share by the column's hash, a share by the broad mottle, so no column stands out as a stripe)
 *  under a `grain` grain on `grainCell` m; the hanging shadows `recess` .22 to .3, softer-ended along their `recessRun` m runs and fewer
 *  (`recessShare` .45 to .34). */
/** W25 C1/C6 (both city baselines, 023634bf, and the w24 crag p3 scorers: ink-black joints with no lit lip at x 700-704, y 405-450 and
 *  x 752-760, y 425-455; soft dark blotches at x 817-840, y 447-457 and x 730-750, y 424-439, and a horizontal scrub smear at x 792-838,
 *  y 413-422 (MEASURED, Node raycast from the frozen eye: the blotches lie on the drawn crag at world y 47-59, under the ivy's reach, the
 *  smear on its near-flat ledge tops at y 58-62, n.y .89, the scrub's seat, seen at a grazing angle; ASSUMED, the ivy and scrub); the rock lit about evenly with the walls, khaki
 *  (83,86,67) where R-wv3-a's lit rock is about (125,130,112) and its middle, lower and west faces in shade; the left crest pale and
 *  flat): the soft scrub and ivy taken out of the basalt (the crag's drawn scrub clumps, waverley-crag-scrub, stay the bushes); the joints
 *  shallower (`cleft` .2 to .42, the fill kept out of them `cleftFill` .95 to .5, so a core reads about luma 30-40, not ink) with a wider
 *  lit lip (`jointLip` .22 to .5, over `lipBand` joint widths); the recesses `recess` .3 to .45; the albedo `tone` a touch lighter and
 *  more neutral; the fill `fill` .8 to .85 but cooler (`fillTint`, the shade's sky bounce: the rock read yellow), falling to `fillFoot`
 *  .3 of itself below `fillFall` 52-68 m (world y: the crest lit, the face under it in shade; own capture p1: at 1.1 over 46-63 m the
 *  crest band out-shone the walls, 107 against 87 luma), gone with the sun (`sunGate`, the first light's mean colour: by night the moon's
 *  fill lit the rock edge to edge over the flood's pools), and `west` of itself on faces turned west
 *  (world normal x, eased over `westEase`); the up-facing crest planes' sun cut `topDim` .6 to .7; the broad mottle `patchAmp` .15 to .1.
 *  Pass 2 (landing scorer, w25 crag p1): `topDim` back to .6; the joints broken into shorter runs (`jointRun` 7 to 3.5 m), cores lifted
 *  (`cleft` .45, `cleftFill` .4); `scrub` back in the clefts and on the ledges under the wall foot (see castleBasalt). Own capture p2a:
 *  the plate (MEASURED, Node raycast: the drawn crag at x -649, y 55-60, n (.63,.67,-.39), under the wall's shadow) sloped past the
 *  near-flat seat, so the ledge seat starts at n.y .5 and the clumps cover more. ASSUMED, after R-wv3-a. */
/** W26 C6 (both city baselines, f3184577: the crag "too dark" at castle view x 700-1000, y 420-480, luma 65, against R-wv3-a's raw
 *  rock; the lead's correction: the capture runs at about 0.63 of the photos' values, so match the photo's ratios, not its numbers).
 *  MEASURED in R-wv3-a: lit rock luma 103-117 against the lit curtains' 162 and the lawn's 147, so rock/walls .64-.72 and rock/lawn
 *  .70-.80; on f3184577 the capture reads rock 65, walls 87-91, lawn 93 (.73, .70): the albedo and fill stay. A first pass lifted
 *  them (tone 106, fill 1.15) to luma 88, rock/walls 1.0 against the photo's .68: withdrawn. What does change: the west faces keep
 *  `west` .5 of the fill (was .45; the east shoulder, luma 52, .58 of the walls against the photo's shaded rock at .64); the wall-foot
 *  ledge scrub only east of `scrub.edge` (world x, a clean edge wandering `scrub.wander` m; its clumps' edges `ledgeAt` .42-.52 to .45-.49,
 *  so no translucent rim; R-wv3-a has bare rock up to the western walls), and there the bared crest (above `crestBand` m, west of
 *  `crestWest`) takes the face's columns, joints and shelves, and the whole crest `crestTone` of the tone, by height and place only (own capture g: at .85 the
 *  crest read 95, over the walls' 87; R-wv3-a's rock under the walls about .72 of them). ASSUMED.
 *  Pass 2 (landing scorer, w26 p1): pass 1's fill cut and tone on up-facing rock (`topFill` .3, `crestTone` .7 by normal) stepped facet
 *  by facet into a dark band of stretched facets: withdrawn for the jointing. */
/** W27 C6 (both city baselines, 1abe832f: the lit crag (62,67,54) at castle view x 700-1000, y 420-480 and (53,53,48) on the east
 *  shoulder, "about half" R-wv3-a's lit grey-brown). MEASURED in R-wv3-a, small boxes on the lit rock and the walls beside it (this
 *  wave's brief: set the rock as a ratio): lit rock luma 123-136 (x 830-1100, y 420-515), shaded rock 94, the curtains 101-121 and the
 *  sunlit lower curtain 141, so lit rock/walls .95-1.1 (the wave-26 figure, .64-.72, took the brightest curtain against the darker
 *  rock); on 1abe832f the capture reads rock 64 against walls 87 (.74). `tone` (sRGB) 90,89,86 to 110,107,104: the albedo about 1.22
 *  up, still warm-neutral (red over blue by 6), and `fill` .85 to .9, so the lit rock reads about .9 of the walls. ASSUMED. And the ledge scrub stops under
 *  `scrub.top` m (world y, eased): above it the ground climbs against the west curtain's foot (castle view x 600-695, y 378-395, ground
 *  77-81 m, MEASURED by Node raycast), where the scrub ran up onto the wall face.
 *  Pass 2 (landing scorer, w27 p1: the lit rock uniform at about 74-81 where R-wv3-a's faces turned from the sun and its lower buttresses
 *  sit in cooler, darker shade): a face whose horizontal normal turns from the sun's (eased over `away.ease`, the cosine between them)
 *  keeps `away.k` of the fill, tinted `away.cool`; the foot's fill `fillFoot` .3 to .22. By day only, with the fill (sunGate). ASSUMED.
 *  (own capture g5: at .5 the lit rock box, x 700-1000, y 420-480, fell back to 63, BASE's 64; g5b: at .7, 66. The castle view looks
 *  into the sun, so every face it sees is turned from it: `ease` -.25-.35 to -.95 to -.45, only the faces turned squarely away fall
 *  into the shade, the oblique ones keep the fill: contrast between faces, not a darker crag.) */
/** W28 C6 (city baseline s1, b415d3d0: the crag about 73 against the walls' 93 in the castle view, x 700-1100, y 400-480; this wave's
 *  brief: the photo's lit crag about .8-.85 of the walls, R-wv3-a lit rock ~130 against walls ~160): the faces the fill reaches square
 *  on (not turned from the sun, `away`, nor west, `west`) take `sunFace` of the fill, so the lit faces rise and the turned faces keep
 *  their shade (contrast between faces, not a paler crag). And the gentle ramp under the west curtain (castle view x 600-695, y 378-392,
 *  over `scrub.top`), a smooth slab both landing scorers named, breaks into the cliff's jointed blocks: a `ramp.cell` m cell pattern on the
 *  upright plane the castle eye looks at (its height drawn `ramp.rise` times; own captures g1, g2: laid on the ground plane, or leaning with depth, the
 *  grazing ramp spanned a cell a pixel and the pattern faded out; its fade eased to .6-1.2 cells a pixel; the columns' strike stretches on a gentle face, W25's ladder), each block `ramp.amp` lighter or darker, its joints
 *  `ramp.joint` dark over `ramp.width` of a cell, faded as a cell falls under a few pixels. ASSUMED. */
/** W30 C6 (city baseline s1, 4a847bfc: "a dark grey striped facet plate at the wall foot", castle view x 660-695, y 378-392, the ramp
 *  under the west curtain): `scrub.topRock` .6 to .85, `ramp.joint` .4 to .8 and `ramp.amp` .22 to .12, so it reads as the rock beside
 *  it. (Wave 30's crag clefts, broken lips, day tint and curtain stone, and the Scott path's verge and join, were withdrawn by the
 *  landing scorers: painted streaks, smeared ledges, verge halos.) ASSUMED. */
/** W31 C6 (both city baselines, 9f1ab05b: the crag a pale cool grey, ~104-110 luma, close to the walls' ~129; R-wv3-a's basalt
 *  darker and warmer, clearly under the masonry): `tone` (sRGB) 110,107,104 to 94,91,82, the albedo .85 of BASE's (luma 107 to 91)
 *  and warmer (red over blue 6 to 12, hue about 45), by tone only (no bands, clefts or streaks: wave 30's were withdrawn). MEASURED in
 *  R-wv3-a (in memory): lit rock luma 125-160 at hue 54-62, sat .15-.25, lit walls 140-200; shaded rock and walls both 87-109. On
 *  9f1ab05b the capture's lit rock reads ~100 against walls ~130 (MEASURED, x 780-1150, y 420-500 and x 720-910, y 385-405), so the
 *  brief's 15-25 levels darker (own capture c1: at 94,90,82 the lit rock read ~90 at hue 36-45, sat .22-.25, against the photo's
 *  54-62: green raised a level toward it). And (city s1 defect: repeated pale rectangular ledge stamps, x 700-1180, y 410-500) each shelf's lip and
 *  undercut runs only part of its column, from a per-shelf start (`stamp.start` of the column at most) for `stamp.len` of it, at
 *  `stamp.k` of its strength: shorter ledges of varied length and weight, still crisp (`stamp.edge` of a column; wave 30's smear held).
 *  ASSUMED. */
/** W31 pass 2 (landing scorer, w31 crag p1, section 4): the rock read slightly khaki-brown (hue 42, sat .23) where R-wv3-a's is a
 *  neutral olive-grey (hue about 63-77, sat .10-.20): `tone` 94,91,82 to 92,92,86 (hue 60, the reddest-free tone the red >= green rule
 *  allows; luma 91 to 92, so rock:wall stays ~.67). The pale ledge stamps that remained (x 815-845, y 415-432 and others): the lit lip
 *  at `stamp.lip` of the stamp's weight, the dark undercut kept (the ledge's shadow, not a pale dash). The low-resolution square block
 *  pattern across the face (x 600-1180, y 410-520): the 0.6 m `grain` hash, about 2 px a cell at the castle view (MEASURED: the face
 *  ~275 m from the eye, ~0.29 m a pixel), from .1 to .035. The ramp under the west curtain (x 660-695, y 378-392, 109 against the
 *  west rock's ~91): `scrub.topRock` .85 to .72. ASSUMED. */
/** W32 C6 (city s2, 8c4c42f5: "repeated pale rectangular ledge stamps", x 700-1160, y 410-500): `stamp.lip` .45 to .2, the painted lips
 *  near the rock's tone, now that the columns and clefts stand in the geometry (waverley-city-monuments.ts CRAG_COLUMNS); and the fill's
 *  `wrap` 1.2 to .5, so a column or a cleft's side turned from the fill falls into shade (with 1.2 every facing took about the same
 *  fill, the even mid-grey face the scorers name) while the faces square to it keep wave 31's lit tone. Pass 2 (landing scorer, w32
 *  crag p1: painted green streak stamps on the left crag, x 600-720, y 395-440): the cleft scrub's noise gate `scrub.cleftAt` .42-.52
 *  to .52-.62, fewer and shorter streaks. ASSUMED. */
/** W33 C6 (both fe31e32c city baselines: the crag "pale clean mid-grey flat facets" (~100,97,84) with stamped pale ledges and painted
 *  green patches; the left slab, castle view x 615-690, y 390-445, inclined strata): MEASURED (in memory) in R-wv3-a, rock ~96-115 luma
 *  against the sky's 238 (.42); on fe31e32c the capture read 83 against 170 (.49). The day `fill` .9 to .55 (the albedo, and so the night
 *  flood, kept; own capture c1: rock 83 to 74); the joints carried further and more of them (`jointBreak` .42-.62 to .3-.5, `jointDrop`
 *  .4 to .25, the W24 floor) and darker (`cleft` .45 to .35, the W25 floor), the shelves fewer (`shelfDrop` .4 to .55), so the faces
 *  read as uprights; no lit lip on a shelf (`stamp.lip` .2 to 0: the pale stamps); the ledge scrub on few ledges (`scrub.ledgeAt` .45-.49
 *  to .8-.84) and darker (`scrub.tone` .9 to .7): the green patches. ASSUMED within that. */
/** W33 pass 2 (landing scorer, w33 crag p1: under-35 luma pixels 2% to 10%, "cut slashes", pale strips edging them, a pale wedge at castle
 *  view x 1055-1075, y 437-462): the slots' floor about luma 40 (`cleft` .35 to .5; own capture c5: .7 smoothed the joints away, no hanging shadow doubled in a slot, the scrub's
 *  `dark` end lifted); `jointLip` .5 to 0 (the strips, day and night); the drawn crag's treads under `treadTop` m (world y; the wedge
 *  is one, MEASURED by Node raycast, n.y .79 at y 46-51) at `treadRock`; `shelfDrop` .55 to .45 (shadowed ledges back on the sheets). */
export const CASTLE_BASALT={treadRock:.5,treadTop:[50,54] as [number,number],ledgeRock:.6,sunFace:1.3,ramp:{cell:2.6,rise:1.6,amp:.12,joint:.8,width:.12},tone:[92,92,86] as const,stamp:{start:.45,len:[.3,.8] as [number,number],k:[.35,1] as [number,number],edge:.06,lip:0},warp:1.2,col:4,colVary:1.4,joint:.14,jointBreak:[.3,.5] as [number,number],jointRun:3.5,cleft:.5,cleftFill:.4,shelf:[4,9] as [number,number],lip:.3,undercut:.4,grade:.15,columnAmp:.1,patch:9,patchAmp:.1,lit:[.55,1.85] as [number,number],litAt:[.4,.65] as [number,number],fill:.55,sunGate:[.5,1.5] as [number,number],fillTint:[.93,.98,1.12] as const,west:.5,crestTone:.6,crestBand:[51,57] as [number,number],crestWest:[-644,-636] as [number,number],westEase:[-.7,.2] as [number,number],topDim:.6,far:[450,800] as [number,number],wrap:.5,flatten:.4,crest:45,crestFlat:.97,
 shelfTilt:.2,shelfDrop:.45,shelfThick:[.55,1.5] as [number,number],lipFade:12,jointDrop:.25,colSwing:5,recess:.45,recessShare:.34,recessRun:6,jointWander:[.5,1.8] as [number,number],jointLip:0,lipBand:[1.15,2.6] as [number,number],grain:.035,grainCell:.6,litFlat:[.4,.35,.2] as [number,number,number],fillFoot:.22,fillFall:[52,68] as [number,number],away:{k:.55,ease:[-.95,-.45] as [number,number],cool:[.9,.97,1.1] as const},recessDepth:[.12,.5] as [number,number],recessBand:6.5,recessWander:3,
 scrub:{halo:2.6,cleftCell:[2.5,1.2] as [number,number],cleftAt:[.52,.62] as [number,number],ledgeBias:.8,ledgeMid:.62,ledgeY:[52,56] as [number,number],ledgeCell:2.2,ledgeAt:[.8,.84] as [number,number],edge:-636,wander:4,top:[69,73] as [number,number],topRock:.72,tone:.7,dark:[.034,.041,.022] as const,light:[.05,.07,.026] as const}} as const;
const castleBasaltTone=()=>CASTLE_BASALT.tone.map(c=>Math.pow(c/255,2.2));
/** The GLSL helpers both crag materials share (CASTLE_BASALT): a value noise and the basalt colour at a world point and normal. */
function castleBasaltGlsl(map:string):string{
 const B=CASTLE_BASALT,t=castleBasaltTone().map(v=>v.toFixed(4)).join(',');
 return `uniform sampler2D ${map};
float castleBasaltHash( vec3 p ) { p = fract( p * 0.3183099 + 0.1 ); p *= 17.0; return fract( p.x * p.y * p.z * ( p.x + p.y + p.z ) ); }
float castleBasaltNoise( vec3 x ) { vec3 i = floor( x ), f = fract( x ); f = f * f * ( 3.0 - 2.0 * f );
 return mix( mix( mix( castleBasaltHash( i ), castleBasaltHash( i + vec3( 1, 0, 0 ) ), f.x ), mix( castleBasaltHash( i + vec3( 0, 1, 0 ) ), castleBasaltHash( i + vec3( 1, 1, 0 ) ), f.x ), f.y ),
  mix( mix( castleBasaltHash( i + vec3( 0, 0, 1 ) ), castleBasaltHash( i + vec3( 1, 0, 1 ) ), f.x ), mix( castleBasaltHash( i + vec3( 0, 1, 1 ) ), castleBasaltHash( i + vec3( 1, 1, 1 ) ), f.x ), f.y ), f.z ); }
float castleBasaltLit = 0.0;
// one vertical plane's columns and shelves at strike u m and height y m: (shade, cleft, shelf top, column hash), each faded to its
// mean as it falls under a few pixels (no moire at distance)
vec4 castleBasaltCols( float u, float y, float steepK, out float rec ) {
 float uu = ( u + ${(2*B.colSwing).toFixed(2)}*( castleBasaltNoise( vec3( u/19.0, y/31.0, 5.7 ) ) - 0.5 ) )/${B.col.toFixed(2)} + ${B.colVary.toFixed(2)}*castleBasaltNoise( vec3( u/7.0, y/23.0, 1.3 ) );
 float ci = floor( uu ), cf = fract( uu ), ch = castleBasaltHash( vec3( ci, 3.1, 7.7 ) );
 float aaU = 1.0 - smoothstep( 0.15, 0.45, fwidth( uu ) ), aaY = 1.0 - smoothstep( 0.08, 0.3, fwidth( y/${B.shelf[0].toFixed(2)} ) );
 // each joint broken along its height and only some of them deep, so the columns do not read as a ruled fence; W24: some dropped
 float jStr = smoothstep( ${B.jointBreak[0].toFixed(2)}, ${B.jointBreak[1].toFixed(2)}, castleBasaltNoise( vec3( floor( uu + 0.5 )*1.7, y/${B.jointRun.toFixed(1)}, 4.1 ) ) );
 jStr *= step( ${B.jointDrop.toFixed(2)}, castleBasaltHash( vec3( floor( uu + 0.5 ), 8.8, 2.2 ) ) );
 // pass 3 (scorer, w24 crag p2: uniform pure-black 2-3 px joints read as drawn cracks): each joint's width wanders down its height
 // and its edge is ragged (a 0.6 m grain), so a cleft reads recessed; a lit lip runs along one side of it (in the returned shade)
 float jw = ${B.joint.toFixed(3)}*( 0.6 + 0.8*ch )*mix( ${B.jointWander[0].toFixed(2)}, ${B.jointWander[1].toFixed(2)}, castleBasaltNoise( vec3( floor( uu + 0.5 )*3.1, y/2.3, 6.2 ) ) );
 float jd = min( cf, 1.0 - cf ) + 0.25*jw*( castleBasaltNoise( vec3( u/0.6, y/0.6, 1.9 ) ) - 0.5 );
 // pass 2 (scorer, w24 crag p1: soft vertical smears in the columns): a crisp joint edge, not a gradient across the column
 float joint = steepK*aaU*jStr*( 1.0 - smoothstep( 0.7*jw, jw, jd ) );
 // W25 (scorers, 023634bf: the joints ink slashes with no lit lip): the lip over lipBand joint widths, a pixel or two at the castle view
// pass 3 (landing scorer, w25 crag p2: a ladder of lit dashes on the gentle west ramp): the joint and its lip on the steep faces only
 float jointLip = steepK*aaU*jStr*step( 0.5, cf )*smoothstep( jw, ${B.lipBand[0].toFixed(2)}*jw, jd )*( 1.0 - smoothstep( ${(B.lipBand[1]*.75).toFixed(2)}*jw, ${B.lipBand[1].toFixed(2)}*jw, jd ) );
 float hb = mix( ${B.shelf[0].toFixed(2)}, ${B.shelf[1].toFixed(2)}, castleBasaltHash( vec3( ci, 5.3, 1.1 ) ) );
 // W24: each column's shelves tilted, some dropped, of varied thickness, their lips fading out along the strike
 float band = ( y + ${B.shelfTilt.toFixed(2)}*( 2.0*castleBasaltHash( vec3( ci, 9.1, 3.3 ) ) - 1.0 )*u )/hb + 0.5*ch + 0.5*mod( ci, 2.0 );
 float bi = floor( band ), lf = fract( band ), th = mix( ${B.shelfThick[0].toFixed(2)}, ${B.shelfThick[1].toFixed(2)}, castleBasaltHash( vec3( ci, bi, 4.4 ) ) );
 float keep = step( ${B.shelfDrop.toFixed(2)}, castleBasaltHash( vec3( ci, bi, 6.6 ) ) )*smoothstep( 0.3, 0.6, castleBasaltNoise( vec3( u/${B.lipFade.toFixed(1)}, bi*1.7, 2.9 ) ) );
 float lip = smoothstep( 1.0 - 0.16*th, 1.0 - 0.08*th, lf ), under = smoothstep( 0.84 - 0.24*th, 0.84 - 0.06*th, lf )*( 1.0 - smoothstep( 0.82, 0.88, lf ) );
 // W31 C6 (city s1: repeated pale rectangular ledge stamps): each shelf's lip and undercut over part of its column, varied in weight (CASTLE_BASALT.stamp)
 float stampA = ${B.stamp.start.toFixed(2)}*castleBasaltHash( vec3( ci, bi, 8.3 ) );
 float stampB = stampA + mix( ${B.stamp.len[0].toFixed(2)}, ${B.stamp.len[1].toFixed(2)}, castleBasaltHash( vec3( ci, bi, 3.9 ) ) );
 float stamp = mix( ${B.stamp.k[0].toFixed(2)}, ${B.stamp.k[1].toFixed(2)}, castleBasaltHash( vec3( ci, bi, 5.9 ) ) )*smoothstep( stampA, stampA + ${B.stamp.edge.toFixed(2)}, cf )*( 1.0 - smoothstep( stampB - ${B.stamp.edge.toFixed(2)}, stampB, cf ) );
 lip *= stamp*${B.stamp.lip.toFixed(2)}; // pass 2 (w31 p1 scorer: pale stamps remain): the lit lip at stamp.lip of the undercut's weight
 under *= stamp;
 // pass 2: the undercut and the shelf top (the scrub's seat) eased toward the column's sides, so a column-bounded band does not read as a box (the hanging shadow, rec, is the dark)
 under *= smoothstep( 0.0, 0.35, min( cf, 1.0 - cf ) );
 float shelf = 1.0 + aaY*steepK*keep*( ${B.lip.toFixed(2)}*lip - ${B.undercut.toFixed(2)}*under - ${B.grade.toFixed(2)}*( 0.5 - lf ) );
 // W24: some column-and-shelf cells stand back in shadow (darkest under the overhang above, easing down), their sides on the joints
 // pass 2 (scorer, w24 crag p1: the set-back cells read as rectangular dark boxes): an undercut shadow hanging under the shelf's lip,
 // its lower edge ragged (a 2 m noise along the strike) and its run broken along the strike by a 6 m noise, not bounded by the columns
 // on its own ledge lines, wandering over a 9 m noise and shared by every column (a column's own shelves would clip it to a box)
 float gb = ( y + ${B.recessWander.toFixed(1)}*castleBasaltNoise( vec3( u/9.0, 0.7, 5.1 ) ) )/${B.recessBand.toFixed(1)}, gi = floor( gb ), gf = fract( gb );
 float hang = mix( ${B.recessDepth[0].toFixed(2)}, ${B.recessDepth[1].toFixed(2)}, castleBasaltNoise( vec3( u/2.1, gi*1.9, 3.1 ) ) );
 float run = smoothstep( ${(1-B.recessShare).toFixed(2)}, ${(1-B.recessShare+.25).toFixed(2)}, castleBasaltNoise( vec3( u/${B.recessRun.toFixed(1)}, gi*2.3, 7.7 ) ) );
 rec = aaU*aaY*steepK*run*smoothstep( 0.8 - hang, 0.84 - hang, gf )*( 1.0 - smoothstep( 0.82, 0.86, gf ) );
 // W25 pass 2: z, the cleft and its halo (the scrub's seat in the clefts)
 return vec4( shelf*( 1.0 + ${B.jointLip.toFixed(2)}*jointLip )*( 1.0 + aaU*${B.columnAmp.toFixed(3)}*( 2.0*ch - 1.0 ) ), joint, aaU*jStr*( 1.0 - smoothstep( jw, ${B.scrub.halo.toFixed(2)}*jw, jd ) ), mix( 0.5, ch, aaU ) );
}
vec3 castleBasalt( vec3 w, vec3 n ) {
 vec3 q = w + ${B.warp.toFixed(2)}*vec3( castleBasaltNoise( w/5.0 ) - 0.5, 0.5*( castleBasaltNoise( w/5.0 + 2.3 ) - 0.5 ), castleBasaltNoise( w/5.0 + 7.1 ) - 0.5 );
 float wx = pow( abs( n.x ), 4.0 ), wz = pow( abs( n.z ), 4.0 ), ws = max( wx + wz, 1e-4 );
 float steepK = 1.0 - smoothstep( 0.6, 0.9, abs( n.y ) );
 // W26 pass 2 (landing scorer, w26 p1: the bared crest under the western walls, x 800-1100, y 393-412, smooth with stretched facets):
 // above crestBand m and west of crestWest (world x, eased) the crest takes the face's columns, joints and shelves too
 float crestJ = smoothstep( ${B.crestBand[0].toFixed(1)}, ${B.crestBand[1].toFixed(1)}, w.y )*( 1.0 - smoothstep( ${B.crestWest[0].toFixed(1)}, ${B.crestWest[1].toFixed(1)}, w.x ) );
 steepK = max( steepK, crestJ );
 // the face's strike: each vertical plane's own pattern, blended by how far the face turns to it
 float recX, recZ;
 vec4 c = ( castleBasaltCols( q.z, q.y, steepK, recX )*wx + castleBasaltCols( q.x + 61.7, q.y, steepK, recZ )*wz )/ws;
 float p = 0.65*castleBasaltNoise( q/${B.patch.toFixed(2)} ) + 0.35*castleBasaltNoise( q/${(B.patch/2.7).toFixed(2)} + 4.7 );
 vec3 rock = vec3( ${t} )*c.x*( 1.0 + ${B.patchAmp.toFixed(3)}*( 2.0*p - 1.0 ) );
 rock *= mix( 1.0, ${B.cleft.toFixed(2)}, c.y );
 // W24: the recessed cells near black and unlit (gone with the fill past the far fade, so the far Castle stays one dark mass)
 float near = 1.0 - smoothstep( ${B.far[0].toFixed(1)}, ${B.far[1].toFixed(1)}, length( w - cameraPosition ) );
 float rec = near*( recX*wx + recZ*wz )/ws;
 rec *= 1.0 - c.y; // W33 pass 2: no hanging shadow doubled in a slot
 rock *= mix( 1.0, ${B.recess.toFixed(2)}, rec );
 // W26 C6: the bared western crest (crestJ) at crestTone, by height and place only (pass 2, landing scorer, w26 p1: a tone keyed to
 // the normal stepped facet by facet, a dark band of stretched diagonal facets at castle view x 985-1085, y 393-412)
 // (own capture w26g3: gated to the west with the jointing, the crest's east side read as pale rock between the kept scrub, x 790-830, y 410-418: the tone on the whole crest)
 rock *= mix( 1.0, ${B.crestTone.toFixed(2)}, smoothstep( ${B.crestBand[0].toFixed(1)}, ${B.crestBand[1].toFixed(1)}, w.y ) );
 // pass 3 (scorer: soft blotches inside the cells read as stretched texture): the fill flat per column face, under a fine grain
 // (near only, and gone as a grain cell falls under a pixel, so the far rock does not speckle)
 rock *= 1.0 + near*( 1.0 - smoothstep( 0.3, 1.0, fwidth( q.y )/${B.grainCell.toFixed(2)} ) )*${B.grain.toFixed(2)}*( castleBasaltHash( floor( q/${B.grainCell.toFixed(2)} ) ) - 0.5 );
 castleBasaltLit = ( ${B.litFlat[0].toFixed(2)} + ${B.litFlat[1].toFixed(2)}*c.w + ${B.litFlat[2].toFixed(2)}*( p - 0.5 ) )*( 1.0 - ${B.cleftFill.toFixed(2)}*max( c.y, rec ) );
 // W25 (scorers, 023634bf: soft dark blotches and a stretched scrub smear): no soft scrub masses or ivy over the open face.
 // Pass 2 (landing scorer, w25 crag p1: the face bare where the owner's ruling and R-wv3-a put scrub in the clefts; a dark facet plate
 // exposed on the ledge under the wall foot, x 825-857, y 411-428): dark-green scrub in runs along some clefts and their halo (a noise
 // drawn out down the cleft), and on the near-flat ledges just under the wall foot, in clumps (ledgeCell m), as BASE's green ledges
 // pass 3 (landing scorer, w25 crag p2: a regular ladder of green dashes on the gentle west ramp, x 612-700, y 378-395, the columns'
 // joints repeating there): cleft scrub on the steep faces only (steepK)
 float scC = steepK*c.z*smoothstep( ${B.scrub.cleftAt[0].toFixed(2)}, ${B.scrub.cleftAt[1].toFixed(2)}, castleBasaltNoise( vec3( q.x/${B.scrub.cleftCell[0].toFixed(2)}, q.y/${B.scrub.cleftCell[1].toFixed(2)}, q.z/${B.scrub.cleftCell[0].toFixed(2)} ) + 9.3 ) );
 // pass 3 (landing scorer, w25 crag p2: scrub cut to triangles on the left crest, x 470-560, y 395-430: the n.y gate stepped at each
 // facet's edge): the normal only biases the world noise's threshold (ledgeBias about ledgeMid), so a clump's edge follows the noise
 // (own capture p3b: at ledgeAt .34-.44 noise peaks left dark spots on the vertical faces, so .42-.52)
 float scL = near*smoothstep( ${B.scrub.ledgeY[0].toFixed(1)}, ${B.scrub.ledgeY[1].toFixed(1)}, w.y )*smoothstep( ${B.scrub.ledgeAt[0].toFixed(2)}, ${B.scrub.ledgeAt[1].toFixed(2)}, castleBasaltNoise( q/${B.scrub.ledgeCell.toFixed(2)} + 4.1 ) + ${B.scrub.ledgeBias.toFixed(2)}*( n.y - ${B.scrub.ledgeMid.toFixed(2)} ) );
 // W26 C6 (both city baselines, f3184577: the wall-foot scrub a continuous dark strip with pale chips, x 780-1100, y 405-425): east only
 // pass 2 (landing scorer, w26 p1: the fade a translucent pale smear, x 755-785, y 403-417): a clean edge at scrub.edge m, wandering scrub.wander m
 scL *= smoothstep( -0.3, 0.3, w.x - ${B.scrub.edge.toFixed(1)} + ${B.scrub.wander.toFixed(1)}*( castleBasaltNoise( vec3( w.y/3.0, w.z/3.0, 7.7 ) ) - 0.5 ) );
 // W27 C6: none above the west curtain's foot (CASTLE_BASALT.scrub.top)
 scL *= 1.0 - smoothstep( ${B.scrub.top[0].toFixed(1)}, ${B.scrub.top[1].toFixed(1)}, w.y );
 // and the rock there in the wall's shade (own captures g1, g2: bared and lit from above, the ramp read 104, then 96 at .7, against the walls' 78-87)
 rock *= mix( 1.0, ${B.scrub.topRock.toFixed(2)}, smoothstep( ${B.scrub.top[0].toFixed(1)}, ${B.scrub.top[1].toFixed(1)}, w.y ) );
 // W33 C6 (own capture c2: with the ledge paint gone, pale plates on the eastern ledges, castle view x 735-785, y 405-420): the
 // up-facing rock the scrub covered (its height band and its edge) at CASTLE_BASALT.ledgeRock of the tone
 rock *= mix( 1.0, ${B.ledgeRock.toFixed(2)}, smoothstep( 0.2, 0.6, n.y )*smoothstep( ${B.scrub.ledgeY[0].toFixed(1)}, ${B.scrub.ledgeY[1].toFixed(1)}, w.y )*( 1.0 - smoothstep( ${B.scrub.top[0].toFixed(1)}, ${B.scrub.top[1].toFixed(1)}, w.y ) )*smoothstep( -8.0, 8.0, w.x - ${B.scrub.edge.toFixed(1)} ) );
 // W28 C6: the ramp there broken into jointed blocks seen from above (CASTLE_BASALT.ramp)
 { vec2 rp = vec2( w.x, ${B.ramp.rise.toFixed(2)}*w.y )/${B.ramp.cell.toFixed(2)} + 0.6*vec2( castleBasaltNoise( w/3.1 + 1.7 ), castleBasaltNoise( w/3.1 + 8.3 ) );
  vec2 ri = floor( rp ), rf = fract( rp ); float d1 = 8.0, d2 = 8.0, rh = 0.0;
  for ( int j = -1; j <= 1; j ++ ) for ( int i = -1; i <= 1; i ++ ) { vec2 o = vec2( float( i ), float( j ) ), c = o + 0.15 + 0.7*vec2( castleBasaltHash( vec3( ri + o, 2.3 ) ), castleBasaltHash( vec3( ri + o, 6.1 ) ) );
   float d = length( c - rf ); if ( d < d1 ) { d2 = d1; d1 = d; rh = castleBasaltHash( vec3( ri + o, 4.4 ) ); } else if ( d < d2 ) d2 = d; }
  float rAa = near*( 1.0 - smoothstep( 0.6, 1.2, fwidth( rp.x ) + fwidth( rp.y ) ) )*( 1.0 - steepK )*smoothstep( ${B.scrub.top[0].toFixed(1)}, ${B.scrub.top[1].toFixed(1)}, w.y );
  float rJ = 1.0 - smoothstep( ${B.ramp.width.toFixed(2)}, ${(2*B.ramp.width).toFixed(2)}, d2 - d1 );
  rock *= mix( 1.0, ( 1.0 + ${B.ramp.amp.toFixed(2)}*( 2.0*rh - 1.0 ) )*mix( 1.0, ${B.ramp.joint.toFixed(2)}, rJ ), rAa ); }
 vec3 scrub = ${B.scrub.tone.toFixed(2)}*mix( vec3( ${B.scrub.dark.map(v=>v.toFixed(3)).join(', ')} ), vec3( ${B.scrub.light.map(v=>v.toFixed(3)).join(', ')} ), castleBasaltNoise( q/0.9 + 2.0 ) );
 return mix( rock, scrub, max( scC, scL ) );
}`;
}
/** The day fill (CASTLE_BASALT.fill) on the rock: `weight` the share of the fragment that is rock. */
const castleBasaltFill=(weight:string,world:string)=>`#if NUM_DIR_LIGHTS > 0
 { vec3 sunW = ( vec4( directionalLights[ 0 ].direction, 0.0 ) * viewMatrix ).xyz;
  vec3 fillV = normalize( ( viewMatrix * vec4( -sunW.x, sunW.y, -sunW.z, 0.0 ) ).xyz );
  float fillK = clamp( ( dot( normal, fillV ) + ${CASTLE_BASALT.wrap.toFixed(2)} ) / ${(1+CASTLE_BASALT.wrap).toFixed(2)}, 0.0, 1.0 );
  fillK *= 1.0 - smoothstep( ${CASTLE_BASALT.far[0].toFixed(1)}, ${CASTLE_BASALT.far[1].toFixed(1)}, length( ${world} - cameraPosition ) );
  // pass 3 (scorer, w24 crag p2: the lit rock out-shone the walls): the middle and lower face fall into shade
  fillK *= mix( ${CASTLE_BASALT.fillFoot.toFixed(2)}, 1.0, smoothstep( ${CASTLE_BASALT.fillFall[0].toFixed(1)}, ${CASTLE_BASALT.fillFall[1].toFixed(1)}, ${world}.y ) );
  // W25 (own capture p1: by night the moon's fill lit the rock edge to edge): the fill only under the sun (CASTLE_BASALT.sunGate)
  fillK *= smoothstep( ${CASTLE_BASALT.sunGate[0].toFixed(2)}, ${CASTLE_BASALT.sunGate[1].toFixed(2)}, dot( directionalLights[ 0 ].color, vec3( 0.3333 ) ) );
  // W25 (scorers, 023634bf: R-wv3-a's west faces in shade): the faces turned west keep CASTLE_BASALT.west of the fill
  fillK *= mix( ${CASTLE_BASALT.west.toFixed(2)}, 1.0, smoothstep( ${CASTLE_BASALT.westEase[0].toFixed(2)}, ${CASTLE_BASALT.westEase[1].toFixed(2)}, ( vec4( normal, 0.0 ) * viewMatrix ).x ) );
  // W27 pass 2 (landing scorer, w27 p1: the lit rock uniform at 74-81): the faces turned from the sun keep away.k of the fill, cooler (CASTLE_BASALT.away)
  float awayK = 1.0 - smoothstep( ${CASTLE_BASALT.away.ease[0].toFixed(2)}, ${CASTLE_BASALT.away.ease[1].toFixed(2)}, dot( normalize( ( vec4( normal, 0.0 ) * viewMatrix ).xz + vec2( 1e-4, 0.0 ) ), normalize( sunW.xz + vec2( 1e-4, 0.0 ) ) ) );
  fillK *= mix( 1.0, ${CASTLE_BASALT.away.k.toFixed(2)}, awayK );
  // W28 C6: the faces the fill reaches square on lifted (CASTLE_BASALT.sunFace)
  fillK *= mix( ${CASTLE_BASALT.sunFace.toFixed(2)}, 1.0, max( awayK, 1.0 - smoothstep( ${CASTLE_BASALT.westEase[0].toFixed(2)}, ${CASTLE_BASALT.westEase[1].toFixed(2)}, ( vec4( normal, 0.0 ) * viewMatrix ).x ) ) );
  reflectedLight.directDiffuse *= 1.0 - ${weight} * ${CASTLE_BASALT.topDim.toFixed(2)} * smoothstep( 0.55, 0.9, ( vec4( normal, 0.0 ) * viewMatrix ).y );
  reflectedLight.indirectDiffuse += ${weight} * fillK * mix( ${CASTLE_BASALT.lit[0].toFixed(2)}, ${CASTLE_BASALT.lit[1].toFixed(2)}, castleBasaltLit ) * ${CASTLE_BASALT.fill.toFixed(3)} * mix( vec3( 1.0 ), vec3( ${CASTLE_BASALT.away.cool.map(v=>v.toFixed(2)).join(', ')} ), awayK ) * directionalLights[ 0 ].color * vec3( ${CASTLE_BASALT.fillTint.map(v=>v.toFixed(2)).join(', ')} ) * BRDF_Lambert( diffuseColor.rgb ); }
#endif`;
/** W23 C1: the drawn Castle crag (waverley-castle-crag) in the basalt (CASTLE_BASALT), its scrub kept, its normals' tilt eased. */
export function castleCragBasalt<M extends THREE.Material>(m:M):M{
 const before=m.onBeforeCompile,key=m.customProgramCacheKey(),rock=cragJointTexture(),B=CASTLE_BASALT;
 m.onBeforeCompile=(sh,r)=>{before.call(m,sh,r);sh.uniforms.castleBasaltMap={value:rock};sh.uniforms.cragReliefMap={value:cragReliefTexture()};
  sh.vertexShader=sh.vertexShader.replace('#include <common>',`#include <common>\nvarying vec3 vCastleBasaltW;\nvarying vec3 vCastleBasaltN;\n${castleVegVertex}`)
   .replace('#include <project_vertex>',`#include <project_vertex>\nvCastleBasaltW = (modelMatrix * vec4(transformed,1.0)).xyz;\nvCastleBasaltN = normalize(mat3(modelMatrix)*objectNormal);\n${castleVegVertexSet}`);
  sh.fragmentShader=sh.fragmentShader.replace('#include <common>',`#include <common>\nvarying vec3 vCastleBasaltW;\nvarying vec3 vCastleBasaltN;\n${castleBasaltGlsl('castleBasaltMap')}\n${cragReliefGlsl(castleBasaltTone(),B.far)}\n${castleVegGlsl()}`)
   .replace('#include <color_fragment>',`#include <color_fragment>
cragReliefK = cragReliefNear( vCastleBasaltW ); // W35 C6: the baked relief near (waverley-w35-crag.ts); the basalt below far off
if ( cragReliefK < 1.0 )
// castle-basalt-begin
{ vec3 n = normalize(vCastleBasaltN);
 diffuseColor.rgb = castleBasalt(vCastleBasaltW, n);
 diffuseColor.rgb *= mix( 1.0, ${B.treadRock.toFixed(2)}, smoothstep( 0.5, 0.7, n.y )*( 1.0 - smoothstep( ${B.treadTop[0].toFixed(1)}, ${B.treadTop[1].toFixed(1)}, vCastleBasaltW.y ) ) ); }
// castle-basalt-end
if ( cragReliefK > 0.0 ) { diffuseColor.rgb = mix( diffuseColor.rgb, cragRelief( vCastleBasaltW, normalize( vCastleBasaltN ) ), cragReliefK ); castleBasaltLit = mix( castleBasaltLit, ${CRAG_RELIEF.lit.toFixed(2)}, cragReliefK ); }
diffuseColor.rgb = castleVeg( diffuseColor.rgb, vCastleBasaltW, normalize( vCastleBasaltN ), vCastleVeg * cragReliefK ); // W39 C6: grass and scrub on the rock (waverley-w39-castle.ts)`)
   .replace('#include <normal_fragment_maps>',`#include <normal_fragment_maps>
// castle-basalt-normal-begin
{ vec3 nw = ( vec4( normal, 0.0 ) * viewMatrix ).xyz;
 normal = normalize( ( viewMatrix * vec4( normalize( vec3( nw.x, nw.y*${B.flatten.toFixed(2)}, nw.z ) ), 0.0 ) ).xyz ); }
// castle-basalt-normal-end
${cragReliefNormal('vCastleBasaltW')}`)
   .replace('#include <lights_fragment_end>',`#include <lights_fragment_end>
// castle-basalt-fill-begin
${castleBasaltFill('1.0','vCastleBasaltW')}
// castle-basalt-fill-end`);};
 m.customProgramCacheKey=()=>`${key}+castle-basalt`;
 return m;
}
export function castleRockFace<M extends THREE.Material>(m:M):M{
 const before=m.onBeforeCompile,key=m.customProgramCacheKey(),[x0,x1,z0,z1]=CASTLE_CRAG.box.map(v=>v.toFixed(1)),F=CASTLE_ROCK_FACE,B=CASTLE_BASALT;
 const rock=cragJointTexture();
 m.onBeforeCompile=(sh,r)=>{before.call(m,sh,r);sh.uniforms.castleRockMap={value:rock};sh.uniforms.cragReliefMap={value:cragReliefTexture()};
  sh.vertexShader=sh.vertexShader.replace('#include <common>',`#include <common>\nvarying vec3 vCastleRockW;\nvarying vec3 vCastleRockN;\n${castleVegVertex}`)
   .replace('#include <project_vertex>',`#include <project_vertex>\nvCastleRockW = (modelMatrix * vec4(transformed,1.0)).xyz;\nvCastleRockN = normalize(mat3(modelMatrix)*objectNormal);\n${castleVegVertexSet}`);
  sh.fragmentShader=sh.fragmentShader.replace('#include <common>',`#include <common>\nvarying vec3 vCastleRockW;\nvarying vec3 vCastleRockN;\nfloat castleRockSteep = 0.0;\n${castleBasaltGlsl('castleRockMap')}\n${cragReliefGlsl(castleBasaltTone(),B.far)}\n${castleVegGlsl()}`)
   .replace('#include <map_fragment>',`#include <map_fragment>
// castle-rock-face-begin
{ vec3 n = normalize(vCastleRockN);
 float zone = smoothstep(${x0}-${F.edge.toFixed(1)},${x0},vCastleRockW.x)*(1.0-smoothstep(${x1},${x1}+${F.edge.toFixed(1)},vCastleRockW.x))*smoothstep(${z0}-${F.edge.toFixed(1)},${z0},vCastleRockW.z)*(1.0-smoothstep(${z1},${z1}+${F.edge.toFixed(1)},vCastleRockW.z));
 float steep = zone*(1.0-smoothstep(${F.to.toFixed(2)},${F.from.toFixed(2)},abs(n.y)));
 float green = smoothstep(0.15,0.35,(diffuseColor.g-max(diffuseColor.r,diffuseColor.b))/max(diffuseColor.g,1e-3));
 // W21 C3: a green cover pixel (the rock-foot bank's undergrowth, waverley-city-ground.ts BANK_UNDERGROWTH) keeps its paint
 steep *= 1.0-smoothstep(0.15,0.35,(diffuseColor.g-max(diffuseColor.r,diffuseColor.b))/max(diffuseColor.g,1e-3));
 // W23 C1: above the crest line (CASTLE_BASALT.crest) the sloping ground between the rock and the wall foot (grass or the top-down paint) is the rock, under scrub mottle
 float crest = zone*smoothstep(${(B.crest-4).toFixed(1)},${B.crest.toFixed(1)},vCastleRockW.y)*(1.0-step(${B.crestFlat.toFixed(2)},n.y));
 steep = max(steep, crest);
 if (steep > 0.0) {
  cragReliefK = cragReliefNear( vCastleRockW ); // W35 C6: the same relief on the ground's rock (waverley-w35-crag.ts)
  vec3 rockNear = cragReliefK > 0.0 ? cragRelief( vCastleRockW, n ) : vec3( 0.0 ), cover = diffuseColor.rgb;
  if ( cragReliefK < 1.0 )
  diffuseColor.rgb = mix(diffuseColor.rgb, castleBasalt(vCastleRockW, n), steep);
  diffuseColor.rgb = mix( diffuseColor.rgb, mix( cover, rockNear, steep ), cragReliefK ); castleBasaltLit = mix( castleBasaltLit, ${CRAG_RELIEF.lit.toFixed(2)}, cragReliefK );
  diffuseColor.rgb = castleVeg( diffuseColor.rgb, vCastleRockW, n, vCastleVeg * cragReliefK * steep ); // W39 C6: grass and scrub on the rock (waverley-w39-castle.ts)
 }
 castleRockSteep = steep; }
// castle-rock-face-end`)
   .replace('#include <lights_fragment_end>',`#include <lights_fragment_end>
// castle-basalt-fill-begin
${castleBasaltFill('castleRockSteep','vCastleRockW')}
// castle-basalt-fill-end`);};
 m.customProgramCacheKey=()=>`${key}+castle-rock-face`;
 return m;
}
/** W15 C4 (both city scorers, 55ec11cb: under the Calton crag in wv-calton-hill-d2, x 190-420, y 330-480, smooth brown panels with
 *  "vertical streaking", where R-wv3-d2 shows broken red-brown rock with shadowed ledges; MEASURED, Node raycast from the d2 eye: the
 *  lower rows, y 422-445, are the ground cover's 16 m DTM ramp under the crag, x 275-311, z -131 to -122): the Castle's remedy
 *  (castleRockFace) on the Calton crag's box, eased out over `edge` m, the ground leaning past `from` (normal y) to `to` taking the
 *  jointed-rock map (CRAG_JOINTS) on its vertical plane at `contrast`, in the crag's own red-brown (CALTON_CRAG.tones, mean) at `tone`,
 *  so the ramp reads as the crag's jointed rock with its ledges, not a texture smeared down the fall line. ASSUMED. */
/** W20 C4 (both city scorers, 318381d5: the crag, d2 x 190-420, y 350-470, "banded brown facets with streaks", where R-wv3-d2 shows it
 *  mostly vegetated, red-brown rock ledges between): the jointed map's `contrast` .6 to .4 (the streaks), and CALTON_SCRUB over it. */
export const CALTON_ROCK_FACE={from:.82,to:.6,edge:12,contrast:.4,tone:.95} as const;
/** W20 C4: the Calton crag's ground ramp (the CALTON_ROCK_FACE zone, its steep share) mostly under scrub: where a two-octave noise on
 *  `cells` m (weighted `mix`, in world space) passes `at` (soft between), the cover's program lays a scrub between `dark` and `light`
 *  (linear, by a third noise on `toneCell` m), `share` of the way; the rest stays the red-brown rock with its joints, so the rock shows
 *  as ledges and breaks between the bushes. The crag's own stepped blocks (CALTON_CRAG) stay rock. ASSUMED tones and share. */
// pass 2 (own capture p1: the scrub a smooth olive sheet over the ramp): darker, and its tone broken into bush-sized clumps (`toneCell`
// 11 to 1.8 m, `dark` deeper), so it reads as scrub with shadow between, not a lawn; pass 3 (own capture p2: the ramp still half rock): `at` .4-.52 to .34-.46
export const CALTON_SCRUB={cells:[5,2],mix:[.6,.4],at:[.34,.46],toneCell:1.8,dark:[.014,.022,.008],light:[.058,.07,.022],share:.94} as const;
/** W20 C6 (city scorer 2, 318381d5: the Calton Hill grass, wv-calton-hill-panorama x 0-900, y 580-800, "uniform saturated green fills"):
 *  inside `box` ([x0, x1, z0, z1], Calton Hill's summit, the burial ground and its west shoulder) on ground no steeper than `flat`
 *  (normal y), the grass (the fragment's grassiness past `grass`) is desaturated to `sat` of its colour about its own luminance, shaded
 *  `amp` either way by a `cell` m noise, and drawn `straw` of the way toward a dry olive-straw of the same luminance (`strawTint`) where
 *  a `strawCell` m noise passes `strawAt`. Rough hill grass, not a mown lawn. ASSUMED. */
// pass 2 (own capture p1: the panorama's foreground unchanged, pixel for pixel: Calton's olive rough grass sits under 0.42 on this
// measure of grassiness): `grass` .42-.6 to .18-.32; pass 3 (own capture p2: the change faint, std 4.4): `sat` .72 to .6, `amp` .1 to
// .16, `straw` .45 to .55. Pass 4 (own capture p3, wv-overview: the summit read grey and straw-mottled from above, its box's edge a
// line against the green outside): `sat` .68, `amp` .14, `straw` .4, and the box eased in over `edge` m.
// W20 pass 2 (landing scorer, p1 on c65fb595: wv-overview's summit grass, x 845-1280, y 130-400, "dull grey-olive from above"): from
// `far[0]` to `far[1]` m from the eye the desaturation eases to `farSat` and the straw to `farStraw` of itself, so the near lawn (the
// panorama's foreground, about 80/88/56) keeps its tone and the far grass keeps its green
/** W25 C6 (both city baselines, 023634bf: the panorama's foreground, x 0-1000, y 600-800, a flat olive sheet): within `near` m of the eye
 *  (eased out to near[1]) the rough grass takes metre-scale structure the 7 m shading cannot give: dry straw patches where a
 *  `patch.cell` m noise passes `patch.at` (`patch.straw` toward the straw tint), dark tussocks where a two-octave noise on `tussock.cells`
 *  m passes `tussock.at` (`tussock.dark` of the tone), and a `mid.amp` shading on `mid.cell` m; each fades out as a pixel spans more than
 *  `fade` of its cell (no shimmer at the grazing far edge). ASSUMED, after R-wv3-c2/-c: rough hill grass in clumps and dry patches. */
/** W27 C6 (both city baselines, 1abe832f: the panorama's foreground, x 0-700, y 560-800, still "a flat blotchy olive sheet"): the tussocks'
 *  soft dark ovals (0.5-1.3 m cells, 30-120 px at the eye's 5-20 m) read as blotches; `tussock.cells` .25-.6 m and `dark` .84, `mid.amp`
 *  .12, and the grass takes a blade grain: a two-octave noise drawn out down the fall line (`blade.across` m across the slope, `blade.along`
 *  m down it), `blade.amp` lighter and darker, faded as a pixel spans more than `fade` of a cell across. ASSUMED.
 *  Pass 2 (landing scorer, w27 p1: the nearest ground, x 0-640, y 760-800, smeared into motion-blur streaks: MEASURED, Node raycast,
 *  5.4-7.3 m from the eye there, a 0.5 m blade 80 px long): the blades fade in over `blade.eye` m from the eye, as LAWN_MOWN.near. ASSUMED. */
/** W28 C6 (both city baselines, b415d3d0: the panorama's foreground, x 0-760, y 560-800, "a blurred, stretched olive sheet" with "a dusty
 *  patch", x 380-700, y 690-800): the straw patches `patch.straw` .55 to .25 (the dusty patch), the fall-line blades `blade.amp` .18 to
 *  .08 (seen across the slope at 5-20 m they streak sideways), and a turf grain at the scale that reads at native size: a two-octave
 *  isotropic noise on `turf.cells` m (10-60 px at the eye's 5-15 m), `turf.amp` lighter and darker, each octave faded as a pixel spans
 *  more than `fade` of its own cell. ASSUMED. */
export const CALTON_LAWN={box:[200,720,-560,-140] as const,flat:.8,grass:[.18,.32],sat:.68,amp:.14,cell:7,strawCell:26,strawAt:[.55,.72],straw:.4,edge:30,far:[60,220],farSat:.92,farStraw:.3,strawTint:[1.25,1.1,.55],
 near:[35,70] as [number,number],fade:[.25,.6] as [number,number],patch:{cell:3.2,at:[.56,.64] as [number,number],straw:.25},tussock:{cells:[.25,.6] as [number,number],at:[.6,.7] as [number,number],dark:.84},mid:{cell:1.6,amp:.12},blade:{across:.14,along:.5,amp:.08,eye:[6,9.5] as [number,number]},turf:{cells:[.12,.32] as [number,number],amp:.3}} as const;
export function caltonRockFace<M extends THREE.Material>(m:M):M{
 const before=m.onBeforeCompile,key=m.customProgramCacheKey(),[x0,x1,z0,z1]=CALTON_CRAG.box.map(v=>v.toFixed(1)),F=CALTON_ROCK_FACE;
 const lin=(c:number)=>Math.pow(c/255,2.2),tone=CALTON_CRAG.tones.map(h=>{const v=parseInt(h.slice(1),16);return [lin((v>>16)&255),lin((v>>8)&255),lin(v&255)];}).reduce((a,c)=>a.map((x,i)=>x+c[i]/CALTON_CRAG.tones.length),[0,0,0]).map(v=>v*F.tone);
 const rock=cragJointTexture(),size=(1/CRAG_JOINTS.size).toFixed(5),e=F.edge.toFixed(1),SC=CALTON_SCRUB,L=CALTON_LAWN;
 m.onBeforeCompile=(sh,r)=>{before.call(m,sh,r);sh.uniforms.caltonRockMap={value:rock};
  sh.vertexShader=sh.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 vCaltonRockW;\nvarying vec3 vCaltonRockN;')
   .replace('#include <project_vertex>','#include <project_vertex>\nvCaltonRockW = (modelMatrix * vec4(transformed,1.0)).xyz;\nvCaltonRockN = normalize(mat3(modelMatrix)*objectNormal);');
  sh.fragmentShader=sh.fragmentShader.replace('#include <common>','#include <common>\nuniform sampler2D caltonRockMap;\nvarying vec3 vCaltonRockW;\nvarying vec3 vCaltonRockN;\nfloat caltonHash( vec3 p ) { p = fract( p * 0.3183099 + 0.1 ); p *= 17.0; return fract( p.x * p.y * p.z * ( p.x + p.y + p.z ) ); }\nfloat caltonNoise( vec3 x ) { vec3 i = floor( x ), f = fract( x ); f = f * f * ( 3.0 - 2.0 * f );\n return mix( mix( mix( caltonHash( i ), caltonHash( i + vec3( 1, 0, 0 ) ), f.x ), mix( caltonHash( i + vec3( 0, 1, 0 ) ), caltonHash( i + vec3( 1, 1, 0 ) ), f.x ), f.y ),\n  mix( mix( caltonHash( i + vec3( 0, 0, 1 ) ), caltonHash( i + vec3( 1, 0, 1 ) ), f.x ), mix( caltonHash( i + vec3( 0, 1, 1 ) ), caltonHash( i + vec3( 1, 1, 1 ) ), f.x ), f.y ), f.z ); }\n'+caltonBushGlsl('caltonNoise',`smoothstep(${SC.at[0].toFixed(3)},${SC.at[1].toFixed(3)},${SC.mix[0].toFixed(3)}*caltonNoise(q/${SC.cells[0].toFixed(2)}) + ${SC.mix[1].toFixed(3)}*caltonNoise(q/${SC.cells[1].toFixed(2)}+3.1))*${SC.share.toFixed(3)}`))
   .replace('#include <map_fragment>',`#include <map_fragment>
// calton-rock-face-begin
{ vec3 n = normalize(vCaltonRockN);
 float zone = smoothstep(${x0}-${e},${x0},vCaltonRockW.x)*(1.0-smoothstep(${x1},${x1}+${e},vCaltonRockW.x))*smoothstep(${z0}-${e},${z0},vCaltonRockW.z)*(1.0-smoothstep(${z1},${z1}+${e},vCaltonRockW.z));
 float steep = zone*(1.0-smoothstep(${F.to.toFixed(2)},${F.from.toFixed(2)},abs(n.y)));
 if (steep > 0.0) {
  vec2 ruv = abs(n.x) > abs(n.z) ? vCaltonRockW.zy : vCaltonRockW.xy;
  vec3 rockTex = mix(vec3(1.0), texture2D(caltonRockMap, ruv*${size}).rgb*${(cragMapScale).toFixed(4)}, ${F.contrast.toFixed(2)});
  diffuseColor.rgb = mix(diffuseColor.rgb, vec3(${tone.map(v=>v.toFixed(4)).join(',')})*rockTex, steep);
 } }
// calton-rock-face-end`).replace('#include <color_fragment>',`#include <color_fragment>
// calton-scrub-lawn-begin (W20 C4/C6: CALTON_SCRUB, CALTON_LAWN)
{ vec3 n = normalize(vCaltonRockN);
 float cbPx = max(length(dFdx(vCaltonRockW)), length(dFdy(vCaltonRockW))); // W28: the pixel's span (m), in uniform flow
 float zone = smoothstep(${x0}-${e},${x0},vCaltonRockW.x)*(1.0-smoothstep(${x1},${x1}+${e},vCaltonRockW.x))*smoothstep(${z0}-${e},${z0},vCaltonRockW.z)*(1.0-smoothstep(${z1},${z1}+${e},vCaltonRockW.z));
 float steep = zone*(1.0-smoothstep(${F.to.toFixed(2)},${F.from.toFixed(2)},abs(n.y)));
 if (steep > 0.0) {
  float sn = ${SC.mix[0].toFixed(3)}*caltonNoise(vCaltonRockW/${SC.cells[0].toFixed(2)}) + ${SC.mix[1].toFixed(3)}*caltonNoise(vCaltonRockW/${SC.cells[1].toFixed(2)}+3.1);
  vec3 scrub = mix(vec3(${SC.dark.map(v=>v.toFixed(4)).join(',')}), vec3(${SC.light.map(v=>v.toFixed(4)).join(',')}), caltonNoise(vCaltonRockW/${SC.toneCell.toFixed(2)}+5.0));
  vec3 cbTint = mix(diffuseColor.rgb, scrub, steep*smoothstep(${SC.at[0].toFixed(3)},${SC.at[1].toFixed(3)},sn)*${SC.share.toFixed(3)});
  // W28 C4 (CALTON_BUSH): near the eye, bushes on the rock and clefts in it, not a tint
  bool cbZy = abs(n.x) > abs(n.z); vec2 cbUv = cbZy ? vCaltonRockW.zy : vCaltonRockW.xy; float cbT = cbZy ? vCaltonRockW.x : vCaltonRockW.z;
  float cbShade; vec4 cbBush = caltonBush(cbUv, cbT, cbZy, cbPx, cbShade);
  vec3 cbNear = mix(diffuseColor.rgb*mix(vec3(1.0), caltonCleft(cbUv, cbT, cbPx)*caltonBlocks(cbUv, cbT, cbPx)*cragRockW55(vCaltonRockW)*(1.0-${CALTON_BUSH.shadow.toFixed(3)}*cbShade), steep), cbBush.rgb, cbBush.a*steep); // W29: caltonBlocks (CALTON_BLOCKS)
  diffuseColor.rgb = mix(cbNear, cbTint, smoothstep(${CALTON_BUSH.far[0].toFixed(3)},${CALTON_BUSH.far[1].toFixed(3)},cbPx));
 }
 float lnPx = fwidth(vCaltonRockW.x)+fwidth(vCaltonRockW.z); // W25 C6: the pixel's span, taken in uniform flow
 float lawnZone = smoothstep(${(L.box[0]-L.edge).toFixed(1)},${L.box[0].toFixed(1)},vCaltonRockW.x)*(1.0-smoothstep(${L.box[1].toFixed(1)},${(L.box[1]+L.edge).toFixed(1)},vCaltonRockW.x))*smoothstep(${(L.box[2]-L.edge).toFixed(1)},${L.box[2].toFixed(1)},vCaltonRockW.z)*(1.0-smoothstep(${L.box[3].toFixed(1)},${(L.box[3]+L.edge).toFixed(1)},vCaltonRockW.z))*step(${L.flat.toFixed(2)},n.y);
 if (lawnZone > 0.0) {
  vec3 c = diffuseColor.rgb; float l = dot(c, vec3(0.2126,0.7152,0.0722));
  float green = smoothstep(${L.grass[0].toFixed(2)},${L.grass[1].toFixed(2)},(c.g-0.5*(c.r+c.b))/(l+0.02));
  float lawnFar = smoothstep(${L.far[0].toFixed(1)},${L.far[1].toFixed(1)},length(vCaltonRockW-cameraPosition));
  vec3 lawn = mix(vec3(l), c, mix(${L.sat.toFixed(3)},${L.farSat.toFixed(3)},lawnFar));
  lawn = mix(lawn, l*vec3(${L.strawTint.map(v=>(v/(.2126*L.strawTint[0]+.7152*L.strawTint[1]+.0722*L.strawTint[2])).toFixed(4)).join(',')}), ${L.straw.toFixed(3)}*mix(1.0,${L.farStraw.toFixed(3)},lawnFar)*smoothstep(${L.strawAt[0].toFixed(3)},${L.strawAt[1].toFixed(3)},caltonNoise(vec3(vCaltonRockW.x,0.0,vCaltonRockW.z)/${L.strawCell.toFixed(2)}+9.1)));
  lawn *= 1.0 + ${L.amp.toFixed(3)}*(2.0*caltonNoise(vec3(vCaltonRockW.x,0.0,vCaltonRockW.z)/${L.cell.toFixed(2)}+2.3)-1.0);
  // W25 C6: the near grass's straw patches, tussocks and metre shading (CALTON_LAWN.near)
  { float lnNear = 1.0-smoothstep(${L.near[0].toFixed(1)},${L.near[1].toFixed(1)},length(vCaltonRockW-cameraPosition));
   if (lnNear > 0.0) {
    vec3 lnP = vec3(vCaltonRockW.x,0.0,vCaltonRockW.z);
    float lnL = dot(lawn, vec3(0.2126,0.7152,0.0722));
    float lnStraw = smoothstep(${L.patch.at[0].toFixed(2)},${L.patch.at[1].toFixed(2)},caltonNoise(lnP/${L.patch.cell.toFixed(2)}+17.3))*(1.0-smoothstep(${L.fade[0].toFixed(2)}*${L.patch.cell.toFixed(2)},${L.fade[1].toFixed(2)}*${L.patch.cell.toFixed(2)},lnPx));
    lawn = mix(lawn, lnL*vec3(${L.strawTint.map(v=>(v/(.2126*L.strawTint[0]+.7152*L.strawTint[1]+.0722*L.strawTint[2])).toFixed(4)).join(',')}), ${L.patch.straw.toFixed(2)}*lnStraw*lnNear);
    float lnT = 0.6*caltonNoise(lnP/${L.tussock.cells[0].toFixed(2)}+31.7)+0.4*caltonNoise(lnP/${L.tussock.cells[1].toFixed(2)}+7.9);
    lawn *= mix(1.0, ${L.tussock.dark.toFixed(2)}, smoothstep(${L.tussock.at[0].toFixed(2)},${L.tussock.at[1].toFixed(2)},lnT)*(1.0-smoothstep(${L.fade[0].toFixed(2)}*${L.tussock.cells[0].toFixed(2)},${L.fade[1].toFixed(2)}*${L.tussock.cells[0].toFixed(2)},lnPx))*lnNear);
    lawn *= 1.0 + ${L.mid.amp.toFixed(2)}*(2.0*caltonNoise(lnP/${L.mid.cell.toFixed(2)}+4.4)-1.0)*(1.0-smoothstep(${L.fade[0].toFixed(2)}*${L.mid.cell.toFixed(2)},${L.fade[1].toFixed(2)}*${L.mid.cell.toFixed(2)},lnPx))*lnNear;
    // W27 C6: the grass's blades drawn out down the fall line (CALTON_LAWN.blade)
    vec2 lnFall = normalize( vCaltonRockN.xz + vec2( 1e-4, 0.0 ) );
    vec2 lnB = vec2( dot( vCaltonRockW.xz, vec2( -lnFall.y, lnFall.x ) )/${L.blade.across.toFixed(3)}, dot( vCaltonRockW.xz, lnFall )/${L.blade.along.toFixed(3)} );
    float lnBl = 0.65*caltonNoise( vec3( lnB.x, 0.0, lnB.y ) + 13.1 ) + 0.35*caltonNoise( vec3( lnB.x*2.3, 0.0, lnB.y*2.3 ) + 5.7 );
    lawn *= 1.0 + ${L.blade.amp.toFixed(2)}*( 2.0*lnBl - 1.0 )*( 1.0 - smoothstep( ${L.fade[0].toFixed(2)}*${L.blade.across.toFixed(3)}, ${L.fade[1].toFixed(2)}*${L.blade.across.toFixed(3)}, lnPx ) )*lnNear*smoothstep( ${L.blade.eye[0].toFixed(1)}, ${L.blade.eye[1].toFixed(1)}, length( vCaltonRockW - cameraPosition ) ); // pass 2: faded in from the eye (CALTON_LAWN.blade.eye)
    // W28 C6: a turf grain at the scale that reads at native size (CALTON_LAWN.turf)
    // each octave faded as a pixel spans more than fade of its own cell (own capture g1: one fade on the finer cell hid both)
    float lnTf = 0.55*( caltonNoise( lnP/${L.turf.cells[0].toFixed(2)} + 23.3 ) - 0.5 )*( 1.0 - smoothstep( ${L.fade[0].toFixed(2)}*${L.turf.cells[0].toFixed(2)}, ${L.fade[1].toFixed(2)}*${L.turf.cells[0].toFixed(2)}, lnPx ) )
     + 0.45*( caltonNoise( lnP/${L.turf.cells[1].toFixed(2)} + 3.7 ) - 0.5 )*( 1.0 - smoothstep( ${L.fade[0].toFixed(2)}*${L.turf.cells[1].toFixed(2)}, ${L.fade[1].toFixed(2)}*${L.turf.cells[1].toFixed(2)}, lnPx ) );
    lawn *= 1.0 + ${(2*L.turf.amp).toFixed(2)}*lnTf*lnNear;
   } }
  diffuseColor.rgb = mix(c, lawn, green*lawnZone);
 }
}
// calton-scrub-lawn-end`);};
 m.customProgramCacheKey=()=>`${key}+calton-rock-face`;
 return m;
}
/** W12 C5 (both scorers, 90b121cd: the panorama's central mass, x 650-770, y 415-470, mean 52 where R-wv3-c3 shows sandstone about
 *  120-150): from Calton Hill at noon every frontage faces the camera from the shade, lit by the ambient alone, where a real street's
 *  shaded wall takes the sunlit paving's and the facing walls' bounce. Waverley's city walls and ashlar (outside the Castle's box, whose
 *  tone a held branch owns) add `share` of the first directional light's diffuse on the side turned from it, fading in as the wall turns
 *  from the light. It scales with the sun, so it is gone at night. ASSUMED share. */
/** Pass 3 (own capture: the bounce lifted the Governor's House walls, way/239888878, toned dark by GOVERNORS_HOUSE.tone and owned by the
 *  Calton Hill work, to a pale buff in wv-calton-hill-d2): its footprint's box, `keep` m round, takes none. */
export const FABRIC_BOUNCE={share:.3,keep:6} as const;
/** W36 C5 (both a0968d69 city baselines, C5 gap 1: the Old Town, panorama x 0-500, y 385-470, "one tiny window pitch on dark slabs"; the
 *  W12 note above: from Calton Hill every Old Town front faces the camera from the shade). MEASURED, luma medians, the Old Town against the
 *  Balmoral's body in the same frame: R-wv3-c3 107 over 109 (x 0-440, y 190-290; x 725-800, y 170-290), .98; the BASE panorama 59 over 74
 *  (x 0-500, y 385-470; x 680-800, y 380-440), .80. The Old Town's shaded walls take `share` more of the sun's bounce (the deep closes and
 *  pale paving of a hill town), so its shaded fronts lift toward the photo's ratio and its sunlit faces keep their tone. By place, in world
 *  metres: the Old Town (OLD_TOWN_Z, OLD_TOWN_SLOPE), eased over `ease` m at each edge, and only east of `west` m, so no wall the Castle
 *  view sees changes (its frame's east edge runs x -600 + .66 (z - 30), past -300 for every z under 480). ASSUMED share. */
export const OLD_TOWN_BOUNCE={share:.35,ease:20,west:-270} as const;
/** Own capture p1: the moon's key light took the bounce too, lifting the Old Town's shaded walls 8-10 luma by night: the Old Town's
 *  share (and OLD_TOWN_SLATE) is gated on the key light being the sun (CASTLE_BASALT.sunGate, as CASTLE_DAY_LIFT), so night is BASE's. */
const sunGateGlsl=`smoothstep( 0.50, 1.50, dot( directionalLights[ 0 ].color, vec3( 0.3333 ) ) )`;
/** OLD_TOWN_BOUNCE's place weight at world (x, z), as its shader computes it. */
export const oldTownBounceAt=(x:number,z:number):number=>{const B=OLD_TOWN_BOUNCE,S=OLD_TOWN_SLOPE,e=B.ease,ss=(a:number,c:number,v:number)=>{const t=Math.max(0,Math.min(1,(v-a)/(c-a)));return t*t*(3-2*t);};
 return ss(B.west-e,B.west+e,x)*Math.max(ss(OLD_TOWN_Z-e,OLD_TOWN_Z+e,z),ss(S.z-e/2,S.z+e/2,z)*ss(S.x[0]-e,S.x[0]+e,x)*(1-ss(S.x[1]-e,S.x[1]+e,x)));};
export const oldTownBounceGlsl=(w:string):string=>{const B=OLD_TOWN_BOUNCE,f=(x:number)=>x.toFixed(1),S=OLD_TOWN_SLOPE,e=B.ease;
 return `smoothstep( ${f(B.west-e)}, ${f(B.west+e)}, ${w}.x ) * max( smoothstep( ${f(OLD_TOWN_Z-e)}, ${f(OLD_TOWN_Z+e)}, ${w}.z ), smoothstep( ${f(S.z-e/2)}, ${f(S.z+e/2)}, ${w}.z ) * smoothstep( ${f(S.x[0]-e)}, ${f(S.x[0]+e)}, ${w}.x ) * ( 1.0 - smoothstep( ${f(S.x[1]-e)}, ${f(S.x[1]+e)}, ${w}.x ) ) )`;};
export function fabricBounce<M extends THREE.Material>(m:M):M{
 const before=m.onBeforeCompile,key=m.customProgramCacheKey(),[x0,x1,z0,z1]=CASTLE_CRAG.box.map(v=>v.toFixed(1));
 const gh=scene().buildings.find(b=>b.id===GOVERNORS_HOUSE.id),k=FABRIC_BOUNCE.keep,g=gh?[Math.min(...gh.outer.map(p=>p[0]))-k,Math.max(...gh.outer.map(p=>p[0]))+k,Math.min(...gh.outer.map(p=>p[1]))-k,Math.max(...gh.outer.map(p=>p[1]))+k].map(v=>v.toFixed(1)):['0.0','-1.0','0.0','-1.0'];
 m.onBeforeCompile=(sh,r)=>{before.call(m,sh,r);
  sh.vertexShader=sh.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 vBounceW;').replace('#include <worldpos_vertex>','#include <worldpos_vertex>\n vBounceW = ( modelMatrix * vec4( transformed, 1.0 ) ).xyz;');
  sh.fragmentShader=sh.fragmentShader.replace('#include <common>','#include <common>\nvarying vec3 vBounceW;').replace('#include <lights_fragment_end>',`#include <lights_fragment_end>
#if NUM_DIR_LIGHTS > 0
 { float bounceOut = ( 1.0 - step( ${x0}, vBounceW.x ) * step( vBounceW.x, ${x1} ) * step( ${z0}, vBounceW.z ) * step( vBounceW.z, ${z1} ) )
   * ( 1.0 - step( ${g[0]}, vBounceW.x ) * step( vBounceW.x, ${g[1]} ) * step( ${g[2]}, vBounceW.z ) * step( vBounceW.z, ${g[3]} ) );
  float bounceAway = 1.0 - clamp( dot( normal, directionalLights[ 0 ].direction ) * 2.0, 0.0, 1.0 );
  float bounceOld = ${oldTownBounceGlsl('vBounceW')} * ${sunGateGlsl};
  reflectedLight.indirectDiffuse += bounceOut * bounceAway * ( ${FABRIC_BOUNCE.share.toFixed(3)} + ${OLD_TOWN_BOUNCE.share.toFixed(3)} * bounceOld ) * directionalLights[ 0 ].color * BRDF_Lambert( diffuseColor.rgb ); }
#endif`);};
 m.customProgramCacheKey=()=>`${key}+waverley-fabric-bounce`;
 return m;
}
/** W36 C5 (both a0968d69 city baselines, C5 gap 2: the mid blocks' slates, panorama x 490-775, y 410-510, "coarse blotchy tiles"): the
 *  slate map's 0.3 m slates fall to one or two pixels past a hundred metres, where each slate's own tone reads as a blotch. Past `near`
 *  m from the eye the city's slates ease toward the map's own mean (its smallest mip), `keep` of the texture left by `far` m, so the
 *  roof keeps its tone and loses the speckle; near roofs keep every slate. ASSUMED distances. */
export const SLATE_FAR={near:90,far:200,keep:.35} as const;
/** W36 C5 (both a0968d69 city baselines, C5 gap 3: wv-overview's "near-black roofs", x 0-1280, y 460-800). MEASURED, luma medians of the
 *  slate-blue against the stone-warm pixels: R-wv3-c3's Old Town (x 0-440, y 170-290) roofs 99 over walls 113, .88; own capture p1's
 *  panorama (x 120-500, y 385-470) 56 over 84, .67, and its overview 64 over 102, .63. By day the Old Town's slates (OLD_TOWN_BOUNCE's
 *  place) take `lift` of their colour, about a sixth brighter on screen, toward the photo's ratio; night keeps BASE's. ASSUMED lift. */
export const OLD_TOWN_SLATE={lift:1.4,flat:[.9,.97]} as const; // own capture p2: the lift paled the Old Town's flat roofs (FLAT_ROOF's 1.7 already) to pale slabs from above (wv-overview x 410-480, y 665-695): a face turned up past `flat` (world normal y) keeps BASE's tone
export function slateFar<M extends THREE.Material>(m:M):M{
 const before=m.onBeforeCompile,key=m.customProgramCacheKey(),S=SLATE_FAR;
 m.onBeforeCompile=(sh,r)=>{before.call(m,sh,r);
  sh.vertexShader=sh.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 vSlateW;\nvarying float vSlateUp;').replace('#include <worldpos_vertex>','#include <worldpos_vertex>\n vSlateW = ( modelMatrix * vec4( transformed, 1.0 ) ).xyz;\n vSlateUp = normalize( mat3( modelMatrix ) * objectNormal ).y;');
  sh.fragmentShader=sh.fragmentShader.replace('#include <common>','#include <common>\nvarying vec3 vSlateW;\nvarying float vSlateUp;').replace('#include <map_fragment>',`#include <map_fragment>
#if NUM_DIR_LIGHTS > 0
 diffuseColor.rgb *= 1.0 + ${(OLD_TOWN_SLATE.lift-1).toFixed(3)} * ${oldTownBounceGlsl('vSlateW')} * ${sunGateGlsl} * ( 1.0 - smoothstep( ${OLD_TOWN_SLATE.flat[0].toFixed(2)}, ${OLD_TOWN_SLATE.flat[1].toFixed(2)}, vSlateUp ) );
#endif
#ifdef USE_MAP
 { float slateFarK = ${(1-S.keep).toFixed(3)} * smoothstep( ${S.near.toFixed(1)}, ${S.far.toFixed(1)}, length( vViewPosition ) );
  vec3 slateMean = texture2D( map, vMapUv, 12.0 ).rgb;
  diffuseColor.rgb *= mix( vec3( 1.0 ), slateMean / max( sampledDiffuseColor.rgb, vec3( 0.004 ) ), slateFarK ); }
#endif
${roofFurnitureGlsl()}`);}; // W37 (ROOF_FURNITURE)
 m.customProgramCacheKey=()=>`${key}+waverley-slate-far`;
 return m;
}
/** W37 C5 (both af54d1be city baselines, C5 gap 3: the fabric "buff and too clean against the sooted grey-brown of c2 and c3", panorama
 *  x 0-1280, y 380-520; gap 4: d2's "uniform beige" blocks). MEASURED, the stone-warm pixels (r > b), mean hue and median chroma over luma:
 *  R-wv3-c3's Old Town (x 0-440, y 170-290) 28 deg, .13; its mid ground (x 440-900, y 140-300) 18 deg, .08; R-wv3-d2's pale modern blocks
 *  (x 1340-1580, y 370-460) .09. The BASE panorama's Old Town (x 0-500, y 385-470) 40 deg, .20; its mid blocks (x 490-775, y 410-510)
 *  53 deg, .17; its right group (x 1030-1280, y 398-495) 59 deg, .14; d2's blocks (x 645-1280, y 363-440) 44 deg, .22. So the stone reads
 *  15-35 deg too yellow and about half again too saturated. By day, the city's walls and ashlar turn their colour `hue` deg about the grey
 *  axis and keep `chroma` of its saturation, at the same luma, so every block keeps its own tone and its neighbours' differences (each hue
 *  turns alike); night (the key light the moon) keeps BASE's. ASSUMED amounts, from the measured gaps. */
// own capture p1 (chroma .62): the Old Town 38 to 29 deg (photo 28) but its chroma over luma .19 to .15 (photo .13), the mid blocks .14
// (photo .08) and d2's .22 to .17 (photo .08): the sun's warmth adds its own share after the albedo, so `chroma` .45
export const FABRIC_SOOT={hue:-20,chroma:.45} as const;
export const fabricSootGlsl=():string=>{const a=FABRIC_SOOT.hue*Math.PI/180,f=(v:number)=>v.toFixed(4);
 return `
#if NUM_DIR_LIGHTS > 0
 { vec3 sootC = diffuseColor.rgb;
  float sootY = dot( sootC, vec3( 0.299, 0.587, 0.114 ) );
  vec3 sootK = vec3( 0.57735 );
  vec3 sootR = sootC * ${f(Math.cos(a))} + cross( sootK, sootC ) * ${f(Math.sin(a))} + sootK * dot( sootK, sootC ) * ${f(1-Math.cos(a))};
  float sootRY = dot( sootR, vec3( 0.299, 0.587, 0.114 ) );
  sootR = max( vec3( 0.0 ), sootRY + ( sootR - sootRY ) * ${f(FABRIC_SOOT.chroma)} ) * ( sootY / max( sootRY, 1e-4 ) );
  diffuseColor.rgb = mix( sootC, sootR, ${sunGateGlsl} ); }
#endif
`;};
/** W37 C5 (both af54d1be city baselines, C5 gaps 1-2: the Old Town "a comb of one window pitch", panorama x 0-500, y 385-470; the mid
 *  blocks "one window grid", x 490-775; the right group "repeated window pairs", x 1030-1280; R-wv3-c2/-c3: window by window the glass
 *  differs, some dark, some catching the sky, some blinds drawn, a few blind (painted) openings): past FACADE_WINDOWS.near (where the far
 *  remap is), each window of an aged (windowed Old or New Town) face takes its own glass tone by a hash of the window and the face: `dark`
 *  of them `darkTone` of the glass, `sky` of them `skyTone` (paler, still under the stone), the rest within `spread`. A pixel spanning a
 *  quarter of a bay or more takes the glass's share of it, as FACADE_GLASS_TONE_GLSL, so a far wall varies bay by bay rather than
 *  speckling. Not on a ribbon-glazed office (MODERN_GLASS), by day only (the key light the sun), so night keeps BASE. ASSUMED shares. */
// own capture p3 (dark .2 at .55, sky .16 at 1.7): far off a window spans a pixel or two and takes only the glass's share of its bay, so
// the mix barely read on the ridge: `darkTone` .4, `skyTone` 2 (still under the stone), and a few more of each
export const WINDOW_MIX={dark:.22,darkTone:.4,sky:.18,skyTone:2,spread:[.85,1.15]} as const;
export const windowMixGlsl=():string=>{const g=FACADE_GLASS.stone,W=WINDOW_MIX,n=(x:number)=>x.toFixed(4),share=(g[1]-g[0])*(g[3]-g[2]);return `
#ifdef FABRIC_LOT
#if NUM_DIR_LIGHTS > 0
 { vec2 mixF = fract( vMapUv );
  vec2 mixW = fwidth( vMapUv );
  float mixIn = step( ${n(g[0])}, mixF.x ) * step( mixF.x, ${n(g[1])} ) * step( ${n(g[2])}, mixF.y ) * step( mixF.y, ${n(g[3])} );
  float mixH = fract( sin( dot( floor( vMapUv ), vec2( 27.619, 57.583 ) ) + vFabricAge.z * 47.3 ) * 43758.5453 );
  float mixT = mix( ${n(W.spread[0])}, ${n(W.spread[1])}, fract( mixH * 7.31 ) );
  mixT = mix( mixT, ${n(W.darkTone)}, step( mixH, ${n(W.dark)} ) );
  mixT = mix( mixT, ${n(W.skyTone)}, step( ${n(1-W.sky)}, mixH ) );
  float mixOn = step( 0.001, vFabricAge.y ) * ( 1.0 - step( ${n(FACADE_WINDOWS.new.width[1]+.05)}, vFabricLot.x ) ) * fabGate * ${sunGateGlsl};
  diffuseColor.rgb *= mix( 1.0, mixT, mixOn * mix( mixIn, ${n(share)}, smoothstep( 0.12, 0.3, max( mixW.x, mixW.y ) ) ) ); }
#endif
#endif
`;};
/** W37 C5 (both af54d1be city baselines, C5 gap 5: wv-overview's "blank slab roofs", x 690-830, y 260-300 and x 1060-1280, y 420-600):
 *  a flat roof (OLD_TOWN_SLATE.flat's turned-up face) carries roof furniture on a `cell` m world grid: on `light` of the cells a rooflight,
 *  `size` m, dark glass (`glass` of the roof) in a pale kerb (`kerb` m wide, `kerbTone`); on `plant` of them a plant box, `plantSize` m,
 *  pale (`plantTone`) with its shadow side (`shade`) toward +x +z. Crisp rectangles, by day only, so night keeps BASE. ASSUMED sizes after
 *  R-wv3-c2's flat roofs (rooflights, plant and lift rooms). */
// own capture p3 (an 8 m grid, 3.2 m lights): from the overview each piece was a 1-2 px speck, read as noise; a 16 m grid of ribbon
// rooflights 9 x 2.6 m and plant rooms 5 x 4 m, a few pixels each, no kerb speckle (kerb tone 1.15)
export const ROOF_FURNITURE={cell:16,light:.3,size:[9,2.6],glass:.45,kerb:.4,kerbTone:1.15,plant:.2,plantSize:[5,4],plantTone:1.3,shade:.6} as const;
export const roofFurnitureGlsl=():string=>{const R=ROOF_FURNITURE,n=(x:number)=>x.toFixed(4),F=OLD_TOWN_SLATE.flat,[x0,x1,z0,z1]=CASTLE_CRAG.box.map(v=>v.toFixed(1));return `
#if NUM_DIR_LIGHTS > 0
 { vec2 rfP = vSlateW.xz / ${n(R.cell)};
  vec2 rfC = floor( rfP );
  vec2 rfF = ( rfP - rfC ) * ${n(R.cell)} - ${n(R.cell/2)};
  float rfH = fract( sin( dot( rfC, vec2( 41.37, 17.91 ) ) ) * 43758.5453 );
  float rfFlat = smoothstep( ${n(F[0])}, ${n(F[1])}, vSlateUp ) * ${sunGateGlsl} * ( 1.0 - step( ${x0}, vSlateW.x ) * step( vSlateW.x, ${x1} ) * step( ${z0}, vSlateW.z ) * step( vSlateW.z, ${z1} ) );
  vec2 rfL = abs( rfF ) - vec2( ${n(R.size[0]/2)}, ${n(R.size[1]/2)} );
  float rfLight = step( rfH, ${n(R.light)} ) * step( max( rfL.x, rfL.y ), 0.0 );
  float rfGlass = rfLight * step( max( rfL.x, rfL.y ), -${n(R.kerb)} );
  vec2 rfQ = abs( rfF ) - vec2( ${n(R.plantSize[0]/2)}, ${n(R.plantSize[1]/2)} );
  float rfPlant = step( ${n(1-R.plant)}, rfH ) * step( max( rfQ.x, rfQ.y ), 0.0 );
  vec2 rfS = abs( rfF - vec2( 1.2 ) ) - vec2( ${n(R.plantSize[0]/2)}, ${n(R.plantSize[1]/2)} );
  float rfShade = step( ${n(1-R.plant)}, rfH ) * step( max( rfS.x, rfS.y ), 0.0 ) * ( 1.0 - rfPlant );
  float rfT = mix( 1.0, ${n(R.kerbTone)}, rfLight - rfGlass ) * mix( 1.0, ${n(R.glass)}, rfGlass ) * mix( 1.0, ${n(R.plantTone)}, rfPlant ) * mix( 1.0, ${n(R.shade)}, rfShade );
  diffuseColor.rgb *= mix( 1.0, rfT, rfFlat ); }
#endif
`;};
export function fabricSoot<M extends THREE.Material>(m:M):M{
 const before=m.onBeforeCompile,key=m.customProgramCacheKey();
 m.onBeforeCompile=(sh,r)=>{before.call(m,sh,r);sh.fragmentShader=sh.fragmentShader.replace('#include <specularmap_fragment>',`${windowMixGlsl()}${fabricSootGlsl()}#include <specularmap_fragment>`);};
 m.customProgramCacheKey=()=>`${key}+waverley-fabric-soot`;
 return m;
}
/** Waverley wave 29 (C6, both city baselines, 47e0174d: the castle view's lit crag about 76-79 luma and its walls about 89-95, where
 *  R-wv3-a has lit rock about 115-125 and lit walls about 160; the capture renders at about 0.63 of the photo, so the photo's ratios to its
 *  lawn and sky ask for rock about 105-115 and walls about 125-140 here). MEASURED, the BASE capture (cap-w28done, 47e0174d): crag x 870-
 *  1000 y 420-470 80.8, curtain x 720-910 y 385-405 88.6. By day, on every castleAir material, a fragment in the Castle's box (eased over
 *  CASTLE_AIR.edge m) and above the rock's foot (`y` m, eased) has its diffuse light scaled by `k`: one exposure for rock and walls alike,
 *  so the lead's ratio rule (the lit rock at or below the walls, waverley-city-w23/w26/w28 tests) holds as it was. Green paint (the scrub
 *  mottle, the bank's undergrowth: green past `green` on the cover's own measure) keeps its light, so the scrub reads as shade on lit rock.
 *  Gated on the key light's strength as CASTLE_BASALT.sunGate, so the moonlit and floodlit night is unchanged. ASSUMED k, y and green. */
// own capture g1: k 2 drew the lit crag 125 (over the 105-115 asked) and a cold pale grey, and the unlifted scrub near-black blotches on it:
// `k` 1.8 with a warm `tint` (R-wv3-a's grey-brown rock), and green paint takes `greenKeep` of the lift
export const CASTLE_DAY_LIFT={k:1.8,tint:[1.05,1,.9] as const,y:[34,44] as [number,number],green:[.15,.35] as [number,number],greenKeep:.5} as const;
export function castleAir<M extends THREE.Material>(m:M,kind:'ground'|'fabric'='ground'):M{
 const before=m.onBeforeCompile,key=m.customProgramCacheKey(),[x0,x1,z0,z1]=CASTLE_CRAG.box.map(v=>v.toFixed(1)),e=CASTLE_AIR.edge.toFixed(1),H=HOLYROOD_AIR;
 const outside=kind==='fabric'?'cityHazeGrade( vFogDepth )':`mix( 1.0, ${H.depth.toFixed(3)}, smoothstep( ${(H.x0-H.edge).toFixed(1)}, ${H.x0.toFixed(1)}, castleAirW.x ) * smoothstep( ${(H.z0-H.edge).toFixed(1)}, ${H.z0.toFixed(1)}, castleAirW.z ) )`;
 m.onBeforeCompile=(sh,r)=>{before.call(m,sh,r);
  const L=CASTLE_DAY_LIFT,B=CASTLE_BASALT;
  sh.vertexShader=sh.vertexShader.replace('#include <common>',`#include <common>\n${CITY_HAZE_GLSL}\nvarying vec3 vCastleLiftW;`).replace('#include <project_vertex>','#include <project_vertex>\nvCastleLiftW = (modelMatrix * vec4(transformed,1.0)).xyz;');
  sh.fragmentShader=sh.fragmentShader.replace('#include <common>','#include <common>\nvarying vec3 vCastleLiftW;').replace('#include <lights_fragment_end>',`#include <lights_fragment_end>
// castle-day-lift-begin (W29 C6: CASTLE_DAY_LIFT)
#if NUM_DIR_LIGHTS > 0
 { float liftZone = smoothstep( ${x0}-${e}, ${x0}, vCastleLiftW.x ) * ( 1.0 - smoothstep( ${x1}, ${x1}+${e}, vCastleLiftW.x ) ) * smoothstep( ${z0}-${e}, ${z0}, vCastleLiftW.z ) * ( 1.0 - smoothstep( ${z1}, ${z1}+${e}, vCastleLiftW.z ) );
  liftZone *= smoothstep( ${L.y[0].toFixed(1)}, ${L.y[1].toFixed(1)}, vCastleLiftW.y );
  liftZone *= 1.0 - ${(1-L.greenKeep).toFixed(2)} * smoothstep( ${L.green[0].toFixed(2)}, ${L.green[1].toFixed(2)}, ( diffuseColor.g - max( diffuseColor.r, diffuseColor.b ) ) / max( diffuseColor.g, 1e-3 ) );
  liftZone *= smoothstep( ${B.sunGate[0].toFixed(2)}, ${B.sunGate[1].toFixed(2)}, dot( directionalLights[ 0 ].color, vec3( 0.3333 ) ) );
  vec3 liftK = 1.0 + ( ${(L.k-1).toFixed(3)} * vec3( ${L.tint.map(v=>v.toFixed(2)).join(', ')} ) + vec3( ${L.tint.map(v=>(v-1).toFixed(2)).join(', ')} ) ) * liftZone;
  reflectedLight.directDiffuse *= liftK;
  reflectedLight.indirectDiffuse *= liftK; }
#endif
// castle-day-lift-end`);
  sh.vertexShader=sh.vertexShader.replace('#include <fog_vertex>',`#include <fog_vertex>
#ifdef USE_FOG
 { vec4 castleAirW = modelMatrix * vec4( transformed, 1.0 );
 float castleAirZone = smoothstep( ${x0}-${e}, ${x0}, castleAirW.x ) * ( 1.0 - smoothstep( ${x1}, ${x1}+${e}, castleAirW.x ) ) * smoothstep( ${z0}-${e}, ${z0}, castleAirW.z ) * ( 1.0 - smoothstep( ${z1}, ${z1}+${e}, castleAirW.z ) );
 vFogDepth *= mix( ${outside}, ${CASTLE_AIR.depth.toFixed(3)}, castleAirZone ); }
#endif`);};
 m.customProgramCacheKey=()=>`${key}+castle-air-${kind}`;
 return m;
}
/** W5 C5 (scorer, wave 4: the panorama's big New Town masses, x 880-1280, still read as one honey tan against R-wv3-c3, where a terrace
 *  is a run of buildings, cleaned buff beside sooted grey-brown): each windowed fabric block (not a plain block: no monument, tower,
 *  small or elevated part, nor an OSM building:part, so a building's parts and the Calton monuments stay one tone) takes one tone over
 *  its waverleySandstone, picked by a hash of its id in the given shares, on its walls, stacks and gables, and `slate` of the tone's
 *  departure from 1 on its roof. A tone changes only where the mapped building does, at a party wall's roofline step or a corner
 *  (pass 1 drew it per 13 m world square, which cut seams down the middle of a frontage). The Castle's blocks keep CASTLE_TONE. The
 *  tones average about 1 over the blocks (pass 2's averaged 0.82 and lifted the Castle's ranges to near the city's tone, against W3 C1's
 *  dark crowning mass). ASSUMED shares and tones. */
export const CITY_BANDS={slate:.5,tones:[
 {name:'soot',rgb:[.5,.48,.47],share:.22},{name:'grey-brown',rgb:[.86,.81,.75],share:.22},{name:'as-built',rgb:[1.08,1.08,1.08],share:.18},{name:'cleaned',rgb:[1.36,1.27,1.06],share:.38},
]} as const;
/** W11 C4/C5 (absolute scorer, 50760dd3: wv-calton-hill-d2's right-hand blocks, x 650-790, y 395-428, near-black (22, 23, 24) where
 *  R-wv3-d2 shows pale modern stone; the panorama's dark central mass, x 520-780, y 410-520): a block whose own sandstone and band tone
 *  are both dark (soot on soot, 0.25 of the city stone) read black, not sooty. A wall's stone-and-band product is lifted to at least
 *  `floor` in linear luminance, the soot band on plain stone (0.48), so the darkest blocks stay sooty and a third still read dark. ASSUMED. */
export const STONE_FLOOR={floor:.45} as const;
const lumOf=(c:readonly number[])=>.2126*c[0]+.7152*c[1]+.0722*c[2];
/** The band tone `band` lifted so that the block's `stone` times it is at least STONE_FLOOR.floor in luminance (unchanged when it is). */
export function flooredBand(stone:readonly number[],band:readonly [number,number,number]):readonly [number,number,number]{
 const l=lumOf([stone[0]*band[0],stone[1]*band[1],stone[2]*band[2]]);if(l>=STONE_FLOOR.floor)return band;const k=STONE_FLOOR.floor/l;return [band[0]*k,band[1]*k,band[2]*k];
}
/** W20 C5 (both city scorers, 318381d5, C5 gap 2: "too pale and clean buff/cream", panorama x 120-300, y 400-480 and x 1100-1280,
 *  y 400-500; R-wv3-c2, -c3: the fabric a darker, weathered grey-brown, block by block): a windowed block's stone-and-band product (after
 *  STONE_FLOOR) is held to `cap` in linear luminance (the pale cleaned honey, cream and buff blocks, up to 1.43, fall to it; the as-built
 *  grey, about 1.04, barely moves), and every such block keeps only `chroma` of its colour's departure from its own grey (own capture
 *  p1: the right-hand block, way/762653926, pink sandstone on the grey-brown band, under the cap, still rendered 95,80,62 at x 1100-1280,
 *  y 400-500, where R-wv3-c3's fabric measures about 112,105,100: the gap is hue, not light), so a block reads weathered buff-grey, not
 *  cream or pink. The blocks keep their own luminance below the cap, so the city still varies block by block. Not the modern, Calton Road
 *  or sliver stones (their own remedies). MEASURED reference tone; ASSUMED cap and share. */
/** W21 C5 (both city scorers, 8987e54d, C5 gap 2, and the w20 fabric scorer: the cream and buff blocks still left, panorama x 120-170,
 *  y 430-470, wall (113,107,91), and wv-north-bridge-west x 640-740, y 210-300, (114,108,88); R-wv3-c2, -c3: weathered grey-brown, about
 *  (112,105,100), the gap mostly the blue): MEASURED (Node raycast) both are way/70955020, the Market Street block; the panorama's
 *  right-hand buff mass (x 1030-1280, y 390-500, (109,100,84)) is way/762653926. These `ids` are held to `cap` and keep `chroma` of
 *  their colour (the city's 1 and 0.5), so they read grey-brown beside their neighbours. Only these: a change to every wall's rule moves
 *  every view. ASSUMED cap and share.
 *  Pass 2 (landing scorer, w21 fabric p1: way/762653926 still yellow, panorama x 1030-1280, y 390-500): its FRONTAGE_RUNS tones re-warmed
 *  each run by the run band's hue; on a named block a run keeps only its band's change of light (luminance), not its hue. */
export const WEATHERED_NAMED={ids:['way/70955020','way/762653926'],cap:.74,chroma:.2} as const; // W22 pass 2 (own capture p1: cooled at .82 the blocks read pale lilac-grey, (124,119,119) on the Leith block's left run): cap .82 to .74
/** W22 C5 (both city scorers, d2579a64, C5 gap 2 / 4: way/762653926, panorama x 1030-1280, y 390-500, still "clean yellow-cream"; MEASURED
 *  on BASE's capture, wall between windows (127,120,105), (108,102,88), (91,88,79) left to right, against R-wv3-c2/-c3's grey-brown
 *  (112,105,100)): the stone map itself is cream (CITY_TEXTURES.stone's average 0xa99a7c), so a grey stone multiplier still renders
 *  yellow. The named blocks' stone is multiplied by `cool` (linear), its luminance 1, which takes the map's blue deficit out. ASSUMED,
 *  aimed at the reference's blue. Pass 2 (own capture p1: (124,119,119), a lilac grey): cool .94,.97,1.24 to .96,.98,1.12. */
export const WEATHERED_NAMED_COOL=(()=>{const c=[.96,.98,1.12],l=.2126*c[0]+.7152*c[1]+.0722*c[2];return c.map(x=>x/l) as unknown as readonly [number,number,number];})();
export const WEATHERED_STONE={cap:1,chroma:.5} as const;
export const namedCool=(c:readonly number[],id:string):[number,number,number]=>{if(!(WEATHERED_NAMED.ids as readonly string[]).includes(id))return [c[0],c[1],c[2]];const k=WEATHERED_NAMED_COOL,o=[c[0]*k[0],c[1]*k[1],c[2]*k[2]],r=lumOf(c)/(lumOf(o)||1);return [o[0]*r,o[1]*r,o[2]*r];}; // its luminance kept exactly
export function weatheredStone(c:readonly number[],id?:string):[number,number,number]{
 const named=id!==undefined&&(WEATHERED_NAMED.ids as readonly string[]).includes(id),cap=named?WEATHERED_NAMED.cap:WEATHERED_STONE.cap;
 const l=lumOf(c),k=l>cap?cap/l:1,L=l*k,W=named?WEATHERED_NAMED.chroma:WEATHERED_STONE.chroma;
 return [L+(c[0]*k-L)*W,L+(c[1]*k-L)*W,L+(c[2]*k-L)*W];
}
/** W11 C4: the modern offices and the New Waverley (Caltongate) blocks are faced in pale new sandstone and render (R-wv3-d2: the
 *  buildings beyond the station's east end, right of the roof, pale buff stone and grey glazing; general knowledge: New Waverley built
 *  2014-23, east of the station between Calton Road and the Canongate). Every OSM building=office except the two station offices (their
 *  own glazing, EAST/WEST_STATION_OFFICE), and the New Waverley blocks OSM mapped there under building=yes (`ids`), take `rgb` for their
 *  sandstone and band, one tone over the whole block. ASSUMED tone (a cream sandstone, as built). */
export const MODERN_STONE={rgb:[1.62,1.54,1.34] as const, // pass 2: 1.3 still read dark brown-grey in d2's shaded faces
 ids:['way/1562554297','way/1562554298','way/1562554299','way/1562554300','way/1562554301','way/1562554302','way/1562554303']} as const;
/** W13 C4 (both city scorers, 30f13284: wv-calton-hill-d2's front-left block, x 0-185, y 375-510, mean 58,56,49, "plain and dim", where
 *  R-wv3-d2 shows lit sandstone with a round corner turret and a varied roofline): OSM way/119743867 (building=yes, 12 m, on Calton Road
 *  below the Calton crag; MEASURED, Node raycast from the d2 eye: its south-west face fills that box) takes a lit honey sandstone,
 *  `stone` for its stone-and-band product (own capture p1: the hash already gave it the cleaned band, 0.68,0.61,0.49, and the shaded face
 *  read 61,58,50; MODERN_STONE's 1.62 is the same remedy for the pale blocks right of the roof), and a round `sides`-sided turret of radius `r` m at its south-east corner (`at`, on the outline's corner at 240,-123),
 *  rising `over` m over the eave under a conical slate cap `cap` m high. ASSUMED tone and turret, after R-wv3-d2. */
/** W15 C4 (city scorer 2, 55ec11cb: the turret in d2, x 135-185, y 355-390, "square with a cone"; R-wv3-d2: a round turret): its
 *  eight sides read as three flat faces at 120 m, and its axis 1.4 m inside the block's corner hid half of it in the walls. `sides` 8 to
 *  16, and the axis `at` on the outline's west corner (239.5, -122.6, MEASURED from OSM) set 0.6 m out, so the round shaft stands clear
 *  of both faces. ASSUMED. */
/** W15 pass 2 (landing scorer, p1: the turret's windows "a regular grid" its full height by day, where R-wv3-d2's turret is plainer, and
 *  at night about 7 of its ~12 windows lit beside the block's ~10%, wv-calton-hill-d2 night x 143-182, y 384-467): the shaft is blind
 *  plain ashlar (the block's stacks' stone, the ashlar batch) up to `windowed` m under the turret's top, and windowed only in that
 *  top storey. ASSUMED.
 *  Pass 3 (landing scorer, p2: the blind shaft lighter and pinker than its block, d2 x 150-180, y 420-460, (128,116,92) against the
 *  wall's (110,101,79); north-bridge x 655-685, y 500-560, (124,112,89) against (108,100,79); R-wv3-d2 one stone): the ashlar material
 *  is paler than the windowed sandstone, so the shaft's colour takes `blind`, MEASURED: p2's ratio (linear .72-.74) left the shaft (105,95,72) against the wall's
 *  (110,101,79) in pass 3's own capture, so each channel lifted by that ratio's own gap. */
/** W20 C4 (city scorer 2, 318381d5: the block's walls, d2 x 0-190, y 375-510, "pale cream" where R-wv3-d2 shows dark brownish
 *  stone; MEASURED on the 318381d5 capture, wall between windows x 0-140, y 400-500: (100, 94, 76)): `stone` 1.7,1.48,1.1 to a
 *  sooted red-brown sandstone, each channel scaled in linear light to land the wall near (84, 72, 64). ASSUMED, after R-wv3-d2. */
// pass 2 (own capture p1: 1.16,.82,.75 read a pink brick, (79, 65, 58)): a browner grey, aimed at (84, 76, 68)
// pass 3 (own capture p2: 1.33,1.16,1.07 read a neutral grey, (83, 80, 78)): browner, aimed at (82, 72, 62)
// W20 pass 2 (landing scorer, p1 on c65fb595: "slightly over-orange tan", d2 x 0-145, y 290-420; R-wv3-d2 grey-brown): the same value,
// less saturated: 1.29,.92,.64 (wall (80, 67, 53)) to 1.15,.92,.87, aimed at (76, 68, 61)
/** W27 C4 (both city baselines, 1abe832f: the turret, d2 x 140-190, y 360-510, "square with a dark pyramid roof"; R-wv3-d2: a round
 *  turret under a conical roof, its lit side grading into shade): the shaft's 16 faces read as one flat lit face at 130 m, as each took
 *  its own flat normal and the bounce filled the turned-away ones. The shaft's vertices take the radial normal (roundTurret), so it
 *  shades round, and the cone's eave stands `flare` m out of the shaft (a lit slate rim over a shadowed soffit), as a turret's roof does.
 *  ASSUMED flare. */
// W31 C4 (city baseline s1, 9f1ab05b, C4 gap 3, and s2's notes: the block and turret, d2 x 0-190, y 360-520, "too pale and yellow"; R-wv3-d2
// a darker grey-brown): MEASURED wall between windows d2 x 40-58 and 100-115, y 425-445, (92-96,77-81,66-69), hue 27, saturation .28, luma
// 80-84; R-wv3-d2's wall x 60-140, y 440-450, (93,88,81), hue 35, saturation .13, at 1.7 times its crag (50-53) where the capture's crag
// reads 58-62 (ratio 1.37 with the crag at .8 of the photo's value): each channel scaled in linear light to land near (79,72,63), about
// 9% darker and a third less saturated, still red over green over blue (the W20 test). ASSUMED.
// W32 C4 (both 8c4c42f5 city baselines, C4 gap 3: the block and turret, d2 x 0-190, y 360-520, still "paler and yellower" than R-wv3-d2's
// grey-brown): MEASURED on 8c4c42f5's d2 capture, the turret's shaft (x 148-185, y 420-480) luma 71, 1.06 times the wall between the
// windows (x 0-140, y 400-500, 67); in R-wv3-d2 the turret (x 152-182, y 420-455) is 0.80 times its wall (x 0-150, y 370-500). The blind
// shaft (`blind`, .8,.84,.88) about a fifth darker and cooler, so the turret stands darker than its wall as in the photo. ASSUMED. The
// wall's own stone stays: darker or more neutral breaks the W13 floor (stone red at least 1.2 times half the cleaned band's, .816) and
// the W13/W20/W31 red-over-green-over-blue rule; left to the lead.
export const CALTON_ROAD_BLOCK={id:'way/119743867',stone:[.83,.79,.78] as const,at:[239.3,-122.0] as Pt,r:2.4,sides:16,over:3.2,cap:4.2,windowed:3.6,blind:[.64,.67,.71] as const,flare:.35} as const;
/** Pass 2 (own capture p1: the radial normals moved the shaft's luma by 2-6 at most, d2 y 470, the bounce filling its turned side): the
 *  shaft's colour graded round it too, `shade[0]` plus `shade[1]` times the normal's south share (z: the sunlit side, screen right in d2),
 *  so it darkens toward its north limb as R-wv3-d2's turret does. ASSUMED. */
/** W28 C4 (both city baselines, b415d3d0: the turret, d2 x 140-190, y 360-510, "lit evenly on both sides", "still half-reads square";
 *  MEASURED on BASE's capture at y 440: luma about 70 on its left half, 77 at its middle, 100 at its right limb): the window band's grade
 *  steeper (W27's 1.06, .13 to 1.14, .21: its north limb still .93, the W13/W20 lit-stone floor), and the blind shaft below it, which is
 *  most of what d2 sees, its own steeper grade (`shaft`: .58 on its north limb, 1.29 on its south), so it runs from shade to lit
 *  across the drum. ASSUMED. */
export const TURRET_SHADE=[1.14,.21] as const; // the north limb .93, so the windowed band's stone stays over 1 (the W13/W20 lit-stone rule)
export const TURRET_SHAFT_SHADE=[.935,.355] as const;
/** W28 C4 (city baseline s2, b415d3d0, d2 defects: "the stone courses on the foreground block step and bend between window bays", x 0-140,
 *  y 435-465): the Calton Road block's faces each took their own rhythm and window size (W12 FACADE_LOTS) and their own ground anchor
 *  (W16) on the sloping road, so its storeys and courses stepped at each corner. This block alone (CALTON_ROAD_BLOCK.id) keys every
 *  face's rhythm and windows to one key and fits every face's storeys from the block's base to its lowest wall head (no shop band on one face and not the next), so its
 *  courses run level round it. Own capture c3: fitted to the eave (13 m) the storeys stretched to two and a half in d2 and the block's
 *  own rhythm's broad windows read oversized: every face takes the rhythm keyed `#4` (storeys about 1.05 m
 *  of map a metre, MEASURED 0.95, between BASE's 0.89 and 1.08 on the two faces d2 sees) and the narrow windows of the face d2 sees
 *  beside the turret (its third, `#2`). Only the faces standing to that wall head: the taller east bays (to 19.9 m) keep
 *  their own grid, so their top windows stay whole (the W15 eave-head rule). */
/** W28 C4 (same gap: "the dark cone is faceted"): the cone's 16 faces take the smooth cone's normal at each vertex (its apex the normal of
 *  its face's middle), eased `flat` times toward the vertical (own capture c1: its shaded side 6 luma, the sky's fill alone), so it
 *  shades round from a dark to a lit flank, and its slate is lifted `lift` (it read near black, 3-25 luma, on BASE). ASSUMED. */
export const TURRET_CONE={lift:2.2,flat:1.8} as const;
/** The turret's shaft vertices (those on its circle, from position index `from` on) given the radial normal and a grade `shade` (W27). */
function roundTurret(b:Batch,from:number,shade:readonly [number,number]=TURRET_SHADE):void{
 const T=CALTON_ROAD_BLOCK,P=b.positions,N=b.normals,C=b.colors;
 for(let i=from;i<P.length;i+=3){const dx=P[i]-T.at[0],dz=P[i+2]-T.at[1],l=Math.hypot(dx,dz);if(Math.abs(l-T.r)<1e-3){N[i]=dx/l;N[i+1]=0;N[i+2]=dz/l;
  if(b.colored){const k=shade[0]+shade[1]*dz/l;C[i]*=k;C[i+1]*=k;C[i+2]*=k;}}}
}
/** The turret's cone (the triangles from vertex `from` on, apex at `top`): the smooth cone's normal at each vertex (TURRET_CONE, W28). */
function roundCone(b:Batch,from:number,eave:number,top:number):void{
 const T=CALTON_ROAD_BLOCK,P=b.positions,N=b.normals,R=T.r+T.flare,h=top-eave;
 for(let v=from;v+2<b.count;v+=3){const ang=[0,1,2].map(k=>{const i=(v+k)*3,dx=P[i]-T.at[0],dz=P[i+2]-T.at[1];return Math.hypot(dx,dz)<1e-3?NaN:Math.atan2(dz,dx);});
  const base=ang.filter(a=>!Number.isNaN(a));let mid=base[0];if(base.length===2){let d=base[1]-base[0];while(d>Math.PI)d-=2*Math.PI;while(d<-Math.PI)d+=2*Math.PI;mid=base[0]+d/2;}
  for(let k=0;k<3;k++){const a=Number.isNaN(ang[k])?mid:ang[k],n=[h*Math.cos(a),R*TURRET_CONE.flat,h*Math.sin(a)],l=Math.hypot(n[0],n[1],n[2]),i=(v+k)*3;N[i]=n[0]/l;N[i+1]=n[1]/l;N[i+2]=n[2]/l;}}
}
/** W21 C5 (city scorer s2 and the w20 fabric scorer, 8987e54d: a cream block in the panorama, x ~977-987, y ~410, (131,127,113) on its walls):
 *  MEASURED (Node raycast, .scratch/pick.mts) it is way/289545765, an OSM building=office in the New Town's Georgian blocks west of St
 *  Andrew Square (x -96), so MODERN_STONE's rule by kind gave it new cream sandstone. The rule by kind holds only east of `fromX` (the
 *  station's east end and beyond, where the modern offices stand); a New Town office west of it keeps the city's weathered stone. ASSUMED. */
export const MODERN_OFFICES={fromX:0} as const;
export const modernBlock=(b:{id:string;outer?:readonly Pt[];tags:Record<string,string|undefined>}):boolean=>(b.tags.building==='office'&&b.id!==EAST_STATION_OFFICE&&b.id!==WEST_STATION_OFFICE&&(!b.outer||centre([...b.outer])[0]>=MODERN_OFFICES.fromX))||(MODERN_STONE.ids as readonly string[]).includes(b.id)||(MODERN_GLASS.ids as readonly string[]).includes(b.id);
/** W21 C5 (both city scorers, 8987e54d, C5 gap 4, and the w20 fabric scorer: wv-calton-hill-d2's right-hand blocks, x 645-1280, y
 *  360-450, carry the tenement window grid where R-wv3-d2 shows modern glass-and-stone offices): MEASURED (Node raycast from the d2 eye)
 *  those walls are the offices way/986884030 and way/295363471 (East Market Street, x 470-495), and way/239888882, way/239888886,
 *  relation/3235287 and the hotel way/402060030 (x 380-420, z -8 to 75; SOURCED general knowledge: the 2000s-2010s hotels and offices of
 *  East Market Street and New Street). `ids` (and the New Waverley blocks, MODERN_STONE.ids) are modern: MODERN_STONE's pale stone, and
 *  each face's window (FACADE_WINDOWS' remap) widened `width` times and raised `height` times, so the glass runs as near-continuous
 *  horizontal bands between thin stone mullions and spandrels, toned `glass` (catching the sky), as a ribbon-glazed office. Beyond
 *  FACADE_WINDOWS.near only (the remap's own distance gate), so no near wall changes.
 *  Pass 2 (landing scorer, w21 fabric p1: the hotel way/402060030's pitched slate roof over the office panes, wv-north-bridge-west x
 *  133-190, y 262-300): a block whose roof is not flat keeps the city's windows; the ribbons are a flat-roofed office's. ASSUMED ratios: `width` keeps the remapped window
 *  inside its bay (FACADE_WINDOWS.block's half-width 0.22 of the bay at most 2.27 times), `height` its storey (at most 1.08 times). */
/** W22 C5 (city scorer s2, d2579a64, C5 gap 3: wv-calton-hill-d2's right-hand blocks, x 645-1280, y 365-445, still tenement texture where
 *  R-wv3-d2 shows glass-and-stone offices): MEASURED (Node raycast from the d2 eye, .scratch/pick.mts) x 1105-1280 is the hotel
 *  way/402060030, whose assumed pitched roof kept the city's windows (pass 2 above), and x 950 is way/239888889, a part of the East Market
 *  Street office block not in `ids`. It joins `ids`, and the blocks in `flat` (no OSM roof:shape; ASSUMED, a 2000s hotel is flat-roofed
 *  as the offices beside it) take a flat roof, so their faces take the ribbons. The ribbons' glass `glass` 1.3 to 1.45 and `height` 1.05
 *  to 1.06 (under the storey's limit above, 1.066), so the bands read as glass at d2's 300 m. ASSUMED. */
export const MODERN_GLASS={ids:['way/986884030','way/295363471','way/702218800','way/702218801','way/239888882','way/239888886','relation/3235287','way/402060030','way/239888889'],flat:['way/402060030'],width:2.05,height:1.06,glass:WAVERLEY_W40_MODERN.glass} as const; // W40 C4: 1.45 to a dark glass (WAVERLEY_W40_MODERN)
const modernGlass=(id:string):boolean=>(MODERN_GLASS.ids as readonly string[]).includes(id)||(MODERN_STONE.ids as readonly string[]).includes(id);
/** Whether a block takes a CITY_BANDS tone: windowed fabric only (not plain: elevated, small or a PLAIN_KINDS kind), not an OSM
 *  building:part, not in the Castle's box. */
export function cityToned(b:{id:string;outer:readonly Pt[];minHeight:number;tags:Record<string,string|undefined>}):boolean{
 return !b.tags['building:part']&&!plainBlock(b,'heightBasis' in b?waverleyHeight(b as Parameters<typeof cityHeight>[0]):undefined)&&!inCastle(centre([...b.outer]));
}
/** A block's CITY_BANDS tone: [1, 1, 1] where the tones do not apply (`toned` false). */
export function cityBandTone(id:string,toned=true):readonly [number,number,number]{if(!toned)return [1,1,1];const r=((mixedHash(id)>>>7)%1000)/1000;let acc=0;for(const t of CITY_BANDS.tones){acc+=t.share;if(r<acc)return t.rgb;}return CITY_BANDS.tones.at(-1)!.rgb;}
/** W6 C5 (scorer, two waves: the panorama's right-hand New Town mass, x 1030-1280, y 330-450, one buff tone; it is one mapped block,
 *  way/762653926, 3,987 m2 of shops along Leith Street): a toned block of `area` m2 or more is a row of buildings under one outline, so
 *  each run of its outline (a new run at every edge of `run` m or longer; shorter edges, a curved corner's, stay with the run before)
 *  takes its own CITY_BANDS tone, by a hash of the block's id and the run. The tone changes only at a corner or a kink of the mapped
 *  outline, never mid-frontage (W5 pass 1's seams). ASSUMED. */
export const FRONTAGE_RUNS={area:2500,run:10} as const;
/** The run index of each edge of `ring` (FRONTAGE_RUNS). */
export function frontageRunOf(ring:readonly Pt[]):number[]{
 let run=0;return ring.map((p,i)=>{const q=ring[(i+1)%ring.length];if(i>0&&Math.hypot(q[0]-p[0],q[1]-p[1])>=FRONTAGE_RUNS.run)run++;return run;});
}
/** Recolour the wall vertices of one block from vertex `from` on: each vertex by the run of the outline edge it stands on (the nearest edge
 *  facing its way), its block tone `band` swapped for that run's. */
function frontageRuns(batch:Batch,from:number,id:string,ring:readonly Pt[],band:readonly [number,number,number],stone:readonly number[],old=false):void{
 const named=(WEATHERED_NAMED.ids as readonly string[]).includes(id),runs=frontageRunOf(ring),tones=runs.map(r=>flooredBand(stone,oldTownBand(`${id}#${r}`,cityBandTone(`${id}#${r}`),old))),done=new Set<number>(),P=batch.positions;
 // by triangle: a wall quad's centroid lies inside one edge's span (its corners sit on two edges at once); its vertices are its own,
 // each recoloured once (a quad's second triangle has one vertex of its own)
 for(let t=0;t<batch.indices.length;t+=3){const v=[batch.indices[t],batch.indices[t+1],batch.indices[t+2]];if(v.some(k=>k<from)||v.every(k=>done.has(k)))continue;
  const x=(P[v[0]*3]+P[v[1]*3]+P[v[2]*3])/3,z=(P[v[0]*3+2]+P[v[1]*3+2]+P[v[2]*3+2])/3;
  let best=-1,bd=Infinity;for(let i=0;i<ring.length;i++){const a=ring[i],c=ring[(i+1)%ring.length],dx=c[0]-a[0],dz=c[1]-a[1],L2=dx*dx+dz*dz||1;
   const u=Math.max(0,Math.min(1,((x-a[0])*dx+(z-a[1])*dz)/L2)),d=Math.hypot(x-a[0]-u*dx,z-a[1]-u*dz);if(d<bd){bd=d;best=i;}}
  if(best<0||bd>.5)continue;const tone=tones[best],grey=lumOf(tone)/lumOf(band);for(const k of v){if(done.has(k))continue;done.add(k);for(let q=0;q<3;q++)batch.colors[k*3+q]*=named?grey:tone[q]/band[q];}}
}
/** W7 C5 pass 2 (blind scorer: the roofline's stacks an even crenellation, panorama x 0-560, y 370-395; R-wv3-c2: irregular stacks, many
 *  with pots): on Waverley's fabric each stack, by a hash of its block and its place, is left out on a `skip` share; its length across the
 *  ridge `across` of the roof's, its height over the ridge `above` of it, slid up to `shift` m along the ridge; and a `pots` share carries a
 *  row of pots on top, `pot.side` m square, `pot.row` of the stack's length, `pot.height` m tall, in `pot.tone` of the stone (the buff-red of
 *  fireclay pots). ASSUMED. Leaving stacks out pays for the pots. */
/** W22 C5 (city scorer s1, d2579a64, C5 gap 2: the stack tops in the panorama, x 1037-1067, y 457-468, "flat salmon-coloured boxes"; MEASURED
 *  (Node raycast, .scratch/pick.mts) the stack of way/320807243, 60 m from the panorama's eye, whose row of pots STACKS draws as one
 *  0.45 m slab, read from above as a salmon plate (112,82,57)): a stack within `reach` m of a frozen eye (OLD_TOWN_GABLETS.eyes) is
 *  capped with a stone cope `out` m proud of its faces and `height` m thick, `cope.tone` of its stone (a weathered, darker cope), and its
 *  pots are a row of separate cans `can` m square, `gap` m apart at least, in `tone` of the stone (sooty fireclay; pass 2, own capture p1: at .88,.66,.54 the row seen end-on still read as a salmon block; their tops, the
 *  chimney's 0.6, read as dark open cans). Far stacks keep the slab (a 2-3 px row). ASSUMED sizes and tones (R-wv3-c2: copes and cans). */
/** Pass 3 (landing scorer, waverley-w22-fabric-p1-cmp-score.md: a second salmon stack top, panorama x 1123-1145, y 477-487, MEASURED the
 *  stack of way/320807242 70 m from the eye, just past `reach`): a stack within `stone` m of a frozen eye but past `reach` keeps its one
 *  slab (no new triangles) in the cope's stone (`cope.tone`), not the pots' fireclay. ASSUMED. */
export const NEAR_POTS={stone:110,reach:65,can:.3,gap:.22,tone:[.6,.48,.42],cope:{out:.08,height:.16,tone:.78}} as const;
export const nearPots=(p:{x:number;z:number},reach:number=NEAR_POTS.reach):boolean=>OLD_TOWN_GABLETS.eyes.some(e=>Math.hypot(e[0]-p.x,e[2]-p.z)<=reach);
export const STACKS={skip:.3,across:[.6,1.5],above:[.55,1.4],shift:1.2,pots:.45,pot:{side:.45,row:.8,height:.7,tone:[1.05,.72,.55]}} as const;
/** W7 (scorer, the castle view's near-black glassy wall, x 0-280, y 0-800, by night a flat tan panel x 0-90): the frozen eye of
 *  wv-castle-from-princes-st stands 0.6 m inside way/311099112's outline, so what it saw was way/311099155's party wall on their shared edge,
 *  facing it in shade with its window grid. A party wall is never seen from outside: a wall triangle whose corners all lie within `on` m of
 *  another drawn block's outline and rise no more than `over` m above that block's eave is left out. Where the neighbour is lower, the wall
 *  stands above its roof and is kept. Elevated parts (min_height) shelter nothing. Waverley only (Perth's style keeps its walls). ASSUMED
 *  tolerances. */
export const PARTY_WALL={on:.05,over:.05} as const;
const inside=([x,z]:Pt,r:readonly Pt[]):boolean=>{let y=false;for(let i=0,j=r.length-1;i<r.length;j=i++)if((r[i][1]>z)!==(r[j][1]>z)&&x<(r[j][0]-r[i][0])*(z-r[i][1])/(r[j][1]-r[i][1])+r[i][0])y=!y;return y;};
export class PartyWalls {
 private cells=new Map<string,number[]>();
 private blocks:readonly {id:string;ring:readonly Pt[];eave:number}[];
 constructor(blocks:readonly {id:string;ring:readonly Pt[];eave:number}[]){
  this.blocks=blocks;
  blocks.forEach((b,i)=>{if(b.eave===-Infinity)return;const xs=b.ring.map(p=>p[0]),zs=b.ring.map(p=>p[1]);
   for(let cx=Math.floor(Math.min(...xs)/16);cx<=Math.floor(Math.max(...xs)/16);cx++)for(let cz=Math.floor(Math.min(...zs)/16);cz<=Math.floor(Math.max(...zs)/16);cz++){const k=`${cx},${cz}`;let a=this.cells.get(k);if(!a)this.cells.set(k,a=[]);a.push(i);}});
 }
 /** The highest eave of another block (not `id`) whose outline passes within PARTY_WALL.on of every plan point given, or -Infinity. */
 shelter(id:string,pts:readonly Pt[],out?:Pt):number{
  let best=-Infinity;const [x,z]=pts[0];
  // pass 3 (blind scorer: a church tower in the panorama lost its walls): only a neighbour across the wall shelters it, its outline
  // holding a point `out` 0.3 m outside the wall; a building outline and its own OSM parts share edges from the same side
  for(const i of this.cells.get(`${Math.floor(x/16)},${Math.floor(z/16)}`)??[]){const b=this.blocks[i];if(b.id===id||b.eave<=best)continue;
   if(out&&!inside(out,b.ring))continue;
   const on=(p:Pt)=>b.ring.some((a,j)=>{const c=b.ring[(j+1)%b.ring.length],dx=c[0]-a[0],dz=c[1]-a[1],t=Math.max(0,Math.min(1,((p[0]-a[0])*dx+(p[1]-a[1])*dz)/(dx*dx+dz*dz||1)));return Math.hypot(p[0]-a[0]-t*dx,p[1]-a[1]-t*dz)<=PARTY_WALL.on;});
   if(pts.every(on))best=b.eave;}
  return best;
 }
 /** Drop block `id`'s sheltered wall triangles from `batch.indices`, from index `from` on. Returns how many. */
 cull(batch:Batch,from:number,id:string):number{
  const P=batch.positions,keep:number[]=[];let n=0;
  for(let t=from;t<batch.indices.length;t+=3){const v=[batch.indices[t],batch.indices[t+1],batch.indices[t+2]];
   const top=Math.max(...v.map(k=>P[k*3+1]));
   const N=batch.normals,nx=N[v[0]*3],nz=N[v[0]*3+2],nl=Math.hypot(nx,nz)||1,cx=(P[v[0]*3]+P[v[1]*3]+P[v[2]*3])/3,cz=(P[v[0]*3+2]+P[v[1]*3+2]+P[v[2]*3+2])/3;
   if(this.shelter(id,v.map(k=>[P[k*3],P[k*3+2]] as Pt),[cx+nx/nl*.3,cz+nz/nl*.3])>=top-PARTY_WALL.over){n++;continue;}
   keep.push(...v);}
  batch.indices.length=from;batch.indices.push(...keep);
  return n;
 }
}
/** ASSUMED: the Old Town (the blocks whose centre lies south of OLD_TOWN_Z, the ridge from the Castle to the Canongate) has crow-stepped
 *  gables on a CROW_SHARE of its pitched tenement roofs, and roofVariety's pitches and stacks (R-wv3-c2, -c3); the New Town's Georgian terraces have none. */
export const OLD_TOWN_Z=120,CROW_SHARE=.5;
/** W27 C5 (both city scorers, 1abe832f, C5 gap 2: the far ridge "a regular comb of equal stacks on flat-ish slabs", panorama x 0-640,
 *  y 340-470; R-wv3-c2: crow-stepped gable ends along the crest): the crest blocks (OLD_TOWN_GABLETS.ids) crow-step their gable ends
 *  always, not on CROW_SHARE of them. ASSUMED. */
export const CREST_CROW=true;
/** W17 C5 (both city scorers, 1e96ba5b, and the w16 oldtown p2 scorer: the panorama's Old Town "does not stack in tiers", its near roofs
 *  flat dark tops, panorama x 0-650, y 370-470; R-wv3-c2, -c3): MEASURED (Node raycast from the panorama eye) the front of that band, y
 *  410-480, is the ridge's north slope east of North Bridge (Market Street, East Market Street and Jeffrey Street, block centres z 72-99,
 *  way/294344731 2,045 m2 at 42 m, way/289728726 807 m2 at 41 m by LiDAR), north of OLD_TOWN_Z, so drawn as New Town: flat-topped past
 *  ROOF_ASSUMED's 30 m, Georgian bays, no crow steps, and the cleaned cream band in front of the ridge. Those streets are Old Town
 *  (SOURCED, general knowledge: Jeffrey Street's 1880s-90s baronial tenements and the Market Street warehouses climb the slope under the
 *  High Street). A block whose centre lies north of OLD_TOWN_Z but south of `z`, between `x` (east of North Bridge, so the Market Street
 *  wet-road view west of the bridge keeps its New Town roofs; west of East Market Street's modern hotels, way/402060030 and its neighbours
 *  from x 383, which wv-calton-hill-d2 sees right of the roof, and New Waverley's offices at x 495-565), is Old Town too. ASSUMED box.
 *  Pass 1 (own capture: the box to x 420 put a pitched slate roof and a blank stack on the hotel in d2, x 1100-1250, y 340-420, where
 *  the C4 scorers want modern stone and glass): the east edge 420 to 370. */
export const OLD_TOWN_SLOPE={x:[60,370],z:60} as const;
export const inOldTown=(c:Pt):boolean=>c[1]>OLD_TOWN_Z||(c[1]>OLD_TOWN_SLOPE.z&&c[0]>=OLD_TOWN_SLOPE.x[0]&&c[0]<=OLD_TOWN_SLOPE.x[1]);
/** W17 C5 (city scorer 1, 1e96ba5b, gap 1: the ridge's stone "too pale and uniform cream; wv3-c3 shows darker grey-brown stone"): an Old
 *  Town block (inOldTown) that draws the cleaned CITY_BANDS tone keeps it on only `keep` of them (by a hash of its id); the rest take the
 *  grey-brown band, so the ridge's cleaned share falls from 0.38 to about 0.15 and its grey-brown share rises to about 0.45. ASSUMED share. */
export const OLD_TOWN_SOOT={keep:.4} as const;
/** W18 C5 (both city scorers, 7a84404b, C5 gap 1: the panorama's Old Town ridge, x 0-650, y 340-480, "each block is one tall wall" and
 *  does not step up the slope as in R-wv3-c3): MEASURED (Node raycast from the panorama eye, .scratch/probe.ts) the ridge's slope blocks
 *  there stand on ground rising 10-18 m across their plans (way/289728726 7.4-23.7 m, way/288813516 12.6-30.2, way/827355660 19.6-31.4),
 *  and their LiDAR roofs are not one level: the 90th-percentile surface stands 7.5-9.5 m over the median (waverley-city-heights.ts), which
 *  the LIDAR_TOWER rule drew as one roof at median + 3 m. An Old Town block (not the Castle's, grounded, no courtyard) whose LiDAR p90
 *  stands `gap` m or more over its median and whose ground rises `rise` m or more across its plan is drawn as two tiers, its plan cut
 *  across the ground's fall through its centre: the downhill half's roof at the median, the uphill half's at the p90, both over the block's
 *  seat (its lowest ground), so half its roof is at each measured level. MEASURED levels (LiDAR); the even cut is ASSUMED.
 *  Own capture p1: the uphill tier at the p90 rose 6.5 m over today's roof on way/288813516 and hid the dark dome on the skyline of
 *  wv-roof-from-north-bridge (x 107-133, y 255-265): every such block's p90 is past LIDAR_TOWER, read as a tower on part of the plan, so
 *  the uphill tier keeps the block's drawn height (cityHeight: the median plus LIDAR_TOWER_RISE) and only the downhill tier steps down,
 *  to the median. No roof rises. */
/** W19 C5 (landing scorer, w19 oldtown p1: wv-overview x 95-200, y 478-500, the tier cut a diagonal crease across one roof, a thin wedge
 *  of the lower tier, not a step along a building line): with `axis`, the cut runs through the centre along whichever of the block's own
 *  axes (its minimum-area rectangle's) lies nearest square to the ground's fall, so each tier is a run of whole frontage, parallel to the
 *  walls, as a terrace stepping down a slope. ASSUMED. */
export const OLD_TOWN_TIERS={gap:3,rise:6,axis:true} as const;
const ringArea=(r:readonly Pt[])=>{let a=0;for(let i=0;i<r.length;i++){const p=r[i],q=r[(i+1)%r.length];a+=p[0]*q[1]-q[0]*p[1];}return a/2;};
const clipHalf=(r:readonly Pt[],n:Pt,o:number):Pt[]=>{const out:Pt[]=[],sd=(p:Pt)=>p[0]*n[0]+p[1]*n[1]-o;
 r.forEach((p,i)=>{const q=r[(i+1)%r.length],a=sd(p),b=sd(q);if(a>=0)out.push(p);if(a*b<0){const t=a/(a-b);out.push([p[0]+(q[0]-p[0])*t,p[1]+(q[1]-p[1])*t]);}});
 return out.filter((p,i)=>{const q=out[(i+1)%out.length];return Math.hypot(q[0]-p[0],q[1]-p[1])>.05;});};
/** OLD_TOWN_TIERS: the block's two tiers (downhill first), each its plan and its roof's absolute height, or undefined. */
export function oldTownTiers(b:{id:string;outer:readonly Pt[];holes:readonly (readonly Pt[])[];height:number;minHeight:number;heightBasis:string;tags:Record<string,string>},seat:number,heightAt:(x:number,z:number)=>number):{outer:Pt[];top:number}[]|undefined{
 const c=centre([...b.outer]),l=LIDAR_HEIGHTS.get(b.id);
 if(!l||b.minHeight>0||b.holes.length||!inOldTown(c)||inCastle(c)||cityHeight(b).basis!=='LiDAR'||l.height-l.median<OLD_TOWN_TIERS.gap)return undefined;
 const g=b.outer.map(p=>heightAt(p[0],p[1]));if(Math.max(...g)-Math.min(...g)<OLD_TOWN_TIERS.rise)return undefined;
 // the ground's fall: a plane fitted (least squares) to the ground on a 2 m grid over the plan
 const xs=b.outer.map(p=>p[0]),zs=b.outer.map(p=>p[1]);let n0=0,sx=0,sz=0,sh=0,sxx=0,szz=0,sxz=0,sxh=0,szh=0;
 for(let x=Math.min(...xs);x<=Math.max(...xs);x+=2)for(let z=Math.min(...zs);z<=Math.max(...zs);z+=2){if(!inside([x,z],b.outer))continue;const h=heightAt(x,z),X=x-c[0],Z=z-c[1];
  n0++;sx+=X;sz+=Z;sh+=h;sxx+=X*X;szz+=Z*Z;sxz+=X*Z;sxh+=X*h;szh+=Z*h;}
 if(n0<6)return undefined;const cxx=sxx-sx*sx/n0,czz=szz-sz*sz/n0,cxz=sxz-sx*sz/n0,cxh=sxh-sx*sh/n0,czh=szh-sz*sh/n0,det=cxx*czz-cxz*cxz;
 if(!det)return undefined;const gx=(cxh*czz-czh*cxz)/det,gz=(czh*cxx-cxh*cxz)/det,k=Math.hypot(gx,gz);if(!k)return undefined;
 // W19 C5 (OLD_TOWN_TIERS.axis): the cut runs along the block's own walls, not square to the fall
 const R=rectangleOf(b.outer),fall:Pt=[gx/k,gz/k],n:Pt=OLD_TOWN_TIERS.axis?[R.u,[-R.u[1],R.u[0]] as Pt].map(a=>{const s=a[0]*fall[0]+a[1]*fall[1];return {a:[a[0]*Math.sign(s||1),a[1]*Math.sign(s||1)] as Pt,s:Math.abs(s)};}).sort((p,q)=>q.s-p.s)[0].a:fall,o=n[0]*c[0]+n[1]*c[1];
 const up=clipHalf(b.outer,n,o),down=clipHalf(b.outer,[-n[0],-n[1]],-o);
 if(up.length<3||down.length<3||Math.abs(ringArea(up))<PLAIN_AREA||Math.abs(ringArea(down))<PLAIN_AREA)return undefined;
 return [{outer:down,top:seat+l.median},{outer:up,top:seat+cityHeight(b).height}];
}
/** W18 C5 (both city scorers, 7a84404b, C5 gap 2: the window grids identical block to block, panorama x 0-650, y 380-470 and x 1030-1280,
 *  y 390-500; "vary bays, offsets and blank gables"; R-wv3-c3: the ridge's tenements each their own stone, many gables blind): on an Old
 *  Town windowed block (not modern, not the Castle's) each wall face (a FACADE_LOTS lot or an edge) takes its own brightness, up to `tone`
 *  either way of the block's (by a hash of the block and the face: a lot is a tenement); and a gable end (a face across a pitched roof's
 *  ridge no longer than its span) is blind on a `gable` share. Own capture p2: party walls (faces on a neighbour's outline) drawn blind
 *  put whole-height blank panels on the Scotsman in the panorama (x 320-380, y 410-440) and wv-north-bridge-west (x 1150-1280), the
 *  blank boxes C5 gap 3 names, where a shared OSM edge is often a street frontage: withdrawn. A blind face's map is squeezed into the stone between two windows
 *  (FACE_COLS' narrowest face), so it is stone by day and unlit by night. ASSUMED shares.
 *  Own capture p1: the squeezed map read as a streaked blank in wv-north-bridge-west (x 1150-1280, y 40-270, the Scotsman's 30 m riser
 *  taken for a gable): a gable end is blind only up to `gableLen` m long (a tenement's gable), never on a tiered block (OLD_TOWN_TIERS). (Pass 2 drew a
 *  blind face in the plain ashlar; the landing scorer, w18 p1, saw a flat untextured triangle there: a 12 m gable keeps the squeezed map,
 *  which reads as the wall's coursing.) */
/** Landing scorer (w18 oldtown p2 and p3): blind gables, however restricted (8 m wide, 14 m to the eave), still put blank walls where BASE
 *  had windows in wv-overview (x 156-196, y 612-637; x 1191-1238, y 711-770): the blind-gable rule is withdrawn, and every wall keeps its
 *  window pattern as on BASE; only the per-face `tone` stays. ASSUMED. */
export const OLD_TOWN_FACES={tone:.14} as const;
/** W31 C5 (city baseline s2, 9f1ab05b, C5 gap 2: "one window grid runs across the whole" right group, panorama x 940-1280, y 390-500;
 *  s1 gap 3: the ridge's stone "a uniform light beige"; R-wv3-c2, -c3: a frontage is a row of buildings, each its own stone, some
 *  sooted dark beside cleaned ones): MEASURED (own probe) the right group is one mapped block, way/762653926 (3,987 m2, 200 m off), whose
 *  FACADE_LOTS lots each take their own bays and storeys but one tone, so the lot seams barely read. The OLD_TOWN_FACES rule (a face's
 *  own brightness, by 12 m along its edge) reaches the blocks in `ids` too, and every such face swings `tone` either way of its block's
 *  (was OLD_TOWN_FACES.tone, 0.14), so neighbouring lots read as separate buildings in their own stone. Brightness only, no hue (the
 *  WEATHERED_NAMED rule). ASSUMED. */
export const FACE_TONES={ids:['way/762653926'],tone:.2} as const;
/** A face's own brightness (OLD_TOWN_FACES, FACE_TONES): by a hash of its block, its mapped edge and its 12 m step along that edge. */
export const faceTone=(id:string,edge:number,along:number):number=>1+((mixedHash(`${id}#edge${edge}.${along}`)%1000)/1000-.5)*2*FACE_TONES.tone;
export const faceToned=(id:string,oldTown:boolean):boolean=>oldTown||(FACE_TONES.ids as readonly string[]).includes(id);
/** W17 C5 (city scorer 1, 1e96ba5b, gap 3: the panorama's near roofs, x 640-1280, y 430-560, have "no dormers, gables or crow-steps;
 *  wv3-c2 has many"): MEASURED (Node raycast from the panorama eye) the nearest roofs there are the houses on the slope under the Dugald
 *  Stewart Monument, 48-68 m off, OSM gabled with an attic storey (roof:levels 1, so a 2.5 m rise, under DORMER.minRise). These `ids`
 *  take sharp-ridge dormers under `minRise`, `spacing` and `clear` (DORMER's 3.2, 6 and 2.5 m are a tenement's; these roofs are 10-15 m
 *  long), each with a DORMER_PANE window, as R-wv3-c2's near houses carry two or three sash dormers a slope. Only these: a rule by kind or
 *  by radius would reach roofs no frozen view needs. ASSUMED dormer layout.
 *  Own capture p3: way/320807239, its ridge end-on to the eye, showed both slopes' three dormers each, their long low backs a jumble of
 *  dark slabs at x 740-820, y 515-545, so it keeps its plain roof. */
/** W19 C5 (landing scorer, w19 oldtown p1, C5 gap 1: the near roofs, panorama x 640-1280, y 430-560, still want dormers; wave 17's were
 *  mostly behind the trees): MEASURED (a software depth buffer from the panorama eye, .scratch/zbuf.ts, masked by the BASE capture's tree
 *  pixels) the largest near pitched roof the eye sees clear of the trees is way/320807239's, x 698-824, y 516-562, 53 m off. Its `facing`
 *  slope, the one looking toward the eye (`toward`, within `cos`), takes the NEAR_DORMERS dormers; its far slope none (own capture w17 p3:
 *  the far slope's dormer backs over its low ridge read as a jumble of dark slabs). ASSUMED layout. */
export const NEAR_DORMERS={ids:['way/320807243','way/82407381','way/320807242'],dormer:{minRise:2.4,spacing:3.2,clear:1.2},facing:{ids:['way/320807239'],toward:[.9,-.43] as Pt,cos:.3}} as const;
const nearDormers=(id:string):RoofVariety|undefined=>{const F=NEAR_DORMERS.facing,facing=(F.ids as readonly string[]).includes(id);
 return (NEAR_DORMERS.ids as readonly string[]).includes(id)||facing?{pitchDeg:ROOF_ASSUMED.pitchDeg,maxRise:ROOF_ASSUMED.maxRise,chimneySpacing:CHIMNEY.spacing,stack:CHIMNEY,dormer:facing?{...NEAR_DORMERS.dormer,toward:F.toward,cos:F.cos}:NEAR_DORMERS.dormer}:undefined;};
/** W19 C5 (landing scorer, w19 oldtown p1, C5 gaps 2 and 3: the Market Street block, panorama x 134-254, y 408-470, "one tall wall",
 *  wants bays with stepped rooflines; the ridge's crest wants R-wv3-c3's "jagged varied crest of crow-stepped and gabled heads" where the
 *  platform roofs draw a flat line): the Old Town blocks in `ids` carry wall-head gables (waverley-city-roofs.ts gablet) on their wall
 *  heads that look toward the panorama's eye (`eye`, within `cos`). MEASURED (a software depth buffer from the panorama eye,
 *  .scratch/zbuf.ts and crest.py): `ids` are the Old Town blocks (inOldTown, not plain) with 25 or more pixels of the panorama's roofline
 *  (a pixel whose neighbour above is sky or a farther block) in x 0-660, y 360-480. A rule over every Old Town block put 170 gables on
 *  the ridge, 7 of them seen from the panorama (own probe p1): only these.
 *  Each wall head (an eave along the ridge, or a gable end's top across a lead platform) is cut into lots `lot` m long (a tenement's
 *  frontage), and `share` of the lots take a gable `width` of the lot wide (half-width within `hw`), plain or (`crow` of them) of `steps`
 *  crow steps, at a `pitch` (rise over half-width). Under a sharp ridge, or a platform more than `front` m over the wall head, the gable
 *  stays `margin` m under the roof's top and its roof meets the slope; over a lower lead platform its front rises `over` m past the
 *  platform and its roof runs back `depth` m past the platform's edge, so it breaks the flat skyline, the bays standing at different
 *  heights. Never on a party wall (a neighbour's outline just outside), never within `clear` m of a dormer (which gives way) or a stack.
 *  No storeys are added: the walls stay at LiDAR's heights, a gable is a wall head. ASSUMED layout. */
export const OLD_TOWN_GABLETS={ids:['relation/1013995','way/294344731','way/289728726','way/42261851','way/5352479','way/694033136','way/70955020','way/70881211','way/70870585','way/289766257','way/827355660','way/70836441','way/70881208','way/69907228','way/934420643','way/42967867','way/288924177','way/70870591','way/289766259','way/288813516','way/69907224','way/69907227','way/289728725','way/1576188744','way/288813522','way/289940593','way/294018002','way/70881220'],
 eye:[365,-301] as Pt,cos:.3,lot:[7,12],share:.85,dutch:.6,width:[.42,.6],hw:[1.3,3.2],pitch:1,crow:.5,steps:3,margin:.3,front:3.5,over:[1.2,2.6],roof:.9,warm:[1.1,1,.84],stack:{half:2.2,above:1,across:[1.8,2.6],pots:[3,6],pot:.7},eyes:[[70,17.9,-185],[122,19,-54],[114.4,14.4,-70],[365,45.4,-301],[-600,12.4,30],[345,2.5,-63.5],[38,18,-67],[125.5,16.7,35],[-240,5.8,10],[-57.4,10.5,70],[-296.4,8.6,122.9],[16.6,17.5,-126.3],[85,1.4,-34.8],[73.5,2.5,21.2],[20,2.5,35.3],[290,2.5,-51.6],[119,2.5,5],[-30,2.5,59.5]] as readonly (readonly [number,number,number])[],depth:[1.8,3],height:[1.5,2.4],clear:1.2} as const;
/** A gable-head stack (OLD_TOWN_GABLETS.stack): `across` m wide along the wall, its stone `top` `above` m over the apex and its `foot`
 *  where it meets the head (on a crow gable, on the shoulders of the step under the top one, so it stands one step plus `above` clear;
 *  on a plain one, on the rake under its ends, no more than 1.2 m under the apex), with pots at the offsets `pots`, each 0.25 m wide, at least 0.3 m apart. Landing scorer,
 *  w19 oldtown-c p2: a stack from the head's upper shoulders stood ~4 m, a tower; cap 1.5-2 m over the head, broad, 3-6 separate pots. ASSUMED */
/** W26 C5 (city scorer s1, f3184577, C5 gap 1, the far ridge's "uniform skyline comb", panorama x 0-640, y 330-400; MEASURED: the comb
 *  at x 88-150 is way/70881208's head stacks, every top within 0.15 m, ridge + OLD_TOWN_GABLETS.stack.above): each head stack stands its
 *  own `above` m over its apex (by a hash of its place, never over the w19 cap of stack.above) and takes `tone` either way of the stone.
 *  ASSUMED. */
export const HEAD_STACK_RHYTHM={above:[.2,1],tone:.1,foot:2.2} as const;
const headHash=(g:Pick<Gablet,'x'|'z'>)=>mixedHash(`${g.x.toFixed(1)},${g.z.toFixed(1)}#head`);
export const headStackAbove=(g:Pick<Gablet,'x'|'z'>):number=>{const A=HEAD_STACK_RHYTHM.above;return Math.min(OLD_TOWN_GABLETS.stack.above,A[0]+(A[1]-A[0])*((headHash(g)>>>4)%1000)/999);};
export const headStackTone=(g:Pick<Gablet,'x'|'z'>):number=>1+(((headHash(g)>>>14)%1000)/999-.5)*2*HEAD_STACK_RHYTHM.tone;
export function headStack(g:Gablet):{across:number;top:number;foot:number;pots:number[]}{
 const S=OLD_TOWN_GABLETS.stack,ridge=g.y+g.height+g.gable;
 const across=g.steps?Math.min(S.across[1],Math.max(S.across[0],2*g.hw*(g.steps-1)/g.steps)):Math.min(S.across[1],2.4*g.hw/g.gable,Math.max(S.across[0],1.4*g.hw)),foot=g.steps?ridge-g.gable/g.steps:ridge-across/2*g.gable/g.hw;
 // W26 (HEAD_STACK_RHYTHM): was ridge+S.above. W31 (RIDGE_GABLES): a real-scale crow step is up to 1.4 m tall, so the stack stands at
 // most HEAD_STACK_RHYTHM.foot m from its foot (the w19 c3 rule: broad and low, never a chimney tower)
 const top=Math.min(ridge+headStackAbove(g),foot+HEAD_STACK_RHYTHM.foot);
 const n=Math.max(S.pots[0],Math.min(S.pots[1],Math.floor(across/S.pot)));return {across,top,foot,pots:Array.from({length:n},(_,i)=>across*((i+.5)/n-.5))};
}
/** W31 C5 (both city baselines, 9f1ab05b, C5 gap 1: the mid and left ridge, panorama x 0-660, y 350-470, "an even comb of light beige
 *  boxes" with no crow-stepped or Dutch gable ends facing the camera; R-wv3-c2, -c3: Jeffrey Street's and the High Street's tenements
 *  each end in a tall stepped or shaped gable): MEASURED (own probe, .scratch/tools/gab.mts) BASE drew 27 wall-head gables on 5 of the
 *  28 crest blocks, 2.6-6.4 m wide under 1.3-3.2 m heads: 3-6 px at the panorama's 420-650 m, read as the comb's teeth. A crest gable
 *  is now a tenement's gable at real scale: cut from lots `lot` m long, `width` of the lot wide (half-width within `hw`), its head at
 *  `pitch` (rise over half-width; a Scots crow-stepped gable stands about 50 degrees) of `steps` crow steps. Under a sharp ridge its
 *  apex stays under the ridge as before, and a ridge stack behind it no longer stops it (`stackBehind`: the stack stands over the ridge,
 *  so over the apex, and stays in view); a platform gable still gives way to a stack. ASSUMED sizes, after R-wv3-c3 (gables of three
 *  to four bays, 8-10 m). */
/** Pass 2 (landing scorer, waverley-w31-fabric-p1-cmp-score.md: the five Market Street heads, panorama x 135-240, y 385-410, near
 *  identical in width and spacing, a sawtooth; pass 1's lots of 9-14 m at 0.62-0.82 of the lot nearly all met the 4.6 m cap): each
 *  head takes its own width (`width` of its lot, half-width within `hw`), its own pitch within `pitch` and its own count of crow
 *  steps within `steps`, by a hash of the head. ASSUMED ranges. */
export const RIDGE_GABLES={lot:[9,14],width:[.42,.82],hw:[2.4,4.6],pitch:[1.05,1.45],steps:[3,5],stackBehind:true} as const;
export function oldTownGablets(id:string,plan:RoofPlan,ring:readonly Pt[],holes:readonly (readonly Pt[])[],party:PartyWalls|undefined):Gablet[]{
 const f=plan.frame,W=RIDGE_W32.gables,G={...OLD_TOWN_GABLETS,...RIDGE_GABLES,...(W.ids as readonly string[]).includes(id)?{share:W.share,lot:W.lot}:{}},out:Gablet[]=[]; // W32 C5 (RIDGE_W32.gables)
 if(plan.shape!=='planes'||!f||!(G.ids as readonly string[]).includes(id))return out;
 const c0=centre([...ring]),el=Math.hypot(G.eye[0]-c0[0],G.eye[1]-c0[1]),toward:Pt=[(G.eye[0]-c0[0])/el,(G.eye[1]-c0[1])/el];
 const r=[...ring];let signed=0;for(let i=0;i<r.length;i++){const p=r[i],q=r[(i+1)%r.length];signed+=p[0]*q[1]-q[0]*p[1];}
 const sg=signed>0?1:-1,on=(q:Pt)=>inside(q,ring)&&!holes.some(h=>inside(q,h)),platform=f.w>.01;
 for(let e=0;e<r.length;e++){const a=r[e],b=r[(e+1)%r.length],len=Math.hypot(b[0]-a[0],b[1]-a[1]);if(len<4)continue;
  const d:Pt=[(b[0]-a[0])/len,(b[1]-a[1])/len],o:Pt=[sg*d[1],-sg*d[0]];if(o[0]*toward[0]+o[1]*toward[1]<G.cos)continue;
  const inAt=(q:Pt,k:number)=>plan.at(q[0]-o[0]*k,q[1]-o[1]*k),ya=inAt(a,.05),yb=inAt(b,.05);if(Math.abs(ya-yb)>.05)continue;
  const eave=Math.abs(d[0]*f.u[0]+d[1]*f.u[1])>.97&&inAt([(a[0]+b[0])/2,(a[1]+b[1])/2],1)-ya>.3,end=platform&&Math.abs(ya-plan.top)<.05;
  if(!eave&&!end)continue;
  for(let s=0,k=0;s<len-2;k++){const h=mixedHash(`${id}#gablet${e}.${k}`),F=(sh:number)=>((h>>>sh)%1000)/1000,lot=Math.min(len-s,G.lot[0]+(G.lot[1]-G.lot[0])*F(0)),s0=s;s+=lot;
   if(F(10)>=G.share)continue;let hw=Math.max(G.hw[0],Math.min(G.hw[1],lot*(G.width[0]+(G.width[1]-G.width[0])*F(20))/2));if(2*hw+1>lot)continue;
   const m=s0+lot/2,x=a[0]+d[0]*m,z=a[1]+d[1]*m,y=ya,steps=F(5)<G.crow?G.steps[0]+Math.min(G.steps[1]-G.steps[0],Math.floor(F(18)*(G.steps[1]-G.steps[0]+1))):0,pitch=G.pitch[0]+(G.pitch[1]-G.pitch[0])*F(12); // W31 pass 2: each head its own pitch and steps
   let height=G.height[0]+(G.height[1]-G.height[0])*F(15),gable=hw*pitch,depth=0;
   // a platform roof's gable stands over the platform; a sharp ridge's (or a slope's that reaches it within the gable) stays under the roof
   if(platform&&plan.top-y<=G.front&&(end||F(25)<.7)){const over=G.over[0]+(G.over[1]-G.over[0])*F(25);height=plan.top+over-y;
    const kp=end?0:(plan.top-y)/Math.max(.01,inAt([x,z],1)-y);depth=kp+G.depth[0]+(G.depth[1]-G.depth[0])*F(28);}
   else{const room=plan.top-G.margin-y;if(height+gable>room){height=room-gable;if(height<1.1){gable=room-1.1;hw=gable/pitch;height=1.1;}}if(hw<1||gable<.9)continue;}
   const g:Gablet={x,z,y,n:o,hw,height,gable,steps,depth},t:Pt=[-o[1],o[0]],P=(u:number,kk:number):Pt=>[x+t[0]*u-o[0]*kk,z+t[1]*u-o[1]*kk];
   const back=depth||(plan.top-G.margin-y)/Math.max(.01,inAt([x,z],1)-y);
   if(![P(-hw,.05),P(hw,.05),P(-hw,back+.1),P(hw,back+.1)].every(on))continue;
   // the gable's roof stays on the one plane it stands over (no hip or crease under it), or on the platform behind
   if(depth&&[P(-hw,depth),P(hw,depth),P(0,depth)].some(q=>Math.abs(plan.at(q[0],q[1])-plan.top)>.02))continue;
   if(!depth&&[P(-hw,back/2),P(hw,back/2)].some(q=>Math.abs(plan.at(q[0],q[1])-plan.at(x-o[0]*back/2,z-o[1]*back/2))>.05))continue;
   if(party&&party.shelter(id,[[x,z]],[x+o[0]*.5,z+o[1]*.5])>-Infinity)continue;
   if((depth||!G.stackBehind)&&plan.chimneys.some(c=>Math.hypot(c.x-x+o[0]*back,c.z-z+o[1]*back)<hw+G.clear+1.5))continue; // W31 (RIDGE_GABLES.stackBehind): under a sharp ridge the stack stands clear over the apex
   // landing scorer (w19 oldtown2 p2, p3: BASE stacks and pots hidden behind new gables, wv-north-bridge-side x 195-202, panorama x 12-19,
   // y 381-388 and x 147-170, y 398-407, wv-balmoral-east-end x 113-117, y 585-590; lifting the stacks 0.6 m over the heads showed only a
   // sliver, and leaving out every gable in front of a stack left 1 of the Market Street block's 8): a gable standing in front of a stack
   // of its block as a frozen camera sees it (`eyes`, the views' frozen eyes; the stack farther than the gable and within its half-width
   // and `stack.half` m, a stack's half-length across its ridge, of the eye's line through it) carries a stack with its pots on its head,
   // as Old Town wall-head gables do (R-wv3-c2, -c3); the stack behind stays as on BASE
   const stack=plan.chimneys.some(c=>G.eyes.some(([ex,,ez])=>{const l=Math.hypot(x-ex,z-ez)||1,e:Pt=[(x-ex)/l,(z-ez)/l],dx=c.x-x,dz=c.z-z;return dx*e[0]+dz*e[1]>0&&Math.abs(dx*e[1]-dz*e[0])<hw+G.stack.half;}));
   out.push({...g,...stack?{stack:true}:{},...!steps&&F(8)<G.dutch?{dutch:true}:{}});}} // W27 (DUTCH_HEAD): a share of the plain heads shaped, a head stack standing on its shoulders
 return out;
}
/** W33 C5 (both city baselines, fe31e32c, C5: the ridge, panorama x 0-660, "few gable ends facing the camera and no rows of stacks",
 *  "stacks are plain blocks with no pots"). MEASURED (a software depth buffer of the fabric from the frozen eye): the boxes left between
 *  x 362 and 553 are flat-roofed (relation/1013995, way/69907227), which oldTownGablets skips, and way/616305960, no crest block. Each
 *  edge in `edges` (the index of its first corner in the mapped outline) takes a plain wall-head gable mid-edge, `hw` m half wide, under a
 *  party-wall stack `stack` (m) at the apex with `pots.n` separate pots. Block heights and eaves unchanged. A head and its stack are
 *  `lift` of the block's stone, whole (own capture f2: at 1 they sank into the blocks behind). ASSUMED sizes, real scale
 *  (a 5-7 m gable, the stack 1.6 m over its apex: the w19 tower lesson).
 *  W34 (w33 landing scorer: from above, "thin plates on flat roofs", wv-overview): over a flat roof a head has a slated pitched return up to
 *  `reach` m deep behind it, as far as its plan stands on the block, `slate` of the block's slates (pass 2: 1.2 read as loose squares, 84 luma
 *  on the flat roof's 97, wv-overview x 398-425, y 571-614, MEASURED). */
export const RIDGE_HEADS={edges:{'relation/1013995':[16,14,12,9,7,5,4,1],'way/69907227':[3,23],'way/616305960':[2]} as Readonly<Record<string,readonly number[]>>,hw:[2.6,3.6],pitch:[1.05,1.3],knee:[.5,1.3],depth:2.6,reach:9,slate:1.65,lift:1.2,stack:{along:.9,across:2.2,above:1.6,under:.9},pots:{n:2,can:.6,height:.9,tone:[.95,.66,.5]}} as const;
/** W34 pass 2 (landing scorer: a lit window cut to a white triangle by a tree, panorama night x 624-631, y 618-631): that one wall face (its
 *  index in the block's wall) shows only the stone between two windows, squeezed as FACE_COLS' narrowest, so it has none to light. */
export const BLIND_FACE={id:'way/320807231',face:23} as const;
/** A block's RIDGE_HEADS gables on its mapped outline (an edge index of `ring`), or none. */
export function ridgeHeads(id:string,plan:RoofPlan,ring:readonly Pt[],holes:readonly (readonly Pt[])[]=[]):Gablet[]{
 const H=RIDGE_HEADS,out:Gablet[]=[];let s=0;ring.forEach((a,i)=>{const b=ring[(i+1)%ring.length];s+=a[0]*b[1]-b[0]*a[1];});const sg=s>0?1:-1;
 for(const e of H.edges[id]??[]){const a=ring[e],b=ring[(e+1)%ring.length];if(!a||!b)continue;const len=Math.hypot(b[0]-a[0],b[1]-a[1]),d:Pt=[(b[0]-a[0])/len,(b[1]-a[1])/len],n:Pt=[sg*d[1],-sg*d[0]];
  const h=mixedHash(`${id}#head${e}`),f=(sh:number)=>((h>>>sh)%1000)/999,mix=(r:readonly [number,number]|readonly number[],t:number)=>r[0]+(r[1]-r[0])*t;
  const hw=Math.min(len/2-.4,mix(H.hw,f(2))),x=(a[0]+b[0])/2,z=(a[1]+b[1])/2,y=plan.at(x-n[0]*.05,z-n[1]*.05);let gable=hw*mix(H.pitch,f(9)),height=mix(H.knee,f(16)),depth=H.depth as number;
  if(plan.shape!=='flat'){const room=plan.top-.2-y;depth=0;gable=Math.min(gable,room-.4);height=Math.min(height,room-gable);}
  // W34: as deep a pitched return as stands on the block, up to H.reach
  else{const on=(k:number)=>[-hw,0,hw].every(q=>{const p:Pt=[x+d[0]*q-n[0]*k,z+d[1]*q-n[1]*k];return inside(p,ring)&&!holes.some(w=>inside(p,w));});while(depth<H.reach&&on(depth+.8))depth+=.5;}
  out.push({x,z,y,n,hw,height,gable,steps:0,depth});}
 return out;
}
/** W34 C5 (both city baselines, dc25aa63: the right group, panorama x 1030-1280, y 400-495, "one eaves line, one continuous roof"): the Leith
 *  Street block (way/762653926, one mapped outline over a row of buildings) is drawn as its lots, cut from the mapped outline at party
 *  walls (a point is an outline index, or [i, t], t along the edge from i; a lot's first two points are its street front). Each lot has its
 *  own ridge, `drop` m under the block's LiDAR height, its own `rise` from the eave over `inset` m of plan (a front pitch to a lead
 *  platform), and slate tone; `dormers` on its front pitch. A party wall shows as a stone skew `skew` m over the slates and a broad mutual
 *  stack across it with a row of pots (R-wv3-c2). The north lot (`rest`), out of every frozen view but wv-overview, keeps ROOF_STOREY's
 *  roof. The plan is MEASURED (OSM); cuts, drops and rises ASSUMED. */
type LotPoint=number|readonly [number,number];
export interface LeithLot {readonly ring:readonly LotPoint[];readonly drop:number;readonly rise:number;readonly slate:number;readonly dormers:number}
export const LEITH_LOTS={id:'way/762653926',inset:3.8,skew:{over:.45,half:.28,run:4.6},rest:[0,1,2,10,11,12,13,14,15,16,17,18,19,20,21,22] as readonly LotPoint[],lots:[
 {ring:[2,[2,.5],9,10],drop:1.8,rise:4.2,slate:.85,dormers:0},{ring:[[2,.5],3,8,9],drop:0,rise:4.8,slate:1.15,dormers:3},{ring:[3,4,[7,.45],8],drop:2.6,rise:3.9,slate:.9,dormers:0},
 {ring:[4,[4,.5],7,[7,.45]],drop:.4,rise:4.8,slate:1.2,dormers:3},{ring:[[4,.5],5,6,7],drop:3,rise:4,slate:.85,dormers:0}] as readonly LeithLot[]} as const;
const lotPoints=(ring:readonly Pt[],pts:readonly LotPoint[]):Pt[]=>pts.map(q=>{if(typeof q==='number')return ring[q];const a=ring[q[0]],b=ring[(q[0]+1)%ring.length];return [a[0]+(b[0]-a[0])*q[1],a[1]+(b[1]-a[1])*q[1]] as Pt;});
/** LEITH_LOTS: the block's plan pieces, each its ring and (but for the first, `rest`) its lot and number. */
export const leithLots=(b:{id:string;outer:readonly Pt[]}):{ring:Pt[];lot?:LeithLot;k:number}[]|undefined=>b.id!==LEITH_LOTS.id?undefined:[{ring:lotPoints(b.outer,LEITH_LOTS.rest),k:0},...LEITH_LOTS.lots.map((lot,k)=>({ring:lotPoints(b.outer,lot.ring),lot,k}))];
/** A lot's roof over its ring at a ridge height: the front pitch up from the street wall head, level behind. */
export function lotRoof(ring:readonly Pt[],lot:LeithLot,top:number):Pick<RoofPlan,'at'|'eave'|'creases'>&{out:Pt;t:Pt;len:number}{
 const [p,q]=ring,len=Math.hypot(q[0]-p[0],q[1]-p[1]),t:Pt=[(q[0]-p[0])/len,(q[1]-p[1])/len],c=centre([...ring]);let n:Pt=[-t[1],t[0]];if((c[0]-p[0])*n[0]+(c[1]-p[1])*n[1]<0)n=[-n[0],-n[1]];
 const o=n[0]*p[0]+n[1]*p[1],eave=top-lot.rise,I=LEITH_LOTS.inset;
 return {eave,at:(x,z)=>eave+lot.rise*Math.max(0,Math.min(1,(x*n[0]+z*n[1]-o)/I)),creases:[{n,o:o+I}],out:[-n[0],-n[1]],t,len};
}
/** A broad mutual stack, `size.across` m long in plan along `e`, under a cope, with a row of separate pots. ASSUMED sizes, R-wv3-c2. */
export const MUTUAL_STACK={along:1,across:3.4,above:1.8,cope:{out:.12,height:.25,tone:.8},pots:{n:4,can:.5,height:.95,tone:[.82,.66,.54]}} as const;
function mutualStack(b:Batch,x:number,z:number,e:Pt,foot:number,top:number,color:Rgb):void{
 const M=MUTUAL_STACK,u:Pt=[-e[1],e[0]],head=top+M.above,C=M.cope,Q=M.pots,k=(m:number):Rgb=>[color[0]*m,color[1]*m,color[2]*m];
 chimney(b,{x,z,y:top},u,foot,color,M);chimney(b,{x,z,y:head+C.height},u,head-.02,k(C.tone),{along:M.along+2*C.out,across:M.across+2*C.out,above:0});
 for(let i=0;i<Q.n;i++){const a=M.across*((i+.5)/Q.n-.5);chimney(b,{x:x+e[0]*a,z:z+e[1]*a,y:head+C.height},u,head+C.height-.03,[color[0]*Q.tone[0],color[1]*Q.tone[1],color[2]*Q.tone[2]],{along:Q.can,across:Q.can,above:Q.height});}
}
/** W34 C5 (both city baselines, dc25aa63: the mid blocks, panorama x 490-775, y 412-510, "flat-topped boxes"; R-wv3-c2: hipped slate over
 *  cornices, and the old General Post Office flat-topped behind its cornice with plant and stacks). MEASURED (Node ray march from the
 *  panorama's eye): way/84904098 and way/1321444013 take a hipped slate roof to a lead platform (`rise` m over `inset` m; `drop` the
 *  outline points left out, jogs under 2 m and cut corners, so the hips are clean), way/62065007 (`flat`) keeps its flat roof, `rise` m
 *  under its LiDAR height (the 90th percentile surface, its plant), behind a parapet. Each has a cornice; `stacks` [x, z, turn] and
 *  `plant` [x, z, turn, long, deep, height] stand on the roof, and set back on a flat one `attics`, hipped slate roofs (the same). ASSUMED.
 *  Pass 2 (landing scorer: way/62065007's cornice "greyer than the wall"): the ashlar map is greyer than the walls', so its cornice's `tone`
 *  is the wall over the cornice as MEASURED (own capture f2, linear, about .97,.87,.65 of it). W35: greyed with its walls (SAH.grey; both 27fa62cf baselines, "ochre slabs"). */
/** W36 C5 (both a0968d69 city baselines, C5 gap 2: the mid blocks, panorama x 490-775, y 410-510, "no cornice, balustrade or roof plant";
 *  R-wv3-c2: the classical blocks end in a pale moulded cornice under a balustrade before the slates). MEASURED on BASE's panorama: the
 *  W34 cornices (.9-1 m tall at 1.05-1.15 of the wall) read within 4 luma of the wall, so not at all. The three hipped blocks' cornice
 *  stands `under` + `over` m (about 7 px at their 185-215 m), `out` m proud, at `tone` of the wall; on it, on the wall line, a
 *  balustrade (MID_BALUSTRADE) `height` m: a pale plinth and rail (`plinth`, `rail` m, at the cornice's tone) over the balusters' shadowed
 *  void (`void` of the wall). Every edge, its outer and inner faces. ASSUMED sizes and tones. */
export const MID_CORNICE={out:.9,under:.8,over:.5,tone:[1.45,1.43,1.4]} as const;
export const MID_BALUSTRADE={height:1.05,plinth:.25,rail:.22,void:.5} as const;
export const MID_ROOFS:Readonly<Record<string,{rise:number;inset:number;drop:readonly number[];flat?:boolean;solid?:boolean;slate?:readonly [number,number];lead?:boolean;cornice?:{out:number;under:number;over:number;tone:readonly number[]};balustrade?:boolean;stacks:readonly (readonly [number,number,number])[];attics?:readonly (readonly number[])[];plant:readonly (readonly number[])[]}>>={
 'way/84904098':{slate:[1.75,2],lead:true,rise:4.2,inset:4.8,drop:[0,2,3,4,5],cornice:MID_CORNICE,balustrade:true,stacks:[[231,-188.5,1.28],[226.5,-176,1.28],[231.5,-160.5,1.28]],plant:[]},
 'way/1321444013':{slate:[2.1,2.8],lead:true,rise:3.4,inset:3,drop:[0,3,4,5,6,7,8,9,10,11,13,14,15,16,18,19],cornice:MID_CORNICE,balustrade:true,stacks:[[187,-174,1.27]],plant:[[176,-163,-.31,9,5,2.2]]},
 'way/62065007':{slate:[1.6,2.4],rise:3.4,inset:0,flat:true,drop:[],cornice:{out:.6,under:.6,over:1,tone:[.9,.87,.8]},stacks:[[191.5,-147,1.17]],attics:[[181,-131,-.41,36,14,3.6],[134,-120,-.29,44,30,3.6]],plant:[[134,-120,-.29,9,6,5.6]]},
 // W35 C5 (both 27fa62cf city baselines: panorama x 890-1080, y 385-460, "flat-topped boxes"): hipped, MEASURED ids (Node raycast). Register
 // House (relation/963741) is one hipped pile over its courts (`solid`: no holes drawn) under REGISTER_DOME, its street front on the recessed
 // line (own capture f1: across the pavilions' corners its eave stood over the eye in wv-balmoral-east-end)
 'relation/963741':{solid:true,slate:[1.6,2.2],rise:4,inset:5,drop:Array.from({length:36},(_,i)=>i).filter(i=>![0,8,11,16,19,27].includes(i)),cornice:MID_CORNICE,balustrade:true,stacks:[],plant:[]},
 'way/289077671':{slate:[1.35,1.7],rise:3.6,inset:4.5,drop:[2,4,5],stacks:[],plant:[]},
 'way/313578857':{slate:[1.6,2.2],rise:4,inset:4,drop:[0,1],stacks:[],plant:[]},
 'way/289203051':{slate:[1.6,2.2],rise:4,inset:4,drop:[1,2,6],stacks:[],plant:[]}};
/** W35 C5: Register House's rotunda dome (R-wv3-c2, at its right edge): 50 ft across inside and 80 ft high (SOURCED, HES), so `r` m outside
 *  over its walls; `drum` m of drum and the crown `top` m over the eave (ASSUMED, a little high so it reads). Lead `tone`. Its two south-front clock turrets stand
 *  at `turrets` [x, z], `th` m over the eave. Sides and turret sizes ASSUMED. */
export const REGISTER_DOME={id:'relation/963741',at:[68.5,-207.6] as Pt,r:7.8,n:12,drum:4.8,top:9.4,rings:[1,.87,.5,.02],tone:[.36,.42,.44],turrets:[[100,-197.5],[51.5,-182.6]] as readonly Pt[],side:3,th:5,cap:2.6} as const;
/** W35 C5: the lead-dressed hips and roof edge (`roll` m wide, ASSUMED broad enough for 3 px at 190 m) and rooflights (`w` by `h` of the
 *  slope, every `every` m) on a MID_ROOFS `lead` roof's slopes that look to the panorama's eye, `proud` m over the slates. ASSUMED. */
export const ROOF_LEAD={eye:[365,-301] as Pt,roll:.6,proud:.15,tone:[.5,.54,.58],light:{w:1.3,h:[.36,.68],every:6.5,tone:[.72,.86,1.02]}} as const;
function roofLead(b:Batch,ring:readonly Pt[],inner:readonly Pt[],eave:number,top:number):void{
 const L=ROOF_LEAD,r=cleanRing(ring),n=r.length,k=ringSide(r),tone=[...L.tone] as Rgb,uv:[number,number][]=[[0,0],[1,0],[1,1],[0,1]];
 const faces=r.map((a,i)=>{const c=r[(i+1)%n],l=Math.hypot(c[0]-a[0],c[1]-a[1])||1,o:Pt=[k*(c[1]-a[1])/l,-k*(c[0]-a[0])/l],m:Pt=[(a[0]+c[0])/2,(a[1]+c[1])/2];return {len:l,o,see:o[0]*(L.eye[0]-m[0])+o[1]*(L.eye[1]-m[1])>0};});
 faces.forEach((f,i)=>{const j=(i+1)%n;if(f.see){
   const P=(u:number,t:number):[number,number,number]=>{const p=(q:0|1)=>{const e=r[i][q]+(r[j][q]-r[i][q])*u,h=inner[i][q]+(inner[j][q]-inner[i][q])*u;return e+(h-e)*t;};return [p(0)+f.o[0]*L.proud*.6,eave+(top-eave)*t+L.proud*.8,p(1)+f.o[1]*L.proud*.6];};
   const run=Math.hypot(inner[i][0]-r[i][0],inner[i][1]-r[i][1],top-eave),e=1-L.roll/run;
   b.poly([P(0,e),P(1,e),P(1,1),P(0,1)],uv,{facing:[f.o[0],1,f.o[1]],color:tone});
   const c=Math.floor(f.len/L.light.every)-1;for(let q=0;q<c;q++){if(f.len<14)break;const s=f.len*(q+1)/(c+1),run2=Math.abs((inner[i][0]-r[i][0])*f.o[0]+(inner[i][1]-r[i][1])*f.o[1]),Q=(w:number,t:number):[number,number,number]=>[r[i][0]+(r[j][0]-r[i][0])*(s+w)/f.len+f.o[0]*(L.proud*.6-run2*t),eave+(top-eave)*t+L.proud*.8,r[i][1]+(r[j][1]-r[i][1])*(s+w)/f.len+f.o[1]*(L.proud*.6-run2*t)],w=L.light.w/2;
    b.poly([Q(-w,L.light.h[0]),Q(w,L.light.h[0]),Q(w,L.light.h[1]),Q(-w,L.light.h[1])],uv,{facing:[f.o[0],1,f.o[1]],color:[...L.light.tone] as Rgb});}}
  if(f.see||faces[(i+n-1)%n].see){const a=r[i],c=inner[i],l=Math.hypot(c[0]-a[0],c[1]-a[1])||1,w:Pt=[-(c[1]-a[1])/l*L.roll/2,(c[0]-a[0])/l*L.roll/2],y=L.proud;
   b.poly([[a[0]-w[0],eave+y,a[1]-w[1]],[a[0]+w[0],eave+y,a[1]+w[1]],[c[0]+w[0],top+y,c[1]+w[1]],[c[0]-w[0],top+y,c[1]-w[1]]],uv,{facing:[0,1,0],color:tone});}});
}
/** REGISTER_DOME's drum, dome and turrets over the eave. */
function registerDome(b:Batch,eave:number,color:Rgb):void{
 const D=REGISTER_DOME,lead=[...D.tone] as Rgb,at=(s:number,y:number,i:number):[number,number,number]=>{const a=i/D.n*2*Math.PI;return [D.at[0]+Math.cos(a)*D.r*s,y,D.at[1]+Math.sin(a)*D.r*s];},nm=(i:number,y:number):[number,number,number]=>{const a=i/D.n*2*Math.PI,l=Math.hypot(1,y);return [Math.cos(a)/l,y/l,Math.sin(a)/l];};
 const uv=(i:number,h:number):[number,number][]=>[[i*4.5,0],[i*4.5+4.5,0],[i*4.5+4.5,h],[i*4.5,h]],y0=eave+D.drum,h=D.top-D.drum,R=D.rings;
 for(let i=0;i<D.n;i++){b.poly([at(1,eave,i),at(1,eave,i+1),at(1,y0,i+1),at(1,y0,i)],uv(i,D.drum),{normals:[nm(i,0),nm(i+1,0),nm(i+1,0),nm(i,0)],color});
  for(let k=0;k<3;k++){const ya=y0+h*Math.sqrt(1-R[k]**2),yb=y0+h*Math.sqrt(1-R[k+1]**2),na=k*.8+.1,nb=(k+1)*.8+.1;b.poly([at(R[k],ya,i),at(R[k],ya,i+1),at(R[k+1],yb,i+1),at(R[k+1],yb,i)],uv(i,2),{normals:[nm(i,na),nm(i+1,na),nm(i+1,nb),nm(i,nb)],color:lead});}}
 const e=D.side/2;for(const [x,z] of D.turrets){const q:Pt[]=[[x-e,z-e],[x+e,z-e],[x+e,z+e],[x-e,z+e]];for(let i=0;i<4;i++){const a=q[i],c=q[(i+1)%4],f:[number,number,number]=[(a[0]+c[0])/2-x,.3,(a[1]+c[1])/2-z];
  b.poly([[a[0],eave,a[1]],[c[0],eave,c[1]],[c[0],eave+D.th,c[1]],[a[0],eave+D.th,a[1]]],[[0,0],[D.side,0],[D.side,D.th],[0,D.th]],{facing:[f[0],0,f[2]],color});
  b.poly([[a[0],eave+D.th,a[1]],[c[0],eave+D.th,c[1]],[x,eave+D.th+D.cap,z]],[[0,0],[1,0],[.5,1]],{facing:f,color:lead});}}
}
/** W35 C4 (both 27fa62cf city baselines: St Andrew's House, d2 x 365-495, y 328-378, "low, pale, plain blocks"; R-wv3-d2: a dark stepped mass).
 *  MEASURED, luma over the Governor's House tower's: the photo's attic stage .67 and lit front 1.23, BASE 2.2 and 1.9. Its parts' stone takes
 *  `tone` (the wings' attic stages `attic`), greyed to `sat`; the Royal High School behind (d2 x 444-492) the same. The wings' attic stages,
 *  OSM 17 m (3 m a level), stand `height` m with windows (R-wv3-d2: their tops 50 of 1280 px under the round tower's, BASE 66, MEASURED;
 *  neither stage is in the panorama). Register House, Waverley Gate and the old GPO's honey stone greyed (`grey`, and by `cool`, as the stone map is cream). ASSUMED tones. */
export const SAH={from:938128677,to:938128693,school:'way/40009469',attics:['way/938128682','way/938128683'],height:21,tone:.6,attic:.5,sat:.5,cool:[.96,1,1.14],roof:[1.1,1.3,1.22],grey:{'way/62065007':.45,'relation/963741':.5} as Readonly<Record<string,number>>} as const;
export const sahPart=(id:string):boolean=>{const n=Number(id.slice(4));return id.startsWith('way/')&&n>=SAH.from&&n<=SAH.to;};
const sahAttic=(id:string):boolean=>(SAH.attics as readonly string[]).includes(id);
const PLANT_TONE:Rgb=[.5,.53,.58];
/** MID_ROOFS: a cornice (over a flat roof, a parapet with its inner face) round `ring` at `eave`, mitred, on every edge of it: its face, its top and its soffit (own capture f1: without one the sky showed under it, wv-balmoral-east-end). */
function cornice(batch:Batch,ring:readonly Pt[],eave:number,color:Rgb,C:{out:number;under:number;over:number;tone:readonly number[];top?:number},inner:boolean,keep?:(a:Pt,b:Pt,out:Pt)=>boolean):void{
 const r=cleanRing(ring),o=ringInset(r,-C.out);if(!o)return;const y0=eave-C.under,y1=eave+C.over,col:Rgb=[color[0]*C.tone[0],color[1]*C.tone[1],color[2]*C.tone[2]],s=ringSide(r);
 const n=r.length,nm=(i:number):Pt=>{const a=r[i],b=r[(i+1)%n],l=Math.hypot(b[0]-a[0],b[1]-a[1])||1;return [s*(b[1]-a[1])/l,-s*(b[0]-a[0])/l];},on=r.map((a,i)=>!keep||keep(a,r[(i+1)%n],nm(i))); // W51 (waverley-standrew-w51.ts): an edge `keep` refuses has no cornice, and its neighbours' ends stop square at the wall end
 for(let i=0;i<r.length;i++){if(!on[i])continue;const j=(i+1)%r.length,a=r[i],b=r[j],e=nm(i),c:Pt=on[j]?o[j]:[b[0]+e[0]*C.out,b[1]+e[1]*C.out],d:Pt=on[(i+n-1)%n]?o[i]:[a[0]+e[0]*C.out,a[1]+e[1]*C.out],l=Math.hypot(b[0]-a[0],b[1]-a[1])||1,f:[number,number,number]=[s*(b[1]-a[1])/l,0,-s*(b[0]-a[0])/l],uv=(h:number):[number,number][]=>[[0,0],[l,0],[l,h],[0,h]];
  batch.poly([[d[0],y0,d[1]],[c[0],y0,c[1]],[c[0],y1,c[1]],[d[0],y1,d[1]]],uv(y1-y0),{facing:f,color:col});
  batch.poly([[d[0],y1,d[1]],[c[0],y1,c[1]],[b[0],y1,b[1]],[a[0],y1,a[1]]],uv(C.out),{facing:[0,1,0],color:C.top===undefined?col:[col[0]*C.top,col[1]*C.top,col[2]*C.top]});
  batch.poly([[d[0],y0,d[1]],[c[0],y0,c[1]],[b[0],y0,b[1]],[a[0],y0,a[1]]],uv(C.out),{facing:[0,-1,0],color:[col[0]*.6,col[1]*.6,col[2]*.6]});
  if(inner)batch.poly([[a[0],eave,a[1]],[b[0],eave,b[1]],[b[0],y1,b[1]],[a[0],y1,a[1]]],uv(C.over),{facing:[-f[0],0,-f[2]],color:[color[0]*.8,color[1]*.8,color[2]*.8]});}
}
/** MID_BALUSTRADE round `ring` from `y`: per edge its outer face in three bands (plinth, void, rail) and its inner face. */
function balustrade(batch:Batch,ring:readonly Pt[],y:number,color:Rgb,tone:readonly number[]):void{
 const B=MID_BALUSTRADE,r=cleanRing(ring),s=ringSide(r),pale:Rgb=[color[0]*tone[0],color[1]*tone[1],color[2]*tone[2]],dark:Rgb=[color[0]*B.void,color[1]*B.void,color[2]*B.void];
 const ys=[y,y+B.plinth,y+B.height-B.rail,y+B.height];
 for(let i=0;i<r.length;i++){const a=r[i],c=r[(i+1)%r.length],l=Math.hypot(c[0]-a[0],c[1]-a[1])||1,f:[number,number,number]=[s*(c[1]-a[1])/l,0,-s*(c[0]-a[0])/l];
  for(let k=0;k<3;k++)batch.poly([[a[0],ys[k],a[1]],[c[0],ys[k],c[1]],[c[0],ys[k+1],c[1]],[a[0],ys[k+1],a[1]]],[[0,0],[l,0],[l,ys[k+1]-ys[k]],[0,ys[k+1]-ys[k]]],{facing:f,color:k===1?dark:pale});
  batch.poly([[c[0],ys[0],c[1]],[a[0],ys[0],a[1]],[a[0],ys[3],a[1]],[c[0],ys[3],c[1]]],[[0,0],[l,0],[l,B.height],[0,B.height]],{facing:[-f[0],0,-f[2]],color:[color[0]*.8,color[1]*.8,color[2]*.8]});}
}
/** W34 C5 (both city baselines, dc25aa63: the panorama's "near gable", x 640-745, y 525-690, blank): it was way/320807241, a mapped shed of
 *  28 m2 standing the ASSUMED 12 m fallback, and the outhouses beside it the same (footprints under LIDAR_MIN_AREA take no LiDAR height);
 *  R-wv3-c2 shows a one-storey outhouse there. One storey, ASSUMED. */
export const OUTHOUSES={ids:['way/320807241','way/320807240','way/320807238'],height:3.6} as const;
export function oldTownBand(id:string,band:readonly [number,number,number],old:boolean):readonly [number,number,number]{
 const cleaned=CITY_BANDS.tones.find(t=>t.name==='cleaned')!.rgb,greyBrown=CITY_BANDS.tones.find(t=>t.name==='grey-brown')!.rgb;
 return old&&band===cleaned&&((mixedHash(`${id}#soot`)>>>3)%1000)/1000>=OLD_TOWN_SOOT.keep?greyBrown:band;
}
/** W12 C5 (both scorers, 90b121cd: the Old Town roofscape, panorama x 0-650, y 370-470, wants dense stacks with pots, R-wv3-c2): an Old
 *  Town block's stacks are left out on `skip` of them (STACKS.skip elsewhere) and carry pots on `pots` (STACKS.pots). ASSUMED. */
export const OLD_TOWN_STACKS={skip:.12,pots:.75} as const;
/** W26 C5 (city scorer s1, f3184577, C5 gap 1: the far ridge "a uniform skyline comb", panorama x 0-640, y 330-400; MEASURED (Node raycast
 *  from the panorama eye) the comb at x 88-150 is way/70881208's and way/70881211's crest stacks, ~500 m off, near-equal pale columns;
 *  R-wv3-c2: stacks of mixed heights and widths at uneven spacing): an Old Town stack stands `tiers` of its block's height (a stub, a
 *  common stack, a tall one; `wobble` either way), `across` of its block's length, an inner stack (not a ridge end) moves up to `shift` of
 *  the block's spacing either way along the ridge, and its stone is `tone` either way of the block's. The roofs and walls are unchanged
 *  (no crest height tiers). ASSUMED. */
/** W26 pass 2 (landing scorer, waverley-w26-fabric-p1-cmp-score.md, C5 gap 2: the far stacks are plain boxes, R-wv3-c2's carry rows of
 *  pots): the stacks of the crest blocks in `ids` (MEASURED, Node raycast: the panorama's far-ridge comb at x 88-150 and its neighbours on
 *  the skyline) carry, in place of the one pot slab, a row of up to `max` separate cans `can` m square, `gap` m apart at least, `height` m
 *  tall (`vary` either way, by a hash of the can), in `tone` of the stone (sooty fireclay, NEAR_POTS'). Real scale: about 1 px each at the
 *  panorama's 500 m. Only these blocks, inside the triangle allocation. ASSUMED sizes. */
export const POT_ROWS={ids:['way/70881208','way/70881211'],can:.36,gap:.26,height:.8,vary:.2,max:4,tone:[.6,.48,.42]} as const;
export const STACK_RHYTHM={tiers:[.42,.8,1.3],wobble:.12,across:[.45,1.6],shift:.33,tone:.1} as const;
/** An Old Town stack's STACK_RHYTHM, by a hash of its block and its place: its height and width over its block's, its shift along the
 *  ridge in the block's spacings, its stone's tone. */
export function stackRhythm(id:string,k:number):{above:number;across:number;shift:number;tone:number}{
 const R=STACK_RHYTHM,h=mixedHash(`${id}#${k}#rhythm`),g=(sh:number)=>((h>>>sh)%1000)/1000;
 return {above:R.tiers[Math.min(R.tiers.length-1,Math.floor(g(2)*R.tiers.length))]*(1-R.wobble+2*R.wobble*g(12)),across:R.across[0]+(R.across[1]-R.across[0])*g(7),shift:(g(20)-.5)*2*R.shift,tone:1+(g(16)-.5)*2*R.tone};
}
/** W12 C5 (both scorers: the panorama's central mass, x 650-770, y 415-470, mean 52, mostly flat roofs in slate-dark; R-wv3-c2 and -c3
 *  show the flat roofs of the offices and deep blocks pale grey, felt, asphalt and lead, lighter than the slates): a flat roof on
 *  Waverley's fabric (not the Castle's) takes `tone` times its slates. ASSUMED. */
export const FLAT_ROOF={tone:1.7} as const;
/** W27 C5 (both city scorers, 1abe832f, C5 gap 4 and the w26 fabric p3 scorer: "roofs one even dark slate"; wv-overview: the sooted
 *  walls merge with the slates; R-wv3-c2, -c3: lead flats and paler slates among the dark): an Old Town block's slates (not the Castle's)
 *  are paler on some blocks, by a hash of the block (`kinds`: a share and a tone, the rest 1), and a platform roof's level top (a face
 *  whose normal rises past `level`) is lead, `lead` times its slates, per face, so a slope keeps its slate. ASSUMED shares and tones. */
export const OLD_TOWN_ROOF_TONES={kinds:[{share:.12,tone:1.2},{share:.25,tone:1.1}],lead:[1.25,1.25,1.23],neutral:[1.04,1,.94],level:.995} as const; // pass 3 (landing scorer, w27 p1: a pale bluish roof, wv-overview x 305-330, y 510-560, (82,89,95) by (52,55,56)): paler kinds 1.45, 1.2 to 1.2, 1.1, pulled toward the neighbours' neutral grey (`neutral`, the slate's own blue left over); lead [1.5,1.55,1.62] to a neutral 1.25 (own capture f4: at 1.3 and 1.35 the roof still read (82,89,95))
export const oldTownRoofTone=(id:string):number=>{const r=((mixedHash(`${id}#roofkind`)>>>9)%1000)/1000;let acc=0;for(const k of OLD_TOWN_ROOF_TONES.kinds){acc+=k.share;if(r<acc)return k.tone;}return 1;};
/** W12 C5 (both scorers: uniform window grids, panorama x 1030-1280, y 380-480, every bay the same; R-wv3-c3: a frontage is a row of
 *  buildings, each its own bays and storeys): a windowed block's wall edge of `min` m or more is cut into lots `width` m wide (the last
 *  takes the rest), and every wall face, lot or edge, takes its own FACADE_RHYTHM (bay, storey and shift) by a hash of the block and the
 *  face. ASSUMED widths (a tenement or terrace house's frontage). */
export const FACADE_LOTS={min:20,width:[8,15]} as const;
/** A ring with each edge of FACADE_LOTS.min m or more cut into lots (collinear points added; the outline is unchanged). */
export function lotRing(ring:readonly Pt[],id:string):Pt[]{
 const out:Pt[]=[],L=FACADE_LOTS;
 ring.forEach((a,i)=>{out.push(a);const b=ring[(i+1)%ring.length],len=Math.hypot(b[0]-a[0],b[1]-a[1]);if(len<L.min)return;
  let at=0;for(let k=0;;k++){const h=mixedHash(`${id}#lot${i}.${k}`),w=L.width[0]+(L.width[1]-L.width[0])*(h%1000)/1000;if(len-(at+w)<L.width[0])break;at+=w;out.push([a[0]+(b[0]-a[0])*at/len,a[1]+(b[1]-a[1])*at/len]);}});
 return out;
}
/** W12 C3 (both scorers, 90b121cd: grey upright stubs in wv-castle-from-princes-st, x 570-585 and 967-990, y 592-640): they were an Old
 *  Town tenement stack on the Ross Bandstand's low blocks in West Princes Street Gardens (way/62066720, -284695003, -284695004, south of
 *  OLD_TOWN_Z, so drawn with Old Town stacks), and a 12 m slate-roofed post for the ruined Wellhouse Tower (way/1025631685, 10 m2, no OSM
 *  height). A block in the gardens (inWestGardens) no taller than `height` m is a park pavilion: no Old Town roof, no stacks, no crow
 *  steps. A mapped ruin with no OSM height stands `height` m (ASSUMED: the tower's remaining stump) with no slate roof: its top is stone,
 *  its rubble `tone` of the ashlar. ASSUMED. */
export const GARDEN_PAVILION={height:8} as const,RUIN={height:6,tone:[.62,.54,.44]} as const;
export const gardenPavilion=(b:{outer:readonly Pt[]},height:number):boolean=>height<=GARDEN_PAVILION.height&&inWestGardens(...centre([...b.outer]));
export const roofless=(b:{tags:Record<string,string|undefined>}):boolean=>b.tags.building==='ruins';
/** W14 C5 (both city scorers, 7f37b527: windowless flat-topped boxes in the panorama's foreground, x 40-128, y 480-540, and a plain
 *  slab with a chimney at x 420-450, y 435-495): they stood in the Old Calton Burial Ground under the 12 m ASSUMED fallback with a
 *  gabled slate roof and stacks. `hume` is OSM way/235396951, "Mausoleum of David Hume" (historic=tomb, tomb=mausoleum; SOURCED: OSM,
 *  Robert Adam's round drum of 1777); the two others (way/322216473, way/322216474, unnamed building=yes in the burial ground) are taken
 *  for its vaults. A tomb stands `height` m (Hume's) or `vault` m (ASSUMED) under a flat stone top, no slates and no stacks, and carries an
 *  entablature: a frieze band `frieze` m deep standing `friezeOut` m proud in `friezeTone` of the stone, under a cornice `cornice` m deep
 *  standing `corniceOut` m proud. ASSUMED sizes. */
export const CALTON_TOMBS={hume:'way/235396951',ids:['way/235396951','way/322216473','way/322216474'],height:8,vault:5,frieze:.9,friezeOut:.08,friezeTone:.72,cornice:.45,corniceOut:.32} as const;
/** W14 pass 2: the burial ground's walls and stones, over the ashlar (ASSUMED: a weathered grey-buff, a little under the city's stone). */
export const BURIAL_STONE:Rgb=[.86,.84,.8];
export const caltonTomb=(b:{id:string}):boolean=>(CALTON_TOMBS.ids as readonly string[]).includes(b.id);
/** Waverley's height rule: cityHeight, but an unmeasured ruin (roofless, basis ASSUMED) at RUIN.height, and a Calton tomb (CALTON_TOMBS) at its own. */
export function waverleyHeight(b:Parameters<typeof cityHeight>[0]):ReturnType<typeof cityHeight>{
 if(caltonTomb(b))return {height:b.id===CALTON_TOMBS.hume?CALTON_TOMBS.height:CALTON_TOMBS.vault,basis:'ASSUMED'};
 const h=cityHeight(b);if((OUTHOUSES.ids as readonly string[]).includes(b.id)&&h.basis==='ASSUMED')return {height:OUTHOUSES.height,basis:'ASSUMED'}; // W34
 return roofless(b as {tags:Record<string,string|undefined>})&&h.basis==='ASSUMED'?{height:RUIN.height,basis:'ASSUMED'}:h;
}
/** W14 C5 (scorer s2, 7f37b527: a blank prism behind the obelisk, panorama x 272-300, y 405-470): way/293750129, 30 m2 of building=yes
 *  standing 43 m (LiDAR) beside way/294344731 (42 m, LiDAR) on Market Street, wore plain ashlar as every block under PLAIN_AREA does. A
 *  small block with a measured (LiDAR or OSM) height of `minHeight` m or more, of a plain kind of building (`kinds`), grounded, not a part
 *  and with no mapped roof shape, is a narrow tenement or stair tower in a row, not a kiosk: it takes the windowed fabric. ASSUMED. */
/** Own capture (p1): the hash gave way/293750129 soot on soot, a near-black tower standing out of its paler row in wv-north-bridge-west
 *  and the panorama; a sliver takes one middling stone-and-band product, `stone` (buff sandstone, as built), so it reads with its row. ASSUMED. */
export const SLIVER={minHeight:9,kinds:['yes','apartments','residential','university'],stone:[1.21,1.1,.89]} as const;
/** W18 C5 (city scorer 2, 7a84404b, C5 gap 2: "blank grey boxes with no windows", panorama x 630-665, y 380-420): MEASURED (Node raycast
 *  from the panorama eye) the two plain towers there are OSM building:parts way/827355657 and -658 (19 and 20 m2, height 25 m, OSM, no roof
 *  shape, grounded, no parent building mapped), on the Lawnmarket's north side: narrow tenement towers, not monuments. These `parts` are
 *  slivers too (the rule by kind leaves out every building:part, as the Tron Kirk's steeple parts must stay plain). ASSUMED. */
export const SLIVER_PARTS=['way/827355657','way/827355658'] as const;
export function sliverBlock(b:{outer:readonly Pt[];minHeight:number;tags:Record<string,string|undefined>},h:{height:number;basis:string}):boolean{
 if('id' in b&&(SLIVER_PARTS as readonly unknown[]).includes(b.id))return true; // W18 (SLIVER_PARTS)
 return areaOfRing(b.outer)<PLAIN_AREA&&h.basis!=='ASSUMED'&&h.height>=SLIVER.minHeight&&b.minHeight===0&&!b.tags['building:part']&&!b.tags['roof:shape']&&(SLIVER.kinds as readonly string[]).includes(b.tags.building??'');
}
/** Whether a block wears plain ashlar (no windows): elevated, small (unless a sliver, SLIVER) or a PLAIN_KINDS kind. */
export function plainBlock(b:{outer:readonly Pt[];minHeight:number;tags:Record<string,string|undefined>},h?:{height:number;basis:string}):boolean{
 return b.minHeight>0||(areaOfRing(b.outer)<PLAIN_AREA&&!(h&&sliverBlock(b,h)))||PLAIN_KINDS.has(b.tags.building??b.tags['building:part']??'');
}
/** W14 C5 (both city scorers, 7f37b527: grey flat roofs, panorama x 380-650, y 380-420; R-wv3-c3: a flat-roofed block's walls stand up
 *  past the roof as a parapet): a flat roof on Waverley's fabric (not the Castle's, a tomb's or a ruin's) is hidden behind a stone parapet
 *  `height` m tall round its outline, its outer face continuing the walls and its inner face looking onto the roof, on the Old Town's
 *  blocks (OLD_TOWN_Z: the named roofs are there; the whole city's flat roofs would cost about 13,500 triangles) of `minArea` m2 or more.
 *  An edge shut in by a taller neighbour (PARTY_WALL) has none. ASSUMED height. */
export const PARAPET={height:1.1,minArea:100} as const;
/** W13 budget: the ground a drawn block shuts in. A grounded (no min_height), roofed (not a ruin) block's walls stand from BLOCK_SEAL.sink
 *  under its lowest ground (buildWaverleyCity's 0.15 m sink) to its eave and its roof closes it, so the drape inside it, below `share`
 *  of its height over that foot, is never seen. A block whose ground along its outline (every `step` m) falls more than `dip` m below that
 *  foot's ground is left out: the drape stands at least DRAPE_SEAT.clear (0.1 m) over the ground there, so no lower than the walls' foot at
 *  0.25 m under the block's lowest ground, and its wall could stand clear of the drape past that. ASSUMED share and step. */
export const BLOCK_SEAL={share:.5,step:1,dip:-.25} as const;
export function blockCovers(city:Pick<WaverleyData,'buildings'>,ground:Pick<Terrain,'rangeUnder'|'heightAt'>,drawn:readonly string[]):GroundCover[]{
 const ids=new Set(drawn),out:GroundCover[]=[];
 for(const b of city.buildings){
  if(!ids.has(b.id)||b.minHeight>0||roofless(b))continue;
  const base=ground.rangeUnder(b.outer,4).min,top=base+waverleyHeight(b).height*BLOCK_SEAL.share,rings=[b.outer,...b.holes];
  if(rings.some(r=>r.some((a,i)=>{const c=r[(i+1)%r.length],n=Math.max(1,Math.ceil(Math.hypot(c[0]-a[0],c[1]-a[1])/BLOCK_SEAL.step));
   for(let k=0;k<n;k++)if(ground.heightAt(a[0]+(c[0]-a[0])*k/n,a[1]+(c[1]-a[1])*k/n)<base+BLOCK_SEAL.dip)return true;return false;})))continue;
  const pts=rings.flat(),faces=THREE.ShapeUtils.triangulateShape(b.outer.map(p=>new THREE.Vector2(...p)),b.holes.map(h=>h.map(p=>new THREE.Vector2(...p))));
  for(const f of faces)out.push({t:[pts[f[0]],pts[f[1]],pts[f[2]]],clear:(_x,_z,y)=>y<top});
 }
 return out;
}
/** W8 C5 (absolute scorer: every facade has one window rhythm, the 3.0 x 3.6 m bay of the city stone's map; R-wv3-c2 and -c3: narrow
 *  tall-windowed tenements of low storeys on the Old Town ridge, broad Georgian bays and tall principal floors in the New Town): each
 *  windowed block scales its walls' map by its own bay `bay` m (the map's 3.0 m bay over it) and storey `storey` m, by a hash of its id,
 *  the Old Town's from `old`, the New Town's from `new`, its grid shifted a share of a bay along the wall so neighbours' windows do not
 *  line up. The night's lit windows follow the same map, so they keep to the day's. ASSUMED ranges. */
/** W14 C5 (both city scorers, 7f37b527: the window grids still uniform, panorama x 380-650, y 380-470 and x 1030-1280, y 390-480): the
 *  ranges widened (Old Town bay 2.3-3.1 to 2.0-3.4 m, storey 2.9-3.4 to 2.8-3.5 m; New Town bay 2.8-3.9 to 2.6-4.4 m, storey 3.4-4.3 to
 *  3.5-4.5 m), so neighbouring frontages differ by up to a half in bay and a quarter in storey and read apart at the panorama's distance. ASSUMED. */
export const FACADE_RHYTHM={map:[3,3.6],old:{bay:[2,3.4],storey:[2.8,3.5]},new:{bay:[2.6,4.4],storey:[3.5,4.5]}} as const;
export function facadeRhythm(id:string,oldTown:boolean):{u:number;v:number;shift:number}{
 const h=mixedHash(`${id}#rhythm`),f=(sh:number)=>((h>>>sh)%1000)/1000,R=oldTown?FACADE_RHYTHM.old:FACADE_RHYTHM.new,w=RIDGE_W32.rhythm[id.split('#')[0]],j=(sh:number)=>1+(f(sh)-.5)*2*RIDGE_W32.jitter; // W32 C5 (RIDGE_W32.rhythm)
 const bay=w?w[0]*j(0):R.bay[0]+(R.bay[1]-R.bay[0])*f(0),storey=w?w[1]*j(10):R.storey[0]+(R.storey[1]-R.storey[0])*f(10);
 const lot=rightLot(id);if(lot)return {u:FACADE_RHYTHM.map[0]/lot.bay,v:FACADE_RHYTHM.map[1]/lot.storey,shift:f(20)*FACADE_RHYTHM.map[0]}; // W33 C5 (RIGHT_W33)
 return {u:FACADE_RHYTHM.map[0]/bay,v:FACADE_RHYTHM.map[1]/storey,shift:f(20)*FACADE_RHYTHM.map[0]};
}
/** W20 C5 (both city scorers, 318381d5, C5 gap 1: "one repeated grid on every block", panorama x 900-1280, y 390-500 and the left half;
 *  R-wv3-c2: lot by lot the windows differ in size, small Old Town sashes beside tall Georgian ones): each windowed face (the
 *  FACADE_RHYTHM key: a lot or an edge) takes its own window size. Its window and surround (`block`, shares of the map's bay and
 *  storey: the glass FACADE_GLASS.stone with citySash's surround, 11 px each side, the cill 13 px under, the hood 19 px over, of the
 *  stone map's 300 x 360 px) are drawn `width` times as wide about the bay's centre and `height` times as tall from the cill up, the
 *  stone between stretched or squeezed to fill the bay, and its glass `glass` times as light (own capture p1: at the panorama's 3-6 px
 *  windows a size change alone barely read; a lot's panes darker or catching more sky tell the lots apart) (a continuous remap of the map's UV in the walls' program, so the bay's edges and
 *  the mip level stay; the night's lit panes read the same UV, so they follow). The Old Town's from `old`, the New Town's from `new`, by
 *  a hash of the face's key; a face narrower than FACE_COLS.narrow of a bay (one narrowed window, or a pier) is never widened, so its
 *  window keeps its stone at the corners. Own capture p2: a long face (way/762653926's 33 m frontage, panorama x 1100-1280)
 *  still read as one grid, so the program cuts each face into lots of `lot.bays` bays (3-5, by the face's tone) and each lot shrinks its
 *  windows to `lot.width` and `lot.height` (never wider: a narrow face stays inside its stone; a (1, 1, 1) face is left as the map) and tones its glass by `lot.glass`, by a
 *  hash of the lot. Pass 2 (landing scorer, w20 fabric p1: on near walls the remap stretched the stone courses into panel bands with
 *  lot seams, wv-calton-hill-from-north-bridge x 0-400, y 0-640, wv-north-bridge-west x 0-350, y 390-660): all of it fades in from
 *  `near.from` to `near.to` m from the eye, so a near wall keeps the map as on BASE and only the panorama's mid and far blocks (190 m
 *  and more) vary. A modern block, the Castle's and the Calton turret keep the map's (1, 1). ASSUMED ranges. */
/** W22/W23 C5: the far-face window variation (blind bays, tall first floors, paired windows, smaller far panes; wave 22 passes 1-4)
 *  is withdrawn (wave 23 brief; waverley-w22-fabric-p3-cmp-s2-score.md HOLD: the pale tall block right of the Scott Monument, panorama
 *  x 276-297, y 400-465, kept fewer, fainter windows and half BASE's lit panes): every face renders as on BASE, day and night.
 *  A ribbon-glazed office's face (MODERN_GLASS, its width
 *  past FACADE_WINDOWS.new's) takes none of the lot's changes but its glass tone (own capture p1: the lots broke d2's ribbons into blind
 *  and paired windows), so its bands run unbroken. */
export const FACADE_WINDOWS={old:{width:[.6,1.15],height:[.66,1]},new:{width:[.72,1.45],height:[.7,1]},glass:[.7,1.35],lot:{bays:[3,5],width:[.8],height:[.84],glass:[.85,1.15]},near:{from:110,to:170},
 
 block:(()=>{const g=FACADE_GLASS.stone,[w,h]=CITY_TEXTURES.stone.px;return {x:[g[0]-11/w,g[1]+11/w],y:[g[2]-13/h,g[3]+19/h]};})()} as const;
export function facadeWindows(key:string,oldTown:boolean):[number,number,number]{
 const h=mixedHash(`${key}#windows`),f=(sh:number)=>((h>>>sh)%1000)/1000,R=oldTown?FACADE_WINDOWS.old:FACADE_WINDOWS.new;
 const lot=rightLot(key);if(lot)return [lot.win[0],lot.win[1],lot.win[2]]; // W33 C5 (RIGHT_W33)
 const G=FACADE_WINDOWS.glass;return [R.width[0]+(R.width[1]-R.width[0])*f(3),R.height[0]+(R.height[1]-R.height[0])*f(14),G[0]+(G[1]-G[0])*((mixedHash(`${key}#glass`)>>>5)%1000)/1000];
}
/** The walls' map UV remapped bay by bay (FACADE_WINDOWS): `vFabricLot` the face's (width, height, glass). Piecewise linear in each axis, so
 *  the bay's edges (0 and 1) stay where they are and the remap is continuous across them. Then `vMapUv` names the remapped UV for every
 *  chunk after it (the map, the glass's day variation and the night's lit panes). */
export const FACADE_WINDOWS_GLSL=(()=>{const B=FACADE_WINDOWS.block,L=FACADE_WINDOWS.lot,N=FACADE_WINDOWS.near,v=(a:number,b:number)=>`vec2( ${a.toFixed(4)}, ${b.toFixed(4)} )`;
 return `
#ifdef FABRIC_LOT
 vec2 fabCell = floor( vMapUv );
 vec2 fabF = vMapUv - fabCell;
 float fabGate = smoothstep( ${N.from.toFixed(1)}, ${N.to.toFixed(1)}, length( vViewPosition ) );
 vec2 fabA = ${v(B.x[0],B.y[0])};
 vec2 fabB = ${v(B.x[1],B.y[1])};
 float fabLot = floor( fabCell.x / ( ${L.bays[0].toFixed(1)} + floor( ${(L.bays[1]-L.bays[0]+1).toFixed(1)} * fract( vFabricLot.z * 13.1 ) ) ) );
 float fabH = fract( sin( fabLot * 12.9898 + vFabricLot.z * 78.233 ) * 43758.5453 );
 float fabOn = step( 0.001, dot( abs( vFabricLot - 1.0 ), vec3( 1.0 ) ) );
 float fabRib = step( ${(FACADE_WINDOWS.new.width[1]+.05).toFixed(3)}, vFabricLot.x );
 vec3 fabS = mix( vec3( 1.0 ), vFabricLot * mix( vec3( 1.0 ), vec3( mix( mix( ${L.width[0].toFixed(3)}, 1.0, fabH ), 1.0, fabRib ), mix( mix( ${L.height[0].toFixed(3)}, 1.0, fract( fabH * 7.13 ) ), 1.0, fabRib ), mix( ${L.glass[0].toFixed(3)}, ${L.glass[1].toFixed(3)}, fract( fabH * 3.71 ) ) ), fabOn ), fabGate );
 vec2 fabC = vec2( 0.5 - ( 0.5 - fabA.x ) * fabS.x, fabA.y );
 vec2 fabD = vec2( 0.5 + ( fabB.x - 0.5 ) * fabS.x, fabA.y + ( fabB.y - fabA.y ) * fabS.y );
 vec2 fabLo = fabF * fabA / fabC;
 vec2 fabMid = fabA + ( fabF - fabC ) * ( fabB - fabA ) / ( fabD - fabC );
 vec2 fabHi = fabB + ( fabF - fabD ) * ( 1.0 - fabB ) / ( 1.0 - fabD );
 vec2 fabUv = fabCell + mix( mix( fabLo, fabMid, step( fabC, fabF ) ), fabHi, step( fabD, fabF ) );
#undef vMapUv
#define vMapUv fabUv
#endif
`;})();
/** After the map is read, the glass (FACADE_GLASS.stone, in the remapped bay) takes the face's `glass` tone: a pixel spanning a
 *  quarter of a bay or more takes the glass's share of it (`share`, the glass's area in the bay), so a far wall does not speckle. */
export const FACADE_GLASS_TONE_GLSL=(()=>{const g=FACADE_GLASS.stone,share=(g[1]-g[0])*(g[3]-g[2]);return `
#ifdef FABRIC_LOT
 { vec2 fabG = fract( vMapUv );
  vec2 fabW = fwidth( vMapUv );
  float fabIn = step( ${g[0].toFixed(4)}, fabG.x ) * step( fabG.x, ${g[1].toFixed(4)} ) * step( ${g[2].toFixed(4)}, fabG.y ) * step( fabG.y, ${g[3].toFixed(4)} );
  diffuseColor.rgb *= mix( 1.0, fabS.z, mix( fabIn, ${share.toFixed(4)}, smoothstep( 0.12, 0.3, max( fabW.x, fabW.y ) ) ) ); }
#endif
`;})();
/** W26 C5 (both city scorers, f3184577, C5: "one punched window grid on every block", panorama x 1030-1280, y 400-500, the near block in
 *  wv-north-bridge-west x 0-510; "clean, even sandstone with no soot or weathering variation"; R-wv3-c2: varied sash proportions and pane
 *  rhythms, soot-dark heads under the cornices, streaked stone): each windowed Old or New Town face (not modern, not the Castle's, not
 *  the Calton turret) carries `fabricAge` (its top in map storeys, its soot `amount` and a face id), and the walls' program, after the
 *  map is read:
 *  - glazes each face's sashes in its own pattern near the eye (`panes`: columns by rows a sash, the map's 2 x 3 among them), where a
 *    pixel spans under `near` of a bay; past that the map's own panes stand, as on BASE;
 *  - gives each window its own glass (`glass`, about 1) and drawn blinds on `blind.share` of them (their top `blind.drop` of the glass,
 *    `blind.tone` the glass), fading to the map's glass where a pixel spans `far` of a bay, so far faces keep BASE's window contrast and
 *    every window stays a window (wave-22 lesson);
 *  - sootens the stone by the face's amount (the block's `amount`, `jitter` either way by face): `cornice` under the face's top fading
 *    out over `under` storeys, `drip` streaks down from the head over `run` storeys in `streak` columns a bay, `cill` streaks under the
 *    windows, a broad `patch` noise `patchScale` storeys across, and `grey` of the darkening pulled to grey (soot is neutral). Streaks fade
 *    to their mean where a pixel spans `far` of a bay; the patches and the band are broad, so they hold at any distance. ASSUMED values,
 *    after R-wv3-c2/-c3. Pass 2 (landing scorer, w26 p1, C5 gap 4: a uniform grid per face at distance): far off, an odd column of a face
 *    is a blocked window (its glass the map's stone average) on `blank` of them, so at most every other bay and never a 1-bay face. (own capture p1: at cornice .3 over .65 storeys, patch .14, the soot did not read in the panorama, and the
 *    procedural sashes reached the panorama's right block, lightening its windows: stronger soot, `near` from .03-.075 to .015-.04); the darkening is capped at `cap` so a sooted head never reads black (wave-25 lesson). */
export const FACADE_AGE={amount:[.35,1],jitter:.15,cornice:.4,under:1,drip:.25,run:2.2,streak:4,cill:.16,patch:.2,patchScale:[3,2.2],grade:.14,grey:.35,cap:.45,
 panes:[[2,3],[2,1],[1,1],[2,2],[3,3],[3,2]],near:[.015,.04],blank:.2,far:[.12,.3],glass:[.78,1.2],blind:{share:.3,drop:[.25,.6],tone:1.3},glassSoot:.22,off:[1e4,0,0]} as const;
/** A face's fabricAge: [top in storeys, soot amount, face id 0-1]. */
export function facadeAge(blockId:string,key:string,top:number):[number,number,number]{
 const A=FACADE_AGE,hf=mixedHash(`${key}#age`),u=(h:number,sh:number)=>((h>>>sh)%1000)/1000;
 const amount=Math.min(1,Math.max(.25,blockSoot(blockId)+(u(hf,5)-.5)*2*A.jitter));
 // W27 pass 3 (landing scorer, w27 fabric p1: the dressing chosen per face put courses out of line round a building's corner): the face
 // id is one of five per face, offset by the block's own dressing draw, so fract(id * 5.13), the STRING_COURSES pick, is the block's
 return [top,amount,(Math.floor(u(hf,15)*5)+dressingDraw(blockId))/STRING_COURSES.pick];
}
/** A block's soot amount (FACADE_AGE.amount), by a hash of its id: the faces' soot and OLD_TOWN_GRIME share it. */
export const blockSoot=(id:string):number=>{const A=FACADE_AGE;return A.amount[0]+(A.amount[1]-A.amount[0])*((mixedHash(`${id}#age`)>>>3)%1000)/1000;};
/** W26 pass 2 (landing scorer, waverley-w26-fabric-p1-cmp-score.md, C5 gap 1: the shader soot moved the walls 1-5 grey levels, where
 *  R-wv3-c3 shows the Old Town ridge as dark, blackened sandstone, block by block; the lead asks 15-25 levels on the ridge): an Old Town
 *  windowed block's stone (its walls, stacks, gable heads and parapets alike, so no pale caps on dark walls) is darkened by `dark` times
 *  its blockSoot, in linear light, never under `floor` of linear luminance (a soot-band block stays sooty, not black). Per block, so
 *  blocks spread in tone. ASSUMED, after R-wv3-c3. */
/** Pass 3 (landing scorer, waverley-w26-fabric-p2-cmp-score.md: R-wv3-c3 and -c mix cream ashlar among the sooty blocks; the lead's
 *  ruling: the w3 band, the Castle's walls 1.2-2.4 times the city's, stands, waverley-city-w3.test.ts): a `clean` share of the Old Town
 *  blocks, by a hash of the block (not in stripes), are cleaned cream ashlar, their stone `cream` times as light; the rest grime by
 *  `dark` times their blockSoot. Own capture fab4: `dark` .5 on every block put the city at 0.606 against the Castle's 1.591 (2.63). */
/** W27 C5 (both city scorers, 1abe832f, C5 gap 3: the cream against the soot "barely registers at panorama distance"; R-wv3-c3: the
 *  Cockburn Street fronts a warm buff beside cold grey-black neighbours): `cream` 1.14 to 1.3, and the hue split: a cleaned block's stone
 *  takes `buff` (warm), a grimed one's `cold` (grey-black, a touch blue). ASSUMED, after R-wv3-c3; the w3 band holds (the city lighter). */
export const OLD_TOWN_GRIME={dark:.42,floor:.24,clean:.3,cream:1.5,buff:[1.08,1,.8],cold:[1,.97,.92]} as const; // pass 2 (own capture f2: still faint at the panorama): cream 1.3 to 1.4, the hues wider; pass 3 (landing scorer, w27 p1: the spread about 15 luma at the panorama, R-wv3-c2's sooted blocks near black-brown): dark .32 to .42, floor .3 to .24, cream 1.5, soot a black-brown
export const oldTownGrime=(id:string,stone:readonly number[]):number=>{const G=OLD_TOWN_GRIME,l=lumOf(stone);
 if(((mixedHash(`${id}#clean`)>>>7)%1000)/1000<G.clean)return G.cream;
 return Math.min(1,Math.max(1-G.dark*blockSoot(id),l>0?G.floor/l:1));};
/** W32 C5 (both city baselines, 8c4c42f5, C5 gaps 1-2: the panorama's mid ridge, x 0-660, y 360-470, "an even comb of light beige
 *  blocks on one shared window grid", the stone "uniform light beige" where the photos show "darker, varied, sooty sandstone"; s2's
 *  gap: the right group, x 1030-1280, y 395-500, "one pale grid"). MEASURED (own software id-buffer from the panorama's frozen eye,
 *  .scratch/tools/idbuf.mts, over the BASE capture): the comb's pale faces are the blocks in `tone`, seven of them OLD_TOWN_GRIME's
 *  cleaned cream (1.5 times), reading 85-129 luma at hue 41-48, saturation .15-.25; R-wv3-c3's ridge tenements (x 0-440, y 190-280)
 *  MEASURED median (115,108,103), hue 25, saturation .10, about 69 luma at the capture's ~0.63 rendering. Each of these blocks takes
 *  its own grime `tone` (linear, in place of the hashed clean or soot: per block, never per pixel, so the blocks spread from soot to
 *  one paler cleaned front) and `hue` (linear, toward R-wv3-c3's grey-brown, luminance about kept; own capture f1: [1,.96,1.2] read
 *  mauve, hue 300-348; f2: [1,.93,1.06] read neutral grey, hue 0, saturation .03, and far blocks bluish under the haze), on its walls,
 *  stacks, gable heads and parapets alike; and its own window rhythm `rhythm` (bay, storey m, inside FACADE_RHYTHM's Old and New
 *  ranges; each face `jitter` either way by a hash of the face), so neighbouring blocks no longer share one grid. Block heights
 *  unchanged (the crest tiers wait on a ruling). ASSUMED tones, after R-wv3-c3. */
export const RIDGE_W32={tone:{'way/289728726':.68,'way/70836441':1.15,'relation/1013995':.82,'way/70870585':.66,'way/827355660':.62,'way/288813522':.86,'way/694033136':.8,'way/288924177':.6,'way/616305960':.76,'way/43013024':.66,'way/762653926':.84} as Readonly<Record<string,number>>,
 hue:[1.03,.95,.94] as const,gables:{ids:['way/289728726'],share:1,lot:[8,11]},
 rhythm:{'way/289728726':[2,2.8],'way/70836441':[3.6,3.9],'relation/1013995':[3.3,4.4],'way/70870585':[2.3,3.1],'way/288813522':[3,3.5],'way/694033136':[2.1,3.3],'way/288924177':[2.8,2.9],'way/616305960':[4,4.2]} as Readonly<Record<string,readonly [number,number]>>,jitter:.06} as const;
/** W33 C5 (both city baselines, fe31e32c, C5 gap 2: the right group, panorama x 1030-1280, y 395-500, "one pale grid", "uniform light
 *  sandstone"; the w32 landing scorer: "give it per-block bays and storey heights; desaturate the wall to about .10"). MEASURED (own capture
 *  of fe31e32c, wall pixels without glass): x 1030-1110 hue 46, saturation .21, 94 luma; x 1180-1250 hue 25, saturation .19, 68 luma; R-wv3-c3
 *  hue ~27, saturation ~.10. The block's FACADE_LOTS faces (way/762653926, one mapped outline over a row of Leith Street buildings) drew
 *  hashed rhythms inside FACADE_RHYTHM.new, whose storeys (3.5-4.5 m) fit the same whole rows to a face, so the lots read as one grid. Each
 *  face now takes `lots[face % lots.length]` in turn (consecutive faces are neighbours along the outline, so no two neighbours share a
 *  lot): its bay and storey m (a narrow sooty tenement of low storeys beside a broad Georgian front of tall ones), its window width,
 *  height and glass (FACADE_WINDOWS' order), and its brightness `tone` (in place of FACE_TONES' hash); and the block's stone
 *  (walls, stacks and dormers alike) keeps `sat` of its chroma about its luminance, then takes `tint` (linear, luminance kept): own capture
 *  f1, sat alone, still read hue 34, saturation .14-.18, the stone map being cream
 *  (f2: a tint of [1,1.03,1.16] read lilac, hue 18); `stack` is the ROOF_STOREY stacks' own, their ashlar map being rosier. ASSUMED lots, after R-wv3-c2, -c3.
 *  The comb (gap 1, both baselines: "an even comb of boxes on one window grid", x 0-660, y 360-470): its front blocks not already given
 *  one block-wide rhythm by RIDGE_W32 (MEASURED by a software id-buffer from the frozen eye: way/294344731, the Market Street front at
 *  x 134-272, and its neighbours) cycle the `old` lots the same way, from a start by a hash of the block, so a long front reads as a row
 *  of tenements, each its own bays, storeys, sashes and soot. Their chroma is kept (the comb measured saturation .12-.14 already). */
type Lot={readonly bay:number;readonly storey:number;readonly win:readonly [number,number,number];readonly tone:number};
export const RIGHT_W33={groups:[
 {ids:['way/762653926'],sat:.45,tint:[1,1.03,1.09],stack:[1,1.05,.97],lots:[{bay:2.3,storey:2.9,win:[.82,1,.78],tone:.7},{bay:4.3,storey:4.5,win:[1.35,1,1.15],tone:1.18},{bay:2.9,storey:3.4,win:[1,.82,.85],tone:.82},{bay:3.9,storey:4.2,win:[1.2,.95,1.3],tone:1.04}]},
 {ids:['way/294344731','way/239888879','way/42261851','way/70881211','way/70881208','way/70955020'],sat:1,tint:[1,1,1],lots:[{bay:2.1,storey:2.8,win:[.7,.85,.8],tone:.86},{bay:3.2,storey:3.5,win:[.88,1,1.2],tone:1.16},{bay:2.5,storey:3.1,win:[.95,.75,.85],tone:.9},{bay:3.2,storey:3.4,win:[.8,.95,1.1],tone:1.06}]},
 // W34 C5 (MID_ROOFS): the mid block's fronts in tall Georgian sashes, each face its own bays
 {ids:['way/84904098'],sat:1,tint:[1,1,1],lots:[{bay:2.7,storey:4.2,win:[.8,1,.9],tone:1},{bay:3.6,storey:4.6,win:[.95,1,1.05],tone:1},{bay:3,storey:3.7,win:[.85,.9,.85],tone:1}]},
 // W35 C5: Register House's long front in broad, tall sashes
 {ids:['relation/963741'],sat:1,tint:[1,1,1],lots:[{bay:4.4,storey:4.4,win:[.9,1,.9],tone:1}]}]} as const satisfies {groups:readonly {ids:readonly string[];sat:number;tint:readonly [number,number,number];stack?:readonly [number,number,number];lots:readonly Lot[]}[]};
/** A RIGHT_W33 block's group, or undefined. */
export const rightGroup=(id:string)=>RIGHT_W33.groups.find(g=>(g.ids as readonly string[]).includes(id));
/** A RIGHT_W33 face's lot (its key `id` or `id#face`, as facadeRhythm takes it), or undefined. */
export const rightLot=(key:string):Lot|undefined=>{const [id,face]=key.split('#'),g=rightGroup(id);if(!g)return undefined;
 const k=face===undefined?0:Number(face),o=g.ids.length>1?(mixedHash(`${id}#lots`)>>>3)%g.lots.length:0;return Number.isInteger(k)&&k>=0?g.lots[(k+o)%g.lots.length]:undefined;};
/** A RIDGE_W32 block's stone multiplier (its tone times the hue), or undefined. */
export const ridgeTone=(id:string):[number,number,number]|undefined=>{const t=RIDGE_W32.tone[id];return t===undefined?undefined:[t*RIDGE_W32.hue[0],t*RIDGE_W32.hue[1],t*RIDGE_W32.hue[2]];};
/** W27 C5 (both city scorers, 1abe832f, C5: "one punched window grid on every face", panorama x 1030-1280, y 390-500, the
 *  wv-north-bridge-west tenements, the near block in wv-calton-hill-from-north-bridge x 0-510; "add string courses, a shopfront band and
 *  less exact grids"; R-wv3-c2, -c3: Edinburgh's tenements carry a cill course, a band over the ground floor and a cornice under the
 *  eave): each face with fabricAge takes one of three dressings by its id, so neighbours differ: a cill course under every storey's
 *  windows (`cill`, `share[0]` of the faces), a heavy band over the ground storey (`floor`, the next `share[1]`) with channelled
 *  (rusticated) ashlar under it (`rustic`: `lines` joints a storey), or none (pass 2: see below); and every face a lit cornice in its head (`cornice`). A
 *  band's stone is `lit` times the wall's, its shadow under it `shade` times, in storeys of the face's map. Every band is box-filtered
 *  over the pixel's footprint (fwidth), so a band under a pixel fades to its mean and never beads (wave-26 lesson). ASSUMED sizes. */
/** W27 pass 3 (landing scorer, w27 fabric p1): a block's dressing draw (0-1), shared by all its faces, so its courses run round its
 *  corners and across its lots at one height where their storeys line up; the lintel course a light stone over the window heads with a
 *  thin shadow under it (`lintel`, wrapping the storey line; it read as a dark stripe across the heads, wv-north-bridge-west x 265-320,
 *  y 465). Own capture f4: the cill course's shadow read as a dark brown stripe under it: shadows .045 to .03 storey, at .72 (was .6). */
export const dressingDraw=(blockId:string):number=>((mixedHash(`${blockId}#dress`)>>>11)%1000)/1000;
export const STRING_COURSES={pick:5.13,share:[.35,.35],cill:{band:[.08,.21],shadow:.03},lintel:{band:[.955,.035],shadow:.015,shade:.82},floor:{band:[0,.16],shadow:.03},cornice:{band:.085,shadow:.013},lit:1.3,shade:.72,rustic:{lines:4,width:.06,tone:.78}} as const;
/** Pass 2 (own capture f2: at the panorama's right group, 205 m off, a 0.07-storey course at 1.16 did not read): the bands are broader
 *  and brighter, and every face is dressed: `share[0]` a cill course under every storey's windows; `share[1]` a lintel course through
 *  every storey's window heads (`lintel`), a heavy band over the ground storey and channelled ashlar under it; the rest a cill course
 *  under every other storey's windows and the ground storey's band. */
const STRING_COURSES_GLSL=(()=>{const S=STRING_COURSES,n=(x:number)=>x.toFixed(4);
 // the share of the pixel's footprint [f-w/2, f+w/2] inside [a, b]
 const cov=(f:string,w:string,a:string,b:string)=>`clamp( ( min( ${b}, ${f} + 0.5 * ${w} ) - max( ${a}, ${f} - 0.5 * ${w} ) ) / ${w}, 0.0, 1.0 )`;
 return `  float scS = fract( vFabricAge.z * ${n(S.pick)} );
  float scW = max( fwidth( ageU.y ), 0.0001 );
  float scV = ageU.y;
  float scRow = floor( scV );
  float scF = scV - scRow;
  float scA = step( scS, ${n(S.share[0])} );
  float scB = step( ${n(S.share[0])}, scS ) * step( scS, ${n(S.share[0]+S.share[1])} );
  float scC = 1.0 - scA - scB;
  float scOdd = scRow - 2.0 * floor( scRow * 0.5 );
  float scCill = scA + scC * scOdd;
  float scLit = scCill * ${cov('scF','scW',n(S.cill.band[0]),n(S.cill.band[1]))};
  float scShade = scCill * ${cov('scF','scW',n(S.cill.band[0]-S.cill.shadow),n(S.cill.band[0]))};
  scLit += scB * ( ${cov('scF','scW',n(S.lintel.band[0]),'1.0')} + ${cov('scF','scW','0.0',n(S.lintel.band[1]))} );
  float scLint = scB * ${cov('scF','scW',n(S.lintel.band[0]-S.lintel.shadow),n(S.lintel.band[0]))};
  scLit += ( 1.0 - scA ) * ${cov('scV','scW',n(1+S.floor.band[0]),n(1+S.floor.band[1]))};
  scShade += ( 1.0 - scA ) * ${cov('scV','scW',n(1+S.floor.band[0]-S.floor.shadow),n(1+S.floor.band[0]))};
  float scR = fract( scF * ${n(S.rustic.lines)} );
  float scRust = scB * step( scRow, 0.0 ) * step( 0.0, scV ) * ( 1.0 - ageIn ) * ( ${cov('scR',`scW * ${n(S.rustic.lines)}`,'0.0',n(S.rustic.width))} );
  scLit += ${cov('ageTop','scW','0.0',n(S.cornice.band))};
  scShade += ${cov('ageTop','scW',n(S.cornice.band),n(S.cornice.band+S.cornice.shadow))};
  diffuseColor.rgb *= 1.0 + ageOn * ( ${n(S.lit-1)} * min( scLit, 1.0 ) - ${n(1-S.shade)} * min( scShade, 1.0 ) - ${n(1-S.rustic.tone)} * scRust - ${n(1-S.lintel.shade)} * scLint );`;
})();
export const FACADE_AGE_GLSL=(()=>{const g=FACADE_GLASS.stone,A=FACADE_AGE,n=(x:number)=>x.toFixed(4),P=A.panes;
 const pick=P.map((p,k)=>`  if ( agePk == ${k}.0 ) agePn = vec2( ${p[0].toFixed(1)}, ${p[1].toFixed(1)} );`).join('\n');
 return `
#ifdef FABRIC_LOT
 { float ageA = vFabricAge.y;
  vec2 ageU = vMapUv;
  vec2 ageF = fract( ageU );
  vec2 ageC = floor( ageU );
  vec2 ageW = fwidth( ageU );
  float ageWm = max( ageW.x, ageW.y );
  float ageFar = smoothstep( ${n(A.far[0])}, ${n(A.far[1])}, ageWm );
  float ageNear = 1.0 - smoothstep( ${n(A.near[0])}, ${n(A.near[1])}, ageWm );
  float ageOn = step( 0.001, ageA );
  float ageWin = fract( sin( dot( ageC, vec2( 12.9898, 78.233 ) ) + vFabricAge.z * 91.7 ) * 43758.5453 );
  float ageIn = step( ${n(g[0])}, ageF.x ) * step( ageF.x, ${n(g[1])} ) * step( ${n(g[2])}, ageF.y ) * step( ageF.y, ${n(g[3])} );
  vec2 ageG = ( ageF - vec2( ${n(g[0])}, ${n(g[2])} ) ) / vec2( ${n(g[1]-g[0])}, ${n(g[3]-g[2])} );
  float agePk = floor( fract( vFabricAge.z * 7.31 ) * ${P.length.toFixed(1)} );
  vec2 agePn = vec2( 2.0, 3.0 );
${pick}
  vec2 ageGw = max( fwidth( ageG ), vec2( 0.0005 ) );
  float ageSy = fract( ageG.y * 2.0 );
  vec2 ageQ = vec2( fract( ageG.x * agePn.x ), fract( ageSy * agePn.y ) );
  vec2 ageQd = min( ageQ, 1.0 - ageQ ) / vec2( agePn.x, 2.0 * agePn.y );
  float ageBar = max( 1.0 - smoothstep( 0.011, 0.011 + ageGw.x, ageQd.x ), 1.0 - smoothstep( 0.006, 0.006 + ageGw.y, ageQd.y ) );
  float ageRail = 1.0 - smoothstep( 0.012, 0.012 + ageGw.y, abs( ageG.y - 0.5 ) );
  float ageEdge = step( 0.03, ageG.x ) * step( ageG.x, 0.97 ) * step( 0.015, ageG.y ) * step( ageG.y, 0.985 );
  vec3 ageSky = mix( mix( vec3( 0.12, 0.15, 0.18 ), vec3( 0.19, 0.27, 0.35 ), smoothstep( 0.0, 0.55, ageG.y ) ), vec3( 0.33, 0.46, 0.58 ), smoothstep( 0.55, 1.0, ageG.y ) );
  vec2 agePane = floor( vec2( ageG.x * agePn.x, ageG.y * 2.0 * agePn.y ) );
  float agePh = fract( sin( dot( agePane, vec2( 7.13, 3.71 ) ) + ageWin * 19.3 ) * 43758.5453 );
  ageSky *= 0.82 + 0.36 * agePh;
  ageSky *= 1.0 - 0.3 * ( 1.0 - smoothstep( 0.0, 0.05, ageG.x ) ) - 0.3 * ( 1.0 - smoothstep( 0.0, 0.025, 1.0 - ageG.y ) );
  vec3 ageTex = mix( ageSky, vec3( 0.88, 0.85, 0.78 ), max( ageBar, ageRail ) );
  float ageRep = ageOn * ageIn * ageEdge * ageNear;
  diffuseColor.rgb *= mix( vec3( 1.0 ), ageTex / max( sampledDiffuseColor.rgb, vec3( 0.02 ) ), ageRep );
  float ageBlind = step( 1.0 - ${n(A.blind.share)}, fract( ageWin * 3.17 ) ) * step( 1.0 - ( ${n(A.blind.drop[0])} + ${n(A.blind.drop[1]-A.blind.drop[0])} * fract( ageWin * 17.3 ) ), ageG.y );
  float ageGl = mix( mix( ${n(A.glass[0])}, ${n(A.glass[1])}, fract( ageWin * 5.7 ) ), ${n(A.blind.tone)}, ageBlind );
  diffuseColor.rgb *= mix( 1.0, ageGl, ageOn * ageIn * ( 1.0 - ageFar ) );
  diffuseColor.rgb *= 1.0 - ${n(A.glassSoot)} * ageA * ageIn * ( 1.0 - ageRep );
  float ageBlank = step( fract( sin( ageC.x * 3.77 + vFabricAge.z * 61.3 ) * 43758.5453 ), ${n(A.blank)} ) * step( 0.5, ageC.x - 2.0 * floor( ageC.x * 0.5 ) );
  diffuseColor.rgb *= mix( vec3( 1.0 ), vec3( ${new THREE.Color(CITY_TEXTURES.stone.average).toArray().map(n).join(', ')} ) / max( sampledDiffuseColor.rgb, vec3( 0.02 ) ), ageOn * ageIn * ageBlank * ageFar );
  float ageTop = vFabricAge.x / ${n(CITY_TEXTURES.stone.tile[1])} - ageU.y; // W39 (lead ruling): fabricAge.x is the face's top in raw UV (the 3.6 m tile's metres), ageU in tiles, so the top in storeys is over the tile, as ATTIC_GLSL reads it; unscaled the head's cornice, soot and drips sat 3.6 times too high and never drew
${STRING_COURSES_GLSL}
  float ageCor = 1.0 - smoothstep( 0.0, ${n(A.under)} * ( 0.5 + 1.5 * fract( fract( vFabricAge.z * 5.13 ) * 11.7 + 0.29 ) ), ageTop ); // W39 (lead, w39 fabric p1 score): the head's soot band 0.5-2 storeys deep by the block's dressing draw, so a street's row is not one band
  float ageS = fract( sin( floor( ageU.x * ${A.streak.toFixed(1)} ) * 17.17 + vFabricAge.z * 53.1 ) * 43758.5453 );
  float ageDrip = mix( smoothstep( 0.5, 1.0, ageS ) * ( 1.0 - smoothstep( 0.0, ${n(A.run)}, ageTop ) ), 0.08 * ( 1.0 - smoothstep( 0.0, ${n(A.run)}, ageTop ) ), ageFar );
  float ageCx = 1.0 - smoothstep( 0.0, ${n((g[1]-g[0])/2)}, abs( ageF.x - ${n((g[0]+g[1])/2)} ) );
  float ageCill = mix( step( 0.5, fract( ageWin * 11.1 ) ) * ageCx * smoothstep( ${n(g[2]-.3)}, ${n(g[2]-.04)}, ageF.y ) * step( ageF.y, ${n(g[2]-.04)} ), 0.06, ageFar );
  vec2 ageP = ageU / vec2( ${n(A.patchScale[0])}, ${n(A.patchScale[1])} ) + vFabricAge.z * 37.0;
  vec2 agePi = floor( ageP );
  vec2 agePf = fract( ageP );
  agePf = agePf * agePf * ( 3.0 - 2.0 * agePf );
  float ageN00 = fract( sin( dot( agePi, vec2( 12.9898, 78.233 ) ) ) * 43758.5453 );
  float ageN10 = fract( sin( dot( agePi + vec2( 1.0, 0.0 ), vec2( 12.9898, 78.233 ) ) ) * 43758.5453 );
  float ageN01 = fract( sin( dot( agePi + vec2( 0.0, 1.0 ), vec2( 12.9898, 78.233 ) ) ) * 43758.5453 );
  float ageN11 = fract( sin( dot( agePi + vec2( 1.0, 1.0 ), vec2( 12.9898, 78.233 ) ) ) * 43758.5453 );
  float ageNz = mix( mix( ageN00, ageN10, agePf.x ), mix( ageN01, ageN11, agePf.x ), agePf.y );
  float ageD = clamp( ageA * ( ${n(A.grade)} * clamp( ageU.y / max( vFabricAge.x, 1.0 ), 0.0, 1.0 ) + ${n(A.cornice)} * ageCor + ${n(A.drip)} * ageDrip + ${n(A.cill)} * ageCill + ${n(A.patch)} * ( 2.0 * ageNz - 1.0 ) ), -${n(A.patch)}, ${n(A.cap)} );
  float ageL = dot( diffuseColor.rgb, vec3( 0.2126, 0.7152, 0.0722 ) );
  diffuseColor.rgb = mix( diffuseColor.rgb, vec3( ageL ), ${n(A.grey)} * max( ageD, 0.0 ) ) * ( 1.0 - ageD ); }
#endif
`;})();
/** W27 pass 4 (landing scorer, w27 fabric p2, C5 gap 2: "one window grid per block at panorama distance", the right group x 1030-1280,
 *  y 395-500, and the mid ridge; "some blocks with paired or tripled windows"): a fabric block (one with fabricAge) groups its bays by
 *  its dressing draw (fract(id * STRING_COURSES.pick), shared by its faces): `pair` of the blocks in twos, the next `triple` in threes,
 *  the rest single. In a group each bay's window slides `shift` of a bay toward the group's middle, so the windows stand in pairs or
 *  threes with broad piers between, by sliding the map's UV along the storey (the stone's courses stay level). Only where the far
 *  remap is (FACADE_WINDOWS.near's 110-170 m fade), so a near wall keeps its map. ASSUMED shares. */
/** W28 C5 (both b415d3d0 city baselines, C5 gap 2: the mid ridge, panorama x 300-640, y 380-470, "still one uniform grid"; the pairs and
 *  threes reached only the right group): at the ridge's 450-650 m a bay is about 5 px and a .14 shift under a pixel, so the shift grows
 *  to `far.shift` from `far.from` to `far.to` m (never past the window block's stone at the bay's edge, FACADE_WINDOWS.block, .28 of a
 *  bay, so no window is cut), and more blocks group (`pair` .3 to .4, `triple` .2 to .25). ASSUMED. */
export const WINDOW_GROUPS={pair:.4,triple:.25,shift:.14,draw:7.7,far:{shift:.24,from:250,to:450}} as const;
export const WINDOW_GROUPS_GLSL=(()=>{const G=WINDOW_GROUPS,n=(x:number)=>x.toFixed(4);return `
#ifdef FABRIC_LOT
 { float grpD = fract( fract( vFabricAge.z * ${n(STRING_COURSES.pick)} ) * ${n(G.draw)} );
  float grpOn = step( 0.001, vFabricAge.y );
  float grpN = 1.0 + step( grpD, ${n(G.pair+G.triple)} ) + step( ${n(G.pair)}, grpD ) * step( grpD, ${n(G.pair+G.triple)} );
  float grpK = fabCell.x - grpN * floor( fabCell.x / grpN );
  float grpSh = mix( 0.0, mix( 1.0 - 2.0 * grpK, 1.0 - grpK, step( 2.5, grpN ) ), step( 1.5, grpN ) );
  float grpS = mix( ${n(G.shift)}, ${n(G.far.shift)}, smoothstep( ${n(G.far.from)}, ${n(G.far.to)}, length( vViewPosition ) ) );
  fabUv.x -= grpS * grpSh * grpOn * fabGate; }
#endif
`;})();
/** W29 C5 (both 47e0174d city baselines, C5 gap 1: the mid and far ridge, panorama x 300-640, y 360-470, "an even comb of similar
 *  blocks on one window grid"; R-wv3-c2/-c3: the tenements' heads end at different lines, many under a slate attic storey with dormers):
 *  on `share` of the Old Town's windowed blocks (by a hash of the block, so every face of a block agrees), each face at least `minStoreys`
 *  storeys tall whose head rises under `level` of its length (an eave following the street's fall, not a gable's rake) wears its top storey as a slate attic: the storey's stone and windows painted slate (`slate` of the
 *  map's mean stone, `tint` toward the slates' blue-grey, the block's own brightness kept and its sandstone hue taken out), but for
 *  dormers, the window and its surround kept on `dormer` of the bays (by a hash of the bay). So about half the blocks' stone heads stop a
 *  storey lower, each under its own dark band, and the ridge's eaves lines break block by block. No geometry: a shader band over the
 *  walls' own top storey (the `fabricAttic` attribute: 1 on a chosen face; the face's top, fabricAge.x, is in the walls' UV, the map's
 *  tile, CITY_TEXTURES.stone, of metres, so over its 3.6 m it is in storeys). Only past `far` m from the eye (faded in over the range), so
 *  a near wall keeps its windows. The band's windows are not lit at night (its emissive is cut), the dormers' are. ASSUMED shares, after
 *  R-wv3-c2. Pass 2 (own capture f2: at `slate` .42 the band read near-black, luma 37 where the roofs read about 48, and the hash `salt`
 *  '#attic' left every large block facing the panorama, way/289728726, way/70836441, relation/1013995, unchosen, so the mid ridge did not
 *  change): `slate` .56, `share` .45 to .5, and the salt '#attic32', which chooses 8 of the 13 largest ridge-front blocks (a mix, not all).
 *  Pass 2 (landing scorer, w29 fabric p1 HOLD: on the mid-ground blocks the band read as a flat painted grey stripe, under a stone coping
 *  on a flat block, lighter and bluer than the drawn slates, (76,79,85) against (58,63,74), with blank runs and single-face bands):
 *  - never under a flat roof (its parapet is the stone over the slate); a face takes it if its head is level within `level` of its
 *    length and it stands `minFace` storeys, and a block only if its tallest face stands `minStoreys`, so a block's faces agree;
 *  - `slate` .5 and `tint` bluer, toward the drawn slates; shaded as a slope leaning back, `lean` from its foot to its head, with a dark
 *    gutter at its foot (`gutter`: `storey` of a storey or `px` pixels, whichever is more, at `tone`);
 *  - dormers on every `every`-th bay, regular, drawn only where the window stands at least `px` pixels (wide, tall): a lighter cheek
 *    (`cheek` of the slate) round a dark window (`glass` of the stone); smaller, the band is plain slate;
 *  - only past `far` 380-420 m, so it works the far ridge, not the mid-ground;
 *  - own capture f5: a pale block's band (way/70955020, the WEATHERED_NAMED lift, x 121-170 y 438-452) read luma 89 against the drawn
 *    slates' 65, as the band kept the block's brightness: it keeps it only within `blockLum` (the walls' vertex luminance runs .17-1.9),
 *    so every band is about the drawn slate's tone. */
export const ATTIC={share:.5,salt:'#attic32',minStoreys:3.5,minFace:2,level:.12,slate:.5,tint:[.82,.97,1.24],lean:[.86,1.06],blockLum:[.4,.62],gutter:{storey:.12,px:1.5,tone:.5},dormer:{every:2,px:[3,4],cheek:1.7,glass:.22},far:[380,420]} as const;
export const atticBlock=(id:string):boolean=>((mixedHash(`${id}${ATTIC.salt}`)>>>6)%1000)/1000<ATTIC.share;
export const ATTIC_GLSL=(()=>{const A=ATTIC,n=(x:number)=>x.toFixed(4),B=FACADE_WINDOWS.block,D=A.dormer,avg=new THREE.Color(CITY_TEXTURES.stone.average).toArray();return `
#ifdef FABRIC_LOT
 float fabAtticSlate = 0.0;
 { float atOn = step( 0.5, vFabricAttic ) * smoothstep( ${n(A.far[0])}, ${n(A.far[1])}, length( vViewPosition ) );
  float atRow = floor( vFabricAge.x / ${n(CITY_TEXTURES.stone.tile[1])} - 0.02 ) - 1.0;
  float atBand = step( atRow, fabCell.y );
  vec2 atF = fract( vMapUv );
  vec2 atW = max( fwidth( vMapUv ), vec2( 1e-4 ) );
  float atUp = vMapUv.y - atRow;
  float atBig = step( ${n(D.px[0])}, ${n(B.x[1]-B.x[0])} / atW.x ) * step( ${n(D.px[1])}, ${n(1-B.y[0])} / atW.y );
  float atBay = step( 0.5, fabCell.x - ${n(D.every)} * floor( fabCell.x / ${n(D.every)} ) );
  float atBox = atBig * atBay * step( atRow, fabCell.y ) * step( fabCell.y, atRow + 0.5 ) * step( ${n(B.x[0])}, atF.x ) * step( atF.x, ${n(B.x[1])} ) * step( ${n(B.y[0])}, atF.y );
  float atGlass = atBox * step( ${n(B.x[0]+(B.x[1]-B.x[0])*.25)}, atF.x ) * step( atF.x, ${n(B.x[1]-(B.x[1]-B.x[0])*.25)} ) * step( ${n(B.y[0]+.15)}, atF.y ) * step( atF.y, 0.9 );
  fabAtticSlate = atOn * atBand * ( 1.0 - atGlass );
  vec3 atSlate = diffuse * vec3( ${avg.map(n).join(', ')} ) * ${n(A.slate)} * vec3( ${A.tint.map(n).join(', ')} );
#ifdef USE_COLOR
  atSlate *= clamp( dot( vColor.rgb, vec3( 0.2126, 0.7152, 0.0722 ) ), ${n(A.blockLum[0])}, ${n(A.blockLum[1])} ) / max( vColor.rgb, vec3( 0.02 ) );
#endif
  float atTop = max( vFabricAge.x / ${n(CITY_TEXTURES.stone.tile[1])} - atRow, 0.5 );
  atSlate *= mix( ${n(A.lean[0])}, ${n(A.lean[1])}, clamp( atUp / atTop, 0.0, 1.0 ) );
  atSlate *= 1.0 - ${n(1-A.gutter.tone)} * ( 1.0 - smoothstep( 0.0, max( ${n(A.gutter.storey)}, ${n(A.gutter.px)} * atW.y ), atUp ) );
  atSlate *= mix( 1.0, ${n(D.cheek)}, atBox * ( 1.0 - atGlass ) );
  atSlate = mix( atSlate, diffuse * vec3( ${avg.map(n).join(', ')} ) * ${n(D.glass)}, atOn * atGlass );
  diffuseColor.rgb = mix( diffuseColor.rgb, atSlate, atOn * atBand ); }
#endif
`;})();
/** W30 C5 (both 4a847bfc city baselines, C5 gap 1: the mid ridge, panorama x 300-640, y 360-470, "an even comb of similar blocks";
 *  R-wv3-c2/-c3: each tenement's head at its own line): the mid ridge's blocks (MEASURED, Node raycast from the panorama eye over that
 *  box; none tiered, OLD_TOWN_TIERS, and none with an OSM height) stand `offsets` m over or under their LiDAR height, block by block, so
 *  neighbours' eaves and parapets step: no more than a storey down or a third of one up (small offsets inside the ridge's own range, not
 *  tiers), and no block in front of St Giles' crown or the Hub raised. ASSUMED offsets. */
export const RIDGE_EAVES={offsets:{'way/70870593':-1.8,'way/69907224':1.2,'way/288813518':-3.2,'way/288813521':-2,'way/288512455':1.2,'way/295108222':-3,
 'way/288352163':-1,'way/304084598':-2.4,'way/304084599':1.2,'way/43013024':-1.6,'way/70881220':-2.6,'way/289728725':1.2,'way/70870585':-3.2,
 'relation/1013995':-2.2,'way/288813522':1,'way/288352158':-2,'way/70836441':-1.6,'way/289919558':1,'way/69907228':-2.4} as Readonly<Record<string,number>>} as const;
/** A block's height with its RIDGE_EAVES offset. */
export const ridgeEave=<H extends {height:number}>(id:string,h:H):H=>{const o=RIDGE_EAVES.offsets[id];return o===undefined?h:{...h,height:h.height+o};};
/** W30 C1 (both 4a847bfc city baselines, C1 gap 4/5: the Hub, panorama x ~557, y 333-380, "a thin pale shaft"; R-wv3-c2/-c3: a dark,
 *  broad, pinnacled tower): MEASURED (Node raycast from the panorama eye) the shaft is the OSM building:parts of the Tolbooth tower round
 *  its spire (way/827337396, 74 m under a 36 m pyramid), every one within `reach` m of `at`, plain ashlar (luma 118 against the spire's
 *  80 and the ridge walls' 75-100). Their stone takes `tone`: R-wv3-c3's tower is near its spire's dark grey, about .65 of the ridge's
 *  walls (MEASURED, tower 80-100 against walls 130-150). Own capture f1: `tone` .4 left the tower at luma 95 (BASE 120) beside
 *  ridge walls of 75-100, still a pale shaft through the haze; .22. The four corner pinnacles (`pinnacles`, OSM 45 m posts under a 3 m pyramid,
 *  sub-pixel at the panorama's 900 m) rise to `top` m under a `spire` m pyramid, so they stand clear of the tower's head beside the spire's
 *  foot, as R-wv3-c3 shows them: ASSUMED heights, by eye. No new geometry. */
export const HUB={at:[-271.6,335.4] as Pt,reach:7.6,tone:.22,pinnacles:['way/1494610813','way/1494610814','way/1494610815','way/1494610816'],top:52,spire:7} as const;
/** Whether a block is one of the Hub tower's parts (HUB). */
export const hubTower=(b:{outer:readonly Pt[];tags:Record<string,string|undefined>}):boolean=>!!b.tags['building:part']&&(c=>Math.hypot(c[0]-HUB.at[0],c[1]-HUB.at[1])<=HUB.reach)(centre([...b.outer]));
/** A Hub corner pinnacle raised to HUB.top under its HUB.spire pyramid; any other block as it is. */
export const hubPinnacle=<B extends {id:string;height:number;tags:Record<string,string|undefined>}>(b:B):B=>(HUB.pinnacles as readonly string[]).includes(b.id)?{...b,height:HUB.top,tags:{...b.tags,'roof:height':String(HUB.spire)}}:b;
/** Patch the walls' material with FACADE_WINDOWS: the `fabricLot` attribute (each vertex its face's width, height and glass tone) remaps the map's UV and tones its glass. */
export function facadeWindowMaterial<M extends THREE.Material>(m:M):M{
 const before=m.onBeforeCompile,key=m.customProgramCacheKey();
 m.defines={...m.defines,FABRIC_LOT:''};
 m.onBeforeCompile=(sh,r)=>{before.call(m,sh,r);
  sh.vertexShader=sh.vertexShader.replace('#include <common>','#include <common>\nattribute vec3 fabricLot;\nvarying vec3 vFabricLot;\nattribute vec3 fabricAge;\nvarying vec3 vFabricAge;\nattribute float fabricAttic;\nvarying float vFabricAttic;').replace('#include <begin_vertex>','#include <begin_vertex>\n vFabricLot = fabricLot;\n vFabricAge = fabricAge;\n vFabricAttic = fabricAttic;');
  sh.fragmentShader=sh.fragmentShader.replace('#include <common>','#include <common>\nvarying vec3 vFabricLot;\nvarying vec3 vFabricAge;\nvarying float vFabricAttic;').replace('#include <map_fragment>',`${waverleyW41PitchGlsl(CITY_TEXTURES.stone.tile[1])/* W41 C5 (waverley-fabric-w41.ts) */}${FACADE_WINDOWS_GLSL}${WINDOW_GROUPS_GLSL}#include <map_fragment>${FACADE_GLASS_TONE_GLSL}${FACADE_AGE_GLSL}${ATTIC_GLSL}${WAVERLEY_W39_WALLS_GLSL}${waverleyW43SlabGlsl(FACADE_GLASS.stone,FACADE_AGE.panes)}${waverleyW44SlabGlsl(WAVERLEY_W43_SLAB.box,WAVERLEY_W43_SLAB.far,FACADE_GLASS.stone)}`) // W39 C5 (waverley-w39-fabric.ts); W43 C5 (waverley-fabric-w43.ts); W44 C5 (waverley-fabric-w44.ts)
   .replace('#include <lights_fragment_begin>','#ifdef FABRIC_LOT\n totalEmissiveRadiance *= 1.0 - fabAtticSlate; // W29 (ATTIC): no lit window in the slate band\n#endif\n#include <lights_fragment_begin>');};
 m.customProgramCacheKey=()=>`${key}+waverley-facade-windows`;
 return m;
}
/** The ring's edges with each one's outward plan normal (either winding). */
function outwardEdges(ring:readonly Pt[]):{a:Pt;p:Pt;o:Pt}[]{
 const r=[...ring];let signed=0;for(let i=0;i<r.length;i++){const p=r[i],q=r[(i+1)%r.length];signed+=p[0]*q[1]-q[0]*p[1];}
 const k=signed>0?1:-1;return r.map((a,i)=>{const p=r[(i+1)%r.length],l=Math.hypot(p[0]-a[0],p[1]-a[1])||1;return {a,p,o:[k*(p[1]-a[1])/l,-k*(p[0]-a[0])/l] as Pt};}).filter(e=>Math.hypot(e.p[0]-e.a[0],e.p[1]-e.a[1])>.05);
}
/** PARAPET: round a flat roof at `eave`, the outer face (the walls continued) and the inner face, each a quad an edge. */
function parapet(batch:Batch,ring:readonly Pt[],eave:number,color:Rgb,party:PartyWalls|undefined,id:string):void{
 const top=eave+PARAPET.height;
 for(const {a,p,o} of outwardEdges(ring)){
  // an edge on a neighbour's outline whose eave stands over the parapet's top is shut in (PARTY_WALL)
  if(party&&party.shelter(id,[a,p,[(a[0]+p[0])/2,(a[1]+p[1])/2]],[(a[0]+p[0])/2+o[0]*.3,(a[1]+p[1])/2+o[1]*.3])>=top)continue;const q:[number,number,number][]=[[a[0],eave,a[1]],[p[0],eave,p[1]],[p[0],top,p[1]],[a[0],top,a[1]]],len=Math.hypot(p[0]-a[0],p[1]-a[1]);
  const uv:[number,number][]=[[0,0],[len,0],[len,PARAPET.height],[0,PARAPET.height]];
  batch.poly(q,uv,{facing:[o[0],0,o[1]],color});batch.poly(q,uv,{facing:[-o[0],0,-o[1]],color:[color[0]*.8,color[1]*.8,color[2]*.8]});}
}
/** CALTON_TOMBS: a frieze band and a cornice round the top of a tomb, each its outer faces and the cornice its top and soffit. */
function tombEntablature(batch:Batch,ring:readonly Pt[],eave:number,color:Rgb):void{
 const T=CALTON_TOMBS,frieze:Rgb=[color[0]*T.friezeTone,color[1]*T.friezeTone,color[2]*T.friezeTone];
 const band=(out:number,y0:number,y1:number,c:Rgb,caps:boolean)=>{const e=outwardEdges(ring);
  // each corner pushed out along both its edges' normals (a mitre)
  const corner=(i:number):Pt=>{const n0=e[(i+e.length-1)%e.length].o,n1=e[i].o,m:Pt=[n0[0]+n1[0],n0[1]+n1[1]],d=(m[0]*n1[0]+m[1]*n1[1])||1;return [e[i].a[0]+m[0]*out/d,e[i].a[1]+m[1]*out/d];};
  const pts=e.map((_,i)=>corner(i));
  for(let i=0;i<pts.length;i++){const a=pts[i],p=pts[(i+1)%pts.length],len=Math.hypot(p[0]-a[0],p[1]-a[1]);
   batch.poly([[a[0],y0,a[1]],[p[0],y0,p[1]],[p[0],y1,p[1]],[a[0],y1,a[1]]],[[0,0],[len,0],[len,y1-y0],[0,y1-y0]],{facing:[e[i].o[0],0,e[i].o[1]],color:c});}
  // the cornice's top is the tomb's (its soffit is never seen from below: every frozen view looks down on the burial ground)
  if(caps){const k0=batch.colors.length;fillSurface(batch,pts,[],()=>y1);for(let i=k0;i<batch.colors.length;i+=3)batch.colors.splice(i,3,...c);}
 };
 band(T.friezeOut,eave-T.cornice-T.frieze,eave-T.cornice,frieze,false);
 band(T.corniceOut,eave-T.cornice,eave,color,true);
}
/** W14 pass 2 (landing scorer, p1: in wv-north-bridge-west, F3's view, the near-left block's top window ran into the eaves with no stone
 *  head once the storey ranges widened): every windowed face's grid is slid up the wall (by less than a storey) so the eave line falls `at`
 *  of a map storey (3.6 m) past the foot of the storey it is in: over the last window's glass head (FACADE_GLASS.stone, 0.889 of the
 *  storey) and its surround, and below the next window's sill (0.25). `at` 0.1 leaves at least `head` m of stone between the top window's
 *  glass and the eave at the lowest storey (2.8 m). ASSUMED. */
export const EAVE_HEAD={at:.1,head:.5} as const;
/** W14 pass 3 (landing scorer, p2: in wv-balmoral-east-end the pass-2 slide pushed the bottom row into the pavement and under a shopfront's
 *  fascia): a face's storeys are fitted between two anchors, its sill anchor (the ground at the face, or the top of a SHOP_BAND shopfront
 *  where the shop rule puts one) at the foot of a storey, so the lowest glass (FACADE_GLASS.stone, 0.25 of a storey up) stands at least
 *  `sill` m over it, and the eave EAVE_HEAD.at of a storey past the top window's head. The face takes the whole number of storeys nearest
 *  its rhythm's (facadeRhythm), each storey stretched or squeezed to fit, within `stretch` of the rhythm's; a face too short for that keeps
 *  its rhythm with its eave placed (rows below the anchor are under the ground or the shopfront). ASSUMED. */
export const FACE_GRID={sill:.6,stretch:[.88,1.2]} as const;
/** The face's map scale `v` (map metres per metre) and `shift` (map metres at the sill anchor) for `span` m from the anchor to the eave, its rhythm's scale `rv`. */
/** W16 (landing scorer, w15 oldtown p3: the Calton turret's top-storey window ran into its block's roof, wv-calton-hill-from-north-bridge
 *  x 647-653, y 490-510): a window never overlaps a roof where it meets the wall: the turret's top-storey bays are stone where its own block's roof stands over the window's foot within `along` m to either side of the bay's centre
 *  and `reach` m out (W16 own capture: sampled only across the glass, +-0.45 m, a bay 0.54 m off the outline kept its window, half
 *  behind the roof's slope). ASSUMED. */
export const ROOF_JUNCTION={out:.3,along:[-1.2,-.6,0,.6,1.2],reach:[.3,.9]} as const;
export function faceGrid(span:number,rv:number):{v:number;shift:number}{
 const M=FACADE_RHYTHM.map[1],st=M/rv,n=Math.max(1,Math.round(span/st-EAVE_HEAD.at)),fit=span/(n+EAVE_HEAD.at);
 if(span>0&&fit>=st*FACE_GRID.stretch[0]&&fit<=st*FACE_GRID.stretch[1])return {v:M/fit,shift:0};
 const t=span*rv/M,f=t-Math.floor(t);return {v:rv,shift:((EAVE_HEAD.at-f)%1+1)%1*M};
}
/** W15 pass 2 (landing scorer, w15 p1: in wv-calton-hill-panorama, x 164-169, y 553-579, a window cut in half at a wall's corner): a
 *  face's bays are fitted to its width as its storeys are to its top. A map bay (3 m) has its window centred and stone at both edges, so
 *  a face takes the whole number of bays nearest its rhythm's, each stretched or squeezed to fit (a face under `narrow` of a bay keeps no
 *  whole one), and so starts and ends on stone. A narrower face keeps one window centred, with its surround `frame` and `margin` of stone
 *  each side (map metres), the window narrowed to fit (W15 pass 3, landing scorer w15 p2: pass 2 left the 1.6 m chamfer in
 *  wv-balmoral-east-end, x 1085-1150, blank where BASE had windows); only a face narrower than `minFace` world metres (its window, narrowed
 *  with its surround and margins, would be under 0.6 m of glass) shows the stone between two windows. ASSUMED. */
export const FACE_COLS={narrow:.8,frame:.15,margin:.2,minFace:1} as const;
/** The face's map scale `u` (map metres per metre) and `shift` (map metres at its start) for `len` m of face, its rhythm's scale `ru`. */
export function faceCols(len:number,ru:number):{u:number;shift:number}{
 const M=FACADE_RHYTHM.map[0],bay=M/ru,n=Math.max(1,Math.round(len/bay)),fit=len/n;
 if(len>=bay*FACE_COLS.narrow)return {u:M/fit,shift:0};
 const g=FACADE_GLASS.stone,need=(g[1]-g[0])*M+2*(FACE_COLS.frame+FACE_COLS.margin);
 if(len>=FACE_COLS.minFace){const u0=Math.max(ru,need/len);return {u:u0,shift:M/2-len*u0/2};}
 const pier=M-(g[1]-g[0])*M-2*FACE_COLS.frame,u=Math.min(ru,pier/len);return {u,shift:-len*u/2}; // the stone between two windows, squeezed to it
}
export interface WaverleyCityPart {group:THREE.Group;stats:{triangles:number;drawCalls:number};omitBuildingIds:string[];dispose():void}
export interface WaverleyCityFabric extends WaverleyCityPart {/** The ids of the mapped blocks drawn, in data order. */ buildingIds:string[];/** How many drawn blocks stand at an OSM, a LiDAR (waverley-city-heights.ts) or an ASSUMED height. */ heightBasis:{OSM:number;LiDAR:number;ASSUMED:number}}

/** The generic city blocks, each footprint extruded from its lowest ground to its OSM (or ASSUMED) height under the roof its OSM
 *  roof tags give (or an ASSUMED pitched roof, waverley-city-roofs.ts); `omitBuildingIds` are drawn by an element. */
/** Another station's city through the same builder (Perth, perth-city.ts): its own height rule, stone tints and mesh names. */
export interface CityFabricStyle {height:(b:WaverleyData['buildings'][number])=>{height:number;basis:'OSM'|'LiDAR'|'ASSUMED'};stone:number;ashlar:number;names:{walls:string;ashlar:string;tops:string;shops:string};/** the shop streets (waverley-city-shops.ts) */streets:Streets;/** draw the ASSUMED Edinburgh dormers (default true) */dormers?:boolean}
export function buildWaverleyCity(city:Pick<WaverleyData,'buildings'>,ground:Pick<Terrain,'rangeUnder'>&Partial<Pick<Terrain,'heightAt'>>,options:{omitBuildingIds?:Iterable<string>;style?:CityFabricStyle}={}):WaverleyCityFabric {
 const group=new THREE.Group();group.name='waverley-city';
 const stats={triangles:0,drawCalls:0},geometries=new Set<THREE.BufferGeometry>(),add=meshAdder(stats,geometries);
 // Own variants of the shared palette; never mutate the cached shared materials. The walls wear the city's stone facade (ashlar with
 // a tall window and surround to each 3.0 x 3.6 m bay, materials.ts CITY_TEXTURES.stone), toned to Edinburgh's grey-buff sandstone
 // (R-wv3-c, -c3); the shades and the per-block variation are ASSUMED, not a facade survey.
 const style=options.style;
 const sandstone=cityMaterial('stone').clone() as THREE.MeshLambertMaterial;sandstone.color.setHex(style?.stone??WAVERLEY_CITY_STONE);sandstone.vertexColors=true;if(!style)w46Stone(w45Calton(w44Stone(w42Stone(w40Stone(fabricSoot(facadeWindowMaterial(fabricBounce(castleAir(sandstone,'fabric')))),'walls',OLD_TOWN_Z,CASTLE_CRAG.box),'walls',CASTLE_CRAG.box,FACADE_GLASS.stone),'walls',CASTLE_CRAG.box,FACADE_GLASS.stone),w45Box(),FACADE_GLASS.stone),'walls',CASTLE_CRAG.box,FACADE_GLASS.stone,WAVERLEY_W43_SLAB); // W46 C5 (waverley-fabric-w46.ts) // W45 C4 (waverley-calton-w45.ts) // W44 C5 (waverley-fabric-w44.ts) // W37 (FABRIC_SOOT); W40 C5 (waverley-fabric-w40.ts); W42 C5 (waverley-oldtown-w42.ts)
 const slate=material('slate').clone() as THREE.MeshLambertMaterial;slate.color.multiply(new THREE.Color(0xada99f));slate.vertexColors=true;if(!style)w46Roofs(w44Roofs(w42Roofs(w41Roofs(w40Roofs(slateFar(castleAir(slate,'fabric')),CASTLE_CRAG.box),CASTLE_CRAG.box),CASTLE_CRAG.box),CASTLE_CRAG.box),CASTLE_CRAG.box); if(!style)overroofsW51(slate); // W51 C5 (waverley-overground-w51.ts) // W46 C5 (waverley-fabric-w46.ts) // W44 C5 (waverley-fabric-w44.ts) // W36 (SLATE_FAR); W40 C5 (waverley-fabric-w40.ts); W41 C5 (waverley-fabric-w41.ts); W42 C5 (waverley-oldtown-w42.ts)
 slate.userData.snowRoof=true;
 const snowRoof:number[]=[],roofKeys:number[]=[],roofRise:number[]=[]; // W41 C5: roofKeys, each roof's own draw (waverley-fabric-w41.ts w41RoofKey); W44 C5: roofRise (waverley-fabric-w44.ts w44RoofRise)
 const wallWindowData:number[]=[];
 const fabricLot:number[]=[];
 const fabricAge:number[]=[]; // W26 C5 (FACADE_AGE)
 const fabricAttic:number[]=[]; // W29 C5 (ATTIC)
 const buildings=new Batch({colored:true}),plainWalls=new Batch({colored:true}),buildingTops=new Batch({colored:true}),shops=new Batch(),streets=options.style?.streets??new Streets();
 const foot=ground.heightAt?(p:Pt)=>ground.heightAt!(p[0],p[1]):undefined;
 const ashlar=material('stone').clone() as THREE.MeshLambertMaterial;ashlar.color.setHex(style?.ashlar??WAVERLEY_CITY_ASHLAR);ashlar.vertexColors=true;if(!style)w46Stone(w45Calton(w44Stone(w42Stone(w40Stone(fabricSoot(fabricBounce(castleAir(ashlar,'fabric'))),'ashlar',OLD_TOWN_Z,CASTLE_CRAG.box),'ashlar',CASTLE_CRAG.box,FACADE_GLASS.stone),'ashlar',CASTLE_CRAG.box,FACADE_GLASS.stone),w45Box(),FACADE_GLASS.stone),'ashlar',CASTLE_CRAG.box,FACADE_GLASS.stone,WAVERLEY_W43_SLAB); // W46 C5 (waverley-fabric-w46.ts) // W45 C4 // W44 C5 (waverley-fabric-w44.ts) // W37 (FABRIC_SOOT); W40 C5 (waverley-fabric-w40.ts); W42 C5 (waverley-oldtown-w42.ts)
 const omitted=new Set(options.omitBuildingIds??[]),buildingIds:string[]=[],heightBasis={OSM:0,LiDAR:0,ASSUMED:0};
 // W18 C5 (OLD_TOWN_TIERS): a tiered block drawn as its two tiers, each its own plan and LiDAR level, under the block's id
 const tierOf=new Map<object,{top:number;first:boolean}>();
 const court55=new Map<object,readonly Pt[]>(); // W55: a cut block's court range, its whole outline (its RIDGE_HEADS edges)
 const lotOf=new Map<object,{lot:LeithLot;k:number}>(); // W34 (LEITH_LOTS)
 const heightOfBlock=(b:WaverleyData['buildings'][number])=>ridgeEave(b.id,waverleyHeight(b));
 const blocks=style||!ground.heightAt?city.buildings:city.buildings.flatMap(b=>{
  const L=omitted.has(b.id)?undefined:leithLots(b);if(L){const top=ground.rangeUnder(b.outer,4).min+waverleyHeight(b).height;return L.map((p,k)=>{const q={...b,outer:p.ring};tierOf.set(q,{top:top-(p.lot?.drop??0),first:!k});if(p.lot)lotOf.set(q,{lot:p.lot,k:p.k});return q;});}
  const W=omitted.has(b.id)?undefined:oldTownLotsW55(b);if(W){const top=ground.rangeUnder(b.outer,4).min+heightOfBlock(b).height;return W.map((p,k)=>{const q={...b,id:p.id,outer:p.outer,holes:p.holes??[],tags:p.tags??b.tags};tierOf.set(q,{top:top+p.step,first:!k});if(p.holes)court55.set(q,b.outer);return q;});} // W55 C5 (waverley-oldtown-w55.ts)
  const M=MID_ROOFS[b.id];if(M)return [{...b,outer:b.outer.filter((_,i)=>!M.drop.includes(i)),holes:M.solid?[]:b.holes}]; // W34
  if(sahAttic(b.id))return [{...b,height:SAH.height}]; // W35 (SAH)
  const t=omitted.has(b.id)?undefined:oldTownTiers(b,ground.rangeUnder(b.outer,4).min,ground.heightAt!);
  return t?t.map((p,k)=>{const q={...b,outer:p.outer,holes:[]};tierOf.set(q,{top:p.top,first:!k});return q;}):[hubPinnacle(b)];}); // W30 (HUB)
 const heightOf=(b:WaverleyData['buildings'][number]):ReturnType<typeof cityHeight>=>{const t=tierOf.get(b);return t?{height:t.top-ground.rangeUnder(b.outer,4).min,basis:'LiDAR'}:ridgeEave(b.id,waverleyHeight(b));}; // W30 (RIDGE_EAVES)
 // W7 (PARTY_WALL): each drawn block's outline and eave, so a wall on a neighbour's outline that rises no higher than its eave is left out
 const party=style?undefined:new PartyWalls(blocks.filter(b=>!omitted.has(b.id)).map(b=>{const base=ground.rangeUnder(b.outer,4).min,h0=heightOf(b),h=!style&&castleSeated(centre([...b.outer]))?castleSeat(h0,ground.rangeUnder(b.outer,4)):h0,old=inOldTown(centre([...b.outer]))&&!gardenPavilion(b,h.height);
  return {id:b.id,ring:b.outer,eave:b.minHeight>0?-Infinity:(r=>lotOf.get(b)?r.top-lotOf.get(b)!.lot.rise:MID_ROOFS[b.id]?r.top-MID_ROOFS[b.id].rise:roofStorey(b.id)&&r.shape==='flat'&&ringInset(b.outer,ROOF_STOREY.rise/Math.tan(ROOF_STOREY.pitchDeg*Math.PI/180))?r.top-ROOF_STOREY.rise:r.eave)(roofPlan({...b,height:h.height},base,old?roofVariety(b.id):undefined))};})); // W28 (ROOF_STOREY)
 let prevLot:{at:(x:number,z:number)=>number;top:number;eave:number}|undefined;
 for(const b of blocks){
  if(omitted.has(b.id))continue;
  const tier=tierOf.get(b);if(!tier||tier.first)buildingIds.push(w55Block(b.id));
  const h0=(style?.height??heightOf)(b);if(!tier||tier.first)heightBasis[h0.basis]++;
  // W14 pass 2: a vault stands its CALTON_TOMBS.vault over the highest ground under it (own capture: seated on its lowest, the bank in
  // front of it hid it from Calton Hill)
  const h=!style&&caltonTomb(b)&&b.id!==CALTON_TOMBS.hume?(()=>{const r=ground.rangeUnder(b.outer,1);return {...h0,height:h0.height+r.max-r.min};})():!style&&castleSeated(centre([...b.outer]))?castleSeat(h0,ground.rangeUnder(b.outer,4)):h0; // wave 17 C1 (castleSeat)
  const pavilion=!style&&gardenPavilion(b,h.height),tomb=!style&&caltonTomb(b),ruin=!style&&(roofless(b)||tomb);
  const oldTown=!style&&inOldTown(centre([...b.outer]))&&!pavilion,variety=oldTown?roofVariety(b.id):undefined;
  const base=ground.rangeUnder(b.outer,caltonTomb(b)?1:4).min,plan=roofPlan({...b,height:h.height,tags:ruin||(!style&&!!MID_ROOFS[b.id])||(!style&&(MODERN_GLASS.flat as readonly string[]).includes(b.id))?{...b.tags,'roof:shape':'flat'}:b.tags},base,variety??(style?undefined:nearDormers(b.id)));
  // W28 C5 (ROOF_STOREY): a flattened block with a roof storey takes a slate slope from every wall head up to a lead platform
  const lot=lotOf.get(b),mid=style?undefined:MID_ROOFS[b.id],storeyIn=!style&&!lot&&plan.shape==='flat'&&(roofStorey(b.id)||mid&&!mid.flat)?ringInset(b.outer,mid?mid.inset:ROOF_STOREY.rise/Math.tan(ROOF_STOREY.pitchDeg*Math.PI/180)):undefined;
  const lr=lot?lotRoof(b.outer,lot.lot,plan.top):undefined;if(lr){plan.shape='planes';plan.at=lr.at;plan.eave=lr.eave;plan.creases=lr.creases;} // W34 (LEITH_LOTS)
  if(mid?.flat&&plan.shape==='flat'){plan.eave=plan.top-=mid.rise;const e=plan.eave;plan.at=()=>e;} // W34 (MID_ROOFS)
  if(storeyIn){plan.eave=plan.top-(mid?mid.rise:ROOF_STOREY.rise);plan.at=mid?storeyRoofAt(cleanRing(b.outer),plan.eave,mid.rise,mid.inset):storeyRoofAt(cleanRing(b.outer),plan.eave);}
  const {color:blockColor,roofColor}=cityBlockColours(b.id),stone=style?undefined:waverleySandstone(b.id);
  const castle=!style&&inCastle(centre([...b.outer])),tone=castle?CASTLE_TONE.walls:ruin&&!tomb?RUIN.tone:[1,1,1];
  const lift=oldTown?OLD_TOWN_ROOF.tone[0]+(OLD_TOWN_ROOF.tone[1]-OLD_TOWN_ROOF.tone[0])*((mixedHash(b.id)>>>4)%11)/10:1;
  let area=0;{const r=b.outer;for(let i=0;i<r.length;i++){const p=r[i],q=r[(i+1)%r.length];area+=p[0]*q[1]-q[0]*p[1];}area=Math.abs(area)/2;}
  const plain=style?b.minHeight>0||area<PLAIN_AREA||PLAIN_KINDS.has(b.tags.building??b.tags['building:part']??''):plainBlock(b,h)&&!sahAttic(b.id);
  // W5 C5: the block's own tone (CITY_BANDS), whole (cityToned)
  const hashedBand=cityBandTone(b.id,!style&&cityToned(b)),band0=oldTownBand(b.id,hashedBand,oldTown&&!castle),bs=hashedBand.map(v=>1+(v-1)*CITY_BANDS.slate); // W17: OLD_TOWN_SOOT re-tones the stone, not the slates
  // W11: the wall's stone and band lifted to STONE_FLOOR, or a modern block's pale stone (MODERN_STONE)
  const modern=!!stone&&modernBlock(b),band=stone?flooredBand(stone,band0):band0,sb:readonly number[]=stone?(modern?w40ModernStone(MODERN_STONE.rgb,mixedHash(b.id),b.id) /* W40 C4 (WAVERLEY_W40_MODERN) */:b.id===CALTON_ROAD_BLOCK.id?CALTON_ROAD_BLOCK.stone:sliverBlock(b,h)?SLIVER.stone:namedCool(weatheredStone([stone[0]*band[0],stone[1]*band[1],stone[2]*band[2]],b.id),b.id)):[1,1,1];
  const R=CASTLE_RUBBLE.walls,color:Rgb=castle&&stone?[blockColor[0]*R[0],blockColor[1]*R[1],blockColor[2]*R[2]]:stone?[blockColor[0]*sb[0]*tone[0]*lift,blockColor[1]*sb[1]*tone[1]*lift,blockColor[2]*sb[2]*tone[2]*lift]:blockColor;
  {const w32=castle||!stone?undefined:w55Tone(b.id)??ridgeTone(b.id),g=!w32&&oldTown&&!castle&&!modern&&!plain&&!ruin&&stone&&b.id!==CALTON_ROAD_BLOCK.id,k=g?oldTownGrime(b.id,[sb[0]*lift,sb[1]*lift,sb[2]*lift]):1,hue=!g?[1,1,1]:k===OLD_TOWN_GRIME.cream?OLD_TOWN_GRIME.buff:OLD_TOWN_GRIME.cold;color[0]*=k*hue[0];color[1]*=k*hue[1];color[2]*=k*hue[2];if(w32)for(let c=0;c<3;c++)color[c]*=w32[c];}{const g=style||!stone?undefined:rightGroup(b.id);if(g){const l=lumOf(color),t=color.map((v,c)=>(l+(v-l)*g.sat)*g.tint[c]),k=l/lumOf(t);for(let c=0;c<3;c++)color[c]=t[c]*k;}} // W32 C5 (RIDGE_W32): the ridge comb's own grime and hue // W27: the hue split (OLD_TOWN_GRIME.buff, .cold) // W26 pass 2 (OLD_TOWN_GRIME)
  if(!style){const sah=sahPart(b.id)||b.id===SAH.school,sat=sah?SAH.sat:SAH.grey[b.id];if(sat!==undefined){const l=lumOf(color),k=sahAttic(b.id)?SAH.attic:sah?SAH.tone:1;for(let c=0;c<3;c++)color[c]=(l+(color[c]-l)*sat)*k*(sah?1:SAH.cool[c]);}} // W35 (SAH)
  if(!style&&hubTower(b))for(let c=0;c<3;c++)color[c]*=HUB.tone; // W30 C1 (HUB)
  const slates:Rgb=castle?[roofColor[0]*CASTLE_TONE.roof[0],roofColor[1]*CASTLE_TONE.roof[1],roofColor[2]*CASTLE_TONE.roof[2]]:[roofColor[0]*bs[0],roofColor[1]*bs[1],roofColor[2]*bs[2]];
  if(!style&&b.id===BANK_DOME_W55.id)for(let c=0;c<3;c++)slates[c]*=BANK_DOME_W55.tone[c]; // W55 C5
  if(!style&&sahAttic(b.id))for(let c=0;c<3;c++)slates[c]*=SAH.roof[c]; // W35: the attic's green-grey roof
  // One foundation plane, ASSUMED 0.15m rendering sink. Elevated OSM parts keep their real
  // min_height void; terrain never pulls individual wall corners into shards.
  const lot55=!style&&b.id.includes('~')&&plan.shape==='planes',taken55:{x:number;z:number}[]=[]; // W55 C5
  const planes=plan.shape==='planes',outer=planes?withCreases(b.outer,plan.creases):b.outer,holes=planes?b.holes.map(h=>withCreases(h,plan.creases)):b.holes;
  const wallFrom=buildings.positions.length,wallBatch=plain?plainWalls:buildings,partyFrom=wallBatch.indices.length;
  walls(wallBatch,!style&&!plain&&!modern?lotRing(outer,b.id):outer,holes,()=>b.minHeight?base+b.minHeight:base-.15,planes&&!lot55?plan.at:()=>plan.eave,color);
  if(party)party.cull(wallBatch,partyFrom,b.id);
  // W13 C4: the Calton Road block's corner turret (CALTON_ROAD_BLOCK), windowed with the walls
  const turret=!style&&b.id===CALTON_ROAD_BLOCK.id?(()=>{const T=CALTON_ROAD_BLOCK;return Array.from({length:T.sides},(_,k)=>[T.at[0]+T.r*Math.cos(k*2*Math.PI/T.sides),T.at[1]+T.r*Math.sin(k*2*Math.PI/T.sides)] as Pt);})():undefined;
  const turretBand=wallBatch.uvs.length; // the windowed top storey's faces follow (main's blind shaft goes to plainWalls)
  if(turret){const top=plan.eave+CALTON_ROAD_BLOCK.over,cut=top-CALTON_ROAD_BLOCK.windowed,p0=plainWalls.positions.length,w0=wallBatch.positions.length;{const B=CALTON_ROAD_BLOCK.blind;walls(plainWalls,turret,[],()=>base-.15,()=>cut,[color[0]*B[0],color[1]*B[1],color[2]*B[2]]);}walls(wallBatch,turret,[],()=>cut,()=>top,color);
   roundTurret(plainWalls,p0,TURRET_SHAFT_SHADE);roundTurret(wallBatch,w0);}
  // W8 C5: the block's own window rhythm (FACADE_RHYTHM), its bay width and storey height, the grid shifted along the wall
  // W12 C5: each wall face its own rhythm (FACADE_LOTS), four vertices (eight UV numbers) a face; a modern block keeps one
  // W14 pass 3: each face's grid fitted between its sill anchor (the ground at the face, or a shopfront's top) and its eave (FACE_GRID)
  const wallFoot=b.minHeight?base+b.minHeight:base-.15,shopBlock=plan.eave-base>=SHOP_BAND.minWall;
  const lotFrom=wallFrom/3,lots:number[]=new Array(Math.max(0,buildings.positions.length/3-lotFrom)*3).fill(1);
  const ages:number[]=Array.from({length:Math.max(0,buildings.positions.length/3-lotFrom)*3},(_,q)=>FACADE_AGE.off[q%3]); // W26 C5 (FACADE_AGE): each vertex its face's top, soot and id // W20 C5 (FACADE_WINDOWS): each vertex its face's window size
  const attics:number[]=new Array(Math.max(0,buildings.positions.length/3-lotFrom)).fill(0),attic=oldTown&&!castle&&!modern&&!turret&&plan.shape!=='flat'&&!roofStorey(b.id)&&!lot55&&atticBlock(b.id); // W29 C5 (ATTIC; pass 2: never under a flat roof's parapet)
  let atticTop=-Infinity;
  let levelTop=Infinity;if(b.id===CALTON_ROAD_BLOCK.id)for(let i=wallFrom/3*2;i<buildings.uvs.length;i+=8){const k=i/2*3;levelTop=Math.min(levelTop,buildings.positions[k+7],buildings.positions[k+10]);} // W28: its lowest wall head
  if(!style&&!plain)for(let i0=wallFrom/3*2,i=i0;i<buildings.uvs.length;i+=8){const face=lr&&Math.abs(buildings.positions[i/2*3+7]-lr.eave)<1e-6&&Math.abs(buildings.positions[i/2*3+10]-lr.eave)<1e-6?lot!.k:Math.floor((i-i0)/8),level=b.id===CALTON_ROAD_BLOCK.id&&Math.min(buildings.positions[i/2*3+7],buildings.positions[i/2*3+10])<levelTop+.5,r=facadeRhythm(level?`${b.id}#4`:modern||!face?b.id:`${b.id}#${face}`,oldTown),k=i/2,P=buildings.positions; // W28 (CALTON_ROAD_LEVEL)
   const ends:Pt[]=[[P[k*3],P[k*3+2]],[P[k*3+3],P[k*3+5]]],mid:Pt=[(ends[0][0]+ends[1][0])/2,(ends[0][1]+ends[1][1])/2];
   const ground=b.minHeight||level?(b.minHeight?wallFoot:base):Math.max(base,...(foot?ends.map(foot):[base]));
   // the shopBand rule's own test for a shop street at this face (its midpoint, half a metre out)
   const len=Math.hypot(ends[1][0]-ends[0][0],ends[1][1]-ends[0][1]),n:Pt=len?[(ends[1][1]-ends[0][1])/len,-(ends[1][0]-ends[0][0])/len]:[0,0];
   const shop=!b.minHeight&&!level&&shopBlock&&ground+SHOP_BAND.height<=plan.eave-3&&Math.min(streets.kerb([mid[0]+n[0]*.5,mid[1]+n[1]*.5]),streets.kerb([mid[0]-n[0]*.5,mid[1]-n[1]*.5]))<=SHOP_BAND.reach;
   // W15 (landing scorer, w14 p3: in wv-roof-from-north-bridge, x 26-116, y 377-384, way/70826506's top windows squashed to ~5 px under
   // the eave): a face under a LiDAR-planes roof stands to plan.at, over plan.eave, so its grid is fitted to its own top (the lower corner)
   const top=level?levelTop:Math.min(P[k*3+7],P[k*3+10]); // W28: the Calton Road block's faces fitted to its lowest wall head, one grid round it
   // W16 p2 (landing scorer, w16 oldtown p1: wv-north-bridge-west x 1215-1270, y 60-72, a tower's row over a 20 m deep lower block read half
   // height, hidden from below by the block's roof edge): pass 1 re-fitted 2,531 faces' storeys over a neighbour's roof; a re-fit moves rows
   // but cannot make one row stone, and seen from below the roof in front hides the row it lifted. Each face keeps its ground anchor
   const anchor=shop?ground+SHOP_BAND.height:ground,g=faceGrid(top-anchor,r.v);
   let c=faceCols(len,r.u); // W15 pass 2 (FACE_COLS): whole bays across the face, stone at its corners
   if(b.id===BLIND_FACE.id&&face===BLIND_FACE.face){const M=FACADE_RHYTHM.map[0],u=Math.min(r.u,(M-(FACADE_GLASS.stone[1]-FACADE_GLASS.stone[0])*M-2*FACE_COLS.frame)/len);c={u,shift:-len*u/2};} // W34
   if(b.id===BLIND_W55.id&&face===BLIND_W55.face){const u=2*GABLE_W55.pier/len;c={u,shift:-len*u/2};} // W55 C5
   if(modern&&modernGlass(b.id)&&plan.shape==='flat'){const G=MODERN_GLASS;for(let q=0;q<4;q++){lots[(k-lotFrom+q)*3]=G.width;lots[(k-lotFrom+q)*3+1]=G.height;lots[(k-lotFrom+q)*3+2]=G.glass;}} // W21 C5 (MODERN_GLASS)
   if(!modern&&!castle&&!(turret&&i>=turretBand)){const [fw,fh,fg]=facadeWindows(level?`${b.id}#2`:modern||!face?b.id:`${b.id}#${face}`,oldTown),narrow=len<FACADE_RHYTHM.map[0]/r.u*FACE_COLS.narrow,fit=rightLot(b.id)?Math.min(1,c.u/r.u):1; // W33: a RIGHT_W33 lot's sash keeps its width where its bay is stretched to fit the face (own capture f3: landscape panes, wv-balmoral-east-end x 98-120, y 600-690)
   
    for(let q=0;q<4;q++){lots[(k-lotFrom+q)*3]=fit<1?Math.max(FACADE_WINDOWS.old.width[0],fw*fit):narrow?Math.min(1,fw):fw;lots[(k-lotFrom+q)*3+1]=fh;lots[(k-lotFrom+q)*3+2]=fg;}}
   // W18 C5 (OLD_TOWN_FACES): an Old Town face's own brightness
   // keyed by the mapped outline's edge the face stands on, and on an edge of FACADE_LOTS.min or more by 12 m along it, so a crease's
   // cut never splits one wall's tone at the ridge line
   if(faceToned(b.id,oldTown)&&!castle&&!modern&&!turret){const R0=b.outer;let j=0,bd=Infinity,along=0; // W31 (FACE_TONES): the named blocks too
    for(let e=0;e<R0.length;e++){const p0=R0[e],p1=R0[(e+1)%R0.length],dx=p1[0]-p0[0],dz=p1[1]-p0[1],L2=dx*dx+dz*dz||1,tt=Math.max(0,Math.min(1,((mid[0]-p0[0])*dx+(mid[1]-p0[1])*dz)/L2)),d=Math.hypot(mid[0]-p0[0]-tt*dx,mid[1]-p0[1]-tt*dz);
     if(d<bd){bd=d;j=e;along=Math.sqrt(L2)>=FACADE_LOTS.min?Math.floor(tt*Math.sqrt(L2)/12):0;}}
    const t=rightLot(!face?b.id:`${b.id}#${face}`)?.tone??faceTone(b.id,j,along); // W31: OLD_TOWN_FACES.tone to FACE_TONES.tone; W33 (RIGHT_W33): a right-group lot's own
    for(let q=k*3;q<k*3+12;q++)buildings.colors[q]*=t;}
   if(turret&&i>=turretBand){const M=FACADE_RHYTHM.map,T=CALTON_ROAD_BLOCK,cut=top-T.windowed,st=T.windowed/(1+EAVE_HEAD.at),f=(i-turretBand)/8,half=f%2;
    // W16 (ROOF_JUNCTION; landing scorer, w15 oldtown p3: the turret's left window ran into its block's roof, wv-calton-hill-from-north-bridge
    // x 647-653, y 490-510, d2 x 137-143, y 391-411): its top storey is one row, its facets taken in pairs, each pair one bay with its window
    // over the shared corner; a bay whose window's foot (its surround under the glass) the block's roof stands over, just outside the
    // turret (ROOF_JUNCTION.along, .reach), is stone. Facets 0.94 m: a pair is one FACE_COLS narrow face
    const pair=half?[ends[0],ends[1]]:[ends[1],ends[0]],ctr=pair[0],out=(q:Pt,e:number=ROOF_JUNCTION.out):Pt=>{const dx=q[0]-T.at[0],dz=q[1]-T.at[1],l=Math.hypot(dx,dz)||1;return [q[0]+dx/l*e,q[1]+dz/l*e];};
    const sill=cut+(FACADE_GLASS.stone[2]*st)-FACE_COLS.frame,tg=(():Pt=>{const dx=ctr[0]-T.at[0],dz=ctr[1]-T.at[1],l=Math.hypot(dx,dz)||1;return [-dz/l,dx/l];})(),pts=ROOF_JUNCTION.along.flatMap(d=>ROOF_JUNCTION.reach.map(e=>out([ctr[0]+tg[0]*d,ctr[1]+tg[1]*d],e))).filter(q=>inside(q,b.outer)),roof=Math.max(-Infinity,...pts.map(q=>plan.at(q[0],q[1])));
    const pier=M[0]-(FACADE_GLASS.stone[1]-FACADE_GLASS.stone[0])*M[0]-2*FACE_COLS.frame,ru=facadeRhythm(b.id,oldTown).u,cu=roof<sill?faceCols(2*len,ru):{u:Math.min(ru,pier/(2*len)),shift:-len*Math.min(ru,pier/(2*len))};
    for(let j=i;j<i+8&&j<buildings.uvs.length;j+=2){buildings.uvs[j]=buildings.uvs[j]*cu.u+cu.shift+half*len*cu.u;buildings.uvs[j+1]=buildings.uvs[j+1]*M[1]/st;}continue;}
   for(let j=i;j<i+8&&j<buildings.uvs.length;j+=2){buildings.uvs[j]=buildings.uvs[j]*c.u+c.shift;buildings.uvs[j+1]=(buildings.uvs[j+1]-(anchor-wallFoot))*g.v+g.shift;}
   if(!modern&&!castle){let tv=-Infinity;for(let j=i+1;j<i+8&&j<buildings.uvs.length;j+=2)tv=Math.max(tv,buildings.uvs[j]);const a=facadeAge(b.id,!face?b.id:`${b.id}#${face}`,tv);
    // W27 (STRING_COURSES): each vertex the top of its own upright edge (the vertex above or below it), so a cornice and the head's
    // soot follow a raked head along its slope, not the face's highest corner
    for(let q=0;q<4;q++){const vq=k+q;let top=tv;for(let r=0;r<4;r++){const vr=k+r;if(r!==q&&vr*2+1<buildings.uvs.length&&Math.abs(P[vq*3]-P[vr*3])+Math.abs(P[vq*3+2]-P[vr*3+2])<1e-6){top=Math.max(buildings.uvs[vq*2+1],buildings.uvs[vr*2+1]);break;}}
     ages.splice((k-lotFrom+q)*3,3,top,a[1],a[2]);}
    atticTop=Math.max(atticTop,tv);
    if(attic&&tv>=ATTIC.minFace*CITY_TEXTURES.stone.tile[1]&&Math.abs(P[k*3+7]-P[k*3+10])<ATTIC.level*len)for(let q=0;q<4;q++)attics[k-lotFrom+q]=1;}}
  if(atticTop<ATTIC.minStoreys*CITY_TEXTURES.stone.tile[1])attics.fill(0); // pass 2: the block's height decides, so its faces agree
  if(!style&&!plain&&!modern&&cityToned(b)&&area>=FRONTAGE_RUNS.area)frontageRuns(buildings,wallFrom/3,b.id,b.outer,band,stone!,oldTown&&!castle); // the mapped outline: a crease never starts a run
  if(lot55&&!plain){const from=buildings.indices.length;lotGablesW55(buildings,{from:lotFrom,lots,ages,attics},plan,outer,FACADE_RHYTHM.map,FACADE_GLASS.stone);party?.cull(buildings,from,b.id);} // W55 C5
  if(!style&&!plain){
   const phase=cityBlockHash(b.id)*0.61803398875, seed=phase-Math.floor(phase);
   const windowProfile=b.id===EAST_STATION_OFFICE?2:Number(b.id===WEST_STATION_OFFICE);
   for(let i=wallFrom;i<buildings.positions.length;i+=3)wallWindowData.push(seed,windowProfile);
   fabricLot.push(...lots);
   fabricAge.push(...ages);
   fabricAttic.push(...attics);
  }
  const roofFrom=buildingTops.colors.length;
  if(ruin&&!tomb){const k0=plainWalls.colors.length;fillSurface(plainWalls,b.outer,b.holes,()=>plan.eave);for(let i=k0;i<plainWalls.colors.length;i+=3)plainWalls.colors.splice(i,3,...color);} // W12: a ruin's top is its stone, not slates
  else if(tomb)tombEntablature(plainWalls,b.outer,plan.eave,color); // W14 C5 (CALTON_TOMBS): its cornice is its top
  else if(storeyIn)ringRoof(buildingTops,b.outer,storeyIn,plan.eave,plan.top); // W28 (ROOF_STOREY)
  else if(planes)roofSurface(buildingTops,b.outer,b.holes,plan);
  else{fillSurface(buildingTops,b.outer,b.holes,()=>plan.eave);if(plan.shape!=='flat')roofPeak(buildingTops,b.outer,plan);}
  if(oldTown&&!castle&&!ruin&&plan.shape==='flat'&&!b.minHeight&&area>=PARAPET.minArea)parapet(plainWalls,b.outer,plan.eave,color,party,b.id); // W14 C5 (PARAPET)
  let coneFrom=0,coneTo=0;
  if(turret){const T=CALTON_ROAD_BLOCK,e=plan.eave+T.over,f=(T.r+T.flare)/T.r,cone=turret.map(p=>[T.at[0]+(p[0]-T.at[0])*f,T.at[1]+(p[1]-T.at[1])*f] as Pt);const c0=buildingTops.count;roofPeak(buildingTops,cone,{...plan,shape:'pyramid',eave:e,top:e+T.cap});roundCone(buildingTops,c0,e,e+T.cap);coneFrom=c0;coneTo=buildingTops.count; // W28 (TURRET_CONE)
   // W27: the cone's eave stands `flare` m out of the shaft; its soffit closes it from below
   for(let k=0;k<turret.length;k++){const j=(k+1)%turret.length;buildingTops.quadUV([turret[k][0],e,turret[k][1]],[turret[j][0],e,turret[j][1]],[cone[j][0],e,cone[j][1]],[cone[k][0],e,cone[k][1]],undefined,[0,-1,0]);}}
  // slates vary a little block to block (ASSUMED, R-wv3-c: weathered grey slate, some darker, some bluer)
  const flatTone=!style&&!castle&&plan.shape==='flat'&&!storeyIn?FLAT_ROOF.tone:1; // W12 C5: flat roofs paler than slate (FLAT_ROOF)
  const roofKind=oldTown&&!castle?oldTownRoofTone(b.id):1;if(roofKind!==1)for(let c=0;c<3;c++)slates[c]*=roofKind*OLD_TOWN_ROOF_TONES.neutral[c]; // W27 C5 (OLD_TOWN_ROOF_TONES)
  for(let i=roofFrom;i<buildingTops.colors.length;i+=3){const lead=oldTown&&!castle&&planes&&buildingTops.normals[i+1]>OLD_TOWN_ROOF_TONES.level?OLD_TOWN_ROOF_TONES.lead:[1,1,1];
   buildingTops.colors[i]*=slates[0]*flatTone*lead[0];buildingTops.colors[i+1]*=slates[1]*flatTone*lead[1];buildingTops.colors[i+2]*=slates[2]*flatTone*lead[2];}
  for(let v=coneFrom;v<coneTo;v++)for(let k=0;k<3;k++)buildingTops.colors[v*3+k]*=TURRET_CONE.lift; // W28 C4: the turret's slate lifted (TURRET_CONE)
  const gablets=oldTown&&!castle&&!modern&&!plain&&!ruin&&!b.minHeight?oldTownGablets(b.id,plan,outer,holes,party):[]; // W19 (OLD_TOWN_GABLETS)
  const near55=!style&&nearW55(b.id),stacks55:{x:number;z:number}[]=[]; // W55 C5
  if(!pavilion&&!ruin)for(const [k,c]of plan.chimneys.entries()){ // stacks are plain ashlar, not windowed fabric
   if(style){chimney(plainWalls,c,plan.u,plan.eave,color,variety?.stack);continue;}
   // W7 C5 (STACKS): each stack its own length, height and place along the ridge, some left out, some with a row of pots
   const h=mixedHash(`${b.id}#${k}`),f=(sh:number)=>((h>>>sh)%1000)/1000,base=variety?.stack??CHIMNEY;if(f(0)<(variety?OLD_TOWN_STACKS.skip:STACKS.skip))continue;
   const inner=k>0&&k<plan.chimneys.length-1,sr=stackRhythm(b.id,k); // W26 C5 (STACK_RHYTHM): an Old Town stack's height in tiers, its width, place and stone its own
   const size={along:base.along,across:base.across*(variety?sr.across:STACKS.across[0]+(STACKS.across[1]-STACKS.across[0])*f(10)),above:base.above*(variety?sr.above:STACKS.above[0]+(STACKS.above[1]-STACKS.above[0])*f(20))};
   if(!style&&b.id.includes('~')){size.across*=OLD_TOWN_W55.stack.across;size.above*=OLD_TOWN_W55.stack.above;} // W55
   const sh=variety&&inner?sr.shift*variety.chimneySpacing:(f(5)-.5)*2*STACKS.shift,at={x:c.x+plan.u[0]*sh,z:c.z+plan.u[1]*sh,y:c.y};
   const s55=lot55?lotStackW55(plan,at,size.across,taken55):undefined;if(lot55){if(!s55)continue;at.x=s55.x;at.z=s55.z;at.y=s55.y;}
   const st=variety?sr.tone:1;
   chimney(plainWalls,at,plan.u,s55?.foot??plan.eave,variety?[color[0]*st,color[1]*st,color[2]*st]:color,size);
   if(near55){stacks55.push(at);nearStackW55(plainWalls,b.id,at,plan.u,at.y+size.above,size,color);continue;}
   const row55=(POT_ROWS.ids as readonly string[]).includes(w55Block(b.id)); // W55 C5: a cut block's lots keep its pot rows, on every stack (their stacks are fewer and slimmer)
   if((row55&&lot55)||f(15)<(variety?OLD_TOWN_STACKS.pots:STACKS.pots)){const P=STACKS.pot,top=at.y+size.above;
    if(nearPots(at)){const N=NEAR_POTS,v:Pt=[-plan.u[1],plan.u[0]],pc:Rgb=[color[0]*N.tone[0],color[1]*N.tone[1],color[2]*N.tone[2]],n=Math.max(2,Math.floor(size.across*P.row/(N.can+N.gap)));
     // W22 (NEAR_POTS): a stone cope over the stack's head, then a row of separate cans
     chimney(plainWalls,{x:at.x,z:at.z,y:top+N.cope.height},plan.u,top-.05,[color[0]*N.cope.tone,color[1]*N.cope.tone,color[2]*N.cope.tone],{along:size.along+2*N.cope.out,across:size.across+2*N.cope.out,above:0});
     for(let i=0;i<n;i++){const a=size.across*P.row*((i+.5)/n-.5);chimney(plainWalls,{x:at.x+v[0]*a,z:at.z+v[1]*a,y:top+N.cope.height},plan.u,top+N.cope.height-.05,pc,{along:N.can,across:N.can,above:P.height});}}
    else if(row55){const Q=POT_ROWS,v:Pt=[-plan.u[1],plan.u[0]],pc:Rgb=[color[0]*Q.tone[0],color[1]*Q.tone[1],color[2]*Q.tone[2]],n=Math.max(2,Math.min(Q.max,Math.floor(size.across*P.row/(Q.can+Q.gap))));
     for(let i=0;i<n;i++){const a=size.across*P.row*((i+.5)/n-.5),hh=Q.height*(1+((mixedHash(`${b.id}#${k}#pot${i}`)>>>6)%1000/1000-.5)*2*Q.vary);chimney(plainWalls,{x:at.x+v[0]*a,z:at.z+v[1]*a,y:top},plan.u,top-.05,pc,{along:Q.can,across:Q.can,above:hh});}} // W26 pass 2 (POT_ROWS)
    else{const st=nearPots(at,NEAR_POTS.stone),tn=st?[NEAR_POTS.cope.tone,NEAR_POTS.cope.tone,NEAR_POTS.cope.tone]:P.tone;chimney(plainWalls,{x:at.x,z:at.z,y:top},plan.u,top-.05,[color[0]*tn[0],color[1]*tn[1],color[2]*tn[2]],{along:P.side,across:size.across*P.row,above:P.height});}}}
  // W18 (NEAR_DORMERS): the near houses' gable ends crow-stepped too (R-wv3-c2; own capture p3: visible at panorama x 760-790, y 450-470)
  // W27 C5 (CREST_CROW): the crest blocks (OLD_TOWN_GABLETS.ids, the panorama's roofline) crow-step every gable end they have
  if((variety&&(((mixedHash(b.id)>>>23)%100)/100<CROW_SHARE||CREST_CROW&&(OLD_TOWN_GABLETS.ids as readonly string[]).includes(b.id))||!style&&!!nearDormers(b.id))&&plan.chimneys.length&&!plain)crowSteps(plainWalls,plan,b.outer,color);
  // W19 C5 (OLD_TOWN_GABLETS): wall-head gables; a dormer within reach of one gives way
  // own capture p1b (panorama x 147-187, y 400-404): a gable's little roof in the slates read as black slashes between the heads, seen
  // near edge-on: it is drawn in the ashlar at OLD_TOWN_GABLETS.roof of the stone, a stone-capped head (own capture p2: toned stone on the
  // slates' dark map still read black, panorama x 147-187, y 400-404, wv-north-bridge-west x 826-855, y 128-150)
  // landing scorer (w19 oldtown2 p1): the copes read neutral grey (43,45,46 against the wall's 4d,4a,42): warmed by `warm` to the stone
  const gr=OLD_TOWN_GABLETS.roof,gw=OLD_TOWN_GABLETS.warm;for(const g of gablets){gablet(plainWalls,plainWalls,g,plan.at,color,[color[0]*gr*gw[0],color[1]*gr*gw[1],color[2]*gr*gw[2]]);
   // OLD_TOWN_GABLETS.stack: a head stack, broad along the wall, standing `above` m over the gable's apex (landing scorer, w19 oldtown3
   // p1: a stack rising from the head's shoulders to its block's stack height over the apex stood 5-6 m, a chimney tower on the skyline,
   // wv-north-bridge-west x 823-850, y 53-108), its foot at the gable's rake under its ends, 5 cm behind the front, with a row of `pots`
   // separate pots (R-wv3-c2: a broad stack with a row of 3-6 cans). ASSUMED
   if(g.stack){const h=headStack(g),P=STACKS.pot,along=.9,at={x:g.x-g.n[0]*(along/2+.05),z:g.z-g.n[1]*(along/2+.05),y:h.top-1};
    const ht=headStackTone(g);chimney(plainWalls,at,g.n,h.foot,[color[0]*ht,color[1]*ht,color[2]*ht],{along,across:h.across,above:1});const t:Pt=[-g.n[1],g.n[0]],pc:Rgb=[color[0]*P.tone[0],color[1]*P.tone[1],color[2]*P.tone[2]];
    for(const a of h.pots)chimney(plainWalls,{x:at.x+t[0]*a,z:at.z+t[1]*a,y:h.top},g.n,h.top-.05,pc,{along:.25,across:.25,above:P.height*.8});}}
  // W33 C5 (RIDGE_HEADS): wall-head gables on the comb's boxes, each under a party-wall stack with separate pots
  if(!style&&RIDGE_HEADS.edges[w55Block(b.id)]&&(!b.id.includes('~')||court55.has(b)))for(const g of ridgeHeads(w55Block(b.id),plan,court55.get(b)??b.outer,b.holes)){if(court55.has(b)&&!inside([g.x-g.n[0]*.3,g.z-g.n[1]*.3],b.outer))continue;const hc:Rgb=[color[0]*RIDGE_HEADS.lift,color[1]*RIDGE_HEADS.lift,color[2]*RIDGE_HEADS.lift];gablet(plainWalls,g.depth?buildingTops:plainWalls,g,plan.at,hc,g.depth?[slates[0]*RIDGE_HEADS.slate,slates[1]*RIDGE_HEADS.slate,slates[2]*RIDGE_HEADS.slate]:[color[0]*gr*gw[0],color[1]*gr*gw[1],color[2]*gr*gw[2]]);
   const S=RIDGE_HEADS.stack,Q=RIDGE_HEADS.pots,apex=g.y+g.height+g.gable,at={x:g.x-g.n[0]*(S.along/2+.05),z:g.z-g.n[1]*(S.along/2+.05),y:apex},t:Pt=[-g.n[1],g.n[0]],top=apex+S.above,pc:Rgb=[color[0]*Q.tone[0],color[1]*Q.tone[1],color[2]*Q.tone[2]];
   chimney(plainWalls,at,g.n,apex-Math.max(S.under,S.across/2*g.gable/g.hw),hc,S);
   for(let i=0;i<Q.n;i++){const k=S.across*((i+.5)/Q.n-.5);chimney(plainWalls,{x:at.x+t[0]*k,z:at.z+t[1]*k,y:top},g.n,top-.05,pc,{along:Q.can,across:Q.can,above:Q.height});}}
  if(style?.dormers!==false)for(const d of plan.dormers??[]){if(gablets.some(g=>Math.abs((d.x-g.x)*g.n[1]-(d.z-g.z)*g.n[0])<g.hw+DORMER.width/2+OLD_TOWN_GABLETS.clear&&Math.abs((d.x-g.x)*g.n[0]+(d.z-g.z)*g.n[1])<(g.depth||4)+1))continue;dormer(plainWalls,buildingTops,d,plan.at,color,!style&&!!nearDormers(b.id),!style&&(!!nearDormers(b.id)||gablets.length>0));} // W19 (landing scorer, w19 oldtown2 p3: a dormer roof by a gable read as a dark dot, wv-overview x 644, y 486): a gabled block's dormer roofs take the slates' map
  if(near55){nearRoofW55(plainWalls,plan,stacks55,q=>inside(q,b.outer));for(let i=roofFrom/3*2;i<buildingTops.uvs.length;i++)buildingTops.uvs[i]*=NEAR_W55.slate;} // W55 C5
  // W34 C5 (LEITH_LOTS): the lot's party-wall skew and mutual stack with the lot before it, and its dormers
  if(lr&&lot){const S=LEITH_LOTS.skew,st=RIGHT_W33.groups[0].stack,sc:Rgb=[color[0]*st[0],color[1]*st[1],color[2]*st[2]],r=b.outer,prev=prevLot;prevLot={at:plan.at,top:plan.top,eave:plan.eave};
   for(let i=roofFrom;i<buildingTops.colors.length;i++)buildingTops.colors[i]*=lot.lot.slate;
   const ends:[Pt,Pt,typeof prev][]=[];if(prev)ends.push([r[0],r[3],prev]);if(lot.k===LEITH_LOTS.lots.length-1)ends.push([r[1],r[2],undefined]);
   for(const [p,q,other] of ends){const l=Math.hypot(q[0]-p[0],q[1]-p[1]),e:Pt=[(q[0]-p[0])/l,(q[1]-p[1])/l],w:Pt=[lr.t[0]*S.half,lr.t[1]*S.half],shift=other?0:-S.half;
    const at=(d:number,f:(x:number,z:number)=>number)=>f(p[0]+e[0]*d,p[1]+e[1]*d),ys=[0,S.run].map(d=>{const a=at(d,plan.at),o=other?at(d,other.at):a;return {hi:Math.max(a,o)+S.over,lo:Math.min(a,o)-.1};});
    const P=(d:number,s:number,y:number):[number,number,number]=>[p[0]+e[0]*d+w[0]*(s+shift/S.half),y,p[1]+e[1]*d+w[1]*(s+shift/S.half)],uv:[number,number][]=[[0,0],[1,0],[1,1],[0,1]];
    plainWalls.poly([P(0,-1,ys[0].hi),P(0,1,ys[0].hi),P(S.run,1,ys[1].hi),P(S.run,-1,ys[1].hi)],uv,{facing:[0,1,0],color:sc});
    plainWalls.poly([P(0,-1,ys[0].lo),P(0,1,ys[0].lo),P(0,1,ys[0].hi),P(0,-1,ys[0].hi)],uv,{facing:[lr.out[0],0,lr.out[1]],color:sc});
    for(const s of [-1,1])plainWalls.poly([P(0,s,ys[0].lo),P(S.run,s,ys[1].lo),P(S.run,s,ys[1].hi),P(0,s,ys[0].hi)],uv,{facing:[lr.t[0]*s,0,lr.t[1]*s],color:sc});
    const d=S.run-.2+MUTUAL_STACK.across/2-1.4,top=Math.max(plan.top,other?.top??-Infinity),sx=other?0:-MUTUAL_STACK.along/2;
    mutualStack(plainWalls,p[0]+e[0]*d+lr.t[0]*sx,p[1]+e[1]*d+lr.t[1]*sx,e,Math.min(plan.eave,other?.eave??Infinity),top,sc);}
   for(let i=0;i<lot.lot.dormers;i++){const a=lr.len*(i+.5)/lot.lot.dormers,x=r[0][0]+lr.t[0]*a-lr.out[0],z=r[0][1]+lr.t[1]*a-lr.out[1];
    storeyDormer(buildings,plainWalls,buildingTops,{x,z,y:plan.at(x,z),n:lr.out},plan.at,color,[slates[0]*lot.lot.slate,slates[1]*lot.lot.slate,slates[2]*lot.lot.slate],{seed:cityBlockHash(b.id)*.61803398875%1,wallWindowData,fabricLot,fabricAge,fabricAttic});}}
  // W34 C5 (MID_ROOFS): the mid blocks' cornices, stacks and plant
  if(!style&&w51Cornice(b.id,b.height,sahPart(b.id)))cornice(plainWalls,b.outer,plan.eave,color,W51_SAH_CORNICE,false,w51Keep(b,blocks)); // W51 C4 (waverley-standrew-w51.ts)
  if(!style&&b.id===WAVERLEY_W53_ATTIC.id)w53Attic(plainWalls,buildingTops,b.outer,plan.eave,color,slates); // W53 C4 (waverley-standrew-w53.ts)
  if(mid&&(storeyIn||mid.flat)){if(mid.cornice)cornice(plainWalls,b.outer,plan.eave,color,mid.cornice,!!mid.flat);if(mid.cornice&&mid.balustrade)balustrade(plainWalls,b.outer,plan.eave+mid.cornice.over,color,mid.cornice.tone); // W36 (MID_BALUSTRADE)
   for(const [x,z,a] of mid.stacks)mutualStack(plainWalls,x,z,[Math.cos(a),Math.sin(a)],plan.eave,plan.top,color);
   for(const [x,z,a,long,deep,tall] of mid.attics??[]){const u:Pt=[Math.cos(a),Math.sin(a)],q=([[-1,-1],[1,-1],[1,1],[-1,1]] as const).map(([i,j])=>[x+u[0]*i*long/2-u[1]*j*deep/2,z+u[1]*i*long/2+u[0]*j*deep/2] as Pt),c0=buildingTops.colors.length;
    ringRoof(buildingTops,q,ringInset(q,tall)!,plan.eave,plan.eave+tall);for(let i=c0;i<buildingTops.colors.length;i++)buildingTops.colors[i]*=slates[(i-c0)%3];}
   // W35 C5 (both 27fa62cf city baselines: the mid hips "near-black"; MEASURED lit 38-46, turned from the sun 21-28, against walls of 76): slopes lifted, the more the further they turn from the noon sun (x .4, z .92 ASSUMED)
   if(mid.slate)for(let i=roofFrom;i<buildingTops.colors.length;i+=3){const N=buildingTops.normals;if(N[i+1]>.95)continue;const q=Math.max(0,Math.min(1,-(N[i]*.4+N[i+2]*.92)/Math.hypot(N[i],N[i+2]))),k=mid.slate[0]+(mid.slate[1]-mid.slate[0])*q;for(let c=0;c<3;c++)buildingTops.colors[i+c]*=k;}
   if(mid.lead&&storeyIn)roofLead(plainWalls,b.outer,storeyIn,plan.eave,plan.top);
   if(b.id===REGISTER_DOME.id)registerDome(plainWalls,plan.eave,color);
   for(const [x,z,a,long,deep,tall] of mid.plant)chimney(plainWalls,{x,z,y:plan.top},[Math.cos(a),Math.sin(a)],plan.top-.1,[color[0]*PLANT_TONE[0]*1.4,color[1]*PLANT_TONE[1]*1.5,color[2]*PLANT_TONE[2]*1.9],{along:long,across:deep,above:tall});}
  if(storeyIn&&!mid){const R=ROOF_STOREY,r=cleanRing(b.outer),inw=ringSide(r),sl=Math.tan(R.pitchDeg*Math.PI/180),back=DORMER.height/sl,hw=DORMER.width/2;
   // a rank of stacks along the platform's edge, every `stacks.spacing` m round it, on the edges that look toward the eye
   let run=R.stacks.spacing/2;for(let i=0;i<storeyIn.length;i++){const a=storeyIn[i],c=storeyIn[(i+1)%storeyIn.length],l=Math.hypot(c[0]-a[0],c[1]-a[1]),t:Pt=[(c[0]-a[0])/(l||1),(c[1]-a[1])/(l||1)],o:Pt=[t[1]*inw,-t[0]*inw];
    for(;run<l;run+=R.stacks.spacing){if(o[0]*R.toward[0]+o[1]*R.toward[1]<0)continue;const k=mixedHash(`${b.id}#storey${i}.${Math.round(run)}`),above=R.stacks.above[0]+(R.stacks.above[1]-R.stacks.above[0])*((k>>>5)%1000)/999;
     chimney(plainWalls,{x:a[0]+t[0]*run,z:a[1]+t[1]*run,y:plan.top},t,plan.eave,rightGroup(b.id)===RIGHT_W33.groups[0]?[color[0]*RIGHT_W33.groups[0].stack[0],color[1]*RIGHT_W33.groups[0].stack[1],color[2]*RIGHT_W33.groups[0].stack[2]]:color,{along:R.stacks.along,across:R.stacks.across,above},[-o[0],-o[1]]);} // its platform side, never seen, left open
    run-=l;}
   // a row of dormers on each wall's slope that looks toward the eye, every `dormers.spacing` m, wholly on that one slope
   for(let i=0;i<r.length;i++){const a=r[i],c=r[(i+1)%r.length],l=Math.hypot(c[0]-a[0],c[1]-a[1]),t:Pt=[(c[0]-a[0])/(l||1),(c[1]-a[1])/(l||1)],o:Pt=[t[1]*inw,-t[0]*inw];if(o[0]*R.toward[0]+o[1]*R.toward[1]<R.cos||Math.hypot(a[0]-R.dormers.eye[0],a[1]-R.dormers.eye[1])>R.dormers.reach)continue;
    const n=Math.floor((l-2*R.dormers.setback-DORMER.width)/R.dormers.spacing);
    for(let q=0;q<=n&&n>=0;q++){const e=l/2+(q-n/2)*R.dormers.spacing,x=a[0]+t[0]*e-o[0]*R.dormers.setback,z=a[1]+t[1]*e-o[1]*R.dormers.setback,y=plan.at(x,z);
     const ok=[-hw,hw].every(w=>[0,back].every(k=>Math.abs(plan.at(x+t[0]*w-o[0]*k,z+t[1]*w-o[1]*k)-(plan.eave+sl*(R.dormers.setback+k)))<.05));
     if(ok)storeyDormer(buildings,plainWalls,buildingTops,{x,z,y,n:o},plan.at,color,slates,{seed:cityBlockHash(b.id)*.61803398875%1,wallWindowData,fabricLot,fabricAge,fabricAttic});}}}
  // Per-block snow depth follows the existing deterministic slate palette.
  // Height above the eave lets the fragment shader keep a narrow exposed edge;
  // flat roofs have no pitched eave band. No vertices or draws are added.
  {const rk=w41RoofKey(b.id);for(let i=roofFrom;i<buildingTops.positions.length;i+=3)roofKeys.push(rk);}
  w44RoofRise(buildingTops.positions,roofFrom,plan.eave,roofRise,buildingTops.indices); // W44 C5
  for(let i=roofFrom;i<buildingTops.positions.length;i+=3)snowRoof.push(plan.shape==='flat'&&!storeyIn?10:Math.max(0,buildingTops.positions[i+1]-plan.eave),.8+.2*(roofColor[0]-.82)/.24);
  if(!plain&&!b.minHeight)shopBand(shops,b.outer,base,plan.eave,streets,foot);
 }
 // W14 pass 2: the Old Calton Burial Ground's grass, walls and stones (waverley-city-burial.ts)
 let burialMat:THREE.MeshLambertMaterial|undefined;
 if(!style&&ground.heightAt){const [x0,x1,z0,z1]=[230,352,-225,-128],near=city.buildings.filter(b=>b.outer.some(([x,z])=>x>x0&&x<x1&&z>z0&&z<z1)).map(b=>b.outer);
  const {grass}=buildBurialGround(plainWalls,(x,z)=>ground.heightAt!(x,z),near,BURIAL_STONE);burialMat=castleAir(burialGrassMaterial(),'ground');add(group,grass,burialMat,'waverley-burial-grass');}
 // Every top is a roof: the cover map (cover.ts ROOF_MESHES) knows this mesh by name.
 add(group,buildings,sandstone,style?.names.walls??'waverley-building-walls');add(group,plainWalls,ashlar,style?.names.ashlar??'waverley-building-ashlar');add(group,buildingTops,slate,style?.names.tops??'waverley-building-tops');
 if(!style){
  const walls=group.getObjectByName('waverley-building-walls') as THREE.Mesh|undefined;
  walls?.geometry.setAttribute('wallWindowData',new THREE.Float32BufferAttribute(wallWindowData,2));
  walls?.geometry.setAttribute('fabricLot',new THREE.Float32BufferAttribute(fabricLot,3));
  walls?.geometry.setAttribute('fabricAge',new THREE.Float32BufferAttribute(fabricAge,3));
  walls?.geometry.setAttribute('fabricAttic',new THREE.Float32BufferAttribute(fabricAttic,1));
  
 }
 const tops=group.getObjectByName(style?.names.tops??'waverley-building-tops') as THREE.Mesh|undefined;
 tops?.geometry.setAttribute('snowRoof',new THREE.Float32BufferAttribute(snowRoof,2));
 if(tops&&roofKeys.length===tops.geometry.getAttribute('position').count)tops.geometry.setAttribute('w41RoofKey',new THREE.Float32BufferAttribute(roofKeys,1)); // W41 C5
 if(tops&&roofRise.length===2*tops.geometry.getAttribute('position').count)tops.geometry.setAttribute('w44Rise',new THREE.Float32BufferAttribute(roofRise,2)); // W44 C5
 const shopMap=shopTexture(),shopfront=new THREE.MeshLambertMaterial({map:shopMap,color:shopMap?0xffffff:0x5a5650});add(group,shops,shopfront,style?.names.shops??'waverley-building-shops');
 let disposed=false;
 return {group,stats,omitBuildingIds:[],buildingIds,heightBasis,dispose(){if(disposed)return;disposed=true;group.removeFromParent();for(const g of geometries)g.dispose();sandstone.dispose();ashlar.dispose();slate.dispose();burialMat?.dispose();shopfront.dispose();shopMap?.dispose();group.clear();}};
}

/** The Scott Monument's central spire part (OSM 15 to 61.11 m, mapped as walls to 21.11 m under a 40 m pyramid). */
export const SCOTT_SPIRE='way/445166834';
/** ASSUMED: the spire as R-wv3-b shows it, a square tower stepping in at its galleries rather than one smooth pyramid. Each tier's top
 *  (m above the base) and its plan scale on the OSM spire part, measured by eye off R-wv3-b; the last tier ends in a pyramid at the
 *  OSM 61.11 m. Pinnacles (ASSUMED 0.8 m square, 3.5 m tall) stand at each tier's outermost corners, each the head of a cluster (R-wv3-b:
 *  the tier corners bristle with pinnacles): two lesser ones, `lesserSide` square (or 0.8 of a narrower ledge) and `lesserHeight` tall,
 *  set back `lesserSet` m (or more, past a chamfer) from the corner along each of its two edges, on the ledge before the tier above.
 *  Each head pinnacle is crocketed and finialled (R-wv3-b: the leafy knobs up every arris, a knob at the tip): a crocket, `crocket` m
 *  square and rising `crocketRise` m, at each of the `crockets` shares of the way up each of the pyramid's four arrises, standing
 *  `crocketOut` m out from it; the finial a `finial` m square knob from just under the apex to `finialRise` m over it. ASSUMED sizes. */
/** W25 C2 (023634bf city baselines, s1 gap 1: from wv-scott-monument the top needle, x 625-645 y 140-180, squat; R-wv3-b's a long
 *  slender spike): the last stage's top 52 to 50 m, so the needle over it runs 11.1 m (was 9.1) to the same OSM 61.11 m top
 *  (SOURCED, OSM way/39044819; the stage keeps an open arcade 4 m tall), and SCOTT_TIP.scale 0.22 to 0.16. ASSUMED, by eye off R-wv3-b. */
export const SCOTT_TIERS=[{top:29,scale:.84},{top:38,scale:.65},{top:46,scale:.5},{top:50,scale:.37}] as const;
/** W5 C2 (scorer, wave 4: by day the outline is far less spiky than R-wv3-b, whose pinnacles stand well clear of each ledge, the tier
 *  corners' clusters reaching past the next stage's sill): the head pinnacles 3.5 to 5.75 m, the lesser 2.3 to 3.75 m (both exact in a float32, so the height tests stay exact), and the ledge
 *  and shaft spires (SCOTT_PINNACLES) about half as tall again (the buttress towers' corner spires stay 2.6 m, under the towers' own slender spires). ASSUMED, by eye off R-wv3-b. */
/** W15 C2 (both city scorers, 55ec11cb: no crockets legible on the pinnacle edges, R-wv3-b's on every one): the head pinnacles'
 *  crockets 0.18 to `crocket` 0.38 m standing `crocketOut` 0.17 m out (was 0.08; pass 2, landing scorer: p1's 0.28 still "sparse lit
 *  dots"), the slim shafts' and the buttress spires' knobs
 *  SCOTT_PINNACLES.knob and .towerKnob, so they break the outline at native size (towerKnob stays 0.28: at 0.3 the buttress spires
 *  pass 0.45 of their tower plan at 25 m, the r7 slender-spire rule). ASSUMED.
 *  W16 C2 (landing scorer, w15 p3: the crockets read as dark triangle flecks on the lit pier faces, x 640-690 y 470-545): the slim
 *  shafts' pinnacles, seen only against the piers, carry none (their 0.34 m knobs were those flecks, 768 triangles); every crocket
 *  left, on the outline (head, tower, ledge and walk pinnacles, the gablets' rakes), in the lit stone (SCOTT_FACES.lit). ASSUMED. */
/** W17 C2 (w16 p2 landing scorer: the spire's tip a blunt cone with stubby pinnacles; R-wv3-b's ends in a fine crocketed finial
 *  among slender pinnacles): the head pinnacles `side` 0.8 to 0.6 m square (the same height), slimmer in silhouette. ASSUMED. */
export const SCOTT_PINNACLE={side:.6,height:5.75,lesserSide:.45,lesserHeight:3.75,lesserSet:1.1,crockets:[.35,.65],crocket:.38,crocketRise:.3,crocketOut:.17,finial:.22,finialRise:.5} as const;
/** ASSUMED gallery on each tier face (R-wv3-b: an open arcade at each stage, near-black inside): over 0.55 of the face's width, from
 *  1 m over the tier's floor to 1.2 m under its top, `lancets` pointed openings between stone mullions `mullion` m wide, each head
 *  rising `point` of its width to its apex, 3 cm proud of the face, at 0.16 of the stone's tone. */
/** ASSUMED, after R-wv3-b (round 7: "many more pinnacles", a lacy, spiky outline): each slim buttress shaft ends in a crocketed pinnacle
 *  `shaftSpire` m tall on `shaftSide` of its square; each buttress tower's spire is `towerSpire` of its plan, off a `towerShaft` m
 *  stage, with a `towerCorner` m pinnacle `towerCornerSpire` m tall at each corner; each tier ledge carries pinnacles at the shares
 *  `along` of each side's half-length, `alongSide` m square, `alongSpire` m tall. */
export const SCOTT_PINNACLES={shaftSide:.75,shaftSpire:4.3,towerSpire:.42,towerShaft:1.2,towerCorner:.45,towerCornerSpire:2.6,along:[-.45,0,.45],alongSide:.4,alongSpire:3.2,towerKnob:.28,ledgeKnob:.2} as const;
/** W4 C2 (the spire's outline read smooth-sided, R-wv3-b: a gablet over every gallery, crockets up the spire's arrises): over the
 *  middle of each tier face, standing on the tier's top in the face's plane, a steep gablet `width` of the face's half-width each side,
 *  rising `pitch` times that (kept between `minRise` and `maxRise` m), `depth` m thick, with a finial knob; and `spireCrockets` knobs
 *  `crocket` m square up each of the top pyramid's four arrises. ASSUMED sizes, by eye off R-wv3-b.
 *  W16 C2 (landing scorer, w15 p3: crockets on the gable edges, lit, in silhouette): `rakeCrocket` m knobs at the shares `rake` up
 *  each rake, standing out of its edge. ASSUMED. */
/** W17 C2 (same scorer): the spire's pyramid stands on `scale` of the OSM spire part's plan (was the last tier's 0.42: a 4.2 m base
 *  under 9.1 m, a blunt cone), on a ledge left round its foot that carries side
 *  pinnacles as the lower ledges do; and near its tip the finial's `collars`, each [depth under the OSM top, width, height] in m,
 *  square knobs standing out of the slender pyramid, in the lit stone (R-wv3-b: the finial's leafy knots). The OSM 61.11 m top is
 *  kept. ASSUMED, by eye off R-wv3-b. */
export const SCOTT_TIP={scale:.16,collars:[[2,.95,.3],[1.1,.6,.22]] as readonly (readonly [number,number,number])[]} as const;
/** W25 C2 (023634bf city baselines, both scorers: the upper stages, x 590-680 y 140-430, flat panels with spike finials; R-wv3-b
 *  shows crocketed pinnacles and deep canopy shadow breaking the outline; s1: the stone warm brown-grey where R-wv3-b's is sootier):
 *  - `hood`: over each open stage face's arcade a gabled canopy, its two rakes `rake` m wide standing `out` m off the face, from the
 *    lancets' springing `jamb` m outside the outer lancets up to the stage's gablet apex (SCOTT_GABLET) over its walk, the front and
 *    top in the lit stone, the soffit in `soffit`; under it, from the lancets' points to `under` m below the stage top (the walk's
 *    corbel), the face in `shade`, the canopy's shadow; `crockets` lit knobs `knob` m at those shares up each rake, a finial at the apex.
 *  - `pier`: at each corner of a stage with a walk over it, a pair of angle buttresses, one on each face, `side` m wide, `out` m proud,
 *    `set` m back from the corner's arris, from `drop` m under the stage top to `top` m under it (the walk's floor, which they carry),
 *    on a corbel `corbel` m deep, crocketed up the arris nearer the corner every `pitch` m. (Set off the arris, not round it, so the
 *    walk still stands out past them at the corner: waverley-city-w7.test.ts.)
 *  - `tint`: by day, a colour multiplier on the stone, `body` under the canopy's top, graded to `upper` by the second stage's top:
 *    the sooted Binny sandstone a cooler, darker grey-black up the spire (MEASURED on 023634bf, x 590-680 y 180-430, sky out: mean
 *    (48,42,38); R-wv3-b's upper stages (79,70,72), its blue as high as its red). 1 after dark (the floodlit monument unchanged).
 *  Pass 2 (w25 p1 landing scorer, HOLD: the canopies' shaded undersides and rakes read as near-black ink, (0,0,0)-(7,6,5) at x 619-627
 *  y 201-221 on a (45,41,40) face; the gable covered the top stage's lancets; the upper stone still warm brown): the canopy springs
 *  from the lancets' points (`foot`), clear of the openings; its soffit and foot in the stone (`soffit` 0.36 to 1), shaded with the
 *  face's normal as the moulding's lower edge (unlit, a downward face rendered black); the shade under it graded from the stone at
 *  the lancets' points to `shade` (0.44 to 0.62) under the canopy; `tint.upper` (0.84,0.88,0.97) to (0.68,0.77,0.89), darker and
 *  near neutral (MEASURED p1: the upper box (42,38,36)). Pass 2b (the p2 capture: the last stage's lancets, 1.8 m tall in its 4 m
 *  under the walk's parapet, near gone from the gardens, x 605-665 y 195-232): on the last stage only, the lancets' `last` sill and
 *  head (SCOTT_GALLERY's 1 and 1.2 m), so they run 2.4 m (pass 2d: the sill back to 1 m, as the other stages': under the walk's
 *  0.95 m parapet the lower 0.5 m was hidden from the gardens, and the mullions' feet left the band waverley-city-w16-scott.test.ts
 *  reads the lit tracery in). Pass 2c (the 2b capture: still only their heads, behind the ledge's three
 *  side pinnacles a face, SCOTT_PINNACLES.along, 3.6 m tall in front of them): no side pinnacles on that ledge (its corner clusters kept).
 *  ASSUMED sizes and tones, by eye off R-wv3-b. */
type V3=[number,number,number];
export const SCOTT_W25={hood:{rake:.22,out:.45,jamb:.12,soffit:1,shade:.62,under:.8,crockets:[.25,.5,.75],knob:.26,finial:.18},
 pier:{side:.45,out:.3,set:.15,drop:3.2,top:.25,corbel:.5,pitch:.8,knob:.24},last:{sill:1,head:.6},tint:{body:[.95,.96,1],upper:[.68,.77,.89]}} as const;
/** W26 C2 (f3184577 city baselines; s1 gap 1: from wv-scott-monument the upper faces, x 590-680 y 240-430, (48,52,61), blue above
 *  red, the arch stage, x 590-690 y 470-590, (44,38,34), warm, where R-wv3-b is one warm-neutral sooty stone about (86,78,81) and
 *  (98,90,76); s1 gap 2 and s2 gap 1: the upper faces one even dark plane, the openings black voids; s2 gaps 2-3: the stack near
 *  vertical, the arch surrounds shallow):
 *  - `day`: by day a last colour gain on the stone, `body` under the canopy's top graded to `upper` by the second stage's top (the
 *    upper one also takes out SCOTT_W25.tint.upper's blue cast), and the sky's light on it `sky` times as strong (the shaded faces,
 *    most of the frame, lifted more than the sunlit ones); 1 after dark (the floodlit monument unchanged). ASSUMED gains, measured
 *    against R-wv3-b on wv-scott-monument (MEASURED on f3184577, sky out: upper (38,36,34), arch stage (44,38,34); pass 1b: the
 *    first gains, body (2.12,2.32,2.51) and upper (2.55,2.5,2.4), measured (96,92,91) and (100,97,95), grey and a little light).
 *    Pass 2 (w26 p1 landing scorer, HOLD: matched to R-wv3-b's raw pixels the monument read pale, lighter than the Balmoral beside
 *    it, (91,84,78) and (97,90,78); the capture renders the scene darker than the photo, its Balmoral 86 against the photo's 137, so
 *    the monument's faces belong at about (55,50,45), the darkest mass at its distance in the panorama and the roof view): the
 *    gains about 0.45 of pass 1b's (the hue kept, the sky gain kept so the recesses do not fall to black); over the last stages and
 *    the needle (SCOTT_UPPER's fade to tip) graded on to `tip` of the upper gain (the needle top, x 600-660 y 130-240, measured
 *    (108,100,97), cooler and paler than the body); `cornice`, `coping` and `arris` nearer the lit stone (the copings read as pale
 *    stripes), the walks' corbel courses back in the stone; SCOTT_OPEN.inside 0.18 to 0.26 (the stages' insides, the largest dark
 *    areas, held off black under the lower gain).
 *  - `cornice`: the walks' corbel course and floor band and the balustrades' coping, `coping` the gablets' rakes and `arris` the
 *    stages' corner piers, in tones over the lit stone (SCOTT_FACES.lit), so the outline reads carved: lit string courses, copings
 *    and buttress edges against the faces.
 *  - `transom`: across each open stage lancet but the last stage's (its short lancets under the needle kept open, the lantern) a tracery transom `h` m deep at `at` of the way from the sill to the springing, its
 *    front in the plane of the face in `tone`, its underside `under` (shade): the openings read as traceried, not voids.
 *  - the ground arches' roll mouldings and darker reveals: SCOTT_ARCH_ROLL (waverley-city-monuments.ts).
 *  - taper: SCOTT_TIERS' scales .86/.7/.55/.42 to .84/.65/.5/.37, each stage stepped in at its gallery (R-wv3-b), the needle as it was.
 *  ASSUMED sizes and tones, by eye off R-wv3-b. */
export const SCOTT_W26={day:{body:[.98,1.01,.88],upper:[.95,.86,.79],tip:[.78,.77,.72],sky:1.6},cornice:1.1,coping:1.17,arris:1.35, // arris 1.13 to 1.35 in W27 (SCOTT_W27; 1.7 read sun-bleached, the w27 p1 scorer)
 transom:{h:.14,at:.5,tone:1.12,under:.5}} as const;
/** W27 C2 (1abe832f city baselines, both scorers, and the w26 p2 landing scorer, on wv-scott-monument against R-wv3-b):
 *  - gap 1, the stage openings (x 590-680 y 200-440) near-black voids, 5th percentile about 1 (pass 1b: 17 at 0.52/0.45/1.3; R-wv3-b: lit inner reveals, depth
 *    through them): each open stage's lancet reveals (jambs, sill, pointed head) in `reveal` (was SCOTT_GALLERY.tone, 0.07), the
 *    walls' inner faces seen through the far openings in `back` (was SCOTT_OPEN.inside), the stage's ceiling, lit only by the floor's
 *    bounce, in `ceiling`; the stair core and the floor keep SCOTT_OPEN.inside, the depth behind the lit reveals.
 *  - gap 2, the faces between canopies flat (x 590-680 y 180-430): the corner piers (SCOTT_W25.pier) run the stage's height down to
 *    `pierFoot` m over the walk below (were the top 3.2 m), in SCOTT_W26.arris (1.13 to 1.7): lit arrises the stage's height; the stone
 *    beside and over the lancets in `panel`, a recessed panel in shade between the piers and the lit tracery.
 *  - gap 3, the silhouette (R-wv3-b densely crocketed and pinnacled at every stage): the canopies' finials `finial` m square rising
 *    `finialH` m (were 0.18 and 0.54: sub-pixel); the walks' corner pinnacles `walkSpire` m (were SCOTT_GALLERY_WALK.spire, 2.2) with
 *    crockets at `walkAt`. (Pass 1 tried a flying buttress from each corner tower's spire to the first stage: straight 0.55 and 1.2 m
 *    deep struts both read as dark girders across the lancets, so they are withdrawn; the towers' mapped walls end at 20 m. Pass 2's
 *    larger stage-foot pinnacle crockets are withdrawn too: their corners fell in the bands waverley-city-crags.test.ts and
 *    waverley-city-w25-scott.test.ts pin.)
 *  - gap 4, the arch surrounds shallow (x 575-735 y 430-600): SCOTT_ARCH and SCOTT_ARCH_ROLL deeper (waverley-city-monuments.ts).
 *  ASSUMED sizes and tones, by eye off R-wv3-b; the triangles inside the wave's +600 allocation. */
export const SCOTT_W27={reveal:.75,back:.6,ceiling:2,pierFoot:1.1,panel:.8,
 finial:.3,finialH:1.6,walkSpire:3,walkAt:[.3,.65],walkSide:.6,walkKnob:.34,lesser:{at:[29,38,46],f:.5,size:.34,out:.1},
 // (W31 C2, both 9f1ab05b city scorers: the upper ledges' outline clean where R-wv3-b's bristles: the lesser pinnacles crocketed at
 // the third walk, 46 m, too (none stand on the spire's 50 m ledge), the knobs .3 to .34 m, 2.5 px at native size. ASSUMED.)
 flyer:{body:23.8,tower:22,underBody:22.6,underTower:20.3,lift:.9,w:.45,side:1.15,under:1.3}} as const;
/** W27 pass 3 (w27 p1 landing scorer, LAND at C2 8.5: the upper-stage arris at 83 over the lower face's 78, the needle sun-bleached;
 *  the stack still a near-straight shaft with sparse small pinnacles; no flying buttresses; the arches shallow), in SCOTT_W27:
 *  - SCOTT_W26.arris 1.7 to 1.35, the lift kept small.
 *  - the walks' corner pinnacles `walkSide` m square (SCOTT_GALLERY_WALK.pinnacle, 0.36), their crockets `walkKnob` m (0.2): about
 *    twice as wide, the height kept (`walkSpire`, 3 m: a taller tip enters the band waverley-city-w7.test.ts measures each stage's
 *    walk against, 1.5-3 m under the walk above, and reads as the stage, not the walk, standing out). The head pinnacles keep their
 *    pinned form (waverley-city-crags.test.ts: 5.75 m, crockets within 0.2 m of the arris), so every level's lesser pinnacles on the
 *    ledges at `lesser.at` m (8 a level) take a crocket on each arris `lesser.f` up, `size` m, `out` m proud, in the body's stone (a lit
 *    tone there falls in waverley-city-w25-scott.test.ts's canopy-front band): each gallery a ring of 16 crocketed pinnacles.
 *  - a flying buttress from the canopy walk's corner pinnacle over each buttress tower out to that tower's spire foot: its coping a
 *    straight lit line from `body` m at the walk pinnacle to `tower` m, its soffit a rising curve from `underTower` to `underBody` m
 *    lifted `lift` m at its middle (an arched rib, never a strut), the sides `side` and the soffit `under` of the stone (no crocket: the triangles are
 *    at the wave's +600); it stands below the first stage's sill, clear of its lancets (pass 1's struts crossed them).
 *  ASSUMED, by eye off R-wv3-b. */
/** W28 C2 (b415d3d0 city baselines, both scorers, and the w27 p2 landing scorer, on wv-scott-monument against R-wv3-b):
 *  - gap "stone value": by day the sun on the stone `sun` times again (SCOTT_SOOT.sunDay 0.75 left the sunlit arrises no lighter than
 *    the field), and a broad weathering `weather` (a value noise on a `cell` m lattice, `stretch` times taller than wide: the stone
 *    `weather[0]` to `weather[1]` of its tone in whole patches, not speckle). MEASURED on b415d3d0 (x 590-680 y 180-430, sky out):
 *    median 53, 95th percentile 95, against the sky's 134 (0.40, 1.8x); R-wv3-b's monument (MEASURED, x 330-440 y 120-470, sky out)
 *    median 78, 95th 158, against its sky's 170 (0.46, 2.0x): the field a little lifted and the lit arrises much more. 1 after dark.
 *  - gap "silhouette density": the corner piers' crockets (SCOTT_W25.pier) `pierKnob` m (was 0.24, 2 px), every `pierPitch` m from
 *    the pier's foot (were the top 3 m only), each standing `pierOut` of its width out past the pier's corner on the stage's diagonal,
 *    so the stage corners' outline is broken all the way up; inside the band waverley-city-w7.test.ts reads each walk's reach against
 *    (1.5-3 m under the walk) they keep the old place, on the arris. The gablets' rake crockets `rakeCrocket` m (SCOTT_GABLET, 0.26)
 *    and the canopies' `hoodKnob` m (SCOTT_W25.hood.knob, 0.26): 3 px or more at native size.
 *  - gap "flat lower-stage faces" (x 575-735 y 440-600): on the plain stone faces (vertex colour 1) of the lower stage, from `relief.from`
 *    to `relief.to` m over the base, a blind arcade drawn in the shader: panels `relief.bay` m apart, `relief.open` of a bay wide, in
 *    tiers `relief.tier` m tall, each a recess in `relief.recess` of the tone under a pointed head, its sunward jamb and sill `relief.edge`;
 *    faded out where a pixel spans more than `relief.fade` m (far views keep the plain face, no moire). Pass 1b (the scott1
 *    capture: the arcade near invisible, the fade's sum of both footprints already 0.2-0.3 m at the frozen view): the larger footprint;
 *    `sun` 1.45 to 1.9 (the 95th percentile 95 to 105 only), the pier crockets 0.4 to 0.46 m. Pass 1c (the scott2
 *    capture: the left flyer's edge at 2.1 still in its shaded side's dark): `flyerEdge` 2.1 to 3.2, `flyerBand` 0.2 to 0.25 m.
 *  - the left flyer a dark wedge at 4x: the top `flyerBand` m of each flyer's sides in `flyerEdge`, a lit coping edge.
 *  Pass 3 (w28 p2 scorer: still pale cool 1-2 px flecks up the shaded front pier, x 645-668 y 350-420, 254 pixels 35 over the box's
 *  median against BASE's 54): the source was the crockets' own up-tilted faces taking the sky's light; each now carries the normal of
 *  the pier face it stands on, so it is lit or shaded with that face. Pass 3b (the scott5 capture: the count unchanged, 261; the pixels were not the
 *    crockets but the front pier's sunlit side strips, 95 on BASE lifted to 125 by `sun` 1.9 over a box median of 76): `sun` 1.9 to
 *    1.2, the strips about 100, under the median plus 35. Pass 3c (the scott5b capture: still 160, the new ones the pier's lit edge, 95 on BASE
 *    to 110, the weathering's lighter half, 1.16, over the lifted sun): `weather` (0.84, 1.16) to (0.86, 1), the weathering only darkens. And the arcade's sills `edge` 1.3 to 1.5 (the lancets read as
 *  smudges with no lit sill), its clip `gableMargin` 0.35 to 0.7 m round the gablets' rakes (a panel butted the right rake).
 *  Pass 2 (w28 p1 landing scorer, LAND with three new defects): the pier crockets in `pierTone` of the stone, not the lit stone (on
 *  the front pier they read as pale flecks inside the shaded face, x 645-668 y 350-420; against the sky the outline is the same);
 *  the arcade drawn in whole tiers only (the band's top cut the last tier's panels to a row of dark slots, x 575-645 y 445); and
 *  clipped out of each arch gablet's field (SCOTT_GABLES, within `gable` m of its plane, `gableMargin` m round its rakes, from
 *  `below` of its rise under its feet), and off any plain face narrower than `minWidth` m (its colour set to `marker`, 1 to the eye; a face is all its coplanar
 *  triangles, pass 2b: by triangle, the OSM rings' collinear short edges marked nearly every wall narrow and the arcade vanished;
 *  pass 2c, `minWidth` 1.5 to 1 m: at 1.5 the buttress towers' 1-1.5 m faces, which hold one panel, went plain too, 1,823 m2 of
 *  the band's 3,560 m2 marked, 1,415 at 1 m).
 *  ASSUMED sizes and tones, by eye off R-wv3-b; the triangles inside the wave's +400 allocation. */
export const SCOTT_W28={sun:1.2,weather:[.86,1],cell:2.2,stretch:2.5,pierKnob:.46,pierPitch:1.1,pierOut:.6,rakeCrocket:.38,hoodKnob:.34,
 relief:{from:3.2,to:19.5,bay:.95,open:.6,tier:2.6,recess:.62,edge:1.5,fade:[.22,.4] as const,minWidth:1,gable:.8,gableMargin:.7,below:.15,marker:.9995},
 flyerBand:.25,flyerEdge:3.2,pierTone:.85} as const;
/** W29 C2 (47e0174d city baselines, both scorers, on wv-scott-monument against R-wv3-b; MEASURED on 47e0174d, box x 575-735
 *  y 180-600, sky out, as shares of the frame's sky (135): p10 0.11, median 0.36, p95 0.71; R-wv3-b's monument, x 325-445 y 100-470
 *  against its sky (181): p10 0.24, median 0.42, p95 0.73 - the lit end matches, the dark end is far too dark and the faces between even):
 *  - gap 1, one flat grey-brown body: by day the sun's direct light `sun` times again and the sky's `shade` times (lit faces and arrises
 *    stand off a darker sooted body), and a second, two-sided weathering, `weather[0]` to `weather[1]` of the tone in tall patches on a
 *    `cell` m lattice `stretch` times taller than wide (soot runs and washed faces, about 12 by 45 px at the frozen view), faded out where
 *    a pixel spans more than `fade` m (far views keep the plain stone, no noise).
 *  - gap 2, black arch voids and central pier (x 560-740 y 440-610, 2-13 luma): the lower stage's shaded faces had no sky lift at all
 *    (SCOTT_FACING's starts over 9 m), so by day, under `low[1]` m over the base (whole under `low[0]`), a face in shade (its direct
 *    light under `shadeShare` of its whole light, eased) takes `low[2]` times the sky's light: the bounce off the sunlit lawns and stone
 *    R-wv3-b's lower stage shows. And in the crossing under the canopy (within `core` m of the spire's axis, under `under` m), every face
 *    but those turned out from the axis (`outward`, from `away` m off it: the arches' spandrels and mouldings) `inside` times again.
 *    Pass 1b (the scott1 capture: lifting every face turned in at any height, 6 times, lit one pier's inner face as a pale slab and
 *    the upper stages' inner walls as pale panes): the crossing under the canopy only; `sun` 1.3 to 1.2, `shade` 0.82 to 0.85 (the
 *    sunlit column's strips 131 at the box's p95, R-wv3-b's ratio about 100). Pass 1c (the scott2 capture: the crossing at 3.5 lit
 *    its soffits to 167 while the arches' feet stayed 5-13: those are the outer order's west-facing jambs, in shade with no lift):
 *    the shaded lower stage lifted whole; the crossing 3.5 to 1.8. Pass 1d (the scott3 capture: the lifted shaded faces read blue-grey
 *    from the sky's colour, and two dark columns in the west arch, x 600-620 y 540-600, stayed 5-6, a multiple of almost no light):
 *    the lift warmed by `bounce` (SCOTT_FACING's, the sunlit sandstone and lawns), `low[2]` 3 to 2.5, and `fill` of the stone's own
 *    colour added as light on the same shaded lower faces (a floor the multiple cannot give a face that has next to no sky).
 *    Pass 1e (a debug capture, false colour: the west arch's dark columns are the crossing's own faces, computed as sunlit, so
 *    the shade test left them out, with next to no light of either kind): the floor in the crossing (`inside`'s faces) too.
 *    Pass 1f (the scott5 capture: those columns only 5 to 9, their albedo next to nothing, so no share of it lifts them): in the
 *    crossing the stone's light is at least `floor` (linear, warm by `bounce`), whatever its colour: a soft fill in the deep recesses.
 *    Pass 1g (the scott6 capture: the west arch 27-29, but the south-east flying arch's reveals, 6.8-7.3 m out, still 3-15): the
 *    floor out to `floorCore` m (the flying arches to the buttress towers' inner faces), under the canopy, not on the faces turned out.
 *    Pass 1h (the scott7 capture: the south-east buttress base's half-lit faces, x 716-736 y 560-600, 23-33 to 13-21 under `shade`):
 *    `shade` over the lower stage's band only, eased in as its lift eases out; the lower stage's half-lit faces keep their sky.
 *  All 1 after dark (the floodlit monument unchanged). ASSUMED, by eye off R-wv3-b; no triangles. */
export const SCOTT_W29={sun:1.2,shade:.85,weather:[.62,1.3],cell:1.3,stretch:3.5,fade:[.2,.35],low:[9,16,2.5],fill:.15,floor:.014,floorCore:[7.6,8.4],shadeShare:[.15,.5],outward:[.3,.7],away:[1.5,2.5],core:[4.6,5.4],under:16,inside:1.8} as const;
/** W30 C2 (4a847bfc city baselines, both scorers, gap 1: from wv-scott-monument the stone mid brown and even, x 575-735 y 180-600;
 *  R-wv3-b a dense soot-dark silhouette, lighter only on its weathered arrises). MEASURED on 4a847bfc (sky out): upper stages x 590-680
 *  y 180-440 median luma 44, p95 90, hue 24-31 deg at saturation 0.13; lower stage x 575-735 y 440-600 median 49, p95 100, hue 34-38
 *  deg. MEASURED on R-wv3-b (the monument over the Mound, sky out): upper median 69, p95 121, about neutral (saturation 0.05-0.08);
 *  lower median 78, p95 129, hue 35 deg. By ratio to its own sky the capture is already as dark as the photo; what reads "mid brown and
 *  even" is the brown cast up the spire and the narrow spread between soot and lit edge (photo p95/median 1.75, ours 2.0 but at a
 *  dimmer top). So by day only, on the plain stone (vertex colour within `plain` of 1: the faces, panels and pier stone, not the lit
 *  trim, the reveals or the marble; soft ramps `plain` and `trim`, so a face graded across a class has no line): the albedo `body` times (soot), and over the canopy (`upper` from-to) drawn `neutral` of the way
 *  to its own grey; outside the crossing's core (SCOTT_W29.core, the lit vaults kept). The arrises and copings (vertex colour in
 *  `trim`: SCOTT_W26.arris and .coping; not the lit stone, SCOTT_FACES.lit, the tracery and crockets) `lift` times. Pass 1b (the
 *  scott1 capture: body .8, neutral .55 and the lit stone lifted moved the upper median 44 to 42 and its saturation .13 to .10 only,
 *  not legible at native size): body .66, neutral .85, the lift on the arrises and copings only. ASSUMED, measured against R-wv3-b. */
export const SCOTT_W30={body:1.1,neutral:.5,plain:[.55,.8,1.01,1.08],trim:[1.16,1.2,1.4,1.6],lift:1.3,
 /** W30 C2 (both scorers, gap 2: the upper stages, x 590-680 y 140-440, clean and slim between the ledges; R-wv3-b a bristling
  *  pinnacle forest): on each piered open stage a pinnacle `side` m square at every corner, set `out` m out on the stage's diagonal
  *  beyond the piers on a corbel, its shaft `shaft` m and spire `spire` m, the tip `under` m below the stage's top: the upper part of
  *  the stage, which the ledge pinnacles below (SCOTT_PINNACLE, 5.75 m off the stage's foot) leave bare, under the walk's corbels.
  *  ASSUMED sizes, by eye off R-wv3-b (the stages' corners carry pinnacles between the galleries). */
 angle:{under:1.2,side:.5,out:.55,shaft:.9,spire:2.6,corbel:.6,
  /** Pass 2 (the w30 p1 landing scorer: the angle pinnacles bare spikes beside the crocketed, finialled ones): a crocket on the outer
   *  arris at `crocketAt` of the spire, `crocket` m, and a finial knob `finial` m over the tip, both in the lit stone (SCOTT_FACES.lit),
   *  three-sided to stay inside the wave's +300 triangles.
   *  Pass 2f (the focused set: at 0.45 the crocket's points stood in waverley-city-w7.test.ts's band, 1.5-3 m under each walk,
   *  out past the walk's reach, which pins that the walk stands out from the stage under it): the crocket low on the spire, at 0.08,
   *  under that band.
   */
  crocketAt:.08,crocket:.34,finial:.5, // W31: finial .4 to .5 m (SCOTT_W31.angle: 4 px at native size)
  /** Pass 3 (the w30 p2 landing scorer: smooth cool-grey cones beside the warm brown older pinnacles): the shaft, spire and corbel
   *  in vertex colour `tone`, out of SCOTT_W30's plain-stone band (plain[3] 1.08) and under its trim band (trim[0] 1.16), so not
   *  greyed: the stone's warm brown, about the plain stone's value. */
  tone:1.09},
 /** Pass 2 (the w30 p1 landing scorer: the shadows crushed, p10 15-16 in the upper box, where R-wv3-b's darker patches sit about
  *  40-50 photo (about 25-30 at the capture's rendering); more pale weathering on the arrises; not darker): by day the plain stone in
  *  shade (its direct light's share under `shadeShare`) takes the sky's light `shadow` times, and the arrises and copings a weathering
  *  between `weather` on `cell` m patches stretched `stretch` times down the height, faded where a pixel spans more than `fade` m.
 *  Pass 2b (the scott2 capture: at 1.8 the upper box's median rose 36 to 45, back to BASE's, while its p10 only 14 to 19, the
 *  darkest pixels the recesses and reveals, not the shaded faces): `shadow` 1.3, and every stone face outside the core given a
 *  floor of `floor` of the warm bounce (SCOTT_FACING.bounce) by day, so only what is darker than it rises. Pass 2c (the scott2b
 *  capture: at 0.011 the upper box's p10 only 14 to 16; the darkest pixels the open stages' insides and the shaded east pier): 0.028.
 *  Pass 2d (the scott2c capture: the flat floor clamped every dark pixel to one value, 33, so the shaded east pier read a flat
 *  cut-out slab and the openings lost their depth): no floor; instead `fill` of the stone's own albedo in the warm bounce added to
 *  every face outside the core, so the shade rises with its soot pattern and the near-black recesses (SCOTT_GALLERY.tone) stay
 *  dark; `body` 0.66 to 0.62 to hold the median. Pass 2e (the scott2d capture: the upper box p10 14 to 21, p95 98 to 114, but its
 *  median 36 to 46, BASE's): the fill on faces in shade only (as `shadow`), `fill` 0.3, `body` 0.55.
 *  Pass 3 (the w30 p2 landing scorer, and the lead: the body about 0.29 of its sky where R-wv3-b's is about 0.45, the median of
 *  x 575-735 y 180-600 about 43 for a wanted 60-65; the shaded south-east buttress, x 695-735 y 440-590, darker than BASE, p10 9 and
 *  median 26): the darkening eased back past BASE, `body` 0.55 to 1.1 (about 2 in linear light for the median's 43 to 62), the
 *  greying `neutral` 0.85 to 0.5 (some of the stone's warmth back); the soot pattern, the recesses' tones and the lit arrises kept. */
 shadow:1.3,fill:.3,shadeShare:[.15,.5],weather:[.95,1.35],cell:1.1,stretch:3,fade:[.2,.35]} as const;
/** W31 C2 (9f1ab05b city baselines, s2 gap 2, and the w30 scott-p3 landing scorer: from wv-scott-monument the W30 angle pinnacles,
 *  x 588-606 y 245-340, paler and softer than the older pinnacles, smooth blades: MEASURED there on 9f1ab05b, their lit faces luma
 *  100-170 against the older pinnacles' about 72, (94,86,81) against (78,71,63)): `angle.tone` their vertex colour, the older ones'
 *  value and warmth (pass 1b: at 0.36 of the W30 tone 1.09 the s1 capture's shaded faces fell 88 to 33, near-black blades, the
 *  capture's luma about linear in it; so about 0.6 of it, the shaded faces about 52 as the older pinnacles', red over blue as
 *  theirs, low in SCOTT_W30.plain's ramp so only half sooted and greyed); and crockets on both side arrises, [share of the spire, height m] in `angle.sideAt`, `angle.crocket` m wide
 *  (3 px at native size), lit, as well as the outer one's: a short pair low on the spire and a pair under the finial, so the tip reads as a crocketed
 *  finial in outline (waverley-city-w7.test.ts keeps every vertex near the pinnacles out of 1.5-3 m under the walk, the spire's
 *  middle); the finial's lower knob at most `finialDrop` m deep for the same band. ASSUMED, measured against the older pinnacles. */
/** (W31 pass 3, the w31 p2 landing scorer and the lead: the day tone grade by height, the base stage's sky lift, its soot evening
 *  and the middle stages' albedo, made the west pier and an arch jamb brighter than BASE against R-wv3-b's sooted stone: withdrawn
 *  whole, the monument's body as BASE; the item is the pinnacles alone.) */
export const SCOTT_W31={angle:{tone:[.71,.64,.55] as const,sideAt:[[.15,.28],[.92,.6]] as const,crocket:.42,finialDrop:.24}} as const;
/** W32 C2 (8c4c42f5 city baselines, both scorers, on wv-scott-monument against R-wv3-b):
 *  - gap "outline": the stage ledges (x 590-680 y 300-330, the 38 m walk, and y 430-445, the canopy walk) clean and slim where the
 *    photo bristles with small pinnacles at every stage: on every gallery walk's parapet coping a row of small spikes, `walk.side` m
 *    square and `walk.rise` m tall (about 4 by 12 px at the frozen view's 6.5 px a metre, MEASURED by projection), in front of the
 *    stage above's mullions (between its lancets, so none stands in an opening) and just outside its outer lancets, `walk.edge` m
 *    past them: four a side, 64 in all, 4 triangles each (+256, inside the wave's +300).
 *  - gap "stone tone" (x 575-735 y 180-600, mottled mid grey-brown with pale sunlit faces; the photo soot-dark, lighter only on its
 *    arrises), and s1's "stretched streaking on the lower piers" (x 600-700 y 450-600: the soot's pale streaks, SCOTT_SOOT's 0.9 by
 *    5.4 m lattice, and SCOTT_W29's tall weathered patches): by day only, and only ever darker (the w31 passes that lifted the base
 *    bleached it): the soot pattern's pale side `pale` times (SCOTT_SOOT.warm stays pinned by waverley-city-w6.test.ts; this scales
 *    it by day on its own line). (The pass-1 sun cut and weathering cap are withdrawn: pass 2 below.)
 *  ASSUMED, by eye off R-wv3-b; measured on the capture against BASE in the brief's boxes. */
/** Pass 1b (the s1 capture: box x 575-735 y 180-600, sky out, median 61 to 54, p90 106 to 94, max 182 to 173; the base box's p90
 *  107 to 93 and max 182 to 173; the lit faces still the palest stone): `pale` 0.75 to 0.68 and `sun` 0.85 to 0.78. */
/** Pass 2 (the w32 p1 landing scorer, HOLD: measured against the Balmoral facade in the same frame, R-wv3-b's monument median 0.55
 *  of it and its base 0.57, BASE 0.56 and 0.49, HEAD 0.49 and 0.39: too dark; the spikes barely visible by day): the sun cut and
 *  the weathering cap withdrawn (SCOTT_W29.weather back to 1.3); the soot's streaks calmed both ways, the pale side `pale` times and
 *  the dark side `dark` times (the median kept or lifted, the highlights not raised); the spikes in the older pinnacles' darker warm
 *  stone (SCOTT_W31.angle.tone), so they read against the lit mullions behind them. */
/** Pass 2b (the s2 capture: at 0.85/1.35 the monument's median 61 to 71 against the Balmoral's 106, 0.67 for the photo's 0.55, and
 *  the base box's p90 107 to 114, max 182 to 187, over BASE): `pale` 0.8 and `dark` 1.12. */
export const SCOTT_W32={walk:{side:.6,rise:1.8,edge:.3},pale:.8,dark:1.12} as const;
/** W33 C2 (fe31e32c city baselines, both scorers, on wv-scott-monument against R-wv3-b: broad pale lit faces where the photo is
 *  soot-dark and lit on its arrises). By day only, by face (passes 1 and 2, a highlight roll-off, darker lower piers and their streaks
 *  redrawn as ashlar, flattened the stone or read as pixel patches: withdrawn, the lower piers BASE):
 *  - the plain upright planes (vertex colour within `plain` of 1, the normal's rise under `slope`: the gable walls and arch
 *    spandrels, not the shafts 1.15, the arrises 1.35 or the sloping rakes) of the body (within `body` m of the axis; the buttress
 *    towers start at 7.3) from the springing (`low` m) to the canopy walk (`top` m) `wall` times; over the walk the open stages'
 *    planes `upper` times and their arrises `arris` times.
 *  - the collar (x 648-685 y 425-450, a soot patch ended short against the wall): on the south-west tower's west faces the soot in
 *    the band `collar` m [in from, whole from, whole to, out] drawn `feather` of the way up to `share` (only ever lighter).
 *  - the base niches' backs (vertex colour `niche`, under `nicheTop` m) `nicheDark` times: a recess darker than its jambs.
 *  ASSUMED, measured on wv-scott-monument and wv-roof-from-north-bridge. */
export const SCOTT_W33={plain:[.03,.05],slope:[.04,.07],low:[12,15],top:[21,21.11],body:[7,7.3],wall:.45,upper:.97,arris:1.28,
 collar:[14,18,23,26],feather:.6,share:.35,niche:.9,nicheTop:7,nicheDark:.45} as const;
/** W34 C2 (dc25aa63 city baselines, both scorers: over the canopy walk, x 590-670 y 230-430, broad clean pale buff shafts and bands;
 *  R-wv3-b near black with thin warm edges). By day only, over SCOTT_W33.top:
 *  - the corner shafts (SCOTT_W26.arris) `shaft` times, easing over `at` of their width to `edge` times at the outer arris, which the
 *    mesh marks by `mark` more blue than green in the vertex colour (under a third of a level: the night as before).
 *  - the upright planes and bands (vertex colour inside the ramps `planes`: the faces and SCOTT_W27.panel) `plane` times, the
 *    walks' thin cornices and copings (SCOTT_W26.cornice) `cornice` times.
 *  - the lancets' upright mullions and spandrels (SCOTT_FACES.lit) `tracery` times, their pointed heads, marked the same way, traced
 *    `head` (a warm colour) within `headAt` of the opening's edge; the reveals, walls' backs and stair core behind `recess` times.
 *    (The tracery is marked one `mark`, its heads three: the canopies' rakes, the same stone, lit too, read as diagonal struts.)
 *    (`slope`: the planes' normal's rise, the pinnacles' steep spires with their shafts.)
 *  ASSUMED, measured on wv-scott-monument; no triangles. */
export const SCOTT_W34={mark:.0005,shaft:.18,edge:1.35,at:[.75,.95],plane:.6,planes:[.76,.79,1.03,1.05],slope:[.1,.14],cornice:1,head:[1.7,1.55,1.35],headAt:[.5,.85],tracery:1.45,recess:.6} as const;
/** W37 C2 (af54d1be city baselines, both scorers, on wv-scott-monument against R-wv3-b):
 *  - gap 1, the upper stages "three stacked framed boxes with pale corner posts and string courses" (x 597-668 y 225-425): SCOTT_W34's
 *    lit edge on each corner shaft eased in over the outer quarter of its width only (`at` .3-.7 to .75-.95: a thin warm arris, the
 *    shaft near black), the walks' cornices `cornice` 1.6 to 1 (their own tone, no lift), and by day over the canopy walk the
 *    walks' copings (SCOTT_W26.coping) `coping` times.
 *  - gap 5, the stone "browner than wv3-b's soot black": MEASURED, the monument's stone (sky and trees out) on af54d1be x 575-735
 *    y 140-620 hue 32, saturation .15 (the upper stages .13, the near pier .18), median luma 52 against the sunlit lawn's 100 (.52);
 *    R-wv3-b's monument in the same frame hue 32, saturation .10 (the upper stages .06), 73 against its lawn's 118 (.62). So by day
 *    the stone's albedo drawn `grey[0]` of the way to its own luma at the base, rising to `grey[1]` over the stages (SCOTT_W25's
 *    from-to): the value kept, the brown taken out.
 *  - gap 2, the needle "a short thin finial" (x 612-658 y 140-225): its arris crockets (were SCOTT_GABLET.spireCrockets, five at 0.3 m,
 *    3 px) at `needle.crockets` of its height, `needle.crocket` m: a crocketed spirelet at native size. Its length stays pinned
 *    (waverley-city-calton.test.ts, the tiers' exact heights).
 *    Pass 1b (the scott1 capture: the brown out, sat .15 to .09, the median 52 kept; but the walks still drew pale level lines, their
 *    floors, corbel tops and parapet copings in the noon sun, which SCOTT_W34's upright planes leave alone): by day over the walk a
 *    face turned up (its normal's rise over `up[0]`, whole at `up[1]`) `top` times.
 *  - gap 4, the statue "a pale chair-like block" (x 613-628 y 572-598): not changed. MEASURED, Node raycast from the frozen eye: only
 *    the figure's west edge under 20.5 m (x 616-621) shows; its upper torso and head (to 22.5 m, x 625-653 y 558-576) lie behind the
 *    near pier, 85 m off against the statue's 90; a re-cut figure (scott1) changed nothing at native size, so it was withdrawn.
 *  Day only (gated on uScottNight; the floodlit night as before). ASSUMED, measured on wv-scott-monument against R-wv3-b. */
export const SCOTT_W37={coping:.6,top:.5,up:[.5,.8] as const,grey:[.35,.55] as const,needle:{crockets:[.08,.2,.32,.44,.56,.68,.8] as const,crocket:.5}} as const;
/** W20 C2 (318381d5 baselines, both city scorers: from wv-scott-monument the buttresses end in plain prisms and thin spikes, the plinth,
 *  x 635-690 y 595-625, a plain dark box; R-wv3-b's buttresses rise off a stepped platform, every pinnacle crocketed and finialled):
 *  (pass 2: the slim shafts' and lesser pinnacles' crockets withdrawn, invisible from the frozen view, the w20 p1 landing scorer) each buttress base (the `baseHeight` m OSM blocks under `baseMax` m2) stands in `steps`, each
 *  [out past its plan rectangle, height] in m, in `stepTone` of the stone (the lit stone, 1.15, left them a dark stepped mass from below). And SCOTT_TIP.scale 0.3 to 0.22 (the needle over the last gallery
 *  "short and stubby": a slimmer pyramid to the same OSM top). ASSUMED, by eye off R-wv3-b. */
export const SCOTT_W20={baseHeight:3,baseMax:30,stepTone:2.1,nosing:.15,nosingTone:3,steps:[[.6,.9],[.4,1.6],[.2,2.3]]};
export const SCOTT_GABLET={width:.3,pitch:2,minRise:1,maxRise:3,depth:.35,finial:.16,spireCrockets:[.15,.3,.45,.6,.75],crocket:.3,rake:[.3,.65],rakeCrocket:.26} as const;
/** W8 C2 (absolute scorer, waves 6-7: the gallery openings solid where R-wv3-b shows sky through every stage's arcade): each SCOTT_TIERS
 *  stage is built open: four walls `wall` m thick on its plan rectangle, each pierced by SCOTT_GALLERY's lancets, here `width` of the
 *  face (not 0.55: wider, so the sky reads through), with their reveals, a floor and ceiling, and a stair core `core` of the stage's
 *  plan in the middle. ASSUMED, by eye off R-wv3-b. */
/** Pass 2 (scorer: a lit mid-brown lozenge inside the left lancets, the far wall's inner face seen through the near opening): the
 *  stage's inside, its walls' inner faces, floor, ceiling and core, at `inside` of the stone's tone, the shade within the stage (pass 3:
 *  0.3 to 0.12, as SCOTT_SOOT.lift lightened the stone by day (2.8 in wave 8, 1.15 since)). ASSUMED. */
/** W15 C2 (both city scorers, 55ec11cb: the upper stages "near-black uniform slots"): `inside` 0.12 to 0.18, the stage's shade a
 *  step under the reveals' soot-free stone, short of pass 2's lit lozenge (0.3 at lift 2.8). ASSUMED. */
/** W19 C2: `foot`, the stage wall's tone at its floor behind the walk's parapet, rising to the stone's at the lancets' sill
 *  (SCOTT_GALLERY_WALK's open lights). ASSUMED. */
export const SCOTT_OPEN={wall:.45,width:.72,core:.42,inside:.26,foot:.45} as const;
/** W8 pass 3: the recesses' `tone` 0.16 to 0.07, as SCOTT_SOOT.lift lightened the stone by day (2.8 in wave 8, 1.15 since) (they keep about their old shade). */
export const SCOTT_GALLERY={width:.55,sill:1,head:1.2,proud:.03,tone:.07,lancets:3,mullion:.35,point:.7} as const;
/** The Scott Monument's stone over the ashlar texture (average 0xa99a7c): to about 0x5d5953, the sooted Binny sandstone's dark
 *  grey-brown (R-wv3-b: near-black in shade, only dark brown where lit), darker than the city. Round 4 took it a quarter darker than
 *  round 3's 0x6e6962 (scorer's round 3 note), to 0x534f4a, which rendered near-black in sun too (scorer's round 5 note); round 6 is about
 *  half way back (x1.12, the same hue), short of round 3's 0xa6adc9, which the round 3 scorer found too light. The Calton monuments' paler Craigleith stone: to about 0x87837c. ASSUMED. */
export const SCOTT_STONE=0x8c92a9,MONUMENT_STONE=0xccd9ff;
/** W4 C2 (the stone read one flat smooth brown; R-wv3-b: the sooted Binny sandstone is near-black in streaks down the shafts and under
 *  the ledges, browner where weathered clean): the monument's own program shades its stone by two value noises in world space, streaks
 *  stretched `streak` times down the height on a `cell` m lattice, and broad `patch` m patches (W5: their mix
 *  toned as below).
 *  ASSUMED; the mean stays about the stone's tone. */
/** W5 C2 (scorer, wave 4: the soot is invisible by day, the stone one flat brown; R-wv3-b: near-black streaks against warmer, browner
 *  weathered stone): the shade is pushed through `contrast` (a smoothstep over that share of the noise's middle), from `dark`, a near-black
 *  that keeps a trace of brown, to `warm`, the weathered stone's warmer brown, as colour multipliers over the stone. ASSUMED tones. */
/** W6 C2 (scorer, wave 5: the stone still one smooth brown from the frozen view): the shade's ramp narrowed (contrast .6 to .38) so the
 *  noise splits into near-black soot and weathered stone rather than settling at its middle, the soot darker (.44 to .38) and the
 *  weathered stone a little paler and greyer, the mean about as before (SCOTT_STONE, pinned, is not changed). ASSUMED tones. */
/** W7 C2 (scorer, wave 6: the stone mid-brown where R-wv3-b's is sooty near-black): the ramp's middle moved from the noise's middle (0.5)
 *  up to `mid`, so most of the stone falls to soot, the rest weathered stone (the tones are not changed). Pass 2 (blind scorer: a little more
 *  lighter sandstone between the soot): 0.62 to 0.57. ASSUMED. */
/** W8 C2 (absolute scorer: the stone one even dark brown; R-wv3-b: lit grey-brown stone, near-black soot in its streaks and
 *  recesses, about 0.56 of the Balmoral's facade in the frame, ours 0.11): by day (the lift falls to 1 with the night level,
 *  materials.ts windowNight, so the floodlit monument is as before) the stone `lift` times as light under the soot streaks (W7's
 *  tones, `dark` and `warm`, unchanged), and the sun's direct light `sun` times as strong, so a lit face stands out from the shaded ones
 *  (it scales with the sun). Pass 2's darker base tone (.2/.19/.19 over more of the stone) took the body to 0.03 of the facade: undone.
 *  Wave 9 (p3 scorer: at 2.8 the body box, x 595-680 y 430-600, was 1.22 of the Balmoral's lit facade, x 965-1100 y 590-650, by
 *  median; R-wv3-b about 0.59-0.64): `lift` 1.15, the box 0.6 (MEASURED on wv-scott-monument). ASSUMED, measured against R-wv3-b. */
/** W15 C2 (both city scorers, 55ec11cb: the upper stages crush to near-black slots, where R-wv3-b's dark stone shows mid-tone sunlit
 *  faces): `sun` 1.45 to 2.1, the sunlit faces lifted; and by day the sky's light on the stone `sky` times as strong (it falls to 1
 *  with the night level, as `lift`): pass 2, restored (the p1c capture: the upper-stage box median 39 to 42, the arch 21 to 25). ASSUMED. */
/** W18 C2 (7a84404b baseline, s1: the body an even mid grey-brown, lighter than R-wv3-b's sooted stone; s2 the upper median (64,56,51),
 *  dark): MEASURED on wv-scott-monument at 7a84404b the stone's median (x 575-735 y 150-600, sky out) 64, R-wv3-b's monument about 65-75 by
 *  value but against a cloud sky of about 180 where ours stands on a blue of about 145, so it reads a step lighter in the frame: the day
 *  `lift` 1.15 to 0.9 (pass 2: 1.0 took that median only to 58) (the floodlit monument unchanged: the lift falls to 1 with the night level). ASSUMED, measured against R-wv3-b. */
/** W19 C2 (w18 p2 landing scorer: from wv-scott-monument the lit faces of the body still luma 90-110, where R-wv3-b's sooted stone is
 *  near-black, lit faces about 55-70, shaded 15-25): by day the sun's direct light on the stone is `sunDay` times, not `sun` (MEASURED
 *  on d448d98e, box x 575-735 y 150-600, sky out: p75 80, p90 108); after dark it climbs back to `sun` with the night level, so the
 *  floodlit monument (the flood lamps are direct light too) is as before. ASSUMED, measured against R-wv3-b. */
export const SCOTT_SOOT={cell:.9,streak:6,patch:7,contrast:.38,mid:.57,dark:[.38,.355,.34],warm:[1.55,1.42,1.2],sun:2.1,sunDay:.75,lift:.9,sky:1.5} as const,SCOTT_SOOT_KEY='scott-soot';
/** W7 C2 (scorer, wave 6: the spire tapers as a smooth cone; R-wv3-b shows each stage ending in a gallery round the spire, a pierced
 *  balustrade between corner pinnacles): at the top of the canopy stage and of each SCOTT_TIERS stage but the last, a narrow walk set into
 *  the shaft, `out` m out from the stage's faces and `floor` m thick on a corbel course `corbelOut` m out and `corbel` m deep; round its edge
 *  a balustrade `parapet` m high and `wall` m thick, pierced along each face by `openings` dark openings a share `open` of its length, from
 *  `sill` m over the floor to `head` m under its rail; and a crocketed pinnacle `pinnacle` m square and `spire` m tall at each corner.
 *  Pass 2 (blind scorer: pass 1's 0.55-0.7 m full-width plates read as shelves): narrower, pierced, with the corner pinnacles. ASSUMED. */
/** W18 C2 (7a84404b baseline, both city scorers: the gallery parapets thick flat slabs with square black holes; R-wv3-b's lighter,
 *  pierced Gothic balustrades): `openings` 7 to 9 a face, each a pointed light (its head rising `point` of its width), `open` 0.55 to
 *  0.62 of the cell, from `sill` 0.15 to 0.1 m to `head` 0.22 to 0.14 m under the rail; and seen through, not black: `through`, the
 *  shaded stage wall a short way behind (was SCOTT_GALLERY.tone, 0.07). ASSUMED, by eye off R-wv3-b. */
/** W19 C2 (w18 p2 landing scorer: the lights still dark cut-outs in a slab, no sky through; R-wv3-b's balustrades are open fretwork
 *  under a coping): the lights are open through the parapet (`through` now the tone of their jambs and heads in the wall's thickness),
 *  and a coping `copeH` m deep stands `cope` m proud of both faces along its top. ASSUMED, by eye off R-wv3-b. */
export const SCOTT_GALLERY_WALK={out:.32,floor:.25,corbel:.5,corbelOut:.15,parapet:.95,wall:.14,openings:9,open:.62,sill:.1,head:.14,point:.6,through:.4,pinnacle:.36,spire:2.2,cope:.05,copeH:.1} as const;
/** W16 C2 (both city scorers on 1e96ba5b and the w15 landing scorer: the upper stages, x 590-680 y 140-450, a stone median 15 where
 *  R-wv3-b's sunlit faces read mid-tone): by day the stone over the canopy (`upper`'s world heights, from the canopy's top to the
 *  last tier's) grows `up` times as light, smoothly (pass 2: from the vault's springing, full by the second tier's top, 1.9 not 1.7: the
 *  p1 capture, from the canopy's top to the last tier's at 1.7, took the box's stone median 15 to 20 only, the first tier still black), falling to 1 with the night level as `lift` (the floodlit monument unchanged): the
 *  slender stages stand clear of the gardens' trees and the street, open to the whole sky, where the piers stand in the canopy's and
 *  the trees' shade. ASSUMED, measured on wv-scott-monument. */
/** Pass 3 (landing scorer, w16 p1: from wv-roof-from-north-bridge the spire's top third went pale grey-beige, x 715-745 y 233-265
 *  median 108 against 53 on main and 68 for the body below; R-wv3-b's tip is as blackened as the rest): over the last tier and the
 *  spire (`upper.fade` to `upper.tip`, world heights) the lift falls back to `tip`, so the tip is never lighter than the stages (under
 *  1: the p3a capture at 1.15 still measured that box 88 against the body's 72, the spire's sunward faces lit by SCOTT_SOOT.sun 2.1). ASSUMED. */
export const SCOTT_UPPER={up:1.9,tip:.75} as const;
/** W17 C2 (w16 p2 landing scorer: from wv-scott-monument the spire, x 615-650 y 140-200, is a median 15 and the upper stages, x 590-680
 *  y 140-450, about 24, where R-wv3-b reads about 70-80 throughout; yet from wv-roof-from-north-bridge the last gallery tier's lit
 *  pinnacle tops and parapet, x 700-760 y 257-269, read 109 against the body's ~70): over the canopy (SCOTT_UPPER's range) the day lift
 *  also depends on which way the stone faces, never on the camera. A face turned west (and, `south` as much, south) looks over the
 *  open gardens, the shaded side the noon sun leaves to the sky and the lawns' bounce: the sky and bounce light on it is `west` times as
 *  strong, warmed by `bounce` (the sunlit sandstone and lawns round it; the sky alone turned the lifted stone blue-grey), the sun on
 *  it left as it was (an albedo lift took the sunlit south-west chamfers to pale strips). Over the
 *  last stages (from the second tier's top to the third's, SCOTT_UPPER's fade) a face turned up (the walks, ledges and pinnacle
 *  tops, sunlit) takes `top` and one turned east `east`: the lit faces the roof view sees fall to the body's tone. Falls to 1 with the
 *  night level, as SCOTT_SOOT.lift (the floodlit monument unchanged). ASSUMED, measured on wv-scott-monument and wv-roof-from-north-bridge. */
/** Pass 3 (the p2 capture at `west` 8: the west faces 150-190, lighter than the sunlit south faces' ~95, the light read from the
 *  wrong side; R-wv3-b's stone is dark grey-brown on every face): `west` 8 to 5.5, `south` 0.2 to 0.45, the two faces nearer. */
/** Pass 4 (w17 p1 landing scorer: from wv-scott-monument the first open stage, x 585-625 y 380-440, a dark band, its west face
 *  18-26, under both the lifted stages above and the body below; R-wv3-b has none): the west faces take their whole lift from the
 *  open stages' foot (`foot`, the spire part's walls' top, 21.11 m), the same at every height over it: the sky and bounce light is
 *  `west` times SCOTT_UPPER.up over the stone's own height lift there (so neither the slower albedo ramp under the second tier nor
 *  the fade over the spire leaves a band); `west` 5.5 to 3.5, the middle stages (80-84 on the p3 capture) to the band's tone. */
/** Pass 4b (the 4a capture: the 15-21 m ramp lit the buttress towers' and flying arches' upper west faces in a soft pale gradient):
 *  the west lift is the spire column's alone, whole above the open stages' first walk (from `course` m under the foot, its corbel
 *  course) and within `reach` m of the spire's axis (its stages and pinnacles reach 6.2 m, the buttress towers start at 7.3). */
/** Pass 4c (the 4b capture: the first stage's box, x 585-625 y 380-440, 43 against the body's 48; the middle stages 52-64): `west`
 *  3.5 to 4. */
/** Pass 5 (w17 p2 landing scorer: a black collar under the first gallery, x 590-640 y 442-485, 13 between ~70 above and 76-117
 *  below; the second stage's west face, x 598-606 y 300-340, 118 against the sunlit south's 80, the light flipped at the gallery line;
 *  pale soft strips at the gallery ends, x 585-604 y 260-340; and from wv-roof-from-north-bridge the spire tip, x 700-760 y 233-257,
 *  a black cap, 56 to 37): the sky and bounce lift is the same on every upright face of the column not turned east (`shade`, the
 *  share 1 - n.x, so a west face takes no more than a south one and the sun keeps the south the lighter), `west` 4 to 1.7 times
 *  SCOTT_UPPER.up over the stone's height lift; from the canopy's top (`from`, 15 m) up, whole `course` m over it (the collar is
 *  the spire part's walls, 15 to 21.11 m); fading out between `reach` m from the spire's axis (the walks 5.9 m, the flying arches'
 *  outer ends and the buttress towers from 7.3 m untouched); and the tops' and east faces' darkening over the last stages only
 *  round the last walk (`walk`, m over its floor: its parapet and corner pinnacles), the spire over it back to its own tone. ASSUMED,
 *  measured on wv-scott-monument and wv-roof-from-north-bridge. */
/** Pass 5b (the 5a capture at `west` 1.7: the second stage's west face 59, under the south, but the first stage 26 and the collar 35:
 *  the soot's broad patches, near-black against weathered stone four times as light, set one stage's wall light and the next's
 *  dark, and any lift strong enough for the dark stage made the light one pale): on the faces the lift reaches, by day, the soot's
 *  shade is drawn `evenness` of the way to `even` (its share 0.4 of the way from SCOTT_SOOT.dark to .warm), so each stage reads the
 *  same; `west` 1.7 to 2.4. ASSUMED. */
/** Pass 5c (the 5b capture: where the lift began, at the canopy's top, a hard line crossed the arch gable and the shafts, x 585-690
 *  y ~485): it eases in from `below` m under the canopy's top, over the arch heads, not at one height. ASSUMED. */
export const SCOTT_FACING={below:6,course:.8,reach:[6.4,7.2],walk:[2.5,4.5],evenness:.6,even:[.85,.78,.68],west:2.4,top:.45,east:.45,bounce:[1,.9,.75]} as const;
/** W28 C2: the day weathering and the lower stage's blind arcade (SCOTT_W28), over the monument's base `base` (world y). Needs vScottW
 *  and vScottN (the facing lift's); the arcade only on the plain stone (vertex colour 1), so it is guarded on USE_COLOR. */
/** W28 pass 2: the plain stone faces narrower than SCOTT_W28.relief.minWidth m in the arcade's band (a pier's or shaft's side)
 *  take its `marker` colour, 1 to the eye, so the arcade (drawn on colour 1 only) leaves them plain. */
function scottNarrowFaces(b:Batch,base:number):void{const R=SCOTT_W28.relief,P=b.positions,N=b.normals,C=b.colors,I=b.indices;
 // a face is all its coplanar plain triangles (an OSM ring's collinear short edges split one wall into strips): its width the
 // extent of the plane's triangles along it
 const planes=new Map<string,{tris:number[];lo:number;hi:number}>();
 for(let t=0;t<I.length;t+=3){const v=[I[t],I[t+1],I[t+2]];if(!v.every(i=>C[3*i]===1&&C[3*i+1]===1&&C[3*i+2]===1))continue;
  const nx=N[3*v[0]],ny=N[3*v[0]+1],nz=N[3*v[0]+2];if(Math.abs(ny)>=.3)continue;const l=Math.hypot(nx,nz)||1,tx=-nz/l,tz=nx/l;
  const ys=v.map(i=>P[3*i+1]-base);if(Math.max(...ys)<R.from||Math.min(...ys)>R.to)continue;
  const ss=v.map(i=>P[3*i]*tx+P[3*i+2]*tz),d=(P[3*v[0]]*nx+P[3*v[0]+2]*nz)/l,k=`${Math.round(Math.atan2(nz,nx)*100)},${Math.round(d*10)}`;
  const g=planes.get(k)??{tris:[],lo:Infinity,hi:-Infinity};g.tris.push(t);g.lo=Math.min(g.lo,...ss);g.hi=Math.max(g.hi,...ss);planes.set(k,g);}
 for(const g of planes.values())if(g.hi-g.lo<R.minWidth)for(const t of g.tris)for(const i of [I[t],I[t+1],I[t+2]])C[3*i]=C[3*i+1]=C[3*i+2]=R.marker;
}
/** W28 pass 2: inside an arch gablet's field (SCOTT_GABLES), no arcade. */
function scottGableClip(g:{a:readonly number[];b:readonly number[];z:readonly number[];n:readonly number[]}):string{const R=SCOTT_W28.relief,f=(v:number)=>v.toFixed(3);
 const w=Math.hypot(g.b[0]-g.a[0],g.b[2]-g.a[2]),u=[(g.b[0]-g.a[0])/w,(g.b[2]-g.a[2])/w],rise=g.z[1]-g.a[1];
 return ` { vec3 gd = vScottW - vec3( ${g.a.map(f).join(', ')} ); float gh = gd.y / ${f(rise)};
  if ( abs( dot( gd.xz, vec2( ${f(g.n[0])}, ${f(g.n[2])} ) ) ) < ${f(R.gable)} && gh > ${f(-R.below)} && gh < 1.05 && abs( dot( gd.xz, vec2( ${f(u[0])}, ${f(u[1])} ) ) - ${f(w/2)} ) < ${f(w/2)} * ( 1.0 - clamp( gh, 0.0, 1.0 ) ) + ${f(R.gableMargin)} ) rg = true; }
`;}
function scottW28(base:number,gables:readonly {a:readonly number[];b:readonly number[];z:readonly number[];n:readonly number[]}[]=[]):string{const W=SCOTT_W28,R=W.relief,f=(v:number)=>v.toFixed(3);
 return `diffuseColor.rgb *= mix( mix( ${f(W.weather[0])}, ${f(W.weather[1])}, smoothstep( 0.25, 0.75, scottNoise( vScottW / vec3( ${f(W.cell)}, ${f(W.cell*W.stretch)}, ${f(W.cell)} ) + 7.3 ) ) ), 1.0, clamp( uScottNight, 0.0, 1.0 ) );
#ifdef USE_COLOR
{
 vec3 rn = normalize( vScottN );
 float rh = vScottW.y - ${f(base)};
 bool rg = false;
${gables.map(g=>scottGableClip(g)).join('')} if ( !rg && abs( rn.y ) < 0.3 && rh > ${f(R.from)} && rh < ${f(R.from+Math.floor((R.to-R.from)/R.tier)*R.tier)} && all( lessThan( abs( vColor.rgb - vec3( 1.0 ) ), vec3( 0.0002 ) ) ) ) {
  vec2 rt = normalize( vec2( - rn.z, rn.x ) );
  float rs = dot( vScottW.xz, rt );
  float ru = abs( fract( rs / ${f(R.bay)} ) - 0.5 );
  float rv = fract( ( rh - ${f(R.from)} ) / ${f(R.tier)} );
  float rpu = fwidth( rs ) / ${f(R.bay)} + 0.001;
  float rpv = fwidth( rh ) / ${f(R.tier)} + 0.001;
  float rk = 1.0 - smoothstep( ${f(R.fade[0])}, ${f(R.fade[1])}, max( fwidth( rs ), fwidth( rh ) ) );
  float rw = ${f(R.open/2)} * ( 1.0 - pow( clamp( ( rv - 0.62 ) / 0.24, 0.0, 1.0 ), 1.6 ) );
  float rin = ( 1.0 - smoothstep( rw - rpu, rw + rpu, ru ) ) * smoothstep( 0.12 - rpv, 0.12 + rpv, rv ) * ( 1.0 - smoothstep( 0.86 - rpv, 0.86 + rpv, rv ) );
  float rsill = ( 1.0 - smoothstep( ${f(R.open/2)}, ${f(R.open/2)} + rpu, ru ) ) * smoothstep( 0.085 - rpv, 0.085, rv ) * ( 1.0 - smoothstep( 0.12 - rpv, 0.12, rv ) );
  diffuseColor.rgb *= mix( 1.0, mix( mix( 1.0, ${f(R.recess)}, rin ), ${f(R.edge)}, rsill ), rk );
 }
}
#endif
`;}
/** W29 C2: the two-sided weathering (SCOTT_W29), by day, faded with the pixel footprint. Needs vScottW. */
function scottW29Weather():string{const W=SCOTT_W29,f=(v:number)=>v.toFixed(3);
 return `{ float qk = 1.0 - smoothstep( ${f(W.fade[0])}, ${f(W.fade[1])}, length( fwidth( vScottW ) ) );
 float qw = mix( ${f(W.weather[0])}, ${f(W.weather[1])}, smoothstep( 0.2, 0.8, scottNoise( vScottW / vec3( ${f(W.cell)}, ${f(W.cell*W.stretch)}, ${f(W.cell)} ) + 19.7 ) ) );
 diffuseColor.rgb *= mix( 1.0, qw, qk * ( 1.0 - clamp( uScottNight, 0.0, 1.0 ) ) ); }
`;}
/** W30 C2: by day the plain stone sooted and, over the canopy, greyed; the lit trim lifted; not in the crossing's core (SCOTT_W30). Needs vScottW. */
function scottW30(axis:readonly [number,number],base:number,from:number,to:number):string{const W=SCOTT_W30,C=SCOTT_W29,f=(v:number)=>v.toFixed(3);
 return `#ifdef USE_COLOR
{ float wday = 1.0 - clamp( uScottNight, 0.0, 1.0 );
 float wv = vColor.g;
 float wc = ( 1.0 - smoothstep( ${f(C.core[0])}, ${f(C.core[1])}, length( vec2( ${f(axis[0])}, ${f(axis[1])} ) - vScottW.xz ) ) ) * ( 1.0 - smoothstep( ${f(base+C.under)}, ${f(base+C.under+2)}, vScottW.y ) );
 float wp = smoothstep( ${f(W.plain[0])}, ${f(W.plain[1])}, wv ) * ( 1.0 - smoothstep( ${f(W.plain[2])}, ${f(W.plain[3])}, wv ) ) * ( 1.0 - wc ) * wday;
 float wt = smoothstep( ${f(W.trim[0])}, ${f(W.trim[1])}, wv ) * ( 1.0 - smoothstep( ${f(W.trim[2])}, ${f(W.trim[3])}, wv ) ) * wday;
 float wg = dot( diffuseColor.rgb, vec3( 0.299, 0.587, 0.114 ) );
 diffuseColor.rgb = mix( diffuseColor.rgb, vec3( wg ), ${f(W.neutral)} * smoothstep( ${f(from)}, ${f(to)}, vScottW.y ) * wp );
 diffuseColor.rgb *= mix( 1.0, ${f(W.body)}, wp ) * mix( 1.0, ${f(W.lift)}, wt );
 float wk = 1.0 - smoothstep( ${f(W.fade[0])}, ${f(W.fade[1])}, length( fwidth( vScottW ) ) );
 diffuseColor.rgb *= mix( 1.0, mix( ${f(W.weather[0])}, ${f(W.weather[1])}, smoothstep( 0.3, 0.7, scottNoise( vScottW / vec3( ${f(W.cell)}, ${f(W.cell*W.stretch)}, ${f(W.cell)} ) + 31.1 ) ) ), wt * wk ); }
#endif
`;}
/** W30 pass 2: by day the plain stone's shade lifted (SCOTT_W30.shadow), outside the crossing's core. Needs vScottW. */
function scottW30Light(axis:readonly [number,number],base:number):string{const W=SCOTT_W30,C=SCOTT_W29,f=(v:number)=>v.toFixed(3);
 return `
#ifdef USE_COLOR
{ float sday = 1.0 - clamp( uScottNight, 0.0, 1.0 );
 float sc = ( 1.0 - smoothstep( ${f(C.core[0])}, ${f(C.core[1])}, length( vec2( ${f(axis[0])}, ${f(axis[1])} ) - vScottW.xz ) ) ) * ( 1.0 - smoothstep( ${f(base+C.under)}, ${f(base+C.under+2)}, vScottW.y ) );
 float sp = smoothstep( ${f(W.plain[0])}, ${f(W.plain[1])}, vColor.g ) * ( 1.0 - smoothstep( ${f(W.plain[2])}, ${f(W.plain[3])}, vColor.g ) ) * ( 1.0 - sc ) * sday;
 float sdl = dot( reflectedLight.directDiffuse, vec3( 0.2126, 0.7152, 0.0722 ) );
 float sil = dot( reflectedLight.indirectDiffuse, vec3( 0.2126, 0.7152, 0.0722 ) );
 float ss = 1.0 - smoothstep( ${f(W.shadeShare[0])}, ${f(W.shadeShare[1])}, sdl / max( sdl + sil, 0.00001 ) );
 reflectedLight.indirectDiffuse *= mix( 1.0, ${f(W.shadow)}, ss * sp );
 reflectedLight.indirectDiffuse += ${f(W.fill)} * vec3( ${SCOTT_FACING.bounce.map(f).join(', ')} ) * diffuseColor.rgb * ss * ( 1.0 - sc ) * sday; }
#endif`;}
/** W29 C2: by day the sun up, the sky down on the body, and up in the crossing under the canopy (SCOTT_W29). Needs vScottW, vScottN. */
function scottW29Light(axis:readonly [number,number],base:number):string{const W=SCOTT_W29,f=(v:number)=>v.toFixed(3);
 return `
{ vec3 qn = normalize( vScottN ); vec2 qa = vec2( ${f(axis[0])}, ${f(axis[1])} ) - vScottW.xz; float qd = max( length( qa ), 0.001 );
 float qc = ( 1.0 - smoothstep( ${f(W.core[0])}, ${f(W.core[1])}, qd ) ) * ( 1.0 - smoothstep( ${f(base+W.under)}, ${f(base+W.under+2)}, vScottW.y ) );
 float qout = smoothstep( ${f(W.outward[0])}, ${f(W.outward[1])}, - dot( qn.xz, qa / qd ) ) * smoothstep( ${f(W.away[0])}, ${f(W.away[1])}, qd );
 float qin = qc * ( 1.0 - qout );
 float qday = 1.0 - clamp( uScottNight, 0.0, 1.0 );
 float qdl = dot( reflectedLight.directDiffuse, vec3( 0.2126, 0.7152, 0.0722 ) );
 float qil = dot( reflectedLight.indirectDiffuse, vec3( 0.2126, 0.7152, 0.0722 ) );
 float qh = 1.0 - smoothstep( ${f(base+W.low[0])}, ${f(base+W.low[1])}, vScottW.y );
 float qlo = qh * ( 1.0 - smoothstep( ${f(W.shadeShare[0])}, ${f(W.shadeShare[1])}, qdl / max( qdl + qil, 0.00001 ) ) );
 reflectedLight.indirectDiffuse *= mix( vec3( 1.0 ), mix( vec3( mix( ${f(W.shade)}, 1.0, qh ) ), ${f(W.low[2])} * vec3( ${SCOTT_FACING.bounce.map(f).join(', ')} ), qlo ), qday );
 reflectedLight.indirectDiffuse += ${f(W.fill)} * vec3( ${SCOTT_FACING.bounce.map(f).join(', ')} ) * diffuseColor.rgb * max( qlo, qin ) * qday;
 float qfl = ( 1.0 - smoothstep( ${f(W.floorCore[0])}, ${f(W.floorCore[1])}, qd ) ) * ( 1.0 - smoothstep( ${f(base+W.under)}, ${f(base+W.under+2)}, vScottW.y ) ) * ( 1.0 - qout );
 reflectedLight.indirectDiffuse = max( reflectedLight.indirectDiffuse, ${f(W.floor)} * vec3( ${SCOTT_FACING.bounce.map(f).join(', ')} ) * qfl * qday - reflectedLight.directDiffuse );
 reflectedLight.indirectDiffuse *= mix( 1.0, ${f(W.inside)}, qin * qday );
 reflectedLight.directDiffuse *= mix( 1.0, ${f(W.sun)}, qday ); }`;}
/** W32 C2: by day the soot pattern's streaks calmed: its pale side `pale` times, its dark side `dark` times (SCOTT_W32). Needs vScottW. */
function scottW32Tone():string{const W=SCOTT_W32,S=SCOTT_SOOT,f=(v:number)=>v.toFixed(3);
 return `{ float zday = 1.0 - clamp( uScottNight, 0.0, 1.0 );
 float zs = 0.55 * scottNoise( vec3( vScottW.x / ${f(S.cell)}, vScottW.y / ${f(S.cell*S.streak)}, vScottW.z / ${f(S.cell)} ) ) + 0.45 * scottNoise( vScottW / ${f(S.patch)} + 3.1 );
 float zt = smoothstep( ${f(S.mid-S.contrast/2)}, ${f(S.mid+S.contrast/2)}, clamp( zs, 0.0, 1.0 ) );
 diffuseColor.rgb *= mix( 1.0, mix( ${f(W.dark)}, ${f(W.pale)}, zt ), zday ); }
`;}
/** W33 C2: by day the gable walls' planes darkened, the arrises over the walk lifted, the collar feathered, the base niches deepened
 *  (SCOTT_W33). Needs vScottW, vScottN (and scottUp, the W17 evening's share, when `evened`: no feathering there). */
function scottW33(axis:readonly [number,number],base:number,evened:boolean):string{const W=SCOTT_W33,S=SCOTT_SOOT,P=SCOTT_W32,A=SCOTT_W26.arris,f=(v:number)=>v.toFixed(3);
 const soot=(t:string)=>`( mix( vec3( ${S.dark.map(f).join(', ')} ), vec3( ${S.warm.map(f).join(', ')} ), ${t} ) * mix( ${f(P.dark)}, ${f(P.pale)}, ${t} ) )`;
 return `#ifdef USE_COLOR
{ float gday = 1.0 - clamp( uScottNight, 0.0, 1.0 );
 vec3 gn = normalize( vScottN );
 vec2 ga = vScottW.xz - vec2( ${f(axis[0])}, ${f(axis[1])} );
 float gh = vScottW.y - ${f(base)};
 float gl = 1.0 - smoothstep( ${f(W.top[0])}, ${f(W.top[1])}, gh );
 float gv = gday * ( 1.0 - smoothstep( ${f(W.plain[0])}, ${f(W.plain[1])}, abs( vColor.g - 1.0 ) ) ) * ( 1.0 - smoothstep( ${f(W.slope[0])}, ${f(W.slope[1])}, abs( gn.y ) ) );
 float go = smoothstep( ${f(W.body[0])}, ${f(W.body[1])}, length( ga ) );
 float gz = mix( 1.0, ${f(W.wall)}, ( 1.0 - go ) * smoothstep( ${f(W.low[0])}, ${f(W.low[1])}, gh ) );
 diffuseColor.rgb *= mix( 1.0, mix( ${f(W.upper)}, gz, gl ), gv );
 diffuseColor.rgb *= mix( 1.0, ${f(W.arris)}, gday * ( 1.0 - gl ) * ( 1.0 - smoothstep( 0.02, 0.05, abs( vColor.g - ${f(A)} ) ) ) );
 float gt = smoothstep( ${f(S.mid-S.contrast/2)}, ${f(S.mid+S.contrast/2)}, clamp( 0.55 * scottNoise( vec3( vScottW.x / ${f(S.cell)}, vScottW.y / ${f(S.cell*S.streak)}, vScottW.z / ${f(S.cell)} ) ) + 0.45 * scottNoise( vScottW / ${f(S.patch)} + 3.1 ), 0.0, 1.0 ) );
 float gf = gday * go${evened?' * ( 1.0 - clamp( scottUp, 0.0, 1.0 ) )':''} * step( ga.x, 0.0 ) * step( 0.0, ga.y ) * smoothstep( 0.1, 0.3, - gn.x ) * ${f(W.feather)} * smoothstep( ${f(W.collar[0])}, ${f(W.collar[1])}, gh ) * ( 1.0 - smoothstep( ${f(W.collar[2])}, ${f(W.collar[3])}, gh ) );
 diffuseColor.rgb *= mix( vec3( 1.0 ), ${soot(`max( gt, ${f(W.share)} )`)} / ${soot('gt')}, gf );
 diffuseColor.rgb *= mix( 1.0, ${f(W.nicheDark)}, gday * ( 1.0 - smoothstep( 0.01, 0.02, abs( vColor.g - ${f(W.niche)} ) ) ) * step( gh, ${f(W.nicheTop)} ) ); }
#endif
`;}
/** W37 C2: by day the copings and the faces turned up over the walk darker and the stone's brown taken out (SCOTT_W37). Needs vScottW, vScottN. */
function scottW37(base:number,from:number,to:number):string{const W=SCOTT_W37,f=(v:number)=>v.toFixed(3);
 return `#ifdef USE_COLOR
{ float qd = 1.0 - clamp( uScottNight, 0.0, 1.0 );
 diffuseColor.rgb *= mix( 1.0, ${f(W.coping)}, qd * smoothstep( ${f(base+SCOTT_W33.top[0])}, ${f(base+SCOTT_W33.top[1])}, vScottW.y ) * ( 1.0 - smoothstep( 0.010, 0.020, abs( vColor.g - ${f(SCOTT_W26.coping)} ) ) ) );
 diffuseColor.rgb *= mix( 1.0, ${f(W.top)}, qd * smoothstep( ${f(base+SCOTT_W33.top[0])}, ${f(base+SCOTT_W33.top[1])}, vScottW.y ) * smoothstep( ${f(W.up[0])}, ${f(W.up[1])}, normalize( vScottN ).y ) );
 diffuseColor.rgb = mix( diffuseColor.rgb, vec3( dot( diffuseColor.rgb, vec3( 0.299, 0.587, 0.114 ) ) ), qd * mix( ${f(W.grey[0])}, ${f(W.grey[1])}, smoothstep( ${f(from)}, ${f(to)}, vScottW.y ) ) ); }
#endif
`;}
/** W34 C2: by day over the walk the shafts and planes sooted, their thin edges and the lancets' heads lit (SCOTT_W34). Needs vScottW, vScottN. */
function scottW34(base:number):string{const W=SCOTT_W34,f=(v:number)=>v.toFixed(3),is=(v:number)=>`( 1.0 - smoothstep( 0.010, 0.020, abs( vColor.g - ${f(v)} ) ) )`;
 return `#ifdef USE_COLOR
{ float hk = ( 1.0 - clamp( uScottNight, 0.0, 1.0 ) ) * smoothstep( ${f(base+SCOTT_W33.top[0])}, ${f(base+SCOTT_W33.top[1])}, vScottW.y );
 float he = clamp( ( vColor.b - vColor.g ) / ${W.mark.toFixed(4)}, 0.0, 1.0 );
 float hu = 1.0 - smoothstep( ${f(W.slope[0])}, ${f(W.slope[1])}, abs( normalize( vScottN ).y ) );
 float hp = smoothstep( ${f(W.planes[0])}, ${f(W.planes[1])}, vColor.g ) * ( 1.0 - smoothstep( ${f(W.planes[2])}, ${f(W.planes[3])}, vColor.g ) ) * hu;
 diffuseColor.rgb *= mix( 1.0, mix( ${f(W.shaft)}, ${f(W.edge)}, smoothstep( ${f(W.at[0])}, ${f(W.at[1])}, he ) ), hk * ${is(SCOTT_W26.arris)} );
 diffuseColor.rgb *= mix( 1.0, ${f(W.plane)}, hk * hp );
 diffuseColor.rgb *= mix( 1.0, ${f(W.cornice)}, hk * ${is(SCOTT_W26.cornice)} );
 diffuseColor.rgb *= mix( 1.0, ${f(W.tracery)}, hk * he * ${is(SCOTT_FACES.lit)} );
 diffuseColor.rgb *= mix( 1.0, ${f(W.recess)}, hk * ( ${[SCOTT_W27.reveal,SCOTT_W27.back,SCOTT_OPEN.inside].map(is).join(' + ')} ) );
 diffuseColor.rgb *= mix( vec3( 1.0 ), vec3( ${W.head.map(f).join(', ')} ), hk * ${is(SCOTT_FACES.lit)} * smoothstep( ${f(W.headAt[0])}, ${f(W.headAt[1])}, 0.5 * ( vColor.b - vColor.g ) / ${W.mark.toFixed(4)} - 0.5 ) ); }
#endif
`;}
export function scottSoot<M extends THREE.Material>(m:M,upper?:{from:number;to:number;fade?:number;tip?:number;foot?:number;axis?:readonly [number,number];base?:number;gables?:readonly {a:readonly number[];b:readonly number[];z:readonly number[];n:readonly number[]}[]}):M{
 const before=m.onBeforeCompile,key=m.customProgramCacheKey(),S=SCOTT_SOOT,f=(v:number)=>v.toFixed(3);
 m.onBeforeCompile=(sh,r)=>{before.call(m,sh,r);
  sh.vertexShader=sh.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 vScottW;').replace('#include <begin_vertex>','#include <begin_vertex>\nvScottW = ( modelMatrix * vec4( transformed, 1.0 ) ).xyz;');
  // W17: the facing lift (SCOTT_FACING) needs the face's world normal, over the canopy only (with `upper` given)
  const facing=upper&&upper.fade!==undefined?upper:undefined,F=SCOTT_FACING;
  if(facing)sh.vertexShader=sh.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 vScottN;').replace('#include <beginnormal_vertex>','#include <beginnormal_vertex>\nvScottN = normalize( mat3( modelMatrix ) * objectNormal );');
  sh.uniforms.uScottNight=windowNight;
  sh.fragmentShader=sh.fragmentShader.replace('#include <common>',`#include <common>
uniform float uScottNight;
varying vec3 vScottW;${facing?'\nvarying vec3 vScottN;':''}
float scottHash( vec3 p ) { p = fract( p * 0.3183099 + 0.1 ); p *= 17.0; return fract( p.x * p.y * p.z * ( p.x + p.y + p.z ) ); }
float scottNoise( vec3 x ) { vec3 i = floor( x ), f = fract( x ); f = f * f * ( 3.0 - 2.0 * f );
 return mix( mix( mix( scottHash( i ), scottHash( i + vec3( 1, 0, 0 ) ), f.x ), mix( scottHash( i + vec3( 0, 1, 0 ) ), scottHash( i + vec3( 1, 1, 0 ) ), f.x ), f.y ),
  mix( mix( scottHash( i + vec3( 0, 0, 1 ) ), scottHash( i + vec3( 1, 0, 1 ) ), f.x ), mix( scottHash( i + vec3( 0, 1, 1 ) ), scottHash( i + vec3( 1, 1, 1 ) ), f.x ), f.y ), f.z ); }
// (no "patch": a reserved word in GLSL ES 3.00, the program fails to compile and the monument vanishes)
vec3 scottSoot( vec3 p ) { float streak = scottNoise( vec3( p.x / ${f(S.cell)}, p.y / ${f(S.cell*S.streak)}, p.z / ${f(S.cell)} ) ), broad = scottNoise( p / ${f(S.patch)} + 3.1 );
 float t = smoothstep( ${f(S.mid-S.contrast/2)}, ${f(S.mid+S.contrast/2)}, clamp( 0.55 * streak + 0.45 * broad, 0.0, 1.0 ) );
 return mix( ${f(S.lift)}${upper?` * mix( 1.0, ${upper.fade!==undefined&&upper.tip!==undefined?`mix( ${f(SCOTT_UPPER.up)}, ${f(SCOTT_UPPER.tip)}, smoothstep( ${f(upper.fade)}, ${f(upper.tip)}, p.y ) )`:f(SCOTT_UPPER.up)}, smoothstep( ${f(upper.from)}, ${f(upper.to)}, p.y ) )`:''}, 1.0, clamp( uScottNight, 0.0, 1.0 ) ) * mix( vec3( ${S.dark.map(f).join(', ')} ), vec3( ${S.warm.map(f).join(', ')} ), t ); }`)
   .replace('#include <color_fragment>','#include <color_fragment>\ndiffuseColor.rgb *= scottSoot( vScottW );'+(upper?`
diffuseColor.rgb *= mix( mix( vec3( ${SCOTT_W25.tint.body.map(f).join(', ')} ), vec3( ${SCOTT_W25.tint.upper.map(f).join(', ')} ), smoothstep( ${f(upper.from)}, ${f(upper.to)}, vScottW.y ) ), vec3( 1.0 ), clamp( uScottNight, 0.0, 1.0 ) );
diffuseColor.rgb *= mix( mix( vec3( ${SCOTT_W26.day.body.map(f).join(', ')} ), vec3( ${SCOTT_W26.day.upper.map(f).join(', ')} ), smoothstep( ${f(upper.from)}, ${f(upper.to)}, vScottW.y ) )${upper.fade!==undefined&&upper.tip!==undefined?` * mix( vec3( 1.0 ), vec3( ${SCOTT_W26.day.tip.map(f).join(', ')} ), smoothstep( ${f(upper.fade)}, ${f(upper.tip)}, vScottW.y ) )`:''}, vec3( 1.0 ), clamp( uScottNight, 0.0, 1.0 ) );`:'')+(facing?`
vec3 scottN = normalize( vScottN ); float scottDay = ( 1.0 - clamp( uScottNight, 0.0, 1.0 ) ) * ${facing.foot!==undefined?`smoothstep( ${f(facing.from-F.below)}, ${f(facing.from+F.course)}, vScottW.y )`:`smoothstep( ${f(facing.from)}, ${f(facing.to)}, vScottW.y )`}${facing.axis?` * smoothstep( ${f(F.reach[1])}, ${f(F.reach[0])}, length( vScottW.xz - vec2( ${f(facing.axis[0])}, ${f(facing.axis[1])} ) ) )`:''}, scottHi = smoothstep( ${f(facing.to)}, ${f(facing.fade!)}, vScottW.y ) * ( 1.0 - smoothstep( ${f(facing.fade!+F.walk[0])}, ${f(facing.fade!+F.walk[1])}, vScottW.y ) );
diffuseColor.rgb *= mix( 1.0, mix( 1.0, ${f(F.top)}, scottHi * clamp( scottN.y, 0.0, 1.0 ) ) * mix( 1.0, ${f(F.east)}, scottHi * clamp( scottN.x, 0.0, 1.0 ) ), scottDay );
${facing.foot!==undefined&&facing.tip!==undefined?`float scottLift = mix( 1.0, mix( ${f(SCOTT_UPPER.up)}, ${f(SCOTT_UPPER.tip)}, smoothstep( ${f(facing.fade!)}, ${f(facing.tip)}, vScottW.y ) ), smoothstep( ${f(facing.from)}, ${f(facing.to)}, vScottW.y ) );
`:''}${facing.foot!==undefined&&facing.tip!==undefined?`float scottUp = scottDay * clamp( 1.0 - scottN.x, 0.0, 1.0 ) * ( 1.0 - clamp( scottN.y, 0.0, 1.0 ) );
diffuseColor.rgb *= mix( vec3( 1.0 ), vec3( ${F.even.map(f).join(', ')} ) * ( ${f(S.lift)} * scottLift ) / max( scottSoot( vScottW ), vec3( 0.01 ) ), ${f(F.evenness)} * scottUp );
`:''}vec3 scottSky = mix( vec3( 1.0 ), vec3( ${F.bounce.map(v=>f(v*F.west)).join(', ')} )${facing.foot!==undefined&&facing.tip!==undefined?` * ( ${f(SCOTT_UPPER.up)} / scottLift )`:''}, scottDay * clamp( 1.0 - scottN.x, 0.0, 1.0 ) * ( 1.0 - clamp( scottN.y, 0.0, 1.0 ) ) );`:''))
   .replace('#include <emissivemap_fragment>',(facing&&facing.base!==undefined?scottW28(facing.base,facing.gables)+(facing.axis?scottW29Weather()+scottW30(facing.axis,facing.base,facing.from,facing.to)+scottW32Tone()+scottW33(facing.axis,facing.base,facing.foot!==undefined&&facing.tip!==undefined)+scottW34(facing.base)+scottW37(facing.base,facing.from,facing.to)+scottW40Upper(facing.base,{top:SCOTT_W33.top,lit:SCOTT_FACES.lit,arris:SCOTT_W26.arris,cornice:SCOTT_W26.cornice,coping:SCOTT_W26.coping,transom:SCOTT_W26.transom.tone,mark:SCOTT_W34.mark}):''):'')+'#include <emissivemap_fragment>')
   .replace('#include <lights_fragment_end>',`#include <lights_fragment_end>\nreflectedLight.directDiffuse *= mix( ${f(S.sunDay)}, ${f(S.sun)}, clamp( uScottNight, 0.0, 1.0 ) );\nreflectedLight.indirectDiffuse *= mix( ${f(S.sky)}, 1.0, clamp( uScottNight, 0.0, 1.0 ) );${facing?'\nreflectedLight.indirectDiffuse *= scottSky;':''}${upper?`\nreflectedLight.indirectDiffuse *= mix( ${f(SCOTT_W26.day.sky)}, 1.0, clamp( uScottNight, 0.0, 1.0 ) );`:''}${upper?.base!==undefined?`\nreflectedLight.directDiffuse *= mix( ${f(SCOTT_W28.sun)}, 1.0, clamp( uScottNight, 0.0, 1.0 ) );`:''}${facing&&upper?.base!==undefined&&upper.axis?scottW29Light(upper.axis,upper.base)+scottW30Light(upper.axis,upper.base):''}`)
   .replace('#include <opaque_fragment>',(facing&&upper?.base!==undefined&&upper.axis?scottW41Tone(upper.base,SCOTT_W33.top,upper.axis):'')+'#include <opaque_fragment>');}; // W41: the lit stone's knee and the lower stage's warmth (waverley-scott-w41.ts)
 m.customProgramCacheKey=()=>`${key}+${SCOTT_SOOT_KEY}`;
 return m;
}
let sceneData:ReturnType<typeof unpackWaverleyScene>|undefined;
const scene=()=>sceneData??=unpackWaverleyScene(sceneFile);
/** W45 C4: the Governor's House box (waverley-calton-w45.ts). */
const w45Box=()=>w45GovernorBox(scene().buildings.find(b=>b.id===GOVERNORS_HOUSE.id)?.outer,GOVERNORS_HOUSE.west);

/** The Scott Monument from its 98 mapped OSM parts, on one common base: the lowest ground under its outline; the Nelson and National
 *  Monuments and the Castle walls (waverley-city-monuments.ts); and, over a full terrain, the ground cover and trees. */
export function buildWaverleyCityLandmarks(ground:Pick<Terrain,'rangeUnder'|'heightAt'>&Partial<Terrain>):WaverleyCityPart {
 const group=new THREE.Group();group.name='waverley-city-landmarks';
 const stats={triangles:0,drawCalls:0},geometries=new Set<THREE.BufferGeometry>(),add=meshAdder(stats,geometries);
 const scott=new Batch({colored:true}),sr=ringOf(data.scott.ring),sb=ground.rangeUnder(sr,2).min;
 // the arches (scottArches): the four piers under the canopy (flat parts to 20 m of over 4 m2), the four corner buttress towers, and
 // OSM's stepped arch parts (raised parts ending at 20 m), which the clean pointed arches replace
 const spirePart=data.scott.parts.find(p=>p.id===SCOTT_SPIRE)!,ctr=centre(sr),angle=(r:Pt[])=>{const c=centre(r);return Math.atan2(c[1]-ctr[1],c[0]-ctr[0]);};
 const piers=data.scott.parts.filter(p=>!p.minHeight&&p.height===20&&p.roofShape==='flat'&&areaOfRing(ringOf(p.ring))>4).map(p=>ringOf(p.ring)).sort((a,b)=>angle(a)-angle(b));
 const towers=data.scott.parts.filter(p=>p.id!==SCOTT_SPIRE&&p.roofShape==='pyramidal'&&p.roofHeight>0).map(p=>ringOf(p.ring));
 const near=(r:Pt[])=>{const c=centre(r);return towers.reduce((m,t)=>{const a=centre(t),b=centre(m);return Math.hypot(a[0]-c[0],a[1]-c[1])<Math.hypot(b[0]-c[0],b[1]-c[1])?t:m;});};
 const arches=scottArches(scott,[...piers.map((a,i)=>({a,b:piers[(i+1)%piers.length]})),...piers.map(a=>({a,b:near(a)}))],
  data.scott.parts.filter(p=>p.minHeight>0&&p.height===20&&p.id!==SCOTT_SPIRE).map(p=>({...p,ring:ringOf(p.ring)})),{ring:ringOf(spirePart.ring),minHeight:spirePart.minHeight},sb);
 // W12 C2: attached shafts, crockets and niches on the piers, buttress towers and buttress bases (scottFaces); W15: the niches'
 // figures, in the monument's own stone (its sun, soot and night flood)
 scottFaces(scott,data.scott.parts.filter(p=>p.id!==SCOTT_SPIRE&&!p.minHeight&&areaOfRing(ringOf(p.ring))>4&&(p.roofShape==='flat'||(p.roofShape==='pyramidal'&&p.roofHeight>0)))
  .map(p=>({ring:ringOf(p.ring),minHeight:p.minHeight,top:p.height-(p.roofShape==='pyramidal'?p.roofHeight:0),inward:p.roofShape==='pyramidal'&&p.roofHeight>0,lining:piers.some(r=>r.length===p.ring.length&&centre(r)[0]===centre(ringOf(p.ring))[0])?spirePart.minHeight:undefined})),sb,centre(ringOf(spirePart.ring)),scott);
 scottW40Niches(scott,data.scott.parts.map(p=>({id:p.id,ring:ringOf(p.ring)})),sb,centre(ringOf(spirePart.ring)),canopiedNiche); // W40: the near pier's niches (waverley-scott-w40.ts)
 // Steell's statue, in the monument's stone (W15 pass 2: the pale monuments' mesh took no flood, navy at night) at SCOTT_FACES.marble
 {const pl=data.scott.parts.find(p=>p.id==='way/445166835');if(pl)scottStatue(scott,centre(ringOf(spirePart.ring)),sb+pl.height,[...SCOTT_FACES.marble] as [number,number,number]);}
 const P=SCOTT_PINNACLES,LIT:[number,number,number]=[SCOTT_FACES.lit,SCOTT_FACES.lit,SCOTT_FACES.lit];
 for(const p of data.scott.parts){const r=ringOf(p.ring),pitched=['pyramidal','cone'].includes(p.roofShape)&&p.roofHeight>0,wallTop=p.height-(pitched?p.roofHeight:0);
  if(arches.has(p.id))continue;
  if(wallTop>p.minHeight)stoneShell(scott,r,sb+p.minHeight,sb+wallTop);
  // W20: each buttress's base (the 3 m OSM blocks round the platform) on a stepped plinth (SCOTT_W20.steps)
  if(!p.minHeight&&p.height===SCOTT_W20.baseHeight&&areaOfRing(r)<SCOTT_W20.baseMax){const R=rectangleOf(r),v:Pt=[-R.u[1],R.u[0]];
   // (pass 2, w20 p1 landing scorer: by day the steps read dark, no paler than the base: each riser in `stepTone`, its top `nosing` m,
   // the edge the noon sun catches, in `nosingTone`)
   // (pass 2c: out on the sides turned away from the monument's middle only: on its inward side the south base's steps covered the
   // platform's sunlit face, x 695-718 y 612-630, with a shaded one)
   const away=(k:Pt)=>(R.c[0]-ctr[0])*k[0]+(R.c[1]-ctr[1])*k[1]>0?1:0,ua=away(R.u),ub=away([-R.u[0],-R.u[1]]),va=away(v),vb=away([-v[0],-v[1]]);
   for(const [o,h]of SCOTT_W20.steps){const ring=[[R.L+o*ua,R.W+o*va],[R.L+o*ua,-R.W-o*vb],[-R.L-o*ub,-R.W-o*vb],[-R.L-o*ub,R.W+o*va]].map(([a,b2])=>[R.c[0]+R.u[0]*a+v[0]*b2,R.c[1]+R.u[1]*a+v[1]*b2] as Pt),t=SCOTT_W20.stepTone,k=SCOTT_W20.nosingTone;
    stoneShell(scott,ring,sb,sb+h-SCOTT_W20.nosing,[t,t,t]);stoneShell(scott,ring,sb+h-SCOTT_W20.nosing,sb+h,[k,k,k]);}}
  // the slim shafts clustered round each buttress (OSM skillion parts of under 1 m2) each end in a crocketed pinnacle
  if(p.roofShape==='skillion'){const c=centre(r),e=Math.sqrt(areaOfRing(r))*P.shaftSide/2;crocketedPinnacle(scott,[[c[0]-e,c[1]-e],[c[0]+e,c[1]-e],[c[0]+e,c[1]+e],[c[0]-e,c[1]+e]],sb+p.height,0,P.shaftSpire,0,[]);continue;}
  if(!pitched)continue;
  if(p.id!==SCOTT_SPIRE){
   // a buttress tower: a slender crocketed spire off a narrow ledge, a pinnacle at each of its four outermost corners
   const c=centre(r),slim=r.map(q=>[c[0]+(q[0]-c[0])*P.towerSpire,c[1]+(q[1]-c[1])*P.towerSpire] as Pt);
   crocketedPinnacle(scott,slim,sb+wallTop,P.towerShaft,p.roofHeight-P.towerShaft,P.towerKnob,[.2,.4,.6,.8],LIT);
   const e=P.towerCorner/2;for(const [sx,sz]of [[1,1],[1,-1],[-1,1],[-1,-1]]){const q=r.reduce((m,v)=>(v[0]-c[0])*sx+(v[1]-c[1])*sz>(m[0]-c[0])*sx+(m[1]-c[1])*sz?v:m),d=Math.hypot(q[0]-c[0],q[1]-c[1])||1,o=[q[0]-(q[0]-c[0])/d*e*1.5,q[1]-(q[1]-c[1])/d*e*1.5];
    crocketedPinnacle(scott,[[o[0]-e,o[1]-e],[o[0]+e,o[1]-e],[o[0]+e,o[1]+e],[o[0]-e,o[1]+e]],sb+wallTop-.1,.5,P.towerCornerSpire,undefined,undefined,LIT);}
   continue;}
  const c=centre(r),at=(k:number)=>r.map(q=>[c[0]+(q[0]-c[0])*k,c[1]+(q[1]-c[1])*k] as [number,number]);
  // each tier steps in from the one below; its pinnacles stand on the ledge so left, at the lower tier's four outermost corners
  const inRing=(x:number,z:number,p:readonly [number,number][])=>{let yes=false;for(let i=0,j=p.length-1;i<p.length;j=i++)if((p[i][1]>z)!==(p[j][1]>z)&&x<(p[j][0]-p[i][0])*(z-p[i][1])/(p[j][1]-p[i][1])+p[i][0])yes=!yes;return yes;};
  const pinnacles=(ring:[number,number][],y:number,upper?:[number,number][],along=true)=>{const h=SCOTT_PINNACLE.side/2;
   for(const [sx,sz]of [[1,1],[1,-1],[-1,1],[-1,-1]]){const q=ring.reduce((m,v)=>(v[0]-c[0])*sx+(v[1]-c[1])*sz>(m[0]-c[0])*sx+(m[1]-c[1])*sz?v:m),d=Math.hypot(q[0]-c[0],q[1]-c[1])||1,o=[q[0]-(q[0]-c[0])/d*h*1.5,q[1]-(q[1]-c[1])/d*h*1.5];
    const sq:[number,number][]=[[o[0]-h,o[1]-h],[o[0]+h,o[1]-h],[o[0]+h,o[1]+h],[o[0]-h,o[1]+h]];stoneShell(scott,sq,sb+y-.1,sb+y+.6);stonePyramid(scott,sq,sb+y+.6,sb+y+SCOTT_PINNACLE.height);
    // the crockets up its four arrises and the finial at its tip
    const {crockets,crocket,crocketRise,crocketOut,finial,finialRise,height}=SCOTT_PINNACLE,box=(cx:number,cz:number,e:number):[number,number][]=>[[cx-e,cz-e],[cx+e,cz-e],[cx+e,cz+e],[cx-e,cz+e]];
    for(const k of sq)for(const f of crockets){const ax=k[0]+(o[0]-k[0])*f,az=k[1]+(o[1]-k[1])*f,out=Math.hypot(k[0]-o[0],k[1]-o[1])||1,ay=sb+y+.6+(height-.6)*f;
     stonePyramid(scott,box(ax+(k[0]-o[0])/out*crocketOut,az+(k[1]-o[1])/out*crocketOut,crocket/2),ay-.05,ay-.05+crocketRise,LIT);}
    const tip=sb+y+height;stoneShell(scott,box(o[0],o[1],finial/2),tip-.25,tip+.1);stonePyramid(scott,box(o[0],o[1],finial/2),tip+.1,tip+finialRise);
   }
   // the lesser pinnacles of each corner's cluster: on the ledge between this ring and the tier above, set back along the corner's two
   // edges (the plan rectangle's axes), each square to those axes; one that would not stand wholly on the ledge is left out
   if(!upper)return;
   const R=rectangleOf(ring),U=rectangleOf(upper),v:[number,number]=[-R.u[1],R.u[0]],{lesserSide:ls,lesserHeight:lh,lesserSet:set}=SCOTT_PINNACLE;
   const at2=(a:number,b:number):[number,number]=>[R.c[0]+R.u[0]*a+v[0]*b,R.c[1]+R.u[1]*a+v[1]*b];
   // (the OSM ring's corners are chamfered: where the set-back point is off the chamfer, it steps further back, 0.3 m at a time)
   for(const [sx,sz]of [[1,1],[1,-1],[-1,1],[-1,-1]])for(const along of [0,1])for(let back=set;back<=Math.min(R.L,R.W)*.6;back+=.3){
    const [a,b,e0]=along?[sx*(R.L+U.L)/2,sz*(R.W-back),Math.min(ls,.8*(R.L-U.L))/2]:[sx*(R.L-back),sz*(R.W+U.W)/2,Math.min(ls,.8*(R.W-U.W))/2];
    if(e0<=.05)break;
    // the OSM ring is not a true rectangle: where the ledge is narrower than the rectangles say, a slimmer pinnacle (0.7 of the width)
    const e=[e0,e0*.7].find(e=>[at2(a-e,b-e),at2(a+e,b-e),at2(a+e,b+e),at2(a-e,b+e)].every(q=>inRing(q[0],q[1],ring)&&!inRing(q[0],q[1],upper)));if(e===undefined)continue;
    const lq=[at2(a-e,b-e),at2(a+e,b-e),at2(a+e,b+e),at2(a-e,b+e)];stoneShell(scott,lq,sb+y-.1,sb+y+.4);stonePyramid(scott,lq,sb+y+.4,sb+y+lh);
    if((SCOTT_W27.lesser.at as readonly number[]).includes(y)){const Ls=SCOTT_W27.lesser,lc=centre(lq),yc=sb+y+.4+(lh-.4)*Ls.f,h2=Ls.size/2;for(const k of lq){const dk=Math.hypot(k[0]-lc[0],k[1]-lc[1])||1,r=(1-Ls.f)*dk+Ls.out,x=lc[0]+(k[0]-lc[0])/dk*r,z=lc[1]+(k[1]-lc[1])/dk*r;
     stonePyramid(scott,[[x-h2,z-h2],[x+h2,z-h2],[x+h2,z+h2],[x-h2,z+h2]],yc-.05,yc-.05+Ls.size*1.6);}}
    break;}
   // and pinnacles along each side of the ledge between the clusters (SCOTT_PINNACLES.along), where the ledge holds one
   // (W25 pass 2c: none on the ledge at the last stage's foot, where they stood in front of its lancets, SCOTT_W25.last)
   if(along)for(const [sx,sz]of [[1,0],[-1,0],[0,1],[0,-1]])for(const f of P.along){const a=sx?sx*(R.L+U.L)/2:f*R.L,b2=sz?sz*(R.W+U.W)/2:f*R.W,e=Math.min(P.alongSide,.8*(sx?R.L-U.L:R.W-U.W))/2;
    if(e<=.05)continue;const lq=[at2(a-e,b2-e),at2(a+e,b2-e),at2(a+e,b2+e),at2(a-e,b2+e)];if(!lq.every(q=>inRing(q[0],q[1],ring)&&!inRing(q[0],q[1],upper)))continue;
    crocketedPinnacle(scott,lq,sb+y-.1,.4,P.alongSpire,P.ledgeKnob,[.4],LIT);}};
  let y=wallTop,below=r;
  // each tier face carries its gallery: a dark recess (SCOTT_GALLERY) standing for the open arcade R-wv3-b shows at every stage
  // on each of the four sides of the plan's minimum-area rectangle (the OSM ring is a chamfered square of many short edges)
  const gallery=(ring:[number,number][],ya:number,yb:number)=>{const {width,sill,head,proud,tone,lancets,mullion,point}=SCOTT_GALLERY;if(yb-ya<sill+head+1)return;
   const R=rectangleOf(ring),v=[-R.u[1],R.u[0]];
   for(const [ax,half,other]of [[R.u,R.L,R.W],[R.u,R.L,-R.W],[v,R.W,R.L],[v,R.W,-R.L]] as const){const n=ax===R.u?[v[0]*Math.sign(other),v[1]*Math.sign(other)]:[R.u[0]*Math.sign(other),R.u[1]*Math.sign(other)];
    const m=[R.c[0]+n[0]*(Math.abs(other)+proud),R.c[1]+n[1]*(Math.abs(other)+proud)],h=half*width;
    const P=(s:number,yy:number):[number,number,number]=>[m[0]+ax[0]*s,yy,m[1]+ax[1]*s];
    // the lancets: each a dark opening with a pointed head; the stone left between them reads as the mullions
    const lw=(2*h-(lancets-1)*mullion)/lancets,top=yb-head,spring=top-lw*point;if(lw<=0||spring<=ya+sill)continue;
    for(let k=0;k<lancets;k++){const a=-h+k*(lw+mullion),b2=a+lw;
     scott.poly([P(a,ya+sill),P(b2,ya+sill),P(b2,spring),P((a+b2)/2,top),P(a,spring)],undefined,{facing:[n[0],0,n[1]],color:[tone,tone,tone]});}}};
  // a gablet over each tier face's gallery (SCOTT_GABLET), upright on the tier's top in the face's plane
  const gablets=(ring:[number,number][],yt:number)=>{const G=SCOTT_GABLET,R=rectangleOf(ring),v:[number,number]=[-R.u[1],R.u[0]];
   for(const [ax,half,n,off]of [[R.u,R.L,v,R.W],[R.u,R.L,[-v[0],-v[1]],R.W],[v,R.W,R.u,R.L],[v,R.W,[-R.u[0],-R.u[1]],R.L]] as const){
    const hw=half*G.width,rise=Math.min(G.maxRise,Math.max(G.minRise,hw*G.pitch)),P=(s:number,o:number,yy:number):[number,number,number]=>[R.c[0]+ax[0]*s+n[0]*o,yy,R.c[1]+ax[1]*s+n[1]*o];
    const fo=off+.02,bo=off-G.depth;
    scott.poly([P(-hw,fo,yt),P(hw,fo,yt),P(0,fo,yt+rise)],undefined,{facing:[n[0],0,n[1]]});
    scott.poly([P(hw,bo,yt),P(-hw,bo,yt),P(0,bo,yt+rise)],undefined,{facing:[-n[0],0,-n[1]]});
    for(const k of [-1,1])scott.poly([P(k*hw,fo,yt),P(0,fo,yt+rise),P(0,bo,yt+rise),P(k*hw,bo,yt)],undefined,{facing:[ax[0]*k*rise,hw,ax[1]*k*rise],color:[SCOTT_W26.coping,SCOTT_W26.coping,SCOTT_W26.coping]});
    const a=P(0,(fo+bo)/2,0),e=G.finial/2;stonePyramid(scott,[[a[0]-e,a[2]-e],[a[0]+e,a[2]-e],[a[0]+e,a[2]+e],[a[0]-e,a[2]+e]],yt+rise-.1,yt+rise+G.finial*3);
    // W16: crockets up both rakes (SCOTT_GABLET.rake), standing out of the rake's edge, in the lit stone
    const L=Math.hypot(hw,rise),h=SCOTT_W28.rakeCrocket/2;for(const k of [-1,1])for(const f of G.rake){const q=P(k*(hw*(1-f)+rise/L*h),(fo+bo)/2,0),yy=yt+rise*f+hw/L*h;
     stonePyramid(scott,[[q[0]-h,q[2]-h],[q[0]+h,q[2]-h],[q[0]+h,q[2]+h],[q[0]-h,q[2]+h]],yy-h,yy+SCOTT_W28.rakeCrocket*1.4,LIT);}}};
  // the gallery walk round a stage's top (SCOTT_GALLERY_WALK)
  const walk=(ring:readonly Pt[],yt:number,up?:{ring:readonly Pt[];last:boolean})=>{const G=SCOTT_GALLERY_WALK,R=rectangleOf(ring),v:Pt=[-R.u[1],R.u[0]];
   // W32: small spikes on the parapet's coping (SCOTT_W32.walk), in front of the stage above's mullions and just outside its lancets
   if(up){const U=rectangleOf(up.ring),Gl=up.last?{...SCOTT_GALLERY,...SCOTT_W25.last}:SCOTT_GALLERY,K=SCOTT_W32.walk,e=K.side/2,y0=yt+G.parapet;
    for(const [ax,uh,n,off]of [[R.u,U.L,v,R.W],[R.u,U.L,[-v[0],-v[1]],R.W],[v,U.W,R.u,R.L],[v,U.W,[-R.u[0],-R.u[1]],R.L]] as [Pt,number,Pt,number][]){
     const hg=uh*SCOTT_OPEN.width,lw=(2*hg-(Gl.lancets-1)*Gl.mullion)/Gl.lancets,o=off+G.out-G.wall/2;if(lw<=0)continue;
     for(const sa of [-hg-K.edge,...Array.from({length:Gl.lancets-1},(_,k)=>-hg+(k+1)*lw+(k+.5)*Gl.mullion),hg+K.edge]){const q:Pt=[R.c[0]+ax[0]*sa+n[0]*o,R.c[1]+ax[1]*sa+n[1]*o];
      stonePyramid(scott,[[-1,-1],[1,-1],[1,1],[-1,1]].map(([i,j])=>[q[0]+(ax[0]*i+n[0]*j)*e,q[1]+(ax[1]*i+n[1]*j)*e] as Pt),y0,y0+K.rise,[...SCOTT_W31.angle.tone]);}}}
   const rect=(o:number):Pt[]=>[[-1,-1],[1,-1],[1,1],[-1,1]].map(([a,b])=>[R.c[0]+R.u[0]*a*(R.L+o)+v[0]*b*(R.W+o),R.c[1]+R.u[1]*a*(R.L+o)+v[1]*b*(R.W+o)] as Pt);
   const cn:[number,number,number]=[SCOTT_W26.cornice,SCOTT_W26.cornice,SCOTT_W26.cornice]; // W26: the cornice lit
   stoneShell(scott,rect(G.corbelOut),yt-G.floor-G.corbel,yt-G.floor);stoneShell(scott,rect(G.out),yt-G.floor,yt,cn);
   const o=rect(G.out),dark=G.through;
   // W19: the balustrade fretted, not a slab: each side's outer and inner faces built round its pointed lights, which stand open to
   // the walk and the stage behind (their jambs and heads in `through`, the shade in the wall's thickness), under a coping `cope` m
   // proud of both faces and `copeH` m deep
   const oo=rect(G.out+G.cope),ii=rect(G.out-G.wall-G.cope),top=yt+G.parapet-G.head,ys=yt+G.sill,band=yt+G.parapet-G.copeH,dk:[number,number,number]=[dark,dark,dark];
   for(let k=0;k<4;k++){const a=o[k],b=o[(k+1)%4];stoneShell(scott,[oo[k],oo[(k+1)%4],ii[(k+1)%4],ii[k]],band,yt+G.parapet,cn);
    const len=Math.hypot(b[0]-a[0],b[1]-a[1]),t:Pt=[(b[0]-a[0])/len,(b[1]-a[1])/len],nrm:Pt=[t[1],-t[0]],m:Pt=[(a[0]+b[0])/2,(a[1]+b[1])/2],sgn=Math.sign((m[0]-R.c[0])*nrm[0]+(m[1]-R.c[1])*nrm[1])||1,n:Pt=[nrm[0]*sgn,nrm[1]*sgn];
    const cell=len/G.openings,w=cell*G.open,P=(s:number,y:number,o2=0):[number,number,number]=>[a[0]+t[0]*s-n[0]*o2,y,a[1]+t[1]*s-n[1]*o2];
    const ops=Array.from({length:G.openings},(_,j)=>j*cell+(cell-w)/2),spring=Math.max(ys,top-w*G.point),W2=G.wall;
    const face=(o2:number,s0:number,s1:number,pointed:boolean)=>{const out=o2===0,f:[number,number,number]=out?[n[0],0,n[1]]:[-n[0],0,-n[1]];
     const q=(pts:[number,number][])=>scott.poly((out?pts:[...pts].reverse()).map(([u,y])=>P(u,y,o2)),undefined,{facing:f});
     q([[s0,yt],[s1,yt],[s1,ys],[s0,ys]]);q([[s0,top],[s1,top],[s1,band],[s0,band]]);
     const edges=[s0,...ops.flatMap(x=>[x,x+w]),s1];for(let j=0;j<edges.length;j+=2)if(edges[j+1]>edges[j])q([[edges[j],ys],[edges[j+1],ys],[edges[j+1],top],[edges[j],top]]);
     if(pointed)for(const x of ops){q([[x,spring],[x+w/2,top],[x,top]]);q([[x+w,spring],[x+w,top],[x+w/2,top]]);}};
    face(0,0,len,true);face(W2,W2,len-W2,false);
    // the lights' jambs and pointed heads through the wall's thickness, facing into each light
    for(const x of ops){const r=(u0:number,y0:number,u1:number,y1:number,f:[number,number,number])=>scott.poly([P(u0,y0),P(u1,y1),P(u1,y1,W2),P(u0,y0,W2)],undefined,{facing:f,color:dk});
     r(x,ys,x,spring,[t[0],0,t[1]]);r(x+w,spring,x+w,ys,[-t[0],0,-t[1]]);
     r(x,spring,x+w/2,top,[t[0]*(top-spring),-w/2,t[1]*(top-spring)]);r(x+w/2,top,x+w,spring,[-t[0]*(top-spring),-w/2,-t[1]*(top-spring)]);}}
   const e=SCOTT_W27.walkSide/2;for(const q of o){const cx=q[0]+(R.c[0]-q[0])*(e/Math.hypot(R.c[0]-q[0],R.c[1]-q[1])),cz=q[1]+(R.c[1]-q[1])*(e/Math.hypot(R.c[0]-q[0],R.c[1]-q[1]));
    crocketedPinnacle(scott,[[cx-e,cz-e],[cx+e,cz-e],[cx+e,cz+e],[cx-e,cz+e]],yt,G.parapet+.15,SCOTT_W27.walkSpire,SCOTT_W27.walkKnob,SCOTT_W27.walkAt,LIT);}};
  walk(r,sb+wallTop,{ring:at(SCOTT_TIERS[0].scale),last:false});
  // W27 pass 3: an arched flying buttress from the canopy walk's corner pinnacle over each buttress tower to the tower's spire foot
  {const F=SCOTT_W27.flyer,G=SCOTT_GALLERY_WALK,R=rectangleOf(r),v:Pt=[-R.u[1],R.u[0]],e=SCOTT_W27.walkSide/2,sideC:V3=[F.side,F.side,F.side],underC:V3=[F.under,F.under,F.under];
   const corners=[[-1,-1],[1,-1],[1,1],[-1,1]].map(([a,b])=>[R.c[0]+R.u[0]*a*(R.L+G.out)+v[0]*b*(R.W+G.out),R.c[1]+R.u[1]*a*(R.L+G.out)+v[1]*b*(R.W+G.out)] as Pt);
   for(const t of towers){const ct=centre(t),q=corners.reduce((m,k)=>Math.hypot(k[0]-ct[0],k[1]-ct[1])<Math.hypot(m[0]-ct[0],m[1]-ct[1])?k:m),dq=Math.hypot(R.c[0]-q[0],R.c[1]-q[1]);
    const B:Pt=[q[0]+(R.c[0]-q[0])/dq*e,q[1]+(R.c[1]-q[1])/dq*e],L=Math.hypot(ct[0]-B[0],ct[1]-B[1]),d:Pt=[(ct[0]-B[0])/L,(ct[1]-B[1])/L],sd:Pt=[-d[1],d[0]],A:Pt=[ct[0]-d[0]*.35,ct[1]-d[1]*.35];
    const N=3,at=(i:number):Pt=>[B[0]+(A[0]-B[0])*i/N,B[1]+(A[1]-B[1])*i/N],top=(i:number)=>sb+F.body+(F.tower-F.body)*i/N,low=(i:number)=>sb+F.underBody+(F.underTower-F.underBody)*i/N+F.lift*Math.sin(Math.PI*i/N);
    const Q=(p:Pt,k:number,y:number):V3=>[p[0]+sd[0]*k*F.w/2,y,p[1]+sd[1]*k*F.w/2],up:V3=[d[0]*(F.body-F.tower),Math.hypot(A[0]-B[0],A[1]-B[1]),d[1]*(F.body-F.tower)];
    scott.poly([Q(B,-1,top(0)),Q(B,1,top(0)),Q(A,1,top(N)),Q(A,-1,top(N))],undefined,{facing:up,color:LIT});
    for(let i=0;i<N;i++){const p0=at(i),p1=at(i+1);
     // W28: the sides' top `flyerBand` m a lit coping edge (SCOTT_W28.flyerEdge), so the rib reads under its wedge
     const bd=SCOTT_W28.flyerBand,edgeC:V3=[SCOTT_W28.flyerEdge,SCOTT_W28.flyerEdge,SCOTT_W28.flyerEdge];
     for(const k of [-1,1]){scott.poly([Q(p0,k,low(i)),Q(p1,k,low(i+1)),Q(p1,k,top(i+1)-bd),Q(p0,k,top(i)-bd)],undefined,{facing:[sd[0]*k,0,sd[1]*k],color:sideC});
      scott.poly([Q(p0,k,top(i)-bd),Q(p1,k,top(i+1)-bd),Q(p1,k,top(i+1)),Q(p0,k,top(i))],undefined,{facing:[sd[0]*k,0,sd[1]*k],color:edgeC});}
     scott.poly([Q(p0,-1,low(i)),Q(p0,1,low(i)),Q(p1,1,low(i+1)),Q(p1,-1,low(i+1))],undefined,{facing:[0,-1,0],color:underC});}}}
  // W8 C2: each tier is an open arcade round a slender core (SCOTT_OPEN), the sky seen through it, where it is tall enough to hold one
  const openStage=(ring:[number,number][],scale:number,ya:number,yb:number,last=false):boolean=>{const O=SCOTT_OPEN,G=last?{...SCOTT_GALLERY,...SCOTT_W25.last}:SCOTT_GALLERY;if(yb-ya<G.sill+G.head+1)return false;
   const R=rectangleOf(ring),v:Pt=[-R.u[1],R.u[0]],T=O.wall,W7=SCOTT_W27,PANEL:[number,number,number]=[W7.panel,W7.panel,W7.panel],BACK:[number,number,number]=[W7.back,W7.back,W7.back];
   const faces=[[R.u,R.L,v,R.W,true],[R.u,R.L,[-v[0],-v[1]],R.W,true],[v,R.W,R.u,R.L,false],[v,R.W,[-R.u[0],-R.u[1]],R.L,false]] as const;
   const plan=[[-1,-1],[1,-1],[1,1],[-1,1]].map(([a,b])=>[R.c[0]+R.u[0]*a*R.L+v[0]*b*R.W,R.c[1]+R.u[1]*a*R.L+v[1]*b*R.W] as Pt);
   for(const [ax,half,n,off,full]of faces){
    // the u faces run the full length and own the corners (their ends capped); the v faces stop at the u faces' inner planes
    const hs=full?half:half-T,lw=(2*half*O.width-(G.lancets-1)*G.mullion)/G.lancets,top=yb-G.head,spring=top-lw*G.point,ys=ya+G.sill;
    if(lw<=0||spring<=ys)return false;
    const P=(s:number,o:number,yy:number):[number,number,number]=>[R.c[0]+ax[0]*s+n[0]*o,yy,R.c[1]+ax[1]*s+n[1]*o];
    const ops=Array.from({length:G.lancets},(_,k)=>{const a=-half*O.width+k*(lw+G.mullion);return [a,a+lw] as const;});
    // the face's stone, in the plane o (outer: facing out; inner, the plane T in: facing in), as convex pieces round the openings
    const pieces:[number,number][][]=[[[-hs,ya],[hs,ya],[hs,ys],[-hs,ys]],[[-hs,top],[hs,top],[hs,yb],[-hs,yb]],[[-hs,ys],[ops[0][0],ys],[ops[0][0],top],[-hs,top]],[[ops.at(-1)![1],ys],[hs,ys],[hs,top],[ops.at(-1)![1],top]]];
    for(let k=0;k+1<ops.length;k++)pieces.push([[ops[k][1],ys],[ops[k+1][0],ys],[ops[k+1][0],top],[ops[k][1],top]]);
    for(const [a,b]of ops){const m=(a+b)/2;pieces.push([[a,spring],[m,top],[a,top]],[[b,spring],[b,top],[m,top]]);}
    // (W16: the tracery, the mullions and the spandrels over the heads, from the fifth piece on, in the lit stone on the outer plane)
    for(const [pi,pc] of pieces.entries()){const inner=full?pc.map(([s,yy])=>[Math.max(-half+T,Math.min(half-T,s)),yy] as [number,number]):pc;
     // (W19: the stage's foot behind the walk's parapet, pieces[0], shaded by it, `foot` at the floor to the stone at the sill: the
     // parapet's open lights read against the shade, not against lit stone of their own tone)
     scott.poly(pc.map(([s,yy])=>P(s,off,yy)),undefined,pi>=3+ops.length?{facing:[n[0],0,n[1]],colors:pc.map(([s,yy])=>[SCOTT_FACES.lit,SCOTT_FACES.lit,SCOTT_FACES.lit+(yy===spring||ops.some(([a,b])=>s===(a+b)/2)?3:1)*SCOTT_W34.mark] as V3)}:pi===0?{facing:[n[0],0,n[1]],colors:[[O.foot,O.foot,O.foot],[O.foot,O.foot,O.foot],[1,1,1],[1,1,1]]}:{facing:[n[0],0,n[1]],color:pi>=4?[LIT[0],LIT[1],LIT[2]+SCOTT_W34.mark]:pi>=1?PANEL:undefined});scott.poly(inner.map(([s,yy])=>P(s,off-T,yy)).reverse(),undefined,{facing:[-n[0],0,-n[1]],color:BACK});}
    // each opening's reveals: its jambs, sill and the two slopes of its pointed head, facing into the opening, in the gallery's dark
    // tone (the soot deep in the opening, as the closed tiers' recesses)
    for(const [a,b]of ops){const m=(a+b)/2,dk=SCOTT_W27.reveal,q=(s0:number,y0:number,s1:number,y1:number,f:[number,number,number])=>scott.poly([P(s0,off,y0),P(s1,off,y1),P(s1,off-T,y1),P(s0,off-T,y0)],undefined,{facing:f,color:[dk,dk,dk]});
     q(a,ys,a,spring,[ax[0],0,ax[1]]);q(b,ys,b,spring,[-ax[0],0,-ax[1]]);q(a,ys,b,ys,[0,1,0]);
     q(a,spring,m,top,[ax[0]*(top-spring)+0,-(m-a),ax[1]*(top-spring)]);q(m,top,b,spring,[-ax[0]*(top-spring),-(b-m),-ax[1]*(top-spring)]);
     // W26: the lancet's tracery transom (SCOTT_W26.transom), its front in the face's plane, its underside back to the inner plane
     if(!last){const X=SCOTT_W26.transom,yt0=ys+(spring-ys)*X.at,yt1=yt0+X.h,tl:[number,number,number]=[X.tone,X.tone,X.tone],tu:[number,number,number]=[X.under,X.under,X.under];
     scott.poly([P(a,off,yt0),P(b,off,yt0),P(b,off,yt1),P(a,off,yt1)],undefined,{facing:[n[0],0,n[1]],color:tl});
     scott.poly([P(a,off,yt0),P(a,off-T,yt0),P(b,off-T,yt0),P(b,off,yt0)],undefined,{facing:[0,-1,0],normal:[n[0],0,n[1]],color:tu});}}
    if(full)for(const e of[-1,1])scott.poly([P(e*half,off,ya),P(e*half,off-T,ya),P(e*half,off-T,yb),P(e*half,off,yb)],undefined,{facing:[ax[0]*e,0,ax[1]*e]});}
   // the stage's floor and its ceiling (seen up through the openings), and the stair core in the middle
   const io:[number,number,number]=[O.inside,O.inside,O.inside],ceil:[number,number,number]=[SCOTT_W27.ceiling,SCOTT_W27.ceiling,SCOTT_W27.ceiling];scott.poly(plan.map(q=>[q[0],ya+.01,q[1]] as [number,number,number]),undefined,{facing:[0,1,0],color:io});scott.poly(plan.map(q=>[q[0],yb-.01,q[1]] as [number,number,number]),undefined,{facing:[0,-1,0],color:ceil});
   stoneShell(scott,at(scale*O.core),ya,yb,io);return true;};
  // W25 C2: an open stage's canopies over its arcades and its corner piers (SCOTT_W25.hood and .pier)
  const canopies=(ring:[number,number][],yb:number,piers:boolean,ya=yb-SCOTT_W25.pier.drop)=>{const H=SCOTT_W25.hood,Pr=SCOTT_W25.pier,G=piers?SCOTT_GALLERY:{...SCOTT_GALLERY,...SCOTT_W25.last},GB=SCOTT_GABLET,R=rectangleOf(ring),v:Pt=[-R.u[1],R.u[0]];
   const box=(q:V3,e:number):Pt[]=>[[q[0]-e,q[2]-e],[q[0]+e,q[2]-e],[q[0]+e,q[2]+e],[q[0]-e,q[2]+e]];
   for(const [ax,half,n,off]of [[R.u,R.L,v,R.W],[R.u,R.L,[-v[0],-v[1]],R.W],[v,R.W,R.u,R.L],[v,R.W,[-R.u[0],-R.u[1]],R.L]] as [Pt,number,Pt,number][]){
    const hg=half*SCOTT_OPEN.width,lw=(2*hg-(G.lancets-1)*G.mullion)/G.lancets,top=yb-G.head,spring=top-lw*G.point,hw=half*GB.width,apex=yb+Math.min(GB.maxRise,Math.max(GB.minRise,hw*GB.pitch));
    const P=(s:number,o:number,y:number):V3=>[R.c[0]+ax[0]*s+n[0]*(off+o),y,R.c[1]+ax[1]*s+n[1]*(off+o)],o0=.02,lit:[number,number,number]=[SCOTT_FACES.lit,SCOTT_FACES.lit,SCOTT_FACES.lit];
    const S=hg+H.jamb,foot=top,L=Math.hypot(S,apex-foot),up:[number,number]=[(apex-foot)/L,S/L]; // the rake's outward normal (s, y), the right-hand rake
    const lowS=(y:number)=>{const s0=S-up[0]*H.rake,y0=foot-up[1]*H.rake,s1=-up[0]*H.rake,y1=apex-up[1]*H.rake;return s0+(s1-s0)*(y-y0)/(y1-y0);};
    // the canopy's shadow on the face under it, from the lancets' points to the walk's corbel
    {const yc=yb-H.under,a=lowS(top),b2=Math.max(0,lowS(yc)),sh:[number,number,number]=[H.shade,H.shade,H.shade];
     if(a>0&&yc>top)scott.poly([P(-a,.03,top),P(a,.03,top),P(b2,.03,yc),P(-b2,.03,yc)],undefined,{facing:[n[0],0,n[1]],colors:[[1,1,1],[1,1,1],sh,sh]});}
    for(const k of [-1,1]){const F:[number,number]=[k*S,foot],A:[number,number]=[0,apex],dn:[number,number]=[-k*up[0]*H.rake,-up[1]*H.rake],F2:[number,number]=[F[0]+dn[0],F[1]+dn[1]],A2:[number,number]=[A[0]+dn[0],A[1]+dn[1]];
     const out:V3=[ax[0]*k*up[0],up[1],ax[1]*k*up[0]],so:[number,number,number]=[H.soffit,H.soffit,H.soffit];
     scott.poly([P(F[0],H.out,F[1]),P(A[0],H.out,A[1]),P(A2[0],H.out,A2[1]),P(F2[0],H.out,F2[1])],undefined,{facing:[n[0],0,n[1]],color:lit});
     scott.poly([P(F[0],o0,F[1]),P(A[0],o0,A[1]),P(A[0],H.out,A[1]),P(F[0],H.out,F[1])],undefined,{facing:out,color:lit});
     scott.poly([P(F2[0],o0,F2[1]),P(F2[0],H.out,F2[1]),P(A2[0],H.out,A2[1]),P(A2[0],o0,A2[1])],undefined,{facing:[-out[0],-out[1],-out[2]],normal:[n[0],0,n[1]],color:so});
     scott.poly([P(F[0],o0,F[1]),P(F2[0],o0,F2[1]),P(F2[0],H.out,F2[1]),P(F[0],H.out,F[1])],undefined,{facing:[ax[0]*k,-1,ax[1]*k],normal:[n[0],0,n[1]],color:so});
     for(const f of H.crockets){const q=P(F[0]*(1-f)+k*up[0]*SCOTT_W28.hoodKnob/2,H.out/2,0),yy=F[1]+(A[1]-F[1])*f+up[1]*SCOTT_W28.hoodKnob/2;stonePyramid(scott,box(q,SCOTT_W28.hoodKnob/2),yy-SCOTT_W28.hoodKnob/2,yy+SCOTT_W28.hoodKnob*1.4,lit);}}
    const q=P(0,H.out/2,0);stonePyramid(scott,box(q,SCOTT_W27.finial/2),apex-.1,apex+SCOTT_W27.finialH,lit);} // W27: a finial that reads at native size
   if(!piers)return;
   const at2=(a:number,b2:number):Pt=>[R.c[0]+R.u[0]*a+v[0]*b2,R.c[1]+R.u[1]*a+v[1]*b2],y0=Math.min(yb-Pr.drop,ya+SCOTT_W27.pierFoot),y1=yb-Pr.top,e=Pr.knob/2,lit:[number,number,number]=[SCOTT_FACES.lit,SCOTT_FACES.lit,SCOTT_FACES.lit];
   for(const [sa,sz]of [[1,1],[1,-1],[-1,1],[-1,-1]])for(const onU of [true,false]){
    // along the face from `set` to `set`+`side` back from the corner, from 0.1 m inside the face to `out` proud of it
    const [a0,a1,b0,b1]=onU?[sa*(R.L-Pr.set-Pr.side),sa*(R.L-Pr.set),sz*(R.W-.1),sz*(R.W+Pr.out)]:[sa*(R.L-.1),sa*(R.L+Pr.out),sz*(R.W-Pr.set-Pr.side),sz*(R.W-Pr.set)];
    const sq=[at2(a0,b0),at2(a1,b0),at2(a1,b1),at2(a0,b1)];const s0=scott.count;stoneShell(scott,sq,y0,y1,[SCOTT_W26.arris,SCOTT_W26.arris,SCOTT_W26.arris]);
    // W34: the outer arris marked (SCOTT_W34.mark)
    {const q=at2(a1,b1);for(let i=s0;i<scott.count;i++)if(Math.hypot(scott.positions[3*i]-q[0],scott.positions[3*i+2]-q[1])<.01)scott.colors[3*i+2]+=SCOTT_W34.mark;}
    stonePyramid(scott,sq,y0,y0-Pr.corbel);
    const c=onU?at2(a1+sa*e*.3,b1-sz*e):at2(a1-sa*e,b1+sz*e*.3); // on the arris nearer the corner, standing toward it, never out past the pier's front
   // W28: crockets the pier's height, out past its corner on the stage's diagonal; in waverley-city-w7.test.ts's band, on the arris as before
   const fn:Pt=onU?[v[0]*sz,v[1]*sz]:[R.u[0]*sa,R.u[1]*sa]; // the pier face's outward normal
   const W8=SCOTT_W28,e8=W8.pierKnob/2,c8=onU?at2(a1+sa*e8*W8.pierOut,b1+sz*e8*W8.pierOut*.4):at2(a1+sa*e8*W8.pierOut*.4,b1+sz*e8*W8.pierOut);
   for(let yy=y0+.5;yy<y1-.3;yy+=W8.pierPitch){const band=yy+W8.pierKnob*1.4>yb-3.05&&yy-e8<yb-1.45,[q,h]=band?[c,e]:[c8,e8];
    const k0=scott.count;stonePyramid(scott,[[q[0]-h,q[1]-h],[q[0]+h,q[1]-h],[q[0]+h,q[1]+h],[q[0]-h,q[1]+h]],yy-h,yy+h*2.8,band?lit:[W8.pierTone,W8.pierTone,W8.pierTone]);
    // W28 pass 3: shaded as the pier face it stands on (its own up-tilted faces took the sky's light: pale cool flecks on the shaded pier)
    if(!band)for(let i=k0;i<scott.count;i++){scott.normals[3*i]=fn[0];scott.normals[3*i+1]=0;scott.normals[3*i+2]=fn[1];}}}
   // W30: an angle pinnacle at each corner, high in the stage, out on its diagonal over a corbel (SCOTT_W30.angle): a shaft (its four
   // walls; the spire covers its top) and a spire
   {const A=SCOTT_W30.angle,h=A.side/2,ya2=yb-A.under-A.spire-A.shaft;
    for(const [sa,sz]of [[1,1],[1,-1],[-1,1],[-1,-1]]){const o=A.out/Math.SQRT2,c=at2(sa*(R.L+o),sz*(R.W+o)),sq:Pt[]=[[-1,-1],[1,-1],[1,1],[-1,1]].map(([a,b2])=>at2(sa*(R.L+o)+a*h,sz*(R.W+o)+b2*h));
     const st:V3=[...SCOTT_W31.angle.tone];stonePyramid(scott,sq,ya2,ya2-A.corbel,st); // W31: the older pinnacles' darker warm stone (SCOTT_W31.angle)
     for(let i=0;i<4;i++){const p=sq[i],q=sq[(i+1)%4],m:Pt=[(p[0]+q[0])/2,(p[1]+q[1])/2];scott.poly([[p[0],ya2,p[1]],[q[0],ya2,q[1]],[q[0],ya2+A.shaft,q[1]],[p[0],ya2+A.shaft,p[1]]],undefined,{facing:[m[0]-c[0],0,m[1]-c[1]],color:st});}
     stonePyramid(scott,sq,ya2+A.shaft,ya2+A.shaft+A.spire,st);
     // pass 2: a crocket on the outer arris and a finial knob over the tip, three-sided, in the lit stone
     const lt:V3=[SCOTT_FACES.lit,SCOTT_FACES.lit,SCOTT_FACES.lit],tri=(x:number,z:number,e:number):Pt[]=>[0,1,2].map(i=>{const a=Math.atan2(sz,sa)+i*2*Math.PI/3;return [x+Math.cos(a)*e,z+Math.sin(a)*e] as Pt;});
     const k=at2(sa*(R.L+o+h),sz*(R.W+o+h)),d=Math.hypot(k[0]-c[0],k[1]-c[1])||1,ce=A.crocket/2,yk=ya2+A.shaft+A.spire*A.crocketAt;
     stonePyramid(scott,tri(k[0]+(c[0]-k[0])*A.crocketAt+(k[0]-c[0])/d*ce*.6,k[1]+(c[1]-k[1])*A.crocketAt+(k[1]-c[1])/d*ce*.6,ce),yk-.05,yk+A.crocket*1.6,lt);
     // W31: crockets on the two side arrises too (SCOTT_W31.angle.sideAt), each three-sided and pointing off its arris, so the spire
     // is crocketed across the outline; none in waverley-city-w7.test.ts's walk band (1.5-3 m under the walk, the pinnacle's middle)
     for(const K of [at2(sa*(R.L+o+h),sz*(R.W+o-h)),at2(sa*(R.L+o-h),sz*(R.W+o+h))]){const dk=Math.hypot(K[0]-c[0],K[1]-c[1])||1,ux=(K[0]-c[0])/dk,uz=(K[1]-c[1])/dk,a0=Math.atan2(uz,ux);
      for(const [f,hk] of SCOTT_W31.angle.sideAt){const cs=SCOTT_W31.angle.crocket/2,x=K[0]+(c[0]-K[0])*f+ux*cs*.6,z=K[1]+(c[1]-K[1])*f+uz*cs*.6,yy=ya2+A.shaft+A.spire*f;
       stonePyramid(scott,[0,1,2].map(i=>[x+Math.cos(a0+i*2*Math.PI/3)*cs,z+Math.sin(a0+i*2*Math.PI/3)*cs] as Pt),yy-.05,yy+hk,lt);}}
     // (W31: the finial in the pinnacle's own stone, as the older pinnacles' are; a lit knob read as a pale dot on the tip)
     const tip=ya2+A.shaft+A.spire,fe=A.finial/2;stonePyramid(scott,tri(c[0],c[1],fe),tip-.05,tip-.05-Math.min(fe*1.2,SCOTT_W31.angle.finialDrop),st);stonePyramid(scott,tri(c[0],c[1],fe),tip-.05,tip-.05+fe*3,st);}}};
  for(const [k,t]of SCOTT_TIERS.entries()){const ring=at(t.scale);if(!openStage(ring,t.scale,sb+y,sb+t.top,k===SCOTT_TIERS.length-1)){stoneShell(scott,ring,sb+y,sb+t.top);gallery(ring,sb+y,sb+t.top);}
   else{stoneShell(scott,ring,sb+t.top-.02,sb+t.top); // the stage's top, as the closed tier's (its cap under the walk and the tier above)
    canopies(ring,sb+t.top,k<SCOTT_TIERS.length-1,sb+y);}
gablets(ring,sb+t.top);pinnacles(below,y,ring,k<SCOTT_TIERS.length-1);if(k<SCOTT_TIERS.length-1)walk(ring,sb+t.top,{ring:at(SCOTT_TIERS[k+1].scale),last:k+1===SCOTT_TIERS.length-1});below=ring;y=t.top;}
  // W17: the spire off a ledge on the last tier's top (SCOTT_TIP.scale of the plan), the ledge's side pinnacles round its
  // foot, and the finial's collars near its tip
  const T=SCOTT_TIP;pinnacles(below,y,at(T.scale));
  stonePyramid(scott,at(T.scale),sb+y,sb+p.height);
  {const c0=centre(at(T.scale)),box=(e:number):Pt[]=>[[c0[0]-e,c0[1]-e],[c0[0]+e,c0[1]-e],[c0[0]+e,c0[1]+e],[c0[0]-e,c0[1]+e]];
   for(const [d,w,h]of T.collars)stoneShell(scott,box(w/2),sb+p.height-d,sb+p.height-d+h,LIT);}
  // crockets up the top pyramid's four arrises (SCOTT_W37.needle; were SCOTT_GABLET.spireCrockets), on its plan rectangle's corners
  {const R=rectangleOf(at(T.scale)),v=[-R.u[1],R.u[0]],e=SCOTT_W37.needle.crocket/2; // W37: SCOTT_W37.needle
   for(const [sa,sz]of [[1,1],[1,-1],[-1,1],[-1,-1]])for(const f of SCOTT_W37.needle.crockets){const k=1-f,x=R.c[0]+(R.u[0]*sa*R.L+v[0]*sz*R.W)*k,z=R.c[1]+(R.u[1]*sa*R.L+v[1]*sz*R.W)*k,yy=sb+y+(p.height-y)*f;
    stonePyramid(scott,[[x-e,z-e],[x+e,z-e],[x+e,z+e],[x-e,z+e]],yy-.1,yy+e*3.5,LIT);}}
 }
 const stone=scottSoot(material('stone').clone() as THREE.MeshLambertMaterial,{from:sb+spirePart.minHeight,to:sb+SCOTT_TIERS[1].top,fade:sb+SCOTT_TIERS[2].top,tip:sb+SCOTT_TIERS.at(-1)!.top,foot:sb+spirePart.height-spirePart.roofHeight,axis:centre(ringOf(spirePart.ring)),base:sb,gables:SCOTT_GABLES.map(g=>({...g}))});
 scottNarrowFaces(scott,sb);stone.color.setHex(SCOTT_STONE);stone.vertexColors=true;
 add(group,scott,stone,'waverley-scott-monument');
 const parts=new Map(scene().buildings.filter(b=>MONUMENT_OMIT_IDS.includes(b.id)||b.id===NATIONAL_FORM.architrave).map(b=>[b.id,b]));
 const monuments=new Batch({colored:true});nelsonMonument(monuments,parts,ground);nationalColumns(monuments,parts,ground);obelisk(monuments,parts,ground);stGilesCrown(monuments,parts,ground);
 // wave 7: the scrub clumps on both crags (CASTLE_CRAG.clumps), one mesh
 const cragScrub=new Batch({colored:true});
 const crag=new Batch({colored:true}),wallsFrom=monuments.positions.length,wallRuns:WallRun[]=[];castleWalls(monuments,LANDUSE.castleWalls,ground,crag,castleBuildingAt(),cragScrub,wallRuns);for(const r of wallRuns)runTone(monuments,r);castleBattery(monuments,ground);
 // W24 C1: the rock ridge over the north curtain's foot (CRAG_PLUG), only where the Castle's crag is drawn (not over a test stub's ground)
 if(crag.count)cragPlug(crag,ground);
 if(crag.count)cragTopW52(crag,ground); // W52 C6/C1: outcrops break the crag's top line under the walls (waverley-cragtop-w52.ts)
 for(let i=wallsFrom;i<monuments.positions.length;i+=3)if(inCastle([monuments.positions[i],monuments.positions[i+2]]))for(let k=0;k<3;k++)monuments.colors[i+k]*=CASTLE_TONE.walls[k]*CASTLE_RUBBLE.curtain[k];
 castleW55(monuments,ground,crag.count>0); // W55 C1: the Castle's batteries, Palace and ranges (waverley-castle-w55.ts)
 // (the white marble statue under the Scott canopy is drawn with the monument above; W15 C2, both city scorers: the front arch "a
 // solid dark recess", where in R-wv3-b the statue sits under the open canopy: on the canopy's axis (the spire part's centre), not
 // OSM's plinth centroid 1 m south of it, behind the south-west pier from the frozen view (ASSUMED: the statue is centred))
 const house=scene().buildings.find(b=>b.id===GOVERNORS_HOUSE.id);governorsHouse(monuments,house,house?cityHeight(house).height:0,ground);if(house)sahWalls(monuments,ground); // W36 C4 (SAH_WALLS)
 const pale=material('stone').clone() as THREE.MeshLambertMaterial;pale.color.setHex(MONUMENT_STONE);pale.vertexColors=true;w45Calton(castleRubble(castleAir(pale,'fabric')),w45Box(),FACADE_GLASS.stone); // W45 C4 (waverley-calton-w45.ts)
 add(group,monuments,pale,'waverley-city-monuments');
 // the Castle's crag (CASTLE_CRAG): bare dolerite, smooth-shaded, its tones in the vertex colours
 // wave 6: over a jointed-rock map (CRAG_JOINTS), stored as a share of its brightest texel and scaled back by the colour
 const rockMap=cragJointTexture(),rock=castleAir(new THREE.MeshLambertMaterial({vertexColors:true,map:rockMap}));rock.color.setScalar(cragMapScale);
 // W23 C1: the Castle's crag in its own basalt material (CASTLE_BASALT); the Calton crag keeps the shared one
 const basalt=cragScrubW49(castleCragBasalt(castleAir(new THREE.MeshLambertMaterial({vertexColors:true,map:rockMap}))));add(group,crag,basalt,'waverley-castle-crag');{const m=group.getObjectByName('waverley-castle-crag') as THREE.Mesh|undefined;if(m){castleVegWeights(m.geometry);cragCreaseWeights(m.geometry);cragTopMarkW52(m.geometry);}} // W39 C6; W49 C6: crease occlusion and scrub (waverley-cragscrub-w49.ts)
 // W13 C4: the Calton crag's clumps leave the domes for the trees' leaf-clump crowns (CragClump, cragCrowns)
 const caltonClumps:CragClump[]=[];{const calton=new Batch({colored:true});caltonCrag(calton,ground,caltonClumps);add(group,calton,caltonCragBreakup(rock),'waverley-calton-crag');} // W26 C4: CALTON_CRAG_BREAKUP
 const bush=castleAir(new THREE.MeshLambertMaterial({vertexColors:true}));if(cragScrub.count)add(group,cragScrub,bush,'waverley-crag-scrub');
 // The ground's land use and the trees, over the drawn terrain (a full terrain only: the real scene, not a test stub). Trees keep
 // clear of every mapped building and roof outline, whichever element draws it.
 let cover:ReturnType<typeof buildWaverleyCityGround>|undefined;
 if(ground.extent&&ground.normalAt&&ground.stepIn){
  // the Waverley Steps draw their own ground (W2's treads and plinths, waverley-frontage-steps.ts), cut below the drape's lift: the drape
  // leaves their cover, as Perth's leaves its frontage
  const steps=scene().roofs.find(r=>r.id===WAVERLEY_STEPS_ROOF_ID)?.outer;
  cover=buildWaverleyCityGround(ground as Terrain,new Footprints([...scene().buildings,...scene().roofs].map(b=>ringOf(b.outer))),LANDUSE,{...steps?{cut:[steps]}:{},crowns:cragCrowns(caltonClumps)});
  group.add(cover.group);stats.triangles+=cover.stats.triangles;stats.drawCalls+=cover.stats.drawCalls;
  // the Castle Rock's grass and paving under the same clearer air (CASTLE_AIR)
  const covered=cover.group.getObjectByName('waverley-ground-cover') as THREE.Mesh|undefined;if(covered){castleVegWeights(covered.geometry);cragCreaseWeights(covered.geometry);cragTopMarkW52(covered.geometry,false);}if(covered)salisburyCover(caltonRockFace(cragScrubW49(castleRockFace(castleAir(covered.material as THREE.Material))))); // W26 C4: SALISBURY_BAND; W49 C6: cragScrubW49
  if(covered)overgroundW51(covered.material as THREE.MeshLambertMaterial,LANDUSE,[...scene().buildings,...scene().roofs].map(b=>ringOf(b.outer)),ground as Terrain); // W51 C5/C6 (waverley-overground-w51.ts)
 }
 let disposed=false;
 return {group,stats,omitBuildingIds:[...WAVERLEY_CITY_OMIT_IDS],dispose(){if(disposed)return;disposed=true;cover?.dispose();group.removeFromParent();for(const g of geometries)g.dispose();stone.dispose();pale.dispose();rock.dispose();basalt.dispose();bush.dispose();group.clear();}};
}
