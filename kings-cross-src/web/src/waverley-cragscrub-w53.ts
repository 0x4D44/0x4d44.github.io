// Waverley wave 53, Castle crag scrub on the W52 outcrops and blocks (C6, C1; the W52 cragtop pass-3 landing scorers on 9af87f2fc:
// "vertical yellow-green streaks ... read as painted stripes, not scrub in clefts"; "the scrub share in x 870-1170 y 395-485 below BASE";
// "a pale column face at x 927-947"). No geometry, no draw: on the rock the W52 cragtop marks (waverley-cragtop-w52.ts CRAG_TOP_MARK),
//  - pass 2 (landing scorer on f57d3acae: pass 1's tufts on ledge lines read as "a regular ladder of dashes", and the crag barer than BASE
//    where BASE's big moss mass sat, x 880-970 y 435-500): w49's own scrub clumps (the BASE moss: irregular masses, lit crowns) on the
//    faces facing the eye, their cover gathered into large masses by a low-frequency noise, so they cluster with bare rock between;
//  - the faces turned edge-on to the eye (the blocks' sides, read as "pale upright columns" lit by day and by night) in the rock's shade
//    tone, and the right-hand (relief-marked) faces a little darker, so no face reads as one pale even column.
// After dark the clumps are w49's (cragUpperNight), so under the flood they stay darker than the rock; no band is drawn.

/** ASSUMED forms, after R-wv3-a (MEASURED in memory there: olive scrub in irregular masses on the rock under the walls, rock showing
 *  between). `mass` m the noise cell that gathers the cover into masses (about 20 px from the castle view at 0.3 m a pixel) and `massAt`
 *  its threshold band; `cover` w49's clump cover outside a mass and inside one (the clump field's threshold is 1 - cover);
 *  `facing` the outward normal's -z over which a face counts as facing the eye; `side` the tone of a face turned edge-on (n.z over
 *  -facing[0]), `face` the relief faces' tone; `steep` the normal y over which a face gives way to a crown (w49's own cover there). */
/* own capture cs4 (10f8065c5): at cover .78 the right-hand masses read as flat lime sheets pocked with dark holes; massAt .38-.62 to
 * .3-.56 and cover .12-.78 to .15-.62, so each mass is broken mottle with rock showing through, over more of the face (share held over BASE) */
/* pass 3 (landing scorer on fbf9b9ddd: the right-hand mass, x 1010-1140 y 440-510, "a saturated olive blanket with a regular grid of
 * dark round spots", green 56.5% against BASE's 20.7% there, saturation .48 against the left clumps' .36): on the relief-marked (right-hand)
 * faces `relief` cover instead (thinner, so the clumps stand apart with bare rock between and no dense mass left to pock with shadow) and
 * their lit tone w49's olive (`light`), not the yellow-green crown; and `crown` cover on the outcrops' turned-up bands and the crowns
 * (normal y over `crownAt`), the scrub seated on the ledges along the wall foot, not thinned by w49's fall under the walls. */
export const CRAG_SCRUB_W53={mass:6.5,massAt:[.3,.56] as [number,number],cover:[.15,.62] as [number,number],
 // W54 pass 2 (landing scorer on 4338bf102: green moss caps on the wall-foot knobs, glowing under the floodlight at night, and on the x 878
 // knob a dark moss ring round its pale face, x 862-905 y 435-457, reading as a stencil edge): no crown cover, the knobs bare rock (.6 to 0)
 relief:[.08,.4] as [number,number],crown:0,crownAt:[.35,.5] as [number,number],
 facing:[.45,.75] as [number,number],side:.7,face:.88,steep:[.55,.8] as [number,number]} as const;

const f=(v:number)=>v.toFixed(3);

/** The cover the w49 clumps take on a marked face facing the eye, at mass-noise value `m` (0 to 1), below the wall's height band (fall 1). */
export function cragMossCover(m:number):number{const S=CRAG_SCRUB_W53,t=Math.min(1,Math.max(0,(m-S.massAt[0])/(S.massAt[1]-S.massAt[0])));
 return S.cover[0]+(S.cover[1]-S.cover[0])*t*t*(3-2*t);}

/** GLSL, after cragScrubGlsl (whose noise it uses): `cragMossW53` returns the rock's colour (rgb: the edge-on and relief faces shaded) and
 *  the w49 clump cover wanted there (a); `mark` the vertex's CRAG_TOP_MARK (0 elsewhere: the rock untouched, cover 0), `k` the relief's
 *  near weight, `fall` w49's thinning under the walls. */
export function cragTuftGlsl():string{
 const S=CRAG_SCRUB_W53;
 return `float cragMossOlive = 0.0;
vec4 cragMossW53( vec3 rock, vec3 w, vec3 n, float mark, float k, float fall ) {
 if ( mark < 0.5 || k <= 0.0 ) return vec4( rock, 0.0 );
 float up = 1.0 - smoothstep( ${f(S.steep[0])}, ${f(S.steep[1])}, n.y ), eye = smoothstep( ${f(S.facing[0])}, ${f(S.facing[1])}, -n.z );
 rock *= mix( 1.0, ${f(S.side)}, k * up * ( 1.0 - eye ) );
 rock *= mix( 1.0, ${f(S.face)}, k * up * eye * step( 1.5, mark ) );
 float m = smoothstep( ${f(S.massAt[0])}, ${f(S.massAt[1])}, cragScrubNoise( w / ${f(S.mass)} + 21.7 ) ), rel = step( 1.5, mark );
 cragMossOlive = rel;
 float c = mix( mix( ${f(S.cover[0])}, ${f(S.cover[1])}, m ), mix( ${f(S.relief[0])}, ${f(S.relief[1])}, m ), rel );
 float crown = ${f(S.crown)} * smoothstep( ${f(S.crownAt[0])}, ${f(S.crownAt[1])}, n.y ) * smoothstep( 0.0, 0.3, -n.z + n.y );
 return vec4( rock, k * max( up * eye * fall * c, crown ) );
}`;
}

/** The call inside cragScrubW49's function (after the w51 cushions, before its cover is used), for the reader and the tests. */
export const CRAG_TUFT_CALL='vec4 moss = cragMossW53( rock, w, n, vCragTopMark, k, fall ); rock = moss.rgb; cover = max( cover, moss.a ); // W53 (waverley-cragscrub-w53.ts)';
