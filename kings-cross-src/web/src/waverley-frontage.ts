// W2 frontage: the Balmoral Hotel and its clock tower (waverley-frontage-balmoral.ts), North Bridge and Waverley Bridge (waverley-frontage-
// bridges.ts), from data/waverley-frontage.json (OSM outlines, ODbL; tools/build-waverley-landmarks.ts writes the bridges and the tower;
// and data/waverley-frontage-extra.json (W2's own tools/build-waverley-frontage-extra.ts: the hotel body, the mall, the pier seat and the
// Waverley Bridge column points, from waverley-scene.json and the scene's railway).
// No bridge clearance is inferred from OSM layer: deck ends sample the unwarped Scottish context DTM, never the railway flattening.
import { waverleyVoidGlsl } from './waverley-bridges-w28.ts';
import { voidGlslW44 } from './waverley-bridges-w44.ts';
import { stepsSkinRelief } from './waverley-bridges-w29.ts';
import { stepsStrutShadeW47, strutCastersW47, strutFootW47 } from './waverley-stepsdoor-w47.ts';
import { ROOF_STEEL_W45 } from './waverley-steps-w45.ts';
import * as THREE from 'three';
import type {Pt} from '../../core/geo.ts';
import type {Terrain} from '../../core/terrain.ts';
import {Batch,material,rgb} from './materials.ts';
import {shell} from './waverley-mesh.ts';
import {balmoralTime} from './clocks.ts';
import type {ClockDial} from './clocks.ts';
import {BALMORAL_BOW_SLATE,GABLE_SCROLL_W27,BALMORAL_DIAL_OFFSET,BALMORAL_DIAL_SKY,BALMORAL_COLOURS,BALMORAL_LEVELS,balmoralBody,balmoralPaintSoot,balmoralPaintWest,balmoralStreetTint,balmoralWeathering,balmoralFacadeTexture,balmoralTower,balmoralTowerTexture,towerFrame} from './waverley-frontage-balmoral.ts';
import {balmoralStone35} from './waverley-frontage-w35.ts';
import {balmoralStone36} from './waverley-frontage-w36.ts';
import {balmoralStone37,markAtticPanes,shopBays} from './waverley-frontage-w37.ts';
import {balmoralStone38} from './waverley-frontage-w38.ts';
import {balmoralStone39} from './waverley-frontage-w39.ts';
import {balmoralHotel41,southEdgeW41} from './waverley-hotel-w41.ts';
import {balmoralToneW43,southBaysDrawW43} from './waverley-balmoral-w43.ts';
import {BALMORAL_W44_TONE,balmoralToneW44,streetCoursesW44} from './waverley-balmoral-w44.ts';
import {balmoralPedimentW45} from './waverley-balmoral-w45.ts';// wave 45: the street windows' pediments painted (day facade)
import {balmoralSurroundW46} from './waverley-balmoral-w46.ts';// wave 46: the street windows' surrounds and aedicules, and the soot (day facade)
import {balmoralPaintSootW49,balmoralSootW49,balmoralTowerSootW49} from './waverley-balmoral-w49.ts';// wave 49: the street fronts sooted under the courses, darker and greyer-brown, the ground floor darker, the roofscape stone and the tower's shaft under the stage with them (day facade, tower and paint)
import {balmoralCourseW50,balmoralShaftW50} from './waverley-balmoral-w50.ts';// wave 50: the street fronts' course bands re-profiled so they read, the tower shaft's soot patterned, the Mound faces mottled (day facade and tower)
import {balmoralSunW51} from './waverley-balmorsun-w51.ts';// wave 51: the sunlit Mound faces sooted: patches, course bands, sill washes, fine drips (day facade)
import {balmorToneW52} from './waverley-balmortone-w52.ts';// wave 52: the sunlit Mound faces weathered in broad patches, lower and greyer; the street fronts grey-brown (day facade and paint)
import {eastFront2W54} from './waverley-eastfront2-w54.ts';// wave 54: the Mound faces' black streak under the cornice a brown, streaked soot (day facade)
import {eastFrontW53,STONE_LUMA} from './waverley-eastfront-w53.ts';// wave 53: whole-bay weathering patches, the east front's walls a browner soot under paler projections (day facade and paint)
import {balmoralWeatherW48} from './waverley-balmoral-w48.ts';// wave 48: the street fronts' streaks 1.5x, broad weathering by bay and storey, the stone toward sooted brown (day facade)
import {balmoralGroundTextureW42,balmoralGroundW42,balmoralToneW42,balmoralUpperTextureW42,balmoralUpperW42,ownedByW42,reliefOffW42} from './waverley-balmoral-w42.ts';
import {bridgeWeatherW34,WAVERLEY_FRONT_COLUMN} from './waverley-bridges-w34.ts';
import {abutmentW39,bandDayW39,endPierCourseW39,markBandW39,paintStoneW39,spanJointsW39,spanStationsW39} from './waverley-wbridge-w39.ts';
import {flangeW40,markMallWindowsW40} from './waverley-wbridge-w40.ts';
import {markNorthW36,northBridgeW36,paintStoneW36} from './waverley-bridges-w36.ts';
import {northParapetW39,northPierBoxes,northPierW39,northRibW39,paintStoneW39 as paintStoneNorthW39} from './waverley-bridges-w39.ts';
import {northPierW41,northRibW41,northSoffitW41,northSpanBoxes} from './waverley-nbpiers-w41.ts';
import {northPierW42,northRibW42} from './waverley-nbridge-w42.ts';
import {northRibW43} from './waverley-nbridge-w43.ts';
import {northPierFaceW48} from './waverley-pierface-w48.ts';
import {NORTH_BRIDGE,NORTH_IRONWORK,NORTH_PARAPET} from './waverley-frontage-bridges.ts';
import {BRIDGE_DECK_TONE,WAVERLEY_BRIDGE_DECK_POOL,WAVERLEY_BRIDGE_LAMPS,WAVERLEY_BRIDGE_SHADE,WAVERLEY_REAR_COLUMN_NIGHT,abutmentDayLift,bridgeSunAttribute,NORTH_PIER,rearColumnAttribute,paintStoneAttribute,PAINT_MASONRY,northBridge,northBridgeSouthFacades,waverleyBridge,waverleyBridgeDeckRule,waverleyBridgeGarden,waverleyBridgeShade} from './waverley-frontage-bridges.ts';
import {princesMall} from './waverley-frontage-mall.ts';
import {balmoralFacade22,balmoralFacade24,balmoralFacade25,balmoralStone27,balmoralStone28,balmoralTone21,frontageSlate27,balmoralWarm26,frontagePaint22,frontagePaint25,frontagePaint26,frontageRelief24,BALMORAL_W28,balmoralStone29,balmoralStone30,balmoralStone31,balmoralStone32,balmoralStone34,balmoralDial34,BALMORAL_DIAL_34} from './waverley-frontage-tone.ts';
import {STEPS_COLOURS,waverleySteps,waverleyStepsPlan} from './waverley-frontage-steps.ts';
import type {StepsPlan} from './waverley-frontage-steps.ts';
import data from './data/waverley-frontage.json' with {type:'json'};
import extra from './data/waverley-frontage-extra.json' with {type:'json'};
export const WAVERLEY_FRONTAGE_HEIGHTS={balmoral:58,clockDiameter:3.2} as const;
export const WAVERLEY_FRONTAGE_SOURCES={
 balmoral:{url:'https://portal.historicenvironment.scot/designation/LB30315',height:58,basis:'HES Description: 58 metre high entrance tower; 5 storeys, mezzanine and attic; Dutch gabled bays carrying large clock faces; polygonal turrets and ogee crown spires'},
 clock:{url:'https://www.smithofderby.com/projects/balmoral-hotel/',diameter:3.2,basis:'clock maker project sheet Size: 3.2m'},
 northBridge:{url:'https://portal.historicenvironment.scot/designation/LB30035',spans:3,ribsPerSpan:6,span:53,basis:'HES: 3 wide spans, each constructed of 6 arched iron girders, on masonry piers; 175 ft (53 m) spans (Wikipedia, Canmore summary)'},
 waverleyBridge:{url:'https://portal.historicenvironment.scot/designation/LB30270',spans:7,basis:'HES: Waverley Bridge has seven plate girder spans'},
 assumptions:'Deck structural depth 1m and parapets 1.1m; deck elevations interpolated from the unwarped Scottish context DTM at the mapped ends, not surveyed clearances. Balmoral stage heights, cornice 25.5m, attic, gables, dormers, stacks and corner domes scaled from R-wv2-b / R-wv2-a2 (waverley-frontage-balmoral.ts); North Bridge intrados rise 5.8m, graded spring line, girder section, pier widths, arcade and parapet details and paint colours (waverley-frontage-bridges.ts).',
} as const;
/** The city buildings this element draws itself: the Balmoral tower, the hotel body and Princes Mall. */
export const WAVERLEY_FRONTAGE_OMIT_IDS=[data.balmoral.id,extra.balmoralBody.id,extra.princesMall.id];
const ringOf=(p:number[][]):Pt[]=>p.map(q=>[q[0],q[1]]);
export interface WaverleyFrontage {group:THREE.Group;stats:{drawCalls:number;triangles:number};omitBuildingIds:string[];dispose():void}
/** The Waverley Steps' plan over the uncut ground: the scene cuts its drawn ground below it (stepsCutting) and passes it back here. */
export const waverleyFrontageStepsPlan=(ground:Pick<Terrain,'heightAt'|'rangeUnder'>):StepsPlan|null=>waverleyStepsPlan(ringOf(extra.waverleySteps.ring),ground);
/** Wave 16 (ASSUMED reach): how far from the Balmoral tower's plan box a stack takes the night's tower-foot flood (m), and wave 17's longer
 *  reach for the stacks wholly west of the tower (the North Bridge wing's group by the tower). */
export const TOWER_STACK_REACH={any:9,west:19.5} as const;
/** Marks whole stacks near the tower in paintStone's second component (1); returns each marked stack range's plan box. Stack ranges whose
 *  boxes touch are one stack. Wave 17 pass 2 (the w17 material p1 HOLD score: every stack lit made a buff band over the Castle crag's foot
 *  in wv-calton-hill-panorama x 666-769 y 375-400): not every stack, but those within 9 m of the tower (wave 16) and the group wholly west of
 *  it within 19.5 m, the navy stacks the w16 p3 score named beside the lit ones (wv-waverley-bridge-mound x 67-87 y 127-167,
 *  wv-balmoral-east-end x 827-850 y 357-372); the stacks along the far fronts stay unlit, apart from the lit group. */
export function markStacks(a:Float32Array,positions:readonly number[],stacks:readonly (readonly [number,number])[],towerPositions:readonly number[]):{min:[number,number];max:[number,number]}[]{
 const boxOf=(p:readonly number[],s0:number,s1:number)=>{const lo:[number,number]=[Infinity,Infinity],hi:[number,number]=[-Infinity,-Infinity];
  for(let i=s0;i<s1;i++){const x=p[3*i]!,z=p[3*i+2]!;lo[0]=Math.min(lo[0],x);lo[1]=Math.min(lo[1],z);hi[0]=Math.max(hi[0],x);hi[1]=Math.max(hi[1],z);}return {lo,hi};};
 const t=boxOf(towerPositions,0,towerPositions.length/3),boxes=stacks.map(([s0,s1])=>boxOf(positions,s0,s1));
 const near=(p:{lo:[number,number];hi:[number,number]},q:{lo:[number,number];hi:[number,number]},pad:number)=>[0,1].every(k=>p.lo[k]!<=q.hi[k]!+pad&&q.lo[k]!<=p.hi[k]!+pad);
 const root=stacks.map((_,i)=>i),find=(i:number):number=>root[i]===i?i:(root[i]=find(root[i]!));
 for(let p=0;p<stacks.length;p++)for(let q=p+1;q<stacks.length;q++)if(near(boxes[p]!,boxes[q]!,.25))root[find(p)]=find(q);
 const hit=new Set<number>();
 boxes.forEach((b,i)=>{if(near(b,t,TOWER_STACK_REACH.any)||(b.hi[0]<t.lo[0]&&near(b,t,TOWER_STACK_REACH.west)))hit.add(find(i));});
 const out:{min:[number,number];max:[number,number]}[]=[];
 stacks.forEach(([s0,s1],i)=>{if(!hit.has(find(i)))return;for(let k=s0;k<s1;k++)a[2*k+1]=1;const b=boxes[i]!;out.push({min:[...b.lo],max:[...b.hi]});});
 return out;
}
export function buildWaverleyFrontage(ground:Pick<Terrain,'heightAt'|'rangeUnder'>,contextTerrain:Pick<Terrain,'heightAt'>=ground,stepsPlan:StepsPlan|null=null):WaverleyFrontage{
 // the hotel and the mall stand on the ground as it was before the steps' cutting went in beside (and 1.5 m under) them
 const uncut=stepsPlan?.uncut??ground;
 const group=new THREE.Group();group.name='waverley-frontage';const stats={drawCalls:0,triangles:0};
 const ownedGeometries:THREE.BufferGeometry[]=[],ownedMaterials:THREE.Material[]=[],ownedTextures:THREE.Texture[]=[];
 const add=(b:Batch,m:THREE.Material,name:string)=>{if(!b.triangles)return;const g=b.build(),mesh=new THREE.Mesh(g,m);mesh.name=name;group.add(mesh);ownedGeometries.push(g);stats.drawCalls++;stats.triangles+=b.triangles;return g;};
 const own=<T extends THREE.Material>(m:T):T=>{ownedMaterials.push(m);return m;};
 const shade=new Batch({uv:false}),decks=new Batch(),paint=new Batch({colored:true}),spire=new Batch({colored:true}),facade=new Batch(),tower=new Batch(),dial=new Batch(),glass=new Batch({uv:false});
 // decks: the mapped outlines, ends at the unwarped DTM, linear between (unchanged rule)
 const deckOf=(ring:Pt[])=>{const byZ=[...ring].sort((a,b)=>a[1]-b[1]),a=byZ[0],b=byZ.at(-1)!,y0=contextTerrain.heightAt(...a),y1=contextTerrain.heightAt(...b);
  return (p:Pt)=>y0+(y1-y0)*Math.max(0,Math.min(1,(p[1]-a[1])/(b[1]-a[1])));};
 const [nb,wb]=data.bridges.map(b=>ringOf(b.ring));
 // North Bridge keeps the end-corner rule; Waverley Bridge follows its measured centreline (wave 3, waverleyBridgeDeckRule)
 const wbDeck=waverleyBridgeDeckRule(wb,contextTerrain);
 for(const [r,deck] of [[nb,deckOf(nb)],[wb,wbDeck]] as const)shell(decks,r,p=>deck(p)-1,deck);
 const seat=ringOf(extra.northBridgePierSeat.ring);
 const northDeck=deckOf(nb);
 const north=northBridge(paint,{ring:nb,deck:northDeck,ground:r=>ground.rangeUnder(r,2).min,seatTop:ground.rangeUnder(seat,4).min+extra.northBridgePierSeat.height});
 const nbAxis=((a:Pt,c:Pt):[number,number]=>{const l=Math.hypot(c[0]-a[0],c[1]-a[1]);return [(c[0]-a[0])/l,(c[1]-a[1])/l];})(north.frame.at(0,.5),north.frame.at(north.frame.length,.5));
 const nbWest=((a:Pt,c:Pt):[number,number]=>{const l=Math.hypot(c[0]-a[0],c[1]-a[1]);return [(c[0]-a[0])/l,(c[1]-a[1])/l];})(north.frame.at(north.frame.length/2,1),north.frame.at(north.frame.length/2,0));// wave 39: across toward the west side
 const northParapetEnd=paint.count;// wave 30: the parapet is the last part northBridge draws (archEnd on)
 // wave 36 (F3): the frieze band and the parapet marked by bay for their day detail (waverley-bridges-w36.ts)
 markNorthW36(paint,north.frame,northDeck,NORTH_BRIDGE.spans,[0,north.archEnd],NORTH_IRONWORK.band,[north.archEnd,northParapetEnd]);
 // wave 13 (F3): windowed storeys at the bridge's south end (waverley-frontage-bridges.ts northBridgeSouthFacades)
 const southFacades=northBridgeSouthFacades(paint,nb,ground);
 const wbFrom=paint.count;
 const waverley=waverleyBridge(paint,{ring:wb,deck:wbDeck,columns:extra.waverleyBridgeColumns,ground:(x,z)=>ground.heightAt(x,z)});
 // wave 39 pass 2 (waverley-wbridge-w39.ts): the cornice band marked for its day tint, the abutment's cap course
 markBandW39(paint,wbFrom,wbDeck);endPierCourseW39(paint,waverley.frame,wbDeck);
 const bridgeShade=waverleyBridgeShade(shade,wb,wbDeck,(x,z)=>ground.heightAt(x,z));
 // wave 7 (F4): the gardens' trees at the bridge's north-west corner (waverley-frontage-bridges.ts WAVERLEY_BRIDGE_GARDEN), trunks in the paint
 const garden=waverleyBridgeGarden(paint,(x,z)=>ground.heightAt(x,z));
 const mallRing=ringOf(extra.princesMall.ring),mallNorth=[...mallRing].sort((a,b)=>a[1]-b[1])[0];
 const stepsWall=new Batch({colored:true});
 const mall=princesMall(paint,{ring:mallRing,holes:extra.princesMall.holes.map(ringOf),roof:contextTerrain.heightAt(...mallNorth),foot:uncut.rangeUnder(mallRing,4).min-.15,ground:(x,z)=>ground.heightAt(x,z),covered:ringOf(extra.waverleySteps.ring),lit:stepsWall});
 const steps=waverleySteps(paint,glass,{glow:mall.litRanges,ring:ringOf(extra.waverleySteps.ring),ground,mall:mallRing,mallRoof:mall.roof,plan:stepsPlan,hotel:[ringOf(extra.balmoralBody.ring),ringOf(data.balmoral.ring)]},stepsWall);
 // the Balmoral: P is the street at the tower's north corner, the body stands on the lowest ground under its outline (as the city's blocks do)
 const tr=ringOf(data.balmoral.ring),body=ringOf(extra.balmoralBody.ring),northCorner=[...tr].sort((a,b)=>a[1]-b[1])[0],P=ground.heightAt(...northCorner);
 const input={towerRing:tr,bodyRing:body,P,foot:uncut.rangeUnder(body,4).min-.15};
 const batches={facade,tower,paint,spire,dial};
 const towerFrom=paint.count,frame=balmoralTower(batches,input,data.balmoral.clockDiameter/2),towerTo=paint.count;
 const hotelFrom=paint.count,hotel=balmoralBody(batches,input,frame);southBaysDrawW43(batches,southEdgeW41(body,BALMORAL_LEVELS.bay),{P,bay:BALMORAL_LEVELS.bay,top:P+BALMORAL_LEVELS.cornice,v:y=>(y-P+BALMORAL_LEVELS.below)/(BALMORAL_LEVELS.below+BALMORAL_LEVELS.cornice),stone:rgb(BALMORAL_COLOURS.stone),cornice:rgb(BALMORAL_COLOURS.cornice),shade:rgb(BALMORAL_COLOURS.headShade)});streetCoursesW44(paint,body,{P,cornice:rgb(BALMORAL_COLOURS.cornice),shade:rgb(BALMORAL_COLOURS.headShade)});const hotelTo=paint.count;// wave 43: the south face's canted bays, in place of wave 41's cheek fins (waverley-balmoral-w43.ts)
 const dials:ClockDial[]=[];
 const {centre,along,back,half}=towerFrame(tr);
 for(const [n,dist] of [[[-back[0],0,-back[2]],half[1]],[back,half[1]],[[-along[0],0,-along[2]],half[0]],[along,half[0]]] as [[number,number,number],number][]){
  dials.push({centre:[centre[0]+n[0]*(dist+.06),P+BALMORAL_LEVELS.tower.dial,centre[1]+n[2]*(dist+.06)],normal:n,up:[0,1,0],radius:data.balmoral.clockDiameter/2,show:balmoralTime,handWide:BALMORAL_DIAL_34.hands}); // the hands are clocks.ts's, three minutes fast
 }
 group.userData.clockDials=dials;
 const deckMat=own((material('asphalt') as THREE.MeshLambertMaterial).clone());deckMat.color.multiplyScalar(BRIDGE_DECK_TONE);// wave 11 (F3): dark asphalt
 // wave 11 fix: after dark the Waverley Bridge lamps pool on the deck (WAVERLEY_BRIDGE_DECK_POOL); by day none of this code is in the program
 {const D=WAVERLEY_BRIDGE_DECK_POOL,f=waverley.frame,lamps=WAVERLEY_BRIDGE_LAMPS.at(f.length).flatMap(s=>WAVERLEY_BRIDGE_LAMPS.sides.map(t=>f.at(s,t)));
  const night=()=>WAVERLEY_REAR_COLUMN_NIGHT.level.value>.003;
  deckMat.userData.wbDeckNight=true;
  deckMat.onBeforeCompile=shader=>{if(!night())return;shader.uniforms.uWbDeckNight=WAVERLEY_REAR_COLUMN_NIGHT.level;
   shader.vertexShader=shader.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 vWbDeckWorld;').replace('#include <project_vertex>','#include <project_vertex>\nvWbDeckWorld=(modelMatrix*vec4(transformed,1.0)).xyz;');
   shader.fragmentShader=shader.fragmentShader.replace('#include <common>','#include <common>\nvarying vec3 vWbDeckWorld;\nuniform float uWbDeckNight;').replace('#include <emissivemap_fragment>',`#include <emissivemap_fragment>
// wb-deck-pool-begin
float wbDeckPool = 0.0;${lamps.map(([x,z])=>`\nwbDeckPool += max(0.0,exp(-dot(vWbDeckWorld.xz-vec2(${x.toFixed(2)},${z.toFixed(2)}),vWbDeckWorld.xz-vec2(${x.toFixed(2)},${z.toFixed(2)}))/${(D.reach**2).toFixed(1)})-0.03);`).join('')}
totalEmissiveRadiance += uWbDeckNight*vec3(${D.colour.join(',')})*diffuseColor.rgb*${(D.gain/BRIDGE_DECK_TONE).toFixed(4)}*min(wbDeckPool,1.0);
// wb-deck-pool-end`);};
  deckMat.customProgramCacheKey=()=>'waverley-bridge-decks'+(night()?'+wb-deck-pool':'');}
 const paintMat=own(new THREE.MeshLambertMaterial({vertexColors:true}));
 // wave 29 (waverley-frontage-tone.ts BALMORAL_W29): the hotel stone's linear luma, the knee the Mound's pale dressings come down to
 // wave 31 (waverley-frontage-tone.ts BALMORAL_W31.teeth): the dressing colours the modillion row is drawn on
 const w31dress={frieze:rgb(BALMORAL_COLOURS.frieze),cornice:rgb(BALMORAL_COLOURS.cornice),headShade:rgb(BALMORAL_COLOURS.headShade)};
 const stoneLuma=(([r,g,b]:readonly number[])=>.2126*r!+.7152*g!+.0722*b!)(rgb(BALMORAL_COLOURS.stone));
 // wave 22 (waverley-frontage-tone.ts BALMORAL_W22): by day the hotel's slate graded up the roof, its attic stone darker with height, and
 // North Bridge's pier shafts a sooted grey; the hotel's plan box bounds the slate rule
 const w36={P,edges:hotel.attic,ne:hotel.corners.ne,cornice:BALMORAL_LEVELS.cornice,pane:rgb(BALMORAL_COLOURS.pane),lead:rgb(BALMORAL_COLOURS.lead)};// wave 36 (waverley-frontage-w36.ts)
 const w38={P,tower:centre};// wave 38 (waverley-frontage-w38.ts)
 const w41={P,bay:BALMORAL_LEVELS.bay,south:southEdgeW41(body,BALMORAL_LEVELS.bay)};// wave 41 (waverley-hotel-w41.ts)
 const w37={P,ne:hotel.corners.ne,tile:BALMORAL_LEVELS,lead:rgb(BALMORAL_COLOURS.lead),shops:shopBays(facade,P,hotel.corners.ne)};// wave 37 (waverley-frontage-w37.ts)
 const bodyBox=[Math.min(...body.map(p=>p[0])),Math.min(...body.map(p=>p[1])),Math.max(...body.map(p=>p[0])),Math.max(...body.map(p=>p[1]))] as const;
 const paint22=frontagePaint22(P,bodyBox,[rgb(BALMORAL_COLOURS.slate),rgb(BALMORAL_BOW_SLATE.colour)],NORTH_PIER.fine,rgb(NORTH_PIER.dressing));
 // wave 5 (F4): Waverley Bridge's outward faces take extra sun as if leaned up by `bridgeSun` (waverley-frontage-bridges.ts lean), from the
 // key light only while it is the warm sun; the moon (the key after dark, cool 0x7f95c8: atmosphere.ts) and the sky light them as plain faces
 // wave 7: after dark (the night module's threshold, level > 0.003) the rear columns darken (WAVERLEY_REAR_COLUMN_NIGHT); by day none of
 // that code is in the program, so the day program keeps main's bytes and key (night-lighting fingerprint pins)
 const rearNight=()=>WAVERLEY_REAR_COLUMN_NIGHT.level.value>.003;
 // wave 15: the paint's stone (paintStone): coursed blocks where a bridge marks a course height (PAINT_MASONRY), and the hotel's own
 // stone (-1) in the street fronts' day tint, the facade's rule (balmoralStreetTint), so walls, gables, stacks and bays take it together
 const M=PAINT_MASONRY,f3=(v:number)=>v.toFixed(3);
 const paintStone=`
// paint-stone-begin
if (vPaintStone.x > 0.0) {
 vec3 psWorld = cameraPosition - vViewPosition*mat3(viewMatrix);
 vec3 psN = normalize((vec4(vNormal,0.0)*viewMatrix).xyz);
 if (abs(psN.y) < 0.5) {
  float psC = vPaintStone.x, psB = ${f3(M.block)}*psC, rows = (psWorld.y-vPaintStone.y)/psC, row = floor(rows);
  float a = dot(psWorld.xz,normalize(vec2(-psN.z,psN.x))) + 0.5*psB*mod(row,2.0), k = floor(a/psB);
  vec2 edge = vec2(min(fract(a/psB),1.0-fract(a/psB))*psB, min(fract(rows),1.0-fract(rows))*psC);
  vec2 fw = max(vec2(fwidth(a),fwidth(rows)*psC),vec2(1e-4));
  vec2 line = (1.0-smoothstep(vec2(${f3(M.joint/2)})-fw,vec2(${f3(M.joint/2)})+fw,edge))*(1.0-smoothstep(vec2(${f3(M.fade[0])}),vec2(${f3(M.fade[1])}),fw));
  float tone = 1.0+${f3(M.blockTone)}*(2.0*fract(sin(dot(vec2(row,k),vec2(127.1,311.7)))*43758.5453)-1.0);
  diffuseColor.rgb *= tone*mix(1.0,${f3(M.shade)},max(line.x,line.y));
 }
}
${balmoralStreetTint('step(vPaintStone.x,-0.5)')}
${balmoralPaintSoot('step(vPaintStone.x,-0.5)',P,'step(1.5,vPaintStone.y)')}
// paint-stone-end`;
 paintMat.onBeforeCompile=shader=>{
  const rear=rearNight();
  if(rear)shader.uniforms.uRearColumnNight=WAVERLEY_REAR_COLUMN_NIGHT.level;
  shader.vertexShader=shader.vertexShader.replace('#include <common>','#include <common>\nattribute float bridgeSun;\nvarying float vBridgeSun;\nattribute vec2 paintStone;\nvarying vec2 vPaintStone;'+(rear?'\nattribute float rearColumn;\nvarying float vRearColumn;':''))
   .replace('#include <begin_vertex>','#include <begin_vertex>\nvBridgeSun=bridgeSun;vPaintStone=paintStone;'+(rear?'vRearColumn=rearColumn;':''));
  shader.fragmentShader=shader.fragmentShader.replace('#include <common>','#include <common>\nvarying float vBridgeSun;\nvarying vec2 vPaintStone;'+(rear?'\nvarying float vRearColumn;\nuniform float uRearColumnNight;':''))
   .replace('#include <color_fragment>','#include <color_fragment>'+paintStone+bridgeWeatherW34(waverley.frame.length)+flangeW40()+(rear?'':balmoralPaintWest('step(vPaintStone.x,-0.5)*(1.0-step(1.5,vPaintStone.y))')+balmoralTone21('step(vPaintStone.x,-0.5)',P,'step(1.5,vPaintStone.y)')+abutmentDayLift()+abutmentW39()+bandDayW39()+spanJointsW39(spanStationsW39(extra.waverleyBridgeColumns,WAVERLEY_FRONT_COLUMN.s))+paint22+frontageRelief24()+frontagePaint25(P,rgb(BALMORAL_COLOURS.lead))+balmoralWarm26('step(vPaintStone.x,-0.5)')+frontagePaint26(P)+balmoralStone27('step(vPaintStone.x,-0.5)',P)+balmoralStone28('step(vPaintStone.x,-0.5)*(1.0-step(1.5,vPaintStone.y))',P,false,rgb(GABLE_SCROLL_W27.colour))+balmoralStone29('step(vPaintStone.x,-0.5)*(1.0-step(1.5,vPaintStone.y))',P,stoneLuma,false)+balmoralStone30('step(vPaintStone.x,-0.5)*(1.0-step(1.5,vPaintStone.y))',P,false,rgb(BALMORAL_COLOURS.frieze),hotel.splays)+balmoralStone31('step(vPaintStone.x,-0.5)*(1.0-step(1.5,vPaintStone.y))',P,false,w31dress,'step(vPaintStone.x,-0.5)')+frontageSlate27([rgb(BALMORAL_COLOURS.slate),rgb(BALMORAL_BOW_SLATE.colour)])+balmoralStone32('step(vPaintStone.x,-0.5)',P,'paint',{stone:rgb(BALMORAL_COLOURS.stone),bowSlate:rgb(BALMORAL_BOW_SLATE.colour)})+balmoralStone34('step(vPaintStone.x,-0.5)',P,'paint',{paint:{bowSlate:rgb(BALMORAL_BOW_SLATE.colour),lead:rgb(BALMORAL_COLOURS.lead),pane:rgb(BALMORAL_COLOURS.pane),box:bodyBox}})+balmoralStone35('step(vPaintStone.x,-0.5)*(1.0-step(1.5,vPaintStone.y))',{P,y1:P+BALMORAL_LEVELS.cornice+.6,edges:hotel.attic,west:hotel.corners.west,dome:BALMORAL_LEVELS.westDome,lead:rgb(BALMORAL_COLOURS.lead),pane:rgb(BALMORAL_COLOURS.pane)})+balmoralStone36('step(vPaintStone.x,-0.5)*(1.0-step(1.5,vPaintStone.y))','paint',w36)+balmoralStone37('step(vPaintStone.x,-0.5)','paint',w37)+balmoralStone38('step(vPaintStone.x,-0.5)','paint',w38)+balmoralStone39('step(vPaintStone.x,-0.5)','paint',w38)+balmoralHotel41('step(vPaintStone.x,-0.5)*(1.0-step(1.5,vPaintStone.y))','paint',w41)+balmoralToneW42('step(vPaintStone.x,-0.5)*(1.0-step(1.5,vPaintStone.y))','paint',{P})+balmoralToneW43('step(vPaintStone.x,-0.5)*(1.0-step(1.5,vPaintStone.y))','paint',{below:BALMORAL_LEVELS.below,cornice:BALMORAL_LEVELS.cornice,bay:BALMORAL_LEVELS.bay})+balmoralToneW44('step(vPaintStone.x,-0.5)*(1.0-step(1.5,vPaintStone.y))','paint',{below:BALMORAL_LEVELS.below,cornice:BALMORAL_LEVELS.cornice,bay:BALMORAL_LEVELS.bay})+northBridgeW36({...NORTH_PARAPET,coping:0xeee8d6,band:NORTH_IRONWORK.band},nbAxis)+northPierW39(northPierBoxes(north.frame,northDeck),nbAxis,nbWest)+northRibW39()+northParapetW39(NORTH_PARAPET,nbAxis)+northPierW41(northPierBoxes(north.frame,northDeck),nbAxis,nbWest)+northRibW41()+northSoffitW41(northSpanBoxes(north.frame,northDeck),nbAxis,nbWest)+northPierW42(northPierBoxes(north.frame,northDeck),nbAxis,nbWest)+northRibW42()+northRibW43()+northPierFaceW48(northPierBoxes(north.frame,northDeck),nbAxis,nbWest)+balmoralPaintSootW49('step(vPaintStone.x,-0.5)*(1.0-step(1.5,vPaintStone.y))',P,BALMORAL_LEVELS.cornice)+balmoralTowerSootW49('step(vPaintStone.x,-0.5)*step(1.5,vPaintStone.y)',P,BALMORAL_LEVELS.cornice,BALMORAL_LEVELS.tower.shaft)+balmorToneW52('step(vPaintStone.x,-0.5)*(1.0-step(1.5,vPaintStone.y))',P,BALMORAL_LEVELS.cornice,'balmoral-paint-tone-52')+eastFrontW53('step(vPaintStone.x,-0.5)*(1.0-step(1.5,vPaintStone.y))',P,BALMORAL_LEVELS.cornice,'balmoral-paint-eastfront-53')));// wave 48: the piers' checker replaced by channelled, sooted rustication (waverley-pierface-w48.ts, day only)// wave 43: the rib web's light-to-shadow fall (waverley-nbridge-w43.ts, day only)// wave 42: the piers rusticated, the rib faces modelled (waverley-nbridge-w42.ts, day only)// wave 41: the piers' courses unstriped and stone by stone, the ribs turned under, the girders graded from below (waverley-nbpiers-w41.ts, day only)// wave 39: North Bridge's piers rock-faced under moulded caps, its rib webs riveted, its near parapet's panels parted (waverley-bridges-w39.ts, day only)// wave 36: the Mound's return one stone with its front, the North Bridge turret coursed, glazed, dark-capped; North Bridge's festoons, worn near parapet, resolved far parapet (day only)// wave 34: one tan in every view, the bow roofs coursed stone, sky in the panes// wave 32: the street shade a greyer pink, the Mound evened, the bow cones modelled// wave 27: the street fronts grey-brown, the stone mottled// wave 26: the street fronts warmer in shade, the Mound faces' attic sooted with height// wave 25: the lead pale, the Mound faces' attic stone lifted// wave 20: by day only (wave 21: the stone's tone by face, waverley-frontage-tone.ts)
  if(rear)shader.fragmentShader=shader.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>\n if(vRearColumn>1.5)discard;// wave 10: North Bridge's arcade backs, not drawn after dark (NORTH_ARCADE_BACK_FLAG)\n diffuseColor.rgb*=mix(1.0,${WAVERLEY_REAR_COLUMN_NIGHT.dark.toFixed(3)},vRearColumn*uRearColumnNight);`);
  shader.fragmentShader=shader.fragmentShader
   .replace('#include <lights_fragment_end>',`#include <lights_fragment_end>
#if NUM_DIR_LIGHTS > 0
 if(vBridgeSun>0.0){vec3 keyColour=directionalLights[0].color;float warm=clamp(4.0*(keyColour.r-keyColour.b)/max(keyColour.r,1e-3),0.0,1.0);
  vec3 upView=normalize((viewMatrix*vec4(0.0,1.0,0.0,0.0)).xyz);
  reflectedLight.directDiffuse+=vBridgeSun*warm*max(dot(upView,directionalLights[0].direction),0.0)*keyColour*BRDF_Lambert(diffuseColor.rgb);}
#endif`+(rear?'':`
// wave 24 (waverley-frontage-bridges.ts WAVERLEY_PARAPET_INNER): by day the parapet's deck-side faces, marked negative so the night's
// outward (step 0.25) and deck-side (under 0.001) pools read them as before, take that share of the warm sun too
#if NUM_DIR_LIGHTS > 0
 if(vBridgeSun<0.0){vec3 keyColour=directionalLights[0].color;float warm=clamp(4.0*(keyColour.r-keyColour.b)/max(keyColour.r,1e-3),0.0,1.0);
  vec3 upView=normalize((viewMatrix*vec4(0.0,1.0,0.0,0.0)).xyz);
  reflectedLight.directDiffuse-=vBridgeSun*warm*max(dot(upView,directionalLights[0].direction),0.0)*keyColour*BRDF_Lambert(diffuseColor.rgb);}
#endif`));
 };
 paintMat.customProgramCacheKey=()=>'waverley-frontage-bridge-sun'+(rearNight()?'+rear-column-night':'');
 const tex=(t:THREE.CanvasTexture|null)=>{if(t)ownedTextures.push(t);return t;};
 const groundMap42=tex(balmoralGroundTextureW42(BALMORAL_LEVELS.bay)),upperMap42=tex(balmoralUpperTextureW42(BALMORAL_LEVELS.bay)),groundDay42=tex(balmoralGroundTextureW42(BALMORAL_LEVELS.bay,true)),upperDay42=tex(balmoralUpperTextureW42(BALMORAL_LEVELS.bay,true)),facadeMap=tex(balmoralFacadeTexture()),towerMap=tex(balmoralTowerTexture(2*half[0]));
 const facadeMat=own(new THREE.MeshLambertMaterial({map:facadeMap,color:facadeMap?0xffffff:BALMORAL_COLOURS.stone}));
 // wave 8 fix (F6): the soot varied per bay, in the day program too (waverley-frontage-balmoral.ts balmoralWeathering)
 // wave 19: after dark (the night module's threshold, as rearNight) the program keeps wave 18's text exactly, without the day-only
 // wave-19 terms, so the night's per-bay hashes compile as on main (balmoralWeathering's w19 flag)
 facadeMat.onBeforeCompile=shader=>{shader.uniforms.uBalGround42={value:groundMap42};shader.uniforms.uBalUpper42={value:upperMap42};shader.uniforms.uBalGround42Day={value:groundDay42};shader.uniforms.uBalUpper42Day={value:upperDay42};const d42=rearNight()?'':'Day';shader.fragmentShader=shader.fragmentShader.replace('#include <common>',`#include <common>\nuniform sampler2D uBalGround42${d42};\nuniform sampler2D uBalUpper42${d42};`).replace('#include <map_fragment>','#include <map_fragment>'+balmoralGroundW42(BALMORAL_LEVELS,w37.shops,'uBalGround42'+d42)+balmoralUpperW42(BALMORAL_LEVELS,hotel.attic[0]!,'uBalUpper42'+d42)+balmoralWeathering(!rearNight())+(rearNight()?'':balmoralTone21('1.0',P,'0.0')+reliefOffW42(balmoralFacade22(BALMORAL_LEVELS.below,BALMORAL_LEVELS.cornice))+reliefOffW42(balmoralFacade24(BALMORAL_LEVELS.below,BALMORAL_LEVELS.cornice))+balmoralFacade25(BALMORAL_LEVELS.below,BALMORAL_LEVELS.cornice,BALMORAL_LEVELS.bay)+balmoralWarm26('1.0')+balmoralStone27('1.0',P)+balmoralStone28('1.0',P,{cornice:BALMORAL_LEVELS.cornice,bay:BALMORAL_LEVELS.bay})+balmoralStone29('1.0',P,stoneLuma,{cornice:BALMORAL_LEVELS.cornice,bay:BALMORAL_LEVELS.bay,group:BALMORAL_W28.bays.group})+balmoralStone30('1.0',P,true,rgb(BALMORAL_COLOURS.frieze),hotel.splays)+balmoralStone31('1.0',P,true,w31dress)+balmoralStone32('1.0',P,'facade')+ownedByW42(balmoralStone34('1.0',P,'facade',{tile:{...BALMORAL_LEVELS,eastFrom:[...body].sort((a,b)=>a[1]-b[1])[0]![0]-.1}}))+balmoralStone36('1.0','facade',w36)+balmoralStone37('1.0','facade',w37)+balmoralStone38('1.0','facade',w38)+balmoralStone39('1.0','facade',w38)+balmoralHotel41('1.0','facade',w41)+balmoralToneW42('1.0','facade',{P})+balmoralToneW43('1.0','facade',{below:BALMORAL_LEVELS.below,cornice:BALMORAL_LEVELS.cornice,bay:BALMORAL_LEVELS.bay,south:w41.south})+balmoralToneW44('1.0','facade',{below:BALMORAL_LEVELS.below,cornice:BALMORAL_LEVELS.cornice,bay:BALMORAL_LEVELS.bay,south:w41.south})+balmoralPedimentW45('1.0',{below:BALMORAL_LEVELS.below,cornice:BALMORAL_LEVELS.cornice,bay:BALMORAL_LEVELS.bay,band:BALMORAL_W44_TONE.bands})+balmoralSurroundW46('1.0',{below:BALMORAL_LEVELS.below,cornice:BALMORAL_LEVELS.cornice,bay:BALMORAL_LEVELS.bay,sites:hotel.reliefW46})+balmoralWeatherW48('1.0',{below:BALMORAL_LEVELS.below,cornice:BALMORAL_LEVELS.cornice,bay:BALMORAL_LEVELS.bay})+balmoralSootW49('1.0',{below:BALMORAL_LEVELS.below,cornice:BALMORAL_LEVELS.cornice,bay:BALMORAL_LEVELS.bay})+balmoralCourseW50('1.0',{below:BALMORAL_LEVELS.below,cornice:BALMORAL_LEVELS.cornice,bay:BALMORAL_LEVELS.bay})+balmoralSunW51('1.0',{below:BALMORAL_LEVELS.below,cornice:BALMORAL_LEVELS.cornice,bay:BALMORAL_LEVELS.bay})+balmorToneW52('1.0',P,BALMORAL_LEVELS.cornice,'balmoral-tone-52',BALMORAL_LEVELS.bay)+eastFrontW53('1.0',P,BALMORAL_LEVELS.cornice,'balmoral-eastfront-53',BALMORAL_LEVELS.bay)+eastFront2W54('1.0',STONE_LUMA,P,BALMORAL_LEVELS.cornice,BALMORAL_LEVELS.bay)));};// wave 42: the ground floor varied, the street fronts red-brown, the Mound mottled (waverley-balmoral-w42.ts)// wave 38: the street fronts the Mound's hue and saturation, the clock stage no paler than the body// wave 37: the street fronts one sandstone with the Mound's, shopfronts at the North Bridge corner// wave 36: the Mound's return one stone with its front// wave 34: sky in the street fronts' glass behind pale sashes// wave 32: the street shade a greyer pink in coursed blocks, soot under the courses, the Mound evened// wave 30: shadow bands under the frieze, balcony and sills, long soot streaks, bays parted, the Mound's splays modelled// wave 29: the Mound's pale dressings toned down, shadow bands under the cornice, balcony and sills, set-back strips// wave 28: soot streaks, bays set back, cornice and course shadows// wave 27: the street fronts grey-brown, the stone mottled// wave 26: the street fronts warmer in shade// wave 25: the Mound faces' graded soot, the street fronts' window reveals// wave 24: the street fronts' cast shadows (balmoralFacade24)// wave 21: by day only (wave 22: the graded stains and contact shadows, balmoralFacade22)
 facadeMat.customProgramCacheKey=()=>'waverley-balmoral-weathering'+(rearNight()?'+w18':'');
 const towerMat=own(new THREE.MeshLambertMaterial({map:towerMap,color:towerMap?0xffffff:BALMORAL_COLOURS.stone}));
 // wave 15 pass 2 (the p1 LAND score: the tower's shaft and clock stage lighter and greyer than the body's tinted street fronts): the
 // street fronts' day tint on the tower's walls too (balmoralStreetTint; by day only, so its night stone is unchanged)
 towerMat.onBeforeCompile=shader=>{shader.fragmentShader=shader.fragmentShader.replace('#include <map_fragment>','#include <map_fragment>'+balmoralStreetTint()+balmoralPaintSoot('1.0',P,'1.0')+(rearNight()?'':balmoralTone21('1.0',P,'1.0')+balmoralWarm26('1.0')+balmoralStone27('1.0',P)+balmoralStone31('1.0',P,'tower',w31dress)+balmoralStone32('1.0',P,'tower')+balmoralStone34('1.0',P,'tower')+balmoralStone37('1.0','tower',w37)+balmoralStone38('1.0','tower',w38)+balmoralStone39('1.0','tower',w38)+balmoralToneW42('1.0','tower',{P})+balmoralToneW43('1.0','tower',{below:BALMORAL_LEVELS.below,cornice:BALMORAL_LEVELS.cornice,bay:BALMORAL_LEVELS.bay})+balmoralToneW44('1.0','tower',{below:BALMORAL_LEVELS.below,cornice:BALMORAL_LEVELS.cornice,bay:BALMORAL_LEVELS.bay})+balmoralTowerSootW49('1.0',P,BALMORAL_LEVELS.cornice,BALMORAL_LEVELS.tower.shaft)+balmoralShaftW50('1.0',P)));};// wave 37: as the body's stone// wave 34: as the body's stone// wave 32: the street shade a greyer pink, the Mound evened// wave 31: the shaft takes the body's red-brown// wave 27: as the body's stone// wave 26 pass 2: the street fronts' warm on the tower too// wave 18 p3: the shaft takes the paint's soot too (wave 19: banded under its ledges)
 towerMat.customProgramCacheKey=()=>'waverley-balmoral-tower-street'+(rearNight()?'':'+w21');// wave 21: the day program takes the stone's tone by face (balmoralTone21); the night's is main's
 const dialMat=own((material('concrete') as THREE.MeshLambertMaterial).clone());dialMat.color.setHex(0xeee8d1);
 // wave 9 (F2 dial): drawn over the wall it stands 0.06 m proud of (depth precision at the Mound's range), and a pale floor in shade, the dial's own colour times BALMORAL_DIAL_SKY (waverley-frontage-balmoral.ts)
 dialMat.emissive.copy(dialMat.color).multiplyScalar(BALMORAL_DIAL_SKY);
 dialMat.polygonOffset=true;dialMat.polygonOffsetFactor=BALMORAL_DIAL_OFFSET;dialMat.polygonOffsetUnits=BALMORAL_DIAL_OFFSET;
 // wave 34 (F2): by day the numeral ring and rim (waverley-frontage-tone.ts BALMORAL_DIAL_34); the night's program keeps main's bytes
 dialMat.userData.dialNight=true;// wave 35: the ring after dark too (BALMORAL_DIAL_35); waverley-night.ts recompiles it at dusk
 dialMat.onBeforeCompile=shader=>{shader.fragmentShader=shader.fragmentShader.replace('#include <color_fragment>','#include <color_fragment>'+balmoralDial34(dials,data.balmoral.clockDiameter/2,rearNight()));};
 dialMat.customProgramCacheKey=()=>'waverley-balmoral-dial'+(rearNight()?'+w35-night':'+w34');
 add(decks,deckMat,'waverley-bridge-decks');
 const structure=add(paint,paintMat,'waverley-frontage-structure');
 // A deck height marks receivers in the North Bridge substructure batch.
 // The parapet and later additions to the shared mesh carry zero.
 const northBridgeDeck=new Float32Array(paint.count);
 for(let i=0;i<north.archEnd;i++)northBridgeDeck[i]=northDeck([paint.positions[3*i]!,paint.positions[3*i+2]!]);
 // Wave 30 (F3 night, frontage baseline 4a847bfc s2: the near North Bridge parapet saturated blue with black panels in
 // wv-roof-from-north-bridge): the parapet marked by its deck height negated, for the night's north-bridge-parapet-night block
 for(let i=north.archEnd;i<northParapetEnd;i++)northBridgeDeck[i]=-northDeck([paint.positions[3*i]!,paint.positions[3*i+2]!]);
 structure?.setAttribute('northBridgeDeck',new THREE.BufferAttribute(northBridgeDeck,1));
 structure?.setAttribute('bridgeSun',new THREE.BufferAttribute(bridgeSunAttribute(paint),1));
 structure?.setAttribute('rearColumn',new THREE.BufferAttribute(rearColumnAttribute(paint),1));
 // wave 15: paintStone, the bridges' coursing and the hotel's warm stone (its colours redder than blue: not slate, lead or glass) at -1
 // pass 2 (the p1 LAND score: the tower lighter and greyer than the tinted body from the east end; R-wv2-a): the tower's stone in the
 // paint too, its turret shafts and stage work up to the turrets' tops (P+turret), not the crown over them nor the lead caps
 {const a=paintStoneAttribute(paint);paintStoneW36(paint,a);paintStoneW39(paint,a);paintStoneNorthW39(paint,a);const warm=(i:number)=>paint.colors[3*i]!>1.2*paint.colors[3*i+2]!+.005;
  for(let i=hotelFrom;i<hotelTo;i++)if(warm(i))a[2*i]=-1;
  // wave 23 (F2): and the clock bays' Dutch-gabled heads and the crown's balustraded platform, which now rise over the turrets' tops to
  // the heads' finials, so each head is marked whole, not split at P+turret
  for(let i=towerFrom;i<towerTo;i++)if(warm(i)&&paint.positions[3*i+1]!<=P+Math.max(BALMORAL_LEVELS.tower.turret,BALMORAL_LEVELS.tower.gable+.6,BALMORAL_LEVELS.tower.lantern[1]+.1)+.01)a[2*i]=-1;// wave 24: and up to the platform's rail, now over the lowered heads' finials
  // wave 16 (the w16 material p1 LAND score): the hotel's stacks near the tower marked 1 in the second component (unused on the hotel's
  // stone), for the night's tower-foot flood (waverley-night.ts balmoral-tower-foot). Pass 3 (the p2 HOLD score: one stack lit on its
  // front face and navy on its side, a seam at x 803 of wv-balmoral-east-end): the test is made once per stack, not per fragment: stack
  // ranges whose boxes touch are one stack, and a stack is marked whole when any of it comes within TOWER_STACK_REACH of the tower's box
  // wave 17: the stacks near the tower and the west group by it marked (markStacks)
  hotel.towerStacks=markStacks(a,paint.positions,hotel.stacks,tower.positions);
  // wave 17 (the w16 material p3 HOLD score: the dormer hood under the x 728-761 stack of wv-balmoral-east-end lit on one slope, a seam at
  // x 753, by the 3 m reach round the tower read per fragment): the tower's own stonework marked 2, so the night's 3 m reach is decided per
  // object too: the tower's stone and the marked stacks take it, never a dormer, hood, gable or roof of the body
  for(let i=towerFrom;i<towerTo;i++)a[2*i+1]=2;
  // wave 37 (waverley-frontage-w37.ts BALMORAL_NIGHT_37): the hotel's attic panes numbered by window, for the night's lit rooms
  markAtticPanes(a,paint.positions,paint.colors,hotelFrom,hotelTo,rgb(BALMORAL_COLOURS.pane),P+BALMORAL_LEVELS.cornice+.3);
  structure?.setAttribute('paintStone',new THREE.BufferAttribute(a,2));}
 add(facade,facadeMat,'waverley-balmoral-facade');add(tower,towerMat,'waverley-balmoral-tower');
 // the steps' canopy and balustrade glass: clear, a little green, never writing depth so what is behind shows (ASSUMED tone)
 const glassMat=own(new THREE.MeshLambertMaterial({color:0xcfe0dc,transparent:true,opacity:.32,depthWrite:false,side:THREE.DoubleSide}));
 add(glass,glassMat,'waverley-steps-canopy');
 add(spire,paintMat,'waverley-balmoral-spire-and-hands')
  ?.setAttribute('northBridgeDeck',new THREE.BufferAttribute(new Float32Array(spire.count),1));
 (group.getObjectByName('waverley-balmoral-spire-and-hands') as THREE.Mesh|undefined)?.geometry.setAttribute('bridgeSun',new THREE.BufferAttribute(new Float32Array(spire.count),1));
 (group.getObjectByName('waverley-balmoral-spire-and-hands') as THREE.Mesh|undefined)?.geometry.setAttribute('rearColumn',new THREE.BufferAttribute(new Float32Array(spire.count),1));
 (group.getObjectByName('waverley-balmoral-spire-and-hands') as THREE.Mesh|undefined)?.geometry.setAttribute('paintStone',new THREE.BufferAttribute(new Float32Array(2*spire.count),2));
 add(dial,dialMat,'waverley-balmoral-clock-dials');
 // wave 6 (F4): the shade under Waverley Bridge, seen from the west (waverley-frontage-bridges.ts waverleyBridgeShade): a dark veil that
 // never writes depth, so what stands under the deck shows through it, darkened
 // wave 7: its colour black by day; after dark waverley-night.ts tints it warm, graded by the per-vertex `color` (1 at the foot, 0 at the girders)
 const shadeMat=own(new THREE.MeshBasicMaterial({color:0x000000,transparent:true,opacity:WAVERLEY_BRIDGE_SHADE.opacity,depthWrite:false,vertexColors:true}));
 // its ends feathered by a per-vertex alpha (WAVERLEY_BRIDGE_SHADE.feather)
 shadeMat.onBeforeCompile=shader=>{
  shader.vertexShader=shader.vertexShader.replace('#include <common>','#include <common>\nattribute float shadeAlpha;\nvarying float vShadeAlpha;').replace('#include <begin_vertex>','#include <begin_vertex>\nvShadeAlpha=shadeAlpha;');
  shader.fragmentShader=shader.fragmentShader.replace('#include <common>','#include <common>\nvarying float vShadeAlpha;').replace('#include <alphamap_fragment>','#include <alphamap_fragment>\ndiffuseColor.a*=vShadeAlpha;\n'+waverleyVoidGlsl()+voidGlslW44());// wave 44: black under the deck by day (waverley-bridges-w44.ts); wave 28: the void dark under the girders (waverley-bridges-w28.ts)
 };
 shadeMat.customProgramCacheKey=()=>'waverley-bridge-shade';
 {const g=add(shade,shadeMat,'waverley-bridge-shade');g?.setAttribute('shadeAlpha',new THREE.BufferAttribute(bridgeShade.alpha,1));
  g?.setAttribute('color',new THREE.BufferAttribute(Float32Array.from({length:3*bridgeShade.glow.length},(_,i)=>bridgeShade.glow[Math.floor(i/3)]!),3));}
 group.add(garden.mesh);ownedGeometries.push(garden.mesh.geometry);ownedMaterials.push(garden.mesh.material as THREE.Material);stats.drawCalls++;stats.triangles+=garden.triangles;
 // the mall's wall down the steps, on its own material: the night lights it in pools from the canopy lamps (waverley-night.ts)
 {const m=own(new THREE.MeshLambertMaterial({vertexColors:true}));stepsSkinRelief(m,STEPS_COLOURS.skin,steps.lining.top,rearNight);// wave 29: the skin's blocks in relief by day (waverley-bridges-w29.ts)
 {const cs=strutCastersW47(steps.struts,steps.frame.at(.5*(steps.treads[0].s0+steps.treads[0].s1),.5)),e=cs.flatMap(c=>[c[0],c[1]]);stepsStrutShadeW47(m,cs,rearNight,{x:e.reduce((a,p)=>a+p[0],0)/(e.length||1),z:e.reduce((a,p)=>a+p[2],0)/(e.length||1),y:steps.treads[0].y},[STEPS_COLOURS.tree,ROOF_STEEL_W45],strutFootW47(steps.struts));}// wave 47: the struts' sun shadow (waverley-stepsdoor-w47.ts)
 add(stepsWall,m,'waverley-steps-wall')?.setAttribute('stepsPool',new THREE.BufferAttribute(steps.pool,2))
  .setAttribute('mallWindow',new THREE.BufferAttribute(markMallWindowsW40(stepsWall,mall.litRanges),2));}// wave 40: the mall's lit rooms behind glazing bars at night (waverley-wbridge-w40.ts)
 group.userData.frontage={shops:w37.shops,northBridge:north,southFacades,waverleyBridge:{...waverley,shade:bridgeShade,deck:wbDeck,garden:garden.trees},mall,steps,hotel,turrets:[[-1,-1],[1,-1],[1,1],[-1,1]].map(([s,t])=>[0,2].map(k=>(k?centre[1]:centre[0])+along[k]!*s!*(half[0]-.3)+back[k]!*t!*(half[1]-.3))),hotelPaint:[hotelFrom,hotelTo],P};
 let disposed=false;return {group,stats,omitBuildingIds:[...WAVERLEY_FRONTAGE_OMIT_IDS],dispose(){if(disposed)return;disposed=true;group.removeFromParent();for(const g of ownedGeometries)g.dispose();for(const m of ownedMaterials)m.dispose();for(const t of ownedTextures)t.dispose();group.clear();}};
}
