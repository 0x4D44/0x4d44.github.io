// Wave 53, S2 roof from below and S1 roof from above: the arcaded gable wall's coursing and grime. Station baselines b772c898 s1 and s2
// and the w52 arcade p1 score:
// - s2: "soft brown vertical streaks wash down the arcade panels (wv-roof-underside x 700-1270 y 180-450), heavier than the even grime
//   in b2": the vertical runs of waves 42-45 (w42's streaks, w43's ochre runs, w44's runs and drips, w45's broad streaks) are kept at
//   a third of their depth (`streakKeep`, `ochre.keep`, `runKeep`, `keep`, set in those waves' own constants), and an even sooting takes their place: the face darker toward its head (`soot`), the arch soffits
//   (`soffit`) and the string course (`string`), so the grime reads as an overall weathering, not drips.
// - w52 p1: "the courses read brick-scale (a course ~9 px on the near panel, 30 or more a panel; b2 about 20): raise the course height
//   about 1.5x, blocks about 2.5:1"; "per-block tone too even at +-3.5%: try +-7-8% with a slight hue shift"; "pilaster and plinth bands
//   carry no coursing (x 880-1280 y 330-400)": WAVERLEY_W42_WALL's courses .15 -> .225 m and blocks .26 + .04 -> .52 + .08 m (set
//   there, so waves 42, 45 and 52 lay them); here each block a further
//   +-`blockTone` and warm or grey by `hue`; the shafts and the pairs' gaps cut by the same bed joints (`shaftBed`) with a course tone
//   (`shaftTone`), and the plinth band by perpends every `plinthPerp` m.
// - s1: "the gable wall's new bed joints do not resolve at this view; in a 2x crop the wall is still a flat cream band"
//   (wv-roof-from-north-bridge x 370-720 y 385-620): that band is the wall's OUTER face (the frozen camera stands ~10 m outside the
//   wall's line, 8.6 m over its top, so the station face is never seen). On it: `outer.course` m courses (3-4 px there) with bed joints
//   and a tone each; the arch openings of the painted arcade a shaded reveal from the sill to the springing (wave 13 lifted that part to
//   stone, so only the heads showed: a comb) where a bay spans at least `outer.bay` px (fwidth along and across summed, so a true ~2-3 px); a shadow under the sill and springing courses.
//   The plain stone lifted `outer.lift` so the face's mean falls under ~5 luma.
// Pass 2 (w53 arcade2 p1 score: LAND; "no visible soot gradient toward the wall top ... darken the top 1.5-2 m and the cornice underside
// by about 15-20 luma relative to mid-wall", "block contrast too low: about +-10%, with occasional lighter blocks", "past x<900 the bays blur
// into a smooth band; the reveals and shafts need more darkening with distance"): the top `head[0]` m darker by up to `head[1]`, the
// cornice's foot by `cornice[1]` fading over `cornice[0]` m, the soffits `soffit` .14 -> .22, the even gradient `soot` .1 -> .06; blocks
// +-`blockTone` .055 -> .09 and `light[0]` of them `light[1]` lighter; from `far[0]` to `far[1]` m away the recesses `farOpen` and the
// pairs' gaps `farGap` darker and the shafts `farShaft` lighter; `lift` 1.005 -> 1.03 so the mid-wall holds. The outer face as pass 1.
// Every size and tone is ASSUMED, read off R-wv1-b2 and R-wv1-a2 (read in memory, never copied); no Network Rail data. No geometry, no
// draw: day blocks on the gable wall's one material; the night program takes the result through diffuseColor.
import type * as THREE from 'three';
import {w42RingOuter,WAVERLEY_W42_WALL} from './waverley-wall-w42.ts';
import {WAVERLEY_GABLE_FACE} from './waverley-station-textures.ts';
import {WAVERLEY_W12_ARCADE_INNER,WAVERLEY_W11_ARCADE_RELIEF} from './waverley-roof.ts';

export const WAVERLEY_ARCADE_W53={
 blockTone:.09,hue:{warm:[1.035,1,.93] as const,grey:[.975,1,1.04] as const},
 soot:.06,head:[2,.5] as const,cornice:[.6,.38] as const,soffit:.22,string:.16,light:[.07,.14] as const,far:[20,45] as const,farOpen:.22,farGap:.3,farShaft:.12,shaftBed:.2,shaftTone:.03,plinthPerp:.9,plinthJoint:.22,
 px:.9,fade:[3,6] as const,lift:1.03,
 outer:{course:.6,bed:.25,tone:.05,fade:[1.5,3] as const,bay:[2.5,4.5] as const,reveal:.74,jamb:.22,under:[.6,.35] as const,lift:1.08},
} as const;

const f=(x:number)=>x.toFixed(4),v3=(a:readonly number[])=>`vec3(${a.map(f).join(', ')})`;
/** The day block, after wave 52's. Uses wave 35's w35Hash and w35Noise. */
export function arcadeW53Glsl():string{
 const A=WAVERLEY_W42_WALL,W=WAVERLEY_ARCADE_W53,O=W.outer,F=WAVERLEY_GABLE_FACE,I=WAVERLEY_W12_ARCADE_INNER,R=WAVERLEY_W11_ARCADE_RELIEF,
  o=A.half+A.chamfer,s1=o+A.shaft,ro=w42RingOuter();
 const line=(d:string,w:string,fw:string)=>`clamp( ( ${w}*0.5+0.5*${fw}-${d} )/${fw}, 0.0, 1.0 )`;
 return `
// waverley-arcade-w53-begin (WAVERLEY_ARCADE_W53)
#ifdef USE_MAP
{
  vec3 w53N = ( vec4( normal, 0.0 ) * viewMatrix ).xyz;
  vec3 w53World = cameraPosition+transpose( mat3( viewMatrix ) )*( -vViewPosition );
  float w53Y = vMapUv.y*8.4;
  float w53U = vMapUv.x*3.0;
  float w53Fu = max( fwidth( w53U ), 1e-4 );
  float w53Fy = max( fwidth( w53Y ), 1e-4 );
  float w53Face = w53N.x*${f(F.out[0])}+w53N.z*${f(F.out[1])};
  if ( w53Face < 0.0 && w53Y >= ${f(A.top)} ) {
  // pass 2: the cornice's underside sooted, fading up its face
  diffuseColor.rgb *= 1.0-${f(W.cornice[1])}*( 1.0-smoothstep( ${f(A.top)}, ${f(A.top+W.cornice[0])}, w53Y ) );
  } else if ( w53Face < 0.0 ) {
  // the station face (wave 42's layout)
  float w53X = ( fract( w53World.x/${f(A.pitch)} )-0.5 )*${f(A.across)};
  float w53D = abs( w53X );
  float w53R = length( vec2( w53X, w53Y-${f(A.spring)} ) );
  float w53Over = step( ${f(A.spring)}, w53Y );
  float w53Up = step( ${f(A.plinth[1])}, w53Y );
  float w53Ash = mix( step( w53D, ${f(A.half)} )*w53Up+step( w53Y, ${f(A.plinth[0])} ),
    step( w53R, ${f(A.half)} )+step( ${f(ro)}, w53R )*( 1.0-step( ${f(A.string[0]-.02)}, w53Y )*step( w53Y, ${f(A.string[0]+A.string[1]+.02)} ) ), w53Over );
  float w53Open = mix( step( w53D, ${f(A.half)} ), step( w53R, ${f(A.half)} ), w53Over )*w53Up;
  float w53Shaft = step( ${f(o)}, w53D )*w53Up*( 1.0-w53Over )*step( w53Y, ${f(A.spring-A.capital)} );
  float w53Band = step( ${f(A.plinth[0])}, w53Y )*( 1.0-w53Up );
  // the courses as waves 42 and 52 now lay them
  float w53Lo = step( w53Y, ${f(A.plinth[0])} );
  float w53Cs = mix( ${f(A.course)}, ${f(A.plinthCourse)}, w53Lo );
  float w53Row = floor( w53Y/w53Cs )+50.0*w53Lo;
  float w53Len = ( ${f(A.block)}+${f(A.vary)}*w35Hash( vec2( w53Row, 13.0 ) ) )*mix( 1.0, ${f(A.plinthBlock)}, w53Lo );
  vec2 w53Id = vec2( floor( w53U/w53Len+w35Hash( vec2( w53Row, 11.0 ) ) ), w53Row );
  float w53See = smoothstep( ${f(W.fade[0])}, ${f(W.fade[1])}, w53Cs/w53Fy );
  // each block its own tone, some warmer and some greyer (the mean held: both terms centred)
  float w53Bt = 1.0+( ${f(W.blockTone*2)}*( w35Hash( w53Id+vec2( 53.0, 17.0 ) )-0.5 )+${f(W.light[1])}*step( ${f(1-W.light[0])}, w35Hash( w53Id+vec2( 53.0, 41.0 ) ) ) )*w53See*min( w53Ash, 1.0 );
  vec3 w53Hue = mix( vec3( 1.0 ), mix( ${v3(W.hue.warm)}, ${v3(W.hue.grey)}, w35Hash( w53Id+vec2( 53.0, 29.0 ) ) ), w53See*min( w53Ash, 1.0 ) );
  // the shafts and the pairs' gaps coursed: the same beds, a tone a course; the plinth band cut by perpends
  float w53Wy = max( 0.012, ${f(W.px)}*w53Fy );
  float w53Jy = min( fract( w53Y/w53Cs ), 1.0-fract( w53Y/w53Cs ) )*w53Cs;
  float w53Sb = w53Shaft*w53See*( ${f(W.shaftBed)}*${line('w53Jy','w53Wy','w53Fy')}-${f(W.shaftTone*2)}*( w35Hash( vec2( w53Row, floor( w53World.x/${f(A.pitch)} )+531.0 ) )-0.5 ) );
  float w53Wx = max( 0.012, ${f(W.px)}*w53Fu );
  float w53Pj = abs( fract( w53U/${f(W.plinthPerp)} )-0.5 )*${f(W.plinthPerp)};
  float w53Pb = w53Band*smoothstep( ${f(W.fade[0])}, ${f(W.fade[1])}, ${f(W.plinthPerp)}/w53Fu )*${f(W.plinthJoint)}*${line(`( ${f(W.plinthPerp/2)}-w53Pj )`,'w53Wx','w53Fu')};
  // the even sooting: darker toward the head, in the arch soffits, on and under the string course
  float w53Soot = 1.0-${f(W.soot)}*smoothstep( ${f(A.plinth[1])}, ${f(A.top)}, w53Y );
  w53Soot *= 1.0-${f(W.soffit)}*w53Open*smoothstep( ${f(A.spring-1.2)}, ${f(A.spring+A.half)}, w53Y );
  w53Soot *= 1.0-${f(W.string)}*step( ${f(A.string[0]-.25)}, w53Y )*step( w53Y, ${f(A.string[0]+A.string[1])} );
  // pass 2: the top metres under the cornice sooted heavily (R-wv1-b2's dark head band)
  w53Soot *= 1.0-${f(W.head[1])}*smoothstep( ${f(A.top-W.head[0])}, ${f(A.top-.2)}, w53Y );
  // pass 2: with distance the recesses and the pairs' gaps darker, so the far bays keep their rhythm against the pale shafts
  float w53Far = smoothstep( ${f(W.far[0])}, ${f(W.far[1])}, length( vViewPosition ) );
  float w53Gap = step( ${f(o+A.shaft)}, w53D )*w53Up*( 1.0-w53Over );
  w53Soot *= ( 1.0-w53Far*( ${f(W.farOpen)}*w53Open+${f(W.farGap)}*w53Gap ) )*( 1.0+${f(W.farShaft)}*w53Far*w53Shaft*( 1.0-w53Gap ) );
  diffuseColor.rgb *= ${f(W.lift)}*w53Soot*w53Bt*w53Hue*( 1.0-w53Sb )*( 1.0-w53Pb );
  } else if ( w53Face > 0.001 && abs( w53N.y ) < 0.5 && w53Y < ${f(R.cornice[0])} ) {
  // the outer face (seen from North Bridge, S1)
  float w53Ys = w53Y/${f(O.course)};
  float w53Js = min( fract( w53Ys ), 1.0-fract( w53Ys ) )*${f(O.course)};
  float w53Os = smoothstep( ${f(O.fade[0])}, ${f(O.fade[1])}, ${f(O.course)}/w53Fy );
  float w53Ow = max( 0.02, ${f(W.px)}*w53Fy );
  float w53Stone = smoothstep( 0.22, 0.34, dot( diffuseColor.rgb, vec3( 0.2126, 0.7152, 0.0722 ) ) );
  float w53Ot = ( 1.0-${f(O.bed)}*w53Os*w53Stone*${line('w53Js','w53Ow','w53Fy')} )*( 1.0+${f(O.tone*2)}*w53Os*( w35Hash( vec2( floor( w53Ys ), floor( w53U/9.0 )+53.0 ) )-0.5 ) );
  // the painted arch's opening, from the sill to its head, a shaded reveal where a bay spans enough pixels; its left jamb darkest
  float w53Ax = fract( vMapUv.x )*${f(I.bay)}-${f(I.centre)};
  float w53Head = ${f(I.spring)}+sqrt( max( ${f(I.half*I.half)}-w53Ax*w53Ax, 0.0 ) );
  float w53Bay = smoothstep( ${f(O.bay[0])}, ${f(O.bay[1])}, ${f(I.bay)}/w53Fu );
  float w53In = step( abs( w53Ax ), ${f(I.half)} )*step( ${f(I.sill)}, w53Y )*step( w53Y, w53Head )*w53Bay;
  w53Ot *= mix( 1.0, ${f(O.reveal)}*( 1.0-${f(O.jamb)}*( 1.0-smoothstep( 0.0, 0.5, w53Ax+${f(I.half)} ) ) ), w53In*w53Stone );
  // a shadow under the sill and the springing courses
  float w53Us = min( 1.0, ( 1.0-smoothstep( 0.0, ${f(O.under[0])}, ${f(R.sill[0])}-w53Y ) )*step( w53Y, ${f(R.sill[0])} )
    +( 1.0-smoothstep( 0.0, ${f(O.under[0])}, ${f(R.spring[0])}-w53Y ) )*step( w53Y, ${f(R.spring[0])} ) );
  diffuseColor.rgb *= ${f(O.lift)}*w53Ot*( 1.0-${f(O.under[1])}*w53Us );
  }
}
#endif
// waverley-arcade-w53-end`;
}

/** Put the block after wave 52's (its own marks, so a helper outside the material's hook: tools/tests/three-squeeze.test.ts). */
export function arcadeW53Insert(text:string):string{
 return text.replace('// waverley-arcade-w52-end',()=>`// waverley-arcade-w52-end${arcadeW53Glsl()}`);
}
/** The gable wall's material, after addArcadeW52 (waverley-station.ts). */
export function addArcadeW53(material:THREE.MeshLambertMaterial):void{
 const before=material.onBeforeCompile,key=material.customProgramCacheKey();
 material.onBeforeCompile=(shader,renderer)=>{before.call(material,shader,renderer);shader.fragmentShader=arcadeW53Insert(shader.fragmentShader);};
 material.customProgramCacheKey=()=>key+'-waverley-arcade-w53';
}
