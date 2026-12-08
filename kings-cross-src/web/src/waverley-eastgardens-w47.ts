// Wave 47, East Princes Street Gardens trees (C3; city baselines 8095ac11 s1 and s2):
//  s2: "Overview (100-800, 300-460): the East gardens are open lawn dotted with lone trees. wv3-c shows densely wooded slopes there."
//  R-wv3-c (from the Nelson Monument) and R-wv3-b (from the Mound): the lawn stays open in the middle, but the gardens' railway side and
//  the bank south of the railway, up to Market Street, are one mass of trees, and the wood runs east to Waverley Bridge.
// Added: park trees of the mapped trees' kind and size (TREE_SIZE.tree), seated by placeTrees' own rule, in two places:
//  - the belt: the lawn's lower edge along the railway, within `belt.reach` m of the railway bed (ground at least `belt.floor` m over it);
//  - the south bank: the mapped grass south of the railway (z over `south.from`).
// Both on a jittered `step` m lattice, `apart` m clear of every tree already placed (the mapped rows keep their places), clear of the
// mapped paths by `pathClear` m, and standing `bedClear` m off the railway's flattened bed (a crown reaches at most 1.4 m over its 8 m band). Leaf tone: the trees' own
// palette (leafColour, as every mapped tree), so the canopy keeps BASE's tone (the W46 lesson: hold the tone, change the density).
// Triangles: a mapped tree draws 18 crown triangles and 8 trunk triangles (26); no new draw. MEASURED (Node scene):
// +2,418 triangles (1,164,156 to 1,166,574), 93 trees, inside the item's 3,000.
type Pt=[number,number];

/** Where the fill may stand, [x0, x1, z0, z1]: East Princes Street Gardens from the Mound's foot to Waverley Bridge, and the bank south of
 *  the railway up to Market Street (MEASURED, Node map of the drape: the railway bed at ground -0.2 m runs from (-300, 75) to (-75, -45)
 *  on the gardens' side and along z 95-120 on the south bank). `step` and `apart` ASSUMED from R-wv3-c (crowns touching, 8-14 m trees,
 *  about 4-6 m in radius). */
export const WAVERLEY_W47_EAST={box:[-320,-72,-70,185] as const,step:6.5,jitter:.8,apart:6,pathClear:3,bedClear:4.5,seed:471,nudge:[.1,10] as const,
 belt:{reach:30,floor:.4},south:{from:92},
 /** The frozen views a new tree must stay out of (MEASURED, Node projection through each frozen camera): the Scott view's lawn and
  *  monument (`scott`: crowns right of view x `scott.minX` only, not above view y `scott.maxTopY`, and over the Balmoral's front, view x
  *  `scott.balmoral.x`, not above y `scott.balmoral.y`: its lower floors may go behind trees, as R-wv3-b's do, its upper floors and tower
  *  stay clear) and the Mound view's sight-line wedge, bearings `mound.az` (degrees, atan2 of z over x) from its eye: R-wv2-b's view
  *  along the railway keeps its frame. */
 scott:{eye:[-240,5.81,10] as const,target:[-176,40,-51] as const,fov:50,minX:840,maxTopY:500,balmoral:{x:[900,1120] as const,y:615}},
 mound:{eye:[-296.39,122.87] as Pt,az:[-44,-8] as const,near:40}} as const;

/** Whether (x, z) lies in the Mound view's sight-line wedge (WAVERLEY_W47_EAST.mound). */
export function inW47MoundWedge(x:number,z:number):boolean{const M=WAVERLEY_W47_EAST.mound,a=Math.atan2(z-M.eye[1],x-M.eye[0])*180/Math.PI;return a>=M.az[0]&&a<=M.az[1];}

const hash=(x:number,z:number,k:number)=>{const s=Math.sin(x*12.9898+z*78.233+k*37.719)*43758.5453;return s-Math.floor(s);};
const segDist=(x:number,z:number,a:readonly number[],b:readonly number[])=>{const dx=b[0]-a[0],dz=b[1]-a[1],t=Math.max(0,Math.min(1,((x-a[0])*dx+(z-a[1])*dz)/(dx*dx+dz*dz||1)));return Math.hypot(x-a[0]-t*dx,z-a[1]-t*dz);};

/** Every point the fill tries: a jittered `step` m lattice over `box`. */
export function w47Lattice():Pt[]{const E=WAVERLEY_W47_EAST,[x0,x1,z0,z1]=E.box,out:Pt[]=[];
 for(let gx=Math.ceil(x0/E.step)*E.step;gx<=x1;gx+=E.step)for(let gz=Math.ceil(z0/E.step)*E.step;gz<=z1;gz+=E.step)out.push([gx+(hash(gx,gz,E.seed)-.5)*E.step*E.jitter,gz+(hash(gx,gz,E.seed+1)-.5)*E.step*E.jitter]);
 return out;}
/** The lattice points the fill tries, in order (placeTrees seats each with its own rule and may still drop it); `conifer(x, z)`: the trees'
 *  species seed there draws a conifer (crownShape). `onBed(x, z)`: the
 *  railway's flattened bed there; `inGrass(x, z)`: on the mapped grass; `trees`: the trees already placed; `paths`: the mapped paths. */
export function w47EastPoints(heightAt:(x:number,z:number)=>number,onBed:(x:number,z:number)=>boolean,inGrass:(x:number,z:number)=>boolean,
 trees:readonly {x:number;z:number}[],paths:readonly {line:readonly (readonly number[])[]}[],conifer:(x:number,z:number)=>boolean=()=>false):Pt[]{
 const E=WAVERLEY_W47_EAST,[x0,x1,z0,z1]=E.box,out:Pt[]=[];
 const segs:[readonly number[],readonly number[]][]=[];for(const p of paths)for(let i=0;i+1<p.line.length;i++){const a=p.line[i],b=p.line[i+1];if(Math.max(a[0],b[0])>=x0-E.pathClear&&Math.min(a[0],b[0])<=x1+E.pathClear&&Math.max(a[1],b[1])>=z0-E.pathClear&&Math.min(a[1],b[1])<=z1+E.pathClear)segs.push([a,b]);}
 const ring=(x:number,z:number,r:number)=>Array.from({length:16},(_,k)=>onBed(x+Math.cos(k*Math.PI/8)*r,z+Math.sin(k*Math.PI/8)*r)).some(Boolean);
 const cam=scottCamera();
 for(const [lx,z] of w47Lattice()){
  // pass 2 (own capture eg1: a new conifer stood as a dark spike at the Scott view's right edge, x 1255-1280, and as spikes along the
  // overview's belt; both baselines name the Scott view's conifer spike as a gap, and R-wv3-b and -c show broadleaf there): a point whose
  // species seed draws a conifer moves east `nudge` m at a time (the seed is on a 0.1 m grid) until it draws a broadleaf; every test below
  // is on the moved point
  let x=lx;for(let k=0;k<E.nudge[1]&&conifer(x,z);k++)x+=E.nudge[0];
  if(conifer(x,z))continue;
  if(!inGrass(x,z)||onBed(x,z)||heightAt(x,z)<-.2+E.belt.floor)continue;
  const south=z>=E.south.from;
  if(!south&&!ring(x,z,E.belt.reach)&&!ring(x,z,E.belt.reach*.5))continue; // the belt: near the railway's edge only
  if(ring(x,z,E.bedClear)||ring(x,z,E.bedClear*.5))continue; // no crown far over the bed: its flattened band runs railFlatten (8 m) past the outer rail, and a mapped tree's crown is at most 14 x .42 = 5.9 m across its radius
  if(segs.some(([a,b])=>segDist(x,z,a,b)<E.pathClear))continue;
  if(trees.some(t=>Math.hypot(t.x-x,t.z-z)<E.apart)||out.some(([px,pz])=>Math.hypot(px-x,pz-z)<E.apart))continue;
  if(inW47MoundWedge(x,z)||Math.hypot(x-E.mound.eye[0],z-E.mound.eye[1])<E.mound.near)continue; // pass 2 (eg2: a 9 m-off crown filled the Mound view's left fifth): none near its eye either
  if(cam&&inScottFrame(cam,x,heightAt(x,z),z))continue;
  out.push([x,z]);}
 return out;
}

// the Scott view's frozen camera as a plain projection (no three.js here: a pinhole with its look-at basis)
type Cam={e:readonly number[];f:number[];r:number[];u:number[];t:number};
function scottCamera():Cam{const S=WAVERLEY_W47_EAST.scott,e=S.eye,d=[S.target[0]-e[0],S.target[1]-e[1],S.target[2]-e[2]],n=Math.hypot(d[0],d[1],d[2]),f=d.map(v=>v/n);
 const r0=[-f[2],0,f[0]],rn=Math.hypot(r0[0],r0[2]),r=[r0[0]/rn,0,r0[2]/rn],u=[r[1]*f[2]-r[2]*f[1],r[2]*f[0]-r[0]*f[2],r[0]*f[1]-r[1]*f[0]];
 return {e,f,r,u,t:Math.tan(S.fov*Math.PI/360)};}
/** View pixel (1280 x 800) of a world point through the Scott camera, or undefined behind it. */
export function w47ScottPixel(x:number,y:number,z:number):[number,number]|undefined{const c=scottCamera(),p=[x-c.e[0],y-c.e[1],z-c.e[2]],dz=p[0]*c.f[0]+p[1]*c.f[1]+p[2]*c.f[2];if(dz<=.1)return undefined;
 const sx=(p[0]*c.r[0]+p[1]*c.r[1]+p[2]*c.r[2])/(dz*c.t*1.6),sy=(p[0]*c.u[0]+p[1]*c.u[1]+p[2]*c.u[2])/(dz*c.t);return [(sx+1)*640,(1-sy)*400];}
/** A 14 m tree with a 6 m crown at (x, z) on ground y would show in the Scott view outside its allowed corner (WAVERLEY_W47_EAST.scott). */
function inScottFrame(_c:Cam,x:number,y:number,z:number):boolean{const S=WAVERLEY_W47_EAST.scott;
 for(const [dx,dy,dz] of [[0,0,0],[0,14,0],[6,8,0],[-6,8,0],[0,8,6],[0,8,-6],[4,14,4],[-4,14,-4],[4,14,-4],[-4,14,4]]){const p=w47ScottPixel(x+dx,y+dy,z+dz);if(!p)continue;
  if(p[0]<-40||p[0]>1320||p[1]<-40||p[1]>840)continue;
  if(p[0]<S.minX||p[1]<S.maxTopY||p[0]>=S.balmoral.x[0]&&p[0]<=S.balmoral.x[1]&&p[1]<S.balmoral.y)return true;}
 return false;}
