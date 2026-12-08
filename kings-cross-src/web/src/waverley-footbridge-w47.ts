// Wave 47, the footbridge (S6; both 8095ac11 station baselines, wv-footbridge-p11):
//  1. s2: "the globe lamps along the girder show no visible hanger" (x 400-870, y 165-195). Each deck globe hangs on a bracket
//     (waverleyW47Hanger): an arm up and out from the top chord's outer face, rising just over the chord's top so its knee shows against the
//     roof, and a drop rod down in front of the chord to a dark cap on the globe, as R-wv1-d's globes hang off inclined arms. It replaces the
//     wave-7 bracket and cup under the globe, which the globe itself hid from the platform. ASSUMED sizes (usual cast-iron lamp brackets).
//  2. Both: "the end frame is boxy" (x 0-150, y 90-270). The stair spur's one-panel stub (way/380552929) between the main girder and
//     its end posts loses its X and takes an arched head: a spandrel plate in each top corner, its edge a quarter circle, so the end
//     frame reads as an arched opening (waverleyW47Spandrels); each end post takes a moulded cap (a necking band, a bed mould and a
//     projecting cornice slab, WAVERLEY_W47_CAP) in place of the flat wave-37 plate. ASSUMED, usual riveted footbridge end frames.
import type {Pt} from '../../core/geo.ts';
import {Batch} from './materials.ts';
import type {Rgb,V3} from './materials.ts';
import {obox,revolve,unit,crossV} from './waverley-frontage-mesh.ts';

/** Item 1, metres, ASSUMED: the bracket's square bar `bar`. Pass 2 (the w47 p1 score: the arm, seen end-on from the platform, read as a
 *  post poking 9-11 px over the top chord): a cranked arm that reaches sideways along the chord as it comes out, so its offset reads
 *  from a camera looking along the bridge's normal, and stays under the chord's top. Its foot on the top chord's outer face `reach`
 *  m along the girder from the globe and `foot` m under the girder's top, running straight out and across to the knee over the globe's centre `knee` m under the girder's top (a point 0.19 m nearer a platform eye than the chord's face shows
 *  higher on screen than its height: held low enough that it stays under the chord's top edge from wv-footbridge-p11); the drop rod
 *  from the knee to `rodIn` m inside the cap's top; the cap `cap` [top radius, rim radius, height over the globe's top, depth of the
 *  rim under it], `sides` round. */
export const WAVERLEY_W47_HANGER={bar:.05,reach:.34,foot:.18,knee:.15,rodIn:.015,cap:[.035,.1,.035,.03] as const,sides:6} as const;
/** A square bar from p to q, its four long faces only (eight triangles), `side` a horizontal unit vector across it. */
function bar(b:Batch,p:V3,q:V3,side:V3,w:number,color:Rgb):void{
 const d:V3=[q[0]-p[0],q[1]-p[1],q[2]-p[2]],l=Math.hypot(...d);if(l<1e-4)return;
 const ax=unit(d),ay=unit(crossV(side,ax)),az=unit(crossV(ax,ay)),h=w/2;
 const pt=(s:number,n:V3,e:V3,t:number):V3=>[p[0]+d[0]*s+n[0]*h+e[0]*t,p[1]+d[1]*s+n[1]*h+e[1]*t,p[2]+d[2]*s+n[2]*h+e[2]*t];
 const neg=(v:V3):V3=>[-v[0],-v[1],-v[2]];
 for(const [n,e] of [[ay,az],[neg(ay),az],[az,ay],[neg(az),ay]] as [V3,V3][])b.poly([pt(0,n,e,-h),pt(1,n,e,-h),pt(1,n,e,h),pt(0,n,e,h)],undefined,{normal:n,color});
}
/** Item 1: the hanger of a deck globe whose centre is at plan `g`, `globeTop` its top; `face` the top chord's outer face (plan) behind
 *  it, `top` the girder's top, `along` the girder's direction. 28 triangles (the wave-7 bracket and cup drew 24). */
export function waverleyW47Hanger(b:Batch,face:Pt,g:Pt,along:V3,top:number,globeTop:number,color:Rgb):void{
 const H=WAVERLEY_W47_HANGER,ol=Math.hypot(g[0]-face[0],g[1]-face[1])||1,o:Pt=[(g[0]-face[0])/ol,(g[1]-face[1])/ol];
 const at=(out:number,a:number,y:number):V3=>[face[0]+o[0]*out-along[0]*a,y,face[1]+o[1]*out-along[2]*a];
 const foot=at(0,H.reach,top-H.foot),knee:V3=[g[0],top-H.knee,g[1]];
 bar(b,foot,knee,[0,1,0],H.bar,color);
 bar(b,knee,[g[0],globeTop+H.cap[2]-H.rodIn,g[1]],along,H.bar,color);
 revolve(b,g[0],g[1],[[H.cap[0],globeTop+H.cap[2]],[H.cap[1],globeTop-H.cap[3]]],H.sides,color);
}

/** Item 2, the end post's moulded cap, half-sizes [across, half-height, along] and centre heights over the post's top, metres, ASSUMED:
 *  a necking band, a bed mould on the post's head and a cornice slab, its top held under the roof's gutter girders (6.45 m). */
export const WAVERLEY_W47_CAP={neck:{half:.135,h:.012,at:-.1},bed:{half:.16,h:.022,at:.002},slab:{half:.2,h:.02,at:.045}} as const;
/** The post's cap at `c` (its top's centre), the post's axes `d` (along the run) and `n` (across). Three boxes, 36 triangles. */
export function waverleyW47Cap(b:Batch,c:V3,d:V3,n:V3,color:Rgb):void{
 for(const k of [WAVERLEY_W47_CAP.neck,WAVERLEY_W47_CAP.bed,WAVERLEY_W47_CAP.slab])obox(b,[c[0],c[1]+k.at,c[2]],d,[0,1,0],n,[k.half,k.h,k.half],color);
}
/** Item 2, the stub's arched head. Pass 2 (the w47 p1 score: two quarter circles, their crown at the chord, read from the platform as
 *  one knee brace off the post's head; the post hides the other half): a segmental arch from vertical to vertical, its crown `band` m
 *  under the top chord so the arch shows its hump clear of the chord, rising `rise` m from springings at the same height on both
 *  verticals; the spandrel plate fills from the arch to the chord across the whole panel, its soffit in `segs` pieces a side, `thick`
 *  m thick (the lattice flats' 0.09 m). ASSUMED, usual riveted footbridge end frames. */
export const WAVERLEY_W47_ARCH={segs:6,thick:.09,band:.16,rise:.36} as const;
/** The arched head of a stub panel: `P(s,y)` the girder's centre plane at `s` m along it and height y, `x0`/`x1` the clear opening's
 *  ends along it (the verticals' inner faces), `y1` the clear height's head (the top chord's underside), `side` the girder's normal.
 *  Mirror-image halves, 72 triangles. */
export function waverleyW47Spandrels(b:Batch,P:(s:number,y:number)=>V3,x0:number,x1:number,y1:number,side:V3,color:Rgb):void{
 const A=WAVERLEY_W47_ARCH,w=(x1-x0)/2,cx=(x0+x1)/2,crown=y1-A.band,R=(w*w+A.rise*A.rise)/(2*A.rise),cy=crown-R,half=Math.asin(Math.min(1,w/R)),t=A.thick/2;
 const off=(q:V3,k:number):V3=>[q[0]+side[0]*k,q[1],q[2]+side[2]*k];
 for(const end of [-1,1]){
  // the arc from the springing on this side's vertical to the crown
  const arc:[number,number][]=[];
  for(let i=0;i<=A.segs;i++){const a=half*(1-i/A.segs);arc.push([cx+end*R*Math.sin(a),cy+R*Math.cos(a)]);}
  for(let i=0;i+1<arc.length;i++){const [s0,ya]=arc[i]!,[s1,yb]=arc[i+1]!;
   // the spandrel plate over this piece, up to the chord, both faces
   for(const k of [1,-1])b.poly([off(P(s0,ya),k*t),off(P(s1,yb),k*t),off(P(s1,y1),k*t),off(P(s0,y1),k*t)],undefined,{normal:[side[0]*k,0,side[2]*k],color});
   // the soffit piece, facing down toward the circle's centre
   const pm=P((s0+s1)/2,(ya+yb)/2),pc=P(cx,cy),nrm=unit([pc[0]-pm[0],pc[1]-pm[1],pc[2]-pm[2]]);
   b.poly([off(P(s0,ya),t),off(P(s1,yb),t),off(P(s1,yb),-t),off(P(s0,ya),-t)],undefined,{normal:nrm,color});}
 }
}
