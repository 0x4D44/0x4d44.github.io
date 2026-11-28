// W2 frontage: North Bridge (1894-97, Blyth & Westland, William Arrol; HES LB30035) and Waverley Bridge (about 1894-96; HES LB30270).
// Published: North Bridge "3 wide spans, each constructed of 6 arched iron girders, on masonry piers" (HES LB30035), spans of 175 ft = 53 m
// (Wikipedia; Canmore summary); Waverley Bridge "seven plate girder spans" (HES LB30270). Plan: the OSM outlines way/380552925 and
// way/377738788, unchanged; the decks keep the DTM end-height rule (waverley-frontage.ts). Placed against the scene's railway, not a camera:
// North Bridge's two piers stand in the only bands across the bridge clear of every drawn track's ballast and every platform (pier 1 on the
// roof of the station block OSM way/225997712, which fills its band), and Waverley Bridge's six support lines stand on island platforms
// by the rule WAVERLEY_BRIDGE_COLUMN (precomputed by tools/build-waverley-frontage-extra.ts, checked by tests).
// ASSUMED from R-wv2-c2 and R-wv1-a: 5.8 m intrados rise (~1/9 span), 1.3 m girder depth, 0.64 m flanges,
// 0.24 m web, 0.12 m flange thickness; the spring line follows the DTM deck grade. The pier bands (5 and 3.5 m)
// fit the mapped railway. Pilasters, ~0.32 m stone courses, ~2.65 m arcade bays and ~3 m railing panels are photo-scaled.
// Deck depth 1 m and parapet height 1.1 m are ASSUMED. Colours follow R-wv1-a: cream webs and arcading, oxblood flange edges, blue spandrel plates behind the outer arcades, sandstone masonry (tones ASSUMED).
// Waverley Bridge's 0.55 m columns are ASSUMED from R-wv2-b (columns on the platforms under the deck).
import type {Pt} from '../../core/geo.ts';
import type {Batch,Rgb,V3} from './materials.ts';
import {rgb} from './materials.ts';
import {WAVERLEY_LEVELS} from './waverley-mesh.ts';
import {ccw,crossV,obox,unit,wallBox} from './waverley-frontage-mesh.ts';

export const NORTH_BRIDGE={spanLength:53,ribsPerSpan:6,rise:5.8,
 /** Nominal height of the night lighting wash. The actual spring line follows the deck grade. */
 springing:6.4,
 rib:{depth:1.3,flangeWidth:.64,webWidth:.24,flangeDepth:.12},deckDepth:1,
 /** Along the bridge from its north end (m): spans and piers. Pier 2 fills the 3.5 m band between platform 10's end and the next track. */
 spans:[[0,53],[58,109.25],[112.75,165.55]] as [number,number][],piers:[[53,58],[109.25,112.75]] as [number,number][],
 parapet:1.1} as const;
export const BRIDGE_COLOURS={rib:0x7d8b92,spandrel:0x3f4b57,blue:0x4c78ad,cream:0xe4dcc4,trim:0x6b2f2a,coping:0xcfc6b0,pier:0x786d60,
 balustrade:0xd8d2bd,panel:0xc4bda7,girder:0x8d9188,column:0x5d6a62} as const;
const C=(h:number):Rgb=>rgb(h);
// Wave 3 (R-wv1-a): the parapet coping near-white cream and its posts navy; under the arches the soffits and the four inner girders are
// shadowed steel, the cream face and maroon edge on the outer ribs only (tones ASSUMED from the photo). Round 2: mid steel, not near-black,
// so the platforms' view up (noon ~25-40: these faces see only sky light, measured in cap-br6 and cap-br7) and the night wash (diffuse-scaled,
// waverley-night.ts) still read them; wv1-a's soffit is dark, not black.
const NORTH_PAINT={web:C(BRIDGE_COLOURS.cream),flange:C(0x713c37),steel:C(0x46596a),soffit:C(0x61666c),underside:C(0x6f7274),arcade:C(BRIDGE_COLOURS.cream),spandrel:C(0x3f5f8a),
 moulding:C(0xb6bfc0),coping:C(0xeee8d6),rail:C(0x2a3b5a),panel:C(BRIDGE_COLOURS.cream),
 stone:[C(0x9a876e),C(0x907d65),C(0xa08d76),C(0x85745f)],dressing:C(0xb09b80)};
const inRing=([x,z]:Pt,p:readonly Pt[])=>{let yes=false;for(let i=0,j=p.length-1;i<p.length;j=i++)if((p[i][1]>z)!==(p[j][1]>z)&&x<(p[j][0]-p[i][0])*(z-p[i][1])/(p[j][1]-p[i][1])+p[i][0])yes=!yes;return yes;};
const segDist=([x,z]:Pt,a:Pt,b:Pt)=>{const dx=b[0]-a[0],dz=b[1]-a[1],t=Math.max(0,Math.min(1,((x-a[0])*dx+(z-a[1])*dz)/(dx*dx+dz*dz||1)));return Math.hypot(x-a[0]-t*dx,z-a[1]-t*dz);};
/**
 * Where a Waverley Bridge column may stand (the lead's round-1 ruling: on the island platforms, as R-wv2-b shows). Its square base
 * (`base` half side, ASSUMED) must lie wholly on one platform, clear of the edge zone: coping 0-0.2 m, yellow tactile strip 0.2-0.6 m,
 * white line to 1.15 m from the edge (materials.ts platformEdge; DfT tactile guidance, offsets ASSUMED), so at least `minEdge` in;
 * and its centre `track` m or more from every track centre, outside the train envelope (2.9 m wide body, core/train*.ts, plus margin).
 */
export const WAVERLEY_BRIDGE_COLUMN={base:.42,shaft:.275,edgeZone:1.15,minEdge:1,track:3.2,
 /** The distance from the column's centre that its base reaches in any direction (the base square's half diagonal). */
 get reach(){return this.base*Math.SQRT2;},
 allowed(p:Pt,platforms:readonly (readonly Pt[])[],tracks:readonly (readonly [Pt,Pt])[]):boolean{
  const on=platforms.find(r=>inRing(p,r));if(!on)return false;
  const edge=Math.min(...on.map((a,i)=>segDist(p,a,on[(i+1)%on.length])));
  return edge-this.reach>=Math.max(this.edgeZone,this.minEdge)&&tracks.every(([a,b])=>segDist(p,a,b)>=this.track);
 }};
type Deck=(p:Pt)=>number;
const lerp=(a:Pt,b:Pt,t:number):Pt=>[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t];
function along(path:readonly Pt[],f:number):Pt{
 const lens=path.slice(1).map((p,i)=>Math.hypot(p[0]-path[i][0],p[1]-path[i][1])),total=lens.reduce((s,l)=>s+l,0);let d=f*total;
 for(let i=0;i<lens.length;i++){if(d<=lens[i]||i===lens.length-1)return lerp(path[i],path[i+1],Math.min(1,d/lens[i]));d-=lens[i];}
 return path.at(-1)!;
}
/**
 * A bridge's own frame from its OSM outline: the two long sides (west and east, each from the north end), the length along the west side,
 * and P(s, t): s metres from the north end, t from 0 (west side) to 1 (east side).
 */
export function bridgeFrame(ring:readonly Pt[]){
 // corners: where the outline turns by more than 45 degrees; of the four sides between them the two longest are the long sides
 const n=ring.length,corners:number[]=[];
 for(let i=0;i<n;i++){const a=ring[(i+n-1)%n],p=ring[i],c=ring[(i+1)%n];
  if(Math.abs(Math.atan2((p[0]-a[0])*(c[1]-p[1])-(p[1]-a[1])*(c[0]-p[0]),(p[0]-a[0])*(c[0]-p[0])+(p[1]-a[1])*(c[1]-p[1])))>Math.PI/4)corners.push(i);}
 if(corners.length!==4)throw Error(`bridge outline: ${corners.length} corners`);
 const sides=corners.map((c,k)=>{const out:Pt[]=[];for(let i=c;;i=(i+1)%n){out.push(ring[i]);if(i===corners[(k+1)%4])break;}return out;});
 const len=(c:Pt[])=>c.slice(1).reduce((s,p,i)=>s+Math.hypot(p[0]-c[i][0],p[1]-c[i][1]),0);
 const [l0,l1]=[...sides].sort((a,b)=>len(b)-len(a)).map(c=>c[0][1]<c.at(-1)![1]?c:[...c].reverse());
 const mx=(c:Pt[])=>c.reduce((s,p)=>s+p[0],0)/c.length,[west,east]=mx(l0)<mx(l1)?[l0,l1]:[l1,l0];
 const length=west.slice(1).reduce((s,p,i)=>s+Math.hypot(p[0]-west[i][0],p[1]-west[i][1]),0);
 const at=(s:number,t:number):Pt=>lerp(along(west,s/length),along(east,s/length),t);
 const width=(s:number)=>{const a=at(s,0),b=at(s,1);return Math.hypot(b[0]-a[0],b[1]-a[1]);};
 return {west,east,length,at,width};
}
type Frame=ReturnType<typeof bridgeFrame>;
/**
 * Waverley Bridge's deck (wave 3, MEASURED centreline probe): the unwarped context DTM on the bridge's centreline at its north and south
 * ends (about 9.9 m and 8.7 m over the rails), linear in z between, clamped beyond. The outline's corners fall off the bridge on the coarse
 * DTM grid (6.9 and 5.4 m, which put the deck under the shed glazing); the 6.0-6.6 m dip mid-way (z 60-69) is DTM noise under the
 * girders and is not followed. Also the S6 ramps' deck (waverley-footbridges.ts waverleyBridgeDeck).
 */
export function waverleyBridgeDeckRule(ring:readonly Pt[],context:{heightAt(x:number,z:number):number}):(p:Pt)=>number{
 const f=bridgeFrame(ring),[a,b]=[f.at(0,.5),f.at(f.length,.5)].sort((p,q)=>p[1]-q[1]),y0=context.heightAt(...a),y1=context.heightAt(...b);
 return p=>y0+(y1-y0)*Math.max(0,Math.min(1,(p[1]-a[1])/(b[1]-a[1])));
}
const dir=(a:Pt,b:Pt):V3=>unit([b[0]-a[0],0,b[1]-a[1]]);

/**
 * Waverley Bridge's stone deck-edge parapets, as R-wv2-b2 shows them: one continuous pale coping graded with the deck over a run of sunk
 * panels, each framed top and bottom, between slim pilasters, on a plinth. Wave 3: replaces the stepped block parapet (per-bay level
 * boxes, heavy post blocks). Pitch 2.2 m, pilasters 0.36 m, 7 cm relief: ASSUMED, photo-scaled.
 */
function parapets(b:Batch,f:Frame,deck:Deck):void{
 const pitch=2.2,H=NORTH_BRIDGE.parapet,stone=C(BRIDGE_COLOURS.balustrade),sunk=C(BRIDGE_COLOURS.panel),cope=C(BRIDGE_COLOURS.coping);
 for(const side of [0,1]){
  const sign=side===0?-1:1;
  // a band centred 0.25 m in from the deck edge, `half` either side of that line, from `low` to `high` over the deck at each corner
  const run=(s0:number,s1:number,half:number,low:number,high:number,color:Rgb)=>
   bridgePrism(b,bridgeBand(f,Math.max(0,s0),Math.min(f.length,s1),side,-sign*.25-half,-sign*.25+half),p=>deck(p)+low,p=>deck(p)+high,color);
  const count=Math.max(1,Math.round(f.length/pitch)),step=f.length/count;
  for(let i=0;i<count;i++){
   const s=i*step,s1=s+step;
   run(s,s1,.22,-.05,.22,sunk);// plinth
   run(s,s1,.12,.22,H-.2,sunk);// the sunk panel
   run(s,s1,.17,.22,.34,stone);run(s,s1,.17,H-.34,H-.2,stone);// its frame, top and bottom
   run(s,s1,.22,H-.2,H-.12,sunk);// bed moulding
   run(s,s1,.28,H-.12,H,cope);// the coping, overhanging both faces
  }
  for(let i=0;i<=count;i++)run(i*step-.18,i*step+.18,.21,.22,H-.2,stone);// pilasters
 }
}
/** The deck's edge girder faces, 0.06 m proud of each long side, with stiffeners. */
function fascia(b:Batch,f:Frame,deck:Deck,colour:number,stiffener:number):void{
 for(const side of [0,1])for(let s=0;s+.2<f.length;s+=stiffener){
  const s1=Math.min(f.length,s+stiffener),t=side,a=f.at(s,t),c=f.at(s1,t),m=f.at((s+s1)/2,t),y=deck(m),out:V3=side?dir(f.at(s,0),f.at(s,1)):dir(f.at(s,1),f.at(s,0));
  const o=(p:Pt,k:number):Pt=>[p[0]+out[0]*k,p[1]+out[2]*k];
  wallBox(b,o(a,.06),o(c,.06),y-NORTH_BRIDGE.deckDepth,y-.02,.05,C(colour),.005);
  obox(b,[o(a,.14)[0],y-.5,o(a,.14)[1]],dir(a,c),[0,1,0],out,[.07,.48,.05],C(colour));
 }
}

/** A ruled band of the bridge, with across offsets in metres from the centre or either edge. */
function bridgeBand(f:Frame,s0:number,s1:number,t:number,offset0:number,offset1:number):Pt[]{
 const at=(s:number,d:number)=>f.at(s,t+d/f.width(s));
 return [at(s0,offset0),at(s0,offset1),at(s1,offset1),at(s1,offset0)];
}

/** A coloured prism on an exact plan ring, with independently graded top and bottom. */
function bridgePrism(b:Batch,ring:Pt[],bottom:Deck,top:Deck,color:Rgb):void{
 const lift=(p:Pt,y:Deck):V3=>[p[0],y(p),p[1]];
 const r=ccw(ring);
 for(let i=0;i<r.length;i++){
  const p=r[i],q=r[(i+1)%r.length];
  b.poly([lift(q,bottom),lift(p,bottom),lift(p,top),lift(q,top)],undefined,{color});
 }
 b.poly(r.map(p=>lift(p,top)),undefined,{normal:[0,1,0],color});
 b.poly(r.map(p=>lift(p,bottom)),undefined,{normal:[0,-1,0],color});
}

function northPier(b:Batch,f:Frame,deck:Deck,s0:number,s1:number,bottom:number){
 const start=b.count,P=NORTH_PAINT;
 const sm=(s0+s1)/2;
 const band=(a:number,c:number,d:number)=>bridgeBand(f,s0+a,s1-a,.5,-c,d);
 // Measure the entire footprint, including the pilasters and projecting caps.
 const reach=.8;
 const ring=[f.at(s0,-reach/f.width(s0)),f.at(s0,1+reach/f.width(s0)),
  f.at(s1,1+reach/f.width(s1)),f.at(s1,-reach/f.width(s1))];
 const core=band(0,f.width(sm)/2+.32,f.width(sm)/2+.32),top=Math.min(...core.map(deck))-NORTH_BRIDGE.deckDepth,caps:{deck:number;crown:number;spring:number}[]=[];
 for(let y=bottom,i=0;y<top;y+=.32,i++){
  const col=P.stone[i%P.stone.length];
  bridgePrism(b,core,()=>y,()=>Math.min(y+.32,top),col);
 }
 for(const side of [0,1]){
  const sign=side===0?-1:1;
  const end=bridgeBand(f,s0+.16,s1-.16,side,-sign*.63,sign*.65);
  // Wave 3 (R-wv1-a, R-wv2-c): a rusticated shaft from the ground, 0.64 m courses every other one 5 cm proud (ASSUMED from the photos),
  // a capital at the arch springing, the cornice at the deck and a cap about 1 m proud of the parapet, not a storey.
  const base=deck(f.at(sm,side)),cap=base+NORTH_BRIDGE.parapet+.68;
  for(let y=bottom,i=0;y<cap;y+=.64,i++){
   const e=i%2?0:.05,course=bridgeBand(f,s0+.16-e,s1-.16+e,side,-sign*(.63+e),sign*(.65+e));
   bridgePrism(b,course,()=>y,()=>Math.min(y+.64,cap),i%2?P.stone[3]:P.stone[0]);
  }
  const moulding=bridgeBand(f,s0+.06,s1-.06,side,-sign*.71,sign*reach);
  const spring=base-NORTH_BRIDGE.deckDepth-NORTH_BRIDGE.rib.depth-NORTH_BRIDGE.rise;
  if(spring-.5>bottom){bridgePrism(b,moulding,()=>spring-.34,()=>spring,P.dressing);bridgePrism(b,bridgeBand(f,s0+.1,s1-.1,side,-sign*.68,sign*.75),()=>spring-.5,()=>spring-.34,P.stone[2]);}
  bridgePrism(b,moulding,()=>base-.48,()=>base-.23,P.dressing);
  bridgePrism(b,moulding,()=>cap,()=>cap+.19,P.dressing);
  bridgePrism(b,end,()=>cap+.19,()=>cap+.32,P.stone[3]);
  caps.push({deck:base,crown:cap+.32,spring});
 }
 return {ring,bottom,top,caps,vertices:[start,b.count] as const};
}

function northGirder(b:Batch,f:Frame,deck:Deck,sa:number,sb:number,t:number,outer:boolean){
 const N=NORTH_BRIDGE,R=N.rib,P=NORTH_PAINT,length=sb-sa,mid=(sa+sb)/2,half=length/2;
 const radius=(half*half+N.rise*N.rise)/(2*N.rise);
 const soffit=(s:number)=>deck(f.at(s,t))-N.deckDepth;
 const intrados=(s:number)=>soffit(s)-R.depth+Math.sqrt(radius*radius-(s-mid)**2)-radius;
 const segments=24;
 const line=Array.from({length:segments+1},(_,i)=>{const s=sa+length*i/segments;return {s,t,y:intrados(s)};});
 const F=R.flangeWidth/2,W=R.webWidth/2,D=R.flangeDepth,H=R.depth;
 const profile=[
  [-F,0],[F,0],[F,D],[W,D],[W,H-D],[F,H-D],
  [F,H],[-F,H],[-F,H-D],[-W,H-D],[-W,D],[-F,D],
 ];
 const sections=line.map(({s,y})=>profile.map(([dx,dy]):V3=>{
  const [x,z]=f.at(s,t+dx/f.width(s));return [x,y+dy,z];
 }));
 for(let i=0;i<segments;i++)for(let k=0;k<profile.length;k++){
  const a=sections[i],c=sections[i+1],next=(k+1)%profile.length;
  // the outward web (profile edge 9 faces west, 3 east) cream and the flanges maroon on an outer rib; its inner web, every soffit and
  // the inner girders in shadow
  const face=t<.5?9:3,color=k===0?P.underside:!outer?P.soffit:k===face?P.web:k===3||k===9?P.soffit:P.flange;
  b.poly([a[k],a[next],c[next],c[k]],undefined,{color});
 }
 // The outer faces carry cast-iron arcading. The four interior girders carry straight posts.
 const bays=outer?20:10,pitch=length/bays;
 const springDrop=.87,headRise=.60,halfDepth=outer?.13:.11;
 for(let i=0;i<=bays;i++){
  const s=sa+i*pitch,lo=intrados(s)+H-.025,hi=soffit(s);
  const postHalf=outer?.11:.12;
  if(hi-lo>.09)bridgePrism(b,bridgeBand(f,s-postHalf,s+postHalf,t,-halfDepth,halfDepth),()=>lo,()=>hi,outer?P.arcade:P.steel);
 }
 // R-wv1-a: behind the outer girders' cream arcade the spandrel reads blue; a plate in the girder's plane, both faces
 if(outer)for(let i=0;i<segments;i++){const a=line[i],c=line[i+1],pa=f.at(a.s,t),pc=f.at(c.s,t),ya=a.y+H,yc=c.y+H,ta=soffit(a.s),tc=soffit(c.s);
  if(ta-ya<.05&&tc-yc<.05)continue;
  const q:V3[]=[[pa[0],ya,pa[1]],[pc[0],yc,pc[1]],[pc[0],Math.max(yc,tc),pc[1]],[pa[0],Math.max(ya,ta),pa[1]]],n=unit([pc[1]-pa[1],0,-(pc[0]-pa[0])]);
  b.poly(q,undefined,{normal:n,color:P.spandrel});b.poly([...q].reverse(),undefined,{normal:[-n[0],0,-n[2]],color:P.spandrel});
 }
 if(outer)for(let i=0;i<bays;i++){
  const start=sa+i*pitch,end=start+pitch;
  // The small arcade opens through where there is depth for a full head and merges into the girder at the crown.
  if([start,end].some(s=>soffit(s)-springDrop<intrados(s)+H+.04))continue;
  const point=(angle:number):V3=>{
   const s=start+pitch*(1-Math.cos(angle))/2,[x,z]=f.at(s,t);
   return [x,soffit(s)-springDrop+headRise*Math.sin(angle),z];
  };
  for(let k=0;k<8;k++){
   const a=point(k*Math.PI/8),c=point((k+1)*Math.PI/8),delta:V3=[c[0]-a[0],c[1]-a[1],c[2]-a[2]];
   const along=unit(delta),out=unit([delta[2],0,-delta[0]]),up=crossV(along,out);
   obox(b,[(a[0]+c[0])/2,(a[1]+c[1])/2,(a[2]+c[2])/2],along,up,out,[Math.hypot(...delta)/2+.012,.064,halfDepth],P.arcade);
  }
 }
 return line;
}

function northDeckEdges(b:Batch,f:Frame,deck:Deck,parapet:boolean):void{
 const P=NORTH_PAINT,N=NORTH_BRIDGE;
 const runs=parapet?[...N.spans.slice(0,2),[N.spans[2][0],f.length]]:[[0,f.length]];
 const pitch=parapet?3:2.65;
 for(const side of [0,1])for(const [start,end] of runs){
  const count=Math.round((end-start)/pitch),step=(end-start)/count,sign=side===0?-1:1;
  const rail=(s0:number,s1:number,inset:number,half:number,low:number,high:number,color:Rgb)=>{
   const centre=-sign*inset,ring=bridgeBand(f,s0,s1,side,centre-half,centre+half);
   bridgePrism(b,ring,p=>deck(p)+low,p=>deck(p)+high,color);
  };
  for(let i=0;i<count;i++){
   const a=start+i*step,c=a+step;
   if(parapet){
    rail(a,c,.25,.20,0,.19,P.coping);
    rail(a+.12,c-.12,.25,.115,.19,.81,P.rail);
    rail(a+.25,c-.25,.25,.13,.30,.70,P.panel);
    rail(a,c,.25,.09,N.parapet-.08,N.parapet,P.coping);// BASE size: a deeper cope hid the view beyond (round 1)
    rail(a,a+.17,.25,.145,.19,N.parapet-.08,P.rail);// posts stop under the coping (no shared top face)
   }else{
    rail(a,c,-.04,.06,-N.deckDepth,-.12,P.steel);
    rail(a,c,-.09,.065,-.27,-.17,P.moulding);
    rail(a,c,-.12,.07,-.16,-.06,P.moulding);
    rail(a,a+.14,-.12,.05,-.96,-.29,P.steel);
   }
  }
  if(parapet)rail(end-.17,end,.25,.145,.19,N.parapet-.08,P.rail);
 }
}

export interface NorthBridgeInput {ring:Pt[];deck:Deck;ground:(ring:Pt[])=>number;seatTop:number}
/** Three six-girder arches, the masonry supports and the two deck elevations, in the existing frontage batch. */
export function northBridge(b:Batch,input:NorthBridgeInput){
 const f=bridgeFrame(input.ring),N=NORTH_BRIDGE,deck=input.deck;
 const pierParts=N.piers.map(([s0,s1],i)=>{
  const ring=bridgeBand(f,s0,s1,.5,-f.width((s0+s1)/2)/2,f.width((s0+s1)/2)/2);
  return northPier(b,f,deck,s0,s1,i===0?input.seatTop:input.ground(ring)-.15);
 });
 // The extreme north end is over platforms. Close the high ends of the girders with a diaphragm.
 const northEnd=[f.at(0,0),f.at(0,1),f.at(1,1),f.at(1,0)];
 const underDeck=(p:Pt)=>deck(p)-N.deckDepth;
 bridgePrism(b,northEnd,p=>underDeck(p)-N.rib.depth-N.rise-.12,underDeck,NORTH_PAINT.stone[3]);

 // The ground meets the south abutment beyond the third span.
 const s=N.spans[2][1],end=[f.at(s,0),f.at(s,1),f.at(f.length,1),f.at(f.length,0)];
 // dressed as the river piers (coursed stone, pilasters, impost and cornice: R-wv1-a), so the third span springs from masonry
 pierParts.push(northPier(b,f,deck,s,f.length,input.ground(end)-.15));

 const ribs=N.spans.flatMap(([a,c])=>Array.from({length:N.ribsPerSpan},(_,i)=>{
  const t=.04+i*.92/(N.ribsPerSpan-1);
  return northGirder(b,f,deck,a,c,t,i===0||i===N.ribsPerSpan-1);
 }));
 northDeckEdges(b,f,deck,false);
 const archEnd=b.count;
 northDeckEdges(b,f,deck,true);
 return {frame:f,piers:pierParts,ribs,archEnd};
}

export interface WaverleyBridgeInput {ring:Pt[];deck:Deck;columns:{s:number;cols:number[][]}[];ground?:(x:number,z:number)=>number}
/** Waverley Bridge below and beside its deck: plate-girder fascia, columns on the island platforms at its six support lines, balustrade. */
export function waverleyBridge(b:Batch,input:WaverleyBridgeInput){
 const f=bridgeFrame(input.ring),up:V3=[0,1,0],deck=input.deck,columns:{x:number;z:number;bottom:number;top:number}[]=[];
 for(const line of input.columns){
  const ax=dir(f.at(line.s,0),f.at(line.s,1)),az:V3=[-ax[2],0,ax[0]];
  for(const [x,z] of line.cols){const top=deck([x,z])-NORTH_BRIDGE.deckDepth,bottom=WAVERLEY_LEVELS.platform;
   const K=WAVERLEY_BRIDGE_COLUMN;obox(b,[x,(bottom+top)/2,z],ax,up,az,[K.shaft,(top-bottom)/2,K.shaft],C(BRIDGE_COLOURS.column));
   obox(b,[x,bottom+.15,z],ax,up,az,[K.base,.15,K.base],C(BRIDGE_COLOURS.column));
   obox(b,[x,top-.12,z],ax,up,az,[.5,.12,.5],C(BRIDGE_COLOURS.column));
   columns.push({x,z,bottom,top});}
 }
 fascia(b,f,deck,BRIDGE_COLOURS.girder,1.8);
 parapets(b,f,deck);
 const ramp=input.ground?marketStreetRamp(b,f,deck,input.ground):null;
 return {frame:f,columns,ramp};
}

/**
 * The approach toward Market Street: the road runs on from the bridge's south end on its own line between masonry retaining walls,
 * graded from the deck to where the ground meets it (ASSUMED: straight on, the end width, walls 0.5 m with a 1.1 m parapet; R-wv2-b2
 * shows the walled approach). Returns the road's centre profile and footprint for the tests.
 */
export function marketStreetRamp(b:Batch,f:Frame,deck:Deck,ground:(x:number,z:number)=>number){
 const L=f.length,e0=f.at(L,0),e1=f.at(L,1),c0=f.at(L,.5),c1=f.at(L-5,.5),u=[(c0[0]-c1[0])/5,(c0[1]-c1[1])/5];
 const at=(k:number,t:number):Pt=>{const e=[e0[0]+(e1[0]-e0[0])*t,e0[1]+(e1[1]-e0[1])*t];return [e[0]+u[0]*k,e[1]+u[1]*k];};
 const y0=deck(c0),high=(k:number)=>Math.max(...[0,.25,.5,.75,1].map(t=>{const p=at(k,t);return ground(p[0],p[1]);}));
 let K=0;while(K<40&&high(K)<y0-.05)K+=1;
 const yK=Math.max(y0-.05,high(K)),road=(k:number)=>y0+(yK-y0)*k/Math.max(1,K);
 const footprint:Pt[]=[at(0,0),at(K,0),at(K,1),at(0,1)],profile:{k:number;y:number;ground:number}[]=[];
 for(let k=0;k<K;k+=2){const k1=Math.min(K,k+2),ya=road(k),yb=road(k1);
  const low=Math.min(...[0,.5,1].flatMap(t=>[at(k,t),at(k1,t)]).map(p=>ground(p[0],p[1])))-.15;
  const q=(kk:number,t:number,y:number):V3=>{const p=at(kk,t);return [p[0],y,p[1]];};
  b.poly([q(k,.03,ya),q(k,.97,ya),q(k1,.97,yb),q(k1,.03,yb)],undefined,{facing:[0,1,0],color:C(0x56585b)});
  b.poly([q(k,.03,ya),q(k1,.03,yb),q(k1,.97,yb),q(k,.97,ya)],undefined,{facing:[0,-1,0],color:C(BRIDGE_COLOURS.pier)});
  for(const t of [.015,.985]){const a=at(k,t),c=at(k1,t),ym=(ya+yb)/2;
   wallBox(b,a,c,low,ym+1.1-.12,.25,C(BRIDGE_COLOURS.pier),.01);wallBox(b,a,c,ym+1.1-.12,ym+1.1,.32,C(BRIDGE_COLOURS.coping),.01);}
  const m=at((k+k1)/2,.5);profile.push({k:(k+k1)/2,y:(ya+yb)/2,ground:ground(m[0],m[1])});
 }
 return {length:K,footprint,profile,start:y0,end:yK};
}
