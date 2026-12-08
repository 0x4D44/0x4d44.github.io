// Wave 43 North Bridge (F3, frontage baselines 38ed197f s1): the spandrel arcade finer and stockier. The outer girders' arch heads and
// their plates moved here from waverley-frontage-bridges.ts (its gzip cap), imported by it; kept apart from waverley-nbridge-w43.ts,
// whose shader chunks import modules that read the bridge's constants at load.
import type { Pt } from '../../core/geo.ts';
import type { Batch, Rgb, V3 } from './materials.ts';
import { crossV, obox, unit } from './waverley-frontage-mesh.ts';
import { leanOut } from './waverley-frontage-bridges.ts';

/** s1, gap 3 (wv-north-bridge-west, R-wv1-a): "the spandrel arcade is coarser than R-wv1-a: fewer, wider bays; the photo's columns are
 *  stockier, with deeper shadow between them". MEASURED on R-wv1-a in memory: about 17-18 px a bay at 1280 wide over the centre span's
 *  haunch (row 415, x 470-600 of the 1600 px photo), each column about 0.3 of its bay; on 38ed197f the same span drew 20 bays (about 20 px
 *  a bay) with columns 0.08 of a bay. So each outer girder carries `bays` bays a span (2.2 m, the parapet's bay; was 20, 2.65 m), each
 *  post `postHalf` m either side of its station (was 0.11), and each arch head springs from the posts' faces (it sprang from their
 *  centres, so a stocky post would bury it) with `headRise` m of rise over `segments` chords (was 8; 6 hold the curve at 15-28 px a bay and
 *  pay for the extra bays). ASSUMED sizes, photo-scaled from R-wv1-a. */
/** Pass 4 (the p1 LAND score on df2e90d9: "the arcade still slightly slender against R-wv1-a, where the posts are close to the void
 *  width"): `postHalf` 0.2 (was 0.16), so each post is 0.4 m of a 2.2 m bay. ASSUMED, photo-scaled. */
export const NB_ARCADE_W43 = { bays: 24, postHalf: 0.2, headRise: 0.66, segments: 6 } as const;

export interface ArcadeSpan {
  f: { at: (s: number, t: number) => Pt; width: (s: number) => number };
  t: number; sa: number; length: number; halfDepth: number; springDrop: number;
  /** the deck soffit and the rib's top at station s */
  soffit: (s: number) => number; ribTop: (s: number) => number;
  arcade: Rgb; fill: Rgb; outward: V3; lean: number;
}

/** The outer girder's arch heads and the plate over each (wave 6's fill), bay by bay, where there is depth for a full head. */
export function northArcadeHeadsW43(b: Batch, S: ArcadeSpan, K: typeof NB_ARCADE_W43 = NB_ARCADE_W43): void {
  const { f, t, soffit, springDrop, halfDepth } = S, pitch = S.length / K.bays, N = K.segments;
  for (let i = 0; i < K.bays; i++) {
    const start = S.sa + i * pitch, end = start + pitch, a = start + K.postHalf, w = pitch - 2 * K.postHalf;
    if ([start, end].some(s => soffit(s) - springDrop < S.ribTop(s) + .04)) continue;
    const st = (angle: number) => a + w * (1 - Math.cos(angle)) / 2;
    const point = (angle: number): V3 => { const s = st(angle), [x, z] = f.at(s, t); return [x, soffit(s) - springDrop + K.headRise * Math.sin(angle), z]; };
    for (let k = 0; k < N; k++) {
      const p = point(k * Math.PI / N), c = point((k + 1) * Math.PI / N), delta: V3 = [c[0] - p[0], c[1] - p[1], c[2] - p[2]];
      const along = unit(delta), out = unit([delta[2], 0, -delta[0]]), up = crossV(along, out);
      obox(b, [(p[0] + c[0]) / 2, (p[1] + c[1]) / 2, (p[2] + c[2]) / 2], along, up, out, [Math.hypot(...delta) / 2 + .012, .064, halfDepth], S.arcade);
    }
    // the plate over the head, arch to soffit, in the girder's outer face 4 cm behind the arcade's, facing out (wave 6)
    const face = (angle: number, y?: number): V3 => { const s = st(angle), [x, z] = f.at(s, t + (t < .5 ? -1 : 1) * (halfDepth - .04) / f.width(s)); return [x, y ?? soffit(s) - springDrop + K.headRise * Math.sin(angle), z]; };
    const from = b.count;
    for (let k = 0; k < N; k++) {
      const a0 = k * Math.PI / N, a1 = (k + 1) * Math.PI / N;
      b.poly([face(a0), face(a1), face(a1, soffit(st(a1))), face(a0, soffit(st(a0)))], undefined, { facing: S.outward, color: S.fill });
    }
    leanOut(b, from, S.outward, S.lean);
  }
}
