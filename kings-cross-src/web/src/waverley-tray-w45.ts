// Wave 45, S2 roof from below: the gable wall's staining at native size. Station baselines 6e336ca8 s1 and s2, both: "the wall is still
// clean and even (wv-roof-underside x 880-1280 y 140-560); b2's stone is stained and mottled"; s2: "I could not see the new staining".
// Wave 44's runs (waverley-ole-w44.ts) are 8-15 cm wide: one to three pixels down most of that box, so they vanish at 1280x800.
// R-wv1-b2 (read in memory, never copied): broad ochre-brown streaks run down the wall from the string course and the capitals, some a
// panel wide, most fading out half way down; a few courses darker than their neighbours; the whole face mottled.
// MEASURED (scratch script, .scratch/meas.py): R-wv1-b2 x 900-1550 y 550-780, the std of its column means 0.12 of p50, p10/p50 0.68;
// BASE 6e336ca8 wv-roof-underside x 880-1280 y 140-560, column std 0.048, p10/p50 0.74. So the variation must come in broad vertical
// runs (columns), not fine marks: here streaks `width` 0.2-0.6 m wide, so 12-40 px in the near half of that box.
// A day block after wave 44's, on the station face between the plinth and the cornice; the night program takes the stained stone
// through diffuseColor, as wave 44's. Every size and tone is ASSUMED, read off R-wv1-b2 (no Network Rail data).
import type * as THREE from 'three';
import {WAVERLEY_W42_WALL} from './waverley-wall-w42.ts';
import {WAVERLEY_GABLE_FACE} from './waverley-station-textures.ts';

/** The streaks: up to `streaks` a cell (one arch's `across` of WAVERLEY_W42_WALL), each drawn with chance `share`, `width` [min, +up to]
 *  m wide with a ragged edge (+-`ragged` of its width by noise down it), from under the string course or (`fromCap` of them) the
 *  capitals, `len` [min, +up to] m long, darker by `deep` [min, +up to] at its head, fading down, streaked inside (`striate`), and tinted
 *  `tint`; `course` of the ashlar courses (by a hash per course and 6 m run) darker by `courseDeep`, faded in and out along the run; the
 *  face mottled +-`mottle` at `mottleScale` m; the clean stone lifted `lift`, so the face's mean holds (own p1 capture: day 112.3 -> 111.0,
 *  night 38.8 -> 38.6 in wv-roof-underside). Pass 2 (own p1 capture: the wall box's column std .048 -> .061 against the photo's .12): `deep`
 *  .12+.16 -> .18+.16, `share` .8 -> .85, `len` 1.6 -> 2 m, the tint more ochre. Pass 3 (own p2 capture: the wall box's mean day
 *  112.5 -> 109.1, night 47.2 -> 45.7, the night view's mean 38.8 -> 38.7): `lift` 1.04 -> 1.07. ASSUMED, read off R-wv1-b2. */
export const WAVERLEY_TRAY_W45_WALL={
 streaks:3,share:.85,width:[.2,.4] as const,ragged:.25,fromCap:.35,len:[2,3.4] as const,deep:[.18,.16] as const,striate:.35,
 tint:[1.05,.94,.76] as const,course:.1,courseDeep:.1,courseRun:6,mottle:.06,mottleScale:1.3,lift:1.07,
 /** Wave 53 arcade2 (station baseline b772c898 s2: the streaks "heavier than the even grime in b2"): kept at `keep` of their depth and
  *  tint, wave 53's even soot (waverley-arcade-w53.ts) in their place. ASSUMED. */
 keep:.3,
} as const;

const f=(x:number)=>x.toFixed(4),v3=(a:readonly number[])=>`vec3(${a.map(f).join(', ')})`;
/** The wall's day block, after wave 44's. Uses wave 35's w35Hash and w35Noise. */
export function trayW45WallGlsl():string{
 const A=WAVERLEY_W42_WALL,W=WAVERLEY_TRAY_W45_WALL,F=WAVERLEY_GABLE_FACE;
 return `
// waverley-tray-w45-wall-begin (WAVERLEY_TRAY_W45_WALL)
#ifdef USE_MAP
{
  vec3 w45N = ( vec4( normal, 0.0 ) * viewMatrix ).xyz;
  vec3 w45World = cameraPosition+transpose( mat3( viewMatrix ) )*( -vViewPosition );
  float w45Y = vMapUv.y*8.4;
  float w45In = step( w45N.x*${f(F.out[0])}+w45N.z*${f(F.out[1])}, 0.0 )*step( ${f(A.plinth[1])}, w45Y )*( 1.0-step( ${f(A.top)}, w45Y ) );
  if ( w45In > 0.0 ) {
  float w45Cell = floor( w45World.x/${f(A.pitch)} );
  float w45X = ( fract( w45World.x/${f(A.pitch)} )-0.5 )*${f(A.across)};
  float w45Dark = 0.0;
${Array.from({length:W.streaks},(_,k)=>`  {
    float w45Id${k} = w45Cell*${W.streaks}.0+${k}.0;
    float w45W${k} = ${f(W.width[0])}+${f(W.width[1])}*w35Hash( vec2( w45Id${k}, 101.0 ) );
    float w45C${k} = ${f(A.across)}*( w35Hash( vec2( w45Id${k}, 103.0 ) )-0.5 )+${f(W.ragged)}*w45W${k}*( w35Noise( vec2( w45Id${k}*3.1, w45Y*1.4 ) )-0.5 )*2.0;
    float w45Head${k} = mix( ${f(A.string[0])}, ${f(A.spring-A.capital)}, step( w35Hash( vec2( w45Id${k}, 107.0 ) ), ${f(W.fromCap)} ) );
    float w45Down${k} = w45Head${k}-w45Y;
    float w45L${k} = ${f(W.len[0])}+${f(W.len[1])}*w35Hash( vec2( w45Id${k}, 109.0 ) );
    float w45M${k} = 1.0-smoothstep( w45W${k}*0.25, w45W${k}*0.5, abs( w45X-w45C${k} ) );
    float w45V${k} = smoothstep( -0.15, 0.25, w45Down${k} )*( 1.0-smoothstep( w45L${k}*0.35, w45L${k}, w45Down${k}+0.5*w35Noise( vec2( w45Id${k}*1.7, w45Y*1.1 ) ) ) );
    float w45S${k} = 1.0-${f(W.striate)}*w35Noise( vec2( ( w45X-w45C${k} )*14.0, w45Y*0.6+w45Id${k} ) );
    float w45D${k} = ( ${f(W.deep[0])}+${f(W.deep[1])}*w35Hash( vec2( w45Id${k}, 113.0 ) ) )*step( w35Hash( vec2( w45Id${k}, 127.0 ) ), ${f(W.share)} );
    w45Dark = max( w45Dark, w45M${k}*w45V${k}*w45S${k}*w45D${k} );
  }
`).join('')}  w45Dark *= ${f(W.keep)};
  // a few darker courses, faded along their run
  float w45Course = floor( w45Y/${f(A.course)} );
  float w45Run = floor( w45World.x/${f(W.courseRun)} );
  float w45Cd = ${f(W.courseDeep)}*step( w35Hash( vec2( w45Course, w45Run*7.0+131.0 ) ), ${f(W.course)} )*smoothstep( 0.2, 0.7, w35Noise( vec2( w45World.x/2.0, w45Course ) ) );
  float w45Mot = 1.0+${f(W.mottle*2)}*( w35Noise( vec2( w45World.x, w45Y )/${f(W.mottleScale)}+vec2( 17.0, 0.0 ) )-0.5 );
  diffuseColor.rgb *= ${f(W.lift)}*w45Mot*( 1.0-w45Cd )*( 1.0-w45Dark )*mix( vec3( 1.0 ), ${v3(W.tint)}, min( 1.0, w45Dark*4.0 ) );
  }
}
#endif
// waverley-tray-w45-wall-end`;
}
/** Put the block after wave 44's (its own marks, so a helper outside the material's hook: tools/tests/three-squeeze.test.ts). */
export function trayW45WallInsert(text:string):string{
 return text.replace('// waverley-ole-w44-wall-end',()=>`// waverley-ole-w44-wall-end${trayW45WallGlsl()}`);
}
/** The gable wall's material, after addWallW44 (waverley-station.ts). */
export function addWallW45(material:THREE.MeshLambertMaterial):void{
 const before=material.onBeforeCompile,key=material.customProgramCacheKey();
 material.onBeforeCompile=(shader,renderer)=>{before.call(material,shader,renderer);shader.fragmentShader=trayW45WallInsert(shader.fragmentShader);};
 material.customProgramCacheKey=()=>key+'-waverley-tray-w45';
}
