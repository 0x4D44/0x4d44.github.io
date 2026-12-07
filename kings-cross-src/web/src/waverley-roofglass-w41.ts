// Wave 41, station roof glass seen from above (S1; both 9aad319c station baselines, gaps 1-3). Two shader blocks, no geometry:
//  - w41GlassChunk: by day, on the mapped roofs' displayed colour after the scene's haze, the glass darker with a sky sheen set by the
//    mirrored view ray (each slope's facing to the eye), and the white near bars held to the photo's ratio.
//  - w41NightPaneChunk: at night, inside wave 38's night glass block (the night program only), the glow graded across each pane,
//    looking west over the roof only.
import {WAVERLEY_ROOF_PROFILE,WAVERLEY_W22_CASSETTE,WAVERLEY_W26_GLASS_BARS,WAVERLEY_W39_GLASS} from './waverley-roof.ts';
import {WAVERLEY_W40_GLASS} from './waverley-roof-w40.ts';

const f=(v:number)=>v.toFixed(4);

/** Wave 41, S1 day (both 9aad319c baselines: "the near slopes still pale, matte grey-white with even bright bars, x 560-1250 y 450-620;
 *  wv1-a shows darker, reflective glass"; "beyond the plant deck the far field still compressed and low in contrast, x 450-1250 y 395-440").
 *  MEASURED, luma, R-wv1-a (in memory, not saved): the glazed slopes' p25/p50 75-96/96-134 (x 300-1100 y 650-1100) under a sky p50 200
 *  (x 0-1600 y 0-300), so the panes' p25 runs ~.4-.48 of the sky and their median ~.5-.67. BASE 9aad319c (MEASURED, its capture,
 *  wv-roof-from-north-bridge): sky 172 (x 0-1280 y 0-200); the near rows x 580-850 y 490-540 p25/p50 87/108 and x 650-850 y 550-585
 *  101/126, so p25 ~.5-.59 and the median ~.63-.73 of the sky: the glass too pale by ~.8. The far rows x 600-1000 y 395-440 swing only
 *  ~100-150 row to row, the haze carrying most of the colour there (wave 40's ramp sat under it).
 *  So, after the haze, where the eye looks west over the roof (wave 40's gates `WAVERLEY_W40_GLASS.west`/`.above`; the east views,
 *  wv-north-bridge-side under the roof's height and wv-overview past `.farEnd` keep BASE), by day (WAVERLEY_SHEEN_DAY):
 *  - `pane`: the glass x `pane[0]` where the view ray mirrored in the slope climbs to the zenith (world y over `ry[1]`) to `pane[1]`
 *    where it runs low toward the bright horizon sky (y under `ry[0]`; glass reflects more at a glance, Fresnel): a sky sheen that
 *    varies with each slope's facing and the eye's angle to it, so the slopes are darker, reflective and uneven;
 *  - the near bars (luma over WAVERLEY_W40_GLASS.bar, where the panes are resolved) take only `barShare` of it, so the ruling reads
 *    heavier against the darker glass without any bar being lifted; pass 3 (own rg2 capture: the panes x 700-760 y 560-575 ~55, ~.32 of
 *    the sky, under R-wv1-a's p25 ~.4): `pane` eased from .6-.86; pass 2 (own rg1 capture: the bars x 650-850 y 550-585 p75/p90
 *    161/184, ~.95-1.07 of the sky, where R-wv1-a's run p75/p90 116-160/139-185 under a sky of 200, ~.6-.9): the bars held under
 *    `barCap` (displayed, ~143 luma, ~.83 of the sky), still ~1.7 x the panes' median as R-wv1-a's p90 to p25, so not "even bright";
 *  - (pass 3: a far ramp after the haze, past WAVERLEY_W40_GLASS.far, was withdrawn: own rg1/rg2 captures, the far rows x 450-1250
 *    y 395-440 did not move (126 -> 126 mean), so this program does not draw them there);
 *  - highlights over WAVERLEY_W40_GLASS.glare keep BASE's level (the sun's glare), and nothing over BASE's highlight is lifted.
 *  ASSUMED factors, set against those MEASURED ratios. */
export const WAVERLEY_W41_GLASS={pane:[.68,.92] as const,ry:[.72,.95] as const,barShare:.4,barCap:.56} as const;
export function w41GlassChunk():string{
 const G=WAVERLEY_W41_GLASS,F=WAVERLEY_W40_GLASS,C=WAVERLEY_W22_CASSETTE,W=WAVERLEY_W39_GLASS.west;
 return `// waverley-roofglass-w41-day-begin
#ifdef USE_MAP
{
  vec3 w41Dir = normalize((vec4(-vViewPosition,0.0)*viewMatrix).xyz);
  float w41Above = smoothstep(${f(F.above[0])},${f(F.above[1])},(vec4(vViewPosition,0.0)*viewMatrix).y);
  float w41Dist = length(vViewPosition);
  float w41Gate = smoothstep(${f(W[0])},${f(W[1])},-w41Dir.x)*w41Above*(1.0-smoothstep(${f(F.farEnd[0])},${f(F.farEnd[1])},w41Dist))*WAVERLEY_SHEEN_DAY;
  vec3 w41R = reflect(-normalize(vViewPosition),normalize(normal));
  float w41Ry = (vec4(w41R,0.0)*viewMatrix).y;
  float w41Pane = mix(${f(G.pane[1])},${f(G.pane[0])},smoothstep(${f(G.ry[0])},${f(G.ry[1])},w41Ry));
  vec3 w41Zv = normalize((viewMatrix*vec4(0.0,0.0,1.0,0.0)).xyz);
  float w41Fw = max(fwidth(dot(vViewPosition,w41Zv)),1e-5)/${f(C.mullion)}; // as wave 40: a 0.3 m pane column over 1/w41Fw px
  float w41Near = 1.0-smoothstep(${f(1/F.px[1])},${f(1/F.px[0])},w41Fw);
  float w41L = dot(gl_FragColor.rgb,vec3(0.2126,0.7152,0.0722));
  float w41K = mix(w41Pane,min(mix(1.0,w41Pane,${f(G.barShare)}),${f(G.barCap)}/max(w41L,1e-3)),smoothstep(${f(F.bar[0])},${f(F.bar[1])},w41L)*w41Near);
  w41K = mix(w41K,1.0,smoothstep(${f(F.glare[0])},${f(F.glare[1])},w41L)); // the sun's glare
  gl_FragColor.rgb = min(gl_FragColor.rgb*mix(1.0,w41K,w41Gate),max(gl_FragColor.rgb,vec3(${f(F.glare[0])})));
}
#endif
// waverley-roofglass-w41-day-end`;
}

/** Wave 41, S1 night (both 9aad319c baselines: "at night the near slopes an even tan wash; they read as boards rather than lit glass",
 *  night x 570-1250 y 480-620). MEASURED on BASE 9aad319c's night capture: x 570-1250 y 480-620 p10/p50/p90 11/50/88, mean 49; the view's
 *  mean 27.3. Inside wave 38's night block, after wave 40's ridge grade: each pane (a 0.9 m column by a 3.6 m lap, WAVERLEY_W26_GLASS_BARS
 *  .transom laps; pass 2: unstaggered, the staggered 0.9 m columns read as a checker) x `grade[0]` at its low edge, where the lamps below light it most, falling evenly to `grade[1]`
 *  at its upper edge (mean 1, so the slope's mean holds), so each sheet reads as glass lit from below, the dark bars (wave 39) crisp
 *  between and wave 38's sky reflection kept. Pass 3 (own rg2 capture: the cool sky term added ~+6 luma over the whole near slope and
 *  the grade showed only as a lift, x 600-1000 y 490-590; the city views that see the roof, night wv-calton-hill-d2,
 *  wv-north-bridge-west and wv-waverley-bridge-east, changed 14-23% of their pixels): the sky term dropped, the grade firmer, and only
 *  where the eye looks west over the roof (WAVERLEY_W39_GLASS.west, WAVERLEY_W40_GLASS.above, as by day) within `dist` m. Night program only
 *  (x uStationLampLevel).
 *  Pass 4 (w41 roofglass p1 score, HOLD: night x 700-880 y 555-590 p50 93 against noon's 95 (BASE night 82); the slopes graded less
 *  edge to edge than BASE (x 760-840 BASE 86->65, HEAD 88->78), no per-pane falloff seen, a flat tan sheet; lead: that box at most ~.7
 *  of the new noon, p50 ~60-66, the view's mean within 1 luma of BASE's 27.3, lift far rows or frames, never the near panes): where the
 *  panes are resolved, the glass x `dark` (~.45 linear ~ .7 displayed), each slope split into `panes` sheets aligned to its gutter and
 *  ridge (so wave 40's gutter-to-ridge grade is kept, not cut across), each sheet `grade[0]` at its low edge to `grade[1]` at its upper
 *  edge (~2:1 displayed), each sheet (by a WAVERLEY_W26_GLASS_BARS.transom.column column) its own `vary[0]`-1 so some panes are darker,
 *  and the dim upper part of each sheet tinted toward `cool` (luma-preserving, `tint` of the way at its top), a glassier transmission;
 *  where the panes are not resolved (the far rows), x `far` instead, to hold the view's mean. Both only looking west over the roof
 *  within `dist` m. Pass 4b (own rg4 capture: `dark` .55 took the box to p50 40, not ~63, the tone curve's toe; the sheets lit at their low
 *  edge ran the slope's grade backwards against BASE (x 760-840 BASE 99->73 ridge to gutter, rg4 27->50); the far rows fell 30.4 ->
 *  27.2, their 3 m sheets resolved; the view's mean 27.5 -> 25.9): `dark` 1.2, each sheet brightest at its ridge-side edge, under
 *  the pendant rows (so the slope's grade is BASE's, firmer), the cool tint on its dim lower part, `vary` .72-1, `px` 10-24.
 *  Pass 4c (own rg5 capture: the box p50 71 against noon 94, and the night ridge rows x 760-840 y 552 / x 600-700 y 492 116/119
 *  against noon's 112/110, brighter than noon): `dark` .9 (ridge ~100, box p50 ~62), `far` 1.5 to hold the view's mean (rg5 27.5).
 *  Pass 5 (w41 roofglass p2 score, LAND with one artefact: on the upper near slope, x 575-860 y 512-524, each of the two sheets
 *  brightest at its own top, so the upper one fell nearly to black (x 620: 110,76,37,21,12) and the lower restarted bright (62), its
 *  edge ragged column by column): `panes` 1, the whole slope one ramp from the ridge to the gutter, each column's tone per slope;
 *  pass 5b (own rg7 capture: one ramp lifted the box x 700-880 y 555-590 to p50 79, .84 of noon's 94, over the lead's .7): `dark` .62.
 *  ASSUMED, set against those MEASURED numbers. */
export const WAVERLEY_W41_NIGHT={dark:.62,panes:1,grade:[.25,1.75] as const,vary:[.72,1] as const,cool:[.86,1,1.2] as const,tint:.7,far:1.5,
 px:[10,24] as const,dist:[180,260] as const} as const;
export function w41NightPaneChunk():string{
 const N=WAVERLEY_W41_NIGHT,P=WAVERLEY_ROOF_PROFILE,T=WAVERLEY_W26_GLASS_BARS.transom,W=WAVERLEY_W39_GLASS.west,A=WAVERLEY_W40_GLASS.above;
 const cl=.2126*N.cool[0]+.7152*N.cool[1]+.0722*N.cool[2],pane=P.pitch/2/N.panes;
 return `// waverley-roofglass-w41-night-begin (wave 41, WAVERLEY_W41_NIGHT)
if (abs(vStationLampNormal.x) > 0.10 && uStationLampSnow < 1.0) {
  float w41S = (vStationLampWorld.x-${f(P.phase)})/${f(P.pitch/2)};
  float w41Slope = floor(w41S);
  float w41Up = fract(w41S);
  w41Up = mix(w41Up,1.0-w41Up,w41Slope-2.0*floor(0.5*w41Slope)); // 0 at the gutter, 1 at the ridge, on either slope
  float w41U = w41Up*${f(N.panes)};
  float w41T = fract(w41U); // 0 at the sheet's low edge, 1 at its upper (ridge-side) edge
  float w41Id = w41Slope*${f(N.panes)}+floor(w41U);
  float w41Col = floor(vStationLampWorld.z/${f(T.column)});
  float w41H = fract(sin(dot(vec2(w41Id,w41Col),vec2(12.9898,78.233)))*43758.5453);
  // pass 2 (own rg1 capture, night wv-calton-hill-d2: the grade on far sheets a few px tall read as blotches): only where a sheet spans
  // WAVERLEY_W41_NIGHT.px[1] px or more (none by .px[0]); the unresolved far rows take .far instead
  float w41Res = 1.0-smoothstep(${f(1/N.px[1])},${f(1/N.px[0])},max(fwidth(vStationLampWorld.x/${f(pane)}),1e-5));
  vec3 w41Eye = cameraPosition-vStationLampWorld;
  float w41Gate = uStationLampLevel*smoothstep(${f(W[0])},${f(W[1])},normalize(w41Eye).x)*smoothstep(${f(A[0])},${f(A[1])},w41Eye.y)*(1.0-smoothstep(${f(N.dist[0])},${f(N.dist[1])},length(w41Eye)));
  vec3 w41Near = ${f(N.dark)}*mix(${f(N.grade[0])},${f(N.grade[1])},w41T)*mix(${f(N.vary[0])},${f(N.vary[1])},w41H)
    *mix(vec3(1.0),vec3(${N.cool.map(v=>f(v/cl)).join(',')}),${f(N.tint)}*(1.0-w41T));
  vec3 w41K = mix(vec3(1.0),mix(vec3(${f(N.far)}),w41Near,w41Res),w41Gate);
  totalEmissiveRadiance *= w41K;
  diffuseColor.rgb *= w41K; // the lights are summed after this block
}
// waverley-roofglass-w41-night-end`;
}
