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
import {cleanRing,fillSurface,walls} from './waverley-mesh.ts';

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
  const band=(y0:number,y1:number,depth:number,color:Rgb,extra=0):void=>{const c=at(len/2,depth/2-.05,(y0+y1)/2);stone.box(c,[len+2*extra,y1-y0,depth+.1],{rotY,color});};
  band(sink,y(B.plinth),B.plinthDepth,plinth);for(const f of floors.slice(1))band(y(f-B.stringHeight/2),y(f+B.stringHeight/2),B.stringDepth,dressing);// The cornice stands 0.04 m over the block's flat top, so its top face is not coplanar with it.
  band(y(h-B.cornice),y(h+.04),B.corniceDepth,dressing,B.corniceDepth);
  // Bays: pilasters between them, a window per storey in each (a door instead on every third ground-floor bay).
  const n=Math.max(1,Math.round(len/B.bay)),w=len/n;
  for(let k=0;k<=n;k++){const s=Math.min(len-B.pilasterWidth/2,Math.max(B.pilasterWidth/2,k*w));stone.box(at(s,B.pilasterDepth/2-.05,(y(B.plinth)+y(h-B.cornice))/2),[B.pilasterWidth,h-B.cornice-B.plinth,B.pilasterDepth+.1],{rotY,color:dressing});}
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

/** Mapped buildings wholly under the station roof: concourse shops way/70084894 and way/70084903 (building=retail), way/636953336, and
 *  way/636953342 (building:levels=2). With no height in OSM the city's ASSUMED 12 m default, or its ASSUMED pitched roof, stood them 3-5 m
 *  up through the glazing (the "sandstone bars" of the 665140cd baseline score). W1 draws them instead as flat-topped units, 3 m a
 *  tagged level, else 3.5 m (ASSUMED single storey), all under the 6.45 m girder soffits; rendered pale, a dark fascia, a grey top. */
export const WAVERLEY_CONCOURSE_UNIT_IDS:readonly string[]=['way/70084894','way/70084903','way/636953336','way/636953342'];
export const WAVERLEY_CONCOURSE_UNIT={height:3.5,fascia:.6,paint:{wall:0xd8ccb2,fascia:0x2f3a40,top:0x6d7175}} as const;
export function concourseUnitBatch(areas:readonly Pick<WaverleyArea,'outer'|'tags'>[],base:(a:Pick<WaverleyArea,'outer'>)=>number):Batch{
 const U=WAVERLEY_CONCOURSE_UNIT,b=new Batch({colored:true,uv:false}),wall=rgb(U.paint.wall),fascia=rgb(U.paint.fascia),top=rgb(U.paint.top);
 for(const a of areas){
  const y=base(a),r=cleanRing(a.outer),levels=Number(a.tags['building:levels']),h=levels>0?3*levels:U.height;
  walls(b,r,[],()=>y,()=>y+h-U.fascia,wall);walls(b,r,[],()=>y+h-U.fascia,()=>y+h,fascia);
  const n=b.count;fillSurface(b,r,[],()=>y+h);for(let i=n*3;i<b.colors.length;i+=3)[b.colors[i],b.colors[i+1],b.colors[i+2]]=top;
 }
 return b;
}
