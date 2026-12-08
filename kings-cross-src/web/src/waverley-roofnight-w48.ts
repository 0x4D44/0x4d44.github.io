// Waves 47-48 (wave 47's unscored pass 3, taken up in wave 48), station roof from above at night (S1; both 8095ac11 station baselines: "the slopes read as striped boards",
// night wv-roof-from-north-bridge x 560-1200 y 470-600). One night shader block, no geometry, no draw:
//  - w48RoofNightChunk: inside wave 38's night glass block (the mapped roofs' night program only), after wave 45, the regular
//    ridge-bright / gutter-black band on every slope eased, the glow through the glass tied to the hall's light below (brighter and
//    warmer over the lit platform runs), and the glass a darker field ruled by uneven bars a little darker than it (wave 48: no glints);
//  - w48SheetNightChunk: the same glow on the sheeted slopes and walkway decks (the strips' night program), their ribs eased.
import {WAVERLEY_ROOF_PROFILE,WAVERLEY_W38_NIGHT_GLASS,WAVERLEY_W39_GLASS} from './waverley-roof.ts';
import {WAVERLEY_W40_GLASS,WAVERLEY_W40_NIGHT} from './waverley-roof-w40.ts';
import {WAVERLEY_W41_NIGHT} from './waverley-roofglass-w41.ts';
import {WAVERLEY_W42_WALKWAY,WAVERLEY_W42_WALKWAY_NIGHT} from './waverley-roof-w42.ts';
import {WAVERLEY_W46_WALKWAY_NIGHT} from './waverley-gables-w46.ts';
import {WAVERLEY_W44_ROOFNIGHT} from './waverley-roofnight-w44.ts';

const f=(v:number)=>v.toFixed(4);

/** Wave 47, S1 night. MEASURED on BASE 8095ac11's night capture, x 700-800: the near slopes run ~70-85 luma under each ridge to 0-12
 *  at the gutter, every row alike (one bright band, one black band, every ~30 px), the bars ~6 px apart at ~.6 of the pane. The band is
 *  the product of three gutter-to-ridge grades stacked by waves 38, 40 and 41 (`grade`, below): ~22x linear from gutter to ridge on
 *  the resolved near panes. Where the eye looks west over the roof within wave 41's `dist` (waves 41/44's gates), night program only
 *  (x uStationLampLevel):
 *  - `ease`: that compound grade G(up) (recomputed here from the three constants; their blocks are unchanged) raised to -`ease` and
 *    renormalised to mean 1 over the slope (linear, MEAN computed below), wave 41's share only where wave 41 drew it (its resolve),
 *    so the gutter-to-ridge ratio falls to ~22^(1-ease) and the slope's mean light holds;
 *  - `field`: a slow two-octave value field over the roof's plan (`cell[0]` m, then `cell[1]` m at `octave` of the weight), turned
 *    `turn` rad off the ridge line so it never lines up with the slopes or bays, stretched by `stretch` about .5 and mapped to a level
 *    `level[0]`-`level[1]` (mean ~1): some stretches of glass glow, others lie dim, across and along the rows;
 *  - the hue luma-preserving toward `warm` where the field is bright and `cool` where dim, by `tint`, so the glow pools warm unevenly.
 *  ASSUMED factors, set against those MEASURED numbers. */
// Pass 2 (own r1 capture: 1.55% of the view changed, the near slope x 760 y 520-590 moved 2-7 luma, the band and bars as BASE):
// `ease` .4 -> .6, `level` .6-1.45 -> .4-1.8, `stretch` 1.7 -> 2.2, `tint` .55 -> .7.
// Scored pass 2: the field (`cell`, `octave`, `turn`, `stretch`, `level`, `tint`) withdrawn for WAVERLEY_W48_GLASS's glow below.
export const WAVERLEY_W48_ROOFNIGHT={ease:.6,warm:[1.25,.98,.66] as const,cool:[.84,.98,1.3] as const} as const;
/** Scored pass 2 (w48 roofnight p1 score, HOLD: "the near and central slopes, x 560-960 y 470-600, still evenly spaced, equally
 *  contrasted board ribs under a warm wash; the glow patches not tied to anything in the scene; the roof ~4% dimmer, mean 38.6 -> 37.2").
 *  The slow noise field is withdrawn. In its place, on the glass (night program, the same gate):
 *  - `glow`: the under-glow tied to the hall's own light under the glass (waverley-night.ts interiorLight after its bay closing, kept as
 *    w48RoofLight; no new texture tap): x `level[0]` where it is `lit[0]` or less (toward the walls, nothing below) to `level[1]` by
 *    `lit[1]` (over the lit platform runs), the hue toward `warm` over the runs and `cool` away from them by `tint`;
 *  - `bars`: on wave 39's own bar ruling (its levels, widths and resolve recomputed here; its block unchanged), the glass between the bars
 *    x `pane` (a darker field) and each bar lifted x (1 + `glint` x s) from the near-black wave 38/39/45 leave it at (~.3 of the pane) to a
 *    thin bright glint, s per bar from a hash: `faint` for most, 1 for a share `strong` of them, and a sparse catch (+1) on one bar-lap in
 *    `1-catch[0]` (laps `catch[1]` m up the slope), all x the glow's level, so the bars differ in brightness and do not read as equal ribs.
 *  ASSUMED factors; the mean set against BASE's box mean (scorer: 38.6). */
// Scored pass 3 (w48 roofnight p2 score, HOLD: the box x 560-1200 y 470-600 mean 37.2 -> 45.0, the field between glints 34.7 -> 38.3,
// median 38 -> 44, the far rows y 385-470 p90 57 -> 71; warm amber planks with white streaks; a regular period still under the glints,
// 75 px at y 505 and 100 px at y 540; asks: glass median ~25-30 in x 560-960, the glints bringing the mean back to ~37-38 and no
// higher, no regular period, the warmth only over the lit runs, the glints dimmer away from lamps): `pane` .82 -> .5 and `level`
// .6-1.55 -> .5-1.2 (the field ~.47 linear of p2's, ~.7 displayed); the warmth over `warmLit` of the light only; the glints x `glint` 4.5
// x (`away` + (1-`away`) x the glow's position), so they fade away from the lamps; and wave 44's bay pool (WAVERLEY_W44_ROOFNIGHT.pool, a
// cosine every 7.2 m along the ridge: the 75-100 px period) divided back out (its level, seam blend and knee recomputed; its block unchanged).
// Wave 48 (both f3d31027 station baselines, S1 night: "the slopes read as striped boards", x 560-1200 y 470-600; brief: median ~25-30 in
// x 560-960 (BASE MEASURED 34.9), no regular 75/100 px period, no sparkle-prone 1 px glints): wave 47's unscored pass 3 taken up with
// its glints withdrawn (own r1: lifting the bars toward the glass read as bright streaks, median 34.9 -> 36.6): wave 39's bars are left
// as BASE draws them, dark on glass x `pane`, and the sheeted slopes and decks x WAVERLEY_W48_SHEETNIGHT.dim. ASSUMED factors.
// Own r3 (MEASURED, x 560-960 y 470-600): median 31.4 at pane .5 / dim .6, over the brief's 25-30: pane .5 -> .4, dim .6 -> .47.
export const WAVERLEY_W48_GLASS={lit:[.05,.6] as const,warmLit:[.35,.8] as const,level:[.5,1.2] as const,tint:.6,pane:.4} as const;

/** The compound night grade from gutter (up 0) to ridge (up 1): wave 40's, wave 38's fold and (where resolved) wave 41's. */
export function w48Grade(up:number,res41:number):number{
 const G40=WAVERLEY_W40_NIGHT,F=WAVERLEY_W38_NIGHT_GLASS.fold,G41=WAVERLEY_W41_NIGHT.grade,s=up*up*(3-2*up);
 return (G40.grade[0]+(G40.grade[1]-G40.grade[0])*Math.pow(up,G40.power))*(F[0]+(F[1]-F[0])*s)*(1+res41*(G41[0]+(G41[1]-G41[0])*up-1));
}
/** mean(G)/mean(G^(1-ease)) over the slope, so G x MEAN x G^-ease keeps the slope's mean. */
export function w48Mean(res41:number):number{
 const e=WAVERLEY_W48_ROOFNIGHT.ease,n=2000;let a=0,b=0;
 for(let i=0;i<n;i++){const g=w48Grade((i+.5)/n,res41);a+=g;b+=Math.pow(g,1-e);}
 return a/b;
}

/** The under-glow from the hall's light `light` (a float, 0-1): declares w48T (0-1) and w48L (the level x hue, a vec3). */
function w48Glow(light:string):string{
 const N=WAVERLEY_W48_ROOFNIGHT,G=WAVERLEY_W48_GLASS;
 const wl=.2126*N.warm[0]+.7152*N.warm[1]+.0722*N.warm[2],cl=.2126*N.cool[0]+.7152*N.cool[1]+.0722*N.cool[2];
 return `  float w48T = smoothstep(${f(G.lit[0])},${f(G.lit[1])},${light});
  float w48Warm = ${f(G.tint)}*(2.0*smoothstep(${f(G.warmLit[0])},${f(G.warmLit[1])},${light})-1.0);
  vec3 w48L = mix(${f(G.level[0])},${f(G.level[1])},w48T)*mix(vec3(1.0),w48Warm>0.0?vec3(${N.warm.map(v=>f(v/wl)).join(',')}):vec3(${N.cool.map(v=>f(v/cl)).join(',')}),abs(w48Warm));`;
}
/** Where the eye looks west over the roof within wave 41's `dist` (waves 41/44's gates), x `level`. */
function w48Gate(world:string,level:string):string{
 const W=WAVERLEY_W39_GLASS.west,A=WAVERLEY_W40_GLASS.above,D=WAVERLEY_W41_NIGHT.dist;
 return `  vec3 w48Eye = cameraPosition-${world};
  float w48Gate = ${level}*smoothstep(${f(W[0])},${f(W[1])},normalize(w48Eye).x)*smoothstep(${f(A[0])},${f(A[1])},w48Eye.y)*(1.0-smoothstep(${f(D[0])},${f(D[1])},length(w48Eye)));`;
}
export function w48RoofNightChunk():string{
 const N=WAVERLEY_W48_ROOFNIGHT,P=WAVERLEY_ROOF_PROFILE,G40=WAVERLEY_W40_NIGHT,F=WAVERLEY_W38_NIGHT_GLASS.fold,V=WAVERLEY_W41_NIGHT,G=WAVERLEY_W48_GLASS,R=WAVERLEY_W44_ROOFNIGHT;
 return `// waverley-roofnight-w48-begin (wave 47, WAVERLEY_W48_ROOFNIGHT)
if (abs(vStationLampNormal.x) > 0.10 && uStationLampSnow < 1.0) {
${w48Gate('vStationLampWorld','uStationLampLevel')}
  // 0 at the gutter, 1 at the ridge, on either slope (wave 40's and wave 41's coordinate)
  float w48Up = 1.0-2.0*abs(fract((vStationLampWorld.x-${f(P.phase)})/${f(P.pitch)})-0.5);
  // wave 41's resolve: its grade is drawn only where a sheet spans its px
  float w48Res = 1.0-smoothstep(${f(1/V.px[1])},${f(1/V.px[0])},max(fwidth(vStationLampWorld.x/${f(P.pitch/2/V.panes)}),1e-5));
  float w48G = (${f(G40.grade[0])}+${f(G40.grade[1]-G40.grade[0])}*pow(w48Up,${f(G40.power)}))*mix(${f(F[0])},${f(F[1])},smoothstep(0.0,1.0,w48Up))
    *(1.0+w48Res*(${f(V.grade[0])}+${f(V.grade[1]-V.grade[0])}*w48Up-1.0));
  float w48Ease = mix(${f(w48Mean(0))},${f(w48Mean(1))},w48Res)*pow(w48G,-${f(N.ease)});
${w48Glow('w48RoofLight')}
  float w48Bar = ${f(G.pane)}; // wave 48: the glass field darker, wave 39's bars left as they are (no glints, no lift)
  // wave 44's bay pool taken back out (its hash, seam blend, pool and knee as wave 44 draws them): the level with the pool over without
  float w48Bay = floor(vStationLampWorld.z/${f(R.bay)});
  float w48Tb = fract(vStationLampWorld.z/${f(R.bay)});
  float w48Slope = floor((vStationLampWorld.x-${f(P.phase)})/${f(P.pitch/2)});
  float w48Ph = fract(sin(dot(vec2(w48Slope,w48Bay),vec2(39.3468,11.1351)))*24634.6345);
  float w48Pn = fract(sin(dot(vec2(w48Slope,w48Bay+(w48Tb<0.5?-1.0:1.0)),vec2(39.3468,11.1351)))*24634.6345);
  w48Ph = mix(0.5*(w48Ph+w48Pn),w48Ph,smoothstep(0.0,${f(R.seam)},min(w48Tb,1.0-w48Tb)*${f(R.bay)}));
  float w48V = mix(${f(R.vary[0])},${f(R.vary[1])},w48Ph);
  float w48Vp = w48V*mix(${f(R.pool[0])},${f(R.pool[1])},0.5-0.5*cos(6.2831853*w48Tb));
  w48V = w48V>${f(R.knee)}?${f(R.knee)}+${f(R.over)}*(w48V-${f(R.knee)}):w48V;
  w48Vp = w48Vp>${f(R.knee)}?${f(R.knee)}+${f(R.over)}*(w48Vp-${f(R.knee)}):w48Vp;
  vec3 w48K = w48Ease*w48L*w48Bar*w48V/max(w48Vp,1e-3);
  w48K = mix(vec3(1.0),w48K,w48Gate);
  totalEmissiveRadiance *= w48K;
  diffuseColor.rgb *= w48K; // the lights are summed after this block
}
// waverley-roofnight-w48-end`;
}

/** Pass 3 (own r2 capture: the near slopes that stayed exactly BASE, wv-roof-from-north-bridge x 600-1200 y 545-600, are wave 4's sheeted
 *  slopes, WAVERLEY_STATION_ROOF_LOOK.solidSlopes 84/60/48 m, on the strips program: ribbed metal at 0.3 m, each rib a lit and a dark
 *  strip, lit at night by wave 22's warm valley glow, so they ARE the striped boards). On those sheets only (wave 22's own test: the
 *  sheet or seam tone, sloped), at night, behind the same west gate: the ribs' lit and dark strips taken `seam` of the way to the sheet's
 *  tone (so the ribbing reads as fine texture, not planks), and the sheet's light varied by the same glow as the glass (scored
 *  pass 2: the hall's light under it, wave 22's own map, in place of the field). Night program only (x uW22ValleyLevel). ASSUMED. */
// Pass 4 (own r3 capture: the field moved the glass x .42-1.58 (p5-p95, HEAD/BASE luma) but the bright slatted bands beside the near
// ridges, x 560-1200 y 470-490 and 545-575, stayed exactly BASE: wave 42's walkway decks, WAVERLEY_W42_WALKWAY.deck, the band wave 46
// pooled bay by bay): the decks take the same glow (not the rib ease), so their glow lies uneven with the glass beside them.
// Wave 48: the sheets and decks darker with the glass, x `dim` (own r1: their median held the box's at BASE). ASSUMED.
export const WAVERLEY_W48_SHEETNIGHT={seam:.65,dim:.47} as const;
export function w48SheetNightChunk(solid:{tone:readonly number[];seams:{light:number;dark:number}}):string{
 const t=solid.tone[0]!,L=solid.seams.light,D=solid.seams.dark,k=WAVERLEY_W48_SHEETNIGHT.seam,m=WAVERLEY_W48_SHEETNIGHT.dim;
 const is=(v:number)=>`step(abs(vColor.r-${f(v)}),0.004)`,d=WAVERLEY_W42_WALKWAY.deck[0],Nw=WAVERLEY_W42_WALKWAY_NIGHT,K46=WAVERLEY_W46_WALKWAY_NIGHT,R=WAVERLEY_W44_ROOFNIGHT;
 return `// waverley-sheetnight-w48-begin (wave 47, WAVERLEY_W48_SHEETNIGHT)
#ifdef USE_COLOR
float w48Deck = step(abs(vColor.r-${f(d)}),0.003)*step(abs(vColor.g-${f(d)}),0.003); // the deck's tone (wave 46's test, on r and g)
if ((abs(vW22ValleyN.x) > 0.1 && vW22ValleyN.y > 0.5 && ${is(t)}+${is(L)}+${is(D)} > 0.5) || w48Deck > 0.5) {
${w48Gate('vW22ValleyWorld','uW22ValleyLevel')}
${w48Glow('texture2D(uW22ValleyLight,(vW22ValleyWorld.xz-uW22ValleyRect.xy)*uW22ValleyRect.zw).r')}
  // the rib's strip toward the sheet: x (t/strip), WAVERLEY_W48_SHEETNIGHT.seam of the way (vColor.r is the strip's own tone)
  float w48Rib = mix(mix(1.0,${f(t)}/max(vColor.r,1e-3),${f(k)}),1.0,w48Deck);
  // wave 48: wave 46's bay pool on the deck (a cosine every 7.2 m: the 75-100 px period beside the near ridges) taken back out, its
  // slatted glow recomputed as wave 46 draws it (its block unchanged): the pool's share of the emission replaced by mean 1
  float w48U = vW22ValleyWorld.z/${f(Nw.slat)};
  float w48Fw = max(fwidth(w48U),1e-4);
  float w48Was = 1.0-clamp(((floor(w48U+0.5*w48Fw)*${f(Nw.cover)}+min(fract(w48U+0.5*w48Fw),${f(Nw.cover)}))-(floor(w48U-0.5*w48Fw)*${f(Nw.cover)}+min(fract(w48U-0.5*w48Fw),${f(Nw.cover)})))/w48Fw,0.0,1.0);
  float w48Pool = mix(${f(R.pool[0])},${f(R.pool[1])},0.5-0.5*cos(6.2831853*fract(vW22ValleyWorld.z/${f(R.bay)})));
  float w48In = texture2D(uW22ValleyLight,(vW22ValleyWorld.xz-uW22ValleyRect.xy)*uW22ValleyRect.zw).r;
  totalEmissiveRadiance += w48Gate*w48Deck*mix(${f(1-Nw.cover)},w48Was,${f(K46.keep)})*(1.0-w48Pool)*mix(${f(Nw.fade[0])},${f(Nw.fade[1])},w48In)*vec3(${Nw.glow.map(f).join(',')});
  diffuseColor.rgb *= mix(vec3(1.0),${f(m)}*w48Rib*w48L,w48Gate);
  totalEmissiveRadiance *= mix(vec3(1.0),${f(m)}*w48L,w48Gate);
}
#endif
// waverley-sheetnight-w48-end`;
}
