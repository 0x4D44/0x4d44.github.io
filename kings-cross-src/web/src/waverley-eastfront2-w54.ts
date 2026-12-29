// Wave 54 the soot under the Balmoral's main cornice on the Mound faces (F6, F3; the 540e195d frontage s2 baseline's near-flaw, "a smudgy
// soot patch", wv-waverley-bridge-mound x 230-260 y 215-235). MEASURED on 540e195d: near-black streaks (12/12/13) at x 192-252 y 227-230
// and x 326-386 y 225-228; by a ray from the frozen camera they are the facade's own wall at `strip` m over the street, on the tile's dark
// texel under the top course, darkened again by W52's cornice band and W53's bays.
// Pass 2 (the p1 HOLD): the east front's red tint is gone, the street fronts are W53's again; the lifted streak read as "a flat painted
// band", one even tone, a straight lower edge, square ends, near-black stubs on the bays' north-west cheeks. Now a brown soot in uneven
// vertical streaks whose tails run `fade` m (about 4-8 px there) down the wall, the cheeks included, the sunlit cheek nearer the shaded front.
// Shader only: no triangle, no draw. By day only (the day facade program; the night programs keep their bytes), after W53.
// Weights ASSUMED, tuned from captures.

const f=(v:number)=>v.toFixed(4);

export const EASTFRONT2_W54={
 /** m under the cornice where the lift starts and where it is full (over the streak and up to the cornice) */
 band:[2.7,2.2] as const,
 /** m under the cornice where the texel gate (which keeps the glass out) comes off: the streak's own texel is as dark as glass */
 top:[2.4,2.15] as const,
 /** texel over the walling's luma: under glass[0]..glass[1] the glass and reveals, untouched below `top` */
 glass:[.55,.75] as const,
 /** the soot's tone (x the walling's linear luma), the lift over it, and its share on the faces turned to the sun */
 floor:{k:.5,lift:1.15,sun:.55},
 /** the streaks: cells (m) of the fine and broad noise, the floor's range across them, m a pixel over which they fade to their mean */
 streak:{cell:[.5,1.4] as const,range:[.5,1.25] as const,px:[.2,.45] as const},
 /** the tails: from `at` m under the cornice, fade[0]..fade[1] m long by streak, `w` of the way to the soot's tone */
 tail:{at:2.25,fade:[.45,1.1] as const,w:.7},
 /** a brown soot (normalised to luma 1) */
 tint:[1.34,.95,.58] as const,
} as const;

const norm=(t:readonly number[])=>t.map(v=>v/(.2126*t[0]!+.7152*t[1]!+.0722*t[2]!));

/** The block, for the day facade program after W53's: `stone` the walling texel's linear luma, `P` the hotel's street level (m),
 *  `cornice` m over it, `bay` m a bay, `tag` its marker. Needs vMapUv/sampledDiffuseColor (USE_MAP), vNormal, vViewPosition,
 *  viewMatrix, cameraPosition, hemisphereLights, diffuseColor and fwidth. */
export function eastFront2W54(gate:string,stone:number,P:number,cornice:number,bay:number,tag='balmoral-eastfront2-54'):string{
 const E=EASTFRONT2_W54,S=E.streak,Y='vec3(0.2126,0.7152,0.0722)';
 const hash=(x:string)=>`fract(sin((${x})*12.9898+7.31)*43758.5453)`;
 const noise=(cell:number,o:number)=>{const u=`(fU/${f(cell)}+${f(o)})`;return `mix(${hash(`floor(${u})`)},${hash(`floor(${u})+1.0`)},smoothstep(0.0,1.0,fract(${u})))`;};
 return `
// ${tag}-begin
#if NUM_HEMI_LIGHTS > 0
#ifdef USE_MAP
 {float fDay = smoothstep(0.3,0.45,dot(hemisphereLights[0].skyColor,${Y}))*(${gate});
  vec3 fNw = normalize((vec4(vNormal,0.0)*viewMatrix).xyz);
  // the Mound faces, and the bays' cheeks turned north-west (x -.87; the street front's own, x -.66, stay W53's)
  float fMound = fDay*(1.0-smoothstep(0.02,0.1,abs(fNw.y)))*max(smoothstep(0.75,0.85,-fNw.x),(1.0-max(smoothstep(0.3,0.45,-fNw.z),smoothstep(0.3,0.45,fNw.x)))*max(smoothstep(0.45,0.8,fNw.z),smoothstep(0.45,0.8,-fNw.x)));
  float fH = (cameraPosition - vViewPosition*mat3(viewMatrix)).y-${f(P)};
  float fU = vMapUv.x*${f(bay)};
  float fPx = max(fwidth(fH),0.001);
  if (fMound > 0.0) {
   float fStone = smoothstep(${f(E.glass[0])},${f(E.glass[1])},dot(sampledDiffuseColor.rgb,${Y})/${f(stone)});
   float fN = smoothstep(0.25,0.75,0.6*${noise(S.cell[0],0)}+0.4*${noise(S.cell[1],31)});
   fN = mix(fN,0.5,smoothstep(${f(S.px[0])},${f(S.px[1])},fPx));
   float fF = ${f(E.floor.k*stone)}*mix(${f(S.range[0])},${f(S.range[1])},fN)*mix(1.0,${f(E.floor.sun)},smoothstep(0.5,0.8,fNw.z));
   vec3 fSoot = fF*vec3(${norm(E.tint).map(f).join(',')});
   // the lift: a brown floor under the cornice
   float fBand = smoothstep(${f(cornice-E.band[0])},${f(cornice-E.band[1])},fH)*step(fH,${f(cornice)})*max(fStone,smoothstep(${f(cornice-E.top[0])},${f(cornice-E.top[1])},fH));
   float fL = dot(diffuseColor.rgb,${Y});
   float fLt = 0.5*(fL+fF+sqrt((fL-fF)*(fL-fF)+0.25*fF*fF));
   vec3 fB = mix(diffuseColor.rgb*(fLt/max(fL,0.0001)),fSoot*(fLt/fF),clamp((fLt-fL)/max(fLt,0.0001),0.0,1.0))*${f(E.floor.lift)};
   diffuseColor.rgb = mix(diffuseColor.rgb,fB,fBand*fMound);
   // the tails: the soot runs down the wall under it, the darker streaks further
   float fD = ${f(cornice-E.tail.at)}-fH;
   float fTail = step(0.0,fD)*(1.0-smoothstep(0.0,mix(${f(E.tail.fade[1])},${f(E.tail.fade[0])},fN),fD))*fStone*${f(E.tail.w)};
   diffuseColor.rgb = mix(diffuseColor.rgb,fSoot*${f(E.floor.lift)},fTail*fMound);
  }
 }
#endif
#endif
// ${tag}-end`;
}
