// Wave 45, station roof seen from above (S1; both 6e336ca8 station baselines). Two shader blocks, no geometry, no draw:
//  - w45FarRowsChunk: by day, after the haze, on the glass and on the strips and rails, where the eye looks west over the roof past
//    the near rows, each far row's facing slope lit toward its ridge and shaded toward its furrow, the contrast graded down with
//    distance (aerial perspective), so the far field reads as sawtooth rows receding, not a compressed grey band.
//  (the east-view lapped panes, gap 2, were withdrawn after the w45 roof p1 score: a per-pane patchwork and a bright lap bar in
//  wv-waverley-bridge-east x 280-780 y 415-545 and wv-calton-hill-from-north-bridge x 140-450 y 650-690.)
//  - w45NightSoftChunk: at night, inside wave 38's night glass block after wave 44, a share of wave 39's dark mullion ruling taken back
//    out (mean-preserving), so the slopes read as lit glass with pooled light, not as striped boards.
import {WAVERLEY_ROOF_PROFILE,WAVERLEY_W39_GLASS,WAVERLEY_W39_NIGHT_BARS} from './waverley-roof.ts';
import {WAVERLEY_W40_GLASS} from './waverley-roof-w40.ts';
import {WAVERLEY_W41_NIGHT} from './waverley-roofglass-w41.ts';

const f=(v:number)=>v.toFixed(4);

/** Wave 45, S1 day, gap 1 (both 6e336ca8 baselines: "the far rows are a compressed, low-contrast grey band, wv-roof-from-north-bridge
 *  x 450-1250 y 385-445; R-wv1-a2 shows distinct sawtooth rows receding"). Wave 40 drew a gutter-to-ridge ramp on the far rows before
 *  the haze, which carries ~60% of the colour there (its own pass 3), and wave 41 found the far band is mostly the strips and rails, not
 *  the glass. So after the haze, on both programs, past `far` m (WAVERLEY_W40_GLASS.far) and inside WAVERLEY_W40_GLASS.farEnd (so
 *  wv-overview's roof, 500 m off, keeps BASE), where the eye looks west over the roof (wave 39's west gate, wave 40's `above`), on the
 *  sloped faces only (|n.x| over `slope`, n.y over .4: not the flat decks and walkways, the vertical rails or the gable copings): the
 *  displayed colour x `shade` toward the furrow to x `lit` toward the ridge over `up` of the slope's visible part (0 where the sight line
 *  over the ridge in front meets it, 1 its own ridge; pass 2), a slope facing
 *  away from the eye x `shade`, and that contrast eased to `aerial` of itself from `fade[0]` to `fade[1]` m. Nothing lifted over `cap`
 *  (displayed) unless BASE was. By day only. ASSUMED factors, set against BASE's MEASURED band (mean ~126 luma, wave 41 pass 3). */
// Pass 3 (own r3 capture: the far band x 450-1250 y 385-445 p10/p50/p90 72/120/166 -> 63/111/177, the rows parted but still close
// at native size): `shade` .6 -> .5, `lit` 1.22 -> 1.3.
export const WAVERLEY_W45_FAR={shade:.5,lit:1.3,up:[.2,.8] as const,slope:[.1,.2] as const,aerial:.5,fade:[90,240] as const,cap:.78} as const;
export function w45FarRowsChunk(day:string,normalWorld:string):string{
 const G=WAVERLEY_W45_FAR,F=WAVERLEY_W40_GLASS,W=WAVERLEY_W39_GLASS.west,P=WAVERLEY_ROOF_PROFILE;
 return `// waverley-roof-w45-far-begin (wave 45, WAVERLEY_W45_FAR)
{
  vec3 w45V = (vec4(vViewPosition,0.0)*viewMatrix).xyz; // the fragment to the eye, world
  vec3 w45N = ${normalWorld};
  float w45D = length(vViewPosition);
  float w45Gate = smoothstep(${f(W[0])},${f(W[1])},-normalize(-w45V).x)*smoothstep(${f(F.above[0])},${f(F.above[1])},w45V.y)
    *smoothstep(${f(F.far[0])},${f(F.far[1])},w45D)*(1.0-smoothstep(${f(F.farEnd[0])},${f(F.farEnd[1])},w45D))
    *smoothstep(${f(G.slope[0])},${f(G.slope[1])},abs(w45N.x))*smoothstep(0.4,0.6,w45N.y)*(${day});
  float w45X = cameraPosition.x-w45V.x;
  float w45Up = 1.0-abs(2.0*fract((w45X-${f(P.phase)})/${f(P.pitch)})-1.0); // 0 at the gutter, 1 at the ridge, on either slope
  // pass 2 (own r1 capture: the far rows y 385-405 only lifted, their furrow side hidden behind the row in front): the ramp runs over the
  // part of the slope the eye sees over the ridge in front, from \`upMin\` (where the sight line over that ridge meets this slope) to the ridge
  float w45Crest = cameraPosition.y-w45V.y+(1.0-w45Up)*${f(P.rise)};
  float w45Q = max(cameraPosition.y-w45Crest,0.05)/max(abs(w45V.x),1.0); // the sight line's drop per metre of plan
  float w45Min = clamp((${f(2*P.rise)}/(${f(P.rise/(P.pitch/2))}+w45Q)-${f(P.pitch/2)})/${f(P.pitch/2)},0.0,0.95);
  float w45T = clamp((w45Up-w45Min)/(1.0-w45Min),0.0,1.0);
  float w45K = mix(${f(G.shade)},${f(G.lit)},smoothstep(${f(G.up[0])},${f(G.up[1])},w45T));
  w45K = w45N.x*w45V.x > 0.0 ? w45K : ${f(G.shade)}; // a slope facing away from the eye is in shade
  w45K = 1.0+(w45K-1.0)*mix(1.0,${f(G.aerial)},smoothstep(${f(G.fade[0])},${f(G.fade[1])},w45D));
  vec3 w45C = min(gl_FragColor.rgb*w45K,max(gl_FragColor.rgb,vec3(${f(G.cap)})));
  gl_FragColor.rgb = mix(gl_FragColor.rgb,w45C,w45Gate);
}
// waverley-roof-w45-far-end`;
}

/** Wave 45, S1 night, gap 3 (s1: "the slopes carry warm per-bay pools but still read as striped boards", night wv-roof-from-north-bridge
 *  x 580-1200 y 470-600). The stripes are wave 39's mullion ruling (WAVERLEY_W39_NIGHT_BARS, every .6/1.2/2.4 m along the ridge at .12
 *  of the pane, at least 1 px): near-black lines a few px apart on every near slope. After wave 44, where the eye looks west over the
 *  roof within wave 41's `dist` (waves 41/44's gates), night program only (x uStationLampLevel): `soften` of that ruling taken back out
 *  (each level's own factor raised to -`soften`, its own resolve weight, recomputed here; wave 39's block is unchanged) and each level
 *  renormalised to mean 1 over its period, so the view's mean holds while the bars sit at ~.12^(1-soften) of the pane: light through
 *  the glass and wave 44's pools spread across them. ASSUMED. */
// Pass 2 (own r1 capture: at .5 the near bars moved 0-1 -> 2 luma, the bars being near black after waves 38-44): .75.
export const WAVERLEY_W45_NIGHT={soften:.75} as const;
export function w45NightSoftChunk():string{
 const B=WAVERLEY_W39_NIGHT_BARS,S=WAVERLEY_W45_NIGHT.soften,W=WAVERLEY_W39_GLASS.west,A=WAVERLEY_W40_GLASS.above,D=WAVERLEY_W41_NIGHT.dist,e=f(1-S);
 const level=(i:number,period:number)=>`  float w45U${i} = vStationLampWorld.z/${f(period)};
  float w45F${i} = max(fwidth(w45U${i}),1e-5);
  float w45W${i} = min(0.45,max(${f(B.width/period)},${f(B.minPx)}*w45F${i}));
  float w45In${i} = 1.0-smoothstep(${f(1/B.px[1])},${f(1/B.px[0])},w45F${i});
  float w45A${i} = w45U${i}-0.5*w45F${i};
  float w45B${i} = w45U${i}+0.5*w45F${i};
  float w45C${i} = clamp(((floor(w45B${i})*w45W${i}+min(fract(w45B${i}),w45W${i}))-(floor(w45A${i})*w45W${i}+min(fract(w45A${i}),w45W${i})))/w45F${i},0.0,1.0);
  float w45P${i} = 1.0/(1.0-${f(1-B.bar)}*w45W${i});
  float w45R${i} = (1.0-${f(1-B.bar)}*w45C${i})*w45P${i}; // wave 39's factor at this level
  float w45M${i} = ((1.0-w45W${i})+w45W${i}*pow(${f(B.bar)},${e}))*pow(w45P${i},${e}); // the softened factor's mean over a period
  float w45K${i} = pow(w45R${i},-${f(S)})/w45M${i};`;
 return `// waverley-roof-w45-night-begin (wave 45, WAVERLEY_W45_NIGHT)
if (abs(vStationLampNormal.x) > 0.10 && uStationLampSnow < 1.0) {
${B.levels.map((p,i)=>level(i,p)).join('\n')}
  float w45S0 = w45In0;
  float w45S1 = w45In1*(1.0-w45In0);
  float w45S2 = w45In2*(1.0-w45In1);
  vec3 w45Eye = cameraPosition-vStationLampWorld;
  float w45Gate = uStationLampLevel*smoothstep(${f(W[0])},${f(W[1])},normalize(w45Eye).x)*smoothstep(${f(A[0])},${f(A[1])},w45Eye.y)*(1.0-smoothstep(${f(D[0])},${f(D[1])},length(w45Eye)));
  float w45K = mix(1.0,w45K0,w45S0)*mix(1.0,w45K1,w45S1)*mix(1.0,w45K2,w45S2);
  w45K = mix(1.0,w45K,w45Gate);
  totalEmissiveRadiance *= w45K;
  diffuseColor.rgb *= w45K; // the lights are summed after this block
}
// waverley-roof-w45-night-end`;
}
