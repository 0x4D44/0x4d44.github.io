// W1 station, S6: the high-level footbridges and the two carriage ramps down from Waverley Bridge.
//
// SOURCES. Plan: OSM (ODbL), the ways named on each path below, projected to the Waverley frame (core/geo.ts project, origin
// waverley-data.ts) and rounded to 0.1 m; fetched from the public OSM API 2026-11-28. HES LB30270 (portal.historicenvironment.scot/
// designation/LB30270): high-level footbridges of lattice girder truss construction on cast-iron Roman Doric columns; two mirror-image
// carriageway ramps either side of the parcels office, in two sections with covered ends in the station, ashlar retaining walls, stepped
// balustrade, lamp standards. Forms read off R-wv1-d (footbridge between platforms 11 and 10: open X-braced lattice sides with verticals,
// no roof of its own under the train shed) and R-wv1-b (the same lattice in dark grey under the roof). Each figure is labelled SOURCED,
// MEASURED (from those photos or from OSM) or ASSUMED.
//
// COUNT AND SPANS (owner ruling 2026-12-02 20:11: inferred from the reference photos together with OSM, each figure ASSUMED with the photo
// it was read from; WAVERLEY_FOOTBRIDGE_COUNT below holds the table, the test 'S6 wave 23' holds it). Plan lines and lengths from OSM
// geometry; the form from HES LB30270. Two high-level footbridges and two carriage ramps:
// - the main bridge, way 233937572 (~170 m, covered, level 1, Waverley Steps to the Market Street side) with its lift spurs (ways
//   380552926-380552930, 38873217): ASSUMED from R-wv1-d (its lattice span over platforms 11 and 10, geotag 55.95176, -3.18901) and R-wv1-b
//   (the same lattice crossing the tracks at the west end beyond platform 19, geotag 55.95219, -3.19110), both on this way's line;
// - its enclosed span, way 226874677 (~32.0 x 9.8 m, bearing ~75 deg, over platforms 8w/9w): ASSUMED from OSM alone (no photo shows it);
// - the east bridge, ways 323457477 (33 m, open) + 226878991 (19 m, covered): ASSUMED from OSM alone (no photo shows it; no frozen view
//   sees it);
// - the ramps (HES: mirror-image, either side of the parcels office): north, ways 7836760 (~100 m on bridge) + 69971483 (~41 m covered);
//   south, ways 69971477 (~99 m) + 683506966 (~44 m): ASSUMED from R-wv2-b (both ramps falling from Waverley Bridge, the Mound view) and
//   R-wv1-b3 (the carved stone parapet of, probably, a ramp's covered end at the cab road; the spot is not stated).
// No photo contradicts an OSM line: none shows a third high-level bridge, and the ones they show stand where OSM maps them.
//
// LEVELS. Rails are at y = 0 (WAVERLEY_LEVELS). The footbridges' soffit is 4.8 m above rail (MEASURED, R-wv1-d), so a train (1.7 m either
// side of a centre line, up to 4.8 m) passes under; the lattice is held to 6.4 m so it clears the roof's gutter girders (their undersides
// 6.45 m, waverley-station-structure.ts). The ramps fall from the deck Waverley Bridge is drawn with (waverley-frontage.ts: the unwarped
// DTM at the bridge's ends, linear between) to the station floor: about 5-6.5 m here, short of the ~7-8 m the sources file ASSUMES, because
// they must meet the drawn bridge.
import * as THREE from 'three';
import type {Pt} from '../../core/geo.ts';
import type {Terrain} from '../../core/terrain.ts';
import type {WaverleyScene as WaverleyData} from '../../core/waverley-data.ts';
import {Batch,material,rgb,windowNight} from './materials.ts';
import type {Rgb,V3} from './materials.ts';
import {WAVERLEY_LEVELS,cleanRing} from './waverley-mesh.ts';
import {obox,revolve,unit,crossV} from './waverley-frontage-mesh.ts';
import {paintMaterial,waverleyRailPieces} from './waverley-station-structure.ts';
import {waverleyBridgeDeckRule} from './waverley-frontage-bridges.ts';
import type {WaverleyColumn} from './waverley-station-structure.ts';
import frontage from './data/waverley-frontage.json' with {type:'json'};
import {waverleyW47Cap,waverleyW47Hanger,waverleyW47Spandrels} from './waverley-footbridge-w47.ts';
import {waverleyW50Near} from './waverley-gussets-w50.ts';
import {waverleyW44Cross,waverleyW44Gusset,waverleyW44Lift,waverleyW44LiftFace,waverleyW44PlateGlsl,WAVERLEY_W44_GUSSETS,WAVERLEY_W44_PLATE_U} from './waverley-footbridge-w44.ts';

export const WAVERLEY_FOOTBRIDGE={
 /** Deck soffit above rail (MEASURED from R-wv1-d against a DMU's ASSUMED 3.8 m rail-to-roof) and deck thickness (ASSUMED). */
 soffit:4.8,deck:.3,
 /** Lattice side girders: 1.6 m deep (MEASURED ~1.7 m from R-wv1-d, held to 1.6 so the top, 6.4 m, clears the roof's 6.45 m gutter girders);
  *  X-braced panels 2.6 m long with a vertical at each panel point (MEASURED, R-wv1-d / R-wv1-b); chords 0.22 m, lattice flats 0.09 m (ASSUMED).
  *  Wave 7 (station baseline 8965d8d0, S6 item 3: "the deeper X-panel proportion [of wv1-d] only partly there"): panels 2.0 m, re-MEASURED
  *  from R-wv1-d, where a panel is about 1.2 times as long as the girder is deep (~120 x 100 px between verticals and chords); the depth
  *  stays held at 1.6 m under the gutter girders, so the panel shortens instead. 
  *  Wave 7 pass 2 (fit-out p1 score, S6 item 3: "deepen the X-panel proportion so the lattice is taller than the fascia band"): 1.7 m,
  *  the X nearly square (ASSUMED within R-wv1-d's reading; the depth cannot grow under the gutter girders). */
 girder:1.6,panel:1.7,chord:.22,member:.09,
 /** Wave 6: cross girders under the deck at each panel point, 0.25 m wide, their soffits at `soffit`; the deck plate between them `recess`
  *  higher (ASSUMED: a riveted plate-and-cross-girder deck, as R-wv1-d's framed underside). */
 crossGirder:.25,recess:.18,
 /** Deck widths: the main bridge 4 m, spurs 2.4 m, the east bridge 3 m (ASSUMED; OSM maps lines, and its lift nodes stand ~3.5 m off the main line). */
 main:4,spur:2.4,east:3,
 /** Columns: a pair under the girders every 9 m where both feet clear every track by `trackClear` (ASSUMED spacing). Roman Doric (HES): base
  *  0.5 m square x 0.3 m, shaft 0.17 m radius tapering to 0.14, echinus to 0.24, abacus 0.56 m square x 0.12 m (ASSUMED proportions). */
 columnEvery:9,trackClear:2.3,
 /** Lift shafts and stair towers at the OSM lift and entrance nodes: 2.4 m square (ASSUMED), up to the lattice top. */
 shaftHalf:1.2,
 /** The enclosed span (OSM way 226874677, building=yes, covered): walls to 7.8 m with a glazed band 5.8-7.2 m (ASSUMED). It stands outside the
  *  roof's outline, so its top is not held under the gutter girders; the roof's clad gable starts at 7.9 m. */
 enclosureTop:7.4,bandBottom:5.8,bandTop:7.2,
 /** The enclosed span's glazing: mullions every 1.3 m, a slim roof plate 0.1 m thick overhanging 0.25 m (ASSUMED: a glazed box over the
  *  lattice, as Waverley's enclosed bridges; 2.3 m clear inside). Stair risers 0.17 m, handrails 1.0 m above the pitch line (ASSUMED). */
 mullion:1.3,eaves:.25,riser:.17,handrail:1,
 /** A train's half-width and the top of its envelope above rail (as waverley-station.test.ts). ASSUMED. */
 envelopeHalf:1.7,envelopeTop:4.8,
 /** Wave 3 (R-wv1-d): the parapet behind the X lattice is an ornate cast-iron balustrade, 1.05 m high from the deck, in 1.3 m bays
  *  (MEASURED from R-wv1-d against the ~1.6 m girder; bay ASSUMED); a cut-out texture, two triangles a run. Wave 4: set 0.45 m inboard of
  *  the girder line (0.12 before), so the deck lamps stand between it and the lattice, in front of the railing as R-wv1-d shows them. ASSUMED. */
 balustrade:1.05,bay:1.3,inset:.45,
 /** Globe lamps on the deck along the main bridge's parapets, every 6.5 m (two and a half X panels, MEASURED from R-wv1-d's three lit globes):
  *  a 0.16 m globe on a bracket off the girder's inner face, `lampInset` in from the girder line, its top held under the roof's gutter
  *  girders. Wave 4: on both sides at every station (staggered before, which left the side a platform sees one lamp in 13 m).
  *  Wave 7 (station baseline 8965d8d0, S6 item 3: wv1-d's deck lamps "only partly there"): the globe 0.32 -> 0.34 m across (the platform
  *  pendants' size, WAVERLEY_GLOBE.ball; R-wv1-d's globes read about a fifth of the girder's depth) and rounded through two rings (one ring at the equator read as a diamond once the whole globe showed, wave-7 capture fo7d),
  *  `lampInset` 0.28 so it hangs clear of the chord and the balustrade; one every three 2 m panels (6 m), each at the same place in its
  *  panel. ASSUMED, R-wv1-d. 
  *  Wave 7 pass 2 (fit-out p1 score, S6 item 3: "hang lamps on the footbridge as in wv1-d"): each globe on a bracket `lampOut` outside the
  *  girder line, in front of the lattice as R-wv1-d's hang, so a platform eye sees the whole globe and not half of one behind the chord;
  *  one every three 1.7 m panels. ASSUMED, R-wv1-d. Pass 3 (fit-out p2 score: the globes read as faceted hexagons, day and night):
  *  ten sides round (six before).
  *  Wave 11 (station baseline 50760dd3, S4 item 4: still "faceted hex boxes" in wv-footbridge-p11 at (410,175) and (850,180), where R-wv1-d
  *  shows round lamps): a sphere through `globeRings` latitudes, `lampSides` 10 -> 12 round, its normals the sphere's own (smooth, not one
  *  a facet), and a little day light of its own (WAVERLEY_LANTERN_DAY) so its underside, seen from the platform, is pale glass, not brown. ASSUMED. */
 deckLampEvery:5.1,globe:.17,lampOut:.3,lampSides:12,globeRings:[-90,-50,-15,20,55,90] as readonly number[],
 /** Wave 6 (station baseline f3cf4cb2, S6 item 3: no lamps visible on the deck from wv-footbridge-p11): each globe's top `lampDrop` under the
  *  top chord (0.1 m under the girder's top before, where the chord hid it from the platform), so it shows in the lattice's panels against
  *  the dark balustrade, as R-wv1-d's globes do. ASSUMED.
  *  Wave 7: tried 0.35 m so wv-footbridge-p11 saw each whole globe under the chord; reverted, since R-wv1-d hangs the globes level with
  *  the balustrade's top (the wave-3 test holds them there) and the chord hiding their tops is that camera's lower eye. */
 lampDrop:.08,
} as const;
/** Wave 23 (owner ruling 2026-12-02 20:11, S6 gate 2 met by inference): the count and spans, each ASSUMED from OSM with the reference
 *  photo it was read from ('' where no photo shows it: OSM alone). Lengths in metres along the OSM ways (ASSUMED, OSM geometry). */
export const WAVERLEY_FOOTBRIDGE_COUNT:readonly {what:string;ways:readonly string[];span:number;photos:readonly string[]}[]=[
 {what:'main bridge',ways:['way/233937572'],span:170,photos:['R-wv1-d','R-wv1-b']},
 {what:'enclosed span',ways:['way/226874677'],span:32,photos:[]},
 {what:'east bridge',ways:['way/323457477','way/226878991'],span:52,photos:[]},
 {what:'north ramp',ways:['way/7836760','way/69971483'],span:141,photos:['R-wv2-b','R-wv1-b3']},
 {what:'south ramp',ways:['way/69971477','way/683506966'],span:143,photos:['R-wv2-b','R-wv1-b3']},
];
export const WAVERLEY_RAMP={
 /** Carriageway 7 m (ASSUMED in the sources file: not published), ashlar walls 0.6 m thick (ASSUMED), parapet 1.05 m above the deck (ASSUMED). */
 carriageway:7,wall:.6,parapet:1.05,
 /** The balustrade steps down every 4 m (HES "stepped balustrade"; the step length is ASSUMED). */
 step:4,
 /** The walls keep this far inside the roof's slot round each ramp (OSM relation/240040 leaves the ramps open to the sky). ASSUMED. */
 slotMargin:.3,
 /** Where a track runs under the ramp's head (north ramp, by Waverley Bridge), the ramp is carried as a deck on a 0.5 m plate fascia. ASSUMED. */
 fascia:.5,
 /** Lamp standards on the parapets every 20 m, alternate sides: post 3.4 m, lantern 0.45 m (HES "lamp standards"; spacing and sizes ASSUMED). */
 lampEvery:20,lampPost:3.4,lantern:.45,
 /** The sooted plinth course at a wall's foot, 1.4 m (ASSUMED, R-wv2-b's darker lower courses). */
 plinth:1.4,
 /** Balusters every 0.3 m, 0.15 x 0.18 m (ASSUMED). */
 baluster:.3,
 /** Wave 5: the covered ends' carriageway kerbed on both sides inside the station, 0.15 m upstand, 0.3 m wide, in the ramps' coping stone
  *  (HES: carriageway ramps "with covered ends in the station"; kerb ASSUMED, the usual UK road kerb). */
 kerb:.15,kerbWidth:.3,
} as const;
/** Ramp ashlar, weathered grey-buff Craigleith-type sandstone with soot (R-wv1-a3, R-wv2-b): the face, the plinth, string course, coping and
 *  piers. Vertex colours over the stone texture, whose own average is divided out. ASSUMED shades. */
export const ASHLAR={face:rgb(0x8a8375),soot:rgb(0x625c53),course:rgb(0x9f978a),coping:rgb(0xaea696),pier:rgb(0x948c7e)} as const;
/** Paint: mid grey lattice and columns (R-wv1-b's sunlit footbridge reads mid grey against the pale roof steel; R-wv1-d is a night shot), deck edge, the enclosure's pale cladding and dark glazing, lamp standards. ASSUMED shades. */
export const WAVERLEY_FOOTBRIDGE_PAINT={iron:0x7d8387,deck:0x9a968e,clad:0xd9d2bf,glazing:0x2c3236,glass:0x8fa6ae,infill:0x5f6569,roof:0x6b7277,shaft:0x5a5f60,lamp:0x1f2a24,lantern:0xffd9a0,
 /** Wave 3: the balustrade's dark iron; the lift cases' dark green frame and gilt heads (the roof columns' paint, WAVERLEY_PAINT pedestal and
  *  gilt, R-wv1-b) over pale blue-grey glass. ASSUMED shades. */
 balustrade:0x3b4145,caseGreen:0x24493a,gilt:0xc9a032,caseGlass:0x9fb4bb} as const;

interface DeckPath {id:string;path:Pt[];width:number;columns:boolean}
/** The bridge decks at y = soffit, all OSM. The main bridge (way 233937572, ~170 m, covered, level 1) runs from the lift at its north end
 *  along platform 20, over the northern tracks, west of the central block over the concourse and over platforms 11 and 10 to the enclosed
 *  span, where the deck stops (the span's own floor carries it on). Spurs: the lift spurs (ways 380552926-380552930, 38873217) cut short by the main deck's half-width, so no two deck tops overlap. */
export const WAVERLEY_FOOTBRIDGE_DECKS:readonly DeckPath[]=[
 {id:'way/233937572',width:WAVERLEY_FOOTBRIDGE.main,columns:true,path:[[22.1,-64.4],[23.1,-60.8],[35.5,-64.3],[57.8,-70.7],[58.1,-69.7],[78.9,3.0],[81.2,11.7],[87.3,33.2],[87.5,34.1],[90.0,42.7],[90.3,44.0],[92.8,52.7],[93.3,54.6]]},
 {id:'way/38873217',width:WAVERLEY_FOOTBRIDGE.spur,columns:true,path:[[35.5,-64.3],[40.4,-46.8],[38.3,-46.2]]},
 {id:'way/38873217',width:WAVERLEY_FOOTBRIDGE.spur,columns:false,path:[[35.5,-64.3],[34.3,-68.4]]},
 {id:'way/380552927',width:WAVERLEY_FOOTBRIDGE.spur,columns:false,path:[[87.3,33.2],[83.7,34.2]]},
 {id:'way/380552928',width:WAVERLEY_FOOTBRIDGE.spur,columns:false,path:[[58.1,-69.7],[61.1,-70.6]]},
 {id:'way/380552929',width:WAVERLEY_FOOTBRIDGE.spur,columns:false,path:[[81.2,11.7],[78.2,12.6]]},
 // The east bridge: the Calton Road back entrance (way 323457477, 33 m, open) and its covered span over platforms 1-2 (way 226878991, 19 m).
 {id:'way/323457477',width:WAVERLEY_FOOTBRIDGE.east,columns:true,path:[[213.5,-128.4],[211.9,-127.1],[196.4,-115.3],[196.9,-108.2],[197.2,-103.5]]},
 {id:'way/226878991',width:WAVERLEY_FOOTBRIDGE.east,columns:true,path:[[197.2,-103.5],[198.6,-86.9],[198.8,-84.5]]},
];
/** The stair from the main bridge down to the concourse (way 380552929's west leg): from the deck at its first point to the floor at its last. */
export const WAVERLEY_FOOTBRIDGE_STAIR={id:'way/380552929',path:[[78.2,12.6],[74.4,-0.8]] as Pt[]};
/** The enclosed span over platforms 8w and 9w (way 226874677, man_made=bridge, covered, ~32.0 x 9.8 m). */
export const WAVERLEY_ENCLOSED_SPAN={id:'way/226874677',ring:[[91.9,32.9],[100.7,63.3],[98.2,64.1],[94.1,65.4],[91.4,66.3],[82.9,35.4],[87.5,34.1]] as Pt[]};
/** Lift and stair nodes (OSM highway=elevator, and the two street entrances the east bridge reaches at its ends). The main bridge's north lift
 *  (node 4547677759, "access from roof garden level") is the mapped city block way/458824572 the city layer draws, so it gets no shaft here. */
export const WAVERLEY_FOOTBRIDGE_SHAFTS:readonly {id:string;at:Pt}[]=[
 {id:'node/3838742971',at:[61.1,-70.6]},{id:'node/3838742969',at:[38.3,-46.2]},
 {id:'node/3838742965',at:[83.2,11.2]},{id:'node/3838742964',at:[83.7,34.2]},{id:'node/3838742962',at:[86.9,44.9]},{id:'node/3838742959',at:[90.1,58.7]},
 {id:'node/3393567232',at:[198.8,-84.5]},{id:'node/3393574891',at:[197.2,-103.5]},{id:'node/3302494943',at:[213.5,-128.4]},
];
/** The ramps: the bridge section from Waverley Bridge to the station entrance node 836100630/836100633, then the covered end on the floor.
 *  North: ways 7836760 (bridge, ~100 m) + 69971483 (covered, ~41 m); south: 69971477 (~99 m) + 683506966 (~44 m). */
export const WAVERLEY_RAMPS:readonly {name:string;ways:string;slope:Pt[];covered:Pt[]}[]=[
 {name:'north',ways:'way/7836760+way/69971483',slope:[[-85.6,-0.6],[-78.0,-2.8],[-75.7,-3.5],[-58.8,-8.4],[10.3,-28.2]],covered:[[10.3,-28.2],[49.8,-40.1]]},
 {name:'south',ways:'way/69971477+way/683506966',slope:[[-73.9,43.0],[-66.4,40.9],[22.1,17.5]],covered:[[22.1,17.5],[59.8,7.2],[64.2,6.1]]},
];

const F=WAVERLEY_FOOTBRIDGE,R=WAVERLEY_RAMP,P=WAVERLEY_FOOTBRIDGE_PAINT,C=(h:number):Rgb=>rgb(h);
const inRing=(p:Pt,r:readonly Pt[]):boolean=>{let yes=false;for(let i=0,j=r.length-1;i<r.length;j=i++)if((r[i][1]>p[1])!==(r[j][1]>p[1])&&p[0]<(r[j][0]-r[i][0])*(p[1]-r[i][1])/(r[j][1]-r[i][1])+r[i][0])yes=!yes;return yes;};
const segDist=(p:Pt,a:Pt,b:Pt):number=>{const dx=b[0]-a[0],dz=b[1]-a[1],l=dx*dx+dz*dz,t=l?Math.max(0,Math.min(1,((p[0]-a[0])*dx+(p[1]-a[1])*dz)/l)):0;return Math.hypot(p[0]-a[0]-t*dx,p[1]-a[1]-t*dz);};
const ringDist=(p:Pt,r:readonly Pt[]):number=>Math.min(...r.map((a,i)=>segDist(p,a,r[(i+1)%r.length])));
const lerp=(a:Pt,b:Pt,t:number):Pt=>[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t];
const lengthOf=(p:readonly Pt[]):number=>p.slice(1).reduce((s,q,i)=>s+Math.hypot(q[0]-p[i][0],q[1]-p[i][1]),0);
/** The point `s` metres along a polyline, with its unit direction. */
function at(path:readonly Pt[],s:number):{p:Pt;d:Pt}{
 for(let i=1;i<path.length;i++){const a=path[i-1],b=path[i],l=Math.hypot(b[0]-a[0],b[1]-a[1]);if(s<=l||i===path.length-1){const t=l?Math.min(1,Math.max(0,s/l)):0;return {p:lerp(a,b,t),d:l?[(b[0]-a[0])/l,(b[1]-a[1])/l]:[1,0]};}s-=l;}
 return {p:path[0],d:[1,0]};
}
/** Left and right offsets of a polyline, mitred at the joints (the miter capped at 2x). */
function offsets(path:readonly Pt[],half:number):[Pt[],Pt[]]{
 const n=path.length,L:Pt[]=[],Rt:Pt[]=[];
 for(let i=0;i<n;i++){
  const a=path[Math.max(0,i-1)],b=path[i],c=path[Math.min(n-1,i+1)];
  const d0=unit([b[0]-a[0],0,b[1]-a[1]]),d1=unit([c[0]-b[0],0,c[1]-b[1]]),d=i===0?d1:i===n-1?d0:unit([d0[0]+d1[0],0,d0[2]+d1[2]]);
  const nl:Pt=[d[2],-d[0]],cos=i===0||i===n-1?1:Math.max(.5,d0[0]*d[0]+d0[2]*d[2]),k=half/cos;
  L.push([b[0]+nl[0]*k,b[1]+nl[1]*k]);Rt.push([b[0]-nl[0]*k,b[1]-nl[1]*k]);
 }
 return [L,Rt];
}
/** A polyline cut short by `head` metres at its start and `tail` at its end; undefined when nothing is left. */
function trim(path:readonly Pt[],head:number,tail:number):Pt[]|undefined{
 const L=lengthOf(path);if(L-head-tail<.3)return undefined;
 const out:Pt[]=[at(path,head).p];let s=0;
 for(let i=1;i<path.length-1;i++){s+=Math.hypot(path[i][0]-path[i-1][0],path[i][1]-path[i-1][1]);if(s>head&&s<L-tail)out.push(path[i]);}
 out.push(at(path,L-tail).p);return out;
}
/** A straight member between two points, `w` wide across `side` (a horizontal unit vector) and `h` deep in the remaining direction. */
function beam(b:Batch,p:V3,q:V3,side:V3,w:number,h:number,color:Rgb):void{
 const d:V3=[q[0]-p[0],q[1]-p[1],q[2]-p[2]],l=Math.hypot(...d);if(l<1e-4)return;
 const ax=unit(d),ay=unit(crossV(side,ax)),az=unit(crossV(ax,ay));
 obox(b,[(p[0]+q[0])/2,(p[1]+q[1])/2,(p[2]+q[2])/2],ax,ay,az,[l/2,h/2,w/2],color);
}
/** Wave 30, S6 (station baselines 4a847bfc, s1 gap 1: "the side truss and soffit are one flat dark grey ... d shows riveted members"): a
 *  lattice member as `beam` draws it (the same six faces, twelve triangles), each long face carrying UVs the ironwork's shader
 *  (footbridgeIronMaterial) reads: u the distance along the member in metres, v the face's width in whole centimetres plus the fraction
 *  across it (so v >= 2 marks a truss face; every other face of the ironwork keeps UV 0). The ends sit mid-face (no edge, no rivet).
 *  Wave 35: `ends` false leaves out end faces buried in a chord; `run` is u at the far end in place of the length (a chord's, so its cover plates
 *  fall on the panel points). */
function member(b:Batch,p:V3,q:V3,side:V3,w:number,h:number,color:Rgb,ends=true,run?:number):void{
 const d:V3=[q[0]-p[0],q[1]-p[1],q[2]-p[2]],l=Math.hypot(...d);if(l<1e-4)return;
 const ax=unit(d),ay=unit(crossV(side,ax)),az=unit(crossV(ax,ay));
 const pt=(s:number,n:V3,hn:number,e:V3,t:number):V3=>[p[0]+d[0]*s+n[0]*hn+e[0]*t,p[1]+d[1]*s+n[1]*hn+e[1]*t,p[2]+d[2]*s+n[2]*hn+e[2]*t];
 const neg=(v:V3):V3=>[-v[0],-v[1],-v[2]];
 for(const [n,hn,e,he] of [[ay,h/2,az,w/2],[neg(ay),h/2,az,w/2],[az,w/2,ay,h/2],[neg(az),w/2,ay,h/2]] as [V3,number,V3,number][]){
  const W=Math.max(2,Math.round(he*200));
  b.poly([pt(0,n,hn,e,-he),pt(1,n,hn,e,-he),pt(1,n,hn,e,he),pt(0,n,hn,e,he)],[[0,W],[run??l,W],[run??l,W+.999],[0,W+.999]],{normal:n,color});
 }
 if(ends)for(const s of [0,1]){const n=s?ax:neg(ax),W=Math.max(2,Math.round(w*100))+.5,c=(j:number,k:number):V3=>pt(s,ay,j*h/2,az,k*w/2);
  b.poly([c(-1,-1),c(1,-1),c(1,1),c(-1,1)],[[0,W],[0,W],[0,W],[0,W]],{normal:n,color});}
}
/** Wave 37, S6 (both af54d1be station baselines, gap 2: "the gussets are large, identical and evenly dotted", wv-footbridge-p11 x 140-1280,
 *  y 150-280; R-wv1-d's X members are broad and plain with modest plates). The gusset plates cut from wave 35's 0.84 x 0.27 m (half-width
 *  0.42 at the chord, 0.11 at the head) to `gusset` (0.56 x 0.2 m), the crossing plate from 0.26 to `cross` x 2 m square, and their rivets
 *  thinned: a row every `row` m up and one every `col` m across (0.09 and 0.1 m before, about twelve a plate; now about six), each drawn at
 *  `rivetMix` of its wave-35 contrast, so a plate reads as a plain plate with a line of rivets, not a dotted field. Sizes ASSUMED within
 *  R-wv1-d (its plates read about a third of the girder's depth); the lattice members' own size is pinned (w20 steel) and unchanged. */
export const WAVERLEY_W37_PLATES={gusset:{foot:.28,head:.08,rise:.2},cross:.1,row:.1,col:.12,rivetMix:.6} as const;
/** Wave 35, S6 (both 27fa62cf station baselines: "the truss is smooth tube-like bars with no plates or rivets", wv-footbridge-p11 x 0-1280,
 *  y 145-280). Sizes in metres, ASSUMED: usual riveted lattice practice, drawn large enough to read at that camera's ~85 px a metre.
 *  - `gusset`: a plate at every panel point on both chords, half-width `foot` at the chord tapering to `head` over `rise`, `proud` of the centre line;
 *  - `cross`: a square plate where the diagonals cross, half-size `half`, on the girder's outer face.
 *  The triangles come from the verticals' and diagonals' buried end faces, so the bridge draws fewer than before.
 *  The rest is the ironwork's shader: each member a flat web under a crisp `lip` (chord: `flange` m) and its shadow line, in place of wave 30's
 *  soft tube gradient; rivets of radius `rivet`; a chord's cover plate `cover` m either side of a panel point. Detail fades past `fade` m a pixel. */
export const WAVERLEY_W35_TRUSS={gusset:{foot:WAVERLEY_W37_PLATES.gusset.foot,head:WAVERLEY_W37_PLATES.gusset.head,rise:WAVERLEY_W37_PLATES.gusset.rise,proud:.07},cross:{half:WAVERLEY_W37_PLATES.cross,proud:.055},
 flange:.045,lip:.28,web:.95,plate:1.14,rivet:.021,rivetLift:1.75,rivetShade:.45,cover:.3,fade:[.016,.032] as const} as const;
/** v codes the ironwork's shader reads over the truss members' (2-99): the gussets (lower, upper; plus the height off the chord), the crossing
 *  plates (plus the height up the plate) and the covered walkway's roof (plus 10 x the fraction across it); the .005 keeps an interpolated v off the integer below. */
const W35_CODE={lower:101.005,upper:103.005,cross:105.005,roof:200.005} as const;
/** Wave 37: v code of the lift cases' frame (plus metres over the case floor, under 9 m), between the plate codes and the roof's. */
const W37_CASE_CODE=150;
/** A lattice girder along a plan line a-b, bottom y0, depth h: two chords, a vertical at each panel point, both diagonals of each panel, and the
 *  riveted plates (WAVERLEY_W35_TRUSS). `out`: which side of a-b is the bridge's outside (+1: the left normal, -dz, dx). */
function lattice(b:Batch,a:Pt,p:Pt,y0:number,h:number,color:Rgb,out:number,bearing:(q:Pt)=>boolean=()=>false,endFrame=false):void{
 const run=Math.round(a[0]*7+a[1]*13);
 const l=Math.hypot(p[0]-a[0],p[1]-a[1]);if(l<.2)return;
 const side:V3=[-(p[1]-a[1])/l,0,(p[0]-a[0])/l],c=F.chord,m=F.member,y1=y0+h,n=Math.max(1,Math.round(l/F.panel)),G=WAVERLEY_W35_TRUSS.gusset,X=WAVERLEY_W35_TRUSS.cross;
 const P3=(t:number,y:number):V3=>{const q=lerp(a,p,t);return [q[0],y,q[1]];};
 member(b,P3(0,y0+c/2),P3(1,y0+c/2),side,c,c,color,true,n*F.panel);member(b,P3(0,y1-c/2),P3(1,y1-c/2),side,c,c,color,true,n*F.panel);
 for(let i=0;i<=n;i++)member(b,P3(i/n,y0+c),P3(i/n,y1-c),side,m*1.4,m,color,false);
 // wave 47: `endFrame`, a free spur's one stub panel (shorter than a full one: the stair spur's end frame), takes an arched head, not the X
 const stub=endFrame&&l<F.panel;
 if(stub)waverleyW47Spandrels(b,(s,y)=>P3(s/l,y),m*.7,l-m*.7,y1-c,side,color);
 else for(let i=0;i<n;i++){member(b,P3(i/n,y0+c),P3((i+1)/n,y1-c),side,m,m,color,false);member(b,P3(i/n,y1-c),P3((i+1)/n,y0+c),side,m,m,color,false);}
 const plate=(s:number,sgn:number,off:number,pts:readonly Pt[],uv:(x:number,y:number)=>[number,number]):void=>{
  const at3=(x:number,y:number):V3=>{const q=P3((s+x)/l,y);return [q[0]+side[0]*off*sgn,y,q[2]+side[2]*off*sgn];};
  b.poly(pts.map(([x,y])=>at3(x,y)),pts.map(([x,y])=>uv(x,y)),{normal:[side[0]*sgn,0,side[2]*sgn],color});};
 // wave 50: each panel point's distance in panels from the nearest bearing (a column or the run's end) sizes its plate
 const near=waverleyW50Near(Array.from({length:n+1},(_,i)=>bearing(lerp(a,p,i/n))||Math.min(i,n-i)<WAVERLEY_W44_GUSSETS.bearing||n<=2));
 for(let i=0;i<=n;i++){const s=l*i/n,lo=i===0?0:1,hi=i===n?0:1;
  // wave 44: each panel point's own plate (waverleyW44Gusset), its variant in u
  for(const sgn of [1,-1])for(const up of [false,true]){const base=up?y1-c:y0+c,k=up?-1:1,g=waverleyW44Gusset(i,n,up,lerp(a,p,i/n),bearing(lerp(a,p,i/n)),run,l<F.panel,near[i]);
   plate(s,sgn,G.proud,[[-g.foot*lo,base],[g.foot*hi,base],[g.head*hi,base+k*g.rise],[-g.head*lo,base+k*g.rise]],(x,y)=>[x+g.u,(up?W35_CODE.upper:W35_CODE.lower)+Math.abs(y-base)]);}}
 if(!stub)for(let i=0;i<n;i++){const y=(y0+y1)/2,r=X.half,u=WAVERLEY_W44_PLATE_U.base+WAVERLEY_W44_PLATE_U.step*waverleyW44Cross(i,n,lerp(a,p,(i+.5)/n));plate(l*(i+.5)/n,out,X.proud,[[-r,y-r],[r,y-r],[r,y+r],[-r,y+r]],(x,yy)=>[x+u,W35_CODE.cross+yy-y+r]);}
}
/** Wave 37, S6 (both af54d1be station baselines, gap 1: "the truss's near end is an unexplained open frame with black corner blocks",
 *  wv-footbridge-p11 x 20-145, y 95-275: the stair spur's lattice ends in the air, its chords' cut ends dark). Where a deck run ends free (a
 *  spur's tail at a stair head, no lift case), each girder ends on an end post, R-wv1-d's built-up post: a plated member `along` m along the
 *  bridge by `across` m (covering the end vertical, 0.126 m along), from `foot` m over the soffit (nothing under it: the train envelope) to `above` m over the girder's top (pass 3, the p1 cmp score: "rises above
 *  the top chord, rivets larger than the chords'": 0.24 m square, a chord's size and rivets, its cap ending 0.03 m over the chord's top; under it: the cap
 *  plate's top stays 0.03 m over the chord's, still under the roof's gutter girders at 6.45 m), set `back` m in so its outer face stands just
 *  past the chords' cut ends; a cap plate `cap` (half-sizes) on it; and the portal between the two posts, a U-frame at deck level (the bridge is
 *  half-through, its top 1.3 m over the deck, so no head beam: a plated end cross girder `portal` m deep (its foot clear of the soffit), its top `curb` m over the deck,
 *  closing the deck's cut edge), each post held to it by a knee plate `knee` m up and in. Sizes ASSUMED, usual riveted practice, R-wv1-d. */
export const WAVERLEY_W37_END={along:.24,across:.24,back:.08,foot:.03,above:-.02,cap:[.15,.025,.15] as const,portal:.3,curb:.03,knee:.45} as const;
/** The end post pair and portal at plan point `e`, the run's direction `d` pointing out of the bridge there, girders `half` m either side. */
function endPortal(b:Batch,e:Pt,d:Pt,half:number,color:Rgb):void{
 const E=WAVERLEY_W37_END,top=F.soffit+F.girder,deck=F.soffit+F.deck,along:V3=[d[0],0,d[1]],nl:Pt=[d[1],-d[0]];
 const at3=(o:number,back:number,y:number):V3=>[e[0]+nl[0]*o-d[0]*back,y,e[1]+nl[1]*o-d[1]*back];
 for(const sgn of [1,-1]){const o=sgn*half;
  member(b,at3(o,E.back,F.soffit+E.foot),at3(o,E.back,top+E.above),along,E.along,E.across,color);
  // wave 47: a moulded cap (necking, bed mould, cornice slab) in place of the flat plate `cap`
  waverleyW47Cap(b,at3(o,E.back,top+E.above),[d[0],0,d[1]],[nl[0],0,nl[1]],color);
  // the knee plate, a triangle on the post's inner face down to the end cross girder's top
  const i=sgn*(half-E.across/2-.005),k=sgn*(half-E.across/2-E.knee),yb=deck+E.curb;
  for(const s of [-1,1]){const off=E.back+s*.04;b.poly([at3(i,off,yb),at3(k,off,yb),at3(i,off,yb+E.knee)],undefined,{facing:[d[0]*-s,0,d[1]*-s],color});}}
 // the end cross girder across the deck's cut edge, post to post
 member(b,at3(half-E.across/2,E.back,deck+E.curb-E.portal/2),at3(-half+E.across/2,E.back,deck+E.curb-E.portal/2),along,E.along*.8,E.portal,color);
}
/** A Roman Doric column from y0 to y1 (the girder's underside): square base, tapering shaft, echinus and abacus. ASSUMED proportions. */
function doric(b:Batch,x:number,z:number,y0:number,y1:number,color:Rgb):void{
 const X:V3=[1,0,0],Y:V3=[0,1,0],Z:V3=[0,0,1];
 obox(b,[x,y0+.15,z],X,Y,Z,[.25,.15,.25],color);
 const k=b.normals.length;
 revolve(b,x,z,[[.2,y0+.3],[.17,y0+.42],[.14,y1-.36],[.16,y1-.3],[.24,y1-.14]],10,color);
 // Wave 30, S6 (station baseline 4a847bfc s2 gap 2: "plain square grey posts", wv-footbridge-p11 x 495-560): the shaft shaded round, not
 // in ten flat facets: each vertex's normal turned to its own radial direction, keeping the facet's tilt (the taper, the echinus's flare),
 // as roundGlobe's are. Normals only; no triangles.
 for(let i=k;i<b.normals.length;i+=3){const dx=b.positions[i]-x,dz=b.positions[i+2]-z,r=Math.hypot(dx,dz)||1,ny=b.normals[i+1],h=Math.hypot(b.normals[i],b.normals[i+2]);
  b.normals[i]=dx/r*h;b.normals[i+2]=dz/r*h;b.normals[i+1]=ny;}
 obox(b,[x,y1-.07,z],X,Y,Z,[.28,.07,.28],color);
}
/**
 * A lift case or stair tower. Wave 3 (the e99bccb0 score: "a grey box with a window grid"): a glazed case in a dark green cast-iron frame,
 * dressed as the shed's own columns are (R-wv1-b: dark green pedestals, gilt heads): a panelled green dado to 1.1 m, corner pilasters with
 * gilt caps and bases, pale glass in two lights a face split by green glazing bars and transoms, a gilt fillet under a green frieze and a
 * projecting cornice; a band where the case passes the deck (`deck`); a green door in the face furthest from the tracks (`away` scores a
 * face's outward direction). Under the open sky (`open`) a slated pyramid cap and a finial. Sizes and colours ASSUMED.
 */
function shaftCase(b:Batch,glassB:Batch,at:Pt,y0:number,y1:number,deck:number|undefined,away:(n:Pt)=>number,open:boolean,landing?:Pt):void{
 const h=F.shaftHalf,X:V3=[1,0,0],Y:V3=[0,1,0],Z:V3=[0,0,1],green=C(P.caseGreen),gilt=C(P.gilt),glass=C(P.caseGlass),roofC=C(P.roof);
 const box=(y:number,hy:number,hx:number,col:Rgb,dx=0,dz=0,hz=hx)=>obox(b,[at[0]+dx,y,at[1]+dz],X,Y,Z,[hx,hy,hz],col);
 const dado=y0+1.1,frieze=y1-.5;
 // wave 23: the glass in its own batch (caseGlassMaterial), lit from inside after dark
 // wave 23 pass 3: four faces, no top or bottom (the top lay in the cornice's top face and z-fought it, the pass-1 day AA diffs), each face's UV packing the case for caseGlassMaterial's interior: u = 4 x the case's height in
 // decimetres + the face's index + its 0..1 across, v the height above the case's floor in metres (WAVERLEY_CASE_INTERIOR)
 {const gh=h-.06,H=y1-y0,code=4*Math.round(H*10),c=(n:Pt,s:number,y:number):V3=>[at[0]+n[0]*gh-n[1]*gh*s,y,at[1]+n[1]*gh+n[0]*gh*s];
  ([[1,0],[0,1],[-1,0],[0,-1]] as Pt[]).forEach((n,f)=>glassB.poly([c(n,-1,y0),c(n,1,y0),c(n,1,y1),c(n,-1,y1)],[[code+f,0],[code+f+.999,0],[code+f+.999,H],[code+f,H]],{facing:[n[0],0,n[1]],color:glass}));
 }
 box(y0+.55,.55,h,green);box(dado+.04,.04,h+.04,gilt);box(y0+.06,.06,h+.06,green);
 box(frieze-.04,.04,h+.03,gilt);box(frieze+.2,.2,h+.02,green);box(y1-.07,.07,h+.16,green);
 if(deck!==undefined&&y1-deck>1.2)box(deck+.06,.08,h+.05,green);
 for(const [x,z]of [[-1,-1],[1,-1],[1,1],[-1,1]]){const dx=x*(h-.05),dz=z*(h-.05);
  box((y0+y1)/2,(y1-y0)/2,.13,green,dx,dz);box(frieze-.18,.1,.17,gilt,dx,dz);box(y0+.2,.2,.17,green,dx,dz);}
 if(open){const r=h+.16,top=y1+1.1,c=(x:number,z:number):V3=>[at[0]+x*r,y1,at[1]+z*r],apex:V3=[at[0],top,at[1]];
  const k=[c(-1,-1),c(1,-1),c(1,1),c(-1,1)];for(let i=0;i<4;i++){const p=k[i],q=k[(i+1)%4],m:V3=[(p[0]+q[0])/2-at[0],.6,(p[2]+q[2])/2-at[1]];b.poly([p,q,apex],undefined,{facing:m,color:roofC});}
  revolve(b,at[0],at[1],[[.05,top-.05],[.05,top+.3],[.1,top+.38],[0,top+.55]],6,gilt);}
 const faces:Pt[]=[[1,0],[-1,0],[0,1],[0,-1]],door=faces.reduce((a,f)=>away(f)>away(a)?f:a);
 for(const n of faces){
  const t:V3=[n[1],0,-n[0]],o:V3=[n[0],0,n[1]],bar=(c:number,y:number,w:number,ht:number,col:Rgb,d=.04)=>obox(b,[at[0]+n[0]*(h-.06+d)+t[0]*c,y,at[1]+n[1]*(h-.06+d)+t[2]*c],t,Y,o,[w/2,ht/2,d],col);
  // the dado's sunk panel, a gilt bead round it
  // wave 44: not on the lift's landing face, where the doors' surround (waverleyW44Lift) takes the dado's place
  const landed=!!landing&&n[0]===landing[0]&&n[1]===landing[1];
  if(n!==door&&!landed){bar(0,y0+.6,1.9,.6,gilt,.08);bar(0,y0+.6,1.8,.5,green,.1);}
  if(n===door&&!landed)bar(-.55,y0+1.1,1.0,2.2,green,.1);
  // glazing bars: a centre mullion, a transom 2 m over the dado and one at the deck, then the frieze
  bar(0,(dado+frieze)/2,.1,frieze-dado,green);
  for(const y of [Math.min(dado+2,frieze-.3),...(deck!==undefined&&deck>dado+.5&&deck<frieze-.3?[deck+.06]:[])])bar(0,y,2*h-.1,.1,green);
 }
}
/** The balustrade's cast-iron pattern, one 1.3 x 1.05 m bay a tile (u along the run, v up), R-wv1-d's railing. Wave 4 (d3cade4a score:
 *  "sparse rings inside an X lattice" where R-wv1-d shows a dense run of close bars): a handrail and a bottom rail, a post at each bay end,
 *  `bars` close vertical bars a bay (about 0.11 m apart) through a second rail low down, and a frieze rail under the handrail with a
 *  small ring between each pair of bars. ASSUMED sizes against R-wv1-d. A cut-out: alpha 0 between the bars. Its mips keep each texel's
 *  MAX alpha (as the Perth rings do), so the bars do not fade out under alphaTest as the bridge recedes. Cached. */
export const WAVERLEY_BALUSTRADE_PATTERN={rail:.08,base:.06,post:.05,bars:12,bar:.028,lowRail:.035,lowAt:.18,frieze:.03,friezeAt:.2,ring:.035,ringBar:.016,px:128} as const;
let balustradeMap:THREE.DataTexture|undefined;
export function waverleyBalustradeTexture():THREE.DataTexture{
 if(balustradeMap)return balustradeMap;
 const B=WAVERLEY_BALUSTRADE_PATTERN,n=B.px,data=new Uint8Array(n*n*4),W=F.bay,H=F.balustrade;
 for(let j=0;j<n;j++)for(let i=0;i<n;i++){
  const x=(i+.5)/n*W,y=(j+.5)/n*H,q=4*(j*n+i),pitch=W/B.bars,bx=((x%pitch)+pitch)%pitch,ry=H-B.rail-B.friezeAt+B.frieze/2;
  // the ring sits midway between two bars, between the frieze rail and the handrail
  const ringY=(ry+H-B.rail)/2,rr=Math.hypot(bx-pitch/2,y-ringY);
  const iron=y>H-B.rail||y<B.base||x<B.post/2||x>W-B.post/2||Math.abs(bx-pitch/2)>pitch/2-B.bar/2||Math.abs(y-B.lowAt)<B.lowRail/2||Math.abs(y-ry)<B.frieze/2||Math.abs(rr-B.ring)<B.ringBar/2;
  data[q]=data[q+1]=data[q+2]=255;data[q+3]=iron?255:0;
 }
 const t=new THREE.DataTexture(data,n,n,THREE.RGBAFormat),mips:{data:Uint8Array;width:number;height:number}[]=[{data,width:n,height:n}];
 for(let w=n/2;w>=1;w/=2){
  const up=mips.at(-1)!.data,uw=w*2,d=new Uint8Array(w*w*4);
  for(let j=0;j<w;j++)for(let i=0;i<w;i++){const q=4*(j*w+i);d[q]=d[q+1]=d[q+2]=255;
   d[q+3]=Math.max(up[4*(2*j*uw+2*i)+3],up[4*(2*j*uw+2*i+1)+3],up[4*((2*j+1)*uw+2*i)+3],up[4*((2*j+1)*uw+2*i+1)+3]);}
  mips.push({data:d,width:w,height:w});
 }
 t.mipmaps=mips as unknown as THREE.DataTexture['mipmaps'];
 t.wrapS=THREE.RepeatWrapping;t.wrapT=THREE.ClampToEdgeWrapping;t.magFilter=THREE.LinearFilter;t.minFilter=THREE.LinearMipmapLinearFilter;
 t.generateMipmaps=false;t.anisotropy=8;t.needsUpdate=true;t.name='waverley-balustrade';
 return balustradeMap=t;
}
/** A box from plan point a to p, y0..y1, `half` thick, in `color`, with UVs in half-metres: the stone texture's 0.6 x 0.3 m blocks come out
 *  1.2 x 0.6 m, coursing that reads from Waverley Bridge (ASSUMED course height; HES gives none). */
function stoneBox(b:Batch,a:Pt,p:Pt,y0:number,y1:number,half:number,color:Rgb):void{
 const dx=p[0]-a[0],dz=p[1]-a[1],l=Math.hypot(dx,dz);if(l<1e-4||y1-y0<1e-3)return;
 const u:Pt=[dx/l,dz/l],n:Pt=[-u[1],u[0]],h=y1-y0,k=.5;
 const c=(s:number,t:number,y:number):V3=>[a[0]+u[0]*s+n[0]*t,y,a[1]+u[1]*s+n[1]*t];
 const uv=(w:number,ht:number):[number,number][]=>[[0,y0*k],[w*k,y0*k],[w*k,y0*k+ht*k],[0,y0*k+ht*k]];
 for(const t of [half,-half])b.poly([c(0,t,y0),c(l,t,y0),c(l,t,y1),c(0,t,y1)],uv(l,h),{normal:[n[0]*Math.sign(t),0,n[1]*Math.sign(t)],color});
 for(const s of [0,l])b.poly([c(s,-half,y0),c(s,half,y0),c(s,half,y1),c(s,-half,y1)],uv(2*half,h),{normal:[u[0]*(s?1:-1),0,u[1]*(s?1:-1)],color});
 b.poly([c(0,-half,y1),c(l,-half,y1),c(l,half,y1),c(0,half,y1)],[[0,0],[l*k,0],[l*k,2*half*k],[0,2*half*k]],{normal:[0,1,0],color});
}
/** The deck Waverley Bridge is drawn with (waverley-frontage-bridges.ts waverleyBridgeDeckRule), so a ramp meets the deck the page draws. */
export function waverleyBridgeDeck(context:Pick<Terrain,'heightAt'>):(p:Pt)=>number{
 return waverleyBridgeDeckRule(frontage.bridges[1].ring.map(q=>[q[0],q[1]] as Pt),context);
}
const WAVERLEY_BRIDGE_RING:Pt[]=frontage.bridges[1].ring.map(q=>[q[0],q[1]] as Pt);
const NORTH_BRIDGE_RING:Pt[]=frontage.bridges[0].ring.map(q=>[q[0],q[1]] as Pt);
/** A polyline up to where it first enters a ring (all of it if it never does). */
function until(path:readonly Pt[],ring:readonly Pt[]):Pt[]{
 for(let i=1;i<path.length;i++){
  const a=path[i-1],b=path[i];if(!inRing(b,ring))continue;
  let lo=0,hi=1;for(let k=0;k<30;k++){const m=(lo+hi)/2;if(inRing(lerp(a,b,m),ring))hi=m;else lo=m;}
  return [...path.slice(0,i),lerp(a,b,lo)];
 }
 return [...path];
}
/** Where a polyline first leaves a ring: the crossing point and the rest of the line from there. */
function leave(path:readonly Pt[],ring:readonly Pt[]):Pt[]{
 for(let i=1;i<path.length;i++){
  const a=path[i-1],b=path[i];if(!inRing(a,ring))return path.slice(i-1);if(inRing(b,ring))continue;
  let lo=0,hi=1;for(let k=0;k<30;k++){const m=(lo+hi)/2;if(inRing(lerp(a,b,m),ring))lo=m;else hi=m;}
  return [lerp(a,b,hi),...path.slice(i)];
 }
 return [...path];
}
export interface WaverleyRampSection {s:number;centre:Pt;dir:Pt;left:number;right:number;y:number;foot:number;span:boolean}
export interface WaverleyFootbridgePlan {
 columns:{x:number;z:number;y0:number;y1:number}[];
 shafts:{id:string;at:Pt;y0:number;y1:number}[];
 /** Each ramp's sections every `step` m on its slope: centre, the walls' offsets left (+) and right (-) of the centre line, deck height, foot. */
 ramps:{name:string;head:number;floor:number;sections:WaverleyRampSection[];covered:Pt[]}[];
 lamps:V3[];
 /** The globe lamps on the bridge decks (centres). */
 deckLamps:V3[];
 /** The deck footprints (plan quads) for clearance checks. */
 footprints:Pt[][];
 /** Wave 5: the covered ramp ends' kerb runs (plan, from, to). */
 kerbs:[Pt,Pt][];
}
export interface WaverleyFootbridgeInput {
 data:Pick<WaverleyData,'platforms'|'rails'|'buildings'>;
 ground:Pick<Terrain,'rangeUnder'>;
 /** Waverley Bridge's drawn deck (waverleyBridgeDeck); without it the ramps start 6 m above the floor (ASSUMED). */
 bridgeDeck?:(p:Pt)=>number;
 /** The station roof's outline and hole (the ramps keep inside its slots; lamps stand only under the sky), and its columns. */
 roofOuter?:readonly Pt[];roofHoles?:readonly (readonly Pt[])[];roofColumns?:readonly WaverleyColumn[];
}
export function waverleyFootbridges(input:WaverleyFootbridgeInput):{plan:WaverleyFootbridgePlan;paint:Batch;soffit:Batch;stone:Batch;asphalt:Batch;lanterns:Batch;balustrade:Batch;caseGlass:Batch}{
 const {data,ground}=input,tracks=waverleyRailPieces(data),platforms=data.platforms.map(p=>cleanRing(p.path));
 const trackDist=(p:Pt):number=>{let d=Infinity;for(const [a,b]of tracks)d=Math.min(d,segDist(p,a,b));return d;};
 const floorAt=(p:Pt):number=>platforms.some(r=>inRing(p,r))?WAVERLEY_LEVELS.platform:ground.rangeUnder([[p[0]-.3,p[1]-.3],[p[0]+.3,p[1]-.3],[p[0]+.3,p[1]+.3],[p[0]-.3,p[1]+.3]],.3).min;
 const blocked=[WAVERLEY_BRIDGE_RING,NORTH_BRIDGE_RING,...data.buildings.filter(b=>b.id==='way/225997712').map(b=>cleanRing(b.outer))];
 const paint=new Batch({colored:true}),soffit=new Batch({colored:true}),stone=new Batch({colored:true}),asphalt=new Batch(),lanterns=new Batch({uv:false}),balustrade=new Batch(),caseGlass=new Batch({colored:true});
 const plan:WaverleyFootbridgePlan={columns:[],shafts:[],ramps:[],lamps:[],deckLamps:[],footprints:[],kerbs:[]};
 const roof=input.roofOuter,holes=input.roofHoles??[];
 const underRoof=(p:Pt)=>!!roof&&inRing(p,roof)&&!holes.some(h=>inRing(p,h));
 const top=F.soffit+F.girder,deckTop=F.soffit+F.deck,iron=C(P.iron);
 const shaftFree=(p:Pt)=>!plan.shafts.some(s=>Math.max(Math.abs(s.at[0]-p[0]),Math.abs(s.at[1]-p[1]))<F.shaftHalf+.4);
 // Shafts first, so columns keep clear of them. A shaft stands only where its whole footprint clears every train.
 for(const s of WAVERLEY_FOOTBRIDGE_SHAFTS){
  const h=F.shaftHalf,corners:Pt[]=[[s.at[0]-h,s.at[1]-h],[s.at[0]+h,s.at[1]-h],[s.at[0]+h,s.at[1]+h],[s.at[0]-h,s.at[1]+h]];
  if(Math.min(...corners.map(trackDist),trackDist(s.at))<F.envelopeHalf+.2||blocked.some(r=>inRing(s.at,r)))continue;
  const y0=Math.min(...corners.map(floorAt)),inSpan=inRing(s.at,WAVERLEY_ENCLOSED_SPAN.ring),y1=inSpan?F.soffit:top;
  plan.shafts.push({id:s.id,at:s.at,y0,y1});
  const sky=!!roof&&[[-1,-1],[1,-1],[1,1],[-1,1]].every(([x,z])=>{const q:Pt=[s.at[0]+x*(F.shaftHalf+.5),s.at[1]+z*(F.shaftHalf+.5)];return !underRoof(q)&&ringDist(q,roof)>.5;});
  const landing=waverleyW44LiftFace(s.at,WAVERLEY_FOOTBRIDGE_DECKS.map(d=>d.path));
  const k0=paint.count;shaftCase(paint,caseGlass,s.at,y0,y1,inSpan?undefined:deckTop,([nx,nz])=>trackDist([s.at[0]+nx*3,s.at[1]+nz*3]),sky,landing);
  // wave 37: the case's frame carries its height over the case floor (v = W37_CASE_CODE + metres) for the cab's night light on it
  for(let i=k0;i<paint.count;i++){paint.uvs[2*i]=0;paint.uvs[2*i+1]=W37_CASE_CODE+Math.max(0,paint.positions[3*i+1]!-y0);}
  // wave 44: the landing doors on the face toward the deck it serves, a head band under the soffit, a second glazing band
  {const n=landing;waverleyW44Lift(paint,s.at,F.shaftHalf,y0,y1,floorAt([s.at[0]+n[0]*(F.shaftHalf+.5),s.at[1]+n[1]*(F.shaftHalf+.5)]),n,F.soffit,C(P.caseGreen),C(P.gilt));}
 }
 const columnFits=(p:Pt):boolean=>!(trackDist(p)<F.trackClear||blocked.some(r=>inRing(p,r))||!shaftFree(p)||input.roofColumns?.some(c=>Math.hypot(c.x-p[0],c.z-p[1])<1.2));
 const column=(p:Pt):void=>{
  if(!columnFits(p))return;
  const y0=floorAt(p);plan.columns.push({x:p[0],z:p[1],y0,y1:F.soffit});doric(paint,p[0],p[1],y0,F.soffit,iron);
 };
 const deckRun=(path:readonly Pt[],width:number,withColumns:boolean,y:(s:number)=>number=()=>F.soffit,freeEnd=false):void=>{
  const half=width/2,[L,Rt]=offsets(path,half),dist=[0];for(let i=1;i<path.length;i++)dist.push(dist[i-1]+Math.hypot(path[i][0]-path[i-1][0],path[i][1]-path[i-1][1]));
  // wave 44: the columns this run will stand on (as below), so the girders' panel points over them take the bearing plate
  const feet:Pt[]=[];if(withColumns){const total=dist.at(-1)!,n=Math.max(1,Math.round(total/F.columnEvery));for(let k=0;k<=n;k++){const {p,d}=at(path,total*k/n),o=half-.25;for(const sgn of [1,-1]){const c:Pt=[p[0]+d[1]*o*sgn,p[1]-d[0]*o*sgn];if(columnFits(c))feet.push(c);}}}
  const bearing=(q:Pt)=>feet.some(c=>Math.hypot(c[0]-q[0],c[1]-q[1])<WAVERLEY_W44_GUSSETS.over);
  for(let i=1;i<path.length;i++){
   const l0=L[i-1],l1=L[i],r0=Rt[i-1],r1=Rt[i],ya=y(dist[i-1]),yb=y(dist[i]);
   plan.footprints.push([l0,l1,r1,r0]);
   const v=(p:Pt,yy:number):V3=>[p[0],yy,p[1]];
   paint.poly([v(l0,ya+F.deck),v(r0,ya+F.deck),v(r1,yb+F.deck),v(l1,yb+F.deck)],undefined,{facing:[0,1,0],color:C(P.deck)});
   // Wave 6 (station baseline f3cf4cb2, S6 item 3: "the deck and soffit are a flat dark slab" in wv-footbridge-p11, where R-wv1-d's
   // bridge is a framed deck): a level run's underside is framed by cross girders at the lattice's panel points, their soffits at F.soffit
   // (so the train envelope is untouched) and the deck plate between them `recess` m higher, in the darker infill; the girders' faces
   // down into the bays in the ironwork's paint. A sloping run (the stair) keeps its flat soffit.
   if(Math.abs(yb-ya)<.01){const n=Math.max(1,Math.round(Math.hypot(l1[0]-l0[0],l1[1]-l0[1])/F.panel)),L2=Math.hypot(l1[0]-l0[0],l1[1]-l0[1])||1,w=F.crossGirder/2/L2;
    const q=(t:number,side:0|1,y:number):V3=>{const [a,b]=side?[r0,r1]:[l0,l1];return [a[0]+(b[0]-a[0])*t,y,a[1]+(b[1]-a[1])*t];},dir:V3=unit([l1[0]-l0[0],0,l1[1]-l0[1]]);
    const yr=ya+F.recess;
    for(let i=0;i<=n;i++){const t=i/n,t0=Math.max(0,t-w),t1=Math.min(1,t+w);
     soffit.poly([q(t0,0,ya),q(t1,0,ya),q(t1,1,ya),q(t0,1,ya)],undefined,{facing:[0,-1,0],color:iron});
     // wave 30: the plate's UVs for its ribs (soffitMaterial): u along the bridge in metres, v 2 + the distance across it in metres
     const across=width;
     if(i<n){const u0=t1,u1=Math.min(1,(i+1)/n-w);soffit.poly([q(u0,0,yr),q(u1,0,yr),q(u1,1,yr),q(u0,1,yr)],[[u0*L2,2],[u1*L2,2],[u1*L2,2+across],[u0*L2,2+across]],{facing:[0,-1,0],color:C(P.infill)});}
     if(i>0)paint.poly([q(t0,0,ya),q(t0,1,ya),q(t0,1,yr),q(t0,0,yr)],undefined,{facing:[-dir[0],0,-dir[2]],color:iron});
     if(i<n)paint.poly([q(t1,0,ya),q(t1,1,ya),q(t1,1,yr),q(t1,0,yr)],undefined,{facing:dir,color:iron});}}
   else soffit.poly([v(l0,ya),v(l1,yb),v(r1,yb),v(r0,ya)],undefined,{facing:[0,-1,0],color:iron});
   // the girders, one along each edge, their bottom chord at the soffit; a sloping run (the stair) gets solid stringers instead
   if(Math.abs(yb-ya)<.01){const endFrame=freeEnd&&path.length===2;lattice(paint,l0,l1,ya,F.girder,iron,-1,bearing,endFrame);lattice(paint,r0,r1,ya,F.girder,iron,1,bearing,endFrame);
    // the balustrade behind the lattice, a cut-out quad a side, inset from the girder line toward the deck's centre
    for(const [p,q]of [[l0,l1],[r0,r1]] as [Pt,Pt][]){const l=Math.hypot(q[0]-p[0],q[1]-p[1]),m:Pt=[(l0[0]+r0[0]+l1[0]+r1[0])/4,(l0[1]+r0[1]+l1[1]+r1[1])/4];
     const into=(c:Pt):Pt=>{const d=unit([m[0]-c[0],0,m[1]-c[1]]),dx=q[0]-p[0],dz=q[1]-p[1],nx=-dz/l,nz=dx/l,k=Math.sign(nx*d[0]+nz*d[2])*F.inset;return [c[0]+nx*k,c[1]+nz*k];};
     const a=into(p),c=into(q),y0=ya+F.deck,y1=y0+F.balustrade;
     // wave 35: u the distance along the bridge in bays, so the night's light can be graded to the deck lamps (balustradeMaterial); a spur's, which has none, negative
     // Each corner's own place along the bridge's line: a mitred corner stands up to 2 m short of or past the bend, and taking the bend's
     // distance there slid the light off 22 of 78 lamps (MEASURED, half a metre or more).
     const bay=(c:Pt)=>(width===F.spur?-1000:0)+Math.max(0,dist[i-1]+((c[0]-path[i-1][0])*(path[i][0]-path[i-1][0])+(c[1]-path[i-1][1])*(path[i][1]-path[i-1][1]))/(dist[i]-dist[i-1]))/F.bay,u0=bay(a),u1=bay(c);
     balustrade.poly([v(a,y0),v(c,y0),v(c,y1),v(a,y1)],[[u0,0],[u1,0],[u1,1],[u0,1]],{normal:unit([m[0]-a[0],0,m[1]-a[1]])});}}
   else for(const [p,q]of [[l0,l1],[r0,r1]] as [Pt,Pt][]){const d=unit([q[0]-p[0],0,q[1]-p[1]]);beam(paint,v(p,ya+.5),v(q,yb+.5),[-d[2],0,d[0]],.12,1.1,iron);}
  }
  if(!withColumns)return;
  const total=dist.at(-1)!,n=Math.max(1,Math.round(total/F.columnEvery));
  for(let k=0;k<=n;k++){const {p,d}=at(path,total*k/n),o=half-.25;for(const sgn of [1,-1])column([p[0]+d[1]*o*sgn,p[1]-d[0]*o*sgn]);}
 };
 for(const d of WAVERLEY_FOOTBRIDGE_DECKS){
  // A spur begins at the main deck's edge (no two deck tops overlap) and ends at its shaft's face.
  const spur=d.width===F.spur,path=spur?trim(d.path,F.main/2-.05,WAVERLEY_FOOTBRIDGE_SHAFTS.some(s=>s.at===d.path.at(-1)||(s.at[0]===d.path.at(-1)![0]&&s.at[1]===d.path.at(-1)![1]))?F.shaftHalf-.05:0):[...d.path];
  if(!path)continue;const run=until(path,WAVERLEY_ENCLOSED_SPAN.ring);
  // wave 37: a spur that ends free (no lift case at its tail: a stair head) ends on its end posts and portal
  const free=spur&&!plan.shafts.some(s=>Math.hypot(s.at[0]-d.path.at(-1)![0],s.at[1]-d.path.at(-1)![1])<F.shaftHalf+.5);
  deckRun(run,d.width,d.columns,undefined,free);
  if(free){const e=run.at(-1)!,q=run.at(-2)!,l=Math.hypot(e[0]-q[0],e[1]-q[1]);endPortal(paint,e,[(e[0]-q[0])/l,(e[1]-q[1])/l],d.width/2,iron);}
  // the globe lamps on the deck (R-wv1-d), along the main and east bridges, staggered: a bracket off the girder's inner face and a globe
  if(d.width!==F.spur){const L=lengthOf(run),half=d.width/2;for(let s=F.deckLampEvery/2;s<L-1;s+=F.deckLampEvery)for(const sgn of [1,-1]){
   const {p,d:dir}=at(run,s),nl:Pt=[dir[1]*sgn,-dir[0]*sgn],y=top-F.chord-F.lampDrop-F.globe,face:Pt=[p[0]+nl[0]*(half+F.chord/2),p[1]+nl[1]*(half+F.chord/2)],g:Pt=[p[0]+nl[0]*(half+F.lampOut),p[1]+nl[1]*(half+F.lampOut)];
   // wave 47: hung on a bracket off the top chord that reads from the platform (waverleyW47Hanger), not sat on one the globe hid
   waverleyW47Hanger(paint,face,g,[dir[0],0,dir[1]],top,y+F.globe,C(P.lamp));
   roundGlobe(lanterns,g[0],y,g[1],F.globe);
   plan.deckLamps.push([g[0],y,g[1]]);}}
  // globes hung under the main bridge's soffit every 9 m where no train passes under them (R-wv1-d), ASSUMED drop 0.6 m
  if(d.id==='way/233937572'){const L=lengthOf(run);for(let s=F.columnEvery/2;s<L;s+=F.columnEvery){const {p}=at(run,s);if(trackDist(p)<F.envelopeHalf+.5)continue;
   // Wave 7 pass 2 (fit-out p1 score, S4 item 4: by day the 0.32 m lantern cube read as a floating box, wv-footbridge-p11 x 470-505,
   // y 345-370): a round globe, the deck lamps' own, under a dark cap on its rod. ASSUMED.
   const y=F.soffit-.6,r=F.globe;revolve(paint,p[0],p[1],[[.02,F.soffit-.42],[.02,F.soffit]],4,iron);revolve(paint,p[0],p[1],[[.04,y+r+.05],[r*.75,y+r*.55]],6,C(P.lamp));
   roundGlobe(lanterns,p[0],y,p[1],r);plan.lamps.push([p[0],y,p[1]]);}}
 }
 // The stair down to the concourse: deck height at its head, the floor at its foot.
 {
  const [a,b]=WAVERLEY_FOOTBRIDGE_STAIR.path,L=Math.hypot(b[0]-a[0],b[1]-a[1]),y0=deckTop,y1=floorAt(b),rise=y0-y1,steps=Math.max(2,Math.round(rise/F.riser));
  const u:V3=[(b[0]-a[0])/L,0,(b[1]-a[1])/L],side:V3=[-u[2],0,u[0]],half=F.spur/2,go=L/steps,r=rise/steps,tread=C(P.deck);
  const at3=(s:number,o:number,y:number):V3=>[a[0]+u[0]*s+side[0]*o,y,a[1]+u[2]*s+side[2]*o];
  // treads and risers: one block per step from its tread down to the pitch line's underside
  for(let i=0;i<steps;i++){const yTop=y0-(i+1)*r,c=at3((i+.5)*go,0,yTop-.14);obox(paint,c,u,[0,1,0],side,[go/2,.14,half-.12],tread);}
  // the soffit under the flight, the stringers, the handrails on posts
  paint.poly([at3(0,half,y0-.35),at3(L,half,y1-.35),at3(L,-half,y1-.35),at3(0,-half,y0-.35)],undefined,{facing:[0,-1,0],color:iron});
  for(const o of [half-.06,-half+.06]){
   beam(paint,at3(0,o,y0-.1),at3(L,o,y1-.1),side,.12,.5,iron);
   beam(paint,at3(0,o,y0+F.handrail),at3(L,o,y1+F.handrail),side,.06,.06,iron);
   const posts=Math.max(2,Math.round(L/1.5));for(let j=0;j<=posts;j++){const s=L*j/posts,y=y0+(y1-y0)*j/posts;beam(paint,at3(s,o,y),at3(s,o,y+F.handrail),side,.05,.05,iron);}
  }
 }
 // The enclosed span: floor at the soffit; the lattice girders along its long sides over a dark infill to the girder top, glazing with
 // mullions above to the eaves, and a slim roof plate overhanging wherever that stays out from under the station roof (its north edge is
 // the roof's outline).
 {
  const ring=WAVERLEY_ENCLOSED_SPAN.ring,n=ring.length,cx=ring.reduce((s,p)=>s+p[0],0)/n,cz=ring.reduce((s,p)=>s+p[1],0)/n;
  const fillRing=(r:readonly Pt[],y:number,up:boolean,color:Rgb)=>{for(const f of THREE.ShapeUtils.triangulateShape(r.map(p=>new THREE.Vector2(...p)),[]))paint.poly(f.map(i=>[r[i][0],y,r[i][1]] as V3),undefined,{facing:[0,up?1:-1,0],color});};
  const eaves=F.enclosureTop,grow=(p:Pt,o:number):Pt=>{const d=unit([p[0]-cx,0,p[1]-cz]),q:Pt=[p[0]+d[0]*o,p[1]+d[2]*o];return underRoof(q)?p:q;},roofRing=ring.map(p=>grow(p,F.eaves));
  for(const f of THREE.ShapeUtils.triangulateShape(ring.map(p=>new THREE.Vector2(...p)),[]))soffit.poly(f.map(i=>[ring[i][0],F.soffit,ring[i][1]] as V3),undefined,{facing:[0,-1,0],color:iron});
  fillRing(ring,F.soffit+F.deck,true,C(P.deck));
  // wave 35: the roof's top sheeted in the ironwork's shader (WAVERLEY_W35_ROOF): u metres along it, v the code plus 10 x the fraction across
  {const e0=ring[0],e1=ring[1],L=Math.hypot(e1[0]-e0[0],e1[1]-e0[1]),d:Pt=[(e1[0]-e0[0])/L,(e1[1]-e0[1])/L],al=(p:Pt)=>p[0]*d[0]+p[1]*d[1],ac=(p:Pt)=>p[0]*d[1]-p[1]*d[0];
   const a0=Math.min(...roofRing.map(al)),c0=Math.min(...roofRing.map(ac)),c1=Math.max(...roofRing.map(ac));
   for(const f of THREE.ShapeUtils.triangulateShape(roofRing.map(p=>new THREE.Vector2(...p)),[]))paint.poly(f.map(i=>[roofRing[i][0],eaves+.1,roofRing[i][1]] as V3),f.map(i=>[al(roofRing[i])-a0,W35_CODE.roof+10*(ac(roofRing[i])-c0)/(c1-c0)] as [number,number]),{facing:[0,1,0],color:C(P.roof)});}
  fillRing(roofRing,eaves,false,C(P.roof));
  for(let i=0;i<n;i++){
   const a=ring[i],b=ring[(i+1)%n],l=Math.hypot(b[0]-a[0],b[1]-a[1]),mid:Pt=[(a[0]+b[0])/2,(a[1]+b[1])/2],out:V3=unit([mid[0]-cx,0,mid[1]-cz]);
   const v=(p:Pt,y:number,o=0):V3=>[p[0]+out[0]*o,y,p[1]+out[2]*o];
   paint.poly([v(a,F.soffit),v(b,F.soffit),v(b,top),v(a,top)],undefined,{facing:out,color:C(P.infill)});
   paint.poly([v(a,top),v(b,top),v(b,eaves),v(a,eaves)],undefined,{facing:out,color:C(P.glass)});
   const ra=roofRing[i],rb=roofRing[(i+1)%n];paint.poly([[ra[0],eaves,ra[1]],[rb[0],eaves,rb[1]],[rb[0],eaves+.1,rb[1]],[ra[0],eaves+.1,ra[1]]],undefined,{facing:out,color:C(P.roof)});
   // no mullions on the edge that is the station roof's outline: it faces in under the roof, and they would stand proud into it
   if(l<.5||!!roof&&ringDist(mid,roof)<.1)continue;
   const side:V3=out,m=Math.max(1,Math.round(l/F.mullion)),P3=(t:number,y:number):V3=>{const q=lerp(a,b,(.12+(l-.24)*t)/l);return [q[0]+out[0]*.03,y,q[1]+out[2]*.03];};
   for(let j=0;j<=m;j++)beam(paint,P3(j/m,top),P3(j/m,eaves),side,.07,.09,iron);
   for(const y of [top+.04,eaves-.04,top+(eaves-top)*.55])beam(paint,P3(0,y),P3(1,y),side,.07,.07,iron);
   if(l>15){
    lattice(paint,[a[0]+out[0]*.15,a[1]+out[2]*.15],[b[0]+out[0]*.15,b[1]+out[2]*.15],F.soffit,F.girder,iron,Math.sign(-(b[1]-a[1])*out[0]+(b[0]-a[0])*out[2]));
    const k=Math.max(1,Math.round(l/F.columnEvery));for(let j=0;j<=k;j++){const p=lerp(a,b,j/k),q:Pt=[p[0]-out[0]*.4,p[1]-out[2]*.4];column(q);}
   }
  }
  plan.footprints.push(ring);
 }
 // The ramps.
 const halfW=R.carriageway/2+R.wall;
 let lampSide=1;
 for(const ramp of WAVERLEY_RAMPS){
  const slope=leave(ramp.slope,WAVERLEY_BRIDGE_RING),entry=slope.at(-1)!,L=lengthOf(slope);
  const head=input.bridgeDeck?input.bridgeDeck(slope[0]):floorAt(entry)+6,floor=ground.rangeUnder([[entry[0]-1,entry[1]-1],[entry[0]+1,entry[1]-1],[entry[0]+1,entry[1]+1],[entry[0]-1,entry[1]+1]],.5).min+.02;
  const yAt=(s:number)=>head+(floor-head)*Math.min(1,s/L),n=Math.max(1,Math.ceil(L/R.step)),sections:WaverleyRampSection[]=[];
  // a ramp whose line runs under the roof anywhere (the south ramp, under the roof's west extension) keeps its full width on the OSM line
  const roofed=Array.from({length:n+1},(_,k)=>at(slope,L*k/n).p).some(underRoof);
  for(let k=0;k<=n;k++){
   const s=L*k/n,{p,d}=at(slope,s),nl:Pt=[d[1],-d[0]];
   // the walls keep inside the roof's slot: of the open-sky stretches across the line (offsets o, + to the left), the one nearest the centre,
   // the full width where it fits, centred as near the OSM line as it allows; narrower where the slot is
   let left=halfW,right=halfW;
   if(roof&&!roofed){
    const free=(o:number)=>{const q:Pt=[p[0]+nl[0]*o,p[1]+nl[1]*o];return !underRoof(q)&&ringDist(q,roof)>=R.slotMargin&&trackDist(q)>=F.envelopeHalf+.3;},runs:[number,number][]=[];
    for(let o=-3*halfW,start:number|undefined;o<=3*halfW+1e-9;o+=.1){const f=free(o);if(f&&start===undefined)start=o;if((!f||o+.1>3*halfW)&&start!==undefined){runs.push([start,f?o:o-.1]);start=undefined;}}
    const near=runs.sort((a,b)=>Math.max(0,a[0],-a[1])-Math.max(0,b[0],-b[1]))[0];
    if(near){const w=Math.min(2*halfW,near[1]-near[0]),c=Math.max(near[0]+w/2,Math.min(near[1]-w/2,0));left=c+w/2;right=w/2-c;}
   }
   const y=yAt(s),edge=(o:number):Pt=>[p[0]+nl[0]*o,p[1]+nl[1]*o];
   // over a track: a deck on a fascia, no wall down to the ground
   let span=false;for(const [a,b]of tracks){for(let t=0;t<=1;t+=.1){const q=edge(left-(left+right)*t);if(segDist(q,a,b)<F.envelopeHalf+.3){span=true;break;}}if(span)break;}
   const foot=Math.min(floorAt(edge(left-R.wall/2)),floorAt(edge(-right+R.wall/2)))-.05;
   sections.push({s,centre:p,dir:d,left,right,y,foot,span});
  }
  plan.ramps.push({name:ramp.name,head,floor,sections,covered:ramp.covered});
  for(let k=1;k<sections.length;k++){
   const A=sections[k-1],B=sections[k],nA:Pt=[A.dir[1],-A.dir[0]],nB:Pt=[B.dir[1],-B.dir[0]];
   const pt=(S:WaverleyRampSection,n:Pt,o:number):Pt=>[S.centre[0]+n[0]*o,S.centre[1]+n[1]*o];
   const v=(p:Pt,y:number):V3=>[p[0],y,p[1]];
   const al=pt(A,nA,A.left-R.wall),ar=pt(A,nA,-A.right+R.wall),bl=pt(B,nB,B.left-R.wall),br=pt(B,nB,-B.right+R.wall);
   asphalt.poly([v(al,A.y),v(ar,A.y),v(br,B.y),v(bl,B.y)],[[al[0],al[1]],[ar[0],ar[1]],[br[0],br[1]],[bl[0],bl[1]]],{facing:[0,1,0]});
   // the walls: ashlar from the foot (or the fascia's underside over a track) to a stepped parapet, level along each step
   const span=A.span||B.span;
   for(const sgn of [1,-1]){
    const oa=sgn>0?A.left-R.wall/2:-A.right+R.wall/2,ob=sgn>0?B.left-R.wall/2:-B.right+R.wall/2,pa=pt(A,nA,oa),pb=pt(B,nB,ob);
    // under the roof (the south ramp's head, under the west extension) the parapet stops under the gutter girders
    const covered=[pa,pb,pt(A,nA,oa+R.wall),pt(B,nB,ob+R.wall),pt(A,nA,oa-R.wall),pt(B,nB,ob-R.wall)].some(q=>underRoof(q)||!!roof&&ringDist(q,roof)<.3);
    const crest=covered?Math.min(Math.max(A.y,B.y)+R.parapet,top-.15):Math.max(A.y,B.y)+R.parapet;
    const bottom=span?Math.min(A.y,B.y)-R.fascia:Math.min(A.foot,B.foot);
    // weathered buff ashlar (R-wv1-a3, R-wv2-b): a sooted plinth course, a string course at the deck line, a coping proud of both faces
    // the balustrade: the wall stops 0.22 m above the higher end of the step and balusters carry the coping (HES "stepped balustrade")
    const base=Math.max(A.y,B.y)+.22,balustrade=crest-base>.45,wallTop=balustrade?base:crest;
    if(wallTop-bottom>.05)stoneBox(stone,pa,pb,bottom,wallTop,R.wall/2,ASHLAR.face);
    if(balustrade){const l=Math.hypot(pb[0]-pa[0],pb[1]-pa[1]),m=Math.max(1,Math.round(l/R.baluster));
     stoneBox(stone,pa,pb,base-.08,base,R.wall/2+.04,ASHLAR.course);
     for(let j=0;j<m;j++){const c=lerp(pa,pb,(j+.5)/m),d=unit([pb[0]-pa[0],0,pb[1]-pa[1]]);
      stoneBox(stone,[c[0]-d[0]*.075,c[1]-d[2]*.075],[c[0]+d[0]*.075,c[1]+d[2]*.075],base,crest,.09,ASHLAR.pier);}}
    const plinthTop=Math.min(bottom+R.plinth,crest-.3);if(!span&&plinthTop-bottom>.2)stoneBox(stone,pa,pb,bottom,plinthTop,R.wall/2+.05,ASHLAR.soot);
    const deckLine=Math.min(A.y,B.y)-.1;if(deckLine-bottom>.6)stoneBox(stone,pa,pb,deckLine,deckLine+.16,R.wall/2+.05,ASHLAR.course);
    stoneBox(stone,pa,pb,crest,crest+.18,R.wall/2+.14,ASHLAR.coping);
    // the stepped balustrade's piers: one at every second step, standing above the coping with a cap
    if(k%2===0){const d=unit([pb[0]-pa[0],0,pb[1]-pa[1]]),q:Pt=[pa[0]+d[0]*.45,pa[1]+d[2]*.45],pierTop=covered?Math.min(crest+.5,top-.15):crest+.5;
     stoneBox(stone,pa,q,bottom,pierTop,R.wall/2+.16,ASHLAR.pier);stoneBox(stone,[pa[0]-d[0]*.08,pa[1]-d[2]*.08],[q[0]+d[0]*.08,q[1]+d[2]*.08],pierTop,pierTop+.14,R.wall/2+.24,ASHLAR.coping);
     // a lantern on every fourth step's pier (the lamp standards that fit under the roof: a 0.6 m bracket and a 0.6 m lantern), ASSUMED
     const lt=pierTop+.14,c:Pt=[(pa[0]+q[0])/2,(pa[1]+q[1])/2];
     if(k%4===0&&(!covered||lt+1.3<top-.05)){const col=C(P.lamp);revolve(paint,c[0],c[1],[[.06,lt],[.05,lt+.6]],6,col);
      obox(lanterns,[c[0],lt+.9,c[1]],[1,0,0],[0,1,0],[0,0,1],[.2,.3,.2]);revolve(paint,c[0],c[1],[[.28,lt+1.2],[0,lt+1.35]],4,col,Math.PI/4);plan.lamps.push([c[0],lt+.9,c[1]]);}}
   }
   if(span){const ul=pt(A,nA,A.left),ur=pt(A,nA,-A.right),vl=pt(B,nB,B.left),vr=pt(B,nB,-B.right),yA=A.y-R.fascia,yB=B.y-R.fascia;
    stone.poly([v(ul,yA),v(vl,yB),v(vr,yB),v(ur,yA)],[[0,0],[1,0],[1,1],[0,1]],{facing:[0,-1,0],color:ASHLAR.soot});}
  }
  // lamp standards on the parapet, alternate sides, only under the open sky
  for(let s=R.lampEvery/2;s<L-2;s+=R.lampEvery){
   const k=Math.round(s/L*(sections.length-1)),S=sections[k],n:Pt=[S.dir[1],-S.dir[0]],o=lampSide>0?S.left-R.wall/2:-S.right+R.wall/2,p:Pt=[S.centre[0]+n[0]*o,S.centre[1]+n[1]*o];
   lampSide=-lampSide;if(roof&&(underRoof(p)||ringDist(p,roof)<1.5))continue;
   const a=sections[Math.max(0,k-1)],b=sections[Math.min(sections.length-1,k+1)],base=Math.max(...[a,S,b].map(q=>q.y))+R.parapet+.12;
   const col=C(P.lamp);obox(paint,[p[0],base+.3,p[1]],[1,0,0],[0,1,0],[0,0,1],[.22,.3,.22],col);
   revolve(paint,p[0],p[1],[[.1,base+.6],[.07,base+.9],[.05,base+R.lampPost]],8,col);
   const ly=base+R.lampPost;obox(lanterns,[p[0],ly+R.lantern/2,p[1]],[1,0,0],[0,1,0],[0,0,1],[.18,R.lantern/2,.18]);
   revolve(paint,p[0],p[1],[[.26,ly+R.lantern],[0,ly+R.lantern+.25]],4,col,Math.PI/4);
   plan.lamps.push([p[0],ly+R.lantern/2,p[1]]);
  }
  // the covered end inside the station: the carriageway on the floor (the station's roof covers it)
  const [cl,cr]=offsets(ramp.covered,R.carriageway/2);
  for(let i=1;i<ramp.covered.length;i++){const q=(p:Pt):V3=>[p[0],floor,p[1]];asphalt.poly([q(cl[i-1]),q(cr[i-1]),q(cr[i]),q(cl[i])],[cl[i-1],cr[i-1],cr[i],cl[i]].map(p=>[p[0],p[1]] as [number,number]),{facing:[0,1,0]});
   // wave 5: a kerb along each edge, outside the carriageway
   const [kl,kr]=offsets(ramp.covered,R.carriageway/2+R.kerbWidth/2);
   for(const k of [kl,kr]){plan.kerbs.push([k[i-1],k[i]]);stoneBox(stone,k[i-1],k[i],floor-.05,floor+R.kerb,R.kerbWidth/2,ASHLAR.coping);}}
 }
 return {plan,paint,soffit,stone,asphalt,lanterns,balustrade,caseGlass};
}
/** The lanterns' glow at full night, linear. Wave 5 (fit-out p1 score: the deck lamps read cold white against wv1-d's warm globes): the
 *  wave-4 (3.0, 2.16, 1.26) clipped every channel through the filmic map to white (MEASURED sRGB 253, 251, 248 in wv-footbridge-p11
 *  night; (1.4, 0.82, 0.3) still gave 249, 242, 223 at the night exposure, about x3): a strong red, a quarter of it in green and a
 *  twenty-fifth in blue leave a warm yellow globe after the tone map. ASSUMED against R-wv1-d. */
export const WAVERLEY_LANTERN_GLOW=[1.5,.38,.06] as const;
/** Wave 5 night light on the bridges (fit-out p1 score: "the footbridge soffit is still near-black at night"; R-wv1-d: the balustrade glows
 *  warm in the deck lamps' light behind the dark lattice): emissive added at full night, linear, to the soffit (`soffit`, the lamps under it
 *  and the platforms' light thrown up) and to the balustrade (`balustrade`). ASSUMED against R-wv1-d; the night exposure is about x3, so
 *  the first try (soffit 0.11) lit the soffit a pale beige (MEASURED sRGB 156, 140, 119 where main is 19, 18, 15): now a dark warm grey. */
export const WAVERLEY_BRIDGE_NIGHT={soffit:[.014,.011,.008],balustrade:[.10,.05,.014]} as const;
/** Wave 30, S6 (station baselines 4a847bfc: s1 gap 1, "the side truss and soffit are one flat dark grey with a plain tan deck underside
 *  (wv-footbridge-p11 x 0-1280, y 140-345). d shows riveted members and a darker, ribbed soffit"). Shader only, no triangles:
 *  - `web`, `lit`: a lattice member's shadow line and lit lip (wave 35 draws them crisp, WAVERLEY_W35_TRUSS);
 *  - `rib`: the deck plate between the cross girders ribbed along the bridge every `rib` m (a stringer's lit face `ribTone[1]`, its shadow
 *    side `ribTone[0]`, the plate between at `plate`), faded to `plate` by `ribFade` metres a pixel across the bridge.
 *  Day and night alike (a surface's own colour). ASSUMED, R-wv1-d, R-wv1-b. */
export const WAVERLEY_W30_TRUSS={web:.55,lit:1.4,rib:.55,ribWidth:.16,ribTone:[.5,1.6] as readonly number[],plate:.78,ribFade:[.06,.14] as readonly number[]} as const;
/** Wave 35, S6 (both 27fa62cf station baselines: "the covered walkway roof is a blank slab", wv-roof-from-north-bridge x 0-555, y 520-620): the
 *  enclosed span's roof in sheet metal (R-wv1-a3's ribbed, stained platform and walkway roofs; sizes and tones ASSUMED): a standing seam every `seam` m, a lit
 *  upstand and its shadow; a capping along the middle, the two falls either side a little apart in tone (`falls`: west, east); a gutter
 *  `gutter` m wide along each long edge; each sheet its own tone within `sheet`; run-off stains and broad patches up to `stain` darker,
 *  browner toward the gutters. */
export const WAVERLEY_W35_ROOF={seam:.75,line:.05,shadow:.1,lit:1.3,dark:.62,falls:[1.06,.92] as const,cap:.24,gutter:.5,gutterTone:.42,sheet:.1,stain:.3} as const;
const glslF=(v:number)=>v.toFixed(3);
/** The footbridges' ironwork: the roof steel's paint (paintMaterial), the lattice members and plates finished as WAVERLEY_W35_TRUSS, the covered
 *  walkway's roof as WAVERLEY_W35_ROOF. */
export function footbridgeIronMaterial():THREE.MeshLambertMaterial{
 const m=paintMaterial(material('whiteSteel')),before=m.onBeforeCompile,key=m.customProgramCacheKey(),T=WAVERLEY_W30_TRUSS,W=WAVERLEY_W35_TRUSS,G=W.gusset,X=W.cross,R=WAVERLEY_W35_ROOF,P37=WAVERLEY_W37_PLATES,C37=WAVERLEY_W37_CASE,f=glslF;
 m.onBeforeCompile=(shader,renderer)=>{
  before.call(m,shader,renderer);
  shader.uniforms.uWinNight=windowNight;
  shader.vertexShader=shader.vertexShader.replace('#include <common>','#include <common>\nvarying vec2 vW30Truss;').replace('#include <uv_vertex>','#include <uv_vertex>\nvW30Truss = uv;');
  shader.fragmentShader=shader.fragmentShader.replace('#include <common>',`#include <common>
uniform float uWinNight;
varying vec2 vW30Truss;
float w35Hash( vec2 p ) { return fract( sin( dot( p, vec2( 127.1, 311.7 ) ) ) * 43758.5453 ); }
float w35Noise( vec2 p ) { vec2 i = floor( p ); vec2 q = fract( p ); q = q * q * ( 3.0 - 2.0 * q ); return mix( mix( w35Hash( i ), w35Hash( i + vec2( 1.0, 0.0 ) ), q.x ), mix( w35Hash( i + vec2( 0.0, 1.0 ) ), w35Hash( i + vec2( 1.0, 1.0 ) ), q.x ), q.y ); }
// a rivet head lit from above: p from its centre, up the face in y
float w35Rivet( vec2 p ) { float shade = 1.0 - smoothstep( ${f(W.rivet*.7)}, ${f(W.rivet*1.15)}, length( p - vec2( 0.0, ${f(-W.rivet*.6)} ) ) ); float head = 1.0 - smoothstep( ${f(W.rivet*.6)}, ${f(W.rivet)}, length( p ) ); return mix( mix( 1.0, ${f(W.rivetShade)}, shade ), ${f(W.rivetLift)}, head ); }
${waverleyW44PlateGlsl({codes:W35_CODE,slope:F.panel/(F.girder-2*F.chord),cross:X.half,plate:W.plate,web:T.web,rivetMix:P37.rivetMix,fade:W.fade})}`).replace('#include <emissivemap_fragment>',`#include <emissivemap_fragment>
// wave 37: the lift case's frame takes the lit cab's light after dark (WAVERLEY_W37_CASE.frameGlow), most at the cab's height
float w37Case = step( ${f(W37_CASE_CODE)}, vW30Truss.y ) * step( vW30Truss.y, ${f(W37_CASE_CODE+40)} );
float w37H = vW30Truss.y - ${f(W37_CASE_CODE)};
w37Case *= step( ${f(C37.glazed[0])}, w37H ) * step( w37H, ${f(C37.glazed[1])} ); // the glazed band only
totalEmissiveRadiance += vec3( ${WAVERLEY_CASE_INTERIOR.glow.map(f).join(', ')} ) * ${f(C37.frameGlow)} * w37Case * uWinNight * exp( - abs( w37H - ${f(C37.frameAt)} ) * ${f(C37.frameFall)} );
float w35Pu = fwidth( vW30Truss.x );
float w35Pv = fwidth( vW30Truss.y );
if ( vW30Truss.y >= 2.0 ) {
  float w30Tone = 1.0;
  if ( vW30Truss.y >= ${f(W35_CODE.roof)} ) {
    vec2 rp = vec2( vW30Truss.x, vW30Truss.y - ${f(W35_CODE.roof)} );
    float pu = max( w35Pu, 0.004 );
    float pv = max( w35Pv, 0.004 );
    float near = 1.0 - smoothstep( ${f(R.seam*.25)}, ${f(R.seam*.5)}, pu );
    float s = ( fract( rp.x / ${f(R.seam)} ) - 0.5 ) * ${f(R.seam)};
    float up = smoothstep( ${f(-R.line)} - pu, ${f(-R.line)} + pu, s ) * ( 1.0 - smoothstep( -pu * 0.5, pu * 0.5, s ) );
    float shade = smoothstep( -pu * 0.5, pu * 0.5, s ) * ( 1.0 - smoothstep( ${f(R.shadow)} - pu, ${f(R.shadow)} + pu, s ) );
    float edge = min( rp.y, 10.0 - rp.y );
    float sheetTone = 1.0 + ${f(R.sheet)} * ( 2.0 * w35Hash( vec2( floor( rp.x / ${f(R.seam)} ), step( 5.0, rp.y ) ) ) - 1.0 ) * near;
    float runoff = w35Noise( vec2( rp.x * 1.9, rp.y * 0.35 ) ) * ( 1.0 - smoothstep( 0.5, 4.5, edge ) );
    float patchy = smoothstep( 0.45, 0.8, w35Noise( rp * vec2( 0.23, 0.3 ) + 7.3 ) );
    float stain = clamp( 0.7 * runoff + 0.55 * patchy, 0.0, 1.0 );
    w30Tone = mix( ${f(R.falls[0])}, ${f(R.falls[1])}, smoothstep( 5.0 - pv, 5.0 + pv, rp.y ) ) * sheetTone * ( 1.0 - ${f(R.stain)} * stain );
    w30Tone *= mix( 1.0, ( 1.0 + ${f(R.lit-1)} * up ) * ( 1.0 - ${f(1-R.dark)} * shade ), near );
    float cap = 1.0 - smoothstep( ${f(R.cap)} - pv, ${f(R.cap)} + pv, abs( rp.y - 5.0 ) );
    float capShade = 1.0 - smoothstep( ${f(R.cap*.6)} - pv * 0.5, ${f(R.cap*.6)} + pv * 0.5, abs( rp.y - 5.0 - ${f(R.cap*1.6)} ) );
    w30Tone = mix( w30Tone * ( 1.0 - 0.35 * capShade ), 1.22, cap );
    float gutter = ( 1.0 - smoothstep( ${f(R.gutter)} - pv, ${f(R.gutter)} + pv, edge ) ) * smoothstep( 0.1, 0.1 + pv, edge );
    w30Tone = mix( w30Tone, ${f(R.gutterTone)}, gutter );
    diffuseColor.rgb *= mix( vec3( 1.0 ), vec3( 1.06, 0.99, 0.9 ), stain * 0.8 );
  } else if ( vW30Truss.y >= ${f(W37_CASE_CODE)} ) {
  } else if ( vW30Truss.y >= 100.0 && vW30Truss.x >= ${f(WAVERLEY_W44_PLATE_U.base-1)} ) {
    w30Tone = w44Plate( vW30Truss, w35Pu, w35Pv );
  } else if ( vW30Truss.y >= 100.0 ) {
    float code = floor( vW30Truss.y );
    vec2 gp = vec2( vW30Truss.x - 0.5, vW30Truss.y - code );
    float k = 1.0 - smoothstep( ${f(W.fade[0])}, ${f(W.fade[1])}, max( w35Pu, w35Pv ) );
    float e = 0.0;
    float rivet = 1.0;
    if ( code > ${f(W35_CODE.cross-.5)} ) {
      gp.y -= ${f(X.half)};
      e = ${f(X.half)} - max( abs( gp.x ), abs( gp.y ) );
      rivet = mix( 1.0, w35Rivet( vec2( abs( gp.x ) - ${f(X.half*.52)}, gp.y - sign( gp.y ) * ${f(X.half*.52)} ) ), ${f(P37.rivetMix)} );
    } else {
      float upper = step( ${f(W35_CODE.upper-.5)}, code );
      float wide = mix( ${f(G.foot)}, ${f(G.head)}, gp.y / ${f(G.rise)} );
      e = min( ( wide - abs( gp.x ) ) * ${f(G.rise/Math.hypot(G.rise,G.foot-G.head))}, ${f(G.rise)} - gp.y );
      float row = floor( gp.y / ${f(P37.row)} );
      vec2 c = vec2( ( floor( abs( gp.x ) / ${f(P37.col)} ) + 0.5 ) * ${f(P37.col)}, ( row + 0.5 ) * ${f(P37.row)} );
      float fits = step( c.x + 0.03, mix( ${f(G.foot)}, ${f(G.head)}, c.y / ${f(G.rise)} ) );
      rivet = mix( 1.0, w35Rivet( vec2( abs( gp.x ) - c.x, ( gp.y - c.y ) * ( 1.0 - 2.0 * upper ) ) ), fits * ${f(P37.rivetMix)} );
    }
    w30Tone = ${f(W.plate)} * mix( 1.0, rivet * mix( ${f(T.web)}, 1.0, smoothstep( 0.008, 0.022, e ) ), k );
  } else {
    float w30W = floor( vW30Truss.y ) * 0.01;
    float a = fract( vW30Truss.y );
    float soft = clamp( w35Pv, 0.02, 0.3 );
    float k = 1.0 - smoothstep( 0.15, 0.35, w35Pv );
    if ( w30W > 0.18 ) {
      float h = a * w30W;
      float hs = soft * w30W * 0.5;
      float top = smoothstep( w30W - ${f(W.flange)} - hs, w30W - ${f(W.flange)} + hs, h );
      float under = smoothstep( w30W - ${f(W.flange+.022)} - hs, w30W - ${f(W.flange+.022)} + hs, h ) * ( 1.0 - top );
      float foot = 1.0 - smoothstep( ${f(W.flange)} - hs, ${f(W.flange)} + hs, h );
      float over = ( 1.0 - smoothstep( ${f(W.flange+.016)} - hs, ${f(W.flange+.016)} + hs, h ) ) * ( 1.0 - foot );
      float q = ( fract( vW30Truss.x / ${f(F.panel)} + 0.5 ) - 0.5 ) * ${f(F.panel)};
      float kr = 1.0 - smoothstep( ${f(W.fade[0])}, ${f(W.fade[1])}, w35Pu );
      float cover = 1.0 - smoothstep( ${f(W.cover)} - w35Pu, ${f(W.cover)} + w35Pu, abs( q ) );
      float joint = 1.0 - smoothstep( 0.006, 0.006 + max( w35Pu, 0.012 ), abs( abs( q ) - ${f(W.cover)} ) );
      float pitch = abs( q ) < ${f(W.cover)} ? 0.1 : 0.2;
      vec2 rp = vec2( ( fract( vW30Truss.x / pitch + 0.5 ) - 0.5 ) * pitch, abs( h - 0.5 * w30W ) - 0.027 );
      rp.y *= sign( h - 0.5 * w30W );
      float web = mix( ${f(W.web)}, ${f(W.plate)}, cover ) * mix( 1.0, ${f(T.web)}, joint * kr ) * mix( 1.0, w35Rivet( rp ), kr );
      w30Tone = mix( web, ${f(T.lit)}, top );
      w30Tone = mix( w30Tone, 1.15, foot );
      w30Tone *= 1.0 - ${f(1-T.web)} * under;
      w30Tone *= 1.0 - ${f((1-T.web)*.7)} * over;
    } else {
      float lip = smoothstep( ${f(1-W.lip)} - soft * 0.5, ${f(1-W.lip)} + soft * 0.5, a );
      float line = smoothstep( ${f(1-W.lip*1.7)} - soft * 0.5, ${f(1-W.lip*1.7)} + soft * 0.5, a ) * ( 1.0 - lip );
      w30Tone = mix( ${f(W.web)}, ${f(T.lit)}, lip ) * ( 1.0 - ${f(1-T.web)} * line );
    }
    w30Tone = mix( 1.0, w30Tone, k );
  }
  diffuseColor.rgb *= w30Tone;
  totalEmissiveRadiance *= w30Tone;
}`);
 };
 m.customProgramCacheKey=()=>key+'+waverley-footbridge-ironwork-w44';
 return m;
}
/** The deck soffit's paint: the ironwork's own (paintMaterial over whiteSteel, vertex colour P.iron), and a warm lift after dark (WAVERLEY_BRIDGE_NIGHT).
 *  Wave 30: the deck plate between the cross girders ribbed and darkened (WAVERLEY_W30_TRUSS rib, plate). */
export function soffitMaterial():THREE.MeshLambertMaterial{
 const m=paintMaterial(material('whiteSteel')),before=m.onBeforeCompile,key=m.customProgramCacheKey(),T=WAVERLEY_W30_TRUSS;
 m.onBeforeCompile=(shader,renderer)=>{
  before.call(m,shader,renderer);
  shader.uniforms.uWinNight=windowNight;
  shader.vertexShader=shader.vertexShader.replace('#include <common>','#include <common>\nvarying vec2 vW30Plate;').replace('#include <uv_vertex>','#include <uv_vertex>\nvW30Plate = uv;');
  shader.fragmentShader=shader.fragmentShader.replace('#include <common>','#include <common>\nuniform float uWinNight;\nvarying vec2 vW30Plate;').replace('#include <emissivemap_fragment>',
   `#include <emissivemap_fragment>\ntotalEmissiveRadiance += vec3( ${WAVERLEY_BRIDGE_NIGHT.soffit.map(v=>v.toFixed(3)).join(', ')} ) * uWinNight;
float w30Px = fwidth( vW30Plate.y );
if ( vW30Plate.y >= 2.0 ) {
  float w30S = fract( ( vW30Plate.y - 2.0 ) / ${glslF(T.rib)} ) * ${glslF(T.rib)};
  float w30Lit = smoothstep( 0.0, 0.03, w30S ) * ( 1.0 - smoothstep( ${glslF(T.ribWidth*.5)}, ${glslF(T.ribWidth*.5+.03)}, w30S ) );
  float w30Dark = smoothstep( ${glslF(T.ribWidth*.5)}, ${glslF(T.ribWidth*.5+.03)}, w30S ) * ( 1.0 - smoothstep( ${glslF(T.ribWidth)}, ${glslF(T.ribWidth+.03)}, w30S ) );
  float w30Tone = ${glslF(T.plate)} * mix( 1.0, ${glslF(T.ribTone[1]!)} * w30Lit + ${glslF(T.ribTone[0]!)} * w30Dark + ( 1.0 - w30Lit - w30Dark ), 1.0 - smoothstep( ${glslF(T.ribFade[0]!)}, ${glslF(T.ribFade[1]!)}, w30Px ) );
  diffuseColor.rgb *= w30Tone;
  totalEmissiveRadiance *= w30Tone;
}`);
 };
 m.customProgramCacheKey=()=>key+'+waverley-footbridge-soffit-night+w30-ribs';
 return m;
}
/** Wave 35, night (both 27fa62cf station baselines: "the balustrade is one uniform amber", wv-footbridge-p11 x 0-1280, y 185-265): the balustrade's
 *  warm light graded to the deck lamps: `floor` of it between them, `peak` more at a lamp, falling as 1 / (1 + d^2 / `reach`) with the distance
 *  d (m) along the railing and up it from the lamp (`lampY` m over the deck). A spur's railing, with no lamps, keeps `floor`. ASSUMED, R-wv1-d. */
export const WAVERLEY_W35_LAMPLIGHT={floor:.2,peak:1.25,reach:.6,lampY:F.girder-F.deck-F.chord-F.lampDrop-F.globe} as const;
/** The balustrade: the cut-out pattern on dark iron, both sides, the paint's emissive floor, and the deck lamps' warm light on it after dark. */
export function balustradeMaterial():THREE.MeshLambertMaterial{
 const m=new THREE.MeshLambertMaterial({color:P.balustrade,emissive:0x1c1e20,map:waverleyBalustradeTexture(),alphaTest:.5,side:THREE.DoubleSide}),L=WAVERLEY_W35_LAMPLIGHT;
 m.onBeforeCompile=shader=>{
  shader.uniforms.uWinNight=windowNight;
  shader.fragmentShader=shader.fragmentShader.replace('#include <common>','#include <common>\nuniform float uWinNight;').replace('#include <emissivemap_fragment>',
   `#include <emissivemap_fragment>
float w35Lamp = ${glslF(L.floor)};
#ifdef USE_MAP
if ( vMapUv.x >= 0.0 ) {
  vec2 w35D = vec2( ( fract( vMapUv.x * ${glslF(F.bay)} / ${glslF(F.deckLampEvery)} ) - 0.5 ) * ${glslF(F.deckLampEvery)}, vMapUv.y * ${glslF(F.balustrade)} - ${glslF(L.lampY)} );
  w35Lamp += ${glslF(L.peak)} / ( 1.0 + dot( w35D, w35D ) / ${glslF(L.reach)} );
}
#endif
totalEmissiveRadiance += vec3( ${WAVERLEY_BRIDGE_NIGHT.balustrade.map(v=>v.toFixed(3)).join(', ')} ) * uWinNight * w35Lamp;`);
 };
 m.customProgramCacheKey=()=>'waverley-footbridge-balustrade-night-w35';
 return m;
}
/** Wave 5 ramps (w5 bridges p1 / fitout p1 scores: from the Mound eye the ramps read as plain tan walls; R-wv2-b, HES "ashlar retaining
 *  walls"): the walls' ashlar drawn coursed in the material, no geometry: on every vertical face a dark bed joint every `course` m of height
 *  and perpends every `block` m along the face, staggered half a block a course, `joint` m wide, darkening to `shade`; each course a touch
 *  lighter or darker than the next (`tone`, alternately), as weathered rusticated ashlar reads at distance. A joint thinner than a pixel
 *  is blurred over the pixel (fwidth), and once a pixel covers more than `fade` m (half a course) the joints fade out, so they do not
 *  shimmer; at the Mound eye (about 0.09 m a pixel at the ramps) they still draw. Course 0.6 m and block 1.2 m are the stone texture's own (materials.ts stone tile);
 *  joint, shade and tone ASSUMED against R-wv2-b. */
export const WAVERLEY_RAMP_ASHLAR={course:.6,block:1.2,joint:.08,shade:.5,tone:.07,fade:[.16,.3],
 /** Wave 5 ramps pass 2 (w5 ramps p1 score: the wall tiled like wallpaper; at night the joint grid read more than an unlit wall shows):
  *  each block its own length (perpends jittered by up to `jitter` m) and tone (up to `blockTone` either way), by a hash of its course
  *  and number; the joints eased to `easeFar` of their darkness once a pixel covers `ease` m, and by `night` of it after dark
  *  (windowNight). ASSUMED against R-wv2-b; the course height stays 0.6 m (no source). */
 jitter:.2,blockTone:.08,ease:[.03,.12],easeFar:.5,night:.65} as const;
/** The ramp walls' stone: the shared stone texture (its own warm average 0xa99a7c divided out, so the colour is ASHLAR's vertex colour)
 *  with the coursing of WAVERLEY_RAMP_ASHLAR. */
export function ashlarMaterial():THREE.MeshLambertMaterial{
 const m=material('stone').clone() as THREE.MeshLambertMaterial,avg=new THREE.Color(0xa99a7c),A=WAVERLEY_RAMP_ASHLAR;m.vertexColors=true;m.color.setRGB(1/avg.r,1/avg.g,1/avg.b);
 const before=m.onBeforeCompile,key=m.customProgramCacheKey(),f=(v:number)=>v.toFixed(3);
 m.onBeforeCompile=(shader,renderer)=>{
  before.call(m,shader,renderer);
  shader.uniforms.uAshlarNight=windowNight;
  shader.fragmentShader=shader.fragmentShader.replace('#include <common>','#include <common>\nuniform float uAshlarNight;\nfloat ashlarHash( vec2 p ) { return fract( sin( dot( p, vec2( 127.1, 311.7 ) ) ) * 43758.5453 ); }').replace('#include <map_fragment>',`#include <map_fragment>
// waverley-ramp-ashlar-begin
#ifdef USE_MAP
{
  vec3 ashlarWorld = cameraPosition - vViewPosition * mat3( viewMatrix );
  vec3 ashlarN = normalize( cross( dFdx( ashlarWorld ), dFdy( ashlarWorld ) ) );
  if ( abs( ashlarN.y ) < 0.5 ) {
    float rows = ashlarWorld.y / ${f(A.course)};
    float row = floor( rows );
    // metres along the face, staggered half a block a course; each perpend k sits at k * block + jitter (per course and block)
    float a = vMapUv.x * 2.0 + 0.5 * ${f(A.block)} * mod( row, 2.0 );
    float k = floor( a / ${f(A.block)} );
    float bk = k * ${f(A.block)} + ${f(A.jitter)} * ( 2.0 * ashlarHash( vec2( row, k ) ) - 1.0 );
    float k0 = a < bk ? k - 1.0 : k;
    float b0 = k0 * ${f(A.block)} + ${f(A.jitter)} * ( 2.0 * ashlarHash( vec2( row, k0 ) ) - 1.0 );
    float b1 = ( k0 + 1.0 ) * ${f(A.block)} + ${f(A.jitter)} * ( 2.0 * ashlarHash( vec2( row, k0 + 1.0 ) ) - 1.0 );
    vec2 edge = vec2( min( a - b0, b1 - a ), min( fract( rows ), 1.0 - fract( rows ) ) * ${f(A.course)} );
    vec2 fw = max( vec2( fwidth( a ), fwidth( rows ) * ${f(A.course)} ), vec2( 1e-4 ) );
    vec2 line = ( 1.0 - smoothstep( vec2( ${f(A.joint/2)} ) - fw, vec2( ${f(A.joint/2)} ) + fw, edge ) ) * ( 1.0 - smoothstep( vec2( ${f(A.fade[0])} ), vec2( ${f(A.fade[1])} ), fw ) );
    // ease the joints with distance (a pixel over ease[0] m keeps easeFar of their darkness) and after dark (night of it)
    float strength = mix( 1.0, ${f(A.easeFar)}, smoothstep( ${f(A.ease[0])}, ${f(A.ease[1])}, max( fw.x, fw.y ) ) ) * ( 1.0 - ${f(A.night)} * uAshlarNight );
    float joint = max( line.x, line.y ) * strength;
    float blockTone = 1.0 + ${f(A.blockTone)} * ( 2.0 * ashlarHash( vec2( row + 17.0, k0 ) ) - 1.0 );
    diffuseColor.rgb *= ( 1.0 + ${f(A.tone)} * ( mod( row, 2.0 ) * 2.0 - 1.0 ) ) * blockTone * mix( 1.0, ${f(A.shade)}, joint );
  }
}
#endif
// waverley-ramp-ashlar-end`);
 };
 m.customProgramCacheKey=()=>key+'+waverley-ramp-ashlar';
 return m;
}
/** Wave 11: a round glass globe of radius `r` centred at (x, y, z): revolved through WAVERLEY_FOOTBRIDGE.globeRings, its normals radial. */
export function roundGlobe(b:Batch,x:number,y:number,z:number,r:number):void{
 const F=WAVERLEY_FOOTBRIDGE,k=b.normals.length;
 revolve(b,x,z,F.globeRings.map(a=>{const t=a*Math.PI/180;return [Math.abs(a)===90?0:r*Math.cos(t),y+r*Math.sin(t)] as [number,number];}),F.lampSides);
 for(let i=k;i<b.normals.length;i+=3){const dx=b.positions[i]-x,dy=b.positions[i+1]-y,dz=b.positions[i+2]-z,l=Math.hypot(dx,dy,dz)||1;b.normals[i]=dx/l;b.normals[i+1]=dy/l;b.normals[i+2]=dz/l;}
}
/** Wave 11: the lanterns' own light by day (pale glass lit through), linear; replaced by the night glow after dark. ASSUMED. */
export const WAVERLEY_LANTERN_DAY=0x4a4740;
/** The lanterns' glass: pale by day, a modest warm glow after dark (windowNight, the lamps' own ramp, as the platform blades use). */
export function lanternMaterial():THREE.MeshLambertMaterial{
 const m=new THREE.MeshLambertMaterial({color:0xf3ecdc,emissive:WAVERLEY_LANTERN_DAY});
 m.onBeforeCompile=shader=>{
  shader.uniforms.uWinNight=windowNight;
  shader.fragmentShader=shader.fragmentShader.replace('#include <common>','#include <common>\nuniform float uWinNight;').replace('#include <emissivemap_fragment>',
   `#include <emissivemap_fragment>\ntotalEmissiveRadiance = max( totalEmissiveRadiance, vec3( ${WAVERLEY_LANTERN_GLOW.map(v=>v.toFixed(3)).join(', ')} ) * uWinNight );`);
 };
 m.customProgramCacheKey=()=>'waverley-ramp-lantern-night';
 return m;
}
/** Wave 23 (station baselines d752f33c s2, wv-footbridge-p11: "the lift or kiosk glass at x 100-330, y 320-580 is an unlit mid blue-grey
 *  with no interior light"): the lift cases' glass lit from inside after dark, emissive added at full night (windowNight), linear. By day
 *  uWinNight is 0 and the glass is the paint's own (paintMaterial, vertex colour P.caseGlass).
 *  Pass 3 (w23 footbridge p1 cmp score: "a flat emissive card", one RGB a face): the light is drawn as an interior seen through the glass,
 *  per pixel from the faces' UVs (shaftCase): a lit cab `cab` m tall, brightest at its floor and falling to `cabTop` of that at its roof,
 *  then a dark cab roof band and the shaft above it, lit only by a little spill falling off at `shaftFall` a metre; two guide rails at
 *  `rails` across each face, `railWidth`, darkening by `railDark`; the centre mullion's shadow cast inside at `mullionShadow` across,
 *  darkening by `mullionDark`; each pane (a face's half, below or above the transom `transom` m up) its own strength within `paneVary`.
 *  `glow` is the cab floor's colour at full night, in the balustrade's warm family (WAVERLEY_BRIDGE_NIGHT.balustrade, R-wv1-d), more
 *  saturated than pass 2's 0.08, 0.064, 0.034 (MEASURED a flat beige 140, 132, 115). ASSUMED: no photo shows a Waverley lift case after dark. */
// Wave 26 (station baselines f3184577 s1/s2, wv-footbridge-p11 night x 100-320, y 450-580: "an orange-to-violet dusk-sky gradient - a
// stray environment reflection inside a roofed station at 22:00"): the shaft's glow 0.03 (was 0.12), so the warm light stops at the cab's
// roof instead of fading up the blue glass into violet. ASSUMED.
export const WAVERLEY_CASE_INTERIOR={glow:[.2,.088,.022] as readonly number[],cab:2.4,cabTop:.45,roofBand:.18,shaftGlow:.03,shaftFall:1.1,
 rails:[.17,.83] as readonly number[],railWidth:.025,railDark:.55,mullionShadow:.57,mullionDark:.45,transom:3.1,paneVary:.3} as const;
export const WAVERLEY_CASE_GLASS_NIGHT=WAVERLEY_CASE_INTERIOR.glow;
/** Wave 26: after dark the glass's own (diffuse) colour is drawn `grey` of the way to its own luminance and falls to `glass` of it at full
 *  night, so above the lit cab it reads as a dim neutral blue-grey pane, not a pale sky-blue one; gated on uWinNight, so by day nothing
 *  changes. Pass 2 (w26 hall p1 cmp score: at 0.18 the upper glass was a near-black slab, luma 23-28 against bars of 20-22): 0.8, for
 *  luma about 38-48 by the backdrop's 48 and 15 or more over the bars. ASSUMED. */
export const WAVERLEY_W26_CASE_NIGHT={glass:.8,grey:.4} as const;
/** Wave 27 (station baseline 1abe832f s2 S6 2, wv-footbridge-p11 night x 100-320, y 490: "each pane is one flat fill, and the warm
 *  cab band has a hard top edge"): after dark only, the cab's light fades out over `cabSoft` m under its roof (was a 0.1 m step) and the
 *  dark roof band's edges soften over `roofSoft` m; and each pane (below or above the transom) shaded from `pane[0]` of its colour at
 *  its foot to `pane[1]` at its head (pass 2, own hall1 capture: 1.14 to 0.92 moved the upper panes only 2-3 levels), a vertical gradient, so the glass reads as glass, not paint. ASSUMED.
 *  Wave 35 (both 27fa62cf baselines: "hard glow cut-off", lift x 100-320, y 480-575): `cabSoft` 0.45 -> 1, the light dying up the whole car. */
export const WAVERLEY_W27_CASE_NIGHT={cabSoft:1,roofSoft:.1,pane:[1.3,.82] as readonly number[]} as const;
/** Wave 35, S6 (both 27fa62cf station baselines: "the lift is an opaque two-tone box", wv-footbridge-p11 x 70-340, y 315-660): what stands behind the
 *  glass, traced per pixel through each pane from its UVs (no triangles, no loop), metres: the lift car (half-width `car`, its roof `carTop` up, a pair of
 *  glazed doors) `carIn` behind the glass; guide rails at `rail` either side and the hoist ropes over the car; and the case's far glazing, its
 *  posts, mullion and transom moving with the eye. Tones are shares of the glass's own colour; all ASSUMED (no photo shows a Waverley lift case close to). */
export const WAVERLEY_W35_CASE={half:F.shaftHalf-.06,car:.82,carIn:.3,carTop:2.55,rail:.98,far:[.5,.95] as const,carTone:.22,carSide:.12,window:.8,frame:[.05,.11,.08] as const,steel:.12,sheen:.1,
 /** By day the pane is lit `even` of the way as if it faced up: what shows through it stands in the shed's light, not on the pane, so a shaded and a
  *  sunlit face show the same room (own fb1 capture: one face 60 luma, the next 175, still two-tone). */
 even:.55} as const;
/** Wave 37, S6 (both af54d1be station baselines, gap 3: "the lift is pale flat panes round a ghostly box", wv-footbridge-p11 x 70-340, y 315-660;
 *  "at night its glow stops at a hard edge", x 100-320, y 480-575). By day: the shaft behind the glass darker (`far`, wave 35's 0.5-0.95),
 *  so the panes read as glass onto a dim shaft and not a pale fill; the car a solid dark body (`carTone`, `carSide`) with its lit
 *  interior seen through its door panes (`carLit`, linear, the light a lift car keeps on all day, graded `carLitGrade` from the pane's
 *  foot to its head under the car's ceiling light; pass 2, own fb1 capture: one flat white 0.42 read as cut-out cards), and the roof's sheen on the panes graded
 *  from `sheen[0]` at the dado to `sheen[1]` at the head. After dark: the car's lit panes `paneGlow` (1.3 before) against `frameGlow0`
 *  round them (0.4-0.45), a softer step; and the cab's light caught on the case's own frame, dado and posts (`frameGlow` of the cab's
 *  colour at `frameAt` m up, falling `frameFall` a metre either way), so the glow does not stop dead at the glass's edge. ASSUMED.
 *  Pass 2 (own fb1 capture, day lift glass median 118, p90 175, base 148/199: still pale; night frame lit orange to its head at 0.45, 0.7):
 *  `far` 0.26-0.5 -> 0.14-0.3, `sheen` 0.06-0.2 -> 0.04-0.13, `frameGlow` 0.12 falling 1.4 a metre.
 *  Pass 3 (w37 footbridge p1 cmp score: "the car fronts are flat white slabs by day", x 136-286, y 515-577): the door panes in the car's
 *  own tone, `paneDay` from their foot (the back wall's shade) to their head, lit faintly (`carLit` 0.2 -> 0.07) with the car's
 *  ceiling light a strip `ceiling` x as bright along each pane's head; the frame's night light kept to the glazed band `glazed` (m over the case floor). */
export const WAVERLEY_W37_CASE={far:[.14,.3] as const,carTone:.1,carSide:.07,carLit:[.07,.065,.055] as const,carLitGrade:[.55,1.15] as const,paneDay:[.17,.3] as const,ceiling:2.2,glazed:[1.1,3.6] as const,sheen:[.04,.13] as const,paneGlow:1.15,frameGlow0:.55,frameGlow:.12,frameAt:1.6,frameFall:1.4} as const;
export function caseGlassMaterial():THREE.MeshLambertMaterial{
 const m=paintMaterial(material('whiteSteel')),before=m.onBeforeCompile,key=m.customProgramCacheKey(),I=WAVERLEY_CASE_INTERIOR,V=WAVERLEY_W35_CASE,V37=WAVERLEY_W37_CASE,f=(v:number)=>v.toFixed(3);
 m.onBeforeCompile=(shader,renderer)=>{
  before.call(m,shader,renderer);
  shader.uniforms.uWinNight=windowNight;
  shader.vertexShader=shader.vertexShader.replace('#include <common>','#include <common>\nvarying vec2 vCaseUv;').replace('#include <uv_vertex>','#include <uv_vertex>\nvCaseUv = uv;');
  shader.fragmentShader=shader.fragmentShader.replace('#include <common>','#include <common>\nuniform float uWinNight;\nvarying vec2 vCaseUv;\nfloat caseBar( float x, float w ) { return 1.0 - smoothstep( w - 0.015, w + 0.015, abs( x ) ); }').replace('#include <emissivemap_fragment>',
   `#include <emissivemap_fragment>
normal = normalize( mix( normal, ( viewMatrix * vec4( 0.0, 1.0, 0.0, 0.0 ) ).xyz, ${f(V.even)} * ( 1.0 - uWinNight ) ) ); // wave 35: the panes lit alike by day
// waverley-case-view-begin
float viewFace = mod( floor( vCaseUv.x ), 4.0 );
vec2 viewN = viewFace < 0.5 ? vec2( 1.0, 0.0 ) : viewFace < 1.5 ? vec2( 0.0, 1.0 ) : viewFace < 2.5 ? vec2( -1.0, 0.0 ) : vec2( 0.0, -1.0 );
vec3 viewRay = - vViewPosition * mat3( viewMatrix );
float viewIn = max( - dot( viewRay.xz, viewN ), 0.05 * length( viewRay ) );
float viewS = dot( viewRay.xz, vec2( - viewN.y, viewN.x ) ) / viewIn;
float viewUp = viewRay.y / viewIn;
float viewA = ( fract( vCaseUv.x ) / 0.999 * 2.0 - 1.0 ) * ${f(V.half)};
float viewH = floor( vCaseUv.x / 4.0 ) / 10.0;
// the far pane, or the side pane the ray meets first
float viewSign = viewS < 0.0 ? -1.0 : 1.0;
float viewFar = ${f(2*V.half)};
float viewSide = ( viewSign * ${f(V.half)} - viewA ) / ( viewSign * max( abs( viewS ), 0.001 ) );
float viewD = min( viewFar, viewSide );
float viewB = viewSide < viewFar ? viewSide - ${f(V.half)} : viewA + viewS * viewFar;
float viewY = vCaseUv.y + viewUp * viewD;
float viewFrame = max( max( caseBar( viewB, 0.05 ), smoothstep( ${f(V.half-.16)}, ${f(V.half-.12)}, abs( viewB ) ) ), max( caseBar( viewY - ${f(I.transom)}, 0.06 ), max( 1.0 - smoothstep( 1.1, 1.14, viewY ), smoothstep( viewH - 0.54, viewH - 0.5, viewY ) ) ) );
vec3 viewTone = mix( vec3( mix( ${f(V37.far[0])}, ${f(V37.far[1])}, smoothstep( 1.0, 4.5, viewY ) ) ), vec3( ${V.frame.map(f).join(', ')} ), viewFrame );
// the rails and ropes, half way in
float viewM = viewA + viewS * ${f(V.half)};
float viewMy = vCaseUv.y + viewUp * ${f(V.half)};
float viewSteel = max( caseBar( abs( viewM ) - ${f(V.rail)}, 0.035 ), caseBar( abs( viewM ) - 0.07, 0.016 ) * step( ${f(V.carTop)}, viewMy ) );
viewTone = mix( viewTone, vec3( ${f(V.steel)} ), viewSteel );
// the car: its near face, or the side the ray meets
float viewC = viewA + viewS * ${f(V.carIn)};
float viewCy = vCaseUv.y + viewUp * ${f(V.carIn)};
float viewK = ( - viewSign * ${f(V.car)} - viewA ) / ( viewSign * max( abs( viewS ), 0.001 ) );
float viewKy = vCaseUv.y + viewUp * viewK;
float carSide = step( ${f(V.car)}, - viewSign * viewC ) * step( viewK, ${f(2*V.half-V.carIn)} ) * ( 1.0 - smoothstep( ${f(V.carTop-.02)}, ${f(V.carTop+.02)}, viewKy ) );
float carFace = ( 1.0 - smoothstep( ${f(V.car-.015)}, ${f(V.car+.015)}, abs( viewC ) ) ) * ( 1.0 - smoothstep( ${f(V.carTop-.02)}, ${f(V.carTop+.02)}, viewCy ) );
float carPane = caseBar( abs( viewC ) - 0.39, 0.27 ) * caseBar( viewCy - 1.6, 0.46 );
float carLine = max( caseBar( viewC, 0.012 ), caseBar( viewCy - ${f(V.carTop-.09)}, 0.02 ) );
vec3 carTone = vec3( mix( mix( ${f(V37.carTone)}, mix( ${f(V37.paneDay[0])}, ${f(V37.paneDay[1])}, smoothstep( 1.2, 1.9, viewCy ) ), carPane ), 0.05, carLine ) );
viewTone = mix( viewTone, vec3( ${f(V37.carSide)} ), carSide );
viewTone = mix( viewTone, carTone, carFace );
// far off the detail goes to its mean; a soft sheen of the roof's light lies over it, stronger up the pane and toward grazing
float viewNear = 1.0 - smoothstep( 0.04, 0.1, fwidth( vCaseUv.y ) );
viewTone = mix( vec3( 0.62 ), viewTone, viewNear );
float viewSheen = mix( ${f(V37.sheen[0])}, ${f(V37.sheen[1])}, smoothstep( 1.1, viewH, vCaseUv.y ) ) + 0.3 * pow( 1.0 - viewIn / length( viewRay ), 4.0 );
diffuseColor.rgb *= viewTone + viewSheen;
float viewGlow = mix( 1.0, mix( ${f(V37.frameGlow0)}, mix( ${f(V37.frameGlow0)}, ${f(V37.paneGlow)}, carPane ), carFace ), viewNear );
float viewCarLit = carPane * carFace * viewNear * ( mix( ${f(V37.carLitGrade[0])}, ${f(V37.carLitGrade[1])}, smoothstep( 1.2, 2.3, viewCy ) ) + ${f(V37.ceiling)} * smoothstep( 1.95, 2.02, viewCy ) );
// waverley-case-view-end
totalEmissiveRadiance += vec3( ${V37.carLit.map(f).join(', ')} ) * viewCarLit * ( 1.0 - uWinNight ); // wave 37: the car lit inside by day
// waverley-case-interior-begin
if ( uWinNight > 0.003 ) {
  float caseFace = mod( floor( vCaseUv.x ), 4.0 );
  float caseH = floor( vCaseUv.x / 4.0 ) / 10.0;
  float caseT = fract( vCaseUv.x );
  float caseY = vCaseUv.y;
  float inCab = 1.0 - smoothstep( ${f(I.cab-WAVERLEY_W27_CASE_NIGHT.cabSoft)}, ${f(I.cab+.05)}, caseY );
  float cabLight = mix( 1.0, ${f(I.cabTop)}, clamp( ( caseY - 1.0 ) / ${f(I.cab-1)}, 0.0, 1.0 ) );
  float roofBand = smoothstep( ${f(I.cab-.04)}, ${f(I.cab+WAVERLEY_W27_CASE_NIGHT.roofSoft)}, caseY ) * ( 1.0 - smoothstep( ${f(I.cab+I.roofBand-WAVERLEY_W27_CASE_NIGHT.roofSoft)}, ${f(I.cab+I.roofBand+.04)}, caseY ) );
  float shaftLight = ${f(I.shaftGlow)} * exp( - max( caseY - ${f(I.cab+I.roofBand)}, 0.0 ) * ${f(I.shaftFall)} ) * ( 1.0 - roofBand );
  float caseLight = inCab * cabLight + ( 1.0 - inCab ) * shaftLight;
  float rail = max( 1.0 - smoothstep( ${f(I.railWidth*.5)}, ${f(I.railWidth)}, abs( caseT - ${f(I.rails[0])} ) ), 1.0 - smoothstep( ${f(I.railWidth*.5)}, ${f(I.railWidth)}, abs( caseT - ${f(I.rails[1])} ) ) );
  caseLight *= 1.0 - ${f(I.railDark)} * rail;
  caseLight *= 1.0 - ${f(I.mullionDark)} * ( 1.0 - smoothstep( 0.02, 0.05, abs( caseT - ${f(I.mullionShadow)} ) ) );
  float casePane = caseFace * 4.0 + step( 0.5, caseT ) + 2.0 * step( ${f(I.transom)}, caseY );
  caseLight *= ${f(1-I.paneVary/2)} + ${f(I.paneVary)} * fract( sin( casePane * 12.9898 + caseH * 78.233 ) * 43758.5453 );
  caseLight *= step( caseY, caseH - 0.01 );
  caseLight *= viewGlow; // wave 35: the car's panes bright, its doors and the frames dim (WAVERLEY_W35_CASE)
  diffuseColor.rgb = mix( diffuseColor.rgb, vec3( dot( diffuseColor.rgb, vec3( 0.2126, 0.7152, 0.0722 ) ) ), ${f(WAVERLEY_W26_CASE_NIGHT.grey)} * uWinNight );
  diffuseColor.rgb *= mix( 1.0, ${f(WAVERLEY_W26_CASE_NIGHT.glass)}, uWinNight );
  float casePaneT = caseY < ${f(I.transom)} ? caseY / ${f(I.transom)} : clamp( ( caseY - ${f(I.transom)} ) / max( caseH - ${f(I.transom)}, 0.1 ), 0.0, 1.0 );
  diffuseColor.rgb *= mix( 1.0, mix( ${f(WAVERLEY_W27_CASE_NIGHT.pane[0]!)}, ${f(WAVERLEY_W27_CASE_NIGHT.pane[1]!)}, casePaneT ), uWinNight );
  totalEmissiveRadiance += vec3( ${I.glow.map(f).join(', ')} ) * caseLight * uWinNight;
}
// waverley-case-interior-end`);
 };
 m.customProgramCacheKey=()=>key+'+waverley-footbridge-case-interior-w37';
 return m;
}
/** Wave 23 pass 3 (w23 footbridge p1 cmp score: "no spill onto the floor"): the lit cases' spill, as the platform pendants' pools
 *  (waverley-furniture.ts lightClusterPools: baked, night only, soft, on the platform paving): a pool head `spillIn` m in from each
 *  face's middle, so the light falls off from the glass outward. Only cases inside `within` (the pendants' own extent: x0, z0, x1, z1),
 *  so the baked map's extent and every existing pool stay as they were. ASSUMED. */
export const WAVERLEY_CASE_SPILL={spillIn:1} as const;
export function waverleyCaseSpill(shafts:readonly {at:Pt}[],within:readonly [number,number,number,number]):{x:number;z:number;rotY:number;ref:string;heads:Pt[]}[]{
 const o=F.shaftHalf-WAVERLEY_CASE_SPILL.spillIn;
 return shafts.filter(({at:[x,z]})=>x>=within[0]&&x<=within[2]&&z>=within[1]&&z<=within[3])
  .map(({at:[x,z]})=>({x,z,rotY:0,ref:'lift-case-spill',heads:[[x+o,z],[x-o,z],[x,z+o],[x,z-o]] as Pt[]}));
}
/** Builds the footbridges and ramps into `parent` (a child group 'waverley-footbridges'): seven draws (wave 5: the soffit its own; wave 23: the lift cases' glass). */
export function addWaverleyFootbridges(parent:THREE.Group,add:(g:THREE.Group,b:Batch,m:THREE.Material,name:string)=>void,own:<T extends THREE.Material>(m:T)=>T,input:WaverleyFootbridgeInput):WaverleyFootbridgePlan{
 const g=new THREE.Group();g.name='waverley-footbridges';parent.add(g);
 const {plan,paint,soffit,stone,asphalt,lanterns,balustrade,caseGlass}=waverleyFootbridges(input);
 // the roof steel's own paint (waverley-station-structure.ts paintMaterial): vertex colours and the small emissive floor that keeps
 // ironwork in the shed's shade from going black, so the bridges take the scene's light as the roof girders do
 add(g,paint,own(footbridgeIronMaterial()),'waverley-footbridge-ironwork');
 add(g,soffit,own(soffitMaterial()),'waverley-footbridge-soffit');
 // the stone texture gives the coursing; its own warm average (materials.ts stone, 0xa99a7c) is divided out, so the colour is ASHLAR's
 add(g,stone,own(ashlarMaterial()),'waverley-ramp-walls');
 add(g,asphalt,material('asphalt'),'waverley-ramp-decks');
 add(g,lanterns,own(lanternMaterial()),'waverley-ramp-lanterns');
 // the cast-iron balustrade: the cut-out pattern on dark iron, seen from both sides, with the paint's emissive floor so it keeps its shape in the shade
 add(g,balustrade,own(balustradeMaterial()),'waverley-footbridge-balustrade');
 // wave 23: the lift cases' glass, the paint's own by day, lit from inside after dark
 add(g,caseGlass,own(caseGlassMaterial()),'waverley-footbridge-case-glass');
 // pass 3: drawn before the ironwork, as it was inside the ironwork's draw (its faces came first), so where the frame and the glass
 // fall within a depth step of each other far off the frame still wins (pass 1's day anti-aliasing diffs along the cases' outlines)
 g.getObjectByName('waverley-footbridge-case-glass')!.renderOrder=-1;
 g.userData.footbridges=plan;
 return plan;
}
