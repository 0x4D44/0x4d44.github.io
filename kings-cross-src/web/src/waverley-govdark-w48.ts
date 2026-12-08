// Wave 48, the Governor's House darker (C4; f3d31027 city baselines s1 and s2, wv-calton-hill-d2 x 240-365, y 243-330 against R-wv3-d2:
// "still a light, even grey ... wv3-d2 and wv3-d show blackened rubble"). MEASURED (W47 governor p1 score, d2 capture x 239-367,
// y 244-347): the house's median luma 85 sits at the top of the photo's 59-88 band (towers and block in R-wv3-d2), and the sunlit
// centre bay (d2 x 294-313, y 285-345) is 110-115, near white from the Mound (x 797-814, y 330-360). So by day, inside the house's box
// (w45GovernorBox), after W47's grey and soot, the lit colour is scaled down by how squarely the face takes the sun: `lit` on faces
// turned to it (the lit faces about 10-15% darker on screen, the median into the photo's band) and `hot` more on the faces that take
// it squarely (the centre bay, to <= ~95). A factor on the whole colour, so W47's soot mottle keeps its contrast; shaded faces keep
// W45's bounce and BASE's value. Day only: at night the factor is 1. No triangles, no draws.

const f=(x:number)=>x.toFixed(4);

/** ASSUMED, sized from the MEASURED values above (linear-light factors; the capture's display ~ linear^(1/2.2)):
 *  `lit` the factor on a face turned to the sun (display ~.85), from facing `litEdge` [0] to [1] (the cosine of the sun's angle);
 *  `hot` a further factor on a face taking it squarely (display ~.90), from facing `hotEdge` [0] to [1]. */
export const WAVERLEY_W48_GOVDARK={lit:.70,litEdge:[.10,.45] as const,hot:.80,hotEdge:[.55,.85] as const} as const;

/** The lit stone colour `w47C` (in/out), by day `w47Day`, at world position `vW45` in `box` [x0, x1, z0, z1], with `w48Lit` the face's
 *  sun facing (dot of the view normal and the key light's direction). */
export const w48GovdarkCore=(box:readonly number[]):string=>{const G=WAVERLEY_W48_GOVDARK;return `
 { float w48On = step( ${f(box[0]!)}, vW45.x ) * step( vW45.x, ${f(box[1]!)} ) * step( ${f(box[2]!)}, vW45.z ) * step( vW45.z, ${f(box[3]!)} ) * w47Day;
  float w48K = mix( 1.0, ${f(G.lit)}, smoothstep( ${f(G.litEdge[0])}, ${f(G.litEdge[1])}, w48Lit ) ) * mix( 1.0, ${f(G.hot)}, smoothstep( ${f(G.hotEdge[0])}, ${f(G.hotEdge[1])}, w48Lit ) );
  w47C *= mix( 1.0, w48K, w48On ); }
`;};

/** The GLSL that sets `w48Lit` inside the W47 hook (the view normal `normal` and the key light, both in view space). */
export const W48_GOVDARK_LIT='\n  float w48Lit = clamp( dot( normal, directionalLights[ 0 ].direction ), 0.0, 1.0 );';
/* Own capture govdark1 (lit .78, hot .85): over the changed (lit) pixels in d2 x 239-367, y 244-347 the median 90 to 79, p90 117 to 102;
 * the centre bay (x 294-313, y 285-345) p90 117 to 102, above the ~95 asked, so both factors deepened. */
