// Wave 36: the Balmoral's Mound return and North Bridge corner turret (F1, F6; both frontage baselines a0968d69 s1/s2; wv-waverley-bridge-mound
// against R-wv2-b, wv-balmoral-east-end against R-wv2-a2).
import type {AtticEdge} from './waverley-frontage-w35.ts';
import {NE_TURRET} from './waverley-frontage-balmoral.ts';

/** By day only (compiled into the day paint and facade programs alone, last in each). ASSUMED values, tuned from captures.
 *  - `faces` (F1 gap 4 s1/s2, F6 s2 gap 2: the Mound's right return, x 425-535 y 180-425, a tight stack of stripes in a yellower stone with a
 *    hard change at the corner). MEASURED on a0968d69, sRGB medians: the return (147,128,105), 1.18 of the west front's luma (117,109,98),
 *    hue 33 against 35; R-wv2-b's return (157,135,114) 0.98 of its front (158,138,118), both hue 29-30. Within `band` m of each Mound front's
 *    roofline (out, in) the stone (its blue under `chroma` of its red, so glass and pale sashes are left) takes `tint` (linear; `south` the
 *    sunlit return down and greyer, `west` the shaded front a little warmer), and on the return its value is drawn `calm` of the way (in
 *    log luma) to `ref` (albedo luma), so its ledges and the bands under them part less.
 *    Pass 2 (the p1 capture 3bf63cdd: the return 113 luma against the front's 110, but its row spread 19.8 against BASE 21.8): `calm` 0.55 (was 0.35).
 *  - `turret` (F1 gap 3 s1/s2, F6 s1 gap 4: the North Bridge corner turret a smooth faceted drum with blank dark openings under a blue onion,
 *    east end x 385-450 y 258-420; R-wv2-a2: a coursed stone turret, glazed lights, a dark lead cap). Within `r` m of its axis: the shaft's
 *    stone in `course` m courses, joints to `joint`, gone where a course falls under `fade` px; its windows' panes (NE_TURRET.windows)
 *    sky glass (`sky`, linear radiance) behind pale sashes (`sash` albedo) with a centre bar and a transom; the cap's lead a neutral dark
 *    lead (`lead`, albedo luma times a warm grey), its sky sheen taken to the same grey.
 *    Pass 2 (the p1 capture: the turret unchanged, as its lead and panes are not the hotel's stone): placed by position alone.
 *    Pass 3 (the p2 capture ed3d1308: its lights read near white beside the street windows): `sky` 0.6 of the street glass's. */
export const BALMORAL_W36={faces:{band:[2.5,3.2] as const,chroma:.62,south:[.78,.79,.86] as const,west:[1.06,.99,.9] as const,calm:.55,ref:.2},
 turret:{r:2.6,course:.62,joint:.78,fade:[3,5] as const,sky:[.06,.073,.09] as const,sash:[.62,.58,.5] as const,bar:.05,lead:[.82,.8,.76] as const}} as const;

/** The same as GLSL: `gate` (a GLSL float) the hotel body's stone; `kind` the program; `P` the street (world y); `edges` the Mound fronts
 *  [west, south] (waverley-frontage-w35.ts); `ne` the North Bridge corner turret's axis; `cornice` its shaft top over P; the paint's `pane`
 *  and `lead` vertex colours (linear). */
export function balmoralStone36(gate:string,kind:'paint'|'facade',o:{P:number;edges:readonly AtticEdge[];ne:readonly number[];cornice:number;pane:readonly number[];lead:readonly number[]}):string{
 const F=BALMORAL_W36.faces,T=BALMORAL_W36.turret,f=(v:number)=>v.toFixed(4),v3=(c:readonly number[])=>`vec3(${c.map(v=>v.toFixed(5)).join(',')})`;
 const [W,S]=o.edges as [AtticEdge,AtticEdge];
 const off=(e:AtticEdge)=>`dot(jW.xz-vec2(${f(e.a[0])},${f(e.a[1])}),vec2(${f(e.n[0])},${f(e.n[1])}))`;
 const near=(e:AtticEdge)=>{const s=`dot(jW.xz-vec2(${f(e.a[0])},${f(e.a[1])}),vec2(${f(e.along[0])},${f(e.along[1])}))`;
  return `step(-1.0,${s})*step(${s},${f(e.len+1)})*step(${f(-F.band[1])},${off(e)})*step(${off(e)},${f(F.band[0])})`;};
 const is=(c:readonly number[])=>`(1.0-step(0.003,length(vColor.rgb-${v3(c)})))`;
 const panes=NE_TURRET.windows.map(([y0,y1,hw,arch])=>`
   jO = max(jO,step(${f(y0-.05)},jH)*step(jH,${f(y1+.05)})*vec4(${f(y0)},${f(y1)},${f(hw)},${arch?'1.0':'0.0'}));`).join('');
 return `
// balmoral-stone-36-begin
#if NUM_HEMI_LIGHTS > 0
${kind==='paint'?'#ifdef USE_COLOR\n':''} {
  float jSun = smoothstep(0.3,0.45,dot(hemisphereLights[0].skyColor,vec3(0.2126,0.7152,0.0722)));
  float jDay = jSun*(${gate});
  vec3 jW = cameraPosition - vViewPosition*mat3(viewMatrix);
  float jH = jW.y-${f(o.P)};
  // wave 36 (BALMORAL_W36.faces): the Mound's return and front one stone at the corner, the return's stripes calmer
  // each point to the nearer front, so the corner is the one seam
  float jNear = step(abs(${off(S)}),abs(${off(W)}));
  float jS = ${near(S)}*jNear*step(0.0,jH)*jDay;
  float jWf = ${near(W)}*(1.0-jNear)*step(0.0,jH)*jDay;
  vec3 jC = diffuseColor.rgb;
  float jL = max(dot(jC,vec3(0.2126,0.7152,0.0722)),0.0001);
  float jStone = 1.0-smoothstep(${f(F.chroma)},${f(F.chroma+.08)},jC.b/max(jC.r,0.0001));
  jC *= mix(vec3(1.0),pow(vec3(${f(F.ref)}/jL),vec3(${f(F.calm)})),jS);
  jC *= mix(mix(vec3(1.0),${v3(F.west)},jWf),${v3(F.south)},jS);
  diffuseColor.rgb = mix(diffuseColor.rgb,jC,jStone*max(jS,jWf));${kind==='paint'?`
  // wave 36 (BALMORAL_W36.turret): the North Bridge corner turret coursed, glazed and capped in dark lead
  vec2 jR = jW.xz-vec2(${f(o.ne[0]!)},${f(o.ne[1]!)});
  // by place alone: the turret's lead and panes are not the hotel's stone (vPaintStone)
  float jT = step(length(jR),${f(T.r)})*step(18.0,jH)*jSun;
  if (jT > 0.0) {
   vec3 jN = normalize((vec4(vNormal,0.0)*viewMatrix).xyz);
   float jSide = 1.0-smoothstep(0.3,0.5,abs(jN.y));
   float jShaft = jSide*step(jH,${f(o.cornice+2)});
   float jCo = jH/${f(T.course)};
   float jFw = max(fwidth(jCo),0.0001);
   float jJt = (1.0-smoothstep(0.08,0.2,fract(jCo)))*(1.0-smoothstep(${f(1/T.fade[1])},${f(1/T.fade[0])},jFw));
   diffuseColor.rgb *= mix(1.0,${f(T.joint)},jJt*jShaft*jStone);
   // the panes: glass behind a sash, a centre bar and a transom (the window on this face, centred on it)
   float jPane = ${is(o.pane)}*jShaft;
   vec2 jF = normalize(jN.xz+vec2(0.00001,0.0));
   float jU = dot(jR,vec2(-jF.y,jF.x));
   vec4 jO = vec4(0.0);${panes}
   float jPu = max(fwidth(jU),0.001);
   float jPy = max(fwidth(jH),0.001);
   float jSpring = jO.y-jO.z*jO.w;
   float jEdge = min(jO.z-abs(jU),min(jH-jO.x,mix(jO.y-jH,jO.z-length(vec2(jU,max(jH-jSpring,0.0))),jO.w)));
   float jBar = max(clamp(0.5-(abs(jU)-${f(T.bar)})/jPu,0.0,1.0),clamp(0.5-(abs(jH-mix(jO.x+0.6*(jO.y-jO.x),jSpring,jO.w))-${f(T.bar)})/jPy,0.0,1.0));
   float jSash = max(jBar,clamp(0.5-(jEdge-0.08)/max(jPu,jPy),0.0,1.0))*step(0.01,jO.z);
   diffuseColor.rgb = mix(diffuseColor.rgb,${v3(T.sash)},jPane*jSash);
   totalEmissiveRadiance += ${v3(T.sky)}*jPane*(1.0-jSash)*step(0.01,jO.z);
   // the cap's lead a neutral dark lead, its sheen the same grey
   float jLead = ${is(o.lead)}*step(${f(o.cornice+1)},jH);
   diffuseColor.rgb = mix(diffuseColor.rgb,dot(diffuseColor.rgb,vec3(0.2126,0.7152,0.0722))*${v3(T.lead)}*1.25,jLead);
   totalEmissiveRadiance = mix(totalEmissiveRadiance,dot(totalEmissiveRadiance,vec3(0.2126,0.7152,0.0722))*${v3(T.lead)}*1.25,jLead);
  }`:''}
 }
${kind==='paint'?'#endif\n':''}#endif
// balmoral-stone-36-end`;
}

/** Wave 36 night (waverley-night.ts balmoral-night-36; s2 frontage baseline a0968d69 night: the west dome pale blue-grey though stone by day,
 *  Mound x 30-85 y 118-160 MEASURED (80,79,84), the gables beside it (78,59,50)): the west dome's lead takes `dome` (linear, times its own
 *  luma), the stone's warm grey a little under the gables, about (68,57,50) at its luma. ASSUMED, tuned from captures. */
export const BALMORAL_NIGHT_36={dome:[1.08,.75,.57] as const} as const;
