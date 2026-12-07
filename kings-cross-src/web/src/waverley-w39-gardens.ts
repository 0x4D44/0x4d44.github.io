// Wave 39, gardens (C3; city baselines 0cbce0ad s1 and s2, both scorers):
//  3. wv-scott-monument: "the lawn (x 0-1100, y 470-800) is flat, with no tree shadows; the bank (x 0-580, y 175-580) a single row of
//     trees, where R-wv3-b shows a layered bank". The trees' shade on the East gardens' ground (WAVERLEY_W39_LAWN_SHADE), baked into a
//     small texture the ground cover's program reads once; and a back row of park trees on the bank's top terrace (WAVERLEY_W39_BANK_BACK).
// (Items 1 and 2, the castle view's crowns and the flowering bank, are in waverley-city-trees.ts: CROWN_GAPS, BLOOM_BANK.)
import * as THREE from 'three';
import {windowNight} from './materials.ts';

const f=(x:number)=>x.toFixed(4);
type Pt=[number,number];

/** A back row on the East bank's top terrace, behind the mapped rows and W37's fill (waverley-city-ground.ts EAST_BANK_FILL), where the
 *  Scott view sees Princes Street's fronts between the crowns. MEASURED, Node projection from the Scott eye (-240, 5.81, 10) on 0cbce0ad:
 *  the fronts show at x 170-330, y 340-560 and x 390-560, y 480-580; trees here (ground 14.1-14.3 m, clear of every footprint by a crown)
 *  stand at view x 200-500, their crowns' right edges left of x 530 (the monument stands at x 575-735). Park limes and sycamores of the
 *  mapped trees' size (TREE_SIZE.tree), seated as a mapped tree is. Positions and heights ASSUMED. */
export const WAVERLEY_W39_BANK_BACK=[{at:[-222,-58] as Pt,height:14},{at:[-210,-60] as Pt,height:13.5},{at:[-200,-55] as Pt,height:14},{at:[-193,-60] as Pt,height:13}] as const;

/** The trees' shade on the East gardens' ground by day (the frozen views' sun: 21 June, 12:00 BST). `box` [x0, x1, z0, z1] (world, m):
 *  East Princes Street Gardens (waverley-city-trees.ts EAST_OPEN's box), baked at `texel` m. Each tree (not a shrub) over `from` m tall
 *  throws a pool `toward` (world x, z: north-north-west, away from the late-morning sun, SOURCED: the sun's azimuth about 150 degrees at
 *  11:00 UTC in Edinburgh) `cast` of its crown's middle height (the sun about 55 degrees up, tan 55 = 1.43), `stretch` times as long
 *  along the sun as across, its crown's radius wide, softened over `soft` m. The ground under a pool keeps `tone` of its colour (linear;
 *  MEASURED in R-wv3-b, the lawn in the trees' shade against the sunlit lawn, x 520-640, y 790-850 against x 150-550, y 750-1000: about
 *  0.6 in sRGB). By day only (windowNight). ASSUMED pool shape and softness. */
export const WAVERLEY_W39_LAWN_SHADE={box:[-340,-60,-80,160] as const,texel:1,from:5,toward:[-.5,-.866] as const,cast:.7,stretch:1.2,soft:1.6,tone:.42,under:.6} as const;
// own capture g1: from the Scott eye the noon pools lie behind the bank's brow; the shade under each crown itself (skylight held off, `under` of a
// full pool, round the trunk, the crown's radius) is what the lawn's visible top shows

export interface ShadeTree {x:number;z:number;y:number;height:number;crown:number;kind:string}

/** The shade pools baked: one byte a texel, 255 full shade. */
export function w39ShadeData(trees:readonly ShadeTree[]):{data:Uint8Array;nx:number;nz:number}{
 const S=WAVERLEY_W39_LAWN_SHADE,[x0,x1,z0,z1]=S.box,nx=Math.round((x1-x0)/S.texel),nz=Math.round((z1-z0)/S.texel),data=new Uint8Array(nx*nz);
 const [ux,uz]=S.toward;
 for(const t of trees){if(t.kind==='scrub'||t.height<S.from)continue;const r=t.crown,reach=r*S.stretch+S.soft+t.height*.65*S.cast;
  const cx=t.x+ux*t.height*.65*S.cast,cz=t.z+uz*t.height*.65*S.cast; // the crown's middle about .65 of the height up
  if(cx<x0-reach||cx>x1+reach||cz<z0-reach||cz>z1+reach)continue;
  const i0=Math.max(0,Math.floor((cx-reach-x0)/S.texel)),i1=Math.min(nx-1,Math.ceil((cx+reach-x0)/S.texel)),k0=Math.max(0,Math.floor((cz-reach-z0)/S.texel)),k1=Math.min(nz-1,Math.ceil((cz+reach-z0)/S.texel));
  for(let k=k0;k<=k1;k++)for(let i=i0;i<=i1;i++){const dx=x0+(i+.5)*S.texel-cx,dz=z0+(k+.5)*S.texel-cz,a=(dx*ux+dz*uz)/S.stretch,b=dx*uz-dz*ux;
   const d=Math.hypot(a,b)-r,v=d<=-S.soft?1:d>=S.soft?0:.5-.5*Math.sin(Math.PI/2*d/S.soft);
   const du=Math.hypot(x0+(i+.5)*S.texel-t.x,z0+(k+.5)*S.texel-t.z)-r,u=du<=-S.soft?1:du>=S.soft?0:.5-.5*Math.sin(Math.PI/2*du/S.soft);
   const o=k*nx+i,w=Math.round(Math.max(v,u*S.under)*255);if(w>data[o])data[o]=w;}}
 return {data,nx,nz};
}

/** The ground cover's program: the shade read once a fragment in the box, by day. */
export function w39LawnShade<M extends THREE.Material>(m:M,trees:readonly ShadeTree[]):M{
 const S=WAVERLEY_W39_LAWN_SHADE,[x0,x1,z0,z1]=S.box,{data,nx,nz}=w39ShadeData(trees);
 const tex=new THREE.DataTexture(data,nx,nz,THREE.RedFormat,THREE.UnsignedByteType);tex.magFilter=THREE.LinearFilter;tex.minFilter=THREE.LinearFilter;tex.generateMipmaps=false;tex.needsUpdate=true;
 m.addEventListener('dispose',()=>tex.dispose());
 const before=m.onBeforeCompile,key=m.customProgramCacheKey();
 m.onBeforeCompile=(sh,r)=>{before.call(m,sh,r);
  sh.uniforms.uW39Shade={value:tex};sh.uniforms.uW39Night=windowNight;
  sh.fragmentShader=sh.fragmentShader.replace('#include <common>','#include <common>\nuniform sampler2D uW39Shade;\nuniform float uW39Night;')
   .replace('#include <emissivemap_fragment>',`#include <emissivemap_fragment>
// waverley-w39-lawn-shade-begin (WAVERLEY_W39_LAWN_SHADE)
{ vec3 w39W = cameraPosition - vViewPosition * mat3( viewMatrix );
 vec2 w39Uv = ( w39W.xz - vec2( ${f(x0)}, ${f(z0)} ) ) / vec2( ${f(x1-x0)}, ${f(z1-z0)} );
 if ( all( greaterThan( w39Uv, vec2( 0.0 ) ) ) && all( lessThan( w39Uv, vec2( 1.0 ) ) ) )
  diffuseColor.rgb *= mix( 1.0, ${f(S.tone)}, texture2D( uW39Shade, w39Uv ).r * ( 1.0 - clamp( uW39Night, 0.0, 1.0 ) ) ); }
// waverley-w39-lawn-shade-end`);};
 m.customProgramCacheKey=()=>`${key}+w39-lawn-shade`;
 return m;
}
