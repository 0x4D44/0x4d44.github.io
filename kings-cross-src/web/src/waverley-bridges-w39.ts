// Wave 39 bridge (F3, frontage baselines 0cbce0ad s1 and s2): North Bridge's piers rock-faced under a moulded cap and its rib webs
// riveted, by day. Kept out of waverley-frontage-bridges.ts, which sits at its compressed-size budget. No geometry: tone only, in the
// shared paint's day program (waverley-frontage.ts), so no triangle or draw moves and the night program keeps its bytes.
import type { Pt } from '../../core/geo.ts';
import { rgb } from './materials.ts';
import type { Batch, V3 } from './materials.ts';
import { NORTH_BRIDGE, NORTH_PIER } from './waverley-frontage-bridges.ts';

type Frame = { length: number; at(s: number, t: number): Pt; width(s: number): number };
const n = (v: number) => v.toFixed(4);

/** Both scorers, gap 1 (wv-north-bridge-west x 413-490 y 323-388 and x 900-935 y 285-370): "the piers are banded brown boxes; the
 *  photos show rough rock-faced masonry". MEASURED on BASE 0cbce0ad (the near pier, x 420-488 y 335-388): the row means' spread 23.0
 *  luma against the column means' 4.9, p90 109 over a median 51, mean sRGB 59,56,53 (warm); R-wv1-a in memory (near pier, x 405-470
 *  y 350-500): rows 8.7 against columns 17.6, p90 66 over a median 36.5, mean 43,43,44 (neutral). So the photo's pier varies across
 *  the face (weathering streaks, stone to stone), not course by course. On the shaft's paint coursing (NORTH_PIER.fine) by day:
 *  - `tops` the proud courses' lit tops (normal up) darker and `under` their shadowed undersides lighter, the lines that made the bands;
 *  - each block (`block` m, staggered half a block a course) a rock face: `margin` at its pitched edges within `edge` m, rising from
 *    `low` at its foot to 1 over its upper face, a hashed tone `±tone`, and a broken face of `rough` in cells of `cell` m;
 *  - soot and weathering streaks every `streak` m along the face, each `run` courses long and hashed afresh below, so none runs
 *    the pier's height: those whose hash falls in `dark` take `soot`, those over `light[0]` are lifted `light[1]` (pass 2, the p1
 *    HOLD score: 0.6 and 1.45 over whole columns took pier 2's narrow sunlit face from ~50 to ~33 luma and drew a bright stripe);
 *  - the sunk joints `joint` lighter, so the courses part the stones without striping the face;
 *  - the rock face's mean held near the stone's by `gain`; all of it taken to the stone's own luma, tinted `tint` (the photo's
 *    neutral grey, a touch cool).
 *  Detail finer than a pixel fades to its mean once a pixel covers `fade` m. ASSUMED sizes and gains, tuned from captures. */
export const NORTH_PIER_ROCK_W39 = {
  tops: 0.45, under: 1.8, gain: 1.2, block: 1.25, edge: 0.1, margin: 0.55, low: 0.65, tone: 0.2, rough: 0.12, cell: 0.22, joint: 1.35,
  streak: 0.55, run: 3, dark: [0.0, 0.3] as readonly number[], soot: 0.82, light: [0.8, 1.15] as readonly number[], tint: [0.985, 1.0, 1.03] as readonly number[],
  fade: [0.08, 0.2] as readonly number[],
} as const;
/** Both scorers, gap 1 (the caps): "moulded caps" where BASE reads one slab (the blocking and corona one tone). By height over the
 *  shaft's top (`cap`, waverley-frontage-bridges.ts northPier): the cyma (`lip`) shaded from `cyma[0]` under the corona to `cyma[1]` at
 *  its foot, the corona `corona` lit, the blocking `blocking`, so the profile reads light-dark-light-dark at native size. Pass 2 (the
 *  p1 HOLD score: the cap barely visible): a `shadow[0]` m shadow (about 2 px at the near pier) under the bed mould at `shadow[1]`. ASSUMED. */
export const NORTH_CAP_W39 = { cyma: [0.5, 1.2] as readonly number[], corona: 1.4, blocking: 0.8, shadow: [0.14, 0.6] as readonly number[] } as const;

/** The piers' boxes for the day chunk: each pier's centre, its half length along the bridge and half width across, and the shaft's top
 *  (`cap`) on its west (t 0) and east (t 1) side. */
export type PierBox = { c: Pt; along: number; across: number; cap: [number, number] };
export function northPierBoxes(f: Frame, deck: (p: Pt) => number): PierBox[] {
  return NORTH_BRIDGE.piers.map(([s0, s1]) => {
    const sm = (s0 + s1) / 2, c = f.at(sm, 0.5);
    const cap = [0, 1].map((t) => deck(f.at(sm, t)) + NORTH_BRIDGE.parapet + NORTH_PIER.shaft) as [number, number];
    return { c, along: (s1 - s0) / 2 + 0.3, across: f.width(sm) / 2 + 1.2, cap };
  });
}

/** The day chunk for the shared paint (after the paint's other colour work): `axis` the bridge's unit direction north to south, `west`
 *  the unit direction across toward its west side. Needs vPaintStone, vColor, vNormal and vViewPosition. */
export function northPierW39(boxes: readonly PierBox[], axis: readonly [number, number], west: readonly [number, number]): string {
  const R = NORTH_PIER_ROCK_W39, K = NORTH_CAP_W39, P = NORTH_PIER;
  const hash = (a: string) => `fract(sin(dot(${a},vec2(127.1,311.7)))*43758.5453)`;
  return `
// north-bridge-w39-begin
{
 vec3 w39W = cameraPosition - vViewPosition*mat3(viewMatrix);
 vec3 w39N = normalize((vec4(vNormal,0.0)*viewMatrix).xyz);
 if (abs(vPaintStone.x-${n(P.fine)}) < 0.005) {
  // the shaft: rock-faced blocks, streaked, in the stone's own grey
  vec3 w39C = vec3(dot(diffuseColor.rgb,vec3(0.2126,0.7152,0.0722)))*vec3(${R.tint.map(n).join(',')});
  // the sunk joints (NORTH_PIER.jointColour) a step lighter, so the courses read as stones, not stripes
  w39C *= mix(1.0,${n(R.joint)},1.0-step(0.003,length(vColor.rgb-vec3(${rgb(P.jointColour).map(n).join(',')}))));
  if (w39N.y > 0.5) w39C *= ${n(R.tops)};
  else if (w39N.y < -0.5) w39C *= ${n(R.under)};
  else if (abs(w39N.y) < 0.5) {
   float w39Rows = (w39W.y-vPaintStone.y)/${n(P.fine)};
   float w39Row = floor(w39Rows);
   float w39V = fract(w39Rows);
   float w39A = dot(w39W.xz,normalize(vec2(-w39N.z,w39N.x)+vec2(0.00001,0.0)));
   float w39F = max(max(fwidth(w39A),fwidth(w39W.y)),1e-4);
   float w39Fine = 1.0-smoothstep(${n(R.fade[0]!)},${n(R.fade[1]!)},w39F);
   float w39B = w39A/${n(R.block)}+0.5*(w39Row-2.0*floor(w39Row/2.0));
   float w39K = floor(w39B);
   float w39U = fract(w39B);
   vec2 w39Id = vec2(w39Row,w39K);
   float w39Edge = min(min(w39U,1.0-w39U)*${n(R.block)},min(w39V,1.0-w39V)*${n(P.fine)});
   float w39Face = mix(${n(R.margin)},1.0,smoothstep(0.0,${n(R.edge)},w39Edge))*mix(${n(R.low)},1.0,smoothstep(0.05,0.6,w39V));
   vec2 w39G = vec2(w39A,w39W.y)/${n(R.cell)};
   vec2 w39I = floor(w39G);
   vec2 w39T = fract(w39G);
   w39T = w39T*w39T*(3.0-2.0*w39T);
   float w39Rough = mix(mix(${hash('w39I')},${hash('w39I+vec2(1.0,0.0)')},w39T.x),mix(${hash('w39I+vec2(0.0,1.0)')},${hash('w39I+vec2(1.0,1.0)')},w39T.x),w39T.y)-0.5;
   float w39Tone = 1.0+${n(R.tone)}*(2.0*${hash('w39Id+vec2(3.1,7.7)')}-1.0);
   float w39Col = floor(w39A/${n(R.streak)});
   float w39S = ${hash(`vec2(w39Col,floor(w39Row/${n(R.run)})+17.0)`)};
   float w39Streak = w39S < ${n(R.dark[0]!)} ? 1.0 : (w39S < ${n(R.dark[1]!)} ? ${n(R.soot)} : mix(1.0,${n(R.light[1]!)},step(${n(R.light[0]!)},w39S)));
   w39C *= mix(1.0,${n(R.gain)}*w39Face*(1.0+${n(2 * R.rough)}*w39Rough),w39Fine)*w39Tone*w39Streak;
  }
  diffuseColor.rgb = w39C;
 }${boxes.map((b, i) => `
 {
  vec2 w39D${i} = w39W.xz-vec2(${n(b.c[0])},${n(b.c[1])});
  float w39S${i} = dot(w39D${i},vec2(${axis.map(n).join(',')}));
  float w39T${i} = dot(w39D${i},vec2(${west.map(n).join(',')}));
  if (abs(w39S${i}) < ${n(b.along)} && abs(w39T${i}) < ${n(b.across)} && abs(w39N.y) < 0.5) {
   float w39H = w39W.y-(w39T${i} > 0.0 ? ${n(b.cap[0])} : ${n(b.cap[1])});
   // the cap: the cyma under the corona in its shadow, lit at its foot; the corona lit; the blocking recessive
   float w39M = 1.0;
   if (w39H > 0.0 && w39H < ${n(P.lip)}) w39M = mix(${n(K.cyma[1]!)},${n(K.cyma[0]!)},smoothstep(0.03,${n(P.lip - 0.03)},w39H));
   else if (w39H >= ${n(P.lip)} && w39H < ${n(P.cornice - P.fillet)}) w39M = ${n(K.corona)};
   else if (w39H >= ${n(P.cornice + 0.01)} && w39H < ${n(P.cornice + P.blocking + 0.01)}) w39M = ${n(K.blocking)};
   if (abs(vPaintStone.x-${n(P.fine)}) >= 0.005) diffuseColor.rgb *= w39M;
   // the cap's shadow under the bed mould, on the shaft's top and the wave-26 shadow strip alike
   if (w39H < ${n(-P.bed[0]!)} && w39H > ${n(-P.bed[0]! - K.shadow[0]!)}) diffuseColor.rgb *= ${n(K.shadow[1]!)};
  }
 }`).join('')}
}
// north-bridge-w39-end`;
}

/** Both scorers, gap 2 ("the rib faces are flat, with no plate or rivet relief"; x 600-870 y 338-378 and x 930-1120 y 305-370):
 *  marks for each outer rib's west web (u: m along the rib, v: 0 at the bottom flange to 1 at the top) and its cover straps (w: -1 to
 *  1 across). Carried in `paintStone` as (-0.1 - 0.3 v, 100 + u) for the web and (-0.1 - 0.3 v, 300 + w) for a strap: the first
 *  component in [-0.4, -0.1] (neither coursed, the hotel's stone, the abutment's flag nor wave 37's panes), the second in (100, 302),
 *  clear of wave 34's (under -5) and wave 36's (over 500). */
const RIBS = new WeakMap<Batch, [number, number, number][]>();
export function markNorthRibW39(b: Batch, from: number, sections: readonly V3[][], segments: number, straps: number): void {
  let r = RIBS.get(b); if (!r) RIBS.set(b, r = []);
  const u = [0];
  for (let i = 1; i <= segments; i++) { const p = sections[i - 1]![9]!, q = sections[i]![9]!; u.push(u[i - 1]! + Math.hypot(q[0] - p[0], q[1] - p[1], q[2] - p[2])); }
  // the web: profile edge 9, a quad [section i top, section i bottom, section i+1 bottom, section i+1 top]
  for (let i = 0; i < segments; i++) {
    const at = from + (i * 12 + 9) * 4;
    r.push([at, 1, 100 + u[i]!], [at + 1, 0, 100 + u[i]!], [at + 2, 0, 100 + u[i + 1]!], [at + 3, 1, 100 + u[i + 1]!]);
  }
  // each strap: [bottom -half, bottom +half, top +half, top -half]
  for (let at = straps; at + 3 < b.count; at += 4) r.push([at, 0, 299], [at + 1, 0, 301], [at + 2, 1, 301], [at + 3, 1, 299]);
}
export function paintStoneW39(b: Batch, a: Float32Array): void {
  for (const [v, h, y] of RIBS.get(b) ?? []) if (a[2 * v] === 0 && a[2 * v + 1] === 0) { a[2 * v] = -0.1 - 0.3 * h; a[2 * v + 1] = y; }
}
/** The riveting, by tone. Close up (a pixel finer than `fade[0]` m): a row of rivets `row` m in from each flange's edge, every `pitch`
 *  m, each a lit head over its shadow (`head`, `shadow`, `size` m); on each cover strap two columns `column` of the strap in from its
 *  centre, its north edge lit and its south edge shadowed (`edge` m). At range (F3's ribs, about 0.1-0.2 m a pixel: the web 6-10 px
 *  tall) the heads cannot be drawn without beading, so each row is the shadow line its heads cast, `line` of the plate, two pixels wide
 *  (pass 2, the p1 HOLD score: at 0.7 and a pixel the rows were invisible and the joints faint)
 *  and set at least `inset` pixels in from the flange so it parts from the flange's own edge, and each strap's two edges are dark
 *  joint lines, so the web reads as riveted plates butted at cover straps. ASSUMED sizes and tones, tuned from captures.
 *  Wave 40 (the w39 p3 score: the rib's sunlit face fell from about 170 to 141 luma, wv-north-bridge-west x 760-800 y 345-352): each
 *  row `rowPx` pixel deep, measured up the web alone, so the face between rows keeps BASE's tone and only the rows and joints darken. */
export const NORTH_RIB_RIVETS_W39 = { row: 0.1, pitch: 0.16, size: 0.035, head: 1.22, shadow: 0.62, column: 0.5, edge: 0.03, fade: [0.03, 0.06] as readonly number[], line: 0.5, inset: 1.6, rowPx: 1 } as const;
export function northRibW39(): string {
  const K = NORTH_RIB_RIVETS_W39, web = NORTH_BRIDGE.rib.depth - 2 * NORTH_BRIDGE.rib.flangeDepth;
  // one bead: `d` m across it (up the web, or along a strap), `du` m along it to the nearest rivet's centre
  const bead = (d: string, du: string, k: number) => `
  {
   float r39D${k} = ${d};
   float r39Du${k} = ${du};
   float r39Lit${k} = smoothstep(-r39F,r39F,r39D${k})*(1.0-smoothstep(r39R-r39F,r39R+r39F,r39D${k}));
   float r39Shd${k} = smoothstep(-r39R-r39F,-r39R+r39F,r39D${k})*(1.0-smoothstep(-r39F,r39F,r39D${k}));
   float r39Dot${k} = 1.0-smoothstep(0.8*r39R,1.4*r39R,abs(r39Du${k}));
   r39M *= 1.0+r39Near*r39Dot${k}*(${n(K.head - 1)}*r39Lit${k}+${n(K.shadow - 1)}*r39Shd${k});
  }`;
  // at range: a dark line `px` pixels wide, `d` m from its centre (a rivet row two; each strap edge one, the strap's two edges
  // together the joint's two, so a strap a few pixels wide keeps its lighter middle)
  const line = (d: string, px: number, f: string) => `
  r39M *= 1.0-(1.0-r39Near)*${n(1 - K.line)}*(1.0-smoothstep(${n(px / 2)}*${f},${n((px + 1) / 2)}*${f},abs(${d})));`;
  return `
// north-rib-w39-begin
if (vPaintStone.y > 99.0 && vPaintStone.y < 302.0 && vPaintStone.x < -0.09 && vPaintStone.x > -0.41) {
 float r39V = (-vPaintStone.x-0.1)/0.3*${n(web)};
 float r39M = 1.0;
 if (vPaintStone.y < 298.0) {
  // the web: a row of rivets in from each flange
  float r39U = vPaintStone.y-100.0;
  float r39F = max(max(fwidth(r39U),fwidth(r39V)),1e-4);
  float r39R = max(${n(K.size)},r39F);
  float r39Near = 1.0-smoothstep(${n(K.fade[0]!)},${n(K.fade[1]!)},r39F);
  float r39P = r39U-${n(K.pitch)}*floor(r39U/${n(K.pitch)}+0.5);${bead(`r39V-${n(K.row)}`, 'r39P', 0)}${bead(`r39V-${n(web - K.row)}`, 'r39P', 1)}
  // wave 40: the rows' width and inset in pixels up the web (fwidth of v alone: along a foreshortened rib u's pixel is far longer, and
  // taking it drew each row 3-4 px deep, the sunlit web 175 to 125 luma between them)
  float r39Fv = max(fwidth(r39V),1e-4);
  float r39Row = max(${n(K.row)},${n(K.inset)}*r39Fv);${line('r39V-r39Row', K.rowPx, 'r39Fv')}${line(`r39V-${n(web)}+r39Row`, K.rowPx, 'r39Fv')}
 } else {
  // a cover strap: two columns of rivets, its north edge lit and its south edge shadowed; at range both edges joint lines
  float r39W = (vPaintStone.y-300.0)*0.2;
  float r39F = max(max(fwidth(r39W),fwidth(r39V)),1e-4);
  float r39R = max(${n(K.size)},r39F);
  float r39Near = 1.0-smoothstep(${n(K.fade[0]!)},${n(K.fade[1]!)},r39F);
  float r39P = r39V-${n(K.pitch)}*floor(r39V/${n(K.pitch)}+0.5);${bead(`${n(0.2 * K.column)}-abs(r39W)`, 'r39P', 2)}
  float r39E = 0.2-abs(r39W);
  float r39Edge = 1.0-smoothstep(${n(K.edge)}-r39F,${n(K.edge)}+r39F,r39E);
  float r39Fw = max(fwidth(r39W),1e-4);
  r39M *= 1.0+r39Near*r39Edge*(r39W < 0.0 ? ${n(K.head - 1)} : ${n(K.shadow - 1)});${line('r39E-0.5*r39Fw', 1, 'r39Fw')}
 }
 diffuseColor.rgb *= r39M;
}
// north-rib-w39-end`;
}


/** Gap 3 (s1: wv-roof-from-north-bridge x 480-1280 y 600-800, "the near parapet is flat boxes with oversized framed panels"; the same
 *  panels fill wv-calton-hill-from-north-bridge's foreground): each 3 m bay carries one framed panel about 2.4 m long, where R-wv1-a
 *  shows panels about 1.1 m apart (MEASURED in memory: the mid-span parapet, x 490-950 y 352-372, repeats every 10-11 px at about
 *  9.7 px a metre). Close up (a pixel `near` m and finer, gone before wave 36's far mean takes over), each panel is parted into `parts`
 *  by painted posts, each a `post` m frame-blue stile ringed, as the bay's ends are, by the dark border and the red line (`ring` m each,
 *  outward), the panel shadowed `bevel` m in from the ring. The F3 view's parapets, far off, are unchanged. ASSUMED, the post and rings
 *  read off NORTH_LAYOUT_W36 and NORTH_PARAPET. Pass 2 (the p1 HOLD score: each panel's lit top edge ran on through the new posts,
 *  wv-calton-hill-from-north-bridge y 731-733): the layers' top faces take the posts too, and over every post, the bay's ends included,
 *  a top face is shaded `top`. Pass 3 (the p2 HOLD score: the shade reached the coping's sunlit top in wv-roof-from-north-bridge, 179
 *  to 82 luma, and ran past the posts): only the post's own width, and only the border's, red's and panel's ledges under `ledge` m: never the frame band's
 *  top or the coping, broad sunlit ledges seen from above, where a post's footprint reads as a slab past the post.
 *  Wave 40 (the w39 p3 HOLD score: in F3's official view, wv-north-bridge-west, the posts faded out with the close-up detail, leaving
 *  half-blended blue-grey smears at x 0-110 y 365-392 and no split at all along x 220-830): past the close-up range every post, the bay's
 *  ends included, is painted whole in the frame's own colour on the existing upright faces of the frame, border, red and panel layers
 *  (no coplanar layer, no blend), at least `minPx` pixels wide along the bridge (`fwidth` of the bay's own metres, clamped to `seam`
 *  times the pixel where that jumps at a bay's end), as long as a third of a bay spans at least `partPx[1]` pixels; under `partPx[0]`
 *  (far off, where a post would be a sub-pixel stripe) wave 36's mean is left as it was. ASSUMED, from F3's near parapet at about
 *  0.05-0.15 m a pixel (bays 20-55 px, MEASURED on the w39 p3 capture).
 *  And (the same score: in wv-calton-hill-from-north-bridge each post stepped 2-4 px where the layers meet, the layers standing at
 *  different depths): each post is found where the view ray crosses one front plane, `front` m out from the rail's centre line (the
 *  panel's face, layers' half widths `layers` for the frame, border, red and panel, read off northDeckEdges), so it reads as one box
 *  standing proud of every layer; where the ray passes through the post's side before meeting a face, that face shows the side, `side`
 *  of the paint. `axis` (the bridge's direction north to south) is the way a bay's metres run. The ledge tops over a post `top` 0.17
 *  (was 0.12: own capture w40a, a dark line across each post at the panel's top in the Calton view). */
export const NORTH_PANELS_W39 = { parts: 3, post: 0.17, ring: [0.05, 0.04] as readonly number[], bevel: 0.035, bevelShade: 0.3, top: 0.17, ledge: 0.9, near: [0.03, 0.045] as readonly number[],
  minPx: 2.4, seam: 2, partPx: [3.5, 4.5] as readonly number[], front: 0.17, layers: [0.115, 0.125, 0.145, 0.165] as readonly number[], side: 0.7 } as const;
export function northParapetW39(c: { frame: number; border: number; red: number; panel: number }, axis: readonly [number, number] = [0, 1]): string {
  const K = NORTH_PANELS_W39, v3 = (x: readonly number[]) => `vec3(${x.map(n).join(',')})`;
  const is = (hex: number) => `(1.0-step(0.003,length(vColor.rgb-${v3(rgb(hex))})))`;
  const a = K.post / 2, b = a + K.ring[0]!, r = b + K.ring[1]!;
  return `
// north-parapet-w39-begin
if (vPaintStone.y > 500.0) {
 float p39Cm = floor((vPaintStone.y-995.0)/10.0);
 float p39L = p39Cm*0.01;
 float p39H = vPaintStone.y-1000.0-10.0*p39Cm;
 float p39U = -10.0*(vPaintStone.x+0.1);
 vec3 p39P = cameraPosition - vViewPosition*mat3(viewMatrix);
 float p39F = max(0.577*length(fwidth(p39P)),1e-4);
 vec3 p39N = normalize((vec4(vNormal,0.0)*viewMatrix).xyz);
 // wave 40: the bay's metres where the view ray meets the front plane (the post's face), from this face's own layer's depth; a lit
 // ledge top takes its layer's outer edge and the side toward the eye
 vec3 p39V = normalize(cameraPosition-p39P);
 vec2 p39Across = vec2(-${n(axis[1])},${n(axis[0])});
 p39Across *= dot(p39V.xz,p39Across) < 0.0 ? -1.0 : 1.0;
 float p39Hl = ${is(c.frame)}*${n(K.layers[0]!)}+${is(c.border)}*${n(K.layers[1]!)}+${is(c.red)}*${n(K.layers[2]!)}+${is(c.panel)}*${n(K.layers[3]!)};
 float p39Ue = p39U+clamp((${n(K.front)}-p39Hl)/max(dot(p39V.xz,p39Across),0.05),0.0,1.0)*dot(p39V.xz,vec2(${n(axis[0])},${n(axis[1])}));
 float p39Third = p39L/${n(K.parts)};
 float p39K = floor(p39Ue/p39Third+0.5);
 float p39Ke = floor(p39U/p39Third+0.5);
 // the ray passes the post's side between the front plane and this face: the face shows the post's side
 float p39Cross = step((p39U-p39Ke*p39Third)*(p39Ue-p39Ke*p39Third),0.0);
 float p39In = (${is(c.border)}+${is(c.red)}+${is(c.panel)})*step(-0.1,p39H)*(1.0-smoothstep(${n(K.near[0]!)},${n(K.near[1]!)},p39F));
 if (p39In > 0.0) {
  float p39D = abs(p39Ue-p39K*p39Third)+step(p39K,0.5)*9.0+step(${n(K.parts - 0.5)},p39K)*9.0;
  float p39Red = ${is(c.red)}+${is(c.panel)};
  float p39Pan = ${is(c.panel)};
  // from the post outward: frame, the border, the red line (on the red and panel layers), the panel (on the panel layer)
  vec3 p39C = mix(${v3(rgb(c.frame))},${v3(rgb(c.border))},smoothstep(${n(a)}-p39F,${n(a)}+p39F,p39D));
  p39C = mix(p39C,${v3(rgb(c.red))},p39Red*smoothstep(${n(b)}-p39F,${n(b)}+p39F,p39D));
  p39C = mix(p39C,${v3(rgb(c.panel))}*(1.0-${n(K.bevelShade)}*(1.0-smoothstep(${n(r)},${n(r + K.bevel)},p39D))),p39Pan*smoothstep(${n(r)}-p39F,${n(r)}+p39F,p39D));
  diffuseColor.rgb = mix(diffuseColor.rgb,p39C,p39In*(1.0-smoothstep(${n(r + K.bevel)},${n(r + K.bevel)}+p39F,p39D)));
  // the post's side, where the ray passes it (not at the bay's own ends, which are built)
  diffuseColor.rgb = mix(diffuseColor.rgb,${v3(rgb(c.frame).map((v) => v * K.side))},p39In*p39Cross*step(0.5,p39Ke)*step(p39Ke,${n(K.parts - 0.5)})*step(${n(a)},abs(p39Ue-p39K*p39Third)));
 }
 // wave 40: past the close-up range, every post (the bay's ends too) painted whole in the frame's colour, at least minPx pixels wide;
 // close up this is the near post itself (the bay's ends there are the built posts, the panel layers stopping short of them)
 float p39Fu = min(max(fwidth(p39U),1e-4),${n(K.seam)}*p39F);
 float p39Far = (${is(c.frame)}+${is(c.border)}+${is(c.red)}+${is(c.panel)})*step(-0.1,p39H)*step(abs(p39N.y),0.5)
  *smoothstep(${n(K.partPx[0]!)},${n(K.partPx[1]!)},p39Third/p39Fu);
 if (p39Far > 0.0) {
  float p39A = max(${n(a)},${n(K.minPx / 2)}*p39Fu);
  diffuseColor.rgb = mix(diffuseColor.rgb,${v3(rgb(c.frame))},p39Far*(1.0-smoothstep(p39A-0.5*p39Fu,p39A+0.5*p39Fu,abs(p39Ue-p39K*p39Third))));
 }
 // pass 2: a lit top face stops at each post, the bay's end posts too, so the panels' top edges do not run through as one line
 float p39Top = (${is(c.border)}+${is(c.red)}+${is(c.panel)})*step(-0.1,p39H)*step(p39H,${n(K.ledge)})*step(0.5,p39N.y)*(1.0-smoothstep(${n(K.near[0]!)},${n(K.near[1]!)},p39F));
 if (p39Top > 0.0) {
  // wave 40 (the w40 p1 LAND score: the panel's top highlight showed red-orange through the dark border and red beside each post,
  // wv-calton-hill-from-north-bridge y 725-735): the shade runs over the post's rings too, out to the panel, where the post is found
  float p39E = abs(p39Ue-p39K*p39Third);
  diffuseColor.rgb *= 1.0-${n(1 - K.top)}*p39Top*(1.0-smoothstep(${n(r)},${n(r)}+p39F,p39E));
 }
}
// north-parapet-w39-end`;
}
