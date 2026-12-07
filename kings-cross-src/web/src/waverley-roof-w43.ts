// Wave 43, station roof seen from above (S1; both 38ed197f station baselines). Two day shader blocks, no geometry:
//  - w43GlassChunk: by day, on the mapped roofs' displayed colour after the haze (after waves 41-42), where the eye looks west over the
//    roof and the panes are resolved, the dark, blotchy panes drawn together to one even silver level graded gently up each slope, the
//    bright bars and the sun's glare kept, so the near glass reads as R-wv1-a's even silvery cassettes with crisp bars.
//  - w43GableChunk: by day, on every gable head's outward face (addGableFaces), seen from over the crests, a pale neutral silver-grey
//    ruled by close vertical slats (near heads; far heads the same silver, plain), as R-wv1-a's gable end and R-wv1-a3's pale heads.
import {WAVERLEY_ROOF_PROFILE,WAVERLEY_W22_CASSETTE,WAVERLEY_W39_GLASS} from './waverley-roof.ts';
import {WAVERLEY_GABLE_FACE} from './waverley-station-textures.ts';
import {WAVERLEY_W40_GLASS} from './waverley-roof-w40.ts';

const f=(v:number)=>v.toFixed(4);

/** Wave 43, S1 day (38ed197f station baseline s1: "the near glass is mid-to-dark grey with blotchy dark panes, x 590-860 y 480-600;
 *  wv1-a shows bright, even, silvery cassettes with crisp cross bars").
 *  MEASURED, luma, BASE 38ed197f wv-roof-from-north-bridge: sky p50 172 (x 0-1280 y 0-200); the lower near slope x 720-860 y 572-595
 *  panes p10/p25/p50 55/70/86 (bars and rails 139-228), the upper near slope x 710-835 y 503-533 p10/p25/p50/p75 72/81/98/116: the
 *  panes ~.32-.57 of the sky, wave 40's per-sheet spread (WAVERLEY_W40_GLASS.pane .5-1.2) showing as dark blotches.
 *  R-wv1-a (in memory, not saved): sky p50 205 (x 0-1600 y 0-200); the glazed slopes x 600-1000 y 650-900 p25/p50/p75 92/122/143 and
 *  rgb 117,120,121: the panes ~.55-.6 of the sky, evenly, a touch cool, the bars ~1.4 x them.
 *  So, after the haze, where the eye looks west over the roof (WAVERLEY_W39_GLASS.west, WAVERLEY_W40_GLASS.above, inside
 *  WAVERLEY_W40_GLASS.farEnd: wv-roof-from-north-bridge, wv-north-bridge-west; the east views keep BASE), by day (WAVERLEY_SHEEN_DAY),
 *  where a 0.3 m pane column spans `px[1]` px or more (in from `px[0]`): each pane pixel (displayed luma under `pane[0]`, none over
 *  `pane[1]`: the bars, capped at wave 41's .56, and the glare keep their level) drawn `even` of the way to `level` (displayed, ~.6 of
 *  the capture's sky), x `ramp[0]` at the gutter to `ramp[1]` at the ridge (the slope turning toward the brighter sky), in a neutral
 *  silver a touch cool (`tint`, luma 1). The bars stay over the panes (waverley-w26-roof.test.ts:67): ~.56 against ~.42.
 *  ASSUMED factors, set against those MEASURED ratios. */
export const WAVERLEY_W43_GLASS={level:.4,even:.75,pane:[.46,.54] as const,ramp:[.88,1.12] as const,tint:[.985,1,1.03] as const,
 px:[2.5,4.5] as const} as const;
// Pass 2 (own r1 capture: at px 4-7 the upper near slope, x 710-835 y 503-533, kept BASE's dark blotchy panes, p10/p50 72/98): in from
// 2.5 px to full by 4.5, so the second near row is evened too (a tone compression, no pattern, so nothing to alias).
// Pass 4 (w43 roof p1 score, optional: "a gentle brightness gradient along each near slope so the even glass does not go flat"):
// `ramp` .94-1.06 -> .88-1.12 gutter to ridge; the bars (~.56) stay over the brightest pane (~.45).
export function w43GlassChunk():string{
 const G=WAVERLEY_W43_GLASS,F=WAVERLEY_W40_GLASS,C=WAVERLEY_W22_CASSETTE,W=WAVERLEY_W39_GLASS.west,P=WAVERLEY_ROOF_PROFILE;
 const tl=.2126*G.tint[0]+.7152*G.tint[1]+.0722*G.tint[2];
 return `// waverley-roof-w43-glass-begin
#ifdef USE_MAP
{
  vec3 w43Dir = normalize((vec4(-vViewPosition,0.0)*viewMatrix).xyz);
  float w43Dist = length(vViewPosition);
  float w43Gate = smoothstep(${f(W[0])},${f(W[1])},-w43Dir.x)*smoothstep(${f(F.above[0])},${f(F.above[1])},(vec4(vViewPosition,0.0)*viewMatrix).y)
    *(1.0-smoothstep(${f(F.farEnd[0])},${f(F.farEnd[1])},w43Dist))*WAVERLEY_SHEEN_DAY;
  vec3 w43Zv = normalize((viewMatrix*vec4(0.0,0.0,1.0,0.0)).xyz);
  float w43Fw = max(fwidth(dot(vViewPosition,w43Zv)),1e-5)/${f(C.mullion)}; // a 0.3 m pane column over 1/w43Fw px
  float w43Near = 1.0-smoothstep(${f(1/G.px[1])},${f(1/G.px[0])},w43Fw);
  float w43X = (cameraPosition+(vec4(-vViewPosition,0.0)*viewMatrix).xyz).x;
  float w43Up = 1.0-abs(2.0*fract((w43X-${f(P.phase)})/${f(P.pitch)})-1.0); // 0 at the gutter, 1 at the ridge, on either slope
  float w43L = dot(gl_FragColor.rgb,vec3(0.2126,0.7152,0.0722));
  float w43Pane = 1.0-smoothstep(${f(G.pane[0])},${f(G.pane[1])},w43L);
  float w43T = ${f(G.level)}*mix(${f(G.ramp[0])},${f(G.ramp[1])},w43Up);
  float w43New = mix(w43L,w43T,${f(G.even)}*w43Pane);
  vec3 w43C = vec3(w43New)*vec3(${G.tint.map(v=>f(v/tl)).join(',')});
  gl_FragColor.rgb = mix(gl_FragColor.rgb,w43C,w43Gate*w43Near*w43Pane);
}
#endif
// waverley-roof-w43-glass-end`;
}

/** Wave 43, S1 day (both 38ed197f station baselines: "the gable faces are still blank, x 540-710 y 480-610"; "the gable triangles at the
 *  North Bridge edge are blank, vertically striped faces, x 540-710 y 470-610").
 *  Pass 4 (w43 roof p1 score, HOLD: passes 1-3 glazed only the two nearest heads in a cool blue behind a dark frame, so the sawtooth edge
 *  changed material halfway, x 420-530 y 395-490 still buff; R-wv1-a's gable end, x 250-600 y 820-1150, is a silver-grey face of close
 *  vertical slats, rgb ~97,97,98, each slat a lit edge beside a shaded gap; R-wv1-a3's heads read pale and light): the frame, transom
 *  and blue glass withdrawn. Every head on the edge, near or far, takes one treatment: on the outward face's displayed colour (after
 *  waves 38-39), by day (WAVERLEY_GABLE_SKY_DAY), from an eye over the crests (`eye` m over the gutter: the platform views keep theirs),
 *  the buff greyed to a neutral silver (`grey` of the way to its own luma, `tint` luma 1) at `tone` of its luma (pale; under `cap`),
 *  ruled by vertical slats every `slat.period` m along the gable: a shaded gap `slat.shade` m wide at `slat.shadeTone` and a lit edge
 *  `slat.lit` m wide at `slat.litTone` beside it, box-filtered and faded to their mean where a period spans under `slat.px[1]` px
 *  (none by `slat.px[0]`), so far heads read as the same plain pale silver, never a speckle. ASSUMED tones, read off R-wv1-a and a3. */
export const WAVERLEY_W43_GABLE={grey:.9,tint:[.99,1,1.02] as const,tone:1.04,cap:.86,
 slat:{period:.35,shade:.14,shadeTone:.6,lit:.06,litTone:1.12,px:[3,6] as const},far:.92,eye:[3.5,5.5] as const} as const;
// Pass 5 (w43 roof p2 score, LAND by a small margin, then: "the near heads, ~548,505 and ~640,560, read as a flat bright 168 face:
// grooves ~.6 of the face and a darker shaded return, ~100-110 luma, as R-wv1-a"; "the far heads along the top row, x 600-960
// y 392-404, sparkle as small white triangles: dim them ~10-15% to an even pale serrated band, as R-wv1-a2"): each slat's shaded
// side .1 -> .14 m wide at .8 -> .6 of the face (~110 of a ~185 face), and the slats no longer normalised to their mean: near, the
// face averages ~.86 of its pass-4 level with the grooves dark; far, where the slats are unresolved, the face takes that same mean,
// so the far heads dim ~14% and match the near ones' average.
// Pass 5b (own r5 capture: the far top row's white triangles, x 600-960 y 390-406 luma over 170, only 193 -> 177, ~8%, the haze and
// the w39 cap taking part of it): the unresolved far faces x `far` more (~15% under pass 4).
// (pass 3, kept: from under the roof, wv-roof-underside x 0-370 y 330-460, an inner gable's outward face changed too, hence `eye`)
export function w43GableChunk():string{
 const G=WAVERLEY_W43_GABLE,S=G.slat,F=WAVERLEY_GABLE_FACE,P=WAVERLEY_ROOF_PROFILE;
 const tl=.2126*G.tint[0]+.7152*G.tint[1]+.0722*G.tint[2];
 const mean=1+(S.shadeTone-1)*S.shade/S.period+(S.litTone-1)*S.lit/S.period;
 return `// waverley-gable-w43-begin
{
  float w43In = gableOut*( WAVERLEY_GABLE_SKY_DAY )*smoothstep(${f(P.gutter+G.eye[0])},${f(P.gutter+G.eye[1])},cameraPosition.y);
  float w43U = dot( vGableWorld.xz, vec2( ${f(F.out[1])}, ${f(-F.out[0])} ) )/${f(S.period)};
  float w43Fw = max(fwidth(w43U),1e-4);
  float w43Res = 1.0-smoothstep(${f(1/S.px[1])},${f(1/S.px[0])},w43Fw);
  float w43Sh = waverleyGablePulse( w43U, ${f(S.shade/S.period)} );
  float w43Li = waverleyGablePulse( w43U-${f(S.shade/S.period)}, ${f(S.lit/S.period)} );
  float w43K = mix(${f(mean*G.far)},1.0+${f(S.shadeTone-1)}*w43Sh+${f(S.litTone-1)}*w43Li,w43Res);
  float w43L = dot(gl_FragColor.rgb,vec3(0.2126,0.7152,0.0722));
  vec3 w43C = mix(gl_FragColor.rgb,vec3(w43L)*vec3(${G.tint.map(v=>f(v/tl)).join(',')}),${f(G.grey)});
  w43C = min(w43C*${f(G.tone)},max(w43C,vec3(${f(G.cap)})))*w43K;
  gl_FragColor.rgb = mix(gl_FragColor.rgb,w43C,w43In);
}
// waverley-gable-w43-end`;
}
