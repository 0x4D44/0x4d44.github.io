// Wave 49 govstone, the Governor's House to blackened rubble (C4; d5a4b8d6 city baselines s1 and s2, wv-calton-hill-d2 x 246-367,
// y 244-348 against R-wv3-d2: s2 "still a light, even grey ... wv3-d2 shows blackened rubble"; the W48 landing scorer: "still a
// mid-to-cool grey ... aim toward a dark umber-grey"). MEASURED (d5a4b8d6 d2 capture against R-wv3-d2, sky and foliage masked out):
// the capture's square tower (x 302-322, y 245-300) 61.5, round tower (x 328-362, y 268-300) 55.6, sunlit centre bay (x 294-313,
// y 285-345) 72.3, shaded west wing (x 246-292, y 288-305) 40.5, all sat .03-.10; the trees in front (x 160-400, y 250-400) 54.2.
// The W49 p1 landing score (cap-gs1, HOLD): a flat x.85 and a further x.70 on the sunlit faces left the house a flat dark mass, darker
// than the trees (about .86) with its sunlit drums and centre bay gone (peaks about 113 to 80). The coordinator's measure of R-wv3-d2:
// the stone about equal to the trees (luma ratio ~1.0), the sunlit faces about 1.6-2.0x the trees, near-neutral (72,75,69). So by
// day, inside the house's box (w45GovernorBox), after W47's soot and W48's facing factor, only the shaded and side faces take `shade`
// (linear), easing to 1 on a face turned to the sun, from facing `litEdge` [0] to [1]: the stone's mean down toward the trees while
// the lit faces keep BASE's value (~1.7x the trees), so the sun-and-shade modelling stays. One factor on the whole colour, so W47's
// mottle keeps its contrast and the hue is kept (p1's warm tint withdrawn). Day only: at night the factor is 1. No triangles, no draws.

const f=(x:number)=>x.toFixed(4);

/** ASSUMED, sized from the MEASURED values above (a linear-light factor; the capture's display ~ linear^(1/2.2)): `shade` on a
 *  shaded or side face (display ~.93), 1 on a face turned to the sun from facing `litEdge` [0] to [1] (W48's `w48Lit`). */
export const WAVERLEY_W49_GOVSTONE={shade:.85,litEdge:[.10,.45] as const} as const;

/** The lit stone colour `w47C` (in/out), by day `w47Day`, at world position `vW45` in `box` [x0, x1, z0, z1], with `w48Lit` the face's
 *  sun facing (W48's). */
export const w49GovstoneCore=(box:readonly number[]):string=>{const G=WAVERLEY_W49_GOVSTONE;return `
 { float w49On = step( ${f(box[0]!)}, vW45.x ) * step( vW45.x, ${f(box[1]!)} ) * step( ${f(box[2]!)}, vW45.z ) * step( vW45.z, ${f(box[3]!)} ) * w47Day;
  float w49K = mix( ${f(G.shade)}, 1.0, smoothstep( ${f(G.litEdge[0])}, ${f(G.litEdge[1])}, w48Lit ) );
  w47C *= mix( 1.0, w49K, w49On ); }
`;};

// Pass 3 (the W49 p2 landing score, LAND, named two gaps left on the house in d2 against R-wv3-d and R-wv3-d2): "neutral grey" where
// the photos show warm grey-brown sooty sandstone, and "smooth render" where they show coursed rubble with soot runs. So, after the
// shade factor, by day inside the box: (1) a brown tint that moves chroma only: the colour gains `tint` x its own luma along a
// zero-luma direction (hue about 30 deg, display sat about .10 on a grey), so no face changes brightness; (2) coursed rubble keyed to
// the face's own frame (height, and x or z along the face by its facing; wave-48 lesson): courses `course` m high, blocks `block` m
// long (x .8-1.3 by course, staggered), each block its own value within +-`tone`, joints `joint` m wide darkened to `jointK`, filtered
// over the pixel's footprint (fwidth) and faded out where a course is under `fade` [0]-[1] px (MEASURED: 4.8 px a metre at d2, so a
// .7 m course is ~3.4 px there and fades in the far views and near silhouettes); (3) soot runs: in `run` m wide columns, a share
// `runShare` carry a dark streak `runK` that starts at a storey line every `storey` m (window heads and the parapet recur about there)
// and fades out down `runLen` of the storey. The texture is divided by `norm`, so the faces keep gs2's mean value: the sunlit faces
// as they were and the shaded faces no darker. Own capture gs3 (tint .072/-.0068/-.145, norm .885, the texture's linear mean): the
// stone read too brown (centre bay B/R .94 to .80) and its luma fell 2-5% on screen (round tower 50.6 to 48.2, west wing 35.2 to 33.1:
// a varying field's display mean sits below its linear mean); so the tint halved and `norm` set so the display mean (~linear^(1/2.2))
// sits about 2% above 1 in the evaluator, which the screen's joint filtering takes back.

/** ASSUMED, after R-wv3-d2's rubble at d2's scale (see above). */
export const WAVERLEY_W49_RUBBLE={tint:[.036,-.0034,-.0725] as const,course:.7,block:1.1,tone:.07,joint:.12,jointK:.72,fade:[2.0,3.5] as const,
 run:.8,runShare:.35,runK:.78,storey:4.2,runLen:.6,norm:.84} as const;

const hash=(v:string)=>`fract( sin( dot( ${v}, vec2( 12.9898, 78.233 ) ) ) * 43758.5453 )`;
/** Wave 50's variation of the rubble (waverley-govbrown-w50.ts W50_RUBBLE_VARY): `bed` and `head` [amp1, period1, amp2, period2] warp
 *  the course and block coordinates (in courses, in blocks) so heights and lengths vary, and `joint` [lo, hi] the joint factor per block.
 *  Without it, W49's even rubble (unchanged). */
export interface W49RubbleVary{readonly bed:readonly number[];readonly head:readonly number[];readonly joint:readonly number[]}
const warp=(v:string,w:readonly number[],ph:string)=>`${v} + ${f(w[0]!)} * sin( 6.2832 * ${v} / ${f(w[1]!)} + ${ph} ) + ${f(w[2]!)} * sin( 6.2832 * ${v} / ${f(w[3]!)} + 1.3 + ${ph} )`;
const slope=(v:string,w:readonly number[],ph:string)=>`( 1.0 + ${f(6.2832*w[0]!/w[1]!)} * cos( 6.2832 * ${v} / ${f(w[1]!)} + ${ph} ) + ${f(6.2832*w[2]!/w[3]!)} * cos( 6.2832 * ${v} / ${f(w[3]!)} + 1.3 + ${ph} ) )`;
/** The rubble and tint on `w47C` (in/out) by day `w47Day` in `box`, at `vW45` with the world normal `w47Nw`; `v` wave 50's variation. */
export const w49RubbleCore=(box:readonly number[],v?:W49RubbleVary):string=>{const R=WAVERLEY_W49_RUBBLE;return `
 { float w49On = step( ${f(box[0]!)}, vW45.x ) * step( vW45.x, ${f(box[1]!)} ) * step( ${f(box[2]!)}, vW45.z ) * step( vW45.z, ${f(box[3]!)} ) * w47Day;
  float w49U = mix( vW45.x, vW45.z, step( abs( w47Nw.z ), abs( w47Nw.x ) ) );
  float w49Fy = max( fwidth( vW45.y ), 1e-4 );
  float w49Fu = max( fwidth( w49U ), 1e-4 );
  float w49Fade = smoothstep( ${f(R.fade[0])}, ${f(R.fade[1])}, ${f(R.course)} / max( w49Fy, w49Fu ) ) * ( 1.0 - step( 0.5, abs( w47Nw.y ) ) );
${v?`  float w49Y0 = vW45.y / ${f(R.course)};
  float w49Cy = ${warp('w49Y0',v.bed,'0.0')};`:`  float w49Cy = vW45.y / ${f(R.course)};`}
  float w49Ci = floor( w49Cy );
  float w49Dy = min( fract( w49Cy ), 1.0 - fract( w49Cy ) ) * ${f(R.course)}${v?` / ${slope('w49Y0',v.bed,'0.0')}`:''};
  float w49Lb = ${f(R.block)} * ( 0.8 + 0.5 * ${hash('vec2( w49Ci, 3.0 )')} );
${v?`  float w49U0 = w49U / w49Lb;
  float w49Ph = 6.2832 * ${hash('vec2( w49Ci, 5.0 )')};
  float w49Bu = ${warp('w49U0',v.head,'w49Ph')} + ${hash('vec2( w49Ci, 7.0 )')};`:`  float w49Bu = w49U / w49Lb + ${hash('vec2( w49Ci, 7.0 )')};`}
  float w49Bi = floor( w49Bu );
  float w49Du = min( fract( w49Bu ), 1.0 - fract( w49Bu ) ) * w49Lb${v?` / ${slope('w49U0',v.head,'w49Ph')}`:''};
  float w49J = max( 1.0 - smoothstep( ${f(R.joint/2)}, ${f(R.joint/2)} + w49Fy, w49Dy ), 1.0 - smoothstep( ${f(R.joint/2)}, ${f(R.joint/2)} + w49Fu, w49Du ) );
  float w49T = ( 1.0 + ${f(R.tone)} * ( 2.0 * ${hash('vec2( w49Bi, w49Ci )')} - 1.0 ) ) * mix( 1.0, ${v?`mix( ${f(v.joint[0]!)}, ${f(v.joint[1]!)}, ${hash('vec2( w49Bi + 0.37, w49Ci + 23.0 )')} )`:f(R.jointK)}, w49J );
  float w49Rc = floor( w49U / ${f(R.run)} );
  float w49Rf = fract( w49U / ${f(R.run)} );
  float w49Rs = vW45.y / ${f(R.storey)} + ${hash('vec2( w49Rc, 11.0 )')};
  float w49Down = 1.0 - fract( w49Rs );
  float w49Run = step( ${f(1-R.runShare)}, ${hash('vec2( w49Rc, floor( w49Rs ) )')} ) * smoothstep( 0.0, 0.3, min( w49Rf, 1.0 - w49Rf ) ) * ( 1.0 - smoothstep( 0.0, ${f(R.runLen)}, w49Down ) );
  w49T *= mix( 1.0, ${f(R.runK)}, w49Run );
  float w49Tex = mix( 1.0, w49T / ${f(R.norm)}, w49Fade );
  float w49L = dot( w47C, vec3( 0.2126, 0.7152, 0.0722 ) );
  vec3 w49C = ( w47C + w49L * vec3( ${f(R.tint[0])}, ${f(R.tint[1])}, ${f(R.tint[2])} ) ) * w49Tex;
  w47C = mix( w47C, w49C, w49On ); }
`;};
