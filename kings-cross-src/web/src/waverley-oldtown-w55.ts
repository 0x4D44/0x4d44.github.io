// Wave 55, Old Town skyline and near roofs (C5; both b6eca342 city baselines, wv-calton-hill-panorama against R-wv3-c/-c2/-c3):
//  1. "The Old Town (x 0-510, y 375-490) similar pinkish-beige slabs, small repeated windows, a level crest". Each long mapped block there
//     was drawn as one box under one eave. It is now a row of tenements (OLD_TOWN_W55.blocks): the outline cut square to its street front
//     into lots 7-12 m wide, each its own plan, roof, stacks, window rhythm and stone, its gable to the street, and its own height, so
//     the crest steps and the ranks behind climb the ridge. Owner's ruling of 2026-12-29: the skyline is stepped to match the photos,
//     departing from the modelled (LiDAR) heights.
//  2. "Near roofs and chimneys (x 640-860, y 430-640) blank blocks, coarse, blotchy slate, no pots" (R-wv3-c2: pots, skylights, sash
//     detail): NEAR_W55.
// Every size and tone here is ASSUMED, by eye off R-wv3-c2/-c3, unless marked MEASURED.
import type {Pt} from '../../core/geo.ts';
import type {Batch,Rgb,V3} from './materials.ts';
import {chimney,rectangleOf,DORMER,DORMER_PANE} from './waverley-city-roofs.ts';

/** `blocks`: each cut block (MEASURED: a software id-buffer from the panorama's frozen eye) and the range [low, high] m its lots stand
 *  over its LiDAR height (pass 2: way/289766257 and the two behind it come down, they hid the Tron spire, wv-balmoral-east-end x 257-288, and stood
 *  a slab over wv-north-bridge-west x 1243-1279; way/827355660, the Bank under its dome, is not cut); the ranks in front mostly come down and the crest behind goes up. `lot`: a lot's width m. `least`: neighbours
 *  differ by this much at least, m. `tones`: a lot's stone (linear), soot to one cleaned front; `pitch`: a lot's roof slope
 *  (rise over run), its `rise` held inside these m; `hue` toward R-wv3-c3's grey-brown,
 *  a cleaned front (a tone of `cleaned` or more) the warmer (MEASURED on pass 1: the panorama's Old Town hue 31, saturation .18; the photo 22-25, .10). `broad`: one cut in `every` is left out, for a
 *  double-width hipped block (rise `share` of a gable's). `gable`: the attic window in a street gable. `stack`: a lot's stacks, `inset` m in from the gable, this share of
 *  the block stacks' breadth and height (pass 1: whole ones stood as blank towers over the gables, wv-north-bridge-west x 690-1150). */
export const OLD_TOWN_W55={pitch:[1,1.35] as const,rise:[3.5,7.5] as const,eye:[365,-301] as Pt,lot:[7.5,12] as const,least:1.6,minArea:45,
 blocks:{'way/294344731':[-7,3],'way/289728726':[-7,3],'way/70836441':[-6,3],'way/616305960':[-4,2],'way/694033136':[-3,3],'way/70955020':[-1,5],
  'way/42261851':[-1,7],'way/70881211':[0,6],'way/70881208':[0,6],'way/289766257':[-5,-1],'way/289766259':[-3,0],'way/289940593':[-2,2],
  'way/70870585':[1,6],'relation/1013995':[-3,6],'way/69907228':[0,6],'way/288813516':[-1,4],'way/288813522':[1,6]} as Readonly<Record<string,readonly [number,number]>>,
 tones:[.5,.92,.64,1.12,.56,.8,.7,.98],court:.82,hue:{soot:[.98,.96,1.11],clean:[1.01,.965,1]} as const,cleaned:.9,broad:{every:5,at:2,share:.55},stack:{across:.58,above:.65,inset:1.15}} as const;
const hash=(s:string):number=>{let h=2166136261;for(let i=0;i<s.length;i++)h=Math.imul(h^s.charCodeAt(i),16777619);h^=h>>>16;h=Math.imul(h,0x7feb352d);h^=h>>>15;h=Math.imul(h,0x846ca68b);return (h^h>>>16)>>>0;};
const rnd=(s:string)=>hash(s)%10007/10006;
const area=(r:readonly Pt[])=>{let a=0;r.forEach((p,i)=>{const q=r[(i+1)%r.length]!;a+=p[0]*q[1]-q[0]*p[1];});return a/2;};
/** The part of a ring on the side of the line n.p = o that n points to. */
const clip=(r:readonly Pt[],n:Pt,o:number):Pt[]=>{const out:Pt[]=[],sd=(p:Pt)=>p[0]*n[0]+p[1]*n[1]-o;
 r.forEach((p,i)=>{const q=r[(i+1)%r.length]!,a=sd(p),b=sd(q);if(a>=0)out.push([p[0],p[1]]);if(a*b<0){const t=a/(a-b);out.push([p[0]+(q[0]-p[0])*t,p[1]+(q[1]-p[1])*t]);}});
 return out.filter((p,i)=>{const q=out[(i+1)%out.length]!;return Math.hypot(q[0]-p[0],q[1]-p[1])>.05;});};
/** A lot's id is its block's, `~` and its number, so every tone, rhythm and stack drawn from an id is the lot's own. */
export const w55Block=(id:string):string=>id.split('~')[0]!;
/** `tags` draws a lot as a gabled tenement whatever its block was tagged, its ridge along its depth, so its gable stands to the street. */
export interface W55Lot {id:string;outer:Pt[];step:number;tags?:Record<string,string>;holes?:Pt[][]}
/** A listed block's lots along its street front (the side with the most wall toward the panorama's eye), or undefined. */
export function oldTownLotsW55(b:{id:string;outer:readonly Pt[];holes?:Pt[][]}):W55Lot[]|undefined{
 const S=OLD_TOWN_W55,range=S.blocks[b.id];if(!range)return undefined;
 let r=b.outer;const sg=area(r)>0?1:-1,c=r.reduce((s,p)=>[s[0]+p[0]/r.length,s[1]+p[1]/r.length] as Pt,[0,0] as Pt),el=Math.hypot(S.eye[0]-c[0],S.eye[1]-c[1]),to:Pt=[(S.eye[0]-c[0])/el,(S.eye[1]-c[1])/el];
 let best=0,d:Pt=[1,0];r.forEach((p,i)=>{const q=r[(i+1)%r.length]!,l=Math.hypot(q[0]-p[0],q[1]-p[1]);if(!l)return;const u:Pt=[(q[0]-p[0])/l,(q[1]-p[1])/l],w=l*(sg*u[1]*to[0]-sg*u[0]*to[1]);if(w>best){best=w;d=u;}});
 // a block round a court (the City Chambers): only its street range is cut; the rest stands behind it as mapped, with its court
 const back:W55Lot[]=[],holes=b.holes??[];if(holes.length){const o:Pt=[sg*d[1],-sg*d[0]],cut=Math.max(...holes.flat().map(p=>p[0]*o[0]+p[1]*o[1]))+.5,front=clip(r,o,cut),rest=clip(r,[-o[0],-o[1]],-cut);
  if(Math.abs(area(front))>=2*S.minArea){r=front;back.push({id:`${b.id}~r`,outer:rest,step:0,holes});}}
 const along=r.map(p=>p[0]*d[0]+p[1]*d[1]),s0=Math.min(...along),s1=Math.max(...along),n=Math.max(1,Math.round((s1-s0)/((S.lot[0]+S.lot[1])/2)));
 // the cuts: even, each moved up to a fifth of a lot
 const w=(s1-s0)/n,cuts=Array.from({length:n-1},(_,k)=>s0+w*(k+1+(rnd(`${b.id}#cut${k}`)-.5)*.4)).filter((_,k)=>n<4||k%S.broad.every!==S.broad.at);
 const lots:Pt[][]=[];let from=-Infinity;
 for(const to of [...cuts,Infinity]){let p:Pt[]=[...r];if(from>-Infinity)p=clip(p,d,from);if(to<Infinity)p=clip(p,[-d[0],-d[1]],-to);
  // a scrap too small for a house stays with the next lot
  if(p.length<3||Math.abs(area(p))<S.minArea){if(to<Infinity)continue;const f=cuts.length>1?cuts[cuts.length-2]!:-Infinity;if(lots.length){lots.pop();p=f>-Infinity?clip(r,d,f):[...r];}}
  lots.push(p);from=to;}
 // a double lot too deep for a hipped ridge would be one vast blank gable: it is two houses after all
 for(let i=lots.length-1;i>=0;i--){const p=lots[i]!,al=p.map(q=>q[0]*d[0]+q[1]*d[1]),a0=Math.min(...al),a1=Math.max(...al),R=rectangleOf(p);if(a1-a0<=1.45*w||R.L>R.W*1.12)continue;
  const m=(a0+a1)/2,x=clip(p,[-d[0],-d[1]],-m),y=clip(p,d,m);if(Math.min(Math.abs(area(x)),Math.abs(area(y)))>=S.minArea)lots.splice(i,1,x,y);}
 let prev=NaN;return [...lots.map((outer,k)=>{const span=range[1]-range[0];let t=rnd(`${b.id}#step${k}`)*span;if(Math.abs(t-prev)<S.least)t=prev+S.least<=span?prev+S.least:prev-S.least;prev=t;const W=rectangleOf(outer).W,P=S.pitch,al=outer.map(p=>p[0]*d[0]+p[1]*d[1]),broad=Math.max(...al)-Math.min(...al)>1.45*w,rise=Math.max(S.rise[0],Math.min(S.rise[1],W*(P[0]+(P[1]-P[0])*rnd(`${b.id}#pitch${k}`))*(broad?S.broad.share:1)));
  return {id:`${b.id}~${k}`,outer,step:range[0]+t,tags:{building:'tenement','roof:shape':broad?'hipped':'gabled','roof:height':rise.toFixed(2)}};}),...back];
}
/** A lot's stone multiplier (in place of the hashed clean or soot), or undefined off the lots. */
export const w55Tone=(id:string):[number,number,number]|undefined=>{const [b,k]=id.split('~');if(k===undefined)return undefined;const T=OLD_TOWN_W55,t=k==='r'?T.court:T.tones[(hash(b!)+Number(k))%T.tones.length]!;const h=t>=T.cleaned?T.hue.clean:T.hue.soot;return [t*h[0]!,t*h[1]!,t*h[2]!];};

interface LotPlan {at:(x:number,z:number)=>number;eave:number;top:number;frame?:{c:Pt;u:Pt;v:Pt;L:number;W:number;w:number;hipped:boolean}}
/** Where a lot's stack stands: on its ridge, `inset` m behind the gable (or on the hipped ridge's end), its foot in the slates, never on the
 *  gable's face; undefined where another already stands. */
export function lotStackW55(plan:LotPlan,at:{x:number;z:number},across:number,taken:{x:number;z:number}[]):{x:number;z:number;y:number;foot:number}|undefined{
 const f=plan.frame;if(!f)return undefined;const lim=f.hipped?Math.max(0,f.L-f.W-.3):Math.max(0,f.L-OLD_TOWN_W55.stack.inset),e=Math.max(-lim,Math.min(lim,(at.x-f.c[0])*f.u[0]+(at.z-f.c[1])*f.u[1]));
 const x=f.c[0]+f.u[0]*e,z=f.c[1]+f.u[1]*e;if(taken.some(q=>Math.hypot(q.x-x,q.z-z)<3))return undefined;taken.push({x,z});
 return {x,z,y:plan.top,foot:plan.top-across/2*(plan.top-plan.eave)/f.W-.4};
}
/** Pass 3 (landing scorer, p2: "gable stone finer than the wall below, a hard line at the eaves"; the widest gable "a broad blank triangle"):
 *  each gable is drawn with the walls, in the wall's own stone. A strip of it up to `strip` m wide shows only the stone between two windows of
 *  the map (`pier` map metres either side of a bay's edge, inside every far pitch of waverley-fabric-w41.ts), mirrored strip to strip so
 *  their edges meet, and carries the colour, storey scale, soot and top of the wall face under it. Its windows are the map's own, whole
 *  and full-size (a smaller one of `sizes` where the gable is low), in rows `row` m apart and `every` m along, `foot` m over the eave, each
 *  `clear` m inside the rake. ASSUMED after R-wv3-c3. */
export const GABLE_W55={strip:1.7,pier:.48,sizes:[1,.75,.6],row:3.1,every:2.5,foot:.45,clear:.3,out:.05} as const;
/** This lot's side wall is half behind its neighbour's roof, which cut its one window to a wedge (wv-roof-from-north-bridge x 57-64, y 276-282;
 *  scorer, p2 defect 1): it shows stone only. */
export const BLIND_W55={id:'way/69907228~0',face:1} as const;
export interface GableWallsW55 {/** The lot's first vertex in the batch. */from:number;lots:number[];ages:number[];attics:number[]}
/** The lot's gables, over the wall faces already in `b` from `w.from` (four vertices a face: foot, foot, top, top); every piece four vertices. */
export function lotGablesW55(b:Batch,w:GableWallsW55,plan:LotPlan,ring:readonly Pt[],map:readonly [number,number],glass:readonly number[]):void{
 const f=plan.frame;if(!f)return;const s=area(ring)>0?1:-1,G=GABLE_W55,P=b.positions,U=b.uvs,e=plan.eave,end=P.length/3;
 const under=(x:number,z:number):number=>{let best=w.from,bd=Infinity;for(let k=w.from;k<end;k+=4){const ax=P[k*3]!,az=P[k*3+2]!,dx=P[k*3+3]!-ax,dz=P[k*3+5]!-az,t=Math.max(0,Math.min(1,((x-ax)*dx+(z-az)*dz)/(dx*dx+dz*dz||1))),d=Math.hypot(x-ax-t*dx,z-az-t*dz);if(d<bd){bd=d;best=k;}}return best;};
 const quad=(pts:V3[],uv:[number,number][],n:Pt,k:number,windowed:boolean)=>{b.poly(pts,uv,{facing:[n[0],0,n[1]],color:[b.colors[k*3]!,b.colors[k*3+1]!,b.colors[k*3+2]!]});const q=(k-w.from)*3;
  for(let c=0;c<4;c++){w.lots.push(...(windowed?[1,1,1]:w.lots.slice(q,q+3)));w.ages.push(...(windowed?[1e4,0,0]:[U[k*2+5]!,w.ages[q+1]!,w.ages[q+2]!]));w.attics.push(0);}};
 ring.forEach((p,i)=>{const q=ring[(i+1)%ring.length]!,yp=plan.at(p[0],p[1]),yq=plan.at(q[0],q[1]),l=Math.hypot(q[0]-p[0],q[1]-p[1]);if(l<.01||Math.max(yp,yq)<e+.02)return;
  const n:Pt=[s*(q[1]-p[1])/l,-s*(q[0]-p[0])/l],k=under((p[0]+q[0])/2,(p[1]+q[1])/2),v0=U[k*2+5]!,vk=(v0-U[k*2+1]!)/(P[k*3+7]!-P[k*3+1]!),N=Math.max(1,Math.ceil(l/G.strip));
  const pt=(t:number,h:number):V3=>[p[0]+(q[0]-p[0])*t,e+h,p[1]+(q[1]-p[1])*t],rise=(t:number)=>Math.max(0,yp+(yq-yp)*t-e);
  for(let j=0;j<N;j++){const a=j/N,c=(j+1)/N,ha=rise(a),hc=rise(c),u=(t:number)=>((t-a)*N*2-1)*G.pier*(j%2?-1:1),at=(t:number,h:number):[V3,[number,number]]=>[pt(t,h),[u(t),v0+h*vk]];if(Math.max(ha,hc)<.005)continue;
   const m=(a+c)/2,hm=(ha+hc)/2,c4=ha<.005?[at(c,0),at(c,hc),at(m,hm),at(a,0)]:hc<.005?[at(a,0),at(c,0),at(m,hm),at(a,ha)]:[at(a,0),at(c,0),at(c,hc),at(a,ha)];
   quad(c4.map(x=>x[0]),c4.map(x=>x[1]),n,k,false);}});
 // windows round each gable's apex (a ring corner on the ridge line), in whole rows under the rake
 if(!f.hipped)ring.forEach((p,i)=>{if(plan.at(p[0],p[1])<plan.top-.05)return;const a=ring[(i+ring.length-1)%ring.length]!,q=ring[(i+1)%ring.length]!,la=Math.hypot(p[0]-a[0],p[1]-a[1]),lq=Math.hypot(q[0]-p[0],q[1]-p[1]);
  const t:Pt=[(q[0]-p[0])/lq,(q[1]-p[1])/lq],n:Pt=[s*t[1],-s*t[0]];if(Math.abs((p[0]-a[0])*t[1]-(p[1]-a[1])*t[0])>.05*la)return;
  const k=under(p[0]+t[0]*.05,p[1]+t[1]*.05),su=Math.abs(U[k*2+2]!-U[k*2]!)/Math.hypot(P[k*3+3]!-P[k*3]!,P[k*3+5]!-P[k*3+2]!),sv=(U[k*2+5]!-U[k*2+1]!)/(P[k*3+7]!-P[k*3+1]!),W=(glass[1]!-glass[0]!)*map[0]/Math.min(1.2,Math.max(.85,su)),H=(glass[3]!-glass[2]!)*map[1]/sv;
  const span=(y:number):[number,number]=>[-la*Math.max(0,1-(y-e)/(plan.top-e)),lq*Math.max(0,1-(y-e)/(plan.top-e))];
  let z=0;for(let r=0;r<3;r++){const y=e+G.foot+r*G.row,fits=G.sizes.findIndex((g,gi)=>{const [lo,hi]=span(y+H*g+G.clear);return gi>=z&&hi-lo>=W*g+2*G.clear;});if(fits<0)break;z=fits;
   const g=G.sizes[z]!,w2=W*g/2,[lo,hi]=span(y+H*g+G.clear),room=hi-lo-2*w2-2*G.clear,c=Math.floor(room/G.every)+1;
   for(let j=0;j<c;j++){const o=(lo+hi)/2+(j-(c-1)/2)*G.every,x0=j+r*5;
    const c4=([[-1,0],[1,0],[1,1],[-1,1]] as const).map(([d,h])=>[[p[0]+t[0]*(o+d*w2)+n[0]*G.out,y+h*H*g,p[1]+t[1]*(o+d*w2)+n[1]*G.out] as V3,[(x0+(d<0?glass[0]!:glass[1]!))*map[0],(r+(h?glass[3]!:glass[2]!))*map[1]] as [number,number]] as const);
    quad(c4.map(x=>x[0]),c4.map(x=>x[1]),n,k,true);}}});
}
/** The Bank on the Mound's dome (MEASURED id): copper green over the slates (R-wv3-c). */
export const BANK_DOME_W55={id:'way/827355661',tone:[.8,1.3,1.08]} as const;

/** The houses under Calton Hill (MEASURED ids and distances: 48-58 m from the panorama's eye). `slate`: their slates' map drawn this many
 *  times finer. `stack`: a stack this share of its thickness and length. `pot`, `cope`: m. `light`: a skylight m, its frame m, and spacing. */
export const NEAR_W55={ids:['way/320807239','way/82407381','way/320807243','way/320807242'],slate:2.2,
 cope:{out:.12,height:.2,tone:.72},pot:{can:.36,gap:.42,height:.85,tone:[1.2,1.02,.74] as const,vary:.15},
 light:{w:.85,h:1.25,frame:.11,up:.07,every:3.4,clear:1.4,glass:[.3,.35,.42] as const,rim:[.42,.43,.45] as const},
 sash:{bar:.1,out:.04,tone:[1.5,1.5,1.5] as const}} as const;
export const nearW55=(id:string):boolean=>(NEAR_W55.ids as readonly string[]).includes(id);
interface NearPlan {at:(x:number,z:number)=>number;eave:number;top:number;u:Pt;dormers?:readonly {x:number;z:number;y:number;n:Pt}[];frame?:{c:Pt;u:Pt;v:Pt;L:number;W:number;w:number;hipped:boolean}}
/** A near stack's cope and its row of separate cans (over `chimney`'s own box, its top at `top`). */
export function nearStackW55(b:Batch,id:string,at:{x:number;z:number},u:Pt,top:number,size:{along:number;across:number},color:Rgb):void{
 const N=NEAR_W55,C=N.cope,Q=N.pot,v:Pt=[-u[1],u[0]],n=Math.max(2,Math.floor((size.across-.1)/(Q.can+Q.gap))),y=top+C.height;
 chimney(b,{x:at.x,z:at.z,y},u,top-.03,[color[0]*C.tone,color[1]*C.tone,color[2]*C.tone],{along:size.along+2*C.out,across:size.across+2*C.out,above:0});
 for(let i=0;i<n;i++){const a=(size.across-.1)*((i+.5)/n-.5),k=1+(rnd(`${id}#w55pot${at.x.toFixed(1)}.${i}`)-.5)*2*Q.vary;
  chimney(b,{x:at.x+v[0]*a,z:at.z+v[1]*a,y},u,y-.03,[color[0]*Q.tone[0]*k,color[1]*Q.tone[1]*k,color[2]*Q.tone[2]*k],{along:Q.can,across:Q.can,above:Q.height*k});}
}
/** A near house's skylights on its slopes, clear of its dormers and stacks, and its dormers' white sashes. */
export function nearRoofW55(b:Batch,plan:NearPlan,stacks:readonly {x:number;z:number}[],inside:(p:Pt)=>boolean):number{
 const f=plan.frame,L=NEAR_W55.light,S=NEAR_W55.sash,before=b.triangles;
 for(const d of plan.dormers??[]){const t:Pt=[-d.n[1],d.n[0]],hw=DORMER.width/2,G=DORMER_PANE,foot=Math.max(...[-hw,hw].map(a=>plan.at(d.x+t[0]*a,d.z+t[1]*a))),y0=foot+G.sill,y1=Math.min(d.y+DORMER.height-.1,y0+G.height),k=G.out+S.out;
  const P=(a:number,y:number):V3=>[d.x+t[0]*a+d.n[0]*k,y,d.z+t[1]*a+d.n[1]*k],w=G.width/2,h=S.bar/2,ym=(y0+y1)/2;
  for(const [a0,a1,p,q] of [[-w-S.bar,w+S.bar,y0-S.bar,y0],[-w-S.bar,w+S.bar,y1,y1+S.bar*.8],[-w-S.bar,-w,y0,y1],[w,w+S.bar,y0,y1],[-w,w,ym-h,ym+h],[-h*.7,h*.7,y0,y1]] as const)
   b.poly([P(a0,p),P(a1,p),P(a1,q),P(a0,q)],undefined,{facing:[d.n[0],0,d.n[1]],color:[...S.tone]});}
 if(!f||f.W-f.w<2.4)return b.triangles-before;
 const n=Math.floor((2*f.L-2.4)/.4);
 for(const s of [-1,1])for(let i=0,last=-Infinity;i<n;i++){const e=((i+.5)/n-.5)*(2*f.L-2.4),m=s*(f.w+(f.W-f.w)*.46),at=(a:number,dd:number):Pt=>[f.c[0]+f.u[0]*(e+a)+f.v[0]*(m+dd),f.c[1]+f.u[1]*(e+a)+f.v[1]*(m+dd)],c=at(0,0);
  if((plan.dormers??[]).some(d=>Math.hypot(d.x-c[0],d.z-c[1])<L.clear)||stacks.some(q=>Math.hypot(q.x-c[0],q.z-c[1])<1.7))continue;
  if(e-last<L.every)continue;last=e;
  const quad=(w:number,h:number,up:number,color:Rgb)=>{const ps=[at(-w,-h),at(w,-h),at(w,h),at(-w,h)];if(!ps.every(inside))return;b.poly(ps.map(p=>[p[0],plan.at(p[0],p[1])+up,p[1]] as V3),undefined,{facing:[f.v[0]*s*.6,1,f.v[1]*s*.6],color});};
  quad(L.w/2+L.frame,L.h/2+L.frame,L.up,[...L.rim]);quad(L.w/2,L.h/2,L.up+.05,[...L.glass]);}
 return b.triangles-before;
}
