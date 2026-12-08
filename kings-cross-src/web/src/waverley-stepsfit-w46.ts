// Wave 46, the Waverley Steps fit-out 2 (F5, F6; frontage baselines 39c3e14a s1 and s2 and the w45 steps p1 scorer, view
// wv-waverley-steps against R-wv1-d2). Named gaps: the W45 bracing wire-thin and sparse (x 320-780 y 0-280); the orange shopfronts a
// strip (x 350-540 y 370-460); the right-hand doors blocky slabs (x 930-1280 y 80-800); the escalator side steel flat light grey; at
// night the navy head beam (x 320-780 y 55-90); the floor grout heavy and black (x 0-1280 y 520-800).

/** The roof's framing: the W45 diamonds' members `r` m in radius (was 0.045, wire-thin at native size; R-wv1-d2's branch framing is
 *  tubular, about a third of the tree arms' 0.36 m diameter, ASSUMED read off the photo), and in bays starting before `dense` m along
 *  the strip a second, crossing diamond under each plane (from the knot beam's middle to the plane's edges at the mid-bay tie and on to
 *  the next knot's middle), so the planes read densely triangulated (past `dense` a bay is a few pixels high in the head eye's frame). */
export const STEPS_FRAMING_W46 = { r: .07, dense: 28 } as const;

/** The lower walk's lit shop windows a full-height shop row: the sill `sill` m over the walk (was 1.0) and the head `head` m over it (was
 *  2.8), so each reads a shopfront, not a window, under the ashlar (R-wv1-d2's orange shop row; ASSUMED). The head stays `clear` m under
 *  the lining's top. */
export const GALLERY_W46 = { sill: .25, head: 3.0, clear: .45 } as const;

/** The mall entrance's door leaves (R-wv1-d2, R-wv2-b3: framed glazed leaves): the outer jambs slimmed to `jamb` m half-width (were
 *  0.06), each leaf framed by a top rail `rail` m half-height in the dark bronze over its kick plate, between the jambs and the mullion,
 *  `proud` m in front of the glass (pass 2: stiles beside the jamb and mullion read as a doubled seam, x 1006-1076; dropped), with a satin stainless pull handle `pull` (half-length, half-width, m) by the meeting stiles, its centre `pullAt` m up, over
 *  the push bar (p1: across it, near white, it read as a cross). ASSUMED sizes. */
export const DOOR_W46 = { jamb: .04, rail: .05, proud: .045, pull: [.3, .012] as const, pullAt: 1.55 } as const;
/** the pull handles' satin stainless, a mid grey (p1's 0xc3c7c9 rendered near white by day; ASSUMED) */
export const DOOR_PULL_W46 = 0x8d9295;

/** The escalator sides down the first flight (the only one the head eye reads): brushed stainless in three horizontal bands, each its
 *  own sheen, the top band brightest under the black rail (R-wv1-d2): band tops as shares of the panel's height and the two inner
 *  tones each band takes between ESC_SIDE_W45.low at the foot and ESC_SIDE_W45.high under the rail. Down later flights the panel stays
 *  one gradient. ASSUMED tones. */
export const ESC_BANDS_W46 = { at: [.42, .78] as const, tones: [0x9ca2a7, 0xa8aeb2, 0xb6bbbf, 0xc4c9cc] as const } as const;

/** The paving joints lighter and thinner: `half` m either side of the joint line (was 0.01; ASSUMED), in STEPS_COLOURS.pavingJoint. */
export const PAVING_JOINT_W46 = { half: .006 } as const;

/** Pass 2 (the w46 stepsfit p1 scorer, night x 325-775 y 57-118: the head tie one flat cream face, its foot merging with the purlin below
 *  into one band): the tie shaded down its depth at night, its foot and soffit `deeper` pool depth further than its top (the lamp's gain
 *  there about half, MEASURED off stepsPoolGain: 0.109 to 0.052), so a darker edge parts it from the purlin. Only the depth grades: p2
 *  also graded the tree fill, which is coded in the pool's along and banded the face when interpolated. ASSUMED. Night only (the pool). */
export const HEAD_TIE_NIGHT_W46 = { deeper: 4 } as const;
/** Pass 2 (the same scorer: the pull a plain bar pasted on the glass): two standoffs a pull, `from` m in from its ends, `half` m square.
 *  ASSUMED. */
export const DOOR_STANDOFF_W46 = { from: .06, half: .011 } as const;
/** Pass 2 (the same scorer: R-wv1-d2's glazing has dense pane mullions under it): in flat bays starting before `to` m along the strip, a
 *  bar down the middle of every strip as well (wave 6 had them; wave 13 thinned them everywhere), where a 6 cm bar still spans 3 px or
 *  more from the head eye (ASSUMED). */
export const PANE_BARS_W46 = { to: 20 } as const;
