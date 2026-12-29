// Wave 52, station roof from above at night (S1 night). One night shader block, no geometry, no draw:
//  - w52RoofGlowChunk: on the mapped roofs' night program, after wave 49's glass block (the displayed colour, after the roof fog), the
//    glazed panes glow with the hall's own light (waverley-night.ts interiorLight after its bay closing, kept as w48RoofLight; no new
//    texture tap): a dim warm lift on the pane, uneven with that light, and the bars and cross-joints wave 49 draws over it taken down
//    where the glow is, so the ruling, the ridges and the gutters read dark against the lit glass.
import {WAVERLEY_ROOF_BANDS,WAVERLEY_ROOF_PROFILE,WAVERLEY_W39_NIGHT_BARS} from './waverley-roof.ts';
import {WAVERLEY_W49_JOINTS,WAVERLEY_W49_ROOFGLASS} from './waverley-roofglass-w49.ts';
import {WAVERLEY_W54_ROOFGLOW,w54RoofPool} from './waverley-roofglow-w54.ts';

const f=(v:number)=>v.toFixed(4);

/** Wave 52, S1 night (18d8ca11 station baseline s1: "the roof is nearly unlit from inside (x 450-1250 y 400-620); only faint warm
 *  streaks near x 700-950 y 570-600, where a glazed roof over a lit station should glow"). MEASURED on BASE 18d8ca11's night
 *  wv-roof-from-north-bridge: x 450-1250 y 400-620 p50 28, p90 51, mean 29.1; the near panes ~31 luma with wave 49's .3 m bars ~50-64
 *  between them (y 585); the lit Balmoral windows x 1250-1280 y 200-400 p90 164. Where the eye looks down on the glass (`see`, the
 *  cosine between the slope's normal and the eye; `above` m over it) within `dist` m, night program only (x uStationLampLevel x (1-snow)):
 *  - `glow` (added to the displayed colour) from `glow[0]` where the hall's light under the glass is `lit[0]` or less (toward the walls
 *    and the dark ends) to `glow[1]` by `lit[1]` (over the lit platform runs), in a warm white `warm` (luma 1): uneven because the light is;
 *  - only on the pane: wave 38's .3 m bars, wave 39's bars and wave 49's cross-joints (each recomputed as wave 49 draws it; its block
 *    unchanged) take none of it and are taken down by up to `bar` where the glow is full, and the glow fades to nothing within `edge` of
 *    each slope at the gutter and the ridge, so the ruling, ridges and gutters read dark against the glass.
 *  ASSUMED factors (no night reference photo), set against those MEASURED numbers. */
// Pass 2 (own r1/r2 captures: in wave 38's slot, before wave 49's displayed-colour block, the glow was re-read by wave 49 as pane luma
// and redrawn on its .3 m bars at 2x: thin warm lines, y 585 bars 59 -> 138 against panes 31 -> 52): moved after wave 49, in display space.
// Wave 53 (b772c898 station baselines s1/s2 and both W52 roofglow scores: "the glow lights only the two nearest roof planes (x 575-1000
// y 485-600) as an even tan field per bay with a hard edge, reading like tiling; the rows behind stay flat blue (x 450-1250 y 390-480)").
// MEASURED on b772c898 with a debug build (own .scratch/dbg1, dbg2): the far rows pass every gate but sit where the hall's light map is
// dark (no pendant rows under them), and the near rows saturate at lit[1] .6 so each bay reads flat. Pass 1: lit .6 -> .95 (the map's own
// pools and dips show within each slope), the dark floor .006 -> .011, the slope edges .03/.12 -> .02/.16, the fade 200/300 -> 240/340 m,
// plus WAVERLEY_W53_ROOFGLOW below.
export const WAVERLEY_W52_ROOFGLOW={glow:[.011,.28] as const,lit:[.25,1] as const,warm:[1.18,1,.78] as const,see:[.2,.45] as const,
 above:[1.2,3.2] as const,dist:[320,460] as const,edge:[.02,.16] as const,bar:.45} as const;
/** Wave 53, S1 night: the glow carried across every row. The platforms run east-west (world x) under the whole roof, so the light the
 *  pendant rows give along z at `ref` (world x, m: two columns through the lit pendant rows, MEASURED on the light map in .scratch/dbg2)
 *  stands for the lit platforms under the far rows too: a slope is lit by the greater of the map under it and `share` x that profile,
 *  brighter over the platforms and darker over the tracks between. The glow falls to `far` x its near level from `fall[0]` to `fall[1]` m
 *  off, so the far rows are dimmer but present. ASSUMED factors (no night reference photo). */
export const WAVERLEY_W53_ROOFGLOW={ref:[75,100] as const,share:1.2,closed:.25,far:.8,fall:[30,160] as const,
 ramp:1,crown:.6,joint:.6,lift:2.2} as const;
// Pass 2 (W53 p1 score: "the near planes still read as two lit fields with a regular cassette grid; the slope ends at the gutters crisp;
// the far band barely moved"): lit[0] .12 -> .25 (deeper dark gaps between the pools along each slope); across the slope the glow rises
// over the last `ramp` m of glazing at its foot and its head (the glass runs from WAVERLEY_ROOF_BANDS.gutter m off the furrow to
// .ridge m short of the ridge) and falls toward both ends, `crown` of its middle at the ends of that ramp; wave 49's cross-joints take
// `joint` of the glow, so the cassette grid fades where the glass is lit; the fall 260 -> 160 m; the light
// read for the glow is lifted to `lift` x over that same fall (own dbg4: the far rows' map and profile sit at .1-.3, under lit[0]), so
// the far rows keep the near planes' pools and gaps, scaled down by `far`. MEASURED (own dbg5): the far band's rows are ~90-120 m off,
// not 200, and sit only ~4 m under the eye, so W52's `above` gate (2.5-5.5 m) halved them: above -> 1.2-3.2 m (an eye 1 m over the
// glass still gets nothing). The far rows show mostly the ends of each slope and sub-pixel bars there
// (dbg5: ramp x crown ~.3, open glass ~.6), so the ramp, the crown and the bars' share of the glow are let go over the same fall.
// ASSUMED factors.

/** After wave 49's glass block in the mapped roofs' night program. `bars` is waverley-night.ts WAVERLEY_W29_ROOF_NIGHT_BARS. */
export function w52RoofGlowChunk(bars:{period:number;width:number;maxPx:number}):string{
 const G=WAVERLEY_W52_ROOFGLOW,F=WAVERLEY_W53_ROOFGLOW,BD=WAVERLEY_ROOF_BANDS,P=WAVERLEY_ROOF_PROFILE,B=WAVERLEY_W39_NIGHT_BARS,R=WAVERLEY_W49_ROOFGLASS,J=WAVERLEY_W49_JOINTS,h=P.pitch/2;
 const wl=.2126*G.warm[0]+.7152*G.warm[1]+.0722*G.warm[2];
 // the share of the pixel a ruling covers (`w` its width in period units, an expression of the footprint w52F<id>), box-filtered, x `fade`
 const cover=(id:string,u:string,w:string,px:readonly [number,number])=>`  float w52U${id} = ${u};
  float w52F${id} = max(fwidth(w52U${id}),1e-5);
  float w52W${id} = ${w};
  float w52A${id} = w52U${id}-0.5*w52F${id};
  float w52B${id} = w52U${id}+0.5*w52F${id};
  w52Bar = max(w52Bar,(1.0-smoothstep(${f(1/px[1])},${f(1/px[0])},w52F${id}))*clamp(((floor(w52B${id})*w52W${id}+min(fract(w52B${id}),w52W${id}))-(floor(w52A${id})*w52W${id}+min(fract(w52A${id}),w52W${id})))/w52F${id},0.0,1.0));`;
 return `// waverley-roofglow-w52-begin (wave 52, WAVERLEY_W52_ROOFGLOW; wave 53, WAVERLEY_W53_ROOFGLOW; wave 54, WAVERLEY_W54_ROOFGLOW)
if (abs(vStationLampNormal.x) > 0.10 && uStationLampSnow < 1.0) {
  vec3 w52Eye = cameraPosition-vStationLampWorld;
  float w52Cos = abs(dot(normalize(vStationLampNormal),normalize(w52Eye)));
  // wave 54: the far rows, seen at a grazing angle, pass at a lower cosine (WAVERLEY_W54_ROOFGLOW.see) over W53's distance fall
  float w54See = smoothstep(${f(F.fall[0])},${f(F.fall[1])},length(w52Eye));
  float w52Gate = uStationLampLevel*(1.0-uStationLampSnow)*smoothstep(mix(${f(G.see[0])},${f(WAVERLEY_W54_ROOFGLOW.see[0])},w54See),mix(${f(G.see[1])},${f(WAVERLEY_W54_ROOFGLOW.see[1])},w54See),w52Cos)
    *smoothstep(${f(G.above[0])},${f(G.above[1])},w52Eye.y)*(1.0-smoothstep(${f(G.dist[0])},${f(G.dist[1])},length(w52Eye)));
  // 0 at the gutter, 1 at the ridge, on either slope
  float w52Up = 1.0-2.0*abs(fract((vStationLampWorld.x-${f(P.phase)})/${f(P.pitch)})-0.5);
  float w52Slope = smoothstep(${f(G.edge[0])},${f(G.edge[1])},w52Up)*smoothstep(${f(G.edge[0])},${f(G.edge[1])},1.0-w52Up);
  float w52Bar = 0.0;
${cover('r',`vStationLampWorld.z/${f(bars.period)}`,`min(${f(bars.width/bars.period)},${f(bars.maxPx)}*w52Fr)`,R.px)}
${B.levels.map((p,i)=>cover(`b${i}`,`vStationLampWorld.z/${f(p)}`,`min(0.45,max(${f(B.width/p)},${f(B.minPx)}*w52Fb${i}))`,B.px)).join('\n')}
  float w53Bars = w52Bar;
${cover('j',`(vStationLampWorld.x-${f(P.phase)})/${f(h/J.joints)}`,`min(${f(J.width/(h/J.joints))},2.0*w52Fj)`,J.px)}
  // wave 53: the pendant rows' profile along z (the platforms) carried to every row, and the glow graded down with distance
  float w53Ref = 0.5*(texture2D(uWaverleyRoofLight,vec2(${f(F.ref[0])}-uWaverleyRoofRect.x,0.0)*uWaverleyRoofRect.zw+vec2(0.0,roofLightUv.y)).r
    +texture2D(uWaverleyRoofLight,vec2(${f(F.ref[1])}-uWaverleyRoofRect.x,0.0)*uWaverleyRoofRect.zw+vec2(0.0,roofLightUv.y)).r);
  float w53Own = mix(texture2D(uWaverleyRoofLight,roofLightUv).r,w48RoofLight,${f(F.closed)});
  float w53Fall = smoothstep(${f(F.fall[0])},${f(F.fall[1])},length(w52Eye));
  float w53Lit = smoothstep(${f(G.lit[0])},${f(G.lit[1])},max(max(w53Own,${f(F.share)}*w53Ref),${f(WAVERLEY_W54_ROOFGLOW.floor)}*w53Fall)*mix(1.0,${f(F.lift)},w53Fall));
  float w53Far = mix(1.0,${f(F.far)},w53Fall);
  // pass 2: 0 to 1 over the glazing from its foot to its head; the glow ramps in over its last metre at either end and crowns mid-slope
  float w53S = clamp((w52Up-${f(BD.gutter/h)})/${f(1-(BD.gutter+BD.ridge)/h)},0.0,1.0);
  float w53Ends = smoothstep(0.0,${f(F.ramp/(h-BD.gutter-BD.ridge))},w53S)*smoothstep(0.0,${f(F.ramp/(h-BD.gutter-BD.ridge))},1.0-w53S);
  float w53Crown = mix(${f(F.crown)},1.0,1.0-(2.0*w53S-1.0)*(2.0*w53S-1.0));
  float w52T = w52Gate*w52Slope*w53Ends*w53Lit;
${w54RoofPool('vStationLampWorld',P.pitch,P.phase)}
  float w52Glow = w52Gate*w52Slope*mix(w53Ends*w53Crown,1.0,w53Fall)*w53Far*w54Pool*mix(${f(G.glow[0])},${f(G.glow[1])},w53Lit);
  // the bars take none of the glow; wave 49's cross-joints take a share of it (WAVERLEY_W53_ROOFGLOW.joint), so they fade where it is lit
  float w53Shut = max(w53Bars,${f(1-F.joint)}*w52Bar)*(1.0-0.5*w53Fall);
  gl_FragColor.rgb = min(gl_FragColor.rgb*(1.0-${f(G.bar)}*w52Bar*w52T)+(1.0-w53Shut)*w52Glow*vec3(${G.warm.map(v=>f(v/wl)).join(',')}),vec3(1.0));
}
// waverley-roofglow-w52-end`;
}
