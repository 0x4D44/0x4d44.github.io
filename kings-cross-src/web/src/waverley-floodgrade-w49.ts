// Wave 49 frontage floods graded at night (F6, F2, F5; frontage baselines d5a4b8d6 s1 and s2, night notes). Night only: every block sits in
// a program compiled only after dark (hasNight), so no day shader byte moves. Shader only: no triangle, no draw. Each block runs last, just
// before the outgoing light sums the terms, and scales or re-tints the light already there (never below zero).
import * as THREE from 'three';
import { atMarkW46, BALMORAL_STAGE_W46 } from './waverley-frontnight-w46.ts';
import { NORTH_BRIDGE } from './waverley-frontage-bridges.ts';

const f3 = (v: number) => v.toFixed(3);
const v2 = (p: readonly number[]) => `vec2(${p.map(f3).join(', ')})`;
const v3 = (p: readonly number[]) => `vec3(${p.map(f3).join(', ')})`;
/** `c` scaled to luma 1, so a light re-tinted by it keeps its luma. */
const unit = (c: readonly number[]) => { const l = 0.2126 * c[0]! + 0.7152 * c[1]! + 0.0722 * c[2]!; return c.map((v) => v / l); };
const LUMA = 'vec3(0.2126, 0.7152, 0.0722)';
const MARK = 'vec3 outgoingLight';

/** Item 1 (wv-balmoral-east-end night, x 300-950 y 560-710, both baselines: "the base of the flood is a strong orange"). MEASURED on
 *  d5a4b8d6: mean (116,79,47), luma 86, saturation 0.62 on the lit stone (the balcony band and first floor 0.66), against the clock stage's
 *  floodlit buff, saturation about 0.4 (wave 46). On the hotel's warm stone (its light red over green over blue, not the lit rooms, the
 *  shop fascias, glass brighter than `glass` linear luma, lead or slate), below the cornice: the light takes the stage's sodium-white
 *  sandstone buff (BALMORAL_STAGE_W46.hue, luma 1, so the luma is kept) by `desat[0]` up to `rise[0]` m, easing to `desat[1]` by
 *  `rise[1]` m so there is no hue seam up the wall; and the ground floor is graded, `foot` at the pavement falling to `head` at the
 *  balcony (8 m), back to 1 by `band[1]` m, so it stays the brightest band but is lit from its foot, with a pool per 4.2 m bay (the wave-6
 *  stone grade's own bay phase, gradePool) of +-`bay`, fading out by `bayTop` m. ASSUMED, tuned on the capture. */
// Pass 2 (own capture fg1: the box went to saturation 0.53, and the red fascias, linear red over green over blue too, turned brown round
// a red fanlight): only warm stone, its green at least `hueGate` of the way from its blue to its red (orange stone about 0.3, the red
// fascias under 0.1), and a paler buff than the stage's, `hue` (linear, luma 1: display saturation about 0.35 at the base's luma).
export const BALMORAL_BASE_W49 = { hue: [1.42, 0.925, 0.53] as readonly number[], hueGate: [0.12, 0.2] as const, desat: [0.85, 0.5] as const, rise: [10, 20] as const, foot: 1.12, head: 0.88, band: [11, 15] as const,
  bay: 0.14, bayTop: [4, 9] as const, glass: 0.3, cornice: [23, 25] as const } as const;
export function baseW49Glsl(base: number, zone: string, room = '0.0'): string {
  const B = BALMORAL_BASE_W49;
  return `
// w49-flood-base-begin
{ float fb49H = vStationLampWorld.y - ${f3(base)};
  float fb49Z = (${zone}) * uStationLampLevel * (1.0 - smoothstep(${f3(B.cornice[0])}, ${f3(B.cornice[1])}, fb49H));
  vec3 fb49O = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + totalEmissiveRadiance;
  float fb49L = dot(fb49O, ${LUMA});
  float fb49Stone = step(fb49O.b, fb49O.g) * step(fb49O.g, fb49O.r) * smoothstep(${f3(B.hueGate[0])}, ${f3(B.hueGate[1])}, (fb49O.g - fb49O.b) / max(fb49O.r - fb49O.b, 1e-5)) * (1.0 - smoothstep(${f3(B.glass * 0.7)}, ${f3(B.glass)}, fb49L)) * (1.0 - clamp(${room}, 0.0, 1.0)) * fb49Z;
  if (fb49Stone > 0.0) {
    float fb49W = mix(${f3(B.desat[0])}, ${f3(B.desat[1])}, smoothstep(${f3(B.rise[0])}, ${f3(B.rise[1])}, fb49H));
    float fb49Bay = cos(6.2832 * fract((vStationLampWorld.x + vStationLampWorld.z) / 4.2));
    float fb49G = mix(${f3(B.foot)}, ${f3(B.head)}, smoothstep(0.5, 8.0, fb49H)) * mix(1.0, ${f3(1 / B.head)}, smoothstep(${f3(B.band[0])}, ${f3(B.band[1])}, fb49H))
      * (1.0 + ${f3(B.bay)} * fb49Bay * (1.0 - smoothstep(${f3(B.bayTop[0])}, ${f3(B.bayTop[1])}, fb49H)));
    vec3 fb49Lit = mix(fb49O, fb49L * ${v3(unit(B.hue))}, fb49W) * fb49G;
    totalEmissiveRadiance += (fb49Lit - fb49O) * fb49Stone;
  }
}
// w49-flood-base-end`;
}

/** Item 2 (wv-balmoral-east-end night, x 555-735 y 150-400, both baselines: "the tower is a fairly flat gold"). MEASURED on d5a4b8d6: the
 *  box (93,70,50), saturation 0.52, the shaft even from the body's cornice to the corbel table. On the shaft (`from` m to the corbel table
 *  at 40.6 m; the stage and dials over it keep wave 46's grade): the light takes the stage's buff by `desat`; it falls off with height from
 *  the cornice floods at its foot, `foot` to `top` from `fall[0]` to `fall[1]` m; each face is a pool, falling by `edge` toward its
 *  corners (as wave 46's stage); and on the tower's own wall (not the corbels) the corbel table shades the top `shade[0]`-`shade[1]` m by
 *  `shadeK` from the gallery lamps over it. ASSUMED, tuned on the capture. */
// Pass 3 (own capture fg2: the shaft x 620-700 y 280-380 saturation 0.58 -> 0.565 only, still gold beside the buff stage): desat 0.9 (was 0.6).
export const BALMORAL_SHAFT_W49 = { from: [24.8, 25.6] as const, to: [40.3, 40.8] as const, desat: 0.9, foot: 1.3, top: 0.72,
  fall: [26.5, 39] as const, edge: 0.3, shade: [37.6, 40.2] as const, shadeK: 0.18 } as const;
// Pass 2 (own capture fg1: under the corbel table the shaft's top fell 124 -> 87 at x 620-700 y 250-265, a step toward the abrupt drop
// wave 9 lifted): the shade softer, 0.18 (was 0.3) over 2.6 m (was 1.8 m).
export function shaftW49Glsl(base: number, zone: string, centre: readonly [number, number], half: number, wall: boolean): string {
  const S = BALMORAL_SHAFT_W49;
  return `
// w49-flood-shaft-begin
{ float fs49H = vStationLampWorld.y - ${f3(base)};
  float fs49Z = (${zone}) * uStationLampLevel * smoothstep(${f3(S.from[0])}, ${f3(S.from[1])}, fs49H) * (1.0 - smoothstep(${f3(S.to[0])}, ${f3(S.to[1])}, fs49H));
  if (fs49Z > 0.0) {
    vec3 fs49O = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + totalEmissiveRadiance;
    vec2 fs49N = normalize(normalize(vStationLampNormal).xz + vec2(1e-4, 0.0));
    float fs49U = abs(dot(vStationLampWorld.xz - ${v2(centre)}, vec2(-fs49N.y, fs49N.x))) / ${f3(half)};
    float fs49G = mix(${f3(S.foot)}, ${f3(S.top)}, smoothstep(${f3(S.fall[0])}, ${f3(S.fall[1])}, fs49H)) * (1.0 - ${f3(S.edge)} * smoothstep(0.25, 1.0, fs49U))${wall ? `
      * (1.0 - ${f3(S.shadeK)} * smoothstep(${f3(S.shade[0])}, ${f3(S.shade[1])}, fs49H))` : ''};
    vec3 fs49Lit = mix(fs49O, dot(fs49O, ${LUMA}) * ${v3(unit(BALMORAL_STAGE_W46.hue))}, ${f3(S.desat)}) * fs49G;
    totalEmissiveRadiance += (fs49Lit - fs49O) * fs49Z;
  }
}
// w49-flood-shaft-end`;
}

/** Item 3 (wv-north-bridge-west night, x 450-1130 y 290-365, both baselines: "the spandrel arcade is lit evenly"). The arcade band (wave
 *  46's: from just under the deck line down to 5 m, out by 6.5 m) is lit from below: its whole light rises from `top` under the deck line
 *  to 1 at `rise[1]` m down (so the short bays over each arch's crown stay dim and the tall bays by the piers are bright at their foot),
 *  and along the bridge it falls from `pier` beside each pier (NORTH_BRIDGE.piers) to `mid` over `reach` m toward mid-span. ASSUMED. */
export const NB_UPLIGHT_W49 = { band: [0.05, 1.3, 5, 6.5] as const, top: 0.5, rise: [0.6, 4.5] as const, pier: 1.2, mid: 0.6, reach: 12 } as const;
export function arcadeW49Glsl(frame: { length: number; at(s: number, t: number): [number, number] }): string {
  const U = NB_UPLIGHT_W49, a = frame.at(0, 0.5), b = frame.at(frame.length, 0.5), l = Math.hypot(b[0] - a[0], b[1] - a[1]);
  const ax = [(b[0] - a[0]) / l, (b[1] - a[1]) / l];
  return `
// w49-nb-uplight-begin
if (vNorthBridgeDeck > 0.0 && uStationLampLevel > 0.0) {
  float nu49B = vNorthBridgeDeck - vStationLampWorld.y;
  float nu49Band = smoothstep(${f3(U.band[0])}, ${f3(U.band[1])}, nu49B) * (1.0 - smoothstep(${f3(U.band[2])}, ${f3(U.band[3])}, nu49B)) * uStationLampLevel;
  float nu49S = dot(vStationLampWorld.xz - ${v2(a)}, ${v2(ax)});
  float nu49D = 1e4;${NORTH_BRIDGE.piers.map(([p, q]) => ` nu49D = min(nu49D, max(max(${f3(p)} - nu49S, nu49S - ${f3(q)}), 0.0));`).join('')}
  float nu49K = mix(${f3(U.top)}, 1.0, smoothstep(${f3(U.rise[0])}, ${f3(U.rise[1])}, nu49B)) * mix(${f3(U.mid)}, ${f3(U.pier)}, exp(-nu49D / ${f3(U.reach)}));
  totalEmissiveRadiance += (reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + totalEmissiveRadiance) * (nu49K - 1.0) * nu49Band;
}
// w49-nb-uplight-end`;
}

/** Item 4 (wv-waverley-steps night, x 0-150 y 0-500, s1: "a strong warm wash on the left stone at the top"). MEASURED on d5a4b8d6: mean
 *  (81,64,42), luma 67, p95 116, saturation 0.49; the stone there is the steps wall's head pier (x 20.6-22.8, z -122.7..-120, y 15.9-19.1,
 *  by ray from the frozen camera). On the steps wall's walls (not its treads) within `x` and up to `z[0]` m, fading out by `z[1]` m down
 *  the run: a graded spill from the street lamps over the head, `low` at the landing (`y[0]`) rising to `high` at `y[1]`, the stone's
 *  warmth taken `desat` of the way to the stage's buff. ASSUMED. */
export const STEPS_SPILL_W49 = { x: [19, 25] as const, z: [-121.5, -118.5] as const, y: [15.8, 19.8] as const, low: 0.35, high: 0.7, desat: 0.6 } as const;
// Pass 2 (own capture fg1: the canopy's pale column at x 120-220, in the same mesh, went muddy brown; the stone's saturation 0.49 -> 0.53):
// warm vertex colours only (red over blue by 0.05; the column's is (0.74,0.76,0.76), the pier's (0.51,0.47,0.37)), and desat 0.6 (was 0.4).
export function stepsSpillW49Glsl(): string {
  const S = STEPS_SPILL_W49;
  return `
// w49-steps-spill-begin
{ float ss49Z = uStationLampLevel * step(${f3(S.x[0])}, vStationLampWorld.x) * step(vStationLampWorld.x, ${f3(S.x[1])})
    * (1.0 - smoothstep(${f3(S.z[0])}, ${f3(S.z[1])}, vStationLampWorld.z)) * (1.0 - smoothstep(0.5, 0.8, normalize(vStationLampNormal).y));
#ifdef USE_COLOR
  ss49Z *= step(vColor.b + 0.05, vColor.r);
#endif
  if (ss49Z > 0.0) {
    vec3 ss49O = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + totalEmissiveRadiance;
    float ss49K = mix(${f3(S.low)}, ${f3(S.high)}, smoothstep(${f3(S.y[0])}, ${f3(S.y[1])}, vStationLampWorld.y));
    vec3 ss49Lit = mix(ss49O, dot(ss49O, ${LUMA}) * ${v3(unit(BALMORAL_STAGE_W46.hue))}, ${f3(S.desat)}) * ss49K;
    totalEmissiveRadiance += (ss49Lit - ss49O) * ss49Z;
  }
}
// w49-steps-spill-end`;
}

/** After dark only: wraps the Balmoral facade's, the tower's, the frontage trim's and the steps wall's night programs (one call from
 *  waverley-night.ts, after wave 46's, so each block lands after wave 46's before the outgoing light). */
export function nightW49Floodgrade(scene: THREE.Object3D, hasNight: () => boolean, nightPrograms: THREE.Material[], undo: (() => void)[]): void {
  const fr = scene.getObjectByName('waverley-frontage')?.userData.frontage;
  const base = fr?.P as number | undefined;
  const hotel = scene.getObjectByName('waverley-balmoral-facade'), towerMesh = scene.getObjectByName('waverley-balmoral-tower');
  const hb = hotel ? new THREE.Box3().setFromObject(hotel) : new THREE.Box3();
  const tb = towerMesh ? new THREE.Box3().setFromObject(towerMesh) : new THREE.Box3();
  if (!tb.isEmpty()) hb.union(tb);
  const box = (b: THREE.Box3, pad: number) => `step(${f3(b.min.x - pad)}, vStationLampWorld.x) * step(vStationLampWorld.x, ${f3(b.max.x + pad)}) * step(${f3(b.min.z - pad)}, vStationLampWorld.z) * step(vStationLampWorld.z, ${f3(b.max.z + pad)})`;
  const centre: [number, number] = [(tb.min.x + tb.max.x) / 2, (tb.min.z + tb.max.z) / 2];
  const half = tb.isEmpty() ? 1 : 0.5 * Math.min(tb.max.x - tb.min.x, tb.max.z - tb.min.z) / 1.234; // as wave 46's stage (ASSUMED square shaft)
  const nbFrame = fr?.northBridge?.frame as { length: number; at(s: number, t: number): [number, number] } | undefined;
  const wrap = (name: string, tag: string, edit: (src: string) => string) => {
    const m = (scene.getObjectByName(name) as THREE.Mesh | undefined)?.material as THREE.Material | undefined;
    if (!m || Array.isArray(m)) return;
    const before = m.onBeforeCompile, key = m.customProgramCacheKey;
    m.onBeforeCompile = (shader, renderer) => { before.call(m, shader, renderer); if (hasNight()) shader.fragmentShader = edit(shader.fragmentShader); };
    m.customProgramCacheKey = () => key.call(m) + (hasNight() ? `-w49-${tag}` : '');
    nightPrograms.push(m); m.needsUpdate = true;
    undo.push(() => { m.onBeforeCompile = before; m.customProgramCacheKey = key; m.needsUpdate = true; });
  };
  if (base !== undefined && !hb.isEmpty()) {
    wrap('waverley-balmoral-facade', 'base', (s) => atMarkW46(s, MARK, baseW49Glsl(base, '1.0', s.includes('vec3 roomEmission') ? 'max(roomEmission.r, max(roomEmission.g, roomEmission.b)) * 12.0' : '0.0'), true));
    if (!tb.isEmpty()) wrap('waverley-balmoral-tower', 'shaft', (s) => atMarkW46(s, MARK, shaftW49Glsl(base, '1.0', centre, half, true), true));
  }
  wrap('waverley-frontage-structure', 'front', (s) => {
    let out = s;
    if (base !== undefined && !hb.isEmpty()) {
      const offBridge = s.includes('vNorthBridgeDeck') ? 'step(vNorthBridgeDeck, 0.0)' : '1.0';
      out = atMarkW46(out, MARK, baseW49Glsl(base, `${box(hb, 3)} * ${offBridge}`), true);
      // pass 3 (own capture fg2: the lit stack 3-5 m west of the tower, x 550-600 y 280-300, fell (77,60,49) -> (60,44,32) inside the
      // 2 m pad): the tower's own stonework only (paintStone.y 2, as the wave-17 tower-foot light), inside a 0.3 m pad
      const own = s.includes('vPaintStone') ? 'step(1.5, vPaintStone.y)' : '0.0';
      if (!tb.isEmpty()) out = atMarkW46(out, MARK, shaftW49Glsl(base, `${box(tb, 0.3)} * ${offBridge} * ${own}`, centre, half, false), true);
    }
    if (nbFrame && s.includes('vNorthBridgeDeck')) out = atMarkW46(out, MARK, arcadeW49Glsl(nbFrame), true);
    return out;
  });
  wrap('waverley-steps-wall', 'steps', (s) => atMarkW46(s, MARK, stepsSpillW49Glsl(), true));
}
