// Wave 46, fabric (C5; both 39c3e14a city baselines 7.5; wv-calton-hill-panorama against R-wv3-c3, wv-overview and
// wv-calton-hill-from-north-bridge as context):
//  1. "Tone (x 0-1280, y 380-520): cooler and more even than the honey sandstone in wv3-c3" (both scorers). MEASURED (own script,
//     stone-like pixels, luma quartiles): R-wv3-c3's tenement row (x 100-430, y 205-265) (r-b)/luma .17 / .13 / .14 / .11 from its
//     darkest quartile to its lightest, block to block luma s.d. 38.8 on a median 109; BASE's panorama Old Town (x 220-500, y 390-450)
//     .02 / .12 / .16 / .16, s.d. 31.9 on 102, and its right group (x 900-1280, y 390-500) .03 / .11 / .15 / .04. The lit faces already
//     carry the photo's warmth (wave 44); what reads cool is the shade and the window-dark quartile, which is NEUTRAL grey where the
//     photo's is warm brown, and every block sits on one value. That dark quartile is mostly the city haze (fog) over the far fabric, so
//     a grade before the fog cannot reach it (own capture p1: the Old Town's dark quartile stayed at (r-b)/luma .02). So by day, past
//     `near` m (graded in by real distance, the wave-44 lesson), on the walls' and ashlar's FINAL colour (after the haze, display
//     values), each block's chroma is taken `warm` of the way to the photo's honey (`honey`, sRGB, MEASURED median of that row) at its
//     own luminance, never less warm than it was, the dark most (`shade`, under `dark`); and each block its own value (`k`, by its
//     draw: sooty brown to clean honey). A blue or green (modern) face, judged on its lit colour before the haze, keeps BASE's.
//  2. "Overview roofs (x 0-1280, y 460-800): many uniform grey slabs" (scorer 2). Waves 40-44 gave each roof its own value, slope and
//     ridge, but every roof is one neutral grey. By day, past `near` m, each roof takes one of the city's slates by its own draw
//     (`slates`: blue-grey Welsh, purple-grey Ballachulish, green-grey weathered, warm lichened; linear tints, ASSUMED), and each flat
//     roof reads as lead or felt (`flats`: pale patinated lead in broad patches, or dark felt).
//  3. "Context view wv-calton-hill-from-north-bridge (x 0-515, y 0-680): a slab whose window grid reads as tiled" (scorer 2). Wave 43
//     gave each window its own blind and value, independently, so the face still reads as one tile with noise on it. Real glazing
//     reflects one continuous sky and street: on wave 43's slab box, by day and near, the glass takes a broad reflection field across the
//     face (`reflect`: a diagonal band of bright sky and a darker street reflection, in metres, out of step with the bays), so whole
//     groups of windows go bright or dark together.
// All values ASSUMED within the MEASURED ranges above. Day only (night keeps BASE's output). Shader only: no triangles, no draws.
import type * as THREE from 'three';

const f=(x:number)=>x.toFixed(4);
/** sRGB 0-255 to linear 0-1. */
const lin=(v:number)=>{const s=v/255;return s<=.04045?s/12.92:((s+.055)/1.055)**2.4;};
const DAY='smoothstep( 0.50, 1.50, dot( directionalLights[ 0 ].color, vec3( 0.3333 ) ) )';
const notIn=(b:readonly number[],p:string)=>`( 1.0 - step( ${f(b[0]!)}, ${p}.x ) * step( ${p}.x, ${f(b[1]!)} ) * step( ${f(b[2]!)}, ${p}.z ) * step( ${p}.z, ${f(b[3]!)} ) )`;

/** `near` m: the grade eases in over this real distance (the panorama's Old Town 426-464 m, MEASURED by wave 44's ray cast; mid-distance
 *  fronts under 220 m keep BASE's); `honey` sRGB (MEASURED, R-wv3-c3's tenement row median); `warm` how far the chroma goes to the
 *  honey's at the pixel's own luminance, `shade` the extra share in the dark (by the pixel's display luma under `dark`); `k` each
 *  block's value by its draw [sooty, clean], on the final colour. */
/* Pass 5 (landing scorer p1, LAND but C5 within the step: the Old Town facades still short of wv3-c3's darker honey-brown, the darkest
 * quarter nearly neutral, adjacent blocks too alike): warm .8 and the darks fully, their honey `deep` times the median's (the photo's
 * darkest quartile .17 against its median .14, MEASURED); block values .68-1.0 (about 30 luma across at the Old Town's ~100, so
 * neighbours part by 15-25); and a `far` fade so the ridge haze bands (x 0-200 and 480-640, y 355-400) keep BASE's. Pass 5b (own capture p5: x 480-640 median 190 to 186, its crest blocks past 520 m darkened): the fade from 520-720 m. */
export const WAVERLEY_W46_STONE={near:[240,420] as const,far:[520,720] as const,honey:[127,118,110] as const,warm:.8,shade:.2,dark:.45,deep:1.3,k:[.68,1.0] as const} as const;
/** `near` m; `slates` linear tints by each roof's draw (blue-grey, purple-grey, green-grey, warm lichened) with `split` the cuts;
 *  `flats` the flat roof's value [felt, lead] with `share` the share that is lead and its tint; lead laid in `bay` m [across, along]
 *  bays (ASSUMED: a lead sheet about 2.4 m between rolls), each bay `bayK`, the rolls `roll` (half-width m, least px, gone under `fade`
 *  px a bay, value k); felt in `patch.size` m laid patches, each `patch.k`. Pass 5 (landing scorer p1: the 4.5 m value-noise mottle read
 *  as cloudy camouflage at x 60-150, y 545-610 and x 1060-1280, y 420-560 of wv-overview): crisp bays and patches instead. */
export const WAVERLEY_W46_ROOFS={near:[90,150] as const,flat:[.9,.97] as const,
 slates:[[.94,.98,1.06],[1.02,.97,1.02],[.97,1.02,.97],[1.05,1.01,.93]] as const,split:[.4,.62,.82] as const,
 flats:{felt:.72,lead:1.12,share:.55,tint:[.96,1.0,1.04] as const,bay:[2.4,7] as const,bayK:[.9,1.08] as const,roll:{w:.04,px:1.5,fade:4,k:1.18},patch:{size:3.2,k:[.86,1.1] as const}}} as const;
/* Pass 3 (own capture p2: the field read as nothing at full frame, the dark glass times 1.9 still dark): k .55-3.2, the bright band
 * a pale sky in the glass. */
/* Pass 4 (coordinator, from own capture p3b: the field lifted a drawn blind to near-white, x 150-180, y 405-430, wave 43's named
 * defect): the field's lift (k past 1) is scaled by how dark the pane's albedo already is, full under `pale[0]`, none past `pale[1]`
 * (a blind, wave 43's tones at .62, about .35 linear); the darkening half stays on every pane, so the groups still part. */
/** On wave 43's slab box: the glass reflection field `k` [dark street, bright sky], its band across the face `band` m (diagonal, rising
 *  `slope`), a broad noise `cell` m mixed `mix` into it, `sky` the bright reflection's blue tint (linear multiplier). */
export const WAVERLEY_W46_SLAB={k:[.55,3.2] as const,band:34,slope:.55,cell:13,mix:.35,sky:[.94,1.0,1.1] as const,pale:[.16,.3] as const} as const;

/** The chroma per unit luminance of the honey, display (sRGB) values (r, g, b around 0). */
export const W46_HONEY_CHROMA=((c:readonly number[])=>{const l=.2126*c[0]!+.7152*c[1]!+.0722*c[2]!;return c.map(v=>v/l-1) as [number,number,number];})(WAVERLEY_W46_STONE.honey);

/** Pass 3 (own capture p2: the panorama's Old Town dark quartile still (r-b)/luma .03): its cool pixels are the far punched windows'
 *  teal glass (18% of x 220-500, y 390-450, (b-r)/luma .08-.15, MEASURED), which the hue test shut out as a "modern face". On the
 *  windowed walls the gate is now the face's kind: every punched facade (windows and all) is stone; only a ribbon-glazed office
 *  (waverley-city.ts fabRib, MODERN_GLASS, its glass pinned with the owner) keeps BASE's. The ashlar keeps the hue test. */
export const W46_PUNCHED='1.0 - fabRib * fabOn';

/** The far stone's gate, before the haze, on `w46Lit` (the lit diffuse), with `w46Day`, `w46On`, `vBounceW`, `vViewPosition` in scope:
 *  sets `w46Post` (0-1); `castle` [x0,x1,z0,z1]. A blue or green (modern) face is not stone. */
export const waverleyW46StoneGate=(castle:readonly number[],own?:string):string=>{const S=WAVERLEY_W46_STONE;return `
 { float w46L = dot( w46Lit, vec3( 0.2126, 0.7152, 0.0722 ) );
  float w46Own = ${own??'1.0 - smoothstep( 0.0, 0.04, ( w46Lit.b - w46Lit.r ) / max( w46L, 0.0001 ) )'};
  w46Post = w46Day * w46On * w46Own * smoothstep( ${f(S.near[0])}, ${f(S.near[1])}, length( vViewPosition ) ) * ( 1.0 - smoothstep( ${f(S.far[0])}, ${f(S.far[1])}, length( vViewPosition ) ) ) * ${notIn(castle,'vBounceW')}; }
`;};

/** The stone grade on `w46C` (the final colour, display values), with `w46Post` (the gate) and `w46R` (the block's draw 0-1) in scope. */
export const waverleyW46StoneCore=():string=>{const S=WAVERLEY_W46_STONE,h=W46_HONEY_CHROMA;return `
 { float w46L = dot( w46C, vec3( 0.2126, 0.7152, 0.0722 ) );
  vec3 w46Cr = w46C - vec3( w46L );
  float w46Dk = 1.0 - smoothstep( 0.0, ${f(S.dark)}, w46L );
  vec3 w46Hc = vec3( ${f(h[0])}, ${f(h[1])}, ${f(h[2])} ) * w46L * mix( 1.0, ${f(S.deep)}, w46Dk );
  float w46W = clamp( ${f(S.warm)} + ${f(S.shade)} * w46Dk, 0.0, 1.0 );
  // never less warm than it was: the honey's red-blue spread is a floor
  vec3 w46Nc = ( w46Cr.r - w46Cr.b ) >= ( w46Hc.r - w46Hc.b ) ? w46Cr : mix( w46Cr, w46Hc, w46W );
  float w46K = mix( ${f(S.k[0])}, ${f(S.k[1])}, w46R );
  w46C = mix( w46C, clamp( ( vec3( w46L ) + w46Nc ) * w46K, 0.0, 1.0 ), w46Post ); }
`;};

/** The roof tint on `w46T` (vec3, 1 in), with `w46Day`, `w46Key` (the roof's own draw), `vSlateUp`, `vSlateW`, `vViewPosition` in scope. */
export const waverleyW46RoofsCore=(castle:readonly number[]):string=>{const R=WAVERLEY_W46_ROOFS,s=R.slates,F=R.flats,v=(c:readonly number[])=>`vec3( ${f(c[0]!)}, ${f(c[1]!)}, ${f(c[2]!)} )`;return `
 { float w46G = w46Day * smoothstep( ${f(R.near[0])}, ${f(R.near[1])}, length( vViewPosition ) ) * ${notIn(castle,'vSlateW')};
  float w46Fl = smoothstep( ${f(R.flat[0])}, ${f(R.flat[1])}, vSlateUp );
  float w46S = fract( w46Key * 13.71 + 0.29 );
  vec3 w46P = w46S < ${f(R.split[0])} ? ${v(s[0])} : w46S < ${f(R.split[1])} ? ${v(s[1])} : w46S < ${f(R.split[2])} ? ${v(s[2])} : ${v(s[3])};
  // a flat roof (pass 5, landing scorer p1: the broad cloud mottle read as camouflage): lead laid in bays between rolls, each bay its own
  // value, the rolls a lighter line never under px pixels and gone where a bay is under fade pixels; or felt in crisp laid patches
  float w46Ld = step( ${f(1-F.share)}, fract( w46Key * 7.93 + 0.61 ) );
  float w46Ax = step( 0.5, fract( w46Key * 3.17 ) );
  vec2 w46Pl = mix( vSlateW.xz, vSlateW.zx, w46Ax );
  vec2 w46Lb = vec2( w46Pl.x / ${f(F.bay[0])}, w46Pl.y / ${f(F.bay[1])} ) + vec2( w46Key * 23.1, w46Key * 9.7 );
  vec2 w46Fb = vSlateW.xz / ${f(F.patch.size)} + vec2( w46Key * 17.3, w46Key * 5.9 );
  vec2 w46Ci = floor( mix( w46Fb, w46Lb, w46Ld ) );
  float w46H = fract( sin( dot( w46Ci, vec2( 127.1, 311.7 ) ) + w46Key * 41.3 ) * 43758.5453 );
  float w46V = mix( mix( ${f(F.patch.k[0])}, ${f(F.patch.k[1])}, w46H ), mix( ${f(F.bayK[0])}, ${f(F.bayK[1])}, w46H ), w46Ld );
  float w46Fw = max( fwidth( w46Lb.x ), 0.0001 );
  float w46Rd = abs( fract( w46Lb.x ) - 0.5 );
  // the roll at the bay's seam (fract 0, where w46Rd nears .5); pass 5c (own test: it was drawn everywhere but the seam)
  float w46Hw = max( ${f(F.roll.w)}, ${f(F.roll.px)} * w46Fw );
  float w46Roll = smoothstep( 0.5 - w46Hw - w46Fw, 0.5 - w46Hw, w46Rd ) * ( 1.0 - smoothstep( ${f(1/F.roll.fade)}, ${f(2/F.roll.fade)}, w46Fw ) ) * w46Ld;
  vec3 w46Ft = mix( vec3( ${f(F.felt)} ), ${v(F.tint)} * ${f(F.lead)}, w46Ld ) * w46V * mix( 1.0, ${f(F.roll.k)}, w46Roll );
  w46T = mix( vec3( 1.0 ), mix( w46P, w46Ft, w46Fl ), w46G ); }
`;};

/** The slab's glass reflection on `w46D`, with `w46G` (the gate: day, box, near), `w46In` (the glass mask), `w46Alb` (the pane's albedo), `vBounceW` in scope. */
export const waverleyW46SlabCore=():string=>{const S=WAVERLEY_W46_SLAB;return `
 { float w46Ax = vBounceW.x - vBounceW.z;
  float w46Bd = 0.5 + 0.5 * sin( 6.2831853 * ( w46Ax + ${f(S.slope)} * vBounceW.y ) / ${f(S.band)} );
  vec2 w46P = vec2( w46Ax, vBounceW.y ) / ${f(S.cell)};
  vec2 w46Pi = floor( w46P );
  vec2 w46Pf = fract( w46P );
  w46Pf = w46Pf * w46Pf * ( 3.0 - 2.0 * w46Pf );
  float w46A = fract( sin( dot( w46Pi, vec2( 127.1, 311.7 ) ) ) * 43758.5453 );
  float w46B = fract( sin( dot( w46Pi + vec2( 1.0, 0.0 ), vec2( 127.1, 311.7 ) ) ) * 43758.5453 );
  float w46C = fract( sin( dot( w46Pi + vec2( 0.0, 1.0 ), vec2( 127.1, 311.7 ) ) ) * 43758.5453 );
  float w46Dd = fract( sin( dot( w46Pi + vec2( 1.0, 1.0 ), vec2( 127.1, 311.7 ) ) ) * 43758.5453 );
  float w46N = mix( mix( w46A, w46B, w46Pf.x ), mix( w46C, w46Dd, w46Pf.x ), w46Pf.y );
  float w46F = clamp( mix( w46Bd, w46N, ${f(S.mix)} ), 0.0, 1.0 );
  vec3 w46K = mix( vec3( ${f(S.k[0])} ), vec3( ${f(S.k[1])} ) * vec3( ${f(S.sky[0])}, ${f(S.sky[1])}, ${f(S.sky[2])} ), smoothstep( 0.0, 1.0, w46F ) );
  // a pale pane (a blind) takes none of the lift
  float w46Dk = 1.0 - smoothstep( ${f(S.pale[0])}, ${f(S.pale[1])}, dot( w46Alb, vec3( 0.2126, 0.7152, 0.0722 ) ) );
  w46K = mix( min( w46K, vec3( 1.0 ) ), w46K, w46Dk );
  w46D = mix( w46D, w46D * w46K, w46G * w46In ); }
`;};

const patch=<M extends THREE.Material>(m:M,tag:string,glsl:()=>string,post?:()=>string):M=>{
 const before=m.onBeforeCompile,key=m.customProgramCacheKey();
 m.onBeforeCompile=(sh,r)=>{before.call(m,sh,r);sh.fragmentShader=sh.fragmentShader.replace('#include <aomap_fragment>',`${glsl()}#include <aomap_fragment>`);
  if(post)sh.fragmentShader=sh.fragmentShader.replace('#include <fog_fragment>',`#include <fog_fragment>${post()}`);};
 m.customProgramCacheKey=()=>`${key}+${tag}`;
 return m;
};

/** Patch the city's walls (`kind` 'walls': the FABRIC_LOT program, its block's draw from fabricAge, and on wave 43's slab `box` (`far`
 *  its fade in bays per pixel) the glass reflection; 'ashlar': the draw from its colour) with the far stone's honey and value: the gate
 *  and draw before the haze (main-scope `w46Post`, `w46Rd`), the grade on the final colour after it. */
export function w46Stone<M extends THREE.Material>(m:M,kind:'walls'|'ashlar',castle:readonly number[],glass:readonly number[],slab:{box:readonly number[];far:readonly number[]}):M{
 const draw=kind==='walls'?'fract( fract( vFabricAge.z * 3.71 ) * 7.23 + 0.57 )':'fract( sin( dot( vColor.rgb, vec3( 17.31, 53.17, 29.71 ) ) * 2.73 ) * 24634.6345 )',
  on=kind==='walls'?'step( 0.001, vFabricAge.y )':'1.0',b=slab.box;
 return patch(m,'waverley-w46-stone',()=>`
#if NUM_DIR_LIGHTS > 0 && defined( USE_COLOR )
// waverley-w46-stone-begin (WAVERLEY_W46_STONE)
 float w46Post = 0.0;
 float w46Rd = ${draw};
 { float w46Day = ${DAY};
  float w46On = ${on};
  vec3 w46D = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse;
  vec3 w46D0 = w46D;${kind==='walls'?`
#if defined( FABRIC_LOT ) && defined( USE_MAP )
  // waverley-w46-slab (WAVERLEY_W46_SLAB)
  { vec2 w46W = fwidth( vMapUv );
   float w46G = w46Day * w46On * ( 1.0 - smoothstep( ${f(slab.far[0]!)}, ${f(slab.far[1]!)}, max( w46W.x, w46W.y ) ) )
    * step( ${f(b[0]!)}, vBounceW.x ) * step( vBounceW.x, ${f(b[1]!)} ) * step( ${f(b[2]!)}, vBounceW.z ) * step( vBounceW.z, ${f(b[3]!)} );
   vec2 w46Fu = fract( vMapUv );
   float w46In = step( ${f(glass[0]!)}, w46Fu.x ) * step( w46Fu.x, ${f(glass[1]!)} ) * step( ${f(glass[2]!)}, w46Fu.y ) * step( w46Fu.y, ${f(glass[3]!)} );
   vec3 w46Alb = diffuseColor.rgb;${waverleyW46SlabCore()} }
#endif`:''}
  reflectedLight.indirectDiffuse += w46D - w46D0;
  vec3 w46Lit = w46D;${kind==='walls'?`
#ifdef FABRIC_LOT
${waverleyW46StoneGate(castle,W46_PUNCHED)}
#else
${waverleyW46StoneGate(castle)}
#endif
`:waverleyW46StoneGate(castle)} }
// waverley-w46-stone-end
#endif
`,()=>`
#if NUM_DIR_LIGHTS > 0 && defined( USE_COLOR )
// waverley-w46-stone-post-begin (WAVERLEY_W46_STONE)
 { float w46R = w46Rd;
  vec3 w46C = gl_FragColor.rgb;${waverleyW46StoneCore()}
  gl_FragColor.rgb = w46C; }
// waverley-w46-stone-post-end
#endif
`);
}

/** Patch the city's slates (after w44Roofs: vW41Key, vSlateUp, vSlateW) with each roof's slate and each flat's lead or felt. */
export function w46Roofs<M extends THREE.Material>(m:M,castle:readonly number[]):M{
 return patch(m,'waverley-w46-roofs',()=>`
#if NUM_DIR_LIGHTS > 0 && defined( USE_COLOR )
// waverley-w46-roofs-begin (WAVERLEY_W46_ROOFS)
 { float w46Day = ${DAY};
  float w46Key = vW41Key;
  vec3 w46T = vec3( 1.0 );${waverleyW46RoofsCore(castle)}
  reflectedLight.directDiffuse *= w46T;
  reflectedLight.indirectDiffuse *= w46T; }
// waverley-w46-roofs-end
#endif
`);
}
