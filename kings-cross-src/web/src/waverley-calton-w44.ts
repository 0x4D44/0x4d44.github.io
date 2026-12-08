// Wave 44, Calton (C4, C6; both d9e12bbb city baselines, wv-calton-hill-d2 against R-wv3-d2, wv-calton-hill-panorama against R-wv3-c):
//  1. The panorama path (x 0-920, y 680-775), wave 43's, "a hard-edged, even beige strip", "too bright, with a jagged sawtooth edge"
//     (both). MEASURED on BASE: the path 170 luma against the turf beside it 108 (1.58). WAVERLEY_W44_PATH.
//  2. The pale wall across the crown at d2 (x 65-250, y 335-355; s1). MEASURED, Node raycast from the frozen d2 camera (x 100-240, y
//     340-350): the burial ground's south wall (BURIAL_WALLS[2], above the crag edge, x 250-297, z -138 to -159), its south-west face (normal -.31, 0, .95; +z is south), at 24-26 m.
//     MEASURED on BASE: the band 77 luma (p90 120) against 51-55 above and below it; R-wv3-d2 in the same box 56 (p90 84), no pale band.
//     WAVERLEY_W44_WALL.
//  3. The right hill at d2 (x 1000-1280, y 300-370) "no rock band" (both). MEASURED: R-wv3-d2's crag rows (x 1450-1590, y 300-325)
//     carry a pixel-to-pixel luma step of 6-9 (rock columns), the capture's band 1.0-1.4 (a smooth grey stripe), at much the same row
//     spread (sd 8-11 against 9-11). WAVERLEY_W44_CRAG.
// No triangles, no draws: shader terms and vertex colours.
import type {Batch} from './materials.ts';

/** The path. ASSUMED (Calton's trodden desire lines: compacted earth a little paler than the turf, darker and damper at its margins,
 *  two wheel- or foot-worn ruts, the turf closing in where it peters out):
 *  - `earth`, the W43 earth tone's share (MEASURED target: 1.25-1.35 of the turf beside it, from 1.58; (1.3 / 1.58) ^ 2.2 ~ .65 with
 *    the ruts and margins below taking a few percent more);
 *  - `mottle`, a broad low tonal noise over `mottleCell` m (the W43 fine one stays);
 *  - `rut`: two darker runs `at` of the half-width off the centre, `width` wide (in half-widths), `dark` deep;
 *  - `damp`: the margin from `from` of the half-width to the edge falls to `dark` of the earth;
 *  - `breakAmp`, the W43 fine edge noise's share (.7 drew a comb of 0.25 m teeth: the sawtooth); `edge`, the edge's smoothstep, wider
 *    than W43's .3-.7, so the turf shortens over a broader margin and its tips stand lower along the edge;
 *  - `taper`: the half-width falls to nothing from q.x `taper[1]` to `taper[0]` (MEASURED by W43's projection: q.x -7.5 is about frame
 *    x 800, -9 about 900), so the path's far end runs out in the turf before the slope's edge, not cut off by it. */
export const WAVERLEY_W44_PATH={earth:.7,mottle:[.86,1.14] as const,mottleCell:1.4,rut:{at:.42,width:.16,dark:.8},damp:{from:.55,dark:.74},breakAmp:.3,edge:[.18,.82] as const,taper:[-9.4,-7] as const,
 /** pass 2 (landing scorer p1: "a slightly paler tail before the taper", panorama x 750-870, y 740-775; MEASURED c3: the 750-825 band
  *  143 against 136-142 along the rest): the earth `tail[0]` of itself from q.x `tail[2]` out to `tail[1]` */
 tail:[.88,-8,-6.2] as const} as const;
/** 0-1, the taper on the path's half-width at q.x (TS twin of the GLSL). */
export function w44Taper(qx:number):number{const [a,b]=WAVERLEY_W44_PATH.taper,t=Math.min(1,Math.max(0,(qx-a)/(b-a)));return t*t*(3-2*t);}
/** The path's half-width `h` at q.x, tapered: to minus W43's `soft` at the far end, so its weight (and the verge's) falls to nothing, not to
 *  the half a zero half-width's soft band still gives (TS twin of the GLSL). */
export function w44Half(h:number,qx:number):number{const t=w44Taper(qx);return h*t-WAVERLEY_W43_SOFT*(1-t);}
/** WAVERLEY_W43_TURF.path.soft (kept here, not imported: the W43 module imports this one). */
export const WAVERLEY_W43_SOFT=.18;
const f=(v:number)=>v.toFixed(4);
/** GLSL `float w44Taper( float x )` and `vec3 w44Earth( vec2 q, vec3 e, float s )`: the earth `e` at q, `s` the distance off the centre
 *  in half-widths. Needs tuftNoise. */
export function w44PathGlsl():string{
 const P=WAVERLEY_W44_PATH;
 return `// waverley-w44-path-begin (WAVERLEY_W44_PATH)
float w44Taper( float x ) { return smoothstep( ${f(P.taper[0])}, ${f(P.taper[1])}, x ); }
float w44Half( float h, float x ) { float t = w44Taper( x ); return h * t - ${f(WAVERLEY_W43_SOFT)} * ( 1.0 - t ); }
vec3 w44Earth( vec2 q, vec3 e, float s ) {
 e *= mix( ${f(P.tail[0])}, 1.0, smoothstep( ${f(P.tail[1])}, ${f(P.tail[2])}, q.x ) ); // pass 2: the tail
 e *= ${f(P.earth)} * mix( ${f(P.mottle[0])}, ${f(P.mottle[1])}, tuftNoise( q / ${f(P.mottleCell)} + 4.4 ) );
 e *= 1.0 - ${f(1-P.rut.dark)} * ( 1.0 - smoothstep( ${f(P.rut.width*.4)}, ${f(P.rut.width)}, abs( s - ${f(P.rut.at)} ) ) );
 return e * mix( 1.0, ${f(P.damp.dark)}, smoothstep( ${f(P.damp.from)}, 1.0, s ) );
}
// waverley-w44-path-end
`;
}

/** The burial ground's walls, faces looking south-west (their world normal's xz along `dir` over `facing`; +z is south): darker by
 *  `shade`. ASSUMED: the faces turned to the station and the railway's century of smoke, sooted black as Edinburgh's rubble is, as
 *  R-wv3-d2 shows nothing pale there. d2 and the views from North Bridge see them; the panorama, from the hill top to the north, sees
 *  the north and east faces, as before (the W38 tone, R-wv3-c3).
 *  MEASURED target: the band at d2 about its neighbours' 51-55 luma and the photo's 56 (from 77): (56 / 77) ^ 2.2 ~ .5. */
// pass 2 (landing scorer p1: the band 61 against the photo's ~56): `shade` .52 to .43, (56 / 61) ^ 2.2 ~ .83 of it
// pass 3 (landing scorer p2: 58.8 against ~56): .43 to .39, (56 / 58.8) ^ 2.2 ~ .9 of it
export const WAVERLEY_W44_WALL={dir:[-.6,.8] as const,facing:.55,shade:.39} as const;
/** WAVERLEY_W44_WALL on the vertices of `stone` from vertex-float index `from` (its normals tell the faces). */
export function w44WallShade(stone:Batch,from:number):void{
 const W=WAVERLEY_W44_WALL,N=stone.normals,C=stone.colors;
 for(let i=from;i<C.length;i+=3)if(N[i]!*W.dir[0]+N[i+2]!*W.dir[1]>W.facing)for(let c=0;c<3;c++)C[i+c]*=W.shade;
}

/** The Salisbury Crags' rock columns. The W27 joints stay gentle (SALISBURY_BAND.jointTone, its ruling); over the cracked band
 *  (HILL_COVER.crags.crack) each column `cell[0]` m across and `cell[1]` m tall takes `tone` low to high, crisp at `edge`, so neighbouring
 *  columns differ pixel to pixel at 1.1 km (about a pixel a metre) as the photo's rock does, with no blotch: the noise runs across the
 *  face, not up it or into it (own capture c1: at p.z / cell[0] the columns leaned with the slope's depth, a hatching). The mean a little over 1, as the photo's band sits at the grass's luma, the capture's under it (55-58 against 68).
 *  ASSUMED (columnar dolerite). */
/** Pass 2 (landing scorer p1: "regular enough to read as hatching", d2 x 1000-1070, y 330-350; wv-north-bridge-west x 150-517, y 165-240):
 *  the columns' across-face coordinate warped by `warp` over a `warpCell` m noise (uneven spacing), and a second set `wide` times as broad
 *  weighed `mix` (uneven widths); the edge a little wider, as the sum's spread is narrower. ASSUMED. */
export const WAVERLEY_W44_CRAG={cell:[1.7,18] as const,tone:[.68,1.46] as const,edge:[.34,.66] as const,warp:1.6,warpCell:9,wide:2.6,mix:.4} as const;
/** GLSL `float w44CragColumns( vec3 p )`, p the hillFace point; `noise` the program's 3D value noise. */
export function w44CragGlsl(noise:string):string{
 const C=WAVERLEY_W44_CRAG;
 return `// waverley-w44-crag (WAVERLEY_W44_CRAG)
float w44CragColumns( vec3 p ) {
 float x = p.x / ${f(C.cell[0])} + ${f(C.warp)} * ${noise}( vec3( p.x / ${f(C.warpCell)}, p.y / ${f(C.cell[1])}, p.z / ${f(C.cell[1])} ) + 1.1 );
 float n = ${f(1-C.mix)} * ${noise}( vec3( x, p.y / ${f(C.cell[1])}, p.z / ${f(C.cell[1])} ) + 3.7 ) + ${f(C.mix)} * ${noise}( vec3( x / ${f(C.wide)}, p.y / ${f(C.cell[1]*.7)}, p.z / ${f(C.cell[1])} ) + 8.2 );
 return mix( ${f(C.tone[0])}, ${f(C.tone[1])}, smoothstep( ${f(C.edge[0])}, ${f(C.edge[1])}, n ) );
}
`;
}

/** Pass 2 (landing scorer, waverley-w44-calton-p1-score.md: d2's hillside crowns, x 0-430, y 235-400, "cloned bright crowns"). MEASURED,
 *  green pixels in that box: the capture's crowns luma p10/50/90 25/48/81, hue 74-92 degrees (p10-p90), saturation .63; R-wv3-d2's same box
 *  36/64/96, hue 65-93, saturation .52. So the clones are too saturated, too alike in hue and too dark, not too bright. On top of W43's
 *  shade and lit (WAVERLEY_W43_CROWNS), each hill crown by its own hashes takes saturation `sat` low to high, a hue: `warm` share yellower
 *  (red up by `warmBy`, under the W6 cap `redCap` of green), `cool` share bluer (blue up by `coolBy`, red down), a value `value` low to
 *  high (mean a little over 1, toward the photo's median), and a size `size` low to 1 of its own (never larger: no crown rises over the
 *  monuments), all by the W40 weight (none at the panorama eye). ASSUMED amounts. */
/** Pass 3 (landing scorer p2, waverley-w44-calton-p2-score.md: a near-black, near-neutral crown at d2 x 132-152, y 354-364, luma ~16, a
 *  W43 shade crown darkened again here; a greyish-cream crown at x 147-157, y 305-315, (80, 82, 62), greyed and warmed): `sat` .6-.92 to
 *  .82-1, so no crown turns grey; `value` .86-1.3 to .98-1.3, so none is darkened past W43's shade; the warm share lime, not cream (green
 *  up `limeG`, blue down `limeB`: R-wv3-d2's spring lime); the cool share bluer by `coolBy` 1.3 to 1.1, red kept. */
export const WAVERLEY_W44_CROWNS={sat:[.82,1] as const,warm:.3,warmBy:1.12,limeG:1.06,limeB:.8,cool:.18,coolBy:1.1,redCap:.97,value:[.98,1.3] as const,
 /** pass 3, own capture c5: the two crowns the scorer named did not move: they are W36's straw-tinted hanging crowns (CALTON_HILL_TONE.brown,
  *  luminance kept), one in W43's shade. So every hill crown ends green: red at most `green[0]` of green, blue at most `green[1]`
  *  (its luma kept; R-wv3-d2's spring lime about .75 and .1, W36's straw about 1 and .5, so the straw crowns go lime), and its linear luma at least `floor` (own capture c6: at .03 the shaded crown by the turret cone moved 16 to 17 luma only; .055. ASSUMED: c5's dark crown ~.015 rendered luma 21 against the hill's median 50). */
 green:[.84,.42] as const,floor:.055,size:[.72,1] as const,seed:[441,442,443,444] as const} as const;
/** WAVERLEY_W44_CROWNS on `col` (linear rgb, in place), from hashes `r` (saturation, hue, value) and the W40 weight `w`. */
export function w44CrownVary(col:{r:number;g:number;b:number},r:readonly [number,number,number],w:number):void{
 const C=WAVERLEY_W44_CROWNS,u=Math.min(1,Math.max(0,w));if(u<=0)return;
 const o={r:col.r,g:col.g,b:col.b},l=.2126*col.r+.7152*col.g+.0722*col.b,k=C.sat[0]+(C.sat[1]-C.sat[0])*r[0];
 let R=l+(col.r-l)*k,G=l+(col.g-l)*k,B=l+(col.b-l)*k;
 if(r[1]<C.warm){G*=C.limeG;B*=C.limeB;R=Math.min(R*C.warmBy,Math.max(R,G*C.redCap));}else if(r[1]>1-C.cool)B*=C.coolBy;
 const m=C.value[0]+(C.value[1]-C.value[0])*r[2];R*=m;G*=m;B*=m;
 const l0=.2126*R+.7152*G+.0722*B;R=Math.min(R,G*C.green[0]);B=Math.min(B,G*C.green[1]);
 const l1=.2126*R+.7152*G+.0722*B,q=Math.max(l0,C.floor)/Math.max(l1,1e-9);R*=q;G*=q;B*=q;
 col.r=o.r+(R-o.r)*u;col.g=o.g+(G-o.g)*u;col.b=o.b+(B-o.b)*u;
}
/** A hill crown's [across, height] scale (W43's `a`) times its W44 size, from a hash `r` and the W40 weight `w`. */
export function w44CrownSize(a:readonly [number,number],r:number,w:number):[number,number]{
 const C=WAVERLEY_W44_CROWNS,s=1-(1-(C.size[0]+(C.size[1]-C.size[0])*r))*Math.min(1,Math.max(0,w));return [a[0]*s,a[1]*s];
}
