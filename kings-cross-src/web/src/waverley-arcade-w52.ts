// Wave 52, S2 roof from below: the arcaded gable wall's coursing at native size. Station baseline 18d8ca11 s1: "the arcade panels are soft
// gradient smears with faint coursing (wv-roof-underside x 1000-1270 y 180-540); b2 shows clear ashlar courses".
// Wave 42's ashlar (waverley-wall-w42.ts) keeps its courses (.15 m) and blocks, but draws its joints at their true width (.7 cm beds,
// 1.3 cm perpends) at .07 shade, so under a pixel they darken a course by a percent or two: the coursing vanishes at 1280x800.
// R-wv1-b2 (read in memory, never copied): regular courses, the bed joints reading as thin darker lines, the perpends fainter, each block a
// shade off its neighbours; round each blind arch's head a ring of wedge voussoirs with radial joints.
// A day block after wave 45's, on wave 42's layout: the joints drawn at least `px` of a pixel wide (the beds `bed` darker, the perpends
// `perp`), shown only where a course spans `fade` [from, full] pixels or more, so at distance they fade out before they can alias into
// stripes; each block +-`block` in tone; `voussoirs` radial joints over the ring's semicircle (a keystone on the crown), each stone
// +-`stone`. The stone is lifted by the joints' expected share of the area, so the face's mean holds. Shafts, chamfers, the pairs' gap,
// the capitals, the plinth band and the string course are left as they are. The night program takes the result through diffuseColor.
// Every size and tone is ASSUMED, read off R-wv1-b2 (no Network Rail data). No geometry, no draw.
import type * as THREE from 'three';
import {w42RingOuter,WAVERLEY_W42_WALL} from './waverley-wall-w42.ts';
import {WAVERLEY_GABLE_FACE} from './waverley-station-textures.ts';

export const WAVERLEY_ARCADE_W52={px:.9,bedWidth:.012,perpWidth:.012,bed:.2,perp:.12,fade:[3,6] as const,block:.035,voussoirs:9,stone:.03} as const;

const f=(x:number)=>x.toFixed(4);
/** The day block, after wave 45's. Uses wave 35's w35Hash. */
export function arcadeW52Glsl():string{
 const A=WAVERLEY_W42_WALL,W=WAVERLEY_ARCADE_W52,F=WAVERLEY_GABLE_FACE,o=A.half+A.chamfer,ro=w42RingOuter(),step=Math.PI/W.voussoirs;
 const line=(d:string,w:string,fw:string)=>`clamp( ( ${w}*0.5+0.5*${fw}-${d} )/${fw}, 0.0, 1.0 )`;
 return `
// waverley-arcade-w52-begin (WAVERLEY_ARCADE_W52)
#ifdef USE_MAP
{
  vec3 w52N = ( vec4( normal, 0.0 ) * viewMatrix ).xyz;
  vec3 w52World = cameraPosition+transpose( mat3( viewMatrix ) )*( -vViewPosition );
  float w52Y = vMapUv.y*8.4;
  float w52U = vMapUv.x*3.0;
  float w52In = step( w52N.x*${f(F.out[0])}+w52N.z*${f(F.out[1])}, 0.0 )*( 1.0-step( ${f(A.top)}, w52Y ) );
  if ( w52In > 0.0 ) {
  float w52X = ( fract( w52World.x/${f(A.pitch)} )-0.5 )*${f(A.across)};
  float w52D = abs( w52X );
  float w52R = length( vec2( w52X, w52Y-${f(A.spring)} ) );
  float w52Fu = max( fwidth( w52U ), 1e-4 );
  float w52Fy = max( fwidth( w52Y ), 1e-4 );
  float w52Fr = max( w52Fu, w52Fy );
  float w52Over = step( ${f(A.spring)}, w52Y );
  // where plain ashlar shows: the recess (to its head), the spandrels and the wall over the string course, the plinth's courses
  float w52Ash = mix( step( w52D, ${f(A.half)} )*step( ${f(A.plinth[1])}, w52Y )+step( w52Y, ${f(A.plinth[0])} ),
    step( w52R, ${f(A.half)} )+step( ${f(ro)}, w52R )*( 1.0-step( ${f(A.string[0]-.02)}, w52Y )*step( w52Y, ${f(A.string[0]+A.string[1]+.02)} ) ), w52Over );
  float w52Ring = w52Over*step( ${f(o)}, w52R )*step( w52R, ${f(ro)} );
  // wave 42's courses and blocks
  float w52Lo = step( w52Y, ${f(A.plinth[0])} );
  float w52Cs = mix( ${f(A.course)}, ${f(A.plinthCourse)}, w52Lo );
  float w52Row = floor( w52Y/w52Cs )+50.0*w52Lo;
  float w52Len = ( ${f(A.block)}+${f(A.vary)}*w35Hash( vec2( w52Row, 13.0 ) ) )*mix( 1.0, ${f(A.plinthBlock)}, w52Lo );
  float w52B = w52U/w52Len+w35Hash( vec2( w52Row, 11.0 ) );
  vec2 w52Id = vec2( floor( w52B ), w52Row );
  // joints at least a pixel wide where a course spans enough pixels to hold them, gone before they could alias
  float w52See = smoothstep( ${f(W.fade[0])}, ${f(W.fade[1])}, w52Cs/w52Fy );
  float w52Wy = max( ${f(W.bedWidth)}, ${f(W.px)}*w52Fy );
  float w52Wx = max( ${f(W.perpWidth)}, ${f(W.px)}*w52Fu );
  float w52Jy = min( fract( w52Y/w52Cs ), 1.0-fract( w52Y/w52Cs ) )*w52Cs;
  float w52Jx = min( fract( w52B ), 1.0-fract( w52B ) )*w52Len;
  float w52SeeX = w52See*smoothstep( ${f(W.fade[0])}, ${f(W.fade[1])}, w52Len/w52Fu );
  float w52J = max( ${f(W.bed)}*w52See*${line('w52Jy','w52Wy','w52Fy')}, ${f(W.perp)}*w52SeeX*${line('w52Jx','w52Wx','w52Fu')} );
  float w52Lift = 1.0+${f(W.bed)}*w52See*min( w52Wy/w52Cs, 0.5 )+${f(W.perp)}*w52SeeX*min( w52Wx/w52Len, 0.5 );
  float w52T = w52Lift*( 1.0-w52J )*( 1.0+${f(W.block*2)}*( w35Hash( w52Id+vec2( 52.0, 9.0 ) )-0.5 )*w52See );
  // the ring: wedge voussoirs, radial joints over the semicircle, a keystone on the crown
  float w52Th = atan( w52X, max( w52Y-${f(A.spring)}, 1e-4 ) )/${f(step)}+0.5;
  float w52Arc = ${f(step)}*w52R;
  float w52Sv = smoothstep( ${f(W.fade[0])}, ${f(W.fade[1])}, w52Arc/w52Fr );
  float w52Wv = max( ${f(W.bedWidth)}, ${f(W.px)}*w52Fr );
  float w52Jv = min( fract( w52Th ), 1.0-fract( w52Th ) )*w52Arc;
  float w52V = ( 1.0+${f(W.bed)}*w52Sv*min( w52Wv/w52Arc, 0.5 ) )*( 1.0-${f(W.bed)}*w52Sv*${line('w52Jv','w52Wv','w52Fr')} )
    *( 1.0+${f(W.stone*2)}*( w35Hash( vec2( floor( w52Th ), floor( w52World.x/${f(A.pitch)} ) )+vec2( 52.0, 31.0 ) )-0.5 )*w52Sv );
  diffuseColor.rgb *= mix( 1.0, w52T, min( w52Ash, 1.0 ) )*mix( 1.0, w52V, w52Ring );
  }
}
#endif
// waverley-arcade-w52-end`;
}
/** Put the block after wave 45's (its own marks, so a helper outside the material's hook: tools/tests/three-squeeze.test.ts). */
export function arcadeW52Insert(text:string):string{
 return text.replace('// waverley-tray-w45-wall-end',()=>`// waverley-tray-w45-wall-end${arcadeW52Glsl()}`);
}
/** The gable wall's material, after addWallW45 (waverley-station.ts). */
export function addArcadeW52(material:THREE.MeshLambertMaterial):void{
 const before=material.onBeforeCompile,key=material.customProgramCacheKey();
 material.onBeforeCompile=(shader,renderer)=>{before.call(material,shader,renderer);shader.fragmentShader=arcadeW52Insert(shader.fragmentShader);};
 material.customProgramCacheKey=()=>key+'-waverley-arcade-w52';
}
