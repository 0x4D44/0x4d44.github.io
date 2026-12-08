// Wave 46, platform faces (S3; station baseline 39c3e14a s1: "the platform faces are smooth and dark, with no visible coursing").
// The coursing map (waverley-station-textures.ts `coursing`) keeps its courses, pipe and lip shadow, but the blocks read again at native
// size: each block its own tone over a wider spread, the courses a step paler, wider joints with a shadow under each course, and the
// soot, brake dust and lip shadow thinner, so the face sits at about R-wv1-b's shaded face rather than near black.
// Texture only: no triangles, no draws, no shader text.
import {WAVERLEY_W47_FACETEX} from './waverley-facetex-w47.ts';

/** MEASURED in memory, R-wv1-b's shaded left platform face (x 0-400 y 800-880): p50 28, p90 70, against the lit deck's 150-200: the face
 *  about 0.15-0.25 of the deck, the blocks distinct by tone and dark joints. MEASURED on BASE 39c3e14a: the faces p50 15-17 against the
 *  deck's 149-158 (wv-platform-11-east and wv-platform-signal x 1000-1200), 0.10 of it, the blocks lost under the soot and lip shadow.
 *  `block` [low, spread] sRGB red of a block (green and blue a shade lower, as wave 6's), `course` a whole course's tone step, `arris` the
 *  lit top edge's alpha, `under` the shadow line under each course (alpha, m), `perp` the vertical joint's width (m), `bed` each bed's
 *  half width (m); `soot` the foot's soot alphas (at the foot, mid), `veil` the brake dust's alpha, `lip` the coper shadow's alphas (solid,
 *  its end). ASSUMED, set from those numbers (wave 6 to 35's were block 100+26, perp 2 px, under .22 / 4 px, soot .78 / .32, veil .26,
 *  lip .95 / .82). */
export const WAVERLEY_W46_FACE={block:[112,46] as const,course:.06,arris:.16,under:[.38,.045] as const,perp:.05,bed:.022,soot:[.5,.2] as const,
 veil:.16,lip:[.9,.62] as const} as const;

/** Pass 2 (the w46-faces p1 score: "the faces are still warm buff-brown and fairly clean; wv1-b's is darker grey-brown with heavier soot
 *  towards the foot"): the lower courses sooted and cooler, `low` the darkening at the lowest course (times .5-1 by block), `cool` how much
 *  further green and blue fall behind red there less (a greyer brown). ASSUMED, read off R-wv1-b's near face. */
/* Pass 2b (own capture f2, MEASURED: low .15 and the pipe's .8 / .2 m shadow took wv-platform-11-east x 1000-1200 y 560-610 27 -> 23 and
 * wv-platform-signal 28 -> 17, under the lead's floor of 24): low .15 -> .08, the shadow .7 over .16 m. */
export const WAVERLEY_W46_SOOT={low:.08,cool:.05} as const;

/** A block's fill: tone `t` in 0..1, its course's step `c` in -1..1, the course's depth `low` (0 the top course, 1 the lowest) and the
 *  block's own soot `s` in 0..1. */
export function waverleyW46Block(t:number,c:number,low=0,s=0):string{
 const F=WAVERLEY_W46_FACE,S=WAVERLEY_W46_SOOT,G=WAVERLEY_W47_FACETEX,r=(F.block[0]+t*F.block[1])*(1+c*F.course)*(1-low*S.low*(.5+.5*s))*G.lift;// wave 47 pass 2: G.lift
 return `rgb(${Math.round(r)},${Math.round(r*(G.green+low*S.cool*.4))},${Math.round(r*(G.blue+low*S.cool))})`;// wave 47: green and blue were .94 and .86 (WAVERLEY_W47_FACETEX)
}

/** Pass 2 (the w46-faces p1 score: "a bright horizontal highlight streak along each face at mid-height reads as a rendered stripe; wv1-b
 *  shows only a pipe or cable run in shadow", wv-platform-11-east x 900-1280 y 570-620): the streak is wave 35's painted pipe
 *  (WAVERLEY_W35_FACE.pipe). Its tube darker (`tube` stops, top to underside, the highlight about 0.7 of wave 35's), a deeper shadow under
 *  it (`cast` alpha, m), and more rust and dirt along it (`dirt` patches, alpha `dirtAlpha` [min, spread]) so it breaks along its length.
 *  ASSUMED, read off R-wv1-b (a dull pipe darker than the coper, its shadow on the face below). */
export const WAVERLEY_W46_PIPE={tube:[[0,'#6c665b'],[.25,'#878072'],[.6,'#5c564c'],[1,'#2a2622']] as const,cast:[.7,.07] as const,dirt:34,
 dirtAlpha:[.03,.05] as const} as const;
/* Wave 53 (both b772c898 station baselines, S3: "long dark streaks still run along the face", wv-platform-11-east x 880-1280 y 480-660;
 * "the pipe and its straps from b do not show"): the streak was this pipe's shadow, a 0.16 m band at .7 under it reaching the next bed
 * (.655 -> .815 m), and its rust patches (brown smears 0.3-1.5 m long at .1-.32). The shadow cut to a crisp .045 m line at the same
 * depth (cast[1] .16 -> .045; its alpha, pinned >= .68 by waverley-faces-w46.test.ts, kept), the dirt to .03-.08 (still 34 patches a
 * tile, the draws kept), so the pipe reads as one dull run on its straps with its shadow under it, not a smeared band. Pass 2 (own f1 capture: the clean
 * pipe still read as a dark rod, its lower half near black): the tube's lower stops #544e45 -> #5c564c, #1e1b18 -> #2a2622 (the highlight,
 * pinned <= .75 of wave 35's, kept). ASSUMED, R-wv1-b (the pipe paler than the face it runs on). Pass 3 (own f2 capture: the face mean
 * +5.1 / +6.7 over BASE in wv-platform-5-west / wv-roof-underside by day, past the brief's +-5, most of it the band's light): cast[1]
 * .045 -> .07 m, still ending at .725 m, clear of the .82 m bed. MEASURED f2, ASSUMED value. */
