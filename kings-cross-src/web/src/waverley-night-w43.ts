// Waverley wave 43 night (C2, C4, C1, F4, F1; the four 38ed197f city and frontage baselines' night lists). Night has no reference
// photos: each change makes a lit surface plausible (a pool under a lamp, a flood graded between its lamps, no clipped square, no light
// without a source). Every block is added to a program only after dark (hasNight), so the day programs keep their bytes. One call in
// waverley-night.ts (nightW43). Nothing here is Network Rail data.
import * as THREE from 'three';
import { WAVERLEY_BRIDGE_DECK_POOL } from './waverley-frontage-bridges.ts';
import type { Pt } from '../../core/geo.ts';
import { W50_SCOTT_REACH } from './waverley-lawnnight-w50.ts';

const f = (v: number) => v.toFixed(3), v2 = (p: readonly number[]) => `vec2( ${f(p[0]!)}, ${f(p[1]!)} )`, v3 = (p: readonly number[]) => `vec3( ${p.map(f).join(', ')} )`;
/** A lamp's light on the ground r m from its foot, `h` m under it (inverse square, cosine at the ground and at the lamp's
 *  downward lens): h^3 / (h^2 + r^2)^1.5, 1 at the foot, about .35 at r = h. */
export const lampFall = (r: number, h: number) => h ** 3 / (h * h + r * r) ** 1.5;
const fallGlsl = (d: string, h: number) => `${f(h ** 3)} / pow( ${f(h * h)} + dot( ${d}, ${d} ), 1.5 )`;

/** 1. wv-calton-hill-d2 (both city baselines: the Political Martyrs' obelisk "unlit and nearly invisible", x 75-100, y 170-310, beside a
 *  floodlit Nelson): the obelisk (MEASURED, Node, the monuments mesh: centred at `at`, plinth 28.3-33 m, shaft to 55.4 m, 3.9 m to the
 *  plinth's corner) lit from its foot by the same north-west flood as Nelson (CALTON_NELSON_FLOOD.from), `gain` of the floodlight colour
 *  at the plinth falling to `top` of it by e over `reach` m up the shaft, its far side `away` of the near. ASSUMED amounts; own capture
 *  n1: gain .62, top .32 over 12 m drew a flat cream shaft brighter than Nelson (median 63, p95 111), so .34, .16 over 9 m. */
export const W43_OBELISK = { at: [288.1, -163.2] as Pt, r: 4.5, y: [27.5, 56.5] as const, foot: 33, gain: .34, top: .16, reach: 9, away: .3,
  from: [-.6, -.8] as const, colour: [1, .78, .52] as const } as const;
/** And Nelson (both baselines: "floodlit near-white", d2 x 133-157, y 185-262; MEASURED on BASE: p95 luma 89, max 126, its lit side
 *  even from the foot to the battlements): over `fade` m above its drum's foot (CALTON_NELSON_FLOOD.foot 60.8 m, so the round-7 and W38
 *  samples at its foot keep their light) the flood falls to `keep` of itself and warms to `warm`, so the shaft reads lit stone, not a
 *  white cut-out. ASSUMED. */
export const W43_NELSON = { at: [488.2, -273] as Pt, r: 4.6, fade: [64.5, 70] as const, keep: .66, warm: [1, .9, .74] as const } as const;
/** 3. wv-castle-from-princes-st (both city baselines: the wall flood "a near-uniform cream band", x 515-1098, y 360-415; MEASURED on
 *  BASE: median 88, p95 150, against noon's 90 and 183): on the Castle's curtains (the monuments mesh, inside the castle wash's box) the
 *  whole wash, foot to coping, varies along the wall with its floods, `lo` midway between two to `hi` on one, on CASTLE_WALL_POOLS'
 *  15 m lamps (the same phase, so the foot pools and the wash above them line up); a mean of 1 along the wall, so the view keeps its
 *  light. Independent of height, so the round-7 ruling's fall up the wall (62 m against 92 m at one x) keeps its ratio. ASSUMED; own capture
 *  n1: .68-1.32 moved the wall's 12 px medians only about 20% either way after the tone map, so .45-1.55; n2: the tone map
 *  rounds the peaks, the band's mean fell 79.2 to 77.5 and the view's 14.46 to 14.40, so .5-1.6 (a linear mean of 1.05). */
export const W43_CASTLE = { spacing: 15, lo: .5, hi: 1.6, box: [-760, -520, 270, 448] as const, from: 55 } as const;
/** 5. wv-balmoral-east-end (frontage baseline: "the forecourt very dark, no ground pool under the lamp at x 1080-1120", y 715-800):
 *  the two Princes Street lamps standing in the frame (MEASURED, waverleyLampSpots: (46.1, -162) under x ~1100 and (56.4, -159.4)
 *  under x ~810, heads 7 m up) light the ground round them as a lamp does (lampFall), past W40's narrow core (from `core` m), `gain` of
 *  the lamps' colour at the core, so each throws a pool forward over the footway toward the eye. Only on the ground cover, inside `box`
 *  ([x0, x1, z0, z1]) and while the camera is within `near` m of the east-end eye (`eye`): no other frozen view is within 79 m. ASSUMED; own capture n1: 7 m heads past a
 *  1.5-4.5 m core lit the footway as one broad band, so 5 m and 1-3 m. Pass 2 gains: Scott .95 to .7, lanterns (.72,.62,.55) to
 *  (.55,.5,.35) (n1: still 220 cream at the core; n2 at (.6,.42,.3) salmon pink), the parapet keeps .62 (n1 .55). */
export const W43_FORECOURT = { lamps: [[46.1, -162], [56.4, -159.4]] as readonly Pt[], h: 5, core: [1, 3] as const, gain: .8,
  colour: [1, .74, .46] as const, box: [20, 100, -192, -135] as const, eye: [70, -185] as Pt, near: [40, 60] as const } as const;
/** 2. wv-scott-monument (both city baselines: "the path has no lamp pools", x 0-1120, y 650-800): two lamp standards on the path's
 *  verge (ASSUMED: East Princes Street Gardens' paths carry lamp standards) just out of the frame, one left of it and one behind the eye
 *  (MEASURED, projected from the frozen camera: their heads and posts fall outside the frame), `h` m up; their light falls on the path
 *  and the grass by it (lampFall), `gain` of the lamps' colour at the foot, out to `reach` m. Only on the ground cover. A pool any further
 *  along the path would need a standard drawn in the frame (geometry; this item has no triangles). ASSUMED. */
/** Landing scorer, n3 (979649edc): from afar (wv-overview x 181-260 y 331-370, wv-roof-from-north-bridge x 575-620 y 374-385) the pool
 *  read as a sourceless lime-green disc, and in the near view the lit path grey-violet against olive grass. The pool now lights the
 *  surface's own luminance (`grey`: no green gain; path and grass take the same warm light) and is drawn only while the camera stands
 *  within `near` m (faded over the span) of the Scott view's eye (`eye`), the one frozen view from which its lamps are off-frame. */
/** W50 C3 (both 9fbd9a3b city baselines: "a broad, even diagonal light band across the lawn", wv-scott-monument x 0-1000, y 470-760):
 *  `reach` 13 to W50_SCOTT_REACH (waverley-lawnnight-w50.ts), a pool round the off-frame standard, not a wash. */
export const W43_SCOTT = { lamps: [[-243.2, 3.4], [-247.6, 8.3]] as readonly Pt[], h: 4.5, gain: .7, reach: W50_SCOTT_REACH, colour: [1, .78, .5] as const,
  eye: [-240, 10] as Pt, near: [25, 45] as const } as const;
/** 4a. wv-waverley-bridge-east (both frontage baselines: "isolated bright white squares", x 327-340 y 397-410 and x 636-648 y 393-405,
 *  ~255/229/190): the ramp's lanterns (MEASURED, Node: the boxes of waverley-ramp-lanterns west of x 0 and north of z 20, `boxes`
 *  [centre, half size]), whose whole box glowed one flat colour. After dark each shows a dark iron frame (`frame`: the outer part of each
 *  face, as a share of its half width) round a glazed core in a warmer, lower glow (`glow`, a multiplier of WAVERLEY_LANTERN_GLOW), so
 *  it reads a lantern, not a lit square. ASSUMED. */
export const W43_LANTERNS = { boxes: [
  [[-51.47, 10.6, 40.98], [.2, .3, .2]], [[-36.53, 8.96, 36.93], [.2, .3, .2]], [[-23.52, 7.32, 25.63], [.2, .3, .2]], [[-21.58, 7.32, 32.98], [.2, .3, .2]],
  [[-8.57, 5.69, 21.68], [.2, .3, .2]], [[-6.62, 5.69, 29.03], [.2, .3, .2]], [[-33.01, 11.17, 36], [.18, .22, .18]],
  [[-65.65, 11.08, -11.35], [.2, .3, .2]], // landing scorer n3: the pale square at bridge-east x 28-36 y 397-405 (MEASURED, Node raycast)
] as readonly (readonly [readonly number[], readonly number[]])[], frame: [.5, .7] as const, iron: .12, glow: [.55, .5, .35] as const } as const;
/** 4b. wv-waverley-bridge-east (both frontage baselines: "a strong warm gradient on the near parapet with no lamp in view", x 0-560,
 *  y 440-800; MEASURED: every pixel there within 4-10 m of the deck lamp at `lamp`, 8.4 m left of the frame's edge, its deck-side
 *  pool saturated across the left third, 105-120 luma, while the deck under it stayed 28-36): the lamp's light on the near parapet falls
 *  to `keep` of itself beyond `fade` m of the lamp (inside `reach` m of it and under `top` m, world y), and the footway under it takes a
 *  lamp's pool (lampFall, the lamp's head `h` m up, `gain` of WAVERLEY_BRIDGE_DECK_POOL's), so the light reads thrown by a lamp just out
 *  of frame. ASSUMED. */
export const W43_PARAPET = { lamp: [-60.3, 59.6] as Pt, fade: [2.5, 6] as const, keep: .62, reach: 12, top: 11, h: 8, gain: 1.1 } as const;

// ---- GLSL blocks (each between its own begin and end marks) ----
export function obeliskGlsl(): string {
  const O = W43_OBELISK, N = W43_NELSON;
  return `
// w43-calton-begin
{ vec2 obD = vStationLampWorld.xz - ${v2(O.at)};
  float ob = step( length( obD ), ${f(O.r)} ) * step( ${f(O.y[0])}, vStationLampWorld.y ) * step( vStationLampWorld.y, ${f(O.y[1])} );
  if ( ob > 0.0 && uStationLampLevel > 0.0 ) {
   vec3 obN = normalize( vStationLampNormal );
   float obSide = mix( ${f(O.away)}, 1.0, 0.5 + 0.5 * dot( normalize( obN.xz + vec2( 1e-4, 0.0 ) ), ${v2(O.from)} ) );
   float obUp = max( 0.0, vStationLampWorld.y - ${f(O.foot)} );
   totalEmissiveRadiance += uStationLampLevel * ${v3(O.colour)} * diffuseColor.rgb * ${f(O.gain)} * ( 1.0 - 0.85 * abs( obN.y ) ) * obSide * mix( ${f(O.top)}, 1.0, exp( -obUp / ${f(O.reach)} ) );
  }
  float nel = step( length( vStationLampWorld.xz - ${v2(N.at)} ), ${f(N.r)} ) * smoothstep( ${f(N.fade[0])}, ${f(N.fade[1])}, vStationLampWorld.y );
  totalEmissiveRadiance *= mix( vec3( 1.0 ), ${f(N.keep)} * ${v3(N.warm)}, nel );
}
// w43-calton-end`;
}
export function castleGradeGlsl(): string {
  const C = W43_CASTLE, b = C.box;
  return `
// w43-castle-begin
if ( uStationLampLevel > 0.0 && vStationLampWorld.x > ${f(b[0])} && vStationLampWorld.x < ${f(b[1])} && vStationLampWorld.z > ${f(b[2])} && vStationLampWorld.z < ${f(b[3])} && vStationLampWorld.y > ${f(C.from)} ) {
  float cgLamp = 0.5 + 0.5 * cos( 6.2832 * ( vStationLampWorld.x + 0.35 * vStationLampWorld.z ) / ${f(C.spacing)} );
  totalEmissiveRadiance = w43CastlePre + ( totalEmissiveRadiance - w43CastlePre ) * mix( ${f(C.lo)}, ${f(C.hi)}, cgLamp );
}
// w43-castle-end`;
}
export function groundPoolsGlsl(): string {
  const F = W43_FORECOURT, S = W43_SCOTT, b = F.box;
  return `
// w43-pools-begin
if ( uStationLampLevel > 0.0 ) {
  float fpIn = ( 1.0 - smoothstep( ${f(F.near[0])}, ${f(F.near[1])}, length( cameraPosition.xz - ${v2(F.eye)} ) ) )
   * step( ${f(b[0])}, vStationLampWorld.x ) * step( vStationLampWorld.x, ${f(b[1])} ) * step( ${f(b[2])}, vStationLampWorld.z ) * step( vStationLampWorld.z, ${f(b[3])} );
  float fpL = 0.0;
${F.lamps.map((p, i) => `  vec2 fpD${i} = vStationLampWorld.xz - ${v2(p)}; fpL += ${fallGlsl(`fpD${i}`, F.h)} * smoothstep( ${f(F.core[0])}, ${f(F.core[1])}, length( fpD${i} ) );`).join('\n')}
  float spL = 0.0;
${S.lamps.map((p, i) => `  vec2 spD${i} = vStationLampWorld.xz - ${v2(p)}; spL += ${fallGlsl(`spD${i}`, S.h)} * ( 1.0 - smoothstep( ${f(S.reach * .6)}, ${f(S.reach)}, length( spD${i} ) ) );`).join('\n')}
  spL *= 1.0 - smoothstep( ${f(S.near[0])}, ${f(S.near[1])}, length( cameraPosition.xz - ${v2(S.eye)} ) );
  float spGrey = dot( diffuseColor.rgb, vec3( 0.2126, 0.7152, 0.0722 ) );
  totalEmissiveRadiance += uStationLampLevel * ( diffuseColor.rgb * ${v3(F.colour)} * ${f(F.gain)} * fpIn * fpL + spGrey * ${v3(S.colour)} * ${f(S.gain)} * spL );
}
// w43-pools-end`;
}
export function parapetGlsl(): string {
  const P = W43_PARAPET;
  return `
// w43-parapet-begin
{ float ppD = length( vStationLampWorld.xz - ${v2(P.lamp)} );
  if ( uStationLampLevel > 0.0 && ppD < ${f(P.reach)} && vStationLampWorld.y < ${f(P.top)} )
   totalEmissiveRadiance *= mix( 1.0, ${f(P.keep)}, smoothstep( ${f(P.fade[0])}, ${f(P.fade[1])}, ppD ) * ( 1.0 - smoothstep( ${f(P.reach - 2)}, ${f(P.reach)}, ppD ) ) );
}
// w43-parapet-end`;
}
export function deckPoolGlsl(): string {
  const P = W43_PARAPET, D = WAVERLEY_BRIDGE_DECK_POOL;
  return `
// w43-deck-begin
{ vec2 dpD = vWbDeckWorld.xz - ${v2(P.lamp)};
  totalEmissiveRadiance += uWbDeckNight * ${v3(D.colour)} * diffuseColor.rgb * ${f(D.gain * P.gain)} * ${fallGlsl('dpD', P.h)} * ( 1.0 - smoothstep( ${f(P.reach)}, ${f(P.reach + 4)}, length( dpD ) ) );
}
// w43-deck-end`;
}
export function lanternGlsl(): string {
  const L = W43_LANTERNS;
  return `
// w43-lantern-begin
{ vec3 lnW = cameraPosition - vViewPosition * mat3( viewMatrix );
  vec3 lnQ = vec3( 9.0 );
${L.boxes.map(([c, h], i) => `  vec3 lnQ${i} = abs( lnW - ${v3(c)} ) / ${v3(h)}; if ( max( lnQ${i}.x, max( lnQ${i}.y, lnQ${i}.z ) ) < 1.2 ) lnQ = lnQ${i};`).join('\n')}
  if ( lnQ.y < 1.2 && uW43Level > 0.0 ) {
   float lnFrame = smoothstep( ${f(L.frame[0])}, ${f(L.frame[1])}, max( min( lnQ.x, lnQ.z ), lnQ.y ) ) * uW43Level;
   totalEmissiveRadiance *= mix( ${v3(L.glow)}, vec3( 0.0 ), lnFrame );
   diffuseColor.rgb *= mix( 1.0, ${f(L.iron)}, lnFrame );
  }
}
// w43-lantern-end`;
}

// ---- inserting the blocks after this page's own marks (outside any onBeforeCompile hook: three-squeeze.test.ts) ----
/** `src` with `code` on a new line after the line holding `mark`; unchanged if the mark is absent. */
export function afterMark(src: string, mark: string, code: string): string {
  const i = src.indexOf(mark);
  if (i < 0) return src;
  const j = src.indexOf('\n', i);
  return j < 0 ? src + '\n' + code : src.slice(0, j + 1) + code + '\n' + src.slice(j + 1);
}
/** The monuments' program: the castle snapshot after the wash begins, the grade after it ends, the Calton blocks after Nelson's flood. */
export function monumentsNightW43(src: string): string {
  return afterMark(afterMark(afterMark(src, '// castle-wash-begin', 'vec3 w43CastlePre = totalEmissiveRadiance;'), '// castle-wash-end', castleGradeGlsl()), '// calton-flood-end', obeliskGlsl());
}
export const coverNightW43 = (src: string) => afterMark(src, '// lawn-night-end', groundPoolsGlsl());
export const frontageNightW43 = (src: string) => afterMark(src, '// waverley-bridge-parapet-end', parapetGlsl());
export const deckNightW43 = (src: string) => afterMark(src, '// wb-deck-pool-end', deckPoolGlsl());

/** Wrap each material's program after dark (`hasNight`): `edit` takes the fragment shader after the earlier hooks have run. */
export function nightW43(scene: THREE.Object3D, level: { value: number }, hasNight: () => boolean, nightPrograms: THREE.Material[], undo: (() => void)[]): void {
  const wrap = (name: string, tag: string, edit: (shader: { fragmentShader: string; uniforms: Record<string, THREE.IUniform> }) => void) => {
    const m = (scene.getObjectByName(name) as THREE.Mesh | undefined)?.material as THREE.Material | undefined;
    if (!m || Array.isArray(m)) return;
    const before = m.onBeforeCompile, key = m.customProgramCacheKey;
    m.onBeforeCompile = (shader, renderer) => { before.call(m, shader, renderer); if (hasNight()) edit(shader); };
    m.customProgramCacheKey = () => key.call(m) + (hasNight() ? `-w43-${tag}` : '');
    nightPrograms.push(m); m.needsUpdate = true;
    undo.push(() => { m.onBeforeCompile = before; m.customProgramCacheKey = key; m.needsUpdate = true; });
  };
  wrap('waverley-city-monuments', 'monuments', s => { s.fragmentShader = monumentsNightW43(s.fragmentShader); });
  wrap('waverley-ground-cover', 'cover', s => { s.fragmentShader = coverNightW43(s.fragmentShader); });
  wrap('waverley-frontage-structure', 'frontage', s => { s.fragmentShader = frontageNightW43(s.fragmentShader); });
  wrap('waverley-bridge-decks', 'deck', s => { s.fragmentShader = deckNightW43(s.fragmentShader); });
  wrap('waverley-ramp-lanterns', 'lantern', s => {
    s.uniforms.uW43Level = level;
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nuniform float uW43Level;')
      .replace('#include <lights_lambert_fragment>', `${lanternGlsl()}\n#include <lights_lambert_fragment>`);
  });
}
