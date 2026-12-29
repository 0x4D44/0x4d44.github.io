// Waverley wave 55 "nightblue" (frontage and station baselines b6eca342 s1/s2, night lists; no night photos, judged for plausibility): surfaces
// beside lit lamps that took only the moon and sky light read as flat saturated blue: the Steps' escalator glass, handrail and shop fascia
// (wv-waverley-steps x 305-760 y 335-500), the mall arcade and tent (wv-waverley-bridge-mound x 100-425 y 368-425), the ramp wall
// (wv-roof-underside x 0-320 y 455-545), the central block and concourse shops (wv-platform-11-east x 0-500 y 415-525), the footbridge's
// ironwork, and the south wall beyond the west shed (wv-footbridge-p11). Night programs only: no day shader text, triangles or draws.
import * as THREE from 'three';
import {atMarkW46} from './waverley-frontnight-w46.ts';

const f=(x:number)=>x.toFixed(4),v3=(a:readonly number[])=>`vec3(${a.map(f).join(', ')})`;
type V3=readonly [number,number,number];

/** The lamps' hue at luminance 1 (sRGB primaries, ASSUMED warm white), and the hue the moon and sky light is taken to beside them. `grey`:
 *  the paint's own colour goes this far to grey in that light (pass 2, own capture nightblue1: the ashlar read as saturated ochre).
 *  `roof`: above the shed's glass (from 7 to 9.5 m, world y) only this share of the change is made, since no platform lamp reaches there. ASSUMED. */
export const W55_HUE={lamp:[1.25,.96,.66] as V3,air:[1.1,.985,.85] as V3,grey:.45,roof:.5} as const;
/** One rule per place. `box` (world m) bounds it, eased over `ease` m in x and 1 m in y and z. Inside, the moon and sky light keeps its luminance times `keep` but
 *  takes W55_HUE.air. Lamp light is added, as a share of the paint: `gain` at height `foot` and under it, falling by e over `fall` m up to
 *  `low` of itself, and dipping by `dip` between lamps `pitch` m apart along the station's axis. ASSUMED, set from captures. */
export interface NightBlueRule{box:readonly [V3,V3];ease:number;keep:number;gain:number;foot:number;fall:number;low:number;dip:number;pitch:number;top?:number;not?:readonly [V3,V3]}
const wall={ease:1,keep:1,gain:.05,foot:1,fall:2.6,low:.15,dip:.45,pitch:9} as const;
const STATION:NightBlueRule['box']=[[-120,-3,-130],[330,14,80]];
const STEPS:NightBlueRule['box']=[[13,-2,-130],[42,18,-55]],MALL:NightBlueRule['box']=[[-93,-3,-130],[24,20.5,-34]];
// pass 3 (station scorer p1): both boxes now hold whole surfaces, the mall's roof terrace (z -112 to -51) and the wall at the Steps' head (to z -127.8);
// pass 2's edges cut across them. The terrace takes the hue only (`top`: no spill from this height, m, up), and the mall's spill stays out of the Steps' box.
const steps={box:STEPS,ease:.5,keep:1,gain:.018,foot:20,fall:1,low:1,dip:0,pitch:4} as const;
const mall={box:MALL,ease:.5,keep:1,gain:.05,foot:12,fall:2.2,low:.35,dip:.4,pitch:7,top:15.9,not:STEPS} as const;
export const W55_RULES:Readonly<Record<string,readonly NightBlueRule[]>>={
 'waverley-steps-canopy':[{...steps,keep:.5,gain:.03}],
 'waverley-steps-wall':[steps,mall],
 'waverley-frontage-structure':[{...steps,gain:0},mall],
 'waverley-ramp-walls':[{...wall,box:STATION}],
 'waverley-central-block':[{...wall,box:STATION}],
 'waverley-concourse-units':[{...wall,box:STATION}],
 'waverley-concourse-balustrade':[{...wall,box:STATION,gain:.03}],
 'waverley-concourse-carving':[{...wall,box:STATION}],
 'waverley-building-ashlar':[{...wall,box:[[187,-3,36],[200,14,43]],ease:.5}], // the one building between two stretches of the south wall
 'waverley-south-wall':[{...wall,box:[[135,-3,20],[255,14,80]],ease:25}], // fades out by x 255, before the navy buildings that carry on its line; its paving is left alone (from wv-overview it read as a cut patch)
 'waverley-footbridge-soffit':[{...wall,box:STATION,gain:0}],
};
/** The footbridge ironwork: the same change of the moon's hue, and light round each deck lamp (`peak` exp(-d^2 / 2 sigma^2), d m from the nearest along
 *  the span and in height) over `floor` (pass 2: floor .045 to .006, the girder had read as one flat cream). ASSUMED. */
export const W55_IRON={floor:.006,peak:.16,sigma:1.1} as const;

const AIR=`vec3 w55Paint = mix( diffuseColor.rgb, vec3( dot( diffuseColor.rgb, w55Y ) ), ${f(W55_HUE.grey)} );
 vec3 w55Hue = w55Paint / max( dot( w55Paint * ${v3(W55_HUE.air)}, w55Y ), 0.0001 ) * ${v3(W55_HUE.air)};`;
const ROOF=`mix( 1.0, ${f(W55_HUE.roof)}, smoothstep( 7.0, 9.5, w55W.y ) )`;
const swap=(keep:number)=>['direct','indirect'].map(k=>` reflectedLight.${k}Diffuse = mix( reflectedLight.${k}Diffuse, ${f(keep)} * dot( reflectedLight.${k}Diffuse, w55Y ) * w55Hue, w55On );`).join('\n');
const head=` vec3 w55W = cameraPosition - vViewPosition * mat3( viewMatrix );
 vec3 w55Y = vec3( 0.2126, 0.7152, 0.0722 );
 ${AIR}`;
export function w55RuleGlsl(rules:readonly NightBlueRule[]):string{
 return `// waverley-w55-nightblue-begin (W55_RULES)
{
${head}
 float w55On;
${rules.map(r=>{const inside=([a,b]:readonly [V3,V3],ease:number)=>(['x','y','z'] as const).map((c,i)=>{const e=f(i?1:ease);return `smoothstep( ${f(a[i]!)}, ${f(a[i]!)} + ${e}, w55W.${c} ) * ( 1.0 - smoothstep( ${f(b[i]!)} - ${e}, ${f(b[i]!)}, w55W.${c} ) )`;}).join(' * ');
  return ` w55On = uW55Level * ${inside(r.box,r.ease)}${r.box===STATION?` * ${ROOF}`:''};
${swap(r.keep)}
 totalEmissiveRadiance += w55On * ${f(r.gain)}${r.top?` * ( 1.0 - smoothstep( ${f(r.top-.4)}, ${f(r.top)}, w55W.y ) )`:''}${r.not?` * ( 1.0 - ${inside(r.not,r.ease)} )`:''} * mix( ${f(r.low)}, 1.0, exp( -max( w55W.y - ${f(r.foot)}, 0.0 ) / ${f(r.fall)} ) )
  * ( 1.0 - ${f(r.dip)} * ( 0.5 - 0.5 * cos( 6.283185 * ( 0.957 * w55W.x - 0.29 * w55W.z ) / ${f(r.pitch)} ) ) ) * ${v3(W55_HUE.lamp)} * w55Paint;`;}).join('\n')}
}
// waverley-w55-nightblue-end`;
}
/** A run of evenly spaced lamps: one lamp's place, the unit direction along the span, and their pitch. */
export interface LampRun{at:V3;dir:readonly [number,number];pitch:number}
export function w55IronGlsl(run:LampRun|null):string{
 const I=W55_IRON;
 return `// waverley-w55-nightblue-begin (W55_IRON)
{
${head}
 float w55On = uW55Level * ${ROOF};
${swap(1)}
 float w55Lamp = 0.0;
${run?` vec2 w55D = w55W.xz - vec2( ${f(run.at[0])}, ${f(run.at[2])} );
 float w55S = dot( w55D, vec2( ${run.dir.map(f).join(', ')} ) );
 float w55T = dot( w55D, vec2( ${f(-run.dir[1])}, ${f(run.dir[0])} ) );
 w55S = ( fract( w55S / ${f(run.pitch)} + 0.5 ) - 0.5 ) * ${f(run.pitch)};
 w55Lamp = exp( -( w55S * w55S + pow( w55W.y - ${f(run.at[1])}, 2.0 ) ) / ${f(2*I.sigma*I.sigma)} ) * ( 1.0 - smoothstep( 4.0, 6.0, abs( w55T ) ) );`:''}
 totalEmissiveRadiance += w55On * ( ${f(I.floor)} + ${f(I.peak)} * w55Lamp ) * ${v3(W55_HUE.lamp)} * w55Paint;
}
// waverley-w55-nightblue-end`;
}
/** The main bridge's lamps over the platforms, from the plan: the lamp nearest `near` and the direction to its neighbours on that side. */
export function w55MainRun(lamps:readonly (readonly number[])[],near:readonly [number,number]=[81,12]):LampRun|null{
 const by=(x:number,z:number,skip=-1)=>lamps.reduce((b,l,i)=>i!==skip&&(b<0||Math.hypot(l[0]!-x,l[2]!-z)<Math.hypot(lamps[b]![0]!-x,lamps[b]![2]!-z))?i:b,-1);
 const i=by(near[0],near[1]);if(i<0)return null;
 const a=lamps[i]!,b=lamps[by(a[0]!+.275*5.1,a[2]!+.961*5.1,i)];if(!b)return null;
 const dx=b[0]!-a[0]!,dz=b[2]!-a[2]!,pitch=Math.hypot(dx,dz);
 return pitch>4&&pitch<6?{at:[a[0]!,a[1]!,a[2]!],dir:[dx/pitch,dz/pitch],pitch}:null;
}

/** Wave 55's night programs (one call from waverley-night.ts, last): each named mesh's rules land before its outgoing light, after dark only. */
export function nightW55Blue(scene:THREE.Object3D,level:{value:number},hasNight:()=>boolean,nightPrograms:THREE.Material[],undo:(()=>void)[]):void{
 const hook=(name:string,code:string)=>{
  const m=(scene.getObjectByName(name) as THREE.Mesh|undefined)?.material as THREE.Material|undefined;
  if(!m||Array.isArray(m))return;
  const before=m.onBeforeCompile,key=m.customProgramCacheKey;
  m.onBeforeCompile=(shader,renderer)=>{before.call(m,shader,renderer);if(!hasNight())return;
   shader.uniforms.uW55Level=level;
   shader.fragmentShader=atMarkW46(atMarkW46(shader.fragmentShader,'#include <common>','uniform float uW55Level;'),'vec3 outgoingLight',code,true);};
  m.customProgramCacheKey=()=>(hasNight()?`w55-blue-${name}-`:'')+key.call(m);
  nightPrograms.push(m);m.needsUpdate=true;
  undo.push(()=>{m.onBeforeCompile=before;m.customProgramCacheKey=key;m.needsUpdate=true;});
 };
 for(const [name,rules] of Object.entries(W55_RULES))hook(name,w55RuleGlsl(rules));
 const plan=scene.getObjectByName('waverley-footbridges')?.userData.footbridges as {deckLamps:number[][]}|undefined;
 hook('waverley-footbridge-ironwork',w55IronGlsl(w55MainRun(plan?.deckLamps??[])));
}
