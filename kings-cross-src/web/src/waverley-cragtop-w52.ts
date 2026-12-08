// Waverley wave 52, Castle crag top broken (C6, C1; both 18d8ca11 city baselines: "Castle crag top (480-1170, 395-420): it still runs at
// one even height"; the w51 cragbreak p2 landing scorer: "The crag top runs as one straight line at y~395-410 from x480 to x1170. It needs
// real outcrops in the geometry: knolls that rise 3-8 m into the wall foot"). Owner's ruling 2026-12-02: the crag may be rebuilt toward
// R-wv3-a. Rock outcrops and buttresses stand out from the wall foot at their own heights, widths and spacing, some rising well up the
// curtain's face, some barely over the crag top, so the rock's line under the walls steps up and down. Drawn into the crag's own batch
// (waverley-castle-crag): the same basalt, relief, w50 jointing, w51 groups and the night flood; no new draw.
import type {Terrain} from '../../core/terrain.ts';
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
  {sx:960,at:[-682.2,286.4],h:5.5,w:6,d:4},
  {sx:1003,at:[-696.5,294.0],h:2.2,w:5,d:3},
  {sx:1038,at:[-707.5,297.0],h:7,w:7,d:5},
  {sx:1088,at:[-714.5,282.5],h:3.8,w:6,d:4},
  {sx:1128,at:[-724.5,282.5],h:6,w:5,d:4},
 ] as const,
 sink:3,seg:9,rough:[.22,.6] as [number,number],waist:.82,crown:.48,back:1.2} as const;

const hash=(a:number,b:number,k:number)=>{const s=Math.sin(a*12.9898+b*78.233+k*37.719)*43758.5453;return s-Math.floor(s);};

/** The outward direction at (x, z): where the ground falls fastest (the crag's face), horizontal, unit. */
function outward(ground:Pick<Terrain,'heightAt'>,x:number,z:number):[number,number]{
 const e=3,gx=ground.heightAt(x+e,z)-ground.heightAt(x-e,z),gz=ground.heightAt(x,z+e)-ground.heightAt(x,z-e),l=Math.hypot(gx,gz);
 return l>1e-6?[-gx/l,-gz/l]:[0,-1];
}

/** One outcrop's three rings (foot, waist, crown) over a half-ellipse footprint in front of the anchor; returns its points. */
export function cragTopRings(o:{at:readonly [number,number];h:number;w:number;d:number},ground:Pick<Terrain,'heightAt'>):V3[][]{
 const C=CRAG_TOP_W52,[x,z]=o.at,[ox,oz]=outward(ground,x,z),tx=-oz,tz=ox,y0=ground.heightAt(x,z),n=C.seg;
 const ring=(share:number,y:(k:number)=>number,k0:number):V3[]=>{const r:V3[]=[];
  for(let k=0;k<n;k++){const a=-Math.PI/2+Math.PI*k/(n-1),j=k===0||k===n-1?0:(hash(x,z,k0+k)-.5)*2*C.rough[1]*share;
   // the footprint's back edge (the two ends) reaches `back` m behind the anchor, into the wall; the front a half-ellipse
   const along=Math.sin(a)*o.w*share,out=Math.cos(a)*(o.d*share+j)-C.back*(1-Math.cos(a));
   r.push([x+tx*along+ox*out,y(k),z+tz*along+oz*out]);}
  return r;};
 const crownY=(k:number)=>y0+o.h*(1-C.rough[0]*hash(x,z,40+k)-(k===0||k===n-1?.25:0));
 return [ring(1,()=>y0-C.sink,0),ring(C.waist,k=>y0+o.h*(.45+.15*(hash(x,z,20+k)-.5)),10),ring(C.crown,crownY,30)];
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
 const tones=CRAG_TOP_W52.outcrops.map(o=>localTone(b,o.at[0],o.at[1]));
 CRAG_TOP_W52.outcrops.forEach((o,i)=>{const R=cragTopRings(o,ground),[ox,oz]=outward(ground,o.at[0],o.at[1]),color=tones[i]!;
  const uv=(p:V3):[number,number]=>[-oz*p[0]+ox*p[2],p[1]];
  for(let r=1;r<R.length;r++)for(let k=1;k<R[r].length;k++){
   const q=[R[r-1][k-1],R[r-1][k],R[r][k],R[r][k-1]],mx=q.reduce((s,p)=>s+p[0],0)/4-o.at[0],mz=q.reduce((s,p)=>s+p[2],0)/4-o.at[1];
   b.poly(q,q.map(uv),{facing:[mx+ox,.3*Math.hypot(mx,mz),mz+oz],color});}
  b.poly(R.at(-1)!,R.at(-1)!.map(uv),{facing:[0,1,0],color});});
}
