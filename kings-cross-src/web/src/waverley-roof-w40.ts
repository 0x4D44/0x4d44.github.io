// Wave 40, station roof seen from above (S1; both b3b73706 station baselines). Two shader blocks, no geometry:
//  - w40GlassChunk: by day, on the mapped roofs' displayed colour after wave 39's slope tones, the near glass takes pane-to-pane and
//    slope-to-slope tone spread and a sky reflection graded up each slope; the far rows split by a dark-gutter-to-lit-ridge ramp.
//  - w40NightGlowChunk: at night, inside wave 38's night glass block (the night program only), the glow through the glass graded
//    under each ridge, warmer there, mean-preserving down the slope.
import {WAVERLEY_ROOF_PROFILE,WAVERLEY_W22_CASSETTE,WAVERLEY_W26_GLASS_BARS,WAVERLEY_W39_GLASS} from './waverley-roof.ts';
import {WAVERLEY_STATION_TEXTURES} from './waverley-station-textures.ts';

const f=(v:number)=>v.toFixed(4);

/** Wave 40, S1 day (both b3b73706 baselines, gaps 1-2: "the near slopes, wv-roof-from-north-bridge x 560-1280 y 440-620, one even matte
 *  grey with evenly spaced bright bars"; "the far field beyond the gables, x 450-1250 y 395-440, a flat band").
 *  MEASURED, luma, R-wv1-a (in memory, not saved): the glazed slopes p10/p25/p50/p75/p90 64/96/134/161/185 (x 700-1100 y 650-800),
 *  51/75/96/117/151 (x 300-700 y 700-780) and 51/78/103/120/140 (x 600-800 y 900-1100), against the sheeted slope 87/100/105/110/115
 *  (x 100-450 y 800-1050): the panes (p10-p25) run ~0.5-0.9 of the sheet and the bars (p90) ~1.35-1.75 of it, p25/p75 ~0.6.
 *  BASE b3b73706 (MEASURED, its capture): the second near row x 600-840 y 495-545 84/93/106/123/149, p25/p75 0.76, the panes even.
 *  So on the panes (the bars, luma over `bar`, kept) where a 0.3 m pane column spans `px[1]` px or more (in from `px[0]`):
 *  - `pane`: each glass sheet (a 0.3 m mullion column by a 3.6 m lap, wave 26's staggered laps) its own tone in `pane[0]`-`pane[1]`;
 *  - `sky`: a reflection of the sky drifting along each slope (two waves along the ridge, `wave` m, phase from the slope's index),
 *    +-`sky` about 1, so the glass reflects unevenly slope to slope;
 *  - `slope`: and each slope +-`slope` about that from a hash of its index (over wave 39's own slope tones);
 *  - `ramp`: up each slope, from `ramp[0]` at the gutter to `ramp[1]` at the ridge (the slope's facing turns the reflection toward the
 *    brighter sky near the ridge);
 *  and past `far[0]` m (full by `far[1]`), where no pane is resolved, the far ramp `farRamp` instead, so each far row reads as a lit
 *  ridge over a dark gutter and the rows part by value. Pass 3 (own debug render dbg2 of bad5a904: the far rows show only the top of
 *  each slope, its up-slope fraction p10-p90 .64-.88 at x 450-1250 y 386-415, and the scene's haze carries ~60% of the colour there, so
 *  .6-1.08 over the whole slope moved them ~1 luma): the far ramp over `farUp` of the slope, from `farRamp[0]` to `farRamp[1]`; pass 4c
 *  (w40 p1 score: wv-overview's west half, x 400-640 y 320-460, to stay near BASE; it fell 129 -> 122): faded out past `farEnd` m
 *  (S1's far rows end at ~180 m, wv-overview's roof is 500 m and more off); highlights over `glare[0]` keep BASE's level (the sun's glare).
 *  Only where the eye looks west along the roof (WAVERLEY_W39_GLASS.west, as wave 39: wv-roof-from-north-bridge; the views looking
 *  east keep BASE), faded with WAVERLEY_SHEEN_DAY. ASSUMED factors, set against those MEASURED ratios. */
export const WAVERLEY_W40_GLASS={pane:[.5,1.2] as const,px:[4,7] as const,bar:[.5,.66] as const,sky:.2,slope:.1,wave:[13,5.3] as const,
 ramp:[.82,1.12] as const,far:[55,85] as const,farEnd:[260,360] as const,farRamp:[.45,1.05] as const,farUp:[.55,.95] as const,face:[.15,.3] as const,above:[2.5,5.5] as const,glare:[.9,.97] as const} as const;
export function w40GlassChunk():string{
 const G=WAVERLEY_W40_GLASS,P=WAVERLEY_ROOF_PROFILE,C=WAVERLEY_W22_CASSETTE,T=WAVERLEY_W26_GLASS_BARS.transom,W=WAVERLEY_W39_GLASS.west;
 return `// waverley-roof-w40-glass-begin
#ifdef USE_MAP
{
  vec2 w40Plan = vMapUv*vec2(${WAVERLEY_STATION_TEXTURES.cassettes.tile.map(v=>v.toFixed(3)).join(',')});
  float w40S = (w40Plan.x-${f(P.phase)})/${f(P.pitch/2)};
  float w40Slope = floor(w40S);
  float w40Up = fract(w40S);
  w40Up = mix(w40Up,1.0-w40Up,w40Slope-2.0*floor(0.5*w40Slope)); // 0 at the gutter, 1 at the ridge, on either slope
  float w40H = fract(sin(w40Slope*7.31+1.7)*43758.5453);
  vec3 w40Zv = normalize((viewMatrix*vec4(0.0,0.0,1.0,0.0)).xyz);
  float w40Fw = max(fwidth(dot(vViewPosition,w40Zv)),1e-5)/${f(C.mullion)};
  float w40Near = 1.0-smoothstep(${f(1/G.px[1])},${f(1/G.px[0])},w40Fw);
  float w40Col = floor(w40Plan.y/${f(C.mullion)});
  float w40C = floor(w40Plan.y/${f(T.column)});
  float w40Lap = floor(w40Plan.x/${f(T.every)}+0.5*(w40C-2.0*floor(0.5*w40C)));
  float w40Ph = fract(sin(dot(vec2(w40Col,w40Lap),vec2(12.9898,78.233)))*43758.5453);
  // pass 4 (w40 roof p1 score, defect: wv-north-bridge-side x 850-1000 y 255-282, glass seen at a glance broke into dark pane steps): the
  // pane, drift and slope spread fade out as the glass turns edge-on to the eye (|N.V| under WAVERLEY_W40_GLASS.face), to the even sky reflection
  float w40Face = smoothstep(${f(G.face[0])},${f(G.face[1])},abs(dot(normalize(normal),normalize(vViewPosition))));
  float w40Pane = mix(1.0,mix(${f(G.pane[0])},${f(G.pane[1])},w40Ph),w40Near*w40Face);
  float w40Sky = 1.0+w40Face*${f(G.sky)}*(0.6*sin(6.2832*(w40Plan.y/${f(G.wave[0])}+w40H))+0.4*sin(6.2832*(w40Plan.y/${f(G.wave[1])}+2.0*w40H)));
  float w40K = w40Pane*w40Sky*mix(${f(G.ramp[0])},${f(G.ramp[1])},w40Up)*(1.0+w40Face*${f(G.slope)}*(2.0*w40H-1.0));
  w40K = mix(w40K,mix(${f(G.farRamp[0])},${f(G.farRamp[1])},smoothstep(${f(G.farUp[0])},${f(G.farUp[1])},w40Up)),smoothstep(${f(G.far[0])},${f(G.far[1])},length(vViewPosition))*(1.0-smoothstep(${f(G.farEnd[0])},${f(G.farEnd[1])},length(vViewPosition))));
  float w40L = dot(gl_FragColor.rgb,vec3(0.2126,0.7152,0.0722));
  w40K = mix(w40K,1.0,smoothstep(${f(G.bar[0])},${f(G.bar[1])},w40L)*w40Near); // the near bars keep their tone
  w40K = mix(w40K,1.0,smoothstep(${f(G.glare[0])},${f(G.glare[1])},w40L)); // and the sun's glare
  vec3 w40Dir = normalize((vec4(-vViewPosition,0.0)*viewMatrix).xyz);
  // pass 4b (own r4 capture: wv-north-bridge-side, its eye at 2.5 m under the roof, still drew the pane steps at |N.V| over .3): only
  // where the eye stands WAVERLEY_W40_GLASS.above m over the glass (wv-roof-from-north-bridge's 6 m and more, wv-overview's hundreds)
  float w40Above = smoothstep(${f(G.above[0])},${f(G.above[1])},(vec4(vViewPosition,0.0)*viewMatrix).y);
  w40K = mix(1.0,w40K,smoothstep(${f(W[0])},${f(W[1])},-w40Dir.x)*w40Above);
  gl_FragColor.rgb = min(gl_FragColor.rgb*mix(1.0,w40K,WAVERLEY_SHEEN_DAY),max(gl_FragColor.rgb,vec3(${f(G.glare[0])})));
}
#endif
// waverley-roof-w40-glass-end`;
}

/** Wave 40, S1 day, the far rows (gap 2): MEASURED on the r1 capture, the far field x 450-1250 y 395-440 is mostly the strips and rails
 *  (ridge caps, gutter walkways, the 1.1 m rails along every ridge and gutter) and the sheeted slopes, the glass a sliver between them seen
 *  at a glance, so the glass's ramp alone moved it ~1 luma. On the strips' and rails' albedo past WAVERLEY_W40_GLASS.far, the same ramp
 *  by world x (`farRamp`, dark at the gutter, light at the ridge), so each far row reads as a lit ridge over a dark gutter. Faces turned
 *  along z (the gable wall's coping rails and relief, |n.z| over .5) are left out, and so are the views looking east (the glass's west
 *  gate); by day only (WAVERLEY_W39_STRIP_DAY, which the strips' night program fades out). ASSUMED. */
export function w40StripChunk():string{
 const G=WAVERLEY_W40_GLASS,P=WAVERLEY_ROOF_PROFILE,W=WAVERLEY_W39_GLASS.west;
 return `// waverley-roof-w40-strips-begin
{
  vec3 w40N = (vec4(normalize(vNormal),0.0)*viewMatrix).xyz;
  float w40Up = 1.0-2.0*abs(fract((vRoofGrateX-${f(P.phase)})/${f(P.pitch)})-0.5);
  float w40F = smoothstep(${f(G.far[0])},${f(G.far[1])},length(vViewPosition))*(1.0-smoothstep(${f(G.farEnd[0])},${f(G.farEnd[1])},length(vViewPosition)))*(1.0-smoothstep(0.4,0.6,abs(w40N.z)));
  w40F *= smoothstep(${f(W[0])},${f(W[1])},-normalize((vec4(-vViewPosition,0.0)*viewMatrix).xyz).x)*smoothstep(${f(G.above[0])},${f(G.above[1])},(vec4(vViewPosition,0.0)*viewMatrix).y);
  diffuseColor.rgb *= mix(1.0,mix(${f(G.farRamp[0])},${f(G.farRamp[1])},smoothstep(${f(G.farUp[0])},${f(G.farUp[1])},w40Up)),w40F*( WAVERLEY_W39_STRIP_DAY ));
}
// waverley-roof-w40-strips-end`;
}

/** Wave 40, S1 night (both b3b73706 baselines, gap 3: "the roof an even blue-grey wash with no glow from inside through the glass",
 *  x 380-1280 y 385-620). MEASURED on BASE b3b73706's night capture: the near row at x 700-760 runs 78 luma under the ridge (y 557) to
 *  50 by the gutter (y 610), rgb even (neutral), the near slopes x 560-1250 y 470-610 p50 51 mean 48. After wave 39's ruling, inside
 *  wave 38's night block: the glow and the lit glass x `grade[0]` at the gutter to `grade[1]` under the ridge, along t^`power` (t up the
 *  slope), whose mean over the slope is 1 (so the view's mean holds), and tinted toward `warm` (luma-preserving) by `tint` of the way at
 *  the gutter to all of it under the ridge, so the lit concourse shows through the glass as a warm glow under each ridge; the bars
 *  (WAVERLEY_W39_NIGHT_BARS) stay dark against it. Under the ridge 78 x 1.22 ~ 95, under BASE's noon panes there (~95-106). Night program
 *  only (x uStationLampLevel). ASSUMED, set against those MEASURED numbers. */
export const WAVERLEY_W40_NIGHT={grade:[.833,1.2] as const,power:1.2,warm:[1.14,.98,.74] as const,tint:[.35,1] as const} as const;
export function w40NightGlowChunk():string{
 const N=WAVERLEY_W40_NIGHT,P=WAVERLEY_ROOF_PROFILE,wl=.2126*N.warm[0]+.7152*N.warm[1]+.0722*N.warm[2];
 return `// waverley-roof-w40-night-begin (wave 40, WAVERLEY_W40_NIGHT)
if (abs(vStationLampNormal.x) > 0.10 && uStationLampSnow < 1.0) {
  float w40T = 1.0-2.0*abs(fract((vStationLampWorld.x-${f(P.phase)})/${f(P.pitch)})-0.5);
  float w40G = ${f(N.grade[0])}+${f(N.grade[1]-N.grade[0])}*pow(w40T,${f(N.power)});
  vec3 w40Warm = mix(vec3(1.0),vec3(${N.warm.map(v=>f(v/wl)).join(',')}),mix(${f(N.tint[0])},${f(N.tint[1])},w40T));
  vec3 w40K = mix(vec3(1.0),w40G*w40Warm,uStationLampLevel);
  totalEmissiveRadiance *= w40K;
  diffuseColor.rgb *= w40K; // the lights are summed after this block
}
// waverley-roof-w40-night-end`;
}
