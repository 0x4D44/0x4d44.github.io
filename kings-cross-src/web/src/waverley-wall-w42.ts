// Wave 42, S2 roof from below: the arcaded gable wall's face toward the station (waverley-roof.ts gableWallBatches, `waverley-gable-wall`;
// the wall on the right of wv-roof-underside). Station baselines e20b453b s1 and s2, both: "the arcaded wall is built of oversized, flat
// block courses with broad arches (wv-roof-underside x 620-1280 y 130-660); b2 has finer ashlar and narrow moulded arches between paired
// pilasters"; s1: "at night the wall is a flat navy with no lamp spill (night wv-roof-underside x 640-1280 y 130-660)".
//
// Day: a block after wave 35's (waverley-roof.ts addArcadeAshlar, kept as it is) redraws the station face under the painted cornice.
// R-wv1-b2 (read in memory, never copied) shows a tall wall of narrow blind arches, each between two slim shafts with capitals at the
// springing, the shafts of neighbouring arches standing in pairs; a moulded ring (a pale band between a shaded chamfer and a dark groove,
// a lit fillet outside) round each head; a string course over the heads; fine ashlar of short courses above a plinth. So two arches to
// each 3 m girder bay (were one 2.1 m arch), a pair of shafts under every girder and between each two of its arches. No geometry.
// Night: the wall's own night program (after dark only; the day program's bytes are the day block's) takes the platform lamps' pools
// (the paving's baked map, waverley-furniture.ts lightClusterPools) from the floor in front of each point of the face, rising up the
// wall and fading above the lamps, and greys and cuts the moon and sky light there, so the face is lamp-lit stone, not a navy sheet.
import * as THREE from 'three';
import {WAVERLEY_LEVELS} from './waverley-mesh.ts';
import {WAVERLEY_GABLE_FACE} from './waverley-station-textures.ts';

/** The arcade across one arch's cell, metres. ASSUMED sizes, read off R-wv1-b2: `pitch` along world x (half wave 35's 3 m bay, so a
 *  pair stands under every girder), `across` the same measured along the oblique wall (wave 35's 3.111 / 2); `half` an arch's clear
 *  half-width; `chamfer` its shaded reveal; `shaft` a shaft's width outside that, so two neighbouring shafts stand
 *  `across - 2 (half + chamfer + shaft)` apart (a pair); `spring` the springing (the capitals' top), `capital` a capital's height and
 *  `flare` its reach past the shaft each side; the ring's layers out from the chamfer: `band` (pale), `groove` (dark), `fillet` (lit);
 *  `string` a string course's foot and height over the heads; `plinth` the plinth's top and its course's top, `base` a shaft's base
 *  height; `course` the ashlar's course and `block` + up to `vary` a block's length (wave 35: 0.28 and 0.42 + 0.3); `tone` +- a block's
 *  tone; `recess` the blind arch's shade; `shaftTone` the shafts' lift over the wall. Wave 35's cornice above `top`
 *  (WAVERLEY_W35_WALL.top) keeps its paint; `stone`, `tan` and `plinthTone` are wave 35's. */
export const WAVERLEY_W42_WALL={
 pitch:1.5,across:1.5556,half:.42,chamfer:.05,shaft:.24,spring:5.9,capital:.2,flare:.05,
 ring:{band:.13,groove:.035,fillet:.05},string:[6.7,.3] as const,plinth:[1.9,2.15] as const,base:.25,
 course:.225,block:.52,vary:.08,tone:.06,jitter:.03,joint:.013,bed:.007,recess:.78,shaftTone:1.16,top:7.58,
 stone:[.6,.57,.49] as const,tan:[1.1,.97,.78] as const,plinthTone:.76,
 tanShare:.25,jointShade:.07,mottle:.07,
 warm:[1.04,1.0,.92] as const,cool:[.99,1.0,1.04] as const,gapTone:.84,plinthCourse:.48,plinthBlock:2.6,
 ochre:{tint:[1.13,.98,.66] as const,patch:[1.04,1.0,.91] as const,share:.22,deep:.3,width:.17,len:[3.3,1.5] as const,below:.9,keep:.5},
 stain:{under:.9,deep:.1,streak:2.4,streakDeep:.12,streakKeep:.3,cap:.6,foot:[2.15,3.2] as const,footDeep:.12},
} as const;
// Wave 53 arcade2 (waverley-arcade-w53.ts; station baseline b772c898 s2: "soft brown vertical streaks wash down the arcade panels, heavier than b2's even grime"):
// `course` .15 -> .225 m and `block` + `vary` .26 + .04 -> .52 + .08 m (w52 arcade p1 score: "the courses read brick-scale ... raise the course
// height about 1.5x and make blocks about 2.5:1", R-wv1-b2), so waves 42, 45 and 52 lay the taller courses; the streaks kept at
// `stain.streakKeep` and the ochre runs at `ochre.keep` of their strength, an even soot (wave 53) in their place. ASSUMED.
// Wave 43 (waverley-lattice-w43.ts item 2; station baselines 38ed197f s1 and s2, both: "the ashlar reads as a blotchy grey/buff
// checkerboard", "flat blocks, no weathering against b2's mottled stone", wv-roof-underside x 1000-1280 y 200-520): each course takes ONE
// tone (+-`tone` .05) and one warm-to-cool tint, each block only +-`jitter` on it, so the courses read as runs, not a checker; blocks
// .16-.26 -> .26-.30 m, about 2:1 to the .15 m course (R-wv1-b2's oblong ashlar); the broad mottle .12 -> .07; the stone paler and
// greyer cream, `stone` .49,.43,.315 -> .575,.54,.47 (MEASURED: R-wv1-b2's wall x 1250-1550 y 550-780 is hue 37, saturation .06, 0.93 of
// the platform deck's luma; BASE's wall x 1050-1250 y 250-500 hue 37, saturation .16, 0.68 of the deck: the luma lifted ~1.2x and the
// saturation halved; pass 2, own p1 capture: the face rendered hue 33, pinker than the photo's 37, so the stone .575,.54,.47 ->
// .6,.57,.49, MEASURED p1 day p50 108 against BASE 93.5); the stain under the string course `deep` .18 -> .15 over `under` .7 -> .9 m (its noise leaves ~.09-.15) and under
// the capitals `cap` .45 -> .6 m. Night: the spill held full up the whole plinth (`rise[0]` .5 -> 1.9 m, WAVERLEY_W42_WALL_NIGHT) for
// a plinth near wave 42 pass 2's ~55 luma (BASE 40, MEASURED night x 1150-1270 y 560-600; p1 49, so `gain` .35 -> .38).
// Wave 43 pass 3 (w43 lattice p1 score: LAND; "the stain cannot be seen at camera scale, wv-roof-underside x 600-1280 y 150-260; b2's
// staining is yellow-ochre streaks running down from the cornice and the pilaster heads"; "the wall leans grey-taupe in shade, b2 is cream
// with ochre patches"): `ochre` streaks over each shaft from the string course down `len` m (+ up to len[1] by a hash per shaft),
// `width` m wide with a ragged edge, darker by `deep` and tinted `tint`; the even band `deep` .15 -> .1; `share` of the blocks
// tinted `patch`; the course tints warm 1.03,.995,.94 -> 1.04,1,.92 and cool .98,1.01,1.09 -> .99,1,1.04 (less blue in the shade).
// Pass 3c (w43 p2 score: LAND; "the streaks are faint; b2's ochre runs are stronger and longer, past the capitals toward the plinth",
// wv-roof-underside x 880-1280 y 150-420; "the paler wall lost a little block texture, x 880-1280 y 150-300"): `deep` .2 -> .3, the
// tint 1.09,.98,.72 -> 1.13,.98,.66, `len` 2.2+1.4 -> 3.3+1.5 m (the longest to the plinth's band), each run's strength .55-1 by a
// hash per shaft, `width` .15 -> .17; the course tone +-.05 -> +-.06 and the block jitter +-.022 -> +-.03. ASSUMED, read off R-wv1-b2.
// ASSUMED, read off R-wv1-b2.
// Pass 3 (w42 wall p2 score: LAND, S2 9.0; for above 9, wv-roof-underside x 960-1280 y 140-460): "joints read as near-black hairlines of
// equal weight, a tiled grid; in b2 joints are faint, blocks told apart mostly by tone": the joints `jointShade` .3 -> .07 under the
// stone, the bed joints `bed` m (thinner than the perpends' `joint`); "stone too clean": each block +-`tone` .04 -> .08 and split warm
// buff (`warm`) to pale grey (`cool`), a stain `deep` under the string course and the capitals fading over `under` m (`cap` m under a
// capital), vertical weathering streaks `streakDeep` running `streak` m down from the string course, grime `footDeep` over the plinth
// fading out by `foot[1]`; "plinth taller with larger blocks and a projecting band at the shaft bases, the string course a real band":
// the plinth to 1.9 m in `plinthCourse` m courses of blocks `plinthBlock` x the wall's, its band 1.9-2.15 m lit on top with a shadow
// under; the string course 0.3 m deep: a lit top, a fascia, a drip line and its shadow. ASSUMED, read off R-wv1-b2.
// Pass 3b (own p5 capture at 1.5x): the warm/cool split read as a grey-and-buff checker and the pair gap's blocks as a dashed line down
// each pier: the split halved (`warm` 1.05,.99,.9 -> 1.03,.995,.94, `cool` .97,1.02,1.16 -> .98,1.01,1.09), the gap one even `gapTone`.
// Pass 2 (w42 wall p1 score: LAND; "the ashlar still reads as a random-tone patchwork of large blocks, ~3 per arch width, wv-roof-underside
// x 1000-1280 y 150-560; b2 has finer, more even buff courses with low tone contrast"): courses .21 -> .15 m, blocks .3-.5 -> .16-.26 m,
// each block's tone +-.1 -> +-.04, the warm blocks' tint `tanShare` .5 -> .25, the broad mottling `mottle` .22 -> .12 (its mean kept),
// the joints' shade `jointShade` .36 -> .3 (more joints a metre, the same median). ASSUMED, read off R-wv1-b2.

/** The ring's outer radius. */
export function w42RingOuter():number{const A=WAVERLEY_W42_WALL,R=A.ring;return A.half+A.chamfer+R.band+R.groove+R.fillet;}
/** What the arcade has at world x `x` (m along world x) and height `y`. */
export function w42ArcadeAt(x:number,y:number):'opening'|'chamfer'|'shaft'|'gap'|'ring'|'wall'{
 const A=WAVERLEY_W42_WALL,c=(x/A.pitch-Math.floor(x/A.pitch)-.5)*A.across,d=Math.abs(c),r=Math.hypot(c,y-A.spring),o=A.half+A.chamfer;
 if(y>A.spring){if(r<o)return 'opening';if(r<w42RingOuter())return 'ring';return 'wall';}
 if(y<A.plinth[1])return 'wall';
 if(d<A.half)return 'opening';if(d<o)return 'chamfer';if(d<o+A.shaft)return 'shaft';return 'gap';
}

const f=(x:number)=>x.toFixed(4),v3=(a:readonly number[])=>`vec3(${a.map(f).join(', ')})`;
/** The day block: after wave 35's, on the station face under the cornice, in its own scope. Uses wave 35's w35Hash and w35Noise. */
export function w42WallGlsl():string{
 const A=WAVERLEY_W42_WALL,R=A.ring,F=WAVERLEY_GABLE_FACE,o=A.half+A.chamfer,s1=o+A.shaft,rb=o+R.band,rg=rb+R.groove,ro=w42RingOuter();
 const inBox=(d:string,fw:string)=>`clamp( ( ${d} )/${fw}+0.5, 0.0, 1.0 )`;
 return `
// waverley-wall-w42-begin (WAVERLEY_W42_WALL)
#ifdef USE_MAP
{
  vec3 w42N = ( vec4( normal, 0.0 ) * viewMatrix ).xyz;
  vec3 w42World = cameraPosition+transpose( mat3( viewMatrix ) )*( -vViewPosition );
  float w42Y = vMapUv.y*8.4;
  float w42U = vMapUv.x*3.0;
  float w42In = step( w42N.x*${f(F.out[0])}+w42N.z*${f(F.out[1])}, 0.0 )*( 1.0-step( ${f(A.top)}, w42Y ) );
  if ( w42In > 0.0 ) {
  float w42X = ( fract( w42World.x/${f(A.pitch)} )-0.5 )*${f(A.across)};
  float w42D = abs( w42X );
  float w42R = length( vec2( w42X, w42Y-${f(A.spring)} ) );
  float w42Fu = max( fwidth( w42U ), 1e-4 );
  float w42Fy = max( fwidth( w42Y ), 1e-4 );
  float w42Fr = max( w42Fu, w42Fy );
  float w42Over = ${inBox(`w42Y-${f(A.spring)}`,'w42Fy')};
  float w42Above = ${inBox(`w42Y-${f(A.plinth[1])}`,'w42Fy')};
  // the ashlar: short courses of short blocks, each its own tone, some warmer, fine joints fading under a pixel
  float w42Lo = step( w42Y, ${f(A.plinth[0])} );
  float w42Cs = mix( ${f(A.course)}, ${f(A.plinthCourse)}, w42Lo );
  float w42Row = floor( w42Y/w42Cs )+50.0*w42Lo;
  float w42Len = ( ${f(A.block)}+${f(A.vary)}*w35Hash( vec2( w42Row, 13.0 ) ) )*mix( 1.0, ${f(A.plinthBlock)}, w42Lo );
  float w42B = w42U/w42Len+w35Hash( vec2( w42Row, 11.0 ) );
  vec2 w42Id = vec2( floor( w42B ), w42Row );
  float w42See = 1.0-smoothstep( 0.3, 0.6, max( w42Fy/w42Cs, w42Fu/w42Len ) );
  // wave 43: each course one tone and one tint (warm to cool), each block only a small jitter on it
  float w42T = 1.0+( ${f(A.tone*2)}*( w35Hash( vec2( w42Row, 3.0 ) )-0.5 )+${f(A.jitter*2)}*( w35Hash( w42Id+vec2( 3.0, 1.0 ) )-0.5 ) )*w42See;
  vec3 w42Tint = mix( vec3( 1.0 ), mix( ${v3(A.warm)}, ${v3(A.cool)}, w35Hash( vec2( w42Row, 7.0 ) ) ), w42See );
  // wave 43 pass 3: about a fifth of the blocks a touch warmer (R-wv1-b2's ochre patches)
  w42Tint *= mix( vec3( 1.0 ), ${v3(A.ochre.patch)}, step( ${f(1-A.ochre.share)}, w35Hash( w42Id+vec2( 5.0, 23.0 ) ) )*w42See );
  float w42Jy = min( fract( w42Y/w42Cs ), 1.0-fract( w42Y/w42Cs ) )*w42Cs;
  float w42Jx = min( fract( w42B ), 1.0-fract( w42B ) )*w42Len;
  float w42J = max( clamp( ( ${f(A.bed/2)}+0.5*w42Fy-w42Jy )/w42Fy, 0.0, min( 1.0, ${f(A.bed)}/w42Fy ) ), clamp( ( ${f(A.joint/2)}+0.5*w42Fu-w42Jx )/w42Fu, 0.0, min( 1.0, ${f(A.joint)}/w42Fu ) ) );
  w42T *= ( 1.0-${f(A.jointShade)}*w42J )*( ${f(1-A.mottle/2)}+${f(A.mottle)}*w35Noise( vec2( w42U*0.45, w42Y*0.8 ) ) );
  // where the arcade is: the opening (the blind recess), its chamfer, the shaft; over the springing the ring's layers
  float w42Ext = mix( w42D, w42R, w42Over );
  float w42Fe = mix( w42Fu, w42Fr, w42Over );
  float w42Open = ${inBox(`${f(A.half)}-w42Ext`,'w42Fe')}*w42Above;
  float w42Cham = ${inBox(`${f(o)}-w42Ext`,'w42Fe')}*w42Above*( 1.0-w42Open );
  float w42Shaft = ${inBox(`${f(s1)}-w42D`,'w42Fu')}*( 1.0-${inBox(`${f(o)}-w42D`,'w42Fu')} )*w42Above*( 1.0-w42Over );
  float w42Band = ${inBox(`${f(rb)}-w42R`,'w42Fr')}*w42Over*( 1.0-${inBox(`${f(o)}-w42R`,'w42Fr')} );
  float w42Groove = ${inBox(`${f(rg)}-w42R`,'w42Fr')}*w42Over*( 1.0-${inBox(`${f(rb)}-w42R`,'w42Fr')} );
  float w42Fillet = ${inBox(`${f(ro)}-w42R`,'w42Fr')}*w42Over*( 1.0-${inBox(`${f(rg)}-w42R`,'w42Fr')} );
  // the recess: shaded, darker under its head and at its left jamb (the light from the left)
  float w42Jamb = 1.0-smoothstep( 0.0, 0.16, mix( w42X+${f(A.half)}, ${f(A.half)}-w42R, w42Over ) );
  float w42Head = smoothstep( ${f(A.spring-1.4)}, ${f(A.spring+A.half)}, w42Y );
  w42T *= mix( 1.0, ${f(A.recess)}*( 1.0-0.35*w42Jamb )*( 1.0-0.25*w42Head ), w42Open );
  w42T *= mix( 1.0, 0.62, w42Cham );
  // the shafts: pale, a lit left edge and a shaded right one; the wall right of each takes its shadow (the pairs' gap darkest)
  float w42Left = mix( ${f(s1)}, ${f(o)}, step( 0.0, w42X ) );
  float w42Right = mix( ${f(o)}, ${f(s1)}, step( 0.0, w42X ) );
  float w42Lit = ${inBox(`0.035-abs( w42D-w42Left )`,'w42Fu')};
  float w42Dark = ${inBox(`0.035-abs( w42D-w42Right )`,'w42Fu')};
  float w42Cast = step( 0.0, w42X )*step( ${f(s1)}, w42D )*( 1.0-smoothstep( 0.0, 0.1, w42D-${f(s1)} ) )*w42Above*( 1.0-w42Over );
  // the narrow gap between a pair: one even shade (pass 3b: its own block tones and joints read as a dashed line down each pier)
  float w42Gap = step( ${f(o+A.shaft)}, w42D )*w42Above*( 1.0-w42Over )*( 1.0-w42Shaft );
  w42T = mix( w42T, ${f(A.gapTone)}, w42Gap );
  w42Tint = mix( w42Tint, vec3( 1.0 ), w42Gap );
  w42T = mix( w42T, ${f(A.shaftTone)}*( 1.0+0.12*w42Lit-0.3*w42Dark ), w42Shaft );
  w42T *= 1.0-0.4*w42Cast;
  // the capitals and bases: a wider pale block on each shaft, a shadow under the capital
  float w42Wide = ${inBox(`${f(s1+A.flare)}-w42D`,'w42Fu')}*( 1.0-${inBox(`${f(o-A.flare)}-w42D`,'w42Fu')} );
  float w42Cap = w42Wide*${inBox(`w42Y-${f(A.spring-A.capital)}`,'w42Fy')}*( 1.0-w42Over );
  float w42Base = w42Wide*w42Above*( 1.0-${inBox(`w42Y-${f(A.plinth[1]+A.base)}`,'w42Fy')} );
  w42T = mix( w42T, 1.24, max( w42Cap, w42Base ) );
  w42T *= 1.0-0.4*w42Wide*( 1.0-smoothstep( 0.0, 0.08, ${f(A.spring-A.capital)}-w42Y ) )*step( w42Y, ${f(A.spring-A.capital)} );
  // weathering: a stain under the capitals on the shafts, and under the string course over the whole face with streaks running down
  float w42Below = ${f(A.string[0])}-w42Y;
  float w42Streak = ${f(A.stain.streakKeep)}*smoothstep( 0.5, 0.8, w35Noise( vec2( w42U*5.0, w42Y*0.35 ) ) )*( 1.0-smoothstep( 0.0, ${f(A.stain.streak)}, w42Below ) )*step( 0.0, w42Below );
  float w42Stain = ( 1.0-smoothstep( 0.0, ${f(A.stain.under)}, w42Below ) )*step( 0.0, w42Below )*( 0.6+0.4*w35Noise( vec2( w42U*2.0, 3.0 ) ) );
  float w42CapStain = w42Shaft*( 1.0-smoothstep( 0.0, ${f(A.stain.cap)}, ${f(A.spring-A.capital)}-w42Y ) )*step( w42Y, ${f(A.spring-A.capital)} );
  w42T *= ( 1.0-${f(A.stain.deep)}*max( w42Stain, w42CapStain ) )*( 1.0-${f(A.stain.streakDeep)}*w42Streak*( 1.0-w42Shaft ) );
  w42T *= 1.0-${f(A.stain.footDeep)}*( 1.0-smoothstep( ${f(A.stain.foot[0])}, ${f(A.stain.foot[1])}, w42Y ) )*( 0.7+0.3*w35Noise( vec2( w42U*1.3, 7.0 ) ) );
  // the ring: the pale band (its right flank a shade darker), the groove, the lit fillet
  w42T = mix( w42T, 1.22*( 1.0-0.12*step( 0.0, w42X ) ), w42Band );
  w42T = mix( w42T, 0.6, w42Groove );
  w42T = mix( w42T, 1.32, w42Fillet );
  // the string course over the heads and the plinth: a lit top, a shadow under each
  float w42Str = ${inBox(`w42Y-${f(A.string[0])}`,'w42Fy')}*( 1.0-${inBox(`w42Y-${f(A.string[0]+A.string[1])}`,'w42Fy')} );
  float w42StrY = ( w42Y-${f(A.string[0])} )/${f(A.string[1])};
  // the band: a dark drip line at its foot, a fascia, a pale upper face and a lit top edge
  float w42StrT = 0.82+0.32*step( 0.12, w42StrY )+0.1*step( 0.55, w42StrY )+0.1*step( 0.86, w42StrY );
  w42T = mix( w42T, w42StrT, w42Str );
  w42T *= 1.0-0.45*( 1.0-smoothstep( 0.0, 0.14, ${f(A.string[0])}-w42Y ) )*step( w42Y, ${f(A.string[0])} );
  float w42Up = ${inBox(`w42Y-${f(A.plinth[0])}`,'w42Fy')};
  w42T *= mix( 1.0, 1.2*( 1.0+0.12*smoothstep( ${f(A.plinth[1]-.04)}, ${f(A.plinth[1])}, w42Y ) ), w42Up*( 1.0-w42Above )*( 1.0-w42Wide ) );
  w42T *= 1.0-0.4*( 1.0-w42Up )*( 1.0-smoothstep( 0.0, 0.12, ${f(A.plinth[0])}-w42Y ) );
  w42T *= mix( ${f(A.plinthTone)}, 1.0, w42Up );
  w42Tint = mix( w42Tint, vec3( 1.0 ), max( max( w42Band, w42Fillet ), max( w42Str, max( w42Cap, w42Base ) ) ) );
  // wave 43 pass 3: ochre streaks running down from the string course over each shaft, through its capital and on below it, each its
  // own length (R-wv1-b2: yellow-ochre runs from the cornice and the pilaster heads, not an even band)
  float w43Sx = abs( w42D-${f(o+A.shaft/2)} )+${f(A.ochre.width/3)}*( w35Noise( vec2( w42U*2.0, w42Y*0.6 ) )-0.5 );
  float w43Col = 1.0-smoothstep( ${f(A.ochre.width*.4)}, ${f(A.ochre.width)}, w43Sx );
  float w43Down = ${f(A.string[0])}-w42Y;
  float w43Len = ${f(A.ochre.len[0])}+${f(A.ochre.len[1])}*w35Hash( vec2( floor( w42World.x/${f(A.pitch)} ), step( 0.0, w42X ) ) );
  float w43Run = w43Col*step( 0.0, w43Down )*( 1.0-smoothstep( ${f(A.ochre.len[0]*.3)}, w43Len, w43Down ) )*( 1.0-w42Str )*step( ${f(A.plinth[1])}, w42Y );
  float w43Str = ${f(A.ochre.keep)}*0.55+${f(A.ochre.keep)}*0.45*w35Hash( vec2( floor( w42World.x/${f(A.pitch)} ), 3.0+step( 0.0, w42X ) ) );
  w42T *= 1.0-${f(A.ochre.deep)}*w43Run*w43Str;
  w42Tint = mix( w42Tint, ${v3(A.ochre.tint)}, 0.85*w43Run*w43Str );
  diffuseColor.rgb = ${v3(A.stone)}*w42Tint*w42T;
  }
}
#endif
// waverley-wall-w42-end`;
}
/** Put the day block after wave 35's (its own marks, so a helper outside the material's hook: tools/tests/three-squeeze.test.ts). */
export function w42WallInsert(text:string):string{
 return text.replace('// waverley-arcade-w35-end',()=>`// waverley-arcade-w35-end${w42WallGlsl()}`);
}
/** The gable wall's material, after addArcadeAshlar (waverley-station.ts). */
export function addWallW42(material:THREE.MeshLambertMaterial):void{
 const before=material.onBeforeCompile,key=material.customProgramCacheKey();
 material.onBeforeCompile=(shader,renderer)=>{before.call(material,shader,renderer);shader.fragmentShader=w42WallInsert(shader.fragmentShader);};
 material.customProgramCacheKey=()=>key+'-waverley-wall-w42';
}

/** Night (after dark only). `taps`: the floor in front of the face sampled at these distances out (m) and `along` m either side, each
 *  tap's pool weighed by `weight` (the nearer floor's pools reach the wall's foot, the farther platform's lamps light it higher);
 *  `rise`: the spill full from the foot to `rise[0]` m over the ground, falling to `rise[2]` of it by `rise[1]` m (the pendants hang
 *  about 5 m up: the wall above them gets their edge only); `gain` of the lamps' colour on the stone at a full pool, plus `fill` (the
 *  lamps' bounce under the shed); the moon and sky light on the face greyed `grey` of the way to its luminance and kept `keep`.
 *  ASSUMED, set from captures against BASE's flat navy night wall. The station face only (the outer face and coping untouched). */
export const WAVERLEY_W42_WALL_NIGHT={taps:[5.5,6.5,18] as const,along:1,weight:[.45,.45,.2] as const,rise:[1.9,7.5,.12] as const,gain:.38,fill:.005,grey:.65,keep:.6} as const;
// Pass 3 (w42 wall p1 score: "the night spill too even, 28 at the head to 39 at the foot; steepen toward ~2:1 foot to cornice and tie the
// pools to the lamp positions"): the fall starts at the foot and ends at the cornice at .12 (was 3 m to 9 m, to .3); the taps nearer
// (2.5, 5, 8 m, the nearest floor weighted most) and only 1 m either side (was 2.5), so each lamp's pool shows on the wall above it;
// the even fill .03 -> .005 and the pools' gain .15 -> .2. ASSUMED, set against the p3 capture (MEASURED above).
// Pass 3b (own p4 capture: the face fell to 15 luma, BASE's navy level, the pools gone): the pool map MEASURED along the face (a
// scratch script over waverley-furniture.ts's baked map) holds the nearest lamp row's pools 5-8 m out, peaking at 6 m, one every ~6 m
// along, and the next row's at 16-19 m; at 2.5 m nothing. So the taps at 5.5 and 6.5 m (the row under the lamps) and 18 m (the far
// row, lighting the wall higher), the gain .2 -> .16 and the cornice's share .12 -> .18 for about 2:1 foot to cornice.
// Pass 3c (own p4b capture, MEASURED night luma p50: the near foot x 1050-1250 y 480-560 26.7, the cornice y 200-260 19.4, BASE 15.7
// and 14.9; the pools did not show over the moon's floor): gain .16 -> .35, the cornice's share back to .12.
// Pass 2 (own p1 capture: at gain 1.1, fill .14 the station face read p50 113 luma at night against 93 at noon, wv-roof-underside x 900-1280
// y 250-560, MEASURED): about an eighth of that, for a night face near 40, well under noon.

/** The spill's height profile at world height `y` (the GLSL's, for tests). */
export function w42WallRise(y:number):number{
 const [a,b,k]=WAVERLEY_W42_WALL_NIGHT.rise,t=Math.min(1,Math.max(0,(y-WAVERLEY_LEVELS.ground-a)/(b-a)));return 1-(1-k)*t*t*(3-2*t);
}

/** The night block, after lights_fragment_end; uniforms uW42WallLevel, uW42PoolMap, uW42PoolRect. `lamp` the lamps' colour. */
export function w42WallNightGlsl(lamp:readonly number[]):string{
 const N=WAVERLEY_W42_WALL_NIGHT,[a,b,k]=N.rise,F=WAVERLEY_GABLE_FACE;
 const taps=N.taps.flatMap((d,i)=>[-N.along,0,N.along].map(t=>`w42Tap(w42W.xz + w42Out*${f(d)} + w42Along*${f(t)})*${f(N.weight[i]!/3)}`)).join('\n   + ');
 return `
// waverley-w42-wall-night-begin (WAVERLEY_W42_WALL_NIGHT)
{
 vec3 w42W = cameraPosition - vViewPosition*mat3(viewMatrix);
 vec3 w42N = normalize(normal*mat3(viewMatrix));
 float w42Face = uW42WallLevel*(1.0-smoothstep(0.3, 0.6, abs(w42N.y)))*step(w42N.x*${f(F.out[0])}+w42N.z*${f(F.out[1])}, 0.0);
 vec2 w42Out = normalize(w42N.xz + vec2(1e-5));
 vec2 w42Along = vec2(-w42Out.y, w42Out.x);
 float w42Pool = ${taps};
 float w42T = clamp((w42W.y - ${f(WAVERLEY_LEVELS.ground+a)})/${f(b-a)}, 0.0, 1.0);
 float w42Rise = 1.0 - ${f(1-k)}*w42T*w42T*(3.0-2.0*w42T);
 reflectedLight.directDiffuse = mix(reflectedLight.directDiffuse, vec3(dot(reflectedLight.directDiffuse, vec3(0.2126, 0.7152, 0.0722))), ${f(N.grey)}*w42Face)*mix(1.0, ${f(N.keep)}, w42Face);
 reflectedLight.indirectDiffuse = mix(reflectedLight.indirectDiffuse, vec3(dot(reflectedLight.indirectDiffuse, vec3(0.2126, 0.7152, 0.0722))), ${f(N.grey)}*w42Face)*mix(1.0, ${f(N.keep)}, w42Face);
 totalEmissiveRadiance += w42Face*diffuseColor.rgb*${v3(lamp)}*(${f(N.fill)} + ${f(N.gain)}*min(w42Pool, 1.0)*w42Rise);
}
// waverley-w42-wall-night-end`;
}
/** The pool map tap (GLSL function), zero off the map. */
const W42_TAP=`float w42Tap(vec2 p){ vec2 uv = (p - uW42PoolRect.xy)*uW42PoolRect.zw; return texture2D(uW42PoolMap, uv).r*step(0.0,uv.x)*step(uv.x,1.0)*step(0.0,uv.y)*step(uv.y,1.0); }`;

/** Give the gable wall (`waverley-gable-wall`) its night program: one call from waverley-night.ts createWaverleyGlow, `lamp` the pendants'
 *  colour (WAVERLEY_W38_NIGHT.lamp, passed in: importing it here would close a module cycle). Returns the undo. */
export function wallNightW42(scene:THREE.Object3D,level:{value:number},hasNight:()=>boolean,pools:{map:THREE.Texture;rect:THREE.Vector4}|undefined,
 lamp:readonly number[],nightPrograms:THREE.Material[]):(()=>void)|undefined{
 const m=(scene.getObjectByName('waverley-gable-wall') as THREE.Mesh|undefined)?.material as THREE.MeshLambertMaterial|undefined;
 if(!m?.isMeshLambertMaterial||!pools)return;
 const before=m.onBeforeCompile,key=m.customProgramCacheKey;
 m.onBeforeCompile=(shader,renderer)=>{
  before.call(m,shader,renderer);
  if(!hasNight())return;
  Object.assign(shader.uniforms,{uW42WallLevel:level,uW42PoolMap:{value:pools.map},uW42PoolRect:{value:pools.rect}});
  shader.fragmentShader=shader.fragmentShader.replace('#include <common>',`#include <common>\nuniform float uW42WallLevel;\nuniform sampler2D uW42PoolMap;\nuniform vec4 uW42PoolRect;\n${W42_TAP}`)
   .replace('#include <lights_fragment_end>',`#include <lights_fragment_end>${w42WallNightGlsl(lamp)}`);
 };
 m.customProgramCacheKey=()=>key.call(m)+(hasNight()?'-w42-wall-night':'');
 nightPrograms.push(m);m.needsUpdate=true;
 return ()=>{m.onBeforeCompile=before;m.customProgramCacheKey=key;m.needsUpdate=true;};
}
