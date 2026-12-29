// Wave 55: the Calton crag's rock and scrub (C4, C6; b6eca342 city baselines s1 and s2) and North Bridge's pier tops (F3, the same
// wave's frontage baselines). The owner's ruling of 2026-12-29: on Calton's rock colour and North Bridge's pier tops the photo wins over
// an older look test.
import type { Pt } from '../../core/geo.ts';
import type { Batch } from './materials.ts';

type V3 = [number, number, number];
type Rgb = readonly [number, number, number];
const f = (v: number) => v.toFixed(3);
const v3 = (c: readonly number[]) => `vec3( ${c.map(f).join(', ')} )`;

/** Both scorers: "smooth orange-brown folds with bun-shaped bushes" (wv-calton-hill-d2 x 190-440, y 370-465); R-wv3-d2: dark, broken rock
 *  under ragged, tangled scrub and dead bracken. MEASURED, medians: rock (red over green) R-wv3-d2 x 360-505 y 340-425 (52,51,40), luma 51;
 *  b6eca342 x 260-430 y 375-440 (66,55,37), luma 56. Scrub: photo (48,55,34), capture (47,61,20).
 *  - `tones`: CALTON_CRAG.tones, the W41 ones' red lean halved and about 0.9 of their value.
 *  - `scrub`: cover where three octaves of noise (`cells` m, weighted `mix`) pass a threshold, `at[0]` where the scrub field is empty to
 *    `at[1]` where it is full, so every edge is ragged (it was one round bush a cell); each tuft lit by the noise's slope toward the light
 *    (`off` m, `relief`).
 *  - `rock`: two octaves of upright noise (`rock.cells` m, across and up), lit by their slope over `rock.off` m (`rock.relief`), dark
 *    crevices (`crevice`) in their hollows: broken faces, not lines drawn on a smooth fold.
 *  Pass 2 (the p1 LAND score, d2: a brown patch ending on a hard upright edge, x 240-267 y 352-376, a second at x 390 y 357-364, stretched
 *  scrub, x 190-245 y 375-420, and swirled streaks, x 350-400 y 385-430). MEASURED, Node raycast from the d2 eye: the two edges are the
 *  crag's own blocks, one 9 m before the next, that drew different covers; the smears are the x-y and z-y projections stretched over
 *  faces turned from them. So all of it is noise in the world's three axes, which nothing stretches, the bend is gone, and the crag is
 *  zoned as the photo's: `top` (y, from ledge to crest) green scrub throughout, `thick` lower in threshold; under it dead bracken at the
 *  near, west end (`bracken.x`, world x) where a `cell` m noise passes `at`, `spread` lower in threshold; bare rock at the far, east end
 *  (`nose.x`), the threshold `bare` higher and the rock `dark` of its tone, the photo's dark nose.
 *  Zero triangles, no loop. ASSUMED sizes and gains, tuned from captures. */
export const WAVERLEY_W55_CRAG = {
  tones: ['#4f4a3d', '#534e41', '#4d483b', '#524c3f', '#4e4a3c'],
  scrub: { cells: [2.6, 1, 0.38], mix: [0.41, 0.33, 0.26], at: [0.78, 0.48], edge: 0.02, off: [-0.22, 0.42, 0.2], relief: 2.4 },
  top: { y: [18.5, 21.5], thick: 0.16 },
  bracken: { x: [284, 300], cell: 7, at: [0.34, 0.5], spread: 0.16, dark: [0.03, 0.024, 0.014], light: [0.13, 0.102, 0.056] },
  nose: { x: [318, 340], bare: 0.12, dark: 0.74 },
  rock: { cells: [[0.9, 2.2], [0.42, 0.95]], mix: [0.6, 0.4], off: [-0.22, 0.34, 0.2], relief: 2.8, range: [0.4, 1.75], crevice: 0.45, hollow: [0.27, 0.42] },
} as const;

/** `caltonBush` (waverley-city-monuments.ts caltonBushGlsl, which gives the noise, the scrub field in `vec3 q` and the scrub's tones) and
 *  `cragRockW55`, the rock's multiplier at a world point. */
export function raggedCragW55(noise: string, field: string, B: { dark: Rgb; light: Rgb; tone: readonly number[] }): string {
  const { scrub: S, top: T, bracken: R, nose: N, rock: K } = WAVERLEY_W55_CRAG;
  const step = (r: readonly number[], x: string) => `smoothstep( ${f(r[0]!)}, ${f(r[1]!)}, ${x} )`;
  return `float cragTuftW55( vec3 q, float px ) {
 return ${f(S.mix[0])} * ${noise}( q / ${f(S.cells[0])} + 1.3 ) + ${f(S.mix[1])} * ${noise}( q / ${f(S.cells[1])} + 4.1 )
  + ${f(S.mix[2])} * mix( ${noise}( q / ${f(S.cells[2])} + 9.7 ), 0.5, smoothstep( ${f(S.cells[2] / 2)}, ${f(S.cells[2])}, px ) );
}
vec4 caltonBush( vec2 uv, float t, bool zy, float px, out float shade ) {
 vec3 q = zy ? vec3( t, uv.y, uv.x ) : vec3( uv.x, uv.y, t );
 float p = clamp( ${field}, 0.0, 1.0 ), top = ${step(T.y, 'q.y')};
 float br = ( 1.0 - top ) * ( 1.0 - ${step(R.x, 'q.x')} ) * ${step(R.at, `${noise}( q / ${f(R.cell)} + 11.3 )`)};
 float th = mix( ${f(S.at[0])}, ${f(S.at[1])}, max( p, top ) ) - ${f(T.thick)} * top - ${f(R.spread)} * br + ${f(N.bare)} * ( 1.0 - top ) * ${step(N.x, 'q.x')};
 float m = cragTuftW55( q, px ), up = cragTuftW55( q + ${v3(S.off)}, px );
 float lit = clamp( 0.45 + ${f(S.relief)} * ( m - up ), 0.0, 1.0 );
 vec3 col = mix( mix( ${v3(B.dark)}, ${v3(B.light)}, lit ), mix( ${v3(R.dark)}, ${v3(R.light)}, lit ), br );
 col *= mix( ${f(B.tone[0]!)}, ${f(B.tone[1]!)}, ${noise}( q / 3.4 + 17.0 ) );
 shade = smoothstep( th, th + 0.08, up );
 return vec4( col, smoothstep( th - ${f(S.edge)}, th + ${f(S.edge)}, m ) );
}
float cragFractureW55( vec3 q ) {
 return ${K.cells.map((c, i) => `${f(K.mix[i]!)} * ${noise}( q / vec3( ${f(c[0])}, ${f(c[1])}, ${f(c[0])} ) + ${f(1.7 + 4 * i)} )`).join(' + ')};
}
float cragRockW55( vec3 q ) {
 float h = cragFractureW55( q ), e = h - cragFractureW55( q + ${v3(K.off)} );
 return clamp( 1.0 + ${f(K.relief)} * e, ${f(K.range[0])}, ${f(K.range[1])} ) * mix( ${f(K.crevice)}, 1.0, smoothstep( ${f(K.hollow[0])}, ${f(K.hollow[1])}, h ) )
  * mix( 1.0, ${f(N.dark)}, ${step(N.x, 'q.x')} );
}
// the grain between the blocks (W28's)
float caltonCleft( vec2 uv, float t, float px ) { return 0.86 + 0.28 * ${noise}( vec3( uv / 1.1, t * 0.5 + 5.9 ) ); }`;
}

/** Both scorers: the pier tops "plain boxes that stop at the parapet" (wv-north-bridge-west x 410-490 y 315-385, x 895-935 y 285-365).
 *  MEASURED in the photos as a share of the 1.1 m parapet: the pier top stands about 0.5 of it over the coping in R-wv2-c2 and 0.65 in
 *  R-wv1-a, so 0.55-0.72 m. The die rises to `shaft` m from the parapet's top, the cornice over it, then the blocking set back `inset` m at
 *  each end and to `reach` m out from the deck edge under a weathered slope `slope` m tall drawn in `draw` m, `blocking` m in all: the
 *  crown 0.72 m over the parapet. The widest course keeps the pinned 0.8 m footprint. ASSUMED profile, photo-scaled. */
export const NB_PIER_TOP_W55 = { shaft: -0.28, blocking: 0.5, inset: 0.4, reach: 0.66, slope: 0.22, draw: 0.38 } as const;

/** The weathered slope: `low` and `high` matching rings (x, z) at y0 and y1, and its flat top. 10 triangles. */
export function pierWeatheringW55(b: Batch, low: readonly Pt[], high: readonly Pt[], y0: number, y1: number, color: Rgb): void {
  const cx = low.reduce((a, p) => a + p[0], 0) / low.length, cz = low.reduce((a, p) => a + p[1], 0) / low.length;
  const at = (p: Pt, y: number): V3 => [p[0], y, p[1]], tone: V3 = [...color];
  low.forEach((p, i) => {
    const j = (i + 1) % low.length, q = low[j]!, dx = q[0] - p[0], dz = q[1] - p[1], out = dz * ((p[0] + q[0]) / 2 - cx) - dx * ((p[1] + q[1]) / 2 - cz) > 0 ? 1 : -1;
    b.poly([at(p, y0), at(q, y0), at(high[j]!, y1), at(high[i]!, y1)], undefined, { facing: [out * dz, Math.hypot(dx, dz), -out * dx], color: tone });
  });
  b.poly(high.map((p) => at(p, y1)), undefined, { facing: [0, 1, 0], color: tone });
}
