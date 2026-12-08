// Wave 48, the Waverley Steps shadow lattice (F5; frontage baselines f3d31027 s1 and s2 and the w47 stepsdoor p2 scorer, view
// wv-waverley-steps against R-wv1-d2). Named gaps: the floor carries one tie band and two strut shadows where R-wv1-d2 shows a dense
// lattice of thin glazing-bar and strut shadows; a lit crescent between the near trunk's foot and its shadow (x ~218-232 y ~512-524).

/** The roof's flat members cast the sun too (waverley-stepsdoor-w47.ts bakes them with the round ones), each as a capsule of its
 *  half-width: the 6 cm pane bars under the glass `bar` m, the 14 cm box mullions along the strips `mullion` m, the knot beams 16 x 32 cm
 *  `beam` m (MEASURED from waverley-frontage-steps.ts: the bars' 0.03 m half-width, the mullions' 0.07 m boxes, the beams' 0.08 x 0.16 m
 *  half-sizes). R-wv1-d2: thin crisp glazing-bar shadows in a dense lattice over the floor. With every bar the casters near the head
 *  number some hundreds, so the bake takes up to `max` within `reach` m (was 64 within 26 m), on a finer map, `texels` a side (was
 *  1024: a 6 cm bar's shadow is about 7 cm on the floor, so 3 cm texels, not 6). Still one texture read a pixel. ASSUMED counts.
 *  The finer bake takes about 0.24 s (MEASURED, Node on the M5 Max, 321 casters), so it is redone only when the sun has moved `rebake`
 *  (a unit-vector distance, about 0.17 degrees, some 40 s of the day's turn; the shadow of a bar 4 m up moves about 1 cm), not at
 *  every 1e-4 (1.4 s), so a live session does not stall each second. */
export const STEPS_SHADE_W48 = { bar: .03, mullion: .07, beam: .1, max: 600, reach: 30, texels: 2048, rebake: 3e-3 } as const;

/** The near trunk's foot: an upright member casts however short it is (wave 47 pass 3 left out every member under minLength, the
 *  trunk's 0.35 m foot segment with the floodlight cans, so the trunk's shadow began 0.3 m up it and a lit crescent showed between the
 *  foot and its shadow), and the foot's exemption reaches only `pad` m past its facets (was 0.03 m, a 4-6 px lit ring on the floor). */
export const STEPS_FOOT_W48 = { pad: .005 } as const;

/** The shade's edge on upright faces (the w47 p2 scorer: a soft smudge on the white panel and door jamb, x ~934-1010 y ~300-560, where
 *  the floor's edges are crisp): a wall at a grazing sun takes the map's 3 cm texels and the penumbra stretched along the ray, up to
 *  five times (MEASURED: the plane mapping's determinant 0.18 on the east-facing jambs), so there the shade is redrawn as a step about
 *  `px` pixels wide (fwidth: no loop, no extra read) about `mid`, never narrower than `min` in shade. Graded by how upright the face
 *  is; the floor keeps its own edge. ASSUMED. */
/*  Pass 2 (the p2 capture, wv-waverley-steps x 650-760 y 150-460: the far timber, seen edge-on, took several texels a pixel and the
 *  lattice broke into speckle): where a pixel spans `fade[0]` to `fade[1]` texels the shade fades to `mean`, the lattice's share of
 *  shade (ASSUMED; the head floor's shaded share rose 0.19 -> 0.36 with the bars, MEASURED on the p1 capture, x 0-850 y 560-800). */
/*  Pass 3 (the w48 stepsshade p1 scorer on 572dfb33): the magenta fascia's underside and its north sign face (x 880-1130 y 0-95),
 *  turned from the sun, carried the lattice: the shade now reaches only faces turned to the sun, ramped in over n.l 0 to `facing`; and
 *  a beam's edge on the near timber stair-stepped along the texels (x 757-830 y 313-397): the upright edge `px` 2.5 pixels, never under
 *  `min` 0.12 (were 1.5 and 0.06). ASSUMED.
 *  Pass 4 (the p4 capture: the underside still latticed): its shading normals are set inward, toward the sun (waverley-frontage-steps.ts,
 *  fasciaUnder, MEASURED: geometric normal (0, -1, 0)), so the gate reads the face's geometric normal (the screen derivatives of the
 *  view position), not the shading normal. */
export const STEPS_EDGE_W48 = { mid: .45, px: 2.5, min: .12, fade: [1.5, 4] as const, mean: .3, facing: .1 } as const;

/** Pass 5 (the w48 stepsshade p2 scorer on 2d13abad): grey bars across the backlit white sign face and its pink trim (x 885-897 y 30-80,
 *  x 925-940 y 0-45; R-wv1-d2 shows it plain): the sign's faces (STEPS_COLOURS.lightBox, .trim: MEASURED by raycast, the vertex colours
 *  there) take none of the lattice, as the trees and the roof steel do not. */
export const STEPS_EXEMPT_W48 = [0xeeebe2, 0xa8466f] as const;

/** The same scorer: a beam's shadow edge on the near timber blocky at x 757-830 y 313-397 (the map's 3 cm texels, magnified some five
 *  times on the grazing wall, then sharpened): the baked shade is smoothed `passes` times by a [1 2 1] filter each way (about a texel's
 *  spread), so its iso-lines run smooth between texels; no extra read in the shader. ASSUMED. */
export const STEPS_SMOOTH_W48 = { passes: 2 } as const;
/** (`far`, each texel's caster height up the ray, is spread by a max filter as far, so the smoothed fringe keeps a caster over it.) */
export function smoothShadeW48(shade: Float32Array, N: number, far?: Float32Array): void {
  const t = new Float32Array(N * N);
  for (let k = 0; k < STEPS_SMOOTH_W48.passes; k++) {
    if (far) { for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) { const n = j * N + i; t[n] = Math.max(far[n - (i > 0 ? 1 : 0)]!, far[n]!, far[n + (i < N - 1 ? 1 : 0)]!); }
      for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) { const n = j * N + i; far[n] = Math.max(t[n - (j > 0 ? N : 0)]!, t[n]!, t[n + (j < N - 1 ? N : 0)]!); } }
    for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) { const n = j * N + i; t[n] = (shade[n - (i > 0 ? 1 : 0)]! + 2 * shade[n]! + shade[n + (i < N - 1 ? 1 : 0)]!) / 4; }
    for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) { const n = j * N + i; shade[n] = (t[n - (j > 0 ? N : 0)]! + 2 * t[n]! + t[n + (j < N - 1 ? N : 0)]!) / 4; }
  }
}
