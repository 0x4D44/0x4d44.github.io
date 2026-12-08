// Wave 45, the Waverley Steps fit-out (F5, F6; frontage baselines 6e336ca8 s1 and s2, view wv-waverley-steps against R-wv1-d2).
// Both scorers: the roof's crossbeams plain where the photo has triangulated framing (x 320-780 y 0-280); the escalator sides glass
// where the photo's are steel; every surface untextured flat colour; the shopfronts slivers (x 350-540 y 370-460); a ragged edge on
// the tactile strip (x 725-780 y 525-585); at night navy beams beside cream trees and blue escalator treads and sides.
import { rgb } from './materials.ts';

/** The roof's triangulated framing: in each flat bay past the fan's dark bays, under each roof plane, four diagonal members from the
 *  knot beam's ends to the plane's middle at the mid-bay tie and on to the next beam (a diamond a plane a bay), `r` m in radius
 *  (`sides` facets, smooth-shaded), `drop` m under the glass; only in bays starting before `to` m along the strip (past that a bay is
 *  a few pixels high in the head eye's frame). ASSUMED: read off R-wv1-d2's diagonal steel under the glazing. */
export const STEPS_FRAMING_W45 = { r: .045, sides: 6, drop: .12, to: 40 } as const;
/** The flat bays' steel once in the steps wall's mesh: the roof's own pale grey (STEPS_COLOURS.mullion's tone, a hair apart, so the
 *  head screen's dim mullions, which share that mesh, keep their own colour key; ASSUMED). */
/** Wave 46 pass 2 (the w46 stepsfit p1 scorer: the roof tubes matte grey; R-wv1-d2's are bright, satin aluminium-white): 0xdde0e1 (was
 *  0xcbcfd1), a hair under the trees' white (STEPS_COLOURS.tree, 0xdfe2e2) so the keys stay apart; the smooth-shaded tubes carry the
 *  sheen round them. ASSUMED. */
export const ROOF_STEEL_W45 = 0xdde0e1;

/** The escalators' sides down the incline: brushed stainless panels (R-wv1-d2; was the balustrade glass), from the decking to just
 *  under the handrail, both faces `gap` m off the balustrade's line, shaded from `low` at the foot to `high` under the rail (sRGB hex
 *  tones, ASSUMED). The head, to the flight's first riser, keeps its glass (pinned: waverley-steps-wave5.test.ts:63,
 *  wave21.test.ts:33, waverley-frontage.test.ts:454). */
/** Wave 46 (F5, F6, both frontage scorers on 39c3e14a: the side steel flat light grey; the w45 p1 scorer: it needs a bright brushed
 *  tone against the black rail): `high` 0xd0d4d6 (was 0xb3b8bc), the panel brightest under the rail (ESC_BANDS_W46). ASSUMED. */
export const ESC_SIDE_W45 = { gap: .012, foot: .15, top: .98, low: 0x8f959a, high: 0xd0d4d6 } as const;

/** The lower walk's lit shop windows (the gallery, one a flight): up to `half` m either side of the column, kept `margin` m inside the
 *  flight's ends (was 0.55 m either side). ASSUMED: R-wv1-d2 shows a continuous shop row. */
export const GALLERY_W45 = { half: 1.5, margin: .3 } as const;

/** By day, a stone and steel grain on the steps wall's mesh (the hotel's skin, the head floor, the escalators' steel): a fine speckle
 *  (`fine` of the tone either way, `fineScale` cells a metre) that fades out between `near` and `far` m from the eye, and a broad
 *  mottle (`coarse`, `coarseScale` a metre; `floor` times as much on faces turned up, the floor's wear). Light tones (the trees, lit
 *  shop glass) and the roof steel keep their plain paint. ASSUMED amplitudes; day only (the night program is unchanged). */
export const STEPS_GRAIN_W45 = { fine: .08, fineScale: 26, coarse: .1, coarseScale: 1.1, floor: 1.6, near: 8, far: 18, light: [.62, .7] as const } as const;

const g = (v: number) => v.toFixed(4);
/** Declarations for the vertex shader's common block. */
export const stepsGrainVertexDecl = () => 'varying vec3 vW45P;\nvarying vec3 vW45N;';
/** After begin_vertex: the world position and normal. */
export const stepsGrainVertex = () => 'vW45P = (modelMatrix * vec4(transformed, 1.0)).xyz;\nvW45N = normalize(mat3(modelMatrix) * objectNormal);';
/** Declarations and the value noise for the fragment shader's common block. */
export const stepsGrainFragmentDecl = () => `varying vec3 vW45P;
varying vec3 vW45N;
float w45Hash(vec3 p) { return fract(sin(dot(p, vec3(127.1, 311.7, 74.7))) * 43758.5453); }
float w45Noise(vec3 p) {
  vec3 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f);
  return mix(mix(mix(w45Hash(i), w45Hash(i + vec3(1, 0, 0)), f.x), mix(w45Hash(i + vec3(0, 1, 0)), w45Hash(i + vec3(1, 1, 0)), f.x), f.y),
             mix(mix(w45Hash(i + vec3(0, 0, 1)), w45Hash(i + vec3(1, 0, 1)), f.x), mix(w45Hash(i + vec3(0, 1, 1)), w45Hash(i + vec3(1, 1, 1)), f.x), f.y), f.z);
}`;
/** The grain itself, after the colour fragment: `plain` is the roof steel's tone (kept plain). */
export function stepsGrainFragment(plain: number): string {
  const G = STEPS_GRAIN_W45, [r, gg, b] = rgb(plain);
  return `// steps-grain-w45-begin (STEPS_GRAIN_W45)
float w45L = max(max(diffuseColor.r, diffuseColor.g), diffuseColor.b);
float w45Amp = (1.0 - smoothstep(${g(G.light[0])}, ${g(G.light[1])}, w45L)) * step(0.002, length(vColor.rgb - vec3(${g(r!)}, ${g(gg!)}, ${g(b!)})));
float w45Far = 1.0 - smoothstep(${g(G.near)}, ${g(G.far)}, length(vViewPosition));
float w45Up = 1.0 + ${g(G.floor - 1)} * step(0.7, vW45N.y);
diffuseColor.rgb *= 1.0 + w45Amp * (${g(2 * G.fine)} * (w45Noise(vW45P * ${g(G.fineScale)}) - 0.5) * w45Far + ${g(2 * G.coarse)} * w45Up * (w45Noise(vW45P * ${g(G.coarseScale)} + 7.3) - 0.5));
// steps-grain-w45-end`;
}
