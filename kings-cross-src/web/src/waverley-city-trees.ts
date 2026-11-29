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
 *  panorama's foreground crown): now one tree in fifty, a deep dull purple-brown. W4 C3 (the panorama's foreground copper crown, x 935-1095,
 *  still a dark red-brown that pulled the eye): a dull bronze-brown, red barely over green. */
export const LEAF_PALETTE=[
 {rgb:[.33,.45,.17],share:.24},{rgb:[.25,.37,.15],share:.28},{rgb:[.16,.26,.12],share:.2},
 {rgb:[.3,.35,.15],share:.14},{rgb:[.2,.32,.2],share:.12},{rgb:[.22,.2,.145],share:.02},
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
/** W4 C3 (every crown read as a smooth faceted ball, R-wv3-a and -b show leaf masses with ragged edges and sky between the clumps):
 *  the Waverley crowns' own program breaks each crown up per fragment, at no geometry cost. A value noise in world space on a
 *  `clump` m lattice (a leaf clump's size) shades the leaves `shade` darker to lighter; the crown's underside (its own unit-sphere
 *  height, -1 to 1) darkens to `under` of the top, the self-shade under a canopy; and toward the silhouette (where the face turns
 *  away from the eye, rim 0 to 1) a fragment is cut away by a noise (pass 2 below), so the outline is ragged
 *  and the sky shows between clumps at the edge; the clumps also tilt the shading normal by up to `bump`, so the light breaks over
 *  them rather than over the lobes' facets. ASSUMED sizes and tones. */
export const LEAF_BREAKUP={clump:.6,shade:[.66,1.18],under:.62,rag:.5,rim:.7,cutScale:1.8,soft:.06,upper:[-.15,.35],bump:.55,fogCap:.3,fogRelax:[1200,2000]} as const;
/** W4 pass 2 (scorer: the cut left thin dark slivers under the crowns and floating fragments, stair-stepped; far crowns at the Crags'
 *  foot hazed to pale puffs): the cut is made only on the crown's upper part (none below `upper[0]` of its unit height, full from
 *  `upper[1]`), only at the outline (rim over `rim`), from a coarser noise (`cutScale` times the clump, so it bites out whole clumps,
 *  not filaments), at most `rag` of it, and its edge is a `soft`-wide alpha ramp written to coverage (alphaToCoverage under the
 *  page's MSAA), not a hard per-pixel discard; and a crown is veiled at most `fogCap` by the clear air's linear fog (no CITY_HAZE grade),
 *  (round p2b: 0.55 did not bite on the crowns at the Crags' foot, 1.1 km out and 46% veiled, still pale beside the park's clearer grass: 0.3), the cap giving way as weather brings the fog's far plane under `fogRelax` m (mist, rain hide them as before). ASSUMED. */
export const LEAF_BREAKUP_KEY='waverley-leaf-breakup';
/** The share t of the way from fogNear to fogFar at which smoothstep reaches c (bisection). */
export function fogCapT(c:number):number{let a=0,b=1;for(let i=0;i<40;i++){const t=(a+b)/2;if(t*t*(3-2*t)<c)a=t;else b=t;}return (a+b)/2;}
export function leafBreakup<M extends THREE.Material>(m:M):M{
 const before=m.onBeforeCompile,key=m.customProgramCacheKey(),B=LEAF_BREAKUP,f=(v:number)=>v.toFixed(3);
 m.onBeforeCompile=(sh,r)=>{before.call(m,sh,r);
  sh.vertexShader=sh.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 vLeafW;\nvarying float vLeafUp;\n#if defined( USE_FOG ) && !defined( FOG_EXP2 )\nuniform float fogNear;\nuniform float fogFar;\n#endif')
   // the fog cap: the depth at which smoothstep( fogNear, fogFar, d ) reaches fogCap, relaxed in weather (LEAF_BREAKUP.fogRelax)
   .replace('#include <fog_vertex>',`#include <fog_vertex>
#if defined( USE_FOG ) && !defined( FOG_EXP2 )
 vFogDepth = min( vFogDepth, mix( 1.0e6, mix( fogNear, fogFar, ${f(fogCapT(B.fogCap))} ), smoothstep( ${f(B.fogRelax[0])}, ${f(B.fogRelax[1])}, fogFar ) ) );
#endif`)
   .replace('#include <begin_vertex>',`#include <begin_vertex>
 { vec4 leafW = vec4( transformed, 1.0 );
 #ifdef USE_INSTANCING
  leafW = instanceMatrix * leafW;
 #endif
  vLeafW = ( modelMatrix * leafW ).xyz; vLeafUp = clamp( position.y, -1.0, 1.0 ); }`);
  sh.fragmentShader=sh.fragmentShader.replace('#include <common>',`#include <common>
varying vec3 vLeafW;
varying float vLeafUp;
float leafHash( vec3 p ) { p = fract( p * 0.3183099 + 0.1 ); p *= 17.0; return fract( p.x * p.y * p.z * ( p.x + p.y + p.z ) ); }
float leafNoise( vec3 x ) { vec3 i = floor( x ), f = fract( x ); f = f * f * ( 3.0 - 2.0 * f );
 return mix( mix( mix( leafHash( i ), leafHash( i + vec3( 1, 0, 0 ) ), f.x ), mix( leafHash( i + vec3( 0, 1, 0 ) ), leafHash( i + vec3( 1, 1, 0 ) ), f.x ), f.y ),
  mix( mix( leafHash( i + vec3( 0, 0, 1 ) ), leafHash( i + vec3( 1, 0, 1 ) ), f.x ), mix( leafHash( i + vec3( 0, 1, 1 ) ), leafHash( i + vec3( 1, 1, 1 ) ), f.x ), f.y ), f.z ); }`)
   .replace('#include <normal_fragment_maps>',`#include <normal_fragment_maps>
 { float leafN = 0.6 * leafNoise( vLeafW / ${f(B.clump)} ) + 0.4 * leafNoise( vLeafW / ${f(B.clump*.42)} + 7.3 );
  float leafRim = 1.0 - abs( dot( normal, normalize( vViewPosition ) ) );
  float leafC = leafNoise( vLeafW / ${f(B.clump*B.cutScale)} + 2.9 );
  float leafCut = ${f(B.rag)} * smoothstep( ${f(B.rim)}, 1.0, leafRim ) * smoothstep( ${f(B.upper[0])}, ${f(B.upper[1])}, vLeafUp );
  if ( leafC < leafCut - ${f(B.soft)} ) discard;
  diffuseColor.a *= smoothstep( leafCut - ${f(B.soft)}, leafCut + ${f(B.soft)}, leafC );
  normal = normalize( normal + ${f(B.bump)} * ( vec3( leafNoise( vLeafW / ${f(B.clump*.7)} + 1.7 ), leafNoise( vLeafW / ${f(B.clump*.7)} + 4.1 ), leafNoise( vLeafW / ${f(B.clump*.7)} + 9.3 ) ) - 0.5 ) );
  diffuseColor.rgb *= mix( ${f(B.shade[0])}, ${f(B.shade[1])}, leafN ) * mix( ${f(B.under)}, 1.0, smoothstep( -0.9, 0.6, vLeafUp ) ); }`);};
 (m as THREE.Material).alphaToCoverage=true;
 m.customProgramCacheKey=()=>`${key}+${LEAF_BREAKUP_KEY}`;
 return m;
}
