// Wave 44 bridges (frontage baselines d9e12bbb s1 and s2, F4): the void under Waverley Bridge's deck near-black by day, as R-wv2-b.
// Kept out of waverley-frontage-bridges.ts, which sits at its compressed-size budget. Shader only: no triangle and no draw.
import type * as THREE from 'three';
import { WAVERLEY_BRIDGE_LAMPS, WAVERLEY_BRIDGE_SHADE } from './waverley-frontage-bridges.ts';
import { W43_LANTERNS } from './waverley-night-w43.ts';

/** Both scorers, F4: "the space under the deck (wv-waverley-bridge-mound y 487-560) is brighter than R-wv2-b's near-black void".
 *  MEASURED on d9e12bbb (median luma): the void between the canopies 14-30 (x 560-690 y 485-505: 24; x 950-1080 y 485-500: 14) against
 *  the parapet's 169, 0.08-0.18; R-wv2-b right under the girders 5 against its parapet's 173, 0.03, near-black down to the canopy
 *  roofs, the platforms under them reading again (50 at y 740-780 of 1200). Wave 28's veil (waverley-bridges-w28.ts, 0.95 under the
 *  girders, eased to the veil's own 0.62 by its grade 0.7) left 5-7 % of what stands under the deck: with the veil blended in linear
 *  light that still renders as 20-30 sRGB. By day the veil now takes `top` of opacity from the girders down to `grade[0]` of its height
 *  (the veil's per-vertex grade: 0 at the girders, 1 at its foot), easing to none by `grade[1]`, so the deck's shadow reads black as far
 *  down as the canopy roofs (about 0.65 of the grade) and the platforms and kiosks below them still read through the veil's own 0.62 (the
 *  wave-7 lead ruling). At night the term is off (the same day share as wave 28's, from the opacity the night thins), so 22:00 keeps
 *  its lamplit under-deck. ASSUMED `top` and grades, set against the photo's ratio. */
export const WAVERLEY_VOID_W44 = { top: 0.99, grade: [0.45, 0.8] as readonly number[] } as const;

export const voidGlslW44 = (): string => {
  const day = WAVERLEY_BRIDGE_SHADE.opacity, night = day * (1 - WAVERLEY_BRIDGE_SHADE.night), [g0, g1] = WAVERLEY_VOID_W44.grade;
  return `\ndiffuseColor.a=max(diffuseColor.a,${WAVERLEY_VOID_W44.top.toFixed(3)}*vShadeAlpha*(1.0-smoothstep(${g0!.toFixed(3)},${g1!.toFixed(3)},vColor.r))*clamp((opacity-${night.toFixed(4)})/${(day - night).toFixed(4)},0.0,1.0));// waverley-void-w44`;
};

// ---- night ----
type Frame = { length: number; at(s: number, t: number): [number, number] };
const f3 = (v: number) => v.toFixed(3);

/** Brief item 4b (wv-waverley-bridge-mound night, x 205-1280 y 425-487: "the parapet carries an even wash with no visible source"):
 *  MEASURED on d9e12bbb, the outward parapet's median luma 57-58 everywhere between its four lamp pools (102-104 at x 250, 545, 860,
 *  1170), the moon and sky light on the pale stone, as bright 12 m from a lamp as 3 m. After dark the moon and sky light on Waverley
 *  Bridge's west parapet and cornice (within `band` m of its west edge, from `below` m under the deck to its coping) falls away from
 *  the deck lamps (WAVERLEY_BRIDGE_LAMPS, the west kerb's): to `floor` of itself where no lamp is near, whole within each lamp's Gaussian
 *  `reach` m, so the stone reads lit by the lamps along it and dim between, not washed evenly. The pools' own warm light (waverley-
 *  night.ts, wave 6) is untouched. ASSUMED floor and reach. */
export const WB_PARAPET_GRADE_W44 = { floor: 0.55, reach: 9, band: 1.2, below: 0.7, top: 1.3 } as const;
/** Pass 2 (the p1 LAND score: "still mostly a cool blue moonlit band with warm patches, not distinct pools"; the coordinator: no further
 *  dimming, night light additive): inside the same band each west-kerb lamp adds a warmer, tighter core to its wave-6 pool on the
 *  parapet and cornice, `gain` of the lamp's `colour` over the stone's albedo at the lamp, falling as a Gaussian of `radius` m (half by
 *  about 1.5 m, a hundredth by 3.9 m), so each pool reads bright and warm at its lamp and grades softly into the moonlit stone.
 *  ASSUMED, tuned against the capture (no channel at the core clips). */
export const WB_PARAPET_CORE_W44 = { gain: 0.24, radius: 1.8, colour: [1, 0.52, 0.18] as readonly number[] } as const;

export function parapetGradeGlsl(frame: Frame, deck: (p: [number, number]) => number, lamps: readonly [number, number][]): string {
  const G = WB_PARAPET_GRADE_W44, C = WB_PARAPET_CORE_W44, a = frame.at(0, 0), b = frame.at(frame.length, 0), da = deck(a), db = deck(b);
  const ab = [b[0] - a[0], b[1] - a[1]], l2 = ab[0]! ** 2 + ab[1]! ** 2;
  return `
// waverley-wb-grade-w44-begin
if (uStationLampLevel > 0.0) {
  vec2 w44P = vStationLampWorld.xz - vec2(${f3(a[0])}, ${f3(a[1])});
  float w44U = clamp(dot(w44P, vec2(${f3(ab[0]!)}, ${f3(ab[1]!)})) / ${f3(l2)}, 0.0, 1.0);
  float w44D = length(w44P - w44U * vec2(${f3(ab[0]!)}, ${f3(ab[1]!)}));
  float w44Y = vStationLampWorld.y - (${f3(da)} + ${f3(db - da)} * w44U);
  float w44In = step(w44D, ${f3(G.band)}) * step(${f3(-G.below)}, w44Y) * step(w44Y, ${f3(G.top)}) * uStationLampLevel;
  float w44L = 0.0;${lamps.map(([x, z], i) => `\n  vec2 w44Q${i} = vStationLampWorld.xz - vec2(${f3(x)}, ${f3(z)}); w44L += exp(-dot(w44Q${i}, w44Q${i}) / ${f3(G.reach ** 2)});`).join('')}
  float w44K = mix(1.0, mix(${f3(G.floor)}, 1.0, min(w44L, 1.0)), w44In);
  float w44C = 0.0;${lamps.map((_, i) => `\n  w44C += exp(-dot(w44Q${i}, w44Q${i}) / ${f3(C.radius ** 2)});`).join('')}
  totalEmissiveRadiance += w44In * min(w44C, 1.0) * ${f3(C.gain)} * vec3(${C.colour.map(f3).join(', ')}) * diffuseColor.rgb;
  reflectedLight.directDiffuse *= w44K;
  reflectedLight.indirectDiffuse *= w44K;
}
// waverley-wb-grade-w44-end`;
}

/** Brief item 4a (wv-waverley-bridge-east night, x 327-340 y 397-410: "one isolated bright square"): MEASURED (Node raycast from the
 *  frozen camera) the ramp lantern at (-51.47, 10.6, 40.98), 29 m off, one of wave 43's framed lanterns (W43_LANTERNS); its iron frame,
 *  the outer 0.3-0.5 of each half width, is 1-2 px there (the lantern 9.5 px wide, 0.4 m), so the glazed core reads as the whole box,
 *  243-251 sRGB across x 327-339. After dark each of those lanterns' frames now starts at `frame[0]` of the half width, whole by
 *  `frame[1]` (about 3 px of dark iron round a 4 x 5 px pane at 29 m), and the pane's glow is a further `glow` of wave 43's, so it
 *  reads a lantern with a lit pane, not a lit square. ASSUMED. */
export const LANTERN_W44 = { frame: [0.36, 0.48] as const, glow: 0.8 } as const;
export function lanternGlslW44(): string {
  const L = W43_LANTERNS, v3 = (p: readonly number[]) => `vec3(${p.map(f3).join(', ')})`;
  return `
// w44-lantern-begin
if (uW43Level > 0.0) {
  vec3 l44W = cameraPosition - vViewPosition * mat3(viewMatrix);
  vec3 l44Q = vec3(9.0);
${L.boxes.map(([c, h], i) => `  vec3 l44Q${i} = abs(l44W - ${v3(c)}) / ${v3(h)}; if (max(l44Q${i}.x, max(l44Q${i}.y, l44Q${i}.z)) < 1.2) l44Q = l44Q${i};`).join('\n')}
  if (l44Q.y < 1.2) {
    float l44F = smoothstep(${f3(LANTERN_W44.frame[0])}, ${f3(LANTERN_W44.frame[1])}, max(min(l44Q.x, l44Q.z), l44Q.y)) * uW43Level;
    totalEmissiveRadiance *= mix(${f3(LANTERN_W44.glow)}, 0.0, l44F);
    diffuseColor.rgb *= mix(1.0, ${f3(L.iron)}, l44F);
  }
}
// w44-lantern-end`;
}
export const lanternNightW44 = (src: string) => afterMarkW44(src, '// w43-lantern-end', lanternGlslW44());

/** `src` with `code` on a new line after the line holding `mark`; unchanged if the mark is absent (outside any onBeforeCompile hook). */
export function afterMarkW44(src: string, mark: string, code: string): string {
  const i = src.indexOf(mark);
  if (i < 0) return src;
  const j = src.indexOf('\n', i);
  return j < 0 ? src + '\n' + code : src.slice(0, j + 1) + code + '\n' + src.slice(j + 1);
}
export const frontageNightW44 = (src: string, code: string) => afterMarkW44(src, '// waverley-bridge-parapet-moon-end', code);

/** After dark only: wraps the frontage paint's and the ramp lanterns' night programs (one call from waverley-night.ts, after wave 43's). */
export function nightW44(scene: THREE.Object3D, hasNight: () => boolean, nightPrograms: THREE.Material[], undo: (() => void)[]): void {
  const wb = scene.getObjectByName('waverley-frontage')?.userData.frontage?.waverleyBridge as { frame: Frame; deck: (p: [number, number]) => number } | undefined;
  if (!wb) return;
  const lamps = WAVERLEY_BRIDGE_LAMPS.at(wb.frame.length).map((s) => wb.frame.at(s, WAVERLEY_BRIDGE_LAMPS.sides[0]!));
  const code = parapetGradeGlsl(wb.frame, wb.deck, lamps);
  const wrap = (name: string, tag: string, edit: (src: string) => string) => {
    const m = (scene.getObjectByName(name) as THREE.Mesh | undefined)?.material as THREE.Material | undefined;
    if (!m || Array.isArray(m)) return;
    const before = m.onBeforeCompile, key = m.customProgramCacheKey;
    m.onBeforeCompile = (shader, renderer) => { before.call(m, shader, renderer); if (hasNight()) shader.fragmentShader = edit(shader.fragmentShader); };
    m.customProgramCacheKey = () => key.call(m) + (hasNight() ? `-w44-${tag}` : '');
    nightPrograms.push(m); m.needsUpdate = true;
    undo.push(() => { m.onBeforeCompile = before; m.customProgramCacheKey = key; m.needsUpdate = true; });
  };
  wrap('waverley-frontage-structure', 'wb', (src) => frontageNightW44(src, code));
  wrap('waverley-ramp-lanterns', 'lantern', lanternNightW44);
}
