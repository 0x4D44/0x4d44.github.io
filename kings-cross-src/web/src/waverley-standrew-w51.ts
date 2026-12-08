// Wave 51 standrew (C4; 53eef0fc city baselines s1 and s2, both: "the buildings right of Governor's House (d2 x 365-495, y 315-360)
// read as plain flat-topped boxes / flat dark blocks"). They are St Andrew's House (1939, OSM way/938128677-938128693) and its parts.
// R-wv3-d2 (x 455-560, y 270-380 of 1600) shows them as stone with the windows stacked in vertical bays between lighter piers, and a
// cornice line at each block's head. MEASURED (R-wv3-d2, the lower range x 490-560, y 320-370, column means): pier columns 106-151
// against window columns 47-65, about 2.2 to 1; the 53eef0fc d2 capture has punched windows in an even stone field and no head line.
// Two parts, by day only for the paint (at night every factor here is 1) and no draw:
// 1. On the walls' FABRIC_LOT program (the windowed faces), inside W50_NEIGHBOURS_BOX and outside the house: the stone between two
//    windows of one column (the spandrel) takes `spandrel` of its value, so each column of windows reads as one dark vertical bay, and
//    the stone between columns (the pier) takes `pier`, so the piers read lighter. Keyed to the map's own bay (vMapUv), so it lines up
//    with the windows; faded to 1 where a pixel spans `fade` of a bay (far views take none of it, no aliasing).
// 2. A stone cornice (waverley-city.ts's MID_ROOFS cornice: face, top and soffit) round each part's head, `out` m proud, `under` m
//    below the eave and `over` above it, so the flat tops carry a lit band with a shaded soffit under it; parts of `minHeight` m or
//    more (OSM), not the hipped cap over the tower (way/938128681, no wall of its own).
import type {Pt} from '../../core/geo.ts';
import {CITY_TEXTURES} from './materials.ts';
import {W50_NEIGHBOURS_BOX} from './waverley-govbrown-w50.ts';

const f=(x:number)=>x.toFixed(4);

/** ASSUMED, sized from the MEASURED pier/window ratio above (BASE spandrel = pier = 1): `spandrel` the factor on the stone between
 *  two windows of a column, `pier` on the stone between columns, `margin` the bay share either side of the glass still counted to the
 *  column (the window's surround), `fade` [0]-[1] the pixel's span in bays over which the pattern fades out. */
export const WAVERLEY_W51_STANDREW={spandrel:.4,spandrelLit:.75,pier:1.55,margin:.06,fade:[.18,.36] as const,shade:3,lit:[.05,.25] as const,cap:1.2,capShade:3} as const;
/* sa4 landing score (narrow HOLD): the floor (a fixed luma) flattened the panorama's shaded piers to one value (luma 55, p10 = p50 = p90,
 * x 22-71, y 554-569), and on the mound's sunlit tan range (x 900-950, y 360-400) the .4 spandrels read as dark streaks across the window
 * rows. Now every lift is a plain factor, so the stone keeps its texture: at most `cap` on a sunlit face and `capShade` on a face out of
 * the sun (St Andrew's box); the spandrels on a sunlit face take `spandrelLit`, on a shaded one `spandrel`. */
/* Own capture sa5: the panorama's near west end (x 0-175, y 540-595) faces north, out of the sun, and took the shaded x3 again (p50 80
 * to 85, p90 93 to 122, pale piers): the shaded rule now holds only on faces turned toward d2's eye (W51_SAH_CORNICE.eye, the faces d2
 * shows); every other face out of the sun is treated as a sunlit one: the 1.2 cap and the milder spandrels. */
/* sa3 landing score: near-white piers on the near west end in wv-calton-hill-panorama (x 127-143, 161-169, and stubs at y 564-569):
 * any lift (pier, shade) now stops at `cap` times the stone's own luma or `floor` (linear; about 60-65 on the display), the higher, so
 * a lit pier reads the wall's grey plus a little and a shaded one a mid grey, never cream; the spandrels' darkening is not capped. And
 * the bays draw only inside the face's own window grid (from its first storey to its top, vFabricAge.x), none under it or over it. */
/* Own capture sa2: the bays read, but the upper range (d2 x 368-418, y 318-343) is a face out of the sun, median luma 17 against the
 * Governor's House's 53 (.32; R-wv3-d2's upper range 72 against the house's 82, .88): St Andrew's House's faces out of the sun (`w48Lit`,
 * the face's n.L, under `lit`) take `shade` on their stone (piers and spandrels, not the glass), so the shaded piers read lighter grey
 * (display about x1.6-2) while the window bays stay dark. Not the school's box. */
/* Own capture sa1 (spandrel .5, pier 1.2, margin .035): the upper range (d2 x 365-420, y 315-345) has stone at luma 20-45, so a 1.2 pier
 * moved it a few levels and p90-p10 did not rise (70 to 66; R-wv3-d2's 143): the piers lifted further (the brief: lighter weathered
 * grey, not a flat dark block; the display mean rises about 7%) and the bays widened by their surround. */
/** MEASURED from the scene's OSM outline (way/40009469, the old Royal High School, x 591-677, z -217 to -172, 1 m round): [x0, x1, z0,
 *  z1]. Own capture sa1: d2 x 465-495 of the scorers' box is the school's face behind (W35's SAH comment: d2 x 444-492), and took none of
 *  the bays; it is a columned front, so the same piers and dark bays read as its colonnade at this distance. North edge at z -178, so
 *  way/320978924 (z -177 to -163) takes none; the school's north face looks away from every view that shows it. */
export const W51_SCHOOL_BOX=[590,678,-218,-178] as const;
/** ASSUMED (St Andrew's House's cornice, about .5 m proud): MID_ROOFS' cornice shape; `tone` the stone's, `minHeight` m, `skip` ids. */
/* W52 standrew2 (waverley-standrew-w52.ts): `tone` .94/.92/.9 to .6/.59/.58 (sa3's .42 blackened the panorama's near wall), a darker head band at least 2 px deep at d2 (both 18d8ca11 city
 * scorers: the set-back tiers do not read); the lip and back-eave rules above are unchanged. */
export const W51_SAH_CORNICE={out:.25,under:.6,over:0,top:.6,tone:[.6,.59,.58] as const,minHeight:7,skip:['way/938128681'],probe:.75,eye:[122,-54] as const} as const;
/* sa4 landing score: a 1-px light lip line along the far eaves and hip past the roof outline (panorama x 80-170, y 529-541; overview
 * x 1085-1135, y 271-283). Now no lip (`over` 0: the cornice's top at the eave, toned `top` of its face, like its soffit, so a far
 * eave's sliver reads as the roof edge's shadow, not a light rim), and only on the edges facing `eye`, d2's frozen camera (MEASURED, the
 * capture's frozen pos): the far and back eaves of every other view take none. */
/* sa3 landing score (HOLD, wv-calton-hill-panorama x 0-175, y 540-595: St Andrew's House's west end, way/938128684, -685, -688 by a Node
 * raycast from the frozen camera): at .5 m the cornice read as a slab shelf past the wall ends and a dark wedge at the lower roof's corner,
 * where it ran along walls that PARTY_WALL had culled against a neighbour. Now .25 m proud, .15 m over, a little under the stone's tone
 * (no pale lit tops from above), and no cornice on an edge with another mapped block within `probe` m outside it (w51Keep); the edges
 * beside such an edge end square at the wall end, not mitred past it. */
const insideRing=(p:Pt,r:readonly Pt[]):boolean=>{let c=false;for(let i=0,j=r.length-1;i<r.length;j=i++){const a=r[i]!,b=r[j]!;if((a[1]>p[1])!==(b[1]>p[1])&&p[0]<(b[0]-a[0])*(p[1]-a[1])/(b[1]-a[1])+a[0])c=!c;}return c;};
/** The edge filter for `b`'s cornice: an edge (a to c, outward normal `out`) keeps it unless the point `probe` m outside its midpoint
 *  lies in another of `blocks`' footprints (a neighbour stands against that wall). */
export const w51Keep=(b:{outer:readonly Pt[]},blocks:readonly {outer:readonly Pt[]}[])=>(a:Pt,c:Pt,out:Pt):boolean=>{
 const P=W51_SAH_CORNICE.probe,m:Pt=[(a[0]+c[0])/2+out[0]*P,(a[1]+c[1])/2+out[1]*P];
 const E=W51_SAH_CORNICE.eye,toEye=out[0]*(E[0]-m[0])+out[1]*(E[1]-m[1])>0;
 return toEye&&!blocks.some(o=>o!==b&&o.outer!==b.outer&&insideRing(m,o.outer));};

/** Whether St Andrew's House part `id` of OSM `height` m takes the W51 cornice (`sah` whether it is one of the parts). */
export const w51Cornice=(id:string,height:number,sah:boolean):boolean=>sah&&height>=W51_SAH_CORNICE.minHeight&&!(W51_SAH_CORNICE.skip as readonly string[]).includes(id);

const inBox=(b:readonly number[])=>`step( ${f(b[0]!)}, vW45.x ) * step( vW45.x, ${f(b[1]!)} ) * step( ${f(b[2]!)}, vW45.z ) * step( vW45.z, ${f(b[3]!)} )`;

/** On `w47C` (in/out), by day `w47Day`, at `vW45` with the world normal `w47Nw` and the face's sun `w48Lit` (0-1), on the walls' FABRIC_LOT program only: St Andrew's
 *  House's windowed walls (W50_NEIGHBOURS_BOX, outside the house's `box`) and the school's (W51_SCHOOL_BOX) their bays; `glass` FACADE_GLASS.stone [u0, u1, v0, v1]. */
export const w51StandrewCore=(box:readonly number[],glass:readonly number[]):string=>{const S=WAVERLEY_W51_STANDREW,g0=glass[0]!-S.margin,g1=glass[1]!+S.margin;return `
#ifdef FABRIC_LOT
 { float w51On = max( ${inBox(W50_NEIGHBOURS_BOX)} * ( 1.0 - ${inBox(box)} ), ${inBox(W51_SCHOOL_BOX)} ) * ( 1.0 - step( 0.5, abs( w47Nw.y ) ) ) * w47Day;
  vec2 w51U = vMapUv;
  vec2 w51G = fract( w51U );
  vec2 w51W = fwidth( w51U );
  float w51Near = 1.0 - smoothstep( ${f(S.fade[0])}, ${f(S.fade[1])}, max( w51W.x, w51W.y ) );
  float w51E = max( w51W.x, 0.01 );
  float w51Col = smoothstep( ${f(g0)} - w51E, ${f(g0)}, w51G.x ) * ( 1.0 - smoothstep( ${f(g1)}, ${f(g1)} + w51E, w51G.x ) );
  float w51Row = step( ${f(glass[2]!)}, w51G.y ) * step( w51G.y, ${f(glass[3]!)} );
  float w51Sh = ( 1.0 - smoothstep( ${f(S.lit[0])}, ${f(S.lit[1])}, w48Lit ) ) * ${inBox(W50_NEIGHBOURS_BOX)} * step( 0.0, w47Nw.x * ( ${f(W51_SAH_CORNICE.eye[0])} - vW45.x ) + w47Nw.z * ( ${f(W51_SAH_CORNICE.eye[1])} - vW45.z ) );
  float w51K = mix( ${f(S.pier)}, mix( mix( ${f(S.spandrelLit)}, ${f(S.spandrel)}, w51Sh ), 1.0, w51Row ), w51Col );
  float w51Shade = w51Sh * ( 1.0 - w51Col * w51Row );
  w51K *= mix( 1.0, ${f(S.shade)}, w51Shade );
  float w51Grid = step( 0.0, w51U.y ) * step( w51U.y, vFabricAge.x / ${f(CITY_TEXTURES.stone.tile[1])} );
  w51K = min( w51K, mix( ${f(S.cap)}, ${f(S.capShade)}, w51Shade ) );
  w47C *= mix( 1.0, w51K, w51On * w51Near * w51Grid ); }
#endif
`;};
