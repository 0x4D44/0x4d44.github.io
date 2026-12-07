// Wave 36 bridge (F3, frontage baselines a0968d69 s1 and s2): North Bridge's frieze festooned, its parapet's near faces worn and riveted
// and its far faces resolved to their mean, by day. Kept out of waverley-frontage-bridges.ts, which sits at its compressed-size budget.
// The colour moves made there (both scorers' gap 2: the parapet blue too saturated, the spandrel backs and frieze flat navy) are recorded here:
//  - NORTH_PARAPET.frame 0x7d97b5 (was 0x6f9ad0): R-wv1-a MEASURED in memory over the west parapet (x 20-390 y 357-385) hue 212, HLS
//    saturation 0.17 in shade, where BASE rendered hue 203, 0.25 in shade, and 0x6f9ad0 is 0.52 as paint; the new paint is hue 212,
//    saturation 0.28 at BASE's luma (linear 0.30), so it lands near the photo's saturation once shaded. ASSUMED paint, tuned to that ratio.
//  - NORTH_IRONWORK.band 0x2f3538 (was 0x2a343b, saturation 0.17): R-wv1-a's frieze (x 20-390 y 388-405) hue 200-208, saturation 0.07-0.14;
//    held under wave 8's linear luma 0.035 pin.
//  - NORTH_ARCADE_BACK.colour 0x434a52 (was 0x3e4a58, saturation 0.17): R-wv1-a's arcade voids (x 480-560 y 400-440) hue 212, saturation
//    0.11-0.15, luma 38-43, which BASE already matched; the same linear luma, less blue.
//  - NORTH_IRONWORK.lozenge 0.06 (was 0.3) with each lozenge raised to the band's top: the two diamonds a bay are now small paterae, the
//    festoons' hanging points (both scorers: "diamonds where the photo has swags"). The same polygons, so no triangles move.
import type { Pt } from '../../core/geo.ts';
import { rgb } from './materials.ts';
import type { Batch } from './materials.ts';

type Frame = { length: number; west: Pt[]; east: Pt[]; at(s: number, t: number): Pt; width(s: number): number };

/** The parapet's and frieze's layout as northDeckEdges draws it (waverley-frontage-bridges.ts): bays of `parapetPitch` m on the three
 *  spans' runs, of `friezePitch` m over the whole length; per bay, from its start a: the post to `post`, the frame from `frame`, the dark
 *  border from `border`, the red line from `red`, the cream panel from `panel` (each to the same inset from the bay's end), heights over
 *  the deck in `rows` ([bottom, top] of the frame, border, red and panel). */
export const NORTH_LAYOUT_W36 = { parapetPitch: 3, friezePitch: 2.65, post: 0.17, panel: 0.31, frameRows: [0.19, 0.81] as readonly number[], panelRows: [0.33, 0.67] as readonly number[], coping: 0.19, top: 1.02 } as const;

/** Both scorers, gap 2 (wv-north-bridge-west x 0-900 y 310-380): the frieze carries diamonds where R-wv1-a shows swags. A festoon hangs
 *  from each patera (the bay's quarter points) to the next, its top `top` m under the deck, sagging `sag` m, `thick` m deep at its
 *  middle and `end` m at its ends, in `colour` (R-wv1-a's frieze MEASURED in memory: its pale ornament, p85 about 99 sRGB, about 1.7 times
 *  the band's median 58, so about 3 times the band's linear albedo). Under `fade` m a pixel it is drawn crisp, beyond it as its mean
 *  coverage `cover`, so it never breaks into dashes far off. ASSUMED sizes, photo-scaled. */
export const NORTH_SWAG_W36 = { top: -0.46, sag: 0.25, thick: 0.075, end: 0.025, colour: 0x5b6362, fade: [0.03, 0.08] as readonly number[], cover: 0.2 } as const;

/** Both scorers, gap 4 (wv-waverley-bridge-mound x 520-1280 y 405-430: the parapet aliases into red, white and blue specks) and the far
 *  parapets of wv-north-bridge-west: once a pixel covers `aa` m (from the first to the second) the frame, dark border, red line and panel
 *  each take the parapet's mean albedo (weighted by the area each shows on a 3 m bay's face), so the far parapet reads as one pale
 *  blue-grey band under its cream coping, as R-wv2-c shows it. Both scorers, gap 3 (wv-roof-from-north-bridge x 400-1280 y 530-800: the
 *  near parapet untextured flat boxes): close up, `near` m a pixel and finer, each panel sunk in a shadowed `bevel` m ring, a rivet row
 *  (`rivet` m radius, `rivetPitch` m apart) on the frame above and below the panel, chipped paint on the blue (cells `chip` m, a ragged dark
 *  primer chip where a cell's hash passes `chipRate`, more toward the foot), the coping jointed at each bay's ends and middle, grime `foot` up from
 *  the footway and a shadow `under` under the coping. ASSUMED sizes and tones, tuned from captures. */
export const NORTH_PARAPET_W36 = { aa: [0.045, 0.1] as readonly number[], near: [0.008, 0.03] as readonly number[], bevel: 0.035, bevelShade: 0.3,
  rivet: 0.012, rivetPitch: 0.15, rivetRows: [0.215, 0.785] as readonly number[], chip: 0.07, chipRate: 0.86, chipSize: 0.22, chipColour: [0.075, 0.07, 0.065] as readonly number[],
  joint: 0.008, copeTone: 0.06, foot: [0.19, 0.45, 0.14] as readonly number[], under: [0.8, 0.93, 0.1] as readonly number[] } as const;

/** Marks per vertex: [vertex, metres along its bay, the bay's length, height over the deck]. Carried in `paintStone` as
 *  (-0.1 - 0.1 x along, 1000 + 10 x round(bay x 100) + height): x stays in (-0.5, -0.1], which no other mark uses (coursing over 0, the
 *  hotel's stone -0.5 and under, the abutment's flag at exactly 0), and y over 500, which no other mark reaches (Waverley Bridge's under -5). */
const MARKS = new WeakMap<Batch, [number, number, number, number][]>();

/** Mark North Bridge's frieze band (vertices in `frieze` painted `band`) and its parapet (every vertex in `parapet`). Each triangle's
 *  centroid picks its bay, so a vertex on a bay's end belongs to the bay its face is in. */
export function markNorthW36(b: Batch, f: Frame, deck: (p: Pt) => number, spans: readonly (readonly [number, number])[], frieze: readonly [number, number], band: number, parapet: readonly [number, number]): void {
  let r = MARKS.get(b); if (!r) MARKS.set(b, r = []);
  const L = NORTH_LAYOUT_W36, c = rgb(band);
  const station = (x: number, z: number): number => {
    let best = Infinity, at = 0;
    for (const path of [f.west, f.east]) {
      let run = 0, total = 0;
      for (let i = 1; i < path.length; i++) total += Math.hypot(path[i]![0] - path[i - 1]![0], path[i]![1] - path[i - 1]![1]);
      for (let i = 1; i < path.length; i++) {
        const a = path[i - 1]!, e = path[i]!, dx = e[0] - a[0], dz = e[1] - a[1], l = Math.hypot(dx, dz);
        const u = Math.max(0, Math.min(1, ((x - a[0]) * dx + (z - a[1]) * dz) / (l * l))), d = Math.hypot(x - a[0] - u * dx, z - a[1] - u * dz);
        if (d < best) { best = d; at = (run + u * l) / total * f.length; }
        run += l;
      }
    }
    return at;
  };
  const bay = (s: number, runs: readonly (readonly [number, number])[], pitch: number): [number, number] | null => {
    for (const [a, e] of runs) if (s >= a - 1e-6 && s <= e + 1e-6) {
      const n = Math.round((e - a) / pitch), step = (e - a) / n, i = Math.min(n - 1, Math.max(0, Math.floor((s - a) / step)));
      return [a + i * step, step];
    }
    return null;
  };
  const parapetRuns = [spans[0]!, spans[1]!, [spans[2]![0], f.length] as const], friezeRuns = [[0, f.length] as const];
  const seen = new Set<number>(), S = new Map<number, number>(), s = (v: number) => { let k = S.get(v); if (k === undefined) S.set(v, k = station(b.positions[3 * v]!, b.positions[3 * v + 2]!)); return k; };
  const isBand = (v: number) => [0, 1, 2].every((k) => Math.abs(b.colors[3 * v + k]! - c[k]!) < 1e-6);
  for (let t = 0; t < b.indices.length; t += 3) {
    const tri = [b.indices[t]!, b.indices[t + 1]!, b.indices[t + 2]!], v0 = tri[0]!;
    const inFrieze = v0 >= frieze[0] && v0 < frieze[1] && tri.every(isBand), inParapet = v0 >= parapet[0] && v0 < parapet[1];
    if (!inFrieze && !inParapet) continue;
    const at = bay((s(tri[0]!) + s(tri[1]!) + s(tri[2]!)) / 3, inFrieze ? friezeRuns : parapetRuns, inFrieze ? L.friezePitch : L.parapetPitch);
    if (!at) continue;
    for (const v of tri) if (!seen.has(v)) {
      seen.add(v);
      const p: Pt = [b.positions[3 * v]!, b.positions[3 * v + 2]!];
      r.push([v, Math.max(0, Math.min(at[1], s(v) - at[0])), at[1], b.positions[3 * v + 1]! - deck(p)]);
    }
  }
}
export function paintStoneW36(b: Batch, a: Float32Array): void {
  for (const [v, u, l, h] of MARKS.get(b) ?? []) if (a[2 * v] === 0 && a[2 * v + 1] === 0) { a[2 * v] = -0.1 - 0.1 * u; a[2 * v + 1] = 1000 + 10 * Math.round(l * 100) + h; }
}

/** The day program's chunk (after the paint's other colour work): `c` the parapet's and frieze's paints, linear. */
export function northBridgeW36(c: { frame: number; border: number; red: number; panel: number; coping: number; band: number }, axis: readonly [number, number] = [0, 1]): string {
  const n = (v: number) => v.toFixed(4), L = NORTH_LAYOUT_W36, W = NORTH_SWAG_W36, K = NORTH_PARAPET_W36;
  const v3 = (x: readonly number[]) => `vec3(${x.map(n).join(',')})`, is = (hex: number) => `(1.0-step(0.003,length(vColor.rgb-${v3(rgb(hex))})))`;
  // each layer's share of a 3 m bay's face, the post and frame band, the border's ring, the red's ring, the panel
  const w = [3 * 0.62 - 2.56 * 0.52, 2.56 * 0.52 - 2.46 * 0.42, 2.46 * 0.42 - 2.38 * 0.34, 2.38 * 0.34], cs = [c.frame, c.border, c.red, c.panel].map(rgb);
  const mean = [0, 1, 2].map((k) => cs.reduce((sum, col, i) => sum + col[k]! * w[i]!, 0) / w.reduce((x, y) => x + y, 0));
  return `
// north-bridge-w36-begin
if (vPaintStone.y > 500.0) {
 float n36U = -10.0*(vPaintStone.x+0.1);
 float n36Cm = floor((vPaintStone.y-995.0)/10.0);
 float n36L = n36Cm*0.01;
 float n36H = vPaintStone.y-1000.0-10.0*n36Cm;
 vec3 n36P = cameraPosition - vViewPosition*mat3(viewMatrix);
 float n36F = max(0.577*length(fwidth(n36P)),1e-4);
 vec3 n36N = normalize((vec4(vNormal,0.0)*viewMatrix).xyz);
 if (n36H < -0.1) {
  // the frieze's festoons, one from each patera to the next
  float n36V = fract(2.0*n36U/n36L-0.5);
  float n36S = sin(3.14159*n36V);
  float n36D = abs(n36H-(${n(W.top)}-${n(W.sag)}*n36S));
  float n36T = ${n(W.end)}+${n(W.thick - W.end)}*n36S;
  float n36Cov = (1.0-smoothstep(n36T-n36F,n36T+n36F,n36D))*step(abs(n36N.y),0.5);
  n36Cov = mix(n36Cov,${n(W.cover)},smoothstep(${n(W.fade[0]!)},${n(W.fade[1]!)},n36F));
  diffuseColor.rgb = mix(diffuseColor.rgb,${v3(rgb(W.colour))},n36Cov*${is(c.band)});
 } else {
  float n36Frame = ${is(c.frame)};
  float n36Border = ${is(c.border)};
  float n36Red = ${is(c.red)};
  float n36Panel = ${is(c.panel)};
  float n36Cope = ${is(c.coping)};
  float n36Up = step(abs(n36N.y),0.5);
  float n36Near = 1.0-smoothstep(${n(K.near[0]!)},${n(K.near[1]!)},n36F);
  float n36M = 1.0;
  // the panel sunk in a shadowed ring
  float n36E = min(min(n36U-${n(L.panel)},n36L-${n(L.panel)}-n36U),min(n36H-${n(L.panelRows[0]!)},${n(L.panelRows[1]!)}-n36H));
  n36M -= ${n(K.bevelShade)}*n36Panel*n36Up*(1.0-smoothstep(0.0,${n(K.bevel)},n36E))*n36Near;
  // rivets on the frame above and below the panel, lit on top
  float n36Rx = (fract(n36U/${n(K.rivetPitch)})-0.5)*${n(K.rivetPitch)};
  float n36Ry = min(abs(n36H-${n(K.rivetRows[0]!)}),abs(n36H-${n(K.rivetRows[1]!)}));
  float n36Rd = length(vec2(n36Rx,n36Ry));
  float n36Riv = (1.0-smoothstep(${n(K.rivet)}-n36F,${n(K.rivet)}+n36F,n36Rd))*n36Frame*n36Up*step(${n(L.post)},n36U)*step(n36U,n36L-0.12)*(1.0-smoothstep(${n(K.near[0]! * 0.5)},${n(K.near[0]!)},n36F));
  float n36Dy = mix(n36H-${n(K.rivetRows[1]!)},n36H-${n(K.rivetRows[0]!)},step(abs(n36H-${n(K.rivetRows[0]!)}),abs(n36H-${n(K.rivetRows[1]!)})));
  n36M *= 1.0+n36Riv*mix(-0.25,0.3,step(0.0,n36Dy));
  // chipped paint on the blue down to dark primer, ragged, more toward the foot
  vec2 n36Q = vec2(n36U+dot(n36P.xz,vec2(0.013,0.017)),n36H)/${n(K.chip)};
  vec2 n36I = floor(n36Q);
  float n36Hs = fract(sin(dot(n36I,vec2(127.1,311.7))+dot(floor(n36P.xz/9.0),vec2(3.1,7.7)))*43758.5453);
  vec2 n36O = vec2(fract(n36Hs*13.7),fract(n36Hs*71.3))*0.5+0.25;
  vec2 n36Cd = (fract(n36Q)-n36O)*${n(K.chip)};
  // ragged, not round: the edge wanders with the angle round the chip's centre
  float n36Cr = length(n36Cd)/(0.65+0.25*sin(3.0*atan(n36Cd.y,n36Cd.x)+6.0*n36Hs)+0.12*sin(7.0*atan(n36Cd.y,n36Cd.x)+17.0*n36Hs));
  float n36Rate = ${n(K.chipRate)}-0.12*(1.0-smoothstep(0.19,0.4,n36H));
  float n36Cs = ${n(K.chipSize * K.chip)}*(n36Hs-n36Rate)/(1.0-n36Rate)+0.004;
  float n36Chip = step(n36Rate,n36Hs)*(1.0-smoothstep(n36Cs-n36F,n36Cs+n36F,n36Cr));
  diffuseColor.rgb = mix(diffuseColor.rgb,${v3(K.chipColour)},n36Chip*n36Frame*n36Up*n36Near);
  // the coping jointed at the bay's ends and middle
  float n36J = min(min(n36U,n36L-n36U),abs(n36U-0.5*n36L));
  n36M *= 1.0-0.45*n36Cope*(1.0-smoothstep(${n(K.joint)},${n(K.joint)}+n36F,n36J))*n36Near;
  // each coping stone its own tone (the bay found from the bridge's axis, the half from the joint)
  float n36Bay = floor(dot(n36P.xz,vec2(${n(axis[0])},${n(axis[1])}))-n36U+0.5)+step(0.5*n36L,n36U)*0.5;
  n36M *= 1.0+${n(K.copeTone)}*n36Cope*(2.0*fract(sin(n36Bay*12.9898+3.1)*43758.5453)-1.0)*(1.0-smoothstep(${n(K.near[1]!)},${n(2 * K.near[1]!)},n36F));
  // grime up from the footway and under the coping
  float n36G = (1.0-smoothstep(${n(2 * K.near[0]!)},${n(K.near[1]!)},n36F))*n36Up;
  n36M *= 1.0-n36G*(${n(K.foot[2]!)}*(1.0-smoothstep(${n(K.foot[0]!)},${n(K.foot[1]!)},n36H))+${n(K.under[2]!)}*smoothstep(${n(K.under[0]!)},${n(K.under[1]!)},n36H)*(1.0-n36Cope));
  diffuseColor.rgb *= n36M;
  // far off, the frame, border, red and panel at their mean
  diffuseColor.rgb = mix(diffuseColor.rgb,${v3(mean)},smoothstep(${n(K.aa[0]!)},${n(K.aa[1]!)},n36F)*min(n36Frame+n36Border+n36Red+n36Panel,1.0));
 }
}
// north-bridge-w36-end`;
}
