// Waverley wave 52, Castle crag top broken (C6, C1; both 18d8ca11 city baselines: "Castle crag top (480-1170, 395-420): it still runs at
// one even height"; the w51 cragbreak p2 landing scorer: "The crag top runs as one straight line at y~395-410 from x480 to x1170. It needs
// real outcrops in the geometry: knolls that rise 3-8 m into the wall foot"). Owner's ruling 2026-12-02: the crag may be rebuilt toward
// R-wv3-a. Rock outcrops and buttresses stand out from the wall foot at their own heights, widths and spacing, some rising well up the
// curtain's face, some barely over the crag top, so the rock's line under the walls steps up and down. Drawn into the crag's own batch
// (waverley-castle-crag): the same basalt, relief, w50 jointing, w51 groups and the night flood; no new draw.
import type {Terrain} from '../../core/terrain.ts';
import * as THREE from 'three';
import type {Batch} from './materials.ts';

type V3=[number,number,number];

/** The outcrops: anchor `at` (world x, z) on the crag's top under the walls, MEASURED by a Node raycast from the frozen castle-view eye
 *  (the crag's first hit down each screen column, main 18d8ca11; `sx` the screen column, for the reader); `h` m it rises over the ground
 *  there, `w` m its half-width along the wall, `d` m it stands out from the wall foot. The heights, widths and spacing ASSUMED after
 *  R-wv3-a (MEASURED in memory there: rock rising into the walls' feet at different heights, some masses reaching a third to most of the way up
 *  the curtain's visible face (6-9 m, MEASURED: 20-30 px over the crag top at ~0.31 m a pixel), others low, the line stepping down to the right); spaced 13-23 m (40-75 px at the view's ~0.31 m a pixel) and no two
 *  neighbours within 2 m of the same height, so no rhythm repeats. `sink` m the foot goes into the crag; `seg` points round the front;
 *  `rough` m the crown's points jitter up and down (share of h) and out (m); `waist` and `crown` the mid and top rings' share of the
 *  footprint, `back` m the footprint reaches back behind the anchor (into the 2 m wall, never through it). */
export const CRAG_TOP_W52={
 outcrops:[
  {sx:505,at:[-549.7,339.2],h:5,w:6,d:4},
  {sx:548,at:[-566.0,335.0],h:2.4,w:5,d:3},
  {sx:600,at:[-583.5,322.0],h:4.8,w:7,d:5},
  {sx:652,at:[-599.5,335.0],h:2.6,w:4.5,d:3.5},
  {sx:722,at:[-619.6,306.8],h:6.5,w:6,d:5},
  {sx:772,at:[-634.0,302.0],h:3.6,w:8,d:4},
  {sx:822,at:[-646.8,298.2],h:8,w:6.5,d:5},
  // pass 2 (landing scorer, cbc2ba0a2: the top still nearly level over x 870-1000 and 1060-1150, the x 1020-1060 hump alone): the right-hand
  // run filled; over x 870-930 no crag is drawn (the wall stands on the ground cover), so a low, wide shoulder there, then the rest rising
  // and falling. Anchors at x 878 and 912 on the wall foot line between the MEASURED x 850 and 940 points (interpolated).
  {sx:878,at:[-660.9,288.6],h:4.5,w:9,d:6},
  {sx:912,at:[-671.1,292.1],h:7.5,w:6,d:4.5},
  // pass 3 (landing scorer on e18b3f89c: a spire at x 990-1012, its tip at y ~388, nearly to the parapet): x 1000 8 to 4.6 m and a
  // rounded knob (`knob`), its neighbours re-spaced in height (958 4.5 to 2.4; 1038 5.5 to 7, also a knob)
  // W53 (cragscrub; the pass-3 landing scorer: "a flat overhanging slab over a dark slot at x 957-987 y 408-420"): a low rounded knob
  // flush with the block under it (d 4 to 2, w 6 to 4.5), not a slab standing out over the gap
  // W53 pass 2 (landing scorer on f57d3acae: "dome-shaped rock knobs rise onto the curtain-wall face at x 982-1015 and 1027-1050, y 395-412
  // ... blisters"): the x 1000 knob down to 2.4 m (under the wall foot), x 1038 7 to 4.5 m and angular (no knob), x 958 2.4 to 4.6 m
  // angular, still flush (d 2), so the heights still step by 2 m or more
  {sx:958,at:[-682.2,286.4],h:4.6,w:4.5,d:2},
  {sx:1000,at:[-695.5,293.6],h:2.4,w:6,d:4.5,knob:true},
  {sx:1038,at:[-707.5,297.0],h:4.5,w:5,d:4},
  {sx:1070,at:[-713.4,290.7],h:10.5,w:6,d:4.5}, // (own capture cragtop3: at 8.5 m it rose only 5 px over BASE here; the ground under the anchor sits ~3 m under the crag's top)
  {sx:1100,at:[-719.7,287.2],h:4.5,w:5,d:4},
  {sx:1135,at:[-726.9,283.5],h:7,w:6,d:4},
 ] as const,
 sink:3,seg:9,rough:[.22,.6] as [number,number],waist:.82,crown:.48,back:1.2,
 /** pass 3: a knob's crown share, jitter, end drop and waist height (shares). ASSUMED. `upper` the normal's rise (n.y) on the outcrops' (W53: not the blocks' sides, upright again)
  *  upper band and the blocks' sides, so the w49 scrub (which keeps to faces under about 60 degrees, CRAG_UPPER_W50.slope) grows on the
  *  crowns and in the joints between blocks (landing scorer on e18b3f89c: x 870-1170 y 395-485 green 1.9% against BASE's 3.1%). `right`:
  *  from this screen column the outcrops and blocks drop w50's vertical jointing for the baked relief's diagonal ledges (the scorer: pale
  *  verticals at x 927-1050 read as a palisade; R-wv3-a's rock under the right-hand walls steps down in diagonal ledges). */
 // (W54 pass 1b moved `right` to 1001 for the x 958 and 1000 knobs' cover; pass 2 back to 927: the knobs bare rock, no moss caps)
 knobForm:{crown:.72,rough:.06,ends:.1,waist:.62},upper:.5,right:927,
 /** Pass 2 (landing scorer, cbc2ba0a2: the face x 480-1170 y 420-520 still "a vertical palisade of near-identical columns of one height";
  *  R-wv3-a: the rock in blocks standing out and back, a large shoulder sloping down to the right under the walls): rock blocks standing
  *  proud of the face at their own depths. `at` the face point (world x, z) MEASURED by a Node raycast from the frozen eye (main 18d8ca11 +
  *  this item, the screen column `sx` at y 455-485); `top` its crown (world y m), `w` m wide, `d` m proud of the face (the gaps between them
  *  then read as recesses), `slope` its crown's fall to the screen's right (m per m), the shoulder's blocks stepping down from under the
  *  wall at x 1005 to x 1155. Their feet go `foot` m into the slope below; their backs `back` m into the face. ASSUMED forms. */
 blocks:[
  {sx:495,at:[-553,316],top:50,w:9,d:3,slope:.1},
  {sx:520,at:[-562,311],top:45,w:7,d:5,slope:-.15},
  {sx:540,at:[-567,308],top:53,w:6,d:1.5,slope:0},
  {sx:585,at:[-580,311],top:49,w:11,d:4,slope:.12},
  {sx:630,at:[-593,307],top:55,w:7,d:2.5,slope:-.1},
  {sx:660,at:[-602,300],top:44,w:9,d:5,slope:.08},
  {sx:690,at:[-610,296],top:51,w:10,d:3,slope:-.12},
  {sx:750,at:[-626,294],top:47,w:8,d:4.5,slope:.15},
  // W54 (cragscrub; the W53 pass-3 landing scorer on b08836336: BASE's moss mass at x 870-1000 y 435-500 "largely gone", green 24.9% to
  // 17.4%, and "rectangular olive panels with dark round spots and straight vertical edges" at x 783-798 y 445-462 and x 818-841 y 462-482,
  // the scrub filling one block face): no blocks over x 780-830 or 870-1000 (sx 800, 820, 900, 950, 975 dropped; x 850 kept), so the face there is
  // BASE's again, its moss in irregular masses; the stepped top line stays with the outcrops over it
  {sx:850,at:[-651,281],top:50,w:7,d:3.5,slope:-.15},
  {sx:1005,at:[-688,273],top:54,w:10,d:4.5,slope:.3},
  {sx:1045,at:[-700,276],top:51,w:9,d:5.5,slope:.3},
  {sx:1085,at:[-708,274],top:48,w:10,d:5,slope:.3},
  {sx:1120,at:[-718,278],top:45,w:9,d:4.5,slope:.3},
  {sx:1155,at:[-732,285],top:42,w:8,d:3.5,slope:.3},
 ] as const,
 blockFoot:1.5,blockBack:2,
 /** the lowest a block's foot goes (world y m): the Castle's rock stays over y 15 (waverley-city-w6-castle.test.ts, the precinct test); the
  *  shoulder's fronts reached the gardens' ground at 15 m. ASSUMED. */
 floor:16} as const;

const hash=(a:number,b:number,k:number)=>{const s=Math.sin(a*12.9898+b*78.233+k*37.719)*43758.5453;return s-Math.floor(s);};

/** The outward direction at (x, z): where the ground falls fastest (the crag's face), horizontal, unit. */
function outward(ground:Pick<Terrain,'heightAt'>,x:number,z:number):[number,number]{
 const e=3,gx=ground.heightAt(x+e,z)-ground.heightAt(x-e,z),gz=ground.heightAt(x,z+e)-ground.heightAt(x,z-e),l=Math.hypot(gx,gz);
 return l>1e-6?[-gx/l,-gz/l]:[0,-1];
}

/** One outcrop's three rings (foot, waist, crown) over a half-ellipse footprint in front of the anchor; returns its points. */
export function cragTopRings(o:{at:readonly [number,number];h:number;w:number;d:number;knob?:boolean},ground:Pick<Terrain,'heightAt'>):V3[][]{
 const C=CRAG_TOP_W52,[x,z]=o.at,[ox,oz]=outward(ground,x,z),tx=-oz,tz=ox,y0=ground.heightAt(x,z),n=C.seg;
 const ring=(share:number,y:(k:number)=>number,k0:number):V3[]=>{const r:V3[]=[];
  for(let k=0;k<n;k++){const a=-Math.PI/2+Math.PI*k/(n-1),j=k===0||k===n-1?0:(hash(x,z,k0+k)-.5)*2*C.rough[1]*share;
   // the footprint's back edge (the two ends) reaches `back` m behind the anchor, into the wall; the front a half-ellipse
   const along=Math.sin(a)*o.w*share,out=Math.cos(a)*(o.d*share+j)-C.back*(1-Math.cos(a));
   r.push([x+tx*along+ox*out,y(k),z+tz*along+oz*out]);}
  return r;};
 // a knob: a broad crown (K.crown of the footprint), little jitter, its ends barely lower, its waist higher: rounded, not a spike
 const K=C.knobForm,kn=!!o.knob,crownY=(k:number)=>y0+o.h*(1-(kn?K.rough:C.rough[0])*hash(x,z,40+k)-(k===0||k===n-1?(kn?K.ends:.25):0));
 return [ring(1,()=>y0-C.sink,0),ring(C.waist,k=>y0+o.h*((kn?K.waist:.45)+.15*(hash(x,z,20+k)-.5)),10),ring(kn?K.crown:C.crown,crownY,30)];
}

/** One block's plan (back left, front left, prow, front right, back right: the back `blockBack` m into the face, the front `d` m out,
 *  the prow a little further) and its crown and foot heights at each plan point. */
export function cragBlockW52(o:{at:readonly [number,number];top:number;w:number;d:number;slope:number},ground:Pick<Terrain,'heightAt'>):{plan:[number,number][];top:number[];foot:number[]}{
 const C=CRAG_TOP_W52,[x,z]=o.at,[ox,oz]=outward(ground,x,z),tx=-oz,tz=ox,P=(al:number,out:number):[number,number]=>[x+tx*al+ox*out,z+tz*al+oz*out];
 const j=(k:number)=>(hash(x,z,60+k)-.5);
 const plan=[P(-o.w/2,-C.blockBack),P(-o.w*.42,o.d*(1+.2*j(1))),P(o.w*.1*j(2),o.d*1.15),P(o.w*.42,o.d*(1+.2*j(3))),P(o.w/2,-C.blockBack)];
 // the crown falls `slope` m per m to the screen's right (world -x), jittered a little per corner
 const top=plan.map(([px],k)=>o.top-o.slope*(x-px)+.5*j(10+k)),foot=plan.map(([px,pz])=>Math.max(ground.heightAt(px,pz)-C.blockFoot,C.floor));
 return {plan,top:top.map((t,k)=>Math.max(t,foot[k]+1)),foot};
}

/** The crag's mean vertex colour within `r` m (plan) of (x, z) in batch `b` (white if none): an outcrop takes its neighbours' tone. */
function localTone(b:Batch,x:number,z:number,r=10):[number,number,number]{
 const s=[0,0,0];let n=0;
 if(b.colored)for(let v=0;v<b.positions.length;v+=3)if(Math.hypot(b.positions[v]-x,b.positions[v+2]-z)<r){for(let k=0;k<3;k++)s[k]+=b.colors[v+k];n++;}
 return n?[s[0]/n,s[1]/n,s[2]/n]:[1,1,1];
}

/** The outcrops into the crag's batch: the bands between rings and the crown's top, each band facing away from the outcrop's axis
 *  (so the end faces turn along the wall, not inward); UVs in metres (u along the wall, v the height), the tone of the crag round it. */
export function cragTopW52(b:Batch,ground:Pick<Terrain,'heightAt'>):void{
 marks=[];
 const tones=CRAG_TOP_W52.outcrops.map(o=>localTone(b,o.at[0],o.at[1]));
 CRAG_TOP_W52.outcrops.forEach((o,i)=>{const R=cragTopRings(o,ground),[ox,oz]=outward(ground,o.at[0],o.at[1]),color=tones[i]!;
  const uv=(p:V3):[number,number]=>[-oz*p[0]+ox*p[2],p[1]];
  const v0=b.count;
  for(let r=1;r<R.length;r++)for(let k=1;k<R[r].length;k++){
   const q=[R[r-1][k-1],R[r-1][k],R[r][k],R[r][k-1]],mx=q.reduce((s,p)=>s+p[0],0)/4-o.at[0],mz=q.reduce((s,p)=>s+p[2],0)/4-o.at[1];
   // pass 3: the upper band (waist to crown) faces out and up (CRAG_TOP_W52.upper), so scrub grows on the crown
   b.poly(q,q.map(uv),r===2?{normals:q.map(()=>tilt(mx+ox,mz+oz)),color}:{facing:[mx+ox,.3*Math.hypot(mx,mz),mz+oz],color});}
  b.poly(R.at(-1)!,R.at(-1)!.map(uv),{facing:[0,1,0],color});mark(b,v0,o.sx);});
 // pass 2: the face's blocks (CRAG_TOP_W52.blocks): four upright faces round the front (no back: it is in the face) and the crown
 const btones=CRAG_TOP_W52.blocks.map(o=>localTone(b,o.at[0],o.at[1],14));
 CRAG_TOP_W52.blocks.forEach((o,i)=>{const {plan,top,foot}=cragBlockW52(o,ground),color=btones[i]!,cx=plan.reduce((s,p)=>s+p[0],0)/5,cz=plan.reduce((s,p)=>s+p[1],0)/5;
  const v0=b.count;
  for(let k=1;k<plan.length;k++){const p=plan[k-1]!,q=plan[k]!,mx=(p[0]+q[0])/2-cx,mz=(p[1]+q[1])/2-cz,len=Math.hypot(q[0]-p[0],q[1]-p[1]);
   const f:V3[]=[[p[0],foot[k-1]!,p[1]],[q[0],foot[k]!,q[1]],[q[0],top[k]!,q[1]],[p[0],top[k-1]!,p[1]]];
   // W53 (cragscrub; both pass-3 landing scorers: the scrub on the tilted sides read as "vertical yellow-green streaks ... painted
   // stripes"): every face upright; the tufts sit on ledge lines across them instead (waverley-cragscrub-w53.ts)
   b.poly(f,[[0,foot[k-1]!],[len,foot[k]!],[len,top[k]!],[0,top[k-1]!]],{facing:[mx,0,mz],color});}
  const crown:V3[]=plan.map(([px,pz],k)=>[px,top[k]!,pz]);b.poly(crown,crown.map(p=>[p[0],p[2]] as [number,number]),{facing:[0,1,0],color});mark(b,v0,o.sx);});
}

/** A normal facing (x, z) horizontally, risen to n.y CRAG_TOP_W52.upper. */
function tilt(x:number,z:number):V3{const l=Math.hypot(x,z)||1,u=CRAG_TOP_W52.upper,h=Math.sqrt(1-u*u);return [x/l*h,u,z/l*h];}

/** Pass 3: the outcrops' and blocks' vertices in the crag's batch, each with its mark: CRAG_TOP_MARK.plain (no w51 ledge cushions: the
 *  landing scorer on e18b3f89c read two identical dark domes on the shoulder blocks, x 1077-1110 y 462-478, as topiary by day and holes
 *  by night) or, from screen column CRAG_TOP_W52.right on, CRAG_TOP_MARK.relief (no cushions and no w50 jointing either). Carried to the
 *  shader in the crag's own `cragTopMark` attribute (cragTopMarkW52); 0 on all other rock. */
export const CRAG_TOP_MARK={plain:1,relief:2} as const;
let marks:{from:number;to:number;mark:number}[]=[];
function mark(b:Batch,from:number,sx:number):void{marks.push({from,to:b.count,mark:sx>=CRAG_TOP_W52.right?CRAG_TOP_MARK.relief:CRAG_TOP_MARK.plain});}
/** Sets a rock program's geometry's `cragTopMark` attribute: 0, and on the crag (`own`) the marks of the last cragTopW52 call (the ground's
 *  rock carries the zeros, so no program reads a stale generic attribute); returns how many vertices it marked. */
export function cragTopMarkW52(g:THREE.BufferGeometry,own=true):number{
 const n=g.getAttribute('position').count,a=new Float32Array(n);let k=0;
 if(own)for(const m of marks)for(let i=m.from;i<m.to&&i<n;i++){a[i]=m.mark;k++;}
 g.setAttribute('cragTopMark',new THREE.Float32BufferAttribute(a,1));
 // W53 (cragscrub; own capture cs2: a block side's vertices share their crown's position, so W39's turf weight (castleVegWeights, keyed
 // by position) ran green down the whole upright face, a vertical streak at x 1030-1045 y 425-480): no turf on the marked upright faces
 const veg=g.getAttribute('castleVeg'),N=g.getAttribute('normal');
 // W54 pass 2 (landing scorer on 4338bf102: green caps on the knob crowns glowing under the night flood): none on any marked vertex
 if(own&&veg&&N)for(let i=0;i<n;i++)if(a[i]>0)veg.setX(i,0);
 return k;
}
