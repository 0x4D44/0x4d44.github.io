// Wave 49, station roof from above at night (S1; both d5a4b8d6 station baselines: "at night the near slopes read as warm amber-brown
// planking / boards", wv-roof-from-north-bridge x 570-1200 y 470-600). Two night shader blocks, no geometry, no draw:
//  - w49RoofGlassChunk: on the mapped roofs' night program, after the roof fog (the displayed colour), where the eye looks west over
//    the roof (wave 48's gate): the glass between the bars takes a dark cool blue-grey (a faint sky reflection), its luma held x `pane`,
//    and wave 38's .3 m glazing bars (the ruling every later wave keeps) are drawn as thin warm lines lit from the hall, `bar` x the pane,
//    faded out where their pitch on screen falls under `px` px (fine patterns alias);
//  - w49SheetChunk: on the strips' night program, the sheeted slopes and walkway decks (wave 48's own selection) take a neutral grey hue,
//    luma held, so they lie dark and neutral beside the glass, not tan.
// Night programs only (x the lamp level); the day programs' text is untouched.
import {WAVERLEY_ROOF_PROFILE,WAVERLEY_W39_GLASS,WAVERLEY_W39_NIGHT_BARS} from './waverley-roof.ts';
import {WAVERLEY_W40_GLASS} from './waverley-roof-w40.ts';
import {WAVERLEY_W41_NIGHT} from './waverley-roofglass-w41.ts';
import {WAVERLEY_W42_WALKWAY} from './waverley-roof-w42.ts';

const f=(v:number)=>v.toFixed(4);
const luma=(c:readonly number[])=>.2126*c[0]!+.7152*c[1]!+.0722*c[2]!;
/** a hue as a vec3 of luma 1 */
const hue=(c:readonly number[])=>`vec3(${c.map(v=>f(v/luma(c))).join(',')})`;

/** MEASURED on BASE d5a4b8d6's night capture, wv-roof-from-north-bridge x 620-840 y 490-560: mean RGB 21.3/19.0/20.0 (warm), the near
 *  panes 13-38 luma down each row; on the nearest row (y 585) the .3 m bars every 9 px at ~.5 of the pane (`dark[0]`, wave 38's) and every
 *  second one, on wave 39's .6 m ruling, at ~.5 of that again (`dark[1]`, waves 39/45). ASSUMED: `cool` a faint blue-grey sky on glass,
 *  `warm` the hall's light through the bar edges, `bar` the lit bar against its pane (brief: 1.5-2x), `pane` the pane's luma against
 *  BASE's (box median <= 30), `px` the bar pitch on screen over which the lit bars fade in. */
// Own r1 (MEASURED, a one-view night capture): cool .84/1/1.24 read too blue (x 1000-1230 y 470-520 26/32/47), the bars 1.3-1.5x the
// pane up the rows: cool -> .9/1/1.12, bar 1.8 -> 2.3. Own r2: the nearest row's .3 m bars 2.6-2.9x the pane (81 vs 30, a zebra) and the
// .6 m bars, darkened again by wave 39, left at 1.3x three px wide: wave 39's ruling divided out too (`dark[1]`), bar 2.3 -> 2.
export const WAVERLEY_W49_ROOFGLASS={cool:[.9,1,1.12] as const,warm:[1.22,1,.7] as const,dark:[.5,.5] as const,bar:2,pane:.9,px:[3,6] as const} as const;
/** Pass 2 (w49 roofglass p1 score, LAND; two night gaps left): (1) "the bars run down the slope only; wv1-a shows a grid": the cassette
 *  cross-joints, `joints` per slope (WAVERLEY_ROOF_PROFILE: 6 m of plan, 6.46 m of slope, so ~1.3 m apart), each `width` m of plan, lit
 *  `lift` x the pane (a little under the bars' `bar`), faded in over `px` px of their own pitch on screen (the rows are foreshortened from
 *  the bridge, so they fade sooner than the bars); the bars drawn over them where they cross; (2) "the mid-distance slopes, y 470-520, are
 *  flat featureless dark grey where the bars have faded": where the bars' fade is out, each slope graded from 1-`grade` at the gutter to
 *  1+`grade` at the ridge (mean 1 over the slope, so the box median holds) and toward `sky` (a cooler sky sheen) by `skyMix` at the ridge.
 *  Nearer than `far` m only. ASSUMED. */
export const WAVERLEY_W49_JOINTS={joints:5,width:.04,lift:1.6,px:[4,8] as const,grade:.4,sky:[.84,1,1.3] as const,skyMix:.6,far:[60,100] as const} as const;
// Own r1 (one-view capture): the far rows y 385-470 lifted (median 18.9 -> 19.2, p90 46.3 -> 48.1; the furrows hidden there, so the
// ridge half dominates): the grade and sheen faded out from `far[0]` to `far[1]` m (ASSUMED); `grade` .3 -> .4, `skyMix` .5 -> .6.
/** ASSUMED: the sheets' and decks' night hue, a dark neutral grey (a touch cool), luma held. */
export const WAVERLEY_W49_SHEET={grey:[.9,1,1.25] as const} as const;

/** Where the eye looks west over the roof within wave 41's `dist` (waves 41/44/48's gate), x `level`: declares w49Gate. */
function w49Gate(world:string,level:string):string{
 const W=WAVERLEY_W39_GLASS.west,A=WAVERLEY_W40_GLASS.above,D=WAVERLEY_W41_NIGHT.dist;
 return `  vec3 w49Eye = cameraPosition-${world};
  float w49Gate = ${level}*smoothstep(${f(W[0])},${f(W[1])},normalize(w49Eye).x)*smoothstep(${f(A[0])},${f(A[1])},w49Eye.y)*(1.0-smoothstep(${f(D[0])},${f(D[1])},length(w49Eye)));`;
}

/** After the roof fog in the mapped roofs' night program (gl_FragColor is the displayed colour). `bars` is waverley-night.ts
 *  WAVERLEY_W29_ROOF_NIGHT_BARS, the .3 m ruling wave 38 redraws. */
export function w49RoofGlassChunk(bars:{period:number;width:number;maxPx:number}):string{
 const G=WAVERLEY_W49_ROOFGLASS,B=bars,W=WAVERLEY_W39_NIGHT_BARS,J=WAVERLEY_W49_JOINTS,P=WAVERLEY_ROOF_PROFILE,h=P.pitch/2;
 return `// waverley-roofglass-w49-begin (wave 49, WAVERLEY_W49_ROOFGLASS)
if (abs(vStationLampNormal.x) > 0.10 && uStationLampSnow < 1.0) {
${w49Gate('vStationLampWorld','uStationLampLevel*(1.0-uStationLampSnow)')}
  // wave 38's bar ruling recomputed (its block unchanged): the bar's share of this pixel, only where the pitch spans px[0]-px[1] px
  float w49U = vStationLampWorld.z/${f(B.period)};
  float w49Fw = max(fwidth(w49U),1e-4);
  float w49Wf = min(${f(B.width/B.period)},${f(B.maxPx)}*w49Fw);
  float w49A = w49U-0.5*w49Fw;
  float w49B = w49U+0.5*w49Fw;
  float w49C = clamp(((floor(w49B)*w49Wf+min(fract(w49B),w49Wf))-(floor(w49A)*w49Wf+min(fract(w49A),w49Wf)))/w49Fw,0.0,1.0);
  w49C *= 1.0-smoothstep(${f(1/G.px[1])},${f(1/G.px[0])},w49Fw);
${W.levels.map((p,i)=>`  float w49U${i} = vStationLampWorld.z/${f(p)};
  float w49F${i} = max(fwidth(w49U${i}),1e-5);
  float w49W${i} = min(0.45,max(${f(W.width/p)},${f(W.minPx)}*w49F${i}));
  float w49C${i} = clamp(((floor(w49U${i}+0.5*w49F${i})*w49W${i}+min(fract(w49U${i}+0.5*w49F${i}),w49W${i}))-(floor(w49U${i}-0.5*w49F${i})*w49W${i}+min(fract(w49U${i}-0.5*w49F${i}),w49W${i})))/w49F${i},0.0,1.0);
  float w49In${i} = 1.0-smoothstep(${f(1/W.px[1])},${f(1/W.px[0])},w49F${i});`).join('\n')}
  // wave 39's ruling at its own resolve weights (its levels, widths and resolve recomputed; its block unchanged): the extra dark it leaves
  float w49D39 = mix(1.0,1.0-${f(1-G.dark[1])}*w49C0,w49In0)*mix(1.0,1.0-${f(1-G.dark[1])}*w49C1,w49In1*(1.0-w49In0))*mix(1.0,1.0-${f(1-G.dark[1])}*w49C2,w49In2*(1.0-w49In1));
  float w49L = dot(gl_FragColor.rgb,vec3(0.2126,0.7152,0.0722));
  float w49P = ${f(G.pane)}*w49L/max((1.0-${f(1-G.dark[0])}*w49C)*w49D39,0.05); // the pane's luma, the stack's dark bars divided back out
  // pass 2: the cross-joints, across each slope (constant x), J.joints per slope, their pitch faded in over J.px px
  float w49S = (vStationLampWorld.x-${f(P.phase)})/${f(h/J.joints)};
  float w49Fs = max(fwidth(w49S),1e-4);
  float w49Ws = min(${f(J.width/(h/J.joints))},2.0*w49Fs);
  float w49J = clamp(((floor(w49S+0.5*w49Fs)*w49Ws+min(fract(w49S+0.5*w49Fs),w49Ws))-(floor(w49S-0.5*w49Fs)*w49Ws+min(fract(w49S-0.5*w49Fs),w49Ws)))/w49Fs,0.0,1.0);
  w49J *= 1.0-smoothstep(${f(1/J.px[1])},${f(1/J.px[0])},w49Fs);
  // pass 2: where the bars have faded, the slope graded gutter to ridge (mean 1) and cooled toward a sky sheen at the ridge
  float w49Up = smoothstep(0.0,1.0,1.0-2.0*abs(fract((vStationLampWorld.x-${f(P.phase)})/${f(P.pitch)})-0.5));
  float w49Mid = smoothstep(${f(1/G.px[1])},${f(1/G.px[0])},w49Fw)*(1.0-smoothstep(${f(J.far[0])},${f(J.far[1])},length(w49Eye)));
  float w49Pg = w49P*(1.0+w49Mid*${f(J.grade)}*(2.0*w49Up-1.0));
  vec3 w49Pane = w49Pg*mix(${hue(G.cool)},${hue(J.sky)},w49Mid*w49Up*${f(J.skyMix)});
  vec3 w49Out = mix(mix(w49Pane,w49P*${f(J.lift)}*${hue(G.warm)},w49J),w49P*${f(G.bar)}*${hue(G.warm)},w49C);
  gl_FragColor.rgb = mix(gl_FragColor.rgb,w49Out,w49Gate);
}
// waverley-roofglass-w49-end`;
}

/** In the strips' night program after wave 48's sheet block: the same selection (wave 22's sheet or seam tones, sloped; or wave 42's
 *  deck), the albedo and glow each to their own luma x `grey`. */
export function w49SheetChunk(solid:{tone:readonly number[];seams:{light:number;dark:number}}):string{
 const is=(v:number)=>`step(abs(vColor.r-${f(v)}),0.004)`,d=WAVERLEY_W42_WALKWAY.deck[0],g=hue(WAVERLEY_W49_SHEET.grey),t=solid.tone[0]!,L=solid.seams.light,D=solid.seams.dark;
 return `// waverley-sheet-w49-begin (wave 49, WAVERLEY_W49_SHEET)
#ifdef USE_COLOR
if ((abs(vW22ValleyN.x) > 0.1 && vW22ValleyN.y > 0.5 && ${is(t)}+${is(L)}+${is(D)} > 0.5) || step(abs(vColor.r-${f(d)}),0.003)*step(abs(vColor.g-${f(d)}),0.003) > 0.5) {
${w49Gate('vW22ValleyWorld','uW22ValleyLevel')}
  diffuseColor.rgb = mix(diffuseColor.rgb,dot(diffuseColor.rgb,vec3(0.2126,0.7152,0.0722))*${g},w49Gate);
  totalEmissiveRadiance = mix(totalEmissiveRadiance,dot(totalEmissiveRadiance,vec3(0.2126,0.7152,0.0722))*${g},w49Gate);
}
#endif
// waverley-sheet-w49-end`;
}
