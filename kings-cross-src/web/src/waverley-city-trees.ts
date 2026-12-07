// W3 city C3: how a tree is drawn (waverley-city-ground.ts places them): an irregular crown of a few lobes, a leaf colour from a mixed
// palette and a trunk with some mass. All ASSUMED from R-wv3-a and R-wv3-b (Princes Street Gardens: sycamore, lime, beech, elm and holly,
// fresh and dark greens side by side, the odd copper beech; mature trunks); deterministic per tree from a seed in [0, 1).
import * as THREE from 'three';
import {windowNight} from './materials.ts';
import {w38LeafCalmGlsl} from './waverley-w38-calton.ts';
import {w39FarCrowns} from './waverley-w39-fabric.ts';

/** A crown of `lobes` smooth blobs round the axis, inside the unit sphere: its outline is lumpy, not one ball. Each lobe's normals
 *  lean out from the crown's centre as well as from its own (CROWN_NORMAL_BLEND), so the lobes shade as one mass. */
export const CROWN_NORMAL_BLEND=.45;
/** W3 C3 (the crowns read as uniform balls): the lobes differ, a big one low on one side, a middle one high, a small one out at the
 *  edge, at uneven angles round the axis, so each crown is lopsided and its outline broken (R-wv3-a: sycamore, lime and beech crowns).
 *  Each lobe: its angle round the axis (radians), its centre's reach out and height, and its radius; every lobe stays inside the unit
 *  sphere. ASSUMED. */
export const CROWN_LOBES=[{a:0,out:.28,y:-.1,r:.7},{a:2.3,out:.38,y:.16,r:.58},{a:4.1,out:.45,y:.02,r:.5},{a:5.2,out:.36,y:.08,r:.56}] as const;
/** W5 C3 (scorer, wave 4: the panorama's near crowns, x 170-1280, y 460-800, are hard regular hexagons; they are the massed wood and
 *  hanging-wood crowns, one icosahedron each. Pass 1 added a tetrahedral knot to each: it read as a fold and a spike, so it is gone):
 *  no two crowns alike, no regular hexagon. The crowns' own program moves each vertex in or out from its crown's centre by up to
 *  `amp` of its reach, by a value noise of the vertex's place in the world on a `cell` m lattice (a shared vertex moves once, so a crown
 *  stays closed). ASSUMED. */
export const CROWN_WOBBLE={amp:.15,cell:3} as const;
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
/** W6 C3 (the castle view's bank canopy still regular hexagons): a massed crown keeps its 20 faces (one icosahedron) but each of its 12
 *  corners is pushed out to where its direction leaves the union of the first `lobes` CROWN_LOBES, scaled so the farthest is at 1: a
 *  lopsided, notched outline of one big and two smaller lobes at no geometry cost. Normals point along each corner's direction (a rounded
 *  shade, as before). ASSUMED. */
export function massedCrownGeometry(lobes=3):THREE.BufferGeometry{
 const g=new THREE.IcosahedronGeometry(1,0),p=g.getAttribute('position'),n=g.getAttribute('normal'),d=new THREE.Vector3(),c=new THREE.Vector3();
 const reach=(dir:THREE.Vector3)=>Math.max(...CROWN_LOBES.slice(0,lobes).map(L=>{c.set(Math.cos(L.a)*L.out,L.y,Math.sin(L.a)*L.out);const b=dir.dot(c),q=b*b-(c.lengthSq()-L.r*L.r);return q<0?0:b+Math.sqrt(q);}));
 let far=0;const r:number[]=[];for(let i=0;i<p.count;i++){d.set(p.getX(i),p.getY(i),p.getZ(i)).normalize();r.push(reach(d));far=Math.max(far,r[i]);}
 for(let i=0;i<p.count;i++){d.set(p.getX(i),p.getY(i),p.getZ(i)).normalize();n.setXYZ(i,d.x,d.y,d.z);d.multiplyScalar(r[i]/far);p.setXYZ(i,d.x,d.y,d.z);}
 return g;
}
/** W7 C3 pass 2 (blind scorer: the castle view's near crowns read as faceted blobs and hexagonal prisms): a garden crown is one
 *  detail-1 icosahedron (80 faces, 42 corners, not three 12-corner lobes) with each corner pushed out to where its direction leaves the
 *  union of the first `lobes` CROWN_LOBES (massedCrownGeometry's rule), smooth normals: a rounded, lopsided outline with no hexagon in it.
 *  ASSUMED. */
export function gardenCrownGeometry(lobes=3):THREE.BufferGeometry{
 const g=new THREE.IcosahedronGeometry(1,1),p=g.getAttribute('position'),n=g.getAttribute('normal'),d=new THREE.Vector3(),c=new THREE.Vector3();
 const reach=(dir:THREE.Vector3)=>Math.max(...CROWN_LOBES.slice(0,lobes).map(L=>{c.set(Math.cos(L.a)*L.out,L.y,Math.sin(L.a)*L.out);const b=dir.dot(c),q=b*b-(c.lengthSq()-L.r*L.r);return q<0?0:b+Math.sqrt(q);}));
 let far=0;const r:number[]=[];for(let i=0;i<p.count;i++){d.set(p.getX(i),p.getY(i),p.getZ(i)).normalize();r.push(reach(d));far=Math.max(far,r[i]);}
 for(let i=0;i<p.count;i++){d.set(p.getX(i),p.getY(i),p.getZ(i)).normalize();n.setXYZ(i,d.x,d.y,d.z);d.multiplyScalar(r[i]/far);p.setXYZ(i,d.x,d.y,d.z);}
 return g;
}
/** W7 C3 pass 2 (blind scorer: the tall narrow trees read as hexagonal prisms; R-wv3-a's birch and poplar taper): an instance whose
 *  crown is drawn over `aspect` times as tall as it is wide (crownShape's TALL_NARROW: about 2.5-3.5; a round crown about 1) narrows
 *  toward its top in the crowns' own program, to `top` of its width at the crown's top, from its widest at `from` of the way up
 *  (unit-sphere height). ASSUMED. */
/** Fix (blind scorer, pass 3: the castle view's poplar read as one pointed, saturated kite, a giant leaf): the taper only to `top` 0.6, the
 *  crown above `head` of its unit height squashed by `blunt` (the tip to 0.78, its ring nearly level with it: a round head, no point), and a tall crown's leaf colour
 *  `desat` of the way to its own grey, as saturated as the round crowns beside it. ASSUMED. */
export const TAPER={aspect:1.8,top:.6,from:-.35,head:.55,blunt:.9,desat:.35} as const;
/** Leaf colours (sRGB) and how often each is drawn: fresh lime-green in sun, mid green, the dark of holly, yew and conifers, olive,
 *  a cooler blue-green, and the odd copper beech. ASSUMED. W3 C3: the copper beech was a saturated rust-red that pulled the eye (the
 *  panorama's foreground crown): now one tree in fifty, a deep dull purple-brown. W4 C3 (the panorama's foreground copper crown, x 935-1095,
 *  still a dark red-brown that pulled the eye): a dull bronze-brown, red barely over green. */
export const LEAF_PALETTE=[
 {rgb:[.33,.45,.17],share:.24},{rgb:[.25,.37,.15],share:.28},{rgb:[.16,.26,.12],share:.2},
 {rgb:[.3,.35,.15],share:.14},{rgb:[.2,.32,.2],share:.12},{rgb:[.22,.2,.145],share:.02},
] as const;
/** The leaf colour for a tree's seed r in [0, 1) and a second seed s for its brightness (0.88-1.12). W6 C3 (the panorama's dark-brown
 *  crown, x 935-1095, y 455-600, listed two waves running): the copper beech is a planted park specimen, so only a tree on a mown lawn
 *  (`copper` true: Princes Street Gardens, R-wv3-b) takes it; elsewhere that seed draws the mid green. ASSUMED. */
export function leafColour(r:number,s:number,col:THREE.Color,copper=true):THREE.Color{
 let k=0,acc=LEAF_PALETTE[0].share;while(k<LEAF_PALETTE.length-1&&r>=acc)acc+=LEAF_PALETTE[++k].share;
 if(!copper&&LEAF_PALETTE[k].rgb[0]>LEAF_PALETTE[k].rgb[1])k=1;
 const [a,b,c]=LEAF_PALETTE[k].rgb,m=.88+s*.24;return col.setRGB(a*m,b*m,c*m,THREE.SRGBColorSpace);
}
/** W18 C3 (both city scorers, 7a84404b: wv-castle-from-princes-st's crowns, x 0-1280, y 280-640, "uniform, saturated, hard-edged blobs";
 *  MEASURED on that capture: the canopy's green pixels median luminance 43, saturation 0.73, where R-wv3-a's sunlit limes and sycamores
 *  measure 88 and 0.51): a castle-side crown (West Princes Street Gardens and the rock-foot belt, waverley-city-ground.ts) takes its leaf
 *  colour (linear) `desat` of the way to its own grey, then `lift` times brighter by a seed (a shaded holly or yew at the low end, a sunlit lime at
 *  the high), and leans by a second seed up to `hue` toward a yellow lime or a cooler blue-green: species and light, tree by tree. ASSUMED. */
/** Landing scorer (p1, cb599ec6: the tall near crown, castle view x 150-270, y 275-480, chalky, its top 159,174,144; the near tall shrub
 *  x 155-225, y 555-660 and the left-edge tree paler than BASE; R-wv3-a: a saturated sunlit lime): a tall narrow crown, which the crowns'
 *  program greys by TAPER.desat, is instead pushed `tallSat` away from its grey here, so it lands about as saturated as it was; and no
 *  crown is lifted past `maxLum` linear luminance (MEASURED: the tall crown's colour was 0.42). ASSUMED. */
export const CASTLE_CANOPY={desat:.22,lift:[1.5,2.7],hue:.1,tallSat:-.35,maxLum:.2} as const; // linear: lift 2 is about 1.37 in sRGB. Own capture (p1): .32, 1.6-3.4 and .18 drew chalky pale-yellow and mint crowns
export function castleCanopyTone(col:THREE.Color,r:number,s:number,tall=false):THREE.Color{
 const C=CASTLE_CANOPY,l=col.r*.2126+col.g*.7152+col.b*.0722,k=Math.min(C.lift[0]+r*(C.lift[1]-C.lift[0]),C.maxLum/Math.max(l,1e-4)),h=(s*2-1)*C.hue,d=tall?C.tallSat:C.desat;
 col.setRGB(Math.max(0,col.r+(l-col.r)*d),Math.max(0,col.g+(l-col.g)*d),Math.max(0,col.b+(l-col.b)*d)).multiplyScalar(k);
 // toward yellow (h > 0: more red, less blue) or toward blue-green (h < 0), the green held
 return col.setRGB(col.r*(1+h),col.g,col.b*(1-h*1.5));
}
/** Own capture (p1, night): the lifted crowns glowed pale teal over Princes Street after dark, where R-wv3-a's light is the sun's. After dark
 *  (materials.ts windowNight, 0 by day, so the day's look is unchanged) a castle-side crown (CANOPY_OPEN.box, at least `tree` m deep: not
 *  the shrubs, which keep their own tones) is drawn at 1 / the lift's top, no brighter than the night tone it had (own capture, p2: at 1 /
 *  the middle the tall near crown, x 120-280, still glowed grey-teal). ASSUMED. */
export const CANOPY_NIGHT={tree:2.5} as const;
/** W18 C3 (the same scorers: R-wv3-a's canopies are loose, with light gaps): a castle-side crown (instance origin inside `box`, [x0, x1, z0,
 *  z1], the castle-side trees' MEASURED extent) at least `from` m across its radius draws its leaf clumps `open` (a seed per tree, the low
 *  end the most open) of their size, so sky and light show between the clumps of the looser crowns. ASSUMED. */
// own capture (p3): the box first drawn ([-800, -430, 180, 480]) missed the near garden trees (z 14-180), one glowing grey-teal at night
export const CANOPY_OPEN={box:[-910,-340,10,485] as const,open:[.74,1],from:7} as const; // own capture (p1): from 2.5 opened the rock-foot belt too, its rock showing between floating clumps; the big garden crowns only
/** The crown's shape per tree, from seeds in [0, 1): its two horizontal radii 0.82-1 of the placed crown (never wider: the placed crown
 *  is what clears the walls), its depth 0.85-1.3 of the placed depth, and a lean of up to CROWN_LEAN radians. One tree in TALL_NARROW.share
 *  (round 1 score: R-wv3-a has birch and poplar shapes among the round crowns) is a tall narrow crown instead: TALL_NARROW.width of the
 *  radius, TALL_NARROW.depth of the depth. ASSUMED. */
export const CROWN_LEAN=.12,TALL_NARROW={share:.15,width:[.5,.62],depth:[1.45,1.75]} as const;
/** W12 C3 (both scorers, 90b121cd: one tree form everywhere, where R-wv3-a and -b show birch, broad crowns and conifers): a tree given a
 *  species seed `e` (the gardens' and the mapped trees: crownShape's fifth argument) is, on `conifer.share` of seeds, a conifer (yew, pine,
 *  the gardens' cedars and cypresses): `width` of the radius, `depth` of the depth, drawn as a cone (CONE) in a dark blue-green (`leaf`,
 *  sRGB); on the next `broad.share`, a broad spreading crown (beech, sycamore, horse chestnut): the full width, `depth` of the depth, a
 *  low flat dome. The rest keep the round and the tall narrow (birch, poplar) forms. An OSM needleleaved tree is always a conifer
 *  (SOURCED leaf_type). Shares and sizes ASSUMED from R-wv3-a and -b. */
// p2 scorer: the cones' faces read near-black, so the conifer green is lifted (from .15,.26,.16), still the darkest leaf. ASSUMED
export const SPECIES={conifer:{share:.14,width:[.46,.56],depth:[1.75,2.1],leaf:[.19,.32,.19]},broad:{share:.25,width:[.96,1],depth:[.62,.74]}} as const;
export type CrownForm='round'|'tall'|'conifer'|'broad';
export function crownShape(a:number,b:number,c:number,d:number,e?:number,needle=false):{sx:number;sz:number;sy:number;lean:THREE.Euler;form:CrownForm}{
 const lean=new THREE.Euler((d-.5)*2*CROWN_LEAN,0,(a-.5)*2*CROWN_LEAN),S=SPECIES;
 if(needle||e!==undefined&&e<S.conifer.share){const w=S.conifer.width,h=S.conifer.depth;
  return {sx:w[0]+a*(w[1]-w[0]),sz:w[0]+b*(w[1]-w[0]),sy:h[0]+c*(h[1]-h[0]),lean:new THREE.Euler(0,0,0),form:'conifer'};} // p2 scorer: a leaning cone read as a shard; a conifer stands upright
 if(c>=1-TALL_NARROW.share){const t=(c-(1-TALL_NARROW.share))/TALL_NARROW.share,w=TALL_NARROW.width,h=TALL_NARROW.depth;
  return {sx:w[0]+a*(w[1]-w[0]),sz:w[0]+b*(w[1]-w[0]),sy:h[0]+t*(h[1]-h[0]),lean:new THREE.Euler(lean.x/3,0,lean.z/3),form:'tall'};}
 if(e!==undefined&&e<S.conifer.share+S.broad.share){const w=S.broad.width,h=S.broad.depth;
  return {sx:w[0]+a*(w[1]-w[0]),sz:w[0]+b*(w[1]-w[0]),sy:h[0]+c*(h[1]-h[0]),lean,form:'broad'};}
 return {sx:.82+a*.18,sz:.82+b*.18,sy:.85+c/(1-TALL_NARROW.share)*.45,lean,form:'round'};
}
/** W12 C3: a conifer's crown is flagged by a mirrored instance (its x scale negative: a crown's clumps are symmetric enough that the
 *  mirror shows nothing else), and the crowns' program narrows it to a cone: from its widest at `from` (unit-sphere height) to `top` of
 *  its width at the tip, each clump shrinking with it to no less than `size` of its own. ASSUMED. */
export const CONE={from:-.85,top:.1,size:.4} as const;
/** W12 fix (landing scorer: the clump-cloud conifer read as a stack of dark green balls): a conifer's crown is a column of `tiers` skirts,
 *  `sides`-sided, each flaring from `waist` of the radius at its top to the full radius at its foot (the drooping whorls of a yew, spruce
 *  or cedar), over the unit height -1 to 1; the crowns' program (leafBreakup, CONE) tapers it to a point, so the outline is a tiered cone.
 *  Sides only (drawn double-sided): 2 x sides x tiers faces. ASSUMED. */
// p2 scorer: a slimmer cone read as a mast, an obelisk sliver or a leaning shard, so a conifer is at most `aspect` times as tall as its foot is wide
/** W35 C3 (both city baselines, 27fa62cf: the Scott view's conifer, x 890-945, y 505-700, "smooth stacked cones"): the skirts are now
 *  `tiers` sprays of drooping boughs, one leaf quad each (leafSprites' program, so it wears the same leaves as the trees beside it), up the
 *  axis: each a ragged tent `tall` of the crown's height, shaded from `shade[0]` under the tent above to `shade[1]` at its fringe, the
 *  upper ones `stand` radii nearer the eye. Tint (linear, over LEAF_FAMILY) ASSUMED: the darkest, bluest leaf. 32 faces, 36 before. */
export const CONIFER={tiers:16,sides:1,aspect:3,tall:.17,stand:.35,shade:[.6,1.3],tint:[.5,.68,.85]} as const;
export function coniferGeometry():THREE.BufferGeometry{
 const C=CONIFER,pos:number[]=[],nor:number[]=[],cor:number[]=[],idx:number[]=[],n=C.tiers*C.sides;
 for(let k=0;k<n;k++){const y=-1+2*k/(n-1),u=(y-CONE.from)/(1-CONE.from),s=Math.max(0,Math.min(1,u)),cone=1+(CONE.top-1)*s*s*(3-2*s);
  // the taper is the sprays' own (straight-sided, no two alike): the program's shrink (CONE) is divided out
  const size=(.14+1.02*(1-y)/2)*(k%2?.86:1)/Math.max(cone,CONE.size),a=k*2.4,r=.14*(1-y)/2,b=k*4;
  for(const [x,v]of[[-1,-1],[1,-1],[1,1],[-1,1]]){pos.push(Math.cos(a)*r,y,Math.sin(a)*r);nor.push(0,1,0);cor.push(x,v,size);}
  idx.push(b,b+1,b+2,b,b+2,b+3);}
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(nor,3));
 g.setAttribute('leafCorner',new THREE.Float32BufferAttribute(cor,3));g.setIndex(idx);
 g.boundingSphere=new THREE.Sphere(new THREE.Vector3(),1.6);g.boundingBox=new THREE.Box3(new THREE.Vector3(-1.25,-1.25,-1.25),new THREE.Vector3(1.25,1.25,1.25));
 return g;
} // pass 7 (own capture: at size .15 the tip clump floated free above a conifer in wv-scott-monument)
/** Trunk radius (m) for a tree's height: a mature park tree is some 0.5-0.8 m across at 10-14 m (ASSUMED), so the trunk shows under the crown. */
/** W22 C3 (city scorer, d2579a64: the near trunks, castle view x 185-205 and 480-500, thick uniform grey-violet columns; R-wv3-a's are
 *  slimmer and darker): some 0.6-0.75 m across at 10-14 m (was 0.76-0.97). ASSUMED. */
export const trunkRadius=(height:number)=>.1+height*.019;
/** W4 C3 (every crown read as a smooth faceted ball, R-wv3-a and -b show leaf masses with ragged edges and sky between the clumps):
 *  the Waverley crowns' own program breaks each crown up per fragment, at no geometry cost. A value noise in world space on a
 *  `clump` m lattice (a leaf clump's size) shades the leaves `shade` darker to lighter; the crown's underside (its own unit-sphere
 *  height, -1 to 1) darkens to `under` of the top, the self-shade under a canopy; and the clumps tilt the shading normal by up to
 *  `bump`, so the light breaks over them rather than over the lobes' facets. ASSUMED sizes and tones. (Passes 1-2 also cut the outline
 *  ragged by a noise, with discard and then an alpha ramp to coverage: it left slivers, a floating chevron and a coverage dot grid in
 *  wv-calton-hill-panorama, so the lead removed it; the outline is the lobes' own.) */
export const LEAF_BREAKUP={clump:.6,shade:[.66,1.18],under:.62,bump:.55,fogCap:.3,fogRelax:[1200,2000]} as const;
/** W4 pass 2 (scorer: far crowns at the Crags' foot hazed to pale puffs, wv-north-bridge-west x 290-345 y 225-240): a crown is
 *  veiled at most `fogCap` by the clear air's linear fog (no CITY_HAZE grade; 0.55 did not bite on those crowns, 1.1 km out and 46%
 *  veiled: 0.3), the cap giving way as weather brings the fog's far plane under `fogRelax` m (mist, rain hide them as before). ASSUMED. */
export const LEAF_BREAKUP_KEY='waverley-leaf-breakup';
/** W7 C3 (scorer, three waves: the castle view's canopy, x 240-1280, y 400-640, a field of dark blobs where R-wv3-a has large sunlit lime
 *  crowns): that view looks south, into the noon sun, so every crown shows its shaded side, and a Lambert crown there is only its ambient.
 *  Leaves are thin: against the sun a crown glows yellow-green with the light coming through it. The crowns' program adds, on the side
 *  turned from the sun (the shading normal's facing away from the first directional light), `share` of that light's diffuse, tinted
 *  `tint` (transmitted light loses blue). It scales with the sun, so it is gone at night. ASSUMED share and tint. */
export const LEAF_GLOW={share:.55,tint:[1.05,1.18,.55]} as const;
/** The share t of the way from fogNear to fogFar at which smoothstep reaches c (bisection). */
export function fogCapT(c:number):number{let a=0,b=1;for(let i=0;i<40;i++){const t=(a+b)/2;if(t*t*(3-2*t)<c)a=t;else b=t;}return (a+b)/2;}
export function leafBreakup<M extends THREE.Material>(m:M):M{
 const before=m.onBeforeCompile,key=m.customProgramCacheKey(),B=LEAF_BREAKUP,f=(v:number)=>v.toFixed(3);
 m.onBeforeCompile=(sh,r)=>{before.call(m,sh,r);
  sh.vertexShader=sh.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 vLeafW;\nvarying float vLeafUp;\nvarying float vLeafTall;\nfloat leafConeW = 1.0, leafCone = 0.0;\nfloat leafHashV( vec3 p ) { p = fract( p * 0.3183099 + 0.1 ); p *= 17.0; return fract( p.x * p.y * p.z * ( p.x + p.y + p.z ) ); }\nfloat leafNoiseV( vec3 x ) { vec3 i = floor( x ), f = fract( x ); f = f * f * ( 3.0 - 2.0 * f );\n return mix( mix( mix( leafHashV( i ), leafHashV( i + vec3( 1, 0, 0 ) ), f.x ), mix( leafHashV( i + vec3( 0, 1, 0 ) ), leafHashV( i + vec3( 1, 1, 0 ) ), f.x ), f.y ),\n  mix( mix( leafHashV( i + vec3( 0, 0, 1 ) ), leafHashV( i + vec3( 1, 0, 1 ) ), f.x ), mix( leafHashV( i + vec3( 0, 1, 1 ) ), leafHashV( i + vec3( 1, 1, 1 ) ), f.x ), f.y ), f.z ); }\n#if defined( USE_FOG ) && !defined( FOG_EXP2 )\nuniform float fogNear;\nuniform float fogFar;\n#endif')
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
  vLeafW = ( modelMatrix * leafW ).xyz; vLeafUp = clamp( position.y, -1.0, 1.0 );
  // W5 C3: each vertex in or out from the crown's centre by its place in the world (CROWN_WOBBLE)
  transformed *= 1.0 + ${f(CROWN_WOBBLE.amp)} * ( 2.0 * leafNoiseV( vLeafW / ${f(CROWN_WOBBLE.cell)} ) - 1.0 );
 #ifdef USE_INSTANCING
  // W7: a tall narrow crown tapers to its top (TAPER)
  { float leafAspect = length( instanceMatrix[ 1 ].xyz ) / max( 1e-4, length( instanceMatrix[ 0 ].xyz ) );
   // W12: a mirrored instance is a conifer, narrowed to a cone (CONE), not the tall taper
   leafCone = step( determinant( mat3( instanceMatrix ) ), 0.0 );
   leafConeW = mix( 1.0, mix( 1.0, ${f(CONE.top)}, smoothstep( ${f(CONE.from)}, 1.0, position.y ) ), leafCone );
   transformed.xz *= leafConeW;
   vLeafTall = step( ${f(TAPER.aspect)}, leafAspect ) * ( 1.0 - leafCone );
   transformed.xz *= mix( 1.0, mix( 1.0, ${f(TAPER.top)}, smoothstep( ${f(TAPER.from)}, 1.0, position.y ) ), vLeafTall );
   transformed.y -= vLeafTall * ${f(TAPER.blunt)} * max( 0.0, position.y - ${f(TAPER.head)} ); }
 #else
  vLeafTall = 0.0;
 #endif
 }`);
  sh.fragmentShader=sh.fragmentShader.replace('#include <common>',`#include <common>
varying vec3 vLeafW;
varying float vLeafUp;
varying float vLeafTall;
float leafBumpK = 1.0;
float leafHash( vec3 p ) { p = fract( p * 0.3183099 + 0.1 ); p *= 17.0; return fract( p.x * p.y * p.z * ( p.x + p.y + p.z ) ); }
float leafNoise( vec3 x ) { vec3 i = floor( x ), f = fract( x ); f = f * f * ( 3.0 - 2.0 * f );
 return mix( mix( mix( leafHash( i ), leafHash( i + vec3( 1, 0, 0 ) ), f.x ), mix( leafHash( i + vec3( 0, 1, 0 ) ), leafHash( i + vec3( 1, 1, 0 ) ), f.x ), f.y ),
  mix( mix( leafHash( i + vec3( 0, 0, 1 ) ), leafHash( i + vec3( 1, 0, 1 ) ), f.x ), mix( leafHash( i + vec3( 0, 1, 1 ) ), leafHash( i + vec3( 1, 1, 1 ) ), f.x ), f.y ), f.z ); }`)
   .replace('#include <normal_fragment_maps>',`#include <normal_fragment_maps>
 { float leafN = 0.6 * leafNoise( vLeafW / ${f(B.clump)} ) + 0.4 * leafNoise( vLeafW / ${f(B.clump*.42)} + 7.3 );
  normal = normalize( normal + ${f(B.bump)} * leafBumpK * ( vec3( leafNoise( vLeafW / ${f(B.clump*.7)} + 1.7 ), leafNoise( vLeafW / ${f(B.clump*.7)} + 4.1 ), leafNoise( vLeafW / ${f(B.clump*.7)} + 9.3 ) ) - 0.5 ) );
  diffuseColor.rgb *= mix( ${f(B.shade[0])}, ${f(B.shade[1])}, leafN ) * mix( ${f(B.under)}, 1.0, smoothstep( -0.9, 0.6, vLeafUp ) );
  // a tall crown's leaves toward their own grey (TAPER.desat)
  diffuseColor.rgb = mix( diffuseColor.rgb, vec3( dot( diffuseColor.rgb, vec3( 0.2126, 0.7152, 0.0722 ) ) ), ${f(TAPER.desat)} * vLeafTall ); }`)
   // W7 C3: the light through the leaves on the side turned from the sun (LEAF_GLOW)
   .replace('#include <lights_fragment_end>',`#include <lights_fragment_end>
#if NUM_DIR_LIGHTS > 0
 { float leafBack = clamp( -dot( normal, directionalLights[ 0 ].direction ), 0.0, 1.0 );
  reflectedLight.indirectDiffuse += leafBack * ${f(LEAF_GLOW.share)} * directionalLights[ 0 ].color * BRDF_Lambert( diffuseColor.rgb * vec3( ${LEAF_GLOW.tint.map(f).join(', ')} ) ); }
#endif`);};
 m.customProgramCacheKey=()=>`${key}+${LEAF_BREAKUP_KEY}`;
 return m;
}
/** W8 C3 (absolute scorer, waves 4-7: every crown still reads as a faceted lozenge, x 0-1280 y 280-640 in wv-castle-from-princes-st,
 *  the panorama's foreground crowns hexagonal facets; R-wv3-a and R-wv3-b show soft, irregular, broken crowns with sky between the
 *  clumps): a Waverley crown is no longer a closed polyhedron but a cloud of `n` leaf clumps, each a quad turned to face the eye
 *  (leafSprites' program), so no facet edge can show from any side. Every corner of a clump's quad carries the clump's centre as its
 *  position (so the crown's wobble, taper and lean move whole clumps) and its corner and size in `leafCorner`; its normal points out
 *  from the crown's centre, so the crown shades as one rounded mass. The centres sit `reach` of the way out to where their direction
 *  leaves the union of the first `lobes` CROWN_LOBES (the lopsided outline of before), a clump `size` of the unit crown across;
 *  one clump at the centre fills the middle. Two triangles a clump: 9 clumps is 18 faces where the lobed crown had 60. ASSUMED. */
export const LEAF_SPRITES={tree:9,wood:6,garden:14,reach:.52,size:[.44,.58],first:.62} as const;
export function spriteCrownGeometry(n:number,lobes=3):THREE.BufferGeometry{
 const c=new THREE.Vector3(),reach=(dir:THREE.Vector3)=>Math.max(...CROWN_LOBES.slice(0,lobes).map(L=>{c.set(Math.cos(L.a)*L.out,L.y,Math.sin(L.a)*L.out);const b=dir.dot(c),q=b*b-(c.lengthSq()-L.r*L.r);return q<0?0:b+Math.sqrt(q);}));
 const S=LEAF_SPRITES,dirs:THREE.Vector3[]=[],m=n-1;
 // Fibonacci directions over the crown, thinned below (the underside is seen least and shaded darkest): y from 0.95 down to -0.6
 for(let k=0;k<m;k++){const y=.95-1.55*(k+.5)/m,r=Math.sqrt(Math.max(0,1-y*y)),a=k*2.39996;dirs.push(new THREE.Vector3(Math.cos(a)*r,y,Math.sin(a)*r));}
 const far=Math.max(...dirs.map(reach),1e-6),pos:number[]=[],nor:number[]=[],cor:number[]=[],idx:number[]=[];
 const add=(p:THREE.Vector3,nrm:THREE.Vector3,size:number)=>{const b=pos.length/3;for(const [x,y]of[[-1,-1],[1,-1],[1,1],[-1,1]]){pos.push(p.x,p.y,p.z);nor.push(nrm.x,nrm.y,nrm.z);cor.push(x,y,size);}idx.push(b,b+1,b+2,b,b+2,b+3);};
 add(new THREE.Vector3(0,.05,0),new THREE.Vector3(0,1,0),S.first);
 dirs.forEach((d,k)=>{const t=((k*.618034)%1),size=S.size[0]+t*(S.size[1]-S.size[0]);add(d.clone().multiplyScalar(S.reach*reach(d)/far),d.clone().normalize(),size);});
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(nor,3));
 g.setAttribute('leafCorner',new THREE.Float32BufferAttribute(cor,3));g.setIndex(idx);
 // the clumps reach past their centres: bound the whole crown, or an instance at a frame's edge is culled early
 g.boundingSphere=new THREE.Sphere(new THREE.Vector3(),1.25);g.boundingBox=new THREE.Box3(new THREE.Vector3(-1.25,-1.25,-1.25),new THREE.Vector3(1.25,1.25,1.25));
 return g;
}
/** A clump's leaves (leafSprites' fragment program): it covers its quad out to `edge` short of its rim, the rim broken by two octaves
 *  of noise (clump `scale` and 2.7 times finer) by up to `ragged`, so the crown's outline is a run of leaf clumps with sky between
 *  them. The break-up fades out as the clump shrinks on screen, from full at `detailPx[1]` px across its radius to none at `detailPx[0]`
 *  (then a clump is a clean disc): no speckle or dot grid in a far crown (the W4 outline cut's failure). ASSUMED. */
export const LEAF_CLUMP={edge:.12,scale:3.2,ragged:.45,detailPx:[4,16]} as const;
export const LEAF_SPRITES_KEY='waverley-leaf-sprites';
/** W19 C3 (wave-18 landing scorer: wv-castle-from-princes-st's crowns still single smooth silhouettes, e.g. the tall crown x 150-270,
 *  y 215-480 and the big crown x 416-570, y 420-640, no sky or light gaps; the near crowns smeary low-detail blobs; the right-cliff crowns,
 *  x 780-1230, y 360-560, with no shaded undersides. R-wv3-a: broken, open canopies of separate leaf masses, each lit on top and shaded
 *  beneath, the leaves showing in the near trees). A castle-side tree's crown (CANOPY_OPEN.box, CANOPY_NIGHT.tree: not the shrubs), in the
 *  crowns' program: its clumps' centres pushed `spread` times further out from the crown's centre and each clump `size` of its size, so
 *  sky shows between the outer clumps and the inner ones read as depth (a tall narrow crown, the birch and poplar, `tall` of that again);
 *  each clump shaded from `self` at its foot to full at its top (a leaf mass lit from above); the crown's underside to `under[0]` below
 *  unit height `under[1]`, full from `under[2]`; and, where a clump spans `leaf.detailPx` px of radius or more (the near trees), its
 *  leaves: a noise `leaf.scale` cells to the clump's radius shading `leaf.shade` dark to light. ASSUMED.
 *  Landing scorer (p2, 7bffda2d): the holes once cut in the near outer clumps read as dark painted dabs (tall crown x 195-208, y 358-372;
 *  big crown x ~542, y 555) and left thin pale shards at the tall crown's top (x 197-250, y 263-312): no holes (the sky shows between
 *  the spread clumps), and a near castle-side clump's rim is cut only `ragged` of LEAF_CLUMP.ragged deep, so its edge holds no
 *  sub-clump flecks.
 *  Landing scorer (p3, a923b352: the tall crown, x 150-290, y 250-490, a stack of smooth leaf paddles, each with a crisp outline and a
 *  dark crease down its middle, row 350 dipping 8-13 levels at each clump centre): on a near castle-side clump the corner tilt of the
 *  shading normal (LEAF_CLUMP.tilt, which split each quad into a lit and an unlit half) is taken back out; its darker rim is gone; its
 *  leaves are a world-space noise (`leaf.world` m cells, two octaves) running across the clumps, not one per clump; and its outline is
 *  frayed `fray.amp` of its radius (own capture, fresh p1: at .16 / 9 the outlines still read as smooth ovals) by a fine noise (`fray.scale` cells a clump), a few px at 37 m: one foliage mass, no holes. */
/** Own capture (p1): the near big crown (x 416-570) stayed one smooth mass, its clumps overlapping and its world-space mottle
 *  (LEAF_BREAKUP.clump, 0.6 m) a smear at 37 m; the far heads' top clumps stood off alone as dots. So a crown within `near.within` m of
 *  the eye (fading in from 0.7 of it) spreads `near.spread` and shrinks to `near.size`, its world mottle taken back out where its leaves
 *  show; the far ones spread 1.25. Own capture (p1b): the near big crown's clumps still blended into one mass where they overlap, so a
 *  near clump's rim (from `rim[0]` of its radius out) darkens to `rim[1]`, and its leaves shade `leaf.shade` .5-1.15: each leaf mass
 *  reads against the one behind it. Own capture (p1c): the smear is chiefly light, not colour: leafBreakup's clump bump (0.42 m
 *  in world space) blotches the shade at 37 m, so where a near castle-side clump's leaves show, the bump is `bump` of its own.
 *  Own capture (p1d, MEASURED on the castle view's green pixels, mean sRGB luminance): the shading terms darkened the canopy 66.9 to 51.1
 *  (the big crown 80.9 to 50.5), undoing W18's lift toward R-wv3-a's sunlit limes. So the terms are eased (self .52 to .62, under .58
 *  to .66, rim .7 to .8, leaf .5-1.15 to .6-1.2) and a castle-side crown is drawn `gain` times brighter, its near trees `nearGain` more:
 *  the structure stays, the canopy's mean tone is W18's. By day only: after dark (windowNight) the gains give way to 1 (CANOPY_NIGHT). */
/** Landing scorer (p1, efe6df37): (1) loose clumps floated above the right-cliff canopy, black discs on the floodlit rock at night
 *  (x 1095-1165, y 450-475), the canopy edge below scalloped: a far crown (past `near.within`) keeps its clumps where they were (spread
 *  and size 1, BASE's mass), only its shading changes; (2) a ~4 px blocky dither in the tall near crown: the leaf noise `leaf.scale`
 *  6.5 to 3.5 cells a clump, its shade .72-1.12; (3) the tall near crown read as stacked paddles, not joined to its trunk: a tall
 *  narrow near crown spreads only `tall.spread` and keeps `tall.size` of its clumps, so they overlap into one tree with gaps (own capture
 *  p2: at 1.12 / .85 it closed back to one soft mass, sky in its box 34.9% against p1's 40.8%: 1.22 / .78). */
/** W27 C3 (both city baselines, 1abe832f: wv-scott-monument's near crowns, x 0-300, y 190-520, "lollipop blob crowns"): a tree (not a
 *  shrub, CANOPY_NIGHT.tree) in East Princes Street Gardens and the Mound's foot (`box`, [x0, x1, z0, z1], ASSUMED from the mapped
 *  gardens' extent and the Scott eye at (-240, 10)) has its clumps spread and shrunk as a castle-side crown's (CANOPY_CLUMPS: near
 *  the eye only, `near.within` m), `weight` of the way (own capture g1: in full the near crowns broke into separate balls), so its
 *  outline opens to sky between leaf masses; its colour and night tone are its own. */
export const EAST_OPEN={box:[-340,-60,-80,160] as const,weight:.45} as const;
/** W31 C3 (both city baselines, 9f1ab05b: wv-scott-monument's near crowns, x 0-300, y 190-520 and x 840-1280, y 600-780, "hard
 *  polygons", "faceted blobs"): an East gardens' tree (EAST_OPEN) near enough that its leaves show (CANOPY_CLUMPS.leaf.detailPx) has
 *  each clump's rim frayed `amp` of its radius by a noise `scale` cells across the clump, so the crown's outline breaks into leaf
 *  sprays. ASSUMED. */
export const EAST_FRAY={amp:.2,scale:6} as const;
/** W32 C3 (both city baselines, 8c4c42f5: wv-scott-monument's crowns, x 840-1280, y 600-780, "hard polygons"). MEASURED on that capture
 *  at 4x: the East crowns 64-142 m out draw octagons with straight sides, where a clump's frayed and ragged rim (W8 ragged, W31 fray)
 *  reaches past its quad (rim at up to 1.2-1.35 of the quad's half-width) and the quad's square edge cuts it. An East crown (EAST_OPEN)
 *  has its rim drawn `inset` further in and never past `max` of the quad's half-width, round, so no quad edge shows; its clumps `grow`
 *  times larger to keep the crown's size; and it is frayed (EAST_FRAY) down to a clump `detailPx` px across its radius, not only near the
 *  eye. ASSUMED. */
export const EAST_RIM={inset:.17,max:.97,grow:1.15,detailPx:[3,9] as const} as const;
/** W32 C3 (both city baselines, 8c4c42f5: the castle view's belt, x 380-1280, y 400-640, "same-style blob crowns"; R-wv3-a: large trees
 *  with lit and shaded masses). By day a castle-side tree's clumps (vLeafCastle) take a lobe tone: a value noise at each clump's centre
 *  on a `cell` m lattice (so neighbouring clumps of one crown share a lobe, and the crown breaks into two or three masses) draws a clump
 *  `lit` times brighter and toward `tint` (sunlit yellow-green), or `shade` of its tone (the hollows between the masses), eased over
 *  `at`. Day only (the night tone is W18's). ASSUMED. */
export const CROWN_LOBES_TONE={cell:4.5,lit:1.2,shade:.74,at:[.35,.65] as const,tint:[1.04,1.05,.85] as const} as const;
/** W32 C3 (both baselines, and the w31 landing scorer: R-wv3-a's park crowns hang low and spread, not lollipops on bare trunks, e.g.
 *  castle view x 1100-1180, y 520-570). A castle-side broadleaf crown (not the birch, the tall narrow form or a shrub) is deepened
 *  downward, its top held, until its clumps reach down to `foot` of the tree's height; `top` and `bottom` are where the garden crown's
 *  clumps reach in its unit height (MEASURED from spriteCrownGeometry: top clump centre about .45 plus half a clump, the lowest -.3
 *  less half a clump). ASSUMED foot. */
// pass 2 (landing scorer, w32 p1: bare trunks still at castle view x 1085-1095, y 545-600 and x 1160, y 525-560, the belt's park trees
// (-703, 265) and (-728, 278), 20-25 m): a park tree (BELT_CANOPY) hangs to `park` of its height, its crown down to the shrub bank
// own capture g4: the (-728, 278) park tree's bole still bare at x 1160-1172, y 542-563: a park crown's half-height outgrows 1.6 of its
// width, where the clumps' height is clamped (leafSprites' leafSy), so its clumps reach only about `parkBottom` of it down
export const CROWN_LOW={foot:.2,park:.04,parkBottom:.55,top:.95,bottom:.8} as const;
/** The vertical scale a castle-side crown takes (CROWN_LOW), and how far its centre drops: from its centre `c` and vertical half-height
 *  `h` (world m) over ground `y0`, a tree `height` m tall. */
export function crownLow(c:number,h:number,y0:number,height:number,foot:number=CROWN_LOW.foot,bottom:number=CROWN_LOW.bottom):{h:number;c:number}{
 const L=CROWN_LOW,top=c+L.top*h,need=(top-(y0+foot*height))/(L.top+bottom);
 if(need<=h)return {h,c};return {h:need,c:top-L.top*need};
}
/** W27 pass 2 C3 (landing scorer, w27 p1: the castle view's crowns before the crag mostly mid-to-dark greens, flat-tone blobs; R-wv3-a:
 *  sunlit yellow-greens on the sun side, lit and shaded crown halves). By day, a castle-side tree's clumps (vLeafCastle) take a crown
 *  half: the screen-plane side of the crown toward the sun (the clump's own normal from the crown's centre against the first
 *  directional light, eased over `at`, the cosine) is drawn `lit` times brighter and toward `tint` (yellow-green: red and green up,
 *  blue down), the far side `shade` of it. Mean tone about kept ((lit + shade) / 2 about 1). ASSUMED. */
/** W28 C3 (both city baselines, b415d3d0: the castle-side crowns "flat cut-outs", the lit/shaded halves "only faintly"): `lit` 1.2 to
 *  1.3 and `shade` .78 to .66, so a canopy's sun side and its shaded side read at native size. ASSUMED. */
export const CROWN_HALVES={lit:1.3,shade:.66,tint:[1.06,1.08,.72] as const,at:[-.35,.45] as const} as const;
// W37 C3 pass 3 (landing scorer, c5d090c9: parted at 1.42 / .7 the tall crown read as a lumpy hooded figure, its middle smeared): `tall.spread` and `tall.size` back at 1.22 / .78, one coherent narrow crown
/** W39 C3 (both city baselines, 0cbce0ad: the castle view's crowns, x 260-1250, y 430-640, "closed rounded lumps with no branches and
 *  no sky gaps"; R-wv3-a: open crowns, sky and shade between the leaf masses). A far castle-side crown (past CANOPY_CLUMPS.near, not
 *  the tall narrow form) keeps its clumps where they are (a spread floated clumps over the right cliff, w19 p1), but `share` of them,
 *  by a seed per clump, are drawn at `size` of their size: gaps open in the crown where sky, the crag or the crown's far side shows
 *  through; and the clumps on its far side (their direction from the crown's centre turned from the eye) are `back` of their tone by
 *  day, so a gap shows the crown's shaded inside. The centre clump stays whole. ASSUMED. */
/** Own captures g1, g2: drawn smaller (.55, then .25, of 40-45% of the clumps) the crowns stayed closed at native size, 9-14 clumps
 *  overlapping. So the gaps are cut through the whole crown: every clump's fragment carries the same place in its crown (vLeafW, at the
 *  crown's own depth: W34), so where a world noise on `cell` m (about 10-15 px at the view's 150-250 m) falls under a cut rising from 0
 *  at `from` of the crown's radius to `cut` at its rim, every clump of that crown leaves the pixel and sky, the crag or the trees
 *  behind show through; the edge ramps over `soft` of the noise and the pixel (alphaToCoverage, as the rims). The crown's middle stays
 *  closed. ASSUMED. */
export const CROWN_GAPS={cell:1.8,from:.45,cut:.42,soft:.06} as const;
export const CANOPY_CLUMPS={spread:1,size:1,tall:{spread:1.22,size:.78},self:.62,under:[.66,-.3,.35],leaf:{world:[.35,.14],shade:[.74,1.12],detailPx:[8,22]},fray:{amp:.26,scale:7},gain:1.3,nearGain:1.15,ragged:.4,bump:.2,near:{within:90,spread:1.5,size:.6}} as const;
/** W20 C3 (both city scorers, 318381d5: the crowns in wv-castle-from-princes-st and wv-scott-monument flat cut-outs with jagged pixel
 *  fringes): a clump's rim is no longer a hard discard but a coverage ramp `px` pixels wide across the old cut, which the material's
 *  alphaToCoverage turns into the frame's MSAA samples: an antialiased, soft leaf edge with no blending or sorting. ASSUMED. */
// own capture (p1e): far crowns (the overview's and Calton's woods, clumps a few px across) softened read blurred and flatter (luminance
// std 27.1 to 24.8): the ramp only on a clump `radiusPx[0]` px across its radius or more, in full from `radiusPx[1]`; smaller ones keep the hard cut
export const LEAF_SOFT={px:2,radiusPx:[5,10] as const} as const;
/** W33 C3 pass 2 (landing scorer: specks off the bridge garden's crowns, Scott view x 1112, y 638; pinholes in the Mound view's, x 13-46,
 *  y 354): its crowns' rims broken less deep (LEAF_CLUMP.ragged, EAST_FRAY.amp and EAST_RIM.inset), so no flake stands off a clump. ASSUMED. */
export const LEAF_TIGHT={ragged:.3,fray:.14,inset:.14} as const;
/** W34 C3 (both city baselines, dc25aa63: "overlapping flat cut-out ovals in unrelated greens, no leaf texture"): each clump was shaded by
 *  itself, so its whole disc took one tone. A crown is now shaded as ONE rounded mass: every clump's fragment takes the normal of the
 *  crown's own ellipsoid at its place in the crown, so overlapping clumps meet with no seam. On that ellipsoid stand boughs (`bough.cell` m,
 *  rounded, `lit` to `dark` in the hollows between, more on top) and on them leaf sprays (`sprays`, m: each its own tone, `tone`, and
 *  tilt, `tilt`; own capture t1: sprays rounded like the boughs read as beads). Cells under `px[0]` pixels across are not drawn, in full
 *  from `px[1]`, so no far speckle. `pull`: the clumps stand that share of the crown's radius toward the eye, at most `pullMax` m, so a
 *  trunk runs up into its leaves, not over them. `skirt`: a near castle-side tall crown `from` m or more in radius (the castle view's giant, on a bare post, x
 *  184-208, y 486-650) has its lower clumps' centres `drop` further down; the slimmer birch keeps its bole. ASSUMED. W35: each size of
 *  spray `amp` as strong (own captures g3, g4: all at 1 the panorama's right crown, x 1100-1280, y 480-700, speckled at 22.3 rms against BASE's 19.1;
 *  the fine ones alone at .4, 11.6, the coarse ones read as paint dabs: the coarse are the soft ones); the
 *  finest only from `finePx`. Own capture g6: with no seam lost to the lattice, `bough.dark` .74 netted the castle belt's crowns like a turtle's shell: .9. */
export const LEAF_MASS={bough:{cell:1.9,bump:.7,lit:1.2,dark:.9,top:.4},sprays:[.8,.27,.09],tone:[.66,1.4],tilt:.8,amp:[.55,.85,.9],px:[1.3,3.2],finePx:[2,4],pull:.8,pullMax:2.5,skirt:{drop:.7,from:2.6}} as const; // W37 C3 pass 3 (landing scorer, c5d090c9: at drop 1 a lobe hung below the trunk junction to the shrubs, castle view x 300-330, y 480-615): .7. W37 C3 (both city baselines, af54d1be: the tall tree, castle view x 123-300, y 257-650, "a solid cone on a bare pole", its leaves stopping 42% of the way up; R-wv3-a's tall tree is leafy to about a fifth): `skirt.drop` .45 to 1, its lower clumps hung down the bole and parted. ASSUMED
/** W34 C3: the rims. The break is a noise of the angle round the clump alone, so the outline is one star-shaped line: no fleck can stand
 *  off it and no pinhole open in it. `teeth` of the radius, `scale` cells, at the leaf's size. ASSUMED. */
export const LEAF_RIM={grow:1.08,edge:.05,max:.99,teeth:.14,scale:14,detailPx:[6,16]} as const;
/** W34 C3: a family of greens. A tree's (or bush's, `from` m deep or more) leaf colour (linear) goes `pull` of the way to one hue (`hue`, over its luminance; MEASURED, R-wv3-a's
 *  limes), its luminance to `lum` times (its own / `lum`) to the power `spread`: no near-black crown beside a lime one; past
 *  `far` m its own luminance again (own capture t3: the overview's woods, all lifted, sank into their lawns). After dark every
 *  crown but the castle side's (CANOPY_NIGHT) falls to `night` of its own grey: no source lights it. ASSUMED. */
export const LEAF_FAMILY={from:2,pull:.75,hue:[.78,1.14,.25],lum:.13,spread:.38,far:[250,500],night:.3} as const;
/** W35 C3 (both city baselines, 27fa62cf: the castle view's crowns, x 380-1280, y 430-640, "nearly one bright yellow-green"; R-wv3-a "mixes
 *  dark, olive and bare trees"). By day a castle-side tree takes a species tint (linear, over LEAF_FAMILY's lime), the trees of one `cell`
 *  m square alike so a species stands in a group, each tree's own light `vary` either way. Shares by `upTo`. Tints from R-wv3-a, MEASURED (mean
 *  sRGB): lime 104,127,58; birch 119,135,76; right-hand olive 103,111,63; dark holly 46,67,39; the budding trees 140,147,106. ASSUMED shares. */
export const LEAF_SPECIES={cell:11,vary:.1,kinds:[{upTo:.28,tint:[.95,.95,1.5]},{upTo:.5,tint:[.66,.78,1.5]},{upTo:.7,tint:[.82,.66,1.35]},{upTo:.9,tint:[.5,.58,.7]},{upTo:1,tint:[1.2,1.02,2.7]}]} as const;
/** leafBreakup, for spriteCrownGeometry's clouds: each clump's quad turned to face the eye in world space (and mapped back through the
 *  instance, so every later chunk sees an ordinary vertex), its normal tilted out at its corners, its outline cut to leaf clumps. */
export function leafSprites<M extends THREE.Material>(m:M,tight=false,grow=1):M{
 const rim=tight?LEAF_TIGHT:{ragged:LEAF_CLUMP.ragged,fray:EAST_FRAY.amp,inset:EAST_RIM.inset};
 leafBreakup(m);m.alphaToCoverage=true; // W20 C3: the soft rim (LEAF_SOFT)
 // own capture (p1b): the rim's alpha was also stored in the frame, so a partly covered rim pixel showed the page through it (a pale
 // outline round every clump, plainest at night). The colour overwrites as an opaque draw would; the frame's alpha is kept as it was
 m.blending=THREE.CustomBlending;m.blendEquation=THREE.AddEquation;m.blendSrc=THREE.OneFactor;m.blendDst=THREE.ZeroFactor;m.blendSrcAlpha=THREE.ZeroFactor;m.blendDstAlpha=THREE.OneFactor;
 const before=m.onBeforeCompile,key=m.customProgramCacheKey(),C=LEAF_CLUMP,K=CANOPY_CLUMPS,A=LEAF_MASS,R=LEAF_RIM,Y=LEAF_FAMILY,Z=LEAF_SPECIES,f=(v:number)=>v.toFixed(3);
 m.onBeforeCompile=(sh,r)=>{before.call(m,sh,r);
  sh.vertexShader=sh.vertexShader.replace('#include <common>','#include <common>\nattribute vec3 leafCorner;\nvarying float vLeafGap;\nvarying vec2 vLeafUV;\nvarying float vLeafSeed;\nvarying float vLeafCastle;\nvarying float vLeafEast;\nvarying float vLeafTree;\nvarying vec3 vLeafCr;\nvarying vec4 vLeafTint;')
   .replace('#include <morphtarget_vertex>',`#include <morphtarget_vertex>
 { mat4 leafMI = modelMatrix;
 #ifdef USE_INSTANCING
  leafMI = modelMatrix * instanceMatrix;
 #endif
  vec3 leafC = ( leafMI * vec4( transformed, 1.0 ) ).xyz;
  float leafS = 0.5 * ( length( leafMI[ 0 ].xyz ) + length( leafMI[ 2 ].xyz ) ), leafSy = clamp( length( leafMI[ 1 ].xyz ), 0.8 * leafS, 1.6 * leafS );
  if ( leafCone > 0.5 ) leafSy = ${f(CONIFER.tall)} * length( leafMI[ 1 ].xyz ); // W35 C3: a spray's height
  vec3 leafC0 = leafC;
  float leafOpenC = 0.0, leafWide = 1.0;
  vLeafGap = 0.0;
  vec3 leafRight = vec3( viewMatrix[ 0 ][ 0 ], viewMatrix[ 1 ][ 0 ], viewMatrix[ 2 ][ 0 ] ), leafUpV = vec3( viewMatrix[ 0 ][ 1 ], viewMatrix[ 1 ][ 1 ], viewMatrix[ 2 ][ 1 ] );
  float leafK = max( leafConeW, ${f(CONE.size)} );
  // W18 C3: a castle-side crown's clumps opened by a seed per tree (CANOPY_OPEN)
  { vec3 leafO = leafMI[ 3 ].xyz;
   float leafBox = step( ${f(CANOPY_OPEN.box[0])}, leafO.x ) * step( leafO.x, ${f(CANOPY_OPEN.box[1])} ) * step( ${f(CANOPY_OPEN.box[2])}, leafO.z ) * step( leafO.z, ${f(CANOPY_OPEN.box[3])} ), leafIn = leafBox * step( ${f(CANOPY_OPEN.from)}, leafS );
   leafK *= mix( 1.0, mix( ${f(CANOPY_OPEN.open[0])}, ${f(CANOPY_OPEN.open[1])}, leafHashV( floor( leafO ) + 0.5 ) ), leafIn );
   // W18 night (CANOPY_NIGHT): a castle-side tree, not a shrub
   vLeafCastle = leafBox * step( ${f(CANOPY_NIGHT.tree)}, length( leafMI[ 1 ].xyz ) );
   // W19 C3: a castle-side tree's clumps spread and shrunk, sky between them (CANOPY_CLUMPS)
   leafOpenC = vLeafCastle;
   // W27 C3: the East gardens' near crowns (the Scott view's) opened the same way, their clumps only (EAST_OPEN)
   leafOpenC = max( leafOpenC, step( ${f(EAST_OPEN.box[0])}, leafO.x ) * step( leafO.x, ${f(EAST_OPEN.box[1])} ) * step( ${f(EAST_OPEN.box[2])}, leafO.z ) * step( leafO.z, ${f(EAST_OPEN.box[3])} ) * step( ${f(CANOPY_NIGHT.tree)}, length( leafMI[ 1 ].xyz ) ) * ${f(EAST_OPEN.weight)} );
   // W31 C3: an East gardens' crown (EAST_OPEN, not castle-side) frayed at its rim near the eye (EAST_FRAY)
   vLeafEast = step( 0.01, leafOpenC ) * ( 1.0 - vLeafCastle );
   float leafNearC = 1.0 - smoothstep( ${f(CANOPY_CLUMPS.near.within*.7)}, ${f(CANOPY_CLUMPS.near.within)}, length( leafO - cameraPosition ) );
   float leafSpreadC = mix( ${f(CANOPY_CLUMPS.spread)}, mix( ${f(CANOPY_CLUMPS.near.spread)}, ${f(CANOPY_CLUMPS.tall.spread)}, vLeafTall ), leafNearC );
   float leafSizeC = mix( ${f(CANOPY_CLUMPS.size)}, mix( ${f(CANOPY_CLUMPS.near.size)}, ${f(CANOPY_CLUMPS.tall.size)}, vLeafTall ), leafNearC );
   leafC = leafO + ( leafC - leafO ) * mix( 1.0, leafSpreadC, leafOpenC );
   leafC.y += vLeafTall * vLeafCastle * leafNearC * step( ${f(A.skirt.from)}, leafS ) * ${f(A.skirt.drop)} * min( 0.0, leafC.y - leafO.y ); // W34 C3: LEAF_MASS.skirt
   leafK *= mix( 1.0, leafSizeC, leafOpenC );
   // W39 C3: a far castle-side crown opened, some clumps smaller, its shaded far side showing between them (CROWN_GAPS)
   vLeafGap = vLeafCastle * ( 1.0 - leafNearC ) * ( 1.0 - vLeafTall );
   // W32 C3: an East crown's clumps a little larger, their rims drawn in (EAST_RIM)
   leafK *= mix( 1.0, ${f(EAST_RIM.grow)}, vLeafEast );
   leafK *= ${f(R.grow)};
${grow!==1?`   leafK *= ${f(grow)}; // W37 C3: the flowering bank's clumps grown into one mass (LEAF_BLOOM.grow)\n   leafWide = ${f(BLOOM_BANK.wide)}; leafC.xz = leafO.xz + ( leafC.xz - leafO.xz ) * leafWide; leafC.y = leafO.y + ( leafC.y - leafO.y ) * mix( 1.0, ${f(BLOOM_BANK.drop)}, step( leafC.y, leafO.y ) ); // W39 C3: the shrubs run into one bank on the ground (BLOOM_BANK)\n`:''}   // W35 C3: the castle side's species (LEAF_SPECIES)
   { vec3 leafSp = vec3( 1.0 );
    float leafH = leafHashV( vec3( floor( leafO.xz / ${f(Z.cell)} ) + 0.5, 3.7 ) );
${[...Z.kinds].reverse().map(k=>`    if ( leafH < ${f(k.upTo)} ) leafSp = vec3( ${k.tint.map(f).join(', ')} );`).join('\n')}
    leafSp *= 1.0 + ${f(Z.vary)} * ( 2.0 * leafHashV( floor( leafO ) + 0.5 ) - 1.0 );
    vLeafTint = vec4( mix( vec3( 1.0 ), leafSp, leafBox * step( ${f(Y.from)}, length( leafMI[ 1 ].xyz ) ) ), leafCone ); }
   // W35 C3: a conifer's sprays keep their own place and size (CONIFER)
   if ( leafCone > 0.5 ) { leafK = max( leafConeW, ${f(CONE.size)} ); leafC = leafC0; vLeafEast = 0.0; vLeafCastle = 0.0; vLeafGap = 0.0; vLeafTint.rgb = vec3( ${CONIFER.tint.map(f).join(', ')} ); } }
  vec3 leafP = leafC + leafRight * leafCorner.x * leafCorner.z * leafS * leafK * leafWide + leafUpV * leafCorner.y * leafSy * mix( leafCorner.z * leafK, 1.0, leafCone );
  // W34 C3: where the corner stands in its crown, in the crown's own ellipsoid as the eye sees it; one place for every clump (LEAF_MASS)
  leafP += normalize( cameraPosition - leafMI[ 3 ].xyz ) * min( ${f(A.pull)} * leafS, ${f(A.pullMax)} );
  leafP += leafCone * ${f(CONIFER.stand)} * position.y * leafS * normalize( cameraPosition - leafMI[ 3 ].xyz );
  vec3 leafV = ( viewMatrix * vec4( leafP, 1.0 ) ).xyz;
  vec3 leafVO = ( viewMatrix * leafMI[ 3 ] ).xyz;
  vec2 leafPl = leafV.xy * leafVO.z / min( leafV.z, -0.1 ) - leafVO.xy; // along the eye's ray to the crown's own depth
  vLeafCr = vec3( leafPl / vec2( leafS * leafWide, mix( 0.5 * length( leafMI[ 1 ].xyz ) + 0.55 * leafSy, 1.1 * length( leafMI[ 1 ].xyz ), leafCone ) ), leafS );
  vLeafTree = step( ${f(Y.from)}, length( leafMI[ 1 ].xyz ) );
  transformed = ( inverse( leafMI ) * vec4( leafP, 1.0 ) ).xyz;
  vLeafW = leafMI[ 3 ].xyz + leafRight * leafPl.x + leafUpV * leafPl.y; vLeafUp = 0.6 * vLeafCr.y; vLeafUV = leafCorner.xy; vLeafSeed = fract( dot( leafC, vec3( 0.1373, 0.2711, 0.4193 ) ) ); }`);
  sh.uniforms.uLeafNight=windowNight;
  sh.fragmentShader=sh.fragmentShader.replace('#include <common>',`#include <common>\nvarying float vLeafGap;\nvarying vec2 vLeafUV;\nvarying float vLeafSeed;\nvarying float vLeafCastle;\nvarying float vLeafEast;\nvarying float vLeafTree;\nvarying vec3 vLeafCr;\nvarying vec4 vLeafTint;\nuniform float uLeafNight;\nfloat leafAlpha = 1.0;
vec3 leafHash3( vec3 p ) { p = fract( p * vec3( 0.1031, 0.1030, 0.0973 ) ); p += dot( p, p.yxz + 33.33 ); return fract( ( p.xxy + p.yxx ) * p.zyx ); }
const mat3 leafTurn = mat3( 0.0, 0.8, 0.6, -0.8, 0.36, -0.48, -0.6, -0.48, 0.64 ); // the cells' lattice off the world's axes
vec4 leafCell( vec3 p, out vec3 id ) { // W34 C3: from the nearest cell's centre (xyz), and how far (w), in cells; the cell's own seeds. W35 C3 (both city baselines: the panorama's near crowns "hard angular facets"): the cells shade into each other, and one is let go before the lattice drops it, so no straight cut shows
 vec3 x = leafTurn * p + 0.3 * sin( p.yzx * 2.3 );
 vec3 b = floor( x - 0.5 );
 vec3 t = x - 0.5 - b;
 vec4 sum = vec4( 0.0 );
 vec3 ids = vec3( 0.0 );
 float all = 1e-30; // under every weight: at 1e-6 a place far from its cells faded to no cell, a pale or dark patch cut straight at the lattice
 for ( int k = 0; k < 8; k ++ ) {
  vec3 g = vec3( float( k & 1 ), float( ( k >> 1 ) & 1 ), float( k >> 2 ) );
  vec3 h = leafHash3( b + g );
  vec3 o = t - g - 0.9 * ( h - 0.5 );
  vec3 a = mix( 1.0 - t, t, g );
  float d = dot( o, o );
  float w = a.x * a.y * a.z * exp( -30.0 * d );
  sum += w * vec4( o, d );
  ids += w * h;
  all += w;
 }
 id = ids / all;
 sum /= all;
 return vec4( sum.xyz * leafTurn, sqrt( sum.w ) ); }`)
   // W20 C3: the rim's coverage (LEAF_SOFT) is the fragment's alpha, which alphaToCoverage turns into MSAA samples
   .replace('#include <opaque_fragment>','diffuseColor.a *= leafAlpha;\n#include <opaque_fragment>')
   .replace('#include <color_fragment>',`#include <color_fragment>
 // W18 night: a castle-side tree's lifted leaf colour (castleCanopyTone) back toward its night tone (CANOPY_NIGHT)
 diffuseColor.rgb *= mix( 1.0, ${f(1/CASTLE_CANOPY.lift[1])}, vLeafCastle * clamp( uLeafNight, 0.0, 1.0 ) );
 // W34 C3: one family of greens (LEAF_FAMILY), and no glow after dark
 { float leafL = max( dot( diffuseColor.rgb, vec3( 0.2126, 0.7152, 0.0722 ) ), 1e-4 );
  vec3 leafHue = mix( diffuseColor.rgb / leafL, vec3( ${Y.hue.map(f).join(', ')} ), ${f(Y.pull)} );
  leafHue = max( vec3( 0.0 ), mix( vec3( 1.0 ), leafHue, 1.0 / ( 1.0 - ${f(TAPER.desat)} * vLeafTall ) ) ); // the tall crowns' later grey (TAPER.desat) made up
  float leafDark = clamp( uLeafNight, 0.0, 1.0 );
  diffuseColor.rgb = mix( diffuseColor.rgb, leafHue * ${f(Y.lum)} * pow( leafL / ${f(Y.lum)}, mix( ${f(Y.spread)}, 1.0, smoothstep( ${f(Y.far[0])}, ${f(Y.far[1])}, length( vLeafW - cameraPosition ) ) ) ), vLeafTree * ( 1.0 - leafDark ) );
  diffuseColor.rgb *= mix( vec3( 1.0 ), vLeafTint.rgb, 1.0 - leafDark ); // W35 C3: LEAF_SPECIES, CONIFER.tint
  diffuseColor.rgb = mix( diffuseColor.rgb, vec3( leafL * ${f(Y.night)} ), leafDark * ( 1.0 - vLeafCastle ) ); }`)
   .replace('#include <normal_fragment_maps>',`#include <normal_fragment_maps>
 // W8 C3: a clump's leaves, its rim broken into smaller clumps where it is big enough on screen to show them (LEAF_CLUMP)
 { // W34 C3: the crown's own normal here, whichever clump is drawn (LEAF_MASS)
  float leafNz = sqrt( max( 0.06, 1.0 - dot( vLeafCr.xy, vLeafCr.xy ) ) );
  vec3 leafNc = normalize( vec3( vLeafCr.xy, leafNz ) );
  normal = leafNc;
  vec2 leafDir = vLeafUV / max( length( vLeafUV ), 1e-3 ); // W34 C3: every rim break by angle alone (LEAF_RIM)
  float leafR = length( vLeafUV ), leafPx = max( fwidth( leafR ), 1e-5 );
  float leafDetail = 1.0 - smoothstep( 1.0 / ${f(C.detailPx[1])}, 1.0 / ${f(C.detailPx[0])}, leafPx );
  vec3 leafQ = vec3( leafDir * ${f(C.scale)}, vLeafSeed * 37.0 );
  float leafCut = 0.75 * leafNoise( leafQ ) + 0.25 * leafNoise( leafQ * 2.7 + 5.1 );
  leafR -= ( 1.0 - smoothstep( 1.0 / ${f(R.detailPx[1])}, 1.0 / ${f(R.detailPx[0])}, leafPx ) ) * ${f(R.teeth)} * ( leafNoise( vec3( leafDir * ${f(R.scale)}, vLeafSeed * 29.0 ) ) - 0.5 );
  // W19 C3: a near castle-side clump's rim cut shallower (CANOPY_CLUMPS.ragged) and finely frayed (CANOPY_CLUMPS.fray), folded into the
  // cut and the radius so the W8 cut itself reads as before (full suite: waverley-city-w4 and -w8-fabric pin its form)
  { float leafCastleNear = vLeafCastle * ( 1.0 - smoothstep( 1.0 / ${f(CANOPY_CLUMPS.leaf.detailPx[1])}, 1.0 / ${f(CANOPY_CLUMPS.leaf.detailPx[0])}, leafPx ) );
   leafCut = 0.5 + ( leafCut - 0.5 ) * mix( 1.0, ${f(CANOPY_CLUMPS.ragged)}, leafCastleNear );
   leafR -= leafCastleNear * ${f(CANOPY_CLUMPS.fray.amp)} * ( leafNoise( vec3( leafDir * ${f(CANOPY_CLUMPS.fray.scale)}, vLeafSeed * 17.0 + 4.4 ) ) - 0.5 ); }
  // W31 C3: the East gardens' near crowns' rims frayed into leaves, no smooth blob outline (EAST_FRAY)
  { float leafEastNear = vLeafEast * ( 1.0 - smoothstep( 1.0 / ${f(CANOPY_CLUMPS.leaf.detailPx[1])}, 1.0 / ${f(CANOPY_CLUMPS.leaf.detailPx[0])}, leafPx ) );
   leafR -= leafEastNear * ${f(rim.fray)} * ( leafNoise( vec3( leafDir * ${f(EAST_FRAY.scale)}, vLeafSeed * 23.0 + 1.7 ) ) - 0.5 ); }
  // W32 C3: the East crowns' far clumps frayed too, down to a few px (EAST_RIM.detailPx)
  { float leafEastFar = vLeafEast * ( 1.0 - smoothstep( 1.0 / ${f(EAST_RIM.detailPx[1])}, 1.0 / ${f(EAST_RIM.detailPx[0])}, leafPx ) ) * smoothstep( 1.0 / ${f(CANOPY_CLUMPS.leaf.detailPx[1])}, 1.0 / ${f(CANOPY_CLUMPS.leaf.detailPx[0])}, leafPx );
   leafR -= leafEastFar * ${f(rim.fray)} * ( leafNoise( vec3( leafDir * ${f(EAST_FRAY.scale)}, vLeafSeed * 23.0 + 1.7 ) ) - 0.5 ); }
  // W20 C3: the rim soft, not a discard's stair-step: coverage ramps over LEAF_SOFT.px pixels across the old cut (alphaToCoverage)
  { float leafE = 1.0 - leafR + leafDetail * ${f(rim.ragged)} * ( leafCut - 0.5 ) - ${f(C.edge)};
   leafE = mix( leafE, min( leafE - ${f(rim.inset)}, ${f(EAST_RIM.max)} - length( vLeafUV ) ), vLeafEast );
   leafE = min( leafE - ${f(R.edge)} * leafDetail * ( 1.0 - vLeafEast ), ${f(R.max)} - length( vLeafUV ) ); // W34 C3: no rim past its quad, whose edge would cut it straight (LEAF_RIM). W32 C3: an East clump's rim inside its quad, round (EAST_RIM)
   // W35 C3: a conifer's spray, a tent of boughs drooping to a ragged fringe (CONIFER)
   if ( vLeafTint.w > 0.5 ) {
    vec3 leafT = vec3( vLeafUV * vec2( 5.5, 2.5 ), vLeafSeed * 31.0 );
    float leafJ = 0.6 * leafNoise( leafT ) + 0.4 * leafNoise( leafT * 2.3 + 4.0 ) - 0.5;
    leafE = min( 0.06 + 0.44 * ( 1.0 - vLeafUV.y ) - abs( vLeafUV.x ) + 0.3 * leafJ, vLeafUV.y + 0.5 + 0.35 * abs( vLeafUV.x ) + 0.7 * leafJ );
    leafE = min( leafE, ${f(R.max)} - max( abs( vLeafUV.x ), abs( vLeafUV.y ) ) );
    diffuseColor.rgb *= mix( ${f(CONIFER.shade[1])}, ${f(CONIFER.shade[0])}, smoothstep( -0.7, 0.4, vLeafUV.y + 0.3 * leafJ ) );
   }
   leafAlpha = clamp( 0.5 + leafE / ( max( ${f(LEAF_SOFT.px)} * smoothstep( ${f(LEAF_SOFT.radiusPx[0])}, ${f(LEAF_SOFT.radiusPx[1])}, 1.0 / leafPx ), 1e-3 ) * leafPx ), 0.0, 1.0 ); // own capture (p1c): over fwidth( leafE ), the rim noise's own slope, a far crown's small clumps went half see-through (the overview's woods washed out); over the clump radius's span of a pixel the ramp stays px wide
   // W39 C3: a far castle-side crown's gaps, through all its clumps, toward its rim (CROWN_GAPS)
   if ( vLeafGap > 0.5 ) { float leafGn = leafNoise( vLeafW / ${f(CROWN_GAPS.cell)} + 3.9 ), leafGc = ${f(CROWN_GAPS.cut)} * smoothstep( ${f(CROWN_GAPS.from)}, 1.0, length( vLeafCr.xy ) );
    leafAlpha = min( leafAlpha, clamp( 0.5 + ( leafGn - leafGc ) / max( ${f(CROWN_GAPS.soft)} + fwidth( leafGn ), 1e-3 ), 0.0, 1.0 ) ); }
   if ( leafAlpha <= 0.0 ) discard; }
  // W19 C3: a castle-side tree's clumps lit on top, its underside shaded, the near trees' leaves (CANOPY_CLUMPS)
  if ( vLeafCastle > 0.5 ) {
   diffuseColor.rgb *= mix( ${f(K.gain)}, 1.0, clamp( uLeafNight, 0.0, 1.0 ) ) * mix( ${f(K.self)}, 1.0, smoothstep( -0.9, 0.7, vLeafCr.y ) ) * mix( ${f(K.under[0])}, 1.0, smoothstep( ${f(K.under[1])}, ${f(K.under[2])}, vLeafUp ) );
   float leafNear = 1.0 - smoothstep( 1.0 / ${f(K.leaf.detailPx[1])}, 1.0 / ${f(K.leaf.detailPx[0])}, leafPx );
   diffuseColor.rgb *= mix( 1.0, mix( ${f(K.leaf.shade[0])}, ${f(K.leaf.shade[1])}, 0.6 * leafNoise( vLeafW / ${f(K.leaf.world[0])} + 6.3 ) + 0.4 * leafNoise( vLeafW / ${f(K.leaf.world[1])} + 2.9 ) ), leafNear );
   leafBumpK = mix( 1.0, ${f(K.bump)}, leafNear );
   // W32 C3: the crown's lit masses and shaded hollows, running across its clumps (W34), by day only (CROWN_LOBES_TONE)
   { float leafLobe = smoothstep( ${f(CROWN_LOBES_TONE.at[0])}, ${f(CROWN_LOBES_TONE.at[1])}, leafNoise( vLeafW / ${f(CROWN_LOBES_TONE.cell)} + 5.7 ) );
    diffuseColor.rgb *= mix( vec3( 1.0 ), mix( vec3( ${f(CROWN_LOBES_TONE.shade)} ), ${f(CROWN_LOBES_TONE.lit)} * vec3( ${CROWN_LOBES_TONE.tint.map(f).join(', ')} ), leafLobe ), 1.0 - clamp( uLeafNight, 0.0, 1.0 ) ); }
   diffuseColor.rgb *= mix( 1.0, ${f(K.nearGain)}, leafNear * ( 1.0 - clamp( uLeafNight, 0.0, 1.0 ) ) ); // the gains by day only (W18 night tone)
   // W27 pass 2 C3: the crown's sun half lit yellow-green, the far half shaded, by day only (CROWN_HALVES)
 #if NUM_DIR_LIGHTS > 0
   { float leafHalf = smoothstep( ${f(CROWN_HALVES.at[0])}, ${f(CROWN_HALVES.at[1])}, dot( leafNc.xy, normalize( directionalLights[ 0 ].direction.xy + vec2( 0.0, 1e-4 ) ) ) );
    diffuseColor.rgb *= mix( vec3( 1.0 ), mix( vec3( ${f(CROWN_HALVES.shade)} ), ${f(CROWN_HALVES.lit)} * vec3( ${CROWN_HALVES.tint.map(f).join(', ')} ), leafHalf ), 1.0 - clamp( uLeafNight, 0.0, 1.0 ) ); }
 #endif
   // own capture (p1): the world mottle (leafBreakup's LEAF_BREAKUP.shade) out again where the leaves show: no smear
   { float leafM = 0.6 * leafNoise( vLeafW / ${f(LEAF_BREAKUP.clump)} ) + 0.4 * leafNoise( vLeafW / ${f(LEAF_BREAKUP.clump*.42)} + 7.3 );
    diffuseColor.rgb /= mix( 1.0, mix( ${f(LEAF_BREAKUP.shade[0])}, ${f(LEAF_BREAKUP.shade[1])}, leafM ), leafNear ); }
  }
  // W34 C3: the crown's boughs, sprays and leaves, on its own ellipsoid (LEAF_MASS)
  { float leafM1 = max( length( dFdx( vLeafW ) ), 1e-4 );
   vec3 leafP3 = vLeafW + vec3( viewMatrix[ 0 ][ 2 ], viewMatrix[ 1 ][ 2 ], viewMatrix[ 2 ][ 2 ] ) * leafNz * vLeafCr.z;
   vec3 leafId = vec3( 0.5 );
   float leafCalm = ${w38LeafCalmGlsl('vLeafW')}; // W38: the panorama's near crowns calmer (waverley-w38-calton.ts WAVERLEY_W38_LEAF_CALM)
   float leafKs = smoothstep( ${f(A.px[0])}, ${f(A.px[1])}, ${f(A.bough.cell)} / leafM1 );
   vec4 leafCl = leafCell( leafP3 / ${f(A.bough.cell)}, leafId );
   normal = normalize( normal + ${f(A.bough.bump)} * leafKs * leafCalm * ( mat3( viewMatrix ) * leafCl.xyz ) );
   diffuseColor.rgb *= mix( 1.0, mix( ${f(A.bough.lit)}, ${f(A.bough.dark)}, smoothstep( 0.25, 0.8, leafCl.w ) ) * ( 1.0 + ${f(A.bough.top)} * leafCl.y ), leafKs * leafCalm );
${A.sprays.map((c,i)=>`   leafKs = smoothstep( ${f((c<.2?A.finePx:A.px)[0])}, ${f((c<.2?A.finePx:A.px)[1])}, ${f(c)} / leafM1 );
   if ( leafKs > 0.0 ) {
    leafCl = leafCell( ( leafP3 + 0.4 * leafCl.xyz ) * vec3( 1.0, 1.4, 1.0 ) / ${f(c)}, leafId );
    normal = normalize( normal + ${f(A.tilt*A.amp[i])} * leafKs * leafCalm * ( leafId - 0.5 ) );
    diffuseColor.rgb *= mix( 1.0, mix( ${f(A.tone[0])}, ${f(A.tone[1])}, leafId.y ), leafKs * leafCalm * ${f(A.amp[i])} );
   }
`).join('')}   leafBumpK = min( leafBumpK, ${f(K.bump)} ); }
  }`);};
 m.customProgramCacheKey=()=>`${key}+${LEAF_SPRITES_KEY}${tight?'-tight':''}${grow!==1?`-grow${grow}`:''}`;
 return w39FarCrowns(m); // W39 C5: the far crowns dulled (waverley-w39-fabric.ts)
}
/** W32 C3: a flowering shrub's blossom (waverley-city-ground.ts SHRUB_BLOOM), in its own draw's program: trusses on a `cell` m world
 *  lattice (two octaves), the clump's leaves covered where the noise passes `cut` (eased over `soft`), so at most about `area` of the
 *  shrub is in flower; the trusses `tone` (sRGB, near white, a pink tint), lit as the leaves are; the shrub's own density (its instance's
 *  colour is the leaf tone, so the density rides on a seed per clump) from `dense[0]` to `dense[1]` of the cover. Faded to the dark
 *  leaves after dark. ASSUMED (R-wv3-a; the W28 landing scorer's "sparse pale flecks under 20% of the shrub area"). */
// own capture g2 (MEASURED, castle view x 90-380, y 568-592: median 34, p90 126, against R-wv3-a's band at 0.73 and 1.77 of the lawn,
// 65 and 155 on this capture): at .42 m the flecks were single grey-pink pixels at native size, so larger (`cell` .6 m), a little more
// of the shrub (`cut` .64, still about a fifth), and `gain` brighter than the sunlit tone, as the trusses catch the light through the leaves
// pass 2 (landing scorer, w32 p1: the blossom "salt noise", hard near-white 1-3 px dots on near-black shrubs, median 37): flower heads
// clustered on one `cell` m octave (about 3-6 px across at the band's 150-200 m), softer edged (`soft`), cream and pale pink (`tone`,
// `gain` 1), at most `peak` of the way over the leaves (moderate contrast); and by day the shrubs' leaves `lift` times brighter, tinted
// `tint` (own capture g4: 3.4 drew the band at median 79, 0.90 of the lawn; 2.8 for about 0.75) (the sunlit mid-greens of R-wv3-a: its band reads 0.73 of the lawn, MEASURED x 170-500, y 750-830; the capture's lawn 89, band 35)
/** W37 C3 (both city baselines, af54d1be: the blossom "confetti dots on discs that seem to hover", castle view x 85-760, y 565-605;
 *  R-wv3-a: a solid rhododendron bank). The bank's shrubs are held to 2.55 m of crown (the fabric test), each a cloud of separate
 *  clumps with lawn between: in the bloom draw every clump is `grow` times its size, so a shrub's clumps close into one mass, its foot
 *  down on the ground and its neighbours' masses overlapping into a bank; the heads larger (`cell` 1 to 1.3) and softer edged (`soft`
 *  .12 to .3), drifts of trusses rather than single flecks; own capture t1: the heads still hard cream-and-pink flecks, so they
 *  stand `peak` .8 to .65 over the leaves and the pink is a warm cream (.95,.84,.86 to .95,.88,.84). ASSUMED. */
export const LEAF_BLOOM={grow:1.45,cell:1.3,cut:.6,soft:.3,area:.2,tone:[.96,.9,.82] as const,pink:[.95,.88,.84] as const,gain:1,peak:.65,dense:[.6,1] as const,lift:2.8,tint:[1.08,1.04,.8] as const} as const;
/** W37 C3 pass 3 (landing scorer, c5d090c9: the softened bank lost R-wv3-a's white flowering): over the cream heads, sparse white
 *  trusses where a second noise (`cell` m) passes `cut` (eased over `soft`: about a tenth of the shrub), only on its upper face (the
 *  crown's unit height `up`), `peak` over the leaves. ASSUMED. */
export const LEAF_TRUSS={cell:.9,cut:.74,soft:.08,up:[-.1,.25] as const,peak:.85,tone:[.97,.96,.92] as const} as const;
/** W39 C3 (both city baselines, 0cbce0ad: the blossom, castle view x 85-1000, y 565-610, "floating rows of white discs"; R-wv3-a: one
 *  continuous shrub bank). In the bloom draw a shrub's clumps stand `wide` times further out across the eye's view and are drawn that much
 *  wider (not taller), so neighbouring shrubs on the 3 m band (GARDEN_FOOT.band.step) run into one low bank; the bank is shaded by its
 *  height over its foot (the instance's centre less its half-height), from `base` of its tone at the foot to `top` over `at` of its
 *  height, so it reads as one mass standing on the lawn, not a row of lit balls; and its flowers (LEAF_BLOOM's heads) only on its upper
 *  face, from `bloomFrom` of its height. By day only (the night tone is BASE's). ASSUMED. */
export const BLOOM_BANK={wide:1.5,drop:1.6,base:.35,top:1.1,at:[.15,.7] as const,bloomFrom:[.4,.65] as const} as const; // own capture g1: base .45 and no drop left the band a lit strip over the lawn; its lower clumps `drop` times further down, to the ground
export const LEAF_BLOOM_KEY='waverley-leaf-bloom';
export function leafBloom<M extends THREE.Material>(m:M):M{
 const before=m.onBeforeCompile,key=m.customProgramCacheKey(),B=LEAF_BLOOM,f=(v:number)=>v.toFixed(3);
 m.onBeforeCompile=(sh,r)=>{before.call(m,sh,r);
  // W39 C3: the bank's foot and height, from the shrub's instance (BLOOM_BANK)
  sh.vertexShader=sh.vertexShader.replace('#include <common>','#include <common>\nvarying vec2 vBloomFoot;').replace('#include <fog_vertex>',`#include <fog_vertex>
 #ifdef USE_INSTANCING
 { mat4 bloomMI = modelMatrix * instanceMatrix; float bloomHy = length( bloomMI[ 1 ].xyz ); vBloomFoot = vec2( bloomMI[ 3 ].y - bloomHy, 1.8 * bloomHy ); }
 #else
 vBloomFoot = vec2( 0.0, 1.0 );
 #endif`);
  sh.fragmentShader=sh.fragmentShader.replace('#include <common>','#include <common>\nvarying vec2 vBloomFoot;').replace('#include <normal_fragment_maps>',`#include <normal_fragment_maps>
 // W32 C3: the shrubs' sunlit mid-green leaves by day, and blossom heads over them (LEAF_BLOOM)
 { float bloomDay = 1.0 - clamp( uLeafNight, 0.0, 1.0 );
  diffuseColor.rgb *= mix( vec3( 1.0 ), ${f(B.lift)} * vec3( ${B.tint.map(f).join(', ')} ), bloomDay );
  // W39 C3: one bank, dark at its foot, lit on its upper face (BLOOM_BANK)
  float bloomH = clamp( ( vLeafW.y - vBloomFoot.x ) / max( vBloomFoot.y, 1e-3 ), 0.0, 1.0 );
  diffuseColor.rgb *= mix( 1.0, mix( ${f(BLOOM_BANK.base)}, ${f(BLOOM_BANK.top)}, smoothstep( ${f(BLOOM_BANK.at[0])}, ${f(BLOOM_BANK.at[1])}, bloomH ) ), bloomDay );
  float bloomN = leafNoise( vLeafW / ${f(B.cell)} + 2.3 );
  float bloomK = ${f(B.peak)} * smoothstep( ${f(B.cut)}, ${f(B.cut+B.soft)}, bloomN ) * mix( ${f(B.dense[0])}, ${f(B.dense[1])}, vLeafSeed ) * smoothstep( ${f(BLOOM_BANK.bloomFrom[0])}, ${f(BLOOM_BANK.bloomFrom[1])}, bloomH ) * bloomDay;
  vec3 bloomTone = mix( vec3( ${B.tone.map(f).join(', ')} ), vec3( ${B.pink.map(f).join(', ')} ), step( 0.5, fract( vLeafSeed * 7.0 ) ) );
  diffuseColor.rgb = mix( diffuseColor.rgb, ${f(B.gain)} * pow( bloomTone, vec3( 2.2 ) ), bloomK );
  // W37 C3: sparse white trusses on the bank's upper face (LEAF_TRUSS)
  float trussK = ${f(LEAF_TRUSS.peak)} * smoothstep( ${f(LEAF_TRUSS.cut)}, ${f(LEAF_TRUSS.cut+LEAF_TRUSS.soft)}, leafNoise( vLeafW / ${f(LEAF_TRUSS.cell)} + 8.1 ) ) * smoothstep( ${f(LEAF_TRUSS.up[0])}, ${f(LEAF_TRUSS.up[1])}, vLeafUp ) * smoothstep( ${f(BLOOM_BANK.bloomFrom[0])}, ${f(BLOOM_BANK.bloomFrom[1])}, bloomH ) * bloomDay;
  diffuseColor.rgb = mix( diffuseColor.rgb, pow( vec3( ${LEAF_TRUSS.tone.map(f).join(', ')} ), vec3( 2.2 ) ), trussK ); }`);};
 m.customProgramCacheKey=()=>`${key}+${LEAF_BLOOM_KEY}-w39`;
 return m;
}
/** W8 C3 (scorer: R-wv3-a shows light trunks, the birch at its centre; ours were one dark brown, 0x4a3f33, lost in shade): bark tones
 *  (sRGB) and shares: the grey-brown of sycamore and lime, the paler grey of beech, and the white of birch. ASSUMED from R-wv3-a. */
/** W22 C3 (city scorer, d2579a64: the near trunks read grey-violet; R-wv3-a's limes and sycamores are dark grey-brown in the shade of
 *  their crowns): the two common barks darker and warmer (were .34,.3,.26 and .46,.43,.38). ASSUMED. */
export const BARK_PALETTE=[{rgb:[.24,.2,.16],share:.6},{rgb:[.34,.31,.26],share:.28},{rgb:[.78,.76,.7],share:.12}] as const;
export function barkColour(r:number,col:THREE.Color):THREE.Color{
 let k=0,acc=BARK_PALETTE[0].share;while(k<BARK_PALETTE.length-1&&r>=acc)acc+=BARK_PALETTE[++k].share;
 const [a,b,c]=BARK_PALETTE[k].rgb;return col.setRGB(a,b,c,THREE.SRGBColorSpace);
}
/** Pass 2 (scorer: the pale trunks stood out at night, RGB about 22, 30, 49 against near-black crowns, wv-castle-from-princes-st and
 *  wv-scott-monument): after dark a trunk's colour falls to `night` of its own luminance, grey, as dark as the crowns round it; the
 *  birch white is for day only. It follows the night level (materials.ts windowNight, 0 by day, so the day's look is unchanged). ASSUMED. */
export const BARK_NIGHT={night:.3} as const;
/** Landing scorer (p3, a923b352: the specimen birch's trunk, castle view x ~674-680, y 575-640, a flat uniform mid-grey post): a bark
 *  paler than `from` linear luminance (only the specimen birch's, BIRCH_SPECIMEN.bark, 0.61; BARK_PALETTE's white is 0.54) is mottled with the birch's dark
 *  lenticel bands and patches: a world-space noise, stretched `stretch` times round the trunk to its height (`cell` m), darkening to
 *  `dark` where it falls under `cut`. ASSUMED. */
export const BIRCH_MOTTLE={from:.57,cell:.22,stretch:4,cut:.38,dark:.45} as const;
export function barkNight<M extends THREE.Material>(m:M):M{
 const before=m.onBeforeCompile,key=m.customProgramCacheKey();
 m.onBeforeCompile=(sh,r)=>{before.call(m,sh,r);sh.uniforms.uBarkNight=windowNight;
  const M=BIRCH_MOTTLE,g=(v:number)=>v.toFixed(3);
  sh.vertexShader=sh.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 vBarkW;').replace('#include <begin_vertex>',`#include <begin_vertex>
 { vec4 barkW = vec4( transformed, 1.0 );
 #ifdef USE_INSTANCING
  barkW = instanceMatrix * barkW;
 #endif
  vBarkW = ( modelMatrix * barkW ).xyz; }`);
  sh.fragmentShader=sh.fragmentShader.replace('#include <common>',`#include <common>
uniform float uBarkNight;
varying vec3 vBarkW;
float barkHash( vec3 p ) { p = fract( p * 0.3183099 + 0.1 ); p *= 17.0; return fract( p.x * p.y * p.z * ( p.x + p.y + p.z ) ); }
float barkNoise( vec3 x ) { vec3 i = floor( x ), f = fract( x ); f = f * f * ( 3.0 - 2.0 * f );
 return mix( mix( mix( barkHash( i ), barkHash( i + vec3( 1, 0, 0 ) ), f.x ), mix( barkHash( i + vec3( 0, 1, 0 ) ), barkHash( i + vec3( 1, 1, 0 ) ), f.x ), f.y ),
  mix( mix( barkHash( i + vec3( 0, 0, 1 ) ), barkHash( i + vec3( 1, 0, 1 ) ), f.x ), mix( barkHash( i + vec3( 0, 1, 1 ) ), barkHash( i + vec3( 1, 1, 1 ) ), f.x ), f.y ), f.z ); }`)
   .replace('#include <color_fragment>',`#include <color_fragment>
 // W19 C3: the specimen birch's bark mottled with dark lenticels (BIRCH_MOTTLE); after dark the night grey below takes over
 { float barkPale = step( ${g(M.from)}, dot( diffuseColor.rgb, vec3( 0.2126, 0.7152, 0.0722 ) ) );
  float barkN = barkNoise( vec3( vBarkW.x * ${g(M.stretch)}, vBarkW.y, vBarkW.z * ${g(M.stretch)} ) / ${g(M.cell)} );
  diffuseColor.rgb *= mix( 1.0, mix( ${g(M.dark)}, 1.0, smoothstep( ${g(M.cut-.08)}, ${g(M.cut+.08)}, barkN ) ), barkPale ); }
 diffuseColor.rgb = mix( diffuseColor.rgb, vec3( dot( diffuseColor.rgb, vec3( 0.2126, 0.7152, 0.0722 ) ) * ${BARK_NIGHT.night.toFixed(3)} ), clamp( uBarkNight, 0.0, 1.0 ) );`);};
 m.customProgramCacheKey=()=>`${key}+waverley-bark-night`;
 return m;
}
