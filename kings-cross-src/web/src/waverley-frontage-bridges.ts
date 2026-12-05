// W2 frontage: North Bridge (1894-97, Blyth & Westland, William Arrol; HES LB30035) and Waverley Bridge (about 1894-96; HES LB30270).
// Published: North Bridge "3 wide spans, each constructed of 6 arched iron girders, on masonry piers" (HES LB30035), spans of 175 ft = 53 m
// (Wikipedia; Canmore summary); Waverley Bridge "seven plate girder spans" (HES LB30270). Plan: the OSM outlines way/380552925 and
// way/377738788, unchanged; the decks keep the DTM end-height rule (waverley-frontage.ts). Placed against the scene's railway, not a camera:
// North Bridge's two piers stand in the only bands across the bridge clear of every drawn track's ballast and every platform (pier 1 on the
// roof of the station block OSM way/225997712, which fills its band), and Waverley Bridge's six support lines stand on island platforms
// by the rule WAVERLEY_BRIDGE_COLUMN (precomputed by tools/build-waverley-frontage-extra.ts, checked by tests).
// ASSUMED from R-wv2-c2 and R-wv1-a: 5.8 m intrados rise (~1/9 span), 1.3 m girder depth, 0.64 m flanges,
// 0.24 m web, 0.12 m flange thickness; the spring line follows the DTM deck grade. The pier bands (5 and 3.5 m)
// fit the mapped railway. Pilasters, ~0.32 m stone courses, ~2.65 m arcade bays and ~3 m railing panels are photo-scaled.
// Deck depth 1 m and parapet height 1.1 m are ASSUMED. Colours follow R-wv1-a: cream webs and arcading, oxblood flange edges, blue spandrel plates behind the outer arcades, sandstone masonry (tones ASSUMED).
// Waverley Bridge's 0.55 m columns are ASSUMED from R-wv2-b (columns on the platforms under the deck).
import * as THREE from 'three';
import type {Pt} from '../../core/geo.ts';
import type {Batch,Rgb,V3} from './materials.ts';
import {rgb} from './materials.ts';
import {WAVERLEY_LEVELS} from './waverley-mesh.ts';
import {ccw,crossV,obox,revolve,unit,wallBox} from './waverley-frontage-mesh.ts';
import {crownGeometry,crownShape,leafBreakup,leafColour,trunkRadius} from './waverley-city-trees.ts';
import {WAVERLEY_SOUTH_WALL} from './waverley-south-wall.ts';
import {convexHull} from './waverley-roof.ts';

export const NORTH_BRIDGE={spanLength:53,ribsPerSpan:6,rise:5.8,
 /** Nominal height of the night lighting wash. The actual spring line follows the deck grade. */
 springing:6.4,
 rib:{depth:1.3,flangeWidth:.64,webWidth:.24,flangeDepth:.12},deckDepth:1,
 /** Along the bridge from its north end (m): spans and piers. Pier 2 fills the 3.5 m band between platform 10's end and the next track. */
 spans:[[0,53],[58,109.25],[112.75,165.55]] as [number,number][],piers:[[53,58],[109.25,112.75]] as [number,number][],
 parapet:1.1} as const;
export const BRIDGE_COLOURS={rib:0x7d8b92,spandrel:0x3f4b57,blue:0x4c78ad,cream:0xe4dcc4,trim:0x6b2f2a,coping:0xcfc6b0,pier:0x786d60,
 balustrade:0xe6e1d3,panel:0xd9d5c5,girder:0x8d9188,column:0x434c47,
 /** wave 7 (F4, frontage baseline 8965d8d0: from the Mound each support line's seven columns overlapped into one thick black post): the
  *  columns behind a line's front (westmost) one in a mid grey near the shaded platforms beyond, so they recede into them and the line reads
  *  as one slim dark column (ASSUMED tone, tuned from captures) */
 deepColumn:0xd2d4cd} as const;// pass 3b: 0x8b8e86 still read dark on the sky-lit faces (br8)
// wave 5 (F4, R-wv2-b): the Waverley Bridge columns a darker green-grey, recessive in the shade under the deck as the photo shows them (tone ASSUMED)
const C=(h:number):Rgb=>rgb(h);
/** Wave 6 (F3, R-wv1-a): the piers' masonry, weathered grey (wave 3-5: brown sandstone); a course's tone is picked by a hash, not in strict
 *  alternation, so the shafts read weathered and not striped; the springing course and the cornice a paler dressed grey (tones ASSUMED). */
// Wave 7 pass 3 (F3, p1 score: the piers still very dark against R-wv1-a's weathered grey, about sRGB 45-50 in shade): the courses and
// dressings about 30 % lighter (were 0x6f6d68, 0x5c5a55, 0x787570, 0x53514c; dressing 0x8e8b83; ASSUMED, tuned from captures)
// Defect fix (pass-3 LAND score: the piers went pale, MEASURED 67,66,66 at x 420-460, y 340-370, against R-wv1-a's sooty ~37): back to
// the wave-6 tones, the rustication kept
/** wave 8 (F3, frontage baseline 8b85c035: no springing course on the piers; R-wv1-a: a pale band across each pier where the outer rib's
 *  top meets it): `springCourse` a paler dressed band `springDepth` m deep under the rib's springing extrados (deck - deck depth - rise),
 *  to the pier's 0.8 m reach, 0.12 m prouder than the shaft's courses (ASSUMED tone and sizes, photo-scaled) */
/** Wave 11 (F3, frontage baseline 50760dd3: the piers' west faces near-black, about sRGB 28,27,26 at x 905-935 of wv-north-bridge-west,
 *  where R-wv1-a shows weathered grey-brown stone): the courses a little lighter and warmer (still grey by the wave-6 rule and no channel
 *  over 0x80, wave 7's sooty bound; were 0x6f6d68, 0x5c5a55, 0x787570, 0x53514c) and `lean` 0.1 of the bridgeSun extra sun on the outward
 *  faces (0.3 read pale, sRGB 69,65,60, in wave 7; tones and gain ASSUMED, tuned from captures, aimed at about sRGB 45-55 on the face). */
/** Wave 15 (F3, both frontage baselines 55ec11cb: the near pier a coarse light-and-dark block checker, x 418-490 y 325-388 of
 *  wv-north-bridge-west, MEASURED mean sRGB 87,81,75 with its 10th-90th luma percentiles 40-128; R-wv1-a: darker, finely coursed,
 *  weathered sandstone under a moulded cap): the courses closer together and a little darker and warmer (were 0x807a74, 0x6c6662,
 *  0x807b76, 0x625c59; still grey by the wave-6 rule), the joints softer (were 0x34332f, still under every course), `lean` 0.6 (was 0.75),
 *  each shaft finely coursed in the paint material at `fine` m (PAINT_MASONRY), and a `bed` mould under the cap's cornice ([depth,
 *  reach] m). The far piers' tops, seen from the west over the east parapet, turn their deck-side faces to the camera in shade: those
 *  faces take the same `lean` (ASSUMED, tuned from captures). */
/** Wave 21 (F3/F6, both frontage baselines 8987e54d: the piers light and finely coursed like brick, x 415-490 y 325-390 and x 900-935
 *  y 290-370 of wv-north-bridge-west, MEASURED mean sRGB 75,70,65 and 67,63,58; R-wv1-a: dark, sooted, larger rusticated ashlar): the
 *  shaft's paint coursing `fine` at the rustication's own 0.64 m courses (was 0.32, so its bed joints fall on the geometry's and each
 *  block is 2.6 courses, about 1.7 m, long), the courses darker, still grey and near wave 12's floor of 0x60 a channel (were
 *  0x6e6863, 0x67625d, 0x6b6661, 0x64605b), the joints darker (was 0x4a4642) and `lean` 0.5 (was 0.6, wave 12's floor). ASSUMED, tuned
 *  from captures. */
export const NORTH_PIER={springCourse:0xa29f95,springDepth:.42,stone:[0x625d59,0x605b57,0x635e5a,0x615c58],dressing:0x8e8b83,fine:.64,bed:[.14,.86] as readonly number[],core:[0x54524e,0x4d4b47,0x5a5753,0x474542],
 /** the crown over the parapet: the shaft to `shaft` from the parapet's top, a projecting cornice `cornice` deep, a low blocking course
  *  `blocking` (ASSUMED, R-wv1-a). Wave 7 (F3, frontage baseline 8965d8d0, two waves running: the pier tops rose as square posts over the
  *  parapet, x 410-490 and 1030-1080 in wv-north-bridge-west; R-wv1-a shows them stopping at about parapet height under a modest cap):
  *  the shaft stops 0.36 m under the parapet's top, so the crown stands 0.06 m over it, level with the parapet (was 0.84; pass 1's 0.25
  *  still read as a post from the frozen view; ASSUMED, photo-scaled).
  *  Wave 22 (F3, both frontage baselines d2579a64: R-wv1-a shows a heavier cap, a deep cornice and blocking): the shaft stops 0.5 m under
  *  the parapet's top, the cornice 0.42 m deep (was 0.24) and the blocking 0.24 m (was 0.18), so the cap is near twice as deep and its
  *  crown 0.16 m over the parapet (was 0.06), still inside wave 7's 0.42 m bound (ASSUMED, photo-scaled).
  *  Wave 25 (F3, both frontage baselines 023634bf: the piers' caps thin, x 410-490 y 320-395 of wv-north-bridge-west; R-wv1-a and R-wv2-c2
  *  show a heavy projecting cap standing above the parapet): the shaft stops 0.44 m under the parapet's top, the cornice 0.5 m deep (was
  *  0.42) and the blocking 0.34 m (was 0.24); pass 3b: the shaft stops 0.66 m under the parapet's top (pass 1-3: 0.44, a crown 0.4 m over
  *  the parapet, which broke wave 7's pinned bound of under 0.2 m, waverley-frontage.test.ts), so the crown stands 0.18 m over it;
  *  the cornice reaches `capReach` m past the deck edge, its bed mould `bedReach` (was 0.74) and the blocking `blockReach` (was the
  *  shaft's 0.65); pass 3b: the cornice back to the footprint's 0.8 m (pass 1-3: 0.95, past the pinned footprint and into the city block
  *  way/293750129 at the south abutment, waverley-frontage.test.ts). ASSUMED, photo-scaled. */
 shaft:-.66,cornice:.5,blocking:.34,capReach:.8,bedReach:.76,blockReach:.74,
 /** wave 25 pass 2 (the p1 HOLD score: the pale lit cornice stood out on the sooty body, where R-wv1-a's pier tops are near-uniformly
  *  dark): the cornice in this sooty grey-brown, a step under the shaft's courses and unlit; the bed mould under it stays the small lit
  *  edge (ASSUMED tone) */
 capStone:0x645f5b,// pass 3 (the p2 HOLD score: unlit, the cap read as a near-black slab, luminance 19-22 at x 420-490 y 324-339 of wv-north-bridge-west against the shaft's 41-59): the shaft's tone (was 0x5b5652), lit as the shaft, the blocking too
 /** wave 25 pass 2 (the p1 HOLD score: with only the paint's joints the shafts read as plain dark blocks at native size, x 420-480
  *  y 330-390 of wv-north-bridge-west; R-wv1-a shows clear horizontal banding): a dark bed joint `joint` m deep at every course, about
  *  2 px at the near pier, on each outward face; pass 3: wave 7's perpends back with it. ASSUMED, photo-scaled. */
 /** pass 3: the extra sun on the cap's cornice and blocking (the shaft's 0.5 MEASURED the cap at luminance 69 by day, x 420-490 y 324-339
  *  of wv-north-bridge-west, over the shaft's 51 and the 40-55 asked); ASSUMED, scaled from that capture */
 capLean:.42,// wave 26: was 0.3
 /** wave 26 (F3, frontage baselines f3184577: cap face 55 on shaft 56, no cornice shadow; R-wv1-a): the cap's shadow on the shaft under
  *  the bed mould, `capShadow` m, leaned as the shaft. ASSUMED. */
 capShadow:.13,capShadowColour:0x4a4541,
 /** wave 27 (F3, R-wv1-a): a shadowed cyma `lip` m tall under the corona, set back to `lipReach`. ASSUMED. */
 lip:.22,lipReach:.71,lipColour:0x5a544f,lipLean:.3,
 /** pass 3b: the cornice's dressed top fillet (m), ASSUMED */
 fillet:.08,
 /** wave 7 (F3, R-wv1-a: rusticated masonry, read as plain dark blocks from the frozen view): a dark sunk joint under every course and
  *  perpends `block` m apart, staggered half a block a course, `joint` m wide, laid on each outward face (ASSUMED, photo-scaled)
  *  Wave 25: the bed joints `joint` m deep (pass 2, was 0.07), the perpends `perpend` m wide (pass 3, wave 7's 0.07). */
 joint:.11,perpend:.07,block:1.25,jointColour:0x34302d,
 /** pass 3b: the extra sun (bridgeSun) on the piers' outward faces, tuned from captures (ASSUMED) */
 lean:.5} as const;// wave 12 (F3, frontage baseline 90b121cd, both scorers: the piers near-black, MEASURED sRGB 45,43,44 at x 415-490, y 335-385 of wv-north-bridge-west, where R-wv1-a shows weathered grey-brown stone about 80-90): 0.75, and the courses a little lighter up to wave 7's sooty bound of 0x80 a channel (were 0x76716b, 0x645f5b, 0x7e7873, 0x5a5552; p1's 0.42 alone MEASURED 66,62,59; ASSUMED, tuned from captures). Wave 7 defect fix: no extra sun (0.12 read pale with the lighter pass-3 stone; br8: 0.3 MEASURED sRGB 69,65,60); wave 11: 0.1
/** Wave 7 pass 3 (F3, R-wv1-a: ornamental ironwork in the fascia over the spandrel arcade): a dark band from `low` to `high` m under the
 *  deck on the fascia's face, with two cream lozenges a bay, each `lozenge` of the bay wide (ASSUMED, photo-scaled; tones ASSUMED). */
/** Wave 8 (F3, frontage baseline 8b85c035: the frieze read as a bright uniform cream-on-teal diamond strip; R-wv1-a has dark panels with
 *  lower-contrast ornament): the band a darker panel, framed by a stile `stile` m wide at each bay's ends in `stileColour`, and the
 *  lozenges a muted grey-green a step over the panel, not cream (tones ASSUMED, read off R-wv1-a). */
export const NORTH_IRONWORK={low:-.86,high:-.36,lozenge:.3,band:0x2a343b,lozengeColour:0x4b5758,stile:.1,stileColour:0x4a5658} as const;
/** Wave 6 (F3, R-wv1-a): the arcade's voids (the plate one girder in) darker, and a grey-green plate filling each bay over its arch head. */
export const NORTH_ARCADE={void:0x2b312f,fill:0x7a898a,
 /** the fill and the deck fascia over it take this extra sun (the bridgeSun lean, as Waverley Bridge's elevations): from
  *  wv-north-bridge-west the west face sees only sky (pass 1 MEASURED the fill about RGB 39,50,58 and the fascia 7,12,14, against the
  *  photo's 90,100,108 and 49,56,64). Tuned from captures. */
 lean:.38,fascia:0x525c5e} as const;// pass 3: pass 2 read 109,120,113 and 59,69,63, a little bright and green
// Wave 3 (R-wv1-a): the parapet coping near-white cream and its posts navy; under the arches the soffits and the four inner girders are
// shadowed steel, the cream face and maroon edge on the outer ribs only (tones ASSUMED from the photo). Round 2: mid steel, not near-black,
// so the platforms' view up (noon ~25-40: these faces see only sky light, measured in cap-br6 to cap-br9) and the night wash (diffuse-scaled,
// waverley-night.ts) still read them; wv1-a's soffit is dark, not black.
// Wave 6 (F3, R-wv1-a: the piers read as dark weathered grey rusticated masonry, MEASURED about RGB 37,38,38 against the light; the
// spandrels as grey-green plates, about 90,100,108, over darker voids): the masonry greys and the arcade fill (tones ASSUMED from the photo).
/** Wave 10 (F3, frontage baseline 9ae434f3: the parapet read grey with navy posts; R-wv2-a2 shows mid-blue framing round pale recessed
 *  panels, each outlined by a dark line, under a cream coping): the frame and posts `frame`, the panel `panel` in a dark `border`
 *  0.03 m wider all round, and the outward faces lit by `lean` of extra sun as the arcade fill (tones ASSUMED, read off R-wv2-a2). */
/** Wave 15 (F3, both frontage baselines 55ec11cb: the panels plain cream between the blue posts, x 0-1140 y 290-370 of wv-north-bridge-west;
 *  R-wv2-a2: a dark red and a black line inside the blue frame round each cream panel): the black `border` 0.05 m wide all round, a `red`
 *  line 0.04 m inside it, so both hold about a pixel at the near parapet (~25 px a metre); the red drawn on its two long faces only, as
 *  its ends and edges lie inside the frame. Each layer stands 0.02 m proud of the one behind it (pass 1's 0.004 m fought in depth on
 *  the far parapet, red speckling through the cream). ASSUMED widths, depths and tone, read off R-wv2-a2. */
export const NORTH_PARAPET={frame:0x6f9ad0,panel:0xd6d6cf,border:0x3b2c2c,red:0x7a2a24,lean:.3} as const;
/** Wave 10 (F3, frontage baseline 9ae434f3: no projecting course where the arches spring, the piers' springing hidden under the station
 *  roof from wv-north-bridge-west): an impost course carried across each pier at the spandrel arcade's springing line (`drop` m under the
 *  deck soffit, the arcade's springDrop), `depth` m deep, `proud` m past the shaft's rustication (to the pier's 0.8 m footprint), a pale dressed tone lit by `lean`
 *  (ASSUMED, R-wv1-a: a pale band across each pier at the arcade's level). The wave-8 course at the ribs' springing stays. */
/** Wave 11 (F3, frontage baseline 50760dd3: the impost read on the east pier only; on the west pier, x 415-490, it sits just over the
 *  station roof and read as that roof's coping): a dark undercut `shadow` m deep across the course's lowest face, `shadowProud` m in front
 *  of it, facing out, in `shadowColour`, so the course reads as a projecting band with a shadow line under its lip (ASSUMED, photo-scaled). */
// its face 0.094 m past the shaft's rustication (was 0.1), so the shadow line's face lands on the pier's 0.8 m footprint, not past it
export const NORTH_IMPOST={drop:.87,depth:.38,proud:.094,colour:0xb3ada0,lean:.3,shadow:.1,shadowProud:.006,shadowColour:0x2c2925} as const;
/** Wave 10 (F3: the spandrel arcade's openings shallow, their backs lit): a near-black plate on the outer girder's inner face, `inset` m
 *  behind the arcade's outer face, from the rib's top to the deck soffit, facing outward only (ASSUMED tone, R-wv1-a's dark arcade voids). */
// fix 1 (p2 LAND score: the recesses read pure black, 0,0,0, at noon where R-wv1-a shows dark grey-blue): a dark grey-blue that takes
// `lean` of extra sun as the fill beside it, aimed at about 40-60 sRGB luma from the frozen view (was 0x17191a, unlit; ASSUMED, tuned)
// fix 2 (night: BASE's warm glow through the east span read as black holes): the plate is inside the North Bridge wash (archEnd), so with
// a real albedo the night program's street and arch wash light it warm again; no new night code
export const NORTH_ARCADE_BACK={inset:.38,colour:0x3e4a58,lean:.38} as const;
const NORTH_PAINT={web:C(BRIDGE_COLOURS.cream),flange:C(0x713c37),steel:C(0x46596a),soffit:C(0x747a80),underside:C(0x83878a),arcade:C(BRIDGE_COLOURS.cream),spandrel:C(NORTH_ARCADE.void),fascia:C(NORTH_ARCADE.fascia),
 moulding:C(0xb6bfc0),coping:C(0xeee8d6),rail:C(NORTH_PARAPET.frame),panel:C(NORTH_PARAPET.panel),border:C(NORTH_PARAPET.border),red:C(NORTH_PARAPET.red),
 stone:NORTH_PIER.stone.map(C),dressing:C(NORTH_PIER.dressing),
 /** wave 4: the piers' core, seen through the arches (the faces toward the spans, under the deck): sooted, a step darker than the shafts, not lit tan (held mid-dark so the platform views still read stone) */
 core:NORTH_PIER.core.map(C),
 /** wave 6: the grey-green plate over each arcade head, in the outer girder's face */
 fill:C(NORTH_ARCADE.fill),
 /** wave 5: the south abutment's face toward the third span, seen through that arch from wv-north-bridge-west */
 shade:C(0x3e3732)};
const inRing=([x,z]:Pt,p:readonly Pt[])=>{let yes=false;for(let i=0,j=p.length-1;i<p.length;j=i++)if((p[i][1]>z)!==(p[j][1]>z)&&x<(p[j][0]-p[i][0])*(z-p[i][1])/(p[j][1]-p[i][1])+p[i][0])yes=!yes;return yes;};
const segDist=([x,z]:Pt,a:Pt,b:Pt)=>{const dx=b[0]-a[0],dz=b[1]-a[1],t=Math.max(0,Math.min(1,((x-a[0])*dx+(z-a[1])*dz)/(dx*dx+dz*dz||1)));return Math.hypot(x-a[0]-t*dx,z-a[1]-t*dz);};
/**
 * Where a Waverley Bridge column may stand (the lead's round-1 ruling: on the island platforms, as R-wv2-b shows). Its square base
 * (`base` half side, ASSUMED) must lie wholly on one platform, clear of the edge zone: coping 0-0.2 m, yellow tactile strip 0.2-0.6 m,
 * white line to 1.15 m from the edge (materials.ts platformEdge; DfT tactile guidance, offsets ASSUMED), so at least `minEdge` in;
 * and its centre `track` m or more from every track centre, outside the train envelope (2.9 m wide body, core/train*.ts, plus margin).
 */
export const WAVERLEY_BRIDGE_COLUMN={base:.42,shaft:.275,edgeZone:1.15,minEdge:1,track:3.2,
 /** The distance from the column's centre that its base reaches in any direction (the base square's half diagonal). */
 get reach(){return this.base*Math.SQRT2;},
 allowed(p:Pt,platforms:readonly (readonly Pt[])[],tracks:readonly (readonly [Pt,Pt])[]):boolean{
  const on=platforms.find(r=>inRing(p,r));if(!on)return false;
  const edge=Math.min(...on.map((a,i)=>segDist(p,a,on[(i+1)%on.length])));
  return edge-this.reach>=Math.max(this.edgeZone,this.minEdge)&&tracks.every(([a,b])=>segDist(p,a,b)>=this.track);
 }};
/**
 * Wave 4 (F4, from the Mound, R-wv2-b; R-wv2-b2 from the deck): Waverley Bridge's elevation. HES LB30270: a 7-span plate girder bridge,
 * "each span is carried on 7 octagonal, tapering cast iron columns with Gothic bases and bracketed tops", the carriageway on brick arches
 * (SOURCED). Plate girders 1.6 m deep under the deck top with a 0.12 m bottom flange (ASSUMED: R-wv2-b shows the girder band about as deep
 * as the parapet is high), painted a light warm tan (R-wv2-b: about RGB 160,135,115 in sun, black only in the soffit below; wave 4 lead
 * fix, tone ASSUMED as the lightest albedo the noon pin's shade on this west face allows); the parapet 0.95 m with a 7 cm coping 0.24 m
 * proud (ASSUMED, R-wv2-b2: thinner and lower than the 1.1 m North Bridge rail); columns 0.18 m (top) to 0.23 m (foot) to the facets (wave 5: slimmer, R-wv2-b),
 * a two-step 0.9 m base with a chamfer, a 0.35 m cap and four 0.7 m brackets to the girders (ASSUMED proportions for "Gothic bases and
 * bracketed tops"); longitudinal girders under the brick-arch soffit on the column lines (ASSUMED, read from the columns).
 */
// Wave 6 (F4, frontage baseline f3cf4cb2: the girder band read thin): the plate girder 1.75 m deep (was 1.6; ASSUMED, R-wv2-b), so 1.1 m of
// tan web shows under the stone cornice; the pale band stays at least 1.4 times it (the wave-5 photo ratio, tested).
export const WAVERLEY_BRIDGE={/** wave 12: 1.15 m (was 0.95; R-wv2-b2: chest high to the people beside it, ASSUMED) */parapet:1.15,coping:.07,girder:1.75,flange:.12,soffit:1.05,
 /** wave 5 (F4, R-wv2-b: the pale parapet band about twice as deep as the tan girder band under it, a dark shadow line between): a stone
  * cornice in front of the girder's top, from `cornice` m under the deck to 5 cm over it, 0.2 m proud of the deck edge (ASSUMED, photo-scaled) */
 cornice:.65,
 /** wave 5 (F4): the extra sun the outward faces take, as if their normals leaned up by k (the `bridgeSun` vertex attribute, added for the
  * sun key only, never the moon or the sky: waverley-frontage.ts), so the west elevation under the noon pin reads the photo's sunlit values
  * (R-wv2-b MEASURED: parapet about RGB 165,161,150, girder 145,122,104) and not a shade value (wave 4 cap: about 107,109,114 and 105,99,97);
  * the night keeps the plain vertical face (scorer w5 p1: a leaned normal caught the moon). Gains tuned from captures. */
 lean:{girder:.19,stone:.3},
 /** wave 7 (F4, frontage baseline 8965d8d0: the plate-girder face read flat): a web stiffener under every parapet pilaster (the parapet's
  *  ~2.2 m pitch, so the two rhythms agree), `half` m either side of its line and `proud` m deep, a step darker than the web so the rhythm
  *  reads from the Mound (ASSUMED: R-wv2-b shows the girder band divided into panels; spacing and tone not published) */
 stiffener:{half:.14,proud:.1},// wave 8 (F4, the baseline: the girder face still read flat): 0.28 m wide and 0.1 m proud (were 0.18, 0.07), darker
 /** wave 11 (F4, frontage baseline 50760dd3: the girder face read tan where R-wv2-b reads grey-cream): the web, flange and stiffeners less
  *  saturated and a little greyer (were 0xd8bb9e, 0xc4aa8c, 0x927a62; R-wv2-b's sunlit band MEASURED about sRGB 141-155,118-133,100-112,
  *  so this moves part way, not to a pale cream; ASSUMED, tuned from captures) */
 colour:{girder:0xd3c5b0,flange:0xc0b49f,soffit:0x2f2a27,stiffener:0x8f8473,
  /** wave 5 (R-wv2-b: the panels read as a grid, each sunk face in its frame's shadow): the sunk face a step darker than its frame (ASSUMED) */
  sunk:0xcdc2aa}} as const;
/** Wave 11 (F3, frontage baseline 50760dd3: North Bridge's carriageway read pale grey, sRGB 162,156,151 at x 0-1150, y 300-350 of
 *  wv-north-bridge-west, where R-wv2-a2 shows dark asphalt): the bridge decks' asphalt map multiplied by this linear tone (ASSUMED, aimed at
 *  about sRGB 90-100 in the noon sun from that view; the texture's own average is 0x767571). Both decks share the material. */
export const BRIDGE_DECK_TONE=.33;
/** Wave 11 fix (p2 LAND score, night: in wv-waverley-bridge-east the deck strip at the parapet's foot, x 0-130 y 560-800, fell from BASE's
 *  17,26,48 to 3,6,15 beside the new warm parapet pool): after dark Waverley Bridge's deck lamps pool on the deck too, `reach` m (the
 *  parapet's deck-side reach), `gain` of the lamp colour over the deck's undarkened (BASE) albedo, cut at 3 % of the core. Drawn by
 *  waverley-frontage.ts's deck program, night only (WAVERLEY_REAR_COLUMN_NIGHT.level > 0.003); gain ASSUMED, tuned from captures. */
export const WAVERLEY_BRIDGE_DECK_POOL={reach:6,gain:.3,colour:[1,.5,.15] as readonly number[]} as const;
/** Wave 10 (F4, frontage baseline 9ae434f3: the girder face still read flat from the Mound): shadow lines a reader sees at native size
 *  (about 13 px a metre there): `top` m of shadow under the stone cornice (was 0.07, one pixel) and `flange` m over the bottom flange where
 *  its lip shades the web (fix 3: the stiffeners' 0.07 m side strips aliased into dashes and are gone) (ASSUMED: R-wv2-b shows dark lines at the girder's top
 *  and bottom and its panels' edges; sizes photo-scaled, tone the soffit's). */
export const WAVERLEY_GIRDER_SHADOW={top:.16,flange:.14,colour:0x4a3c31} as const;
/** Wave 12 (F4, frontage baseline 90b121cd s2: under the girder, Mound x 200-1280, y 465-480, read as see-through lattice where R-wv2-b
 *  shows a solid plate-girder face in shade over the black under the deck): a plate `drop` m deep under each edge girder's bottom flange,
 *  its face `out` m past the deck edge (the web's), in a shaded `colour` with no extra sun (ASSUMED depth and tone, photo-scaled). It clears
 *  the trains: at the south end the deck is 8.7 m over the rails, so its foot stands 5.9 m over them. */
/** Wave 25 (F4, both frontage baselines 023634bf: the fascia a thin dark band, Mound y about 455-478 along x 205-1280; R-wv2-b shows a
 *  deeper, lighter plate-girder face under the parapet): the plate is the girder's lower web, lit as the web is (WAVERLEY_BRIDGE.lean.girder)
 *  in a tan a step under the web's (the lower web further under the deck's overhang; was 0x6b6157 in shade), and the web's stiffeners run
 *  down it to its foot, so the girder face reads about 2.4 m deep, the parapet's depth or more as the photo shows. ASSUMED tone. */
// pass 3 (the p2 HOLD score: the plate a step darker than the web left a seam): the web's tone, one blue step apart so the two stay distinct (was 0xc8b9a2)
export const WAVERLEY_GIRDER_PLATE={drop:1.05,out:.06,colour:0xd3c5af} as const;
/** Wave 10 (F4: the bridge's north end stopped in the air, x 0-200 in the Mound view): a dressed-stone end pier casing the girder ends,
 *  `along` m of the deck from its north end on each side, `proud` m past the parapet's face, from `below` m under the girders up to the
 *  coping's height (`over` 0: nothing stands above the coping, the wave-3 rule), with a pale cap; the end face closed in stone. No pier to the ground: the mapped tracks pass 1.8-2.4 m from the end
 *  (MEASURED from waverley-scene's track segments), inside the 3.2 m column rule, so the end pier stops above the train envelope. ASSUMED
 *  proportions; the abutment R-wv2-b shows in the gardens' shade is not mapped. */
/** Wave 12 (F4, frontage baseline 90b121cd, both scorers: the deck still ends in the air at Mound x 188-210, y 428-465, where R-wv2-b
 *  shows it landing in the gardens' bank and R-wv2-b2 a stone-walled approach). OSM maps no structure north of the bridge's outline, and
 *  the drawn ground there is at rail level for 12 m before the gardens' bank rises (MEASURED: 0 m at 0-8 m north of the end, 2.6 m at
 *  20 m, 10 m at 40 m), so a north abutment: the road carried on `gap` m over the nearest track on a stone lintel from the end pier's
 *  foot (its face 3.3 m or more from every track centre north of it, the column rule's 3.2 m: MEASURED), then a coursed stone abutment
 *  `length` m long, the bridge's full width plus the end pier's reach, down to the ground, under a road surface and solid parapets
 *  graded level with the deck's end, the gardens' trees standing about it. (p1's wing wall running north hid the trees from the Mound
 *  and is gone.) ASSUMED: all sizes and tones. */
/** Pass 2 (the p1 LAND score: from the Mound, x 128-222, y 420-565, a tall flat box striped like planks, 6 px courses and dark joints,
 *  hiding the garden foliage at x 160-180): `length` m (was 3.5), `course` m courses in two near tones with no joint lines, a darker
 *  `plinth` ([height, proud]) at the foot, a pale string course ([drop under the road, depth, proud]) under the parapet, and the west and
 *  north faces battered `batter` m from foot to string course; the sixth garden tree now stands in front of it (WAVERLEY_BRIDGE_GARDEN). */
/** Wave 13 (F4, frontage baseline 30f13284, both scorers: still a pale block, MEASURED sRGB 108,97,82 at Mound x 190-222 y 470-560,
 *  where R-wv2-b shows mostly greenery over weathered stone in the gardens' shade): the stone a weathered darker grey-brown (were
 *  0x857b6e, 0x81786b, plinth 0x6f675c; ASSUMED, aimed at about sRGB 75-85 there), shrubs at its foot (WAVERLEY_BRIDGE_GARDEN.shrubs). */
/** Wave 21 (F4/F6, both frontage baselines 8987e54d: the abutment's fine coursing reads as brick, Mound x 175-222 y 425-560, MEASURED
 *  mean sRGB 63,60,49 with the trees; R-wv2-b: larger blond stone, partly screened by trees): `course` 0.6 m (was 0.35, so each
 *  block is 2.6 courses, about 1.6 m, long) and the stone a lighter blond (were 0x655d53, 0x61594f; still under wave 13's bound of 0.85
 *  of wave 12's luma). Pass 2 (the p1 capture: the face the Mound sees is the shaded one toward the bridge's end, still 6 px brown
 *  courses): `course` 0.75 m. Pass 3 (the tone3 score: at night the lighter vertex colours lost BASE's faint warm glow, Mound night
 *  x 175-222 y 480-560): the stone's colours back to wave 15's, and the blond comes by day only (WAVERLEY_ABUTMENT_DAY). ASSUMED. */
export const WAVERLEY_BRIDGE_ABUTMENT={gap:1.5,length:3,course:.75,batter:.7,plinth:[.9,.15] as readonly number[],string:[.35,.25,.12] as readonly number[],
 stone:[0x655d53,0x61594f] as readonly number[],plinthColour:0x514a42,road:0x56585b,
 /** wave 13: the face toward the bridge's end, over the track under the lintel, in the deck's shade (the scene casts no shadows; from
  *  the Mound it read sunlit through the veil's feathered end, MEASURED about sRGB 108,97,82 at x 190-222): this tone, no extra sun (ASSUMED) */
 underDeck:0x4d463d,
 /** Pass 2 (the p1 LAND score: the shaded face read as a flat dark-brown slab, its coursing barely showing): its courses in three shade
  *  tones picked by a hash of the course (not alternating, so no stripes), and a lighter dressed `rim` `rimWidth` m wide down its west
  *  arris, `rimProud` m proud, so it reads as stone in shade (ASSUMED tones) */
 /** Wave 15 (F4, frontage baseline 55ec11cb s2: the horizontal brown bands read as stripes, Mound x 170-225 y 425-565): the shade tones
  *  closer together (were 0x4d463d, 0x5a5247, 0x443d35) and the whole abutment coursed in blocks in the paint material
  *  (PAINT_MASONRY, at `course`), so each block, not each course, takes its own tone (ASSUMED) */
 underTones:[0x4d463d,0x524a41,0x4a433a] as readonly number[],rim:0x7d7466,rimWidth:.4,rimProud:.08} as const;
/** Wave 11 (F4, frontage baseline 50760dd3: the end pier at x 188-205 of the Mound view a plain tan box): coursed stone, `course` m courses
 *  alternating `stone` and `stone2` (was one tan 0x857862), each bed marked by a dark `joint` m line on the outward face; the cap `cap`
 *  `capDepth` m deep and `capProud` m past the pier's face with a `capShadow` m shadow line under its lip (ASSUMED, photo-scaled). */
/** Wave 13 (F4, frontage baseline 30f13284, both scorers: the end cap at Mound x 188-204, y 426-472 read as 6 px alternating light and
 *  dark stripes): coursed as the abutment it stands on, `course` m courses in its two near tones (were 0.45 m in 0x8b8173 and 0x766d61)
 *  and no bed-joint lines; the cap and its shadow line stay (ASSUMED). */
/** Wave 21 pass 3 (F4/F6, the tone3 score: the abutment L 0.29 at Mound x 175-222 y 425-560, where R-wv2-b's stone reads about sRGB
 *  147,123,101; the end pier over it a darker brown strip, x 188-205 y 425-470, MEASURED (59,52,44) on BASE): by full day only the
 *  abutment's coursed walls (its paint course, WAVERLEY_BRIDGE_ABUTMENT.course), its rim and the end pier's coursed stone (marked `flag`
 *  in paintStone's second component, the first 0) take `lift` (linear), so both read as one blond stone in the deck's shade; their
 *  vertex colours, and so the night, stay wave 15's. MEASURED from BASE: the shaded face (59,50,39), the end pier (59,52,44); `lift`
 *  aims both at the photo's tone. ASSUMED, tuned from captures. */
// p3b's 7.4,7,7.6 MEASURED (185,169,155) on the shaded face and (190,175,167) on the end pier, too light: scaled back to the photo's tone
// p3c's 4.3,3.4,2.8 MEASURED (153,122,92), saturation 0.25, a little peach against R-wv2-b's 0.14-0.19: aimed at about 0.17 at the same lightness
export const WAVERLEY_ABUTMENT_DAY={lift:[3.82,3.46,3.33] as readonly number[],flag:3} as const;
/** WAVERLEY_ABUTMENT_DAY as GLSL for the paint's day program (waverley-frontage.ts): needs `vPaintStone` and the hemisphere light. */
export function abutmentDayLift():string{
 const D=WAVERLEY_ABUTMENT_DAY,f=(v:number)=>v.toFixed(3);
 return `
// waverley-abutment-day-begin
#if NUM_HEMI_LIGHTS > 0
 {
  float aOn = max(1.0-step(0.001,abs(vPaintStone.x-${f(WAVERLEY_BRIDGE_ABUTMENT.course)})),step(${f(D.flag-.5)},vPaintStone.y)*(1.0-step(0.001,abs(vPaintStone.x))));
  diffuseColor.rgb *= mix(vec3(1.0),vec3(${D.lift.map(f).join(',')}),aOn*smoothstep(0.3,0.45,dot(hemisphereLights[0].skyColor,vec3(0.2126,0.7152,0.0722))));
 }
#endif
// waverley-abutment-day-end`;
}
export const WAVERLEY_BRIDGE_END={along:1.3,proud:.32,/** wave 12: down past the girder plate (WAVERLEY_GIRDER_PLATE, was 0.35) */below:1.1,over:0,stone:WAVERLEY_BRIDGE_ABUTMENT.stone[0]!,stone2:WAVERLEY_BRIDGE_ABUTMENT.stone[1]!,cap:0xcfc6b0,course:WAVERLEY_BRIDGE_ABUTMENT.course,joint:.05,jointColour:0x3e372f,capDepth:.26,capProud:.1,capShadow:.08} as const;
/** Wave 12 (F4, frontage baseline 90b121cd, both scorers: the parapet read as a thin strip with faint sunk panels at Mound x 190-1280,
 *  y 428-447; R-wv2-b and R-wv2-b2 show a chest-high parapet of bold raised square panels between pilasters, each in a shadowed recess):
 *  `perBay` near-square panels (about 0.7 by 0.5 m) in each 2.2 m bay (so a pilaster stands over every stiffener and one between), each `panel` stone standing
 *  `panelHalf` m either side of the parapet's line, 0.1 m proud of its `recess`, an unlit shade band `margin` m wide all round it (p1: 0x6d655a and p2: 0xa0978a read as dark outlines); pilasters
 *  `pilaster` m wide; the recess from the `plinth` to `rail` m under the bed moulding (ASSUMED, photo-scaled; tones ASSUMED). */
// Pass 2 (the p1 LAND score: from the Mound the panels read as thin grey square outlines, 106,104,103): relief in the cream frame's own
// tones, the recess's top and north margins `lit` (with the stone's extra sun) and its bottom and south margins a shaded cream `recess`
export const WAVERLEY_PARAPET={perBay:2,pilaster:.2,margin:.1,plinth:.2,rail:.08,recessHalf:.1,panelHalf:.2,recess:0xb2ac97,lit:0xefeade,panel:0xdcd8c8} as const;
/** Wave 13 (F4, frontage baseline 30f13284, both scorers: from the Mound the panels read as small square outlines in the upper half of
 *  the pale band, x 200-1280 y 428-447; R-wv2-b shows one full-height raised panel a bay between pilasters, each with a shaded recess):
 *  the outward elevation drawn as one skin of flat faces `out` m past the deck edge (in front of the stone cornice, 0.2 m out, by enough
 *  that the two never fight for depth at the Mound's 245 m: p1's 0.21 dotted), from the
 *  cornice's foot to the coping's underside, so the panels fill the whole pale band: in each 2.2 m bay a pilaster `pilaster` m wide, a
 *  top rail from `rail` m over the deck, a bottom band `base` m deep, and in the recess between them the raised `panel` with `lit`
 *  margins on its top and north sides (with the stone's extra sun) and `shade` margins on its bottom and south sides (no extra sun),
 *  `litMargin` and `shadeMargin` m wide, so 1-2 px at the Mound's ~10 px a metre. Flat faces in one plane: no depth offsets to fight at the
 *  Mound's 245 m (the wave-10 lesson). The deck-side (inner) faces keep the wave-12 relief for the views on the bridge; the parapet
 *  prisms' outward and bottom faces, hidden behind the skin or on what they stand on, are no longer drawn. ASSUMED sizes and tones,
 *  photo-scaled off R-wv2-b. */
/** Pass 2 (the p1 LAND score: from wv-waverley-bridge-east a 2-3 px lip showed past the near coping's far arris, the skin's top 0.28 m
 *  beyond it): over `split` m above the deck the skin steps back to `upper` m out, just behind the coping's outer edge (0.01 m in), so the
 *  coping covers it from above; the step's ledge faces up, unseen from the Mound (whose eye is under the deck). */
/** Wave 18 (F4/F6, frontage baseline 7a84404b s1: the parapet, wv-waverley-bridge-mound y 425-455, warm cream where R-wv2-b and R-wv2-b2
 *  show a paler grey-green): the Waverley Bridge parapet's stones (BRIDGE_COLOURS.balustrade and .panel, WAVERLEY_PARAPET, this skin) a
 *  grey-green at the same value (were 0xefeadb, 0xe3dccb, recess 0xc0b296, lit 0xf6f0e0, panel 0xe6dfcc, shade 0xa99b80). ASSUMED tones.
 *  Wave 19 (F6, the w18 weathering p1 score: from the Mound, x 220-900 y 428-442, MEASURED (175,176,166) hue 66, a little green; R-wv2-b
 *  (173,170,158) hue 48, red 3 over green): every parapet stone's green down 7 and blue down 5-6 (sRGB bytes), a pale warm grey, red just
 *  over green (were balustrade 0xe6e8d9, panel 0xd9dccb, recess 0xb2b29c, lit 0xeff1e4, panel 0xdcdfce, shade 0x9d9d8a). ASSUMED. */
/** Wave 24 (F6, frontage baseline 915006f2 s1: from wv-waverley-bridge-east, x 0-600 y 440-800, the near parapet's panel recesses mid-grey,
 *  MEASURED median 96,96,95, against its coping's 181,184,190; R-wv2-b2: low-contrast cream panels): the parapet's deck-side faces (the
 *  raised panels, rails, plinth and pilasters facing the deck; not the recesses, which wave 12 keeps in shade as the outline round each
 *  panel) take this much of the warm sun's extra light (bridgeSun, as the outward faces' lean), so the shaded face lifts toward its coping. Stored
 *  negative in bridgeSun (the day program's own term, waverley-frontage.ts), so the night's parapet pools (waverley-night.ts: outward at
 *  0.25 and over, deck-side under 0.001) and the night program's bytes are unchanged. Unseen from the Mound, whose eye is under the deck. ASSUMED. */
export const WAVERLEY_PARAPET_INNER=.25;
export const WAVERLEY_PARAPET_SKIN={split:.05,upper:0,out:.27,pilaster:.3,rail:.86,base:.14,litMargin:.1,shadeMargin:.16,stone:0xe6e1d3,panel:0xdcd8c8,lit:0xefeade,shade:0x9d9785} as const;
const SUN=new WeakMap<Batch,Map<number,number>>();
/** Mark the outward faces (vertices from `from` on, whose normal points along `out`) to take `k` of extra sun (WAVERLEY_BRIDGE.lean). */
function leanOut(b:Batch,from:number,out:V3,k:number=WAVERLEY_BRIDGE.lean.girder):void{
 let m=SUN.get(b);if(!m)SUN.set(b,m=new Map());
 for(let i=from;i<b.count;i++)if(b.normals[3*i]!*out[0]+b.normals[3*i+2]!*out[2]>=.5)m.set(i,k);
}
/** The batch's per-vertex `bridgeSun` values (0 where unmarked), for waverley-frontage.ts's material. */
/** Wave 7 (F4 night, br8: the pale rear columns, lamp-lit, read as pale stacked posts at 22:00): after dark their paint darkens to
 *  `dark` of its day value, scaled by the night level (`level`, set by waverley-night.ts); by day the factor is exactly 1 (ASSUMED, tuned from captures). */
export const WAVERLEY_REAR_COLUMN_NIGHT={dark:.12,level:{value:0}};
const REAR=new WeakMap<Batch,[number,number][]>();
/** Wave 10 fix 2 (p2 LAND score, night: the arcade backs read as black holes where BASE showed the east span's warm glow through the
 *  openings): the back plates' vertex ranges, flagged 2 in `rearColumn`; after dark (the rear-column night program, level > 0.003) they
 *  are not drawn, so the lamplit structure beyond reads through the arcade as on main. By day that code is not in the program. */
export const NORTH_ARCADE_BACK_FLAG=2;
const ARCADE_BACK=new WeakMap<Batch,[number,number][]>();
/** The batch's per-vertex `rearColumn` flags (1 on a support line's rear columns), for waverley-frontage.ts's material. */
export function rearColumnAttribute(b:Batch):Float32Array{
 const a=new Float32Array(b.count);for(const [f,t] of REAR.get(b)??[])a.fill(1,f,t);for(const [f,t] of ARCADE_BACK.get(b)??[])a.fill(NORTH_ARCADE_BACK_FLAG,f,t);return a;
}
export function bridgeSunAttribute(b:Batch):Float32Array{
 const a=new Float32Array(b.count);for(const [i,k] of SUN.get(b)??[])a[i]=k;return a;
}
/** Wave 15 (F3, F4; both frontage baselines 55ec11cb: the North Bridge near pier a coarse light/dark block checker and its far pier tops
 *  uncoursed slabs, wv-north-bridge-west x 418-490 y 325-388 and x 165-232 y 320-342; the Waverley Bridge abutment's courses horizontal
 *  stripes, wv-waverley-bridge-mound x 165-225 y 425-566; R-wv1-a: dark, finely coursed weathered sandstone): stone coursed in the paint
 *  material, no geometry. On a marked vertical face a bed joint every course (the mark's own height, counted from its own base) and
 *  perpends every `block` courses along the face, staggered half a block a course, `joint` m wide, darkening to `shade`; each block its
 *  own tone (`blockTone` either way, by a hash of its course and number), so no course reads as a stripe. A joint thinner than a pixel is
 *  blurred over it (fwidth) and fades out once a pixel covers `fade` m, so it never shimmers. ASSUMED against R-wv1-a and R-wv2-b. */
export const PAINT_MASONRY={joint:.04,shade:.5,blockTone:.09,block:2.6,fade:[.12,.24]} as const;
const MASONRY=new WeakMap<Batch,[number,number,number,number][]>();
const DAY_LIFT=new WeakMap<Batch,[number,number][]>();
/** Mark the vertices from `from` to `to` for the abutment's day lift (WAVERLEY_ABUTMENT_DAY), where they carry no course of their own. */
function dayLift(b:Batch,from:number,to=b.count):void{let r=DAY_LIFT.get(b);if(!r)DAY_LIFT.set(b,r=[]);r.push([from,to]);}
/** Mark the vertices from `from` to `to` (default: the batch's end) as coursed stone, `course` m courses counted from height `base`. */
function masonry(b:Batch,from:number,course:number,base:number,to=b.count):void{
 let r=MASONRY.get(b);if(!r)MASONRY.set(b,r=[]);r.push([from,to,course,base]);
}
/** The batch's per-vertex `paintStone` pairs (course, base; 0 where unmarked), for waverley-frontage.ts's material. */
export function paintStoneAttribute(b:Batch):Float32Array{
 const a=new Float32Array(2*b.count);for(const [f,t,c,y] of MASONRY.get(b)??[])for(let i=f;i<t;i++){a[2*i]=c;a[2*i+1]=y;}
 for(const [f,t] of DAY_LIFT.get(b)??[])for(let i=f;i<t;i++)if(a[2*i]===0)a[2*i+1]=WAVERLEY_ABUTMENT_DAY.flag;
 return a;
}
/** A bridge's outward horizontal direction on side 0 (west) or 1 (east), at mid-length. */
const outwardOf=(f:{length:number;at(s:number,t:number):Pt},side:number):V3=>{const a=f.at(f.length/2,0),c=f.at(f.length/2,1);return side?unit([c[0]-a[0],0,c[1]-a[1]]):unit([a[0]-c[0],0,a[1]-c[1]]);};
type Deck=(p:Pt)=>number;
const lerp=(a:Pt,b:Pt,t:number):Pt=>[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t];
function along(path:readonly Pt[],f:number):Pt{
 const lens=path.slice(1).map((p,i)=>Math.hypot(p[0]-path[i][0],p[1]-path[i][1])),total=lens.reduce((s,l)=>s+l,0);let d=f*total;
 for(let i=0;i<lens.length;i++){if(d<=lens[i]||i===lens.length-1)return lerp(path[i],path[i+1],Math.min(1,d/lens[i]));d-=lens[i];}
 return path.at(-1)!;
}
/**
 * A bridge's own frame from its OSM outline: the two long sides (west and east, each from the north end), the length along the west side,
 * and P(s, t): s metres from the north end, t from 0 (west side) to 1 (east side).
 */
export function bridgeFrame(ring:readonly Pt[]){
 // corners: where the outline turns by more than 45 degrees; of the four sides between them the two longest are the long sides
 const n=ring.length,corners:number[]=[];
 for(let i=0;i<n;i++){const a=ring[(i+n-1)%n],p=ring[i],c=ring[(i+1)%n];
  if(Math.abs(Math.atan2((p[0]-a[0])*(c[1]-p[1])-(p[1]-a[1])*(c[0]-p[0]),(p[0]-a[0])*(c[0]-p[0])+(p[1]-a[1])*(c[1]-p[1])))>Math.PI/4)corners.push(i);}
 if(corners.length!==4)throw Error(`bridge outline: ${corners.length} corners`);
 const sides=corners.map((c,k)=>{const out:Pt[]=[];for(let i=c;;i=(i+1)%n){out.push(ring[i]);if(i===corners[(k+1)%4])break;}return out;});
 const len=(c:Pt[])=>c.slice(1).reduce((s,p,i)=>s+Math.hypot(p[0]-c[i][0],p[1]-c[i][1]),0);
 const [l0,l1]=[...sides].sort((a,b)=>len(b)-len(a)).map(c=>c[0][1]<c.at(-1)![1]?c:[...c].reverse());
 const mx=(c:Pt[])=>c.reduce((s,p)=>s+p[0],0)/c.length,[west,east]=mx(l0)<mx(l1)?[l0,l1]:[l1,l0];
 const length=west.slice(1).reduce((s,p,i)=>s+Math.hypot(p[0]-west[i][0],p[1]-west[i][1]),0);
 const at=(s:number,t:number):Pt=>lerp(along(west,s/length),along(east,s/length),t);
 const width=(s:number)=>{const a=at(s,0),b=at(s,1);return Math.hypot(b[0]-a[0],b[1]-a[1]);};
 return {west,east,length,at,width};
}
type Frame=ReturnType<typeof bridgeFrame>;
/**
 * Waverley Bridge's deck (wave 3, MEASURED centreline probe): the unwarped context DTM on the bridge's centreline at its north and south
 * ends (about 9.9 m and 8.7 m over the rails), linear in z between, clamped beyond. The outline's corners fall off the bridge on the coarse
 * DTM grid (6.9 and 5.4 m, which put the deck under the shed glazing); the 6.0-6.6 m dip mid-way (z 60-69) is DTM noise under the
 * girders and is not followed. Also the S6 ramps' deck (waverley-footbridges.ts waverleyBridgeDeck).
 */
export function waverleyBridgeDeckRule(ring:readonly Pt[],context:{heightAt(x:number,z:number):number}):(p:Pt)=>number{
 const f=bridgeFrame(ring),[a,b]=[f.at(0,.5),f.at(f.length,.5)].sort((p,q)=>p[1]-q[1]),y0=context.heightAt(...a),y1=context.heightAt(...b);
 return p=>y0+(y1-y0)*Math.max(0,Math.min(1,(p[1]-a[1])/(b[1]-a[1])));
}
const dir=(a:Pt,b:Pt):V3=>unit([b[0]-a[0],0,b[1]-a[1]]);

/**
 * Waverley Bridge's stone deck-edge parapets, as R-wv2-b2 shows them: one continuous pale coping graded with the deck over a run of sunk
 * panels, each framed top and bottom, between slim pilasters, on a plinth. Wave 3: replaces the stepped block parapet (per-bay level
 * boxes, heavy post blocks). Pitch 2.2 m, pilasters 0.36 m, 7 cm relief: ASSUMED, photo-scaled.
 */
function parapets(b:Batch,f:Frame,deck:Deck):void{
 const pitch=2.2,H=WAVERLEY_BRIDGE.parapet,K=WAVERLEY_BRIDGE.coping,P=WAVERLEY_PARAPET,stone=C(BRIDGE_COLOURS.balustrade),sunk=C(BRIDGE_COLOURS.panel),cope=C(BRIDGE_COLOURS.coping);
 for(const side of [0,1]){
  const sign=side===0?-1:1;
  // a band centred 0.25 m in from the deck edge, `half` either side of that line, from `low` to `high` over the deck at each corner
  // wave 13: every run but the coping drops its outward face (behind WAVERLEY_PARAPET_SKIN) and its bottom (on what it stands on)
  const out=outwardOf(f,side),run=(s0:number,s1:number,half:number,low:number,high:number,color:Rgb,whole=false)=>
   bridgePrism(b,bridgeBand(f,Math.max(0,s0),Math.min(f.length,s1),side,-sign*.25-half,-sign*.25+half),p=>deck(p)+low,p=>deck(p)+high,color,whole?undefined:out);
  const count=Math.max(1,Math.round(f.length/pitch)),step=f.length/count,from=b.count;
  const top=H-K-.08,r0=P.plinth,r1=top-P.rail;// the recess between the plinth and the top rail
  for(let i=0;i<count;i++){
   const s=i*step,s1=s+step;
   run(s,s1,.22,-.05,r0,sunk);// plinth
   run(s,s1,.17,r1,top,stone);// the top rail under the bed moulding
   run(s,s1,.2,top,H-K,sunk);// bed moulding
   run(s,s1,.24,H-K,H,cope,true);// the coping, a thin slab overhanging both faces (wave 4)
   // wave 12: two raised square panels a bay, each standing proud of a shadowed recess that frames it
   for(let k=0;k<P.perBay;k++){const a=s+step*k/P.perBay,c=a+step/P.perBay,m=(a+c)/2,w=((c-a)-P.pilaster-2*P.margin)/2;
    run(a,c,P.recessHalf,r0,r1,C(P.recess));
    // pass 2: the recess's top and north (left from the Mound) margins catch the light, its bottom and south margins stay shaded
    {const l=a+P.pilaster/2;run(l,c-P.pilaster/2,P.recessHalf+.01,r1-P.margin,r1,C(P.lit));run(l,l+P.margin,P.recessHalf+.01,r0,r1-P.margin,C(P.lit));}
    run(m-w,m+w,P.panelHalf,r0+P.margin,r1-P.margin,C(P.panel));}
  }
  for(let i=0;i<=count*P.perBay;i++){const s=i*step/P.perBay;run(s-P.pilaster/2,s+P.pilaster/2,.21,r0,top,stone);}// pilasters, up under the coping (wave 4: no notch at the bed moulding)
  leanOut(b,from,outwardOf(f,side),WAVERLEY_BRIDGE.lean.stone);
  // the recesses stay in shade: no extra sun on their faces (the leanOut above marks them; unmark by colour)
  {const m=SUN.get(b),rc=C(P.recess);if(m)for(let v=from;v<b.count;v++)if(Math.abs(b.colors[3*v]!-rc[0])<1e-6&&Math.abs(b.colors[3*v+1]!-rc[1])<1e-6&&Math.abs(b.colors[3*v+2]!-rc[2])<1e-6)m.delete(v);}
  // wave 24 (WAVERLEY_PARAPET_INNER): the deck-side faces take extra sun, the recesses still none (wave 12's shaded recess)
  {const o=outwardOf(f,side),rc=C(P.recess);let m=SUN.get(b);if(!m)SUN.set(b,m=new Map());
   for(let v=from;v<b.count;v++)if(-(b.normals[3*v]!*o[0]+b.normals[3*v+2]!*o[2])>=.5&&!(Math.abs(b.colors[3*v]!-rc[0])<1e-6&&Math.abs(b.colors[3*v+1]!-rc[1])<1e-6&&Math.abs(b.colors[3*v+2]!-rc[2])<1e-6))m.set(v,-WAVERLEY_PARAPET_INNER);}
  parapetSkin(b,f,deck,side,count,step);
 }
}
/** WAVERLEY_PARAPET_SKIN: the outward elevation of one side's parapet and cornice, `count` bays of `step` m. */
function parapetSkin(b:Batch,f:Frame,deck:Deck,side:number,count:number,step:number):void{
 const S=WAVERLEY_PARAPET_SKIN,W=WAVERLEY_BRIDGE,sign=side?1:-1,out=outwardOf(f,side),lo=-W.cornice,hi=W.parapet-W.coping;
 const at=(s:number,o:number,y:number):V3=>{const [x,z]=f.at(s,side+sign*o/f.width(s));return [x,deck([x,z])+y,z];};
 const face=(s0:number,s1:number,y0:number,y1:number,c:number,o:number)=>{if(s1-s0>1e-3&&y1-y0>1e-4)b.poly([at(s0,o,y0),at(s1,o,y0),at(s1,o,y1),at(s0,o,y1)],undefined,{facing:out,color:C(c)});};
 // pass 2: below `split` on the cornice's plane, above it stepped back under the coping
 const quad=(s0:number,s1:number,y0:number,y1:number,c:number)=>{face(s0,s1,y0,Math.min(y1,S.split),c,S.out);face(s0,s1,Math.max(y0,S.split),y1,c,S.upper);};
 // north is s's low end; the end pier (WAVERLEY_BRIDGE_END) cases the first along m
 const shades:[number,number,number,number][]=[],from=b.count,first=WAVERLEY_BRIDGE_END.along;
 for(let i=0;i<=count;i++){const s=i*step;quad(Math.max(first,s-S.pilaster/2),Math.min(f.length,s+S.pilaster/2),lo,hi,S.stone);}
 for(let i=0;i<count;i++){const a=Math.max(first,i*step+S.pilaster/2),c=(i+1)*step-S.pilaster/2;if(c-a<1)continue;
  const b0=lo+S.base,r=S.rail,L=S.litMargin,D=S.shadeMargin;
  quad(a,c,r,hi,S.stone);quad(a,c,lo,b0,S.stone);// the top rail and the bottom band
  quad(a,a+L,b0,r,S.lit);// the north margin, lit
  quad(a+L,c-D,r-L,r,S.lit);// the top margin, lit
  quad(a+L,c-D,b0+D,r-L,S.panel);// the raised panel
  shades.push([c-D,c,b0,r],[a+L,c-D,b0,b0+D]);// the south and bottom margins, in shade
  // the step's ledge, so no gap shows from above
  {const y=S.split,p=[at(a-S.pilaster/2,S.out,y),at(c+S.pilaster/2,S.out,y),at(c+S.pilaster/2,S.upper,y),at(a-S.pilaster/2,S.upper,y)];b.poly(p,undefined,{facing:[0,1,0],color:C(S.stone)});}
 }
 leanOut(b,from,out,W.lean.stone);
 for(const [s0,s1,y0,y1] of shades)quad(s0,s1,y0,y1,S.shade);
}
/** The deck's edge plate girders, 0.06 m proud of each long side: web to WAVERLEY_BRIDGE.girder under the deck, a bottom flange, stiffeners. */
function fascia(b:Batch,f:Frame,deck:Deck,stiffener:number):void{
 const W=WAVERLEY_BRIDGE,web=C(W.colour.girder),flange=C(W.colour.flange),stone=C(BRIDGE_COLOURS.panel);
 for(const side of [0,1])for(const part of ['girder','stone'] as const){const from=b.count;
  for(let s=0;s+.2<f.length;s+=stiffener){
   const s1=Math.min(f.length,s+stiffener),t=side,a=f.at(s,t),c=f.at(s1,t),m=f.at((s+s1)/2,t),y=deck(m),out:V3=side?dir(f.at(s,0),f.at(s,1)):dir(f.at(s,1),f.at(s,0));
   const o=(p:Pt,k:number):Pt=>[p[0]+out[0]*k,p[1]+out[2]*k];
   if(part==='stone'){wallBox(b,o(a,.1),o(c,.1),y-W.cornice,y+.05,.1,stone,.005);continue;}// wave 5: the stone cornice over the girder's top
   // wave 5 (R-wv2-b: a dark line where the cornice overhangs the girder): a 7 cm shadow strip on the web under it (ASSUMED)
   // wave 10 fix 3 (p2 LAND score: 2 cm offsets fought the web at the Mound's 245 m and read dotted): the shadow bands 0.1 m deep in
   // front of the web's face (0.11 m out), under the cornice and over the bottom flange, solid boxes flush with the flange's face
   {const G=WAVERLEY_GIRDER_SHADOW,dark=C(G.colour);
    wallBox(b,o(a,.16),o(c,.16),y-W.cornice-G.top,y-W.cornice,.05,C(W.colour.soffit));// the wave-5 line's soffit dark (its test)
    // wave 25 pass 2 (the p1 HOLD score: a 3 px dark line across the middle of the deepened girder face, Mound y 460-462): the line over
    // the bottom flange moves down to the plate's foot (WAVERLEY_GIRDER_PLATE), so the web and plate read as one face
    {const foot=y-W.girder-WAVERLEY_GIRDER_PLATE.drop;wallBox(b,o(a,.16),o(c,.16),foot+W.flange,foot+W.flange+G.flange,.05,dark);}}
   wallBox(b,o(a,.06),o(c,.06),y-W.girder,y-.02,.05,web,.005);
   // wave 25 pass 3 (the p2 HOLD score: a 1-2 px seam across the deepened girder face, Mound y 470-472, where this flange stood 0.04 m
   // proud between the web and the plate): the flange sits inside the web's box, so web and plate read as one plate
   wallBox(b,o(a,0),o(c,0),y-W.girder,y-W.girder+W.flange,.04,flange,.005);
   // pass 3 (p1 score: the stiffeners ran up through the stone cornice band): from the flange to the cornice's underside only
   // wave 25: down the plate (WAVERLEY_GIRDER_PLATE) to its foot
   {const lo=y-W.girder-WAVERLEY_GIRDER_PLATE.drop+.02,hi=y-W.cornice-.09;
    obox(b,[o(a,.14)[0],(lo+hi)/2,o(a,.14)[1]],dir(a,c),[0,1,0],out,[W.stiffener.half,(hi-lo)/2,W.stiffener.proud],C(W.colour.stiffener));}
  }
  // wave 12 (WAVERLEY_GIRDER_PLATE): the plate under the girder; wave 25: lit as the web (before the lean, was after it, in shade)
  if(part==='girder'){const G=WAVERLEY_GIRDER_PLATE;
   for(let s=0;s+.2<f.length;s+=stiffener){const s1=Math.min(f.length,s+stiffener),a=f.at(s,side),c=f.at(s1,side),y=deck(f.at((s+s1)/2,side)),out:V3=side?dir(f.at(s,0),f.at(s,1)):dir(f.at(s,1),f.at(s,0));
    const o=(p:Pt,k:number):Pt=>[p[0]+out[0]*k,p[1]+out[2]*k];wallBox(b,o(a,G.out),o(c,G.out),y-W.girder-G.drop,y-W.girder,.05,C(G.colour),.005);}}
  leanOut(b,from,outwardOf(f,side),W.lean[part]);
 }
}
/**
 * Under the deck (wave 4): the brick-arch soffit in shadow, a girder on each column line along the bridge, and a cross-head on each support
 * line, so the Mound view reads seven spans on their columns. Returns the support lines' along-bridge stations.
 */
/** The level of the end pier's cap underside at its north end (the deck's height there plus the parapet, less the cap). */
const y0Cap=(f:Frame,deck:Deck,E:typeof WAVERLEY_BRIDGE_END)=>deck(f.at(0,.5))+WAVERLEY_BRIDGE.parapet+E.over-E.capDepth;
/** The north end pier (WAVERLEY_BRIDGE_END). Returns its outward faces' extent for the tests. */
function northEnd(b:Batch,f:Frame,deck:Deck):{low:number;high:number}{
 const E=WAVERLEY_BRIDGE_END,W=WAVERLEY_BRIDGE,stone=C(E.stone),cap=C(E.cap),y=deck(f.at(0,.5)),low=y-W.girder-E.below,high=y+W.parapet+E.over;
 for(const side of [0,1]){const sign=side===0?-1:1,from=b.count;
  // across offsets: sign*k is k m outward of the deck edge (the parapet's face 0.01 m out, the stiffeners' 0.24)
  const top=(p:Pt)=>deck(p)+W.parapet+E.over;// graded with the deck, as the coping
  // wave 11: coursed, alternate courses a darker stone, up to the cap
  const capLow=(p:Pt)=>top(p)-E.capDepth,ring=bridgeBand(f,0,E.along,side,-sign*1,sign*(.24+E.proud));
  for(let y=low,i=0;y<y0Cap(f,deck,E);y+=E.course,i++){const y1=Math.min(y+E.course,y0Cap(f,deck,E));bridgePrism(b,ring,()=>y,p=>y1>=y0Cap(f,deck,E)?capLow(p):y1,i%2?C(E.stone2):stone);}
  dayLift(b,from);// wave 21 pass 3: the coursed stone, not the cap
  bridgePrism(b,bridgeBand(f,0,E.along+E.capProud,side,-sign*(1+E.capProud),sign*(.24+E.proud+E.capProud)),capLow,top,cap);
  leanOut(b,from,outwardOf(f,side),W.lean.stone);
  // the cap's shadow line on the outward face, 6 mm proud (wave 13: no bed joints)
  {const out=outwardOf(f,side),o=.24+E.proud+.006,at=(s:number,y:number):V3=>{const [x,z]=f.at(s,side+sign*o/f.width(s));return [x,y,z];},q=(y0:number,y1:number,c:number)=>b.poly([at(0,y0),at(E.along,y0),at(E.along,y1),at(0,y1)],undefined,{facing:out,color:C(c)});
   q(y0Cap(f,deck,E)-E.capShadow,y0Cap(f,deck,E),E.jointColour);}}
 // the end face across the deck, stone from under the girders to the deck
 bridgePrism(b,bridgeBand(f,0,.3,.5,-f.width(0)/2,f.width(0)/2),()=>low,p=>deck(p)-.02,stone);
 return {low,high};
}
function underDeck(b:Batch,f:Frame,deck:Deck,lines:readonly {s:number;cols:number[][]}[]):void{
 const W=WAVERLEY_BRIDGE,dark=C(W.colour.soffit),head=C(W.colour.girder),low=(p:Pt)=>deck(p)-W.girder,slab=(p:Pt)=>deck(p)-W.soffit;
 for(let s=0;s<f.length;s+=7){const s1=Math.min(f.length,s+7),q=[f.at(s,.01),f.at(s,.99),f.at(s1,.99),f.at(s1,.01)].map(p=>[p[0],slab(p),p[1]] as V3);
  b.poly([q[0],q[3],q[2],q[1]],undefined,{normal:[0,-1,0],color:dark});}
 // the longitudinal girders: seven across (the column count per support line, HES), the outer ones are the fascia girders
 for(let k=1;k<=5;k++){const t=k/6;for(let s=0;s<f.length;s+=10)bridgePrism(b,bridgeBand(f,s,Math.min(f.length,s+10),t,-.2,.2),low,slab,dark);}
 // a cross-head over each support line's columns, column to column, run on to the edge girders across the deck, within the girders'
 // depth (wave 4 fix: no dark ends standing proud under the fascia); wave 5: their ends at the elevations lean as the fascia does
 const heads=b.count;
 for(const line of lines){const pts=line.cols.map(c=>[c[0],c[1]] as Pt),ax=dir(f.at(line.s,0),f.at(line.s,1)),w=f.width(line.s);
  const first=pts[0],last=pts.at(-1)!,w0=f.at(line.s,0),w1=f.at(line.s,1),reachTo=(p:Pt,e:Pt)=>Math.abs((e[0]-p[0])*ax[0]+(e[1]-p[1])*ax[2]);
  const ends:Pt[]=[[first[0]-ax[0]*reachTo(first,w0),first[1]-ax[2]*reachTo(first,w0)],[last[0]+ax[0]*reachTo(last,w1),last[1]+ax[2]*reachTo(last,w1)]];
  const path=[ends[0],...pts,ends[1]];
  for(let i=1;i<path.length;i++){const a=path[i-1],c=path[i],m:Pt=[(a[0]+c[0])/2,(a[1]+c[1])/2];if(w>0)wallBox(b,a,c,low(m),slab(m),.3,head);}}
 for(const side of [0,1])leanOut(b,heads,outwardOf(f,side));
}
/**
 * One of Waverley Bridge's cast-iron columns (HES LB30270: octagonal, tapering, Gothic base, bracketed top), from the platform to the
 * girders' underside, with four brackets along and across the deck.
 */
// Wave 8 (F4, frontage baseline 8b85c035: from the Mound the columns read as heavy fluted clusters, x 345-385, 530-560, 900-940,
// 1145-1175; R-wv2-b: slim and recessive, the space under the deck seen through): the shaft 0.12-0.15 m to its facets (was 0.18-0.23),
// a lighter base and cap, two brackets a side (were three, 0.6 m), and a line's rear columns at `scale` 0.6 of that, so the seven on a line
// no longer overlap into a cluster from the Mound (ASSUMED proportions)
export const WAVERLEY_BRIDGE_COLUMN_SHAPE={foot:.15,neck:.12,rear:.6} as const;
function bridgeColumn(b:Batch,x:number,z:number,bottom:number,top:number,ax:V3,az:V3,paint:number=BRIDGE_COLOURS.column,scale=1):void{
 const K=WAVERLEY_BRIDGE_COLUMN,S=WAVERLEY_BRIDGE_COLUMN_SHAPE,col=C(paint),ph=Math.atan2(ax[2],ax[0])+Math.PI/8,r=(a:number)=>scale*a/Math.cos(Math.PI/8);
 // the base: a square plinth, a chamfered octagonal step, then the moulded foot of the shaft
 obox(b,[x,bottom+.15,z],ax,[0,1,0],az,[scale*(K.base-.1),.15,scale*(K.base-.1)],col);
 revolve(b,x,z,[[r(.28),bottom+.3],[r(.28),bottom+.5],[r(.21),bottom+.68],[r(.21),bottom+.85],[r(S.foot),bottom+.95],[r(S.neck),top-.45],[r(.19),top-.38],[r(.21),top-.2],[r(.25),top-.2],[r(.25),top],[0,top]],8,col,ph);
 for(const [u,k] of [[ax,1],[ax,-1],[az,1],[az,-1]] as [V3,number][]){const d:V3=[u[0]*k,0,u[2]*k],up:V3=[0,1,0],side=unit(crossV(up,d));
  for(let i=0;i<2;i++){const reach=scale*(.24+.12*i),h=scale*(.14+.14*i);obox(b,[x+d[0]*(scale*.18+reach/2),top-h/2,z+d[2]*(scale*.18+reach/2)],d,up,side,[reach/2,h/2,.04],col);}}
}

/**
 * Wave 6 (F4, R-wv2-b: under Waverley Bridge the Mound sees a deep black shadow; the scene has no cast shadows, so the platforms, walls and
 * columns under the 25 m deck stood in full sun): a shade on the west elevation, `inset` m in from the deck edge, from the girders' underside
 * to under the drawn ground, one-sided facing west, drawn as a dark translucent veil (`opacity`, ASSUMED to match the photo's near-black,
 * MEASURED about RGB 2-10 under the girder). What stands under the deck (columns, platforms, walls, trains) reads through it, darkened;
 * it is invisible from the east, inside the station. Returns the panels' corners for the tests.
 */
/** Wave 6: where Waverley Bridge's night lamps stand along its frame (s from the north end) and across it (t, kerbs) (ASSUMED); drawn by
 *  waverley-lamps.ts, and the parapet's night wash pools round them (waverley-night.ts). */
export const WAVERLEY_BRIDGE_LAMPS={pitch:24,first:6,sides:[.07,.93],at(length:number):number[]{const out:number[]=[];for(let s=this.first;s<length-4;s+=this.pitch)out.push(s);return out;}} as const;
/** Wave 7 pass 3 (lead, on the p1 score: a second, deeper veil turned the under-deck black by day, darker than at 22:00, and hid the
 *  platforms and kiosk R-wv2-b shows through it; removed): one veil, a little lighter (0.82 before), so the platforms beyond read in deep shade. */
// pass 3e: 0.75 still left noon (sRGB 23-36) darker than 22:00 (35-43, the platform lamps under the deck): 0.62
export const WAVERLEY_BRIDGE_SHADE={inset:.15,opacity:.62,step:3,below:.3,
 /** p1 score fix: the veil fades in over `feather` m from each end of the bridge (a hard end split a lit hut in the Mound view, ASSUMED) */
 feather:4,
 /** after dark the veil thins by this fraction (waverley-night.ts), so the lamplit platforms under the deck read through it (ASSUMED) */
 night:.35,// pass 3d (br8: the under-deck brighter at 22:00 than at noon, sRGB 45 against 25; the pale rear columns lamp-lit white): was 0.6
 /** Wave 7 (F4 night: the under-deck read near black, with no light from below): after dark the outer veil takes a warm tint, graded
  *  from full at its foot to none at the girders, as lamplight from the platforms under the deck (linear RGB at full night, set by
  *  waverley-night.ts; ASSUMED tone, tuned from captures) */
 glow:[.07,.04,.017] as readonly [number,number,number]} as const;
type ShadePanel={a:Pt;c:Pt;top:[number,number];bottom:[number,number]};
export function waverleyBridgeShade(b:Batch,ring:readonly Pt[],deck:Deck,ground:(x:number,z:number)=>number){
 const f=bridgeFrame(ring),S=WAVERLEY_BRIDGE_SHADE,out=outwardOf(f,0),alpha:number[]=[],glow:number[]=[],n=Math.ceil(f.length/S.step);
 const cells=Array.from({length:n},(_,i)=>{const s0=i*f.length/n,s1=(i+1)*f.length/n,at=(s:number):Pt=>f.at(s,S.inset/f.width(s)),a=at(s0),c=at(s1);
  const top:[number,number]=[deck(a)-WAVERLEY_BRIDGE.girder,deck(c)-WAVERLEY_BRIDGE.girder];
  const bottom:[number,number]=[Math.min(top[0],ground(...a)-S.below),Math.min(top[1],ground(...c)-S.below)];
  return {s0,s1,a,c,top,bottom,drawn:!(top[0]-bottom[0]<.3&&top[1]-bottom[1]<.3)};});
 // the fade runs in from wherever the drawn veil ends (the ground may cut it short of the bridge's ends)
 const drawn=cells.filter(q=>q.drawn),first=drawn[0]?.s0??0,last=drawn.at(-1)?.s1??f.length;
 const fade=(s:number)=>Math.max(0,Math.min(1,Math.min(s-first,last-s)/S.feather)),panels:ShadePanel[]=[];
 for(const {s0,s1,a,c,top,bottom,drawn:on} of cells){if(!on)continue;
  const from=b.count;
  b.poly([[a[0],bottom[0],a[1]],[c[0],bottom[1],c[1]],[c[0],top[1],c[1]],[a[0],top[0],a[1]]],undefined,{facing:out});
  // wave 7: the night glow's grade, 1 at the foot to 0 at the girders (WAVERLEY_BRIDGE_SHADE.glow)
  for(let v=from;v<b.count;v++){const dx=b.positions[3*v]!-a[0],dz=b.positions[3*v+2]!-a[1],atA=Math.hypot(dx,dz)<1e-6,k=atA?0:1;
   alpha[v]=atA?fade(s0):fade(s1);glow[v]=Math.max(0,Math.min(1,(top[k]-b.positions[3*v+1]!)/Math.max(1e-6,top[k]-bottom[k])));}
  panels.push({a,c,top,bottom});
 }
 return {panels,outward:out,alpha:Float32Array.from(alpha),glow:Float32Array.from(glow)};
}

/**
 * Wave 7 (F4, frontage baseline 8965d8d0: from the Mound the west end, x 0-410, y 360-550, was a tall blank buff plane, Princes Mall's west
 * end and south flank standing over the station's north-west corner; R-wv2-b shows the trees of East Princes Street Gardens there, the
 * bridge running into them). The gardens' trees at the bridge's north-west corner, on the mapped grass west of the mall and north of the
 * bridge (the drawn ground cover, MEASURED 0.5-3 m over the rails): x, z and height (m). Places, heights and spread ASSUMED (mature
 * sycamore and lime, R-wv2-b; the city's mapped trees take 8-14 m, these the larger park specimens the photo shows level with the mall's
 * roof); each crown keeps clear of the bridge, the mall and the station roofs (tested).
 */
// Wave 10 (F4, frontage baseline 9ae434f3: the bridge end x 0-200 in the Mound view stood against Princes Mall's cream flank): a sixth
// tree behind the deck's north end, so the deck runs into greenery as R-wv2-b shows (place found by search against this test's rules)
// Wave 12 pass 2 (the p1 LAND score: the new north abutment hid this tree's foliage at Mound x 160-180, y 450-470): the sixth tree moved
// from behind the deck's end (-87.5, -24) to in front of it, 7 m west of the bridge's line and 3 m north of its end (MEASURED: 7.6 m
// from the outline, 5.8 m from the nearest track centre, on the gardens' ground at rail level), so the abutment stands in its foliage
export const WAVERLEY_BRIDGE_GARDEN={trees:[[-96,-32,18],[-93.5,-26.5,16],[-99,-23.5,15],[-91.5,-38.5,17],[-89.5,-30.5,15],[-107.7,-11.8,14]] as readonly (readonly [number,number,number])[],
 /** crown radius and depth as shares of the height (CROWN_SPREAD / crownDepth's tree values, a little narrower to clear the roofs) */
 spread:.36,depth:.42,
 /** fix 4 (p2 LAND score: the sixth tree's hashed leaf read olive-khaki, 88,98,46, against the others' dark greens, 21,47,16): a tree's
  *  leaf colour taken from the listed tree's seeds instead of its own (-1: its own) */
 leafFrom:[-1,-1,-1,-1,-1,0] as readonly number[],
 /** Wave 13 (F4, frontage baseline 30f13284, both scorers: the abutment still a pale block, Mound x 122-222 y 424-566, where R-wv2-b
  *  shows mostly greenery): shrubs at its west foot, x, z and height (m), 2-3.5 m north of the bridge's end and 2-3 m west of its line
  *  on the gardens' ground at rail level (MEASURED: 4.5-6.5 m from the nearest track centre, so each crown stays clear of it), crowns
  *  `shrubSpread` of the height wide and down to the ground, in the first garden tree's leaf, in the same instanced draw. ASSUMED sizes. */
 shrubs:[[-103.3,-12.7,5],[-103.9,-14.3,6],[-102.6,-13.6,4.2]] as readonly (readonly [number,number,number])[],shrubSpread:.5,shrubDepth:.5} as const;
const hash01=(x:number,z:number,k:number)=>{const v=Math.sin(x*12.9898+z*78.233+k*37.719)*43758.5453;return v-Math.floor(v);};
/** The gardens' trees (WAVERLEY_BRIDGE_GARDEN): lobed crowns in the city's leaf program (one instanced draw), trunks in `paint`. */
export function waverleyBridgeGarden(paint:Batch,ground:(x:number,z:number)=>number){
 const G=WAVERLEY_BRIDGE_GARDEN,trees=G.trees.map(([x,z,height])=>({x,z,y:ground(x,z),height,crown:height*G.spread,depth:height*G.depth}));
 const shrubs=G.shrubs.map(([x,z,height])=>({x,z,y:ground(x,z),height,crown:height*G.shrubSpread,depth:height*G.shrubDepth}));
 const geo=crownGeometry(3),mat=leafBreakup(new THREE.MeshLambertMaterial({color:0xffffff})),mesh=new THREE.InstancedMesh(geo,mat,trees.length+shrubs.length);
 const m=new THREE.Matrix4(),col=new THREE.Color(),bark=C(0x4a3f33);
 trees.forEach((t,i)=>{const f=crownShape(hash01(t.x,t.z,1),hash01(t.x,t.z,2),hash01(t.x,t.z,3)*.84,hash01(t.x,t.z,4));// never the tall narrow form
  const q=new THREE.Quaternion().setFromEuler(new THREE.Euler(f.lean.x,hash01(t.x,t.z,5)*6.283,f.lean.z));
  m.compose(new THREE.Vector3(t.x,t.y+t.height-t.depth,t.z),q,new THREE.Vector3(t.crown*f.sx,t.depth,t.crown*f.sz));mesh.setMatrixAt(i,m);
  const L=G.leafFrom[i]??-1,lt=L>=0?trees[L]!:t;mesh.setColorAt(i,leafColour(hash01(lt.x,lt.z,6),hash01(lt.x,lt.z,7),col,false));
  const r=trunkRadius(t.height);revolve(paint,t.x,t.z,[[r,t.y-.4],[r*.8,t.y+t.height-t.depth]],4,bark,Math.PI/4);});
 // wave 13: the shrubs, crowns to the ground (no trunk), in the first tree's leaf
 shrubs.forEach((t,k)=>{const f=crownShape(hash01(t.x,t.z,1),hash01(t.x,t.z,2),hash01(t.x,t.z,3)*.84,hash01(t.x,t.z,4)),q=new THREE.Quaternion().setFromEuler(new THREE.Euler(0,hash01(t.x,t.z,5)*6.283,0));
  m.compose(new THREE.Vector3(t.x,t.y+t.height-t.depth,t.z),q,new THREE.Vector3(t.crown*f.sx,t.depth,t.crown*f.sz));mesh.setMatrixAt(trees.length+k,m);
  const lt=trees[0]!;mesh.setColorAt(trees.length+k,leafColour(hash01(lt.x,lt.z,6),hash01(lt.x,lt.z,7),col,false));});
 mesh.instanceMatrix.needsUpdate=true;if(mesh.instanceColor)mesh.instanceColor.needsUpdate=true;mesh.name='waverley-bridge-garden-crowns';mesh.computeBoundingSphere();
 return {mesh,trees,shrubs,triangles:(trees.length+shrubs.length)*geo.getAttribute('position').count/3};
}

/** A ruled band of the bridge, with across offsets in metres from the centre or either edge. */
function bridgeBand(f:Frame,s0:number,s1:number,t:number,offset0:number,offset1:number):Pt[]{
 const at=(s:number,d:number)=>f.at(s,t+d/f.width(s));
 return [at(s0,offset0),at(s0,offset1),at(s1,offset1),at(s1,offset0)];
}

/** A coloured prism on an exact plan ring, with independently graded top and bottom. Wave 13: given `hidden`, the side facing that
 *  way and the bottom are not drawn (the parapet's faces behind WAVERLEY_PARAPET_SKIN or on what they stand on). */
function bridgePrism(b:Batch,ring:Pt[],bottom:Deck,top:Deck,color:Rgb,hidden?:V3,lid=true):void{
 const lift=(p:Pt,y:Deck):V3=>[p[0],y(p),p[1]];
 const r=ccw(ring),cx=r.reduce((s,p)=>s+p[0],0)/r.length,cz=r.reduce((s,p)=>s+p[1],0)/r.length;
 for(let i=0;i<r.length;i++){
  const p=r[i],q=r[(i+1)%r.length];
  if(hidden){const n=unit([q[1]-p[1],0,p[0]-q[0]]),o=(n[0]*((p[0]+q[0])/2-cx)+n[2]*((p[1]+q[1])/2-cz))>0?1:-1;if(o*(n[0]*hidden[0]+n[2]*hidden[2])>.9)continue;}
  b.poly([lift(q,bottom),lift(p,bottom),lift(p,top),lift(q,top)],undefined,{color});
 }
 if(lid)b.poly(r.map(p=>lift(p,top)),undefined,{normal:[0,1,0],color});
 if(!hidden)b.poly(r.map(p=>lift(p,bottom)),undefined,{normal:[0,-1,0],color});
}

function northPier(b:Batch,f:Frame,deck:Deck,s0:number,s1:number,bottom:number){
 const start=b.count,P=NORTH_PAINT;
 const sm=(s0+s1)/2;
 const band=(a:number,c:number,d:number)=>bridgeBand(f,s0+a,s1-a,.5,-c,d);
 // Measure the entire footprint, including the pilasters and projecting caps.
 const reach=.8;
 const ring=[f.at(s0,-reach/f.width(s0)),f.at(s0,1+reach/f.width(s0)),
  f.at(s1,1+reach/f.width(s1)),f.at(s1,-reach/f.width(s1))];
 const core=band(0,f.width(sm)/2+.32,f.width(sm)/2+.32),top=Math.min(...core.map(deck))-NORTH_BRIDGE.deckDepth,caps:{deck:number;crown:number;spring:number}[]=[];
 for(let y=bottom,i=0;y<top;y+=.32,i++){
  const col=P.core[i%P.core.length];
  bridgePrism(b,core,()=>y,()=>Math.min(y+.32,top),col);
 }
 for(const side of [0,1]){
  const sign=side===0?-1:1;
  // Wave 3 (R-wv1-a, R-wv2-c): a rusticated shaft from the ground, 0.64 m courses every other one 5 cm proud (ASSUMED from the photos),
  // a capital at the arch springing, the cornice at the deck and a cap about 1 m proud of the parapet, not a storey.
  const base=deck(f.at(sm,side)),cap=base+NORTH_BRIDGE.parapet+NORTH_PIER.shaft,litFrom=b.count,sideFrom=b.count;
  for(let y=bottom,i=0;y<cap;y+=.64,i++){
   const e=i%2?0:.05,course=bridgeBand(f,s0+.16-e,s1-.16+e,side,-sign*(.63+e),sign*(.65+e));
   // wave 6: the tone hashed per course and side (weathered), the recessed courses always from the darker pair
   const h=Math.floor(Math.abs(Math.sin((i+1)*12.9898+side*78.233+s0*.37)*43758.5453)*4)%4;
   bridgePrism(b,course,()=>y,()=>Math.min(y+.64,cap),P.stone[i%2?(h%2?3:1):h]);
  }
  // wave 25 (F3): the joints on the outward faces; pass 2: a bed joint at every course (NORTH_PIER.joint), 6 mm proud of the proud course
  {const K=NORTH_PIER,out=outwardOf(f,side),jc=C(K.jointColour),face=(s:number,o:number,y:number):V3=>{const [x,z]=f.at(s,side+sign*o/f.width(s));return [x,y,z];};
   for(let y=bottom+.64;y<cap-.1;y+=.64)b.poly([face(s0+.11,.706,y-K.joint/2),face(s1-.11,.706,y-K.joint/2),face(s1-.11,.706,y+K.joint/2),face(s0+.11,.706,y+K.joint/2)],undefined,{facing:out,color:jc});
   // pass 3 (the p2 HOLD score: across-joint contrast fell from BASE's 4.05 to 2.59, the piers read as stripes): wave 7's perpends back,
   // `block` m apart and staggered half a block a course, so the shafts read as ashlar
   for(let y=bottom,i=0;y<cap;y+=.64,i++){const e=i%2?0:.05,top=Math.min(y+.64,cap);
    for(let s=s0+.16+K.block*(1+.5*(i%2));s<s1-.16-.3;s+=K.block)b.poly([face(s-K.perpend/2,.656+e,y),face(s+K.perpend/2,.656+e,y),face(s+K.perpend/2,.656+e,top),face(s-K.perpend/2,.656+e,top)],undefined,{facing:out,color:jc});}}
  // pass 3b (p1 score: the piers MEASURED sRGB 28-33 from wv-north-bridge-west against R-wv1-a's 45-50): the outward face takes the
  // arcade's extra sun (bridgeSun), as the fill and fascia beside it do
  leanOut(b,litFrom,outwardOf(f,side),NORTH_PIER.lean);
  masonry(b,litFrom,NORTH_PIER.fine,bottom);// wave 15: the shaft finely coursed (PAINT_MASONRY)
  const moulding=bridgeBand(f,s0+.06,s1-.06,side,-sign*.71,sign*.8);
  const spring=base-NORTH_BRIDGE.deckDepth-NORTH_BRIDGE.rib.depth-NORTH_BRIDGE.rise;
  // wave 4 (F3): the capital at the springing a pale dressed impost 0.35 m deep, to the pier's 0.8 m reach and 0.16 m past its pilaster ends, over a 0.3 m necking, so it reads from wv-north-bridge-west
  if(spring-.65>bottom){bridgePrism(b,bridgeBand(f,s0,s1,side,-sign*.9,sign*.8),()=>spring-.35,()=>spring,P.dressing);bridgePrism(b,bridgeBand(f,s0+.04,s1-.04,side,-sign*.76,sign*.72),()=>spring-.65,()=>spring-.35,P.stone[2]);}
  {const ys=base-NORTH_BRIDGE.deckDepth-NORTH_BRIDGE.rise;if(ys-NORTH_PIER.springDepth>bottom)bridgePrism(b,bridgeBand(f,s0,s1,side,-sign*.86,sign*.8),()=>ys-NORTH_PIER.springDepth,()=>ys,C(NORTH_PIER.springCourse));}// wave 8: the springing course
  bridgePrism(b,moulding,()=>base-.48,()=>base-.23,P.dressing);
  {const I=NORTH_IMPOST,y1=base-NORTH_BRIDGE.deckDepth-I.drop+I.depth/2,from=b.count;// wave 10: the impost course at the arcade's springing
   if(y1-I.depth>bottom){bridgePrism(b,bridgeBand(f,s0,s1,side,-sign*.86,sign*(.7+I.proud)),()=>y1-I.depth,()=>y1,C(I.colour));leanOut(b,from,outwardOf(f,side),I.lean);
    // wave 11: the shadow line under its lip, on the course's outward face (NORTH_IMPOST.shadow)
    const o=.7+I.proud+I.shadowProud,at=(s:number,y:number):V3=>{const [x,z]=f.at(s,side+sign*o/f.width(s));return [x,y,z];};
    b.poly([at(s0,y1-I.depth),at(s1,y1-I.depth),at(s1,y1-I.depth+I.shadow),at(s0,y1-I.depth+I.shadow)],undefined,{facing:outwardOf(f,side),color:C(I.shadowColour)});}}
  // wave 6 (F3, R-wv1-a: a modest cap, not a square post): a projecting dressed cornice and a low blocking course over it
  const K=NORTH_PIER;
  // wave 25: past the footprint's reach, in capStone, lit as the shaft; pass 3b: a dressed top `fillet`; wave 27: a shadowed `lip` under it
  {const from=b.count;bridgePrism(b,bridgeBand(f,s0+.04,s1-.04,side,-sign*.9,sign*K.lipReach),()=>cap,()=>cap+K.lip,C(K.lipColour),[0,1,0],false);leanOut(b,from,outwardOf(f,side),K.lipLean);}
  {const from=b.count,band=bridgeBand(f,s0,s1,side,-sign*.92,sign*K.capReach);bridgePrism(b,band,()=>cap+K.lip,()=>cap+K.cornice-K.fillet,C(K.capStone));bridgePrism(b,band,()=>cap+K.cornice-K.fillet,()=>cap+K.cornice,P.dressing);
  bridgePrism(b,bridgeBand(f,s0+.16,s1-.16,side,-sign*.63,sign*K.blockReach),()=>cap+K.cornice,()=>cap+K.cornice+K.blocking,C(K.capStone));leanOut(b,from,outwardOf(f,side),K.capLean);}// pass 3b: the blocking in the cap's stone
  // wave 15 (NORTH_PIER.bed): a bed mould under the cornice, between the shaft's face and the cornice's reach, so the cap reads moulded
  // (its 4 cm underside over the shaft is not drawn: a vertical `hidden` drops the bottom face only)
  {const from=b.count;bridgePrism(b,bridgeBand(f,s0+.08,s1-.08,side,-sign*K.bed[1]!,sign*K.bedReach),()=>cap-K.bed[0]!,()=>cap,P.dressing,[0,1,0]);leanOut(b,from,outwardOf(f,side),K.lean);}
  // wave 26 (NORTH_PIER.capShadow)
  {const out=outwardOf(f,side),at=(s:number,y:number):V3=>{const [x,z]=f.at(s,side+sign*.712/f.width(s));return [x,y,z];},y=cap-K.bed[0]!,from=b.count;
   b.poly([at(s0+.08,y-K.capShadow),at(s1-.08,y-K.capShadow),at(s1-.08,y),at(s0+.08,y)],undefined,{facing:out,color:C(K.capShadowColour)});leanOut(b,from,out,K.lean);}
  // wave 15: the east pier's deck-side faces, which the west views see over the parapet, take the outward faces' lean
  if(side===1)leanOut(b,sideFrom,outwardOf(f,0),K.lean);
  caps.push({deck:base,crown:cap+K.cornice+K.blocking,spring});
 }
 return {ring,bottom,top,caps,vertices:[start,b.count] as const};
}

function northGirder(b:Batch,f:Frame,deck:Deck,sa:number,sb:number,t:number,outer:boolean,backing=false){
 const N=NORTH_BRIDGE,R=N.rib,P=NORTH_PAINT,length=sb-sa,mid=(sa+sb)/2,half=length/2;
 const radius=(half*half+N.rise*N.rise)/(2*N.rise);
 const soffit=(s:number)=>deck(f.at(s,t))-N.deckDepth;
 const intrados=(s:number)=>soffit(s)-R.depth+Math.sqrt(radius*radius-(s-mid)**2)-radius;
 const segments=24;
 const line=Array.from({length:segments+1},(_,i)=>{const s=sa+length*i/segments;return {s,t,y:intrados(s)};});
 const F=R.flangeWidth/2,W=R.webWidth/2,D=R.flangeDepth,H=R.depth;
 const profile=[
  [-F,0],[F,0],[F,D],[W,D],[W,H-D],[F,H-D],
  [F,H],[-F,H],[-F,H-D],[-W,H-D],[-W,D],[-F,D],
 ];
 const sections=line.map(({s,y})=>profile.map(([dx,dy]):V3=>{
  const [x,z]=f.at(s,t+dx/f.width(s));return [x,y+dy,z];
 }));
 for(let i=0;i<segments;i++)for(let k=0;k<profile.length;k++){
  const a=sections[i],c=sections[i+1],next=(k+1)%profile.length;
  // the outward web (profile edge 9 faces west, 3 east) cream and the flanges maroon on an outer rib; its inner web, every soffit and
  // the inner girders in shadow
  const face=t<.5?9:3,color=k===0?P.underside:!outer?P.soffit:k===face?P.web:k===3||k===9?P.soffit:P.flange;
  b.poly([a[k],a[next],c[next],c[k]],undefined,{color});
 }
 // The outer faces carry cast-iron arcading. The four interior girders carry straight posts.
 const bays=outer?20:10,pitch=length/bays;
 const springDrop=.87,headRise=.60,halfDepth=outer?.2:.11;// wave 8 (F3: the spandrel arcade needs depth): the outer arcade 0.4 m deep (was 0.26; ASSUMED)
 for(let i=0;i<=bays;i++){
  const s=sa+i*pitch,lo=intrados(s)+H-.025,hi=soffit(s);
  const postHalf=outer?.11:.12;
  if(hi-lo>.09)bridgePrism(b,bridgeBand(f,s-postHalf,s+postHalf,t,-halfDepth,halfDepth),()=>lo,()=>hi,outer?P.arcade:P.steel);
 }
 // R-wv1-a: the outer girders' cream arcade is open; the spandrel behind it is the next girder's plate, dark grey-green in shadow
 // (wave 4: a plate in the girder's plane one girder in, both faces, so the arcade reads open with ~3 m of depth behind it)
 if(backing)for(let i=0;i<segments;i++){const a=line[i],c=line[i+1],pa=f.at(a.s,t),pc=f.at(c.s,t),ya=a.y+H,yc=c.y+H,ta=soffit(a.s),tc=soffit(c.s);
  if(ta-ya<.05&&tc-yc<.05)continue;
  const q:V3[]=[[pa[0],ya,pa[1]],[pc[0],yc,pc[1]],[pc[0],Math.max(yc,tc),pc[1]],[pa[0],Math.max(ya,ta),pa[1]]],n=unit([pc[1]-pa[1],0,-(pc[0]-pa[0])]);
  b.poly(q,undefined,{normal:n,color:P.spandrel});b.poly([...q].reverse(),undefined,{normal:[-n[0],0,-n[2]],color:P.spandrel});
 }
 if(outer)for(let i=0;i<bays;i++){
  const start=sa+i*pitch,end=start+pitch;
  // The small arcade opens through where there is depth for a full head and merges into the girder at the crown.
  if([start,end].some(s=>soffit(s)-springDrop<intrados(s)+H+.04))continue;
  const point=(angle:number):V3=>{
   const s=start+pitch*(1-Math.cos(angle))/2,[x,z]=f.at(s,t);
   return [x,soffit(s)-springDrop+headRise*Math.sin(angle),z];
  };
  for(let k=0;k<8;k++){
   const a=point(k*Math.PI/8),c=point((k+1)*Math.PI/8),delta:V3=[c[0]-a[0],c[1]-a[1],c[2]-a[2]];
   const along=unit(delta),out=unit([delta[2],0,-delta[0]]),up=crossV(along,out);
   obox(b,[(a[0]+c[0])/2,(a[1]+c[1])/2,(a[2]+c[2])/2],along,up,out,[Math.hypot(...delta)/2+.012,.064,halfDepth],P.arcade);
  }
  // wave 6 (F3, R-wv1-a): the plate over the head, arch to soffit, in the girder's outer face 4 cm behind the arcade's, facing out
  const face=(angle:number,y?:number):V3=>{const s=start+pitch*(1-Math.cos(angle))/2,[x,z]=f.at(s,t+(t<.5?-1:1)*(halfDepth-.04)/f.width(s));return [x,y??soffit(s)-springDrop+headRise*Math.sin(angle),z];};
  const outward:V3=t<.5?outwardOf(f,0):outwardOf(f,1);
  const fillFrom=b.count;
  for(let k=0;k<8;k++){const a0=k*Math.PI/8,a1=(k+1)*Math.PI/8,sa0=start+pitch*(1-Math.cos(a0))/2,sa1=start+pitch*(1-Math.cos(a1))/2;
   b.poly([face(a0),face(a1),face(a1,soffit(sa1)),face(a0,soffit(sa0))],undefined,{facing:outward,color:P.fill});}
  leanOut(b,fillFrom,outward,NORTH_ARCADE.lean);
 }
 // wave 10 (NORTH_ARCADE_BACK): the arcade's dark back, the rib's top to the soffit, behind the openings
 if(outer){const K=NORTH_ARCADE_BACK,o=(t<.5?1:-1)*(K.inset-halfDepth),dark=C(K.colour);
  for(let i=0;i<segments;i++){const a=line[i],c=line[i+1],ya=a.y+H,yc=c.y+H,ta=soffit(a.s),tc=soffit(c.s);if(ta-ya<.05&&tc-yc<.05)continue;
   const pa=f.at(a.s,t+o/f.width(a.s)),pc=f.at(c.s,t+o/f.width(c.s)),q:V3[]=[[pa[0],ya,pa[1]],[pc[0],yc,pc[1]],[pc[0],Math.max(yc,tc),pc[1]],[pa[0],Math.max(ya,ta),pa[1]]],n=unit([pc[1]-pa[1],0,-(pc[0]-pa[0])]);
   // outward face only (pass 2, br1: drawn both sides it read as a black band across the sky through the arcade from wv-platform-signal,
   // under the bridge): from inside, the arcade stays open to the inner girders and the sky
   const ow=t<.5?outwardOf(f,0):outwardOf(f,1),m=n[0]*ow[0]+n[2]*ow[2]>0?n:[-n[0],0,-n[2]] as V3;
   const from=b.count;b.poly(m===n?q:[...q].reverse(),undefined,{normal:m,color:dark});leanOut(b,from,ow,K.lean);
   let r=ARCADE_BACK.get(b);if(!r)ARCADE_BACK.set(b,r=[]);r.push([from,b.count]);}}
 return line;
}

function northDeckEdges(b:Batch,f:Frame,deck:Deck,parapet:boolean):void{
 const P=NORTH_PAINT,N=NORTH_BRIDGE;
 const runs=parapet?[...N.spans.slice(0,2),[N.spans[2][0],f.length]]:[[0,f.length]];
 const pitch=parapet?3:2.65;
 for(const side of [0,1])for(const [start,end] of runs){
  const count=Math.round((end-start)/pitch),step=(end-start)/count,sign=side===0?-1:1;
  const rail=(s0:number,s1:number,inset:number,half:number,low:number,high:number,color:Rgb)=>{
   const centre=-sign*inset,ring=bridgeBand(f,s0,s1,side,centre-half,centre+half);
   bridgePrism(b,ring,p=>deck(p)+low,p=>deck(p)+high,color);
  };
  // wave 15: a rail's two long faces only (outward and toward the deck), for a layer whose ends and edges lie inside its neighbours
  const skin=(s0:number,s1:number,inset:number,half:number,low:number,high:number,color:Rgb)=>{
   for(const o of [-half,half]){const d=-sign*inset+o,p0=f.at(s0,side+d/f.width(s0)),p1=f.at(s1,side+d/f.width(s1));
    b.poly([[p0[0],deck(p0)+low,p0[1]],[p1[0],deck(p1)+low,p1[1]],[p1[0],deck(p1)+high,p1[1]],[p0[0],deck(p0)+high,p0[1]]],undefined,{facing:o>0?outwardOf(f,1):outwardOf(f,0),color});}
  };
  for(let i=0;i<count;i++){
   const a=start+i*step,c=a+step;
   if(parapet){const from=b.count;
    rail(a,c,.25,.20,0,.19,P.coping);
    rail(a+.12,c-.12,.25,.115,.19,.81,P.rail);
    rail(a+.22,c-.22,.25,.125,.24,.76,P.border);// wave 10: the panel's dark outline (wave 15: 0.05 m, was 0.03)
    skin(a+.27,c-.27,.25,.145,.29,.71,P.red);// wave 15: the red line inside it (NORTH_PARAPET.red)
    rail(a+.31,c-.31,.25,.165,.33,.67,P.panel);
    rail(a,c,.25,.09,N.parapet-.08,N.parapet,P.coping);// BASE size: a deeper cope hid the view beyond (round 1)
    rail(a,a+.17,.25,.145,.19,N.parapet-.08,P.rail);// posts stop under the coping (no shared top face)
    leanOut(b,from,outwardOf(f,side),NORTH_PARAPET.lean);// wave 10
   }else{
    {const from=b.count;rail(a,c,-.04,.06,-N.deckDepth,-.12,P.fascia);
     // wave 7 pass 3 (F3, p1 score: no ornamental ironwork over the arcade, R-wv1-a): a dark cast-iron band on the fascia's face with two
     // cream lozenges a bay, front faces only (NORTH_IRONWORK)
     const I=NORTH_IRONWORK,fo=outwardOf(f,side),at=(s:number,o:number,y:number):V3=>{const [x,z]=f.at(s,side+sign*o/f.width(s));return [x,deck([x,z])+y,z];};
     b.poly([at(a,.105,I.low),at(c,.105,I.low),at(c,.105,I.high),at(a,.105,I.high)],undefined,{facing:fo,color:C(I.band)});
     const ym=(I.low+I.high)/2,hy=(I.high-I.low)/2-.04;
     for(const k of [.25,.75]){const m=a+(c-a)*k,hs=(c-a)*I.lozenge/2;
      b.poly([at(m,.112,ym-hy),at(m+hs,.112,ym),at(m,.112,ym+hy),at(m-hs,.112,ym)],undefined,{facing:fo,color:C(I.lozengeColour)});}
     // wave 8: the panel's stiles at the bay's ends (NORTH_IRONWORK.stile)
     for(const e of [a,c-I.stile])b.poly([at(e,.111,I.low),at(e+I.stile,.111,I.low),at(e+I.stile,.111,I.high),at(e,.111,I.high)],undefined,{facing:fo,color:C(I.stileColour)});
     leanOut(b,from,fo,NORTH_ARCADE.lean);}// wave 6: lit as the fill; wave 4: the deck fascia over the arcade grey-green as the spandrel (R-wv1-a), not navy
    rail(a,c,-.09,.065,-.27,-.17,P.moulding);
    rail(a,c,-.12,.07,-.16,-.06,P.moulding);
    rail(a,a+.14,-.12,.05,-.96,-.29,P.steel);
   }
  }
  if(parapet){const from=b.count;rail(end-.17,end,.25,.145,.19,N.parapet-.08,P.rail);leanOut(b,from,outwardOf(f,side),NORTH_PARAPET.lean);}
 }
}

export interface NorthBridgeInput {ring:Pt[];deck:Deck;ground:(ring:Pt[])=>number;seatTop:number}
/** Three six-girder arches, the masonry supports and the two deck elevations, in the existing frontage batch. */
export function northBridge(b:Batch,input:NorthBridgeInput){
 const f=bridgeFrame(input.ring),N=NORTH_BRIDGE,deck=input.deck;
 const pierParts=N.piers.map(([s0,s1],i)=>{
  const ring=bridgeBand(f,s0,s1,.5,-f.width((s0+s1)/2)/2,f.width((s0+s1)/2)/2);
  return northPier(b,f,deck,s0,s1,i===0?input.seatTop:input.ground(ring)-.15);
 });
 // The extreme north end is over platforms. Close the high ends of the girders with a diaphragm.
 const northEnd=[f.at(0,0),f.at(0,1),f.at(1,1),f.at(1,0)];
 const underDeck=(p:Pt)=>deck(p)-N.deckDepth;
 bridgePrism(b,northEnd,p=>underDeck(p)-N.rib.depth-N.rise-.12,underDeck,NORTH_PAINT.stone[3]);

 // The ground meets the south abutment beyond the third span.
 const s=N.spans[2][1],end=[f.at(s,0),f.at(s,1),f.at(f.length,1),f.at(f.length,0)];
 // dressed as the river piers (coursed stone, pilasters, impost and cornice: R-wv1-a), so the third span springs from masonry
 const abutment=northPier(b,f,deck,s,f.length,input.ground(end)-.15);pierParts.push(abutment);
 // wave 5 (F3, R-wv1-a: the third arch's opening reads as a dark void, about RGB 23-29, from wv-north-bridge-west): the abutment's face
 // toward the span, deep under the 23 m deck, sooted dark but not black (scorer w5 p1: about 25-35 from wv-platform-11-east too), a plate 3 cm proud of its coursed core (tone ASSUMED)
 {const k=.32,q=[f.at(s-.03,-k/f.width(s)),f.at(s-.03,1+k/f.width(s))],y0=abutment.bottom,y1=abutment.top;
  b.poly([[q[0][0],y0,q[0][1]],[q[1][0],y0,q[1][1]],[q[1][0],y1,q[1][1]],[q[0][0],y1,q[0][1]]],undefined,{facing:dir(f.at(s,.5),f.at(s-1,.5)),color:NORTH_PAINT.shade});}

 const ribs=N.spans.flatMap(([a,c])=>Array.from({length:N.ribsPerSpan},(_,i)=>{
  const t=.04+i*.92/(N.ribsPerSpan-1);
  return northGirder(b,f,deck,a,c,t,i===0||i===N.ribsPerSpan-1,i===1||i===N.ribsPerSpan-2);
 }));
 northDeckEdges(b,f,deck,false);
 const archEnd=b.count;
 northDeckEdges(b,f,deck,true);
 return {frame:f,piers:pierParts,ribs,archEnd};
}

export interface WaverleyBridgeInput {ring:Pt[];deck:Deck;columns:{s:number;cols:number[][]}[];ground?:(x:number,z:number)=>number}
/** Waverley Bridge below and beside its deck: plate-girder fascia, columns on the island platforms at its six support lines, balustrade. */
export function waverleyBridge(b:Batch,input:WaverleyBridgeInput){
 const f=bridgeFrame(input.ring),deck=input.deck,columns:{x:number;z:number;bottom:number;top:number}[]=[];
 for(const line of input.columns){
  const ax=dir(f.at(line.s,0),f.at(line.s,1)),az:V3=[-ax[2],0,ax[0]];
  // wave 7: the line's front (westmost) column dark, the ones behind it in the recessive deep paint
  const w0=f.at(line.s,0),inBy=([x,z]:number[])=>(x!-w0[0])*ax[0]+(z!-w0[1])*ax[2],front=Math.min(...line.cols.map(inBy));
  for(const [x,z] of line.cols){const top=deck([x,z])-WAVERLEY_BRIDGE.girder,bottom=WAVERLEY_LEVELS.platform;
   const rear=inBy([x,z])!==front,from=b.count;bridgeColumn(b,x,z,bottom,top,ax,az,rear?BRIDGE_COLOURS.deepColumn:BRIDGE_COLOURS.column,rear?WAVERLEY_BRIDGE_COLUMN_SHAPE.rear:1);columns.push({x,z,bottom,top});
   if(rear){let r=REAR.get(b);if(!r)REAR.set(b,r=[]);r.push([from,b.count]);}}
 }
 fascia(b,f,deck,f.length/Math.max(1,Math.round(f.length/2.2)));// wave 7: the parapet's pitch (was 1.8 m)
 underDeck(b,f,deck,input.columns);
 parapets(b,f,deck);
 const ramp=input.ground?marketStreetRamp(b,f,deck,input.ground):null;
 const end=northEnd(b,f,deck);
 const abutment=input.ground?northAbutment(b,f,deck,input.ground,end):null;
 return {frame:f,columns,ramp,end,abutment};
}

/** The north abutment (WAVERLEY_BRIDGE_ABUTMENT). Returns its parts' extents (s from the bridge's north end, negative
 *  northward) for the tests. */
function northAbutment(b:Batch,f:Frame,deck:Deck,ground:(x:number,z:number)=>number,end:{low:number;high:number}){
 const A=WAVERLEY_BRIDGE_ABUTMENT,E=WAVERLEY_BRIDGE_END,W=WAVERLEY_BRIDGE,y0=deck(f.at(0,.5)),reach=.24+E.proud,w=f.width(0);
 const s1=-A.gap,s2=-A.gap-A.length,band=(sa:number,sb:number)=>bridgeBand(f,sa,sb,.5,-w/2-reach,w/2+reach);
 const lowOver=(r:Pt[])=>{let m=Infinity;for(const p of r)for(const q of r)m=Math.min(m,ground((p[0]+q[0])/2,(p[1]+q[1])/2));return m;};
 const foot=lowOver(band(s2-A.batter-A.plinth[1],s1))-.3,from=b.count,string=y0-A.string[0];
 // the abutment's ring at height y: its west and north faces battered, `batter` m further out at the foot than under the string course
 const at=(y:number,k=0)=>{const e=A.batter*Math.max(0,Math.min(1,(string-y)/(string-foot)))+k;return bridgeBand(f,s2-e,s1,.5,-w/2-reach-e,w/2+reach);};
 const courses=(lo:number,hi:number,ring:(y:number)=>Pt[])=>{for(let y=lo,i=0;y<hi-1e-6;y+=A.course,i++){const y1=Math.min(y+A.course,hi);bridgePrism(b,ring((y+y1)/2),()=>y,()=>y1,C(A.stone[i%2]!));}};
 courses(end.low,y0-.02,()=>band(s1,0));// the lintel over the track, plain coursed
 bridgePrism(b,at(foot,A.plinth[1]),()=>foot,()=>foot+A.plinth[0],C(A.plinthColour));// the plinth, proud of the battered foot
 // the battered courses as tapered bands, each sharing its edges with the next (pass 3: level-capped prisms stepped 2 cm a course and
 // their ledges sparkled as pale dots on the face from wv-scott-monument)
 for(let y=foot+A.plinth[0],i=0,top=string-A.string[1];y<top-1e-6;y+=A.course,i++){const y1=Math.min(y+A.course,top),lo=ccw(at(y)),hi=ccw(at(y1)),col=C(A.stone[i%2]!);
  for(let j=0;j<lo.length;j++){const q=(j+1)%lo.length;b.poly([[lo[q]![0],y,lo[q]![1]],[lo[j]![0],y,lo[j]![1]],[hi[j]![0],y1,hi[j]![1]],[hi[q]![0],y1,hi[q]![1]]],undefined,{color:col});}}
 bridgePrism(b,at(string,A.string[2]),()=>string-A.string[1],()=>string,C(BRIDGE_COLOURS.coping));// the string course
 courses(string,y0-.02,()=>at(string));// the last courses under the road
 const walls=b.count;
 // the road over them, level with the deck's end, and solid parapets with the bridge's coping on both edges
 {const q=band(s2,0).map(p=>[p[0],y0-.02,p[1]] as V3);b.poly([q[0],q[3],q[2],q[1]],undefined,{facing:[0,1,0],color:C(A.road)});}
 for(const side of [0,1]){const sign=side?1:-1,o=(k:number)=>sign*(reach-k);
  bridgePrism(b,bridgeBand(f,s2,0,side,o(.3),o(0)),()=>y0-.02,()=>y0+W.parapet-W.coping,C(BRIDGE_COLOURS.balustrade));
  bridgePrism(b,bridgeBand(f,s2,0,side,o(.34),o(-.04)),()=>y0+W.parapet-W.coping,()=>y0+W.parapet,C(BRIDGE_COLOURS.coping));}
 leanOut(b,from,outwardOf(f,0),W.lean.stone);
 // wave 15: coursed in blocks, the walls under the road (not the parapets over it)
 masonry(b,from,A.course,foot+A.plinth[0]!,walls);
 // wave 13 (WAVERLEY_BRIDGE_ABUTMENT.underDeck): the faces toward the end, under the lintel, in shade
 // pass 2: each face (four vertices, every face here a quad) its course's hashed shade tone, and a dressed rim down the west arris
 {const south=dir(f.at(0,.5),f.at(1,.5)),m=SUN.get(b),lim=string-A.string[1]!+1e-3;
  for(let v=from;v+3<b.count;v+=4){const face=[v,v+1,v+2,v+3];
   if(!face.every(k=>b.normals[3*k]!*south[0]+b.normals[3*k+2]!*south[2]>.9&&b.positions[3*k+1]!<=lim))continue;
   const ym=face.reduce((t,k)=>t+b.positions[3*k+1]!,0)/4,i=Math.floor((ym-foot)/A.course),h=Math.floor(Math.abs(Math.sin(i*12.9898+4.1)*43758.5453)*3)%3,c=C(A.underTones[h]!);
   for(const k of face){b.colors.splice(3*k,3,...c);m?.delete(k);}}
  const e=(y:number)=>A.batter*Math.max(0,Math.min(1,(string-y)/(string-foot))),west=(y:number)=>-w/2-reach-e(y);
  const P=(off:number,y:number):V3=>{const s=s1+A.rimProud,[x,z]=f.at(s,.5+off/f.width(s));return [x,y,z];},yt=string-A.string[1]!,yb=foot+A.plinth[0]!;
  {const r=b.count;b.poly([P(west(yb),yb),P(west(yb)+A.rimWidth,yb),P(west(yt)+A.rimWidth,yt),P(west(yt),yt)],undefined,{facing:south,color:C(A.rim)});dayLift(b,r);}}
 return {lintel:[s1,0] as const,abutment:[s2,s1] as const,foot,top:y0};
}

/**
 * Wave 13 (F3, frontage baseline 30f13284, both scorers: at North Bridge's south end, wv-north-bridge-west x 1150-1280 y 230-385 read as
 * a plain stepped ashlar wall and x 1000-1150 y 230-290 as a blank grey rounded slab, where R-wv1-a shows the windowed storeys of the
 * former Scotsman building and its neighbours). The wall is the station's south retaining wall (waverley-south-wall.ts), standing where
 * the Scotsman's Market Street elevation rises (HES LB27795, the building runs from North Bridge down to Market Street: SOURCED); the
 * slab is the back of the station floor's 12 m cut behind that wall (WAVERLEY_SOUTH_WALL.floor), seen over the bridge's south end.
 * Drawn in the bridge paint, no texture and no draw: on the wall, from `from` along x to the bridge, sash windows `window` m (wide,
 * tall) at `bay` m centres in storeys `storey` m apart from `sill` m over the wall's foot, each a dark pane `glass` m proud of the wall,
 * under a pale string course `string` m deep `course` m proud at each storey's sill, both kept `clear` m under the wall's top piece by
 * piece (the wall steps with the ground behind it); at the cut's back a stone face `back` m in front of it carrying the same windows.
 * ASSUMED: every size and tone (R-wv1-a, photo-scaled; the Scotsman's weathered sandstone and dark glass in shade). Pass 2: the cut's face
 * lighter (was 0x857761, which read dark brown against the sandstone blocks round it; it faces north, in shade).
 */
export const NORTH_BRIDGE_SOUTH_FACADES={from:104,window:[1.2,2.1] as readonly number[],/** pass 2: 2.1 m (was 2.6), two a wall piece */bay:2.1,storey:3.5,sill:1.6,glass:.2,string:.22,course:.12,clear:1.2,back:.12,
 glassColour:0x48505a,stringColour:0xb3a487,stoneColour:0xa39276,
 /** p1 (the panes read as black holes): each pane in a pale dressed surround `frame` m wide all round, `course` m proud */
 frame:.14,
 /** Pass 2 (the p1 LAND score, HELD: the wall's windows also covered the station's blind arcade on the same face, wv-north-bridge-side
  *  x 345-440 y 375-425 and wv-platform-5-west x 340-430 y 385-428; R-wv1-b2 shows arched recesses there, no windows): on the wall,
  *  storeys stacked down from its top and none whose surround or string course reaches under `wallFloor` m, the highest this face shows
  *  in any station view (MEASURED: 14.0 m from wv-platform-5-west at x 108, by ray from each frozen eye), so the upper storeys of the
  *  Scotsman rise over the arcade. */
 wallFloor:14.8,
 /** Pass 2 (F3: the panes read flat black beside the city's glazed windows): each pane graded from `skyGlass` at its head (the sky in
  *  the glass) to `glassColour` at its sill, crossed by a meeting rail and a mid bar `bar` m wide in the surround's stone, `bars` m proud */
 skyGlass:0x8797a8,bar:.08,bars:.3,
 /** Pass 2 (F3: the cut's face ended in a bare line at y 232): a cornice `cornice` m deep standing `corniceOut` m proud, its soffit in
  *  `corniceShade` (ASSUMED) */
 cornice:.45,corniceOut:.32,corniceShade:0x5d5446} as const;
export function northBridgeSouthFacades(b:Batch,nbRing:readonly Pt[],ground:{heightAt(x:number,z:number):number}){
 const F=NORTH_BRIDGE_SOUTH_FACADES,S=WAVERLEY_SOUTH_WALL,L=S.line,y0=WAVERLEY_LEVELS.ground,hull=convexHull(nbRing);
 const inside=(q:Pt)=>{let yes=false;for(let i=0,j=hull.length-1;i<hull.length;j=i++)if((hull[i]![1]>q[1])!==(hull[j]![1]>q[1])&&q[0]<(hull[j]![0]-hull[i]![0])*(q[1]-hull[i]![1])/(hull[j]![1]-hull[i]![1])+hull[i]![0])yes=!yes;return yes;};
 const east=Math.max(...hull.map(p=>p[0])),from=b.count;let windows=0;const faces:{a:Pt;c:Pt;top:number}[]=[];
 // the face (toward the station, -n) at offset d south of the line; a quad from y to y1 between along-positions a and c
 const quad=(p0:Pt,p1:Pt,n:Pt,d:number,ya:number,yb:number,c:number,head?:number)=>{const q=(p:Pt,y:number):V3=>[p[0]+n[0]*d,y,p[1]+n[1]*d],lo=C(c),hi=C(head??c);b.poly([q(p0,ya),q(p1,ya),q(p1,yb),q(p0,yb)],undefined,{facing:[-n[0],0,-n[1]],colors:[lo,lo,hi,hi]});};
 // storeys stacked down from the top, sills on a 3.5 m grid from the foot; none under `floor`
 const dress=(p0:Pt,p1:Pt,n:Pt,d:number,top:number,u:Pt,len:number,floor:number)=>{
  for(let y=y0+F.sill;y+F.window[1]!<=top-F.clear;y+=F.storey){if(y-F.string-.05<floor)continue;
   quad(p0,p1,n,d-F.course,y-F.string-.05,y-.05,F.stringColour);
   for(let k=F.bay/2;k+F.window[0]!/2<=len;k+=F.bay){const m:Pt=[p0[0]+u[0]*k,p0[1]+u[1]*k],h=F.window[0]!/2,at=(e:number):Pt=>[m[0]+u[0]*e,m[1]+u[1]*e];
    quad(at(-h-F.frame),at(h+F.frame),n,d-F.course,y-F.frame,y+F.window[1]!+F.frame,F.stringColour);
    quad(at(-h),at(h),n,d-F.glass,y,y+F.window[1]!,F.glassColour,F.skyGlass);windows++;
    // the sash: a meeting rail across the middle and a bar up the centre
    quad(at(-h),at(h),n,d-F.bars,y+F.window[1]!/2-F.bar/2,y+F.window[1]!/2+F.bar/2,F.stringColour);
    quad(at(-F.bar/2),at(F.bar/2),n,d-F.bars,y,y+F.window[1]!,F.stringColour);}}};
 for(let i=0;i+1<L.length;i++){
  const a=L[i]!,c=L[i+1]!,len=Math.hypot(c[0]-a[0],c[1]-a[1]),u:Pt=[(c[0]-a[0])/len,(c[1]-a[1])/len],n:Pt=[-u[1],u[0]],k=Math.max(1,Math.round(len/S.piece)),pl=len/k;
  for(let j=0;j<k;j++){
   const p0:Pt=[a[0]+u[0]*pl*j,a[1]+u[1]*pl*j],p1:Pt=[a[0]+u[0]*pl*(j+1),a[1]+u[1]*pl*(j+1)],m:Pt=[(p0[0]+p1[0])/2,(p0[1]+p1[1])/2];
   if(m[0]<F.from||m[0]>east+1)continue;
   const back=(q:Pt,d:number):Pt=>[q[0]+n[0]*d,q[1]+n[1]*d];
   // the wall's own piece (southWallBatches): its top the ground at the slab's back edge; none inside the bridge
   const walled=![p0,p1,m].some(inside);
   if(walled){const top=Math.max(...[p0,m,p1].map(q=>{const r=back(q,S.slab);return ground.heightAt(r[0],r[1]);}))+.05;
    // pass 2: up to the wall's own parapet (it stands S.parapet over the terrace)
    if(top-y0>=4){dress(p0,p1,n,0,top+S.parapet,u,pl,F.wallFloor);faces.push({a:p0,c:p1,top:top+S.parapet});}}
   // the cut's back, S.floor south of the face, where the bridge cuts the wall and its terrace slab (so nothing covers the cut)
   const q0=back(p0,S.floor),q1=back(p1,S.floor),qm=back(m,S.floor);
   if(!walled&&[q0,q1,qm].every(q=>!inside(q))){const top=Math.min(...[q0,qm,q1].map(q=>Math.max(...[.6,1.5,3,5].map(d=>{const r=back(q,d);return ground.heightAt(r[0],r[1]);}))));// the drawn ground's rise is a sloped 8 m cell: its top
    if(top-y0>=4){quad(q0,q1,n,-F.back,y0-.1,top,F.stoneColour);dress(q0,q1,n,-F.back,top,u,pl,-Infinity);faces.push({a:q0,c:q1,top});
     // pass 2: the cornice along its top, a pale face over a shaded soffit, its top back to the face
     const o=-F.back-F.corniceOut,e=(p:Pt,k:number):Pt=>[p[0]-u[0]*k,p[1]-u[1]*k],r0=e(q0,.02),r1=e(q1,-.02),v=(p:Pt,dd:number,y:number):V3=>[p[0]+n[0]*dd,y,p[1]+n[1]*dd];
     quad(r0,r1,n,o,top-F.cornice,top+.05,F.stringColour);
     b.poly([v(r0,-F.back,top-F.cornice),v(r1,-F.back,top-F.cornice),v(r1,o,top-F.cornice),v(r0,o,top-F.cornice)],undefined,{facing:[0,-1,0],color:C(F.corniceShade)});
     b.poly([v(r0,o,top+.05),v(r1,o,top+.05),v(r1,-F.back,top+.05),v(r0,-F.back,top+.05)],undefined,{facing:[0,1,0],color:C(F.stringColour)});}}
  }
 }
 return {faces,windows,vertices:[from,b.count] as const};
}

/**
 * The approach toward Market Street: the road runs on from the bridge's south end on its own line between masonry retaining walls,
 * graded from the deck to where the ground meets it (ASSUMED: straight on, the end width, walls 0.5 m with a 1.1 m parapet; R-wv2-b2
 * shows the walled approach). Returns the road's centre profile and footprint for the tests.
 */
export function marketStreetRamp(b:Batch,f:Frame,deck:Deck,ground:(x:number,z:number)=>number){
 const L=f.length,e0=f.at(L,0),e1=f.at(L,1),c0=f.at(L,.5),c1=f.at(L-5,.5),u=[(c0[0]-c1[0])/5,(c0[1]-c1[1])/5];
 const at=(k:number,t:number):Pt=>{const e=[e0[0]+(e1[0]-e0[0])*t,e0[1]+(e1[1]-e0[1])*t];return [e[0]+u[0]*k,e[1]+u[1]*k];};
 const y0=deck(c0),high=(k:number)=>Math.max(...[0,.25,.5,.75,1].map(t=>{const p=at(k,t);return ground(p[0],p[1]);}));
 let K=0;while(K<40&&high(K)<y0-.05)K+=1;
 const yK=Math.max(y0-.05,high(K)),road=(k:number)=>y0+(yK-y0)*k/Math.max(1,K);
 const footprint:Pt[]=[at(0,0),at(K,0),at(K,1),at(0,1)],profile:{k:number;y:number;ground:number}[]=[];
 for(let k=0;k<K;k+=2){const k1=Math.min(K,k+2),ya=road(k),yb=road(k1);
  const low=Math.min(...[0,.5,1].flatMap(t=>[at(k,t),at(k1,t)]).map(p=>ground(p[0],p[1])))-.15;
  const q=(kk:number,t:number,y:number):V3=>{const p=at(kk,t);return [p[0],y,p[1]];};
  b.poly([q(k,.03,ya),q(k,.97,ya),q(k1,.97,yb),q(k1,.03,yb)],undefined,{facing:[0,1,0],color:C(0x56585b)});
  b.poly([q(k,.03,ya),q(k1,.03,yb),q(k1,.97,yb),q(k,.97,ya)],undefined,{facing:[0,-1,0],color:C(BRIDGE_COLOURS.pier)});
  for(const t of [.015,.985]){const a=at(k,t),c=at(k1,t),ym=(ya+yb)/2;
   wallBox(b,a,c,low,ym+1.1-.12,.25,C(BRIDGE_COLOURS.pier),.01);wallBox(b,a,c,ym+1.1-.12,ym+1.1,.32,C(BRIDGE_COLOURS.coping),.01);}
  const m=at((k+k1)/2,.5);profile.push({k:(k+k1)/2,y:(ya+yb)/2,ground:ground(m[0],m[1])});
 }
 return {length:K,footprint,profile,start:y0,end:yK};
}
