import type * as THREE from 'three';
import {WAVERLEY_W40_GORSE} from './waverley-calton-w40.ts';
import {WAVERLEY_W41_GORSE,w41GorseGlsl} from './waverley-calton-w41.ts';
import {WAVERLEY_W42_GORSE} from './waverley-hills-w42.ts';
import {w44CragGlsl} from './waverley-calton-w44.ts'; // W44 C4
// W26 C4 (both city scorers, f3184577: the hill at the right of wv-calton-hill-d2, x 1150-1280, y 290-360, "a streaked brown and green
// slope with stretched horizontal texture and blue-grey speckle blobs, no dark cliff band"; R-wv3-d2: the dark crag band under the
// gorse). MEASURED, Node raycast from the d2 eye: that hill is the Salisbury Crags' north-west face, 1.04-1.12 km out, at x 1050-1165,
// z 325-420, seen face on; the 32 m backdrop DTM (and the main ground's east edge, x to 1088) smooths its cliff into a 37 degree ramp.
// The band is drawn by both grounds' programs from one rule, so it runs on across the extents' joint: on ground facing the face's way
// (`facing`, the horizontal share of the smooth normal along `dir`), from `top` to `foot` m under the crest (CREST, MEASURED), its foot
// broken by a `footCell` m noise and its rock split by vertical joints (`joint` m across, `joint[1]` m tall: columnar dolerite), in
// `tone` (linear umber, CRAG_FACE's family), `share` opaque. The face's massed hanging-wood trees (the speckles) are not planted
// (onSalisburyFace). ASSUMED band depth, tone and joints, after R-wv3-d2.

/** MEASURED (the backdrop's 0.5 m DTM, waverley-backdrop.json): the crest's height (scene datum) every 20 m of z, from z0. */
export const SALISBURY_CREST={z0:260,step:20,y:[55.5,60.5,67.2,74.4,75.4,82.7,84.5,90.8,92.4,93.4,98.7,102.4,104.3,105.8,106.8,110.3] as const,
 /** the crest's x at z: x0 + slope (z - z0) (MEASURED, a line through the DTM's highest points, within 10 m from z 260 to 560) */
 x0:1250,slope:-.767} as const;
// own capture p1: foot 15-27 m and joints 3.2 m across at .55-1.12 read as one brown wash over the whole face, no rock: the band
// narrower, so the grass shows under it, and its joints wider and stronger, legible at 1.1 km (about a pixel a metre)
// W27 C4 (both city baselines, 1abe832f: the band at d2 x 1060-1280, y 300-350, "a soft brown blotch", where R-wv3-d2 shows a distinct dark
// cliff band): at 1.1 km a pixel is about a metre, so the band reads as a cliff line only as one continuous dark stripe with a crisp top.
// The top edge crisp (`top` 1.5-4.5 to .5-1.8 m under the crest), the foot deeper and steadier (`foot` 9-18 to 15-21 m over a 40 m
// `footCell`, was 14), the face rule wider (`facing` .22-.4 to .1-.26, the smooth normal's dips broke the band into patches), the joints
// gentler and broader (`jointTone` .42-1.2 to .8-1.08, `joint` 5 x 18 to 9 x 32 m: the strong small cells read as blotches) and the tone a
// darker grey-brown, not umber (.11,.085,.055 to .055,.052,.045). ASSUMED, after R-wv3-d2.
export const SALISBURY_BAND={top:[.5,1.8] as const,foot:[15,21] as const,footCell:40,joint:[9,32] as const,jointTone:[.8,1.08] as const,
 west:75,ends:30,dir:[-.794,-.609] as const,facing:[.1,.26] as const,tone:[.055,.052,.045] as const,share:.95,
 /** the trees left off the face: massed (wood, scrub) trees from `treeTop` m under the crest up, out to `treeWest` m west of it
  *  (MEASURED, Node: the speckles are hanging-wood crowns 70-120 m west of the crest, 37-50 m under it) */
 treeTop:55,treeWest:130} as const;

/** The crest (x, y) at z, as the program reads it. */
export function salisburyCrest(z:number):{x:number;y:number}{
 const C=SALISBURY_CREST,f=Math.min(C.y.length-1,Math.max(0,(z-C.z0)/C.step)),i=Math.min(C.y.length-2,Math.floor(f));
 return {x:C.x0+C.slope*(z-C.z0),y:C.y[i]+(C.y[i+1]-C.y[i])*(f-i)};
}
const zEnd=()=>SALISBURY_CREST.z0+SALISBURY_CREST.step*(SALISBURY_CREST.y.length-1);
/** Whether a massed tree at (x, z) on ground y stands on the face (within treeWest m west of the crest and treeTop m under it). */
export function onSalisburyFace(x:number,z:number,y:number):boolean{
 const B=SALISBURY_BAND,C=SALISBURY_CREST;if(z<C.z0||z>zEnd())return false;const c=salisburyCrest(z);
 return x<=c.x+4&&x>=c.x-B.treeWest&&c.y-y<=B.treeTop;
}
const f=(v:number)=>v.toFixed(3);
/** W34 C6 (both city baselines, dc25aa63: wv-calton-hill-d2 x 690-1280, y 295-392 "horizontal orange-brown blur bands"; R-wv3-d2: gold gorse
 *  speckled with dark scrub on Arthur's Seat, and a dark crag over scree and grass on the Salisbury Crags). MEASURED, Node raycast from
 *  the d2 eye: Arthur's Seat is 1.6-1.9 km out (x 1600-2100), the Crags' face 1.0-1.2 km (x 1020-1265, z 180-420), so a pixel is 1-1.8 m. The
 *  cover's patches are laid out across the view and up the face (hillFace), not in plan, so the slope's foreshortening and the 32 m
 *  lattice no longer draw them into bands. ASSUMED tones and sizes (linear; cells in m). */
/** W37 C6 (both city baselines, af54d1be: Arthur's Seat's gorse "a solid orange band", wv-calton-hill-d2 x 690-1120, y 320-392). MEASURED,
 *  same frame: the gold share already matches R-wv3-d2's (0.30 against 0.32, x 880-1340, y 310-370 of the photo), but its patches fade into
 *  the scrub over 0.42-0.62 of the patch noise, so most of the hill is an orange-brown blend (luma p10 71, median 137; the photo's 63, 120,
 *  bright gorse clumps between dark scrub). The patch edge is narrowed to `seat.edge` (its middle .53, W34's .52: the share a shade lower). ASSUMED. */
export const HILL_COVER={across:[-.26,.966] as const,deep:.3,seat:{x:[1600,1700,2150,2250] as const,z:[-160,-60,620,720] as const,y:[14,22] as const,cells:WAVERLEY_W42_GORSE.cells, // W42 C4: about 1.7 times (were 75, 24, 10, 5.5)
 
 gold:WAVERLEY_W42_GORSE.gold,edge:[.49,.57] as const,scrub:WAVERLEY_W41_GORSE.scrub,grass:WAVERLEY_W41_GORSE.grass, // W41 C4: gold (was .47,.2,.012), scrub and grass (WAVERLEY_W40_GORSE's) to WAVERLEY_W41_GORSE
rock:WAVERLEY_W42_GORSE.rock,share:.95}, // W42 C4 pass 2: rock a dark green-brown shade (was .07,.06,.047)
 crags:{west:[190,150] as const,y:[18,28] as const,scree:[.1,.092,.074] as const,grass:[.1,.128,.042] as const,scrub:[.05,.063,.026] as const,gorse:[.2,.125,.02] as const,crack:[.55,1.75] as const,share:.95}} as const;
/** GLSL: `float salisburyBand( vec3 w, vec3 n )`, the band's weight at world point w with world normal n; and `float salisburyJoint( vec3 w )`
 *  and SALISBURY_TONE. Needs a `float salisburyNoise( vec3 )` value noise in [0, 1) declared before it (each program has its own). */
export function salisburyGlsl(noise:string):string{
 const C=SALISBURY_CREST,B=SALISBURY_BAND,H=HILL_COVER,A=H.seat,G=H.crags,Gw=WAVERLEY_W40_GORSE,v3=(c:readonly number[])=>`vec3( ${c.map(v=>v.toFixed(4)).join(', ')} )`;
 const ramp=(v:string,r:readonly number[])=>`smoothstep( ${f(r[0])}, ${f(r[1])}, ${v} ) * ( 1.0 - smoothstep( ${f(r[2])}, ${f(r[3])}, ${v} ) )`;
 let crest=` float sy = ${f(C.y[0])};\n`;for(let i=0;i<C.y.length-1;i++)crest+=` sy += ${f(C.y[i+1]-C.y[i])} * clamp( ( w.z - ${f(C.z0+i*C.step)} ) / ${f(C.step)}, 0.0, 1.0 );\n`;
 return `const vec3 SALISBURY_TONE = vec3( ${B.tone.map(f).join(', ')} );
float salisburyBand( vec3 w, vec3 n ) {
${crest} float sx = ${f(C.x0)} + ${f(C.slope)} * ( w.z - ${f(C.z0)} );
 float d = sy - w.y;
 float plan = smoothstep( ${f(C.z0)}, ${f(C.z0+B.ends)}, w.z ) * ( 1.0 - smoothstep( ${f(zEnd()-B.ends)}, ${f(zEnd())}, w.z ) ) * smoothstep( sx - ${f(B.west)}, sx - ${f(B.west-15)}, w.x ) * ( 1.0 - smoothstep( sx, sx + 8.0, w.x ) );
 float face = smoothstep( ${f(B.facing[0])}, ${f(B.facing[1])}, dot( n.xz, vec2( ${B.dir.map(f).join(', ')} ) ) );
 float foot = mix( ${f(B.foot[0])}, ${f(B.foot[1])}, ${noise}( vec3( w.x / ${f(B.footCell)}, w.y / ${f(B.footCell*.5)}, w.z / ${f(B.footCell)} ) ) );
 return plan * face * smoothstep( ${f(B.top[0])}, ${f(B.top[1])}, d ) * ( 1.0 - smoothstep( foot - 3.0, foot, d ) ) * ${f(B.share)};
}
float salisburyJoint( vec3 w ) { return mix( ${f(B.jointTone[0])}, ${f(B.jointTone[1])}, ${noise}( vec3( w.x / ${f(B.joint[0])}, w.y / ${f(B.joint[1])}, w.z / ${f(B.joint[0])} ) ) ); }
// the plan alone (no slope or depth), for the stretched textures the band replaces
float salisburyZone( vec3 w ) {
 float sx = ${f(C.x0)} + ${f(C.slope)} * ( w.z - ${f(C.z0)} );
 return smoothstep( ${f(C.z0-B.ends)}, ${f(C.z0)}, w.z ) * ( 1.0 - smoothstep( ${f(zEnd())}, ${f(zEnd()+B.ends)}, w.z ) ) * smoothstep( sx - ${f(B.west+40)}, sx - ${f(B.west)}, w.x ) * ( 1.0 - smoothstep( sx + 20.0, sx + 60.0, w.x ) );
}
vec3 hillFace( vec3 w ) { return vec3( dot( w.xz, vec2( ${f(H.across[0])}, ${f(H.across[1])} ) ), w.y, ${f(H.deep)} * dot( w.xz, vec2( ${f(H.across[1])}, ${f(-H.across[0])} ) ) ); }
${w41GorseGlsl()}${w44CragGlsl(noise)}// W34 C6: Arthur's Seat's gorse, scrub, grass and outcrops (HILL_COVER.seat)
vec3 seatCover( vec3 c, vec3 w ) {
 float on = ${ramp('w.x',A.x)} * ${ramp('w.z',A.z)} * smoothstep( ${f(A.y[0])}, ${f(A.y[1])}, w.y );
 if ( on <= 0.0 ) return c;
 vec3 p = hillFace( w );
 p = w41GorseTurn( p ); // W41 C4: the noise off the screen's axes (WAVERLEY_W41_GORSE.turn)
 float m = ${f(Gw.mix[0])} * ${noise}( p / ${f(A.cells[1])} + 5.0 ) + ${f(Gw.mix[1])} * ${noise}( p / ${f(A.cells[2])} + 1.7 ) + ${f(Gw.mix[2])} * ${noise}( p / ${f(A.cells[3])} + 8.3 ); // W40 pass 2: the finer cells weigh more (WAVERLEY_W40_GORSE.mix)
 float gold = w41GorseEdge( m + ${f(Gw.broad)} * ( ${noise}( p / ${f(A.cells[0])} + 2.1 ) - 0.5 ), w, ${f(A.edge[0])}, ${f(A.edge[1])} ); // W37 C6: crisp patches (HILL_COVER.seat.edge); W40 pass 2: the broad term .55 to WAVERLEY_W40_GORSE.broad; W41 C4: the edge at least a pixel wide (WAVERLEY_W41_GORSE.aa)
 vec3 k = mix( ${v3(A.scrub)}, ${v3(A.grass)}, smoothstep( ${f(WAVERLEY_W40_GORSE.grassAt[0])}, ${f(WAVERLEY_W40_GORSE.grassAt[1])}, ${noise}( p / 13.0 + 3.3 ) ) ); // W40 C4: dark scrub between the gold, grass rarer (WAVERLEY_W40_GORSE)
 k = mix( k, ${v3(A.gold)} * mix( ${f(WAVERLEY_W42_GORSE.mottle[0])}, ${f(WAVERLEY_W42_GORSE.mottle[1])}, ${noise}( p / 4.0 + 6.1 ) ), gold );
 p = hillFace( w ); // W41 C4: the outcrops' bands on the unturned face, as before
 k = mix( k, ${v3(A.rock)}, 0.6 * smoothstep( 0.56, 0.72, 0.6 * ${noise}( vec3( p.x / 22.0, p.y / 12.0, p.z / 22.0 ) + 9.4 ) + 0.4 * ${noise}( p / 6.0 + 2.7 ) ) );
 return mix( c, k, on * ${f(A.share)} );
}
// W34 C6: the Crags: the band's rock cracked, scree under it, then grass with scrub and, low down, gorse (HILL_COVER.crags)
vec3 cragsCover( vec3 c, vec3 w, float band ) {
 float sx = ${f(C.x0)} + ${f(C.slope)} * ( w.z - ${f(C.z0)} );
 float on = smoothstep( 180.0, 215.0, w.z ) * ( 1.0 - smoothstep( ${f(zEnd()-20)}, ${f(zEnd()+30)}, w.z ) ) * smoothstep( sx - ${f(G.west[0])}, sx - ${f(G.west[1])}, w.x ) * ( 1.0 - smoothstep( sx + 20.0, sx + 60.0, w.x ) ) * smoothstep( ${f(G.y[0])}, ${f(G.y[1])}, w.y );
 if ( on <= 0.0 ) return c;
${crest} vec3 p = hillFace( w );
 float d = sy - w.y;
 float m = 0.3 * ${noise}( p / 15.0 + 2.0 ) + 0.37 * ${noise}( p / 6.0 + 7.1 ) + 0.33 * ${noise}( p / 3.2 + 4.2 );
 float run = ${noise}( vec3( p.x / 5.0, p.y / 22.0, p.z / 9.0 ) + 1.9 );
 vec3 k = mix( ${v3(G.grass)} * mix( 0.8, 1.2, ${noise}( p / 4.0 + 8.8 ) ), ${v3(G.scrub)}, smoothstep( 0.44, 0.68, m ) );
 k = mix( k, ${v3(G.gorse)}, smoothstep( 0.58, 0.74, 0.6 * ${noise}( p / 9.0 + 5.5 ) + 0.4 * ${noise}( p / 4.0 + 3.1 ) ) * ( 1.0 - smoothstep( 40.0, 58.0, w.y ) ) );
 float scree = smoothstep( 12.0, 17.0, d ) * ( 1.0 - smoothstep( 22.0, 40.0, d + 18.0 * ( run - 0.5 ) ) ) * smoothstep( 0.62, 0.45, m );
 k = mix( k, ${v3(G.scree)} * mix( 0.75, 1.25, run ), scree );
 k = mix( k, c * mix( ${f(G.crack[0])}, ${f(G.crack[1])}, 0.6 * run + 0.4 * ${noise}( vec3( p.x / 3.0, p.y / 7.0, p.z / 6.0 ) + 6.6 ) ) * w44CragColumns( p ), clamp( band * 1.1, 0.0, 1.0 ) ); // W44 C4: rock columns (WAVERLEY_W44_CRAG)
 return mix( c, k, on * ${f(G.share)} );
}`;
}
/** The main ground's drape (waverley-ground-cover, whose east edge at x 1088 crosses the face) draws the same band over its map. */
export function salisburyCover<M extends THREE.Material>(m:M):M{
 const before=m.onBeforeCompile,key=m.customProgramCacheKey();
 m.onBeforeCompile=(sh,r)=>{before.call(m,sh,r);
  sh.vertexShader=sh.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 vSalisW;').replace('#include <project_vertex>','#include <project_vertex>\nvSalisW = ( modelMatrix * vec4( transformed, 1.0 ) ).xyz;');
  sh.fragmentShader=sh.fragmentShader.replace('#include <common>',`#include <common>
varying vec3 vSalisW;
float salisburyHash( vec3 p ) { p = fract( p * 0.3183099 + 0.1 ); p *= 17.0; return fract( p.x * p.y * p.z * ( p.x + p.y + p.z ) ); }
float salisburyNoise( vec3 x ) { vec3 i = floor( x ), f = fract( x ); f = f * f * ( 3.0 - 2.0 * f );
 return mix( mix( mix( salisburyHash( i ), salisburyHash( i + vec3( 1, 0, 0 ) ), f.x ), mix( salisburyHash( i + vec3( 0, 1, 0 ) ), salisburyHash( i + vec3( 1, 1, 0 ) ), f.x ), f.y ),
  mix( mix( salisburyHash( i + vec3( 0, 0, 1 ) ), salisburyHash( i + vec3( 1, 0, 1 ) ), f.x ), mix( salisburyHash( i + vec3( 0, 1, 1 ) ), salisburyHash( i + vec3( 1, 1, 1 ) ), f.x ), f.y ), f.z ); }
${salisburyGlsl('salisburyNoise')}`).replace('#include <color_fragment>',`#include <color_fragment>
// salisbury-band-begin (W26 C4: SALISBURY_BAND)
{ vec3 salisN = normalize( ( vec4( vNormal, 0.0 ) * viewMatrix ).xyz );
 diffuseColor.rgb = mix( diffuseColor.rgb, SALISBURY_TONE * salisburyJoint( vSalisW ), salisburyBand( vSalisW, salisN ) );
 diffuseColor.rgb = cragsCover( diffuseColor.rgb, vSalisW, salisburyBand( vSalisW, salisN ) ); }
// salisbury-band-end`);};
 m.customProgramCacheKey=()=>`${key}+salisbury-band`;
 return m;
}
