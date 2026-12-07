// Waverley wave 41, city (C2; both 9aad319c city baselines, wv-scott-monument against R-wv3-b and R-wv2-a): the lower stage and
// plinth read paler and greyer than the photo's soot (s1), as pale-streaked slabs, not clustered shafts (s2); the upper stages'
// lighter ribs and string courses band them like frames (s1, s2).

/** W41 C2, by day only, on the lit stone after the lights (so the shade-to-sun modelling between the shafts stays, only the pale
 *  streaks above a knee are pulled in): a soft knee on the outgoing light's luma, `knee` its linear luma, `slope` the share kept
 *  above it, [lower stage, upper stages] blended over the canopy walk (SCOTT_W33.top); on the lower stage, below the walk, a warm
 *  shift `warm` (linear, luma-neutral) that takes the grey out toward the photo's brown-black.
 *  MEASURED on R-wv3-b (stone only, sky and foliage masked; lower stage x 370-445 y 380-480): median hue 39 deg, saturation .18,
 *  median 84 and p90 128 against sky 177 (ratios .47 and .72); upper stages (x 335-385 y 155-280) median 70 (.40).
 *  MEASURED on BASE 9aad319c (sky 157 at x 750-1000 y 150-350): lower stage (x 575-735 y 440-610) median 53 (.34), p90 101, hue 34
 *  deg, saturation .11; upper stages (x 597-668 y 225-425) median 43 (.27), p90 71. The medians already sit below the photo's ratios
 *  (wave-32 lesson: keep them), so the knee sits above the median and takes only the pale streaks, and the hue goes to the photo's.
 *  ASSUMED knee and slope values, tuned on own capture: p1 (knee .06/.035, slope .55/.6) took the lower p90 101 to 88 and the upper
 *  71 to 62, medians held, but the pale streaks still read at native size; p2 pulls harder, knee just over the medians. */
export const SCOTT_W41={knee:[.04,.028] as const,slope:[.35,.4] as const,warm:[1.017,1.007,.875] as const,spare:[.28,.32] as const} as const;
/* `spare`: vertex colours whose red exceeds their blue by more than this are left alone: Steell's marble statue (SCOTT_FACES.marble
 * times its faces' shades and warmth, red less blue .35 to 3.6) and the niche figures (SCOTT_NICHE.statue, .36). MEASURED on the built
 * mesh: the stone's warmest tint (1.45, 1.36, 1.20) is .25, the steps and all other stone grey (0). p2 keyed on the exact marble colour
 * and missed the statue's shaded faces (it dimmed, x 610-628 y 572-600 max 180 to 121). */

/** W41 pass 4 (the p1 landing scorer's path to 9: soot and occlusion deepening into the recesses, so the lower stage reads near-black
 *  without closing the lit-to-shaded gap; the plinth and steps lighter than the photos' dark base; the upper stages slightly
 *  grey-brown against the sky). By day, below the walk, times `tone` each: `recess` the faces marked dark (vertex colour under the
 *  ramp: MEASURED on the built mesh, the arch reveals and soffits .45, the backs .6, .42, .35 and the inner core .26; the plain
 *  stone 0.9 and up); `soffit` the faces turned down (the arch soffits, normal y under the ramp); `inner` the faces turned to the
 *  axis (dot of the plan normal with the way to the axis over the ramp) within `r` m of it (the crossing's inner jambs; the piers
 *  stand 4.6-5.4 m out, SCOTT_W29.core). Outward lit faces keep their light. `plinth` the base blocks and steps under `y` m over the
 *  base (the 3 m OSM buttress bases, SCOTT_W20). `upper` over the walk. ASSUMED tones, after R-wv3-b. */
export const SCOTT_W41_SOOT={recess:{mark:[.62,.7] as const,tone:.55},soffit:{ny:[-.5,-.2] as const,tone:.6},inner:{dot:[.3,.6] as const,r:[6,7] as const,tone:.7},
 plinth:{y:[3,3.4] as const,tone:.72},upper:.9} as const;


/** GLSL inserted before `#include <opaque_fragment>` (needs vColor, vScottW, uScottNight, outgoingLight); `base` the monument's base,
 *  `top` the canopy walk's band over it (SCOTT_W33.top, given by the caller). Leaves alone the marble statue and the niche
 *  figures by their vertex colours' warmth (`spare`). */
export function scottW41Tone(base:number,top:readonly [number,number],axis?:readonly [number,number]):string{const S=SCOTT_W41,M={top},f=(v:number)=>v.toFixed(3),D=SCOTT_W41_SOOT;
 return `#ifdef USE_COLOR
{ float w41 = ( 1.0 - clamp( uScottNight, 0.0, 1.0 ) ) * ( 1.0 - smoothstep( ${f(S.spare[0])}, ${f(S.spare[1])}, vColor.r - vColor.b ) );
 float w41u = smoothstep( ${f(base+M.top[0])}, ${f(base+M.top[1])}, vScottW.y );
 float w41k = mix( ${f(S.knee[0])}, ${f(S.knee[1])}, w41u );
 float w41s = mix( ${f(S.slope[0])}, ${f(S.slope[1])}, w41u );
 float w41l = max( dot( outgoingLight, vec3( 0.2126, 0.7152, 0.0722 ) ), 1e-5 );
 vec3 w41o = outgoingLight * ( w41l > w41k ? ( w41k + ( w41l - w41k ) * w41s ) / w41l : 1.0 );
 w41o *= mix( vec3( ${S.warm.map(f).join(', ')} ), vec3( 1.0 ), w41u );
${axis?` vec3 w41n = normalize( vScottN );
 vec2 w41a = vec2( ${f(axis[0])}, ${f(axis[1])} ) - vScottW.xz;
 float w41in = smoothstep( ${f(D.inner.dot[0])}, ${f(D.inner.dot[1])}, dot( normalize( w41n.xz + vec2( 1e-4 ) ), normalize( w41a + vec2( 1e-4 ) ) ) ) * ( 1.0 - smoothstep( ${f(D.inner.r[0])}, ${f(D.inner.r[1])}, length( w41a ) ) );
 float w41lo = 1.0 - w41u;
 w41o *= mix( 1.0, ${f(D.recess.tone)}, w41lo * ( 1.0 - smoothstep( ${f(D.recess.mark[0])}, ${f(D.recess.mark[1])}, vColor.g ) ) );
 w41o *= mix( 1.0, ${f(D.soffit.tone)}, w41lo * ( 1.0 - smoothstep( ${f(D.soffit.ny[0])}, ${f(D.soffit.ny[1])}, w41n.y ) ) );
 w41o *= mix( 1.0, ${f(D.inner.tone)}, w41lo * w41in );
 w41o *= mix( 1.0, ${f(D.plinth.tone)}, 1.0 - smoothstep( ${f(base+D.plinth.y[0])}, ${f(base+D.plinth.y[1])}, vScottW.y ) );
 w41o *= mix( 1.0, ${f(D.upper)}, w41u );
`:''} outgoingLight = mix( outgoingLight, w41o, w41 ); }
#endif
`;}
