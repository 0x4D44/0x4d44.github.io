const __vite__mapDeps=(i,m=__vite__mapDeps,d=(m.f||(m.f=["./waverley-lamps-BieMVK7P.js","./lighting-Dd9QXdZH.js","./station-BJ8XDFcD.js","./train-BXOT2HLw.js","./waverley-data-Difyplhk.js","./waverley-frontage-bridges-zNE2ft1I.js","./furniture-BYkZfhGr.js","./world-BHj2BNaS.js","./light-sources-CGbasLTS.js","./waverley-castle-night-w45-CWYXj-PK.js","./waverley-nbridge-w43-CHgqX47b.js","./preload-helper-DclECHGd.js"])))=>i.map(i=>d[i]);
import{Dt as e,G as t,Gt as n,K as r,Kt as i,Lr as a,Pt as o,Rr as s,Yt as c,Z as l,bn as u,et as d,gr as f,ir as p,kr as m,lt as h,nr as g,pt as _,ur as v,zr as y,zt as b}from"./station-BJ8XDFcD.js";import{A as x,Bt as S,Cn as C,Cr as w,D as T,Dn as E,En as D,Ft as O,Gn as k,Gt as A,It as j,Jn as M,Lt as ee,M as te,Mn as N,Nt as ne,On as re,Pt as P,Rt as ie,Sn as ae,Tr as oe,U as se,Vt as ce,Wn as le,Wt as ue,Yt as de,Zt as fe,bn as pe,bt as me,c as he,d as ge,en as _e,f as ve,fr as ye,h as be,in as xe,j as Se,jt as Ce,k as we,lr as Te,n as Ee,nr as De,p as Oe,rn as ke,rr as Ae,tn as je,u as Me,ur as Ne,wn as Pe,wr as Fe,xr as F,yn as Ie,zt as Le}from"./waverley-frontage-bridges-zNE2ft1I.js";import{n as Re}from"./light-sources-CGbasLTS.js";import{$t as ze,Bn as Be,Dn as Ve,H as He,I as Ue,Jt as We,Mr as Ge,Nr as Ke,On as qe,Qt as Je,Tn as Ye,X as Xe,Xt as Ze,Zt as Qe,_n as $e,a as et,an as I,ar as tt,c as nt,en as rt,fn as it,gn as at,h as ot,kn as st,kr as ct,ln as lt,mn as ut,nn as dt,nr as ft,nt as pt,on as mt,pn as ht,q as gt,rn as _t,sn as vt,tn as yt,w as bt,wn as xt}from"./waverley-w30-sun-CaMzJ-TF.js";import{B as St,E as Ct,F as wt,S as Tt,q as L,y as Et}from"./lighting-Dd9QXdZH.js";import{a as Dt,i as Ot,n as kt,o as At,s as jt}from"./waverley-castle-night-w45-CWYXj-PK.js";import{i as Mt}from"./world-BHj2BNaS.js";import{t as Nt}from"./preload-helper-DclECHGd.js";var Pt=e=>e.toFixed(4),Ft=e=>`vec3(${e.map(Pt).join(`, `)})`,It={sky:[.005,.0072,.0145],warm:[.011,.006,.001],far:.3,reach:[1.5,5],pane:[.013,.024],paneRef:.04,vary:[.75,1.25],sheen:[2,1.5]},Lt={level:.5};function Rt(){let e=It;return`
// waverley-w45-hall-windows-begin (WAVERLEY_W45_HALL_WINDOWS)
{
 float w45Lum = dot(diffuseColor.rgb, vec3(0.2126, 0.7152, 0.0722));
 float w45Pane = smoothstep(${Pt(e.pane[0])}, ${Pt(e.pane[1])}, w45Lum);
 float w45Var = clamp(w45Lum / ${Pt(e.paneRef)}, ${Pt(e.vary[0])}, ${Pt(e.vary[1])});
 float w45Near = mix(${Pt(e.far)}, 1.0, 1.0 - smoothstep(${Pt(e.reach[0])}, ${Pt(e.reach[1])}, hallLay));
 float w45Along = dot(vStationLampWorld.xz, vec2(-vStationLampNormal.z, vStationLampNormal.x));
 float w45Sh = 0.5 + 0.5 * sin(w45Along * ${Pt(e.sheen[0])} + vStationLampWorld.y * ${Pt(e.sheen[1])});
 totalEmissiveRadiance += uStationLampLevel * hallWin * w45Pane * (${Ft(e.sky)} * w45Var + ${Ft(e.warm)} * w45Near * w45Sh * w45Sh);
}
// waverley-w45-hall-windows-end`}function zt(){return`// waverley-w45-strip-begin (WAVERLEY_W45_STRIP)
 if (uStationLampLevel > ${Pt(Lt.level)}) discard;
 // waverley-w45-strip-end`}var Bt={sleepers:[.27,.26,.25],ballast:[.42,.41,.39],rail:9078398,fade:[.035,.1],far:[.62,.6,.58],night:{moon:.9,keep:.8,fill:[.13,.11,.085],steel:.75,mound:{at:[-250,-80],low:.6}}},Vt=e=>e.toFixed(4),Ht=e=>`vec3(${e.map(Vt).join(`, `)})`;function Ut(e){for(let t=0;t<e.uvs.length/2;t++)e.uvs[t*2]=e.positions[t*3],e.uvs[t*2+1]=e.positions[t*3+2]}function Wt(e){e.color.setHex(Bt.rail)}function Gt(e,t){let n=e.onBeforeCompile,r=e.customProgramCacheKey(),i=Bt,a=xt.west,o=t===`sleepers`?`
 float w36Far = smoothstep(${Vt(i.fade[0])}, ${Vt(i.fade[1])}, length(fwidth(w36World.xz)));
 diffuseColor.rgb *= mix(vec3(1.0), ${Ht(i.far)}, w36Shed * w36Far);`:``;e.onBeforeCompile=(r,s)=>{n.call(e,r,s),r.fragmentShader=r.fragmentShader.replace(`#include <map_fragment>`,`#include <map_fragment>
// waverley-w36-trackbed-begin (WAVERLEY_W36_TRACKS.${t})
{
 vec3 w36World = cameraPosition - vViewPosition * mat3(viewMatrix);
 float w36Shed = smoothstep(${Vt(a[1])}, ${Vt(a[0])}, w36World.x);
 diffuseColor.rgb *= mix(vec3(1.0), ${Ht(i[t])}, w36Shed);${o}
}
// waverley-w36-trackbed-end`)},e.customProgramCacheKey=()=>r+`+waverley-w36-trackbed-`+t}function Kt(e){let t=Bt.night,n=xt.west,r=e=>`reflectedLight.directDiffuse = mix(reflectedLight.directDiffuse, vec3(dot(reflectedLight.directDiffuse, vec3(0.2126, 0.7152, 0.0722))), ${e});
reflectedLight.indirectDiffuse = mix(reflectedLight.indirectDiffuse, vec3(dot(reflectedLight.indirectDiffuse, vec3(0.2126, 0.7152, 0.0722))), ${e});`;return e===`steel`?`
// waverley-w36-steel-night-begin (WAVERLEY_W36_TRACKS.night.steel)
{
 float w36S = ${Vt(t.steel)} * uW36NightLevel;
 ${r(`w36S`)}
}
// waverley-w36-steel-night-end`:`
// waverley-w36-trackbed-night-begin (WAVERLEY_W36_TRACKS.night)
{
 vec3 w36World = cameraPosition - vViewPosition * mat3(viewMatrix);
 float w36Shed = smoothstep(${Vt(n[1])}, ${Vt(n[0])}, w36World.x) * uW36NightLevel;
 ${r(`${Vt(t.moon)} * w36Shed`)}
 reflectedLight.directDiffuse *= mix(1.0, ${Vt(t.keep)}, w36Shed);
 reflectedLight.indirectDiffuse *= mix(1.0, ${Vt(t.keep)}, w36Shed);
 reflectedLight.indirectDiffuse += w36Shed * diffuseColor.rgb * vec3(${t.fill.map(Vt).join(`, `)});
}
// waverley-w36-trackbed-night-end`}function qt(e){let t=Bt.night.mound;return`mix(${Vt(t.low)}, 1.0, smoothstep(${Vt(t.at[0])}, ${Vt(t.at[1])}, ${e}))`}var Jt={cladding:6185574,band:3752778,coping:11842736,post:9081494,paving:12170410,glass:11124923,glassShade:9349027,frame:5595231,lawn:6787391,kerb:9209725,canopy:12112076,huts:[5210032,14267461,11880510,6265432,4165530,14736592],hutRoof:5988195,marquee:15658214,claddingAlt:5593437,claddingVar:[6907999,5132886],pier:9935773,course:7106675,copingShadow:6053730,opening:3818568,litRoom:5001555,openingHead:12434872,archPane:5662316,hutTrim:15789540},Yt={bay:7.5,pier:.7,proud:.2,storey:4,course:.3,coping:.3,shadow:.4,window:[4.6,1.8],door:[4,3.2],doorEvery:3,arch:.7,archSegs:7,archBand:.2},Xt={kerb:.4,rise:.9,bar:1.5,cell:6},Zt={coping:[-.35,.25],glass:1.1,post:3},Qt=e=>L(e),$t=(e,t,n)=>{let r=!1;for(let i=0,a=n.length-1;i<n.length;a=i++)n[i][1]>t!=n[a][1]>t&&e<(n[a][0]-n[i][0])*(t-n[i][1])/(n[a][1]-n[i][1])+n[i][0]&&(r=!r);return r};function en(e,t){let{roof:n,foot:r}=t,i=Ce(t.ring),a={rail:0,posts:0},o={bays:0,piers:0,windows:0,doors:0,courses:0,lit:0},s=[],c=t.ground??(()=>r);for(let l of[i])for(let i=0;i<l.length;i++){let u=l[i],d=l[(i+1)%l.length],f=Math.hypot(d[0]-u[0],d[1]-u[1]);if(f<1e-6)continue;let p=[(d[1]-u[1])/f,0,-(d[0]-u[0])/f],m=[(u[0]+d[0])/2,(u[1]+d[1])/2],h=t.covered,g=!!h&&h.some((e,t)=>{let n=h[(t+1)%h.length],r=n[0]-e[0],i=n[1]-e[1],a=Math.max(0,Math.min(1,((m[0]-e[0])*r+(m[1]-e[1])*i)/(r*r+i*i||1)));return Math.hypot(m[0]-e[0]-a*r,m[1]-e[1]-a*i)<.5}),[_,v]=Zt.coping,y=g?.12:Yt.coping,b=(e,t)=>[e[0]+p[0]*y,t,e[1]+p[2]*y],x=Yt,C=Math.max(1,Math.round(f/x.bay)),w=(e,t,n=0)=>[u[0]+(d[0]-u[0])*e+p[0]*n,t,u[1]+(d[1]-u[1])*e+p[2]*n],T=(t,n,r,i,a,o)=>e.poly([w(t,r,a),w(n,r,a),w(n,i,a),w(t,i,a)],void 0,{normal:p,color:Qt(o)});{let e=[Jt.cladding,Jt.claddingAlt,...Jt.claddingVar];for(let t=0;t<C;t++)for(let a=n+_,o=0;a>r+1e-6;a-=x.storey,o++){let n=Math.max(r,a-x.storey),s=Math.sin(t*12.9898+o*78.233+f*.731+i*3.1)*43758.5453,c=Math.floor((s-Math.floor(s))*e.length);T(t/C,(t+1)/C,n,a,0,e[c])}}o.bays+=C;let E=e=>c(u[0]+(d[0]-u[0])*e,u[1]+(d[1]-u[1])*e);if(n+_-x.shadow>Math.max(E(0),E(1))&&T(0,1,n+_-x.shadow,n+_,.08,Jt.copingShadow),!g&&f>=4&&n-Math.min(E(0),E(.5),E(1))>1.5){let i=S([d[0]-u[0],0,d[1]-u[1]]);for(let e=n+_-x.storey;e>r+.5;e-=x.storey){let t=-1,n=-1;for(let r=0;r<=20;r++){let i=r/20;E(i)<e-.3&&(t<0&&(t=i),n=i)}n-t>.05&&(T(t,n,e-x.course/2,e+x.course/2,.1,Jt.course),o.courses++)}let a=e=>!!h&&h.some((t,n)=>{let r=h[(n+1)%h.length],i=u[0]+(d[0]-u[0])*e,a=u[1]+(d[1]-u[1])*e,o=r[0]-t[0],s=r[1]-t[1],c=Math.max(0,Math.min(1,((i-t[0])*o+(a-t[1])*s)/(o*o+s*s||1)));return Math.hypot(i-t[0]-c*o,a-t[1]-c*s)<x.pier});for(let t=0;t<=C;t++){let r=t/C,s=E(r);if(n+_-s<1.5||a(r))continue;let c=w(r,0,x.proud/2),l=s-.3,u=n+_-x.shadow;P(e,[c[0],(l+u)/2,c[2]],i,[0,1,0],p,[x.pier/2,(u-l)/2,x.proud/2],Qt(Jt.pier)),o.piers++}for(let i=0;i<C;i++){let a=(i+.5)/C,c=x.window[0]/2/f,l=a-c,u=a+c,d=Math.max(E(l),E(a),E(u));for(let c=n+_-x.shadow+x.course/2;c>r;c-=x.storey){let n=c-x.course/2-.25-x.window[1]-x.arch;if(n<d+.6)break;let r=Math.sin(i*12.9898+c*78.233+f*3.17)*43758.5453,m=r-Math.floor(r)<.34,h=n+x.window[1],g=x.window[0]/2,_=(g*g+x.arch*x.arch)/(2*x.arch),v=h+x.arch-_,y=Math.asin(g/_),b=(e,t,n)=>{let r=-y+2*y*e/x.archSegs;return w(a+t*Math.sin(r)/f,v+t*Math.cos(r),n)},S=(e,t)=>e.poly(Array.from({length:x.archSegs+1},(e,t)=>b(t,_,.08)),void 0,{normal:p,color:Qt(t)});if(m&&t.lit){let e=t.lit,r=e.count;e.poly([w(l,n,.08),w(u,n,.08),w(u,h,.08),w(l,h,.08)],void 0,{normal:p,color:Qt(Jt.litRoom)}),S(e,Jt.litRoom),s.push([r,e.count]),o.lit++}else T(l,u,n,h,.08,Jt.opening),S(e,Jt.archPane);for(let t=0;t<x.archSegs;t++)e.poly([b(t,_,.14),b(t+1,_,.14),b(t+1,_+x.archBand,.14),b(t,_+x.archBand,.14)],void 0,{normal:p,color:Qt(Jt.openingHead)});o.windows++}let m=x.door[0]/2/f;if(i%x.doorEvery===1&&Math.abs(E(a-m)-E(a+m))<.4){let e=Math.max(E(a-m),E(a+m));T(a-m,a+m,e-.1,e+x.door[1],.08,Jt.opening),T(a-m-.15/f,a+m+.15/f,e+x.door[1],e+x.door[1]+.3,.14,Jt.openingHead),o.doors++}}}e.poly([b(u,n+_),b(d,n+_),b(d,n+v),b(u,n+v)],void 0,{normal:p,color:Qt(Jt.coping)}),e.poly([[u[0],n+v,u[1]],b(u,n+v),b(d,n+v),[d[0],n+v,d[1]]],void 0,{facing:[0,1,0],color:Qt(Jt.coping)}),e.poly([[u[0],n+_,u[1]],[d[0],n+_,d[1]],b(d,n+_),b(u,n+_)],void 0,{facing:[0,-1,0],color:Qt(Jt.band)});let D=n+Zt.glass,O=S([d[0]-u[0],0,d[1]-u[1]]),k=Qt(Jt.post);P(e,[(u[0]+d[0])/2,D,(u[1]+d[1])/2],O,[0,1,0],p,[f/2,.03,.03],k),a.rail+=f;for(let t=0,r=Math.max(1,Math.round(f/Zt.post));t<r;t++){let i=(t+.5)/r;P(e,[u[0]+(d[0]-u[0])*i,(n+v+D)/2,u[1]+(d[1]-u[1])*i],O,[0,1,0],p,[.03,(D-n-v)/2,.03],k),a.posts++}}let l=e.count,u=Qt(Jt.paving);M(e,t.ring,t.holes,()=>n);for(let t=l;t<e.count;t++)e.colors.splice(t*3,3,...u);let d=t.ring.map(e=>e[0]),f=t.ring.map(e=>e[1]),p=Math.min(...d),m=Math.max(...d),h=Math.min(...f),g=Math.max(...f),_=(e,n,r)=>[[0,0],[r,0],[-r,0],[0,r],[0,-r]].every(([r,i])=>$t(e+r,n+i,t.ring)&&!t.holes.some(t=>$t(e+r,n+i,t))),v=[],y=[],b=Xt.cell,x=Math.floor((m-p-3)/b)+1,C=Math.floor((g-h-3)/b)+1,w=[];for(let t=0;t<x;t++){w.push([]);for(let r=0;r<C;r++){let i=p+3+t*b,a=h+3+r*b,o=i-p>(m-p)*.45&&a<(h+g)/2+8,s=!o&&i-p>(m-p)*.45&&a>=(h+g)/2+8,c=_(i,a,3.4);w[t].push(o&&c),s&&c&&(P(e,[i,n+.06,a],[1,0,0],[0,1,0],[0,0,1],[3,.06,3],Qt(Jt.lawn)),v.push({x:i,z:a}))}}let T={a:0,i0:0,i1:-1,j0:0,j1:-1};for(let e=0;e<x;e++)for(let t=e;t<x;t++)for(let n=0;n<C;n++)for(let r=n;r<C;r++){let i=(t-e+1)*(r-n+1);if(i<=T.a)continue;let a=!0;for(let i=e;a&&i<=t;i++)for(let e=n;a&&e<=r;e++)a=w[i][e];a&&(T={a:i,i0:e,i1:t,j0:n,j1:r})}let E=null;if(T.a){let t=Xt,r=p+3+T.i0*b-2.85,i=p+3+T.i1*b+2.85,a=h+3+T.j0*b-2.85,o=h+3+T.j1*b+2.85;for(let e=T.i0;e<=T.i1;e++)for(let t=T.j0;t<=T.j1;t++)y.push({x:p+3+e*b,z:h+3+t*b});let s=n+t.kerb,c=s+t.rise,l=Math.min(i-r,o-a)/2,u=(r+i)/2,d=(a+o)/2;for(let[t,c]of[[[r,a],[i,a]],[[i,a],[i,o]],[[i,o],[r,o]],[[r,o],[r,a]]])ce(e,t,c,n,s,.15,Qt(Jt.frame),.15);let f=i-r>=o-a,m=f?[r+l,c,d]:[u,c,a+l],g=f?[i-l,c,d]:[u,c,o-l],_=(e,t)=>[e,s,t],v=_(r,a),x=_(i,a),C=_(i,o),w=_(r,o),D=f?[[[v,x,g,m],[0,l,-t.rise],Jt.glass],[[C,w,m,g],[0,l,t.rise],Jt.glass],[[x,C,g],[t.rise,l,0],Jt.glassShade],[[w,v,m],[-t.rise,l,0],Jt.glassShade]]:[[[w,v,m,g],[-t.rise,l,0],Jt.glass],[[x,C,g,m],[t.rise,l,0],Jt.glass],[[v,x,m],[0,l,-t.rise],Jt.glassShade],[[C,w,g],[0,l,t.rise],Jt.glassShade]];for(let[t,n,r]of D)e.poly(t,void 0,{facing:S(n),color:Qt(r)});let O=(t,n)=>{let r=S([n[0]-t[0],n[1]-t[1],n[2]-t[2]]),i=Math.hypot(n[0]-t[0],n[1]-t[1],n[2]-t[2]),a=S([r[2],0,-r[0]]),o=S([a[1]*r[2]-a[2]*r[1],a[2]*r[0]-a[0]*r[2],a[0]*r[1]-a[1]*r[0]]);P(e,[(t[0]+n[0])/2+o[0]*.04,(t[1]+n[1])/2+Math.abs(o[1])*.04,(t[2]+n[2])/2+o[2]*.04],r,o[1]<0?[-o[0],-o[1],-o[2]]:o,a,[i/2,.04,.05],Qt(Jt.frame))};O(m,g);for(let[e,t]of[[v,m],[w,m],[x,g],[C,g]])O(e,t);let k=(e,n,r,i)=>{let a=Math.hypot(n[0]-e[0],n[2]-e[2]);for(let o=t.bar;o<a-.3;o+=t.bar){let t=o/a,l=[e[0]+(n[0]-e[0])*t,s,e[2]+(n[2]-e[2])*t],u=[Math.min(Math.max(l[0],Math.min(r[0],i[0])),Math.max(r[0],i[0])),c,Math.min(Math.max(l[2],Math.min(r[2],i[2])),Math.max(r[2],i[2]))];O(l,f?[u[0],c,r[2]]:[r[0],c,u[2]])}};f?(k(v,x,m,g),k(w,C,m,g)):(k(v,w,m,g),k(x,C,m,g)),E={x0:r,x1:i,z0:a,z1:o,top:c}}let D=[];if(v.length){let t=Math.min(...v.map(e=>e.x)),r=v.reduce((e,t)=>e+t.x,0)/v.length,i=v.reduce((e,t)=>e+t.z,0)/v.length,a=v.filter(e=>Math.abs(e.x-t)>1e-6).sort((e,t)=>Math.hypot(e.x-r,e.z-i)-Math.hypot(t.x-r,t.z-i))[0];if(a){let t=Qt(Jt.marquee),r=n+2.2,i=n+3.2;for(let[r,i]of[[-2.4,-2.4],[2.4,-2.4],[2.4,2.4],[-2.4,2.4]])P(e,[a.x+r,n+1.1,a.z+i],[1,0,0],[0,1,0],[0,0,1],[.06,1.1,.06],t);e.poly([[a.x-2.5,r,a.z-2.5],[a.x+2.5,r,a.z-2.5],[a.x+2.5,i,a.z],[a.x-2.5,i,a.z]],void 0,{facing:[0,2.5,-1],color:t}),e.poly([[a.x+2.5,r,a.z+2.5],[a.x-2.5,r,a.z+2.5],[a.x-2.5,i,a.z],[a.x+2.5,i,a.z]],void 0,{facing:[0,2.5,1],color:t});for(let n of[-1,1])e.poly([[a.x+2.5*n,r,a.z-2.5],[a.x+2.5*n,r,a.z+2.5],[a.x+2.5*n,i,a.z]],void 0,{facing:[n,0,0],color:t});D.push({x:a.x,z:a.z,h:3.2})}}let O=t.ring,k=0;for(let e=1;e<O.length;e++)Math.hypot(O[e][0]+82.4,O[e][1]+58.6)<Math.hypot(O[k][0]+82.4,O[k][1]+58.6)&&(k=e);let A=O[k],j=O[(k+1)%O.length],te=[(A[0]+j[0])/2,(A[1]+j[1])/2],N=S([j[0]-A[0],0,j[1]-A[1]]),ne=ee(O)>0?[N[2],0,-N[0]]:[-N[2],0,N[0]];for(let t=-4;t<=4;t++){let r=t*1.1,i=[te[0]+N[0]*r,te[1]+N[2]*r],a=i,o=n-2.4;for(let t=1;t<=6;t++){let r=t,s=n-2.4-.04*r*r,c=[i[0]+ne[0]*r,i[1]+ne[2]*r];ce(e,a,c,Math.min(o,s)-.03,Math.max(o,s)+.03,.5,Qt(Jt.canopy)),a=c,o=s}}return{lights:y,roof:n,pyramid:E,pavilions:D,edge:a,face:o,litRanges:s}}var tn={under:.08,lip:.14,top:.27,dark:.3,lift:1.18};function nn(){let e=tn,t=-(he.girder+ve.drop);return[t,t+e.under,t+e.under+e.lip,t+e.top]}function rn(){let e=tn,t=e=>e.toFixed(4),n=e=>`vec3(${e.map(t).join(`,`)})`,[,r,i,a]=nn(),o=L(he.colour.girder);return`
// waverley-flange-w40-begin
if (vPaintStone.y < -5.0 && vPaintStone.x > -0.25) {
 float w40H = -10.0*vPaintStone.x-3.0;
 if (w40H < ${t(a+.1)}) {
  float w40F = max(fwidth(w40H),1e-4);
  float w40In = 1.0-smoothstep(${t(a)}-0.5*w40F,${t(a)}+0.5*w40F,w40H);
  float w40Under = 1.0-smoothstep(${t(r)}-0.5*w40F,${t(r)}+0.5*w40F,w40H);
  float w40Lip = (1.0-w40Under)*(1.0-smoothstep(${t(i)}-0.5*w40F,${t(i)}+0.5*w40F,w40H));
  vec3 w40Web = ${n(o)};
  diffuseColor.rgb = mix(diffuseColor.rgb,w40Web*(w40Under*${t(e.dark)}+w40Lip*${t(e.lift)}+(1.0-w40Under-w40Lip)),w40In);
 }
}
// waverley-flange-w40-end`}var an={tones:[.24,.31,.38,.46],tint:[1.15,.86,.58],bar:.18,minPx:1.2,barGlow:.06,fan:.6};function on(e,t){let n=an,r=new Float32Array(2*e.count);return t.forEach(([t,i],a)=>{if(i<=t)return;let o=e.normals[3*t],s=e.normals[3*t+2],c=Math.hypot(o,s)||1,l=-s/c,u=o/c,d=1/0,f=-1/0,p=1/0;for(let n=t;n<i;n++){let t=e.positions[3*n]*l+e.positions[3*n+2]*u;d=Math.min(d,t),f=Math.max(f,t),p=Math.min(p,e.positions[3*n+1])}let m=Math.sin(a*91.7+3.3)*43758.5453,h=Math.floor((m-Math.floor(m))*n.tones.length);for(let n=t;n<i;n++){let t=e.positions[3*n]*l+e.positions[3*n+2]*u;r[2*n]=f>d?(t-d)/(f-d):.5,r[2*n+1]=1+4*h+Math.max(0,e.positions[3*n+1]-p)}}),r}var sn={declaration:`attribute vec2 mallWindow;`,varying:`varying vec2 vMallWindow;`,assignment:`vMallWindow = mallWindow;`};function cn(){let e=an,t=e=>e.toFixed(4),n=Yt.window[0],r=Yt.window[1],i=n/4;return`
// waverley-mall-windows-w40-begin
if (vMallWindow.y > 0.5) {
 float w40Q = vMallWindow.y-1.0;
 float w40K = floor(w40Q/4.0);
 float w40V = w40Q-4.0*w40K;
 float w40X = clamp(vMallWindow.x,0.0,1.0)*${t(n)};
 vec2 w40F = max(vec2(fwidth(w40X),fwidth(w40V)),vec2(1e-4));
 vec2 w40B = max(vec2(${t(e.bar/2)}),${t(e.minPx/2)}*w40F);
 float w40Dx = abs(fract(w40X/${t(i)}+0.5)-0.5)*${t(i)};
 float w40Dy = abs(w40V-${t(r)});
 float w40Bar = max(1.0-smoothstep(w40B.x-0.5*w40F.x,w40B.x+0.5*w40F.x,w40Dx),1.0-smoothstep(w40B.y-0.5*w40F.y,w40B.y+0.5*w40F.y,w40Dy));
 float w40T = w40K < 0.5 ? ${t(e.tones[0])} : w40K < 1.5 ? ${t(e.tones[1])} : w40K < 2.5 ? ${t(e.tones[2])} : ${t(e.tones[3])};
 float w40G = w40T*mix(1.0,${t(e.fan)},step(${t(r)},w40V))*mix(1.0,${t(e.barGlow)},w40Bar);
 totalEmissiveRadiance *= mix(vec3(1.0),w40G*vec3(${e.tint.map(t).join(`,`)}),uStationLampLevel);
}
// waverley-mall-windows-w40-end`}var ln={tint:[1.3,.95,.8],west:{lift:1.26,k:.15},south:{lift:1.24,k:.2},tower:[1.44,1.24,1.15],towerWest:[1.3,1.36,1.18],streetTint:[1.3,.94,.82],street:{low:{lift:1.22,k:.4},high:{lift:1.38,k:.45},fade:[5,12]}};function un(e,t,n=`0.0`){let r=ln,i=e=>e.toFixed(3),a=e=>`vec3(${e.map(i).join(`,`)})`,o=(e,t,n,r)=>`
  tL = tC*${e};
  tC = mix(tC,mix(tL,vec3(dot(tL,vec3(0.2126,0.7152,0.0722)))*${n},${t}),${r});`,s=r.street,c=`smoothstep(${i(s.fade[0])},${i(s.fade[1])},tH)`;return`
// balmoral-tone-21-begin
#if NUM_HEMI_LIGHTS > 0
 {
  float tFull = smoothstep(0.3,0.45,dot(hemisphereLights[0].skyColor,vec3(0.2126,0.7152,0.0722)))*(${e});
  vec3 tN = normalize((vec4(vNormal,0.0)*viewMatrix).xyz);
  float tH = (cameraPosition - vViewPosition*mat3(viewMatrix)).y-${i(t)};
  float tAbove = smoothstep(-1.0,1.0,tH);
  float tStreet = max(smoothstep(0.45,0.8,-tN.z),smoothstep(0.45,0.8,tN.x));
  vec3 tC = diffuseColor.rgb;
  vec3 tL = tC;
  vec3 tTower = mix(vec3(1.0),${a(r.tower)},${n});
  vec3 tTowerWest = mix(vec3(1.0),${a(r.towerWest)},${n});${o(`${i(r.west.lift)}*tTower*tTowerWest`,i(r.west.k),a(r.tint),`smoothstep(0.45,0.8,-tN.x)*tAbove`)}${o(`${i(r.south.lift)}*tTower`,i(r.south.k),a(r.tint),`smoothstep(0.45,0.8,tN.z)*tAbove`)}${o(`mix(${i(s.low.lift)},${i(s.high.lift)},${c})`,`mix(${i(s.low.k)},${i(s.high.k)},${c})`,`mix(vec3(1.0),${a(r.streetTint)},${c})`,`tStreet`)}
  diffuseColor.rgb = mix(diffuseColor.rgb,tC,tFull);
 }
#endif
// balmoral-tone-21-end`}var dn={slate:{from:26.1,to:36.6,foot:.6,top:1.9,tilt:[.35,.25],pad:2},attic:{from:26.5,to:37.5,dark:.55},pier:{grey:.85,tone:[.82,.81,.8],tops:.6,foot:.62,clean:6,streak:.9,dressing:.8}};function fn(e,t,n,r,i){let a=dn.slate,o=dn.attic,s=dn.pier,c=e=>e.toFixed(3),l=e=>`vec3(${e.map(e=>e.toFixed(4)).join(`,`)})`;return`
// frontage-22-begin
#if NUM_HEMI_LIGHTS > 0
#ifdef USE_COLOR
 {
  float xFull = smoothstep(0.3,0.45,dot(hemisphereLights[0].skyColor,vec3(0.2126,0.7152,0.0722)));
  vec3 xW = cameraPosition - vViewPosition*mat3(viewMatrix);
  vec3 xN = normalize((vec4(vNormal,0.0)*viewMatrix).xyz);
  float xH = xW.y-${c(e)};
  float xIn = step(${c(t[0]-a.pad)},xW.x)*step(xW.x,${c(t[2]+a.pad)})*step(${c(t[1]-a.pad)},xW.z)*step(xW.z,${c(t[3]+a.pad)});
  // wave 22 (BALMORAL_W22.slate): the slate graded up the roof
  float xSlate = 0.0;${n.map(e=>`
  xSlate = max(xSlate,1.0-step(0.004,length(vColor.rgb-${l(e)})));`).join(``)}
  xSlate *= xIn*step(${c(a.from-1)},xH);
  float xG = mix(${c(a.foot)},${c(a.top)},smoothstep(${c(a.from)},${c(a.to)},xH))*(1.0+${c(a.tilt[1])}*smoothstep(${c(a.tilt[0])},1.0,xN.y));
  diffuseColor.rgb *= mix(1.0,xG,xSlate*xFull);
  // wave 22 (BALMORAL_W22.attic): the hotel's own stone darker with height over the cornice (not the tower's)
  float xHotel = step(vPaintStone.x,-0.5)*(1.0-step(1.5,vPaintStone.y));
  diffuseColor.rgb *= 1.0-(1.0-${c(o.dark)})*smoothstep(${c(o.from)},${c(o.to)},xH)*xHotel*xFull;
  // wave 22 (BALMORAL_W22.pier): North Bridge's pier shafts a dark sooted grey, their dressings sooted
  float xPier = 1.0-step(0.005,abs(vPaintStone.x-${c(r)}));
  if (xPier > 0.0) {
   float xY = xW.y-vPaintStone.y;
   vec3 xC = mix(diffuseColor.rgb,vec3(dot(diffuseColor.rgb,vec3(0.2126,0.7152,0.0722))),${c(s.grey)})*${l(s.tone)};
   float xA = dot(xW.xz,normalize(vec2(-xN.z,xN.x)+vec2(0.00001,0.0)));
   float xS = fract(sin(floor(xA/${c(s.streak)})*12.9898)*43758.55);
   xC *= mix(${c(s.foot)},1.0,smoothstep(0.0,${c(s.clean)},xY))*(1.0-0.18*step(0.55,xS)*(0.5+0.5*fract(xS*7.0)));
   xC *= mix(1.0,${c(s.tops)},smoothstep(0.5,0.8,xN.y));
   diffuseColor.rgb = mix(diffuseColor.rgb,xC,xFull);
  }
  diffuseColor.rgb *= mix(1.0,${c(s.dressing)},(1.0-step(0.004,length(vColor.rgb-${l(i)})))*(1.0-xIn)*xFull);
 }
#endif
#endif
// frontage-22-end`}var pn={stain:{cornice:[.42,2.4],course:[.26,1.1],bands:[4.3,8.2,12.78,16.48,20.08],along:2.2,pale:.5},relief:{reach:[.08,.2,.34],edge:[.012,.06],shade:.55}};function mn(e,t){let n=pn,r=n.stain,i=n.relief,a=e=>e.toFixed(4),o=e+t,s=(e,t)=>`mix(fract(sin(floor(${e})*${a(t)})*43758.55),fract(sin((floor(${e})+1.0)*${a(t)})*43758.55),smoothstep(0.0,1.0,fract(${e})))`;return`
#ifdef USE_MAP
// balmoral-facade-22-begin
#if NUM_HEMI_LIGHTS > 0
 {
  float yFull = smoothstep(0.3,0.45,dot(hemisphereLights[0].skyColor,vec3(0.2126,0.7152,0.0722)));
  float yH = vMapUv.y*${a(o)}-${a(e)};
  float yL = dot(texture2D(map,vMapUv).rgb,vec3(0.2126,0.7152,0.0722));
  // wave 22 (BALMORAL_W22_FACADE.relief): the contact shadow under paler, projecting dressings
  float yUp = 0.0;${i.reach.map(e=>`
  yUp = max(yUp,(dot(texture2D(map,vMapUv+vec2(0.0,${a(e/o)})).rgb,vec3(0.2126,0.7152,0.0722))-yL)*${a(1-.5*e/i.reach.at(-1))});`).join(``)}
  float yRelief = ${a(i.shade)}*smoothstep(${a(i.edge[0])},${a(i.edge[1])},yUp);
  // wave 22 (BALMORAL_W22_FACADE.stain): graded stains under the cornice and the band courses
  float yN = ${s(`vMapUv.x/${a(r.along)}`,17.17)};
  float yM = ${s(`vMapUv.x/${a(r.along*.6)}+0.37`,29.31)};
  float yStain = 0.0;
  float yD = ${a(t-1.6)}-yH;
  if (yD > 0.0) yStain = ${a(r.cornice[0])}*(0.55+0.9*yN)*exp(-yD/(${a(r.cornice[1])}*(0.6+0.8*yM)));
  const float yBands[${r.bands.length}] = float[${r.bands.length}](${r.bands.map(e=>e.toFixed(1)).join(`,`)});
  for (int i = 0; i < ${r.bands.length}; i++) {
   float d = yBands[i]-yH;
   if (d > 0.0 && d < 4.0) yStain = max(yStain,${a(r.course[0])}*(0.4+1.2*yM)*exp(-d/(${a(r.course[1])}*(0.5+yN))));
  }
  float yPale = smoothstep(0.37,0.42,yL);
  diffuseColor.rgb *= (1.0-yRelief*yFull)*(1.0-min(yStain,0.6)*(1.0-${a(r.pale)}*yPale)*yFull);
 }
#endif
// balmoral-facade-22-end
#endif`}var hn={down:[-.75,-.95],soffit:.85},gn={reach:[.3,.65,1.1],edge:[.012,.06],shade:.25};function _n(e,t){let n=gn,r=e=>e.toFixed(4),i=e+t;return`
#ifdef USE_MAP
// balmoral-facade-24-begin
#if NUM_HEMI_LIGHTS > 0
 {
  float cFull = smoothstep(0.3,0.45,dot(hemisphereLights[0].skyColor,vec3(0.2126,0.7152,0.0722)));
  vec3 cN = normalize((vec4(vNormal,0.0)*viewMatrix).xyz);
  float cStreet = max(smoothstep(0.45,0.8,-cN.z),smoothstep(0.45,0.8,cN.x));
  float cL = dot(texture2D(map,vMapUv).rgb,vec3(0.2126,0.7152,0.0722));
  float cUp = 0.0;${n.reach.map(e=>`
  cUp = max(cUp,(dot(texture2D(map,vMapUv+vec2(0.0,${r(e/i)})).rgb,vec3(0.2126,0.7152,0.0722))-cL)*${r(1-.6*e/n.reach.at(-1))});`).join(``)}
  diffuseColor.rgb *= 1.0-${r(n.shade)}*smoothstep(${r(n.edge[0])},${r(n.edge[1])},cUp)*cStreet*cFull;
 }
#endif
// balmoral-facade-24-end
#endif`}function vn(){let e=hn,t=e=>e.toFixed(3);return`
// frontage-relief-24-begin
#if NUM_HEMI_LIGHTS > 0
 {
  float rFull = smoothstep(0.3,0.45,dot(hemisphereLights[0].skyColor,vec3(0.2126,0.7152,0.0722)));
  float rHotel = step(vPaintStone.x,-0.5)*(1.0-step(1.5,vPaintStone.y));
  float rDown = smoothstep(${t(-e.down[0])},${t(-e.down[1])},-normalize((vec4(vNormal,0.0)*viewMatrix).xyz).y);
  diffuseColor.rgb *= 1.0-(1.0-${t(e.soffit)})*rDown*rHotel*rFull;
 }
#endif
// frontage-relief-24-end`}var yn={lead:{pale:[.1,.115,.148],sheen:.36},gable:{from:26,lift:[1.62,1.6,1.42]}};function bn(e,t){let n=yn,r=e=>e.toFixed(3),i=e=>`vec3(${e.map(e=>e.toFixed(4)).join(`,`)})`;return`
// frontage-25-begin
#if NUM_HEMI_LIGHTS > 0
#ifdef USE_COLOR
 {
  float eFull = smoothstep(0.3,0.45,dot(hemisphereLights[0].skyColor,vec3(0.2126,0.7152,0.0722)));
  // wave 25 (BALMORAL_W25.lead): the lead a pale weathered grey with a sky sheen
  float eLead = (1.0-step(0.004,length(vColor.rgb-${i(t)})))*eFull;
  diffuseColor.rgb = mix(diffuseColor.rgb,${i(n.lead.pale)},eLead);
  totalEmissiveRadiance += ${i(n.lead.pale)}*${r(n.lead.sheen)}*eLead;
  // wave 25 (BALMORAL_W25.gable): the Mound faces' attic stone (gables, dormers, stacks) lifted to the walls' stone
  vec3 eN = normalize((vec4(vNormal,0.0)*viewMatrix).xyz);
  float eH = (cameraPosition - vViewPosition*mat3(viewMatrix)).y-${r(e)};
  float eHotel = step(vPaintStone.x,-0.5)*(1.0-step(1.5,vPaintStone.y));
  float eMound = max(smoothstep(0.45,0.8,-eN.x),smoothstep(0.45,0.8,eN.z));
  diffuseColor.rgb *= mix(vec3(1.0),${i(n.gable.lift)},eHotel*eMound*smoothstep(${r(n.gable.from)},${r(n.gable.from+1)},eH)*eFull);
 }
#endif
#endif
// frontage-25-end`}var xn={soot:{top:[.95,9.5],course:[.7,1.6],streaks:.65,bands:[8.2,12.78,16.48,20.08,23.6],streak:.8,along:5,lift:1.32},reveal:{head:.8,jamb:.46,shade:.1,windows:[[5.3,1.5,1.9],[9.2,1.7,2.6],[13,1.5,2.45],[16.7,1.4,2.1],[20.3,1.32,1.9]]}};function Sn(e,t,n){let r=xn,i=r.soot,a=r.reveal,o=e=>e.toFixed(4),s=e+t,c=(e,t)=>`fract(sin((${e})*${o(t)})*43758.55)`,l=(e,t)=>`mix(${c(`floor(${e})`,t)},${c(`floor(${e})+1.0`,t)},smoothstep(0.0,1.0,fract(${e})))`;return`
#ifdef USE_MAP
// balmoral-facade-25-begin
#if NUM_HEMI_LIGHTS > 0
 {
  float gFull = smoothstep(0.3,0.45,dot(hemisphereLights[0].skyColor,vec3(0.2126,0.7152,0.0722)));
  vec3 gN = normalize((vec4(vNormal,0.0)*viewMatrix).xyz);
  float gMound = max(smoothstep(0.45,0.8,-gN.x),smoothstep(0.45,0.8,gN.z))*gFull;
  float gStreet = max(smoothstep(0.45,0.8,-gN.z),smoothstep(0.45,0.8,gN.x))*gFull;
  float gH = vMapUv.y*${o(s)}-${o(e)};
  float gA = vMapUv.x*${o(n)};
  // wave 25 (BALMORAL_W25_FACADE.soot): the Mound faces' graded soot
  float gN1 = ${l(`gA/${o(i.along)}`,23.17)};
  float gN2 = ${l(`gA/${o(i.along*.45)}+0.61`,41.53)};
  float gSoot = ${o(i.top[0])}*(0.5+gN1)*smoothstep(${o(i.top[1])},${o(t-1.2)},gH);
  const float gBands[${i.bands.length}] = float[${i.bands.length}](${i.bands.map(e=>e.toFixed(2)).join(`,`)});
  float gCell = floor(gA/${o(i.streak)});
  float gStreakOn = step(0.55,${c(`gCell`,3.71)});
  float gStreakLen = 0.8+2.6*${c(`gCell`,7.13)};
  for (int i = 0; i < ${i.bands.length}; i++) {
   float d = gBands[i]-gH;
   if (d > 0.0 && d < 4.5) {
    gSoot = max(gSoot,${o(i.course[0])}*(0.35+1.1*gN2)*exp(-d/${o(i.course[1])}));
    gSoot = max(gSoot,${o(i.streaks)}*gStreakOn*(0.4+gN1)*clamp(1.0-d/gStreakLen,0.0,1.0));
   }
  }
  diffuseColor.rgb *= mix(1.0,${o(i.lift)}*(1.0-min(gSoot,0.6)),gMound*step(0.0,gH));
  // wave 25 (BALMORAL_W25_FACADE.reveal): the street fronts' windows set back in shadowed reveals
  float gU = fract(vMapUv.x)*${o(n)};
  float gRev = 0.0;
  const vec3 gWin[${a.windows.length}] = vec3[${a.windows.length}](${a.windows.map(e=>`vec3(${e.map(o).join(`,`)})`).join(`,`)});
  for (int i = 0; i < ${a.windows.length}; i++) {
   vec3 w = gWin[i];
   float x0 = ${o(n/2)}-0.5*w.y;
   float inside = step(x0,gU)*step(gU,x0+w.y)*step(w.x,gH)*step(gH,w.x+w.z);
   gRev = max(gRev,inside*max(smoothstep(w.x+w.z-${o(a.head)},w.x+w.z-${o(a.head*.4)},gH),smoothstep(x0+w.y-${o(a.jamb)},x0+w.y-${o(a.jamb*.4)},gU)));
  }
  diffuseColor.rgb *= 1.0-(1.0-${o(a.shade)})*gRev*gStreet;
 }
#endif
// balmoral-facade-25-end
#endif`}var Cn={warm:[1.1,.97,.84],attic:{from:28.5,to:36,dark:.64}};function wn(e){return`
// balmoral-warm-26-begin
#if NUM_HEMI_LIGHTS > 0
 {
  float wFull = smoothstep(0.3,0.45,dot(hemisphereLights[0].skyColor,vec3(0.2126,0.7152,0.0722)))*(${e});
  vec3 wN = normalize((vec4(vNormal,0.0)*viewMatrix).xyz);
  float wStreet = max(smoothstep(0.45,0.8,-wN.z),smoothstep(0.45,0.8,wN.x));
  diffuseColor.rgb *= mix(vec3(1.0),${(e=>`vec3(${e.map(e=>e.toFixed(3)).join(`,`)})`)(Cn.warm)},wStreet*wFull);
 }
#endif
// balmoral-warm-26-end`}function Tn(e){let t=Cn.attic,n=e=>e.toFixed(3);return`
// frontage-26-begin
#if NUM_HEMI_LIGHTS > 0
 {
  float aFull = smoothstep(0.3,0.45,dot(hemisphereLights[0].skyColor,vec3(0.2126,0.7152,0.0722)));
  vec3 aN = normalize((vec4(vNormal,0.0)*viewMatrix).xyz);
  float aH = (cameraPosition - vViewPosition*mat3(viewMatrix)).y-${n(e)};
  float aHotel = step(vPaintStone.x,-0.5)*(1.0-step(1.5,vPaintStone.y));
  float aMound = max(smoothstep(0.45,0.8,-aN.x),smoothstep(0.45,0.8,aN.z));
  diffuseColor.rgb *= 1.0-${n(1-t.dark)}*smoothstep(${n(t.from)},${n(t.to)},aH)*aHotel*aMound*aFull;
 }
#endif
// frontage-26-end`}var En={street:{tint:[1.1,.99,.84],k:.85,dark:.9},mottle:{cell:[2.8,2.2],fine:[1.2,1],fineShare:.38,street:.38,mound:.3,attic:[.38,26],bias:.1,from:[9,20],lift:1.5,fade:[3,6]}};function Dn(e,t){let n=En,r=n.street,i=n.mottle,a=e=>e.toFixed(4),o=e=>`vec3(${e.map(a).join(`,`)})`,s=e=>`fract(sin(dot(${e},vec2(127.1,311.7)))*43758.55)`,c=(e,t)=>`
  vec2 ${e}P = ${t};
  vec2 ${e}I = floor(${e}P);
  vec2 ${e}F = fract(${e}P);
  ${e}F = ${e}F*${e}F*(3.0-2.0*${e}F);
  float ${e} = mix(mix(${s(`${e}I`)},${s(`${e}I+vec2(1.0,0.0)`)},${e}F.x),mix(${s(`${e}I+vec2(0.0,1.0)`)},${s(`${e}I+vec2(1.0,1.0)`)},${e}F.x),${e}F.y);`;return`
// balmoral-stone-27-begin
#if NUM_HEMI_LIGHTS > 0
 {
  float kFull = smoothstep(0.3,0.45,dot(hemisphereLights[0].skyColor,vec3(0.2126,0.7152,0.0722)))*(${e});
  vec3 kN = normalize((vec4(vNormal,0.0)*viewMatrix).xyz);
  vec3 kW = cameraPosition - vViewPosition*mat3(viewMatrix);
  float kH = kW.y-${a(t)};
  float kStreet = max(smoothstep(0.45,0.8,-kN.z),smoothstep(0.45,0.8,kN.x))*step(0.0,kH);
  float kMound = max(smoothstep(0.45,0.8,-kN.x),smoothstep(0.45,0.8,kN.z))*step(0.0,kH);
  // wave 27 (BALMORAL_W27.street): the street fronts a grey-brown in shade
  vec3 kC = diffuseColor.rgb;
  float kL = dot(kC,vec3(0.2126,0.7152,0.0722));
  kC = mix(kC,kL*${o(r.tint)},${a(r.k)})*${a(r.dark)};
  // wave 27 (BALMORAL_W27.mottle): world-space patches, faded out where a cell is under a few pixels
  float kA = kW.x+kW.z;${c(`kN1`,`vec2(kA/${a(i.cell[0])},kW.y/${a(i.cell[1])})`)}${c(`kN2`,`vec2(kA/${a(i.fine[0])}+7.31,kW.y/${a(i.fine[1])}+3.17)`)}
  float kPx = max(fwidth(kA)/${a(i.fine[0])},fwidth(kW.y)/${a(i.fine[1])});
  float kNear = 1.0-smoothstep(${a(1/i.fade[1])},${a(1/i.fade[0])},kPx);
  float kS = mix(kN1,kN2,${a(i.fineShare)})*2.0-1.0;
  float kAttic = smoothstep(${a(i.attic[1])},${a(i.attic[1]+1.5)},kH)*kMound;
  float kAmp = ${a(i.street)}*kStreet+${a(i.mound)}*smoothstep(${a(i.from[0])},${a(i.from[1])},kH)*kMound+${a(i.attic[0]-i.mound)}*kAttic;
  float kLift = mix(1.0,${a(i.lift)},kMound);
  vec3 kOut = mix(diffuseColor.rgb,kC,kStreet)*kLift*(1.0-kAmp*kNear*kS-${a(i.bias)}*kAttic);
  diffuseColor.rgb = mix(diffuseColor.rgb,kOut,kFull);
 }
#endif
// balmoral-stone-27-end`}var On={east:.75,far:[200,260],dark:.55};function kn(e){let t=On,n=e=>e.toFixed(3),r=e=>`vec3(${e.map(e=>e.toFixed(4)).join(`,`)})`;return`
// frontage-slate-27-begin
#if NUM_HEMI_LIGHTS > 0
#ifdef USE_COLOR
 {
  float sFull = smoothstep(0.3,0.45,dot(hemisphereLights[0].skyColor,vec3(0.2126,0.7152,0.0722)));
  float sSlate = 0.0;${e.map(e=>`
  sSlate = max(sSlate,1.0-step(0.004,length(vColor.rgb-${r(e)})));`).join(``)}
  float sEast = smoothstep(${n(t.east)},${n(t.east+.1)},normalize((vec4(vNormal,0.0)*viewMatrix).xyz).x);
  float sFar = smoothstep(${n(t.far[0])},${n(t.far[1])},length(vViewPosition));
  diffuseColor.rgb *= 1.0-${n(1-t.dark)}*sSlate*sEast*sFar*sFull;
 }
#endif
#endif
// frontage-slate-27-end`}var An={gable:[.58,.57,.63],gableFrom:26,streak:{sources:[8.2,12.78,16.48,20.08,23.6],cells:[1.6,2.7],on:[.4,.35],skip:.4,width:[.5,.95],len:[1.4,4.6],dark:.48,fade:[6,10]},bays:{group:3,back:.85,shadow:[1,.5],side:1,far:[.5,.8]},soffit:{cornice:[.9,.5],mound:.6,courses:[4.3,8.2,12.78,16.48,20.08],course:[.5,.7]},lift:1.22,facadeStreak:0};function jn(e,t,n,r){let i=An,a=i.streak,o=i.bays,s=i.soffit,c=e=>e.toFixed(4),l=e=>`vec3(${e.map(c).join(`,`)})`,u=(e,t)=>`fract(sin((${e})*${c(t)})*43758.55)`;return`
// balmoral-stone-28-begin
#if NUM_HEMI_LIGHTS > 0
 {
  float qFull = smoothstep(0.3,0.45,dot(hemisphereLights[0].skyColor,vec3(0.2126,0.7152,0.0722)))*(${e});
  vec3 qN = normalize((vec4(vNormal,0.0)*viewMatrix).xyz);
  vec3 qW = cameraPosition - vViewPosition*mat3(viewMatrix);
  float qH = qW.y-${c(t)};
  float qMound = max(smoothstep(0.45,0.8,-qN.x),smoothstep(0.45,0.8,qN.z))*step(0.0,qH);
  float qStreet = max(smoothstep(0.45,0.8,-qN.z),smoothstep(0.45,0.8,qN.x))*step(0.0,qH);
  float qK = 1.0;
  // wave 28 (BALMORAL_W28.streak): soot streaks hanging from the courses and the gables' ledges, world-space columns
  float qK0 = 1.0;${a.cells.map((e,t)=>`
  {
   float qA${t} = (qW.x+qW.z)/${c(e)}+${c(.37*t)};
   float qCol${t} = floor(qA${t})+${c(31*t)};
   float qWid${t} = 0.5*mix(${c(a.width[0])},${c(a.width[1])},${u(`qCol${t}`,5.17)});
   float qX${t} = fract(qA${t})-0.5-(0.5-qWid${t})*(2.0*${u(`qCol${t}`,7.77)}-1.0);
   float qIn${t} = (1.0-smoothstep(0.0,qWid${t},abs(qX${t})))*step(1.0-${c(a.on[t])},${u(`qCol${t}`,9.31)});
   float qLen${t} = mix(${c(a.len[0])},${c(a.len[1])},${u(`qCol${t}`,2.71)});
   float qSt${t} = 0.0;${a.sources.map((e,n)=>`
   qSt${t} = max(qSt${t},step(${c(a.skip)},${u(`qCol${t}+${c(n*13.1)}`,3.33)})*clamp(1.0-(${c(e)}-qH)/qLen${t},0.0,1.0)*smoothstep(0.0,0.15,${c(e)}-qH));`).join(``)}
   qK0 = min(qK0,1.0-${c(a.dark)}*(0.6+0.4*${u(`qCol${t}`,4.41)})*qSt${t}*qIn${t}*(1.0-smoothstep(${c(1/a.fade[1])},${c(1/a.fade[0])},fwidth(qA${t}))));
  }`).join(``)}
  qK *= mix(1.0,qK0,qMound${n?`*${c(i.facadeStreak)}`:``});${n?`
  // wave 28 (BALMORAL_W28.bays): the Mound faces' bays in groups, alternately forward and set back, the forward group's shadow on the next
  float qU = vMapUv.x/${c(o.group)};
  float qBack = floor(qU)-2.0*floor(0.5*qU);
  float qE = ${o.side>0?`fract(qU)`:`1.0-fract(qU)`}*${c(o.group*n.bay)};
  // pass 4d (the p3 score: wv-overview x 590-670 y 290-340 banded, a dark line at x ~598: these bays, not the streaks): faded out where
  // the shadow strip falls under a few pixels (BALMORAL_W28.bays.far, m a pixel), so only the near views take them (4e: .5-.8, was .22-.4,
  // which faded them from the Mound view too, about 0.3 m a pixel there; wv-overview about 1.1)
  float qNearB = 1.0-smoothstep(${c(o.far[0])},${c(o.far[1])},fwidth(qE));
  qK *= mix(1.0,${c(o.back)}*(1.0-${c(o.shadow[1])}*(1.0-smoothstep(0.0,${c(o.shadow[0])},qE))),qBack*qMound*qNearB);
  // wave 28 (BALMORAL_W28.soffit): a hard-topped shadow under the main cornice and each string course
  float qC = ${c(n.cornice)}-qH;
  float qSoff = (1.0-${c(s.cornice[1])})*step(0.0,qC)*(1.0-smoothstep(${c(s.cornice[0]*.55)},${c(s.cornice[0])},qC));
${s.courses.map(e=>`
  qSoff = max(qSoff,${c(1-s.course[1])}*step(0.0,${c(e)}-qH)*(1.0-smoothstep(${c(s.course[0]*.5)},${c(s.course[0])},${c(e)}-qH)));`).join(``)}
  qK *= 1.0-qSoff*(qStreet+${c((1-s.mound)/(1-s.cornice[1]))}*qMound);
  qK *= mix(1.0,${c(i.lift)},qMound);`:`
  // wave 28 (BALMORAL_W28.gable): the Mound faces' gables, dormer cheeks and stacks darker than the walls, a warm grey
  vec3 qG = mix(vec3(1.0),${l(i.gable)},smoothstep(${c(i.gableFrom)},${c(i.gableFrom+1)},qH)*qMound);
  diffuseColor.rgb *= mix(vec3(1.0),qG,qFull);${r?`
#ifdef USE_COLOR
  // pass 4b: the Mound faces' volutes (their own dressing colour, not the hotel's stone) to the gables' tone, so no pale flecks
  // (every face but the street fronts': the canted bays' gables face between west and north, under qMound's gate; p4b Mound (200,161))
  float qVol = (1.0-step(0.002,length(vColor.rgb-vec3(${r.map(e=>e.toFixed(5)).join(`,`)}))))*smoothstep(0.3,0.45,dot(hemisphereLights[0].skyColor,vec3(0.2126,0.7152,0.0722)));
  diffuseColor.rgb *= mix(vec3(1.0),mix(vec3(1.0),${l(i.gable)},1.0-max(smoothstep(0.45,0.8,-qN.z),smoothstep(0.45,0.8,qN.x))),qVol);
#endif`:``}`}
  diffuseColor.rgb *= mix(1.0,qK,qFull);
 }
#endif
// balmoral-stone-28-end`}var Mn={pale:{knee:1,hue:[1,.84,.86],mid:[1,.95,.955],course:[.72,.6,.48],split:[1,1.3],under:.5},warm:[.85,1,1.35],cornice:{px:4,m:[.3,.9],tone:.42},balcony:{at:8.2,px:3.5,m:[.3,.8],tone:.64},sills:[12.78,16.48,20.08],sill:{px:2,m:[.12,.4],tone:.66},lift:1.1,step:{px:3.5,m:[.25,.8],tone:.55,far:.8},gable:{tint:[1.1,1,.84],from:26,below:25.5},courses:{pale:1.05,tone:.85,top:26.6}};function Nn(e,t,n,r){let i=Mn,a=e=>e.toFixed(4),o=r?`texture2D(map,vMapUv).rgb`:`vColor.rgb`;return`
// balmoral-stone-29-begin
#if NUM_HEMI_LIGHTS > 0
${r?``:`#ifdef USE_COLOR
`} {
  float zFull = smoothstep(0.3,0.45,dot(hemisphereLights[0].skyColor,vec3(0.2126,0.7152,0.0722)))*(${e});
  vec3 zN = normalize((vec4(vNormal,0.0)*viewMatrix).xyz);
  vec3 zW = cameraPosition - vViewPosition*mat3(viewMatrix);
  float zH = zW.y-${a(t)};
  float zMound = max(smoothstep(0.45,0.8,-zN.x),smoothstep(0.45,0.8,zN.z))*step(0.0,zH);
  float zStreet = max(smoothstep(0.45,0.8,-zN.z),smoothstep(0.45,0.8,zN.x))*step(0.0,zH);
  // wave 29 (BALMORAL_W29.pale): the Mound faces' pale dressings down to about the stone's luma, their hue kept
  float zL = max(dot(${o},vec3(0.2126,0.7152,0.0722)),1e-4);
  float zPale = max(zMound,smoothstep(${a(i.pale.under)},${a(i.pale.under+.2)},-zN.y)*smoothstep(0.3,0.6,-normalize(cameraPosition-zW).x)*step(0.0,zH))${r?``:`*step(zH,${a(i.gable.below)})`};
  float zK = mix(1.0,min(1.0,${a(i.pale.knee*n)}/zL),zPale);
  vec3 zHue = mix(vec3(${i.pale.mid.map(a).join(`,`)}),vec3(${(r?i.pale.hue:i.pale.course).map(a).join(`,`)}),smoothstep(${a(i.pale.split[0]*n)},${a(i.pale.split[1]*n)},zL));
  diffuseColor.rgb *= mix(vec3(1.0),zHue,zPale*zFull);${r?`
  // wave 29 (BALMORAL_W29.bands): hard shadow bands under the main cornice and the balcony course, blackened lines under the sills, each
  // a few pixels deep on screen within its metres
  float zFw = fwidth(zH);
  float zC = ${a(r.cornice)}-zH;
  float zB = ${a(1-i.cornice.tone)}*step(0.0,zC)*(1.0-step(clamp(${a(i.cornice.px)}*zFw,${a(i.cornice.m[0])},${a(i.cornice.m[1])}),zC));
  zB = max(zB,${a(1-i.balcony.tone)}*step(0.0,${a(i.balcony.at)}-zH)*(1.0-step(clamp(${a(i.balcony.px)}*zFw,${a(i.balcony.m[0])},${a(i.balcony.m[1])}),${a(i.balcony.at)}-zH)));${i.sills.map(e=>`
  zB = max(zB,${a(1-i.sill.tone)}*step(0.0,${a(e)}-zH)*(1.0-step(clamp(${a(i.sill.px)}*zFw,${a(i.sill.m[0])},${a(i.sill.m[1])}),${a(e)}-zH)));`).join(``)}
  zK *= mix(1.0,${a(i.lift)},zStreet);
  float zD = 1.0-zB*max(zStreet,zMound);
  // wave 29 (BALMORAL_W29.step): a hard shadow strip at the foot of each set-back group's edge on the Mound faces, a few pixels wide
  float zU = vMapUv.x/${a(r.group)};
  float zBack = floor(zU)-2.0*floor(0.5*zU);
  float zE = fract(zU)*${a(r.group*r.bay)};
  float zFe = fwidth(zE);
  zD *= mix(1.0,${a(i.step.tone)},zBack*zMound*(1.0-step(clamp(${a(i.step.px)}*zFe,${a(i.step.m[0])},${a(i.step.m[1])}),zE))*(1.0-step(${a(i.step.far)},zFe)));
  diffuseColor.rgb *= mix(vec3(1.0),pow(vec3(zD),vec3(${i.warm.map(a).join(`,`)})),zFull);`:``}
  diffuseColor.rgb *= mix(1.0,zK,zFull);${r?``:`
  // wave 29 pass 3 (BALMORAL_W29.courses): the street fronts' pale dressings blackened
  diffuseColor.rgb *= mix(1.0,${a(i.courses.tone)},zFull*zStreet*step(${a(i.courses.pale*n)},zL)*step(zH,${a(i.courses.top)}));`}${r?``:`
  // wave 29 (BALMORAL_W29.gable): the Mound faces' gables, dormer cheeks and stacks warmed at their value
  diffuseColor.rgb *= mix(vec3(1.0),vec3(${i.gable.tint.map(a).join(`,`)}),zFull*zMound*smoothstep(${a(i.gable.from)},${a(i.gable.from+1)},zH));`}
 }
${r?``:`#endif
`}#endif
// balmoral-stone-29-end`}var Pn={bands:{top:24.5,frieze:23.9,balcony:8.2,sills:[12.78,16.48,20.08],px:[5,5,5],m:[[.3,.7],[.3,.7],[.3,.55]],tone:.56},cornice:{face:[25,26.5],lift:2.6,frieze:[23.3,25],shade:.6,grey:.55},streak:{from:25,cell:2.1,on:.5,width:[.35,.7],len:[12,24],dark:.42,fall:.5,fade:[6,10]},bays:{wave:7.3,k:.28},upper:{from:[13,24],dark:.84},lift:{street:1.12,mound:1.02},splay:{gain:2.2,shade:.5,match:.97},warm:[.95,1,1.1]};function Fn(e,t,n,r,i){let a=Pn,o=a.bands,s=a.streak,c=Mn,l=e=>e.toFixed(4),u=(e,t)=>`fract(sin((${e})*${l(t)})*43758.55)`,d=(e,t,n,r,i)=>`${l(1-i)}*step(0.0,${e}-yH)*(1.0-step(clamp(${l(n)}*yFw,${l(r[0])},${l(r[1])}),${l(t)}-yH))`,f=e=>[...new Map(e.map(e=>[e.map(e=>e.toFixed(4)).join(),e])).values()],[p,m,h,g]=i.box,_=`step(${l(p)},yW.x)*step(yW.x,${l(h)})*step(${l(m)},yW.z)*step(yW.z,${l(g)})`,v=e=>e.length?`${e.map(([e,t])=>`smoothstep(${l(a.splay.match)},${l((1+a.splay.match)/2)},dot(normalize(yN.xz+vec2(0.00001,0.0)),vec2(${l(e)},${l(t)})))`).reduce((e,t)=>`max(${e},${t})`)}*${_}*yUp`:`0.0`;return`
// balmoral-stone-30-begin
#if NUM_HEMI_LIGHTS > 0
${n?``:`#ifdef USE_COLOR
`} {
  float yFull = smoothstep(0.3,0.45,dot(hemisphereLights[0].skyColor,vec3(0.2126,0.7152,0.0722)))*(${e});
  vec3 yN = normalize((vec4(vNormal,0.0)*viewMatrix).xyz);
  vec3 yW = cameraPosition - vViewPosition*mat3(viewMatrix);
  float yH = yW.y-${l(t)};
  float yUp = 1.0-smoothstep(0.3,0.5,abs(yN.y));
  float yMound = max(smoothstep(0.45,0.8,-yN.x),smoothstep(0.45,0.8,yN.z))*step(0.0,yH)*yUp;
  float yStreet = max(smoothstep(0.45,0.8,-yN.z),smoothstep(0.45,0.8,yN.x))*step(0.0,yH)*yUp;
  float yK = 1.0;
  // wave 30 (BALMORAL_W30.streak): long soot streaks hanging from the cornice's foot down the bays, street fronts and Mound faces
  float yA = (yW.x+yW.z)/${l(s.cell)};
  float yCol = floor(yA);
  float yWid = 0.5*mix(${l(s.width[0])},${l(s.width[1])},${u(`yCol+3.1`,5.17)});
  float yX = fract(yA)-0.5-(0.5-yWid)*(2.0*${u(`yCol+3.1`,7.77)}-1.0);
  float yIn = (1.0-smoothstep(0.0,yWid,abs(yX)))*step(1.0-${l(s.on)},${u(`yCol+3.1`,9.31)});
  float yLen = mix(${l(s.len[0])},${l(s.len[1])},${u(`yCol+3.1`,2.71)});
  float yDrop = ${l(s.from)}-yH;
  float ySt = yIn*step(0.0,yDrop)*pow(clamp(1.0-yDrop/yLen,0.0,1.0),${l(s.fall)})*(1.0-smoothstep(${l(1/s.fade[1])},${l(1/s.fade[0])},fwidth(yA)));
  yK *= 1.0-(1.0-${l(s.dark)})*(0.55+0.45*${u(`yCol+3.1`,4.41)})*ySt*max(yStreet,yMound);
  // wave 30 (BALMORAL_W30.upper): the Mound faces' upper storeys darker
  yK *= mix(1.0,${l(a.upper.dark)},smoothstep(${l(a.upper.from[0])},${l(a.upper.from[1])},yH)*step(yH,${l(Mn.gable.below)})*yMound);${n?`
  // wave 30 (BALMORAL_W30.bays): the street fronts' bays part in value along the wall
  float yB = yA*${l(s.cell/a.bays.wave)};
  float yBf = fract(yB);
  float yBn = mix(${u(`floor(yB)+0.7`,3.97)},${u(`floor(yB)+1.7`,3.97)},yBf*yBf*(3.0-2.0*yBf));
  yK *= 1.0+${l(a.bays.k)}*(2.0*yBn-1.0)*yStreet;
  // wave 30 (BALMORAL_W30.bands): hard shadows under the frieze's foot, the balcony and the sills on the street fronts, beyond wave 29's
  float yFw = fwidth(yH);
  float yB30 = ${d(l(o.top),o.frieze,o.px[0],o.m[0],o.tone)};
  yB30 = max(yB30,${d(l(o.balcony),o.balcony,o.px[1],o.m[1],o.tone)});${o.sills.map(e=>`
  yB30 = max(yB30,${d(l(e),e,o.px[2],o.m[2],o.tone)});`).join(``)}
  float yB29 = ${d(l(c.balcony.at),c.balcony.at,c.balcony.px,c.balcony.m,c.balcony.tone)};${c.sills.map(e=>`
  yB29 = max(yB29,${d(l(e),e,c.sill.px,c.sill.m,c.sill.tone)});`).join(``)}
  float yD = min(1.0,(1.0-yB30)/(1.0-yB29));
  yK *= mix(1.0,${l(a.lift.street)},yStreet)*mix(1.0,${l(a.lift.mound)},yMound);
  // wave 30 (BALMORAL_W30.splay): the Mound's canted bays, the sunward splay lit and the far one in shade
  yK *= mix(1.0,${l(a.splay.gain)},${v(f(i.lit))});
  yK *= mix(1.0,${l(a.splay.shade)},${v(f(i.dark))});
  diffuseColor.rgb *= mix(vec3(1.0),pow(vec3(mix(1.0,yD,yStreet)),vec3(${a.warm.map(l).join(`,`)})),yFull);`:`
  // wave 30 (BALMORAL_W30.cornice): the main cornice's upright face a lit lip, the frieze under it in its shadow, on the street fronts
  float yFr = (1.0-step(0.002,length(vColor.rgb-vec3(${r.map(e=>e.toFixed(5)).join(`,`)}))))*yStreet;
  yK *= mix(1.0,${l(a.cornice.lift)},yFr*step(${l(a.cornice.face[0])},yH)*step(yH,${l(a.cornice.face[1])}));
  float yFz = yFr*step(${l(a.cornice.frieze[0])},yH)*step(yH,${l(a.cornice.frieze[1])})*yFull;
  yK *= mix(1.0,${l(a.cornice.shade)},yFz);
  // pass 4 (the p3 capture: the darkened frieze a saturated brown, (42,33,22) at east end x 720 y 421): taken BALMORAL_W30.cornice.grey of the way to its luma
  diffuseColor.rgb = mix(diffuseColor.rgb,vec3(dot(diffuseColor.rgb,vec3(0.2126,0.7152,0.0722)))*vec3(1.03,0.99,0.94),${l(a.cornice.grey)}*yFz);`}
  diffuseColor.rgb *= mix(1.0,yK,yFull);
 }
${n?``:`#endif
`}#endif
// balmoral-stone-30-end`}var In={warm:{tint:[1.3,1.03,.78],top:60,from:[.04,.12]},bays:{k:.42},soot:{from:[20.5,24.2],dark:.72},grey:{from:[12,16],tint:[1.19,1.36,1.62]},knee:{below:13.5,at:1.2,slope:.4},teeth:{band:[24.6,25],soffit:[24.9,25.05],pitch:1.05,width:.42,lit:.8,fade:[7,11]}};function Ln(e,t,n,r,i=e){if(n===`tower`)return Rn(t);let a=In,o=a.teeth,s=e=>e.toFixed(4),c=e=>`vec3(${e.map(e=>e.toFixed(5)).join(`,`)})`,l=e=>`(1.0-step(0.002,length(vColor.rgb-${c(e)})))`;return`
// balmoral-stone-31-begin
#if NUM_HEMI_LIGHTS > 0
${n?``:`#ifdef USE_COLOR
`} {
  float qFull = smoothstep(0.3,0.45,dot(hemisphereLights[0].skyColor,vec3(0.2126,0.7152,0.0722)))*(${i});
  float qG = ${e};
  vec3 qN = normalize((vec4(vNormal,0.0)*viewMatrix).xyz);
  vec3 qW = cameraPosition - vViewPosition*mat3(viewMatrix);
  float qH = qW.y-${s(t)};
  float qUp = 1.0-smoothstep(0.3,0.5,abs(qN.y));
  float qMound = max(smoothstep(0.45,0.8,-qN.x),smoothstep(0.45,0.8,qN.z))*step(0.0,qH)*qUp;
  float qStreet = max(smoothstep(0.45,0.8,-qN.z),smoothstep(0.45,0.8,qN.x))*step(0.0,qH)*qUp;
  vec3 qC = diffuseColor.rgb;
  float qL = dot(qC,vec3(0.2126,0.7152,0.0722));
  // wave 31 (BALMORAL_W31.warm): the street fronts a red-brown sandstone in their shade
  qC *= mix(vec3(1.0),vec3(${a.warm.tint.map(s).join(`,`)}),qStreet*step(qH,${s(a.warm.top)})*smoothstep(${s(a.warm.from[0])},${s(a.warm.from[1])},qL));
  // wave 31 (BALMORAL_W31.grey): the Mound faces' upper storeys, attic and gables a greyer, lighter soot
  qC *= mix(vec3(1.0),vec3(${a.grey.tint.map(s).join(`,`)}),qG*qMound*smoothstep(${s(a.grey.from[0])},${s(a.grey.from[1])},qH));
  // wave 31 (BALMORAL_W31.knee): the Mound faces' lower storeys' highlights held under cream
  float qK = ${s(a.knee.at)}+(qL-${s(a.knee.at)})*${s(a.knee.slope)};
  qC *= mix(1.0,min(1.0,qK/max(qL,1e-4)),qG*qMound*step(qH,${s(a.knee.below)}));${n?`
  // wave 31 (BALMORAL_W31.bays): each bay of the street fronts its own tone
  float qI = floor(vMapUv.x)+37.0*step(0.5,qN.x);
  qC *= 1.0+${s(a.bays.k)}*(2.0*fract(sin(qI*12.9898+4.1)*43758.55)-1.0)*qStreet;
  // wave 31 (BALMORAL_W31.soot): the street fronts sooted under the frieze
  qC *= mix(1.0,${s(a.soot.dark)},qG*qStreet*smoothstep(${s(a.soot.from[0])},${s(a.soot.from[1])},qH));`:`
  // wave 31 (BALMORAL_W31.teeth): a modillion row under the main cornice on the street fronts
  float qA = (qW.x+qW.z)/${s(o.pitch)};
  float qFa = fwidth(qA);
  float qT = (1.0-smoothstep(${s(o.width)}-qFa,${s(o.width)}+qFa,fract(qA)))*(1.0-smoothstep(${s(1/o.fade[1])},${s(1/o.fade[0])},qFa));
  float qSoffit = smoothstep(0.8,0.9,-qN.y)*step(${s(o.soffit[0])},qH)*step(qH,${s(o.soffit[1])})*${l(r.frieze)};
  qT *= max(qStreet*step(${s(o.band[0])},qH)*step(qH,${s(o.band[1])})*max(max(${l(r.frieze)},${l(r.cornice)}),${l(r.headShade)}),qSoffit);
  qC = mix(qC,${c(r.cornice)}*${s(o.lit)},qT*qG);`}
  diffuseColor.rgb = mix(diffuseColor.rgb,qC,qFull);
 }
${n?``:`#endif
`}#endif
// balmoral-stone-31-end`}function Rn(e){let t=e=>e.toFixed(4),n=In.warm;return`
// balmoral-tower-31-begin
#if NUM_HEMI_LIGHTS > 0
 {
  float qFull = smoothstep(0.3,0.45,dot(hemisphereLights[0].skyColor,vec3(0.2126,0.7152,0.0722)));
  vec3 qN = normalize((vec4(vNormal,0.0)*viewMatrix).xyz);
  vec3 qW = cameraPosition - vViewPosition*mat3(viewMatrix);
  float qStreet = max(smoothstep(0.45,0.8,-qN.z),smoothstep(0.45,0.8,qN.x))*step(0.0,qW.y-${t(e)})*(1.0-smoothstep(0.3,0.5,abs(qN.y)));
  float qL = dot(diffuseColor.rgb,vec3(0.2126,0.7152,0.0722));
  diffuseColor.rgb *= mix(vec3(1.0),vec3(${n.tint.map(t).join(`,`)}),qFull*qStreet*smoothstep(${t(n.from[0])},${t(n.from[1])},qL));
 }
#endif
// balmoral-tower-31-end`}var zn={pink:{tint:[.97,.98,1.17],grey:.4,from:[.04,.12]},ashlar:{course:.62,block:1.25,k:.26,fade:[8,10]},soot:{under:[8.2,12.78,16.48,20.08,23.9],dark:.85,reach:1.4},mound:{even:.8,split:[19.6,20.4],low:[150,132,111],high:[131,118,106],chroma:1.6,drop:[15.5,20.4],dark:.78,roof:25,soot:.9},hump:{rise:[26.1,28.5],foot:.95,crown:2.2,turn:.45},corner:{dark:.45}};function Bn(e,t,n,r){let i=zn,a=i.mound,o=i.ashlar,s=e=>e.toFixed(4),c=e=>`vec3(${e.map(e=>e.toFixed(5)).join(`,`)})`,l=e=>e.map(e=>(e/255)**2.2),u=e=>{let t=l(e),n=.2126*t[0]+.7152*t[1]+.0722*t[2],r=t.map(e=>(e/n)**+a.chroma),i=.2126*r[0]+.7152*r[1]+.0722*r[2];return r.map(e=>e/i)},d=e=>`(1.0-step(0.002,length(vColor.rgb-${c(e)})))`,f=n===`paint`?d(r.stone):`1.0`;return`
// balmoral-stone-32-begin
#if NUM_HEMI_LIGHTS > 0
${n===`paint`?`#ifdef USE_COLOR
`:``} {
  float zDay = smoothstep(0.3,0.45,dot(hemisphereLights[0].skyColor,vec3(0.2126,0.7152,0.0722)));
  float zFull = zDay*(${e});
  vec3 zN = normalize((vec4(vNormal,0.0)*viewMatrix).xyz);
  vec3 zW = cameraPosition - vViewPosition*mat3(viewMatrix);
  float zH = zW.y-${s(t)};
  float zUp = 1.0-smoothstep(0.3,0.5,abs(zN.y));
  float zMound = max(smoothstep(0.45,0.8,-zN.x),smoothstep(0.45,0.8,zN.z))*step(0.0,zH)*zUp;
  float zStreet = max(smoothstep(0.45,0.8,-zN.z),smoothstep(0.45,0.8,zN.x))*step(0.0,zH)*zUp;
  float zStone = ${f};
  vec3 zC = diffuseColor.rgb;
  float zL = dot(zC,vec3(0.2126,0.7152,0.0722));
  // wave 32 (BALMORAL_W32.corner): a diagonal facet, both a street face and a Mound face, off wave 31's Mound grey and to the lit bows' tone
  float zBoth = min(zStreet,zMound)*zStone${n===`tower`?`*0.0`:``};
  zC *= mix(vec3(1.0),vec3(${In.grey.tint.map(e=>s(i.corner.dark/e)).join(`,`)}),zBoth*smoothstep(${s(In.grey.from[0])},${s(In.grey.from[1])},zH));
  zC *= mix(1.0,${s(i.corner.dark)},zBoth*(1.0-smoothstep(${s(In.grey.from[0])},${s(In.grey.from[1])},zH)));
  zL = dot(zC,vec3(0.2126,0.7152,0.0722));
  // wave 32 (BALMORAL_W32.pink): the street fronts' shade a greyer pink-brown at its own luma
  vec3 zP = zC*vec3(${i.pink.tint.map(s).join(`,`)});
  zP *= zL/max(dot(zP,vec3(0.2126,0.7152,0.0722)),1e-5);
  zP = mix(zP,vec3(zL),${s(i.pink.grey)});
  zC = mix(zC,zP,zStreet*(1.0-zBoth)*zStone*smoothstep(${s(i.pink.from[0])},${s(i.pink.from[1])},zL));
  // wave 32 (BALMORAL_W32.mound): the Mound faces one hue below and one above the top storey's course, the top band darker, the gables evenly weathered
  float zHi = smoothstep(${s(a.split[0])},${s(a.split[1])},zH);
  zC = mix(zC,zL*mix(${c(u(a.low))},${c(u(a.high))},zHi),${s(a.even)}*zMound*zStone);
  zC *= mix(1.0,${s(a.dark)},smoothstep(${s(a.drop[0])},${s(a.drop[1])},zH)*step(zH,${s(a.roof)})*zMound*zStone);
  zC *= mix(1.0,${s(a.soot)},step(${s(a.roof)},zH)*zMound*zStone);${n===`facade`?`
  // wave 32 (BALMORAL_W32.ashlar): the street fronts' walling in coursed blocks, each its own tone
  float zCo = zH/${s(o.course)};
  float zAl = mix(zW.x,zW.z,step(0.5,zN.x))/${s(o.block)}+0.5*(floor(zCo)-2.0*floor(0.5*zCo));
  float zHs = fract(sin(floor(zCo)*17.13+floor(zAl)*7.31+3.7)*43758.55);
  float zFa = 1.0-smoothstep(${s(1/o.fade[1])},${s(1/o.fade[0])},fwidth(zCo));
  zC *= 1.0+${s(o.k)}*(2.0*zHs-1.0)*zFa*zStreet;
  // wave 32 (BALMORAL_W32.soot): a soft soot under each course on the street fronts
  float zS = 0.0;${i.soot.under.map(e=>`
  zS = max(zS,step(0.0,${s(e)}-zH)*pow(clamp(1.0-(${s(e)}-zH)/${s(i.soot.reach)},0.0,1.0),1.5));`).join(``)}
  zC *= mix(1.0,${s(i.soot.dark)},zS*zStreet);`:``}${n===`paint`?`
  // wave 32 (BALMORAL_W32.hump): the bows' slate cones graded up their rise and lighter on the facets turned east
  float zBow = ${d(r.bowSlate)};
  float zT = smoothstep(${s(i.hump.rise[0])},${s(i.hump.rise[1])},zH);
  diffuseColor.rgb = mix(diffuseColor.rgb,zC,zFull);
  diffuseColor.rgb *= mix(1.0,mix(${s(i.hump.foot)},${s(i.hump.crown)},zT)*(1.0+${s(i.hump.turn)}*zN.x),zBow*zDay);`:`
  diffuseColor.rgb = mix(diffuseColor.rgb,zC,zFull);`}
 }
${n===`paint`?`#endif
`:``}#endif
// balmoral-stone-32-end`}var Vn={hue:{even:.85,street:[150,136,117],mound:[150,130,102],dark:.78},glass:{windows:[[.6,2.4,3.7,1],[5.3,1.5,1.9,0],[9.2,1.7,2.6,0],[13,1.5,2.45,0],[16.7,1.4,2.1,0],[20.3,1.32,1.9,1]],sky:[.1,.122,.15],vary:[.3,1.1],ground:.55,blind:.25,cream:[.15,.135,.11],sash:[.8,.75,.66],jamb:.3,reach:.4,pane:.28,mound:{sky:[.75,.7,.62],sash:[.62,1.6],wall:{knee:.75,south:.46,keep:.4},wide:[1.5,1.17]}},bow:{stone:[.2,.168,.124],course:.62,block:1.7,joint:.72},lead:[1.06,1,.84]},Hn={street:.45,floor:.026};function Un(e,t,n,r={}){let i=Vn,a=i.glass,o=i.bow,s=e=>e.toFixed(4),c=e=>`vec3(${e.map(e=>e.toFixed(5)).join(`,`)})`,l=e=>{let t=e.map(e=>(e/255)**2.2),n=.2126*t[0]+.7152*t[1]+.0722*t[2];return t.map(e=>e/n)},u=e=>`(1.0-step(0.002,length(vColor.rgb-${c(e)})))`,d=r.tile,f=r.paint;return`
// balmoral-stone-34-begin
#if NUM_HEMI_LIGHTS > 0
${n===`paint`?`#ifdef USE_COLOR
`:n===`tower`||n===`facade`?`#ifdef USE_MAP
`:``} {
  float kDay = smoothstep(0.3,0.45,dot(hemisphereLights[0].skyColor,vec3(0.2126,0.7152,0.0722)));
  vec3 kN = normalize((vec4(vNormal,0.0)*viewMatrix).xyz);
  vec3 kW = cameraPosition - vViewPosition*mat3(viewMatrix);
  float kH = kW.y-${s(t)};
  float kMound = max(smoothstep(0.45,0.8,-kN.x),smoothstep(0.45,0.8,kN.z))*(1.0-smoothstep(0.02,0.1,-kN.y));
${n===`paint`?``:`  vec3 kT = texture2D(map,vMapUv).rgb;
  float kPale = smoothstep(0.0,0.02,kT.r-kT.b);
`}  // wave 34 (BALMORAL_W34.hue): the hotel's stone one tan in every view, at its own luma; the Mound faces weathered darker
  vec3 kC = diffuseColor.rgb;
  float kL = dot(kC,vec3(0.2126,0.7152,0.0722));
  kC = mix(kC,kL*mix(${c(l(i.hue.street))},${c(l(i.hue.mound))},kMound),${s(i.hue.even)});
  kC *= mix(1.0,${s(i.hue.dark)},kMound);${n===`facade`?`
  float kKn = mix(${s(a.mound.wall.knee)},${s(a.mound.wall.south)},smoothstep(0.6,0.85,kN.z));
  float kF = dot(kC,vec3(0.2126,0.7152,0.0722));
  kC *= mix(1.0,min(1.0,(kKn+${s(a.mound.wall.keep)}*(kF-kKn))/max(kF,0.001)),kMound);`:``}
  diffuseColor.rgb = mix(diffuseColor.rgb,kC,kDay*(${e})${n===`paint`?``:`*kPale`});${n===`facade`?`
  // wave 34 (BALMORAL_W34.glass): the street fronts' openings, sky in the glass behind pale sashes
  float kStreet = max(max(smoothstep(0.45,0.8,-kN.z),smoothstep(0.45,0.8,kN.x)),smoothstep(0.02,0.1,-kN.y))*kDay;
  float kY = vMapUv.y*${s(d.below+d.cornice)}-${s(d.below)};
  float kU = (fract(vMapUv.x)-0.5)*${s(d.bay)};
  float kA = abs(kU);
  float kPu = max(fwidth(vMapUv.x)*${s(d.bay)},0.001);
  float kPy = max(fwidth(vMapUv.y)*${s(d.below+d.cornice)},0.001);
  float kP = max(kPu,kPy);
  vec4 kO = vec4(-99.0,1.0,1.0,0.0);${a.windows.map(([e,t,n,r])=>`
  kO = mix(kO,vec4(${[e,t,n,r].map(s).join(`,`)}),step(${s(e-.35)},kY)*step(kY,${s(e+n+.36)}));`).join(``)}
  // wave 35 (BALMORAL_W34.glass.mound): the Mound's openings too, the two lower storeys in three lights
  float kM = kMound*(1.0-step(0.5,kStreet))*kDay;
  float kG = max(kStreet,kM);
  float kTri = step(0.5,kM)*step(5.0,kO.x)*step(kO.x,10.0);
  kO.y *= mix(1.0,mix(${s(a.mound.wide[0])},${s(a.mound.wide[1])},step(8.0,kO.x)),kTri);
  float kTop = kO.x+kO.z;
  float kHalf = 0.5*kO.y;
  float kSpring = kTop-kHalf;
  float kD = max(kA-kHalf,max(kO.x-kY,kY-kTop));
  kD = mix(kD,max(kD,length(vec2(kU,max(kY-kSpring,0.0)))-kHalf),kO.w);
  float kOpen = clamp(0.5-kD/kP,0.0,1.0)*step(-50.0,kO.x);
  float kGround = step(2.0,kO.y)*(1.0-kTri);
  float kRail = mix(kO.x+0.52*kO.z,2.0,kGround);
  // pass 2 (the p1 LAND score: panes seen edge-on at the left corner hatched, x 330-355 y 660-715): no upright bars on a wall seen edge-on
  // and (the same score: a sliver of window at x 527-533 y 665-715) none on the Princes Street front's narrow returns, where the tile's
  // window wraps the corner: there it is the same window, lit as the front's part of it
  float kReturn = step(0.7,kN.x)*step(-0.02,kN.y)*step(kW.x,${s(d.eastFrom)});
  float kFace = (1.0-smoothstep(1.6,2.2,kPu/kPy))*(1.0-kReturn);
  float kCross = max(kFace*clamp(0.5-(abs(kA-kTri*kO.y/6.0)-0.055)/kPu,0.0,1.0),clamp(0.5-(abs(kY-kRail)-0.06)/kPy,0.0,1.0));
  kCross = max(kCross,kGround*max(kFace*clamp(0.5-(abs(kA-0.6)-0.05)/kPu,0.0,1.0),clamp(0.5-(abs(kY-kSpring)-0.06)/kPy,0.0,1.0)));
  float kSash = max(kCross,clamp(0.5-(-kD-0.1)/kP,0.0,1.0));
  // the jambs: one dressed stone, no dark cut round them
  float kJ = clamp(0.5-max(kA-kHalf-${s(a.reach)},max(kO.x-0.3-kY,kY-kTop-0.02))/kP,0.0,1.0)*(1.0-kGround)*step(-50.0,kO.x);
  diffuseColor.rgb = mix(diffuseColor.rgb,${c(l(i.hue.street).map(e=>e*a.jamb))},0.85*kJ*(1.0-kOpen)*kStreet);
  float kId = floor(vMapUv.x)+57.0*step(0.5,kN.x)*(1.0-kReturn)+kO.x*3.7;
  float kR1 = fract(sin(kId*12.9898+1.7)*43758.55);
  float kR2 = fract(sin(kId*7.233+5.1)*43758.55);
  float kR3 = fract(sin(kId*3.117+2.3*step(0.0,kU)+4.9*step(kRail,kY))*43758.55);
  float kUp = clamp((kY-kO.x)/kO.z,0.0,1.0);
  float kBright = mix(${s(a.vary[0])},${s(a.vary[1])},kR1)*(0.8+0.4*kR3)*mix(0.7,1.1,kUp)*mix(1.0,${s(a.ground)},kGround);
  float kBlind = step(kR2,${s(a.blind)})*step(kRail,kY)*(1.0-kGround);
  float kHead = 1.0-0.55*clamp(0.5-(kTop-0.2-kY)/kPy,0.0,1.0)*(1.0-kO.w);
  vec3 kGlass = mix(${c(a.sky)}*kBright,${c(a.cream)}*mix(0.7,1.0,kR1),kBlind);
  diffuseColor.rgb = mix(diffuseColor.rgb,mix(vec3(0.02),${c(a.sash)}*mix(vec3(1.0),mix(vec3(${s(a.mound.sash[0])}),${c([1,.92,.78].map(e=>e*a.mound.sash[1]))},smoothstep(0.6,0.85,-kN.x)),kM),kSash)*kHead,kOpen*kG);
  // W40 F6 (BALMORAL_W40_GLASS): the street fronts' sky in the glass scaled down, the dimmest panes held at W34's floor
  float kW40 = max(${s(Hn.street)},min(1.0,${s(Hn.floor)}/max(dot(kGlass,vec3(0.2126,0.7152,0.0722)),1e-4)));
  kW40 = mix(kW40,1.0,kGround); // the street arches (shopfronts, under the brief's box) keep W34's glass
  totalEmissiveRadiance += kGlass*(1.0-kSash)*kHead*kOpen*kG*mix(vec3(kW40),${c(a.mound.sky)},kM);`:n===`tower`?`
  // wave 34 (BALMORAL_W34.glass.pane): sky in the tower's lancets
  totalEmissiveRadiance += ${c(a.sky.map(e=>e*a.pane))}*(1.0-smoothstep(0.02,0.06,kT.r))*(1.0-0.5*kMound)*kDay;`:`
  // wave 34 (BALMORAL_W34.bow): the bow roofs as coursed stone
  float kBow = ${u(f.bowSlate)}*kDay;
  float kCo = (kH-26.1)/${s(o.course)};
  float kRow = floor(kCo);
  float kBl = kW.x/${s(o.block)}+0.5*(kRow-2.0*floor(0.5*kRow));
  float kJt = 1.0-smoothstep(0.08,0.24,fract(kCo));
  float kTn = 1.0+0.16*(2.0*fract(sin(kRow*17.13+floor(kBl)*7.31)*43758.55)-1.0);
  diffuseColor.rgb = mix(diffuseColor.rgb,${c(o.stone)}*kTn*mix(1.0,${s(o.joint)},kJt),kBow);
  // wave 34 (BALMORAL_W34.lead): the lead greyer
  float kLead = (1.0-step(0.004,length(vColor.rgb-${c(f.lead)})))*kDay;
  diffuseColor.rgb *= mix(vec3(1.0),${c(i.lead)},kLead);
  totalEmissiveRadiance *= mix(vec3(1.0),${c(i.lead)},kLead);
  // wave 34 (BALMORAL_W34.glass.pane): sky in the hotel's attic panes
  float kIn = step(${s(f.box[0]-4)},kW.x)*step(kW.x,${s(f.box[2]+4)})*step(${s(f.box[1]-4)},kW.z)*step(kW.z,${s(f.box[3]+4)})*step(19.0,kH)*step(kH,45.0);
  totalEmissiveRadiance += ${c(a.sky.map(e=>e*a.pane))}*${u(f.pane)}*(1.0-kMound*(1.0-step(0.3,max(-kN.z,kN.x))))*kIn*kDay;`}
 }
#endif
#endif
// balmoral-stone-34-end`}var Wn={numerals:[.6,.88],bar:.085,quarter:1.25,tone:.78,circle:[.53,.565],rim:.93,ink:.1,hands:2},Gn={face:.42,ink:.03,tone:.9};function Kn(e,t,n=!1){let r=n?{...Wn,...Gn}:{...Wn,face:1},i=n?`balmoral-dial-35`:`balmoral-dial-34`,a=e=>e.toFixed(5);return`
// ${i}-begin
 {
  vec3 dW = cameraPosition - vViewPosition*mat3(viewMatrix);
  vec2 dQ = vec2(0.0);${e.map(({centre:e,normal:n})=>`
  dQ = mix(dQ,vec2(dot(dW.xz-vec2(${a(e[0])},${a(e[2])}),vec2(${a(n[2])},${a(-n[0])})),dW.y-${a(e[1])}),step(length(dW-vec3(${e.map(a).join(`,`)})),${a(t+.1)}));`).join(``)}
  dQ /= ${a(t)};
  float dR = length(dQ);
  float dPx = max(fwidth(dW.y)/${a(t)},0.002);
  float dT = atan(dQ.x,dQ.y)*${a(6/Math.PI)};
  float dK = floor(dT+0.5);
  float dWide = ${a(r.bar)}*(1.0+${a(r.quarter-1)}*(1.0-step(0.1,abs(dK-3.0*floor(dK/3.0+0.5)))));
  float dOff = abs(dR*sin((dT-dK)*${a(Math.PI/6)}));
  float dBand = clamp(0.5+(dR-${a(r.numerals[0])})/dPx,0.0,1.0)*clamp(0.5+(${a(r.numerals[1])}-dR)/dPx,0.0,1.0);
  float dInk = dBand*clamp(0.5+(dWide-dOff)/dPx,0.0,1.0);
  dInk = max(dInk,clamp(0.5+(dR-${a(r.rim)})/dPx,0.0,1.0));
  dInk = max(dInk,0.7*clamp(0.5+(dR-${a(r.circle[0])})/dPx,0.0,1.0)*clamp(0.5+(${a(r.circle[1])}-dR)/dPx,0.0,1.0));
  float dTone = mix(1.0,${a(r.tone)},dBand)*mix(1.0,${a(r.ink)},dInk)${n?`*${a(r.face)}`:``};
  diffuseColor.rgb *= dTone;
  totalEmissiveRadiance *= dTone;
 }
// ${i}-end`}var qn={colour:8022871,stone:11442812,wall:{inset:.75,h:3.1,cope:.4,proud:.18},window:[.5,.75,1.95],dome:{colour:11442811,inset:4,clear:5.2,dormer:4.2,sides:16,profile:[[3.2,2.9],[3.4,3.1],[3.4,3.45],[3.2,3.45],[3.05,4.55],[2.6,5.7],[1.75,6.7],[.5,7.25]],finial:[[.4,7.2],[.4,7.6],[0,8.1]]}},Jn=e=>e.map((t,n)=>{let r=e[(n+1)%e.length],i=Math.hypot(r[0]-t[0],r[1]-t[1]),a=[(r[0]-t[0])/i,(r[1]-t[1])/i];return{i:n,a:t,len:i,along:a,n:[a[1],-a[0]]}}),Yn=e=>{let t=Jn(e).filter(e=>e.len>20);return[t.find(e=>e.n[0]<-.8),t.find(e=>e.n[1]>.8)].filter(e=>!!e)};function Xn(e,t){let n=new Set(Yn(e).map(e=>e.i)),r=qn.wall.h-.1,i=ne(e,r/t);return e=>n.has(e)?{foot:i,h:r}:null}function Zn(e){let t=Yn(e)[0];return ne(e,qn.dome.inset)[t.i]}function Qn(e,t,n,r,i,a,o){let s=qn,c=s.wall,l=L(s.colour),u=ne(t,c.inset-c.proud),d=ne(t,c.inset),f=ne(t,c.h/r+.05),p=n+c.h,m=p-c.cope,h=(e,t)=>[e[0],t,e[1]],g=[];for(let{i:r,a:s,len:c,along:_,n:v}of Yn(t)){let y=(r+1)%t.length,b=[v[0],0,v[1]];e.poly([h(d[r],n-.05),h(d[y],n-.05),h(d[y],m),h(d[r],m)],void 0,{normal:b,color:l}),e.poly([h(d[r],m),h(d[y],m),h(u[y],m),h(u[r],m)],void 0,{facing:[0,-1,0],color:o}),e.poly([h(u[r],m),h(u[y],m),h(u[y],p),h(u[r],p)],void 0,{normal:b,color:a}),e.poly([h(u[r],p),h(u[y],p),h(f[y],p),h(f[r],p)],void 0,{facing:[0,1,0],color:a});let x=v[0]<-.8,S=x?y:r,C=x?[_[0],0,_[1]]:[-_[0],0,-_[1]];e.poly([h(t[S],n-.05),h(u[S],p),h(f[S],p),h(f[S],n-.05)],void 0,{normal:C,color:a}),g.push({a:s,along:_,n:v,len:c,bays:Math.max(1,Math.floor(c/i))})}let _=Zn(t),v=s.dome,y=e=>e.map(([e,t])=>[e,n+t]);return j(e,_[0],_[1],y(v.profile.slice(0,4)),v.sides,a,Math.PI/v.sides),j(e,_[0],_[1],y(v.profile.slice(3)),v.sides,L(v.colour),Math.PI/v.sides),j(e,_[0],_[1],y(v.finial),4,a),g}var $n={band:{knee:.58,south:.38,keep:.3},attic:{knee:.7,keep:.25},lead:.95,even:.6,course:.62,joint:.82,sky:[.052,.058,.066],sash:[.5,.46,.38],shade:2.2,tan:[150,130,102]};function er(e,t){let n=qn,r=$n,i=e=>e.toFixed(4),a=e=>`vec3(${e.map(e=>e.toFixed(5)).join(`,`)})`,o=r.tan.map(e=>(e/255)**2.2),s=o.map(e=>e/(.2126*o[0]+.7152*o[1]+.0722*o[2])),c=e=>`(1.0-step(0.002,length(vColor.rgb-${a(e)})))`,[l,u]=t.edges,d=e=>`mix(vec2(${e(u).map(i).join(`,`)}),vec2(${e(l).map(i).join(`,`)}),qWest)`,[f,p,m]=n.window,h=yn.lead.pale.map((e,t)=>e*Vn.lead[t]);return`
// balmoral-stone-35-begin
#if NUM_HEMI_LIGHTS > 0
#ifdef USE_COLOR
 {
  float qDay = smoothstep(0.3,0.45,dot(hemisphereLights[0].skyColor,vec3(0.2126,0.7152,0.0722)));
  vec3 qN = normalize((vec4(vNormal,0.0)*viewMatrix).xyz);
  vec3 qW = cameraPosition - vViewPosition*mat3(viewMatrix);
  float qMound = max(smoothstep(0.45,0.8,-qN.x),smoothstep(0.45,0.8,qN.z))*qDay;
  diffuseColor.rgb *= mix(vec3(1.0),${a(L(n.stone).map((e,t)=>e/L(n.colour)[t]))},${c(L(n.colour))}*qDay);
  // the south-west dome's bell takes the lead's day colour, so it goes to stone with the west dome's
  float qBell = ${c(L(n.dome.colour))}*qDay;
  diffuseColor.rgb = mix(diffuseColor.rgb,${a(h)},qBell);
  totalEmissiveRadiance = mix(totalEmissiveRadiance,${a(h.map(e=>e*yn.lead.sheen))},qBell);
  // the Mound's pale dressings toned toward the wall
  float qL = dot(diffuseColor.rgb,vec3(0.2126,0.7152,0.0722));
  float qUp = step(${i(t.y1-.02)},qW.y);
  float qKn = mix(mix(${i(r.band.knee)},${i(r.band.south)},smoothstep(0.6,0.85,qN.z)),${i(r.attic.knee)},qUp);
  float qK = (qKn+mix(${i(r.band.keep)},${i(r.attic.keep)},qUp)*(qL-qKn))/max(qL,0.001);
  diffuseColor.rgb *= mix(1.0,min(1.0,qK),qMound*(${e})*step(${i(t.P+8)},qW.y));
  // the west dome stone
  float qDome = (1.0-step(0.004,length(vColor.rgb-${a(t.lead)})))*step(length(qW.xz-vec2(${i(t.west[0])},${i(t.west[1])})),4.0)*step(${i(t.P+t.dome-.05)},qW.y)*qDay;
  qDome = max(qDome,qBell);
  float qC = fract(qW.y/${i(r.course)});
  float qJ = ${i(r.lead)}*mix(1.0,${i(r.joint)},1.0-smoothstep(0.1,0.3,qC));
  diffuseColor.rgb = mix(diffuseColor.rgb,qJ*mix(diffuseColor.rgb,qL*${a(s)},${i(r.even)}),qDome);
  totalEmissiveRadiance = mix(totalEmissiveRadiance,qJ*mix(totalEmissiveRadiance,dot(totalEmissiveRadiance,vec3(0.2126,0.7152,0.0722))*${a(s)},${i(r.even)}),qDome);
  // the attic's windows: arched between the dormers on the attic wall, and the dormers' and gables' panes
  float qWall = ${c(L(n.colour))}*qMound;
  float qPane = ${c(t.pane)}*qMound*step(${i(t.P+19)},qW.y)*step(qW.y,${i(t.P+38)});
  if (qWall+qPane > 0.0) {
   float qWest = step(0.5,-qN.x);
   vec2 qR = qW.xz-${d(e=>e.a)};
   float qS = dot(qR,${d(e=>e.along)});
   float qO = dot(qR,${d(e=>e.n)});
   qPane *= step(-8.0,qO); // pass 2: the Mound fronts' own panes only (the p1 score: the North Bridge turret's lancet filled with sash)
   float qSp = mix(${i(u.len/u.bays)},${i(l.len/l.bays)},qWest);
   float qT = qS/qSp+0.5*qWall;
   float qU = (fract(qT)-0.5)*qSp;
   float qY = qW.y-${i(t.y1)};
   float qPx = max(fwidth(qS),0.001);
   float qPy = max(fwidth(qW.y),0.001);
   float qP = max(qPx,qPy);
   float qFace = 1.0-smoothstep(1.6,2.2,qPx/qPy);
   float qRand = fract(sin(floor(qT)*12.9898+3.1*qWest+1.7*step(3.2,qY))*43758.55);
   float qD = max(abs(qU)-${i(f)},${i(p)}-qY);
   qD = max(qD,length(vec2(qU,max(qY-${i(m)},0.0)))-${i(f)});
   float qOpen = clamp(0.5-qD/qP,0.0,1.0);
   float qRing = clamp(0.5-(qD-0.24)/qP,0.0,1.0)*(1.0-qOpen);
   float qBar = max(qFace*clamp(0.5-(abs(qU)-0.06)/qPx,0.0,1.0),clamp(0.5-(abs(qY-1.6)-0.06)/qPy,0.0,1.0));
   float qSash = max(qBar,clamp(0.5-(-qD-0.1)/qP,0.0,1.0));
   // a dormer's pane stands behind the wall line and low; a gable's has its own bar, an upper dormer's none
   float qLow = step(qO,0.1)*step(qY,2.6);
   float qDorm = max(qBar,max(clamp(0.5-(0.64-abs(qU))/qPx,0.0,1.0),clamp(0.5-min(qY-0.56,2.34-qY)/qPy,0.0,1.0)))*qLow;
   float qGlass = qWall*qOpen*(1.0-qSash)+qPane*(1.0-qDorm);
   vec3 qBars = ${a(r.sash)}*mix(vec3(1.0),${a([1,.92,.78].map(e=>e*r.shade))},qWest);
   diffuseColor.rgb *= 1.0+0.25*qWall*qRing;
   diffuseColor.rgb = mix(diffuseColor.rgb,mix(vec3(0.02),qBars,qSash),qWall*qOpen);
   diffuseColor.rgb = mix(diffuseColor.rgb,qBars,qPane*qDorm);
   totalEmissiveRadiance += ${a(r.sky)}*mix(0.6,1.3,qRand)*qGlass;
  }
 }
#endif
#endif
// balmoral-stone-35-end`}var tr={centre:{wg:3.6,tiers:[[3.6,5.6],[1.8,8.4],[1.2,10.4]],apex:11.8,oculus:8.4,window:[2.6,5.6]},ends:{wide:4.2,second:1.2,head:2}};function nr(e,t,n,r,i){let a=tr,[o,s,c]=t;if(e===1){let e=a.centre;return{wg:e.wg,tiers:e.tiers.map(([e,t])=>[e,i+t]),apex:i+e.apex,oculus:e.oculus,window:e.window}}let l=e===0||e===2?Math.max(r+.6,a.ends.wide):r+.6;return{wg:l,tiers:o===2?[[l,i+s+.3*n],[1.9,i+7.5+.85*n]]:[[l,i+s+.3*n],[l-(e===0||e===2?a.ends.second:1),i+c+.6*n],[e===0||e===2?a.ends.head:1.4,i+7.7+.85*n]],apex:i+8.8+n,oculus:5.9,window:[2.6]}}var rr={foot:-.1,head:4.85,half:1.74,pier:.04,pattern:[0,1,0,2,0,3,1],px:[192,256],span:5},ir=`#e0d2b6`,ar=`rgba(30,24,20,.5)`,or=`rgba(226,212,186,.55)`,sr=`rgba(30,24,20,.42)`,cr=`rgba(30,24,20,.62)`,lr=`rgba(34,27,22,.82)`,ur=`#c4b294`,dr=`#2a231d`,fr=`#262b32`,pr=`#c0ad8f`,mr=`rgba(214,206,190,.92)`,hr=`#3a2c22`,gr=`#241a14`;function _r(e,t=!1){if(typeof document>`u`)return null;let n=rr,[r,i]=n.px,a=document.createElement(`canvas`);a.width=3*r,a.height=i;let o=a.getContext(`2d`);if(!o)return null;let s=r/e,c=i/n.span,u=e=>i-e*c;for(let e=0;e<3;e++){let n=(e+.5)*r,i=e=>n+e*s,a=(e,t,n,r,a)=>{o.fillStyle=a,o.fillRect(i(e),u(r),(t-e)*s,(r-n)*c)},l=(e,n,r,l,d=.55)=>{if(a(e,n,r,l,fr),t){let t=.11,i=r+(l-r)*(1-d);a(e,e+t,r,l,mr),a(n-t,n,r,l,mr),a(e,n,r,r+t,mr),a(e,n,l-t,l,mr),a(e,n,i-t/2,i+t/2,mr);return}let f=o.createLinearGradient(0,u(l),0,u(r));f.addColorStop(0,`rgba(128,146,170,.55)`),f.addColorStop(.6,`rgba(128,146,170,0)`),o.fillStyle=f,o.fillRect(i(e),u(l),(n-e)*s,(l-r)*c);let p=.07,m=.1,h=r+(l-r)*(1-d);a(e,e+p,r,l,mr),a(n-p,n,r,l,mr),a(e,n,r,r+p,mr),a(e,n,l-p,l,mr),a((e+n)/2-m/2,(e+n)/2+m/2,r,l,mr),a(e,n,h-m/2,h+m/2,mr),a(n-.14,n,r,l,`rgba(28,22,18,.6)`),a(e,n,l-.2,l,`rgba(28,22,18,.6)`)},d=(e,t,n,r)=>{a(t+.3,t+.38,n-.35,r+.15,`rgba(30,24,20,.5)`),a(e-.3,t+.3,n-.3,r+.3,pr),a(e-.45,t+.45,r+.05,r+.3,pr)},f=(e,n,r)=>{t?(a(e,n,r-.08,r,ar),a(e,n,r,r+.32,ir),a(e,n,r+.32,r+.36,ar)):(a(e,n,r-.3,r,dr),a(e,n,r,r+.32,ur))};if(e===0){d(-.85,.85,.75,3),l(-.85,.85,.75,3),a(-1.15,1.15,.5,.72,ur),f(-1.3,1.3,3.58);let e=u(4.32),r=.38*s;t||(o.fillStyle=`rgba(30,24,20,.5)`,o.beginPath(),o.arc(n+.07*s,e+.07*c,r+.2*s,0,Math.PI*2),o.fill()),o.fillStyle=t?ir:pr,o.beginPath(),o.arc(n,e,r+.17*s,0,Math.PI*2),o.fill(),o.fillStyle=fr,o.beginPath(),o.arc(n,e,r,0,Math.PI*2),o.fill(),t||(o.strokeStyle=mr,o.lineWidth=.08*s,o.beginPath(),o.moveTo(n-r,e),o.lineTo(n+r,e),o.moveTo(n,e-r),o.lineTo(n,e+r),o.stroke()),a(-.14,.14,4.62,4.86,ur)}else if(e===1){a(1.12,1.2,0,3.4,`rgba(30,24,20,.5)`),a(-1.12,-.8,0,3.3,pr),a(.8,1.12,0,3.3,pr),a(-.8,.8,0,2.45,hr);for(let e of[-.4,.4])a(e-.28,e+.28,.95,2.3,fr),a(e-.03,e+.03,.95,2.3,hr),a(e-.28,e+.28,1.6,1.66,hr),a(e-.24,e+.24,.2,.75,gr),a(e-.18,e+.18,.26,.69,hr);a(-.04,.04,0,2.45,gr),l(-.8,.8,2.5,3.1,1),a(-.8,.8,2.45,2.53,pr),a(-1.35,1.35,3.3,3.36,t?ar:dr),a(-1.35,1.35,3.36,3.72,ur),a(-1.4,1.4,3.72,3.8,t?ar:dr),t&&(o.fillStyle=ar,o.beginPath(),o.moveTo(i(-1.48),u(3.8)),o.quadraticCurveTo(n,u(4.87),i(1.48),u(3.8)),o.fill()),o.fillStyle=t?ir:ur,o.beginPath(),o.moveTo(i(-1.4),u(3.8)),o.quadraticCurveTo(n,u(4.75),i(1.4),u(3.8)),o.fill()}else d(-1,1,.75,3.15),l(-1,-.13,.75,3.15),l(.13,1,.75,3.15),a(-.13,.13,.75,3.15,pr),a(-1.3,1.3,.5,.72,ur),f(-1.4,1.4,3.75)}let d=new l(a);return d.colorSpace=v,d.premultiplyAlpha=!0,d.anisotropy=8,d}var R=e=>e.toFixed(4),vr=e=>`vec3(${e.map(e=>e.toFixed(5)).join(`,`)})`;function yr(e,t,n=`uBalGround42`){let r=rr,i=r.pattern.length;return`
// balmoral-ground-42-begin
float balmoral42Own = 0.0;
float balmoral42Paint = 0.0;
#ifdef USE_MAP
 {
  vec3 gN = normalize((vec4(vNormal,0.0)*viewMatrix).xyz);
  float gY = vMapUv.y*${R(e.below+e.cornice)}-${R(e.below)};
  float gX = (fract(vMapUv.x)-0.5)*${R(e.bay)};
  float gBay = floor(vMapUv.x);
  float gK = gBay-${i}.0*floor(gBay/${i}.0);
  float gV = ${r.pattern.map((e,t)=>e?`step(abs(gK-${t}.0),0.25)*${e}.0`:``).filter(Boolean).join(`+`)};
  float gShop = min(1.0,0.0${t.map(e=>`+step(abs(gBay-${e.toFixed(1)}),0.25)`).join(``)});
  if (gV > 0.5 && gShop < 0.5 && gN.z < -0.6 && abs(gN.y) < 0.5 && gY > ${R(r.foot)} && gY < ${R(r.head)} && abs(gX) < ${R(r.half)}) {
   vec4 gWall = texture2D(map,vec2(gBay+${R(r.pier)},vMapUv.y));
   vec4 gPaint = texture2D(${n},vec2((fract(vMapUv.x)+gV-1.0)/3.0,clamp(gY/${R(r.span)},0.0,1.0)));
   sampledDiffuseColor = vec4(gWall.rgb*(1.0-gPaint.a)+gPaint.rgb,1.0);
   diffuseColor.rgb = diffuse*sampledDiffuseColor.rgb;
   balmoral42Own = 1.0;
   balmoral42Paint = gPaint.a;
  }
 }
#endif
// balmoral-ground-42-end`}var br={street:[1.13,.955,.92],mound:[1.03,.993,.94],frame:{lift:1.3,from:.2,to:.35},sky:{street:[.035,.043,.053],mound:[.05,.057,.062]},mottle:{bay:4.2,rows:3.7,row0:9,top:25.5,share:.34,under:.55,foot:.3,edge:.3,dark:.4,lift:1.1}};function xr(e,t,n){let r=br,i=r.mottle;return`
// balmoral-tone-42-begin
#if NUM_HEMI_LIGHTS > 0
${t===`paint`?`#ifdef USE_COLOR`:`#ifdef USE_MAP`}
 {
  float tDay = smoothstep(0.3,0.45,dot(hemisphereLights[0].skyColor,vec3(0.2126,0.7152,0.0722)))*(${e});
  vec3 tN = normalize((vec4(vNormal,0.0)*viewMatrix).xyz);
  vec3 tC = diffuseColor.rgb;
  float tStone = 1.0-smoothstep(0.62,0.70,tC.b/max(tC.r,0.0001));
  float tStreet = max(smoothstep(0.45,0.8,-tN.z),smoothstep(0.45,0.8,tN.x))*(1.0-smoothstep(0.02,0.1,-tN.y));
  vec3 tS = tC*mix(vec3(1.0),${vr(r.street)},tStreet*tStone);${t===`tower`?``:`
  tS *= mix(vec3(1.0),${vr(r.mound)},smoothstep(0.45,0.8,-tN.x)*(1.0-smoothstep(0.4,0.7,abs(tN.y)))*tStone);`}${t===`facade`?`
  // the ground floor's redrawn frames and pediments lifted on the street fronts
  tS *= 1.0+${R(r.frame.lift-1)}*balmoral42Paint*smoothstep(${R(r.frame.from)},${R(r.frame.to)},dot(sampledDiffuseColor.rgb,vec3(0.2126,0.7152,0.0722)))*step(0.6,-tN.z);
  // the Mound's west face mottled with soot by bay and storey
  vec3 tW = cameraPosition - vViewPosition*mat3(viewMatrix);
  float tH = tW.y-${R(n.P)};
  float tWall = (1.0-smoothstep(0.4,0.7,abs(tN.y)))*smoothstep(0.45,0.8,-tN.x)*step(${R(i.row0-i.rows)},tH)*(1.0-step(${R(i.top)},tH));
  vec2 tT = normalize(vec2(-tN.z,tN.x)+vec2(0.00001));
  float tU = dot(tW.xz,tT)/${R(i.bay)};
  float tR = floor((tH-${R(i.row0)})/${R(i.rows)});
  float tF = fract((tH-${R(i.row0)})/${R(i.rows)});
  float tTop = step(${R(i.top-1.5*i.rows)},${R(i.row0)}+tR*${R(i.rows)});// whole rows: the top storey and the frieze's
  float tHash = fract(sin(floor(tU)*12.9898+tR*78.233+4.1)*43758.5453);
  float tOn = step(tHash,mix(${R(i.share)},${R(i.under)},tTop));
  float tX = fract(tU);
  float tEdge = smoothstep(0.0,${R(i.edge)},tX)*smoothstep(0.0,${R(i.edge)},1.0-tX);
  float tFall = mix(${R(i.foot)},1.0,smoothstep(0.0,0.9,tF));
  float tSoot = tOn*tEdge*tFall*(0.6+0.4*fract(tHash*7.31));
  tS *= mix(1.0,mix(${R(i.lift)},${R(i.dark)},tSoot),tWall);`:``}
  diffuseColor.rgb = mix(diffuseColor.rgb,max(tS,vec3(0.0)),tDay);${t===`facade`?`
  // the sky in the glass of the windows wave 42 redraws, as wave 34 lays it in the rest
  float tGlass = balmoral42Own*(1.0-smoothstep(0.03,0.05,dot(sampledDiffuseColor.rgb,vec3(0.2126,0.7152,0.0722))))*step(sampledDiffuseColor.r,sampledDiffuseColor.b);
  totalEmissiveRadiance += mix(${vr(r.sky.street)},${vr(r.sky.mound)},smoothstep(0.45,0.8,-tN.x))*tGlass*tDay;`:``}
 }
#endif
#endif
// balmoral-tone-42-end`}var Sr={near:4,half:1.3,rows:[[12.5,16.42],[16.42,19.92]],span:4,px:[192,192]};function Cr(e,t=!1){if(typeof document>`u`)return null;let n=Sr,[r,i]=n.px,a=document.createElement(`canvas`);a.width=2*r,a.height=i;let o=a.getContext(`2d`);if(!o)return null;let s=r/e,c=i/n.span;for(let e=0;e<2;e++){let a=(e+.5)*r,l=n.rows[e][0],u=e=>a+e*s,d=e=>i-(e-l)*c,f=(e,t,n,r,i)=>{o.fillStyle=i,o.fillRect(u(e),d(r),(t-e)*s,(r-n)*c)},p=(e,t,n,r)=>{let i=o.createLinearGradient(0,d(r),0,d(n));i.addColorStop(0,`rgba(128,146,170,.55)`),i.addColorStop(.6,`rgba(128,146,170,0)`),o.fillStyle=i,o.fillRect(u(e),d(r),(t-e)*s,(r-n)*c)};if(e===0){let e=14.75,n=.31;f(-1,1,12.78,13,ur),o.fillStyle=`rgba(30,24,20,.5)`,o.beginPath(),o.arc(u(.07),d(14.8),1.07*s,Math.PI,0),o.fill(),f(-1.04,1.04,13,e,pr),o.fillStyle=pr,o.beginPath(),o.ellipse(u(0),d(e),1.04*s,1.04*c,0,Math.PI,0),o.fill(),o.fillStyle=lr,o.beginPath(),o.ellipse(u(0),d(e),.9*s,.9*c,0,Math.PI,0),o.lineTo(u(.9),d(13.05)),o.lineTo(u(-.9),d(13.05)),o.fill();for(let r of[-1,1]){let i=r*.45-n,a=r*.45+n;o.fillStyle=fr,o.beginPath(),o.moveTo(u(i),d(13.05)),o.lineTo(u(i),d(e)),o.ellipse(u(r*.45),d(e),n*s,n*c,0,Math.PI,0),o.lineTo(u(a),d(13.05)),o.fill(),t||(p(i,a,13.05,15.06),f(i,i+.06,13.05,e,mr),f(a-.06,a,13.05,e,mr),f(i,a,13.05,13.11,mr),f(i,a,13.95,14.04,mr),f(a-.12,a,13.05,e,`rgba(28,22,18,.6)`))}f(-.12,.12,15.6,16,ur),f(t?-.08:-.14,t?.08:.14,13.05,e,pr),f(-.9,-.76,13.05,e,pr),f(.76,.9,13.05,e,pr)}else{f(-1,1,16.48,16.7,ur),f(-.98,.98,16.7,16.78,sr);for(let e=-.84;e<=.85;e+=.24)f(e-.12,e-.05,16.78,17.17,sr),f(e-.05,e,16.78,17.17,or);f(-1.02,1.02,17.25,17.33,sr),f(-1,1,17.33,17.4,or),f(.98,1.06,16.6,19,`rgba(30,24,20,.5)`),f(-.98,.98,17.4,18.85,pr),f(-.7,.7,17.45,18.8,fr),t||(p(-.7,.7,17.45,18.8),f(-.7,-.64,17.45,18.8,mr),f(.64,.7,17.45,18.8,mr),f(-.05,.05,17.45,18.8,mr),f(-.7,.7,18.08,18.17,mr),f(.56,.7,17.45,18.8,`rgba(28,22,18,.6)`));for(let e of[-1,1])f(e*.98-.1,e*.98+.1,18.4,19,or),f(e*.98+.1,e*.98+.16,18.4,19,sr);f(-1.2,1.2,18.85,19.12,cr),f(-1.22,1.22,19.12,19.2,or),f(1.22,1.3,18.9,19.5,sr),f(-1.12,1.12,19.5,19.58,or)}}let u=new l(a);return u.colorSpace=v,u.premultiplyAlpha=!0,u.anisotropy=8,u}function wr(e,t,n=`uBalUpper42`){let r=Sr;return`
// balmoral-upper-42-begin
#ifdef USE_MAP
 {
  vec3 uN = normalize((vec4(vNormal,0.0)*viewMatrix).xyz);
  float uY = vMapUv.y*${R(e.below+e.cornice)}-${R(e.below)};
  float uX = (fract(vMapUv.x)-0.5)*${R(e.bay)};
  float uRow = ${r.rows.map(([e,t],n)=>`step(${R(e)},uY)*step(uY,${R(t)})*${n+1}.0`).join(`+`)};
  // pass 5 (the p4 score: a pale ladder on the east end's corner-bay flank, x 518-530 y 440-515, a west-facing flank far from the Mound
  // face): only within near m of the Mound face's plane (BALMORAL_W42_UPPER.near)
  vec3 uW = cameraPosition - vViewPosition*mat3(viewMatrix);
  float uD = dot(uW.xz-vec2(${R(t.a[0])},${R(t.a[1])}),vec2(${R(t.n[0])},${R(t.n[1])}));
  if (uRow > 0.5 && uN.x < -0.6 && abs(uN.y) < 0.5 && abs(uX) < ${R(r.half)} && abs(uD) < ${R(r.near)}) {
   float uFoot = uRow < 1.5 ? ${R(r.rows[0][0])} : ${R(r.rows[1][0])};
   vec4 uWall = texture2D(map,vec2(floor(vMapUv.x)+${R(rr.pier)},vMapUv.y));
   vec4 uPaint = texture2D(${n},vec2((fract(vMapUv.x)+uRow-1.0)/2.0,clamp((uY-uFoot)/${R(r.span)},0.0,1.0)));
   sampledDiffuseColor = vec4(uWall.rgb*(1.0-uPaint.a)+uPaint.rgb,1.0);
   diffuseColor.rgb = diffuse*sampledDiffuseColor.rgb;
   balmoral42Own = 1.0;
   balmoral42Paint = uPaint.a;
  }
 }
#endif
// balmoral-upper-42-end`}function Tr(e){let t=[`float kOpen = clamp(`,`float kJ = clamp(`];for(let n of t)if(e.split(n).length!==2)throw Error(`ownedByW42: "${n}" not found once in balmoralStone34`);return e.replace(t[0],`float kOpen = (1.0-balmoral42Own)*clamp(`).replace(t[1],`float kJ = (1.0-balmoral42Own)*clamp(`)}var Er={reach:4.6};function Dr(e,t,n,r){let i=/bool chimneyTop = trimHeight > ([0-9.]+);/;if(!i.test(e))throw Error(`roofGablesW42: the roofline's chimneyTop line has moved`);if(!n.length)return e;let a=n.map(([e,n])=>`length(${t}.xz-vec2(${e.toFixed(2)},${n.toFixed(2)})) < ${Er.reach.toFixed(2)}`).join(` || `);return e.replace(i,(e,t)=>`bool chimneyTop = trimHeight > ${t} && !(length(vBalmoralTrimUv) <= 0.00001 && length(vColor.rgb-vec3(${r.map(e=>e.toFixed(4)).join(`,`)})) < 0.003 && (${a}));// wave 42 (roofGablesW42)`)}function Or(e){let t=[[`float yRelief = `,`float yRelief = (1.0-balmoral42Own)*`],[`diffuseColor.rgb *= 1.0-`,`diffuseColor.rgb *= 1.0-(1.0-balmoral42Own)*`]],n=t.filter(([t])=>e.split(t).length===2);if(n.length!==1||t.some(([t])=>e.split(t).length>2))throw Error(`reliefOffW42: expected one relief mark`);return e.replace(n[0][0],n[0][1])}var kr={chroma:.62,ease:.5,band:[8.6,16.45,23.5],low:{gain:1.18,tint:[1,1,.97]},up:{gain:1.65,k:1.12,tint:[1,1,.97]},south:{u0:16,period:3,pav:2,bay:1.06,recess:.97,reveal:{share:.15,k:.8},cheek:.14,lit:1.15,from:8.2,to:25.5,reach:[-1.5,3]},fin:{proud:.6,wide:.35,foot:8.5,head:23.3,lit:3.1,tint:[1,.95,.82]},gable:{from:[25.8,26.4],to:[38.5,39.5],grey:[.8,.86],gain:1.2,tint:[1,1,.9]}};function Ar(e,t){let n=Ce(e.map(e=>[e[0],e[1]])),r=0,i={a:[0,0],d:[1,0],len:0,u:0};for(let e=0;e<n.length;e++){let a=n[e],o=n[(e+1)%n.length],s=Math.hypot(o[0]-a[0],o[1]-a[1]);s>1e-6&&-(o[0]-a[0])/s>.8&&s>i.len&&(i={a,d:[(o[0]-a[0])/s,(o[1]-a[1])/s],len:s,u:r/t}),r+=s}return i}var z=e=>e.toFixed(4),jr=e=>`vec3(${e.map(e=>e.toFixed(5)).join(`,`)})`;function Mr(e,t,n){let r=kr,i=r.south,a=n.south;return`
// balmoral-hotel-41-begin
#if NUM_HEMI_LIGHTS > 0
${t===`paint`?`#ifdef USE_COLOR`:`#ifdef USE_MAP`}
 {
  float hDay = smoothstep(0.3,0.45,dot(hemisphereLights[0].skyColor,vec3(0.2126,0.7152,0.0722)))*(${e});
  vec3 hN = normalize((vec4(vNormal,0.0)*viewMatrix).xyz);
  vec3 hW = cameraPosition - vViewPosition*mat3(viewMatrix);
  float hH = hW.y-${z(n.P)};
  vec3 hC = diffuseColor.rgb;
  float hL = max(dot(hC,vec3(0.2126,0.7152,0.0722)),0.0001);
  float hStone = 1.0-smoothstep(${z(r.chroma)},${z(r.chroma+.08)},hC.b/max(hC.r,0.0001));
  float hWall = 1.0-smoothstep(0.4,0.7,abs(hN.y));
  // the Mound's west face: the lower floors a little lighter, the upper storeys lit honey over them (BALMORAL_W41.low, .up)
  // the bay cheeks (southCheeksW41): their west faces sun-lit stone, not a dark groove (BALMORAL_W41.fin.lit), and kept off the storey lift
  vec2 hR = hW.xz-vec2(${z(a.a[0])},${z(a.a[1])});
  float hAl = dot(hR,vec2(${z(a.d[0])},${z(a.d[1])}));
  float hOff = dot(hR,vec2(${z(a.d[1])},${z(-a.d[0])}));
  float hP = (${z(a.u)}+hAl/${z(n.bay)}-${z(i.u0)})/${z(i.period)};
  float hQ = fract(hP)*${z(i.period)};
  // pass 3 (the p2 score: the side face's window jambs and pilaster sides, also facing west, took the cheeks' light and washed the windows
  // out, its darkest tenth 52 -> 79-108): the cheeks only where they stand, at each projection's west end
  float hCheek = smoothstep(0.93,0.98,dot(hN.xz,vec2(${z(a.d[0])},${z(a.d[1])})))*step(${z(i.pav-r.fin.wide/n.bay-.03)},hQ)*step(hQ,${z(i.pav+.03)})*step(0.0,hP)*step(-0.05,hOff)*step(hOff,${z(r.fin.proud+.05)})*step(0.0,hAl)*step(hAl,${z(a.len)})
   *step(${z(r.fin.foot-.05)},hH)*step(hH,${z(r.fin.head+.05)});
  float hWest = smoothstep(0.45,0.8,-hN.x)*(1.0-hCheek);
  float hLow = smoothstep(${z(r.band[0]-r.ease)},${z(r.band[0])},hH)*(1.0-smoothstep(${z(r.band[1]-r.ease)},${z(r.band[1])},hH));
  float hUp = smoothstep(${z(r.band[1]-r.ease)},${z(r.band[1])},hH)*(1.0-smoothstep(${z(r.band[2]-r.ease)},${z(r.band[2])},hH));
  vec3 hLo = hC*${jr(r.low.tint)}*${z(r.low.gain)};
  vec3 hHi = (hL+(hC-hL)*${z(r.up.k)})*${jr(r.up.tint)}*${z(r.up.gain)};
  vec3 hS = mix(hC,hC+(hLo-hC)*hLow+(hHi-hC)*hUp,hWest*hWall);
  // the south side face parted into bays (BALMORAL_W41.south), along its edge in the facade's bay units
  float hSouth = smoothstep(0.45,0.8,hN.z)*hWall*step(${z(i.reach[0])},hOff)*step(hOff,${z(i.reach[1])})*step(0.0,hAl)*step(hAl,${z(a.len)})
   *smoothstep(${z(i.from-.3)},${z(i.from)},hH)*(1.0-step(${z(i.to)},hH));
  float hBayK = hQ < ${z(i.pav)} ? (hQ > ${z(i.pav-i.cheek)} ? ${z(i.lit)} : ${z(i.bay)}) : (hQ > ${z(i.period-i.reveal.share)} ? ${z(i.reveal.k)} : ${z(i.recess)});
  // pass 3: the glass (blue near red) only ever shaded by the bays, never lifted, so the windows keep their dark
  float hGlass = smoothstep(0.85,0.95,hC.b/max(hC.r,0.0001));
  hS *= mix(1.0,min(hBayK,mix(hBayK,1.0,hGlass)),hSouth*step(0.0,hP));
  hS = mix(hS,hC*${jr(r.fin.tint)}*${z(r.fin.lit)},hCheek);
  // the west face's gables and attic over the cornice (BALMORAL_W41.gable)
  float hGab = hWest*hWall*smoothstep(${z(r.gable.from[0])},${z(r.gable.from[1])},hH)*(1.0-smoothstep(${z(r.gable.to[0])},${z(r.gable.to[1])},hH));
  float hGabStone = 1.0-smoothstep(${z(r.gable.grey[0])},${z(r.gable.grey[1])},hC.b/max(hC.r,0.0001));
  hS = mix(hS,hC*${jr(r.gable.tint)}*${z(r.gable.gain)},hGab);
  // a bay's light and shade falls on all of it, stone, glass and sashes alike (p1: gated on the stone it barely showed)
  diffuseColor.rgb = mix(diffuseColor.rgb,max(hS,vec3(0.0)),hDay*max(max(max(hStone*hWest*hWall,hSouth),hGabStone*hGab),hCheek));
 }
#endif
#endif
// balmoral-hotel-41-end`}var Nr=e=>e.toFixed(4),Pr=e=>`vec3(${e.map(e=>e.toFixed(5)).join(`,`)})`,Fr=e=>{let t=Math.hypot(e[0],e[1],e[2]);return[e[0]/t,e[1]/t,e[2]/t]},Ir={d:1.4,foot:8.5,courses:[12.78,16.48,20.08],course:{h:.5,g:.12},under:1.7,cap:{g:.32,h:[.35,0]},shade:{g:.06,h:[.6,.35]},corbel:[[0,.3],[.45,.6]]};function Lr(e,t){let n=kr.south,r=[];for(let i=n.u0;(i+n.pav-e.u)*t<=e.len-.5;i+=n.period){let a=(i-e.u)*t,o=(i+n.pav-e.u)*t;a<.3||r.push({s:(a+o)/2,w:(o-a)/2})}return r}function Rr(e,t,n){let r=Ir,{a:i,d:a}=t,o=[a[1],0,-a[0]],s=[a[0],0,a[1]],c=Lr(t,n.bay);for(let{s:l,w:u}of c){let c=u-r.d,d=n.P+r.foot,f=n.top-r.under,p=t.u+l/n.bay,m=c/n.bay,h=Math.hypot(r.d,r.d)/2/n.bay,g=(e,t,n)=>[i[0]+a[0]*(l+e)+o[0]*t,n,i[1]+a[1]*(l+e)+o[2]*t];e.facade.poly([g(-c,r.d,d),g(c,r.d,d),g(c,r.d,f),g(-c,r.d,f)],[[p-m,n.v(d)],[p+m,n.v(d)],[p+m,n.v(f)],[p-m,n.v(f)]],{normal:o});for(let t of[-1,1]){let i=t<0?[g(-u,0,d),g(-c,r.d,d),g(-c,r.d,f),g(-u,0,f)]:[g(c,r.d,d),g(u,0,d),g(u,0,f),g(c,r.d,f)],a=Math.floor(p+t*(u-r.d/2)/n.bay)+.5;e.facade.poly(i,[[a-h,n.v(d)],[a+h,n.v(d)],[a+h,n.v(f)],[a-h,n.v(f)]],{normal:Fr([o[0]+s[0]*t,0,o[2]+s[2]*t])})}let _=e=>[g(-u-e,0,0),g(-c-e*.41,r.d+e,0),g(c+e*.41,r.d+e,0),g(u+e,0,0)];e.paint.poly(_(0).map(e=>[e[0],d,e[2]]).reverse(),void 0,{facing:[0,-1,0],color:n.cornice});for(let[t,i]of r.corbel)e.paint.poly(_(-t).map(e=>[e[0],d-i,e[2]]).reverse(),void 0,{facing:[0,-1,0],color:t?n.stone:n.cornice});let v=(t,n,r,i)=>{let a=_(t);e.paint.poly(a.map(e=>[e[0],r,e[2]]),void 0,{facing:[0,1,0],color:i}),e.paint.poly([...a].reverse().map(e=>[e[0],n,e[2]]),void 0,{facing:[0,-1,0],color:i});for(let t=0;t<3;t++){let s=a[t],c=a[t+1],l=Fr([c[2]-s[2],0,-(c[0]-s[0])]),u=l[0]*o[0]+l[2]*o[2]<0?[-l[0],0,-l[2]]:l;e.paint.poly([[s[0],n,s[2]],[c[0],n,c[2]],[c[0],r,c[2]],[s[0],r,s[2]]],void 0,{normal:u,color:i})}};v(r.cap.g,f-r.cap.h[0],f-r.cap.h[1],n.cornice),v(r.shade.g,f-r.shade.h[0],f-r.shade.h[1],n.shade);for(let e of r.courses)v(r.course.g,n.P+e+.22-r.course.h,n.P+e+.22,n.cornice)}return c.length}var zr=[[2,2],[2,2.3],[1.66,2.45],[1.78,3.05],[1.68,3.75],[1.36,4.4],[.9,5],[.5,5.75],[.27,6.85],[.36,6.95],[.36,7.15],[.15,7.3],[.2,7.5],[.14,7.7],[.04,7.92],[0,8.3]],Br={mound:[1.32,1.29,1.255],street:[1.11,.975,.9],heads:{over:.1,rows:[[7.2,.9,.22,.55],[11.8,1.45,.55,.78],[15.45,1.35,.55,.78],[18.8,1.15,.42,.72],[22.2,.95,.28,.6]]},glass:{k:.7,tint:[1.04,1,.86],reach:[.3,1.6]}};function Vr(e,t,n){let r=Br,i=r.heads,a=(e=>e.map(e=>(e/255)**2.2))(Vn.hue.street).map((e,t)=>e*[1.13,.955,.92][t]*r.street[t]),o=.2126*a[0]+.7152*a[1]+.0722*a[2],s=a.map(e=>e/o);return`
// balmoral-tone-43-begin
#if NUM_HEMI_LIGHTS > 0
${t===`paint`?`#ifdef USE_COLOR`:`#ifdef USE_MAP`}
 {
  float zDay = smoothstep(0.3,0.45,dot(hemisphereLights[0].skyColor,vec3(0.2126,0.7152,0.0722)))*(${e});
  vec3 zN = normalize((vec4(vNormal,0.0)*viewMatrix).xyz);
  vec3 zC = diffuseColor.rgb;
  float zStone = 1.0-smoothstep(0.62,0.70,zC.b/max(zC.r,0.0001));
  float zStreet = max(smoothstep(0.45,0.8,-zN.z),smoothstep(0.45,0.8,zN.x))*(1.0-smoothstep(0.02,0.1,-zN.y));
  vec3 zS = zC*mix(vec3(1.0),${Pr(r.street)},zStreet*zStone);${t===`tower`?``:`
  zS *= mix(vec3(1.0),${Pr(r.mound)},smoothstep(0.45,0.8,-zN.x)*(1.0-smoothstep(0.4,0.7,abs(zN.y)))*zStone);`}${t===`facade`?`
  // the ground floor's redrawn hoods and pediments in the wall's own chroma, at their own luma
  float zL = dot(zS,vec3(0.2126,0.7152,0.0722));
  zS = mix(zS,zL*${Pr(s)},balmoral42Paint*zStreet);
  // the shadow under each window head on the street fronts
  float zY = vMapUv.y*${Nr(n.below+n.cornice)}-${Nr(n.below)};
  float zA = abs((fract(vMapUv.x)-0.5)*${Nr(n.bay)});
  float zPy = max(fwidth(vMapUv.y)*${Nr(n.below+n.cornice)},0.001);
  float zPu = max(fwidth(vMapUv.x)*${Nr(n.bay)},0.001);
  float zH = 0.0;${i.rows.map(([e,t,n,r])=>`
  zH = max(zH,${Nr(r)}*clamp((zY-${Nr(e-n)})/zPy+0.5,0.0,1.0)*step(zY,${Nr(e+i.over)})*clamp((${Nr(t)}-zA)/zPu+0.5,0.0,1.0));`).join(``)}
  float zShade = 1.0-zH*zStreet*(1.0-balmoral42Own);
  zS *= zShade;${n.south?`
  // the south bays' glass darker and warmer (BALMORAL_W43_TONE.glass)
  vec3 zW = cameraPosition - vViewPosition*mat3(viewMatrix);
  float zOff = dot(zW.xz-vec2(${Nr(n.south.a[0])},${Nr(n.south.a[1])}),vec2(${Nr(n.south.d[1])},${Nr(-n.south.d[0])}));
  float zBay = smoothstep(0.45,0.8,zN.z)*step(${Nr(r.glass.reach[0])},zOff)*step(zOff,${Nr(r.glass.reach[1])})*(1.0-smoothstep(0.4,0.7,abs(zN.y)));
  totalEmissiveRadiance *= mix(vec3(1.0),${Nr(r.glass.k)}*${Pr(r.glass.tint)},zBay*zDay);`:``}
  // pass 3: the sky in the glass (wave 34's emission) under the head shaded too, or the shadow stops at the frame
  totalEmissiveRadiance *= mix(1.0,zShade,zDay);`:``}
  diffuseColor.rgb = mix(diffuseColor.rgb,max(zS,vec3(0.0)),zDay);
 }
#endif
#endif
// balmoral-tone-43-end`}var Hr={border:.32,tympanum:6049600,alternate:!0,seg1:[1.45,.52,.8],tri2:[1.35,.85]};function Ur(e,t,n){let r=Hr,i=t+12,a=t+15.62,o=(t,n,r)=>[[-t*e,r],[t*e,r],[0,r+n]],s=(t,n,r,i)=>[[-t*e,i],[t*e,i],[t*e*.7037,i+n],[0,i+r],[-t*e*.7037,i+n]];return n?{first:s(r.seg1[0],r.seg1[1],r.seg1[2],i),second:o(r.tri2[0],r.tri2[1],a)}:{first:o(1.45,.8,i),second:s(1.35,.48,.73,a)}}function Wr(e,t){let n=e.length,r=e.map((r,i)=>{let a=e[(i+1)%n],o=Math.hypot(a[0]-r[0],a[1]-r[1]),s=[(a[0]-r[0])/o,(a[1]-r[1])/o],c=i===0?0:t;return{p:[r[0]-s[1]*c,r[1]+s[0]*c],d:s}});return e.map((e,t)=>{let i=r[(t+n-1)%n],a=r[t],o=i.d[0]*a.d[1]-i.d[1]*a.d[0],s=((a.p[0]-i.p[0])*a.d[1]-(a.p[1]-i.p[1])*a.d[0])/o;return[i.p[0]+i.d[0]*s,i.p[1]+i.d[1]*s]})}function Gr(e,t,n,r,i,a,o){let s=(e,t)=>[n[0]+r[0]*e[0]-i[0]*t,e[1],n[2]+r[2]*e[0]-i[2]*t],c=Wr(t,Hr.border),l=t.length;for(let t=1;t+1<l;t++)e.poly([s(c[0],0),s(c[t],0),s(c[t+1],0)],void 0,{normal:i,color:o.tympanum});for(let n=1;n<l;n++){let r=(n+1)%l;e.poly([s(t[n],0),s(t[r],0),s(c[r],0),s(c[n],0)],void 0,{normal:i,color:o.border})}for(let n=0;n<l;n++){let i=t[n],c=t[(n+1)%l],u=c[0]-i[0],d=c[1]-i[1],f=Math.hypot(u,d);if(f<1e-6)continue;let p=d/f,m=-u/f,h=Math.hypot(r[0]*p,m,r[2]*p);e.poly([s(i,0),s(c,0),s(c,a),s(i,a)],void 0,{normal:[r[0]*p/h,m/h,r[2]*p/h],color:o.edge})}}var Kr={rows:[[11.8,1.25,.64],[15.45,1.15,.68]],base:.3,tile:[[1.25,.74],[1.15,.495]],wall:[.77,.73,.68],dress:[1.52,1.59,1.68],border:.2,shadow:.1,dark:.45,tym:.62};function qr(e,t){let n=Kr,r=e=>e.toFixed(4),i=e=>`vec3(${e.map(e=>e.toFixed(5)).join(`,`)})`,a=Hr.alternate?`(floor(vMapUv.x)-2.0*floor(0.5*floor(vMapUv.x)))`:`0.0`;return`
// balmoral-pediment-45-begin
#if NUM_HEMI_LIGHTS > 0
#ifdef USE_MAP
 {
  float pDay = smoothstep(0.3,0.45,dot(hemisphereLights[0].skyColor,vec3(0.2126,0.7152,0.0722)))*(${e});
  vec3 pN = normalize((vec4(vNormal,0.0)*viewMatrix).xyz);
  float pOn = pDay*max(smoothstep(0.45,0.8,-pN.z),smoothstep(0.45,0.8,pN.x))*(1.0-smoothstep(0.02,0.1,abs(pN.y)))*(1.0-balmoral42Own);
  float pY = vMapUv.y*${r(t.below+t.cornice)}-${r(t.below)};
  float pX = (fract(vMapUv.x)-0.5)*${r(t.bay)};
  float pPy = max(fwidth(vMapUv.y)*${r(t.below+t.cornice)},0.001);
  float pPu = max(fwidth(vMapUv.x)*${r(t.bay)},0.001);
  float pOdd = ${a};
  float pTex = 0.0;
  float pB = 0.0;
  float pS = 0.0;
  float pT = 0.0;
  float pIn = 0.0;
  float pt = 0.0;
  float ps = 0.0;
  float pTop = 0.0;
  float pBelow = 0.0;
  float pI = 0.0;${n.rows.map(([e,t,i],a)=>{let[o,s]=n.tile[a],c=e+n.base,l=e+.32;return`
  // row ${a+1}: the tile's ${a?`segment`:`triangle`} back to the wall, then this bay's ${a?`segment (triangle on odd bays)`:`triangle (segment on odd bays)`}
  pt = ${a?`${r(s)}*(1.0-(pX/${r(o)})*(pX/${r(o)}))`:`${r(s)}*(1.0-abs(pX)/${r(o)})`};
  pTex = max(pTex,clamp((${r(l)}+pt-pY)/pPy+0.5,0.0,1.0)*clamp((pY-${r(l-.02)})/pPy+0.5,0.0,1.0)*clamp((${r(o)}-abs(pX))/pPu+0.5,0.0,1.0));
  ps = ${a?`1.0-pOdd`:`pOdd`};
  pTop = ${r(c)}+${r(i)}*mix(1.0-abs(pX)/${r(t)},1.0-(pX/${r(t)})*(pX/${r(t)}),ps);
  pBelow = pTop-pY;
  pI = clamp(pBelow/pPy+0.5,0.0,1.0)*clamp((pY-${r(c)})/pPy+0.5,0.0,1.0)*clamp((${r(t)}-abs(pX))/pPu+0.5,0.0,1.0);
  pIn = max(pIn,pI);
  pB = max(pB,pI*(1.0-clamp((pBelow-${r(n.border)})/pPy+0.5,0.0,1.0)));
  pS = max(pS,pI*clamp((pBelow-${r(n.border)})/pPy+0.5,0.0,1.0)*(1.0-clamp((pBelow-${r(n.border+n.shadow)})/pPy+0.5,0.0,1.0)));
  pT = max(pT,pI*clamp((pBelow-${r(n.border+n.shadow)})/pPy+0.5,0.0,1.0));`}).join(``)}
  // wave 44's cornice shadow band, lifted inside the pediment
  float pBand = 0.0;${t.band.at.map(e=>`
  pBand = max(pBand,clamp((pY-${r(e-t.band.h)})/pPy+0.5,0.0,1.0)*clamp((${r(e)}-pY)/pPy+0.5,0.0,1.0));`).join(``)}
  vec3 pK = mix(vec3(1.0),${i(n.wall)},pTex);
  pK *= mix(1.0,1.0/(1.0-pBand*${r(1-t.band.k)}),pIn);
  pK *= mix(vec3(1.0),${i(n.dress)},pB)*mix(1.0,${r(n.dark)},pS)*mix(1.0,${r(n.tym)},pT);
  diffuseColor.rgb *= mix(vec3(1.0),pK,pOn);
 }
#endif
#endif
// balmoral-pediment-45-end`}var B=e=>e.toFixed(4),Jr={rows:[[9.2,.85,11.8,0],[13,.75,15.45,0],[16.7,.7,18.8,0],[20.3,.66,22.2,1]],arch:{w:.34,k:1.32,fillet:.2,right:.45,left:.66},sill:{w:.5,k:1.36,shadow:.3,dark:.5},aedicule:{w:.3,k:1.36,heads:[[19.12,1.3,.66],[22.62,1.25,.7]],border:.16,shadow:.08,dark:.5,tym:.84,dress:1.48,cornice:.12,under:.15,udark:.4},courses:{at:[8.2,12.78,16.48,20.08],h:.2,k:.7}},Yr={relief:2,oriel:2.4,bay:1.6},Xr={at:[8.98,12.78,16.48,20.08,23.6],fall:1.4,reach:3.2,cell:.9,len:[1.3,3],under:1,pier:.6,spread:1.15,weight:[.55,1],depth:.5};function Zr(e,t){let n=Math.sin(e*12.9898+t*78.233)*43758.5453;return n-Math.floor(n)}var Qr=e=>e*e*(3-2*e);function $r(e,t,n,r){let i=Xr,a=Math.floor(e/i.cell),o=Qr(e/i.cell-a),s=Zr(a,3.1)*(1-o)+Zr(a+1,3.1)*o,c=i.len[0]+(i.len[1]-i.len[0])*(Zr(a,7.7)*(1-o)+Zr(a+1,7.7)*o),l=Math.floor(e/r),u=Qr(e/r-l-0),d=0;return i.at.forEach((e,r)=>{let a=e-t;if(a<=0||a>=i.reach)return;let o=i.weight[0]+(i.weight[1]-i.weight[0])*(Zr(l,r+.5)*(1-u)+Zr(l+1,r+.5)*u),f=i.pier+(i.under-i.pier)*Qr(Math.min(1,Math.max(0,(i.spread+.3-Math.abs(n))/.6)));d=Math.max(d,o*f*Math.exp(-a/i.fall)*(.35+.65*s)*Math.max(0,1-a/c)**.7)}),d}function ei(e,t,n=40){let r=0,i=0;for(let a=.05;a<n*e;a+=.11)for(let n=.05;n<t;n+=.1)r+=$r(a,n,(a/e-Math.floor(a/e)-.5)*e,e),i++;return r/i}function ti(e,t){return 1/(1-Xr.depth*ei(e,t))}function ni(e,t){let n=Jr,r=n.arch,i=n.sill,a=n.aedicule,o=Xr,s=ti(t.bay,t.cornice),c=e=>`clamp(${e}/sPx+0.5,0.0,1.0)`;return`
// balmoral-surround-46-begin
#if NUM_HEMI_LIGHTS > 0
#ifdef USE_MAP
 {
  float sDay = smoothstep(0.3,0.45,dot(hemisphereLights[0].skyColor,vec3(0.2126,0.7152,0.0722)))*(${e});
  vec3 sN = normalize((vec4(vNormal,0.0)*viewMatrix).xyz);
  float sWall = sDay*(1.0-smoothstep(0.02,0.1,abs(sN.y)))*(1.0-balmoral42Own);
  float sOn = sWall*max(smoothstep(0.45,0.8,-sN.z),smoothstep(0.45,0.8,sN.x));
  float sY = vMapUv.y*${B(t.below+t.cornice)}-${B(t.below)};
  float sX = (fract(vMapUv.x)-0.5)*${B(t.bay)};
  float sPx = max(max(fwidth(vMapUv.y)*${B(t.below+t.cornice)},fwidth(vMapUv.x)*${B(t.bay)}),0.001);
  float sAx = abs(sX);
  // pass 3: the aedicules kept off the relief-headed windows, the oriels and the projecting bays (BALMORAL_W46_SITES)
  vec3 sW = cameraPosition - vViewPosition*mat3(viewMatrix);
  float sAed = 1.0;${(t.sites??[]).map(([e,t,n])=>`
  sAed *= step(${B(n)},length(sW.xz-vec2(${B(e)},${B(t)})));`).join(``)}
  float sArch = 0.0;
  float sFil = 0.0;
  float sFk = 1.0;
  float sPil = 0.0;
  float sD = 0.0;
  float sV = 0.0;
  float sOpen = 0.0;${n.rows.map(([e,t,n,i],o)=>{let s=o>=2?a.heads[o-2][0]-a.cornice:n+r.w;return`
  // row ${o+1}: the opening's distance, its architrave and the fillet down its sides${o>=2?`, the aedicule's pilasters`:``}
  sD = max(sAx-${B(t)},max(${B(e)}-sY,sY-${B(n)}));${i?`
  if(sY>${B(n-t)})sD = max(length(vec2(sX,sY-${B(n-t)}))-${B(t)},${B(e)}-sY);`:``}
  sOpen = max(sOpen,${c(`(-sD)`)});
  sV = ${c(`(sY-${B(e-r.w)})`)}*${c(`(${B(s)}-sY)`)};
  sArch = max(sArch,sV*${c(`sD`)}*${c(`(${B(r.w)}-sD)`)});${o>=2?`
  sPil = max(sPil,sAed*sV*${c(`(sAx-${B(t+r.w)})`)}*${c(`(${B(t+r.w+a.w)}-sAx)`)});
  sFil = max(sFil,sAed*sV*${c(`(sAx-${B(t+r.w+a.w)})`)}*${c(`(${B(t+r.w+a.w+r.fillet)}-sAx)`)});`:`
  sFil = max(sFil,sV*${c(`(sY-${B(e)})`)}*${c(`(${B(n)}-sY)`)}*${c(`(sAx-${B(t+r.w)})`)}*${c(`(${B(t+r.w+r.fillet)}-sAx)`)});`}`}).join(``)}
  sFk = mix(${B(r.left)},${B(r.right)},step(0.0,sX));
  // the first floor's sill and the shadow it casts
  {float sl = ${B(n.rows[0][0])};
   float sB = ${c(`(sl-sY)`)}*${c(`(sY-${B(n.rows[0][0]-.22)})`)}*${c(`(${B(n.rows[0][1]+i.w)}-sAx)`)};
   float sh = clamp((sY-${B(n.rows[0][0]-.22-i.shadow)})/${B(i.shadow/2)},0.0,1.0)*${c(`(${B(n.rows[0][0]-.22)}-sY)`)}*${c(`(${B(n.rows[0][1]+i.w-.05)}-sAx)`)};
   sArch = max(sArch*(1.0-sB),sB*${B((i.k-1)/(r.k-1))});
   sFil = max(sFil,sh); sFk = mix(sFk,${B(i.dark)},sh);}
  // the aedicules' pediments: a raking cornice over a shadow line and a tympanum, on a base cornice over its shadow
  float eB = 0.0;
  float eS = 0.0;
  float eT = 0.0;
  float eC = 0.0;
  float eTop = 0.0;
  float eBelow = 0.0;
  float eI = 0.0;
  float eU = 0.0;${a.heads.map(([e,t,n],r)=>`
  eTop = ${B(e)}+${B(n)}*${r?`(1.0-(sX/${B(t)})*(sX/${B(t)}))`:`(1.0-sAx/${B(t)})`};
  eBelow = eTop-sY;
  eI = ${c(`eBelow`)}*${c(`(sY-${B(e)})`)}*${c(`(${B(t)}-sAx)`)};
  eB = max(eB,eI*(1.0-${c(`(eBelow-${B(a.border)})`)}));
  eS = max(eS,eI*${c(`(eBelow-${B(a.border)})`)}*(1.0-${c(`(eBelow-${B(a.border+a.shadow)})`)}));
  eT = max(eT,eI*${c(`(eBelow-${B(a.border+a.shadow)})`)});
  eC = max(eC,${c(`(sY-${B(e-a.cornice)})`)}*${c(`(${B(e)}-sY)`)}*${c(`(${B(t+.08)}-sAx)`)});
  eU = max(eU,${c(`(sY-${B(e-a.cornice-a.under)})`)}*${c(`(${B(e-a.cornice)}-sY)`)}*${c(`(${B(t)}-sAx)`)});`).join(``)}
  eB *= sAed; eS *= sAed; eT *= sAed; eC *= sAed; eU *= sAed;
  // pass 3: the hard shadow under each projecting course, outside the openings
  float sCo = 0.0;${n.courses.at.map(e=>`
  sCo = max(sCo,${c(`(sY-${B(e-n.courses.h)})`)}*${c(`(${B(e)}-sY)`)});`).join(``)}
  vec3 sK = vec3(mix(1.0,${B(r.k)},sArch*(1.0-eU))*mix(1.0,${B(a.k)},sPil*(1.0-sArch))*mix(1.0,sFk,sFil*(1.0-sPil)));
  sK *= mix(1.0,${B(a.dress)},max(eB,eC))*mix(1.0,${B(a.dark)},eS)*mix(1.0,${B(a.tym)},eT)*mix(1.0,${B(a.udark)},eU)*mix(1.0,${B(n.courses.k)},sCo*(1.0-sOpen));
${ri(t.bay)}
  float sootK = ${B(s)}*(1.0-${B(o.depth)}*sSoot);
  diffuseColor.rgb *= mix(vec3(1.0),sK,sOn)*mix(1.0,sootK,sWall*(1.0-sOpen));
 }
#endif
#endif
// balmoral-surround-46-end`}function ri(e){let t=Xr;return`  // the soot: washes under the sills, courses and frieze, streaked by column, weighted by storey and bay; the face's mean held
  float sU = vMapUv.x*${B({bay:e}.bay)};
  float sC = floor(sU/${B(t.cell)});
  float sT = smoothstep(0.0,1.0,sU/${B(t.cell)}-sC);
  float sStr = mix(fract(sin(sC*12.9898+3.1*78.233)*43758.5453),fract(sin((sC+1.0)*12.9898+3.1*78.233)*43758.5453),sT);
  float sLen = ${B(t.len[0])}+${B(t.len[1]-t.len[0])}*mix(fract(sin(sC*12.9898+7.7*78.233)*43758.5453),fract(sin((sC+1.0)*12.9898+7.7*78.233)*43758.5453),sT);
  float sBay = floor(vMapUv.x);
  float sTb = smoothstep(0.0,1.0,fract(vMapUv.x));
  float sWin = mix(${B(t.pier)},${B(t.under)},1.0-smoothstep(${B(t.spread-.3)},${B(t.spread+.3)},sAx));
  float sSoot = 0.0;
  float sd = 0.0;${t.at.map((e,n)=>`
  sd = ${B(e)}-sY;
  sSoot = max(sSoot,step(0.0,sd)*step(sd,${B(t.reach)})*mix(${B(t.weight[0])},${B(t.weight[1])},mix(fract(sin(sBay*12.9898+${B(n+.5)}*78.233)*43758.5453),fract(sin((sBay+1.0)*12.9898+${B(n+.5)}*78.233)*43758.5453),sTb))*sWin*exp(-sd/${B(t.fall)})*(0.35+0.65*sStr)*pow(max(0.0,1.0-sd/sLen),0.7));`).join(``)}`}var ii={cornice:25.5,mansard:31.9,mansardInset:2.9,westDome:33.2,gable:33.4,chimney:34.9,bay:4.2,below:18,tower:{shaft:39.6,corbel:41,stage:47.6,dial:45,turret:48.8,turretCap:51.2,gable:50.5,lantern:[47.6,50.5],cornice:50.5,dome:55.5,top:58,flag:61.5}},ai=.38,oi=[.82,.9,1.08],si={lead:[.027,.032,.048],spill:[5e-4,6e-4,.0011]},ci={lead:{base:[1.7,1.3,.76],top:[.5,.62,.72],onion:[27.6,33.2],dome:[33.6,38]},stackDark:.07},li={r:1.5,foot:.5,neck:.6,cap:.42},ui={stone:.33,dark:.12,side:.5,key:.65,high:.7,foot:.7,hue:[1,1.12,1.4],bow:.42,bowGlow:[.032,.016,.0068]},di=.3,V={stone:11442812,cornice:12627343,slate:4869715,lead:6843504,pane:2501426,surround:13616302,headShade:3024673,frieze:7233614,ledge:6970700};function fi(e){let t=Ce(e),n=0,r=[];for(let e=0;e<t.length;e++){let n=t[(e+t.length-1)%t.length],i=t[e],a=t[(e+1)%t.length];Math.abs(Math.atan2((i[0]-n[0])*(a[1]-i[1])-(i[1]-n[1])*(a[0]-i[0]),(i[0]-n[0])*(a[0]-i[0])+(i[1]-n[1])*(a[1]-i[1])))>Math.PI/4&&r.push(i)}if(r.length!==4)throw Error(`Balmoral tower: ${r.length} corners`);let i=[r.reduce((e,t)=>e+t[0],0)/4,r.reduce((e,t)=>e+t[1],0)/4],a=r.map((e,t)=>[e,r[(t+1)%4]]);for(let e=1;e<4;e++)a[e][0][1]+a[e][1][1]<a[n][0][1]+a[n][1][1]&&(n=e);let[o,s]=a[n],c=Math.hypot(s[0]-o[0],s[1]-o[1]),l=S([s[0]-o[0],0,s[1]-o[1]]);l[0]<0&&(l=[-l[0],0,-l[2]]);let u=[-l[2],0,l[0]],d=a[(n+1)%4],f=Math.hypot(d[1][0]-d[0][0],d[1][1]-d[0][1]);return{centre:i,along:l,back:u,half:[c/2,f/2]}}function pi(e,t,n){if(typeof document>`u`)return null;let r=document.createElement(`canvas`);r.width=e,r.height=t;let i=r.getContext(`2d`);if(!i)return null;n(i);let a=new l(r);return a.colorSpace=v,a.anisotropy=8,a.wrapS=a.wrapT=p,a}var mi=`#${V.stone.toString(16).padStart(6,`0`)}`,hi=`#c4b294`,gi=`#4e463e`,_i=`#2a231d`,vi=`#262b32`,yi=`#c0ad8f`,bi=[-296.39,8.62,122.87],xi=.6,Si=[-57.42,10.47,70],Ci=[70,17.86,-185],wi=.3,Ti={storey:.06,west:[2.55,2.24,1.58]},Ei={grey:.5,tint:[.82,.77,.64]};function Di(e=`1.0`){let t=e=>e.toFixed(3);return`
// balmoral-street-tint-begin
#if NUM_HEMI_LIGHTS > 0
 {
  float sDay = smoothstep(0.15,0.45,dot(hemisphereLights[0].skyColor,vec3(0.2126,0.7152,0.0722)));
  vec3 sN = normalize((vec4(vNormal,0.0)*viewMatrix).xyz);
  float sStreet = max(smoothstep(0.45,0.8,-sN.z),smoothstep(0.45,0.8,sN.x))*sDay*(${e});
  diffuseColor.rgb = mix(diffuseColor.rgb,vec3(dot(diffuseColor.rgb,vec3(0.2126,0.7152,0.0722))),${t(Ei.grey)}*sStreet);
  diffuseColor.rgb *= mix(vec3(1.0),vec3(${Ei.tint.map(t).join(`,`)}),sStreet);
 }
#endif
// balmoral-street-tint-end`}var Oi=.8,ki={base:.92,baseTower:.88,course:.13,soot:1.7,cap:.6,hotel:[29.1,30.6,31.9,33.4,35.2,36.3],tower:[26.4,31.4,32.6,38.7,39.55,47.6]};function Ai(e,t=0,n=`0.0`){let r=ki,i=e=>e.toFixed(3),a=(e,t)=>`fract(sin((${e})*${i(t)})*43758.55)`,o=(e,t)=>`mix(${a(`floor(${e})+${i(t)}`,12.99)},${a(`floor(${e})+${i(t+1)}`,12.99)},smoothstep(0.0,1.0,fract(${e})))`,s=r.hotel.map((e,t)=>`
   {
    d = mix(${i(e)},${i(r.tower[t])},pTower)-pH;
    if (d > 0.0 && d < 4.5) {
     bN = ${o(`pA/1.8`,t*7+3)};
     pSoot = max(pSoot,(0.1+0.22*bN)*exp(-d/(0.35+1.2*${o(`pA/2.3`,t*5+41)})));
     s = floor(pA/0.7)*3.71+${i(t*11.3)};
     u = fract(pA/0.7);
     w = 0.08+0.15*${a(`s`,2.9)};
     st = (0.12+0.26*${a(`s`,4.3)})*step(0.4,${a(`s`,1.3)})*(1.0-smoothstep(0.4*w,w,abs(u-0.3-0.4*${a(`s`,2.1)})));
     pSoot = max(pSoot,st*clamp(1.0-d/(0.8+3.0*${a(`s`,3.7)}),0.0,1.0));
    }
   }`).join(``);return`
// balmoral-paint-soot-begin
#if NUM_HEMI_LIGHTS > 0
 {
  float pDay = smoothstep(0.15,0.45,dot(hemisphereLights[0].skyColor,vec3(0.2126,0.7152,0.0722)));
  vec3 pN = normalize((vec4(vNormal,0.0)*viewMatrix).xyz);
  float pStreet = max(smoothstep(0.45,0.8,-pN.z),smoothstep(0.45,0.8,pN.x))*pDay*(${e});
  float pMul = ${Oi.toFixed(3)};
  if (pStreet > 0.0) {
   // wave 19: above the main cornice, the walls' banded, streaked soot about the same mean (BALMORAL_W19_PAINT)
   vec3 pW = cameraPosition - vViewPosition*mat3(viewMatrix);
   float pH = pW.y-${i(t)};
   float pTower = ${n};
   float pA = dot(pW.xz,normalize(vec2(-pN.z,pN.x)+vec2(0.00001,0.0)));
   float pSoot = 0.0;
   float d = 0.0;
   float bN = 0.0;
   float s = 0.0;
   float u = 0.0;
   float w = 0.0;
   float st = 0.0;${s}
   vec2 pP = vec2(pA/5.0,pH/4.5);
   vec2 pI = floor(pP);
   vec2 pF = smoothstep(0.0,1.0,fract(pP));
   float pPatch = 0.4+1.2*mix(mix(${a(`dot(pI,vec2(1.0,57.0))`,1)},${a(`dot(pI+vec2(1.0,0.0),vec2(1.0,57.0))`,1)},pF.x),
    mix(${a(`dot(pI+vec2(0.0,1.0),vec2(1.0,57.0))`,1)},${a(`dot(pI+vec2(1.0,1.0),vec2(1.0,57.0))`,1)},pF.x),pF.y);
   float pCourse = mix(${a(`floor(pA/2.2)+floor(pH/0.45)*7.31`,19.73)},${a(`floor(pA/2.2)+1.0+floor(pH/0.45)*7.31`,19.73)},smoothstep(0.0,1.0,fract(pA/2.2)));
   float pBanded = mix(${i(r.base)},${i(r.baseTower)},pTower)*(1.0+${i(r.course)}*(2.0*pCourse-1.0))*(1.0-min(${i(r.soot)}*pSoot*pPatch,${i(r.cap)}));
   // by full day only (none under sky luma 0.3), so the night keeps wave 18's stone exactly
   pMul = mix(pMul,pBanded,max(step(${i(ii.cornice)},pH),pTower)*smoothstep(0.3,0.45,dot(hemisphereLights[0].skyColor,vec3(0.2126,0.7152,0.0722))));
  }
  diffuseColor.rgb *= mix(1.0,pMul,pStreet);
 }
#endif
// balmoral-paint-soot-end`}var ji={course:.45,tone:.07,grey:.3},Mi=.2,Ni={sat:1.1,lift:1.07,dark:[.1,.2],recess:.3},Pi={lift:1.85,sat:1.12,soot:1,cap:.4},Fi={low:[1.22,.95,.84],fade:[6,14]},Ii={soot:2,cap:.6,course:.1,ret:.35,patch:.3};function Li(e=!0){let t=ii,n=Ti,r=ji,i=Ii,a=Ni,o=Pi,s=e=>e.toFixed(3);return`
#ifdef USE_MAP
// balmoral-weathering-begin
{
 float wBay = floor(vMapUv.x), wU = fract(vMapUv.x), wH = vMapUv.y*${s(t.below+t.cornice)}-${s(t.below)};
${e?` // wave 19 (F6, the w18 weathering p1 score: soot patches with hard rectangular edges, wv-balmoral-east-end x 620-700 y 400-470): every
 // per-bay weight is feathered into its neighbour's over the last ${s(Mi*100)}% of the bay each side (half and half at the joint), so
 // a band, a course tone or a storey tone changes along the wall over about 1.5 m, not at a hard vertical edge; it still follows the coursing
 float wNb = wBay+(wU < 0.5 ? -1.0 : 1.0);
 // by full day only (none under sky luma 0.3, none without the hemisphere light, as in the night programs): the night's facade kept
 float wE = 0.0;
#if NUM_HEMI_LIGHTS > 0
 wE = 0.5*(1.0-smoothstep(0.0,${s(Mi)},min(wU,1.0-wU)))*smoothstep(0.3,0.45,dot(hemisphereLights[0].skyColor,vec3(0.2126,0.7152,0.0722)));
#endif
`:``} vec2 wP = vec2(vMapUv.x/2.6,wH/5.5), wI = floor(wP), wF = fract(wP);
 wF = wF*wF*(3.0-2.0*wF);
 float wPatch = mix(mix(fract(sin(dot(wI,vec2(12.99,78.23)))*43758.55),fract(sin(dot(wI+vec2(1.0,0.0),vec2(12.99,78.23)))*43758.55),wF.x),
  mix(fract(sin(dot(wI+vec2(0.0,1.0),vec2(12.99,78.23)))*43758.55),fract(sin(dot(wI+vec2(1.0,1.0),vec2(12.99,78.23)))*43758.55),wF.x),wF.y);
 wPatch = 0.2+1.6*wPatch;
 float wSoot = 0.0;
 const float wBands[6] = float[6](${e?`4.3,8.2,12.78,16.48,20.08,23.6`:`4.3,8.2,12.0,15.6,19.2,23.6`});// wave 50 balmorcourse: by day the films under the storey courses at the courses' own levels (BALMORAL_SILL_COURSES; wave 7's 12.0/15.6/19.2 left a detached band ~0.8 m under each); the night program keeps its bytes
 for (int i = 0; i < 6; i++) {
  float d = wBands[i]-wH;
  if (d < 0.0 || d > 4.5) continue;
  float fi = float(i);
  float deep = 0.4+1.6*fract(sin(wBay*7.13+fi*31.7)*27183.1);
${e?`  float bW = 0.08+0.24*fract(sin(wBay*12.99+fi*78.23)*43758.55);
  if (wE > 0.0) {// wave 19: feathered into the neighbour bay's (by day)
   deep = mix(deep,0.4+1.6*fract(sin(wNb*7.13+fi*31.7)*27183.1),wE);
   bW = mix(bW,0.08+0.24*fract(sin(wNb*12.99+fi*78.23)*43758.55),wE);
  }
  wSoot = max(wSoot,bW*(i == 5 ? 2.6 : 1.0)*exp(-d/deep));`:`  wSoot = max(wSoot,(0.08+0.24*fract(sin(wBay*12.99+fi*78.23)*43758.55))*(i == 5 ? 2.6 : 1.0)*exp(-d/deep));`}
  for (int k = 0; k < 2; k++) {
   float s = wBay*3.71+fi*11.3+float(k)*5.17;
   float on = step(0.35,fract(sin(s*1.3)*24634.6));
   float x = fract(sin(s*2.1)*35172.9), w = (0.06+0.18*fract(sin(s*2.9)*19387.3))/${s(t.bay)}, len = 0.8+3.2*fract(sin(s*3.7)*28471.1);
   float a = (0.12+0.26*fract(sin(s*4.3)*41723.5))*on;
   wSoot = max(wSoot,a*(1.0-smoothstep(0.4*w,w,abs(wU-x)))*clamp(1.0-d/len,0.0,1.0));
  }
 }
 // the sill washes: under the windows at 5.3, 9.2, 13.0, 16.7 and 20.3 m, about half of them, each its own length and weight
 const float wSills[5] = float[5](5.3,9.2,13.0,16.7,20.3);
 for (int i = 0; i < 5; i++) {
  float d = wSills[i]-0.22-wH;
  if (d < 0.0 || d > 3.2) continue;
  float h = fract(sin(wBay*5.31+float(i)*17.9)*31337.7);
  float wSill = step(0.3,h)*(0.18+0.32*fract(h*7.0))*(1.0-smoothstep(0.12,0.19,abs(wU-0.5)))*clamp(1.0-d/(0.8+2.4*fract(h*13.0)),0.0,1.0);
  wSoot = max(wSoot,wSill);
 }
 // wave 10 (F6): the heaviest soot in the cornice's shadow, a band whose depth varies by bay
 float wTop = ${s(t.cornice-1.6)}-wH;
 // wave 10 pass 2 (the LAND score: on the east-end view's right-hand block, x 773-940 y 430-450, the band read as a regular rectangle):
 // its weight and depth follow a smooth noise along the facade (about 1.3 bays), not a constant per bay, and up to three streaks per bay
 // run down from the cornice at hashed places, widths and lengths (ASSUMED weights)
 if (wTop > 0.0 && wTop < 5.0) {
  float cU = vMapUv.x/1.3, cI = floor(cU), cF = fract(cU);
  cF = cF*cF*(3.0-2.0*cF);
  float cN = mix(fract(sin(cI*17.31)*28713.7),fract(sin((cI+1.0)*17.31)*28713.7),cF);
  float cBand = (0.18+0.3*cN)*exp(-wTop/(0.35+1.1*cN));
  for (int k = 0; k < 3; k++) {
   float s = wBay*5.83+float(k)*9.71;
   float x = fract(sin(s*1.9)*31415.9), w = (0.08+0.22*fract(sin(s*2.7)*27182.8))/${s(t.bay)}, len = 0.8+3.4*fract(sin(s*3.3)*16180.3);
   cBand = max(cBand,(0.14+0.24*fract(sin(s*4.1)*14142.1))*step(0.3,fract(sin(s*5.3)*17320.5))*(1.0-smoothstep(0.35*w,w,abs(wU-x)))*clamp(1.0-wTop/len,0.0,1.0));
  }
  wSoot = max(wSoot,cBand);
 }
 wSoot = min(wSoot*wPatch,0.7);
 // the dressings (the lighter sandstone of BALMORAL_COLOURS.cornice in the texture) take less of it
 float wPale = smoothstep(0.37,0.42,dot(sampledDiffuseColor.rgb,vec3(0.2126,0.7152,0.0722)));
 // wave 10 (F6, the frontage baseline 9ae434f3: one even pink-brown; R-wv2-b honey where clean, R-wv2-a2 a dark weathered red): a second,
 // broader value noise (about 4 bays by 9 m) moves whole stretches between a clean honey and a darker weathered red (ASSUMED tints)
 vec2 tP = vec2(vMapUv.x/4.3+0.37,wH/9.0+0.61), tI = floor(tP), tF = fract(tP);
 tF = tF*tF*(3.0-2.0*tF);
 float tN = mix(mix(fract(sin(dot(tI,vec2(41.3,17.9)))*29871.3),fract(sin(dot(tI+vec2(1.0,0.0),vec2(41.3,17.9)))*29871.3),tF.x),
  mix(fract(sin(dot(tI+vec2(0.0,1.0),vec2(41.3,17.9)))*29871.3),fract(sin(dot(tI+vec2(1.0,1.0),vec2(41.3,17.9)))*29871.3),tF.x),tF.y);
${e?` float wBayTone = fract(sin(wBay*91.7)*15731.7);
 if (wE > 0.0) wBayTone = mix(wBayTone,fract(sin(wNb*91.7)*15731.7),wE);
`:``} vec3 wTone = mix(vec3(1.07,1.06,0.99),vec3(0.84,0.73,0.69),smoothstep(0.2,0.8,tN));
 diffuseColor.rgb *= wTone*(1.0-wSoot*(1.0-0.75*wPale))*(0.95+0.1*${e?`wBayTone`:`fract(sin(wBay*91.7)*15731.7)`});
 // wave 12 (F6, the frontage baseline 90b121cd: the honey is flat, without R-wv2-b's and R-wv1-a's grey weathering): a third value noise
 // (about 3 bays by 7 m, offset from the other two) draws whole patches toward a weathered grey-buff, the sandstone's own luma with a
 // little warmth kept (pass 2: a cool grey read lavender in the Mound's sky-lit shade), up to 0.45 of the way (ASSUMED weights)
 vec2 gP = vec2(vMapUv.x/3.1+0.71,wH/7.0+0.23), gI = floor(gP), gF = fract(gP);
 gF = gF*gF*(3.0-2.0*gF);
 float gN = mix(mix(fract(sin(dot(gI,vec2(27.1,63.7)))*35791.1),fract(sin(dot(gI+vec2(1.0,0.0),vec2(27.1,63.7)))*35791.1),gF.x),
  mix(fract(sin(dot(gI+vec2(0.0,1.0),vec2(27.1,63.7)))*35791.1),fract(sin(dot(gI+vec2(1.0,1.0),vec2(27.1,63.7)))*35791.1),gF.x),gF.y);
 float wGrey = 0.45*smoothstep(0.35,0.85,gN);
 diffuseColor.rgb = mix(diffuseColor.rgb,vec3(dot(diffuseColor.rgb,vec3(0.2126,0.7152,0.0722)))*vec3(1.03,0.98,0.89),wGrey);
 // wave 14 (F6, both frontage baselines 7f37b527: one flat light fawn; R-wv2-a2: the stone varies storey by storey and bay by bay): each
 // storey of each bay its own tone, +/-${s(n.storey*100)}% (ASSUMED); the storeys split at the band courses
 float wStorey = wH < 4.3 ? 0.0 : wH < 8.2 ? 1.0 : wH < 12.0 ? 2.0 : wH < 15.6 ? 3.0 : wH < 19.2 ? 4.0 : 5.0;
${e?` float wSt = fract(sin(wBay*19.31+wStorey*47.7)*24157.3);
 if (wE > 0.0) wSt = mix(wSt,fract(sin(wNb*19.31+wStorey*47.7)*24157.3),wE);
 diffuseColor.rgb *= 1.0+${s(n.storey)}*(2.0*wSt-1.0);`:` diffuseColor.rgb *= 1.0+${s(n.storey)}*(2.0*fract(sin(wBay*19.31+wStorey*47.7)*24157.3)-1.0);`}
 // wave 14 (F6): by day, the shaded west face to the Mound warmed toward R-wv2-b's honey (x 40-520 y 180-340 of wv-waverley-bridge-mound
 // read a grey-brown (59,55,53) against the photo's (138,124,103), MEASURED; pass 1's tint (83,75,64)); the south face, the one the
 // Mound sees sunlit, and the street fronts keep their tone. The
 // day weight is the sky light's (the hemisphere's sky luma, about 0.7 at noon and 0.05 at 22:00), so the night's floodlit stone is
 // unchanged; the west tint holds above the street only, so the steps' walls below keep theirs (ASSUMED tints)
#if NUM_HEMI_LIGHTS > 0
 {
  float wDay = smoothstep(0.15,0.45,dot(hemisphereLights[0].skyColor,vec3(0.2126,0.7152,0.0722)));
  vec3 wN = normalize((vec4(vNormal,0.0)*viewMatrix).xyz);
  float wWest = smoothstep(0.45,0.8,-wN.x)*smoothstep(-1.0,1.0,wH)*wDay;
  diffuseColor.rgb *= mix(vec3(1.0),vec3(${n.west.map(s).join(`,`)}),wWest);
${e?`  // wave 19 (F6, the w18 weathering p1 score: from the Mound the hotel flatter than R-wv2-b's bright honey faces against dark recesses;
  // x 150-165 y 300-312 MEASURED saturation 0.12 against the photo's 0.16): on the west face by day its lit stone ${s(a.sat)} times as
  // saturated and ${s(a.lift)} as light, and the texture's dark recesses (heads, reveals, the frieze: luma under ${s(a.dark[1])}) ${s(a.recess)} darker
  float wFull = smoothstep(0.3,0.45,dot(hemisphereLights[0].skyColor,vec3(0.2126,0.7152,0.0722)));// none under sky luma 0.3
  float wRec = 1.0-smoothstep(${s(a.dark[0])},${s(a.dark[1])},dot(sampledDiffuseColor.rgb,vec3(0.2126,0.7152,0.0722)));
  vec3 wY = vec3(dot(diffuseColor.rgb,vec3(0.2126,0.7152,0.0722)));
  diffuseColor.rgb = mix(diffuseColor.rgb,mix(wY,diffuseColor.rgb,${s(o.sat)})*${s(a.lift*o.lift)},wWest*wFull*(1.0-wRec))*(1.0-${s(a.recess)}*wRec*wWest*wFull);
  // wave 20 (BALMORAL_W20_WEST): lighter by ${s(o.lift)}, the soot mottling it ${s(o.soot)} further
  diffuseColor.rgb *= 1.0-min(${s(o.soot)}*wSoot,${s(o.cap)})*(1.0-0.6*wPale)*wWest*wFull;
`:``}  // wave 16 (F6, both frontage baselines 1e96ba5b: from the east end the street fronts are one even tint; R-wv2-a2 varies course by course
  // and bay by bay): on the street fronts each 0.45 m course of each bay its own tone, +/-${s(r.tone*100)}% (wave 18: by day ${s(i.course*100)}%), and up to ${s(r.grey)} of the way to a
  // sooted grey-brown (the stone's own luma, a little warm), so stones and whole bays part in value and hue (ASSUMED weights)
  float wCourse = floor((wH+${s(t.below)})/${s(r.course)});
  float wStreet = max(smoothstep(0.45,0.8,-wN.z),smoothstep(0.45,0.8,wN.x));
  float wC = fract(sin(wBay*37.17+wCourse*11.71)*19731.3), wG = fract(sin(wBay*53.91+floor(wCourse/3.0)*7.31)*27449.1);
${e?`  if (wE > 0.0) {// wave 19: feathered (by day only, after the original hashes, so the night program's own are untouched)
   wC = mix(wC,fract(sin(wNb*37.17+wCourse*11.71)*19731.3),wE);
   wG = mix(wG,fract(sin(wNb*53.91+floor(wCourse/3.0)*7.31)*27449.1),wE);
  }
`:``}  diffuseColor.rgb = mix(diffuseColor.rgb,vec3(dot(diffuseColor.rgb,vec3(0.2126,0.7152,0.0722)))*vec3(1.03,0.99,0.94),${s(r.grey)}*wG*wStreet);
  diffuseColor.rgb *= 1.0+mix(${s(r.tone)},${s(i.course)},wDay)*(2.0*wC-1.0)*wStreet;// wave 18: the day's at S.course, the night's kept
  // wave 18 (F6): the street fronts' soot taken further by day, the pale dressings taking less; the bows' shoulders sooted (BALMORAL_W18_SOOT)
  float wRet = smoothstep(0.1,0.45,-wN.y);
  diffuseColor.rgb *= (1.0-min(${s(i.soot)}*wSoot*(1.0-0.6*wPale),${s(i.cap)})*wStreet*wDay)*(1.0-${s(i.ret)}*wRet*wDay)*(1.0-${s(i.patch)}*smoothstep(0.7,1.6,wPatch)*wStreet*wDay);
${e?`  // wave 20 (BALMORAL_W20_STREET): by full day the street fronts' lower floors warmer, toward R-wv2-a2's reddish sandstone
  diffuseColor.rgb *= mix(vec3(1.0),vec3(${Fi.low.map(s).join(`,`)}),wStreet*wFull*(1.0-smoothstep(${s(Fi.fade[0])},${s(Fi.fade[1])},wH)));
`:``} }
#endif
${Di()}
}
// balmoral-weathering-end
#endif`}var Ri={course:.5,shade:.22,frieze:.6},zi={colour:5001301,night:[.011,.012,.016]},Bi={upper:{run:1.4,ridge:35.2,dome:4.2},bow:{gable:.65,run:.95,rise:2.4,window:4,oculus:6.4},course:{h:.5,wash:.25,pale:13812646,lower:12034949}},Vi={ridge:36.6,domeRise:.85,stack:{hw:.5,deep:.6,off:.85,lift:1.2},westHead:14075556,westPaint:1.6,southEnd:6},Hi={mansard:{top:34,inset:2.6},dormer:{lower:1,upper:1.9},westHead:[2.2,1.98,1.6]},Ui={canted:[0,.8,0],street:[0,1.1,-.6,.6,-.4,1.3],corner:1,reach:12,max:1.6},Wi={pair:[1.3,-.6,.6,0,1.1],behind:[.5,-.9,1,-.4,.2],south:[.9,-.7,1.3,0,-.4],ceiling:38.3,canted:[[3,5,6.6],[2,5.8,0],[3,4.2,6.9]]},Gi={cope:38.3,step:[.9,0,.45],hw:.55,off:.9,deep:.6};function Ki(e){return`
// balmoral-paint-west-begin
#if NUM_HEMI_LIGHTS > 0
 {
  vec3 qN = normalize((vec4(vNormal,0.0)*viewMatrix).xyz);
  float qWest = smoothstep(0.45,0.8,-qN.x)*smoothstep(0.3,0.45,dot(hemisphereLights[0].skyColor,vec3(0.2126,0.7152,0.0722)))*(${e});
  diffuseColor.rgb *= mix(1.0,${Vi.westPaint.toFixed(3)},qWest);
#ifdef USE_COLOR
  // wave 21 (BALMORAL_W21.westHead): the west face's dressings, picked by their vertex colour, a pale stone over the tinted wall
  diffuseColor.rgb *= mix(vec3(1.0),vec3(${Hi.westHead.map(e=>e.toFixed(3)).join(`,`)}),qWest*(1.0-step(0.004,length(vColor.rgb-vec3(${L(Vi.westHead).map(e=>e.toFixed(4)).join(`,`)})))));
#endif
 }
#endif
// balmoral-paint-west-end`}var qi=[12.78,16.48,20.08],Ji={frame:.07,bar:.1,rail:.55,paint:`rgba(214,206,190,.92)`,sky:[.42,.26]};function Yi(){let e=ii,t=2048,n=t/(e.below+e.cornice),r=192/e.bay,i=r=>t-(r+e.below)*n;return pi(192,t,a=>{a.fillStyle=mi,a.fillRect(0,0,192,t);for(let t=-e.below;t<e.cornice;t+=.45)a.fillStyle=t<8.2?`rgba(58,48,38,.45)`:`rgba(58,48,38,.07)`,a.fillRect(0,i(t),192,t<8.2?3:1);let o=(e,t,o,s,c=!1,l=null)=>{let u=e*r-o*r/2,d=i(t+s),f=i(t);a.fillStyle=`rgba(30,24,20,.5)`,a.fillRect(u+o*r+.34*r,d-.2*n,.08*r,f-d+.62*n),a.fillRect(u-.26*r,f+.34*n,o*r+.68*r,.07*n),a.shadowColor=`rgba(38,30,24,.6)`,a.shadowBlur=.25*r,a.fillStyle=yi,a.fillRect(u-.34*r,d-.34*n,o*r+.68*r,f-d+.68*n),a.fillRect(u-.5*r,d-.34*n,o*r+r,.42*n),a.shadowBlur=0,a.shadowColor=`rgba(0,0,0,0)`;let p=()=>{a.beginPath(),c?(a.moveTo(u,f),a.lineTo(u,d+o*r/2),a.arc(u+o*r/2,d+o*r/2,o*r/2,Math.PI,0),a.lineTo(u+o*r,f)):a.rect(u,d,o*r,f-d)};a.fillStyle=vi,p(),a.fill();{let e=Ji,t=f-(f-d)*e.rail;a.save(),p(),a.clip();for(let[n,i,s]of[[d,t,e.sky[0]],[t,f,e.sky[1]]]){let e=a.createLinearGradient(0,n,0,i);e.addColorStop(0,`rgba(128,146,170,${s})`),e.addColorStop(.6,`rgba(128,146,170,0)`),a.fillStyle=e,a.fillRect(u,n,o*r,i-n)}a.fillStyle=e.paint;let i=e.frame*r,s=e.bar*r;a.fillRect(u+o*r/2-s/2,d,s,f-d),a.fillRect(u,t-e.bar*n/2,o*r,e.bar*n),a.fillRect(u,d,i,f-d),a.fillRect(u+o*r-i,d,i,f-d),a.fillRect(u,f-e.frame*n,o*r,e.frame*n),c||a.fillRect(u,d,o*r,e.frame*n),a.restore()}a.fillStyle=`rgba(28,22,18,.72)`,a.fillRect(u,d,o*r,.22*n),a.fillRect(u+o*r-.14*r,d,.14*r,f-d),l&&(a.fillStyle=`rgba(28,22,18,.45)`,a.fillRect(u-.34*r,d-.34*n,o*r+.68*r,.12*n)),l===`triangle`||l===`segment`?(a.fillStyle=_i,a.fillRect(u-.4*r,d-.3*n,o*r+.8*r,.3*n),a.fillStyle=hi,a.beginPath(),a.moveTo(u-.4*r,d-.32*n),l===`triangle`?a.lineTo(u+o*r/2,d-1.06*n):a.quadraticCurveTo(u+o*r/2,d-1.31*n,u+o*r+.4*r,d-.32*n),a.lineTo(u+o*r+.4*r,d-.32*n),a.fill()):l===`hood`&&(a.fillStyle=_i,a.fillRect(u-.3*r,d-.3*n,o*r+.6*r,.3*n),a.fillStyle=hi,a.fillRect(u-.3*r,d-.52*n,o*r+.6*r,.24*n)),a.fillStyle=hi,a.fillRect(u-.3*r,f,o*r+.6*r,.22*n)},s=7,c=()=>(s=s*16807%2147483647,s/2147483647);for(let t=-e.below;t<e.cornice;t+=.45)for(let o=Math.round(t/.45)%2*.6;o<e.bay;o+=1.2){let e=c();a.fillStyle=e<.5?`rgba(60,48,36,${(.5-e)*.14})`:`rgba(235,225,205,${(e-.5)*.14})`,a.fillRect(o*r,i(t+.45),1.2*r,.45*n)}let l=a.createLinearGradient(0,i(0),0,i(-e.below));l.addColorStop(0,`rgba(50,42,34,0)`),l.addColorStop(1,`rgba(50,42,34,.38)`),a.fillStyle=l,a.fillRect(0,i(0),192,i(-e.below)-i(0)),a.fillStyle=`rgba(45,38,30,.45)`,a.fillRect(0,i(.6),192,.6*n),a.fillRect(0,i(-e.below+1.2),192,1.2*n);{let e=a.createLinearGradient(0,i(23.6),0,i(9));e.addColorStop(0,`rgba(62,54,44,.12)`),e.addColorStop(1,`rgba(62,54,44,0)`),a.fillStyle=e,a.fillRect(0,i(23.6),192,i(9)-i(23.6))}for(let t=-e.below+1;t<-1;t+=3.6)o(e.bay/2,t,1.3,2);o(e.bay/2,.6,2.4,3.7,!0);{let t=e.bay/2*r,n=t-1.2*r,o=i(4.3-1.2),s=.09*r,c=1.2*r;a.fillStyle=yi;for(let e of[.25,.75])a.fillRect(n+e*2.4*r-s/2,o,s,i(.6)-o);a.fillRect(n,o-s/2,2.4*r,s),a.fillRect(n,i(2)-s/2,2.4*r,s),a.strokeStyle=yi,a.lineWidth=s;for(let e of[Math.PI*.25,Math.PI*.5,Math.PI*.75])a.beginPath(),a.moveTo(t,o),a.lineTo(t+Math.cos(e)*c,o-Math.sin(e)*c),a.stroke();a.beginPath(),a.arc(t,o,c*.45,Math.PI,0),a.stroke()}o(e.bay/2,5.3,1.5,1.9),a.fillStyle=hi,a.fillRect(0,i(8.6),192,.4*n),a.fillStyle=gi,a.fillRect(0,i(8.2),192,.12*n),o(e.bay/2,9.2,1.7,2.6,!1,`triangle`),o(e.bay/2,13,1.5,2.45,!1,`segment`),o(e.bay/2,16.7,1.4,2.1,!1,`hood`),o(e.bay/2,20.3,1.32,1.9,!0),a.fillStyle=hi,a.fillRect(e.bay/2*r-.17*r,i(22.5),.34*r,.6*n);for(let e of qi)a.fillStyle=hi,a.fillRect(0,i(e+.22),192,.22*n),a.fillStyle=`rgba(30,24,20,.55)`,a.fillRect(0,i(e),192,.14*n);a.fillStyle=gi,a.fillRect(0,i(23.6),192,.25*n),a.fillStyle=hi,a.fillRect(0,i(24.1),192,.5*n)})}function Xi(e){let t=ii.tower,n=1024,r=n/t.stage,i=256/e,a=e=>n-e*r;return pi(256,n,o=>{o.fillStyle=mi,o.fillRect(0,0,256,n),o.fillStyle=`rgba(62,54,44,.14)`,o.fillRect(0,0,256,n);for(let e=0;e<t.stage;e+=.5){o.fillStyle=`rgba(58,48,38,.1)`,o.fillRect(0,a(e),256,1);let t=Math.round(e*2)%2?.9:.55;o.fillStyle=hi,o.fillRect(0,a(e+.5)+1,t*i,.5*r-2),o.fillRect(256-t*i,a(e+.5)+1,t*i,.5*r-2)}let s=(t,n)=>{for(let s of[e/2-1.15,e/2+1.15]){let e=1.3,c=s*i-e*i/2,l=a(t+n),u=a(t);o.fillStyle=yi,o.fillRect(c-.2*i,l-.2*r,e*i+.4*i,u-l+.4*r),o.fillStyle=vi,o.beginPath(),o.moveTo(c,u),o.lineTo(c,l+e*i/2),o.arc(c+e*i/2,l+e*i/2,e*i/2,Math.PI,0),o.lineTo(c+e*i,u),o.fill()}};s(27,4.4),s(34.2,4.5),o.fillStyle=hi,o.fillRect(0,a(32.6),256,.45*r),o.fillRect(0,a(26.4),256,.35*r);let c=e/2;o.fillStyle=`rgba(30,23,17,.7)`,o.fillRect(0,a(t.corbel),256,(t.corbel-t.shaft)*r),o.fillStyle=mi,o.fillRect(0,a(t.stage),256,(t.stage-t.corbel)*r),o.fillStyle=`rgba(48,38,29,.4)`,o.fillRect((c-2.1)*i,a(t.stage),4.2*i,(t.stage-t.corbel)*r),o.fillStyle=hi,o.fillRect(0,a(43),256,.28*r);for(let e of[-1,1]){let n=1.1,s=(c+e*3.55-n/2)*i,l=a(46.5),u=a(43.3),d=n*i/2,f=e=>{o.beginPath(),o.moveTo(s-e,u),o.lineTo(s-e,l+d),o.arc(s+d,l+d,d+e,Math.PI,0),o.lineTo(s+2*d+e,u),o.fill()};o.fillStyle=hi,f(.2*i),o.fillStyle=`#4e4337`,f(0);let p=(c+e*4.75)*i,m=o.createLinearGradient(p,0,p-e*.9*i,0);m.addColorStop(0,`rgba(30,23,17,.6)`),m.addColorStop(1,`rgba(30,23,17,0)`),o.fillStyle=m,o.fillRect(Math.min(p,p-e*.9*i),a(t.stage),.9*i,(t.stage-t.corbel)*r)}{let e=o.createLinearGradient(0,a(t.stage),0,a(t.stage-1.1));e.addColorStop(0,`rgba(30,23,17,.75)`),e.addColorStop(1,`rgba(30,23,17,0)`),o.fillStyle=e,o.fillRect(0,a(t.stage),256,1.1*r)}})}var H=e=>L(e);function Zi(e,t,n){let r=ii.tower,i=t.P,{centre:a,along:o,back:s,half:c}=fi(t.towerRing),l=(e,t,n)=>[a[0]+o[0]*e+s[0]*t,n,a[1]+o[2]*e+s[2]*t],u=[0,1,0],d=H(V.stone),f=H(V.cornice),p=H(V.lead),m=[[[-s[0],0,-s[2]],o,c[0],c[1]],[s,[-o[0],0,-o[2]],c[0],c[1]],[[-o[0],0,-o[2]],[-s[0],0,-s[2]],c[1],c[0]],[o,s,c[1],c[0]]],h=i+ii.cornice;for(let[t,o,s,c]of m){let l=[a[0]+t[0]*c,0,a[1]+t[2]*c],p=(e,t)=>[l[0]+o[0]*e,t,l[2]+o[2]*e],m=e=>(e-i)/r.stage;e.tower.poly([p(-s,h),p(s,h),p(s,i+r.corbel),p(-s,i+r.corbel)],[[0,m(h)],[1,m(h)],[1,m(i+r.corbel)],[0,m(i+r.corbel)]],{normal:t}),e.tower.poly([p(-s,i+r.corbel),p(s,i+r.corbel),p(s,i+r.stage),p(-s,i+r.stage)],[[0,m(i+r.corbel)],[1,m(i+r.corbel)],[1,1],[0,1]],{normal:t}),P(e.paint,[l[0]+t[0]*.3,i+r.corbel-.45,l[2]+t[2]*.3],o,u,t,[s+.3,.45,.3],f);for(let n=-s+.6;n<=s-.5;n+=.9)P(e.paint,[l[0]+t[0]*.2+o[0]*n,i+r.shaft+.25,l[2]+t[2]*.2+o[2]*n],o,u,t,[.18,.3,.2],d);P(e.paint,[l[0]+t[0]*.45,i+r.corbel+.12,l[2]+t[2]*.45],o,u,t,[s-.85,.12,.45],f),P(e.paint,[l[0]+t[0]*.82,i+r.corbel+1.02,l[2]+t[2]*.82],o,u,t,[s-.85,.07,.08],f);for(let n=-s+.9;n<=s-.9;n+=.4){let a=[l[0]+t[0]*.86+o[0]*n,0,l[2]+t[2]*.86+o[2]*n];e.paint.poly([[a[0]-o[0]*.06,i+r.corbel+.24,a[2]-o[2]*.06],[a[0]+o[0]*.06,i+r.corbel+.24,a[2]+o[2]*.06],[a[0]+o[0]*.06,i+r.corbel+.95,a[2]+o[2]*.06],[a[0]-o[0]*.06,i+r.corbel+.95,a[2]-o[2]*.06]],void 0,{normal:t,color:d})}P(e.paint,[l[0]+t[0]*.15,i+r.stage-.2,l[2]+t[2]*.15],o,u,t,[s+.15,.25,.25],f),P(e.paint,[l[0]+t[0]*.25,i+r.stage+.02,l[2]+t[2]*.25],o,u,t,[s+.5,.12,.5],f);for(let n of[-1,1])P(e.paint,[l[0]+t[0]*.17+o[0]*n*2.3,(i+r.corbel+1.1+i+r.stage-.4)/2,l[2]+t[2]*.17+o[2]*n*2.3],o,u,t,[.22,(r.stage-.4-r.corbel-1.1)/2,.17],d),P(e.paint,[l[0]+t[0]*.2+o[0]*n*2.3,i+r.stage-.5,l[2]+t[2]*.2+o[2]*n*2.3],o,u,t,[.28,.12,.2],f);let g=[[2.45,r.stage-.25],[2.45,r.stage+.75],[2,r.stage+.75],[2,r.stage+.95],[1.82,r.stage+1.02],[1.62,r.stage+1.15],[1.46,r.stage+1.35],[1.35,r.stage+1.55],[1.3,r.stage+1.75],[1.3,r.gable-.8],[1.18,r.gable-.52],[.95,r.gable-.28],[.55,r.gable-.09],[0,r.gable]],_=e=>[...e.map(([e,t])=>[e,i+t]),...e.slice(0,-1).reverse().map(([e,t])=>[-e,i+t])];Le(e.paint,_(g),[l[0]+t[0]*.32,0,l[2]+t[2]*.32],o,t,1.3,d),Le(e.paint,_(g.map(([e,t])=>[e+.12,t>r.stage?t+.12:t])),[l[0]+t[0]*.26,0,l[2]+t[2]*.26],o,t,1.2,f),P(e.paint,[l[0]+t[0]*.2,i+r.gable+.25,l[2]+t[2]*.2],o,u,t,[.17,.3,.17],f);for(let n of[-1,1])P(e.paint,[l[0]+t[0]*.2+o[0]*n*2.25,i+r.stage+.98,l[2]+t[2]*.2+o[2]*n*2.25],o,u,t,[.12,.25,.12],f);{let n=[l[0]+t[0]*.335,i+r.gable-1.05,l[2]+t[2]*.335];for(let r=0;r<10;r++){let i=r*Math.PI/5,a=(r+1)*Math.PI/5,s=e=>[n[0]+o[0]*.38*Math.cos(e),n[1]+.38*Math.sin(e),n[2]+o[2]*.38*Math.cos(e)];e.paint.poly([n,s(i),s(a)],void 0,{normal:t,color:H(V.pane)})}}let v=[l[0]+t[0]*.06,i+r.dial,l[2]+t[2]*.06];for(let r=0;r<32;r++){let i=r*Math.PI/16,a=(r+1)*Math.PI/16,s=(e,n,r=0)=>[v[0]+o[0]*e*Math.cos(n)+t[0]*r,v[1]+e*Math.sin(n),v[2]+o[2]*e*Math.cos(n)+t[2]*r];e.dial.tri(v,s(n,i),s(n,a),void 0,t),e.paint.poly([s(n,i,.02),s(n+.32,i,.02),s(n+.32,a,.02),s(n,a,.02)],void 0,{normal:t,color:H(V.surround)})}}for(let[t,n]of[[-1,-1],[1,-1],[1,1],[-1,1]]){let a=l(t*(c[0]-.3),n*(c[1]-.3),0),o=.9,s=li,u=i+r.stage+s.neck;O(e.paint,a[0],a[2],s.r,i+r.shaft+s.foot,i+r.stage,8,d,Math.PI/8,!1),O(e.paint,a[0],a[2],s.r+.12,i+42.72,i+43.02,8,f,Math.PI/8,!1),O(e.paint,a[0],a[2],o,u,i+r.turret,8,d,Math.PI/8,!1),j(e.paint,a[0],a[2],[[0,i+r.shaft-1.5],[.4,i+r.shaft-1.2],[.6,i+r.shaft-.95],[.75,i+r.shaft-.95],[.85,i+r.shaft-.6],[1.15,i+r.shaft-.2],[s.r+.1,i+r.shaft+s.foot]],8,f,Math.PI/8),j(e.paint,a[0],a[2],[[s.r+.16,i+r.stage-.4],[s.r+.16,i+r.stage+.15],[o,u]],8,f,Math.PI/8),j(e.paint,a[0],a[2],[[o,i+r.turret-.3],[.99,i+r.turret-.3],[.99,i+r.turret],[o,i+r.turret]],8,f,Math.PI/8);for(let t=0;t<8;t+=2){let n=t*Math.PI/4,o=[Math.cos(n),0,Math.sin(n)],c=s.r*Math.cos(Math.PI/8)+.13,l=.2,u=i+r.stage-2.55,d=i+r.stage-.85;e.paint.poly([[a[0]+o[0]*c-o[2]*l,u,a[2]+o[2]*c+o[0]*l],[a[0]+o[0]*c+o[2]*l,u,a[2]+o[2]*c-o[0]*l],[a[0]+o[0]*c+o[2]*l,d,a[2]+o[2]*c-o[0]*l],[a[0]+o[0]*c-o[2]*l,d,a[2]+o[2]*c+o[0]*l]],void 0,{normal:o,color:H(V.pane)})}let m=i+r.turret;j(e.paint,a[0],a[2],[[0,m],[.98,m],[.98,m+.1],[1.2,m+.3],[o+s.cap,m+.6],[1.22,m+.95],[.9400000000000001,m+1.25],[.55,m+1.5],[.32,m+1.75],[.17,m+1.92],[.13,i+r.turretCap-.25],[.13,i+r.turretCap],[.2,i+r.turretCap+.1],[.2,i+r.turretCap+.2],[.08,i+r.turretCap+.3],[0,i+r.turretCap+.6]],8,p,Math.PI/8)}let g=[l(-c[0],-c[1],0),l(c[0],-c[1],0),l(c[0],c[1],0),l(-c[0],c[1],0)];for(let t=0;t<4;t++){let n=g[t],o=g[(t+1)%4],s=[(n[0]+o[0])/2-a[0],0,(n[2]+o[2])/2-a[1]];e.paint.poly([[n[0],i+r.stage,n[2]],[o[0],i+r.stage,o[2]],[a[0],i+r.stage+.6,a[1]]],void 0,{facing:s,color:p})}let[_,v]=r.lantern,y=f;O(e.paint,a[0],a[1],5.35,i+_,i+_+1.7,8,d,Math.PI/8),j(e.paint,a[0],a[1],[[5.35,i+_+1.7],[5.5,i+_+1.7],[5.5,i+_+1.85],[4.9,i+_+1.85]],8,y,Math.PI/8);for(let t=0;t<32;t++){let n=(t+.5)*Math.PI/16;O(e.paint,a[0]+5.15*Math.cos(n),a[1]+5.15*Math.sin(n),.11,i+_+1.85,i+v-.15,4,d,Math.PI/4,!1)}j(e.paint,a[0],a[1],[[4.95,i+v-.15],[5.35,i+v-.15],[5.35,i+v],[4.95,i+v]],8,y,Math.PI/8);let b=i+r.cornice,x=i+r.dome,S=1.4;j(e.spire,a[0],a[1],[[.95,x],[.95,x+.12],[.7,x+.12]],8,y,Math.PI/8),j(e.paint,a[0],a[1],[[3.2,i+_+1.7],[4.65,i+_+1.7],[4.65,b+.05],[3.3,b+.05]],8,y,Math.PI/8),j(e.spire,a[0],a[1],[[3.45,b],[3.65,b+.32],[3.79,b+.75],[3.84,b+1.2],[3.78,b+1.67],[3.55,b+2.13],[3.1,b+2.5],[2.25,b+2.87],[1.5,b+3.29],[1.1,b+3.7],[.95,b+4.17],[.85,b+4.6],[.8,x],[0,x]],8,p,Math.PI/8);for(let t=0;t<8;t++){let n=(t+.5)*Math.PI/4,r=a[0]+.85*Math.cos(n),i=a[1]+.85*Math.sin(n);O(e.spire,r,i,.12,x,x+S,4,d,0,!1)}j(e.spire,a[0],a[1],[[0,x+S],[1.05,x+S],[.95,x+S+.12],[.5,x+S+.25],[.2,x+S+.4],[.11,x+S+.5],[.17,x+S+.56],[.05,i+r.top-.08],[0,i+r.top]],8,p),O(e.paint,a[0],a[1],.11,i+r.top-.9,i+r.flag,6,H(5198677),0,!1),j(e.paint,a[0],a[1],[[0,i+r.top-.4],[.14,i+r.top-.35],[.2,i+r.top-.2],[.14,i+r.top-.05],[0,i+r.top]],6,H(V.lead));let C=(e,t)=>[a[0]+o[0]*e,t,a[1]+o[2]*e],w=[C(.1,i+r.flag-.15),C(1.9,i+r.flag-.3),C(1.9,i+r.flag-1.4),C(.1,i+r.flag-1.25)];return e.paint.poly(w,void 0,{normal:[-s[0],0,-s[2]],color:H(2047882)}),e.paint.poly([...w].reverse(),void 0,{normal:s,color:H(2047882)}),{centre:a,along:o,back:s,half:c}}function Qi(e,t){let n=(e*e+t*t)/(2*t),r=Math.asin(e/n),i=[];for(let e=0;e<=8;e++){let a=-r+2*r*e/8;i.push([n*Math.sin(a),t-n+n*Math.cos(a)])}return i.reverse()}var $i={attic:.2,west:.4,bar:.12,dormer:.3},ea=e=>e[0]<-.5||e[2]>.5;function ta(e,t,n,r,i,a,o,s,c,l,u,d){let f=(e,i,a=0)=>[t[0]+n[0]*e+r[0]*a,t[1]+i,t[2]+n[2]*e+r[2]*a],p=(t,n,i,a,o)=>e.paint.poly([f(t,i),f(n,i),f(n,a),f(t,a)],void 0,{normal:r,color:o}),m=l-c,h=l+c,g=H(V.pane);p(-i,i,-a,m,d),p(-i,i,h,a,d),p(-i,-s,m,h,d),p(s,i,m,h,d),u?(p(-u/2,u/2,m,h,d),p(-s,-u/2,m,h,g),p(u/2,s,m,h,g)):p(-s,s,m,h,g);for(let t of[-1,1])e.paint.poly([f(t*i,-a),f(t*i,-a,-o),f(t*i,a,-o),f(t*i,a)],void 0,{normal:[n[0]*t,0,n[2]*t],color:d});if(u)for(let t of[-1,1])e.paint.poly([f(-i,t*a),f(i,t*a),f(i,t*a,-o),f(-i,t*a,-o)],void 0,{normal:[0,t,0],color:d})}function na(e,t,n,r,i,a,o,s){let c=(e,i,a)=>[t[0]+n[0]*e+r[0]*i,a,t[2]+n[2]*e+r[2]*i],l=[0,1,0],u=H(V.cornice);if(ea(r)){let t=r[0]<-.5?$i.west:$i.attic;ta(e,c(0,i-.02+t,a),n,r,o+.15,s+.15,t,o,s,0,$i.bar,u)}else P(e.paint,c(0,i,a),n,l,r,[o+.15,s+.15,.02],u),P(e.paint,c(0,i+.03,a),n,l,r,[o,s,.02],H(V.pane)),P(e.paint,c(0,i+.06,a),n,l,r,[.05,s,.02],u);P(e.paint,c(0,i+.08,a-s-.12),n,l,r,[o+.25,.08,.1],u)}var ra=.45;function ia(e,t,n,r,i,a,o,s=1,c=!1,l=V.stone,u=!1){let d=H(V.cornice),f=H(l),p=H(V.headShade),m=[0,1,0],h=(e,t,o=0)=>[n[0]+r[0]*o+i[0]*(a+e*s),t,n[1]+r[2]*o+i[2]*(a+e*s)],g=H(V.ledge),_=(t,n)=>{for(let i=0;i<t.length;i++){let[a,o]=t[i],[s,c]=t[(i+1)%t.length],l=Math.hypot(s-a,c-o),u=(c-o)/l,d=-(s-a)/l;if(d<.2)continue;let f=.012,p=[a+u*f,o+d*f],m=[s+u*f,c+d*f];e.paint.poly([h(.02,p[1],p[0]),h(.02,m[1],m[0]),h(n+.01,m[1],m[0]),h(n+.01,p[1],p[0])],void 0,{facing:[r[0]*u,d,r[2]*u],color:g})}},v=l===Vi.westHead,{first:y,second:b}=Ur(o,t,u&&!v&&Hr.alternate),x=c?Qi(1.15*o,.55).map(([e,n])=>[e,t+19.08+n]):[[-1.15*o,t+19.08],[1.15*o,t+19.08],[1.15*o,t+19.4],[-1.15*o,t+19.4]];_(y,.75),_(b,.75),_(x,.6);let S=l===Vi.westHead?f:d,C={border:v?f:d,tympanum:v?f:H(Hr.tympanum),edge:f};for(let n of[-1,1])P(e.paint,h(.15,t+10.55,n*1.02*o),r,m,i,[.12,1.45,.15*s],S),P(e.paint,h(.15,t+14.3,n*1*o),r,m,i,[.12,1.35,.15*s],S);if(Gr(e.paint,y,h(.75,0),r,i,.75*s,C),P(e.paint,h(.4,t+11.93),r,m,i,[1.5*o,.08,.4*s],f),Gr(e.paint,b,h(.75,0),r,i,.75*s,C),P(e.paint,h(.4,t+15.55),r,m,i,[1.4*o,.08,.4*s],f),c){Le(e.paint,x,h(.6,0),r,i,.6*s,f);let n=[];for(let e=0;e<=8;e++){let r=Math.PI*e/8;n.push([Math.cos(r)*.95,t+21.625+Math.sin(r)*.95])}for(let e=8;e>=0;e--){let r=Math.PI*e/8;n.push([Math.cos(r)*.74,t+21.625+Math.sin(r)*.74])}Le(e.paint,n,h(.2,0),r,i,.2*s,d)}else P(e.paint,h(.3,t+19.24),r,m,i,[1.15*o,.16,.3*s],f);for(let[n,a,c]of[[11.85,1.45,.8],[15.47,1.35,.8],[19.08,1.1,.6]])P(e.paint,h(.03,t+n-.12),r,m,i,[a*o,.12,.03*s],p),e.paint.poly([h(.06,t+n-.02,-a*o),h(.06,t+n-.02,a*o),h(c-.02,t+n-.02,a*o),h(c-.02,t+n-.02,-a*o)],void 0,{facing:[0,-1,0],color:p});P(e.paint,h(.12,t+22.35),r,m,i,[.17,.3,.12*s],d),P(e.paint,h(.08,t+9.09),r,m,i,[.88*o,.07,.08*s],d)}function aa(e,t,n,r,i,a,o){return(s,c,l,u)=>{let d=[t(-n-s,0,0),t(-r-s*o,i+s,0),t(r+s*o,i+s,0),t(n+s,0,0)];e.paint.poly(d.map(e=>[e[0],l,e[2]]),void 0,{facing:[0,1,0],color:u}),e.paint.poly([...d].reverse().map(e=>[e[0],c,e[2]]),void 0,{facing:[0,-1,0],color:u});for(let t=0;t<3;t++){let n=d[t],r=d[t+1],i=S([r[2]-n[2],0,-(r[0]-n[0])]),o=i[0]*a[0]+i[2]*a[2]<0?[-i[0],0,-i[2]]:i;e.paint.poly([[n[0],c,n[2]],[r[0],c,r[2]],[r[0],l,r[2]],[n[0],l,n[2]]],void 0,{normal:o,color:u})}}}var oa={p:2.5,facets:3,tip:.8},sa=(e,t,n)=>{let r=Math.max(0,Math.min(1,(n-e)/(t-e)));return r*r*(3-2*r)};function ca(e,t){let n=[],r=0;for(let i=0;i<=480;i++){let a=-Math.PI/2+Math.PI*i/480,o=Math.sin(a),s=e*Math.sign(o)*Math.abs(o)**(2/oa.p),c=t*Math.abs(Math.cos(a))**(2/oa.p);i&&(r+=Math.hypot(s-n[i-1].x,c-n[i-1].o)),n.push({x:s,o:c,s:r})}let i=r/2,a=3*oa.facets,o=e=>{let t=1;for(;t<480&&n[t].s<e;)t++;let r=n[t-1],i=n[t],a=Math.max(0,Math.min(1,(e-r.s)/(i.s-r.s||1)));return{x:r.x+(i.x-r.x)*a,o:r.o+(i.o-r.o)*a}},s=Array.from({length:a+1},(e,t)=>o(t*2*i/a));s[0]={x:-e,o:0},s[a]={x:e,o:0};let c=e=>{let t=s[e],n=s[e+1],r=Math.hypot(n.x-t.x,n.o-t.o);return[-(n.o-t.o)/r,(n.x-t.x)/r]};return{A:i,verts:s,fn:c,plan:e=>s.map((t,n)=>{let r=n>0?c(n-1):[-1,0],i=n<a?c(n):[1,0],o=Math.sqrt(Math.max(.25,(1+r[0]*i[0]+r[1]*i[1])/2)),s=r[0]+i[0],l=r[1]+i[1],u=Math.hypot(s,l)||1;return[t.x+s/u*e/o,t.o+l/u*e/o]}),oAt:e=>{let t=1;for(;t<480&&n[t].x<e;)t++;let r=n[t-1],i=n[t],a=Math.max(0,Math.min(1,(e-r.x)/(i.x-r.x||1)));return r.o+(i.o-r.o)*a}}}var la={r:1.05,ring:4.2,tip:7.4},ua={neck:.12,ball:[[.3,2],[.36,2.2],[.24,2.44],[.06,2.56]]};function da(e,t,n,r){let i=la,a=i.r,o=r+i.ring,s=H(V.stone),c=H(V.cornice);O(e.paint,t,n,a,r-.1,o,8,s,Math.PI/8,!1),j(e.paint,t,n,[[a,o],[a+.15,o],[a+.15,o+.25]],8,c,Math.PI/8);let l=ua;j(e.paint,t,n,[[a+.15,o+.25],[a+.12,o+.75],[a*.8,o+1.3],[a*.42,o+1.7],[l.neck,o+1.85]],8,s,Math.PI/8),j(e.paint,t,n,[[l.neck,o+1.85],...l.ball.map(([e,t])=>[e,o+t]),[0,r+i.tip]],8,c,Math.PI/8)}function fa(e,t,n,r,i,a,o,s=0){let c=ii,l=H(V.stone),u=H(V.cornice),d=(e,t,a)=>[n[0]+r[0]*e+i[0]*t,a,n[1]+r[2]*e+i[2]*t],f=(e,t)=>e[0]*t[0]+e[2]*t[2],p=t+12.6,m=t+19.6,h=.8,g=e=>[[-1.9-e,a],[-1.3499999999999999-e*.4,a+h+e],[1.3499999999999999+e*.4,a+h+e],[1.9+e,a]],_=(t,n,r,a)=>{e.paint.poly(t.map(([e,t])=>d(e,t,r)),void 0,{facing:[0,1,0],color:a}),e.paint.poly([...t].reverse().map(([e,t])=>d(e,t,n)),void 0,{facing:[0,-1,0],color:a});for(let o=0;o+1<t.length;o++){let[s,c]=t[o],[l,u]=t[o+1],p=d(s,c,n),m=d(l,u,n),h=S([m[2]-p[2],0,-(m[0]-p[0])]),g=f(h,i)<0?[-h[0],0,-h[2]]:h;e.paint.poly([d(s,c,n),d(l,u,n),d(l,u,r),d(s,c,r)],void 0,{normal:g,color:a})}},v=g(0);for(let t=0;t<3;t++){let[n,r]=v[t],[a,l]=v[t+1],u=Math.hypot(a-n,l-r),h=d(n,r,p),g=d(a,l,p),_=S([g[2]-h[2],0,-(g[0]-h[0])]),y=f(_,i)<0?[-_[0],0,-_[2]]:_,b=u/2/c.bay;e.facade.poly([d(n,r,p),d(a,l,p),d(a,l,m),d(n,r,m)],[[s+.5-b,o(p)],[s+.5+b,o(p)],[s+.5+b,o(m)],[s+.5-b,o(m)]],{normal:y})}for(let e=0;e<3;e++)_(g(-.28*e),p-.32*(e+1),p-.32*e,e?l:u);_(g(.14),m,m+.28,u);let y=g(.06);for(let t=0;t<3;t++){let[n,a]=y[t],[o,s]=y[t+1],c=Math.hypot(o-n,s-a),u=Math.max(2,Math.round(c/.32));for(let t=0;t<=u;t++){let c=t/u,f=n+(o-n)*c,p=a+(s-a)*c;P(e.paint,d(f,p,m+.62),r,[0,1,0],i,[.06,.34,.06],l)}}_(g(.1),m+.96,m+1.08,u)}function pa(e,t,n){let r=[[t[0][0],e]],i=[];for(let e=0;e<t.length;e++){let[a,o]=t[e],s=t[e+1];i.push(r.length),r.push([a,o]);let c=a-(s?.25:.15);if(r.push([c,o]),s){let e=c-s[0];if(e<=0||s[1]<=o+e)throw Error(`dutchGable: tiers must step in and up`);for(let t=1;t<=4;t++){let n=t*Math.PI/8;r.push([s[0]+e*Math.cos(n),o+e*Math.sin(n)])}}else for(let e=1;e<=5;e++){let t=e*Math.PI/10;r.push([c*Math.cos(t),o+(n-o)*Math.sin(t)])}}return r[r.length-1]=[0,n],{half:r,ledges:i}}var ma={base:[.3,.35],obelisk:[.22,.16,1],pedestal:.3,ball:[[0,.35],[.24,.43],[.28,.57],[.22,.7],[.07,.78],[0,.9]]};function ha(e,t,n,r,i,a,o,s,c=[-1,1]){let l=ma,u=H(V.cornice),d=e=>[r[0]+i[0]*e-a[0]*s,r[1]+i[2]*e-a[2]*s];for(let r of n)for(let n of c){let[i,a]=t[r],s=d(n*(i-.18));O(e.paint,s[0],s[1],l.base[0],o+a,o+a+l.base[1],4,u,Math.PI/4,!1),j(e.paint,s[0],s[1],[[l.obelisk[0],o+a+l.base[1]],[l.obelisk[1],o+a+l.obelisk[2]-.25],[0,o+a+l.obelisk[2]]],4,u,Math.PI/4)}let f=t[t.length-1][1],p=d(0);O(e.paint,p[0],p[1],l.pedestal,o+f-.05,o+f+.35,6,u,0,!1),j(e.paint,p[0],p[1],l.ball.map(([e,t])=>[e,o+f+t]),6,u)}var ga={h:.24,proud:.3,over:.12,shadow:.34};function _a(e,t,n,r,i,a,o=i){let s=ga;P(e.paint,t(0,s.proud/2,a-s.h/2),n,[0,1,0],r,[i+s.over,s.h/2,s.proud/2],H(V.cornice)),e.paint.poly([t(-o,.012,a-s.h-s.shadow),t(o,.012,a-s.h-s.shadow),t(o,.012,a-s.h),t(-o,.012,a-s.h)],void 0,{normal:r,color:H(V.frieze)})}var va={head:[1.6,1.2],finial:[.2,.8]},ya={proud:.16,share:.8,r:[.34,.5],seat:.03,curl:{edges:[165,75,-15,-105],band:[.45,.55,.62,.7],eye:.3},lit:{tip:.8},colour:12627340},ba={split:2,eye:.4,eyeSides:6},xa={spiral:.45,eye:.75},Sa={back:1.06,band:.65,proud:.3,ground:7891543};function Ca(e,t){let n=ya,r=[];for(let i=0;i+1<t.length;i++){let[a,o]=e[t[i]],[s,c]=e[t[i+1]],l=a-.25-s;if(!(l>.2)||c<o+l)continue;let u=Math.min(n.r[1],Math.max(n.r[0],l*n.share));r.push([a-.25-u,o+u+n.seat,u])}return r}function wa(e,t){let n=ya,r=[];for(let[i,a,o]of t){let[t]=e[i],[s,c]=e[a],l=n.r[1]*.9;e[o][1]>c+2*l+.1&&t-s>.3&&r.push([s-l,c+l+n.seat,l])}return r}function Ta(e,t,n,r,i,a=[-1,1]){let o=ya,s=H(o.colour),c=H(V.headShade),l=Math.PI/180;for(let[u,d,f]of t){let t=i+d;for(let i of a){let a=(e,r,a)=>n(i*(u+r*Math.cos(e*l)),a,t+r*Math.sin(e*l)),d=o.curl.edges,p=r[2]<-.8||r[0]>.8,m=p?o.curl.band.map(e=>e*Sa.band):o.curl.band,h=ba,g=(e,t)=>f*(1-xa.spiral*(e+t)/3);for(let t=0;t<3;t++)for(let n=0;n<h.split;n++){let i=n/h.split,c=(n+1)/h.split,l=d[t]+(d[t+1]-d[t])*i,u=d[t]+(d[t+1]-d[t])*c,f=m[t]+(m[t+1]-m[t])*i,p=m[t]+(m[t+1]-m[t])*c,_=g(t,i),v=g(t,c);e.paint.poly([a(l,_*(1-f),o.proud),a(u,v*(1-p),o.proud),a(u,v,o.proud),a(l,_,o.proud)],void 0,t===0?{normal:S([r[0],r[1]+o.lit.tip,r[2]]),color:s}:{normal:r,color:s})}let _=f*h.eye*xa.eye;e.paint.poly(Array.from({length:h.eyeSides},(e,t)=>a(90+t*360/h.eyeSides,_,o.proud*.4)),void 0,{normal:r,color:c}),p&&e.paint.poly(Array.from({length:8},(e,t)=>a(22.5+t*45,f*Sa.back,o.proud*Sa.proud)),void 0,{normal:r,color:H(Sa.ground)});{let t=g(2,.5);e.paint.poly([a(d[2],t,0),a(d[3],t,0),a(d[3],t,o.proud),a(d[2],t,o.proud)],void 0,{facing:[0,-1,0],color:c})}}}}var Ea={wall:.6,ny:.58,clear:.15,ridge:1};function Da(e,t,n,r,i,a,o=!0,s=!1){let c=Ea,l=t[0][0],u=t[0][1],d=Math.sqrt(1-c.ny*c.ny)/c.ny,f=Math.min(...[...t,...n].filter(([e])=>e<l-1e-6).map(([e,t])=>t-c.clear+d*e)),p=f-d*l;if(!(p>u+1))return null;let m=c.wall/2,h=c.ridge+l,g=[0,1,0],_=(e,t,n)=>[r[0]+i[0]*e-a[0]*t,n,r[2]+i[2]*e-a[2]*t],v=H(V.stone),y=H(V.slate);Le(e.paint,[...t,...n.slice(0,-1).reverse().map(([e,t])=>[-e,t])],r,i,a,c.wall,v,s?a:void 0),o?Aa(e,_,l,m,h,u,p,a,i):P(e.paint,_(0,(m+h)/2,(u+p)/2),i,g,a,[l,(p-u)/2,(h-m)/2],v);for(let t of[-1,1])e.paint.poly([_(t*l,m,p),_(t*l,h,p),_(0,h-l,f),_(0,m,f)],void 0,{normal:S([i[0]*t*d,1,i[2]*t*d]),color:y});return e.paint.poly([_(l,h,p),_(-l,h,p),_(0,h-l,f)],void 0,{normal:S([-a[0]*d,1,-a[2]*d]),color:y}),{yr:f,k:d}}var Oa={ny:.45},ka=e=>{let t=Math.sqrt(1-Oa.ny**2);return[e[0]*t,Oa.ny,e[2]*t]};function Aa(e,t,n,r,i,a,o,s,c){let l=H(V.slate);for(let s of[-1,1])e.paint.poly([t(s*n,r,a),t(s*n,i,a),t(s*n,i,o),t(s*n,r,o)],void 0,{normal:ka([c[0]*s,0,c[2]*s]),color:l});e.paint.poly([t(-n,i,a),t(n,i,a),t(n,i,o),t(-n,i,o)],void 0,{normal:ka([-s[0],0,-s[2]]),color:l})}function ja(e,t,n,r,i,a,o){let s=(e,i,a)=>[t[0]+n[0]*e+r[0]*a,i,t[2]+n[2]*e+r[2]*a],c=(e,t)=>Array.from({length:12},(n,r)=>{let i=r*2*Math.PI/12;return s(e*Math.cos(i),a+e*Math.sin(i),t)}),l=c(o+.16,i+.04),u=c(o,i+.04),d=H(V.cornice);e.paint.poly(c(o,i),void 0,{normal:r,color:H(V.pane)});for(let t=0;t<12;t++){let n=(t+1)%12;e.paint.poly([u[t],l[t],l[n],u[n]],void 0,{normal:r,color:d})}P(e.paint,s(0,a-o-.2,i+.02),n,[0,1,0],r,[o*.8,.05,.02],H(V.headShade))}var Ma={windows:[[20.3,22.3,.36,!0],[26.3,27.25,.28,!1]],cap:[[2,2],[2,2.3],[2.12,2.75],[2.1,3.4],[1.8,4.2],[1.25,5],[.75,5.7],[.45,6.4],[.32,6.9],[.42,7],[.42,7.2],[.18,7.35],[.24,7.55],[.18,7.75],[.05,7.9],[0,8.3]]};function Na(e,t,n,r){let i=[r.reduce((e,t)=>e+t[0],0)/r.length,r.reduce((e,t)=>e+t[1],0)/r.length],a=S([t[0]-i[0],0,t[1]-i[1]]),o=1.9*Math.cos(Math.PI/8),s=H(V.cornice),c=H(V.pane),l=H(V.headShade);for(let r=0;r<8;r++){let i=r*Math.PI/4,u=[Math.cos(i),0,Math.sin(i)];if(u[0]*a[0]+u[2]*a[2]<-.3)continue;let d=[-u[2],0,u[0]],f=(e,n,r)=>[t[0]+u[0]*(o+r)+d[0]*e,n,t[1]+u[2]*(o+r)+d[2]*e];for(let[t,r,i,a]of Ma.windows){let o=(e,r,o)=>a?[f(-e,n+t-(e-i),o),f(e,n+t-(e-i),o),f(e,n+r-e,o),...Array.from({length:5},(t,i)=>{let a=Math.PI*(i+1)/6;return f(e*Math.cos(a),n+r-e+e*Math.sin(a),o)}),f(-e,n+r-e,o)]:[f(-e,n+t-(e-i),o),f(e,n+t-(e-i),o),f(e,n+r+(e-i),o),f(-e,n+r+(e-i),o)];e.paint.poly(o(i+.13,r+.13,.02),void 0,{normal:u,color:s}),e.paint.poly(o(i,r,.04),void 0,{normal:u,color:c}),e.paint.poly([f(-i-.2,n+t-.13,.02),f(i+.2,n+t-.13,.02),f(i+.2,n+t-.13,.14),f(-i-.2,n+t-.13,.14)],void 0,{facing:[0,1,0],color:s}),e.paint.poly([f(-i-.2,n+t-.13,.14),f(i+.2,n+t-.13,.14),f(i+.2,n+t-.25,.14),f(-i-.2,n+t-.25,.14)],void 0,{normal:u,color:s}),e.paint.poly([f(-i-.1,n+t-.25,.03),f(i+.1,n+t-.25,.03),f(i+.1,n+t-.45,.03),f(-i-.1,n+t-.45,.03)],void 0,{normal:u,color:l})}}}var Pa=.5,Fa=(e,t)=>{let n=!1;for(let r=0,i=e.length-1;r<e.length;i=r++){let a=e[r],o=e[i];a[1]>t[1]!=o[1]>t[1]&&t[0]<(o[0]-a[0])*(t[1]-a[1])/(o[1]-a[1])+a[0]&&(n=!n)}return n};function Ia(e,t,n){let r=ii,i=t.P,o=Ce(t.bodyRing),s=H(V.stone),c=H(V.cornice),l=H(V.slate),u=H(V.pane),d=H(V.lead),p=H(V.headShade),m=H(V.frieze),h=i+r.cornice,g=e=>(e-i+r.below)/(r.below+r.cornice),_=(e,t,r)=>{let i=t-e[0],a=r-e[2],o=n.centre[0]-e[0],s=n.centre[1]-e[2],c=Math.hypot(o,s);return Math.hypot(i,a)<c&&Math.abs(i*s-a*o)/c<=9.5},v=(e,t)=>{let[r,,i]=bi,a=n.centre[0]-r,o=n.centre[1]-i;return Math.abs((e-r)*o-(t-i)*a)/Math.hypot(a,o)<15},y=(e,t)=>{let a=r.tower,[o,s,c]=bi,l=e-o,u=t-c,d=Math.hypot(l,u),f=n.centre[0]-o,p=n.centre[1]-c,m=Math.hypot(f,p);return d>=m||Math.abs(l*p-u*f)/m>9.5?1/0:s+(i+a.corbel-xi*(a.stage-a.corbel)-s)*d/m},b=(e,t)=>{let n=Math.max(...e.map(([,e])=>e)),a=Math.min(1,(t-i-r.cornice)/(n-r.cornice));return e.map(([e,t])=>[e,t>r.cornice?r.cornice+(t-r.cornice)*a:t])},x=[];{let e=0;for(let t=0;t<o.length;t++)x.push(e),e+=Math.hypot(o[(t+1)%o.length][0]-o[t][0],o[(t+1)%o.length][1]-o[t][1])}let C=e=>{let t=1/0,n=0;for(let i=0;i<o.length;i++){let a=o[i],s=o[(i+1)%o.length],c=Math.hypot(s[0]-a[0],s[1]-a[1]);if(c<1e-6)continue;let l=Math.max(0,Math.min(c,((e[0]-a[0])*(s[0]-a[0])+(e[1]-a[1])*(s[1]-a[1]))/c)),u=Math.hypot(a[0]+(s[0]-a[0])*l/c-e[0],a[1]+(s[1]-a[1])*l/c-e[1]);u<t&&(t=u,n=(x[i]+l)/r.bay)}return n},w=(e,t)=>Math.round(C(e)-t),T=0;for(let n=0;n<o.length;n++){let i=o[n],a=o[(n+1)%o.length],s=Math.hypot(a[0]-i[0],a[1]-i[1]);if(s<1e-6)continue;let c=[(a[1]-i[1])/s,0,-(a[0]-i[0])/s],l=T/r.bay,u=(T+s)/r.bay;T+=s,e.facade.poly([[i[0],t.foot,i[1]],[a[0],t.foot,a[1]],[a[0],h,a[1]],[i[0],h,i[1]]],[[l,g(t.foot)],[u,g(t.foot)],[u,g(h)],[l,g(h)]],{normal:c})}k(e.paint,o,()=>h);let E=Ce(ie(o,1.2)),D=ne(E,r.mansardInset),A=h+.6,M=i+r.mansard,ee=0,te=[],N=[],re=[],ae=(()=>{let e=E.reduce((e,t,n)=>Math.hypot(t[0]-22.3,t[1]+122.4)<Math.hypot(E[e][0]-22.3,E[e][1]+122.4)?n:e,0);return ne(E,3.4)[e]})(),oe=(e,t)=>{let[n,a,o]=Ci,s=Math.hypot(e-n,t-o),c=Math.hypot(ae[0]-n,ae[1]-o);return Math.hypot(e-ae[0],t-ae[1])>8||s>=c?1/0:a+(i+r.westDome+.35-a)*s/c-wi+.4},se=Bi.upper,le=ne(E,r.mansardInset+se.run),ue=ne(E,r.mansardInset+2*se.run),de=e=>{let t=E[e],n=E[(e+1)%E.length],r=Math.hypot(n[0]-t[0],n[1]-t[1]);if(r<.5)return!1;let i=(n[1]-t[1])/r;return-(n[0]-t[0])/r<-.8||i>.8},fe=(e,t,n)=>[e[0]+(t[0]-e[0])*n,e[1]+(t[1]-e[1])*n],pe=e=>{if(!de(e))return null;let t=(e+1)%E.length,n=D[e],r=D[t],a=Math.hypot(r[0]-n[0],r[1]-n[1]);if(a<.2)return null;let o=0,s=1;{let e=(r[0]-n[0])/a,t=(r[1]-n[1])/a,i=(ae[0]-n[0])*e+(ae[1]-n[1])*t,c=Math.abs((ae[0]-n[0])*t-(ae[1]-n[1])*e);if(c<se.dome){let e=Math.sqrt(se.dome*se.dome-c*c),t=(i-e)/a,n=(i+e)/a;if(t<=0&&n>=1)return null;t<=0?o=Math.max(o,n):n>=1&&(s=Math.min(s,t))}}let c=Math.min(i+Vi.ridge,...[0,.25,.5,.75,1].map(n=>{let r=fe(le[e],le[t],n);return Math.min(y(r[0],r[1]),oe(r[0],r[1]))-.2}));return c<M+.8?null:{t0:o,t1:s,yr:c}},me=Hi.mansard,he=ne(E,me.inset),ge=E.map((e,t)=>{let n=pe(t),a=(t+1)%E.length;if(!n)return null;let o=(e,n)=>Math.min(...[0,.25,.5,.75,1].map(r=>{let i=fe(he[t],he[a],e+(n-e)*r);return Math.min(y(i[0],i[1]),oe(i[0],i[1]))-.2})),{t0:s,t1:c}=n;for(;s>0&&s<.5&&o(s,c)<i+me.top;)s+=.02;for(;c<1&&c>.5&&o(s,c)<i+me.top;)c-=.02;let l=Math.min(i+me.top,n.yr-.3,o(s,c));return l<M+.5?null:{t0:s,t1:c,top:l,deck:ne(E,r.mansardInset+se.run*(l-M)/(n.yr-M))}}),_e=[],ve=Zn(E),ye=Xn(E,(M-A)/r.mansardInset),be=(t,n,r,i,a,o,l=M-1,u=Pa)=>{let d=e.paint.count;P(e.paint,[t[0],(l+i)/2,t[2]],n,[0,1,0],r,[a,(i-l)/2,u],s),P(e.paint,[t[0],i-.45,t[2]],n,[0,1,0],r,[a+.08,.08,u+.08],c),P(e.paint,[t[0],i+.12,t[2]],n,[0,1,0],r,[a+.16,.15,u+.15],c);for(let r of o)O(e.paint,t[0]+n[0]*r,t[2]+n[2]*r,.17,i+.27,i+1.05,6,H(8022620),0,!0);_e.push([d,e.paint.count])};for(let t=0;t<E.length;t++){let a=E[t],o=E[(t+1)%E.length],d=Math.hypot(o[0]-a[0],o[1]-a[1]);if(d<.5)continue;let f=[(o[1]-a[1])/d,0,-(o[0]-a[0])/d],p=[(o[0]-a[0])/d,0,(o[1]-a[1])/d];ce(e.paint,[a[0]+f[0]*.45,a[1]+f[2]*.45],[o[0]+f[0]*.45,o[1]+f[2]*.45],h-.5,A-.15,.8,m,.8),ce(e.paint,[a[0]+f[0]*.5,a[1]+f[2]*.5],[o[0]+f[0]*.5,o[1]+f[2]*.5],A-.15,A,.8,c,.8),e.paint.poly([[a[0]+f[0]*.3,h-.52,a[1]+f[2]*.3],[o[0]+f[0]*.3,h-.52,o[1]+f[2]*.3],[o[0]+f[0]*1.23,h-.52,o[1]+f[2]*1.23],[a[0]+f[0]*1.23,h-.52,a[1]+f[2]*1.23]],void 0,{facing:[0,-1,0],color:m}),ce(e.paint,[a[0]+f[0]*.1,a[1]+f[2]*.1],[o[0]+f[0]*.1,o[1]+f[2]*.1],h-1.6,h-.5,.2,m,.2);for(let t=.5;t<=d-.4;t+=r.bay/4)P(e.paint,[a[0]+p[0]*t+f[0]*.32,h-1.05,a[1]+p[2]*t+f[2]*.32],p,[0,1,0],f,[.14,.55,.23],c);let g=D[t],x=D[(t+1)%E.length],C=ge[t],w=(n,r)=>{let i=fe(a,o,n),s=fe(a,o,r),c=fe(g,x,n),u=fe(g,x,r),d=ye(t);if(d){let n=d.foot[t],r=d.foot[(t+1)%E.length],i=A+d.h;e.paint.poly([[n[0],i,n[1]],[r[0],i,r[1]],[u[0],M,u[1]],[c[0],M,c[1]]],void 0,{facing:S([f[0],.5,f[2]]),color:l})}else e.paint.poly([[i[0],A,i[1]],[s[0],A,s[1]],[u[0],M,u[1]],[c[0],M,c[1]]],void 0,{facing:S([f[0],.5,f[2]]),color:l})};if(C){let n=(t+1)%E.length,r=C.top,i=(r-A)/me.inset,s=e=>({w:fe(a,o,e),s:fe(he[t],he[n],e),d:fe(C.deck[t],C.deck[n],e),n:fe(g,x,e)}),c=s(C.t0),u=s(C.t1);e.paint.poly([[c.w[0],A,c.w[1]],[u.w[0],A,u.w[1]],[u.s[0],r,u.s[1]],[c.s[0],r,c.s[1]]],void 0,{facing:S([f[0]*i,1,f[2]*i]),color:l}),e.paint.poly([[c.s[0],r,c.s[1]],[u.s[0],r,u.s[1]],[u.d[0],r,u.d[1]],[c.d[0],r,c.d[1]]],void 0,{facing:[0,1,0],color:l});let d=e=>!!e&&Math.abs(e.top-r)<1e-6;(C.t0>0||!d(ge[(t+E.length-1)%E.length]))&&e.paint.poly([[c.w[0],A,c.w[1]],[c.s[0],r,c.s[1]],[c.d[0],r,c.d[1]],[c.n[0],M,c.n[1]]],void 0,{normal:ka([-p[0],0,-p[2]]),color:l}),(C.t1<1||!d(ge[n]))&&e.paint.poly([[u.w[0],A,u.w[1]],[u.s[0],r,u.s[1]],[u.d[0],r,u.d[1]],[u.n[0],M,u.n[1]]],void 0,{normal:ka(p),color:l}),C.t0>0&&w(0,C.t0),C.t1<1&&w(C.t1,1)}else w(0,1);if(d<3.5)continue;let T=Math.max(1,Math.floor(d/r.bay));for(let o=0;o<T;o++){let m=ee++,h=(o+.5)*d/T,g=[a[0]+p[0]*h,a[1]+p[2]*h];if(Math.hypot(g[0]-n.centre[0],g[1]-n.centre[1])<9)continue;let x=f[2]<-.8||f[0]>.8,S=f[2]>.8,C=S&&h>=Vi.southEnd&&d-h>=Vi.southEnd;if(m%3==1&&d>=7&&(x||C)){re.push({kind:`gable`,x:g[0],z:g[1],n:[f[0],f[2]]});let t=C&&!x?Wi.south[Math.floor(m/3)%Wi.south.length]:[0,1,-.7][Math.floor(m/3)%3],n=(Math.floor(m/3)+2)%3;te.push([a=>{let o=a?null:n===0?pa(r.cornice,[[2.8,r.cornice+3.6],[2,r.cornice+5+t],[1.2,r.cornice+6.2+t]],r.gable+t):n===1?pa(r.cornice,[[2.8,r.cornice+4.4],[2,r.cornice+6.4+t],[1.3,r.cornice+7.3+t]],r.gable+1+t):null,l=o?o.half:a&&n<2?(n===0?[[2.8,r.cornice],[2.8,r.cornice+3.6],[2.2,r.cornice+4],[1.9,r.cornice+5.6],[1.2,r.cornice+6.1],[1.2,r.gable-1.6],[.6,r.gable-.9],[0,r.gable]]:[[2.8,r.cornice],[2.8,r.cornice+4.4],[2,r.cornice+4.6],[2,r.cornice+6.4],[1.5,r.cornice+6.6],[1.2,r.gable+.4],[.6,r.gable+.85],[0,r.gable+1]]).map(([e,n])=>[e,n>r.cornice+4.5?n+t:n]):[[2.8,r.cornice],[2.8,r.cornice+4.6],[2.4,r.cornice+4.8],[2.4,r.gable-1.5],[2.7,r.gable-1.3],[2.1,r.gable-.55],[1.1,r.gable-.12],[0,r.gable]].map(([e,n])=>[e,n>r.cornice+4.5?n+t:n]),u=b(l,y(g[0],g[1])),d=u.map(([e,t])=>[e,i+t]),m=[g[0]+f[0]*.05,0,g[1]+f[2]*.05];if(Da(e,d,d,m,p,f,!a)||Le(e.paint,[...d,...d.slice(0,-1).reverse().map(([e,t])=>[-e,t])],m,p,f,3.2,s),x&&n>0&&!a&&_a(e,(e,t,n)=>[m[0]+p[0]*e+f[0]*t,n,m[2]+p[2]*e+f[2]*t],p,f,u[1][0],i+u[1][1]),o&&ha(e,u,o.ledges,g,p,f,i,.3),o&&x)Ta(e,Ca(u,o.ledges),(e,t,n)=>[m[0]+p[0]*e+f[0]*t,n,m[2]+p[2]*e+f[2]*t],f,i);else if(n<2)for(let t of[-1,1]){let[n,r]=u[2],a=[g[0]+p[0]*t*(n-.25)-f[0]*.3,g[1]+p[2]*t*(n-.25)-f[2]*.3];O(e.paint,a[0],a[1],.2,i+r,i+r+.25,4,c,Math.PI/4,!1),O(e.paint,a[0],a[1],.14,i+r+.25,i+r+1,4,c,Math.PI/4)}na(e,[g[0],0,g[1]],p,f,.08,i+r.cornice+2.7,.7,1.1),ja(e,[g[0],0,g[1]],p,f,.08,i+r.cornice+5.2,.42)},[g[0],g[1]]])}else{re.push({kind:`dormer`,x:g[0],z:g[1],n:[f[0],f[2]]});let n=!!ge[t];N.push([t=>{let r=[g[0]-f[0]*(n?Hi.dormer.lower:1.3),0,g[1]-f[2]*(n?Hi.dormer.lower:1.3)],i=(e,t)=>(n,r,i)=>[e[0]+p[0]*n+f[0]*(t-r),i,e[2]+p[2]*n+f[2]*(t-r)];if(x)e.paint.poly([i(r,1)(-1.2,0,A),i(r,1)(1.2,0,A),i(r,1)(1.2,0,A+3),i(r,1)(-1.2,0,A+3)],void 0,{normal:f,color:s}),Aa(e,i(r,1),1.2,0,2,A,A+3,f,p);else{let t=ea(f)?$i.dormer:0;P(e.paint,[r[0]-f[0]*t/2,A+1.5,r[2]-f[2]*t/2],p,[0,1,0],f,[1.2,1.5,1-t/2],s)}ea(f)?ta(e,[r[0]+f[0],A+1.5,r[2]+f[2]],p,f,1.2,1.5,$i.dormer,.75,1,-.05,0,s):P(e.paint,[r[0]+f[0]*1.01,A+1.45,r[2]+f[2]*1.01],p,[0,1,0],f,[.75,1,.01],u);for(let t of[-1,1])e.paint.poly([[r[0]+p[0]*t*1.35+f[0]*1.05,A+3,r[2]+p[2]*t*1.35+f[2]*1.05],[r[0]+f[0]*1.05,A+3.9,r[2]+f[2]*1.05],[r[0]-f[0]*1,A+3.9,r[2]-f[2]*1],[r[0]+p[0]*t*1.35-f[0]*1,A+3,r[2]+p[2]*t*1.35-f[2]*1]],void 0,{facing:[p[0]*t,1,p[2]*t],color:l});let[a,o]=x?va.head:[1.45,.95];if(e.paint.poly(Qi(a,o).map(([e,t])=>[r[0]+p[0]*e+f[0]*1.08,A+2.9+t,r[2]+p[2]*e+f[2]*1.08]),void 0,{normal:f,color:c}),x){let t=va.finial;j(e.paint,r[0]+f[0]*(1.08-t[0]),r[2]+f[2]*(1.08-t[0]),[[t[0],A+2.9+o-.1],[0,A+2.9+o-.1+t[1]]],4,c,Math.PI/4)}x&&_a(e,(e,t,n)=>i(r,1)(e,-t,n),p,f,1.3,A+2.9+.04,.85);for(let t of[-1,1])P(e.paint,[r[0]+p[0]*t*.98+f[0]*1.06,A+1.45,r[2]+p[2]*t*.98+f[2]*1.06],p,[0,1,0],f,[.13,1.05,.06],c);let d=t||(m%2?1:-1),h=n?Hi.dormer.upper:2.15,_=[g[0]-f[0]*h+p[0]*d*.9,0,g[1]-f[2]*h+p[2]*d*.9],v=A+4.7;if(!(Math.hypot(_[0]-ve[0],_[2]-ve[1])<qn.dome.dormer)){if(x)e.paint.poly([i(_,.5)(-.6,0,v-.6),i(_,.5)(.6,0,v-.6),i(_,.5)(.6,0,v+.6),i(_,.5)(-.6,0,v+.6)],void 0,{normal:f,color:s}),Aa(e,i(_,.5),.6,0,1,v-.6,v+.6,f,p);else{let t=ea(f)?$i.dormer:0;P(e.paint,[_[0]-f[0]*t/2,v,_[2]-f[2]*t/2],p,[0,1,0],f,[.6,.6,.5-t/2],s)}ea(f)?ta(e,[_[0]+f[0]*.5,v,_[2]+f[2]*.5],p,f,.6,.6,$i.dormer,.36,.42,-.05,0,s):P(e.paint,[_[0]+f[0]*.51,v-.05,_[2]+f[2]*.51],p,[0,1,0],f,[.36,.42,.01],u);for(let t of[-1,1])e.paint.poly([[_[0]+p[0]*t*.7+f[0]*.55,v+.6,_[2]+p[2]*t*.7+f[2]*.55],[_[0]+f[0]*.55,v+1.15,_[2]+f[2]*.55],[_[0]-f[0]*.5,v+1.15,_[2]-f[2]*.5],[_[0]+p[0]*t*.7-f[0]*.5,v+.6,_[2]+p[2]*t*.7-f[2]*.5]],void 0,{facing:[p[0]*t,1,p[2]*t],color:l});e.paint.poly(Qi(.72,.5).map(([e,t])=>[_[0]+p[0]*e+f[0]*.56,v+.6+t,_[2]+p[2]*e+f[2]*.56]),void 0,{normal:f,color:c})}},g,p,x])}let w=m%3==1&&(x||S&&d>=7),E=w?[g[0]-f[0]*4.4,g[1]-f[2]*4.4]:[g[0]-f[0]*3.4-p[0]*(m%3==2?1.2:-1.2),g[1]-f[2]*3.4-p[2]*(m%3==2?1.2:-1.2)],k=m%3==2||w&&S?1.6:1.25,ne=e=>[-k,0,k].every(t=>Fa(D,[e[0]+p[0]*t,e[1]+p[2]*t])),ie=[0,.5,-.5,1,-1,1.5,-1.5,2,-2,2.5,-2.5,3,-3].find(e=>ne([E[0]+p[0]*e,E[1]+p[2]*e])),ae=ie!==void 0;if(ae&&(E[0]+=p[0]*ie,E[1]+=p[2]*ie),(m%3==2||m%3==0&&m>0&&x||w)&&ae&&y(...E)>=i+r.chimney+1.05&&Math.hypot(E[0]-ve[0],E[1]-ve[1])>qn.dome.clear){let t=m%3==2;re.push({kind:`stack`,x:g[0],z:g[1],n:[f[0],f[2]],sx:E[0],sz:E[1],pair:t});let n=t&&!x,a=Vi.stack,o=n&&!_(Si,E[0],E[1]),l=x&&!_(Ci,E[0],E[1])&&!_(Si,E[0],E[1])&&oe(...E)===1/0&&!v(E[0],E[1]),u=Gi,d=Wi,h=t&&!x,b=Math.floor(m/3),S=Math.min(l?i+u.cope-u.step[m%3]:w?i+r.gable+2.4+(x?0:d.behind[b%d.behind.length]):i+r.chimney+.8+(m%3==2?h?d.pair[b%d.pair.length]:[.9,.2,1.3][b%3]:[0,.5,.9][m%3])+(o?a.lift:0),y(...E)-1.05,i+d.ceiling),C=l&&!t&&!w,T=n?[[-a.off,a.hw,[-.3,.3]],[a.off,a.hw,[-.3,.3]]]:C?[[-u.off,u.hw,[-.3,.3]],[u.off,u.hw,[-.3,.3]]]:t?[[-1.05,.7,[-.5,0,.5]],[1.05,.7,[-.5,0,.5]]]:[[0,1.7,[-1.2,-.4,.4,1.2]]],D=e.paint.count,k=n?a.deep:C?u.deep:.9;C&&P(e.paint,[E[0],(M-1+S-1.8)/2,E[1]],p,[0,1,0],f,[u.off+u.hw+.05,(S-1.8-M+1)/2,k],s),t&&P(e.paint,[E[0],(M-1+S-1.6)/2,E[1]],p,[0,1,0],f,[n?a.off+a.hw+.05:1.75,(S-1.6-M+1)/2,k],s);for(let[t,n,r]of T){let i=E[0]+p[0]*t,a=E[1]+p[2]*t;P(e.paint,[i,(M-1+S)/2,a],p,[0,1,0],f,[n,(S-M+1)/2,k],s),P(e.paint,[i,S-.45,a],p,[0,1,0],f,[n+.08,.08,k+.08],c),P(e.paint,[i,S+.12,a],p,[0,1,0],f,[n+.16,.15,k+.15],c);for(let t of r)O(e.paint,i+p[0]*t,a+p[2]*t,.17,S+.27,S+1.05,6,H(8022620),0,!0)}_e.push([D,e.paint.count])}}}let xe=Qn(e.paint,E,A,(M-A)/r.mansardInset,r.bay,s,m);for(let t of f.triangulateShape(D.map(e=>new a(...e)),[]))e.paint.poly(t.map(e=>[D[e][0],M,D[e][1]]),void 0,{facing:[0,1,0],normal:[0,Ea.ny,Math.sqrt(1-Ea.ny**2)],color:l});for(let t=0;t<E.length;t++){let n=pe(t);if(!n)continue;let r=(t+1)%E.length,i=D[t],a=D[r],{t0:o,t1:s,yr:c}=n,u=fe(i,a,o),d=fe(i,a,s),f=fe(le[t],le[r],o),p=fe(le[t],le[r],s),m=fe(ue[t],ue[r],o),h=fe(ue[t],ue[r],s),g=Math.hypot(E[r][0]-E[t][0],E[r][1]-E[t][1]),_=[(E[r][1]-E[t][1])/g,0,-(E[r][0]-E[t][0])/g],v=[-_[2],0,_[0]],y=(c-M)/se.run,b=e=>S([e[0],1/y,e[2]]);e.paint.poly([[u[0],M,u[1]],[d[0],M,d[1]],[p[0],c,p[1]],[f[0],c,f[1]]],void 0,{facing:b(_),color:l}),e.paint.poly([[f[0],c,f[1]],[p[0],c,p[1]],[h[0],M,h[1]],[m[0],M,m[1]]],void 0,{facing:b([-_[0],0,-_[2]]),color:l}),(o>0||!de((t+E.length-1)%E.length))&&e.paint.poly([[u[0],M,u[1]],[f[0],c,f[1]],[m[0],M,m[1]]],void 0,{normal:ka([-v[0],0,-v[2]]),color:l}),(s<1||!de(r))&&e.paint.poly([[d[0],M,d[1]],[p[0],c,p[1]],[h[0],M,h[1]]],void 0,{normal:ka(v),color:l})}for(let t=0;t<E.length;t++){let n=E[t],r=E[(t+1)%E.length],a=Math.hypot(r[0]-n[0],r[1]-n[1]);if(a<.5)continue;let o=[(r[1]-n[1])/a,0,-(r[0]-n[0])/a],l=[(r[0]-n[0])/a,0,(r[1]-n[1])/a];ce(e.paint,[n[0]+o[0]*.35,n[1]+o[2]*.35],[r[0]+o[0]*.35,r[1]+o[2]*.35],i+8.2,i+8.5,.35,c,.35),ce(e.paint,[n[0]+o[0]*.6,n[1]+o[2]*.6],[r[0]+o[0]*.6,r[1]+o[2]*.6],i+9.3,i+9.45,.1,c,.1);for(let t=.3;t<a-.2;t+=.45){let r=[n[0]+l[0]*t+o[0]*.6,n[1]+l[2]*t+o[2]*.6];P(e.paint,[r[0],i+8.9,r[1]],l,[0,1,0],o,[.07,.4,.07],s)}let u=!(o[2]<-.8||o[0]>.8),d=u?Ri.course/2:.15,f=e=>[[n[0]+o[0]*e,n[1]+o[2]*e],[r[0]+o[0]*e,r[1]+o[2]*e]],g=Bi.course;for(let t of qi){let n=u?i+t+.22-g.h:i+t;if(ce(e.paint,...f(d),n,i+t+.22,d,u&&t!==qi[2]?H(g.lower):c,d),u){let[r,a]=f(2*d-.02),[s,c]=f(.03);e.paint.poly([[s[0],n-.01,s[1]],[c[0],n-.01,c[1]],[a[0],n-.01,a[1]],[r[0],n-.01,r[1]]],void 0,{facing:[0,-1,0],color:p}),ce(e.paint,...f(.02),n-Ri.shade,n-.01,.02,m,.02);let[l,u]=f(2*d-g.wash),[h,_]=f(2*d+.01);e.paint.poly([[h[0],i+t+.22,h[1]],[_[0],i+t+.22,_[1]],[u[0],i+t+.22+g.wash,u[1]],[l[0],i+t+.22+g.wash,l[1]]],void 0,{facing:S([o[0],1,o[2]]),color:H(t===qi[2]?g.pale:V.stone)})}}u&&ce(e.paint,...f(.04),h-1.6-Ri.frieze,h-1.6,.04,m,.04)}let Se=[],we=[],Te=[[22.3,-122.4],[75.3,-138.5]],Ee=[Te[1]];for(let e=0;e<o.length;e++){let t=o[e],n=o[(e+1)%o.length],r=Math.hypot(n[0]-t[0],n[1]-t[1]);if(r<7)continue;let i=-(n[0]-t[0])/r,a=(n[1]-t[1])/r;if(!(i<-.8||a>.8||a<-.8))continue;let s=Math.max(1,Math.floor(r/(a<-.8?18:9))),c=[(n[0]-t[0])/r,(n[1]-t[1])/r];for(let e=0;e<s;e++)for(let i of[Math.min(4.2,(r-1)/2),3.6,3]){let a=(e+.5)*r/s;for(let e of Te){let n=(e[0]-t[0])*c[0]+(e[1]-t[1])*c[1];Math.abs((e[0]-t[0])*c[1]-(e[1]-t[1])*c[0])<3&&Math.abs(a-n)<i+2.5&&(a=n<a?n+i+2.5:n-i-2.5)}if(!(i<3||a-i<.5||r-a-i<.5)){Se.push([t,n,a/r,i,0]);break}}}for(let e=0;e<E.length;e++){let t=E[e],r=E[(e+1)%E.length],i=Math.hypot(r[0]-t[0],r[1]-t[1]);if(i<20)continue;let a=[(r[0]-t[0])/i,(r[1]-t[1])/i],s=[a[1],-a[0]];if(s[0]<.8)continue;let c=Math.floor(i/12);for(let e=0;e<c;e++){let l=(e+.5)*i/c;for(let e of Te){let n=(e[0]-t[0])*a[0]+(e[1]-t[1])*a[1];Math.abs((e[0]-t[0])*a[1]-(e[1]-t[1])*a[0])<3&&Math.abs(l-n)<5.5&&(l=n<l?n+3+2.5:n-3-2.5)}if(l-3<.5||i-l-3<.5)continue;let u=[t[0]+a[0]*l,t[1]+a[1]*l];if(Math.hypot(u[0]-n.centre[0],u[1]-n.centre[1])<12||Se.some(([e,t,n,r])=>Math.hypot(u[0]-(e[0]+(t[0]-e[0])*n),u[1]-(e[1]+(t[1]-e[1])*n))<3+r+2))continue;let d=-1/0;for(let e of o){let n=(e[0]-t[0])*a[0]+(e[1]-t[1])*a[1],r=(e[0]-t[0])*s[0]+(e[1]-t[1])*s[1];Math.abs(n-l)<=3.3&&Math.abs(r)<2&&(d=Math.max(d,r))}Se.push([t,r,l/i,3,Number.isFinite(d)?d:0])}}let De=0,Oe=0,ke=[],Ae=[];for(let t=0;t<o.length;t++){let a=o[t],s=o[(t+1)%o.length],c=Math.hypot(s[0]-a[0],s[1]-a[1]);if(c<1e-6)continue;let l=[(s[1]-a[1])/c,0,-(s[0]-a[0])/c],u=[(s[0]-a[0])/c,0,(s[1]-a[1])/c];for(let t=Math.ceil(De/r.bay-.5);(t+.5)*r.bay<=De+c;t++){let o=(t+.5)*r.bay-De;if(o<1||c-o<1)continue;let s=[a[0]+u[0]*o,a[1]+u[2]*o];if(Math.hypot(s[0]-n.centre[0],s[1]-n.centre[1])<8)continue;if((l[2]<-.8||l[0]>.8)&&o>=2.05&&c-o>=2.05&&Math.hypot(s[0]-n.centre[0],s[1]-n.centre[1])>=10&&Te.every(e=>Math.hypot(s[0]-e[0],s[1]-e[1])>=4.5)&&ke.every(e=>Math.hypot(s[0]-e.x,s[1]-e.z)>=8)&&Se.every(([e,t,n,r])=>Math.hypot(s[0]-(e[0]+(t[0]-e[0])*n),s[1]-(e[1]+(t[1]-e[1])*n))>=r+2.4)){fa(e,i,s,u,l,0,g,w(s,.5)),ke.push({x:s[0],z:s[1]}),Ae.push([s[0],s[1],Yr.oriel]);continue}if(Se.some(([e,t,n,r])=>Math.hypot(s[0]-(e[0]+(t[0]-e[0])*n),s[1]-(e[1]+(t[1]-e[1])*n))<r+1.2))continue;let d=l[2]<-.8||l[0]>.8?(Oe++&1)==1:(t&1)==1;ia(e,i,s,u,l,0,1,l[0]>.8?ra:1,!1,l[0]<-.8?Vi.westHead:V.stone,d),Ae.push([s[0],s[1],Yr.relief])}De+=c}for(let[e,t,n,r]of Se)Ae.push([e[0]+(t[0]-e[0])*n,e[1]+(t[1]-e[1])*n,r+Yr.bay]);let je=Se.map(([e,t,n,r,i])=>{let a=Math.hypot(t[0]-e[0],t[1]-e[1]),o=[(t[0]-e[0])/a,(t[1]-e[1])/a],s=a*n;return{x:e[0]+o[0]*s+o[1]*i,z:e[1]+o[1]*s-o[0]*i,w:r}}).filter(e=>Math.hypot(e.x-n.centre[0],e.z-n.centre[1])>=12);for(let[e,[t,n]]of te)e(je.some(e=>Math.hypot(e.x-t,e.z-n)<e.w+2.8+1));for(let[e,[t,n],a,o]of N){let s=o?je.find(e=>Math.hypot(e.x-t,e.z-n)<7):void 0,c=o?je.filter(e=>Math.hypot(e.x-t,e.z-n)<7).map(e=>({off:(e.x-t)*a[0]+(e.z-n)*a[2],q:e})):[];if(c.some(e=>e.off>1)&&c.some(e=>e.off<-1)){let e=Math.min(...c.map(e=>Math.abs(e.off)-(e.q.w-.3))),o=[a[2],0,-a[0]],s=[t-o[0]*1.8,0,n-o[2]*1.8],l=Math.min(i+r.gable+1.6+1.5,y(s[0],s[2])-1.05);e-.5>=.5&&l>=M+2&&be(s,a,o,l,Math.min(1.2,e-.5),[-.4,.4],A,.9),re.splice(re.findIndex(e=>e.kind===`dormer`&&e.x===t&&e.z===n),1)}else e(s?Math.sign((s.x-t)*a[0]+(s.z-n)*a[2]):0)}let Me=Ui,Ne=Se.filter(([e,t])=>(t[1]-e[1])/Math.hypot(t[0]-e[0],t[1]-e[1])<-.8).map(([e,t,n])=>e[1]+(t[1]-e[1])*n).sort((e,t)=>t-e),Pe=0,Fe={lit:[],dark:[],box:[1/0,1/0,-1/0,-1/0]};for(let[t,a,o,l,u]of Se){let d=Math.hypot(a[0]-t[0],a[1]-t[1]),f=[(a[0]-t[0])/d,0,(a[1]-t[1])/d],m=[f[2],0,-f[0]],_=d*o,x=[t[0]+f[0]*_+f[2]*u,t[1]+f[2]*_-f[0]*u];if(Math.hypot(x[0]-n.centre[0],x[1]-n.centre[1])<12)continue;if(m[0]<-.8){let n=1.4,u=l-n,d=i+8.5,v=h,C=_/r.bay+w(x,_/r.bay),T=u/r.bay,E=.5+w(x,.5),D=(e,t,n)=>[x[0]+f[0]*e+m[0]*t,n,x[1]+f[2]*e+m[2]*t];e.facade.poly([D(-u,n,d),D(u,n,d),D(u,n,v),D(-u,n,v)],[[C-T,g(d)],[C+T,g(d)],[C+T,g(v)],[C-T,g(v)]],{normal:m});let O=Math.hypot(n,n)/2/r.bay;{let e=[-1,1].map(e=>{let t=S([m[0]+f[0]*e,0,m[2]+f[2]*e]);return[t[0],t[2]]}).sort((e,t)=>t[1]-e[1]);Fe.lit.push(e[0]),Fe.dark.push(e[1]);for(let e of[-1,1]){let t=D(e*(l+3),4.4,0),n=D(e*(l+3),-3,0);for(let e of[t,n])Fe.box[0]=Math.min(Fe.box[0],e[0]),Fe.box[1]=Math.min(Fe.box[1],e[2]),Fe.box[2]=Math.max(Fe.box[2],e[0]),Fe.box[3]=Math.max(Fe.box[3],e[2])}}for(let t of[-1,1]){let r=t<0?[D(-l,0,d),D(-u,n,d),D(-u,n,v),D(-l,0,v)]:[D(u,n,d),D(l,0,d),D(l,0,v),D(u,n,v)];e.facade.poly(r,[[E-O,g(d)],[E+O,g(d)],[E+O,g(v)],[E-O,g(v)]],{normal:S([m[0]+f[0]*t,0,m[2]+f[2]*t])})}e.paint.poly([D(-l,0,d),D(l,0,d),D(u,n,d),D(-u,n,d)],void 0,{facing:[0,-1,0],color:c});for(let[t,r]of[[0,.3],[.45,.6]])e.paint.poly([D(-l+t,0,d-r),D(l-t,0,d-r),D(u-t*.5,n-t,d-r),D(-u+t*.5,n-t,d-r)],void 0,{facing:[0,-1,0],color:t?s:c});let k=aa(e,D,l,u,n,m,.41);k(.32,h-.75,h-.1,c),k(.06,h-1,h-.75,p);for(let e of qi)k(.12,i+e+.22-Bi.course.h,i+e+.22,c);let A=Me.canted[Ne.findIndex(e=>Math.abs(e-(t[1]+(a[1]-t[1])*o))<1e-6)]??0,j=Ne.findIndex(e=>Math.abs(e-(t[1]+(a[1]-t[1])*o))<1e-6),[M,ee,te]=Wi.canted[j]??[3,5,6.6],N=nr(j,[M,ee,te],A,u,r.cornice),ne=N.wg,re=pa(r.cornice-.5,N.tiers,N.apex),ie=b(re.half,y(x[0],x[1])-.4),ae=ie.map(([e,t])=>[e,i+t]),oe=ae[ae.length-1][1];Le(e.paint,[...ae,...ae.slice(0,-1).reverse().map(([e,t])=>[-e,t])],D(0,n,0),f,m,2.5999999999999996,s),P(e.paint,D(0,1.52,ae[re.ledges[0]][1]-.14),f,[0,1,0],m,[ne+.3,.16,.14],c);{let t=D(0,1.0999999999999999,0);ha(e,ie,re.ledges,[t[0],t[2]],f,m,i,0)}Ta(e,Ca(ie,re.ledges),(e,t,r)=>D(e,n+t,r),m,i),na(e,D(0,0,0),f,m,1.46,h+2.6,.8,1.1),na(e,D(0,0,0),f,m,1.46,h+N.oculus,.45,.45),N.window[1]!==void 0&&na(e,D(0,0,0),f,m,1.46,h+N.window[1],.6,.8);for(let t of[-1,1])P(e.paint,D(t*1.2,1.5,h+2.55),f,[0,1,0],m,[.14,1.3,.1],c);e.paint.poly(Qi(1.45,.55).map(([e,t])=>D(e,1.52,h+3.9+t)),void 0,{normal:m,color:c}),P(e.paint,D(0,1.5,h+3.82),f,[0,1,0],m,[1.45,.1,.1],c),we.push({x:x[0],z:x[1],apex:oe,stepped:!0,canted:!0,outline:ae});continue}let T=1.4,D=i+8.5,O=h,k=u?-1.2:0,j=(e,t,n)=>[x[0]+f[0]*e+m[0]*t,n,x[1]+f[2]*e+m[2]*t],M=ca(l,T),ee=Math.floor(C(x))+.5,te=[0],N=oa.facets,ie=3*N,ae=e=>Math.hypot(M.verts[e+1].x-M.verts[e].x,M.verts[e+1].o-M.verts[e].o);for(let t=0;t<ie;t++){let n=M.verts[t],i=M.verts[t+1],[a,o]=M.fn(t),s=Math.floor(t/N)*N,c=0,l=0;for(let e=s;e<s+N;e++)e<t&&(c+=ae(e)),l+=ae(e);let u=oa.tip*sa(.5,.9,Math.abs(a)),d=ee+(c-l/2)/r.bay,p=d+ae(t)/r.bay;e.facade.poly([j(n.x,n.o,D),j(i.x,i.o,D),j(i.x,i.o,O),j(n.x,n.o,O)],[[d,g(D)],[p,g(D)],[p,g(O)],[d,g(O)]],{normal:S([f[0]*a+m[0]*o,-u,f[2]*a+m[2]*o])})}if(k)for(let t of[-1,1])e.paint.poly([j(t*l,k,D),j(t*l,0,D),j(t*l,0,O),j(t*l,k,O)],void 0,{normal:[f[0]*t,0,f[2]*t],color:s});let se=e=>[j(-l-e,k,0),j(l+e,k,0),...M.plan(e).reverse().map(([e,t])=>j(e,t,0))];e.paint.poly(se(0).map(e=>[e[0],D,e[2]]),void 0,{facing:[0,-1,0],color:c});for(let[t,n]of[[0,.3],[.45,.6]])e.paint.poly(se(-t).map(e=>[e[0],D-n,e[2]]),void 0,{facing:[0,-1,0],color:t?s:c});let ce=(t,n,r,i)=>{let a=M.plan(t).map(([e,t])=>j(e,t,0));e.paint.poly(a.map(e=>[e[0],r,e[2]]),void 0,{facing:[0,1,0],color:i}),e.paint.poly([...a].reverse().map(e=>[e[0],n,e[2]]),void 0,{facing:[0,-1,0],color:i});for(let t=0;t+1<a.length;t++){let o=a[t],s=a[t+1],c=S([s[2]-o[2],0,-(s[0]-o[0])]),l=c[0]*m[0]+c[2]*m[2]<0?[-c[0],0,-c[2]]:c;e.paint.poly([[o[0],n,o[2]],[s[0],n,s[2]],[s[0],r,s[2]],[o[0],r,o[2]]],void 0,{normal:l,color:i})}};ce(.32,h-.75,h-.1,c),ce(.06,h-1,h-.75,p);for(let e of qi)ce(.12,i+e,i+e+.22,c);let le=Bi.bow;ce(.2,h-.1,A-.12,s),ce(.26,A-.12,A,c);let ue=oe(x[0],x[1])<y(x[0],x[1]),de=ue?T:le.gable;if(m[2]<-.8){let t=M.plan(.2),n=de,r=1.5999999999999999-n,i=ue?Vi.domeRise:le.rise*r/le.run,a=e=>Math.max(0,Math.min(1,(e-n)/r))*i;for(let r=0;r+1<t.length;r++){let[i,o]=t[r],[s,c]=t[r+1];if(o<=n&&c<=n)continue;let l=[j(i,o,A),j(s,c,A),j(s,Math.min(c,n),A+a(c)),j(i,Math.min(o,n),A+a(o))].filter((e,t,n)=>t===0||Math.hypot(e[0]-n[t-1][0],e[1]-n[t-1][1],e[2]-n[t-1][2])>1e-4),u=j(i,o,0),d=j(s,c,0),f=S([d[2]-u[2],0,-(d[0]-u[0])]),p=f[0]*m[0]+f[2]*m[2]<0?[-f[0],0,-f[2]]:f;l.length>=3&&e.paint.poly(l,void 0,{facing:S([p[0],le.run/le.rise,p[2]]),color:H(zi.colour)})}}let fe=.8,pe=l-fe,me=Math.tan(Math.atan2(T,fe)/2),he=aa(e,j,l,pe,T,m,me);he(.35,i+8.2,i+8.5,c),he(.3,i+9.3,i+9.45,c);{let t=.27,n=[j(-l-t,0,0),j(-pe-t*me,1.67,0),j(pe+t*me,1.67,0),j(l+t,0,0)];for(let t=0;t<3;t++){let r=n[t],a=n[t+1],o=Math.hypot(a[0]-r[0],a[2]-r[2]),c=Math.max(2,Math.round(o/.45));for(let n=+!!t;n<=c;n++){let t=n/c;P(e.paint,[r[0]+(a[0]-r[0])*t,i+8.9,r[2]+(a[2]-r[2])*t],f,[0,1,0],m,[.07,.4,.07],s)}}}te.forEach(t=>ia(e,i,[x[0]+f[0]*t,x[1]+f[2]*t],f,m,T,1,m[0]>.8?ra:1,!0,V.stone,(Oe++&1)==1));let ge=Math.min(Me.max,Me.street[Pe++%Me.street.length]+(Math.hypot(Te[1][0]-x[0],Te[1][1]-x[1])<Me.reach?Me.corner:0)),ve=v(x[0],x[1])?Math.min(0,ge):ge,ye=pe+.5,xe=pa(r.cornice-.5,[[ye,r.cornice+3.2],[ye-.9,r.cornice+5.6+.5*ve],[1.5,r.cornice+7.6+.85*ve]],r.gable+1.6+ve),Se=(e,t)=>(e-x[0])*f[0]+(t-x[1])*f[2],Ce=e=>re.some(t=>t.kind===`gable`&&Math.hypot(t.x-x[0],t.z-x[1])<l+2.8+1&&e*Se(t.x,t.z)>1)||je.some(t=>Math.hypot(t.x-x[0],t.z-x[1])>1&&Math.hypot(t.x-x[0],t.z-x[1])<12&&e*Se(t.x,t.z)>1),De=oe(x[0],x[1])<y(x[0],x[1]),ke=Math.min(y(x[0],x[1]),oe(x[0],x[1])),Ae=(e,t)=>De?e.map(([e,n])=>[e,Math.min(n,t-i)]):b(e,t),F=Ae([[ye,r.cornice-.5],[ye,r.cornice+3.2],[ye-.7,r.cornice+3.5],[ye-.7,r.cornice+5.6+.5*ve],[Math.min(2.2,ye-.9),r.cornice+6+.5*ve],[1.4,r.gable+.6+.85*ve],[.7,r.gable+1.3+.9*ve],[0,r.gable+1.6+ve]],ke-.4),Ie=Ae(xe.half,ke-.4),Re=e=>e.map(([e,t])=>[e,i+t]),ze=[-1,1].filter(e=>!Ce(e)),Be=Re(Ce(1)?F:Ie),Ve=Re(Ce(-1)?F:Ie),He=Be,Ue=He[He.length-1][1],We=ze.length<2,Ge=Da(e,Be,Ve,j(0,de,0),f,m,!0,We);if(Ge||Le(e.paint,[...Be,...Ve.slice(0,-1).reverse().map(([e,t])=>[-e,t])],j(0,de,0),f,m,de+1.2,s,We?m:void 0),ue)na(e,j(0,0,0),f,m,de+.06,h+2.6,.8,1.1),ja(e,j(0,0,0),f,m,de+.06,h+5.3,.45);else{na(e,j(0,0,0),f,m,de+.06,h+le.window,.8,1.1);{let t=Math.min(h+le.oculus,Ue-1.6);t>=h+le.window+1.75&&ja(e,j(0,0,0),f,m,de+.06,t,.45)}}if(!ue){let[t,n]=Ie[xe.ledges[1]];i+n>h+le.window+1.4&&i+n<Ue-.6&&_a(e,(e,t,n)=>j(e,de+t,n),f,m,t,i+n)}{let t=j(0,de-.3,0);ha(e,Ie,xe.ledges,[t[0],t[2]],f,m,i,0,ze)}for(let t of[-1,1])Ta(e,Ce(t)?wa(F,[[1,2,3],[3,4,5]]):Ca(Ie,xe.ledges),(e,t,n)=>j(e,de+t,n),m,i,[t]);we.push({x:x[0],z:x[1],apex:Ue,stepped:u!==0,canted:!1,outline:He});let Ke=E.reduce((e,t,n)=>Math.hypot(t[0]-22.3,t[1]+122.4)<Math.hypot(E[e][0]-22.3,E[e][1]+122.4)?n:e,0),qe=ne(E,3.4)[Ke];if(y(x[0],x[1])>=h+la.tip+.4){let t=e=>Math.min(...Ee.map(t=>Math.hypot(e[0]-t[0],e[2]-t[1]))),n=[-1,1].map(e=>j(e*pe,M.oAt(pe)-.15,0)).filter(e=>Math.hypot(e[0]-qe[0],e[2]-qe[1])>=6).sort((e,n)=>t(n)-t(e))[0];n&&t(n)>=9&&(da(e,n[0],n[2],h),Ee.push([n[0],n[2]]))}{let t=e=>[e[0],e[2]],r=j(0,-.15000000000000013,0),[a,,o]=bi,c=n.centre[0]-a,l=n.centre[1]-o,u=Math.hypot(c,l),d=r[0]-a,p=r[2]-o,h=Math.abs(d*l-p*c)/u<15,g=Math.min(Ue+(h?2.4:3.3),i+Gi.cope,...[-1.7,0,1.7].map(e=>y(...t(j(e,-.15000000000000013,0)))-1.05)),_=Math.min(Ue-2.5,Ge?Ge.yr-Ge.k*1.45-.2:1/0);if(g>=Ue+1.5){let t=e.paint.count;P(e.paint,[r[0],(_+g-1.8)/2,r[2]],f,[0,1,0],m,[1.45,(g-1.8-_)/2,.55],s),_e.push([t,e.paint.count]);for(let e of[-.8,.8])be(j(e,-.15000000000000013,0),f,m,g,.65,[-.35,.35],_)}}}let F=(e,t)=>{let n=0;for(let r=1;r<E.length;r++)Math.hypot(E[r][0]-e,E[r][1]-t)<Math.hypot(E[n][0]-e,E[n][1]-t)&&(n=r);return n},Ie=ne(E,3.4)[F(22.3,-122.4)],Re=i+r.westDome;O(e.paint,Ie[0],Ie[1],3.3,h,Re,16,s,0,!1),j(e.paint,Ie[0],Ie[1],[[3.3,Re],[3.6,Re],[3.6,Re+.35],[3.4,Re+.35]],16,c);for(let t=0;t<8;t++){let n=(t+.5)*Math.PI/4,r=[Math.cos(n),0,Math.sin(n)],i=[-r[2],0,r[0]],a=3.3,o=[Ie[0]+r[0]*a,Ie[1]+r[2]*a];e.paint.poly(Qi(.32,.32).map(([e,t])=>[o[0]+i[0]*e*-1,Re-.55+t,o[1]+i[2]*e*-1]).concat([[o[0]+i[0]*.32,Re-2,o[1]+i[2]*.32],[o[0]-i[0]*.32,Re-2,o[1]-i[2]*.32]]),void 0,{normal:r,color:u});let s=Math.PI/4*t;O(e.paint,Ie[0]+Math.cos(s)*3.3,Ie[1]+Math.sin(s)*3.3,.17,Re-2.4,Re,4,c,Math.PI/4,!1)}j(e.paint,Ie[0],Ie[1],[[3.5,Re+.35],[3.5,Re+.6],[3.3,Re+1.4],[2.85,Re+2.4],[2.1,Re+3.3],[1.2,Re+3.9],[.55,Re+4.2]],16,d),O(e.paint,Ie[0],Ie[1],.55,Re+4.2,Re+5,8,s,Math.PI/8,!1),j(e.paint,Ie[0],Ie[1],[[0,Re+5],[.7,Re+5],[.6,Re+5.25],[.3,Re+5.5],[.1,Re+5.7],[0,Re+5.95]],8,d,Math.PI/8);let ze=ne(E,1)[F(75.3,-138.5)];return O(e.paint,ze[0],ze[1],1.9,i+19,i+r.cornice+2,8,s,Math.PI/8,!1),Na(e,ze,i,o),j(e.paint,ze[0],ze[1],zr.map(([e,t])=>[e,i+r.cornice+t]),8,d,Math.PI/8),{features:re,attic:xe,corners:{west:Ie,ne:ze},bayGables:we,oriels:ke,reliefW46:Ae,stacks:_e,splays:Fe,towerStacks:[]}}var La={faces:{band:[2.5,3.2],chroma:.62,south:[.78,.79,.86],west:[1.06,.99,.9],calm:.55,ref:.2},turret:{r:2.6,course:.62,joint:.78,fade:[3,5],sky:[.06,.073,.09],sash:[.62,.58,.5],bar:.05,lead:[.82,.8,.76]}};function Ra(e,t,n){let r=La.faces,i=La.turret,a=e=>e.toFixed(4),o=e=>`vec3(${e.map(e=>e.toFixed(5)).join(`,`)})`,[s,c]=n.edges,l=e=>`dot(jW.xz-vec2(${a(e.a[0])},${a(e.a[1])}),vec2(${a(e.n[0])},${a(e.n[1])}))`,u=e=>{let t=`dot(jW.xz-vec2(${a(e.a[0])},${a(e.a[1])}),vec2(${a(e.along[0])},${a(e.along[1])}))`;return`step(-1.0,${t})*step(${t},${a(e.len+1)})*step(${a(-r.band[1])},${l(e)})*step(${l(e)},${a(r.band[0])})`},d=e=>`(1.0-step(0.003,length(vColor.rgb-${o(e)})))`,f=Ma.windows.map(([e,t,n,r])=>`
   jO = max(jO,step(${a(e-.05)},jH)*step(jH,${a(t+.05)})*vec4(${a(e)},${a(t)},${a(n)},${r?`1.0`:`0.0`}));`).join(``);return`
// balmoral-stone-36-begin
#if NUM_HEMI_LIGHTS > 0
${t===`paint`?`#ifdef USE_COLOR
`:``} {
  float jSun = smoothstep(0.3,0.45,dot(hemisphereLights[0].skyColor,vec3(0.2126,0.7152,0.0722)));
  float jDay = jSun*(${e});
  vec3 jW = cameraPosition - vViewPosition*mat3(viewMatrix);
  float jH = jW.y-${a(n.P)};
  // wave 36 (BALMORAL_W36.faces): the Mound's return and front one stone at the corner, the return's stripes calmer
  // each point to the nearer front, so the corner is the one seam
  float jNear = step(abs(${l(c)}),abs(${l(s)}));
  float jS = ${u(c)}*jNear*step(0.0,jH)*jDay;
  float jWf = ${u(s)}*(1.0-jNear)*step(0.0,jH)*jDay;
  vec3 jC = diffuseColor.rgb;
  float jL = max(dot(jC,vec3(0.2126,0.7152,0.0722)),0.0001);
  float jStone = 1.0-smoothstep(${a(r.chroma)},${a(r.chroma+.08)},jC.b/max(jC.r,0.0001));
  jC *= mix(vec3(1.0),pow(vec3(${a(r.ref)}/jL),vec3(${a(r.calm)})),jS);
  jC *= mix(mix(vec3(1.0),${o(r.west)},jWf),${o(r.south)},jS);
  diffuseColor.rgb = mix(diffuseColor.rgb,jC,jStone*max(jS,jWf));${t===`paint`?`
  // wave 36 (BALMORAL_W36.turret): the North Bridge corner turret coursed, glazed and capped in dark lead
  vec2 jR = jW.xz-vec2(${a(n.ne[0])},${a(n.ne[1])});
  // by place alone: the turret's lead and panes are not the hotel's stone (vPaintStone)
  float jT = step(length(jR),${a(i.r)})*step(18.0,jH)*jSun;
  if (jT > 0.0) {
   vec3 jN = normalize((vec4(vNormal,0.0)*viewMatrix).xyz);
   float jSide = 1.0-smoothstep(0.3,0.5,abs(jN.y));
   float jShaft = jSide*step(jH,${a(n.cornice+2)});
   float jCo = jH/${a(i.course)};
   float jFw = max(fwidth(jCo),0.0001);
   float jJt = (1.0-smoothstep(0.08,0.2,fract(jCo)))*(1.0-smoothstep(${a(1/i.fade[1])},${a(1/i.fade[0])},jFw));
   diffuseColor.rgb *= mix(1.0,${a(i.joint)},jJt*jShaft*jStone);
   // the panes: glass behind a sash, a centre bar and a transom (the window on this face, centred on it)
   float jPane = ${d(n.pane)}*jShaft;
   vec2 jF = normalize(jN.xz+vec2(0.00001,0.0));
   float jU = dot(jR,vec2(-jF.y,jF.x));
   vec4 jO = vec4(0.0);${f}
   float jPu = max(fwidth(jU),0.001);
   float jPy = max(fwidth(jH),0.001);
   float jSpring = jO.y-jO.z*jO.w;
   float jEdge = min(jO.z-abs(jU),min(jH-jO.x,mix(jO.y-jH,jO.z-length(vec2(jU,max(jH-jSpring,0.0))),jO.w)));
   float jBar = max(clamp(0.5-(abs(jU)-${a(i.bar)})/jPu,0.0,1.0),clamp(0.5-(abs(jH-mix(jO.x+0.6*(jO.y-jO.x),jSpring,jO.w))-${a(i.bar)})/jPy,0.0,1.0));
   float jSash = max(jBar,clamp(0.5-(jEdge-0.08)/max(jPu,jPy),0.0,1.0))*step(0.01,jO.z);
   diffuseColor.rgb = mix(diffuseColor.rgb,${o(i.sash)},jPane*jSash);
   totalEmissiveRadiance += ${o(i.sky)}*jPane*(1.0-jSash)*step(0.01,jO.z);
   // the cap's lead a neutral dark lead, its sheen the same grey
   float jLead = ${d(n.lead)}*step(${a(n.cornice+1)},jH);
   diffuseColor.rgb = mix(diffuseColor.rgb,dot(diffuseColor.rgb,vec3(0.2126,0.7152,0.0722))*${o(i.lead)}*1.25,jLead);
   totalEmissiveRadiance = mix(totalEmissiveRadiance,dot(totalEmissiveRadiance,vec3(0.2126,0.7152,0.0722))*${o(i.lead)}*1.25,jLead);
  }`:``}
 }
${t===`paint`?`#endif
`:``}#endif
// balmoral-stone-36-end`}var za={dome:[1.08,.75,.57]},Ba={chroma:.62,street:{k:1.3,tint:[1,1,.92],gain:1.06},stage:{r:10.5,from:[40.6,41],to:[50.2,50.8],dim:.8,k:1.2}},U=e=>e.toFixed(4),Va=e=>`vec3(${e.map(e=>e.toFixed(5)).join(`,`)})`;function Ha(e,t,n){let r=Ba,i=r.stage;return`
// balmoral-stone-38-begin
#if NUM_HEMI_LIGHTS > 0
${t===`paint`?`#ifdef USE_COLOR`:`#ifdef USE_MAP`}
 {
  float xSun = smoothstep(0.3,0.45,dot(hemisphereLights[0].skyColor,vec3(0.2126,0.7152,0.0722)));
  float xDay = xSun*(${e});
  vec3 xN = normalize((vec4(vNormal,0.0)*viewMatrix).xyz);
  vec3 xW = cameraPosition - vViewPosition*mat3(viewMatrix);
  float xH = xW.y-${U(n.P)};
  // the street fronts look north and east (as BALMORAL_W34 parts the faces)
  float xStreet = max(smoothstep(0.45,0.8,-xN.z),smoothstep(0.45,0.8,xN.x))*(1.0-smoothstep(0.02,0.1,-xN.y));
  float xStage = (1.0-step(${U(i.r)},length(xW.xz-vec2(${U(n.tower[0])},${U(n.tower[1])}))))*smoothstep(${U(i.from[0])},${U(i.from[1])},xH)*(1.0-smoothstep(${U(i.to[0])},${U(i.to[1])},xH));
  vec3 xC = diffuseColor.rgb;
  float xL = max(dot(xC,vec3(0.2126,0.7152,0.0722)),0.0001);
  float xStone = 1.0-smoothstep(${U(r.chroma)},${U(r.chroma+.08)},xC.b/max(xC.r,0.0001));
  // wave 38 (BALMORAL_W38.street): the street fronts the Mound's sandstone in hue and saturation
  vec3 xS = (xL+(xC-xL)*${U(r.street.k)})*${Va(r.street.tint)}*${U(r.street.gain)};
  // wave 38 (BALMORAL_W38.stage): the clock stage no paler than the body
  vec3 xT = (xL+(xC-xL)*${U(i.k)})*${U(i.dim)};
  xC = mix(mix(xC,xS,xStreet),xT,xStage);
  diffuseColor.rgb = mix(diffuseColor.rgb,max(xC,vec3(0.0)),xStone*xDay);
 }
#endif
#endif
// balmoral-stone-38-end`}var Ua={stage:{from:[40.7,41],to:[50,50.6],knee:.12,slope:.35,foot:.68,top:.5,span:9,k:1.12},shaft:{from:[25.4,26.4],foot:1,top:.8,span:12,tint:[1.05,.9,.76]},slate:{fill:[.0055,.0068,.0095],up:.6},stack:{gain:.08,reach:2.6,tone:[1,.72,.45]}};function Wa(e,t){let n=Ua,r=n.stage,i=n.shaft,a=e=>`(1.0-step(0.003,length(vColor.rgb-${Va(e)})))`,o=e===`paint`&&t.colours?`
 if (trimZone > 0.0) {
  // the mansard's slate a cool sky sheen, more where it faces up, so it stands off the sky
  float mSlate = ${a(t.colours.slate)}*step(${U(t.cornice??25.5)},trimHeight)*uStationLampLevel;
  float mUp = mix(${U(1-n.slate.up)},1.0,clamp(normalize(vStationLampNormal).y*2.0,0.0,1.0));
  totalEmissiveRadiance += ${Va(n.slate.fill)}*mUp*mSlate;
  // the unlit stack shafts (balmoral-night-26's selection) a warm flood from their foot
  float mStack = step(${U((t.mansard??31.9)-1.05)},trimHeight)*step(0.00001,length(vBalmoralTrimUv))*${a(t.colours.stone)}*(1.0-step(0.5,vPaintStone.y))*(1.0-mTower)*uStationLampLevel;
  totalEmissiveRadiance += vColor.rgb*${Va(n.stack.tone)}*${U(n.stack.gain)}*exp(-max(0.0,trimHeight-${U((t.mansard??31.9)-1.05)})/${U(n.stack.reach)})*mStack;
 }`:``;return`
// balmoral-night-38-begin
{
 float mH = ${t.height};
 float mTower = ${t.zone};
 float mZ = uStationLampLevel*mTower;
 vec3 mO = reflectedLight.directDiffuse+reflectedLight.indirectDiffuse+totalEmissiveRadiance;
 float mL = max(dot(mO,vec3(0.2126,0.7152,0.0722)),0.00001);
 // the clock stage: the excess over the knee eased, then a flood graded up from the gallery, a little warmer
 float mStage = smoothstep(${U(r.from[0])},${U(r.from[1])},mH)*(1.0-smoothstep(${U(r.to[0])},${U(r.to[1])},mH))*mZ;
 vec3 mS = mO*((min(mL,${U(r.knee)})+max(mL-${U(r.knee)},0.0)*${U(r.slope)})/mL)*mix(${U(r.foot)},${U(r.top)},clamp((mH-${U(r.from[1])})/${U(r.span)},0.0,1.0));
 float mSL = dot(mS,vec3(0.2126,0.7152,0.0722));
 mS = max(vec3(mSL)+(mS-vec3(mSL))*${U(r.k)},vec3(0.0));
 // the shaft (the tower's own walls; not the paint's trim beside it): a flood graded up from its foot, warmer, toward the body
 float mShaft = ${e===`tower`?`smoothstep(${U(i.from[0])},${U(i.from[1])},mH)*(1.0-smoothstep(${U(r.from[0])},${U(r.from[1])},mH))*mZ`:`0.0`};
 vec3 mT = mO*${Va(i.tint)}*(mL/max(dot(mO*${Va(i.tint)},vec3(0.2126,0.7152,0.0722)),0.00001))*mix(${U(i.foot)},${U(i.top)},clamp((mH-${U(i.from[1])})/${U(i.span)},0.0,1.0));
 totalEmissiveRadiance += mix(mix(mO,mS,mStage),mT,mShaft)-mO;${o}
}
// balmoral-night-38-end`}var Ga={ceiling:[2.25,2.32,2.48,2.55],ceilingGain:1,floor:[1.5,2],floorGain:.95,wall:.32,stand:.12,wide:[.32,.55],tall:[1.5,2.2],cool:.35,coolTint:[.82,.95,1.25],dim:1};function Ka(){let e=Ga,t=t=>`
   {
    float qC${t} = (fract(qR*${(7.31+t*3.17).toFixed(2)})-0.5)*2.2;
    float qWd${t} = mix(${U(e.wide[0])},${U(e.wide[1])},fract(qR*${(13.7+t*5.3).toFixed(2)}))*0.5;
    float qTl${t} = mix(${U(e.tall[0])},${U(e.tall[1])},fract(qR*${(19.1+t*2.9).toFixed(2)}));
    qSt38 = max(qSt38,clamp(0.5-(abs(qU-qC${t})-qWd${t})/qPu,0.0,1.0)*clamp(0.5-(qY-qTl${t})/qPy,0.0,1.0));
   }`;return`
   // wave 38 (BALMORAL_SHOP_38): the shop's interior behind the glass
   float qSt38 = 0.0;${t(0)}${t(1)}
   float qCe38 = smoothstep(${U(e.ceiling[0])},${U(e.ceiling[1])},qY)*(1.0-smoothstep(${U(e.ceiling[2])},${U(e.ceiling[3])},qY));
   float qFl38 = 1.0-smoothstep(${U(e.floor[0])},${U(e.floor[1])},qY);
   vec3 qInt = vec3(${U(e.dim)}*mix(${U(e.wall)},1.0,max(qCe38*${U(e.ceilingGain)},qFl38*${U(e.floorGain)}))*mix(1.0,${U(e.stand)},qSt38));
   qInt *= mix(vec3(1.0),${Va(e.coolTint)},step(1.0-${U(e.cool)},fract(qR*3.7)));`}var qa={pilaster:.22,door:.5,reveal:.12,kick:1,stile:.07,mullion:.07,bar:.06,riser:1.85,side:.78,transom:[2.65,2.85],split:.62,px:.1,panel:{inset:[.18,.15],gap:.03,border:2.2,dark:.45},console:{width:.26},paint:[[.028,.08,.05],[.13,.035,.03],[.03,.05,.11],[.055,.055,.058],[.02,.075,.08]],stall:.8,frame:.55,revealColour:[.012,.01,.009],night:{warm:[1,.75,.5],hue:.2,fascia:.02,panel:.045,trough:[.5,1.35],glass:1.15,level:[.82,1.22],door:.55,cream:[.753,.61,.376],creamShare:.5}},W=e=>e.toFixed(4),Ja=e=>`vec3(${e.map(e=>e.toFixed(5)).join(`,`)})`,Ya=`vec3(0.2126,0.7152,0.0722)`,Xa=(e,t,n,r)=>`clamp(0.5-((${t})-(${e}))/${r},0.0,1.0)*clamp(0.5-((${e})-(${n}))/${r},0.0,1.0)`,Za=(e,t,n)=>`clamp(0.5-((${t})-(${e}))/${n},0.0,1.0)`;function Qa(e){let t=qa,n=eo.shop,r=t.night,i=t.paint,a=n.half,o=i.map((e,t)=>t?`mix(sP,${Ja(e)},step(${W(t/i.length)},sK))`:Ja(e)),s=(t.door+t.reveal+a-t.pilaster)/2,c=t.mullion,l=n.fascia[0]+t.panel.inset[0],u=n.fascia[1]-t.panel.inset[1];return`
   // wave 51 (BALMORAL_W51_SHOP): each shop framed in its own paint, a recessed door bay, a sign panel and consoles
   float sPu = min(qPu,${W(t.px)});
   float sPy = min(qPy,${W(t.px)});
   // shop37's own masks again with the held pixel sizes (its fascia faded part-way on those triangles, letting the stone's flood through)
   qIn = clamp(0.5-(qA-${W(a)})/sPu,0.0,1.0);
   qGl = qIn*${Xa(`qY`,W(n.glass[0]),W(n.glass[1]),`sPy`)};
   qSt = qIn*clamp(0.5-(qY-${W(n.glass[0])})/sPy,0.0,1.0);
   qHd = qIn*step(${W(n.glass[1])},qY)*step(qY,${W(n.fascia[0])});
   qFa = qIn*${Xa(`qY`,W(n.fascia[0]),W(n.fascia[1]),`sPy`)};
   qMo = qIn*step(${W(n.moulding[0])},qY);
   qCol = mix(diffuseColor.rgb,${Ja(n.stall)},max(max(qSt,qHd),qGl));
   qCol = mix(qCol,qPaint,qFa);
   qCol = mix(qCol,${Ja(n.dress)},qMo);
   float sK = fract(qR*7.13+0.37);
   vec3 sP = ${o[0]};${o.slice(1).map(e=>`\n   sP = ${e};`).join(``)}
   // the layout by the bay: 0 the door central, 1 and 2 the door at one side
   float sLay = floor(vMapUv.x)+1.0;
   sLay -= 3.0*floor(sLay/3.0+0.001);
   float sSide = step(0.5,sLay)*(step(1.5,sLay)*2.0-1.0);
   float sUd = abs(qU-sSide*${W(t.side)});
   float sV = -qU*sSide;
   float sTr = mix(${W(t.transom[0])},${W(t.transom[1])},step(0.5,sLay));
   float sPil = qIn*${Za(`qA`,W(a-t.pilaster),`sPu`)}*step(qY,${W(n.glass[1])});
   float sCon = qIn*${Za(`qA`,W(a-t.console.width),`sPu`)}*step(${W(n.glass[1])},qY);
   float sMul = qGl*mix(${Xa(`qA`,W(s-c),W(s+c),`sPu`)},${Xa(`sV`,W(t.split-c),W(t.split+c),`sPu`)},step(0.5,sLay));
   float sBar = qGl*${Xa(`qY`,`sTr-`+W(t.bar),`sTr+`+W(t.bar),`sPy`)};
   float sWay = qIn*${Xa(`sUd`,`-1.0`,W(t.door+t.reveal),`sPu`)}*step(qY,${W(n.glass[1])});
   float sRev = sWay*${Za(`sUd`,W(t.door),`sPu`)};
   float sLeaf = sWay*(1.0-sRev)*${Za(`sTr`,`qY`,`sPy`)};
   float sDoorFr = sLeaf*max(max(${Za(`sUd`,W(t.door-t.stile),`sPu`)},${Za(W(t.kick),`qY`,`sPy`)}),${Za(`qY`,`sTr-`+W(t.stile),`sPy`)});
   float sDoorGl = sLeaf*(1.0-sDoorFr);
   float sRis = qGl*(1.0-sWay)*${Za(W(t.riser),`qY`,`sPy`)};
   float sPan = qFa*(1.0-${Za(`qA`,W(a-t.console.width-t.panel.gap),`sPu`)})*${Xa(`qY`,W(l),W(u),`sPy`)};
   qCol = mix(qCol,sP*${W(t.stall)},max(max(qSt,sRis),qHd)*(1.0-sWay));
   qCol = mix(qCol,sP,max(sPil,max(sMul,sBar)));
   qCol = mix(qCol,sP*mix(${W(t.panel.border)},${W(t.panel.dark)},sPan),qFa);
   qCol = mix(qCol,${Ja(t.revealColour)},sRev);
   qCol = mix(qCol,sP*${W(t.frame)},sDoorFr);
   qCol = mix(qCol,${Ja(n.dress)},sCon);
   qMu = clamp(max(max(max(sMul,sBar),sRis),max(sPil,sWay*(1.0-sDoorGl)))*qIn,0.0,1.0);${e===`night`?`
   // after dark: the fascia a dark board in the lamps' warm light, a little of its paint's hue; its sign panel lit from a trough at its
   // head in its own day paint's colour (pass 4, the p2 HOLD: a cream sign body read as the floodlit stone); the consoles keep the
   // stone's flood
   vec3 sWarm = ${Ja(r.warm.map(e=>e/(.2126*r.warm[0]+.7152*r.warm[1]+.0722*r.warm[2])))};
   vec3 sHue = sP/max(dot(sP,${Ya}),0.0001);
   float sTrough = mix(${W(r.trough[0])},${W(r.trough[1])},smoothstep(${W(l)},${W(u)},qY));
   qPaint = mix(mix(sWarm,sHue*sWarm/max(dot(sHue*sWarm,${Ya}),0.0001),${W(r.hue)})*${W(r.fascia)},sHue*${W(r.panel)}*sTrough,sPan)/${W(ro.fascia)};
   qFa *= 1.0-sCon; qHd *= 1.0-sCon;
   // pass 3c (sf4: shop 1's panel still mottled, x 366-412 y 667-680, the lamps' light on its paint differing triangle by triangle on
   // that face): after dark the panel's paint takes no light, so the sign is its trough light alone
   qCol = mix(qCol,vec3(0.0),sPan);`:``}`}function $a(e){let t=qa,n=t.night,r=eo.shop,i=ro,a=i.room,o=e=>e.map(t=>t/(.2126*e[0]+.7152*e[1]+.0722*e[2]));return e===`day`?`
   // wave 51 (BALMORAL_W51_SHOP): the glass graded over the glazing above the stallriser, the sky in the lights over this shop's
   // transom; the door's glass set back
   float sUp = clamp((qY-${W(t.riser)})/${W(r.glass[1]-t.riser)},0.0,1.0);
   qGlass = mix(${Ja(r.shopLight)}*(0.7+0.6*qR),${Ja(r.sky)}*(0.8+0.3*fract(qR*7.0)),max(smoothstep(0.35,0.9,sUp),step(sTr,qY)));
   qGlass *= mix(1.0,${W(n.door)},sDoorGl);`:`
   // wave 51 (BALMORAL_W51_SHOP): the display lit warm, as the hotel's rooms, each shop its own warmth and level; the transom lights
   // dimmed over this shop's own bar (not wave 37's); the door's glass set back
   qGlass *= mix(1.0,${W(i.transom)},step(sTr,qY))/mix(1.0,${W(i.transom)},step(${W(r.transom)},qY));
   qGlass = dot(qGlass,${Ya})*mix(${Ja(o(a))},${Ja(o(n.cream))},fract(floor(vMapUv.x)*0.382+0.1)*${W(n.creamShare)})*${W(n.glass)}*mix(${W(n.level[0])},${W(n.level[1])},fract(floor(vMapUv.x)*0.618+0.3));
   qGlass *= mix(1.0,${W(n.door)},sDoorGl);`}var eo={chroma:.62,street:{lift:1.55,knee:[.16,.42],tint:[1.03,1,.95]},mound:{front:1.1,ret:.88,red:[1.03,.99,.97]},shop:{reach:22,half:1.62,glass:[.62,3.15],fascia:[3.3,4.05],moulding:[4.05,4.4],dress:[.3,.255,.2],stall:[.035,.03,.028],paint:[[.025,.05,.035],[.03,.03,.034],[.07,.02,.018],[.02,.03,.06]],mullion:.05,transom:2.55,sky:[.1,.12,.145],shopLight:[.1,.075,.045]},cap:{seams:24,seam:.62,fade:[2,4],foot:.7,dark:.82}};function to(e,t,n){let r=eo;r.shop;let i=r.cap,a=e=>e.toFixed(4),o=e=>`vec3(${e.map(e=>e.toFixed(5)).join(`,`)})`;return n.tile,`
// balmoral-stone-37-begin
#if NUM_HEMI_LIGHTS > 0
${t===`paint`?`#ifdef USE_COLOR
`:`#ifdef USE_MAP
`} {
  float qSun = smoothstep(0.3,0.45,dot(hemisphereLights[0].skyColor,vec3(0.2126,0.7152,0.0722)));
  float qDay = qSun*(${e});
  vec3 qN = normalize((vec4(vNormal,0.0)*viewMatrix).xyz);
  vec3 qW = cameraPosition - vViewPosition*mat3(viewMatrix);
  float qH = qW.y-${a(n.P)};
  // the faces as BALMORAL_W34 parts them: the street fronts look north and east, the Mound's west and south
  float qStreet = max(smoothstep(0.45,0.8,-qN.z),smoothstep(0.45,0.8,qN.x))*(1.0-smoothstep(0.02,0.1,-qN.y));
  float qWest = smoothstep(0.45,0.8,-qN.x)*(1.0-smoothstep(0.02,0.1,-qN.y));
  float qSouth = smoothstep(0.45,0.8,qN.z)*(1.0-smoothstep(0.02,0.1,-qN.y));
  vec3 qC = diffuseColor.rgb;
  float qL = max(dot(qC,vec3(0.2126,0.7152,0.0722)),0.0001);
  float qStone = 1.0-smoothstep(${a(r.chroma)},${a(r.chroma+.08)},qC.b/max(qC.r,0.0001));
  // wave 37 (BALMORAL_W37.street): the street fronts' midtones lifted to the Mound's sandstone, the highlights kept
  vec3 qS = qC*mix(${a(r.street.lift)},1.0,smoothstep(${a(r.street.knee[0])},${a(r.street.knee[1])},qL))*${o(r.street.tint)};
  // wave 37 (BALMORAL_W37.mound): the Mound's front and return one ochre at the corner
  vec3 qM = qL+(qC-qL)*mix(1.0,mix(${a(r.mound.front)},${a(r.mound.ret)},qSouth),max(qWest,qSouth));
  qM *= mix(vec3(1.0),${o(r.mound.red)},qWest*(1.0-qSouth));
  qC = mix(qM,qS,qStreet);
  diffuseColor.rgb = mix(diffuseColor.rgb,qC,qStone*qDay);${t===`facade`?`
${no(n,`day`)}`:``}${t===`paint`?`
  // wave 37 (BALMORAL_W37.cap): the corner turret's cap in standing seams of dark lead, darker toward its foot
  vec2 qR = qW.xz-vec2(${a(n.ne[0])},${a(n.ne[1])});
  float qLead = (1.0-step(0.003,length(vColor.rgb-${o(n.lead)})))*step(length(qR),2.6)*step(${a(n.tile.cornice+1)},qH);
  if (qLead*qSun > 0.0) {
   float qAng = atan(qR.y,qR.x)*${a(i.seams/(2*Math.PI))};
   float qFw = max(fwidth(qAng),0.0001);
   float qSeam = (1.0-smoothstep(0.08,0.2,min(fract(qAng),1.0-fract(qAng))))*(1.0-smoothstep(${a(1/i.fade[1])},${a(1/i.fade[0])},qFw));
   float qUp = clamp((qH-${a(n.tile.cornice+2)})/6.0,0.0,1.0);
   float qK = ${a(i.dark)}*mix(${a(i.foot)},1.0,qUp)*mix(1.0,${a(i.seam)},qSeam);
   diffuseColor.rgb *= mix(1.0,qK,qSun);
   totalEmissiveRadiance *= mix(1.0,qK,qSun);
  }`:``}
 }
#endif
#endif
// balmoral-stone-37-end`}function no(e,t){let n=eo.shop,r=ro,i=e.tile,a=e=>e.toFixed(4),o=e=>`vec3(${e.map(e=>e.toFixed(5)).join(`,`)})`,s=t===`day`?`qDay`:`uStationLampLevel`;return`${t===`night`?`
// balmoral-shop-37-night-begin
 {
  vec3 qN = normalize((vec4(vNormal,0.0)*viewMatrix).xyz);`:``}
  // wave 37 (BALMORAL_W37.shop): shopfronts in the Princes Street front's ground storey by the North Bridge corner
  float qY = vMapUv.y*${a(i.below+i.cornice)}-${a(i.below)};
  float qU = (fract(vMapUv.x)-0.5)*${a(i.bay)};
  float qPu = max(fwidth(vMapUv.x)*${a(i.bay)},0.001);
  float qPy = max(fwidth(vMapUv.y)*${a(i.below+i.cornice)},0.001);
  float qBay = floor(vMapUv.x);
  float qShop = (1.0-smoothstep(0.5,0.7,abs(qN.y)))*min(1.0,0.0${(e.shops??[]).map(e=>`+step(abs(qBay-${e.toFixed(1)}),0.25)`).join(``)})*step(0.0,qY)*step(qY,${a(n.moulding[1])})*${s};
  if (qShop > 0.0) {
   float qA = abs(qU);
   float qIn = clamp(0.5-(qA-${a(n.half)})/qPu,0.0,1.0);
   float qGl = qIn*clamp(0.5-(${a(n.glass[0])}-qY)/qPy,0.0,1.0)*clamp(0.5-(qY-${a(n.glass[1])})/qPy,0.0,1.0);
   float qSt = qIn*clamp(0.5-(qY-${a(n.glass[0])})/qPy,0.0,1.0);
   float qHd = qIn*step(${a(n.glass[1])},qY)*step(qY,${a(n.fascia[0])});
   float qFa = qIn*clamp(0.5-(${a(n.fascia[0])}-qY)/qPy,0.0,1.0)*clamp(0.5-(qY-${a(n.fascia[1])})/qPy,0.0,1.0);
   float qMo = qIn*step(${a(n.moulding[0])},qY);
   float qMu = max(clamp(0.5-(abs(qA-${a(n.half/3)})-${a(n.mullion)})/qPu,0.0,1.0),clamp(0.5-(abs(qY-${a(n.transom)})-${a(n.mullion)})/qPy,0.0,1.0))*qGl;
   float qId = qBay;
   float qR = fract(sin(qId*12.9898+3.1)*43758.55);
   vec3 qPaint = mix(mix(${o(n.paint[0])},${o(n.paint[1])},step(0.3,qR)),mix(${o(n.paint[2])},${o(n.paint[3])},step(0.8,qR)),step(0.55,qR));
   vec3 qCol = mix(diffuseColor.rgb,${o(n.stall)},max(max(qSt,qHd),qGl*(1.0-qMu)));
   qCol = mix(qCol,${o(n.stall)},qMu);
   qCol = mix(qCol,qPaint,qFa);
   qCol = mix(qCol,${o(n.dress)},qMo);
${Qa(t)}
   diffuseColor.rgb = mix(diffuseColor.rgb,qCol,qShop);
${t===`day`?`
   // the glass: the street's sky in its upper lights and over the top of the display, a lit interior low down
   float qUp = clamp((qY-${a(n.glass[0])})/${a(n.glass[1]-n.glass[0])},0.0,1.0);
   vec3 qGlass = mix(${o(n.shopLight)}*(0.7+0.6*qR),${o(n.sky)}*(0.8+0.3*fract(qR*7.0)),max(smoothstep(0.35,0.9,qUp),step(${a(n.transom)},qY)));
${$a(`day`)}
   totalEmissiveRadiance = mix(totalEmissiveRadiance,qGlass,qGl*(1.0-qMu)*qShop);
   totalEmissiveRadiance *= 1.0-max(max(max(qSt,qHd),max(qFa,qMo)),qMu)*qShop;
  }`:`
   // after dark: the shops lit within, brightest low in the display, their signs lit; the frames and stallrisers dark
   float qUp = clamp((qY-${a(n.glass[0])})/${a(n.glass[1]-n.glass[0])},0.0,1.0);
   vec3 qGlass = ${o(r.shop)}*(0.7+0.6*qR)*mix(1.0,${a(r.transom)},max(smoothstep(0.5,1.0,qUp),step(${a(n.transom)},qY)));
${Ka()}
   qGlass *= qInt;
${$a(`night`)}
   totalEmissiveRadiance *= 1.0-max(max(qSt,qHd),max(max(qFa,qMu),qGl))*qShop;
   totalEmissiveRadiance += (qGlass*qGl*(1.0-qMu)+qPaint*${a(r.fascia)}*qFa)*qShop;
  }
 }
// balmoral-shop-37-night-end`}`}var ro={code:[.02,.48],share:.55,room:[.42,.3,.14],cool:[.34,.3,.22],dim:.55,shop:[.3,.2,.09],transom:.6,fascia:1,cap:[.5,.47,.43]};function io(e,t,n,r,i,a,o){let s=ro.code,c=0,l=-1;for(let u=r;u<i;u++){if(!(Math.abs(n[3*u]-a[0])+Math.abs(n[3*u+1]-a[1])+Math.abs(n[3*u+2]-a[2])<.003&&t[3*u+1]>o&&e[2*u+1]===0)){l=-1;continue}(l<0||Math.hypot(t[3*u]-t[3*l],t[3*u+2]-t[3*l+2])>2.5)&&(l=u,c++);let r=Math.sin(c*12.9898+78.233)*43758.5453;e[2*u+1]=s[0]+(s[1]-s[0])*(r-Math.floor(r))}return c}function ao(e,t){let n=ro,r=e=>`vec3(${e.map(e=>e.toFixed(5)).join(`,`)})`;return`
// balmoral-night-37-begin
if (trimZone > 0.0 && abs(vPaintStone.x) < 0.001 && vPaintStone.y > ${n.code[0].toFixed(3)} && vPaintStone.y < 0.5 && length(vColor.rgb-${r(e)}) < 0.003) {
  float n37K = fract(vPaintStone.y*53.17);
  float n37On = step(n37K,${n.share.toFixed(3)})*uStationLampLevel;
  vec3 n37Room = mix(${r(n.room)},${r(n.cool)},step(0.8,fract(vPaintStone.y*91.7)))*mix(${n.dim.toFixed(3)},1.0,fract(vPaintStone.y*17.3));
  totalEmissiveRadiance = max(totalEmissiveRadiance,n37Room*n37On);
}${t?`
// the corner turret's cap the day's dark lead after dark too (BALMORAL_NIGHT_37.cap): neutral, under the stone, not the night's blue-grey
if (trimZone > 0.0 && trimHeight > ${t.from.toFixed(2)} && length(vStationLampWorld.xz-vec2(${t.ne[0].toFixed(3)},${t.ne[1].toFixed(3)})) < 2.6 && length(vColor.rgb-${r(t.colour)}) < 0.003) {
  vec3 n37Cap = ${r(n.cap)}*uStationLampLevel+vec3(1.0-uStationLampLevel);
  totalEmissiveRadiance = mix(totalEmissiveRadiance,dot(totalEmissiveRadiance,vec3(0.2126,0.7152,0.0722))*n37Cap,uStationLampLevel);
  diffuseColor.rgb = mix(diffuseColor.rgb,dot(diffuseColor.rgb,vec3(0.2126,0.7152,0.0722))*n37Cap,uStationLampLevel);
}`:``}
// balmoral-night-37-end`}function oo(e,t,n){let r=new Map,i=e.positions,a=e.uvs;for(let o=0;o<e.indices.length;o+=3){let s=[e.indices[o],e.indices[o+1],e.indices[o+2]];if(s.some(t=>e.normals[3*t+2]>-.6)||Math.min(...s.map(e=>i[3*e+1]))-t>4.5||Math.max(...s.map(e=>i[3*e+1]))-t<0)continue;let c=[...s].sort((e,t)=>a[2*e]-a[2*t]),l=c[0],u=c[2],d=a[2*u]-a[2*l];if(d<1e-6)continue;let f=e=>{let t=(e-a[2*l])/d;return Math.hypot(i[3*l]+t*(i[3*u]-i[3*l])-n[0],i[3*l+2]+t*(i[3*u+2]-i[3*l+2])-n[1])};for(let e=Math.floor(a[2*l]);e<a[2*u];e++)r.set(e,Math.max(r.get(e)??0,f(Math.max(e,a[2*l])),f(Math.min(e+1,a[2*u]))))}let o=[...r].filter(([,e])=>e<=eo.shop.reach).map(([e])=>e).sort((e,t)=>e-t),s=[],c=[];for(let e of o)c=c.length&&e===c.at(-1)+1?[...c,e]:[e],c.length>s.length&&(s=c);return s}var so={foot:[.0058,.0051,.0047],sheen:[.0155,.0178,.0232],key:[-.34,-.94],side:.5,upright:.55,stages:[[26,31],[31.9,34.4]],upperFrom:.72,stack:{dark:.42,from:.3,to:3.2,top:.42,cap:6},deck:{flat:.95,tone:[.0085,.0098,.0128],at:[55,-126],span:40,vary:.35}},co=e=>e.toFixed(4),lo=e=>`vec3(${e.map(e=>e.toFixed(5)).join(`,`)})`;function uo(e){let t=so,[n,r]=t.stages,i=e=>`(1.0-step(0.003,length(vColor.rgb-${lo(e)})))`;return`
// mansard-night-52-begin
if (trimZone > 0.0 && uStationLampLevel > 0.0) {
  vec3 qO = reflectedLight.directDiffuse+reflectedLight.indirectDiffuse+totalEmissiveRadiance;
  // the slate: a dark foot to a faint cool brow on each stage, more facing up and toward the key, so planes part from the sky and each other
  float qSlate = ${i(e.colours.slate)}*step(${co(e.cornice)},trimHeight);
  vec3 qN = normalize(vStationLampNormal);
  // each stage its own grade from a dark foot to a full brow, so its upper edge stands off the sky (pass 3; was half a brow per stage)
  float qG = mix(smoothstep(${co(n[0])},${co(n[1])},trimHeight),mix(${co(t.upperFrom)},1.0,smoothstep(${co(r[0])},${co(r[1])},trimHeight)),step(${co(r[0])},trimHeight));
  vec2 qXZ = qN.xz/max(length(qN.xz),0.0001);
  float qFace = mix(${co(t.side)},1.0,0.5+0.5*dot(qXZ,vec2(${co(t.key[0])},${co(t.key[1])})));
  float qUp = mix(${co(t.upright)},1.0,clamp(qN.y*2.2,0.0,1.0));
  vec3 qT = ${lo(t.foot)}+${lo(t.sheen)}*qG*qFace*qUp;
  // the flat deck: one plane, so a soft sky grade along the key instead of one value
  // keyed to the GEOMETRIC normal (screen derivatives): the deck's stored normal is tipped like the slopes' (mn3: it took the upper
  // stage's dark foot, (4,6,9) in wv-overview, under the shading-normal gate)
  float qDeck = step(${co(t.deck.flat)},abs(normalize(cross(dFdx(vStationLampWorld),dFdy(vStationLampWorld))).y));
  float qAlong = clamp(0.5+dot(vStationLampWorld.xz-vec2(${co(t.deck.at[0])},${co(t.deck.at[1])}),vec2(${co(t.key[0])},${co(t.key[1])}))/${co(t.deck.span)},0.0,1.0);
  qT = mix(qT,${lo(t.deck.tone)}*(1.0+${co(t.deck.vary)}*(qAlong-0.5)*2.0),qDeck);
  // the stacks' stone grounded: dark where they meet the slate, whole up the shaft
  float qStack = step(${co(e.mansard-1.05)},trimHeight)*step(0.00001,length(vBalmoralTrimUv))*${i(e.colours.stone)}*(1.0-step(1.5,vPaintStone.y));
  float qTop = mix(1.0,${co(t.stack.top)},smoothstep(${co(e.mansard+t.stack.to)},${co(e.mansard+t.stack.cap)},trimHeight));
  float qK = mix(${co(t.stack.dark)},1.0,smoothstep(${co(e.mansard+t.stack.from)},${co(e.mansard+t.stack.to)},trimHeight))*qTop;
  // the copes and pots over the lit band: as dark as the stack's top
  float qCap = step(${co(e.mansard+t.stack.to)},trimHeight)*(step(0.00001,length(vBalmoralTrimUv))*${i(e.colours.cornice)}+${i(e.colours.pot)})*(1.0-step(1.5,vPaintStone.y));
  qStack = max(qStack,min(qCap,1.0));
  // the lit colour handed whole to the emission where either rule holds, so nothing goes below zero
  float qM = max(qSlate,qStack)*uStationLampLevel;
  vec3 qW = mix(qO*qK,qT,qSlate);
  reflectedLight.directDiffuse *= 1.0-qM;
  reflectedLight.indirectDiffuse *= 1.0-qM;
  totalEmissiveRadiance = mix(totalEmissiveRadiance,qW,qM);
}
// mansard-night-52-end`}var fo={bar:.03,mullion:.07,beam:.1,max:600,reach:30,texels:2048,rebake:.003},po={pad:.005},mo={mid:.45,px:2.5,min:.12,fade:[1.5,4],mean:.3,facing:.1},ho=[15657954,11028079],go={passes:2};function _o(e,t,n){let r=new Float32Array(t*t);for(let i=0;i<go.passes;i++){if(n){for(let e=0;e<t;e++)for(let i=0;i<t;i++){let a=e*t+i;r[a]=Math.max(n[a-+(i>0)],n[a],n[a+ +(i<t-1)])}for(let e=0;e<t;e++)for(let i=0;i<t;i++){let a=e*t+i;n[a]=Math.max(r[a-(e>0?t:0)],r[a],r[a+(e<t-1?t:0)])}}for(let n=0;n<t;n++)for(let i=0;i<t;i++){let a=n*t+i;r[a]=(e[a-+(i>0)]+2*e[a]+e[a+ +(i<t-1)])/4}for(let n=0;n<t;n++)for(let i=0;i<t;i++){let a=n*t+i;e[a]=(r[a-(n>0?t:0)]+2*r[a]+r[a+(n<t-1?t:0)])/4}}}var vo={minR:.06,tie:.1,reach:fo.reach,max:fo.max,keep:.2,soft:[.015,.003],lift:2.5,texels:fo.texels,size:64,tMax:64,over:[.05,.35],minLength:.6,cool:[.97,.99,1.04]};function yo(e,t){let n=vo,r=e=>Math.hypot(e[0]-t[0],e[2]-t[1]),i=e=>Math.abs(e[0][0]-e[1][0])<1e-9&&Math.abs(e[0][2]-e[1][2])<1e-9;return e.filter(e=>i(e)||Math.hypot(e[1][0]-e[0][0],e[1][1]-e[0][1],e[1][2]-e[0][2])>=n.minLength).map(e=>({s:e,k:Math.min(r(e[0]),r(e[1]))})).filter(e=>e.k<=n.reach).sort((e,t)=>e.k-t.k).slice(0,n.max).map(e=>e.s)}function bo(e,t,[n,r,i]){let a=vo,o=(e,t)=>e[0]*t[0]+e[1]*t[1]+e[2]*t[2],s=[r[0]-n[0],r[1]-n[1],r[2]-n[2]],c=[e[0]-n[0],e[1]-n[1],e[2]-n[2]],l=o(t,s),u=o(s,s),d=o(t,c),f=o(s,c),p=Math.min(1,Math.max(0,(f-l*d)/Math.max(u-l*l,1e-5))),m=[n[0]+p*s[0]-e[0],n[1]+p*s[1]-e[1],n[2]+p*s[2]-e[2]],h=o(m,t),g=Math.hypot(m[0]-h*t[0],m[1]-h*t[1],m[2]-h*t[2]),_=a.soft[0]+a.soft[1]*Math.max(h,0),v=(e,t,n)=>{let r=Math.min(1,Math.max(0,(n-e)/(t-e)));return r*r*(3-2*r)};return[(1-v(i-_,i+_,g))*v(i,a.lift*i,h),h]}function xo(e,t,n,r){let i=vo,a=i.texels,o=i.size/a,s=n.x-i.size/2,c=n.z-i.size/2,l=r??new Uint8Array(4*a*a),u=new Float32Array(a*a),d=new Float32Array(a*a);if(t[1]>=.08)for(let r of e){let[e,l,f]=r,p=e=>(e[1]-n.y)/t[1],m=[e[0]-t[0]*p(e),e[2]-t[2]*p(e)],h=[l[0]-t[0]*p(l),l[2]-t[2]*p(l)],g=(f+i.soft[0]+i.soft[1]*i.tMax)/t[1],_=Math.max(0,Math.floor((Math.min(m[0],h[0])-g-s)/o)),v=Math.min(a-1,Math.ceil((Math.max(m[0],h[0])+g-s)/o)),y=Math.max(0,Math.floor((Math.min(m[1],h[1])-g-c)/o)),b=Math.min(a-1,Math.ceil((Math.max(m[1],h[1])+g-c)/o));for(let e=y;e<=b;e++)for(let l=_;l<=v;l++){let[f,p]=bo([s+(l+.5)*o,n.y,c+(e+.5)*o],t,r),m=e*a+l;f>.05&&(d[m]=Math.max(d[m],Math.min(i.tMax,Math.max(0,p))),f>u[m]&&(u[m]=f))}}_o(u,a,d);for(let e=0;e<a*a;e++)l[4*e]=Math.round(255*u[e]),l[4*e+1]=u[e]>0?Math.round(255*d[e]/i.tMax):255,l[4*e+2]=0,l[4*e+3]=255;return l}var So=e=>e.toFixed(4);function Co(e=[]){let t=vo,n=mo,r=e.map(e=>{let[t,n,r]=L(e);return` * step(0.002, length(vColor.rgb - vec3(${So(t)}, ${So(n)}, ${So(r)})))`}).join(``);return`// steps-strut-shade-w47-begin
{
 vec3 w47P = cameraPosition - vViewPosition * mat3(viewMatrix);
 vec3 w47L = uW47Sun;
 float w47T = (w47P.y - uW47Rect.w) / max(w47L.y, 0.08);
 vec2 w47UV = (w47P.xz - w47L.xz * w47T - uW47Rect.xy) / uW47Rect.z;
 vec4 w47S = texture2D(uW47Shadow, w47UV);
 float w47In = step(0.0, w47UV.x) * step(w47UV.x, 1.0) * step(0.0, w47UV.y) * step(w47UV.y, 1.0);
 float w47Shade = w47S.r * smoothstep(w47T + ${So(t.over[0])}, w47T + ${So(t.over[1])}, w47S.g * ${So(t.tMax)}) * w47In;
 // steps-edge-w48: on an upright face the map's texels and penumbra stretch along the grazing ray (a soft smudge on the door jamb);
 // there the shade's edge is drawn about STEPS_EDGE_W48.px pixels wide about STEPS_EDGE_W48.mid (waverley-stepsshade-w48.ts)
 float w48Up = 1.0 - abs(dot(normal, normalize((viewMatrix * vec4(0.0, 1.0, 0.0, 0.0)).xyz)));
 float w48W = clamp(${So(n.px)} * fwidth(w47Shade), ${So(n.min)}, 0.5);
 w47Shade = mix(w47Shade, smoothstep(${So(n.mid)} - w48W, ${So(n.mid)} + w48W, w47Shade), w48Up);
 // where a pixel spans several texels (the far timber at a grazing angle) the lattice aliases into speckle: there it fades to its mean
 w47Shade = mix(w47Shade, ${So(n.mean)} * w47In, smoothstep(${So(n.fade[0])}, ${So(n.fade[1])}, length(fwidth(w47UV)) * ${So(t.texels)}));
 // steps-facing-w48: only a face turned to the sun takes the lattice (the w48 p1 scorer: the fascia's underside and north sign face)
 // (pass 4: by the face's own geometric normal: the fascia's underside is drawn with its shading normals turned in, toward the sun)
 vec3 w48Face = normalize(cross(dFdx(vViewPosition), dFdy(vViewPosition)));
 w47Shade *= smoothstep(0.0, ${So(n.facing)}, dot(w48Face, normalize((viewMatrix * vec4(w47L, 0.0)).xyz)));
 w47Shade *= step(0.08, w47L.y)${r} * (1.0 - step(length(w47P.xz - uW47Foot.xy), uW47Foot.z) * step(w47P.y, uW47Foot.w));
 reflectedLight.directDiffuse *= mix(1.0, ${So(t.keep)}, w47Shade);
 reflectedLight.indirectDiffuse *= mix(vec3(1.0), vec3(${t.cool.map(So).join(`, `)}), w47Shade);
}
// steps-strut-shade-w47-end`}function wo(e,t){let n=null,r=0,i=new s;for(let t of e){if(!t.visible)continue;let e=t.intensity*(.2126*t.color.r+.7152*t.color.g+.0722*t.color.b);e>r&&(r=e,n=t)}return n?t.setFromMatrixPosition(n.matrixWorld).sub(i.setFromMatrixPosition(n.target.matrixWorld)).normalize():null}function To(e,t=po.pad){let n=e.filter(e=>Math.abs(e[0][0]-e[1][0])<1e-9&&Math.abs(e[0][2]-e[1][2])<1e-9&&e[1][1]>e[0][1]).sort((e,t)=>e[1][1]-e[0][1]-(t[1][1]-t[0][1]))[0];return n&&n[1][1]-n[0][1]<vo.minLength?[n[0][0],n[0][2],n[2]+t,n[1][1]+t]:null}function Eo(e,t,n,r,i=[],a=null){if(!t.length)return;let o=vo,c=o.texels,l=new Uint8Array(4*c*c),d=new h(l,c,c,u,m);d.magFilter=b,d.minFilter=b,d.generateMipmaps=!1;let f={uW47Shadow:{value:d},uW47Sun:{value:new s(0,-1,0)},uW47Rect:{value:new y(r.x-o.size/2,r.z-o.size/2,o.size,r.y)},uW47Foot:{value:new y(...a??[0,0,0,-1e9])}};e.userData.strutShadeW47={texture:d,uniforms:f,plane:r};let p=e.onBeforeCompile,g=e.customProgramCacheKey.bind(e);e.onBeforeCompile=(t,r)=>{p.call(e,t,r),n()||(Object.assign(t.uniforms,f),t.fragmentShader=t.fragmentShader.replace(`#include <common>`,`#include <common>
uniform sampler2D uW47Shadow;
uniform vec3 uW47Sun;
uniform vec4 uW47Rect;
uniform vec4 uW47Foot;`).replace(`#include <lights_fragment_end>`,`#include <lights_fragment_end>\n${Co([...i,...ho])}`))},e.customProgramCacheKey=()=>g()+(n()?``:`+strut-shade-w47`);let _=[],v=0,x=new s,S=new s(0,0,0),C=e.onBeforeRender;e.onBeforeRender=(i,a,o,s,c,u)=>{C.call(e,i,a,o,s,c,u),n()||(_.length&&++v%600!=0||(_=[],a.traverse(e=>{e.isDirectionalLight&&_.push(e)})),!wo(_,x)||x.distanceTo(S)<fo.rebake||(S.copy(x),f.uW47Sun.value.copy(x),xo(t,[x.x,x.y,x.z],r,l),d.needsUpdate=!0))}}var Do={fascia:.5,lights:3,bar:.06,riser:.3,proud:.02,tone:4861466},Oo={stile:.04,bottom:.04,proud:.04,tone:8022877},ko={r:.07,dense:28},Ao={sill:.25,head:3,clear:.45},jo={jamb:.04,rail:.05,proud:.045,pull:[.3,.012],pullAt:1.55},Mo=9278101,No={at:[.42,.78],tones:[10265255,11054770,11975615,12896716]},Po={half:.006},Fo={deeper:4},Io={from:.06,half:.011},Lo={to:20},Ro={rise:.17,going:.3,flight:12,landing:1.8,clearance:4.5,stairs:[[.03,.17],[.55,.97]],escalator:[[.185,.35],[.37,.535]],tree:.25,barrel:.3},zo=.76,Bo={tie:.36,strips:8,arm:.72,armSides:8,fork:.62,splay:[.4,.2]},Vo={s:4.85,t:.78,reach:[[.6,.96],[.66,.95]],r:.15,fit:1.35},Ho={rail:.02,layers:3},Uo={w:[.55,.83],from:-.3,to:0,dark:.4},Wo={top:7.5,foot:13,turn:1.8,fill:[.55,.2],fade:50,deeper:.05},Go=2.5,Ko=[2,1.8],qo=11.5,Jo={depth:6,to:8},Yo=e=>{let t=Ro.stairs,n=Ro.escalator,r=t.filter(t=>t[1]<=e[0]+1e-9).at(-1)[1],i=t.find(t=>t[0]>=e[1]-1e-9)[0],a=Math.max(r,...n.filter(t=>t[1]<=e[0]+1e-9).map(e=>e[1])),o=Math.min(i,...n.filter(t=>t[0]>=e[1]-1e-9).map(e=>e[0]));return{a:r,b:i,left:(a+e[0])/2,right:(e[1]+o)/2,leftShared:a>r,rightShared:o<i}},Xo=()=>{let e=[],t=.03;for(let[n,r]of Ro.escalator)n>t+1e-9&&e.push([t,n]),t=r;return t<.97&&e.push([t,.97]),e},Zo=[...new Set(Ro.escalator.flatMap(e=>{let t=Yo(e);return[t.left,t.right].map(e=>+e.toFixed(6))}))],G={stone:9210502,nosing:14266906,escalator:3882304,steel:12172994,handrail:3816768,escRiser:4935507,tree:14672610,mullion:13225423,cladding:[11572077,10581327,11837049,11369298],joint:4863528,coping:10987941,glazing:10466226,screen:[5004382,8230039],riser:7170919,stepNosing:5657422,lamp:15262936,newel:10396841,escStep:6251110,escEdge:13214247,comb:8224883,combSeam:6250840,combRib:8817019,lampGo:3133546,lampStop:14176318,ashlar:13351316,ashlarJoint:11707011,shopGlass:3094073,shopLit:[14453317,15910022],shopFrame:13656079,window:3817282,door:2501935,lobby:[3025962,7301730,8223090,4867907],lobbyInner:8617847,lobbyLight:15920868,entranceClad:11777457,doorFrame:6181448,entranceTones:[10921890,12433840],paving:5658972,slabs:[5527386,5658972,5790558,5593179,5856351,5724765],pavingJoint:4803663,tactile:11115880,cladSteel:10725547,cladGranite:6119008,cladJoint:4014147,fascia:15000282,trim:11028079,signGreen:15266780,signEdge:12769456,headTimber:[12752496,11897167,12357729,11305545],headJoint:4864558,fin:8823714,fixing:14080732,fanFascia:13223356,headSteel:11844286,fanGlass:[8370872,6857893],fanEdge:5215366,portalStone:7304054,portalTones:[7828332],portalBand:3027510,lightBox:15657954,endScreen:[10731441,13624024],skin:12433060,skinJoint:6972246,skinArris:13617851,skinSurround:13223093,skinGlass:[2896693,5069406],skinBar:13617592,liningCoping:14273968,signBand:13134886,signPanel:3102084,treeBase:10131603},Qo={channel:.06,arris:.05,perpend:.04},$o={share:.03,entranceStorey:2.9,panel:1.2,treeSides:10,headGlass:11,darkBays:2},K=e=>L(e),es=.18,ts=.5,ns=.16,rs=.55,is=.22,as=.4,os=.12,ss=.025,cs=4.4,ls=[.3,.85,2.3],us=.5,ds=.05,fs=[.06,.07],ps={fall:6,along:1.5,max:4,fill:.4},ms=.3,hs={cols:8,spread:.6,top:3.2,fall:.9,trim:4.6,trimFall:3},gs=(e,t,n,r,i)=>[2+hs.spread*(2*e-1),i?hs.top+hs.fall*Math.max(0,Math.min(1,(r-t)/(r-n))):hs.trim+hs.trimFall*Math.max(0,Math.min(1,(n+.1-t)/.4))],_s=6.9,vs=9.2,ys=(e,t)=>7.9+6*Math.max(0,Math.min(1,(ls[2]-e)/(ls[2]-ls[0])))+(t?1.5:0),bs={depth:.8,back:.4,cell:.25},xs=Ro.escalator[0][0],Ss=14208926,Cs=(e,t,n)=>{let r=Math.floor(e-t),i=Math.floor((n-.03)/(.94/7)),a=G.slabs.length;return G.slabs[((r*5+i*3+r*i)%a+a)%a]},ws={h:.3,dark:.6},Ts={w:.34,h:.22,d:.24,lap:.06},Es={cans:2,r:.1,len:.34,stem:.12,splay:.34,cam:[.08,.08,.19],camDrop:.2,trees:3,colour:12896458,lens:3817026},Ds=[[0,1],[.45,.88],[.8,.55],[.95,.15]],Os=(e,t)=>{let n=e.s0-1+as;return t<=n?e.y0:Math.max(e.y1,e.y0-(t-n)*Math.tan(30*Math.PI/180))};function ks(e,t){let n=Ro,r=[],i=0,a=t(0,n.landing)+.02;r.push({s0:0,s1:n.landing,y:a,flight:!1}),i=n.landing;let o=r=>{if(i+r*n.going>e+1e-9)return!1;for(let e=0;e<r;e++)if(a-(e+1)*n.rise<t(i+e*n.going,i+(e+1)*n.going)+.02)return!1;let o=i+r*n.going;return o>=e-1e-9||a-r*n.rise>=t(o,Math.min(e,o+n.landing))+.02};for(;i<e-1e-6;){let t=n.flight;for(;t>=3&&!o(t);)t--;if(t>=3){for(let e=0;e<t;e++)r.push({s0:i+e*n.going,s1:i+(e+1)*n.going,y:a-(e+1)*n.rise,flight:!0});i+=t*n.going,a-=t*n.rise;let o=Math.min(e,i+n.landing);r.push({s0:i,s1:o,y:a,flight:!1}),i=o}else{let t=Math.min(e,i+n.going),a=r[r.length-1];a.s1=t,i=t}}return r}var As={head:6.5,cut:3,depth:.3,margin:1.5,well:1,entrance:3};function js(e,t){let n=Ro,r=As,i=be(e),a=i.length,o=(e,n)=>{let r=-1/0;for(let o=e;o<=n+1e-9;o+=.15)for(let e of[.2,.35,.5,.65,.8]){let n=i.at(Math.min(o,a),e);r=Math.max(r,t.heightAt(n[0],n[1]))}return r},s=o(0,n.landing)+.02,c=o(a-n.landing,a)+.02,l=Math.ceil((s-c)/n.rise-1e-9),u=Math.ceil(l/n.flight);if(l<3*u)return null;let d=(s-c)/l,f=u>1?(a-r.head-n.landing-l*n.going)/(u-1):0;if(u>1&&f<n.landing)return null;let p=[{s0:0,s1:r.head,y:s,flight:!1}],m=r.head,h=s;for(let e=0;e<u;e++){let t=Math.floor(l/u)+ +(e<l%u);for(let e=0;e<t;e++)h-=d,p.push({s0:m,s1:m+n.going,y:h,flight:!0}),m+=n.going;let r=e<u-1?m+f:a;p.push({s0:m,s1:r,y:h,flight:!1}),m=r}let g=[];for(let[e,t]of p.entries())if(t.flight){let n=p[e-1];if(!n.flight)g.push({s0:t.s0,s1:t.s1,y0:n.y,y1:t.y});else{let e=g[g.length-1];e.s1=t.s1,e.y1=t.y}}let _=[];for(let e=0;e<=a+1e-9;e+=.25)_.push({s:Math.min(e,a),a:i.at(Math.min(e,a),0),b:i.at(Math.min(e,a),1)});let v=_.flatMap(e=>[e.a[0],e.b[0]]),y=_.flatMap(e=>[e.a[1],e.b[1]]),b=r.margin+.5,x=[Math.min(...v)-b,Math.max(...v)+b,Math.min(...y)-b,Math.max(...y)+b];return{uncut:t,treads:p,frame:i,floor:(e,t)=>{if(e<x[0]||e>x[1]||t<x[2]||t>x[3])return null;let n=1/0,i=_[0];for(let r of _){let a=Math.abs((r.b[0]-r.a[0])*(t-r.a[1])-(r.b[1]-r.a[1])*(e-r.a[0]))/Math.hypot(r.b[0]-r.a[0],r.b[1]-r.a[1]);a<n&&(n=a,i=r)}let a=Math.hypot(i.b[0]-i.a[0],i.b[1]-i.a[1]),o=((e-i.a[0])*(i.b[0]-i.a[0])+(t-i.a[1])*(i.b[1]-i.a[1]))/(a*a),s=Ro.escalator.some(e=>{let t=Yo(e);return o>=t.a-.5/a&&o<=t.b+.5/a});if(n>.2||i.s<Math.min(r.cut,s?r.head-1:r.head)||o<-r.margin/a||o>1+r.margin/a)return null;let c=p.find(e=>i.s>=e.s0-1e-9&&i.s<=e.s1+1e-9);if(s){let e=g.find(e=>i.s>=e.s0-1-1e-9&&i.s<=e.s1+1e-9);if(e)return Math.min(c.y-r.depth,Os(e,i.s)-As.well)}return c.y-r.depth}}}function Ms(e,t){let n=t.frame.west.concat(t.frame.east).map(e=>e[0]),r=t.frame.west.concat(t.frame.east).map(e=>e[1]),i=As.margin+2,a=(e,t,a,o)=>a>=Math.min(...n)-i&&e<=Math.max(...n)+i&&o>=Math.min(...r)-i&&t<=Math.max(...r)+i;return{extent:e.extent,heightAt:(n,r)=>{let i=e.heightAt(n,r),a=t.floor(n,r);return a===null?i:Math.min(i,a)},stepIn:(t,n,r,i)=>a(t,n,r,i)?Math.min(1,e.stepIn(t,n,r,i)):e.stepIn(t,n,r,i)}}var Ns=(e,t)=>{let n=!1;for(let r=0,i=t.length-1;r<t.length;i=r++)t[r][1]>e[1]!=t[i][1]>e[1]&&e[0]<(t[i][0]-t[r][0])*(e[1]-t[r][1])/(t[i][1]-t[r][1])+t[r][0]&&(n=!n);return n},Ps=(e,t,n)=>{let r=n[0]-t[0],i=n[1]-t[1],a=Math.max(0,Math.min(1,((e[0]-t[0])*r+(e[1]-t[1])*i)/(r*r+i*i||1)));return Math.hypot(e[0]-t[0]-a*r,e[1]-t[1]-a*i)},Fs=null;function Is(e,t,n,r,i,a){Fs&&r>=vo.minR&&Fs.push([t,n,r]);let o=S([n[0]-t[0],n[1]-t[1],n[2]-t[2]]),s=S(Math.abs(o[1])<.9?[o[2],0,-o[0]]:[1,0,0]),c=[o[1]*s[2]-o[2]*s[1],o[2]*s[0]-o[0]*s[2],o[0]*s[1]-o[1]*s[0]],l=e=>[s[0]*Math.cos(e)+c[0]*Math.sin(e),s[1]*Math.cos(e)+c[1]*Math.sin(e),s[2]*Math.cos(e)+c[2]*Math.sin(e)];for(let o=0;o<i;o++){let s=o*2*Math.PI/i,c=(o+1)*2*Math.PI/i,u=l(s),d=l(c),f=(e,t)=>[e[0]+t[0]*r,e[1]+t[1]*r,e[2]+t[2]*r];e.poly([f(t,u),f(t,d),f(n,d),f(n,u)],void 0,{normals:[u,d,d,u],color:a})}}function Ls(e,t,n,r=e){let i=Ro,a=be(n.ring),o=n.ground,s=[0,1,0];Fs=[];let c=(e,t)=>{let n=[],r=Math.max(2,Math.ceil((t-e)/.15));for(let i=0;i<=r;i++)for(let s of[.2,.35,.5,.65,.8]){let c=a.at(Math.max(0,Math.min(a.length,e+(t-e)*i/r)),s);n.push(o.heightAt(c[0],c[1]))}return n},l=(e,t)=>Math.max(...c(e,t)),u=(e,t)=>Math.min(...c(e,t)),d=n.plan?n.plan.treads.map(e=>({...e})):ks(a.length,l),f=(t,n,r,i,o,c,l)=>{let u=(t+n)/2,d=(r+i)/2,f=a.at(u,d),p=a.width(u),m=S([a.at(n,d)[0]-a.at(t,d)[0],0,a.at(n,d)[1]-a.at(t,d)[1]]),h=S([a.at(u,i)[0]-a.at(u,r)[0],0,a.at(u,i)[1]-a.at(u,r)[1]]);P(e,[f[0],(o+c)/2,f[1]],m,s,h,[(n-t)/2,(c-o)/2,(i-r)*p/2],l)},p=[],m=[],h=[],g=[],_=[],v=[],y=[],b=[],C=[],w=[0,0],T=[0,0],E=0;for(let[t,n]of d.entries()){let r=u(n.s0,n.s1)-.3,o=K(G.stone);if(n.flight){for(let[e,t]of i.stairs)f(n.s0,n.s1,e,t,r,n.y,o);let e=d[t-1];e.flight||p.push({s0:n.s0,s1:n.s0,y0:e.y,y1:n.y});let a=p[p.length-1];a.s1=n.s1,a.y1=n.y}else{let o=d[t+1]?.flight?n.s1-1:n.s1,s=i.escalator,c=(e,t)=>s.some(n=>t>n[0]&&e<n[1]);if(f(n.s0,o,.03,.97,r,n.y,K(G.paving)),o<n.s1)for(let[e,t]of Xo())f(o,n.s1,e,t,r,n.y,K(G.paving));let l=K(G.pavingJoint),u=(t,r,i,o)=>{let s=a.at(t,i),c=a.at(r,i),u=a.at(r,o),d=a.at(t,o);e.poly([[s[0],n.y+.003,s[1]],[c[0],n.y+.003,c[1]],[u[0],n.y+.003,u[1]],[d[0],n.y+.003,d[1]]],void 0,{facing:[0,1,0],color:l})},p=Po.half;for(let e=n.s1-1;e>n.s0+.3;--e)if(e<o-.01)u(e-p,e+p,.03,.97);else for(let[t,n]of Xo())u(e-p,e+p,t,n);for(let e=1;e<7;e++){let t=.03+.94*e/7,r=p/a.width((n.s0+n.s1)/2);u(n.s0,c(t-r,t+r)?o:n.s1,t-r,t+r)}}}let D=0,O=0,k=0,A=[];for(let e of p){let t=(e,t,n)=>{let r=a.at(e,t);return[r[0],n,r[1]]},n=r.count,o=t=>Os(e,t),s=e.s0-1,c=d.filter(t=>t.flight&&t.s0>=e.s0-1e-9&&t.s1<=e.s1+1e-9).length,l=(e.s1-s)/c;A.push(s);for(let[n,u]of i.escalator){let i=e.y0-.015;for(let d=0;d<c;d++){let c=s+d*l,f=c+l,p=o(f)-.015;r.poly([t(c,n,p),t(c,u,p),t(f-.04,u,p),t(f-.04,n,p)],void 0,{facing:[0,1,0],color:K(G.escStep)}),r.poly([t(f-.04,n,p),t(f-.04,u,p),t(f,u,p),t(f,n,p)],void 0,{facing:[0,1,0],color:K(G.escEdge)}),p>=e.y0-.016&&k++;let m=a.at(c,n),h=a.at(c+.3,n),g=S([h[0]-m[0],0,h[1]-m[1]]),_=e=>[e[0]+g[0]*.005,e[1],e[2]+g[2]*.005];i-p>.005&&r.poly([_(t(c,n,p)),_(t(c,u,p)),_(t(c,u,i)),_(t(c,n,i))],void 0,{normal:g,color:K(G.escRiser)}),D++,i=p}for(let[i,o,c]of[[s-.9,s,e.y0],[e.s1,e.s1+.9,e.y1]]){r.poly([t(i,n,c+.006),t(i,u,c+.006),t(o,u,c+.006),t(o,n,c+.006)],void 0,{facing:[0,1,0],color:K(G.comb)}),O++;for(let e=n+.03;e<u-.02;e+=.1/a.width((i+o)/2))r.poly([t(i,e,c+.007),t(i,e+.02/a.width(i),c+.007),t(o,e+.02/a.width(o),c+.007),t(o,e,c+.007)],void 0,{facing:[0,1,0],color:K(G.combRib)});for(let e of[i+.3,i+.6])r.poly([t(e-.008,n,c+.0075),t(e-.008,u,c+.0075),t(e+.008,u,c+.0075),t(e+.008,n,c+.0075)],void 0,{facing:[0,1,0],color:K(G.combSeam)});let e=o===s?o-.12:i;r.poly([t(e,n,c+.008),t(e,u,c+.008),t(e+.12,u,c+.008),t(e+.12,n,c+.008)],void 0,{facing:[0,1,0],color:K(G.escEdge)})}}let u=s+as,f=Math.min(e.s1,u+(e.y0-e.y1)/Math.tan(30*Math.PI/180)),p=[s,...Array.from({length:5},(e,t)=>u+(f-u)*t/4),e.s1].filter((e,t,n)=>t===0||e>n[t-1]+1e-6),m=i.escalator.filter((e,t)=>i.escalator.findIndex(t=>Yo(t).a===Yo(e).a)===t);for(let n=0;n+1<p.length;n++)for(let s of i.escalator){let i=p[n],c=p[n+1],l=Yo(s),[u,d]=s,f=K(G.escalator),h=o(i)-.03,g=o(c)-.03,_=S([a.at(i,d)[0]-a.at(i,u)[0],0,a.at(i,d)[1]-a.at(i,u)[1]]);if(m.includes(s)){r.poly([t(i,l.a,h),t(i,l.b,h),t(c,l.b,g),t(c,l.a,g)],void 0,{facing:[0,1,0],color:f});for(let[e,n]of[[l.a,-1],[l.b,1]])r.poly([t(i,e,h),t(c,e,g),t(c,e,g-.9),t(i,e,h-.9)],void 0,{normal:[_[0]*n,0,_[2]*n],color:f})}for(let[n,a]of[[u,-1],[d,1]]){let s=r.count;r.poly([t(i,n,o(i)+.25),t(c,n,o(c)+.25),t(c,n,o(c)-.5),t(i,n,o(i)-.5)],void 0,{normal:[_[0]*a,0,_[2]*a],color:K(G.steel)}),C.push([s,r.count,e.s0-1,e.y0])}}C.push([n,r.count,e.s0-1,e.y0])}let j=1/0,M=-1/0;if(n.mall){let e=n.mall;for(let t=0;t<=a.length+1e-9;t+=.25){let n=a.at(Math.min(t,a.length),0);e.some((t,r)=>Ps(n,t,e[(r+1)%e.length])<.5)&&(j=Math.min(j,t),M=Math.max(M,Math.min(t,a.length)))}M>=a.length-.25&&(M=a.length),j<=As.cut+1&&(j=0)}for(let t of d)for(let[i,s]of[[0,.03],[.97,1]]){if(i===0&&t.s0>=j-1e-9&&t.s1<=M+1e-9)continue;let c=-1/0;for(let e=0;e<=4;e++){let r=t.s0+(t.s1-t.s0)*e/4,l=(As.margin+1.7)/a.width(r),u=a.at(r,(i+s)/2),d=a.at(r,i<.5?0:1),f=a.at(r,i<.5?-l:1+l);c=Math.max(c,o.heightAt(u[0],u[1]),o.heightAt(d[0],d[1]),n.plan?o.heightAt(f[0],f[1]):-1/0)}if(f(t.s0,t.s1,i,s,u(t.s0,t.s1)-.3,Math.max(t.y+1.1,c+.15),K(G.stone)),t.flight&&i>.5&&r!==e){let e=Math.max(t.y+1.1,c+.15),n=(e,t)=>{let n=a.at(e,.97-.004/a.width(e));return[n[0],t,n[1]]},i=S([a.at((t.s0+t.s1)/2,0)[0]-a.at((t.s0+t.s1)/2,1)[0],0,a.at((t.s0+t.s1)/2,0)[1]-a.at((t.s0+t.s1)/2,1)[1]]);r.poly([n(t.s0,t.y),n(t.s1,t.y),n(t.s1,e+.08),n(t.s0,e+.08)],void 0,{normal:S([i[0],.55,i[2]]),color:K(G.skin)})}if(t===d[0]&&i>.5&&r!==e){let e=As.cut,n=t.s1,i=Math.max(t.y+1.1,c+.15),o=e=>.97-.004/a.width(e),s=(e,t,n)=>{let r=a.at(e,o(e)-t/a.width(e));return[r[0],n,r[1]]},l=S([a.at((e+n)/2,0)[0]-a.at((e+n)/2,1)[0],0,a.at((e+n)/2,0)[1]-a.at((e+n)/2,1)[1]]),u=S([l[0],.55,l[2]]),d=(e,t,n,i,a,o)=>r.poly([s(e,a,n),s(t,a,n),s(t,a,i),s(e,a,i)],void 0,{normal:u,color:K(o)});d(e,n,t.y,i,0,G.skin),d(e,n,i-.05,i,.004,G.skinArris)}if(t===d[0]&&i>.5){let n=Math.max(t.y+1.1,c+.15),r=t.y-.3,i=t.y+.25,o=(e,t,n)=>{let r=a.at(e,t);return[r[0],n,r[1]]},s=S([a.at(t.s0+1,1)[0]-a.at(t.s0+1,0)[0],0,a.at(t.s0+1,1)[1]-a.at(t.s0+1,0)[1]]),l=S([a.at(0,.5)[0]-a.at(1,.5)[0],0,a.at(0,.5)[1]-a.at(1,.5)[1]]),u=(e,t)=>1+t/a.width(e),d=(t,n,r,i,a,c)=>e.poly([o(t,u(t,a),r),o(n,u(n,a),r),o(n,u(n,a),i),o(t,u(t,a),i)],void 0,{normal:s,color:K(c)}),f=(n,r,i,a,s,c)=>e.poly([o(t.s0-s,n,i),o(t.s0-s,r,i),o(t.s0-s,r,a),o(t.s0-s,n,a)],void 0,{normal:l,color:K(c)});d(t.s0,t.s1,r,i,.004,G.cladGranite),d(t.s0,t.s1,i,n-.04,.004,G.cladSteel);for(let e=t.s0+1.2;e<t.s1-.2;e+=1.2)d(e-.015,e+.015,i,n-.04,.007,G.cladJoint);d(t.s0,t.s1,i-.015,i+.015,.007,G.cladJoint),f(.97,1,r,i,.004,G.cladGranite),f(.97,1,i,n-.04,.004,G.cladSteel),e.poly([o(t.s0,.97,n+.003),o(t.s1,.97,n+.003),o(t.s1,1,n+.003),o(t.s0,1,n+.003)],void 0,{facing:[0,1,0],color:K(G.liningCoping)}),Is(e,o(t.s0+.05,.985,n+.03),o(t.s1,.985,n+.03),.03,6,K(G.steel))}}let ee=e=>S([e[0],rs,e[2]]),N={top:d[0].y-.3,shopfronts:0,area:0,signs:0,coping:0,lit:0,low:0,gallery:0,galleryWidth:1/0,galleryHeight:1/0,fascias:0};{let t=e=>S([a.at(e,0)[0]-a.at(e,1)[0],0,a.at(e,0)[1]-a.at(e,1)[1]]),n=(e,t)=>.97-t/a.width(e),i=(e,t,r)=>{let i=a.at(e,n(e,t));return[i[0],r,i[1]]},o=(e,t,n,a,o,s)=>r.poly([i(e,o,n),i(t,o,n),i(t,o,a),i(e,o,a)],void 0,{normal:s,color:K(G.shopGlass)}),s=(n,r,a,o,s,c)=>{let l=t((n+r)/2);e.poly([i(n,s,a),i(r,s,a),i(r,s,o),i(n,s,o)],void 0,{normal:l,color:K(c)})},c=[];for(let e of p)c.push({s0:e.s0,s1:e.s1,b0:e.y0-.2,b1:e.y1-.2,landing:!1});for(let[e,t]of d.entries())e>0&&!t.flight&&c.push({s0:t.s0,s1:t.s1,b0:t.y-.2,b1:t.y-.2,landing:!0});for(let n of c){let a=N.top;if(Math.max(n.b0,n.b1)>a-.5)continue;let c=n.s1-n.s0;e.poly([i(n.s0,.005,n.b0),i(n.s1,.005,n.b1),i(n.s1,.005,a),i(n.s0,.005,a)],void 0,{normal:t((n.s0+n.s1)/2),color:K(G.ashlar)}),N.area+=c*(a-(n.b0+n.b1)/2),s(n.s0,n.s1,a-.3,a,.13,G.liningCoping),e.poly([i(n.s0,.005,a-.3),i(n.s0,.13,a-.3),i(n.s1,.13,a-.3),i(n.s1,.005,a-.3)],void 0,{facing:[0,-1,0],color:K(G.liningCoping)}),e.poly([i(n.s0,.005,a),i(n.s1,.005,a),i(n.s1,.13,a),i(n.s0,.13,a)],void 0,{facing:[0,1,0],color:K(G.liningCoping)}),N.coping+=c;for(let e=Math.min(n.b0,n.b1)+.6;e<a-.1;e+=.6){let t=n.s0,r=n.s1;if(n.b0!==n.b1){let i=n.s0+(e-.04-n.b0)/(n.b1-n.b0)*c;n.b1<n.b0?t=Math.max(t,i):r=Math.min(r,i)}r-t>.2&&s(t,r,e-.02,e+.02,.01,G.ashlarJoint)}let l=Math.max(n.b0,n.b1)+.2;if(n.landing&&c>=1.8&&a-l>=1.6&&a-l<3.6){let e=n.s0+.25,c=n.s1-.25,u=a-.75,d=t((e+c)/2),f=r.count;s(e,c,l-.1,a-.3,.012,G.shopFrame);for(let[t,n,a]of[[l,(l+u)/2,G.shopLit[0]],[(l+u)/2,u,G.shopLit[0]]])r.poly([i(e+.08,.016,t),i(c-.08,.016,t),i(c-.08,.016,Math.min(n,u-is*(u-l))),i(e+.08,.016,Math.min(n,u-is*(u-l)))],void 0,{normal:ee(d),color:K(a)});m.push([f,r.count]),N.lit++,o(e+.08,c-.08,u-is*(u-l),u,.016,d),s(e+.06,c-.06,u+.08,a-.36,.02,G.signBand),s(e+.35,c-.35,u+.14,a-.42,.024,G.signPanel);for(let t of[e,(e+c)/2,c])s(t-.05,t+.05,l,u,.02,G.shopFrame);N.shopfronts++,N.signs++,N.low++}if(n.landing&&c>=1.8&&a-l>=3.6){let e=n.s0+.25,a=n.s1-.25;s(e,a,l,l+.35,.012,G.shopFrame);{let n=t((e+a)/2),s=r.count,c=l+1.45;for(let[t,o,s]of[[l+.35,c,G.shopLit[0]],[c,l+2.55,G.shopLit[0]]])r.poly([i(e+.08,.012,t),i(a-.08,.012,t),i(a-.08,.012,Math.min(o,l+2.55-is*2.2)),i(e+.08,.012,Math.min(o,l+2.55-is*2.2))],void 0,{normal:ee(n),color:K(s)});m.push([s,r.count]),N.lit++,o(e+.08,a-.08,l+2.55-is*2.2,l+2.55,.012,n)}s(e,a,l+2.55,l+3.15,.012,G.signBand),s(e+.35,a-.35,l+2.65,l+3.05,.016,G.signPanel);for(let t of[e,(e+a)/2,a])s(t-.05,t+.05,l+.35,l+2.55,.016,G.shopFrame);N.shopfronts++,N.signs++,l+=3.2}let u=e=>n.b0+(n.b1-n.b0)*(e-n.s0)/c+.2;for(let e=n.s0+1.5;e<=n.s1-.6;e+=3)for(let c=Math.max(l,u(e))+1,d=0;c+1.8<a-.5;c+=3.6,d++)if(c-1>=u(e-.55)&&c-1>=u(e+.55)){if(d===0&&c-u(e)<=3.5){let l=x,d=Math.max(n.s0+l.margin+.08,e-l.half),f=Math.min(n.s1-l.margin-.08,e+l.half),p=c-1>=u(d)&&c-1>=u(f)&&f-d>1.1,h=p?d:e-.55,g=p?f:e+.55,_=c-1+Ao.sill,v=Math.min(c-1+Ao.head,a-Ao.clear),y=v-_,b=t(e),S=r.count;s(h-.08,g+.08,_-.08,v+.08,.012,G.shopFrame),r.poly([i(h,.014,_),i(g,.014,_),i(g,.014,_+y*.78),i(h,.014,_+y*.78)],void 0,{normal:ee(b),color:K(G.shopLit[0])}),m.push([S,r.count]),N.gallery++,N.galleryWidth=Math.min(N.galleryWidth,g-h),N.galleryHeight=Math.min(N.galleryHeight,y),o(h,g,_+y*.78,v,.014,b);{let e=Do;s(h,g,v-e.fascia,v,e.proud,G.signPanel);for(let t=1;t<e.lights;t++){let n=h+(g-h)*t/e.lights;s(n-e.bar,n+e.bar,_,v-e.fascia,e.proud,e.tone)}s(h,g,_,_+e.riser,e.proud,e.tone),N.fascias++}}else s(e-.55,e+.55,c,c+1.8,.012,G.window)}}}let ne=[];for(let e of d)for(let[t,n]of[[$o.share,e===d[0]?xs:.2],[.8,.97]]){let r=-1/0;for(let i=0;i<=6;i++)for(let s=0;s<=4;s++){let c=a.at(e.s0+(e.s1-e.s0)*i/6,t+(n-t)*s/4);r=Math.max(r,o.heightAt(c[0],c[1]))}if(r>e.y-.005){let i=r+.05;f(e.s0,e.s1,t,n,u(e.s0,e.s1)-.3,i,K(e.flight?G.stone:G.paving)),ne.push({s0:e.s0,s1:e.s1,t0:t,t1:n,y:i})}}for(let[t,n]of d.entries()){if(!n.flight)continue;let r=d[t-1];for(let[t,o]of i.stairs){let i=a.at(n.s0,t),s=a.at(n.s0,o),c=a.at(n.s0+.3,t),l=S([c[0]-i[0],0,c[1]-i[1]]),u=(e,t)=>[e[0]+l[0]*.008,t,e[1]+l[2]*.008];e.poly([u(i,n.y),u(s,n.y),u(s,r.y-.03),u(i,r.y-.03)],void 0,{normal:l,color:K(G.riser)}),f(n.s1-.05,n.s1,t,o,n.y-.01,n.y+.004,K(G.stepNosing))}}for(let e of p)for(let[t,n]of[[e.s0,e.y0],[e.s1-i.going,e.y1+i.rise]])for(let[e,r]of i.stairs)f(t,t+.05,e,r,n-.01,n+.006,K(G.nosing));let re=(e,n)=>{for(let r=0;r<Ho.layers;r++)t.poly(e.map(e=>[e[0]+n[0]*.012*r,e[1],e[2]+n[2]*.012*r]),void 0,{normal:n})},ie=0,ae=0,oe=0,se=m,ce=[];for(let t of p)for(let n of Zo){let o=(e,t)=>[e[0],t,e[1]],c=t.s0-1,l=c+as,u=l+(t.y0-t.y1)/Math.tan(30*Math.PI/180),d=[...new Set([c,...Array.from({length:5},(e,n)=>l+(Math.min(u,t.s1)-l)*n/4),t.s0,t.s1].map(e=>+e.toFixed(6)))].sort((e,t)=>e-t);for(let e=0;e+1<d.length;e++){let i=d[e],s=d[e+1],c=a.at(i,n),l=a.at(s,n),u=Os(t,i),f=Os(t,s),m=S([-(l[1]-c[1]),0,l[0]-c[0]]);if(s>t.s0+1e-6){let e=we,n=K(e.low),i=K(e.high),a=r.count,o=No,s=e.top-e.foot,d=t===p[0]?[[e.foot,e.foot+s*o.at[0],n,K(o.tones[0])],[e.foot+s*o.at[0],e.foot+s*o.at[1],K(o.tones[1]),K(o.tones[2])],[e.foot+s*o.at[1],e.top,K(o.tones[3]),i]]:[[e.foot,e.top,n,i]];for(let t of[-e.gap,e.gap]){let e=(e,n)=>[e[0]+m[0]*t,n,e[1]+m[2]*t];for(let[n,i,a,o]of d)r.poly([e(c,u+n),e(l,f+n),e(l,f+i),e(c,u+i)],void 0,{normal:[m[0]*Math.sign(t),0,m[2]*Math.sign(t)],colors:[a,a,o,o]})}C.push([a,r.count,t.s0-1,t.y0]),oe++}else re([o(c,u),o(l,f),o(l,f+1),o(c,u+1)],m)}for(let e=0;e+1<d.length;e++){let i=a.at(d[e],n),o=a.at(d[e+1],n),s=Os(t,d[e])+1,c=Os(t,d[e+1])+1;S([o[0]-i[0],c-s,o[1]-i[1]]);let l=S([-(o[1]-i[1]),0,o[0]-i[0]]);Math.hypot(o[0]-i[0],c-s,o[1]-i[1])/2;{let e=r.count;Is(r,[i[0],s+.03,i[1]],[o[0],c+.03,o[1]],Ho.rail,8,K(G.handrail)),C.push([e,r.count,t.s0-1,t.y0])}{let e=K(G.newel),n=(e,t,n)=>[e[0]+l[0]*n,t,e[1]+l[2]*n],a=s-.98,u=c-.98,d=r.count;for(let t of[-.05,.05])r.poly([n(i,a,t),n(o,u,t),n(o,u+.14,t),n(i,a+.14,t)],void 0,{normal:[l[0]*Math.sign(t),0,l[2]*Math.sign(t)],color:e});r.poly([n(i,a+.14,-.05),n(o,u+.14,-.05),n(o,u+.14,.05),n(i,a+.14,.05)],void 0,{facing:[0,1,0],color:e}),C.push([d,r.count,t.s0-1,t.y0])}}{let o=a.at(c,n),l=a.at(Math.max(0,c-.45),n),u=S([o[0]-l[0],0,o[1]-l[1]]),d=S([-u[2],0,u[0]]),f=r.count;P(r,[(o[0]+l[0])/2,t.y0+1.03,(o[1]+l[1])/2],u,s,d,[Math.hypot(o[0]-l[0],o[1]-l[1])/2+.03,Ho.rail,Ho.rail],K(G.handrail));let p=es,m=t.y0+1-es,h=(e,t=p)=>{let n=Math.PI*e/8;return[l[0]-u[0]*t*Math.sin(n),m+t*Math.cos(n),l[1]-u[2]*t*Math.sin(n)]};{let e=t.y0+ns,n=(e,t)=>e.length===3?[e[0],t,e[2]]:[e[0],t,e[1]],i=[l[0]-u[0]*p,0,l[1]-u[2]*p];re([n(l,e),n(o,e),n(o,t.y0+1),n(l,t.y0+1)],d),re([n(i,e),n(l,e),n(l,m),n(i,m)],d),re([[l[0],m,l[1]],...Array.from({length:9},(e,t)=>h(t))],d),P(r,[i[0],(e+m)/2,i[2]],u,s,d,[.012,(m-e)/2,.014],K(G.fixing))}let _=e=>h(e,.19999999999999998);for(let e=0;e<8;e++){let t=(e,t)=>[e[0]+(e[0]-t[0])*.12,e[1]+(e[1]-t[1])*.12,e[2]+(e[2]-t[2])*.12];Is(r,t(_(e),_(e+1)),t(_(e+1),_(e)),Ho.rail,8,K(G.handrail))}{let e=_(8);Is(r,e,[e[0]+u[0]*.2,e[1],e[2]+u[2]*.2],Ho.rail,8,K(G.handrail))}C.push([f,r.count,t.s0-1,t.y0]);let v=i.escalator.findIndex(e=>{let t=Yo(e);return Math.abs(n-t.left)<1e-9||Math.abs(n-t.right)<1e-9}),y=Math.abs(n-Yo(i.escalator[v]).left)<1e-9,b=y?-1:1,x=v===0?y?G.lampStop:G.lampGo:null;{let e=[l[0]-u[0]*p,0,l[1]-u[2]*p],i=Math.hypot(o[0]-e[0],o[1]-e[2]),f=ns;{let n=r.count;P(r,[(e[0]+o[0])/2,t.y0+f/2,(e[2]+o[1])/2],u,s,d,[i/2,f/2,.045],K(G.newel)),C.push([n,r.count,t.s0-1,t.y0])}if(x!==null){let e=a.at(c-os,n),i=a.at(c-os,n-.01),o=S([i[0]-e[0],0,i[1]-e[1]]),s=n<.3?-.026:.026,l=[e[0]+o[0]*s,e[1]+o[2]*s],p=r.count,m=t.y0+f+.002;r.poly(Array.from({length:8},(e,t)=>{let n=-t*Math.PI/4;return[l[0]+(u[0]*Math.cos(n)+d[0]*Math.sin(n))*ss,m,l[1]+(u[2]*Math.cos(n)+d[2]*Math.sin(n))*ss]}),void 0,{facing:[0,1,0],color:K(x)}),se.push([p,r.count]),g.push([p,r.count]),ce.push({x:l[0],y:m,z:l[1],red:x===G.lampStop}),ie++}}let w=Yo(i.escalator[v]);if(!(y?w.leftShared:w.rightShared)){let r=n+b*.012,i=e=>t.y0+(t.y1-t.y0)*(e-t.s0)/(t.s1-t.s0),o=K(G.steel);for(let n=0;n<4;n++){let c=t.s0+(t.s1-t.s0)*n/4,l=t.s0+(t.s1-t.s0)*(n+1)/4,u=a.at(c,r),d=a.at(l,r),f=i(c)+.9,p=i(l)+.9,m=S([d[0]-u[0],p-f,d[1]-u[1]]),h=S([-(d[1]-u[1]),0,d[0]-u[0]]);P(e,[(u[0]+d[0])/2,(f+p)/2,(u[1]+d[1])/2],m,s,h,[Math.hypot(d[0]-u[0],p-f,d[1]-u[1])/2,.022,.022],o)}let c=t.s1-t.s0,l=Math.max(2,Math.round(c/1.2));for(let n=0;n<=l;n++){let f=t.s0+.1+(c-.2)*n/l,p=a.at(f,r),m=i(f)+.9,h=i(f)-.2;P(e,[p[0],(m+h)/2,p[1]],u,s,d,[.022,(m-h)/2,.022],o),ae++}}}}for(let t of p){let n=e=>t.y0+(t.y1-t.y0)*(e-t.s0)/(t.s1-t.s0),r=K(G.steel),i=zo,o=(e,t)=>{let n=a.at(e,i);return[n[0],t,n[1]]};Is(e,o(t.s0-.3,t.y0+.9),o(t.s0,t.y0+.9),.025,6,r);for(let i=0;i<4;i++){let a=t.s0+(t.s1-t.s0)*i/4,s=t.s0+(t.s1-t.s0)*(i+1)/4;Is(e,o(a,n(a)+.9),o(s,n(s)+.9),.025,6,r)}let s=t.s1-t.s0,c=Math.max(2,Math.round(s/1.2));for(let i=0;i<=c;i++){let a=t.s0+.1+(s-.2)*i/c;Is(e,o(a,n(a)-.2),o(a,n(a)+.9),.02,6,r),ae++}}let le=e=>{let t=-1/0;for(let n of d)n.s1>=e-8&&n.s0<=e+8&&(t=Math.max(t,n.y));return t},ue=[];for(let e=0;e<a.length;e+=4)ue.push(e);ue.push(a.length);let de=ue.map(e=>le(e)+i.clearance);for(let e=1;e<de.length;e++)de[e]=Math.min(de[e],de[e-1]);let fe=e=>i.barrel*(1-Math.abs(2*Math.max(0,Math.min(1,(e-.02)/.96))-1)),pe=e=>zs.back*(1-Math.abs(2*Math.max(0,Math.min(1,(e-.02)/.96))-1)),me=[],he=[],ge=0,_e=0,ve=0,ye=0,xe=null,Ce=(e,t,n)=>{let r=a.at(e,t);return[r[0],n,r[1]]},Te=e=>K(e<=$o.darkBays?G.headSteel:G.mullion);for(let n=0;n+1<ue.length;n++){let i=ue[n],o=ue[n+1],c=de[n],l=de[n+1];if(n===0){xe=Bs(e,t,a,i,o,c,l,pe,d[0].y);continue}let u=n<=$o.darkBays?pe:fe,f=n>$o.darkBays&&r!==e?r:e,p=f.count,m=t=>f===e?Te(t):K(Se);if(n===$o.darkBays+1){let e=S([a.at(i+1,.5)[0]-a.at(i,.5)[0],0,a.at(i+1,.5)[1]-a.at(i,.5)[1]]),n=(t,n,r)=>{let a=Ce(i,t,n);return[a[0]-e[0]*.02*r,a[1],a[2]-e[2]*.02*r]};for(let r=0;r<3;r++)for(let[i,a]of[[.02,.5],[.5,.98]])t.poly([n(i,c+fe(i),r),n(a,c+fe(a),r),n(a,c+pe(a),r),n(i,c+pe(i),r)],void 0,{facing:[-e[0],0,-e[2]],normals:[[0,1,0],[0,1,0],[0,1,0],[0,1,0]]})}for(let e=0;e<8;e++){let r=.02+.96*e/8,a=.02+.96*(e+1)/8;if(n===1)t.poly([Ce(i,r,c+u(r)),Ce(o,r,l+u(r)),Ce(o,a,l+u(a)),Ce(i,a,c+u(a))],void 0,{facing:[0,1,0]});else for(let e=0;e<3;e++)for(let n of[-.02*e])t.poly([Ce(i,r,c+u(r)+n),Ce(o,r,l+u(r)+n),Ce(o,a,l+u(a)+n),Ce(i,a,c+u(a)+n)],void 0,{facing:[0,-1,0],normals:[[0,1,0],[0,1,0],[0,1,0],[0,1,0]]})}for(let e of[.02,.5,.98]){let t=Ce(i,e,c+u(e)),r=Ce(o,e,l+u(e));Fs?.push([[t[0],t[1]-.06,t[2]],[r[0],r[1]-.06,r[2]],fo.mullion]),P(f,[(t[0]+r[0])/2,(t[1]+r[1])/2-.06,(t[2]+r[2])/2],S([r[0]-t[0],r[1]-t[1],r[2]-t[2]]),s,S([-(r[2]-t[2]),0,r[0]-t[0]]),[Math.hypot(r[0]-t[0],r[1]-t[1],r[2]-t[2])/2,.07,.07],m(n))}let h=(e,t,r,i,a,o)=>{let s=Ce(e,t,a-.03),c=Ce(r,i,o-.03),l=S([c[0]-s[0],0,c[2]-s[2]]),u=[-l[2]*.03,0,l[0]*.03];Fs?.push([s,c,fo.bar]),f.poly([[s[0]-u[0],s[1],s[2]-u[2]],[s[0]+u[0],s[1],s[2]+u[2]],[c[0]+u[0],c[1],c[2]+u[2]],[c[0]-u[0],c[1],c[2]-u[2]]],void 0,{facing:[0,-1,0],normals:[[0,1,0],[0,1,0],[0,1,0],[0,1,0]],color:m(n)})};for(let e=1;e<Bo.strips;e++)if(2*e!==Bo.strips){let t=.02+.96*e/Bo.strips;h(i,t,o,t,c+u(t),l+u(t))}if(n>$o.darkBays&&i<Lo.to)for(let e=0;e<Bo.strips;e++){let t=.02+.96*(e+.5)/Bo.strips;h(i,t,o,t,c+u(t),l+u(t)),ve++}let g=Math.max(1,Math.round((o-i)/ts));for(let e=1;e<g;e++){let t=i+(o-i)*e/g,n=c+(l-c)*e/g;for(let[e,r]of[[.02,.5],[.5,.98]])h(t,e,t,r,n+u(e),n+u(r))}for(let t of[i,(i+o)/2]){let a=c+(l-c)*(t-i)/(o-i);if(t!==i){let i=n===$o.darkBays&&r!==e,o=i?r:f,c=o.count,l=Ce(t,.02,a-Bo.tie/2),u=Ce(t,.98,a-Bo.tie/2);Fs?.push([l,u,vo.tie]),P(o,[(l[0]+u[0])/2,l[1],(l[2]+u[2])/2],S([u[0]-l[0],0,u[2]-l[2]]),s,S([-(u[2]-l[2]),0,u[0]-l[0]]),[Math.hypot(u[0]-l[0],u[2]-l[2])/2,Bo.tie/2,.11],i?K(Se):m(n)),i&&(me.push([c,o.count]),he.push([c,o.count,l[1]+Bo.tie/2,Bo.tie])),ye++}else{for(let[e,r]of[[.02,.5],[.5,.98]]){let i=Ce(t,e,a+u(e)-.2),o=Ce(t,r,a+u(r)-.2),s=S([o[0]-i[0],o[1]-i[1],o[2]-i[2]]);Fs?.push([i,o,fo.beam]),P(f,[(i[0]+o[0])/2,(i[1]+o[1])/2,(i[2]+o[2])/2],s,S([-s[1]*s[0],1-s[1]*s[1],-s[1]*s[2]]),S([-(o[2]-i[2]),0,o[0]-i[0]]),[Math.hypot(o[0]-i[0],o[1]-i[1],o[2]-i[2])/2+.03,.16,.08],m(n))}ye++}}if(n>$o.darkBays&&i<te.to){let e=te,t=(i+o)/2,r=(t,n)=>Ce(t,n,c+(l-c)*(t-i)/(o-i)+u(n)-e.drop);for(let[a,s]of[[.02,.5],[.5,.98]]){let c=(a+s)/2;for(let[l,u]of[[r(i,a),r(t,c)],[r(t,c),r(o,a)],[r(i,s),r(t,c)],[r(t,c),r(o,s)]])Is(f,l,u,ko.r,e.sides,m(n)),ge++;if(i<ko.dense)for(let[l,u]of[[r(i,c),r(t,a)],[r(t,a),r(o,c)],[r(i,c),r(t,s)],[r(t,s),r(o,c)]])Is(f,l,u,ko.r,e.sides,m(n)),_e++}}f!==e&&me.push([p,f.count])}let Ee=[],De=K(G.tree),Oe=$o.treeSides,ke=e=>{let t=0;for(;t+1<ue.length-1&&ue[t+1]<e;)t++;return de[t]+(de[t+1]-de[t])*(e-ue[t])/(ue[t+1]-ue[t])};{let t=a.length,n=d[d.length-1].y,r=ke(t)-.1,i=(n+r)/2,o=S([a.at(t-1,.5)[0]-a.at(t,.5)[0],0,a.at(t-1,.5)[1]-a.at(t,.5)[1]]),s=(e,n)=>Ce(t-.05,e,n);for(let[t,a,c]of[[n,i,G.endScreen[0]],[i,r,G.endScreen[1]]]){let n=[s(.03,t),s(.97,t),s(.97,a),s(.03,a)];e.poly(n,void 0,{normal:o,color:K(c)}),e.poly([...n].reverse(),void 0,{normal:[-o[0],0,-o[2]],color:K(c)})}let c=Math.round(a.width(t)*.94/1.2);for(let i=1;i<c;i++){let s=.03+.94*i/c,l=a.at(t-.08,s);e.poly(([[l[0],n,l[1]],[l[0],r,l[1]],[l[0]+o[0]*.001,r,l[1]+o[2]*.001]].length,[Ce(t-.08,s-.006,n),Ce(t-.08,s+.006,n),Ce(t-.08,s+.006,r),Ce(t-.08,s-.006,r)]),void 0,{normal:o,color:K(G.headSteel)})}}let Ae=r,je=[],Me=(e,t,n,r,o=!1,c=!0,l=i.tree,u=1)=>{let d=a.at(e,t),f=ke(e),p=n+(f-n)*Bo.fork,m=Ae.count,h=0,g=o?n+ws.h:n-.05;if(o){let e=Ae.count;Is(Ae,[d[0],n-.05,d[1]],[d[0],g,d[1]],l,Oe,De);for(let t=e;t<Ae.count;t++)if(Ae.positions[3*t+1]<n)for(let e=0;e<3;e++)Ae.colors[3*t+e]*=ws.dark}Is(Ae,[d[0],g,d[1]],[d[0],p+l,d[1]],l,Oe,De);{let e=l,t=p+e,n=Ds.map(([n,r])=>[t+n*e,r*e]),r=e=>[Math.cos(e),0,Math.sin(e)],i=n.slice(1).map(([e,t],r)=>{let[i,a]=n[r],o=Math.hypot(e-i,a-t);return[(e-i)/o,(a-t)/o]}),a=n.map((e,t)=>t===0?[1,0]:t===n.length-1?i[t-1]:[(i[t-1][0]+i[t][0])/2,(i[t-1][1]+i[t][1])/2]);for(let e=0;e+1<n.length;e++)for(let t=0;t<Oe;t++){let i=t*2*Math.PI/Oe,o=(t+1)*2*Math.PI/Oe,s=(e,t)=>{let i=r(t);return[d[0]+i[0]*n[e][1],n[e][0],d[1]+i[2]*n[e][1]]},c=(e,t)=>{let n=r(t),[i,o]=a[e],s=Math.hypot(i,o);return[n[0]*i/s,o/s,n[2]*i/s]};Ae.poly([s(e,i),s(e,o),s(e+1,o),s(e+1,i)],void 0,{normals:[c(e,i),c(e,o),c(e+1,o),c(e+1,i)],color:De})}}let _=r.map(e=>({s:e.s,y:ke(e.s)-Bo.tie}));for(let[e,n]of r.entries()){let r=a.at(n.s,n.t);Is(Ae,[d[0],p,d[1]],[r[0],_[e].y,r[1]],l*Bo.arm,Bo.armSides,De);let i=Ts,o=S([a.at(n.s,1)[0]-a.at(n.s,0)[0],0,a.at(n.s,1)[1]-a.at(n.s,0)[1]]),f=[-o[2],0,o[0]];{let t=u!==1,n=l*Bo.arm,a=t?Math.max(i.w/2,n+.03):i.w/2,c=t?Math.max(i.d/2,n+.03):i.d/2,d=t?_[e].y-n-.02:_[e].y-i.lap,p=_[e].y+i.h-i.lap;P(Ae,[r[0],(d+p)/2,r[1]],o,s,f,[a,(p-d)/2,c],De)}if(c){let a=Es,s={...a,r:a.r*u,len:a.len*u,stem:a.stem*u,splay:a.splay*u,camDrop:a.camDrop*u,cam:a.cam.map(e=>e*u)},c=K(s.colour),l=K(s.lens),d=_[e].y-.02,p=Math.sign(n.t-t||1);for(let e=0;e<s.cans;e++){let t=e%2?-1:1,n=[r[0]+o[0]*t*s.splay,d,r[1]+o[2]*t*s.splay],i=[n[0],d-s.stem,n[2]];Is(Ae,n,i,.018,4,c);let a=S([o[0]*t*.5+f[0]*.35*p,-1,o[2]*t*.5+f[2]*.35*p]),u=[i[0]-a[0]*s.len*.35,i[1]-a[1]*s.len*.35,i[2]-a[2]*s.len*.35],m=[i[0]+a[0]*s.len*.65,i[1]+a[1]*s.len*.65,i[2]+a[2]*s.len*.65];Is(Ae,u,m,s.r,6,c);let g=S(Math.abs(a[1])<.9?[a[2],0,-a[0]]:[1,0,0]),_=[a[1]*g[2]-a[2]*g[1],a[2]*g[0]-a[0]*g[2],a[0]*g[1]-a[1]*g[0]];Ae.poly(Array.from({length:4},(e,t)=>{let n=-t*Math.PI/2;return[m[0]+(g[0]*Math.cos(n)+_[0]*Math.sin(n))*s.r*.9,m[1]+(g[1]*Math.cos(n)+_[1]*Math.sin(n))*s.r*.9,m[2]+(g[2]*Math.cos(n)+_[2]*Math.sin(n))*s.r*.9]}),void 0,{normal:a,color:l}),h++}{let e=[r[0]+f[0]*(i.d/2+.08)*p,d,r[1]+f[2]*(i.d/2+.08)*p],t=[e[0],d-s.camDrop,e[2]];Is(Ae,e,t,.018,4,c);let n=S([f[0]*p,-.35,f[2]*p]);P(Ae,[t[0]+n[0]*.05,t[1]-s.cam[1],t[2]+n[2]*.05],n,S([-n[0]*n[1],1-n[1]*n[1],-n[2]*n[1]]),o,[s.cam[2],s.cam[1],s.cam[0]],c),h++}}}return je.push({v0:m,v1:Ae.count,y0:n,y1:Math.max(..._.map(e=>e.y)),across:S([a.at(e,1)[0]-a.at(e,0)[0],0,a.at(e,1)[1]-a.at(e,0)[1]]),s:e}),{x:d[0],z:d[1],y0:n,y1:f,arms:r.length,base:0,clamps:r.length,fittings:h,reach:Math.max(...r.map(e=>Math.abs(e.t-t)))*a.width(e),armTops:_}},Ne=ue.slice(0,-1).map((e,t)=>(e+ue[t+1])/2).filter(e=>e>ue[1]-1e-6);d.filter(e=>!e.flight&&e.s0>0&&e.s1-e.s0>=i.landing-1e-6).forEach((e,t)=>{let n=(e.s0+e.s1)/2,r=Ne.filter(e=>e<=n-1.2),i=r.at(-1),a=Ne.find(e=>e>=n+1.2)??r.at(-2),[o,s]=Bo.splay,c=[{s:i,t:.5+o},{s:i,t:.5-o},{s:a,t:.5+s},{s:a,t:.5-s}];Ee.push({...Me(n,.5,e.y,c,!1,t<Es.trees),twigs:0,ties:Ne})});let Pe=r===e?null:{...Me(Vo.s,Vo.t,d[0].y,Ne.slice(0,2).flatMap((e,t)=>Vo.reach[t].map(t=>({s:e,t}))),!0,!0,Vo.r,Vo.fit),s:Vo.s,t:Vo.t,ties:Ne.slice(0,2)};if(Pe){let e=je.at(-1),t=K(G.tree),n=e.across,r=[-n[2],0,n[0]],i=a.at(Vo.s+1,.5),o=a.at(Vo.s,.5),s=Math.sign((i[0]-o[0])*r[0]+(i[1]-o[1])*r[2])||1,[c,l]=Uo.w,u=S([n[0]*c+r[0]*l*s,0,n[2]*c+r[2]*l*s]);for(let n=e.v0;n+3<e.v1;n+=4){let e=!0,r=0;for(let i=n;i<n+4;i++)(Math.abs(Ae.colors[3*i]-t[0])>1e-6||Math.abs(Ae.colors[3*i+2]-t[2])>1e-6)&&(e=!1),r+=(Ae.normals[3*i]*u[0]+Ae.normals[3*i+2]*u[2])/4;if(!e)continue;let i=Math.max(0,Math.min(1,(r-Uo.from)/(Uo.to-Uo.from))),a=1-(1-Uo.dark)*i*i*(3-2*i);for(let e=n;e<n+4;e++)for(let t=0;t<3;t++)Ae.colors[3*e+t]*=a}}let Fe={s0:j,s1:M,panels:[]},F=r,Ie=0,Le=null,Re={v0:0,v1:0,F0:0,F1:0},ze=0,Be=null,Ve=n.mallRoof??1/0,He=[],Ue=Number.isFinite(Ve)?j+$o.headGlass:-1/0,We=-1/0;if(M>j){let e=[j,...ue.filter(e=>e>j+1e-6&&e<M-1e-6),M],t=$o.share,n=0;for(let r=0;r+1<e.length;r++){let i=Math.max(1,Math.round((e[r+1]-e[r])/$o.panel));for(let o=0;o<i;o++){let c=e[r]+(e[r+1]-e[r])*o/i,l=e[r]+(e[r+1]-e[r])*(o+1)/i,f=ke(c),p=ke(l),m=l<=Ue+1e-6;m&&(We=Math.max(We,l));let h=m?Math.min(f,Ve):f,g=m?Math.min(p,Ve):p,_=u(c,l)-.3;for(let e of d)e.s1>c&&e.s0<l&&(_=Math.min(_,e.y-.3));let v=(e,t,n)=>{let r=a.at(e,t);return[r[0],n,r[1]]},y=K(G.cladding[[0,2,1,3,2,0,3,1][n++%8]]),b=S([a.at(c,1)[0]-a.at(c,0)[0],0,a.at(c,1)[1]-a.at(c,0)[1]]),x=S([a.at(l,0)[0]-a.at(c,0)[0],0,a.at(l,0)[1]-a.at(c,0)[1]]),C=m?Math.min(f,Ve+$o.entranceStorey):f,w=m?Math.min(p,Ve+$o.entranceStorey):p;if(F.poly([v(c,t,_),v(c,t,C),v(l,t,w),v(l,t,_)],void 0,{normal:b,color:m?K(G.headTimber[[0,2,1,3,2,0,3,1][n%8]]):y}),m){let e=(C+w)/2-1.45;F.poly([v(c,t+.008/a.width(c),e-.012),v(c,t+.008/a.width(c),e+.012),v(l,t+.008/a.width(l),e+.012),v(l,t+.008/a.width(l),e-.012)],void 0,{normal:b,color:K(G.headJoint)})}if(C<f-.01||w<p-.01){let e=(C+f)/2,n=(w+p)/2;F.poly([v(c,t,C),v(l,t,w),v(l,t,n),v(c,t,e)],void 0,{normal:b,color:K(G.screen[0])}),F.poly([v(c,t,e),v(l,t,n),v(l,t,p),v(c,t,f)],void 0,{normal:b,color:K(G.screen[1])}),P(F,v(c,t,(C+f)/2),x,s,b,[.05,(f-C)/2,.06],K(G.mullion))}if(F.poly([v(c,0,_),v(l,0,_),v(l,0,g),v(c,0,h)],void 0,{normal:[-b[0],0,-b[2]],color:y}),F.poly([v(c,0,f),v(l,0,p),v(l,t,p),v(c,t,f)],void 0,{facing:[0,1,0],color:m?K(G.screen[1]):y}),(h<f-.01||g<p-.01)&&(F.poly([v(c,0,h),v(c,0,f),v(l,0,p),v(l,0,g)],void 0,{normal:[-b[0],0,-b[2]],color:K(G.screen[1])}),P(F,(e=>[e[0]-b[0]*.06,e[1],e[2]-b[2]*.06])(v(c,0,(h+f)/2)),x,s,b,[.05,(f-h)/2,.06],K(G.mullion))),o===0&&r===0||o===i-1&&r===e.length-2){let e=o===0&&r===0?c:l,n=e===c?f:p,i=e===c?h:g,a=e===c?-1:1,s=[x[0]*a,0,x[2]*a];F.poly([v(e,0,_),v(e,t,_),v(e,t,i),v(e,0,i)],void 0,{normal:s,color:y}),n>i+.01&&F.poly([v(e,0,i),v(e,t,i),v(e,t,n),v(e,0,n)],void 0,{normal:s,color:K(G.screen[1])})}let T=(e,n)=>t+n/a.width(e);{let e=C,n=w;F.poly([v(c,T(c,.012),_),v(c,T(c,.012),e-.28),v(c+.03,T(c,.012),e-.28),v(c+.03,T(c,.012),_)],void 0,{normal:b,color:K(G.joint)}),F.poly([v(c,t+.025/a.width(c),e-.28),v(c,t+.025/a.width(c),e),v(l,t+.025/a.width(l),n),v(l,t+.025/a.width(l),n-.28)],void 0,{normal:b,color:K(G.coping)}),F.poly([v(c,t+.025/a.width(c),e-.28),v(l,t+.025/a.width(l),n-.28),v(l,t,n-.28),v(c,t,e-.28)],void 0,{facing:[0,-1,0],color:K(G.coping)})}Fe.panels.push({s0:c,s1:l,y0:_,top0:f,top1:p})}}{let e=d[0],t=As.entrance,n=Math.max(j,1),r=Math.min(e.s1,t),i=e.y,o=(e,t,n)=>{let r=a.at(e,t);return[r[0],n,r[1]]},c=$o.share,l=(e,t)=>c+t/a.width(e),u=S([a.at(n,1)[0]-a.at(n,0)[0],0,a.at(n,1)[1]-a.at(n,0)[1]]),f=S([a.at(r,0)[0]-a.at(n,0)[0],0,a.at(r,0)[1]-a.at(n,0)[1]]),p=(e,t,n,r,i,a,s=u)=>F.poly([o(e,l(e,n),r),o(e,l(e,n),i),o(t,l(t,n),i),o(t,l(t,n),r)],void 0,{normal:s,color:K(a)}),h=2.6,g=(n+r)/2,x=K(G.doorFrame);{let e=Math.max(j,.2),n=Math.min(t+1.4,M),r=i+2.85;p(e,n,.008,i,r-.3,G.portalTones[0]);for(let t=i+.95;t<r-.2;t+=.95)p(e,n,.01,t-.015,t+.015,G.headJoint);for(let t of[e+.6,n-.6])p(t-.015,t+.015,.01,i,r,G.headJoint)}let C=(e,t,n,r)=>{let a=F.count,o=G.lobby,s=[n,i+ls[0],i+ls[1],i+ls[2],r];for(let i=0;i<4;i++)if(s[i+1]>s[i]){let a=F.count;p(e,t,.02,Math.max(s[i],n),Math.min(s[i+1],r),o[i]),i<2&&b.push([a,F.count])}let c=(e+t)/2,l=(t-e)*.25,u=F.count;p(c-l,c+l,.022,i+ls[1],i+ls[1]+1.1,G.lobbyInner),v.push([u,F.count]),b.push([u,F.count]),E=i;let d=F.count;p(e,t,.022,i+ls[2]-.1,i+ls[2],G.lobbyLight),y.push([d,F.count]),m.push([a,F.count]),_.push([a,F.count])},D=jo;for(let[e,t]of[[n+.08,g-.03],[g+.03,r-.08]]){C(e,t,i,i+h),p(e,t,.025,i,i+.28,G.doorFrame),P(F,o((e+t)/2,l((e+t)/2,.07),i+1.05),f,s,u,[(t-e)/2-.12,.025,.025],x),P(F,o((e+t)/2,l((e+t)/2,D.proud/2+.01),i+h-D.rail),f,s,u,[(t-e)/2,D.rail,D.proud/2],x);{let n=Oo,r=K(n.tone),a=i+.28,c=i+h-2*D.rail;for(let i of[e+n.stile,t-n.stile])P(F,o(i,l(i,n.proud/2+.01),(a+c)/2),f,s,u,[n.stile,(c-a)/2,n.proud/2],r);P(F,o((e+t)/2,l((e+t)/2,n.proud/2+.01),a+n.bottom),f,s,u,[(t-e)/2,n.bottom,n.proud/2],r),Ie++}{let n=e<g?t-.14:e+.14,r=Io;P(F,o(n,l(n,D.proud+.05),i+D.pullAt),f,s,u,[D.pull[1],D.pull[0],D.pull[1]],K(Mo));for(let e of[-1,1])P(F,o(n,l(n,(.025+D.proud+.05)/2),i+D.pullAt+e*(D.pull[0]-r.from)),f,s,u,[r.half,r.half,(D.proud+.05-.025)/2],K(Mo))}}for(let e of[n+.04,r-.04])P(F,o(e,l(e,.06),i+h/2+.04),f,s,u,[D.jamb,1.34,.06],x);P(F,o(g,l(g,.04),i+h/2),f,s,u,[.03,h/2,.03],x),P(F,o(g,l(g,.06),i+h+.06),f,s,u,[(r-n)/2+.02,.08,.06],x);let O=Math.max(j,.2),k=Math.min(t+1.4,M),A=k-ms,ee=i+2.85,te=i+3.85,N=S([u[0],.35,u[2]]),ne=F.count,re=hs,ie=ee-.3+ds;for(let e=0;e<re.cols;e++)for(let[t,n]of[[ie,(ee+te)/2],[(ee+te)/2,te]])p(O+(A-O)*e/re.cols,O+(A-O)*(e+1)/re.cols,us,t,n,G.lightBox,N);T[0]=F.count,F.poly([o(O,l(O,0),ee-.3),o(A,l(A,0),ee-.3),o(A,l(A,.505),ee-.3),o(O,l(O,.505),ee-.3)],void 0,{facing:[0,-1,0],normals:[,,,,].fill(u),color:K(G.trim)}),T[1]=F.count;let ae=F.count;for(let[e,t,n,r]of[[O,A,ee-.3,ie],[O,A,te-fs[0],te],[O,O+fs[1],ie,te],[A-fs[1],A,ie,te]])p(e,t,.505,n,r,G.trim,N);F.poly([o(O,l(O,0),te),o(A,l(A,0),te),o(A,l(A,us),te),o(O,l(O,us),te)],void 0,{facing:[0,1,0],color:K(G.trim)});for(let e of[O,A])F.poly([o(e,l(e,0),ee-.3),o(e,l(e,us),ee-.3),o(e,l(e,us),te),o(e,l(e,0),te)],void 0,{normal:e===O?[-f[0],0,-f[2]]:f,color:K(G.trim)});Be={box:[ne,ae],end:F.count,origin:a.at(O,0),along:f,length:A-O,F0:ee,F1:te};{let e=k-.35;w[0]=F.count,P(F,o(e,l(e,.07),i+1.425),f,s,u,[.18,1.125,.07],K(G.fascia)),w[1]=F.count;{let t=S([u[0],.9,u[2]]),n=K(G.signGreen),r=K(G.signEdge),a=.145;for(let[s,c,u,d]of[[e-.17,e,r,n],[e,e+.17,n,r]])F.poly([o(s,l(s,a),i+.45),o(s,l(s,a),i+2.48),o(c,l(c,a),i+2.48),o(c,l(c,a),i+.45)],void 0,{normal:t,colors:[u,u,d,d]})}}Re={v0:ne,v1:F.count,F0:ee,F1:te};{let e=k-.35,t=r+.12,n=e-.28;if(n-t>.3){C(t,n,i+.1,i+h);for(let[a,c,d]of[[r+.02,t+.01,.06],[n-.01,e-.18,.07]]){let e=(a+c)/2;P(F,o(e,l(e,d),i+h/2+.05),f,s,u,[(c-a)/2,1.35,d],x)}P(F,o((t+n)/2,l((t+n)/2,.05),i+h+.06),f,s,u,[(n-t)/2+.07,.06,.05],x),ze=n-t}}Le={s0:n,s1:r,y:i,doorHeight:h,sidelight:ze}}for(let e=j+2;e<M-.5;e+=4){let t=ke(e)-.35;He.push(e);for(let n of[$o.share,.97]){let r=a.at(e,n),i=F.count;P(F,[r[0],t,r[1]],S([a.at(e+1,0)[0]-a.at(e,0)[0],0,a.at(e+1,0)[1]-a.at(e,0)[1]]),s,S([a.at(e,1)[0]-a.at(e,0)[0],0,a.at(e,1)[1]-a.at(e,0)[1]]),[.22,.08,.12],K(G.lamp)),h.push([i,F.count])}}}let Ge={area:0,windows:0,s0:1/0,s1:-1/0,pilasters:0,quoins:0,returns:0},Ke=F.count;if(n.hotel&&F!==e){let e=n.hotel,t=.003,r=.97,i=e=>S([a.at(e,0)[0]-a.at(e,1)[0],0,a.at(e,0)[1]-a.at(e,1)[1]]),o=(e,t,n)=>{let i=a.at(e,r-t/a.width(e));return[i[0],n,i[1]]},s=t=>{let n=a.at(t,1+.6/a.width(t));return e.some(e=>Ns(n,e))},c=e=>{let t=d.find(t=>e>=t.s0-1e-9&&e<=t.s1+1e-9)??d.at(-1),n=p.find(t=>e>=t.s0&&e<=t.s1);return n?n.y0+(n.y1-n.y0)*(e-n.s0)/(n.s1-n.s0):t.y},l=F,u=(e,t,n,r,a,s,c,u)=>{let d=i((e+t)/2),f=S([d[0],.55,d[2]]);l.poly([o(e,c,n),o(t,c,r),o(t,c,s),o(e,c,a)],void 0,{normal:f,color:K(u)})};for(let e=0;e<a.length-1e-6;e+=1){let n=Math.min(a.length,e+1);if(!s((e+n)/2))continue;let r=c(e)+1,i=c(n)+1,o=ke(e)-.05,l=ke(n)-.05;if(o-r<.3||l-i<.3)continue;u(e,n,r,i,o,l,t,G.skin),Ge.area+=(n-e)*((o-r+l-i)/2),Ge.s0=Math.min(Ge.s0,e),Ge.s1=Math.max(Ge.s1,n);let d=Qo,f=d.channel;for(let t=N.top+.6*Math.ceil((Math.max(r,i)-N.top)/.6);t<Math.min(o,l)-.1;t+=.6){u(e,n,t-f,t-f,t+f,t+f,.007,G.skinJoint),t-f-d.arris>=Math.max(r,i)&&u(e,n,t-f-d.arris,t-f-d.arris,t-f,t-f,.007,G.skinArris);let a=Math.round((t-N.top)/.6)%2?.6:0;for(let r=Math.ceil((e-a)/1.2)*1.2+a;r<n-1e-6;r+=1.2)r>e+1e-6&&t+.56<Math.min(o,l)&&u(r-d.perpend,r+d.perpend,t+f,t+f,t+.6-f,t+.6-f,.007,G.skinJoint)}}for(let e=1.5;e<=a.length-1;e+=3){if(!s(e))continue;let t=e-.55,n=e+.55,r=Math.max(N.top+.4,c(e)+1.6),i=r+2.4;i>Math.min(ke(t),ke(n))-.4||(u(t-.12,n+.12,r-.12,r-.12,i+.12,i+.12,.009000000000000001,G.skinSurround),u(t,n,r,r,(r+i)/2,(r+i)/2,.012,G.skinGlass[0]),u(t,n,(r+i)/2,(r+i)/2,i,i,.012,G.skinGlass[1]),u(e-.025,e+.025,r,r,i,i,.015,G.skinBar),u(t,n,r+1.6,r+1.6,r+1.65,r+1.65,.015,G.skinBar),Ge.windows++)}let f=e=>{let t=l.normals;for(let n=e;n<l.count;n++){let e=t[3*n],r=t[3*n+1],i=t[3*n+2];if(Math.abs(r)>.5)continue;let a=Math.hypot(e,r+.55,i);t[3*n]=e/a,t[3*n+1]=(r+.55)/a,t[3*n+2]=i/a}},m=l.count;for(let e of Number.isFinite(Ge.s0)?[Ge.s0,Ge.s1]:[]){let n=e===Ge.s0?1:-1,o=e+n*.225,s=i(o),u=S([a.at(o+.5,r)[0]-a.at(o,r)[0],0,a.at(o+.5,r)[1]-a.at(o,r)[1]]),d=c(o)+1,f=ke(o)-.05,p=e=>a.at(o,r-(t+e)/a.width(o));{let e=p(.06);P(l,[e[0],(d+f)/2,e[1]],u,[0,1,0],s,[.225,(f-d)/2,.06],K(G.skin)),Ge.pilasters++}for(let e=d,t=0;e+.3<f;e+=.6,t++){let i=t%2?.21:.3,c=a.at(o-n*(.225-i),r-.08800000000000001/a.width(o)),d=Math.min(e+.57,f);P(l,[c[0],(e+.03+d)/2,c[1]],u,[0,1,0],s,[i,(d-e-.03)/2,.085],K(G.skinSurround)),Ge.quoins++}}if(Number.isFinite(Ge.s0)){let n=Ge.s0,r=a.at(n,1),i=S([a.at(n+1,.5)[0]-a.at(n,.5)[0],0,a.at(n+1,.5)[1]-a.at(n,.5)[1]]);for(let o of e){let e=o.findIndex(e=>Math.hypot(e[0]-r[0],e[1]-r[1])<1.5);if(e<0)continue;let s=o[e],c=[o[(e+1)%o.length],o[(e+o.length-1)%o.length]].map(e=>S([e[0]-s[0],0,e[1]-s[1]])).sort((e,t)=>Math.abs(e[0]*i[0]+e[2]*i[2])-Math.abs(t[0]*i[0]+t[2]*i[2]))[0],u=[-i[0],0,-i[2]],f=S([u[0]-c[0]*(u[0]*c[0]+u[2]*c[2]),0,u[2]-c[2]*(u[0]*c[0]+u[2]*c[2])]),p=d[0].y-.05,m=ke(n)-.05,h=-.25,g=.65/2,_=[s[0]+c[0]*g+f[0]*.075,(p+m)/2,s[1]+c[2]*g+f[2]*.075];P(l,_,c,[0,1,0],f,[1.15/2,(m-p)/2,.075],K(G.skin)),Ge.returns++;{let e=S([a.at(n,0)[0]-a.at(n,1)[0],0,a.at(n,0)[1]-a.at(n,1)[1]]),o=(r[0]-s[0])*i[0]+(r[1]-s[1])*i[2],c=.030000000000000027*a.width(n)+t+.06;P(l,[s[0]+i[0]*(o-.1)/2+e[0]*c/2,(p+m)/2,s[1]+i[2]*(o-.1)/2+e[2]*c/2],i,[0,1,0],e,[(o+.2)/2,(m-p)/2,c/2],K(G.skin))}for(let e=p,t=0;e+.3<m;e+=.6,t++){let n=t%2?.3:.45,r=[s[0]+c[0]*(h+n)+f[0]*.16,0,s[1]+c[2]*(h+n)+f[2]*.16],i=Math.min(e+.57,m);P(l,[r[0],(e+.03+i)/2,r[2]],c,[0,1,0],f,[n,(i-e-.03)/2,.01],K(G.skinSurround)),Ge.quoins++}break}}f(m)}let qe=F.count,Je=[],Ye=[],Xe=[3.3,4.9,3.95],Ze=[.1,.62,.86],Qe=[0,0],$e=e=>{let t=ne.find(t=>t.s0===d[0].s0&&t.s1===d[0].s1&&e>=t.t0-1e-9&&e<=t.t1+1e-9);return t?t.y:d[0].y};if(F!==e)for(let[e,t]of d.entries()){if(t.flight||t.s1-t.s0<i.landing-1e-6)continue;let n=i.stairs.map(([e,t])=>(e+t)/2),r=i.escalator.map(([e,t])=>(e+t)/2),o=e===0?[...Ze.map(e=>[1.2,e]),...Ze.map(e=>[Xe[0],e]),...r.map(e=>[Xe[2],e]),...Ze.map(e=>[Xe[1],e])]:n.map(e=>[(t.s0+t.s1)/2,e]);if(e===0){let e=F.count,n=t.s1-1,r=[2,...[...Array(8).keys()].map(e=>t.s1-1-e).filter(e=>e>2.05&&e<n-.05).sort((e,t)=>e-t),n];for(let[e,n]of[[.03,$o.share>.03?$o.share:.03],[$o.share,xs],[xs,.8],[.8,.97]]){if(n-e<1e-6)continue;let i=$e((e+n)/2)+.001,o=(e,t)=>{let n=a.at(e,t);return[n[0],i,n[1]]},s=[e,...[...[,,,,,,].keys()].map(e=>.03+.94*(e+1)/7).filter(t=>t>e+1e-6&&t<n-1e-6),n];for(let e=0;e+1<r.length;e++)for(let n=0;n+1<s.length;n++){let[i,a,c,l]=[r[e],r[e+1],s[n],s[n+1]];F.poly([o(i,c),o(a,c),o(a,l),o(i,l)],void 0,{facing:[0,1,0],color:K(Cs(t.s1,(i+a)/2,(c+l)/2))})}if(i>t.y+.01){let o=K(G.pavingJoint),c=i+.002,l=(e,t)=>{let n=a.at(e,t);return[n[0],c,n[1]]},u=Po.half,d=u/a.width(t.s1/2);for(let t of r.slice(1,-1))F.poly([l(t-u,e),l(t+u,e),l(t+u,n),l(t-u,n)],void 0,{facing:[0,1,0],color:o});for(let e of s.slice(1,-1))F.poly([l(r[0],e-d),l(r.at(-1),e-d),l(r.at(-1),e+d),l(r[0],e+d)],void 0,{facing:[0,1,0],color:o})}}Qe=[e,F.count]}for(let[n,r]of o){let i=e===0&&n>2,o=a.at(n,r),s=(i?$e(r):t.y)+(i?.002:.006),c=F.count,l=i?$e(r)===t.y?.6:.45:.85,u=e=>{let t=2*Math.PI*e/16,i=a.at(Math.max(0,Math.min(a.length,n+l*Math.cos(t))),r+l*Math.sin(t)/a.width(n));return[i[0],s,i[1]]};if(e!==0)for(let e=0;e<16;e++)F.poly([[o[0],s,o[1]],u(e+1),u(e)],void 0,{facing:[0,1,0],color:K(G.paving)});else{let e=a.width(n),i=(e,t,n)=>{let r=[],i=[];for(let a=0;a<e.length;a++){let o=e[a],s=e[(a+1)%e.length],c=o[t]-n,l=s[t]-n;if((c<=0?r:i).push(o),c*l<0){let e=c/(c-l),t=[o[0]+(s[0]-o[0])*e,o[1]+(s[1]-o[1])*e];r.push(t),i.push(t)}}return[r,i]},o=t=>{let i=2*Math.PI*t/16;return[Math.max(0,Math.min(a.length,n+l*Math.cos(i))),r+l*Math.sin(i)/e]},c=Array.from({length:16},(e,t)=>[[n,r],o(t+1),o(t)]);for(let e=Math.ceil(t.s1-n-l);e<=Math.floor(t.s1-n+l);e++)c=c.flatMap(n=>i(n,0,t.s1-e)).filter(e=>e.length>=3);for(let t=1;t<7;t++){let n=.03+.94*t/7;Math.abs(n-r)<l/e&&(c=c.flatMap(e=>i(e,1,n)).filter(e=>e.length>=3))}for(let e of c){let n=e.reduce((t,n)=>[t[0]+n[0]/e.length,t[1]+n[1]/e.length],[0,0]);F.poly(e.map(([e,t])=>{let n=a.at(e,t);return[n[0],s,n[1]]}),void 0,{facing:[0,1,0],color:K(Cs(t.s1,n[0],n[1]))})}}Je.push({v0:c,v1:F.count,x:o[0],y:s,z:o[1],near:i,r:l,cut:e===0})}}let et=[];if(F!==e){let e=d[0],t=e.s1-1,n=bs,r=i.escalator,o=(e,t,n,r)=>{let i=[n,...[xs,.8].filter(e=>e>n+1e-6&&e<r-1e-6),r];for(let n=0;n+1<i.length;n++)et.push({s0:e,s1:t,t0:i[n],t1:i[n+1]})};for(let[t,r]of i.stairs)o(e.s1-n.back-n.depth,e.s1-n.back,t,r);o(t-.9-n.depth,t-.9,r[0][0],r[r.length-1][1]);for(let e of et){let t=Math.max(1,Math.round((e.s1-e.s0)/n.cell)),r=a.width((e.s0+e.s1)/2),i=Math.max(1,Math.round((e.t1-e.t0)*r/n.cell)),o=F.count;for(let n=0;n<t;n++)for(let r=0;r<i;r++){let o=e.s0+(e.s1-e.s0)*n/t,s=e.s0+(e.s1-e.s0)*(n+1)/t,c=e.t0+(e.t1-e.t0)*r/i,l=e.t0+(e.t1-e.t0)*(r+1)/i,u=$e((c+l)/2)+.0025,d=(e,t)=>{let n=a.at(e,t);return[n[0],u,n[1]]};F.poly([d(o,c),d(s,c),d(s,l),d(o,l)],void 0,{facing:[0,1,0],color:K(n%2?Ss:G.tactile)})}Ye.push([o,F.count])}}let I=new Float32Array(F.count*2);if(F!==e&&M>j){let e=[],t=[G.screen[0],G.screen[1],G.mullion].map(K);for(let t=0;t<=a.length+1e-9;t+=.25)e.push(a.at(Math.min(t,a.length),0));for(let r=0;r<F.count;r++){let i=F.positions[3*r],o=F.positions[3*r+1],s=F.positions[3*r+2],c=0,l=1/0;for(let t=0;t<e.length;t++){let n=(e[t][0]-i)**2+(e[t][1]-s)**2;n<l&&(l=n,c=t)}let u=Math.min(c*.25,a.length);if(I[2*r]=u,I[2*r+1]=ke(u)-o,n.glow?.some(([e,t])=>r>=e&&r<t))I[2*r]=2,I[2*r+1]=0;else{{let e=C.find(([e,t])=>r>=e&&r<t);if(e){let t=Math.min(ps.max,ps.fall*Math.max(0,e[3]+.25-o)+ps.along*Math.max(0,u-e[2]));I[2*r]=Pu(2,ps.fill),I[2*r+1]=8+t;continue}}if(me.some(([e,t])=>r>=e&&r<t)){let e=Math.max(0,u-Vo.s),[t,n]=Wo.fill,i=he.find(([e,t])=>r>=e&&r<t),a=i?Math.max(0,Math.min(1,(i[2]-o)/i[3])):0;I[2*r]=Pu(2,t+(n-t)*Math.min(1,e/Wo.fade)),I[2*r+1]=Wo.top+Wo.deeper*e+Fo.deeper*a}else if(h.some(([e,t])=>r>=e&&r<t))I[2*r]=2,I[2*r+1]=u<Jo.to?Jo.depth:Go;else if(t.some(e=>Math.abs(F.colors[3*r]-e[0])<1e-6&&Math.abs(F.colors[3*r+1]-e[1])<1e-6&&Math.abs(F.colors[3*r+2]-e[2])<1e-6)&&u<Ue+1)I[2*r]=2,I[2*r+1]=qo;else if(r>=Ke&&r<qe&&!m.some(([e,t])=>r>=e&&r<t))I[2*r]=u,I[2*r+1]=Ko[0]+Math.max(0,ke(u)-o)*Ko[1];else{{let e=je.find(e=>r>=e.v0&&r<e.v1);if(e){let t=[F.normals[3*r],F.normals[3*r+2]],n=e.across,i=Math.max(0,e.s-Vo.s),[a,s]=Wo.fill;I[2*r]=Pu(2+Wo.turn*(1-Math.min(1,Math.abs(t[0]*n[0]+t[1]*n[2])/Math.max(1e-6,Math.hypot(t[0],t[1])))),a+(s-a)*Math.min(1,i/Wo.fade)),I[2*r+1]=Wo.top+(Wo.foot-Wo.top)*Math.max(0,Math.min(1,(e.y1-o)/(e.y1-e.y0)))+Wo.deeper*i;continue}}if(Be&&r>=Be.box[0]&&r<Be.end){let e=Be,t=Math.max(0,Math.min(1,((i-e.origin[0])*e.along[0]+(s-e.origin[1])*e.along[2])/e.length));[I[2*r],I[2*r+1]]=gs(t,o,e.F0,e.F1,r<e.box[1]),r>=T[0]&&r<T[1]&&(I[2*r+1]=6)}else r>=w[0]&&r<w[1]?(I[2*r]=3*u,I[2*r+1]=Math.max(0,Re.F0-o)*4+3):y.some(([e,t])=>r>=e&&r<t)?(I[2*r]=2,I[2*r+1]=_s):r>=Re.v0&&r<Re.v1||m.some(([e,t])=>r>=e&&r<t)?(I[2*r]=2,I[2*r+1]=g.some(([e,t])=>r>=e&&r<t)?cs:_.some(([e,t])=>r>=e&&r<t)?ys(o-E,v.some(([e,t])=>r>=e&&r<t)):3.2,b.some(([e,t])=>r>=e&&r<t)&&(I[2*r]+=Mu.flag)):u<Ue&&l>.01&&o<=Re.F1+.01&&(I[2*r]=3*u,I[2*r+1]=Math.max(0,Re.F0-o)*4+3)}}}for(let e=Qe[0];e<Qe[1];e++)I[2*e]=2,I[2*e+1]=vs;for(let[e,t]of Ye)for(let n=e;n<t;n++){let e=vs,t=F.positions[3*n],r=F.positions[3*n+2];for(let n of Je)n.near&&(e=Math.min(e,.3+8.899999999999999*Math.min(1,Math.hypot(t-n.x,r-n.z)/n.r)));I[2*n]=2,I[2*n+1]=e}for(let e of Je)for(let t=e.v0;t<e.v1;t++){let n=Math.abs(F.positions[3*t]-e.x)<1e-6&&Math.abs(F.positions[3*t+2]-e.z)<1e-6;if(I[2*t]=n||e.near?2:2.9,I[2*t+1]=n||!e.near?.3:vs,e.cut){let n=Math.min(1,Math.hypot(F.positions[3*t]-e.x,F.positions[3*t+2]-e.z)/e.r);I[2*t]=e.near?2:2+.9*n,I[2*t+1]=e.near?.3+8.899999999999999*n:.3}}}Fe.glassTo=We;let tt=Fs??[];return Fs=null,{frame:a,treads:d,flights:p,canopy:ue.map((e,t)=>({s:e,y:de[t]})),trees:Ee,wall:{...Fe,inward:$o.share},plinths:ne,lamps:He,pool:I,grid:{along:a.width(a.length/2)*.96/Bo.strips,across:ts,beams:ye,diagonals:ge,braces:_e,paneBars:ve},fan:xe,skin:Ge,floorPools:Je,tactile:et,nearTree:Pe,escalator:{steps:D,combs:O,newel:es,flat:k,heads:A,indicatorAt:ce,indicators:ie,stairPosts:ae,sides:oe},entrance:Le,lining:N,struts:tt,doorLeafFrames:Ie}}var Rs={fixingOnFin:!0},zs={ribs:8,edge:0,gather:.4,wave:.3,front:3.6,soffit:2.45,fixing:.9,fascia:.75,waves:1.5,reach:0,slot:.25,spine:[.09,.8,6],back:1.6};function Bs(e,t,n,r,i,a,o,s,c){let l=zs.ribs,u=(e,t,r)=>{let i=n.at(e,t);return[i[0],r,i[1]]},d=S((()=>{let e=n.at(r,.5),t=n.at(r+1,.5);return[e[0]-t[0],0,e[1]-t[1]]})()),f=e=>.02+.96*e/l,p=e=>.5+(f(e)-.5)*zs.gather,m=e=>c+zs.front+zs.wave*Math.sin(2*Math.PI*zs.waves*(e-.02)/.96),h=(e,t)=>{let n=f(e),a=p(e),c=u(r,n,m(n)),l=[c[0]+d[0]*zs.reach,c[1],c[2]+d[2]*zs.reach],h=u(i,a,o+s(a));return[l[0]+(h[0]-l[0])*t,l[1]+(h[1]-l[1])*t,l[2]+(h[2]-l[2])*t]},g=e=>h(e,0),_=e=>h(e,1),v=zs.reach/(zs.reach+i-r),y=K(G.fanGlass[0]),b=K(G.fanGlass[1]),x=K(G.fanEdge),C=K(G.fixing);for(let t=0;t<l;t++){let n=t+zs.slot,r=t+1-zs.slot,i=[h(n,0),h(r,0),h(r,1),h(n,1)],a=t%2?b:y;e.poly(i,void 0,{facing:[0,1,0],color:a}),e.poly([...i].reverse(),void 0,{normal:[0,1,0],color:a});let o=h(n,0),s=h(r,0);if(e.poly([o,s,[s[0],s[1]-.07,s[2]],[o[0],o[1]-.07,o[2]]],void 0,{normal:d,color:x}),zs.edge>0){let t=(r-n)*zs.edge,i=e=>[e[0],e[1]+.01,e[2]];for(let[a,o]of[[n,n+t],[r-t,r]]){let t=[h(a,0),h(o,0),h(o,1),h(a,1)].map(i);e.poly(t,void 0,{facing:[0,1,0],color:C})}}}for(let e=0;e<=l;e++){let n=Math.max(0,e-zs.slot),r=Math.min(l,e+zs.slot);t.poly([h(n,0),h(r,0),h(r,1),h(n,1)],void 0,{facing:[0,1,0]})}t.poly([g(0),_(0),u(i,.02,o+s(.02))],void 0,{facing:[0,1,0]}),t.poly([g(l),u(i,.98,o+s(.98)),_(l)],void 0,{facing:[0,1,0]});let w=0,T=K(G.fin),E=K(G.fixing);for(let t=0;t<=l;t++){let n=g(t),r=_(t),i=S([r[0]-n[0],r[1]-n[1],r[2]-n[2]]),a=S([-i[2],0,i[0]]),o=Math.hypot(r[0]-n[0],r[1]-n[1],r[2]-n[2]),s=S([a[1]*i[2]-a[2]*i[1],a[2]*i[0]-a[0]*i[2],a[0]*i[1]-a[1]*i[0]]),c=s[1]<0?[-s[0],-s[1],-s[2]]:s;P(e,[(n[0]+r[0])/2-c[0]*.07,(n[1]+r[1])/2-c[1]*.07,(n[2]+r[2])/2-c[2]*.07],i,c,a,[o/2,.06,.05],T);for(let t=.35;t<o-.2;t+=zs.fixing){let r=[n[0]+i[0]*t-c[0]*.02,n[1]+i[1]*t-c[1]*.02,n[2]+i[2]*t-c[2]*.02];P(e,r,i,c,a,[.1,.03,.1],Rs.fixingOnFin?T:E),w++}}let[D,O,k]=zs.spine,A=l/2,j=e=>{let t=h(A,e);return[t[0],t[1]+.15+O*Math.sin(Math.PI*e),t[2]]},M=0;for(let t=0;t<k;t++)if(Is(e,j(t/k),j((t+1)/k),D,8,T),M++,t>0){let n=j(t/k),r=h(A,t/k);Is(e,n,[r[0],r[1]+.02,r[2]],D*.4,6,T)}let ee=K(G.fanFascia),te=(e,t)=>{let n=h(e,v);return[n[0],t?c+zs.soffit:n[1]-.1,n[2]]},N=e=>[e[0]-d[0]*.15,e[1],e[2]-d[2]*.15];for(let t=0;t<24;t++){let n=l*t/24,r=l*(t+1)/24;e.poly([te(n,zs.fascia),te(r,zs.fascia),te(r,0),te(n,0)],void 0,{normal:d,color:ee}),e.poly([N(te(n,zs.fascia)),N(te(r,zs.fascia)),te(r,zs.fascia),te(n,zs.fascia)],void 0,{facing:[0,-1,0],color:ee})}{let t=n.width(r),i=S([n.at(r,1)[0]-n.at(r,0)[0],0,n.at(r,1)[1]-n.at(r,0)[1]]);for(let[n,r]of[[0,-1],[l,1]]){let a=te(n,zs.fascia),o=te(n,0),s=[o[0],o[1]+.2,o[2]],c=e=>[e[0]+i[0]*r*.1*t,e[1],e[2]+i[2]*r*.1*t];e.poly(r>0?[a,c(a),c(s),s]:[c(a),a,s,c(s)],void 0,{normal:d,color:ee})}}return{ribs:l+1,fixings:w,s1:i,front:Array.from({length:l+1},(e,t)=>m(f(t))),spine:M}}var Vs=e=>e.toFixed(4),Hs=e=>`vec3(${e.map(Vs).join(`, `)})`,Us={gain:1.6,keep:.85,sat:1.25},Ws={fill:.016,grey:[.12,.11,.098],top:.18,soft:.05,topKeep:.35,pipeKeep:0},Gs=`vec3(0.2126, 0.7152, 0.0722)`;function Ks(){let e=Us;return`
// waverley-w40-tactile-night-begin (WAVERLEY_W40_TACTILE)
{
 vec3 w40Lit = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + totalEmissiveRadiance;
 float w40Al = max(dot(diffuseColor.rgb, ${Gs}), 1e-4);
 vec3 w40Hue = max(mix(vec3(1.0), diffuseColor.rgb / w40Al, ${Vs(e.sat)}), vec3(0.0));
 vec3 w40Own = dot(w40Lit, ${Gs}) * ${Vs(e.gain)} * w40Hue;
 vec3 w40Warm = w40Lit * ${Vs(e.gain)};
 vec3 w40Out = mix(w40Lit, mix(w40Warm, w40Own, ${Vs(e.keep)}), uW40Level);
 reflectedLight.directDiffuse = vec3(0.0);
 reflectedLight.indirectDiffuse = vec3(0.0);
 totalEmissiveRadiance = w40Out;
}
// waverley-w40-tactile-night-end`}function qs(){let e=We.face,t=Ws,n=Qe.lamp.map(t=>t+(1-t)*e.keep),r=N.pipe,i=le.platform-r.at+r.r,a=le.platform-r.at-r.r;return`
// waverley-w40-face-night-begin (WAVERLEY_W40_FACE)
{
 float w40Y = (cameraPosition - vViewPosition * mat3(viewMatrix)).y;
 float w40Pipe = smoothstep(${Vs(a-e.pipeSoft)}, ${Vs(a+e.pipeSoft)}, w40Y) * (1.0 - smoothstep(${Vs(i-e.pipeSoft)}, ${Vs(i+e.pipeSoft)}, w40Y));
 float w40Top = mix(1.0, ${Vs(t.topKeep)}, smoothstep(${Vs(le.platform-t.top-t.soft)}, ${Vs(le.platform-t.top)}, w40Y));
 totalEmissiveRadiance += uW40Level * ${Vs(t.fill)} * w40Top * mix(1.0, ${Vs(t.pipeKeep)}, w40Pipe) * ${Hs(n)} * ${Hs(t.grey)};
}
// waverley-w40-face-night-end`}function Js(e,t,n){return e.includes(t)?e.replace(t,()=>t+n):e}function Ys(e,t,n,r,i){for(let[a,o,s]of[[`waverley-platform-faces`,`// waverley-w39-face-night-end`,qs],[`waverley-platform-tactile`,`// waverley-w39-strip-night-end`,Ks]]){let c=e.getObjectByName(a)?.material;if(!c?.isMeshLambertMaterial)continue;let l=c.onBeforeCompile,u=c.customProgramCacheKey;c.onBeforeCompile=(e,r)=>{l.call(c,e,r),n()&&(e.uniforms.uW40Level=t,e.fragmentShader=Js(e.fragmentShader.replace(`#include <common>`,`#include <common>
uniform float uW40Level;`),o,s()))},c.customProgramCacheKey=()=>u.call(c)+(n()?`-w40-platforms-night`:``),r.includes(c)||r.push(c),c.needsUpdate=!0,i.push(()=>{c.onBeforeCompile=l,c.customProgramCacheKey=u,c.needsUpdate=!0})}}var q=e=>e.toFixed(4),Xs=e=>.2126*e[0]+.7152*e[1]+.0722*e[2],Zs=e=>`vec3(${e.map(t=>q(t/Xs(e))).join(`,`)})`,Qs={cool:[.9,1,1.12],warm:[1.22,1,.7],dark:[.5,.5],bar:2,pane:.9,px:[3,6]},$s={joints:5,width:.04,lift:1.6,px:[4,8],grade:.4,sky:[.84,1,1.3],skyMix:.6,far:[60,100]},ec={grey:[.9,1,1.25]};function tc(e,t){let n=ke.west,r=re.above,i=E.dist;return`  vec3 w49Eye = cameraPosition-${e};
  float w49Gate = ${t}*smoothstep(${q(n[0])},${q(n[1])},normalize(w49Eye).x)*smoothstep(${q(r[0])},${q(r[1])},w49Eye.y)*(1.0-smoothstep(${q(i[0])},${q(i[1])},length(w49Eye)));`}function nc(e){let t=Qs,n=e,r=xe,i=$s,a=A,o=a.pitch/2;return`// waverley-roofglass-w49-begin (wave 49, WAVERLEY_W49_ROOFGLASS)
if (abs(vStationLampNormal.x) > 0.10 && uStationLampSnow < 1.0) {
${tc(`vStationLampWorld`,`uStationLampLevel*(1.0-uStationLampSnow)`)}
  // wave 38's bar ruling recomputed (its block unchanged): the bar's share of this pixel, only where the pitch spans px[0]-px[1] px
  float w49U = vStationLampWorld.z/${q(n.period)};
  float w49Fw = max(fwidth(w49U),1e-4);
  float w49Wf = min(${q(n.width/n.period)},${q(n.maxPx)}*w49Fw);
  float w49A = w49U-0.5*w49Fw;
  float w49B = w49U+0.5*w49Fw;
  float w49C = clamp(((floor(w49B)*w49Wf+min(fract(w49B),w49Wf))-(floor(w49A)*w49Wf+min(fract(w49A),w49Wf)))/w49Fw,0.0,1.0);
  w49C *= 1.0-smoothstep(${q(1/t.px[1])},${q(1/t.px[0])},w49Fw);
${r.levels.map((e,t)=>`  float w49U${t} = vStationLampWorld.z/${q(e)};
  float w49F${t} = max(fwidth(w49U${t}),1e-5);
  float w49W${t} = min(0.45,max(${q(r.width/e)},${q(r.minPx)}*w49F${t}));
  float w49C${t} = clamp(((floor(w49U${t}+0.5*w49F${t})*w49W${t}+min(fract(w49U${t}+0.5*w49F${t}),w49W${t}))-(floor(w49U${t}-0.5*w49F${t})*w49W${t}+min(fract(w49U${t}-0.5*w49F${t}),w49W${t})))/w49F${t},0.0,1.0);
  float w49In${t} = 1.0-smoothstep(${q(1/r.px[1])},${q(1/r.px[0])},w49F${t});`).join(`
`)}
  // wave 39's ruling at its own resolve weights (its levels, widths and resolve recomputed; its block unchanged): the extra dark it leaves
  float w49D39 = mix(1.0,1.0-${q(1-t.dark[1])}*w49C0,w49In0)*mix(1.0,1.0-${q(1-t.dark[1])}*w49C1,w49In1*(1.0-w49In0))*mix(1.0,1.0-${q(1-t.dark[1])}*w49C2,w49In2*(1.0-w49In1));
  float w49L = dot(gl_FragColor.rgb,vec3(0.2126,0.7152,0.0722));
  float w49P = ${q(t.pane)}*w49L/max((1.0-${q(1-t.dark[0])}*w49C)*w49D39,0.05); // the pane's luma, the stack's dark bars divided back out
  // pass 2: the cross-joints, across each slope (constant x), J.joints per slope, their pitch faded in over J.px px
  float w49S = (vStationLampWorld.x-${q(a.phase)})/${q(o/i.joints)};
  float w49Fs = max(fwidth(w49S),1e-4);
  float w49Ws = min(${q(i.width/(o/i.joints))},2.0*w49Fs);
  float w49J = clamp(((floor(w49S+0.5*w49Fs)*w49Ws+min(fract(w49S+0.5*w49Fs),w49Ws))-(floor(w49S-0.5*w49Fs)*w49Ws+min(fract(w49S-0.5*w49Fs),w49Ws)))/w49Fs,0.0,1.0);
  w49J *= 1.0-smoothstep(${q(1/i.px[1])},${q(1/i.px[0])},w49Fs);
  // pass 2: where the bars have faded, the slope graded gutter to ridge (mean 1) and cooled toward a sky sheen at the ridge
  float w49Up = smoothstep(0.0,1.0,1.0-2.0*abs(fract((vStationLampWorld.x-${q(a.phase)})/${q(a.pitch)})-0.5));
  float w49Mid = smoothstep(${q(1/t.px[1])},${q(1/t.px[0])},w49Fw)*(1.0-smoothstep(${q(i.far[0])},${q(i.far[1])},length(w49Eye)));
  float w49Pg = w49P*(1.0+w49Mid*${q(i.grade)}*(2.0*w49Up-1.0));
  vec3 w49Pane = w49Pg*mix(${Zs(t.cool)},${Zs(i.sky)},w49Mid*w49Up*${q(i.skyMix)});
  vec3 w49Out = mix(mix(w49Pane,w49P*${q(i.lift)}*${Zs(t.warm)},w49J),w49P*${q(t.bar)}*${Zs(t.warm)},w49C);
  gl_FragColor.rgb = mix(gl_FragColor.rgb,w49Out,w49Gate);
}
// waverley-roofglass-w49-end`}function rc(e){let t=e=>`step(abs(vColor.r-${q(e)}),0.004)`,n=Pe.deck[0],r=Zs(ec.grey),i=e.tone[0],a=e.seams.light,o=e.seams.dark;return`// waverley-sheet-w49-begin (wave 49, WAVERLEY_W49_SHEET)
#ifdef USE_COLOR
if ((abs(vW22ValleyN.x) > 0.1 && vW22ValleyN.y > 0.5 && ${t(i)}+${t(a)}+${t(o)} > 0.5) || step(abs(vColor.r-${q(n)}),0.003)*step(abs(vColor.g-${q(n)}),0.003) > 0.5) {
${tc(`vW22ValleyWorld`,`uW22ValleyLevel`)}
  diffuseColor.rgb = mix(diffuseColor.rgb,dot(diffuseColor.rgb,vec3(0.2126,0.7152,0.0722))*${r},w49Gate);
  totalEmissiveRadiance = mix(totalEmissiveRadiance,dot(totalEmissiveRadiance,vec3(0.2126,0.7152,0.0722))*${r},w49Gate);
}
#endif
// waverley-sheet-w49-end`}var J=e=>e.toFixed(4),ic={glow:[.011,.28],lit:[.25,1],warm:[1.18,1,.78],see:[.2,.45],above:[1.2,3.2],dist:[320,460],edge:[.02,.16],bar:.45},ac={ref:[75,100],share:1.2,closed:.25,far:.8,fall:[30,160],ramp:1,crown:.6,joint:.6,lift:2.2};function oc(e){let t=ic,n=ac,r=ue,i=A,a=xe,o=Qs,s=$s,c=i.pitch/2,l=.2126*t.warm[0]+.7152*t.warm[1]+.0722*t.warm[2],u=(e,t,n,r)=>`  float w52U${e} = ${t};
  float w52F${e} = max(fwidth(w52U${e}),1e-5);
  float w52W${e} = ${n};
  float w52A${e} = w52U${e}-0.5*w52F${e};
  float w52B${e} = w52U${e}+0.5*w52F${e};
  w52Bar = max(w52Bar,(1.0-smoothstep(${J(1/r[1])},${J(1/r[0])},w52F${e}))*clamp(((floor(w52B${e})*w52W${e}+min(fract(w52B${e}),w52W${e}))-(floor(w52A${e})*w52W${e}+min(fract(w52A${e}),w52W${e})))/w52F${e},0.0,1.0));`;return`// waverley-roofglow-w52-begin (wave 52, WAVERLEY_W52_ROOFGLOW; wave 53, WAVERLEY_W53_ROOFGLOW)
if (abs(vStationLampNormal.x) > 0.10 && uStationLampSnow < 1.0) {
  vec3 w52Eye = cameraPosition-vStationLampWorld;
  float w52Cos = abs(dot(normalize(vStationLampNormal),normalize(w52Eye)));
  float w52Gate = uStationLampLevel*(1.0-uStationLampSnow)*smoothstep(${J(t.see[0])},${J(t.see[1])},w52Cos)
    *smoothstep(${J(t.above[0])},${J(t.above[1])},w52Eye.y)*(1.0-smoothstep(${J(t.dist[0])},${J(t.dist[1])},length(w52Eye)));
  // 0 at the gutter, 1 at the ridge, on either slope
  float w52Up = 1.0-2.0*abs(fract((vStationLampWorld.x-${J(i.phase)})/${J(i.pitch)})-0.5);
  float w52Slope = smoothstep(${J(t.edge[0])},${J(t.edge[1])},w52Up)*smoothstep(${J(t.edge[0])},${J(t.edge[1])},1.0-w52Up);
  float w52Bar = 0.0;
${u(`r`,`vStationLampWorld.z/${J(e.period)}`,`min(${J(e.width/e.period)},${J(e.maxPx)}*w52Fr)`,o.px)}
${a.levels.map((e,t)=>u(`b${t}`,`vStationLampWorld.z/${J(e)}`,`min(0.45,max(${J(a.width/e)},${J(a.minPx)}*w52Fb${t}))`,a.px)).join(`
`)}
  float w53Bars = w52Bar;
${u(`j`,`(vStationLampWorld.x-${J(i.phase)})/${J(c/s.joints)}`,`min(${J(s.width/(c/s.joints))},2.0*w52Fj)`,s.px)}
  // wave 53: the pendant rows' profile along z (the platforms) carried to every row, and the glow graded down with distance
  float w53Ref = 0.5*(texture2D(uWaverleyRoofLight,vec2(${J(n.ref[0])}-uWaverleyRoofRect.x,0.0)*uWaverleyRoofRect.zw+vec2(0.0,roofLightUv.y)).r
    +texture2D(uWaverleyRoofLight,vec2(${J(n.ref[1])}-uWaverleyRoofRect.x,0.0)*uWaverleyRoofRect.zw+vec2(0.0,roofLightUv.y)).r);
  float w53Own = mix(texture2D(uWaverleyRoofLight,roofLightUv).r,w48RoofLight,${J(n.closed)});
  float w53Fall = smoothstep(${J(n.fall[0])},${J(n.fall[1])},length(w52Eye));
  float w53Lit = smoothstep(${J(t.lit[0])},${J(t.lit[1])},max(w53Own,${J(n.share)}*w53Ref)*mix(1.0,${J(n.lift)},w53Fall));
  float w53Far = mix(1.0,${J(n.far)},w53Fall);
  // pass 2: 0 to 1 over the glazing from its foot to its head; the glow ramps in over its last metre at either end and crowns mid-slope
  float w53S = clamp((w52Up-${J(r.gutter/c)})/${J(1-(r.gutter+r.ridge)/c)},0.0,1.0);
  float w53Ends = smoothstep(0.0,${J(n.ramp/(c-r.gutter-r.ridge))},w53S)*smoothstep(0.0,${J(n.ramp/(c-r.gutter-r.ridge))},1.0-w53S);
  float w53Crown = mix(${J(n.crown)},1.0,1.0-(2.0*w53S-1.0)*(2.0*w53S-1.0));
  float w52T = w52Gate*w52Slope*w53Ends*w53Lit;
  float w52Glow = w52Gate*w52Slope*mix(w53Ends*w53Crown,1.0,w53Fall)*w53Far*mix(${J(t.glow[0])},${J(t.glow[1])},w53Lit);
  // the bars take none of the glow; wave 49's cross-joints take a share of it (WAVERLEY_W53_ROOFGLOW.joint), so they fade where it is lit
  float w53Shut = max(w53Bars,${J(1-n.joint)}*w52Bar)*(1.0-0.5*w53Fall);
  gl_FragColor.rgb = min(gl_FragColor.rgb*(1.0-${J(t.bar)}*w52Bar*w52T)+(1.0-w53Shut)*w52Glow*vec3(${t.warm.map(e=>J(e/l)).join(`,`)}),vec3(1.0));
}
// waverley-roofglow-w52-end`}var sc={top:.99,grade:[.45,.8]},cc=()=>{let e=ge.opacity,t=e*(1-ge.night),[n,r]=sc.grade;return`\ndiffuseColor.a=max(diffuseColor.a,${sc.top.toFixed(3)}*vShadeAlpha*(1.0-smoothstep(${n.toFixed(3)},${r.toFixed(3)},vColor.r))*clamp((opacity-${t.toFixed(4)})/${(e-t).toFixed(4)},0.0,1.0));// waverley-void-w44`},lc=e=>e.toFixed(3),uc={floor:.55,reach:9,band:1.2,below:.7,top:1.3},dc={gain:.24,radius:1.8,colour:[1,.52,.18]};function fc(e,t,n){let r=uc,i=dc,a=e.at(0,0),o=e.at(e.length,0),s=t(a),c=t(o),l=[o[0]-a[0],o[1]-a[1]],u=l[0]**2+l[1]**2;return`
// waverley-wb-grade-w44-begin
if (uStationLampLevel > 0.0) {
  vec2 w44P = vStationLampWorld.xz - vec2(${lc(a[0])}, ${lc(a[1])});
  float w44U = clamp(dot(w44P, vec2(${lc(l[0])}, ${lc(l[1])})) / ${lc(u)}, 0.0, 1.0);
  float w44D = length(w44P - w44U * vec2(${lc(l[0])}, ${lc(l[1])}));
  float w44Y = vStationLampWorld.y - (${lc(s)} + ${lc(c-s)} * w44U);
  float w44In = step(w44D, ${lc(r.band)}) * step(${lc(-r.below)}, w44Y) * step(w44Y, ${lc(r.top)}) * uStationLampLevel;
  float w44L = 0.0;${n.map(([e,t],n)=>`\n  vec2 w44Q${n} = vStationLampWorld.xz - vec2(${lc(e)}, ${lc(t)}); w44L += exp(-dot(w44Q${n}, w44Q${n}) / ${lc(r.reach**2)});`).join(``)}
  float w44K = mix(1.0, mix(${lc(r.floor)}, 1.0, min(w44L, 1.0)), w44In);
  float w44C = 0.0;${n.map((e,t)=>`\n  w44C += exp(-dot(w44Q${t}, w44Q${t}) / ${lc(i.radius**2)});`).join(``)}
  totalEmissiveRadiance += w44In * min(w44C, 1.0) * ${lc(i.gain)} * vec3(${i.colour.map(lc).join(`, `)}) * diffuseColor.rgb;
  reflectedLight.directDiffuse *= w44K;
  reflectedLight.indirectDiffuse *= w44K;
}
// waverley-wb-grade-w44-end`}var pc={frame:[.36,.48],glow:.8};function mc(){let e=Ot,t=e=>`vec3(${e.map(lc).join(`, `)})`;return`
// w44-lantern-begin
if (uW43Level > 0.0) {
  vec3 l44W = cameraPosition - vViewPosition * mat3(viewMatrix);
  vec3 l44Q = vec3(9.0);
${e.boxes.map(([e,n],r)=>`  vec3 l44Q${r} = abs(l44W - ${t(e)}) / ${t(n)}; if (max(l44Q${r}.x, max(l44Q${r}.y, l44Q${r}.z)) < 1.2) l44Q = l44Q${r};`).join(`
`)}
  if (l44Q.y < 1.2) {
    float l44F = smoothstep(${lc(pc.frame[0])}, ${lc(pc.frame[1])}, max(min(l44Q.x, l44Q.z), l44Q.y)) * uW43Level;
    totalEmissiveRadiance *= mix(${lc(pc.glow)}, 0.0, l44F);
    diffuseColor.rgb *= mix(1.0, ${lc(e.iron)}, l44F);
  }
}
// w44-lantern-end`}var hc=e=>gc(e,`// w43-lantern-end`,mc());function gc(e,t,n){let r=e.indexOf(t);if(r<0)return e;let i=e.indexOf(`
`,r);return i<0?e+`
`+n:e.slice(0,i+1)+n+`
`+e.slice(i+1)}var _c=(e,t)=>gc(e,`// waverley-bridge-parapet-moon-end`,t);function vc(e,t,n,r){let i=e.getObjectByName(`waverley-frontage`)?.userData.frontage?.waverleyBridge;if(!i)return;let a=Me.at(i.frame.length).map(e=>i.frame.at(e,Me.sides[0])),o=fc(i.frame,i.deck,a),s=(i,a,o)=>{let s=e.getObjectByName(i)?.material;if(!s||Array.isArray(s))return;let c=s.onBeforeCompile,l=s.customProgramCacheKey;s.onBeforeCompile=(e,n)=>{c.call(s,e,n),t()&&(e.fragmentShader=o(e.fragmentShader))},s.customProgramCacheKey=()=>l.call(s)+(t()?`-w44-${a}`:``),n.push(s),s.needsUpdate=!0,r.push(()=>{s.onBeforeCompile=c,s.customProgramCacheKey=l,s.needsUpdate=!0})};s(`waverley-frontage-structure`,`wb`,e=>_c(e,o)),s(`waverley-ramp-lanterns`,`lantern`,hc)}var yc=e=>e.toFixed(3),bc=e=>`vec3(${e.map(yc).join(`, `)})`,xc={gain:.16,radius:4.4,colour:[1,.6,.26],band:1.2,below:.7,top:1.3};function Sc(e,t,n){let r=xc,i=e.at(0,0),a=e.at(e.length,0),o=t(i),s=t(a),c=[a[0]-i[0],a[1]-i[1]],l=c[0]**2+c[1]**2;return`
// waverley-wb-halo-w45-begin
if (uStationLampLevel > 0.0) {
  vec2 w45P = vStationLampWorld.xz - vec2(${yc(i[0])}, ${yc(i[1])});
  float w45U = clamp(dot(w45P, vec2(${yc(c[0])}, ${yc(c[1])})) / ${yc(l)}, 0.0, 1.0);
  float w45D = length(w45P - w45U * vec2(${yc(c[0])}, ${yc(c[1])}));
  float w45Y = vStationLampWorld.y - (${yc(o)} + ${yc(s-o)} * w45U);
  float w45In = step(w45D, ${yc(r.band)}) * step(${yc(-r.below)}, w45Y) * step(w45Y, ${yc(r.top)}) * uStationLampLevel;
  float w45H = 0.0;${n.map(([e,t],n)=>`\n  vec2 w45Q${n} = vStationLampWorld.xz - vec2(${yc(e)}, ${yc(t)}); w45H += exp(-dot(w45Q${n}, w45Q${n}) / ${yc(r.radius**2)});`).join(``)}
  totalEmissiveRadiance += w45In * min(w45H, 1.0) * ${yc(r.gain)} * ${bc(r.colour)} * diffuseColor.rgb;
}
// waverley-wb-halo-w45-end`}var Cc={fade:[2,5],keep:.35};function wc(){let e=Dt,t=Cc;return`
// w45-east-parapet-begin
{ float w45E = length(vStationLampWorld.xz - vec2(${yc(e.lamp[0])}, ${yc(e.lamp[1])}));
  if (uStationLampLevel > 0.0 && w45E < ${yc(e.reach)} && vStationLampWorld.y < ${yc(e.top)})
   totalEmissiveRadiance *= mix(1.0, ${yc(t.keep)}, smoothstep(${yc(t.fade[0])}, ${yc(t.fade[1])}, w45E) * (1.0 - smoothstep(${yc(e.reach-2)}, ${yc(e.reach)}, w45E)));
}
// w45-east-parapet-end`}var Tc={depth:5,peak:1.7,floor:.45,reach:9,kerb:122},Ec=[.272,.962],Dc=()=>jt.filter(([e,,t])=>Ec[1]*e-Ec[0]*t<Tc.kerb).map(([e,,t])=>[e,t]);function Oc(){let e=Tc,t=kc(Ec);return`
  // w45-nb-arcade-begin
  float w45Ar = 0.0;${Dc().map(([n,r],i)=>`\n  float w45A${i} = dot(vStationLampWorld.xz - vec2(${yc(n)}, ${yc(r)}), ${t}); w45Ar += exp(-w45A${i} * w45A${i} / ${yc(e.reach**2)});`).join(``)}
  float w45Ak = mix(1.0, mix(${yc(e.floor)}, ${yc(e.peak)}, min(w45Ar, 1.0)), 1.0 - smoothstep(${yc(e.depth)}, ${yc(e.depth+1.5)}, belowDeck));
  streetWash *= w45Ak;
  archWash *= w45Ak;
  // w45-nb-arcade-end`}function kc(e){return`vec2(${e.map(yc).join(`, `)})`}var Ac={pane:[.45,.42,.12],glass:.4};function jc(){return`
// w45-lantern-begin
if (uW43Level > 0.0) {
  vec3 l45W = cameraPosition - vViewPosition * mat3(viewMatrix);
  float l45In = 0.0;
${Ot.boxes.map(([e,t],n)=>`  vec3 l45Q${n} = abs(l45W - ${bc(e)}) / ${bc(t)}; l45In = max(l45In, step(max(l45Q${n}.x, max(l45Q${n}.y, l45Q${n}.z)), 1.2));`).join(`
`)}
  totalEmissiveRadiance *= mix(vec3(1.0), ${bc(Ac.pane)}, l45In * uW43Level);
  diffuseColor.rgb *= mix(1.0, ${yc(Ac.glass)}, l45In * uW43Level);
}
// w45-lantern-end`}var Mc=(e,t)=>gc(gc(gc(e,`// waverley-wb-grade-w44-end`,t),`// w43-parapet-end`,wc()),`// waverley-w32-nb-under-roof-end`,Oc()),Nc=e=>gc(e,`// w44-lantern-end`,jc());function Pc(e,t,n,r){let i=e.getObjectByName(`waverley-frontage`)?.userData.frontage?.waverleyBridge;if(!i)return;let a=Me.at(i.frame.length).map(e=>i.frame.at(e,Me.sides[0])),o=Sc(i.frame,i.deck,a),s=(i,a,o)=>{let s=e.getObjectByName(i)?.material;if(!s||Array.isArray(s))return;let c=s.onBeforeCompile,l=s.customProgramCacheKey;s.onBeforeCompile=(e,n)=>{c.call(s,e,n),t()&&(e.fragmentShader=o(e.fragmentShader))},s.customProgramCacheKey=()=>l.call(s)+(t()?`-w45-${a}`:``),n.push(s),s.needsUpdate=!0,r.push(()=>{s.onBeforeCompile=c,s.customProgramCacheKey=l,s.needsUpdate=!0})};s(`waverley-frontage-structure`,`wb`,e=>Mc(e,o)),s(`waverley-ramp-lanterns`,`lantern`,Nc)}var Y=e=>e.toFixed(3),Fc=e=>`vec2(${e.map(Y).join(`, `)})`,Ic=e=>`vec3(${e.map(Y).join(`, `)})`;function Lc(e,t,n,r=!1){let i=e.indexOf(t);if(i<0)return e;if(r){let t=e.lastIndexOf(`
`,i)+1;return e.slice(0,t)+n+`
`+e.slice(t)}let a=e.indexOf(`
`,i);return a<0?e+`
`+n:e.slice(0,a+1)+n+`
`+e.slice(a+1)}var Rc={fade:[2,3],parapet:.35,deck:.2,deckFade:[3.5,5.5]};function zc(){let e=Dt,t=Rc;return`
// w46-east-parapet-begin
{ float e46 = length(vStationLampWorld.xz - ${Fc(e.lamp)});
  if (uStationLampLevel > 0.0 && e46 < ${Y(e.reach)} && vStationLampWorld.y < ${Y(e.top)})
   totalEmissiveRadiance *= mix(1.0, ${Y(t.parapet)}, smoothstep(${Y(t.fade[0])}, ${Y(t.fade[1])}, e46) * (1.0 - smoothstep(${Y(e.reach-2)}, ${Y(e.reach)}, e46)));
}
// w46-east-parapet-end`}function Bc(){let e=Dt,t=Rc;return`
// w46-east-deck-begin
{ float d46 = length(vWbDeckWorld.xz - ${Fc(e.lamp)});
  totalEmissiveRadiance *= mix(1.0, ${Y(t.deck)}, uWbDeckNight * smoothstep(${Y(t.deckFade[0])}, ${Y(t.deckFade[1])}, d46) * (1.0 - smoothstep(${Y(e.reach)}, ${Y(e.reach+4)}, d46)));
}
// w46-east-deck-end`}var Vc={top:[.05,1.3],depth:5,peak:1.8,floor:.15,reach:7},Hc=[.272,.962];function Uc(e=Dc()){let t=Vc;return`
// w46-nb-pools-begin
if (vNorthBridgeDeck > 0.0 && uStationLampLevel > 0.0) {
  float p46B = vNorthBridgeDeck - vStationLampWorld.y;
  float p46Band = smoothstep(${Y(t.top[0])}, ${Y(t.top[1])}, p46B) * (1.0 - smoothstep(${Y(t.depth)}, ${Y(t.depth+1.5)}, p46B));
  float p46 = 0.0;${e.map(([e,n],r)=>`\n  float p46A${r} = dot(vStationLampWorld.xz - ${Fc([e,n])}, ${Fc(Hc)}); p46 += exp(-p46A${r} * p46A${r} / ${Y(t.reach**2)});`).join(``)}
  totalEmissiveRadiance *= mix(1.0, mix(${Y(t.floor)}, ${Y(t.peak)}, min(p46, 1.0)), p46Band * uStationLampLevel);
}
// w46-nb-pools-end`}var Wc={depth:9,floor:.35,peak:1.5,reach:8,pierPad:1.5,pierRamp:4,cornice:1};function Gc(e,t=Dc()){let n=Wc,r=Vc,i=e.at(0,.5),a=e.at(e.length,.5),o=Math.hypot(a[0]-i[0],a[1]-i[1]),s=[(a[0]-i[0])/o,(a[1]-i[1])/o];return`
// w46-nb-rings-begin
if (uStationLampLevel > 0.0 && vNorthBridgeDeck > 0.0) {
  float r46B = vNorthBridgeDeck - vStationLampWorld.y;
  float r46S = dot(vStationLampWorld.xz - ${Fc(i)}, ${Fc(s)});
  float r46Off = 1.0 - min(${Ee.piers.map(([e,t])=>`smoothstep(${Y(e-n.pierPad-n.pierRamp)}, ${Y(e-n.pierPad)}, r46S) * (1.0 - smoothstep(${Y(t+n.pierPad)}, ${Y(t+n.pierPad+n.pierRamp)}, r46S))`).join(` + `)}, 1.0);
  float r46Deep = smoothstep(${Y(r.depth)}, ${Y(r.depth+1.5)}, r46B) * (1.0 - smoothstep(${Y(n.depth)}, ${Y(n.depth+1.5)}, r46B));
  float r46Top = smoothstep(${Y(-n.cornice-.3)}, ${Y(-n.cornice)}, r46B) * (1.0 - r46Deep) * (1.0 - smoothstep(${Y(n.depth)}, ${Y(n.depth+1.5)}, r46B));
  float r46Cornice = 1.0 - smoothstep(${Y(r.top[0])}, ${Y(r.top[1])}, r46B);
  float r46 = 0.0;${t.map(([e,t],r)=>`
  float r46A${r} = dot(vStationLampWorld.xz - ${Fc([e,t])}, ${Fc(Hc)}); r46 += exp(-r46A${r} * r46A${r} / ${Y(n.reach**2)});`).join(``)}
  float r46K = mix(${Y(n.floor)}, ${Y(n.peak)}, min(r46, 1.0)) - 1.0;
  vec3 r46Fill = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse;
  totalEmissiveRadiance += r46K * r46Off * uStationLampLevel * (r46Fill * (r46Deep + r46Top) + totalEmissiveRadiance * (r46Deep + r46Top * r46Cornice));
}
// w46-nb-rings-end`}var Kc={floor:.6,reach:5.5,top:1.9};function qc(e,t,n){let r=xc,i=Kc,a=e.at(0,0),o=e.at(e.length,0),s=t(a),c=t(o),l=[o[0]-a[0],o[1]-a[1]],u=l[0]**2+l[1]**2;return`
// w46-wb-pools-begin
if (uStationLampLevel > 0.0) {
  vec2 b46P = vStationLampWorld.xz - ${Fc(a)};
  float b46U = clamp(dot(b46P, ${Fc(l)}) / ${Y(u)}, 0.0, 1.0);
  float b46D = length(b46P - b46U * ${Fc(l)});
  float b46Y = vStationLampWorld.y - (${Y(s)} + ${Y(c-s)} * b46U);
  float b46In = step(b46D, ${Y(r.band)}) * step(${Y(-r.below)}, b46Y) * step(b46Y, ${Y(i.top)}) * uStationLampLevel;
  float b46 = 0.0;${n.map(([e,t],n)=>`
  vec2 b46Q${n} = vStationLampWorld.xz - ${Fc([e,t])}; b46 += exp(-dot(b46Q${n}, b46Q${n}) / ${Y(i.reach**2)});`).join(``)}
  vec3 b46O = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + totalEmissiveRadiance;
  totalEmissiveRadiance += b46O * (mix(${Y(i.floor)}, 1.0, min(b46, 1.0)) - 1.0) * b46In;
}
// w46-wb-pools-end`}var Jc={join:.5,hue:[1.495,.906,.467],edge:.35,faces:[.86,1.16],key:[-.272,-.962]};function Yc(e,t,n,r,i=`1.0`){let a=Jc,o=ii.tower.stage;return`
// w46-stage-begin
{ float s46 = uStationLampLevel * towerStageFlood * (${t}) * mix(1.0, ${Y(a.join)}, smoothstep(${Y(o+.4)}, ${Y(o+1.2)}, ${e})) * (1.0 - smoothstep(${Y(o+2.6)}, ${Y(o+3.2)}, ${e})) * (${i});
  if (s46 > 0.0) {
    vec2 s46N = normalize(normalize(vStationLampNormal).xz + vec2(1e-4, 0.0));
    float s46U = abs(dot(vStationLampWorld.xz - ${Fc(n)}, vec2(-s46N.y, s46N.x))) / ${Y(r)};
    float s46Pool = 1.0 - ${Y(a.edge)} * smoothstep(0.25, 1.0, s46U);
    float s46Face = mix(${Y(a.faces[0])}, ${Y(a.faces[1])}, smoothstep(0.3, 0.9, dot(s46N, ${Fc(a.key)})));
    vec3 s46O = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + totalEmissiveRadiance;
    vec3 s46Lit = dot(s46O, vec3(0.2126, 0.7152, 0.0722)) * ${Ic(a.hue)} * s46Pool * s46Face;
    totalEmissiveRadiance += (s46Lit - s46O) * s46;
  }
}
// w46-stage-end`}function Xc(e,t,n,i){let a=e.getObjectByName(`waverley-balmoral-tower`),o=a?new r().setFromObject(a):void 0,s=o&&!o.isEmpty()?[(o.min.x+o.max.x)/2,(o.min.z+o.max.z)/2]:void 0,c=o?.5*Math.min(o.max.x-o.min.x,o.max.z-o.min.z)/1.234:1,l=e.getObjectByName(`waverley-frontage`)?.userData.frontage?.P,u=(r,a,o)=>{let s=e.getObjectByName(r)?.material;if(!s||Array.isArray(s))return;let c=s.onBeforeCompile,l=s.customProgramCacheKey;s.onBeforeCompile=(e,n)=>{c.call(s,e,n),t()&&(e.fragmentShader=o(e.fragmentShader))},s.customProgramCacheKey=()=>l.call(s)+(t()?`-w46-${a}`:``),n.push(s),s.needsUpdate=!0,i.push(()=>{s.onBeforeCompile=c,s.customProgramCacheKey=l,s.needsUpdate=!0})},d=o?`step(${Y(o.min.x-2)}, vStationLampWorld.x) * step(vStationLampWorld.x, ${Y(o.max.x+2)}) * step(${Y(o.min.z-2)}, vStationLampWorld.z) * step(vStationLampWorld.z, ${Y(o.max.z+2)})`:`0.0`,f=e.getObjectByName(`waverley-frontage`)?.userData.frontage,p=f?.northBridge?.frame,m=f?.waverleyBridge,h=(p?Gc(p):``)+(m?qc(m.frame,m.deck,Me.at(m.frame.length).map(e=>m.frame.at(e,Me.sides[0]))):``);u(`waverley-frontage-structure`,`front`,e=>Qc(e,s,c,d,h)),u(`waverley-bridge-decks`,`deck`,e=>Lc(e,`// w43-deck-end`,Bc())),s&&l!==void 0&&u(`waverley-balmoral-tower`,`stage`,e=>$c(e,s,c))}var Zc=new d(V.lead);function Qc(e,t,n,r,i=``){let a=Lc(e,`// w45-east-parapet-end`,zc());return a.includes(`vNorthBridgeDeck`)&&(a=Lc(a,`vec3 outgoingLight`,Uc()+i,!0)),t&&a.includes(`float towerStageFlood`)&&(a=Lc(a,`vec3 outgoingLight`,Yc(`trimHeight`,`${r} * smoothstep(39.4, 40.1, trimHeight)`,t,n,`step(0.003, length(vColor.rgb - ${Ic([Zc.r,Zc.g,Zc.b])}))`),!0)),a}var $c=(e,t,n)=>e.includes(`float towerStageFlood`)?Lc(e,`vec3 outgoingLight`,Yc(`towerHeight`,`1.0`,t,n),!0):e,X=e=>e.toFixed(3),el=e=>`vec2(${e.map(X).join(`, `)})`,tl=e=>`vec3(${e.map(X).join(`, `)})`,nl=e=>{let t=.2126*e[0]+.7152*e[1]+.0722*e[2];return e.map(e=>e/t)},rl=`vec3(0.2126, 0.7152, 0.0722)`,il=`vec3 outgoingLight`,al={hue:[1.42,.925,.53],hueGate:[.12,.2],desat:[.85,.5],rise:[10,20],foot:1.12,head:.88,band:[11,15],bay:.14,bayTop:[4,9],glass:.3,cornice:[23,25]};function ol(e,t,n=`0.0`){let r=al;return`
// w49-flood-base-begin
{ float fb49H = vStationLampWorld.y - ${X(e)};
  float fb49Z = (${t}) * uStationLampLevel * (1.0 - smoothstep(${X(r.cornice[0])}, ${X(r.cornice[1])}, fb49H));
  vec3 fb49O = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + totalEmissiveRadiance;
  float fb49L = dot(fb49O, ${rl});
  float fb49Stone = step(fb49O.b, fb49O.g) * step(fb49O.g, fb49O.r) * smoothstep(${X(r.hueGate[0])}, ${X(r.hueGate[1])}, (fb49O.g - fb49O.b) / max(fb49O.r - fb49O.b, 1e-5)) * (1.0 - smoothstep(${X(r.glass*.7)}, ${X(r.glass)}, fb49L)) * (1.0 - clamp(${n}, 0.0, 1.0)) * fb49Z;
  if (fb49Stone > 0.0) {
    float fb49W = mix(${X(r.desat[0])}, ${X(r.desat[1])}, smoothstep(${X(r.rise[0])}, ${X(r.rise[1])}, fb49H));
    float fb49Bay = cos(6.2832 * fract((vStationLampWorld.x + vStationLampWorld.z) / 4.2));
    float fb49G = mix(${X(r.foot)}, ${X(r.head)}, smoothstep(0.5, 8.0, fb49H)) * mix(1.0, ${X(1/r.head)}, smoothstep(${X(r.band[0])}, ${X(r.band[1])}, fb49H))
      * (1.0 + ${X(r.bay)} * fb49Bay * (1.0 - smoothstep(${X(r.bayTop[0])}, ${X(r.bayTop[1])}, fb49H)));
    vec3 fb49Lit = mix(fb49O, fb49L * ${tl(nl(r.hue))}, fb49W) * fb49G;
    totalEmissiveRadiance += (fb49Lit - fb49O) * fb49Stone;
  }
}
// w49-flood-base-end`}var sl={from:[24.8,25.6],to:[40.3,40.8],desat:.9,foot:1.3,top:.72,fall:[26.5,39],edge:.3,shade:[37.6,40.2],shadeK:.18};function cl(e,t,n,r,i){let a=sl;return`
// w49-flood-shaft-begin
{ float fs49H = vStationLampWorld.y - ${X(e)};
  float fs49Z = (${t}) * uStationLampLevel * smoothstep(${X(a.from[0])}, ${X(a.from[1])}, fs49H) * (1.0 - smoothstep(${X(a.to[0])}, ${X(a.to[1])}, fs49H));
  if (fs49Z > 0.0) {
    vec3 fs49O = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + totalEmissiveRadiance;
    vec2 fs49N = normalize(normalize(vStationLampNormal).xz + vec2(1e-4, 0.0));
    float fs49U = abs(dot(vStationLampWorld.xz - ${el(n)}, vec2(-fs49N.y, fs49N.x))) / ${X(r)};
    float fs49G = mix(${X(a.foot)}, ${X(a.top)}, smoothstep(${X(a.fall[0])}, ${X(a.fall[1])}, fs49H)) * (1.0 - ${X(a.edge)} * smoothstep(0.25, 1.0, fs49U))${i?`
      * (1.0 - ${X(a.shadeK)} * smoothstep(${X(a.shade[0])}, ${X(a.shade[1])}, fs49H))`:``};
    vec3 fs49Lit = mix(fs49O, dot(fs49O, ${rl}) * ${tl(nl(Jc.hue))}, ${X(a.desat)}) * fs49G;
    totalEmissiveRadiance += (fs49Lit - fs49O) * fs49Z;
  }
}
// w49-flood-shaft-end`}var ll={band:[.05,1.3,5,6.5],top:.5,rise:[.6,4.5],pier:1.2,mid:.6,reach:12};function ul(e){let t=ll,n=e.at(0,.5),r=e.at(e.length,.5),i=Math.hypot(r[0]-n[0],r[1]-n[1]),a=[(r[0]-n[0])/i,(r[1]-n[1])/i];return`
// w49-nb-uplight-begin
if (vNorthBridgeDeck > 0.0 && uStationLampLevel > 0.0) {
  float nu49B = vNorthBridgeDeck - vStationLampWorld.y;
  float nu49Band = smoothstep(${X(t.band[0])}, ${X(t.band[1])}, nu49B) * (1.0 - smoothstep(${X(t.band[2])}, ${X(t.band[3])}, nu49B)) * uStationLampLevel;
  float nu49S = dot(vStationLampWorld.xz - ${el(n)}, ${el(a)});
  float nu49D = 1e4;${Ee.piers.map(([e,t])=>` nu49D = min(nu49D, max(max(${X(e)} - nu49S, nu49S - ${X(t)}), 0.0));`).join(``)}
  float nu49K = mix(${X(t.top)}, 1.0, smoothstep(${X(t.rise[0])}, ${X(t.rise[1])}, nu49B)) * mix(${X(t.mid)}, ${X(t.pier)}, exp(-nu49D / ${X(t.reach)}));
  totalEmissiveRadiance += (reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + totalEmissiveRadiance) * (nu49K - 1.0) * nu49Band;
}
// w49-nb-uplight-end`}var dl={x:[19,25],z:[-121.5,-118.5],y:[15.8,19.8],low:.35,high:.7,desat:.6};function fl(){let e=dl;return`
// w49-steps-spill-begin
{ float ss49Z = uStationLampLevel * step(${X(e.x[0])}, vStationLampWorld.x) * step(vStationLampWorld.x, ${X(e.x[1])})
    * (1.0 - smoothstep(${X(e.z[0])}, ${X(e.z[1])}, vStationLampWorld.z)) * (1.0 - smoothstep(0.5, 0.8, normalize(vStationLampNormal).y));
#ifdef USE_COLOR
  ss49Z *= step(vColor.b + 0.05, vColor.r);
#endif
  if (ss49Z > 0.0) {
    vec3 ss49O = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + totalEmissiveRadiance;
    float ss49K = mix(${X(e.low)}, ${X(e.high)}, smoothstep(${X(e.y[0])}, ${X(e.y[1])}, vStationLampWorld.y));
    vec3 ss49Lit = mix(ss49O, dot(ss49O, ${rl}) * ${tl(nl(Jc.hue))}, ${X(e.desat)}) * ss49K;
    totalEmissiveRadiance += (ss49Lit - ss49O) * ss49Z;
  }
}
// w49-steps-spill-end`}function pl(e,t,n,i){let a=e.getObjectByName(`waverley-frontage`)?.userData.frontage,o=a?.P,s=e.getObjectByName(`waverley-balmoral-facade`),c=e.getObjectByName(`waverley-balmoral-tower`),l=s?new r().setFromObject(s):new r,u=c?new r().setFromObject(c):new r;u.isEmpty()||l.union(u);let d=(e,t)=>`step(${X(e.min.x-t)}, vStationLampWorld.x) * step(vStationLampWorld.x, ${X(e.max.x+t)}) * step(${X(e.min.z-t)}, vStationLampWorld.z) * step(vStationLampWorld.z, ${X(e.max.z+t)})`,f=[(u.min.x+u.max.x)/2,(u.min.z+u.max.z)/2],p=u.isEmpty()?1:.5*Math.min(u.max.x-u.min.x,u.max.z-u.min.z)/1.234,m=a?.northBridge?.frame,h=(r,a,o)=>{let s=e.getObjectByName(r)?.material;if(!s||Array.isArray(s))return;let c=s.onBeforeCompile,l=s.customProgramCacheKey;s.onBeforeCompile=(e,n)=>{c.call(s,e,n),t()&&(e.fragmentShader=o(e.fragmentShader))},s.customProgramCacheKey=()=>l.call(s)+(t()?`-w49-${a}`:``),n.push(s),s.needsUpdate=!0,i.push(()=>{s.onBeforeCompile=c,s.customProgramCacheKey=l,s.needsUpdate=!0})};o!==void 0&&!l.isEmpty()&&(h(`waverley-balmoral-facade`,`base`,e=>Lc(e,il,ol(o,`1.0`,e.includes(`vec3 roomEmission`)?`max(roomEmission.r, max(roomEmission.g, roomEmission.b)) * 12.0`:`0.0`),!0)),u.isEmpty()||h(`waverley-balmoral-tower`,`shaft`,e=>Lc(e,il,cl(o,`1.0`,f,p,!0),!0))),h(`waverley-frontage-structure`,`front`,e=>{let t=e;if(o!==void 0&&!l.isEmpty()){let n=e.includes(`vNorthBridgeDeck`)?`step(vNorthBridgeDeck, 0.0)`:`1.0`;t=Lc(t,il,ol(o,`${d(l,3)} * ${n}`),!0);let r=e.includes(`vPaintStone`)?`step(1.5, vPaintStone.y)`:`0.0`;u.isEmpty()||(t=Lc(t,il,cl(o,`${d(u,.3)} * ${n} * ${r}`,f,p,!1),!0))}return m&&e.includes(`vNorthBridgeDeck`)&&(t=Lc(t,il,ul(m),!0)),t}),h(`waverley-steps-wall`,`steps`,e=>Lc(e,il,fl(),!0))}var Z=e=>e.toFixed(4),ml={tone:{sat:.7,tint:[.98,1.012,.995],dim:.87},soot:{at:[8.2,12.78,16.48,20.08,23.6,25.5],depth:.7,peak:.45,k0:.5,fall:2.2,len:[3,4.2],cell:.9,lo:.5,px:[.8,1.6],band:{h:.28,depth:.5}},ground:{top:8.2,ease:.3,k:.8}};function hl(e,t){let n=Math.sin(e*12.9898+t*78.233)*43758.5453;return n-Math.floor(n)}var gl=e=>e*e*(3-2*e);function _l(e,t){let n=ml.soot,r=Math.floor(e/n.cell),i=gl(e/n.cell-r),a=hl(r,5.3)*(1-i)+hl(r+1,5.3)*i,o=n.len[0]+(n.len[1]-n.len[0])*(hl(r,9.1)*(1-i)+hl(r+1,9.1)*i),s=0;for(let e of n.at){let r=e-t;r<0||(s=Math.max(s,(n.peak*Math.exp(-r/n.k0)+(1-n.peak)*Math.exp(-r/n.fall))*Math.max(0,1-r/o)**.5))}return s*(n.lo+(1-n.lo)*a)}function vl(e){let t=ml.soot,n=0;for(let r of t.at){let i=r-e;if(i<0||i>t.band.h)continue;let a=Math.min(1,Math.max(0,(i-.45*t.band.h)/(.55*t.band.h)));n=Math.max(n,1-gl(a))}return n}function yl(e,t){let n=ml.soot;return(1-n.depth*_l(e,t))*(1-n.band.depth*vl(t))}function bl(e,t=160){let n=0,r=0;for(let i=.05;i<t;i+=.11)for(let t=.05;t<e;t+=.1)n+=yl(i,t),r++;return n/r}var xl=(e,t)=>{let n=ml.tone;return`
  float ${t}L = dot(${e},vec3(0.2126,0.7152,0.0722));
  vec3 ${t} = (vec3(${t}L)+(${e}-vec3(${t}L))*${Z(n.sat)})*vec3(${n.tint.map(Z).join(`,`)});
  ${t} *= ${t}L*${Z(n.dim)}/max(dot(${t},vec3(0.2126,0.7152,0.0722)),1e-4);`},Sl=(e,t,n)=>`
  float ${e}Day = smoothstep(0.3,0.45,dot(hemisphereLights[0].skyColor,vec3(0.2126,0.7152,0.0722)))*(${t});
  vec3 ${e}N = normalize((vec4(vNormal,0.0)*viewMatrix).xyz);
  float ${e}On = ${e}Day*${n?`(1.0-smoothstep(0.02,0.1,abs(${e}N.y)))*`:``}max(smoothstep(0.45,0.8,-${e}N.z),smoothstep(0.45,0.8,${e}N.x));`;function Cl(e,t){let n=ml.soot,r=ml.ground,i=t.below+t.cornice,a=bl(t.cornice),o=(e,t)=>`fract(sin((${e})*12.9898+${Z(t)}*78.233)*43758.5453)`;return`
// balmoral-soot-49-begin
#if NUM_HEMI_LIGHTS > 0
#ifdef USE_MAP
 {${Sl(`b`,e,!0)}
  float bY = vMapUv.y*${Z(i)}-${Z(t.below)};
  float bX = (fract(vMapUv.x)-0.5)*${Z(t.bay)};
  float bAx = abs(bX);
  // pass 3: metres a pixel up the wall only (the wash varies with height; its columns are smooth): pass 2's horizontal term faded the
  // wash to its mean over the whole upper face of the east end (MEASURED bs2: a flat 0.93 ratio from y 440 to 610)
  float bPx = max(fwidth(vMapUv.y)*${Z(i)},0.001);
  // the street windows' openings, as wave 48's
  float bOpen = 0.0;
  float bD = 0.0;${Jr.rows.map(([e,t,n,r])=>`
  bD = max(bAx-${Z(t)},max(${Z(e)}-bY,bY-${Z(n)}));${r?`
  if(bY>${Z(n-t)})bD = max(length(vec2(bX,bY-${Z(n-t)}))-${Z(t)},${Z(e)}-bY);`:``}
  bOpen = max(bOpen,clamp(-bD/bPx+0.5,0.0,1.0));`).join(``)}
  // the soot under each course: a sharp underside over a storey-long tail, in tongues by column
  float bU = vMapUv.x*${Z(t.bay)};
  float bC = floor(bU/${Z(n.cell)});
  float bT = smoothstep(0.0,1.0,bU/${Z(n.cell)}-bC);
  float bStr = mix(${o(`bC`,5.3)},${o(`bC+1.0`,5.3)},bT);
  float bLen = ${Z(n.len[0])}+${Z(n.len[1]-n.len[0])}*mix(${o(`bC`,9.1)},${o(`bC+1.0`,9.1)},bT);
  float bS = 0.0;
  float bd = 0.0;${n.at.map(e=>`
  bd = ${Z(e)}-bY;
  bS = max(bS,step(0.0,bd)*(${Z(n.peak)}*exp(-bd/${Z(n.k0)})+${Z(1-n.peak)}*exp(-bd/${Z(n.fall)}))*pow(max(0.0,1.0-bd/bLen),0.5));`).join(``)}
  bS *= ${Z(n.lo)}+${Z(1-n.lo)}*bStr;
  // the drip band under each course: full for its upper part, fading down
  float bB = 0.0;${n.at.map(e=>`
  bd = ${Z(e)}-bY;
  bB = max(bB,step(0.0,bd)*step(bd,${Z(n.band.h)})*(1.0-smoothstep(${Z(.45*n.band.h)},${Z(n.band.h)},bd)));`).join(``)}
  float bNear = 1.0-smoothstep(${Z(1/n.px[1])},${Z(1/n.px[0])},bPx);
  float bK = mix(${Z(a)},(1.0-${Z(n.depth)}*bS)*(1.0-${Z(n.band.depth)}*bB),bNear);
  // the rusticated ground floor darker than the storeys over it
  bK *= mix(${Z(r.k)},1.0,smoothstep(${Z(r.top-r.ease)},${Z(r.top)},bY));
  vec3 bc = diffuseColor.rgb;${xl(`bc`,`bt`)}
  diffuseColor.rgb = mix(bc,mix(bt*bK,bt/${Z(ml.tone.dim)},bOpen),bOn);
 }
#endif
#endif
// balmoral-soot-49-end`}function wl(e,t,n,r,i=`balmoral-paint-soot-49`){let a=ml.ground,o=r===void 0?bl(n):Math.sqrt(bl(n));return`
// ${i}-begin
#if NUM_HEMI_LIGHTS > 0
 {${Sl(`q`,e,!1)}
  vec3 qW = cameraPosition - vViewPosition*mat3(viewMatrix);
  float qK = ${Z(o)}*mix(${Z(a.k)},1.0,smoothstep(${Z(t+a.top-a.ease)},${Z(t+a.top)},qW.y));
  vec3 qc = diffuseColor.rgb;${xl(`qc`,`qt`)}
  diffuseColor.rgb = mix(qc,qt*qK,qOn${r===void 0?``:`*(1.0-step(${Z(t+r)},qW.y))`});
 }
#endif
// ${i}-end`}function Tl(e,t,n,r){return wl(e,t,n,r,`balmoral-tower-soot-49`)}var Q=e=>e.toFixed(4),El=e=>{let t=Math.min(1,Math.max(0,e));return t*t*(3-2*t)},Dl=(e,t,n)=>El((n-e)/(t-e)),Ol={tower:{at:[26.4,31.4,32.6,38.7,39.55],from:25.5,top:39.6,band:.35,bandK:.28,tail:.3,fall:1.1},mound:{cell:[2.1,2.6],amp:.42,octave:.5,band:.4,bandK:.3,tail:.3,fall:1.1,lenK:.9,rise:.6},night:{stone:1.6,desat:.45,joint:.62,buff:[1.25,.97,.68]}},kl=(e,t,n,r=160)=>{let i=0,a=0;for(let o=.05;o<r;o+=.11)for(let r=t+.05;r<n;r+=.1)i+=e(o,r),a++;return i/a};function Al(e,t,n){let r=Math.floor(e),i=Math.floor(t),a=El(e-r),o=El(t-i),s=(e,t)=>hl(e+n,t*1.37+n*.11);return(s(r,i)*(1-a)+s(r+1,i)*a)*(1-o)+(s(r,i+1)*(1-a)+s(r+1,i+1)*a)*o}function jl(e,t,n){let r=Ol.mound,i=ml.soot,a=(Al(e/r.cell[0],t/r.cell[1],3.7)+r.octave*Al(e/(r.cell[0]*.45),t/(r.cell[1]*.45),8.3))/(1+r.octave),o=1+r.amp*(a-.5),s=Math.floor(e/i.cell),c=El(e/i.cell-s),l=hl(s,6.1)*(1-c)+hl(s+1,6.1)*c,u=0,d=0;for(let e of i.at){let n=e-t;n<0||(u=Math.max(u,Math.exp(-n/r.fall)*Math.max(0,1-n/(r.lenK*3.6))**.5),n<=r.band&&(d=Math.max(d,1-Dl(.55*r.band,r.band,n))))}let f=1-r.rise+r.rise*Math.min(1,Math.max(0,t/n));return o*(1-r.tail*f*u*(.4+.6*l))*(1-r.bandK*f*d)}function Ml(e){return kl((t,n)=>jl(t,n,e),0,e)}var Nl=(e,t)=>`fract(sin((${e})*12.9898+${Q(t)}*78.233)*43758.5453)`,Pl=(e,t,n,r)=>{let i=(e,t)=>`fract(sin((${e}+${Q(n)})*12.9898+(${t}*1.37+${Q(n*.11)})*78.233)*43758.5453)`;return`
  vec2 ${r}C = vec2(${e},${t}); vec2 ${r}I = floor(${r}C); vec2 ${r}F = smoothstep(0.0,1.0,${r}C-${r}I);
  float ${r} = mix(mix(${i(`${r}I.x`,`${r}I.y`)},${i(`(${r}I.x+1.0)`,`${r}I.y`)},${r}F.x),mix(${i(`${r}I.x`,`(${r}I.y+1.0)`)},${i(`(${r}I.x+1.0)`,`(${r}I.y+1.0)`)},${r}F.x),${r}F.y);`},Fl=(e,t,n=5.3)=>{let r=ml.soot;return`
  float ${e}Cc = floor(${t}/${Q(r.cell)});
  float ${e}Ct = smoothstep(0.0,1.0,${t}/${Q(r.cell)}-${e}Cc);
  float ${e}Str = mix(${Nl(`${e}Cc`,n)},${Nl(`${e}Cc+1.0`,n)},${e}Ct);
  float ${e}Len = ${Q(r.len[0])}+${Q(r.len[1]-r.len[0])}*mix(${Nl(`${e}Cc`,9.1)},${Nl(`${e}Cc+1.0`,9.1)},${e}Ct);`};function Il(e,t){let n=ml.soot,r=Ol.mound,i=t.below+t.cornice,a=Ml(t.cornice);return`
// balmoral-course-50-begin
#if NUM_HEMI_LIGHTS > 0
#ifdef USE_MAP
 {float cDay = smoothstep(0.3,0.45,dot(hemisphereLights[0].skyColor,vec3(0.2126,0.7152,0.0722)))*(${e});
  vec3 cN = normalize((vec4(vNormal,0.0)*viewMatrix).xyz);
  float cWall = cDay*(1.0-smoothstep(0.02,0.1,abs(cN.y)));
  float cMound = cWall*(1.0-max(smoothstep(0.3,0.45,-cN.z),smoothstep(0.3,0.45,cN.x)))*max(smoothstep(0.45,0.8,cN.z),smoothstep(0.45,0.8,-cN.x));
  float cY = vMapUv.y*${Q(i)}-${Q(t.below)};
  float cX = (fract(vMapUv.x)-0.5)*${Q(t.bay)};
  float cAx = abs(cX);
  float cU = vMapUv.x*${Q(t.bay)};
  float cPx = max(fwidth(vMapUv.y)*${Q(i)},0.001);
  float cNear = 1.0-smoothstep(${Q(1/n.px[1])},${Q(1/n.px[0])},cPx);
  float cOpen = 0.0;
  float cD = 0.0;${Jr.rows.map(([e,t,n,r])=>`
  cD = max(cAx-${Q(t)},max(${Q(e)}-cY,cY-${Q(n)}));${r?`
  if(cY>${Q(n-t)})cD = max(length(vec2(cX,cY-${Q(n-t)}))-${Q(t)},${Q(e)}-cY);`:``}
  cOpen = max(cOpen,clamp(-cD/cPx+0.5,0.0,1.0));`).join(``)}
  // part 3: the Mound faces' mottle and course soot, mean 1
  ${Pl(`cU/${Q(r.cell[0])}`,`cY/${Q(r.cell[1])}`,3.7,`m1`)}
  ${Pl(`cU/${Q(r.cell[0]*.45)}`,`cY/${Q(r.cell[1]*.45)}`,8.3,`m2`)}
  float mMot = 1.0+${Q(r.amp)}*((m1+${Q(r.octave)}*m2)/${Q(1+r.octave)}-0.5);
  ${Fl(`n`,`cU`,6.1)}
  float nS = 0.0;
  float nB = 0.0;
  float nd = 0.0;${n.at.map(e=>`
  nd = ${Q(e)}-cY;
  nS = max(nS,step(0.0,nd)*exp(-nd/${Q(r.fall)})*pow(max(0.0,1.0-nd/${Q(r.lenK*3.6)}),0.5));
  nB = max(nB,step(0.0,nd)*step(nd,${Q(r.band)})*(1.0-smoothstep(${Q(.55*r.band)},${Q(r.band)},nd)));`).join(``)}
  float nH = ${Q(1-r.rise)}+${Q(r.rise)}*clamp(cY/${Q(t.cornice)},0.0,1.0);
  float mK = mMot*(1.0-${Q(r.tail)}*nH*nS*(0.4+0.6*nStr))*(1.0-${Q(r.bandK)}*nH*nB)/${Q(a)};
  mK = mix(1.0,mK,cNear*step(0.0,cY)*(1.0-step(${Q(t.cornice)},cY)));
  diffuseColor.rgb *= mix(1.0,mK,cMound*(1.0-cOpen));
 }
#endif
#endif
// balmoral-course-50-end`}function Ll(e,t){let n=Ol.tower,r=ml.soot,i=Math.floor(e/r.cell),a=El(e/r.cell-i),o=hl(i,5.3)*(1-a)+hl(i+1,5.3)*a,s=r.len[0]+(r.len[1]-r.len[0])*(hl(i,9.1)*(1-a)+hl(i+1,9.1)*a),c=0,l=0;for(let e of n.at){let r=e-t;r<0||(c=Math.max(c,Math.exp(-r/n.fall)*Math.max(0,1-r/s)**.5),r<=n.band&&(l=Math.max(l,1-Dl(.5*n.band,n.band,r))))}return(1-n.tail*c*(.4+.6*o))*(1-n.bandK*l)}function Rl(){let e=Ol.tower;return kl(Ll,e.from,e.top,40)}function zl(e,t){let n=Ol.tower,r=ml.soot,i=Rl();return`
// balmoral-shaft-50-begin
#if NUM_HEMI_LIGHTS > 0
 {float tDay = smoothstep(0.3,0.45,dot(hemisphereLights[0].skyColor,vec3(0.2126,0.7152,0.0722)))*(${e});
  vec3 tN = normalize((vec4(vNormal,0.0)*viewMatrix).xyz);
  float tOn = tDay*(1.0-smoothstep(0.02,0.1,abs(tN.y)))*max(smoothstep(0.45,0.8,-tN.z),smoothstep(0.45,0.8,tN.x));
  vec3 tW = cameraPosition - vViewPosition*mat3(viewMatrix);
  float tY = tW.y-${Q(t)};
  float tU = mix(tW.x,tW.z,step(0.5,tN.x));
  float tPx = max(fwidth(tY),0.001);
  float tNear = 1.0-smoothstep(${Q(1/r.px[1])},${Q(1/r.px[0])},tPx);
  ${Fl(`q`,`tU`)}
  float qS = 0.0;
  float qB = 0.0;
  float qd = 0.0;${n.at.map(e=>`
  qd = ${Q(e)}-tY;
  qS = max(qS,step(0.0,qd)*exp(-qd/${Q(n.fall)})*pow(max(0.0,1.0-qd/qLen),0.5));
  qB = max(qB,step(0.0,qd)*step(qd,${Q(n.band)})*(1.0-smoothstep(${Q(.5*n.band)},${Q(n.band)},qd)));`).join(``)}
  float tK = mix(1.0,(1.0-${Q(n.tail)}*qS*(0.4+0.6*qStr))*(1.0-${Q(n.bandK)}*qB)/${Q(i)},tNear*step(${Q(n.from)},tY)*(1.0-step(${Q(n.top)},tY)));
  diffuseColor.rgb *= mix(1.0,tK,tOn);
 }
#endif
// balmoral-shaft-50-end`}function Bl(){let e=Ol.night,t=e=>L(e),n=e=>.2126*e[0]+.7152*e[1]+.0722*e[2],r=dl,i=t(G.skin),a=t(G.skinJoint),o=t(G.skinArris),s=n(e.buff),c=e.buff.map(e=>e/s),l=e=>`(1.0-step(0.002,length(vColor.rgb-vec3(${e.map(Q).join(`,`)}))))`;return`
// steps-skin-night-50-begin
#ifdef USE_COLOR
{ float k50S = ${l(i)}+${l(o)};
  float k50J = ${l(a)};
  // the head pier keeps W49's graded spill (STEPS_SPILL_W49): only down the run past it
  float k50R = 1.0-step(${Q(r.x[0])},vStationLampWorld.x)*step(vStationLampWorld.x,${Q(r.x[1])})*(1.0-smoothstep(${Q(r.z[0])},${Q(r.z[1])},vStationLampWorld.z));
  k50S *= k50R; k50J *= k50R;
  if (k50S+k50J > 0.0) {
    vec3 k50O = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + totalEmissiveRadiance;
    vec3 k50T = mix(k50O,dot(k50O,vec3(0.2126,0.7152,0.0722))*vec3(${c.map(Q).join(`,`)}),${Q(e.desat)})*${Q(e.stone)};
    k50T *= mix(1.0,${Q(e.joint*n(i)/n(a))},k50J);
    totalEmissiveRadiance += k50T-k50O;
  }
}
#endif
// steps-skin-night-50-end`}function Vl(e,t,n,r){let i=e.getObjectByName(`waverley-steps-wall`)?.material;if(!i||Array.isArray(i))return;let a=i.onBeforeCompile,o=i.customProgramCacheKey;i.onBeforeCompile=(e,n)=>{a.call(i,e,n),t()&&(e.fragmentShader=Lc(e.fragmentShader,`vec3 outgoingLight`,Bl(),!0))},i.customProgramCacheKey=()=>o.call(i)+(t()?`-w50-skin`:``),n.push(i),i.needsUpdate=!0,r.push(()=>{i.onBeforeCompile=a,i.customProgramCacheKey=o,i.needsUpdate=!0})}var Hl={reach:2.8,gain:.16,colour:[1,.58,.22],inner:[-.25,1.15],innerReach:6.4,moon:.8,innerGain:2.5},Ul=.1,Wl=[.011,.0125,.0145],Gl=[.79,.74,.62],Kl=.97,ql=[3,3.6],Jl={from:3,to:12,floor:.1},Yl={share:[.31,.12],cool:.12,far:[.11,.18],fall:.13},Xl={near:[110,200],bar:.8,gain:.8,cool:.1},Zl={cell:ql,profile:{key:`waverley`,light:`waverleyWindowLight( wv, ww, vWallWindowData, length( vViewPosition ), uWinNight )`,fragment:`
vec3 waverleyWindowLight( vec2 uv, vec2 span, vec2 building, float distanceM, float night ) {
vec2 cell = floor( uv );
vec2 f = uv - cell;
float seed = building.x;
float office = min(1.0, building.y);
float slitBlock = step(1.5, building.y);
float farWall = smoothstep( 140.0, 460.0, distanceM );
float floorUse = winHash( vec2( 0.0, cell.y ), seed, 2.0 );
float homeShare = ${Yl.share[0].toFixed(2)} + ${Yl.share[1].toFixed(2)} * fract( seed * 3.71 + 0.29 );

float share = mix( homeShare, mix( 0.22, 0.83, step( 0.38, floorUse ) ), office );
float cool = mix( ${Yl.cool.toFixed(2)}, 0.83, office );

share = mix(share, 0.38 + 0.14 * floorUse, slitBlock);
cool = mix(cool, 0.58, slitBlock);

cool = mix(cool, ${Xl.cool.toFixed(2)}, slitBlock);
vec4 h = vec4( winHash( cell, seed, 1.0 ), 1.0, winHash( cell, seed, 3.0 ), winHash( cell, seed, 4.0 ) );
float size = winHash( cell, seed, 5.0 );
vec2 halfSize = mix( vec2( 0.15, 0.27 ), vec2( ${Yl.far.map(e=>e.toFixed(3)).join(`, `)} ), farWall ) * mix( 0.75, 1.06, size );
halfSize *= mix( 1.0, 0.90, office );
halfSize.y *= mix(1.0, 0.72 + 0.28 * size, slitBlock);
vec4 rect = vec4( 0.5 - halfSize.x, 0.5 + halfSize.x, 0.56 - halfSize.y, 0.56 + halfSize.y );
float sashNear = 1.0 - smoothstep( ${Xl.near.map(e=>e.toFixed(1)).join(`, `)}, distanceM );
vec4 sashGlass = vec4( ${Ct.stone.map(e=>e.toFixed(4)).join(`, `)} );
rect = mix( rect, sashGlass, sashNear );
vec2 sashF = ( f - sashGlass.xz ) / ( sashGlass.yw - sashGlass.xz );
vec2 sashW = span / ( sashGlass.yw - sashGlass.xz );
vec2 sashQ = fract( sashF * vec2( 3.0, 4.0 ) );
vec2 sashD = min( sashQ, 1.0 - sashQ ) / vec2( 3.0, 4.0 );
float sashBar = max( 1.0 - smoothstep( 0.016, 0.016 + sashW.x, sashD.x ), 1.0 - smoothstep( 0.009, 0.009 + sashW.y, sashD.y ) );
sashBar = max( sashBar, 1.0 - smoothstep( 0.02, 0.02 + sashW.y, abs( sashF.y - 0.5 ) ) );
float sashBlind = step( 0.55, size ) * step( 1.0 - 0.6 * h.w, sashF.y );
float sash = mix( 1.0, ${Xl.gain.toFixed(2)} * ( 1.0 - 0.45 * sashBlind ) * ( 1.0 - ${Xl.bar.toFixed(2)} * sashBar ), sashNear );
float gain = mix( 0.51 - ${Yl.fall.toFixed(2)} * farWall, 0.55 - 0.22 * farWall, office );
gain *= mix(1.0, 0.56 + 0.36 * h.w, slitBlock);
float farPixel = smoothstep( 0.28, 0.64, max( span.x, span.y ) );
vec3 pane = winLight( h, night, share, 0.0, cool ) * winPane( f, rect, span * 0.5 ) * winRoom( f.y, rect ) * sash;

float meanShare = mix(mix(homeShare, 0.60, office), 0.45, slitBlock);
vec3 average = winMean( night, meanShare, 0.0, cool ) * ( 4.0 * halfSize.x * halfSize.y );



float nearRoom = mix( ${Jl.floor.toFixed(2)}, 1.0, smoothstep( ${Jl.from.toFixed(1)}, ${Jl.to.toFixed(1)}, distanceM ) );
return gain * nearRoom * mix( pane, average, farPixel );
}
`}},Ql=`
#ifdef WALL_WIN
#define BALMORAL_ROOM_GRID
#undef WALL_WIN
#endif
float balmoralRoomHash(vec2 room,float salt) {
float h = fract((room.x*3.17+room.y*0.87+salt*5.31)*0.1031);
return fract(h*(h+33.33)*(h+11.73));
}`,$l=`
#if defined( BALMORAL_ROOM_GRID ) && defined( USE_MAP )

vec2 hotelCellSpan = fwidth(vec2(vMapUv.x,hotelHeight));
if (hotelHeight > 0.0 && hotelHeight < 23.3 && uWinNight > 0.003) {
float roomRow = floor((hotelHeight-8.65)/3.65);
float sill = 9.22+3.70*roomRow;
float head = sill+2.56-0.20*roomRow;
float halfWidth = 0.174-0.006*roomRow;
float share = roomRow >= 3.0 ? 0.61 : 0.49;
float bayOffset = abs(fract(vMapUv.x)-0.5);
if (hotelHeight < 8.65) {
roomRow = -1.0;
sill = 5.34;
head = 7.16;
halfWidth = 0.170;
if (hotelHeight < 4.9) {
roomRow = -2.0;
share = 0.42;
sill = 0.66;
halfWidth = 0.274;
head = 3.10+1.15*sqrt(max(0.0,1.0-pow(bayOffset/halfWidth,2.0)));
}
}
vec2 room = vec2(floor(vMapUv.x),roomRow);
float roomOn = step(balmoralRoomHash(room,13.0),share);


if (room.x == 54.0 && room.y == 0.0) roomOn = 0.0;
if (room.x == 54.0 && room.y == 3.0) roomOn = 1.0;
if (room.x == 48.0 && room.y == 1.0) roomOn = 0.0;
if (room.x == 49.0 && room.y == 2.0) roomOn = 1.0;
float turnOn = 0.15+0.52*balmoralRoomHash(room,7.0);
float gain = (0.25+0.07*balmoralRoomHash(room,4.0))*smoothstep(turnOn,turnOn+0.18,uWinNight);

if (roomRow == 0.0) gain *= 0.88;
vec4 aperture = vec4(0.5-halfWidth,0.5+halfWidth,sill,head);
float paneMask = winPane(vec2(fract(vMapUv.x),hotelHeight),aperture,hotelCellSpan*0.5);
float mullion = 1.0-0.54*smoothstep(0.06,0.24,dot(sampledDiffuseColor.rgb,vec3(0.2126,0.7152,0.0722)));


if (roomRow == -2.0) {
mullion = 1.0-0.88*smoothstep(0.06,0.24,dot(sampledDiffuseColor.rgb,vec3(0.2126,0.7152,0.0722)));
gain *= mix(1.0,0.35,smoothstep(sill+1.9,head,hotelHeight));
}

float tone = balmoralRoomHash(room.yx,275.0);
vec3 lamp = vec3(1.28,0.84,0.40);
if (tone < 0.25) lamp = vec3(1.71,0.61,0.134);
else if (tone < 0.35) lamp = vec3(0.823,0.857,0.822);
totalEmissiveRadiance += roomOn*gain*paneMask*mullion*winRoom(hotelHeight,aperture)*lamp;
}

#endif`,eu=`


if (trimZone > 0.0 && trimHeight > 26.05 && trimHeight < 39.45) {


bool mansard = length(vColor.rgb-vec3(${L(V.slate).join(`,`)})) < 0.003 && vStationLampNormal.y < 0.60;
bool roofDeck = vColor.r > 0.99 && vStationLampNormal.y > 0.99 && abs(trimHeight-${ii.mansard.toFixed(2)}) < 0.04;
bool leadCap = length(vColor.rgb-vec3(${L(V.lead).join(`,`)})) < 0.003;


bool stack = trimHeight > ${(ii.mansard-1.05).toFixed(2)} && length(vBalmoralTrimUv) > 0.00001
&& length(vColor.rgb-vec3(${L(V.stone).join(`,`)})) < 0.003;
bool chimneyTop = trimHeight > ${(ii.chimney-.04).toFixed(2)};
if (mansard || roofDeck || leadCap || stack || chimneyTop) {
float stoneResponse = clamp(dot(vColor.rgb,vec3(0.2126,0.7152,0.0722))*2.5,0.58,1.07);
trimRadiance = vec3(0.008,0.007,0.009)*stoneResponse;
}
}

`,tu={reach:16,level:.32},nu=[1,.8,.52],ru={cut:.75,tail:20,feather:6},iu={reach:6,level:.85},au={reach:20,level:.8,x:[60,125]},ou={from:.15,to:.35,core:[.45,.55],level:.66,cool:[1,.9,.76],share:.85};function su(){let e=ou;return`  // waverley-roof-w26-even-begin (wave 26, WAVERLEY_W26_ROOF_NIGHT_EVEN)
  float w26Strong = uStationLampLevel*smoothstep(${$(e.from)},${$(e.to)},interiorLight)*(1.0-smoothstep(${$(e.core[0])},${$(e.core[1])},interiorLight))*${$(e.share)};
  vec3 w26Cool = vec3(${e.cool.map($).join(`,`)});
  totalEmissiveRadiance = mix(totalEmissiveRadiance,w26Cool*${$(e.level)}*dot(totalEmissiveRadiance,vec3(0.2126,0.7152,0.0722))/dot(w26Cool,vec3(0.2126,0.7152,0.0722)),w26Strong);
  // waverley-roof-w26-even-end`}var cu={from:.3,to:.85,lo:.45,hi:1.3};function lu(){let e=cu;return`  // waverley-roof-w28-uneven-begin (wave 28, WAVERLEY_W28_ROOF_NIGHT_UNEVEN)
  totalEmissiveRadiance *= mix(1.0,mix(${$(e.lo)},${$(e.hi)},smoothstep(${$(e.from)},${$(e.to)},w28Raw)),uStationLampLevel);
  // waverley-roof-w28-uneven-end`}var uu={period:.3,width:.05,maxPx:2,near:[3,7],pane:.35,lift:2.4};function du(){let e=uu;return`// waverley-roof-w29-night-bars-begin (wave 29, WAVERLEY_W29_ROOF_NIGHT_BARS)
if (abs(vStationLampNormal.x) > 0.10 && uStationLampSnow < 1.0) {
  float w29U = vStationLampWorld.z/${$(e.period)};
  float w29Fw = max(fwidth(w29U),1e-4);
  float w29Near = 1.0-smoothstep(${$(1/e.near[1])},${$(1/e.near[0])},w29Fw);
  float w29Wf = min(${$(e.width/e.period)},${$(e.maxPx)}*w29Fw);
  float w29A = w29U-0.5*w29Fw;
  float w29B = w29U+0.5*w29Fw;
  float w29Bar = clamp(((floor(w29B)*w29Wf+min(fract(w29B),w29Wf))-(floor(w29A)*w29Wf+min(fract(w29A),w29Wf)))/w29Fw,0.0,1.0);
  totalEmissiveRadiance *= mix(1.0,${$(e.pane)}+${$(e.lift)}*mix(w29Wf,w29Bar,w29Near),uStationLampLevel);
}
// waverley-roof-w29-night-bars-end`}var fu={edge:[58.3,-.2737],from:0,to:40,lo:.35};function pu(){let e=fu;return`// waverley-roof-w32-edge-begin (wave 32, WAVERLEY_W32_ROOF_EDGE)
if (abs(vStationLampNormal.x) > 0.10 && uStationLampSnow < 1.0) {
  float w32In = (${$(e.edge[0])}+${$(e.edge[1])}*vStationLampWorld.x-vStationLampWorld.z)*${$(1/Math.hypot(1,e.edge[1]))};
  totalEmissiveRadiance *= mix(1.0,mix(${$(e.lo)},1.0,smoothstep(${$(e.from)},${$(e.to)},w32In)),uStationLampLevel);
}
// waverley-roof-w32-edge-end`}var mu={fold:[.72,1.12]},hu={reach:.75,tint:[.7,.45,.2],tones:[_e.louvre[0],_e.louvre[1],de.ridge[0],de.flashing[0]]};function gu(){let e=hu,t=A;return`// waverley-roof-w37-ridge-night-begin
{
  float w37Ridge = abs(fract((vW22ValleyWorld.x-${$(t.phase)})/${$(t.pitch)})*${$(t.pitch)}-${$(t.pitch/2)});
#ifdef USE_COLOR
  float w37Cap = min(${e.tones.map(e=>`step(abs(vColor.r-${$(e)}),0.004)`).join(`+`)},1.0)*step(0.5,vW22ValleyN.y);
#else
  float w37Cap = 0.0;
#endif
  diffuseColor.rgb *= mix(vec3(1.0),vec3(${e.tint.map($).join(`,`)}),uW22ValleyLevel*w37Cap*(1.0-step(${$(e.reach)},w37Ridge)));
}
// waverley-roof-w37-ridge-night-end`}var _u=.42,vu={gain:.1},yu=`
// waverley-underside-w22-begin
diffuseColor.a = mix(diffuseColor.a,1.0,uStationLampLevel);
// waverley-underside-w22-end`,bu={tone:[.45,.57,1]},xu=()=>`
// waverley-underside-w25-begin
vec3 w25UndersideTone = mix(vec3(1.0),vec3(${bu.tone.map($).join(`,`)}),uStationLampLevel);
diffuseColor.rgb *= w25UndersideTone;
totalEmissiveRadiance *= w25UndersideTone;
// waverley-underside-w25-end`;function Su(){let e=mu,t=A;return`  // wave 22: graded up each slope (WAVERLEY_W22_ROOF_NIGHT_GRADE)
  float w22NightFold = 1.0-2.0*abs(fract((vStationLampWorld.x-${$(t.phase)})/${$(t.pitch)})-0.5);
  paneLight *= mix(${$(e.fold[0])},${$(e.fold[1])},w22NightFold);`}var Cu=(e,t,n)=>{let r=!1;for(let i=0,a=n.length-1;i<n.length;a=i++)n[i][1]>t!=n[a][1]>t&&e<(n[a][0]-n[i][0])*(t-n[i][1])/(n[a][1]-n[i][1])+n[i][0]&&(r=!r);return r};function wu(e,n){let r=tu,i=ru,o=[];for(let t=0;t<e.length;t+=3)o.push(new a(e[t],e[t+2]));let s=new t().setFromPoints(o).expandByScalar(Math.max(6,r.reach,i.tail+i.feather)+1),c=Math.floor(s.min.x),l=Math.floor(s.min.y),u=Math.ceil(s.max.x)-c,d=Math.ceil(s.max.y)-l,f=new Uint8Array(u*d);for(let e of o){for(let t=Math.floor(e.y-6);t<Math.ceil(e.y+6);t++)for(let n=Math.floor(e.x-6);n<Math.ceil(e.x+6);n++){let r=Math.hypot(n+.5-e.x,t+.5-e.y)/6,i=Math.max(0,1-r*r),a=i*i*(1.2-.2*i*i),o=(t-l)*u+n-c;f[o]=Math.max(f[o],Math.round(255*a))}for(let t=Math.floor(e.y-r.reach);t<Math.ceil(e.y+r.reach);t++)for(let n=Math.floor(e.x-r.reach);n<Math.ceil(e.x+r.reach);n++){let i=Math.hypot(n+.5-e.x,t+.5-e.y)/r.reach,a=Math.max(0,1-i*i),o=(t-l)*u+n-c;f[o]=Math.max(f[o],Math.round(255*r.level*a*a))}}let p=(e,t)=>!!n&&Cu(c+e+.5,l+t+.5,n.outer)&&!n.holes.some(n=>Cu(c+e+.5,l+t+.5,n));for(let e=0;e<u&&n;e++){let t=0;for(let n=0;n<d;n++)t=Math.max(t,f[n*u+e]);if(!t)continue;let n=-1,r=-1;for(let a=0;a<d;a++)f[a*u+e]>=i.cut*t&&(n<0&&(n=a),r=a);for(let[t,a]of[[r,1],[n,-1]]){let n=f[t*u+e];for(let r=1;r<=i.tail+i.feather;r++){let o=t+a*r;if(o<0||o>=d)break;let s=r<=i.tail?1:1-(r-i.tail)/i.feather,c=o*u+e;p(e,o)&&(f[c]=Math.max(f[c],Math.round(n*s)))}}}if(n){let e=iu,t=f.slice();for(let n=0;n<d;n++)for(let r=0;r<u;r++){let i=0;for(let a=-e.reach;a<=e.reach;a++)r+a>=0&&r+a<u&&(i=Math.max(i,t[n*u+r+a]));let a=Math.round(e.level*i),o=n*u+r;a>f[o]&&p(r,n)&&(f[o]=a)}let n=au,r=f.slice();for(let e=0;e<d;e++)for(let t=0;t<u;t++){if(!p(t,e)||c+t+.5<n.x[0]||c+t+.5>n.x[1])continue;let i=0;for(let a=-n.reach;a<=n.reach;a++)if(t+a>=0&&t+a<u){let o=Math.abs(a)/n.reach,s=(1-o*o)*(1-o*o);i=Math.max(i,r[e*u+t+a]*s)}let a=e*u+t;f[a]=Math.max(f[a],Math.round(n.level*i))}}let m=new h(f,u,d,g);return m.minFilter=m.magFilter=b,m.needsUpdate=!0,{map:m,rect:new y(c,l,1/u,1/d)}}var Tu=`

float waverleyRoofAir( vec3 ray, float depth, vec3 centre, vec3 radii, float taper ) {
vec3 offset = (cameraPosition-centre)/radii;
vec3 scaledRay = ray/radii;
float speed = length(scaledRay);
vec3 axis = scaledRay/speed;
float middle = -dot(offset,axis);
vec3 closest = offset+middle*axis;
float density = 1.0-dot(closest,closest);
if (density <= 0.0) return 0.0;
float radius = sqrt(density);
float start = max(-radius,-middle);
float end = min(radius,depth*speed-middle);
if (end <= start) return 0.0;

float column = (end-start)*(density-(start*start+start*end+end*end)/3.0)/speed;


return column*mix(1.0,density,taper);
}
`,Eu=`

if (cameraPosition.y > 11.0) {
vec3 roofAirRay = vWaverleyRoofAirWorld-cameraPosition;
float roofAirDepth = length(roofAirRay);
if (roofAirDepth > 34.0) {
vec3 roofAirDir = roofAirRay/roofAirDepth;
float hillView = smoothstep(24.0,38.0,cameraPosition.y);
vec3 footprint = mix(vec3(1.0),vec3(0.80,1.0,0.86),hillView);
float westAir = waverleyRoofAir(roofAirDir,roofAirDepth,vec3(-4.0,15.0,-5.0),vec3(108.0,9.5,78.0)*footprint,hillView);
float eastAir = waverleyRoofAir(roofAirDir,roofAirDepth,vec3(205.0,16.0,-40.0),vec3(112.0,15.0,70.0)*footprint,hillView);
float scatter = (1.0-exp(-(westAir+eastAir)/mix(47.0,62.0,hillView)))*smoothstep(34.0,95.0,roofAirDepth)
*smoothstep(11.0,15.0,cameraPosition.y)*uWaverleyRoofAir;
gl_FragColor.rgb += mix(vec3(0.066,0.084,0.104),vec3(0.124,0.090,0.059),hillView)*scatter;
}
}
`,Du=[`waverley-building-walls`,`waverley-building-ashlar`,`waverley-building-tops`,`waverley-city-monuments`,`waverley-scott-monument`,`waverley-tree-crowns`,`waverley-ground`,`waverley-ground-cover`,`waverley-frontage-structure`,`waverley-steps-wall`,`waverley-balmoral-facade`,`waverley-bridge-decks`,`waverley-mapped-roofs`,`waverley-roof-strips`,`waverley-central-block`,`waverley-central-block-top`],Ou={spread:[.3,.12],floor:.1,peak:1.6,fall:3.2},ku=.35,Au={level:.55,low:.6,fall:2.5};function ju(){let e=Au;return`// waverley-w32-steps-skin-begin (WAVERLEY_W32_STEPS_SKIN)
#ifdef USE_COLOR
{
  float w32Skin = min(1.0,${[G.skin,G.skinArris,G.skinSurround,G.skinJoint,G.skinBar].map(e=>`step(length(vColor.rgb-vec3(${L(e).map(e=>e.toFixed(5)).join(`,`)})),0.002)`).join(`+`)})*uStationLampLevel;
  float w32Grade = ${$(e.level)}*(1.0-${$(e.low)}*(1.0-exp(-max(0.0,vStepsPool.y-0.3)/${$(e.fall)})));
  totalEmissiveRadiance *= mix(1.0,w32Grade,w32Skin);
  reflectedLight.directDiffuse *= mix(1.0,w32Grade,w32Skin);
  reflectedLight.indirectDiffuse *= mix(1.0,w32Grade,w32Skin);
}
#endif
// waverley-w32-steps-skin-end`}var Mu={flag:100,floor:.35},Nu={flag:1e3,steps:40},Pu=(e,t)=>e-4*(Nu.flag/4+Math.round(Math.max(0,Math.min(1,t))*Nu.steps)),Fu=`
// lawn-night-begin
#ifdef WAVERLEY_CRISP_LAWN
diffuseColor.rgb = mix( diffuseColor.rgb, ${bt.dark.toFixed(2)}*mix( vec3( dot( diffuseColor.rgb, vec3( 0.2126, 0.7152, 0.0722 ) ) ), diffuseColor.rgb, ${bt.sat.toFixed(2)} ), crispLawn*uStationLampLevel );
diffuseColor.rgb *= 1.0 + ${bt.path.toFixed(2)}*gpOn*uStationLampLevel; // W26: the gardens' paths a touch lighter by night (LAWN_NIGHT.path)
#endif
// lawn-night-end`,Iu={names:[`waverley-castle-crag`,`waverley-crag-scrub`,`waverley-ground-cover`],down:[38,59],foot:.4,across:.8,pools:[9,5],crest:[54,66],below:.6},Lu={colour:[1,.72,.42],gain:3.3,top:.5,fallFrom:50,fallTo:100,rockFrom:6,rockTo:60,northFrom:215,northTo:290,rock:.6},Ru={gain:{"waverley-city-monuments":.52,"waverley-building-walls":.22,"waverley-building-ashlar":.22,"waverley-building-tops":.7},top:.4,fallFrom:48,fallTo:72},zu={colour:[1,.84,.62],gain:1.5,reach:16,floor:.45},Bu={at:[488.2,-273],r:4.6,foot:60.8,from:[-.6,-.8],away:.21,fall:[2,14],top:.3,gain:.56},Vu=`
// calton-flood-begin
  float nelson = step(477.0,vStationLampWorld.x)*step(vStationLampWorld.x,499.0)*step(-285.0,vStationLampWorld.z)*step(vStationLampWorld.z,-263.0);
  float national = step(529.0,vStationLampWorld.x)*step(vStationLampWorld.x,545.0)*step(-334.0,vStationLampWorld.z)*step(vStationLampWorld.z,-299.0);
  nelson *= step(length(vStationLampWorld.xz-vec2(${Bu.at.map(e=>e.toFixed(1)).join(`,`)})),${Bu.r.toFixed(1)})*step(${Bu.foot.toFixed(1)}-0.2,vStationLampWorld.y); // W29: the tower only (CALTON_NELSON_FLOOD)
  float caltonFoot = mix(53.0,${Bu.foot.toFixed(1)},nelson);
  float caltonUp = max(0.0,vStationLampWorld.y-caltonFoot);
  float caltonFace = 1.0-0.85*abs(normalize(vStationLampNormal).y);
  float nelsonSide = mix(1.0, mix(${Bu.away.toFixed(2)}, 1.0, 0.5+0.5*dot(normalize(vStationLampNormal.xz+vec2(1e-4,0.0)), vec2(${Bu.from.map(e=>e.toFixed(2)).join(`,`)})))*mix(1.0, ${Bu.top.toFixed(2)}, smoothstep(${Bu.fall.map(e=>e.toFixed(1)).join(`,`)}, caltonUp)), nelson); // W36: rounded and graded (CALTON_NELSON_FLOOD.from)
  nelsonSide *= mix(1.0, ${Bu.gain.toFixed(2)}, nelson); // W38: the tower's own gain (CALTON_NELSON_FLOOD.gain)
  totalEmissiveRadiance += uStationLampLevel*max(nelson,national)*nelsonSide*vec3(${zu.colour.map(e=>e.toFixed(2)).join(`,`)})*diffuseColor.rgb
    *caltonFace*${zu.gain.toFixed(2)}*mix(${zu.floor.toFixed(2)},1.0,exp(-caltonUp/${zu.reach.toFixed(1)}));
// calton-flood-end`,Hu=[1.6,1.2,.8],Uu={colour:[.95,.66,.36],dome:[.03,.022],domeReach:[0,3.8],laylight:[.24,.012],laylightReach:[0,2.2],window:.04,glassColour:[.85,.72,.55],globe:[2,1.7,1.2],pool:{gain:.8,sigma:1.7},shop:[.3,.62],shopColour:[.95,.7,.4],wall:{gain:1.8,sigma:2.2,top:6.7},laylightFloor:.07,lampLay:.2,lampLayReach:2,halo:{gain:1.2,sigma:.5,colour:[1,.9,.76],grey:.5},ornament:.3},$=e=>`(${e.toFixed(3)})`,Wu=e=>`vec2(${$(e[0])},${$(e[1])})`,Gu=`
// booking-hall-dome-night-begin
#ifdef USE_MAP
if ( vMapUv.x < 0.25 ) diffuseColor.rgb = mix( diffuseColor.rgb, texture2D( uHallNightDome, vec2( vMapUv.x * 4.0, vMapUv.y ) ).rgb, uStationLampLevel );
#endif
// booking-hall-dome-night-end`;function Ku(e){let t=e=>{let t=new d(e);return`vec3(${$(t.r)},${$(t.g)},${$(t.b)})`},n=mt,r=vt;return`
// booking-hall-walls-night-begin
{
vec3 w27WallDay = diffuseColor.rgb;
${[`wall`,`wallPanel`,`panel`,`pilaster`,`dado`].map(e=>`if (length(diffuseColor.rgb-${t(r[e])}) < 0.002) diffuseColor.rgb = ${t(n[e])};`).join(`
`)}
totalEmissiveRadiance += uStationLampLevel*vec3(${e.map($).join(`,`)})*(diffuseColor.rgb-w27WallDay);
}
// booking-hall-walls-night-end`}function qu(e=!0){let t=Uu,n=lt().centre,r=ut().map(e=>`length(vStationLampWorld.xz-${Wu(e)})`).reduce((e,t)=>`min(${e},${t})`),i=it().map(e=>`length(vStationLampWorld.xz-${Wu(e)})`).reduce((e,t)=>`min(${e},${t})`);return`
// booking-hall-night-begin
float hallR = length(vStationLampWorld.xz-${Wu(n)});
float hallLay = ${r};
${e?`float hallLampLay = ${i};
`:``}float hallDome = 1.0-step(4.4,hallR);
float hallWin = (1.0-hallDome)*(1.0-step(0.3,abs(vStationLampNormal.y)));
float hallGlow = hallDome*mix(${$(t.dome[0])},${$(t.dome[1])},smoothstep(${$(t.domeReach[0])},${$(t.domeReach[1])},hallR))
  + (1.0-hallDome)*(1.0-hallWin)*${e?`max(mix(${$(t.laylight[0])},${$(t.laylightFloor)},smoothstep(${$(t.laylightReach[0])},${$(t.laylightReach[1])},hallLay)),
      ${$(t.lampLay)}*(1.0-smoothstep(0.0,${$(t.lampLayReach)},hallLampLay)))`:`mix(${$(t.laylight[0])},${$(t.laylight[1])},smoothstep(${$(t.laylightReach[0])},${$(t.laylightReach[1])},hallLay))`}
  + hallWin*${$(e?$e.nightWindow:t.window)};
totalEmissiveRadiance = mix(totalEmissiveRadiance,vec3(${t.glassColour.map($).join(`,`)})*diffuseColor.rgb*hallGlow,uStationLampLevel);${e?Rt():``}
// booking-hall-night-end`}function Ju(e,t=!0){let n=Uu,r=$(1/(2*n.pool.sigma*n.pool.sigma)),i=ut().map(e=>{let t=`(vStationLampWorld.xz-${Wu(e)})`;return`exp(-dot(${t},${t})*${r})`}).join(`+`),a=I,o=e+a.height-a.pendantDrop-.05-a.globeRadius,s=$(1/(2*n.wall.sigma*n.wall.sigma)),c=ut().map(e=>{let t=`(vStationLampWorld-vec3(${$(e[0])},${$(o)},${$(e[1])}))`;return`exp(-dot(${t},${t})*${s})`}).join(`+`),l=e+a.height-a.beamDepth-.04-a.lampDrop-a.globeRadius,u=$(1/(2*n.halo.sigma*n.halo.sigma)),d=it().map(e=>{let t=`(vStationLampWorld-vec3(${$(e[0])},${$(l)},${$(e[1])}))`;return`exp(-dot(${t},${t})*${u})`}).join(`+`);return`
// booking-hall-lamps-begin
float hallGlobe = step(0.75,diffuseColor.r);
// Wave 7 pass 3 (w7 hall p2 cmp score: flat white octagons at night): the globe brightest where it faces down, falling to an eighth at its
// sides, so from the floor each reads as a lit sphere, not a disc (hall5 capture: a linear fall to a third still saturated flat).
totalEmissiveRadiance += uStationLampLevel*hallGlobe*(0.12+0.88*pow(max(0.0,-vStationLampNormal.y),2.0))*vec3(${n.globe.map($).join(`,`)});
float hallFloor = step(0.9,vStationLampNormal.y)*(1.0-step(${$(e+.3)},vStationLampWorld.y));
totalEmissiveRadiance += uStationLampLevel*hallFloor*min(1.0,${i})*${$(n.pool.gain)}*vec3(${n.colour.map($).join(`,`)})*diffuseColor.rgb;
float hallUpright = (1.0-step(0.3,abs(vStationLampNormal.y)))*(1.0-smoothstep(${$(e+n.wall.top-1)},${$(e+n.wall.top)},vStationLampWorld.y));
totalEmissiveRadiance += uStationLampLevel*hallUpright*min(1.0,${c})*${$(n.wall.gain)}*vec3(${n.colour.map($).join(`,`)})*diffuseColor.rgb;
${t?`// Wave 9: each globe's pool on the beams and ceiling round it (WAVERLEY_HALL_NIGHT.halo); not on the globes themselves.
totalEmissiveRadiance += uStationLampLevel*(1.0-hallGlobe)*min(1.0,${d})*${$(n.halo.gain)}*vec3(${n.halo.colour.map($).join(`,`)})*mix(diffuseColor.rgb,vec3(dot(diffuseColor.rgb,vec3(0.2126,0.7152,0.0722))),${$(n.halo.grey)});
// Wave 12: the ceiling ornament round the dome subdued (WAVERLEY_HALL_NIGHT.ornament). (Wave 43: and under the sunk ribs, w43OrnBand.)
float hallOrn = step(0.5,-vStationLampNormal.y)*${at(e+a.height)};
totalEmissiveRadiance *= 1.0-${$(n.ornament)}*uStationLampLevel*hallOrn;
`:``}// booking-hall-lamps-end`}var Yu={from:6.9,sigma:.9,dark:.35,gain:.3};function Xu(e){let t=Yu,n=I,r=$(1/(2*t.sigma*t.sigma)),i=e+n.height-n.beamDepth-.04-n.lampDrop-n.globeRadius,a=e+n.height-n.pendantDrop-.05-n.globeRadius,o=[...it().map(e=>[e[0],i,e[1]]),...ut().map(e=>[e[0],a,e[1]])].map(([e,t,n])=>{let i=`(vStationLampWorld-vec3(${$(e)},${$(t)},${$(n)}))`;return`exp(-dot(${i},${i})*${r})`}).join(`+`);return`// waverley-w32-hall-ceiling-begin (WAVERLEY_W32_HALL_CEILING)
{
  float w32High = step(${$(e+t.from)},vStationLampWorld.y)*(1.0-step(0.75,diffuseColor.r))*uStationLampLevel;
  float w32Near = min(1.0,${o});
  float w32Fall = mix(1.0,mix(${$(t.dark)},1.0,w32Near),w32High);
  reflectedLight.directDiffuse *= w32Fall;
  reflectedLight.indirectDiffuse *= w32Fall;
  totalEmissiveRadiance *= w32Fall;
  totalEmissiveRadiance += w32High*w32Near*${$(t.gain)}*vec3(${Uu.halo.colour.map($).join(`,`)})*diffuseColor.rgb;
}
// waverley-w32-hall-ceiling-end`}var Zu={from:6.9,gain:.105,grey:.4,upright:.2,globe:[2.4,2.15,1.7],rim:.5};function Qu(e){let t=Zu;return`
// waverley-w34-hall-day-begin
float w34Day = 1.0-uStationLampLevel;
float w34Globe = step(0.75,diffuseColor.r);
float w34Down = mix(${$(t.upright)},1.0,smoothstep(0.3,0.9,-vStationLampNormal.y))*step(${$(e+t.from)},vStationLampWorld.y);
vec3 w34Paint = mix(diffuseColor.rgb,vec3(dot(diffuseColor.rgb,vec3(0.2126,0.7152,0.0722))),${$(t.grey)});
totalEmissiveRadiance += w34Day*(1.0-w34Globe)*w34Down*${$(t.gain)}*w34Paint;
totalEmissiveRadiance += w34Day*w34Globe*mix(${$(t.rim)},1.0,max(0.0,-vStationLampNormal.y))*vec3(${t.globe.map($).join(`,`)});
// waverley-w34-hall-day-end`}function $u(e,t=!0){let n=Uu,r=ed;return t?`
// shopfront-night-begin
float shopGlass = step(diffuseColor.g+0.002,diffuseColor.b);
float shopY = vStationLampWorld.y-${$(e)};
float shopAlong = dot(vStationLampWorld.xz,vec2(-vStationLampNormal.z,vStationLampNormal.x));
float shopGrade = mix(${$(r.grade[0])},${$(r.grade[1])},smoothstep(0.6,2.45,shopY)) + ${$(r.ceiling)}*smoothstep(2.1,2.4,shopY);
float shopShelf = 1.0-${$(r.shelfDark)}*step(${$(1-r.shelf/r.shelfPitch)},fract((shopY-0.6)/${$(r.shelfPitch)}))*step(0.6,shopY)*step(shopY,2.0);
float shopPost = 1.0-${$(r.postDark)}*step(${$(1-r.post/r.postPitch)},fract(shopAlong/${$(r.postPitch)}));
vec2 shopCell = floor(vec2(shopAlong/${$(r.stock)},shopY/${$(r.shelfPitch)}));
float shopStock = 1.0-${$(r.stockVary)}*fract(sin(dot(shopCell,vec2(12.9898,78.233)))*43758.5453);
totalEmissiveRadiance += uStationLampLevel*shopGlass*shopGrade*shopShelf*shopPost*shopStock*vec3(${n.shopColour.map($).join(`,`)});
// shopfront-night-end`:`
// shopfront-night-begin
float shopGlass = step(diffuseColor.g+0.002,diffuseColor.b);
float shopGrade = mix(${$(n.shop[0])},${$(n.shop[1])},smoothstep(0.45,2.45,vStationLampWorld.y-${$(e)}));
totalEmissiveRadiance += uStationLampLevel*shopGlass*shopGrade*vec3(${n.shopColour.map($).join(`,`)});
// shopfront-night-end`}var ed={grade:[.08,.3],ceiling:.22,shelf:.07,shelfPitch:.42,shelfDark:.7,post:.08,postPitch:.9,postDark:.6,stock:.3,stockVary:.45},td={trackbed:[.072,.057,.043],spill:[.086,.05,.021],spillAt:[-75,-42],sleepers:1.6,rails:2369323},nd={fill:[.026,.024,.022],rails:4672853,fall:[.3,9]},rd={strip:.9,fill:[1.05,.87,.59],moon:Ye.tone.map(e=>1/e)},id={lift:1,west:[-74.75,.269],east:[314.67,.2652],feather:6},ad={sky:.12,moon:.3,fill:.35},od=()=>{let e=id,t=e=>`(${$(e[0])}+${$(e[1])}*vStationLampWorld.z)`;return`smoothstep(${t(e.west)},${t(e.west)}+${$(e.feather)},vStationLampWorld.x)*(1.0-smoothstep(${t(e.east)}-${$(e.feather)},${t(e.east)},vStationLampWorld.x))`},sd=e=>{let t=id,n=e=>`(${$(e[0])}+${$(e[1])}*vStationLampWorld.z)`;return`totalEmissiveRadiance += uStationLampLevel*diffuseColor.rgb*vec3(${nd.fill.map((e,n)=>$(e*rd.fill[n]*t.lift)).join(`,`)})*${e}*smoothstep(${n(t.west)},${n(t.west)}+${$(t.feather)},vStationLampWorld.x)*(1.0-smoothstep(${n(t.east)}-${$(t.feather)},${n(t.east)},vStationLampWorld.x)); // wave 32 (WAVERLEY_W32_PAVING_LIFT)`},cd={gain:.12,upright:.22,coping:[.85,1],band:.04,floor:.07,copingMoon:.3,copingFloor:.6,pool:[2,12],axis:[.272,.962],across:.7,moon:.7,colour:[1,.69,.38]},ld={north:[-53.1,-.3237],south:[57.93,-.2724],feather:3,top:[10,11.5],keep:.15};function ud(){let e=ld;return`// waverley-w32-nb-under-roof-begin (WAVERLEY_W32_NB_UNDER_ROOF)
  float w32NbNorth = ${$(e.north[0])}+${$(e.north[1])}*vStationLampWorld.x;
  float w32NbSouth = ${$(e.south[0])}+${$(e.south[1])}*vStationLampWorld.x;
  float w32NbUnder = smoothstep(w32NbNorth-${$(e.feather)},w32NbNorth,vStationLampWorld.z)*(1.0-smoothstep(w32NbSouth,w32NbSouth+${$(e.feather)},vStationLampWorld.z))
    *(1.0-smoothstep(${$(e.top[0])},${$(e.top[1])},vStationLampWorld.y));
  streetWash *= mix(1.0,${$(e.keep)},w32NbUnder);
  archWash *= mix(1.0,${$(e.keep)},w32NbUnder);
  // waverley-w32-nb-under-roof-end`}var dd=`
// north-bridge-parapet-night-begin
{
  float nbAll = (1.0-step(-0.5,vNorthBridgeDeck))*uStationLampLevel;
  float nbPar = nbAll*(1.0-step(0.001,vBridgeSun));
  reflectedLight.directDiffuse = mix(reflectedLight.directDiffuse,vec3(dot(reflectedLight.directDiffuse,vec3(0.2126,0.7152,0.0722))),nbAll*${cd.moon.toFixed(2)});
  reflectedLight.indirectDiffuse = mix(reflectedLight.indirectDiffuse,vec3(dot(reflectedLight.indirectDiffuse,vec3(0.2126,0.7152,0.0722))),nbAll*${cd.moon.toFixed(2)});
  float nbCoping = smoothstep(${cd.coping.map(e=>e.toFixed(2)).join(`,`)},vStationLampWorld.y+vNorthBridgeDeck)*nbAll;
  reflectedLight.directDiffuse *= 1.0-${(1-cd.copingMoon).toFixed(2)}*nbCoping;
  reflectedLight.indirectDiffuse *= 1.0-${(1-cd.copingMoon).toFixed(2)}*nbCoping;
  totalEmissiveRadiance += nbAll*(1.0-${(1-cd.copingFloor).toFixed(2)}*smoothstep(${cd.coping.map(e=>e.toFixed(2)).join(`,`)},vStationLampWorld.y+vNorthBridgeDeck))*max(vec3(0.0),${cd.floor.toFixed(3)}*clamp(1.5-1.5*dot(diffuseColor.rgb,vec3(0.2126,0.7152,0.0722)),0.5,1.0)*diffuseColor.rgb-reflectedLight.directDiffuse-reflectedLight.indirectDiffuse);
  float nbPool = 0.0;${jt.map(([e,,t],n,r,i=cd.axis.map(e=>e.toFixed(3)).join(`,`),a=[cd.axis[1],-cd.axis[0]].map(e=>e.toFixed(3)).join(`,`))=>`
  vec2 nbL${n} = vStationLampWorld.xz-vec2(${e.toFixed(2)},${t.toFixed(2)}); nbPool += 1.0-smoothstep(${cd.pool.map(e=>e.toFixed(1)).join(`,`)},length(vec2(dot(nbL${n},vec2(${i})),${cd.across.toFixed(2)}*dot(nbL${n},vec2(${a})))));`).join(``)}
  vec3 nbAlbedo = diffuseColor.rgb*dot(diffuseColor.rgb,vec3(0.2126,0.7152,0.0722));
  totalEmissiveRadiance += nbPar*min(nbPool,1.0)*mix(${cd.upright.toFixed(2)},1.0,max(max(normalize(vStationLampNormal).y,0.0),${cd.band.toFixed(2)}*smoothstep(${cd.coping.map(e=>e.toFixed(2)).join(`,`)},vStationLampWorld.y+vNorthBridgeDeck)))*${cd.gain.toFixed(3)}*vec3(${cd.colour.map(e=>e.toFixed(2)).join(`,`)})*nbAlbedo;
}
// north-bridge-parapet-night-end`;function fd(e,t){let a={value:0},o=[],s=[],l=()=>a.value>.003,u=e.getObjectByName(`waverley-balmoral-facade`),f=u?new r().setFromObject(u):new r,p=e.getObjectByName(`waverley-balmoral-tower`),m=new r;p&&f.union(m.setFromObject(p));let h=(t,n,r=`1.0`,i=!1,c=``,u=!1,d,f)=>{let p=e.getObjectByName(t)?.material;if(!p?.isMeshLambertMaterial)return;let m=p.onBeforeCompile,h=p.customProgramCacheKey,g=!!f||typeof c==`function`;p.onBeforeCompile=(e,t)=>{m.call(p,e,t),e.uniforms.uStationLampLevel=a,e.uniforms.uStationLampSnow=Ne.snowCover,e.uniforms.uStationLampFog=Ne.fog;let o=l(),s=o?f:void 0;if(s?.uniforms&&Object.assign(e.uniforms,s.uniforms),e.vertexShader=e.vertexShader.replace(`#include <common>`,`#include <common>
varying vec3 vStationLampWorld;
varying vec3 vStationLampNormal;`).replace(`#include <project_vertex>`,`#include <project_vertex>
vStationLampWorld = (modelMatrix * vec4(transformed,1.0)).xyz;
vStationLampNormal = normalize(mat3(modelMatrix)*objectNormal);`),e.fragmentShader=e.fragmentShader.replace(`#include <common>`,`#include <common>
uniform float uStationLampLevel;
uniform float uStationLampSnow;
uniform float uStationLampFog;
varying vec3 vStationLampWorld;
varying vec3 vStationLampNormal;`).replace(`#include <emissivemap_fragment>`,`#include <emissivemap_fragment>
// station-light-begin: glowing glazing follows its cassette bars, never the opaque snow.
totalEmissiveRadiance += uStationLampLevel * vec3(${n.join(`,`)}) * diffuseColor.rgb * (${r})${i?` * (1.0 - uStationLampSnow)`:``};
// station-light-end
${typeof c==`function`?c(o):c}${s?.code?`
`+s.code:``}`),s?.declarations&&(e.fragmentShader=e.fragmentShader.replace(`#include <common>`,`#include <common>\n${s.declarations}`)),s?.afterEmission&&(e.fragmentShader=e.fragmentShader.replace(`#include <lights_lambert_fragment>`,`${s.afterEmission}\n#include <lights_lambert_fragment>`)),s?.diffuse&&(e.fragmentShader=e.fragmentShader.replace(`#include <lights_fragment_end>`,`#include <lights_fragment_end>\n${s.diffuse}`)),s?.fog&&(e.fragmentShader=e.fragmentShader.replace(`#include <premultiplied_alpha_fragment>`,`#if defined( USE_FOG ) && !defined( FOG_EXP2 )\n${s.fog}\n#endif\n#include <premultiplied_alpha_fragment>`)),d){let{declaration:t,varying:n,assignment:r}=d;e.vertexShader=e.vertexShader.replace(`#include <common>`,`#include <common>\n${t}\n${n}`).replace(`#include <begin_vertex>`,`#include <begin_vertex>\n${r}`),e.fragmentShader=e.fragmentShader.replace(`#include <common>`,`#include <common>\n${n}`)}u&&(e.fragmentShader=e.fragmentShader.replace(`#include <lights_fragment_end>`,`#include <lights_fragment_end>
// station-platform-ambient-begin
reflectedLight.indirectDiffuse *= mix(1.0,0.15,uStationLampLevel);
reflectedLight.directDiffuse *= mix(1.0,0.45,uStationLampLevel);
// station-platform-ambient-end`))},p.customProgramCacheKey=()=>h.call(p)+`-station-night-`+t+(g&&l()?`-uplight`:``),g&&s.push(p),p.needsUpdate=!0,o.push(()=>{p.onBeforeCompile=m,p.customProgramCacheKey=h,p.needsUpdate=!0})},g=e.getObjectByName(`waverley-roof-underside`)?.material;g&&(g.userData.w22DepthWrite=g.depthWrite,o.push(()=>{g.depthWrite=g.userData.w22DepthWrite}));let _=e.getObjectByName(`waverley-roof`),v=_?.userData.platformLampHeads,y=(e.getObjectByName(`waverley-platform-surfaces`)?.material)?.userData.clusterPools,b=v?.length?wu(v,_?.userData.roofFootprint):void 0;b&&o.push(()=>b.map.dispose());for(let[t,n]of[[`waverley-ground`,`ground`],[`waverley-ballast`,`ballast`],[`waverley-sleepers`,`sleepers`]]){let r=e.getObjectByName(t)?.material;if(!r?.isMeshLambertMaterial)continue;let i=r.onBeforeCompile,c=r.customProgramCacheKey,u=xt,d=td,f=n===`ground`?`*(1.0-smoothstep(${$(le.ground+u.ground.level[0])},${$(le.ground+u.ground.level[1])},tbnWorld.y))`:``;r.onBeforeCompile=(e,t)=>{i.call(r,e,t),l()&&(e.uniforms.uW28TrackbedLevel=a,y&&Object.assign(e.uniforms,{uW38PoolMap:{value:y.map},uW38PoolRect:{value:y.rect}}),e.fragmentShader=e.fragmentShader.replace(`#include <common>`,`#include <common>\nuniform float uW28TrackbedLevel;${y?`
uniform sampler2D uW38PoolMap;
uniform vec4 uW38PoolRect;`:``}`).replace(`#include <emissivemap_fragment>`,`#include <emissivemap_fragment>
// waverley-w28-trackbed-night-begin
{
  vec3 tbnWorld = cameraPosition - vViewPosition * mat3(viewMatrix);
  float tbnWest = (1.0-smoothstep(${$(u.west[1])},${$(u.west[0])},tbnWorld.x))${f};${Ae(n,`uW28TrackbedLevel*tbnWest`)}
  float tbnSpill = smoothstep(${$(d.spillAt[0])},${$(d.spillAt[1])},tbnWorld.x);
  totalEmissiveRadiance += uW28TrackbedLevel*tbnWest*${$(n===`sleepers`?d.sleepers:1)}*${qt(`tbnWorld.x`)}*diffuseColor.rgb*((vec3(${d.trackbed.map($).join(`,`)})+tbnSpill*vec3(${d.spill.map($).join(`,`)}))*${ze(`tbnWorld.x`)}${y?`+${rt(`tbnWorld.xz`)}`:``}); // wave 38: falls and cools toward the Mound, the canopies' pools (waverley-w38-night.ts)
}
// waverley-w28-trackbed-night-end`))},r.customProgramCacheKey=()=>c.call(r)+(l()?`-w28-trackbed-night`:``),s.push(r),r.needsUpdate=!0,o.push(()=>{r.onBeforeCompile=i,r.customProgramCacheKey=c,r.needsUpdate=!0})}{let t=gt(e,a,l,y,Qe.lamp,s);t&&o.push(t)}for(let[t,n]of[[`waverley-ballast`,`trackbed`],[`waverley-sleepers`,`trackbed`],[`waverley-rail-heads`,`trackbed`],[`waverley-roof-ironwork`,`steel`],[`waverley-roof-runners`,`steel`],[`waverley-columns-and-furniture`,`steel`]]){let r=e.getObjectByName(t)?.material;if(!r?.isMeshLambertMaterial)continue;let i=r.onBeforeCompile,c=r.customProgramCacheKey;r.onBeforeCompile=(e,t)=>{i.call(r,e,t),l()&&(e.uniforms.uW36NightLevel=a,e.fragmentShader=e.fragmentShader.replace(`#include <common>`,`#include <common>
uniform float uW36NightLevel;`).replace(`#include <lights_fragment_end>`,`#include <lights_fragment_end>${Kt(n)}`))},r.customProgramCacheKey=()=>c.call(r)+(l()?`-w36-`+n+`-night`:``),s.push(r),r.needsUpdate=!0,o.push(()=>{r.onBeforeCompile=i,r.customProgramCacheKey=c,r.needsUpdate=!0})}{let t=e.getObjectByName(`waverley-columns-and-furniture`)?.material;if(t?.isMeshLambertMaterial&&y){let e=t.onBeforeCompile,n=t.customProgramCacheKey;t.onBeforeCompile=(n,r)=>{e.call(t,n,r),l()&&(Object.assign(n.uniforms,{uW38Level:a,uW38PoolMap:{value:y.map},uW38PoolRect:{value:y.rect}}),n.fragmentShader=n.fragmentShader.replace(`#include <common>`,`#include <common>
uniform float uW38Level;
uniform sampler2D uW38PoolMap;
uniform vec4 uW38PoolRect;`).replace(`#include <lights_fragment_end>`,`#include <lights_fragment_end>${Je()}`))},t.customProgramCacheKey=()=>n.call(t)+(l()?`-w38-floor-night`:``),s.push(t),t.needsUpdate=!0,o.push(()=>{t.onBeforeCompile=e,t.customProgramCacheKey=n,t.needsUpdate=!0})}}me(e,a,l,s,o),He(e,l,s,o);{let t=e.getObjectByName(`waverley-platform-fronts`)?.material,n=t?.isMeshLambertMaterial?Xe(t,a,l):void 0;t&&n&&(s.push(t),o.push(n))}for(let t of[`waverley-platform-edges`,`waverley-platform-tactile`]){let n=e.getObjectByName(t)?.material;if(!n?.isMeshLambertMaterial)continue;let r=n.onBeforeCompile,i=n.customProgramCacheKey;n.onBeforeCompile=(e,t)=>{r.call(n,e,t),l()&&(e.uniforms.uStationLampLevel=a,e.vertexShader=e.vertexShader.replace(`#include <common>`,`#include <common>
varying vec3 vStationLampWorld;`).replace(`#include <project_vertex>`,`#include <project_vertex>
vStationLampWorld = (modelMatrix * vec4(transformed,1.0)).xyz;`),e.fragmentShader=e.fragmentShader.replace(`#include <common>`,`#include <common>
uniform float uStationLampLevel;
varying vec3 vStationLampWorld;`).replace(`#include <lights_fragment_end>`,`#include <lights_fragment_end>
// waverley-w34-edge-night-begin
reflectedLight.indirectDiffuse *= mix(1.0, ${$(ad.sky)}, uStationLampLevel);
reflectedLight.directDiffuse *= mix(1.0, ${$(ad.moon)}, uStationLampLevel);
totalEmissiveRadiance = mix(totalEmissiveRadiance, diffuseColor.rgb*vec3(${nd.fill.map((e,t)=>$(e*rd.fill[t]*ad.fill)).join(`,`)}), uStationLampLevel);
${sd($(ad.fill))}
// waverley-w34-edge-night-end`))},n.customProgramCacheKey=()=>i.call(n)+(l()?`-w34-edge-night`:``),s.push(n),n.needsUpdate=!0,o.push(()=>{n.onBeforeCompile=r,n.customProgramCacheKey=i,n.needsUpdate=!0})}Ze(e,a,l,s,o,y),Ys(e,a,l,s,o);let x=e.getObjectByName(`waverley-roof-strips`)?.material;if(x?.isMeshLambertMaterial&&b){let e=x.onBeforeCompile,t=x.customProgramCacheKey,n=A,r=fe,i=[r.tone[0],r.seams.light,r.seams.dark];x.onBeforeCompile=(t,o)=>{e.call(x,t,o),l()&&(Object.assign(t.uniforms,{uW22ValleyLight:{value:b.map},uW22ValleyRect:{value:b.rect},uW22ValleyLevel:a}),t.vertexShader=t.vertexShader.replace(`#include <common>`,`#include <common>
varying vec3 vW22ValleyWorld;
varying vec3 vW22ValleyN;`).replace(`#include <project_vertex>`,`#include <project_vertex>
vW22ValleyWorld = (modelMatrix*vec4(transformed,1.0)).xyz;
vW22ValleyN = normalize(mat3(modelMatrix)*objectNormal);`),t.fragmentShader=t.fragmentShader.replace(`#include <common>`,`#include <common>
varying vec3 vW22ValleyWorld;
varying vec3 vW22ValleyN;
uniform sampler2D uW22ValleyLight;
uniform vec4 uW22ValleyRect;
uniform float uW22ValleyLevel;
#define WAVERLEY_W39_STRIP_DAY (1.0-uW22ValleyLevel)`).replace(`#include <emissivemap_fragment>`,`#include <emissivemap_fragment>
// waverley-roof-w22-valley-begin
#ifdef USE_COLOR
{
  float w22Sheet = ${i.map(e=>`step(abs(vColor.r-${$(e)}),0.004)`).join(`+`)};
  w22Sheet *= step(0.1,abs(vW22ValleyN.x))*step(0.5,vW22ValleyN.y);
  float w22ValleyFold = 1.0-2.0*abs(fract((vW22ValleyWorld.x-${$(n.phase)})/${$(n.pitch)})-0.5);
  float w22Furrow = ${$(n.phase)}+${$(n.pitch)}*floor((vW22ValleyWorld.x-${$(n.phase)})/${$(n.pitch)}+0.5);
  float w22Across = texture2D(uW22ValleyLight,(vec2(2.0*w22Furrow-vW22ValleyWorld.x,vW22ValleyWorld.z)-uW22ValleyRect.xy)*uW22ValleyRect.zw).r;
  totalEmissiveRadiance += uW22ValleyLevel*min(w22Sheet,1.0)*vec3(${nu.map($).join(`,`)})*${$(vu.gain)}*w22Across*(1.0-w22ValleyFold);
}
#endif
// waverley-roof-w22-valley-end
${gu()}
${Ie()}
${D()}
${C()}
${ae(r)}
${rc(r)}`))},x.customProgramCacheKey=()=>t.call(x)+(l()?`-w22-valley`:``),s.push(x),x.needsUpdate=!0,o.push(()=>{x.onBeforeCompile=e,x.customProgramCacheKey=t,x.needsUpdate=!0})}h(`waverley-mapped-roofs`,[.06,.09,.13],`1.0`,!0,`
#define WAVERLEY_SHEEN_DAY (1.0-uStationLampLevel)`,!1,void 0,b&&{uniforms:{uWaverleyRoofLight:{value:b.map},uWaverleyRoofRect:{value:b.rect},uWaverleyRoofWet:Ne.wet},declarations:`uniform sampler2D uWaverleyRoofLight;
uniform vec4 uWaverleyRoofRect;
uniform float uWaverleyRoofWet;`,code:`
// waverley-roof-transmission-begin
vec2 roofLightUv = (vStationLampWorld.xz-uWaverleyRoofRect.xy)*uWaverleyRoofRect.zw;
float w48RoofLight = 0.0; // wave 48 (waverley-roofnight-w48.ts): the hall's light under the glass, kept for the night glass block
if (abs(vStationLampNormal.x) > 0.10 && uStationLampSnow < 1.0) {
  float cassetteTransmission = 1.0;
#ifdef USE_MAP
  // Backlit bars occlude the glow, including the mixed texels along the edges.
  float cassetteLuma = dot(sampledDiffuseColor.rgb,vec3(0.2126,0.7152,0.0722));
  float cassetteFrame = smoothstep(0.245,0.46,cassetteLuma);
  cassetteTransmission = 1.0-cassetteFrame;
  float barShade = 1.0-0.72*cassetteFrame*uStationLampLevel*(1.0-uStationLampSnow);
  diffuseColor.rgb *= barShade;
  totalEmissiveRadiance *= barShade;
#endif
  // Wave 11 (WAVERLEY_ROOF_BAY_SPREAD): the gaps along the bay (world z, along the ridges) between two lit stretches are filled, a closing:
  // the light is at least the lesser of the brightest tap on either side (each tap at WAVERLEY_ROOF_BAY_TAPER of the last), so the pendant
  // rows' pools merge into one band while past the last row, with nothing on that side, the glass keeps its own fall-off. Pool cores
  // keep their light. Wave 12 roof p2: the whole roof (the five North Bridge panes' strip kept its raw sample, a gap in the band).
  float interiorLight = texture2D(uWaverleyRoofLight,roofLightUv).r;
  float w28Raw = interiorLight; // wave 28 (WAVERLEY_W28_ROOF_NIGHT_UNEVEN): the raw sample, before the bay closing
${[-1,1].map(e=>{let t=[1,2,3].map(t=>`${(.9**(t-1)).toFixed(3)}*texture2D(uWaverleyRoofLight,roofLightUv+vec2(0.0,${(e*t*9/3).toFixed(3)}*uWaverleyRoofRect.w)).r`);return`  float roofBay${e<0?`Back`:`Ahead`} = max(max(${t[0]},${t[1]}),${t[2]});`}).join(`
`)}
  interiorLight = max(interiorLight,min(roofBayBack,roofBayAhead));
  w48RoofLight = interiorLight;
  float pendantGlint = 0.08*smoothstep(0.57,0.92,interiorLight); // wave 7: 0.20 -> 0.08, no hot cream core over each pendant
  vec3 paneLight = vec3(0.93,0.99,1.0)*(0.022+0.32*interiorLight+pendantGlint);
${Su()}
  // Warm the slopes over the pendant rows. Midtones have more headroom
  // than the already bright centres. Distant and intervening panes stay cool.
  vec3 roofEye = cameraPosition-vStationLampWorld;
  float roofSight = normalize(roofEye).y;
  float clearWeather = (1.0-smoothstep(0.10,0.55,uStationLampFog))*(1.0-smoothstep(0.05,0.30,uWaverleyRoofWet));
  float clearGlint = smoothstep(0.29,0.84,interiorLight)*smoothstep(0.08,0.18,roofSight)
    *(1.0-smoothstep(85.0,165.0,length(roofEye)))*clearWeather;
  float glintHeadroom = 1.0-0.67*smoothstep(0.58,0.96,interiorLight);
  float coolCut = mix(0.08,0.23,smoothstep(0.67,0.94,interiorLight));
  paneLight += clearGlint*vec3(0.40*glintHeadroom,0.36*glintHeadroom,-coolCut); // wave 7: 0.62/0.55 -> 0.40/0.36, a cooler, softer glint
  // Wave 7 pass 3: the glow is dimmed to WAVERLEY_ROOF_NIGHT_GAIN. Wave 12 roof p2: everywhere (the five North Bridge panes' full-strength
  // strip and their warm bells were the white lobe and yellow streaks in wv-roof-from-north-bridge).
  totalEmissiveRadiance += uStationLampLevel*paneLight*${.1.toFixed(3)}*cassetteTransmission*(1.0-uStationLampSnow);
  // Wave 7 fix (p3 score, defect 1: the dimmed pools read olive, 93,97,67). At the gain the glint's blue cut and the undimmed station
  // glow's green lead (.06,.09,.13 on the pane) are no longer hidden by the tone curve. Over the pools the glow
  // keeps its luminance but takes WAVERLEY_ROOF_POOL_WHITE, so red leads green; the dark glass between pools stays blue-grey.
  vec3 roofPoolWhite = vec3(${nu.map($).join(`,`)});
  float roofPoolWarm = uStationLampLevel*smoothstep(0.15,0.5,interiorLight);
  totalEmissiveRadiance = mix(totalEmissiveRadiance,
    roofPoolWhite*dot(totalEmissiveRadiance,vec3(0.2126,0.7152,0.0722))/dot(roofPoolWhite,vec3(0.2126,0.7152,0.0722)),roofPoolWarm);
${su()}
${lu()}
}
// waverley-roof-transmission-end
${du()}
${pu()}
${pe(uu)}`,fog:`
// waverley-roof-fog-begin
if (abs(vStationLampNormal.x) > 0.10) {
  float roofFog = smoothstep(0.65,0.90,uStationLampFog)*smoothstep(12.0,85.0,vFogDepth);
  gl_FragColor.rgb = mix(gl_FragColor.rgb,fogColor,0.45*roofFog);
}
// waverley-roof-fog-end
${nc(uu)}
${oc(uu)}`}),h(`waverley-roof-underside`,[.02,.025,.035],`1.0`,!1,e=>`
// waverley-underside-night-begin
totalEmissiveRadiance *= mix(1.0,${Ul},uStationLampLevel);
totalEmissiveRadiance *= mix(1.0,${(1/je).toFixed(4)},uStationLampLevel); // wave 29: the day sky lift (waverley-roof.ts WAVERLEY_W29_UNDERSIDE_SKY) taken back out after dark
// At night the milky glass hides what is behind it (wave 3: the Balmoral crown's violet wash showed through as a blob in wv-platform-5-west).
diffuseColor.a = mix(diffuseColor.a,${Kl},uStationLampLevel);
// waverley-underside-night-end`+(e?yu+xu():``)),h(`waverley-gable-cladding`,[.02,.025,.035],`1.0`,!1,e=>`
#define WAVERLEY_GABLE_SKY_DAY (1.0-uStationLampLevel)
#define WAVERLEY_GABLE_GLASS_NIGHT (uStationLampLevel*vec3(${Wl.map($).join(`,`)})*vec3(${Gl.map($).join(`,`)}))
// fix p2: the paint's daylight glow (emissive 0x2a2c2e) fades on the glass as the main glazing's does (WAVERLEY_UNDERSIDE_NIGHT_GLOW)
totalEmissiveRadiance *= mix(1.0,${Ul},uStationLampLevel*gableGlass);
// wave 11: the whole screen face (bars too) toward the glazing's night tone (WAVERLEY_GABLE_NIGHT_TONE): its diffuse (lit by the lamps
// after this) and its glow, the glass light added later scaled with them.
vec3 gableNightTone = mix(vec3(1.0),vec3(${Gl.map($).join(`,`)}),uStationLampLevel*gableIn);
diffuseColor.rgb *= gableNightTone;
totalEmissiveRadiance *= gableNightTone;`+(e?`
// wave 22: the plain outward face falls back with the dark roof after dark (WAVERLEY_W22_GABLE_NIGHT)
float w22GableNight = mix(1.0,${$(_u)},uStationLampLevel*gableOut);
diffuseColor.rgb *= w22GableNight;
totalEmissiveRadiance *= w22GableNight;`:``)),h(`waverley-roof-ironwork`,[0,0,0],`1.0`,!1,`
// waverley-iron-night-begin
totalEmissiveRadiance *= mix(1.0,${Ve.toFixed(2)},uStationLampLevel);
// waverley-iron-night-end
${Be()}`);{let e=ht();h(`waverley-booking-hall-glass`,[0,0,0],`1.0`,!1,t=>(t&&e?Gu:``)+qu(t),!1,void 0,e?{declarations:`uniform sampler2D uHallNightDome;`,uniforms:{uHallNightDome:{value:e}}}:void 0)}h(`waverley-booking-hall-eye`,[0,0,0],`1.0`,!1,e=>qu(e));let S=e.getObjectByName(`waverley-booking-hall`),w=S?new r().setFromObject(S).min.y:0;{let e=[.12,.08,.045];h(`waverley-booking-hall`,e,`1.0`,!1,t=>S?(t?Ku(e):``)+Ju(w,t)+Qu(w)+_t(w):``,!1,void 0,S?{diffuse:Xu(w)}:void 0)}h(`waverley-booking-hall-lantern`,[.75,.48,.24],`1.0`,!0),h(st,Hu,`(1.0-step(0.5,vStationLampNormal.y))`,!1,``,!1,void 0,{diffuse:`// waverley-w29-strip-night-begin
#ifdef USE_MAP
if (vMapUv.x > ${(1.5/(qe.stripes+2)).toFixed(4)}) {
 reflectedLight.indirectDiffuse *= mix(1.0, 0.15, uStationLampLevel);
 reflectedLight.directDiffuse *= mix(1.0, 0.45, uStationLampLevel);
 totalEmissiveRadiance = mix(totalEmissiveRadiance, diffuseColor.rgb*vec3(${nd.fill.map((e,t)=>$(e*rd.fill[t]*rd.strip)).join(`,`)})*mix(${$(nd.fall[0])},1.0,smoothstep(0.2,0.8,guideWearNoise(vStationLampWorld.xz/${$(nd.fall[1])}+5.3))), uStationLampLevel); // its paint glow (the glazing's day light) gone after dark
 ${sd($(rd.strip))}
 ${Ke()}
 ${zt()}
}
#endif
// waverley-w29-strip-night-end`}),Ge(e,a,l,s,o,y,Qe.lamp),h(`waverley-steps-wall`,[0,0,0],`1.0`,!1,`
// steps-wall-pools-begin
float poolAlong = (fract((vStepsPool.x-2.0)/4.0+0.5)-0.5)*4.0;
float poolDrop = max(0.0,vStepsPool.y-0.3);
float poolSpread = ${$(Ou.spread[0])}+${$(Ou.spread[1])}*poolDrop;
totalEmissiveRadiance += uStationLampLevel*diffuseColor.rgb*vec3(1.0,0.74,0.46)
  *(${$(Ou.floor)}+${$(Ou.peak)}*exp(-poolAlong*poolAlong/(poolSpread*poolSpread))*exp(-poolDrop/${$(Ou.fall)}));
// steps-wall-pools-end`,!0,{get declaration(){return`attribute vec2 stepsPool;`+(l()?`
`+sn.declaration:``)},get varying(){return`varying vec2 vStepsPool;`+(l()?`
`+sn.varying:``)},get assignment(){return`vStepsPool = stepsPool;`+(l()?`
`+sn.assignment:``)}},{diffuse:`// steps-wall-fill-begin
reflectedLight.directDiffuse *= ${$(ku)};
reflectedLight.indirectDiffuse *= ${$(ku)};
if (vStepsPool.x < ${$(-Nu.flag/2)}) { float treeFill = (ceil(-vStepsPool.x/4.0)-${$(Nu.flag/4)})/${$(Nu.steps)}; reflectedLight.directDiffuse *= treeFill; reflectedLight.indirectDiffuse *= treeFill; totalEmissiveRadiance -= uStationLampLevel*diffuseColor.rgb*vec3(1.0,0.74,0.46)*${$(Ou.floor)}*(1.0-treeFill); }
if (vStepsPool.x > ${$(Mu.flag-1)}) totalEmissiveRadiance -= uStationLampLevel*diffuseColor.rgb*vec3(1.0,0.74,0.46)*${$(Ou.floor*(1-Mu.floor))};
${ju()}${cn()}
// steps-wall-fill-end`});let E=e.getObjectByName(`waverley-concourse-units`);{let e=E?new r().setFromObject(E).min.y:0;h(`waverley-concourse-units`,[0,0,0],`1.0`,!1,t=>E?$u(e,t):``)}{let t=e.getObjectByName(`waverley-concourse-carving`)?.material;if(t?.isMeshLambertMaterial){let e=t.onBeforeCompile,n=t.customProgramCacheKey;t.onBeforeCompile=(n,r)=>{e.call(t,n,r),l()&&(n.uniforms.uStationLampLevel=a,n.fragmentShader=n.fragmentShader.replace(`#include <common>`,`#include <common>
uniform float uStationLampLevel;`).replace(`#include <map_fragment>`,`#include <map_fragment>\n#ifdef USE_MAP\n${ot()}\n#endif`))},t.customProgramCacheKey=()=>n.call(t)+(l()?`-carving-night`:``),s.push(t),t.needsUpdate=!0,o.push(()=>{t.onBeforeCompile=e,t.customProgramCacheKey=n,t.needsUpdate=!0})}}let O=e.getObjectByName(`waverley-scott-monument`);if(O){let e=new r().setFromObject(O).min.y.toFixed(3);h(O.name,[0,0,0],`1.0`,!1,`
// scott-monument-wash-begin
float scottHeight = max(0.0,vStationLampWorld.y-${e});
float scottSpire = smoothstep(25.0,34.0,scottHeight);
// floodlit from its base (round 7): bright at the plinth, a third of that by the upper galleries, the spire's tip lifted a little
float scottGain = 0.30+0.80*exp(-scottHeight/18.0)+0.12*scottSpire;
float scottFace = 0.65+0.35*abs(dot(normalize(vStationLampNormal),normalize(vec3(0.55,0.25,-0.8))));
totalEmissiveRadiance += uStationLampLevel*vec3(1.0,0.68,0.34)*diffuseColor.rgb*scottGain*scottFace;
// scott-monument-wash-end`)}for(let e of[`waverley-city-monuments`,`waverley-building-walls`,`waverley-building-ashlar`,`waverley-building-tops`,`waverley-castle-crag`,`waverley-crag-scrub`,`waverley-ground`,`waverley-ground-cover`])h(e,[0,0,0],`1.0`,!1,t=>`
// castle-wash-begin
float castleX = smoothstep(-760.0,-752.0,vStationLampWorld.x)*(1.0-smoothstep(-532.0,-520.0,vStationLampWorld.x));
float castleZ = smoothstep(270.0,278.0,vStationLampWorld.z)*(1.0-smoothstep(440.0,448.0,vStationLampWorld.z));
float castleZone = castleX*castleZ*smoothstep(55.0,74.0,vStationLampWorld.y);
${t?`float castleRockZ = smoothstep(${Lu.northFrom.toFixed(1)},${Lu.northTo.toFixed(1)},vStationLampWorld.z)*(1.0-smoothstep(440.0,448.0,vStationLampWorld.z));
`:``}if (${t?`castleX*castleRockZ*smoothstep(${Lu.rockFrom.toFixed(1)},${Lu.rockTo.toFixed(1)},vStationLampWorld.y)`:`castleZone`} > 0.0 && uStationLampLevel > 0.0) {
  vec3 castleNormal = normalize(vStationLampNormal);
  float castleFacing = max(0.0,dot(castleNormal,normalize(vec3(0.65,-0.16,-0.75))));
  float castleFace = (1.0-0.92*abs(castleNormal.y))*(0.32+0.68*castleFacing);
  float castleAir = 1.0;
#if defined( USE_FOG ) && !defined( FOG_EXP2 )
  // The Calton skyline fog keeps a small fraction of the underlying ridge.
  // Extinguish the wash itself at the scene's dense-fog limit.
  float castleFog = smoothstep(fogNear,fogFar,vFogDepth);
  castleAir -= smoothstep(0.60,0.85,uStationLampFog)*castleFog;
#endif
  ${t?`float castleLit = castleX*castleRockZ*smoothstep(${Lu.rockFrom.toFixed(1)},${Lu.rockTo.toFixed(1)},vStationLampWorld.y);
  ${e in Ru.gain?`float castleFall = mix(1.0,${Ru.top.toFixed(2)},smoothstep(${Ru.fallFrom.toFixed(1)},${Ru.fallTo.toFixed(1)},vStationLampWorld.y));`:`float castleFall = mix(1.0,${Lu.top.toFixed(2)},smoothstep(${Lu.fallFrom.toFixed(1)},${Lu.fallTo.toFixed(1)},vStationLampWorld.y));`}${e===`waverley-city-monuments`?pt():``}${Iu.names.includes(e)?`
  ${ct()}
  // castle-rock-flood (W24 C1): the rock's flood falls off down the face and across it in broad pools, under the walls'
  castleFall *= mix(${Iu.foot.toFixed(2)},1.0,smoothstep(${Iu.down[0].toFixed(1)},${Iu.down[1].toFixed(1)},vStationLampWorld.y))*(1.0-${Iu.across.toFixed(2)}*(0.5+0.3*sin(vStationLampWorld.x/${Iu.pools[0].toFixed(1)}+1.3)+0.2*sin(vStationLampWorld.x/${Iu.pools[1].toFixed(1)}+vStationLampWorld.z/${Iu.pools[1].toFixed(1)})));
  castleFall *= mix(${Iu.below.toFixed(2)},1.0,smoothstep(${Iu.crest[0].toFixed(1)},${Iu.crest[1].toFixed(1)},vStationLampWorld.y)); // W31: brightest at the wall foot (CASTLE_NIGHT_ROCK.crest)`:``}
  totalEmissiveRadiance += uStationLampLevel*vec3(${Lu.colour.map(e=>e.toFixed(2)).join(`,`)})*diffuseColor.rgb*(${(Lu.gain*([`waverley-castle-crag`,`waverley-crag-scrub`,`waverley-ground`,`waverley-ground-cover`].includes(e)?Lu.rock:1)*(e===`waverley-crag-scrub`?.2:e===`waverley-castle-crag`?.65:1)*(Ru.gain[e]??1)).toFixed(2)}*castleLit*castleFall*castleFace*castleAir);`:`totalEmissiveRadiance += uStationLampLevel*vec3(1.0,0.68,0.37)*diffuseColor.rgb*(0.98*castleZone*castleFace*castleAir);`}
}
// castle-wash-end${t&&e===`waverley-city-monuments`?Vu:``}${t&&e===`waverley-ground-cover`?Fu+Ue():``}`,!1,void 0,{fog:`
// castle-fog-colour-begin
// At the dense-fog limit the lit masonry meets the fog colour. The rest of
// the ridge can keep its silhouette from the skyline fog hook.
float castleVeil = castleZone*smoothstep(0.60,0.85,uStationLampFog)*smoothstep(fogNear,fogFar,vFogDepth);
gl_FragColor.rgb = mix(gl_FragColor.rgb,fogColor,castleVeil);
// castle-fog-colour-end`});if(h(`waverley-platform-surfaces`,[0,0,0],`1.0`,!1,e=>e?`${De(`uStationLampLevel`)}
// waverley-w27-paving-fill-begin
totalEmissiveRadiance += uStationLampLevel*diffuseColor.rgb*vec3(${nd.fill.map($).join(`,`)})*vec3(${rd.fill.map($).join(`,`)}) // wave 29: warmer, a step up (WAVERLEY_W29_NIGHT)
  *mix(${$(nd.fall[0])},1.0,smoothstep(0.2,0.8,flagWearNoise(vStationLampWorld.xz/${$(nd.fall[1])}+5.3))); // pass 4: falls off across the platform (WAVERLEY_W27_NIGHT.fall)
// waverley-w27-paving-fill-end
${sd(`1.0`)}`:``,!0,void 0,{diffuse:`// waverley-w29-paving-moon-begin (WAVERLEY_W29_NIGHT.moon)
reflectedLight.directDiffuse *= mix(vec3(1.0), vec3(${rd.moon.map($).join(`,`)}), uStationLampLevel*waverleyW29Tone);
reflectedLight.indirectDiffuse *= mix(vec3(1.0), vec3(${rd.moon.map($).join(`,`)}), uStationLampLevel*waverleyW29Tone);
// waverley-w29-paving-moon-end${y?yt(od()):``}`,...y?{uniforms:{uClusterPoolTint:{value:new d(...dt(ft.gain))}}}:{}}),!f.isEmpty()){let t=`vStationLampWorld`,n=(e,n)=>`step(${(e.min.x-n).toFixed(3)},${t}.x)*step(${t}.x,${(e.max.x+n).toFixed(3)})*step(${(e.min.z-n).toFixed(3)},${t}.z)*step(${t}.z,${(e.max.z+n).toFixed(3)})`,r=n(f,5),i=e.getObjectByName(`waverley-frontage`)?.userData.frontage?.P??f.max.y-ii.cornice,a=`(${t}.y-${i.toFixed(3)})`,o=e.getObjectByName(`waverley-frontage`)?.userData.frontage?.hotel?.corners,s=e.getObjectByName(`waverley-frontage`)?.userData.frontage?.turrets??[],c=e.getObjectByName(`waverley-frontage`)?.userData.frontage?.hotel?.towerStacks,u=e.getObjectByName(`waverley-frontage`)?.userData.frontage?.waverleyBridge?.frame,d=u?Me.at(u.length).flatMap(e=>Me.sides.map(t=>u.at(e,t))):[],g=u?Me.at(u.length).flatMap(e=>Me.sides.map(t=>{let n=u.at(e,.5),r=u.at(e,t<.5?0:1),i=Math.hypot(r[0]-n[0],r[1]-n[1])||1;return`vec2(${((r[0]-n[0])/i).toFixed(3)},${((r[1]-n[1])/i).toFixed(3)})`})):[],_=e.getObjectByName(`waverley-frontage`)?.userData.frontage?.waverleyBridge?.deck,v=e=>{let[t,n]=d[e],r=_?.([t,n]);if(r===void 0)return`0.0`;let[i,a]=Hl.inner;return`step(${(r+i).toFixed(2)},vStationLampWorld.y)*step(vStationLampWorld.y,${(r+a).toFixed(2)})`},y=e=>o?`smoothstep(${e?`2.2,2.8`:`3.0,4.0`},length(${t}.xz-vec2(${o.ne.join(`,`)})))*smoothstep(4.0,5.0,length(${t}.xz-vec2(${o.west.join(`,`)})))`:`0.0`,b=e=>`
// balmoral-tower-fog-begin
float towerFogHeight = ${a};
float towerFogAir = smoothstep(0.65,0.90,uStationLampFog)*smoothstep(15.0,110.0,vFogDepth);
float towerVeil = 0.49*towerFogAir*mix(0.38,1.0,smoothstep(25.5,58.0,towerFogHeight));
gl_FragColor.rgb = mix(gl_FragColor.rgb,fogColor,towerVeil*(${e}));
// balmoral-tower-fog-end`,x=e=>`
// balmoral-tower-wash-begin
float towerHeight = ${a};
float towerShaft = smoothstep(25.4,27.0,towerHeight)*exp(-max(0.0,towerHeight-27.0)/10.8);
float towerStage = smoothstep(39.4,41.0,towerHeight)*exp(-max(0.0,towerHeight-41.0)/12.0);
float towerFacing = 0.70+0.30*abs(dot(normalize(vStationLampNormal),normalize(vec3(0.55,0.25,-0.8))));
${e}
float towerBeam = (0.80*towerShaft*(1.0+0.37*towerQuoin) + 0.34*towerStage)*(1.0-smoothstep(48.8,51.0,towerHeight));
totalEmissiveRadiance += uStationLampLevel*vec3(1.0,0.68,0.34)*diffuseColor.rgb*(towerFacing*towerBeam);
// balmoral-tower-wash-end`,S=e=>(ii.tower.stage+e).toFixed(2),C=(e,t=`1.0`,n=!1)=>`
float towerCourse = max(1.0-smoothstep(0.23,1.05,abs(${e}-26.25)),
  smoothstep(32.04,32.19,${e})*(1.0-smoothstep(32.58,32.74,${e})));
float corbelLight = smoothstep(39.94,40.11,${e})*(1.0-smoothstep(41.03,41.23,${e}));
float stageCornice = 1.0-smoothstep(0.25,0.95,abs(${e}-${S(-.22)}));
float towerBand = max(max(towerCourse,corbelLight),stageCornice);
// Wave 25 (both frontage baselines 023634bf night, wv-balmoral-east-end x 605-730 y 320-326: the string course between the shaft's window
// pairs a near-white lit stripe, MEASURED (210,189,162) on a shaft of (112,83,58)): there the course's pale dressing (the tower texture's
// LIGHT, linear luma about 0.45, over the shaft's 0.30) took the band's ungraded flood on top of its own paler albedo, so the stripe was
// both. Where that course's texel is the pale dressing it keeps a tenth of its band and stands over the wall by its albedo and the spill
// (ASSUMED); stone of the shaft's albedo keeps the band, so rounds 26-27's course steps on that stone hold
towerBand *= 1.0-0.9*smoothstep(31.7,32.0,${e})*(1.0-smoothstep(32.8,33.1,${e}))*smoothstep(0.38,0.44,dot(diffuseColor.rgb,vec3(0.2126,0.7152,0.0722)));
float towerStageFlood = ${n?`smoothstep(${ii.tower.corbel.toFixed(1)},41.20,${e})`:`smoothstep(40.95,41.15,${e})`};
vec3 towerStoneGrade = mix(vec3(1.0),vec3(0.31,0.22,0.21),(1.0-towerBand)*(${t})*uStationLampLevel);
towerStoneGrade = mix(towerStoneGrade,vec3(0.075),towerStageFlood*(${t})*uStationLampLevel);`,w=(e,t=`1.0`)=>`
float towerFloodFacing = 0.80+0.20*abs(dot(normalize(vStationLampNormal),normalize(vec3(0.55,0.25,-0.8))));
float towerFloodStone = clamp(2.65*dot(diffuseColor.rgb,vec3(0.2126,0.7152,0.0722)),0.45,1.23);
// The gallery's balustrade shades the first 0.9 m of wall over the corbel table; the pool starts above it, a crisp edge.
float towerFloodFall = smoothstep(41.85,42.05,${e})*(0.12+0.88*exp(-max(0.0,${e}-42.0)/4.0));
// The lamps graze the stage cornice, lifting it over the field below.
float towerFloodCourse = smoothstep(${S(-.85)},${S(-.55)},${e})*(1.0-smoothstep(${S(.1)},${S(.37)},${e}));
totalEmissiveRadiance += uStationLampLevel*(${t})*towerStageFlood*towerFloodFacing*towerFloodStone*towerFloodFall
  *(1.0-smoothstep(${S(1.25)},${S(2.05)},${e}))*(1.0+0.9*towerFloodCourse)*vec3(0.20,0.12,0.05);`,E=`vec3(0.40,0.245,0.11)*(0.30+0.70*exp(-max(0.0,crownHeight-${S(.2)})/3.5))*(0.55+0.45*smoothstep(0.03,0.2,dot(diffuseColor.rgb,vec3(0.2126,0.7152,0.0722))))`,D=`
// balmoral-tower-diffuse-begin
reflectedLight.directDiffuse *= towerStoneGrade;
reflectedLight.indirectDiffuse *= towerStoneGrade;
// balmoral-tower-diffuse-end`;p&&h(p.name,[0,0,0],`1.0`,!1,x(`
// Match the alternating wide and narrow quoins in balmoralTowerTexture.
float quoinWidth = mix(0.05,0.08,step(0.5,fract(towerHeight)));
float towerQuoin = 1.0-smoothstep(quoinWidth-0.01,quoinWidth,min(vBalmoralTowerU,1.0-vBalmoralTowerU));
`),!1,{declaration:``,varying:`varying float vBalmoralTowerU;`,assignment:`vBalmoralTowerU = uv.x;`},{afterEmission:`
vec3 towerBuiltFlood = vec3(0.0);
#ifdef FLOOD
towerBuiltFlood = diffuseColor.rgb*vec3(1.0,0.82,0.5)*uWinNight
  *FLOOD.x*mix(FLOOD.z,1.0,exp(-max(vStationLampWorld.y-FLOOD.w,0.0)/FLOOD.y));
#endif
// balmoral-tower-grade-begin
${C(`towerHeight`)}
totalEmissiveRadiance -= (totalEmissiveRadiance+towerBuiltFlood)*(1.0-towerStoneGrade);
// Below the stage the shaft and quoins take the body's night stone, a dim buff-brown, not saturated orange (lead, 2026-11-29).
// balmoral-shaft-tone-begin
float shaftTone = (1.0-smoothstep(40.6,41.0,towerHeight))*uStationLampLevel;
float shaftLuma = dot(totalEmissiveRadiance,vec3(0.2126,0.7152,0.0722));
// Wave 12 (frontage baselines 90b121cd night, wv-balmoral-east-end x 600-720 y 250-400: the shaft still cool grey under the warm stage):
// the buff toning eases off over the shaft's top 4 m, to 0.4 of its weight at the corbel table, so the top keeps the floodlight's warmth
// (ASSUMED); lower down the shaft keeps the body's buff
// Wave 15 pass 3 (the p1 LAND score, wv-balmoral-east-end x 620-700 y 200-380: the lit shaft read cool grey-beige between the orange
// body and the gold crown): the shaft's tone warmed toward the body's floodlit stone (was 1.21,0.97,0.70; ASSUMED), held inside the lead's
// 2026-11-29 buff-brown ruling (waverley-balmoral-w4: g/r over 0.6, b/r over 0.35), as the spills below are
totalEmissiveRadiance = mix(totalEmissiveRadiance,0.72*shaftLuma*vec3(1.27,0.94,0.64),0.75*shaftTone*(1.0-0.6*smoothstep(36.5,40.6,towerHeight)));
// balmoral-shaft-tone-end
${w(`towerHeight`)}
// Wave 9 (frontage baseline 06b3b692 night, wv-balmoral-east-end x 600-720 y 250-390: the shaft dropped abruptly to dark brown under the
// bright clock stage): the gallery lamps' spill grades the top of the shaft up to the corbel table, the stage flood at two fifths of its
// strength there (under the corbel band's) in the shaft's buff (not the stage's orange), from nothing 3.6 m down (ASSUMED fall-off). Night program only, as the rest of this block.
// balmoral-shaft-spill-begin
// Wave 12: at 0.85 (was 0.4) and in the stage flood's warmer hue, so the top of the shaft meets the lit stage without a cut (ASSUMED)
// Wave 15 pass 3 (the p1 LAND score: the shaft's top grey-beige under the gold stage): in the body flood's orange (was 0.20,0.14,0.08)
totalEmissiveRadiance += uStationLampLevel*towerFloodFacing*towerFloodStone*0.85*exp(-max(0.0,40.6-towerHeight)/2.0)
  *(1.0-smoothstep(40.6,41.0,towerHeight))*smoothstep(37.0,38.0,towerHeight)*vec3(0.21,0.125,0.06);
// Wave 10 (frontage baseline 9ae434f3 night, the same box: the shaft still dark brown under the bright stage): a broad, weaker spill over
// the whole shaft above the body's cornice, rising toward the corbel table on a 6 m fall-off, under the wave-9 term (ASSUMED weights)
// Wave 12 (the same box, 90b121cd: MEASURED (81,63,47) on the shaft against (161,130,89) on the stage): twice the weight (0.44, was 0.22),
// warming from the buff low down toward the stage flood's hue under the corbel table, so the shaft grades up into the stage (ASSUMED)
// Wave 15 (both frontage baselines 55ec11cb night, wv-balmoral-east-end x 620-700 y 280-380: the shaft MEASURED (90,71,53), darker than
// the lit body (113,69,43) and the crown (126,104,75), an unlit band between them): the body's flood carried up the shaft, 0.8 (was 0.44)
// on a 14 m fall-off (was 6 m) from the body's cornice (was from 27 m), so the shaft's foot meets the body's floodlit stone (ASSUMED)
// pass 2: 0.62 in the stage flood's warm hue throughout (pass 1's 0.8 MEASURED (136,116,93), paler and greyer than the crown), 0.75 of
// it off the built string courses and 1.25 on them (towerBand), so the courses keep their luma step over the wash (round 27)
// pass 3 (the p1 LAND score: the lit shaft read cool grey-beige between the orange body and the gold crown, x 620-700 y 200-380): the
// spill warmer, toward the body's (113,69,43), but still buff-brown by the lead's ruling (g/r 0.64, b/r 0.37; ASSUMED hue)
totalEmissiveRadiance += uStationLampLevel*towerFloodFacing*towerFloodStone*0.62*(0.75+0.5*towerBand)*exp(-max(0.0,40.6-towerHeight)/14.0)
  *(1.0-smoothstep(40.6,41.0,towerHeight))*smoothstep(25.5,27.0,towerHeight)*vec3(0.20,0.128,0.074);
// balmoral-shaft-spill-end
// balmoral-tower-grade-end`,diffuse:D+Wa(`tower`,{height:a,zone:`1.0`}),fog:b(`1.0`)}),h(`waverley-balmoral-facade`,[0,0,0],`1.0`,!1,e=>`
// balmoral-facade-wash-begin
float facadeWashHeight = max(0.0,${a});
float facadeBay = floor((vStationLampWorld.x+vStationLampWorld.z)/4.2);
float facadeBayNoise = fract(sin(facadeBay*12.9898+78.233)*43758.5453);
float facadeBayGain = 0.74+0.26*facadeBayNoise;
float facadeWash = 0.07*(0.12+0.88*exp(-facadeWashHeight/14.0))*facadeBayGain;
totalEmissiveRadiance += uStationLampLevel*diffuseColor.rgb*vec3(1.0,0.62,0.32)*facadeWash;
// balmoral-facade-wash-end
// balmoral-bands-begin
float hotelHeight = ${a};
float balconyBeam = 0.36*smoothstep(8.3,8.7,hotelHeight)*exp(-max(0.0,hotelHeight-8.7)/1.3);
${e?`// Wave 4 (Arthur 2026-11-28 23:12/23:15 ruling): no cornice band; the stone grade below grades the street pools upward.
totalEmissiveRadiance += uStationLampLevel*diffuseColor.rgb*vec3(1.0,0.57,0.20)*balconyBeam;`:`float corniceBeam = 0.45*smoothstep(23.2,23.6,hotelHeight)*exp(-max(0.0,hotelHeight-24.7)/2.5);
totalEmissiveRadiance += uStationLampLevel*diffuseColor.rgb*vec3(1.0,0.57,0.20)*(balconyBeam+corniceBeam);`}
// balmoral-bands-end`,!1,void 0,{declarations:Ql,code:`
// balmoral-body-uplight-begin
// Keep the street-level wash, with darker stone between the window sills.
// Wave 6: a higher floor (0.038 -> 0.12) and a longer reach (19 -> 24 m), so the floodlit wall holds up to the cornice.
float bodySpread = (0.12+0.19*exp(-max(0.0,hotelHeight)/24.0))*mix(1.08,0.73,smoothstep(5.5,13.0,hotelHeight));
float bodyBalcony = 0.20*smoothstep(8.5,9.1,hotelHeight)*exp(-max(0.0,hotelHeight-9.1)/2.9);
float bodyZone = smoothstep(-2.0,0.75,hotelHeight)*(1.0-smoothstep(22.5,25.5,hotelHeight));
// The facade texture seats the mezzanine and upper windows on these courses.
vec4 sills = (hotelHeight-vec4(5.2,12.95,16.65,20.25))/0.60;
float stringCourses = dot(exp(-sills*sills),vec4(0.11,0.19,0.18,0.13));
// Wave 4 pass 2: the lit cornice spills down the top storey, a smooth falloff (no hard dark band under it).
// Wave 6: a third of it (was 0.22), so the top storey is not brighter than the wall below it.
float corniceSpill = 0.07*exp(-max(0.0,25.3-hotelHeight)/1.8);
float friezeBeam = 0.0;
// Wave 16 (F6 night, both frontage baselines 1e96ba5b, wv-balmoral-east-end: the body floods a saturated orange, MEASURED (130,62,31),
// under a buff shaft (112,83,58) of the same stone; the lead's 2026-11-29 ruling gives the body's night stone as a buff-brown): the
// uplight's hue toward the shaft's buff-brown at about the same luma (was 1.18,0.34,0.065; ASSUMED; pass 1's 0.88,0.44,0.20 MEASURED
// (108,67,39), still orange beside the shaft's (113,83,58))
totalEmissiveRadiance += uStationLampLevel*diffuseColor.rgb*vec3(0.78,0.47,0.27)
  *((bodySpread+bodyBalcony+stringCourses)*bodyZone*facadeBayGain+friezeBeam);
totalEmissiveRadiance += uStationLampLevel*diffuseColor.rgb*vec3(1.0,0.57,0.20)*corniceSpill;
// balmoral-body-uplight-end
vec3 balmoralStoneEmission = totalEmissiveRadiance;`,afterEmission:`${$l}
// balmoral-room-contrast-begin
vec3 roomEmission = totalEmissiveRadiance-balmoralStoneEmission;
float brightestRoomChannel = max(roomEmission.r,max(roomEmission.g,roomEmission.b));
float roomHeadroom = 1.0-smoothstep(0.37,0.70,brightestRoomChannel);
totalEmissiveRadiance += roomEmission*vec3(0.26,0.21,0.13)*roomHeadroom;
// balmoral-room-contrast-end
vec3 balmoralBuiltFlood = vec3(0.0);
#ifdef FLOOD
balmoralBuiltFlood = diffuseColor.rgb*vec3(1.0,0.82,0.5)*uWinNight
  *FLOOD.x*mix(FLOOD.z,1.0,exp(-max(vStationLampWorld.y-FLOOD.w,0.0)/FLOOD.y));
#endif
// balmoral-stone-grade-begin
// The balcony slab is at 8.2 m, with the next window sills at 13.0 m.
float balconyBand = smoothstep(8.22,8.38,hotelHeight)*(1.0-smoothstep(12.02,12.18,hotelHeight));
// Keep the previous wash in the dark glass texels beneath the room lights.
float masonry = smoothstep(0.055,0.14,dot(diffuseColor.rgb,vec3(0.2126,0.7152,0.0722)));
float balconyRise = smoothstep(7.2,8.3,hotelHeight);
float firstFloorBand = balconyRise*(1.0-smoothstep(9.2,10.7,hotelHeight));
// Graded, not banded (wave 4 ruling): the fill follows the street pools up the wall and fades by the top storeys.
float gradePool = 0.58+0.42*cos(6.2832*fract((vStationLampWorld.x+vStationLampWorld.z)/4.2));
// Wave 6 (F1 night: the wall below the cornice read dark, (43,26,18), under a lit roof edge): the street floodlight grades up the whole
// wall, falling to about 55% by the cornice (over 40 m, was 8.5 m), and the cornice spill is a third of it, so the wall is lit from
// below and the roof edge is not the brightest thing (ASSUMED grade).
float gradeRise = smoothstep(-1.0,0.8,hotelHeight)*exp(-max(0.0,hotelHeight-0.8)/40.0);
float gradeSpill = 0.18*exp(-max(0.0,25.3-hotelHeight)/1.8);
// Wave 6: the pools spread as they rise, evening out across the bays by the third floor (else 4.2 m stripes ran up the whole wall).
float gradeSpread = mix(gradePool,0.72,smoothstep(3.0,16.0,hotelHeight));
// The longer rise lifts the stone, not the empty glass (its texels keep 40% of it), so unlit windows stay dark against the wall.
float bandFill = max(max(mix(firstFloorBand,balconyBand,masonry)*exp(-max(0.0,hotelHeight-8.6)/2.2),min(1.0,1.1*gradeRise*gradeSpread)*mix(0.4,1.0,masonry)),gradeSpill);
float balconyStorey = mix(balconyRise*(1.0-smoothstep(10.7,12.2,hotelHeight)),balconyBand,masonry);
float stoneShadowMix = smoothstep(0.0,1.5,hotelHeight)*(1.0-balconyStorey);
vec3 stoneShadow = mix(vec3(0.36,0.27,0.26),vec3(0.085,0.119,0.17),stoneShadowMix);
vec3 balmoralStoneGrade = mix(vec3(1.0),mix(stoneShadow,vec3(1.0),bandFill),uStationLampLevel);
// Grade the stone washes and the fill, leaving room emission and late lamp
// contributions intact. The full albedo range remains in the dark masonry.
vec3 stoneWash = balmoralStoneEmission+balmoralBuiltFlood;
totalEmissiveRadiance -= stoneWash*(1.0-balmoralStoneGrade);
// Wave 17 material pass 3 (the w17 material p2 HOLD score: by night the wall faces between the windows read grey-taupe, MEASURED (123,90,58)
// saturation 0.50-0.55, beside the trim's orange on the shared trim light, balustrade (162,103,51) 0.67, cornice 0.65, turret 0.62: two
// stones; the waves 15-16 day stone rules leave the facade's albedo greyer than the trim's): at night the facade's graded stone washes
// pushed a fifth further from their own luma, on the masonry only, so the walls take the trim's hue and saturation and differ in
// brightness only (ASSUMED share, tuned from captures). The facade's night program only; the trim light, the stacks and the day untouched
// pass 3b (the pass 3 capture: the balustrade, already orange, went (162,103,52) -> (165,102,23), saturation 0.86): the push fades out on
// stone whose wash is already saturated (its chroma over 0.8 of its peak), so only the greyed walls move
vec3 stoneLit = stoneWash*balmoralStoneGrade;
float stonePeak = max(stoneLit.r,max(stoneLit.g,stoneLit.b));
float stonePush = 0.2*(1.0-smoothstep(0.8,0.95,(stonePeak-min(stoneLit.r,min(stoneLit.g,stoneLit.b)))/max(stonePeak,1e-4)));
// pass 3c (the 3b capture: the balustrade unchanged at saturation 0.86): the balcony band's own wash (balconyWash below) replaces the
// graded wash there, so the push is left out of the band
totalEmissiveRadiance += (max(stoneLit+(stoneLit-vec3(dot(stoneLit,vec3(0.2126,0.7152,0.0722))))*stonePush,vec3(0.0))-stoneLit)*masonry*(1.0-balconyBand);
vec3 balconyWash = diffuseColor.rgb*vec3(0.64,0.23,0.028)*balconyBand*exp(-max(0.0,hotelHeight-8.6)/1.4);
totalEmissiveRadiance += (balconyWash-stoneWash*balmoralStoneGrade*balconyBand)*uStationLampLevel*masonry;
// balmoral-stone-grade-end${no({tile:ii,shops:e.getObjectByName(`waverley-frontage`)?.userData.frontage?.shops??[]},`night`)}`,diffuse:`
// balmoral-stone-diffuse-begin
reflectedLight.directDiffuse *= balmoralStoneGrade;
reflectedLight.indirectDiffuse *= balmoralStoneGrade;
// balmoral-stone-diffuse-end`,fog:`
// balmoral-facade-fog-begin
float facadeFog = smoothstep(0.65,0.90,uStationLampFog)*smoothstep(15.0,110.0,vFogDepth);
gl_FragColor.rgb = mix(gl_FragColor.rgb,fogColor,0.186*facadeFog);
// balmoral-facade-fog-end`});let O=m.isEmpty()?``:`(${n(m,2)})*smoothstep(39.4,40.1,trimHeight)*(1.0-smoothstep(${S(1.25)},${S(2.05)},trimHeight))`;h(`waverley-frontage-structure`,[0,0,0],`1.0`,!1,l=>`${l&&O?`
vec3 towerPaintStart = totalEmissiveRadiance;`:``}
// balmoral-trim-begin
float trimHeight = ${a};
float trimZone = (${r})*smoothstep(8.0,8.5,trimHeight)*(1.0-smoothstep(50.8,51.6,trimHeight));
// Lamps at the cornice, lower cap shoulder and upper bell make separate
// upward washes. Their short falloffs reveal the whole curved cap without
// carrying a uniform orange floor over its height. Heights follow the built
// corner turret: shaft to 27.5 m, ogee cap to 30.9 m above the street.
${l?`// Wave 6: at night the cornice lamp at a quarter of its old strength (0.65), so the cornice is not a bright band over the wall.
float trimBeam = 0.025+0.16*smoothstep(23.5,24.7,trimHeight)*exp(-max(0.0,trimHeight-24.7)/1.4);`:`float trimBeam = 0.025+0.65*smoothstep(23.5,24.7,trimHeight)*exp(-max(0.0,trimHeight-24.7)/1.4);`}
trimBeam += 0.95*smoothstep(27.3,27.55,trimHeight)*exp(-max(0.0,trimHeight-27.55)/0.85);
trimBeam += 0.42*smoothstep(30.2,30.35,trimHeight)*exp(-max(0.0,trimHeight-30.35)/0.55);
// A separate wash on the high gables and chimney copes keeps their stone
// gold under the neutral sky fill, without lifting the corner-cap shadows.
trimBeam += 0.30*smoothstep(34.5,35.5,trimHeight)*exp(-max(0.0,trimHeight-35.5)/5.0);
// The dormers, gables and stacks have one continuous cornice uplight.
// Their built bases start below the old 35 m wash; lighting only above it
// put a dark waist below bright chimney copes. Corner domes retain their
// own shoulder/bell optics, using the same centres as their built geometry.
${l?`// Wave 6 (F1 night: the gables were the brightest thing on the hotel, a lit roof edge over a dark wall): the uplight reaching the attic
// is the tail of the facade's, a sixth of its old strength and falling off over 5 m, so the gables sit under the lit wall.
float roofBeam = 0.025+0.15*smoothstep(24.7,25.5,trimHeight)*exp(-max(0.0,trimHeight-25.5)/5.0);`:`float roofBeam = 0.025+0.90*smoothstep(24.7,25.5,trimHeight)*exp(-max(0.0,trimHeight-25.5)/10.0);`}
trimBeam = mix(trimBeam,roofBeam,(${y(l)})*(1.0-smoothstep(39.5,40.0,trimHeight)));
float trimFacing = 0.50+0.50*abs(dot(normalize(vStationLampNormal),normalize(vec3(0.8,0.6,0.2))));
vec3 trimRadiance = vec3(0.95,0.39,0.085)*max(diffuseColor.rgb,vec3(0.5))*trimZone*trimBeam*trimFacing;
// Camera probes hit the vertical cornice, the turret shaft and sloped bell,
// not just the upward-facing roof samples. Keep the proven BASE envelope
// on these faces when a short beam or the dome mask would leave a dark band.
float baseCapBeam = 0.10+0.65*smoothstep(23.5,24.7,trimHeight)*exp(-max(0.0,trimHeight-25.5)/8.0);
baseCapBeam += 0.50*exp(-8.0*(trimHeight-27.8)*(trimHeight-27.8))+0.40*exp(-8.0*(trimHeight-30.8)*(trimHeight-30.8));
vec3 baseCapRadiance = vec3(0.95,0.39,0.085)*max(diffuseColor.rgb,vec3(0.5))*trimZone*baseCapBeam*trimFacing;
float capFaces = (1.0-smoothstep(0.65,0.95,normalize(vStationLampNormal).y))*smoothstep(19.0,20.0,trimHeight)*(1.0-smoothstep(39.5,40.0,trimHeight));
${l?`// Wave 6 (F1 night): the envelope is the corner turrets'. On the attic's gables, stacks and cornice away from them it lit every
// vertical face to 0.75 at the cornice, the brightest stone on the hotel over a darker wall; there they keep the graded roof beam.
capFaces *= 1.0-(${y(!0)})*smoothstep(22.5,23.5,trimHeight);
`:``}trimRadiance = mix(trimRadiance,max(trimRadiance,max(baseCapRadiance,vec3(0.105,0.0431,0.0094)*trimZone)),capFaces);
${l?`// Wave 8 (frontage baseline 8b85c035 night: a hard-edged hot patch on the North Bridge corner turret and the cornice beside it, x 380-540,
// y 300-400 of wv-balmoral-east-end, a flat yellow over the graded orange wall): inside the corner turrets' envelope (roofZone 0) the
// lamps at half strength, near the wall's own floodlit level (ASSUMED, tuned from captures). Night program only
trimRadiance *= 1.0-0.5*(1.0-(${y(!0)}))*smoothstep(19.0,20.0,trimHeight);
`:``}${l?`float corniceFace = smoothstep(23.2,24.1,trimHeight)*(1.0-smoothstep(26.0,27.0,trimHeight));
trimRadiance *= mix(vec3(1.0),vec3(1.10,1.02,0.90),corniceFace);// wave 6: was (1.43,1.16,0.82), the bright cornice band
// balmoral-soffit-begin
// Wave 9 (Balmoral p1 score, night: the new string courses, the bay soffits and the window-head undersides read as thin slate-blue lines,
// (49,42,53) at x 390 y 461-464 of wv-balmoral-east-end, across the floodlit wall, which is (113-170,50-88,22-44) there): the street
// floodlights light the facade's trim below the cornice too, undersides included, at about the wall's floodlit stone, graded down with
// height as the wall's wash is (ASSUMED gain, tuned to the wall's measured display range). Night program only: the day bytes stay main's.
float soffitTrim = trimZone*(1.0-smoothstep(22.6,23.4,trimHeight));
trimRadiance = max(trimRadiance,vec3(0.95,0.39,0.085)*max(diffuseColor.rgb,vec3(0.5))*(0.10+0.12*exp(-max(0.0,trimHeight-8.0)/9.0))*soffitTrim);
// balmoral-soffit-end
${Dr(eu,t,(e.getObjectByName(`waverley-frontage`)?.userData.frontage?.hotel?.bayGables??[]).filter(e=>e.canted).map(e=>[e.x,e.z]),L(V.stone))}${l?`
// Wave 19 pass 3 (BALMORAL_BOW_SLATE): the bow roofs' slate takes a faint cool sky glow, not the mansard's near-black. Night program only.
if (trimZone > 0.0 && trimHeight > 26.05 && trimHeight < 29.0 && length(vColor.rgb-vec3(${L(zi.colour).join(`,`)})) < 0.003 && vStationLampNormal.y < 0.60) trimRadiance = vec3(${zi.night.join(`,`)});
`:``}${o?`
// balmoral-west-dome-begin
// Wave 5: the west corner dome rose clear of the raised mansard. Unlit, its lead read as a saturated navy blob under the blue night fill
// against the floodlit gables; it is a neutral dark lead grey, with a little warm floodlight spill on its lower side fading upward.
float westDome = 0.0;
if (length(vStationLampWorld.xz-vec2(${o.west.join(`,`)})) < 4.1 && trimHeight > ${(ii.westDome-.05).toFixed(2)})
  westDome = (1.0-smoothstep(3.7,4.1,length(vStationLampWorld.xz-vec2(${o.west.join(`,`)}))))
    *(1.0-step(0.003,length(vColor.rgb-vec3(${L(V.lead).join(`,`)}))));
trimRadiance = mix(trimRadiance,vec3(0.010,0.0098,0.0094)+vec3(0.05,0.028,0.011)*exp(-max(0.0,trimHeight-${ii.westDome.toFixed(2)})/0.9),westDome);
// Wave 18 (F1): the North Bridge corner turret's taller ogee cap (waverley-frontage-balmoral NE_TURRET) read navy under the night fill; its
// lead takes the west dome's grey fill (the diffuse block below), its own trim lamps unchanged (it stays a dark silhouette, round 4)
if (length(vStationLampWorld.xz-vec2(${o.ne.join(`,`)})) < 2.4 && trimHeight > ${(ii.cornice+1.95).toFixed(2)})
  westDome = 1.0-step(0.003,length(vColor.rgb-vec3(${L(V.lead).join(`,`)})));
// balmoral-west-dome-end
`:``}${m.isEmpty()?``:`// balmoral-tower-foot-begin
// Wave 16 (F2/F6 night, the frontage baseline 1e96ba5b s2, wv-balmoral-east-end: the stack at the tower's foot, x 558-603 y 278-333, and
// the corbels under the clock-stage gallery, x 612-637 y 245-260 and x 713-730 y 277-288, stayed unlit navy beside the floodlit shaft):
// an upward flood from the body's cornice catches the stonework within 3 m of the tower from 28 m to the gallery, at about the shaft's
// lit buff-brown (ASSUMED gain), walls and undersides only, not the slate. Night program only
// Pass 2 (the p1 LAND score, night x 742-760 y 340-375: a navy stack 3-5 m off the tower stood behind the lit one, one chimney group
// half lit): the stacks (paintStone.y 1, waverley-frontage.ts) take it to 9 m, so those round the tower (also x 482-522 y 215-248 and
// x 785-798 y 318-345, 7-8 m out) are lit whole; the gables beside them keep their graded falloff (a 9 m reach on all stone lit their
// tops over their feet, MEASURED (112,88,70) over (101,62,38))
// Pass 3 (the p2 HOLD score, x 783-820 y 315-355: one stack lit on its front face, navy on its side): the reach is decided per whole stack
// at build time (markTowerStacks), and a marked stack is lit at every height, so no stack is split; the read sits inside the marked
// stacks' own plan boxes
// Wave 17 (the p3 score gap 2: navy stacks beside lit ones in the Mound and east-end views): the west group by the tower marked too (markStacks)
float towerFootStack = 0.0;
${c?.length?`if (${c.map(e=>`step(${(e.min[0]-.1).toFixed(2)},${t}.x)*step(${t}.x,${(e.max[0]+.1).toFixed(2)})*step(${(e.min[1]-.1).toFixed(2)},${t}.z)*step(${t}.z,${(e.max[1]+.1).toFixed(2)})`).join(`+`)} > 0.0) towerFootStack = step(0.5,vPaintStone.y)*(1.0-step(1.5,vPaintStone.y));`:``}
// Wave 17 (the p3 HOLD score: a dormer hood under the x 728-761 stack half lit, a seam at x 753): the 3 m reach takes the tower's own
// stonework only (paintStone.y 2, waverley-frontage.ts), so no body object is split at the reach's edge; read inside the reach only
float towerFootTower = (${n(m,3)})*smoothstep(27.5,28.5,trimHeight)*(1.0-smoothstep(39.9,40.3,trimHeight));
if (towerFootTower > 0.0) towerFootTower *= step(1.5,vPaintStone.y);
// Wave 17 pass 2 (the w17 material p1 HOLD score: the lit stacks a third, paler buff, MEASURED (112,88,70) over the gables' ~(85,60,45),
// and a buff band over the Castle crag's foot in wv-calton-hill-panorama x 666-769 y 375-400): the stacks at half the tower's foot light,
// down to the gables' value (ASSUMED, read off the p1 capture); the tower's corbels keep theirs; the hue still the lead's buff-brown
float towerFoot = max(towerFootTower,0.5*towerFootStack)
  *(1.0-smoothstep(0.55,0.75,normalize(vStationLampNormal).y))*step(0.15,dot(diffuseColor.rgb,vec3(0.2126,0.7152,0.0722)));
// pass 2: pass 1's 0.40,0.27,0.15 MEASURED (184,142,91) on the stack against the shaft's (113,83,58): a third of it, and buff-brown by the
// lead's ruling (g/r over 0.6, b/r over 0.35 on the stone)
trimRadiance = max(trimRadiance,vec3(0.14,0.115,0.105)*diffuseColor.rgb*towerFoot);
// balmoral-tower-foot-end
`}`:``}totalEmissiveRadiance += uStationLampLevel*trimRadiance;
// balmoral-trim-end
${m.isEmpty()?``:`
if ((${n(m,2)}) > 0.0 && trimHeight >= 39.4) {
${x(`float towerQuoin = 0.0;`)}
}`}${l&&O?`
${C(`trimHeight`,O,!0)}
totalEmissiveRadiance = mix(towerPaintStart,totalEmissiveRadiance,towerStoneGrade);
${w(`trimHeight`,n(m,2))}`:``}
// balmoral-crown-begin
float crown = (${r})*smoothstep(${(i+(l?ii.tower.stage:49.2)).toFixed(3)},${(i+(l?ii.tower.stage+1.25:51)).toFixed(3)},vStationLampWorld.y);
${l?`float crownHeight = vStationLampWorld.y-${i.toFixed(3)};
totalEmissiveRadiance = mix(totalEmissiveRadiance,${E},uStationLampLevel*crown);`:`totalEmissiveRadiance += uStationLampLevel*vec3(0.62,0.07,0.38)*crown;`}
// balmoral-crown-end
// north-bridge-wash-begin
if (vNorthBridgeDeck > 0.0 && uStationLampLevel > 0.0) {
  float belowDeck = vNorthBridgeDeck-vStationLampWorld.y;
  vec3 bridgeNormal = normalize(vStationLampNormal);
  float bridgeSide = abs(dot(bridgeNormal,vec3(0.97,0.0,-0.24)));
  float bridgeBay = 0.54 + 0.46*pow(abs(cos((vStationLampWorld.z-21.0)*0.0593)),4.0);
  float streetWash = 0.52*exp(-max(0.0,belowDeck)/4.2)*(0.28+0.72*bridgeSide);
  float archWash = 0.44*exp(-abs(vStationLampWorld.y-${Ee.springing.toFixed(1)})/5.2)
    *(0.35+0.65*max(bridgeSide,-bridgeNormal.y));
  ${l?`${ud()}
  `:``}totalEmissiveRadiance += uStationLampLevel*vec3(1.0,0.69,0.38)*diffuseColor.rgb*(streetWash+archWash)*bridgeBay;
}
// north-bridge-wash-end${l?`
// balmoral-crown-lead-begin
// (after north-bridge-wash, so the round-29 probe of the trim up to it needs no vColor)
// Wave 18 (F6 night, frontage baseline 7a84404b s1, wv-balmoral-east-end x 600-730 y 140-200: the pinnacle caps and the crown's lead lit
// the stone's cream): inside the crown the flood on the lead (its vertex colour) at BALMORAL_LEAD_NIGHT of the stone's, so it reads dark lead
if (crown > 0.0) {
  float crownLead = 1.0-step(0.003,length(vColor.rgb-vec3(${L(V.lead).join(`,`)})));
  totalEmissiveRadiance *= mix(1.0,${di.toFixed(3)},crownLead*uStationLampLevel*crown);
}
// balmoral-crown-lead-end
// balmoral-lead-grey-begin
// Wave 25 (frontage baseline 023634bf s2 night, wv-balmoral-east-end x 615-725 y 150-200: the dome and turret caps glow the floodlit
// stone's cream, MEASURED (128,98,61), so the lead reads as pale stone): inside the crown the lead's flood takes its own luma in a cool
// lead grey, \`BALMORAL_LEAD_GREY\` (ASSUMED tint), so it reads as lead under the floodlight. Night program only
if (crown > 0.0) {
  float crownLeadGrey = (1.0-step(0.003,length(vColor.rgb-vec3(${L(V.lead).join(`,`)}))))*uStationLampLevel*crown;
  totalEmissiveRadiance = mix(totalEmissiveRadiance,dot(totalEmissiveRadiance,vec3(0.2126,0.7152,0.0722))*vec3(${oi.join(`,`)}),crownLeadGrey);
}
// balmoral-lead-grey-end
// balmoral-night-26-begin
// Wave 26 (both frontage baselines f3184577 night). Night program only (BALMORAL_NIGHT_26, waverley-frontage-balmoral.ts):
// - the lead outside the crown (the Mound's west dome, the North Bridge corner onion, the bay caps), MEASURED (19,18,21) on the onion at
//   wv-balmoral-east-end x 400-430 y 270-320 and warm grey (48,46,43) on the west dome, against the crown's cool slate (70,77,98): at
//   least the crown's lead grey (\`lead\`), so the lead reads as one material;
// - the stack shafts beyond the floods' reach (flat grey-blue cut-outs at Mound x 230-500 y 120-180 and wv-waverley-bridge-east x 610-740
//   y 245-290): a dim cool fill (\`spill\`, added), so they stand off the sky but stay well under the floodlit gable heads in front of
//   them. Pass 2 (the w26 frontage p1 HOLD score: a warm spill on all the stone over the cornice, taken as a max, lifted the stacks to the
//   gables' tone, Mound x 440-500 y 120-180 (73,61,55) against (73,61,52), and greyed the gables' warm flood, east end x 780-830 y 330-390
//   (68,43,32) -> (70,54,40)): the stack shafts only (the roofline rule's test: UV-mapped stone over the mansard's foot), never the gables,
//   nor the stacks the tower-foot flood lights (paintStone.y 1)
if (trimZone > 0.0) {
  float n26Lead = (1.0-step(0.003,length(vColor.rgb-vec3(${L(V.lead).join(`,`)}))))*(1.0-crown)*step(26.0,trimHeight);
  totalEmissiveRadiance = mix(totalEmissiveRadiance,max(totalEmissiveRadiance,vec3(${si.lead.join(`,`)})),n26Lead*uStationLampLevel);
  float n26Stack = step(${(ii.mansard-1.05).toFixed(2)},trimHeight)*step(0.00001,length(vBalmoralTrimUv))
    *(1.0-step(0.003,length(vColor.rgb-vec3(${L(V.stone).join(`,`)}))))*(1.0-step(0.5,vPaintStone.y));
  totalEmissiveRadiance += vec3(${si.spill.join(`,`)})*n26Stack*uStationLampLevel;
}
// balmoral-night-26-end
// balmoral-night-27-begin
// Wave 27 (both frontage baselines 1abe832f night). Night program only (BALMORAL_NIGHT_27, waverley-frontage-balmoral.ts): the lead
// outside the crown graded up each dome, warmer at the foot where the floodlight reaches, cooler at the tip; wave 26's unlit stack
// shafts take a small share of the moon and sky light, so they stand darker than the sky (the same selection as balmoral-night-26)
if (trimZone > 0.0) {
  float n27Lead = (1.0-step(0.003,length(vColor.rgb-vec3(${L(V.lead).join(`,`)}))))*(1.0-crown)*step(26.0,trimHeight)*uStationLampLevel;
  float n27G = trimHeight < ${ci.lead.dome[0].toFixed(2)} ? smoothstep(${ci.lead.onion.map(e=>e.toFixed(2)).join(`,`)},trimHeight) : smoothstep(${ci.lead.dome.map(e=>e.toFixed(2)).join(`,`)},trimHeight);
  totalEmissiveRadiance *= mix(vec3(1.0),mix(vec3(${ci.lead.base.join(`,`)}),vec3(${ci.lead.top.join(`,`)}),n27G),n27Lead);
  float n27Stack = step(${(ii.mansard-1.05).toFixed(2)},trimHeight)*step(0.00001,length(vBalmoralTrimUv))
    *(1.0-step(0.003,length(vColor.rgb-vec3(${L(V.stone).join(`,`)}))))*(1.0-step(0.5,vPaintStone.y));
  diffuseColor.rgb *= 1.0-${(1-ci.stackDark).toFixed(3)}*n27Stack*uStationLampLevel;
}
// balmoral-night-27-end
// balmoral-night-35-begin
// Wave 35 (BALMORAL_NIGHT_35, waverley-frontage-balmoral.ts): light and shade on the hotel's trim over P+19, the bow roofs lit stone
if (trimZone > 0.0 && trimHeight > 18.0 && vPaintStone.y < 1.5) {
  vec3 n35N = normalize(vStationLampNormal);
  float n35Lead = 1.0-step(0.003,length(vColor.rgb-vec3(${L(V.lead).join(`,`)})));
  float n35Bow = (1.0-step(0.003,length(vColor.rgb-vec3(${L(zi.colour).join(`,`)}))))*step(26.05,trimHeight)*step(trimHeight,29.0);
  float n35Side = ${ui.side.toFixed(2)}+${ui.key.toFixed(2)}*max(0.0,max(dot(n35N,vec3(-0.34,0.0,-0.94)),dot(n35N,vec3(-0.9,0.0,0.43))));
  float n35Up = ${ui.high.toFixed(2)}+${ui.foot.toFixed(2)}*exp(-abs(trimHeight-25.5)/2.5);
  float n35Stone = clamp(dot(vColor.rgb,vec3(0.2126,0.7152,0.0722))/${ui.stone.toFixed(2)},${ui.dark.toFixed(2)},1.2);
  float n35On = uStationLampLevel*(1.0-n35Lead)*(1.0-n35Bow)*step(0.003,length(vColor.rgb-vec3(${L(V.slate).join(`,`)})))*step(0.5,1.0-vPaintStone.y)*smoothstep(18.0,19.5,trimHeight);
  totalEmissiveRadiance *= mix(vec3(1.0),vec3(${ui.hue.map(e=>e.toFixed(2)).join(`,`)})*n35Stone*n35Side*n35Up,n35On);
  totalEmissiveRadiance = mix(totalEmissiveRadiance,vec3(${ui.bowGlow.join(`,`)})*n35Side*(1.0-0.5*smoothstep(26.0,28.4,trimHeight)),n35Bow*uStationLampLevel);
  diffuseColor.rgb = mix(diffuseColor.rgb,vec3(${L(V.stone).map(e=>(e*ui.bow).toFixed(4)).join(`,`)}),n35Bow*uStationLampLevel);
}
// the corner turrets stand proud of the gallery, so its balustrade's shade (stageFlood) does not cross them
${s.length?`if (trimZone > 0.0 && vPaintStone.y > 1.5 && trimHeight > 41.0 && trimHeight < 42.1 && (${s.map(([e,t])=>`length(vStationLampWorld.xz-vec2(${e.toFixed(2)},${t.toFixed(2)})) < 1.65`).join(` || `)}))
  totalEmissiveRadiance = max(totalEmissiveRadiance,uStationLampLevel*clamp(2.65*dot(diffuseColor.rgb,vec3(0.2126,0.7152,0.0722)),0.45,1.23)*0.9*vec3(0.20,0.12,0.05));`:``}
// balmoral-night-35-end
// balmoral-night-36-begin
// Wave 36 (BALMORAL_NIGHT_36, waverley-frontage-w36.ts; s2 frontage baseline a0968d69 night: the west dome pale blue-grey though stone by
// day, Mound x 30-85 y 118-160 MEASURED (80,79,84) against the gables' (78,59,50)): the west dome's lead, over the onion's band and
// outside the crown, takes the stone's warm grey at its own luma, a little under it
if (trimZone > 0.0 && trimHeight > ${ci.lead.dome[0].toFixed(2)} && vPaintStone.y < 1.5) {
  float n36Dome = (1.0-step(0.003,length(vColor.rgb-vec3(${L(V.lead).join(`,`)}))))*(1.0-crown)*uStationLampLevel;
  totalEmissiveRadiance = mix(totalEmissiveRadiance,dot(totalEmissiveRadiance,vec3(0.2126,0.7152,0.0722))*vec3(${za.dome.map(e=>e.toFixed(3)).join(`,`)}),n36Dome);
  diffuseColor.rgb = mix(diffuseColor.rgb,dot(diffuseColor.rgb,vec3(0.2126,0.7152,0.0722))*vec3(${za.dome.map(e=>e.toFixed(3)).join(`,`)}),n36Dome);
}
// balmoral-night-36-end
${ao(L(V.pane),o?{colour:L(V.lead),ne:o.ne,from:ii.cornice+1}:void 0)}
// waverley-bridge-parapet-begin
// Wave 6 (F4 night): Waverley Bridge's outward parapet and cornice stone (bridgeSun's stone lean, waverley-frontage-bridges.ts) faintly
// lit warm in patches round its deck lamps (WAVERLEY_BRIDGE_LAMPS), nothing between them (p1 score: an even 0.09 wash read mauve-pink
// at about 3x BASE). Gain, 5 m reach and tone ASSUMED. Night program only: the day bytes stay main's.
// Wave 11: the deck-side faces of the parapet (no extra sun) take the pool too, inside the parapet's height band at each lamp.
// Each pool ends where it falls under 1 % of its core (about 2.1 reaches; the deck-side one 3 %, 1.9 reaches), so no face beyond takes any trace.
float wbPoolLit = 0.0;
if (uStationLampLevel > 0.0) {
  float wbOut = step(0.25,vBridgeSun);
  float wbPool = 0.0;${d.map(([e,t],n)=>`\n  vec2 wbLamp${n} = vStationLampWorld.xz-vec2(${e.toFixed(2)},${t.toFixed(2)}); wbPool += max(0.0,exp(-dot(wbLamp${n},wbLamp${n})/${(Hl.reach**2).toFixed(1)})-0.01)*wbOut+max(0.0,exp(-dot(wbLamp${n},wbLamp${n})/${(Hl.innerReach**2).toFixed(1)})-0.03)*(1.0-step(0.001,vBridgeSun))*step(dot(vStationLampNormal.xz,${g[n]}),0.5)*${v(n)}*${Hl.innerGain.toFixed(1)};`).join(``)}
  totalEmissiveRadiance += uStationLampLevel*vec3(${Hl.colour.join(`,`)})*diffuseColor.rgb*${Hl.gain.toFixed(3)}*min(wbPool,1.0);
  wbPoolLit = uStationLampLevel*min(wbPool,1.0);
}
// waverley-bridge-parapet-end`:``}`,!1,{declaration:`attribute float northBridgeDeck;`,get varying(){return`varying float vNorthBridgeDeck;`+(l()?`
varying vec2 vBalmoralTrimUv;`:``)},get assignment(){return`vNorthBridgeDeck = northBridgeDeck;`+(l()?`
vBalmoralTrimUv = uv;`:``)}},{diffuse:(O?D:``)+Wa(`paint`,{height:a,zone:m.isEmpty()?`0.0`:n(m,2),colours:{slate:L(V.slate),stone:L(V.stone)},mansard:ii.mansard,cornice:ii.cornice})+uo({colours:{slate:L(V.slate),stone:L(V.stone),cornice:L(V.cornice),pot:L(8022620)},cornice:ii.cornice,mansard:ii.mansard})+dd+(d.length?`
// waverley-bridge-parapet-moon-begin
// wave 11: inside a Waverley Bridge lamp pool the moon and sky light on the stone falls (WAVERLEY_BRIDGE_PARAPET.moon)
reflectedLight.directDiffuse *= 1.0-${Hl.moon.toFixed(2)}*wbPoolLit;
reflectedLight.indirectDiffuse *= 1.0-${Hl.moon.toFixed(2)}*wbPoolLit;
// waverley-bridge-parapet-moon-end`+T()+se(d):``)+(o?`
// balmoral-west-dome-diffuse-begin
// the night fill on the west dome's lead taken to its own luminance: grey, not navy (wave 5)
reflectedLight.directDiffuse = mix(reflectedLight.directDiffuse,vec3(dot(reflectedLight.directDiffuse,vec3(0.2126,0.7152,0.0722))),westDome);
reflectedLight.indirectDiffuse = mix(reflectedLight.indirectDiffuse,vec3(dot(reflectedLight.indirectDiffuse,vec3(0.2126,0.7152,0.0722))),westDome);
// balmoral-west-dome-diffuse-end`:``)||void 0,fog:m.isEmpty()?void 0:b(`(${n(m,2)})*smoothstep(39.4,41.0,trimHeight)`)})}let k=e.getObjectByName(`waverley-bridge-shade`)?.material,j=e.getObjectByName(`waverley-cable-trays`)?.material;j&&o.push(()=>j.color.setRGB(1,1,1));let M=e.getObjectByName(`waverley-distant-rails`)?.material,ee=M?.color.clone(),te=new d(td.rails);M&&ee&&o.push(()=>M.color.copy(ee));{let t=e.getObjectByName(`waverley-bridge-decks`)?.material,n=e.getObjectByName(`waverley-balmoral-clock-dials`)?.material;if(n?.userData.dialNight){s.push(n);let e=n.customProgramCacheKey;n.customProgramCacheKey=()=>e.call(n)+(l()?`+dial-night`:``),o.push(()=>{n.customProgramCacheKey=e,n.needsUpdate=!0})}if(t?.userData.wbDeckNight){s.push(t);let e=t.customProgramCacheKey;t.customProgramCacheKey=()=>e.call(t)+(l()?`+wb-deck-pool`:``),o.push(()=>{t.customProgramCacheKey=e,t.needsUpdate=!0})}}let N={value:0},ne=new Set;if(b&&t){let r=[t,...Du.map(t=>e.getObjectByName(t))];for(let e of r){if(!(e instanceof c)||Array.isArray(e.material))continue;let t=e.material;if(ne.has(t))continue;ne.add(t);let r=t.onBeforeCompile,i=t.customProgramCacheKey,a=i===n.prototype.customProgramCacheKey?i.call(t):void 0;t.onBeforeCompile=(e,n)=>{if(r.call(t,e,n),N.value<=.003)return;e.uniforms.uWaverleyRoofAir=N;let i=`varying vec3 vWaverleyRoofAirWorld;`;e.vertexShader=e.vertexShader.replace(`#include <common>`,`#include <common>\n${i}`).replace(`#include <project_vertex>`,`#include <project_vertex>
vec4 roofAirPosition = vec4(transformed,1.0);
#ifdef USE_INSTANCING
roofAirPosition = instanceMatrix*roofAirPosition;
#endif
vWaverleyRoofAirWorld = (modelMatrix*roofAirPosition).xyz;`),e.fragmentShader=e.fragmentShader.replace(`#include <common>`,`#include <common>\n${i}\nuniform float uWaverleyRoofAir;\n${Tu}`).replace(`#include <premultiplied_alpha_fragment>`,`${Eu}\n#include <premultiplied_alpha_fragment>`)},t.customProgramCacheKey=()=>(a??i.call(t))+(N.value>.003?`+waverley-roof-air`:``),o.push(()=>{t.onBeforeCompile=r,t.customProgramCacheKey=i,t.needsUpdate=!0})}}let re=new Set;return e.traverse(e=>{let t=e.material;if(!t||Array.isArray(t)||!t.userData?.w30RoofSun||re.has(t))return;re.add(t);let n=t.onBeforeCompile,r=t.customProgramCacheKey;t.onBeforeCompile=(e,r)=>{n.call(t,e,r),l()&&(e.fragmentShader=nt(et(e.fragmentShader)))},t.customProgramCacheKey=()=>r.call(t)+(l()?`-w30-night`:``),s.push(t),t.needsUpdate=!0,o.push(()=>{t.onBeforeCompile=n,t.customProgramCacheKey=r,t.needsUpdate=!0})}),At(e,a,l,s,o),vc(e,l,s,o),Pc(e,l,s,o),kt(e,l,s,o),Xc(e,l,s,o),pl(e,l,s,o),Vl(e,l,s,o),{setLevel(e){let t=l();if(a.value=Math.max(0,Math.min(1,e)),k&&(k.opacity=ge.opacity*(1-ge.night*a.value)),Oe.level.value=a.value,k&&k.color.setRGB(...ge.glow.map(e=>e*a.value)),j&&j.color.setRGB(...tt.map(e=>1+(e-1)*a.value)),M&&ee&&M.color.copy(ee).lerp(te,a.value),l()!==t)for(let e of s)e.needsUpdate=!0;g&&(g.depthWrite=g.userData.w22DepthWrite||l());let n=N.value>.003;if(N.value=_?.visible?a.value*(1-Ne.snowCover.value)*i.smoothstep(Ne.fog.value,.65,.9):0,N.value>.003!==n)for(let e of ne)e.needsUpdate=!0},dispose(){o.reverse().forEach(e=>e())}}}var pd=[`https://api.open-meteo.com`,`https://archive-api.open-meteo.com`],md=pd[0],hd=pd[1],gd=`weather_code,cloud_cover,precipitation,rain,snowfall,visibility,wind_speed_10m,is_day`,_d=`weather_code,cloud_cover,precipitation,rain,snowfall,wind_speed_10m,is_day`,vd={lat:Fe,lon:oe},yd=(e=vd)=>`${md}/v1/forecast?latitude=${e.lat}&longitude=${e.lon}&current=${gd}`,bd=(e,t,n=vd)=>`${hd}/v1/archive?latitude=${n.lat}&longitude=${n.lon}&start_date=${e}&end_date=${t}&hourly=${_d}&timezone=UTC`,xd={cloud:0,rain:0,snow:0,visibilityM:1/0,wet:0,snowCover:0,windMs:0,thunder:!1,label:`clear sky`},Sd=e=>typeof e==`number`&&Number.isFinite(e),Cd=(e,t,n)=>Sd(e)&&e>=t&&e<=n?e:null,wd={"km/h":1/3.6,"m/s":1,"mp/h":.44704,kn:.514444},Td=e=>typeof e==`string`&&Object.hasOwn(wd,e)?wd[e]:1/3.6,Ed=e=>{if(typeof e!=`string`||!/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/.test(e))return null;let t=Date.parse(`${e}:00Z`);return Number.isFinite(t)?t:null};function Dd(e,t,n,r,i){let a=Cd(r.weather_code,0,99),o=Cd(r.cloud_cover,0,100),s=Cd(r.precipitation,0,1e3);if(a===null||o===null||s===null)return null;let c=Cd(r.wind_speed_10m,0,1e3),l=Cd(r.visibility,0,1e6);return{source:e,timeMs:t,intervalS:n,code:Math.round(a),cloudPct:o,precipMm:s,rainMm:Cd(r.rain,0,1e3)??s,snowCm:Cd(r.snowfall,0,1e3)??0,visibilityM:l,windMs:c===null?0:c*i,isDay:r.is_day===1||r.is_day!==0&&null}}function Od(e){if(typeof e!=`object`||!e)return null;let t=e;if(typeof t.current!=`object`||t.current===null)return null;let n=t.current,r=Ed(n.time);if(r===null)return null;let i=typeof t.current_units==`object`&&t.current_units!==null?t.current_units.wind_speed_10m:void 0;return Dd(`live`,r,Cd(n.interval,60,86400)??900,n,Td(i))}function kd(e){if(typeof e!=`object`||!e)return null;let t=e;if(typeof t.hourly!=`object`||t.hourly===null)return null;let n=t.hourly;if(!Array.isArray(n.time))return null;let r=Td(typeof t.hourly_units==`object`&&t.hourly_units!==null?t.hourly_units.wind_speed_10m:void 0),i=new Map;return n.time.forEach((e,t)=>{let a=Ed(e);if(a===null)return;let o=Object.create(null);for(let e of Object.keys(n))e!==`time`&&Array.isArray(n[e])&&(o[e]=n[e][t]);let s=Dd(`archive`,a,3600,o,r);s&&i.set(a,s)}),i}var Ad={0:{label:`clear sky`},1:{label:`mainly clear`},2:{label:`partly cloudy`},3:{label:`overcast`,minCloud:.85},45:{label:`fog`,visibilityM:300,minCloud:.7},48:{label:`freezing fog`,visibilityM:250,minCloud:.7},51:{label:`light drizzle`,precip:`rain`,amount:.14,visibilityM:4e3},53:{label:`drizzle`,precip:`rain`,amount:.22,visibilityM:2800},55:{label:`dense drizzle`,precip:`rain`,amount:.32,visibilityM:1800},56:{label:`light freezing drizzle`,precip:`rain`,amount:.16,visibilityM:3500},57:{label:`dense freezing drizzle`,precip:`rain`,amount:.32,visibilityM:1800},61:{label:`light rain`,precip:`rain`,amount:.35},63:{label:`rain`,precip:`rain`,amount:.6,visibilityM:7e3},65:{label:`heavy rain`,precip:`rain`,amount:.9,visibilityM:3500},66:{label:`light freezing rain`,precip:`rain`,amount:.4},67:{label:`heavy freezing rain`,precip:`rain`,amount:.85,visibilityM:3500},71:{label:`light snow`,precip:`snow`,amount:.3,visibilityM:6e3},73:{label:`snow`,precip:`snow`,amount:.55,visibilityM:3500},75:{label:`heavy snow`,precip:`snow`,amount:.85,visibilityM:1500},77:{label:`snow grains`,precip:`snow`,amount:.3,visibilityM:6e3},80:{label:`light rain showers`,precip:`rain`,amount:.4},81:{label:`rain showers`,precip:`rain`,amount:.65},82:{label:`violent rain showers`,precip:`rain`,amount:1,visibilityM:3500},85:{label:`light snow showers`,precip:`snow`,amount:.4,visibilityM:6e3},86:{label:`heavy snow showers`,precip:`snow`,amount:.85,visibilityM:2e3},95:{label:`thunderstorm`,precip:`rain`,amount:.75,thunder:!0,minCloud:.9,visibilityM:5e3},96:{label:`thunderstorm with hail`,precip:`rain`,amount:.85,thunder:!0,minCloud:.9,visibilityM:4e3},99:{label:`thunderstorm with heavy hail`,precip:`rain`,amount:.95,thunder:!0,minCloud:.9,visibilityM:3500}},jd=e=>Math.min(1,Math.max(0,e));function Md(e){if(!e)return xd;let t=Ad[e.code],n=e.precipMm*3600/e.intervalS,r=1-Math.exp(-n/3),i=t?.precip?Math.max(t.amount??0,r):n>.05?.5*r:0,a=t?.precip===`snow`?1:e.snowCm>0?e.rainMm>0?.5:1:0,o=i*(1-a),s=i*a,c=e.visibilityM!==null&&e.visibilityM<24e3?e.visibilityM:1/0;t?.visibilityM!==void 0&&(c=Math.min(c,t.visibilityM));let l=jd(Math.max(e.cloudPct/100,t?.minCloud??0,i>0?.75+.2*i:0)),u=c<1500?jd((1500-c)/1200):0,d=jd(Math.max(o*1.4,n>.05?.35:0,.3*u)),f=s>0?jd(.5+s*.8):e.snowCm>0?.5:0;return{cloud:l,rain:o,snow:s,visibilityM:c,wet:d,snowCover:f,windMs:e.windMs,thunder:t?.thunder===!0,label:e.label??t?.label??`weather code ${e.code}`}}var Nd={clear:{code:0,cloudPct:0},cloudy:{code:2,cloudPct:55},overcast:{code:3,cloudPct:100},drizzle:{code:53,cloudPct:100,precipMm:.1},rain:{code:63,cloudPct:100,precipMm:1.2,windMs:3},"heavy-rain":{code:65,cloudPct:100,precipMm:3.5,windMs:6},thunder:{code:95,cloudPct:100,precipMm:3,windMs:7},mist:{code:3,cloudPct:90,visibilityM:1800,label:`mist`},fog:{code:45,cloudPct:100,visibilityM:300},snow:{code:73,cloudPct:100,precipMm:.5,snowCm:.7,windMs:2}};Object.keys(Nd);function Pd(e,t=0){if(!Object.hasOwn(Nd,e))return null;let n=Nd[e],r=n.precipMm??0;return{source:`forced`,timeMs:t,intervalS:900,code:n.code,cloudPct:n.cloudPct,precipMm:r,rainMm:n.snowCm?0:r,snowCm:n.snowCm??0,visibilityM:n.visibilityM??null,windMs:n.windMs??0,isDay:null,...n.label?{label:n.label}:{}}}function Fd(e){if(e===null)return null;if(/^\d{13}$/.test(e))return Number(e);if(!/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}(:\d{2}(\.\d+)?)?(Z|[+-]\d{2}:\d{2})$/.test(e))return null;let t=Date.parse(e);return Number.isFinite(t)?t:null}var Id=e=>new Date(e).toISOString().slice(11,16),Ld=e=>new Date(e).toISOString().slice(0,10),Rd=class extends Error{};function zd(e){let t=e.now??Date.now,n=e.timers??{setTimeout:(e,t)=>globalThis.setTimeout(e,t),clearTimeout:e=>globalThis.clearTimeout(e)},r=e.pollMs??6e5,i=e.timeoutMs??8e3,a=!1,o,s,c=-1/0,l=e.mode===`live`||e.mode===`replay`,u=null,d=null,f=-1/0,p=null,m=e.mode===`forced`?Pd(e.forced??``):null,h=async t=>{let r=e.fetchImpl??globalThis.fetch.bind(globalThis),a=new AbortController;s=a;let o,c=new Promise((e,t)=>{o=n.setTimeout(()=>{a.abort(),t(Error(`no answer in ${Math.round(i/1e3)} s`))},i)});try{let e=await Promise.race([r(t,{signal:a.signal,cache:`no-store`,credentials:`omit`,referrerPolicy:`no-referrer`,redirect:`error`}),c]);if(!e.ok)throw e.status===400?new Rd(`HTTP 400`):Error(`HTTP ${e.status}`);return await Promise.race([e.json(),c])}finally{n.clearTimeout(o),s===a&&(s=void 0)}},g=async()=>{if(o=void 0,a)return;c=t();let i=!0;try{if(e.mode===`live`){let n=Od(await h(yd(e.location)));if(!n)throw Error(`unexpected reply`);d=n,f=t()}else{let n=Date.parse(`${e.date??``}T00:00:00Z`);if(!Number.isFinite(n))throw new Rd(`no recording date`);let r=Ld(n-864e5),a=Ld(Math.min(n+864e5,t()));if(a<r)throw new Rd(`the recording is dated in the future`);let o=kd(await h(bd(r,a,e.location)));if(!o)throw Error(`unexpected reply`);p=o,f=t(),i=!1}u=null}catch(e){u=e instanceof Error&&e.message?e.message:`request failed`,e instanceof Rd&&(i=!1)}finally{l=!1,a||(i&&(o=n.setTimeout(()=>{g()},Math.max(0,c+r-t()))),e.onChange?.())}};(e.mode===`live`||e.mode===`replay`)&&g();let _=()=>d!==null&&t()-f<36e5;return{observation(t){return e.mode===`forced`?m:e.mode===`live`?_()?d:null:e.mode===`replay`?p?.get(Math.floor(t/36e5)*36e5)??null:null},status(t){switch(e.mode){case`off`:return`weather: off, clear sky`;case`forced`:return m?`weather: ${Md(m).label} (set by the page address, not measured)`:`weather: unknown name "${e.forced??``}", clear sky`;case`live`:return _()&&d?`weather: ${Md(d).label}${d.cloudPct>0?`, ${Math.round(d.cloudPct)}% cloud`:``} (Open-Meteo, ${Id(d.timeMs)} UTC${u?`; last refresh failed`:``})`:l?`weather: loading from Open-Meteo, clear sky until it arrives`:`weather unavailable (${u??`no reading`}), clear sky assumed`;default:{let e=p?.get(Math.floor(t/36e5)*36e5);return e?`weather: ${Md(e).label}, ${Math.round(e.cloudPct)}% cloud (Open-Meteo archive, ${Id(e.timeMs)} UTC)`:l?`weather: loading the Open-Meteo archive, clear sky until it arrives`:p?`weather: the Open-Meteo archive has nothing for that hour, clear sky assumed`:`weather unavailable (${u??`no reading`}), clear sky assumed`}}},dispose(){a=!0,o!==void 0&&n.clearTimeout(o),o=void 0,s?.abort()}}}function Bd(e,t,n){return{...e===`off`||e===`0`?{mode:`off`}:e===null?t===null?{mode:`live`}:{mode:`replay`,date:t}:{mode:`forced`,forced:e},...n?{location:n}:{}}}var Vd=null;function Hd(e){let t=e.cover(),n=Tt.uCoverMap.value.image?.data,r=Vd!==e||(t?n!==t.heights:Tt.uCoverRect.value.z!==0);return r&&(Et(t),Vd=e),r}function Ud(e){let t=Te(e),n=zd(e.weather),r,i=xd,a=!1;return{atmosphere:t,feed:n,update(o){if(a)return;let s=Hd(t),c=n.observation(o.timeMs);(c!==r||s)&&(r=c,i={...Md(c)}),e.world.follow(o.camera),t.update({...o,weather:i})},status(e,r=``){let i=t.state();return i?` · ${F(i.sun.elevationDeg)}${r} · ${n.status(e)}`:``},dispose(){a||(a=!0,n.dispose(),t.dispose(),Vd===t&&(Vd=null))}}}function Wd(t){let n=new e(14214901,8025446,2.1),r=new _(16773337,2.4);r.position.set(-300,600,250),t.add(n,r)}var Gd={tile:[4.2,43.5],grid:{cell:[4.2,3.65],shift:[0,-26.7/3.65],rows:[0,4],rect:[.32,.68,.17,.77],mode:[.33,0,.12,.1]}};function Kd(e,t=Gd.grid.mode[0]){let n=[],i=t=>{let n=e.getObjectByName(t);return n?.isMesh&&n.material.isMeshLambertMaterial?n.material:null},a=(e,...t)=>{let r=i(e);if(!r)return;let a=r.defines;wt(r,...t),r.needsUpdate=!0,n.push(()=>{r.defines=a,r.needsUpdate=!0})},o=i(`waverley-building-walls`);o&&n.push(St(o,ql,Zl));let s=i(`waverley-balmoral-facade`);s&&n.push(St(s,Gd.tile,{...Gd.grid,mode:[t,0,.12,.1]}));for(let[t,n]of[[`waverley-balmoral-facade`,.08],[`waverley-balmoral-tower`,.02]]){let i=e.getObjectByName(t);i&&a(t,n,30,.5,new r().setFromObject(i).min.y)}a(`waverley-balmoral-clock-dials`,1.5,1,1);let c=i(`waverley-balmoral-clock-dials`);return c?.defines&&(c.defines.FLOOD_COLOUR=`vec3( 1.0, 0.94, 0.8 )`),()=>[...n].reverse().forEach(e=>e())}var qd={far:2200,fade:[100,300],sky:{tint:[1.14,1.2,1.24],horizon:.78,zenith:.4,fog:.75,day:[2,12]}};function Jd(e){let t=e.model?.terrain,n=!!e.scene.getObjectByName(`waverley-roof`)?.userData.platformLampHeads?.length,r=null,i=0,a=!1;if(typeof t?.heightAt==`function`){let o=t.heightAt.bind(t);Nt(()=>import(`./waverley-lamps-BieMVK7P.js`).then(t=>t.loadWaverleyLamps(o,n,e.scene)),__vite__mapDeps([0,1,2,3,4,5,6,7,8,9,10,11]),import.meta.url).then(t=>{a?t.dispose():(r=t,e.scene.add(t.group),t.setLevel(i))}).catch(e=>console.warn(`Waverley street lamps unavailable:`,e))}return{setLevel(e){i=e,r?.setLevel(e)},dispose(){a=!0,r?.group.removeFromParent(),r?.dispose(),r=null}}}function Yd(e,t){let n=e.getObjectByName(`waverley-roof`)?.userData,r=n?.platformLampHeads,i=n?.openPlatformLamps,a=ye(r??[],t,le.platform,`wv`,!0,i);a.group.name=`waverley-platform-lamps`,e.add(a.group);let o=Re(e,a.sources);return{...a,dispose(){o(),a.dispose()}}}function Xd(e,t){if(e.placeholder||!e.geometry)throw Error(`Waverley weather requires a built geographic scene`);let n=!!e.scene.getObjectByName(`waverley-roof`)?.userData.platformLampHeads?.length;return tf(e,t,qd,t=>{let r=Kd(e.scene,n?.6:void 0),i=Jd(e),a=fd(e.scene,t),o=e.geometry,s=Yd(e.scene,o.platforms.map(e=>e.path));return{setLevel:e=>{i.setLevel(e),s.setLevel(e),a.setLevel(e)},dispose:()=>{a.dispose(),r(),i.dispose(),s.dispose()}}},void 0,[0,6],n?[.215,.185,.16]:void 0)}var Zd=24e3,Qd={far:qd.far,fade:qd.fade,clear:Zd,weatherFar:Zd,fogNear:20};function $d(e){let t=[];for(let n of[`perth-city-walls`,`perth-west-walls`]){let r=e.getObjectByName(n)?.material;r?.isMeshLambertMaterial&&t.push(St(r,[3,3.6],{cell:[3,3.6],rect:Ct.stone}))}return()=>t.reverse().forEach(e=>e())}function ef(e,t){if(e.placeholder||!e.geometry)throw Error(`Perth weather requires a built geographic scene`);return tf(e,t,Qd,()=>{let t=$d(e.scene);return{setLevel:t=>e.model?.night?.setLevel(t),dispose:()=>{e.model?.night?.setLevel(0),t()}}},[0,6])}function tf(e,t,n,r,i,a,s){if(!e.geometry)throw Error(`remote weather requires a built geographic scene`);let c=e.scene,l=new Set(c.children),u=new Map;c.traverse(e=>{e instanceof o&&(u.set(e,e.visible),e.visible=!1)});let d=c.background,f=c.fog,p=Mt(c,{grid:!1}),m=e.model?.terrain,h=e.geometry.platforms.flatMap(e=>e.path),g=m?.extent??{x0:Math.min(...h.map(e=>e[0]))-100,x1:Math.max(...h.map(e=>e[0]))+100,z0:Math.min(...h.map(e=>e[1]))-100,z1:Math.max(...h.map(e=>e[1]))+100};p.carve(g,e.model?.terrainMore??[]);let _=Ud({scene:c,world:p,sites:null,location:e.geometry.origin,haze:n,lampSunGate:i,cityFogTint:s,litFogCloud:!!s,weather:{...t,location:e.geometry.origin}}),v=c.children.filter(e=>!l.has(e)),y=r(p.sky),b=!1;return{..._,update(e){_.update(e);let t=_.atmosphere.state();t&&y.setLevel(t.rig.lampLevel*(a?1-w(...a,t.sun.elevationDeg):1))},dispose(){if(!b){b=!0,y.dispose(),_.dispose();for(let e of v){if(e===p.sky||e.name===`ground-outside-terrain`){let t=e;t.geometry.dispose();for(let e of Array.isArray(t.material)?t.material:[t.material])e.dispose()}e.removeFromParent()}for(let[e,t]of u)e.visible=t;c.background=d,c.fog=f}}}}export{_r as $,ki as A,Gt as At,fi as B,oo as C,bn as Ct,V as D,rn as Dt,zi as E,kn as Et,Ki as F,ri as G,Jr as H,Di as I,Br as J,ei as K,Zi as L,Ia as M,Wt as Mt,Yi as N,ai as O,on as Ot,Ai as P,Ar as Q,Xi as R,io as S,fn as St,Ra as T,vn as Tt,ni as U,Xr as V,Zr as W,Rr as X,Vr as Y,Mr as Z,js as _,Ln as _t,Bd as a,Or as at,To as b,un as bt,zl as c,An as ct,Cl as d,_n as dt,yr as et,Tl as f,Sn as ft,Ls as g,Fn as gt,Ms as h,Nn as ht,Xd as i,Tr as it,ya as j,Ut as jt,ii as k,en as kt,ml as l,Kn as lt,G as m,jn as mt,ef as n,Cr as nt,Fd as o,er as ot,cc as p,Dn as pt,qr as q,Ud as r,wr as rt,Il as s,Wn as st,Wd as t,xr as tt,wl as u,mn as ut,Eo as v,Bn as vt,Ha as w,Tn as wt,to as x,wn as xt,yo as y,Un as yt,Li as z};