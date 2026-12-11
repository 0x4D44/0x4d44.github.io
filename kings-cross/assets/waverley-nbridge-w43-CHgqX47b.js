import{c as e}from"./waverley-castle-night-w45-CWYXj-PK.js";import{q as t}from"./lighting-Dd9QXdZH.js";import{N as n,n as r,o as i,r as a}from"./waverley-frontage-bridges-zNE2ft1I.js";var o=e=>e.toFixed(4),s=`vec3(0.2126,0.7152,0.0722)`,c=e=>`fract(sin(dot(${e},vec2(127.1,311.7)))*43758.5453)`,l=e=>`(length(vColor.rgb-vec3(${t(e).map(o).join(`,`)}))<0.003)`,u={level:.6,flatten:.75,tone:.2,wash:.62,run:4,soot:.3,sootK:.8,lit:.8,litK:1.3,dress:1.3,dressFlatten:.75,streak:.3,long:9,streaks:[.22,.68,.9,1.2],core:i.core,coreLevel:.85,joint:.035,jointK:.6,jointFade:[.03,.07],dressings:[i.dressing,i.springCourse,a.colour]};function d(e,r,a){let d=u,f=i,p=t(f.stone[0]),m=.2126*p[0]+.7152*p[1]+.0722*p[2],h=f.bed[0]+n.shadow[0]+.01;return`
// north-piers-w41-begin
{
 vec3 w41W = cameraPosition - vViewPosition*mat3(viewMatrix);
 vec3 w41N = normalize((vec4(vNormal,0.0)*viewMatrix).xyz);
 bool w41Shaft = abs(vPaintStone.x-${o(f.fine)}) < 0.005;
 bool w41Dress = ${d.dressings.map(l).join(` || `)};
 bool w41Core = ${d.core.map(l).join(` || `)};
 if ((w41Shaft || w41Dress || w41Core) && abs(w41N.y) < 0.5) {${e.map((e,t)=>`
  {
   vec2 w41D = w41W.xz-vec2(${o(e.c[0])},${o(e.c[1])});
   float w41T = dot(w41D,vec2(${a.map(o).join(`,`)}));
   if (abs(dot(w41D,vec2(${r.map(o).join(`,`)}))) < ${o(e.along)} && abs(w41T) < ${o(e.across)} && w41W.y-(w41T > 0.0 ? ${o(e.cap[0])} : ${o(e.cap[1])}) < ${o(-h)}) {
    float w41L = max(dot(diffuseColor.rgb,${s}),1e-3);
    if (w41Shaft || w41Core) {
     diffuseColor.rgb *= pow(${o(m)}*(w41Core ? ${o(d.coreLevel*d.level)} : ${o(d.level)})/w41L,${o(d.flatten)});
     float w41Y = w41Core ? w41W.y : w41W.y-vPaintStone.y;
     float w41Row = floor(w41Y/${o(f.fine)});
     float w41A = dot(w41W.xz,normalize(vec2(-w41N.z,w41N.x)+vec2(0.00001,0.0)));
     float w41B = w41A/${o(f.block)}+0.5*(w41Row-2.0*floor(w41Row/2.0));
     float w41K = floor(w41B);
     float w41H = ${c(`vec2(floor(w41A/${o(d.wash)}),floor(w41Row/${o(d.run)})+${o(41+t)})`)};
     float w41Q = ${c(`vec2(floor(w41A/${o(d.streak)})+${o(7+t)},floor(w41Row/${o(d.long)}+0.37*${c(`vec2(floor(w41A/${o(d.streak)}),${o(3+t)})`)}))`)};
     diffuseColor.rgb *= (1.0+${o(d.tone)}*(2.0*${c(`vec2(w41Row+9.3,w41K-4.1)`)}-1.0))*(w41H < ${o(d.soot)} ? ${o(d.sootK)} : (w41H > ${o(d.lit)} ? ${o(d.litK)} : 1.0))
      *(w41Q < ${o(d.streaks[0])} ? ${o(d.streaks[1])} : (w41Q > ${o(d.streaks[2])} ? ${o(d.streaks[3])} : 1.0));
     if (w41Core) {
      float w41F = max(max(fwidth(w41A),fwidth(w41Y)),1e-4);
      float w41E = min(min(fract(w41B),1.0-fract(w41B))*${o(f.block)},min(fract(w41Y/${o(f.fine)}),1.0-fract(w41Y/${o(f.fine)}))*${o(f.fine)});
      diffuseColor.rgb *= mix(1.0,mix(${o(d.jointK)},1.0,smoothstep(${o(d.joint)}-w41F,${o(d.joint)}+w41F,w41E)),1.0-smoothstep(${o(d.jointFade[0])},${o(d.jointFade[1])},w41F));
     }
    } else diffuseColor.rgb *= pow(${o(d.dress*m)}/w41L,${o(d.dressFlatten)});
   }
  }`).join(``)}
 }
}
// north-piers-w41-end`}var f={foot:.7,rise:.6};function p(){let e=f;return`
// north-rib-w41-begin
if (vPaintStone.y > 99.0 && vPaintStone.y < 302.0 && vPaintStone.x < -0.09 && vPaintStone.x > -0.41) {
 diffuseColor.rgb *= mix(${o(e.foot)},1.0,smoothstep(0.0,${o(e.rise)},(-vPaintStone.x-0.1)/0.3));
}
// north-rib-w41-end`}var m={spring:1.6,crown:.5,inner:.8,under:1.5,web:[1.35,.6],colours:[7633536,8619914]};function h(e,t){let n=r;return n.spans.map(([r,i])=>{let a=(r+i)/2,o=e.at(a,.5),s=t(o)-n.deckDepth,c=Math.min(t(e.at(r,.5)),t(e.at(i,.5)))-n.deckDepth-n.rib.depth-n.rise,l=(i-r)/2,u=(t(e.at(i,.5))-t(e.at(r,.5)))/(i-r);return{c:o,along:l,across:e.width(a)/2+.5,spring:c,top:s,slope:u,radius:(l*l+n.rise*n.rise)/(2*n.rise)}})}function g(e,t,n){let i=m;return`
// north-soffit-w41-begin
if (${i.colours.map(l).join(` || `)}) {
 vec3 w41P = cameraPosition - vViewPosition*mat3(viewMatrix);
 bool w41U = normalize((vec4(vNormal,0.0)*viewMatrix).xyz).y < -0.5;${e.map(e=>`
 {
  vec2 w41E = w41P.xz-vec2(${o(e.c[0])},${o(e.c[1])});
  float w41X = abs(dot(w41E,vec2(${n.map(o).join(`,`)})));
  float w41S = dot(w41E,vec2(${t.map(o).join(`,`)}));
  if (abs(w41S) < ${o(e.along)} && w41X < ${o(e.across)} && w41P.y < ${o(e.top+.05)}) {
   float w41V = (w41P.y-(${o(e.top-r.rib.depth)}+${o(e.slope)}*w41S+sqrt(max(${o(e.radius*e.radius)}-w41S*w41S,0.0))-${o(e.radius)}))/${o(r.rib.depth)};
   float w41G = w41U ? ${o(i.under)} : mix(${o(i.web[0])},${o(i.web[1])},clamp(w41V,0.0,1.0));
   diffuseColor.rgb *= mix(${o(i.spring)},${o(i.crown)},smoothstep(${o(e.spring)},${o(e.top)},w41P.y))*mix(${o(i.inner)},1.0,w41X/${o(e.across)})*w41G;
  }
 }`).join(``)}
}
// north-soffit-w41-end`}var _=e=>e.toFixed(4),v=`vec3(0.2126,0.7152,0.0722)`,y=e=>`fract(sin(dot(${e},vec2(127.1,311.7)))*43758.5453)`,b=e=>`(length(vColor.rgb-vec3(${t(e).map(_).join(`,`)}))<0.003)`,x={chamfer:.12,px:1.4,up:1.55,down:.62,side:[1.15,.8],root:.65,rootPx:.9,streak:.7,long:8,soot:[.3,.55],wash:[.82,1.35],gain:1.14};function S(e,r,a,o=x){let s=i,c=t(s.stone[0]),l=.2126*c[0]+.7152*c[1]+.0722*c[2],d=s.bed[0]+n.shadow[0]+.01;return`
// north-piers-w42-begin
if (abs(vPaintStone.x-${_(s.fine)}) < 0.005) {
 vec3 w42W = cameraPosition - vViewPosition*mat3(viewMatrix);
 vec3 w42N = normalize((vec4(vNormal,0.0)*viewMatrix).xyz);
 if (abs(w42N.y) < 0.5) {${e.map((e,t)=>`
  {
   vec2 w42D = w42W.xz-vec2(${_(e.c[0])},${_(e.c[1])});
   float w42T = dot(w42D,vec2(${a.map(_).join(`,`)}));
   if (abs(dot(w42D,vec2(${r.map(_).join(`,`)}))) < ${_(e.along)} && abs(w42T) < ${_(e.across)} && w42W.y-(w42T > 0.0 ? ${_(e.cap[0])} : ${_(e.cap[1])}) < ${_(-d)}) {
    if (${b(s.jointColour)}) diffuseColor.rgb *= ${_(l*u.level)}/max(dot(diffuseColor.rgb,${v}),1e-3);
    float w42Y = w42W.y-vPaintStone.y;
    float w42Row = floor(w42Y/${_(s.fine)});
    float w42A = dot(w42W.xz,normalize(vec2(-w42N.z,w42N.x)+vec2(0.00001,0.0)));
    float w42B = w42A/${_(s.block)}+0.5*(w42Row-2.0*floor(w42Row/2.0));
    float w42F = max(max(fwidth(w42A),fwidth(w42Y)),1e-4);
    float w42C = min(max(${_(o.chamfer)},${_(o.px)}*w42F),${_(s.fine/4)});
    float w42U = fract(w42B)*${_(s.block)};
    float w42V = fract(w42Y/${_(s.fine)})*${_(s.fine)};
    float w42Lo = min(w42V,${_(s.fine)}-w42V);
    float w42Si = min(w42U,${_(s.block)}-w42U);
    float w42E = min(w42Lo,w42Si);
    float w42M = ${_(o.gain)};
    if (w42E < w42C) w42M *= w42Lo <= w42Si ? (w42V > ${_(s.fine/2)} ? ${_(o.up)} : ${_(o.down)}) : (w42U < ${_(s.block/2)} ? ${_(o.side[0])} : ${_(o.side[1])});
    w42M *= mix(${_(o.root)},1.0,smoothstep(0.25*${_(o.rootPx)}*w42F,${_(o.rootPx)}*w42F,w42E));
    float w42Q = ${y(`vec2(floor(w42A/${_(o.streak)})+${_(11+t)},floor(w42Row/${_(o.long)}+0.43*${y(`vec2(floor(w42A/${_(o.streak)}),${_(5+t)})`)}))`)};
    w42M *= w42Q < ${_(o.soot[0])} ? ${_(o.soot[1])} : (w42Q > ${_(o.wash[0])} ? ${_(o.wash[1])} : 1.0);
    diffuseColor.rgb *= w42M;
   }
  }`).join(``)}
 }
}
// north-piers-w42-end`}var C={shadow:[.45,.5],px:4,lip:[.08,1.18],turn:.9};function w(){let e=C,t=f;return`
// north-rib-w42-begin
if (vPaintStone.y > 99.0 && vPaintStone.y < 302.0 && vPaintStone.x < -0.09 && vPaintStone.x > -0.41) {
 float r42V = clamp((-vPaintStone.x-0.1)/0.3,0.0,1.0);
 float r42F = max(fwidth(r42V),1e-4);
 float r42M = 1.0/mix(${_(t.foot)},1.0,smoothstep(0.0,${_(t.rise)},r42V));
 float r42S = max(${_(e.shadow[0])},${_(e.px)}*r42F);
 r42M *= mix(${_(e.shadow[1])},1.0,smoothstep(r42S-0.5*r42F,r42S+0.5*r42F,1.0-r42V));
 float r42L = max(${_(e.lip[0])},r42F);
 r42M *= r42V < r42L ? ${_(e.lip[1])} : mix(${_(e.turn)},1.0,smoothstep(r42L,0.5,r42V));
 diffuseColor.rgb *= r42M;
}
// north-rib-w42-end`}var T=e=>e.toFixed(4),E={lit:1.15,shade:.32,from:.08,to:.8};function D(e=E){let t=w();return`
// north-rib-w43-begin
if (vPaintStone.y > 99.0 && vPaintStone.y < 302.0 && vPaintStone.x < -0.09 && vPaintStone.x > -0.41) {
${t.slice(t.indexOf(` float r42V`),t.indexOf(` diffuseColor.rgb *= r42M;`)).replace(/r42/g,`q43`)} float r43M = mix(${T(e.lit)},${T(e.shade)},smoothstep(${T(e.from)},${T(e.to)},q43V));
 if (q43V < q43L) r43M = ${T(C.lip[1])};
 r43M /= mix(${T(f.foot)},1.0,smoothstep(0.0,${T(f.rise)},q43V));
 diffuseColor.rgb *= r43M/max(q43M,1e-3);
}
// north-rib-w43-end`}var O={size:4};function k(t,n,r){let i=e(t,n),a=[O.size,O.size];return(e,t)=>i.has(e)?a:r?.(e,t)}export{w as a,p as c,S as i,g as l,D as n,u as o,x as r,d as s,k as t,h as u};