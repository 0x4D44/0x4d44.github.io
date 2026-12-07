// Wave 40, fabric (C5; both b3b73706 city baselines, wv-calton-hill-panorama against R-wv3-c3/-c2, wv-overview as context):
//  1. "Tone (x 0-1280, y 380-520) cool mauve-grey and even; R-wv3-c3 warmer brown-grey sandstone with more variety". MEASURED (16 px
//     patches of stone, 12 px on the capture): R-wv3-c3's Old Town tenements (x 0-460, y 180-300) hue p10/50/90 16/29/42 deg, saturation
//     .04/.11/.19, and its near rubble darker and browner (hue 25-50, saturation .15-.28); BASE's panorama stone hue 21/31/37 (Old Town),
//     29/35/42 (mid), 27/36/43 (right), saturation .06/.12/.18. The lit faces' hue is the photo's already; what reads mauve is the stone
//     in shade and in the sooted blocks, where the sky's blue fill takes the stone's green down to its blue (BASE's commonest wall colours
//     there (60,54,54), (54,48,48), (48,42,42): hue 0, rose-grey). So by day, past the near views, the walls' lit colour (direct plus
//     indirect diffuse, so lit windows and night are untouched) takes the block's own sandstone hue at its own luminance
//     (WAVERLEY_W40_STONE): the photo's spread block to block, New Town ashlar a little more honey, Old Town rubble a little darker and
//     browner-grey.
//  2. "Overview roofs (x 0-1280, y 460-800) dark and uniform". MEASURED: BASE's overview slate patches luma 54/68/83 (s.d. .16 of the
//     mean), .68 of its stone; R-wv3-c3's Old Town roofs .88 of their walls (wave 36's measure), patch s.d. about .28 of the mean. By day,
//     far pitched slates take a per-roof value (WAVERLEY_W40_ROOFS), keyed by the roof's own colour so each roof is one tone.
// Shader only: no triangles, no draws.
import type * as THREE from 'three';

const f=(x:number)=>x.toFixed(4);
/** The day gate (as waverley-city.ts's sunGateGlsl): 0 under a night sun. */
const DAY='smoothstep( 0.50, 1.50, dot( directionalLights[ 0 ].color, vec3( 0.3333 ) ) )';

/** Past `near` m from the eye (faded over the range, as WAVERLEY_W39_TONE: near views keep BASE's), not in the Castle (its own CASTLE_RUBBLE),
 *  by day each windowed or plain block's light is graded in two steps, mixed `keep` of the way from BASE's at its luminance:
 *  - the shade: the sky's fill (indirect diffuse) takes the stone's own colour (its albedo, diffuseColor) at its own luminance, so the
 *    sky's blue no longer turns the stone in shade rose-mauve; the sun's warmth on the lit faces is BASE's;
 *  - the block: its lit colour's hue pulled toward the block's draw (pass 8 below; New Town `newHue`, Old Town `oldHue`, world z past
 *    the Old Town line eased over `ease` m), its saturation times `satK` by a second draw and `newS` or `oldS`, never under
 *    `floor` on a warm stone (the sooted grades, WAVERLEY_W39_TONE.sootChroma, read cold grey; the photo's sooted blocks are brown-grey);
 *    the Old Town's light times `oldK`.
 *  ASSUMED within the MEASURED photo spread above (block hues 16-42 deg, saturation .04-.19 on screen; in linear light about twice that).
 *  Pass 2 (own capture p1: chroma kept at BASE's and only its hue turned, the panorama's walls moved 1-3 levels, under 3% of pixels by
 *  more than 3: nothing read at native size): each block its own saturation. Pass 3 (own capture p2: saturation set in linear light at
 *  the screen's values read grey): linear light. Pass 5 (own captures p3, p4: a hue and saturation drawn afresh for each block overrode
 *  BASE's own block palette, so in wv-north-bridge-west, x 870-950, y 70-260, a warm cleaned block, hue 31 and saturation .22 on screen,
 *  read a lavender grey, hue 23 and .13); pass 6 (own capture p5: the albedo's hue in place of the lit colour's lost the sun's warmth, the
 *  panorama's right group .03 saturation): the shade's fill takes the stone's colour, and each block's lit colour is turned and scaled
 *  about its own. Pass 7 (own capture p6b: blocks turned toward red and scaled under their own saturation read pink-grey, the
 *  wv-north-bridge-west block hue 25 and .13 against BASE's 31 and .22; the Old Town's p10 hue 15): the turn -4 to +10 deg, Old Town 0,
 *  the scale .95-1.4, Old Town 1 (its light still .9). Pass 8 (landing scorers, p7: turning the hue cut blue to add yellow, so blocks
 *  read olive-khaki at sRGB hue 44-54, g-b 13-21 against r-g ~4, and the panorama right group's shade stayed rose, r-g ~6): the hue is
 *  no longer turned about its own but pulled `pull` of the way to a draw along the photo's line (`newHue`, `oldHue`, deg in linear light,
 *  where gamma lifts g-b: on screen about 25-38, the Old Town's low end a faint pink-grey) and held in `cap`, so no block passes ~40 deg
 *  on screen and none stays rose.
 *  Wave 41 (C5, both 9aad319c city baselines, gap 1: "still cool and even against the photo's warmer honey-brown sandstone with more
 *  variety"). Pass 1 moved the hue bands 6 deg toward red, after R-wv3-c3's block hues (median 24 deg on screen); the landing scorer
 *  (score waverley-w41-fabric-p1, HOLD) read mauve and pink-grey blocks (wv-north-bridge-west x 870-950), salmon fronts (wv-overview)
 *  and brick-brown Princes Street blocks. Pass 4 (the scorer's ask): BASE's hue bands and cap; the variety runs on a yellow-to-grey
 *  axis instead: the saturation scale widens upward (satK .95-1.4 to .95-2), and the blocks drawn most saturated (`honey`, by the same
 *  draw) take a honey hue `honeyHue` (about 35-40 on screen), while the rest never go under `greyMin` (about 26 on screen), so no
 *  low-saturation block reads pink. ASSUMED within the scorer's targets (honey sat .18-.22, soot-grey .05-.08 on screen).
 *  Pass 4b (own capture p4: satK to 2 put already-warm fronts at .30-.36 on screen, wv-overview x 575-612, y 612-645 and x 740-800,
 *  y 628-650, against BASE's .22-.26): satK .95-1.8 and no block past `satMax` in linear light (was .6), about .23 on screen.
 *  honeyHue 33 to 30 (waverley-fabric-w40.test.ts:32 read a shaded honey block at 33.1, past the cap; pulled .75 of the way from its own hue it lands about 31-32). */
export const WAVERLEY_W40_STONE={near:[120,190] as const,newHue:[24,33] as const,oldHue:[19,29] as const,pull:.75,cap:[17,33] as const,ease:20,satK:[.95,1.8] as const,satMax:.42,honey:[.55,.95] as const,honeyHue:30,greyMin:24,newS:1.1,oldS:1,floor:.14,oldK:.9,keep:.9} as const;
/** Past `near` m, a slate by day takes `k` of its light by its own draw: mean 1.22 (the roofs toward the photo's .88 of the stone from
 *  .68), spread s.d. .18 of it; a flat roof (world normal y past `flat`) `flatK`, a narrower lift (the OLD_TOWN_SLATE ruling: a flat roof
 *  lifted 1.4 read as a pale slab from above). ASSUMED. Pass 2 (own capture p1: flat roofs kept BASE's, the overview's slate patches kept
 *  s.d. .16 of their mean, the big dark flat tops unchanged): flat roofs take `flatK`. Pass 3 (own capture p2: slate patches s.d. .185 of
 *  the mean, the slates still .67 of the stone, most roofs charcoal): `k` .78-1.5 to .85-1.6, `flatK` .85-1.3 to .9-1.35. */
export const WAVERLEY_W40_ROOFS={near:[160,260] as const,flat:[.9,.97] as const,k:[.85,1.6] as const,flatK:[.9,1.35] as const} as const;

/** The walls' grade on `w40D` (the lit diffuse) and `w40I` (its indirect part), with `diffuseColor` (the albedo), `w40Day`, `w40R` (the block's draw 0-1), `w40On` (0 off the fabric) and
 *  `vBounceW` (world position) in scope; `oldZ` the Old Town's line, `castle` its [x0,x1,z0,z1]. */
export const waverleyW40StoneCore=(oldZ:number,castle:readonly number[]):string=>{const S=WAVERLEY_W40_STONE,rad=(d:number)=>d*Math.PI/180;return `
 { float w40G = w40Day * w40On * smoothstep( ${f(S.near[0])}, ${f(S.near[1])}, length( vViewPosition ) )
    * ( 1.0 - step( ${f(castle[0]!)}, vBounceW.x ) * step( vBounceW.x, ${f(castle[1]!)} ) * step( ${f(castle[2]!)}, vBounceW.z ) * step( vBounceW.z, ${f(castle[3]!)} ) );
  float w40Old = smoothstep( ${f(oldZ-S.ease)}, ${f(oldZ+S.ease)}, vBounceW.z );
  vec3 w40A = diffuseColor.rgb;
  // the shade: the fill in the stone's own colour at its luminance
  vec3 w40In = w40A * ( dot( w40I, vec3( 0.2126, 0.7152, 0.0722 ) ) / max( dot( w40A, vec3( 0.2126, 0.7152, 0.0722 ) ), 0.0001 ) );
  w40D += ( w40In - w40I ) * ${f(S.keep)} * w40G;
  float w40L = dot( w40D, vec3( 0.2126, 0.7152, 0.0722 ) );
  vec2 w40Ca = vec2( 2.0 * w40D.r - w40D.g - w40D.b, 1.7320508 * ( w40D.g - w40D.b ) );
  float w40Cl = length( w40Ca );
  vec2 w40U = w40Cl > 0.00001 ? w40Ca / w40Cl : vec2( 1.0, 0.0 );
  float w40Ax = max( max( w40D.r, w40D.g ), w40D.b );
  float w40Sa = ( w40Ax - min( min( w40D.r, w40D.g ), w40D.b ) ) / max( w40Ax, 0.0001 );
  // the block's hue along the photo's line (red rising with green): its own warm hue pulled part way to its draw (WAVERLEY_W40_STONE.newHue,
  // .oldHue), then held inside .cap; a hue outside the warm band (glass, blue modern stone) is its own
  float w40Ho = atan( w40U.y, w40U.x );
  float w40Own = smoothstep( -0.9, -0.5, w40Ho ) * ( 1.0 - smoothstep( 1.4, 1.8, w40Ho ) );
  float w40Hy = smoothstep( ${f(S.honey[0])}, ${f(S.honey[1])}, fract( w40R * 13.7 + 0.27 ) );
  float w40Ht = mix( mix( ${f(rad(S.newHue[0]))}, ${f(rad(S.newHue[1]))}, w40R ), mix( ${f(rad(S.oldHue[0]))}, ${f(rad(S.oldHue[1]))}, w40R ), w40Old );
  w40Ht = mix( w40Ht, ${f(rad(S.honeyHue))}, w40Hy );
  float w40H = mix( w40Ho, clamp( mix( w40Ho, w40Ht, ${f(S.pull)} ), mix( ${f(rad(S.greyMin))}, ${f(rad(S.cap[0]))}, w40Hy ), ${f(rad(S.cap[1]))} ), w40Own );
  vec2 w40N = vec2( cos( w40H ), sin( w40H ) );
  float w40Warm = smoothstep( 0.2, 0.6, w40N.x ) * smoothstep( -0.3, 0.0, w40N.y );
  float w40S = min( max( w40Sa * mix( ${f(S.satK[0])}, ${f(S.satK[1])}, fract( w40R * 13.7 + 0.27 ) ) * mix( ${f(S.newS)}, ${f(S.oldS)}, w40Old ), ${f(S.floor)} * w40Warm ), ${f(S.satMax)} );
  // the chroma's unit offset for that hue (its channels summing to zero), and its length m for the saturation (max - min) / max: S (L + m vmax) = m (vmax - vmin)
  vec3 w40V = vec3( w40N.x / 3.0, -w40N.x / 6.0 + w40N.y / 3.4641016, -w40N.x / 6.0 - w40N.y / 3.4641016 );
  float w40Vx = max( max( w40V.r, w40V.g ), w40V.b );
  float w40M = w40S * w40L / max( w40Vx - min( min( w40V.r, w40V.g ), w40V.b ) - w40S * w40Vx, 0.05 );
  vec3 w40Col = vec3( w40L ) + w40M * w40V;
  w40Col = max( w40Col * ( w40L * mix( 1.0, ${f(S.oldK)}, w40Old ) / max( dot( w40Col, vec3( 0.2126, 0.7152, 0.0722 ) ), 0.0001 ) ), vec3( 0.0 ) );
  w40D = mix( w40D, w40Col, ${f(S.keep)} * w40G ); }
`;};

/** The roofs' value, set in `w40K`, with `w40Day`, `w40R` (the roof's draw), `vSlateUp` and `vSlateW` (world position) in scope; not in
 *  the Castle's box `castle` [x0,x1,z0,z1] (pass 4, own capture p3: the Castle ranges' slates moved in wv-castle-from-princes-st). */
export const waverleyW40RoofsCore=(castle:readonly number[]):string=>{const R=WAVERLEY_W40_ROOFS;return `
 w40K = mix( 1.0, mix( mix( ${f(R.k[0])}, ${f(R.k[1])}, w40R ), mix( ${f(R.flatK[0])}, ${f(R.flatK[1])}, w40R ), smoothstep( ${f(R.flat[0])}, ${f(R.flat[1])}, vSlateUp ) ), w40Day * smoothstep( ${f(R.near[0])}, ${f(R.near[1])}, length( vViewPosition ) )
   * ( 1.0 - step( ${f(castle[0]!)}, vSlateW.x ) * step( vSlateW.x, ${f(castle[1]!)} ) * step( ${f(castle[2]!)}, vSlateW.z ) * step( vSlateW.z, ${f(castle[3]!)} ) ) );
`;};

/** A draw 0-1 from the fragment's vertex colour (one per roof or plain block: its colour is its own). */
const COLOR_DRAW='fract( sin( dot( vColor.rgb, vec3( 12.9898, 78.233, 37.719 ) ) * 7.31 ) * 43758.5453 )';

const patch=<M extends THREE.Material>(m:M,tag:string,glsl:()=>string):M=>{
 const before=m.onBeforeCompile,key=m.customProgramCacheKey();
 m.onBeforeCompile=(sh,r)=>{before.call(m,sh,r);sh.fragmentShader=sh.fragmentShader.replace('#include <aomap_fragment>',`${glsl()}#include <aomap_fragment>`);};
 m.customProgramCacheKey=()=>`${key}+${tag}`;
 return m;
};

/** Patch the city's walls (`kind` 'walls': the FABRIC_LOT program, its block's draw from fabricAge) or plain walls ('ashlar': the draw
 *  from its colour) with the stone grade. Both programs carry fabricBounce's vBounceW. */
export function w40Stone<M extends THREE.Material>(m:M,kind:'walls'|'ashlar',oldZ:number,castle:readonly number[]):M{
 const draw=kind==='walls'?'fract( fract( vFabricAge.z * 5.13 ) * 7.77 + 0.41 )':COLOR_DRAW,on=kind==='walls'?'step( 0.001, vFabricAge.y )':'1.0';
 return patch(m,'waverley-w40-stone',()=>`
#if NUM_DIR_LIGHTS > 0 && defined( USE_COLOR )
// waverley-w40-stone-begin (WAVERLEY_W40_STONE)
 { float w40Day = ${DAY};
  float w40R = ${draw};
  float w40On = ${on};
  vec3 w40I = reflectedLight.indirectDiffuse, w40D = reflectedLight.directDiffuse + w40I, w40D0 = w40D;${waverleyW40StoneCore(oldZ,castle)}
  reflectedLight.indirectDiffuse += w40D - w40D0; }
// waverley-w40-stone-end
#endif
`);
}

/** Patch the city's slates (after slateFar: vSlateUp, vSlateW) with the per-roof value, outside the Castle's box `castle`. */
export function w40Roofs<M extends THREE.Material>(m:M,castle:readonly number[]):M{
 return patch(m,'waverley-w40-roofs',()=>`
#if NUM_DIR_LIGHTS > 0 && defined( USE_COLOR )
// waverley-w40-roofs-begin (WAVERLEY_W40_ROOFS)
 { float w40Day = ${DAY};
  float w40R = ${COLOR_DRAW};
  float w40K = 1.0;${waverleyW40RoofsCore(castle)}
  reflectedLight.directDiffuse *= w40K;
  reflectedLight.indirectDiffuse *= w40K; }
// waverley-w40-roofs-end
#endif
`);
}
