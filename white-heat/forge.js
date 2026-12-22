// ============================================================
// White Heat — the forge (WebGL2 renderer)
// ------------------------------------------------------------
// Three passes a frame:
//   1. the metal: a full-screen shader for the heated iron behind the slide
//   2. the sparks: up to 65,536 points. Every formation (fire, fuses, ring,
//      helix, swarm...) is a function in the vertex shader, so a slide change
//      is just a blend between two functions. No simulation state.
//   3. composite: metal + sparks + bloom + dither
// A second, separate canvas (Front) draws the burn, quench and flash
// transitions above the slide text.
// ============================================================
(function () {
  "use strict";

  const QUAD = `#version 300 es
out vec2 v; void main(){ vec2 p=vec2((gl_VertexID<<1)&2,gl_VertexID&2); v=p; gl_Position=vec4(p*2.-1.,0,1);}`;

  const NOISE = `
float h21(vec2 p){ p=fract(p*vec2(123.34,456.21)); p+=dot(p,p+45.32); return fract(p.x*p.y); }
float vn(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f);
  return mix(mix(h21(i),h21(i+vec2(1,0)),f.x),mix(h21(i+vec2(0,1)),h21(i+vec2(1,1)),f.x),f.y); }
float fbm(vec2 p){ float a=.5,s=0.; for(int i=0;i<5;i++){ s+=a*vn(p); p=mat2(1.6,1.2,-1.2,1.6)*p+3.1; a*=.5; } return s; }`;

  const METAL = `#version 300 es
precision highp float; in vec2 v; out vec4 o;
uniform vec3 uEdge,uCore; uniform vec4 uGlow; uniform vec2 uRes; uniform float uT,uScale,uShim,uSky,uTemper;
${NOISE}
vec3 sky(float y,float t){ // y 0 bottom..1 top, t dawn progress
  vec3 a=mix(vec3(.13,.09,.14),vec3(1.,.86,.60),t);      // horizon
  vec3 b=mix(vec3(.10,.08,.16),vec3(.98,.66,.42),t);
  vec3 c=mix(vec3(.06,.07,.15),vec3(.62,.62,.74),t);
  vec3 d=mix(vec3(.03,.04,.09),vec3(.32,.47,.68),t);
  vec3 r=mix(a,b,smoothstep(.0,.26,y)); r=mix(r,c,smoothstep(.18,.6,y)); return mix(r,d,smoothstep(.5,1.,y)); }
vec3 temper(float x){ // oxide colours on reheated steel: straw, bronze, purple, blue
  vec3 s=vec3(.70,.51,.24),b=vec3(.46,.23,.12),p=vec3(.25,.12,.27),u=vec3(.08,.16,.32),g=vec3(.05,.09,.15);
  vec3 r=mix(g,u,smoothstep(.0,.3,x)); r=mix(r,p,smoothstep(.38,.62,x)); r=mix(r,b,smoothstep(.62,.80,x)); return mix(r,s,smoothstep(.80,1.,x)); }
void main(){
  vec2 q=v; float asp=uRes.x/uRes.y; vec2 p=vec2((q.x-.5)*asp,q.y-.5);
  p+=uShim*.012*vec2(sin(p.y*22.+uT*2.1),cos(p.x*17.-uT*1.7));
  float n=fbm(p*2.3+vec2(uT*.018,-uT*.03)), n2=fbm(p*6.+n*2.4-uT*.02);
  vec2 g=p-vec2(uGlow.x*asp,uGlow.y)*.5; float d=length(g)/uGlow.z;
  float k=exp(-d*d*1.4)*uGlow.w; k*=.72+.56*n; k+=.16*(n2-.5)*uGlow.w;
  vec3 c=mix(uEdge,uCore,clamp(k,0.,1.));
  // mill scale: dark flakes that lift off as the bar gets hotter
  float fl=smoothstep(.50,.66,fbm(p*4.2+7.)+.18*(n2-.5)); c*=1.-uScale*.34*fl; c+=uScale*.02*(n2-.5);
  if(uTemper>0.){ float x=q.x*.86+.10*n+.16*(q.y-.5)+.05*(n2-.5); vec3 s=temper(clamp(x,0.,1.)); s*=.86+.28*fbm(vec2(p.x*1.5,p.y*70.)); c=mix(c,s,uTemper); }
  if(uSky>0.){ vec3 s=sky(clamp(q.y+.05*(n-.5),0.,1.),uGlow.w); vec2 h=p-vec2(uGlow.x*asp*.5,-.40+.16*uGlow.w); s+=vec3(1.,.62,.26)*exp(-dot(h,h)*5.)*.42*uGlow.w; c=mix(c,s,uSky); }
  o=vec4(c,1);
}`;

  const SPARK_V = `#version 300 es
precision highp float; precision highp int;
uniform float uT,uMix,uAsp,uPx,uPA,uPB,uCalm; uniform int uA,uB; uniform vec4 uOA,uOB; uniform vec2 uF; uniform float uN;
out float vB; out float vC; out float vS;
#define TAU 6.2831853
#define DD 3.4
#define FF 1.9
struct P{ vec3 p; float s,b,c; };
uint pcg(uint v){ uint s=v*747796405u+2891336453u; uint w=((s>>((s>>28u)+4u))^s)*277803737u; return (w>>22u)^w; }
float r1(inout uint s){ s=pcg(s); return float(s)/4294967295.; }
mat2 R(float a){ float c=cos(a),s=sin(a); return mat2(c,-s,s,c); }
float hh(vec2 p){ p=fract(p*vec2(123.34,456.21)); p+=dot(p,p+45.32); return fract(p.x*p.y); }
vec3 sph(float a,float b){ float z=a*2.-1.,r=sqrt(max(0.,1.-z*z)); return vec3(r*cos(b*TAU),z,r*sin(b*TAU)); }
float gs(float a,float b){ return sqrt(-2.*log(max(a,1e-5)))*cos(TAU*b); }

P shape(int m, vec4 h, vec4 g, int id, float q){
  P o; o.p=vec3(0); o.s=1.; o.b=0.; o.c=.5; float t=uT;
  if(m==0){ // embers, rising. q = density
    if(h.w>.16*q) return o;
    float y=fract(h.y+t*(.022+.05*h.z)); o.p=vec3((h.x*2.-1.)*3.3+.16*sin(t*.6+g.w*20.+y*7.),y*3.8-1.9,(g.x*2.-1.)*1.7);
    o.s=.7+3.*pow(g.y,7.); o.b=(.25+.75*g.z)*smoothstep(1.,.45,y)*(.7+.3*sin(t*(3.+9.*g.x)+g.y*40.)); o.c=1.-y*.9;
  } else if(m==1){ // a fire. q = size of the fire
    float l=fract(h.x+t*(.22+.24*h.y)); float a=h.z*TAU;
    if(h.w<.70){ float k=floor(h.z*7.), ka=k*1.0472+.5; float hk=(k<1.?1.12:.52+.20*hh(vec2(k,2.)))*(.80+.20*sin(t*(1.7+.31*k)+k*2.4))*(.72+.28*g.z); float w=pow(1.-l,.9)*(k<1.?.21:.16)*sqrt(g.x)*(1.+.25*sin(l*9.-t*5.+k))+.004; float sw=(sin(l*5.5-t*3.6+k*1.9)*.11+sin(l*13.-t*6.3+k)*.03)*l; float c0=k<1.?0.:.20*(1.-l*.55); float b2=g.y*TAU;
      o.p=vec3(cos(ka)*c0+cos(b2)*w+sw,-.92+l*1.75*hk*q,sin(ka)*c0+sin(b2)*w); o.b=.40*pow(1.-l,.8)*(.45+.55*g.w)*(1.-.45*sqrt(g.x)); o.c=1.05-l*1.15-.25*g.x; o.s=1.2+1.7*(1.-l); }
    else if(h.w<.76){ float l2=fract(h.x+t*(.07+.1*h.y)); o.p=vec3(cos(a)*.22+sin(l2*5.+g.x*30.+t*.6)*.5*l2,-.8+l2*3.*q,sin(a)*.3); o.b=(1.-l2)*(.6+.4*sin(t*9.+g.y*50.)); o.c=.75-l2*.5; o.s=1.+1.5*g.z; }
    else if(h.w<.90){ float rr=sqrt(g.x)*.5; o.p=vec3(cos(a)*rr,-.95+.07*g.y-.05*rr,sin(a)*rr*.75); o.b=(.22+.22*sin(t*(.6+1.6*g.z)+g.w*30.))*(1.2-rr*1.6); o.c=.3+.4*g.w; o.s=2.2; }
    else { float rr=.6+pow(g.x,.6)*3.; o.p=vec3(cos(a)*rr,-1.02+.03*g.y,sin(a)*rr*.8); o.b=.24*exp(-rr*.9)*(.75+.25*sin(t*5.+a)); o.c=.12; o.s=1.3; }
  } else if(m==2){ // dust
    if(h.w>.10*q) return o;
    o.p=vec3((h.x*2.-1.)*3.2+.2*sin(t*.1+g.x*30.),(h.y*2.-1.)*1.9+.14*sin(t*.13+g.y*30.),(h.z*2.-1.)*1.5); o.s=.7+1.6*pow(g.z,5.); o.b=.16+.34*g.w*(.6+.4*sin(t*.7+g.x*40.)); o.c=g.y;
  } else if(m==3){ // each machine holds a better machine
    float k=floor(h.x*8.), u=k-fract(t*.085); float sc=1.42*pow(.60,u); int e=int(floor(h.y*12.)); float w=h.z*2.-1.;
    float a=float(e&1)*2.-1., b=float((e>>1)&1)*2.-1.; int ax=e/4; vec3 p= ax==0?vec3(w,a,b): ax==1?vec3(a,w,b):vec3(a,b,w);
    if(g.w<.10){ p=vec3(g.x*2.-1.,g.y*2.-1.,g.z*2.-1.); int f=int(floor(h.w*3.)); if(f==0)p.x=sign(p.x);else if(f==1)p.y=sign(p.y);else p.z=sign(p.z); }
    p+=.006*(g.xyz-.5); p*=sc*.62; p.xz*=R(u*.55+t*.13); p.yz*=R(.42+u*.12); o.p=p;
    float fd=smoothstep(-.8,.7,u)*smoothstep(7.,5.2,u); o.b=fd*(g.w<.10?.16:.62)*(.6+.4*sin(w*9.-t*2.6+k*1.7)); o.c=clamp(u/5.,0.,1.); o.s=1.1+1.*(1.-u/8.);
  } else if(m==4){ // three fuses. q = how far along they are
    int k=int(floor(h.x*2.999)); float kf=float(k), W=uAsp*DD/FF; float u=h.y*2.-1.; float hd=clamp(q*(1.-.13*kf),0.,1.)*2.-1.;
    #define FY(x) ((1.-kf)*.23+.055*sin((x)*5.+kf*2.1)+.025*sin((x)*13.+kf*4.))
    if(h.w<.40){ float d=u-hd; o.p=vec3(u*W,FY(u)+.010*(g.x-.5),0.); if(d>0.){ o.b=.30+.12*sin(u*260.); o.c=.10; o.s=1.15; } else { o.b=.75*exp(d*5.)*(.5+.5*sin(t*7.+g.y*50.))+.05; o.c=.55*exp(d*7.); o.s=1.3; } }
    else { if(h.w>.70||hd>.999) return o; float l=fract(g.x+t*(.9+.8*g.y)); vec3 d=sph(h.z,g.z); float v=.05+.52*pow(g.w,2.4); vec2 e=d.xy*v*l-vec2(.16*l*g.y,0); o.p=vec3(hd*W,FY(hd),0.)+vec3(e.x,e.y-.38*l*l*v*2.,d.z*v*l); o.b=.85*pow(1.-l,1.5)*(.5+.5*sin(t*43.+g.y*60.)); o.c=1.-l*.9; o.s=1.+2.2*pow(g.y,5.); }
  } else if(m==5){ // sparkler at the head of the line
    if(h.w>.16) return o; float l=fract(h.x+t*(.8+.7*h.y)); vec3 d=sph(h.z,g.x); float v=.10+.62*pow(g.y,2.2);
    o.p=vec3(uF.x*uAsp*DD/FF,uF.y*DD/FF,0)+d*v*l*1.15+vec3(0,-.55*l*l*.8,0); o.b=1.1*pow(1.-l,1.6)*(.5+.5*sin(t*40.+g.z*60.)); o.c=1.-l; o.s=1.+2.2*pow(g.w,4.)*(1.-l);
  } else if(m==6){ // the loop. q = share of the ring that is closed
    float gap=(1.-q)*TAU; float st=TAU*.25+gap*.5;
    if(h.w<.90){ float a=st+fract(h.x+t*(.035+.03*h.y))*(TAU-gap); float wv=.03*sin(a*7.+t*1.5); float rr=.98+gs(h.z,g.x)*.028*(g.w<.18?4.5:1.)+wv*.4; o.p=vec3(cos(a)*rr,sin(a)*rr,gs(g.y,g.z)*.045+wv); float pu=pow(.5+.5*sin(a*3.-t*2.4),6.); o.b=.24+.38*pu; o.c=.25+.6*pu; o.s=1.1+.8*pu; }
    else { if(g.w>.30) return o; float l=fract(h.x+t*.12); float a=st-gap*l; float arc=floor(g.x*5.); float lift=sin(l*3.14159)*(.05+.055*arc)+.022*sin(l*31.+floor(t*11.+arc)*2.4+arc)*sin(l*3.14159)+.004*(g.y-.5); o.p=vec3(cos(a)*(.98+lift),sin(a)*(.98+lift),(arc-2.)*.05); o.b=.95*step(.45,hh(vec2(floor(t*7.),arc))); o.c=1.; o.s=1.1+.5*g.z; }
    o.p.xz*=R(.34*sin(t*.21)); o.p.yz*=R(.22+.1*sin(t*.17));
  } else if(m==7){ // a torus: an elliptic curve over C, and a vortex ring
    float a=h.x*TAU,b=h.y*TAU; float ln=h.w; if(ln<.42) b=floor(h.y*18.)/18.*TAU; else if(ln<.72) a=floor(h.x*30.)/30.*TAU; b+=t*.42; a+=t*.06;
    float rr=.40*(1.+.03*sin(a*5.+t)); vec3 p=vec3((.94+rr*cos(b))*cos(a),rr*sin(b),(.94+rr*cos(b))*sin(a)); o.b=ln<.72?.34:.12; o.c=.35+.4*(.5+.5*cos(b)); o.s=1.05;
    if(g.w<.012){ a=floor(g.x*12.)/12.*TAU+t*.06; b=floor(g.y*7.)/7.*TAU+a*2.+t*.42; p=vec3((.94+rr*cos(b))*cos(a),rr*sin(b),(.94+rr*cos(b))*sin(a)); o.b=.9; o.c=1.; o.s=4.6; }
    p.yz*=R(.82+.12*sin(t*.2)); p.xy*=R(.18); o.p=p;
  } else if(m==8){ // the pile. q = how fast it is running
    vec3 d=sph(h.x,h.y); float n=sin(d.x*7.+t*2.)*sin(d.y*8.-t*1.6)*sin(d.z*7.+t*1.2); float r0=.16+.80*q;
    if(h.w<.80){ float rr=r0*(.06+.94*pow(h.z,.62))*(1.+n*(.05+.16*q)); o.p=d*rr; float e=rr/r0; o.b=(.13+.34*q)*(.35+.65*g.x)*(1.3-e*.75); o.c=clamp(1.25-e*1.05,0.,1.)*(.45+.55*q); o.s=1.2+q; }
    else { float l=fract(g.y+t*(.25+.8*q)*(.6+.6*g.z)); float rr=r0*(.8+l*(.3+1.4*q)); o.p=d*rr+vec3(0,.10*l,0); o.b=q*1.1*pow(1.-l,1.8); o.c=1.-l*.7; o.s=1.+1.5*g.x; }
    o.p.xz*=R(t*.12);
  } else if(m==9){ // the same pile, held between plates
    if(h.w<.34){ float sd=g.x<.5?-1.:1.; o.p=vec3((floor(h.x*42.)/42.*2.-1.)*1.06,sd*(.44+.10*floor(g.y*3.)/3.),(floor(h.z*26.)/26.*2.-1.)*.62); o.p.y+=sd*.012*sin(t*3.); o.b=.42; o.c=.06; o.s=1.5; }
    else if(h.w<.86){ vec3 d=sph(h.x,h.y); float br=1.+.035*sin(t*3.); float rr=pow(h.z,.36); o.p=d*rr*vec3(.80*br,.40,.62*br); o.b=.5*(.5+.5*g.x); o.c=1.-rr*.5; o.s=1.6; }
    else { float l=fract(h.x+t*(.5+.5*h.y)); float a=h.z*TAU; vec2 c=vec2(cos(a),sin(a)); o.p=vec3(c.x*(.78+l*.8),(g.x-.5)*.5*(1.+l)-.2*l*l,c.y*(.6+l*.6)); o.b=.9*pow(1.-l,1.6); o.c=1.-l*.6; o.s=1.+g.y; }
    o.p.xz*=R(.5+t*.08); o.p.yz*=R(.24);
  } else if(m==10){ // the crowd
    int ix=id%256, iz=id/256; float sp=.082; float zc=mod(float(iz)*sp+t*.05,min(256.,uN/256.)*sp); vec2 cell=vec2(float(ix),float(iz)); o.p=vec3((float(ix)-127.5)*sp*(1.),0,zc);
    float w=.05*sin(o.p.x*1.7+t*.7)+.05*sin(o.p.z*1.3-t*.9); o.p.y=w; float th=step(.985-.05*q,hh(cell+floor(t*7.+hh(cell)*7.))); o.b=.55+.8*th; o.c=th; o.s=1.35+2.4*th; o.p.y+=th*.02;
    float far=min(256.,uN/256.)*sp; o.p.z-=far-1.9; o.p.y-=1.02; o.p.yz*=R(-.10); o.b*=smoothstep(1.9-far,1.9-far*.35,o.p.z);
  } else if(m==11){ // everything flowing toward one date. uF.x = where
    float x=fract(h.x+t*(.05+.05*h.y)); float fx=uF.x*uAsp*DD/FF, X=-3.3+x*6.6; float s=X<fx?pow(clamp((fx-X)/(fx+3.3),0.,1.),1.35):.012+.35*pow(max(0.,X-fx)/3.,1.6); if(h.w>.5) return o;
    float y=gs(h.z,g.x)*.42; o.p=vec3(X,uF.y*DD/FF+y*s*1.9+.02*sin(X*6.+t+g.y*9.),(g.z-.5)*s); float near=exp(-abs(X-fx)*1.6); o.b=(.10+.5*near)*(X<fx?smoothstep(1.7,.7,fx-X):smoothstep(.16,.0,X-fx)); o.c=near; o.s=1.+1.2*near;
  } else if(m==12){ // speed. q = how fast
    int k=id%96; uint sd=uint(id/96)*7919u+17u; float ly=r1(sd),lz=r1(sd),lx=r1(sd),lv=r1(sd); float x=fract(lx-t*(.03+.42*q*(.4+.6*lv))-float(k)*(.00018+.0030*q*lv*lv)); o.p=vec3(x*8.-4.,(ly*2.-1.)*1.9,(lz*2.-1.)*1.4); o.b=.42*(1.-float(k)/96.)*(.3+.7*lv); o.c=.5*lv; o.s=.9+.9*q*lv;
  } else if(m==13){ // double helix
    float y=h.x*2.-1.; float tw=3.1; float st=g.x<.5?0.:2.35;
    if(h.w<.66){ float a=y*tw*1.9+st+t*.35; o.p=vec3(cos(a)*.46,y*2.1,sin(a)*.46)+.030*vec3(gs(h.y,g.y),gs(h.z,g.z),gs(g.w,h.y)); o.b=.75; o.c=.1; o.s=1.7; }
    else { float yk=(floor(h.x*46.)+.5)/46.*2.-1.; float a=yk*tw*1.9+t*.35; vec3 A=vec3(cos(a)*.46,yk*2.1,sin(a)*.46),B=vec3(cos(a+2.35)*.46,yk*2.1,sin(a+2.35)*.46); float side=step(.5,h.y); o.p=mix(A,B,h.y)+.008*(g.xyz-.5); o.b=.62; o.c=.35+.5*hh(vec2(yk*91.,side)); o.s=1.35; }
    o.p.xy*=R(-.36);
  } else if(m==14){ // motes in sunlight
    if(h.w>.035*q) return o; o.p=vec3((h.x*2.-1.)*3.2+.35*sin(t*.09+g.x*30.),(h.y*2.-1.)*1.8+.3*sin(t*.07+g.y*30.),(h.z*2.-1.)*1.8); o.s=2.+7.*pow(g.z,3.); o.b=.10+.22*g.w; o.c=g.y;
  } else if(m==15){ // the Sun, and what we put around it. q = share of 44 doublings done
    if(h.w<.24){ vec3 d=sph(h.x,h.y); float n=.5+.5*sin(d.x*19.+t*.8)*sin(d.y*17.-t*.6)*sin(d.z*18.+t*.5); o.p=d*.47*(1.+.018*n); o.p.xz*=R(t*.05); o.b=.18+.3*n; o.c=.8+.2*n; o.s=1.5; }
    else { float ring=floor(h.x*44.); if(ring>=q*44.+.001) return o; float a=h.y*TAU+t*(.35-.004*ring)*(hh(vec2(ring,3.))<.5?1.:-1.); float rr=.62+.013*ring+gs(h.z,g.x)*.004; vec3 p=vec3(cos(a)*rr,0,sin(a)*rr); p.xy*=R((hh(vec2(ring,1.))-.5)*2.9); p.xz*=R(hh(vec2(ring,2.))*TAU); p.yz*=R(.35); o.p=p; float gl=pow(.5+.5*sin(a*3.+ring),24.); o.b=.62; o.c=gl*.3; o.s=1.15+gl; }
  } else if(m==16){ // steam off the quench. q = how much is left
    float l=fract(h.y+t*(.16+.5*h.z)); if(h.w>.06+.6*q) return o; o.p=vec3((h.x*2.-1.)*3.1+.10*sin(l*16.+g.x*30.)+.2*l*(g.y-.5),l*3.6-1.8,(g.z*2.-1.)*1.3); o.s=1.+3.4*pow(g.w,6.); o.b=(.10+.5*q)*(1.-l)*(.4+.6*g.y); o.c=.5+.5*g.z;
  } else if(m==17){ // three embers: one reaches, one grips, one drifts away
    int k=int(floor(h.x*2.999)); float kk=float(k)-1.; vec3 c=uAsp>1.?vec3(kk*uAsp*.62*DD/FF,0,0):vec3(0,-kk*.62,0); vec3 d=sph(h.y,h.z); float rr=pow(h.w,.4);
    if(k==0){ float arm=pow(g.x,3.); float a=floor(g.y*9.)/9.*TAU+arm*1.6*sin(t*.4)+.5; vec3 p=g.z<.45?d*rr*.13:vec3(cos(a)*(.13+arm*.46),sin(a)*(.13+arm*.46),0)+.016*(d); o.p=c+p; o.b=g.z<.45?.55:.75*(1.-arm*.7); o.c=1.-arm; }
    else if(k==1){ float rr2=.20*(rr>.9?1.:rr); o.p=c+d*rr2*(1.+.03*sin(t*4.)); o.b=.62; o.c=.45+.55*(1.-rr); }
    else { float l=fract(g.x+t*.05*(1.+g.y)); o.p=c+d*rr*.16*(1.+l*1.8)+vec3(.30*l*sin(g.z*20.+t*.4),l*.62-.12,0); o.b=.6*(1.-l); o.c=.6*(1.-l); }
    o.s=1.4;
  } else if(m==20){ // a cursor, waiting
    float ph=fract(t*.5); float on=smoothstep(.0,.10,ph)*smoothstep(.62,.50,ph); vec3 b=vec3((h.x-.5)*.52,(h.y-.5)*1.06,(h.z-.5)*.10); vec3 f=b+vec3(gs(g.x,g.y)*.10,.25*g.z+gs(g.w,g.x)*.08,gs(g.y,g.z)*.1); o.p=mix(f,b,on); o.b=.10+.40*on; o.c=.35+.4*g.x*on; o.s=1.5;
  }
  return o;
}
void main(){
  uint s=uint(gl_VertexID)*31u+7u; vec4 h=vec4(r1(s),r1(s),r1(s),r1(s)), g=vec4(r1(s),r1(s),r1(s),r1(s)); float w=r1(s);
  P b=shape(uB,h,g,gl_VertexID,uPB); b.p*=uOB.z; vec2 off=uOB.xy; float bb=b.b*uOB.w;
  if(uMix<1.){ P a=shape(uA,h,g,gl_VertexID,uPA); a.p*=uOA.z; float m=clamp(uMix*1.55-w*.55,0.,1.); m=m*m*(3.-2.*m); float x=sin(m*3.14159);
    vec3 sc=vec3(sin(a.p.y*3.+w*TAU+uT),cos(a.p.z*3.+w*9.+uT*.8),sin(a.p.x*3.+w*7.)); b.p=mix(a.p,b.p,m)+sc*x*(.20+.55*w*w)*uCalm+vec3(0,x*.14,0); b.s=mix(a.s,b.s,m)*(1.+.5*x); bb=mix(a.b*uOA.w,bb,m); b.c=mix(a.c,b.c,m)+x*.25; off=mix(uOA.xy,uOB.xy,m); }
  float z=DD-b.p.z; if(z<.12||bb<=0.003){ gl_Position=vec4(9,9,9,1); gl_PointSize=0.; vB=0.; vC=0.; vS=1.; return; }
  vec2 c=b.p.xy*FF/z; c.x/=uAsp; gl_Position=vec4(c+off,0,1); float ps=b.s*uPx*DD/z; vS=ps; gl_PointSize=clamp(ps*2.2,1.6,72.); vB=bb*min(1.,ps*ps*.8+.15); vC=clamp(b.c,0.,1.);
}`;

  const SPARK_F = `#version 300 es
precision highp float; in float vB; in float vC; in float vS; uniform vec3 uCold,uHot; uniform float uAdd; out vec4 o;
void main(){ float d=length(gl_PointCoord-.5)*2.; float soft=exp(-d*d*4.2)-.015; float disc=smoothstep(.86,.52,d); float a=mix(disc,soft,uAdd); if(a<=0.) discard;
  vec3 c=mix(uCold,uHot,vC); float k=a*vB; o=vec4(c*k,k*(1.-uAdd)); }`;

  const BLUR = `#version 300 es
precision highp float; in vec2 v; out vec4 o; uniform sampler2D uS; uniform vec2 uD;
void main(){ vec4 c=texture(uS,v)*.227; c+=(texture(uS,v+uD*1.385)+texture(uS,v-uD*1.385))*.316; c+=(texture(uS,v+uD*3.231)+texture(uS,v-uD*3.231))*.0703; o=c; }`;

  const COMP = `#version 300 es
precision highp float; in vec2 v; out vec4 o; uniform sampler2D uM,uP,uG; uniform float uBloom,uT,uVig;
float r(vec2 p){ return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453); }
void main(){ vec3 m=texture(uM,v).rgb; vec4 p=texture(uP,v); vec3 g=texture(uG,v).rgb; vec3 s=p.rgb+g*uBloom; float a=clamp(p.a,0.,1.); vec3 c=m*(1.-a)+s*(1.-.35*min(uBloom,1.)*m);
  vec2 q=v-.5; c*=1.-uVig*dot(q,q)*1.1; float mx=max(c.r,max(c.g,c.b)); if(mx>1.) c=mix(c/mx,vec3(1),clamp((mx-1.)*.35,0.,.8)); c+=(r(v*917.+fract(uT))-.5)*.018; o=vec4(c,1); }`;

  function prog(gl, vs, fs) {
    const p = gl.createProgram();
    for (const [type, src] of [[gl.VERTEX_SHADER, vs], [gl.FRAGMENT_SHADER, fs]]) {
      const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s);
      if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error("White Heat shader: " + gl.getShaderInfoLog(s));
      gl.attachShader(p, s);
    }
    gl.linkProgram(p);
    if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error("White Heat link: " + gl.getProgramInfoLog(p));
    const u = {}; const n = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS);
    for (let i = 0; i < n; i++) { const nm = gl.getActiveUniform(p, i).name; u[nm] = gl.getUniformLocation(p, nm); }
    return { p, u };
  }

  class Forge {
    constructor(canvas, opts) {
      this.c = canvas; this.calm = opts.calm ? 1 : 0;
      const gl = this.gl = canvas.getContext("webgl2", { alpha: false, antialias: false, powerPreference: "high-performance" });
      if (!gl) throw new Error("no webgl2");
      this.float = !!gl.getExtension("EXT_color_buffer_float"); gl.getExtension("OES_texture_float_linear");
      if (!this.float) this.half = !!gl.getExtension("EXT_color_buffer_half_float");
      this.metal = prog(gl, QUAD, METAL); this.spark = prog(gl, SPARK_V, SPARK_F); this.blur = prog(gl, QUAD, BLUR); this.comp = prog(gl, QUAD, COMP);
      this.vao = gl.createVertexArray();
      this.level = opts.level || 0; this.max = opts.count || 65536; this.t = opts.t0 || 20; this.slow = 0; this.seen = 0;
      this.resize();
    }
    tex(w, h, hdr) {
      const gl = this.gl, t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t);
      if (hdr && (this.float || this.half)) gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA16F, w, h, 0, gl.RGBA, gl.HALF_FLOAT, null);
      else gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, w, h, 0, gl.RGBA, gl.UNSIGNED_BYTE, null);
      for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, k, v);
      const f = gl.createFramebuffer(); gl.bindFramebuffer(gl.FRAMEBUFFER, f); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, t, 0);
      return { t, f, w, h };
    }
    resize() {
      const gl = this.gl, cw = this.c.clientWidth || innerWidth, ch = this.c.clientHeight || innerHeight;
      const q = [1, .8, .62, .5][this.level]; const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const w = Math.max(2, Math.round(Math.min(cw * dpr, 2560) * q)), h = Math.max(2, Math.round(w * ch / cw));
      this.count = Math.round(this.max * [1, .7, .45, .25][this.level] / 256) * 256;
      if (this.w === w && this.h === h) return;
      for (const k of ["fM", "fP", "f1", "f2"]) if (this[k]) { gl.deleteTexture(this[k].t); gl.deleteFramebuffer(this[k].f); }
      this.w = w; this.h = h; this.c.width = w; this.c.height = h;
      this.fM = this.tex(w >> 1 || 1, h >> 1 || 1, false); this.fP = this.tex(w, h, true); this.f1 = this.tex(w >> 2 || 1, h >> 2 || 1, true); this.f2 = this.tex(w >> 2 || 1, h >> 2 || 1, true);
    }
    // s: interpolated scene state, see deck.js
    frame(dt, s) {
      // Quality: if frames run long, drop resolution and particle count.
      if (dt < .5) { this.slow = this.slow * .95 + dt * .05; if (++this.seen > 70 && this.slow > .030 && this.level < 3) { this.level++; this.seen = 0; this.slow = .016; this.resize(); } }
      this.t += Math.min(dt, .05) * (this.calm ? .25 : 1);
      const gl = this.gl, T = this.t, tri = () => gl.drawArrays(gl.TRIANGLES, 0, 3);
      gl.bindVertexArray(this.vao); gl.disable(gl.BLEND);
      let u = this.metal.u; gl.useProgram(this.metal.p); gl.bindFramebuffer(gl.FRAMEBUFFER, this.fM.f); gl.viewport(0, 0, this.fM.w, this.fM.h);
      gl.uniform3fv(u.uEdge, s.edge); gl.uniform3fv(u.uCore, s.core); gl.uniform4fv(u.uGlow, s.glow); gl.uniform2f(u.uRes, this.w, this.h); gl.uniform1f(u.uT, T);
      gl.uniform1f(u.uScale, s.scale); gl.uniform1f(u.uShim, s.shim); gl.uniform1f(u.uSky, s.sky); gl.uniform1f(u.uTemper, s.temper); tri();

      gl.bindFramebuffer(gl.FRAMEBUFFER, this.fP.f); gl.viewport(0, 0, this.w, this.h); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT);
      u = this.spark.u; gl.useProgram(this.spark.p); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
      const asp = this.w / this.h;
      gl.uniform1f(u.uT, T); gl.uniform1f(u.uMix, s.mix); gl.uniform1f(u.uAsp, asp); gl.uniform1f(u.uPx, Math.sqrt(this.w * this.h) / 1200 * Math.sqrt(65536 / Math.max(this.count, 16384)) ** .5);
      gl.uniform1i(u.uA, s.a.mode); gl.uniform1i(u.uB, s.b.mode); gl.uniform1f(u.uPA, s.a.q); gl.uniform1f(u.uPB, s.b.q); gl.uniform4fv(u.uOA, s.a.o); gl.uniform4fv(u.uOB, s.b.o);
      gl.uniform2fv(u.uF, s.focus); gl.uniform1f(u.uN, this.count); gl.uniform1f(u.uCalm, this.calm ? .2 : 1);
      gl.uniform3fv(u.uCold, s.cold); gl.uniform3fv(u.uHot, s.hot); gl.uniform1f(u.uAdd, s.add);
      gl.drawArrays(gl.POINTS, 0, this.count); gl.disable(gl.BLEND);

      gl.useProgram(this.blur.p); u = this.blur.u; gl.uniform1i(u.uS, 0); gl.activeTexture(gl.TEXTURE0); gl.viewport(0, 0, this.f1.w, this.f1.h);
      const px = 1 / this.f1.w, py = 1 / this.f1.h;
      const pass = (src, dst, dx, dy) => { gl.bindFramebuffer(gl.FRAMEBUFFER, dst.f); gl.bindTexture(gl.TEXTURE_2D, src.t); gl.uniform2f(u.uD, dx, dy); tri(); };
      pass(this.fP, this.f1, px, 0); pass(this.f1, this.f2, 0, py); pass(this.f2, this.f1, px * 2.6, 0); pass(this.f1, this.f2, 0, py * 2.6);

      gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.viewport(0, 0, this.w, this.h); gl.useProgram(this.comp.p); u = this.comp.u;
      [this.fM, this.fP, this.f2].forEach((f, i) => { gl.activeTexture(gl.TEXTURE0 + i); gl.bindTexture(gl.TEXTURE_2D, f.t); });
      gl.uniform1i(u.uM, 0); gl.uniform1i(u.uP, 1); gl.uniform1i(u.uG, 2); gl.uniform1f(u.uBloom, s.add * 1.25); gl.uniform1f(u.uT, T); gl.uniform1f(u.uVig, s.vig); tri();
    }
  }

  // ---- Front: the transition layer that burns, floods or flashes across the page.
  const FRONT = `#version 300 es
precision highp float; in vec2 v; out vec4 o; uniform float uP,uT,uK; uniform vec3 uC,uRim; uniform vec2 uRes,uO;
${NOISE}
void main(){ float asp=uRes.x/uRes.y; vec2 p=vec2(v.x*asp,v.y); float n=fbm(p*3.2+uT*.15), n2=fbm(p*11.-uT*.4); float f; float w;
  if(uK<.5){ f=length((v-uO)*vec2(asp,1.))/(length(vec2(asp,1.))*1.02)+(n-.5)*.42+(n2-.5)*.10; w=.055; }          // burn, from a point
  else if(uK<1.5){ f=v.y+(n-.5)*.16+.035*sin(v.x*14.+uT*3.)*(1.-uP)+(n2-.5)*.05; w=.13; }                             // quench, from below
  else { o=vec4(uC,1.)*uP; return; }                                                                                  // flash
  float q=uP*(1.+w*2.+.5)-.25-w; float a=smoothstep(q+.004,q-.004,f); float rim=smoothstep(w,0.,abs(f-q)); float in_=smoothstep(q+w*.9,q,f);
  if(uK<.5){ vec3 c=mix(uC,uRim,rim*rim); c=mix(c,vec3(1.,.96,.82),pow(rim,7.)); float ch=smoothstep(q+w*1.7,q,f)*(1.-a); o=vec4(c*a,a)+vec4(.05,.012,0.,1.)*ch*.72*(1.-a); o.rgb+=uRim*pow(rim,2.5)*.75*(1.-a); o.a=max(o.a,0.); }
  else { float st=in_*(.45+.8*n2); vec3 c=mix(uC,vec3(.86,.90,.92),clamp(rim*rim*(.5+.9*n2),0.,1.)); float al=max(a,clamp(st*.9,0.,1.)*(1.-a)); o=vec4(mix(vec3(.93,.95,.96),c,a)*al,al); } }`;

  class Front {
    constructor(canvas) {
      this.c = canvas; const gl = this.gl = canvas.getContext("webgl2", { alpha: true, premultipliedAlpha: true, antialias: false });
      if (!gl) throw new Error("no webgl2"); this.pr = prog(gl, QUAD, FRONT); this.vao = gl.createVertexArray(); this.p = 0;
    }
    draw(kind, p, color, rim, origin, t) {
      const gl = this.gl, w = Math.min(1280, this.c.clientWidth || innerWidth), h = Math.round(w * (this.c.clientHeight || innerHeight) / (this.c.clientWidth || innerWidth));
      if (this.c.width !== w || this.c.height !== h) { this.c.width = w; this.c.height = h; }
      gl.viewport(0, 0, w, h); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT); if (p <= 0) return;
      gl.bindVertexArray(this.vao); gl.useProgram(this.pr.p); const u = this.pr.u;
      gl.uniform1f(u.uP, p); gl.uniform1f(u.uT, t); gl.uniform1f(u.uK, kind); gl.uniform3fv(u.uC, color); gl.uniform3fv(u.uRim, rim); gl.uniform2f(u.uRes, w, h); gl.uniform2fv(u.uO, origin); gl.drawArrays(gl.TRIANGLES, 0, 3);
    }
  }
  window.WHForge = { Forge, Front };
})();
