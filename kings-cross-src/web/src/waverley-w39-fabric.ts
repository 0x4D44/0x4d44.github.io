// Wave 39, fabric (C5; city baselines 0cbce0ad s1 and s2, both scorers, wv-calton-hill-panorama against R-wv3-c2/-c3):
//  1. "Mid blocks (x 490-775, y 410-510) and right group (x 1030-1280, y 398-495): no cornices": every windowed face's head carries a
//     cornice line that holds at least a pixel at any distance (WAVERLEY_W39_CORNICE).
//  2. "Tone (x 0-1280, y 380-520) cool and even; R-wv3-c3 warmer brown-grey with more block-to-block variety": past the near views'
//     reach each windowed block takes its own weathering grade, sooted dark and neutral or cleaned warm brown (WAVERLEY_W39_TONE).
//  3. "Bright green blobs among the far roofs (x 550-562, y 403-412; x 630-645, y 390-410)": MEASURED (Node, the frozen camera and the
//     crowns' instances) they are mapped town trees 690-790 m off the eye (around world x -120, z 186 and x -206 to -252, z 178-198),
//     whose crowns keep their summer green because the crowns' fog is capped (waverley-city-trees.ts LEAF_BREAKUP.fogCap). Crowns that far
//     off take the aerial dulling the fabric round them has (WAVERLEY_W39_FAR_CROWNS).
// Shader only: no triangles, no draws.
import type * as THREE from 'three';
import {CITY_TEXTURES} from './materials.ts';

const f=(x:number)=>x.toFixed(4);
/** fabricAge.x, the face's top, is in the walls' raw UV (metres of the stone map's 3.6 m storey tile), and vMapUv in tiles, so the top in
 *  storeys is fabricAge.x over the tile (as ATTIC_GLSL reads it). Own capture p2: compared unscaled, the line sat ~3.6 times too high
 *  on every face and never drew. NB FACADE_AGE_GLSL's ageTop (waverley-city.ts) compares them unscaled too. */
const STONE_STOREY=CITY_TEXTURES.stone.tile[1];

/** The cornice line at a windowed face's head (its top, fabricAge.x, in the walls' UV, storeys of the stone map). Over the head's lit band
 *  a far face's lit band runs at least `lit` pixels (or STRING_COURSES.cornice's .085 storey) at `litK` of the stone, with a shadow
 *  under it at least `shadow` pixels at `shade` of the stone (the soffit's shadow under a cornice in the noon sun). Near the eye both stay
 *  under the physical band (a pixel spans less than a storey's few hundredths), so a near wall is as on BASE; past `from` to `to` storeys
 *  a pixel (the panorama's mid blocks, about .06 storey a pixel at 200 m) the line is full. Box-filtered over the pixel's footprint, so
 *  it never beads. ASSUMED sizes and tones, after R-wv3-c2 (a pale cornice over a dark soffit shadow under every classical block's eave). */
// Pass 2 (own capture p1: at the panorama's mid blocks and right group, 170-250 m, a pixel spans about .06 storey, so at from .04, to .09
// the line was under half on and the lit band under the physical one: no change read): `from` .02, `to` .045, `lit` 2 px, `shadow` 1.6 px.
export const WAVERLEY_W39_CORNICE={lit:2,litK:1.22,shadow:1.6,shade:.58,from:.02,to:.045} as const;

/** The block's weathering grade, past `near` (m from the eye, faded in over the range; the panorama's right group stands 190-210 m off,
 *  its Old Town 400-900 m; the near views' walls under 120 m keep BASE's). Each windowed block (by its dressing draw, so every face of a
 *  block agrees) takes one of three grades by `share`: sooted (`soot`, its luminance times the range and `sootChroma` of its colour's
 *  departure from its grey, so it reads cold grey-black), as-built (`mid`, chroma kept), or cleaned (`clean`, `cleanChroma` of its
 *  colour and `warm` toward brown). MEASURED on BASE (0cbce0ad panorama): walls hue 45 deg, saturation .05, block-to-block (12 px
 *  patch) luma s.d. 17-18 over the Old Town and mid boxes; R-wv3-c3's tenements (x 0-460, y 200-300) hue 35 deg, saturation .07, patch
 *  luma s.d. 26. The grades average about .97, so the view keeps its light (BASE's ratio to the photo .68, the capture's .63 rule). */
export const WAVERLEY_W39_TONE={near:[120,190] as const,draw:3.71,share:[.27,.5] as const,soot:[.64,.8] as const,sootChroma:.55,mid:[.95,1.05] as const,clean:[1.1,1.2] as const,cleanChroma:1.6,warm:[1.035,1,.94] as const} as const;

/** Crowns past `from` to `to` m from the eye: `desat` of their colour taken to its grey and their light times `dark` (linear), so a far
 *  town tree reads a dull dark olive among the roofs, not a lit lime blob. ASSUMED; the views that see crowns past 520 m are the panorama,
 *  the overview and the far end of the gardens from North Bridge. */
// Pass 4c (w39 fabric p1 landing score: the overview's Calton woodland and New Town garden trees went near-neutral grey, changed-pixel
// median (89,102,60) to (64,71,65), where R-wv3-d3's trees measure about (44,55,41), blue well under green): `desat` .5 to .15, `dark` .5 to
// .45, so the far crowns keep their green hue, darker.
export const WAVERLEY_W39_FAR_CROWNS={from:520,to:700,desat:.15,dark:.45} as const;

/** The walls' block (after the facade's own, FACADE_AGE_GLSL and ATTIC_GLSL; in FABRIC_LOT's program, so `vFabricAge`, `vMapUv` and
 *  `vViewPosition` are in scope). */
export const WAVERLEY_W39_WALLS_GLSL=(()=>{const C=WAVERLEY_W39_CORNICE,T=WAVERLEY_W39_TONE,
 cov=(x:string,w:string,a:string,b:string)=>`clamp( ( min( ${b}, ${x} + 0.5 * ${w} ) - max( ${a}, ${x} - 0.5 * ${w} ) ) / ${w}, 0.0, 1.0 )`;
 return `
#ifdef FABRIC_LOT
// waverley-w39-fabric-begin (WAVERLEY_W39_CORNICE, WAVERLEY_W39_TONE)
 { float w39On = step( 0.001, vFabricAge.y );
  float w39W = max( fwidth( vMapUv.y ), 0.0001 );
  float w39Top = vFabricAge.x / ${f(STONE_STOREY)} - vMapUv.y;
  float w39Far = smoothstep( ${f(C.from)}, ${f(C.to)}, w39W );
  float w39Lb = max( 0.085, ${f(C.lit)} * w39W );
  float w39Sb = ${f(C.shadow)} * w39W;
  float w39Lit = ${cov('w39Top','w39W','0.0','w39Lb')};
  float w39Sh = ${cov('w39Top','w39W','w39Lb','w39Lb + w39Sb')};
  diffuseColor.rgb *= 1.0 + w39On * w39Far * ( ${f(C.litK-1)} * w39Lit - ${f(1-C.shade)} * w39Sh );
  float w39D = fract( fract( vFabricAge.z * 5.13 ) * ${f(T.draw)} + 0.13 );
  float w39R = fract( w39D * 17.31 );
  float w39G = w39On * smoothstep( ${f(T.near[0])}, ${f(T.near[1])}, length( vViewPosition ) );
  float w39Soot = step( w39D, ${f(T.share[0])} );
  float w39Clean = step( ${f(T.share[0]+T.share[1])}, w39D );
  float w39K = mix( mix( ${f(T.mid[0])}, ${f(T.mid[1])}, w39R ), mix( ${f(T.soot[0])}, ${f(T.soot[1])}, w39R ), w39Soot );
  w39K = mix( w39K, mix( ${f(T.clean[0])}, ${f(T.clean[1])}, w39R ), w39Clean );
  float w39C = mix( mix( 1.0, ${f(T.sootChroma)}, w39Soot ), ${f(T.cleanChroma)}, w39Clean );
  float w39L = dot( diffuseColor.rgb, vec3( 0.2126, 0.7152, 0.0722 ) );
  vec3 w39Col = ( vec3( w39L ) + ( diffuseColor.rgb - vec3( w39L ) ) * w39C ) * mix( vec3( 1.0 ), vec3( ${T.warm.map(f).join(', ')} ), w39Clean );
  w39Col *= w39K * w39L / max( dot( w39Col, vec3( 0.2126, 0.7152, 0.0722 ) ), 0.0001 );
  diffuseColor.rgb = mix( diffuseColor.rgb, max( w39Col, vec3( 0.0 ) ), w39G ); }
// waverley-w39-fabric-end
#endif
`;})();

/** The crowns' far dulling (WAVERLEY_W39_FAR_CROWNS), before the fragment's colour is written. */
export const WAVERLEY_W39_FAR_CROWNS_GLSL=(()=>{const F=WAVERLEY_W39_FAR_CROWNS;return `
// waverley-w39-far-crowns-begin (WAVERLEY_W39_FAR_CROWNS)
 { float w39Far = smoothstep( ${f(F.from)}, ${f(F.to)}, length( vViewPosition ) );
  float w39L = dot( outgoingLight, vec3( 0.2126, 0.7152, 0.0722 ) );
  outgoingLight = mix( outgoingLight, mix( outgoingLight, vec3( w39L ), ${f(F.desat)} ) * ${f(F.dark)}, w39Far ); }
// waverley-w39-far-crowns-end
`;})();

/** Patch a Waverley crown material (leafSprites') with the far dulling. */
export function w39FarCrowns<M extends THREE.Material>(m:M):M{
 const before=m.onBeforeCompile,key=m.customProgramCacheKey();
 m.onBeforeCompile=(sh,r)=>{before.call(m,sh,r);sh.fragmentShader=sh.fragmentShader.replace('#include <opaque_fragment>',`${WAVERLEY_W39_FAR_CROWNS_GLSL}#include <opaque_fragment>`);};
 m.customProgramCacheKey=()=>`${key}+waverley-w39-far-crowns`;
 return m;
}
