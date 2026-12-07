// Wave 28 bridges (frontage baseline b415d3d0, F4): the void under Waverley Bridge's girders and the raised frames of its parapet's panels.
// Kept out of waverley-frontage-bridges.ts, which sits at its compressed-size budget (waverley-frontage.test.ts).
import type { Pt } from '../../core/geo.ts';
import { rgb } from './materials.ts';
import type { Batch, V3 } from './materials.ts';
import { leanOut, WAVERLEY_BRIDGE, WAVERLEY_BRIDGE_END, WAVERLEY_BRIDGE_SHADE, WAVERLEY_PARAPET_SKIN } from './waverley-frontage-bridges.ts';
import { unit } from './waverley-frontage-mesh.ts';
import { WB_BAND_W39 } from './waverley-wbridge-w39.ts';// wave 39: the skin's foot stays at 0.65 m under the deck as the stone cornice deepens
/** Wave 28 (F4, the brief's item 2: from the Mound the void under Waverley Bridge's girders, wv-waverley-bridge-mound x 400-900 y 490-520,
 *  read (44,52,47), 0.36 of the parapet's luma, where R-wv2-b reads near-black right under the girders, MEASURED 6 against the parapet's
 *  175, 0.03): the veil under the deck (WAVERLEY_BRIDGE_SHADE, waverley-frontage.ts) darkens toward `top` of opacity over its upper part,
 *  graded by the veil's own per-vertex grade (0 at the girders, 1 at its foot), full to `grade[0]` and back to the veil's own by
 *  `grade[1]`, so the platforms and huts low under the deck still read through it (the wave-7 lead ruling). ASSUMED, tuned from captures. */
// Own capture (p1): at night the darker top hid the lamplit platforms under the deck (wv-waverley-bridge-mound night): by day only, the
// share taken from the veil's own opacity, which the night thins (WAVERLEY_BRIDGE_SHADE.night): whole at the day's, none at full night.
// Wave 29 (F4, frontage baseline 47e0174d s1 gap 2: the void uniformly near-black, Mound x 220-1280 y 485-540; R-wv2-b: darkest just
// under the deck, lifting toward the canopies and columns below): the dark falls off from just under the girders (grade 0.1-0.7, was
// 0.45-0.85; own p1's 0.6 lifted the far wall to ~40), so the void grades down toward the platforms. ASSUMED, tuned from captures.
export const WAVERLEY_VOID_W28 = { top: 0.95, grade: [0.1, 0.7] as readonly number[] } as const;
export const waverleyVoidGlsl = (): string => {
  const day = WAVERLEY_BRIDGE_SHADE.opacity, night = day * (1 - WAVERLEY_BRIDGE_SHADE.night);
  return `diffuseColor.a=max(diffuseColor.a,${WAVERLEY_VOID_W28.top.toFixed(3)}*vShadeAlpha*(1.0-smoothstep(${WAVERLEY_VOID_W28.grade.map((v) => v.toFixed(3)).join(',')},vColor.r))*clamp((opacity-${night.toFixed(4)})/${(day - night).toFixed(4)},0.0,1.0));`;
};

/** Wave 28 (F4, frontage baseline b415d3d0 s1 item 2: "the parapet panels are flat", wv-waverley-bridge-mound x 205-1280 y 425-475, plain
 *  rectangles where R-wv2-b shows moulded panels with recessed fields): each bay of the outward elevation (WAVERLEY_PARAPET_SKIN, wave 13)
 *  is now a frame round a sunk field, where it was a raised panel. The frame is the pilasters, widened by `frame` m each side, the top rail
 *  and the bottom band (raised by `base` m) in the skin's `lit` stone, catching the light; inside it the field (the skin's `panel`, 0xd8d4c5 since wave 28, a shade darker, as pale as the w18 rule lets it be; was 0xdcd8c8; own p1's 0xc4c0b0 broke that rule) with the
 *  frame's shadow along its top (`shadowTop` m) and north side (`shadowSide` m; north is left from the Mound, the side the wave-13 relief
 *  took its light from) in the skin's `shade`, and a lit sill (`sill` m, the skin's `lit`) along its foot, where the sunk field's floor
 *  catches the light. Every part 0.1 m or more but the sill, 1.5 px or more at the Mound's ~15 px a metre. Fewer faces than the raised
 *  panel (nine a bay for eleven). Flat faces in the skin's planes, none coplanar with another. ASSUMED sizes, photo-scaled off R-wv2-b. */
export const WAVERLEY_PARAPET_FIELD = { frame: 0.1, base: 0.08, sill: 0.06, shadowTop: 0.11, shadowSide: 0.1 } as const;
type Frame = { length: number; at(s: number, t: number): Pt; width(s: number): number };
/** The outward elevation of one side's parapet and cornice, `count` bays of `step` m (moved here from waverley-frontage-bridges.ts). */
export function parapetSkin(b: Batch, f: Frame, deck: (p: Pt) => number, side: number, count: number, step: number): void {
  const S = WAVERLEY_PARAPET_SKIN, W = WAVERLEY_BRIDGE, F = WAVERLEY_PARAPET_FIELD, sign = side ? 1 : -1, lo = -WB_BAND_W39.skin, hi = W.parapet - W.coping;
  const m0 = f.at(f.length / 2, 0), m1 = f.at(f.length / 2, 1), out = unit(side ? [m1[0] - m0[0], 0, m1[1] - m0[1]] : [m0[0] - m1[0], 0, m0[1] - m1[1]]);
  const at = (s: number, o: number, y: number): V3 => { const [x, z] = f.at(s, side + sign * o / f.width(s)); return [x, deck([x, z]) + y, z]; };
  const face = (s0: number, s1: number, y0: number, y1: number, c: number, o: number) => {
    if (s1 - s0 > 1e-3 && y1 - y0 > 1e-4) b.poly([at(s0, o, y0), at(s1, o, y0), at(s1, o, y1), at(s0, o, y1)], undefined, { facing: out, color: rgb(c) });
  };
  // wave 13 pass 2: below `split` on the cornice's plane, above it stepped back under the coping
  const quad = (s0: number, s1: number, y0: number, y1: number, c: number) => { face(s0, s1, y0, Math.min(y1, S.split), c, S.out); face(s0, s1, Math.max(y0, S.split), y1, c, S.upper); };
  // north is s's low end; the end pier (WAVERLEY_BRIDGE_END) cases the first along
  const shades: [number, number, number, number][] = [], from = b.count, first = WAVERLEY_BRIDGE_END.along, half = S.pilaster / 2 + F.frame;
  for (let i = 0; i <= count; i++) { const s = i * step; quad(Math.max(first, s - half), Math.min(f.length, s + half), lo, hi, S.stone); }
  for (let i = 0; i < count; i++) {
    const a = Math.max(first, i * step + half), c = (i + 1) * step - half;
    if (c - a < 1) continue;
    const b0 = lo + S.base + F.base, f0 = b0 + F.sill, f1 = S.rail - F.shadowTop;
    quad(a, c, S.rail, hi, S.lit); quad(a, c, lo, b0, S.lit);// the frame's top rail and bottom band, lit
    quad(a, c, b0, f0, S.lit);// the field's sill, lit
    quad(a + F.shadowSide, c, f0, f1, S.panel);// the sunk field
    shades.push([a, c, f1, S.rail], [a, a + F.shadowSide, f0, f1]);// the frame's shadow along its top and north side
    // the step's ledge, so no gap shows from above
    { const y = S.split, p = [at(a - half, S.out, y), at(c + half, S.out, y), at(c + half, S.upper, y), at(a - half, S.upper, y)]; b.poly(p, undefined, { facing: [0, 1, 0], color: rgb(S.stone) }); }
  }
  leanOut(b, from, out, W.lean.stone);
  for (const [s0, s1, y0, y1] of shades) quad(s0, s1, y0, y1, S.shade);
}
