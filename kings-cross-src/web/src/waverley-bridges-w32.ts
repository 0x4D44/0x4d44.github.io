// Wave 32 bridges (frontage baselines 8c4c42f5): Waverley Bridge's girder band painted oxide-brown steel (F4, F6) and North Bridge's
// outer rib webs lit pale with a value step at the maroon flange (F3). Kept out of waverley-frontage-bridges.ts, which sits at its
// compressed-size budget. This module imports nothing from it (that module reads SUN and WB_STEEL_W32 while it initialises).
import type { Batch } from './materials.ts';

/** The bridges' extra-sun marks (vertex -> lean), read by waverley-frontage-bridges.ts bridgeSunAttribute (moved here in wave 32 so the
 *  rib marks below can be written without an import cycle). */
export const SUN = new WeakMap<Batch, Map<number, number>>();

/** Wave 32 (F4 both scorers, F6 s2, frontage baselines 8c4c42f5: Waverley Bridge's girder band, wv-waverley-bridge-mound x 205-1280
 *  y 450-490, read as a row of stone panels, stone-coloured, with no steel-against-stone contrast). R-wv2-b MEASURED in memory over the
 *  band (photo x 320-1580 y 692-707): median sRGB 158,135,115, hue 28, HSV saturation 0.27, about 0.80 of the parapet's luma above it
 *  (178,174,162, hue 45, saturation 0.09); BASE rendered 137,123,107 (hue 32, saturation 0.22, 0.73 of the parapet's). The paint turns
 *  from a tan near the stone's hue to an oxide brown (hue 29, was 34; HSL saturation 0.31, was 0.26) inside the wave-11 and wave-29 pins
 *  (saturation under 0.32, linear luma 0.45-0.48), the stiffeners and the lower plate with it at their pinned ratios, and the band takes
 *  `lean` of the warm sun (was 0.19, under the night's 0.25 outward-stone step) so it sits at the photo's ratio to the parapet.
 *  ASSUMED, tuned from captures. */
// Own capture br32a: hue 25 paint rendered hue 23 at 153,131,117 (0.80 of the parapet), 5 degrees redder than the photo's 28: the paint
// at hue 29 (was 25), the same saturation and lightness.
export const WB_STEEL_W32 = { girder: 0xcab19a, plate: 0xcab19b, stiffener: 0xa08f80, lean: 0.24 } as const;

/** Wave 32 (F3, frontage baseline 8c4c42f5 s2 gap 2: North Bridge's rib faces darker brown-grey since wave 31, wv-north-bridge-west
 *  x 610-870 y 340-380 and x 930-1120 y 305-370, MEASURED BASE web 61-82 luma with straps at 39; R-wv1-a: a pale rib, about the
 *  spandrel arcade's posts' value, under a dark maroon band about 0.37 of it). The west web sits in the deck's cast shadow at noon, so
 *  its plates, alternate plates and cover straps take `web` of the warm sun (bridgeSun, day only: the moon is not warm), and the flanges'
 *  upright west edges (profile edges 7 and 11) `edge`, so the edge reads a lighter maroon than the flange's top and the sloped underside
 *  (edge 8, unmarked) stays a dark shadow line under it. ASSUMED, tuned from captures. */
// Own capture br32a: `web` 0.6 lit the plates to 191-208 sRGB, over the arcade posts' 158 beside them (R-wv1-a: the rib about the
// posts' value): 0.35. The edge's paint less saturated (waverley-bridges-w31.ts NORTH_RIB_EDGE.edge): lit, 0x9c6a62 read 115,66,60.
export const NORTH_RIB_LIGHT = { web: 0.35, edge: 0.3 } as const;

/** Mark one west outer rib drawn from vertex `from` (12 four-vertex faces a segment, `segments` segments, the web at profile edge 9)
 *  and its cover straps, drawn from `straps` to the batch's end. */
export function northRibLight(b: Batch, from: number, segments: number, straps: number): void {
  let m = SUN.get(b); if (!m) SUN.set(b, m = new Map());
  const L = NORTH_RIB_LIGHT;
  for (let i = 0; i < segments; i++) for (const [k, lean] of [[9, L.web], [7, L.edge], [11, L.edge]] as const)
    for (let v = 0; v < 4; v++) m.set(from + (i * 12 + k) * 4 + v, lean);
  for (let v = straps; v < b.count; v++) m.set(v, L.web);
}
