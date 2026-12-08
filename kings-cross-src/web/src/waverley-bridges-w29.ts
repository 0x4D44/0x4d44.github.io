// Wave 29 bridges (frontage baselines 47e0174d): North Bridge's arch ribs built of plates (F3). Kept out of waverley-frontage-bridges.ts,
// which sits at its compressed-size budget (waverley-frontage.test.ts).
import type * as THREE from 'three';
import { rgb } from './materials.ts';
import type { Batch, V3 } from './materials.ts';
import { northRibEdges } from './waverley-bridges-w31.ts';
import { northRibLight } from './waverley-bridges-w32.ts';
import { markNorthRibW39 } from './waverley-bridges-w39.ts';
import { ROOF_STEEL_W45, stepsGrainFragment, stepsGrainFragmentDecl, stepsGrainVertex, stepsGrainVertexDecl } from './waverley-steps-w45.ts';

/** Wave 29 (F3, frontage baseline 47e0174d s2 gap 2: the right span's arch ribs plain grey bands, wv-north-bridge-west x 930-1120
 *  y 305-370, with no plate or rivet detail; R-wv1-a: a riveted plate rib, its web in plates butted at cover-plate joints): each outer
 *  rib's west (the F3 eye's) web is laid in plates `segments` of the rib's 24 segments long (about 4.5 m), every other plate a step
 *  `alt` darker (own p1's 0xd3cab1 and 0xaba391 read only at 4x), and a cover plate `half` m either side of each joint and `proud` m proud of the web, between the flanges, in `strap`
 *  (a shade, so the joint line reads at the right span's ~9 px a metre: 0.3 m, about 3 px). The east webs keep their plain web (unseen
 *  from F3). ASSUMED sizes and tones (photo-scaled off R-wv1-a). */
// Wave 30 (F3, frontage baseline 4a847bfc s1 gap 2: the rib faces still plain uniform bands at native size, x 930-1120 y 305-370 and
// x 610-870 y 340-380): a cover strap at every segment joint (`strapEvery` 1, about 2.2 m; was every plate joint, 4.5 m), wider (`half`
// 0.2, about 3.6 px a strap on the right span; was 0.15) and darker (was 0x9c9483), and the alternate plates a clearer step (was
// 0xcbc2a8), so the web reads as plates and stiffeners. ASSUMED sizes and tones.
// Wave 36 (F3, both frontage baselines a0968d69, gap: the ribs chequered cream and brown, wv-north-bridge-west x 600-870 y 338-378 and
// x 932-1125 y 308-365; R-wv1-a: a continuous pale plate under its red edge): the alternate plates a bare step off the web (was 0xc7bea4)
// and the straps a soft joint line (was 0x857e6f), each held inside the w29/w30 pins (alternate over 0.7 of the web, straps under 0.7 of
// the alternate plates). ASSUMED tones.
export const NORTH_RIB_PLATES = { segments: 2, strapEvery: 1, alt: 0xe0d8c0, strap: 0xb9b19d, half: 0.2, proud: 0.04 } as const;

/** Lay the plates on one outer rib whose faces were drawn from vertex `from` (12 four-vertex faces a segment, the web at profile edge
 *  `face`), its cross-sections `sections` (12 profile points each). West webs only (profile edge 9). */
export function northRibPlates(b: Batch, from: number, sections: readonly V3[][], face: number): void {
  if (face !== 9) return;
  northRibEdges(b, from, sections.length - 1);// wave 31: the flanges' maroon band and shadow line
  const P = NORTH_RIB_PLATES, alt = rgb(P.alt), strap = rgb(P.strap), n = sections.length - 1;
  for (let i = 0; i < n; i++) if (Math.floor(i / P.segments) % 2) for (let v = 0; v < 4; v++) {
    const at = from + (i * 12 + face) * 4 + v;
    b.colors[3 * at] = alt[0]; b.colors[3 * at + 1] = alt[1]; b.colors[3 * at + 2] = alt[2];
  }
  const unit = (d: V3): V3 => { const l = Math.hypot(d[0], d[1], d[2]) || 1; return [d[0] / l, d[1] / l, d[2] / l]; };
  const straps = b.count;
  for (let i = P.strapEvery; i < n; i += P.strapEvery) {
    const sec = sections[i]!, top = sec[9]!, low = sec[10]!, opp = sec[4]!;
    const out = unit([top[0] - opp[0], 0, top[2] - opp[2]]), along = unit([sections[i + 1]![9]![0] - sections[i - 1]![9]![0], 0, sections[i + 1]![9]![2] - sections[i - 1]![9]![2]]);
    const p = (q: V3, k: number): V3 => [q[0] + out[0] * P.proud + along[0] * k, q[1], q[2] + out[2] * P.proud + along[2] * k];
    b.poly([p(low, -P.half), p(low, P.half), p(top, P.half), p(top, -P.half)], undefined, { facing: out, color: strap });
  }
  markNorthRibW39(b, from, sections, n, straps);// wave 39: the web and straps marked for their rivets (waverley-bridges-w39.ts)
  northRibLight(b, from, n, straps);// wave 32: the web lit pale, the flange edges a step over the top (waverley-bridges-w32.ts)
}

/** Wave 29 (F5, frontage baseline 47e0174d s1 gap 2: the hotel's face down the steps pale and flat, wv-waverley-steps x 0-480 y 80-440,
 *  rendered median 160,154,143 at x 270-330 y 150-330; R-wv1-d2: deep rustication, each block's face in relief): by day each block of
 *  the skin (STEPS_COLOURS.skin, the 0.6 m courses up from the lining's top) is shaded `low` at its foot, rising to `high` under its lit
 *  arris, as a rock-faced block turned down from the light at its foot, and each course takes a hashed tone `±course/2`, so the courses
 *  read as separate stones. The night's program is unchanged (none of this is in it). ASSUMED, tuned from captures. */
export const STEPS_SKIN_RELIEF = { low: 0.7, high: 1.0, course: 0.1, pitch: 0.6 } as const;
/** The day hook for the steps wall's material: `skin` its stone's colour, `top` the lining's top (the courses' datum), `night()` true
 *  after dark (then the program is left as it was). */
export function stepsSkinRelief(material: THREE.Material,
  skin: number, top: number, night: () => boolean, plain = ROOF_STEEL_W45): void {// (wave 45: plain, ROOF_STEEL_W45, kept out of the grain; wave 46: the constant itself, was its 0xcbcfd1 copy)
  const R = STEPS_SKIN_RELIEF, [r, g, b] = rgb(skin);
  material.onBeforeCompile = (s) => {
    if (night()) return;
    // (wave 45: the steps' grain rides along, waverley-steps-w45.ts)
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying float vSkinY;\n' + stepsGrainVertexDecl()).replace('#include <begin_vertex>', '#include <begin_vertex>\nvSkinY = (modelMatrix * vec4(transformed, 1.0)).y;\n' + stepsGrainVertex());
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying float vSkinY;\n' + stepsGrainFragmentDecl()).replace('#include <color_fragment>', `#include <color_fragment>
// steps-skin-relief-begin (wave 29)
float skinCourse = (vSkinY - ${top.toFixed(3)}) / ${R.pitch.toFixed(2)};
float skinK = smoothstep(0.1, 0.85, fract(skinCourse));
float skinHash = fract(sin(floor(skinCourse) * 12.9898) * 43758.5453);
float skinIs = 1.0 - step(0.002, length(vColor.rgb - vec3(${[r, g, b].map((v) => v!.toFixed(5)).join(',')})));
diffuseColor.rgb *= mix(1.0, mix(${R.low.toFixed(2)}, ${R.high.toFixed(2)}, skinK) * (1.0 + ${R.course.toFixed(2)} * (skinHash - 0.5)), skinIs);
// steps-skin-relief-end
${stepsGrainFragment(plain)}`);
  };
  material.customProgramCacheKey = () => 'waverley-steps-wall' + (night() ? '' : '+skin-relief');
}
