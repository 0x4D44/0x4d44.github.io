// Wave 54, S2 roof from below (and S3's wall behind the platforms): the arcaded gable wall's soot varied by bay, and its mid-wall buff.
// W53 arcade2 p2 score: "soot is too uniform: an even grey-brown grade along the whole attic (wv-roof-underside x 960-1280 y 120-260);
// R-wv1-b2 shows soot uneven between bays, darker under each arch head ... vary the darkening per bay and per pilaster"; "the wall is too
// grey: the HEAD mid-wall is greyer than the pale buff sandstone in wv1-b2; warm the mid-wall slightly and keep the soot to the top".
// - Soot: one value along the wall, each bay its own, blended into its neighbour's over `edge` of a bay either side of the
//   pilasters' pair, plus a slower swell over about `slow` bays, so no hard edge falls anywhere; it scales the head band and the cornice's foot +-`head[1]` over the top `head[0]` m
//   (some bays sootier, some cleaner, the mean held), darkens each arch's head `arch` [min, max] from `archFrom` m under the springing,
//   and the pilasters' feet (shafts, the pairs' gaps and the plinth band under them) up to `foot[1]`, each pilaster its own share
//   `footShare` [min, max], fading up over `foot[0]` m.
// - Buff: MEASURED in the 540e195d capture (wv-roof-underside x 1000-1180 y 300-450, display values) the mid-wall is R-B 24.1 at
//   luma 111.8, (R-B)/L p10 .153, p50 .216; R-wv1-b2's wall (x 1180-1560 y 560-760, read in memory) is (R-B)/L p50 .09-.13 at luma
//   ~145. The photo is NOT warmer by that measure; what reads grey is the cool tail (waves 42 and 53 tint a share of courses and
//   blocks pale grey: [.99,1,1.04], [.975,1,1.04]) and the wall's lower value. So the cool tail is lifted to buff - every pixel whose
//   linear (R-B)/L falls under `buff.floor` (wave 42's untinted stone, [.6,.57,.49]: .193) is warmed `buff.share` of the way to it along the stone's own hue (`buff.hue`: G-B a share
//   of R-B, about 37 degrees, MEASURED both in the capture and the photo) - and the mid-wall paled by `buff.lift`, fading out over
//   `buff.fade` m under the string course so the soot at the top is untouched.
// Every size and tone is ASSUMED, read off R-wv1-b2 (never copied); no Network Rail data. No geometry, no draw: a day block on the
// gable wall's one material, after wave 53's; the night program takes the result through diffuseColor.
import type * as THREE from 'three';
import {WAVERLEY_W42_WALL} from './waverley-wall-w42.ts';
import {WAVERLEY_GABLE_FACE} from './waverley-station-textures.ts';

export const WAVERLEY_ARCADE_W54={
 head:[3.2,.3] as const,cornice:.6,arch:[.04,.3] as const,archFrom:1.4,foot:[1.5,.36] as const,footShare:[.35,1] as const,slow:3,mix:.7,edge:.18,
 buff:{floor:.19,share:.75,hue:.62,lift:1.06,fade:1.2},
} as const;

const f=(x:number)=>x.toFixed(4);
/** The day block, after wave 53's. Uses wave 35's w35Hash and w35Noise. */
export function arcadeW54Glsl():string{
 const A=WAVERLEY_W42_WALL,W=WAVERLEY_ARCADE_W54,B=W.buff,F=WAVERLEY_GABLE_FACE,o=A.half+A.chamfer;
 return `
// waverley-arcade-w54-begin (WAVERLEY_ARCADE_W54)
#ifdef USE_MAP
{
  vec3 w54N = ( vec4( normal, 0.0 ) * viewMatrix ).xyz;
  vec3 w54World = cameraPosition+transpose( mat3( viewMatrix ) )*( -vViewPosition );
  float w54Y = vMapUv.y*8.4;
  if ( w54N.x*${f(F.out[0])}+w54N.z*${f(F.out[1])} < 0.0 && w54Y < ${f(A.top+W.cornice)} ) {
  float w54P = w54World.x/${f(A.pitch)};
  float w54X = ( fract( w54P )-0.5 )*${f(A.across)};
  float w54D = abs( w54X );
  // the soot's share along the wall (0..1): each bay its own, blended into its neighbour's over \`edge\` of a bay either side of
  // the pilasters' pair (bays meet at whole multiples of the pitch), on a slower swell over a few bays
  float w54Bf = fract( w54P );
  float w54Lb = floor( w54P )-step( w54Bf, 0.5 );
  float w54Bh = mix( w35Hash( vec2( w54Lb, 54.0 ) ), w35Hash( vec2( w54Lb+1.0, 54.0 ) ), smoothstep( ${f(-W.edge)}, ${f(W.edge)}, w54Bf-step( 0.5, w54Bf ) ) );
  float w54V = clamp( ${f(W.mix)}*w54Bh+${f(1-W.mix)}*w35Noise( vec2( w54P/${f(W.slow)}, 541.0 ) ), 0.0, 1.0 );
  // the head band and the cornice's foot: sootier on some bays, cleaner on others
  float w54Hm = smoothstep( ${f(A.top-W.head[0])}, ${f(A.top-.2)}, w54Y )*( 1.0-smoothstep( ${f(A.top)}, ${f(A.top+W.cornice)}, w54Y ) );
  float w54S = 1.0-${f(W.head[1])}*( 2.0*w54V-1.0 )*w54Hm;
  // under each arch's head, in the recess
  float w54Open = step( w54D, ${f(A.half)} )*step( ${f(A.plinth[1])}, w54Y )*step( w54Y, ${f(A.spring)}+sqrt( max( ${f(A.half*A.half)}-w54X*w54X, 0.0 ) ) );
  w54S *= 1.0-mix( ${f(W.arch[0])}, ${f(W.arch[1])}, w54V )*w54Open*smoothstep( ${f(A.spring-W.archFrom)}, ${f(A.spring+A.half*.6)}, w54Y );
  // the pilasters' feet: the shafts, the pairs' gap and the plinth band under them, each pilaster its own share
  float w54Pil = floor( w54P+0.5 );
  float w54Fs = mix( ${f(W.footShare[0])}, ${f(W.footShare[1])}, w35Hash( vec2( w54Pil, 54.0 ) ) );
  w54S *= 1.0-${f(W.foot[1])}*w54Fs*step( ${f(o)}, w54D )*step( ${f(A.plinth[0])}, w54Y )*( 1.0-smoothstep( ${f(A.plinth[1])}, ${f(A.plinth[1]+W.foot[0])}, w54Y ) );
  // the mid-wall buff: the cool tail warmed along the stone's own hue, the wall paled, both faded out under the string course
  float w54Mid = 1.0-smoothstep( ${f(A.string[0]-B.fade)}, ${f(A.string[0])}, w54Y );
  float w54L = max( dot( diffuseColor.rgb, vec3( 0.2126, 0.7152, 0.0722 ) ), 1e-4 );
  float w54Def = ${f(B.share)}*max( ${f(B.floor)}-( diffuseColor.r-diffuseColor.b )/w54L, 0.0 )*w54L*w54Mid;
  diffuseColor.r += ${f(1-B.hue)}*w54Def;
  diffuseColor.b -= ${f(B.hue)}*w54Def;
  diffuseColor.rgb *= w54S*mix( 1.0, ${f(B.lift)}, w54Mid );
  }
}
#endif
// waverley-arcade-w54-end`;
}

/** Put the block after wave 53's (its own marks, so a helper outside the material's hook: tools/tests/three-squeeze.test.ts). */
export function arcadeW54Insert(text:string):string{
 return text.replace('// waverley-arcade-w53-end',()=>`// waverley-arcade-w53-end${arcadeW54Glsl()}`);
}
/** The gable wall's material, after addArcadeW53 (waverley-station.ts). */
export function addArcadeW54(material:THREE.MeshLambertMaterial):void{
 const before=material.onBeforeCompile,key=material.customProgramCacheKey();
 material.onBeforeCompile=(shader,renderer)=>{before.call(material,shader,renderer);shader.fragmentShader=arcadeW54Insert(shader.fragmentShader);};
 material.customProgramCacheKey=()=>key+'-waverley-arcade-w54';
}
