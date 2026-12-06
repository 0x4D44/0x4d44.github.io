// Wave 28 (F3, frontage baseline b415d3d0 s1, item 2: "the lamp standards are plain poles", wv-north-bridge-west x 210 and x 545-610,
// y 120-300; R-wv1-a shows ornate black standards along North Bridge's parapets: a pedestal, a shaft, a swan-neck bracket and a lantern
// hung at its end). North Bridge's street lamps (the scene's own lamp spots on that deck, waverley-lamps.ts) take this cast-iron standard
// in place of the generic steel post (streetlights.ts lampGeometry), one instanced draw for all of them. The lantern hangs where the
// generic head is (streetlights.ts headOf: ARM out, POST_HEIGHT + 0.12 up, scaled with the post), so the night's halo sits in it.
// Every part is drawn at a size that stays 3 px or more across from the frozen F3 eye (the nearest lamp 70 m off, the far ones 160 m;
// about 9-20 px a metre at 1.13 scale): the bracket a solid swan-neck web, not a thin rod. Sizes ASSUMED (R-wv1-a, photo-scaled against
// the parapet); the black ASSUMED.
import * as THREE from 'three';
import type { Pt } from '../../core/geo.ts';
import type { LampSpot } from '../../core/streetlights.ts';
import { Batch, rgb } from './materials.ts';
import type { Rgb, V3 } from './materials.ts';
import { POST_HEIGHT } from './streetlights.ts';

/** The standard's parts, metres at POST_HEIGHT (an instance scales them with its post). The lantern's middle is the generic head's place
 *  (`arm` out, POST_HEIGHT + 0.12 up). ASSUMED sizes, photo-scaled off R-wv1-a. */
export const NB_STANDARD = {
  arm: 1.72,
  /** the square pedestal: half-width and height */
  pedestal: [0.23, 0.9] as readonly number[],
  /** the flared cap over it: half-width at its foot and top, its top */
  flare: [0.2, 0.11, 1.35] as readonly number[],
  /** the lower (fluted) shaft to the collar, half-widths at foot and top */
  lower: [0.1, 0.085, 3.4] as readonly number[],
  /** the collar: half-width and top */
  collar: [0.13, 3.62] as readonly number[],
  /** the upper shaft to its top, half-widths at foot and top */
  upper: [0.075, 0.06, 8.95] as readonly number[],
  /** the swan-neck bracket web, bottom and top edges from the shaft out to the lantern (x, y), and its half-thickness */
  bracket: { low: [[0.04, 7.75], [0.5, 8.35], [1.0, 8.55], [1.72, 8.62]], high: [[0.04, 8.95], [0.45, 8.9], [1.0, 8.86], [1.72, 8.82]], half: 0.045 } as const,
  /** the lantern: its foot and top, half-widths there, the roof's apex */
  lantern: [7.78, 8.38, 0.13, 0.19, 8.62] as readonly number[],
  /** the finial over the shaft: half-width and tip */
  finial: [0.08, 9.3] as readonly number[],
  iron: 0x1d2023,
  /** wave 29 (F3, frontage baseline 47e0174d s1 gap 2: the lanterns read black by day, where R-wv1-a shows pale glazed lanterns): the
   *  glass pale, catching the sky (was 0x4f5654). Left out after dark (NB_LANTERN_NIGHT), as before. ASSUMED tone. */
  glass: 0xc3cdcb,
} as const;
/** Wave 29 (F3, frontage baseline 47e0174d s1 gap 2: the standards pure black silhouettes by day, wv-north-bridge-west x 0-30, 210-235,
 *  545-610 y 150-360; R-wv1-a shows painted iron with a sheen): by day only (off by NB_LANTERN_NIGHT, the night as before) the iron takes
 *  the painted `day` tone, so its sunlit and shaded faces part, and a `sheen` of the sky on the faces turned across the eye (grazing),
 *  so each shaft carries a lit edge. ASSUMED, tuned from captures. */
// Pass 2 (both p1 landing scorers: the far standards faded into sky and stone, wv-waverley-bridge-east x 1095-1105 y 350-385 darkest
// 46,54,63 against BASE's 11,14,18; wv-calton-hill-panorama, wv-overview, wv-north-bridge-west x ~1130): the painted tone and sheen
// only on standards within `fade[0]` m of the eye, gone by `fade[1]` (F3's near standards stand 70-100 m off, its far ones 160 m), so a
// far standard keeps BASE's black iron. ASSUMED, from the F3 camera's distances.
// Wave 30 (F3, both 4a847bfc frontage baselines: the far pairs in wv-north-bridge-west, x 815-850 and x 1000-1025 y 190-300, pure black
// against the near pair's slate, where distant iron reads lighter, not darker): past the fade a standard keeps `far` of the painted tone
// (the sheen with it), so the tone grades from near to far instead of stepping to black; still dark against sky and stone (the w29 p1
// scorers' ~30 luma ceiling for the far shafts). ASSUMED, tuned from captures.
export const NB_IRON_DAY = { day: 0x4b5258, sheen: 0.09, fade: [100, 140] as readonly number[], far: 0.4 } as const;

/** A square frustum about the y axis from `y0` (half-width `h0`) to `y1` (`h1`), its four sides only, centred at x `cx`. */
function frustum(b: Batch, cx: number, y0: number, y1: number, h0: number, h1: number, color: Rgb): void {
  const c: [number, number][] = [[1, 1], [-1, 1], [-1, -1], [1, -1]];
  for (let k = 0; k < 4; k++) {
    const [ax, az] = c[k]!, [bx, bz] = c[(k + 1) % 4]!;
    b.poly([[cx + ax * h0, y0, az * h0], [cx + bx * h0, y0, bz * h0], [cx + bx * h1, y1, bz * h1], [cx + ax * h1, y1, az * h1]], undefined,
      { facing: [(ax + bx) / 2, 0, (az + bz) / 2], color });
  }
}

/** One standard at its foot, the bracket along +x. 72 triangles, flat vertex colours. */
export function northBridgeStandardGeometry(): THREE.BufferGeometry {
  const S = NB_STANDARD, b = new Batch({ colored: true, uv: false }), iron = rgb(S.iron), glass = rgb(S.glass);
  b.box([0, S.pedestal[1]! / 2, 0], [2 * S.pedestal[0]!, S.pedestal[1]!, 2 * S.pedestal[0]!], { skip: ['-y'], color: iron });
  frustum(b, 0, S.pedestal[1]!, S.flare[2]!, S.flare[0]!, S.flare[1]!, iron);
  frustum(b, 0, S.flare[2]!, S.lower[2]!, S.lower[0]!, S.lower[1]!, iron);
  frustum(b, 0, S.lower[2]!, S.collar[1]!, S.collar[0]!, S.collar[0]!, iron);
  frustum(b, 0, S.collar[1]!, S.upper[2]!, S.upper[0]!, S.upper[1]!, iron);
  // the swan-neck web, a face each side
  const { low, high, half } = S.bracket;
  for (const z of [half, -half]) for (let i = 0; i + 1 < low.length; i++) {
    const p = (q: readonly number[]): V3 => [q[0]!, q[1]!, z];
    b.poly([p(low[i]!), p(low[i + 1]!), p(high[i + 1]!), p(high[i]!)], undefined, { facing: [0, 0, Math.sign(z)], color: iron });
  }
  // the lantern under the bracket's end: glass sides, an iron roof to a point, an iron floor
  const [l0, l1, h0, h1, apex] = S.lantern as [number, number, number, number, number], x = S.arm;
  frustum(b, x, l0, l1, h0, h1, glass);
  const r = h1 + 0.05, roof: V3[] = [[x + r, l1, r], [x - r, l1, r], [x - r, l1, -r], [x + r, l1, -r]];
  for (let k = 0; k < 4; k++) b.poly([roof[k]!, roof[(k + 1) % 4]!, [x, apex, 0]], undefined, { facing: [(roof[k]![0] + roof[(k + 1) % 4]![0]) / 2 - x, 0.6, (roof[k]![2] + roof[(k + 1) % 4]![2]) / 2], color: iron });
  b.poly([[x + h0, l0, h0], [x - h0, l0, h0], [x - h0, l0, -h0], [x + h0, l0, -h0]], undefined, { facing: [0, -1, 0], color: iron });
  // the finial over the shaft
  const f = S.finial[0]!, top = S.upper[2]!, cap: V3[] = [[f, top, f], [-f, top, f], [-f, top, -f], [f, top, -f]];
  for (let k = 0; k < 4; k++) b.poly([cap[k]!, cap[(k + 1) % 4]!, [0, S.finial[1]!, 0]], undefined, { facing: [(cap[k]![0] + cap[(k + 1) % 4]![0]) / 2, 0.4, (cap[k]![2] + cap[(k + 1) % 4]![2]) / 2], color: iron });
  return b.build();
}

/** The lamp spots standing on North Bridge's deck: within `reach` m of the frontage's North Bridge centreline (its frame), on the deck
 *  (over `over` m above the drawn ground there is not known here, so a height floor: the deck is 15.8-22.2 m, the streets under it
 *  under 6 m; MEASURED, waverley-lamps.test.ts). */
export const NB_STANDARD_SELECT = { reach: 9, floor: 12 } as const;
export function northBridgeSpots(spots: readonly LampSpot[], frame: { length: number; at: (s: number, t: number) => Pt } | undefined): Set<LampSpot> {
  const out = new Set<LampSpot>();
  if (!frame) return out;
  const line: Pt[] = [];
  for (let s = 0; s <= frame.length; s += 0.5) line.push(frame.at(s, 0.5));
  for (const spot of spots) {
    if (spot.mast || spot.y < NB_STANDARD_SELECT.floor) continue;
    if (line.some((p) => Math.hypot(p[0] - spot.x, p[1] - spot.z) < NB_STANDARD_SELECT.reach)) out.add(spot);
  }
  return out;
}

/** The standards for `spots`, one instanced draw (none if there are no spots), placed and scaled as the generic posts are. */
export function northBridgeStandards(spots: readonly LampSpot[]): THREE.InstancedMesh | undefined {
  if (!spots.length) return undefined;
  const geometry = northBridgeStandardGeometry(), material = new THREE.MeshLambertMaterial({ vertexColors: true });
  // pass 2 (landing scorer on cap-w28b2: the opaque lantern hid the halo at its head at night, wv-north-bridge-west (200,105)-(260,140)
  // max 255,255,169 -> 121,81,53): after dark the glass panes are not drawn, so the halo inside the lantern shows through its iron
  // frame (roof and floor) as lit glazing; by day the glass is drawn as before
  const night = { value: 0 }, [gr, gg, gb] = rgb(NB_STANDARD.glass), iron = rgb(NB_STANDARD.iron), ironDay = rgb(NB_IRON_DAY.day);
  material.onBeforeCompile = (shader) => {
    shader.uniforms.uNbLanternNight = night;
    shader.fragmentShader = shader.fragmentShader.replace('#include <common>', '#include <common>\nuniform float uNbLanternNight;')
      .replace('#include <color_fragment>', `#include <color_fragment>\nif (uNbLanternNight > ${NB_LANTERN_NIGHT.toFixed(2)} && length(vColor.rgb - vec3(${[gr, gg, gb].map((v) => v.toFixed(5)).join(',')})) < 0.002) discard;\n${nbIronDayGlsl(iron, ironDay)}`)
      .replace('#include <opaque_fragment>', `outgoingLight += nbIron*${NB_IRON_DAY.sheen.toFixed(3)}*pow(1.0-max(dot(normal,geometryViewDir),0.0),2.0)*vec3(0.80,0.86,0.95);// wave 29: the sheen\n#include <opaque_fragment>`);
  };
  material.customProgramCacheKey = () => 'north-bridge-lamp-standards';
  const mesh = new THREE.InstancedMesh(geometry, material, spots.length);
  mesh.name = 'north-bridge-lamp-standards';
  mesh.userData.night = night;
  const m = new THREE.Matrix4(), q = new THREE.Quaternion(), up = new THREE.Vector3(0, 1, 0), at = new THREE.Vector3(), sc = new THREE.Vector3();
  spots.forEach((spot, i) => {
    const s = spot.height / POST_HEIGHT;
    mesh.setMatrixAt(i, m.compose(at.set(spot.x, spot.y, spot.z), q.setFromAxisAngle(up, spot.yaw), sc.set(s, s, s)));
  });
  mesh.instanceMatrix.needsUpdate = true;
  mesh.frustumCulled = false;
  return mesh;
}


/** Wave 29 (NB_IRON_DAY): the iron's day tone, `nbIron` 1 on near iron by day and 0 at night or far off (also gates the sheen). */
export const nbIronDayGlsl = (iron: readonly number[], day: readonly number[]): string => {
  const v3 = (c: readonly number[]) => `vec3(${c.map((v) => v.toFixed(5)).join(',')})`;
  return `float nbIron = (1.0-step(0.002,length(vColor.rgb - ${v3(iron)})))*(1.0-smoothstep(0.0,${NB_LANTERN_NIGHT.toFixed(2)},uNbLanternNight))*mix(1.0,${NB_IRON_DAY.far.toFixed(2)},smoothstep(${NB_IRON_DAY.fade[0]!.toFixed(1)},${NB_IRON_DAY.fade[1]!.toFixed(1)},length(vViewPosition)));\ndiffuseColor.rgb = mix(diffuseColor.rgb, ${v3(day)}, nbIron);`;
};
/** The night level over which the lanterns' glass is left out (the halos are visible from 0.01 on; ASSUMED). */
export const NB_LANTERN_NIGHT = 0.05;
/** Set the standards' night level (waverley-lamps.ts's layer setLevel). */
export function standardsNight(mesh: THREE.InstancedMesh | undefined, level: number): void {
  if (mesh) (mesh.userData.night as { value: number }).value = level;
}

/** Pass 2 (landing scorer on cap-w28b2: the standards' feet stood above the deck, wv-north-bridge-west x 545-620 ~30 px over the parapet
 *  rail): the lamp spots' heights are the DTM's deck rule (waverley-lamps.ts deckHeights), 3.6-5.8 m over the drawn North Bridge deck
 *  (MEASURED, a downward ray onto `waverley-bridge-decks`): each standard's spot is seated on the drawn deck, so its halo, pool and
 *  light source come down with it. A spot with no deck under it keeps its height. */
export function seatOnDeck(spots: Iterable<LampSpot>, root: THREE.Object3D): void {
  const deck = root.getObjectByName('waverley-bridge-decks');
  if (!deck) return;
  deck.updateWorldMatrix(true, false);
  const ray = new THREE.Raycaster(), down = new THREE.Vector3(0, -1, 0), from = new THREE.Vector3();
  for (const spot of spots) {
    ray.set(from.set(spot.x, spot.y + 20, spot.z), down);
    const hit = ray.intersectObject(deck, false)[0];
    if (hit) spot.y = hit.point.y;
  }
}

/** Wave 30 pass 2 (the w30 bridges p1 HOLD score: the night parapet a flat warm wash, no pools): the North Bridge standards' lantern
 *  centres (x, y, z), MEASURED from loadWaverleyLamps' instanced standards on main 4a847bfc (the lamp-roads data, seated on the deck);
 *  waverley-frontage-w30-bridges.test.ts checks they still match the loaded standards. The night parapet pools (waverley-night.ts) fall
 *  off from these. */
export const NB_LAMP_HEADS: readonly (readonly [number, number, number])[] = [[111.17, 21.85, -73.01], [108.33, 22.33, -51.93],
  [121.29, 22.65, -36.23], [118.44, 23.13, -15.22], [130.92, 23.42, -1.24], [128.13, 23.9, 19.99], [140.89, 24.2, 34.95], [138.06, 24.69, 56.06]];
