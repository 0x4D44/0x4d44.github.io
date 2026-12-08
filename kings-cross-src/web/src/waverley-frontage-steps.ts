// W2 frontage: the Waverley Steps, from Princes Street down between the Balmoral (east) and Princes Mall (west) to the station.
// Plan: the OSM steps cover, way/577519823 (building=roof; ODbL), unchanged; the flights, landings and cover stand inside it.
// Form: R-wv1-d2 (wv1-d2-waverley-steps-escalator-2013.jpg, M J Richardson, CC BY-SA 2.0): stone stair flights with escalators
// beside them, glass-and-steel balustrades, under a glazed canopy carried on white tubular-steel "trees". Covered escalators fitted
// 2012-14 (Wikipedia, in refs/waverley/DIMENSIONS.md).
// ASSUMED: the stair dimensions follow the public-stair limits of the UK building regulations (rise 170 mm, going 300 mm, at most 12
// risers to a flight: Approved Document K, table 1.1 and para 1.14; Scottish Technical Handbook 4.3 is alike), landings at least
// 1.8 m; the stair sits on the ground under it (never below the scene's ground anywhere across the strip), so its flights fall where
// the ground falls; stairs either side and the pair of escalators in the middle (two 1.1 m units on the 6.3 m strip) (R-wv1-d2: the escalators run down the middle with
// a stair flight each side); the canopy 4.5 m over the highest tread within 8 m, a shallow barrel across the strip (R-wv2-b3: curved
// glass), trees on every second landing below the head, paint and glass tones.
// The mall's side: R-wv1-d2 shows the mall's clad wall rising from the steps to the canopy along the edge the cover shares with the mall's
// OSM outline (relation/1113940). ASSUMED: the wall stands in the cover's west 3% (about 0.2 m), its 1.2 m panels and their warm
// timber-like tones (read off the photo; no brand or sign is drawn), and a stone plinth along either edge wherever the scene's ground,
// which rounds the cutting off, would stand above a tread (the plinth tops it by 5 cm). The city drape (lifted 0.25 m) is cut out over
// the cover (waverley-city.ts), so it never lies over the treads.
import type {Pt} from '../../core/geo.ts';
import type {Terrain} from '../../core/terrain.ts';
import type {Batch,Rgb,V3} from './materials.ts';
import {rgb} from './materials.ts';
import {bridgeFrame} from './waverley-frontage-bridges.ts';
import {obox,unit} from './waverley-frontage-mesh.ts';
import {STEPS_POOL_DIM,stepsTreeAlong} from './waverley-night.ts';
import {ESC_SIDE_W45,GALLERY_W45,ROOF_STEEL_W45,STEPS_FRAMING_W45} from './waverley-steps-w45.ts';
import {DOOR_LEAF_W47,SHOP_ROW_W47,STRUT_SHADE_W47} from './waverley-stepsdoor-w47.ts';
import {STEPS_SHADE_W48} from './waverley-stepsshade-w48.ts';
import {DOOR_PULL_W46,DOOR_STANDOFF_W46,DOOR_W46,ESC_BANDS_W46,GALLERY_W46,HEAD_TIE_NIGHT_W46,PANE_BARS_W46,PAVING_JOINT_W46,STEPS_FRAMING_W46} from './waverley-stepsfit-w46.ts';

/** Wave 10 (frontage baseline 9ae434f3, F5 item 2: from the frozen head eye the middle pair hid under its middle balustrade; R-wv1-d2
 *  shows two escalators either side of a stair run): across the 6.3 m strip a stair each side, an escalator (1.0 m), a middle stair
 *  (1.1 m), an escalator and the far stair (was a stair each side of a middle pair, stairs [.03,.31] and [.69,.97], units .33-.67).
 *  ASSUMED widths, read off the photo's proportions. */
/** Wave 13 (F5 item 2, both scorers on 30f13284: many thin upward-fanning branches under a flat grid; R-wv1-d2 shows fewer, heavier
 *  forks under transverse beams and a ridged glazed roof): the roof's ridge 1.6 m over the eave (was 0.7, a 27 degree pitch on the 6.3 m
 *  strip) and the trunk 0.26 m (was 0.22). ASSUMED, read off the photo. */
/** Wave 13 pass 2 (the w13 steps scorer, R-wv1-d2: two escalators side by side sharing a centre balustrade, a wide open stair to their
 *  east on thin steel handrails; the old layout read as a stair dressed in escalator balustrades): a narrow stair by the mall's wall,
 *  the twin units (1.0 m each, 0.13 m apart under their shared balustrade), and the wide stair to the hotel's wall (was stair, unit,
 *  middle stair, unit, stair). ASSUMED widths, read off the photo. */
/** Wave 14 (F5 item 1, both scorers on 7f37b527: the trees read as thin two-arm Y forks; R-wv1-d2 has thick trunks): the trunk 0.32 m
 *  (was 0.26). ASSUMED, read off the photo. */
/** Wave 15 (F5 item 1, both frontage scorers on 55ec11cb: x 340-800, y 0-300 of wv-waverley-steps, triangular trusses with the station
 *  roof showing through; R-wv1-d2 shows flat transverse beams under a nearly flat glazed roof): the ridge 0.3 m over the eave (was 1.6,
 *  a 5 degree fall to the gutters), so the knots' rafter pairs and the mid-bay ties read as level beams. ASSUMED, read off the photo. */
/** Wave 19 (F5 item 1, both frontage scorers on 7a84404b: x 100-760, y 0-540 of wv-waverley-steps, thick tubes branching low; R-wv1-d2
 *  shows slender trunks branching higher): the trunk 0.25 m (was 0.32). ASSUMED, read off the photo (its near trunk about 0.9 of the
 *  frame's width-share of ours). */
export const WAVERLEY_STEPS={rise:.17,going:.3,flight:12,landing:1.8,clearance:4.5,stairs:[[.03,.17],[.55,.97]] as const,escalator:[[.185,.35],[.37,.535]] as const,tree:.25,barrel:.3} as const;
/** wave 13 pass 2: the wide stair's centre handrail line (t), on thin steel posts */
export const WIDE_STAIR_RAIL=.76;
/** Wave 13 (F5 item 2): the roof's transverse members. A horizontal tie `tie` m deep across the strip at the eave mid-bay (the trees'
 *  arms meet them), a pitched rafter pair at each knot; a pane bar down every `strips`th of the glass (was every 16th) and across every
 *  0.5 m; the trees' four arms `arm` of the trunk's radius, no twigs (were six arms and four twigs). ASSUMED. */
/** Wave 14 (F5 item 1): the arms 0.85 of the trunk (was 0.8), forking at `fork` of the way up (was 0.5), the pair to the tie behind
 *  splayed `splay[0]` of the width either side and the pair ahead `splay[1]` (were both 0.36), so from the head eye the four arms read
 *  apart, not as one Y. ASSUMED. */
/** Wave 19 (F5 item 1): the arms 0.72 of the trunk (was 0.85) and the fork 0.62 of the way up (was 0.42), so the slimmer trunk runs
 *  high before it branches (R-wv1-d2). ASSUMED. */
export const STEPS_ROOF={tie:.36,strips:8,arm:.72,armSides:8,fork:.62,splay:[.4,.2] as const} as const;
/** Wave 14 (F5 item 1, both scorers: R-wv1-d2 has a near tree at the head landing's left edge): a tree on the head landing by the
 *  hotel's side, `s` m down the strip and at `t` across (east of the units' heads, clear of the eye's view down them), its four arms up
 *  to the first two ties, `reach` across at each (t). ASSUMED, read off the photo. */
/** Wave 21 (F5 item 2, both frontage scorers on 8987e54d: x 100-240, y 0-530 of wv-waverley-steps, the near trunk thicker than
 *  R-wv1-d2's, its branch ends plain): the near tree's own trunk radius `r` m (was WAVERLEY_STEPS.tree, 0.25; the photo's near trunk
 *  about 0.75 of ours across the frame), and its junction fittings `fit` times TREE_FITTINGS' size, so each arm's end carries a
 *  readable cluster of cans and a camera from the head eye. ASSUMED, read off the photo. */
/** Wave 22 (F5 item 3, the s2 frontage scorer on d2579a64: still thicker than R-wv1-d2's): `r` 0.15 m (was 0.19). ASSUMED, read off the photo. */
export const NEAR_TREE={s:4.85,t:.78,reach:[[.6,.96],[.66,.95]] as const,r:.15,fit:1.35} as const;
/** Wave 21 (F5 item 1, both frontage scorers on 8987e54d: x 410-770, y 350-500 of wv-waverley-steps, heavy black loops; R-wv1-d2
 *  shows slim rails over glass panels): the escalator handrail `rail` m in radius on the runs and round the newel (was 0.035 and
 *  0.03), black rubber (STEPS_COLOURS.handrail; pass 2: p1's satin stainless was wave 19's reversal), in the wall's mesh with the decking, and each balustrade pane drawn
 *  `layers` times 12 mm apart (was twice), so the side panel reads as tinted glass under the rail. ASSUMED. */
export const BALUSTRADE={rail:.02,layers:3} as const;
/** wave 14 pass 3: the near tree's facets turned into the covered run and toward the hotel's wall in shade: `w` (across toward the hotel,
 *  along down the run), linear colour factor `dark` (see waverleySteps). ASSUMED. */
export const NEAR_SHADE={w:[.55,.83] as const,from:-.3,to:0,dark:.4} as const;
/** Wave 22 pass 3 (F5 item 3; the w22 steps p2 scorer: pass 2's fill made the near trunk one flat value across its width, a cut-out
 *  strip beside the shaded far columns): no fill and no tint; the near trunk is the trees' one white, shaded round as the far columns
 *  are (about 160,160,164 lit to 100,108,125 shaded by day, MEASURED on BASE), its foot and shaft one tube material. */
/** Wave 14 (F5 night, s1 on 7f37b527: the steel trees navy and unlit): the trees' white steel in the wall's mesh, its pool depth `top`
 *  at the arms' tops (gain about 0.27; pass 2, 0.37 read cream) to `foot` at the floor (about 0.17), as lit by the canopy lamps. ASSUMED. Night only. */
/** Pass 2 (the w14 steps p1 scorer: every tree the same cream near to far, washed rather than lit; the near tree at the mall gap the
 *  brightest thing on the mall block from wv-balmoral-east-end): each tree keeps `fill[0]` of the wall's share of the scene's light at the
 *  near tree falling to `fill[1]` over `fade` m down the strip, and its pool `deeper` per metre down, so the far trees fall off; `turn` from
 *  1.4, so the faces along the strip fall further off the pool's peak and a trunk reads round; `foot` 13 (was 10.5, gain about 0.1 at the
 *  floor), so the near trunk's foot, all wv-balmoral-east-end sees of it past the hotel, dims (p2b: 175,158,129 there) (ASSUMED). */
export const TREE_NIGHT={top:7.5,foot:13,turn:1.8,fill:[.55,.2] as const,fade:50,deeper:.05} as const;
/** Wave 14 (F5 night, s1 on 7f37b527: the walls a flat warm fill with no visible source): the canopy lamps' fittings glow at this pool
 *  depth (gain about 0.9; pass 3: 1.2 read as a white blob from the east end); the hotel's face down the run takes the run's
 *  pools with depth `SKIN_NIGHT[0]` plus `SKIN_NIGHT[1]` times its metres under the eave (pass 3: from 2, so its
 *  top under a lamp peaks about 1.0, not 1.7, which read near white) (was the entrance's scallops), so it falls off down the wall; the head's
 *  screen glass and mullions at `SCREEN_NIGHT` (gain about 0.12; wv-balmoral-east-end saw a pale rim, x 1033-1045, y 657-667).
 *  ASSUMED. Night only: the day never reads the pool. */
export const FITTING_NIGHT=2.5,SKIN_NIGHT=[2,1.8] as const,SCREEN_NIGHT=11.5;
/** wave 15 (F5 item 6, the w14 steps p3 scorer: wv-balmoral-east-end at night, x 990-996, y 655-658, a near-white 7 x 4 px glint, the
 *  head's first fittings at s 2 and 6 seen through the gap): fittings under the head's screen glass, out of the head eye's frame, glow
 *  at this depth (gain about 0.37, was FITTING_NIGHT's 0.9; p1d's 4, gain 0.6, still drew 231,219,197 there) to `FITTING_HEAD_NIGHT.to` m
 *  down the strip. ASSUMED. Night only. */
export const FITTING_HEAD_NIGHT={depth:6,to:8} as const;
/** each escalator's well, from the stair before it to the stair after it, its balustrades midway in the gaps */
// (wave 13 pass 2: the well runs from stair to stair, round both units when they stand side by side; each balustrade midway to its
// neighbour, stair or unit, so side-by-side units share one)
const escWell=(u:readonly [number,number])=>{const S=WAVERLEY_STEPS.stairs,E=WAVERLEY_STEPS.escalator,a=S.filter(x=>x[1]<=u[0]+1e-9).at(-1)![1],b=S.find(x=>x[0]>=u[1]-1e-9)![0];
 const pe=Math.max(a,...E.filter(x=>x[1]<=u[0]+1e-9).map(x=>x[1])),ne=Math.min(b,...E.filter(x=>x[0]>=u[1]-1e-9).map(x=>x[0]));return {a,b,left:(pe+u[0])/2,right:(u[1]+ne)/2,leftShared:pe>a,rightShared:ne<b};};
/** the strip's t ranges outside every escalator, within the edge bands (the slab beside and between the units' wells) */
const besideUnits=():[number,number][]=>{const out:[number,number][]=[];let t=.03;for(const [a,b] of WAVERLEY_STEPS.escalator){if(a>t+1e-9)out.push([t,a]);t=b;}if(t<.97)out.push([t,.97]);return out;};
/** wave 10: the balustrades' places across the strip (t), west to east, one either side of each unit */
export const ESC_BALUSTRADES=[...new Set(WAVERLEY_STEPS.escalator.flatMap(u=>{const W=escWell(u);return [W.left,W.right].map(v=>+v.toFixed(6));}))];
export const STEPS_COLOURS={stone:0x8c8a86,nosing:0xd9b21a,escalator:0x3b3d40,steel:0xb9bec2,/** wave 6: the escalator handrail a dark grey rubber with a sheen, round (the scorer: the near rail read as a black band; R-wv1-d2's
  *  rails read dark grey; ASSUMED tone). Wave 19 pass 2 (the w19 steps p1 scorer: R-wv1-d2's loops are black rubber over stainless
  *  cladding and decking; pass 1's silver loops had the materials the wrong way round): black rubber again, a shade darker than wave 6's
  *  0x4b4f53 (kept as `escRiser`, the units' step risers); the stainless is the decking and the units' skirts, lit warm at night
  *  (DECK_NIGHT). ASSUMED tone. *//** Wave 21 (F5 item 1, BALUSTRADE): slim (0.02 m), the same
  *  black rubber (pass 2, the w21 steps p1 scorer: R-wv1-d2's loops are black rubber; p1's stainless was wave 19's reversal again) */handrail:0x3a3d40,escRiser:0x4b4f53,/** wave 22 (F5 item 3, the s2 frontage scorer on d2579a64: x 100-240, y 0-530 of wv-waverley-steps, the near trunk lavender-grey where
  *  R-wv1-d2's are white-silver): pass 2: kept, 0xdfe2e2 (p1's warmer 0xe6e5e0 withdrawn) */tree:0xdfe2e2,mullion:0xc9cdcf,
 /** the mall's side (R-wv1-d2): warm timber panels of varying tone with dark vertical joints, a grey coping, a pale glazed band (a dark
  *  one read as a black stripe the photo does not show); tones ASSUMED */
 /** Wave 36 (F5, both frontage scorers on a0968d69: wv-waverley-steps x 660-935 y 110-530, the timber almost one colour, MEASURED
  *  p10-p90 luma 109-112 a column there; R-wv1-d2's panels, MEASURED in memory at x 990-1230 y 300-900, run column medians 85-106
  *  luma, yellow-tan (h about 49) to red-brown (h about 27), duller than ours): four tones l 0.47-0.59, s 0.28-0.36, h 27-38 (were
  *  l 0.50-0.59, s 0.34-0.43, h 28-29). ASSUMED tones. */
 cladding:[0xb0936d,0xa1754f,0xb49e79,0xad7b52] as const,joint:0x4a3628,coping:0xa7a9a5,glazing:0x9fb3b2,
 /** the head's glazed screen (R-wv2-b3): tinted glass, darker low and catching the sky high, so it reads as glass and hides the terrace */
 screen:[0x4c5c5e,0x7d9497] as const,
 /** the stair: risers a shade darker than the treads, a pale nosing on every step (ASSUMED) */
 riser:0x6d6b67,stepNosing:0x56534e,
 /** the canopy lamps under the eave (ASSUMED) */lamp:0xe8e4d8,
 /** the escalator newels: brushed stainless, a mid grey so they read as steel, not white hoops (wave 4; ASSUMED) */newel:0x9ea4a9,
 /** wave 4 (R-wv1-d2): the escalator steps, grooved aluminium with a yellow front edge, and the stainless comb plates (ASSUMED tones) */
 escStep:0x5f6266,escEdge:0xc9a227,// pass 2d: the step a mid stainless, about 150 lit (0x80858a lit 162)
 /** wave 5 (R-wv1-d2): the comb plates ribbed steel, toned down from cream (they rendered 220,213,190; the photo's plate zone reads
  *  about 155,156,144; pass 1 of wave 5 at 0x928f76 rendered 181,175,148, so the lit plate runs about 1.24 times its hex), with darker seams between plates and faint ribs (MEASURED off the photo in memory; tones ASSUMED) */
 comb:0x7d8073,combSeam:0x5f6158,combRib:0x86897b,
 /** wave 5 (R-wv1-d2): the escalator heads, a stainless plinth at each outer newel's foot with a green (way in) or red (no entry)
  *  indicator; which unit runs down is ASSUMED */
 lampGo:0x2fd06a,lampStop:0xd8503e,// pass 2d: the red less pure (0xe0342c clipped its red channel at night)
 /** wave 4 (R-wv1-d2): the east wall down the cutting, pale buff ashlar with darker joints, shopfronts at its foot (dark glass in a
  *  warm painted frame) and windows above (ASSUMED tones; no sign or brand) */
 ashlar:0xcbb994,ashlarJoint:0xb2a283,shopGlass:0x2f3639,
 /** wave 5 pass 2 (R-wv1-d2): the lit shop interiors behind the glass, warm orange low, paler high (ASSUMED) */shopLit:[0xdc8a45,0xf2c486] as const,/** (wave 21, F5 item 3, both frontage scorers on 8987e54d: x 300-560,
  *  y 350-470, the lower walk's shopfronts only hinted; R-wv1-d2 shows a clear lit gallery: a brighter interior, was 0xc9783a, 0xe0a565) *//** wave 19 (F5 item 3, s2 on 7a84404b: x 300-560, y 350-470 of wv-waverley-steps, the
  *  shopfronts only hinted; R-wv1-d2's are framed in bright orange): a brighter orange (was 0xa8602e). ASSUMED tone. Wave 22 (F5 item 4): darker and more saturated (was 0xcf7428), apart from the lit panes' orange. */shopFrame:0xd0600f,window:0x3a3f42,
 /** wave 4 (R-wv1-d2): the mall entrance at the head, a dark doorway under a pale lit fascia with a deep pink trim (ASSUMED; no lettering) */
 door:0x262d2f,/** wave 10 (frontage baseline 9ae434f3, defect: the doorway a flat black void at x 1060-1280 of wv-waverley-steps; R-wv2-b3 shows
  *  the mall's lit lobby through its glass doors, a dark mat, a pale tiled floor and pale lit walls): seen through the glass, bottom up,
  *  the mat, the floor, the lit back wall and the ceiling, the bands where the frozen head eye (1.6 m up, about 3 m off the door) sees a
  *  lobby 3 m deep and 3 m high meet the door's plane (ASSUMED depth, height and tones) */lobby:[0x2e2c2a,0x6f6a62,0x7d7972,0x4a4743] as const,/** (wave 21, F5 item 4: the lobby
  *  dimmer, so the doorway reads dark beside the lit column; was 0x3e3c3a, 0xbdb6a8, 0xd2cfc6, 0x6a6660) *//** pass 2 (w10s1 capture: the bands read as a beige wall): an inner doorway in the back wall, a light strip at the ceiling line (ASSUMED) */lobbyInner:0x837f77,lobbyLight:0xf2eee4,
 entranceClad:0xb3b5b1,/** Wave 21 (F5 item 4, both frontage scorers on 8987e54d: x 900-1280, y 90-700 of wv-waverley-steps,
  *  pale grey door frames; R-wv1-d2 shows a dark doorway beside a lit sign column): the entrance's jambs, heads, bars and kick plates in
  *  a dark bronze (were STEPS_COLOURS.steel). ASSUMED tone. */doorFrame:0x5e5248,/* (pass 2: 0x3b3631 read as heavy black slabs) */entranceTones:[0xa6a7a2,0xbdb9b0] as const,
 /** wave 5 (R-wv1-d2): the slabs darker (they rendered 120,117,113; the photo's slabs read about 87,91,92; MEASURED in memory) */
 /** wave 14 (F5 item 3, both scorers on 7f37b527: the landing a flat dark field, 79,80,79 at y 480-800 of wv-waverley-steps; R-wv1-d2's
  *  near slabs read 87,91,93, MEASURED in memory): a shade lighter and cooler (was 0x4a4c4d), and the head landing's slabs in four
  *  tones about it (`slabs`, ASSUMED; pass 2: within 4 levels, as the pools over them blend
  *  the tones of the slabs under their corners, and wider steps read as smudges by day) */
 /** wave 15 (F5 item 5, the w14 steps p3 scorer: one hard-edged darker slab, x 780-990, y 530-602 of wv-waverley-steps, 96 on 104-107,
  *  read as a decal): six tones one hex level apart about the paving (was four, the darkest three under it), so every slab varies a
  *  little and none stands alone (ASSUMED) */
 paving:0x56595c,slabs:[0x54575a,0x56595c,0x585b5e,0x55585b,0x595c5f,0x575a5d] as const,/** wave 46 (F5, s1 on 39c3e14a: x 0-1280 y 520-800, the grout heavy and black): a shade under the slabs (was 0x3c3f41; ASSUMED) */pavingJoint:0x494c4f,
 /** wave 14 (F5 item 3, R-wv1-d2: a pale yellow band at the stair's and the units' heads): the hazard-warning paving (ASSUMED tone) */
 tactile:0xa99d68,
 /** wave 14 (F5 item 5, s1 on 7f37b527: under the head canopy from wv-balmoral-east-end the east cheek a flat grey block; R-wv2-b3
  *  shows the head's base clad, stainless over grey granite): its outer faces in stainless panels with dark joints over a granite
  *  plinth, a stainless rail along its top (ASSUMED tones) */
 cladSteel:0xa3a8ab,cladGranite:0x5d5e60,cladJoint:0x3d4043,fascia:0xe4e2da,trim:0xa8466f,/** wave 5 pass 2: the sign column's backlit panel (ASSUMED) */signGreen:0xe8f3dc,signEdge:0xc2d8b0,/** (wave 21, F5 item 4: a near-white backlit face with a green cast, its normal
  *  tipped to the light as the light-box's, was 0xcfe6b4 on the wall's normal) */
 /** wave 5 (R-wv1-d2): the entrance storey's steps face in warm timber panels, darker and duller than the run's (the photo's near wall
  *  reads about 101,84,69 against the grey tile it replaces; this face sits in shade, where pass 1's 0x8a735e rendered 82,61,46, too
  *  dark and red; ASSUMED tones), a glazed sidelight beside the door. (Wave 6 keeps it: R-wv2-b3's stone and stainless portal is the
  *  fan canopy's fascia and piers at the head's front, fanCanopy) */
 /** wave 24 (F5, frontage baseline 915006f2 s1: wv-waverley-steps x 750-940 y 100-450 darker brown than R-wv1-d2's orange-tan panels,
  *  MEASURED median 119,99,80 there): warmer and lighter orange-tan (were 0xa8937c, 0x9c8873, 0xb09b83, 0xa18c76), still under wave 5's
  *  lightness bound (0.62; ASSUMED tones) */
 /** Wave 36 (F5, as `cladding`): the four tones spread in lightness and hue, l 0.48-0.60, h 28-35 (were l 0.57-0.61, h 29-30), each
  *  panel a distinct board, the darker ones yellower (p2: a dark red-brown at h 27 rendered 127,76,40, redder than the photo's
  *  darker boards, about 116,91,68); s held at 0.40, the wave 24 pin's floor (the photo's panels read about 0.2-0.3). ASSUMED tones. */
 headTimber:[0xc29670,0xb5894f,0xbc9061,0xac8249] as const,headJoint:0x4a3a2e,
 /** wave 6 (R-wv2-b3): the head canopy's fanned glass ribs and point fixings (stainless) and its wavy stone fascia (ASSUMED tones) */
 fin:0x86a3a2,/** wave 12 (FAN): the ribs a glass-green steel (was pale 0xb4babd), so the fan reads as teal blades, not a pale lattice (ASSUMED) */fixing:0xd6dadc,/** wave 7 pass 2: grey stone, not buff. Wave 10 (F5 item 1: from the east end the fan read as a wavy steel frame): pale smooth stone, as R-wv2-b3's fascia (was 0xa9a69f, which read as steel; ASSUMED) */fanFascia:0xc9c5bc,/** wave 9 (frontage baseline 06b3b692, F5 item 2: the steps roof steel near-black, median 92,99,103 at x 230-800, y 0-130 of
  *  wv-waverley-steps, MEASURED; R-wv1-d2 shows it pale grey): the bays behind the fan a pale grey (pass 1's 0xa2a8ac lifted it only
  *  to 105,109,116), still a step under the mullions'
  *  near-white (`mullion`) so the fan's glass keeps a frame to read against from the east end. ASSUMED tone. */headSteel:0xb4babe,
 /** wave 7 (R-wv2-b3): the fan's blades, pale aqua glass in two tones, their thick edges green, and the portal's grey stone (ASSUMED) */
 /** wave 10: teal, R-wv2-b3's glass from below reads about 105,152,154 (MEASURED in memory); the pale 0xc9efe7/0xa8ddd2 read as a white lattice from the east end */fanGlass:[0x7fbab8,0x68a4a5] as const,fanEdge:0x4f9486,/** wave 10 (F5 item 1: from the east end the piers read as the legs of a steel frame): pale stone with the fascia (was 0x8f8c86; ASSUMED) */portalStone:0x6f7376,/** wave 12: dark stainless-cased (was pale stone 0xbdb9b0; FAN) */portalTones:[0x77736c] as const/** (wave 21, F5 item 4: darker, was 0x96938c) */,portalBand:0x2e3236,lightBox:0xeeebe2,/** wave 7 pass 2 (R-wv1-d2): the far end's green-tinted glazed screen (ASSUMED tones) *//** wave 22 (F5 item 2, the s2 frontage scorer on d2579a64: R-wv1-d2's green-glazed lower screen reads pale, about 139,150,142 high and
  *  84,97,87 low; ours MEASURED 100,124,113 and 77,105,92 at x 640-665, y 430-470 of wv-waverley-steps): paler and greyer (was
  *  0x86ab9c, 0x9fc2b4; ASSUMED) */endScreen:[0xa3bfb1,0xcfe2d8] as const,
 /** wave 6 (R-wv1-d2, F6): the hotel's face down the steps under the canopy, pale buff rusticated ashlar with deep channelled joints,
  *  tall windows in pale surrounds (ASSUMED tones; the photo's stone reads about 200,190,165 in sun) */
 /** wave 10 (frontage baseline 9ae434f3, F6 item 2: the wall read pale cream, rendered median 181,172,150 at x 0-520, y 0-500 of
  *  wv-waverley-steps, where R-wv1-d2's wall reads grey-buff, median about 147,145,136 with R-B near 11; MEASURED in memory): the stone
  *  greyer and darker (was 0xd9cba8; joints, arris and surrounds with it). ASSUMED tones. */
 skin:0xbdb6a4,/** wave 28 (STEPS_RUSTICATION): a deep shadow, was 0x847d6c */skinJoint:0x6a6356,/** wave 7: the lit top edge of each block (ASSUMED) */skinArris:0xcfcabb,skinSurround:0xc9c4b5,skinGlass:[0x2c3335,0x4d5a5e] as const,skinBar:0xcfc9b8,
 /** wave 5 (R-wv1-d2): the east wall's coping, and a blank sign band over each shopfront (no lettering, no brand; ASSUMED tones) */
 liningCoping:0xd9cdb0,/** wave 19 (F5 item 3): the band the shopfronts' orange, its blank panel blue (R-wv1-d2: orange fascias carrying a
  *  blue sign; was a navy band on a pale panel, which read as a dark line over the landing's edge from the head eye; no lettering, no
  *  brand; ASSUMED tones) */signBand:0xc86c26,signPanel:0x2f5584,
 /** wave 5: the tree's foot stands on a stone base (ASSUMED) */treeBase:0x9a9893} as const;
/** Wave 28 (F5, the brief's item 4: the hotel's face down the steps, wv-waverley-steps x 0-520 y 0-460, read flat stone, its 0.08 m
 *  joints thin lines (MEASURED 102,95,81 on the stone's 160,154,143, 3 px); R-wv1-d2 shows deep rustication, dark channels with strong
 *  shadow): each course's channel `channel` m either side of the course line (0.12 m, was 0.08) in STEPS_COLOURS.skinJoint, now a deep
 *  shadow, its lit arris `arris` m under it, the lower block's top edge catching the light (pass 2, landing scorer: so the channels read
 *  as cut stone, not bands; wave 7 had it over), the perpends `perpend` m either side (was 0.03).
 *  ASSUMED sizes and tone. */
export const STEPS_RUSTICATION={channel:.06,arris:.05,perpend:.04} as const;
/** The mall's wall along the steps: its share of the strip's width (from the west edge) and its panel width; the trees' facets. */
export const STEPS_WALL={share:.03,/** wave 4: the timber storey round the mall entrance over the head, m over the terrace (ASSUMED) */entranceStorey:2.9,panel:1.2,treeSides:10,/** the head's glazed run, where the timber stops at the terrace (ASSUMED) */headGlass:11,/** wave 7 pass 2: the canopy bays behind the fan framed in dark steel (ASSUMED) */darkBays:2} as const;// (s 0-10.4 is in plain sight of Princes Street past the hotel's north-west corner)
const C=(h:number):Rgb=>rgb(h);
/** the escalator newel's radius (wave 4, ASSUMED) and the canopy's pane module: bars every 1 m along and in each of the barrel's 8 strips
 *  across (R-wv1-d2: a dense pane grid, ASSUMED module) */
const NEWEL_R=.18,PANE=.5;
/** Wave 14 (F5 item 2, both scorers on 7f37b527: the escalator newels flat grey boxes; R-wv1-d2 shows glass balustrades with rounded
 *  black handrails): the newel a glass half-disc in the balustrade's glass, its handrail looping the whole way round it, on a low
 *  stainless plinth `NEWEL_PLINTH` m high (was a 0.66 m steel pedestal), glass between them. ASSUMED. */
export const NEWEL_PLINTH=.16;// wave 6: bars every 0.5 m along (was 1 m; R-wv1-d2's grid is dense)
/** wave 15: the lining's lit shop glass, its normal's upward tip (the skin's, see waverleySteps) */
export const SHOP_LIT_TIP=.55;
/** wave 21: the lowest lining window of a column, its sill within this many m of the run's foot are lit shop windows (the lower walk's gallery; ASSUMED) */
export const GALLERY_LIT=3.5;
/** wave 22: the share of a lit shop pane's height, from its top, drawn as dark reflecting glass (ASSUMED) */
export const SHOP_HEAD=.22;
/** wave 15: the steps roof's panes, drawn this many times 2 cm apart (pass 1's two still showed the station roof through; four cost the panorama 0.5k triangles over the allocation; ASSUMED) */
export const ROOF_LAYERS=3;
/** wave 5: the level run at the head of each escalator before it drops (two 0.3 m steps; ASSUMED) */
export const ESC_FLAT=.4;
/** wave 5 pass 2: each escalator's head sits ESC_HEAD m up the landing from the stair's first riser and the unit falls at ESC_PITCH,
 *  reaching the foot level before the stair does (a level run there). From the frozen head-landing eye (1.6 m over the landing at s 0.3)
 *  the edge of the first unit's level run is then seen 37 degrees down, steeper than the 30 degree incline, so its descending treads and
 *  skirts are in sight; at the stair's line (34 degrees, starting at the riser) they were edge-on. ASSUMED: one level step (0.4 m, at least one step's going), 30
 *  degrees (the usual escalator pitch). */
export const ESC_HEAD=1,ESC_PITCH=30;
/** wave 5 pass 2c: the indicator lamps sit in the pedestal's top this far behind the unit's head (ASSUMED) */
/** wave 13: the lamp 2.5 cm in radius (was 1.5): the units' heads now stand 5.5 m off the head eye, where 1.5 cm drew 4 px (ASSUMED) */
export const INDICATOR_BACK=.12,INDICATOR_R=.025,/** the lamps' night pool depth: dimmer than the fascia's 3.2, so the red keeps some green and blue and peaks near 240 (ASSUMED) */INDICATOR_DEPTH=4.4;
/** wave 10: the lobby's bands seen through the door, m over the head landing: the mat's edge, the back wall's foot, the ceiling's line
 *  (the head eye, 1.6 m up and about 3 m off the door, sees a 3 m deep, 3 m high lobby's floor line at 0.8 m and its ceiling at 2.3 m; ASSUMED) */
export const LOBBY_BANDS=[.3,.85,2.3] as const;
/** wave 10 (night, the fascia flat and bright): the light-box's night grade, as pool coordinates per vertex: `along` off the pool's peak
 *  by up to `spread` toward either end, the depth `top` at its top falling to `top + fall` at its foot, the pink frame at `trim`. With
 *  STEPS_POOL (waverley-night.ts) the gain runs about 0.75 at the top middle to 0.36 at the bottom corners (it was 0.75 everywhere).
 *  ASSUMED: set from the shader's curve, not measured. */
/** Wave 19 (F5 item 4, s1 on 7a84404b: x 920-1100, y 0-105 of wv-waverley-steps, the fascia a slanted slab; R-wv1-d2 shows a deep
 *  horizontal sign box over the mall entrance): the light-box stands this far out from the wall, m (was 0.16), its pink underside and
 *  ends closing it, so from below it reads as a box. ASSUMED, read off the photo. */
export const FASCIA_DEPTH=.5;
/** wave 19 pass 2 (the w19 steps p1 scorer: the box one flat pink mass, BASE's white face gone): the pink lip under the white face, m
 *  (was 0.38 of pink band); the face's foot comes down to it, so from the head eye the face shows over the lip toward the box's far end.
 *  ASSUMED. */
export const FASCIA_LIP=.05;
/** wave 22 pass 2 (F5 item 5, the s1 frontage scorer on d2579a64: x 880-1130, y 0-95 of wv-waverley-steps, a solid magenta box; the
 *  w22 steps p1 scorer and the lead: R-wv1-d2's backlit panel is the front face, in a slim pink frame, the soffit pink): from the head
 *  eye most of the face stands over the frame's top, so the frame round it slims to show more panel: the lip 0.05 m (was 0.12), the
 *  top `FASCIA_FRAME[0]` m and each end `FASCIA_FRAME[1]` m (were 0.12 and 0.14). ASSUMED. */
export const FASCIA_FRAME=[.06,.07] as const;
/** wave 19 pass 2 (the w19 steps p1 scorer: at night the stainless rails read saturated navy beside the warm cream trees): the units'
 *  stainless decking and skirts in the wall's mesh, lit by the canopy lamps at this pool depth (gain about 0.25, as the trees' arms).
 *  ASSUMED. Night only. */
export const DECK_NIGHT=8;
/** wave 19 pass 3 (the w19 steps p2 scorer: at night the left unit's skirt a flat pale chevron): the decking's pool depth grows
 *  `fall` per metre under the head landing's level, by at most `max` (gain about 0.25 at the head's top edge to 0.14 at the most),
 *  so each piece shades down its height and the units fall off down the run (p8b: 5 and 4, were 2 and 3, whose skirt still read flat,
 *  tone spread 5.9 in x 410-490, y 460-520). ASSUMED. Night only. */
/** Item carried over (the w19 steps p3 scorer: the left skirt still near flat at night, about a 4% grade; its visible chevron spans only
 *  about 0.3 m of height): the depth also grows `along` per metre down the run from the unit's head, and `fall` is per metre under the
 *  unit's head level (each flight's own), so a piece is about 30-45% darker at its foot and far end than at its head. ASSUMED. */
/** (p9b: the pool term alone moved the skirt's pixels little, the wall's share of the scene's light being the same on every vertex.
 *  p9c: every piece keeps `fill` of that share, one value for all, as the trees do, stepsTreeAlong, so the pool's gradient carries the
 *  shading; p9b varied it per vertex, and the encoded `along` interpolated across a face striped it) */
export const DECK_FALL={fall:6,along:1.5,max:4,fill:.4} as const;
/** wave 19 pass 3 (the w19 steps p2 scorer: at night the box's underside lit as brightly as its face, one cream slab; R-wv1-d2: pink
 *  under the lit face): the underside in the frame's pink, at this pool depth at night (gain about 0.6 of the face's). ASSUMED. Night only. */
export const FASCIA_UNDER_NIGHT=6;
/** wave 19 pass 4: the box ends this far nearer Princes Street, m (ASSUMED): at full length the deep box's far end showed through the
 *  fan's bay glass from wv-balmoral-east-end as a pink stripe, x 1006-1010, y 660-668. Pass 5: the sign column and the sidelight stay
 *  where they were (moved with the box, the column bared a course joint of the portal); the column stops under the box. */
export const FASCIA_BACK=.3;
export const FASCIA_GRADE={cols:8,spread:.6,top:3.2,fall:.9,trim:4.6,/** pass 2 (w10s1 night: the pink band under the panel still flat in the
 *  scorer's box, which sees only its near end): the band's depth grows by `trimFall` from its top to its foot (ASSUMED) */trimFall:3} as const;
/** the pool coordinates (along, depth) of a fascia vertex at u (0-1 along the panel) and height y between its foot F0 and top F1 */
export const fasciaGrade_=(u:number,y:number,F0:number,F1:number,box:boolean):[number,number]=>[2+FASCIA_GRADE.spread*(2*u-1),
 box?FASCIA_GRADE.top+FASCIA_GRADE.fall*Math.max(0,Math.min(1,(F1-y)/(F1-F0))):FASCIA_GRADE.trim+FASCIA_GRADE.trimFall*Math.max(0,Math.min(1,(F0+.1-y)/.4))];
/** wave 10 pass 3 (scorer: at night the lobby one flat warm tone, 149,124,89): its pool depth by height over the head landing h, so the
 *  glow falls off away from the ceiling's light strip down the back wall and over the floor to the mat, and deeper in, the inner doorway,
 *  dimmer still: gain about 0.56 at the strip to 0.3 at the mat (ASSUMED; pass 2 gave it one depth, 5, after w10s1's 233,219,191). Night only: the day never reads the pool. */
/** wave 13 (F5 night, both scorers on 30f13284: from wv-waverley-steps the lobby panel at x 920-1280 a flat cream wash, 151,133,106,
 *  near its day brightness, with no source): the lobby's depth 7.9 to 11.9 (was 4.3 to 7.3), gain about 0.25 under the ceiling to 0.14 at the mat,
 *  so it reads lit by its visible sources: the ceiling's light strip (LOBBY_STRIP_DEPTH, a source at the pool's peak), the light-box
 *  and the sign's green face. The sign column's pale body takes the downlights' scallops, not the whole glow. ASSUMED. Night only. */
/** wave 13 pass 2 (the w13 steps scorer: the strip clipped near white, 249,245,238, the brightest thing in the view): depth 6.9, gain
 *  about 0.3, the wall's level (was 0.3, the pool's peak) */
export const LOBBY_STRIP_DEPTH=6.9;
/** wave 13 pass 2 (the same scorer: the floor between the pools 17,14,14, spots on black): the head landing's floor and its pools'
 *  rims at this depth on a pool's peak line, gain about 0.2 (was the 0.1 floor), so the pools fade into lit paving (ASSUMED) */
export const HEAD_FLOOR_DEPTH=9.2;
/** wave 13 (the same defect: the door frames' heads lit about 0.8 by the fascia downlights' scallops): the entrance storey's scallops
 *  start at depth 3.0 under the fascia (was 1.9), peak gain about 0.62 (ASSUMED). Night only. */
export const ENTRANCE_POOL=3;
/** wave 14 (F5 night, s1: the lobby still a flat warm fill): its depth grows 6 from the ceiling to the mat (was 4), gain about 0.25 to 0.12 */
export const lobbyNightDepth=(h:number,inner:boolean)=>7.9+6*Math.max(0,Math.min(1,(LOBBY_BANDS[2]-h)/(LOBBY_BANDS[2]-LOBBY_BANDS[0])))+(inner?1.5:0);
/** Wave 14 (F5 item 3, R-wv1-d2): the hazard-warning band at the heads, `depth` m deep and `back` m from the stair's first riser (the
 *  corduroy rule's 800 mm band 400 mm back from the nosing, Approved Document M / BS 8300; ASSUMED here), drawn in `cell` m cells. */
export const TACTILE={depth:.8,back:.4,cell:.25} as const;
/** Wave 45: on the head landing the west plinth band ends here (the first unit's edge; was 0.2, as on the other landings). */
export const HEAD_PLINTH_EDGE=WAVERLEY_STEPS.escalator[0][0];
/** Wave 29 (F5, frontage baseline 47e0174d s2 gap 2: the tactile area one flat yellow slab, wv-waverley-steps x 370-780 y 530-585;
 *  R-wv1-d2: pale yellow strips at the heads): every other row of cells across each band a paler cream-yellow, so a band reads as strips
 *  across the walking line, the cell rows' 0.25 m (about 17 px from the head eye). ASSUMED tone. */
export const TACTILE_STRIPE=0xd8cf9e;
/** wave 14: the head landing's slab tone at (s, t), rows 1 m long from the landing's foot `foot`, 7 slabs across (ASSUMED, a fixed hash) */
export const slabTone=(foot:number,s:number,t:number)=>{const r=Math.floor(foot-s),c=Math.floor((t-.03)/(.94/7)),n=STEPS_COLOURS.slabs.length;return STEPS_COLOURS.slabs[(((r*5+c*3+r*c)%n)+n)%n];};
/** wave 5: the trees' stone bases (ASSUMED). Wave 15: no longer drawn (F5 item 3); kept as the old size for the record */
export const TREE_BASE={r:.42,h:.45} as const;
/** wave 15: the clamp node at each arm's top, `w` across the strip, `h` high, `d` along it, its top `lap` m into the tie (ASSUMED) */
/** wave 15 pass 2: the trunk's foot shade, `h` m up from the floor, `dark` (linear colour factor) at the floor (ASSUMED) */
export const FOOT_SHADE={h:.3,dark:.6} as const;
/** wave 19 (F5 item 1, s1 on 7a84404b: the arms end in plain blocks): the clamp a slimmer cast node (was 0.6 x 0.3 x 0.3) (ASSUMED) */
export const TREE_CLAMP={w:.34,h:.22,d:.24,lap:.06} as const;
/** Wave 19 (F5 item 1, both scorers on 7a84404b: R-wv1-d2 shows a cluster of fittings at each junction, floodlight cans and CCTV
 *  cameras on short brackets under the beams): at each arm's top, `cans` floodlight cans (radius `r`, length `len`, on a stem `stem` m
 *  long, splayed `splay` m out along the tie either side, aimed down and out) and one camera (`cam`: half-width, half-height,
 *  half-length) on a stem off the clamp's side, in a pale grey a step under the trees' white, the lenses dark (ASSUMED sizes and tones).
 *  (Pass 2: the cans 0.1 x 0.34 m, were 0.075 x 0.26, and the camera a third larger: at native size pass 1's read as specks.)
 *  On the near tree and the first `trees` trees down the run only: farther down they fall under a few pixels and read as noise. */
export const TREE_FITTINGS={cans:2,r:.1,len:.34,stem:.12,splay:.34,cam:[.08,.08,.19] as const,camDrop:.2,trees:3,colour:0xc4c8ca,lens:0x3a3e42} as const;
/** wave 14 pass 2: the trunk's rounded shoulder over the fork, rings of [height over the trunk's top, radius], in the trunk's radius (ASSUMED) */
export const TREE_CROWN=[[0,1],[.45,.88],[.8,.55],[.95,.15]] as const;
/** The escalator's line down a flight: level for ESC_FLAT m from its head (ESC_HEAD m before the flight), then down at ESC_PITCH to
 *  the foot level, then level. */
export const escLine=(fl:{s0:number;s1:number;y0:number;y1:number},s:number)=>{const sI=fl.s0-ESC_HEAD+ESC_FLAT;
 return s<=sI?fl.y0:Math.max(fl.y1,fl.y0-(s-sI)*Math.tan(ESC_PITCH*Math.PI/180));};

export interface Tread {s0:number;s1:number;y:number;flight:boolean}
/**
 * The treads from the top (north) down: the longest flight of 3 to `flight` risers whose every tread clears the ground under it and is
 * followed by a landing that clears it too (or ends the strip); where none fits the landing runs on. `top(s0, s1)` is the highest
 * ground under the walking line between s0 and s1.
 */
export function layTreads(length:number,top:(s0:number,s1:number)=>number):Tread[]{
 const S=WAVERLEY_STEPS,out:Tread[]=[];let s=0,y=top(0,S.landing)+.02;
 // the head landing on Princes Street
 out.push({s0:0,s1:S.landing,y,flight:false});s=S.landing;
 const fits=(n:number)=>{if(s+n*S.going>length+1e-9)return false;
  for(let k=0;k<n;k++)if(y-(k+1)*S.rise<top(s+k*S.going,s+(k+1)*S.going)+.02)return false;
  const after=s+n*S.going;return after>=length-1e-9||y-n*S.rise>=top(after,Math.min(length,after+S.landing))+.02;};
 while(s<length-1e-6){
  let n=S.flight;while(n>=3&&!fits(n))n--;
  if(n>=3){for(let k=0;k<n;k++)out.push({s0:s+k*S.going,s1:s+(k+1)*S.going,y:y-(k+1)*S.rise,flight:true});s+=n*S.going;y-=n*S.rise;
   const s1=Math.min(length,s+S.landing);out.push({s0:s,s1,y,flight:false});s=s1;}
  else{const s1=Math.min(length,s+S.going),last=out[out.length-1];last.s1=s1;s=s1;}
 }
 return out;
}

/**
 * The steps' cutting (R-wv1-d2): from the head landing the stair falls in full flights all the way to the station, as the photo looks
 * straight down flights and escalators from Princes Street. The context DTM (16 m nodes) rounds the cutting between the hotel and the
 * mall off into a near-flat first 24 m, so the treads are planned from the head and foot levels alone and the drawn ground is cut below
 * them (stepsCutting). ASSUMED: a 3 m head landing; flights of up to 12 equal risers (at most 170 mm, Approved Document K) on 300 mm
 * goings, the landings between them of equal length (at least 1.8 m), and the cut 1.5 m wider than the cover each side, under the
 * hotel's and the mall's walls, so no drawn ground facet slopes into the strip.
 */
export const STEPS_CUTTING={/** wave 13 (F5 item 1, frontage baseline 30f13284, both scorers: R-wv1-d2 has a broad level paved landing before
 *  the stair and the twin escalators; the frozen head eye looked straight down an escalator): the head landing 6.5 m (was 3), so the
 *  units' heads stand 5.5 m off Princes Street and the eye (at s 0.3) sees paving from the frame's foot to about y 495 (ASSUMED, read off
 *  the photo's proportions) */head:6.5,/** where the cut starts down the strip: the old 3 m head, so the ground under the longer landing
 *  stays cut as it was */cut:3,depth:.3,margin:1.5,/** wave 10 pass 2: the cut's depth under an escalator's line (ASSUMED) */well:1,
 /** wave 13: the mall's doorway and light-box keep to the old 3 m head (they end ENTRANCE m down the strip; ASSUMED as before) */entrance:3} as const;
export interface StepsPlan {/** the ground the plan was made over, before the cut */uncut:Pick<Terrain,'heightAt'|'rangeUnder'>;treads:Tread[];frame:ReturnType<typeof bridgeFrame>;/** the cut ground's height here, or null outside the cut */floor(x:number,z:number):number|null}
/** The treads planned from the head and foot of the cover (`ground` uncut), or null where full flights do not fit. */
export function waverleyStepsPlan(ring:readonly Pt[],ground:Pick<Terrain,'heightAt'|'rangeUnder'>):StepsPlan|null{
 const S=WAVERLEY_STEPS,C2=STEPS_CUTTING,f=bridgeFrame(ring),L=f.length;
 const top=(s0:number,s1:number)=>{let y=-Infinity;for(let s=s0;s<=s1+1e-9;s+=.15)for(const t of [.2,.35,.5,.65,.8]){const p=f.at(Math.min(s,L),t);y=Math.max(y,ground.heightAt(p[0],p[1]));}return y;};
 const y0=top(0,S.landing)+.02,y1=top(L-S.landing,L)+.02,n=Math.ceil((y0-y1)/S.rise-1e-9),flights=Math.ceil(n/S.flight);
 if(n<3*flights)return null;
 const rise=(y0-y1)/n,landing=flights>1?(L-C2.head-S.landing-n*S.going)/(flights-1):0;
 if(flights>1&&landing<S.landing)return null;
 const treads:Tread[]=[{s0:0,s1:C2.head,y:y0,flight:false}];let s:number=C2.head,y=y0;
 for(let k=0;k<flights;k++){const m=Math.floor(n/flights)+(k<n%flights?1:0);
  for(let j=0;j<m;j++){y-=rise;treads.push({s0:s,s1:s+S.going,y,flight:true});s+=S.going;}
  const s1=k<flights-1?s+landing:L;treads.push({s0:s,s1,y,flight:false});s=s1;}
 // the flights as the escalators see them (waverleySteps: from a flight's first riser to its last tread)
 const escFlights:{s0:number;s1:number;y0:number;y1:number}[]=[];for(const [i,q] of treads.entries())if(q.flight){const p=treads[i-1];
  if(!p.flight)escFlights.push({s0:q.s0,s1:q.s1,y0:p.y,y1:q.y});else{const e=escFlights[escFlights.length-1];e.s1=q.s1;e.y1=q.y;}}
 // (x, z) to the strip's (s, t): the nearest of its cross-sections every 0.25 m
 const cuts:{s:number;a:Pt;b:Pt}[]=[];for(let q=0;q<=L+1e-9;q+=.25)cuts.push({s:Math.min(q,L),a:f.at(Math.min(q,L),0),b:f.at(Math.min(q,L),1)});
 const xs=cuts.flatMap(c=>[c.a[0],c.b[0]]),zs=cuts.flatMap(c=>[c.a[1],c.b[1]]),M=C2.margin+.5;
 const box=[Math.min(...xs)-M,Math.max(...xs)+M,Math.min(...zs)-M,Math.max(...zs)+M];
 const floor=(x:number,z:number)=>{
  if(x<box[0]||x>box[1]||z<box[2]||z>box[3])return null;
  let best=Infinity,at=cuts[0];for(const c of cuts){const d=Math.abs((c.b[0]-c.a[0])*(z-c.a[1])-(c.b[1]-c.a[1])*(x-c.a[0]))/Math.hypot(c.b[0]-c.a[0],c.b[1]-c.a[1]);if(d<best){best=d;at=c;}}
  const w=Math.hypot(at.b[0]-at.a[0],at.b[1]-at.a[1]),t=((x-at.a[0])*(at.b[0]-at.a[0])+(z-at.a[1])*(at.b[1]-at.a[1]))/(w*w);
  // (wave 10 pass 2: in a unit's well the cut starts where the escalator does, ESC_HEAD m up the head landing)
  // (and 0.5 m either side, 1 m under the escalator's line: the drawn ground is a 1 m mesh, so a node at the stairs' cut leaned up
  // into the well; the stairs and slabs there are solid down to their foot. A 1 m margin took the ground under the side plinths)
  const inWell=WAVERLEY_STEPS.escalator.some(u=>{const W=escWell(u);return t>=W.a-.5/w&&t<=W.b+.5/w;});
  if(best>.2||at.s<Math.min(C2.cut,inWell?C2.head-ESC_HEAD:C2.head))return null;
  if(t<-C2.margin/w||t>1+C2.margin/w)return null;
  const tr=treads.find(q=>at.s>=q.s0-1e-9&&at.s<=q.s1+1e-9)!;
  // wave 10 pass 2 (scorer: a buff plane through the steps in wv-waverley-steps): the escalators start ESC_HEAD m up the landing and
  // fall at ESC_PITCH, below the stair's treads, so in each unit's well the cut also keeps under the escalator's line
  if(inWell){const fl=escFlights.find(q=>at.s>=q.s0-ESC_HEAD-1e-9&&at.s<=q.s1+1e-9);
   if(fl)return Math.min(tr.y-C2.depth,escLine(fl,at.s)-STEPS_CUTTING.well);}
  return tr.y-C2.depth;};
 return {uncut:ground,treads,frame:f,floor};
}
/** The field with the steps' cutting: never above the plan's floor inside the cut, refined to 1 m there so the cut keeps its edges. */
export function stepsCutting<T extends Pick<Terrain,'extent'|'heightAt'|'stepIn'>>(field:T,plan:StepsPlan):Pick<Terrain,'extent'|'heightAt'|'stepIn'>{
 const xs=plan.frame.west.concat(plan.frame.east).map(p=>p[0]),zs=plan.frame.west.concat(plan.frame.east).map(p=>p[1]),M=STEPS_CUTTING.margin+2;
 const near=(x0:number,z0:number,x1:number,z1:number)=>x1>=Math.min(...xs)-M&&x0<=Math.max(...xs)+M&&z1>=Math.min(...zs)-M&&z0<=Math.max(...zs)+M;
 return {extent:field.extent,
  heightAt:(x,z)=>{const h=field.heightAt(x,z),c=plan.floor(x,z);return c===null?h:Math.min(h,c);},
  stepIn:(x0,z0,x1,z1)=>near(x0,z0,x1,z1)?Math.min(1,field.stepIn(x0,z0,x1,z1)):field.stepIn(x0,z0,x1,z1)};
}

export interface StepsInput {ring:Pt[];ground:Pick<Terrain,'heightAt'>;/** the mall's terrace (its roof, at Princes Street): the timber wall stops there and glass closes it above */mallRoof?:number;/** the mall's OSM outline: the wall runs where the strip's west edge lies on it */mall?:readonly Pt[];/** the planned treads (waverleyStepsPlan), laid over the cut ground */plan?:StepsPlan|null;/** wave 6: the hotel's outlines (body and tower): the ashlar skin runs where one stands beside the east edge */hotel?:readonly (readonly Pt[])[];/** wave 7 pass 3: vertex ranges already in the wall batch (the mall's lit windows) that glow whole at night */glow?:readonly [number,number][]}
const inPoly=(p:Pt,r:readonly Pt[])=>{let yes=false;for(let i=0,j=r.length-1;i<r.length;j=i++)if((r[i][1]>p[1])!==(r[j][1]>p[1])&&p[0]<(r[j][0]-r[i][0])*(p[1]-r[i][1])/(r[j][1]-r[i][1])+r[i][0])yes=!yes;return yes;};
const segDist=(p:Pt,a:Pt,b:Pt)=>{const dx=b[0]-a[0],dz=b[1]-a[1],t=Math.max(0,Math.min(1,((p[0]-a[0])*dx+(p[1]-a[1])*dz)/(dx*dx+dz*dz||1)));return Math.hypot(p[0]-a[0]-t*dx,p[1]-a[1]-t*dz);};
/** A round tube of `sides` facets from p to q, radius r, open-ended. */
/** wave 47: the round members, logged while the steps are built, for their sun shadow (waverley-stepsdoor-w47.ts) */
let strutLog:[V3,V3,number][]|null=null;
function tube(b:Batch,p:V3,q:V3,r:number,sides:number,col:Rgb){
 if(strutLog&&r>=STRUT_SHADE_W47.minR)strutLog.push([p,q,r]);
 const d=unit([q[0]-p[0],q[1]-p[1],q[2]-p[2]]),u=unit(Math.abs(d[1])<.9?[d[2],0,-d[0]]:[1,0,0]),w:V3=[d[1]*u[2]-d[2]*u[1],d[2]*u[0]-d[0]*u[2],d[0]*u[1]-d[1]*u[0]];
 const dirAt=(a:number):V3=>[u[0]*Math.cos(a)+w[0]*Math.sin(a),u[1]*Math.cos(a)+w[1]*Math.sin(a),u[2]*Math.cos(a)+w[2]*Math.sin(a)];
 for(let i=0;i<sides;i++){const a0=i*2*Math.PI/sides,a1=(i+1)*2*Math.PI/sides,n0=dirAt(a0),n1=dirAt(a1),at=(c:V3,n:V3):V3=>[c[0]+n[0]*r,c[1]+n[1]*r,c[2]+n[2]*r];
  b.poly([at(p,n0),at(p,n1),at(q,n1),at(q,n0)],undefined,{normals:[n0,n1,n1,n0],color:col});}// smooth-shaded, so it reads round
}
/** The steps: stone flights and landings, escalators between the flights, balustrades, and the glazed canopy on its trees; the mall's
 *  wall goes in `wallBatch` (its own mesh, so the night can light it from the canopy lamps). */
export function waverleySteps(paint:Batch,glass:Batch,input:StepsInput,wallBatch:Batch=paint){
 const S=WAVERLEY_STEPS,f=bridgeFrame(input.ring),g=input.ground,up:V3=[0,1,0];
 strutLog=[];
 // the ground under the walking line (the middle 60% of the strip) between s0 and s1, sampled every 0.15 m along; the strip's edges stand
 // against the hotel's and the mall's walls, where the ground model rounds the cutting off, so a stone cheek wall takes them (below)
 const sample=(s0:number,s1:number)=>{const out:number[]=[],n=Math.max(2,Math.ceil((s1-s0)/.15));
  for(let k=0;k<=n;k++)for(const t of [.2,.35,.5,.65,.8]){const p=f.at(Math.max(0,Math.min(f.length,s0+(s1-s0)*k/n)),t);out.push(g.heightAt(p[0],p[1]));}return out;};
 const top=(s0:number,s1:number)=>Math.max(...sample(s0,s1)),low=(s0:number,s1:number)=>Math.min(...sample(s0,s1));
 const treads=input.plan?input.plan.treads.map(t=>({...t})):layTreads(f.length,top);
 const box=(s0:number,s1:number,t0:number,t1:number,y0:number,y1:number,col:Rgb)=>{
  const sm=(s0+s1)/2,tm=(t0+t1)/2,c=f.at(sm,tm),w=f.width(sm),ax=unit([f.at(s1,tm)[0]-f.at(s0,tm)[0],0,f.at(s1,tm)[1]-f.at(s0,tm)[1]]),az=unit([f.at(sm,t1)[0]-f.at(sm,t0)[0],0,f.at(sm,t1)[1]-f.at(sm,t0)[1]]);
  obox(paint,[c[0],(y0+y1)/2,c[1]],ax,up,az,[(s1-s0)/2,(y1-y0)/2,(t1-t0)*w/2],col);
 };
 const flights:{s0:number;s1:number;y0:number;y1:number}[]=[];
 /** wall-batch vertex ranges the night lights whole (the indicators, the shopfront glass) */const glowVerts:[number,number][]=[],fittingVerts:[number,number][]=[],lampVerts:[number,number][]=[],lobbyVerts:[number,number][]=[],lobbyInner:[number,number][]=[],lobbyStrip:[number,number][]=[],lobbyLow:[number,number][]=[],deckVerts:[number,number,number,number][]=[],signBody:[number,number]=[0,0],fasciaUnder:[number,number]=[0,0];let lobbyFloor=0;
 for(const [i,tr] of treads.entries()){
  const foot=low(tr.s0,tr.s1)-.3,stone=C(STEPS_COLOURS.stone);
  if(tr.flight){
   for(const [t0,t1] of S.stairs)box(tr.s0,tr.s1,t0,t1,foot,tr.y,stone);
   const prev=treads[i-1];if(!prev.flight)flights.push({s0:tr.s0,s1:tr.s0,y0:prev.y,y1:tr.y});const fl=flights[flights.length-1];fl.s1=tr.s1;fl.y1=tr.y;
  }else{// landings in large dark grey slabs (R-wv1-d2); wave 5 pass 2: before a flight the escalators' well opens ESC_HEAD m up the
   // landing, so there the slab keeps to the stairs' sides
   const sW=treads[i+1]?.flight?tr.s1-ESC_HEAD:tr.s1,E=S.escalator,open=(ta:number,tb:number)=>E.some(u=>tb>u[0]&&ta<u[1]);
   box(tr.s0,sW,.03,.97,foot,tr.y,C(STEPS_COLOURS.paving));
   // (wave 10: two wells, the slab in the three pieces between and beside them)
   if(sW<tr.s1)for(const [ta,tb] of besideUnits())box(sW,tr.s1,ta,tb,foot,tr.y,C(STEPS_COLOURS.paving));
   // pass 3: thin, low-contrast joints on a 1.0 m by about 0.9 m grid (ASSUMED slab size)
   const J=C(STEPS_COLOURS.pavingJoint),jq=(sa:number,sb:number,ta:number,tb:number)=>{const a=f.at(sa,ta),b=f.at(sb,ta),c=f.at(sb,tb),d=f.at(sa,tb);paint.poly([[a[0],tr.y+.003,a[1]],[b[0],tr.y+.003,b[1]],[c[0],tr.y+.003,c[1]],[d[0],tr.y+.003,d[1]]],undefined,{facing:[0,1,0],color:J});};
   // (wave 46: PAVING_JOINT_W46.half either side, was 0.01)
   const jh=PAVING_JOINT_W46.half;for(let sj=tr.s1-1;sj>tr.s0+.3;sj-=1)// (wave 13: laid back from the landing's foot, so a joint never ends at a well's mouth)
   if(sj<sW-.01)jq(sj-jh,sj+jh,.03,.97);else for(const [ta,tb] of besideUnits())jq(sj-jh,sj+jh,ta,tb);
   for(let k=1;k<7;k++){const tj=.03+.94*k/7,dt=jh/f.width((tr.s0+tr.s1)/2);jq(tr.s0,open(tj-dt,tj+dt)?sW:tr.s1,tj-dt,tj+dt);}}
 }
 // the escalators: two units, each a dark belt with steel tread lines (below), steel sides closing the sawtooth between the pitch line
 // and the treads (R-wv1-d2)
 let escSteps=0,combs=0,escFlat=0;const heads:number[]=[];
 for(const fl of flights){const q=(s:number,t:number,y:number):V3=>{const p=f.at(s,t);return [p[0],y,p[1]];},escV0=wallBatch.count;
  // wave 45 (F5 night, both scorers on 6e336ca8: x 415-740 y 480-530 of wv-waverley-steps, blue-lit treads): the units' steps, comb
  // plates and body in the wall's mesh with their skirts and decking (DECK_NIGHT, warm under the lamps, falling off down the incline)
  const line=(s:number)=>escLine(fl,s);
  // wave 4 (R-wv1-d2): grooved aluminium steps with a yellow front edge and a dark riser, as many as the flight has treads (ASSUMED),
  // and a stainless comb plate on the landing at the head and the foot of each unit. Wave 5 pass 2: the unit runs from its own head,
  // ESC_HEAD m up the landing, to the flight's foot (escLine), so the head-landing eye sees the level step and then the treads
  // descending; a level step carries yellow demarcation down both sides too
  const sE=fl.s0-ESC_HEAD,nT=treads.filter(tr=>tr.flight&&tr.s0>=fl.s0-1e-9&&tr.s1<=fl.s1+1e-9).length,gE=(fl.s1-sE)/nT;heads.push(sE);
  // (pass 2d: the units' steps run edge to edge, skirt to skirt and across the middle, so no dark body shows between them as black
  // squares; the level step's yellow side bands go: a yellow front edge only, on a mid stainless step)
  for(const [u0,u1] of S.escalator){let prevY=fl.y0-.015;
   for(let k=0;k<nT;k++){const sa=sE+k*gE,sb=sa+gE,y=line(sb)-.015;
    wallBatch.poly([q(sa,u0,y),q(sa,u1,y),q(sb-.04,u1,y),q(sb-.04,u0,y)],undefined,{facing:[0,1,0],color:C(STEPS_COLOURS.escStep)});
    wallBatch.poly([q(sb-.04,u0,y),q(sb-.04,u1,y),q(sb,u1,y),q(sb,u0,y)],undefined,{facing:[0,1,0],color:C(STEPS_COLOURS.escEdge)});
    if(y>=fl.y0-.016)escFlat++;
    const a=f.at(sa,u0),b=f.at(sa+.3,u0),down=unit([b[0]-a[0],0,b[1]-a[1]]),o=(v:V3):V3=>[v[0]+down[0]*.005,v[1],v[2]+down[2]*.005];
    if(prevY-y>.005)wallBatch.poly([o(q(sa,u0,y)),o(q(sa,u1,y)),o(q(sa,u1,prevY)),o(q(sa,u0,prevY))],undefined,{normal:down,color:C(STEPS_COLOURS.escRiser)});escSteps++;prevY=y;}
   for(const [sa,sb,y] of [[sE-.9,sE,fl.y0],[fl.s1,fl.s1+.9,fl.y1]] as [number,number,number][]){
    wallBatch.poly([q(sa,u0,y+.006),q(sa,u1,y+.006),q(sb,u1,y+.006),q(sb,u0,y+.006)],undefined,{facing:[0,1,0],color:C(STEPS_COLOURS.comb)});combs++;
    // wave 5 (R-wv1-d2): ribbed steel plates: faint ribs along the travel every 0.1 m and a darker seam between plates every 0.3 m
    // (the ribs differ from the plate by about 6%, so at distance they average out rather than read as slats, pass 2's defect)
    for(let u=u0+.03;u<u1-.02;u+=.1/f.width((sa+sb)/2))wallBatch.poly([q(sa,u,y+.007),q(sa,u+.02/f.width(sa),y+.007),q(sb,u+.02/f.width(sb),y+.007),q(sb,u,y+.007)],undefined,{facing:[0,1,0],color:C(STEPS_COLOURS.combRib)});
    for(const ss of [sa+.3,sa+.6])wallBatch.poly([q(ss-.008,u0,y+.0075),q(ss-.008,u1,y+.0075),q(ss+.008,u1,y+.0075),q(ss+.008,u0,y+.0075)],undefined,{facing:[0,1,0],color:C(STEPS_COLOURS.combSeam)});
    // pass 3: a yellow band on the plate's flight edge (R-wv1-d2: a cream and yellow plate zone; pass 2's dark grooves read as decking slats)
    const se=sb===sE?sb-.12:sa;wallBatch.poly([q(se,u0,y+.008),q(se,u1,y+.008),q(se+.12,u1,y+.008),q(se+.12,u0,y+.008)],undefined,{facing:[0,1,0],color:C(STEPS_COLOURS.escEdge)});}}
  // the unit's dark body under its steps, and its stainless skirts either side from below the steps to 0.25 m over them (wave 5 pass 2:
  // seen from the head as the steel sides of the incline; ASSUMED height)
  // (wave 10: with two units apart, drawn on the escalator line's knots, as the balustrades are, not step by step: the line is straight
  // between them, and the per-step boxes cost 12 triangles a step a unit; the body a dark top and two dark sides)
  const sI=sE+ESC_FLAT,sY=Math.min(fl.s1,sI+(fl.y0-fl.y1)/Math.tan(ESC_PITCH*Math.PI/180)),kn=[sE,...Array.from({length:5},(_,k)=>sI+(sY-sI)*k/4),fl.s1].filter((v,i,a)=>i===0||v>a[i-1]+1e-6);
  // (wave 13 pass 2: one body a well, so side-by-side units share theirs)
  const wells=S.escalator.filter((u,i)=>S.escalator.findIndex(v=>escWell(v).a===escWell(u).a)===i);
  for(let k=0;k+1<kn.length;k++)for(const u of S.escalator){const sa=kn[k],sb=kn[k+1],W=escWell(u),[t0,t1]=u,dk=C(STEPS_COLOURS.escalator),ya=line(sa)-.03,yb=line(sb)-.03;
   const n=unit([f.at(sa,t1)[0]-f.at(sa,t0)[0],0,f.at(sa,t1)[1]-f.at(sa,t0)[1]]);
   if(wells.includes(u)){wallBatch.poly([q(sa,W.a,ya),q(sa,W.b,ya),q(sb,W.b,yb),q(sb,W.a,yb)],undefined,{facing:[0,1,0],color:dk});
    for(const [t,sd] of [[W.a,-1],[W.b,1]] as [number,number][])wallBatch.poly([q(sa,t,ya),q(sb,t,yb),q(sb,t,yb-.9),q(sa,t,ya-.9)],undefined,{normal:[n[0]*sd,0,n[2]*sd],color:dk});}
   for(const [t,sd] of [[t0,-1],[t1,1]] as [number,number][])
    {const v=wallBatch.count;wallBatch.poly([q(sa,t,line(sa)+.25),q(sb,t,line(sb)+.25),q(sb,t,line(sb)-.5),q(sa,t,line(sa)-.5)],undefined,{normal:[n[0]*sd,0,n[2]*sd],color:C(STEPS_COLOURS.steel)});deckVerts.push([v,wallBatch.count,fl.s0-ESC_HEAD,fl.y0]);}}
  deckVerts.push([escV0,wallBatch.count,fl.s0-ESC_HEAD,fl.y0]);
 }
 // the mall's wall: the s range where the strip's west edge lies on the mall's outline (within 0.5 m)
 let w0=Infinity,w1=-Infinity;
 if(input.mall){const m=input.mall;for(let s=0;s<=f.length+1e-9;s+=.25){const p=f.at(Math.min(s,f.length),0);if(m.some((a,i)=>segDist(p,a,m[(i+1)%m.length])<.5)){w0=Math.min(w0,s);w1=Math.max(w1,Math.min(s,f.length));}}
  if(w1>=f.length-.25)w1=f.length;
  // R-wv1-d2: the mall's wall and its entrance stand beside the head landing too, so the wall runs from the head (ASSUMED)
  if(w0<=STEPS_CUTTING.cut+1)w0=0;}
 // the cheek walls along both edges: from under the tread to the handrail or the ground beside it, whichever is higher (ASSUMED 0.4 m thick);
 // on the west, only where the mall's wall does not take the edge
 for(const tr of treads)for(const [t0,t1] of [[0,.03],[.97,1]] as [number,number][]){if(t0===0&&tr.s0>=w0-1e-9&&tr.s1<=w1+1e-9)continue;let gy=-Infinity;
  for(let k=0;k<=4;k++){const sk=tr.s0+(tr.s1-tr.s0)*k/4,o=(STEPS_CUTTING.margin+1.7)/f.width(sk),p=f.at(sk,(t0+t1)/2),q=f.at(sk,t0<.5?0:1),r=f.at(sk,t0<.5?-o:1+o);gy=Math.max(gy,g.heightAt(p[0],p[1]),g.heightAt(q[0],q[1]),input.plan?g.heightAt(r[0],r[1]):-Infinity);}
  box(tr.s0,tr.s1,t0,t1,low(tr.s0,tr.s1)-.3,Math.max(tr.y+1.1,gy+.15),C(STEPS_COLOURS.stone));
  // wave 13 pass 2 (the w13 steps scorer: beside the longer head landing the east cheek read as a flat grey plane by day, saturated blue
  // at night, next to the hotel's stone pier): its face toward the steps past the old head dressed as the hotel's rusticated skin, in
  // the wall's mesh (tipped normal, the night's pools): a 0.6 m course joint with its lit arris and staggered perpends (ASSUMED)
  // (pass 3, the w13 p2 scorer: down the wide stair the cheek's inner faces read as a dark stepped triangle over the landing line; each
  // flight tread's face is skin-faced and lit alike, plain, so the cheek steps down in the wall's tone; 8 cm over the cheek's top, up to the skin's foot on the pitch line, so the
  // hotel's facade does not show through between them as dark specks)
  if(tr.flight&&t0>.5&&wallBatch!==paint){const yt=Math.max(tr.y+1.1,gy+.15),Q=(s:number,y:number):V3=>{const p=f.at(s,.97-.004/f.width(s));return [p[0],y,p[1]];};
   const e=unit([f.at((tr.s0+tr.s1)/2,0)[0]-f.at((tr.s0+tr.s1)/2,1)[0],0,f.at((tr.s0+tr.s1)/2,0)[1]-f.at((tr.s0+tr.s1)/2,1)[1]]);
   wallBatch.poly([Q(tr.s0,tr.y),Q(tr.s1,tr.y),Q(tr.s1,yt+.08),Q(tr.s0,yt+.08)],undefined,{normal:unit([e[0],.55,e[2]]),color:C(STEPS_COLOURS.skin)});}
  if(tr===treads[0]&&t0>.5&&wallBatch!==paint){const sa=STEPS_CUTTING.cut,sb=tr.s1,yt=Math.max(tr.y+1.1,gy+.15),k=(s:number)=>.97-.004/f.width(s),Q=(s:number,dk:number,y:number):V3=>{const p=f.at(s,k(s)-dk/f.width(s));return [p[0],y,p[1]];};
   const e=unit([f.at((sa+sb)/2,0)[0]-f.at((sa+sb)/2,1)[0],0,f.at((sa+sb)/2,0)[1]-f.at((sa+sb)/2,1)[1]]),n=unit([e[0],.55,e[2]]);
   const face=(a:number,b:number,ya:number,yb:number,dk:number,col:number)=>wallBatch.poly([Q(a,dk,ya),Q(b,dk,ya),Q(b,dk,yb),Q(a,dk,yb)],undefined,{normal:n,color:C(col)});
   // (wave 14, F5 item 4, s2 on 7f37b527: x 147-175, y 387-405 of wv-waverley-steps, a lone dark rustication block on the left wall,
   // the near end of this face's course joint left showing past the hotel's pier: the face plain, its lit top edge kept; was a course
   // joint and arris 0.6 m up and perpends every 1.2 m)
   face(sa,sb,tr.y,yt,0,STEPS_COLOURS.skin);
   face(sa,sb,yt-.05,yt,.004,STEPS_COLOURS.skinArris);}
  // wave 14 (F5 item 5, s1 on 7f37b527: under the head canopy from wv-balmoral-east-end, x 965-1020, y 690-707, the east cheek a flat
  // grey block; R-wv2-b3: the head's base clad): its outer face and its end on Princes Street in stainless panels with dark joints every
  // 1.2 m over a granite plinth, a pale coping and a stainless rail along its top (ASSUMED)
  if(tr===treads[0]&&t0>.5){const yt=Math.max(tr.y+1.1,gy+.15),yf=tr.y-.3,yg=tr.y+.25,P=(s:number,t:number,y:number):V3=>{const p=f.at(s,t);return [p[0],y,p[1]];};
   const out=unit([f.at(tr.s0+1,1)[0]-f.at(tr.s0+1,0)[0],0,f.at(tr.s0+1,1)[1]-f.at(tr.s0+1,0)[1]]),north=unit([f.at(0,.5)[0]-f.at(1,.5)[0],0,f.at(0,.5)[1]-f.at(1,.5)[1]]);
   const T=(s:number,k:number)=>1+k/f.width(s),side=(a:number,b:number,ya:number,yb:number,k:number,col:number)=>paint.poly([P(a,T(a,k),ya),P(b,T(b,k),ya),P(b,T(b,k),yb),P(a,T(a,k),yb)],undefined,{normal:out,color:C(col)});
   const end=(ta:number,tb:number,ya:number,yb:number,k:number,col:number)=>paint.poly([P(tr.s0-k,ta,ya),P(tr.s0-k,tb,ya),P(tr.s0-k,tb,yb),P(tr.s0-k,ta,yb)],undefined,{normal:north,color:C(col)});
   side(tr.s0,tr.s1,yf,yg,.004,STEPS_COLOURS.cladGranite);side(tr.s0,tr.s1,yg,yt-.04,.004,STEPS_COLOURS.cladSteel);
   for(let v=tr.s0+1.2;v<tr.s1-.2;v+=1.2)side(v-.015,v+.015,yg,yt-.04,.007,STEPS_COLOURS.cladJoint);side(tr.s0,tr.s1,yg-.015,yg+.015,.007,STEPS_COLOURS.cladJoint);
   end(.97,1,yf,yg,.004,STEPS_COLOURS.cladGranite);end(.97,1,yg,yt-.04,.004,STEPS_COLOURS.cladSteel);
   paint.poly([P(tr.s0,.97,yt+.003),P(tr.s1,.97,yt+.003),P(tr.s1,1,yt+.003),P(tr.s0,1,yt+.003)],undefined,{facing:[0,1,0],color:C(STEPS_COLOURS.liningCoping)});
   tube(paint,P(tr.s0+.05,.985,yt+.03),P(tr.s1,.985,yt+.03),.03,6,C(STEPS_COLOURS.steel));}}
 // wave 4 (R-wv1-d2): the east wall down the cutting, below Princes Street, faced in pale buff ashlar (0.6 m courses), shopfronts at
 // the foot of every landing with room for one and windows above them (ASSUMED: the courses, a 3.2 m shopfront storey, 1.1 x 1.8 m
 // windows every 3 m). It stands just inside the cheek wall's face, from 0.2 m under the pitch line to 0.3 m under the street.
 // wave 15 (F5 item 4, s2 on 55ec11cb: x 0-420, y 340-520 of wv-waverley-steps, R-wv1-d2's orange shopfronts along the stone wall's
 // lower walk; the lit interiors read dull brown in the cutting's shade by day): their glass's normal tipped up toward the sky light as
 // the skin's (by night they glow whole, as before). ASSUMED.
 const shopLitNormal=(n:V3)=>unit([n[0],SHOP_LIT_TIP,n[2]]);
 const lining={top:treads[0].y-.3,shopfronts:0,area:0,signs:0,coping:0,lit:0,low:0,gallery:0,galleryWidth:Infinity,galleryHeight:Infinity,fascias:0};
 {const T=.97,east=(s:number)=>unit([f.at(s,0)[0]-f.at(s,1)[0],0,f.at(s,0)[1]-f.at(s,1)[1]]),tt=(s:number,k:number)=>T-k/f.width(s),q=(s:number,k:number,y:number):V3=>{const p=f.at(s,tt(s,k));return [p[0],y,p[1]];};
  // wave 22 (F5 item 4, the w21 steps p2 scorer and the s2 frontage scorer on d2579a64: x 300-560, y 350-470 of wv-waverley-steps, the
  // shop panes and their frames nearly one orange, so the gallery read only hinted): over each lit pane, its top SHOP_HEAD of the glass a
  // dark reflecting head (STEPS_COLOURS.shopGlass, the wall's own normal, not lit at night), so the warm interior reads behind glass and
  // the orange frame (now more saturated) stands apart from it
  const shopHead=(a:number,b:number,ya:number,yb:number,k:number,n:V3)=>wallBatch.poly([q(a,k,ya),q(b,k,ya),q(b,k,yb),q(a,k,yb)],undefined,{normal:n,color:C(STEPS_COLOURS.shopGlass)});
  const quad=(sa:number,sb:number,ya:number,yb:number,k:number,col:number)=>{const n=east((sa+sb)/2);paint.poly([q(sa,k,ya),q(sb,k,ya),q(sb,k,yb),q(sa,k,yb)],undefined,{normal:n,color:C(col)});};
  // the runs: each flight (its pitch line) and each landing below the head
  const runs:{s0:number;s1:number;b0:number;b1:number;landing:boolean}[]=[];
  for(const fl of flights)runs.push({s0:fl.s0,s1:fl.s1,b0:fl.y0-.2,b1:fl.y1-.2,landing:false});
  for(const [i,tr] of treads.entries())if(i>0&&!tr.flight)runs.push({s0:tr.s0,s1:tr.s1,b0:tr.y-.2,b1:tr.y-.2,landing:true});
  for(const r of runs){const top=lining.top;if(Math.max(r.b0,r.b1)>top-.5)continue;const L=r.s1-r.s0;
   paint.poly([q(r.s0,.005,r.b0),q(r.s1,.005,r.b1),q(r.s1,.005,top),q(r.s0,.005,top)],undefined,{normal:east((r.s0+r.s1)/2),color:C(STEPS_COLOURS.ashlar)});
   lining.area+=L*(top-(r.b0+r.b1)/2);
   // wave 5 (R-wv1-d2): a pale stone coping along the wall's top, 0.3 m deep and standing 0.13 m proud (ASSUMED)
   quad(r.s0,r.s1,top-.3,top,.13,STEPS_COLOURS.liningCoping);
   paint.poly([q(r.s0,.005,top-.3),q(r.s0,.13,top-.3),q(r.s1,.13,top-.3),q(r.s1,.005,top-.3)],undefined,{facing:[0,-1,0],color:C(STEPS_COLOURS.liningCoping)});
   paint.poly([q(r.s0,.005,top),q(r.s1,.005,top),q(r.s1,.13,top),q(r.s0,.13,top)],undefined,{facing:[0,1,0],color:C(STEPS_COLOURS.liningCoping)});lining.coping+=L;
   // course joints, each clipped to where the run's foot lies under it
   for(let y=Math.min(r.b0,r.b1)+.6;y<top-.1;y+=.6){let sa=r.s0,sb=r.s1;
    if(r.b0!==r.b1){const sAt=r.s0+(y-.04-r.b0)/(r.b1-r.b0)*L;if(r.b1<r.b0)sa=Math.max(sa,sAt);else sb=Math.min(sb,sAt);}
    if(sb-sa>.2)quad(sa,sb,y-.02,y+.02,.01,STEPS_COLOURS.ashlarJoint);}
   // a shopfront at a landing's foot: stall riser, dark glass, a warm painted frame and fascia
   let base=Math.max(r.b0,r.b1)+.2;
   // wave 7 (R-wv1-d2, the scorer: orange shopfronts at the wall's foot): where the lining is too low for the full storey (the first
   // landing below the head, 1.9 m under the street), a low shopfront fills it: the same frame, glass and band, squeezed (ASSUMED)
   if(r.landing&&L>=1.8&&top-base>=1.6&&top-base<3.6){const sa=r.s0+.25,sb=r.s1-.25,gt=top-.75,n=east((sa+sb)/2),g0=wallBatch.count;
    quad(sa,sb,base-.1,top-.3,.012,STEPS_COLOURS.shopFrame);
    for(const [ya,yb,col] of [[base,(base+gt)/2,STEPS_COLOURS.shopLit[0]],[(base+gt)/2,gt,STEPS_COLOURS.shopLit[0]]] as [number,number,number][])// (wave 21 pass 2: one warm pane, was pale over orange)
     wallBatch.poly([q(sa+.08,.016,ya),q(sb-.08,.016,ya),q(sb-.08,.016,Math.min(yb,gt-SHOP_HEAD*(gt-base))),q(sa+.08,.016,Math.min(yb,gt-SHOP_HEAD*(gt-base)))],undefined,{normal:shopLitNormal(n),color:C(col)});
    glowVerts.push([g0,wallBatch.count]);lining.lit++;shopHead(sa+.08,sb-.08,gt-SHOP_HEAD*(gt-base),gt,.016,n);
    quad(sa+.06,sb-.06,gt+.08,top-.36,.02,STEPS_COLOURS.signBand);quad(sa+.35,sb-.35,gt+.14,top-.42,.024,STEPS_COLOURS.signPanel);
    for(const s of [sa,(sa+sb)/2,sb])quad(s-.05,s+.05,base,gt,.02,STEPS_COLOURS.shopFrame);lining.shopfronts++;lining.signs++;lining.low++;}
   if(r.landing&&L>=1.8&&top-base>=3.6){const sa=r.s0+.25,sb=r.s1-.25;
    quad(sa,sb,base,base+.35,.012,STEPS_COLOURS.shopFrame);
    // wave 5 pass 2 (R-wv1-d2): the glass shows a warm lit interior, orange low and paler under the sign band (was dark, read as open
    // doorways); it goes in the wall's mesh so the night lights it whole (ASSUMED tones; no goods, sign or brand)
    {const n=east((sa+sb)/2),g0=wallBatch.count,mid=base+1.45;
     for(const [ya,yb,col] of [[base+.35,mid,STEPS_COLOURS.shopLit[0]],[mid,base+2.55,STEPS_COLOURS.shopLit[0]]] as [number,number,number][])// (wave 21 pass 2: one warm pane, was pale over orange)
      wallBatch.poly([q(sa+.08,.012,ya),q(sb-.08,.012,ya),q(sb-.08,.012,Math.min(yb,base+2.55-SHOP_HEAD*2.2)),q(sa+.08,.012,Math.min(yb,base+2.55-SHOP_HEAD*2.2))],undefined,{normal:shopLitNormal(n),color:C(col)});
     glowVerts.push([g0,wallBatch.count]);lining.lit++;shopHead(sa+.08,sb-.08,base+2.55-SHOP_HEAD*2.2,base+2.55,.012,n);}
    // wave 5 (R-wv1-d2): over the glass a sign band, a dark band carrying a blank pale panel (no lettering, no brand)
    quad(sa,sb,base+2.55,base+3.15,.012,STEPS_COLOURS.signBand);quad(sa+.35,sb-.35,base+2.65,base+3.05,.016,STEPS_COLOURS.signPanel);
    for(const s of [sa,(sa+sb)/2,sb])quad(s-.05,s+.05,base+.35,base+2.55,.016,STEPS_COLOURS.shopFrame);
    lining.shopfronts++;lining.signs++;base+=3.2;}
   // windows in rows every 3.6 m above, wherever the whole window clears the run's foot by 1 m and the street by 0.5 m
   const foot=(s:number)=>r.b0+(r.b1-r.b0)*(s-r.s0)/L+.2;
   // wave 21 (F5 item 3, both frontage scorers on 8987e54d: x 300-560, y 350-470 of wv-waverley-steps, the lower walk only hinted;
   // R-wv1-d2 shows a lit gallery of shopfronts along it): the lowest window of a column, its sill within GALLERY_LIT m of the run's foot, is a lit
   // shop window in an orange frame, its glass lit as the shopfronts' (by night whole); higher windows stay dark. ASSUMED.
   for(let s=r.s0+1.5;s<=r.s1-.6;s+=3)for(let y=Math.max(base,foot(s))+1,row=0;y+1.8<top-.5;y+=3.6,row++)if(y-1>=foot(s-.55)&&y-1>=foot(s+.55)){
    if(row===0&&y-foot(s)<=GALLERY_LIT){
     // wave 45 (F5, both scorers on 6e336ca8: x 350-540 y 370-460 of wv-waverley-steps, the shopfronts slivers; R-wv1-d2 shows a full
     // shop row): the gallery window as wide as its run allows, GALLERY_W45 (was 0.55 m either side), its sill clear of the run's foot
     const G=GALLERY_W45,a=Math.max(r.s0+G.margin+.08,s-G.half),b=Math.min(r.s1-G.margin-.08,s+G.half),wide=y-1>=foot(a)&&y-1>=foot(b)&&b-a>1.1,sa=wide?a:s-.55,sb=wide?b:s+.55;
     // wave 46 (F5, both frontage scorers on 39c3e14a: still a strip): a full-height shopfront, GALLERY_W46, its sill near the walk
     const ys=y-1+GALLERY_W46.sill,yh=Math.min(y-1+GALLERY_W46.head,top-GALLERY_W46.clear),gh=yh-ys;
     const n=east(s),g0=wallBatch.count;quad(sa-.08,sb+.08,ys-.08,yh+.08,.012,STEPS_COLOURS.shopFrame);// (2 mm off the course joints it now spans)
     // (pass 2, the w21 steps p1 scorer: one warm pane per window, no pale-over-orange split)
     wallBatch.poly([q(sa,.014,ys),q(sb,.014,ys),q(sb,.014,ys+gh*(1-SHOP_HEAD)),q(sa,.014,ys+gh*(1-SHOP_HEAD))],undefined,{normal:shopLitNormal(n),color:C(STEPS_COLOURS.shopLit[0])});
     glowVerts.push([g0,wallBatch.count]);lining.gallery++;lining.galleryWidth=Math.min(lining.galleryWidth,sb-sa);lining.galleryHeight=Math.min(lining.galleryHeight,gh);shopHead(sa,sb,ys+gh*(1-SHOP_HEAD),yh,.014,n);
     // wave 47 (F5, both frontage scorers on 8095ac11: x 350-550 y 360-460, the shopfronts an orange sliver; R-wv1-d2's row is framed
     // glazing under blue sign fascias): a blue fascia board over the head of each, and glazing bars down the lit glass (SHOP_ROW_W47)
     {const R=SHOP_ROW_W47;quad(sa,sb,yh-R.fascia,yh,R.proud,STEPS_COLOURS.signPanel);
      for(let k=1;k<R.lights;k++){const m=sa+(sb-sa)*k/R.lights;quad(m-R.bar,m+R.bar,ys,yh-R.fascia,R.proud,R.tone);}
      quad(sa,sb,ys,ys+R.riser,R.proud,R.tone);lining.fascias++;}}
    else quad(s-.55,s+.55,y,y+1.8,.012,STEPS_COLOURS.window);}}}
 // the plinths: along either edge band, wherever the ground stands above the tread, a stone plinth 5 cm over it
 const plinths:{s0:number;s1:number;t0:number;t1:number;y:number}[]=[];
 // (wave 45, F5: both scorers on 6e336ca8, wv-waverley-steps x 725-780 y 525-585, a ragged edge on the tactile strip: the units' band
 // crossed the head's west plinth 5 cm up at t 0.185-0.2, so its end stood offset; on the head that plinth now ends at the first unit's
 // edge, HEAD_PLINTH_EDGE, so the whole band lies on the landing)
 for(const tr of treads)for(const [t0,t1] of [[STEPS_WALL.share,tr===treads[0]?HEAD_PLINTH_EDGE:.2],[.8,.97]] as [number,number][]){let gy=-Infinity;
  for(let k=0;k<=6;k++)for(let j=0;j<=4;j++){const p=f.at(tr.s0+(tr.s1-tr.s0)*k/6,t0+(t1-t0)*j/4);gy=Math.max(gy,g.heightAt(p[0],p[1]));}
  // pass 3 lead: on a landing the plinth is the landing's dark slab (a pale stone strip read as a threshold before the mall door)
  if(gy>tr.y-.005){const y=gy+.05;box(tr.s0,tr.s1,t0,t1,low(tr.s0,tr.s1)-.3,y,C(tr.flight?STEPS_COLOURS.stone:STEPS_COLOURS.paving));plinths.push({s0:tr.s0,s1:tr.s1,t0,t1,y});}}
 // risers a shade darker than the treads, and a dark nosing on every step's front edge: from the head the eye looks down over the
 // nosings, never at a riser, so the line at each edge is what makes the flight read as steps (R-wv1-d2)
 for(const [i,tr] of treads.entries()){if(!tr.flight)continue;const prev=treads[i-1];
  for(const [t0,t1] of S.stairs){const a0=f.at(tr.s0,t0),a1=f.at(tr.s0,t1),b0=f.at(tr.s0+.3,t0);
   // the riser is the downhill face of the step above, at s0: seen from below, not from the head
   const down:V3=unit([b0[0]-a0[0],0,b0[1]-a0[1]]),o=(p:Pt,y:number):V3=>[p[0]+down[0]*.008,y,p[1]+down[2]*.008];
   paint.poly([o(a0,tr.y),o(a1,tr.y),o(a1,prev.y-.03),o(a0,prev.y-.03)],undefined,{normal:down,color:C(STEPS_COLOURS.riser)});
   box(tr.s1-.05,tr.s1,t0,t1,tr.y-.01,tr.y+.004,C(STEPS_COLOURS.stepNosing));}}
 // nosings: a yellow strip at the top and foot of every flight (R-wv1-d2)
 for(const fl of flights)for(const [s,y] of [[fl.s0,fl.y0],[fl.s1-S.going,fl.y1+S.rise]] as [number,number][])for(const [t0,t1] of S.stairs)box(s,s+.05,t0,t1,y-.01,y+.006,C(STEPS_COLOURS.nosing));
 // balustrades either side of the escalators: glass panel and a black handrail, following the flight's pitch
 // (wave 14 pass 2, the w14 steps p1 scorer: the balustrade glass almost invisible, so the newels' rail loops hung in mid-air; R-wv1-d2's
 // glass reads tinted): each pane drawn as its two faces 12 mm apart, so the shared canopy glass's tint shows about twice as strong here
 const paneTwice=(q:V3[],n:V3)=>{for(let l=0;l<BALUSTRADE.layers;l++)glass.poly(q.map(p=>[p[0]+n[0]*.012*l,p[1],p[2]+n[2]*.012*l] as V3),undefined,{normal:n});};// (wave 21: BALUSTRADE.layers)
 // R-wv1-d2: a pair of escalators in the middle, so a balustrade on either side and one down the middle between them
 let lamps2=0,stairPosts=0,escSides=0;const indicatorVerts=glowVerts,indicatorAt:{x:number;y:number;z:number;red:boolean}[]=[];
 // wave 10: each escalator between two balustrades, every one with a stair on its far side
 for(const fl of flights)for(const t of ESC_BALUSTRADES){
  // wave 5: the balustrade follows the escalator (escLine): level over its flat steps, then down; the pitch line is straight, so four
  // pieces follow the strip's slight curve in plan (50 cost 14,000 triangles)
  // (pass 2: from the unit's head, ESC_HEAD m before the flight; a knot at the flight's first riser and where the unit levels at its foot)
  const pt=(p:Pt,y:number):V3=>[p[0],y,p[1]],n=4,sE=fl.s0-ESC_HEAD,sF=sE+ESC_FLAT,sY=sF+(fl.y0-fl.y1)/Math.tan(ESC_PITCH*Math.PI/180);
  const knotsB=[...new Set([sE,...Array.from({length:n+1},(_,k)=>sF+(Math.min(sY,fl.s1)-sF)*k/n),fl.s0,fl.s1].map(v=>+v.toFixed(6)))].sort((a,b)=>a-b);
  for(let k=0;k+1<knotsB.length;k++){const sa=knotsB[k],sb=knotsB[k+1],a=f.at(sa,t),b=f.at(sb,t),ya=escLine(fl,sa),yb=escLine(fl,sb);
   const nn=unit([-(b[1]-a[1]),0,b[0]-a[0]]);
   // wave 45 (F5, both scorers on 6e336ca8: the escalator sides glass, R-wv1-d2's steel): down the incline the side is a brushed
   // stainless panel, ESC_SIDE_W45, both faces, darker at its foot, in the wall's mesh with the decking (DECK_NIGHT, so warm at night,
   // not the structure's navy); the head, to the flight's first riser, keeps its glass
   // wave 46 (F5, F6, both frontage scorers on 39c3e14a: the side steel flat light grey): down the first flight, the one the head eye
   // reads, three brushed bands (ESC_BANDS_W46), the top band brightest under the black rail
   if(sb>fl.s0+1e-6){const E=ESC_SIDE_W45,lo=C(E.low),hi=C(E.high),v0=wallBatch.count,B=ESC_BANDS_W46,h=E.top-E.foot;
    const bands:[number,number,Rgb,Rgb][]=fl===flights[0]?[[E.foot,E.foot+h*B.at[0],lo,C(B.tones[0])],[E.foot+h*B.at[0],E.foot+h*B.at[1],C(B.tones[1]),C(B.tones[2])],[E.foot+h*B.at[1],E.top,C(B.tones[3]),hi]]:[[E.foot,E.top,lo,hi]];
    for(const o of [-E.gap,E.gap]){const P=(p:Pt,y:number):V3=>[p[0]+nn[0]*o,y,p[1]+nn[2]*o];
     for(const [u0,u1,c0,c1] of bands)wallBatch.poly([P(a,ya+u0),P(b,yb+u0),P(b,yb+u1),P(a,ya+u1)],undefined,{normal:[nn[0]*Math.sign(o),0,nn[2]*Math.sign(o)],colors:[c0,c0,c1,c1]});}
    deckVerts.push([v0,wallBatch.count,fl.s0-ESC_HEAD,fl.y0]);escSides++;}
   else paneTwice([pt(a,ya),pt(b,yb),pt(b,yb+1.0),pt(a,ya+1.0)],nn);}
  for(let k=0;k+1<knotsB.length;k++){const p=f.at(knotsB[k],t),q=f.at(knotsB[k+1],t),y0=escLine(fl,knotsB[k])+1.0,y1=escLine(fl,knotsB[k+1])+1.0;
   const d=unit([q[0]-p[0],y1-y0,q[1]-p[1]]),side=unit([-(q[1]-p[1]),0,q[0]-p[0]]),hl=Math.hypot(q[0]-p[0],y1-y0,q[1]-p[1])/2;
   // (wave 5 pass 2c: the rail 7 cm square, was 10 x 9 cm: the head-landing eye stands nearly over the near balustrade, and the old
   // rail read as a black slab at the frame's bottom centre)
   // wave 6: a round rail (smooth-shaded, so it carries a sheen along its top) in place of the square one; same 7 cm
   // (wave 21: BALUSTRADE.rail, was 0.035; in the wall's mesh with the decking, DECK_NIGHT, so at night it takes the lamps, not the structure's navy)
   {const v=wallBatch.count;tube(wallBatch,[p[0],y0+.03,p[1]],[q[0],y1+.03,q[1]],BALUSTRADE.rail,8,C(STEPS_COLOURS.handrail));deckVerts.push([v,wallBatch.count,fl.s0-ESC_HEAD,fl.y0]);}void d;void side;void hl;
   // the escalator's stainless decking along the balustrade's foot: wave 5, a 0.14 m band in the newel's mid stainless (R-wv1-d2: the
   // units' balustrades read steel-clad below the glass; was a 6 cm strip; pass 1's 0.24 m pale band read as white beams; ASSUMED)
   // (wave 14, F5 item 4, s1 on 7f37b527: at the left unit's head, x 450-480, y 455-480, a dark sawtooth where the flat box and the
   // pitched one overlapped at the bend: a strip on the knots, its two sides and top, no ends, so the bends close)
   // (wave 19 pass 2: in the wall's mesh, DECK_NIGHT, so at night it reads warm grey under the lamps, not the structure's navy)
   {const nc=C(STEPS_COLOURS.newel),Y=(v:Pt,y:number,o:number):V3=>[v[0]+side[0]*o,y,v[1]+side[2]*o],ya=y0-.98,yb=y1-.98,v0=wallBatch.count;
    for(const o of [-.05,.05])wallBatch.poly([Y(p,ya,o),Y(q,yb,o),Y(q,yb+.14,o),Y(p,ya+.14,o)],undefined,{normal:[side[0]*Math.sign(o),0,side[2]*Math.sign(o)],color:nc});
    wallBatch.poly([Y(p,ya+.14,-.05),Y(q,yb+.14,-.05),Y(q,yb+.14,.05),Y(p,ya+.14,.05)],undefined,{facing:[0,1,0],color:nc});deckVerts.push([v0,wallBatch.count,fl.s0-ESC_HEAD,fl.y0]);}}
  // the handrail runs on flat over the head of the flight and round the top of its newel, so it reads as one continuous rail
  {const h0=f.at(sE,t),hb=f.at(Math.max(0,sE-.45),t),dd=unit([h0[0]-hb[0],0,h0[1]-hb[1]]),sd=unit([-dd[2],0,dd[0]]);
   const railV0=wallBatch.count;obox(wallBatch,[(h0[0]+hb[0])/2,fl.y0+1.03,(h0[1]+hb[1])/2],dd,up,sd,[Math.hypot(h0[0]-hb[0],h0[1]-hb[1])/2+.03,BALUSTRADE.rail,BALUSTRADE.rail],C(STEPS_COLOURS.handrail));
   // the newel: a solid half-round end of brushed steel closing the balustrade (top at the rail), the black rail hugging only the upper
   // part of its edge; nothing black below that, nothing to the floor. Wave 4: radius 0.36 m (was 0.5) and a mid stainless tone, so the
   // near newels read slim (the scorer saw large white hoops at x 170-300 in wv-waverley-steps; R-wv1-d2; ASSUMED)
   const R=NEWEL_R,cy=fl.y0+1-NEWEL_R,arc=(k:number,r=R):V3=>{const a=Math.PI*k/8;return [hb[0]-dd[0]*r*Math.sin(a),cy+r*Math.cos(a),hb[1]-dd[2]*r*Math.sin(a)];};
   // wave 14 (F5 item 2, R-wv1-d2): the newel a glass half-disc in the balustrade's plane, glass down to a low stainless plinth
   // (NEWEL_PLINTH), the black rail looping the whole way round its edge to its foot (was a solid steel half-round on a steel pedestal)
   {const yP=fl.y0+NEWEL_PLINTH,G=(v:Pt|V3,y:number):V3=>v.length===3?[v[0],y,v[2]]:[v[0],y,v[1]],e:V3=[hb[0]-dd[0]*R,0,hb[1]-dd[2]*R];
    paneTwice([G(hb,yP),G(h0,yP),G(h0,fl.y0+1),G(hb,fl.y0+1)],sd);paneTwice([G(e,yP),G(hb,yP),G(hb,cy),G(e,cy)],sd);
    paneTwice([[hb[0],cy,hb[1]],...Array.from({length:9},(_,k)=>arc(k))],sd);
    // pass 2 (the w14 steps p1 scorer: the rails' loops ended in mid-air over glass nearly invisible; R-wv1-d2's glass edges catch the
    // light): the glass's upright end under the loop a bright polished edge from the plinth to the loop's mid-height (ASSUMED)
    // (in the wall's mesh, so by night it takes the canopy lamps' light, not the structure's navy)
    obox(wallBatch,[e[0],(yP+cy)/2,e[2]],dd,up,sd,[.012,(cy-yP)/2,.014],C(STEPS_COLOURS.fixing));}
   const rail=(k:number)=>arc(k,R+.02);for(let k=0;k<8;k++){const e=(a:V3,b:V3):V3=>[a[0]+(a[0]-b[0])*.12,a[1]+(a[1]-b[1])*.12,a[2]+(a[2]-b[2])*.12];
    tube(wallBatch,e(rail(k),rail(k+1)),e(rail(k+1),rail(k)),BALUSTRADE.rail,8,C(STEPS_COLOURS.handrail));}
   {const b=rail(8);tube(wallBatch,b,[b[0]+dd[0]*.2,b[1],b[2]+dd[2]*.2],BALUSTRADE.rail,8,C(STEPS_COLOURS.handrail));}// the rail's return under the newel
   deckVerts.push([railV0,wallBatch.count,fl.s0-ESC_HEAD,fl.y0]);
   // wave 5 (R-wv1-d2): under each newel a stainless pedestal from the floor to the newel's foot, flush with the newel's end and running
   // on to the glass, so the balustrade's end reaches the floor; on its end face the unit's indicator, green on the west unit (the
   // outer newel, way in) and red on the east unit (the middle newel, which faces the head-landing eye; the east unit's outer newel is
   // out of its view) (ASSUMED: the west unit runs down). Pass 1 of the wave stood a lone plinth in front of the newel, only green seen
   // wave 10: every balustrade has a stair on its far side (outer: -1 toward t 0, +1 toward t 1). The frozen head eye stands at t 0.3,
   // over the west unit, and the east unit's newels fall outside its frame, so the indicators sit on the west unit's two newels: green
   // on the middle stair's side, red on the far side (R-wv1-d2 shows both colours at the units' heads; which newel carries which is ASSUMED)
   const unitOf=S.escalator.findIndex(u=>{const W=escWell(u);return Math.abs(t-W.left)<1e-9||Math.abs(t-W.right)<1e-9;}),isLeft=Math.abs(t-escWell(S.escalator[unitOf]).left)<1e-9;
   const outer=isLeft?-1:1,lampCol=unitOf!==0?null:isLeft?STEPS_COLOURS.lampStop:STEPS_COLOURS.lampGo;
   {const e:V3=[hb[0]-dd[0]*R,0,hb[1]-dd[2]*R],L=Math.hypot(h0[0]-e[0],h0[1]-e[2]),ph=NEWEL_PLINTH;// (wave 14: the low plinth, was the pedestal to the newel's foot, cy - R + 0.02)
    // (wave 19 pass 2b: in the wall's mesh with the decking, DECK_NIGHT, so the stainless at a unit's head is one tone at night; left in
    // the structure it read navy beside the warm-lit decking)
    {const v=wallBatch.count;obox(wallBatch,[(e[0]+h0[0])/2,fl.y0+ph/2,(e[2]+h0[1])/2],dd,up,sd,[L/2,ph/2,.045],C(STEPS_COLOURS.newel));deckVerts.push([v,wallBatch.count,fl.s0-ESC_HEAD,fl.y0]);}
    // wave 5 pass 2c: the indicator is a lamp set in the pedestal's top just behind the newel, where the balustrade glass starts, facing
    // up (with the heads 1 m up the landing a lamp at the pedestal's foot fell below the frozen eye's frame, and the middle newel's end
    // lies outside it to the left; ASSUMED). The lamp goes in the wall's mesh, so the night lights it whole (its pool set below)
    // (pass 2d: a flush round light 3 cm across, about 12 px from the head; the 12 x 7 cm raised bar read as a 65 x 40 px slab)
    // (the near newel's green sits toward the west edge of the pedestal: in line, the rail above hid it from the head-landing eye)
    if(lampCol!==null){const hc=f.at(sE-INDICATOR_BACK,t),hw=f.at(sE-INDICATOR_BACK,t-.01),wd=unit([hw[0]-hc[0],0,hw[1]-hc[1]]),off=t<.3?-.026:.026;// (wave 10: each lamp toward the head eye's side of its rail, the eye at t 0.3)
     const h1:Pt=[hc[0]+wd[0]*off,hc[1]+wd[2]*off],i0=wallBatch.count,ly=fl.y0+ph+.002;
     wallBatch.poly(Array.from({length:8},(_,k)=>{const a=-k*Math.PI/4;return [h1[0]+(dd[0]*Math.cos(a)+sd[0]*Math.sin(a))*INDICATOR_R,ly,h1[1]+(dd[2]*Math.cos(a)+sd[2]*Math.sin(a))*INDICATOR_R] as V3;}),undefined,{facing:[0,1,0],color:C(lampCol)});
     indicatorVerts.push([i0,wallBatch.count]);lampVerts.push([i0,wallBatch.count]);indicatorAt.push({x:h1[0],y:ly,z:h1[1],red:lampCol===STEPS_COLOURS.lampStop});lamps2++;}}
   // and on the stair's side of an outer balustrade, stainless posts every 1.2 m carrying a stainless handrail 0.9 m over the stair's
   // pitch line (R-wv1-d2: the glass balustrades beside the stairs have steel posts and rails; ASSUMED spacing)
   // (wave 10: only beside the two side stairs, as before; the middle stair runs between the units' own balustrades)
   // (wave 13 pass 2: beside every balustrade a stair stands by, none on the units' shared one; the wide stair's centre rail below)
   const W0=escWell(S.escalator[unitOf]),shared=isLeft?W0.leftShared:W0.rightShared;
   if(!shared){const tt=t+outer*.012,pl=(s:number)=>fl.y0+(fl.y1-fl.y0)*(s-fl.s0)/(fl.s1-fl.s0),steel=C(STEPS_COLOURS.steel);
    for(let k=0;k<n;k++){const sa=fl.s0+(fl.s1-fl.s0)*k/n,sb=fl.s0+(fl.s1-fl.s0)*(k+1)/n,p=f.at(sa,tt),q=f.at(sb,tt),y0=pl(sa)+.9,y1=pl(sb)+.9;
     const d=unit([q[0]-p[0],y1-y0,q[1]-p[1]]),side=unit([-(q[1]-p[1]),0,q[0]-p[0]]);
     obox(paint,[(p[0]+q[0])/2,(y0+y1)/2,(p[1]+q[1])/2],d,up,side,[Math.hypot(q[0]-p[0],y1-y0,q[1]-p[1])/2,.022,.022],steel);}
    const L=fl.s1-fl.s0,m=Math.max(2,Math.round(L/1.2));
    for(let k=0;k<=m;k++){const sp=fl.s0+.1+(L-.2)*k/m,p=f.at(sp,tt),yt=pl(sp)+.9,yf=pl(sp)-.2;
     obox(paint,[p[0],(yt+yf)/2,p[1]],dd,up,sd,[.022,(yt-yf)/2,.022],steel);stairPosts++;}}}
 }
 // wave 13 pass 2 (R-wv1-d2): down the wide stair's centre a thin stainless tube handrail 0.9 m over its pitch line on tube posts every
 // 1.2 m (ASSUMED: 25 mm rail, 20 mm posts, 6 facets)
 for(const fl of flights){const pl=(s:number)=>fl.y0+(fl.y1-fl.y0)*(s-fl.s0)/(fl.s1-fl.s0),steel=C(STEPS_COLOURS.steel),T=WIDE_STAIR_RAIL,P=(s:number,y:number):V3=>{const p=f.at(s,T);return [p[0],y,p[1]];};
  tube(paint,P(fl.s0-.3,fl.y0+.9),P(fl.s0,fl.y0+.9),.025,6,steel);
  for(let k=0;k<4;k++){const sa=fl.s0+(fl.s1-fl.s0)*k/4,sb=fl.s0+(fl.s1-fl.s0)*(k+1)/4;tube(paint,P(sa,pl(sa)+.9),P(sb,pl(sb)+.9),.025,6,steel);}
  const L=fl.s1-fl.s0,m=Math.max(2,Math.round(L/1.2));
  for(let k=0;k<=m;k++){const sp=fl.s0+.1+(L-.2)*k/m;tube(paint,P(sp,pl(sp)-.2),P(sp,pl(sp)+.9),.02,6,steel);stairPosts++;}}
 // the canopy: knots every 4 m along the strip, each 4.5 m over the highest tread within 8 m; a low ridge on the centreline
 const level=(s:number)=>{let y=-Infinity;for(const tr of treads)if(tr.s1>=s-8&&tr.s0<=s+8)y=Math.max(y,tr.y);return y;};
 const knots:number[]=[];for(let s=0;s<f.length;s+=4)knots.push(s);knots.push(f.length);
 const ch=knots.map(s=>level(s)+S.clearance);
 for(let i=1;i<ch.length;i++)ch[i]=Math.min(ch[i],ch[i-1]);// never rising toward the foot
 // wave 6 (R-wv1-d2, the scorer: the barrel's curved beams read as open arched ribs): a shallow pitched roof, two flat planes rising
 // S.barrel to a ridge on the centreline, so every transverse beam is straight
 const arch=(t:number)=>S.barrel*(1-Math.abs(2*Math.max(0,Math.min(1,(t-.02)/.96))-1));
 const pitch=(t:number)=>FAN.back*(1-Math.abs(2*Math.max(0,Math.min(1,(t-.02)/.96))-1));
 const roofVerts:[number,number][]=[],headTie:[number,number,number,number][]=[];let diagonals=0,braces=0,paneBars=0,beams=0,fan:{ribs:number;fixings:number;s1:number;front:number[]}|null=null;
 const row=(s:number,t:number,y:number):V3=>{const p=f.at(s,t);return [p[0],y,p[1]];};
 const steelOf0=(i:number)=>C(i<=STEPS_WALL.darkBays?STEPS_COLOURS.headSteel:STEPS_COLOURS.mullion);
 for(let i=0;i+1<knots.length;i++){
  const s0=knots[i],s1=knots[i+1],y0=ch[i],y1=ch[i+1];
  // wave 6 (R-wv2-b3): over the head, the first bay is the fanned glass canopy: ribs fanning from the bay's back toward a wavy front
  // edge over Princes Street, glass between them on stainless point fixings, a wavy stone fascia under the edge on two stainless piers
  // wave 15 (the w15 steps p1 capture: with the roof flattened the fan lay flat and read smaller from wv-balmoral-east-end): the fan keeps
  // its own ridge, FAN.back over the eave (the wave 13 roof's). Pass 2 (the w15 steps p1 scorer: from wv-balmoral-east-end, x 954-1007,
  // y 636-658, BASE's white-framed glazed gable behind the fan became a dim grey wedge with trees through it): the fan's dark bays behind
  // it (STEPS_WALL.darkBays) keep that ridge too, as BASE drew them, and the roof flattens only past them, under a glazed gable (A, below)
  if(i===0){fan=fanCanopy(paint,glass,f,s0,s1,y0,y1,pitch,treads[0].y);continue;}
  const A=i<=STEPS_WALL.darkBays?pitch:arch;
  // wave 45 (F5 night, both scorers on 6e336ca8: x 320-780 y 0-280 of wv-waverley-steps, navy beams beside cream trees): past the dark
  // bays the bay's steel goes in the wall's mesh, lit at night as the trees' arm tops are (roofVerts), not the structure's navy
  const rb=i>STEPS_WALL.darkBays&&wallBatch!==paint?wallBatch:paint,rv0=rb.count,steelOf=(k:number)=>rb===paint?steelOf0(k):C(ROOF_STEEL_W45);
  // the gable where the ridged bays meet the flat roof: glass in ROOF_LAYERS layers 2 cm apart, sky-lit (normals up)
  if(i===STEPS_WALL.darkBays+1){const back=unit([f.at(s0+1,.5)[0]-f.at(s0,.5)[0],0,f.at(s0+1,.5)[1]-f.at(s0,.5)[1]]),G=(t:number,y:number,k:number):V3=>{const p=row(s0,t,y);return [p[0]-back[0]*.02*k,p[1],p[2]-back[2]*.02*k];};
   for(let l=0;l<ROOF_LAYERS;l++)for(const [ta,tb] of [[.02,.5],[.5,.98]])glass.poly([G(ta,y0+arch(ta),l),G(tb,y0+arch(tb),l),G(tb,y0+pitch(tb),l),G(ta,y0+pitch(ta),l)],undefined,{facing:[-back[0],0,-back[2]],normals:[[0,1,0],[0,1,0],[0,1,0],[0,1,0]]});}
  // (pass 3, the w15 steps p2 scorer: from the head eye, x 430-570, y 0-52, the gable showed the hotel untinted, a dark hole in the pale
  // roof: its layers were wound away from the eye, so the two-sided material flipped their normals down; now they face it, lit as the sky lights them)
  // wave 7 pass 2 (the scorer from wv-balmoral-east-end: "a white truss arch" over the head, which hid the fan): the two bays behind
  // the fan are framed in dark grey steel, so the fan's glass reads in front of them (ASSUMED tone)
  for(let j=0;j<8;j++){const ta=.02+.96*j/8,tb=.02+.96*(j+1)/8;
   // (wave 15, F5 item 1: the station roof read through the panes; R-wv1-d2's roof glass reads pale: each pane drawn ROOF_LAYERS times,
   // 2 cm apart, so the shared glass's tint (opacity 0.32 a layer) builds to about 0.7 overhead; the material is two-sided)
   // (p2: the layers face the eye below but are shaded as lit through the glass, normals up, as the pane bars; as back faces, lit
   // from below, they read smoked grey where R-wv1-d2's glass reads pale. Pass 2, the w15 steps p1 scorer: the station facade still
   // ghosted through at x 340-800, y 0-120: the top layer too, was facing the sky)
   // (pass 3, the same scorer: from wv-balmoral-east-end, x 955-970, y 638-652, the fan's first bay's left rafter read dark under the
   // layered glass, where BASE had it white: that bay, out of the head eye's frame, keeps BASE's one sky-facing pane)
   if(i===1)glass.poly([row(s0,ta,y0+A(ta)),row(s1,ta,y1+A(ta)),row(s1,tb,y1+A(tb)),row(s0,tb,y0+A(tb))],undefined,{facing:[0,1,0]});
   else for(let l=0;l<ROOF_LAYERS;l++)for(const dy of [-.02*l])glass.poly([row(s0,ta,y0+A(ta)+dy),row(s1,ta,y1+A(ta)+dy),row(s1,tb,y1+A(tb)+dy),row(s0,tb,y0+A(tb)+dy)],undefined,{facing:[0,-1,0],normals:[[0,1,0],[0,1,0],[0,1,0],[0,1,0]]});}
  for(const t of [.02,.5,.98]){const a=row(s0,t,y0+A(t)),b=row(s1,t,y1+A(t));strutLog?.push([[a[0],a[1]-.06,a[2]],[b[0],b[1]-.06,b[2]],STEPS_SHADE_W48.mullion]);// wave 48: it casts (waverley-stepsshade-w48.ts)
   obox(rb,[(a[0]+b[0])/2,(a[1]+b[1])/2-.06,(a[2]+b[2])/2],unit([b[0]-a[0],b[1]-a[1],b[2]-a[2]]),up,unit([-(b[2]-a[2]),0,b[0]-a[0]]),[Math.hypot(b[0]-a[0],b[1]-a[1],b[2]-a[2])/2,.07,.07],steelOf(i));}
  // wave 4 (R-wv1-d2): the pane grid, flat bars 6 cm wide just under the glass: one along each strip edge between the three mullions,
  // and one across every strip every PANE m between the beams (seen from below only: they face down)
  const bar=(sa:number,ta:number,sb:number,tb:number,ya:number,yb:number)=>{const a=row(sa,ta,ya-.03),b=row(sb,tb,yb-.03),d=unit([b[0]-a[0],0,b[2]-a[2]]),w:V3=[-d[2]*.03,0,d[0]*.03];strutLog?.push([a,b,STEPS_SHADE_W48.bar]);// wave 48: it casts
   // wave 9 (F5 item 2: the bars read near-black lines over the head landing; R-wv1-d2's are pale): shaded as lit through the glass
   // (normals up; the face still turned down, to the eye below), so a thin bar reads its paint's pale grey, not its unlit underside
   rb.poly([[a[0]-w[0],a[1],a[2]-w[2]],[a[0]+w[0],a[1],a[2]+w[2]],[b[0]+w[0],b[1],b[2]+w[2]],[b[0]-w[0],b[1],b[2]-w[2]]],undefined,{facing:[0,-1,0],normals:[[0,1,0],[0,1,0],[0,1,0],[0,1,0]],color:steelOf(i)});};
  for(let j=1;j<STEPS_ROOF.strips;j++)if(2*j!==STEPS_ROOF.strips){const t=.02+.96*j/STEPS_ROOF.strips;bar(s0,t,s1,t,y0+A(t),y1+A(t));}
  // wave 46 pass 2 (the w46 stepsfit p1 scorer: R-wv1-d2's dense pane mullions): in the near flat bays a bar down each strip's middle too
  if(i>STEPS_WALL.darkBays&&s0<PANE_BARS_W46.to)for(let j=0;j<STEPS_ROOF.strips;j++){const t=.02+.96*(j+.5)/STEPS_ROOF.strips;bar(s0,t,s1,t,y0+A(t),y1+A(t));paneBars++;}// wave 13: a bar down every strip (wave 6 had one every half strip)
  const n=Math.max(1,Math.round((s1-s0)/PANE));
  for(let k=1;k<n;k++){const s=s0+(s1-s0)*k/n,y=y0+(y1-y0)*k/n;for(const [ta,tb] of [[.02,.5],[.5,.98]])bar(s,ta,s,tb,y+A(ta),y+A(tb));}// (one bar a plane: the planes are flat)
  // the transverse beam under each knot: a deep steel box across the barrel (R-wv1-d2: transverse steel beams; wave 4: 0.32 m deep, was
  // a 0.18 m rib; ASSUMED)
  // wave 6: one straight beam a plane, and a second beam mid-bay (R-wv1-d2: transverse beams every 2 m or so; ASSUMED)
  for(const sb of [s0,(s0+s1)/2]){const yb=y0+(y1-y0)*(sb-s0)/(s1-s0);
   // wave 13: mid-bay, a horizontal tie at the eave across the strip, where the trees' arms meet it (R-wv1-d2)
   // wave 46 (F6 night, the w45 p1 scorer and s2 on 39c3e14a: x 320-780 y 55-90, the head beam navy beside the lit steel): the last
   // dark bay's tie, across the head eye's frame top, in the wall's mesh in the flat bays' steel, lit as they are (roofVerts); the dark
   // bays' rafters and bars keep the head's steel in the structure (waves 7, 15: wv-balmoral-east-end)
   if(sb!==s0){const hb=i===STEPS_WALL.darkBays&&wallBatch!==paint,tb=hb?wallBatch:rb,tv0=tb.count,a=row(sb,.02,yb-STEPS_ROOF.tie/2),b=row(sb,.98,yb-STEPS_ROOF.tie/2);strutLog?.push([a,b,STRUT_SHADE_W47.tie]);obox(tb,[(a[0]+b[0])/2,a[1],(a[2]+b[2])/2],unit([b[0]-a[0],0,b[2]-a[2]]),up,unit([-(b[2]-a[2]),0,b[0]-a[0]]),[Math.hypot(b[0]-a[0],b[2]-a[2])/2,STEPS_ROOF.tie/2,.11],hb?C(ROOF_STEEL_W45):steelOf(i));if(hb){roofVerts.push([tv0,tb.count]);headTie.push([tv0,tb.count,a[1]+STEPS_ROOF.tie/2,STEPS_ROOF.tie]);}beams++;continue;}
   for(const [ta,tb] of [[.02,.5],[.5,.98]]){const a=row(sb,ta,yb+A(ta)-.2),b=row(sb,tb,yb+A(tb)-.2),d=unit([b[0]-a[0],b[1]-a[1],b[2]-a[2]]);strutLog?.push([a,b,STEPS_SHADE_W48.beam]);// wave 48: it casts
    obox(rb,[(a[0]+b[0])/2,(a[1]+b[1])/2,(a[2]+b[2])/2],d,unit([-d[1]*d[0],1-d[1]*d[1],-d[1]*d[2]]),unit([-(b[2]-a[2]),0,b[0]-a[0]]),[Math.hypot(b[0]-a[0],b[1]-a[1],b[2]-a[2])/2+.03,.16,.08],steelOf(i));}
   beams++;}
  // wave 45 (F5, both scorers on 6e336ca8: x 320-780 y 0-280 of wv-waverley-steps, plain crossbeams where R-wv1-d2 has triangulated
  // framing): under each plane a diamond of round diagonals, from the knot beam's ends to the plane's middle at the mid-bay tie and on
  // to the next knot's beam, STEPS_FRAMING_W45, in the bay's steel
  if(i>STEPS_WALL.darkBays&&s0<STEPS_FRAMING_W45.to){const D=STEPS_FRAMING_W45,sm=(s0+s1)/2,P=(s:number,t:number):V3=>row(s,t,y0+(y1-y0)*(s-s0)/(s1-s0)+A(t)-D.drop);
   for(const [ta,tb] of [[.02,.5],[.5,.98]]){const tm=(ta+tb)/2;for(const [p,q] of [[P(s0,ta),P(sm,tm)],[P(sm,tm),P(s1,ta)],[P(s0,tb),P(sm,tm)],[P(sm,tm),P(s1,tb)]] as [V3,V3][]){tube(rb,p,q,STEPS_FRAMING_W46.r,D.sides,steelOf(i));diagonals++;}
    // wave 46 (F5, both frontage scorers on 39c3e14a and the w45 p1 scorer: x 320-780 y 0-280, the rods wire-thin and sparse; R-wv1-d2's
    // framing tubular and densely triangulated): the members STEPS_FRAMING_W46.r, and in the near bays a crossing diamond, from the knot
    // beam's middle to the plane's edges at the mid-bay tie and on to the next knot's middle
    if(s0<STEPS_FRAMING_W46.dense)for(const [p,q] of [[P(s0,tm),P(sm,ta)],[P(sm,ta),P(s1,tm)],[P(s0,tm),P(sm,tb)],[P(sm,tb),P(s1,tm)]] as [V3,V3][]){tube(rb,p,q,STEPS_FRAMING_W46.r,D.sides,steelOf(i));braces++;}}}
  if(rb!==paint)roofVerts.push([rv0,rb.count]);
 }
 // the trees: a round white tube on every second landing's centre below the head landing (one on the head stood full height in the
 // head-landing eye's face), splaying in six round arms to the canopy (R-wv1-d2)
 const trees:{x:number;z:number;y0:number;y1:number;arms:number;fittings:number;twigs:number;base:number;reach:number;armTops:{s:number;y:number}[];ties:number[]}[]=[],white=C(STEPS_COLOURS.tree),TS=STEPS_WALL.treeSides;
 const eave=(s:number)=>{let i=0;while(i+1<knots.length-1&&knots[i+1]<s)i++;return ch[i]+(ch[i+1]-ch[i])*(s-knots[i])/(knots[i+1]-knots[i]);};
 // wave 7 pass 2 (R-wv1-d2, the coordinator: the far end faded into distance): the cover's foot closed by a green-tinted glazed screen
 // from the last landing to the eave, in two tones (darker low), with steel mullions every 1.2 m, both faces drawn (ASSUMED)
 {const L=f.length,yf=treads[treads.length-1].y,ye=eave(L)-.1,mid=(yf+ye)/2,nb=unit([f.at(L-1,.5)[0]-f.at(L,.5)[0],0,f.at(L-1,.5)[1]-f.at(L,.5)[1]]),sc=(t:number,y:number):V3=>row(L-.05,t,y);
  for(const [ya,yb,col] of [[yf,mid,STEPS_COLOURS.endScreen[0]],[mid,ye,STEPS_COLOURS.endScreen[1]]] as [number,number,number][]){const q=[sc(.03,ya),sc(.97,ya),sc(.97,yb),sc(.03,yb)];
   paint.poly(q,undefined,{normal:nb,color:C(col)});paint.poly([...q].reverse(),undefined,{normal:[-nb[0],0,-nb[2]],color:C(col)});}
  const m=Math.round(f.width(L)*.94/1.2);for(let k=1;k<m;k++){const t=.03+.94*k/m,a=f.at(L-.08,t);paint.poly([[a[0],yf,a[1]],[a[0],ye,a[1]],[a[0]+nb[0]*.001,ye,a[1]+nb[2]*.001]].length?[row(L-.08,t-.006,yf),row(L-.08,t+.006,yf),row(L-.08,t+.006,ye),row(L-.08,t-.006,ye)]:[],undefined,{normal:nb,color:C(STEPS_COLOURS.headSteel)});}}
 // wave 14 (F5 night): the trunks and arms in the wall's mesh, so after dark the canopy lamps light them (TREE_NIGHT); the bases stay stone
 const tb=wallBatch,treeVerts:{v0:number;v1:number;y0:number;y1:number;across:V3;s:number}[]=[];
 const tree=(s:number,t:number,y0:number,arms:{s:number;t:number}[],shadeFoot=false,fitted=true,RT:number=S.tree,fs=1)=>{const c=f.at(s,t),yc=eave(s),fork=y0+(yc-y0)*STEPS_ROOF.fork,v0=tb.count;let fittings=0;// (wave 21: RT, the trunk's radius; fs, the fittings' scale)
  // wave 15 (F5 item 3, s1 on 55ec11cb: x 120-270, y 455-540 and x 545-585, y 460-478 of wv-waverley-steps, grey collar plinths;
  // R-wv1-d2's trunks run straight into the floor): the trunk from 5 cm under the floor, no stone base (was TREE_BASE, wave 5)
  // (pass 2, the w15 steps p1 scorer: the near trunk's foot read pasted on, x 145-250, y 520-535): the trunk's foot segment, FOOT_SHADE.h m
  // high, darkens to FOOT_SHADE.dark at the floor, as shaded by the floor and the trunk itself (ASSUMED)
  // (the near tree only: the others' feet stand far down the run)
  const yF=shadeFoot?y0+FOOT_SHADE.h:y0-.05;
  if(shadeFoot){const v=tb.count;tube(tb,[c[0],y0-.05,c[1]],[c[0],yF,c[1]],RT,TS,white);for(let q=v;q<tb.count;q++)if(tb.positions[3*q+1]<y0)for(let k=0;k<3;k++)tb.colors[3*q+k]*=FOOT_SHADE.dark;}
  tube(tb,[c[0],yF,c[1]],[c[0],fork+RT,c[1]],RT,TS,white);
  // pass 2 (the w14 steps p1 scorer: the near trunk ended in a hard faceted ring where the arms branch, x 105-205, y 180-190): the
  // trunk's top rounds over in a smooth-shaded shoulder (TREE_CROWN: height and radius of each ring, of the trunk's radius) among the
  // arms' roots, so it closes into the fork (ASSUMED shape)
  {const R=RT,y1=fork+R,rings=TREE_CROWN.map(([h,k])=>[y1+h*R,k*R] as const),dir=(a:number):V3=>[Math.cos(a),0,Math.sin(a)];
   const seg=rings.slice(1).map(([y,r],i)=>{const [ya,ra]=rings[i],l=Math.hypot(y-ya,ra-r);return [(y-ya)/l,(ra-r)/l] as const;});
   const nr=rings.map((_,i)=>i===0?[1,0] as const:i===rings.length-1?seg[i-1]:[(seg[i-1][0]+seg[i][0])/2,(seg[i-1][1]+seg[i][1])/2] as const);
   for(let i=0;i+1<rings.length;i++)for(let k=0;k<TS;k++){const a0=k*2*Math.PI/TS,a1=(k+1)*2*Math.PI/TS,P=(j:number,a:number):V3=>{const d=dir(a);return [c[0]+d[0]*rings[j][1],rings[j][0],c[1]+d[2]*rings[j][1]];},
    N=(j:number,a:number):V3=>{const d=dir(a),[h,v]=nr[j],l=Math.hypot(h,v);return [d[0]*h/l,v/l,d[2]*h/l];};
    tb.poly([P(i,a0),P(i,a1),P(i+1,a1),P(i+1,a0)],undefined,{normals:[N(i,a0),N(i,a1),N(i+1,a1),N(i+1,a0)],color:white});}}
  const tops=arms.map(a=>({s:a.s,y:eave(a.s)-STEPS_ROOF.tie}));
  for(const [k,a] of arms.entries()){const e=f.at(a.s,a.t);tube(tb,[c[0],fork,c[1]],[e[0],tops[k].y,e[1]],RT*STEPS_ROOF.arm,STEPS_ROOF.armSides,white);
   // wave 15 (F5, the w14 steps p3 scorer: the arms ended bare on the ties; R-wv1-d2 shows a cast node where each arm meets its beam):
   // a clamp block (TREE_CLAMP) hugging the tie's underside round the arm's end, in the trees' white
   const K=TREE_CLAMP,acr=unit([f.at(a.s,1)[0]-f.at(a.s,0)[0],0,f.at(a.s,1)[1]-f.at(a.s,0)[1]]),alg:V3=[-acr[2],0,acr[0]];
   // (wave 21 pass 2, the w21 steps p1 scorer: the near tree's arm end showed flat beside its clamp, near x 480, y 95 of
   // wv-waverley-steps): on the near tree (fs != 1) the clamp reaches down and across over the whole arm end, its top unchanged
   {const big=fs!==1,ar=RT*STEPS_ROOF.arm,hw=big?Math.max(K.w/2,ar+.03):K.w/2,hd=big?Math.max(K.d/2,ar+.03):K.d/2,yb=big?tops[k].y-ar-.02:tops[k].y-K.lap,yt=tops[k].y+K.h-K.lap;
    obox(tb,[e[0],(yb+yt)/2,e[1]],acr,up,alg,[hw,(yt-yb)/2,hd],white);}
   // wave 19 (F5 item 1, R-wv1-d2): a cluster of fittings at the junction (TREE_FITTINGS): floodlight cans either side along the tie,
   // each on a short stem, aimed down and away from the trunk, a dark lens at its mouth (a quad, so the near tree's facet loop keeps its 4-vertex stride); a camera hung on a stem beside the clamp
   if(fitted){const T0=TREE_FITTINGS,FT={...T0,r:T0.r*fs,len:T0.len*fs,stem:T0.stem*fs,splay:T0.splay*fs,camDrop:T0.camDrop*fs,cam:T0.cam.map(v=>v*fs)},fc=C(FT.colour),lc=C(FT.lens),yk=tops[k].y-.02,out=Math.sign((a.t-t)||1);
   for(let j=0;j<FT.cans;j++){const sg=j%2?-1:1,m:V3=[e[0]+acr[0]*sg*FT.splay,yk,e[1]+acr[2]*sg*FT.splay],h:V3=[m[0],yk-FT.stem,m[2]];
    tube(tb,m,h,.018,4,fc);
    const dir=unit([acr[0]*sg*.5+alg[0]*.35*out,-1,acr[2]*sg*.5+alg[2]*.35*out]),p0:V3=[h[0]-dir[0]*FT.len*.35,h[1]-dir[1]*FT.len*.35,h[2]-dir[2]*FT.len*.35],p1:V3=[h[0]+dir[0]*FT.len*.65,h[1]+dir[1]*FT.len*.65,h[2]+dir[2]*FT.len*.65];
    tube(tb,p0,p1,FT.r,6,fc);
    const u=unit(Math.abs(dir[1])<.9?[dir[2],0,-dir[0]]:[1,0,0]),w:V3=[dir[1]*u[2]-dir[2]*u[1],dir[2]*u[0]-dir[0]*u[2],dir[0]*u[1]-dir[1]*u[0]];
    tb.poly(Array.from({length:4},(_,i)=>{const an=-i*Math.PI/2;return [p1[0]+(u[0]*Math.cos(an)+w[0]*Math.sin(an))*FT.r*.9,p1[1]+(u[1]*Math.cos(an)+w[1]*Math.sin(an))*FT.r*.9,p1[2]+(u[2]*Math.cos(an)+w[2]*Math.sin(an))*FT.r*.9] as V3;}),undefined,{normal:dir,color:lc});fittings++;}
   {const c0:V3=[e[0]+alg[0]*(K.d/2+.08)*out,yk,e[1]+alg[2]*(K.d/2+.08)*out],c1:V3=[c0[0],yk-FT.camDrop,c0[2]];tube(tb,c0,c1,.018,4,fc);
    const cd=unit([alg[0]*out,-.35,alg[2]*out]);obox(tb,[c1[0]+cd[0]*.05,c1[1]-FT.cam[1],c1[2]+cd[2]*.05],cd,unit([-cd[0]*cd[1],1-cd[1]*cd[1],-cd[2]*cd[1]]),acr,[FT.cam[2],FT.cam[1],FT.cam[0]],fc);fittings++;}}}
  treeVerts.push({v0,v1:tb.count,y0,y1:Math.max(...tops.map(q=>q.y)),across:unit([f.at(s,1)[0]-f.at(s,0)[0],0,f.at(s,1)[1]-f.at(s,0)[1]]),s});
  return {x:c[0],z:c[1],y0,y1:yc,arms:arms.length,base:0,clamps:arms.length,fittings,reach:Math.max(...arms.map(a=>Math.abs(a.t-t)))*f.width(s),armTops:tops};};
 const ties=knots.slice(0,-1).map((k,i)=>(k+knots[i+1])/2).filter(m=>m>knots[1]-1e-6);
 treads.filter(t=>!t.flight&&t.s0>0&&t.s1-t.s0>=S.landing-1e-6).forEach((tr,k)=>{
  // wave 6 (R-wv1-d2, the scorer: many more tree members): a tree on every landing below the head, not every second
  const s=(tr.s0+tr.s1)/2;
  // wave 4 (R-wv1-d2): the arms splay wide, out to the strip's outer fifths, to carry the roof (were 0.3 of the width; ASSUMED)
  // wave 13 (F5 item 2): four heavy arms, each up to the underside of the nearest mid-bay tie at least 1.2 m along either way (the ties
  // stand at the knots' midpoints, every 4 m), not six arms and four twigs into the glass
  // (wave 14: the pair behind splayed STEPS_ROOF.splay[0], the pair ahead STEPS_ROOF.splay[1])
  const behind=ties.filter(m=>m<=s-1.2),back=behind.at(-1)!,fwd=ties.find(m=>m>=s+1.2)??behind.at(-2)!;// (the last tree, with no tie ahead of it, reaches back to the two behind)
  const [w0,w1]=STEPS_ROOF.splay,arms=[{s:back,t:.5+w0},{s:back,t:.5-w0},{s:fwd,t:.5+w1},{s:fwd,t:.5-w1}];
  trees.push({...tree(s,.5,tr.y,arms,false,k<TREE_FITTINGS.trees),twigs:0,ties});
 });
 // wave 14 (F5 item 1, R-wv1-d2): the near tree at the head landing's hotel side (NEAR_TREE), its arms up to the first two ties
 const nearTree=wallBatch!==paint?{...tree(NEAR_TREE.s,NEAR_TREE.t,treads[0].y,ties.slice(0,2).flatMap((m,i)=>NEAR_TREE.reach[i].map(t=>({s:m,t}))),true,true,NEAR_TREE.r,NEAR_TREE.fit),s:NEAR_TREE.s,t:NEAR_TREE.t,ties:ties.slice(0,2)}:null;
 // wave 14 pass 3 (the w14 steps p1 scorer: from wv-balmoral-east-end, x 958-990, y 650-710, the near tree a white strut in the gap
 // between the hotel and the mall, about 221 by day on a 120-140 surround): its daylight comes in at the cover's open end on Princes
 // Street, so the steel turned into the covered run and toward the hotel's wall, about 2 m off, stands in shade. Facet by facet (each
 // quad one tone, from its centre normal): a facet turned toward NEAR_SHADE.w (across toward the hotel, along down the run) darkens
 // to NEAR_SHADE.dark between `from` and `to`. The head eye looks from the open end and never sees those facets, so wv-waverley-steps
 // keeps its look. ASSUMED.
 if(nearTree){const tr=treeVerts.at(-1)!,wc=C(STEPS_COLOURS.tree),ac=tr.across,al:V3=[-ac[2],0,ac[0]],dn=f.at(NEAR_TREE.s+1,.5),up0=f.at(NEAR_TREE.s,.5);
  const sg=Math.sign((dn[0]-up0[0])*al[0]+(dn[1]-up0[1])*al[2])||1,[wa,wl]=NEAR_SHADE.w,w=unit([ac[0]*wa+al[0]*wl*sg,0,ac[2]*wa+al[2]*wl*sg]);
  for(let v=tr.v0;v+3<tr.v1;v+=4){let white=true,d=0;for(let q=v;q<v+4;q++){if(Math.abs(tb.colors[3*q]-wc[0])>1e-6||Math.abs(tb.colors[3*q+2]-wc[2])>1e-6)white=false;d+=(tb.normals[3*q]*w[0]+tb.normals[3*q+2]*w[2])/4;}
   if(!white)continue;const u=Math.max(0,Math.min(1,(d-NEAR_SHADE.from)/(NEAR_SHADE.to-NEAR_SHADE.from))),k=1-(1-NEAR_SHADE.dark)*u*u*(3-2*u);
   for(let q=v;q<v+4;q++)for(let c=0;c<3;c++)tb.colors[3*q+c]*=k;}}
 // the mall's wall on the west edge, panel by panel from under the treads up to the canopy's eave; its inner face toward the steps, its
 // outer face toward the mall's terrace. The timber stops at the terrace (the mall's roof, Princes Street level): above it, at the head,
 // glass closes the canopy's west side (R-wv2-b3), so no timber box stands up out of the street
 const wall:{s0:number;s1:number;glassTo?:number;panels:{s0:number;s1:number;y0:number;top0:number;top1:number}[]}={s0:w0,s1:w1,panels:[]},wb=wallBatch;
 // the cut: only over the head (the first STEPS_WALL.headGlass m), where the wall would stand up out of Princes Street beside the hotel:
 // there the timber stops at the terrace and a tinted glazed screen, framed, closes the side to the eave; down the run the timber rises
 // full height to the eave, so the walk is an enclosed corridor (R-wv1-d2)
 let doorLeafFrames=0;
 let entrance:{s0:number;s1:number;y:number;doorHeight:number;sidelight:number}|null=null,fascia={v0:0,v1:0,F0:0,F1:0},sidelight=0;
 let fasciaGrade:{box:[number,number];end:number;origin:Pt;along:V3;length:number;F0:number;F1:number}|null=null;
 const roofCap=input.mallRoof??Infinity,lamps:number[]=[],glassTo=Number.isFinite(roofCap)?w0+STEPS_WALL.headGlass:-Infinity;let headEnd=-Infinity;
 if(w1>w0){const cuts=[w0,...knots.filter(k=>k>w0+1e-6&&k<w1-1e-6),w1],tW=STEPS_WALL.share;let n=0;
  for(let i=0;i+1<cuts.length;i++){const m=Math.max(1,Math.round((cuts[i+1]-cuts[i])/STEPS_WALL.panel));
   for(let j=0;j<m;j++){const s0=cuts[i]+(cuts[i+1]-cuts[i])*j/m,s1=cuts[i]+(cuts[i+1]-cuts[i])*(j+1)/m,top0=eave(s0),top1=eave(s1);
    // c0, c1: the timber's top, the eave or the terrace, whichever is lower
    const head=s1<=glassTo+1e-6;if(head)headEnd=Math.max(headEnd,s1);const c0=head?Math.min(top0,roofCap):top0,c1=head?Math.min(top1,roofCap):top1;
    let y0=low(s0,s1)-.3;for(const tr of treads)if(tr.s1>s0&&tr.s0<s1)y0=Math.min(y0,tr.y-.3);
    const q=(s:number,t:number,y:number):V3=>{const p=f.at(s,t);return [p[0],y,p[1]];},col=C(STEPS_COLOURS.cladding[[0,2,1,3,2,0,3,1][n++%8]]);
    const inward=unit([f.at(s0,1)[0]-f.at(s0,0)[0],0,f.at(s0,1)[1]-f.at(s0,0)[1]]),along=unit([f.at(s1,0)[0]-f.at(s0,0)[0],0,f.at(s1,0)[1]-f.at(s0,0)[1]]);
    // wave 4 (R-wv1-d2, R-wv2-b3): on the steps' side over the head the mall's entrance frontage rises one storey over the terrace
    // (STEPS_WALL.entranceStorey) in pale grey stone-and-steel cladding, the tinted screen above it; the timber starts down the run.
    // Timber here stood in plain sight of Princes Street as a box (measured: every point of this face at s 0-10.4 has a clear line to
    // the wv-balmoral-east-end eye past the hotel's north-west corner)
    const i0=head?Math.min(top0,roofCap+STEPS_WALL.entranceStorey):top0,i1=head?Math.min(top1,roofCap+STEPS_WALL.entranceStorey):top1;
    // wave 5 (R-wv1-d2): the storey's steps face is warm timber panels, not grey tile in 0.95 m courses (pass 2's courses read as tiles
    // where the photo shows timber); one faint reveal at the panels' mid-height. Only this face: the terrace side stays glass
    wb.poly([q(s0,tW,y0),q(s0,tW,i0),q(s1,tW,i1),q(s1,tW,y0)],undefined,{normal:inward,color:head?C(STEPS_COLOURS.headTimber[[0,2,1,3,2,0,3,1][n%8]]):col});
    if(head){const yy=(i0+i1)/2-1.45;wb.poly([q(s0,tW+.008/f.width(s0),yy-.012),q(s0,tW+.008/f.width(s0),yy+.012),q(s1,tW+.008/f.width(s1),yy+.012),q(s1,tW+.008/f.width(s1),yy-.012)],undefined,{normal:inward,color:C(STEPS_COLOURS.headJoint)});}
    if(i0<top0-.01||i1<top1-.01){const mid0=(i0+top0)/2,mid1=(i1+top1)/2;
     wb.poly([q(s0,tW,i0),q(s1,tW,i1),q(s1,tW,mid1),q(s0,tW,mid0)],undefined,{normal:inward,color:C(STEPS_COLOURS.screen[0])});
     wb.poly([q(s0,tW,mid0),q(s1,tW,mid1),q(s1,tW,top1),q(s0,tW,top0)],undefined,{normal:inward,color:C(STEPS_COLOURS.screen[1])});
     obox(wb,q(s0,tW,(i0+top0)/2),along,up,inward,[.05,(top0-i0)/2,.06],C(STEPS_COLOURS.mullion));}// (wave 14: in the wall's mesh, dim at night, SCREEN_NIGHT)
    wb.poly([q(s0,0,y0),q(s1,0,y0),q(s1,0,c1),q(s0,0,c0)],undefined,{normal:[-inward[0],0,-inward[2]],color:col});
    wb.poly([q(s0,0,top0),q(s1,0,top1),q(s1,tW,top1),q(s0,tW,top0)],undefined,{facing:[0,1,0],color:head?C(STEPS_COLOURS.screen[1]):col});
    if(c0<top0-.01||c1<top1-.01){
     wb.poly([q(s0,0,c0),q(s0,0,top0),q(s1,0,top1),q(s1,0,c1)],undefined,{normal:[-inward[0],0,-inward[2]],color:C(STEPS_COLOURS.screen[1])});
     // a steel mullion at the panel's edge on the terrace side, so the glazed side reads from there
     const out=(v:V3):V3=>[v[0]-inward[0]*.06,v[1],v[2]-inward[2]*.06];
     obox(wb,out(q(s0,0,(c0+top0)/2)),along,up,inward,[.05,(top0-c0)/2,.06],C(STEPS_COLOURS.mullion));}
    // the run's two ends
    if(j===0&&i===0||j===m-1&&i===cuts.length-2){const se=j===0&&i===0?s0:s1,te=se===s0?top0:top1,ce=se===s0?c0:c1,sg=se===s0?-1:1,n:V3=[along[0]*sg,0,along[2]*sg];
     wb.poly([q(se,0,y0),q(se,tW,y0),q(se,tW,ce),q(se,0,ce)],undefined,{normal:n,color:col});
     // over the terrace the end is the screen's glazed edge, not timber (Princes Street looks at it)
     if(te>ce+.01)wb.poly([q(se,0,ce),q(se,tW,ce),q(se,tW,te),q(se,0,te)],undefined,{normal:n,color:C(STEPS_COLOURS.screen[1])});}
    // on the steps' face: a dark vertical joint at each panel's edge and a coping along the timber's top
    // (wave 15, F5 item 2, both frontage scorers on 55ec11cb: x 660-730, y 100-460 of wv-waverley-steps, the timber's upper edge stepped
    // down in a staircase against the pale glazed band 6 mm in front of it; R-wv1-d2 shows one continuous timber wall: no band, was
    // STEPS_COLOURS.glazing 1.1-2.3 m under the eave)
    const o=(s:number,k:number)=>tW+k/f.width(s);{const c0=i0,c1=i1;
    wb.poly([q(s0,o(s0,.012),y0),q(s0,o(s0,.012),c0-.28),q(s0+.03,o(s0,.012),c0-.28),q(s0+.03,o(s0,.012),y0)],undefined,{normal:inward,color:C(STEPS_COLOURS.joint)});
    wb.poly([q(s0,tW+.025/f.width(s0),c0-.28),q(s0,tW+.025/f.width(s0),c0),q(s1,tW+.025/f.width(s1),c1),q(s1,tW+.025/f.width(s1),c1-.28)],undefined,{normal:inward,color:C(STEPS_COLOURS.coping)});
    wb.poly([q(s0,tW+.025/f.width(s0),c0-.28),q(s1,tW+.025/f.width(s1),c1-.28),q(s1,tW,c1-.28),q(s0,tW,c0-.28)],undefined,{facing:[0,-1,0],color:C(STEPS_COLOURS.coping)});}
    wall.panels.push({s0,s1,y0,top0,top1});}}
  // wave 4 (R-wv1-d2): the mall's entrance off the head landing: a pair of dark glass doors 2.6 m high in a stainless surround standing
  // 12 cm proud (a reveal at the jambs and head), push bars and kick plates; over it a large pale backlit fascia panel in a pink frame,
  // 1 m high and 14 cm deep, and a narrow lit sign column at its far end (no lettering; ASSUMED sizes). The panel's faces carry normals
  // tipped toward the light, so from below it reads pale, not as a black box (pass 2: the underside read RGB 22,1,5)
  {const hd=treads[0],EN=STEPS_CUTTING.entrance,sa=Math.max(w0,1),sb=Math.min(hd.s1,EN),y=hd.y,q=(s:number,t:number,yy:number):V3=>{const p=f.at(s,t);return [p[0],yy,p[1]];};
   const tW=STEPS_WALL.share,o=(s:number,k:number)=>tW+k/f.width(s),inward=unit([f.at(sa,1)[0]-f.at(sa,0)[0],0,f.at(sa,1)[1]-f.at(sa,0)[1]]),along=unit([f.at(sb,0)[0]-f.at(sa,0)[0],0,f.at(sb,0)[1]-f.at(sa,0)[1]]);
   const face=(a:number,b:number,k:number,ya:number,yb:number,col:number,n:V3=inward)=>wb.poly([q(a,o(a,k),ya),q(a,o(a,k),yb),q(b,o(b,k),yb),q(b,o(b,k),ya)],undefined,{normal:n,color:C(col)});
   const DH=2.6,sm=(sa+sb)/2,steel=C(STEPS_COLOURS.doorFrame);// (wave 21: the frames dark bronze, was STEPS_COLOURS.steel)
   // wave 7 (R-wv2-b3, the scorer: a stone and steel portal under the fan): from the fascia's near end to its far end and up to it, the
   // doorway, sidelight and sign column stand in a grey stone surround (just proud of the timber, which carries on beyond), coursed in
   // 0.95 m slabs with dark joints (ASSUMED)
   {const pa=Math.max(w0,.2),pb=Math.min(EN+1.4,w1),F0=y+2.85;face(pa,pb,.008,y,F0-.3,STEPS_COLOURS.portalTones[0]);
    for(let yy=y+.95;yy<F0-.2;yy+=.95)face(pa,pb,.01,yy-.015,yy+.015,STEPS_COLOURS.headJoint);
    for(const sj of [pa+.6,pb-.6])face(sj-.015,sj+.015,.01,y,F0,STEPS_COLOURS.headJoint);}
   // wave 10: the lobby behind the glass, lit whole at night with the fascia (LOBBY_BANDS: heights over the floor where the bands meet)
   const lobby=(a:number,b:number,ya:number,yb:number)=>{const g0=wb.count,L=STEPS_COLOURS.lobby,h=[ya,y+LOBBY_BANDS[0],y+LOBBY_BANDS[1],y+LOBBY_BANDS[2],yb];
    for(let k=0;k<4;k++)if(h[k+1]>h[k]){const v=wb.count;face(a,b,.02,Math.max(h[k],ya),Math.min(h[k+1],yb),L[k]);if(k<2)lobbyLow.push([v,wb.count]);}
    const m=(a+b)/2,w=(b-a)*.25,i0=wb.count;face(m-w,m+w,.022,y+LOBBY_BANDS[1],y+LOBBY_BANDS[1]+1.1,STEPS_COLOURS.lobbyInner);lobbyInner.push([i0,wb.count]);lobbyLow.push([i0,wb.count]);lobbyFloor=y;const l0=wb.count;face(a,b,.022,y+LOBBY_BANDS[2]-.1,y+LOBBY_BANDS[2],STEPS_COLOURS.lobbyLight);lobbyStrip.push([l0,wb.count]);
    glowVerts.push([g0,wb.count]);lobbyVerts.push([g0,wb.count]);};
   // wave 46 (F5, s2 on 39c3e14a: x 930-1280 y 80-800, the doors blocky slabs): each leaf framed, DOOR_W46: a top rail
   // standing proud of the glass over the kick plate, a stainless pull by the meeting edge; the outer jambs slimmer
   const D=DOOR_W46;
   for(const [a,b] of [[sa+.08,sm-.03],[sm+.03,sb-.08]]){lobby(a,b,y,y+DH);face(a,b,.025,y,y+.28,STEPS_COLOURS.doorFrame);
    obox(wb,q((a+b)/2,o((a+b)/2,.07),y+1.05),along,up,inward,[(b-a)/2-.12,.025,.025],steel);
    // (pass 2, the w46 stepsfit p1 scorer: x 1006-1076 y 60-670, a stile beside the jamb or mullion read as a doubled seam: none)
    obox(wb,q((a+b)/2,o((a+b)/2,D.proud/2+.01),y+DH-D.rail),along,up,inward,[(b-a)/2,D.rail,D.proud/2],steel);
    // wave 47 (F5, s2 on 8095ac11: x 930-1280 y 80-800, the doors still blocky slabs): each leaf's own frame, a stile down either edge
    // and a bottom rail over the kick plate, in a mid bronze apart from the jambs' dark (DOOR_LEAF_W47), so the glass reads framed
    {const L=DOOR_LEAF_W47,lc=C(L.tone),y0=y+.28,y1=y+DH-2*D.rail;
     for(const s of [a+L.stile,b-L.stile])obox(wb,q(s,o(s,L.proud/2+.01),(y0+y1)/2),along,up,inward,[L.stile,(y1-y0)/2,L.proud/2],lc);
     obox(wb,q((a+b)/2,o((a+b)/2,L.proud/2+.01),y0+L.bottom),along,up,inward,[(b-a)/2,L.bottom,L.proud/2],lc);doorLeafFrames++;}
    {const px=a<sm?b-.14:a+.14,SO=DOOR_STANDOFF_W46;obox(wb,q(px,o(px,D.proud+.05),y+D.pullAt),along,up,inward,[D.pull[1],D.pull[0],D.pull[1]],C(DOOR_PULL_W46));
     // (pass 2: the pull on two standoffs to the glass, DOOR_STANDOFF_W46)
     for(const sg of [-1,1])obox(wb,q(px,o(px,(.025+D.proud+.05)/2),y+D.pullAt+sg*(D.pull[0]-SO.from)),along,up,inward,[SO.half,SO.half,(D.proud+.05-.025)/2],C(DOOR_PULL_W46));}}
   for(const s of [sa+.04,sb-.04])obox(wb,q(s,o(s,.06),y+DH/2+.04),along,up,inward,[D.jamb,DH/2+.04,.06],steel);
   obox(wb,q(sm,o(sm,.04),y+DH/2),along,up,inward,[.03,DH/2,.03],steel);
   obox(wb,q(sm,o(sm,.06),y+DH+.06),along,up,inward,[(sb-sa)/2+.02,.08,.06],steel);
   const fa=Math.max(w0,.2),fbS=Math.min(EN+1.4,w1),fb=fbS-FASCIA_BACK,F0=y+2.85,F1=y+3.85,lit:V3=unit([inward[0],.35,inward[2]]);
   // wave 7 pass 2 (R-wv1-d2, the coordinator): a large pale light-box (no lettering) in a deep pink frame, a pink band under it, over a
   // dark recessed doorway
   // wave 10 (frontage baseline 9ae434f3, night: the fascia "stays flat and bright"): the light-box in FASCIA_GRADE.cols columns by two
   // rows, so the night can grade it per vertex (fasciaGrade, below), brightest at the top middle, the pink frame dimmer
   const fv0=wb.count,FG=FASCIA_GRADE,FL=F0-.3+FASCIA_LIP;for(let k=0;k<FG.cols;k++)for(const [ya,yb] of [[FL,(F0+F1)/2],[(F0+F1)/2,F1]])face(fa+(fb-fa)*k/FG.cols,fa+(fb-fa)*(k+1)/FG.cols,FASCIA_DEPTH,ya,yb,STEPS_COLOURS.lightBox,lit);
   // wave 19 pass 2: the box's underside, shaded flatter than the face (normal level, the face's tipped up), so the two read apart.
   // Pass 3: in the frame's pink, carried round from the lip (R-wv1-d2), and at night dimmer than the face (FASCIA_UNDER_NIGHT)
   fasciaUnder[0]=wb.count;wb.poly([q(fa,o(fa,0),F0-.3),q(fb,o(fb,0),F0-.3),q(fb,o(fb,FASCIA_DEPTH+.005),F0-.3),q(fa,o(fa,FASCIA_DEPTH+.005),F0-.3)],undefined,{facing:[0,-1,0],normals:Array(4).fill(inward),color:C(STEPS_COLOURS.trim)});fasciaUnder[1]=wb.count;
   const fv1=wb.count;
   for(const [a,b,ya,yb] of [[fa,fb,F0-.3,FL],[fa,fb,F1-FASCIA_FRAME[0],F1],[fa,fa+FASCIA_FRAME[1],FL,F1],[fb-FASCIA_FRAME[1],fb,FL,F1]] as [number,number,number,number][])face(a,b,FASCIA_DEPTH+.005,ya,yb,STEPS_COLOURS.trim,lit);

   // the underside and top, both pale: the underside's normal faces out of the panel more than down, so it takes the light
   // (wave 19 pass 2: the deep box's underside lit as the band's face, `lit`; tipped down it read 63,10,37 from the head eye)
   wb.poly([q(fa,o(fa,0),F1),q(fb,o(fb,0),F1),q(fb,o(fb,FASCIA_DEPTH),F1),q(fa,o(fa,FASCIA_DEPTH),F1)],undefined,{facing:[0,1,0],color:C(STEPS_COLOURS.trim)});
   for(const se of [fa,fb])wb.poly([q(se,o(se,0),F0-.3),q(se,o(se,FASCIA_DEPTH),F0-.3),q(se,o(se,FASCIA_DEPTH),F1),q(se,o(se,0),F1)],undefined,{normal:se===fa?[-along[0],0,-along[2]]:along,color:C(STEPS_COLOURS.trim)});
   fasciaGrade={box:[fv0,fv1],end:wb.count,origin:f.at(fa,0),along,length:fb-fa,F0,F1};
   // the sign column under the fascia's far end
   {const c=fbS-.35;signBody[0]=wb.count;obox(wb,q(c,o(c,.07),y+1.425),along,up,inward,[.18,1.125,.07],C(STEPS_COLOURS.fascia));signBody[1]=wb.count;
    // wave 5 pass 2 (R-wv1-d2): its face a backlit pale-green panel (no text), lit whole with the fascia at night
    // (pass 2, the w21 steps p1 scorer: a flat near-white slab; R-wv1-d2's column glows): two halves, the centre line signGreen falling
    // to signEdge at both edges, so the face reads as a soft green-white glow, brightest down its middle (ASSUMED)
    {const nn=unit([inward[0],.9,inward[2]]),ce=C(STEPS_COLOURS.signGreen),ed=C(STEPS_COLOURS.signEdge),k=.145;
     for(const [a,b,ca,cb] of [[c-.17,c,ed,ce],[c,c+.17,ce,ed]] as [number,number,Rgb,Rgb][])wb.poly([q(a,o(a,k),y+.45),q(a,o(a,k),y+2.48),q(b,o(b,k),y+2.48),q(b,o(b,k),y+.45)],undefined,{normal:nn,colors:[ca,ca,cb,cb]});}}// (wave 21: the whole column's width, was 0.3 m, and tipped well up to the light, so it reads backlit by day; ASSUMED)
   fascia={v0:fv0,v1:wb.count,F0,F1};
   {const c=fbS-.35;
   // wave 5: a glazed sidelight between the doors and the sign column, in a steel frame, so the storey keeps glass beside its door from
   // Princes Street too (ASSUMED)
   const ga=sb+.12,gb=c-.28;if(gb-ga>.3){lobby(ga,gb,y+.1,y+DH);
    // wave 19 steps2 pass 2 (the scorer on c4dde6f5: where the deep box meets this jamb and the door's, x 1075-1095, y 10-35, its
    // soffit's edge stepped between them, down the 0.03 m gap and over the jambs' two faces): the near jamb reaches the door jamb and
    // stands flush with it, 0.12 m out, so the two read as one pillar and the edge runs straight. Pass 3 (the scorer on a5820c62, x
    // 965-1002, y 79-86: the same step at the far jamb and the sign column): the far jamb likewise reaches the column, flush, 0.14 m out
    for(const [a,b,d] of [[sb+.02,ga+.01,.06],[gb-.01,c-.18,.07]]){const s=(a+b)/2;obox(wb,q(s,o(s,d),y+DH/2+.05),along,up,inward,[(b-a)/2,DH/2+.05,d],steel);}
    obox(wb,q((ga+gb)/2,o((ga+gb)/2,.05),y+DH+.06),along,up,inward,[(gb-ga)/2+.07,.06,.05],steel);sidelight=gb-ga;}}
   entrance={s0:sa,s1:sb,y,doorHeight:DH,sidelight};}
  // the canopy lamps: a fitting on the wall under the eave midway between knots, whose pools the night draws on the wall (waverley-night.ts)
  // (wave 14, F5 night, s1 on 7f37b527: the walls lit with no visible source: the fittings in the wall's mesh, glowing at night
  // (FITTING_NIGHT), and their twins under the eave on the hotel's side, whose face takes the same pools)
  for(let s=w0+2;s<w1-.5;s+=4){const y=eave(s)-.35;lamps.push(s);
   for(const t of [STEPS_WALL.share,.97]){const p=f.at(s,t),a=wb.count;
    obox(wb,[p[0],y,p[1]],unit([f.at(s+1,0)[0]-f.at(s,0)[0],0,f.at(s+1,0)[1]-f.at(s,0)[1]]),up,unit([f.at(s,1)[0]-f.at(s,0)[0],0,f.at(s,1)[1]-f.at(s,0)[1]]),[.22,.08,.12],C(STEPS_COLOURS.lamp));fittingVerts.push([a,wb.count]);}}}
 // wave 6 (R-wv1-d2, F6: the wall beside the steps read brown-pink): the hotel's face down the strip under the canopy, where the hotel's
 // outline stands beside the east edge, faced in pale buff rusticated ashlar from the cheek wall's top to the eave: 0.6 m courses with
 // deep channelled joints, and tall windows (1.1 x 2.4 m, every 3 m, in pale surrounds with a glazing bar) wherever one clears the
 // lining below (which stands in front of it up to Princes Street) and the eave. It goes in the wall's mesh, so at night the canopy
 // lamps wash it in pools like the mall's side (ASSUMED: courses, window size and spacing).
 const skin={area:0,windows:0,s0:Infinity,s1:-Infinity,pilasters:0,quoins:0,returns:0};
 const skinV0=wb.count;
 if(input.hotel&&wb!==paint){const hotel=input.hotel,K=.003,T=.97,east=(s:number)=>unit([f.at(s,0)[0]-f.at(s,1)[0],0,f.at(s,0)[1]-f.at(s,1)[1]]);
  const q=(s:number,k:number,y:number):V3=>{const p=f.at(s,T-k/f.width(s));return [p[0],y,p[1]];};
  const beside=(s:number)=>{const p=f.at(s,1+.6/f.width(s));return hotel.some(r=>inPoly(p,r));};
  const floorAt=(s:number)=>{const tr=treads.find(t=>s>=t.s0-1e-9&&s<=t.s1+1e-9)??treads.at(-1)!;const fl=flights.find(x=>s>=x.s0&&s<=x.s1);
   return fl?fl.y0+(fl.y1-fl.y0)*(s-fl.s0)/(fl.s1-fl.s0):tr.y;};
  // (its normal tipped up toward the sky light: the face stands in the cutting's shade, where upright it rendered 90,87,77 by day)
  const W2=wb,quad=(sa:number,sb:number,ya0:number,yb0:number,ya1:number,yb1:number,k:number,col:number)=>{const e=east((sa+sb)/2),n=unit([e[0],.55,e[2]]);
   W2.poly([q(sa,k,ya0),q(sb,k,yb0),q(sb,k,yb1),q(sa,k,ya1)],undefined,{normal:n,color:C(col)});};
  const step=1;
  for(let sa=0;sa<f.length-1e-6;sa+=step){const sb=Math.min(f.length,sa+step);if(!beside((sa+sb)/2))continue;
   const b0=floorAt(sa)+1.0,b1=floorAt(sb)+1.0,t0=eave(sa)-.05,t1=eave(sb)-.05;if(t0-b0<.3||t1-b1<.3)continue;
   quad(sa,sb,b0,b1,t0,t1,K,STEPS_COLOURS.skin);skin.area+=(sb-sa)*((t0-b0+t1-b1)/2);skin.s0=Math.min(skin.s0,sa);skin.s1=Math.max(skin.s1,sb);
   // the channelled joints, level courses every 0.6 m from Princes Street, clipped to the panel. Wave 7 (the scorer: "real
   // rustication"): each channel 0.08 m and in the deep joint tone, a pale arris over it where the block's top edge takes the light, and
   // a vertical joint every 1.2 m, staggered course by course (ASSUMED block size)
   // Wave 28 (STEPS_RUSTICATION): the channels wider and in shadow, the arris over each
   const R=STEPS_RUSTICATION,J=R.channel;
   for(let y=lining.top+.6*Math.ceil((Math.max(b0,b1)-lining.top)/.6);y<Math.min(t0,t1)-.1;y+=.6){quad(sa,sb,y-J,y-J,y+J,y+J,K+.004,STEPS_COLOURS.skinJoint);
    if(y-J-R.arris>=Math.max(b0,b1))quad(sa,sb,y-J-R.arris,y-J-R.arris,y-J,y-J,K+.004,STEPS_COLOURS.skinArris);// pass 2: the lit arris is the top edge of the block under the channel
    const course=Math.round((y-lining.top)/.6),off=course%2?.6:0;
    for(let v=Math.ceil((sa-off)/1.2)*1.2+off;v<sb-1e-6;v+=1.2)if(v>sa+1e-6&&y+.56<Math.min(t0,t1))quad(v-R.perpend,v+R.perpend,y+J,y+J,y+.6-J,y+.6-J,K+.004,STEPS_COLOURS.skinJoint);}}
  for(let s=1.5;s<=f.length-1;s+=3){if(!beside(s))continue;const sa=s-.55,sb=s+.55,y0=Math.max(lining.top+.4,floorAt(s)+1.6),y1=y0+2.4;
   if(y1>Math.min(eave(sa),eave(sb))-.4)continue;
   quad(sa-.12,sb+.12,y0-.12,y0-.12,y1+.12,y1+.12,K+.006,STEPS_COLOURS.skinSurround);
   quad(sa,sb,y0,y0,(y0+y1)/2,(y0+y1)/2,K+.009,STEPS_COLOURS.skinGlass[0]);quad(sa,sb,(y0+y1)/2,(y0+y1)/2,y1,y1,K+.009,STEPS_COLOURS.skinGlass[1]);
   quad(s-.025,s+.025,y0,y0,y1,y1,K+.012,STEPS_COLOURS.skinBar);quad(sa,sb,y0+1.6,y0+1.6,y0+1.65,y0+1.65,K+.012,STEPS_COLOURS.skinBar);skin.windows++;}
  // wave 6 (lead): the skin's ends finish on a quoined pilaster, so where it stops beside the hotel's own face it reads as a deliberate
  // edge, not a cut: a pilaster 0.45 m wide standing 0.12 m proud with its return faces closed, and over it quoins in the surround's
  // tone, alternately 0.6 and 0.42 m long, 0.54 m high on 0.6 m courses, 0.05 m prouder (ASSUMED sizes)
  // wave 7 (the scorer: the pilaster's quoins read grey against the buff): the ends' upright faces take the skin's tipped normal
  const tipUp=(from:number)=>{const N=W2.normals;for(let v=from;v<W2.count;v++){const x=N[3*v],y=N[3*v+1],z=N[3*v+2];if(Math.abs(y)>.5)continue;const l=Math.hypot(x,y+.55,z);N[3*v]=x/l;N[3*v+1]=(y+.55)/l;N[3*v+2]=z/l;}};
  const ends0=W2.count;
  for(const end of Number.isFinite(skin.s0)?[skin.s0,skin.s1]:[]){const into=end===skin.s0?1:-1,sc=end+into*.225,e=east(sc),al=unit([f.at(sc+.5,T)[0]-f.at(sc,T)[0],0,f.at(sc+.5,T)[1]-f.at(sc,T)[1]]);
   const b=floorAt(sc)+1.0,t=eave(sc)-.05,base=(k:number)=>{const p=f.at(sc,T-(K+k)/f.width(sc));return p;};
   {const c=base(.06);obox(W2,[c[0],(b+t)/2,c[1]],al,[0,1,0],e,[.225,(t-b)/2,.06],C(STEPS_COLOURS.skin));skin.pilasters++;}
   for(let y=b,k=0;y+.3<t;y+=.6,k++){const L=k%2?.21:.3,c=f.at(sc-into*(.225-L),T-(K+.085)/f.width(sc)),top=Math.min(y+.57,t);
    obox(W2,[c[0],(y+.03+top)/2,c[1]],al,[0,1,0],e,[L,(top-y-.03)/2,.085],C(STEPS_COLOURS.skinSurround));skin.quoins++;}}
  // wave 7 (the scorer: at the head the hotel's Princes Street arch butted against the skin with no return): where the skin starts at
  // the hotel's corner, a pier turns onto the street face, 0.9 m along it and 0.15 m proud, quoined like the pilaster, from the head
  // landing to the eave, so the arch's bay ends on a stone jamb (ASSUMED sizes)
  if(Number.isFinite(skin.s0)){const sc=skin.s0,ce=f.at(sc,1),sDir=unit([f.at(sc+1,.5)[0]-f.at(sc,.5)[0],0,f.at(sc+1,.5)[1]-f.at(sc,.5)[1]]);
   for(const r of hotel){const k=r.findIndex(p=>Math.hypot(p[0]-ce[0],p[1]-ce[1])<1.5);if(k<0)continue;const p=r[k];
    const cand=[r[(k+1)%r.length],r[(k+r.length-1)%r.length]].map(q=>unit([q[0]-p[0],0,q[1]-p[1]])).sort((a,b)=>Math.abs(a[0]*sDir[0]+a[2]*sDir[2])-Math.abs(b[0]*sDir[0]+b[2]*sDir[2]))[0];
    const out:V3=[-sDir[0],0,-sDir[2]],nOut=unit([out[0]-cand[0]*(out[0]*cand[0]+out[2]*cand[2]),0,out[2]-cand[2]*(out[0]*cand[0]+out[2]*cand[2])]);
    const b=treads[0].y-.05,t=eave(sc)-.05,w=.9,o=-.25,mid=(o+w)/2,c:V3=[p[0]+cand[0]*mid+nOut[0]*.075,(b+t)/2,p[1]+cand[2]*mid+nOut[2]*.075];
    obox(W2,c,cand,[0,1,0],nOut,[(w-o)/2,(t-b)/2,.075],C(STEPS_COLOURS.skin));skin.returns++;
    // and the corner itself, from the street face back to the pilaster, filled out to the skin's face (the hotel's own face showed a
    // sliver of the arch there; MEASURED in the pass-1 capture)
    {const wd=unit([f.at(sc,0)[0]-f.at(sc,1)[0],0,f.at(sc,0)[1]-f.at(sc,1)[1]]),d=(ce[0]-p[0])*sDir[0]+(ce[1]-p[1])*sDir[2],dep=(1-T)*f.width(sc)+K+.06;
     obox(W2,[p[0]+sDir[0]*(d-.1)/2+wd[0]*dep/2,(b+t)/2,p[1]+sDir[2]*(d-.1)/2+wd[2]*dep/2],sDir,[0,1,0],wd,[(d+.2)/2,(t-b)/2,dep/2],C(STEPS_COLOURS.skin));}
    for(let y=b,q=0;y+.3<t;y+=.6,q++){const L=q%2?.3:.45,cq:V3=[p[0]+cand[0]*(o+L)+nOut[0]*.16,0,p[1]+cand[2]*(o+L)+nOut[2]*.16],top=Math.min(y+.57,t);
     obox(W2,[cq[0],(y+.03+top)/2,cq[2]],cand,[0,1,0],nOut,[L,(top-y-.03)/2,.01],C(STEPS_COLOURS.skinSurround));skin.quoins++;}
    break;}}
  tipUp(ends0);}
 const skinV1=wb.count;
 // wave 6 (the scorer: the walkway floor uniform navy at night): a downlight pool on the walking line under the canopy every 4 m, a
 // decal disc of the floor's own colour in the wall's mesh whose pool coordinates run from the peak at its centre to none at its rim
 // (night only: by day it is the floor). ASSUMED: one on each stair's centre line and one between them at the middle of every landing
 // (the head's at its front half, clear of the escalators' heads), radius 0.85 m, 16 facets (at 8 the rim's faint fringe read as an octagon); none on the flights, where a flat disc
 // would float over the treads
 const floorPools:{v0:number;v1:number;x:number;y:number;z:number;near:boolean;r:number;cut:boolean}[]=[],v0Tactile:[number,number][]=[],HEAD_POOLS=[3.3,4.9,3.95] as const,HEAD_LANES=[.1,.62,.86] as const;let headFloor:[number,number]=[0,0];
 const stOf=(x:number,z:number):[number,number]=>{let best=Infinity,sb=0;for(let q=0;q<=Math.min(f.length,STEPS_CUTTING.head+2);q+=.05){const a=f.at(q,0),b=f.at(q,1),d=Math.abs((b[0]-a[0])*(z-a[1])-(b[1]-a[1])*(x-a[0]))/Math.hypot(b[0]-a[0],b[1]-a[1]);if(d<best){best=d;sb=q;}}
  const a=f.at(sb,0),b=f.at(sb,1);return [sb,((x-a[0])*(b[0]-a[0])+(z-a[1])*(b[1]-a[1]))/((b[0]-a[0])**2+(b[1]-a[1])**2)];};
 const headAt=(t:number)=>{const p=plinths.find(q=>q.s0===treads[0].s0&&q.s1===treads[0].s1&&t>=q.t0-1e-9&&t<=q.t1+1e-9);return p?p.y:treads[0].y;};
 // wave 13 (F5 night, both scorers on 30f13284: the floor under the head eye, x 450-850, y 560-800 of wv-waverley-steps, near black,
 // 16,23,33): on the longer head landing (STEPS_CUTTING.head) a row at HEAD_POOLS[0] across all five lanes, the stairs' and the units',
 // and one at HEAD_POOLS[1] on the three stairs' lines short of the units' comb plates, as a lit public route (ASSUMED)
 if(wb!==paint)for(const [i,tr] of treads.entries()){if(tr.flight||tr.s1-tr.s0<S.landing-1e-6)continue;
  const lanes=S.stairs.map(([a,b])=>(a+b)/2),units=S.escalator.map(([a,b])=>(a+b)/2);
  // (wave 13 pass 2: on the head, the lanes HEAD_LANES across the narrow and the wide stair, and the units' row at HEAD_POOLS[2], just
  // short of their comb plates, so their heads stand in light)
  const spots:[number,number][]=i===0?[...HEAD_LANES.map(t=>[1.2,t] as [number,number]),...HEAD_LANES.map(t=>[HEAD_POOLS[0],t] as [number,number]),...units.map(t=>[HEAD_POOLS[2],t] as [number,number]),...HEAD_LANES.map(t=>[HEAD_POOLS[1],t] as [number,number])]:lanes.map(t=>[(tr.s0+tr.s1)/2,t] as [number,number]);
  // wave 13: on the head the landing's top in sight is drawn again in the wall's mesh (pool coordinates off every peak, so the shader's
  // floor gain), so the pools' rims meet a floor lit alike, not the structure's unlit navy (pass 1 capture: brown rings on navy)
  // (pass 2: in three bands, each edge band on its plinth's top where one stands, 5 cm up: pass 1's floor lay under the west plinth)
  // (wave 14, F5 item 3: in slabs on the joints' grid, each one of STEPS_COLOURS.slabs, slabTone)
  if(i===0){const v0=wb.count,sW=tr.s1-ESC_HEAD,sCuts=[2,...[...Array(8).keys()].map(k=>tr.s1-1-k).filter(v=>v>2.05&&v<sW-.05).sort((a,b)=>a-b),sW];
   for(const [ta,tb] of [[.03,STEPS_WALL.share>.03?STEPS_WALL.share:.03],[STEPS_WALL.share,HEAD_PLINTH_EDGE],[HEAD_PLINTH_EDGE,.8],[.8,.97]] as [number,number][]){if(tb-ta<1e-6)continue;const y=headAt((ta+tb)/2)+.001,q=(s:number,t:number):V3=>{const p=f.at(s,t);return [p[0],y,p[1]];};
    const tCuts=[ta,...[...Array(6).keys()].map(k=>.03+.94*(k+1)/7).filter(v=>v>ta+1e-6&&v<tb-1e-6),tb];
    for(let a=0;a+1<sCuts.length;a++)for(let b=0;b+1<tCuts.length;b++){const [s0,s1,t0,t1]=[sCuts[a],sCuts[a+1],tCuts[b],tCuts[b+1]];
     wb.poly([q(s0,t0),q(s1,t0),q(s1,t1),q(s0,t1)],undefined,{facing:[0,1,0],color:C(slabTone(tr.s1,(s0+s1)/2,(t0+t1)/2))});}
    // wave 15 (F5 item 5, the same scorer: that slab had no joint along its edge): on a plinth band the floor stands over the landing's
    // joints (drawn at the tread), so the band carries its own, 2 cm wide on the slabs' edges, over the pools (ASSUMED as the landing's)
    if(y>tr.y+.01){const J=C(STEPS_COLOURS.pavingJoint),yj=y+.002,qj=(s:number,t:number):V3=>{const p=f.at(s,t);return [p[0],yj,p[1]];},jh=PAVING_JOINT_W46.half,dt=jh/f.width(tr.s1/2);
     for(const sj of sCuts.slice(1,-1))wb.poly([qj(sj-jh,ta),qj(sj+jh,ta),qj(sj+jh,tb),qj(sj-jh,tb)],undefined,{facing:[0,1,0],color:J});
     for(const tj of tCuts.slice(1,-1))wb.poly([qj(sCuts[0],tj-dt),qj(sCuts.at(-1)!,tj-dt),qj(sCuts.at(-1)!,tj+dt),qj(sCuts[0],tj+dt)],undefined,{facing:[0,1,0],color:J});}}headFloor=[v0,wb.count];}
  for(const [s,t] of spots){
   // (wave 13: the head's new pools in sight of the head eye lie under the paving joints (0.003 m up), so by day the joints run over
   // them unbroken, and the five-lane row is 0.6 m across, so neighbours 1.2 m apart never overlap)
   const near=i===0&&s>2,c=f.at(s,t),y=(near?headAt(t):tr.y)+(near?.002:.006),v0=wb.count,r=near?(headAt(t)!==tr.y?.45:.6):.85;// (on a plinth, kept inside its 1.07 m band)
   const rim=(k:number):V3=>{const a=2*Math.PI*k/16,p=f.at(Math.max(0,Math.min(f.length,s+r*Math.cos(a))),t+r*Math.sin(a)/f.width(s));return [p[0],y,p[1]];};
   if(i!==0)for(let k=0;k<16;k++)wb.poly([[c[0],y,c[1]],rim(k+1),rim(k)],undefined,{facing:[0,1,0],color:C(STEPS_COLOURS.paving)});
   // (wave 14: on the head the disc keeps to the slabs. Pass 2, the w14 steps p1 scorer: a soft dark smudge on the right floor strip,
   // day x 780-950, y 520-640, where each corner took its own slab's tone and the colours blended across the joints: the disc is cut
   // on the slabs' joints (in s, t) and each piece takes its own slab's one tone)
   else{const W=f.width(s),cut=(pl:Pt[],ax:0|1,v:number):[Pt[],Pt[]]=>{const lo:Pt[]=[],hi:Pt[]=[];
     for(let k=0;k<pl.length;k++){const a=pl[k],b=pl[(k+1)%pl.length],da=a[ax]-v,db=b[ax]-v;(da<=0?lo:hi).push(a);
      if(da*db<0){const u=da/(da-db),m:Pt=[a[0]+(b[0]-a[0])*u,a[1]+(b[1]-a[1])*u];lo.push(m);hi.push(m);}}return [lo,hi];};
    const rs=(k:number):Pt=>{const a=2*Math.PI*k/16;return [Math.max(0,Math.min(f.length,s+r*Math.cos(a))),t+r*Math.sin(a)/W];};
    let pieces:Pt[][]=Array.from({length:16},(_,k)=>[[s,t],rs(k+1),rs(k)]);// (the fan kept, so the pool's peak stays on its centre vertex)
    for(let k=Math.ceil(tr.s1-s-r);k<=Math.floor(tr.s1-s+r);k++)pieces=pieces.flatMap(pl=>cut(pl,0,tr.s1-k)).filter(pl=>pl.length>=3);
    for(let j=1;j<7;j++){const tj=.03+.94*j/7;if(Math.abs(tj-t)<r/W)pieces=pieces.flatMap(pl=>cut(pl,1,tj)).filter(pl=>pl.length>=3);}
    for(const pl of pieces){const m=pl.reduce((a,b)=>[a[0]+b[0]/pl.length,a[1]+b[1]/pl.length] as Pt,[0,0] as Pt);
     wb.poly(pl.map(([ps,pt]):V3=>{const p=f.at(ps,pt);return [p[0],y,p[1]];}),undefined,{facing:[0,1,0],color:C(slabTone(tr.s1,m[0],m[1]))});}}
   floorPools.push({v0,v1:wb.count,x:c[0],y,z:c[1],near,r,cut:i===0});}}
 // wave 14 (F5 item 3, R-wv1-d2: a pale yellow band across the heads): hazard-warning paving TACTILE.depth m deep, TACTILE.back m back
 // from the stair's first riser across both stairs, and before the units' comb plates across both units; on the head's lit floor, over
 // its pools, in cells TACTILE.cell m square whose pool depth follows the nearest pool's (so at night the bands take the pools' light)
 const tactile:{s0:number;s1:number;t0:number;t1:number}[]=[];
 if(wb!==paint){const hd=treads[0],sE=hd.s1-ESC_HEAD,T=TACTILE,E=S.escalator;
  const add=(s0:number,s1:number,a:number,b:number)=>{const cut=[a,...[HEAD_PLINTH_EDGE,.8].filter(v=>v>a+1e-6&&v<b-1e-6),b];for(let k=0;k+1<cut.length;k++)tactile.push({s0,s1,t0:cut[k],t1:cut[k+1]});};// (split at the plinth bands' edges)
  for(const [a,b] of S.stairs)add(hd.s1-T.back-T.depth,hd.s1-T.back,a,b);
  add(sE-.9-T.depth,sE-.9,E[0][0],E[E.length-1][1]);
  for(const z of tactile){const ns=Math.max(1,Math.round((z.s1-z.s0)/T.cell)),w=f.width((z.s0+z.s1)/2),nt=Math.max(1,Math.round((z.t1-z.t0)*w/T.cell)),a=wb.count;
   for(let i=0;i<ns;i++)for(let j=0;j<nt;j++){const sa=z.s0+(z.s1-z.s0)*i/ns,sb=z.s0+(z.s1-z.s0)*(i+1)/ns,ta=z.t0+(z.t1-z.t0)*j/nt,tb=z.t0+(z.t1-z.t0)*(j+1)/nt,y=headAt((ta+tb)/2)+.0025;
    const q=(s:number,t:number):V3=>{const p=f.at(s,t);return [p[0],y,p[1]];};wb.poly([q(sa,ta),q(sb,ta),q(sb,tb),q(sa,tb)],undefined,{facing:[0,1,0],color:C(i%2?TACTILE_STRIPE:STEPS_COLOURS.tactile)});}
   v0Tactile.push([a,wb.count]);}}
 // per wall vertex: (s along the strip, depth under the eave), the night's pool coordinates
 const pool=new Float32Array(wb.count*2);
 if(wb!==paint&&w1>w0){const at:Pt[]=[],dimCols=[STEPS_COLOURS.screen[0],STEPS_COLOURS.screen[1],STEPS_COLOURS.mullion].map(C);for(let s=0;s<=f.length+1e-9;s+=.25)at.push(f.at(Math.min(s,f.length),0));
  for(let v=0;v<wb.count;v++){const x=wb.positions[3*v],y=wb.positions[3*v+1],z=wb.positions[3*v+2];let k=0,d=Infinity;
   for(let i=0;i<at.length;i++){const e=(at[i][0]-x)**2+(at[i][1]-z)**2;if(e<d){d=e;k=i;}}
   const s=Math.min(k*.25,f.length);pool[2*v]=s;pool[2*v+1]=eave(s)-y;
   // on the steps' face of the entrance storey the pools come from downlights under the fascia every 1.33 m (the shader puts a pool at
   // x = 2 mod 4, so x = 3 s). Pass 3: the depth runs 2.4 times faster than metres, so each scallop fades to about a third within 1.2 m
   // of the fascia's foot and the floor of the wall stays dim (pass 2 read as full-height stripes); the fascia and sign column glow
   // whole, as a backlit panel (pool at its centre, no depth; ASSUMED)
   // (pass 3 lead: depth 3.2, so the panel glows at about 0.4 of the shader's peak and never clips; it reached 254 at depth 0)
   // lead, pass 3: the depth runs x4 with a 1.6 offset (at x2.4 the measured wall stayed 150-200 at night), so a pool falls to about a
   // third within 1.2 m and the wall's floor stays dim
   if(input.glow?.some(([a,b])=>v>=a&&v<b)){pool[2*v]=2;pool[2*v+1]=0;continue;}
   // wave 14 (F5 night): the fittings glow; the head's screen glass and its mullions dim (the east end saw a pale rim at night); the
   // hotel's face in the run's pools, falling off faster down the wall (SKIN_NIGHT; it took the entrance's scallops near the head)
   {const dk=deckVerts.find(([a,b])=>v>=a&&v<b);if(dk){const u=Math.min(DECK_FALL.max,DECK_FALL.fall*Math.max(0,dk[3]+.25-y)+DECK_FALL.along*Math.max(0,s-dk[2]));
    pool[2*v]=stepsTreeAlong(2,DECK_FALL.fill);pool[2*v+1]=DECK_NIGHT+u;continue;}}
   // wave 45: the flat bays' steel lit as the trees' arm tops (TREE_NIGHT: the top's depth, the fill falling off down the run)
   if(roofVerts.some(([a,b])=>v>=a&&v<b)){const far=Math.max(0,s-NEAR_TREE.s),[F0,F1]=TREE_NIGHT.fill;const ht=headTie.find(([a,b])=>v>=a&&v<b),u=ht?Math.max(0,Math.min(1,(ht[2]-y)/ht[3])):0;// (wave 46 pass 2: the head tie shaded to its soffit, HEAD_TIE_NIGHT_W46)
    pool[2*v]=stepsTreeAlong(2,F0+(F1-F0)*Math.min(1,far/TREE_NIGHT.fade));pool[2*v+1]=TREE_NIGHT.top+TREE_NIGHT.deeper*far+HEAD_TIE_NIGHT_W46.deeper*u;continue;}
   if(fittingVerts.some(([a,b])=>v>=a&&v<b)){pool[2*v]=2;pool[2*v+1]=s<FITTING_HEAD_NIGHT.to?FITTING_HEAD_NIGHT.depth:FITTING_NIGHT;continue;}
   if(dimCols.some(c=>Math.abs(wb.colors[3*v]-c[0])<1e-6&&Math.abs(wb.colors[3*v+1]-c[1])<1e-6&&Math.abs(wb.colors[3*v+2]-c[2])<1e-6)&&s<glassTo+1){pool[2*v]=2;pool[2*v+1]=SCREEN_NIGHT;continue;}
   if(v>=skinV0&&v<skinV1&&!glowVerts.some(([a,b])=>v>=a&&v<b)){pool[2*v]=s;pool[2*v+1]=SKIN_NIGHT[0]+Math.max(0,eave(s)-y)*SKIN_NIGHT[1];continue;}
   // wave 14: the trees, graded from the arms' tops to the floor (TREE_NIGHT)
   // (pass 3: the pool's peak on the faces turned to the walls' lamps, off it, by up to TREE_NIGHT.turn, on the faces along the strip,
   // so a trunk reads round, not a flat cream band)
   {const tr=treeVerts.find(q=>v>=q.v0&&v<q.v1);if(tr){const n=[wb.normals[3*v],wb.normals[3*v+2]],ac=tr.across;const far=Math.max(0,tr.s-NEAR_TREE.s),[F0,F1]=TREE_NIGHT.fill;
    pool[2*v]=stepsTreeAlong(2+TREE_NIGHT.turn*(1-Math.min(1,Math.abs(n[0]*ac[0]+n[1]*ac[2])/Math.max(1e-6,Math.hypot(n[0],n[1])))),F0+(F1-F0)*Math.min(1,far/TREE_NIGHT.fade));
    pool[2*v+1]=TREE_NIGHT.top+(TREE_NIGHT.foot-TREE_NIGHT.top)*Math.max(0,Math.min(1,(tr.y1-y)/(tr.y1-tr.y0)))+TREE_NIGHT.deeper*far;continue;}}
   if(fasciaGrade&&v>=fasciaGrade.box[0]&&v<fasciaGrade.end){const G=fasciaGrade,u=Math.max(0,Math.min(1,((x-G.origin[0])*G.along[0]+(z-G.origin[1])*G.along[2])/G.length));
    [pool[2*v],pool[2*v+1]]=fasciaGrade_(u,y,G.F0,G.F1,v<G.box[1]);if(v>=fasciaUnder[0]&&v<fasciaUnder[1])pool[2*v+1]=FASCIA_UNDER_NIGHT;continue;}
   if(v>=signBody[0]&&v<signBody[1]){pool[2*v]=3*s;pool[2*v+1]=Math.max(0,fascia.F0-y)*4+ENTRANCE_POOL;continue;}
   if(lobbyStrip.some(([a,b])=>v>=a&&v<b)){pool[2*v]=2;pool[2*v+1]=LOBBY_STRIP_DEPTH;continue;}
   if(v>=fascia.v0&&v<fascia.v1||glowVerts.some(([a,b])=>v>=a&&v<b)){pool[2*v]=2;pool[2*v+1]=lampVerts.some(([a,b])=>v>=a&&v<b)?INDICATOR_DEPTH:lobbyVerts.some(([a,b])=>v>=a&&v<b)?lobbyNightDepth(y-lobbyFloor,lobbyInner.some(([a,b])=>v>=a&&v<b)):3.2;
    // wave 14 (F5 night): the lobby's mat, floor and inner doorway take the dimmer floor (STEPS_POOL_DIM), so the lobby falls off from its
    // ceiling strip to a dark floor, not a flat warm fill
    if(lobbyLow.some(([a,b])=>v>=a&&v<b))pool[2*v]+=STEPS_POOL_DIM.flag;}
   else if(s<glassTo&&d>.01&&y<=fascia.F1+.01){pool[2*v]=3*s;pool[2*v+1]=Math.max(0,fascia.F0-y)*4+ENTRANCE_POOL;}}
  // the floor pools: the peak (along 2, depth 0.3) at each disc's centre vertex, none (along 2.9) at its rim
  for(let v=headFloor[0];v<headFloor[1];v++){pool[2*v]=2;pool[2*v+1]=HEAD_FLOOR_DEPTH;}
  for(const [a,b] of v0Tactile)for(let v=a;v<b;v++){let d=HEAD_FLOOR_DEPTH;const x=wb.positions[3*v],z=wb.positions[3*v+2];
   for(const fp of floorPools)if(fp.near)d=Math.min(d,.3+(HEAD_FLOOR_DEPTH-.3)*Math.min(1,Math.hypot(x-fp.x,z-fp.z)/fp.r));pool[2*v]=2;pool[2*v+1]=d;}
  for(const fp of floorPools)for(let v=fp.v0;v<fp.v1;v++){const centre=Math.abs(wb.positions[3*v]-fp.x)<1e-6&&Math.abs(wb.positions[3*v+2]-fp.z)<1e-6;pool[2*v]=centre||fp.near?2:2.9;pool[2*v+1]=centre||!fp.near?.3:HEAD_FLOOR_DEPTH;
   // (pass 2: a cut disc has no centre vertex; each vertex takes the pool as the fan interpolated it, by its distance off the centre)
   if(fp.cut){const u=Math.min(1,Math.hypot(wb.positions[3*v]-fp.x,wb.positions[3*v+2]-fp.z)/fp.r);pool[2*v]=fp.near?2:2+.9*u;pool[2*v+1]=fp.near?.3+(HEAD_FLOOR_DEPTH-.3)*u:.3;}}}
 wall.glassTo=headEnd;// the head's screen ends at a panel edge
 const struts=strutLog??[];strutLog=null;
 return {frame:f,treads,flights,canopy:knots.map((s,i)=>({s,y:ch[i]})),trees,wall:{...wall,inward:STEPS_WALL.share},plinths,lamps,pool,
  grid:{along:f.width(f.length/2)*.96/STEPS_ROOF.strips,across:PANE,beams,diagonals,braces,paneBars},fan,skin,floorPools,tactile,nearTree,escalator:{steps:escSteps,combs,newel:NEWEL_R,flat:escFlat,heads,indicatorAt,indicators:lamps2,stairPosts,sides:escSides},entrance,lining,struts,doorLeafFrames};
}
/** Wave 6 (R-wv2-b3): the canopy over the head, a fan of glass. FAN.ribs stainless ribs fan out from the bay's back (gathered into
 *  FAN.gather of the width there) to the front edge, which waves FAN.wave m up and down across the strip and stands FAN.lift m over the
 *  bay's eave; a stainless point fixing on each rib every FAN.fixing m, and a wavy stone fascia FAN.fascia m deep under the blades.
 *  Wave 7 (the scorer: from wv-balmoral-east-end it still read as a barrel pavilion): the blades are drawn as glass panes in their own
 *  pale aqua tones, a narrow slot between each (R-wv2-b3: separate point-fixed blades, their thick edges green), and the fan rises
 *  more steeply to its front edge; the fascia stands on the portal's two stone-cased piers. (FAN.reach m: how far the front edge may
 *  stand out over Princes Street; 0, as the OSM cover ends at the head and the canopy stays inside it.)
 *  ASSUMED: every figure (read off R-wv2-b3's proportions). */
/** Wave 12 (F5 item 2, frontage baseline 90b121cd, both scorers: from wv-balmoral-east-end, x 955-1060, y 615-700, the canopy read as
 *  a portal arch, not R-wv2-b3's fan of teal blades from a wavy fascia): the fascia 0.45 m deep and waving 0.65 m (were 0.3 and 0.5), the
 *  spine tube 0.09 m (`spine[0]`, was 0.16) and the piers dark stainless-cased (STEPS_COLOURS.portalStone), so the blades and the wavy
 *  band carry the read, not a frame (ASSUMED). */
/** Wave 13 (F5 item 3, both scorers on 30f13284: from wv-balmoral-east-end, x 955-1060, y 613-705, the wavy fascia and blades sat on a
 *  portal frame with a pink-and-white band showing through it; R-wv2-b3 shows the blades fanning up from a wavy fascia hung over the
 *  entrance, no portal): the front edge hangs `front` m over the head landing (it stood `lift` m over the eave, 6.6 m up), waving `wave`
 *  m, so the blades rise from it to the bay's back; the fascia under it, its foot level `soffit` m over the landing, about the doors'
 *  heads (pass 2: 2.45, was 2.55, where a 1 px line of the pink band showed under it from the east end) (its top waves with the blades), spanning wall to wall with no piers, so from Princes Street it covers the light-box's height; the spine arched 0.8 m (was 2.2), so it reads as a spine, not a truss (ASSUMED). */
/** Wave 14 (F5 item 5, both scorers on 7f37b527: from wv-balmoral-east-end, x 955-1060, y 630-707, the fan one teal sheet; R-wv2-b3
 *  shows separate glass blades): the slot either side of a blade `slot` of the rib spacing (was 0.08), so the gaps show between them,
 *  and the blades' two tones further apart (STEPS_COLOURS.fanGlass, was 0x74aeae and 0x629c9e). ASSUMED. */
/** Wave 24 (F5, both frontage baselines 915006f2: from wv-balmoral-east-end, x 955-1060 y 630-700, the fan streaky, aliased cyan-teal
 *  strips; R-wv2-b3: clean swept glass on a fan of thin ribs): the blades' polished edge bands gone (FAN.edge 0, was 0.1), the slots
 *  between the blades glazed in the canopy's clear glass (the steps-canopy mesh), the two blade tones closer (STEPS_COLOURS.fanGlass,
 *  the deep one 0x68a4a5, was 0x5b9597; still the 0.08 lightness apart wave 14 pins), and the point fixings in the ribs' own steel, so
 *  pale dots no longer speckle the glass (`fixingOnFin`; they were STEPS_COLOURS.fixing). ASSUMED. */
export const FAN_W24={fixingOnFin:true} as const;
export const FAN={/** wave 14 pass 2 (the w14 steps p1 scorer: at native size the blades still read as one sheet from wv-balmoral-east-end, x 960-1060,
 *  y 637-660; R-wv2-b3: 6-10 blades): 8 blades (was 12), slots 0.25 of the spacing (was 0.2), each blade's long edges a bright band
 *  `edge` of its width (ASSUMED) */ribs:8,edge:0,gather:.4,wave:.3,front:3.6,soffit:2.45,fixing:.9,fascia:.75,waves:1.5,reach:0,slot:.25,
 /** wave 10 (F5 item 1, R-wv2-b3: the blades hang from a curved steel spine): a stainless tube on the centreline over the glass, its
  *  radius `spine[0]`, arching `spine[1]` m over the blades at mid-length in `spine[2]` pieces, a bracket down to the glass at each joint (ASSUMED) */
 spine:[.09,.8,6] as const,
 /** wave 15: the fan's own ridge over the bay's eave at its back, m (the roof behind it 0.3 m, WAVERLEY_STEPS.barrel; ASSUMED) */back:1.6} as const;
function fanCanopy(paint:Batch,glass:Batch,f:ReturnType<typeof bridgeFrame>,s0:number,s1:number,y0:number,y1:number,arch:(t:number)=>number,floor:number):{ribs:number;fixings:number;s1:number;front:number[];spine:number}{
 const R=FAN.ribs,up:V3=[0,1,0],row=(s:number,t:number,y:number):V3=>{const p=f.at(s,t);return [p[0],y,p[1]];};
 const north=unit((()=>{const a=f.at(s0,.5),b=f.at(s0+1,.5);return [a[0]-b[0],0,a[1]-b[1]] as V3;})());
 const tF=(j:number)=>.02+.96*j/R,tB=(j:number)=>.5+(tF(j)-.5)*FAN.gather;
 const yF=(t:number)=>floor+FAN.front+FAN.wave*Math.sin(2*Math.PI*FAN.waves*(t-.02)/.96);void y0;
 // the rib line at fractional rib k, u from the free front edge (0) to the bay's back (1)
 const at=(k:number,u:number):V3=>{const t0=tF(k),t1=tB(k),a=row(s0,t0,yF(t0)),fr:V3=[a[0]+north[0]*FAN.reach,a[1],a[2]+north[2]*FAN.reach],b=row(s1,t1,y1+arch(t1));
  return [fr[0]+(b[0]-fr[0])*u,fr[1]+(b[1]-fr[1])*u,fr[2]+(b[2]-fr[2])*u];};
 const F=(j:number)=>at(j,0),B=(j:number)=>at(j,1),uS=FAN.reach/(FAN.reach+s1-s0);// uS: where a rib passes over s0
 const pale=C(STEPS_COLOURS.fanGlass[0]),deep=C(STEPS_COLOURS.fanGlass[1]),edge=C(STEPS_COLOURS.fanEdge),bright=C(STEPS_COLOURS.fixing);
 // the blades: a pane between each pair of ribs, a slot either side; its top faces the sky, its underside (seen from the street) takes
 // a normal tipped toward the sky so it reads as lit glass, not a dark soffit
 for(let j=0;j<R;j++){const a=j+FAN.slot,b=j+1-FAN.slot,q=[at(a,0),at(b,0),at(b,1),at(a,1)],col=j%2?deep:pale;
  paint.poly(q,undefined,{facing:[0,1,0],color:col});paint.poly([...q].reverse(),undefined,{normal:[0,1,0],color:col});// (pass 4: lit as the top face; tipped, it read grey from the east end)
  // the blade's thick front edge, a green glass band
  const e0=at(a,0),e1=at(b,0);paint.poly([e0,e1,[e1[0],e1[1]-.07,e1[2]],[e0[0],e0[1]-.07,e0[2]]],undefined,{normal:north,color:edge});
  // (pass 2: its long edges catch the light, a polished band each side, 1 cm over the glass)
  // (wave 24: no polished bands; FAN_W24)
  if(FAN.edge>0){const w=(b-a)*FAN.edge,lift=(p:V3):V3=>[p[0],p[1]+.01,p[2]];
   for(const [x0,x1] of [[a,a+w],[b-w,b]] as [number,number][]){const r=[at(x0,0),at(x1,0),at(x1,1),at(x0,1)].map(lift);paint.poly(r,undefined,{facing:[0,1,0],color:bright});}}}
 // wave 24 (FAN_W24): the slots glazed in the clear canopy glass, so the fan reads as one swept sheet ribbed by the fins
 for(let j=0;j<=R;j++){const a=Math.max(0,j-FAN.slot),b=Math.min(R,j+FAN.slot);glass.poly([at(a,0),at(b,0),at(b,1),at(a,1)],undefined,{facing:[0,1,0]});}
 // the side gores, from the outer ribs to the bay's back corners at the walls
 glass.poly([F(0),B(0),row(s1,.02,y1+arch(.02))],undefined,{facing:[0,1,0]});glass.poly([F(R),row(s1,.98,y1+arch(.98)),B(R)],undefined,{facing:[0,1,0]});
 let fixings=0;const steel=C(STEPS_COLOURS.fin),fix=C(STEPS_COLOURS.fixing);
 for(let j=0;j<=R;j++){const a=F(j),b=B(j),d=unit([b[0]-a[0],b[1]-a[1],b[2]-a[2]]),side=unit([-d[2],0,d[0]]),L=Math.hypot(b[0]-a[0],b[1]-a[1],b[2]-a[2]);
  const n=unit([side[1]*d[2]-side[2]*d[1],side[2]*d[0]-side[0]*d[2],side[0]*d[1]-side[1]*d[0]]),nu:V3=n[1]<0?[-n[0],-n[1],-n[2]]:n;
  // the rib: a stainless fin 0.12 m deep under the glass
  // (wave 7 pass 2: the fin 0.1 m wide, the fixings 0.2 m spiders, so both read at native size from the street)
  obox(paint,[(a[0]+b[0])/2-nu[0]*.07,(a[1]+b[1])/2-nu[1]*.07,(a[2]+b[2])/2-nu[2]*.07],d,nu,side,[L/2,.06,.05],steel);
  for(let x=.35;x<L-.2;x+=FAN.fixing){const c:V3=[a[0]+d[0]*x-nu[0]*.02,a[1]+d[1]*x-nu[1]*.02,a[2]+d[2]*x-nu[2]*.02];obox(paint,c,d,nu,side,[.1,.03,.1],FAN_W24.fixingOnFin?steel:fix);fixings++;}}
 // wave 10: the curved spine over the middle blade line, from the bay's back to the front edge, on brackets down to the glass
 const [sr,sH,sn]=FAN.spine,mid=R/2,sp=(u:number):V3=>{const p=at(mid,u);return [p[0],p[1]+.15+sH*Math.sin(Math.PI*u),p[2]];};let spine=0;
 for(let k=0;k<sn;k++){tube(paint,sp(k/sn),sp((k+1)/sn),sr,8,steel);spine++;if(k>0){const p=sp(k/sn),g=at(mid,k/sn);tube(paint,p,[g[0],g[1]+.02,g[2]],sr*.4,6,steel);}}
 // the fascia: stone following the blades' wave where they pass over s0, its face toward the street, its underside closed
 const fc=C(STEPS_COLOURS.fanFascia),M=24,fp=(k:number,dy:number):V3=>{const p=at(k,uS);return [p[0],dy?floor+FAN.soffit:p[1]-.1,p[2]];},sh=(p:V3):V3=>[p[0]-north[0]*.15,p[1],p[2]-north[2]*.15];
 for(let m=0;m<M;m++){const ka=R*m/M,kb=R*(m+1)/M;
  paint.poly([fp(ka,FAN.fascia),fp(kb,FAN.fascia),fp(kb,0),fp(ka,0)],undefined,{normal:north,color:fc});
  paint.poly([sh(fp(ka,FAN.fascia)),sh(fp(kb,FAN.fascia)),fp(kb,FAN.fascia),fp(ka,FAN.fascia)],undefined,{facing:[0,-1,0],color:fc});}
 // (wave 13: no piers; the fascia spans from the mall's wall to the hotel's, R-wv2-b3: past the blades' outer ribs it runs on level
 // 0.1 of the width into each wall and 0.2 m higher, so no gap at its ends shows the light-box from Princes Street)
 {const w=f.width(s0),ac=unit([f.at(s0,1)[0]-f.at(s0,0)[0],0,f.at(s0,1)[1]-f.at(s0,0)[1]]);
  for(const [k,sg] of [[0,-1],[R,1]] as [number,number][]){const a=fp(k,FAN.fascia),b0=fp(k,0),b:V3=[b0[0],b0[1]+.2,b0[2]],m=(v:V3):V3=>[v[0]+ac[0]*sg*.1*w,v[1],v[2]+ac[2]*sg*.1*w];
   paint.poly(sg>0?[a,m(a),m(b),b]:[m(a),a,b,m(b)],undefined,{normal:north,color:fc});}}
 return {ribs:R+1,fixings,s1,front:Array.from({length:R+1},(_,j)=>yF(tF(j))),spine};
}
