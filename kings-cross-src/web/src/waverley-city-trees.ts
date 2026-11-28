// W3 city C3: how a tree is drawn (waverley-city-ground.ts places them): an irregular crown of a few lobes, a leaf colour from a mixed
// palette and a trunk with some mass. All ASSUMED from R-wv3-a and R-wv3-b (Princes Street Gardens: sycamore, lime, beech, elm and holly,
// fresh and dark greens side by side, the odd copper beech; mature trunks); deterministic per tree from a seed in [0, 1).
import * as THREE from 'three';

/** A crown of `lobes` smooth icosahedral blobs (20 faces each) round the axis, inside the unit sphere: its outline is lumpy, not one
 *  ball. Each lobe's normals lean out from the crown's centre as well as from its own (CROWN_NORMAL_BLEND), so the lobes shade as one mass. */
export const CROWN_NORMAL_BLEND=.45;
/** W3 C3 (the crowns read as uniform balls): the lobes differ, a big one low on one side, a middle one high, a small one out at the
 *  edge, at uneven angles round the axis, so each crown is lopsided and its outline broken (R-wv3-a: sycamore, lime and beech crowns).
 *  Each lobe: its angle round the axis (radians), its centre's reach out and height, and its radius; every lobe stays inside the unit sphere. ASSUMED. */
export const CROWN_LOBES=[{a:0,out:.28,y:-.1,r:.7},{a:2.3,out:.38,y:.16,r:.58},{a:4.1,out:.45,y:.02,r:.5},{a:5.2,out:.36,y:.08,r:.56}] as const;
export function crownGeometry(lobes:number):THREE.BufferGeometry{
 const parts:{c:THREE.Vector3;r:number}[]=lobes<=1?[{c:new THREE.Vector3(),r:1}]:Array.from({length:lobes},(_,i)=>{const L=CROWN_LOBES[i%CROWN_LOBES.length];
  return {c:new THREE.Vector3(Math.cos(L.a)*L.out,L.y,Math.sin(L.a)*L.out),r:L.r};});
 const pos:number[]=[],nor:number[]=[],v=new THREE.Vector3(),n=new THREE.Vector3(),o=new THREE.Vector3();
 for(const {c,r}of parts){const g=new THREE.IcosahedronGeometry(1,0),p=g.getAttribute('position');
  for(let i=0;i<p.count;i++){v.set(p.getX(i),p.getY(i),p.getZ(i)).normalize();n.copy(v);v.multiplyScalar(r).add(c);
   o.copy(v).normalize();n.multiplyScalar(1-CROWN_NORMAL_BLEND).addScaledVector(o,CROWN_NORMAL_BLEND).normalize();pos.push(v.x,v.y,v.z);nor.push(n.x,n.y,n.z);}
  g.dispose();}
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(nor,3));
 return g;
}
/** Leaf colours (sRGB) and how often each is drawn: fresh lime-green in sun, mid green, the dark of holly, yew and conifers, olive,
 *  a cooler blue-green, and the odd copper beech. ASSUMED. W3 C3: the copper beech was a saturated rust-red that pulled the eye (the
 *  panorama's foreground crown): now one tree in fifty, a deep dull purple-brown. */
export const LEAF_PALETTE=[
 {rgb:[.33,.45,.17],share:.24},{rgb:[.25,.37,.15],share:.28},{rgb:[.16,.26,.12],share:.2},
 {rgb:[.3,.35,.15],share:.14},{rgb:[.2,.32,.2],share:.12},{rgb:[.2,.14,.13],share:.02},
] as const;
/** The leaf colour for a tree's seed r in [0, 1) and a second seed s for its brightness (0.88-1.12). */
export function leafColour(r:number,s:number,col:THREE.Color):THREE.Color{
 let k=0,acc=LEAF_PALETTE[0].share;while(k<LEAF_PALETTE.length-1&&r>=acc)acc+=LEAF_PALETTE[++k].share;
 const [a,b,c]=LEAF_PALETTE[k].rgb,m=.88+s*.24;return col.setRGB(a*m,b*m,c*m,THREE.SRGBColorSpace);
}
/** The crown's shape per tree, from seeds in [0, 1): its two horizontal radii 0.82-1 of the placed crown (never wider: the placed crown
 *  is what clears the walls), its depth 0.85-1.3 of the placed depth, and a lean of up to CROWN_LEAN radians. One tree in TALL_NARROW.share
 *  (round 1 score: R-wv3-a has birch and poplar shapes among the round crowns) is a tall narrow crown instead: TALL_NARROW.width of the
 *  radius, TALL_NARROW.depth of the depth. ASSUMED. */
export const CROWN_LEAN=.12,TALL_NARROW={share:.15,width:[.5,.62],depth:[1.45,1.75]} as const;
export function crownShape(a:number,b:number,c:number,d:number):{sx:number;sz:number;sy:number;lean:THREE.Euler}{
 const lean=new THREE.Euler((d-.5)*2*CROWN_LEAN,0,(a-.5)*2*CROWN_LEAN);
 if(c>=1-TALL_NARROW.share){const t=(c-(1-TALL_NARROW.share))/TALL_NARROW.share,w=TALL_NARROW.width,h=TALL_NARROW.depth;
  return {sx:w[0]+a*(w[1]-w[0]),sz:w[0]+b*(w[1]-w[0]),sy:h[0]+t*(h[1]-h[0]),lean:new THREE.Euler(lean.x/3,0,lean.z/3)};}
 return {sx:.82+a*.18,sz:.82+b*.18,sy:.85+c/(1-TALL_NARROW.share)*.45,lean};
}
/** Trunk radius (m) for a tree's height: a mature park tree is some 0.5-0.8 m across at 10-14 m (ASSUMED), so the trunk shows under the crown. */
export const trunkRadius=(height:number)=>.12+height*.026;
