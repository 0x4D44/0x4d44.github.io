// Wave 55, the Waverley Bridge front (F4, S4; frontage and station baselines b6eca342; owner ruling 2026-12-29: the front may be reworked):
// the west parapet's projecting posts and double-framed panels, the ribbed hip ends and boarded, toothed end valances of the platform
// canopies (waverley-furniture.ts westCanopyBatch), and the room the canopies leave round the bridge's pale front columns. R-wv2-b.
import type { Pt } from '../../core/geo.ts';
import { rgb } from './materials.ts';
import type { Batch, Rgb, V3 } from './materials.ts';
import { bridgeFrame, leanOut, WAVERLEY_BRIDGE, WAVERLEY_BRIDGE_END, WAVERLEY_PARAPET_SKIN } from './waverley-frontage-bridges.ts';
import { WAVERLEY_FRONT_COLUMN } from './waverley-bridges-w34.ts';
import { WB_BAND_W39 } from './waverley-wbridge-w39.ts';
import { unit } from './waverley-frontage-mesh.ts';
import frontage from './data/waverley-frontage.json' with { type: 'json' };

/** Both frontage scorers: "shallow single frames ... the photo has strongly moulded double panels between projecting posts" (Mound x 210-1280
 *  y 428-455). MEASURED in R-wv2-b's parapet (luma over the panel's 170): the post 183, a dark line beside it 115-135, an inner line 155,
 *  the panel's lit edge 190, a line of 69 under the coping and one of 65 under the panels, whose joints run on down the plain band.
 *  Over wave 28's skin, on the west side only (the side the Mound sees): a post at every bay line, `post` m wide, `postOut` m past the deck
 *  edge, from the skin's foot to `under` m under the coping's top (nothing stands above it: wave 3's rule); `line` m dark lines north of each post and under the coping and the panels;
 *  inside each sunk field, `inset` m in, a second frame `frame` m wide, shaded on its top and north, lit on its foot and south.
 *  (Own capture bridgefront-a: one tone 0x5f594c for every line drew them near black; the lines beside the posts now `joint`.) Every
 *  overlay stands `lift` m off what it covers (the depth buffer resolves about 5 cm at the Mound's 245 m). Sizes ASSUMED, photo-scaled. */
export const WAVERLEY_PARAPET_W55 = { post: 0.36, postOut: 0.38, under: 0.01, line: 0.09, lift: 0.06, inset: 0.2, frame: 0.1,
  postColour: 0xebe6d9, lit: 0xf2ede1, inner: 0xbcb6a4, joint: 0xa8a290, deep: 0x7c7565 } as const;
type Frame = { length: number; at(s: number, t: number): Pt; width(s: number): number };
export function parapetW55(b: Batch, f: Frame, deck: (p: Pt) => number): number {
  const K = WAVERLEY_PARAPET_W55, S = WAVERLEY_PARAPET_SKIN, W = WAVERLEY_BRIDGE, start = b.triangles;
  const count = Math.max(1, Math.round(f.length / 2.2)), step = f.length / count, first = WAVERLEY_BRIDGE_END.along;
  const lo = -WB_BAND_W39.skin, hi = W.parapet - W.coping, foot = -WB_BAND_W39.cornice + 0.02, m0 = f.at(f.length / 2, 0), m1 = f.at(f.length / 2, 1), out = unit([m0[0] - m1[0], 0, m0[1] - m1[1]]);
  const at = (s: number, o: number, y: number): V3 => { const [x, z] = f.at(s, -o / f.width(s)); return [x, deck([x, z]) + y, z]; };
  const face = (s0: number, s1: number, y0: number, y1: number, o: number, c: number) => {
    if (s1 - s0 > 1e-3 && y1 - y0 > 1e-3) b.poly([at(s0, o, y0), at(s1, o, y0), at(s1, o, y1), at(s0, o, y1)], undefined, { facing: out, color: rgb(c) });
  };
  // off the skin: its lower part stands S.out out, its upper part, over S.split, S.upper
  const over = (s0: number, s1: number, y0: number, y1: number, c: number) => { face(s0, s1, y0, Math.min(y1, S.split), S.out + K.lift, c); face(s0, s1, Math.max(y0, S.split), y1, S.upper + K.lift, c); };
  const h = K.post / 2, y0 = lo + 0.28, y1 = S.rail - 0.11;// the sunk field, sill to top shadow (WAVERLEY_PARAPET_FIELD)
  const from = b.count, deep: [number, number, number, number][] = [], joint: [number, number, number, number][] = [], inner: [number, number, number, number][] = [];
  for (let i = 1; i <= count; i++) {
    const s = i * step, a = Math.max(first, s - step + h), c = s - h;
    if (c - a > 1.2) {
      const p0 = a + 0.17 + K.inset, p1 = c - K.line - K.inset, q0 = y0 + K.inset * 0.7, q1 = y1 - K.inset * 0.7;
      over(p0, p1, q0, q0 + K.frame, K.lit); over(p1 - K.frame, p1, q0 + K.frame, q1, K.lit);
      inner.push([p0, p1 - K.frame, q1 - K.frame, q1], [p0, p0 + K.frame, q0 + K.frame, q1 - K.frame]);
      deep.push([a, c, hi - K.line, hi], [a, c, lo - K.line, lo]);
      joint.push([c - K.line, c, lo, hi - K.line], [c - K.line, c, foot, lo - K.line]);
    }
    if (i === count) continue;
    const s0 = s - h, s1 = s + h, top = W.parapet - K.under, o = K.postOut, side = unit([at(s1, o, 0)[0] - at(s0, o, 0)[0], 0, at(s1, o, 0)[2] - at(s0, o, 0)[2]]), col = rgb(K.postColour);
    face(s0, s1, lo, top, o, K.postColour);
    b.poly([at(s1, o, lo), at(s1, 0, lo), at(s1, 0, top), at(s1, o, top)], undefined, { facing: side, color: col });
    b.poly([at(s0, o, lo), at(s0, 0, lo), at(s0, 0, top), at(s0, o, top)], undefined, { facing: [-side[0], 0, -side[2]], color: col });
    b.poly([at(s0, o, top), at(s1, o, top), at(s1, 0, top), at(s0, 0, top)], undefined, { facing: [0, 1, 0], color: col });
  }
  leanOut(b, from, out, W.lean.stone);
  // the shaded lines take no extra sun
  for (const [a, c, p, q] of inner) over(a, c, p, q, K.inner);
  for (const [a, c, p, q] of joint) over(a, c, p, q, K.joint);
  for (const [a, c, p, q] of deep) over(a, c, p, q, K.deep);
  return b.triangles - start;
}

/** The axes of Waverley Bridge's pale front columns (WAVERLEY_FRONT_COLUMN), for the canopies to keep clear of. */
export function frontColumnAxesW55(): Pt[] {
  const f = bridgeFrame(frontage.bridges[1]!.ring.map((p) => [p[0]!, p[1]!] as Pt));
  return WAVERLEY_FRONT_COLUMN.s.map((s) => f.at(s, -WAVERLEY_FRONT_COLUMN.out / f.width(s)));
}

/** S4, both station scorers: "steeper ribbed roofs and darker valances". On each canopy's west end, which fills 40-90 px of the Mound view:
 *  standing seams `rib` m wide about every `ribEvery` m up the hip, and the valance in boards about `board` m wide, alternately `boardTone`
 *  of the paint, each with a point `tooth` m deep at its foot (4-5 px by 3 at the Mound's 15 px a metre). Down the long slopes, seen almost
 *  end on (about 1 px a metre along them), bays of `pan` m instead, alternately `panTone`. Sizes ASSUMED off R-wv2-b. */
export const WAVERLEY_CANOPY_W55 = { rib: 0.13, ribEvery: 0.62, ribTone: 0.55, board: 0.36, boardTone: 0.72, tooth: 0.22, pan: 2.5, panTone: 0.88 } as const;
const scale = (c: Rgb, k: number): Rgb => [c[0] * k, c[1] * k, c[2] * k];
/** The west hip: eaves from P(0,-h) to P(0,h), apex P(run,0) `rise` m up; `P(s, t, y)` in the canopy's frame, y over the eaves. */
export function hipRibsW55(b: Batch, P: (s: number, t: number, y: number) => V3, h: number, run: number, rise: number, paint: Rgb): void {
  const K = WAVERLEY_CANOPY_W55, n = Math.max(1, Math.round(h / K.ribEvery)), gap = h / n, on = (t: number): V3 => { const k = 1 - Math.abs(t) / h; return P(run * k, t, rise * k); };
  const band = (t0: number, t1: number, c: Rgb) => {
    const q = [P(0, t0, 0), P(0, t1, 0), ...(Math.abs(t1) < h - 1e-9 ? [on(t1)] : []), ...(t0 < -1e-9 && t1 > 1e-9 ? [on(0)] : []), ...(Math.abs(t0) < h - 1e-9 ? [on(t0)] : [])];
    b.poly(q, undefined, { facing: [0, 1, 0], color: c });
  };
  for (let i = -n; i < n; i++) {
    const t = i * gap, lo = i === -n ? -h : t + K.rib / 2, hi = i === n - 1 ? h : t + gap - K.rib / 2;
    if (i > -n) band(t - K.rib / 2, t + K.rib / 2, scale(paint, K.ribTone));
    band(lo, hi, paint);
  }
}
/** The west end's valance, `depth` m from the eaves to its boards' points, outer face in `b`, inner in `inside`. */
export function boardedValanceW55(b: Batch, inside: Batch, P: (s: number, t: number, y: number) => V3, h: number, depth: number, out: V3, paint: Rgb, innerPaint: Rgb): void {
  const K = WAVERLEY_CANOPY_W55, n = Math.max(3, Math.round(2 * h / K.board)), w = 2 * h / n;
  for (let i = 0; i < n; i++) {
    const t0 = -h + i * w, t1 = t0 + w, q = [P(0, t0, 0), P(0, t0, K.tooth - depth), P(0, (t0 + t1) / 2, -depth), P(0, t1, K.tooth - depth), P(0, t1, 0)];
    b.poly(q, undefined, { facing: out, color: i % 2 ? scale(paint, K.boardTone) : paint });
    inside.poly([...q].reverse(), undefined, { facing: [-out[0], 0, -out[2]], color: innerPaint });
  }
}

/** Lamp posts on the open platforms the shorter canopies uncover, so those ends stay lit at night (own capture bridgefront-a: the Mound
 *  view's night mean fell 29.7 to 29.2 with the west canopies' outer pools gone): `at` m west of each canopy's end, on the middle of
 *  its platform (found within half `sweep` m of the last one's line), where that is `edge` m or more in from the platform's edges. A post `height` m tall under a `head` m lantern. Sizes ASSUMED. */
export const WAVERLEY_END_LAMP_W55 = { at: [9, 20] as readonly number[], edge: 1.3, sweep: 5, height: 4, post: 0.12, head: 0.32, postColour: 0x24493a, glass: 0xe6e1d3, sigma: 1.3 } as const;
export function endLampsW55(canopies: readonly { a: Pt; b: Pt }[], frames: readonly { pts: readonly Pt[] }[]): Pt[][] {
  const K = WAVERLEY_END_LAMP_W55;
  const room = (p: Pt) => Math.max(...frames.map(({ pts }) => {
    let yes = false, near = Infinity;
    pts.forEach((a, i) => {
      const c = pts[(i + 1) % pts.length]!, dx = c[0] - a[0], dz = c[1] - a[1], t = Math.max(0, Math.min(1, ((p[0] - a[0]) * dx + (p[1] - a[1]) * dz) / (dx * dx + dz * dz || 1)));
      near = Math.min(near, Math.hypot(p[0] - a[0] - t * dx, p[1] - a[1] - t * dz));
      if ((a[1] > p[1]) !== (c[1] > p[1]) && p[0] < dx * (p[1] - a[1]) / dz + a[0]) yes = !yes;
    });
    return yes ? near : 0;
  }));
  return canopies.map(({ a, b }) => {
    const l = Math.hypot(b[0] - a[0], b[1] - a[1]), u = [(b[0] - a[0]) / l, (b[1] - a[1]) / l];
    let t = 0;
    return K.at.flatMap((d): Pt[] => {
      const at = (q: number): Pt => [a[0] - u[0]! * d - u[1]! * q, a[1] - u[1]! * d + u[0]! * q];
      let best = 0, mid = t;
      for (let q = t - K.sweep / 2; q <= t + K.sweep / 2; q += 0.1) { const w = room(at(q)); if (w > best) { best = w; mid = q; } }
      t = mid;
      return best >= K.edge ? [at(mid)] : [];
    });
  }).filter((r) => r.length > 0);
}
/** The posts into `b`, their lanterns into the canopies' soffit draw, which glows after dark. */
export function endLampBatchW55(b: Batch, soffit: Batch, lamps: readonly Pt[][], platform: number): void {
  const K = WAVERLEY_END_LAMP_W55;
  for (const [x, z] of lamps.flat()) {
    b.box([x, platform + K.height / 2, z], [K.post, K.height, K.post], { color: rgb(K.postColour), skip: ['-y', '+y'] });
    const from = soffit.count;
    soffit.box([x, platform + K.height + K.head / 2, z], [K.head, K.head, K.head], { color: rgb(K.glass), skip: ['+y', '-y'] });
    if (soffit.textured) for (let k = from; k < soffit.count; k++) { soffit.uvs[2 * k] = 0; soffit.uvs[2 * k + 1] = 0; }
    b.box([x, platform + K.height + K.head + 0.04, z], [K.head + 0.1, 0.08, K.head + 0.1], { color: rgb(K.postColour) });
  }
}

/** Pass 2 (the p1 LAND score: the mall's plain wall "close to a blank slab", wv-waverley-bridge-east x 0-605 y 365-420): one bay of one
 *  storey, t0-t1 along the wall and y0-y1 up it, as `cols` by `rows` concrete panels. The tone drifts smoothly along the wall, `drift`
 *  either way (vertex colours of one function of place, so no panel steps from its neighbour), and darkens to `foot` down the two
 *  storeys; the joints are `joint` m lines at `jointTone`, `out` m off the face as the mall's other decals. ASSUMED: no photo shows this
 *  wall square on; joints and weathering only, nothing that reads as an opening. */
export const WAVERLEY_MALL_WALL_W55 = { cols: 3, rows: 2, drift: 0.09, foot: 0.86, joint: 0.12, jointTone: 0.72, out: 0.08 } as const;
export function mallWallToneW55(s: number, down: number): number {
  const K = WAVERLEY_MALL_WALL_W55;
  return (1 + K.drift * (0.6 * Math.sin(s * 0.19 + 1.3) + 0.4 * Math.sin(s * 0.47 + down * 0.6))) * (1 - (1 - K.foot) * Math.min(1, down / 8));
}
export function stationPanelsW55(b: Batch, at: (t: number, y: number, k?: number) => V3, normal: V3, t0: number, t1: number, y0: number, y1: number, len: number, storey: number, paint: Rgb): void {
  const K = WAVERLEY_MALL_WALL_W55, H = y1 - y0, T = (i: number) => t0 + (t1 - t0) * i / K.cols, Y = (j: number) => y1 - H * j / K.rows;
  const tone = (t: number, y: number, k = 1) => scale(paint, k * mallWallToneW55(t * len, storey * H + y1 - y));
  const quad = (a: number, c: number, lo: number, hi: number, out: number, k: number) => b.poly([at(a, lo, out), at(c, lo, out), at(c, hi, out), at(a, hi, out)], undefined, { normal, colors: [tone(a, lo, k), tone(c, lo, k), tone(c, hi, k), tone(a, hi, k)] });
  for (let i = 0; i < K.cols; i++) for (let j = 0; j < K.rows; j++) quad(T(i), T(i + 1), Y(j + 1), Y(j), 0, 1);
  const h = K.joint / 2, w = h / len;
  for (let i = 1; i < K.cols; i++) quad(T(i) - w, T(i) + w, y0, y1, K.out, K.jointTone);
  for (let j = 1; j < K.rows; j++) for (let i = 0; i < K.cols; i++) quad(T(i) + (i ? w : 0), T(i + 1) - (i < K.cols - 1 ? w : 0), Y(j) - h, Y(j) + h, K.out, K.jointTone);
}
