// Waverley wave 51, Castle crag broken into stepped rock (C6, C1; both 53eef0fc city baselines: "Crag (480-1170, 395-520): it now runs as
// one even-height cliff across the frame, like a palisade of near-identical columns. In wv3-a the rock is broken and stepped"; the w50
// cragupper p2/p3 scorers: faint horizontal coursing at x 480-515 y 400-440 and x 555-580 y 415-435, the scrub thin strands along joints).
// No geometry, no draw: terms in the W50 jointing (waverley-cragupper-w50.ts) and the w49 scrub (waverley-cragscrub-w49.ts), both rock programs:
//  - the columns bunched: w50's 3 m period drawn out and pressed together by a slow wave along the face, so they run about 2-5 m wide in groups;
//  - the face in groups (buttresses, recesses, plain stretches) of about 12-22 m, each its own tone; a buttress throws a shadow on the
//    stretch beside it away from the sun (the evening sun from screen right, -x, as the baked relief's light), its sunward arris lit;
//  - a stepped ledge across about half the groups, each at its own height: a lit lip over a dark undercut, the rock above set back and
//    mostly unjointed (so the columns stop at different heights), some groups unjointed throughout (massive rock), some leaning back (lighter upward);
//  - (pass 3) the w35 relief's tread dim undone on step treads seen edge-on (the 'coursing' line was one), the massive groups' relief
//    read blurred; the middle face set by hand; the cushions one dome per few metres of ledge;
//  - broad cushion clumps of scrub on the ledges, lit on top, hanging a little over the lip.
// Gated by w50's jointing weight (steep, near, not under the W39 vegetation), so the far views and the slopes draw as before.
import {CRAG_RELIEF} from './waverley-w35-crag.ts';

/** ASSUMED forms, after R-wv3-a (MEASURED in memory there: the upper rock broken into buttresses and recesses, ledges at different heights
 *  with dark undercuts, column bundles of different widths, scrub and trees on the ledges). The castle view sees the face at about 0.29 m
 *  a pixel (MEASURED, w50: CRAG_UPPER_W50's note). `bunch` the column bunching: `amp` columns of drift over a `cell` m wave (w50's
 *  3 m columns then about 2-5 m wide); `group` the face's groups, `len` m each (about 60 px), their edges wandering `warp` of a group over
 *  `warpCell` m; `stand` the shares of recesses and buttresses; `tone` their tones (plain stretches between `plain`); `lean` the share of
 *  groups leaning back, lighter upward by `k` over `half` m either side of `mid` (world y); `cast` the shade a buttress throws on its
 *  neighbour away from the sun (`k`, over `w` m a step), `arris` its sunward edge's lift, `side` its own shaded side; `ledge`: the share of
 *  groups with one, its height range `y` (world m, the visible upper face), `tilt` m across a group, `wander` m along it; `lip` m lit by
 *  `lipK`; the undercut darkened `underK` falling off over `under` m; above it the rock `setBack` toned, its joints kept `aboveJ`;
 *  `mass` the share of groups unjointed. Pass 3 (landing scorer on 3b6dad19: the middle face, x 640-800 y 400-480, still columnar):
 *  `middle` the groups there (MEASURED, Node raycast from the frozen eye: x 640-800 is world x -596 to -640, groups -38 to -36) set by
 *  hand, `stand` and `keep` (1 jointed, 0 massive) each: two set-back recesses either side of a massive block, the first with its ledge;
 *  `tone.max` the group tone's cap (a leaning buttress reached 1.34, over the lit faces' p90); `flat` the mip bias at which the baked
 *  relief is read again on the massive groups (its blocks' vertical edges blurred away, the ratio clamped to `clampFlat`), so they read
 *  as one block, not columns. `tread`: the w35 relief's dim on up-facing rock (CRAG_RELIEF.tread) undone where the face is seen nearly
 *  edge-on (|n.v| under `thin`: a step tread seen from below, a 1-2 px dark line, x 555-590 y 432-434), not under the W39 vegetation.
 *  `night` the share of the group tones kept after dark (the recesses had taken the view's night mean 13.8 to 13.7).
 *  `seed` each per-group draw's own offset into a float-safe hash (chosen so the Castle's ~15 groups hold about five each of recess,
 *  plain and buttress, seven ledges at heights 40-51 m with no two neighbours within 3 m, three massive groups). `cushion` (pass 3, landing scorer: one ledge-long thin strip
 *  at x 1030-1077 y 474-477): one dome per `cell` m of ledge on `share` of the cells, `r` of a cell in radius (about 10-19 px wide), `h` m
 *  tall at its crown (at about 0.37 m a pixel up the face, MEASURED by the same raycast: 7-10 px), its top lumpy by `bump` m, hanging
 *  `hang` m over the lip; dark from its foot, lit toward its crown; a leaf mottle `leaf` (m cell, depth). */
export const CRAG_BREAK_W51={bunch:{amp:7,cell:26},group:{len:17,warp:.6,warpCell:41},stand:{recess:.3,buttress:.3},
 tone:{recess:.66,buttress:1.06,plain:[.97,1.07] as [number,number],max:1.12},lean:{share:.3,k:.15,mid:46,half:7},
 cast:{k:.5,w:2.2},arris:{k:.1,w:.9},side:{k:.45,w:1.4},
 ledge:{share:.5,y:[39,52] as [number,number],tilt:1.4,wander:.35,lip:1,lipK:.25,under:1.8,underK:.62,setBack:.9,aboveJ:.2},
 mass:.25,middle:{groups:[-38,-37,-36],stand:[-1,1,-1],keep:[1,0,1]},flat:2.5,clampFlat:[.6,1.6] as [number,number],
 tread:{thin:[.3,.6] as [number,number]},night:.5,
 seed:{stand:133.57,plain:7.1,lean:19.3,mass:9.28,ledge:.82,ledgeY:3.71,tilt:27.7},
 cushion:{cell:6,share:.75,r:[.25,.45] as [number,number],h:[2.6,3.8] as [number,number],bump:.4,hang:.6,leaf:[.9,.3] as [number,number]}} as const;

const f=(v:number)=>v.toFixed(3);

/** The GLSL (after cragScrubNoise and cragUpperHash): the bunched column coordinate, the group terms and the ledge cushions. */
export function cragBreakGlsl():string{
 const C=CRAG_BREAK_W51,L=C.ledge,K=C.cushion,M=C.middle,s0=f(CRAG_RELIEF.shade[0]),s1=f(CRAG_RELIEF.shade[1]);
 const pick=(v:readonly number[],other:string)=>M.groups.reduce((e,g,k)=>`i == ${g.toFixed(1)} ? ${v[k]!.toFixed(1)} : ( ${e} )`,other);
 return `float cragBreakRelief = 1.0;
float cragBreakDay = 1.0;
float cragBreakHash( float x ) { x = fract( x * 0.1031 ); x *= x + 33.33; x *= x + x; return fract( x ); }
float cragBreakColW51( float u, float y, float period, float wander ) {
 return u / period + wander * ( cragScrubNoise( vec3( u / 9.0, y / 13.0, 3.1 ) ) - 0.5 ) + ${f(C.bunch.amp)} * ( cragScrubNoise( vec3( u / ${f(C.bunch.cell)}, 0.5, 8.3 ) ) - 0.5 );
}
float cragBreakGroupU( float u ) { return u / ${f(C.group.len)} + ${f(C.group.warp)} * ( cragScrubNoise( vec3( u / ${f(C.group.warpCell)}, 1.5, 6.7 ) ) - 0.5 ); }
float cragBreakStand( float i ) { float h = cragBreakHash( i + ${f(C.seed.stand)} ); return ${pick(M.stand,`h < ${f(C.stand.recess)} ? -1.0 : ( h > ${f(1-C.stand.buttress)} ? 1.0 : 0.0 )`)}; }
float cragBreakHasLedge( float i ) { return step( cragBreakHash( i + ${f(C.seed.ledge)} ), ${f(L.share)} ); }
float cragBreakLedgeY( float i, float gf, float u ) {
 return ${f(L.y[0])} + ${f(L.y[1]-L.y[0])} * cragBreakHash( i + ${f(C.seed.ledgeY)} ) + ${f(L.tilt)} * ( cragBreakHash( i + ${f(C.seed.tilt)} ) - 0.5 ) * ( gf - 0.5 )
  + ${f(L.wander)} * ( cragScrubNoise( vec3( u / 2.5, 7.7, 2.9 ) ) - 0.5 );
}
// the rock's tone multiplier (x) and the share of w50's jointing kept (y) at face coordinate u, height y
vec2 cragBreakW51( float u, float y ) {
 float gu = cragBreakGroupU( u );
 float i = floor( gu );
 float gf = fract( gu );
 float ey = max( fwidth( y ), 0.02 );
 float s = cragBreakStand( i );
 float sn = cragBreakStand( i + 1.0 );
 float sp = cragBreakStand( i - 1.0 );
 float tone = s > 0.5 ? ${f(C.tone.buttress)} : ( s < -0.5 ? ${f(C.tone.recess)} : mix( ${f(C.tone.plain[0])}, ${f(C.tone.plain[1])}, cragBreakHash( i + ${f(C.seed.plain)} ) ) );
 tone *= 1.0 + ${f(C.lean.k)} * step( ${f(1-C.lean.share)}, cragBreakHash( i + ${f(C.seed.lean)} ) ) * clamp( ( y - ${f(C.lean.mid)} ) / ${f(C.lean.half)}, -1.0, 1.0 );
 // metres from the group's -x edge (toward the sun, screen right) and its +x edge
 float dr = gf * ${f(C.group.len)};
 float dl = ( 1.0 - gf ) * ${f(C.group.len)};
 tone *= 1.0 - ${f(C.cast.k)} * step( s + 0.5, sp ) * ( 1.0 - smoothstep( 0.0, ${f(C.cast.w)} * max( sp - s, 1.0 ), dr ) );
 tone *= 1.0 + ${f(C.arris.k)} * step( sp + 0.5, s ) * ( 1.0 - smoothstep( 0.0, ${f(C.arris.w)}, dr ) );
 tone *= 1.0 - ${f(C.side.k)} * step( sn + 0.5, s ) * ( 1.0 - smoothstep( 0.0, ${f(C.side.w)}, dl ) );
 tone = min( tone, ${f(C.tone.max)} );
 float keep = ${pick(M.keep,`1.0 - step( cragBreakHash( i + ${f(C.seed.mass)} ), ${f(C.mass)} )`)};
 float has = cragBreakHasLedge( i );
 float dy = y - cragBreakLedgeY( i, gf, u );
 float lip = has * ( smoothstep( -ey, ey, dy ) - smoothstep( ${f(L.lip)} - ey, ${f(L.lip)} + ey, dy ) );
 float under = has * ( 1.0 - smoothstep( -ey, ey, dy ) ) * exp( min( dy, 0.0 ) / ${f(L.under)} );
 float above = has * smoothstep( ${f(L.lip)}, ${f(L.lip+1.5)}, dy );
 tone *= ( 1.0 + ${f(L.lipK)} * lip ) * ( 1.0 - ${f(L.underK)} * under ) * mix( 1.0, ${f(L.setBack)}, above );
 return vec2( tone, keep * mix( 1.0, ${f(L.aboveJ)}, above ) );
}
// the baked relief's tone (as cragRelief) read blurred (a) over its tone at full detail: on a massive group, its blocks' edges taken out
float cragBreakReliefW51( vec4 r0, vec4 a ) {
 float t0 = mix( ${s0}, ${s1}, r0.r ) * ( 0.35 + r0.g );
 float ta = mix( ${s0}, ${s1}, a.r ) * ( 0.35 + a.g );
 return clamp( ta / max( t0, 0.001 ), ${f(C.clampFlat[0])}, ${f(C.clampFlat[1])} );
}
// a ledge's scrub cushion at world point w (rgb, share): broad clumps sitting on the lip, lit on top; 'g' the steep face's weight
vec4 cragBreakCushionW51( vec3 w, float g, vec3 dark, vec3 light, float night ) {
 if ( g <= 0.0 ) return vec4( 0.0 );
 float gu = cragBreakGroupU( w.x );
 float i = floor( gu );
 float gf = fract( gu );
 if ( cragBreakHasLedge( i ) < 0.5 ) return vec4( 0.0 );
 float yl = cragBreakLedgeY( i, gf, w.x );
 float ey = max( fwidth( w.y ), 0.02 );
 // one dome per cell of ledge: its own centre, radius and height; the nearest of three cells
 float cu = w.x / ${f(K.cell)};
 float c0 = floor( cu );
 float top = -1.0e4;
 for ( int k = -1; k <= 1; k += 1 ) {
  float ci = c0 + float( k );
  float h1 = cragBreakHash( ci * 1.31 + i * 0.17 + 5.5 );
  float r = ${f(K.cell)} * mix( ${f(K.r[0])}, ${f(K.r[1])}, cragBreakHash( ci * 2.17 + 8.1 ) );
  float d = ( w.x - ( ci + 0.25 + 0.5 * cragBreakHash( ci * 3.71 + 1.9 ) ) * ${f(K.cell)} ) / r;
  float dome = step( h1, ${f(K.share)} ) * mix( ${f(K.h[0])}, ${f(K.h[1])}, cragBreakHash( ci * 4.43 + 6.6 ) ) * sqrt( max( 1.0 - d * d, 0.0 ) );
  top = max( top, dome > 0.0 ? yl + dome : -1.0e4 );
 }
 top += ${f(K.bump)} * ( cragScrubNoise( vec3( w.x / 1.3, 2.2, 9.4 ) ) - 0.5 );
 float m = g * step( yl + 0.3, top ) * smoothstep( yl - ${f(K.hang)} - ey, yl - ${f(K.hang)} + ey, w.y ) * ( 1.0 - smoothstep( top - ey, top + ey, w.y ) );
 if ( m <= 0.0 ) return vec4( 0.0 );
 // dark from its foot, lit toward its crown
 float lit = smoothstep( yl - ${f(K.hang)}, top, w.y );
 lit *= lit;
 vec3 bush = mix( dark, light, lit ) * ( 1.0 - ${f(K.leaf[1])} * ( cragScrubNoise( w / ${f(K.leaf[0])} + 5.3 ) - 0.5 ) ) * night;
 return vec4( bush, m );
}`;
}

/** The main-body line (in a rock program, after the W39 vegetation and before w50's jointing), near only (`K`), at world point `W`, normal
 *  `N`, vegetation weight `V`: the day level for the jointing's night share; the baked relief read blurred for the massive groups (on the x-y
 *  plane, as cragRelief reads it); the w35 tread dim undone on up-facing rock seen nearly edge-on. */
export function cragBreakLine(W:string,K:string,N:string,V:string):string{
 const C=CRAG_RELIEF,B=CRAG_BREAK_W51,su=(1/C.size[0]).toFixed(6),sv=(1/C.size[1]).toFixed(6);
 return `cragBreakDay = cragScrubDay; cragBreakRelief = 1.0; if ( ${K} > 0.0 ) { vec2 q = vec2( ${W}.x * ${su}, ( ${W}.y - ${f(C.y0)} ) * ${sv} ); cragBreakRelief = cragBreakReliefW51( texture2D( cragReliefMap, q ), texture2D( cragReliefMap, q, ${f(B.flat)} ) );
 diffuseColor.rgb *= 1.0 + ${f(1/C.tread-1)} * ${K} * smoothstep( 0.4, 0.7, ${N}.y ) * ( 1.0 - smoothstep( ${f(B.tread.thin[0])}, ${f(B.tread.thin[1])}, abs( dot( ${N}, normalize( cameraPosition - ${W} ) ) ) ) ) * ( 1.0 - smoothstep( 0.2, 0.6, ${V} ) ); } // crag-break-w51 (waverley-cragbreak-w51.ts)`;
}

/** Node mirror for the tests: the tread dim's undoing on up-facing rock (normal y `ny`) seen at |n.v| `nv`, near, no vegetation. */
export function cragBreakTreadLift(ny:number,nv:number):number{
 const C=CRAG_RELIEF,T=CRAG_BREAK_W51.tread.thin,e=(a:number,b:number,x:number)=>{const t=Math.min(1,Math.max(0,(x-a)/(b-a)));return t*t*(3-2*t);};
 return 1+(1/C.tread-1)*e(.4,.7,ny)*(1-e(T[0],T[1],nv));
}
