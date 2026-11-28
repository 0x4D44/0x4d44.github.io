// W1 station: the central block (OSM way/225997712, the one hole in the roof relation/240040), which holds the booking hall and offices of
// 1896-1900. The footprint is OSM (ODbL). HES LB30270 (SOURCED): "3-storey, rectangular-plan, flat-roofed" with a "central well lighting the
// booking hall". OSM tags building:levels=2 (the data's 6 m); the HES storey count wins, at ASSUMED storey heights of 4.2 / 3.6 / 3.2 m
// (11 m to the roof, about the shed's ridge in R-wv1-a, so the block closes the roof's hole and needs no valance). The elevation is read
// off R-wv1-b3 (the block's sandstone flank by the cab road: a dark plinth, pilasters, a moulded cornice) and R-wv1-a3 (rows of windows
// seen from the Scott Monument, a balustraded roof line). Bay width, window sizes, plinth and cornice depths are ASSUMED, scaled from
// those photographs. The booking hall and its dome are waverley-booking-hall.ts; the block's flat roof leaves their well open for the
// hall's glazed lantern.
import type {Pt} from '../../core/geo.ts';
import type {WaverleyArea} from '../../core/waverley-data.ts';
import {Batch,rgb} from './materials.ts';
import type {Rgb,V3} from './materials.ts';
import {cleanRing,fillSurface} from './waverley-mesh.ts';

export const WAVERLEY_CENTRAL_BLOCK_ID='way/225997712';
export const WAVERLEY_BLOCK={
 /** Bays of about 4.2 m, pilaster to pilaster (ASSUMED, R-wv1-b3). Pilasters 0.6 m wide, 0.3 m proud (R-wv1-b3 shows them casting a
  *  clear shadow; depth ASSUMED). */
 bay:4.2,pilasterWidth:.6,pilasterDepth:.3,
 /** Plinth to 0.9 m, 0.08 m proud; a string course at each floor line, 0.2 m high, 0.1 m proud (ASSUMED, R-wv1-b3). Three storeys
  *  (HES LB30270, SOURCED) of 4.2, 3.6 and 3.2 m (ASSUMED): the ground floor's booking hall rises through the first. */
 plinth:.9,plinthDepth:.08,storeys:[4.2,3.6,3.2],stringHeight:.2,stringDepth:.1,
 /** Cornice: the top 0.45 m, 0.3 m proud (ASSUMED, R-wv1-b3). */
 cornice:.45,corniceDepth:.3,
 /** Windows 1.4 m wide; per storey (ground, first, second) 2.4, 2.1 and 1.7 m tall, sills 0.95 m (just over the plinth), 0.5 and
  *  0.45 m over the floor line; every third ground-floor bay a door 1.4 x 3.0 m (ASSUMED, R-wv1-a3: taller windows low, a short attic row). */
 windowWidth:1.4,windowHeights:[2.4,2.1,1.7],sills:[.95,.5,.45],doorHeight:3,doorEvery:3,
 /** A window stands this far off its wall, a door clear of the plinth in front of it; the material's polygon offset does the rest (materials.ts `sash`). */
 windowLift:.03,doorLift:.1,
 /** The balustraded parapet over the cornice (R-wv1-a3: a pale balustrade round the block's roof line): 0.85 m high, set 0.15 m back from
  *  the wall face; a 0.15 m plinth, square balusters 0.12 m every 0.3 m, a 0.12 m coping 0.35 m wide, a pier every 4 balusters' bay.
  *  ASSUMED sizes, scaled from R-wv1-a3. */
 parapetHeight:.85,parapetSetback:.15,parapetBase:.15,baluster:.12,balusterEvery:.3,coping:.12,copingWidth:.35,
} as const;
/** Sandstone (R-wv1-b3's pale buff, not orange-brown), a darker plinth and the dressings' paler stone. These are the colours as seen: the
 *  block's material divides out the stone texture's own average (waverley-station.ts), so the texture adds only its coursing. ASSUMED shades. */
/** The block's wall height over its base: the three storeys (ASSUMED heights, HES count). */
export const WAVERLEY_BLOCK_HEIGHT=WAVERLEY_BLOCK.storeys.reduce((a,b)=>a+b,0);
export const WAVERLEY_BLOCK_PAINT={wall:0xc9bb98,plinth:0x8f846f,dressing:0xd8ccad} as const;
export interface WaverleyBlockBatches {stone:Batch;windows:Batch;top:Batch}
/** The block's walls, dressings and windows from its footprint, standing on `base` (y), WAVERLEY_BLOCK_HEIGHT tall; its flat roof is
 *  left open over `wells` (the booking hall's light well, waverley-booking-hall.ts). */
export function centralBlockBatches(area:Pick<WaverleyArea,'outer'>,base:number,wells:readonly (readonly Pt[])[]=[]):WaverleyBlockBatches{
 const B=WAVERLEY_BLOCK,stone=new Batch({colored:true}),windows=new Batch(),top=new Batch(),r=cleanRing(area.outer),h=WAVERLEY_BLOCK_HEIGHT;
 const floors=B.storeys.map((_,i)=>B.storeys.slice(0,i).reduce((a,b)=>a+b,0));
 const wall=rgb(WAVERLEY_BLOCK_PAINT.wall),plinth=rgb(WAVERLEY_BLOCK_PAINT.plinth),dressing=rgb(WAVERLEY_BLOCK_PAINT.dressing);
 let signed=0;for(let i=0;i<r.length;i++){const p=r[i],q=r[(i+1)%r.length];signed+=p[0]*q[1]-q[0]*p[1];}
 const sink=base-.15,y=(v:number):number=>base+v;
 for(let i=0;i<r.length;i++){
  const a=r[i],b=r[(i+1)%r.length],len=Math.hypot(b[0]-a[0],b[1]-a[1]);if(len<.5)continue;
  const d:Pt=[(b[0]-a[0])/len,(b[1]-a[1])/len],out:Pt=signed>0?[d[1],-d[0]]:[-d[1],d[0]],at=(s:number,off:number,yy:number):V3=>[a[0]+d[0]*s+out[0]*off,yy,a[1]+d[1]*s+out[1]*off];
  const rotY=Math.atan2(-d[1],d[0]);
  // The wall face itself, from the foundation to the top.
  stone.poly([at(0,0,sink),at(len,0,sink),at(len,0,y(h)),at(0,0,y(h))],[[0,0],[len,0],[len,h+.15],[0,h+.15]],{facing:[out[0],0,out[1]],color:wall});
  // Plinth, string course and cornice: bands along the whole face, proud of it (boxes long axis along d).
  // Proud boxes start at the wall face, never inside it: the booking hall's west wall stands 0.03 m inside this one (OSM).
  const band=(y0:number,y1:number,depth:number,color:Rgb,extra=0):void=>{const c=at(len/2,depth/2,(y0+y1)/2);stone.box(c,[len+2*extra,y1-y0,depth],{rotY,color});};
  band(sink,y(B.plinth),B.plinthDepth,plinth);for(const f of floors.slice(1))band(y(f-B.stringHeight/2),y(f+B.stringHeight/2),B.stringDepth,dressing);// The cornice stands 0.04 m over the block's flat top, so its top face is not coplanar with it.
  band(y(h-B.cornice),y(h+.04),B.corniceDepth,dressing,B.corniceDepth);
  // Bays: pilasters between them, a window per storey in each (a door instead on every third ground-floor bay).
  const n=Math.max(1,Math.round(len/B.bay)),w=len/n;
  for(let k=0;k<=n;k++){const s=Math.min(len-B.pilasterWidth/2,Math.max(B.pilasterWidth/2,k*w));stone.box(at(s,B.pilasterDepth/2,(y(B.plinth)+y(h-B.cornice))/2),[B.pilasterWidth,h-B.cornice-B.plinth,B.pilasterDepth],{rotY,color:dressing});}
  for(let k=0;k<n;k++){
   const s=(k+.5)*w;if(w<B.windowWidth+B.pilasterWidth+.2)continue;
   const door=k%B.doorEvery===1;
   for(const [y0,y1,lift]of floors.map((f,i)=>i===0&&door?[0,B.doorHeight,B.doorLift]:[f+B.sills[i],f+B.sills[i]+B.windowHeights[i],B.windowLift])){
    if(y1>h-B.cornice-.1)continue;
    const s0=s-B.windowWidth/2,s1=s+B.windowWidth/2;
    windows.poly([at(s0,lift,y(y0)),at(s1,lift,y(y0)),at(s1,lift,y(y1)),at(s0,lift,y(y1))],[[0,0],[1.4,0],[1.4,2.6],[0,2.6]],{facing:[out[0],0,out[1]]});
   }
  }
  // The parapet: plinth, balusters and coping, standing on the cornice's top, set back from the face.
  const P=B.parapetSetback,yb=y(h+.04),yc=yb+B.parapetHeight,inner=len-2*P;
  if(inner>1){
   const mid=at(len/2,-P,0);
   stone.box([mid[0],yb+B.parapetBase/2,mid[2]],[inner,B.parapetBase,B.copingWidth*.8],{rotY,color:dressing,skip:['-y']});
   stone.box([mid[0],yc-B.coping/2,mid[2]],[inner,B.coping,B.copingWidth],{rotY,color:dressing});
   const m=Math.max(1,Math.round(inner/B.balusterEvery));
   for(let k=0;k<m;k++){const s=P+(k+.5)*inner/m,c=at(s,-P,0),pier=k%5===0;
    stone.box([c[0],(yb+B.parapetBase+yc-B.coping)/2,c[2]],pier?[.3,yc-B.coping-yb-B.parapetBase,.3]:[B.baluster,yc-B.coping-yb-B.parapetBase,B.baluster],{rotY,color:dressing,skip:['+y','-y']});}
  }
 }
 fillSurface(top,r,wells,()=>y(h));
 return {stone,windows,top};
}

/** Mapped buildings under the station roof: concourse shops way/70084894 and way/70084903 (building=retail), way/636953336,
 *  way/636953342 (building:levels=2), all wholly under it, and way/458824572 (two-thirds under it, straddling the north edge; capped by
 *  the lead's 28 Nov ruling for a footprint more than half under the roof). With no height in OSM the city's ASSUMED 12 m default, or its ASSUMED pitched roof, stood them 3-5 m
 *  up through the glazing (the "sandstone bars" of the 665140cd baseline score). W1 draws them instead as flat-topped units, 3 m a
 *  tagged level, else 3.5 m (ASSUMED single storey), all under the 6.45 m girder soffits. Elevation (ASSUMED, after R-wv1-b's concourse
 *  offices and R-wv1-b3's stonework): sandstone walls on a dark plinth, a pilaster every bay of about 3.2 m, a shopfront in each bay (a
 *  stall riser, plate glass with a transom, every third bay a glazed door), a painted fascia board over them and a moulded cornice; a
 *  second level gets a sash window a bay. */
export const WAVERLEY_CONCOURSE_UNIT_IDS:readonly string[]=['way/70084894','way/70084903','way/636953336','way/636953342','way/458824572'];
export const WAVERLEY_CONCOURSE_UNIT={height:3.5,bay:3.2,plinth:.3,riser:.45,glassTop:2.45,transom:2.0,fascia:[2.6,3.05] as const,cornice:.3,
 pilaster:.4,pilasterDepth:.12,doorEvery:3,doorWidth:1.2,
 /** Only the glass is bluer than it is green (waverley-night.ts lights the shopfronts by that test), so the top is a warm grey. */
 paint:{glass:0x34444e,frame:0x24493a,door:0x1f3b30,fascia:0x1f3a33,sign:0xd9c48a,top:0x6f716d}} as const;
export interface ConcourseUnitBatches {stone:Batch;trim:Batch}
/** The units' stone (for the block's sandstone material: uv metres, vertex colour) and their painted trim and glass (vertex colour). */
export function concourseUnitBatches(areas:readonly Pick<WaverleyArea,'outer'|'tags'>[],base:(a:Pick<WaverleyArea,'outer'>)=>number):ConcourseUnitBatches{
 const U=WAVERLEY_CONCOURSE_UNIT,stone=new Batch({colored:true}),trim=new Batch({colored:true,uv:false});
 const P=Object.fromEntries(Object.entries(U.paint).map(([k,v])=>[k,rgb(v)])) as Record<keyof typeof U.paint,Rgb>;
 const wall=rgb(WAVERLEY_BLOCK_PAINT.wall),plinth=rgb(WAVERLEY_BLOCK_PAINT.plinth),dressing=rgb(WAVERLEY_BLOCK_PAINT.dressing);
 for(const area of areas){
  const y0=base(area),r=cleanRing(area.outer),levels=Number(area.tags['building:levels']),h=levels>0?3*levels:U.height;
  let signed=0;for(let i=0;i<r.length;i++){const p=r[i],q=r[(i+1)%r.length];signed+=p[0]*q[1]-q[0]*p[1];}
  for(let i=0;i<r.length;i++){
   const a=r[i],b=r[(i+1)%r.length],len=Math.hypot(b[0]-a[0],b[1]-a[1]);if(len<.3)continue;
   const d:Pt=[(b[0]-a[0])/len,(b[1]-a[1])/len],out:Pt=signed>0?[d[1],-d[0]]:[-d[1],d[0]],facing:V3=[out[0],0,out[1]],rotY=Math.atan2(-d[1],d[0]);
   const at=(s:number,off:number,y:number):V3=>[a[0]+d[0]*s+out[0]*off,y0+y,a[1]+d[1]*s+out[1]*off];
   const rect=(bt:Batch,s0:number,s1:number,ya:number,yb:number,off:number,color:Rgb):void=>bt.poly([at(s0,off,ya),at(s1,off,ya),at(s1,off,yb),at(s0,off,yb)],[[s0,ya],[s1,ya],[s1,yb],[s0,yb]],{facing,color});
   const band=(bt:Batch,ya:number,yb:number,depth:number,color:Rgb):void=>bt.box(at(len/2,depth/2-.02,(ya+yb)/2),[len+.02,yb-ya,depth+.04],{rotY,color,skip:['-y']});
   rect(stone,0,len,-.1,h,0,wall);band(stone,-.1,U.plinth,.05,plinth);band(stone,h-U.cornice,h,.2,dressing);
   if(len<2)continue;
   band(trim,U.fascia[0],U.fascia[1],.1,P.fascia);
   const n=Math.max(1,Math.round(len/U.bay)),w=len/n;
   for(let k=0;k<=n;k++){const s=Math.min(len-U.pilaster/2,Math.max(U.pilaster/2,k*w));stone.box(at(s,U.pilasterDepth/2-.02,(U.plinth+h-U.cornice)/2),[U.pilaster,h-U.cornice-U.plinth,U.pilasterDepth+.04],{rotY,color:dressing});}
   for(let k=0;k<n;k++){
    const s0=k*w+U.pilaster/2+.08,s1=(k+1)*w-U.pilaster/2-.08,m=(s0+s1)/2;if(s1-s0<.8)continue;
    // A sign panel on the fascia, then the shopfront: frame, glass, a transom bar; or a glazed door in its own frame.
    rect(trim,m-Math.min(1.2,(s1-s0)/2-.1),m+Math.min(1.2,(s1-s0)/2-.1),U.fascia[0]+.12,U.fascia[1]-.12,.14,P.sign);
    rect(trim,s0,s1,U.plinth,U.glassTop+.1,.03,P.frame);
    const door=k%U.doorEvery===1&&s1-s0>U.doorWidth+.6;
    if(door){const d0=m-U.doorWidth/2,d1=m+U.doorWidth/2;rect(trim,d0,d1,0,U.glassTop,.06,P.door);rect(trim,d0+.15,d1-.15,1.0,U.transom-.05,.08,P.glass);
     if(d0-s0>.5){rect(trim,s0+.08,d0-.08,U.riser,U.glassTop,.05,P.glass);}if(s1-d1>.5){rect(trim,d1+.08,s1-.08,U.riser,U.glassTop,.05,P.glass);}}
    else rect(trim,s0+.08,s1-.08,U.riser,U.glassTop,.05,P.glass);
    rect(trim,s0,s1,U.transom-.03,U.transom+.03,.07,P.frame);
    if(h>=U.height+2)for(let f=1;f<levels;f++){const yw=3*f+.6;rect(trim,m-.65,m+.65,yw-.08,yw+1.68,.03,dressing);rect(trim,m-.55,m+.55,yw,yw+1.6,.05,P.glass);}
   }
  }
  const n=trim.count;fillSurface(trim,r,[],()=>y0+h-.01);for(let i=n*3;i<trim.colors.length;i+=3)[trim.colors[i],trim.colors[i+1],trim.colors[i+2]]=P.top;
 }
 return {stone,trim};
}
