const __vite__mapDeps=(i,m=__vite__mapDeps,d=(m.f||(m.f=["./waverley-scene-CudMq_ar.js","./waverley-scene-DwOMse4z.js"])))=>i.map(i=>d[i]);
import{$t as e,At as t,It as n,J as r,Jt as i,Rr as a,Rt as o,Tt as s,Xt as c,Y as l,Yt as u,mn as d,q as f,vt as p}from"./station-BJ8XDFcD.js";import{A as m,Er as h,Pn as g,_r as _,b as ee,j as te,r as v,s as y}from"./waverley-w30-sun-CaMzJ-TF.js";import{t as ne}from"./waverley-data-Difyplhk.js";import{V as re,Y as ie,ct as ae,dt as oe,mt as b,q as x,st as S,w as C}from"./lighting-Dd9QXdZH.js";import{$n as se,B as ce,Bt as w,C as le,E as ue,F as de,G as fe,H as pe,I as T,K as me,L as he,N as E,O as ge,P as D,R as _e,S as ve,T as ye,V as be,W as xe,Wn as O,Xn as k,Y as A,Yn as Se,Zn as Ce,_ as we,a as Te,b as Ee,d as j,g as De,i as Oe,j as ke,jt as Ae,l as je,m as Me,n as Ne,o as Pe,p as Fe,q as Ie,s as Le,t as Re,u as ze,v as Be,w as Ve,x as He,y as Ue,z as We}from"./waverley-frontage-bridges-zNE2ft1I.js";import{S as Ge,_ as Ke,a as qe,b as Je,c as Ye,d as Xe,f as Ze,g as Qe,h as $e,i as M,l as et,n as N,o as tt,r as P,u as nt,v as rt,x as it,y as at}from"./waverley-city-CDG90IzC.js";import{$ as ot,A as st,At as ct,B as lt,C as ut,Ct as dt,D as F,Dt as ft,E as pt,Et as mt,F as ht,G as I,H as gt,I as _t,J as vt,K as yt,L as bt,M as xt,Mt as St,N as Ct,O as wt,Ot as Tt,P as Et,Q as Dt,R as Ot,S as kt,St as At,T as jt,Tt as Mt,U as Nt,V as Pt,W as L,X as Ft,Y as It,Z as Lt,_ as Rt,_t as zt,at as Bt,b as Vt,bt as Ht,c as Ut,ct as Wt,d as Gt,dt as Kt,et as qt,f as Jt,ft as Yt,g as Xt,gt as Zt,h as Qt,ht as $t,it as en,j as tn,jt as nn,k as R,kt as rn,l as an,lt as on,m as sn,mt as cn,nt as ln,ot as un,p as dn,pt as fn,q as pn,rt as mn,s as hn,st as gn,t as _n,tt as vn,u as yn,ut as bn,v as xn,vt as Sn,w as Cn,wt as wn,x as Tn,xt as En,y as Dn,yt as On,z as kn}from"./station-weather-yXw0aQPR.js";import{t as An}from"./clocks-8M-yXLNX.js";import{a as jn,c as Mn,i as Nn,l as Pn,n as Fn,o as z,r as In,s as Ln,u as Rn}from"./waverley-nbridge-w43-CHgqX47b.js";import{t as B}from"./preload-helper-DclECHGd.js";var zn={chroma:.62,mound:.92,street:.61,storey:[1,.82,.7],from:12,to:20,cornice:25.5,yellow:.12,vary:[.035,.1],rows:3.7,row0:9,bay:4.2,south:{from:13,to:22,dark:.86},frieze:[23.2,25.4,.92]},V=e=>e.toFixed(4);function Bn(e,t,n){let r=zn,i=r.south,a=r.frieze;return`
// balmoral-stone-39-begin
#if NUM_HEMI_LIGHTS > 0
${t===`paint`?`#ifdef USE_COLOR`:`#ifdef USE_MAP`}
 {
  float ySun = smoothstep(0.3,0.45,dot(hemisphereLights[0].skyColor,vec3(0.2126,0.7152,0.0722)));
  float yDay = ySun*(${e});
  vec3 yN = normalize((vec4(vNormal,0.0)*viewMatrix).xyz);
  vec3 yW = cameraPosition - vViewPosition*mat3(viewMatrix);
  float yH = yW.y-${V(n.P)};
  vec3 yC = diffuseColor.rgb;
  float yL = max(dot(yC,vec3(0.2126,0.7152,0.0722)),0.0001);
  float yStone = 1.0-smoothstep(${V(r.chroma)},${V(r.chroma+.08)},yC.b/max(yC.r,0.0001));
  // the street fronts look north and east (as BALMORAL_W38)
  float yStreet = max(smoothstep(0.45,0.8,-yN.z),smoothstep(0.45,0.8,yN.x))*(1.0-smoothstep(0.02,0.1,-yN.y));
  // greyer storey by storey up to the gables
  float yK = mix(${V(r.mound)},${V(r.street)},yStreet)*mix(mix(${V(r.storey[0])},${V(r.storey[1])},smoothstep(${V(r.from)},${V(r.to)},yH)),${V(r.storey[2])},smoothstep(${V(r.to)},${V(r.cornice)},yH));
  // each storey and bay its own soot, eased along the wall so no bay edge shows
  float yWall = 1.0-smoothstep(0.4,0.7,abs(yN.y));
  vec2 yT = normalize(vec2(-yN.z,yN.x)+vec2(0.00001));
  float yU = dot(yW.xz,yT)/${V(r.bay)};
  float yRow = floor((yH-${V(r.row0)})/${V(r.rows)});
  float yA = fract(sin(floor(yU)*12.9898+yRow*78.233)*43758.5453);
  float yB = fract(sin((floor(yU)+1.0)*12.9898+yRow*78.233)*43758.5453);
  float yV = (mix(yA,yB,smoothstep(0.0,1.0,fract(yU)))*2.0-1.0)*yWall;
  yK *= 1.0+${V(r.vary[1])}*yV;
  // the south face's upper storeys sooted as the front's; the stone under the main cornice
  float ySouth = smoothstep(0.45,0.8,yN.z)*(1.0-yStreet)*yWall;
  float yG = (1.0-${V(r.vary[0])}*yV)*mix(1.0,${V(i.dark)},ySouth*smoothstep(${V(i.from)},${V(i.to)},yH))
   *mix(1.0,${V(a[2])},yWall*smoothstep(${V(a[0])},${V(a[0]+.6)},yH)*(1.0-smoothstep(${V(a[1]-.3)},${V(a[1])},yH)));
  vec3 yS = (yL+(yC-yL)*yK)*vec3(1.0,1.0,1.0-${V(r.yellow)}*max(1.0-yK,0.0))*yG;
  diffuseColor.rgb = mix(diffuseColor.rgb,max(yS,vec3(0.0)),yStone*yDay);
 }
#endif
#endif
// balmoral-stone-39-end`}var H=e=>e.toFixed(4),U=e=>`vec3(${e.map(e=>e.toFixed(5)).join(`,`)})`,W={from:.28,to:.7,h:.16,levels:[12.78,16.48,20.08],cyma:.28,modillions:{level:12.78,w:.3,pitch:1.05,inset:.03,h:.2}};function Vn(e,t,n){let r=W,i=r.modillions,a=Ae(t.map(e=>[e[0],e[1]])),o=0,s=0;for(let t=0;t<a.length;t++){let c=a[t],l=a[(t+1)%a.length],u=Math.hypot(l[0]-c[0],l[1]-c[1]);if(u<.5)continue;let d=[(l[1]-c[1])/u,0,-(l[0]-c[0])/u];if(!(d[2]<-.8||d[0]>.8))continue;let f=e=>[[c[0]+d[0]*e,c[1]+d[2]*e],[l[0]+d[0]*e,l[1]+d[2]*e]];for(let t of r.levels){let a=n.P+t+.22,o=a-r.h,[p,m]=f(r.to),[h,g]=f(r.from);e.poly([[p[0],o,p[1]],[m[0],o,m[1]],[m[0],a,m[1]],[p[0],a,p[1]]],void 0,{normal:d,color:n.cornice}),e.poly([[p[0],a,p[1]],[m[0],a,m[1]],[g[0],a,g[1]],[h[0],a,h[1]]],void 0,{facing:[0,1,0],color:n.cornice}),e.poly([[h[0],o,h[1]],[g[0],o,g[1]],[m[0],o,m[1]],[p[0],o,p[1]]],void 0,{facing:[0,-1,0],color:n.shade});let[_,ee]=f(.3),[te,v]=f(0),y=n.P+t;if(e.poly([[te[0],y-r.cyma,te[1]],[v[0],y-r.cyma,v[1]],[ee[0],y,ee[1]],[_[0],y,_[1]]],void 0,{facing:w([d[0],-1.07,d[2]]),color:n.cornice}),t===i.level)for(let t=u%i.pitch/2+i.pitch/2;t<=u-i.w/2;t+=i.pitch){let a=[(l[0]-c[0])/u,(l[1]-c[1])/u],f=(e,n,r)=>[c[0]+a[0]*(t+e)+d[0]*n,r,c[1]+a[1]*(t+e)+d[2]*n],p=i.w/2,m=.3,h=r.to-i.inset,g=o-i.h,_=[a[0],0,a[1]];e.poly([f(-p,h,g),f(p,h,g),f(p,h,o),f(-p,h,o)],void 0,{normal:d,color:n.cornice}),e.poly([f(-p,m,g),f(p,m,g),f(p,h,g),f(-p,h,g)],void 0,{facing:[0,-1,0],color:n.cornice});for(let t of[-1,1])e.poly([f(t*p,m,g),f(t*p,h,g),f(t*p,h,o),f(t*p,m,o)],void 0,{normal:[_[0]*t,0,_[2]*t],color:n.cornice});s++}}o++}return Vn.modillions=s,o}Vn.modillions=0;var Hn={reveal:{rows:[[5.3,.75,7.2],[9.2,.85,11.8],[13,.75,15.45],[16.7,.7,18.8],[20.3,.66,22.2]],head:.5,jamb:.34,k:.28,open:.86},bands:{h:.42,k:.66,at:[8.2,12.78,16.48,20.08]},south:{reach:[1.2,1.6],y:[8.5,1.7],k:.55,far:[460,600],farK:.85},bed:{ny:[.55,.65,.82,.9],h:[.3,.5]},red:[1.015,.993,.993]};function Un(e,t,n){let r=Hn,i=r.reveal,a=r.bands,o=r.red,s=.2126*o[0]+.7152*o[1]+.0722*o[2],c=o.map(e=>e/s),l=vt.street.map((e,t)=>e*o[t]),u=.2126*l[0]+.7152*l[1]+.0722*l[2],d=l.map(e=>e/u),f=r.bed;return`
// balmoral-tone-44-begin
#if NUM_HEMI_LIGHTS > 0
${t===`paint`?`#ifdef USE_COLOR`:`#ifdef USE_MAP`}
 {
  float yDay = smoothstep(0.3,0.45,dot(hemisphereLights[0].skyColor,vec3(0.2126,0.7152,0.0722)))*(${e});
  vec3 yN = normalize((vec4(vNormal,0.0)*viewMatrix).xyz);
  vec3 yC = diffuseColor.rgb;
  float yStone = 1.0-smoothstep(0.62,0.70,yC.b/max(yC.r,0.0001));
  float yStreet = max(smoothstep(0.45,0.8,-yN.z),smoothstep(0.45,0.8,yN.x))*(1.0-smoothstep(0.02,0.1,-yN.y));
  vec3 yS = yC*mix(vec3(1.0),${U(c)},yStreet*yStone);${t===`paint`?`
  // pass 5: the cornices' bed mouldings (downward-sloped street faces) take the walls' street tint, wave 43's and this one, at their luma
  float yBed = smoothstep(${H(f.ny[0])},${H(f.ny[1])},-yN.y)*(1.0-smoothstep(${H(f.ny[2])},${H(f.ny[3])},-yN.y))*max(smoothstep(${H(f.h[0])},${H(f.h[1])},-yN.z),smoothstep(${H(f.h[0])},${H(f.h[1])},yN.x));
  yS *= mix(vec3(1.0),${U(d)},yBed*yStone);`:``}${t===`facade`?`
  // the reveals' shade inside each upper window, and the storey cornices' shadow on the wall (street fronts)
  float yY = vMapUv.y*${H(n.below+n.cornice)}-${H(n.below)};
  float yX = (fract(vMapUv.x)-0.5)*${H(n.bay)};
  float yPy = max(fwidth(vMapUv.y)*${H(n.below+n.cornice)},0.001);
  float yPu = max(fwidth(vMapUv.x)*${H(n.bay)},0.001);
  float yR = 0.0;${i.rows.map(([e,t,n])=>`
  yR = max(yR,clamp((yY-${H(e)})/yPy+0.5,0.0,1.0)*clamp((${H(n)}-yY)/yPy+0.5,0.0,1.0)*clamp((${H(t)}-abs(yX))/yPu+0.5,0.0,1.0)*max(clamp((yY-${H(n-i.head)})/yPy+0.5,0.0,1.0),clamp((yX-${H(t-i.jamb)})/yPu+0.5,0.0,1.0)));`).join(``)}
  float yB = 0.0;${a.at.map(e=>`
  yB = max(yB,clamp((yY-${H(e-a.h)})/yPy+0.5,0.0,1.0)*clamp((${H(e)}-yY)/yPy+0.5,0.0,1.0));`).join(``)}
  float yO = 0.0;${i.rows.map(([e,t,n])=>`
  yO = max(yO,clamp((yY-${H(e)})/yPy+0.5,0.0,1.0)*clamp((${H(n)}-yY)/yPy+0.5,0.0,1.0)*clamp((${H(t)}-abs(yX))/yPu+0.5,0.0,1.0));`).join(``)}
  float yShade = (1.0-yR*${H(1-i.k)})*(1.0-(yO-yR)*${H(1-i.open)})*(1.0-yB*${H(1-a.k)}*(1.0-yO));
  yShade = mix(1.0,yShade,yStreet*(1.0-balmoral42Own));
  yS *= yShade;
  totalEmissiveRadiance *= mix(1.0,yShade,yDay);${n.south?`
  // the south side elevation's canted bay fronts turned from the light
  vec3 yW = cameraPosition - vViewPosition*mat3(viewMatrix);
  float yOff = dot(yW.xz-vec2(${H(n.south.a[0])},${H(n.south.a[1])}),vec2(${H(n.south.d[1])},${H(-n.south.d[0])}));
  yS *= mix(1.0,mix(${H(r.south.k)},${H(r.south.farK)},smoothstep(${H(r.south.far[0])},${H(r.south.far[1])},length(vViewPosition))),smoothstep(0.8,0.95,yN.z)*step(${H(r.south.reach[0])},yOff)*step(yOff,${H(r.south.reach[1])})*step(${H(r.south.y[0])},yY)*step(yY,${H(n.cornice-r.south.y[1])}));`:``}`:``}
  diffuseColor.rgb = mix(diffuseColor.rgb,max(yS,vec3(0.0)),yDay);
 }
#endif
#endif
// balmoral-tone-44-end`}var G=e=>e.toFixed(4),K={band:{h:.5,px:3.5,full:.45,k:.7,tail:1.6,tailK:.22,rise:.5},sill:{len:1,wid:1.05,k:.5,lo:.45},drip:{cell:1.15,on:.5,hw:.1,px:1.2,len:[1.4,3.6],k:[.4,.65]},warm:[1,.98,1.2],near:[.8,1.6]},Wn=(e,t)=>`fract(sin((${e})*12.9898+${G(t)}*78.233)*43758.5453)`;function Gn(e,t){let n=K,r=n.band,i=n.sill,a=n.drip,o=an.soot.at,s=t.below+t.cornice;return`
// balmoral-sun-51-begin
#if NUM_HEMI_LIGHTS > 0
#ifdef USE_MAP
 {float sDay = smoothstep(0.3,0.45,dot(hemisphereLights[0].skyColor,vec3(0.2126,0.7152,0.0722)))*(${e});
  vec3 sN = normalize((vec4(vNormal,0.0)*viewMatrix).xyz);
  float sWall = sDay*(1.0-smoothstep(0.02,0.1,abs(sN.y)));
  float sMound = sWall*(1.0-max(smoothstep(0.3,0.45,-sN.z),smoothstep(0.3,0.45,sN.x)))*max(smoothstep(0.45,0.8,sN.z),smoothstep(0.45,0.8,-sN.x));
  float sY = vMapUv.y*${G(s)}-${G(t.below)};
  float sX = (fract(vMapUv.x)-0.5)*${G(t.bay)};
  float sAx = abs(sX);
  float sU = vMapUv.x*${G(t.bay)};
  float sBi = floor(vMapUv.x);
  float sPx = max(fwidth(vMapUv.y)*${G(s)},0.001);
  float sNear = 1.0-smoothstep(${G(1/n.near[1])},${G(1/n.near[0])},sPx);
  float sOpen = 0.0;
  float sD = 0.0;${gt.rows.map(([e,t,n,r])=>`
  sD = max(sAx-${G(t)},max(${G(e)}-sY,sY-${G(n)}));${r?`
  if(sY>${G(n-t)})sD = max(length(vec2(sX,sY-${G(n-t)}))-${G(t)},${G(e)}-sY);`:``}
  sOpen = max(sOpen,clamp(-sD/sPx+0.5,0.0,1.0));`).join(``)}
  // band: under every course and the cornice, at least ${r.px} px deep, over a graded tail, heavier with height
  float sHgt = ${G(1-r.rise)}+${G(r.rise)}*clamp(sY/${G(t.cornice)},0.0,1.0);
  float sBh = max(${G(r.h)},${G(r.px)}*sPx);
  float sDb = 0.0;
  float sd = 0.0;${o.map(e=>`
  sd = ${G(e)}-sY;
  sDb = max(sDb,step(0.0,sd)*sHgt*max(${G(r.k)}*(1.0-smoothstep(${G(r.full)}*sBh,sBh,sd)),${G(r.tailK)}*exp(-sd/${G(r.tail)})));`).join(``)}
  // sill: a wash under each window sill, the window's width, its own strength per window
  float sDs = 0.0;${gt.rows.map(([e,t],n)=>`
  sd = ${G(e)}-sY;
  sDs = max(sDs,step(0.0,sd)*step(sd,${G(i.len)})*${G(i.k)}*(${G(i.lo)}+${G(1-i.lo)}*${Wn(`sBi+${G(n*17)}`,4.7)})*(1.0-smoothstep(0.5,1.0,sAx/${G(t*i.wid)}))*pow(max(0.0,1.0-sd/${G(i.len)}),1.3));`).join(``)}
  // drip: fine streaks hanging from the courses, sharp at the top, fading down, at least ${a.px} px half-wide
  float sC = floor(sU/${G(a.cell)});
  float sXc = (sC+0.2+0.6*${Wn(`sC`,4.1)})*${G(a.cell)};
  float sHw = max(${G(a.hw)},${G(a.px)}*sPx);
  float sAcross = step(${G(1-a.on)},${Wn(`sC`,2.3)})*(1.0-smoothstep(0.4*sHw,sHw,abs(sU-sXc)));
  float sDd = 0.0;${o.map((e,t)=>`
  sd = ${G(e)}-sY;
  sDd = max(sDd,step(0.0,sd)*pow(max(0.0,1.0-sd/(${G(a.len[0])}+${G(a.len[1]-a.len[0])}*${Wn(`sC+${G(t*7.3)}`,5.9)})),1.5));`).join(``)}
  sDd *= (${G(a.k[0])}+${G(a.k[1]-a.k[0])}*${Wn(`sC`,8.8)})*sAcross;
  float sSoot = 1.0-(1.0-sDb)*(1.0-sDs)*(1.0-sDd);
  float sOn = sMound*(1.0-sOpen)*sNear*step(0.0,sY)*(1.0-step(${G(t.cornice)},sY));
  diffuseColor.rgb *= mix(vec3(1.0),pow(vec3(max(1.0-sSoot,0.001)),vec3(${n.warm.map(G).join(`,`)})),sOn);
 }
#endif
#endif
// balmoral-sun-51-end`}var q=e=>e.toFixed(4),Kn={tone:{col:.75,lo:.45,hi:.75,k:.75,rise:.4,soft:.35,softPx:3,jitter:.5,block:{w:1.1,h:.6,amp:.22}},storeys:[4.3,...an.soot.at],run:{cell:1.6,on:.5,hw:.22,px:1.5,len:[1,2],k:.3},cornice:{depth:1.8,k:.2,break:[.7,.35]},cap:.7,honey:{sat:1,warm:[1,1.03,1.2]},paint:{plane:.8,damp:1,dark:[.5,.85]},street:{from:4.3,fade:.4,t:1,tint:[1.1044,.9858,.833]}},J=(e,t)=>`fract(sin((${e})*12.9898+${q(t)}*78.233)*43758.5453)`,qn=(e,t)=>t.map(t=>`step(${q(t)},${e})`).join(`+`);function Jn(e,t,n,r,i){let a=Kn,o=a.tone,s=o.block,c=a.run,l=a.cornice,u=a.honey,d=a.street,f=(e,t)=>`smoothstep(${q(o.lo)},${q(o.hi)},${q(o.col)}*${J(e,1.7)}+${q(1-o.col)}*${J(`${e}+(${t})*31.0`,3.3)})`,p=i===void 0?`
   // the paint: one tone per planar face, per band between its ledges
   float tS0 = ${qn(`tH`,[...a.storeys,...st.hotel])};
   float tKey = floor(dot(tW.xz,tN.xz)/${q(a.paint.plane)})+7.0*floor(tN.x*4.0+0.5)+13.0*floor(tN.z*4.0+0.5);
   float tLv = ${f(`tKey`,`tS0`)};
   float tRun = 0.0;
   float tBrk = 1.0;
   float tWarmK = 1.0-${q(a.paint.damp)}*smoothstep(${q(a.paint.dark[0])},${q(a.paint.dark[1])},tLv);`:`
   float tS0 = ${qn(`tH`,a.storeys)};
   float tU = vMapUv.x*${q(i)};
   float tPx = max(fwidth(tH),0.001);
   float tRow = floor(tH/${q(s.h)});
   float tQ = 2.0*(tU+${q(o.jitter)}*(${J(`tRow`,9.2)}-0.5))/${q(i)}+0.5;
   float tCc = floor(tQ);
   float tE = tQ-tCc;
   float tNb = tE<0.5 ? tCc-1.0 : tCc+1.0;
   float tLc = ${f(`tCc`,`tS0`)};
   float tLn = ${f(`tNb`,`tS0`)};
   float tBc = floor(tU/${q(s.w)}+0.5*(tRow-2.0*floor(tRow*0.5)));
   float tLv = clamp(mix(tLn,tLc,0.5+0.5*smoothstep(0.0,max(${q(o.soft)},${q(o.softPx)}*tPx),min(tE,1.0-tE)*${q(i/2)}))+${q(s.amp)}*(fract(sin(tBc*12.9898+(tRow*0.37+5.1)*78.233)*43758.5453)-0.5),0.0,1.0);
   // vertical soot runs under the courses and the cornice
   float tR = floor(tU/${q(c.cell)});
   float tXc = (tR+0.25+0.5*${J(`tR`,6.6)})*${q(c.cell)};
   float tHw = max(${q(c.hw)},${q(c.px)}*tPx);
   float tAcross = step(${q(1-c.on)},${J(`tR`,7.7)})*(1.0-smoothstep(0.5*tHw,tHw,abs(tU-tXc)));
   float tRun = 0.0;
   float tDr = 0.0;${[...a.storeys,n].map((e,t)=>`
   tDr = ${q(e)}-tH;
   tRun = max(tRun,step(0.0,tDr)*pow(max(0.0,1.0-tDr/(${q(c.len[0])}+${q(c.len[1]-c.len[0])}*${J(`tR+${q(t*5.1)}`,8.8)})),1.2));`).join(``)}
   tRun *= ${q(c.k)}*tAcross;
   float tWarmK = 1.0;
   float tBrk = ${q(l.break[1])}+${q(1-l.break[1])}*${J(`floor(tU/${q(l.break[0])})`,4.4)};`;return`
// ${r}-begin
#if NUM_HEMI_LIGHTS > 0
 {float tDay = smoothstep(0.3,0.45,dot(hemisphereLights[0].skyColor,vec3(0.2126,0.7152,0.0722)))*(${e});
  vec3 tN = normalize((vec4(vNormal,0.0)*viewMatrix).xyz);
  float tWall = tDay*(1.0-smoothstep(0.02,0.1,abs(tN.y)));
  float tStreet = max(smoothstep(0.45,0.8,-tN.z),smoothstep(0.45,0.8,tN.x));
  float tMound = tWall*(1.0-max(smoothstep(0.3,0.45,-tN.z),smoothstep(0.3,0.45,tN.x)))*max(smoothstep(0.45,0.8,tN.z),smoothstep(0.45,0.8,-tN.x));
  if (tWall > 0.0) {
   vec3 tW = cameraPosition - vViewPosition*mat3(viewMatrix);
   float tH = tW.y-${q(t)};${p}
   // the Mound faces: deeper and lighter honey columns or faces, heavier with height, soot runs, the broken band under the cornice; capped
   float tHgt = ${q(1-o.rise)}+${q(o.rise)}*clamp(tH/${q(n)},0.0,1.0);
   float tD = ${q(n)}-tH;
   float tBand = step(0.0,tD)*step(tD,${q(l.depth)})*${q(l.k)}*tBrk*pow(max(0.0,1.0-tD/${q(l.depth)}),1.5);
   float tSoot = ${q(a.cap)}*(1.0-exp(-(1.0-(1.0-${q(o.k)}*tHgt*tLv)*(1.0-tBand)*(1.0-tRun))/${q(a.cap)}));
   vec3 tC = diffuseColor.rgb*pow(vec3(max(1.0-tSoot,0.001)),mix(vec3(1.0),vec3(${u.warm.map(q).join(`,`)}),tWarmK));
   float tL = dot(tC,vec3(0.2126,0.7152,0.0722));
   tC = max(vec3(tL)+(tC-vec3(tL))*${q(u.sat)},vec3(0.0));
   diffuseColor.rgb = mix(diffuseColor.rgb,tC,tMound);
   // the street fronts above the shops: toward a neutral grey-brown at the same luma
   float tSt = tWall*tStreet*smoothstep(${q(d.from-d.fade)},${q(d.from)},tH)*${q(d.t)};
   diffuseColor.rgb = mix(diffuseColor.rgb,dot(diffuseColor.rgb,vec3(0.2126,0.7152,0.0722))*vec3(${d.tint.map(q).join(`,`)}),tSt);
  }
 }
#endif
// ${r}-end`}var Y=e=>e.toFixed(4),Yn={bands:[4.3,8.2,12.78,16.48,20.08,23.6],patch:{lo:.55,hi:.8,soft:.4,softPx:2.5,kStreet:.55,mean:.3},mound:{lo:.3,hi:.85,k:.55,rise:[.7,1.2],ease:[2,.2,.45]},proj:{from:1.12,to:1.25,keep:.75,street:1.3,mound:1.1},street:{t:1,tint:[1.283,.958,.657],proj:[1.18,.98,.74],low:[7.6,8.6,.5]},lift:{street:1.55,mound:1.08},warm:[1,1.02,1.12]},Xn=(e=>{let t=e=>(e/=255,e<=.04045?e/12.92:((e+.055)/1.055)**2.4);return .2126*t(e>>16&255)+.7152*t(e>>8&255)+.0722*t(e&255)})(F.stone),X=e=>e.map(t=>t/(.2126*e[0]+.7152*e[1]+.0722*e[2])),Zn=X(Yn.street.tint),Qn=X(Yn.street.proj),$n=(e,t)=>`fract(sin((${e})*12.9898+${Y(t)}*78.233)*43758.5453)`,er=(e,t)=>t.map(t=>`step(${Y(t)},${e})`).join(`+`);function tr(e,t,n,r,i){let a=Yn,o=a.patch,s=a.street,c=a.mound,l=a.proj,u=Xn,d=(e,t=o.lo,n=o.hi)=>{let r=`floor((eS+step(0.5,${$n(`${e}`,2.9)}))*0.5)`;return`smoothstep(${Y(t)},${Y(n)},${$n(`${e}+${r}*17.0`,5.3)})`},f=i===void 0?`
   // the paint: its projections under the cornice lifted
   float eUp = smoothstep(${Y(a.bands[0]-.4)},${Y(a.bands[0])},eH)*(1.0-smoothstep(${Y(n-.05)},${Y(n+.05)},eH));
   diffuseColor.rgb *= 1.0+(${Y(a.lift.street-1)}*eStreet+${Y(a.lift.mound-1)}*eMound)*eUp;
   diffuseColor.rgb = mix(diffuseColor.rgb,dot(diffuseColor.rgb,vec3(0.2126,0.7152,0.0722))*vec3(${Qn.map(Y).join(`,`)}),${Y(s.t)}*eStreet*eUp);`:`
   float eS = ${er(`eH`,a.bands)};
   float eU = vMapUv.x*${Y(i)};
   float eB = floor(eU/${Y(i)});
   float eE = eU-eB*${Y(i)};
   float eNb = eE<${Y(i/2)} ? eB-1.0 : eB+1.0;
   float eA = ${d(`eB`)};
   float eN = ${d(`eNb`)};
   float eMix = 0.5+0.5*smoothstep(0.0,max(${Y(o.soft)},${Y(o.softPx)}*max(fwidth(eH),0.001)),min(eE,${Y(i)}-eE));
   float eLv = mix(eN,eA,eMix);
   float eLm = mix(${d(`eNb`,c.lo,c.hi)},${d(`eB`,c.lo,c.hi)},eMix);
   // the tile's dressings: their texel over the walling's
   float eProj = 0.0;
#ifdef USE_MAP
   eProj = smoothstep(${Y(l.from)},${Y(l.to)},dot(sampledDiffuseColor.rgb,vec3(0.2126,0.7152,0.0722))/${Y(u)});
#endif
   float eW = 1.0-${Y(l.keep)}*eProj;
   float eUp = smoothstep(${Y(a.bands[0]-.4)},${Y(a.bands[0])},eH)*step(eH,${Y(n)});
   // the Mound faces: whole-bay patches, darkened warm
   float eRise = (${Y(c.rise[0])}+${Y(c.rise[1]-c.rise[0])}*clamp(eH/${Y(n)},0.0,1.0))*(1.0-${Y(c.ease[2])}*smoothstep(${Y(n-c.ease[0])},${Y(n-c.ease[1])},eH));
   vec3 eM = diffuseColor.rgb*pow(vec3(max(1.0-${Y(c.k)}*eRise*eLm*eW,0.001)),vec3(${a.warm.map(Y).join(`,`)}))*(1.0+${Y(l.mound-1)}*eProj);
   diffuseColor.rgb = mix(diffuseColor.rgb,eM,eMound*eUp);
   // the street fronts' walls: darker, whole-bay patches, a browner soot at the same luma
   float eLow = mix(${Y(s.low[2])},1.0,smoothstep(${Y(s.low[0])},${Y(s.low[1])},eH));
   vec3 eC = diffuseColor.rgb*(1.0+${Y(o.kStreet)}*(${Y(o.mean)}-eLv)*eW*eLow)*(1.0+${Y(l.street-1)}*eProj);
   eC = mix(eC,dot(eC,vec3(0.2126,0.7152,0.0722))*mix(vec3(${Zn.map(Y).join(`,`)}),vec3(${Qn.map(Y).join(`,`)}),eProj),${Y(s.t)});
   diffuseColor.rgb = mix(diffuseColor.rgb,eC,eStreet*eUp);`;return`
// ${r}-begin
#if NUM_HEMI_LIGHTS > 0
 {float eDay = smoothstep(0.3,0.45,dot(hemisphereLights[0].skyColor,vec3(0.2126,0.7152,0.0722)))*(${e});
  vec3 eNw = normalize((vec4(vNormal,0.0)*viewMatrix).xyz);
  float eWall = eDay*(1.0-smoothstep(0.02,0.1,abs(eNw.y)));
  float eStreet = eWall*max(smoothstep(0.45,0.8,-eNw.z),smoothstep(0.45,0.8,eNw.x));
  float eMound = eWall*(1.0-max(smoothstep(0.3,0.45,-eNw.z),smoothstep(0.3,0.45,eNw.x)))*max(smoothstep(0.45,0.8,eNw.z),smoothstep(0.45,0.8,-eNw.x));
  if (eWall > 0.0) {
   float eH = (cameraPosition - vViewPosition*mat3(viewMatrix)).y-${Y(t)};${f}
  }
 }
#endif
// ${r}-end`}var Z=e=>e.toFixed(4),nr={streak:{depth:.75,px:[3.5,6]},blotch:{cells:[[1,3.7],[2.6,7.9]],mix:[1,.8],dark:.45,light:.15,grey:.5,bayPx:[8,16]},tone:{sat:.72,tint:[.975,1.02,.99]}},rr=e=>e*e*(3-2*e);function ir(e,t,n){let r=Math.floor(e),i=Math.floor(t),a=rr(e-r),o=rr(t-i),s=(e,t)=>L(e+n*17,t+n*31),c=s(r,i)*(1-a)+s(r+1,i)*a,l=s(r,i+1)*(1-a)+s(r+1,i+1)*a;return c*(1-o)+l*o}function ar(e,t){let n=nr.blotch,r=0,i=0;return n.cells.forEach(([a,o],s)=>{r+=n.mix[s]*(ir(e/a,t/o,s+1)-.5),i+=n.mix[s]*.5}),r/i}function or(e){let t=nr.blotch;return e<0?1+t.dark*e:1+t.light*e}function sr(e,t=40){let n=0,r=0;for(let i=.013;i<t;i+=.037)for(let t=.05;t<e;t+=.1)n+=or(ar(i,t)),r++;return n/r}function cr(e,t){let n=nr,r=n.blotch,i=n.tone,a=gt,o=Pt,s=yt(t.bay,t.cornice),c=1/(1-o.depth*s),l=1/(1-n.streak.depth*s),u=sr(t.cornice),d=e=>`clamp(${e}/sPx+0.5,0.0,1.0)`,f=e=>`vec3(${e.map(Z).join(`,`)})`,p=(e,t)=>`fract(sin((${e})*12.9898+(${t})*78.233)*43758.5453)`,m=(e,t,n,r)=>{let i=Z(n*17),a=Z(n*31);return`
  wX = ${e}; wY = ${t}; wI = floor(wX); wJ = floor(wY); wTx = smoothstep(0.0,1.0,wX-wI); wTy = smoothstep(0.0,1.0,wY-wJ);
  wV${r} = mix(mix(${p(`wI+${i}`,`wJ+${a}`)},${p(`wI+1.0+${i}`,`wJ+${a}`)},wTx),mix(${p(`wI+${i}`,`wJ+1.0+${a}`)},${p(`wI+1.0+${i}`,`wJ+1.0+${a}`)},wTx),wTy);`};return`
// balmoral-weather-48-begin
#if NUM_HEMI_LIGHTS > 0
#ifdef USE_MAP
 {
  float sDay = smoothstep(0.3,0.45,dot(hemisphereLights[0].skyColor,vec3(0.2126,0.7152,0.0722)))*(${e});
  vec3 sN = normalize((vec4(vNormal,0.0)*viewMatrix).xyz);
  float sOn = sDay*(1.0-smoothstep(0.02,0.1,abs(sN.y)))*(1.0-balmoral42Own)*max(smoothstep(0.45,0.8,-sN.z),smoothstep(0.45,0.8,sN.x));
  float sY = vMapUv.y*${Z(t.below+t.cornice)}-${Z(t.below)};
  float sX = (fract(vMapUv.x)-0.5)*${Z(t.bay)};
  float sPx = max(max(fwidth(vMapUv.y)*${Z(t.below+t.cornice)},fwidth(vMapUv.x)*${Z(t.bay)}),0.001);
  float sAx = abs(sX);
  // the street windows' openings (wave 46's rows), left clean of the streaks and blotches
  float sOpen = 0.0;
  float sD = 0.0;${a.rows.map(([e,t,n,r])=>`
  sD = max(sAx-${Z(t)},max(${Z(e)}-sY,sY-${Z(n)}));${r?`
  if(sY>${Z(n-t)})sD = max(length(vec2(sX,sY-${Z(n-t)}))-${Z(t)},${Z(e)}-sY);`:``}
  sOpen = max(sOpen,${d(`(-sD)`)});`).join(``)}
${I(t.bay)}
  // the streaks 1.5x: wave 46's soot taken from depth ${o.depth} to ${n.streak.depth}, each face's mean held; faded where a metre draws small
  float wNear = 1.0-smoothstep(${Z(1/n.streak.px[1])},${Z(1/n.streak.px[0])},sPx);
  float wSt = mix(1.0,(${Z(l)}*(1.0-${Z(n.streak.depth)}*sSoot))/(${Z(c)}*(1.0-${Z(o.depth)}*sSoot)),wNear);
  // broad weathering by bay and storey, the mean held; faded where a bay draws under ${r.bayPx[0]} px
  float wFar = 1.0-smoothstep(${Z(t.bay/r.bayPx[1])},${Z(t.bay/r.bayPx[0])},sPx);
  float wX = 0.0;
  float wY = 0.0;
  float wI = 0.0;
  float wJ = 0.0;
  float wTx = 0.0;
  float wTy = 0.0;${r.cells.map((e,t)=>`
  float wV${t} = 0.0;`).join(``)}${r.cells.map(([e,t],n)=>m(`vMapUv.x/${Z(e)}`,`sY/${Z(t)}`,n+1,n)).join(``)}
  float wN = (${r.cells.map((e,t)=>`${Z(r.mix[t])}*(wV${t}-0.5)`).join(`+`)})/${Z(r.mix.reduce((e,t)=>e+t,0)*.5)};
  float wB = mix(1.0,(1.0+mix(${Z(r.light)},${Z(r.dark)},step(wN,0.0))*wN)/${Z(u)},wFar);
  // the stone toward sooted brown at its own luma; the darker patches greyer
  vec3 wC = diffuseColor.rgb;
  float wL = dot(wC,vec3(0.2126,0.7152,0.0722));
  vec3 wT = (vec3(wL)+(wC-vec3(wL))*${Z(i.sat)}*(1.0-${Z(r.grey)}*wFar*max(0.0,-wN)))*${f(i.tint)};
  wT *= wL/max(dot(wT,vec3(0.2126,0.7152,0.0722)),1e-4);
  diffuseColor.rgb = mix(wC,wT*mix(1.0,wSt*wB,1.0-sOpen),sOn);
 }
#endif
#endif
// balmoral-weather-48-end`}var lr={parapetPitch:3,friezePitch:2.65,post:.17,panel:.31,frameRows:[.19,.81],panelRows:[.33,.67],coping:.19,top:1.02},ur={top:-.46,sag:.25,thick:.075,end:.025,colour:5989218,fade:[.03,.08],cover:.2},dr={aa:[.045,.1],near:[.008,.03],bevel:.035,bevelShade:.3,rivet:.012,rivetPitch:.15,rivetRows:[.215,.785],chip:.07,chipRate:.86,chipSize:.22,chipColour:[.075,.07,.065],joint:.008,copeTone:.06,foot:[.19,.45,.14],under:[.8,.93,.1]},fr=new WeakMap;function pr(e,t,n,r,i,a,o){let s=fr.get(e);s||fr.set(e,s=[]);let c=lr,l=x(a),u=(e,n)=>{let r=1/0,i=0;for(let a of[t.west,t.east]){let o=0,s=0;for(let e=1;e<a.length;e++)s+=Math.hypot(a[e][0]-a[e-1][0],a[e][1]-a[e-1][1]);for(let c=1;c<a.length;c++){let l=a[c-1],u=a[c],d=u[0]-l[0],f=u[1]-l[1],p=Math.hypot(d,f),m=Math.max(0,Math.min(1,((e-l[0])*d+(n-l[1])*f)/(p*p))),h=Math.hypot(e-l[0]-m*d,n-l[1]-m*f);h<r&&(r=h,i=(o+m*p)/s*t.length),o+=p}}return i},d=(e,t,n)=>{for(let[r,i]of t)if(e>=r-1e-6&&e<=i+1e-6){let t=Math.round((i-r)/n),a=(i-r)/t;return[r+Math.min(t-1,Math.max(0,Math.floor((e-r)/a)))*a,a]}return null},f=[r[0],r[1],[r[2][0],t.length]],p=[[0,t.length]],m=new Set,h=new Map,g=t=>{let n=h.get(t);return n===void 0&&h.set(t,n=u(e.positions[3*t],e.positions[3*t+2])),n},_=t=>[0,1,2].every(n=>Math.abs(e.colors[3*t+n]-l[n])<1e-6);for(let t=0;t<e.indices.length;t+=3){let r=[e.indices[t],e.indices[t+1],e.indices[t+2]],a=r[0],l=a>=i[0]&&a<i[1]&&r.every(_),u=a>=o[0]&&a<o[1];if(!l&&!u)continue;let h=d((g(r[0])+g(r[1])+g(r[2]))/3,l?p:f,l?c.friezePitch:c.parapetPitch);if(h){for(let t of r)if(!m.has(t)){m.add(t);let r=[e.positions[3*t],e.positions[3*t+2]];s.push([t,Math.max(0,Math.min(h[1],g(t)-h[0])),h[1],e.positions[3*t+1]-n(r)])}}}}function mr(e,t){for(let[n,r,i,a]of fr.get(e)??[])t[2*n]===0&&t[2*n+1]===0&&(t[2*n]=-.1-.1*r,t[2*n+1]=1e3+10*Math.round(i*100)+a)}function hr(e,t=[0,1]){let n=e=>e.toFixed(4),r=lr,i=ur,a=dr,o=e=>`vec3(${e.map(n).join(`,`)})`,s=e=>`(1.0-step(0.003,length(vColor.rgb-${o(x(e))})))`,c=[3*.62-2.56*.52,2.56*.52-1.0332,1.0332-.8092,.8092],l=[e.frame,e.border,e.red,e.panel].map(x),u=[0,1,2].map(e=>l.reduce((t,n,r)=>t+n[e]*c[r],0)/c.reduce((e,t)=>e+t,0));return`
// north-bridge-w36-begin
if (vPaintStone.y > 500.0) {
 float n36U = -10.0*(vPaintStone.x+0.1);
 float n36Cm = floor((vPaintStone.y-995.0)/10.0);
 float n36L = n36Cm*0.01;
 float n36H = vPaintStone.y-1000.0-10.0*n36Cm;
 vec3 n36P = cameraPosition - vViewPosition*mat3(viewMatrix);
 float n36F = max(0.577*length(fwidth(n36P)),1e-4);
 vec3 n36N = normalize((vec4(vNormal,0.0)*viewMatrix).xyz);
 if (n36H < -0.1) {
  // the frieze's festoons, one from each patera to the next
  float n36V = fract(2.0*n36U/n36L-0.5);
  float n36S = sin(3.14159*n36V);
  float n36D = abs(n36H-(${n(i.top)}-${n(i.sag)}*n36S));
  float n36T = ${n(i.end)}+${n(i.thick-i.end)}*n36S;
  float n36Cov = (1.0-smoothstep(n36T-n36F,n36T+n36F,n36D))*step(abs(n36N.y),0.5);
  n36Cov = mix(n36Cov,${n(i.cover)},smoothstep(${n(i.fade[0])},${n(i.fade[1])},n36F));
  diffuseColor.rgb = mix(diffuseColor.rgb,${o(x(i.colour))},n36Cov*${s(e.band)});
 } else {
  float n36Frame = ${s(e.frame)};
  float n36Border = ${s(e.border)};
  float n36Red = ${s(e.red)};
  float n36Panel = ${s(e.panel)};
  float n36Cope = ${s(e.coping)};
  float n36Up = step(abs(n36N.y),0.5);
  float n36Near = 1.0-smoothstep(${n(a.near[0])},${n(a.near[1])},n36F);
  float n36M = 1.0;
  // the panel sunk in a shadowed ring
  float n36E = min(min(n36U-${n(r.panel)},n36L-${n(r.panel)}-n36U),min(n36H-${n(r.panelRows[0])},${n(r.panelRows[1])}-n36H));
  n36M -= ${n(a.bevelShade)}*n36Panel*n36Up*(1.0-smoothstep(0.0,${n(a.bevel)},n36E))*n36Near;
  // rivets on the frame above and below the panel, lit on top
  float n36Rx = (fract(n36U/${n(a.rivetPitch)})-0.5)*${n(a.rivetPitch)};
  float n36Ry = min(abs(n36H-${n(a.rivetRows[0])}),abs(n36H-${n(a.rivetRows[1])}));
  float n36Rd = length(vec2(n36Rx,n36Ry));
  float n36Riv = (1.0-smoothstep(${n(a.rivet)}-n36F,${n(a.rivet)}+n36F,n36Rd))*n36Frame*n36Up*step(${n(r.post)},n36U)*step(n36U,n36L-0.12)*(1.0-smoothstep(${n(a.near[0]*.5)},${n(a.near[0])},n36F));
  float n36Dy = mix(n36H-${n(a.rivetRows[1])},n36H-${n(a.rivetRows[0])},step(abs(n36H-${n(a.rivetRows[0])}),abs(n36H-${n(a.rivetRows[1])})));
  n36M *= 1.0+n36Riv*mix(-0.25,0.3,step(0.0,n36Dy));
  // chipped paint on the blue down to dark primer, ragged, more toward the foot
  vec2 n36Q = vec2(n36U+dot(n36P.xz,vec2(0.013,0.017)),n36H)/${n(a.chip)};
  vec2 n36I = floor(n36Q);
  float n36Hs = fract(sin(dot(n36I,vec2(127.1,311.7))+dot(floor(n36P.xz/9.0),vec2(3.1,7.7)))*43758.5453);
  vec2 n36O = vec2(fract(n36Hs*13.7),fract(n36Hs*71.3))*0.5+0.25;
  vec2 n36Cd = (fract(n36Q)-n36O)*${n(a.chip)};
  // ragged, not round: the edge wanders with the angle round the chip's centre
  float n36Cr = length(n36Cd)/(0.65+0.25*sin(3.0*atan(n36Cd.y,n36Cd.x)+6.0*n36Hs)+0.12*sin(7.0*atan(n36Cd.y,n36Cd.x)+17.0*n36Hs));
  float n36Rate = ${n(a.chipRate)}-0.12*(1.0-smoothstep(0.19,0.4,n36H));
  float n36Cs = ${n(a.chipSize*a.chip)}*(n36Hs-n36Rate)/(1.0-n36Rate)+0.004;
  float n36Chip = step(n36Rate,n36Hs)*(1.0-smoothstep(n36Cs-n36F,n36Cs+n36F,n36Cr));
  diffuseColor.rgb = mix(diffuseColor.rgb,${o(a.chipColour)},n36Chip*n36Frame*n36Up*n36Near);
  // the coping jointed at the bay's ends and middle
  float n36J = min(min(n36U,n36L-n36U),abs(n36U-0.5*n36L));
  n36M *= 1.0-0.45*n36Cope*(1.0-smoothstep(${n(a.joint)},${n(a.joint)}+n36F,n36J))*n36Near;
  // each coping stone its own tone (the bay found from the bridge's axis, the half from the joint)
  float n36Bay = floor(dot(n36P.xz,vec2(${n(t[0])},${n(t[1])}))-n36U+0.5)+step(0.5*n36L,n36U)*0.5;
  n36M *= 1.0+${n(a.copeTone)}*n36Cope*(2.0*fract(sin(n36Bay*12.9898+3.1)*43758.5453)-1.0)*(1.0-smoothstep(${n(a.near[1])},${n(2*a.near[1])},n36F));
  // grime up from the footway and under the coping
  float n36G = (1.0-smoothstep(${n(2*a.near[0])},${n(a.near[1])},n36F))*n36Up;
  n36M *= 1.0-n36G*(${n(a.foot[2])}*(1.0-smoothstep(${n(a.foot[0])},${n(a.foot[1])},n36H))+${n(a.under[2])}*smoothstep(${n(a.under[0])},${n(a.under[1])},n36H)*(1.0-n36Cope));
  diffuseColor.rgb *= n36M;
  // far off, the frame, border, red and panel at their mean
  diffuseColor.rgb = mix(diffuseColor.rgb,${o(u)},smoothstep(${n(a.aa[0])},${n(a.aa[1])},n36F)*min(n36Frame+n36Border+n36Red+n36Panel,1.0));
 }
}
// north-bridge-w36-end`}var Q=e=>e.toFixed(4),gr=`vec3(0.2126,0.7152,0.0722)`,_r=e=>`fract(sin(dot(${e},vec2(127.1,311.7)))*43758.5453)`,vr={level:z.level*In.gain,channel:.07,arris:.06,px:1,root:.38,under:.72,top:1.3,perp:.74,far:[.08,.45,.16],head:.95,foot:.76,fall:5,streak:[1.1,5],amp:.16,fadeIn:1.5};function yr(e,t,n,r=vr){let i=Pe,a=x(i.stone[0]),o=.2126*a[0]+.7152*a[1]+.0722*a[2],s=i.bed[0]+E.shadow[0]+.01;return`
// north-pierface-w48-begin
if (abs(vPaintStone.x-${Q(i.fine)}) < 0.005) {
 vec3 p48W = cameraPosition - vViewPosition*mat3(viewMatrix);
 vec3 p48N = normalize((vec4(vNormal,0.0)*viewMatrix).xyz);
 if (abs(p48N.y) < 0.5) {${e.map(e=>`
  {
   vec2 p48D = p48W.xz-vec2(${Q(e.c[0])},${Q(e.c[1])});
   float p48T = dot(p48D,vec2(${n.map(Q).join(`,`)}));
   float p48Cap = (p48T > 0.0 ? ${Q(e.cap[0])} : ${Q(e.cap[1])})-${Q(s)};
   if (abs(dot(p48D,vec2(${t.map(Q).join(`,`)}))) < ${Q(e.along)} && abs(p48T) < ${Q(e.across)} && p48W.y < p48Cap) {
    float p48Y = p48W.y-vPaintStone.y;
    float p48Row = floor(p48Y/${Q(i.fine)});
    float p48A = dot(p48W.xz,normalize(vec2(-p48N.z,p48N.x)+vec2(0.00001,0.0)));
    float p48F = max(max(fwidth(p48A),fwidth(p48Y)),1e-4);
    float p48V = fract(p48Y/${Q(i.fine)})*${Q(i.fine)};
    float p48U = fract(p48A/${Q(i.block)}+0.5*(p48Row-2.0*floor(p48Row/2.0)))*${Q(i.block)};
    float p48Lo = min(p48V,${Q(i.fine)}-p48V);
    float p48Si = min(p48U,${Q(i.block)}-p48U);
    float p48C = max(${Q(r.channel)},${Q(r.px)}*p48F)*0.5;
    float p48R = max(${Q(r.arris)},${Q(r.px)}*p48F);
    float p48Arr = p48V < ${Q(i.fine/2)} ? ${Q(r.under)} : ${Q(r.top)};
    float p48M = mix(p48Arr,1.0,smoothstep(p48C+p48R-0.5*p48F,p48C+p48R+0.5*p48F,p48Lo));
    p48M = mix(${Q(r.root)},p48M,smoothstep(p48C-0.5*p48F,p48C+0.5*p48F,p48Lo));
    p48M *= mix(${Q(r.perp)},1.0,smoothstep(0.25*p48F,0.75*p48F+0.01,p48Si));
    p48M = mix(p48M,1.0,${Q(r.far[1])}*smoothstep(${Q(r.far[0])},${Q(r.far[2])},p48F));
    float p48Dn = max(p48Cap-p48W.y,0.0);
    p48M *= mix(${Q(r.head)},${Q(r.foot)},smoothstep(0.0,${Q(r.fall)},p48Dn));
    vec2 p48G = vec2(p48A/${Q(r.streak[0])},p48Dn/${Q(r.streak[1])});
    vec2 p48I = floor(p48G);
    vec2 p48H = fract(p48G);
    p48H = p48H*p48H*(3.0-2.0*p48H);
    float p48Q = mix(mix(${_r(`p48I`)},${_r(`p48I+vec2(1.0,0.0)`)},p48H.x),mix(${_r(`p48I+vec2(0.0,1.0)`)},${_r(`p48I+vec2(1.0,1.0)`)},p48H.x),p48H.y);
    p48M *= 1.0+${Q(r.amp)}*(2.0*p48Q-1.0)*smoothstep(0.0,${Q(r.fadeIn)},p48Dn);
    diffuseColor.rgb *= ${Q(o*r.level)}*p48M/max(dot(diffuseColor.rgb,${gr}),1e-3);
   }
  }`).join(``)}
 }
}
// north-pierface-w48-end`}var br=[h.balmoral.id,_.balmoralBody.id,_.princesMall.id],$=e=>e.map(e=>[e[0],e[1]]),xr=e=>Rt($(_.waverleySteps.ring),e),Sr={any:9,west:19.5};function Cr(e,t,n,r){let i=(e,t,n)=>{let r=[1/0,1/0],i=[-1/0,-1/0];for(let a=t;a<n;a++){let t=e[3*a],n=e[3*a+2];r[0]=Math.min(r[0],t),r[1]=Math.min(r[1],n),i[0]=Math.max(i[0],t),i[1]=Math.max(i[1],n)}return{lo:r,hi:i}},a=i(r,0,r.length/3),o=n.map(([e,n])=>i(t,e,n)),s=(e,t,n)=>[0,1].every(r=>e.lo[r]<=t.hi[r]+n&&t.lo[r]<=e.hi[r]+n),c=n.map((e,t)=>t),l=e=>c[e]===e?e:c[e]=l(c[e]);for(let e=0;e<n.length;e++)for(let t=e+1;t<n.length;t++)s(o[e],o[t],.25)&&(c[l(e)]=l(t));let u=new Set;o.forEach((e,t)=>{(s(e,a,Sr.any)||e.hi[0]<a.lo[0]&&s(e,a,Sr.west))&&u.add(l(t))});let d=[];return n.forEach(([t,n],r)=>{if(!u.has(l(r)))return;for(let r=t;r<n;r++)e[2*r+1]=1;let i=o[r];d.push({min:[...i.lo],max:[...i.hi]})}),d}function wr(t,n=t,i=null){let a=i?.uncut??t,o=new s;o.name=`waverley-frontage`;let l={drawCalls:0,triangles:0},d=[],f=[],p=[],m=(e,t,n)=>{if(!e.triangles)return;let r=e.build(),i=new u(r,t);return i.name=n,o.add(i),d.push(r),l.drawCalls++,l.triangles+=e.triangles,r},g=e=>(f.push(e),e),ee=new C({uv:!1}),te=new C,v=new C({colored:!0}),y=new C({colored:!0}),ne=new C,ie=new C,ae=new C,oe=new C({uv:!1}),b=e=>{let t=[...e].sort((e,t)=>e[1]-t[1]),r=t[0],i=t.at(-1),a=n.heightAt(...r),o=n.heightAt(...i);return e=>a+(o-a)*Math.max(0,Math.min(1,(e[1]-r[1])/(i[1]-r[1])))},[S,se]=h.bridges.map(e=>$(e.ring)),w=ve(se,n);for(let[e,t]of[[S,b(S)],[se,w]])Ce(te,e,e=>t(e)-1,t);let E=$(_.northBridgePierSeat.ring),O=b(S),k=we(v,{ring:S,deck:O,ground:e=>t.rangeUnder(e,2).min,seatTop:t.rangeUnder(E,4).min+_.northBridgePierSeat.height}),A=((e,t)=>{let n=Math.hypot(t[0]-e[0],t[1]-e[1]);return[(t[0]-e[0])/n,(t[1]-e[1])/n]})(k.frame.at(0,.5),k.frame.at(k.frame.length,.5)),Se=((e,t)=>{let n=Math.hypot(t[0]-e[0],t[1]-e[1]);return[(t[0]-e[0])/n,(t[1]-e[1])/n]})(k.frame.at(k.frame.length/2,1),k.frame.at(k.frame.length/2,0)),Ae=v.count;pr(v,k.frame,O,Ne.spans,[0,k.archEnd],Oe.band,[k.archEnd,Ae]);let Ge=Be(v,S,t),Ke=v.count,qe=He(v,{ring:se,deck:w,columns:_.waverleyBridgeColumns,ground:(e,n)=>t.heightAt(e,n)});xe(v,Ke,w),pe(v,qe.frame,w);let Je=Ve(ee,se,w,(e,n)=>t.heightAt(e,n)),Ye=le(v,(e,n)=>t.heightAt(e,n)),Xe=$(_.princesMall.ring),Ze=[...Xe].sort((e,t)=>e[1]-t[1])[0],Qe=new C({colored:!0}),$e=rn(v,{ring:Xe,holes:_.princesMall.holes.map($),roof:n.heightAt(...Ze),foot:a.rangeUnder(Xe,4).min-.15,ground:(e,n)=>t.heightAt(e,n),covered:$(_.waverleySteps.ring),lit:Qe}),M=Xt(v,oe,{glow:$e.litRanges,ring:$(_.waverleySteps.ring),ground:t,mall:Xe,mallRoof:$e.roof,plan:i,hotel:[$(_.balmoralBody.ring),$(h.balmoral.ring)]},Qe),et=$(h.balmoral.ring),N=$(_.balmoralBody.ring),tt=[...et].sort((e,t)=>e[1]-t[1])[0],P=t.heightAt(...tt),nt={towerRing:et,bodyRing:N,P,foot:a.rangeUnder(N,4).min-.15},rt={facade:ne,tower:ie,paint:v,spire:y,dial:ae},it=v.count,at=bt(rt,nt,h.balmoral.clockDiameter/2),st=v.count,ct=v.count,I=xt(rt,nt,at);Ft(rt,Dt(N,R.bay),{P,bay:R.bay,top:P+R.cornice,v:e=>(e-P+R.below)/(R.below+R.cornice),stone:x(F.stone),cornice:x(F.cornice),shade:x(F.headShade)}),Vn(v,N,{P,cornice:x(F.cornice),shade:x(F.headShade)});let gt=v.count,vt=[],{centre:yt,along:St,back:Pt,half:L}=lt(et);for(let[e,t]of[[[-Pt[0],0,-Pt[2]],L[1]],[Pt,L[1]],[[-St[0],0,-St[2]],L[0]],[St,L[0]]])vt.push({centre:[yt[0]+e[0]*(t+.06),P+R.tower.dial,yt[1]+e[2]*(t+.06)],normal:e,up:[0,1,0],radius:h.balmoral.clockDiameter/2,show:An,handWide:gn.hands});o.userData.clockDials=vt;let Rt=g(re(`asphalt`).clone());Rt.color.multiplyScalar(Re);{let e=je,t=qe.frame,n=ze.at(t.length).flatMap(e=>ze.sides.map(n=>t.at(e,n))),r=()=>Fe.level.value>.003;Rt.userData.wbDeckNight=!0,Rt.onBeforeCompile=t=>{r()&&(t.uniforms.uWbDeckNight=Fe.level,t.vertexShader=t.vertexShader.replace(`#include <common>`,`#include <common>
varying vec3 vWbDeckWorld;`).replace(`#include <project_vertex>`,`#include <project_vertex>
vWbDeckWorld=(modelMatrix*vec4(transformed,1.0)).xyz;`),t.fragmentShader=t.fragmentShader.replace(`#include <common>`,`#include <common>
varying vec3 vWbDeckWorld;
uniform float uWbDeckNight;`).replace(`#include <emissivemap_fragment>`,`#include <emissivemap_fragment>
// wb-deck-pool-begin
float wbDeckPool = 0.0;${n.map(([t,n])=>`\nwbDeckPool += max(0.0,exp(-dot(vWbDeckWorld.xz-vec2(${t.toFixed(2)},${n.toFixed(2)}),vWbDeckWorld.xz-vec2(${t.toFixed(2)},${n.toFixed(2)}))/${(e.reach**2).toFixed(1)})-0.03);`).join(``)}
totalEmissiveRadiance += uWbDeckNight*vec3(${e.colour.join(`,`)})*diffuseColor.rgb*${(e.gain/Re).toFixed(4)}*min(wbDeckPool,1.0);
// wb-deck-pool-end`))},Rt.customProgramCacheKey=()=>`waverley-bridge-decks`+(r()?`+wb-deck-pool`:``)}let Qt=g(new e({vertexColors:!0})),nn={frieze:x(F.frieze),cornice:x(F.cornice),headShade:x(F.headShade)},an=(([e,t,n])=>.2126*e+.7152*t+.0722*n)(x(F.stone)),_n={P,edges:I.attic,ne:I.corners.ne,cornice:R.cornice,pane:x(F.pane),lead:x(F.lead)},z={P,tower:yt},In={P,bay:R.bay,south:Dt(N,R.bay)},B={P,ne:I.corners.ne,tile:R,lead:x(F.lead),shops:ut(ne,P,I.corners.ne)},zn=[Math.min(...N.map(e=>e[0])),Math.min(...N.map(e=>e[1])),Math.max(...N.map(e=>e[0])),Math.max(...N.map(e=>e[1]))],V=At(P,zn,[x(F.slate),x(pt.colour)],Pe.fine,x(Pe.dressing)),H=()=>Fe.level.value>.003,U=Le,W=e=>e.toFixed(3),G=`
// paint-stone-begin
if (vPaintStone.x > 0.0) {
 vec3 psWorld = cameraPosition - vViewPosition*mat3(viewMatrix);
 vec3 psN = normalize((vec4(vNormal,0.0)*viewMatrix).xyz);
 if (abs(psN.y) < 0.5) {
  float psC = vPaintStone.x, psB = ${W(U.block)}*psC, rows = (psWorld.y-vPaintStone.y)/psC, row = floor(rows);
  float a = dot(psWorld.xz,normalize(vec2(-psN.z,psN.x))) + 0.5*psB*mod(row,2.0), k = floor(a/psB);
  vec2 edge = vec2(min(fract(a/psB),1.0-fract(a/psB))*psB, min(fract(rows),1.0-fract(rows))*psC);
  vec2 fw = max(vec2(fwidth(a),fwidth(rows)*psC),vec2(1e-4));
  vec2 line = (1.0-smoothstep(vec2(${W(U.joint/2)})-fw,vec2(${W(U.joint/2)})+fw,edge))*(1.0-smoothstep(vec2(${W(U.fade[0])}),vec2(${W(U.fade[1])}),fw));
  float tone = 1.0+${W(U.blockTone)}*(2.0*fract(sin(dot(vec2(row,k),vec2(127.1,311.7)))*43758.5453)-1.0);
  diffuseColor.rgb *= tone*mix(1.0,${W(U.shade)},max(line.x,line.y));
 }
}
${_t(`step(vPaintStone.x,-0.5)`)}
${Et(`step(vPaintStone.x,-0.5)`,P,`step(1.5,vPaintStone.y)`)}
// paint-stone-end`;Qt.onBeforeCompile=e=>{let t=H();t&&(e.uniforms.uRearColumnNight=Fe.level),e.vertexShader=e.vertexShader.replace(`#include <common>`,`#include <common>
attribute float bridgeSun;
varying float vBridgeSun;
attribute vec2 paintStone;
varying vec2 vPaintStone;`+(t?`
attribute float rearColumn;
varying float vRearColumn;`:``)).replace(`#include <begin_vertex>`,`#include <begin_vertex>
vBridgeSun=bridgeSun;vPaintStone=paintStone;`+(t?`vRearColumn=rearColumn;`:``)),e.fragmentShader=e.fragmentShader.replace(`#include <common>`,`#include <common>
varying float vBridgeSun;
varying vec2 vPaintStone;`+(t?`
varying float vRearColumn;
uniform float uRearColumnNight;`:``)).replace(`#include <color_fragment>`,`#include <color_fragment>`+G+ue(qe.frame.length)+ft()+(t?``:ht(`step(vPaintStone.x,-0.5)*(1.0-step(1.5,vPaintStone.y))`)+Ht(`step(vPaintStone.x,-0.5)`,P,`step(1.5,vPaintStone.y)`)+Me()+ce()+be()+me(Ie(_.waverleyBridgeColumns,ye.s))+V+Mt()+dt(P,x(F.lead))+En(`step(vPaintStone.x,-0.5)`)+wn(P)+fn(`step(vPaintStone.x,-0.5)`,P)+cn(`step(vPaintStone.x,-0.5)*(1.0-step(1.5,vPaintStone.y))`,P,!1,x(tn.colour))+$t(`step(vPaintStone.x,-0.5)*(1.0-step(1.5,vPaintStone.y))`,P,an,!1)+Zt(`step(vPaintStone.x,-0.5)*(1.0-step(1.5,vPaintStone.y))`,P,!1,x(F.frieze),I.splays)+zt(`step(vPaintStone.x,-0.5)*(1.0-step(1.5,vPaintStone.y))`,P,!1,nn,`step(vPaintStone.x,-0.5)`)+mt([x(F.slate),x(pt.colour)])+Sn(`step(vPaintStone.x,-0.5)`,P,`paint`,{stone:x(F.stone),bowSlate:x(pt.colour)})+On(`step(vPaintStone.x,-0.5)`,P,`paint`,{paint:{bowSlate:x(pt.colour),lead:x(F.lead),pane:x(F.pane),box:zn}})+un(`step(vPaintStone.x,-0.5)*(1.0-step(1.5,vPaintStone.y))`,{P,y1:P+R.cornice+.6,edges:I.attic,west:I.corners.west,dome:R.westDome,lead:x(F.lead),pane:x(F.pane)})+jt(`step(vPaintStone.x,-0.5)*(1.0-step(1.5,vPaintStone.y))`,`paint`,_n)+Tn(`step(vPaintStone.x,-0.5)`,`paint`,B)+Cn(`step(vPaintStone.x,-0.5)`,`paint`,z)+Bn(`step(vPaintStone.x,-0.5)`,`paint`,z)+Lt(`step(vPaintStone.x,-0.5)*(1.0-step(1.5,vPaintStone.y))`,`paint`,In)+vn(`step(vPaintStone.x,-0.5)*(1.0-step(1.5,vPaintStone.y))`,`paint`,{P})+It(`step(vPaintStone.x,-0.5)*(1.0-step(1.5,vPaintStone.y))`,`paint`,{below:R.below,cornice:R.cornice,bay:R.bay})+Un(`step(vPaintStone.x,-0.5)*(1.0-step(1.5,vPaintStone.y))`,`paint`,{below:R.below,cornice:R.cornice,bay:R.bay})+hr({...Te,coping:15657174,band:Oe.band},A)+T(de(k.frame,O),A,Se)+he()+D(Te,A)+Ln(de(k.frame,O),A,Se)+Mn()+Pn(Rn(k.frame,O),A,Se)+Nn(de(k.frame,O),A,Se)+jn()+Fn()+yr(de(k.frame,O),A,Se)+yn(`step(vPaintStone.x,-0.5)*(1.0-step(1.5,vPaintStone.y))`,P,R.cornice)+Jt(`step(vPaintStone.x,-0.5)*step(1.5,vPaintStone.y)`,P,R.cornice,R.tower.shaft)+Jn(`step(vPaintStone.x,-0.5)*(1.0-step(1.5,vPaintStone.y))`,P,R.cornice,`balmoral-paint-tone-52`)+tr(`step(vPaintStone.x,-0.5)*(1.0-step(1.5,vPaintStone.y))`,P,R.cornice,`balmoral-paint-eastfront-53`))),t&&(e.fragmentShader=e.fragmentShader.replace(`#include <color_fragment>`,`#include <color_fragment>\n if(vRearColumn>1.5)discard;// wave 10: North Bridge's arcade backs, not drawn after dark (NORTH_ARCADE_BACK_FLAG)\n diffuseColor.rgb*=mix(1.0,${Fe.dark.toFixed(3)},vRearColumn*uRearColumnNight);`)),e.fragmentShader=e.fragmentShader.replace(`#include <lights_fragment_end>`,`#include <lights_fragment_end>
#if NUM_DIR_LIGHTS > 0
 if(vBridgeSun>0.0){vec3 keyColour=directionalLights[0].color;float warm=clamp(4.0*(keyColour.r-keyColour.b)/max(keyColour.r,1e-3),0.0,1.0);
  vec3 upView=normalize((viewMatrix*vec4(0.0,1.0,0.0,0.0)).xyz);
  reflectedLight.directDiffuse+=vBridgeSun*warm*max(dot(upView,directionalLights[0].direction),0.0)*keyColour*BRDF_Lambert(diffuseColor.rgb);}
#endif`+(t?``:`
// wave 24 (waverley-frontage-bridges.ts WAVERLEY_PARAPET_INNER): by day the parapet's deck-side faces, marked negative so the night's
// outward (step 0.25) and deck-side (under 0.001) pools read them as before, take that share of the warm sun too
#if NUM_DIR_LIGHTS > 0
 if(vBridgeSun<0.0){vec3 keyColour=directionalLights[0].color;float warm=clamp(4.0*(keyColour.r-keyColour.b)/max(keyColour.r,1e-3),0.0,1.0);
  vec3 upView=normalize((viewMatrix*vec4(0.0,1.0,0.0,0.0)).xyz);
  reflectedLight.directDiffuse-=vBridgeSun*warm*max(dot(upView,directionalLights[0].direction),0.0)*keyColour*BRDF_Lambert(diffuseColor.rgb);}
#endif`))},Qt.customProgramCacheKey=()=>`waverley-frontage-bridge-sun`+(H()?`+rear-column-night`:``);let K=e=>(e&&p.push(e),e),Wn=K(ot(R.bay)),q=K(ln(R.bay)),Kn=K(ot(R.bay,!0)),J=K(ln(R.bay,!0)),qn=K(Ct()),Y=K(Ot(2*L[0])),Yn=g(new e({map:qn,color:qn?16777215:F.stone}));Yn.onBeforeCompile=e=>{e.uniforms.uBalGround42={value:Wn},e.uniforms.uBalUpper42={value:q},e.uniforms.uBalGround42Day={value:Kn},e.uniforms.uBalUpper42Day={value:J};let t=H()?``:`Day`;e.fragmentShader=e.fragmentShader.replace(`#include <common>`,`#include <common>\nuniform sampler2D uBalGround42${t};\nuniform sampler2D uBalUpper42${t};`).replace(`#include <map_fragment>`,`#include <map_fragment>`+qt(R,B.shops,`uBalGround42`+t)+mn(R,I.attic[0],`uBalUpper42`+t)+kn(!H())+(H()?``:Ht(`1.0`,P,`0.0`)+Bt(bn(R.below,R.cornice))+Bt(Kt(R.below,R.cornice))+Yt(R.below,R.cornice,R.bay)+En(`1.0`)+fn(`1.0`,P)+cn(`1.0`,P,{cornice:R.cornice,bay:R.bay})+$t(`1.0`,P,an,{cornice:R.cornice,bay:R.bay,group:Wt.bays.group})+Zt(`1.0`,P,!0,x(F.frieze),I.splays)+zt(`1.0`,P,!0,nn)+Sn(`1.0`,P,`facade`)+en(On(`1.0`,P,`facade`,{tile:{...R,eastFrom:[...N].sort((e,t)=>e[1]-t[1])[0][0]-.1}}))+jt(`1.0`,`facade`,_n)+Tn(`1.0`,`facade`,B)+Cn(`1.0`,`facade`,z)+Bn(`1.0`,`facade`,z)+Lt(`1.0`,`facade`,In)+vn(`1.0`,`facade`,{P})+It(`1.0`,`facade`,{below:R.below,cornice:R.cornice,bay:R.bay,south:In.south})+Un(`1.0`,`facade`,{below:R.below,cornice:R.cornice,bay:R.bay,south:In.south})+pn(`1.0`,{below:R.below,cornice:R.cornice,bay:R.bay,band:Hn.bands})+Nt(`1.0`,{below:R.below,cornice:R.cornice,bay:R.bay,sites:I.reliefW46})+cr(`1.0`,{below:R.below,cornice:R.cornice,bay:R.bay})+Gt(`1.0`,{below:R.below,cornice:R.cornice,bay:R.bay})+hn(`1.0`,{below:R.below,cornice:R.cornice,bay:R.bay})+Gn(`1.0`,{below:R.below,cornice:R.cornice,bay:R.bay})+Jn(`1.0`,P,R.cornice,`balmoral-tone-52`,R.bay)+tr(`1.0`,P,R.cornice,`balmoral-eastfront-53`,R.bay)))},Yn.customProgramCacheKey=()=>`waverley-balmoral-weathering`+(H()?`+w18`:``);let Xn=g(new e({map:Y,color:Y?16777215:F.stone}));Xn.onBeforeCompile=e=>{e.fragmentShader=e.fragmentShader.replace(`#include <map_fragment>`,`#include <map_fragment>`+_t()+Et(`1.0`,P,`1.0`)+(H()?``:Ht(`1.0`,P,`1.0`)+En(`1.0`)+fn(`1.0`,P)+zt(`1.0`,P,`tower`,nn)+Sn(`1.0`,P,`tower`)+On(`1.0`,P,`tower`)+Tn(`1.0`,`tower`,B)+Cn(`1.0`,`tower`,z)+Bn(`1.0`,`tower`,z)+vn(`1.0`,`tower`,{P})+It(`1.0`,`tower`,{below:R.below,cornice:R.cornice,bay:R.bay})+Un(`1.0`,`tower`,{below:R.below,cornice:R.cornice,bay:R.bay})+Jt(`1.0`,P,R.cornice,R.tower.shaft)+Ut(`1.0`,P)))},Xn.customProgramCacheKey=()=>`waverley-balmoral-tower-street`+(H()?``:`+w21`);let X=g(re(`concrete`).clone());X.color.setHex(15657169),X.emissive.copy(X.color).multiplyScalar(wt),X.polygonOffset=!0,X.polygonOffsetFactor=-2,X.polygonOffsetUnits=-2,X.userData.dialNight=!0,X.onBeforeCompile=e=>{e.fragmentShader=e.fragmentShader.replace(`#include <color_fragment>`,`#include <color_fragment>`+on(vt,h.balmoral.clockDiameter/2,H()))},X.customProgramCacheKey=()=>`waverley-balmoral-dial`+(H()?`+w35-night`:`+w34`),m(te,Rt,`waverley-bridge-decks`);let Zn=m(v,Qt,`waverley-frontage-structure`),Qn=new Float32Array(v.count);for(let e=0;e<k.archEnd;e++)Qn[e]=O([v.positions[3*e],v.positions[3*e+2]]);for(let e=k.archEnd;e<Ae;e++)Qn[e]=-O([v.positions[3*e],v.positions[3*e+2]]);Zn?.setAttribute(`northBridgeDeck`,new r(Qn,1)),Zn?.setAttribute(`bridgeSun`,new r(De(v),1)),Zn?.setAttribute(`rearColumn`,new r(Ee(v),1));{let e=Ue(v);mr(v,e),fe(v,e),_e(v,e);let t=e=>v.colors[3*e]>1.2*v.colors[3*e+2]+.005;for(let n=ct;n<gt;n++)t(n)&&(e[2*n]=-1);for(let n=it;n<st;n++)t(n)&&v.positions[3*n+1]<=P+Math.max(R.tower.turret,R.tower.gable+.6,R.tower.lantern[1]+.1)+.01&&(e[2*n]=-1);I.towerStacks=Cr(e,v.positions,I.stacks,ie.positions);for(let t=it;t<st;t++)e[2*t+1]=2;kt(e,v.positions,v.colors,ct,gt,x(F.pane),P+R.cornice+.3),Zn?.setAttribute(`paintStone`,new r(e,2))}m(ne,Yn,`waverley-balmoral-facade`),m(ie,Xn,`waverley-balmoral-tower`),m(oe,g(new e({color:13623516,transparent:!0,opacity:.32,depthWrite:!1,side:2})),`waverley-steps-canopy`),m(y,Qt,`waverley-balmoral-spire-and-hands`)?.setAttribute(`northBridgeDeck`,new r(new Float32Array(y.count),1)),o.getObjectByName(`waverley-balmoral-spire-and-hands`)?.geometry.setAttribute(`bridgeSun`,new r(new Float32Array(y.count),1)),o.getObjectByName(`waverley-balmoral-spire-and-hands`)?.geometry.setAttribute(`rearColumn`,new r(new Float32Array(y.count),1)),o.getObjectByName(`waverley-balmoral-spire-and-hands`)?.geometry.setAttribute(`paintStone`,new r(new Float32Array(2*y.count),2)),m(ae,X,`waverley-balmoral-clock-dials`);let $n=g(new c({color:0,transparent:!0,opacity:j.opacity,depthWrite:!1,vertexColors:!0}));$n.onBeforeCompile=e=>{e.vertexShader=e.vertexShader.replace(`#include <common>`,`#include <common>
attribute float shadeAlpha;
varying float vShadeAlpha;`).replace(`#include <begin_vertex>`,`#include <begin_vertex>
vShadeAlpha=shadeAlpha;`),e.fragmentShader=e.fragmentShader.replace(`#include <common>`,`#include <common>
varying float vShadeAlpha;`).replace(`#include <alphamap_fragment>`,`#include <alphamap_fragment>
diffuseColor.a*=vShadeAlpha;
`+We()+dn())},$n.customProgramCacheKey=()=>`waverley-bridge-shade`;{let e=m(ee,$n,`waverley-bridge-shade`);e?.setAttribute(`shadeAlpha`,new r(Je.alpha,1)),e?.setAttribute(`color`,new r(Float32Array.from({length:3*Je.glow.length},(e,t)=>Je.glow[Math.floor(t/3)]),3))}o.add(Ye.mesh),d.push(Ye.mesh.geometry),f.push(Ye.mesh.material),l.drawCalls++,l.triangles+=Ye.triangles;{let t=g(new e({vertexColors:!0}));ge(t,sn.skin,M.lining.top,H);{let e=Dn(M.struts,M.frame.at(.5*(M.treads[0].s0+M.treads[0].s1),.5)),n=e.flatMap(e=>[e[0],e[1]]);xn(t,e,H,{x:n.reduce((e,t)=>e+t[0],0)/(n.length||1),z:n.reduce((e,t)=>e+t[2],0)/(n.length||1),y:M.treads[0].y},[sn.tree,ke],Vt(M.struts))}m(Qe,t,`waverley-steps-wall`)?.setAttribute(`stepsPool`,new r(M.pool,2)).setAttribute(`mallWindow`,new r(Tt(Qe,$e.litRanges),2))}o.userData.frontage={shops:B.shops,northBridge:k,southFacades:Ge,waverleyBridge:{...qe,shade:Je,deck:w,garden:Ye.trees},mall:$e,steps:M,hotel:I,turrets:[[-1,-1],[1,-1],[1,1],[-1,1]].map(([e,t])=>[0,2].map(n=>(n?yt[1]:yt[0])+St[n]*e*(L[0]-.3)+Pt[n]*t*(L[1]-.3))),hotelPaint:[ct,gt],P};let er=!1;return{group:o,stats:l,omitBuildingIds:[...br],dispose(){if(!er){er=!0,o.removeFromParent();for(let e of d)e.dispose();for(let e of f)e.dispose();for(let e of p)e.dispose();o.clear()}}}}var[{default:Tr},{default:Er}]=await Promise.all([B(()=>import(`./waverley-scene-CudMq_ar.js`),__vite__mapDeps([0,1]),import.meta.url),B(()=>import(`./waverley-terrain-Gv66Rf6-.js`),[],import.meta.url)]),Dr=e=>Ge(e);function Or(e,t){if(!t.length)return e;let n=(n,r)=>{for(let i of t){let t=1/0,a=-1/0,o=!1;for(let e=0,s=i.length-1;e<i.length;s=e++){let c=i[s],l=i[e];if(c[1]>r!=l[1]>r){let e=c[0]+(l[0]-c[0])*(r-c[1])/(l[1]-c[1]);t=Math.min(t,e),a=Math.max(a,e),e>n&&(o=!o)}}if(!o)continue;let s=t-16,c=a+16;return e.heightAt(s,r)+(e.heightAt(c,r)-e.heightAt(s,r))*(n-s)/(c-s)}return e.heightAt(n,r)};return{...e,heightAt:n}}function kr(e,t,n=Ye){let r=Or(t,n),i=rt(r,Dr(e),[...e.platforms.map(e=>e.path),...e.roofs.filter(e=>e.id===nt).map(e=>e.outer)]);return n.length?b(A(i,r),t.extent,8,{q:.001,groundY:O.ground,datumAod:t.datumAod}):i}var Ar=e=>at(e),jr=(e,t=Ar(e))=>Je(e,t),Mr=(e,t=!0)=>it(e,{curves:t}),Nr={x0:-240,x1:340};function Pr(e={}){let c=e.data??ne(Tr),h=e.terrain??ae(Er),_=kr(c,h),b=new s;b.name=`edinburgh-waverley`;let x=new Set,ce=new Set,w={triangles:0,drawCalls:0,platforms:c.platforms.length,buildings:c.buildings.length,roofs:c.roofs.length,sleepers:0},le=Se(w,x),ue=!e.data,de=S(_,{maxLeaf:16,tolerance:()=>.08}),fe=ue?xr(oe(_,de)):null,pe=fe?S(Qt(_,fe),{maxLeaf:16,tolerance:()=>.08}):de,T=oe(_,pe),me=M(c,T,{omitBuildingIds:[...ue?[...et,...br,...N]:[],...jr(c)]}),he=new s,E=new s,ge=new s,D=new l;D.setAttribute(`position`,new r(pe.positions,3)),D.setIndex(new r(pe.indices,1)),D.computeVertexNormals();let _e=ie(`ground`).clone();_e.color.setHex(7697768),ce.add(_e),tt(_e),g(_e,`ground`);let ve=new u(D,_e);ve.name=`waverley-ground`,he.add(ve),x.add(D),w.triangles+=pe.triangles,w.drawCalls++;let ye=new C,be=new C,xe=[],k=[],A=[];Qe(Mr(c,e.curves!==!1),O,{ballast:ye,rails:be,sleepers:k,railLines:A});for(let[e,t,n,r]of Ke(A))xe.push(e,.004,t,n,.004,r);{let e=re(`ballast`).clone();ce.add(e),g(e,`ballast`),ct(e,`ballast`),nn(ye),le(E,ye,e,`waverley-ballast`)}{let e=re(`steel`).clone();ce.add(e),St(e),le(E,be,e,`waverley-rail-heads`)}if(xe.length){let e=new l;e.setAttribute(`position`,new p(xe,3)),x.add(e);let t=new n({color:se.rails});ce.add(t);let r=new o(e,t);r.name=`waverley-distant-rails`,E.add(r),w.drawCalls++}if(k.length){let e=e=>{let t=new f(2.6,.05,.25);return t.setIndex(Array.from(t.index.array).filter((t,n)=>!e.includes(Math.floor(n/6)))),t.clearGroups(),t},n=Nr,r=e=>e[0]>=n.x0&&e[0]<=n.x1,o=re(`concrete`).clone();ce.add(o),g(o,`sleepers`),ct(o,`sleepers`);for(let[n,s,c]of[[k.filter(r),e([3]),`waverley-sleepers`],[k.filter(e=>!r(e)),e([0,1,3]),`waverley-sleepers-far`]]){if(!n.length){s.dispose();continue}let e=new t(s,o,n.length),r=new i,l=new d,u=new a(0,1,0);n.forEach(([t,n,i],o)=>{l.setFromAxisAngle(u,n),r.compose(new a(t,-.125,i),l,new a(1,1,1)),e.setMatrixAt(o,r)}),e.instanceMatrix.needsUpdate=!0,e.name=c,E.add(e),x.add(s),w.triangles+=n.length*s.index.count/3,w.drawCalls++}w.sleepers=k.length}let Ce=Xe(c,T,h);{let e=Ce.platforms.userData.w30Sun,t=new Set;if(e)for(let n of[`waverley-ballast`,`waverley-sleepers`,`waverley-sleepers-far`]){let r=E.getObjectByName(n)?.material;r&&!t.has(r)&&(t.add(r),v(r,e))}e&&y(E,e)}let we={terrain:he,track:E,platforms:Ce.platforms,roof:Ce.roof,buildings:ge};for(let[e,t]of Object.entries(we))t.name=`waverley-${e}`,b.add(t);we.roof.visible=e.roofVisible!==!1,we.buildings.visible=e.cityVisible!==!1;let Te=ue?wr(T,h,fe):void 0,Ee=ue?qe(T):void 0,j=ue?Ze(T):void 0;j&&he.add(j.group);let De=Ee?.group.getObjectByName(`waverley-ground-cover`);Ee&&De&&(w.triangles-=te(D,m(De.geometry,ee.open)),Ee.stats.triangles-=te(De.geometry,P(c,T,me.buildingIds)));let Oe=[Ce,me,Te,Ee,j].filter(e=>e!==void 0);for(let e of[me,Te,Ee])e&&we.buildings.add(e.group);for(let e of Oe)w.triangles+=e.stats.triangles,w.drawCalls+=e.stats.drawCalls;e.lighting!==!1&&_n(b);let ke=!1;return{group:b,parts:we,origin:{...c.origin},attribution:`${c.attribution}; ${Er.attribution}`,groundAttribution:Er.attribution,terrain:T,stats:w,buildingIds:me.buildingIds,...j?{terrainMore:j.extents,groundAt:j.groundAt}:{},dispose(){if(!ke){ke=!0,b.removeFromParent();for(let e of Oe)e.dispose();for(let e of x)e.dispose();for(let e of ce)e.dispose();b.clear()}}}}export{$e as RAILWAY_OVERLAP_TOLERANCE,O as WAVERLEY_LEVELS,Nr as WAVERLEY_SLEEPER_ENDS,Pr as buildWaverleyScene,k as polygonSurface,kr as waverleyGround,Ar as waverleyRailwayFootprint,jr as waverleyRailwayIntrusions,Mr as waverleyTrackLines,Dr as waverleyTrackSegments,Or as waverleyUnbridged};