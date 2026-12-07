// W1 station, S3 surrounds: the retaining wall along the station's south side, from west of North Bridge to the east end (the East Market
// Street / Market Street side). The DTM rises 3-23 m south of the railway here. Blended down from the station floor over 40 m
// (station-railway.ts stationGround), that rise drew a brown earth bank inside the station: under North Bridge's south span in
// wv-platform-11-east and wv-platform-5-west, and beyond the pier in wv-platform-signal (round-1 platforms score, section 3).
// The station is walled on that side instead (HES LB30270: "masonry walls"; R-wv1-b2 shows the coursed sandstone wall along the tracks).
// North of the wall line the ground is the station floor; south of it the ground is the source's own (no blend). A terrace slab tops the
// wall back to `slab` metres, so the 8 m terrain grid's step behind the wall is hidden from every side.
//
// The line is MEASURED (lead's ruling, station rubric: the wall may follow the LiDAR step): read off the DTM (data/waverley-terrain.json,
// Scottish Phase V), it follows where the ground first stands about 2 m above the rails, at least 15 m south of the southmost track. It
// starts at x 92: further west the ground beside Market Street is drawn as before (round 2: the west end stood up as a block at the left
// edge of wv-roof-from-north-bridge). It passes under North Bridge just north of the bridge's south abutment (frontage's
// NORTH_BRIDGE: the abutment begins 165.55 m along the bridge, about z 74.5). No wall is drawn inside a bridge's outline, so the piers and
// the abutment keep their footprints; the abutment's foot follows the floor down.
import type {Pt} from '../../core/geo.ts';
import type {Terrain} from '../../core/terrain.ts';
import {Batch} from './materials.ts';
import {WAVERLEY_LEVELS} from './waverley-mesh.ts';

export const WAVERLEY_SOUTH_WALL={
 /** The wall's face, west to east (local metres, z south). MEASURED (see the header). */
 line:[[92,67.6],[100,68],[128,75],[160,73],[170,52],[200,38],[240,30],[290,14],[320,0]] as Pt[],
 /** The floor runs this far behind the face (so no 8 m terrain cell in front of the wall reaches the risen ground); the terrace slab
  *  this far (past every such cell). Metres. */
 floor:12,slab:20,
 /** The wall fades into the ground over this many metres at each end. */
 taper:10,
 /** Parapet over the terrace: 1.0 m high, 0.35 m thick, under a cope 0.2 m deep projecting 0.12 m; pieces of the face about 4 m. ASSUMED. */
 parapet:1,parapetDepth:.35,piece:4,cope:.2,copeOut:.12,
 /** The paved apron in front of the wall, out toward the tracks, stopping this far short of a track's centre line (m); at most `apron`. */
 trackClear:2.4,apron:25,
} as const;

const inRing=(p:Pt,r:readonly Pt[]):boolean=>{let yes=false;for(let i=0,j=r.length-1;i<r.length;j=i++)if((r[i][1]>p[1])!==(r[j][1]>p[1])&&p[0]<(r[j][0]-r[i][0])*(p[1]-r[i][1])/(r[j][1]-r[i][1])+r[i][0])yes=!yes;return yes;};
/** Signed distance from the wall's face (positive south, behind it) and the along-line weight (1 inside, 0 beyond the tapered ends). */
export function southWallSide(x:number,z:number):{s:number;w:number}{
 const L=WAVERLEY_SOUTH_WALL.line;let best=Infinity,s=0;
 for(let i=0;i+1<L.length;i++){
  const a=L[i],b=L[i+1],dx=b[0]-a[0],dz=b[1]-a[1],l2=dx*dx+dz*dz,t=Math.max(0,Math.min(1,((x-a[0])*dx+(z-a[1])*dz)/l2)),px=a[0]+dx*t,pz=a[1]+dz*t,d=Math.hypot(x-px,z-pz);
  if(d<best){best=d;const cross=dx*(z-a[1])-dz*(x-a[0]);s=cross>=0?d:-d;}
 }
 const T=WAVERLEY_SOUTH_WALL.taper,x0=L[0][0],x1=L.at(-1)![0],e=Math.min(x-x0,x1-x),w=e<=0?0:e>=T?1:(e/T)*(e/T)*(3-2*e/T);
 // Only the band near the line counts (the line is a wall, not a half-plane): north of it within 60 m, south within the slab and a cell.
 return {s,w:s<-60||s>WAVERLEY_SOUTH_WALL.slab+16?0:w};
}
/** The drawn ground with the wall: `g` the station's blended ground, `source` the DTM with the bridge decks taken out (waverleyUnbridged). */
export function walledGround(g:Pick<Terrain,'heightAt'>,source:Pick<Terrain,'heightAt'>):(x:number,z:number)=>number{
 const W=WAVERLEY_SOUTH_WALL,floor=WAVERLEY_LEVELS.ground;
 return (x,z)=>{
  const h=g.heightAt(x,z),{s,w}=southWallSide(x,z);if(w===0)return h;
  const want=s<=W.floor?floor:Math.max(floor,source.heightAt(x,z));
  return h+(want-h)*w;
 };
}
/** The paving colour of the terrace and the apron (dark grey setts and asphalt, as the station's cab roads; ASSUMED). */
// W37 C6 (both city baselines, af54d1be: wv-overview's "blank white ground patch", x 725-945, y 460-510; MEASURED, Node raycast: it is this
// paving, (190,189,187) in the capture: the vertex colour is linear, so .32 drew a pale grey-white, not the dark setts meant): .32 to .17,
// a mid grey about the city paving's (GROUND_COLOURS.paved). It stays above twice the cab road's asphalt (waverley-w26-platforms.test.ts:80
// pins WAVERLEY_W26_CAB_ROAD.color under half of this), which is as dark as it may go without a ruling. ASSUMED.
export const SOUTH_WALL_PAVING=[.17,.17,.165] as const;
/** The wall (sandstone, UVs in metres: `wall`) and its paved terrace and apron (vertex-coloured: `paving`); nothing inside `cutouts` (the bridges). */
export function southWallBatches(ground:Pick<Terrain,'heightAt'>,cutouts:readonly (readonly Pt[])[],tracks:readonly (readonly [Pt,Pt])[]=[]):{wall:Batch;paving:Batch}{
 const W=WAVERLEY_SOUTH_WALL,b=new Batch(),pv=new Batch({colored:true,uv:false}),y0=WAVERLEY_LEVELS.ground,L=W.line,grey=[...SOUTH_WALL_PAVING] as [number,number,number];
 const trackDist=(p:Pt):number=>{let best=Infinity;for(const [a,c]of tracks){const dx=c[0]-a[0],dz=c[1]-a[1],l=dx*dx+dz*dz,t=l?Math.max(0,Math.min(1,((p[0]-a[0])*dx+(p[1]-a[1])*dz)/l)):0;best=Math.min(best,Math.hypot(p[0]-a[0]-t*dx,p[1]-a[1]-t*dz));}return best;};
 let along=0;
 for(let i=0;i+1<L.length;i++){
  const a=L[i],c=L[i+1],len=Math.hypot(c[0]-a[0],c[1]-a[1]),u:Pt=[(c[0]-a[0])/len,(c[1]-a[1])/len],n:Pt=[-u[1],u[0]],k=Math.max(1,Math.round(len/W.piece)),pl=len/k,rotY=Math.atan2(-u[1],u[0]);
  for(let j=0;j<k;j++,along+=pl){
   const p0:Pt=[a[0]+u[0]*pl*j,a[1]+u[1]*pl*j],p1:Pt=[a[0]+u[0]*pl*(j+1),a[1]+u[1]*pl*(j+1)],m:Pt=[(p0[0]+p1[0])/2,(p0[1]+p1[1])/2];
   if([p0,p1,m].some(q=>cutouts.some(r=>inRing(q,r))))continue;
   const back=(q:Pt,d:number):Pt=>[q[0]+n[0]*d,q[1]+n[1]*d],{w}=southWallSide(m[0],m[1]);
   // The terrace: the ground at the slab's back edge (the highest of three samples), faded with the wall at its ends.
   const top=y0+(Math.max(...[p0,m,p1].map(q=>{const r=back(q,W.slab);return ground.heightAt(r[0],r[1]);}))-y0)*w+.05;if(top-y0<.3)continue;
   const s0=back(p0,W.slab),s1=back(p1,W.slab),tp=top+W.parapet;
   // Face (toward the station) and the parapet's back and top, UVs in metres (along, up) for the coursing.
   b.poly([[p0[0],y0,p0[1]],[p1[0],y0,p1[1]],[p1[0],tp,p1[1]],[p0[0],tp,p0[1]]],[[along,y0],[along+pl,y0],[along+pl,tp],[along,tp]],{normal:[-n[0],0,-n[1]]});
   const q0=back(p0,W.parapetDepth),q1=back(p1,W.parapetDepth);
   b.poly([[q1[0],top,q1[1]],[q0[0],top,q0[1]],[q0[0],tp,q0[1]],[q1[0],tp,q1[1]]],[[along+pl,top],[along,top],[along,tp],[along+pl,tp]],{normal:[n[0],0,n[1]]});
   // The cope along the parapet's top, projecting both sides.
   const cm=back(m,W.parapetDepth/2);b.box([cm[0],tp+W.cope/2,cm[1]],[pl+.02,W.cope,W.parapetDepth+2*W.copeOut],{rotY,skip:['-y','+x','-x']});
   // The pilasters are in the wall's map (waverley-station-textures.ts ashlar: one every 7.2 m), not geometry (round 3: the triangle cap).
   // The terrace's paving behind the parapet, and the apron in front of the wall out toward the tracks.
   pv.poly([[q0[0],top,q0[1]],[q1[0],top,q1[1]],[s1[0],top,s1[1]],[s0[0],top,s0[1]]],undefined,{normal:[0,1,0],color:grey});
   const reach=Math.max(0,Math.min(W.apron,...[p0,m,p1].map(q=>trackDist(q)-W.trackClear)));
   if(reach>.5){const f0=back(p0,-reach),f1=back(p1,-reach),ya=y0+.02;pv.poly([[f0[0],ya,f0[1]],[f1[0],ya,f1[1]],[p1[0],ya,p1[1]],[p0[0],ya,p0[1]]],undefined,{normal:[0,1,0],color:grey});}
  }
 }
 return {wall:b,paving:pv};
}
