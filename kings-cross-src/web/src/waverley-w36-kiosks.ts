// Wave 36, S4 (station baselines 43b84808, both scorers): "kiosks and offices are boxes with printed fronts" (wv-roof-underside x 15-195,
// y 455-590; wv-platform-signal x 820-903, y 405-495; R-wv1-b's office "a long building with deep glazing: recessed glass, a lit interior
// with depth, fascia, plinth and corner posts"); "near decks are sparse: no hoardings, poster boards or cabinets"; and at night "pale
// smears under bench feet" (wv-platform-5-west x 1050-1110, y 585-605; wv-footbridge-p11 x 480-575, y 770-785).
//  - The kiosks' and offices' long sides are set back `recess` m behind corner posts (the kiosk's its shopfront piers), the painted
//    fronts on the set-back face, so each opening has real reveals; the office also gets a plinth under its glazing, with a sill, and a
//    head band over it with a soffit, flush with the fascia (R-wv1-b). The body keeps its ends and top; its long faces become the set-back
//    panel. Triangles: a kiosk +20, an office +36 (24 and 40
//    drawn here, less the body's two long faces).
//  - Poster cases and equipment cabinets (R-wv1-b: the grey sheet-metal cabinet by the office; R-wv1-b2: poster hoardings along the
//    platform) at the middle of every second span that has no bench, clear of every bench, kiosk, office, gateline, column, footbridge and
//    the frozen eyes (WAVERLEY_W24_FURNITURE.eyes), inside the band clear of the safety lines. 10 triangles each, in the fronts' draw.
//  - The smears: the platform lamps' pool decals are pulled 6 slope units toward the eye (streetlights.ts), which lays the pool over the
//    lowest few pixels of anything standing on the deck; the bench legs (near black, so the pool reads as a pale foot) are drawn in their
//    own draw after the decals (`WAVERLEY_W36_LEGS`), so they cover them. Day pixels unchanged (the decals are dark by day).
// Sizes and tones ASSUMED, read off R-wv1-b and R-wv1-b2 (no brand, no lettering).
import type {Pt} from '../../core/geo.ts';
import {Batch,rgb} from './materials.ts';
import type {Rgb,V3} from './materials.ts';
import {bandAt,worldPoint} from './furniture.ts';
import {WAVERLEY_LEVELS} from './waverley-mesh.ts';
import {WAVERLEY_FURNITURE} from './waverley-furniture.ts';
import type {WaverleyFurniturePlan} from './waverley-furniture.ts';
import {nearFootbridge,WAVERLEY_PAINT,WAVERLEY_STRUCTURE,WAVERLEY_W24_FURNITURE,WAVERLEY_W34_OFFICE} from './waverley-station-structure.ts';
import type {WaverleyStationPlan} from './waverley-station-structure.ts';

/** `kiosk`/`office`: how far the long sides stand back (`recess`, m) behind posts `post` m along at each end; the office's `plinth` [top,
 *  colour] under its glazing and `head` (the glazing's head, m) up to the fascia. The kiosk's posts are its shopfront piers
 *  (WAVERLEY_W12_KIOSK.pier; a literal, as this module and waverley-furniture.ts import each other). Fronts sit `front` m proud of the set-back face. */
export const WAVERLEY_W36_KIOSKS={kiosk:{recess:.25,post:.3},office:{recess:.35,post:.2,plinth:.75,plinthColor:0xa79f8e,head:2.4},front:.02,
 /** the reveals' and soffits' paint, as a share of the face's (the set-back reads as depth by its shade, not only its edge) */
 reveal:.68,soffit:.5,
 /** Poster case: `case` [width, height, depth] m, faces across the platform where the band fits it with `walk` m clear each side, else
  *  turned along the platform; cabinet `cabinet` [along, height, across] m. `every`: one in this many free spans, alternating the two. Each
 *  stands to one side of the band (a platform's wall side where it has one, else the two sides in turn), so the column line on the
 *  platform's middle does not hide it; none within `eye` m of a frozen platform eye (WAVERLEY_W24_FURNITURE.eyes). */
 case:[.95,2.05,.14] as const,
 /** the cases' frame and base paint (sRGB): a dark grey-green, lit like the kiosks (pass 3: the first frames, #22392c, rendered black;
  *  pass 3b, own k3 capture: #4a5650 rendered 33 and the base 27 by day, under the scorer's 35-50) */
 paint:{frame:'#586660',base:'#4c5852'},cabinet:[1.1,1.55,.55] as const,walk:1,every:1,clear:1.2,eye:8} as const;

/** The bench legs' draw: drawn among the transparent passes after the platform lamps' pool decals (streetlights.ts, renderOrder 4) and
 *  before their halos (5), opaque (opacity 1, depth written), so a leg covers the decal where it stands in front of the deck. */
export const WAVERLEY_W36_LEGS={name:'waverley-bench-legs',renderOrder:4.5} as const;
type Box={x:number;z:number;rotY:number;length:number};
/** The body's half-depth to its set-back face: the kiosk's or office's. */
export function w36SetBack(office:boolean):number{
 return office?WAVERLEY_STRUCTURE.buildingDepth/2-WAVERLEY_W36_KIOSKS.office.recess:WAVERLEY_FURNITURE.kioskDepth/2-WAVERLEY_W36_KIOSKS.kiosk.recess;
}
/** The set-back panels, corner posts and (office) plinth and head band of each kiosk and office: vertex colours, the fittings' draw. */
export function waverleyW36Depth(kiosks:readonly Box[],offices:readonly Box[]):Batch{
 const b=new Batch({colored:true,uv:false}),deck=WAVERLEY_LEVELS.platform,S=WAVERLEY_STRUCTURE,F=WAVERLEY_FURNITURE,T=WAVERLEY_W36_KIOSKS;
 const render=rgb(WAVERLEY_PAINT.render);
 for(const [list,office]of [[kiosks,false],[offices,true]] as const)for(const o of list){
  const along=o.rotY+Math.PI/2,ax=Math.cos(along),az=-Math.sin(along),L=o.length,D=office?S.buildingDepth:F.kioskDepth,R=office?T.office.recess:T.kiosk.recess,P=office?T.office.post:T.kiosk.post;
  const top=office?S.buildingHeight-WAVERLEY_W34_OFFICE.fasciaDepth:F.kioskHeight-.35,body=office?render:rgb(0xd8ccb2);
  const P3=(u:number,v:number,y:number):V3=>[o.x+ax*u-az*v,deck+y,o.z+az*u+ax*v];
  const quad=(a:V3,c:V3,d:V3,e:V3,facing:V3,color:Rgb)=>b.poly([a,c,d,e],undefined,{facing,color}),shade=(c:Rgb,k:number):Rgb=>[c[0]*k,c[1]*k,c[2]*k];
  for(const sg of [-1,1]){
   const out:V3=[-az*sg,0,ax*sg],back=sg*(D/2-R),face=sg*D/2;
   // the set-back panel between the posts, from the deck to the fascia
   quad(P3(-L/2+P,back,0),P3(L/2-P,back,0),P3(L/2-P,back,top),P3(-L/2+P,back,top),out,body);
   // each post: its face, and its reveal facing the opening
   for(const e of [-1,1]){const u0=e*L/2,u1=e*(L/2-P);
    quad(P3(u0,face,0),P3(u1,face,0),P3(u1,face,top),P3(u0,face,top),out,body);
    quad(P3(u1,back,0),P3(u1,face,0),P3(u1,face,top),P3(u1,back,top),[-ax*e,0,-az*e],shade(body,T.reveal));}
   if(office){
    // the plinth under the glazing (its sill on top, its west end), and the head band over the opening with its soffit, to the fascia's face
    const g0=-L/2+S.doorBay+.2,g1=L/2-P,pl=T.office.plinth,pc=rgb(T.office.plinthColor),h=T.office.head,ff=sg*(D/2+.03);
    quad(P3(g0,face,0),P3(g1,face,0),P3(g1,face,pl),P3(g0,face,pl),out,pc);
    quad(P3(g0,back,pl),P3(g1,back,pl),P3(g1,face,pl),P3(g0,face,pl),[0,1,0],pc);
    quad(P3(g0,back,0),P3(g0,face,0),P3(g0,face,pl),P3(g0,back,pl),[-ax,0,-az],shade(pc,T.reveal));
    quad(P3(-L/2+P,ff,h),P3(L/2-P,ff,h),P3(L/2-P,ff,top),P3(-L/2+P,ff,top),out,body);
    quad(P3(-L/2+P,back,h),P3(L/2-P,back,h),P3(L/2-P,ff,h),P3(-L/2+P,ff,h),[0,-1,0],shade(body,T.soffit));
   }else{
    // under the fascia: its soffit over the set-back, out to the fascia's face
    const ff=sg*(D/2+.02);quad(P3(-L/2,back,top),P3(L/2,back,top),P3(L/2,ff,top),P3(-L/2,ff,top),[0,-1,0],rgb(0x24493a));// wave 38: the fascia's green (WAVERLEY_FURNITURE_PAINT.fascia)
   }
  }
 }
 return b;
}

export type WaverleyW36Board={kind:'case'|'cabinet';x:number;z:number;rotY:number;ref:string;across:boolean};
/** Where the poster cases and cabinets stand (pure): the middle of every `every`-th span with no bench near, on its platform's band. */
export function waverleyW36Boards(plan:Pick<WaverleyStationPlan,'frames'|'lamps'|'columns'|'offices'>,fit:Pick<WaverleyFurniturePlan,'kiosks'|'gates'|'benches'>,benches:readonly {x:number;z:number}[],bridges:readonly (readonly Pt[])[]):WaverleyW36Board[]{
 const T=WAVERLEY_W36_KIOSKS,S=WAVERLEY_STRUCTURE,W=WAVERLEY_W24_FURNITURE,out:WaverleyW36Board[]=[];let n=0;
 const far=(p:Pt,q:{x:number;z:number},r:number)=>Math.hypot(p[0]-q.x,p[1]-q.z)>=r;
 const sized=[...fit.kiosks.map(k=>({x:k.x,z:k.z,r:k.length/2+T.clear+1})),...plan.offices.map(o=>({x:o.x,z:o.z,r:o.length/2+T.clear+1}))];
 for(const f of plan.frames){
  let free=0;
  const lamps=plan.lamps.filter(l=>l.ref===f.ref).map(l=>({l,t:l.x*f.axis[0]+l.z*f.axis[1]})).sort((a,b)=>a.t-b.t);
  for(const {l,t}of lamps){
   const p:Pt=[l.x,l.z];
   if(!benches.every(q=>far(p,q,S.benchLength/2+T.clear+1))||!sized.every(q=>far(p,q,q.r))||!fit.gates.every(q=>far(p,q,4)))continue;
   if(!plan.columns.every(c=>far(p,c,S.pedestalRadius+S.plinthOut+T.clear+.5))||W.eyes.some(e=>Math.hypot(e[0]-p[0],e[1]-p[1])<T.eye)||nearFootbridge(p,bridges))continue;
   const i=free++;if(i%T.every!==0)continue;
   const k=n++,kind=k%2===0?'case':'cabinet',wide=kind==='case'?bandAt(f,t,T.case[0]/2):null,across=!!wide&&wide.s1-wide.s0>=T.walk;
   const band=across?wide:bandAt(f,t,(kind==='case'?T.case[2]:T.cabinet[2])/2);if(!band)continue;
   // the wall side where the platform has one (R-wv1-b2's hoardings), else the sides in turn
   const hi=band.loTrack&&!band.hiTrack?false:band.hiTrack&&!band.loTrack?true:k%4<2,c=worldPoint(f,t,hi?band.s1:band.s0);
   out.push({kind,x:c[0],z:c[1],rotY:l.rotY,ref:f.ref,across});
  }
 }
 return out;
}
/** The cases and cabinets, on the fronts' atlas: `uv(cell)` gives a cell's (u0, v0, u1, v1). */
export function waverleyW36BoardBatch(boards:readonly WaverleyW36Board[],uv:(cell:'poster'|'poster2'|'cabinet'|'caseEdge'|'cabinetEdge')=>[number,number,number,number],into:Batch):void{
 const T=WAVERLEY_W36_KIOSKS,deck=WAVERLEY_LEVELS.platform;
 boards.forEach((o,i)=>{
  // local u along the box's long horizontal side, v across it; a case standing across the platform turns its faces down the platform
  const [w,h,d]=o.kind==='case'?T.case:T.cabinet,along=o.rotY+Math.PI/2+(o.across?Math.PI/2:0),ax=Math.cos(along),az=-Math.sin(along);
  const P=(u:number,v:number,y:number):V3=>[o.x+ax*u-az*v,deck+y,o.z+az*u+ax*v],[e0,f0,e1,f1]=uv(o.kind==='case'?'caseEdge':'cabinetEdge');
  const face=(a:V3,b:V3,c:V3,dd:V3,n:V3,r:[number,number,number,number])=>into.poly([a,b,c,dd],[[r[0],r[1]],[r[2],r[1]],[r[2],r[3]],[r[0],r[3]]],{facing:n});
  for(const sg of [-1,1]){
   const n:V3=[-az*sg,0,ax*sg],r=uv(o.kind==='case'?(i%4<2?'poster':'poster2'):'cabinet');
   // the big faces: the map's u runs to the viewer's right
   face(P(-sg*w/2,sg*d/2,0),P(sg*w/2,sg*d/2,0),P(sg*w/2,sg*d/2,h),P(-sg*w/2,sg*d/2,h),n,r);
   face(P(sg*w/2,-sg*d/2,0),P(sg*w/2,sg*d/2,0),P(sg*w/2,sg*d/2,h),P(sg*w/2,-sg*d/2,h),[ax*sg,0,az*sg],[e0,f0,e1,f1]);
  }
  face(P(-w/2,-d/2,h),P(w/2,-d/2,h),P(w/2,d/2,h),P(-w/2,d/2,h),[0,1,0],[e0,f0,e1,f1]);
 });
}
