import{$t as e,At as t,Jt as n,Rr as r,mn as i,tr as a}from"./station-BJ8XDFcD.js";import{E as o,q as s,w as c}from"./lighting-Dd9QXdZH.js";import{l}from"./waverley-frontage-bridges-zNE2ft1I.js";var u={arm:1.72,pedestal:[.23,.9],flare:[.2,.11,1.35],lower:[.1,.085,3.4],collar:[.13,3.62],upper:[.075,.06,8.95],bracket:{low:[[.04,7.75],[.5,8.35],[1,8.55],[1.72,8.62]],high:[[.04,8.95],[.45,8.9],[1,8.86],[1.72,8.82]],half:.045},lantern:[7.78,8.38,.13,.19,8.62],finial:[.08,9.3],iron:1908771,glass:12832203},d={day:4936280,sheen:.09,fade:[100,140],far:.4};function f(e,t,n,r,i,a,o){let s=[[1,1],[-1,1],[-1,-1],[1,-1]];for(let c=0;c<4;c++){let[l,u]=s[c],[d,f]=s[(c+1)%4];e.poly([[t+l*i,n,u*i],[t+d*i,n,f*i],[t+d*a,r,f*a],[t+l*a,r,u*a]],void 0,{facing:[(l+d)/2,0,(u+f)/2],color:o})}}function p(){let e=u,t=new c({colored:!0,uv:!1}),n=s(e.iron),r=s(e.glass);t.box([0,e.pedestal[1]/2,0],[2*e.pedestal[0],e.pedestal[1],2*e.pedestal[0]],{skip:[`-y`],color:n}),f(t,0,e.pedestal[1],e.flare[2],e.flare[0],e.flare[1],n),f(t,0,e.flare[2],e.lower[2],e.lower[0],e.lower[1],n),f(t,0,e.lower[2],e.collar[1],e.collar[0],e.collar[0],n),f(t,0,e.collar[1],e.upper[2],e.upper[0],e.upper[1],n);let{low:i,high:a,half:o}=e.bracket;for(let e of[o,-o])for(let r=0;r+1<i.length;r++){let o=t=>[t[0],t[1],e];t.poly([o(i[r]),o(i[r+1]),o(a[r+1]),o(a[r])],void 0,{facing:[0,0,Math.sign(e)],color:n})}let[l,d,p,m,h]=e.lantern,g=e.arm;f(t,g,l,d,p,m,r);let _=m+.05,v=[[g+_,d,_],[g-_,d,_],[g-_,d,-_],[g+_,d,-_]];for(let e=0;e<4;e++)t.poly([v[e],v[(e+1)%4],[g,h,0]],void 0,{facing:[(v[e][0]+v[(e+1)%4][0])/2-g,.6,(v[e][2]+v[(e+1)%4][2])/2],color:n});t.poly([[g+p,l,p],[g-p,l,p],[g-p,l,-p],[g+p,l,-p]],void 0,{facing:[0,-1,0],color:n});let y=e.finial[0],b=e.upper[2],x=[[y,b,y],[-y,b,y],[-y,b,-y],[y,b,-y]];for(let r=0;r<4;r++)t.poly([x[r],x[(r+1)%4],[0,e.finial[1],0]],void 0,{facing:[(x[r][0]+x[(r+1)%4][0])/2,.4,(x[r][2]+x[(r+1)%4][2])/2],color:n});return t.build()}var m={reach:9,floor:12};function h(e,t){let n=new Set;if(!t)return n;let r=[];for(let e=0;e<=t.length;e+=.5)r.push(t.at(e,.5));for(let t of e)t.mast||t.y<m.floor||r.some(e=>Math.hypot(e[0]-t.x,e[1]-t.z)<m.reach)&&n.add(t);return n}function g(a){if(!a.length)return;let o=p(),c=new e({vertexColors:!0}),l={value:0},[f,m,h]=s(u.glass),g=s(u.iron),y=s(d.day);c.onBeforeCompile=e=>{e.uniforms.uNbLanternNight=l,e.fragmentShader=e.fragmentShader.replace(`#include <common>`,`#include <common>
uniform float uNbLanternNight;`).replace(`#include <color_fragment>`,`#include <color_fragment>\nif (uNbLanternNight > ${v.toFixed(2)} && length(vColor.rgb - vec3(${[f,m,h].map(e=>e.toFixed(5)).join(`,`)})) < 0.002) discard;\n${_(g,y)}`).replace(`#include <opaque_fragment>`,`outgoingLight += nbIron*${d.sheen.toFixed(3)}*pow(1.0-max(dot(normal,geometryViewDir),0.0),2.0)*vec3(0.80,0.86,0.95);// wave 29: the sheen\n#include <opaque_fragment>`)},c.customProgramCacheKey=()=>`north-bridge-lamp-standards`;let b=new t(o,c,a.length);b.name=`north-bridge-lamp-standards`,b.userData.night=l;let x=new n,S=new i,C=new r(0,1,0),w=new r,T=new r;return a.forEach((e,t)=>{let n=e.height/8;b.setMatrixAt(t,x.compose(w.set(e.x,e.y,e.z),S.setFromAxisAngle(C,e.yaw),T.set(n,n,n)))}),b.instanceMatrix.needsUpdate=!0,b.frustumCulled=!1,b}var _=(e,t)=>{let n=e=>`vec3(${e.map(e=>e.toFixed(5)).join(`,`)})`;return`float nbIron = (1.0-step(0.002,length(vColor.rgb - ${n(e)})))*(1.0-smoothstep(0.0,${v.toFixed(2)},uNbLanternNight))*mix(1.0,${d.far.toFixed(2)},smoothstep(${d.fade[0].toFixed(1)},${d.fade[1].toFixed(1)},length(vViewPosition)));\ndiffuseColor.rgb = mix(diffuseColor.rgb, ${n(t)}, nbIron);`},v=.05;function y(e,t){e&&(e.userData.night.value=t)}function b(e,t){let n=t.getObjectByName(`waverley-bridge-decks`);if(!n)return;n.updateWorldMatrix(!0,!1);let i=new a,o=new r(0,-1,0),s=new r;for(let t of e){i.set(s.set(t.x,t.y+20,t.z),o);let e=i.intersectObject(n,!1)[0];e&&(t.y=e.point.y)}}var x=[[111.17,21.85,-73.01],[108.33,22.33,-51.93],[121.29,22.65,-36.23],[118.44,23.13,-15.22],[130.92,23.42,-1.24],[128.13,23.9,19.99],[140.89,24.2,34.95],[138.06,24.69,56.06]],S=e=>e.toFixed(3),C=e=>`vec2( ${S(e[0])}, ${S(e[1])} )`,w=e=>`vec3( ${e.map(S).join(`, `)} )`,T=(e,t)=>`${S(t**3)} / pow( ${S(t*t)} + dot( ${e}, ${e} ), 1.5 )`,ee={at:[288.1,-163.2],r:4.5,y:[27.5,56.5],foot:33,gain:.34,top:.16,reach:9,away:.3,from:[-.6,-.8],colour:[1,.78,.52]},E={at:[488.2,-273],r:4.6,fade:[64.5,70],keep:.66,warm:[1,.9,.74]},D={spacing:15,lo:.5,hi:1.6,box:[-760,-520,270,448],from:55},O={lamps:[[46.1,-162],[56.4,-159.4]],h:5,core:[1,3],gain:.8,colour:[1,.74,.46],box:[20,100,-192,-135],eye:[70,-185],near:[40,60]},k={lamps:[[-243.2,3.4],[-247.6,8.3]],h:4.5,gain:.7,reach:5,colour:[1,.78,.5],eye:[-240,10],near:[25,45]},A={boxes:[[[-51.47,10.6,40.98],[.2,.3,.2]],[[-36.53,8.96,36.93],[.2,.3,.2]],[[-23.52,7.32,25.63],[.2,.3,.2]],[[-21.58,7.32,32.98],[.2,.3,.2]],[[-8.57,5.69,21.68],[.2,.3,.2]],[[-6.62,5.69,29.03],[.2,.3,.2]],[[-33.01,11.17,36],[.18,.22,.18]],[[-65.65,11.08,-11.35],[.2,.3,.2]]],frame:[.5,.7],iron:.12,glow:[.55,.5,.35]},j={lamp:[-60.3,59.6],fade:[2.5,6],keep:.62,reach:12,top:11,h:8,gain:1.1};function M(){let e=ee,t=E;return`
// w43-calton-begin
{ vec2 obD = vStationLampWorld.xz - ${C(e.at)};
  float ob = step( length( obD ), ${S(e.r)} ) * step( ${S(e.y[0])}, vStationLampWorld.y ) * step( vStationLampWorld.y, ${S(e.y[1])} );
  if ( ob > 0.0 && uStationLampLevel > 0.0 ) {
   vec3 obN = normalize( vStationLampNormal );
   float obSide = mix( ${S(e.away)}, 1.0, 0.5 + 0.5 * dot( normalize( obN.xz + vec2( 1e-4, 0.0 ) ), ${C(e.from)} ) );
   float obUp = max( 0.0, vStationLampWorld.y - ${S(e.foot)} );
   totalEmissiveRadiance += uStationLampLevel * ${w(e.colour)} * diffuseColor.rgb * ${S(e.gain)} * ( 1.0 - 0.85 * abs( obN.y ) ) * obSide * mix( ${S(e.top)}, 1.0, exp( -obUp / ${S(e.reach)} ) );
  }
  float nel = step( length( vStationLampWorld.xz - ${C(t.at)} ), ${S(t.r)} ) * smoothstep( ${S(t.fade[0])}, ${S(t.fade[1])}, vStationLampWorld.y );
  totalEmissiveRadiance *= mix( vec3( 1.0 ), ${S(t.keep)} * ${w(t.warm)}, nel );
}
// w43-calton-end`}function N(){let e=D,t=e.box;return`
// w43-castle-begin
if ( uStationLampLevel > 0.0 && vStationLampWorld.x > ${S(t[0])} && vStationLampWorld.x < ${S(t[1])} && vStationLampWorld.z > ${S(t[2])} && vStationLampWorld.z < ${S(t[3])} && vStationLampWorld.y > ${S(e.from)} ) {
  float cgLamp = 0.5 + 0.5 * cos( 6.2832 * ( vStationLampWorld.x + 0.35 * vStationLampWorld.z ) / ${S(e.spacing)} );
  totalEmissiveRadiance = w43CastlePre + ( totalEmissiveRadiance - w43CastlePre ) * mix( ${S(e.lo)}, ${S(e.hi)}, cgLamp );
}
// w43-castle-end`}function P(){let e=O,t=k,n=e.box;return`
// w43-pools-begin
if ( uStationLampLevel > 0.0 ) {
  float fpIn = ( 1.0 - smoothstep( ${S(e.near[0])}, ${S(e.near[1])}, length( cameraPosition.xz - ${C(e.eye)} ) ) )
   * step( ${S(n[0])}, vStationLampWorld.x ) * step( vStationLampWorld.x, ${S(n[1])} ) * step( ${S(n[2])}, vStationLampWorld.z ) * step( vStationLampWorld.z, ${S(n[3])} );
  float fpL = 0.0;
${e.lamps.map((t,n)=>`  vec2 fpD${n} = vStationLampWorld.xz - ${C(t)}; fpL += ${T(`fpD${n}`,e.h)} * smoothstep( ${S(e.core[0])}, ${S(e.core[1])}, length( fpD${n} ) );`).join(`
`)}
  float spL = 0.0;
${t.lamps.map((e,n)=>`  vec2 spD${n} = vStationLampWorld.xz - ${C(e)}; spL += ${T(`spD${n}`,t.h)} * ( 1.0 - smoothstep( ${S(t.reach*.6)}, ${S(t.reach)}, length( spD${n} ) ) );`).join(`
`)}
  spL *= 1.0 - smoothstep( ${S(t.near[0])}, ${S(t.near[1])}, length( cameraPosition.xz - ${C(t.eye)} ) );
  float spGrey = dot( diffuseColor.rgb, vec3( 0.2126, 0.7152, 0.0722 ) );
  totalEmissiveRadiance += uStationLampLevel * ( diffuseColor.rgb * ${w(e.colour)} * ${S(e.gain)} * fpIn * fpL + spGrey * ${w(t.colour)} * ${S(t.gain)} * spL );
}
// w43-pools-end`}function F(){let e=j;return`
// w43-parapet-begin
{ float ppD = length( vStationLampWorld.xz - ${C(e.lamp)} );
  if ( uStationLampLevel > 0.0 && ppD < ${S(e.reach)} && vStationLampWorld.y < ${S(e.top)} )
   totalEmissiveRadiance *= mix( 1.0, ${S(e.keep)}, smoothstep( ${S(e.fade[0])}, ${S(e.fade[1])}, ppD ) * ( 1.0 - smoothstep( ${S(e.reach-2)}, ${S(e.reach)}, ppD ) ) );
}
// w43-parapet-end`}function I(){let e=j,t=l;return`
// w43-deck-begin
{ vec2 dpD = vWbDeckWorld.xz - ${C(e.lamp)};
  totalEmissiveRadiance += uWbDeckNight * ${w(t.colour)} * diffuseColor.rgb * ${S(t.gain*e.gain)} * ${T(`dpD`,e.h)} * ( 1.0 - smoothstep( ${S(e.reach)}, ${S(e.reach+4)}, length( dpD ) ) );
}
// w43-deck-end`}function te(){let e=A;return`
// w43-lantern-begin
{ vec3 lnW = cameraPosition - vViewPosition * mat3( viewMatrix );
  vec3 lnQ = vec3( 9.0 );
${e.boxes.map(([e,t],n)=>`  vec3 lnQ${n} = abs( lnW - ${w(e)} ) / ${w(t)}; if ( max( lnQ${n}.x, max( lnQ${n}.y, lnQ${n}.z ) ) < 1.2 ) lnQ = lnQ${n};`).join(`
`)}
  if ( lnQ.y < 1.2 && uW43Level > 0.0 ) {
   float lnFrame = smoothstep( ${S(e.frame[0])}, ${S(e.frame[1])}, max( min( lnQ.x, lnQ.z ), lnQ.y ) ) * uW43Level;
   totalEmissiveRadiance *= mix( ${w(e.glow)}, vec3( 0.0 ), lnFrame );
   diffuseColor.rgb *= mix( 1.0, ${S(e.iron)}, lnFrame );
  }
}
// w43-lantern-end`}function L(e,t,n){let r=e.indexOf(t);if(r<0)return e;let i=e.indexOf(`
`,r);return i<0?e+`
`+n:e.slice(0,i+1)+n+`
`+e.slice(i+1)}function ne(e){return L(L(L(e,`// castle-wash-begin`,`vec3 w43CastlePre = totalEmissiveRadiance;`),`// castle-wash-end`,N()),`// calton-flood-end`,M())}var R=e=>L(e,`// lawn-night-end`,P()),z=e=>L(e,`// waverley-bridge-parapet-end`,F()),B=e=>L(e,`// wb-deck-pool-end`,I());function V(e,t,n,r,i){let a=(t,a,o)=>{let s=e.getObjectByName(t)?.material;if(!s||Array.isArray(s))return;let c=s.onBeforeCompile,l=s.customProgramCacheKey;s.onBeforeCompile=(e,t)=>{c.call(s,e,t),n()&&o(e)},s.customProgramCacheKey=()=>l.call(s)+(n()?`-w43-${a}`:``),r.push(s),s.needsUpdate=!0,i.push(()=>{s.onBeforeCompile=c,s.customProgramCacheKey=l,s.needsUpdate=!0})};a(`waverley-city-monuments`,`monuments`,e=>{e.fragmentShader=ne(e.fragmentShader)}),a(`waverley-ground-cover`,`cover`,e=>{e.fragmentShader=R(e.fragmentShader)}),a(`waverley-frontage-structure`,`frontage`,e=>{e.fragmentShader=z(e.fragmentShader)}),a(`waverley-bridge-decks`,`deck`,e=>{e.fragmentShader=B(e.fragmentShader)}),a(`waverley-ramp-lanterns`,`lantern`,e=>{e.uniforms.uW43Level=t,e.fragmentShader=e.fragmentShader.replace(`#include <common>`,`#include <common>
uniform float uW43Level;`).replace(`#include <lights_lambert_fragment>`,`${te()}\n#include <lights_lambert_fragment>`)})}var H=e=>e.toFixed(3),U=e=>`vec2( ${H(e[0])}, ${H(e[1])} )`,W=e=>`vec3( ${e.map(H).join(`, `)} )`,G={lamps:[[-548.6,78,365.4],[-575.2,78.3,342.3],[-606.6,78.6,335],[-620.8,62.8,301.6],[-656.3,62.4,294.8],[-690.5,61,293.1],[-718.4,61.4,295.6]],power:[1,.8,1.1,1.05,.85,1.15,.95],h:7,rise:.35,face:.6,lo:.25,gain:4.3},K={names:[`waverley-castle-crag`,`waverley-crag-scrub`,`waverley-ground-cover`],keep:.5,pool:1.2,up:.3,top:[57,65]},q={share:.34,floor:.18,gain:.42,warm:[[1,.54,.22],[1,.62,.3]],from:64,far:[500,1300,.3]},J=()=>{let e=D.box;return`vStationLampWorld.x > ${H(e[0])} && vStationLampWorld.x < ${H(e[1])} && vStationLampWorld.z > ${H(e[2])} && vStationLampWorld.z < ${H(e[3])}`};function Y(){let e=G;return`float w45Floods( vec3 p, vec3 n ) {
  float s = 0.0;
${e.lamps.map((t,n)=>`  vec3 d${n} = ${W(t)} - p;
  s += ${H(e.power[n])} * ${H(e.h**3)} / pow( ${H(e.h*e.h)} + dot( d${n}.xz, d${n}.xz ) + ${H(e.rise)} * d${n}.y * d${n}.y, 1.5 ) * ( ${H(e.face)} + ${H(1-e.face)} * max( 0.0, dot( n, normalize( d${n} ) ) ) );`).join(`
`)}
  return s;
}`}function X(){let e=G,t=D;return`
// w45-castle-wall-begin
if ( uStationLampLevel > 0.0 && ${J()} && vStationLampWorld.y > ${H(t.from)} ) {
  float w45Ripple = mix( ${H(t.lo)}, ${H(t.hi)}, 0.5 + 0.5 * cos( 6.2832 * ( vStationLampWorld.x + 0.35 * vStationLampWorld.z ) / ${H(t.spacing)} ) );
  vec3 w45N = normalize( vStationLampNormal );
  float w45Up = 1.0 - smoothstep( 0.5, 0.8, abs( w45N.y ) );
  float w45G = mix( 1.0, ( ${H(e.lo)} + ${H(e.gain)} * w45Floods( vStationLampWorld, w45N ) ) / w45Ripple, w45Up );
  totalEmissiveRadiance = w45Pre + max( vec3( 0.0 ), totalEmissiveRadiance - w45Pre ) * w45G;
}
// w45-castle-wall-end`}function re(){let e=K;return`
// w45-castle-rock-begin
if ( uStationLampLevel > 0.0 ) {
  float w45R = ${H(e.keep)} + ${H(e.pool)} * w45Floods( vStationLampWorld, normalize( vStationLampNormal ) ) + ${H(e.up)} * smoothstep( ${H(e.top[0])}, ${H(e.top[1])}, vStationLampWorld.y );
  totalEmissiveRadiance = w45Pre + max( vec3( 0.0 ), totalEmissiveRadiance - w45Pre ) * min( w45R, 1.0 );
}
// w45-castle-rock-end`}function ie(){let e=q,t=o.stone;return`
// w45-castle-ranges-begin
#if defined( WALL_WIN ) && defined( USE_MAP )
if ( uStationLampLevel > 0.0 && ${J()} && vStationLampWorld.y > ${H(e.from)} && abs( normalize( vStationLampNormal ).y ) < 0.3 ) {
  vec2 w45C = vMapUv * WALL_TILE;
#ifdef WALL_SHIFT
  w45C += WALL_SHIFT;
#endif
  vec2 w45Cell = floor( w45C );
  vec2 w45F = w45C - w45Cell;
  vec2 w45W = max( fwidth( w45C ), vec2( 1e-4 ) );
  float w45Seed = floor( vStationLampWorld.x / 9.0 ) * 0.37 + floor( vStationLampWorld.z / 9.0 ) * 0.61;
  float w45H = fract( sin( dot( w45Cell + w45Seed, vec2( 12.9898, 78.233 ) ) ) * 43758.5453 );
  float w45Floor = fract( sin( w45Cell.y * 7.13 + w45Seed * 3.1 ) * 9137.77 );
  float w45On = step( w45H, ${H(e.share)} + ${H(e.floor)} * ( w45Floor - 0.5 ) * 2.0 );
  float w45K = fract( w45H * 17.31 );
  vec2 w45A = smoothstep( vec2( ${H(t[0])}, ${H(t[2])} ) - 0.5 * w45W, vec2( ${H(t[0])}, ${H(t[2])} ) + 0.5 * w45W, w45F )
    * ( 1.0 - smoothstep( vec2( ${H(t[1])}, ${H(t[3])} ) - 0.5 * w45W, vec2( ${H(t[1])}, ${H(t[3])} ) + 0.5 * w45W, w45F ) );
  totalEmissiveRadiance += uStationLampLevel * w45On * w45A.x * w45A.y * ${H(e.gain)} * ( 0.55 + 0.45 * fract( w45K * 5.7 ) ) * mix( 1.0, ${H(e.far[2])}, smoothstep( ${H(e.far[0])}, ${H(e.far[1])}, length( vViewPosition ) ) ) * mix( ${W(e.warm[0])}, ${W(e.warm[1])}, w45K );
}
#endif
// w45-castle-ranges-end`}function ae(e){return L(L(e,`// castle-wash-begin`,`vec3 w45Pre = totalEmissiveRadiance;`),`// w43-castle-end`,X())}var Z=e=>L(L(e,`// castle-wash-begin`,`vec3 w45Pre = totalEmissiveRadiance;`),`// castle-wash-end`,re());function oe(){let e=$,t=e.pool;return`
// w45-scott-pools-begin
if ( uStationLampLevel > 0.0 ) {
  float spNear = 1.0 - smoothstep( ${H(t.near[0])}, ${H(t.near[1])}, length( cameraPosition.xz - ${U(e.at[1])} ) );
  float spL = 0.0;
${e.to.map((e,n)=>`  vec2 spQ${n} = vStationLampWorld.xz - ${U(e)}; spL += ${H(t.power[n])} * ${H(t.h**3)} / pow( ${H(t.h*t.h)} + dot( spQ${n}, spQ${n} ), 1.5 ) * ( 1.0 - smoothstep( ${H(t.reach[0])}, ${H(t.reach[1])}, length( spQ${n} ) * ( 1.0 + ${H(t.wobble)} * 0.5 * ( sin( atan( spQ${n}.y, spQ${n}.x ) * 3.0 + ${H(n*1.7)} ) + sin( atan( spQ${n}.y, spQ${n}.x ) * 5.0 + ${H(n*2.9)} ) ) ) ) );`).join(`
`)}
  totalEmissiveRadiance += uStationLampLevel * spNear * diffuseColor.rgb * ${W(t.colour)} * ${H(t.gain)} * spL;
}
// w45-scott-pools-end`}var se=e=>L(e,`// lawn-night-end`,oe()),ce=e=>L(e,`// castle-wash-end`,ie()),Q=e=>e.replace(`#include <common>`,`#include <common>\n${Y()}`);function le(e,t,n,r){let i=(i,a)=>{let o=e.getObjectByName(i)?.material;if(!o||Array.isArray(o))return;let s=o.onBeforeCompile,c=o.customProgramCacheKey;o.onBeforeCompile=(e,n)=>{s.call(o,e,n),t()&&(e.fragmentShader=a(e.fragmentShader))},o.customProgramCacheKey=()=>c.call(o)+(t()?`-w45-castle`:``),n.push(o),o.needsUpdate=!0,r.push(()=>{o.onBeforeCompile=s,o.customProgramCacheKey=c,o.needsUpdate=!0})};i(`waverley-city-monuments`,e=>Q(ae(e)));for(let e of K.names)i(e,t=>e===`waverley-ground-cover`?se(Q(Z(t))):Q(Z(t)));i(`waverley-building-walls`,ce)}var $={at:[[-241.5,3],[-218,-3.9]],to:[[-238.5,5.2],[-218.4,-.9]],height:4.5,radius:4,pool:{h:4.3,reach:[3.5,7.5],gain:.8,power:[.5,1.4],colour:[1,.68,.4],wobble:.25,near:[120,200]}};function ue(e,t){let n=$;return n.at.map(([r,i],a)=>{let[o,s]=n.to[a];return{x:r,z:i,y:e(r,i),yaw:Math.atan2(-(s-i),o-r),height:n.height,kind:t,slope:[(e(r+1,i)-e(r-1,i))/2,(e(r,i+1)-e(r,i-1))/2]}})}export{j as a,h as c,y as d,A as i,g as l,le as n,V as o,ue as r,x as s,$ as t,b as u};