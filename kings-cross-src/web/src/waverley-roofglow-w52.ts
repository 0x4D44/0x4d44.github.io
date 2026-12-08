// Wave 52, station roof from above at night (S1 night). One night shader block, no geometry, no draw:
//  - w52RoofGlowChunk: on the mapped roofs' night program, after wave 49's glass block (the displayed colour, after the roof fog), the
//    glazed panes glow with the hall's own light (waverley-night.ts interiorLight after its bay closing, kept as w48RoofLight; no new
//    texture tap): a dim warm lift on the pane, uneven with that light, and the bars and cross-joints wave 49 draws over it taken down
//    where the glow is, so the ruling, the ridges and the gutters read dark against the lit glass.
import {WAVERLEY_ROOF_PROFILE,WAVERLEY_W39_NIGHT_BARS} from './waverley-roof.ts';
import {WAVERLEY_W49_JOINTS,WAVERLEY_W49_ROOFGLASS} from './waverley-roofglass-w49.ts';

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
export const WAVERLEY_W52_ROOFGLOW={glow:[.006,.12] as const,lit:[.05,.6] as const,warm:[1.22,.97,.7] as const,see:[.2,.45] as const,
 above:[2.5,5.5] as const,dist:[200,300] as const,edge:[.03,.12] as const,bar:.45} as const;

/** After wave 49's glass block in the mapped roofs' night program. `bars` is waverley-night.ts WAVERLEY_W29_ROOF_NIGHT_BARS. */
export function w52RoofGlowChunk(bars:{period:number;width:number;maxPx:number}):string{
 const G=WAVERLEY_W52_ROOFGLOW,P=WAVERLEY_ROOF_PROFILE,B=WAVERLEY_W39_NIGHT_BARS,R=WAVERLEY_W49_ROOFGLASS,J=WAVERLEY_W49_JOINTS,h=P.pitch/2;
 const wl=.2126*G.warm[0]+.7152*G.warm[1]+.0722*G.warm[2];
 // the share of the pixel a ruling covers (`w` its width in period units, an expression of the footprint w52F<id>), box-filtered, x `fade`
 const cover=(id:string,u:string,w:string,px:readonly [number,number])=>`  float w52U${id} = ${u};
  float w52F${id} = max(fwidth(w52U${id}),1e-5);
  float w52W${id} = ${w};
  float w52A${id} = w52U${id}-0.5*w52F${id};
  float w52B${id} = w52U${id}+0.5*w52F${id};
  w52Bar = max(w52Bar,(1.0-smoothstep(${f(1/px[1])},${f(1/px[0])},w52F${id}))*clamp(((floor(w52B${id})*w52W${id}+min(fract(w52B${id}),w52W${id}))-(floor(w52A${id})*w52W${id}+min(fract(w52A${id}),w52W${id})))/w52F${id},0.0,1.0));`;
 return `// waverley-roofglow-w52-begin (wave 52, WAVERLEY_W52_ROOFGLOW)
if (abs(vStationLampNormal.x) > 0.10 && uStationLampSnow < 1.0) {
  vec3 w52Eye = cameraPosition-vStationLampWorld;
  float w52Cos = abs(dot(normalize(vStationLampNormal),normalize(w52Eye)));
  float w52Gate = uStationLampLevel*(1.0-uStationLampSnow)*smoothstep(${f(G.see[0])},${f(G.see[1])},w52Cos)
    *smoothstep(${f(G.above[0])},${f(G.above[1])},w52Eye.y)*(1.0-smoothstep(${f(G.dist[0])},${f(G.dist[1])},length(w52Eye)));
  // 0 at the gutter, 1 at the ridge, on either slope
  float w52Up = 1.0-2.0*abs(fract((vStationLampWorld.x-${f(P.phase)})/${f(P.pitch)})-0.5);
  float w52Slope = smoothstep(${f(G.edge[0])},${f(G.edge[1])},w52Up)*smoothstep(${f(G.edge[0])},${f(G.edge[1])},1.0-w52Up);
  float w52Bar = 0.0;
${cover('r',`vStationLampWorld.z/${f(bars.period)}`,`min(${f(bars.width/bars.period)},${f(bars.maxPx)}*w52Fr)`,R.px)}
${B.levels.map((p,i)=>cover(`b${i}`,`vStationLampWorld.z/${f(p)}`,`min(0.45,max(${f(B.width/p)},${f(B.minPx)}*w52Fb${i}))`,B.px)).join('\n')}
${cover('j',`(vStationLampWorld.x-${f(P.phase)})/${f(h/J.joints)}`,`min(${f(J.width/(h/J.joints))},2.0*w52Fj)`,J.px)}
  float w52T = w52Gate*w52Slope*smoothstep(${f(G.lit[0])},${f(G.lit[1])},w48RoofLight);
  float w52Glow = w52Gate*w52Slope*mix(${f(G.glow[0])},${f(G.glow[1])},smoothstep(${f(G.lit[0])},${f(G.lit[1])},w48RoofLight));
  gl_FragColor.rgb = min(gl_FragColor.rgb*(1.0-${f(G.bar)}*w52Bar*w52T)+(1.0-w52Bar)*w52Glow*vec3(${G.warm.map(v=>f(v/wl)).join(',')}),vec3(1.0));
}
// waverley-roofglow-w52-end`;
}
