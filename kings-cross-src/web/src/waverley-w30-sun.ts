// Wave 30, station sunlight (station baselines 4a847bfc: S2 gap "light", both scorers, "the light is flat everywhere; b and b3 show hard
// striped shadows from the steel on the platforms and wall"; S3 s2 gap 1 "no roof shadow on the deck", wv-platform-5-west x 300-1100,
// y 450-800; S3 s1 gap 1 "the flag joints still read as a drawn grid near the camera", x 470-1110, y 500-760; S3 s2 gap 3 "the sunlit
// open island reads slightly lilac").
//
// The roof's steel is not a shadow-map caster (lighting.ts SHADOW_CASTERS is London's, and its map is too coarse for 0.12 m rafters), so
// the shadow is worked out in the surfaces' own shaders: from each lit point the sun's ray is followed up to the heights of the roof's
// members, and the point is in a member's shadow when the ray passes through that member's section. The members are the drawn ones, at
// their drawn places and sizes (waverley-station-structure.ts WAVERLEY_STRUCTURE, waverleyStationPlan; waverley-roof.ts
// WAVERLEY_ROOF_PROFILE), so the stripes line up with the girders overhead and move with the sun:
//  - the gutter girders, a lattice under every furrow (x = phase + k * pitch), 1.5 m deep;
//  - the platform girders, solid plate, column to column along each platform (the plan's spans and bridged spans, merged into lines);
//  - the rafters, one up each slope every 3 m in z, just under the glazing (so their shadow follows the roof's zigzag height).
// Only where the ray meets the roof's footprint (a coverage map of the roof less its hole, the bridges and the south ramp slot), so the
// open platforms keep their full sun. Day only: the night program never carries any of it (waverley-night.ts cuts the marked blocks),
// so its bytes are wave 29's. No triangles, no draws.
import * as THREE from 'three';
import type {Pt} from '../../core/geo.ts';
import type {WaverleyArea} from '../../core/waverley-data.ts';
import {underRoof,WAVERLEY_STRUCTURE,WAVERLEY_W27_ENDS,WAVERLEY_W8_GUIDE,type WaverleyStationPlan} from './waverley-station-structure.ts';
import {WAVERLEY_ROOF_PROFILE,WAVERLEY_ROOF_PURLINS} from './waverley-roof.ts';

/** The shadow's members and strengths.
 *  `gutter`: the gutter girders' plan half-width (m; the 0.3 m chords, WAVERLEY_STRUCTURE.chordWidth) and their section's bottom and top
 *  (WAVERLEY_STRUCTURE gutterGirderTop less its depth); `dark` the share of the sun a point in their shadow loses (a lattice lets some through).
 *  `plate`: the platform girders' (riveted plate, WAVERLEY_STRUCTURE platformGirderTop, Depth), solid, so darker.
 *  `rafter`: the rafters' plan half-width and depth (WAVERLEY_STRUCTURE rafterWidth, rafterDepth), their tops `drop` under the glazing.
 *  `purlin`: the purlins up each slope a metre apart (waverley-roof.ts WAVERLEY_ROOF_PURLINS, their size and gap there), slight, so their
 *  shadows are soft, fainter lines across the platforms between the girders' (pass 2: the pass-1 capture's stripes were sparse beside b's).
 *  `soft`: the shadow's edge, half-width (m): soft[0] plus soft[1] per metre from the member to the point (the sun's 0.53-degree disc,
 *  about 0.0093 m a metre, and the glass's own blur; ASSUMED). `far`: past this pixel footprint (m) the pattern gives way to its mean
 *  (`mean`), so it does not alias into moire at distance. `cover`: the coverage map's texel (m).
 *  `coper`: the shade's gain on the near-white coper (pass 3: the pass-2 capture's coper dipped 215 -> 201 where the deck beside it fell
 *  about 160 -> 117, MEASURED wv-platform-11-east x 830-1090, y 620-790; it sits on the tone curve's shoulder).
 *  The strengths are ASSUMED, set against R-wv1-b and R-wv1-b3 (shade about 0.75-0.85 of the lit flags in b; MEASURED in memory). */
export const WAVERLEY_W30_SUN={gutter:{half:.15,bottom:6.45,top:7.95,dark:.5},plate:{half:.15,bottom:6.55,top:7.70,dark:.62},
 rafter:{half:.06,depth:.3,drop:.03,dark:.55},purlin:{dark:.45},soft:[.03,.012] as const,far:[.18,.5] as const,mean:.9,cover:1,maxLines:64,coper:1.8} as const;
/** The paving's own two (addRoofSun with `paving`): `open`, linear factors on the flags where they are not under the roof (and not on the
 *  ends or the far west, which keep BASE's tone, WAVERLEY_W29_PLATFORMS), so the sunlit open island is neutral to a shade warm, not lilac:
 *  MEASURED on BASE 4a847bfc wv-north-bridge-side x 900-1100, y 650-780, 170,173,183 (blue 13 over red); R-wv1-b's sunlit flags 230,231,226
 *  and 177,180,173 (blue 4-5 under red); aimed at about 174,173,172. Pass 3: (1.05, 1, .875) rendered 173,173,176 (MEASURED, capture l2),
 *  the sky's blue on it more than reckoned; (1.07, 1, .83). `joint`: the joints' share of the sun (WAVERLEY_W29_PLATFORMS.joint.sun,
 *  which is what shows them in sun) kept to `keep` within near[0] m of the eye, back to all of it by near[1] m: faint near, as b2, unchanged
 *  far. ASSUMED, set from those numbers. */
export const WAVERLEY_W30_PAVING={open:[1.07,1,.83] as const,joint:{keep:.3,near:[6,20] as const}} as const;

/** The plan's platform girders (spans and bridged spans) chained into straight lines where one starts where the last ended and runs on
 *  within `turn` radians, so the shader loops over a few dozen lines, not a hundred spans. */
export function waverleyW30GirderLines(plan:Pick<WaverleyStationPlan,'spans'|'bridged'>,turn=.035):[Pt,Pt][]{
 const lines:[Pt,Pt][]=[...plan.spans,...plan.bridged].map(([a,b])=>[[a[0],a[1]],[b[0],b[1]]]);
 const same=(p:Pt,q:Pt)=>Math.hypot(p[0]-q[0],p[1]-q[1])<.05,ang=(a:Pt,b:Pt)=>Math.atan2(b[1]-a[1],b[0]-a[0]);
 for(let merged=true;merged;){
  merged=false;
  for(let i=0;i<lines.length&&!merged;i++)for(let j=0;j<lines.length&&!merged;j++){
   if(i===j)continue;let [a,b]=lines[i]!,[c,d]=lines[j]!;
   if(same(b,d))[c,d]=[d,c];if(same(a,c))[a,b]=[b,a];if(same(a,d)){[a,b]=[b,a];[c,d]=[d,c];}
   if(!same(b,c))continue;
   let t=Math.abs(ang(a,b)-ang(c,d));if(t>Math.PI)t=2*Math.PI-t;if(t>turn)continue;
   lines[i]=[a,d];lines.splice(j,1);merged=true;
  }
 }
 return lines;
}

export interface WaverleyW30Sun{cover:THREE.DataTexture;rect:THREE.Vector4;lines:THREE.Vector4[]}
/** The roof's coverage map (1 under the glazing, 0 outside it, its hole, the bridges' cutouts and the ramp slot), one texel a
 *  WAVERLEY_W30_SUN.cover metres, linearly filtered, and the girder lines. */
export function waverleyW30Sun(roof:Pick<WaverleyArea,'outer'|'holes'>&{rampSlot?:readonly Pt[]|null},cutouts:readonly (readonly Pt[])[],plan:Pick<WaverleyStationPlan,'spans'|'bridged'>):WaverleyW30Sun{
 const xs=roof.outer.map(p=>p[0]),zs=roof.outer.map(p=>p[1]),c=WAVERLEY_W30_SUN.cover,x0=Math.min(...xs)-2,z0=Math.min(...zs)-2;
 const w=Math.ceil((Math.max(...xs)+2-x0)/c),h=Math.ceil((Math.max(...zs)+2-z0)/c),data=new Uint8Array(w*h),cuts=[...cutouts,...(roof.rampSlot?[roof.rampSlot]:[])];
 for(let j=0;j<h;j++)for(let i=0;i<w;i++)data[j*w+i]=underRoof(roof,[x0+(i+.5)*c,z0+(j+.5)*c],0,cuts)?255:0;
 const cover=new THREE.DataTexture(data,w,h,THREE.RedFormat,THREE.UnsignedByteType);
 cover.minFilter=cover.magFilter=THREE.LinearFilter;cover.wrapS=cover.wrapT=THREE.ClampToEdgeWrapping;cover.generateMipmaps=false;cover.needsUpdate=true;cover.name='waverley-w30-roof-cover';
 const lines=waverleyW30GirderLines(plan).slice(0,WAVERLEY_W30_SUN.maxLines).map(([a,b])=>new THREE.Vector4(a[0],a[1],b[0],b[1]));
 return {cover,rect:new THREE.Vector4(x0,z0,1/(w*c),1/(h*c)),lines};
}

const f=(x:number)=>x.toFixed(4);
/** GLSL: `w30RoofSun(p, l)`, the share of the sun reaching world point `p` with `l` the world direction to the sun (l.y > 0). */
export function waverleyW30SunGlsl(lines:number):string{
 const S=WAVERLEY_W30_SUN,G=S.gutter,P=S.plate,R=S.rafter,RP=WAVERLEY_ROOF_PROFILE,PU=WAVERLEY_ROOF_PURLINS,half=RP.pitch/2;
 return `// waverley-w30-sun-functions-begin
uniform sampler2D uW30SunCover;
uniform vec4 uW30SunRect;
${lines?`uniform vec4 uW30SunLines[${lines}];`:''}
float w30SunBand(float s0, float s1, float halfWidth, float soft) {
 float d = max(min(s0, s1) - halfWidth, -max(s0, s1) - halfWidth);
 float w = soft + fwidth(d);
 return 1.0 - smoothstep(-w, w, d);
}
vec2 w30SunAt(vec3 p, vec3 l, float h) { return p.xz + l.xz * ((h - p.y) / l.y); }
float w30SunCover(vec2 q) {
 vec2 uv = (q - uW30SunRect.xy) * uW30SunRect.zw;
 float inside = step(0.0, uv.x) * step(uv.x, 1.0) * step(0.0, uv.y) * step(uv.y, 1.0);
 return inside * texture2D(uW30SunCover, uv).r;
}
float w30RoofSun(vec3 p, vec3 l) {
 float reach = (${f(G.top)} - p.y) / l.y;
 float soft = ${f(S.soft[0])} + ${f(S.soft[1])} * reach;
 // the gutter girders, under every furrow
 vec2 g0 = w30SunAt(p, l, ${f(G.bottom)});
 vec2 g1 = w30SunAt(p, l, ${f(G.top)});
 float gx = ${f(RP.phase)} + ${f(RP.pitch)} * floor((0.5 * (g0.x + g1.x) - ${f(RP.phase)}) / ${f(RP.pitch)} + 0.5);
 float occG = w30SunBand(g0.x - gx, g1.x - gx, ${f(G.half)}, soft);
 // the platform girders, column to column
 float occP = 0.0;
${lines?` vec2 p0 = w30SunAt(p, l, ${f(P.bottom)});
 vec2 p1 = w30SunAt(p, l, ${f(P.top)});
 for (int i = 0; i < ${lines}; i++) {
  vec4 e = uW30SunLines[i];
  vec2 ab = e.zw - e.xy;
  float len = max(length(ab), 1e-4);
  vec2 dir = ab / len;
  vec2 nrm = vec2(-dir.y, dir.x);
  float t = dot(0.5 * (p0 + p1) - e.xy, dir);
  float along = smoothstep(-0.2, 0.2, t) * (1.0 - smoothstep(len - 0.2, len + 0.2, t));
  occP = max(occP, along * w30SunBand(dot(p0 - e.xy, nrm), dot(p1 - e.xy, nrm), ${f(P.half)}, soft));
 }
`:''} // the rafters, every ${WAVERLEY_STRUCTURE.purlinSpacing} m, under the glazing's zigzag (WAVERLEY_ROOF_PROFILE)
 vec2 r = w30SunAt(p, l, ${f(RP.gutter+RP.rise/2)});
 float rt = mod(r.x - ${f(RP.phase)}, ${f(RP.pitch)});
 float rh = ${f(RP.gutter)} + ${f(RP.rise)} * (1.0 - abs(rt - ${f(half)}) / ${f(half)}) - ${f(R.drop+R.depth/2)};
 vec2 r0 = w30SunAt(p, l, rh - ${f(R.depth/2)});
 vec2 r1 = w30SunAt(p, l, rh + ${f(R.depth/2)});
 float rz = ${f(WAVERLEY_STRUCTURE.purlinSpacing)} * floor(0.5 * (r0.y + r1.y) / ${f(WAVERLEY_STRUCTURE.purlinSpacing)} + 0.5);
 float occR = w30SunBand(r0.y - rz, r1.y - rz, ${f(R.half)}, soft);
 // the purlins, along the slopes every ${f(RP.pitch/2/PU.perSlope)} m
 float ph = rh + ${f(R.drop+R.depth/2-PU.gap-PU.depth/2)};
 vec2 u0 = w30SunAt(p, l, ph - ${f(PU.depth/2)});
 vec2 u1 = w30SunAt(p, l, ph + ${f(PU.depth/2)});
 float ux = ${f(RP.phase)} + ${f(RP.pitch/2/PU.perSlope)} * floor((0.5 * (u0.x + u1.x) - ${f(RP.phase)}) / ${f(RP.pitch/2/PU.perSlope)} + 0.5);
 float occU = w30SunBand(u0.x - ux, u1.x - ux, ${f(PU.width/2)}, soft);
 float lit = (1.0 - ${f(G.dark)} * occG) * (1.0 - ${f(P.dark)} * occP) * (1.0 - ${f(R.dark)} * occR) * (1.0 - ${f(S.purlin.dark)} * occU);
 lit = mix(lit, ${f(S.mean)}, smoothstep(${f(S.far[0])}, ${f(S.far[1])}, length(fwidth(p))));
 return mix(1.0, lit, w30SunCover(w30SunAt(p, l, ${f(RP.gutter)})) * step(p.y, ${f(P.bottom-.3)}));
}
// waverley-w30-sun-functions-end`;
}
/** GLSL after lights_fragment_end: the brightest directional light (the sun by day) taken as the key, its direct light shaded; `gain`
 *  scales the shade (a pale surface high on the tone curve's shoulder shows a given loss of light less: WAVERLEY_W30_SUN.coper). */
export const waverleyW30SunApply=(gain=1)=>`// waverley-w30-sun-apply-begin
#if NUM_DIR_LIGHTS > 0
{
 vec3 w30Key = vec3(0.0);
 float w30KeyLevel = 0.0;
 for (int i = 0; i < NUM_DIR_LIGHTS; i++) {
  float k = dot(directionalLights[i].color, vec3(0.2126, 0.7152, 0.0722));
  if (k > w30KeyLevel) { w30KeyLevel = k; w30Key = directionalLights[i].direction; }
 }
 vec3 w30L = normalize((vec4(w30Key, 0.0) * viewMatrix).xyz);
 vec3 w30P = cameraPosition - vViewPosition * mat3(viewMatrix);
 float w30Sun = ${gain===1?'':`max(0.0, 1.0 - ${f(gain)} * (1.0 - `}w30RoofSun(w30P, vec3(w30L.x, max(w30L.y, 0.08), w30L.z))${gain===1?'':'))'};
 reflectedLight.directDiffuse *= mix(1.0, w30Sun, step(0.08, w30L.y));
}
#endif
// waverley-w30-sun-apply-end`;

/** Mark of the day-only blocks: waverley-night.ts cuts every one of them from the night program. */
export const WAVERLEY_W30_DAY_BLOCK=/\/\/ waverley-w30-([a-z-]+)-begin[\s\S]*?\/\/ waverley-w30-\1-end\n?/g;

/** GLSL at the end of the paving's flag wear (addFlagWear): WAVERLEY_W30_PAVING. */
export const WAVERLEY_W30_PAVING_GLSL=`// waverley-w30-paving-begin
{
 vec3 w30Pv = cameraPosition - vViewPosition * mat3(viewMatrix);
 float w30Open = 1.0 - w30SunCover(w30Pv.xz);
 diffuseColor.rgb *= mix(vec3(1.0), vec3(${WAVERLEY_W30_PAVING.open.map(f).join(', ')}), w30Open * waverleyW29Tone);
 waverleyW29JointSun *= mix(${f(WAVERLEY_W30_PAVING.joint.keep)}, 1.0, smoothstep(${f(WAVERLEY_W30_PAVING.joint.near[0])}, ${f(WAVERLEY_W30_PAVING.joint.near[1])}, length(vViewPosition)));
}
// waverley-w30-paving-end
`;
/** GLSL after the guidance strip's map (addRoofSun with `guide`): its band (u past the soffits' white texel) takes the open paving's
 *  tone too (pass 4: capture l3's warmed island left the strip a blue-grey line on it, wv-north-bridge-side), east of the far west the
 *  paving keeps BASE's tone on (WAVERLEY_W27_ENDS.far.west). */
export const WAVERLEY_W30_GUIDE_GLSL=`// waverley-w30-guide-begin
#ifdef USE_MAP
if (vMapUv.x > ${(1.5/(WAVERLEY_W8_GUIDE.stripes+2)).toFixed(4)}) {
 vec3 w30Pg = cameraPosition - vViewPosition * mat3(viewMatrix);
 float w30OpenG = (1.0 - w30SunCover(w30Pg.xz)) * (1.0 - smoothstep(${f(WAVERLEY_W27_ENDS.far.west[0])}, ${f(WAVERLEY_W27_ENDS.far.west[1])}, w30Pg.x));
 diffuseColor.rgb *= mix(vec3(1.0), vec3(${WAVERLEY_W30_PAVING.open.map(f).join(', ')}), w30OpenG);
}
#endif
// waverley-w30-guide-end
`;
/** Shade `material`'s direct light under the roof's steel (WAVERLEY_W30_SUN); with `paving` (after addFlagWear) also WAVERLEY_W30_PAVING.
 *  Day program only (see the header). */
export function addRoofSun(material:THREE.MeshLambertMaterial,sun:WaverleyW30Sun,paving=false,gain=1,guide=false):void{
 const before=material.onBeforeCompile,key=material.customProgramCacheKey();
 material.onBeforeCompile=(shader,renderer)=>{
  before.call(material,shader,renderer);
  shader.uniforms.uW30SunCover={value:sun.cover};shader.uniforms.uW30SunRect={value:sun.rect};
  if(sun.lines.length)shader.uniforms.uW30SunLines={value:sun.lines};
  shader.fragmentShader=shader.fragmentShader.replace('#include <common>',`#include <common>\n${waverleyW30SunGlsl(sun.lines.length)}`)
   .replace('#include <lights_fragment_end>',`#include <lights_fragment_end>\n${waverleyW30SunApply(gain)}`);
  if(guide)shader.fragmentShader=shader.fragmentShader.replace('#include <map_fragment>',`#include <map_fragment>\n${WAVERLEY_W30_GUIDE_GLSL}`);
  if(paving)shader.fragmentShader=shader.fragmentShader.replace('// waverley-flag-wear-end',`${WAVERLEY_W30_PAVING_GLSL}// waverley-flag-wear-end`);
 };
 material.customProgramCacheKey=()=>key+'+waverley-w30-sun'+(paving?'-paving':'')+(gain===1?'':`-${gain}`)+(guide?'-guide':'');
 material.userData.w30RoofSun=true;
}
