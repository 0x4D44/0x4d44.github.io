// Wave 53 standrew3 (C4; both b772c898 city baselines and the W52 standrew2 p3 score, wv-calton-hill-d2 against R-wv3-d2).
// MEASURED (b772c898 d2 capture; R-wv3-d2 at 1600 px; both skies about 190, so the luma compare directly): St Andrew's House's lower
// ranges (d2 x 395-440, y 347-372) p50 70, rgb 80,70,51 (blue/red .64); the photo's (x 470-545, y 315-375) p50 79, rgb 80,80,67 (.84);
// the upper block (d2 x 365-415, y 318-343) p50 48 against the photo's (x 458-505, y 262-300) 75: the stone reads brown-cream and the
// upper block dark where the photo shows a paler grey-buff stone. By a Node raycast from d2's frozen camera:
// - the "portico" (x 430-470, y 350-373) is the bow-ended west end of way/938128687 (9 m, the faces x 468.9-483, z -165 to -149.6,
//   roof at y 27.9), with the old Royal High School's west face (d 490 m) behind it at y 350-357;
// - the cornice band (x 366-421, y 344-346) is W51's cornice on way/938128684, the 12 m range: x 366-392 runs along its returns turned
//   from the sun (normal -.95, 0, -.3), x 393-416 along a front (-.3, 0, .95); W52 pass 3 lifts both to luma 122-125, one even strip;
// - "the ranges left of x 360" (x 290-360, y 300-345) are the Governor's House (way/239888878, x 316-335, z -139 to -130), darkened on
//   purpose in W48/W49 at both scorers' ask and named a match by both b772c898 baselines: not touched here.
// So, by day only (w47Day; at night every factor is 1):
// 1. The portico: an attic stage on the bow (`WAVERLEY_W53_ATTIC`: set back, a little darker than the wall, lit as W52 lights it, under a lit coping; 48
//    triangles, in the ashlar batch, so no draw), which W52's cornice lift does not reach (`w53AtticZone`); the bow's window columns
//    (stone and glass between its piers) take `gap`, so the colonnade's gaps read as shadow between pale shafts at 1x.
// 2. The cornice band breaks where the ranges step: within d2's band (W52's, 310-365 m) a cornice face out of the sun (by its normal)
//    takes `ret`, so the returns' cornice reads in shade beside the lit fronts'.
// 3. The lower ranges' bays deeper: in the band, the window columns' stone (the spandrels; never the glass) takes `bay`, the piers
//    `pier` (capped), so the median holds.
// 4. The upper block (walls from `upperFrom` m) in the band: its stone lifted by `upper`, rolled off toward `knee` (linear), so its
//    dark stone (display 48) reads about 65 and nothing goes cream.
// 5. In the band, St Andrew's House's stone (walls and cornices from W52's `corniceFrom` m) toward the photo's grey-buff: its chroma
//    taken to `sat`, luma kept.
// No draws. Triangles: the attic and coping only (WAVERLEY_W53_ATTIC.triangles).
import type {Pt} from '../../core/geo.ts';
import type {Batch,Rgb} from './materials.ts';
import {cleanRing} from './waverley-mesh.ts';
import {ringInset} from './waverley-city-roofs.ts';
import {W50_NEIGHBOURS_BOX} from './waverley-govbrown-w50.ts';
import {W51_SAH_CORNICE,WAVERLEY_W51_STANDREW} from './waverley-standrew-w51.ts';
import {WAVERLEY_W52_D2,WAVERLEY_W52_STANDREW} from './waverley-standrew-w52.ts';
import {CITY_TEXTURES} from './materials.ts';

const f=(x:number)=>x.toFixed(4);
const inBox=(b:readonly number[])=>`step( ${f(b[0]!)}, vW45.x ) * step( vW45.x, ${f(b[1]!)} ) * step( ${f(b[2]!)}, vW45.z ) * step( vW45.z, ${f(b[3]!)} )`;

/** ASSUMED (St Andrew's House's stepped heads): the bow's attic `height` m, set back `inset` m from the wall, its stone `tone` of the
 *  wall's (a shaded stage over the lit cornice); a coping `cope.height` m over it, `cope.out` m proud of the attic, at `cope.tone`.
 *  `eave` MEASURED (the bow's roof, Node raycast from d2: y 27.9). About 6 px and 1 px at d2 (2.9 px a metre at 362 m). */
export const WAVERLEY_W53_ATTIC={id:'way/938128687',height:2.1,inset:.45,tone:.85,cope:{height:.3,out:.15,tone:1},eave:27.9,triangles:136,
 shaft:{half:.77,bay:3,panel:.86,course:.3,courseTone:.8}} as const;
/* Pass 2 (W53 p1 landing score, LAND; asks for the Mound and east views, where the attic read as a blank lid): the attic's face in
 * columns, the shafts carried up (`shaft.half` m either side of each bow corner and every `shaft.bay` m along a long side, as the
 * wall's piers below: FACADE_GLASS.stone's pier 1.54 m in a 3 m bay) at the attic's tone, the panels between them at `panel` of it,
 * and a string course `course` m deep at its foot at `courseTone`: recoloured faces of one plane, never a second face over it. */
/** ASSUMED, from the MEASURED ratios above: factors (linear) on the stone. */
export const WAVERLEY_W53_STANDREW={gap:.35,ret:.38,bay:.85,pier:1.2,pierCap:[.15,.33] as const,upper:2.5,knee:.35,upperFrom:30.4,sat:.5} as const;
/* Own capture sa1 (bay .7 alone, attic .72 unlit): the lower ranges (d2 x 395-440, y 347-372) p50 71 to 55 against the photo's 79 (a
 * darkening below the photo's ratio), and the attic's faces out of the sun read 41, a dark slab over the colonnade (x 430-470,
 * y 350-357), since the ashlar takes none of W51/W52's lift on the walls. Now the piers in the band take `pier`, easing to 1 as
 * the stone's linear luma runs `pierCap` [0]-[1] (display about 107-154: no pale pier paler, no flat plateau), the spandrels `bay` .85, so the bays deepen with the median held; the attic takes W52's
 * stone lift (`lift` rolled off on a face out of the sun toward d2, `liftLit` elsewhere) under its own `tone` .85; `upper` 2.2 to 2.5
 * (the upper block 50 to 65, the photo's 75). */

/** MEASURED from the scene's OSM outline (way/938128687, x 468.9-483, z -164.9 to -149.6), .5 m round: [x0, x1, z0, z1]. Pass 2: the
 *  attic zone was W52's portico box (x 465-474), so the attic's south end (x 474-478) took W52's cornice lift (x2.8 lit) and read as
 *  a pale 1-px vertical at d2 x 461, y 349-357 (W53 p1 landing score: about 102 against 62-65 either side). */
export const W53_BOW=[468.4,483.5,-165.4,-149.1] as const;
/** Pass 2 (W53 p1 landing score), day only: `curve` [shaded, lit] a factor across the bow's facets by how far each turns to the sun
 *  side (+z, MEASURED: the faces at n.z .92 take n.L .38, those at -.27 none), from n.z `curveZ` [0] to [1], so the bow reads round;
 *  in d2's band the portico's stone between the gaps (never the gaps) `porLift` and the attic `atticLift` (toward pale stone, about
 *  75 luma), every lift over 1 easing out as the stone runs `ease` (linear; display about 107-154); an attic or coping face seen
 *  edge-on (|n.v| under `graze` [1], fully by [0]) takes `grazeTone`, so a sunlit end face seen at a slant is no bright sliver. */
export const WAVERLEY_W53_BOW={curve:[.85,1.2] as const,curveZ:[-.3,.95] as const,porLift:1.3,atticLift:1.3,ease:[.15,.33] as const,graze:[.15,.4] as const,grazeTone:.45} as const;
const ease=(k:string,v:string)=>{const B=WAVERLEY_W53_BOW;return `mix( ${k}, 1.0 + ( ${k} - 1.0 ) * ( 1.0 - smoothstep( ${f(B.ease[0])}, ${f(B.ease[1])}, ${v} ) ), step( 1.0, ${k} ) )`;};
const curve=()=>{const B=WAVERLEY_W53_BOW;return `mix( ${f(B.curve[0])}, ${f(B.curve[1])}, smoothstep( ${f(B.curveZ[0])}, ${f(B.curveZ[1])}, w47Nw.z ) )`;};
/** GLSL: 1 on the attic and its coping (the bow's box, over the bow's eave), else 0: W52's cornice lift skips it. */
export const w53AtticZone=():string=>`${inBox(W53_BOW)} * step( ${f(WAVERLEY_W53_ATTIC.eave+.05)}, vW45.y )`;

/** The attic and coping round `ring` (the bow's outline) from `eave`, in the wall's `color`, into `batch` (the ashlar); the flat top in
 *  the roof's `roof` colour into `tops` (the roofs' batch, as the bow's own flat roof). Own capture sa3: a stone-toned top read from
 *  above as a cream slab (wv-overview x 1190-1219, y 325-348, p50 84 to 103, p95 121 to 147). */
export function w53Attic(batch:Batch,tops:Batch,ring:readonly Pt[],eave:number,color:Rgb,roof:Rgb):void{
 const A=WAVERLEY_W53_ATTIC,r=cleanRing(ring);let s=0;for(let i=0;i<r.length;i++){const a=r[i]!,b=r[(i+1)%r.length]!;s+=a[0]*b[1]-b[0]*a[1];}const side=s>0?1:-1;
 const tone=(k:number):Rgb=>[color[0]*k,color[1]*k,color[2]*k];
 const band=(inset:number,y0:number,y1:number,k:number,top:boolean)=>{const q=ringInset(r,inset);if(!q)return;const c=tone(k);
  for(let i=0;i<q.length;i++){const a=q[i]!,b=q[(i+1)%q.length]!,l=Math.hypot(b[0]-a[0],b[1]-a[1])||1,facing:[number,number,number]=[side*(b[1]-a[1])/l,0,-side*(b[0]-a[0])/l];
   const at=(d:number,y:number):[number,number,number]=>[a[0]+(b[0]-a[0])*d/l,y,a[1]+(b[1]-a[1])*d/l];
   const quad=(d0:number,d1:number,ya:number,yb:number,col:Rgb)=>batch.poly([at(d0,ya),at(d1,ya),at(d1,yb),at(d0,yb)],[[d0,0],[d1,0],[d1,yb-y0],[d0,yb-y0]],{facing,color:col});
   if(top){quad(0,l,y0,y1,c);continue;}
   // the attic: shafts over the wall's piers, panels between, a string course along the foot
   const H=A.shaft,n=Math.max(1,Math.round(l/H.bay)),cuts:[number,number,boolean][]=[];let d=0;
   for(let k=0;k<=n;k++){const m=l*k/n,p0=Math.max(0,m-Math.min(H.half,l/4)),p1=Math.min(l,m+Math.min(H.half,l/4));if(p0>d)cuts.push([d,p0,false]);cuts.push([Math.max(p0,d),p1,true]);d=p1;}
   const yc=y0+H.course;quad(0,l,y0,yc,tone(k*H.courseTone));
   for(const [d0,d1,shaft] of cuts)if(d1>d0+1e-6)quad(d0,d1,yc,y1,shaft?c:tone(k*H.panel));}
  if(top)tops.poly(q.map(p=>[p[0],y1,p[1]] as [number,number,number]),q.map(p=>[p[0],p[1]] as [number,number]),{facing:[0,1,0],color:roof});};
 const y1=eave+A.height;
 band(A.inset,eave,y1,A.tone,false);
 band(A.inset-A.cope.out,y1,y1+A.cope.height,A.cope.tone,true);
}

/** On `w47C` (in/out), by day `w47Day`, at `vW45` with the world normal `w47Nw` and the face's sun `w48Lit`: St Andrew's House
 *  (W50_NEIGHBOURS_BOX less the Governor's House's `box`); `glass` FACADE_GLASS.stone [u0, u1, v0, v1]. Runs after W52. */
export const w53StandrewCore=(box:readonly number[],glass:readonly number[]):string=>{const S=WAVERLEY_W53_STANDREW,W=WAVERLEY_W51_STANDREW,P=WAVERLEY_W52_D2,L=WAVERLEY_W52_STANDREW,E=W51_SAH_CORNICE.eye,g0=glass[0]!-W.margin,g1=glass[1]!+W.margin;
 const on=`${inBox(W50_NEIGHBOURS_BOX)} * ( 1.0 - ${inBox(box)} ) * ( 1.0 - step( 0.5, abs( w47Nw.y ) ) ) * w47Day`;
 const band=(d:string)=>`smoothstep( ${f(P.band[0])}, ${f(P.band[1])}, ${d} ) * ( 1.0 - smoothstep( ${f(P.band[2])}, ${f(P.band[3])}, ${d} ) )`;
 const grey=(k:string)=>`w47C = mix( w47C, mix( vec3( dot( w47C, vec3( 0.2126, 0.7152, 0.0722 ) ) ), w47C, ${f(S.sat)} ), ${k} );`;
 return `
#ifdef FABRIC_LOT
 { float w53On = ${on};
  float w53Band = ${band('length( cameraPosition - vW45 )')};
  vec2 w53G = fract( vMapUv );
  float w53Glass = step( ${f(glass[0]!)}, w53G.x ) * step( w53G.x, ${f(glass[1]!)} ) * step( ${f(glass[2]!)}, w53G.y ) * step( w53G.y, ${f(glass[3]!)} );
  vec2 w53W = fwidth( vMapUv );
  float w53Near = 1.0 - smoothstep( ${f(W.fade[0])}, ${f(W.fade[1])}, max( w53W.x, w53W.y ) );
  float w53Col = step( ${f(g0)}, w53G.x ) * step( w53G.x, ${f(g1)} ) * step( 0.0, vMapUv.y ) * step( vMapUv.y, vFabricAge.x / ${f(CITY_TEXTURES.stone.tile[1])} ) * w53Near;
  float w53Por = ${inBox(P.portico)};
  float w53K = mix( 1.0, ${f(S.gap)}, w53Por * w53Col );
  w53K *= mix( 1.0, ${f(S.bay)}, w53Band * ( 1.0 - w53Por ) * w53Col * ( 1.0 - w53Glass ) );
  float w53Pier = w53Band * ( 1.0 - w53Por ) * ( 1.0 - step( ${f(g0)}, w53G.x ) * step( w53G.x, ${f(g1)} ) ) * step( 0.0, vMapUv.y ) * step( vMapUv.y, vFabricAge.x / ${f(CITY_TEXTURES.stone.tile[1])} ) * w53Near;
  float w53V = dot( w47C, vec3( 0.2126, 0.7152, 0.0722 ) );
  float w53Up = w53Band * step( ${f(S.upperFrom)}, vW45.y ) * ( 1.0 - w53Glass );
  w53K *= mix( 1.0, ${f(S.upper)} / ( 1.0 + w53V * ${f(S.upper)} / ${f(S.knee)} ), w53Up );
  w47C *= mix( 1.0, w53K, w53On );
  float w53PK = ${curve()} * mix( 1.0, ${f(WAVERLEY_W53_BOW.porLift)}, w53Band * ( 1.0 - w53Col ) );
  w47C *= mix( 1.0, ${ease('w53PK','dot( w47C, vec3( 0.2126, 0.7152, 0.0722 ) )')}, w53On * w53Por );
  w47C *= mix( 1.0, 1.0 + ${f(S.pier-1)} * ( 1.0 - smoothstep( ${f(S.pierCap[0])}, ${f(S.pierCap[1])}, dot( w47C, vec3( 0.2126, 0.7152, 0.0722 ) ) ) ), w53On * w53Pier );
  ${grey('w53On * w53Band * ( 1.0 - w53Glass )')} }
#else
 { float w53On = ${on} * step( ${f(P.corniceFrom)}, vW45.y );
  float w53Band = ${band('length( cameraPosition - vW45 )')};
  float w53Eye = step( 0.0, w47Nw.x * ( ${f(E[0])} - vW45.x ) + w47Nw.z * ( ${f(E[1])} - vW45.z ) );
  float w53Ret = ( 1.0 - smoothstep( 0.05, 0.25, w48Lit ) ) * w53Eye * ( 1.0 - ${w53AtticZone()} );
  w47C *= mix( 1.0, ${f(S.ret)}, w53On * w53Band * w53Ret );
  float w53At = w53On * ${w53AtticZone()};
  float w53AtSh = ( 1.0 - smoothstep( 0.05, 0.25, w48Lit ) ) * w53Eye;
  float w53AtV = dot( w47C, vec3( 0.2126, 0.7152, 0.0722 ) );
  w47C *= mix( 1.0, mix( ${f(L.liftLit)}, ${f(L.lift)} / ( 1.0 + w53AtV * ${f(L.lift)} / ${f(L.knee)} ), w53AtSh ), w53At );
  float w53AK = ${curve()} * mix( 1.0, ${f(WAVERLEY_W53_BOW.atticLift)}, w53Band );
  w47C *= mix( 1.0, ${ease('w53AK','dot( w47C, vec3( 0.2126, 0.7152, 0.0722 ) )')}, w53At );
  float w53Vd = abs( dot( w47Nw, normalize( cameraPosition - vW45 ) ) );
  w47C *= mix( 1.0, mix( ${f(WAVERLEY_W53_BOW.grazeTone)}, 1.0, smoothstep( ${f(WAVERLEY_W53_BOW.graze[0])}, ${f(WAVERLEY_W53_BOW.graze[1])}, w53Vd ) ), w53At );
  ${grey('w53On * w53Band')} }
#endif
`;};
