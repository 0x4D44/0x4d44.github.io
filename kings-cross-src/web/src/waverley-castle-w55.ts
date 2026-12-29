// Waverley wave 55, the Castle itself (C1; C6 where it follows). Owner's ruling 2026-12-29: "the Castle may be reshaped and the Old Town
// skyline stepped to match the photos, departing from the modelled heights". All four city baselines at b6eca342: "pale cream boxes with
// plain roofs and small, even windows", "one low, fairly level band", from Calton Hill "a small lump". This module draws, into the city
// monuments' batch (one mesh, no new draw), tall stepped and angled batteries in front of the older curtains, the Half Moon Battery, the
// Palace with its flag tower, and the ranges as rubble houses with steep slates, crow-stepped gables, stacks and dormers. The OSM blocks
// they stand for (CASTLE_W55_IDS) are left out of the fabric. Positions follow OSM's outlines (SOURCED, ODbL) and the drawn ground
// (MEASURED, Node raycasts); every height, tone and detail is ASSUMED, after R-wv3-a, R-wv3-c and R-wv3-c2.
import type * as THREE from 'three';
import type {Pt} from '../../core/geo.ts';
import type {Terrain} from '../../core/terrain.ts';
import type {Batch,V3} from './materials.ts';
import {afterMark,W43_CASTLE} from './waverley-night-w43.ts';

type Rgb=[number,number,number];
type Ground=Pick<Terrain,'heightAt'>;

/** The OSM blocks this module redraws. */
export const CASTLE_W55_IDS:readonly string[]=['41299980','761574427','934552936','934552937','934552938','934552939','934552940','934552941',
 '934593229','934593230','934593231','934593232','934593233','934593234','934593235','1361820889','1361820890','1361820891',
 '934778546','934778547','305011960','53532866','934778550','934778551','934778552','934778553','934778554','1362947349','1362947350','467503846',
 '934778535','934778536','934778561','934778562','934778563','511343924','934778537','934778538','934778539','934778540','934778541','934778542','934778544','934778545',
].map(id=>`way/${id}`);

/** Vertex tones over the monuments' stone (linear). MEASURED (own capture c1 at .8: the battery luma 104 on rock at 69; R-wv3-a's shaded
 *  curtains 92-99 on rock at 98, its lit ones about 195): `wall` .8 to .53, so shade sits near the rock and lit faces over it. `wall` the batteries' rubble, `range` the ranges' (R-wv3-a: paler than the batteries,
 *  browner than the old cream), `dress` window margins, copings and crow steps, `slate`, `glass` (bluer than it is red: the night block
 *  finds a pane by that), `lit`: a face turned to the photograph's sun (west of north, `sun`, x z) against one turned away. */
export const CASTLE_W55_TONE={wall:[.53,.535,.5] as Rgb,range:[.98,.95,.86] as Rgb,dress:[1.42,1.37,1.25] as Rgb,coping:[.44,.44,.42] as Rgb,slate:[.3,.32,.36] as Rgb,
 glass:[.035,.045,.075] as Rgb,sun:[-.78,-.62] as const,lit:[.55,1.4] as const} as const;

/** The batteries' outer faces, east to west: `at` the coping's outer line (x, z), `top` the parapet walk's height (world y) over each length from
 *  its point to the next. Upper: the summit's works on 72-80 m ground; lower: the north works on the terrace's lip (ground 55-66 m), their
 *  feet behind the drawn rock ridge (CRAG_PLUG, whose face stands at z 298.6-299.3 there, MEASURED). */
export const CASTLE_W55_WORKS:readonly {at:readonly Pt[];top:readonly number[];turrets:readonly number[]}[]=[
 {at:[[-537,376],[-553.5,365],[-562.5,354.5],[-577,343.5],[-594,338],[-611,333],[-615.5,347],[-613,356]],top:[89,92.5,92.5,88.8,92.5,92.5,92.5],turrets:[2,5]},
 {at:[[-609.5,312],[-612,306.5],[-622.5,305.5],[-628,301.7],[-641,301],[-645,302.6],[-655,298],[-661,295.3],[-676,293.3],[-680,294.8],[-699,295],[-713,296.5],[-727,299.5],[-734,308],[-734,322]],top:[75.5,75.5,79.5,79.5,79.5,75.6,78.6,78.6,78.6,74.6,72.4,69.8,67.2,67.2],turrets:[3,8,12]},
];
export const CASTLE_W55_WALL={thick:1.4,batter:.07,sink:2.5,merlon:3.4,gap:1,height:1.05,depth:.6,cordon:1.5,turret:{r:1.55,sides:10,drum:3,over:1.7,corbel:1.9,cap:2.1}} as const;
/** The Half Moon Battery: a round drum before the Palace. */
export const CASTLE_W55_HALFMOON={at:[-547,391] as Pt,r:16,top:94,sides:28} as const;
/** The Palace: a flat, battlemented block with corner turrets and the flag tower. `y` the ground it stands on. */
export const CASTLE_W55_PALACE={at:[-553,419] as Pt,half:[9.5,18] as const,top:107,tower:{at:[-549,407] as Pt,r:3.8,top:116.5,pole:8}} as const;

/** The gabled ranges: `at` the plan's centre, `dir` along the ridge, `len` and `wid` m, `eaves` and `ridge` world y, windows on `rows` (sill
 *  heights under the eaves), stacks at shares of the ridge, dormers per side, crow-stepped gables, a projecting gabled `bay` on the north
 *  face (`s` m along from the centre, `w` wide, `out` m proud). */
export interface CastleRange {name:string;at:Pt;dir:Pt;len:number;wid:number;eaves:number;ridge:number;rows:readonly number[];stacks:readonly number[];dormers:number;bay?:{s:number;w:number;out:number;eaves:number;ridge:number}}
export const CASTLE_W55_RANGES:readonly CastleRange[]=[
 {name:'hospital',at:[-704,317.8],dir:[-35,4],len:35.5,wid:11,eaves:83.6,ridge:90.2,rows:[2.9,6.6],stacks:[-.97,-.42,.3,.97],dormers:5,bay:{s:-5.6,w:6.6,out:2.2,eaves:87.2,ridge:93.4}},
 {name:'hospital rear',at:[-699,355],dir:[-35,-5],len:35,wid:10,eaves:80,ridge:86.5,rows:[3],stacks:[-.95,0,.95],dormers:0},
 {name:'store',at:[-671.5,310.5],dir:[-9,14],len:17,wid:9.5,eaves:82.6,ridge:89.6,rows:[2.9,6.6],stacks:[.93],dormers:2},
 {name:'governor',at:[-664,362],dir:[-10,-24],len:27,wid:17,eaves:87,ridge:93,rows:[3,6.8],stacks:[-.96,-.3,.3,.96],dormers:0},
 {name:'barracks',at:[-668,403],dir:[33,55],len:62,wid:16,eaves:89,ridge:95.5,rows:[3,6.8],stacks:[-.97,-.6,-.2,.2,.6,.97],dormers:0},
 {name:'cart shed',at:[-624,355],dir:[-4,14],len:15,wid:8.5,eaves:87.4,ridge:93.6,rows:[2.9],stacks:[.92],dormers:1},
 {name:'tower house',at:[-577,371],dir:[-13,3],len:13,wid:9.5,eaves:98.6,ridge:106,rows:[2.9,6.6],stacks:[-.93,.93],dormers:0},
 {name:'war memorial',at:[-581,393],dir:[-36,5],len:38,wid:13,eaves:97,ridge:103.5,rows:[3.4],stacks:[],dormers:0,bay:{s:0,w:9,out:3,eaves:99.5,ridge:106}},
 {name:'great hall',at:[-577,435],dir:[-26,1],len:27,wid:13,eaves:95,ridge:102,rows:[3.4],stacks:[.6],dormers:0},
 {name:'queen anne',at:[-600,420],dir:[3,32],len:34,wid:12,eaves:94,ridge:100.5,rows:[3,6.6],stacks:[-.96,-.3,.3,.96],dormers:0},
];
/** `win` a window's glass, width and height, and its margin `m`; `pitch` along a wall; a crow step's run; a stack; a dormer. */
export const CASTLE_W55_HOUSE={win:[1.25,2.1] as const,margin:.3,pitch:3.9,step:1.05,stack:{w:1.5,l:2.5,over:2.6},dormer:{w:2.1,h:2.4,rise:1.5}} as const;

/** A face's tone by where it looks (CASTLE_W55_TONE.lit). */
export function castleW55Face(n:Pt,c:Rgb):Rgb{const T=CASTLE_W55_TONE,l=Math.hypot(n[0],n[1])||1,k=T.lit[0]+(T.lit[1]-T.lit[0])*(.5+.5*(n[0]*T.sun[0]+n[1]*T.sun[1])/l);return [c[0]*k,c[1]*k,c[2]*k];}
const times=(c:Rgb,k:number):Rgb=>[c[0]*k,c[1]*k,c[2]*k];

/** A box on the plan: centre c, axis u (unit), half lengths, y0 to y1, no underside. */
function block(b:Batch,c:Pt,u:Pt,hl:number,hw:number,y0:number,y1:number,color:Rgb,top:Rgb=color):void{
 const v:Pt=[-u[1],u[0]],P=(s:number,t:number):Pt=>[c[0]+u[0]*hl*s+v[0]*hw*t,c[1]+u[1]*hl*s+v[1]*hw*t],r=[P(-1,-1),P(1,-1),P(1,1),P(-1,1)];
 for(let i=0;i<4;i++){const p=r[i],q=r[(i+1)%4],n:Pt=[(p[0]+q[0])/2-c[0],(p[1]+q[1])/2-c[1]],w=Math.hypot(q[0]-p[0],q[1]-p[1]);
  b.poly([[p[0],y0,p[1]],[q[0],y0,q[1]],[q[0],y1,q[1]],[p[0],y1,p[1]]],[[0,y0],[w,y0],[w,y1],[0,y1]],{facing:[n[0],0,n[1]],color:castleW55Face(n,color)});}
 b.poly(r.map(p=>[p[0],y1,p[1]] as V3),r.map(p=>[p[0],p[1]] as [number,number]),{facing:[0,1,0],color:top});
}
/** Merlons along a-q with outward unit normal n, standing on y. */
function merlons(b:Batch,a:Pt,q:Pt,n:Pt,y:number,c:Rgb):void{
 const W=CASTLE_W55_WALL,l=Math.hypot(q[0]-a[0],q[1]-a[1]),u:Pt=[(q[0]-a[0])/l,(q[1]-a[1])/l],k=Math.max(1,Math.round((l+W.gap)/(W.merlon+W.gap))),step=(l+W.gap)/k,half=(step-W.gap)/2;
 for(let i=0;i<k;i++){const s=i*step+half;block(b,[a[0]+u[0]*s-n[0]*W.depth/2,a[1]+u[1]*s-n[1]*W.depth/2],u,half,W.depth/2,y,y+W.height,c);}
}
function ringOf(c:Pt,r:number,n:number):Pt[]{return Array.from({length:n},(_,i)=>{const a=i/n*Math.PI*2;return [c[0]+Math.cos(a)*r,c[1]+Math.sin(a)*r] as Pt;});}
/** A round shell's sides from radius r0 at y0 to r1 at y1. */
function drum(b:Batch,c:Pt,r0:number,r1:number,y0:number|((p:Pt)=>number),y1:number,n:number,color:Rgb):void{
 const A=ringOf(c,r0,n),B=ringOf(c,r1,n),foot=(p:Pt)=>typeof y0==='number'?y0:y0(p),w=2*Math.PI*Math.max(r0,r1)/n;
 for(let i=0;i<n;i++){const j=(i+1)%n,m:Pt=[(A[i][0]+A[j][0]+B[i][0]+B[j][0])/4-c[0],(A[i][1]+A[j][1]+B[i][1]+B[j][1])/4-c[1]],l=Math.hypot(...m)||1,ya=foot(A[i]),yq=foot(A[j]);
  if(r1<.01){b.poly([[A[i][0],ya,A[i][1]],[A[j][0],yq,A[j][1]],[c[0],y1,c[1]]],[[0,ya],[w,yq],[w/2,y1]],{facing:[m[0]/l,.3,m[1]/l],color:castleW55Face(m,color)});continue;}
  b.poly([[A[i][0],ya,A[i][1]],[A[j][0],yq,A[j][1]],[B[j][0],y1,B[j][1]],[B[i][0],y1,B[i][1]]],[[i*w,ya],[i*w+w,yq],[i*w+w,y1],[i*w,y1]],{facing:[m[0]/l,0,m[1]/l],color:castleW55Face(m,color)});}
}
/** A corbelled turret with a domed cap, its wall's walk at y. */
function turret(b:Batch,c:Pt,y:number):void{
 const T=CASTLE_W55_WALL.turret,C=CASTLE_W55_TONE,w=times(C.wall,1.1),top=y+T.over;
 drum(b,c,.35,T.r,y-T.drum-T.corbel,y-T.drum,T.sides,times(w,.7));drum(b,c,T.r,T.r,y-T.drum,top,T.sides,w);
 drum(b,c,T.r+.28,T.r+.28,top-.35,top,T.sides,C.coping);drum(b,c,T.r+.28,T.r*.72,top,top+T.cap*.5,T.sides,C.coping);drum(b,c,T.r*.72,.3,top+T.cap*.5,top+T.cap*.95,T.sides,C.coping);drum(b,c,.3,0,top+T.cap*.95,top+T.cap+.8,4,C.coping);
}
/** The outward side of a works' line: the lower ground's. The lines run east to west, so it is the north side. */
const outward=(a:Pt,q:Pt):Pt=>{const l=Math.hypot(q[0]-a[0],q[1]-a[1])||1;return [-(q[1]-a[1])/l,(q[0]-a[0])/l];};
function works(b:Batch,g:Ground):void{
 const W=CASTLE_W55_WALL,C=CASTLE_W55_TONE;
 for(const w of CASTLE_W55_WORKS){const N=w.at.slice(1).map((q,i)=>outward(w.at[i],q));
  // the mitre at each point, so battered faces meet in one arris
  const mitre=w.at.map((_,i):Pt=>{const p=N[Math.max(0,i-1)],q=N[Math.min(N.length-1,i)],k=1+p[0]*q[0]+p[1]*q[1];return [(p[0]+q[0])/k,(p[1]+q[1])/k];});
  const off=(i:number,d:number):Pt=>[w.at[i][0]+mitre[i][0]*d,w.at[i][1]+mitre[i][1]*d];
  // the batter is measured from one datum, the works' highest walk, so lengths of different heights share each arris with no slit between them
  const datum=Math.max(...w.top),lean=(y:number)=>(datum-y)*W.batter;
  for(let i=0;i<w.top.length;i++){const y=w.top[i],n=N[i],a=off(i,lean(y)),q=off(i+1,lean(y)),l=Math.hypot(q[0]-a[0],q[1]-a[1]),k=Math.max(1,Math.round(l/5));
   const at=(p:Pt,r:Pt,f:number):Pt=>[p[0]+(r[0]-p[0])*f,p[1]+(r[1]-p[1])*f];
   // each corner's foot is found from its own ground, so two lengths meeting there share it however their tops step
   const foot=(p:Pt,o:Pt)=>Math.min(g.heightAt(p[0],p[1]),g.heightAt(p[0]+o[0]*2.5,p[1]+o[1]*2.5))-W.sink;
   for(let j=0;j<k;j++){const f0=j/k,f1=(j+1)/k,c0=at(a,q,f0),c1=at(a,q,f1),m0=at(mitre[i],mitre[i+1],f0),m1=at(mitre[i],mitre[i+1],f1),y0=foot(c0,m0),y1=foot(c1,m1),d0=lean(y0)-lean(y),d1=lean(y1)-lean(y);
    const wash=(p:Pt,h:number)=>1+.1*Math.sin(p[0]*.31+p[1]*.17+h),lo=castleW55Face(n,C.wall),hi=times(lo,.8),shade=castleW55Face(n,C.coping);
    b.poly([[c0[0]+m0[0]*d0,y0,c0[1]+m0[1]*d0],[c1[0]+m1[0]*d1,y1,c1[1]+m1[1]*d1],[c1[0],y,c1[1]],[c0[0],y,c0[1]]],[[l*f0,y0],[l*f1,y1],[l*f1,y],[l*f0,y]],{facing:[n[0],0,n[1]],colors:[times(lo,wash(c0,0)),times(lo,wash(c1,0)),times(hi,wash(c1,2)),times(hi,wash(c0,2))]});
    // the cordon, a dark string under the parapet
    if(j===0){const o=lean(y)+.32,s0=off(i,o),s1=off(i+1,o),yc=y-W.cordon;b.poly([[s0[0],yc-.45,s0[1]],[s1[0],yc-.45,s1[1]],[s1[0],yc,s1[1]],[s0[0],yc,s0[1]]],undefined,{facing:[n[0],0,n[1]],color:times(shade,.8)});
     b.poly([[s0[0],yc,s0[1]],[s1[0],yc,s1[1]],[q[0],yc+.2,q[1]],[a[0],yc+.2,a[1]]],undefined,{facing:[n[0],1,n[1]],color:shade});}}
   // the walk and the inner face down to the ground behind
   const ia=off(i,-W.thick),iq=off(i+1,-W.thick),yi=Math.min(g.heightAt(ia[0],ia[1]),g.heightAt(iq[0],iq[1]))-W.sink;
   b.poly([[a[0],y,a[1]],[q[0],y,q[1]],[iq[0],y,iq[1]],[ia[0],y,ia[1]]],undefined,{facing:[0,1,0],color:C.coping});
   b.poly([[ia[0],yi,ia[1]],[iq[0],yi,iq[1]],[iq[0],y,iq[1]],[ia[0],y,ia[1]]],[[0,yi],[l,yi],[l,y],[0,y]],{facing:[-n[0],0,-n[1]],color:castleW55Face([-n[0],-n[1]],C.wall)});
   merlons(b,a,q,n,y,times(C.wall,.86));
   // where the tops step or the line ends, the taller length's end face
   for(const [e,next,s] of [[i,w.top[i-1],-1],[i+1,w.top[i+1],1]] as const){const h=next??-Infinity;if(h>=y)continue;const o=off(e,lean(y)),r=off(e,-W.thick),u:Pt=[(q[0]-a[0])/l*s,(q[1]-a[1])/l*s],yb=next??g.heightAt(o[0],o[1])-W.sink,p=off(e,lean(yb));
    b.poly([[p[0],yb,p[1]],[r[0],yb,r[1]],[r[0],y,r[1]],[o[0],y,o[1]]],[[0,yb],[W.thick,yb],[W.thick,y],[0,y]],{facing:[u[0],0,u[1]],color:castleW55Face(u,C.wall)});}
  }
  for(const i of w.turrets){const y=Math.max(w.top[i-1],w.top[i]);turret(b,off(i,lean(y)+W.turret.r*.45),y);}
 }
}
function halfMoon(b:Batch,g:Ground):void{
 const H=CASTLE_W55_HALFMOON,W=CASTLE_W55_WALL,C=CASTLE_W55_TONE,R=ringOf(H.at,H.r,H.sides);
 drum(b,H.at,H.r+1.8,H.r,p=>g.heightAt(p[0],p[1])-W.sink,H.top,H.sides,C.wall);drum(b,H.at,H.r+.25,H.r+.25,H.top-2.1,H.top-1.6,H.sides,times(C.coping,.8));
 b.poly(R.map(p=>[p[0],H.top,p[1]] as V3),undefined,{facing:[0,1,0],color:C.coping});
 for(let i=0;i<R.length;i++){const p=R[i],q=R[(i+1)%R.length],n:Pt=[(p[0]+q[0])/2-H.at[0],(p[1]+q[1])/2-H.at[1]],l=Math.hypot(...n),u:Pt=[(q[0]-p[0]),(q[1]-p[1])],w=Math.hypot(...u);
  block(b,[H.at[0]+n[0]*(1-.3/l),H.at[1]+n[1]*(1-.3/l)],[u[0]/w,u[1]/w],w*.33,.3,H.top,H.top+W.height,times(C.wall,.86));}
}
/** A window on a wall: its margin, then its glass over it (cx, cz the wall's face point, u along, n out). */
function pane(b:Batch,c:Pt,u:Pt,n:Pt,y0:number,w:number,h:number):void{
 const M=CASTLE_W55_HOUSE.margin,quad=(e:number,d:number,color:Rgb)=>{const p=(s:number,y:number):V3=>[c[0]+u[0]*s*(w/2+e)+n[0]*d,y,c[1]+u[1]*s*(w/2+e)+n[1]*d];b.poly([p(-1,y0-e),p(1,y0-e),p(1,y0+h+e),p(-1,y0+h+e)],[[0,y0],[w,y0],[w,y0+h],[0,y0+h]],{facing:[n[0],0,n[1]],color});};
 quad(M,.06,castleW55Face(n,CASTLE_W55_TONE.dress));quad(0,.14,CASTLE_W55_TONE.glass);
}
/** A gable's crow steps: blocks along each skew, from the eaves to a cap at the ridge; `c` the gable's foot centre, v across, d in from its face. */
function crowSteps(b:Batch,c:Pt,v:Pt,d:Pt,hw:number,eaves:number,ridge:number,color:Rgb):void{
 const k=Math.max(3,Math.round(hw/CASTLE_W55_HOUSE.step)),run=hw/k,rise=(ridge-eaves)/k;
 for(const s of [1,-1])for(let i=0;i<k;i++){const t=(hw-run*(i+.5))*s;block(b,[c[0]+v[0]*t+d[0]*.3,c[1]+v[1]*t+d[1]*.3],v,run/2+.02,.42,eaves+rise*i-.5,eaves+rise*(i+1)+.3,color);}
}
function stack(b:Batch,c:Pt,u:Pt,y0:number,y1:number):void{
 const S=CASTLE_W55_HOUSE.stack,C=CASTLE_W55_TONE;block(b,c,[-u[1],u[0]],S.l/2,S.w/2,y0,y1,times(C.range,.8));block(b,c,[-u[1],u[0]],S.l/2+.2,S.w/2+.2,y1-.35,y1,C.coping);
 for(const s of [-.6,0,.6])block(b,[c[0]-u[1]*s*S.l*.55,c[1]+u[0]*s*S.l*.55],u,.24,.24,y1,y1+.8,[.75,.6,.48]);
}
/** One gabled range (CastleRange). */
function range(b:Batch,g:Ground,R:CastleRange):void{
 const H=CASTLE_W55_HOUSE,C=CASTLE_W55_TONE,l=Math.hypot(...R.dir),u:Pt=[R.dir[0]/l,R.dir[1]/l],hl=R.len/2,hw=R.wid/2;
 // v: across, to the north (the castle view's side)
 const v:Pt=u[0]<=0?[-u[1],u[0]]:[u[1],-u[0]],P=(s:number,t:number):Pt=>[R.at[0]+u[0]*s+v[0]*t,R.at[1]+u[1]*s+v[1]*t];
 const lo=Math.min(...[-1,0,1].flatMap(s=>[-1,1].map(t=>{const p=P(s*hl,t*hw);return g.heightAt(p[0],p[1]);})))-1;
 const wall=(p:Pt,q:Pt,n:Pt,y0:number,y1:number)=>{const w=Math.hypot(q[0]-p[0],q[1]-p[1]);b.poly([[p[0],y0,p[1]],[q[0],y0,q[1]],[q[0],y1,q[1]],[p[0],y1,p[1]]],[[0,y0],[w,y0],[w,y1],[0,y1]],{facing:[n[0],0,n[1]],color:castleW55Face(n,C.range)});};
 const slope=(p:Pt,q:Pt,r:Pt,s:Pt,y0:number,y1:number,n:Pt)=>b.poly([[p[0],y0,p[1]],[q[0],y0,q[1]],[r[0],y1,r[1]],[s[0],y1,s[1]]],[[0,0],[R.len,0],[R.len,8],[0,8]],{facing:[n[0],1,n[1]],color:C.slate});
 const gable=(c:Pt,across:Pt,n:Pt,h:number,y0:number,eaves:number,ridge:number)=>{const p:Pt=[c[0]-across[0]*h,c[1]-across[1]*h],q:Pt=[c[0]+across[0]*h,c[1]+across[1]*h];wall(p,q,n,y0,eaves);
  b.poly([[p[0],eaves,p[1]],[q[0],eaves,q[1]],[c[0],ridge,c[1]]],[[0,eaves],[2*h,eaves],[h,ridge]],{facing:[n[0],0,n[1]],color:castleW55Face(n,C.range)});crowSteps(b,c,across,[-n[0],-n[1]],h,eaves,ridge,times(C.range,.95));};
 const [W,Hh]=H.win,seen=(y:number)=>y>lo+1.6;
 for(const t of [1,-1]){const n:Pt=[v[0]*t,v[1]*t];wall(P(-hl,hw*t),P(hl,hw*t),n,lo,R.eaves);
  slope(P(-hl+.3,(hw+.35)*t),P(hl-.3,(hw+.35)*t),P(hl-.3,0),P(-hl+.3,0),R.eaves-.35,R.ridge,n);
  // the eaves course, in shadow
  {const p=P(-hl,(hw+.3)*t),q=P(hl,(hw+.3)*t);b.poly([[p[0],R.eaves-.85,p[1]],[q[0],R.eaves-.85,q[1]],[q[0],R.eaves-.3,q[1]],[p[0],R.eaves-.3,p[1]]],undefined,{facing:[n[0],0,n[1]],color:times(C.coping,.75)});}
  const k=Math.max(2,Math.floor((R.len-2)/H.pitch));
  for(let i=0;i<k;i++){const s=(i+.5)*(R.len-2)/k-hl+1;if(t===1&&R.bay&&Math.abs(s-R.bay.s)<R.bay.w/2+.9)continue;
   R.rows.forEach((d,r)=>{const y=R.eaves-.6-d;if(seen(y))pane(b,P(s,hw*t),u,n,y,W*(r?1:.95),r?Hh*1.1:Hh);});}
  for(let i=0;i<R.dormers;i++){const s=(i+.5)*(R.len-3)/R.dormers-hl+1.5;if(t===1&&R.bay&&Math.abs(s-R.bay.s)<R.bay.w/2+1.4)continue;
   // a wallhead dormer: a stone front carried up through the eaves under its own gablet
   const D=H.dormer,f=P(s,(hw+.12)*t),y0=R.eaves-.9,y1=R.eaves+D.h-.5,back=(y:number)=>P(s,Math.max(0,hw*(1-(y-R.eaves)/(R.ridge-R.eaves)))*t),bk=back(y1),bt=back(y1+D.rise),e=(p:Pt,k:number):Pt=>[p[0]+u[0]*k*D.w/2,p[1]+u[1]*k*D.w/2],L=e(f,-1),Q=e(f,1);
   b.poly([[L[0],y0,L[1]],[Q[0],y0,Q[1]],[Q[0],y1,Q[1]],[f[0],y1+D.rise,f[1]],[L[0],y1,L[1]]],[[0,y0],[D.w,y0],[D.w,y1],[D.w/2,y1+D.rise],[0,y1]],{facing:[n[0],0,n[1]],color:castleW55Face(n,times(C.range,1.08))});
   for(const k of [-1,1]){const p=e(f,k),r=e(bk,k),z=e(P(s,hw*t),k);b.poly([[p[0],y0,p[1]],[z[0],y0,z[1]],[r[0],y1,r[1]],[p[0],y1,p[1]]],undefined,{facing:[u[0]*k,0,u[1]*k],color:castleW55Face([u[0]*k,u[1]*k],C.range)});
    b.poly([[p[0],y1,p[1]],[f[0],y1+D.rise,f[1]],[bt[0],y1+D.rise,bt[1]],[r[0],y1,r[1]]],undefined,{facing:[u[0]*k,1,u[1]*k],color:times(C.slate,.9)});}
   pane(b,f,u,n,R.eaves-.45,1.05,1.75);}
 }
 for(const s of [1,-1]){const c=P(hl*s,0),n:Pt=[u[0]*s,u[1]*s];gable(c,v,n,hw,lo,R.eaves,R.ridge);
  for(const d of R.rows)for(const t of hw>5.5?[-.5,0,.5]:[-.42,.42]){const y=R.eaves-.6-d;if(seen(y))pane(b,P(hl*s,hw*t),v,n,y,W,Hh);}
  pane(b,c,v,n,R.eaves+.7,1.1,1.8);}
 if(R.bay){const B=R.bay,f=P(B.s,hw+B.out),lb=Math.min(lo,g.heightAt(f[0],f[1])-1),h=B.w/2;gable(f,u,v,h,lb,B.eaves,B.ridge);
  for(const k of [-1,1]){const n:Pt=[u[0]*k,u[1]*k];wall(P(B.s+h*k,hw+B.out),P(B.s+h*k,0),n,lb,B.eaves);
   const p=P(B.s+(h+.2)*k,hw+B.out-.3),q=P(B.s+(h+.2)*k,-hw*.2),r=P(B.s,-hw*.2),z=P(B.s,hw+B.out-.3);b.poly([[p[0],B.eaves-.2,p[1]],[q[0],B.eaves-.2,q[1]],[r[0],B.ridge,r[1]],[z[0],B.ridge,z[1]]],[[0,0],[6,0],[6,5],[0,5]],{facing:[n[0],1,n[1]],color:C.slate});}
  // its back closes the roof where it stands over the range's own ridge
  {const p=P(B.s-h,-hw*.2),q=P(B.s+h,-hw*.2),r=P(B.s,-hw*.2);b.poly([[p[0],R.eaves,p[1]],[q[0],R.eaves,q[1]],[q[0],B.eaves,q[1]],[r[0],B.ridge,r[1]],[p[0],B.eaves,p[1]]],undefined,{facing:[-v[0],0,-v[1]],color:castleW55Face([-v[0],-v[1]],C.range)});}
  for(const k of [-1,1])for(const y of [B.eaves-3.1,B.eaves-6.9])if(y>lb+1)pane(b,P(B.s+k*h*.42,hw+B.out),u,v,y,W,2.5);
  pane(b,f,u,v,B.eaves+.9,1.15,2.1);}
 for(const s of R.stacks)stack(b,P(s*(hl-.9),0),u,R.ridge-1.6,R.ridge+H.stack.over);
}
function palace(b:Batch,g:Ground):void{
 const P=CASTLE_W55_PALACE,C=CASTLE_W55_TONE,[hx,hz]=P.half,[x,z]=P.at,r:Pt[]=[[x-hx,z-hz],[x+hx,z-hz],[x+hx,z+hz],[x-hx,z+hz]],lo=Math.min(...r.map(p=>g.heightAt(p[0],p[1])))-1.5;
 for(let i=0;i<4;i++){const p=r[i],q=r[(i+1)%4],w=Math.hypot(q[0]-p[0],q[1]-p[1]),u:Pt=[(q[0]-p[0])/w,(q[1]-p[1])/w],n:Pt=[u[1],-u[0]];
  b.poly([[p[0],lo,p[1]],[q[0],lo,q[1]],[q[0],P.top,q[1]],[p[0],P.top,p[1]]],[[0,lo],[w,lo],[w,P.top],[0,P.top]],{facing:[n[0],0,n[1]],color:castleW55Face(n,times(C.range,.9))});
  {const s=(k:Pt):Pt=>[k[0]+n[0]*.25,k[1]+n[1]*.25],a=s(p),d=s(q);b.poly([[a[0],P.top-1.7,a[1]],[d[0],P.top-1.7,d[1]],[d[0],P.top-1.1,d[1]],[a[0],P.top-1.1,a[1]]],undefined,{facing:[n[0],0,n[1]],color:C.coping});}
  merlons(b,p,q,n,P.top,times(C.range,.85));
  const k=Math.floor(w/6);for(let j=0;j<k;j++)for(const y of [P.top-5.6,P.top-12]){const s=(j+.5)*w/k;pane(b,[p[0]+u[0]*s,p[1]+u[1]*s],u,n,y,1.9,3.2);}
  turret(b,p,P.top+.6);}
 b.poly(r.map(p=>[p[0],P.top-.02,p[1]] as V3),undefined,{facing:[0,1,0],color:C.slate});
 const T=P.tower,ring=ringOf(T.at,T.r+.35,8);drum(b,T.at,T.r,T.r,P.top-1,T.top,8,times(C.range,.95));drum(b,T.at,T.r,T.r+.35,T.top-1.4,T.top-.7,8,C.coping);drum(b,T.at,T.r+.35,T.r+.35,T.top-.7,T.top,8,C.range);
 b.poly(ring.map(p=>[p[0],T.top,p[1]] as V3),undefined,{facing:[0,1,0],color:C.coping});
 ring.forEach((p,i)=>{const q=ring[(i+1)%8],m:Pt=[(p[0]+q[0])/2,(p[1]+q[1])/2],w=Math.hypot(q[0]-p[0],q[1]-p[1]),u:Pt=[(q[0]-p[0])/w,(q[1]-p[1])/w];block(b,[m[0]+(T.at[0]-m[0])*.08,m[1]+(T.at[1]-m[1])*.08],u,w*.32,.3,T.top,T.top+1.3,times(C.range,.85));
  const a:Pt=[T.at[0]+(m[0]-T.at[0])*T.r/(T.r+.35),T.at[1]+(m[1]-T.at[1])*T.r/(T.r+.35)];pane(b,a,u,[(m[0]-T.at[0])/Math.hypot(m[0]-T.at[0],m[1]-T.at[1]),(m[1]-T.at[1])/Math.hypot(m[0]-T.at[0],m[1]-T.at[1])],T.top-5.2,1,2.4);});
 block(b,T.at,[1,0],.14,.14,T.top,T.top+T.pole,[.9,.9,.9]);
}
/** The whole Castle into the monuments' batch; only over the real terrain (`rock`: the crag is drawn, not a test stub's flat ground). */
export function castleW55(b:Batch,g:Ground,rock:boolean):void{if(!rock)return;works(b,g);halfMoon(b,g);palace(b,g);for(const r of CASTLE_W55_RANGES)range(b,g,r);}

/** Night (no reference photos): `share` of the new ranges' rooms lit, warm, `gain`; dimmed from afar as wave 45's (W45_RANGES.far). */
export const CASTLE_W55_NIGHT={share:.34,gain:.42,warm:[1,.5,.2],far:[500,1300,.3]} as const;
export function castleW55NightGlsl():string{
 const N=CASTLE_W55_NIGHT,b=W43_CASTLE.box,f=(v:number)=>v.toFixed(3);
 return `
// w55-castle-panes-begin
#ifdef USE_COLOR
if ( uStationLampLevel > 0.0 && vColor.b > 1.8 * vColor.r && vColor.b < 0.1 && vStationLampWorld.x > ${f(b[0])} && vStationLampWorld.x < ${f(b[1])} && vStationLampWorld.z > ${f(b[2])} && vStationLampWorld.z < ${f(b[3])} ) {
  vec3 w55C = floor( vStationLampWorld / vec3( 3.9, 3.7, 3.9 ) );
  float w55H = fract( sin( dot( w55C, vec3( 12.9898, 78.233, 37.719 ) ) ) * 43758.5453 );
  totalEmissiveRadiance += uStationLampLevel * step( w55H, ${f(N.share)} ) * ${f(N.gain)} * ( 0.55 + 0.45 * fract( w55H * 17.31 ) ) * mix( 1.0, ${f(N.far[2])}, smoothstep( ${f(N.far[0])}, ${f(N.far[1])}, length( vViewPosition ) ) ) * vec3( ${N.warm.map(f).join(', ')} );
}
#endif
// w55-castle-panes-end`;}
export function nightW55Castle(scene:THREE.Object3D,hasNight:()=>boolean,nightPrograms:THREE.Material[],undo:(()=>void)[]):void{
 const m=(scene.getObjectByName('waverley-city-monuments') as THREE.Mesh|undefined)?.material as THREE.Material|undefined;if(!m||Array.isArray(m))return;
 const before=m.onBeforeCompile,key=m.customProgramCacheKey;
 m.onBeforeCompile=(sh,r)=>{before.call(m,sh,r);if(hasNight())sh.fragmentShader=afterMark(sh.fragmentShader,'// w45-castle-wall-end',castleW55NightGlsl());};
 m.customProgramCacheKey=()=>key.call(m)+(hasNight()?'-w55-castle':'');nightPrograms.push(m);m.needsUpdate=true;
 undo.push(()=>{m.onBeforeCompile=before;m.customProgramCacheKey=key;m.needsUpdate=true;});
}
