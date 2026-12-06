// Wave 31 bridges (frontage baselines 9f1ab05b, F3): North Bridge's outer ribs' west flanges stand proud of the web with a shadow line,
// in a dark maroon matched to R-wv1-a. Kept out of waverley-frontage-bridges.ts, which sits at its compressed-size budget.
import { rgb } from './materials.ts';
import type { Batch } from './materials.ts';

/** Wave 31 (F3, frontage baseline 9f1ab05b s1 gaps 2-3: the rib straps read as surface lines, wv-north-bridge-west x 610-870 y 340-380 and
 *  x 930-1120 y 305-370; the red rib edge a thin saturated line, brighter and thinner than R-wv1-a at x 730-890 y 330-375).
 *  R-wv1-a, MEASURED in memory over the west and middle ribs (x 0-280 y 415-480, x 480-960 y 380-500): a maroon band along the rib's
 *  extrados 5-7 px over a 14-18 px web, so about 0.24 of the rib's depth, median sRGB 43,35,41 against the web's 92,101,110 (luma
 *  ratio about 0.37, both in shade). On each outer rib's west face (the F3 eye's), the top flange's outer edge drops to `top` m
 *  (0.24 x 1.3 m; was the 0.12 m plate), and the flange's underside runs from that edge back up to the web's top (the profile point the
 *  W2 girder test pins), so it faces down and out: a shadow line about 0.2 m (2-3 px) under the maroon band, in the web's paint and
 *  lit only by the sky. The flange faces (top, edges, the bottom flange) take `maroon`: the photo's band divided by its web's shade cast
 *  (92,101,110 against the cream 228,220,196) is about sRGB 107,76,73, hue ~5 degrees, saturation ~0.19; a step darker so it holds under
 *  the sun on the lit top face (BASE 0x713c37 rendered 129,53,47 there, saturation ~0.47). The east faces keep the W2 flange (unseen
 *  from F3). Pass 1b (own capture br31a, wv-north-bridge-west x 660 y 354-358 and x 1040 y 308-309: the upright edges sit in the deck's
 *  cast shadow, so 0x5e3d3a rendered sRGB 17,6,6 against the web's 75-107, a black line, not R-wv1-a's band at ~0.37 of the web): the
 *  upright edges (7, 11) take the lighter `edge`, which renders a dark maroon in that shade and about 75,47,43 where the sun reaches it;
 *  the lit top face (6) keeps `maroon`. ASSUMED sizes, photo-scaled; tones tuned from captures. */
// Wave 32 (frontage baseline 8c4c42f5 s1 gap c: the rib edge a thin saturated red line, x 610-870 y 340-380): with the edges now lit
// (waverley-bridges-w32.ts NORTH_RIB_LIGHT.edge) the paint is the photo's dull maroon, HSL saturation 0.16 (was 0x9c6a62, 0.23).
export const NORTH_RIB_EDGE = { top: 0.31, maroon: 0x5e3d3a, edge: 0x8c6a66, night: 0.85 } as const;
/** Pass 1c (own capture br31d, night wv-north-bridge-west x 760 y 338-341 and x 1040 y 308-309: under the floodlight the lighter edge
 *  read sRGB 142,72,56, luma about 86 against the web's 95, a lit red band where BASE showed a dark 87,24,19 line): after dark the
 *  upright edges take the rear-column night darkening (waverley-frontage.ts, night program only) at `night` of its strength, a factor of
 *  about 0.25 (1 - 0.85 x 0.88), so the band sits near 0.4 of the web's luma as by day. The day program is untouched (that code is not in
 *  it). ASSUMED, tuned from captures. */
const EDGE_NIGHT = new WeakMap<Batch, number[]>();
/** Write `NORTH_RIB_EDGE.night` into the batch's `rearColumn` flags at the upright edges' vertices. */
export function ribEdgeNight(b: Batch, flags: Float32Array): void {
  for (const at of EDGE_NIGHT.get(b) ?? []) flags.fill(NORTH_RIB_EDGE.night, at, at + 4);
}

/** Recolour one west outer rib drawn from vertex `from` (12 four-vertex faces a segment, `segments` segments): the flange faces (profile
 *  edges 6 top and 10 the bottom flange's top `maroon`, 7 and 11 the flanges' upright west edges `edge`), the underside (8) in the web's paint (read
 *  off the first segment's web, edge 9, before any plate recolours it). */
export function northRibEdges(b: Batch, from: number, segments: number): void {
  let night = EDGE_NIGHT.get(b); if (!night) EDGE_NIGHT.set(b, night = []);
  for (let i = 0; i < segments; i++) for (const k of [7, 11]) night.push(from + (i * 12 + k) * 4);
  const m = rgb(NORTH_RIB_EDGE.maroon), e = rgb(NORTH_RIB_EDGE.edge), w = 3 * (from + 9 * 4), web = [b.colors[w]!, b.colors[w + 1]!, b.colors[w + 2]!];
  for (let i = 0; i < segments; i++) for (const k of [6, 7, 8, 10, 11]) for (let v = 0; v < 4; v++) {
    const at = 3 * (from + (i * 12 + k) * 4 + v), c = k === 8 ? web : k === 7 || k === 11 ? e : m;
    b.colors[at] = c[0]!; b.colors[at + 1] = c[1]!; b.colors[at + 2] = c[2]!;
  }
}
