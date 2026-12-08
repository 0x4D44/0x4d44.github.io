// Wave 44, fabric (C5; both d9e12bbb city baselines, wv-calton-hill-panorama against R-wv3-c2/-c3, wv-overview and
// wv-calton-hill-from-north-bridge as context):
//  1. "Tone (x 0-1280, y 380-520) cooler and more even than the warm honey sandstone of wv3-c2/-c3". MEASURED (own script, stone-like
//     pixels: r >= b, not green, luma 35-235): R-wv3-c3's lit tenement row (x 100-400, y 205-285) luma p10/50/90 67/113/155 against its
//     sky 255 (median .44 of the sky), hue p10/50/90 12/30/45 deg, saturation p50 .14, 12 px tile r-b s.d. 9.7; BASE's panorama Old
//     Town (x 130-300, y 400-470) luma 49/74/123 against its sky 195 (median .38), hue 27/30/37, saturation .16, tile r-b s.d. 4.0; its
//     right group (x 880-1280, y 390-500) luma p50 67 (.34 of the sky). The hue and saturation are the photo's already; what reads cool
//     is the VALUE: the same chroma at two thirds of the photo's brightness reads brown-mauve where the photo's reads honey, and every
//     block sits on one saturation. An image-space mock (own script: shade and midtones lifted toward the lit faces, the lit faces
//     held) read honey. So by day, past `near` m, each far block's stone is lifted by how far it sits below the sunlit value of its own
//     albedo (`q`, its light over a face square to the sun's: shade and grazing faces most, the sunlit faces not at all, so the sunlit
//     piers do not bleach, the wave-31 lesson), and its saturation scaled by its own draw (`sat`: some blocks near-grey, some honey),
//     capped (`satMax`, linear). Glass and cool faces keep BASE's (wave 42's warm band and glass share).
//  2. "Overview roofs (x 0-1280, y 460-800) near-uniform grey slabs". Waves 40-42 gave each roof its own value, but each pitch is still
//     one flat tone (SLATE_FAR eases far slates to the map's mean). By day, past `near` m, each pitched slope takes its own value by its
//     facing (`face`), darkens toward the eaves (`eaves`, damp and moss), carries a darker ridge (`ridge`: lead or ridge tiles, never
//     under `px` pixels wide so it does not bead) and a broad mottle of re-slated patches (`mottle`, `cell` m). The rise comes from the
//     `w44Rise` attribute (w44RoofRise: the vertex's fraction of its roof's eave-to-ridge rise, and its metres below the ridge).
//  3. "The slab in wv-calton-hill-from-north-bridge (x 0-515, y 0-680) shows a tiled-looking window grid". The facade map repeats one
//     bay, so its ashlar's light and dark blocks repeat bay by bay. On wave 43's slab box, by day and near: the map's own block-scale
//     contrast taken `flatten` of the way to its local mean (the map sampled `bias` mips up), and a broad, irregular weathering over the
//     face, out of step with the bays (`patch`, in bays and storeys at non-integer scales) with dark rain runs under some windows
//     (`runs`).
// All ASSUMED within the MEASURED ranges above. Day only (night keeps BASE's output). Shader and one vertex attribute: no triangles,
// no draws.
import type * as THREE from 'three';

const f=(x:number)=>x.toFixed(4);
const DAY='smoothstep( 0.50, 1.50, dot( directionalLights[ 0 ].color, vec3( 0.3333 ) ) )';
const notIn=(b:readonly number[],p:string)=>`( 1.0 - step( ${f(b[0]!)}, ${p}.x ) * step( ${p}.x, ${f(b[1]!)} ) * step( ${f(b[2]!)}, ${p}.z ) * step( ${p}.z, ${f(b[3]!)} ) )`;

/* Pass 2 (own capture p1: the panorama's Old Town median luma 74 to 82, the right group 67 to 74, against the mock's ~90; the overview's
 * slopes moved too little to read): q0 .85 to 1, p .62 to .3, kMax 1.6 to 2; the roofs' face .86-1.14 to .78-1.22, eaves .88 to .82,
 * ridge .74 to .66 and 2 px, mottle .9-1.1 to .84-1.16; the slab's patches .86-1.1 to .82-1.12. */
/** `q0`: at or above this share of a sun-square face's light, no lift; `p` the lift's power below it (k = (q / q0)^(p - 1)), never past
 *  `kMax`; `sat` each block's saturation scale [grey, honey] by its draw, the result never past `satMax` (linear (max - min) / max). */
/* Pass 3 (landing scorer, waverley-w44-fabric-p1 HOLD): the lift reached mid-distance fronts. wv-north-bridge-west's backdrop tenements
 * (178-206 m, MEASURED by a ray cast from its frozen camera, own script) lost their sun modelling (shade/lit .54 to .63), and in
 * wv-calton-hill-d2 a blank plain wall (the ashlar, 261 m) went cream (luma 114 to 164). The panorama's Old Town is 426-464 m off
 * (same cast). So the lift now eases in by real distance: windowed walls over `near.walls` m (nbw's tenements keep BASE's), plain
 * walls only past `near.ashlar` m (d2's blank walls keep BASE's). */
export const WAVERLEY_W44_STONE={near:{walls:[220,380] as const,ashlar:[400,560] as const},q0:1,p:.3,kMax:2,sat:[.95,1.45] as const,satMax:.5} as const;
/* Pass 4 (landing scorer p2, LAND, its last asks): the dark ridge band still unseen at the overview: the ridge is now a lighter lead or
 * flashing line (`ridge.k` 1.55, about +17 luma on an 80 slope), 1.5 px least; and each slope's value follows its sun (`slope`: the
 * slope's light over the sun's direction, `at`, from `shade` to `lit`), so a roof's sunlit and shaded slopes part clearly; the ridge
 * and the sun term sit outside the kUp cap. */
/* Pass 3 (landing scorer p1: the ridge band not seen; a steep slope in wv-calton-hill-d2, x 1170-1222, y 400-440, 72 to 102): the band
 * .6 m deep at .58 and never under 2.5 px; no slope lifted past `kUp`. */
/** Pitched slopes only: not flat (world normal y past `flat`), not upright (under `steep`: cheeks, parapets). `face` each slope's value by its facing and roof; `eaves` the value at the eave and at the ridge (a smooth rise between); `ridge`
 *  the band's depth below the ridge (m) and its value, `px` its least width in pixels; `mottle` the patches' value range, `cell` m. */
export const WAVERLEY_W44_ROOFS={near:[90,150] as const,flat:[.9,.97] as const,steep:[.15,.35] as const,face:[.78,1.22] as const,eaves:[.82,1.06] as const,ridge:{depth:.5,k:1.55,px:1.5},kUp:1.12,slope:{shade:.8,lit:1.12,at:[.15,.6] as const},mottle:[.84,1.16] as const,cell:5.5} as const;
/** On wave 43's slab box (WAVERLEY_W43_SLAB.box, its `far` fade): the map's block contrast `flatten` of the way to its mean `bias`
 *  mips up; `patch` the weathering's value range, its scales in bays and storeys; `runs` the rain runs' share of bays, depth, value. */
export const WAVERLEY_W44_SLAB={flatten:.55,bias:3.5,patch:{k:[.82,1.12] as const,scale:[2.3,1.7] as const,fine:[.97,1.03] as const},runs:{share:.85,len:[.45,.9] as const,k:.74,width:.13}} as const;

/** The walls' lift and saturation on `w44D` (the lit diffuse, direct plus indirect), with `w44Day`, `w44R` (the block's draw), `w44On`,
 *  `w44Glass` (the glass's share 0-1), `w44Sun` (the light of a face square to the sun, as luminance), `vBounceW`, `vViewPosition` in
 *  scope; `castle` [x0,x1,z0,z1]. */
export const waverleyW44StoneCore=(castle:readonly number[],near:readonly number[]=WAVERLEY_W44_STONE.near.walls):string=>{const S=WAVERLEY_W44_STONE;return `
 { float w44G = w44Day * w44On * smoothstep( ${f(near[0]!)}, ${f(near[1]!)}, length( vViewPosition ) ) * ${notIn(castle,'vBounceW')} * ( 1.0 - w44Glass );
  float w44L = dot( w44D, vec3( 0.2126, 0.7152, 0.0722 ) );
  vec2 w44Ca = vec2( 2.0 * w44D.r - w44D.g - w44D.b, 1.7320508 * ( w44D.g - w44D.b ) );
  float w44H = length( w44Ca ) > 0.00001 ? atan( w44Ca.y, w44Ca.x ) : 0.0;
  float w44Own = smoothstep( -0.9, -0.5, w44H ) * ( 1.0 - smoothstep( 1.4, 1.8, w44H ) );
  float w44Q = clamp( w44L / max( w44Sun, 0.0001 ), 0.02, 1.0 );
  float w44K = min( pow( min( w44Q / ${f(S.q0)}, 1.0 ), ${f(S.p-1)} ), ${f(S.kMax)} );
  vec3 w44C = w44D * w44K;
  float w44Lc = w44L * w44K;
  w44C = vec3( w44Lc ) + ( w44C - vec3( w44Lc ) ) * mix( ${f(S.sat[0])}, ${f(S.sat[1])}, w44R );
  // held at satMax: the chroma's scale t about the luminance at which (max - min) / max is satMax exactly
  vec3 w44Dv = w44C - vec3( w44Lc );
  float w44Dx = max( max( w44Dv.r, w44Dv.g ), w44Dv.b );
  float w44Dr = w44Dx - min( min( w44Dv.r, w44Dv.g ), w44Dv.b );
  float w44Sa = w44Dr / max( w44Lc + w44Dx, 0.0001 );
  float w44T = ${f(S.satMax)} * w44Lc / max( w44Dr - ${f(S.satMax)} * w44Dx, 0.0001 );
  vec3 w44Cl = w44Sa > ${f(S.satMax)} ? vec3( w44Lc ) + w44Dv * w44T : w44C;
  w44D = mix( w44D, max( w44Cl, vec3( 0.0 ) ), w44G * w44Own ); }
`;};

const patch=<M extends THREE.Material>(m:M,tag:string,glsl:()=>string,varying?:readonly [string,string,string]):M=>{
 const before=m.onBeforeCompile,key=m.customProgramCacheKey();
 m.onBeforeCompile=(sh,r)=>{before.call(m,sh,r);
  if(varying){sh.vertexShader=sh.vertexShader.replace('#include <common>',`#include <common>\n${varying[0]}`).replace('#include <begin_vertex>',`#include <begin_vertex>\n ${varying[1]}`);sh.fragmentShader=sh.fragmentShader.replace('#include <common>',`#include <common>\n${varying[2]}`);}
  sh.fragmentShader=sh.fragmentShader.replace('#include <aomap_fragment>',`${glsl()}#include <aomap_fragment>`);};
 m.customProgramCacheKey=()=>`${key}+${tag}`;
 return m;
};

/** Patch the city's walls (after w42Stone; `kind` 'walls': the FABRIC_LOT program, its block's draw from fabricAge, the glass from the
 *  bay's pane `glass` [u0,u1,v0,v1]; 'ashlar': the draw from its colour, no glass) with the far stone's lift and saturation. */
export function w44Stone<M extends THREE.Material>(m:M,kind:'walls'|'ashlar',castle:readonly number[],glass:readonly number[]):M{
 const draw=kind==='walls'?'fract( fract( vFabricAge.z * 5.13 ) * 9.41 + 0.13 )':'fract( sin( dot( vColor.rgb, vec3( 61.17, 23.71, 47.93 ) ) * 3.91 ) * 17431.271 )',
  on=kind==='walls'?'step( 0.001, vFabricAge.y )':'1.0',share=(glass[1]!-glass[0]!)*(glass[3]!-glass[2]!);
 return patch(m,'waverley-w44-stone',()=>`
#if NUM_DIR_LIGHTS > 0 && defined( USE_COLOR )
// waverley-w44-stone-begin (WAVERLEY_W44_STONE)
 { float w44Day = ${DAY};
  float w44R = ${draw};
  float w44On = ${on};
  float w44Glass = 0.0;${kind==='walls'?`
#ifdef FABRIC_LOT
  { vec2 w44Gu = fract( vMapUv );
   vec2 w44Gw = fwidth( vMapUv );
   float w44In = step( ${f(glass[0]!)}, w44Gu.x ) * step( w44Gu.x, ${f(glass[1]!)} ) * step( ${f(glass[2]!)}, w44Gu.y ) * step( w44Gu.y, ${f(glass[3]!)} );
   w44Glass = mix( w44In, ${f(share)}, smoothstep( 0.12, 0.3, max( w44Gw.x, w44Gw.y ) ) ); }
#endif`:''}
  float w44Sun = dot( diffuseColor.rgb * directionalLights[ 0 ].color, vec3( 0.2126, 0.7152, 0.0722 ) ) * RECIPROCAL_PI + dot( reflectedLight.indirectDiffuse, vec3( 0.2126, 0.7152, 0.0722 ) );
  vec3 w44D = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse;
  vec3 w44D0 = w44D;${waverleyW44StoneCore(castle,WAVERLEY_W44_STONE.near[kind])}
  reflectedLight.indirectDiffuse += w44D - w44D0; }
// waverley-w44-stone-end
#endif
`);
}

/** The roof's value on `w44K` (1 in), with `w44Day`, `w44Key` (the roof's own draw), `w44Rf` (the rise fraction 0 eave - 1 ridge),
 *  `w44Rb` (metres below the ridge), `w44Nw` (the world normal), `w44Sl` (the slope's facing to the sun 0-1), `vSlateUp`, `vSlateW`, `vViewPosition` in scope; `castle` [x0,x1,z0,z1]. */
export const waverleyW44RoofsCore=(castle:readonly number[]):string=>{const R=WAVERLEY_W44_ROOFS;return `
 { float w44G = w44Day * smoothstep( ${f(R.near[0])}, ${f(R.near[1])}, length( vViewPosition ) ) * ${notIn(castle,'vSlateW')}
    * ( 1.0 - smoothstep( ${f(R.flat[0])}, ${f(R.flat[1])}, vSlateUp ) ) * smoothstep( ${f(R.steep[0])}, ${f(R.steep[1])}, vSlateUp );
  // the slope's own value by its facing (eight ways round) and its roof
  float w44Az = floor( atan( w44Nw.z, w44Nw.x ) / 0.7853982 + 4.5 );
  float w44F = mix( ${f(R.face[0])}, ${f(R.face[1])}, fract( sin( w44Az * 12.9898 + w44Key * 78.233 ) * 43758.5453 ) );
  // damp eaves to a drier ridge
  float w44E = mix( ${f(R.eaves[0])}, ${f(R.eaves[1])}, smoothstep( 0.0, 1.0, clamp( w44Rf, 0.0, 1.0 ) ) );
  // the ridge: a band depth m below it, never under px pixels
  float w44Bw = max( ${f(R.ridge.depth)}, ${f(R.ridge.px)} * fwidth( w44Rb ) );
  float w44Rg = 1.0 - ( 1.0 - ${f(R.ridge.k)} ) * ( 1.0 - smoothstep( 0.6 * w44Bw, w44Bw, w44Rb ) );
  // broad re-slated patches (value noise on the plan)
  vec2 w44P = vSlateW.xz / ${f(R.cell)} + vec2( w44Key * 31.7, w44Key * 17.3 );
  vec2 w44Pi = floor( w44P );
  vec2 w44Pf = fract( w44P );
  w44Pf = w44Pf * w44Pf * ( 3.0 - 2.0 * w44Pf );
  float w44N00 = fract( sin( dot( w44Pi, vec2( 127.1, 311.7 ) ) ) * 43758.5453 );
  float w44N10 = fract( sin( dot( w44Pi + vec2( 1.0, 0.0 ), vec2( 127.1, 311.7 ) ) ) * 43758.5453 );
  float w44N01 = fract( sin( dot( w44Pi + vec2( 0.0, 1.0 ), vec2( 127.1, 311.7 ) ) ) * 43758.5453 );
  float w44N11 = fract( sin( dot( w44Pi + vec2( 1.0, 1.0 ), vec2( 127.1, 311.7 ) ) ) * 43758.5453 );
  float w44Mn = mix( mix( w44N00, w44N10, w44Pf.x ), mix( w44N01, w44N11, w44Pf.x ), w44Pf.y );
  float w44M = mix( ${f(R.mottle[0])}, ${f(R.mottle[1])}, w44Mn );
  float w44Sn = mix( ${f(R.slope.shade)}, ${f(R.slope.lit)}, smoothstep( ${f(R.slope.at[0])}, ${f(R.slope.at[1])}, w44Sl ) );
  w44K = mix( 1.0, min( w44F * w44E * w44M, ${f(R.kUp)} ) * w44Sn * w44Rg, w44G ); }
`;};

/** Patch the city's slates (after w42Roofs: vW41Key, vSlateUp, vSlateW) with each slope's value, eaves, ridge and mottle. The tops
 *  carry the `w44Rise` attribute (w44RoofRise; 0 where absent). */
export function w44Roofs<M extends THREE.Material>(m:M,castle:readonly number[]):M{
 return patch(m,'waverley-w44-roofs',()=>`
#if NUM_DIR_LIGHTS > 0 && defined( USE_COLOR )
// waverley-w44-roofs-begin (WAVERLEY_W44_ROOFS)
 { float w44Day = ${DAY};
  float w44Key = vW41Key;
  float w44Rf = vW44Rise.x;
  float w44Rb = vW44Rise.y;
  vec3 w44Nw = normalize( ( vec4( normal, 0.0 ) * viewMatrix ).xyz );
  float w44Sl = clamp( dot( normal, directionalLights[ 0 ].direction ), 0.0, 1.0 );
  float w44K = 1.0;${waverleyW44RoofsCore(castle)}
  reflectedLight.directDiffuse *= w44K;
  reflectedLight.indirectDiffuse *= w44K; }
// waverley-w44-roofs-end
#endif
`,['attribute vec2 w44Rise;\nvarying vec2 vW44Rise;','vW44Rise = w44Rise;','varying vec2 vW44Rise;']);
}

/** Push, for each roof vertex `positions[from..]` (xyz triples), its rise fraction (0 at `eave`, 1 at the roof's highest vertex) and its
 *  metres below its own face's top, onto `out`. A face is a polygon's own vertices, found through `indices` (the roof's triangles are
 *  the suffix of the batch's indices that reach only its vertices); without them the roof's top stands for every face. Pass 4 (own
 *  capture p4: the ridge line never drew on the overview's long Old Town roofs, whose blocks step down the slope, so only the one
 *  highest ridge sat at 0 m): each slope's ridge is its own face's top. A flat face (span under .3 m) or roof gets FLAT_BELOW: no line. */
export const FLAT_BELOW=99;
export function w44RoofRise(positions:readonly number[],from:number,eave:number,out:number[],indices?:readonly number[]):void{
 const v0=from/3,n=positions.length/3-v0;let top=-Infinity;for(let i=from;i<positions.length;i+=3)top=Math.max(top,positions[i+1]!);
 const span=top-eave,root=Array.from({length:n},(_,k)=>k),find=(k:number):number=>{while(root[k]!==k){root[k]=root[root[k]!]!;k=root[k]!;}return k;};
 if(indices)for(let t=indices.length-3;t>=0;t-=3){const a=indices[t]!-v0,b=indices[t+1]!-v0,c=indices[t+2]!-v0;if(a<0||b<0||c<0)break;const r=find(a);root[find(b)]=r;root[find(c)]=r;}
 const hi=new Map<number,number>(),lo=new Map<number,number>();
 for(let k=0;k<n;k++){const r=find(k),y=positions[(v0+k)*3+1]!;hi.set(r,Math.max(hi.get(r)??-Infinity,y));lo.set(r,Math.min(lo.get(r)??Infinity,y));}
 for(let k=0;k<n;k++){const r=find(k),y=positions[(v0+k)*3+1]!,t=indices?hi.get(r)!:top,flat=span<=.3||(indices!==undefined&&t-lo.get(r)!<=.3);
  out.push(span>.3?Math.min(1,Math.max(0,(y-eave)/span)):1,flat?FLAT_BELOW:Math.max(0,t-y));}
}

/** The slab's grade on `diffuseColor` (after wave 43's), with `w44G` (the gate), `w44U` (the map's UV in bays), `w44In` (the glass
 *  mask), `w44Tex` (the map's texel) and `w44Mean` (its local mean) in scope. */
export const waverleyW44SlabCore=(sill:number):string=>{const S=WAVERLEY_W44_SLAB,P=S.patch,R=S.runs;return `
 { float w44Lt = dot( w44Tex, vec3( 0.2126, 0.7152, 0.0722 ) );
  float w44Lm = dot( w44Mean, vec3( 0.2126, 0.7152, 0.0722 ) );
  float w44Fl = mix( 1.0, clamp( w44Lm / max( w44Lt, 0.004 ), 0.6, 1.6 ), ${f(S.flatten)} );
  // broad weathering out of step with the bays
  vec2 w44P = w44U / vec2( ${f(P.scale[0])}, ${f(P.scale[1])} );
  vec2 w44Pi = floor( w44P );
  vec2 w44Pf = fract( w44P );
  w44Pf = w44Pf * w44Pf * ( 3.0 - 2.0 * w44Pf );
  float w44N00 = fract( sin( dot( w44Pi, vec2( 127.1, 311.7 ) ) ) * 43758.5453 );
  float w44N10 = fract( sin( dot( w44Pi + vec2( 1.0, 0.0 ), vec2( 127.1, 311.7 ) ) ) * 43758.5453 );
  float w44N01 = fract( sin( dot( w44Pi + vec2( 0.0, 1.0 ), vec2( 127.1, 311.7 ) ) ) * 43758.5453 );
  float w44N11 = fract( sin( dot( w44Pi + vec2( 1.0, 1.0 ), vec2( 127.1, 311.7 ) ) ) * 43758.5453 );
  float w44Pk = mix( ${f(P.k[0])}, ${f(P.k[1])}, mix( mix( w44N00, w44N10, w44Pf.x ), mix( w44N01, w44N11, w44Pf.x ), w44Pf.y ) );
  float w44Fn = mix( ${f(P.fine[0])}, ${f(P.fine[1])}, fract( sin( dot( floor( w44U * vec2( 1.7, 2.3 ) ), vec2( 39.3, 11.1 ) ) ) * 24634.6345 ) );
  // rain runs: under most windows a dark run from the sill down len storeys, width of a bay wide, fading downward (pass 4: from the
  // sill itself; pass 3's started at the storey's head and read as nothing)
  float w44Dn = fract( ${f(sill)} - fract( w44U.y ) );
  vec2 w44C = vec2( floor( w44U.x ), floor( w44U.y + w44Dn ) );
  float w44Hr = fract( sin( dot( w44C, vec2( 12.9898, 78.233 ) ) * 1.37 + 7.1 ) * 43758.5453 );
  float w44X = abs( fract( w44U.x ) - 0.5 );
  float w44Ln = mix( ${f(R.len[0])}, ${f(R.len[1])}, fract( w44Hr * 7.3 ) );
  float w44Run = step( ${f(1-R.share)}, w44Hr ) * ( 1.0 - smoothstep( ${f(R.width*.5)}, ${f(R.width)}, w44X ) ) * ( 1.0 - smoothstep( 0.0, w44Ln, w44Dn ) );
  float w44Rk = 1.0 - ( 1.0 - ${f(R.k)} ) * w44Run;
  vec3 w44Out = diffuseColor.rgb * w44Fl * w44Pk * w44Fn * w44Rk;
  diffuseColor.rgb = mix( diffuseColor.rgb, w44Out, w44G * ( 1.0 - w44In ) ); }
`;};

/** The slab chunk for the walls' program, right after wave 43's (waverleyW43SlabGlsl): `box` and `far` its gate, `glass` the bay's pane. */
export const waverleyW44SlabGlsl=(box:readonly number[],far:readonly number[],glass:readonly number[]):string=>{const S=WAVERLEY_W44_SLAB;return `
#if defined( FABRIC_LOT ) && NUM_DIR_LIGHTS > 0 && defined( USE_MAP )
// waverley-w44-slab-begin (WAVERLEY_W44_SLAB)
 { vec2 w44U = vMapUv;
  vec2 w44W = fwidth( w44U );
  float w44G = ${DAY} * step( 0.001, vFabricAge.y ) * ( 1.0 - smoothstep( ${f(far[0]!)}, ${f(far[1]!)}, max( w44W.x, w44W.y ) ) )
   * step( ${f(box[0]!)}, vBounceW.x ) * step( vBounceW.x, ${f(box[1]!)} ) * step( ${f(box[2]!)}, vBounceW.z ) * step( vBounceW.z, ${f(box[3]!)} );
  vec2 w44Fu = fract( w44U );
  float w44In = step( ${f(glass[0]!-.03)}, w44Fu.x ) * step( w44Fu.x, ${f(glass[1]!+.03)} ) * step( ${f(glass[2]!-.03)}, w44Fu.y ) * step( w44Fu.y, ${f(glass[3]!+.03)} );
  vec3 w44Tex = sampledDiffuseColor.rgb;
  vec3 w44Mean = texture2D( map, vMapUv, ${f(S.bias)} ).rgb;${waverleyW44SlabCore(glass[2]!)} }
// waverley-w44-slab-end
#endif
`;};
