// W1 station: the booking hall of 1896-1900 inside the central block (waverley-station-block.ts), a real room you can stand in.
// Sources (2026.11.28 - WV - S5 S6 sources.md): HES LB30270 (SOURCED): the hall rises two floors, Giant Order pilasters, a nine-compartment
// ceiling with coffered mahogany bands, a central cast-iron dome with geometric tracery and a small cupola, on a drum with panels of putti
// and garlands; the block has a "central well lighting the booking hall". Plan: OSM way/1251687158 (indoor=room, level 0; ODbL), a room
// about 24.1 x 23.0 m against the block's west wall, its corners projected below (SOURCED). The dome is about 8 m across (MEASURED from
// R-wv1-c as about the central bay of the 3 x 3 ceiling), with about 16 drum panels (MEASURED, rough, R-wv1-c / R-wv1-c2). Everything else
// (bay widths, beam and coffer sizes, the dome's rise, window and opening sizes, colours) is ASSUMED from R-wv1-c / R-wv1-c2.
import * as THREE from 'three';
import type {Pt} from '../../core/geo.ts';
import {Batch,rgb} from './materials.ts';
import type {Rgb,V3} from './materials.ts';
import {w36PaneTone} from './waverley-w36-hall.ts';
import {w39CofferRibs,WAVERLEY_W39_HALL,WAVERLEY_W39_WALLS} from './waverley-w39-hall.ts';
import {WAVERLEY_W38_HALL} from './waverley-w38-hall.ts';
import {w43GarlandSqueeze,w43RibDrop,w43RibWalls,WAVERLEY_W43_HALL} from './waverley-hall-w43.ts';
import {drawW41TopLight,w41TopTint,WAVERLEY_W41_HALL} from './waverley-hall-w41.ts';

export const WAVERLEY_BOOKING_HALL_ID='way/1251687158';
export const WAVERLEY_HALL={
 /** Corners of OSM way/1251687158 in Waverley's frame (x east, z south, metres; projected with core/geo.ts project from
  *  WAVERLEY_ORIGIN): south-west, south-east, north-east, north-west along the block's long axis. SOURCED. */
 corners:[[72.3,-35.42],[95.52,-41.9],[101.71,-19.71],[78.49,-13.23]] as readonly Pt[],
 /** The ceiling, two of the block's floors up (4.2 + 3.6 m, WAVERLEY_BLOCK.storeys). */
 height:7.8,
 /** The central bay is 11 m square, the outer bays share the rest (ASSUMED: wide enough that the MEASURED ~8 m dome clears the beams).
  *  Wave 7 (station baseline 8965d8d0: the near beam cut the dome's ring straight across at the hall camera, where R-wv1-c shows the
  *  whole oval ring in a dark ceiling margin): 9 -> 11 m, so the beam on the camera's side stands out of the frozen view and the dome's
  *  opening sits whole in a band of dark ceiling. ASSUMED; the coffered band narrowed to match, so the laylights keep their size. */
 centralBay:11,
 /** Main ceiling beams 0.7 m wide, 0.55 m deep (0.9 m before wave 7 pass 3: with the wider central bay its far beam hid the far row of
  *  laylights to a thin strip, w7 hall p2 cmp score; at 0.55 m they show as deep as on main); the coffered band round each laylight 0.9 m wide (1.2 m before wave 7's wider central
  *  bay), its ribs every 0.75 m (ASSUMED, R-wv1-c). Wave 8: the laylights' recess 0.35 -> 0.1 m, so the far row shows deeper under the
  *  near beam (station baseline 8b85c035, S5 item 3; ASSUMED). */
 beamWidth:.7,beamDepth:.55,cofferBand:.9,cofferEvery:.75,ribWidth:.14,ribDepth:.22,laylightRecess:.1,
 /** Giant Order pilasters 0.9 m wide, 0.3 m proud, floor to entablature; the entablature 1.1 m deep (ASSUMED). */
 pilasterWidth:.9,pilasterDepth:.3,entablature:1.1,dado:1.1,
 /** Four flutes 0.09 m wide on each pilaster's face (ASSUMED: Giant Order pilasters, HES LB30270; the photographs are too dark to count). */
 flutes:4,fluteWidth:.09,
 /** The drum: 8 m across (MEASURED), 1.75 m high with 16 panels (MEASURED, rough); the dome over it rises 1.6 m to a 1.3 m eye
  *  (ASSUMED, R-wv1-c: a shallow saucer). Wave 6 (station baseline f3cf4cb2: the frieze read as a shallow band where R-wv1-c2 shows
  *  tall panels between panelled pilasters): the drum 0.3 m taller and the dome 0.3 m flatter, so the eye stands where it did, and the
  *  cornices 0.25 m each, leaving a 1.25 m frieze (was 0.85 m). ASSUMED; c2's panels look about as tall as two putti's height. The eye is a short glazed lantern 0.6 m high (R-wv1-c: a small, bright, ringed eye about a
  *  fifth of the dome's width, MEASURED rough; wave 4's 1.7 m x 1.1 m lantern read as a large flat-white drum, w4 hall score). ASSUMED
  *  height. */
 /** Wave 19 (station baselines 7a84404b s2 S5 4 and w18 block p2 cmp score, "what still blocks" 4: "c2 shows broad panels, each with
  *  two putti and one garland between wooden pilasters; the model's frieze packs the figures more densely"): the drum's frieze in 12
  *  panels (was 16), each 2.09 m pilaster to pilaster (was 1.57), so a panel stands about 1.7 times as wide as its frieze is tall
  *  (c2's about 2.4, MEASURED in memory; c's front half shows six to eight panels). The dome keeps its 16 ribs (`domeRibs`, R-wv1-c).
  *  ASSUMED count.
  *  Wave 20 (station baselines 318381d5 s1 S5 2: "12 panels; wv1-c suggests about 16-18; the 16 ribs do not divide evenly"): 16 panels
  *  again, one to each of the dome's rib bays, so every pilaster stands under a rib; each panel kept broad by narrower pilasters
  *  (`drumPilaster` 0.24 m, was 0.32), the putti nearer them and the garland between their inner hands. ASSUMED count, from R-wv1-c. */
 /** (Wave 23, station baseline d752f33c s2 S5 2: "its lantern ring sits smaller and brighter": the eye 0.55 m in radius, was 0.65.) */
 drumRadius:4,drumHeight:1.75,drumPanels:16,domeRibs:16,domeRise:1.6,drumCornice:.25,cupolaRadius:.55,cupolaHeight:.6,segments:32,
 /** The dome's cast-iron meridians 0.05 m wide and the ring round the eye 0.08 m: fine and pale against the glass, as R-wv1-c (wave 4:
  *  0.12 m black ribs read heavy). The eye's own glazing (a ring of radial panes round a fine lace) is painted in the atlas; wave 5
  *  pass 1's upright mullions read as thick bars over a plain white disc (w5 hall p1 score). ASSUMED sizes.
 *  Wave 12 (station baseline 90b121cd, S5 item 2: "the radial ribs are thin pale lines lost in the lattice; wv1-c shows about 16 clear,
 *  dark radial ribs from the lantern to the drum"): the ribs 0.08 m wide (about 5 px at the hall camera; c's ribs are about 1% of the
 *  dome's width, MEASURED in memory) and painted dark (WAVERLEY_HALL_GLASS.rib). ASSUMED width. */
 domeRib:.08,eyeRing:.1,
 /** Wave 12: the radius of each carved rosette on the drum's lower cornice (0.12 m across; c2's are small against the dentils). ASSUMED.
  *  (Pass 3's six-petal 0.1 m flowers vanished into the dark rail at native size, w12 hall p3 cmp score, so p2's rosette is restored.) */
 rosette:.06,
 /** The frieze's relief shading (wave 7): the darker gilt copy under each figure part, dropped this far left and down, in the panel's
  *  units (`f` across, `o` up wave 5's frieze): about 2.5 cm and 4 cm, a pixel or two at the hall camera (ASSUMED). */
 relief:[.016,.028] as const,
 /** Wave 30 (station baselines 4a847bfc s1/s2 S5 1: "blocky silhouettes, no separated limbs"): the copy dropped this far instead (was
  *  0.016 and 0.028, `relief`), under a pixel left and about a pixel down at the front panels, so it shades each figure's edge without
  *  filling the blue between its legs, arm and head. ASSUMED. */
 reliefW30:[.01,.017] as const,
 /** Upper-storey windows 1.3 x 1.7 m from 4.4 m; ground-floor openings to the shops 3.4 m tall (ASSUMED, R-wv1-c's lower edge). */
 window:[1.3,1.7,4.4] as const,opening:3.4,
 /** Wall panels (wave 7, R-wv1-c): a 0.1 m moulding round each, beside the windows at their height and beside the openings from 1.3 to
  *  3.5 m (ASSUMED).
  *  Wave 39 (WAVERLEY_W39_WALLS): 0.2 m (was 0.1, about 2 px in the frozen view, read as an outline, not a raised frame). */
 panelMould:.2,panelLow:[1.3,3.5] as const,
 /** Wave 8: the sunk groove inside each panel's moulding, 0.035 m wide (ASSUMED). Wave 39: 0.05 m (0.035 drew under a pixel). */
 panelGroove:.05,
 /** `pendantDrop` is where the night's light pools are modelled, 2.4 m under the ceiling at each outer bay's middle (waverley-night.ts:
  *  the laylights' downlight); the opal globes are 0.4 m across (ASSUMED, R-wv1-c / c2). Wave 7 pass 2 (w7 hall p1 score: pass 1's 32
  *  bowl-and-globe pendants at the laylight corners hung in a low double row in front of the windows, where R-wv1-c has about ten small
  *  lamps of one kind close to the ceiling): 16 opal globes of one kind, hung `lampDrop` under the soffits of the four beams round the dome
  *  compartment, at the corners and the quarter points (ASSUMED spacing); six sides round. 0.3 m, so the globes under the near beam stay
  *  out of the hall camera's frame (at 0.45 m they grazed its top edge, pass 2 test). */
 pendantDrop:2.4,globeRadius:.2,lampDrop:.3,
 /** Wave 10: each globe's brass gallery, a cup tapering from 0.08 m under the rod to 0.175 m at its mouth, with a 0.02 m lip; hall p3
  *  (w10 hall p2 score: p2's 0.26 m dish read as a Saturn ring, a hoop wider than the globe partway down it): no wider than the globe,
  *  seated on its crown (ASSUMED, R-wv1-c / c2). */
 gallery:[.08,.175,.02] as const,
 /** The coffered ring round the dome's rim (R-wv1-c): the ceiling between the bay's square and the drum stepped up 0.25 m in a ring
  *  0.6 m wide (ASSUMED). Wave 7 pass 2 (w7 hall p1 score: its 32 radial ribs read as gear teeth round the well): a flat moulded surround
  *  instead, two flat moulding rings 0.08 m wide on the coffer, and the ring and drum drawn in `ringSegments` so their rims read round
  *  (32 drew a polygonal top arc). ASSUMED. */
 cofferRing:.6,cofferStep:.25,ringSegments:64,
 /** Wave 10: the ceiling ornament round the dome (radii from the hall's axis, metres): a fillet ring, a chain of `lozenges` (radial and
  *  tangential size) on a circle, a square fillet inside the frame, and a patera on each diagonal (its centre's offset on each axis, and
  *  its radius). ASSUMED, R-wv1-c. */
 /** Wave 11: the modillion over each drum pilaster, [width, height, depth] in metres: the block under the cornice, the console under it
  *  (down to the pilaster's head). ASSUMED, c2. */
 modillion:{block:[.3,.28,.2] as const,console:[.2,.14] as const},
 /** Wave 20: each drum pilaster's width (was 0.32 m; pass 2, 0.2, was 0.24, so the outer-standing putti stay clear). ASSUMED, c2. */
 drumPilaster:.2,
 /** Wave 20 (station baselines 318381d5 S5 1-2: "a rosette band with bracket corbels below ... the lower band reads as a flat dotted
  *  strip", c2): under each pilaster a corbel on the lower cornice - a block `block` [width, depth proud of the cornice] carved with a
  *  saltire on its face, over a bracket `bracket` [width at its head, at its foot, depth, height] - and the band between them in mid oak
  *  so its rosettes read carved into it. ASSUMED sizes, from R-wv1-c2. (Pass 2, own hall2 capture: a bracket hung 0.16 m below the
  *  cornice showed past the far side's lower edge as dark notches over the dome's glass; the whole corbel now stands within the band.
  *  Pass 2b, own hall3 capture: at 0.12 m proud the blocks still notched that edge by about 5 px; 0.06 m, the bracket 0.05 m. Pass 2c:
  *  0.22 m wide, was 0.26, on the narrower 0.2 m pilasters.) */
 corbel:{block:[.22,.06] as const,bracket:[.17,.08,.05,.09] as const},
 /** Wave 11: the ceiling ornament's relief, a pale copy offset towards the dome and a dark copy away from it, `relief` metres. ASSUMED. */
 spandrelRelief:.02,
 spandrel:{fillet:[4.66,4.71] as const,chain:4.81,lozenges:96,lozenge:[.17,.13] as const,square:[4.9,4.95] as const,patera:[4.15,.55] as const},
 /** Wrought-iron infill under each laylight (R-wv1-c, c2): bars on a 6 x 6 grid, 0.05 m wide, 0.04 m under the glass (ASSUMED). */
 laylightBars:6,barWidth:.05,
 /** Wave 8: the far row's coffer band 0.4 m on the far wall's side (not 0.9). ASSUMED. */
 farBand:.4,
 /** The roof lantern over the well: a 0.35 m curb, glass hipped up 0.85 m to a 1.4 m flat top, so its top stands about level with
  *  the block's slate ridges (ASSUMED; R-wv1-a / a3 show low glazing in the block's roof; wave 4's 0.7 m curb and 1.6 m rise stood
  *  proud of the ridges from North Bridge, w4 hall score). */
 curb:.35,lanternRise:.85,lanternTop:1.4,
} as const;
/** Dark umber mahogany as in R-wv1-c (very dark, brown not red), its detail just legible; the ceiling's faces look down and get only the
 *  sky's ground bounce, so they are painted a little lighter than the wood they show. Gilt and pale blue-green on the drum (R-wv1-c2).
 *  Wave 9 (station baseline 06b3b692, S5 item 1: flat gilt silhouettes): the gilt a paler, yellower gold, as c2's lit relief, under the
 *  night globe test's red (0.75 linear) all the same. ASSUMED shades. Window panes are glass (the atlas's third cell), pale with daylight. */
export const WAVERLEY_HALL_PAINT={
 floor:0x7a7369,wall:0x523a28,wallPanel:0x5f4430,dado:0x33241a,pilaster:0x5b402b,capital:0x8a6a45,entablature:0x3d2b1e,frieze:0x5c4430,beam:0x45301f,
 ceiling:0x5e4431,coffer:0x705238,frame:0x8a7050,opening:0x16110d,iron:0x2f2a26,drumFrieze:0xa9cdc6,gilt:0xdcc27a,giltShade:0x7a6430,giltLight:0xdec98a,panel:0x7a5a3e,
 pendant:0xf0e2bd,flute:0x3f2c1d,curb:0x7b7e80,bar:0x5c6166,well:0xb9b2a3,rib:0x8f897d,
 /** Wave 10: the globes' brass galleries, and the ornament painted on the dark ceiling round the dome (R-wv1-c). ASSUMED shades. */
 brass:0xc9a55a,
 /** Wave 14 pass 2 (block p1 cmp score, "blocks S5" 3: "light-brown frames; wv1-c shows darker frames and more contrast between glass
  *  and wall"): the windows' frames, which took `frame` (0x8a7050, still the ceiling's), near the dado's dark. ASSUMED. */
 winFrame:0x2e2118,
 /** Wave 11 (S5 item 4: loud at night): the ornament 38% nearer the ceiling in linear light (was 0xa8854f), over a lit edge 18% nearer
  *  (pass 1: the edge in the old shade kept the night's peaks) and a shadow at 0.4 of the ceiling's. ASSUMED.
  *  Wave 13 (station baseline 30f13284, S5 item 1 of scorer 2: "the large star paterae and the lozenge ring stand out against the dark
  *  ceiling; in wv1-c the surround above the laylights is subdued and barely legible. Darken them by about 30% by day"): the paint and
  *  its lit edge at 0.89 of wave 11's in each sRGB channel (were 0x927245 and 0x9e7c4b), the shadow kept. The ornament's pixels track its
  *  linear contrast with the ceiling, not its paint: pass 1's 0.7 cut that contrast to a sixth and the paterae's pixels by 70% (p98 11.8 to
  *  3.6 in the scorer's boxes); 0.89 leaves 0.65 of it, about 30% off the pixels. ASSUMED. */
 stencil:0x82653d,stencilLight:0x8d6e43,stencilShade:0x3c2a1d,
} as const;
/** Wave 27 (station baseline 1abe832f s1 S5 3: "the lower walls (y 650-800) are near-black panels; c shows warm brown walls with
 *  many-paned windows"): the hall's four walls only (not the drum, which shares the pilaster and panel paints) a step lighter and
 *  browner, from a red near-black (screen about 39, 21, 11, luma 24) toward R-wv1-c's warm brown (its walls MEASURED in memory about
 *  1 : 0.85 : 0.55 red to blue, and about a fifth to a third of its frieze's luma; the hall's walls about 44, 33, 20 on screen, a third
 *  of the frieze's); the light in the hall is warm, so the paint sits nearer neutral than the screen colour. Each a lit moulding
 *  (`panel`) round a sunk groove round a field a little lighter than the wall, so the panels still read. Pass 2 (own hall1 capture:
 *  0x5b523b and its kin read olive beside the drum's red-brown): a step redder, about 52, 36, 22 on screen. Wave 27 pass 3 (w27 hall
 *  p1 cmp score, optional): a touch lighter and redder again. ASSUMED. */
export const WAVERLEY_W27_WALLS={wall:0x684e37,wallPanel:0x755840,panel:0x926e4c,pilaster:0x654c35,dado:0x44311f,
 /** The dim window's glazing: four panes across and three up each sash (was three by two), twelve over twelve, bars a little lighter
  *  (14, were 18) so the glass keeps its share. R-wv1-c's lower windows are many small panes. ASSUMED. */
 cols:[.25,.5,.75] as readonly number[],rows:[1/6,1/3,2/3,5/6] as readonly number[],bars:14} as const;
/** The hall's frame: origin at its south-west corner, `u` along the long axis (s), `n` square to it (t), and the room's extents. */
export function bookingHallFrame(){
 const [a,b,,d]=WAVERLEY_HALL.corners,lu=Math.hypot(b[0]-a[0],b[1]-a[1]),u:Pt=[(b[0]-a[0])/lu,(b[1]-a[1])/lu],n:Pt=[-u[1],u[0]];
 const lv=(d[0]-a[0])*n[0]+(d[1]-a[1])*n[1],grid=(l:number)=>[0,(l-WAVERLEY_HALL.centralBay)/2,(l+WAVERLEY_HALL.centralBay)/2,l];
 const at=(s:number,t:number):Pt=>[a[0]+u[0]*s+n[0]*t,a[1]+u[1]*s+n[1]*t];
 return {origin:a,u,n,lu,lv,gs:grid(lu),gt:grid(lv),rotY:Math.atan2(-u[1],u[0]),at,centre:at(lu/2,lv/2)};
}
/** The central bay's square in plan: the well over the dome, open through the block's roof under the lantern. */
export function bookingHallWell():Pt[]{const F=bookingHallFrame();return [[F.gs[1],F.gt[1]],[F.gs[2],F.gt[1]],[F.gs[2],F.gt[2]],[F.gs[1],F.gt[2]]].map(([s,t])=>F.at(s,t));}
/** The middle of each outer bay in plan (x, z): the centre of its four lamps' light, where the night pools fall (waverley-night.ts). */
export function bookingHallPendants():Pt[]{
 const F=bookingHallFrame(),out:Pt[]=[];
 for(let i=0;i<3;i++)for(let j=0;j<3;j++)if(i!==1||j!==1)out.push(F.at((F.gs[i]+F.gs[i+1])/2,(F.gt[j]+F.gt[j+1])/2));
 return out;
}
/** The hall's lamps in plan (x, z): round the dome compartment, 0.6 m outside its four beams (beside them, so the row on the hall
 *  camera's side stays above its frame), at the corners and the quarter points of each side, 16 in all (R-wv1-c: about ten in view, close
 *  to the ceiling). ASSUMED offset. */
export function bookingHallLamps():Pt[]{
 const F=bookingHallFrame(),out:Pt[]=[],o=.6,[s0,s1]=[F.gs[1]-o,F.gs[2]+o],[t0,t1]=[F.gt[1]-o,F.gt[2]+o];
 for(const f of [0,.25,.5,.75])out.push(F.at(s0+(s1-s0)*f,t0),F.at(s1,t0+(t1-t0)*f),F.at(s1-(s1-s0)*f,t1),F.at(s0,t1-(t1-t0)*f));
 return out;
}
/** Wave 8: one drum panel's figures, in the panel's units (`f` across, 0-1 between the pilasters' centres; `o` up wave 5's frieze), as
 *  wave 7 drew them: `relief` parts are gilt over a darker copy (WAVERLEY_HALL.relief), `light` the paler gilt over a body or head. The
 *  geometry (bookingHallBatches) and the frieze map (bookingHallFriezeTexture) both read them, so the map's modelling sits on the shapes. */
export interface BookingHallFriezePart {pts:[number,number][];layer:'relief'|'light';kind:'leg'|'arm'|'body'|'head'|'curl'|'plinth'|'ribbon'|'swag'|'fruit'|'drape'|'bodyLight'|'headLight'}
/** Wave 9: the garland's middle line and depth at t (0 at the left hand, 1 at the right), in the panel's units: a deep U of fruit slung
 *  between the putti's inner hands, its sag about two putti's waists below them (R-wv1-c2). Wave 10: the hands higher (0.7) for the taller
 *  putti, the sag 0.2 and the garland fuller. ASSUMED shape. */
// Wave 11 (S5 item 1: "the garland should hang lower in a deeper swag", c2): the hands at the hips (0.698), the sag 0.22.
// Wave 20 (station baselines 318381d5 S5 1: "a heavy fruit swag", c2): between the putti's inner hands on the 16-panel drum (0.35 to
// 0.65), and fuller, 0.03 deep at the hands to 0.07 at the sag (was 0.026 to 0.06).
// Pass 2 (w20 hall p1 cmp score: "the garland a short V across about 40%; c2's swag sweeps across about 58%"): between the smaller putti's
// inner hands (FRIEZE_PUTTI, FRIEZE_PUTTO_SCALE), from 0.256 to 0.744, about half the panel, as a shallow U: a flat bottom (the sine's
// 0.6 power) 0.13 under the hands. ASSUMED.
// Wave 21 (station baselines 8987e54d S5 4: "the swag is shallow, with no centre; c2's sags nearly to the base with a hanging fruit
// cluster at its centre"): from the left putto's inner hand to the right one's inner hip (FRIEZE_SWAG_ENDS, under its raised elbow, as
// c2's), a deep U whose middle line falls to o 0.54 (pass 2, so the grape bunch hangs clear under it; was 0.5), its lower edge about 0.45, so with the pendant (bookingHallFriezeParts) it
// hangs to just over the plinth line. ASSUMED, from R-wv1-c2.
// Wave 22 (S5 3: "c2's is fuller"): 0.042 deep at the hands to 0.087 at the sag (was 0.03 to 0.07), heavy right into the hands.
export function bookingHallSwag(t:number):[number,number,number]{const sag=Math.sin(Math.PI*t),u=Math.pow(sag,.75),[f0,f1]=FRIEZE_SWAG_ENDS;return [f0+(f1-f0)*t,FRIEZE_SWAG_HANG-(FRIEZE_SWAG_HANG-.54)*u,.042+.045*sag];}
/** Wave 19: the putti's squeeze across the panel, drumPanels / 16 (1 on wave 8-18's 16-panel drum). */
export const FRIEZE_SQUEEZE=WAVERLEY_HALL.drumPanels/16;
/** Wave 19: each putto's centre across its panel (was 0.2 and 0.8), so about 7 cm of ground shows between its raised elbow and the
 *  pilaster (c2) and its inner hand still meets the garland's end (bookingHallSwag, from 0.3). ASSUMED. */
// Wave 20 p1 stood them at 0.25 and 0.75 on the 16-panel drum (FRIEZE_SQUEEZE 1).
// Pass 2 (w20 hall p1 cmp score: "the putti nearly touch the pilasters and each other ... stand them at the outer quarter"): at 0.18 and
// 0.82, each drawn FRIEZE_PUTTO_SCALE of wave 18's size about its feet.
// Wave 21 (station baselines 8987e54d S5 1-2: the putti at full height, the right one's inner elbow raised): at 0.195 and 0.805, so
// each figure's outer edge keeps 0.04 m or more of ground from its pilaster.
// Wave 22 (station baselines d2579a64 S5 3: "the swag spans about 0.45 of the panel; c2's runs hand to hand across 0.55-0.6"): at
// 0.182 and 0.818, the toe and plinth trimmed to 0.1 so the outer edge keeps its ground, and more of the swag shows on the blue.
export const FRIEZE_PUTTI=[.182,.818] as const;
/** Wave 20 pass 2 (w20 hall p1 cmp score, "scale the putti down about 20-25%"): each putto 0.76 of wave 18's size, about its feet, so
 *  blue ground shows above the swag and between each figure and its pilaster (R-wv1-c2). ASSUMED. */
// Wave 21 (station baselines 8987e54d s1/s2 S5 1: "the putti fill about 70% of the blue ground's height; in c2 about 90%, heads just
// under the dentils"): 1.0 (was 0.76) up the frieze, the curls' top at o 1.07, just under the dentils' foot (o 1.08), so the figure fills
// about 0.9 of the ground (o 0.3-1.15). ASSUMED, R-wv1-c2.
export const FRIEZE_PUTTO_SCALE=1;
/** Wave 21: each putto's scale across the panel (FRIEZE_PUTTO_SCALE is up it): 0.9, a little slimmer than its height asks, so two
 *  full-height figures and the swag between them still fit the 1.57 m panel with ground at the pilasters. ASSUMED. */
export const FRIEZE_PUTTO_WIDTH=.9;
/** Wave 26: the limbs' width over wave 22's (`raised`, the right putto's raised arm) and the built streamers' half-width, even along
 *  their run (0.032 wide, over W22's 0.03). ASSUMED, R-wv1-c2. */
export const WAVERLEY_W26_PUTTI={limb:1.25,raised:1.12,ribbon:.016} as const;
/** Wave 27 (station baselines 1abe832f s1/s2 S5 1 and the w26 hall p2 cmp score: "bar-like arms"; "the ribbons are angular strokes
 *  with offset dark shadow copies; c2 shows soft, continuous looping streamers"): a round joint at each bent arm's elbow (`elbow`, its
 *  radius over the arm's own half-width there), so the arm turns in a curve, not a mitred corner; and the streamers drawn without their
 *  hard darker copy (built or painted), keeping only the soft blurred cast shadow, so each reads as one soft band. Head size and the
 *  streamers' reach are unchanged (pending rulings). ASSUMED, R-wv1-c2. */
/** Wave 29: the right putto's raised upper arm, a middle point in the putto's frame (a straight line would pass (-0.133, 0.84)) and
 *  its half-width there before WAVERLEY_W26_PUTTI.raised: the biceps swells and the arm bows up. The forearm stays straight: a point
 *  in its middle stands within 0.03 of the streamer tied at the wrist (waverley-w21-hall.test.ts). ASSUMED, R-wv1-c2. */
export const WAVERLEY_W29_ARM={upper:[-.133,.852] as const,widths:[.024] as const} as const;
/** Wave 30 (station baselines 4a847bfc s1/s2 S5 1: "blocky silhouettes with no separated limbs"; c2's children stand with their legs
 *  apart, blue ground between them from the crotch to the feet): each putto's legs in its own frame (x out, o up), the weight leg's foot
 *  drawn in and the free knee out, so the gap between the legs opens from the thighs to about 0.06 across at the knees (4 px or more at
 *  the front panels); the widths before WAVERLEY_W26_PUTTI.limb. The hip drape slimmer (`drape`, its half-widths), a sash, not a block
 *  across the hips; the right putto's raised forearm fuller (`forearm`). Pass 2 (w30 hall p1 cmp score: "the legs read as thin
 *  stilts"; c2's are chubby): the thighs and calves fuller again, still apart, and the belly swelled to `belly` over the chest's line
 *  (was 0.06). ASSUMED shapes, from R-wv1-c2. */
export const WAVERLEY_W30_PUTTI={legs:{
 weight:[[-.032,.585],[-.058,.53],[-.07,.465],[-.073,.4],[-.072,.335]] as const,weightW:[.04,.034,.022,.027,.016] as const,
 foot:[[-.106,.318],[-.046,.318],[-.052,.342],[-.091,.342]] as [number,number][],
 free:[[.036,.585],[.055,.53],[.07,.465],[.072,.405],[.082,.352]] as const,freeW:[.046,.038,.022,.024,.015] as const},
 drape:[.016,.018,.018,.015] as const,forearm:[.02,.017] as const,belly:.12} as const;
export const WAVERLEY_W27_PUTTI={elbow:1,copyless:['ribbon'] as readonly string[]} as const;
/** Wave 21: the swag's ends across the panel - the left putto's inner hand (its frame's x -0.1) and the right one's inner hip (x -0.1,
 *  under its raised elbow) - and the height they hang from (o, the hands' height on the full-size figure). ASSUMED. */
// Pass 2 (w21 hall p1 cmp score, S5 3: "widen it to about 0.55-0.58 of the panel and end it in the right putto's hand"): each end in a
// hand held across its putto's belly, 0.03 in from its middle (the left putto's inner hand, the right one's outer), so the swag spans
// 0.56 of the panel and passes in front of the figures (bookingHallBatches draws it proud of them).
// Wave 22: 0.032 in (was 0.03), so with the putti further out the swag spans 0.578 of the panel, the hands where they were on the figures.
export const FRIEZE_SWAG_ENDS=[FRIEZE_PUTTI[0]+.032*FRIEZE_PUTTO_WIDTH,FRIEZE_PUTTI[1]-.032*FRIEZE_PUTTO_WIDTH] as const;
export const FRIEZE_SWAG_HANG=.715;
/** Wave 30 (station baselines 4a847bfc s2 S5 2: c2's garland is distinct fruit, a pendant bunch at its centre). Pass 2 (w30 hall p1
 *  cmp score: pass 1's waists "a thin beaded cord with three lumps"; c2's swag is "thick fruit and flowers along its whole length,
 *  fattest at the centre"). Pass 3 (w30 hall p2 cmp scores: "one even width"; "thinner at the hands, swelling to the centre"): the band
 *  with no waist, its depth a factor on bookingHallSwag's (which itself grows from the hands to the middle) rising evenly from 0.72 at
 *  the hands to 1.2 over the bunch (`depth`); the thirteen fruit [t, offset up the band in its depths,
 *  radius] strung along the whole length, (pass 3) at irregular heights and of mixed sizes, not mirrored, the largest in the middle; and the grape bunch's radii [across, up],
 *  each grape's radius and place under the bunch's middle. ASSUMED, from R-wv1-c2. */
// Wave 43 (WAVERLEY_W43_HALL.garland; was .72 rising to 1.2): the band slimmer, the middle 30% thinner, so blue shows round it (c2).
export const WAVERLEY_W30_GARLAND={depth:WAVERLEY_W43_HALL.garland,
 fruit:[[.03,.1,.028],[.97,.05,.03],[.12,-.35,.034],[.88,-.2,.028],[.2,.35,.03],[.79,.4,.038],[.29,-.25,.04],[.71,-.45,.034],
  [.36,.45,.034],[.63,.2,.042],[.44,-.5,.038],[.57,-.3,.044],[.5,.25,.046]] as const,
 bunch:{r:[.046,.045] as const,grape:.017,grapes:[[-.024,-.022],[.024,-.022],[0,-.034]] as const}} as const;
/** Wave 31 (station baselines 9f1ab05b s1/s2 S5 1-2: "a filled crescent of even bead-like fruit"; "darker gold than the putti"; the
 *  w31 hall p1 cmp score: keep the garland continuous and dense, as c2's, its fruit gilt and round at about 20 px): wave 30's band and
 *  thirteen fruit, each fruit `fruit` times its radius so they overlap into heavy clusters; on the frieze map the leaves denser and
 *  larger (`leaves`, `leafSize` times their radius), so the dark gap tone shows only in the crevices; the map's leaves and fruit in
 *  lighter gilt tones (`leaf`, `lit`, `mid`, `rim`, were WAVERLEY_W30_GARLAND_MAP's #6b6254, #d4c7ac, #968871, #5a5246), and the built
 *  fruit modelled last in the putti's own tones, so each reads as a round gilt fruit over the leaves. No new triangles. ASSUMED, c2. */
export const WAVERLEY_W31_GARLAND={fruit:1.2,leaves:150,leafSize:1.3,leaf:'#b3a891',lit:'#fbf6ea',mid:'#e2d8c4',rim:'#a99c85'} as const;
/** A point of a putto drawn in its own frame (x out towards its pilaster, o up wave 5's frieze) on the panel: mirrored for the right
 *  putto, scaled by FRIEZE_PUTTO_SCALE about the plinth (o 0.3) and drawn 0.028 up so its shade copy stays on the panel. The frieze's
 *  geometry and its map both place the figures through this. */
export function friezePuttoAt(c:number,x:number,o:number):[number,number]{const s=c<.5?-1:1,k=FRIEZE_PUTTO_SCALE;return [c+s*FRIEZE_SQUEEZE*FRIEZE_PUTTO_WIDTH*x,.328+(o-.3)*k];}
export function bookingHallFriezeParts():BookingHallFriezePart[]{
 const parts:BookingHallFriezePart[]=[],put=(kind:BookingHallFriezePart['kind'])=>(pts:[number,number][]):void=>{parts.push({pts,layer:kind.endsWith('Light')?'light':'relief',kind});};
 // A band along a polyline, one quad a segment (every part a convex polygon: the room's faces are fans), w(i) its half-width at point i.
 // Wave 19: `map` takes each quad from the frame it is drawn in to the panel (a putto's frame, squeezed), so widths stay in metres.
 const band=(kind:BookingHallFriezePart['kind'],line:readonly (readonly [number,number])[],w:(i:number)=>number,map:(q:[number,number][])=>[number,number][]=q=>q):void=>{
  for(let i=0;i+1<line.length;i++){const p=line[i]!,q=line[i+1]!,l=Math.hypot(q[0]-p[0],q[1]-p[1]),nx=-(q[1]-p[1])/l,ny=(q[0]-p[0])/l,a=w(i),b=w(i+1);
   put(kind)(map([[p[0]-nx*a,p[1]-ny*a],[q[0]-nx*b,q[1]-ny*b],[q[0]+nx*b,q[1]+ny*b],[p[0]+nx*a,p[1]+ny*a]]));}};
 const ell=(cf:number,co:number,rf:number,ro:number,n:number):[number,number][]=>Array.from({length:n},(_,k)=>{const a=Math.PI/2-k/n*Math.PI*2;return [cf+rf*Math.cos(a),co+ro*Math.sin(a)];});
 // Wave 9 (station baseline 06b3b692, S5 item 1: "the putti and garland are flat gilt silhouettes ... c2 shows modelled figures in relief
 // with ribbon tails and a fruit garland"; wave 8's arms-up figures read as gingerbread men holding a V): each putto now stands as c2's
 // do, a round belly and a round head, legs tapered to small feet, the outer arm bent up behind the head and the inner hand at its waist
 // holding the garland's end; the garland a deep U of fruit with a bunch of grapes under the sag; from each end a ribbon rises in folds
 // to a bow at the panel's top and its tail flutters down. One unit across (f) is 1.57 m of drum, one up (o) 1.47 m. ASSUMED shapes.
 // Wave 10 (station baseline 9ae434f3, S5 item 1: "still small doll-like figures: modelled torsos, limbs and curly heads that read at
 // native size, and a garland with fruit clusters", c2): each putto stands taller, feet 0.37 to crown 1.0 (about 0.95 m, most of the
 // frieze's height as in c2), a child's build: chubby thighs and calves, a round belly and chest, a head a fifth of the figure ringed with
 // curls; the arms thicker; the ribbons finer (wave 9's read as antlers); the garland fuller, three clusters of fruit and a large bunch of
 // grapes under the sag. ASSUMED shapes, from R-wv1-c2.
 // Wave 11 (station baseline 50760dd3, S5 item 1: "the putti need to be about 1.3 times taller against the frieze, in a contrapposto
 // stance with a ribbon and hip drape", c2): each putto stands from the plinth (0.35) to its curls (about 1.07), four heads tall; its
 // weight on the inner leg, the outer leg bent at the knee with its heel lifted, the hips tilted up over the weight leg and the torso
 // leaning back over them; the outer arm raised to the head holding a ribbon that streams over it, the inner hand at the hip holding the
 // garland; a drape across the hips falling in a fold over the free hip; chubby thighs and a round belly. Drawn in the putto's own frame
 // (x out towards the pilaster, o up) and mirrored for the right-hand putto, so the pair is symmetric about the panel's middle. ASSUMED.
 const tilt=(cx:number,co:number,rx:number,ro:number,th:number,n:number):[number,number][]=>Array.from({length:n},(_,k)=>{const a=Math.PI/2-k/n*Math.PI*2,x=rx*Math.cos(a),y=ro*Math.sin(a);return [cx+x*Math.cos(th)-y*Math.sin(th),co+x*Math.sin(th)+y*Math.cos(th)];});
 // Wave 19: the figures drawn for wave 8-11's 16-panel drum, squeezed across by FRIEZE_SQUEEZE so each keeps its size in metres on the
 // wider panels; the putti a little in from their pilasters (FRIEZE_PUTTI), so blue ground shows between each and its pilaster (c2).
 for(const c of FRIEZE_PUTTI){
  // Drawn 0.028 up (dz) so every part's shade copy, H.relief down, stays on the panel (o 0.3 or more).
  const s=c<.5?-1:1,L=(pts:readonly (readonly [number,number])[]):[number,number][]=>pts.map(([x,o])=>friezePuttoAt(c,x,o));// s: the outer side
  // Wave 26 (station baselines f3184577 s1/s2 S5 1: "angular gold blobs with stick arms"; c2's children are chubby): every limb drawn
  // WAVERLEY_W26_PUTTI.limb times its wave-22 width (the raised arm `raised`, so the crook by the head stays open).
  const lband=(kind:BookingHallFriezePart['kind'],line:readonly (readonly [number,number])[],w:readonly number[],k:number=WAVERLEY_W26_PUTTI.limb):void=>band(kind,line,i=>w[i]!*k,L);
  // The weight leg (inner): straight, from the hip to a flat foot; the thigh swells, the knee narrows, the calf swells.
  // Wave 30 (WAVERLEY_W30_PUTTI.legs): the legs splayed from the crotch, so blue ground shows between them from the knees down.
  const LG=WAVERLEY_W30_PUTTI.legs;
  lband('leg',LG.weight,LG.weightW);
  put('leg')(L(LG.foot));
  // The free leg (outer): bent, the knee out, the heel lifted and the toe on the plinth.
  lband('leg',LG.free,LG.freeW);
  put('leg')(L([[.066,.35],[.088,.356],[.1,.322],[.078,.318]]));                            // (wave 22: the toe to x 0.1, was 0.112)
  // Wave 22 (station baselines d2579a64 S5 2: "blocky square heads and slab torsos; c2 shows rounded figures with curly heads"): the
  // torso pear-shaped, 16 sides, its chest narrowed to 0.72 and its belly swelled to 1.06 of wave 21's (the ground to the pilaster holds); the head round in metres (0.08 across, 0.085 up, the panel's
  // units differing), still 8 sides (about 10 px across at the hall camera, where a 14-gon differs by under half a pixel); five larger curls (0.03, was 0.022) ringing the crown so its outline is bumped. ASSUMED, R-wv1-c2.
  put('body')(L(tilt(.002,.69,.078,.152,-.07,16).map(([x,o]):[number,number]=>{const k=o>.69?1-.28*Math.min(1,(o-.69)/.12):1+WAVERLEY_W30_PUTTI.belly*Math.min(1,(.69-o)/.12);return [.002+(x-.002)*k,o];})));// the belly and chest, leaning back over the weight leg
  const hx=-.012;
  // Wave 23 (S5 1, c2's chubby, large-headed figures): the head and its ring of curls 1.1 times wave 22's.
  // (Pass 2, w23 hall p1 cmp score: "heads clearly larger, about a third of the figure's height": 0.1 up, 0.094 across, as large as
  // waverley-s5-wave6.test.ts's head rule lets it stand, 0.3 m tall at most; about 0.26 of the figure.)
  put('head')(L(ell(hx,.93,.094,.1,8)));                                                   // the head, tipped towards the weight side
  for(let k=0;k<5;k++){const a=Math.PI*(.12+.19*k);put('curl')(L(ell(hx+.088*Math.cos(a),.93+.096*Math.sin(a),.03,.03,6)));}
  // Wave 20 (station baselines 318381d5 S5 1: "stiff silhouettes with both arms raised; c2 shows relaxed figures holding ribbons"):
  // the left putto's outer arm hangs easy at its side, the hand at the thigh holding a ribbon's end (c2's left figure); the right one
  // rests its hand on its curls, the elbow out (c2's right figure).
  // Wave 21 (station baselines 8987e54d S5 2: "the arm raised to the head does not read at native size; it needs a clear raised-elbow
  // silhouette"): as c2's right figure, the right putto raises its INNER arm, the elbow well out at the head's height (0.18 from its
  // middle) and the hand on its curls, so blue ground shows in the crook between arm and head; its outer arm hangs holding a ribbon's end
  // as the left one's does. The swag's right end at its hip under the elbow (FRIEZE_SWAG_ENDS).
  // Pass 2 (w21 hall p1 cmp score: the raised arm "reads as a straight baton running up to dentil height ... bend it: the upper arm out
  // and up, the forearm folding back so the hand meets the top of the head, a clear blue triangle in the crook, short of the cornice";
  // and the swag to end in the right putto's hand): the elbow out at (-0.21, 0.88), the hand on the curls' crown at o 1.0 (its top at
  // panel o 1.05, under the dentils' 1.08), the limbs slimmer (0.018-0.015) so the crook stays open; the right putto's outer hand, and
  // the left one's inner, brought across the belly to hold the swag's end (FRIEZE_SWAG_ENDS); the left putto's outer arm still hangs
  // with a ribbon's end.
  // (Wave 22: the hanging arm and its ribbon 0.008 in, so the putti further out keep 0.04 m of ground to their pilasters.)
  // (Wave 26: the hanging arm and its ribbon 0.006 in, so the chubbier arm keeps the 0.04 m of ground to the pilaster.)
  // Wave 27: a round elbow on each bent arm (WAVERLEY_W27_PUTTI.elbow).
  const elbow=(x:number,o:number,w:number):void=>{const r=w*WAVERLEY_W26_PUTTI.limb*WAVERLEY_W27_PUTTI.elbow;put('arm')(L(ell(x,o,r,r,6)));};
  if(s<0){lband('arm',[[.05,.8],[.074,.72],[.066,.645]],[.025,.021,.018]);elbow(.074,.72,.021);put('arm')(L(ell(.066,.632,.021*WAVERLEY_W26_PUTTI.limb,.021*WAVERLEY_W26_PUTTI.limb,6)));
   lband('ribbon',[[.066,.625],[.086,.575],[.074,.52],[.09,.47]],[.009,.006,.009,.005]);
   lband('arm',[[-.06,.79],[-.088,.73],[-.03,.69]],[.025,.021,.018]);elbow(-.088,.73,.021);put('arm')(L(ell(-.03,.69,.02*WAVERLEY_W26_PUTTI.limb,.02*WAVERLEY_W26_PUTTI.limb,6)));}
  // (Wave 26: the right putto's outer elbow 0.006 in, for the chubbier arm.)
  else{lband('arm',[[.052,.8],[.074,.73],[-.03,.69]],[.025,.021,.018]);elbow(.074,.73,.021);put('arm')(L(ell(-.03,.69,.02*WAVERLEY_W26_PUTTI.limb,.02*WAVERLEY_W26_PUTTI.limb,6)));// (wave 22: its elbow 0.01 in, for the pilaster's ground)
   // Wave 29 (station baselines 47e0174d S5 1: "bar arms"): the raised arm's upper arm bowed out through a fuller middle
   // (WAVERLEY_W29_ARM), so the arm swells and curves, not a straight bar.
   lband('arm',[[-.055,.8],WAVERLEY_W29_ARM.upper,[-.21,.88]],[.022,WAVERLEY_W29_ARM.widths[0],.018],WAVERLEY_W26_PUTTI.raised);put('arm')(L(ell(-.21,.88,.018*WAVERLEY_W26_PUTTI.raised,.018*WAVERLEY_W26_PUTTI.raised,6)));
   // Wave 30 (WAVERLEY_W30_PUTTI.forearm): the raised forearm fuller (was 0.017 and 0.015), so it reads at native size as an arm, not a
   // hairline beside the streamer; the crook under it stays open (waverley-w21-hall.test.ts).
   lband('arm',[[-.21,.88],[-.06,1.0]],WAVERLEY_W30_PUTTI.forearm,WAVERLEY_W26_PUTTI.raised);put('arm')(L(ell(-.055,1.003,.019,.019,6)));}
  lband('drape',[[-.082,.625],[-.02,.607],[.04,.588],[.082,.57]],WAVERLEY_W30_PUTTI.drape);// (wave 30: slimmer, was 0.024-0.026)      // the drape across the hips, high over the weight leg
  put('drape')(L([[.05,.585],[.098,.57],[.092,.505],[.062,.528]]));                          // its fold falling over the free hip
  put('plinth')(L([[-.1,.3],[.1,.3],[.1,.322],[-.1,.322]]));                              // the base line under its feet (wave 22: 0.1, was 0.11)
  // The lit middle of the belly, tapered at both ends, and a lozenge on the head.
  put('bodyLight')(L([[.012,.6],[.044,.645],[.044,.77],[.012,.818],[-.024,.77],[-.024,.645]]));
  put('headLight')(L([[hx+.026,.89],[hx+.052,.93],[hx+.026,.975],[hx,.93]]));
 }
 // Wave 21 (station baselines 8987e54d S5 3: "the ribbons meet at a single bow at top centre; c2 has two separate S-shaped ribbons, each
 // with its own bow and free ends"): over each half of the swag a ribbon in an S - the left one from behind its putto's head, the right
 // one from its putto's raised elbow - to its own bow (two loops and a knot), from which two tails fall free in folds; the panel's middle
 // stays open ground. (Pass 2, own hall1 capture: 0.007 wide with tails to o 0.82 they read as hanging strands; 0.009, the loops
 // larger, the tails ending by o 0.86.) Panel units, the halves drawn apart, not mirrored (c2's are not). ASSUMED shapes, from R-wv1-c2.
 // Pass 2 (w21 hall p1 cmp score: "the S-strands, about 1 px, vanish at native size, leaving two small dark bows floating like bunting;
 // make each a 2-3 px band that visibly runs from the putto's shoulder in an S-curve to its bow, with tails about 0.15 of the panel"):
 // each ribbon 0.032 wide (0.022 at its twists), from its putto's inner shoulder - the right one under the raised arm - in an S to a
 // bow over the swag, its loops 0.09 across and two tails about 0.14 long. (My test's open middle is now 0.03 either side of it.)
 // Pass 3 (w21 hall p2 cmp score: "the right ribbon leaves the shoulder just under the raised arm, so the arm, ribbon and bow merge
 // into one knot"): the right ribbon comes from behind its putto's back at the hip, runs inward low and rises to a bow at o 0.82, so
 // 0.03 or more of blue (2 px or more at the front panels) parts it from the elbow and the upper arm.
 // Wave 22 (station baselines d2579a64 s1/s2 S5 1: "compact X bows with stubby tails near the head, the upper middle of each panel
 // bare; c2 shows long S-shaped looping streamers reaching toward the centre, about 35-40% of the panel width"): each ribbon a long
 // streamer across the panel's upper ground, 0.04 wide at its broad folds (about 3 px at the front panels) and 0.022 at its twists, in
 // an S to a bow near the middle - the left one from its putto's inner shoulder, under the jaw, rising over the swag to a crest at o 0.98
 // and down to its bow at f 0.45; the right one from just past its putto's raised elbow (0.03 or more of blue between them), dipping
 // and rising to a crest by the middle and down to its bow at f 0.54. Each reaches 0.3 of the panel from its putto's middle. ASSUMED
 // shapes, from R-wv1-c2.
 // (Own hall1/hall2 captures: a bow and two tails at the inner end, hung straight or splayed, read as letters, "M I" and "MK", at native
 // size. Now each streamer is one continuous band that crests and falls into a hanging curl, its free tail; its bow, two small loops
 // and a knot, is tied where it leaves the putto - the left at the shoulder, the right just past the elbow.)
 for(const [run,bow]of [
  [[[.25,.85],[.28,.9],[.305,.95],[.335,.985],[.368,.975],[.4,.952],[.43,.958],[.455,.968],[.476,.958]],[.255,.86]],
  // (Pass 2, w22 hall p1 cmp score: the right streamer "a detached letter 'r' ... a gap of about 3 px before the raised elbow; join it
  // to the hand at the elbow with no gap": it now starts on the raised forearm, tied there in its bow, and arcs over the elbow - 0.03 or
  // more clear of the elbow itself, as wave 21 asks - into the upper middle, then falls in its curl at f 0.54.)
  // (Pass 3, w22 hall p2 cmp score: the panels read "~mr<" - "the right streamer drops a free vertical stem ... the left has two
  // down-stems ... the joined top runs parallel to the raised-arm wedge as a doubled stroke": each streamer is one continuous wavy band
  // with no loose downward end; the right one leaves the forearm at the wrist, f 0.716 - as near the hand as wave 20's rule lets a ribbon
  // stand beside the head (0.075 or more across from its middle) - rising up and away from the arm before its wave to the middle. Its
  // bow sits on the band at f 0.69, clear of the head.)
  [[[.716,.988],[.698,1.024],[.67,1.036],[.643,1.016],[.615,.99],[.59,.963],[.566,.93],[.548,.91],[.534,.92],[.53,.944]],[.69,1.032]]] as const){
  // Wave 29: each built streamer runs WAVERLEY_W29_RIBBONS's smooth stem instead (the same quad count each); its bow unchanged.
  band('ribbon',run[0]![0]<.5?WAVERLEY_W29_RIBBONS.left:WAVERLEY_W29_RIBBONS.right,()=>WAVERLEY_W26_PUTTI.ribbon);// wave 26: one even width (was 0.02 and 0.011 by turns, a saw-toothed band that read as letter strokes)
  const [bf,bo]=bow,lw=.02,lh=.022;put('ribbon')([[bf,bo],[bf-lw,bo+lh],[bf-lw+.004,bo-.014]]);put('ribbon')([[bf,bo],[bf+lw-.004,bo-.014],[bf+lw,bo+lh]]);
  put('ribbon')(ell(bf,bo,.012,.012,6));}
 // The garland: fourteen segments, its lower edge swelling over each fruit (bookingHallSwag).
 // Wave 30 (station baselines 4a847bfc s2 S5 2: "a uniform textured sausage; c2 shows distinct fruit clusters with a pendant bunch at
 // the centre"): the band swells under each cluster and draws in between them (WAVERLEY_W30_GARLAND.depth, a factor at each of its 13
 // points; was a lower edge 1.3 times deeper at every other point), so the swag reads as bunches strung on a leafy rope.
 const SW=12,sw=Array.from({length:SW+1},(_,i)=>bookingHallSwag(i/SW)),GD=WAVERLEY_W30_GARLAND.depth;
 // Wave 43 (WAVERLEY_W43_HALL.floor): the lower edge where wave 30 hung it (WAVERLEY_W30_GARLAND.depth was its factors), the band
// 1.8 x the slimmer depth over it, so the swag still sags as low (waverley-w21-hall) and the blue opens above it.
const LD=WAVERLEY_W43_HALL.floor;
for(let i=0;i<SW;i++){const [fa,oa,ha]=sw[i]!,[fb,ob,hb]=sw[i+1]!,ma=GD[i]!,mb=GD[i+1]!,la=oa-ha*LD[i]!,lb=ob-hb*LD[i+1]!;put('swag')([[fa,la],[fb,lb],[fb,lb+1.8*hb*mb],[fa,la+1.8*ha*ma]]);}
 // The fruit in three clusters (c2): a pair near each hand and three round the sag, each fruit proud of the swag (six-sided).
 // Wave 20 (c2's fruit-heavy swag): two more round the sag and each a little larger.
 // Wave 22 (S5 3: fuller, hand to hand): four more, one at each hand over its putto's belly and one by each, so the swag reads heavy to its ends.
 // Wave 30: the thirteen fruit regrouped into WAVERLEY_W30_GARLAND.fruit's clusters (same count, same six sides).
 for(const [t,dr,r0]of WAVERLEY_W30_GARLAND.fruit){const [f,o,h]=bookingHallSwag(t),r=r0*WAVERLEY_W31_GARLAND.fruit,[lo,k]=w43GarlandSqueeze(t,o,h);put('fruit')(ell(f,lo+(o+h*dr-lo)*k,r,r*1.07,6));}// (wave 43: squeezed onto the slimmer band)// (wave 31: larger)
 // A large bunch of grapes hanging under the sag, to just above the base line.
 // Wave 21 (S5 4: "a hanging fruit cluster (pendant) at its centre", c2): the bunch larger, 0.09 across and down to o 0.34, with three
 // grapes proud of it, so it reads as a pendant under the sag, clear of the plinth line.
 // Pass 2 (w21 hall p1 cmp score: "the pendant reads only as the swag's pointed V tip; hang a separate rounded grape cluster below the
 // low point, darker-edged"): a round bunch, eight-sided, 0.08 across, hung on a short stem under the swag's lower edge, three grapes
 // at its foot; the frieze map rings it in shade (bookingHallFriezeTexture).
 {const [f,o,h]=bookingHallSwag(.5),y=o-h*1.3,cy=y-.04;// (wave 22: 0.04 under, was 0.045, for the deeper swag)
 put('fruit')([[f-.008,y+.01],[f+.008,y+.01],[f+.006,cy],[f-.006,cy]]);
  // Wave 30 (WAVERLEY_W30_GARLAND.bunch): the bunch larger and its grapes fuller, so the pendant reads at native size.
 {const B=WAVERLEY_W30_GARLAND.bunch;put('fruit')(ell(f,cy,B.r[0],B.r[1],8));
  for(const [df,dy]of B.grapes)put('fruit')(ell(f+df,cy+dy,B.grape,B.grape,6));}}
 return parts;
}
/** Wave 23 (station baselines d752f33c s1 S5 2 and the w22 hall p3 cmp score section 4: "short bands that leave the upper blue ground
 *  bare. c2 has long looping streamers with bows, and tails falling to the plinth"; "bows that show at 1x, each with two loops of at
 *  least 4 px"): the long streamers painted on a carrier, a second skin of the frieze's ground 1.2 cm in front of it and behind every
 *  figure part, mapped to its own rows of the frieze map (`rows`, canvas px of the 2048-tall map, o 1.15 to o 0.3; `pad` the ground
 *  painted round them so the filter never reaches the white). Its vertex colour `carrier` is the brighter of the ground and the gilt in
 *  each channel (red under the night's 0.75 globe test), so the map paints the ground and the gilt under it as multipliers at most 1.
 *  Painted, not built: no triangles but the carrier's own 128. ASSUMED, R-wv1-c2. */
export const WAVERLEY_W23_FRIEZE={carrier:0xdccdc6,inset:.012,top:.12,rows:[576,1000] as const,pad:[528,1020] as const,mapHeight:2048} as const;
/** The carrier's map v at height o on the panel (o 0.3 at canvas row 1000, o 1.15 at row 576). */
export function w23CarrierV(o:number):number{const [r0,r1]=WAVERLEY_W23_FRIEZE.rows,H=WAVERLEY_W23_FRIEZE.mapHeight;return 1-(r1+(r0-r1)*(o-.3)/.85)/H;}
/** Wave 23: the painted streamers, in panel units: smooth bands (quads along a Catmull-Rom run, half-width w) laid under the built
 *  streamers, and on each a bow of two round loops and a knot (WAVERLEY_W23_STREAMERS). The two never meet: 0.03 or more apart across
 *  the panel's middle. ASSUMED shapes, from R-wv1-c2. */
export function bookingHallStreamers():BookingHallFriezePart[]{
 const out:BookingHallFriezePart[]=[],put=(pts:[number,number][]):void=>{out.push({pts,layer:'relief',kind:'ribbon'});};
 // A smooth run through the control points (Catmull-Rom, `k` samples a span), as quads of half-width w(t), t 0..1 along the run.
 const run=(cp:readonly (readonly [number,number])[],w:(t:number)=>number,mir:boolean,k=4):void=>{
  const P=cp.map(([f,o]):[number,number]=>[mir?1-f:f,o]),pts:[number,number][]=[];
  for(let i=0;i+1<P.length;i++){const p0=P[Math.max(0,i-1)]!,p1=P[i]!,p2=P[i+1]!,p3=P[Math.min(P.length-1,i+2)]!;
   for(let j=0;j<k;j++){const t=j/k,t2=t*t,t3=t2*t,c=(a:number,b:number,c2:number,d:number)=>.5*(2*b+(-a+c2)*t+(2*a-5*b+4*c2-d)*t2+(-a+3*b-3*c2+d)*t3);pts.push([c(p0[0],p1[0],p2[0],p3[0]),c(p0[1],p1[1],p2[1],p3[1])]);}}
  pts.push(P[P.length-1]!);
  for(let i=0;i+1<pts.length;i++){const p=pts[i]!,q=pts[i+1]!,l=Math.hypot(q[0]-p[0],q[1]-p[1])||1,nx=-(q[1]-p[1])/l,ny=(q[0]-p[0])/l,a=w(i/(pts.length-1)),b=w((i+1)/(pts.length-1));
   put([[p[0]-nx*a,p[1]-ny*a],[q[0]-nx*b,q[1]-ny*b],[q[0]+nx*b,q[1]+ny*b],[p[0]+nx*a,p[1]+ny*a]]);}};
 // A round loop of ribbon, an ellipse (rf across, ro up) of 12 sides.
 const oval=(cf:number,co:number,rf:number,ro:number,n=12):void=>{put(Array.from({length:n},(_,i):[number,number]=>{const t=Math.PI/2-i/n*Math.PI*2;return [cf+rf*Math.cos(t),co+ro*Math.sin(t)];}));};
 // Pass 2 (w23 hall p1 cmp score: "straight segments joined at corners read as letter strokes ('~7', 'Z'); bows about a putto-head in
 // size with soft round loops; no corners"): each streamer is now one smooth band laid under the built one along its own line (a little
 // wider, so the built band's corners are rounded out), the left one carried on round a soft turn and down in an S; and on each a bow
 // of two round loops either side of a small knot, together about a putto's head across. Not mirrored (c2's two ribbons differ). The
 // pass 1 plinth tails are gone: they hung behind the swag and the legs and never showed (own hall3-5 captures).
 const S=WAVERLEY_W23_STREAMERS;
 // Wave 29: along WAVERLEY_W29_RIBBONS's painted runs (each built stem, then a loop and a falling tail), not wave 23's.
 const R=WAVERLEY_W29_RIBBONS;
 run(R.paintedLeft,t=>t<.62?S.width:S.width-(S.width-.009)*(t-.62)/.38,false,6);
 run(R.paintedRight,t=>t<.62?S.width:S.width-(S.width-.009)*(t-.62)/.38,false,6);
 for(const [kf,ko]of S.bows){for(const sd of [-1,1])oval(kf+sd*S.loop[2],ko+S.loop[3],S.loop[0],S.loop[1]);oval(kf,ko,.011,.013,8);}
 return out;
}
/** Wave 23: the painted streamers (panel f, o): each smooth band's control points - the left along the built streamer, round a soft
 *  turn and down in an S to o 0.83; the right along its built one - their half-width, and the bows: knots, and each loop's half-sizes
 *  and offset from its knot (loop: rf, ro, df, do). ASSUMED, R-wv1-c2. */
export const WAVERLEY_W23_STREAMERS={
 left:[[.25,.85],[.28,.9],[.305,.95],[.335,.985],[.368,.975],[.4,.952],[.43,.958],[.448,.957],[.457,.938],[.452,.912],[.44,.885],[.448,.857],[.438,.83]] as const,
 right:[[.716,.988],[.698,1.024],[.67,1.036],[.643,1.016],[.615,.99],[.59,.963],[.566,.93],[.548,.91],[.537,.918],[.533,.94]] as const,
 width:.019,
 bows:[[.33,.975],[.64,1]] as const,
 loop:[.026,.03,.03,.016] as const,
} as const;
/** Wave 29 (station baselines 47e0174d s1/s2 S5 1: "zigzag streamers"; "the ribbons are angular zigzags ... c2 shows looping
 *  ribbons"): each streamer one smooth stem - the built band (`left`, `right`: the same quad count as wave 22's, each turn under 30
 *  degrees) rising from its putto in a long, low wave to the upper middle - and on the carrier (`paintedLeft`, `paintedRight`: the stem,
 *  then one open loop about a putto's head across, then a tail curling down) the loop and tail, free of triangles. The tails no longer
 *  drop as straight stems. ASSUMED shapes, from R-wv1-c2. */
export const WAVERLEY_W29_RIBBONS={
 left:[[.25,.85],[.271,.906],[.299,.945],[.333,.967],[.367,.973],[.396,.967],[.422,.957],[.444,.957],[.466,.961]] as const,
 right:[[.716,.988],[.699,1.024],[.674,1.04],[.646,1.042],[.622,1.033],[.6,1.029],[.578,1.034],[.559,1.028],[.545,1.011],[.537,.933]] as const,
 paintedLeft:[[.25,.85],[.271,.906],[.299,.945],[.333,.967],[.367,.973],[.416,.959],[.428,.934],[.428,.904],[.416,.879],[.396,.869],[.376,.879],[.364,.904],[.364,.934],[.376,.959],[.422,.962],[.444,.958],[.462,.955],[.468,.934],[.462,.91],[.45,.89]] as const,
 paintedRight:[[.716,.988],[.699,1.02],[.674,1.034],[.646,1.036],[.622,1.029],[.565,1.006],[.553,.981],[.553,.951],[.565,.926],[.585,.916],[.605,.926],[.617,.951],[.617,.981],[.605,1.006],[.578,1.034],[.559,1.028],[.545,1.011],[.54,.975],[.542,.948],[.55,.93]] as const,
} as const;
/** Wave 29 (station baseline 47e0174d s1 S5 2: "thin brown posts. c2 shows wider panelled timber pilasters"): each drum pilaster's
 *  face in a mid oak the full height (`face`; was the panels' dark brown, about 44 luma on screen against the ground's 130, where c2's
 *  oak stands at about two thirds of its ground; own hall1 capture: 0xc49a6a showed 103 on the ground's 132, a
 *  shade light, so 0xb08a5e), and in each sunk field a raised field (`field`), `raised` its half-width in radians
 *  and its inset up and down in metres, so the dark sunk field shows as a groove round it. Width unchanged: 0.2 m is the widest the
 *  putti's ground to the pilaster allows (waverley-w19-hall.test.ts, with the putti pinned at 0.182 by waverley-w22-hall.test.ts).
 *  ASSUMED colours, from R-wv1-c2. */
// (Wave 30 pass 2: pass 1 repainted the face and field to c2's oak, 0xbfa79a and 0xaf988a, but the w30 hall p1 cmp score read the
// pilasters as two-tone wood against the drum's dark capitals, dentils, corbels and bands; those paints are pinned by the wave 9-12
// and 20 hall tests, so the face is back to wave 29's tone until the lead rules on recolouring the band's woodwork together.)
// Wave 31 (station baselines 9f1ab05b s1/s2 S5 3-4: "darker and more orange than c2's mid oak"; the w31 hall p1 cmp score: 0xb59580
// read mauve, hue 19 at 41% saturation, ask hue 22-25): a lighter, less orange oak, hue 28 by paint (wave 29: 32), which renders near 24.
export const WAVERLEY_W29_PILASTER={face:0xb89270,field:0xa27f62,raised:[.0095,.055] as const} as const;
/** Wave 29 (station baselines 47e0174d S5 1: "blob heads"; c2's putti have a lit face under a cap of curls): the curls' modelling on
 *  the frieze map in a darker hair tone (lit, mid, rim; multipliers on the gilt). (Own hall1 capture: the bow loops left open as well
 *  read with the streamer's loop as spectacles; they stay filled, and the streamer's loop is the one open ring.) ASSUMED, R-wv1-c2. */
export const WAVERLEY_W29_HAIR={lit:'#e8dcc6',mid:'#c2b293',rim:'#7e705c'} as const;
/** The dome's glass height over the hall floor at plan radius r from its axis (a spherical cap on the drum). */
export function bookingHallDomeY(r:number):number{
 const H=WAVERLEY_HALL,rd=H.drumRadius-.2,R=(rd*rd+H.domeRise*H.domeRise)/(2*H.domeRise);
 return H.height+H.drumHeight+H.domeRise-R+Math.sqrt(R*R-r*r);
}
/** The atlas texel the dome's ribs map to: the middle of a pale swatch painted clear of the eye's disc in the fourth cell (canvas
 *  1544-1680, 16-200; v counts up from the canvas's foot). */
export const BOOKING_HALL_RIB_UV:[number,number]=[1612/2048,1-108/1024];
/** Wave 12 pass 3: the ribs' lit spine, a paler swatch in the fourth cell's top middle (canvas 1712-1872, 16-136), clear of the disc. */
export const BOOKING_HALL_RIB_LIGHT_UV:[number,number]=[1792/2048,1-76/1024];
/** The eye ring's mid-tone swatch (canvas 1904-2040, 16-200), and the eye's daylight gain: its glass is drawn with the atlas at this
 *  emissive intensity, so it is the brightest thing in the hall (w6 hall p1 score: at gain 1 white glass tone-maps to about 233, level
 *  with the dome round it, where R-wv1-c's lantern is blown out). ASSUMED. */
export const BOOKING_HALL_EYE_RIM_UV:[number,number]=[1972/2048,1-108/1024];
export const BOOKING_HALL_EYE_GAIN=2.2;
export interface BookingHallBatches {interior:Batch;glass:Batch;lantern:Batch;/** The eye's glass, drawn brighter (BOOKING_HALL_EYE_GAIN). */eye:Batch}
/** The hall on the block's `base` (y), with the lantern on the block's flat roof `roof` metres over the base. */
export function bookingHallBatches(base:number,roof:number):BookingHallBatches{
 const H=WAVERLEY_HALL,C=Object.fromEntries(Object.entries(WAVERLEY_HALL_PAINT).map(([k,v])=>[k,rgb(v)])) as Record<keyof typeof WAVERLEY_HALL_PAINT,Rgb>;
 const F=bookingHallFrame(),interior=new Batch({colored:true}),glass=new Batch(),lantern=new Batch(),eye=new Batch(),{gs,gt,lu,lv}=F;
 const P=(s:number,t:number,y:number):V3=>{const p=F.at(s,t);return [p[0],base+y,p[1]];};
 const D=(ds:number,dt:number,dy=0):V3=>[F.u[0]*ds+F.n[0]*dt,dy,F.u[1]*ds+F.n[1]*dt];
 const face=(b:Batch,pts:V3[],facing:V3,color?:Rgb,uv?:[number,number][]):void=>b.poly(pts,uv,{facing,...(color?{color}:{})});
 // Wave 8: the room is drawn with the frieze map (bookingHallFriezeTexture); only the frieze's faces keep their UVs (`mapped`), every
 // other vertex samples the map's plain white half (BOOKING_HALL_FRIEZE_WHITE_UV), so its colour is its paint as before.
 const mapped=new Set<number>(),onMap=(add:()=>void):void=>{const v0=interior.count;add();for(let v=v0;v<interior.count;v++)mapped.add(v);};
 // Wave 23: the map is twice as tall; the figures' modelling keeps its 1024 x 512 px at the top (v 0.75-1), the streamers' carrier
 // (WAVERLEY_W23_FRIEZE) under it, the plain white below.
 const friezeUV=(f:number,o:number):[number,number]=>[f,.75+.25*(o-.3)/.85];
 const box=(s:number,t:number,y:number,ds:number,dy:number,dt:number,color:Rgb,skip?:string[]):void=>interior.box(P(s,t,y),[ds,dy,dt],{rotY:F.rotY,color,...(skip?{skip}:{})});
 const up:V3=[0,1,0],down:V3=[0,-1,0],Y=H.height;
 // A lamp hung at yp: an opal globe under it, eight sides round in four bands (hall5 capture: ten in three drew a hexagonal outline), its normals smooth (radial from its centre) so it shades
 // round, and a small iron cap where the rod meets it. Pass 3 (w7 hall p2 cmp score: six-sided flat-shaded globes read as faceted
 // polyhedra by day and flat octagons at night).
 // Wave 9 (station baseline 06b3b692, S5 item 3: "the globes are faceted/octagonal ... smooth, with caps and drop rods"): twelve sides round
 // in six bands (a 0.5 px chord error on the nearest, 30 px globe), and a bell-shaped iron cap of eight sides, a collar over the globe's
 // crown flaring from the rod. ASSUMED sizes.
 const pendant=(cs:number,ct:number,yp:number):void=>{
  const M=12,B=6,g=H.globeRadius,yc=yp-.05-g,at=(r:number,k:number,y:number):V3=>P(cs+r*Math.cos(k/M*Math.PI*2),ct+r*Math.sin(k/M*Math.PI*2),y);
  const pt=(k:number,f:number):V3=>at(g*Math.sin(f*Math.PI),k,yc+g*Math.cos(f*Math.PI));
  const nr=(k:number,f:number):V3=>{const d=D(Math.cos(k/M*Math.PI*2)*Math.sin(f*Math.PI),Math.sin(k/M*Math.PI*2)*Math.sin(f*Math.PI),Math.cos(f*Math.PI));return d;};
  const ball=(pts:[number,number][]):void=>interior.poly(pts.map(([k,f])=>pt(k,f)),undefined,{normals:pts.map(([k,f])=>nr(k,f)),color:C.pendant});
  for(let k=0;k<M;k++){
   ball([[k,0],[k+1,1/B],[k,1/B]]);
   for(let j=1;j+1<B;j++)ball([[k,j/B],[k+1,j/B],[k+1,(j+1)/B],[k,(j+1)/B]]);
   ball([[k,1-1/B],[k+1,1-1/B],[k,1]]);
  }
  // The cap: a bell of eight sides from the rod (0.03 m) out to a 0.12 m rim over the globe's crown, its lower half flared.
  const ring=[[.03,yc+g+.06],[.06,yc+g+.02],[.12,yc+g*.8]] as const;
  for(let k=0;k<8;k++){const a0=k/8*Math.PI*2,a1=(k+1)/8*Math.PI*2,cp=(r:number,y:number,a:number):V3=>P(cs+r*Math.cos(a),ct+r*Math.sin(a),y);
   for(let j=0;j+1<ring.length;j++){const [r0,y0]=ring[j]!,[r1,y1]=ring[j+1]!,m=(a0+a1)/2,slope=(r1-r0)/Math.max(1e-6,y0-y1);
    face(interior,[cp(r0,y0,a0),cp(r0,y0,a1),cp(r1,y1,a1),cp(r1,y1,a0)],D(Math.cos(m),Math.sin(m),slope),C.iron);}}
  // Wave 10 (station baseline 9ae434f3, S5 item 3: "the globes need a cap or gallery on the drop rod"; from the floor the bell hides behind
  // the globe's crown): a brass gallery, a short tapered cup from just over the crown under the rod down to its mouth at 0.55 of the
  // globe's radius above its centre, just outside the glass there (0.167 m) and inside the globe's 0.2 m, so it sits on the globe's top
  // and shows as a cap, not a ring round it. ASSUMED sizes (WAVERLEY_HALL.gallery).
  {const [rt,rb,lip]=H.gallery,yt=yc+g+.02,yb=yc+g*.55,G=10;
   for(let k=0;k<G;k++){const a0=k/G*Math.PI*2,a1=(k+1)/G*Math.PI*2,m=(a0+a1)/2,cp=(r:number,y:number,a:number):V3=>P(cs+r*Math.cos(a),ct+r*Math.sin(a),y),sl=(rb-rt)/(yt-yb);
    face(interior,[cp(rt,yt,a0),cp(rt,yt,a1),cp(rb,yb,a1),cp(rb,yb,a0)],D(Math.cos(m),Math.sin(m),sl),C.brass);
    face(interior,[cp(rt,yt-.005,a0),cp(rt,yt-.005,a1),cp(rb,yb-.005,a1),cp(rb,yb-.005,a0)],D(-Math.cos(m)*sl,-Math.sin(m)*sl,-1),C.brass);
    face(interior,[cp(rb,yb,a0),cp(rb,yb,a1),cp(rb,yb-lip,a1),cp(rb,yb-lip,a0)],D(Math.cos(m),Math.sin(m)),C.brass);
    face(interior,[cp(rb-.004,yb,a0),cp(rb-.004,yb,a1),cp(rb-.004,yb-lip,a1),cp(rb-.004,yb-lip,a0)],D(-Math.cos(m),-Math.sin(m)),C.brass);}}
 };
 // The floor (a pale stone, R-wv1-c is too dark to say more).
 face(interior,[P(0,0,.02),P(lu,0,.02),P(lu,lv,.02),P(0,lv,.02)],up,C.floor);
 // Walls: each from its start corner along d, facing in. Giant Order pilasters on the ceiling's grid lines carry the entablature.
 const walls:{o:Pt;d:Pt;len:number;grid:number[];inward:Pt}[]=[
  {o:[0,0],d:[1,0],len:lu,grid:gs,inward:[0,1]},{o:[lu,0],d:[0,1],len:lv,grid:gt,inward:[-1,0]},
  {o:[lu,lv],d:[-1,0],len:lu,grid:gs,inward:[0,-1]},{o:[0,lv],d:[0,-1],len:lv,grid:gt,inward:[1,0]},
 ];
 // Wave 27: the walls' own paints (WAVERLEY_W27_WALLS).
 const K=Object.fromEntries((['wall','wallPanel','panel','pilaster','dado'] as const).map(k=>[k,rgb(WAVERLEY_W27_WALLS[k])])) as Record<'wall'|'wallPanel'|'panel'|'pilaster'|'dado',Rgb>;
 for(const w of walls){
  const W=(a:number,off:number,y:number):V3=>P(w.o[0]+w.d[0]*a+w.inward[0]*off,w.o[1]+w.d[1]*a+w.inward[1]*off,y),inn=D(w.inward[0],w.inward[1]);
  const wbox=(a:number,off:number,y:number,along:number,dy:number,depth:number,color:Rgb):void=>{const s=w.o[0]+w.d[0]*a+w.inward[0]*off,t=w.o[1]+w.d[1]*a+w.inward[1]*off;w.d[0]?box(s,t,y,along,dy,depth,color):box(s,t,y,depth,dy,along,color);};
  const rect=(a0:number,a1:number,y0:number,y1:number,off:number,color:Rgb):void=>face(interior,[W(a0,off,y0),W(a1,off,y0),W(a1,off,y1),W(a0,off,y1)],inn,color);
  rect(0,w.len,0,Y,0,K.wall);
  wbox(w.len/2,.04,H.dado/2,w.len,H.dado,.08,K.dado);
  wbox(w.len/2,.25,Y-H.entablature/2,w.len,H.entablature,.5,C.entablature);
  wbox(w.len/2,.26,Y-H.entablature+.45,w.len,.3,.52,C.frieze);
  const G=w.d[0]+w.d[1]<0?[...w.grid].map(g=>w.len-g).reverse():w.grid;
  for(const g of G){
   const a=Math.min(w.len-H.pilasterWidth/2,Math.max(H.pilasterWidth/2,g)),top=Y-H.entablature;
   wbox(a,H.pilasterDepth/2,top/2,H.pilasterWidth,top,H.pilasterDepth,K.pilaster);
   wbox(a,.2,.25,H.pilasterWidth+.2,.5,.4,K.dado);
   wbox(a,.21,top-.2,H.pilasterWidth+.2,.4,.42,C.capital);
   // Giant Order (HES LB30270): the shaft fluted, four darker flutes on its face, and a gilt necking under the capital (ASSUMED detail).
   for(let f=0;f<H.flutes;f++){const c=a+(f-(H.flutes-1)/2)*H.pilasterWidth/(H.flutes+1);rect(c-H.fluteWidth/2,c+H.fluteWidth/2,.62,top-.55,H.pilasterDepth+.005,C.flute);}
   rect(a-H.pilasterWidth/2,a+H.pilasterWidth/2,top-.5,top-.42,H.pilasterDepth+.005,C.gilt);
  }
  for(let k=0;k<3;k++){
   const m=(G[k]+G[k+1])/2,bw=G[k+1]-G[k],count=bw>8.5?3:2,[ww,wh,wy]=H.window;
   for(let i=0;i<count;i++){
    const c=m+(i-(count-1)/2)*bw/count;
    // Wave 41 (WAVERLEY_W41_HALL): the frame's outer `beadWidth` a lit bead in its plane (0.02 m), the dark frame inside it 5 mm
    // proud (beadOff), so frame, bead and architrave step out as a moulding.
    {const fw=.12-WAVERLEY_W41_HALL.beadWidth;rect(c-ww/2-fw,c+ww/2+fw,wy-fw,wy+wh+fw,WAVERLEY_W41_HALL.beadOff,C.winFrame);rect(c-ww/2-.12,c+ww/2+.12,wy-.12,wy+wh+.12,.02,rgb(WAVERLEY_W41_HALL.bead));}
    // Wave 38 (WAVERLEY_W38_HALL): a lit architrave round the frame, and a projecting head over it, its soffit in shade.
    {const ar=WAVERLEY_W38_HALL.architrave,[hh,hd,ho]=WAVERLEY_W38_HALL.hood,x0=c-ww/2-.12-ar-ho,x1=c+ww/2+.12+ar+ho,yh=wy+wh+.12+ar;
     rect(c-ww/2-.12-ar,c+ww/2+.12+ar,wy-.12-ar,yh,.015,K.panel);
     face(interior,[W(x0,0,yh),W(x0,hd,yh),W(x1,hd,yh),W(x1,0,yh)],down,K.dado);rect(x0,x1,yh,yh+hh,hd,K.panel);}
    face(glass,[W(c-ww/2,.04,wy),W(c+ww/2,.04,wy),W(c+ww/2,.04,wy+wh),W(c-ww/2,.04,wy+wh)],inn,undefined,[[BOOKING_HALL_WINDOW_UV[0],0],[BOOKING_HALL_WINDOW_UV[1],0],[BOOKING_HALL_WINDOW_UV[1],1],[BOOKING_HALL_WINDOW_UV[0],1]]);
   }
   // The ground floor's openings to the shops and the ticket area (HES: "altered"): one to a bay, a fascia over each.
   const ow=k===1?4:3;rect(m-ow/2,m+ow/2,0,H.opening,.1,C.opening);rect(m-ow/2-.2,m+ow/2+.2,H.opening,H.opening+.4,.12,C.frieze);
   // Wave 7 (station baseline 8965d8d0: the walls dark and plain, where R-wv1-c shows them panelled): a raised panel in every space
   // between the pilasters, the window frames and the openings, a light moulding round a mid-tone field (ASSUMED sizes and shades).
   const e0=Math.max(G[k],H.pilasterWidth/2)+H.pilasterWidth/2+.12,e1=Math.min(G[k+1],w.len-H.pilasterWidth/2)-H.pilasterWidth/2-.12;
   // Wave 8 (S5 item 4: "flat wall panels ... no moulded frames"): a dark sunk groove inside the moulding, then the field (panelGroove).
   // Wave 38 (WAVERLEY_W38_HALL): the moulding four mitred strips, its foot in the pilaster's darker paint, so it reads raised by tone.
   // Wave 39: the moulding no wider than a quarter of a narrow panel (two 0.44 m panels a long wall), so its field stays open.
   const side=rgb(WAVERLEY_W39_WALLS.side),panel=(x0:number,x1:number,y0:number,y1:number):void=>{if(x1-x0<.4)return;const m=Math.min(H.panelMould,(x1-x0)/4),q=m+Math.max(H.panelGroove,WAVERLEY_W41_HALL.bevel);
    const strip=(pts:[number,number][],color:Rgb):void=>face(interior,pts.map(([a,y])=>W(a,.03,y)),inn,color);
    strip([[x0,y1],[x1,y1],[x1-m,y1-m],[x0+m,y1-m]],K.panel);strip([[x0,y0],[x1,y0],[x1-m,y0+m],[x0+m,y0+m]],K.pilaster);
    // Wave 39 (WAVERLEY_W39_WALLS.side): the sides a step under the lit top, so the top corners' mitres read too.
    strip([[x0,y0],[x0+m,y0+m],[x0+m,y1-m],[x0,y1]],side);strip([[x1,y0],[x1,y1],[x1-m,y1-m],[x1-m,y0+m]],side);
    // Wave 41 (WAVERLEY_W41_HALL): the groove a bevel round a raised field, lit at its head and in shade at its foot, and the field
    // itself graded the same way: each quad's top corners in a lighter paint (w41TopTint), its foot corners keep the paints above.
    {const v=interior.count;rect(x0+m,x1-m,y0+m,y1-m,.04,C.flute);w41TopTint(interior,v,rgb(WAVERLEY_W41_HALL.bevelTop));}
    {const v=interior.count;rect(x0+q,x1-q,y0+q,y1-q,.045,K.wallPanel);w41TopTint(interior,v,rgb(WAVERLEY_W41_HALL.fieldTop));}};
   const fr=Array.from({length:count},(_,i)=>m+(i-(count-1)/2)*bw/count),wf=ww/2+.12+.12,[pl0,pl1]=H.panelLow;
   for(let i=0;i<=count;i++)panel(i===0?e0:fr[i-1]!+wf,i===count?e1:fr[i]!-wf,wy,wy+wh);
   panel(e0,m-ow/2-.32,pl0,pl1);panel(m+ow/2+.32,e1,pl0,pl1);
  }
 }
 // The nine-compartment ceiling: main beams on the grid, the outer eight bays each a coffered band round a recessed laylight.
 for(const [i,g]of gs.entries()){const s=i===0?H.beamWidth/2:i===3?lu-H.beamWidth/2:g;box(s,lv/2,Y-H.beamDepth/2,H.beamWidth,H.beamDepth,lv,C.beam,['+y']);}
 // Coffered beam soffits: a bead along each edge and cross-ribs every 0.8 m (R-wv1-c: the beams are panelled, not plain).
 for(const [i,g]of gs.entries()){const s=i===0?H.beamWidth/2:i===3?lu-H.beamWidth/2:g,yb=Y-H.beamDepth-.04;for(const e of [-.29,.29])box(s+e,lv/2,yb,.06,.08,lv,C.coffer,['+y']);for(let k=1,n=Math.round(lv/.8);k<n;k++)box(s,k*lv/n,yb,.58,.08,.07,C.coffer,['+y']);}
 for(const [j,g]of gt.entries()){const t=j===0?H.beamWidth/2:j===3?lv-H.beamWidth/2:g,yb=Y-H.beamDepth-.03;for(const e of [-.29,.29])box(lu/2,t+e,yb,lu,.06,.06,C.coffer,['+y']);for(let k=1,n=Math.round(lu/.8);k<n;k++)box(k*lu/n,t,yb,.07,.06,.58,C.coffer,['+y']);}
 for(const [j,g]of gt.entries()){const t=j===0?H.beamWidth/2:j===3?lv-H.beamWidth/2:g;box(lu/2,t,Y-H.beamDepth/2+.01,lu,H.beamDepth-.02,H.beamWidth,C.beam,['+y']);}
 for(let i=0;i<3;i++)for(let j=0;j<3;j++){
  if(i===1&&j===1)continue;
  // Wave 8 (station baseline 8b85c035, S5 item 3: "the lower laylight row (x 200-1080, y 555-600) is half hidden by the beam"): the far
  // row (j 2, beyond the dome from the hall camera, seen at 20-24 degrees under the beam) has a narrower coffer band on the far wall's
  // side (farBand), and every laylight's recess is shallower (laylightRecess), so more of the far glass shows under the near beam's soffit.
  const far=j===2,s0=gs[i],s1=gs[i+1],t0=gt[j],t1=gt[j+1],m=H.cofferBand+H.beamWidth/2,a0=s0+m,a1=s1-m,b0=t0+m,b1=t1-(far?H.farBand+H.beamWidth/2:m),R=H.laylightRecess;
  for(const q of [[s0,t0,s1,b0],[s0,b1,s1,t1],[s0,b0,a0,b1],[a1,b0,s1,b1]])face(interior,[P(q[0],q[1],Y),P(q[2],q[1],Y),P(q[2],q[3],Y),P(q[0],q[3],Y)],down,C.ceiling);
  // The recess walls, facing into the laylight, and the laylight itself (uv: the atlas's second cell).
  for(const [p,q,f]of [[[a0,b0],[a1,b0],[0,1]],[[a1,b0],[a1,b1],[-1,0]],[[a1,b1],[a0,b1],[0,-1]],[[a0,b1],[a0,b0],[1,0]]] as [Pt,Pt,Pt][])
   face(interior,[P(p[0],p[1],Y),P(q[0],q[1],Y),P(q[0],q[1],Y+R),P(p[0],p[1],Y+R)],D(f[0],f[1]),C.coffer);
  face(glass,[P(a0,b0,Y+R),P(a1,b0,Y+R),P(a1,b1,Y+R),P(a0,b1,Y+R)],down,undefined,[[.25,0],[.5,0],[.5,1],[.25,1]]);
  // Coffers: a moulded rim round the laylight and ribs across the band.
  const rib=H.ribWidth,dep=H.ribDepth,yr=Y-dep/2;
  box((a0+a1)/2,b0-rib/2,yr,a1-a0+2*rib,dep,rib,C.coffer,['+y']);box((a0+a1)/2,b1+rib/2,yr,a1-a0+2*rib,dep,rib,C.coffer,['+y']);
  box(a0-rib/2,(b0+b1)/2,yr,rib,dep,b1-b0,C.coffer,['+y']);box(a1+rib/2,(b0+b1)/2,yr,rib,dep,b1-b0,C.coffer,['+y']);
  const sm=(s0+a0)/2+H.beamWidth/4,sM=(a1+s1)/2-H.beamWidth/4,tm=(t0+b0)/2+H.beamWidth/4,tM=(b1+t1)/2-H.beamWidth/4;
  for(let k=1,n=Math.round((a1-a0)/H.cofferEvery);k<n;k++){const s=a0+k*(a1-a0)/n;box(s,tm,yr,rib,dep,m-H.beamWidth/2,C.coffer,['+y']);box(s,tM,yr,rib,dep,t1-b1-H.beamWidth/2,C.coffer,['+y']);}
  for(let k=1,n=Math.round((b1-b0)/H.cofferEvery);k<n;k++){const t=b0+k*(b1-b0)/n;box(sm,t,yr,m-H.beamWidth/2,dep,rib,C.coffer,['+y']);box(sM,t,yr,m-H.beamWidth/2,dep,rib,C.coffer,['+y']);}
  // Wrought-iron infill: bars on a grid just under the laylight's glass.
  for(let k=0;k<=H.laylightBars;k++){
   const s=a0+k*(a1-a0)/H.laylightBars,t=b0+k*(b1-b0)/H.laylightBars,w=H.barWidth/2,yb=Y+R-.04;
   face(interior,[P(s-w,b0,yb),P(s+w,b0,yb),P(s+w,b1,yb),P(s-w,b1,yb)],down,C.iron);
   face(interior,[P(a0,t-w,yb),P(a1,t-w,yb),P(a1,t+w,yb),P(a0,t+w,yb)],down,C.iron);
  }
 }
 // The lamps (bookingHallLamps): a rod from the ceiling beside the beam and an opal globe level with `lampDrop` under its soffit.
 {const soffit=Y-H.beamDepth-.04;
  for(const [x,z]of bookingHallLamps()){const dx=x-F.origin[0],dz=z-F.origin[1],ls=dx*F.u[0]+dz*F.u[1],lt=dx*F.n[0]+dz*F.n[1];
   // The rod: an iron strip 0.04 m wide, faced both ways across the hall (a box's four sides cost twice as much for the same line).
   for(const sd of [-1,1])face(interior,[P(ls-.02,lt,soffit-H.lampDrop),P(ls+.02,lt,soffit-H.lampDrop),P(ls+.02,lt,Y),P(ls-.02,lt,Y)],D(0,sd),C.iron);pendant(ls,lt,soffit-H.lampDrop+.05);}}
 // The central bay: the ceiling closes in from the bay's square to the drum's circle; the drum, the dome and its cupola above.
 const cs=(gs[1]+gs[2])/2,ct=(gt[1]+gt[2])/2,N=H.segments,half=H.centralBay/2,Rd=H.drumRadius;
 const Q=(r:number,th:number,y:number):V3=>P(cs+r*Math.cos(th),ct+r*Math.sin(th),y),ang=(k:number)=>k/N*Math.PI*2;
 const toAxis=(th:number,dy=0):V3=>D(-Math.cos(th),-Math.sin(th),dy);
 // The drum's frieze runs from f0 to f1; fy places the panels' ornament, drawn for wave 5's 0.85 m frieze from Y+0.3, on the taller one.
 const f0=Y+H.drumCornice,f1=Y+H.drumHeight-H.drumCornice,fy=(o:number):number=>f0+(o-.3)*(f1-f0)/.85;
 // A moulded square frame round the dome bay, stepped off the beams' faces.
 {const e0=half-H.beamWidth/2;for(const [w,dep,off]of [[.08,.45,e0-.04],[.06,.25,e0-.11]] as const){box(cs,ct-off,Y-dep/2,2*off+w,dep,w,C.frame,['+y']);box(cs,ct+off,Y-dep/2,2*off+w,dep,w,C.frame,['+y']);box(cs-off,ct,Y-dep/2,w,dep,2*off-w,C.frame,['+y']);box(cs+off,ct,Y-dep/2,w,dep,2*off-w,C.frame,['+y']);}}
 // Wave 10 (station baseline 9ae434f3, S5 item 4: "the dome sits in a plain square dark field; wv1-c shows an ornamented dark ceiling
 // round it"): ornament painted on the dark ceiling between the coffered ring and the square frame, 1.2 cm under it: a fillet round the
 // ring, a chain of lozenges outside it, a square fillet inside the frame, and in each corner a patera of eight petals in a ring. Mirror-
 // symmetric about both axes and the diagonals (nothing with a rotational hand). ASSUMED sizes (WAVERLEY_HALL.spandrel), R-wv1-c.
  // Wave 11 (station baseline 50760dd3, S5 item 4: "the ceiling paterae and lozenge ring are flat decals, and slightly loud at night"):
 // each piece in relief, laid over a pale copy shifted spandrelRelief towards the dome (its lit edge) and a dark copy shifted away from
 // it (its shadow), and its own paint (stencil) 38% nearer the ceiling's, so the ornament reads as raised plaster and quieter by night.
 // The shift is radial from the dome's axis, so every piece keeps its mirror symmetry.
 {const O=H.spandrel,ys=Y-.012,at=(r:number,th:number):V3=>Q(r,th,ys),pl=(x:number,z:number):V3=>P(cs+x,ct+z,ys),c0=P(cs,ct,ys);
  // Wave 43 pass 3 (`d0`): the dropped coffer ribs lay their lit and shadow copies straight over the rib (w43 hall p2 score: shifted,
  // they showed past it as a beaded lit line at the rib heads and a dark hairline inside the walls' grade); the walls carry the relief.
  const orn=(pts:V3[],d0:number=H.spandrelRelief):void=>{const m=pts.reduce((q,p)=>[q[0]+p[0]/pts.length,q[2]+p[2]/pts.length,0] as V3,[0,0,0] as V3),dx=m[0]-c0[0],dz=m[1]-c0[2],l=Math.hypot(dx,dz)||1,d=d0;
   for(const [k,dy,color]of [[1,.007,C.stencilShade],[-1,.004,C.stencilLight]] as const)face(interior,pts.map(p=>[p[0]+k*d*dx/l,p[1]+dy,p[2]+k*d*dz/l] as V3),down,color);
   face(interior,pts,down,C.stencil);};
  for(let k=0,NR=H.ringSegments;k<NR;k++){const a=k/NR*Math.PI*2,b=(k+1)/NR*Math.PI*2;orn([at(O.fillet[0],a),at(O.fillet[0],b),at(O.fillet[1],b),at(O.fillet[1],a)]);}
  // Wave 39 (WAVERLEY_W39_HALL): the lozenge chain left out; the field coffered by a square grid of ribs instead, each in relief as the rest.
  if(!WAVERLEY_W39_HALL.coffers)for(let k=0,n=O.lozenges;k<n;k++){const th=(k+.5)/n*Math.PI*2,w=O.lozenge[1]/2/O.chain,[r0,r1]=[O.chain-O.lozenge[0]/2,O.chain+O.lozenge[0]/2];orn([at(r0,th),at(O.chain,th+w),at(r1,th),at(O.chain,th-w)]);}
  else{// Wave 43 (WAVERLEY_W43_HALL): each rib dropped under the field, and its axis-side wall (each coffer's far wall) in deep shadow.
   // (Pass 2: each rib rises back to the field at the square fillet, w43RibDrop.)
   const wall=rgb(WAVERLEY_W43_HALL.wall),pd=(x:number,z:number,y:number):V3=>P(cs+x,ct+z,y);
   for(const {pts}of w39CofferRibs())orn(pts.map(([s,t])=>pd(s,t,ys-w43RibDrop([s,t]))),WAVERLEY_W43_HALL.ribRelief);
   for(const {ends:[e0,e1],facing}of w43RibWalls()){const v=interior.count;face(interior,[pd(e0[0],e0[1],ys-w43RibDrop(e0)),pd(e1[0],e1[1],ys-w43RibDrop(e1)),pd(e1[0],e1[1],Y),pd(e0[0],e0[1],Y)],D(facing[0],facing[1]),wall);w41TopTint(interior,v,rgb(WAVERLEY_W43_HALL.wallTop));}}// pass 3: graded, lit foot to dark head
  const [q0,q1]=O.square;
  for(const [sx,sz]of [[1,1],[-1,1],[1,-1],[-1,-1]]){
   orn([pl(sx*q0,sz*q0),pl(sx*q1,sz*q1),pl(0,sz*q1),pl(0,sz*q0)]);orn([pl(sx*q0,sz*q0),pl(sx*q1,sz*q1),pl(sx*q1,0),pl(sx*q0,0)]);
   // Wave 38 (WAVERLEY_W38_HALL.paterae): the corner paterae left out.
   if(!WAVERLEY_W38_HALL.paterae)continue;
   const cx=sx*O.patera[0],cz=sz*O.patera[0],R=O.patera[1],ring=(r0:number,r1:number):void=>{for(let j=0;j<16;j++){const a=j/16*Math.PI*2,b=(j+1)/16*Math.PI*2;orn([pl(cx+r0*Math.cos(a),cz+r0*Math.sin(a)),pl(cx+r0*Math.cos(b),cz+r0*Math.sin(b)),pl(cx+r1*Math.cos(b),cz+r1*Math.sin(b)),pl(cx+r1*Math.cos(a),cz+r1*Math.sin(a))]);}};
   ring(R,R+.05);
   for(let j=0;j<8;j++){const a=j/8*Math.PI*2,u:Pt=[Math.cos(a),Math.sin(a)],v:Pt=[-u[1],u[0]],p=(d:number,e:number):V3=>pl(cx+u[0]*d+v[0]*e,cz+u[1]*d+v[1]*e);orn([p(.14,0),p(.5*R,.13*R),p(.92*R,0),p(.5*R,-.13*R)]);}
   orn(Array.from({length:8},(_,j)=>{const a=j/8*Math.PI*2;return pl(cx+.11*Math.cos(a),cz+.11*Math.sin(a));}));
  }}
 const w39Field=rgb(WAVERLEY_W39_HALL.field);
 for(let k=0,NR=H.ringSegments;k<NR;k++){
  const a=k/NR*Math.PI*2,b=(k+1)/NR*Math.PI*2,sq=(th:number)=>half/Math.max(Math.abs(Math.cos(th)),Math.abs(Math.sin(th)));
  // The coffered ring: the ceiling steps up round the drum, its riser facing in, its ribs below.
  const rc=Rd+H.cofferRing,yc=Y+H.cofferStep;
  // Wave 39 pass 2 (WAVERLEY_W39_HALL.field): the coffered field lifted toward its ribs' paint (pass 3: a third of the way), so they read as a faint grid.
  // Pass 3 (w39 hall p2 cmp score: "a stepped, dotted line where the lifted field meets the inner edge of the main compartment beam",
  // x 290-352 y 312-462): the lifted paint stops under the square fillet (its outer edge), the margin out to the frame in the ceiling's
  // paint as before, so the frame's edge meets the same dark it did on BASE. +128 triangles.
  if(WAVERLEY_W39_HALL.coffers){const e=WAVERLEY_HALL.spandrel.square[1],sqe=(th:number)=>e*sq(th)/half;
   face(interior,[Q(sqe(a),a,Y),Q(sqe(b),b,Y),Q(rc,b,Y),Q(rc,a,Y)],down,w39Field);
   face(interior,[Q(sq(a),a,Y),Q(sq(b),b,Y),Q(sqe(b),b,Y),Q(sqe(a),a,Y)],down,C.ceiling);}
  else face(interior,[Q(sq(a),a,Y),Q(sq(b),b,Y),Q(rc,b,Y),Q(rc,a,Y)],down,C.ceiling);
  // The riser at half the ring's segments (a 2 cm chord error on a 0.25 m face; pass 3b: the station's 340,000 share, by 28).
  // Wave 36 pass 2 (w36 hall p1 cmp score: "one-pixel bright slivers on the ring's inner edge", x 975-1000 and 284-305, y 200-350): the
  // riser drawn on every one of the ring's 64 chords (was one quad to two, 2 cm inside the ceiling's edge at its middle, a crack the
  // well's pale wall showed through), in the frame's lit oak as before (pass 1's ceiling-dark riser blacked out the lit band round the
  // drum's base, x 450-800 y 480-504, held). +64 triangles. ASSUMED.
  face(interior,[Q(rc,a,Y),Q(rc,b,Y),Q(rc,b,yc),Q(rc,a,yc)],toAxis((a+b)/2),C.frame);
  face(interior,[Q(rc,a,yc),Q(rc,b,yc),Q(Rd,b,yc),Q(Rd,a,yc)],down,C.coffer);
  // The flat moulded surround: two pale moulding rings on the coffer, just under it.
  for(const r0 of [Rd+.08,rc-.16])face(interior,[Q(r0+.08,a,yc-.01),Q(r0+.08,b,yc-.01),Q(r0,b,yc-.01),Q(r0,a,yc-.01)],down,C.frame);
  // The drum: a projecting lower cornice, the frieze, a projecting upper cornice that the dome springs from.
  const band=(r:number,y0:number,y1:number,color:Rgb):void=>face(interior,[Q(r,a,y0),Q(r,b,y0),Q(r,b,y1),Q(r,a,y1)],toAxis((a+b)/2),color);
  const ring=(r0:number,r1:number,y:number,color:Rgb,f:V3):void=>face(interior,[Q(r0,a,y),Q(r0,b,y),Q(r1,b,y),Q(r1,a,y)],f,color);
  // Wave 20 (S5 1-2: the lower band "a flat dotted strip"): the rosette band in mid oak (was the entablature's near-black), so its
  // carved rosettes read as relief in the wood, as c2's; its soffit stays dark.
 // Wave 36 (own h2 capture: with the skin closing the near rim, the soffit's near-black ring still read as a dark hoop, 8 px, round the
 // glass's top edge): the lower cornice's soffit in the coffer's oak (was the entablature's near-black), one tone with the skin. ASSUMED.
 band(Rd-.12,Y,f0,C.panel);ring(Rd-.12,Rd,Y,C.coffer,down);
  band(Rd-.2,f1,Y+H.drumHeight,C.beam);ring(Rd-.2,Rd,f1,C.beam,down);
 }
 // Wave 36 (station baselines a0968d69, both scorers: "a black hoop with stub blocks crosses the dome's top edge, lace above it",
 // x 390-900, y 65-190; R-wv1-c has nothing like it): from the hall camera the near side of the drum is seen from outside, and the drum
 // had no outer face between its foot (the lower cornice's soffit, at the ceiling) and the coffered ring's step 0.25 m above it, so the
 // dome's glass and the corbels showed through over the soffit's dark ring. Its outer skin closes that gap, facing out, in the coffer's
 // oak, so the near rim reads as the opening's edge. 32 quads (a 2 cm chord inside the 64-segment ring, behind the soffit), carried
 // 6 cm over the step (pass 1b, own h3 capture: level with it, a 1-2 px crescent of glass showed between its chords and the ring's edge). ASSUMED.
 for(let k=0,n=32;k<n;k++){const a=k/n*Math.PI*2,b=(k+1)/n*Math.PI*2,m=(a+b)/2;face(interior,[Q(Rd,a,Y),Q(Rd,b,Y),Q(Rd,b,Y+H.cofferStep+.06),Q(Rd,a,Y+H.cofferStep+.06)],D(Math.cos(m),Math.sin(m)),C.coffer);}
 // The frieze's ground, panel by panel (wave 19: 12 panels do not divide the ring's 64 segments), `n` quads to a panel, each mapped
 // across its share of the panel's map.
 for(let k=0,n=Math.ceil(H.ringSegments/H.drumPanels),NP=H.drumPanels*n;k<NP;k++){const a=k/NP*Math.PI*2,b=(k+1)/NP*Math.PI*2,q=k%n;
  onMap(()=>face(interior,[Q(Rd,a,f0),Q(Rd,b,f0),Q(Rd,b,f1),Q(Rd,a,f1)],toAxis((a+b)/2),C.drumFrieze,[friezeUV(q/n,.3),friezeUV((q+1)/n,.3),friezeUV((q+1)/n,1.15),friezeUV(q/n,1.15)]));
  // Wave 23: the streamers' carrier, a second skin just in front of the ground and behind every figure part, painted with the ground,
  // the cast shadows and the long streamers (bookingHallStreamers) on its own rows of the map.
  // (Pass 2, w23 hall p1 cmp score: carried up to the cornice, the carrier stood in front of the dark fascia behind the dentils (Rd -
  // 0.006 m, f1 - 0.1 to f1) and the blue showed between them. It stops inside the bed moulding under the fascia, `top` under f1.)
  const K=WAVERLEY_W23_FRIEZE,kv=(o:number):number=>w23CarrierV(o),ri=Rd-K.inset,ft=f1-K.top,ot=.3+(ft-f0)*.85/(f1-f0);
  onMap(()=>face(interior,[Q(ri,a,f0),Q(ri,b,f0),Q(ri,b,ft),Q(ri,a,ft)],toAxis((a+b)/2),rgb(K.carrier),[[q/n,kv(.3)],[(q+1)/n,kv(.3)],[(q+1)/n,kv(ot)],[q/n,kv(ot)]]));}
 // 16 panels (R-wv1-c2): panelled wooden pilasters between pale blue-green panels, each with a gilt garland swag hung from ribbons
 // between two putti; a dentil course under the upper cornice and a band of gilt rosettes on the lower one.
 const PN=H.drumPanels,rotAt=(th:number):number=>{const t=D(-Math.sin(th),Math.cos(th));return Math.atan2(-t[2],t[0]);};
 for(let k=0;k<PN;k++){
  const a=k/PN*Math.PI*2,b=(k+1)/PN*Math.PI*2,r=Rd-.03,lerp=(f:number)=>a+(b-a)*f;
  interior.box(Q(Rd-.07,a,(fy(.3)+fy(1.03))/2),[H.drumPilaster,fy(1.03)-fy(.3),.14],{rotY:rotAt(a),color:C.pilaster});
  // Wave 29 (WAVERLEY_W29_PILASTER): one oak face the pilaster's full height (was a face to each panel, the dark box between them).
  {const P9=WAVERLEY_W29_PILASTER;face(interior,[Q(Rd-.15,a-.024,fy(.3)),Q(Rd-.15,a+.024,fy(.3)),Q(Rd-.15,a+.024,fy(1.03)),Q(Rd-.15,a-.024,fy(1.03))],toAxis(a),rgb(P9.face));
  for(const [y0,y1]of [[fy(.38),fy(.66)],[fy(.72),fy(.98)]]){
   // Wave 8 (S5 item 4, c2: the drum's pilasters panelled): a sunk field inside each panel's moulding, 3 cm in.
   face(interior,[Q(Rd-.158,a-.016,y0+.03),Q(Rd-.158,a+.016,y0+.03),Q(Rd-.158,a+.016,y1-.03),Q(Rd-.158,a-.016,y1-.03)],toAxis(a),C.wallPanel);
   // Wave 29: its raised field, the sunk field a dark groove round it.
   const [fi,yi]=P9.raised;face(interior,[Q(Rd-.162,a-fi,y0+yi),Q(Rd-.162,a+fi,y0+yi),Q(Rd-.162,a+fi,y1-yi),Q(Rd-.162,a-fi,y1-yi)],toAxis(a),rgb(P9.field));}}
  // Wave 6 pass 2 (w6 hall p1 score: flat bottle-shaped putti read as vases, the crescent swag as a plain band): each putto a child's
  // silhouette, its head about a quarter of its height, legs apart and both arms raised to the garland; the garland a string of beads
  // (lozenges, fullest at the middle) slung between the inner hands, a ribbon tail falling either side of each end (R-wv1-c2). Every
  // shape is mirror-symmetric about its putto or the panel's middle. ASSUMED sizes; `f` across the panel, `o` up wave 5's frieze.
  // Wave 7 (station baseline 8965d8d0 and w6 hall p2 score: flat gilt cut-outs, where R-wv1-c2's putti are modelled in relief and stand
  // on a base line): every figure part is laid over a darker gilt copy dropped down and to the left (H.relief), so each shape has a shaded
  // lower and left edge, and a paler gilt lights the middle of each body and head; the limbs are slimmer, each putto stands on a plinth
  // line, and a cluster of fruit hangs at the garland's sag (c2). The shade's offset is one light direction for the whole frieze, as a
  // relief lit from above left; every outline is still mirror-symmetric about its putto or the panel's middle.
  const flat=(pts:[number,number][],rr:number,color:Rgb):void=>{const m=pts.reduce((s,[f])=>s+f,0)/pts.length;onMap(()=>face(interior,pts.map(([f,o])=>Q(rr,lerp(f),fy(o))),toAxis(lerp(m)),color,pts.map(([f,o])=>friezeUV(f,o))));};
  const gilt=(pts:[number,number][]):void=>flat(pts,r-.006,C.gilt);
  const relief=(pts:[number,number][]):void=>{flat(pts.map(([f,o])=>[f-H.reliefW30[0],o-H.reliefW30[1]]),r,C.giltShade);gilt(pts);};
  // Wave 8: the parts (bookingHallFriezeParts) carry UVs on the frieze map (bookingHallFriezeTexture), which models each in light and shade.
  // Pass 2 (w21 hall p1 cmp score: the swag to end in the putti's hands across their bellies): the swag and its fruit stand proud of the
  // figures - its shade copy 9 mm and its gilt 16 mm in from the drum, in front of the figures' gilt (6 mm) and lights (12 mm) - so where
  // it crosses a belly it covers it cleanly, not fighting it for depth.
  for(const part of bookingHallFriezeParts()){if(part.layer==='light')flat(part.pts,r-.012,C.giltLight);
   else if(part.kind==='swag'||part.kind==='fruit'){flat(part.pts.map(([f,o])=>[f-H.reliefW30[0],o-H.reliefW30[1]]),r-.009,C.giltShade);flat(part.pts,r-.016,C.gilt);}
   else if(WAVERLEY_W27_PUTTI.copyless.includes(part.kind))gilt(part.pts);// wave 27: the streamers without their hard dark copy
   else relief(part.pts);}
 }
 // Wave 9 (S5 item 4: "dentil cornice and rosette band legible", c2): the dentils in the frame's paler oak against the dark cornice over
 // them (they were the cornice's own dark paint), and each rosette a six-petalled disc 0.13 m across in place of a 0.1 m lozenge. ASSUMED.
 // Wave 10 (station baseline 9ae434f3, S5 item 2: "the dentil cornice and the carved rosette band under the frieze need to be bolder",
 // c2): the dentils 0.1 m wide and 0.22 m deep with a 0.1 m gap (were 0.07 m at 0.16 m), over an oak bed moulding; each rosette 0.18 m
 // across (was 0.13), a twelve-sided gilt flower with a sunk dark heart and a gilt boss, between oak fillets that frame the band. ASSUMED.
 // Wave 11 (station baseline 50760dd3, S5 item 2: "the dentils are a fine comb. c2 shows deep dentil blocks with modillion brackets over
 // each pilaster"): each dentil 0.13 m wide (gap 0.07 m), 0.22 m deep with its sides drawn, on a dark fascia so the gaps read as deep
 // shadow; over each pilaster a modillion: an oak block 0.3 m wide and 0.28 m tall under the cornice, a raised carved panel in the capitals' warm wood on its face, on a narrower
 // console stepping down to a scroll foot (hall p2 cmp score: the p2 sunk dark panel read as a socket, not a bracket)
 // standing proud of the pilaster's head. ASSUMED sizes, from c2.
 for(let k=0,n=Math.round(Math.PI*2*Rd/.2);k<n;k++){const th=k/n*Math.PI*2;interior.box(Q(Rd-.115,th,f1-.05),[.13,.1,.22],{rotY:rotAt(th),color:C.frame,skip:['+y']});}
 for(let k=0,NR=H.ringSegments;k<NR;k++){const a=k/NR*Math.PI*2,b=(k+1)/NR*Math.PI*2;face(interior,[Q(Rd-.006,a,f1-.1),Q(Rd-.006,b,f1-.1),Q(Rd-.006,b,f1),Q(Rd-.006,a,f1)],toAxis((a+b)/2),C.flute);}
 for(let k=0;k<PN;k++){const a=k/PN*Math.PI*2,M=H.modillion,y0=f1-M.block[1],yb=fy(.9);
  interior.box(Q(Rd-.02-M.block[2]/2,a,(y0+f1)/2),[M.block[0],f1-y0,M.block[2]],{rotY:rotAt(a),color:C.frame,skip:['+y']});
  interior.box(Q(Rd-.02-M.console[1]/2,a,(yb+y0)/2),[M.console[0],y0-yb,M.console[1]],{rotY:rotAt(a),color:C.frame,skip:['+y']});
  {const yf=fy(.84);interior.box(Q(Rd-.02-M.console[1]/2+.03,a,(yf+yb)/2),[M.console[0]*.6,yb-yf,M.console[1]-.06],{rotY:rotAt(a),color:C.capital,skip:['+y']});}
  const r=Rd-.03-M.block[2],w=(M.block[0]/2-.035)/r,wc=(M.console[0]/2-.03)/(Rd-.03-M.console[1]);
  face(interior,[Q(r,a-w,y0+.035),Q(r,a+w,y0+.035),Q(r,a+w,f1-.035),Q(r,a-w,f1-.035)],toAxis(a),C.capital);
  face(interior,[Q(Rd-.03-M.console[1],a-wc,yb+.02),Q(Rd-.03-M.console[1],a+wc,yb+.02),Q(Rd-.03-M.console[1],a+wc,y0-.02),Q(Rd-.03-M.console[1],a-wc,y0-.02)],toAxis(a),C.capital);}
 for(let k=0,NR=H.ringSegments;k<NR;k++){const a=k/NR*Math.PI*2,b=(k+1)/NR*Math.PI*2,fil=(r:number,y0:number,y1:number):void=>face(interior,[Q(r,a,y0),Q(r,b,y0),Q(r,b,y1),Q(r,a,y1)],toAxis((a+b)/2),C.frame);
  fil(Rd-.035,f1-.135,f1-.1);fil(Rd-.126,Y+.005,Y+.03);fil(Rd-.126,Y+.222,Y+.247);}
 // Wave 12 (station baseline 90b121cd, S5 item 3: "the rosettes on the frieze base rail are large, bright gold discs. c2 shows small
 // rosettes in relief on the wood"): each rosette 0.12 m across (was 0.18) and carved in the wood, not gilt: a flower in the capitals'
 // warm oak over its own shadow (a dark copy dropped 1.2 cm, as the frieze's relief), a dark sunk heart and a pale oak boss. ASSUMED.
 for(let k=0,n=Math.round(Math.PI*2*Rd/.27);k<n;k++){const th=k/n*Math.PI*2,rr=Rd-.127,disc=(r:number,m:number,d:number,color:Rgb,dy=0):void=>{const w=r/rr;face(interior,Array.from({length:m},(_,j)=>{const a=j/m*Math.PI*2;return Q(rr-d,th+w*Math.sin(a),Y+.126+dy+r*Math.cos(a));}),toAxis(th),color);};
  disc(H.rosette,12,-.003,C.flute,-.012);disc(H.rosette,12,0,C.capital);disc(.028,6,.003,C.flute);disc(.012,6,.006,C.frame);}
 // Wave 20 (station baselines 318381d5 S5 1-2: "a rosette band with bracket corbels below", c2): under each pilaster a corbel on the
 // lower cornice (H.corbel): an oak block standing proud of the rosette band, its face carved with a saltire in a sunk field, its sides
 // in shade; under it, in the band's foot, a bracket narrowing as it drops, its front oak, its sides and foot dark. Faces only where a
 // camera under the dome sees them (the front, both sides, the underside). ASSUMED sizes.
 for(let k=0;k<PN;k++){const a=k/PN*Math.PI*2,{block:[bw,bd],bracket:[hw,fw,kd,bh]}=H.corbel,r0=Rd-.12,r1=r0-bd,yb=Y+.005,y0=yb+bh,y1=f0-.005;
  const T=(r:number,w:number):number=>w/2/r,at=(r:number,w:number,y:number,e:number):V3=>Q(r,a+e*T(r,w),y),side=(e:number):V3=>{const t=D(-Math.sin(a),Math.cos(a));return [t[0]*e,0,t[2]*e];};
  face(interior,[at(r1,bw,y0,-1),at(r1,bw,y0,1),at(r1,bw,y1,1),at(r1,bw,y1,-1)],toAxis(a),C.frame);
  face(interior,[at(r1-.004,bw-.06,y0+.03,-1),at(r1-.004,bw-.06,y0+.03,1),at(r1-.004,bw-.06,y1-.03,1),at(r1-.004,bw-.06,y1-.03,-1)],toAxis(a),C.panel);
  for(const e of [-1,1]){const w=bw-.09,yA=y0+.045,yB=y1-.045,q=.03;
   // A bar of the saltire, from one foot corner of the field to the opposite head corner (a parallelogram, 3 cm wide along the band).
   face(interior,[at(r1-.008,w,yA,-e),at(r1-.008,w-2*q,yA,-e),at(r1-.008,w,yB,e),at(r1-.008,w-2*q,yB,e)],toAxis(a),C.flute);
   face(interior,[at(r0,bw,y0,e),at(r1,bw,y0,e),at(r1,bw,y1,e),at(r0,bw,y1,e)],side(e),C.entablature);}
  face(interior,[at(r0,bw,y0,-1),at(r0,bw,y0,1),at(r1,bw,y0,1),at(r1,bw,y0,-1)],down,C.flute);
  const rb=r0-kd*.45;
  face(interior,[at(r0-kd,hw,y0,-1),at(r0-kd,hw,y0,1),at(rb,fw,yb,1),at(rb,fw,yb,-1)],toAxis(a,.4),C.frame);
  for(const e of [-1,1])face(interior,[at(r0,hw,y0,e),at(r0-kd,hw,y0,e),at(rb,fw,yb,e),at(r0,fw,yb,e)],side(e),C.entablature);
  face(interior,[at(r0,fw,yb,-1),at(r0,fw,yb,1),at(rb,fw,yb,1),at(rb,fw,yb,-1)],down,C.flute);}
 // The dome: glass rings from the drum's cornice to the eye, facing down into the hall. The atlas's first cell is a strip from the rim
 // (v 0) to the eye (v 1), a quarter of it to each ring, so the glass brightens and its tracery thins towards the eye (R-wv1-c).
 const rings=[Rd-.2,3.1,2.3,1.5,H.cupolaRadius],yDome=(r:number)=>bookingHallDomeY(r);
 for(let i=0;i+1<rings.length;i++)for(let k=0;k<N;k++){
  const a=ang(k),b=ang(k+1),r0=rings[i],r1=rings[i+1],mid=(a+b)/2;
  face(glass,[Q(r0,a,yDome(r0)),Q(r0,b,yDome(r0)),Q(r1,b,yDome(r1)),Q(r1,a,yDome(r1))],toAxis(mid,-1.2),undefined,[[0,i/4],[.25,i/4],[.25,(i+1)/4],[0,(i+1)/4]]);
 }
 // Cast-iron ribs under the glass: 16 meridians and a ring round the eye. Wave 12: the meridians dark and 0.08 m wide (WAVERLEY_HALL.domeRib). Wave 6 (station baseline f3cf4cb2: they drew
 // near-black, 19/15/10, as the room's downward faces get almost no light, where R-wv1-c's ribs are pale against the glass): they are
 // glass-batch faces mapped to the atlas's painted rib swatch, so the well's daylight lights them as it does the glass they carry.
 const rib=(pts:V3[]):void=>face(glass,pts,down,undefined,pts.map(()=>BOOKING_HALL_RIB_UV));
 for(let k=0;k<H.domeRibs;k++){
  const th=k/H.domeRibs*Math.PI*2,hw=H.domeRib/2;
  for(let i=0;i+1<rings.length;i++){
   // The last run stops on the eye's ring, outside the eye's glass. Pass 3 (w12 hall p1 cmp score: the lower ribs stopped 8-12 px short
   // of the drum's glass edge): the first run starts on the glass's edge at the rim (was 1 cm over it, so the glass hid its foot), the
   // chord from there to the next ring under the dome's curve all the way.
   const r0=rings[i],r1=i+2<rings.length?rings[i+1]:H.cupolaRadius+H.eyeRing,w0=hw/r0,w1=hw/r1,y0=i?yDome(r0)-.05:H.height+H.drumHeight+.0005,y1=yDome(r1)-.05;
   rib([Q(r0,th-w0,y0),Q(r0,th+w0,y0),Q(r1,th+w1,y1),Q(r1,th-w1,y1)]);
   // Pass 3 (w12 hall p1 cmp score: "flat bars; give them a slight lit/shaded edge so they read as cast-iron members"): a lit spine a
   // fifth of the rib's width down its middle (w12hall3 capture: a third in '#57534b' made the ribs read thin and pale), 5 mm under it (at its foot on the rim, 0.3 mm), so each reads as a rounded member, its edges in shade. No wider, no darker.
   {const s0=w0/5,s1=w1/5,l=(pts:V3[]):void=>face(glass,pts,down,undefined,pts.map(()=>BOOKING_HALL_RIB_LIGHT_UV));
    const ys=i?y0-.005:H.height+H.drumHeight+.0002;l([Q(r0,th-s0,ys),Q(r0,th+s0,ys),Q(r1,th+s1,y1-.005),Q(r1,th-s1,y1-.005)]);}
  }
 }
 const yc=yDome(H.cupolaRadius);
 for(let k=0;k<N;k++){
  const a=ang(k),b=ang(k+1);
  const ri=H.cupolaRadius+.005,ro=H.cupolaRadius+H.eyeRing,ring=[Q(ro,a,yc-.04),Q(ro,b,yc-.04),Q(ri,b,yc-.04),Q(ri,a,yc-.04)];face(glass,ring,down,undefined,ring.map(()=>BOOKING_HALL_EYE_RIM_UV));
  // Wave 26 (station baselines f3184577 s1/s2 S5 2: "c shows ... a stepped lantern"): the eye in two tiers (WAVERLEY_W26_LANTERN):
  // the lower drum `lower` of the eye's height, a ledge stepping in to `upperRadius` (the oculus's outer frame band and its radial
  // panes, from its rim in to `ledgeIn` of its radius), and an upper drum on it to the eye's old top, closed by the rest of the oculus.
  const L26=WAVERLEY_W26_LANTERN,ru=L26.upperRadius,y1=yc+H.cupolaHeight*L26.lower,y2=yc+H.cupolaHeight,oc=(t:number,k:number):[number,number]=>[.875+.125*k*Math.cos(t),.5+.25*k*Math.sin(t)];
  face(eye,[Q(H.cupolaRadius,a,yc),Q(H.cupolaRadius,b,yc),Q(H.cupolaRadius,b,y1),Q(H.cupolaRadius,a,y1)],toAxis((a+b)/2),undefined,[[.75,.02],[1,.02],[1,.1],[.75,.1]]);
  face(eye,[Q(H.cupolaRadius,a,y1),Q(H.cupolaRadius,b,y1),Q(ru,b,y1),Q(ru,a,y1)],down,undefined,[oc(a,1),oc(b,1),oc(b,L26.ledgeIn),oc(a,L26.ledgeIn)]);
  face(eye,[Q(ru,a,y1),Q(ru,b,y1),Q(ru,b,y2),Q(ru,a,y2)],toAxis((a+b)/2),undefined,[[.75,.02],[1,.02],[1,.1],[.75,.1]]);
  // The eye's top: the disc painted in the atlas's fourth cell, mapped by angle round its centre (.875, .5), radius .125 x .25 (wave 26:
  // inside the ledge's band, on the upper drum).
  face(eye,[P(cs,ct,y2),Q(ru,a,y2),Q(ru,b,y2)],down,undefined,[[.875,.5],oc(a,L26.ledgeIn),oc(b,L26.ledgeIn)]);
 }
 // The lantern over the well, on the block's flat roof: a lead curb, then glass hipped up to a flat glass top, with glazing bars.
 const s0=gs[1],s1=gs[2],t0=gt[1],t1=gt[2],c0=roof,c1=roof+H.curb,inset=.3,top=c1+H.lanternRise,ht=H.lanternTop/2;
 const sides:[Pt,Pt,Pt][]=[[[s0,t0],[s1,t0],[0,-1]],[[s1,t0],[s1,t1],[1,0]],[[s1,t1],[s0,t1],[0,1]],[[s0,t1],[s0,t0],[-1,0]]];
 const toward=(p:Pt,c:Pt,f:number):Pt=>[p[0]+(c[0]-p[0])*f,p[1]+(c[1]-p[1])*f];
 for(const [p,q,o]of sides){
  // The well's walls, from the ceiling up to the curb, facing into the well.
  face(interior,[P(p[0],p[1],Y),P(q[0],q[1],Y),P(q[0],q[1],c0),P(p[0],p[1],c0)],D(-o[0],-o[1]),C.well);
  face(interior,[P(p[0],p[1],c0),P(q[0],q[1],c0),P(q[0],q[1],c1),P(p[0],p[1],c1)],D(o[0],o[1]),C.curb);
  const ip=toward(p,[cs,ct],inset/half),iq=toward(q,[cs,ct],inset/half),tp=toward(p,[cs,ct],1-ht/half),tq=toward(q,[cs,ct],1-ht/half);
  face(interior,[P(p[0],p[1],c1),P(q[0],q[1],c1),P(iq[0],iq[1],c1),P(ip[0],ip[1],c1)],up,C.curb);
  const span=Math.hypot(...D(ip[0]-tp[0],ip[1]-tp[1],c1-top)),wide=Math.hypot(...D(ip[0]-iq[0],ip[1]-iq[1]));
  face(lantern,[P(ip[0],ip[1],c1),P(iq[0],iq[1],c1),P(tq[0],tq[1],top),P(tp[0],tp[1],top)],D(o[0],o[1],1),undefined,[[0,0],[0,wide],[span,(wide+2*ht)/2],[span,(wide-2*ht)/2]]);
  // Glazing bars up the slope, 0.03 m proud of the glass.
  for(let k=0;k<=6;k++){
   const f=k/6,b0=toward(ip,iq,f),b1=toward(tp,tq,f),w=.05,along=D(iq[0]-ip[0],iq[1]-ip[1]),l=Math.hypot(...along),e:V3=[along[0]/l*w,0,along[2]/l*w];
   const out=D(o[0],o[1]),lift=(v:V3):V3=>[v[0]+out[0]*.02,v[1]+.03,v[2]+out[2]*.02];
   const A=lift(P(b0[0],b0[1],c1)),B=lift(P(b1[0],b1[1],top));
   face(interior,[[A[0]-e[0],A[1],A[2]-e[2]],[A[0]+e[0],A[1],A[2]+e[2]],[B[0]+e[0],B[1],B[2]+e[2]],[B[0]-e[0],B[1],B[2]-e[2]]],D(o[0],o[1],1),C.bar);
  }
 }
 const tc=[[-1,-1],[1,-1],[1,1],[-1,1]].map(([x,y])=>P(cs+x*ht,ct+y*ht,top));
 face(lantern,tc,up,undefined,[[0,0],[H.lanternTop,0],[H.lanternTop,H.lanternTop],[0,H.lanternTop]]);
 for(let v=0;v<interior.count;v++)if(!mapped.has(v)){interior.uvs[2*v]=BOOKING_HALL_FRIEZE_WHITE_UV[0];interior.uvs[2*v+1]=BOOKING_HALL_FRIEZE_WHITE_UV[1];}
 return {interior,glass,lantern,eye};
}

// The glass atlas (procedural canvas, 2048 x 1024, no image assets), four 512 px cells across:
// 1. the dome, a strip from its rim (bottom, v 0) to the eye (top, v 1), 256 px to a ring. R-wv1-c: dense dark cast-iron lace of
//    diagonals and roundels in the lower half, clearer radiating panes above, and the glass brightening towards the sunlit eye. Each
//    ring's segment is about as deep as it is wide but has half the texels down as across, so its motifs are drawn squashed 2:1;
// 2. a laylight: pale warm amber glass under dense dark geometric ironwork (R-wv1-c's outer bays), six bays a side;
// 3. a hall window: daylit panes in a sash, held darker than the domes, as in R-wv1-c;
// 4. the eye: the brightest glass in the hall (R-wv1-c), its mullions are geometry.
// Every ironwork motif is mirror-symmetric about both its axes: the earlier back-to-back C-scrolls, turned four ways round a boss, read
// at the hall camera as a hooked-cross symbol (station baseline at d3cade4a), so nothing here may have a rotational hand.
// Null in Node, where the material keeps its colour.
/** The atlas's glass shades, as CSS colours (ASSUMED from R-wv1-c, against a white daylight emissive in waverley-station.ts). */
export const WAVERLEY_HALL_GLASS={
 domeRim:'#b9cad3',domeEye:'#f1f6f7',laylight:WAVERLEY_W41_HALL.laylight,// wave 41: straw (hue 48), was ['#f6ec88','#cdbd70'] (hue 54.5, read lime)
 scroll:'#1f1912',window:WAVERLEY_W39_WALLS.glass,sash:'#4a3929',
 /** Wave 14 pass 2: the dim window's sash and glazing bars darker and heavier (block p1 cmp score, "blocks S5" 3); the guard keeps `sash`. */
 windowSash:'#20160e',
 /** The window cell's guard columns (wave 14): main's window, ['#a9b4b9','#8794a0'] glass and 6 px bars, kept at the cell's two edges
  *  so the mipmaps the laylights and the eye sample across the cell's borders stay main's. */
 windowGuard:['#a9b4b9','#8794a0'],
 /** (wave 14, station baseline 7f37b527 S5: "by day the lower windows are bright white glazing; wv1-c shows them dim behind dark
  *  frames": `window` darkened from ['#a9b4b9','#8794a0'], which the white daylight emission took to near white, and the glazing
  *  bars 10 px, were 6.) Wave 15 (station baseline 55ec11cb s2, S5 2: "by day the lower windows are bright blue-grey panes; in wv1-c
  *  they read dim behind dark frames"): `window` dimmed from ['#565e63','#4e575e'] and the dim window's bars 18 px (were 14). The night
  *  glow takes the pane's colour, so it dims by the same ~9%. Pass 2 (w15 block p1 cmp score, S5 4: "still blue-grey; cut about another
  *  25% and warm it"): ['#403f3c','#3c3b38'], was ['#4d555b','#495259']. ASSUMED.
  *  Wave 38 (WAVERLEY_W38_HALL.glass): warm amber-brown, lighter at the head, as R-wv1-c's lower windows (was ['#403f3c','#3c3b38']).
  *  Wave 39 (WAVERLEY_W39_WALLS.glass): 0.92 of wave 38's, small dark panes. */
 eye:['#ffffff','#f7fafb'],drum:'#ffffff',
 /** Wave 6 (station baseline f3cf4cb2: the lace read as heavy black filigree over white, and the eye's dark rings made it darker than
  *  the dome, where R-wv1-c has light glass with fine pale tracery and the lantern brightest): the ironwork painted a pale warm grey,
  *  darkest at the rim (`lace`, the shadowed outer ring), lighter towards the eye (`laceEye`), the ribs and the eye's irons lighter
  *  still. Pass 2 (w6 hall p1 score: too faint to read): the outer lace mid-grey (`lace`), the clear bars in the inner rings pale
  *  (`laceEye`), and a mid-tone ring (`eyeRim`) round the eye to part it from the dome. ASSUMED shades. */
 lace:'#5a5c5c',laceEye:'#b6b6b0',rib:'#3c3a35',ribLight:'#4d4943',eyeIron:'#d4d6d2',eyeRim:'#7a7872',eyeBar:'#3c3e3c',eyeLattice:'#7c7e7a',
} as const;
/** Wave 14: the window cell's guard, in canvas px each side, and the window faces' u range inside it. */
export const BOOKING_HALL_WINDOW_GUARD=96;
export const BOOKING_HALL_WINDOW_UV=[.5+.25*BOOKING_HALL_WINDOW_GUARD/512,.75-.25*BOOKING_HALL_WINDOW_GUARD/512] as const;
/** Wave 23: the dome's fan of petals in the atlas's dome strip (canvas px; the strip is 512 px a segment across, the eye at y 0, ring 3's
 *  outer edge at y 512): each petal's straight sides run out to `shoulder`, then curve (`curve`) to a tip at `tip`, 0.1 m or so into
 *  the lace; glass `glass` down its middle, `edge` at its sides; bars `bar` px at its edges (half on each neighbour) and a pale
 *  `midBar` down its middle to `midBarTo`. ASSUMED, R-wv1-c. */
export const WAVERLEY_W23_DOME={shoulder:470,tip:650,curve:40,glass:'#ffffff',edge:'#e3eaec',bar:12,midBar:5,midBarTo:400} as const;
/** Wave 26: the dome glass's shading by height (rim, mid at `midAt` of the strip, the eye white), the inner rings' lace (px, ring 3 then
 *  ring 4) and the petals' white laid over it (`veil`, its alpha). ASSUMED, R-wv1-c. */
// Wave 27 (station baselines 1abe832f s1/s2 S5 2 and the w26 hall p2 cmp score: "in c the ring of clear ribbed panels between the rim
// lace and the lantern is the brightest part of the hall, close to blown out; here only slightly brighter than the rim", x 470-820,
// y 180-400; "raise the middle-band glass toward 230-240 day luma, with the lace there thinner or absent"): the rim a step deeper
// (was '#9db1bb'), and the band's white near opaque across the middle of the radius (peak 0.88, was 0.55; 0.9 at pass 3, w27 hall p1 cmp score; pass 4, the p2 cmp score: R-wv1-c keeps a little lace in the
// ring's inner half, so the white there 0.66 at y 170, was 0.82), so its lace is only a trace
// under the radiating bars and ribs; it still fades to nothing at the crown (the lace round the lantern) and out past the petals' tips
// (the rim's lace); pass 2 (own hall1 capture: the band's edge, out on the petals' tips, drew a white star): it falls off before the
// petals' shoulders (canvas y 470), so its edge is a soft ring. R-wv1-c, MEASURED in memory: the middle ring about 1.9 times the rim lace's mean. ASSUMED stops.
export const WAVERLEY_W26_DOME={rim:'#8ea3ae',mid:'#d0dde3',midAt:.5,innerLace:[10,9] as readonly number[],veil:.2,
 /** Pass 2 (w26 hall p1 cmp score: "R-wv1-c has dense lace in the outer ring, a brighter band of ribbed panels in the middle, and lace
  *  again round the lantern"): over the even `veil`, a second white veil down the petals, strongest (`band`) across the middle of the
  *  radius and fading to nothing at the crown (canvas y 0) and out past ring 3 (the petals' tips): stops [y, alpha]. */
 band:[[0,0],[80,.3],[170,.66],[220,.82],[340,.9],[470,.84],[540,.45],[600,.12],[650,0]] as readonly (readonly [number,number])[]} as const;
/** Wave 26: the eye's two tiers - the lower drum's share of the eye's height, the upper drum's radius (m), and how far in the ledge
 *  between them maps the oculus (its rim at 1; 0.8 takes its dark frame band, 212-256 of 256 px, and the radial panes). ASSUMED, R-wv1-c. */
export const WAVERLEY_W26_LANTERN={lower:.6,upperRadius:.4,ledgeIn:.8} as const;
let atlas:THREE.CanvasTexture|null|undefined;
/** Wave 27 pass 2 (w27 hall p1 cmp score, the HOLD: at night the day band's whitened glass read as a flat lit annulus with no lace,
 *  band 45-47 against the rim's 20-22): after dark the dome samples its own strip instead (bookingHallNightDomeTexture, swapped in by
 *  waverley-night.ts in the night program only): no bright band, the lace at full strength everywhere, and the glass a little darker
 *  toward the eye (`rim` to `mid` to `eye`), against the night glow's own rise toward the axis (WAVERLEY_HALL_NIGHT.dome, 0.03 over
 *  0.022), so the dome reads as even dark glass with its lace in silhouette and only the lantern lit. ASSUMED. */
// Pass 3 (w27 hall p2 cmp score: the lace dim at native size against glass this dark): the glass about 1.3 times lighter in linear light
// (was '#9db1bb', '#8a9ea8', '#7e929c'), the lace's paint unchanged, so the lace stands darker against it; the ratios kept.
export const WAVERLEY_W27_DOME_NIGHT={rim:'#b4c6cf',mid:'#a3b6bf',eye:'#97aab4'} as const;
let nightDome:THREE.CanvasTexture|null|undefined;
/** Wave 27: the dome strip for the night program, 512 x 1024, the atlas's u 0-0.25 (WAVERLEY_W27_DOME_NIGHT). Null in Node. */
export function bookingHallNightDomeTexture():THREE.CanvasTexture|null{
 if(nightDome!==undefined)return nightDome;nightDome=null;
 if(typeof document==='undefined')return nightDome;
 const c=document.createElement('canvas');c.width=512;c.height=1024;const g=c.getContext('2d');if(!g)return nightDome;
 drawHallDomeStrip(g,{...WAVERLEY_W27_DOME_NIGHT,band:null});
 const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=8;t.wrapS=t.wrapT=THREE.ClampToEdgeWrapping;nightDome=t;return t;
}
/** The dome strip (canvas x 0-512, y 0-1024, the eye at y 0) of the hall's glass, on `g`: the glass shaded rim, mid, eye; the lace;
 *  the petals' veil and (if `band`) their bright band; the petals' bars. Wave 27: one drawing for the day atlas and the night strip. */
function drawHallDomeStrip(g:CanvasRenderingContext2D,look:{rim:string;mid:string;eye:string;band:readonly (readonly [number,number])[]|null}):void{
 const GL=WAVERLEY_HALL_GLASS;
 const W26=WAVERLEY_W26_DOME,sky=g.createLinearGradient(0,1024,0,0);sky.addColorStop(0,look.rim);sky.addColorStop(W26.midAt,look.mid);sky.addColorStop(1,look.eye);
 g.fillStyle=sky;g.fillRect(0,0,512,1024);
 g.strokeStyle=GL.lace;g.lineCap='round';
 // A lace motif in a 256-unit square: frame, lozenge, diagonals, a centre roundel and quarter-roundels at the corners.
 const lace=(x:number,y:number,w:number,h:number,lw:number):void=>{
  g.save();g.translate(x,y);g.scale(w/256,h/256);g.lineWidth=lw;
  g.strokeRect(0,0,256,256);
  g.beginPath();g.moveTo(128,0);g.lineTo(256,128);g.lineTo(128,256);g.lineTo(0,128);g.closePath();
  g.moveTo(0,0);g.lineTo(256,256);g.moveTo(256,0);g.lineTo(0,256);g.stroke();
  g.beginPath();g.arc(128,128,50,0,Math.PI*2);g.stroke();
  for(const [cx,cy]of [[0,0],[256,0],[256,256],[0,256]]){g.beginPath();g.arc(cx,cy,44,0,Math.PI*2);g.stroke();}
  g.restore();
 };
 g.save();g.beginPath();g.rect(0,0,512,1024);g.clip();
 // Rings 1 and 2 (rim, canvas bottom): one bold motif a segment, irons about 4 cm (hall-1 capture: two by two in 1 cm irons read as
 // hairline noise from the floor). Rings 3 and 4 (towards the eye): clear radiating panes, one bar across each, as R-wv1-c (pass 1's
 // fine lozenge in ring 3 read only as faint zig-zag stars, w5 hall p1 score).
 // Wave 6: pale irons, thinner (16 and 13 px were the heavy black filigree of the f3cf4cb2 baseline): 10 px at the rim, 8 px next in.
 // Pass 2 (w6 hall p1 score: pale 8-10 px lace measured p10 195 / p90 224 against R-wv1-c's dark tracery on bright glass): the two outer
 // rings (the outer 39% of the radius) dense mid-grey lace at 12 px; rings 3 and 4 clear radial glass with a pale bar across each.
 for(let ring=0;ring<2;ring++){g.strokeStyle=GL.lace;lace(0,1024-(ring+1)*256,512,256,12);}
 // Wave 23 (station baseline d752f33c s2 S5 2: "the glazing is interlaced rings at an even tone. c shows bright radiating fan petals"):
 // rings 3 and 4 (canvas y 0-512, the inner half of the radius) a fan of petals, one to a segment (two to a rib bay): clear glass
 // brightest down each petal's middle, a fine radial bar at its edges and down its middle, and a pointed tip reaching out into the
 // lace over a white fill, outlined in the lace's tone (WAVERLEY_W23_DOME). Wave 6's two pale ring bars across them are gone.
 // Wave 26 (station baselines f3184577 s1/s2 S5 2: "an opaque white petal fan at the centre. c shows a raised dome whose lace reads
 // evenly up to a stepped lantern"): the lace carried on through rings 3 and 4, one motif a segment as in rings 1 and 2, so it narrows
 // with the segments towards the eye and reads evenly to the crown; the petals' white laid over it at `veil` only, so the lace shows
 // through every pane, and their bars and tips kept as the fan's radiating leads. (WAVERLEY_W26_DOME.)
 for(let ring=2;ring<4;ring++){g.strokeStyle=GL.lace;lace(0,1024-(ring+1)*256,512,256,W26.innerLace[ring-2]!);}
 {const D=WAVERLEY_W23_DOME,sh=D.shoulder,tp=D.tip,pet=(close:boolean):void=>{g.beginPath();g.moveTo(0,0);g.lineTo(0,sh);g.quadraticCurveTo(D.curve,sh+.8*(tp-sh),256,tp);g.quadraticCurveTo(512-D.curve,sh+.8*(tp-sh),512,sh);g.lineTo(512,0);if(close)g.closePath();};
  const pg=g.createLinearGradient(0,0,512,0);pg.addColorStop(0,D.edge);pg.addColorStop(.5,D.glass);pg.addColorStop(1,D.edge);
  pet(true);g.save();g.globalAlpha=W26.veil;g.fillStyle=pg;g.fill();g.restore();
  if(look.band){const bg=g.createLinearGradient(0,0,0,D.tip);for(const [y,a]of look.band)bg.addColorStop(y/D.tip,`rgba(255,255,255,${a})`);pet(true);g.fillStyle=bg;g.fill();}
  g.strokeStyle=GL.lace;g.lineWidth=D.bar;pet(false);g.stroke();
  g.strokeStyle=GL.laceEye;g.lineWidth=D.midBar;g.beginPath();g.moveTo(256,0);g.lineTo(256,D.midBarTo);g.stroke();}
 g.restore();
}
export function bookingHallGlassTexture():THREE.CanvasTexture|null{
 if(atlas!==undefined)return atlas;atlas=null;
 if(typeof document==='undefined')return atlas;
 const c=document.createElement('canvas');c.width=2048;c.height=1024;const g=c.getContext('2d');if(!g)return atlas;
 const GL=WAVERLEY_HALL_GLASS;
 // 1. The dome strip.
 // Wave 26 (station baselines f3184577 s1/s2 S5 2: "the dome reads almost flat"): the glass shaded by height, from a deeper rim
 // (WAVERLEY_W26_DOME.rim, the old domeRim kept for the windows' rule) through `mid` to the white eye, so the rise reads as tone.
 drawHallDomeStrip(g,{rim:WAVERLEY_W26_DOME.rim,mid:WAVERLEY_W26_DOME.mid,eye:GL.domeEye,band:WAVERLEY_W26_DOME.band});
 // 2. The laylight.
 const lx=512,m=512/6,h=m/2;
 g.save();g.translate(lx,0);g.scale(1,2);g.beginPath();g.rect(0,0,512,512);g.clip();
 // Wave 11 (station baseline 50760dd3, S5 item 3: "the laylights are near-white. c shows warm amber glass"): the glass a pale warm amber
 // (laylight; was cream-green '#eceed4' / '#c4cba8', wave 9's '#f2d184' / '#b9893f' read as saturated), set from R-wv1-c's glass, MEASURED
 // in memory at about 249,244,203 in its brightest panes and 185,175,135 in its mid-tones; its middle as bright as before (luma 233, was
 // 236), so the hall is no dimmer.
// Wave 12 (station baseline 90b121cd, S5 item 1: the laylights' bright pixels at x 20-240, y 250-480 average 205,197,164, cream, where
// wv1-c shows saturated amber-yellow; "lower the blue by about 20 and lift the saturation"): the daylight's diffuse term adds near-white
// on top of the emissive glass, so the painted shade must sit warmer than the shade wanted on screen (pass 1's blue at 0.6 of red
// moved the screen's bright pixels only 176 -> 165): blue 176 -> 128 at the middle and 130 -> 107 at the edge (blue 0.50 of red, from 0.71
// and 0.63), red and green raised so the middle is as bright (luma 233 -> 231). ASSUMED, set from the w12hall1 capture.
// Pass 3 (w12 hall p1 cmp score: butter-yellow, a touch past c's saturation, where c's glass is olive-amber; whole-box blue 0.58 of red
// against c's 0.66): green brought up to red (0.96 of it, was 0.92) and red down, blue up a step (0.55 of red), so the glass turns olive
// and no more saturated; the middle as bright (luma 231). ASSUMED.
 const warm=g.createRadialGradient(256,256,30,256,256,370);warm.addColorStop(0,GL.laylight[0]);warm.addColorStop(1,GL.laylight[1]);g.fillStyle=warm;g.fillRect(0,0,512,512);
 // Wave 9 (station baseline 06b3b692, S5 item 2: "the laylights are saturated amber ... wv1-c shows pale cream-green glass behind dark
 // scrolled ironwork"): the glass pale cream-green (laylight), the irons darker (scroll) and about twice as heavy, so the scrollwork
 // reads dark over the glass at native size as in c (its laylights' mean is dark for all their pale glass). Pass 2 (w9 hall p1 cmp score:
 // glass about 18% of each panel against about 40% in c, and paler there, about 245/242/218): the irons about two thirds as heavy
 // (diagonals 3.6 -> 2.4, motifs 5.2 -> 3.6, grid 8 -> 5.5) and the glass a step paler. ASSUMED weights.
 g.strokeStyle=GL.scroll;g.lineCap='round';g.lineWidth=2.4;
 g.beginPath();for(let k=-6;k<=6;k++){const o=k*m;g.moveTo(o,0);g.lineTo(o+512,512);g.moveTo(512-o,0);g.lineTo(-o,512);}g.stroke();
 // In each bay a roundel with a quatrefoil round the boss, in a beaded border; drawn a quadrant at a time, each the mirror image of
 // its neighbours (not turned round the centre).
 for(let i=0;i<6;i++)for(let j=0;j<6;j++){
  const x=i*m+h,y=j*m+h;
  for(const [sx,sy]of [[1,1],[-1,1],[1,-1],[-1,-1]]){
   g.save();g.translate(x,y);g.scale(sx,sy);g.lineWidth=3.6;
   // The centre: a quarter of a roundel round the boss and one lobe of a quatrefoil in it (hallp2c: the C-scroll lyre's curls still read
   // as script at 4x, so the centre is circles too).
   g.beginPath();g.arc(0,0,.62*h,0,Math.PI/2);g.stroke();for(const [lx2,ly2]of [[.3,0],[0,.3]]){g.beginPath();g.arc(lx2*h,ly2*h,.22*h,0,Math.PI*2);g.stroke();}
   // A second tier filling the cell to its edges (w5 hall p1 score: plain amber round the centre): a straight border bar with a small
   // ring at each corner and edge midpoint, a beaded frame round the roundel. Plain geometry only: pass 2's edge hooks and corner arcs
   // read as handwriting at the hall camera (coordinator, hallp2b), so nothing here curls.
   g.beginPath();g.moveTo(0,.86*h);g.lineTo(.86*h,.86*h);g.lineTo(.86*h,0);g.stroke();
   for(const [rx,ry]of [[.86,.86],[0,.86],[.86,0]]){g.beginPath();g.arc(rx*h,ry*h,.1*h,0,Math.PI*2);g.stroke();}
   // Pass 3 (w5 hall p2 score: the corners plain amber, the grille rigid against wv1-c's flowing lace): a leaf in the corner, from the
   // roundel to the corner's ring, its two sides plain circle arcs mirrored across the diagonal. Not C-scroll pairs: drawn free in the
   // corner they read as the letters C and U at 4x (pass 3 preview), so the leaf is tied to the roundel and the ring at both ends.
   {const e0=.438,e1=.79,sag=.13,c=(e1-e0)*Math.SQRT2,R=(c*c/4+sag*sag)/(2*sag),off=R-sag,mid=(e0+e1)/2;
    for(const sg of [1,-1]){const cx=(mid-sg*off/Math.SQRT2)*h,cy=(mid+sg*off/Math.SQRT2)*h,a0=Math.atan2(e0*h-cy,e0*h-cx),a1=Math.atan2(e1*h-cy,e1*h-cx);
     let d=a1-a0;if(d>Math.PI)d-=2*Math.PI;if(d<-Math.PI)d+=2*Math.PI;g.beginPath();g.arc(cx,cy,R*h,a0,a0+d,d<0);g.stroke();}}
   g.restore();
  }
  g.fillStyle=GL.scroll;g.beginPath();g.arc(x,y,4.5,0,Math.PI*2);g.fill();
 }
 g.lineWidth=5.5;g.strokeStyle='#3b3024';for(let k=0;k<=6;k++){g.beginPath();g.moveTo(k*m,0);g.lineTo(k*m,512);g.stroke();g.beginPath();g.moveTo(0,k*m);g.lineTo(512,k*m);g.stroke();}
 g.restore();
 // 3. The window: daylit panes, a sash of six over six in a painted frame.
 // Wave 14: main's window drawn across the whole cell first (the guard columns), then the dim one in its middle (BOOKING_HALL_WINDOW_UV).
 const sashCell=(glass:readonly string[],bars:number,x0:number,w:number,sash:string=GL.sash,cols:readonly number[]=[1/3,2/3],rows:readonly number[]=[1/4,3/4]):void=>{g.save();g.translate(1024+x0,0);g.scale(w/512,2);
  const day=g.createLinearGradient(0,0,0,512);day.addColorStop(0,glass[0]!);day.addColorStop(1,glass[1]!);g.fillStyle=day;g.fillRect(0,0,512,512);
  // Wave 36 (WAVERLEY_W36_WINDOW): the dim window's panes each a tone of their own, darker than its paint, under the bars.
  if(sash===GL.windowSash){const xs=[0,...cols,1],ys=[...new Set([0,...rows,.5,1])].sort((p,q)=>p-q);
   for(let c=0;c+1<xs.length;c++)for(let r=0;r+1<ys.length;r++){g.fillStyle=`rgba(0,0,0,${(1-w36PaneTone(c,r)).toFixed(3)})`;g.fillRect(512*xs[c]!,512*ys[r]!,512*(xs[c+1]!-xs[c]!),512*(ys[r+1]!-ys[r]!));}}
  g.strokeStyle=sash;g.lineWidth=22;g.strokeRect(11,11,490,490);g.lineWidth=12;g.beginPath();g.moveTo(0,256);g.lineTo(512,256);g.stroke();
  g.lineWidth=bars;for(const f of cols){g.beginPath();g.moveTo(512*f,0);g.lineTo(512*f,512);g.stroke();}for(const f of rows){g.beginPath();g.moveTo(0,512*f);g.lineTo(512,512*f);g.stroke();}
  g.restore();};
 sashCell(GL.windowGuard,6,0,512);// wave 27: twelve over twelve; wave 39: twenty over twenty
 // Wave 41 (WAVERLEY_W41_HALL): the dim window (wave 39's small panes) under a top light of three tall lights and a heavy transom.
 {const x0=BOOKING_HALL_WINDOW_GUARD,w=512-2*BOOKING_HALL_WINDOW_GUARD,bars=WAVERLEY_W27_WALLS.bars;
  sashCell(GL.window,bars,x0,w,GL.windowSash,WAVERLEY_W39_WALLS.cols,WAVERLEY_W39_WALLS.rows);drawW41TopLight(g,x0,w,GL.window,GL.windowSash,bars);}
 // 4. The eye.
 const eye=g.createLinearGradient(0,1024,0,0);eye.addColorStop(0,GL.eye[1]);eye.addColorStop(1,GL.eye[0]);g.fillStyle=eye;g.fillRect(1536,0,512,1024);
 // The eye's drum wall (v 0.02-0.1, canvas y 922-1004; a segment 0.128 m wide by 0.6 m high on 512 x 82 px): lozenge leading one
 // segment wide and about 0.3 m tall, bars 10 px (about 7 cm) at the lower dome lace's tone, on glass as bright as the inner dome (w5
 // hall p2 score: the drum read as a blank white cylinder; hallp3b: 6 px bars at 0.13 m drew about 1 px and aliased into a dotted
 // halftone, and the #b4c0c6 glass sat darker than the dome where R-wv1-c has the lantern brightest).
 {g.save();g.beginPath();g.rect(1536,912,512,102);g.clip();g.fillStyle=GL.drum;g.fillRect(1536,912,512,102);g.strokeStyle=GL.eyeLattice;g.lineWidth=8;const p=41;g.beginPath();
  for(let y=912-p;y<1014+p;y+=p){g.moveTo(1536,y);g.lineTo(2048,y+p);g.moveTo(2048,y);g.lineTo(1536,y+p);}g.stroke();
  g.lineWidth=4;g.beginPath();g.moveTo(1536,925);g.lineTo(2048,925);g.moveTo(1536,1000);g.lineTo(2048,1000);g.stroke();
  // Wave 7 (station baseline 8965d8d0: the eye still a flat disc at native size, where R-wv1-c shows a framed lantern ring): a dark
  // mullion at each segment's edges (a quarter of every pane, so the ring reads ribbed even at a pixel a pane) and a dark rail at the
  // strip's top and foot, painted in the eye's bar tone, which its raised gain lifts to a mid-grey. Filled, symmetric about each pane.
  g.fillStyle=GL.eyeBar;g.fillRect(1536,912,64,102);g.fillRect(1984,912,64,102);g.fillRect(1536,912,512,22);g.fillRect(1536,992,512,22);g.restore();}
 // Its top, a disc of radius 256 px at (1792, 512) (R-wv1-c's oculus, a ringed lantern with its own lace): a ring of 24 radial panes at
 // the rim, then a fine lace of eight roundels round a boss (pass 2 capture: irons under 10 px read faint, so 8-14 px, about 1-2 cm). Eight- and 24-fold with straight or round bars: mirror-symmetric throughout.
 {const ex=1792,ey=512;g.strokeStyle=GL.eyeIron;g.lineCap='round';
  // Wave 6: pale and thinner (14/10/8 px dark irons made the eye read darker than the dome, station baseline f3cf4cb2).
  g.lineWidth=8;for(const r of [246,192])g.beginPath(),g.arc(ex,ey,r,0,Math.PI*2),g.stroke();
  g.lineWidth=6;g.beginPath();for(let k=0;k<24;k++){const a=k/24*Math.PI*2;g.moveTo(ex+196*Math.cos(a),ey+196*Math.sin(a));g.lineTo(ex+250*Math.cos(a),ey+250*Math.sin(a));}g.stroke();
  g.lineWidth=5;for(let k=0;k<8;k++){const a=k/8*Math.PI*2;g.beginPath();g.arc(ex+110*Math.cos(a),ey+110*Math.sin(a),44,0,Math.PI*2);g.stroke();}
  g.beginPath();g.arc(ex,ey,154,0,Math.PI*2);g.stroke();g.beginPath();g.arc(ex,ey,66,0,Math.PI*2);g.stroke();
  g.fillStyle=GL.eyeIron;g.beginPath();g.arc(ex,ey,22,0,Math.PI*2);g.fill();
  // Hall5 (w6 hall p2 score: at gain 2.2 the pale irons blew out and the eye read as a blank lamp disc): ten radial glazing bars from the
  // boss to the rim, mid-grey so they still read at the eye's raised gain (R-wv1-c: a lantern ring with its own bars). Ten-fold, straight.
  // Wave 7 (still a flat disc at native size): a dark frame band round the disc's rim, inside the mid-tone ring (eyeRing), so the frame
  // reads about 0.2 m deep; and the bars 24 px (about 3 cm), a pixel or two at the hall camera.
  g.fillStyle=GL.eyeBar;g.beginPath();g.arc(ex,ey,256,0,Math.PI*2);g.arc(ex,ey,212,0,Math.PI*2,true);g.fill();
  // Wave 23 (station baseline d752f33c s2 S5 2: "its lantern ring sits smaller and brighter"): the bars 14 px (were 24), so the disc
  // reads brighter between them.
  g.strokeStyle=GL.eyeBar;g.lineWidth=14;g.beginPath();for(let k=0;k<10;k++){const a=k/10*Math.PI*2;g.moveTo(ex+30*Math.cos(a),ey+30*Math.sin(a));g.lineTo(ex+250*Math.cos(a),ey+250*Math.sin(a));}g.stroke();}
 // The ribs' swatch (BOOKING_HALL_RIB_UV), clear of the disc.
 g.fillStyle=GL.rib;g.fillRect(1544,16,136,184);
 g.fillStyle=GL.ribLight;g.fillRect(1712,16,160,120);
 g.fillStyle=GL.eyeRim;g.fillRect(1904,16,136,184);
 const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=8;atlas=t;return t;
}

/** Wave 8 (station baseline 8b85c035, S5 item 1: "the putti are flat gilt silhouettes. c2 shows modelled figures, ribbon tails and a fruit
 *  garland"): the room's map, 1024 x 1024. Its lower half is plain white, where every face but the frieze's samples it (at this UV), so
 *  the room keeps its paint. Its upper half is one drum panel (u = f across it, v from 0.5 at wave 5's o 0.3 to 1 at o 1.15), a shading
 *  map over the panel's paint: each figure part (bookingHallFriezeParts) modelled lit from above on the side away from its darker copy
 *  (WAVERLEY_HALL.relief), its rim in shade; the garland a string of leaves and round fruit; soft cast shadows on the ground; the ground
 *  shaded under the upper cornice. Every value is a multiplier at most 1 (white), so nothing gets paler than its paint and the night's
 *  globe test (red over 0.75) is never reached. Null in Node. ASSUMED shading, from R-wv1-c2. */
export const BOOKING_HALL_FRIEZE_WHITE_UV:[number,number]=[.5,.25];
/** Wave 9 (station baseline 06b3b692, S5 item 1: still flat at native size): the modelling's shade `rim` 0.86 -> about 0.45 linear and
 *  `mid` a step down, so each figure turns from a lit face to a shaded edge (c2), and the cast shadow 0.26 -> 0.4. Wave 10 (hall p1
 *  capture: the garland read as a plain crescent): the leaves between the fruit darker (#a59d90 -> #7d7466), so the fruit clusters stand
 *  out. ASSUMED. */
export const WAVERLEY_W8_FRIEZE={size:1024,rim:'#b8ac9a',lit:'#ffffff',mid:'#f8f5ef',cast:.4,castBlur:7,cornice:.8,leaf:'#7d7466',fruitRim:'#968e80'} as const;
/** Wave 20 pass 2: the parts given a lit upper-left rim on the frieze map, and its width in canvas px (`share` of the part's half-size,
 *  between `min` and `max`; the map's 1024 px span one 1.57 m panel, about 60 px at the hall camera, so 16 px is about a screen pixel). */
/** Wave 23: the head's and torso's round shading - the ellipse inside the part's box (`inset` of its half-sizes), the light's place in
 *  it (up and to the lit side), and the stops: the mid tone out to `mid`, turning (`turnTone`) at `turn`, the rim at its edge. ASSUMED. */
// (Pass 2, w23 hall p1 cmp score: "the rounding does not show at 15-20 px; it must read as tone, a visible light-to-dark radial shade":
// the turn sooner and darker, and the edge `rim` a deep shade, on the head, torso and limbs alike.)
// (Wave 26, station baselines f3184577 S5 1: "angular gold blobs": the heads read as dark balls at native size; the lit middle wider,
// `mid` 0.52 and `turn` 0.84, were 0.38 and 0.7, so each reads as a pale rounded form shaded only at its edge.)
export const WAVERLEY_W23_ROUND={inset:.96,light:[.3,-.38] as const,mid:.52,turn:.84,turnTone:'#c9bca6',rim:'#857865',limbs:['arm','leg'] as readonly string[]} as const;
/** Wave 30 (station baselines 4a847bfc S5 1-2; own hall2 capture: dark specks over the putti and along the garland at native size):
 *  the putti's shade lines off (`lines`), and the garland's leaves between its fruit a mid tone (`leaf`, was WAVERLEY_W8_FRIEZE.leaf
 *  #7d7466), so the clusters read as rounded fruit on a leafy rope, not a grainy sausage; the limbs and drape one even tone (`flat`).
 *  ASSUMED, from R-wv1-c2. */
export const WAVERLEY_W30_FRIEZE={lines:false,leaf:'#a89f8f',flat:['leg','arm','drape'] as readonly string[],
 /** Pass 2: the limbs' shared modelling - its centre up the putto's frame (o), its shift towards +f (the lit side), its radius (in o),
  *  the stops for the mid and turn tones and the edge tone at 1. ASSUMED. */
 model:{centre:.72,shift:.015,radius:.44,stops:[.4,.78] as const,edge:'#a8987e'}} as const;
/** Wave 30 pass 3: the garland on the frieze map - the gap tone between fruit (darker than BASE's leaves, #7d7466), the leaves' tone and
 *  count, the fruit's count, its four sizes (radius over the band's depth, in canvas px of its depth) and its lit, mid and rim tones
 *  (multipliers on the gilt, darker than the pale putti). (Own hall6 capture: gap #5f574b and fruit lit #f2ead9 over 0.2-0.42 of the
 *  depth still read as pale as the putti at 1x, swag 105 luma against BASE's 90; hall7, a step darker, 99; now two steps.) ASSUMED, from R-wv1-c2. */
export const WAVERLEY_W30_GARLAND_MAP={gap:'#3f3932',leaf:'#6b6254',leaves:70,fruit:80,sizes:[.15,.2,.26,.32] as const,lit:'#d4c7ac',mid:'#968871',rim:'#5a5246'} as const;
export const WAVERLEY_W20_FRIEZE_RIM={kinds:['head','arm','leg','curl','body'] as readonly string[],share:.35,min:6,max:18} as const;
let friezeMap:THREE.CanvasTexture|null|undefined;
export function bookingHallFriezeTexture():THREE.CanvasTexture|null{
 if(friezeMap!==undefined)return friezeMap;friezeMap=null;
 if(typeof document==='undefined')return friezeMap;
 // (Wave 23: the canvas twice as tall, WAVERLEY_W23_FRIEZE.mapHeight; the figures' modelling keeps its rows, 0-512.)
 const Z=WAVERLEY_W8_FRIEZE,S=Z.size,c=document.createElement('canvas');c.width=S;c.height=WAVERLEY_W23_FRIEZE.mapHeight;const g=c.getContext('2d');if(!g)return friezeMap;
 g.fillStyle='#ffffff';g.fillRect(0,0,S,WAVERLEY_W23_FRIEZE.mapHeight);
 // Panel space to canvas: f across, o up (v = 0.5 + 0.5 (o - 0.3) / 0.85, the canvas's top is v 1).
 const X=(f:number)=>f*S,Yc=(o:number)=>S*.5*(1-(o-.3)/.85),[rf,ro]=WAVERLEY_HALL.reliefW30;
 const path=(pts:readonly [number,number][],df=0,dO=0)=>{g.beginPath();pts.forEach(([f,o],i)=>i?g.lineTo(X(f+df),Yc(o+dO)):g.moveTo(X(f+df),Yc(o+dO)));g.closePath();};
 g.save();g.beginPath();g.rect(0,0,S,S/2);g.clip();
 // The ground: in shade under the upper cornice, a little at the foot over the lower one.
 const gr=g.createLinearGradient(0,0,0,S/2);gr.addColorStop(0,`rgba(0,0,0,${1-Z.cornice})`);gr.addColorStop(.16,'rgba(0,0,0,0)');gr.addColorStop(.9,'rgba(0,0,0,0)');gr.addColorStop(1,'rgba(0,0,0,.1)');
 g.fillStyle=gr;g.fillRect(0,0,S,S/2);
 const parts=bookingHallFriezeParts(),relief=parts.filter(p=>p.layer==='relief');
 // Cast shadows on the ground, soft, down and towards -f (the darker copies' side), twice the copy's drop (wave 43: WAVERLEY_W43_HALL.cast, was Z.cast).
 g.save();if('filter' in g)g.filter=`blur(${Z.castBlur}px)`;g.fillStyle=`rgba(0,0,0,${WAVERLEY_W43_HALL.cast})`;
 for(const p of relief){path(p.pts,-2*rf,-2*ro);g.fill();}
 g.restore();
 // The shaded copies under the parts sample the map at their own place: shade them the rim's tone. Wave 26 (station baselines f3184577
 // S5 1, "angular gold blobs"; own hall1 capture: each head a dark brown disc with a pale rim): laid down first, under every part's own
 // modelling - done after each part, a copy dropped only 0.016 x 0.028 overlapped most of its own part and darkened it (the head's middle
 // to about 0.7), so the lit forms read inside out.
 // (Wave 27: not under the streamers, which have no darker copy now, WAVERLEY_W27_PUTTI.)
 g.fillStyle=Z.rim;g.save();g.globalCompositeOperation='multiply';for(const p of relief){if(WAVERLEY_W27_PUTTI.copyless.includes(p.kind))continue;path(p.pts,-rf,-ro);g.fill();}g.restore();
 // Each part modelled: lit on the +f, +o side, its rim in shade. Rounded parts (body, head, fruit) by a radial fall; long ones (limbs,
 // ribbon, swag, plinth) across their width.
 for(const p of relief){
  const xs=p.pts.map(([f])=>X(f)),ys=p.pts.map(([,o])=>Yc(o)),cx=(Math.min(...xs)+Math.max(...xs))/2,cy=(Math.min(...ys)+Math.max(...ys))/2;
  const w=Math.max(...xs)-Math.min(...xs),h=Math.max(...ys)-Math.min(...ys),R=Math.max(w,h)/2;
  // Wave 23 (station baselines d752f33c s1/s2 S5 1: "square heads and slab torsos; c2 shows rounded, chubby, frontal figures"): the
  // head and the torso shaded as round forms - an elliptical fall from a lit crown to a shaded rim inside the ellipse the part's box
  // holds (WAVERLEY_W23_ROUND), the polygon's corners outside it in the rim's shade, and the lit edge a crescent of that ellipse, not
  // the polygon's straight sides - so the 8- and 16-sided outlines read round. Shading only: no new triangles.
  if(p.kind==='head'||p.kind==='body'){const E=WAVERLEY_W23_ROUND,ex=w/2*E.inset,ey=h/2*E.inset,d=Math.max(WAVERLEY_W20_FRIEZE_RIM.min,Math.min(WAVERLEY_W20_FRIEZE_RIM.max,R*WAVERLEY_W20_FRIEZE_RIM.share));
   g.save();path(p.pts);g.fillStyle=E.rim;g.fill();g.clip();g.translate(cx,cy);g.scale(ex,ey);
   g.beginPath();g.arc(0,0,1,0,Math.PI*2);g.fillStyle=Z.lit;g.fill();
   const e=g.createRadialGradient(E.light[0],E.light[1],.05,0,0,1);e.addColorStop(0,Z.lit);e.addColorStop(E.mid,Z.mid);e.addColorStop(E.turn,E.turnTone);e.addColorStop(1,E.rim);
   g.translate(d/ex,d/ey);g.beginPath();g.arc(0,0,1,0,Math.PI*2);g.fillStyle=e;g.fill();g.restore();
   continue;}
  // Wave 30 (own hall2/hall3 captures: each limb's short quads, each shaded across itself from a dark rim, read at native size as a
  // chain of dark specks down every leg and arm): the limbs and the drape one even pale tone (WAVERLEY_W30_FRIEZE.flat), so a figure
  // reads as one smooth gilt form; its darker copy still shades its lower left edge, and the torso and head keep their round shading.
  // Pass 2 (w30 hall p1 cmp score: "the figures lost their internal shading ... flat-yellow cutouts"): each limb shaded by one soft
  // gradient shared by its whole putto (WAVERLEY_W30_FRIEZE.model: a circle lit at the chest, a little towards +f, falling to the
  // turn's tone at the feet), so the figure reads as one modelled body with no seams between its quads.
  if(WAVERLEY_W30_FRIEZE.flat.includes(p.kind)){const M=WAVERLEY_W30_FRIEZE.model,fm=p.pts.reduce((a,[f])=>a+f,0)/p.pts.length,c=fm<.5?FRIEZE_PUTTI[0]:FRIEZE_PUTTI[1];
   const [lf,lo]=friezePuttoAt(c,0,M.centre),cxl=X(lf+M.shift),cyl=Yc(lo),R=S*.5*M.radius/.85;
   const e=g.createRadialGradient(cxl,cyl,R*.05,cxl,cyl,R);e.addColorStop(0,Z.lit);e.addColorStop(M.stops[0],Z.mid);e.addColorStop(M.stops[1],WAVERLEY_W23_ROUND.turnTone);e.addColorStop(1,M.edge);
   g.fillStyle=e;path(p.pts);g.fill();continue;}
  let fill:CanvasGradient;
  // Wave 29: the curls in the hair's tone (WAVERLEY_W29_HAIR), a cap darker than the lit face, so the head reads as a face under curls.
  if(p.kind==='curl'){const Hr=WAVERLEY_W29_HAIR;fill=g.createRadialGradient(cx+.25*w,cy-.25*h,R*.1,cx,cy,R*1.05);fill.addColorStop(0,Hr.lit);fill.addColorStop(.6,Hr.mid);fill.addColorStop(1,Hr.rim);}
  else if(p.kind==='fruit'){fill=g.createRadialGradient(cx+.25*w,cy-.25*h,R*.1,cx,cy,R*1.05);fill.addColorStop(0,Z.lit);fill.addColorStop(.6,Z.mid);fill.addColorStop(1,Z.rim);}
  else{// across the part: from its shaded side (-f, -o) to its lit side
   const [a,b]=[p.pts[0]!,p.pts[1]!],len=Math.hypot(X(b[0])-X(a[0]),Yc(b[1])-Yc(a[1]))||1,nx=-(Yc(b[1])-Yc(a[1]))/len,ny=(X(b[0])-X(a[0]))/len,sg=nx-ny>=0?1:-1,half=Math.min(w,h,R)/2+2;
   fill=g.createLinearGradient(cx-sg*nx*half,cy-sg*ny*half,cx+sg*nx*half,cy+sg*ny*half);const limb=WAVERLEY_W23_ROUND.limbs.includes(p.kind);fill.addColorStop(0,limb?WAVERLEY_W23_ROUND.rim:Z.rim);if(limb)fill.addColorStop(.3,WAVERLEY_W23_ROUND.turnTone);fill.addColorStop(.55,Z.mid);fill.addColorStop(1,Z.lit);}
  g.fillStyle=fill;path(p.pts);g.fill();
  // Wave 20 pass 2 (w20 hall p1 cmp score: "a lighter rim on the putti heads and limbs, so the face and hand read at 1280 px, not a
  // blob"): the figure's parts lit along their upper-left edge - the part filled lit, then its own modelling laid back over it shifted
  // down and right, leaving a lit crescent about a screen pixel wide (WAVERLEY_W20_FRIEZE_RIM).
  if(WAVERLEY_W20_FRIEZE_RIM.kinds.includes(p.kind)){const d=Math.max(WAVERLEY_W20_FRIEZE_RIM.min,Math.min(WAVERLEY_W20_FRIEZE_RIM.max,R*WAVERLEY_W20_FRIEZE_RIM.share));
   g.save();path(p.pts);g.clip();g.fillStyle=Z.lit;g.fillRect(cx-R-2,cy-R-2,2*R+4,2*R+4);g.translate(d,d);g.fillStyle=fill;path(p.pts);g.fill();g.restore();}
 }
 // The garland: leaves and round fruit along the swag, a dark gap round each (c2), and a grape cluster on the lowest fruit.
 const swag=bookingHallSwag;
 g.save();g.beginPath();for(const p of parts.filter(q=>q.kind==='swag'||q.kind==='fruit')){p.pts.forEach(([f,o],i)=>i?g.lineTo(X(f),Yc(o)):g.moveTo(X(f),Yc(o)));g.closePath();}g.clip();
 // Wave 30 pass 3 (w30 hall p2 cmp scores: "a regular bead or honeycomb pattern ... a scaled caterpillar"; "the swag the same pale gold
 // as the putti, figure and swag merge"; c2's swag is irregular fruit among leaves): the clipped swag filled with the leaves' dark gap
 // tone (WAVERLEY_W30_GARLAND_MAP.gap), then leaves at jittered places and angles, then fruit of four sizes (`sizes`, of the band's depth
 // there, so smaller at the hands) at jittered places across the band, each modelled from a lit crown to a darker rim - no two rows
 // alike, and darker overall, near BASE's garland, so it stands apart from the figures. A fixed hash, so the map is the same each load.
 // Wave 31 (WAVERLEY_W31_GARLAND): the leaves denser, larger and lighter, the painted fruit in lighter gilt.
 {const GM=WAVERLEY_W30_GARLAND_MAP,G1=WAVERLEY_W31_GARLAND,hash=(n:number):number=>{const v=Math.sin(n*127.1+311.7)*43758.5453;return v-Math.floor(v);};
  g.fillStyle=GM.gap;g.fillRect(0,0,S,S/2);
  for(let i=0;i<G1.leaves;i++){const t=(i+hash(i))/G1.leaves,[f,o,h]=swag(t),y=Yc(o+(hash(i+500)*1.6-.8)*h),r=Math.max(3,h*S*.3*G1.leafSize*(.7+.6*hash(i+900)));
   g.fillStyle=G1.leaf;g.beginPath();g.ellipse(X(f),y,r,r*.45,hash(i+1300)*Math.PI,0,Math.PI*2);g.fill();}
  for(let i=0;i<GM.fruit;i++){const t=(i+hash(i+2000))/GM.fruit,[f,o,h]=swag(t),k=GM.sizes[Math.floor(hash(i+2500)*GM.sizes.length)]!,r=Math.max(3,h*S*k);
   const x=X(f)+(hash(i+3000)-.5)*r,y=Yc(o+(hash(i+3500)*1.5-.75)*h);
   const fr=g.createRadialGradient(x+r*.3,y-r*.35,r*.1,x,y,r);fr.addColorStop(0,G1.lit);fr.addColorStop(.6,G1.mid);fr.addColorStop(1,G1.rim);
   g.fillStyle=fr;g.beginPath();g.ellipse(x,y,r,r*(.8+.25*hash(i+4000)),hash(i+4500)*Math.PI,0,Math.PI*2);g.fill();}}
 g.restore();
 // Wave 31: the built fruit modelled again over the overpaint, lit crown to the putti's rim tone, so each reads as one round gilt fruit.
 for(const p of parts.filter(q=>q.kind==='fruit'&&q.pts.length===6)){const xs=p.pts.map(([f])=>X(f)),ys=p.pts.map(([,o])=>Yc(o)),w=Math.max(...xs)-Math.min(...xs),h=Math.max(...ys)-Math.min(...ys),cx=Math.min(...xs)+w/2,cy=Math.min(...ys)+h/2,R=Math.max(w,h)/2;
  const fr=g.createRadialGradient(cx+.25*w,cy-.25*h,R*.1,cx,cy,R*1.05);fr.addColorStop(0,Z.lit);fr.addColorStop(.6,Z.mid);fr.addColorStop(1,Z.rim);g.fillStyle=fr;path(p.pts);g.fill();}
 // (Wave 30: the grape dots on the bunch only - on every fruit they read as one grainy texture along the swag; each round fruit keeps its
 // own radial modelling above, so the clusters read as fruit.)
 for(const p of parts.filter(q=>q.kind==='fruit'&&q.pts.length===8)){const xs=p.pts.map(([f])=>X(f)),ys=p.pts.map(([,o])=>Yc(o)),cx=(Math.min(...xs)+Math.max(...xs))/2,cy=(Math.min(...ys)+Math.max(...ys))/2,r=(Math.max(...xs)-Math.min(...xs))/5;
  for(const [dx,dy]of [[-1,-1],[1,-1],[0,0],[-1,1],[1,1],[0,2]]){g.fillStyle=Z.fruitRim;g.beginPath();g.arc(cx+dx*r*1.1,cy+dy*r,r*.95,0,Math.PI*2);g.fill();g.fillStyle='#f4f1ec';g.beginPath();g.arc(cx+dx*r*1.1+r*.2,cy+dy*r-r*.2,r*.55,0,Math.PI*2);g.fill();}}
 // Pass 2 (w21 hall p1 cmp score: the pendant "darker-edged so it does not merge into the V"): the grape bunch (the eight-sided fruit)
 // ringed in the leaves' shade.
 for(const p of parts.filter(q=>q.kind==='fruit'&&q.pts.length===8)){g.strokeStyle=Z.leaf;g.lineWidth=12;path(p.pts);g.stroke();}
 // The putti in shade lines (c2): folds in the hip drape, curls on the crown, and (wave 11, S5 item 1: "a defined belly and thighs") the
 // crease under the chest, the navel, and the line where each thigh meets the belly. In each putto's frame (x out, o up), as the parts.
 g.strokeStyle=Z.rim;g.lineCap='round';
 for(const c of FRIEZE_PUTTI){const k=FRIEZE_PUTTO_SCALE,x=(lx:number)=>X(friezePuttoAt(c,lx,.3)[0]),y=(o:number)=>Yc(friezePuttoAt(c,0,o)[1]),line=(w:number,pts:readonly (readonly [number,number])[]):void=>{g.lineWidth=w;g.beginPath();pts.forEach(([lx,o],i)=>i?g.lineTo(x(lx),y(o)):g.moveTo(x(lx),y(o)));g.stroke();};
  // Wave 30 (station baselines 4a847bfc s1/s2 S5 1: "blocky ... c2 shows smooth shading"; own hall2 capture: at native size these
  // lines broke each figure into dark specks): the drape folds, chest crease, navel and thigh lines are gone (WAVERLEY_W30_FRIEZE.lines
  // false); the round shading of each part carries the form. The curls' arcs stay.
  if(WAVERLEY_W30_FRIEZE.lines){for(const d of [-.045,0,.045])line(4,[[d-.004,.632-.45*(d+.045)*.4],[d+.012,.585-.45*(d+.045)*.4]]);
  line(4,[[.064,.565],[.08,.52]]);
  line(4,[[-.05,.79],[.0,.776],[.05,.79]]);
  line(3,[[.006,.695],[.006,.705]]);
  line(3,[[-.07,.655],[-.03,.615]]);line(3,[[.074,.64],[.035,.6]]);}
  g.lineWidth=4;for(const d of [-.042,-.012,.018]){g.beginPath();g.arc(x(d),y(.975),6*k,Math.PI*.1,Math.PI*.9);g.stroke();}}
 g.restore();
 // Wave 23: the streamers' carrier (WAVERLEY_W23_FRIEZE): the ground, its shade under the cornice and the figures' cast shadows, as the
 // figures' rows give the ground they now hide, and the painted streamers (bookingHallStreamers) modelled as the built ribbons are, each
 // over its darker copy - every colour divided by the carrier's vertex colour, so carrier x map is the paint itself.
 {const K=WAVERLEY_W23_FRIEZE,[k0,k1]=K.rows,Yk=(o:number)=>k1+(k0-k1)*(o-.3)/.85,V=new THREE.Color(K.carrier),[p0,p1]=K.pad;
  const css=(col:THREE.Color,mod?:string):string=>{const m=mod?new THREE.Color(mod):new THREE.Color(1,1,1);return new THREE.Color(Math.min(1,col.r*m.r/V.r),Math.min(1,col.g*m.g/V.g),Math.min(1,col.b*m.b/V.b)).getStyle();};
  const pathK=(pts:readonly [number,number][],df=0,dO=0)=>{g.beginPath();pts.forEach(([f,o],i)=>i?g.lineTo(X(f+df),Yk(o+dO)):g.moveTo(X(f+df),Yk(o+dO)));g.closePath();};
  const P=WAVERLEY_HALL_PAINT,ground=new THREE.Color(P.drumFrieze),gilt=new THREE.Color(P.gilt);
  g.fillStyle=css(ground);g.fillRect(0,p0,S,p1-p0);
  const gk=g.createLinearGradient(0,Yk(1.15),0,Yk(.3));gk.addColorStop(0,`rgba(0,0,0,${1-Z.cornice})`);gk.addColorStop(.16,'rgba(0,0,0,0)');gk.addColorStop(.9,'rgba(0,0,0,0)');gk.addColorStop(1,'rgba(0,0,0,.1)');
  g.fillStyle=gk;g.fillRect(0,p0,S,p1-p0);
  const painted=bookingHallStreamers(),cast=(list:readonly BookingHallFriezePart[]):void=>{g.save();if('filter' in g)g.filter=`blur(${Z.castBlur}px)`;g.fillStyle=`rgba(0,0,0,${WAVERLEY_W43_HALL.cast})`;for(const q of list){pathK(q.pts,-2*rf,-2*ro);g.fill();}g.restore();};
  cast(painted);
  // (Wave 27: the painted streamers' hard darker copy, the gilt shade times Z.rim dropped rf, ro, is gone; the soft cast above stays.)
  for(const q of painted){const xs=q.pts.map(([f])=>X(f)),ys=q.pts.map(([,o])=>Yk(o)),cx=(Math.min(...xs)+Math.max(...xs))/2,cy=(Math.min(...ys)+Math.max(...ys))/2;
   const w=Math.max(...xs)-Math.min(...xs),h=Math.max(...ys)-Math.min(...ys),R=Math.max(w,h)/2;let fill:CanvasGradient;
   if(q.pts.length>4){fill=g.createRadialGradient(cx+.25*w,cy-.25*h,R*.1,cx,cy,R*1.05);fill.addColorStop(0,css(gilt,Z.lit));fill.addColorStop(.6,css(gilt,Z.mid));fill.addColorStop(1,css(gilt,Z.rim));}
   else{const [a,b]=[q.pts[0]!,q.pts[1]!],len=Math.hypot(X(b[0])-X(a[0]),Yk(b[1])-Yk(a[1]))||1,nx=-(Yk(b[1])-Yk(a[1]))/len,ny=(X(b[0])-X(a[0]))/len,sg=nx-ny>=0?1:-1,half=Math.min(w,h,R)/2+2;
    fill=g.createLinearGradient(cx-sg*nx*half,cy-sg*ny*half,cx+sg*nx*half,cy+sg*ny*half);fill.addColorStop(0,css(gilt,Z.rim));fill.addColorStop(.55,css(gilt,Z.mid));fill.addColorStop(1,css(gilt,Z.lit));}
   g.fillStyle=fill;pathK(q.pts);g.fill();}
  cast(relief);}
 const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=8;friezeMap=t;return t;
}
