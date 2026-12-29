// Wave 50 Balmoral course soot that reads (F6, F1; both frontage baselines 9fbd9a3b and the W49 balmorsoot p2 score). Shader only: no
// triangle, no draw. Four parts:
//  1. wv-balmoral-east-end, the street fronts (x 300-940 y 380-640): W49's drip band read only under the first course. PROBE (this wave,
//     waverley-balmoral-w50.test.ts): the facade's v IS height over the street on every facade vertex, so W49's metres were right. The
//     cause was older: wave 7's weathering films (balmoralWeathering's wBands), wave 22's stains (BALMORAL_W22_FACADE.stain.bands) and
//     wave 28's hard-topped soffit shadows (BALMORAL_W28.soffit.courses) still sit at wave 7's storey courses, 12.0/15.6/19.2 m, though
//     wave 9 put the sill courses at 12.78/16.48/20.08 m (BALMORAL_SILL_COURSES). Under each upper course they drew a dark line and
//     ramp detached ~0.8 m below it (MEASURED on 9fbd9a3b at x 700/745: 0.21 -> 0.9 of the wall over ~12 px, ~12 px under the course);
//     under the balcony (8.2 m, in both lists) the soot sat at the course and read. Now, by day only (the night program keeps its
//     bytes), the three lists use the courses' own levels (one-line changes in waverley-frontage-balmoral.ts and -tone.ts).
//     Two internal passes that re-profiled the wash by a lift under each course (bc1, bc2) are withdrawn: they lifted the wrong rows.
//  2. The tower's shaft (its own day program): W49 gives it one flat soot (the square root of the walls' mean), so the sunlit shaft
//     (90/78/71) reads cleaner and greyer than the tongued body. The shaft takes the same profile under its own ledges (BALMORAL_W19_PAINT
//     .tower), normalised to mean 1 over the shaft, so its mean, and so its step to the clock stage (89/80/70, owner-held), is unchanged.
//  3. wv-waverley-bridge-mound, the sunlit Mound faces (x 20-530 y 230-420, MEASURED 148/131/111 at x 150-400 y 300-340): clean, even
//     cream against R-wv2-b's mottled, sooted stone. By day on the faces W49 leaves (south and west), a soft mottle (two octaves of smooth
//     value noise on cells about a half-bay wide and a storey tall, elongated down the wall as weathering runs) and a light drip band and
//     tongue under each course, heavier with height (R-wv2-b's upper storeys greyer), normalised to mean 1 over the face, so the
//     measured box holds its mean.
//  4. wv-waverley-steps at night (x 250-520 y 100-450): the hotel's rusticated skin down the Steps (STEPS_COLOURS.skin, its joint and
//     arris colours, only on that wall) read as dark-brown boarding with black joints. Night only (a program compiled only after dark):
//     the skin's light `night.stone` brighter and `night.desat` of the way to a buff, the joints' light raised to `night.joint` of the
//     stone's, so the courses read as lit ashlar with soft channels. The head pier (the same skin) keeps W49's graded spill.
// ASSUMED weights unless marked; tuned from the col-745 profile above (scratch model, 12.7 px/m at the east end).

import * as THREE from 'three';
import {rgb} from './materials.ts';
import {BALMORAL_W46_SURROUND} from './waverley-balmoral-w46.ts';
import {BALMORAL_W49_SOOT,hashW49} from './waverley-balmoral-w49.ts';
import {atMarkW46} from './waverley-frontnight-w46.ts';
import {STEPS_COLOURS} from './waverley-frontage-steps.ts';
import {STEPS_SPILL_W49} from './waverley-floodgrade-w49.ts';

const f=(v:number)=>v.toFixed(4);
const smooth=(t:number)=>{const x=Math.min(1,Math.max(0,t));return x*x*(3-2*x);};
const ss=(a:number,b:number,x:number)=>smooth((x-a)/(b-a));

export const BALMORAL_W50={
 tower:{at:[26.4,31.4,32.6,37.5,38.35] as readonly number[],from:25.5,top:38.4,/* wave 55: with the lowered corbel table (were 38.7, 39.55; 39.6) */band:.35,bandK:.28,tail:.3,fall:1.1},
 mound:{cell:[2.1,2.6] as const,amp:.42,octave:.5,band:.4,bandK:.3,tail:.3,fall:1.1,lenK:.9,rise:.6},
 night:{stone:1.6,desat:.45,joint:.62,buff:[1.25,0.97,0.68] as readonly number[]},
} as const;

const meanOf=(fn:(u:number,y:number)=>number,y0:number,y1:number,run=160)=>{let s=0,n=0;for(let u=.05;u<run;u+=.11)for(let y=y0+.05;y<y1;y+=.1){s+=fn(u,y);n++;}return s/n;};

/** The Mound faces' value noise (0..1, smooth bilinear) at cell coords. */
function vnoise(x:number,y:number,seed:number):number{
 const i=Math.floor(x),j=Math.floor(y),a=smooth(x-i),b=smooth(y-j),h=(p:number,q:number)=>hashW49(p+seed,q*1.37+seed*.11);
 return (h(i,j)*(1-a)+h(i+1,j)*a)*(1-b)+(h(i,j+1)*(1-a)+h(i+1,j+1)*a)*b;
}
/** The Mound faces' pattern before normalising: the mottle times the course soot (heavier with height). */
export function moundRawW50(u:number,y:number,top:number):number{
 const M=BALMORAL_W50.mound,S=BALMORAL_W49_SOOT.soot;
 const n=(vnoise(u/M.cell[0],y/M.cell[1],3.7)+M.octave*vnoise(u/(M.cell[0]*.45),y/(M.cell[1]*.45),8.3))/(1+M.octave);
 const mottle=1+M.amp*(n-.5);
 const c=Math.floor(u/S.cell),t=smooth(u/S.cell-c),str=hashW49(c,6.1)*(1-t)+hashW49(c+1,6.1)*t;
 let s=0,b=0;for(const a of S.at){const d=a-y;if(d<0)continue;s=Math.max(s,Math.exp(-d/M.fall)*Math.max(0,1-d/(M.lenK*3.6))**.5);
  if(d<=M.band)b=Math.max(b,1-ss(.55*M.band,M.band,d));}
 const h=1-M.rise+M.rise*Math.min(1,Math.max(0,y/top));
 return mottle*(1-M.tail*h*s*(.4+.6*str))*(1-M.bandK*h*b);
}
export function moundMeanW50(top:number):number{return meanOf((u,y)=>moundRawW50(u,y,top),0,top);}

const hs=(x:string,seed:number)=>`fract(sin((${x})*12.9898+${f(seed)}*78.233)*43758.5453)`;
const vn=(x:string,y:string,seed:number,p:string)=>{const h=(a:string,b:string)=>`fract(sin((${a}+${f(seed)})*12.9898+(${b}*1.37+${f(seed*.11)})*78.233)*43758.5453)`;return `
  vec2 ${p}C = vec2(${x},${y}); vec2 ${p}I = floor(${p}C); vec2 ${p}F = smoothstep(0.0,1.0,${p}C-${p}I);
  float ${p} = mix(mix(${h(`${p}I.x`,`${p}I.y`)},${h(`(${p}I.x+1.0)`,`${p}I.y`)},${p}F.x),mix(${h(`${p}I.x`,`(${p}I.y+1.0)`)},${h(`(${p}I.x+1.0)`,`(${p}I.y+1.0)`)},${p}F.x),${p}F.y);`;};

/** GLSL of the W49 tongue column (`p` prefix) on `u` (m): strength and length, as W49's. */
const columns=(p:string,u:string,seedS=5.3)=>{const S=BALMORAL_W49_SOOT.soot;return `
  float ${p}Cc = floor(${u}/${f(S.cell)});
  float ${p}Ct = smoothstep(0.0,1.0,${u}/${f(S.cell)}-${p}Cc);
  float ${p}Str = mix(${hs(`${p}Cc`,seedS)},${hs(`${p}Cc+1.0`,seedS)},${p}Ct);
  float ${p}Len = ${f(S.len[0])}+${f(S.len[1]-S.len[0])}*mix(${hs(`${p}Cc`,9.1)},${hs(`${p}Cc+1.0`,9.1)},${p}Ct);`;};
/** The day facade program's block, after balmoralSootW49: `gate` a GLSL float. Needs vMapUv, vNormal, viewMatrix, hemisphereLights,
 *  diffuseColor and fwidth. The Mound faces mottled and sooted (part 3). */
export function balmoralCourseW50(gate:string,o:{below:number;cornice:number;bay:number}):string{
 const S=BALMORAL_W49_SOOT.soot,M=BALMORAL_W50.mound,H=o.below+o.cornice,mm=moundMeanW50(o.cornice);
 return `
// balmoral-course-50-begin
#if NUM_HEMI_LIGHTS > 0
#ifdef USE_MAP
 {float cDay = smoothstep(0.3,0.45,dot(hemisphereLights[0].skyColor,vec3(0.2126,0.7152,0.0722)))*(${gate});
  vec3 cN = normalize((vec4(vNormal,0.0)*viewMatrix).xyz);
  float cWall = cDay*(1.0-smoothstep(0.02,0.1,abs(cN.y)));
  float cMound = cWall*(1.0-max(smoothstep(0.3,0.45,-cN.z),smoothstep(0.3,0.45,cN.x)))*max(smoothstep(0.45,0.8,cN.z),smoothstep(0.45,0.8,-cN.x));
  float cY = vMapUv.y*${f(H)}-${f(o.below)};
  float cX = (fract(vMapUv.x)-0.5)*${f(o.bay)};
  float cAx = abs(cX);
  float cU = vMapUv.x*${f(o.bay)};
  float cPx = max(fwidth(vMapUv.y)*${f(H)},0.001);
  float cNear = 1.0-smoothstep(${f(1/S.px[1])},${f(1/S.px[0])},cPx);
  float cOpen = 0.0;
  float cD = 0.0;${BALMORAL_W46_SURROUND.rows.map(([sill,hw,head,arched])=>`
  cD = max(cAx-${f(hw)},max(${f(sill)}-cY,cY-${f(head)}));${arched?`
  if(cY>${f(head-hw)})cD = max(length(vec2(cX,cY-${f(head-hw)}))-${f(hw)},${f(sill)}-cY);`:''}
  cOpen = max(cOpen,clamp(-cD/cPx+0.5,0.0,1.0));`).join('')}
  // part 3: the Mound faces' mottle and course soot, mean 1
  ${vn(`cU/${f(M.cell[0])}`,`cY/${f(M.cell[1])}`,3.7,'m1')}
  ${vn(`cU/${f(M.cell[0]*.45)}`,`cY/${f(M.cell[1]*.45)}`,8.3,'m2')}
  float mMot = 1.0+${f(M.amp)}*((m1+${f(M.octave)}*m2)/${f(1+M.octave)}-0.5);
  ${columns('n','cU',6.1)}
  float nS = 0.0;
  float nB = 0.0;
  float nd = 0.0;${S.at.map(a=>`
  nd = ${f(a)}-cY;
  nS = max(nS,step(0.0,nd)*exp(-nd/${f(M.fall)})*pow(max(0.0,1.0-nd/${f(M.lenK*3.6)}),0.5));
  nB = max(nB,step(0.0,nd)*step(nd,${f(M.band)})*(1.0-smoothstep(${f(.55*M.band)},${f(M.band)},nd)));`).join('')}
  float nH = ${f(1-M.rise)}+${f(M.rise)}*clamp(cY/${f(o.cornice)},0.0,1.0);
  float mK = mMot*(1.0-${f(M.tail)}*nH*nS*(0.4+0.6*nStr))*(1.0-${f(M.bandK)}*nH*nB)/${f(mm)};
  mK = mix(1.0,mK,cNear*step(0.0,cY)*(1.0-step(${f(o.cornice)},cY)));
  diffuseColor.rgb *= mix(1.0,mK,cMound*(1.0-cOpen));
 }
#endif
#endif
// balmoral-course-50-end`;
}

/** The tower's shaft pattern (part 2) at `u` m along a face and `y` m over P: under each ledge a drip band and a tongue (W49's columns),
 *  before normalising. */
export function towerRawW50(u:number,y:number):number{
 const T=BALMORAL_W50.tower,S=BALMORAL_W49_SOOT.soot,c=Math.floor(u/S.cell),t=smooth(u/S.cell-c);
 const str=hashW49(c,5.3)*(1-t)+hashW49(c+1,5.3)*t,len=S.len[0]+(S.len[1]-S.len[0])*(hashW49(c,9.1)*(1-t)+hashW49(c+1,9.1)*t);
 let s=0,b=0;for(const a of T.at){const d=a-y;if(d<0)continue;s=Math.max(s,Math.exp(-d/T.fall)*Math.max(0,1-d/len)**.5);
  if(d<=T.band)b=Math.max(b,1-ss(.5*T.band,T.band,d));}
 return (1-T.tail*s*(.4+.6*str))*(1-T.bandK*b);
}
export function towerMeanW50():number{const T=BALMORAL_W50.tower;return meanOf(towerRawW50,T.from,T.top,40);}

/** The tower's day program block, after balmoralTowerSootW49: `gate` a GLSL float, `P` the street level (world y). Needs vNormal,
 *  viewMatrix, hemisphereLights, cameraPosition, vViewPosition, diffuseColor and fwidth. The shaft only (the stage, crown, turrets and
 *  lantern over BALMORAL_W50.tower.top keep their bytes' output), at mean 1. */
export function balmoralShaftW50(gate:string,P:number):string{
 const T=BALMORAL_W50.tower,S=BALMORAL_W49_SOOT.soot,m=towerMeanW50();
 return `
// balmoral-shaft-50-begin
#if NUM_HEMI_LIGHTS > 0
 {float tDay = smoothstep(0.3,0.45,dot(hemisphereLights[0].skyColor,vec3(0.2126,0.7152,0.0722)))*(${gate});
  vec3 tN = normalize((vec4(vNormal,0.0)*viewMatrix).xyz);
  float tOn = tDay*(1.0-smoothstep(0.02,0.1,abs(tN.y)))*max(smoothstep(0.45,0.8,-tN.z),smoothstep(0.45,0.8,tN.x));
  vec3 tW = cameraPosition - vViewPosition*mat3(viewMatrix);
  float tY = tW.y-${f(P)};
  float tU = mix(tW.x,tW.z,step(0.5,tN.x));
  float tPx = max(fwidth(tY),0.001);
  float tNear = 1.0-smoothstep(${f(1/S.px[1])},${f(1/S.px[0])},tPx);
  ${columns('q','tU')}
  float qS = 0.0;
  float qB = 0.0;
  float qd = 0.0;${T.at.map(a=>`
  qd = ${f(a)}-tY;
  qS = max(qS,step(0.0,qd)*exp(-qd/${f(T.fall)})*pow(max(0.0,1.0-qd/qLen),0.5));
  qB = max(qB,step(0.0,qd)*step(qd,${f(T.band)})*(1.0-smoothstep(${f(.5*T.band)},${f(T.band)},qd)));`).join('')}
  float tK = mix(1.0,(1.0-${f(T.tail)}*qS*(0.4+0.6*qStr))*(1.0-${f(T.bandK)}*qB)/${f(m)},tNear*step(${f(T.from)},tY)*(1.0-step(${f(T.top)},tY)));
  diffuseColor.rgb *= mix(1.0,tK,tOn);
 }
#endif
// balmoral-shaft-50-end`;
}

/** Part 4, GLSL: the steps' hotel skin at night (before the outgoing light sums), by its vertex colours. */
export function stepsSkinNightW50():string{
 const N=BALMORAL_W50.night,lin=(c:number)=>rgb(c),L=(c:readonly number[])=>.2126*c[0]!+.7152*c[1]!+.0722*c[2]!;
 const H=STEPS_SPILL_W49,skin=lin(STEPS_COLOURS.skin),joint=lin(STEPS_COLOURS.skinJoint),arris=lin(STEPS_COLOURS.skinArris),bl=L(N.buff),buff=N.buff.map(v=>v/bl);
 const is=(c:readonly number[])=>`(1.0-step(0.002,length(vColor.rgb-vec3(${c.map(f).join(',')}))))`;
 return `
// steps-skin-night-50-begin
#ifdef USE_COLOR
{ float k50S = ${is(skin)}+${is(arris)};
  float k50J = ${is(joint)};
  // the head pier keeps W49's graded spill (STEPS_SPILL_W49): only down the run past it
  float k50R = 1.0-step(${f(H.x[0])},vStationLampWorld.x)*step(vStationLampWorld.x,${f(H.x[1])})*(1.0-smoothstep(${f(H.z[0])},${f(H.z[1])},vStationLampWorld.z));
  k50S *= k50R; k50J *= k50R;
  if (k50S+k50J > 0.0) {
    vec3 k50O = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + totalEmissiveRadiance;
    vec3 k50T = mix(k50O,dot(k50O,vec3(0.2126,0.7152,0.0722))*vec3(${buff.map(f).join(',')}),${f(N.desat)})*${f(N.stone)};
    k50T *= mix(1.0,${f(N.joint*L(skin)/L(joint))},k50J);
    totalEmissiveRadiance += k50T-k50O;
  }
}
#endif
// steps-skin-night-50-end`;
}

/** After dark only: wraps the steps wall's night program (one call from waverley-night.ts). */
export function nightW50Steps(scene:THREE.Object3D,hasNight:()=>boolean,nightPrograms:THREE.Material[],undo:(()=>void)[]):void{
 const m=(scene.getObjectByName('waverley-steps-wall') as THREE.Mesh|undefined)?.material as THREE.Material|undefined;
 if(!m||Array.isArray(m))return;
 const before=m.onBeforeCompile,key=m.customProgramCacheKey;
 m.onBeforeCompile=(shader,renderer)=>{before.call(m,shader,renderer);if(hasNight())shader.fragmentShader=atMarkW46(shader.fragmentShader,'vec3 outgoingLight',stepsSkinNightW50(),true);};
 m.customProgramCacheKey=()=>key.call(m)+(hasNight()?'-w50-skin':'');
 nightPrograms.push(m);m.needsUpdate=true;
 undo.push(()=>{m.onBeforeCompile=before;m.customProgramCacheKey=key;m.needsUpdate=true;});
}
