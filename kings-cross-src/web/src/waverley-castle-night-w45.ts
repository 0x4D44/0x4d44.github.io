// Waverley wave 45, Castle night (C1, C6 by night; both 6e336ca8 city baselines, wv-castle-from-princes-st at 22:00). Night has no
// reference photos: the aim is the real floodlit Castle, its walls lit warm from floods at their feet, the rock darker beneath, some
// windows of the ranges lit. Every block is added to a program only after dark (hasNight), so the day programs keep their bytes; each
// works on the castle wash alone (the emission the wash added, between its begin and end marks), so nothing else on these meshes moves.
// One call in waverley-night.ts (nightW45Castle). Nothing here is Network Rail data.
import * as THREE from 'three';
import { afterMark, W43_CASTLE } from './waverley-night-w43.ts';
import { FACADE_GLASS } from './materials.ts';
import type { LampKind, LampSpot } from '../../core/streetlights.ts';

const f = (v: number) => v.toFixed(3), v2 = (p: readonly number[]) => `vec2( ${f(p[0]!)}, ${f(p[1]!)} )`, v3 = (p: readonly number[]) => `vec3( ${p.map(f).join(', ')} )`;

/** 1. The wall flood (both baselines: "a near-uniform cream band", x 515-1098, y 360-415; MEASURED on BASE: the north curtain's 20 px
 *  means along y 400 run 100-172, a 15 m ripple, median 79 over the band). The Castle's floods stand on the rock at the walls' feet:
 *  `lamps` (x, y, z world m) about 6 m out from the wall's face and 1 m under its foot (MEASURED, Node raycast from the castle eye down
 *  each screen column to the lowest wall face: the Half Moon battery and Forewall feet 74-81 m, the north curtain's 60-66 m), 20-27 m
 *  apart, each its own `power`. On the monuments' upright faces in the wash's box over `from` m, the wash (w43's even ripple taken back
 *  out) becomes `lo` plus `gain` times the floods' sum: each flood falls as a lamp does (h^3 / (h^2 + r^2)^1.5 with `h` m), r measured
 *  with the height scaled by `rise` (a flood's beam is aimed up the wall, so it reaches the coping but spreads little along it), and lights
 *  a face by how squarely it faces the flood (to the power `face`), so a battery's curve and a tower's returns take light and shade.
 *  ASSUMED positions, strengths and shape; the scene's own rounding at the wall's top (CASTLE_NIGHT_WALLS) still applies. */
export const W45_WALL = {
  lamps: [
    [-548.6, 78, 365.4], [-575.2, 78.3, 342.3], [-606.6, 78.6, 335.0],
    [-620.8, 62.8, 301.6], [-656.3, 62.4, 294.8], [-690.5, 61, 293.1], [-718.4, 61.4, 295.6],
  ] as readonly (readonly [number, number, number])[],
  /** Pass 3 (landing scorer, p2: hairline dark seams at the brightest pools, x 526, 601, 838, 966, 1062, 74 against 166: the walls'
   *  narrow joint faces turned from a flood fell to nothing under the old facing term, max(0, n.l)^.5): a face keeps `face` of a
   *  flood's light however it is turned, and takes the rest by n.l, so returns still shade but no joint goes dark. */
  power: [1, .8, 1.1, 1.05, .85, 1.15, .95] as readonly number[],
  h: 7, rise: .35, face: .6, lo: .25, gain: 4.3,
} as const;
/** 2. The rock (both baselines: "the crag is floodlit almost as bright as the walls", x 480-1170, y 385-515; MEASURED on BASE: crag
 *  p95 129 against the curtain's 172 peaks): on the rock's meshes the wash takes `keep` of itself, plus `pool` times the same floods'
 *  sum (the rock at each flood's foot catches its spill), so the crest is darker than the walls over it and pooled under the floods,
 *  and the wash's existing fall down the face (CASTLE_NIGHT_ROCK) keeps its shape. ASSUMED. Own capture c1: at .42 (walls' gain 3.9)
 *  the view's mean fell 14.42 to 13.43 (crag median 25 to 14, band mean 78 to 70), so .5 and 4.3. Pass 2 (landing scorer, c4: the rock
 *  "cuts off" at the wall foot): over `top` m (world y, the crest under the walls: the north curtain's feet 60-66 m, MEASURED) the rock
 *  takes `up` more of its wash, an up-light blending it into the wall foot; still capped at BASE's wash. */
export const W45_ROCK = { names: ['waverley-castle-crag', 'waverley-crag-scrub', 'waverley-ground-cover'] as readonly string[], keep: .5, pool: 1.2, up: .3, top: [57, 65] as const } as const;
/** 3. The ranges (both baselines: "unlit cool grey", x 860-1060, y 352-388, "an even window grid"): on the building walls inside the
 *  wash's box over `from` m (the Castle's ranges; the town's walls lie outside it), a room's window is lit by its own hash on `share` of
 *  them, some storeys fuller than others (`floor`: a storey's share moves by up to this), each room its own warmth between `warm[0]`
 *  and `warm[1]` and brightness `gain` times 0.55-1.0, in the sash glass's own rectangle (FACADE_GLASS.stone, the day map's window).
 *  ASSUMED shares and colours (tungsten rooms; a few in the Castle's offices and flats burn at 22:00). Pass 3 (landing scorer, p2: from
 *  the Calton panorama the windows read near-white and cool, (215,206,190)): about 2700 K (`warm`, linear; a peak near (220,170,110)
 *  on screen), `gain` .5 to .42, and from `far[0]` to `far[1]` m off the eye they dim to `far[2]` of themselves. */
export const W45_RANGES = { share: .34, floor: .18, gain: .42, warm: [[1, .54, .22], [1, .62, .3]] as const, from: 64, far: [500, 1300, .3] as const } as const;

const box = () => { const b = W43_CASTLE.box; return `vStationLampWorld.x > ${f(b[0])} && vStationLampWorld.x < ${f(b[1])} && vStationLampWorld.z > ${f(b[2])} && vStationLampWorld.z < ${f(b[3])}`; };
/** The floods' summed light at world point `p` with unit normal `n` (GLSL expression body). */
function floodsGlsl(): string {
  const W = W45_WALL;
  return `float w45Floods( vec3 p, vec3 n ) {
  float s = 0.0;
${W.lamps.map((l, i) => `  vec3 d${i} = ${v3(l)} - p;
  s += ${f(W.power[i]!)} * ${f(W.h ** 3)} / pow( ${f(W.h * W.h)} + dot( d${i}.xz, d${i}.xz ) + ${f(W.rise)} * d${i}.y * d${i}.y, 1.5 ) * ( ${f(W.face)} + ${f(1 - W.face)} * max( 0.0, dot( n, normalize( d${i} ) ) ) );`).join('\n')}
  return s;
}`;
}
/** The monuments' block: w43's ripple divided back out (the same formula, after its grade), then the floods. */
export function wallGlsl(): string {
  const W = W45_WALL, C = W43_CASTLE;
  return `
// w45-castle-wall-begin
if ( uStationLampLevel > 0.0 && ${box()} && vStationLampWorld.y > ${f(C.from)} ) {
  float w45Ripple = mix( ${f(C.lo)}, ${f(C.hi)}, 0.5 + 0.5 * cos( 6.2832 * ( vStationLampWorld.x + 0.35 * vStationLampWorld.z ) / ${f(C.spacing)} ) );
  vec3 w45N = normalize( vStationLampNormal );
  float w45Up = 1.0 - smoothstep( 0.5, 0.8, abs( w45N.y ) );
  float w45G = mix( 1.0, ( ${f(W.lo)} + ${f(W.gain)} * w45Floods( vStationLampWorld, w45N ) ) / w45Ripple, w45Up );
  totalEmissiveRadiance = w45Pre + max( vec3( 0.0 ), totalEmissiveRadiance - w45Pre ) * w45G;
}
// w45-castle-wall-end`;
}
export function rockGlsl(): string {
  const R = W45_ROCK;
  return `
// w45-castle-rock-begin
if ( uStationLampLevel > 0.0 ) {
  float w45R = ${f(R.keep)} + ${f(R.pool)} * w45Floods( vStationLampWorld, normalize( vStationLampNormal ) ) + ${f(R.up)} * smoothstep( ${f(R.top[0])}, ${f(R.top[1])}, vStationLampWorld.y );
  totalEmissiveRadiance = w45Pre + max( vec3( 0.0 ), totalEmissiveRadiance - w45Pre ) * min( w45R, 1.0 );
}
// w45-castle-rock-end`;
}
export function rangesGlsl(): string {
  const R = W45_RANGES, g = FACADE_GLASS.stone;
  return `
// w45-castle-ranges-begin
#if defined( WALL_WIN ) && defined( USE_MAP )
if ( uStationLampLevel > 0.0 && ${box()} && vStationLampWorld.y > ${f(R.from)} && abs( normalize( vStationLampNormal ).y ) < 0.3 ) {
  vec2 w45C = vMapUv * WALL_TILE;
#ifdef WALL_SHIFT
  w45C += WALL_SHIFT;
#endif
  vec2 w45Cell = floor( w45C );
  vec2 w45F = w45C - w45Cell;
  vec2 w45W = max( fwidth( w45C ), vec2( 1e-4 ) );
  float w45Seed = floor( vStationLampWorld.x / 9.0 ) * 0.37 + floor( vStationLampWorld.z / 9.0 ) * 0.61;
  float w45H = fract( sin( dot( w45Cell + w45Seed, vec2( 12.9898, 78.233 ) ) ) * 43758.5453 );
  float w45Floor = fract( sin( w45Cell.y * 7.13 + w45Seed * 3.1 ) * 9137.77 );
  float w45On = step( w45H, ${f(R.share)} + ${f(R.floor)} * ( w45Floor - 0.5 ) * 2.0 );
  float w45K = fract( w45H * 17.31 );
  vec2 w45A = smoothstep( vec2( ${f(g[0])}, ${f(g[2])} ) - 0.5 * w45W, vec2( ${f(g[0])}, ${f(g[2])} ) + 0.5 * w45W, w45F )
    * ( 1.0 - smoothstep( vec2( ${f(g[1])}, ${f(g[3])} ) - 0.5 * w45W, vec2( ${f(g[1])}, ${f(g[3])} ) + 0.5 * w45W, w45F ) );
  totalEmissiveRadiance += uStationLampLevel * w45On * w45A.x * w45A.y * ${f(R.gain)} * ( 0.55 + 0.45 * fract( w45K * 5.7 ) ) * mix( 1.0, ${f(R.far[2])}, smoothstep( ${f(R.far[0])}, ${f(R.far[1])}, length( vViewPosition ) ) ) * mix( ${v3(R.warm[0])}, ${v3(R.warm[1])}, w45K );
}
#endif
// w45-castle-ranges-end`;
}

/** Each program's edit: a snapshot of the emission where the wash begins, the block after the wash (for the monuments, after w43's grade). */
export function monumentsNightW45(src: string): string {
  return afterMark(afterMark(src, '// castle-wash-begin', 'vec3 w45Pre = totalEmissiveRadiance;'), '// w43-castle-end', wallGlsl());
}
export const rockNightW45 = (src: string) => afterMark(afterMark(src, '// castle-wash-begin', 'vec3 w45Pre = totalEmissiveRadiance;'), '// castle-wash-end', rockGlsl());
export function scottPoolsGlsl(): string {
  const L = W45_SCOTT_LAMPS, P = L.pool;
  return `
// w45-scott-pools-begin
if ( uStationLampLevel > 0.0 ) {
  float spNear = 1.0 - smoothstep( ${f(P.near[0])}, ${f(P.near[1])}, length( cameraPosition.xz - ${v2(L.at[1]!)} ) );
  float spL = 0.0;
${L.to.map((p, i) => `  vec2 spQ${i} = vStationLampWorld.xz - ${v2(p)}; spL += ${f(P.power[i]!)} * ${f(P.h ** 3)} / pow( ${f(P.h * P.h)} + dot( spQ${i}, spQ${i} ), 1.5 ) * ( 1.0 - smoothstep( ${f(P.reach[0])}, ${f(P.reach[1])}, length( spQ${i} ) * ( 1.0 + ${f(P.wobble)} * 0.5 * ( sin( atan( spQ${i}.y, spQ${i}.x ) * 3.0 + ${f(i * 1.7)} ) + sin( atan( spQ${i}.y, spQ${i}.x ) * 5.0 + ${f(i * 2.9)} ) ) ) ) );`).join('\n')}
  totalEmissiveRadiance += uStationLampLevel * spNear * diffuseColor.rgb * ${v3(P.colour)} * ${f(P.gain)} * spL;
}
// w45-scott-pools-end`;
}
export const coverNightW45 = (src: string) => afterMark(src, '// lawn-night-end', scottPoolsGlsl());
export const rangesNightW45 = (src: string) => afterMark(src, '// castle-wash-end', rangesGlsl());
const withFloods = (src: string) => src.replace('#include <common>', `#include <common>\n${floodsGlsl()}`);

/** Wrap each material's program after dark (`hasNight`), after the earlier hooks (wave 43's included) have run. */
export function nightW45Castle(scene: THREE.Object3D, hasNight: () => boolean, nightPrograms: THREE.Material[], undo: (() => void)[]): void {
  const wrap = (name: string, edit: (fragment: string) => string) => {
    const m = (scene.getObjectByName(name) as THREE.Mesh | undefined)?.material as THREE.Material | undefined;
    if (!m || Array.isArray(m)) return;
    const before = m.onBeforeCompile, key = m.customProgramCacheKey;
    m.onBeforeCompile = (shader, renderer) => { before.call(m, shader, renderer); if (hasNight()) shader.fragmentShader = edit(shader.fragmentShader); };
    m.customProgramCacheKey = () => key.call(m) + (hasNight() ? '-w45-castle' : '');
    nightPrograms.push(m); m.needsUpdate = true;
    undo.push(() => { m.onBeforeCompile = before; m.customProgramCacheKey = key; m.needsUpdate = true; });
  };
  wrap('waverley-city-monuments', s => withFloods(monumentsNightW45(s)));
  // the ground cover takes the Scott path's pools too, in the same wrap
  for (const name of W45_ROCK.names) wrap(name, s => name === 'waverley-ground-cover' ? coverNightW45(withFloods(rockNightW45(s))) : withFloods(rockNightW45(s)));
  wrap('waverley-building-walls', rangesNightW45);
}

/** 4. wv-scott-monument (both baselines: "the path has no lamp pools", x 0-1120, y 650-800; wave 43's pools from two lamps behind the eye
 *  fell outside the frame): three lamp standards on the path's verges (ASSUMED: East Princes Street Gardens' paths carry lamp standards;
 *  positions MEASURED against the path, Node raycast from the frozen eye: its edge runs (-239, 5) to (-213, -1)), about 20 m apart, each
 *  `height` m with its arm (`to`) over the path, each with the street lamps' own post, head, glow and a ground pool `radius` m (the
 *  street lamps' layer: one more instance each, no new draw). The first stands left of the frame (its pool on the near path's left end),
 *  the second right of the Scott Monument's plinth, so the pools step along the path. ASSUMED. Pass 2 (landing scorer, c4: the
 *  third standard's halo lit the crown of the tree its head stood against, x 1015-1030, y 640-660; every verge spot on that side puts
 *  the head in the tree band, Node projection): two standards, about 24 m apart. */
export const W45_SCOTT_LAMPS = { at: [[-241.5, 3], [-218, -3.9]] as readonly (readonly [number, number])[],
  to: [[-238.5, 5.2], [-218.4, -0.9]] as readonly (readonly [number, number])[], height: 4.5, radius: 4,
  /** The pools themselves (the street layer's decal pools are kept to roads, own capture c1: none on the path): on the ground cover
   *  round each standard's head, a lamp's fall (h^3 / (h^2 + r^2)^1.5, `h` the head over the ground) out to `reach` m, `gain` of the
   *  lamps' `colour` times the surface's own colour (pass 2, landing scorer: on its luminance lit grass read grey-beige,
   *  like paving; drawn only near the view, so wave 43's far lime disc does not return), centred under each head (`to`, over the path), the edge broken by `wobble` of
   *  two slow sines so it is not a drawn ring, drawn only while the camera is within `near` m (faded over the span); each standard its own `power` (the first stands just
   *  behind the eye's left, where its pool fills the frame's near corner). ASSUMED. Own capture c3: at gain 2.4 over 6-10 m the near
   *  slope lit a pale cream sheet (luma 133 on the grass, BASE 38), so .8 over 3.5-7.5 m. Pass 3 (landing scorer, p2: the pool near-neutral, (104,97,90)): `colour` (1,.8,.55) to (1,.68,.4). */
  pool: { h: 4.3, reach: [3.5, 7.5] as const, gain: .8, power: [.5, 1.4] as readonly number[], colour: [1, .68, .4] as const, wobble: .25, near: [120, 200] as const } } as const;
/** The standards' spots (the street lamps' LampSpot: foot on the drawn ground, arm turned toward `to`); `kind` is LAMP_KIND.warm. */
export function scottPathSpots(ground: (x: number, z: number) => number, kind: LampKind): LampSpot[] {
  const L = W45_SCOTT_LAMPS;
  return L.at.map(([x, z], i) => { const [tx, tz] = L.to[i]!; return { x, z, y: ground(x, z), yaw: Math.atan2(-(tz - z), tx - x), height: L.height as number, kind,
    slope: [(ground(x + 1, z) - ground(x - 1, z)) / 2, (ground(x, z + 1) - ground(x, z - 1)) / 2] as [number, number] }; });
}
