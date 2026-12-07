// Wave 40, Calton (C4; both b3b73706 city baselines, wv-calton-hill-d2 against R-wv3-d2):
//  1. Gorse (x 690-1120, y 320-392) "a flat orange band": the gaps between the gold clumps (waverley-salisbury.ts HILL_COVER.seat) dark
//     warm scrub rather than pale olive grass (WAVERLEY_W40_GORSE).
//  2. Hillside (x 0-390, y 235-400) "evenly spaced bright crowns": the hill's crowns in mixed sizes, so they merge into masses with
//     gaps between (WAVERLEY_W40_CROWNS).
//  3. Modern blocks (x 645-1280, y 363-440) "uniform beige grids": each block its own facing tone, and the ribbon glazing dark glass
//     (WAVERLEY_W40_MODERN).
// No triangles, no draws: tones and instance sizes only.

/** Gorse. MEASURED (b3b73706 capture against R-wv3-d2, the gold core, capture x 780-1000, y 330-370; photo x 950-1300, y 310-355): the
 *  gold matches (hue 38 against 39 degrees, its quintiles' luma 145-156 against 123-144), but the gaps do not: the darkest fifth is a
 *  pale olive (hue 59, luma 100, .64 of the gold's top fifth) where the photo's is dark warm scrub (hue 41, luma 73, .51 of it), and green
 *  (hue 60-160) covers .21 of the box against the photo's .08. So the seat cover's non-gold ground is `scrub`, a darker warm brown
 *  (linear, red over green: hue about 35 degrees, was an olive .065,.075,.024), and its grass only where the grass noise passes
 *  `grassAt` (was .35-.65: half the gaps). ASSUMED tones; ratios MEASURED. */
/** Pass 2 (landing scorer, w40 p1: "large rounded hard-edged blobs", camouflage, and pale sage patches on the lower band, d2 x 860-1000,
 *  y 340-360; R-wv3-d2: a fine-grained, broken gorse): the gold mask's octaves (24, 10 and 5.5 m) weighted toward the finer (`mix`, was
 *  .45, .33, .22) (the 75 m broad term `broad` held at .55: the W37 pin), so the patches break into a mottle a few px across at 1.6-1.9 km; and the
 *  seat's grass (was .15,.17,.05, the sage) an olive-brown `grass`, so its gaps hold no pale green. ASSUMED. */
export const WAVERLEY_W40_GORSE={scrub:[.05,.038,.018] as const,grassAt:[.62,.86] as const,grass:[.085,.08,.032] as const,mix:[.24,.36,.4] as const,broad:.55} as const; // focused set: the broad term stays .55, pinned as a literal by waverley-city-w37-ground.test.ts:56

/** Hillside crowns. Waves 36 and 38 spread the crowns' tone (CALTON_HILL_TONE) and both baselines still read "evenly spaced bright
 *  crowns": every crown is about one size on the hill. R-wv3-d2 shows a few big sycamore masses among smaller scrub, shade between. A
 *  crown on the hill (inside CALTON_HILL_TONE.box, weighted by caltonHillWeight so the panorama's foreground keeps its look) grows by
 *  `grow[0]`-`grow[1]` times, all three axes together (never one alone: wave 29), skewed by `bias` so most shrink a little and a few grow
 *  large. ASSUMED. */
/** Own capture c1: d2's crest crowns stand within 90 m of the panorama's eye, where caltonHillWeight is 0, so nothing moved there. A
 *  crown also takes the sizes where the frozen panorama camera cannot see it: its bearing from that eye (`eye`, looking along `look`, x
 *  and z) `off` degrees or more off the view's axis (the panorama's half-width is about 37 degrees at fov 50 and 1280 x 800), eased
 *  from off[0]. ASSUMED margin. */
/** Pass 2 (landing scorer, w40 p1: the crowns "still similar-textured balls"; R-wv3-d2: hillside and rock showing between them, above
 *  the crag): more crowns small (`grow[0]` .72 to .5, `bias` 2.2 to 1.5), so gaps open between the big masses. A crown that shrinks
 *  keeps its foot (its centre drops by what it loses), so no trunk shows under it. ASSUMED. */
export const WAVERLEY_W40_CROWNS={grow:[.5,1.5] as const,bias:1.5,seed:403,eye:[365,-301] as const,look:[-665,551] as const,off:[50,60] as const} as const;
/** 1 where the panorama camera cannot see a crown at (x, z) (off its axis by WAVERLEY_W40_CROWNS.off), 0 inside its view. */
export function w40OffPanorama(x:number,z:number):number{
 const C=WAVERLEY_W40_CROWNS,dx=x-C.eye[0],dz=z-C.eye[1],d=Math.hypot(dx,dz);if(d<1e-6)return 0;
 const a=Math.acos(Math.max(-1,Math.min(1,(dx*C.look[0]+dz*C.look[1])/(d*Math.hypot(C.look[0],C.look[1])))))*180/Math.PI,t=Math.min(1,Math.max(0,(a-C.off[0])/(C.off[1]-C.off[0])));
 return t*t*(3-2*t);
}
/** The size factor of a hill crown, from a hash `r` in [0, 1) and the hill tone's weight `w` (1 on the hill, 0 at the panorama eye). */
export function w40CrownGrow(r:number,w:number):number{
 const C=WAVERLEY_W40_CROWNS,g=C.grow[0]+(C.grow[1]-C.grow[0])*Math.pow(r,C.bias);
 return 1+(g-1)*Math.min(1,Math.max(0,w));
}

/** Modern blocks. MODERN_STONE gave every modern block one cream tone; R-wv3-d2 shows pale grey render, buff and warm sandstone and
 *  dark glazing side by side. MEASURED (b3b73706 capture, x 900-1100, y 380-430, against the photo's offices, x 1140-1550, y 370-440):
 *  the windows' p10 luma 59 against the wall's p90 128 (2.2:1); the photo's 24-27 against 123-132 (5:1). Each modern block takes one
 *  of `tones` (a factor on MODERN_STONE.rgb, by its id's hash; their mean about 1), and the ribbon glazing's tone (MODERN_GLASS.glass)
 *  is `glass`, a dark glass with the stone mullions as its frames (was 1.45, catching the sky). ASSUMED tones. */
// own capture c1: the four tones (.8-1.04) read as one beige at native size: spread to a pale grey-white render, a cool grey, a honey
// buff and a dark grey-brown
// own capture c2: no facing moved at native size: MODERN_STONE.rgb (1.62) already drives the lit stone past white, so a tone has to
// bring the product under 1 to show. The BASE cream kept as one facing; a cool grey render, a honey buff and a dark grey-brown under it
// Pass 2 (landing scorer, w40 p1: d2's far-left long group, x 645-900, y 375-435, a dark mass where R-wv3-d2 shows pale stone): the
// East Market Street offices there (`pale`, MEASURED: the W21 Node raycast, way/986884030 and the two 702218800 parts) keep the cream
export const WAVERLEY_W40_MODERN={tones:[[1,1,1],[.6,.64,.7],[.7,.6,.46],[.48,.46,.44]] as const,glass:.62,pale:['way/986884030','way/702218800','way/702218801']} as const;
/** A modern block's facing (MODERN_STONE.rgb `rgb` times its tone), from its id's hash `h` (an unsigned 32-bit integer). */
export function w40ModernStone(rgb:readonly number[],h:number,id=''):[number,number,number]{
 const T=WAVERLEY_W40_MODERN.tones,t=(WAVERLEY_W40_MODERN.pale as readonly string[]).includes(id)?T[0]:T[(h>>>7)%T.length];
 return [rgb[0]*t[0],rgb[1]*t[1],rgb[2]*t[2]];
}

/** Own capture c1 (MEASURED, d2 night x 645-1280, y 363-440: median luma 18 to 12, the lit panes' gold 112 to 94): the night city's lit
 *  windows scale with the wall's diffuse colour, so the dark ribbon glass dimmed them. After dark only, a ribbon face's (vFabricLot.x
 *  past FACADE_WINDOWS.new's widest, `ribFrom`) emissive light is lifted by `lift` (1.45 / WAVERLEY_W40_MODERN.glass), its BASE glow. */
export const WAVERLEY_W40_GLASS_NIGHT={ribFrom:1.5,lift:1.45/WAVERLEY_W40_MODERN.glass} as const;
export const W40_GLASS_NIGHT_GLSL=`
// waverley-w40-glass-night-begin (WAVERLEY_W40_GLASS_NIGHT)
#ifdef FABRIC_LOT
 totalEmissiveRadiance *= mix( 1.0, ${WAVERLEY_W40_GLASS_NIGHT.lift.toFixed(4)}, step( ${WAVERLEY_W40_GLASS_NIGHT.ribFrom.toFixed(4)}, vFabricLot.x ) );
#endif
// waverley-w40-glass-night-end
`;
/** Wires the lift into the walls' program ('waverley-building-walls'), after dark only (`hasNight`): the day program's text is main's. */
export function w40GlassNight(scene:{getObjectByName(n:string):unknown},hasNight:()=>boolean,nightPrograms:unknown[],undo:(()=>void)[]):void{
 type Mat={onBeforeCompile:(s:{fragmentShader:string},r:unknown)=>void;customProgramCacheKey:()=>string;needsUpdate:boolean;isMeshLambertMaterial?:boolean};
 const m=(scene.getObjectByName('waverley-building-walls') as {material?:Mat}|undefined)?.material;
 if(!m||Array.isArray(m))return;
 const before=m.onBeforeCompile,key=m.customProgramCacheKey;
 m.onBeforeCompile=(sh,r)=>{before.call(m,sh,r);if(!hasNight())return;sh.fragmentShader=sh.fragmentShader.replace('#include <lights_fragment_begin>',`${W40_GLASS_NIGHT_GLSL}#include <lights_fragment_begin>`);};
 m.customProgramCacheKey=()=>key.call(m)+(hasNight()?'-w40-glass-night':'');
 nightPrograms.push(m);m.needsUpdate=true;
 undo.push(()=>{m.onBeforeCompile=before;m.customProgramCacheKey=key;m.needsUpdate=true;});
}
