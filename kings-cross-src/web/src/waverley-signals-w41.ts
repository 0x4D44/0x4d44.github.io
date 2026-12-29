// Wave 41, signals (station baselines 9aad319c s1 and s2, S4 gap 1, both scorers: the signal cages read as flat grids and the square red
// aspects as cartoon faces, wv-platform-11-east x 270-310 y 345-365, x 725-765 y 330-350, x 850-895 y 320-345; R-wv1-b2: deep mesh cages,
// each head's two round red lenses set in round dark hoods). Shader only: no triangle and no draw (the cages stay 26 triangles each,
// waverley-w27-platforms.test.ts).
//  - each aspect quad (its own 0-1 UVs, waverley-furniture.ts) draws a round lens `lens` of its half-width inside a hood rim out to `rim`,
//    the rim a dark grey `rimTone` against the black head (`headTone`), the corners the head's black, so the quad's square edge is gone;
//    the lens's top `hoodShade` darker under the hood, and its red glow (cageMaterial's emission) only inside the lens;
//  - a cage's inner faces (seen through the near mesh, gl_FrontFacing false on the outward-wound sides) `inner` of their tone, so the
//    far side and the depth read behind the near grid rather than one flat screen.
// Pass 1b (own p1 capture: the rim at 0.06 did not read against the head): `rimTone` 0.11. Tones linear. All ASSUMED, read off R-wv1-b2 against its 1.0 m cage; no Network Rail data.
// Pass 2 (w41 p1 score, HOLD: where a lens is 1-3 px its hard edge broke into crosses and dashes, near lenses had a notched edge, far night
// aspects dimmer than BASE's squares): every edge antialiased over the pixel's footprint (fwidth of the lens radius); as the quad falls
// from `far[0]` to `far[1]` of its half-width a pixel (about 8 px to 4 px across) the lens grows to `farLens` and the rim and hood shade
// fade out, so a far head shows one round dot.
// Pass 3 (w41 p2 score, HOLD: the far dot grew past the lens opening, reddening the rim, fusing a pair into one bar and staining the
// plate's top row pink; red area 1.5-4x BASE's): the red never reaches past `farLens` of the half-width (0.09 m, BASE's square's area as a
// disc; 0.12 m of dark between a pair's lenses and 0.03 m over the plate, as BASE's squares left), its antialiasing band wholly inside that
// edge at a distance, and its coverage lifted `farBoost` there to keep about BASE's lit area and brightness.
// Pass 3b (own sig4 measure, the p2 scorer's red.py: red pixels 0.5-0.75x BASE's on the mid and near heads): `lens` 0.62 -> 0.68 and the
// far blend from a 16 px quad down to 7 px (`far` 0.12-0.3; was 8-4 px), so the mid heads take the clipped 0.091 m lens.
// Pass 3c (own sig5 measure: red pixels still 0.6-0.8x BASE's, the antialiasing band below the scorer's red threshold): `lens` 0.74
// (a near disc of BASE's square's area), `far` 0.1-0.25, and `farBoost` 2.5, so the far band is full red to within about a pixel of the clip.
// Pass 3d (own sig6 zoom: a hard 3 px disc rasterises as a plus, p1's crosses back): at a distance the lens's shape blends from the disc
// to BASE's square (`farSquare` of the half-width, measured as max |x|, |y| scaled onto the same 0.76 clip), so a far head draws exactly
// BASE's two squares (no bleed, BASE's area and gap) and only the heads big enough to show a round lens are round.
// Pass 3e (own sig7 zoom: the 11-east near heads, a 10 px hood, went square too): `far` 0.2-0.4, so a hood of 10 px or more draws the disc,
// 5-10 px a rounded blend, and only under 5 px (where a disc rasterises as a plus) BASE's square.
import {WAVERLEY_W55_LENS_CUT} from './waverley-lineside-w55.ts';
// Wave 55: the quad .24 -> .29 m (the round hood's disc), so every share of it here x .24/.29: the lens, its far square and its clip keep their metres.
export const WAVERLEY_W41_SIGNAL={lens:.614,rim:.94,rimTone:.11,headTone:.011,hoodShade:.45,inner:.5,far:[.165,.33] as const,farLens:.629,farBoost:2.5,farSquare:.16/.29} as const;
const f=(v:number)=>v.toFixed(3);
/** The cage program's fragment shader with the round lenses and the darker inner faces. Called on the text cageMaterial's hook has
 *  already patched (its marks are this page's own, so the match lives here, not in the hook: three-squeeze.test.ts). */
export function waverleyW41SignalGlsl(fs:string):string{
 const S=WAVERLEY_W41_SIGNAL,emit='totalEmissiveRadiance += vec3(0.6, 0.006, 0.004);';
 if(!fs.includes(emit)||!fs.includes('#include <emissivemap_fragment>'))return fs;
 return fs.replace('#include <emissivemap_fragment>',`// waverley-w41-signal-begin
float waverleyW41Lens = 1.0, waverleyW41Inner = 1.0;
vec2 lensAt = vMapUv * 2.0 - 1.0;
float lensR = length(lensAt), lensPx = max(fwidth(lensR), 1e-4); // derivatives outside the branch
if (vColor.r > 0.5 && vColor.g < 0.3) {
  float lensFar = smoothstep(${f(S.far[0])}, ${f(S.far[1])}, lensPx);
  float lensD = mix(lensR, max(abs(lensAt.x), abs(lensAt.y)) * ${f(S.farLens/S.farSquare)}, lensFar);
  float lensEdge = mix(${f(S.lens)}, ${f(S.farLens)}, lensFar), lensHi = min(lensEdge + lensPx * (1.0 - lensFar), ${f(S.farLens)}), lensLo = max(0.0, lensHi - 2.0 * lensPx);
  float rim = (1.0 - lensFar) * smoothstep(lensEdge - lensPx, lensEdge + lensPx, lensR) * (1.0 - smoothstep(${f(S.rim)} - lensPx, ${f(S.rim)} + lensPx, lensR));
  waverleyW41Lens = clamp((1.0 - smoothstep(lensLo, lensHi, lensD)) * (1.0 + ${f(S.farBoost)} * lensFar), 0.0, 1.0) * (1.0 - (1.0 - lensFar) * ${f(S.hoodShade)} * smoothstep(0.0, ${f(S.lens)}, lensAt.y));
  diffuseColor = vec4(mix(vec3(${f(S.headTone)}), vec3(${f(S.rimTone)}), rim), 1.0);
  diffuseColor.rgb = mix(diffuseColor.rgb, vColor.rgb, waverleyW41Lens);
  ${WAVERLEY_W55_LENS_CUT}
} else if (vColor.g > 0.2 && vColor.b < 0.6 && !gl_FrontFacing) {
  waverleyW41Inner = ${f(S.inner)};
  diffuseColor.rgb *= waverleyW41Inner;
}
// waverley-w41-signal-end
#include <emissivemap_fragment>`).replace(emit,'totalEmissiveRadiance += vec3(0.6, 0.006, 0.004) * waverleyW41Lens;\ntotalEmissiveRadiance *= waverleyW41Inner;');
}
