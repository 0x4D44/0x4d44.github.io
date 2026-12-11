// The trains as three.js models: the Hitachi AT300 family (LNER Azuma 800/801, Hull Trains 802, Lumo 803),
// the Great Northern commuter units (Class 387 Electrostar, Class 717 Desiro City), the Thameslink Class 700
// (a Desiro City) and Grand Central's Class 180 Adelante diesel unit, built only from the figures in
// core/train.ts and the assumptions named below. Procedural: no image assets.
//
// Local frame of a train: x across, y up with y = 0 at the rail head, the FRONT nose at z = 0 and
// the train running to z = +length. Forward travel is -z, which is north in the world (see
// core/geo.ts), so the group is turned by (PI - heading) to stand along the shed's tracks.
//
// Structure (the test relies on these names):
//   car-<i>           one per car
//     body-shell      the sides and lower shoulders, textured with the livery (the cab-end texture)
//     body-detail     roof, covers, nose, gangway bellows, skirts, doors, windows (vertex colours)
//     livery-decals   lettering and solid patches, one atlas, laid per side so the words read the right way
//     cab-glass       a cab car's windscreen and cab side windows: dark, tinted, reflective
//     door            a marker per door leaf (4 per car: 2 per side)
//     headlight       a marker per front lamp cluster (cab cars)
//     coupler-cover   a marker for the cover over the nose coupler (the train's two ends, where the family has a cover)
//     nose-coupler    a marker for the coupler standing out of the nose at a train end (the families with no cover: Classes 700, 717)
//     coupler         a marker for each coupler at an inner end (hidden nose couplers are not drawn)
//     gangway         a marker for each gangway bellows (inner ends of a through car)
//     bogie-<i>-<k>   a group at z = car.bogies[k]: one shared merged mesh and four `wheel` markers
//     pantograph      a group over the pantograph base
//
// Each body stops END_GAP short of its car's end, so two bodies stand 0.7 m apart; the gangway bellows
// and the couplers fill the gap and reach to the car boundary, so every car group still spans exactly its
// own [start, end].
import * as THREE from 'three';
import { standingTrainPose } from '../../core/station.ts';
import type { ShedLayout } from '../../core/station.ts';
import { EMU_FIGURES, FIGURES, trainLayout } from '../../core/train.ts';
import type { Car, EmuFamily, Family, TrainKind, TrainLayout } from '../../core/train.ts';
import { atlasRect, BAND_Y, decalMaterial, TEX_SPAN, TEX_Y0, TEX_Y1, texU, textEms, WINDOW_Y } from './livery.ts';
import type { DecalItem } from './livery.ts';
import { HULL_BEAK, liveryFor, LNER_YELLOW, shellMaterialFor, sideColourAt } from './train-livery.ts';
import { attachCarBodyLod } from './train-lod.ts';
import type { TrainLivery } from './train-livery.ts';
import { clamp01, clipConvex, col, glassMaterial, gridNormals, lerp, plain, roundedRect, smoothstep, Soup, sub, trainNight, unit } from './train-geom.ts';
import type { V3 } from './train-geom.ts';
import { ADELANTE_FACE, AMBER, boxOutline, DESIRO_700_FACE, DESIRO_717_FACE, ELECTROSTAR_FACE, PANE_SEAL, PANE_SKY_HI, PANE_SKY_MID, RECESS, RECESS_LIFT, WIPER, YELLOW } from './train-face.ts';
import type { FaceShape, FaceSpec } from './train-face.ts';
import { eggSection, halfAt, loopFromHalf, normalised, rakeLean, rakeLeanSlope, rakeSet, ringAt, ringStations, xAtY, yAtX } from './train-nose.ts';
import type { NoseKnot, NoseSpec, Section } from './train-nose.ts';
import { bellowsRings, buildBogie, buildPantograph, couplerHalf, pantographDeck, podHanger, roofEnd, roofHatch, roofKit, roofKitSpan, roofPlan, skirtPanel, skirtSplit, underfloorPod, WHEEL_WIDTH } from './train-parts.ts';
import type { BogieStyle, CouplerStyle, PodForm, RoofEndStyle, RoofHatchStyle, RoofKitStyle, SkirtBoxes } from './train-parts.ts';

/**
 * Everything the published figures do not give. Each is a guess chosen so the model reads as the train it is,
 * to be replaced when a drawing turns up. They are kept here, apart from FIGURES, so the difference stays
 * visible. (The commuter EMUs' own guesses are in EMU_FIGURES in core/train.ts, marked 'assumed', and in
 * the specs below.)
 */
export const ASSUMED = {
  /** Underside of the body (floor level). Nobody publishes it; chosen so the roof edge sits about 2.7 m above it. */
  floorHeight: 1.0,
  /** Bottom edge of the side skirts. Assumed: low enough to hide the underframe, high enough to clear a platform edge and show the wheels' lower half in the bogie cut-outs. */
  skirtBottom: 0.45,
  /**
   * Length of the raked nose, tip to where the body goes full section. Not published. Read off photographs: the cab's crew door stands over the cab
   * bogie (4.455 m from the nose, published) a little ahead of its centre (LUMO-03-Lumo-803004-passes-York-301023: the door about half a metre ahead of the
   * bogie's centre; lner-801-214-2025 likewise) and the first passenger door about 6.2 to 6.7 m from the tip (the same two photographs, hull-802-doncaster-2024);
   * so the loft ends ahead of the crew door's leading edge, at 3.9 m. (It was 5.4 m, which put the crew door behind the bogie.)
   */
  noseLength: 3.9,
  /** Door leaf width. Assumed. */
  doorWidth: 0.95,
  /**
   * Distance from the inner car end to the centre of the end door, and from the nose end of a driving car. Assumed. For the AT300 the first passenger door stays 8.0 m from the tip
   * (as it was while the nose was 5.4 m long, hence 4.1 m from the nose's end now): six windows of the sourced 2 m pitch fill the saloon between the doors, as the six saloon
   * windows of an end car (gbtrains.uk, below) and lner-800-doncaster-2026 have them; the photographs put the door between 7 and 9 m from the tip.
   */
  doorFromEnd: 3.0,
  doorFromNose: 4.1,
  /**
   * The AT300's crew (driver's access) door, a narrow door just behind the nose on a driving car's side: its centre this far behind the nose's end, and
   * its width. Read off photographs, not published: lner-800-doncaster-2026 (a narrow door with a thin window between the cab window and the passenger
   * door), hull-802-paragon-2025 and LUMO-04-Lumo-803003-at-Edinburgh-Waverley (the same). The positions are estimates from oblique views.
   */
  crewDoorFromNose: 0.45,
  crewDoorWidth: 0.7,
  /** Half-length of the skirt cut-out round each bogie. Assumed. */
  bogieCutout: 1.95,
  /** Wheel tread width. Assumed. */
  wheelWidth: WHEEL_WIDTH,
  /** Each body ends this far inside its car's end, so two bodies stand twice this far apart (the lead's COUPLING_CLEARANCE, 0.35 m). Assumed. */
  endGap: 0.35,
  /** Height of the centre of an inner coupler above the rail head. Assumed. */
  couplerHeight: 0.85,
  /** Size of the gangway bellows opening (the frame the bellows hang from): width, height, and the height of its underside. Assumed: a rounded rectangle a little narrower than the body, as on every British EMU. */
  gangwayWidth: 2.3,
  gangwayHeight: 2.0,
  gangwayBottom: 1.15,
} as const;

/** Half the gap between two bodies, metres. */
export const END_GAP = ASSUMED.endGap;

/**
 * The maker's bogie each family runs on, each drawn in train-parts.ts from its own photographs: the Hitachi AT300's (lner-gwr800-bogie-detail-2017),
 * the Electrostar's (a generic outside-frame bogie until round 6: no usable photograph then), the Desiro City's, which the 700 shares (tl700_03_gatwick_bogie_28898326470:
 * an inside frame) and the Class 180's Alstom (GC180-01-180-101-Kings-Cross). Round 6 traces the AT300's, the Electrostar's and the Desiro City's frames from photographs (`train-bogie-trace.ts`);
 * the Desiro City's is the 'sf7000' style, so that the 'siemens' one, which the Voyagers wear (train-intercity.ts), is not touched.
 * Round 7 traces the Class 180's too, from a side-on photograph of its cab-end bogie (`class180-gc-york-side-arthur-2026-11-11.png`, a private modelling reference): it is the 'coradia' style, so that
 * the 'alstom' kit, whose wheels and drive the Voyager 221 and the ScotRail DMUs borrow and which a diesel bogie wears by default, is not touched.
 */
export const BOGIE_STYLE: Readonly<Record<Family, BogieStyle>> = { at300: 'hitachi', electrostar: 'electrostar', desiro: 'sf7000', desiro700: 'sf7000', adelante: 'coradia' };

/** How far the doors stand proud of the shell, so they, not the shell, set the body width. */
const DOOR_RELIEF = 0.02;
/** How far a rounded door pane's dark seal reaches beyond the glass on every side (`BodySpec.doorGlass`; ASSUMED: a rubber seal of a hand's width is not resolved in any photograph). */
export const DOOR_GLASS_SEAL = 0.025;
/** The gangway bellows start this far outside the end wall. */
const BELLOWS_SEAT = 0.002;
/** The nose face stands this far behind the train's end, so the details laid on it stay inside the car's length. */
export const NOSE_RECESS = 0.01;
/**
 * How far the cover's seam and its latches stand in front of a covered face: the highest layer laid on it, so the car's drawn length is its plan length to a millimetre
 * (tools/axis03-evidence measures it, and asks for 2 mm). Where a face carries the lamps (the 387's), the lenses stand as far out; the AT300's lenses are in a window on each cheek,
 * so there the seam is what reaches the end of the car. Under NOSE_RECESS by a millimetre, so it stays inside the car.
 */
export const COVER_RELIEF = 0.009;
/**
 * The seam of the AT300's coupler cover, metres (see buildCar): the strip along the face's outline (how far in from the edge it starts, and how wide it is), the split down the middle
 * (its width; it runs from the outline's seam at the chin to the one at the crown), and the latch on the split (its width, its foot above the split's foot, its height). Read off
 * lner-801-214-2025 and LUMO-06-803005---FPK: a fine dark outline round the cone, a split down the middle and one small dark latch low on it; the sizes are ASSUMED from those
 * photographs' proportions. CHANGED (round 5): the outline was 2.2 cm wide and the split 1.6 cm, and the round-4 score read it as "a heavy black ring"; the photographs' line is
 * a fine one, so it is 1.2 cm and the split 1.0 cm (and a dark slate, not black: SEAM_ON_LIGHT).
 */
export const COVER_SEAM = { inset: 0.002, width: 0.012, split: 0.01, latch: [0.09, 0.1, 0.03] } as const;
/** The colours of the cover's seam: dark slate on a light front (the LNER's yellow), a lighter grey on a dark one (the Hull Trains cone), where the dark slate would not show. */
export const SEAM_ON_LIGHT = 0x2e3036;
export const SEAM_ON_DARK = 0x484c53;
/** The colour of the nose: the front panel wraps this far back from the tip, and the crescent below the windscreen ends this far back. Both snap to the next ring. */
const FRONT_ZONE = 0.5;
const CRESCENT_ZONE = 1.25;
/** How far up the mask's flat part is shaded to lean (the y of its normal before it is normalised: 0.45 is about 24 degrees). */
const MASK_TILT = 0.45;
/** The windscreen's frame reaches no further across than this fraction of the nose's half-width at its own place (see screenHalfWidth). */
const FRAME_REACH = 0.91;
/**
 * How far off the nose the last row of a mask's band stands (the row that runs on under the windscreen's frame; the rows before it stand 12 mm off). The frame stands 14 mm off but its
 * quads cut across the corners of the section's outline, a few millimetres under it, and the band's last row ends in the frame's strip: at 12 mm it showed through the frame as a
 * yellow tab at each of those corners (0.5 m out either side of the middle), which a swept foot made longer. At 7 mm a thin spike of it was left in the preview; at 4 mm the frame covers it
 * (the rows' lift is along the nose's normal, the nose's own facets sag between rings by a few mm: the 3 mm floor of the band's test is under it). CHANGED (AT300 round: 4 mm): on the
 * blunt nose the last row's chord across the outline's corner 0.6 m out stood 2.96 mm over the loft at 4 mm, under that floor; 4.5 mm (ASSUMED still under the frame, 14 mm off) clears it.
 * CHANGED (round B6, 4.5 mm): the wider glass (GlassSpec.screen) puts the swept foot further forward 0.6 m out (s 1.14 m, was the corner at 1.3 m), and the last row's chord there stood 2.8 mm
 * over the loft at 4.5 mm; 5 mm (ASSUMED still under the frame, 14 mm off) clears it.
 * CHANGED (round B7, 5 mm): the LNER band widened out to the frame's lower corners (LNER_MASK, then a flare), and the last row's chord 0.58 m out stood 2.3 mm over the loft at 5 mm; 6 mm
 * (ASSUMED still under the frame, 14 mm off) clears it.
 */
const BAND_END_LIFT = 0.006;
/** How many steps the columns of a colour mask's band take over its half-turn of angle (see the band in buildCar). CHANGED (AT300 round: 18 before): the blunt nose turns over
 * sharply at the band's outer edge, where the chord across two columns of its last row stood 0.4 mm under the loft at 18 steps (see BAND_END_LIFT for the rest). */
const BAND_SPREAD = 36;
/** The smoked glass of an AT300 lamp cluster's window, on the nose's cheek: near black, a shade off the bezel's so the two read apart (Lumo, LNER). */
export const POD = 0x181a1e;
/** The same window on a Hull Trains cab, a dark slate a shade off the grey beak's own so the two still read apart (hull-802-doncaster-2024: slate window, lighter rim). */
export const HULL_POD = 0x272b32;
/** The dark swoosh round the cab side window of the Hull Trains and Lumo cabs: near black, a shade off the glass's own so the pane still reads in it. */
export const CAB_SWOOSH = 0x101215;
// (the colours of a lamp's bezel, the parked wipers and the three layers of a cab window are in train-face.ts, with the flat faces that share them)
export { PANE_SEAL, PANE_SKY_HI, PANE_SKY_MID } from './train-face.ts';
/** The seal reaches this far outside the pane along the nose (metres) and across it (as a fraction of the ring's height). */
const PANE_SEAL_ALONG = 0.045;
const PANE_SEAL_ACROSS = 0.025;
/** A pane's one shading normal is tilted down by this much (the y of its unit normal, before it is normalised again), so it reflects the dark ground. */
const PANE_DOWN = 0.25;
/** A side window is a grid of this many rows by this many columns of quads over the nose's flank (the width follows the loft's own curvature). */
export const PANE_ROWS = 8;
export const PANE_COLS = 12;
/** The sky bands cover these row spans (of the pane's rows), the pale one on top. */
const PANE_SKY_ROWS: readonly [readonly [number, number], readonly [number, number]] = [[6, 8], [4, 6]];
/**
 * How far each layer of the cab side window stands off the loft, metres: the dark swoosh (Hull Trains, Lumo), the seal, the pane, the sky bands. The shoulder's facets
 * sag a centimetre between rings, so the first stands 12 mm off; each layer is at least 2 mm over the one under it (the pane's polygon offset pulls it toward the
 * eye, so the bands over it stand 6 mm clear).
 */
export const PANE_LIFT = { swoosh: 0.012, seal: 0.014, pane: 0.016, sky: 0.022 } as const;
/**
 * How far each layer of an AT300 lamp cluster stands off the loft, metres: the pale rim, the smoked window, the marker array's disc, the lenses (the headlamp, and the
 * hexagons of the array). The cluster's top and back edges lie under the colour mask's band over the nose's top (4 to 12 mm) and against the cab side window's swoosh
 * (12 mm), and a layer at the same height as either of them is z-fought into a ragged edge (the black window torn by shards of yellow and red in the 3/4 views), so the rim
 * stands 2 mm over the highest of those, the window 12 mm over the rim, the array's disc 4 mm over the window and the lenses 4 mm over that (the headlamp 8 mm over the window).
 */
export const CLUSTER_LIFT = { rim: 0.014, window: 0.026, array: 0.03, lens: 0.034 } as const;
/**
 * How the AT300 lamp housing meets the nose, metres. Those lifts are the housing's middle; at its edge it comes down to the nose (round B3: a fresh score saw the
 * flat-standing plate, its edge 26 mm proud with daylight under it, forming the nose's outline side on in `cab-side-3m` and stepping over the red cheek in `rear-nose-34`;
 * lner-800-108-offord-cluny-2023 and LUMO-04 show the lamp glazing flush with the curve). The lowest layer (the rim, or the window where there is no rim) falls from its
 * lift to `foot`, just under the loft so no chord of its edge shows a sliver, over the last `bevel` inside its outline (about one row of its grid, so the fall is a gentle
 * slope, 14 to 24 degrees, not a second step); a window over a rim falls to `overRim` over the rim's lift (2 mm, the gap the rim keeps over the colour mask's band) except
 * along its top, where the rim is the outline. Along its top a falling layer reaches further up the shoulder by what it came down, but no more than `overStop` inboard of the
 * flank's stop. The disc's and the headlamp's centres stand more than `bevel` inside the window, so they keep their lifts. ASSUMED: the bevel, by eye.
 */
export const CLUSTER_EDGE = { bevel: 0.06, foot: -0.001, overRim: 0.002, overStop: 0.015 } as const;
/**
 * The most a row of an AT300 lamp housing's grid climbs, metres. Round B5: a fresh score saw the Hull Trains housing's grey rim with a jagged outline (a spike beside the white
 * cluster, a notch at the lower corner, a sawtooth inner edge; LUMO's milder, the LNER's a pale tail under each lamp unit). The housing's points lie on the nose's own surface, but
 * a chord between two of them lies under that convex surface, and the nose's skin there (the loft and its shell over the shoulder) is itself drawn in chords between the rings:
 * at 72 mm rows the housing's chords across the shoulder's crease dipped up to 5 mm, as low as its bevel near the edge, so the skin showed through it in shards and the visible
 * outline was wherever the two meshes crossed. At 15 mm a chord dips about a millimetre, under the steep edge's fall, so the outline drawn is the one seen.
 */
export const CLUSTER_ROW = 0.015;
/** The dark steel of the marker array's disc, a shade up from the window's black so the round reads in it (lner-801-214-2025: a grey honeycomb disc in the black housing). */
export const CLUSTER_ARRAY = 0x3a3f47;
/** The array's hexagons: the corner radius of each, as a fraction of the disc's radius (seven of them, a centre and six round it, with a thin gap, fit the disc). */
export const ARRAY_CELL = 1 / 3.2;
/** How much of its pitch each lens of the headlamp's strip fills along the strip (the rest is the gap between neighbours, so the lenses read as a row, not a bar). */
export const HEAD_FILL = 0.84;
/** The sides of the ellipse of each lens of the headlamp's strip. */
export const HEAD_SIDES = 12;
/** How far the headlamp's slim dark body (the same dark grey as the array's disc, under the strip's lenses) reaches round the strip, metres: the lenses sit on it as the array's cells sit on its disc. */
export const HEAD_BODY = 0.012;
/** A lamp cluster stays on the nose's flank: where the outline's half-width falls under this fraction of the section's widest, above the window's foot, it has turned over onto the roof. */
export const FLANK_FRACTION = 0.8;
/**
 * The lenses of a cab's lamps, lit and dark. A train in service shows white headlights at its leading end and red tail lamps at its trailing end,
 * and the other lenses unlit (an unlit headlamp is a pale reflector, an unlit tail lens a dark red); the cab ends of two coupled units show none
 * of the four. Car 0 is the leading car and the last car the trailing one (trains-live.ts walks the cars back from the leading end), so a train is
 * built in the state it has in service (`SERVICE_LAMPS`); `setTrainLampState` switches it (a stopped train's ends, a train running the other way).
 * Shades approximate.
 */
export const LENS = { headOn: 0xfff3c4, headOff: 0x70767e, tailOn: 0xd02020, tailOff: 0x4a1317, markerOn: 0xe6edff } as const;

/** What one outer cab end's lamps show: its white lamps lit (`head`), its red lamps lit (`tail`), or all four dark (`off`). */
export type TrainLampMode = 'head' | 'tail' | 'off';
/** The two outer cab ends of a train: `front` is car 0's (nose at z = 0), `rear` the last car's. The cab ends of two coupled units stay dark in every state. */
export type TrainLampState = Readonly<{ front: TrainLampMode; rear: TrainLampMode }>;
/** The state a train is built in: white lamps at the leading end, red at the trailing end. */
export const SERVICE_LAMPS: TrainLampState = { front: 'head', rear: 'tail' };
/** The state of a train standing nose-in at a buffer stop (the page's four sample trains): red lamps at its outer end, and nothing at the end toward the stops, where white lamps would light only a wall. Casts no light pool. */
export const BUFFER_LAMPS: TrainLampState = { front: 'off', rear: 'tail' };
/** What a lens is for: a headlamp (white when its end leads), a tail lamp (red when its end trails), or a marker lamp (the AT300's honeycomb: white at the leading end and red at the trailing one). */
export type LensRole = 'head' | 'tail' | 'marker' | 'upperMarker';
/** What a lens looks like in a cab end's mode: its colour, and its glow tag (2: it glows in its own colour after dark, 0: it does not, `Soup.emit`). */
export function lensLook(role: LensRole, mode: TrainLampMode): { hex: number; glow: 0 | 2 } {
  // a marker lamp shows what its end shows, white or red, and is dark only when the end shows neither (an unlit one is the tail lens's dark red)
  if (role === 'marker') return mode === 'off' ? { hex: LENS.tailOff, glow: 0 } : { hex: mode === 'head' ? LENS.markerOn : LENS.tailOn, glow: 2 };
  if (role === 'upperMarker') return mode === 'head' ? { hex: 0xf9ecce, glow: 2 } : { hex: 0x535356, glow: 0 };
  const lit = mode === role;
  return { hex: role === 'head' ? (lit ? LENS.headOn : LENS.headOff) : (lit ? LENS.tailOn : LENS.tailOff), glow: lit ? 2 : 0 };
}
/** One lamp lens in a cab car's detail mesh: its role, and the vertices `[v0, v1)` of the mesh's geometry it covers (plain numbers: `userData` is copied through JSON when a train is cloned). */
export interface LampLens { role: LensRole; v0: number; v1: number }
/** What a cab car's detail mesh records of its lamps (in `userData.lamps`): which end of the train it is, whether it is a coupled unit's inner end, and its lenses. */
export interface LampRecord { end: 'front' | 'rear'; interior: boolean; lenses: LampLens[] }
/** The detail meshes `setTrainLampState` has given a geometry of their own, with that geometry: a clone of a train shares its source's geometry, and must not write to it. */
const ownLampGeometry = new WeakMap<THREE.Mesh, THREE.BufferGeometry>();
/** The geometry each of those meshes had before (a template's, for a clone; the train's own, for a train built for itself). */
const builtLampGeometry = new WeakMap<THREE.Mesh, THREE.BufferGeometry>();

/**
 * Set the lamps of a built train: each outer cab end shows white lamps (`head`), red lamps (`tail`) or none (`off`). The coupled units' inner cab ends
 * stay dark. A lens is vertices of its car's one detail mesh (no mesh of its own), so this rewrites those vertices' colour and glow tag: the glow
 * after dark is the shared `trainNight` uniform and the material is the shared `plain()` one, both untouched. The first change to a mesh gives it a
 * geometry of its own (its position and normal buffers stay shared), so a train cloned from the same template keeps its lamps; the caller disposes
 * that geometry with the train's. A state the lenses already show changes nothing.
 */
export function setTrainLampState(train: THREE.Object3D, state: TrainLampState): void {
  train.traverse((o) => {
    const mesh = o as THREE.Mesh;
    const lamps = mesh.isMesh && (mesh.name === 'body-detail' || mesh.name === 'car-far') ? (mesh.userData.lamps as LampRecord | undefined) : undefined;
    if (!lamps || lamps.interior) return;
    const looks = lamps.lenses.map((l) => lensLook(l.role, state[lamps.end]));
    // a family may hang a glow round its lenses as `lamp-halo` children (userData.role): shown only while that role is lit
    for (const child of mesh.children) if (child.name === 'lamp-halo') child.visible = lensLook(child.userData.role as LensRole, state[lamps.end]).glow === 2;
    const current = mesh.geometry;
    const colour = current.getAttribute('color') as THREE.BufferAttribute;
    const glowNow = current.getAttribute('aGlow') as THREE.BufferAttribute;
    const same = lamps.lenses.every((l, i) => {
      const look = looks[i] as { hex: number; glow: number };
      const c = col(look.hex);
      return glowNow.getX(l.v0) === look.glow && colour.getX(l.v0) === Math.fround(c.r) && colour.getY(l.v0) === Math.fround(c.g) && colour.getZ(l.v0) === Math.fround(c.b);
    });
    if (same) return;
    let geometry = ownLampGeometry.get(mesh);
    if (geometry !== current) {
      geometry = new THREE.BufferGeometry();
      for (const [name, attribute] of Object.entries(current.attributes)) geometry.setAttribute(name, name === 'color' || name === 'aGlow' ? attribute.clone() : attribute);
      geometry.boundingBox = current.boundingBox?.clone() ?? null;
      geometry.boundingSphere = current.boundingSphere?.clone() ?? null;
      ownLampGeometry.set(mesh, geometry);
      if (!builtLampGeometry.has(mesh)) builtLampGeometry.set(mesh, current);
      mesh.geometry = geometry;
    }
    const rgb = geometry.getAttribute('color') as THREE.BufferAttribute;
    const glow = geometry.getAttribute('aGlow') as THREE.BufferAttribute;
    lamps.lenses.forEach((l, i) => {
      const look = looks[i] as { hex: number; glow: number };
      const c = col(look.hex);
      for (let v = l.v0; v < l.v1; v++) {
        rgb.setXYZ(v, c.r, c.g, c.b);
        glow.setX(v, look.glow);
      }
    });
    rgb.needsUpdate = true;
    glow.needsUpdate = true;
  });
  train.userData.lampState = { front: state.front, rear: state.rear };
}

/**
 * Before a train is thrown away: frees the colour and glow buffers `setTrainLampState` gave its detail meshes and puts each
 * mesh's built geometry back. The copy's position and normal buffers are its built geometry's (a template's, for a clone), so
 * they are taken off the copy before it is disposed and stay on the GPU for every train still using them; the built geometry
 * is then the caller's to dispose as before (a template's is not).
 */
export function releaseTrainLamps(train: THREE.Object3D): void {
  train.traverse((o) => {
    const mesh = o as THREE.Mesh;
    const own = mesh.isMesh ? ownLampGeometry.get(mesh) : undefined;
    if (!own) return;
    const built = builtLampGeometry.get(mesh)!;
    for (const name of Object.keys(own.attributes)) if (own.getAttribute(name) === built.getAttribute(name)) own.deleteAttribute(name);
    own.dispose();
    if (mesh.geometry === own) mesh.geometry = built;
    ownLampGeometry.delete(mesh); builtLampGeometry.delete(mesh);
  });
}

/** The warm light of a lit driver's cab, seen through its glass after dark. */
export const CAB_LIGHT = { colour: 0xffc98a, strength: 0.55 } as const;
let cabLight: THREE.MeshStandardMaterial | null = null;
/**
 * The cab glass of a cab with its light on: the cab glass (`glassMaterial`, dark and reflective) with a warm emissive glow
 * scaled in the shader by the shared night uniform (train-geom.ts `trainNight`), so by day it is the plain glass and after dark
 * the cab reads lit. One material for every lit cab: no light, no draw call of its own (it takes the cab glass's place), and a
 * copy made with its shader hooks (trains-live.ts cloneWithShaderHooks) follows the same uniform.
 */
export function cabLightMaterial(): THREE.MeshStandardMaterial {
  if (!cabLight) {
    const lit = glassMaterial().clone();
    lit.name = 'cab-light';
    lit.emissive.setHex(CAB_LIGHT.colour);
    lit.emissiveIntensity = CAB_LIGHT.strength;
    lit.onBeforeCompile = (shader): void => {
      shader.uniforms.uNight = trainNight;
      shader.fragmentShader = shader.fragmentShader
        .replace('#include <common>', '#include <common>\nuniform float uNight;')
        .replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\ntotalEmissiveRadiance *= uNight;');
    };
    lit.customProgramCacheKey = (): string => 'kx-cab-light';
    cabLight = lit;
  }
  return cabLight;
}
/** The material each cab-glass mesh had before its cab was lit, as an original (not a per-opacity copy). */
const unlitCabGlass = new WeakMap<THREE.Mesh, THREE.Material>();
/**
 * Lights the driver's cab at one outer end of a built train (`front`: car 0's, `rear`: the last car's), or none (null): the
 * `cab-glass` meshes of that end's cab car take `cabLightMaterial`, and every other outer cab's glass has its own material back.
 * The coupled units' inner cabs (userData.lamps.interior) are never lit. `materialFor` maps an original material to the one a
 * mesh draws with (trains-live.ts: its per-opacity copy) and `originalOf` maps back; both default to the material itself.
 */
export function setCabLight(train: THREE.Object3D, end: 'front' | 'rear' | null,
  materialFor: (m: THREE.Material) => THREE.Material = (m) => m, originalOf: (m: THREE.Material) => THREE.Material = (m) => m): void {
  const lit = cabLightMaterial();
  train.traverse((o) => {
    const detail = o as THREE.Mesh;
    const lamps = detail.isMesh && detail.name === 'body-detail' ? (detail.userData.lamps as LampRecord | undefined) : undefined;
    if (!lamps || lamps.interior || !detail.parent) return;
    for (const child of detail.parent.children) {
      const glass = child as THREE.Mesh;
      if (!glass.isMesh || glass.name !== 'cab-glass' || Array.isArray(glass.material)) continue;
      const current = originalOf(glass.material);
      if (lamps.end === end) {
        if (current !== lit) { unlitCabGlass.set(glass, current); glass.material = materialFor(lit); }
      } else if (current === lit) glass.material = materialFor(unlitCabGlass.get(glass) ?? glassMaterial());
    }
  });
  train.userData.cabLight = end;
}
/** Columns of the car section (counted from the bottom, 0..12) that carry the livery texture: the wall and the lower shoulder. Above them, and below, vertex colours. */
const SHELL_K0 = 1;
const SHELL_K1 = 7;

/** What a car needs to tell the painter and the decals about itself, all in metres from its cab end (cab cars) or from its start. */
export interface CarPlan {
  length: number;
  /** length of the raked nose, 0 for a car with no cab */
  nose: number;
  doors: number[];
  /** [from, to] of each passenger window */
  windows: [number, number][];
  /**
   * [from, to] of each windowless bay: a bay of the saloon's row (the same pitch as a window's) with no window in it, plain body panel (a first-class driving car's, at the AT300's
   * cab end of the saloon: see FIRST_CLASS_BLANK_BAYS). The windows and these bays tile the stretch between the doors; absent: no such bay.
   */
  blanks?: [number, number][];
  /** narrow crew doors (the AT300's driver's access door), each a centre and a width in the same measure as `doors`; none where absent */
  crewDoors?: { s: number; width: number }[];
}

// --- one family's body -----------------------------------------------------------------------------

/**
 * The cab glass: a windscreen patch on the nose's roof, and a cab side window on each side. All in distances from the nose tip. A cab with a flat face (FrontSpec.face) has
 * its windscreens among the shapes on the face and no patch on the roof; the 387 has no cab side window either (gn387_03_387123_cambridge: the cab's flank is a plain panel).
 */
interface GlassSpec {
  /**
   * windscreen: from `s0` (the bonnet end) to `s1` (the roof end), half-width as a fraction of the ring's, corner radii at the top and bottom edges;
   * `pillar` (metres, 0 or absent: none) is a centre post that divides the glass into two panes, as the Class 180's has, and `pillarColour` the colour of
   * its strip (absent: the frame's own black shows between the panes);
   * `footSweep` (metres, absent: 0) is how far the foot's two lower corners stand back from the middle of the foot: the foot is then a curve, the distance back growing with
   * the square of how far out along the foot a point is, so that over the nose's rounded top (which falls away to each side) it reads as a shallow smile from the front, not
   * the arch a foot at one distance from the tip would be (the Azuma's, lner-800-113-newcastle-2025)
   */
  screen?: { s0: number; s1: number; fraction: number; fractionTop?: number; topRadius: number; bottomRadius: number; pillar?: number; pillarColour?: number; footSweep?: number };
  /** cab side window: the back edge `sBack`, the front edge slanting from `sFront0` at the bottom to `sFront1` at the top, between the heights `v0` and `v1` (fractions of the ring's height) */
  side?: FlankPatch & { surround?: FlankPatch };
}

/**
 * A fitting on the nose's roof behind the windscreen: a louvre (a rectangle, `width` across the roof by `length` along it) or a round vent (`width` the diameter), centred at
 * `x` (the cab's own right: a rear cab's is the train's left) and `s` metres from the tip; a pale `rim` all round it and a dark `colour` inside.
 */
interface NoseFitting {
  name: string;
  shape: 'louvre' | 'round';
  x: number;
  s: number;
  width: number;
  length: number;
  rim: number;
  colour: number;
}

/**
 * A patch on the nose's flank (the cab side window and its swoosh), in the nose's own coordinates: rows climb from the height
 * fraction `v0` to `v1` (of the ring's height, bottom to top), each row running from its front edge to its back edge, the distances from the nose tip.
 * The front edge slants from `sFront0` at the bottom to `sFront1` at the top, the back edge from `sBack` to `sBack1` (default: upright).
 */
interface FlankPatch {
  sBack: number;
  sBack1?: number;
  sFront0: number;
  sFront1: number;
  v0: number;
  v1: number;
}

/**
 * A swept teardrop outline for a lamp housing, in the nose's (s, y): the convex hull of a few circles (centre `s`, `y`, radius `r`), the first a round lobe low and near the face,
 * the last a small round back tip, so the outline runs back from the lobe in near-straight tangents to the tip, with no corner. The layer grown `grow` out from it (a rim) is the hull
 * of the same circles each `grow` larger (a radius never under zero).
 */
export type Teardrop = { s: number; y: number; r: number }[];

const TEARDROP_SIDES = 96;
const teardropHulls = new WeakMap<Teardrop, Map<number, [number, number][]>>();

/** The teardrop grown `grow` out as a convex polygon in (s, y), anticlockwise: the hull of each circle's TEARDROP_SIDES points. */
export function teardropOutline(t: Teardrop, grow = 0): [number, number][] {
  const memo = teardropHulls.get(t) ?? new Map<number, [number, number][]>();
  teardropHulls.set(t, memo);
  const known = memo.get(grow);
  if (known) return known;
  const pts = t
    .flatMap((c) => Array.from({ length: TEARDROP_SIDES }, (_, k): [number, number] => {
      const a = (2 * Math.PI * k) / TEARDROP_SIDES;
      const r = Math.max(0, c.r + grow);
      return [c.s + r * Math.cos(a), c.y + r * Math.sin(a)];
    }))
    .sort((a, b) => a[0] - b[0] || a[1] - b[1]);
  // (Andrew's monotone chain)
  const turn = (o: [number, number], a: [number, number], b: [number, number]): number => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]);
  const half = (list: [number, number][]): [number, number][] => {
    const out: [number, number][] = [];
    for (const q of list) {
      while (out.length >= 2 && turn(out[out.length - 2] as [number, number], out[out.length - 1] as [number, number], q) <= 0) out.pop();
      out.push(q);
    }
    out.pop();
    return out;
  };
  const hull = [...half(pts), ...half([...pts].reverse())];
  memo.set(grow, hull);
  return hull;
}

/** The signed distance (negative inside) from (s, y) to the teardrop grown `grow` out. */
export function teardropDistance(t: Teardrop, s: number, y: number, grow = 0): number {
  const hull = teardropOutline(t, grow);
  let best = Infinity;
  let inside = true;
  for (let k = 0; k < hull.length; k++) {
    const a = hull[k] as [number, number];
    const b = hull[(k + 1) % hull.length] as [number, number];
    const es = b[0] - a[0];
    const ey = b[1] - a[1];
    if (es * (y - a[1]) - ey * (s - a[0]) < 0) inside = false;
    const u = clamp01(((s - a[0]) * es + (y - a[1]) * ey) / (es * es + ey * ey));
    best = Math.min(best, Math.hypot(s - a[0] - es * u, y - a[1] - ey * u));
  }
  return inside ? -best : best;
}

/**
 * Where a line crosses the teardrop grown `grow` out, or null where it misses: the line of the points whose (s, y) dotted with `across` is `level`, and the span the range of their
 * (s, y) dotted with `along`. By default the level line at the height `level`, its span from front to back.
 */
export function teardropSpan(t: Teardrop, level: number, grow = 0, along: [number, number] = [1, 0], across: [number, number] = [0, 1]): [number, number] | null {
  const hull = teardropOutline(t, grow).map((q): [number, number] => [q[0] * along[0] + q[1] * along[1], q[0] * across[0] + q[1] * across[1]]);
  let lo = Infinity;
  let hi = -Infinity;
  for (let k = 0; k < hull.length; k++) {
    const a = hull[k] as [number, number];
    const b = hull[(k + 1) % hull.length] as [number, number];
    if ((a[1] - level) * (b[1] - level) > 0 || a[1] === b[1]) continue;
    const s = lerp(a[0], b[0], (level - a[1]) / (b[1] - a[1]));
    lo = Math.min(lo, s);
    hi = Math.max(hi, s);
  }
  return lo <= hi ? [lo, hi] : null;
}

/**
 * The AT300's lamp cluster, one each side of the nose: not two lenses on the face but a slim, dark, smoked-glass housing that slants up the nose's shoulder beside
 * the corner of the yellow band under the windscreen, with in it a headlamp (a long bright lens up the slant) and, lower and nearer the face, a round dark disc
 * holding a honeycomb of seven small lenses (the marker or tail lamp: white at the leading end, red at the trailing end, dark when its end shows neither). Photographs lner-801-214-2025 and
 * lner-800-108-offord-cluny-2023 (the housing is a slanted rounded parallelogram, the headlamp at its upper rear end, the honeycomb at its lower front one),
 * LUMO-06-803005---FPK and hull-802-doncaster-2024 (the honeycomb is a round disc of about 0.17 m, the headlamp a long lens with a white bezel).
 * Positions are in the nose's own coordinates: `s` metres from the tip, `y` metres above the rail head; the numbers are read off those photographs, not published.
 */
export interface ClusterSpec {
  /** The window: rows climb from `y0` (its foot) to `y1`, the row at each height running from its front edge to its back edge (distances from the tip, the foot's pair then the top's). */
  window: { y0: number; y1: number; sFront0: number; sBack0: number; sFront1: number; sBack1: number; colour: number; frontFoot?: { s: number; y: number }; teardrop?: Teardrop };
  // (`frontFoot`, a kind's own: under the height `y` the front edge leaves the straight line from `sFront0` to `sFront1` and runs straight down to `s` at the foot instead. The lenses'
  // slant is still the straight line's. Round B10: on the LNER, where the nose rounds over under the shoulder, the straight edge stood up to 10 cm outboard of the yellow below 1.65 m.)
  // (`teardrop`, a kind's own: the outline is that teardrop's, not the four straight edges; the lenses' slant is still the edges' numbers', see Teardrop)
  /**
   * The headlamp: a strip of `cells` small lenses in a row up the window's slant (the photographs show a slim slanted multi-lens strip, not one round eye), its centre (s, y), the
   * half-length `a` of the whole strip along the slant and the half-width `b` of each lens across it. Each lens is an ellipse HEAD_FILL of its pitch long.
   */
  head: { s: number; y: number; a: number; b: number; cells: number };
  /**
   * The marker array: a dark round disc of radius `r` about (s, y), and in it a centre lens and six round it (marker lenses), hexagons of ARRAY_CELL of the disc's radius across their corners.
   * A kind's own `rings` (absent: 1) lays that many rings of hexagons round the centre one (2: nineteen cells), 2 cells apart, each cell's corner radius the disc's over
   * (2 rings + 1.35), so the outermost corners stand 5 mm inside the disc's edge; `sides` (absent: 14) the disc's; and `raise` (absent: 0) lifts the disc and its cells that much further
   * off the loft, so a wide flat disc's edge, where the curved window falls away under its tangent plane less than the disc's 4 mm, still stands over the window; and `tilt`
   * (absent: 0) turns the disc and its cells that many radians about its centre from the flank's tangent plane toward straight ahead.
   */
  array: { s: number; y: number; r: number; rings?: number; sides?: number; raise?: number; tilt?: number };
  /**
   * The rim round the window, a pale edge to its dark glass: its colour (absent: none), and how far it stands out beyond the window all round, metres. A kind's own `front` and `foot`
   * (absent: `width`) set how far it reaches past the window's front edge and under its foot. Round B9: on the LNER the front edge is the unit's inboard side head on, where the
   * nose turns toward the eye and a centimetre along the surface reads as several across.
   */
  rim?: { colour: number; width: number; front?: number; foot?: number };
  /**
   * A kind's own edge (absent: CLUSTER_EDGE's, its fall drawn by the grid's own rows and columns): the lowest layer falls to `foot` over `bevel` inside its front, back and foot
   * edges and over `top` (in height) under its top, and the grid takes a row and a column there, so the fall is drawn as steep as it is. Round B4: on the LNER the 6 cm fall, drawn
   * across one 7 cm row of the grid, lay 11 to 15 degrees off the nose and within 2 mm of the paint under it over most of the 25 mm pale rim, which z-fought into the ragged white
   * fringe a fresh score saw along the housing's top and foot; `foot` 3 mm under the loft keeps the corners, where two falls meet, clear of the paint too.
   */
  edge?: { bevel: number; top: number; foot: number; overStop?: number };
  // (`overStop`, a kind's own CLUSTER_EDGE.overStop: how far inboard of the flank's stop the rim's top may climb; where set, the window also stands that far under the stop, not a
  // rim's width. Round B9: on the shoulder's near-flat top a few millimetres of height read as centimetres across head on, the LNER's inboard rim 7-10 cm in the B8 score.)
  /** A kind's own flank stop (absent: FLANK_FRACTION): the housing stops where the outline's half-width falls under this fraction of the section's widest. */
  flank?: number;
  /**
   * A kind's own column spacing (absent: the columns crowd toward the front edge, the widest 0.12 m): the columns are spaced evenly, each `chord` metres across at most. Round B8:
   * the LNER's housing climbs further round the shoulder, where a 4 cm chord of its top edge (a row at the foot's lift, its whole length) dipped 3 mm under the skin. CHANGED (round B9, 1.8 cm; was 2.2): the B9
   * rim's top edge, 2.05 m up, dipped 1.8 mm between 2.2 cm columns.
   */
  chord?: number;
  /**
   * A teardrop housing's line spacing near its ends (absent: 8 mm): a line is added halfway between two whose ends lie further apart than this. Round B17: the Hull Trains unit's
   * 0.36 m lobe added so many at 8 mm that its cab car came to 45,300 triangles with its interior, over the 40,000 budget; at 1.9 cm (its columns 4.2 cm apart) it is 34,008 (39,694 with its interior), and
   * its grid passes the B5 test (measured: 114 of 12,458 points low, the worst chord 1.36 mm; it is sensitive to both spacings, so change them only against that test).
   */
  join?: number;
  /**
   * A kind's own lifts (absent: CLUSTER_LIFT's) for the rim, the window, the array's disc and the lenses. Round B11: on the LNER the back of the housing lies on the nose's own
   * outline seen from the side, so its lift is the outline pushed out (cab-side-3m: the squared-off rear end proud of the nose, its pale rim a spur, where lner-801-214-2025 shows the
   * unit flush with the nose).
   */
  lift?: { rim: number; window: number; array: number; lens: number };
}

/**
 * How a cab front is finished: the AT300's lamps are a cluster on the nose's flank, every other family's lenses are shapes of its flat face (train-face.ts). All of it ASSUMED
 * (no drawing of any of these fronts was found) unless a comment on a family says otherwise.
 */
/** A colour mask on the AT300's front: see FrontSpec.mask. */
export interface MaskSpec {
  colour: number;
  hwFoot: number;
  hwTop: number;
  hwSill: number;
  toCorner?: boolean;
  fill?: number;
  /**
   * (default absent, straight) how the edge on the face falls from `hwTop` at the face's top to `hwFoot` at its foot: as this power of the fraction of the way down, so over 1 the
   * edge stays near `hwTop` most of the way down and rounds off toward the foot.
   */
  round?: number;
}

/** The mask's edge on the face, metres either side of the middle, `t` of the way up from the face's foot (0) to its top (1): FrontSpec.mask's two lines, or with `round` the curve. */
export function maskLine(mask: MaskSpec, t: number): number {
  return mask.round === undefined ? lerp(mask.hwFoot, mask.hwTop, t) : mask.hwTop - (mask.hwTop - mask.hwFoot) * Math.max(0, 1 - t) ** mask.round;
}

interface FrontSpec {
  /** the lamp cluster on the nose's flank (the AT300): every other family's lamps are shapes of its `face` */
  cluster?: ClusterSpec;
  /**
   * A colour mask on the AT300's front (the LNER's yellow, Hull Trains' grey beak): the face between two straight lines, `hwFoot` either side of the middle at
   * the face's foot and `hwTop` at its top, over the cover down to the chin, and a band over the nose's top from where those lines leave the face's outline back
   * to the windscreen's foot, widening to `hwSill` there. It is laid on the nose, not painted into the loft's columns (which would cut it along the loft's own
   * lengthwise lines, not up the face as the photographs show: lner-800-113-newcastle-2025, lner-801-214-2025: a trapezoid, about 1.45 m across under the glass and
   * 0.9 m at the chin). The cheeks either side keep the livery's own colour. `toCorner` (default false): the band widens straight to `hwSill` at the last row's outer corners,
   * which a swept foot (GlassSpec.screen.footSweep) stands further back than the foot's middle, not at the middle's end (and so reaches it only in its last row's corners).
   * `fill` (default 1, straight): the band widens as that power of the fraction of the way along it, under 1 fuller near the face.
   */
  mask?: MaskSpec;
  /** the last column of the loft (counted from the bottom, 0..12) that carries the livery texture on the nose, where the nose's own colours run higher than a car's side (default SHELL_K1) */
  shellTop?: number;
  /** the black frame round the windscreen glass: its width beyond the glass, all round */
  frame: number;
  /** parked wiper arms along the foot of the windscreen */
  wipers: boolean;
  /** how far up the glass a parked wiper's outer end stands, metres along the nose (default 0.08: the arm lies along the glass's foot; the Class 180's lean up the glass, GC180-05) */
  wiperRise?: number;
  /**
   * The warning panel the loft paints on the front (the upper face and the nose behind it): its colour; how far the panel runs back over the nose from the face, metres (it
   * ends at the next ring); and how wide it is, as a fraction of the face's half-width at the top of the cover (1: the whole face; less leaves the livery's own colour to
   * each side of it). null: the livery's own front (the 700's and the 180's yellow panels are shapes of their flat faces).
   */
  warning: { colour: number; wrap: number; width: number } | null;
  /** the nose coupler's style, and whether a cover hides it at a train end (else the coupler stands out of the face, and the face stands END_GAP back) */
  coupler: { style: CouplerStyle; covered: boolean };
  /** the colour of the dark swoosh round the cab side window, where the livery has one (the glass spec's `side.surround` is its shape); absent: none */
  cabSideSurround?: number;
  /**
   * A flat face: a wall carrying its panels, lamp housings and, where the windscreens are on it, the screens, door and coupler too, as shapes laid on its plane
   * (train-face.ts). The shapes carry the lenses and the door. A face that carries its screens (the 387's, 717's and 700's) has no
   * `screen` in the glass spec and no `wipers`; the Class 180's face is the panels and pods under a windscreen that is still a patch on the nose's roof.
   */
  face?: FaceSpec;
}

/** One piece of a diesel unit's underframe: what it is (so what its side shows), its length along the car, half-width, and the height of its underside above the rail head. */
interface UnderfloorItem {
  name: string;
  form: PodForm;
  length: number;
  half: number;
  bottom: number;
  colour: number;
}

interface UnderfloorSpec {
  /** engine, transmission, cooler and tank, in order from the car's start; spaced evenly between the bogies */
  items: readonly UnderfloorItem[];
  /** the clear stretch kept beyond each bogie's wheels, metres */
  clearance: number;
}

/** The finish of a body's roof fairings where they are not the grey default: a colour, and (where the fairing is a louvred hatch) the ridges across its top. */
export interface CoverStyle {
  colour: number;
  ridges?: { pitch: number; width: number; colour: number; lift: number; margin: number };
}

interface BodySpec {
  family: Family;
  /** half the body width: the door panes are the widest points */
  half: number;
  floor: number;
  /** top of the vertical side wall */
  wallTop: number;
  /** the roof's centre line */
  crown: number;
  /** how far across the roof's shoulder (the cant rail's quarter-ellipse, from the wall's top to the crown) runs, metres (absent: CANT_RADIUS) */
  cantRadius?: number;
  /** the roof fairings stand this far above the crown (0: none) */
  coverHeight: number;
  coverBw: number;
  coverTw: number;
  /** what the fairings wear when they are not the pale grey of an electric unit's: their own colour, and the louvre ridges along the top of each (the Class 180's cooler hatches) */
  coverStyle?: CoverStyle;
  skirtBottom: number;
  cutout: number;
  doorWidth: number;
  doorY: [number, number];
  doorLeaves: 1 | 2;
  /**
   * a single leaf's window, where a family has its own: half its width, its sill and head (metres above the rail head) and its corner radius, a rounded pane in the middle of the
   * leaf. Absent: the square pane 0.54 m wide from 0.91 m to 0.21 m under the leaf's top that every single-leaf door had before the Class 180's (round 8)
   */
  doorGlass?: { half: number; y: [number, number]; radius: number; seal?: number };
  /** the dark frame round a passenger door: its top, metres above the rail head (absent: 0.04 m over the leaf's head) */
  doorFrameTop?: number;
  /**
   * a single-leaf passenger door set into its frame (the Class 180's, round 11): the leaf's face stands `depth` behind the frame's, a dark gap `seam` wide runs round the leaf
   * (`sideSeam`, if given, sets the two vertical gaps independently of the head and foot)
   * between the two, and the frame is a raised ring round that gap (absent: the frame is one plate behind a leaf that stands proud of it)
   */
  doorRecess?: { depth: number; seam: number; sideSeam?: number; seamColour: number };
  /** a step under each passenger door's leaf: its foot and top (metres above the rail head), how far it stands out past the body's side, and its colour (absent: none) */
  doorStep?: { y: [number, number]; out: number; colour: number };
  windowY: [number, number];
  /** the passenger window's corner radius (absent: 0.08 m); its gasket's is 0.02 m more */
  windowCorner?: number;
  nose: NoseSpec;
  glass: GlassSpec;
  /** The bellows envelope; an optional floor plate fixes its hem at bottom, with square lower corners. */
  gangway: { width: number; height: number; bottom: number; footplate?: { bottom: number; colour: number }; coupler?: 'bar' };
  /** distance from the rail head of the folded pantograph's top */
  pantographTop: number;
  /** half-width of the underframe slab */
  underframe: number;
  /**
   * the side skirts' finish: how far the covers are paled from the livery's skirt colour (0: as the livery gives it, 1: SKIRT_PALE), whether they carry louvres, whether they are a
   * row of separate boxes with gaps between them (the Electrostar's underfloor) rather than one panel to a stretch, whether they show a notched hem (the
   * Azuma's: `SKIRT_HEM`), and whether each box carries an access hatch set into its face (the Electrostar's: `SKIRT_HATCH`)
   */
  skirt: { light: number; vents: boolean; boxes?: SkirtBoxes; hem?: boolean; hatches?: boolean };
  /** what a pantograph car's roof carries beside the pantograph (insulators, a cable run): the style, and the height over the roof's crown nothing of it passes (null: none) */
  roofKit: { style: RoofKitStyle; height: number } | null;
  /**
   * hatch rows let into the roof in place of the run of raised covers (the Electrostar's: ROOF_HATCHES): the covers are then only the high casing at the kit's end of a
   * pantograph car's well, and the well has a deck under the kit and the pantograph. Absent: the covers along the whole roof.
   */
  roofHatches?: { style: RoofHatchStyle };
  /**
   * a module at each end of a car, at a joint and behind a nose (the Desiro City's: ROOF_ENDS), in place of the run of raised covers: a smooth roof between them. Absent: the covers along the whole roof.
   */
  roofEnds?: { style: RoofEndStyle };
  /** the cab front's lamps, frame, coupler and warning panel */
  front: FrontSpec;
  /** louvres and vents on the nose's roof behind the glass (the Class 180's: GC180-01, GC180-05) */
  noseRoof?: readonly NoseFitting[];
  /** a diesel unit's engine, transmission, cooler and tank hanging under the floor (null: an electric unit's underframe is hidden behind its skirts) */
  underfloor: UnderfloorSpec | null;
  /** the plan of a car of this body; `kind` is the train it stands in, for a family whose cars differ by operator (the AT300's first-class driving car) */
  plan(car: Car, interior: boolean, kind?: TrainKind): CarPlan;
}

const BW = FIGURES.bodyWidth.value;
const ROOF_EDGE = FIGURES.roofEdgeHeight.value;
const FLOOR = ASSUMED.floorHeight;
/**
 * The roof and nose profiles below were drawn against a roof edge of 3.725 m, the first reading,
 * which put the top of the covers at nearly 4 m. They are scaled into the roof edge now in use
 * (FIGURES.roofEdgeHeight), so the shape holds while the height follows the figure.
 */
const DRAWN_ROOF_EDGE = 3.725;
/** The roof's shoulder, metres across: every family but the AT300 (see AT300_CANT_RADIUS), and every section built outside this file (the 385's, the EMR units', the DMUs'). */
const CANT_RADIUS = 0.55;
/**
 * The AT300's shoulder: wider than the commuter units' (CHANGED, AT300 round: was CANT_RADIUS, 0.55 m). lner-800-113-newcastle-2025, head on (about 128 px to the metre at the train):
 * the outline turns from the side to the roof over about 0.8 m across and 0.75 m down at the nose's dome, a broad round shoulder, not the tight corner over a flat top the 0.55 m drew.
 * Only the width can follow: the wall stands upright to WALL_TOP (2.9 m) for the doors' heads (2.86 m) and the crown is the roof edge (3.35 m), so the shoulder stays 0.44 m tall.
 * And only part of the way: the gangway's bellows opening (ASSUMED.gangwayWidth 2.3 m, its top 3.15 m up) must stay 5 cm under the roof at its top corners, which a shoulder wider than
 * 0.6 m would cut. 0.6 m leaves the flat of the roof (0.71 m either side of the middle) under the roof covers (0.425 m) and the roof kit (0.52 m out). ASSUMED (no drawn section was found).
 */
const AT300_CANT_RADIUS = 0.6;
/** Top of the vertical side wall: the doors, windows and livery bands all sit below it and are not scaled. */
const WALL_TOP = 2.9;
/** A height above the floor, scaled with the roof edge (the nose rings). */
const noseY = (drawn: number): number => FLOOR + (drawn - FLOOR) * ((ROOF_EDGE - FLOOR) / (DRAWN_ROOF_EDGE - FLOOR));

/** Split the cars' intervals: remove [a, b] from each of them. */
function without(spans: [number, number][], a: number, b: number): [number, number][] {
  const out: [number, number][] = [];
  for (const [s, e] of spans) {
    if (b <= s || a >= e) out.push([s, e]);
    else {
      if (a > s) out.push([s, a]);
      if (b < e) out.push([b, e]);
    }
  }
  return out;
}

/** `n` windows evenly spaced in [from, to], pier `pier` between neighbours. */
function windowsIn(from: number, to: number, pitch: number, pier: number, atLeast = 0): [number, number][] {
  const n = Math.max(atLeast, Math.round((to - from) / pitch));
  if (n === 0 || to - from < 0.8) return [];
  const p = (to - from) / n;
  return Array.from({ length: n }, (_, k): [number, number] => [from + k * p + pier / 2, from + (k + 1) * p - pier / 2]);
}

/**
 * The AT300's cluster (see ClusterSpec); a kind's own colours are laid over it (FRONT_OVERRIDES). The photographs put it beside the corner of the band under the windscreen, the
 * headlamp about 0.9 m either side of the middle and level with the windscreen's lower corners (lner-800-108-offord-cluny-2023, side on: the housing 1.2 to 2.2 m behind the tip,
 * 1.7 to 2.2 m up; lner-800-113-newcastle-2025, head on: 0.9 m out). On this nose the shoulder beside the band's corner stands 0.75 to 1.0 m out at 1.55 to 2.1 m up and 0.5 to 1.5 m back, turned
 * 45 to 65 degrees from the way the train points, so the housing is laid there, its top edge held under the flank's stop (FLANK_FRACTION) where the roof starts: the headlamp
 * (a strip 0.36 m long of five lenses, each 0.06 m long by 0.066 m across) at its upper end, the array of marker lenses (a disc 0.15 m across) at its lower front one (ASSUMED sizes, from the photographs'
 * proportions). CHANGED (round 5): the housing is slimmer (0.3 m across, 0.42 to 0.55 m before), and the headlamp a row of small lenses up the slant where it was one round eye
 * 0.28 m by 0.15 m (the round-4 score: "in the photos the clusters are slim, slanted multi-lens strips; the model reads as an eye"; lner-801-214-2025 and LUMO-04-Lumo-803003 show the
 * headlamp as a bright cluster of small LED lenses, not one lens).
 * CHANGED (AT300 round, with the blunt nose, AT300_NOSE_KNOTS): head on (lner-800-113-newcastle-2025) the housings stand 0.67 to 1.02 m out and 1.6 to 2.13 m up, beside the yellow's
 * upper corners, just under the glass's foot. On the blunt nose that is 0.45 to 1.6 m back: the window's foot runs 0.45 to 0.95 m back at 1.53 m up and its top 0.85 to 1.6 m back at
 * 2.1 m (it was 0.55 to 0.84 m and 1.02 to 1.34 m, from 1.5 to 2.1 m up, on the old beak); the headlamp (0.32 m long, each lens 0.054 m by 0.066 m: shorter than the beak's 0.36 m, so that its upper end stays inside the window under the stop) at (0.925 m back, 1.76 m up), the marker array at (0.6, 1.63). Those two are
 * placed where the nose's surface still faces forward (its normal 0.36 to 0.39 of the way toward straight ahead, so the lenses and their night halos read head on) and not yet over
 * onto its top (the lens, lifted off the surface, stays within 2 cm of its height). The flank's stop (FLANK_FRACTION) holds the housing's inboard edge 0.85 to 0.89 m out, 0.2 m outboard
 * of the photograph's; side on it reaches 1.6 m back (the LNER's 2.05 m) where lner-800-108-offord-cluny-2023 shows about 2.0 m. ASSUMED: every figure, to about 0.1 m.
 * The window starts 0.45 m behind the tip, so nothing of it, lifted off the cheek where the face leans forward, can stand ahead of the face's plane (the test holds it to that).
 */
export const AT300_CLUSTER: ClusterSpec = {
  window: { y0: 1.53, y1: 2.1, sFront0: 0.45, sBack0: 0.95, sFront1: 0.85, sBack1: 1.6, colour: POD },
  head: { s: 0.925, y: 1.76, a: 0.16, b: 0.033, cells: 5 },
  array: { s: 0.6, y: 1.63, r: 0.075 },
  rim: { colour: 0xc7ccd3, width: 0.025 },
  // CHANGED (round B5; was the LNER's alone, the others CLUSTER_EDGE's 6 cm fall): every kind's housing comes down over 2 cm, so its 25 mm rim stands clear of the skin but at the
  // edge, and the outline drawn is the one seen (hull-802-doncaster-2024: an even grey bezel round a smooth teardrop). ASSUMED, by eye, as the LNER's.
  edge: { bevel: 0.02, top: 0.008, foot: -0.003 },
};

/**
 * The Hull Trains and Lumo housings' outline (round B16; was the AT300 window's four straight edges, a slanted parallelogram): the B15 score saw both as angular boxes, where
 * hull-802-doncaster-2024, hull-802-paragon-2025, LUMO-05 and LUMO-06-803005-FPK show a long swept teardrop of glazing, a round lobe low and near the face round the big round lens,
 * tapering back and up along the cheek to a rounded point under the screen's corner, with no corner anywhere. Read off the photographs by eye (no published drawing):
 * hull-802-doncaster-2024 (about 350 to 400 px to the metre at the near unit, from the two headlamps about 1.8 m apart, 630 px), the unit 160 px tall at its inboard end
 * (0.40 to 0.46 m), its lowest point there, its top edge near level and its foot rising back to the outboard end; LUMO-05 side on, the unit about three times as long as its lobe is
 * tall, its back tip its highest point. On this nose the shoulder's stop (FLANK_FRACTION) is only 0.1 to 0.2 m above the window's foot at the front, so the lobe cannot be the
 * photographs' 0.4 m: it is the hull of three circles, the lobe 0.19 m across round the marker array (its foot 1.52 m up, its front 0.505 m back), a fuller middle 0.28 m across
 * that holds the headlamp's strip, and the tip 0.1 m across (its back 1.6 m back, its top 2.08 m up): 1.1 m long, its top along the stop, the rim under it, the lenses where they
 * were (the array 6 mm and the strip 2 cm inside it). ASSUMED: the figures, to about 0.05 m.
 */
export const AT300_TEARDROP: Teardrop = [
  { s: 0.69, y: 1.48, r: 0.15 },
  { s: 0.585, y: 1.5335, r: 0.133 },
  { s: 1.2, y: 1.872, r: 0.11 },
  { s: 1.5, y: 2.02, r: 0.1 },
];
// CHANGED (round B17; was the lobe 0.19 m across about (0.6, 1.615), a middle 0.28 m about (1.02, 1.76), the tip 0.1 m about (1.55, 2.03)): the B16 score measured the lobe at
// about 0.19 m against the photographs' 0.4 m (hull-802-doncaster-2024: the unit 160 px tall at its inboard end, 0.40 to 0.46 m), the marker array nearly touching its edge, and saw
// a spike and a step at the top of the unit head on and a facet along its upper edge at V01. The stop stays (it holds the unit's inboard edge; moving it in let the housing climb onto
// the shoulder's flat top, read head on as a box), so the lobe grows down and back: 0.3 m across about (0.69, 1.48), its foot 1.33 m up and its front 0.54 m back (clear of the
// face's tight corner, where a bigger lobe's grid dipped 2 mm into the nose; no bigger, or 2 cm over its foot it is no longer round, the B16 test); its top runs straight back to a circle 0.22 m across about (1.2, 1.872), 0.5 cm or more under the
// window's limit (the stop less the rim's width) all the way, so no part of it is cut along the stop (the B16 outline was cut by up to 1.4 cm over its front half: the ends of that cut
// were the facet and, head on, the spike and step); and the tip is rounder, 0.2 m across about (1.5, 2.02), so head on the unit's top (its tip, which the perspective puts at its
// inboard top) is rounded, not a point (train-at300-shell.test.ts, round B17). The window's front 0.25 m is about 0.4 m tall. ASSUMED: the figures, to about 0.05 m, fitted under the stop
// and the B5 test's 1.5 mm dip.
// CHANGED (round B17, second pass; was those three circles alone): their top ran 4 to 12 cm under the stop at the front, so head on the unit was 0.26 m across, against B16's 0.351
// (hull-802-doncaster-2024's near unit is wider, not narrower: about 205 px at 375 px to the metre, well off the axis). A circle 0.266 m across about (0.585, 1.534) fills the
// lobe's front-top up to 2 to 3 mm under the window's limit, its front 0.452 m back: 0.354 m across. Fitted (measured) under the stop (side on the top stands 15 to 16 mm over the
// teardrop's all along: uncut), the B5 test (worst chord 1.36 mm) and the rim's 7 mm over the window at the front (15 mm); fragile: a centimetre's move fails the B5 test.

/**
 * Lumo's own outline (round B17): AT300_TEARDROP with the B16 middle circle (0.28 m about (1.02, 1.76)) kept. Lumo's window has no rim, so its limit is the stop itself, not the stop
 * less a rim's width, and the circle stays under it; without it, side on the window's top edge ran 2 cm under the upper end of the headlamp's strip (the strip lies in the plane
 * tangent at its middle, so its upper end stands off the shoulder). And the B16 lobe (0.19 m about (0.6, 1.605), 1.5 cm lower) kept at the front-top: without it the bigger lobe's
front sits low, where the nose is wider, and head on the unit narrowed from 0.39 m to 0.31 m across (train-lner.test.ts: LUMO-06-803005-FPK, no narrower than 0.36 m); with it 0.38 m.
ASSUMED, as AT300_TEARDROP.
CHANGED (round B18; the front-top circle was the B16 lobe, 0.19 m about (0.6, 1.605), and the tip 0.2 m about (1.5, 2.02)): the B17 score saw, at V01 (nose-34-right and
rear-nose-34-right), a concave kink about 3 px in the unit's lower front outline beside the lens, where the small circle met the big lobe's; measured (V01, 1600 by 1000) the outline
stood 4.5 px inside its own convex hull there (Hull Trains', with a 0.27 m circle there, 0.9). A circle 0.26 m across about (0.585, 1.55), as Hull Trains' but 1.6 cm higher (the
stop is Lumo's limit, not the stop less a rim), blends the two: 1.0 px, and head on the unit is 0.383 m across. And at cab-side-3m it saw a 2 px hook at the unit's back tip: there
the tip's upper back, on the shoulder rolling away from that eye, foreshortens, so its lower back stands out as a nub (measured: the outline 1.6 px inside its convex hull near the
tip). A tip 0.16 m across about (1.52, 1.96), lower on the shoulder, keeps its back at 1.6 m and reads round: 0.3 px (train-at300-shell.test.ts, round B18); a circle 0.16 m
across about (1.4, 1.95) carries the top edge to it, without which the lower tip left a 1.8 px dip in the unit's top edge head on (the B17 test's limit 1.5). (Hull Trains' unit
keeps its tip: every such tip tried fails its B5 test, 2.2 to 2.6 mm against 1.5.) ASSUMED: the figures, to about 0.02 m.
 */
export const LUMO_TEARDROP: Teardrop = [
  { s: 0.68, y: 1.47, r: 0.15 },
  { s: 0.585, y: 1.55, r: 0.13 },
  { s: 1.02, y: 1.76, r: 0.14 },
  { s: 1.2, y: 1.872, r: 0.11 },
  { s: 1.4, y: 1.95, r: 0.08 },
  { s: 1.52, y: 1.96, r: 0.08 },
];
/**
 * The Hull Trains and Lumo headlamp's strip (round B17; was the AT300's, at (0.925, 1.76)): 1.5 cm further back and 5 mm lower, so that with the outline no longer cut along the stop
 * its upper lenses still lie inside the dark glass seen side on (at the AT300's place its top lens stood 6 mm outside Hull's window, at 1.74 m up 3.5 cm down its slant 5 mm), and
 * it is 1.755 m up, inside the 1.76 +- 0.02 m the photographs give the headlamps. ASSUMED: the move, chosen against those tests.
 */
export const AT300_DROP_HEAD: ClusterSpec['head'] = { ...AT300_CLUSTER.head, s: 0.94, y: 1.755 };
/**
 * The Hull Trains and Lumo units' big round lens (round B17; was the AT300's marker array, a disc 0.15 m across holding seven hexagons): hull-802-doncaster-2024 and
 * LUMO-06-803005-FPK show one large round lens low in the lobe, a honeycomb of small LEDs filling it (the B16 score: "the model has a small hex cluster"). hull-802-doncaster-2024's
 * near unit (about 375 px to the metre): the honeycomb lens about 65 to 70 px across, 0.17 to 0.19 m; the B16 worker read 0.16 m. So a disc 0.17 m across about (0.64, 1.54), in the
 * lobe with 3 cm or more of dark glass round it, holding nineteen cells (two rings round the middle one); 28 sides keep its edge round in the 3 m views. It stands 9 mm
 * higher than the AT300's disc: across 0.17 m the curved window under its edge falls away from its tangent plane further than under the 0.15 m disc (measured: 6 mm left
 * its edge 0.2 mm into the window).
 * CHANGED (round B17, second pass; was about (0.68, 1.49), in the flank's plane): there the flank faces nearly sideways, and head on (V02) the lit lens read 22 px against the B16
 * array's 189, seen almost edge on, where hull-802-doncaster-2024 shows the lens facing the track, round from well off the axis (a lamp is aimed along the line). So it sits 5 cm
 * higher and 4 cm nearer the face, and `tilt` turns it 0.12 radians (7 degrees) from the flank toward straight ahead: 229 px. Higher still it would leave the lobe under the stop;
 * nearer the face the window may not go (0.4 m); more tilt stands its outboard edge out past the unit's outline head on. ASSUMED: the figures, to about 0.02 m.
 */
export const AT300_LENS: ClusterSpec['array'] = { s: 0.64, y: 1.54, r: 0.085, rings: 2, sides: 28, raise: 0.009, tilt: 0.12 };

/**
 * The LNER's cluster: the AT300's lamps in a shorter housing with a steep edge. CHANGED (round B4; was carried back to 1.35 m at its foot and 2.05 m at its top, to read 0.38 m across
 * head on): a fresh score saw that housing as a black slab about 1.5 m long running back across the cheek nearly to the cab side window, where lner-801-214-2025 and
 * lner-800-doncaster-2026 show a compact lamp recess tight against the yellow's upper corners at the screen's foot. Its back edge now stands 0.75 m behind the tip at its foot and 1.4 m at
 * its top, so the housing spans 0.45 to 1.4 m (round 7's BASE: 0.55 to 1.34 m); the back edge keeps the AT300's lean, so the headlamp's strip keeps its slant and stays under the
 * flank's stop, and the strip and the marker array stay inside the window. ASSUMED: those
 * figures, by eye off the two photographs, to about 0.1 m. The edge falls over 2 cm (8 mm in height under the top, where the shoulder lies
 * over) to 3 mm under the loft (`edge`, every kind's since round B5: see AT300_CLUSTER; CLUSTER_EDGE's 6 cm drawn across one grid row lay within 2 mm of the paint under it, the ragged white fringe the same score saw on the pale
 * rim). ASSUMED: those figures, chosen so no more than 1% of the rim lies within 2 mm of the paint and near parallel to it (it was 15%).
 * CHANGED (round B8; its front edge was 0.45 m back at its foot and 0.85 m at its top, under the AT300's 0.8 flank stop): head on the housing stood 0.80 to 1.05 m out, a sliver on the
 * outline with 0.1 to 0.3 m of white between it and the yellow (the B7b score, front-3m, rear-3m and lights). lner-800-113-newcastle-2025 head on (109 px to the metre, from the frame's
 * foot, 86 px either side of the middle = 0.79 m): the lamp unit's inner edge 85 px out (0.78 m), its outer 133 px (1.22 m), the yellow's edge 83 px under the frame and 73 px at the
 * lamp's foot, a 2 px white line between them: the unit sits on the yellow's upper corner, tight to its edge. The front edge now stands 0.21 m back at the foot and 0.72 m at the top (its top 2.02 m up, was 2.1, so it stays 2 cm clear of the frame),
 * and the LNER's own stop is 0.65 of the section's widest, so the housing climbs the shoulder to the yellow's edge: head on its rim's inner edge meets the yellow's at 1.65 m
 * and lies over its corner by up to 4 cm above, its dark glass 0.38 m across (train-at300-shell.test.ts, round B8). The marker array comes 8 cm forward with the front edge (0.52 m
 * back, 1.62 m up), toward the unit's inner half where the photograph has the honeycomb; further forward it lies on the shoulder's top, lifted more than 2 cm above its height.
 * ASSUMED: the figures, chosen against those readings, to about 0.05 m.
 * CHANGED (round B9; was the AT300's 25 mm rim, the window 1.53 to 2.02 m up, its front edge 0.21 to 0.72 m back, its back edge 0.75 m back at its foot, the array at (0.52, 1.62)):
 * the B8 score (front-3m, about 225 px to the metre) saw a grey frame 7-10 cm wide inboard and 4 cm under the glass, the glass 0.6 m tall, where lner-800-113-newcastle-2025,
 * lner-800-doncaster-2026 and lner-801-214-2025 show the dark glass almost to the yellow with a thin light line. lner-800-113-newcastle-2025 at normal size (about 117 px to the
 * metre over the body): each unit about 45 px across and 55-60 px tall, 1.2 to 1.3 times as tall as wide. So the rim is 11.5 mm (it must still edge the window over 1 cm at its
 * top), 2 mm past the front edge and 3 mm under the foot; it climbs 3 mm past the stop and the window stands 3 mm under it (`edge.overStop`); the window's foot is 1.55 m up (under
 * 0.5 m tall head on through V02) and its back edge 0.62 m back at its foot and its front 0.68 m at its top (the housing 0.41 m across); the array (0.62, 1.65) stays in the shorter
 * glass, where the shoulder still faces it. ASSUMED: every figure, to about 0.01 m. Head on the glass is still about 0.25 m across, not the photograph's 0.38 m: the unit is held
 * between the yellow's edge and the nose's outline, about 0.95 m out at that height where the photograph's outer edge is 1.22 m.
 * CHANGED (round B11; was CLUSTER_LIFT's 14, 26, 30 and 34 mm, the rim 2 mm past the front and 3 mm under the foot, the edge's 2 cm bevel and 8 mm top, overStop 3 mm, the headlamp 0.925 m
 * back): from the cab-side-3m eye the housing's back half lies on the flank's own outline, so its lift was the outline pushed out, the squared-off rear end standing proud with a pale
 * spur (B10 score; lner-801-214-2025 shows the unit flush with the nose): 505 px past the outline, up to 14 a row (train-at300-shell.test.ts, round B11). The LNER's own `lift` is
 * 5, 8, 12 and 16 mm (each millimetre of window there is about half a pixel a row). With the layers that low the rim's exposed edge lay in its own 2 cm fall, under the skin (head on
 * 0-1 px of rim inboard), so the edge falls over 4 mm (3 mm in height under the top), and the rim reaches 6 mm past the front, 7 mm under the foot and 6 mm past the stop: head on it is
 * 3-7 px inboard down to the foot and turns the corner without the B10 nub. The headlamp's strip comes 2 cm forward, so its dark body stays inside the window's back edge without a
 * high lens's parallax. ASSUMED: every figure, by eye against those readings.
 * CHANGED (round B12; was 0.905 m back and 0.16 m the half-length, 0.32 m long): head on (front-3m, the lights views) the strip's lower lenses overlapped the red cheek at the unit's
 * outboard edge (the B11 score, x 505-555), where lner-800-113-newcastle-2025 shows every lens inside the dark glass: the window's back edge is its outboard side head on, and the
 * strip's lower end, in the plane tangent at its middle, stood out past it (59 of 221 lens pixels outside the glass through V02, 5 of 229 from nose-34). The strip comes 7.5 cm
 * forward and is 4 cm shorter (0.28 m), so every lens lies inside the glass from both eyes, a centimetre either way along the nose to spare (train-at300-shell.test.ts, round B12).
 * Not higher, and not further forward at its old length: either way its upper end, in that plane, stands off the shoulder and past the nose's outline from cab-side-3m (6-8 px a
 * row, the B11 test's 5), and further forward its dark body runs into the marker array's disc. ASSUMED: the figures, chosen against those tests.
 * CHANGED (round B14; was the stop 0.65 of the section's widest, the front edge 0.225 m back at the foot's line, 0.68 at the top, bending to 0.175 m at the foot): the yellow is wider
 * (LNER_MASK, round B14), so the unit's inner edge moves out with it and stays on the yellow's edge (lner-800-113-newcastle-2025 head on: the unit's inner edge on the yellow's,
 * 476 px against 476, 0.7 m out at 111 px to the metre): the stop is 0.7 and the front edge 0.275 m back at the foot's line, 0.72 at the top, bending to 0.228 m at the foot, so that
 * head on the rim's inner edge lies within 1.2 cm inboard and 2 cm outboard of the yellow's, and from front-3m its pale line still shows between the glass and the yellow, its
 * foot's corner without a nub (train-at300-shell.test.ts, round B11). The back
 * edge stays (B13 moved it and squared the unit into a block from 3/4): head on the glass is 0.26 m across at 1.8 m up and 0.3 m at 1.65 m (was 0.32 and 0.37), held between the yellow's edge and the nose's
 * outline, about 1.0 m out at that height where the photograph's outer edge is about 1.17 m. ASSUMED: the figures, to about 0.01 m.
 */
export const LNER_CLUSTER: ClusterSpec = {
  ...AT300_CLUSTER,
  window: { ...AT300_CLUSTER.window, y0: 1.55, y1: 2.02, sFront0: 0.275, sBack0: 0.62, sFront1: 0.72, sBack1: 1.4, frontFoot: { s: 0.228, y: 1.65 } },
  flank: 0.7,
  chord: 0.018,
  rim: { ...AT300_CLUSTER.rim!, width: 0.0115, front: 0.006, foot: 0.007 },
  edge: { ...AT300_CLUSTER.edge!, bevel: 0.004, top: 0.003, overStop: 0.006 },
  array: { ...AT300_CLUSTER.array, s: 0.62, y: 1.65 },
  head: { ...AT300_CLUSTER.head, s: 0.83, a: 0.14 },
  lift: { rim: 0.005, window: 0.008, array: 0.012, lens: 0.016 },
};

/**
 * The AT300's nose profile, shared by every operator (LNER 800/801, Hull Trains 802, Lumo 803: one bodyshell). CHANGED (AT300 round): a blunt, round-fronted bullet where it was a
 * small face 0.7 m tall at the end of a 45-degree ramp. The round-6 score held T2 at 6.0 because "the yellow still fills about three quarters of the face": head on, the old nose's
 * lower section closed in to a narrow egg, so the mask had almost nothing round it. The photographs show a tall round front, its coupler cover a disc about 1.6 m across and 1.15 m
 * tall whose seam crosses both the yellow and the red cheeks, the cheeks filling out to nearly the full width low down (lner-800-113-newcastle-2025, head on, scaled by the 1.5 m
 * between the rails, about 128 px to the metre; lner-801-214-2025, front three-quarter), and a top line that rises steeply off the front and then lies back at about 30 degrees to the
 * roof (lner-800-108-offord-cluny-2023, nearly side on, scaled by the crew door's 1.15 to 2.86 m: the front's most forward point about 0.95 m up, the centre line 1.35 m up 0.06 m
 * back, 1.62 m at 0.24 m, 1.78 m at 0.48 m, 1.92 m at 0.79 m, 2.03 m at 1.09 m where the screen's foot meets it, and the glass's top edge about 31 degrees off level).
 * The knots below are those readings before the fillet rounds the front (`fillet`, `filletLoss`); the screen's foot is put at 2.1 m, between the side-on reading (2.0 m) and the
 * head-on one (2.2 m: see the glass). ASSUMED: every figure, to about 0.1 m (no drawing of the nose was found; the photographs are not calibrated).
 * Width (`ws`): the head-on photograph puts the nose's lower half at about 1.6 m across 0.3 m back (built: 1.87 m at 1.15 m up) and over 2 m by 1 m back (2.1 m), while at the
 * lamps' height the surface still faces well forward (the housings and their lenses read head on); the section is widest at half its
 * height (it was 0.55: lower cuts the section's foot flat, a corner at the chin) and boxier (3.0, was 2.6), so the cheeks stay full down to the skirt line rather than closing in under the lamps.
 */
const AT300_NOSE_KNOTS: readonly NoseKnot[] = [
  { s: 0, top: 1.6, ws: 0.62, bottom: 0.5 },
  { s: 0.24, top: 1.7, ws: 0.7, bottom: 0.48 },
  { s: 0.5, top: 1.82, ws: 0.76, bottom: 0.47 },
  { s: 1.0, top: 2.08, ws: 0.84, bottom: 0.46 },
  { s: 1.6, top: 2.44, ws: 0.91, bottom: 0.5 },
  { s: 2.6, top: 3.05, ws: 0.97, bottom: 0.7 },
  { s: 3.3, top: 3.3, ws: 0.995, bottom: 0.86 },
  { s: ASSUMED.noseLength, top: ROOF_EDGE, ws: 1, bottom: FLOOR },
];

const AT300: BodySpec = {
  family: 'at300',
  half: BW / 2,
  floor: FLOOR,
  wallTop: WALL_TOP,
  crown: ROOF_EDGE,
  cantRadius: AT300_CANT_RADIUS,
  coverHeight: FIGURES.roofCoverHeight.value,
  coverBw: 0.85,
  coverTw: 0.62,
  skirtBottom: ASSUMED.skirtBottom,
  cutout: ASSUMED.bogieCutout,
  doorWidth: ASSUMED.doorWidth,
  doorY: [1.15, 2.86],
  doorLeaves: 1,
  // the window row: a long low pane with the red band round it (lner-801-214-2025, measured again against the cantrail's pinstripe at 3.05 m and the equipment cover's top at 1.0 m:
  // 1.93 to 2.55 m; lner-800-doncaster-2026: 1.95 to 2.63 m); it was 1.92 to 2.74 m (a pane 0.82 m tall, where the photographs show one about 0.65 m), and before that the generic 1.72 to 2.72 m
  windowY: [1.98, 2.62],
  // The nose, read off photographs (heights above the rail head, s from the tip; the numbers are estimates, not published): a long, sharp beak: a small face at the tip (0.7 m tall,
  // its foot 0.6 m up) and a ramp rising from it at about 45 degrees to the windscreen's foot (2.3 m up, 0.95 m back), the glass raked on to its top (3.3 m up, 2.5 m back), a low dome
  // behind it, then the roof. lner-801-214-2025 and lner-800-108-offord-cluny-2023 (side on: the beak's profile measured off the photograph, the glass standing clear above it),
  // lner-800-113-newcastle-2025 (head on: the glass about half the cab's width), hull-802-doncaster-2024. CHANGED (round 5): the nose stands 0.14 to 0.22 m higher from 0.4 m back
  // to 2.0 m, 0.08 m at 2.7 m, then levels into the roof edge (it never rises above it: the roof line must not go back), the glass's foot is 0.35 m further forward and its top 0.5 m
  // (it was 1.3 m back at 2.4 m up and 3.0 m back at 3.2 m up), and the glass is 0.7 of the cab's half-width at its foot (0.64 before), so it stands clear above the beak in the 3 m front
  // view (the round-4 score: "the beak hides almost all of the windscreen"); the livery's dome starts later (LNER and Lumo `noseTopFrom`) so the glass has the front of the nose to itself.
  // (Before round 4 it was a blunter nose, the glass's foot 0.7 m back and its top 2.0 m back, which the round-3 score called short and bulbous.)
  // CHANGED (AT300 round): blunt and round-fronted again, but tall and full at the front where round 3's was short: see AT300_NOSE_KNOTS for the readings.
  nose: {
    length: ASSUMED.noseLength,
    knots: AT300_NOSE_KNOTS,
    fillet: 0.45,
    filletLoss: 0.3,
    roundLen: 3.6,
    widest: 0.5,
    boxiness: 3.0,
    // CHANGED (round B14; was none): the cheeks fuller at the lamps. In lner-800-113-newcastle-2025, head on, the lamp unit's outer edge stands about 1.17 m out with only a thin pale
    // line between it and the body's edge; built, the surface 1.8 m up inside the unit's length was only about 1.0 m out, so the unit's glass, its back edge fixed on the flank, read
    // 0.26 m across in front-3m once B14 moved its inner edge out with the yellow (0.32 before; the photograph about 0.40). The section's outer part (from a quarter of the ring's
    // half-width out, all of it past 1.2) stands up to 0.09 of its half-width further out, full 1.2 to 1.7 m back and 1.85 to 2.0 m up, easing to nothing at the tip, 3.4 m back,
    // 0.9 m up and 3.0 m up: the ramps long, so no ring and no row of the lamp housing's grid turns sharply over it. The flank's stop is measured without it (see flankTop).
    // CHANGED (round B15; its foot was 0.9 m up): the fill rises from 0.4 m up. Over 0.9 to 1.85 m the section's few points (1.28, 1.70 and 1.84 m up, 1.8 m back) sampled the
    // rise as a sharp lower flank, and with the points climbing about 6 cm a ring there, the loft's normals tipped back (to 0.046 of the way back, from 0.011 without the cheek):
    // a faint crease across the white in the 3/4 views. Rising from 0.4 m the flank is gentle enough that the shading's dips there are no deeper than without the cheek
    // (train-at300-shell.test.ts, round B15). At the lamps (1.85 to 2.0 m up) it is full, as it was.
    cheek: { by: 0.09, s: [0.0, 1.2, 1.7, 3.4], y: [0.4, 1.85, 2.0, 3.0], u: [0.25, 1.2] },
  },
  glass: {
    // the glass is about half the cab's width and nearly as wide at its top as at its foot (lner-800-113-newcastle-2025: 1.2 m wide, 1.2 m high on the slope).
    // CHANGED (round 6): the foot's middle is 0.7 m back, where the built glass stands 2.24 m up (it was 0.95 m back and 2.48 m up), and its two lower corners stand a further 0.3 m back (`footSweep`),
    // 2.33 m up. The round-5 score: "the yellow still fills about two thirds of the face height and the screen is a band at the top" (lner5-front-3m, against lner-800-113-newcastle-2025 and
    // lner-801-214-2025). Read off lner-800-113-newcastle-2025, head on, with the 1.5 m between the rails in front of the train for the scale (about 130 px to the metre): the glass's foot is
    // about 2.2 m up and its top about 3.15 m (a glass 1.0 m tall: this one's is 1.0 m now, was 0.75 m), the yellow below it 1.5 to 1.7 m, and the foot is a shallow smile (its middle about 0.05 m below its corners),
    // where this model's was an arch 0.2 m high (a foot at one distance from the tip, over a nose that falls away to each side), the yellow's peak reaching up into the glass.
    // lner-800-108-offord-cluny-2023, side on, reads lower (the foot 2.0 m up, the top 2.85 m) and puts the foot's corner about 1.3 m back, but its scale is the door beside it at this model's own
    // 1.15 to 2.86 m, and a real door a tenth taller would put those 0.2 m higher: the head-on photograph, scaled by the rails, is the one followed. ASSUMED: the sizes, to about 0.1 m (neither is calibrated)
    // CHANGED (AT300 round, with the blunt nose: AT300_NOSE_KNOTS): the foot's middle is 1.0 m back, 2.08 m up (was 0.7 m back, 2.24 m up), between lner-800-108-offord-cluny-2023's
    // 2.03 m at 1.09 m and the head-on 2.2 m; the top 2.6 m back, 3.05 m up (side on 2.55 m back, 2.93 m up; head on 3.15 m), so the glass lies back about 31 degrees as that photograph
    // shows it; 0.5 of the ring's half-width at the foot and 0.52 at the top (was 0.7 and 0.52 of a narrower nose's), about 1.2 m across at the foot (head on: 1.2 m of glass in a black frame 1.35 m across) and 1.36 m at the top
    // CHANGED (round B6; was 0.5 and 0.52): the B5 score held T2 because head on (front-3m, rear-3m) the glass spanned 0.47 of the body's width, about 55% of the face with its frame, where
    // lner-800-113-newcastle-2025, hull-802-doncaster-2024 and LUMO-06-803005-FPK show it across most of the cab. Read off lner-800-113-newcastle-2025 against the 2.7 m body (about 520 px
    // across at the glass's middle height in a 1.74x crop of the face; the rails' scale above reads the body 2.3 m wide, so it is not used for widths): the glass 300 px across near its foot and at its
    // middle (0.58 of the body), 290 px near its top (0.56), its black frame 340 px (0.65). So 0.68 of the ring's half-width at the foot and 0.6 at the top: built, 0.58, 0.59 and 0.56 of the body
    // and the frame 0.65. The rake, the foot and top (s0, s1) and the corners are c522cb3d's; the glass's height head on (0.97 m) is near the photograph's 1.04 m, so it is not made taller.
    // The housings stay 57 mm clear of the frame in plan, tucked under its outer corners as the photograph shows them (train-at300-shell.test.ts, round B6). ASSUMED: the readings, to about 20 px.
    // CHANGED (round B7; was 0.68, 0.6 and a 0.12 m lower corner): the B6 score found two trim faults in that glass. (1) Taper: in front-3m the glass read 0.82 as wide at its top as at its
    // foot, where lner-800-113-newcastle-2025 reads about 0.96 (near-parallel sides, a rounded top; that photograph, a long lens from the platform end, is near orthographic). The 3 m camera's
    // own perspective shrinks the top against the foot: the two scored builds read 0.91 (B5, 1.08 built, head on with no perspective, 0.15 m in from the foot and the top) and 0.82 (B6, 0.95
    // built), about 0.85 of the built ratio (an inference from those two). So the foot narrows to 0.6 of the ring's half-width and the top widens to 0.66: built 1.09 (about 0.93 at 3 m),
    // the glass 0.55 of the body 0.15 m over its foot, 0.59 at its middle (B6's photo-matched width) and 0.6 0.15 m under its top, all inside B6's bands. (2) At 3/4 (nose-34-left/right,
    // rear-nose-34-left/right) the glass's lower outer corner reached the far side's outline and the frame and body margin there were gone, where LUMO-06-803005-FPK and lner-801-214-2025
    // keep a thin body margin beyond the frame. The narrower foot pulls the lower corner in: the far side's frame now stands back from the outline over the glass's lower 40% (at least
    // 1 px in a 700 px nose-34 frame, where B6's stood 0.6 px past it: train-at300-shell.test.ts, round B7). (A rounder lower corner, 0.45 m, gave no more margin there and turned the
    // foot's shallow smile into a U.)
    screen: { s0: 1.0, s1: 2.6, fraction: 0.6, fractionTop: 0.66, topRadius: 0.3, bottomRadius: 0.12, footSweep: 0.3 },
    // A wedge, low at the front and tall at the back, against the nose's end: a short dark window whose raked top edge climbs from a point low on the
    // cheek to the cab door's side (photographs lner-800-doncaster-2026, hull-802-paragon-2025, hull-802-doncaster-2024, LUMO-04-Lumo-803003-at-Edinburgh-Waverley:
    // a teardrop pane behind the windscreen's pillar, its rear edge upright beside the crew door). Hull Trains and Lumo have a dark swoosh round it
    // (`surround`, drawn where the kind's front gives a `cabSideSurround` colour). The numbers are read off those photographs, not published.
    side: { sBack: 3.5, sFront0: 2.1, sFront1: 2.9, v0: 0.5, v1: 0.78, surround: { sBack: 3.6, sFront0: 1.4, sFront1: 2.7, v0: 0.42, v1: 0.86 } },
  },
  gangway: { width: ASSUMED.gangwayWidth, height: ASSUMED.gangwayHeight, bottom: ASSUMED.gangwayBottom },
  pantographTop: FIGURES.pantographFoldedHeight.value,
  underframe: 0.95,
  // light grey equipment covers with groups of louvres (lner-801-214-2025, lner-800-doncaster-2026, hull-802-paragon-2025); how pale is read off them, not published
  skirt: { light: 0.9, vents: true, hem: true },
  // the Azuma's front: a slanted lamp cluster in each cheek (see ClusterSpec), a cover over the coupler, parked wipers, a livery-coloured front (LNER's is yellow in the livery)
  front: {
    cluster: AT300_CLUSTER,
    shellTop: 9,
    frame: 0.07,
    // wiper arms parked on the glass, as lner-800-113-newcastle-2025, lner-800-doncaster-2026, hull-802-doncaster-2024 and LUMO-04 show
    wipers: true,
    warning: null,
    coupler: { style: 'plain', covered: true },
  },
  // ASSUMED places and sizes, read off lner-800-pantograph-leeds-2019 (see roofKit in train-parts.ts): nothing over 0.25 m above the roof edge, under the covers' 0.27 m
  roofKit: { style: 'azuma', height: 0.25 },
  underfloor: null,
  plan: (car, _interior, kind) => at300Plan(car, kind),
};

const isLner = (kind?: TrainKind): boolean => kind === 'lner5' || kind === 'lner9';

/**
 * How many of the six bays of a first-class driving car's (DPTF's) saloon, counted from the passenger door beside the cab toward the car's inner end, have no window: plain body panel
 * in the livery's band where a window would stand (round 6, T3: "windowless bays"). Read off the photographs, which show the right side of a car at the head of its train:
 *   lner-801-214-2025 and lner-800-108-offord-cluny-2023 (the 800 108's lead car, side on): the passenger door, three blank bays with the faint outline of a window each, then three windows
 *     by the inner-end door; hull-802-paragon-2025 (802 304's lead car, with the "First Class" sign by its inner-end door): the door, two blank panels, then four windows. The standard-class
 *     driving car (DPTS) shows all six (lner-800-doncaster-2026; hull-802-home-2023, 802 302; LUMO-04-Lumo-803003-at-Edinburgh-Waverley, where both driving cars are standard class; and
 *     gbtrains.uk, "the DPTS has six saloon windows"), so a car with fewer is the first-class one.
 * INFERRED: that the LNER lead cars with the blank bays are the DPTF (no sign is legible in those photographs; the Hull car's sign and the same pattern say so). ASSUMED: that a blank bay is as wide
 * as a window's pitch (the outlines in the photographs are about that wide), and that the left side of each car is the right side turned about (no photograph shows a left side). A through car
 * (MS, MC, TS, MF) has none: the through cars in lner-801-214-2025 and hull-802-paragon-2025 show nine windows between their end doors, and no photograph shows a TS, MC or MF as such (ASSUMED the same).
 * The Lumo 803 has no first class: both its driving cars are DPTS.
 */
export const FIRST_CLASS_BLANK_BAYS: Readonly<Partial<Record<TrainKind, number>>> = { lner5: 3, lner9: 3, hull5: 2 };

/**
 * Doors at 3 m from the inner end and 4.1 m behind the nose's end on a driving car, and a crew door just behind its nose; windows (six on a driving car, nine on a through car) between the passenger
 * doors, except the first-class driving car's blank bays (FIRST_CLASS_BLANK_BAYS, for the `kind` it stands in: with no kind, every bay has its window).
 */
export function at300Plan(car: Car, kind?: TrainKind): CarPlan {
  const L = car.length;
  const nose = car.cab ? ASSUMED.noseLength : 0;
  const lner = isLner(kind);
  // ASSUMED, from joint-to-door proportions in 801214 and 800108. The leading
  // passenger door remains 8 m from the nose. Distinct WC/shop sides are unverified.
  const endDoor = lner ? 1.65 : ASSUMED.doorFromEnd;
  const doors = [car.cab ? nose + ASSUMED.doorFromNose : endDoor, L - endDoor];
  const from = (doors[0] as number) + ASSUMED.doorWidth / 2 + 0.5;
  const to = (doors[1] as number) - ASSUMED.doorWidth / 2 - 0.5;
  const n = lner ? (car.cab ? 6 : 9) : Math.max(1, Math.round((to - from) / 2.0));
  const pitch = (to - from) / n;
  // The panes occupy about three quarters of a bay in 800108; inferred from its
  // unobstructed first-class windows, with the same 1.65/1.72 m widths assumed elsewhere.
  const pier = lner ? (pitch - (car.cab ? 1.72 : 1.65)) / 2 : 0.2;
  const blankBays = car.cab !== null && car.type === 'DPTF' && kind !== undefined ? FIRST_CLASS_BLANK_BAYS[kind] ?? 0 : 0;
  const windows: [number, number][] = [];
  const blanks: [number, number][] = [];
  for (let k = 0; k < n; k++) (k < blankBays ? blanks : windows).push([from + k * pitch + pier, from + (k + 1) * pitch - pier]);
  // a driving car has the narrow crew door just behind its nose, as well as its two passenger doors
  const crewDoors = car.cab ? [{ s: nose + ASSUMED.crewDoorFromNose, width: ASSUMED.crewDoorWidth }] : [];
  return { length: L, nose, doors, windows, blanks, crewDoors };
}

/**
 * A commuter EMU's two doors a side at `doorFromEnd` from each car end (from the nose tip on a cab car); windows between and beyond them.
 */
function emuPlan(f: EmuFamily, noseLength: number): (car: Car) => CarPlan {
  const fig = EMU_FIGURES[f];
  return (car) => {
    const L = car.length;
    const dw = fig.doorWidth.value;
    const d = fig.doorFromEnd.value;
    const doors = [d, L - d];
    const windows: [number, number][] = [];
    // beyond the inner door, between the doors, and (through cars only) beyond the other door; a cab car's nose end is the cab
    const innerZone: [number, number] = [(doors[1] as number) + dw / 2 + 0.35, L - END_GAP - 0.45];
    windows.push(...windowsIn((doors[0] as number) + dw / 2 + 0.35, (doors[1] as number) - dw / 2 - 0.35, 2.0, 0.4, 1));
    windows.push(...windowsIn(innerZone[0], innerZone[1], 2.0, 0.4));
    if (!car.cab) windows.unshift(...windowsIn(END_GAP + 0.45, (doors[0] as number) - dw / 2 - 0.35, 2.0, 0.4));
    return { length: L, nose: car.cab ? noseLength : 0, doors, windows };
  };
}

/**
 * The Class 180's side (round 8), measured off three photographs, in proportions: no drawing of the car is published, so every figure here is ASSUMED, read as below.
 * - GC180-02-180101-Arrives-at-Doncaster (the leading DMSL and the MFL behind it, at an angle): the seven windows of the DMSL and the eight of the MFL each fit a one-dimensional
 *   projective map (window centres evenly spaced; residual under 0.25 px on the DMSL and 0.8 px on the MFL; round 8's working, outside the repository), which puts every other edge in
 *   window pitches. The DMSL, rear end to cab end: its end, 0.59 pitches to the inner door's centre, 1.64 to the first window's centre, six pitches of windows, 1.62 to the cab-end door's
 *   centre. The MFL: 0.53 pitches from its end to a door, 1.65 from the door to its nearest window, seven pitches of windows. Each window fills 0.87 (DMSL) and 0.88 (MFL) of its pitch, the
 *   pier between two windows the rest; each door's leaf 0.58 to 0.64 of a pitch. The stretch between a door and its nearest window is a blank panel the logo stands on, in every car.
 * - class180-gc-york-side-arthur-2026-11-11 (a private photograph, never copied: the cab-end door of a leading DMSL, side on): the leaf is 152 px wide, its window 73 px wide and its
 *   corners rounded (about 14 px of 105 px tall); its rounded window stands 0.26 to 0.72 of the way from the orange band's top to the leaf's top.
 * - The heights are fractions of the band's top to the door's top (GC180-02's windows: 0.28 to 0.77, about level with the door's glass), laid on this model's own band top (1.5 m) and door
 *   top (2.95 m): the photographs' side stands taller over the band than this body's wall does, so the windows keep their place between the band and the door's head, not their metres.
 * The car's own lengths fix the pitches: the doors stand where they stand (the cab-end door 4.8 m from a cab car's end, round 6's place read off 180109, which the York photograph agrees with
 * to 0.15 m measured from the cab door's window; the inner doors `doorFromEnd`, core/train.ts) and the windows share the stretch between: 1.92 m pitches on a driving car, 2.03 m on the
 * others (the photographs' first class is the MFL; that the MSL's and the MSLRB's sides are the MFL's is ASSUMED, no photograph resolves them). The far side is ASSUMED this side's plan:
 * no photograph read shows it.
 */
export const ADELANTE_SIDE = {
  /** the cab-end door's centre on a driving car, metres from the car's end: 180109's 4.45 m behind the face's foot, and the 0.35 m (END_GAP) the face stands behind the end */
  cabDoor: END_GAP + 4.45,
  /** windows a side between the doors: a driving car's seven (GC180-02's DMSL), the others' eight (GC180-02's MFL) */
  windows: { cab: 7, other: 8 },
  /** from a door's centre to its nearest window's centre, in window pitches (GC180-02: 1.62 and 1.64 on the DMSL, 1.65 on the MFL) */
  doorToWindow: 1.63,
  /** the share of a pitch a window fills (GC180-02: 0.87 on the DMSL, 0.88 on the MFL) */
  windowShare: 0.87,
} as const;

/** The Class 180's plan (ADELANTE_SIDE): a door near each end, and between them the windows on one even pitch, a blank panel between each door and its nearest window. */
export const adelantePlan = (noseLength: number) => (car: Car): CarPlan => {
  const L = car.length;
  const d = EMU_FIGURES.adelante.doorFromEnd.value;
  const doors = [car.cab ? ADELANTE_SIDE.cabDoor : d, L - d] as [number, number];
  const n = car.cab ? ADELANTE_SIDE.windows.cab : ADELANTE_SIDE.windows.other;
  const pitch = (doors[1] - doors[0]) / (n - 1 + 2 * ADELANTE_SIDE.doorToWindow);
  const halfWindow = (ADELANTE_SIDE.windowShare * pitch) / 2;
  const windows = Array.from({ length: n }, (_, k): [number, number] => {
    const c = doors[0] + (ADELANTE_SIDE.doorToWindow + k) * pitch;
    return [c - halfWindow, c + halfWindow];
  });
  return { length: L, nose: car.cab ? noseLength : 0, doors, windows };
};

const ELECTROSTAR_BODY = ((): BodySpec => {
  const fig = EMU_FIGURES.electrostar;
  const floor = fig.floorHeight.value - 0.12;
  const cover = 0.14;
  const crown = fig.height.value - cover;
  const length = 1.5;
  return {
    family: 'electrostar',
    half: fig.bodyWidth.value / 2,
    floor,
    wallTop: 3.02,
    crown,
    coverHeight: cover,
    coverBw: 0.95,
    coverTw: 0.75,
    skirtBottom: 0.55,
    cutout: 1.9,
    doorWidth: fig.doorWidth.value,
    doorY: [fig.floorHeight.value + 0.02, 2.95],
    doorLeaves: 2,
    windowY: [1.62, 2.72],
    nose: {
      length,
      knots: [
        // A near-flat, tall face (ASSUMED sizes, read off photographs against the published 3.77 m and 2.80 m, not drawn): up from a bumper whose foot is about 0.55 m up to
        // a brow at 3.5 m, nearly as wide as the body, then a short cap that levels onto the roof (gn387_03_387123_cambridge: the face is a near-vertical wall, its glass
        // raked a few degrees; the roof's front is a short rounded cap, not the long slope of a bullet nose). The ring's own corners are rounded by `fillet`: its face
        // loses `filletLoss` of its size, so the knots are a little taller and wider than the face they make (3.53 m, 2.49 m: ELECTROSTAR_FACE's shapes are clipped to it).
        { s: 0, top: 3.62, ws: 0.95, bottom: 0.5 },
        { s: 0.12, top: 3.63, ws: 0.975, bottom: 0.55 },
        { s: 0.5, top: 3.63, ws: 0.99, bottom: 0.75 },
        { s: 1.0, top: 3.63, ws: 1, bottom: 0.9 },
        { s: length, top: crown, ws: 1, bottom: floor },
      ],
      fillet: 0.2,
      filletLoss: 0.06,
      filletSteps: 9,
      roundLen: 1.0,
      widest: 0.45,
      boxiness: 4,
    },
    // no glass on the roof or the flank: the windscreens are shapes on the face (front.face)
    glass: {},
    gangway: { width: 1.9, height: 2.15, bottom: 1.15 },
    // folded, level with the roof covers, so the highest point stays the published 3.77 m
    pantographTop: 0.14,
    underframe: 1.0,
    // the underfloor is a row of grey equipment boxes with dark gaps between them, hung under the sill (gn387_03_387123_cambridge, gn387_01_387114_ely: boxes of a metre to a
    // metre and a half, mid-grey in the sun against the dark underframe), each with an access hatch set into its face (a lighter panel in a dark seam, gn387_03_387123_cambridge);
    // sizes and the pale of the grey ASSUMED from those photographs
    skirt: { light: 0.55, vents: false, boxes: { length: 1.3, gap: 0.16, rake: 0.03 }, hatches: true },
    // A flat face (ELECTROSTAR_FACE, from gn387_01_387114_ely and gn387_02_387121_ely): two screens either side of a full-height door in a dark frame, amber panels under
    // them with a lamp housing (two round lenses side by side) in each lower outer corner, a pale bumper with the Dellner coupler in a recess. The amber also wraps the roof's
    // front as a brow, back to 0.3 m, over the top nine tenths of the face's width (the cheeks beside the screens are the body's own white); the loft's colours carry that,
    // the face's panels the rest. ASSUMED sizes throughout (no drawing).
    front: {
      frame: 0,
      wipers: false,
      warning: { colour: AMBER, wrap: 0.3, width: 0.9 },
      coupler: { style: 'dellner', covered: true },
      face: ELECTROSTAR_FACE,
    },
    // CHANGED (round 6): hatch rows let into a smooth roof, a deck in the pantograph car's well and a casing at its car-end side, read off the 377's roof from above and the 387's from a footbridge (see ROOF_HATCHES)
    roofHatches: { style: 'electrostar' },
    // ASSUMED (no 387 photograph shows the pantograph car's roof, and the 377's holds other fittings; every AC unit has an insulator and a cable beside its pantograph): one big insulator and two small, 0.13 m over the crown (the casing's 0.14 m: the published 3.77 m stays the highest point)
    roofKit: { style: 'emu', height: 0.13 },
    underfloor: null,
    plan: emuPlan('electrostar', length),
  };
})();

const DESIRO_BODY = ((): BodySpec => {
  const fig = EMU_FIGURES.desiro;
  const floor = fig.floorHeight.value - 0.12;
  const cover = 0.14;
  const crown = fig.height.value - cover;
  const length = 1.7;
  return {
    family: 'desiro',
    half: fig.bodyWidth.value / 2,
    floor,
    wallTop: 3.02,
    crown,
    coverHeight: cover,
    coverBw: 0.95,
    coverTw: 0.75,
    skirtBottom: 0.55,
    cutout: 1.85,
    doorWidth: fig.doorWidth.value,
    doorY: [fig.floorHeight.value + 0.02, 2.95],
    doorLeaves: 2,
    windowY: [1.62, 2.72],
    nose: {
      length,
      knots: [
        // ASSUMED, read off photographs against the published width (2.80 m) and the assumed 3.77 m height, not drawn: a tall, nearly upright wall, nearly as broad as the
        // body, up from the cheeks' foot at about 0.55 m to a brow at 3.3 m, then the roof's front rising over a metre and a half to the crown (GN717-03-717005-Potters-Bar,
        // GN717-01-717013-HDW, tl700_05_0146_farringdon, tl700_01_gatwick_front: black glass in a black mask, upright to a few degrees; the first version laid the glass on a
        // 45 degree bullet nose). The ring's own corners are rounded by `fillet`: its face loses `filletLoss` of its size, so the knots are a little taller and wider than the
        // face they make (DESIRO_FACE's shapes are clipped to that).
        { s: 0, top: 3.4, ws: 0.955, bottom: 0.48 },
        { s: 0.14, top: 3.46, ws: 0.975, bottom: 0.5 },
        { s: 0.55, top: 3.54, ws: 0.995, bottom: 0.62 },
        { s: 1.0, top: 3.6, ws: 1, bottom: 0.8 },
        { s: length, top: crown, ws: 1, bottom: floor },
      ],
      fillet: 0.22,
      filletLoss: 0.07,
      filletSteps: 9,
      roundLen: 1.5,
      widest: 0.45,
      boxiness: 4,
    },
    // no glass on the roof: the windscreens are shapes on the face (front.face); the cab's side window stays on the flank
    glass: {
      side: { sBack: 1.65, sFront0: 1.15, sFront1: 0.9, v0: 0.55, v1: 0.8 },
    },
    // the Desiro City's gangways are open and "full width"
    gangway: { width: 2.45, height: 2.2, bottom: 1.12 },
    // folded, level with the roof covers, so the highest point stays the published 3.77 m
    pantographTop: 0.14,
    underframe: 1.0,
    // the skirt as the livery gives it (no photograph shows these covers closely): a plain panel, leaning in under the body's edge
    skirt: { light: 0, vents: false },
    // A flat face (DESIRO_717_FACE, from GN717-03-717005-Potters-Bar and GN717-01-717013-HDW): a black mask over the upper front with the full-height emergency door (the 717
    // works the Moorgate tunnels) between two screens, a lamp pod under each screen's outer foot, white cheeks, and the coupler standing out of the face, uncovered, in a
    // recess; no yellow warning panel (a 2018 train with compliant lights). ASSUMED sizes throughout.
    front: {
      frame: 0,
      wipers: false,
      warning: null,
      coupler: { style: 'dellner', covered: false },
      face: DESIRO_717_FACE,
    },
    // CHANGED (round 6): a smooth roof with a module at each end of a car, read off the Class 700's roofs from a footbridge and from in front (see ROOF_ENDS); the 717 shares the body
    roofEnds: { style: 'desiro' },
    // ASSUMED, as the Electrostar's
    roofKit: { style: 'emu', height: 0.13 },
    underfloor: null,
    plan: emuPlan('desiro', length),
  };
})();

/**
 * The Class 700 is the same Siemens Desiro City as the 717: the body, nose, windows, doors and bogies are the 717's, from its own
 * figures (the width, height, floor and wheels are alike). Its front differs: one broad screen with no front door, slim pods with a headlight and a second lamp,
 * and a yellow warning panel (a forum post says the 700s "still have a yellow panel"). In photographs (Wikimedia Commons: "20220519 Thameslink 700032", "Siemens
 * Class 700 mock up"; the review set's tl700_05_0146_farringdon) the panel is a trapezoid under the glass, wide at the sill and narrower at its foot, with white cheeks
 * to each side of it where the pods sit; ASSUMED sizes. The cars' lengths are the 700's own (core/train.ts: DESIRO_700).
 */
const DESIRO700_BODY: BodySpec = {
  ...DESIRO_BODY,
  family: 'desiro700',
  // (the 717's glass spec: no windscreen on the roof, the side window on the flank)
  front: {
    // A flat face (DESIRO_700_FACE, from tl700_05_0146_farringdon and tl700_01_gatwick_front_29079928802): one broad screen with no emergency door between two panes, the yellow
    // warning panel under it (a trapezoid between white cheeks, drawn as a shape on the face, not wrapped over the nose), a pod at each lower outer corner of the glass with two
    // round lenses in it, and the coupler out of the face, uncovered. Sizes read off those photographs, not published.
    frame: 0,
    wipers: false,
    warning: null,
    coupler: { style: 'dellner', covered: false },
    face: DESIRO_700_FACE,
  },
  plan: emuPlan('desiro700', DESIRO_BODY.nose.length),
};

/**
 * Grand Central's Class 180 Adelante (an Alstom Coradia 1000 diesel-hydraulic unit). Built on the commuter units' recipe from its own
 * figures: 2.73 m wide, cars of 23.71 m (driving) and 23.03 m, one single-leaf door a side near each end. The cab's shape is read from
 * photographs (the review set's GC180-01-180-101-Kings-Cross, GC180-03-180-in-Northallerton-station and GC180-05-Grand-Central-at-Halifax, and Wikimedia Commons:
 * "180106 London Kings Cross September 29th 2022", "Class 180 approaching Peterborough", "Class 180 Adelante DMU", and "Spare BR Class 180 Cab", a bare glass-fibre cab
 * shell), not from a drawing, so every dimension below is ASSUMED. The cab is a long raked nose: a face about 1.6 m tall and nearly as broad as the body, its top
 * edge the foot of a large windscreen in two panes divided by a bright centre post, the glass raked about 35 degrees and wrapping the corners, then a smooth black dome
 * of a roof, with a louvre, a round vent and a smaller louvre on it behind the glass. The face is a yellow trapezoid under the glass between two big smoked-glass lamp
 * pods, one at each lower corner, each holding a round headlight and a smaller lamp above it (ADELANTE_FACE). Under it a black valance, and out of it the Scharfenberg
 * coupler, uncovered (the head stands in the open at a train's end). There is no lit destination display on the glass in any photograph. The underframe is not
 * hidden: a shallow valance, then the belly hung under the floor between the bogies, in plain sight: a tank, a cooler, the engine, the transmission and the batteries
 * (Wikipedia: one Cummins QSK19 engine and Voith transmission to each car), each a mass with its lower edges rounded and the hatches, louvres, straps and latches
 * GC180-01 shows on the belly's side (train-parts.ts `underfloorPod`).
 */
/**
 * The Class 180's heights on the side (round 9), metres above the rail head, measured on the private York photograph (class180-gc-york-side-arthur-2026-11-11, viewed only, never
 * copied: a leading DMSL side on). Its scale is 132.9 px to the metre, from two figures that agree to 1%: the rail head (about row 553) to the roof's top (row 52) taken as the
 * ASSUMED 3.77 m height (core/train.ts), and the door leaf, 161 px between its outer edges, taken as round 8's 1.2 m. Rows read: the leaf's foot 400 (1.15 m: the model's sill,
 * 1.12 m, agrees), the orange band 331 to 371 (1.37 to 1.67 m), the door glass 166 to 272 (2.14 to 2.91 m), the leaf's top 104 to 108 (3.35 to 3.38 m), the cantrail's orange line
 * 101 to 106 (3.37 to 3.41 m). Round 8's body stood its door heads at 2.95 m and its wall top at 3.02 m, so the wall over the band was 0.3 m short (round 8's score) and the band sat
 * 0.3 m low; the band's depth (0.30 m) is the photograph's, not round 8's 0.46 m. The rail head's row is read to about 5 px (0.04 m); every figure is ASSUMED: no drawing is published.
 */
export const ADELANTE_HEIGHTS = {
  /** the orange band on the side (livery.ts LIVERIES.grandcentral.stripeY reads the same figures) */
  band: [1.37, 1.67] as [number, number],
  /** the door leaf's top */
  doorHead: 3.35,
  /** the door glass's sill and head */
  doorGlass: [2.14, 2.91] as [number, number],
  /** the passenger windows' sill and head: GC180-02's 0.28 and 0.77 of the band's top to the door head */
  windows: [2.14, 2.96] as [number, number],
  /** the wall's top, where the roof's shoulder begins (the photograph's orange cantrail line, 3.37 to 3.41 m) */
  cantrail: 3.42,
  /** the orange cantrail line (train-livery.ts paints it at these heights) */
  line: [3.37, 3.41] as [number, number],
} as const;

const ADELANTE_BODY = ((): BodySpec => {
  const fig = EMU_FIGURES.adelante;
  const floor = fig.floorHeight.value - 0.12;
  const cover = 0.14;
  const crown = fig.height.value - cover;
  const length = 3.9;
  return {
    family: 'adelante',
    half: fig.bodyWidth.value / 2,
    floor,
    // CHANGED (round 9; was 3.02 m, the commuter units' wall): the side runs straight up past the door heads to the cantrail's orange line, 3.37 to 3.41 m up in the York photograph
    // (ADELANTE_HEIGHTS), and only then turns into the roof
    wallTop: ADELANTE_HEIGHTS.cantrail,
    crown,
    coverHeight: cover,
    coverBw: 0.9,
    coverTw: 0.7,
    // Round 13, GC180-02/04: low dark humps without bright grille strips. Preserve the existing unsourced runs and
    // 4 mm relief; its near-charcoal shade is ASSUMED. No per-car equipment arrangement is inferred from these obliques.
    coverStyle: { colour: 0x1b1d21, ridges: { pitch: 0.12, width: 0.04, colour: 0x202226, lift: 0.004, margin: 0.2 } },
    skirtBottom: 0.9,
    cutout: 2.0,
    doorWidth: fig.doorWidth.value,
    // CHANGED (round 9; the head was 2.95 m): the leaf runs from the sill to 3.35 m (ADELANTE_HEIGHTS)
    doorY: [fig.floorHeight.value + 0.02, ADELANTE_HEIGHTS.doorHead],
    doorLeaves: 1,
    // the leaf's window is a rounded pane 0.57 m wide, its corners 0.09 m round (round 8: the York photograph, 73 of the leaf's 152 px, about 14 px round). CHANGED (round 9; it stood
    // 1.88 to 2.54 m): 2.14 to 2.91 m, measured on the York photograph (ADELANTE_HEIGHTS), in a pale grey seal (that photograph: a light grey rubber ring that stands out on the black
    // leaf; the silver and gold leaves' seal ASSUMED the same part)
    // CHANGED (round 10; it was 0.57 m, 73 px of round 8's 152 px leaf): 0.54 m, the pane's 73 px at the York photograph's 132.9 px to the metre less its seal (round 9's score: ~0.53 to 0.54 m)
    doorGlass: { half: 0.27, y: ADELANTE_HEIGHTS.doorGlass, radius: 0.09, seal: 0xb4b8bd },
    // round 10: the frame stops under the cantrail's orange line (3.37 m, ADELANTE_HEIGHTS); 0.04 m over the leaf's head it covered the line's lower half across the door (round 9's score:
    // a stepped kink at the line's front end)
    doorFrameTop: ADELANTE_HEIGHTS.line[0],
    // round 10: the York photograph shows a grey step plate under the leaf, a little wider than the leaf, its top at the leaf's foot (about rows 397 to 412: 1.06 to 1.17 m). How far
    // it stands out is ASSUMED (8 mm past the body's half-width, 12 mm past the leaf, inside the car's published 2.73 m width; side on, the photograph cannot say); its colour ASSUMED a mid grey
    doorStep: { y: [1.0, 1.07], out: 0.008, colour: 0x6e7276 },
    // round 11 (round 10's score: "add the door leaf's seams and recess, with frame relief, as at York"): the York photograph (private, viewed only) shows each leaf framed by a thin dark
    // line down both edges and over the head, the frame standing round it; the leaf set 12 mm behind the frame's face and the seam 12 mm wide are ASSUMED (side on, the photograph shows
    // the line, not its depth)
    // Round 12: York's edge shadow is ~4 px at 133 px/m: 30 mm on each side, rather than 12 mm. The head keeps its thin gap below the cantrail.
    // The 12 mm setback is still ASSUMED; widening the visible side gaps leaves the leaf/glass and outer frame dimensions unchanged.
    doorRecess: { depth: 0.012, seam: 0.012, sideSeam: 0.03, seamColour: 0x08090b },
    // CHANGED (round 9; round 8's were 1.91 to 2.62 m, on round 8's short wall): GC180-02's windows stand 0.28 to 0.77 of the way from the band's top to the doors' heads, about level
    // with the doors' glass, their corners well rounded (about a sixth of their height); laid on the measured band top and door head, 2.14 to 2.96 m, which puts their top level with
    // the door glass's (2.91 m) to within the gasket. ASSUMED, from that photograph
    windowY: ADELANTE_HEIGHTS.windows,
    windowCorner: 0.11,
    nose: {
      length,
      knots: [
        // The roof line is read off the side-on photograph 180109 (its scale from the 3.77 m height, itself ASSUMED in core/train.ts: about 36 px to the metre), as the highest point at each distance behind the
        // face's foot: 2.13 m at 0.69 m back, 2.58 m at 1.11 m, 3.0 m at 1.66 m, 3.3 m at 2.22 m, 3.52 m at 2.77 m, the crown at about 3.9 m: the face's top edge, the glass at about
        // 37 degrees off the horizontal (the 700's is an upright wall) and then the roof's long dome, down to the door. The knots are the fit of the rings (each set back by the rake) to
        // a straight glass line from the face's top to the photograph's 3.0 m at 1.66 m back and to the photograph's arc after it (`.scratch/r6/tools/fitnose.mts` at the rake's 0.36:
        // within 0.02 m from 0.8 m back). Nearer the face one straight lean leaves the face's top 0.18 m forward of the photograph's, so the glass's foot stands 0.1 m over the
        // photograph's line, and the first two knots are level (a dip there, to follow the line, folds the frame laid on it). ASSUMED: the width, the section's shape and the underside.
        { s: 0, top: 2.32, ws: 0.99, bottom: 0.55 },
        { s: 0.12, top: 2.32, ws: 0.98, bottom: 0.62 },
        { s: 0.5, top: 2.36, ws: 0.985, bottom: 0.7 },
        { s: 0.9, top: 2.54, ws: 0.99, bottom: 0.8 },
        { s: 1.3, top: 2.75, ws: 0.995, bottom: 0.9 },
        { s: 1.8, top: 3.09, ws: 0.997, bottom: 0.98 },
        { s: 2.4, top: 3.38, ws: 1, bottom: floor - 0.02 },
        { s: 3.0, top: 3.55, ws: 1, bottom: floor - 0.02 },
        { s: length, top: crown, ws: 1, bottom: floor },
      ],
      fillet: 0.3,
      filletLoss: 0.15,
      filletSteps: 9,
      roundLen: 3.5,
      widest: 0.47,
      boxiness: 4.5,
      // ASSUMED, read off GC180-01 (the panel's right-hand edge leans back about a third of a metre in each metre of height, seen at 50 degrees to the axis), GC180-02 and the
      // side-on 180109 (the face's front edge leans back 0.19 m at 1.11 m up and 0.42 m at 1.75 m: 0.36 to a hand's breadth; over the top 0.4 m it curves back faster, which one straight
      // lean cannot follow): the face leans back about 20 degrees at the tip and the lean is gone 1.6 m back, over the glass's top (the lean needs that run: over less, the sheared roof
      // line would turn back on itself behind the face). `from` is the lowest point of any ring (0.641 m, 0.04 m back), so nothing stands forward of the chin.
      rake: { lean: 0.36, from: 0.64, reach: 1.6 },
    },
    glass: {
      // two panes, a 10 cm post between them; the glass wraps close to the corners (ASSUMED sizes, from the photographs)
      // the screen runs from the face's top edge to about 3.0 m up, 1.65 m back (GC180-01: its slope is about 0.85 of the yellow panel's height; 180109: the roof is at 3.0 m 1.66 m back)
      screen: { s0: 0.14, s1: 1.65, fraction: 0.88, topRadius: 0.3, bottomRadius: 0.12, pillar: 0.1, pillarColour: 0xa4aab2 },
      // the cab's side window is a small upright one in the cab door, 0.33 m wide and 0.53 m tall (2.30 to 2.83 m up, 2.85 to 3.19 m behind the face's foot in 180109; the narrow
      // window of the cab door in 180104), not a long wedge: no photograph shows the nose's side holding anything bigger
      side: { sBack: 3.19, sFront0: 2.86, sFront1: 2.86, v0: 0.52, v1: 0.72 },
    },
    // Envelope remains ASSUMED. Round 13 closes the visible floor-level crack: the plate rises from the existing
    // ASSUMED 1.10 m floor to the 1.15 m bellows hem; thickness, charcoal finish and plain drawbar section are ASSUMED.
    // No close photo establishes head/pipe details, so the ordinary join has a connecting bar without those invented fittings.
    gangway: { width: 1.9, height: 2.1, bottom: 1.15, footplate: { bottom: fig.floorHeight.value, colour: 0x24262a }, coupler: 'bar' },
    // no pantograph: this value is never used
    pantographTop: 0.14,
    underframe: 0.95,
    // a shallow valance (black in Grand Central's livery; 0.12 m below the sill, where GC180-01 shows the belly hung straight under it), plain: the belly's masses hang in plain sight under it
    skirt: { light: 0, vents: false },
    // ASSUMED: the face is the yellow panel between two big smoked-glass pods (ADELANTE_FACE), a crisp trapezoid under the windscreen, no display on the glass, and the
    // Scharfenberg coupler out in the open
    front: {
      frame: 0.05,
      wipers: true,
      wiperRise: 0.5,
      warning: null,
      coupler: { style: 'scharfenberg', covered: false },
      face: ADELANTE_FACE,
    },
    // ASSUMED sizes and sides, read off GC180-05 and GC180-01: a louvre on the cab's right, a round vent a little right of the middle and a smaller louvre on the cab's left, on the roof
    // behind the windscreen's top edge. Their distance back is read off the side-on 180109, where the roof's dark louvre slots stand 2.3 to 3.3 m behind the face's foot (the nose
    // ends 3.9 m back): 2.6 m, near the middle of that run
    noseRoof: [
      { name: 'louvre', shape: 'louvre', x: 0.85, s: 2.62, width: 0.5, length: 0.34, rim: 0x3a3e45, colour: 0x0c0d0f },
      { name: 'vent', shape: 'round', x: 0.3, s: 2.58, width: 0.24, length: 0.24, rim: 0x5a6068, colour: 0x0c0d0f },
      { name: 'louvre', shape: 'louvre', x: -0.75, s: 2.66, width: 0.3, length: 0.2, rim: 0x3a3e45, colour: 0x0c0d0f },
    ],
    // ASSUMED: sizes and order of the masses (a Cummins QSK19 is about 2 m long; the rest are guesses), laid between the bogies so that they fill the stretch almost wall to wall,
    // as the belly of GC180-01 runs from one bogie to the next; the order puts the cooler beside the engine and the transmission behind it, so the middle of a car (where the
    // underframe view looks) shows a louvred grille next to the hatches. Their colour is the belly's dusty brown-grey, a shade apart so the masses read as separate.
    underfloor: {
      clearance: 0.35,
      items: [
        { name: 'fuel-tank', form: 'tank', length: 2.6, half: 0.95, bottom: 0.36, colour: 0x5a564e },
        { name: 'cooler', form: 'cooler', length: 2.0, half: 0.85, bottom: 0.46, colour: 0x625e55 },
        { name: 'engine', form: 'engine', length: 2.8, half: 0.9, bottom: 0.38, colour: 0x55524b },
        { name: 'transmission', form: 'transmission', length: 1.2, half: 0.8, bottom: 0.42, colour: 0x4d4a44 },
        { name: 'battery-box', form: 'battery', length: 1.2, half: 0.72, bottom: 0.5, colour: 0x4a4843 },
      ],
    },
    // a diesel unit: no pantograph, no roof kit
    roofKit: null,
    // round 8: the Class 180's own side, measured off GC180-02 and the York photograph (ADELANTE_SIDE), not the commuter units' recipe
    plan: adelantePlan(length),
  };
})();

const BODIES: Readonly<Record<Family, BodySpec>> = { at300: AT300, electrostar: ELECTROSTAR_BODY, desiro: DESIRO_BODY, desiro700: DESIRO700_BODY, adelante: ADELANTE_BODY };

/**
 * What differs between kinds that share a body. The AT300 front is the Azuma's by default (a livery-coloured nose); LNER's
 * has the yellow mask under the windscreen, with the red cheeks either side of it (photographs lner-801-214-2025,
 * lner-800-113-newcastle-2025: the mask is about four fifths of the face's width and runs back to the windscreen's lower edge).
 */
/**
 * LNER: the yellow mask runs down the whole face over the cover to the chin, between red cheeks, with the lamp cluster's dark window beside each of its upper corners. A trapezoid
 * that widens upward: lner-800-113-newcastle-2025, head on (about 128 px to the metre): about 0.96 m across at the chin (0.6 m up) and 1.35 m under the glass (2.15 m up), its sides
 * nearly straight; lner-801-214-2025 the same. CHANGED (AT300 round, with the blunter nose; was 0.4, 0.46 and 0.72): the edge is 0.44 m out at the face's foot (0.67 m up), 0.56 m
 * at its top (1.44 m up: on the photograph's straight edge, 0.54 to 0.57 m there) and 0.7 m at the glass. ASSUMED, to about 0.05 m.
 * CHANGED (round B7; was 0.7 m at the glass, widening straight): in lner-800-113-newcastle-2025 and lner-801-214-2025 the yellow's top edge is flush with the windscreen frame's foot,
 * across the frame's width. B6's wider glass left the frame's lower corners standing about 0.15 m past the yellow each side, over the white (black "ears" in front-3m, rear-3m and
 * nose-34-right, the B6 score). The frame is 0.79 m out where the yellow's top meets it (B7's glass, GlassSpec.screen), so the band widens to 0.79 m there, its corner within a centimetre
 * of the frame's edge (train-at300-shell.test.ts, round B7).
 * CHANGED (round B7b; B7 flared it, the cube of the distance along it): the flare kept the band near its width at the face most of the way back, and in front-3m, whose perspective
 * shrinks what lies further back, the yellow read as a bottle: frame-foot wide at the top, a waist about 10% narrower under it, wider again on the face (the B7 score). In
 * lner-800-113-newcastle-2025 the yellow is about the same width from the screen's foot down past the lamps, then narrows smoothly into the beak. The band now widens straight all
 * the way to its last row's outer corners (`toCorner`: 0.3 m further back than the foot's middle, the foot's sweep), not to the middle's end: in front-3m its edge then runs on
 * from the face's at a near-even width up to the frame (train-at300-shell.test.ts, round B7b), and it is 0.12 m2 less yellow head on than the Hull Trains beak (that test, above).
 * CHANGED (round B8; was straight): lner-800-113-newcastle-2025 head on keeps the yellow fuller under the frame than a straight band: 83 px either side under the frame, 78 at the lamps'
 * middle and 73 at their foot (0.94 and 0.88 of its top; built straight, 0.84 and 0.73). The band now widens as the 0.88th power of the distance along it (`fill`), as full as front-3m
 * allows: any fuller and its edge steps in under the frame (the B7b waist, train-at300-shell.test.ts).
 * CHANGED (round B14; was 0.44 and 0.56 m on the face, straight, and the band's `fill` 0.88): the B13 score (like angles: T01 against lner-801-214-2025, front-3m against
 * lner-800-113-newcastle-2025) saw the yellow narrowing to a wedge and too narrow at the lamps, the red cheeks too wide. Read again, both long-lens photographs, each row's width as
 * a fraction of the yellow's width under the frame and each height as a fraction of the way down from the frame to the chin: lner-800-113-newcastle-2025 (the yellow 170 px across
 * under the frame and 196 px tall; the frame 176 px across, 1.58 m, so 111 px to the metre) 0.95 at 0.15, 0.88 at 0.38, 0.83 at 0.48, 0.78 at 0.58, 0.69 at 0.74, 0.61 at 0.89,
 * then rounding off; lner-801-214-2025 (193 px under the frame, 230 px tall) 0.94 at 0.21, 0.88 at 0.38, 0.79 at 0.56, 0.73 at 0.73, 0.66 at 0.87, then rounding off. Built straight,
 * head on: 0.86 at 0.21, 0.74 at 0.38, 0.68 at 0.56, 0.64 at 0.72. So the edge on the face falls as the 2.5th power from 0.6 m (`round`: about the face's outline over its upper
 * half) to 0.42 m at the foot, and the band widens as the 0.55th power along it: head on 0.73 m out at 1.8 m up (newcastle, at 111 px to the metre: 81 px, 0.73 m), 0.67 at 1.6 m
 * and 0.58 at 1.1 m (train-at300-shell.test.ts, round B14). ASSUMED: the figures, to about 0.03 m. Any fuller near the face (a smaller `fill`) and the band's rows near the face's
 * edge dip under the loft's fillet, a notch in the edge at 1.3 m. From front-3m, 3 m off, the band further back reads narrower than its front, a waist under the frame (the B7b test).
 */
export const LNER_MASK: MaskSpec = { colour: LNER_YELLOW, hwFoot: 0.42, hwTop: 0.6, hwSill: 0.79, toCorner: true, fill: 0.55, round: 2.5 };
/**
 * Hull Trains: the grey beak, over blue cheeks (hull-802-doncaster-2024: a grey bullet that fills the face between the two lamp clusters under the glass and closes to the cover's
 * foot; the cheeks are the body's blue): wider than the LNER's yellow, reaching the clusters' inner edges at the glass. CHANGED (AT300 round; was 0.4, 0.46 and 0.72, the LNER's):
 * 0.5 m out at the face's foot, 0.62 m at its top and 0.8 m at the glass. ASSUMED, read by eye off that three-quarter view.
 */
export const HULL_MASK = { colour: HULL_BEAK, hwFoot: 0.5, hwTop: 0.62, hwSill: 0.8 } as const;

const FRONT_OVERRIDES: Readonly<Partial<Record<TrainKind, Partial<FrontSpec>>>> = {
  lner5: { mask: LNER_MASK, cluster: LNER_CLUSTER },
  lner9: { mask: LNER_MASK, cluster: LNER_CLUSTER },
  // CHANGED (round B14; was the AT300's columns crowding to the front edge, the widest 0.12 m): the nose's fuller cheek (AT300 `cheek`) curves the flank under the housing's back half more,
  // and a 15 cm chord of its grid 2.14 m up dipped 1.5 mm into the nose (1.4 mm before): its columns are spaced evenly, each `chord` across at most (as the LNER's are).
  hull5: { mask: HULL_MASK, cabSideSurround: CAB_SWOOSH, cluster: { ...AT300_CLUSTER, window: { ...AT300_CLUSTER.window, colour: HULL_POD, teardrop: AT300_TEARDROP }, head: AT300_DROP_HEAD, array: AT300_LENS, rim: { colour: 0x4a5160, width: 0.025 }, chord: 0.042, join: 0.019 } },
  // Lumo: the same dark swoosh round the cab side window (LUMO-04-Lumo-803003-at-Edinburgh-Waverley, LUMO-02-803-001-Lumo-Trains-at-Offord-Cluny), and a
  // black window in the cluster (LUMO-04: smoked glass in a body-coloured rim)
  // (with no rim its window is the layer that meets the nose, 26 mm up where a rim stands 14 mm: it comes down over 4.5 cm (2 cm in height under its top) to 1 mm under the loft, so the outline stays clean and the
  // housing still reads 0.28 m across head on, not widened by a 26 mm wall at its outboard edge; LUMO-04 and LUMO-05: an almond flush with the body. ASSUMED, by eye.)
  // CHANGED (round B14; was the AT300's columns): the fuller cheek, as for the Hull Trains housing above: a 6 cm chord of its grid's top edge 2.12 m up dipped 3.2 mm into the
  // nose (1.1 mm before), so its columns are even, each `chord` across at most
  lumo5: { cabSideSurround: CAB_SWOOSH, cluster: { ...AT300_CLUSTER, window: { ...AT300_CLUSTER.window, teardrop: LUMO_TEARDROP }, head: AT300_DROP_HEAD, array: AT300_LENS, rim: undefined, edge: { bevel: 0.045, top: 0.02, foot: -0.001 }, chord: 0.03 } },
};

/**
 * How far a cab front's face stands behind the end of the train. A front with its coupler under a cover leaves the face almost at the
 * end (NOSE_RECESS); a front whose coupler stands out of it holds the face a whole END_GAP back, so the coupler's head reaches the end
 * of the car and the car still spans exactly its own [start, end].
 */
export const faceSetback = (family: Family): number => {
  const front = BODIES[family].front;
  return front.coupler.covered ? (front.face?.setback ?? NOSE_RECESS) : END_GAP;
};

/** One mass of a diesel car's underfloor equipment, in the train's own frame (x across, y above the rail head, z along the train). */
export interface UnderfloorBlock {
  name: string;
  form: PodForm;
  x0: number;
  x1: number;
  y0: number;
  y1: number;
  z0: number;
  z1: number;
  colour: number;
}

/** The least gap kept between two pieces of underfloor equipment, and between one and a bogie's wheels, metres. */
const UNDERFLOOR_GAP = 0.12;

/**
 * A diesel car's underfloor equipment: the spec's items, in order from the car's start, spaced evenly along the clear stretch between the
 * two bogies (beyond each bogie's wheels and the spec's clearance). Where the stretch is too short for the items' lengths they shrink together, so
 * nothing ever reaches a wheel. Each hangs from the floor down to its own bottom, and stands inside the body's width. An electric unit has none.
 */
export function underfloorBlocks(car: Car, spec: Pick<BodySpec, 'family' | 'underfloor' | 'floor'>): UnderfloorBlock[] {
  const u = spec.underfloor;
  if (!u) return [];
  const fig = EMU_FIGURES[spec.family as EmuFamily];
  const reach = Math.max(fig.wheelbaseMotor.value, fig.wheelbaseTrailer.value) / 2 + fig.wheelDiameter.value / 2 + u.clearance;
  const from = car.bogies[0] + reach;
  const to = car.bogies[1] - reach;
  const total = u.items.reduce((a, item) => a + item.length, 0);
  const gaps = u.items.length + 1;
  const k = Math.min(1, Math.max(0, to - from - UNDERFLOOR_GAP * gaps) / total);
  const gap = (to - from - total * k) / gaps;
  let z = from + gap;
  return u.items.map((item): UnderfloorBlock => {
    const length = item.length * k;
    const block = { name: item.name, form: item.form, x0: -item.half, x1: item.half, y0: item.bottom, y1: spec.floor + 0.02, z0: z, z1: z + length, colour: item.colour };
    z += length + gap;
    return block;
  });
}

/** The plan (doors and windows) of a car of any family, in the train of this `kind` (an Azuma's first-class driving car has windowless bays: see FIRST_CLASS_BLANK_BAYS). The Azuma's is the one the tests pin. */
export function carPlan(car: Car, family: Family = 'at300', kind?: TrainKind): CarPlan {
  return BODIES[family].plan(car, false, kind);
}

// --- the car section -----------------------------------------------------------------------------

/**
 * Right half of the section, from the bottom corner up to the roof centre: slight corners, a vertical wall, a quarter-ellipse shoulder `cantRadius` across (default
 * CANT_RADIUS), a nearly flat crown.
 */
export function carSection(b: Pick<BodySpec, 'floor' | 'wallTop' | 'crown'> & { half: number; cantRadius?: number }): Section {
  const W = b.half - DOOR_RELIEF;
  const half: [number, number][] = [[W - 0.15, b.floor], [W - 0.03, b.floor + 0.07]];
  const w0 = b.floor + 0.25;
  for (let i = 0; i < 4; i++) half.push([W, lerp(w0, b.wallTop, i / 3)]);
  const rx = b.cantRadius ?? CANT_RADIUS;
  const ry = b.crown - b.wallTop - 0.012;
  const n = 5;
  for (let j = 1; j <= n; j++) {
    const phi = (j / n) * (Math.PI / 2);
    half.push([W - rx + rx * Math.cos(phi), b.wallTop + ry * Math.sin(phi)]);
  }
  half.push([(W - rx) * 0.5, b.crown - 0.004], [0, b.crown]);
  return { half, width: W, floor: b.floor, crown: b.crown };
}

// --- one car -----------------------------------------------------------------------------------

interface CarContext {
  spec: BodySpec;
  /** the cab front's finish for this kind: the family's own, with the kind's overrides (FRONT_OVERRIDES) laid over it */
  front: FrontSpec;
  def: TrainLivery;
  kind: TrainKind;
  layout: TrainLayout;
}

/** Is the cab end of this car at an inner coupling (two coupled units meet there), rather than the train's end? */
function cabIsInterior(car: Car, layout: TrainLayout): boolean {
  if (car.cab === 'front') return car.start > 1e-9;
  if (car.cab === 'rear') return car.end < layout.length - 1e-9;
  return false;
}

function buildCar(car: Car, ctx: CarContext): THREE.Group {
  const { spec, def, layout } = ctx;
  const group = new THREE.Group();
  group.name = `car-${car.index}`;
  const L = car.length;
  const sec = carSection(spec);
  const W = sec.width;
  const half = spec.half;
  const norm = normalised(sec);
  const egg = eggSection(norm, spec.nose.widest, spec.nose.boxiness);
  const M = sec.half.length * 2 - 1;
  const plan = spec.plan(car, false, ctx.kind);
  // distance along the car (s) to z: from the cab end for a driving car, from the start otherwise
  const dir = car.cab === 'rear' ? -1 : 1;
  const base = car.cab === 'rear' ? car.end : car.start;
  const Z = (s: number): number => base + dir * s;
  const interiorCab = cabIsInterior(car, layout);
  // where the body begins and ends along the car: a train-end nose starts NOSE_RECESS behind the car end (so the lamps and
  // the seam, laid a few millimetres proud of the face, stay inside the car) or, where its coupler stands out of the face,
  // END_GAP behind it (so the coupler's head can reach the end); anything else stands END_GAP in
  const front = ctx.front;
  const tip = car.cab ? (interiorCab ? END_GAP : faceSetback(spec.family)) : END_GAP;
  const bodyEnd = L - END_GAP;
  const noseLen = car.cab ? spec.nose.length : 0;
  // what the livery needs to know about this car: its decals, and (for Grand Central) the colour of its doors
  const carInfo = { index: car.index, count: layout.cars.length, type: car.type as string, cab: car.cab !== null, length: L, nose: noseLen, doors: plan.doors };

  const shell = new Soup();
  const detail = new Soup();
  const decals = new Soup();
  const glass = new Soup();
  const lampLenses: LampLens[] = [];
  const vUv = (y: number): number => (y - TEX_Y0) / (TEX_Y1 - TEX_Y0);
  const world = (p: V3): V3 => [p[0], p[1], Z(p[2])];
  const wn = (n: V3): V3 => [n[0], n[1], n[2] * dir];

  // rings of the lofted body, in the car's own frame (x, y, s). A through car is two rings; a cab car is the nose rings and the far end.
  const rings: { s: number; pts: [number, number][]; round: number }[] = [];
  if (car.cab) {
    for (const sn of ringStations(spec.nose)) {
      const r = ringAt(spec.nose, sn);
      rings.push({ s: tip + sn, pts: loopFromHalf(halfAt(sec, norm, egg, r)), round: r.round });
    }
  } else {
    rings.push({ s: tip, pts: loopFromHalf(sec.half as [number, number][]), round: 0 });
  }
  rings.push({ s: bodyEnd, pts: loopFromHalf(sec.half as [number, number][]), round: 0 });
  // (a raked nose's rings lean: each point is set back by how high it stands, see NoseRake. A car with no nose has no rake, and its far ring is past the rake's reach)
  const setBack = (sn: number, y: number): number => (car.cab ? rakeSet(spec.nose, sn, y) : 0);
  // (a cab end coupled to another unit, with its open recess, sockets and jumper cable on an upright face, is not drawn for a raked one: refuse it, not draw it off the face)
  if (interiorCab && spec.nose.rake) throw new Error(`${spec.family}: a coupled cab end on a raked nose`);
  const P: V3[][] = rings.map((r) => r.pts.map(([x, y]): V3 => [x, y, r.s + setBack(r.s - tip, y)]));
  const centre = (i: number): V3 => {
    const ys = (rings[i] as { pts: [number, number][] }).pts.map((p) => p[1]);
    const mid = (Math.max(...ys) + Math.min(...ys)) / 2;
    const s = (rings[i] as { s: number }).s;
    return [0, mid, s + setBack(s - tip, mid)];
  };
  const N = gridNormals(P, true, centre);
  const R = rings.length - 1;
  const colourOf = (c: number): THREE.Color => col(c);
  const glassHalf = (s: number): [number, number][] => halfAt(sec, norm, egg, ringAt(spec.nose, s));
  // (a cab with a flat face has no windscreen on its roof: `screen` is absent, and nothing below that needs it is drawn)
  const screen = spec.glass.screen;
  // the windscreen outline, a rounded rectangle laid on the nose: half-width at nose distance s, for the glass (margin 0) or a frame
  // `margin` wider all round (its corners concentric with the glass's)
  const screenHalfWidth = (s: number, margin: number): number => {
    if (!screen) return 0;
    const s0 = screen.s0 - margin;
    const s1 = screen.s1 + margin;
    const ringHalf = ringAt(spec.nose, s).ws * W;
    const hw0 = lerp(screen.fraction, screen.fractionTop ?? screen.fraction, clamp01((s - screen.s0) / (screen.s1 - screen.s0))) * ringHalf + margin;
    const inset = (d: number, r: number): number => (d >= r ? 0 : r - Math.sqrt(Math.max(0, r * r - (r - d) * (r - d))));
    // a frame never reaches past FRAME_REACH of the ring's half-width (so no glass is wider than that: its `fraction` stays under it): out there the
    // nose falls away so steeply that the frame, a few centimetres wider than the glass, would hang a long way down the cheek as a black wedge
    const reach = FRAME_REACH * ringHalf;
    return Math.max(0.01, Math.min(reach, hw0 - Math.max(inset(s1 - s, screen.topRadius + margin), inset(s - s0, screen.bottomRadius + margin))));
  };
  // a swept foot (GlassSpec.screen.footSweep): how far back the foot stands at `f`, the fraction (0 at the middle, 1 at a lower corner) of the way out along it
  const footSweepAt = (f: number): number => (screen?.footSweep ?? 0) * f * f;
  // and the other way: the fraction of the way out along the foot (of the glass, or of a frame `margin` wider) at which it passes across x. A point of the foot at fraction f is at
  // f times the half-width there, and both grow with f, so the search is a bisection; an x beyond the corner gives 1
  const footFraction = (x: number, margin: number): number => {
    let lo = 0;
    let hi = 1;
    for (let i = 0; i < 24; i++) {
      const f = (lo + hi) / 2;
      if (f * screenHalfWidth((screen?.s0 ?? 0) - margin + footSweepAt(f), margin) < Math.abs(x)) lo = f;
      else hi = f;
    }
    return hi;
  };
  // The loft's columns: the loop goes up the right side (columns 0..K-1, the last the crown), then down the left. A quad's colour and
  // material follow its columns, not its normal, so every colour boundary runs along a column or a ring: a clean curve, not a stair.
  const K = sec.half.length;
  const kOf = (m: number): number => (m < K ? m : M - 1 - m);
  // the cab's front panel is the face above column J0 (below it is the coupler cover): the split runs along that one column
  let J0 = 1;
  let yCut = 0;
  // the warning panel's side edge, likewise a column: J0 (the whole face) unless the spec narrows the panel to a fraction of the face's width
  const warning = front.warning;
  let kW = 1;
  const stations = car.cab ? ringStations(spec.nose) : [];
  if (car.cab) {
    const r0 = ringAt(spec.nose, 0);
    const h0 = halfAt(sec, norm, egg, r0);
    const target = r0.bottom + 0.4 * (r0.top - r0.bottom);
    let best = Infinity;
    for (let k = 1; k < K - 1; k++) {
      const d = Math.abs((h0[k] as [number, number])[1] - target);
      if (d < best) {
        best = d;
        J0 = k;
      }
    }
    yCut = (h0[J0] as [number, number])[1];
    kW = J0;
    if (warning) {
      const widest = Math.max(...h0.slice(J0).map((p) => p[0]));
      while (kW < K - 1 && (h0[kW] as [number, number])[0] > warning.width * widest + 1e-9) kW++;
    }
  }
  const snap = (s: number): number => stations.find((x) => x >= s - 1e-9) ?? spec.nose.length;
  const frontEnd = snap(FRONT_ZONE);
  const warnEnd = snap(warning ? warning.wrap : 0);
  // the crescent's colour runs up to the dark dome where the livery has one (so the nose's shoulders keep it between the front and the dome)
  const crescentEnd = snap(Math.max(CRESCENT_ZONE, def.noseTop !== null ? def.noseTopFrom : 0));
  for (let i = 0; i < R; i++) {
    const nearS = (rings[i] as { s: number }).s - tip;
    const farS = (rings[i + 1] as { s: number }).s - tip;
    const onNose = car.cab !== null && nearS < noseLen - 1e-9;
    // the front panel and the cover below it are vertex colours; everything else on the side carries the texture
    const inFront = onNose && farS <= frontEnd + 1e-9;
    const inWarning = onNose && farS <= warnEnd + 1e-9;
    const frontBand = inFront && def.noseCone === null;
    for (let j = 0; j < M; j++) {
      const j1 = (j + 1) % M;
      const kmin = Math.min(kOf(j), kOf(j1));
      const kmax = Math.max(kOf(j), kOf(j1));
      const idx: [number, number][] = [[i, j], [i, j1], [i + 1, j1], [i + 1, j]];
      const ps = idx.map(([a, b]) => (P[a] as V3[])[b] as V3) as [V3, V3, V3, V3];
      const ns = idx.map(([a, b]) => (N[a] as V3[])[b] as V3) as [V3, V3, V3, V3];
      const k1 = onNose ? (front.shellTop ?? SHELL_K1) : SHELL_K1;
      if (!frontBand && kmin >= SHELL_K0 && kmax <= k1) {
        // the side: the livery texture, projected along x. A through car reads the texture's last column.
        const uv = ps.map((p): [number, number] => [car.cab ? texU(p[2]) : 1, vUv(p[1])]) as [[number, number], [number, number], [number, number], [number, number]];
        shell.quad(ps.map(world) as [V3, V3, V3, V3], ns.map(wn) as [V3, V3, V3, V3], null, uv);
        continue;
      }
      let colour = def.roof;
      if (kmax <= 1) colour = def.skirt;
      // a warning panel wraps the nose above the cover (to ring `warnEnd`, and as far across as column kW), over whatever colour the livery gives the nose
      else if (warning && inWarning && kmin >= kW) colour = warning.colour;
      // (a flat face's black mask runs on over the roof's front: the livery's dome colour from the face back, as it is farther on, not the white of the cheeks)
      else if (frontBand && front.face && def.noseTop !== null && kmin >= J0 && kmax > k1 && nearS >= def.noseTopFrom - 1e-9) colour = def.noseTop;
      else if (frontBand) colour = kmin >= J0 ? def.noseFront : (front.coupler.covered ? (front.mask ? def.noseFront : (def.swoosh ?? def.noseFront)) : front.face ? def.noseFront : def.skirt);
      // the nose's roof: a livery's own top colour from `noseTopFrom` back (the LNER's black dome over the windscreen), else the crescent, else the roof
      else if (onNose) colour = def.noseCone ?? (def.noseTop !== null && kmax > k1 && nearS >= def.noseTopFrom - 1e-9 ? def.noseTop : kmax > k1 && farS <= crescentEnd + 1e-9 ? def.noseBand : def.roof);
      detail.quad(ps.map(world) as [V3, V3, V3, V3], ns.map(wn) as [V3, V3, V3, V3], colourOf(colour));
    }
  }

  // the end walls: a flat dark cap where the body stops short of the car's end (the gangway hangs from it)
  const wallColour = col(0x2d3035);
  const capLoop = (ringIndex: number, outward: 1 | -1): void => {
    const pts = (rings[ringIndex] as { pts: [number, number][] }).pts;
    const s = (rings[ringIndex] as { s: number }).s;
    const poly = pts.map(([x, y]): V3 => world([x, y, s]));
    detail.fan(poly, [0, 0, outward * dir], wallColour);
  };
  if (car.cab) {
    // the nose's front face
    const r0 = ringAt(spec.nose, 0);
    const tipHalf = halfAt(sec, norm, egg, r0);
    const face = loopFromHalf(tipHalf).map(([x, y]): V3 => world([x, y, tip + setBack(0, y)]));
    // the face splits where the loft's column J0 meets it (yCut), so the panel's edge continues, unbroken, round the fillet
    // (a flat face says where its bumper ends itself: its panels are shapes laid on it, and the loft's column is not at the photographs' height)
    const flat = front.face;
    const coverTop = flat ? flat.coverTop : yCut - 0.03;
    const covered = front.coupler.covered;
    // under the cover: the livery's lower nose; with no cover, the dark underframe colour (a valance round the coupler); over it, the warning panel where there is one
    const lowerColour = covered ? (def.noseCone ?? (front.mask ? def.noseFront : def.swoosh) ?? def.noseFront) : front.face ? def.noseFront : def.skirt;
    const upperColour = warning?.colour ?? def.noseCone ?? def.noseFront;
    // the face is cut by a line across it (axis 0: x = value, axis 1: y = value), keeping the side `above` it
    const clip = (poly: V3[], axis: 0 | 1, value: number, above: boolean): V3[] => {
      const out: V3[] = [];
      const inside = (p: V3): boolean => (above ? p[axis] >= value : p[axis] <= value);
      for (let k = 0; k < poly.length; k++) {
        const a = poly[k] as V3;
        const b = poly[(k + 1) % poly.length] as V3;
        if (inside(a)) out.push(a);
        // where the cut passes exactly through a vertex, that vertex is already in the polygon: a second copy would be a zero-area triangle
        if (inside(a) !== inside(b) && a[axis] !== value && b[axis] !== value) {
          const t = (value - a[axis]) / (b[axis] - a[axis]);
          const p: V3 = [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
          p[axis] = value;
          out.push(p);
        }
      }
      return out;
    };
    // (a raked face looks a little up: its plane leans back at the top by `lean` metres a metre, so its normal does too)
    const faceLean = rakeLean(spec.nose, 0);
    const faceN: V3 = unit([0, faceLean, -dir]);
    // two flat caps, split at yCut; where the warning panel is narrower than the face, its upper cap is split again, the panel between two cheeks in the livery's own colour
    const lowerCap = clip(face, 1, yCut, false);
    const upper = clip(face, 1, yCut, true);
    const mask = front.mask;
    // the mask's edge on the face at height y (a straight line from the foot to the top, see FrontSpec.mask); where it crosses the face's own outline, on the way
    // down from the crown, the band over the nose's top takes it up
    const maskHalf = (y: number): number => (mask ? maskLine(mask, (y - r0.bottom) / (r0.top - r0.bottom)) : 0);
    let bandStart = 0;
    // the x of each vertex of the face's outline from where the mask's edge leaves it up to the crown: the band's front row has a column at every one of them
    const bandVertices: number[] = [];
    if (mask) {
      bandStart = (tipHalf[K - 1] as [number, number])[0];
      for (let k = K - 1; k >= 1; k--) {
        const a = tipHalf[k] as [number, number];
        const b = tipHalf[k - 1] as [number, number];
        const fa = maskHalf(a[1]) - a[0];
        const fb = maskHalf(b[1]) - b[0];
        if (fa > 0 && fb <= 0) {
          bandStart = lerp(a[0], b[0], fa / (fa - fb));
          for (let j = k; j < K; j++) bandVertices.push((tipHalf[j] as [number, number])[0]);
          break;
        }
      }
    }
    if (mask) {
      // the mask: the whole face between its two edges, cover and all, down to the chin; the cheeks outside them in the livery's colours
      // (keeping the part of a polygon on one side of an edge: sign +1 the right edge, -1 the left; `inside` the mask's side of it)
      const edge = (poly: V3[], sign: 1 | -1, inside: boolean): V3[] => {
        const f = (p: V3): number => (maskHalf(p[1]) - sign * p[0]) * (inside ? 1 : -1);
        const out: V3[] = [];
        for (let k = 0; k < poly.length; k++) {
          const a = poly[k] as V3;
          const b = poly[(k + 1) % poly.length] as V3;
          const fa = f(a);
          const fb = f(b);
          if (fa >= 0) out.push(a);
          if (fa >= 0 !== fb >= 0 && fa !== 0 && fb !== 0) {
            const u = fa / (fa - fb);
            out.push([lerp(a[0], b[0], u), lerp(a[1], b[1], u), lerp(a[2], b[2], u)]);
          }
        }
        return out;
      };
      const strip = (poly: V3[]): V3[] => edge(edge(poly, 1, true), -1, true);
      const sides = (poly: V3[], colour: THREE.Color): void => {
        detail.fan(edge(poly, 1, false), faceN, colour);
        detail.fan(edge(poly, -1, false), faceN, colour);
      };
      // (the real face is raked back, so it is shaded as if tilted up: the flat cap beside the band over it would otherwise read a darker yellow)
      const maskN = unit([0, MASK_TILT, faceN[2]]);
      detail.fan(strip(lowerCap), maskN, colourOf(mask.colour));
      detail.fan(strip(upper), maskN, colourOf(mask.colour));
      sides(lowerCap, colourOf(lowerColour));
      sides(upper, colourOf(upperColour));
    } else {
      detail.fan(lowerCap, faceN, colourOf(lowerColour));
      if (warning && kW > J0) {
        const edge = (tipHalf[kW] as [number, number])[0];
        detail.fan(clip(clip(upper, 0, -edge, true), 0, edge, false), faceN, colourOf(warning.colour));
        for (const side of [true, false]) detail.fan(clip(upper, 0, side ? edge : -edge, side), faceN, colourOf(def.noseCone ?? def.noseFront));
      } else {
        detail.fan(upper, faceN, colourOf(upperColour));
      }
    }
    // flat details laid on the face, `depth` metres in front of it (so the lens stands proud of its bezel, and the bezel of the face)
    // (on a raked face the plane leans back with height; `depth` is measured along its normal, so the layers stand as far apart as on an upright face)
    const depthRun = Math.hypot(1, faceLean);
    const onFace = (poly: [number, number][], depth: number): V3[] => poly.map(([x, y]): V3 => world([x, y, tip + setBack(0, y) - depth * depthRun]));
    // the cover's seam and latches: dark slate, or a mid grey where the face under the cover is itself dark (the Hull Trains nose cone, luma 0.19; under a colour mask, the mask's colour)
    const faceLuma = (hex: number): number => (0.2126 * ((hex >> 16) & 255) + 0.7152 * ((hex >> 8) & 255) + 0.0722 * (hex & 255)) / 255;
    const seam = col(faceLuma(mask ? mask.colour : lowerColour) < 0.2 ? SEAM_ON_DARK : SEAM_ON_LIGHT);
    const a = xAtY(tipHalf, coverTop);
    const outward = (dir * -1) as 1 | -1;
    if (interiorCab) {
      // Two units coupled, cab to cab. The cover is open: a dark recess where it was (a shape of the flat face, below: the Azuma runs in no coupled kind, so only the flat-faced
      // families get here), and in it the Dellner coupler, out to the middle of the gap to meet the other unit's (the two heads touch). A jumper cable, sagging, is slung from a
      // socket on the face to the other unit's.
      const hw = (flat as FaceSpec).recess.half;
      const socketY = coverTop - 0.14;
      for (const sx of [-1, 1]) {
        const x = sx * Math.min(a * 0.62, hw * 0.9);
        // (the cable ends a hair short of the middle of the gap: its square end, cut across a slanting bar, would otherwise poke past the car's end)
        const [z0, z1] = [Z(tip), Z(tip) + outward * (END_GAP - 0.008)];
        detail.box(x - 0.05, x + 0.05, socketY - 0.05, socketY + 0.05, Math.min(z0, z0 + outward * 0.04), Math.max(z0, z0 + outward * 0.04), col(0x1d1f23));
        // half the cable: down to the middle of the gap (where the other half meets it at the same height) from the socket
        detail.bar([socketY, z0 + outward * 0.04], [socketY - 0.14, z1], 0.035, 0.035, col(0x111214), x);
      }
    } else if (covered) {
      // The coupler cover: the whole of the face is its door (lner-801-214-2025, lner-800-113-newcastle-2025, hull-802-doncaster-2024, LUMO-06-803005---FPK: a thin dark outline round
      // the cone, a split down its middle where the two halves meet, and one small dark latch low on the split), so the seam runs along the face's own outline, a strip COVER_SEAM.width
      // wide COVER_SEAM.inset in from its edge, all the way round, the split from the chin's seam to the crown's, and the latch on it. (A flat face's bumper has none of these: its
      // coupler stands in a recess, below.)
      if (!flat) {
        // the outline, a closed loop from the chin's left corner up over the crown and down the right (the last point joins the first along the chin)
        const arch: [number, number][] = [...tipHalf.slice(0, K - 1).map(([x, y]): [number, number] => [-x, y]), ...tipHalf.slice(K - 1, K), ...tipHalf.slice(0, K - 1).reverse()];
        const cy = (r0.bottom + r0.top) / 2;
        // the unit vector pointing in from each point (across the chord of its two neighbours, turned toward the outline's middle)
        const inward = arch.map(([x, y], k): [number, number] => {
          const [px, py] = arch[(k + arch.length - 1) % arch.length] as [number, number];
          const [nx, ny] = arch[(k + 1) % arch.length] as [number, number];
          const len = Math.hypot(nx - px, ny - py) || 1;
          const sign = -(ny - py) * (0 - x) + (nx - px) * (cy - y) < 0 ? -1 : 1;
          return [(sign * -(ny - py)) / len, (sign * (nx - px)) / len];
        });
        const edge = (k: number, depth: number): [number, number] => {
          const i = k % arch.length;
          return [(arch[i] as [number, number])[0] + (inward[i] as [number, number])[0] * depth, (arch[i] as [number, number])[1] + (inward[i] as [number, number])[1] * depth];
        };
        const strip = (outline: [number, number][]): void => {
          const [p0, p1, p2, p3] = onFace(outline, COVER_RELIEF) as [V3, V3, V3, V3];
          detail.quad([p0, p1, p2, p3], [faceN, faceN, faceN, faceN], seam);
        };
        for (let k = 0; k < arch.length; k++) strip([edge(k, COVER_SEAM.inset), edge(k + 1, COVER_SEAM.inset), edge(k + 1, COVER_SEAM.inset + COVER_SEAM.width), edge(k, COVER_SEAM.inset + COVER_SEAM.width)]);
        const split0 = r0.bottom + COVER_SEAM.inset + COVER_SEAM.width;
        const split1 = yAtX(tipHalf, 0) - COVER_SEAM.inset - COVER_SEAM.width;
        strip([[-COVER_SEAM.split / 2, split0], [COVER_SEAM.split / 2, split0], [COVER_SEAM.split / 2, split1], [-COVER_SEAM.split / 2, split1]]);
        detail.fan(onFace(roundedRect(-COVER_SEAM.latch[0] / 2, COVER_SEAM.latch[0] / 2, split0 + COVER_SEAM.latch[1], split0 + COVER_SEAM.latch[1] + COVER_SEAM.latch[2], 0.01, 1), COVER_RELIEF), faceN, seam);
      }
      const cover = new THREE.Object3D();
      cover.name = 'coupler-cover';
      cover.position.set(0, (r0.bottom + coverTop) / 2, Z(tip));
      cover.userData = { y0: r0.bottom, y1: coverTop, hidesCoupler: true };
      group.add(cover);
    }
    if (interiorCab || !covered) {
      // the coupler out of the face: to the middle of the gap between two coupled noses, or to the end of the car at the end of a train
      // (on a raked face the wall the coupler comes out of stands back by how high the coupler is: its barrel is that much longer to reach the same end)
      const wall = tip + setBack(0, ASSUMED.couplerHeight);
      couplerHalf(detail, Z(wall), outward, wall, ASSUMED.couplerHeight, front.coupler.style);
      const m = new THREE.Object3D();
      m.name = interiorCab ? 'coupler' : 'nose-coupler';
      m.position.set(0, ASSUMED.couplerHeight, interiorCab ? Z(wall) : Z(wall / 2));
      m.userData = interiorCab ? { end: car.cab, nose: true } : { end: car.cab, style: front.coupler.style, reach: wall };
      group.add(m);
    }
    // Lamps. Every family but the AT300 has a headlight and a tail lamp at each lower corner of its flat face, shapes of the face (below); the AT300's is a window on the flank
    // (further on). The lenses are built in the state the cab end has in service (SERVICE_LAMPS; the two coupled units' inner ends dark), and each records the vertices it
    // covers in the detail mesh, which is how `setTrainLampState` finds it again.
    const lampMode: TrainLampMode = interiorCab ? 'off' : SERVICE_LAMPS[car.cab === 'rear' ? 'rear' : 'front'];
    const lensFan = (role: LensRole, poly: V3[], n: V3): void => {
      const look = lensLook(role, lampMode);
      const v0 = detail.glow.length;
      detail.emit = look.glow; // a lit lens glows in its own colour after dark; an unlit one does not
      detail.fan(poly, n, col(look.hex));
      detail.emit = 0;
      lampLenses.push({ role, v0, v1: detail.glow.length });
    };
    if (flat) {
      // A flat face: the coupler's recess in the bumper, then the face's shapes (train-face.ts), each clipped to the face's outline (a convex loop) and laid on its plane at
      // its own lift. A shape's x is the cab's own, to its right: a rear cab's right is the train's left, and `mirror` draws the other hand's copy.
      const outline = loopFromHalf(tipHalf);
      const glassN = unit([0, flat.glassLean + faceLean, -dir]);
      const place = (shape: FaceShape, mirrored: boolean): void => {
        const flip = (mirrored ? -1 : 1) * dir;
        const clipped = clipConvex(shape.outline.map(([x, y]): [number, number] => [x * flip, y]), outline, shape.inset ?? 0);
        if (clipped.length < 3) return;
        const poly = onFace(clipped, shape.lift);
        if (shape.glass) {
          glass.fan(poly, glassN, null);
        } else if (shape.lens) {
          lensFan(shape.lens, poly, faceN);
          if (shape.lens === 'head') {
            const m = new THREE.Object3D();
            m.name = 'headlight';
            const cx = clipped.reduce((sum, p) => sum + p[0], 0) / clipped.length;
            const cy = clipped.reduce((sum, p) => sum + p[1], 0) / clipped.length;
            m.position.set(cx, cy, Z(tip + setBack(0, cy)));
            m.userData = { side: cx > 0 ? 'right' : 'left' };
            group.add(m);
          }
        } else {
          detail.fan(poly, faceN, colourOf(shape.colour));
        }
      };
      const recess = flat.recess;
      const shapes: readonly FaceShape[] = [{ name: 'coupler-recess', outline: boxOutline(-recess.half, recess.half, recess.y0, recess.y1, 0.03), colour: RECESS, lift: RECESS_LIFT }, ...flat.shapes];
      for (const shape of shapes) {
        if (shape.trainEnd && interiorCab) continue;
        place(shape, false);
        if (shape.mirror) place(shape, true);
      }
    }
    // A patch laid on the nose's surface, `lift` metres off it along its normal: rows x cols quads over the (x, s) points `at(v, u)` gives
    // (v runs along the rows, u across them, both 0..1). The windscreen, its frame and the wipers are such patches.
    const nosePatch = (rows: number, cols: number, at: (v: number, u: number) => [number, number], target: Soup, colour: THREE.Color | null, lift: number | ((v: number) => number)): void => {
      const grid: V3[][] = [];
      // (the ring distance of each point: on a raked nose the point's own z is that and the set-back with its height)
      const along: number[][] = [];
      for (let p = 0; p <= rows; p++) {
        const row: V3[] = [];
        const rowS: number[] = [];
        let h: [number, number][] | null = null;
        let hAt = NaN;
        for (let q = 0; q <= cols; q++) {
          const [x, s] = at(p / rows, q / cols);
          // a row of a patch usually stands at one s: the section there is worked out once
          if (h === null || s !== hAt) {
            h = glassHalf(s);
            hAt = s;
          }
          const y = yAtX(h, Math.abs(x));
          row.push([x, y, tip + s + setBack(s, y)]);
          rowS.push(s);
        }
        grid.push(row);
        along.push(rowS);
      }
      // The nose's own normal at each point, from its height field y(x, s), pointing up and forward. (The grid's differences do not give it:
      // at the two lower corners of the outline both the rows and the columns run along x, and the normal they give is noise, with its
      // z component of either sign.) The steps are wide enough to smooth the polyline of the section, narrow enough to follow the rake.
      // On a raked nose the surface is the height field sheared along z by its lean k(s) times the height over the rake's foot, so its tangents are (1, y_x, k y_x) across and
      // (0, y_s, 1 + k' h + k y_s) along (h the height over the foot, k' the lean's fall along the nose) and their cross product is (-y_x (1 + k' h), 1 + k' h + k y_s, -y_s):
      // the plain (-y_x, 1, -y_s) where there is no lean.
      const hx = 0.06;
      const hs = 0.04;
      const heightAt = (x: number, s: number): number => yAtX(glassHalf(Math.max(0, s)), Math.abs(x));
      const rakeFoot = spec.nose.rake?.from ?? 0;
      // CHANGED (round B15): where the section stands near upright (its side, under the shoulder) the height field is no use: a step of `hx` out runs off the section's widest
      // point (yAtX then gives the crown's height) and y(x) is steep. There the normal is the side's own, from its width field x(y, s), pointing out: (sign x, -x_y, -x_s), the
      // same surface's normal, blended in as the slope |y_x| passes 0.8 to 1.25 (and all of it where a step runs off the section). The LNER's band reaches down the face's
      // upright side to 1.1 m since round B14, and there its height-field normals pointed in and back: the rows lifted along them stepped the yellow's edge in and out by
      // 3 px at the cover's top corners in front-3m, and the yellow there shaded darker (a dent), the B14 score. (A raked nose keeps the height field: its patches stand on the roof.)
      const widthAt = (y: number, s: number): number => xAtY(glassHalf(Math.max(0, s)), y);
      const Ng = grid.map((row, i) => row.map((p, j): V3 => {
        const s = (along[i] as number[])[j] as number;
        const yx = (heightAt(p[0] + hx, s) - heightAt(p[0] - hx, s)) / (2 * hx);
        const ys = (heightAt(p[0], s + hs) - heightAt(p[0], s - hs)) / (2 * hs);
        const over = p[1] > rakeFoot ? p[1] - rakeFoot : 0;
        const k = over > 0 ? rakeLean(spec.nose, s) : 0;
        const kSlope = over > 0 ? rakeLeanSlope(spec.nose, s) : 0;
        const fromHeight = unit([-yx * (1 + kSlope * over), 1 + kSlope * over + k * ys, -ys]);
        if (spec.nose.rake) return fromHeight;
        const runsOff = Math.abs(p[0]) + hx > Math.max(...glassHalf(Math.max(0, s)).map((q) => q[0]));
        const w = runsOff ? 1 : smoothstep((Math.abs(yx) - 0.8) / 0.45);
        if (w <= 0) return fromHeight;
        const xy = (widthAt(p[1] + hx, s) - widthAt(p[1] - hx, s)) / (2 * hx);
        const xs = (widthAt(p[1], s + hs) - widthAt(p[1], s - hs)) / (2 * hs);
        const fromWidth = unit([Math.sign(p[0]) || 1, -xy, -xs]);
        return unit([lerp(fromHeight[0], fromWidth[0], w), lerp(fromHeight[1], fromWidth[1], w), lerp(fromHeight[2], fromWidth[2], w)]);
      }));
      const liftOf = (i: number): number => (typeof lift === 'number' ? lift : lift(i / rows));
      const lifted = grid.map((row, i) => row.map((p, j): V3 => [p[0] + (Ng[i] as V3[])[j]![0] * liftOf(i), p[1] + (Ng[i] as V3[])[j]![1] * liftOf(i), p[2] + (Ng[i] as V3[])[j]![2] * liftOf(i)]));
      for (let i = 0; i < rows; i++) {
        for (let j = 0; j < cols; j++) {
          const at = (a: number, b: number): V3 => (lifted[a] as V3[])[b] as V3;
          const nn = (a: number, b: number): V3 => (Ng[a] as V3[])[b] as V3;
          target.quad([world(at(i, j)), world(at(i, j + 1)), world(at(i + 1, j + 1)), world(at(i + 1, j))], [wn(nn(i, j)), wn(nn(i, j + 1)), wn(nn(i + 1, j + 1)), wn(nn(i + 1, j))], colour);
        }
      }
    };
    if (screen) {
      // the windscreen: a curved patch on the nose's roof, glass over a black frame; rows crowd toward the two edges, where the corners curve, but half as hard as a cosine
      // would crowd them: a cosine's end rows stood 6 mm apart over a rounded corner whose columns shift 4 cm between them, thin slivers whose planes the surface does not
      // fix (on the Class 180, whose glass stands over the face's fillet, a facet's normal was up to 70 degrees off the shading normals there; a half-and-half blend of
      // even and cosine spacing leaves 26 degrees at worst)
      const glassRow = (v: number): number => 0.5 * v + 0.25 * (1 - Math.cos(Math.PI * v));
      const patch = (margin: number, target: Soup, colour: THREE.Color | null, lift: number, post = 0): void => {
        // with a centre post the glass is two panes (each its own patch, 8 columns across), and the frame's black shows between them
        // (24 rows by 16 columns a patch, two patches: 768 triangles each; it was 30 by 20, which the Azuma's longer nose had no triangles left for)
        // CHANGED (round B6): a screen with no centre post (the Azuma's) takes 22 columns, its glass and its frame 1056 triangles a patch: widened to 1.6 m (GlassSpec.screen), 16 columns
        // stood 0.1 m apart, where they were 0.07 m. A screen with a post (the Class 180's) keeps 16 for its frame and 8 a pane.
        for (const pane of post > 0 ? [-1, 1] : [0]) {
          nosePatch(24, post > 0 ? 8 : screen.pillar ? 16 : 22, (v, u) => {
            // (a swept foot: each column starts at its own foot, `footSweepAt` of how far out the column is, and runs on to the one top edge)
            const s = lerp(screen.s0 - margin + (pane === 0 ? footSweepAt(Math.abs(2 * u - 1)) : 0), screen.s1 + margin, glassRow(v));
            const hw = screenHalfWidth(s, margin);
            if (pane === 0) return [hw * (2 * u - 1), s];
            const inner = Math.min(post / 2, hw * 0.5);
            return [pane > 0 ? lerp(inner, hw, u) : lerp(-hw, -inner, u), s];
          }, target, colour, lift);
        }
      };
      // the frame and the glass stand clear of the loft by more than its facets sag between rings (a few mm, up to a centimetre on the steep shoulder), so neither shows through the other
      patch(front.frame, detail, colourOf(def.glass), 0.014);
      patch(0, glass, null, 0.02, screen.pillar ?? 0);
      if (isLner(ctx.kind)) {
        // 801214 and Newcastle 800113 show an amber line along the brow of the screen, on the black dome (the livery's noseTop), that climbs round the upper marker lamp
        // in the middle. All spans are ASSUMED from those oblique photos, in the nose's projected x/s plane.
        // CHANGED (round B4; it was a brow curving forward 0.17 m by 0.82 m out, which left the dome's edge and crossed the white over the cab side window in nose-34-left): the line
        // follows the dome's edge, as lner-801-214-2025 shows it: across its front edge (the first ring at noseTopFrom) from 0.235 m out to the corner, then back along its side edge
        // (the shell's column `shellTop`, where the roof's columns start) to the nose's end, centred on the edge. ASSUMED: that it runs to the nose's end.
        const pinstripe = colourOf(0xe9a031);
        const k1 = front.shellTop ?? SHELL_K1;
        const sCap = stations.find((x) => x >= def.noseTopFrom - 1e-9) ?? noseLen;
        const edgeX = (sAt: number): number => (glassHalf(sAt)[k1] as [number, number])[0];
        const capEdge: [number, number][] = [
          ...Array.from({ length: 9 }, (_, q): [number, number] => [lerp(0.235, edgeX(sCap), q / 8), sCap]),
          ...stations.filter((x) => x > sCap + 1e-9 && x <= noseLen + 1e-9).map((x): [number, number] => [edgeX(x), x]),
        ];
        // (the strip is 14 mm across the edge, either side of it in the nose's x/s plane)
        const across = capEdge.map((_, q): [number, number] => {
          const a = capEdge[Math.max(0, q - 1)] as [number, number];
          const b = capEdge[Math.min(capEdge.length - 1, q + 1)] as [number, number];
          const t = Math.hypot(b[0] - a[0], b[1] - a[1]);
          return [-(b[1] - a[1]) / t, (b[0] - a[0]) / t];
        });
        for (const side of [-1, 1]) {
          nosePatch(1, capEdge.length - 1, (v, u) => {
            const q = Math.round(u * (capEdge.length - 1));
            const [x, sAt] = capEdge[q] as [number, number];
            const [nx, ns] = across[q] as [number, number];
            return [side * (x + (v - 0.5) * 0.014 * nx), sAt + (v - 0.5) * 0.014 * ns];
          }, detail, pinstripe, 0.014);
        }
        const markerOutline = (expand: number): ((v: number, u: number) => [number, number]) => (v, u) => {
          const r = 0.042;
          const inset = (d: number): number => r - Math.sqrt(Math.max(0, r * r - Math.max(0, r - d) ** 2));
          const span = 0.32 + 2 * expand;
          const x = (2 * u - 1) * (0.212 + expand - Math.max(inset(v * span), inset((1 - v) * span)));
          return [x, screen.s1 + 0.05 - expand + v * span];
        };
        nosePatch(8, 8, markerOutline(0.023), detail, pinstripe, 0.015);
        nosePatch(8, 8, markerOutline(0.009), detail, colourOf(0x34363b), 0.017);
        const look = lensLook('upperMarker', lampMode);
        const v0 = detail.glow.length;
        detail.emit = look.glow;
        nosePatch(6, 8, markerOutline(-0.065), detail, colourOf(look.hex), 0.019);
        detail.emit = 0;
        lampLenses.push({ role: 'upperMarker', v0, v1: detail.glow.length });
      }
      if (screen.pillar && screen.pillarColour !== undefined) {
        // the centre post: a pale metal strip, a hair proud of the frame's black between the two panes (GC180-05: a bright silver post about a hand wide)
        const half = screen.pillar / 2;
        nosePatch(24, 1, (v, u) => [lerp(-half, half, u), lerp(screen.s0, screen.s1, 0.5 - 0.5 * Math.cos(Math.PI * v))], detail, colourOf(screen.pillarColour), 0.017);
      }
      if (mask) {
        // The mask's band: over the nose's top from the face's upper edge (where the cap's yellow ends) back under the windscreen's frame, a shade wider at the glass. Its
        // first row stands ON the face's edge (no lift), where the cap's strip meets it, and the lift grows from there to the 12 mm the loft's facets need over the first 2 cm
        // (over 6 cm, as it once did, the second and third rows' chords across the fillet's convex bend still dipped under the loft: specks of its red at the arch's two ends; over 1 cm the
        // second row stood level with the face's plane a hand's breadth outside its outline, a flat lip).
        // (At 4 mm the row stood 2.7 mm over the edge and 3 mm in front of the face, and the red of the loft behind showed through the slit between them as a hairline along the
        // arch of the face, in the 3 m views of the LNER's yellow and the Hull Trains beak.) So that the row lies on the outline and not on chords across its corners, it has a column
        // at every vertex of the outline (and its mirror) besides the columns spread over the angle, which crowd toward the corners where the surface turns: the chord across the vertex 0.34 m out
        // stood 8 mm under it, and the strip dipped under the loft there, a red shard at each of the two vertices.
        const sEnd = screen.s0 - front.frame + 0.06;
        const pins = bandVertices.flatMap((x) => (x > 1e-6 ? [x / bandStart, -x / bandStart] : [0]));
        const spread = Array.from({ length: BAND_SPREAD + 1 }, (_, q) => Math.sin(Math.PI * (q / BAND_SPREAD - 0.5)));
        const columns = [...pins, ...spread.filter((f) => pins.every((p) => Math.abs(p - f) > 0.02))].sort((a, b) => a - b);
        // The rows stand at the loft's own rings (and one last at the glass's frame): the band lies on the surface it is laid on, and no chord of it cuts across a ring. The fillet round
        // the face is six rings in 0.3 m, 1 to 7 cm apart, and a chord across two of them stands under that convex surface (6 mm, where the band's rows stood 2 cm apart
        // over the first of them, as the nose got longer), so the loft's red showed through the yellow as a ragged line along the face's upper edge.
        const rowS = [...stations.filter((x) => x < sEnd - 0.05), sEnd];
        const rowAt = (v: number): number => rowS[Math.round(v * (rowS.length - 1))] as number;
        // (with `toCorner` the band widens over the whole way to the last row's outer corners, which a swept foot stands further back than the foot's middle)
        const sCorner = mask.toCorner ? sEnd + footSweepAt(footFraction(mask.hwSill, front.frame)) : sEnd;
        nosePatch(rowS.length - 1, columns.length - 1, (v, u) => {
          const s = rowAt(v);
          const x = lerp(bandStart, mask.hwSill, v >= 1 ? 1 : Math.min(1, s / sCorner) ** (mask.fill ?? 1)) * (columns[Math.round(u * (columns.length - 1))] as number);
          // (the last row ends under the frame's foot, so with a swept foot it stands back from the middle's end by the sweep at that x)
          return [x, v >= 1 ? s + footSweepAt(footFraction(x, front.frame)) : s];
        }, detail, colourOf(mask.colour), (v) => (v >= 1 ? BAND_END_LIFT : lerp(0, 0.012, Math.min(1, rowAt(v) / 0.02))));
      }
      if (front.wipers) {
        // two wiper arms parked along the foot of the windscreen, from a pivot each side of the middle out toward the corners: dark, as the blades are, lying
        // in the glass's lower edge (a pale arm higher up reads as an eyebrow)
        const arm = col(WIPER);
        const pivot = (screen.pillar ?? 0) / 2 + 0.1;
        for (const sx of [-1, 1]) {
          // (on a swept foot each end lies on the foot's curve: its distance back grows with how far out it is)
          const a: [number, number] = [sx * pivot, screen.s0 + 0.045 + footSweepAt(footFraction(pivot, 0))];
          const rise = front.wiperRise ?? 0.08;
          const bx = Math.min(0.8, screenHalfWidth(screen.s0 + rise, 0) - 0.2);
          const b: [number, number] = [sx * bx, screen.s0 + rise + footSweepAt(footFraction(bx, 0))];
          const len = Math.hypot(b[0] - a[0], b[1] - a[1]);
          const perp: [number, number] = [-(b[1] - a[1]) / len, (b[0] - a[0]) / len];
          nosePatch(6, 1, (v, u) => [a[0] + (b[0] - a[0]) * v + perp[0] * (u - 0.5) * 0.028, a[1] + (b[1] - a[1]) * v + perp[1] * (u - 0.5) * 0.028], detail, arm, 0.032);
        }
      }
    }
    // Fittings on the nose's roof: a pale rim and a dark grille (a louvre) or a ring round a dark disc (a vent), laid on the roof's surface. A rear cab's right is the train's left.
    for (const f of spec.noseRoof ?? []) {
      const cx = f.x * dir;
      const rim = colourOf(f.rim);
      const inner = colourOf(f.colour);
      if (f.shape === 'louvre') {
        const box = (grow: number): ((v: number, u: number) => [number, number]) => (v, u) => [cx + (u - 0.5) * (f.width + 2 * grow), f.s + (v - 0.5) * (f.length + 2 * grow)];
        nosePatch(3, 6, box(0.02), detail, rim, 0.01);
        nosePatch(3, 6, box(0), detail, inner, 0.014);
      } else {
        // (a ring, not a disc: the middle of a polar patch would be a row of zero-area triangles)
        const ring = (r0: number, r1: number): ((v: number, u: number) => [number, number]) => (v, u) => {
          const r = lerp(r0, r1, v);
          return [cx + r * Math.cos(2 * Math.PI * u), f.s + r * Math.sin(2 * Math.PI * u)];
        };
        nosePatch(1, 14, ring(f.width * 0.32, f.width / 2 + 0.015), detail, rim, 0.01);
        nosePatch(1, 14, ring(0.01, f.width * 0.32), detail, inner, 0.014);
      }
    }
    // the cab side windows, one each side, following the nose's slope: the pane (glass), and where the kind has one the dark swoosh round it (a
    // matte patch a little under the glass)
    // (`rows` draws only some of the patch's rows; `flat` shades the whole patch with one normal, the mean of its own, tilted down: see PANE_DOWN)
    const sideWindow = (side: number, sw: FlankPatch, target: Soup, colour: THREE.Color | null, liftBy: number, opt: { rows?: readonly [number, number]; flat?: boolean } = {}): void => {
      const rows = PANE_ROWS;
      const cols = PANE_COLS;
      const grid: V3[][] = [];
      for (let q = 0; q <= rows; q++) {
        const v = lerp(sw.v0, sw.v1, q / rows);
        const sF = lerp(sw.sFront0, sw.sFront1, q / rows);
        const sB = lerp(sw.sBack, sw.sBack1 ?? sw.sBack, q / rows);
        const row: V3[] = [];
        for (let p = 0; p <= cols; p++) {
          const s = lerp(sF, sB, p / cols);
          const rr = ringAt(spec.nose, s);
          const hh = halfAt(sec, norm, egg, rr);
          const y = rr.bottom + v * (rr.top - rr.bottom);
          row.push([side * xAtY(hh, y), y, tip + s + setBack(s, y)]);
        }
        grid.push(row);
      }
      const inside = (i: number): V3 => [0, ((grid[i] as V3[])[0] as V3)[1], tip + sw.sFront1];
      const Ng = gridNormals(grid, false, inside);
      let flatN: V3 | null = null;
      if (opt.flat) {
        const sum = Ng.flat().reduce<V3>((a, n) => [a[0] + n[0], a[1] + n[1], a[2] + n[2]], [0, 0, 0]);
        const mean = unit(sum);
        flatN = unit([mean[0], mean[1] - PANE_DOWN, mean[2]]);
      }
      const [i0, i1] = opt.rows ?? [0, rows];
      for (let i = i0; i < i1; i++) {
        for (let j = 0; j < cols; j++) {
          const lift = (a: number, b: number): V3 => {
            const p = (grid[a] as V3[])[b] as V3;
            const n = (Ng[a] as V3[])[b] as V3;
            return [p[0] + n[0] * liftBy, p[1] + n[1] * liftBy, p[2] + n[2] * liftBy];
          };
          const nn = (a: number, b: number): V3 => flatN ?? ((Ng[a] as V3[])[b] as V3);
          target.quad([world(lift(i, j)), world(lift(i, j + 1)), world(lift(i + 1, j + 1)), world(lift(i + 1, j))], [wn(nn(i, j)), wn(nn(i, j + 1)), wn(nn(i + 1, j + 1)), wn(nn(i + 1, j))], colour);
        }
      }
    };
    // The AT300's lamp cluster (see ClusterSpec), a patch on each flank: a point at distance s from the tip and height y, and the surface's outward normal there,
    // both from the section's own outline (so the cluster lies on the loft however it bends).
    const cluster = front.cluster;
    // (the cluster's points and normals are the section's own, with no set-back: a raked nose has none, and a spec that gave it both would draw it off the surface)
    if (cluster && spec.nose.rake) throw new Error(`${spec.family}: a lamp cluster on a raked nose`);
    if (cluster) {
      const flank = (side: number, s: number, y: number): V3 => [side * xAtY(glassHalf(Math.max(0, s)), y), y, tip + s];
      // the window's front edge at height y: the straight line from its foot's front to its top's, or under a kind's own `frontFoot` the line from there down to the foot
      const frontAt = (y: number): number => {
        const line = (h: number): number => lerp(cluster.window.sFront0, cluster.window.sFront1, (h - cluster.window.y0) / (cluster.window.y1 - cluster.window.y0));
        const k = cluster.window.frontFoot;
        return k && y < k.y ? lerp(k.s, line(k.y), (y - cluster.window.y0) / (k.y - cluster.window.y0)) : line(y);
      };
      // (`plain`: the section without the nose's fuller cheek, `cheek`: the cheek fills out the skin under the cluster, it does not re-aim the lamps, so the lenses face as they did)
      const plainHalf = (s: number): [number, number][] => halfAt(sec, norm, egg, { ...ringAt(spec.nose, Math.max(0, s)), cheek: undefined });
      const flankNormal = (side: number, s: number, y: number, plain = false): V3 => {
        const d = 0.03;
        const h = plain ? plainHalf : glassHalf;
        const sx = (xAtY(h(s + d), y) - xAtY(h(Math.max(0, s - d)), y)) / (s + d - Math.max(0, s - d));
        const yx = (xAtY(h(Math.max(0, s)), y + d) - xAtY(h(Math.max(0, s)), y - d)) / (2 * d);
        // the surface |x| = X(s, y): its outward normal is (side, -X_y, -X_s) in (x, y, s)
        return unit([side, -yx, -sx]);
      };
      const lifted = (side: number, s: number, y: number, lift: number): { p: V3; n: V3 } => {
        const p = flank(side, s, y);
        const n = flankNormal(side, s, y);
        return { p: [p[0] + n[0] * lift, p[1] + n[1] * lift, p[2] + n[2] * lift], n };
      };
      const win = cluster.window;
      const rows = 8;
      // at least 8 columns, more on a wider window (the LNER's): the columns crowd toward the front edge (below), so the last one is the widest, (2 cols - 1) / cols^2 of the
      // window's width; enough columns hold it to 12 cm, so its chord stays on the shoulder
      const widest = Math.max(win.sBack0 - win.sFront0, win.sBack1 - win.sFront1) + 2 * (cluster.rim?.width ?? 0);
      let cols = 8;
      while ((widest * (2 * cols - 1)) / (cols * cols) > 0.12) cols++;
      // (a kind's own `chord`: the columns are spaced evenly instead, as many as hold each to `chord`)
      if (cluster.chord) cols = Math.max(cols, Math.ceil(widest / cluster.chord));
      const colAt = (p: number): number => (cluster.chord ? p / cols : (p / cols) * (p / cols));
      // The highest a layer of the cluster may stand at distance s from the tip: the cluster is on the flank, so it stops where the outline has turned over onto the nose's top
      // (its half-width under FLANK_FRACTION of the section's widest, above the window's foot). The window's top edge is a level line, and at the tip the nose itself is lower than
      // that line, so without the stop the window's top-front corner is laid across the roof's rounding and the colour mask's band, a ragged strip of shards in the face's corners.
      // (`inset`: the height where the half-width is that much under the stop's, a little further up the shoulder)
      // (the section's widest is the one without the nose's fuller cheek, `cheek`: that fills out the flank's outer part, under the stop, and leaves the stop where it was)
      const flankTop = (s: number, inset = 0): number => {
        const h = glassHalf(Math.max(0, s));
        const plain = halfAt(sec, norm, egg, { ...ringAt(spec.nose, Math.max(0, s)), cheek: undefined });
        const limit = (cluster.flank ?? FLANK_FRACTION) * Math.max(...plain.map((pt) => pt[0])) - inset;
        for (let k = 1; k < h.length; k++) {
          const a = h[k - 1] as [number, number];
          const b = h[k] as [number, number];
          if (a[1] >= win.y0 && b[1] > a[1] && a[0] >= limit && b[0] < limit) return lerp(a[1], b[1], (a[0] - limit) / (a[0] - b[0]));
        }
        return Infinity;
      };
      // (the rim is laid on the stop itself, the window a rim's width under it, so the pale edge runs along the window's top where the stop bites)
      const reserve = cluster.edge?.overStop ?? cluster.rim?.width ?? 0;
      // The lift of a layer `grow` out from the window, at distance s and height y on the flank: `lift` inside, falling to `foot` over the last CLUSTER_EDGE.bevel before its outline
      // (see CLUSTER_EDGE). The distance to the outline is taken in s to the front and back edges and in height to the foot and the top. Along the top the fall is to `topFoot`:
      // a window over a rim keeps its lift there (the rim, a rim's width further up, is the housing's outline, and the headlamp's strip, near that edge, stays inside the window
      // seen from the side); a rim, or a window with no rim, comes down to `foot` there too. Along its top the layer reaches as much further up as its edge came down (`topAt`),
      // so its outline seen from the side stays put, but never more than CLUSTER_EDGE.overStop inboard of the stop: on the flat of the shoulder a few millimetres up is a long way in.
      const topFoot = (grow: number, lift: number, foot: number): number => (grow === 0 && cluster.rim ? lift : foot);
      // (a teardrop's top is its outline's highest point, its back tip: no layer reaches past it)
      const drop = win.teardrop;
      const topReach = (grow: number, lift: number, foot: number): number => (drop ? Math.max(...teardropOutline(drop, grow).map((q) => q[1])) : win.y1 + grow + lift - topFoot(grow, lift, foot));
      const topAt = (s: number, grow: number, lift: number, foot: number): number => {
        const reach = lift - topFoot(grow, lift, foot);
        return Math.min(topReach(grow, lift, foot), flankTop(s) - reserve + grow + reach, reach > 0 ? flankTop(s, cluster.edge?.overStop ?? CLUSTER_EDGE.overStop) : Infinity);
      };
      // (how far a layer `grow` out from the window reaches past its front edge: the rim's own `front`, where it has one)
      const frontGrow = (grow: number): number => (grow > 0 && cluster.rim?.front !== undefined ? cluster.rim.front : grow);
      const footGrow = (grow: number): number => (grow > 0 && cluster.rim?.foot !== undefined ? cluster.rim.foot : grow);
      const bevel = cluster.edge?.bevel ?? CLUSTER_EDGE.bevel;
      const topBevel = cluster.edge?.top ?? CLUSTER_EDGE.bevel;
      const taperedLift = (s: number, y: number, grow: number, lift: number, foot: number): number => {
        const f = (y - win.y0) / (win.y1 - win.y0);
        const top = topAt(s, grow, lift, foot);
        // (a teardrop's distance to its outline is the true one, the shortest way across the flank's (s, y))
        const side = drop ? -teardropDistance(drop, s, y, grow) : Math.min(s - (frontAt(y) - frontGrow(grow)), lerp(win.sBack0, win.sBack1, f) + grow - s, y - (win.y0 - footGrow(grow)));
        return Math.min(lerp(foot, lift, clamp01(side / bevel)), lerp(topFoot(grow, lift, foot), lift, clamp01((top - Math.min(y, top)) / topBevel)));
      };
      const lifts = cluster.lift ?? CLUSTER_LIFT;
      const windowFoot = cluster.rim ? lifts.rim + CLUSTER_EDGE.overRim : CLUSTER_EDGE.foot;
      // grid lines with the edge's own added, any inner line within a millimetre of one of those moved a millimetre off it (two lines a hair apart drew slivers with no
      // area; moved, not dropped, so every row keeps as many columns)
      const withLines = (lines: number[], extra: number[]): number[] =>
        [
          ...lines.map((v, k) => (k === 0 || k === lines.length - 1 ? v : extra.reduce((w, x) => (Math.abs(w - x) < 0.001 ? x + (w >= x ? 0.001 : -0.001) : w), v))),
          ...extra,
        ].sort((a, b) => a - b);
      const windowPatch = (side: number, lift: number, grow: number, colour: number): void => {
        // (the lowest layer comes down to the loft at its edge; a window over a rim comes down onto the rim)
        const foot = grow > 0 || !cluster.rim ? (cluster.edge?.foot ?? CLUSTER_EDGE.foot) : windowFoot;
        const grid: { p: V3; n: V3 }[][] = [];
        // A teardrop's grid is laid across its axis (from the lobe's centre to the tip's), not in level rows: its outline is long and shallow, so level rows would lengthen fast
        // near its edges, and their columns, spread along each row, would run diagonally a long way from one row to the next and cut into the shoulder. Lines across the axis, a
        // column's chord apart (and one a bevel inside each end), each from the outline's foot to its top in steps of CLUSTER_ROW or less (and three over the bevel inside each), with a line
        // added halfway wherever either end moves more than 8 mm from one line to the next (round the lobe and the tip).
        if (drop) {
          const first = drop[0] as { s: number; y: number };
          const last = drop[drop.length - 1] as { s: number; y: number };
          const length = Math.hypot(last.s - first.s, last.y - first.y);
          const u: [number, number] = [(last.s - first.s) / length, (last.y - first.y) / length];
          const w: [number, number] = [-u[1], u[0]];
          const extent = (grow2: number): [number, number] => {
            const a = teardropOutline(drop, grow2).map((q) => q[0] * u[0] + q[1] * u[1]);
            return [Math.min(...a), Math.max(...a)];
          };
          const [aLo, aHi] = extent(grow);
          // (the span across the axis of the line at `a` along it, of the layer grown `g` out)
          const across = (a: number, g: number): [number, number] | null => teardropSpan(drop, -a, g, w, [-u[0], -u[1]]);
          const ends = (a: number): [number, number] => across(a, grow) ?? [0, 0];
          const count = Math.max(rows, Math.ceil((aHi - aLo) / (cluster.chord ?? 0.05)));
          const as = withLines(Array.from({ length: count + 1 }, (_, q) => lerp(aLo, aHi, q / count)), [aLo + bevel, aHi - bevel]);
          for (let q = 0; q + 1 < as.length; q++) {
            const p0 = ends(as[q] as number);
            const p1 = ends(as[q + 1] as number);
            if ((as[q + 1] as number) - (as[q] as number) > 0.002 && Math.max(Math.abs(p0[0] - p1[0]), Math.abs(p0[1] - p1[1])) > (cluster.join ?? 0.008)) as.splice(q + 1, 0, ((as[q] as number) + (as[q + 1] as number)) / 2), q--;
          }
          const widestAcross = Math.max(...as.map((a) => ends(a)[1] - ends(a)[0]));
          const steps = Math.max(rows, Math.ceil(widestAcross / CLUSTER_ROW));
          const lines = as.map((a) => {
            const [bLo, bHi] = ends(a);
            const bs = Array.from({ length: steps + 1 }, (_, q) => lerp(bLo, bHi, q / steps));
            // (its fall: lines where it crosses the outline drawn a third, two thirds and a whole bevel further in, so the fall follows the shoulder where it rolls over, or its
            // middle twice where it does not, so every line keeps as many points)
            const fall = [1, 2, 3].flatMap((k) => across(a, grow - (k * bevel) / 3) ?? [(bLo + bHi) / 2, (bLo + bHi) / 2]);
            return withLines(bs, fall).map((b): [number, number] => [a * u[0] + b * w[0], a * u[1] + b * w[1]]);
          });
          // (where the shoulder rolls over onto the roof a step of a few millimetres in height is centimetres across the nose: a step is halved, on every line, wherever on any
          // line its two ends lie more than 2.5 cm apart on the flank)
          const onFlank = (q: [number, number]): V3 => flank(side, q[0], Math.min(q[1], topAt(q[0], grow, lift, foot)));
          for (let k = 0; k + 1 < (lines[0] as unknown[]).length; k++) {
            const long = lines.some((l) => {
              const q0 = l[k] as [number, number];
              const q1 = l[k + 1] as [number, number];
              return Math.hypot(q1[0] - q0[0], q1[1] - q0[1]) > 0.002 && Math.hypot(...sub(onFlank(q0), onFlank(q1))) > 0.025;
            });
            if (!long) continue;
            for (const l of lines) l.splice(k + 1, 0, [((l[k] as [number, number])[0] + (l[k + 1] as [number, number])[0]) / 2, ((l[k] as [number, number])[1] + (l[k + 1] as [number, number])[1]) / 2]);
            k--;
          }
          for (const line of lines) {
            grid.push(
              line.map(([s, y]) => {
                const yy = Math.min(y, topAt(s, grow, lift, foot));
                return lifted(side, s, yy, taperedLift(s, yy, grow, lift, foot));
              }),
            );
          }
        }
        // (at least eight rows, and as many more as keep them CLUSTER_ROW apart, so no chord of the layer dips into the shoulder's curve)
        const yLo = win.y0 - footGrow(grow);
        const rowCount = Math.max(rows, Math.ceil((topReach(grow, lift, foot) - yLo) / CLUSTER_ROW));
        // (the rim is the window's own outline pushed out by `grow` all round: the rows reach `grow` past each end and the edges `grow` out to each side; a kind's own `edge` adds
        // a row a bevel inside the foot and the top, and a column a bevel inside the front and back edges)
        const yHi = topReach(grow, lift, foot);
        const ys = drop ? [] : Array.from({ length: rowCount + 1 }, (_, q) => lerp(yLo, yHi, q / rowCount));
        if (cluster.edge && !drop) ys.splice(0, ys.length, ...withLines(ys, [yLo + bevel, yHi - topBevel]));
        for (const y of ys) {
          const f = (y - win.y0) / (win.y1 - win.y0);
          const sF = frontAt(y) - frontGrow(grow);
          const sB = lerp(win.sBack0, win.sBack1, f) + grow;
          // (the columns crowd toward the front edge, where the face turns into the cheek over a few centimetres: a chord across that bend would dip under the loft)
          const ss = Array.from({ length: cols + 1 }, (_, p) => lerp(sF, sB, colAt(p)));
          if (cluster.edge) ss.splice(0, ss.length, ...withLines(ss, [sF + bevel, sB - bevel]));
          grid.push(
            ss.map((s, j) => {
              // (with its own edge, every row but the top one stops a bevel under the top where the stop holds the top down, so the fall there is drawn too; not the front and
              // back columns, which are the outline and must come down to the foot)
              const cap = topAt(s, grow, lift, foot);
              const inner = j > 0 && j < ss.length - 1;
              const yy = Math.min(y, cluster.edge && y < yHi && inner ? cap - topBevel : cap);
              return lifted(side, s, yy, taperedLift(s, yy, grow, lift, foot));
            }),
          );
        }
        for (let i = 0; i < grid.length - 1; i++) {
          for (let j = 0; j < (grid[i] as unknown[]).length - 1; j++) {
            const a = (grid[i] as { p: V3; n: V3 }[])[j] as { p: V3; n: V3 };
            const b = (grid[i] as { p: V3; n: V3 }[])[j + 1] as { p: V3; n: V3 };
            const c = (grid[i + 1] as { p: V3; n: V3 }[])[j + 1] as { p: V3; n: V3 };
            const e = (grid[i + 1] as { p: V3; n: V3 }[])[j] as { p: V3; n: V3 };
            // (as a quad's two triangles, but leaving out one with two corners in one place: where the rows above the stop fold onto it, a quad's corners meet; its other two
            // edges are then one edge twice, so the outline is as it was)
            for (const t of [[a, b, c], [a, c, e]]) {
              const p = t.map((v) => world(v.p)) as [V3, V3, V3];
              if ([[0, 1], [1, 2], [2, 0]].some(([i, j]) => Math.hypot(...sub(p[i] as V3, p[j] as V3)) < 1e-7)) continue;
              detail.tri(p, t.map((v) => wn(v.n)) as [V3, V3, V3], col(colour));
            }
          }
        }
      };
      // The tangent plane at a point of the flank, `lift` off the surface: the point, the unit vector `d` along the window's slant (the way from the middle of its foot to the
      // middle of its top, seen on the surface), `e` across it, and the surface's outward normal `n`. The lenses are flat polygons in this plane.
      // CHANGED (round B14, the nose's fuller cheek): the plane's point is `lift` off the cheek's fuller skin (along the plain normal), but its directions are the plain section's
      // (without the cheek), so the lenses, their dark bodies and everything lit from them (the halos, the headlamp's beam) face exactly as they did before the cheek.
      const plainFlank = (side: number, s: number, y: number): V3 => [side * xAtY(plainHalf(s), y), y, tip + s];
      const slant: [number, number] = [(win.sFront1 + win.sBack1 - win.sFront0 - win.sBack0) / 2, win.y1 - win.y0];
      const plane = (side: number, s: number, y: number, lift: number): { c: V3; d: V3; e: V3; n: V3 } => {
        const n = flankNormal(side, s, y, true);
        const skin = flank(side, s, y);
        const here = { p: [skin[0] + n[0] * lift, skin[1] + n[1] * lift, skin[2] + n[2] * lift] as V3, n };
        const k = 0.05 / Math.hypot(slant[0], slant[1]);
        const p0 = plainFlank(side, Math.max(0, s - slant[0] * k), y - slant[1] * k);
        const p1 = plainFlank(side, s + slant[0] * k, y + slant[1] * k);
        const along = [0, 1, 2].map((i) => (p1[i] as number) - (p0[i] as number));
        const off = (along[0] as number) * here.n[0] + (along[1] as number) * here.n[1] + (along[2] as number) * here.n[2];
        const d = unit([(along[0] as number) - off * here.n[0], (along[1] as number) - off * here.n[1], (along[2] as number) - off * here.n[2]]);
        const e = unit([here.n[1] * d[2] - here.n[2] * d[1], here.n[2] * d[0] - here.n[0] * d[2], here.n[0] * d[1] - here.n[1] * d[0]]);
        return { c: here.p, d, e, n: here.n };
      };
      // such a plane turned `angle` radians about its point toward straight ahead (the nose's axis, out of the face), so a lens on a flank that faces mostly sideways still faces the track
      const turned = (f: { c: V3; d: V3; e: V3; n: V3 }, angle: number): { c: V3; d: V3; e: V3; n: V3 } => {
        if (!angle) return f;
        const ahead: V3 = [0, 0, -1];
        const k = unit([f.n[1] * ahead[2] - f.n[2] * ahead[1], f.n[2] * ahead[0] - f.n[0] * ahead[2], f.n[0] * ahead[1] - f.n[1] * ahead[0]]);
        const cos = Math.cos(angle);
        const sin = Math.sin(angle);
        const rot = (v: V3): V3 => {
          const kv = k[0] * v[0] + k[1] * v[1] + k[2] * v[2];
          const kx: V3 = [k[1] * v[2] - k[2] * v[1], k[2] * v[0] - k[0] * v[2], k[0] * v[1] - k[1] * v[0]];
          return [0, 1, 2].map((i) => (v[i] as number) * cos + (kx[i] as number) * sin + (k[i] as number) * kv * (1 - cos)) as V3;
        };
        return { c: f.c, d: rot(f.d), e: rot(f.e), n: rot(f.n) };
      };
      // an ellipse in such a plane: `sides` points, centred `du` along the slant and `dv` across it from the plane's point, semi-axes `a` along the slant and `b` across, the first point `turn` radians round
      const ellipse = (f: { c: V3; d: V3; e: V3 }, du: number, dv: number, a: number, b: number, sides: number, turn = 0): V3[] =>
        Array.from({ length: sides }, (_, k): V3 => {
          const t = turn + (2 * Math.PI * k) / sides;
          const u = du + Math.cos(t) * a;
          const v = dv + Math.sin(t) * b;
          return [f.c[0] + f.d[0] * u + f.e[0] * v, f.c[1] + f.d[1] * u + f.e[1] * v, f.c[2] + f.d[2] * u + f.e[2] * v];
        });
      // the marker array's seven cells: the middle one and six round it, a hexagon's width and a thin gap apart (the cell's corner radius is ARRAY_CELL of the disc's)
      // (a kind's own `rings`: the middle cell and every cell of the hexagonal lattice within that many steps of it, the lattice's step 2 cells, so the smaller cells still leave
      // 4 mm between them, and the cell's corner radius the disc's over (2 rings + 1.35), so the outermost corners stand 5 mm inside the disc)
      const rings = cluster.array.rings ?? 1;
      const cell = rings === 1 ? cluster.array.r * ARRAY_CELL : cluster.array.r / (2 * rings + 1.35);
      const step = rings === 1 ? 1.9 : 2;
      const cells: [number, number][] = [[0, 0], ...Array.from({ length: 6 }, (_, k): [number, number] => [Math.cos((Math.PI * k) / 3) * cell * step, Math.sin((Math.PI * k) / 3) * cell * step])];
      for (let q = -rings; q <= rings; q++) {
        for (let r = Math.max(-rings, -q - rings); r <= Math.min(rings, -q + rings); r++) {
          if (Math.max(Math.abs(q), Math.abs(r), Math.abs(q + r)) > 1) cells.push([(q + r / 2) * cell * step, ((r * Math.sqrt(3)) / 2) * cell * step]);
        }
      }
      // the headlamp's strip: its lenses in a row along the slant (each `pitch` from the next, centred `strip[k]` from the strip's middle), a little under their pitch long, so a gap shows between them
      const pitch = (2 * cluster.head.a) / cluster.head.cells;
      const strip = Array.from({ length: cluster.head.cells }, (_, k): number => (k + 0.5 - cluster.head.cells / 2) * pitch);
      for (const side of [-1, 1]) {
        if (cluster.rim) windowPatch(side, lifts.rim, cluster.rim.width, cluster.rim.colour);
        windowPatch(side, lifts.window, 0, win.colour);
        // the array: its dark disc, and the cells (marker lenses: white at the leading end, red at the trailing one) in it
        const base = turned(plane(side, cluster.array.s, cluster.array.y, lifts.array + (cluster.array.raise ?? 0)), cluster.array.tilt ?? 0);
        detail.fan(ellipse(base, 0, 0, cluster.array.r, cluster.array.r, cluster.array.sides ?? 14).map(world), wn(base.n), col(CLUSTER_ARRAY));
        const top = turned(plane(side, cluster.array.s, cluster.array.y, lifts.lens + (cluster.array.raise ?? 0)), cluster.array.tilt ?? 0);
        for (const [du, dv] of cells) lensFan('marker', ellipse(top, du, dv, cell, cell, 6, Math.PI / 6).map(world), wn(top.n));
        // the headlamp: a slim dark body along the slant, and the strip's lenses on it; and the marker the live layer finds it by
        const bar = plane(side, cluster.head.s, cluster.head.y, lifts.array);
        detail.fan(ellipse(bar, 0, 0, cluster.head.a + HEAD_BODY, cluster.head.b + HEAD_BODY, 20).map(world), wn(bar.n), col(CLUSTER_ARRAY));
        const head = plane(side, cluster.head.s, cluster.head.y, lifts.lens);
        for (const du of strip) lensFan('head', ellipse(head, du, 0, (pitch / 2) * HEAD_FILL, cluster.head.b, HEAD_SIDES).map(world), wn(head.n));
        const m = new THREE.Object3D();
        m.name = 'headlight';
        m.position.set(head.c[0], head.c[1], Z(head.c[2]));
        m.userData = { side: side > 0 ? 'right' : 'left' };
        group.add(m);
      }
    }
    const sw = spec.glass.side;
    // (a cab without a side window, the 387's, draws neither the window nor its swoosh)
    for (const side of [-1, 1]) {
      if (!sw) continue;
      // (the shoulder's facets sag a centimetre between rings, so the swoosh stands 12 mm off the loft, and the pane 4 mm proud of it)
      if (front.cabSideSurround !== undefined && sw.surround) sideWindow(side, sw.surround, detail, col(front.cabSideSurround), PANE_LIFT.swoosh);
      // the seal round the pane, the pane itself, and the sky's two matte bands over its upper rows
      const seal: FlankPatch = { sBack: sw.sBack + PANE_SEAL_ALONG, sBack1: sw.sBack1 === undefined ? undefined : sw.sBack1 + PANE_SEAL_ALONG, sFront0: sw.sFront0 - PANE_SEAL_ALONG, sFront1: sw.sFront1 - PANE_SEAL_ALONG, v0: sw.v0 - PANE_SEAL_ACROSS, v1: sw.v1 + PANE_SEAL_ACROSS };
      sideWindow(side, seal, detail, col(PANE_SEAL), PANE_LIFT.seal);
      sideWindow(side, sw, glass, null, PANE_LIFT.pane, { flat: true });
      sideWindow(side, sw, detail, col(PANE_SKY_HI), PANE_LIFT.sky, { rows: PANE_SKY_ROWS[0] });
      sideWindow(side, sw, detail, col(PANE_SKY_MID), PANE_LIFT.sky, { rows: PANE_SKY_ROWS[1] });
    }
  }
  // an end wall at every inner end of the body, and the gangway bellows and coupler in the gap beyond it
  const innerEnds: { ring: number; s: number; sign: 1 | -1 }[] = [];
  if (!car.cab) innerEnds.push({ ring: 0, s: tip, sign: -1 });
  innerEnds.push({ ring: R, s: bodyEnd, sign: 1 });
  for (const e of innerEnds) {
    capLoop(e.ring, e.sign);
    const zWall = Z(e.s);
    const zOut = Z(e.s + e.sign * END_GAP);
    const g = spec.gangway;
    const outline = (k: number): [number, number][] => {
      if (!g.footplate) return roundedRect(-g.width / 2 * k, (g.width / 2) * k, g.bottom + (g.height * (1 - k)) / 2, g.bottom + g.height - (g.height * (1 - k)) / 2, 0.3, 3);
      // Fold the sides and top, while the full-width lower hem stays level on the plate (no sawtooth floor opening).
      const half = g.width / 2 * k;
      const top = roundedRect(-half, half, g.bottom, g.bottom + g.height - g.height * (1 - k) / 2, 0.3, 3).slice(0, 8);
      return [...top, [-half, g.bottom], [half, g.bottom]];
    };
    const rs = bellowsRings(outline, 0, END_GAP, 1, 0.05);
    // the bellows are seated a hair outside the end wall, so no vertex of theirs lies in the wall's plane (the section of the body is that plane's)
    const zSeat = zWall + Math.sign(zOut - zWall) * BELLOWS_SEAT;
    const pts3: V3[][] = rs.map((r) => r.pts.map(([x, y]): V3 => [x, y, zSeat + (zOut - zSeat) * (r.z / END_GAP)]));
    const mid = (i: number): V3 => [0, g.bottom + g.height / 2, (pts3[i] as V3[])[0]![2]];
    const Nb = gridNormals(pts3, true, mid);
    const bellows = col(0x2a2c31);
    for (let i = 0; i + 1 < pts3.length; i++) {
      const row = pts3[i] as V3[];
      for (let j = 0; j < row.length; j++) {
        const j1 = (j + 1) % row.length;
        const a = row[j] as V3;
        const b = row[j1] as V3;
        const c2 = (pts3[i + 1] as V3[])[j1] as V3;
        const d = (pts3[i + 1] as V3[])[j] as V3;
        detail.quad([a, b, c2, d], [(Nb[i] as V3[])[j] as V3, (Nb[i] as V3[])[j1] as V3, (Nb[i + 1] as V3[])[j1] as V3, (Nb[i + 1] as V3[])[j] as V3], bellows);
      }
    }
    const marker = new THREE.Object3D();
    marker.name = 'gangway';
    marker.position.set(0, g.bottom + g.height / 2, (zWall + zOut) / 2);
    marker.userData = { end: e.sign > 0 ? (car.cab === 'rear' ? 'front' : 'rear') : 'front', width: g.width, height: g.height, depth: END_GAP };
    group.add(marker);
    if (g.footplate) detail.box(-g.width / 2, g.width / 2, g.footplate.bottom, g.bottom, Math.min(zWall, zOut), Math.max(zWall, zOut), col(g.footplate.colour));
    // the coupler: a barrel and head from the end wall, meeting its neighbour's in the middle of the gap
    couplerHalf(detail, zWall, (Math.sign(zOut - zWall) || 1) as 1 | -1, END_GAP, ASSUMED.couplerHeight, g.coupler);
    const cm = new THREE.Object3D();
    cm.name = 'coupler';
    cm.position.set(0, ASSUMED.couplerHeight, (zWall + zOut) / 2);
    cm.userData = { end: marker.userData.end, nose: false };
    group.add(cm);
  }

  // roof covers: grey fairings along the roof, split in short runs, left off over the pantograph
  const carFrom = car.cab === 'front' ? car.start + tip + noseLen + 0.4 : car.start + END_GAP + 0.6;
  const carTo = car.cab === 'rear' ? car.end - tip - noseLen - 0.4 : car.end - END_GAP - 0.6;
  const runs = Math.max(1, Math.ceil((carTo - carFrom) / 7.5));
  const gap = 0.8;
  const runLen = (carTo - carFrom - gap * (runs - 1)) / runs;
  let covers: [number, number][] = [];
  for (let k = 0; k < runs; k++) covers.push([carFrom + k * (runLen + gap), carFrom + k * (runLen + gap) + runLen]);
  // a pantograph car's roof equipment lies on the side of the pantograph toward the car's own nose (a rear cab car is turned about); the covers keep out of it and the pantograph
  const kitDir: 1 | -1 = car.cab === 'rear' ? 1 : -1;
  if (car.pantograph && spec.roofKit) {
    const [k0, k1] = roofKitSpan(spec.roofKit.style, car.pantograph[0], car.pantograph[1], kitDir);
    covers = without(covers, k0, k1);
    roofKit(detail, { style: spec.roofKit.style, p0: car.pantograph[0], p1: car.pantograph[1], dir: kitDir, crown: spec.crown, height: spec.roofKit.height });
  } else if (car.pantograph) covers = without(covers, car.pantograph[0] - 0.35, car.pantograph[1] + 0.35);
  // an Electrostar's roof: hatch rows let into it (ROOF_HATCHES), the high casing at the kit's end of a pantograph car's well the only cover, and the well a deck
  if (spec.roofHatches) {
    const style = spec.roofHatches.style;
    const well = car.pantograph && spec.roofKit ? roofKitSpan(spec.roofKit.style, car.pantograph[0], car.pantograph[1], kitDir) : null;
    const plan = roofPlan(style, carFrom, carTo, well, kitDir);
    if (plan.deck) pantographDeck(detail, { style, k0: plan.deck[0], k1: plan.deck[1], crown: spec.crown });
    covers = plan.casing ? [plan.casing] : [];
    for (const zc of plan.rows) roofHatch(detail, { style, zc, crown: spec.crown, side: car.cab === 'rear' ? -1 : 1 });
  }
  // a Desiro City's roof: smooth between its two ends, a module at each (ROOF_ENDS): at a joint, from the car's end gap; at a nose, from just behind the nose, where the covers would have begun (the cab car's
  // roof behind its dark front, 700155 and 700019)
  if (spec.roofEnds) {
    covers = [];
    const style = spec.roofEnds.style;
    const side = car.cab === 'rear' ? -1 : 1;
    roofEnd(detail, { style, zEnd: car.cab === 'front' ? carFrom : car.start + END_GAP, inward: 1, crown: spec.crown, side });
    roofEnd(detail, { style, zEnd: car.cab === 'rear' ? carTo : car.end - END_GAP, inward: -1, crown: spec.crown, side });
  }
  const coverColour = col(spec.coverStyle?.colour ?? 0xb4b8be);
  const ridges = spec.coverStyle?.ridges;
  for (const [z0, z1] of covers) {
    if (z1 - z0 < 0.8) continue;
    const yb = spec.crown - 0.04;
    const yt = spec.crown + spec.coverHeight;
    const bw = spec.coverBw;
    const tw = spec.coverTw;
    const ez = 0.3;
    const lo: V3[] = [[-bw, yb, z0], [bw, yb, z0], [bw, yb, z1], [-bw, yb, z1]];
    const hi: V3[] = [[-tw, yt, z0 + ez], [tw, yt, z0 + ez], [tw, yt, z1 - ez], [-tw, yt, z1 - ez]];
    const mean8: V3 = [0, (yb + yt) / 2, (z0 + z1) / 2];
    const f = (a: V3, b: V3, c3: V3, d: V3): void => detail.face([a, b, c3, d], mean8, coverColour);
    f(hi[0] as V3, hi[1] as V3, hi[2] as V3, hi[3] as V3);
    for (let k = 0; k < 4; k++) f(lo[k] as V3, lo[(k + 1) % 4] as V3, hi[(k + 1) % 4] as V3, hi[k] as V3);
    // a louvred hatch: ridges across its top, as many on the pitch as fit between its ends (less the margin), centred, and stood off the top by the lift
    if (ridges) {
      const room = z1 - z0 - 2 * ez - 2 * ridges.margin - ridges.width;
      const n = Math.floor(room / ridges.pitch + 1e-9) + 1;
      const yr = yt + ridges.lift;
      const up: V3 = [0, 1, 0];
      const xr = tw - ridges.margin;
      for (let k = 0; k < n; k++) {
        const zc = (z0 + z1) / 2 + (k - (n - 1) / 2) * ridges.pitch;
        detail.quad([[-xr, yr, zc - ridges.width / 2], [xr, yr, zc - ridges.width / 2], [xr, yr, zc + ridges.width / 2], [-xr, yr, zc + ridges.width / 2]], [up, up, up, up], col(ridges.colour));
      }
    }
  }

  // skirts between the bogie cut-outs, and the dark underframe seen through the cut-outs
  const noseZone: [number, number] | null = car.cab === 'front' ? [car.start, car.start + tip + noseLen] : car.cab === 'rear' ? [car.end - tip - noseLen, car.end] : null;
  let free: [number, number][] = [[car.start + END_GAP + 0.1, car.end - END_GAP - 0.1]];
  if (noseZone) free = without(free, noseZone[0], noseZone[1]);
  const underframe = free.map((s) => [...s] as [number, number]);
  for (const z of car.bogies) free = without(free, z - spec.cutout, z + spec.cutout);
  // (a shallow valance, as a diesel unit has, leaves less than 0.17 m between its foot and the floor: the slab then stops at the floor)
  const slabBottom = Math.min(spec.skirtBottom + 0.17, spec.floor - 0.01);
  for (const [z0, z1] of underframe) detail.box(-spec.underframe, spec.underframe, slabBottom, spec.floor + 0.05, z0, z1, col(def.skirt), '+y');
  // the skirts: thin panels leaning in from the body's lowest corner (a flush box under a lower edge that tucks in read as a block standing proud of the body)
  const skirts = skirtColours(def, spec);
  const edge = (sec.half[0] as [number, number])[0];
  for (const [s0, s1] of free) {
    for (const [z0, z1] of skirtSplit(s0, s1, spec.skirt.boxes)) {
      for (const sx of [-1, 1] as const) skirtPanel(detail, { side: sx, z0, z1, edge, floor: spec.floor, bottom: spec.skirtBottom, colour: col(skirts.panel), vent: skirts.vent === null ? null : col(skirts.vent), hem: skirts.hem === null ? null : col(skirts.hem), hatch: skirts.hatchSeam === null || skirts.hatchFace === null ? null : { rim: col(skirts.hatchSeam), face: col(skirts.hatchFace) }, rake: spec.skirt.boxes?.rake });
    }
  }
  // a diesel unit's tank, cooler, engine, transmission and batteries hang under the floor between the bogies, in plain sight below the valance, a dark hanger across each gap
  const pods = underfloorBlocks(car, spec);
  for (const b of pods) underfloorPod(detail, b);
  pods.forEach((b, i) => {
    const next = pods[i + 1];
    if (next) podHanger(detail, b, next);
  });

  // doors: a dark frame, the leaf (or two leaves), and a window in each leaf; one marker per opening
  const frameC = col(0x24272b);
  // a livery may colour one door of a car apart from the rest (Grand Central: the cab-end door of a driving car is the body's black, round 8); a crew door wears the car's own
  const leafOf = (di: number, crew: boolean): THREE.Color => col(def.doorFor ? def.doorFor(carInfo, crew ? undefined : di) : def.door);
  const paneC = col(def.window);
  const [dy0, dy1] = spec.doorY;
  // the passenger doors, then the narrow crew doors (a single leaf with a small window, whatever the passenger doors have)
  const openings = [
    ...plan.doors.map((s, di) => ({ s, di, dw: spec.doorWidth, crew: false })),
    ...(plan.crewDoors ?? []).map((d, di) => ({ s: d.s, di, dw: d.width, crew: true })),
  ];
  openings.forEach(({ s, di, dw, crew }) => {
    const z = Z(s);
    for (const sx of [-1, 1]) {
      const side = sx > 0 ? 'right' : 'left';
      const x = (a: number): number => sx * a;
      const lo = (a: number, b: number): [number, number] => [Math.min(x(a), x(b)), Math.max(x(a), x(b))];
      const [fx0, fx1] = lo(W - 0.005, half - DOOR_RELIEF / 2);
      const frameTop = spec.doorFrameTop ?? dy1 + 0.04;
      const recess = crew ? undefined : spec.doorRecess;
      // the leaf's outer face, and the faces that stand on it (the band, the glass's seal, the glass), each as far out from the car's middle
      let leafFace = half - 0.004;
      if (recess) {
        // round 11: a raised frame ring, the dark seam inside it, the leaf set back in the opening
        const frameFace = half - 0.002;
        leafFace = frameFace - recess.depth;
        const [rx0, rx1] = lo(W - 0.005, frameFace);
        const sideSeam = recess.sideSeam ?? recess.seam;
        const zi0 = z - dw / 2 - sideSeam;
        const zi1 = z + dw / 2 + sideSeam;
        const yi0 = dy0 - recess.seam;
        const yi1 = dy1 + recess.seam;
        detail.box(rx0, rx1, dy0 - 0.05, frameTop, z - dw / 2 - 0.05, zi0, frameC);
        detail.box(rx0, rx1, dy0 - 0.05, frameTop, zi1, z + dw / 2 + 0.05, frameC);
        detail.box(rx0, rx1, yi1, frameTop, zi0, zi1, frameC);
        detail.box(rx0, rx1, dy0 - 0.05, yi0, zi0, zi1, frameC);
        const [gx0, gx1] = lo(W - 0.005, leafFace - 0.004);
        detail.box(gx0, gx1, yi0, yi1, zi0, zi1, col(recess.seamColour));
      } else detail.box(fx0, fx1, dy0 - 0.05, frameTop, z - dw / 2 - 0.05, z + dw / 2 + 0.05, frameC);
      // a step under the leaf, a hair wider than the frame (the Class 180's, round 10)
      if (spec.doorStep && !crew) {
        const [sx0, sx1] = lo(W - 0.005, half + spec.doorStep.out);
        detail.box(sx0, sx1, spec.doorStep.y[0], spec.doorStep.y[1], z - dw / 2 - 0.08, z + dw / 2 + 0.08, col(spec.doorStep.colour));
      }
      const [lx0, lx1] = lo(W - 0.005, half - 0.004);
      const [px0, px1] = lo(W - 0.005, half);
      const leafC = leafOf(di, crew);
      // a livery's waist band carried across a passenger leaf (Grand Central: the black cab-end door, round 9; the LNER: every passenger door), in the side's own colour there (a
      // through car's is its texture's last column, as its side is painted), a hair proud of the leaf
      const doorBand = (face: number): void => {
        if (!def.doorBand?.(carInfo, di)) return;
        const [by0, by1] = def.stripeY ?? BAND_Y;
        const [bx0, bx1] = lo(W - 0.005, face + 0.001);
        const paintS = Math.min(TEX_SPAN - 1e-6, car.cab ? s : TEX_SPAN);
        detail.box(bx0, bx1, by0, by1, z - dw / 2, z + dw / 2, col(sideColourAt(def, spec.nose.length, paintS, (by0 + by1) / 2)));
      };
      if (crew) {
        detail.box(lx0, lx1, dy0, dy1, z - dw / 2, z + dw / 2, leafC);
        detail.box(px0, px1, dy1 - 0.85, dy1 - 0.25, z - 0.12, z + 0.12, paneC);
      } else if (spec.doorLeaves === 1 && spec.doorGlass) {
        // the family's own pane: rounded, in a seal (dark, unless the family says) standing between the leaf and the glass
        const { half: gh, y: [gy0, gy1], radius, seal } = spec.doorGlass;
        const [ex0, ex1] = lo(W - 0.005, leafFace);
        detail.box(ex0, ex1, dy0, dy1, z - dw / 2, z + dw / 2, leafC);
        doorBand(leafFace);
        detail.prismX(roundedRect(z - gh - DOOR_GLASS_SEAL, z + gh + DOOR_GLASS_SEAL, gy0 - DOOR_GLASS_SEAL, gy1 + DOOR_GLASS_SEAL, radius + DOOR_GLASS_SEAL, 3), sx * (W - 0.005), sx * (leafFace + 0.002), col(seal ?? 0x0d0e10));
        detail.prismX(roundedRect(z - gh, z + gh, gy0, gy1, radius, 3), sx * (W - 0.005), sx * (leafFace + 0.004), paneC, false);
      } else if (spec.doorLeaves === 1) {
        detail.box(lx0, lx1, dy0, dy1, z - dw / 2, z + dw / 2, leafC);
        doorBand(half - 0.004);
        detail.box(px0, px1, dy1 - 0.91, dy1 - 0.21, z - 0.27, z + 0.27, paneC);
      } else {
        // two sliding leaves with a seam between them, each with its own window
        const leaf = (dw - 0.04) / 2;
        for (const k of [-1, 1]) {
          const zc = z + (k * (leaf + 0.04)) / 2;
          detail.box(lx0, lx1, dy0, dy1, zc - leaf / 2, zc + leaf / 2, leafC);
          detail.box(px0, px1, dy1 - 0.95, dy1 - 0.18, zc - leaf * 0.34, zc + leaf * 0.34, paneC);
        }
      }
      const marker = new THREE.Object3D();
      marker.name = crew ? 'crew-door' : 'door';
      marker.position.set(x(half), (dy0 + dy1) / 2, z);
      marker.userData = { side, index: di, width: dw, height: dy1 - dy0 };
      group.add(marker);
    }
  });

  // passenger windows: a dark gasket, the glass, and a pale reflection along its top
  const [wy0, wy1] = spec.windowY;
  const gasket = col(0x0d0e10);
  const sky = col(blend(def.window, 0xa9bdd6, 0.3));
  const corner = spec.windowCorner ?? 0.08;
  for (const [s0, s1] of plan.windows) {
    const za = Math.min(Z(s0), Z(s1));
    const zb = Math.max(Z(s0), Z(s1));
    for (const sx of [-1, 1]) {
      const outer = (rel: number): number => sx * (half - rel);
      detail.prismX(roundedRect(za - 0.03, zb + 0.03, wy0 - 0.03, wy1 + 0.03, corner + 0.02, 2), sx * (W - 0.005), outer(0.016), gasket);
      detail.emit = 1; // the glass of a passenger window is lit warm after dark (train-geom.ts `trainNight`)
      detail.prismX(roundedRect(za, zb, wy0, wy1, corner, 2), sx * (W - 0.005), outer(0.012), paneC, false);
      detail.emit = 0;
      detail.prismX(roundedRect(za + 0.04, zb - 0.04, wy1 - 0.26, wy1 - 0.03, 0.05, 2), outer(0.0125), outer(0.0115), sky, false);
    }
  }

  // decals: lettering and solid patches, laid on each side so the words read left to right from outside
  for (const item of def.decals(carInfo)) pushDecal(decals, item, W, Z, dir, plan);
  // `plan` is only used to keep the door list in one place
  void BAND_Y;

  // one shell material per livery and family: a through car reads only the texture's last column, so the nose length does not matter to it
  const shellMesh = new THREE.Mesh(shell.build(), shellMaterialFor(ctx.kind, spec.nose.length));
  shellMesh.name = 'body-shell';
  const detailMesh = new THREE.Mesh(detail.build(), plain());
  detailMesh.name = 'body-detail';
  if (car.cab) detailMesh.userData.lamps = { end: car.cab, interior: interiorCab, lenses: lampLenses } satisfies LampRecord;
  const nearMeshes: THREE.Object3D[] = [shellMesh, detailMesh];
  if (decals.pos.length) {
    const m = new THREE.Mesh(decals.build(), decalMaterial());
    m.name = 'livery-decals';
    nearMeshes.push(m);
  }
  if (glass.pos.length) {
    const m = new THREE.Mesh(glass.build(), glassMaterial());
    m.name = 'cab-glass';
    nearMeshes.push(m);
  }
  const farBodyAt = (t: number): number => {
    const zWorld = car.start + t * car.length;
    const s = car.cab === 'rear' ? car.end - zWorld : zWorld - car.start;
    return sideColourAt(def, spec.nose.length, Math.max(0, s), 1.55);
  };
  const farCabFace = car.cab
    ? (isLner(ctx.kind) ? LNER_YELLOW : def.noseTop ?? farBodyAt(car.cab === 'front' ? 0.05 : 0.95))
    : undefined;
  attachCarBodyLod(group, nearMeshes, {
    start: car.start,
    end: car.end,
    endGap: END_GAP,
    half: W,
    floor: spec.floor,
    crown: spec.crown,
    cab: car.cab,
    noseLength: spec.nose.length,
    interiorCab,
    skirt: def.skirt,
    lower: farBodyAt(0.5),
    upper: sideColourAt(def, spec.nose.length, car.length * 0.5, (WINDOW_Y[0] + WINDOW_Y[1]) / 2),
    roof: def.roof,
    cabFace: farCabFace,
    zStops: [
      { t0: 0, t1: 0.25, colour: farBodyAt(0.12) },
      { t0: 0.25, t1: 0.75, colour: farBodyAt(0.5) },
      { t0: 0.75, t1: 1, colour: farBodyAt(0.88) },
    ],
    windowBand: {
      y0: WINDOW_Y[0],
      y1: WINDOW_Y[1],
      colour: def.window,
      emit: 1,
    },
  });

  const fig = spec.family === 'at300' ? null : EMU_FIGURES[spec.family as EmuFamily];
  car.bogies.forEach((z, k) => {
    const radius = fig ? fig.wheelDiameter.value / 2 : FIGURES.wheelDiameter.value / 2;
    const motor = (car.motor as readonly boolean[])[k] as boolean;
    const wheelbase = fig ? (motor ? fig.wheelbaseMotor.value : fig.wheelbaseTrailer.value) : FIGURES.bogieWheelbase.value;
    const b = buildBogie({ radius, wheelbase, track: FIGURES.gauge.value, motor, diesel: spec.family === 'adelante', style: BOGIE_STYLE[spec.family], leads: isLner(ctx.kind) });
    b.name = `bogie-${car.index}-${k}`;
    b.position.set(0, 0, z);
    group.add(b);
  });
  if (car.pantograph) {
    const len = fig?.pantographLength?.value ?? FIGURES.pantographLength.value;
    const p = buildPantograph(len, spec.pantographTop, isLner(ctx.kind));
    p.position.set(0, spec.crown, (car.pantograph[0] + car.pantograph[1]) / 2);
    group.add(p);
  }
  return group;
}

/** Mix two colours, `t` of the second. */
function blend(a: number, b: number, t: number): number {
  const ch = (n: number, sh: number): number => (n >> sh) & 255;
  const m = (sh: number): number => Math.round(lerp(ch(a, sh), ch(b, sh), t));
  return (m(16) << 16) | (m(8) << 8) | m(0);
}

/** The pale grey an Azuma's underfloor covers tend to (a livery's skirt colour is blended toward it by the family's `skirt.light`). Read off photographs, not published. */
export const SKIRT_PALE = 0xb4b8be;
/** How far the louvres are darkened from the livery's skirt colour, and (a good deal further) the notches of the covers' hem. */
const SKIRT_VENT_DARK = 0.45;
const SKIRT_HEM_DARK = 0.7;
/** An equipment box's hatch: the dark seam round it is its box's colour darkened this far, and its face is lightened this far (toward white). */
const SKIRT_HATCH_SEAM_DARK = 0.45;
const SKIRT_HATCH_FACE_LIGHT = 0.12;
/**
 * The colours a body's side skirts wear for a livery: the covers (the livery's skirt colour paled by the family's `skirt.light`), their louvres and their hem, and the dark seam and
 * lighter face of an equipment box's access hatch (each null where the family has none). The underframe slab seen through the bogie cut-outs stays the livery's skirt colour.
 */
export function skirtColours(def: Pick<TrainLivery, 'skirt'>, spec: Pick<BodySpec, 'skirt'>): { panel: number; vent: number | null; hem: number | null; hatchSeam: number | null; hatchFace: number | null } {
  const panel = blend(def.skirt, SKIRT_PALE, spec.skirt.light);
  return {
    panel,
    vent: spec.skirt.vents ? blend(def.skirt, 0x000000, SKIRT_VENT_DARK) : null,
    hem: spec.skirt.hem === true ? blend(def.skirt, 0x000000, SKIRT_HEM_DARK) : null,
    hatchSeam: spec.skirt.hatches === true ? blend(panel, 0x000000, SKIRT_HATCH_SEAM_DARK) : null,
    hatchFace: spec.skirt.hatches === true ? blend(panel, 0xffffff, SKIRT_HATCH_FACE_LIGHT) : null,
  };
}

/**
 * One decal on both sides of the car. `s` is along the car from its cab end (cab car) or start; the shell stands at
 * x = +-W, and the decal a few millimetres out from it. Words are laid so they read left to right from outside:
 * on the left side (x < 0) the viewer's right is +z, on the right side it is -z.
 */
function pushDecal(soup: Soup, item: DecalItem, W: number, Z: (s: number) => number, dir: number, _plan: CarPlan): void {
  const [s0, y0, s1raw, y1] = item.rect;
  const em = y1 - y0;
  const s1 = item.text ? s0 + textEms(item.text) * em : s1raw;
  const skew = item.skew ?? 0;
  const a = atlasRect(item.text);
  const c = col(item.colour);
  for (const sx of [-1, 1]) {
    const x = sx * (W + 0.004);
    // corners in car-s, bottom then top; the top row is shifted by the skew
    const pts: [number, number, number][] = [[s0, y0, 0], [s1, y0, 1], [s1 + skew, y1, 1], [s0 + skew, y1, 0]];
    const verts = pts.map(([s, y]): V3 => [x, y, Z(s)]);
    // texture u runs with the lettering; it increases toward the viewer's right
    const rightIsPlusZ = sx < 0;
    const uvs = pts.map(([, y, t], k): [number, number] => {
      const alongZ = (dir > 0 ? t : 1 - t) * (rightIsPlusZ ? 1 : -1) + (rightIsPlusZ ? 0 : 1);
      void k;
      return [lerp(a.u0, a.u1, alongZ), y === y0 ? a.v0 : a.v1];
    }) as [[number, number], [number, number], [number, number], [number, number]];
    const n: V3 = [sx, 0, 0];
    soup.quad(verts as [V3, V3, V3, V3], [n, n, n, n], c, uvs);
  }
}

// --- the train ---------------------------------------------------------------------------------

/** The cab front's finish for a kind: its family's own with the kind's overrides laid over it. For tests and the dev page. */
export const frontOf = (kind: TrainKind): Readonly<FrontSpec> => ({ ...BODIES[trainLayout(kind).spec.family].front, ...FRONT_OVERRIDES[kind] });

export function buildTrain(kind: TrainKind): THREE.Group {
  const layout = trainLayout(kind);
  const spec = BODIES[layout.spec.family];
  const def = liveryFor(kind);
  const front: FrontSpec = frontOf(kind);
  const root = new THREE.Group();
  root.name = `train-${kind}`;
  root.userData = { kind, length: layout.length, cars: layout.cars.length, family: layout.spec.family, lampState: { ...SERVICE_LAMPS } };
  for (const car of layout.cars) root.add(buildCar(car, { spec, front, def, kind, layout }));
  return root;
}

/** Stand a built train nose-in at a buffer stop, body along the shed's tracks to the north. Returns the nose in world metres. */
export function standTrain(group: THREE.Group, shed: Pick<ShedLayout, 'heading'>, stop: { x: number; z: number }, noseGap: number): [number, number, number] {
  const pose = standingTrainPose(shed, stop, noseGap);
  group.position.set(pose.nose[0], 0, pose.nose[1]);
  group.rotation.y = pose.rotationY;
  group.updateMatrixWorld(true);
  return [pose.nose[0], 0, pose.nose[1]];
}

/** The body spec of a family, for tests and the dev page. */
export const bodySpec = (family: Family): Readonly<BodySpec> => BODIES[family];
