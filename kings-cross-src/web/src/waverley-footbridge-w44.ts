// Wave 44, the footbridge (S6; both d9e12bbb station baselines, wv-footbridge-p11):
//  1. Both: "the gussets are identical and evenly dotted" (x 140-1280, y 150-280). Each panel point's gusset now takes one of four plates
//     (WAVERLEY_W44_GUSSETS) - a bearing plate with an angle stiffener over each column and at a run's ends, and three working plates of different
//     shape chosen per panel point - and its rivets run in lines along the members the plate joins (the vertical, the two diagonals, the
//     chord), as a riveted joint is laid out, not on an even grid. The crossing plates vary their rivets the same way. Geometry: the same
//     four-cornered plates, resized; shader: waverleyW44PlateGlsl. No triangles.
//  2. Both: "the lift is a plain glass box" (x 70-335, y 315-650). Each lift case gets its landing doors on the face toward the deck it
//     serves (a stainless pair in a framed surround with a head panel, a sill plate and a call point on the jamb), a solid head band
//     under the bridge where the case runs on up past the soffit, and a second glazing band so its glass reads as framed panels
//     (waverleyW44Lift). Sizes ASSUMED: a usual public lift landing (BS EN 81-70: a 1.0 m clear door at least 2.0 m high).
// Item 3 (s2 S4: the platform pendants are milk globes where R-wv1-b's are bells) is NOT done here: the pendant's form is pinned to a
// hemispherical shade over a bowl "its main form" (waverley-w27-platforms.test.ts:79, bowl >= 0.12 m and >= 0.7 of the shade) inside a
// traced box at most 1.1 x the shade (waverley-fitout-w7.test.ts:26), with the dark cap's rim on that sphere (waverley-fitout-w7.test.ts:50).
// A bell's flared rim, wider than its crown and wider than the lamp, cannot be drawn inside those pins; the lead rules.
import type {Pt} from '../../core/geo.ts';
import {Batch,rgb} from './materials.ts';
import type {Rgb,V3} from './materials.ts';
import {obox} from './waverley-frontage-mesh.ts';

/** Item 1. Gusset plates, [half-width at the chord `foot`, half-width at the head `head`, height `rise`] in metres, ASSUMED (usual riveted
 *  lattice practice, within R-wv1-d's reading of plates about a third of the girder's depth; wave 37's plate is variant 0):
 *  0 the wave-37 working plate; 1 a tall narrow plate; 2 a low broad plate; 3 the bearing plate at a run's end panels and over each column
 *  (where the shear is greatest), tallest and broadest, with an angle stiffener up its middle. The two plates that are not end panels are picked per panel
 *  point (`pick`, a hash of its plan position, the same for both faces and differing between the top and bottom chords).
 *  Every rivet line: pitch `pitch`, its first rivet `start` in from the chord, `edge` clear of the plate's edges. */
export const WAVERLEY_W44_GUSSETS={
 /* Wave 45 (both 6e336ca8 station baselines, S6: "the gussets still read nearly uniform at this view", wv-footbridge-p11 x 140-1280,
  * y 150-280): the bearing plate (3) runs `rise` .42 -> .58 m, half the 1.16 m between the chords' inner faces, so its top and bottom
  * plates meet and the panel point over each column (and at each run's end) reads as a plated bearing post, chord to chord, about every
  * 9 m (the columns' spacing) among the working plates: a rhythm that reads at native size, where the four plates' outlines did not.
  * ASSUMED, usual riveted lattice practice (a stiffened solid web over a bearing); R-wv1-d's girder ends read plated. No triangles.
  * Pass 2 (the w45 p1 score: the post "about 35 px wide at the waist" hid 66% of the lit balustrade in its box at night; ask 15-20 px): its
  * waist `head` .2 -> .1 m (0.2 m across, about 17 px at the post over platform 11's column) and its foot .38 -> .3 m, so the rail shows
  * either side; the stiffener (0.05 m either side of the middle) still sits inside the waist. */
 plates:[{foot:.28,head:.08,rise:.2},{foot:.17,head:.1,rise:.4},{foot:.44,head:.18,rise:.13},{foot:.3,head:.1,rise:.58}] as const,
 /** Pass 2 (the w44 p1 score: the far run's plates "barely" vary at native size): the tall and broad plates further apart (were 0.2 x 0.36
  *  and 0.4 x 0.15 m), and a working plate held over `group` panel points in a row, so the change reads on a coarser rhythm. */
 group:3,
 /* Pass 3 (the w44 p2 score: the tall plate showed once along the far run, x 700-1280): on the bottom chord the working plates keep a
  * set rhythm, `group` panel points of the tall plate, then `group` of the broad one, so the tall plates repeat across the span; the top
  * chord keeps its hashed pick. */
 /** Shares of the working plates 0-2 (a panel point's hash under share[0] takes 0, under share[1] takes 1, else 2). */
 share:[.4,.72] as const,
 /** Panel points from each end of a run that take the bearing plate (3), and any panel point within `over` m (plan) of a column under the girder. */
 bearing:1,over:1,
 pitch:.085,start:.045,edge:.035,
 /** The bearing plate's stiffener: an angle `stiff` m either side of the plate's middle, its lit outstand and shadow line. */
 stiff:.05,stiffLit:1.22,stiffShade:.62,
} as const;
/** u of a plate's corner: its offset across the plate (-0.5..0.5 m) plus `base` + `step` x its variant; wave 37's plates kept u in 0..1. */
export const WAVERLEY_W44_PLATE_U={base:2.5,step:2} as const;
const hash=(x:number,z:number,k:number):number=>{const s=Math.sin(x*12.9898+z*78.233+k*37.719)*43758.5453;return s-Math.floor(s);};
/** The plate at a panel point `i` of `n` on a run, the panel point at plan `p`; `up` the top chord's. */
/** Wave 45 (s2 of the 6e336ca8 station baselines, S6: "the footbridge's left end frame stands out as a boxy panel", wv-footbridge-p11
 *  x 0-150, y 90-270): a `stub` run, shorter than one panel (the stair spur way/380552929 between the main deck's edge and its end posts,
 *  1.2 m), took the bearing plate at all four corners, so its one panel closed into a plated box. A stub's plates are the working plate (0):
 *  its X reads open between the end post and the main girder, as a lattice end frame. */
export function waverleyW44Gusset(i:number,n:number,up:boolean,p:Pt,overColumn=false,run=0,stub=false):{foot:number;head:number;rise:number;variant:number;u:number}{
 const G=WAVERLEY_W44_GUSSETS,end=overColumn||Math.min(i,n-i)<G.bearing||n<=2;void p;
 const h=hash(Math.floor(i/G.group)+.5,run*.001,up?1:0),variant=stub?0:end?3:!up?(Math.floor(i/G.group)%2?2:1):h<G.share[0]?0:h<G.share[1]?1:2;
 return {...G.plates[variant]!,variant,u:WAVERLEY_W44_PLATE_U.base+WAVERLEY_W44_PLATE_U.step*variant};
}
/** The crossing plate's variant at panel `i` of `n` (plate size is pinned, waverley-w35-footbridge.test.ts: its rivets vary): 0 four
 *  rivets, 1 four and a centre one, 3 (the end panels) eight round the edge. */
export function waverleyW44Cross(i:number,n:number,p:Pt):number{
 return Math.min(i,n-1-i)<WAVERLEY_W44_GUSSETS.bearing||n<=2?3:hash(Math.round(p[0]*10)/10,Math.round(p[1]*10)/10,2)<.5?0:1;
}
const f=(v:number)=>v.toFixed(4);
/** The plates' finish, GLSL for footbridgeIronMaterial: a function of the plate's UV (x as WAVERLEY_W44_PLATE_U, y its code + the height
 *  off the chord), returning the tone. `codes`: the lower, upper and crossing codes; `slope`: a diagonal's run across per metre up;
 *  `cross` the crossing plate's half-size; `plate`, `web` the plate's tone and its edge shadow; `rivetMix` the rivets' share; `fade` the
 *  detail's fade by metres a pixel. Calls w35Rivet (the wave-35 rivet head). */
export function waverleyW44PlateGlsl(o:{codes:{upper:number;cross:number};slope:number;cross:number;plate:number;web:number;rivetMix:number;fade:readonly [number,number]}):string{
 const G=WAVERLEY_W44_GUSSETS,U=WAVERLEY_W44_PLATE_U,P=G.plates,pick=(k:'foot'|'head'|'rise')=>`( w44v < 0.5 ? ${f(P[0][k])} : w44v < 1.5 ? ${f(P[1][k])} : w44v < 2.5 ? ${f(P[2][k])} : ${f(P[3][k])} )`;
 return `
// wave 44: the varied gusset and crossing plates (waverley-footbridge-w44.ts), rivets in lines along the members they join
vec2 w44Near( vec2 best, vec2 c ) { return dot( c, c ) < dot( best, best ) ? c : best; }
float w44Plate( vec2 t, float pu, float pv ) {
  float code = floor( t.y );
  float w44v = floor( ( t.x - ${f(U.base-1)} ) / ${f(U.step)} );
  vec2 gp = vec2( t.x - ${f(U.base)} - ${f(U.step)} * w44v, t.y - code );
  float k = 1.0 - smoothstep( ${f(o.fade[0])}, ${f(o.fade[1])}, max( pu, pv ) );
  float e = 0.0;
  vec2 r = vec2( 9.0 );
  float stiff = 1.0;
  if ( code > ${f(o.codes.cross-.5)} ) {
    gp.y -= ${f(o.cross)};
    e = ${f(o.cross)} - max( abs( gp.x ), abs( gp.y ) );
    vec2 a = abs( gp );
    float c = ${f(o.cross*.52)};
    r = w44Near( r, a - vec2( c ) );
    if ( w44v > 0.5 && w44v < 1.5 ) r = w44Near( r, gp );
    if ( w44v > 2.5 ) { r = w44Near( r, vec2( a.x, a.y - c ) ); r = w44Near( r, vec2( a.x - c, a.y ) ); }
    r.y *= sign( gp.y );
  } else {
    float upper = step( ${f(o.codes.upper-.5)}, code );
    float foot = ${pick('foot')};
    float head = ${pick('head')};
    float rise = ${pick('rise')};
    float wide = mix( foot, head, gp.y / rise );
    // wave 45 pass 2: the bearing plates' heads meet at mid-depth (one post), so their head edge takes no shadow line (it read as a seam)
    e = min( ( wide - abs( gp.x ) ) * rise / length( vec2( rise, foot - head ) ), w44v > 2.5 ? 9.0 : rise - gp.y );
    float ax = abs( gp.x );
    // along the chord: a row ${G.start} m up, across the plate's foot
    float px = ( floor( ax / ${f(G.pitch)} ) + 0.5 ) * ${f(G.pitch)};
    if ( px < foot - ${f(G.edge)} ) r = w44Near( r, vec2( ax - px, gp.y - ${f(G.start)} ) );
    // up the vertical (the bearing plate: both legs of its stiffener angle)
    float py = ( floor( ( gp.y - ${f(G.start)} ) / ${f(G.pitch)} + 0.5 ) ) * ${f(G.pitch)} + ${f(G.start)};
    float vx = w44v > 2.5 ? ${f(G.stiff*.6)} : 0.0;
    if ( py > ${f(G.start+G.pitch*.9)} && py < rise - ${f(G.edge)} ) r = w44Near( r, vec2( ax - vx, gp.y - py ) );
    // along each diagonal, from the panel point out (x = slope * y)
    float s = ( floor( ( gp.y - ${f(G.start)} ) / ${f(G.pitch*.7)} + 0.5 ) ) * ${f(G.pitch*.7)} + ${f(G.start)};
    if ( s > ${f(G.start+G.pitch*.6)} && s < rise - ${f(G.edge)} && ${f(o.slope)} * s < mix( foot, head, s / rise ) - ${f(G.edge)} ) r = w44Near( r, vec2( ax - ${f(o.slope)} * s, gp.y - s ) );
    r.y *= 1.0 - 2.0 * upper;
    if ( w44v > 2.5 ) {
      float sx = gp.x;
      float lit = smoothstep( ${f(-G.stiff)} - pu, ${f(-G.stiff)} + pu, sx ) * ( 1.0 - smoothstep( ${f(-G.stiff*.45)} - pu, ${f(-G.stiff*.45)} + pu, sx ) );
      float shade = smoothstep( ${f(G.stiff*.75)} - pu, ${f(G.stiff*.75)} + pu, sx ) * ( 1.0 - smoothstep( ${f(G.stiff)} - pu, ${f(G.stiff)} + pu, sx ) );
      stiff = mix( 1.0, ${f(G.stiffLit)}, lit * k ) * mix( 1.0, ${f(G.stiffShade)}, shade * k );
    }
  }
  float rivet = mix( 1.0, w35Rivet( r ), ${f(o.rivetMix)} );
  return ${f(o.plate)} * stiff * mix( 1.0, rivet * mix( ${f(o.web)}, 1.0, smoothstep( 0.008, 0.022, e ) ), k );
}`;
}

/** Item 2, the lift landing, ASSUMED sizes (a usual public lift: BS EN 81-70's 1.0 m clear opening, 2.1 m high here), metres:
 *  the opening `door` wide by `doorH` high; the surround's jambs `jamb` wide and its head `headH` deep, `proud` out from the case's face
 *  (the dado's panels stand 0.12 m out, so the surround clears them); the leaves `leafIn` behind the surround's face; over the head a
 *  dark indicator panel `panel` [width, height]; a call point on the jamb `call` [width, height, at]; a sill plate `sill` deep.
 *  `band`: under the bridge's soffit, where the case runs on up past the deck, a solid head band `band` m deep in the case's green over a
 *  gilt fillet (the frieze's own dress); `transom`: a second glazing band round the case, this far over the dado (the first is 2 m over
 *  it, shaftCase), so the glass reads as framed panels about a metre tall. Shades ASSUMED:
 *  brushed stainless leaves a step paler than the surround. */
/** Pass 3 (the w44 p2 score: the door panel's edge stood a little proud of the corner post): the panel `infill` .075 -> .065 m out, behind the
 *  post's face (0.08) and just clear of the case's base (0.06), and run `under` m in under the post, so its edge is hidden. */
/** Pass 2 (the w44 p1 score: the doors "stuck on" as a slab with the dado's panel running on behind them, the indicator floating 2 px over
 *  the head, the leaves an evenly lit flat board at night): the surround now stands only `proud` 0.12 m out (0.2), set in a plain panel
 *  in the case's green `infill` m out that takes the dado's place on the landing face (shaftCase leaves its sunk panel and door off that
 *  face) from the floor to the indicator's top; the indicator seated on the head; each leaf brushed stainless in vertical bands, `sheen`
 *  [outer edge, the sheen, past it, the meeting edge] across it, `foot` darker at its foot. Shades ASSUMED. */
export const WAVERLEY_W44_LIFT={door:1,doorH:2.1,jamb:.12,headH:.16,proud:.12,depth:.08,leafIn:.07,infill:.065,under:.08,panel:[.8,.22] as const,call:[.12,.3,1] as const,sill:.18,
 band:.5,fillet:.06,transom:1,
 frame:0x7f8487,sheen:[0x868b8e,0xaeb3b5,0x969b9e,0x74797c] as const,sheenAt:[0,.35,.6,1] as const,foot:.82,meet:0x2a2d2f,panelC:0x15181a,callC:0x9ea3a6} as const;
/** The landing face of a case at `at`: the one of its four faces that looks most toward the nearest point of the decks it serves. */
export function waverleyW44LiftFace(at:Pt,decks:readonly (readonly Pt[])[]):Pt{
 let best:Pt=[0,0],d=Infinity;
 for(const path of decks)for(let i=1;i<path.length;i++){const a=path[i-1]!,b=path[i]!,dx=b[0]-a[0],dz=b[1]-a[1],l=dx*dx+dz*dz,t=l?Math.max(0,Math.min(1,((at[0]-a[0])*dx+(at[1]-a[1])*dz)/l)):0,q:Pt=[a[0]+t*dx,a[1]+t*dz],dd=Math.hypot(q[0]-at[0],q[1]-at[1]);if(dd<d){d=dd;best=[q[0]-at[0],q[1]-at[1]];}}
 return ([[1,0],[-1,0],[0,1],[0,-1]] as Pt[]).reduce((m,n)=>n[0]*best[0]+n[1]*best[1]>m[0]*best[0]+m[1]*best[1]?n:m);
}
/** Item 2: a lift case's landing doors, head band and second glazing band. `half` the case's half-width, `y0`..`y1` its floor and top,
 *  `sill` the floor outside the landing face `n`, `soffit` the bridge's underside, `green`/`gilt` the case's paint. */
export function waverleyW44Lift(b:Batch,at:Pt,half:number,y0:number,y1:number,sill:number,n:Pt,soffit:number,green:Rgb,gilt:Rgb,pilaster=.18):void{
 const L=WAVERLEY_W44_LIFT,X:V3=[1,0,0],Y:V3=[0,1,0],Z:V3=[0,0,1],t:V3=[n[1],0,-n[0]],o:V3=[n[0],0,n[1]];
 const P=(c:number,y:number,out:number):V3=>[at[0]+n[0]*(half+out)+t[0]*c,y,at[1]+n[1]*(half+out)+t[2]*c];
 const box=(c:number,y:number,w:number,h:number,out:number,d:number,col:Rgb)=>obox(b,P(c,y,out-d/2),t,Y,o,[w/2,h/2,d/2],col);
 const quad=(c0:number,c1:number,ya:number,yb:number,out:number,col:Rgb)=>b.poly([P(c0,ya,out),P(c1,ya,out),P(c1,yb,out),P(c0,yb,out)],undefined,{facing:o,color:col});
 const top=sill+L.doorH,w=L.door/2,frame=rgb(L.frame),ow=w+L.jamb,inner=half-pilaster+L.under,panelTop=top+L.headH+L.panel[1];
 // the plain panel the doors are set in, pilaster to pilaster, from the case's floor to the indicator's top
 for(const s of [-1,1])quad(s*ow,s*inner,y0,panelTop,L.infill,green);
 if(sill>y0+.01)quad(-ow,ow,y0,sill,L.infill,green);
 quad(-ow,ow,top+L.headH,panelTop,L.infill,green);
 // the surround: two jambs and a head, standing `proud` out from the case's face
 for(const s of [-1,1])box(s*(w+L.jamb/2),(sill+top)/2,L.jamb,L.doorH,L.proud,L.depth,frame);
 box(0,top+L.headH/2,L.door+2*L.jamb,L.headH,L.proud,L.depth,frame);
 // the two leaves, a dark meeting line between them, and the sill plate
 const leafOut=L.proud-L.leafIn,shade=(c:number,k:number):Rgb=>{const v=rgb(c);return [v[0]*k,v[1]*k,v[2]*k];};
 for(const s of [-1,1])for(let j=0;j<3;j++){const c0=s*w*(1-L.sheenAt[j]!),c1=s*w*(1-L.sheenAt[j+1]!),a=L.sheen[j]!,z=L.sheen[j+1]!;
  b.poly([P(c0,sill,leafOut),P(c1,sill,leafOut),P(c1,top,leafOut),P(c0,top,leafOut)],undefined,{facing:o,colors:[shade(a,L.foot),shade(z,L.foot),shade(z,1),shade(a,1)]});}
 quad(-.012,.012,sill,top,leafOut+.004,rgb(L.meet));
 b.poly([P(-ow,sill+.005,L.proud+L.sill-L.depth),P(ow,sill+.005,L.proud+L.sill-L.depth),P(ow,sill+.005,0),P(-ow,sill+.005,0)],undefined,{facing:[0,1,0],color:frame});
 // the indicator panel over the head, and the call point on the jamb
 quad(-L.panel[0]/2,L.panel[0]/2,top+L.headH,panelTop,L.infill+.006,rgb(L.panelC));
 box(ow+.04+L.call[0]/2,sill+L.call[2]+L.call[1]/2,L.call[0],L.call[1],L.infill+.03,.03,rgb(L.callC));
 // the head band under the soffit (where the case runs on past the deck), over a gilt fillet
 if(y1>soffit+.5){obox(b,[at[0],soffit-L.band/2,at[1]],X,Y,Z,[half+.03,L.band/2,half+.03],green);obox(b,[at[0],soffit-L.band-L.fillet/2,at[1]],X,Y,Z,[half+.05,L.fillet/2,half+.05],gilt);}
 // the second glazing band round the case, between the dado and shaftCase's transom
 obox(b,[at[0],y0+1.1+L.transom,at[1]],X,Y,Z,[half+.01,.05,half+.01],green);
}
