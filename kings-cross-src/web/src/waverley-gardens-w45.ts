// Wave 45, gardens (C3; city baselines 6e336ca8 s1 and s2):
//  1. s2: "Scott-view trees (x 170-570, y 370-580): a line of similar lollipop crowns" (R-wv3-b: crowns of many heights, spreads and
//     shapes, overlapping, some hung to the ground, trunks and limbs showing under others). Each mapped tree on the bank's top terrace
//     (WAVERLEY_W45_ROW.box) takes its own crown: a scale, a height and a width of its own, and one of three seats: hung low over its bole
//     (`low`, grown down from its top), lifted (`lifted`, its underside raised toward its trunk's top, more bole shown) or as placed. A
//     lifted tree's bole forks into two limbs (WAVERLEY_W45_LIMBS) spread across the Scott view, so they read under its crown.
//  2. Both: "the white-flowering shrub bank (castle view x 60-1000, y 565-610) reads as a band laid on the lawn": the bank broken by gaps
//     (WAVERLEY_W45_BANK), runs of shrubs left out along a noise across the bank, so the lawn shows between hedge runs.
// Crowns: instance matrices only (no triangles, no draws). Limbs: six more instances of the trunks' draw per lifted tree (two limbs of
// three tapering pieces, 8 triangles each). Bank: vertex lines in the bloom draw (no triangles). Sizes and seats are day and night alike, as W42's and W44's.
import * as THREE from 'three';

const f=(x:number)=>x.toFixed(3);
/** A seed in [0, 1) per tree and channel. */
export function w45Hash(x:number,z:number,k:number):number{const s=Math.sin(x*12.9898+z*78.233+k*37.719)*43758.5453;return s-Math.floor(s);}

type RowTree={x:number;z:number;y:number;height:number;kind:string;full?:boolean;garden?:boolean};
/** The Scott view's bank row: mapped trees with a trunk (not `full`) inside `box` ([x0, x1, z0, z1]; MEASURED, Node projection from the
 *  Scott eye: the row's crowns at view x 100-560, the near left tree at (-234, -26) left as it is). `scale`: each crown's size on its own
 *  seed; `tall`, `wide`: its height and width on two more (shape: tall ovals to broad domes). `seat`: the share hung `low` (its top kept,
 *  grown down past its bole; at least `lowGrow` of its height) and the share `lifted` (its foot raised by up to `lift` m, but never above
 *  `keep` m under its trunk's top, so the bole runs up into the leaves). Trees east of `nearMonument` (view x 440-575, beside the
 *  monument at x 575) are never widened. ASSUMED from R-wv3-b's proportions. */
export const WAVERLEY_W45_ROW={box:[-236,-186,-66,-27.5] as const,scale:[.82,1.28] as const,tall:[.85,1.35] as const,wide:[.85,1.2] as const,seat:{low:.3,lifted:.4},lowGrow:1.12,lift:1.6,keep:.6,nearMonument:-211,seed:451} as const;

export const inW45Row=(t:RowTree)=>{const b=WAVERLEY_W45_ROW.box;return t.kind==='tree'&&!t.full&&!t.garden&&t.x>=b[0]&&t.x<=b[1]&&t.z>=b[2]&&t.z<=b[3];};
export type W45Seat='low'|'lifted'|'placed';
export function w45Seat(t:{x:number;z:number}):W45Seat{const R=WAVERLEY_W45_ROW,s=w45Hash(t.x,t.z,R.seed+3);return s<R.seat.low?'low':s<R.seat.low+R.seat.lifted?'lifted':'placed';}

/** The crown's own scale, height and seat, applied to its instance matrix `m` (centre `cy`, vertical scale `hy`; the clumps reach about
 *  .45 of `hy` under the centre and .55 over it, MEASURED from spriteCrownGeometry as CROWN_LOW reads it). `trunkTop`: world y of the
 *  bole's top. The crown's x and z are kept (the fill and understorey tests find each crown at its tree). */
export function w45ScottCrown(t:RowTree,m:THREE.Matrix4,trunkTop:number):void{
 if(!inW45Row(t))return;const R=WAVERLEY_W45_ROW,p=new THREE.Vector3(),q=new THREE.Quaternion(),s=new THREE.Vector3();m.decompose(p,q,s);
 const k=R.scale[0]+(R.scale[1]-R.scale[0])*w45Hash(t.x,t.z,R.seed),seat=w45Seat(t);
 let ay=k*(R.tall[0]+(R.tall[1]-R.tall[0])*w45Hash(t.x,t.z,R.seed+1)),ax=k*(R.wide[0]+(R.wide[1]-R.wide[0])*w45Hash(t.x,t.z,R.seed+2));
 if(t.x>R.nearMonument)ax=Math.min(ax,1);
 const hy=s.y,bottom=p.y-.45*hy,top=p.y+.55*hy;
 if(seat==='low'){ay=Math.max(ay,R.lowGrow);p.y=top-.55*hy*ay;}
 else{// a lifted crown's underside at most `keep` under its bole's top (focused set: (-220, -38) stood only .5 m over it, so held down a little)
  const foot=seat==='lifted'?Math.min(bottom+R.lift,trunkTop-R.keep):bottom;
  // a lifted crown keeps its height unless the scale lowered it: grown from its new foot
  p.y=foot+.45*hy*ay;}
 s.set(s.x*ax,s.y*ay,s.z*ax);m.compose(p,q,s);
}

/** A lifted row tree's bole forks at `at` of its height into two limbs, `len` of it long, spread across the Scott view (azimuth square
 *  to the view's line, `eye` to `target`, give or take `jitter` rad) so the fork reads as a V under the crown, both tips inside the
 *  crown. ASSUMED (R-wv3-b: the park trees' boles fork two to four metres up). Landing scorer p1 (3ef2562bf: "straight, stiff V-forks
 *  with no taper or crook", Scott view x 215-290, y 400-520): each limb is `segs` pieces (`share` of its length each), leaning `lean`
 *  rad in turn (a sweep up toward the crown), each turned `crook` rad either way about the limb's line on its own seed (a crook), and
 *  `radius` of the bole in turn (a taper); each piece run `overlap` of its radius past both ends so no joint opens on a bend. Every lean
 *  under BELT_SPECIMEN.fork.lean (.5), which waverley-city-w27-gardens.test.ts counts as a specimen's limbs. ASSUMED. Landing scorer p2
 *  (77bdb1e39): a square-cut tip under its crown (Scott view x 283-292, y 486-494), and the bend and taper not reading: each piece some
 *  13 degrees steeper than the last and about half as thick, and the last piece run up until its tip stands `sink` m over the bole's
 *  top (a lifted crown's underside is at least WAVERLEY_W45_ROW.keep under that), so every tip ends in the leaves. ASSUMED.
 *  Own capture g5: a piece's square open end still showed where the next, half as thick, began (x 283-292, y 486-494): each piece now
 *  tapers along its length to the next piece's radius (the last to `tipTaper` of its own), so the limb runs as one tapering line.
 *  The taper rides in the instance: z scale over x scale is the piece's tip-to-foot ratio, which w45LimbTaper's vertex lines read. */
export const WAVERLEY_W45_LIMBS={at:.5,len:.6,share:[.38,.33,.29] as const,lean:[.49,.26,.03] as const,radius:[.85,.45,.24] as const,crook:.3,sink:.5,tipTaper:.5,overlap:1,jitter:.35,eye:[-240,10] as const,target:[-176,-51] as const} as const;
export const w45HasLimbs=(t:RowTree)=>inW45Row(t)&&w45Seat(t)==='lifted';
/** The trunk instances a tree's limbs add. */
export const w45LimbCount=(t:RowTree)=>w45HasLimbs(t)?2*WAVERLEY_W45_LIMBS.share.length:0;
/** The limb pieces' matrices for a tree (trunk foot y `y0`, length `th`, radius `tr`), limb by limb, from the fork up. */
export function w45Limbs(t:RowTree,y0:number,th:number,tr:number):THREE.Matrix4[]{
 const L=WAVERLEY_W45_LIMBS,up=new THREE.Vector3(0,1,0),vx=L.target[0]-L.eye[0],vz=L.target[1]-L.eye[1],base=Math.atan2(vx,-vz);
 const out:THREE.Matrix4[]=[];
 for(const side of [0,Math.PI]){const az0=base+side+L.jitter*(2*w45Hash(t.x,t.z,WAVERLEY_W45_ROW.seed+5+side)-1);
  const at=new THREE.Vector3(t.x,y0+th*L.at,t.z);
  L.share.forEach((sh,k)=>{const az=az0+L.crook*(2*w45Hash(t.x,t.z,WAVERLEY_W45_ROW.seed+11+side+k)-1)*(k>0?1:0),r=tr*L.radius[k];
   const dir=new THREE.Vector3(Math.sin(L.lean[k])*Math.cos(az),Math.cos(L.lean[k]),Math.sin(L.lean[k])*Math.sin(az));
   const len=k<L.share.length-1?th*L.len*sh:Math.max(th*L.len*sh,(y0+th+L.sink-at.y)/dir.y); // the last piece up into the leaves
   out.push(new THREE.Matrix4().compose(at.clone().addScaledVector(dir,len/2),new THREE.Quaternion().setFromUnitVectors(up,dir),new THREE.Vector3(r,len+2*L.overlap*r,r*(k<L.share.length-1?L.radius[k+1]/L.radius[k]:L.tipTaper))));
   at.addScaledVector(dir,len);});}
 return out;
}

/** The bark program's vertex lines (waverley-city-ground.ts, after barkNight): an instance whose z scale is under its x scale (a
 *  W45 limb piece; every other trunk is round, sx = sz) is drawn round at its foot's radius (sx) and tapered to sz at its tip. */
export function w45LimbTaper<M extends THREE.Material>(m:M):M{
 const before=m.onBeforeCompile,key=m.customProgramCacheKey();m.customProgramCacheKey=()=>`${key}+w45-limb-taper`;
 m.onBeforeCompile=(sh,r)=>{before.call(m,sh,r);
  sh.vertexShader=sh.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
 #ifdef USE_INSTANCING
 { float w45K = length( instanceMatrix[ 2 ].xyz ) / max( length( instanceMatrix[ 0 ].xyz ), 1e-6 ); // W45 C3: a limb piece's taper (waverley-gardens-w45.ts)
  if ( w45K < 0.99 ) { float w45T = clamp( position.y + 0.5, 0.0, 1.0 ); transformed.x *= mix( 1.0, w45K, w45T ); transformed.z *= mix( 1.0 / w45K, 1.0, w45T ); } }
 #endif`);};
 return m;
}

/** The bank's gaps: a shrub of the castle side's bloom draw (instance inside `box`: CANOPY_OPEN's east of x -600, the bank on the lawn at castle view x 60-560; own capture g1: gaps in
 *  its right part, over the dark slope at view x 700-1000, left its separate discs more isolated) where a value noise along the bank
 *  (`run` m cells) falls under `cut` is left out, so the hedge breaks into runs with lawn between (R-wv3-a: the bank's runs part at the
 *  paths and between bushes). ASSUMED share (about a fifth; MEASURED, Node: 31 of the 160 bloom shrubs in the box and the castle view, in five runs at view
 *  x 150-190, 245-300, 340-370, 495-525 and 550-555, y 574-590). */
export const WAVERLEY_W45_BANK={box:[-600,-340,10,485] as const,run:9,cut:.4} as const;
/** The vertex lines, in leafSprites' bloom draw after W44's bank lines (leafO, leafS, leafSy in scope). */
export function w45BankGlsl(bloom:boolean):string{
 if(!bloom)return '';const K=WAVERLEY_W45_BANK;
 return `   // W45 C3: the bank broken by gaps, runs of shrubs left out (waverley-gardens-w45.ts)
   { float w45In = step( ${f(K.box[0])}, leafO.x ) * step( leafO.x, ${f(K.box[1])} ) * step( ${f(K.box[2])}, leafO.z ) * step( leafO.z, ${f(K.box[3])} );
    float w45Keep = 1.0 - w45In * step( leafNoiseV( vec3( leafO.xz / ${f(K.run)}, 7.5 ) ), ${f(K.cut)} );
    leafS *= max( w45Keep, 1e-4 ); leafSy *= max( w45Keep, 1e-4 ); }
`;
}
