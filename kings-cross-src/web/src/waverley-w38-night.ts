// Waverley wave 38, station night (both 37a7706a station baselines, night lists; the Mound wash also both frontage baselines):
// 1. the platform decks a fairly flat, cold white wash with weak pools (wv-platform-11-east x 0-1280 y 500-800, wv-platform-5-west
//    x 500-1280 y 440-800); 2. the railing and the floor behind it near black (wv-footbridge-p11 x 0-470 y 540-800, MEASURED luma 25
//    flat on BASE, noon 79); 3. an even brown wash over the Mound view's tracks with no lamp source (wv-waverley-bridge-mound
//    x 0-1280 y 560-800, MEASURED 31,23,26, every sixth of the width 23-26 luma). Night programs only (waverley-night.ts calls these
//    after dark): no day shader text changes. No triangles, no draws.
import {rgb} from './materials.ts';
import {WAVERLEY_GLOBE_GLOW} from './waverley-furniture.ts';
import {WAVERLEY_PAINT,WAVERLEY_W26_CAB_ROAD} from './waverley-station-structure.ts';

/** `lamp`: the pendants' own colour, their globes' night glow (WAVERLEY_GLOBE_GLOW) over its red: the pools take it in place of the
 *  near-white 0xfff0dc. ASSUMED (the globes' colour, not measured light).
 *  `pool` (paving): the baked pool map (waverley-furniture.ts lightClusterPools) is laid at `soft` of the lamp (was 0.55 of the near
 *  white), plus `core` of its `power`-th power, so each globe has a bright core and the floor falls off between globes along a row
 *  (the map 0.74 midway between two globes: 0.74 linear, 0.41 cubed) and beside it. ASSUMED, set from captures.
 *  `moon` (paving, under the shed): the moon and sky light left after waves 29/32 cut a further `keep` and greyed `grey` of the way to
 *  its luminance, so the floor between pools is the lamps' warm fill, not a cold wash. ASSUMED.
 *  `floor` (the cab road's tarmac and the platform railings, in the fittings' draw, picked by their paint within `match`): their paint
 *  glow (0x2a2c2e, an even sourceless floor) kept `glow`, their moon and sky `moon`, and the lamps' light added: `fill` of the
 *  paint everywhere under the map, plus `gain` of the pool map, widened by four taps `reach` m off (the pools sit on the platforms; the
 *  floor and railings beside them catch their edge). ASSUMED.
 *  `mound` (the west fans' wave-28 fill, waverley-night.ts): it falls from full at x `to` (the platform ends' canopies) to `low` at
 *  x `from` (the Mound view's foreground), and cools from the warm fill to `cool` (by channel) as it falls, so the warmth has a source
 *  and the foreground reads moonlit, not an even brown; the canopy lamps' pools (the same map, `pool` of it widened by `reach`) added
 *  where they reach the tracks (two rings of taps, `reach` and `far` m off). ASSUMED, set from captures.
 *  Pass 2 (own capture p1: the railings in wv-footbridge-p11 a glowing mint green over noon's, the Mound foreground an even dark purple,
 *  17 luma in every sixth of the width): the railings their own `rail` shares; the fill's fall deeper and its cool neutral. */
export const WAVERLEY_W38_NIGHT={
 lamp:WAVERLEY_GLOBE_GLOW.map(k=>k/WAVERLEY_GLOBE_GLOW[0]) as unknown as readonly [number,number,number],
 pool:{soft:.4,core:.45,power:3},
 moon:{keep:.55,grey:.7},
 floor:{match:.003,glow:.55,moon:.6,fill:.25,gain:1.4,reach:2.5,rail:{glow:.85,fill:.04,gain:.22}},
 mound:{from:-230,to:-90,low:.35,cool:[.9,.92,1] as const,pool:1.2,reach:3,far:7},
} as const;

const f=(x:number)=>x.toFixed(4),v3=(a:readonly number[])=>`vec3(${a.map(f).join(', ')})`;

/** The pool map at `uv` widened: the larger of the tap there and the mean of four taps `reach` m off (GLSL expression). */
function poolTaps(map:string,rect:string,uv:string,reach:number,far=0):string{
 const t=(dx:number,dy:number)=>`texture2D(${map},${uv}+vec2(${f(dx)},${f(dy)})*${rect}.zw).r`,ring=(r:number)=>`(${t(r,0)}+${t(-r,0)}+${t(0,r)}+${t(0,-r)})`;
 return far?`max(texture2D(${map},${uv}).r,0.15*${ring(reach)}+0.1*${ring(far)})`:`max(texture2D(${map},${uv}).r,0.25*${ring(reach)})`;
}
const inside=(uv:string)=>`step(0.0,${uv}.x)*step(${uv}.x,1.0)*step(0.0,${uv}.y)*step(${uv}.y,1.0)`;

/** Paving, night program, after lights_fragment_end: the moon cut and greyed under the shed (`shed`, a GLSL factor), and the pools'
 *  bright cores. Uses the cluster pools' own uniforms (uClusterPoolMap, uClusterPoolRect). */
export function w38PavingNight(shed:string):string{
 const N=WAVERLEY_W38_NIGHT,M=N.moon;
 return `
// waverley-w38-paving-night-begin (WAVERLEY_W38_NIGHT)
{
 float w38Shed = uStationLampLevel*${shed};
 reflectedLight.directDiffuse = mix(reflectedLight.directDiffuse, vec3(dot(reflectedLight.directDiffuse, vec3(0.2126, 0.7152, 0.0722))), ${f(M.grey)}*w38Shed)*mix(1.0, ${f(M.keep)}, w38Shed);
 reflectedLight.indirectDiffuse = mix(reflectedLight.indirectDiffuse, vec3(dot(reflectedLight.indirectDiffuse, vec3(0.2126, 0.7152, 0.0722))), ${f(M.grey)}*w38Shed)*mix(1.0, ${f(M.keep)}, w38Shed);
 vec2 w38Uv = (vStationLampWorld.xz - uClusterPoolRect.xy)*uClusterPoolRect.zw;
 float w38Pool = texture2D(uClusterPoolMap, w38Uv).r*${inside('w38Uv')};
 totalEmissiveRadiance += uStationLampLevel*${f(N.pool.core)}*pow(w38Pool, ${f(N.pool.power)})*${v3(N.lamp)}*diffuseColor.rgb;
}
// waverley-w38-paving-night-end`;
}
/** The pools' tint uniform after dark: the lamp's colour at `soft` (the pool code multiplies it by its own gain, `gain`). */
export const w38PoolTint=(gain:number):[number,number,number]=>WAVERLEY_W38_NIGHT.lamp.map(k=>k*WAVERLEY_W38_NIGHT.pool.soft/gain) as [number,number,number];

/** The cab road and railings (fittings' draw), night program, after lights_fragment_end. Uniforms uW38Level, uW38PoolMap, uW38PoolRect. */
export function w38FloorNight():string{
 const F=WAVERLEY_W38_NIGHT.floor,pick=(c:readonly number[])=>`step(max(max(abs(vColor.r-${f(c[0]!)}),abs(vColor.g-${f(c[1]!)})),abs(vColor.b-${f(c[2]!)})),${f(F.match)})`;
 return `
// waverley-w38-floor-night-begin (WAVERLEY_W38_NIGHT.floor)
#if defined( USE_COLOR )
{
 float w38Rail = ${pick(rgb(WAVERLEY_PAINT.railing))};
 float w38On = max(${pick(WAVERLEY_W26_CAB_ROAD.color)},w38Rail)*uW38Level;
 if (w38On > 0.0) {
  vec3 w38W = cameraPosition - vViewPosition*mat3(viewMatrix);
  vec2 w38Uv = (w38W.xz - uW38PoolRect.xy)*uW38PoolRect.zw;
  float w38Pool = ${poolTaps('uW38PoolMap','uW38PoolRect','w38Uv',F.reach)}*${inside('w38Uv')};
  totalEmissiveRadiance *= mix(1.0, mix(${f(F.glow)}, ${f(F.rail.glow)}, w38Rail), w38On);
  reflectedLight.directDiffuse *= mix(1.0, ${f(F.moon)}, w38On);
  reflectedLight.indirectDiffuse *= mix(1.0, ${f(F.moon)}, w38On);
  totalEmissiveRadiance += w38On*diffuseColor.rgb*${v3(WAVERLEY_W38_NIGHT.lamp)}*(mix(${f(F.fill)}, ${f(F.rail.fill)}, w38Rail)*${inside('w38Uv')} + mix(${f(F.gain)}, ${f(F.rail.gain)}, w38Rail)*w38Pool);
 }
}
#endif
// waverley-w38-floor-night-end`;
}

/** The west fans' fill (waverley-night.ts, wave 28's block): the factor and tint by world x `x` (GLSL vec3 expression). */
export function w38MoundFill(x:string):string{
 const M=WAVERLEY_W38_NIGHT.mound,near=`smoothstep(${f(M.from)}, ${f(M.to)}, ${x})`;
 return `(mix(${f(M.low)}, 1.0, ${near})*mix(${v3(M.cool)}, vec3(1.0), ${near}))`;
}
/** The canopy lamps' pools on the west fans, in the lamps' colour (GLSL vec3 expression of world xz `p`): uniforms uW38PoolMap, uW38PoolRect. */
export function w38MoundPool(p:string):string{
 const M=WAVERLEY_W38_NIGHT.mound;
 return `(${v3(WAVERLEY_W38_NIGHT.lamp)}*${f(M.pool)}*${poolTaps('uW38PoolMap','uW38PoolRect',`((${p}-uW38PoolRect.xy)*uW38PoolRect.zw)`,M.reach,M.far)}*${inside(`((${p}-uW38PoolRect.xy)*uW38PoolRect.zw)`)})`;
}
