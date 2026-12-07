// Wave 42, Old Town fabric (C5; both e20b453b city baselines, wv-calton-hill-panorama against R-wv3-c2/-c3, wv-overview as context):
//  1. "The Old Town (x 0-500, y 385-470) a comb of near-identical tall masses" and 3. "the tone cool and even where wv3-c2/-c3 are warmer
//     honey-brown with more variety; wave 41's hue change read only at 3x". Waves 40-41 turned each far block's hue and saturation at its
//     own luminance, so neighbouring masses stayed one value and read as one comb. MEASURED (12 px patches of stone, own script): R-wv3-c3's
//     Old Town (x 0-460, y 170-300) luma p10/50/90 82/109/135, hue median 22 deg, saturation .03/.10/.20; BASE's panorama Old Town
//     (x 0-500, y 385-470) 56/75/100, hue 29, saturation .03/.09/.18. The photo's blocks part by VALUE as much as by hue: cleaned honey
//     ashlar beside soot-dark rubble. So by day, past `near` m, each far block's stone (not its glass, not the Castle's, not a cool modern
//     face) takes its own value `k` and a tint pulled `mix` of the way toward a soot brown-grey (`soot`, dark draws) or a cleaned honey
//     (`honey`, light draws), correlated as the photo's are: the cleaned blocks pale and warm, the sooted dark and brown-grey.
//     ASSUMED, within the photo's measured spread (sRGB tints below; hue 30-34 deg, so no block reads pink or olive).
//  2. "Overview roofs (x 0-1280, y 460-800) near-uniform grey slabs". A far roof by day takes its own value `k` by a third draw on
//     its w41RoofKey (flat roofs a narrower, darker spread: the OLD_TOWN_SLATE ruling), colour unchanged. ASSUMED, after R-wv3-c3 (dark wet slate beside
//     pale weathered slate).
// Shader only: no triangles, no draws.
import type * as THREE from 'three';

const f=(x:number)=>x.toFixed(4);
const DAY='smoothstep( 0.50, 1.50, dot( directionalLights[ 0 ].color, vec3( 0.3333 ) ) )';
/** sRGB 0-255 to a linear tint of luminance 1. */
const tint=(c:readonly [number,number,number]):[number,number,number]=>{const l=c.map(v=>{const s=v/255;return s<=.04045?s/12.92:((s+.055)/1.055)**2.4;}) as [number,number,number],y=.2126*l[0]+.7152*l[1]+.0722*l[2];return [l[0]/y,l[1]/y,l[2]/y];};

/** ASSUMED: the soot brown-grey sRGB (116,106,98), hue 27 deg; the cleaned honey sRGB (180,154,112), hue 37 deg. `k` the block's value
 *  [dark, light], `split` where the draw turns from soot to honey (smoothstep), `mix` the pull to the tint. */
/* Pass 2 (own capture p1: at k .8-1.24 the panorama's Old Town luma s.d. moved .23 to .24 of its mean and 3.7% of its pixels by over 4
 * levels: the blocks still one value at native size; the honey and soot tints 4 deg apart): k .64-1.36, the tints 10 deg apart.
 * Pass 3 (landing scorer, waverley-w42-oldtown-p1 LAND: warm-pixel saturation p90 .25-.27 against R-wv3-c3's .23, ask ~.20; walls
 * rendered ~.31 brightness against the photo's ~.47): `mix` .45 to .3 and a paler honey; every far block's light times `lift` on top of
 * its k, a lifted pixel never past `ceil` (linear luminance) or its own BASE value if that is higher, so sunlit faces do not bleach
 * (wave-31 lesson). */
export const WAVERLEY_W42_STONE={near:[120,190] as const,k:[.64,1.36] as const,lift:1.22,ceil:.42,split:[.35,.75] as const,mix:.3,soot:[116,106,98] as const,honey:[178,156,120] as const} as const;
/** ASSUMED: a far pitched roof's value spread `k` (its colour kept); a flat roof (world normal y past `flat`) the narrower `flatK`, more
 *  dark than light (the OLD_TOWN_SLATE ruling: a lifted flat roof reads as a pale slab from above).
 *  Pass 2 (own capture p1: half the overview's slate pixels unchanged, they are flat tops, and the pitched ones .9-1.14): k .62-1.4, flatK .8-1.12. */
/* Pass 3 (landing scorer, p1: the overview's tile spread 17.2 to 17.5, "roofs still uniform and dark"; asks a wider spread, slate and
 * lead, lighter weathered slopes): pitched .62-1.4 to .6-1.75 (mean 1.18, the weathered pale slopes), flat .8-1.12 to .72-1.2 (lead
 * flats paler, but under the pale-slab ruling's 1.4). */
export const WAVERLEY_W42_ROOFS={near:[160,260] as const,k:[.6,1.75] as const,flatK:[.72,1.2] as const,flat:[.9,.97] as const} as const;

/** Pass 3 (landing scorer, p1, C5 gap 2: the panorama's near right blocks, x 920-1280, y 390-500, at 170-240 m, "sparse windows"; the
 *  New Town's broad 2.6-4.4 m bays drawn as three or four lights across a whole front): by day, a windowed face in `box` (world
 *  [x0,x1,z0,z1], those blocks, MEASURED by a ray cast from the panorama's frozen camera) past `near` m takes `bays` times its bays per
 *  metre, after wave 41's pitch. Day only, so the night's lit panes (which read the same UV) stay BASE's. ASSUMED after R-wv3-c2 (the
 *  Waterloo Place and Regent Road fronts: close-set Georgian lights). */
export const WAVERLEY_W42_BAYS={box:[-260,330,-300,-100] as const,near:[130,170] as const,bays:1.45} as const;
/** The bays' scale on `w42Bay` (1 in), with `w42Day`, `vFabricAge`, `vBounceW` and `vViewPosition` in scope. */
export const waverleyW42BaysCore=():string=>{const B=WAVERLEY_W42_BAYS;return `
 w42Bay = mix( 1.0, ${f(B.bays)}, w42Day * step( 0.001, vFabricAge.y ) * smoothstep( ${f(B.near[0])}, ${f(B.near[1])}, length( vViewPosition ) )
   * step( ${f(B.box[0])}, vBounceW.x ) * step( vBounceW.x, ${f(B.box[1])} ) * step( ${f(B.box[2])}, vBounceW.z ) * step( vBounceW.z, ${f(B.box[3])} ) );
`;};
/** After wave 41's pitch (on its own mark, the line that names `w41P` as the map's UV, waverley-fabric-w41.ts), scale its bays. Outside
 *  the hook and without the directive in the match (three-squeeze.test.ts). */
export const w42BaysInsert=(src:string):string=>src.replace('vMapUv w41P',`vMapUv w41P
 float w42Bay = 1.0;
#if NUM_DIR_LIGHTS > 0
 { float w42Day = ${DAY};${waverleyW42BaysCore()} }
#endif
 w41P.x *= w42Bay;`);

const box=(castle:readonly number[],p:string)=>`( 1.0 - step( ${f(castle[0]!)}, ${p}.x ) * step( ${p}.x, ${f(castle[1]!)} ) * step( ${f(castle[2]!)}, ${p}.z ) * step( ${p}.z, ${f(castle[3]!)} ) )`;

/** The stone grade on `w42D` (the lit diffuse, direct plus indirect), with `w42Day`, `w42R` (the block's draw 0-1), `w42On` (0 off the
 *  fabric), `w42Glass` (the glass's share of the pixel 0-1), `vBounceW` (world position) and `vViewPosition` in scope; `castle` [x0,x1,z0,z1]. */
export const waverleyW42StoneCore=(castle:readonly number[]):string=>{const S=WAVERLEY_W42_STONE,v=(c:readonly number[])=>`vec3( ${f(c[0]!)}, ${f(c[1]!)}, ${f(c[2]!)} )`;return `
 { float w42G = w42Day * w42On * smoothstep( ${f(S.near[0])}, ${f(S.near[1])}, length( vViewPosition ) ) * ${box(castle,'vBounceW')};
  float w42L = dot( w42D, vec3( 0.2126, 0.7152, 0.0722 ) );
  vec2 w42Ca = vec2( 2.0 * w42D.r - w42D.g - w42D.b, 1.7320508 * ( w42D.g - w42D.b ) );
  float w42H = length( w42Ca ) > 0.00001 ? atan( w42Ca.y, w42Ca.x ) : 0.0;
  // the warm stone only (as wave 40's band): glass, blue modern stone and painted fronts keep theirs
  float w42Own = smoothstep( -0.9, -0.5, w42H ) * ( 1.0 - smoothstep( 1.4, 1.8, w42H ) );
  float w42T = smoothstep( ${f(S.split[0])}, ${f(S.split[1])}, w42R );
  vec3 w42C = mix( w42D, vec3( w42L ) * mix( ${v(tint(S.soot))}, ${v(tint(S.honey))}, w42T ), ${f(S.mix)} * ( 1.0 - w42Glass ) );
  float w42Kv = mix( 1.0, mix( ${f(S.k[0])}, ${f(S.k[1])}, w42R ) * ${f(S.lift)}, 1.0 - 0.5 * w42Glass );
  w42C *= min( w42Kv, max( ${f(S.ceil)}, w42L ) / max( w42L, 0.0001 ) );
  w42D = mix( w42D, w42C, w42G * w42Own ); }
`;};

/** The roof value on `w42K` (1 in), with `w42Day`, `w42R` (the roof's draw), `vSlateUp`, `vSlateW` and `vViewPosition` in scope. */
export const waverleyW42RoofsCore=(castle:readonly number[]):string=>{const R=WAVERLEY_W42_ROOFS;return `
 w42K = mix( 1.0, mix( mix( ${f(R.k[0])}, ${f(R.k[1])}, w42R ), mix( ${f(R.flatK[0])}, ${f(R.flatK[1])}, w42R ), smoothstep( ${f(R.flat[0])}, ${f(R.flat[1])}, vSlateUp ) ),
   w42Day * smoothstep( ${f(R.near[0])}, ${f(R.near[1])}, length( vViewPosition ) ) * ${box(castle,'vSlateW')} );
`;};

const patch=<M extends THREE.Material>(m:M,tag:string,glsl:()=>string,more?:(src:string)=>string):M=>{
 const before=m.onBeforeCompile,key=m.customProgramCacheKey();
 m.onBeforeCompile=(sh,r)=>{before.call(m,sh,r);sh.fragmentShader=sh.fragmentShader.replace('#include <aomap_fragment>',`${glsl()}#include <aomap_fragment>`);if(more)sh.fragmentShader=more(sh.fragmentShader);};
 m.customProgramCacheKey=()=>`${key}+${tag}`;
 return m;
};

/** Patch the city's walls (after w40Stone; `kind` 'walls': the FABRIC_LOT program, its block's draw from fabricAge, the glass from the
 *  bay's pane `glass` [u0,u1,v0,v1]; 'ashlar': the draw from its colour, no glass) with the block's value and tint. */
export function w42Stone<M extends THREE.Material>(m:M,kind:'walls'|'ashlar',castle:readonly number[],glass:readonly number[]):M{
 const draw=kind==='walls'?'fract( fract( vFabricAge.z * 5.13 ) * 3.17 + 0.59 )':'fract( sin( dot( vColor.rgb, vec3( 39.346, 11.135, 83.155 ) ) * 5.17 ) * 24634.6345 )',
  on=kind==='walls'?'step( 0.001, vFabricAge.y )':'1.0',share=(glass[1]!-glass[0]!)*(glass[3]!-glass[2]!);
 return patch(m,'waverley-w42-stone',()=>`
#if NUM_DIR_LIGHTS > 0 && defined( USE_COLOR )
// waverley-w42-stone-begin (WAVERLEY_W42_STONE)
 { float w42Day = ${DAY};
  float w42R = ${draw};
  float w42On = ${on};
  float w42Glass = 0.0;${kind==='walls'?`
#ifdef FABRIC_LOT
  { vec2 w42Gu = fract( vMapUv );
   vec2 w42Gw = fwidth( vMapUv );
   float w42In = step( ${f(glass[0]!)}, w42Gu.x ) * step( w42Gu.x, ${f(glass[1]!)} ) * step( ${f(glass[2]!)}, w42Gu.y ) * step( w42Gu.y, ${f(glass[3]!)} );
   w42Glass = mix( w42In, ${f(share)}, smoothstep( 0.12, 0.3, max( w42Gw.x, w42Gw.y ) ) ); }
#endif`:''}
  vec3 w42D = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse, w42D0 = w42D;${waverleyW42StoneCore(castle)}
  reflectedLight.indirectDiffuse += w42D - w42D0; }
// waverley-w42-stone-end
#endif
`,kind==='walls'?w42BaysInsert:undefined);
}

/** Patch the city's slates (after w41Roofs: vW41Key, vSlateUp, vSlateW) with the per-roof value. */
export function w42Roofs<M extends THREE.Material>(m:M,castle:readonly number[]):M{
 return patch(m,'waverley-w42-roofs',()=>`
#if NUM_DIR_LIGHTS > 0 && defined( USE_COLOR )
// waverley-w42-roofs-begin (WAVERLEY_W42_ROOFS)
 { float w42Day = ${DAY};
  float w42R = fract( vW41Key * 7.77 + 0.31 );
  float w42K = 1.0;${waverleyW42RoofsCore(castle)}
  reflectedLight.directDiffuse *= w42K;
  reflectedLight.indirectDiffuse *= w42K; }
// waverley-w42-roofs-end
#endif
`);
}
