// Waverley wave 39, city (C6, C1; both 0cbce0ad city baselines: the Castle crag "bare mid-grey jointed ledges with NO scrub or grass
// in the clefts", castle view x 480-1175, y 385-505; owner's ruling 2026-12-02: "lit grey-brown jointed basalt in vertical ledges with
// scrub in the clefts, up to the wall foot"). Wave 38 took the relief map's painted turf off the rock; the green comes back here as a
// weight carried by the rock's own vertices (`castleVeg`, from the mesh's real slope and height), so grass sits on the ledges and
// slopes the geometry turns up and climbs from the foot where the gardens' trees meet the rock, its edge cut ragged by the relief's
// blocks and clefts (no map turf, no noise blotch), lit like the rock it sits on.
import * as THREE from 'three';
import {CRAG_RELIEF} from './waverley-w35-crag.ts';
import {CASTLE_CRAG} from './waverley-city-monuments.ts';

/** MEASURED (in memory, R-wv3-a, the rock between the wall foot and the trees): lit ledge grass about (140,155,85) sRGB, hue 73 deg,
 *  luma about 1.05x the rock beside it (147 against 137-143); green covers about .12-.16 of the rock by a strict green test (more as
 *  olive moss). ASSUMED forms. `up` the smoothed vertex normal's rise over which a ledge or slope takes grass; `foot` world y over which
 *  the green thins from the tree line up the face; `clump` the size (m) and weight of the patches' along-face break-up; `at` the
 *  weight where the grass starts and its edge's width; `detail` how far the relief's own openness (clefts dark, block faces open) cuts
 *  that edge; `grass` the lit turf (sRGB, about 1.1x the basalt tone's luma), `scrub` the shaded green deep in a cleft (sRGB), which a cleft takes at `cleftK` less weight than a ledge. */
/** Pass 2 (own capture c1: the crest a lime blanket, (73,92,37), saturation .6, brighter than the rock): the crest's own term off
 *  (`crestK` 0), ledges from a steeper rise (`up` .55-.88 to .62-.92), the grass greyer and lower (`grass`, `lit`), more clefts (`cleftK`). */
/** Pass 2 of the landing (w39 castle p1 scorer: the crest grass "flat untextured chartreuse polygons with hard facet edges, some
 *  climbing near-vertical faces", castle view x 555-700, y 385-425 and x 745-790, y 400-440; HEAD p90 (111,120,57), saturation .53,
 *  against R-wv3-a's crag vegetation ~(175,187,130), saturation .30, about 1.25x the rock beside it in luma): `grass` (106,114,82),
 *  saturation .28, hue 72 deg, about 1.21x the basalt tone's luma; brown-grey dead grass `dead` through it by place (`deadK` of the way);
 *  the edge jittered by place (`jitter`, two noises) so it leaves the facets' edges, and the turf only where the face's normal rises over
 *  `flat` (about 35 deg of level, jittered); the cleft scrub's width wandering and gathered in small clumps (`clumpAt`). Pass 2b (own
 *  capture c5: dark green facets on the sloping crest, a camouflage speckle): the scrub's weight capped at `scrubCap`, so it needs a
 *  real cleft; the fine jitter .14 to .07 and the dead grass's fine noise .3 to .15; the scrub a little lighter. Pass 3 (w39 p2 landing
 *  scorer: a pale cream sheet beside the wall pinnacle, x 760-785, y 402-420, peak (198,196,151); hard polygon edges and turf on boulder
 *  faces seen from below, x 560-700, y 380-405): the turf dimmed on up-facing ground as the rock is (CRAG_RELIEF.tread, `treadK` of it)
 *  and capped at `cap` of the basalt tone's luma; only on a true facet rising over `facet` (screen derivatives); the edge `soft` wide. */
/** W40 C6 (both b3b73706 city baselines: the cleft scrub "thin and dark", the crag "mostly bare grey facets", castle view x 480-1175,
 *  y 385-505; MEASURED on that capture, the face x 700-1150, y 410-450: green on .10 of it at luma 32, half the rock's 63; MEASURED in
 *  memory, R-wv3-a's crag x 230-640, y 420-520 and x 820-1200, y 400-520: green on .12-.43 of it, (132-140,152,75-98), hue 77, saturation
 *  .43, at 1.13-1.4x the rock's luma): the scrub wider in the clefts (`cleft` .28 to .36, `cleftK` .6 to .8) and gathered in more clumps
 *  on the shaded faces (`clumpAt` .72-.8 to .62-.72, up to `clumpOpen` openness), and its sunlit tops (`scrubLit`, hue 78, saturation .44)
 *  over the shaded scrub by the relief's light and a clump noise, lit at `scrubLight` (not the turf's `lit`, which took the cleft's
 *  dark), capped at `scrubMax` of the basalt's linear luma (the turf keeps its own `cap`). ASSUMED amounts, to the measured ratios.
 *  Pass 2 (own capture c1: green on .21-.24 of the face, but at .75x the rock's luma, saturation .58 on screen, and the lit tops a lime
 *  speckle 2-3 px wide): both scrub tones lighter and greyer (`scrub` (86,98,64), `scrubLit` (112,124,80), saturation .35, which renders
 *  near the photo's .43), lit at `scrubLight` 1-1.2 under a `scrubMax` of 1.8, the tops by a 2.2 m clump noise (0.8 m before).
 *  Pass 3 (own capture c2: green at 1.26-1.45x the rock's luma, against the photo's 1.13-1.4, in flat fills with hard edges):
 *  `scrubLight` .92-1.1, and a leafy break-up inside each patch (a 0.9 m noise, +-`leaf`).
 *  Landing pass 2 (w40 castle p1 scorer: "flat lime splotches with hard, pixel-stepped edges, scattered evenly over the faces", castle
 *  view x 700-1000, y 385-480; lime specks on the shaded slope in wv-roof-from-north-bridge x 215-255, y 300-315): the scrub placed by
 *  cleft again (the shaded-face clumps back to wave 39's `clumpAt` .72-.8 under `clumpOpen` .4-.6), its edge `scrubEdge` wide (the
 *  turf's `edge` .05 before), a darker browner olive in shade (`scrub` (72,74,50)), the lit top only where the relief's own light
 *  turns up (no clump noise), and each patch darker toward its cleft (`under` at the joint's core), so a shaded face keeps it dark.
 *  Landing pass 3 (w40 castle p2 scorer: pale lime-khaki rims and flecks on the cleft lips, castle view x 820-1020, y 405-480, 268
 *  bright yellow-green px against BASE's 48, e.g. (161,172,112) beside rock at G 70: the lit tops, scrubLit's own hue and saturation,
 *  on the sunlit lips): `scrubLit` a grey olive (100,106,80), saturation .25, and the scrub never over `rockK` of the rock's own luma
 *  at that point, so it reads darker than the rock it grows on (R-wv3-a) and its soft edge fades into the rock with no light rim. */
export const CASTLE_VEG={box:CASTLE_CRAG.box,up:[.62,.92] as [number,number],upK:.55,foot:[31,43] as [number,number],footK:.42,
 crest:[57,64] as [number,number],crestK:0,clump:[13,9] as [number,number],clumpK:.9,at:.5,edge:.05,detail:.42,
 grass:[106,114,82] as const,dead:[112,104,86] as const,deadK:.6,scrub:[72,74,50] as const,scrubEdge:.16,under:.72,scrubLit:[100,106,80] as const,rockK:.85,scrubLight:[.92,1.1] as [number,number],leaf:.18,scrubMax:1.8,clumpOpen:[.4,.6] as [number,number],cleftK:.8,jitter:[.3,.07] as [number,number],scrubCap:.32,soft:.1,facet:[.35,.6] as [number,number],treadK:.6,cap:1.13,flat:[.74,.88] as [number,number],clumpAt:[.72,.8] as [number,number],cleft:[.36,.62] as [number,number],lit:[.62,1.1] as [number,number]} as const;

const ease=(a:number,b:number,v:number)=>{const t=Math.min(1,Math.max(0,(v-a)/(b-a)));return t*t*(3-2*t);};
const hash=(i:number,j:number,k:number)=>{let h=Math.imul(i,374761393)+Math.imul(j,668265263)+Math.imul(k,2147483647)|0;h=Math.imul(h^h>>>13,1274126177);return ((h^h>>>16)>>>0)/4294967296;};
const noise3=(x:number,y:number,z:number)=>{const i=Math.floor(x),j=Math.floor(y),k=Math.floor(z),f=(t:number)=>t*t*(3-2*t),u=f(x-i),v=f(y-j),w=f(z-k);
 const l=(a:number,b:number,t:number)=>a+(b-a)*t,c=(di:number,dj:number,dk:number)=>hash(i+di,j+dj,k+dk);
 return l(l(l(c(0,0,0),c(1,0,0),u),l(c(0,1,0),c(1,1,0),u),v),l(l(c(0,0,1),c(1,0,1),u),l(c(0,1,1),c(1,1,1),u),v),w);};

/** The green weight at a rock vertex: its smoothed normal `ny` (the rise), world point. 0 outside the Castle's box. */
export function castleVegAt(x:number,y:number,z:number,ny:number):number{
 const V=CASTLE_VEG,[x0,x1,z0,z1]=V.box;if(x<x0||x>x1||z<z0||z>z1)return 0;
 const up=ease(V.up[0],V.up[1],ny),foot=1-ease(V.foot[0],V.foot[1],y),crest=ease(V.crest[0],V.crest[1],y)*ease(.15,.45,ny);
 const clump=noise3(x/V.clump[0],y/V.clump[1],z/V.clump[0]+3.7)-.5;
 return Math.min(1,Math.max(0,V.upK*up+V.footK*foot+V.crestK*crest+V.clumpK*clump+.12));
}
/** Sets `castleVeg` on a rock mesh's geometry: each vertex's weight from the area-weighted normal of every face that shares its
 *  position (the mesh's faces are flat, so a corner's own normal would cut the green along the facet edges). */
export function castleVegWeights(g:THREE.BufferGeometry):void{
 const P=g.getAttribute('position'),idx=g.getIndex(),n=P.count,key=(i:number)=>`${Math.round(P.getX(i)*20)},${Math.round(P.getY(i)*20)},${Math.round(P.getZ(i)*20)}`;
 const sum=new Map<string,[number,number,number]>(),a=new THREE.Vector3(),b=new THREE.Vector3(),c=new THREE.Vector3();
 const tri=idx?idx.count:n,at=(k:number)=>idx?idx.getX(k):k;
 for(let t=0;t<tri;t+=3){const i=at(t),j=at(t+1),k=at(t+2);a.fromBufferAttribute(P,i);b.fromBufferAttribute(P,j);c.fromBufferAttribute(P,k);
  const cr=b.sub(a).cross(c.sub(a));for(const v of [i,j,k]){const s=sum.get(key(v))??[0,0,0];s[0]+=cr.x;s[1]+=cr.y;s[2]+=cr.z;sum.set(key(v),s);}}
 const w=new Float32Array(n);
 for(let i=0;i<n;i++){const s=sum.get(key(i))??[0,1,0],l=Math.hypot(...s)||1;w[i]=castleVegAt(P.getX(i),P.getY(i),P.getZ(i),Math.abs(s[1])/l);}
 g.setAttribute('castleVeg',new THREE.Float32BufferAttribute(w,1));
}
/** The Castle basalt's tone (waverley-city.ts CASTLE_BASALT.tone, sRGB 92,92,86) as linear luma: the turf's cap is `cap` of it. */
const BASALT_LUMA=[92,92,86].map(v=>Math.pow(v/255,2.2)).reduce((a,v,i)=>a+v*[.2126,.7152,.0722][i]!,0);
const lin=(c:readonly number[])=>c.map(v=>Math.pow(v/255,2.2).toFixed(4)).join(', ');
/** The vertex lines: the weight passed on. */
export const castleVegVertex='attribute float castleVeg;\nvarying float vCastleVeg;';
export const castleVegVertexSet='vCastleVeg = castleVeg;';
/** The fragment helper: the rock colour `rock` at world point `w` turned to grass by the weight `k` (0 leaves the rock as it was).
 *  The edge is the weight against the relief's openness (G: clefts low), so it follows the blocks and clefts; the grass takes the
 *  relief's light (R), and deep in a cleft it is the darker scrub. Reads only the relief's R and G (wave 38: no map turf). */
export function castleVegGlsl():string{
 const V=CASTLE_VEG,f=(v:number)=>v.toFixed(3);
 return `varying float vCastleVeg;
vec3 castleVeg( vec3 rock, vec3 w, vec3 n, float k ) {
 if ( k <= 0.0 ) return rock;
 float v = ( w.y - ${f(CRAG_RELIEF.y0)} ) / ${f(CRAG_RELIEF.size[1])};
 vec2 r = mix( texture2D( cragReliefMap, vec2( w.x / ${f(CRAG_RELIEF.size[0])}, v ) ).rg, texture2D( cragReliefMap, vec2( w.z / ${f(CRAG_RELIEF.size[0])} + 0.37, v ) ).rg, smoothstep( 0.85, 0.97, abs( n.x ) ) );
 // W39 pass 2: the ledge's edge broken by place (two noises, 2.4 m and 0.7 m), never on a facet's edge; only on ground within about
 // 35 deg of level (flat, the threshold itself jittered), so no turf climbs a cliff
 float jit = ${f(V.jitter[0])} * ( castleBasaltNoise( w / 2.4 + 1.7 ) - 0.5 ) + ${f(V.jitter[1])} * ( castleBasaltNoise( w / 0.7 + 4.3 ) - 0.5 );
 float vegFlat = smoothstep( ${f(V.flat[0])}, ${f(V.flat[1])}, n.y + 0.5 * jit );
 // pass 3: and only on a face whose true facet (screen derivatives) turns up, so no turf on a boulder face seen from below; the
 // edge softer (soft m wide) under the same noise
 vec3 vegNf = normalize( cross( dFdx( w ), dFdy( w ) ) );
 vegFlat *= smoothstep( ${f(V.facet[0])}, ${f(V.facet[1])}, abs( vegNf.y ) + 0.5 * jit );
 float m = vegFlat * smoothstep( ${f(V.at-V.soft)}, ${f(V.at+V.soft)}, k + ${f(V.detail)} * ( r.y - 0.5 ) + jit );
 // the clefts' scrub: a deep cleft (low openness) takes the green at a lower weight than a ledge does; its width wanders along the
 // cleft (a 1.8 m noise) and it gathers in small clumps (a 1.1 m noise over clumpAt) where the cleft is shaded
 float wide = castleBasaltNoise( w / 1.8 + 6.1 ) - 0.5;
 float cleftM = 1.0 - smoothstep( ${f(V.cleft[0]-.08)} + 0.22 * wide, ${f(V.cleft[0]+.14)} + 0.3 * wide, r.y );
 cleftM = max( cleftM, smoothstep( ${f(V.clumpAt[0])}, ${f(V.clumpAt[1])}, castleBasaltNoise( w / 1.1 + 2.9 ) ) * ( 1.0 - smoothstep( ${f(V.clumpOpen[0])}, ${f(V.clumpOpen[1])}, r.y ) ) );
 // (pass 2b: the weight capped at scrubCap, so a sloping crest with no cleft stays rock, not a dark green facet)
 float sm = smoothstep( ${f(V.at-V.scrubEdge)}, ${f(V.at+V.scrubEdge)}, min( k, ${f(V.scrubCap)} ) + ${f(V.cleftK)} * cleftM );
 // the turf a grey olive with brown-grey dead grass through it by place (dead, a 3 m and a 0.9 m noise), lit with the rock
 float dead = smoothstep( 0.35, 0.75, 0.85 * castleBasaltNoise( w / 3.0 + 8.2 ) + 0.15 * castleBasaltNoise( w / 0.9 + 0.6 ) );
 vec3 turf = mix( vec3( ${lin(V.grass)} ), vec3( ${lin(V.dead)} ), ${f(V.deadK)} * dead ) * ( 0.88 + 0.24 * castleBasaltNoise( w / 0.5 + 3.3 ) );
 // W40: the scrub's sunlit tops over its shade where the relief's light turns up, lit at scrubLight; darker toward the cleft (under)
 float scrubTop = smoothstep( 0.45, 0.85, r.x + 0.3 * ( castleBasaltNoise( w / 2.2 + 9.1 ) - 0.5 ) );
 vec3 scrub = mix( vec3( ${lin(V.scrub)} ), vec3( ${lin(V.scrubLit)} ), scrubTop ) * mix( ${f(V.scrubLight[0])}, ${f(V.scrubLight[1])}, r.x ) * ( 1.0 + ${f(2*V.leaf)} * ( castleBasaltNoise( w / 0.9 + 5.5 ) - 0.5 ) ) * mix( ${f(V.under)}, 1.0, smoothstep( 0.12, 0.42, r.y ) );
 // pass 3: the turf dims on up-facing ground as the rock does (CRAG_RELIEF.tread, at treadK) and never rises past the lit rock's
 // level (cap, a share of the basalt tone's luma at its lit end), so no patch reads as a lit sheet
 turf *= mix( 1.0, ${f(CRAG_RELIEF.tread)}, ${f(V.treadK)} * smoothstep( 0.4, 0.7, n.y ) );
 bool vegScrub = sm > m;
 vec3 green = vegScrub ? scrub : turf * mix( ${f(V.lit[0])}, ${f(V.lit[1])}, r.x );
 float vegL = dot( green, vec3( 0.2126, 0.7152, 0.0722 ) );
 green *= min( 1.0, ( vegScrub ? min( ${(V.scrubMax*BASALT_LUMA).toFixed(4)}, ${f(V.rockK)} * dot( rock, vec3( 0.2126, 0.7152, 0.0722 ) ) ) : ${(V.cap*BASALT_LUMA).toFixed(4)} ) / max( vegL, 1e-4 ) );
 m = max( m, sm );
 return mix( rock, green, m );
}`;
}
/** W39 C1 night (both 0cbce0ad city baselines: the Castle's floodlit curtain "still near-uniform cream", castle view x 515-1098,
 *  y 360-415; MEASURED on 0cbce0ad, x 700-1090: its median 102-145 luma up the wall against noon's 72-91): on the curtains
 *  (waverley-city-monuments) under `zone` m (world y; the summit copings at 86-90 m keep wave 38's wash) the flood falls into pools,
 *  one per lamp at the wall foot every `spacing` m along it (ASSUMED), narrow at the foot (`sharp[0]`, a power of the lamp's cosine)
 *  and spreading up the wall (`sharp[1]` by `spread` m over `foot`), from `low` between two lamps to `high` on one, and the whole
 *  wash `fall` of itself at the coping (`foot` to `foot`+`spread`), so the wall reads lit from its lamps and stays under its noon
 *  value. Night only (the castle wash, waverley-night.ts). */
/** Rebase fix (the full suite: waverley-city-monuments-r7.test.ts, the round-7 ruling, wants the curtain at 62 m over 1.35x the summit
 *  copings at 92 m; at x -640, z 355, between two lamps, the pools left 0.087 against 0.147): the pools fill in over `fill` m above the
 *  foot, the gap between two lamps rising from `low` to the full wash, so they lie on the wall's lower courses, under the lamps, and the
 *  wall over them keeps wave 38's own fall (no extra `fall`), which carries the foot-to-head grade. */
export const CASTLE_WALL_POOLS={spacing:15,sharp:[2.6,.8] as [number,number],foot:57,spread:11,fill:4.5,low:.45,high:1,zone:[74,80] as [number,number]} as const;
export function castleWallPools():string{
 const P=CASTLE_WALL_POOLS,f=(v:number)=>v.toFixed(3);
 return `
  // castle-wall-pools (W39 C1, waverley-w39-castle.ts CASTLE_WALL_POOLS): the curtain's flood in pools from its lamps, falling up the wall
  { float wpUp = smoothstep( ${f(P.foot)}, ${f(P.foot+P.spread)}, vStationLampWorld.y );
   float wpLamp = pow( 0.5 + 0.5*cos( 6.2832*( vStationLampWorld.x + 0.35*vStationLampWorld.z )/${f(P.spacing)} ), mix( ${f(P.sharp[0])}, ${f(P.sharp[1])}, wpUp ) );
   float wpFill = smoothstep( ${f(P.foot)}, ${f(P.foot+P.fill)}, vStationLampWorld.y );
   castleFall *= mix( 1.0, mix( mix( ${f(P.low)}, 1.0, wpFill ), mix( ${f(P.high)}, 1.0, wpFill ), wpLamp ), 1.0 - smoothstep( ${f(P.zone[0])}, ${f(P.zone[1])}, vStationLampWorld.y ) ); }`;
}
