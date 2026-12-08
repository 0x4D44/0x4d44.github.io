// W14 C5 pass 2: the Old Calton Burial Ground (landing scorer, p1: in wv-calton-hill-panorama the plot at x 99-140, y 502-530 read as bare
// brown-grey earth with a dark blur on it and no tombs). Its grass, its boundary walls and its headstones and monuments, built into the city
// fabric's batches (the stones and walls in its plain ashlar) and one grass draw of its own.
//
// SOURCED (OSM, ODbL, fetched 2026-11-30, projected with core/geo.ts from the Waverley origin): the burial ground's outline, relation/2344206
// (landuse=cemetery, "Old Calton Burial Ground"), and its walls, barrier=wall ways 40006613, 184237435-184237450, 235396955-235396956 and
// 322216466/-472. ASSUMED: the eastern plot between the relation and wall 322216466 (it holds the two vaults, way/322216473 and -474, and
// OSM maps no landuse there); the wall height, the stones' sizes, spacing and tones.
import * as THREE from 'three';
import type {Pt} from '../../core/geo.ts';
import {Batch,cityMaterial} from './materials.ts';
import type {Rgb,V3} from './materials.ts';
import {w44WallShade} from './waverley-calton-w44.ts';

/** The western plot (relation/2344206's outer ring, SOURCED) and the eastern (ASSUMED, on OSM's walls). */
export const BURIAL_PLOTS:readonly (readonly Pt[])[]=[
 [[247.9,-159.2],[250.1,-160.8],[251.3,-159.1],[270.1,-152.3],[268.9,-147.2],[274.1,-145.5],[275.2,-149.8],[298.4,-142.4],[297.2,-137.8],[307,-137],
  // W15: the walled wedge between the two plots, (307,-137)-(316.4,-134.1)-(312.3,-154.6), is the western plot's (walls 184237436/-437 on
  // its edges; the relation's ring ran (308.3,-140.8)-(309.6,-143.7)-(306,-154) inside it and left it bare ground cover). ASSUMED
  [316.4,-134.1],[315.4,-139.5],[313.3,-149.7],[312.3,-154.6],[312.1,-156],[311.8,-161.7],[306.5,-161.5],[306.2,-167],[311.4,-167.2],[307,-180.8],
  // W15 (landing scorer, w14 p3: a lime ribbon of ground cover inside the wall top, panorama x 366-436, y 546-572): the relation's east edge
  // ran (302.4,-180.5)-(299.8,-214.8), up to 4 m inside wall 184237436; the lawn now runs on to the wall's line, (307,-180.8)-(304.4,-215)
  [304.4,-215],[305.5,-217.8],[283.4,-211.1],[261.2,-204.1],[236.6,-196.8],[238.7,-179.6],[237.3,-179.2],[242.3,-169.5],[247,-160.7]],
 // pass 3 (landing scorer p2: lawn past the wall onto the bank, panorama x 317-391, y 576-618): the strip north of (307,-180.8)-(317,-178.6),
 // between walls 184237436 and 322216466, is the bank by Regent Road, not burial ground; the plot ends at a wall there (BURIAL_WALLS)
 [[311.4,-167.2],[311.8,-161.7],[312.3,-154.6],[313.3,-149.7],[315.4,-139.5],[316.4,-134.1],[335.2,-144],[342.8,-147.7],[346.3,-152],[345.4,-156.6],[317,-178.6],[307,-180.8]],
];
/** The boundary walls (OSM barrier=wall, SOURCED lines). */
export const BURIAL_WALLS:readonly (readonly Pt[])[]=[
 [[247.9,-159.1],[247,-160.7],[242.3,-169.5],[237.3,-179.2],[238.7,-179.6],[236.6,-196.8],[261.2,-204.1],[283.4,-211.2],[305.5,-217.9],[304.4,-215.1]],
 [[304.4,-215.1],[307,-180.8],[311.4,-167.3],[311.8,-161.7],[312,-156],[312.3,-154.6],[313.3,-149.7],[315.4,-139.5],[316.4,-134.1],[307,-136.9]],
 [[297.2,-137.9],[274,-145.5],[268.9,-147.2],[250.3,-154.8],[247.9,-159.1]],
 [[262.8,-186.3],[248.3,-184.7]],[[263.2,-182.6],[262.8,-186.3],[261.2,-204.1]],
 // W15 (landing scorer, w14 p3: panorama x 311-357, y 592-614, a wall stub ending open in bare bank): way 322216466's run on south of the
 // eastern plot, (317,-178.6)-(314.5,-220)-(330.8,-216.5), encloses no drawn plot, so only its plot edge is drawn
 [[345.4,-156.6],[317,-178.6]],
 [[345.4,-156.6],[346.3,-154.1],[346.3,-152],[345.5,-149.5],[342.8,-147.7],[336.9,-145.1],[335.2,-144]],
 // pass 3, ASSUMED closing walls: the eastern plot's north edge, and its edge by the Governor's House, so no lawn edge stands unwalled
 [[307,-180.8],[317,-178.6]],[[316.4,-134.1],[335.2,-144]],
];
/** ASSUMED: walls `wall.height` m over the ground, `wall.thick` thick, cut every `wall.step` m so the top follows the ground; stones on a
 *  jittered grid `spacing` m apart, kept `clear` m off any drawn block; a `monument` share of them pedestal monuments (`pedestal` m square,
 *  `tall` m, under a pyramid cap `cap` m), the rest headstones (`stone`: width, depth, height ranges), turned up to `turn` rad off the
 *  grid; tones `tone` of the stone, the grass `grass` (linear multiplier over the grass map; pass 3, landing scorer p2: the lime lawn
 *  (102,141,69) toned toward the hill grass in front (78,92,44)), each cell up to `patch` lighter or darker; the lawn clipped to each plot
 *  inset `inset` m, inside the walls' inner face (0.3 m). */
export const BURIAL={wall:{height:2.4,thick:.6,step:4},spacing:5.4,clear:1.6,monument:.3, // W27: the pedestal kind's pedestal, tall and cap gone with it (BURIAL_MONUMENTS)
 stone:{width:[.7,1.1],depth:.25,height:[1,1.7]},turn:.35,tone:[.55,1.05],grass:[.5,.44,.34],patch:.1,patchCell:15,inset:.45,lift:.8} as const; // W16 C4: grass .6,.52,.42 to .5,.44,.34 (both city scorers, 1e96ba5b: bright crest lawn in wv-calton-hill-d2, x 0-240, y 330-400; R-wv3-d2: dark rough cover to the cliff edge). ASSUMED

/** W18 C5 (city scorer 1, 7a84404b, gap 4, and the w17 panorama scorer: the burial ground's stones "identical pale blocks", panorama x
 *  230-450, y 480-535, d2 x 0-85, y 300-335; every monument a square pedestal under a pyramid, a pale hut): R-wv3-c2 and general
 *  knowledge of the Old Calton ground (SOURCED: Georgian and Victorian obelisks, table tombs, wall tablets and headstones in sooted grey
 *  sandstone). A stone's tone is `tone` of the stone (W14's 0.55-1.05 read pale against the dark lawn) times a `tint` picked by hash (soot,
 *  lichen green, buff, plain grey); a monument is an obelisk on a `share.obelisk`, a table tomb on `share.table`, else W14's pedestal: an
 *  obelisk a shaft `obelisk.side` m square, `obelisk.tall` m, under a cap `obelisk.cap` m; a table tomb a slab `table.size` m on its
 *  ground, `table.height` m high; a headstone W14's, `lean` rad off upright on a `share.lean` share (a box tipped back). ASSUMED.
 *  Own capture p1: shafts 0.22-0.36 m across read as hairlines from Calton Hill; 0.5-0.8 m (a Georgian obelisk's base).
 *  Landing scorer (w18 oldtown p1: about 5 upright markers in panorama x 230-450, y 480-535, where W14 showed about 16; the ground read
 *  empty): a monument (obelisk, table tomb or pedestal) on `monument` of the stones (W14's 0.3), so the upright markers come back in the dark tones.
 *  Full suite (w18 p5): an obelisk to 4.6 m plus its cap stood over a 5 m Calton vault's top (waverley-city-w14-oldtown's tomb test builds the
 *  ground beside the vault on flat ground); the shaft to 3.8 m, so a monument with its cap stays under 4.5 m, as W14's did. */
export const BURIAL_STONES={tone:[.34,.78],tint:[[.78,.76,.76],[.86,.92,.8],[1.08,1,.88],[1,1,1]] as readonly (readonly [number,number,number])[],
 monument:.6,share:{obelisk:.4,table:.3,lean:.3},obelisk:{side:[.5,.8],tall:[2.6,3.8],cap:.6},table:{size:[[.9,1.1],[1.8,2.2]],height:[.6,.95]},lean:.12} as const;
/** W27 C4 (both city baselines, 1abe832f: the monuments at d2 x 0-120, y 285-330 "rows of identical pyramid-capped grey posts reading as
 *  huts"; R-wv3-d2 and the Old Calton ground, SOURCED general knowledge: obelisks on plinths, wall tablets, round mausolea): each obelisk
 *  stands on a plinth `plinth` times its shaft's width and `plinthH` m high, its shaft tapering to `taper` of its foot under a pyramidion
 *  `cap` times the top's half-width high; W18's pedestal-and-pyramid kind (the "hut") is gone: on `drumShare` of them a round mausoleum drum
 *  (`drum`: `sides` sided, radius `r`, `tall` m, a cone `cap` m), else a wall tablet (`tablet`: `width` by `depth`, `tall` m, under a
 *  `pediment` m gable). Every kind stays under 4.5 m with its cap (the W18 vault rule). ASSUMED sizes. */
export const BURIAL_MONUMENTS={obelisk:{plinth:1.7,plinthH:.6,taper:.6,cap:1.6},drumShare:.4,drum:{sides:6,r:[.9,1.3] as const,tall:[2.2,3] as const,cap:.2}, // W28 (own capture c4: the 0.6 m cone on a 2 m drum read as a shed's roof at d2 x 30-42, y 286-293): a low cap
 tablet:{width:[1.4,2.1] as const,depth:.45,tall:[1.6,2.5] as const,pediment:.35}} as const;
/** W28 C4 (both city baselines, b415d3d0, and the w27 calton landing scorer: "one gable-topped tablet box still reads like a shed", d2 x
 *  30-42, y 286-293): a wall tablet is a slab, not a gabled box: `depth` m thick, `tall` m, flat-topped, no pediment. ASSUMED. */
export const BURIAL_TABLET={depth:.2,tall:[1.3,2] as const} as const;
const pip=(x:number,z:number,p:readonly Pt[]):boolean=>{let y=false;for(let i=0,j=p.length-1;i<p.length;j=i++)if((p[i][1]>z)!==(p[j][1]>z)&&x<(p[j][0]-p[i][0])*(z-p[i][1])/(p[j][1]-p[i][1])+p[i][0])y=!y;return y;};
const segDist=(x:number,z:number,r:readonly Pt[]):number=>Math.min(...r.map((a,i)=>{const b=r[(i+1)%r.length],dx=b[0]-a[0],dz=b[1]-a[1],t=Math.max(0,Math.min(1,((x-a[0])*dx+(z-a[1])*dz)/(dx*dx+dz*dz||1)));return Math.hypot(x-a[0]-t*dx,z-a[1]-t*dz);}));
const hash=(a:number,b:number,k:number)=>{let h=Math.imul((a*73856093)^(b*19349663)^(k*83492791),0x9e3779b1)>>>0;h^=h>>>15;h=Math.imul(h,0x85ebca6b)>>>0;h^=h>>>13;return (h>>>0)/4294967296;};

/** A ring moved `d` m inward (each corner along its mitre, held to 4 d: an acute corner of the plot needs the long mitre). */
function inset(r:readonly Pt[],d:number):Pt[]{
 let a=0;for(let i=0;i<r.length;i++){const p=r[i],q=r[(i+1)%r.length];a+=p[0]*q[1]-q[0]*p[1];}const s=a>0?1:-1;
 const nrm=(p:Pt,q:Pt):Pt=>{const l=Math.hypot(q[0]-p[0],q[1]-p[1])||1;return [-s*(q[1]-p[1])/l,s*(q[0]-p[0])/l];};
 return r.map((p,i)=>{const n0=nrm(r[(i+r.length-1)%r.length],p),n1=nrm(p,r[(i+1)%r.length]),m:Pt=[n0[0]+n1[0],n0[1]+n1[1]],dd=Math.max((m[0]*n1[0]+m[1]*n1[1]),.25);return [p[0]+m[0]*d/dd,p[1]+m[1]*d/dd];});
}
/** A polygon clipped to the box [x0,x1] x [z0,z1] (Sutherland-Hodgman). */
function clipToBox(r:readonly Pt[],x0:number,z0:number,x1:number,z1:number):Pt[]{
 let out:Pt[]=[...r];
 for(const [axis,v,keepAbove] of [[0,x0,true],[0,x1,false],[1,z0,true],[1,z1,false]] as const){const inp=out;out=[];
  for(let i=0;i<inp.length;i++){const p=inp[i],q=inp[(i+1)%inp.length],ip=keepAbove?p[axis]>=v:p[axis]<=v,iq=keepAbove?q[axis]>=v:q[axis]<=v;
   if(ip)out.push(p);if(ip!==iq){const t=(v-p[axis])/(q[axis]-p[axis]);out.push([p[0]+(q[0]-p[0])*t,p[1]+(q[1]-p[1])*t]);}}
  if(out.length<3)return [];}
 return out;
}
/** A box from `y0` to `y1` turned by `u` (plan unit), half-sizes `a` along u and `b` across, no floor. */
function box(batch:Batch,c:Pt,u:Pt,a:number,b:number,y0:number,y1:number,color:Rgb,ends=true,top=true):void{
 const v:Pt=[-u[1],u[0]],P=(su:number,sv:number,y:number):V3=>[c[0]+u[0]*a*su+v[0]*b*sv,y,c[1]+u[1]*a*su+v[1]*b*sv],k:[number,number][]=[[-1,-1],[1,-1],[1,1],[-1,1]];
 for(let i=0;i<4;i++){if(!ends&&i%2)continue;const p=k[i],q=k[(i+1)%4],len=i%2?2*b:2*a,mid:V3=[u[0]*(p[0]+q[0])*a+v[0]*(p[1]+q[1])*b,0,u[1]*(p[0]+q[0])*a+v[1]*(p[1]+q[1])*b];
  batch.poly([P(p[0],p[1],y0),P(q[0],q[1],y0),P(q[0],q[1],y1),P(p[0],p[1],y1)],[[0,0],[len,0],[len,y1-y0],[0,y1-y0]],{facing:mid,color});}
 if(top)batch.poly([P(-1,-1,y1),P(1,-1,y1),P(1,1,y1),P(-1,1,y1)],undefined,{facing:[0,1,0],color});
}

/** A tapered box (a frustum) from `y0` to `y1`, half-size `a` at its foot and `b` at its top, turned by `u`: its four sides, no top. */
function frustum(batch:Batch,c:Pt,u:Pt,a:number,b:number,y0:number,y1:number,color:Rgb):void{
 const v:Pt=[-u[1],u[0]],P=(s:number,su:number,sv:number,y:number):V3=>[c[0]+(u[0]*su+v[0]*sv)*s,y,c[1]+(u[1]*su+v[1]*sv)*s],k:[number,number][]=[[-1,-1],[1,-1],[1,1],[-1,1]];
 for(let i=0;i<4;i++){const p=k[i],q=k[(i+1)%4],m:V3=[u[0]*(p[0]+q[0])+v[0]*(p[1]+q[1]),(a-b)/(y1-y0),u[1]*(p[0]+q[0])+v[1]*(p[1]+q[1])];
  batch.poly([P(a,p[0],p[1],y0),P(a,q[0],q[1],y0),P(b,q[0],q[1],y1),P(b,p[0],p[1],y1)],[[0,0],[2*a,0],[2*b,y1-y0],[0,y1-y0]],{facing:m,color});}
}
/** W21 C6 (both city scorers, 8987e54d, and the w20 fabric scorer: the burial ground's wall top "stair-stepped" above the Calton slope,
 *  wv-calton-hill-panorama x 380-530, y 545-575): each BURIAL.wall.step m piece stood level at its centre's ground, so on the slope its cope
 *  broke in 0.5-1 m steps. With `sloped`, a piece's foot and cope run from its one end's ground to the other's, so neighbouring pieces meet
 *  at one height and the cope follows the ground as one clean line. Same faces, same triangles. ASSUMED (a coped rubble wall raked to the
 *  slope). */
export const BURIAL_COPE={sloped:true,sink:.4} as const;
/** One wall piece from `p0` (ground `g0`) to `p1` (ground `g1`), BURIAL.wall thick and high over its own ground at each end: both faces, the cope, and the end faces asked for. */
function slopedWall(batch:Batch,p0:Pt,p1:Pt,u:Pt,g0:number,g1:number,color:Rgb,start:boolean,end:boolean):void{
 const W=BURIAL.wall,b=W.thick/2,v:Pt=[-u[1],u[0]],len=Math.hypot(p1[0]-p0[0],p1[1]-p0[1]),e=.02,q0:Pt=[p0[0]-u[0]*e,p0[1]-u[1]*e],q1:Pt=[p1[0]+u[0]*e,p1[1]+u[1]*e];
 const P=(p:Pt,s:number,y:number):V3=>[p[0]+v[0]*b*s,y,p[1]+v[1]*b*s],lo0=g0-BURIAL_COPE.sink,lo1=g1-BURIAL_COPE.sink,hi0=g0+W.height,hi1=g1+W.height;
 for(const s of [-1,1] as const){const f:V3=[v[0]*s,0,v[1]*s],quad=[P(q0,s,lo0),P(q1,s,lo1),P(q1,s,hi1),P(q0,s,hi0)];
  batch.poly(s<0?quad:[quad[1],quad[0],quad[3],quad[2]],s<0?[[0,0],[len,0],[len,hi1-lo1],[0,hi0-lo0]]:[[len,0],[0,0],[0,hi0-lo0],[len,hi1-lo1]],{facing:f,color});}
 batch.poly([P(q0,-1,hi0),P(q1,-1,hi1),P(q1,1,hi1),P(q0,1,hi0)],undefined,{facing:[0,1,0],color});
 if(start)batch.poly([P(q0,1,lo0),P(q0,-1,lo0),P(q0,-1,hi0),P(q0,1,hi0)],[[0,0],[2*b,0],[2*b,hi0-lo0],[0,hi0-lo0]],{facing:[-u[0],0,-u[1]],color});
 if(end)batch.poly([P(q1,-1,lo1),P(q1,1,lo1),P(q1,1,hi1),P(q1,-1,hi1)],[[0,0],[2*b,0],[2*b,hi1-lo1],[0,hi1-lo1]],{facing:[u[0],0,u[1]],color});
}

/** W38 C4 (both 37a7706a city baselines: "the churchyard wall tile repeats", wv-calton-hill-panorama x 130-520, y 483-600; R-wv3-c3's
 *  burial-ground wall, right edge: a weathered rubble wall in warm brown-greys, darker and greener toward its foot): over the wall's
 *  ashlar map each vertex's colour takes a smooth tone along the wall (value noise on a `cell` m lattice, `tone` low to high, so it runs
 *  continuously through the piece joints: no per-piece patches), a warm-to-cool hue drift (`warm`, on its own lattice), and darkens to
 *  `foot` toward its foot (over `rise` m of the wall's height). MEASURED on BASE: the wall 91 against the lawn behind it 72 (x 345-400, y 550-568; x 400-500, y 520-540); the tones keep the wall about its own mean, so it stays lighter than the lawn (own capture c1: at .78-1.12 it fell to 78, near the lawn: .86-1.22). Vertex colours only: same faces. ASSUMED amounts. */
export const BURIAL_WALL_TONE={cell:6,tone:[.86,1.22] as const,warm:[1.06,.99,.88] as const,warmCell:11,foot:.72,rise:1.8} as const;
function wallNoise(x:number,z:number,S:number,seed:number):number{
 const gx=Math.floor(x/S),gz=Math.floor(z/S),fx=x/S-gx,fz=z/S-gz,sx=fx*fx*(3-2*fx),sz=fz*fz*(3-2*fz),h=(a:number,b:number)=>hash(a,b,seed);
 return (h(gx,gz)*(1-sx)+h(gx+1,gz)*sx)*(1-sz)+(h(gx,gz+1)*(1-sx)+h(gx+1,gz+1)*sx)*sz;
}
/** BURIAL_WALL_TONE on the wall vertices `stone` took from colour index `from`. */
export function burialWallTone(stone:Batch,from:number,heightAt:(x:number,z:number)=>number):void{
 const T=BURIAL_WALL_TONE,P=stone.positions,C=stone.colors;
 for(let i=from;i<C.length;i+=3){const x=P[i],y=P[i+1],z=P[i+2],t=T.tone[0]+(T.tone[1]-T.tone[0])*wallNoise(x,z,T.cell,61),w=wallNoise(x,z,T.warmCell,62),
  up=Math.min(1,Math.max(0,(y-heightAt(x,z)+BURIAL_COPE.sink)/(T.rise+BURIAL_COPE.sink))),foot=T.foot+(1-T.foot)*up*up*(3-2*up);
  for(let c=0;c<3;c++)C[i+c]*=t*foot*(1+(T.warm[c]-1)*(2*w-1));}
}
/** The burial ground: walls and stones into `stone` (plain ashlar, coloured), the grass into its own batch. `blocks`: drawn outlines to keep clear of. */
/** W25 C6 (both city baselines, 023634bf: checker tiling in the burial-ground grass, panorama x 170-500, y 480-570: each 3 m cell took
 *  its own hashed tone): the tone is a smooth value noise on a `patchCell` m lattice, sampled at the cell's centre, so neighbouring cells
 *  differ by a few percent at most and the patches read as broad shading, not squares; `patch` .14 to .1. ASSUMED. */
export function burialPatch(x:number,z:number):number{
 const S=BURIAL.patchCell,gx=Math.floor(x/S),gz=Math.floor(z/S),fx=x/S-gx,fz=z/S-gz,sx=fx*fx*(3-2*fx),sz=fz*fz*(3-2*fz),h=(a:number,b:number)=>hash(a,b,23);
 return (h(gx,gz)*(1-sx)+h(gx+1,gz)*sx)*(1-sz)+(h(gx,gz+1)*(1-sx)+h(gx+1,gz+1)*sx)*sz;
}
export function buildBurialGround(stone:Batch,heightAt:(x:number,z:number)=>number,blocks:readonly (readonly Pt[])[],color:Rgb):{grass:Batch;stones:number;kinds:Record<string,number>}{
 // own capture (pass 2 p4): at 0.2 m the grass lay under the ground cover (0.25 m over the terrain), showing in strips; over a 3 m cell the cover stands up to 0.75 m over the plane (MEASURED), so 0.8
 const grass=new Batch({colored:true}),cell=3,lift=BURIAL.lift;
 // the grass: the plots' cells of `cell` m whose centre is on a plot, each draped on the ground
 for(const [pi,plot0] of BURIAL_PLOTS.entries()){const plot=inset(plot0,BURIAL.inset),xs=plot.map(p=>p[0]),zs=plot.map(p=>p[1]);
  for(let x=Math.floor(Math.min(...xs)/cell)*cell;x<Math.max(...xs);x+=cell)for(let z=Math.floor(Math.min(...zs)/cell)*cell;z<Math.max(...zs);z+=cell){
   const y=(px:number,pz:number)=>heightAt(px,pz)+lift,k=1+(burialPatch(x+cell/2,z+cell/2)-.5)*2*BURIAL.patch,col:Rgb=[BURIAL.grass[0]*k,BURIAL.grass[1]*k,BURIAL.grass[2]*k];
   const corners:Pt[]=[[x,z],[x+cell,z],[x+cell,z+cell],[x,z+cell]];
   if(corners.every(c=>pip(c[0],c[1],plot))&&segDist(x+cell/2,z+cell/2,plot)>cell){grass.poly(corners.map(([a,b]):V3=>[a,y(a,b),b]),corners,{facing:[0,1,0],color:col});continue;}
   // a cell on the plot's edge: the inset plot clipped to the cell, triangulated
   const piece=clipToBox(plot,x,z,x+cell,z+cell);if(piece.length<3)continue;
   for(const f of THREE.ShapeUtils.triangulateShape(piece.map(p=>new THREE.Vector2(...p)),[])){const t=f.map(i=>piece[i]);grass.poly(t.map(([a,b]):V3=>[a,y(a,b),b]),t,{facing:[0,1,0],color:col});}}}
 // the walls: each run cut every wall.step m; outer faces both sides and the cope
 const W=BURIAL.wall;
 for(const line of BURIAL_WALLS)for(let i=0;i+1<line.length;i++){const a=line[i],b=line[i+1],len=Math.hypot(b[0]-a[0],b[1]-a[1]);if(len<.1)continue;const n=Math.max(1,Math.ceil(len/W.step)),u:Pt=[(b[0]-a[0])/len,(b[1]-a[1])/len];
  for(let k=0;k<n;k++){const p0:Pt=[a[0]+(b[0]-a[0])*k/n,a[1]+(b[1]-a[1])*k/n],p1:Pt=[a[0]+(b[0]-a[0])*(k+1)/n,a[1]+(b[1]-a[1])*(k+1)/n];
   if(!BURIAL_COPE.sloped){const c:Pt=[(p0[0]+p1[0])/2,(p0[1]+p1[1])/2],g=heightAt(...c);box(stone,c,u,len/n/2+.02,W.thick/2,g-.4,g+W.height,color,k===0||k===n-1);continue;} // a run's inner joints are shut in by the next piece
   const c0=stone.colors.length;slopedWall(stone,p0,p1,u,heightAt(...p0),heightAt(...p1),color,k===0,k===n-1);burialWallTone(stone,c0,heightAt);w44WallShade(stone,c0);}} // W44 C4: west faces darker (WAVERLEY_W44_WALL)
 // the stones
 let stones=0;const S=BURIAL.spacing,kinds:Record<string,number>={};const kind=(k:string)=>{kinds[k]=(kinds[k]??0)+1;};
 for(const [pi,plot] of BURIAL_PLOTS.entries()){const xs=plot.map(p=>p[0]),zs=plot.map(p=>p[1]);
  for(let gx=Math.floor(Math.min(...xs)/S);gx*S<Math.max(...xs);gx++)for(let gz=Math.floor(Math.min(...zs)/S);gz*S<Math.max(...zs);gz++){
   const r=(k:number)=>hash(gx,gz,k+pi*7),x=(gx+.2+.6*r(1))*S,z=(gz+.2+.6*r(2))*S;
   if(!pip(x,z,plot)||segDist(x,z,plot)<BURIAL.clear)continue;
   if(blocks.some(o=>pip(x,z,o)||segDist(x,z,o)<BURIAL.clear))continue;
   // W28 (the w21 cope test: a slab tablet stood in an inner wall's line): every stone kept BURIAL.clear m off the walls too
   if(BURIAL_WALLS.some(r=>r.some((a,i)=>{const b=r[i+1];if(!b)return false;const dx=b[0]-a[0],dz=b[1]-a[1],t=Math.max(0,Math.min(1,((x-a[0])*dx+(z-a[1])*dz)/(dx*dx+dz*dz||1)));return Math.hypot(x-a[0]-t*dx,z-a[1]-t*dz)<BURIAL.clear;})))continue;
   // W18 (BURIAL_STONES): the tone and tint by hash, the monument's kind by hash
   const B=BURIAL_STONES,lerp=(a:readonly number[],k:number)=>a[0]+(a[1]-a[0])*r(k),tint=B.tint[Math.floor(r(8)*B.tint.length)%B.tint.length],tone=lerp(B.tone,4);
   const t=(r(3)-.5)*2*BURIAL.turn,u:Pt=[Math.cos(t),Math.sin(t)],g=heightAt(x,z),c:Rgb=[color[0]*tone*tint[0],color[1]*tone*tint[1],color[2]*tone*tint[2]];
   const pyramid=(s:number,top:number,cap:number)=>{const v:Pt=[-u[1],u[0]],P=(su:number,sv:number):V3=>[x+u[0]*s*su+v[0]*s*sv,top,z+u[1]*s*su+v[1]*s*sv],tip:V3=[x,top+cap,z],k:[number,number][]=[[-1,-1],[1,-1],[1,1],[-1,1]];
    for(let i=0;i<4;i++){const p=k[i],q=k[(i+1)%4];stone.tri(P(...p),P(...q),tip,undefined,[u[0]*(p[0]+q[0])+v[0]*(p[1]+q[1]),.5,u[1]*(p[0]+q[0])+v[1]*(p[1]+q[1])]);}};
   if(r(5)<B.monument){const sort=r(9),M=BURIAL_MONUMENTS;
    if(sort<B.share.obelisk){
     // W27 (BURIAL_MONUMENTS.obelisk): a stepped plinth, the shaft tapering to `taper` of its foot, a small pyramidion
     const s=lerp(B.obelisk.side,6)/2,top=g+lerp(B.obelisk.tall,7),O=M.obelisk,p=s*O.plinth,ph=g+O.plinthH,t=s*O.taper;
     kind('obelisk');box(stone,[x,z],u,p,p,g-.3,ph,c);frustum(stone,[x,z],u,s,t,ph,top,c);pyramid(t,top,Math.min(B.obelisk.cap,t*O.cap));}
    else if(sort<B.share.obelisk+B.share.table){const T=B.table;kind('table');box(stone,[x,z],u,lerp(T.size[1],6)/2,lerp(T.size[0],7)/2,g-.3,g+lerp(T.height,10),c);}
    else if(r(12)<M.drumShare){
     // W27: a mausoleum drum, `drum.sides` sided, under a low cone
     kind('drum');const D=M.drum,rad=lerp(D.r,6),top=g+lerp(D.tall,7),ring=Array.from({length:D.sides},(_,k)=>{const a=t+k*2*Math.PI/D.sides;return [x+Math.cos(a)*rad,z+Math.sin(a)*rad] as Pt;});
     for(let k=0;k<D.sides;k++){const a=ring[k],b=ring[(k+1)%D.sides],len=Math.hypot(b[0]-a[0],b[1]-a[1]);
      stone.poly([[a[0],g-.3,a[1]],[b[0],g-.3,b[1]],[b[0],top,b[1]],[a[0],top,a[1]]],[[0,0],[len,0],[len,top-g],[0,top-g]],{facing:[(a[0]+b[0])/2-x,0,(a[1]+b[1])/2-z],color:c});
      stone.tri([a[0],top,a[1]],[b[0],top,b[1]],[x,top+D.cap,z],undefined,[(a[0]+b[0])/2-x,.5,(a[1]+b[1])/2-z]);}}
    else{
     // W27: a broad wall tablet; W28 (BURIAL_TABLET): a flat-topped slab, no gabled pediment
     const W=M.tablet,a=lerp(W.width,6)/2;
     kind('tablet');box(stone,[x,z],u,a,BURIAL_TABLET.depth/2,g-.3,g+lerp(BURIAL_TABLET.tall,7),c);}
   }else{const St=BURIAL.stone,w=(St.width[0]+(St.width[1]-St.width[0])*r(6))/2,h=St.height[0]+(St.height[1]-St.height[0])*r(7),k0=stone.positions.length;box(stone,[x,z],u,w,St.depth/2,g-.3,g+h,c);
    // a leaning stone: each vertex pushed back across the stone by its height over the ground times the lean
    if(r(10)<B.share.lean){const v:Pt=[-u[1],u[0]],sgn=r(11)<.5?-1:1;for(let i=k0;i<stone.positions.length;i+=3){const up=stone.positions[i+1]-g;stone.positions[i]+=v[0]*sgn*up*B.lean;stone.positions[i+2]+=v[1]*sgn*up*B.lean;}}}
   stones++;}}
 return {grass,stones,kinds};
}
/** W35 C6 (both city baselines, 27fa62cf: the burial ground's lawn, panorama x 30-540, y 485-600, "one flat saturated green"): rough cut grass,
 *  `sat` of its colour, part gone to straw (`dry`, over its luminance) on `cells` m noise, `tone` dark to light. ASSUMED. */
export const BURIAL_TURF={sat:.72,cells:[7,2.2,.8],dry:[1.12,1,.5],dryMix:.75,tone:[.68,1.3]} as const;
function burialTurf<M extends THREE.Material>(m:M):M{
 const before=m.onBeforeCompile,key=m.customProgramCacheKey(),B=BURIAL_TURF,f=(v:number)=>v.toFixed(3);
 m.onBeforeCompile=(sh,r)=>{before.call(m,sh,r);
  sh.vertexShader=sh.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 vTurfW;').replace('#include <begin_vertex>','#include <begin_vertex>\nvTurfW = ( modelMatrix * vec4( transformed, 1.0 ) ).xyz;');
  sh.fragmentShader=sh.fragmentShader.replace('#include <common>',`#include <common>
varying vec3 vTurfW;
float turfHash( vec2 p ) { p = fract( p * vec2( 0.3183099, 0.3678794 ) + 0.1 ); p *= 17.0; return fract( p.x * p.y * ( p.x + p.y ) ); }
float turfNoise( vec2 x ) { vec2 i = floor( x );
 vec2 f = fract( x );
 f = f * f * ( 3.0 - 2.0 * f );
 return mix( mix( turfHash( i ), turfHash( i + vec2( 1, 0 ) ), f.x ), mix( turfHash( i + vec2( 0, 1 ) ), turfHash( i + vec2( 1, 1 ) ), f.x ), f.y ); }`)
   .replace('#include <color_fragment>',`#include <color_fragment>
 { float turfA = turfNoise( vTurfW.xz / ${f(B.cells[0])} );
  float turfB = turfNoise( vTurfW.xz / ${f(B.cells[1])} + 5.3 );
  float turfC = turfNoise( vTurfW.xz / ${f(B.cells[2])} + 9.7 );
  float turfL = dot( diffuseColor.rgb, vec3( 0.2126, 0.7152, 0.0722 ) );
  vec3 turfG = mix( vec3( turfL ), diffuseColor.rgb, ${f(B.sat)} );
  turfG = mix( turfG, turfL * vec3( ${B.dry.map(f).join(', ')} ), ${f(B.dryMix)} * smoothstep( 0.3, 0.75, 0.6 * turfA + 0.4 * turfB ) );
  diffuseColor.rgb = turfG * mix( ${f(B.tone[0])}, ${f(B.tone[1])}, 0.35 * turfA + 0.35 * turfB + 0.3 * turfC ); }`);};
 m.customProgramCacheKey=()=>`${key}+burial-turf`;
 return m;
}
/** The grass material: the city's grass map, vertex-coloured. */
export function burialGrassMaterial():THREE.MeshLambertMaterial{const m=(cityMaterial('grass') as THREE.MeshLambertMaterial).clone();m.vertexColors=true;m.polygonOffset=true;m.polygonOffsetFactor=m.polygonOffsetUnits=-2;return burialTurf(m);}
