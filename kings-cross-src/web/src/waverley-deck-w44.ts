import type * as THREE from 'three';
// Wave 44, platform decks, Mound ramps and ballast (S3; station baselines d9e12bbb s1 and s2):
//  1. s1: "a dark band runs the length of the platform decks at eye level, strongest at night" (wv-platform-5-west night x 660-790
//     y 470-800; wv-roof-underside night x 380-760 y 560-800). MEASURED on BASE wv-platform-5-west: it is wave 8's guidance strip. By day
//     it sits 117 against the flags' 140-163 (0.78, R-wv1-b2's line about 0.88); after dark 30,28,30 against 39-44,34-39,29-33 between the
//     pools and 55,49,44 against 68,60,49 in one: a cool blue-grey stripe on a warm lamp-lit deck, linear 0.64-0.67 of the paving in red,
//     0.69 in green but 0.85-1.06 in blue. `guideNight`: after dark the strip's light (direct, indirect and its fill) balanced by channel
//     toward the paving's hue at about 0.85 of its level. Night program only (waverley-night.ts, inside wave 29's strip block).
//  2. Both: "the Mound ramp surfaces are still uniform pale clean slabs" (x 40-1180 y 540-710); R-wv2-b's ends are darker and grimier.
//     MEASURED: BASE's ramps 158 luma mid-ramp and 151 at the toe, std 11-14, against the North Bridge parapet's 162 (0.97); R-wv2-b's ramp
//     ends 108-161 against its parapet's 166 (0.65-0.97), std 37-43. `ramps`: grime in soft, irregular patches, heavier toward each foot and
//     along the edges, a shade browner; wave 43's dark pads kept. Day and night alike (the surface's own colour).
//  3. s2: "the ballast is a flat red-brown field with drawn rails" (Mound x 0-1280 y 600-800). MEASURED: BASE's ground between the fans
//     89 luma, std 6; R-wv2-b's ballast 85-104, std 29-38 (a pink-grey speckle of stones). `ballast`: on the west fans' ground and ballast bed
//     (wave 28's trackbed program) a stone speckle - a tone per stone, the stones never under `px` pixels across (two octaves blended,
//     so no seam where the stone size steps), some stones greyer - and a broader tonal variation. Day and night alike.
//     Pass 2 (own capture d1: stones sized by the larger footprint drew as long horizontal bricks on the foreshortened ground, Mound
//     x 640-1280 y 600-800): the stones laid in the view's frame on the ground (across and along it), each axis sized by its own footprint,
//     so a stone is about `px` pixels each way; the grey stones nearer the red (pass 1's read as blue streaks), and luma-neutral
//     (own capture d3: the Mound night mean 30.4 -> 30.3; the grey tint's luma .98 -> 1.0).
//     Ramps pass 2 (own capture d1, MEASURED Mound x 170-230 y 630-645: mid-ramp 158 -> 149, 0.92 of the parapet, still pale; the toe
//     151 -> 129): `base` .16 -> .22, for about 0.85 mid-ramp.
//  1, pass 2 (own capture d1, MEASURED wv-roof-underside night y 770-780: the strip 46 luma against the flags' 91-113 in the column's
//     pool, BASE 43; the hue fixed but the band still 0.4-0.45 of the deck): the paving's pools are the lamps' baked pool map
//     (waverley-furniture.ts lightClusterPools), which the strip's program never read. `guidePool`: after dark the strip's band takes the
//     same map's lamp-coloured light, `soft` of the pool plus `core` of its cube, of its own albedo, in its own night program.
// Shader only: no triangles, no draws.

/** Item 1. `guideNight`: linear factors by channel on the strip's light after dark (ASSUMED, set from the measurements above: red and
 *  green up, blue down, for about 0.8-0.85 of the paving's luma at its hue, by the measurements above). */
export const WAVERLEY_W44_GUIDE_NIGHT=[1.3,1.18,.85] as const;

/** Item 2 (ASSUMED, read off R-wv2-b). `base` grime over the whole ramp and `foot` more toward its foot (from `from` of its length down),
 *  broken by soft noise `size` m across (with an octave at .37 of it) from `low` to `high` of it; `edge` more within the outer `edgeBand`
 *  of the half width; at most `max`; `warm` a brown tint. Linear factors on the ramp's albedo. */
export const WAVERLEY_W44_RAMPS={base:.22,foot:.26,from:.15,size:1.8,low:.35,high:1.45,edge:.1,edgeBand:.55,max:.55,warm:.05} as const;

/** Item 3 (ASSUMED, read off R-wv2-b). `stone` m, the smallest stone drawn; `px` the fewest pixels a stone spans; `speck` +- a stone's
 *  tone (linear); `grey` the tint of `greyShare` of the stones (greyer granite among the red); `mid` m and `midAmp`, a broader variation. */
export const WAVERLEY_W44_BALLAST={stone:.06,px:1.7,speck:.5,grey:[.92,1.02,1.08] as const,greyShare:.25,mid:3.2,midAmp:.14} as const;

/** Item 1, pass 2 (ASSUMED, set from captures). */
/* Pass 3 (own capture d3, MEASURED wv-roof-underside night y 770-780: under the column's pool the strip 101-115 against the flags'
 * 91-113, a pale stripe; wv-platform-5-west y 600 58,51,43 against 68,60,49, right): soft .9 -> .6, core .6 -> .3, for about 0.85. */
export const WAVERLEY_W44_GUIDE_POOL={soft:.6,core:.3} as const;

const f=(x:number)=>x.toFixed(4),v3=(a:readonly number[])=>`vec3(${a.map(f).join(', ')})`;

/** Item 1: GLSL inside wave 29's strip night block (the strip's band only), after its fill and lift: the strip's light balanced. */
export function waverleyW44GuideNight():string{
 return `// waverley-w44-guide-night-begin (WAVERLEY_W44_GUIDE_NIGHT)
 {
  vec3 w44Bal = mix(vec3(1.0), ${v3(WAVERLEY_W44_GUIDE_NIGHT)}, uStationLampLevel);
  reflectedLight.directDiffuse *= w44Bal; reflectedLight.indirectDiffuse *= w44Bal; totalEmissiveRadiance *= w44Bal;
 }
 // waverley-w44-guide-night-end`;
}

/** Item 2: GLSL inside wave 39's ramp branch (waverley-w39-platforms.ts), after wave 43's: multiplies `w39K` (flagWearNoise is the
 *  paving program's, waverley-station-structure.ts addFlagWear). */
export function waverleyW44RampGlsl():string{
 const R=WAVERLEY_W44_RAMPS;
 return `
  // waverley-w44-ramps-begin (WAVERLEY_W44_RAMPS)
  {
   vec2 w44P = vec2(w39Along, w39Across) + vec2(w39Sz.z * 13.1, w39Sz.z * 5.7);
   float w44N = mix(${f(R.low)}, ${f(R.high)}, 0.62 * flagWearNoise(w44P / ${f(R.size)}) + 0.38 * flagWearNoise(w44P / ${f(R.size*.37)} + 7.3));
   float w44Down = smoothstep(${f(R.from)} * w39Sz.y, w39Sz.y, w39Along);
   float w44Edge = smoothstep(${f(1-R.edgeBand)} * w39Sz.x, w39Sz.x, abs(w39Across));
   float w44G = clamp((${f(R.base)} + ${f(R.foot)} * w44Down) * w44N + ${f(R.edge)} * w44Edge * w44N, 0.0, ${f(R.max)});
   w39K *= 1.0 - w44G * vec3(1.0 - ${f(R.warm)}, 1.0, 1.0 + ${f(R.warm)});
${waverleyW44RampFootGlsl()}
  }
  // waverley-w44-ramps-end`;
}

/** Pass 2, items 1-2 (the w44-deck p1 score, MEASURED by the scorer: the ramp foot only 10-15 levels under the rest in
 *  wv-waverley-bridge-mound day, ramps x 60-300, x 520-760, x 1000-1150, y 700-760; R-wv2-b: a clearly darker, streaky lower third and
 *  a stained toe; the toes meet the ballast with a hard clean edge). ASSUMED, read off R-wv2-b. Linear factors on the ramp's albedo.
 *  `third`: from `third.from` to `third.full` of the length down, `third.dark` darker on average, in down-slope streaks (noise
 *  `third.streak` m across, `third.run` m along) from `third.low` to full. `stain`: the last `stain.len` m (its upper edge wandering
 *  +-`stain.wobble` m across) `stain.dark` darker, browner. `spill`: ballast dust over the last `spill.len` m (wandering by +-`spill.wobble`
 *  m), tinted `spill.tint` and mottled +-`spill.mottle` (noise `spill.size` m), so the toe fades into the ballast. `crease`: the last
 *  `crease.w` m (or `crease.px` pixels, whichever wider) `crease.dark` darker, where the slope meets the ground. */
export const WAVERLEY_W44_RAMP_FOOT={third:{from:.5,full:.72,dark:.4,low:.35,streak:.35,run:3},stain:{len:1.4,wobble:.45,dark:.3,warm:.06},
 spill:{len:.7,wobble:.35,tint:[.78,.6,.52] as const,mottle:.25,size:.22},crease:{w:.1,px:1.5,dark:.45}} as const;

/** Pass 2: GLSL after the grime, in wave 39's ramp branch (its frame, `w39Aa` a pixel's soft in m; flagWearNoise the paving's). */
export function waverleyW44RampFootGlsl():string{
 const F=WAVERLEY_W44_RAMP_FOOT,T=F.third,S=F.stain,P=F.spill,C=F.crease;
 return `  // waverley-w44-ramp-foot-begin (WAVERLEY_W44_RAMP_FOOT)
  {
   float w44Up = w39Sz.y - w39Along; // m above the toe
   float w44St = flagWearNoise(vec2(w39Across / ${f(T.streak)}, w39Along / ${f(T.run)}) + w39Sz.z * 3.3 + 17.0);
   float w44Third = smoothstep(${f(T.from)} * w39Sz.y, ${f(T.full)} * w39Sz.y, w39Along) * mix(${f(T.low)}, 1.0, w44St) * ${f(T.dark/((1+T.low)/2))};
   float w44Wob = flagWearNoise(vec2(w39Across / 0.9, w39Sz.z) + 41.0) - 0.5;
   float w44Stain = 1.0 - smoothstep(${f(S.len)} - 0.5 + ${f(2*S.wobble)} * w44Wob, ${f(S.len)} + 0.5 + ${f(2*S.wobble)} * w44Wob, w44Up);
   w39K *= (1.0 - min(w44Third, 0.6)) * (1.0 - ${f(S.dark)} * w44Stain * vec3(1.0 - ${f(S.warm)}, 1.0, 1.0 + ${f(S.warm)}));
   float w44Sp = 1.0 - smoothstep(${f(P.len)} * 0.4, ${f(P.len)} + ${f(2*P.wobble)} * (flagWearNoise(vec2(w39Across / 0.5, w39Sz.z) + 9.0) - 0.5) + 0.15, w44Up);
   float w44Mo = 1.0 + ${f(2*P.mottle)} * (flagWearNoise(vec2(w39Across, w39Along) / ${f(P.size)} + 23.0) - 0.5);
   w39K *= mix(vec3(1.0), ${v3(P.tint)} * w44Mo, clamp(w44Sp, 0.0, 1.0));
   float w44Cw = max(${f(C.w)}, ${f(C.px)} * w39Aa);
   w39K *= 1.0 - ${f(C.dark)} * (1.0 - smoothstep(0.5 * w44Cw, w44Cw, w44Up));
  }
  // waverley-w44-ramp-foot-end`;
}

/** Item 3: GLSL inside wave 28's trackbed block (addTrackbedWarm, `tbWorld`, `tbWest`, trackbedHash/trackbedNoise), the ground (under
 *  its `tbLevel`) and the ballast bed; the sleepers none. */
export function waverleyW44TrackbedGlsl(part:'ground'|'ballast'|'sleepers'):string{
 if(part==='sleepers')return '';
 const B=WAVERLEY_W44_BALLAST;
 return `
 // waverley-w44-ballast-begin (WAVERLEY_W44_BALLAST)
 {
  vec2 w44R = normalize(vec2(viewMatrix[0][0], viewMatrix[2][0]) + vec2(1e-6, 0.0)); // the camera's right, on the ground
  vec2 w44U = vec2(dot(tbWorld.xz, w44R), dot(tbWorld.xz, vec2(-w44R.y, w44R.x))); // across and along the view
  vec2 w44L = max(log2(${f(B.px)} * max(fwidth(w44U), vec2(1e-5)) / ${f(B.stone)}), vec2(0.0)); // per axis, so a stone is ~px each way on screen
  vec2 w44Lo = floor(w44L);
  float w44T = 0.5 * (fract(w44L.x) + fract(w44L.y));
  vec2 w44A = floor(w44U / (${f(B.stone)} * exp2(w44Lo))), w44B = floor(w44U / (${f(B.stone)} * exp2(w44Lo + 1.0)));
  float w44S = mix(trackbedHash(w44A + 3.1), trackbedHash(w44B + 11.7), w44T) - 0.5;
  float w44Grey = mix(step(${f(1-B.greyShare)}, trackbedHash(w44A * 1.7 + 9.4)), step(${f(1-B.greyShare)}, trackbedHash(w44B * 1.7 + 9.4)), w44T);
  float w44Mid = trackbedNoise(tbWorld.xz / ${f(B.mid)} + 4.2) - 0.5;
  vec3 w44K = vec3(1.0 + ${f(2*B.speck)} * w44S + ${f(2*B.midAmp)} * w44Mid) * mix(vec3(1.0), ${v3(B.grey)}, w44Grey);
  diffuseColor.rgb *= mix(vec3(1.0), w44K, tbWest${part==='ground'?' * tbLevel':''});
 }
 // waverley-w44-ballast-end`;
}

/** Item 1, pass 2: the GLSL after wave 29's strip night block (uniforms uW44Level, uW44PoolMap, uW44PoolRect; the band only). */
export function waverleyW44GuidePoolGlsl(lamp:readonly number[]):string{
 const P=WAVERLEY_W44_GUIDE_POOL;
 return `
// waverley-w44-guide-pool-begin (WAVERLEY_W44_GUIDE_POOL)
#ifdef USE_MAP
if (vMapUv.x > ${(1.5/7).toFixed(4)}) {
 vec2 w44Uv = (vStationLampWorld.xz - uW44PoolRect.xy) * uW44PoolRect.zw;
 float w44Pool = texture2D(uW44PoolMap, w44Uv).r * step(0.0, w44Uv.x) * step(w44Uv.x, 1.0) * step(0.0, w44Uv.y) * step(w44Uv.y, 1.0);
 totalEmissiveRadiance += uW44Level * (${f(P.soft)} * w44Pool + ${f(P.core)} * w44Pool * w44Pool * w44Pool) * ${v3(lamp)} * diffuseColor.rgb;
}
#endif
// waverley-w44-guide-pool-end`;
}
/** Wave 29's strip night block's closing mark, and the text with `add` after it (unchanged when the mark is missing). */
export function afterW29StripNight(text:string,add:string):string{
 const mark='// waverley-w29-strip-night-end';
 return text.includes(mark)?text.replace(mark,()=>mark+add):text;
}
/** Wires item 1 pass 2 into the strip's draw, after dark only (`hasNight`); call after wave 29's strip patch. */
export function w44GuideNight(scene:THREE.Object3D,level:{value:number},hasNight:()=>boolean,nightPrograms:THREE.Material[],undo:(()=>void)[],
 pools:{map:THREE.Texture;rect:THREE.Vector4}|undefined,lamp:readonly number[]):void{
 const m=(scene.getObjectByName(WAVERLEY_W44_GUIDE_MESH) as THREE.Mesh|undefined)?.material as THREE.MeshLambertMaterial|undefined;
 if(!pools||!m?.isMeshLambertMaterial)return;
 const before=m.onBeforeCompile,key=m.customProgramCacheKey;
 m.onBeforeCompile=(shader,renderer)=>{
  before.call(m,shader,renderer);
  if(!hasNight())return;
  Object.assign(shader.uniforms,{uW44Level:level,uW44PoolMap:{value:pools.map},uW44PoolRect:{value:pools.rect}});
  shader.fragmentShader=afterW29StripNight(shader.fragmentShader.replace('#include <common>','#include <common>\nuniform float uW44Level;\nuniform sampler2D uW44PoolMap;\nuniform vec4 uW44PoolRect;'),waverleyW44GuidePoolGlsl(lamp));
 };
 m.customProgramCacheKey=()=>key.call(m)+(hasNight()?'-w44-guide-night':'');
 nightPrograms.push(m);
 m.needsUpdate=true;
 undo.push(()=>{m.onBeforeCompile=before;m.customProgramCacheKey=key;m.needsUpdate=true;});
}
/** The strip's draw (waverley-station-structure.ts WAVERLEY_W8_GUIDE_MESH; named here so this module imports nothing). */
export const WAVERLEY_W44_GUIDE_MESH='waverley-guidance-strip-and-canopy-soffits';
