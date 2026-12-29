// Wave 46 frontage night faults (frontage baselines 39c3e14a s1 and s2, F4 and F6 at night; the W45 bridges score's two leftovers). Night
// only: every block sits in a program compiled only after dark (hasNight), so no day shader byte moves. Shader only: no triangle, no draw.
import {BALMORAL_W55} from './waverley-balmoral-w55.ts';
import * as THREE from 'three';
import { W43_PARAPET } from './waverley-night-w43.ts';
import { nbWestLamps, WB_PARAPET_HALO_W45 } from './waverley-bridges-w45.ts';
import { BALMORAL_COLOURS } from './waverley-frontage-balmoral.ts';
import { NORTH_BRIDGE, WAVERLEY_BRIDGE_LAMPS } from './waverley-frontage-bridges.ts';

const f3 = (v: number) => v.toFixed(3);
const v2 = (p: readonly number[]) => `vec2(${p.map(f3).join(', ')})`;
const v3 = (p: readonly number[]) => `vec3(${p.map(f3).join(', ')})`;

/** `src` with `code` on a new line after the line holding `mark` (or before it, `before`); unchanged if the mark is absent. Outside any
 *  onBeforeCompile hook (three-squeeze.test.ts). */
export function atMarkW46(src: string, mark: string, code: string, before = false): string {
  const i = src.indexOf(mark);
  if (i < 0) return src;
  if (before) { const k = src.lastIndexOf('\n', i) + 1; return src.slice(0, k) + code + '\n' + src.slice(k); }
  const j = src.indexOf('\n', i);
  return j < 0 ? src + '\n' + code : src.slice(0, j + 1) + code + '\n' + src.slice(j + 1);
}

/** Item 1 (wv-waverley-bridge-east night, x 0-200 y 440-800, both baselines: "a warm gradient on the near parapet and pavement with no lamp
 *  in view"). MEASURED on 39c3e14a: parapet x 0-40 y 440-600 (82,56,29), x 80-120 (47,34,23), x 200-400 (25,23,26); footway x 0-40
 *  y 600-800 (70,45,29), x 200-400 (34,29,29). The source is wave 43's W43_PARAPET.lamp, 8.4 m left of the frame; every pixel of the box
 *  lies 4-10 m from it (wave 43, MEASURED), the footway's corner about 7 m (by ray from the frozen camera). Its light is taken out of the
 *  box: past `fade` m the parapet keeps `parapet` of what wave 45 left it (so about 0.08 of BASE-before-wave-43), and the deck pools on the
 *  footway (the wave-11 pools and wave 43's broad one) keep `deck`, so the lamp's own pool is a ~4.5 m disc round its foot, out of frame,
 *  and the box reads moonlit stone and asphalt. Both restore past the lamp's `reach` as wave 43's blocks do. ASSUMED, tuned on the capture. */
// Pass 2 (own capture fn1: the footway went to (26,18,18) from (70,45,29), but the parapet's far end at x 0-30 y 440-520 kept a warm
// cast, (49,33,18), inside the 3-4.5 m fade): the parapet fade over 2-3 m.
export const WB_EAST_NEAR_W46 = { fade: [2, 3] as const, parapet: 0.35, deck: 0.2, deckFade: [3.5, 5.5] as const } as const;
export function eastParapetW46Glsl(): string {
  const P = W43_PARAPET, E = WB_EAST_NEAR_W46;
  return `
// w46-east-parapet-begin
{ float e46 = length(vStationLampWorld.xz - ${v2(P.lamp)});
  if (uStationLampLevel > 0.0 && e46 < ${f3(P.reach)} && vStationLampWorld.y < ${f3(P.top)})
   totalEmissiveRadiance *= mix(1.0, ${f3(E.parapet)}, smoothstep(${f3(E.fade[0])}, ${f3(E.fade[1])}, e46) * (1.0 - smoothstep(${f3(P.reach - 2)}, ${f3(P.reach)}, e46)));
}
// w46-east-parapet-end`;
}
export function eastDeckW46Glsl(): string {
  const P = W43_PARAPET, E = WB_EAST_NEAR_W46;
  return `
// w46-east-deck-begin
{ float d46 = length(vWbDeckWorld.xz - ${v2(P.lamp)});
  totalEmissiveRadiance *= mix(1.0, ${f3(E.deck)}, uWbDeckNight * smoothstep(${f3(E.deckFade[0])}, ${f3(E.deckFade[1])}, d46) * (1.0 - smoothstep(${f3(P.reach)}, ${f3(P.reach + 4)}, d46)));
}
// w46-east-deck-end`;
}

/** Item 2 (wv-north-bridge-west night, x 450-1130 y 290-365, both baselines and the W45 score: "the spandrel arcade still lit fairly evenly;
 *  break it into distinct pools under each lamp standard with dark gaps"). MEASURED on 39c3e14a, p90 luma in 40 px steps along the arcade:
 *  139-192 from x 510 to 1110, a ratio of 1.4, because wave 45's grade reached only the street and springing washes and most of the
 *  arcade's light comes from the other night terms. After every emissive term (just before the outgoing light sums them), everything from `top` m under the
 *  deck down to `depth` m (faded out over the next 1.5 m, so the piers' shafts and the ribs' feet keep theirs) is graded along the bridge
 *  from wave 45's west-kerb standards (nbWestLamps, about 37 m apart): `peak` under each standard falling as a Gaussian of `reach` m to
 *  `floor`, so each standard throws its own pool down the arcade with dark bays between. Mean over a 37 m bay: floor + (peak - floor) x
 *  sqrt(pi) x reach / 37. ASSUMED, tuned on the capture. Additive light stays additive: a scale of the existing emission, never below 0. */
// Pass 2 (own capture fn1: 1.6 / 0.3 / 6.5 m gave pools at x 590-670 and 830-910, p90 180-204, but bays at p90 91-113, still lit
// cream): the bays darker and the pools a little wider, the same bay mean (0.15 + 1.65 x 0.34 = 0.71, pass 1 0.70).
// Pass 7 (the w46 frontnight p2 score: under the deck cornice the pier in wv-north-bridge-west, x 400-500 y 350-380, dropped to a dark
// band under a hard cut, the 0.25 m fade at the band's top): the band fades in over 1.25 m under the deck line, about 15 px there.
export const NB_ARCADE_POOLS_W46 = { top: [0.05, 1.3] as const, depth: 5, peak: 1.8, floor: 0.15, reach: 7 } as const;
const NB_AXIS = [0.272, 0.962] as const; // NB_PARAPET_NIGHT.axis (waverley-night.ts): along North Bridge
export function arcadePoolsW46Glsl(lamps: readonly [number, number][] = nbWestLamps()): string {
  const G = NB_ARCADE_POOLS_W46;
  return `
// w46-nb-pools-begin
if (vNorthBridgeDeck > 0.0 && uStationLampLevel > 0.0) {
  float p46B = vNorthBridgeDeck - vStationLampWorld.y;
  float p46Band = smoothstep(${f3(G.top[0])}, ${f3(G.top[1])}, p46B) * (1.0 - smoothstep(${f3(G.depth)}, ${f3(G.depth + 1.5)}, p46B));
  float p46 = 0.0;${lamps.map(([x, z], i) => `\n  float p46A${i} = dot(vStationLampWorld.xz - ${v2([x, z])}, ${v2(NB_AXIS)}); p46 += exp(-p46A${i} * p46A${i} / ${f3(G.reach ** 2)});`).join('')}
  totalEmissiveRadiance *= mix(1.0, mix(${f3(G.floor)}, ${f3(G.peak)}, min(p46, 1.0)), p46Band * uStationLampLevel);
}
// w46-nb-pools-end`;
}

/** Pass 5 (the w46 frontnight p1 LAND score, section 4, F3: "the main arch rings (x 500-700 y 330-370, x 830-1100 y 300-370) and the bright
 *  stripe along the parapet tops are still lit evenly along their whole length"). The rings' cream intrados and the deck-edge cornice take
 *  their light as moon and sky fill (reflected light), which the arcade's grade (emission only) leaves alone. Off the two piers (within
 *  `pierPad` m of NORTH_BRIDGE.piers; with the owner: the near pier, the pier crowns), graded along the bridge from the west-kerb standards,
 *  `floor` to `peak` by a Gaussian of `reach` m:
 *  - from the deck-edge cornice (1 m over the deck line) down to the arcade's foot (5-6.5 m), the moon and sky fill (the arcade's own
 *    emission is the arcade block's; the cornice's, over the arcade band's top, is graded here);
 *  - below the arcade down to `depth` m (the ribs' springing: rise 5.8 + deck 1 + rib 1.3; faded out over the next 1.5 m), all its light.
 *  ASSUMED, tuned on the capture. Pass 6 (own capture fn5: pass 5 graded the emission only below 5 m, which moved the rings under 10 %,
 *  and a whole-light grade on the parapet runs darkened the near parapet in wv-roof-from-north-bridge and wv-calton-hill-from-north-bridge,
 *  view means 26.2 -> 22.1 and 26.9 -> 24.7, without moving the stripe, so the parapet runs are left alone). */
// Pass 7 (the w46 frontnight p2 HOLD score: in wv-platform-signal night the rib soffits stepped 52 -> 38 at x 1190/1191 y 115-180 and
// 50 -> 36 at x 1041/1042 y 170-215, hard vertical edges where the piers' cut-out (a step at pierPad) began): the cut-out ramps in over
// `pierRamp` m outside `pierPad`, so the grade meets the piers' own tone with no edge.
export const NB_RINGS_W46 = { depth: 9, floor: 0.35, peak: 1.5, reach: 8, pierPad: 1.5, pierRamp: 4, cornice: 1 } as const;
export function nbRingsW46Glsl(frame: { length: number; at(s: number, t: number): [number, number] }, lamps: readonly [number, number][] = nbWestLamps()): string {
  const R = NB_RINGS_W46, G = NB_ARCADE_POOLS_W46, a = frame.at(0, 0.5), b = frame.at(frame.length, 0.5), l = Math.hypot(b[0] - a[0], b[1] - a[1]);
  const ax = [(b[0] - a[0]) / l, (b[1] - a[1]) / l];
  return `
// w46-nb-rings-begin
if (uStationLampLevel > 0.0 && vNorthBridgeDeck > 0.0) {
  float r46B = vNorthBridgeDeck - vStationLampWorld.y;
  float r46S = dot(vStationLampWorld.xz - ${v2(a)}, ${v2(ax)});
  float r46Off = 1.0 - min(${NORTH_BRIDGE.piers.map(([p, q]) => `smoothstep(${f3(p - R.pierPad - R.pierRamp)}, ${f3(p - R.pierPad)}, r46S) * (1.0 - smoothstep(${f3(q + R.pierPad)}, ${f3(q + R.pierPad + R.pierRamp)}, r46S))`).join(' + ')}, 1.0);
  float r46Deep = smoothstep(${f3(G.depth)}, ${f3(G.depth + 1.5)}, r46B) * (1.0 - smoothstep(${f3(R.depth)}, ${f3(R.depth + 1.5)}, r46B));
  float r46Top = smoothstep(${f3(-R.cornice - 0.3)}, ${f3(-R.cornice)}, r46B) * (1.0 - r46Deep) * (1.0 - smoothstep(${f3(R.depth)}, ${f3(R.depth + 1.5)}, r46B));
  float r46Cornice = 1.0 - smoothstep(${f3(G.top[0])}, ${f3(G.top[1])}, r46B);
  float r46 = 0.0;${lamps.map(([x, z], i) => `
  float r46A${i} = dot(vStationLampWorld.xz - ${v2([x, z])}, ${v2(NB_AXIS)}); r46 += exp(-r46A${i} * r46A${i} / ${f3(R.reach ** 2)});`).join('')}
  float r46K = mix(${f3(R.floor)}, ${f3(R.peak)}, min(r46, 1.0)) - 1.0;
  vec3 r46Fill = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse;
  totalEmissiveRadiance += r46K * r46Off * uStationLampLevel * (r46Fill * (r46Deep + r46Top) + totalEmissiveRadiance * (r46Deep + r46Top * r46Cornice));
}
// w46-nb-rings-end`;
}

/** Pass 5 (the same score, F4: "in wv-waverley-bridge-mound the bridge parapet's warm glow is still a fairly even band"). MEASURED on own
 *  capture fn4, the parapet face (y 428-450) in 40 px steps: 155-185 p90 at the four lamps, but 43-60 for the ~200 px between, a lavender
 *  moonlit stone of one tone end to end. On wave 45's band (WB_PARAPET_HALO_W45's: the west parapet and cornice), after every term, the
 *  whole light between the west-kerb lamps falls to `floor`, full (1.0) within a Gaussian of `reach` m of each lamp, so wave 45's pools
 *  keep their peaks and the bays between them darken. ASSUMED, tuned on the capture. */
// Pass 6 (own capture fn5: the bays fell 43-60 -> 28-34 on the face, but the coping's top strip over it, above wave 45's band, stayed an
// even lavender line): the band reaches `top` m over the deck line (wave 45's 1.3), so the coping's top takes it too.
export const WB_POOLS_W46 = { floor: 0.6, reach: 5.5, top: 1.9 } as const;
export function wbPoolsW46Glsl(frame: { length: number; at(s: number, t: number): [number, number] }, deck: (p: [number, number]) => number, lamps: readonly [number, number][]): string {
  const H = WB_PARAPET_HALO_W45, W = WB_POOLS_W46, a = frame.at(0, 0), b = frame.at(frame.length, 0), da = deck(a), db = deck(b);
  const ab = [b[0] - a[0], b[1] - a[1]], l2 = ab[0]! ** 2 + ab[1]! ** 2;
  return `
// w46-wb-pools-begin
if (uStationLampLevel > 0.0) {
  vec2 b46P = vStationLampWorld.xz - ${v2(a)};
  float b46U = clamp(dot(b46P, ${v2(ab)}) / ${f3(l2)}, 0.0, 1.0);
  float b46D = length(b46P - b46U * ${v2(ab)});
  float b46Y = vStationLampWorld.y - (${f3(da)} + ${f3(db - da)} * b46U);
  float b46In = step(b46D, ${f3(H.band)}) * step(${f3(-H.below)}, b46Y) * step(b46Y, ${f3(W.top)}) * uStationLampLevel;
  float b46 = 0.0;${lamps.map(([x, z], i) => `
  vec2 b46Q${i} = vStationLampWorld.xz - ${v2([x, z])}; b46 += exp(-dot(b46Q${i}, b46Q${i}) / ${f3(W.reach ** 2)});`).join('')}
  vec3 b46O = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + totalEmissiveRadiance;
  totalEmissiveRadiance += b46O * (mix(${f3(W.floor)}, 1.0, min(b46, 1.0)) - 1.0) * b46In;
}
// w46-wb-pools-end`;
}

/** Item 3 (wv-balmoral-east-end night, x 555-735 y 150-400, s2: "the tower is a flat, saturated gold against the orange body"; s1: "the
 *  clock stage is a flat, saturated gold"). MEASURED on 39c3e14a: the stage (x 610-650 y 185-240) (133,97,50), hue 34, saturation 0.63,
 *  against the shaft below (131,92,57) 0.56 and the lit body (124,98,76) 0.39; both faces within 0.8-1.0 of each other and even across.
 *  The stage flood (waverley-night.ts stageFlood) is all emission over a diffuse cut to 0.075, in one hue, and the later night blocks
 *  (rounds 35 and 38) re-tint it. Last, just before the outgoing light sums them (pass 1, own capture fn1: placed after the flood, the
 *  later blocks undid it, saturation 0.63 -> 0.60), over that stage stone: the light takes a sandstone buff (`hue`, linear, luma 1: display hue about 30, saturation about 0.45, inside the lead's
 *  2026-11-29 buff-brown ruling, g/r over 0.6, b/r over 0.35) at its own luma; each face is lit as a pool from the gallery lamps, full at
 *  its middle and falling by `edge` toward its corners (and the corner turrets); and the face toward Princes Street (normal `key`, the
 *  frozen view's main face) takes `faces[1]` over the other's `faces[0]`, so the stage reads as modelled, floodlit stone. It fades out from
 *  0.6 to 1.2 m over the stage top, under the turrets' lead caps (48.8 m). ASSUMED. */
// Pass 3 (own capture fn2: the stage went (133,97,50) -> (124,91,54), saturation 0.63 -> 0.56 at x 610-650 y 185-240 and 0.45 -> 0.39
// over x 580-740 y 150-250, hue 33 -> 30: still read gold beside the shaft's 0.56): a paler buff, (1.445, 0.916, 0.518), luma 1.0.
// Pass 4 (own capture fn3: (1.445, 0.916, 0.518) took the stage to saturation 0.34 over x 580-740 y 150-250, under the body's 0.39 and
// greyer than the shaft below, the cool grey-beige wave 15 was held for, and set it off from the gold gable heads over it): midway.
// Pass 5 (the w46 frontnight p1 LAND score: "the buff stage meets warmer gold gable heads above it, a slight two-tone join"): over the
// stage top the grade eases to `join` of its weight by 1.2 m and holds there up the gable heads to 50.5 m (out by 51.1 m), off the lead
// (the trim's lead vertex colour), so the gables carry half the buff and the join is a gradient, not a step.
export const BALMORAL_STAGE_W46 = { join: 0.5, hue: [1.495, 0.906, 0.467] as readonly number[], edge: 0.35, faces: [0.86, 1.16] as const, key: [-0.272, -0.962] as readonly number[] } as const;
export function stageW46Glsl(h: string, zone: string, centre: readonly [number, number], half: number, lead = '1.0'): string {
  const S = BALMORAL_STAGE_W46, top = BALMORAL_W55.stage; // wave 55: `h` is the height before the stage came down (balmoralNightHeightW55)
  return `
// w46-stage-begin
{ float s46 = uStationLampLevel * towerStageFlood * (${zone}) * mix(1.0, ${f3(S.join)}, smoothstep(${f3(top + 0.4)}, ${f3(top + 1.2)}, ${h})) * (1.0 - smoothstep(${f3(top + 2.6)}, ${f3(top + 3.2)}, ${h})) * (${lead});
  if (s46 > 0.0) {
    vec2 s46N = normalize(normalize(vStationLampNormal).xz + vec2(1e-4, 0.0));
    float s46U = abs(dot(vStationLampWorld.xz - ${v2(centre)}, vec2(-s46N.y, s46N.x))) / ${f3(half)};
    float s46Pool = 1.0 - ${f3(S.edge)} * smoothstep(0.25, 1.0, s46U);
    float s46Face = mix(${f3(S.faces[0])}, ${f3(S.faces[1])}, smoothstep(0.3, 0.9, dot(s46N, ${v2(S.key)})));
    vec3 s46O = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + totalEmissiveRadiance;
    vec3 s46Lit = dot(s46O, vec3(0.2126, 0.7152, 0.0722)) * ${v3(S.hue)} * s46Pool * s46Face;
    totalEmissiveRadiance += (s46Lit - s46O) * s46;
  }
}
// w46-stage-end`;
}

/** After dark only: wraps the frontage paint's, the Waverley Bridge decks' and the Balmoral tower's night programs (one call from
 *  waverley-night.ts, after wave 45's). */
export function nightW46Front(scene: THREE.Object3D, hasNight: () => boolean, nightPrograms: THREE.Material[], undo: (() => void)[]): void {
  const towerMesh = scene.getObjectByName('waverley-balmoral-tower');
  const tb = towerMesh ? new THREE.Box3().setFromObject(towerMesh) : undefined;
  const centre: [number, number] | undefined = tb && !tb.isEmpty() ? [(tb.min.x + tb.max.x) / 2, (tb.min.z + tb.max.z) / 2] : undefined;
  // ASSUMED: the shaft is square, turned so its box is (0.962 + 0.272) of its side; the box's smaller half over that is the face's half
  const half = tb ? 0.5 * Math.min(tb.max.x - tb.min.x, tb.max.z - tb.min.z) / 1.234 : 1;
  const base = scene.getObjectByName('waverley-frontage')?.userData.frontage?.P as number | undefined;
  const wrap = (name: string, tag: string, edit: (src: string) => string) => {
    const m = (scene.getObjectByName(name) as THREE.Mesh | undefined)?.material as THREE.Material | undefined;
    if (!m || Array.isArray(m)) return;
    const before = m.onBeforeCompile, key = m.customProgramCacheKey;
    m.onBeforeCompile = (shader, renderer) => { before.call(m, shader, renderer); if (hasNight()) shader.fragmentShader = edit(shader.fragmentShader); };
    m.customProgramCacheKey = () => key.call(m) + (hasNight() ? `-w46-${tag}` : '');
    nightPrograms.push(m); m.needsUpdate = true;
    undo.push(() => { m.onBeforeCompile = before; m.customProgramCacheKey = key; m.needsUpdate = true; });
  };
  const pad = tb ? `step(${f3(tb.min.x - 2)}, vStationLampWorld.x) * step(vStationLampWorld.x, ${f3(tb.max.x + 2)}) * step(${f3(tb.min.z - 2)}, vStationLampWorld.z) * step(vStationLampWorld.z, ${f3(tb.max.z + 2)})` : '0.0';
  const fr = scene.getObjectByName('waverley-frontage')?.userData.frontage;
  const nbFrame = fr?.northBridge?.frame as { length: number; at(s: number, t: number): [number, number] } | undefined;
  const wb = fr?.waverleyBridge as { frame: { length: number; at(s: number, t: number): [number, number] }; deck: (p: [number, number]) => number } | undefined;
  const extra = (nbFrame ? nbRingsW46Glsl(nbFrame) : '') + (wb ? wbPoolsW46Glsl(wb.frame, wb.deck, WAVERLEY_BRIDGE_LAMPS.at(wb.frame.length).map((s) => wb.frame.at(s, WAVERLEY_BRIDGE_LAMPS.sides[0]!))) : '');
  wrap('waverley-frontage-structure', 'front', (src) => frontageNightW46(src, centre, half, pad, extra));
  wrap('waverley-bridge-decks', 'deck', (src) => atMarkW46(src, '// w43-deck-end', eastDeckW46Glsl()));
  if (centre && base !== undefined) wrap('waverley-balmoral-tower', 'stage', (src) => towerNightW46(src, centre, half));
}

const LEAD = new THREE.Color(BALMORAL_COLOURS.lead);
export function frontageNightW46(src: string, centre: readonly [number, number] | undefined, half: number, pad: string, extra = ''): string {
  let s = atMarkW46(src, '// w45-east-parapet-end', eastParapetW46Glsl());
  if (s.includes('vNorthBridgeDeck')) s = atMarkW46(s, 'vec3 outgoingLight', arcadePoolsW46Glsl() + extra, true);
  if (centre && s.includes('float towerStageFlood')) s = atMarkW46(s, 'vec3 outgoingLight', stageW46Glsl('trimHeight', `${pad} * smoothstep(39.4, 40.1, trimHeight)`, centre, half,
    `step(0.003, length(vColor.rgb - ${v3([LEAD.r, LEAD.g, LEAD.b])}))`), true);
  return s;
}
export const towerNightW46 = (src: string, centre: readonly [number, number], half: number) =>
  src.includes('float towerStageFlood') ? atMarkW46(src, 'vec3 outgoingLight', stageW46Glsl('towerHeight', '1.0', centre, half), true) : src;
