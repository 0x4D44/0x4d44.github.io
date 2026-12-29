// Waverley wave 50, Castle crag upper face (C6, C1; both 9fbd9a3b city baselines: "upper Castle crag (480-900, 395-480): still large
// faceted grey plates. wv3-a shows brown lit basalt with trees climbing it"; the w49 cragscrub p1/p2 scorers: joints "faint streaks
// rather than columns", the scrub a soft blanket on sheer faces, the band under the floodlit wall near-black at night; owner's ruling
// 2026-12-02: the crag may be rebuilt toward R-wv3-a). No geometry, no draw: three terms in both rock programs, after the W39 vegetation
// and around the w49 scrub (waverley-cragscrub-w49.ts):
//  - vertical jointing: the steep rock cut into columns a few metres wide, each lit toward its sunward arris and dark in the joint on its
//    shade side, broken into segments whose tops are lit lips over a shadow; the lit faces kept at BASE's brightness (the multiplier's mean
//    held near 1), and the bare rock warmed slightly toward grey-brown;
//  - the scrub kept to slopes under about 60 degrees and to creases that are not sheer, its edge feathered by a noise, not cut at a facet;
//  - after dark the scrub just under the floodlit wall takes the flood's spill, falling off downward.

/** ASSUMED forms, after R-wv3-a (MEASURED in memory there: the upper rock in narrow vertical columns with dark joints, brown-grey where lit).
 *  The castle view sees the face at about 0.29 m a pixel (MEASURED, own BASE capture: the crag's 256 m relief over its screen span), so
 *  `period` m a column (10 px, inside the brief's 6-12 px), `wander` columns of drift up the face, `groove` the joint's share of a column
 *  (0.84 m, about 3 px: no sub-3 px line to bead), `grooveDark` its darkening, `drop` the share of joints that stop for a segment; `ramp`
 *  the column face from its shade edge to its lit arris; `seg` the segment length (m, min and spread), `lip` and `under` the lit lip's and
 *  the shadow's share of a segment (at least 0.6 m each, 2 px) and their weights; `tone` a segment's own tone spread; `norm` the lift that
 *  holds the mean at 1 (so the lit facets stay as bright as BASE); `steep` the normal y over which the jointing gives way to treads;
 *  `fade` the column's fwidth over which it fades (narrower than about 4 px it goes, so the far views do not alias); `veg` the W39
 *  vegetation weight over which it gives way; `warm` the bare rock's tint toward grey-brown (linear multipliers). */
export const CRAG_UPPER_W50={period:3,wander:.35,groove:.28,grooveDark:.5,drop:.3,ramp:[.82,1.14] as [number,number],
 seg:[4,5] as [number,number],lip:.15,lipLift:.1,under:.15,underDark:.14,tone:.12,norm:1.125,steep:[.45,.7] as [number,number],
 fade:[.12,.3] as [number,number],veg:[.2,.6] as [number,number],warm:[1.08,1,.87] as const,
 /** W50 pass 3 (landing scorer on 6e5605b2f): `stagger` m a column's segments start offset by, `tilt` how far a lip slopes across its column (m per column),
  *  so no lip band lines up with its neighbours'; `shade` the rock's darkening where its baked relief is in shadow (albedo under `shadeAt` of the
  *  basalt's linear luma, CASTLE_BASALT.tone 92,92,86 about .107), the lit faces untouched; `crown` the scrub's lit top by day (linear yellow-green) */
 stagger:23,tilt:1.6,shade:.82,shadeAt:[.06,.11] as [number,number],crown:[.1,.11,.03] as const,
 /** the scrub's slope mask: cover from `slope` (normal y, jittered by `slopeJitter`), in creases only where the face is past `creaseUp` */
 slope:[.3,.5] as [number,number],slopeJitter:.14,creaseUp:[.1,.3] as [number,number],crease:.8,cap:.55,
 /** night: the scrub's tone under the wall flood, `spill` times its day tone at the top of the band `spillY` (world m), easing to w49's night below */
 spill:1,spillY:[46,56] as [number,number]} as const;

import {CRAG_BREAK_W51,cragBreakGlsl} from './waverley-cragbreak-w51.ts'; // W51 C6/C1: the crag broken into stepped rock

const f=(v:number)=>v.toFixed(3),clamp=(v:number)=>v<0?0:v>1?1:v,ease=(a:number,b:number,v:number)=>{const t=clamp((v-a)/(b-a));return t*t*(3-2*t);};

/** The joint's multiplier on the rock (no noise, no fade) at column fraction `fc`, segment fraction `fs`, the joint present `on`, a segment tone `h` in [0,1). */
export function cragUpperJointMul(fc:number,fs:number,on:number,h:number):number{
 const C=CRAG_UPPER_W50,groove=(fc<C.groove?1:0)*on,ramp=C.ramp[0]+(C.ramp[1]-C.ramp[0])*fc;
 return C.norm*ramp*(1+C.tone*(h-.5))*(1-C.grooveDark*groove)*(1+C.lipLift*(fs>1-C.lip?1:0))*(1-C.underDark*(fs<C.under?1:0));
}
/** The w49 scrub cover's share kept on a face rising `ny` (no jitter) with crease weight `crease`: 0 on a sheer open face. */
export function cragUpperSlope(ny:number,crease:number):number{
 const C=CRAG_UPPER_W50;return Math.max(ease(C.slope[0],C.slope[1],ny),C.crease*crease*ease(C.creaseUp[0],C.creaseUp[1],ny));
}
/** The scrub's night tone factor at world height `y`: `low` (w49's night, CRAG_SCRUB_W49.night) low on the face, up to `spill` under the wall. */
export function cragUpperNight(y:number,low:number):number{
 const C=CRAG_UPPER_W50;return low+(C.spill-low)*ease(C.spillY[0],C.spillY[1],y);
}

/** The GLSL (after cragScrubGlsl, whose noise it uses): the jointing, the slope mask and the night spill (`low` w49's night). */
export function cragUpperGlsl(low:number):string{
 const C=CRAG_UPPER_W50;
 return `float cragUpperHash( float x ) { return fract( sin( x * 127.1 + 3.7 ) * 43758.5453 ); }
${cragBreakGlsl()}
vec3 cragUpperJointW50( vec3 rock, vec3 w, vec3 n, float k, float veg ) {
 if ( k <= 0.0 ) return rock;
 rock *= mix( vec3( 1.0 ), vec3( ${C.warm.map(f).join(', ')} ), k );
 rock *= mix( 1.0, mix( ${f(C.shade)}, 1.0, smoothstep( ${f(C.shadeAt[0])}, ${f(C.shadeAt[1])}, dot( rock, vec3( 0.2126, 0.7152, 0.0722 ) ) ) ), k );
 // W52 (cragtop): no jointing on the right-hand outcrops and blocks, marked 2 (waverley-cragtop-w52.ts CRAG_TOP_MARK)
 float g = k * ( 1.0 - smoothstep( ${f(C.steep[0])}, ${f(C.steep[1])}, n.y ) ) * ( 1.0 - smoothstep( ${f(C.veg[0])}, ${f(C.veg[1])}, veg ) ) * step( vCragTopMark, 1.5 );
 if ( g <= 0.0 ) return rock;
 float u = abs( n.x ) > 0.91 ? w.z : w.x;
 float c = cragBreakColW51( u, w.y, ${f(C.period)}, ${f(C.wander)} ); // W51: the columns bunched (waverley-cragbreak-w51.ts)
 float e = clamp( fwidth( c ), 1e-4, 0.5 );
 g *= 1.0 - smoothstep( ${f(C.fade[0])}, ${f(C.fade[1])}, e );
 if ( g <= 0.0 ) return rock;
 float i = floor( c ), fc = fract( c );
 float s = ( w.y + ${f(C.stagger)} * cragUpperHash( i ) + ${f(C.tilt)} * ( cragUpperHash( i + 17.9 ) - 0.5 ) * fc ) / ( ${f(C.seg[0])} + ${f(C.seg[1])} * cragUpperHash( i + 71.3 ) ), j = floor( s ), fs = fract( s );
 float es = clamp( fwidth( s ), 1e-4, 0.5 );
 float on = step( ${f(C.drop)}, cragUpperHash( i * 3.7 + j * 11.9 ) );
 float groove = ( 1.0 - smoothstep( ${f(C.groove)} - e, ${f(C.groove)} + e, fc ) ) * on;
 float lip = smoothstep( ${f(1-C.lip)} - es, ${f(1-C.lip)} + es, fs ), under = 1.0 - smoothstep( ${f(C.under)} - es, ${f(C.under)} + es, fs );
 float m = ${f(C.norm)} * mix( ${f(C.ramp[0])}, ${f(C.ramp[1])}, fc ) * ( 1.0 + ${f(C.tone)} * ( cragUpperHash( i * 5.3 + j * 2.1 ) - 0.5 ) )
  * ( 1.0 - ${f(C.grooveDark)} * groove ) * ( 1.0 + ${f(C.lipLift)} * lip ) * ( 1.0 - ${f(C.underDark)} * under );
 vec2 br = cragBreakW51( u, w.y ); // W51: groups, stepped ledges, massive stretches, the relief's coursing out (waverley-cragbreak-w51.ts)
 return rock * mix( 1.0, mix( 1.0 + ( br.x - 1.0 ) * ${f(CRAG_BREAK_W51.night)}, br.x, cragBreakDay ) * mix( 1.0, cragBreakRelief, ( 1.0 - br.y ) * ( 1.0 - smoothstep( 0.85, 0.97, abs( n.x ) ) ) ) * mix( 1.0, m, br.y ), g );
}
float cragUpperSlope( vec3 w, vec3 n, float cr ) {
 float ny = n.y + ${f(C.slopeJitter)} * ( cragScrubNoise( w / 2.3 + 4.4 ) - 0.5 );
 return max( smoothstep( ${f(C.slope[0])}, ${f(C.slope[1])}, ny ), ${f(C.crease)} * cr * smoothstep( ${f(C.creaseUp[0])}, ${f(C.creaseUp[1])}, ny ) );
}
float cragUpperNight( float y ) { return mix( ${f(low)}, ${f(C.spill)}, smoothstep( ${f(C.spillY[0])}, ${f(C.spillY[1])}, y ) ); }`;
}
