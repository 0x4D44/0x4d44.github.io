// Wave 36 steps (F5, frontage baselines a0968d69 s1/s2, wv-waverley-steps against R-wv1-d2): light and material on the steps wall's
// own material ('waverley-steps-wall': the head landing's slabs, the hotel's face, the timber, the trees), by day only.
import type * as THREE from 'three';

/** Wave 36 (F5, both frontage scorers on a0968d69: "no sun dapple through the roof", wv-waverley-steps x 320-780 y 0-280 and the floor
 *  below; R-wv1-d2 shows the roof's steel striping the floor and the hotel's face with shadow): the sun's direct light on the steps
 *  wall's surfaces is cut where the canopy's members stand between them and the sun. A fragment is traced up along the sun to the
 *  canopy's eave line (its knots' heights, waverleySteps `canopy`), and there the transverse beams (`beam` m either side of every
 *  `bay` m from the strip's head: the knots' rafters and the mid-bay ties, 4 m knots), the pane bars across (`bar` m either side of
 *  every `pane` m) and the bars along the strip (`bar` either side of each of its `strips` strip edges) take `cut` of it, a pattern
 *  finer than `fine` pixels giving way to its mean share; the panes pass `pass` of it (R-wv1-d2's near slabs read in shade, MEASURED in
 *  memory about 0.6 of the hotel's lit stone; BASE's 0.72). Horizontal surfaces take it, and upright ones inside the strip (the trees),
 *  not the walls and doors at its edges. ASSUMED,
 *  sizes from the canopy's own (STEPS_ROOF, PANE; the beams' 0.22 m and 0.36 m depth widened by their shadow's slant). Day only. */
export const STEPS_DAPPLE={bay:2,beam:.26,pane:.5,bar:.035,strips:8,cut:[.62,.3] as const,pass:.85,fine:3} as const;
/** Wave 36 (F5 and F6, both scorers: "floor, stone and steel look like untextured plastic"; R-wv1-d2's dark slabs carry a soft sheen
 *  toward the far end of the landing, where the eye's ray grazes them): an up-facing dark surface under the canopy (the slabs and their
 *  joints, linear albedo under `dark`) reflects `gloss` of the sky's tone `sky` scaled by Schlick's grazing term (power `power`). ASSUMED. */
export const STEPS_SHEEN={gloss:.15,power:4,dark:.16,sky:[.62,.68,.74] as const} as const;

const f=(v:number)=>v.toFixed(4);
interface Frame {at(s:number,t:number):readonly [number,number];length:number;width(s:number):number}

/** The lit share of the sun at strip coordinates (a m down from the head, c m across from its west edge) on the canopy's plane, `fw`
 *  their screen footprint (fwidth). */
export function stepsDappleGlsl(w:number):string{
 const D=STEPS_DAPPLE;
 return `float w36Dapple(float a,float c,vec2 fw){
   float w36Beam=abs(fract(a/${f(D.bay)}+0.5)-0.5)*${f(D.bay)};
   float w36Pane=abs(fract(a/${f(D.pane)}+0.5)-0.5)*${f(D.pane)};
   float w36Strip=abs(fract((c-${f(.02*w)})/${f(.96*w/D.strips)}+0.5)-0.5)*${f(.96*w/D.strips)};
   float w36B=1.0-smoothstep(${f(D.beam)}-fw.x,${f(D.beam)}+fw.x,w36Beam);
   float w36Bp=1.0-smoothstep(${f(D.bar)}-fw.x,${f(D.bar)}+fw.x,w36Pane);
   float w36Bs=1.0-smoothstep(${f(D.bar)}-fw.y,${f(D.bar)}+fw.y,w36Strip);
   w36B=mix(w36B,${f(2*D.beam/D.bay)},smoothstep(${f(D.bay/(2*D.fine))},${f(D.bay/D.fine)},fw.x));
   w36Bp=mix(w36Bp,${f(2*D.bar/D.pane)},smoothstep(${f(D.pane/(2*D.fine))},${f(D.pane/D.fine)},fw.x));
   w36Bs=mix(w36Bs,${f(2*D.bar*D.strips/(.96*w))},smoothstep(${f(.96*w/D.strips/(2*D.fine))},${f(.96*w/D.strips/D.fine)},fw.y));
   return ${f(D.pass)}*(1.0-${f(D.cut[0])}*w36B)*(1.0-${f(D.cut[1])}*max(w36Bp,w36Bs));
}`;
}

/** The day GLSL, after lights_fragment_end: the strip's head `o`, its unit along `a` and across `c` (xz), its width `w` and length
 *  `len`, the canopy's eave heights at 4 m knots `roof`. */
export function stepsDayGlsl(o:readonly [number,number],a:readonly [number,number],c:readonly [number,number],w:number,len:number,roof:readonly number[]):string{
 const D=STEPS_DAPPLE,S=STEPS_SHEEN,n=roof.length;
 return `// steps-w36-light-begin (wave 36)
#if NUM_DIR_LIGHTS > 0
{vec3 w36P=cameraPosition-vViewPosition*mat3(viewMatrix);
 vec2 w36R=w36P.xz-vec2(${f(o[0])},${f(o[1])});
 float w36A0=dot(w36R,vec2(${f(a[0])},${f(a[1])})),w36T0=dot(w36R,vec2(${f(c[0])},${f(c[1])}))/${f(w)};
 if(w36A0>-1.0&&w36A0<${f(len+1)}&&w36T0>-0.05&&w36T0<1.05){
  float w36Roof[${n}]=float[${n}](${roof.map(f).join(',')});
  float w36K=clamp(w36A0/4.0,0.0,${f(n-1.0001)});int w36I=int(floor(w36K));
  float w36Y=mix(w36Roof[w36I],w36Roof[min(w36I+1,${n-1})],fract(w36K));
  vec3 w36L=normalize((vec4(directionalLights[0].direction,0.0)*viewMatrix).xyz);
  vec2 w36Q=w36P.xz+w36L.xz*max(w36Y-w36P.y,0.0)/max(w36L.y,0.1)-vec2(${f(o[0])},${f(o[1])});
  float w36A=dot(w36Q,vec2(${f(a[0])},${f(a[1])})),w36C=dot(w36Q,vec2(${f(c[0])},${f(c[1])}));
  float w36Lit=1.0;
  vec3 w36N=normalize((vec4(normal,0.0)*viewMatrix).xyz);
  if((w36N.y>0.5||w36T0>0.06&&w36T0<0.94)&&w36A>0.0&&w36A<${f(len)}&&w36C>${f(.02*w)}&&w36C<${f(.98*w)}&&w36L.y>0.0){
   w36Lit=w36Dapple(w36A,w36C,max(fwidth(vec2(w36A,w36C)),vec2(1e-4)));}
  reflectedLight.directDiffuse+=(w36Lit-1.0)*max(dot(normal,directionalLights[0].direction),0.0)*directionalLights[0].color*BRDF_Lambert(diffuseColor.rgb);
  if(w36N.y>0.9&&dot(diffuseColor.rgb,vec3(0.2126,0.7152,0.0722))<${f(S.dark)}){
   float w36G=pow(1.0-clamp(dot(normal,normalize(vViewPosition)),0.0,1.0),${f(S.power)});
   reflectedLight.indirectDiffuse+=${f(S.gloss)}*w36G*vec3(${S.sky.map(f).join(',')})*directionalLights[0].color;}}}
#endif
// steps-w36-light-end`;
}

/** Hook the day GLSL onto the steps wall's material after its own day hook (stepsSkinRelief); the night program is left as it was. */
export function stepsDayLight(material:THREE.Material,steps:{frame:Frame;canopy:readonly {s:number;y:number}[]},night:()=>boolean):void{
 const F=steps.frame,o=F.at(0,.5),e=F.at(F.length,.5),L=Math.hypot(e[0]-o[0],e[1]-o[1]),a:[number,number]=[(e[0]-o[0])/L,(e[1]-o[1])/L];
 const w0=F.at(0,0),w1=F.at(0,1),side=Math.sign((w1[0]-w0[0])*-a[1]+(w1[1]-w0[1])*a[0])||1,c:[number,number]=[-a[1]*side,a[0]*side];
 // the strip's head at t 0 (its west edge), so the across coordinate runs 0 to the width
 const head:[number,number]=[w0[0],w0[1]],roof=steps.canopy.map(k=>k.y),code=stepsDayGlsl(head,a,c,F.width(0),F.length,roof),dapple=stepsDappleGlsl(F.width(0));
 const before=material.onBeforeCompile,key=material.customProgramCacheKey;
 material.onBeforeCompile=(s,r)=>{before.call(material,s,r);if(night())return;
  s.fragmentShader=s.fragmentShader.replace('#include <common>',`#include <common>\n${dapple}`).replace('#include <lights_fragment_end>',`#include <lights_fragment_end>\n${code}`);};
 material.customProgramCacheKey=()=>key.call(material)+(night()?'':'+w36-light');
}
