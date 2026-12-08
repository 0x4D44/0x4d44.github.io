// Wave 45, station at night (S5, S3; station baselines 6e336ca8 s1 and s2). Shader only: no triangles, no draws; night programs only
// (the day programs' text unchanged).
//  1. S5, s2: "night: the windows are black voids" (wv-booking-hall night x 190-1090 y 680-762). MEASURED on BASE: the panes 11,6,3
//     (luma ~7) and their bars ~0, so the twenty-over-twenty grid is lost and each window reads as a hole; the wall panels beside them
//     164,101,50. The panes' night light was wave 39's `nightWindow` times their own dark amber paint (linear ~0.04), about 0.004.
//     `hallWindows`: after dark the panes (not their bars: by the glass's paint, panes linear luma ~0.036-0.045, bars ~0.009) show a dim
//     blue-black night sky, with a faint warm reflection of the hall's globes, stronger at the windows nearest a pendant. Still under the
//     0.06 that waverley-s5-wave3.test.ts pins for "the hall windows are dark" (about 0.056 with its pale test paint).
//  2. S3, both: "a dark band runs down the platform decks at night, made more prominent by the lamp-lit guidance strip"
//     (wv-platform-5-west night x 660-790 y 470-800; wv-roof-underside night x 380-760 y 560-800). MEASURED on BASE (5-px means, the
//     strip against the paving 25 px either side): wv-platform-5-west y 680 36 vs 39-40, y 740 29 vs 31-34, y 790 27 vs 28-31;
//     wv-roof-underside y 680 24 vs 28-30 and 23 vs 27-30: 0.83-0.92 in sRGB, 0.66-0.83 linear. Pass 1 `stripGain` (withdrawn in pass 3, WAVERLEY_W45_STRIP): after dark the strip's own
//     light (wave 29's block, before wave 44's pool term, so the strip under a column's pool, already about level, moves least) raised
//     so it sits a shade under the paving, about 0.95-1.0 of it: plain slabs under the lamps.

const f=(x:number)=>x.toFixed(4),v3=(a:readonly number[])=>`vec3(${a.map(f).join(', ')})`;

/** Item 1 (ASSUMED, set from the measurements above; linear emission). `sky` the panes' night (sRGB about 18,23,33), times the pane's
 *  own paint against `paneRef` (wave 36's per-pane tones) clamped to `vary`, so the panes are not stamped alike; `warm` the hall's
 *  reflection at its strongest, in soft diagonal sheens (`sheen`: m^-1 along the wall and up it, as a lit room reflects in dark glass),
 *  `far` of it at the windows away from a pendant, fading from `reach[0]` to `reach[1]` m from the nearest; `pane` the glass paint's
 *  linear luma over which a texel is a pane (bars ~0.009, panes ~0.036-0.045).
 *  Pass 3 (the w45-stationnight p1 score: "no warm reflection: the panes a flat 19,18,26, each window stamped alike"): the sheen and the
 *  per-pane tone; `warm` .008,.0045,.0018 -> .011,.006,.001 (amber), `sky` a shade lower to keep the 0.06 pin (worst case ~0.058). */
export const WAVERLEY_W45_HALL_WINDOWS={sky:[.005,.0072,.0145] as const,warm:[.011,.006,.001] as const,far:.3,reach:[1.5,5] as const,
 pane:[.013,.024] as const,paneRef:.04,vary:[.75,1.25] as const,sheen:[2.0,1.5] as const} as const;

/** Item 2, pass 3 (the w45-stationnight p1 score: the fixed x1.25 gain overshot into pale stripes, wv-roof-underside night x 364-400
 *  y 730-800 105-113 against the deck's 85-100, and wv-platform-signal night x 440-560 y 700 32-35 against 27-31): a gain cannot meet
 *  the deck's light, which the strip's program does not see (the paving's own lamp-pool and fill terms). After dark the strip's band is
 *  not drawn, so the paving it lies on shows through: zero contrast by construction, as R-wv1-b and b2 show the decks under the lamps.
 *  By day it is drawn as before. `level`: the night level over which the band is dropped. */
export const WAVERLEY_W45_STRIP={level:.5} as const;

/** Item 1: GLSL after the hall glass's night block (bookingHallGlassNight, lit program; `hallWin`, `hallLay` its own). */
export function waverleyW45HallWindowsGlsl():string{
 const H=WAVERLEY_W45_HALL_WINDOWS;
 return `
// waverley-w45-hall-windows-begin (WAVERLEY_W45_HALL_WINDOWS)
{
 float w45Lum = dot(diffuseColor.rgb, vec3(0.2126, 0.7152, 0.0722));
 float w45Pane = smoothstep(${f(H.pane[0])}, ${f(H.pane[1])}, w45Lum);
 float w45Var = clamp(w45Lum / ${f(H.paneRef)}, ${f(H.vary[0])}, ${f(H.vary[1])});
 float w45Near = mix(${f(H.far)}, 1.0, 1.0 - smoothstep(${f(H.reach[0])}, ${f(H.reach[1])}, hallLay));
 float w45Along = dot(vStationLampWorld.xz, vec2(-vStationLampNormal.z, vStationLampNormal.x));
 float w45Sh = 0.5 + 0.5 * sin(w45Along * ${f(H.sheen[0])} + vStationLampWorld.y * ${f(H.sheen[1])});
 totalEmissiveRadiance += uStationLampLevel * hallWin * w45Pane * (${v3(H.sky)} * w45Var + ${v3(H.warm)} * w45Near * w45Sh * w45Sh);
}
// waverley-w45-hall-windows-end`;
}

/** Item 2: GLSL inside wave 29's strip night block (the strip's band), after wave 44's hue balance: the band dropped after dark. */
export function waverleyW45StripGlsl():string{
 return `// waverley-w45-strip-begin (WAVERLEY_W45_STRIP)
 if (uStationLampLevel > ${f(WAVERLEY_W45_STRIP.level)}) discard;
 // waverley-w45-strip-end`;
}
