// Wave 47, the Governor's House stone (C4; 8095ac11 city baseline s1, wv-calton-hill-d2 x 240-365, y 243-330 against R-wv3-d2: "paler
// and more beige than the blackened rubble"). MEASURED (8095ac11 d2 capture against R-wv3-d2, medians): the photo's house is near-neutral
// grey (round tower x 415-452, y 205-285 of 1600: (78,80,76), sat .05; square tower (57,64,65), sat .12; house front (55,61,55), sat .10)
// and strongly mottled by soot (luma p10-p90 45-115, 41-101, 26-100). The capture's is beige (round tower x 328-362, y 268-300: (62,58,52),
// hue 34, sat .17; west wing x 242-292, y 288-305: (49,45,38), hue 38, sat .22) and smooth (p10-p90 44-91). Luma against the turreted
// block at lower left in the same frame (photo 73, capture 63): photo .81-1.08, capture .71-.94, so the median is NOT paler than the
// photo's and is kept near BASE (wave-32 lesson); what reads pale is the warm, even, unsooted tone. So by day, inside the house's box
// (w45GovernorBox, as W45's bounce), the stone keeps `chroma` of its colour (beige to a grey) and takes a soot mottle: a smooth value
// noise `cell` m across the face by `cell[1]` m up it (soot runs down a face), mapped to [`lo`, `hi`] of the stone's value, so the mean
// falls a little and the darkest patches read blackened. Smooth, not per block (wave-45 lesson), and cells about 8 x 17 px at d2 (4.8 px
// a metre at 217 m, MEASURED from the frozen camera), so it reads at native size (wave-46 lesson: nothing finer than ~3 px).
// Day only: at night the factors are 1, so night keeps BASE's output. No triangles, no draws.
import type * as THREE from 'three';
import {W48_GOVDARK_LIT,w48GovdarkCore} from './waverley-govdark-w48.ts';
import {w49GovstoneCore} from './waverley-govstone-w49.ts';
import {w50GovbrownCore,w50RubbleCore} from './waverley-govbrown-w50.ts';
import {w51StandrewCore} from './waverley-standrew-w51.ts';
import {w52StandrewCore} from './waverley-standrew-w52.ts';
import {w53AtticZone,w53StandrewCore} from './waverley-standrew-w53.ts';
import {FACADE_GLASS} from './materials.ts';

const f=(x:number)=>x.toFixed(4);
const DAY='smoothstep( 0.50, 1.50, dot( directionalLights[ 0 ].color, vec3( 0.3333 ) ) )';

/** ASSUMED, from the MEASURED photo above: `chroma` the share of the stone's colour kept (sat .17-.22 to about .05, the photo's),
 *  `cell` [across, up] m, `lo`-`hi` the soot factor's range. */
export const WAVERLEY_W47_GOVERNOR={chroma:.25,cell:[1.6,3.5] as const,lo:.74,hi:1.14} as const;
/* Own capture c3 (lo .62, hi 1.04, on the lit colour): grey (sat .02-.05) and mottled, but the medians over the turreted block fell to
 * .76 (round tower), .83 (square) and .60 (west wing) against the photo's 1.08, .85 and .81 and BASE's .94, .89 and .71: too dark
 * (wave-32 lesson). The range lifted so the mean factor sits near 1 and the soot reads as darker patches on BASE's value. */

/** One smooth value noise `w47${o}` (0-1) over the face plane coordinate `q` (cells). */
const noise=(o:string,q:string)=>`
  vec2 w47Q${o} = ${q};
  vec2 w47I${o} = floor( w47Q${o} );
  vec2 w47F${o} = w47Q${o} - w47I${o};
  w47F${o} = w47F${o} * w47F${o} * ( 3.0 - 2.0 * w47F${o} );
  float w47N${o} = mix( mix( fract( sin( dot( w47I${o}, vec2( 12.9898, 78.233 ) ) ) * 43758.5453 ), fract( sin( dot( w47I${o} + vec2( 1.0, 0.0 ), vec2( 12.9898, 78.233 ) ) ) * 43758.5453 ), w47F${o}.x ),
   mix( fract( sin( dot( w47I${o} + vec2( 0.0, 1.0 ), vec2( 12.9898, 78.233 ) ) ) * 43758.5453 ), fract( sin( dot( w47I${o} + vec2( 1.0, 1.0 ), vec2( 12.9898, 78.233 ) ) ) * 43758.5453 ), w47F${o}.x ), w47F${o}.y );`;
/** The lit stone colour `w47C` (in/out) from `w47Day`, the world position `vW45`, the world normal `w47Nw`, in `box` [x0, x1, z0, z1].
 *  The mottle is two planar noises, one along x and one along z, blended by the face's facing (own capture c2: one noise along each
 *  face's own tangent, dot( p, tangent ), turned fast with the facing round the towers' curve and drew 2-3 px vertical flutes). */
export const w47GovernorCore=(box:readonly number[]):string=>{const G=WAVERLEY_W47_GOVERNOR,u=f(G.cell[0]),v=f(G.cell[1]);return `
 { float w47In = step( ${f(box[0]!)}, vW45.x ) * step( vW45.x, ${f(box[1]!)} ) * step( ${f(box[2]!)}, vW45.z ) * step( vW45.z, ${f(box[3]!)} );
  float w47On = w47In * w47Day;${noise('X',`vec2( vW45.x / ${u}, vW45.y / ${v} )`)}${noise('Z',`vec2( vW45.z / ${u} + 17.0, vW45.y / ${v} + 5.0 )`)}
  float w47Wz = abs( w47Nw.x ) / max( abs( w47Nw.x ) + abs( w47Nw.z ), 1e-3 );
  float w47N = mix( w47NX, w47NZ, w47Wz );
  float w47Soot = mix( ${f(G.lo)}, ${f(G.hi)}, smoothstep( 0.15, 0.85, w47N ) );
  float w47L = dot( w47C, vec3( 0.2126, 0.7152, 0.0722 ) );
  vec3 w47G = mix( vec3( w47L ), w47C, ${f(G.chroma)} ) * w47Soot;
  w47C = mix( w47C, w47G, w47On ); }
`;};

/** Patch a city material already carrying W45's world position (w45Calton, waverley-calton-w45.ts: `vW45`) with the Governor's House
 *  grey sooted stone in `box`, by day, on its lit colour just before the output (own captures: graded on the albedo before the lights,
 *  c1 missed three's Lambert copy of it, and c2 left the house body beige, as the walls' and ashlar's later stone grades (W40-W46)
 *  re-warm the lit colour; on the lit colour, every grade is followed). */
export function w47Governor<M extends THREE.Material>(m:M,box:readonly number[]):M{
 const before=m.onBeforeCompile,key=m.customProgramCacheKey();
 m.onBeforeCompile=(sh,r)=>{before.call(m,sh,r);
  sh.fragmentShader=sh.fragmentShader.replace('#include <opaque_fragment>',`
#if NUM_DIR_LIGHTS > 0
// waverley-w47-governor-begin (WAVERLEY_W47_GOVERNOR)
 { float w47Day = ${DAY};
  vec3 w47Nw = inverseTransformDirection( normal, viewMatrix );
  vec3 w47C = outgoingLight;${w47GovernorCore(box)}${W48_GOVDARK_LIT}${w48GovdarkCore(box)}${w49GovstoneCore(box)}${w50RubbleCore(box)}${w50GovbrownCore(box)}${w51StandrewCore(box,FACADE_GLASS.stone)}${w52StandrewCore(box,FACADE_GLASS.stone,w53AtticZone())}${w53StandrewCore(box,FACADE_GLASS.stone)} // W53: the portico's attic and colonnade, the cornice's breaks, deeper bays, the upper block (waverley-standrew-w53.ts); W52: St Andrew's House's stone paler, its eaves, the obelisk's ashlar (waverley-standrew-w52.ts); W51: St Andrew's House's bays (waverley-standrew-w51.ts); W48: the lit faces darker (waverley-govdark-w48.ts); W49: the shaded faces darker, the tint and rubble (waverley-govstone-w49.ts); W50: the rubble varied, the house browner, its neighbours weathered (waverley-govbrown-w50.ts)
  outgoingLight = w47C; }
// waverley-w47-governor-end
#endif
#include <opaque_fragment>`);};
 m.customProgramCacheKey=()=>`${key}+waverley-w47-governor`;
 return m;
}
