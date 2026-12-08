// Wave 51, overview ground and roofs (C5, C6; both 53eef0fc city baselines: "Overview, south foreground (0-1280, 460-800): uniform slab
// roofs on flat tan ground"). From the landing view's height the city's unmapped ground was one tan paving (GROUND_COLOURS.paving) with
// the streets barely darker, and every slate roof one grey. R-wv3-c (from the Nelson Monument): dark tarmac streets, grey flagged
// pavements, back courts and greens between the blocks, pale lead and zinc flats among darker and paler slates.
//
// 1. Ground (`OVERGROUND`): a second map over the cover's own extent (the same UVs), painted from the land use and the building outlines,
//    holding a linear multiplier per texel (stored halved, 128 = no change). Each mapped block's back ground (its outline dilated `yard` m)
//    takes a court of its own by a hash of the block (a back green, a tarmac yard, flags, gravel, or the paving left as it was); every
//    street a pavement band `pave` m beyond its carriageway (cooler grey), a darker carriageway and a dark kerb line; and the foot of every
//    wall a soft contact shade `foot` (ambient occlusion: day and night alike, not the sun's). Mapped land use (parks, gardens, woods,
//    water, rock) and steep ground keep their own paint.
// 2. Roofs (`OVERROOFS`): each roof (wave 41's per-roof draw, `w41RoofKey`) its own value by its draw: dark slate, mid, pale weathered
//    slate, pale lead or zinc grey.
// Both by day only, and only from a camera above `gate` m (the landing view stands 398 m up; every other frozen view 45 m or less, MEASURED from the
// capture sidecars), where a texel or a roof is a few pixels: at street level the ground and the slates keep BASE's output exactly (the
// multiplier is 1.0). Tones ASSUMED from R-wv3-c. Shader and canvas only: no triangles, no draws.
import * as THREE from 'three';
import type {Pt} from '../../core/geo.ts';
import type {Landuse} from './waverley-city-ground.ts';
import type {Terrain} from '../../core/terrain.ts';
import {GROUND_COLOURS,STREET_PAINT,STREET_EDGE,UNMAPPED_ROCK_DEG,roadColour} from './waverley-city-ground.ts';

/** The camera height (m) over which both grades ease in, [none, full]. ASSUMED. */
export const OVERGROUND_GATE=[150,300] as const;
/** `yard` m [least, most] a block's court reaches out of its outline; `courts` sRGB targets for the paving under them with their shares
 *  (in order: back green, tarmac yard, flags, gravel; the rest keeps the paving); `pave` m of pavement beyond each carriageway edge, in
 *  `paveTone`; `road` darker carriageways by class (sRGB targets for roadColour's three); `kerb` the kerb line's width (m), how much it
 *  darkens and the least carriageway (m) that has one; `foot` the wall-foot shade [reach m, darkness] rings, outermost first; `paved` m: a block that near a pedestrian street
 *  takes flags, not a back green, as does one on Parliament Square (`square`). ASSUMED. */
export const OVERGROUND={
 yard:[7,13] as const,
 courts:[{tone:'#424c31',share:.3},{tone:'#3c3d3e',share:.22},{tone:'#7a776f',share:.18},{tone:'#6c6250',share:.15}] as const, // pass 2 (own capture og1: the greens lime, the flags too near the paving): the green duller, the flags and gravel paler // pass 3 (landing scorer, b3f34fd86: a saturated lawn round St Giles, x 150-270 y 690-800): the green 20% toward its grey (was #414d2b), and none on a block by a pedestrian street (`paved`)
 pave:3.5,paveTone:'#58585a',
 road:{[GROUND_COLOURS.road]:'#2b2d30',[GROUND_COLOURS.lane]:'#36373a',[GROUND_COLOURS.setts]:'#504d48'} as Readonly<Record<string,string>>,
 kerb:{width:.8,dark:.42,min:5},
 foot:[[3,.1]] as const, paved:20,square:[-110,20,230,320] as const, // pass 3 (landing scorer, b3f34fd86: a 10-15 px dark band round St Giles' east foot, x 280-330 y 660-755): one 3 m ring at .1, drawn as one union (was [[5,.07],[2.5,.08]], stacked) // pass 2 (own capture og1: [[7,.1],[4,.12],[2,.14]] drew a black halo round St Giles, x 300-640, y 660-760)
} as const;
/** Each roof's value by its draw: [share, linear multiplier] in order (dark slate, mid slate, pale weathered slate, pale lead/zinc). ASSUMED. */
export const OVERROOFS=[{share:.3,k:[.7,.7,.72]},{share:.3,k:[1,1,1]},{share:.22,k:[1.25,1.27,1.24]},{share:.18,k:[1.36,1.4,1.46]}] // pass 2 (own capture og1: 1.45-1.56 near white on the lead, x 20-70, y 560-600) as const;

/** sRGB 0-255 to linear 0-1. */
const lin=(v:number)=>{const s=v/255;return s<=.04045?s/12.92:((s+.055)/1.055)**2.4;};
const hex=(h:string)=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16));
/** The linear multiplier taking paint `from` to `to` (both sRGB hex), per channel. */
export const multiplier=(from:string,to:string):[number,number,number]=>{const a=hex(from),b=hex(to);return [0,1,2].map(i=>lin(b[i]!)/lin(a[i]!)) as [number,number,number];};
/** A multiplier as the map stores it (halved, 0-255): a canvas fill. */
export const stored=(k:readonly number[])=>`rgb(${k.map(v=>Math.max(0,Math.min(255,Math.round(v*127.5)))).join(',')})`;
const f=(x:number)=>x.toFixed(4);
const segDist=(p:Pt,a:Pt,b:Pt)=>{const dx=b[0]-a[0],dz=b[1]-a[1],t=Math.max(0,Math.min(1,((p[0]-a[0])*dx+(p[1]-a[1])*dz)/(dx*dx+dz*dz||1)));return Math.hypot(p[0]-a[0]-t*dx,p[1]-a[1]-t*dz);};
const h01=(x:number,z:number,s:number)=>{const v=Math.sin(x*127.1+z*311.7+s*74.7)*43758.5453;return v-Math.floor(v);};

/** The court a block's back ground takes, by its draw 0-1: an index into OVERGROUND.courts, or -1 (the paving kept). */
export function courtOf(draw:number):number{let t=0;for(const [i,c]of OVERGROUND.courts.entries()){t+=c.share;if(draw<t)return i;}return -1;}
/** A block's court (courtOf by its draw), but flags for a back green by a pedestrian street or on Parliament Square (OVERGROUND.paved, .square). */
export function courtFor(r:readonly Pt[],L:Pick<Landuse,'roads'>):number{
 const O=OVERGROUND,k=courtOf(blockDraw(r));if(k!==0)return k;
 const walks=L.roads.filter(w=>roadColour(w.width)===GROUND_COLOURS.setts);
 const onSquare=r.some(p=>p[0]>=O.square[0]&&p[0]<=O.square[1]&&p[1]>=O.square[2]&&p[1]<=O.square[3]);
 return onSquare||r.some(p=>walks.some(w=>w.line.some((a,i)=>i>0&&segDist(p,w.line[i-1]!,a)<O.paved)))?2:0;
}
/** A block's draw, by its outline's centre. */
export const blockDraw=(r:readonly Pt[])=>{let x=0,z=0;for(const p of r){x+=p[0];z+=p[1];}return h01(x/r.length,z/r.length,51);};
/** The roof value by its draw (OVERROOFS). */
export function roofValue(draw:number):readonly number[]{let t=0;for(const o of OVERROOFS){t+=o.share;if(draw<t)return o.k;}return OVERROOFS.at(-1)!.k;}

/** The camera gate in GLSL, and in JS for the tests. */
export const overGate=(camY:number)=>{const [a,b]=OVERGROUND_GATE,t=Math.min(1,Math.max(0,(camY-a)/(b-a)));return t*t*(3-2*t);};
/** By day only (the key light's level, as wave 46's roofs; pass 2, own capture og1: the night overview's mean fell 13.1 -> 12.6). */
export const DAY_GLSL='smoothstep( 0.50, 1.50, dot( directionalLights[ 0 ].color, vec3( 0.3333 ) ) )';
const GATE_GLSL=`smoothstep( ${f(OVERGROUND_GATE[0])}, ${f(OVERGROUND_GATE[1])}, cameraPosition.y ) * ${DAY_GLSL}`;

/** Paint the ground's multiplier map (browser only: null in Node). `slopeAt` the ground's slope in degrees. */
export function paintOverground(L:Landuse,rings:readonly (readonly Pt[])[],slopeAt:(x:number,z:number)=>number,width:number):THREE.CanvasTexture|null{
 if(typeof document==='undefined')return null;
 const {x0,z0,x1,z1}=L.extent,W=width,H=Math.round(W*(z1-z0)/(x1-x0)),s=W/(x1-x0),O=OVERGROUND,one=stored([1,1,1]);
 const c=document.createElement('canvas');c.width=W;c.height=H;const g=c.getContext('2d');if(!g)return null;
 const ring=(r:readonly Pt[])=>{g.beginPath();r.forEach((p,i)=>i?g.lineTo((p[0]-x0)*s,(p[1]-z0)*s):g.moveTo((p[0]-x0)*s,(p[1]-z0)*s));g.closePath();};
 const line=(l:readonly Pt[])=>{g.beginPath();l.forEach((p,i)=>i?g.lineTo((p[0]-x0)*s,(p[1]-z0)*s):g.moveTo((p[0]-x0)*s,(p[1]-z0)*s));};
 const uline=(u:CanvasRenderingContext2D,l:readonly Pt[])=>{u.beginPath();l.forEach((p,i)=>i?u.lineTo((p[0]-x0)*s,(p[1]-z0)*s):u.moveTo((p[0]-x0)*s,(p[1]-z0)*s));};
 const uring=(u:CanvasRenderingContext2D,r:readonly Pt[])=>{uline(u,r);u.closePath();};
 // a shade drawn opaque on its own layer, then laid over the map once at `dark` (black at that alpha multiplies by 1 - dark)
 const union=(dark:number,draw:(u:CanvasRenderingContext2D)=>void)=>{const l=document.createElement('canvas');l.width=W;l.height=H;const u=l.getContext('2d');if(!u)return;
  u.lineJoin='round';u.lineCap='round';u.strokeStyle='#000';draw(u);g.save();g.globalAlpha=dark;g.drawImage(l,0,0);g.restore();};
 g.fillStyle=one;g.fillRect(0,0,W,H);g.lineJoin='round';g.lineCap='round';
 // the courts: each block's outline dilated, in its court's tone over the paving; a block within `paved` m of a pedestrian street (the
 // Royal Mile's setts), or with a corner on Parliament Square round St Giles (`square` [x0, x1, z0, z1], ASSUMED from the OSM
 // St Giles outline at x -36..-24, z 259..271: the square is paved, the land use does not map it), has flags, not a back green
 for(const r of rings){if(r.length<3)continue;const d=blockDraw(r),k=courtFor(r,L);if(k<0)continue;
  g.fillStyle=g.strokeStyle=stored(multiplier(GROUND_COLOURS.paving,O.courts[k]!.tone));g.lineWidth=2*(O.yard[0]+(O.yard[1]-O.yard[0])*h01(d,1,2))*s;ring(r);g.stroke();g.fill();}
 // the pavements: a band beyond every carriageway, over the paving, then over the wide streets' own footways
 const pave=multiplier(GROUND_COLOURS.paving,O.paveTone);g.strokeStyle=stored(pave);
 for(const r of L.roads){g.lineWidth=(r.width+2*O.pave)*s;line(r.line);g.stroke();}
 g.strokeStyle=stored(multiplier(STREET_PAINT.footway,O.paveTone));
 for(const r of L.roads){if(r.width<STREET_EDGE.min)continue;g.lineWidth=(r.width+2*STREET_EDGE.footway)*s;line(r.line);g.stroke();}
 // the walls' foot: a soft shade ring (multiplying what lies under it), every ring drawn opaque into one layer laid once, so where rings
 // overlap they do not darken twice (pass 3)
 for(const [reach,dark]of O.foot)union(dark,u=>{u.lineWidth=2*reach*s;for(const r of rings){if(r.length<3)continue;uring(u,r);u.stroke();}});
 // mapped land use and steep ground keep their own paint (the mapped paved squares take the courts and pavements)
 g.fillStyle=one;for(const [k,rs]of Object.entries(L.areas)){if(k==='paved')continue;for(const r of rs){g.beginPath();for(const q of r){q.forEach((p,i)=>i?g.lineTo((p[0]-x0)*s,(p[1]-z0)*s):g.moveTo((p[0]-x0)*s,(p[1]-z0)*s));g.closePath();}g.fill('evenodd');}}
 const cell=4;for(let x=x0;x<x1;x+=cell)for(let z=z0;z<z1;z+=cell)if(slopeAt(x+cell/2,z+cell/2)>UNMAPPED_ROCK_DEG)g.fillRect((x-x0)*s,(z-z0)*s,cell*s+.5,cell*s+.5);
 // the carriageways, narrow first as the cover paints them, over the dark kerb lines laid as one union (pass 3, landing scorer b3f34fd86:
 // ring stamps at the junctions, x 578-635 y 650-677 and down South Bridge x 695-728 y 630-707, where each segment's alpha stroke and
 // round cap darkened the last)
 union(O.kerb.dark,u=>{for(const r of L.roads){if(r.width<O.kerb.min||!O.road[roadColour(r.width)])continue;u.lineWidth=(r.width+2*O.kerb.width)*s;uline(u,r.line);u.stroke();}});
 for(const r of [...L.roads].sort((a,b)=>a.width-b.width)){const col=roadColour(r.width),to=O.road[col];if(!to)continue;
  g.strokeStyle=stored(multiplier(col,to));g.lineWidth=r.width*s;line(r.line);g.stroke();}
 const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.NoColorSpace;t.anisotropy=8;t.wrapS=t.wrapT=THREE.ClampToEdgeWrapping;
 return t;
}

/** The ground's block, after the cover's map is sampled. */
export const overgroundGlsl=()=>`
#if defined( USE_MAP ) && NUM_DIR_LIGHTS > 0
// waverley-overground-w51-begin (OVERGROUND)
 { float ogG = ${GATE_GLSL};
  if ( ogG > 0.0 ) diffuseColor.rgb *= mix( vec3( 1.0 ), texture2D( uOvergroundW51, vMapUv ).rgb * 2.0, ogG ); }
// waverley-overground-w51-end
#endif
`;
/** The roofs' block (OVERROOFS), after the slates' map is sampled; `vW41Key` is wave 41's per-roof draw. */
export const overroofsGlsl=()=>{const o=OVERROOFS,v=(k:readonly number[])=>`vec3( ${k.map(f).join(', ')} )`;let t=0;const cut=o.slice(0,-1).map(x=>t+=x.share);return `
#if NUM_DIR_LIGHTS > 0
// waverley-overroofs-w51-begin (OVERROOFS)
 { float orG = ${GATE_GLSL};
  float orD = fract( vW41Key * 29.37 + 0.13 );
  vec3 orK = orD < ${f(cut[0]!)} ? ${v(o[0].k)} : orD < ${f(cut[1]!)} ? ${v(o[1].k)} : orD < ${f(cut[2]!)} ? ${v(o[2].k)} : ${v(o[3].k)};
  diffuseColor.rgb *= mix( vec3( 1.0 ), orK, orG ); }
// waverley-overroofs-w51-end
#endif
`;};
/** A roof's draw as the shader takes it from its key. */
export const roofDraw=(key:number)=>{const v=key*29.37+.13;return v-Math.floor(v);};

/** Hang the ground's map on the cover's material (Waverley's, waverley-city.ts). */
export function overgroundW51(cover:THREE.MeshLambertMaterial,L:Landuse,rings:readonly (readonly Pt[])[],ground:Pick<Terrain,'normalAt'>):THREE.MeshLambertMaterial{
 // the slope as the cover's own paint takes it (paintGround's 4 m normal)
 const slopeAt=(x:number,z:number)=>{const n=ground.normalAt(x,z,4);return Math.acos(Math.min(1,n[1]))*180/Math.PI;};
 const map=paintOverground(L,rings,slopeAt,(cover.map?.image as {width?:number}|undefined)?.width??2048),uniform={value:map};
 const before=cover.onBeforeCompile,key=cover.customProgramCacheKey();
 cover.onBeforeCompile=(sh,r)=>{before.call(cover,sh,r);sh.uniforms.uOvergroundW51=uniform;
  sh.fragmentShader=sh.fragmentShader.replace('#include <common>','#include <common>\nuniform sampler2D uOvergroundW51;').replace('#include <map_fragment>',`#include <map_fragment>${overgroundGlsl()}`);};
 cover.customProgramCacheKey=()=>`${key}+waverley-overground-w51`;
 if(map)cover.addEventListener('dispose',()=>map.dispose());
 return cover;
}
/** The roofs' grade on the slates' material (after wave 41's, which carries `vW41Key`). */
export function overroofsW51<M extends THREE.Material>(m:M):M{
 const before=m.onBeforeCompile,key=m.customProgramCacheKey();
 m.onBeforeCompile=(sh,r)=>{before.call(m,sh,r);sh.fragmentShader=sh.fragmentShader.replace('#include <map_fragment>',`#include <map_fragment>${overroofsGlsl()}`);};
 m.customProgramCacheKey=()=>`${key}+waverley-overroofs-w51`;
 return m;
}
