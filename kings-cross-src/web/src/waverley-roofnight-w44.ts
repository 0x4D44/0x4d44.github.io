// Wave 44, station roof from above at night (S1; both d9e12bbb station baselines). One night shader block, no geometry, no draw:
//  - w44RoofNightChunk: inside wave 38's night glass block (the mapped roofs' night program only), after wave 41's pane grade, the
//    glazing is cut into panes by dark transoms, each bay along the ridge lit its own warm level from the hall below, and the warm
//    glow fades toward the far rows, so the slopes read as glass lit from below and not as striped boards or a flat wash.
import {WAVERLEY_ROOF_PROFILE,WAVERLEY_W26_GLASS_BARS,WAVERLEY_W39_GLASS} from './waverley-roof.ts';
import {WAVERLEY_W40_GLASS} from './waverley-roof-w40.ts';
import {WAVERLEY_W41_NIGHT} from './waverley-roofglass-w41.ts';

const f=(v:number)=>v.toFixed(4);

/** Wave 44, S1 night (d9e12bbb station baselines: s1 "the near slopes read as brown-striped boards rather than glass lit from below",
 *  night wv-roof-from-north-bridge x 580-1200 y 470-600; s2 "every slope the same pale blue-grey, a flat wash, not glass lit from
 *  below", x 450-1250 y 390-620). MEASURED on BASE d9e12bbb's night capture: x 580-1200 y 470-600 p10/p50/p90 6/38/61, mean rgb
 *  35,36,41; the far rows x 450-1250 y 385-445 p50 24, rgb 27,28,36 (blue-grey); the near box x 700-880 y 555-590 p50 50 under noon's
 *  102; the view's mean 25.9. The long columns (wave 41's one tone per 0.9 m column, gutter to ridge) are the boards.
 *  After wave 41, where the eye looks west over the roof (wave 41's gates: WAVERLEY_W39_GLASS.west, WAVERLEY_W40_GLASS.above,
 *  WAVERLEY_W41_NIGHT.dist), night program only (x uStationLampLevel):
 *  - `laps` transoms up each slope (ASSUMED, R-wv1-a's cassettes show cross joints every ~1.5 m of plan), each `width` m but at
 *    least `minPx` px, at `bar` of the pane, the panes lifted so each lap keeps its mean; drawn only where a lap spans `px[1]` px
 *    or more (in from `px[0]`), so the far rows are not ruled into noise: the columns break into panes;
 *  - wave 41's tone per 0.9 m column (its `vary`, the boards) divided back out where wave 41 drew it (its own hash, resolve and gate,
 *    recomputed here; wave 41's block itself is unchanged), and in its place
 *  - each bay (`bay` m along the ridge, a whole number of columns, so its edge falls on a bar) of each slope its own level in `vary`
 *    (mean 1), and across each bay a pool of light from the lamps below, `pool[0]` at the bay's ends to `pool[1]` mid-bay (mean 1);
 *  - the hue luma-preserving toward `warm` in the bright bays and pool cores, toward `cool` in the dim ones, by `tint`, the warm share
 *    falling from all of it at `near[0]` m to `farWarm` of it by `near[1]` m, so the glow recedes toward the far rows.
 *  Pass 2 (w44 roofnight p1 score, LAND with fixes: hard bay seams; the brightest pool, x 1050-1210 y 475-530, max 164, the most cream;
 *  the middle rows x 380-1000 y 430-470 still mostly cool grey): the level blended over `seam` m at each seam; `vary` .5-1.6 -> .55-1.45
 *  and `pool` .4-1.6 -> .45-1.55 (peak x2.56 -> x2.25); `farWarm` .5 -> .85; pass 2b: `knee` 1.2, `over` .15 and `vary[0]` .7 (own b2 capture: at 1.6/.4 that pool still max 161; b5, 1.3/.2 with the cancel after the knee, 154).
 *  The middle rows' grey x 380-1000 y 430-470 (own b4 diff against BASE): flat deck and walkway strips (|normal.x| < .1), not glass;
 *  every glazed slope in that box already takes this block, so they are left as they are.
 *  ASSUMED factors, set against those MEASURED numbers. */
export const WAVERLEY_W44_ROOFNIGHT={laps:4,width:.12,minPx:1.5,bar:.12,px:[5,9] as const,bay:7.2,seam:1,knee:1.2,over:.15,vary:[.7,1.45] as const,
 warm:[1.3,.98,.6] as const,cool:[.8,.97,1.4] as const,tint:1,near:[40,150] as const,farWarm:.85,pool:[.45,1.55] as const} as const;
export function w44RoofNightChunk():string{
 const N=WAVERLEY_W44_ROOFNIGHT,V=WAVERLEY_W41_NIGHT,T=WAVERLEY_W26_GLASS_BARS.transom,P=WAVERLEY_ROOF_PROFILE,W=WAVERLEY_W39_GLASS.west,A=WAVERLEY_W40_GLASS.above,D=WAVERLEY_W41_NIGHT.dist;
 const wl=.2126*N.warm[0]+.7152*N.warm[1]+.0722*N.warm[2],cl=.2126*N.cool[0]+.7152*N.cool[1]+.0722*N.cool[2],lap=P.pitch/2/N.laps,wf=N.width/lap;
 return `// waverley-roofnight-w44-begin (wave 44, WAVERLEY_W44_ROOFNIGHT)
if (abs(vStationLampNormal.x) > 0.10 && uStationLampSnow < 1.0) {
  float w44S = (vStationLampWorld.x-${f(P.phase)})/${f(P.pitch/2)};
  float w44Slope = floor(w44S);
  float w44U = vStationLampWorld.x/${f(lap)};
  float w44Fw = max(fwidth(w44U),1e-5);
  float w44In = 1.0-smoothstep(${f(1/N.px[1])},${f(1/N.px[0])},w44Fw);
  float w44Wf = min(0.4,max(${f(wf)},${f(N.minPx)}*w44Fw));
  float w44A = w44U-0.5*w44Fw;
  float w44B = w44U+0.5*w44Fw;
  float w44Bar = clamp(((floor(w44B)*w44Wf+min(fract(w44B),w44Wf))-(floor(w44A)*w44Wf+min(fract(w44A),w44Wf)))/w44Fw,0.0,1.0);
  float w44Rule = mix(1.0,(1.0-${f(1-N.bar)}*w44Bar)/(1.0-${f(1-N.bar)}*w44Wf),w44In);
  float w44Bay = floor(vStationLampWorld.z/${f(N.bay)});
  float w44T = fract(vStationLampWorld.z/${f(N.bay)});
  float w44Hb = fract(sin(dot(vec2(w44Slope,w44Bay),vec2(39.3468,11.1351)))*24634.6345);
  // pass 2 (p1 score: a hard step between neighbouring bays at the seam): within \`seam\` m of a seam the level blends to the mean of
  // the two bays, so it is continuous across the seam
  float w44Hn = fract(sin(dot(vec2(w44Slope,w44Bay+(w44T<0.5?-1.0:1.0)),vec2(39.3468,11.1351)))*24634.6345);
  w44Hb = mix(0.5*(w44Hb+w44Hn),w44Hb,smoothstep(0.0,${f(N.seam)},min(w44T,1.0-w44T)*${f(N.bay)}));
  vec3 w44Eye = cameraPosition-vStationLampWorld;
  float w44Gate = uStationLampLevel*smoothstep(${f(W[0])},${f(W[1])},normalize(w44Eye).x)*smoothstep(${f(A[0])},${f(A[1])},w44Eye.y)*(1.0-smoothstep(${f(D[0])},${f(D[1])},length(w44Eye)));
  float w44Near = mix(1.0,${f(N.farWarm)},smoothstep(${f(N.near[0])},${f(N.near[1])},length(w44Eye)));
  // wave 41's tone per 0.9 m column, gutter to ridge (the boards), taken back out where it was drawn: the same hash, resolve and gate
  float w44H41 = fract(sin(dot(vec2(w44Slope*${f(V.panes)},floor(vStationLampWorld.z/${f(T.column)})),vec2(12.9898,78.233)))*43758.5453);
  float w44Res41 = 1.0-smoothstep(${f(1/V.px[1])},${f(1/V.px[0])},max(fwidth(vStationLampWorld.x/${f(P.pitch/2/V.panes)}),1e-5));
  float w44Lv = mix(${f(N.vary[0])},${f(N.vary[1])},w44Hb);
  // a pool of light from the lamps below across the middle of each bay (mean 1 over the bay), its core the warmest
  float w44Pool = 0.5-0.5*cos(6.2831853*w44T);
  w44Lv *= mix(${f(N.pool[0])},${f(N.pool[1])},w44Pool);
  // pass 2b (own b1 capture: the brightest pool x 1050-1210 y 475-530 still max 166, 114 px over 140): the level over \`knee\` rises
  // at only \`over\` of its rate, and the hottest cores lose a third of their warmth, so no bay reads as a cream panel
  float w44Hot = smoothstep(${f(N.knee)},${f(N.knee+.8)},w44Lv);
  w44Lv = w44Lv>${f(N.knee)}?${f(N.knee)}+${f(N.over)}*(w44Lv-${f(N.knee)}):w44Lv;
  w44Lv /= mix(1.0,mix(${f(V.vary[0])},${f(V.vary[1])},w44H41),w44Res41*w44Gate/max(uStationLampLevel,1e-3)); // after the knee, so the cancel stays exact
  float w44Warm = ${f(N.tint)}*w44Near*clamp(2.0*w44Hb-1.0+(w44Pool-0.5),-1.0,1.0)*(1.0-0.33*w44Hot);
  vec3 w44K = w44Rule*w44Lv*mix(vec3(1.0),w44Warm>0.0?vec3(${N.warm.map(v=>f(v/wl)).join(',')}):vec3(${N.cool.map(v=>f(v/cl)).join(',')}),abs(w44Warm));
  w44K = mix(vec3(1.0),w44K,w44Gate);
  totalEmissiveRadiance *= w44K;
  diffuseColor.rgb *= w44K; // the lights are summed after this block
}
// waverley-roofnight-w44-end`;
}
