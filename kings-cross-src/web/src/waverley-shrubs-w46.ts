// Wave 46, gardens shrubs, crowns and trunks (C3; city baselines 39c3e14a s1 and s2, and the W45 gardens landing scorer p3):
//  1. "The shrub runs (castle view x 60-560, y 565-610) read as stamped white-flower speckle": withdrawn. Rounded, lowered shrubs
//     with calmer leaves held the bank's white under BASE (own capture s5: 0.97% against 1.82% at x 60-600, y 565-612), which the
//     landing scorers p1 and p2 both held; the bank and its blossom are BASE's.
//  2. "Crowns uniformly dark olive with blocky texture (Scott view x 170-560, y 330-520)" (R-wv3-b: sunlit yellow-green canopies, lit
//     tops, shaded undersides). An East gardens crown (vLeafEast), by day, is lit across its own ellipsoid toward the sun and up, its
//     lit side yellow-green, its underside deeper (WAVERLEY_W46_EAST).
//  3. "Trunks all the same dark brown and width (castle view x 260-300, x 780-810)" (R-wv3-a: slender pale birch beside broad dark
//     boles). The common barks (not the birch's, not the specimen's pale) vary with a smooth world noise: broad and darker where it is
//     low, slender and pale grey where it is high (WAVERLEY_W46_BARK).
// Shader only (the leaf and bark programs): no triangles, no draws. Tone by day only; the trunks' widths day and night alike.
import * as THREE from 'three';

const f=(x:number)=>x.toFixed(3);

/** The vertex lines, inside leafSprites' castle-side block after W45's (leafO in scope): vW46Row, 1 for a crown centred in
 *  WAVERLEY_W46_EAST.box (the Scott view's bank row). The bloom draw sets 0 (its shrubs are never the row). */
export function w46RowGlsl(bloom:boolean):string{
 const E=WAVERLEY_W46_EAST.box;
 return bloom?`   vW46Row = 0.0; // W46 C3 (waverley-shrubs-w46.ts)
`:`   vW46Row = step( ${f(E[0])}, leafO.x ) * step( leafO.x, ${f(E[1])} ) * step( ${f(E[2])}, leafO.z ) * step( leafO.z, ${f(E[3])} ); // W46 C3: a Scott-view bank crown (waverley-shrubs-w46.ts WAVERLEY_W46_EAST.box)
`;
}

/** The East gardens' crowns (vLeafEast), by day: the crown's light `t` from its ellipsoid normal (leafNc) toward the sun (`sun` of the
 *  sun's view direction) and up (`up` of its height in the crown), eased over `at`; from `shade` at its underside to `lit` at its lit
 *  top, the lit side tinted `tint` (linear, normalised to unit luminance: red and blue up against green, warmer and greyer). `calm`: the
 *  sprays' texture this share (the blocky texture). MEASURED (sRGB, R-wv3-b crowns x 0-300, y 260-650 and x 450-720, y 420-600: median
 *  luma 77-83, lit fifth (118,121,81)-(137,140,87), hue 63-64, saturation .33-.38; shade fifth (42,47,18)-(41,49,18); its lawn x 300-900,
 *  y 800-1100 median 127: crowns 0.63 of the lawn, lit 0.94, shade 0.35. 39c3e14a Scott view x 170-560, y 330-520: median 45, lit fifth
 *  (85,109,39) hue 81 saturation .64, shade fifth (16,26,4); lawn x 100-700, y 600-700 median 107: crowns 0.42, shade 0.21). ASSUMED gains. Own capture q-a: at shade 1.25, lit 2.1 the row read median 61, p10 34, p90 123 (lit 1.15 of the
 *  lawn, over R-wv3-b's .94) with lit hue 66, saturation .35: shade 1.55, lit 1.85. */
/** Landing scorer p1 (0254f42a3, HOLD): the retune reached the Mound view's near-left tree ((-104, -22), x 0-200, y 300-560, L 50 to 70,
 *  sat .67 to .49; R-wv2-b L 57, sat .61) and the Scott view's right-hand trees (R-wv3-b: dark, 0.42 of the lawn); the Scott canopy lost
 *  its interior shade (p10 42; photo 17-45) and its lit tops overshot (p90 137; photo 111). So only the Scott view's bank crowns, tree
 *  centres in `box` ([x0, x1, z0, z1]; MEASURED, Node projection: the crowns at Scott view x 60-510, the right-hand ones from x -184 on
 *  left as BASE), the shade not lifted (1), the lit top 1.6, the texture kept more (`calm` .85; own capture q-d at 1.1 and .7: Scott x 0-550,
 *  y 190-470 p10 34, median 58, p90 120). ASSUMED. */
/** Landing scorer p2 (611955d51, HOLD): the crowns greyed to khaki (saturation median 199 to 157) and the interior shade lighter than
 *  BASE (p10 22 to 24); asked: BASE's saturation, a yellow-green sun side, the brighter lit tops, shade deeper than BASE. So the lit
 *  tint yellow-green (red up, blue down: saturation kept), the underside `shade` .5 (own capture s3 at .8: p10 29 against BASE 25; saturation median 205, BASE 200), the texture as
 *  BASE (the calm term removed). */
export const WAVERLEY_W46_EAST={sun:.55,up:.75,at:[-.3,.8] as const,shade:.5,lit:1.55,tint:[1.2,1,.7] as const,box:[-245,-185.5,-70,-15] as const} as const;

/** leafSprites' fragment lines, before the LEAF_MASS block (leafNc, vLeafCr, vLeafEast, uLeafNight in scope). */
export function w46EastCrownGlsl():string{
 const E=WAVERLEY_W46_EAST,n=.2126*E.tint[0]+.7152*E.tint[1]+.0722*E.tint[2];
 return `  // W46 C3: an East gardens crown lit toward the sun and up, warmer on its lit top, by day only (waverley-shrubs-w46.ts WAVERLEY_W46_EAST)
 #if NUM_DIR_LIGHTS > 0
  if ( vLeafEast * vW46Row > 0.5 ) { float w46T = smoothstep( ${f(E.at[0])}, ${f(E.at[1])}, ${f(E.sun)} * dot( leafNc.xy, normalize( directionalLights[ 0 ].direction.xy + vec2( 0.0, 1e-4 ) ) ) + ${f(E.up)} * vLeafCr.y );
   diffuseColor.rgb *= mix( vec3( 1.0 ), mix( vec3( ${f(E.shade)} ), ${f(E.lit)} * mix( vec3( 1.0 ), vec3( ${E.tint.map(v=>f(v/n)).join(', ')} ), w46T ), w46T ), 1.0 - clamp( uLeafNight, 0.0, 1.0 ) ); }
 #endif
`;
}

/** The common barks (linear luminance under `from`: BARK_PALETTE's two grey-browns; not the birch's, the specimen birch's or the
 *  palette white) vary along a smooth world noise (`cell` m, the same at a bole and its limbs): `width` from broad (noise 0) to slender
 *  (noise 1), eased over `widthAt`; under `darkAt` the bark `dark` of its tone; over `paleAt` it turns toward `pale` (sRGB, a birch's
 *  weathered light grey, darker than BIRCH_MOTTLE.from so it is not mottled twice). Tone by day only (the night grey is BASE's). ASSUMED
 *  (R-wv3-a: limes and sycamores with broad dark boles, a few slender pale birch). Own capture q-b: at dark .72 and pale over
 *  .64-.78 the castle view's boles still read one dark brown: dark .62, pale over .56-.7. */
export const WAVERLEY_W46_BARK={from:.12,cell:9,width:[1.45,.55] as const,widthAt:[.3,.75] as const,dark:.62,darkAt:[.3,.5] as const,pale:[.62,.6,.56] as const,paleAt:[.56,.7] as const} as const;
const noiseGlsl=(name:string)=>`float ${name}H( vec2 p ) { p = fract( p * 0.3183099 + 0.1 ); p *= 17.0; return fract( p.x * p.y * ( p.x + p.y ) ); }
float ${name}( vec2 x ) { vec2 i = floor( x ), u = fract( x ); u = u * u * ( 3.0 - 2.0 * u );
 return mix( mix( ${name}H( i ), ${name}H( i + vec2( 1.0, 0.0 ) ), u.x ), mix( ${name}H( i + vec2( 0.0, 1.0 ) ), ${name}H( i + vec2( 1.0, 1.0 ) ), u.x ), u.y ); }`;
export function w46Bark<M extends THREE.Material>(m:M):M{
 const before=m.onBeforeCompile,key=m.customProgramCacheKey(),B=WAVERLEY_W46_BARK,lum='vec3( 0.2126, 0.7152, 0.0722 )';
 m.customProgramCacheKey=()=>`${key}+w46-bark`;
 m.onBeforeCompile=(sh,r)=>{before.call(m,sh,r);
  sh.vertexShader=w46BarkVertex(sh.vertexShader,`${noiseGlsl('w46BarkN')}`,`
 #if defined( USE_INSTANCING ) && defined( USE_INSTANCING_COLOR )
 if ( dot( instanceColor, ${lum} ) < ${f(B.from)} ) { // W46 C3: a common bark's width (waverley-shrubs-w46.ts WAVERLEY_W46_BARK)
  float w46N = w46BarkN( ( modelMatrix * instanceMatrix[ 3 ] ).xz / ${f(B.cell)} );
  transformed.xz *= mix( ${f(B.width[0])}, ${f(B.width[1])}, smoothstep( ${f(B.widthAt[0])}, ${f(B.widthAt[1])}, w46N ) ); }
 #endif`);
  sh.fragmentShader=w46BarkFragment(sh.fragmentShader,noiseGlsl('w46BarkF'),`
 #ifdef USE_INSTANCING_COLOR
 if ( dot( vColor, ${lum} ) < ${f(B.from)} ) { // W46 C3: a common bark's tone, by day only (waverley-shrubs-w46.ts WAVERLEY_W46_BARK)
  float w46N = w46BarkF( vBarkW.xz / ${f(B.cell)} );
  vec3 w46C = diffuseColor.rgb * mix( ${f(B.dark)}, 1.0, smoothstep( ${f(B.darkAt[0])}, ${f(B.darkAt[1])}, w46N ) );
  w46C = mix( w46C, pow( vec3( ${B.pale.map(f).join(', ')} ), vec3( 2.2 ) ), smoothstep( ${f(B.paleAt[0])}, ${f(B.paleAt[1])}, w46N ) );
  diffuseColor.rgb = mix( w46C, diffuseColor.rgb, clamp( uBarkNight, 0.0, 1.0 ) ); }
 #endif`);};
 return m;
}
/** The bark program's text edits, outside the hook (three-squeeze: only three's own phrases are matched inside it). */
function w46BarkVertex(vs:string,head:string,body:string):string{return vs.replace('#include <common>',`#include <common>\n${head}`).replace('#include <begin_vertex>',`#include <begin_vertex>${body}`);}
function w46BarkFragment(fs:string,head:string,body:string):string{return fs.replace('#include <common>',`#include <common>\n${head}`).replace('#include <color_fragment>',`#include <color_fragment>${body}`);}
