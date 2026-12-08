// Wave 45 bridges (frontage baselines 6e336ca8 s1 and s2, F4 and the night defects both name). Night only: every block sits in a
// program that is compiled only after dark (hasNight), so no day shader byte moves. Shader only: no triangle and no draw.
import type * as THREE from 'three';
import { WAVERLEY_BRIDGE_LAMPS } from './waverley-frontage-bridges.ts';
import { NB_LAMP_HEADS } from './waverley-bridge-lamps.ts';
import { W43_LANTERNS, W43_PARAPET } from './waverley-night-w43.ts';
import { afterMarkW44 } from './waverley-bridges-w44.ts';

type Frame = { length: number; at(s: number, t: number): [number, number] };
const f3 = (v: number) => v.toFixed(3);
const v3 = (p: readonly number[]) => `vec3(${p.map(f3).join(', ')})`;

/** Item 3 (wv-waverley-bridge-mound night, x 205-1280 y 425-487, both scorers: "the parapet light still nearly even; the new warm pools
 *  weak"). MEASURED on 6e336ca8, parapet face (y 428-446) in 20 px steps: 120-140 luma at the four lamps (x ~250, 545, 860, 1170), each
 *  pool only ~60 px wide, then a flat 41-49 for the ~220 px between, so the band reads as an even blue-grey strip with four warm dabs.
 *  After dark each west-kerb lamp (WAVERLEY_BRIDGE_LAMPS) now also throws a broad warm halo on the same parapet and cornice band as
 *  wave 44's grade (WB_PARAPET_GRADE_W44's band, below, top), `gain` of the lamp `colour` over the stone's albedo falling as a Gaussian
 *  of `radius` m (half by about 3.7 m, a tenth by 6.7 m), so each pool reads as a graded cone that spreads a third of the way to the
 *  next lamp and fades into the moonlit stone. Additive only (wave 43 lesson: no negative light, the view mean must not fall).
 *  ASSUMED, tuned against the capture. */
export const WB_PARAPET_HALO_W45 = { gain: 0.16, radius: 4.4, colour: [1, 0.6, 0.26] as readonly number[], band: 1.2, below: 0.7, top: 1.3 } as const;

export function parapetHaloGlsl(frame: Frame, deck: (p: [number, number]) => number, lamps: readonly [number, number][]): string {
  const H = WB_PARAPET_HALO_W45, a = frame.at(0, 0), b = frame.at(frame.length, 0), da = deck(a), db = deck(b);
  const ab = [b[0] - a[0], b[1] - a[1]], l2 = ab[0]! ** 2 + ab[1]! ** 2;
  return `
// waverley-wb-halo-w45-begin
if (uStationLampLevel > 0.0) {
  vec2 w45P = vStationLampWorld.xz - vec2(${f3(a[0])}, ${f3(a[1])});
  float w45U = clamp(dot(w45P, vec2(${f3(ab[0]!)}, ${f3(ab[1]!)})) / ${f3(l2)}, 0.0, 1.0);
  float w45D = length(w45P - w45U * vec2(${f3(ab[0]!)}, ${f3(ab[1]!)}));
  float w45Y = vStationLampWorld.y - (${f3(da)} + ${f3(db - da)} * w45U);
  float w45In = step(w45D, ${f3(H.band)}) * step(${f3(-H.below)}, w45Y) * step(w45Y, ${f3(H.top)}) * uStationLampLevel;
  float w45H = 0.0;${lamps.map(([x, z], i) => `\n  vec2 w45Q${i} = vStationLampWorld.xz - vec2(${f3(x)}, ${f3(z)}); w45H += exp(-dot(w45Q${i}, w45Q${i}) / ${f3(H.radius ** 2)});`).join('')}
  totalEmissiveRadiance += w45In * min(w45H, 1.0) * ${f3(H.gain)} * ${v3(H.colour)} * diffuseColor.rgb;
}
// waverley-wb-halo-w45-end`;
}

/** Item 2b (wv-waverley-bridge-east night, x 0-560 y 440-800, both scorers: "a warm gradient on the near parapet with no lamp in view",
 *  mean 61/46/34, unchanged by wave 43's easing): the lamp is wave 43's W43_PARAPET.lamp, 8.4 m left of the frame, so its light cannot be
 *  tied to a lamp the reader sees. It is taken out instead: past `fade` m of that lamp (the same `reach` and `top` as wave 43's block) the
 *  lamp light on the near parapet falls a further to `keep`, so across the frame it is `keep` x wave 43's 0.62 (about 0.2 of BASE's own),
 *  and the parapet reads moonlit stone with only a warm edge at the frame's left. The footway pool (wave 43's deck block) stays. ASSUMED. */
export const WB_EAST_PARAPET_W45 = { fade: [2, 5] as const, keep: 0.35 } as const;
export function eastParapetGlsl(): string {
  const P = W43_PARAPET, E = WB_EAST_PARAPET_W45;
  return `
// w45-east-parapet-begin
{ float w45E = length(vStationLampWorld.xz - vec2(${f3(P.lamp[0])}, ${f3(P.lamp[1])}));
  if (uStationLampLevel > 0.0 && w45E < ${f3(P.reach)} && vStationLampWorld.y < ${f3(P.top)})
   totalEmissiveRadiance *= mix(1.0, ${f3(E.keep)}, smoothstep(${f3(E.fade[0])}, ${f3(E.fade[1])}, w45E) * (1.0 - smoothstep(${f3(P.reach - 2)}, ${f3(P.reach)}, w45E)));
}
// w45-east-parapet-end`;
}

/** Item 4 (wv-north-bridge-west night, x 450-1130 y 290-365, both scorers: "the spandrel arcade is lit evenly, a mild flat wash"): the
 *  street and springing washes (waverley-night.ts north-bridge-wash, `streetWash` and, pass 3, `archWash`) on everything within `depth` m under the deck (the arcade, its heads
 *  and plates; faded out over the next 1.5 m, so the ribs, piers and the springing wash keep theirs) is graded along the bridge from the
 *  west-kerb standards (NB_LAMP_HEADS whose across-bridge coordinate is the lower, `kerb`; MEASURED from the list: about 37 m apart, the
 *  east kerb's between them): `peak` under each lamp falling as a Gaussian of `reach` m to `floor`, so the arcade reads lit in pools under
 *  the lamps the reader sees on the parapet, darker between. peak and floor are set so the mean over a 37 m bay stays about BASE's
 *  (floor + (peak - floor) x 0.43 = 0.99: the view mean must not fall). ASSUMED, tuned against the capture. */
// Pass 2 (own capture br45a: 1.45 / 0.65 moved the arcade only +-10 %, x 450-900 y 325-365, still even at native size): 1.7 / 0.45,
// the same bay mean (0.45 + 1.25 x 0.43 = 0.99).
// Pass 3 (own capture br45b: still near-even at native size, x 440-1140 y 290-365 moved under 15 %: the posts take most of their light from
// the springing wash, `archWash`, centred on the arcade's own level): the grade takes both washes, down to `depth` 5 m (the arcade's
// depth at the haunches), faded out over the next 1.5 m, so the pier shafts below keep theirs.
export const NB_ARCADE_GRADE_W45 = { depth: 5, peak: 1.7, floor: 0.45, reach: 9, kerb: 122 } as const;
const NB_AXIS = [0.272, 0.962] as const; // NB_PARAPET_NIGHT.axis (waverley-night.ts): along North Bridge
export const nbWestLamps = (): [number, number][] =>
  NB_LAMP_HEADS.filter(([x, , z]) => NB_AXIS[1] * x! - NB_AXIS[0] * z! < NB_ARCADE_GRADE_W45.kerb).map(([x, , z]) => [x!, z!]);
export function arcadeGradeGlsl(): string {
  const G = NB_ARCADE_GRADE_W45, A = v2(NB_AXIS);
  return `
  // w45-nb-arcade-begin
  float w45Ar = 0.0;${nbWestLamps().map(([x, z], i) => `\n  float w45A${i} = dot(vStationLampWorld.xz - vec2(${f3(x)}, ${f3(z)}), ${A}); w45Ar += exp(-w45A${i} * w45A${i} / ${f3(G.reach ** 2)});`).join('')}
  float w45Ak = mix(1.0, mix(${f3(G.floor)}, ${f3(G.peak)}, min(w45Ar, 1.0)), 1.0 - smoothstep(${f3(G.depth)}, ${f3(G.depth + 1.5)}, belowDeck));
  streetWash *= w45Ak;
  archWash *= w45Ak;
  // w45-nb-arcade-end`;
}
function v2(p: readonly number[]) { return `vec2(${p.map(f3).join(', ')})`; }

/** Item 2a (wv-waverley-bridge-east night, x 327-340 y 397-410, both scorers: "an isolated bright square, 248/196/152", after wave 44's
 *  frame): MEASURED on 6e336ca8 at 8x, the ramp lantern now shows its iron frame, but its 4 x 5 px pane is near-white peach, as bright as
 *  the floodlit hotel's brightest windows, with nothing round it lit. After dark each of wave 43's ramp lanterns' panes (the same boxes)
 *  takes `pane` of its glow, a lower, deeper amber (and its glass `glass` of its albedo), so it reads as a small warm lamp in the dusk, not a white square. ASSUMED. */
// Pass 2 (own capture br45a: (0.6, 0.48, 0.34) MEASURED the pane 236/162/134, hue 9, a salmon pink, not amber: ACES mixes the channels,
// and the pale glass's own moon and sky light kept its blue): the glow (0.45, 0.42, 0.12), set by inverting three's ACES fit from
// BASE's 248/196/152 toward about 225/140/60 (hue 29), and the glass's albedo `glass` of itself, so the moonlight on it drops too.
export const LANTERN_PANE_W45 = { pane: [0.45, 0.42, 0.12] as readonly number[], glass: 0.4 } as const;
export function lanternPaneGlsl(): string {
  return `
// w45-lantern-begin
if (uW43Level > 0.0) {
  vec3 l45W = cameraPosition - vViewPosition * mat3(viewMatrix);
  float l45In = 0.0;
${W43_LANTERNS.boxes.map(([c, h], i) => `  vec3 l45Q${i} = abs(l45W - ${v3(c)}) / ${v3(h)}; l45In = max(l45In, step(max(l45Q${i}.x, max(l45Q${i}.y, l45Q${i}.z)), 1.2));`).join('\n')}
  totalEmissiveRadiance *= mix(vec3(1.0), ${v3(LANTERN_PANE_W45.pane)}, l45In * uW43Level);
  diffuseColor.rgb *= mix(1.0, ${f3(LANTERN_PANE_W45.glass)}, l45In * uW43Level);
}
// w45-lantern-end`;
}

export const frontageNightW45 = (src: string, halo: string) =>
  afterMarkW44(afterMarkW44(afterMarkW44(src, '// waverley-wb-grade-w44-end', halo), '// w43-parapet-end', eastParapetGlsl()), '// waverley-w32-nb-under-roof-end', arcadeGradeGlsl());
export const lanternNightW45 = (src: string) => afterMarkW44(src, '// w44-lantern-end', lanternPaneGlsl());

/** After dark only: wraps the frontage paint's and the ramp lanterns' night programs (one call from waverley-night.ts, after wave 44's). */
export function nightW45(scene: THREE.Object3D, hasNight: () => boolean, nightPrograms: THREE.Material[], undo: (() => void)[]): void {
  const wb = scene.getObjectByName('waverley-frontage')?.userData.frontage?.waverleyBridge as { frame: Frame; deck: (p: [number, number]) => number } | undefined;
  if (!wb) return;
  const lamps = WAVERLEY_BRIDGE_LAMPS.at(wb.frame.length).map((s) => wb.frame.at(s, WAVERLEY_BRIDGE_LAMPS.sides[0]!));
  const halo = parapetHaloGlsl(wb.frame, wb.deck, lamps);
  const wrap = (name: string, tag: string, edit: (src: string) => string) => {
    const m = (scene.getObjectByName(name) as THREE.Mesh | undefined)?.material as THREE.Material | undefined;
    if (!m || Array.isArray(m)) return;
    const before = m.onBeforeCompile, key = m.customProgramCacheKey;
    m.onBeforeCompile = (shader, renderer) => { before.call(m, shader, renderer); if (hasNight()) shader.fragmentShader = edit(shader.fragmentShader); };
    m.customProgramCacheKey = () => key.call(m) + (hasNight() ? `-w45-${tag}` : '');
    nightPrograms.push(m); m.needsUpdate = true;
    undo.push(() => { m.onBeforeCompile = before; m.customProgramCacheKey = key; m.needsUpdate = true; });
  };
  wrap('waverley-frontage-structure', 'wb', (src) => frontageNightW45(src, halo));
  wrap('waverley-ramp-lanterns', 'lantern', lanternNightW45);
}
