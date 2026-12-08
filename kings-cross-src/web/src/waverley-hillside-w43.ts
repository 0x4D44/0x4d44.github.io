// Wave 43, hillside (C4, C6; both 38ed197f city baselines, wv-calton-hill-d2 against R-wv3-d2, wv-calton-hill-panorama against R-wv3-c):
//  1. Modern blocks (d2 x 645-1280, y 363-440) "repetitive office grids": withdrawn at landing pass 1 (waverley-w43-hillside-p1-score.md
//     HOLD: the window types turned ribbon glass into punched stone, d2 x 797-895 dark glass 48% to 10%). A non-ribbon face must stay in
//     the W20 punched ranges (width <= 1.45 of the map's window) and every ribbon face is pinned to MODERN_GLASS exactly
//     (waverley-city-w20-fabric.test.ts:51, waverley-city-w21-fabric.test.ts:29), so glass-tone or band-height variety needs a ruling.
//  2. Hillside crowns (d2 x 0-390, y 235-400) "bright clones": a share of the hill's crowns in shade, a few lit yellower, and each
//     crown broad-and-low or narrow, its height never raised (WAVERLEY_W43_CROWNS).
//  3. The panorama slope (x 0-1000, y 580-800) "uniform saturated tufted turf": broad zones of shade and a little less saturation over
//     the turf, and a trodden path across the slope, its grass short and drier (WAVERLEY_W43_TURF).
// No triangles, no draws: instance tones and scales, and one shader function.
// Wave 44 (waverley-calton-w44.ts): the path's edge softer (its fine break .7 to WAVERLEY_W44_PATH.breakAmp, the edge over W44's wider
// smoothstep), its far end tapered, its earth darker, mottled, rutted and damp at the margins.
import {WAVERLEY_W44_PATH,w44Half,w44PathGlsl} from './waverley-calton-w44.ts';

/** Hillside crowns. W36/W38's spread (CALTON_HILL_TONE.spread .32) and W40's sizes still read as one bright crown repeated: every crown
 *  lit the same from above, one rounded form. R-wv3-d2's hillside holds whole crowns in shade among lit ones, a few yellower. A crown on
 *  the hill (the W40 weight) is, by a hash, in `shade` (share, factor) or `lit` (share, factor; red up by `warm`, never past the W6 cap
 *  .97 of green), and its form takes an aspect `aspect` ([lo, hi]): over 1 broader by its root and lower by `flat` power, under 1 only
 *  narrower; its height never grows (no crown rises over the monuments or the Governor's House). ASSUMED. */
export const WAVERLEY_W43_CROWNS={shade:[.38,.6] as const,lit:[.14,1.12] as const,warm:1.06,redCap:.97,aspect:[.72,1.5] as const,flat:.7,seed:[431,432] as const} as const;
/** A hill crown's tone factor applied to `col` (linear rgb, in place), from a hash `r` and the W40 weight `w`. */
export function w43CrownTone(col:{r:number;g:number;b:number},r:number,w:number):void{
 const C=WAVERLEY_W43_CROWNS,k=r<C.shade[0]?C.shade[1]:r>1-C.lit[0]?C.lit[1]:1,u=Math.min(1,Math.max(0,w)),m=1+(k-1)*u,warm=r>1-C.lit[0]?1+(C.warm-1)*u:1;
 col.g*=m;col.b*=m;col.r=warm>1?Math.min(col.r*m*warm,Math.max(col.r*m,col.g*C.redCap)):col.r*m;
}
/** A hill crown's [across, height] scale, from a hash `r` and the W40 weight `w`. */
export function w43CrownAspect(r:number,w:number):[number,number]{
 const C=WAVERLEY_W43_CROWNS,a0=C.aspect[0]+(C.aspect[1]-C.aspect[0])*r,a=1+(a0-1)*Math.min(1,Math.max(0,w));
 return a>=1?[Math.sqrt(a),Math.pow(a,-C.flat)]:[a,1];
}

/** Panorama turf. MEASURED (38ed197f capture, x 0-1000, y 580-800): see the handoff. ASSUMED (no photo shows the slope in summer;
 *  R-wv3-c's lawns and Calton's own worn tracks): broad zones `zone` m across (stretched down the panorama's line of sight, as
 *  WAVERLEY_W42_TURF, `along`) take the turf from `shade[0]` to `shade[1]` of its value, the shaded ones `desat` greyer; and a trodden
 *  path, half-width `path.half` m (soft over `path.soft`), along q.y = a + b q.x + c sin(d q.x) in the hill grass's frame (q = x - 360,
 *  z + 295; MEASURED by projection through the frozen panorama camera: from about (363, -294) 6 m out, frame x ~100, to (351, -295)
 *  14 m out, x ~900), where the turf stands `path.short` of its height and its colour `path.dry` of the way to `path.tone`. */
// own capture c1: the path read as a dark rut (its short turf drawn deep in the relief, the relief's shade): `short` .3 to .5, `tone`
// a paler dry earth, `half` .42 to .5; the zones 5 to 4 m, so more than one band shows on the slope
// own capture c2 (MEASURED, panorama night mean 12.8 against BASE's 13.0): the zones' mean back to 1, `shade` .7-1.1 to .8-1.2
// Landing pass 2 (waverley-w43-hillside-p1-score.md: "paler greyer earth, irregular width and broken edges, a lighter worn verge"): the
// half-width wanders `wander` (two sines along the path, .45-1.55 of `half`); the edge is broken by a tuft noise `breakAmp` over
// `breakCell` m, so grass tufts cut into the earth; the earth `tone` a pale grey-tan (luma about 1.5 of the turf's, was a brown
// .10, .088, .055); and a worn verge out to `verge.reach` times the half-width takes paler, greyer, shorter grass (`verge.lift`, `verge.grey`,
// `verge.short`). ASSUMED, after Calton's own trodden desire lines.
// Landing pass 3 (waverley-w43-hillside-p2-score.md, MEASURED on c6 itself): the path (116,111,94) at the turf's luma, only
// desaturated (the relief's light, about 1.25 of the diffuse, lit the earth as dim as the turf's tips); the verge (84,92,66) darker and
// frosted (its shortened turf drawn deeper in the relief, then greyed); the grass at the path's upper edge an even comb (the height cut
// followed the smooth edge, only the colour edge was broken). So: the earth `tone` a pale buff about 1.5 of the turf's luma on the
// capture (sRGB target about 165 against 112); the verge warmed toward straw (`warm`, `grey` .45 to .1), lifted `lift` 1.3 and not
// shortened (`short` 0); and the height cut takes the same broken edge as the colour, plus a coarser `breakCoarse` noise over
// `breakCoarseCell` m, so the tips along the edge stand at uneven heights.
// W44 pass 2 (landing scorer, waverley-w44-calton-p1-score.md: "make the panorama slope zones read more strongly"): `shade` .8-1.2 to
// .72-1.28, the mean still 1 (the night view's mean held)
export const WAVERLEY_W43_TURF={zone:4,along:3,shade:[.72,1.28] as const,desat:.3,path:{a:.45,b:.0885,c:.35,d:.5,half:.5,soft:.18,wander:[[.35,1.3,.7],[.2,3.1,2]] as const,breakAmp:.7,breakCell:.25,breakCoarse:.5,breakCoarseCell:.9,short:.5,dry:.9,tone:[.36,.3,.19] as const,verge:{reach:2.6,lift:1.3,grey:.1,warm:[1.12,1.04,.86] as const,share:.75,short:0}}} as const;
const halfAt=(qx:number)=>{const P=WAVERLEY_W43_TURF.path;return w44Half(P.half*(1+P.wander.reduce((a,[k,w,o])=>a+k*Math.sin(w*qx+o),0)),qx);}; // W44 C6: the far end tapered (WAVERLEY_W44_PATH.taper)
const centre=(qx:number)=>{const P=WAVERLEY_W43_TURF.path;return P.a+P.b*qx+P.c*Math.sin(P.d*qx);};
const band=(d:number,h:number)=>{const P=WAVERLEY_W43_TURF.path,t=Math.min(1,Math.max(0,(h+P.soft-d)/(2*P.soft)));return t*t*(3-2*t);};
/** 0-1, the path's weight at q (TS twin of the GLSL w43Path). */
export function w43PathAt(qx:number,qy:number):number{return band(Math.abs(qy-centre(qx)),halfAt(qx));}
/** 0-1, the worn verge's weight at q, path included (TS twin of the GLSL w43Verge). */
export function w43VergeAt(qx:number,qy:number):number{return band(Math.abs(qy-centre(qx)),halfAt(qx)*WAVERLEY_W43_TURF.path.verge.reach);}
/** After dark (MEASURED, c7 night: the path 31-33 luma against the turf's 15, twice the turf where by day it is 1.45): the earth
 *  `night` of its day tone, so the night path keeps about its day ratio to the turf and the slope is not washed. The night program
 *  (waverley-w38-calton.ts, after dark only) defines W43_PATH_NIGHT; the day program's arithmetic is unchanged. ASSUMED. */
export const WAVERLEY_W43_PATH_NIGHT={night:.55} as const;
export const W43_PATH_NIGHT_DEFINE='\n#define W43_PATH_NIGHT';
const f=(v:number)=>v.toFixed(4),W44P=WAVERLEY_W44_PATH;
/** GLSL: `float w43Path( vec2 q )`, `float w43Verge( vec2 q )`, `float w43Edge( vec2 q, float p )` (the broken edge), `float w43Worn( vec2 q )` (the turf's shortening) and
 *  `vec3 w43Turf( vec2 q, vec3 c, float p, float v )` (WAVERLEY_W43_TURF). Needs tuftNoise. */
export function w43TurfGlsl(look:readonly [number,number]):string{
 const T=WAVERLEY_W43_TURF,P=T.path,V=P.verge,[dx,dz]=look;
 const half=`w44Half( ${f(P.half)} * ( 1.0 ${P.wander.map(([k,w,o])=>`+ ${f(k)} * sin( ${f(w)} * q.x + ${f(o)} )`).join(' ')} ), q.x )`; // W44 C6: WAVERLEY_W44_PATH.taper
 const d=`abs( q.y - ( ${f(P.a)} + ${f(P.b)} * q.x + ${f(P.c)} * sin( ${f(P.d)} * q.x ) ) )`;
 return `${w44PathGlsl()}// waverley-w43-turf-begin (WAVERLEY_W43_TURF)
float w44PathS( vec2 q ) { return ${d} / max( ${half}, 1e-3 ); }
float w43Band( float d, float h ) { return 1.0 - smoothstep( h - ${f(P.soft)}, h + ${f(P.soft)}, d ); }
float w43Path( vec2 q ) { return w43Band( ${d}, ${half} ); }
float w43Verge( vec2 q ) { return w43Band( ${d}, ${f(V.reach)} * ${half} ); }
float w43Edge( vec2 q, float p ) { return smoothstep( ${f(W44P.edge[0])}, ${f(W44P.edge[1])}, p + ${f(W44P.breakAmp)} * ( tuftNoise( q / ${f(P.breakCell)} + 5.1 ) - 0.5 ) + ${f(P.breakCoarse)} * ( tuftNoise( q / ${f(P.breakCoarseCell)} + 2.2 ) - 0.5 ) ); }
float w43Worn( vec2 q ) { return max( ${f(1-P.short)} * w43Edge( q, w43Path( q ) ), ${f(V.short)} * w43Verge( q ) ); }
vec3 w43Turf( vec2 q, vec3 c, float p, float v ) {
 vec2 s = vec2( ${f(-dz)} * q.x + ${f(dx)} * q.y, ( ${f(dx)} * q.x + ${f(dz)} * q.y ) / ${f(T.along)} ) / ${f(T.zone)};
 float z = smoothstep( 0.3, 0.7, 0.65 * tuftNoise( s + 2.7 ) + 0.35 * tuftNoise( s * 2.1 + 8.3 ) );
 float k = mix( ${f(T.shade[0])}, ${f(T.shade[1])}, z );
 float l = dot( c, vec3( 0.2126, 0.7152, 0.0722 ) );
 c = mix( c, vec3( l ), ${f(T.desat)} * ( 1.0 - z ) ) * k;
 float e = w43Edge( q, p );
 float g = dot( c, vec3( 0.2126, 0.7152, 0.0722 ) );
 c = mix( c, mix( c, vec3( g ), ${f(V.grey)} ) * vec3( ${V.warm.map(f).join(', ')} ) * ${f(V.lift)}, ${f(V.share)} * v * ( 1.0 - e ) );
 vec3 w43E = vec3( ${P.tone.map(f).join(', ')} );
#ifdef W43_PATH_NIGHT
 w43E *= ${f(WAVERLEY_W43_PATH_NIGHT.night/W44P.earth)}; // W44 C6: W44's day earth (WAVERLEY_W44_PATH.earth) undone after dark (own capture c1: the night path 0.86 of the turf, BASE 1.41)
#endif
 return mix( c, w44Earth( q, w43E, w44PathS( q ) ) * ( 0.85 + 0.3 * tuftNoise( q / 0.3 + 1.3 ) ), ${f(P.dry)} * e ); // W44 C6: darker, mottled, rutted, damp margins (WAVERLEY_W44_PATH)
}
// waverley-w43-turf-end
`;
}
