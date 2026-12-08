// Wave 46, station roof seen from above (S1; both 39c3e14a station baselines). Two shader blocks, no geometry, no draw:
//  - w46GableChunk: by day, after wave 43, the gable heads' outward face lifted to a pale warm white over the wall they stand on, as
//    R-wv1-a2's bold pale teeth (one call line in waverley-roof.ts addGableFaces).
//  - w46WalkwayNight: at night, after wave 42's walkway glow, the deck's slatted glow (the striped boards) eased toward its mean and
//    pooled bay by bay as the glass beside it (one call line in waverley-night.ts, the strips' night program).
import {WAVERLEY_ROOF_PROFILE} from './waverley-roof.ts';
import {WAVERLEY_W42_WALKWAY,WAVERLEY_W42_WALKWAY_NIGHT} from './waverley-roof-w42.ts';
import {WAVERLEY_W43_GABLE} from './waverley-roof-w43.ts';
import {WAVERLEY_W44_ROOFNIGHT} from './waverley-roofnight-w44.ts';

const f=(v:number)=>v.toFixed(4);

/** Wave 46, S1 day, gap 1 (both 39c3e14a station baselines: "the gable teeth are small and low in contrast, wv-roof-from-north-bridge
 *  x 380-720 y 390-470; in R-wv1-a2 the gable heads stand out as bold pale triangles").
 *  MEASURED, luma, BASE 39c3e14a wv-roof-from-north-bridge (the heads' pixels found by a probe build that painted the outward face):
 *  the heads p10/p50/p90 115/145/177, rgb 145,146,148 (wave 43's neutral silver); the wall's coping and arcade beside them p50/p75
 *  170-175/182-192, rgb ~156,152,147; the near glass ~105; the sky 172. So the heads sit at .8 of the wall they stand on.
 *  R-wv1-a2 (in memory, not saved): the heads x 520-700 y 620-730 ~205-225, rgb ~211,207,188 (warm white); the wall beside them
 *  ~190-215; the glass ~130-145: the heads ~1.05 x the wall and ~1.5 x the glass.
 *  So after wave 43, on the outward face, by day (WAVERLEY_GABLE_SKY_DAY), from over the crests (wave 43's `eye`), the displayed
 *  colour x `gain` in a2's warm white (`tint`, luma 1; the slats' relative shading kept), nothing taken over `cap` unless BASE was:
 *  the heads ~190-195 against the wall's ~175-185 and the glass's ~105. ASSUMED factors, set against those MEASURED ratios. */
export const WAVERLEY_W46_GABLE={gain:1.32,tint:[211,207,188] as const,cap:.88} as const;
export function w46GableChunk():string{
 const G=WAVERLEY_W46_GABLE,E=WAVERLEY_W43_GABLE.eye,P=WAVERLEY_ROOF_PROFILE;
 const tl=.2126*G.tint[0]+.7152*G.tint[1]+.0722*G.tint[2];
 return `// waverley-gable-w46-begin (wave 46, WAVERLEY_W46_GABLE)
{
  float w46In = gableOut*( WAVERLEY_GABLE_SKY_DAY )*smoothstep(${f(P.gutter+E[0])},${f(P.gutter+E[1])},cameraPosition.y);
  float w46L = dot(gl_FragColor.rgb,vec3(0.2126,0.7152,0.0722));
  vec3 w46C = vec3(w46L*${f(G.gain)})*vec3(${G.tint.map(v=>f(v/tl)).join(',')});
  w46C = min(w46C,max(gl_FragColor.rgb,vec3(${f(G.cap)})));
  gl_FragColor.rgb = mix(gl_FragColor.rgb,w46C,w46In);
}
// waverley-gable-w46-end`;
}

/** Wave 46, S1 night, gap 2 (both 39c3e14a station baselines: "the slopes still read as striped boards", night wv-roof-from-north-bridge
 *  x 560-1200 y 470-600). Found by a probe build that painted wave 42's walkway deck (its vertex tone, WAVERLEY_W42_WALKWAY.deck) pure
 *  green at night: the boards are those decks, a 1 m band beside each near ridge, whose glow wave 42 passes only between dark slats
 *  every 0.2 m (WAVERLEY_W42_WALKWAY_NIGHT: lit gap, black slat) - bright and black stripes ~3 px apart; MEASURED on BASE the deck's
 *  pixels p10/p50/p90 17/44/68. Inside the strips' night program after wave 42 (x uW22ValleyLevel), on the deck alone: the slatted
 *  glow drawn to `keep` of its contrast about its own mean (1 - cover), and pooled along the deck bay by bay as wave 44's glass beside
 *  it (WAVERLEY_W44_ROOFNIGHT.bay, .pool, the same phase, mean 1), so the walkway reads as a grating over lit glass, not boards.
 *  Its mean holds, and its peak stays under wave 42's glow (the w42 pass 4 ruling). ASSUMED. */
export const WAVERLEY_W46_WALKWAY_NIGHT={keep:.2} as const;
export function w46WalkwayNight():string{
 const N=WAVERLEY_W42_WALKWAY_NIGHT,K=WAVERLEY_W46_WALKWAY_NIGHT,R=WAVERLEY_W44_ROOFNIGHT,d=WAVERLEY_W42_WALKWAY.deck[0];
 return `// waverley-roof-w46-walkway-night-begin (wave 46, WAVERLEY_W46_WALKWAY_NIGHT)
#ifdef USE_COLOR
{
  float w46Deck = step(abs(vColor.r-${f(d)}),0.003)*step(abs(vColor.b-${f(d)}),0.003);
  float w46U = vW22ValleyWorld.z/${f(N.slat)};
  float w46Fw = max(fwidth(w46U),1e-4);
  float w46A = w46U-0.5*w46Fw;
  float w46B = w46U+0.5*w46Fw;
  float w46Was = 1.0-clamp(((floor(w46B)*${f(N.cover)}+min(fract(w46B),${f(N.cover)}))-(floor(w46A)*${f(N.cover)}+min(fract(w46A),${f(N.cover)})))/w46Fw,0.0,1.0);
  float w46Pool = mix(${f(R.pool[0])},${f(R.pool[1])},0.5-0.5*cos(6.2831853*fract(vW22ValleyWorld.z/${f(R.bay)})));
  float w46Now = mix(${f(1-N.cover)},w46Was,${f(K.keep)})*w46Pool;
  float w46In = texture2D(uW22ValleyLight,(vW22ValleyWorld.xz-uW22ValleyRect.xy)*uW22ValleyRect.zw).r;
  totalEmissiveRadiance += uW22ValleyLevel*w46Deck*(w46Now-w46Was)*mix(${f(N.fade[0])},${f(N.fade[1])},w46In)*vec3(${N.glow.map(f).join(',')});
}
#endif
// waverley-roof-w46-walkway-night-end`;
}
