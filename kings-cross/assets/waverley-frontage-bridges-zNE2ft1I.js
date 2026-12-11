import{$t as e,A as t,At as n,E as r,J as i,Jt as a,K as o,Lr as s,Rr as c,Rt as l,Sr as u,T as d,Tt as f,Xt as p,Y as m,Yt as h,Z as g,b as _,bn as v,bt as y,c as b,dn as x,et as S,fn as C,gr as w,ir as T,j as E,k as D,kr as ee,kt as O,l as k,lt as A,mn as te,mt as j,nr as ne,p as M,pn as N,pr as re,s as ie,ur as P,vr as ae,vt as oe,xr as se,zr as ce,zt as le}from"./station-BJ8XDFcD.js";import{C as ue,J as de,M as fe,S as F,T as pe,W as me,Z as he,_ as ge,a as _e,b as ve,bt as ye,gt as be,h as xe,q as I,u as Se,v as Ce,w as we,x as Te,xt as Ee,y as De}from"./lighting-Dd9QXdZH.js";import{C as Oe,n as ke,t as Ae}from"./furniture-BYkZfhGr.js";import{n as je}from"./light-sources-CGbasLTS.js";import{ct as Me}from"./train-BXOT2HLw.js";import{t as Ne}from"./world-BHj2BNaS.js";var Pe={[be.sodium]:`hps`,[be.warm]:`led-3000`,[be.cool]:`led-4000`};function Fe(e,t,n,r,{spectrum:i=Pe[n.kind],lumens:a=1e4,throwM:o=4*n.height,spreadM:s=1.8*n.height,tags:c=[`road`]}={}){return{id:t,station:e,pos:r,footY:n.y,yaw:n.yaw,spectrum:i,lumens:a,optic:{kind:`road`,throwM:o,spreadM:s,cutoffDeg:n.kind===be.sodium?75:65},cover:`open`,tags:c}}function Ie(e,t,n,r,i,a,o,s,c,l){return{id:`${e}/${t}/${n}`,station:e,pos:r,footY:i,yaw:0,spectrum:a,lumens:o,optic:{kind:`downlight`,halfAngleDeg:s,softDeg:10,radiusM:c},cover:l,tags:[t]}}function Le(e,t,n,r=[]){let i=[],a=e===`shed`?25:e===`concourse`?16:10;for(let o=0;o<t.length;o+=3){let s=[t[o],t[o+1],t[o+2]];i.push(Ie(`kx`,e,o/3,s,n,e===`platform`?`led-4000`:`led-3000`,e===`shed`?8e3:e===`platform`?4e3:3e3,e===`shed`?70:60,r[o/3]??a,e===`platform`?`open`:`under-roof`))}return i}function Re(e,t){let n=e/t,r=(1-e-t)/t,i=Math.max(0,3.2406*n-1.5372-.4986*r),a=Math.max(0,-.9689*n+1.8758+.0415*r),o=Math.max(0,.0557*n-.204+1.057*r),s=Math.max(i,a,o);return[i/s,a/s,o/s]}var ze={lps:{linearRgb:Re(.569,.43),legacy:{halo:16750908,pool:16748854,referenceLux:4.11}},hps:{linearRgb:Re(.527,.413),legacy:{halo:16754762,pool:16759924,referenceLux:4.11}},"led-2700":{linearRgb:Re(.459,.411)},"led-3000":{linearRgb:Re(.437,.404),legacy:{halo:16767136,pool:16767400,referenceLux:3.48}},"led-4000":{linearRgb:Re(.381,.377),legacy:{halo:13624575,pool:15133941,referenceLux:1.58}},"led-5000":{linearRgb:Re(.345,.352)},tungsten:{linearRgb:Re(.448,.408)}},Be=Math.PI/180;function Ve(e){let t=e.kind===`downlight`?e.halfAngleDeg:e.cutoffDeg,n=e.kind===`downlight`?e.softDeg:10;return[Math.cos(Math.max(0,t-n)*Be),Math.cos(t*Be)]}function He(e){let[t,n]=Ve(e);return Math.PI*(2-t-n)}function Ue(e,t,n){let[r,i]=Ve(t),a=Math.max(0,Math.min(1,(n-i)/(r-i)));return e/He(t)*a*a*(3-2*a)}var We={lumens:16e3,optic:{kind:`road`,throwM:40,spreadM:18,cutoffDeg:75},albedo:.078,distanceM:Math.hypot(4,10.15),incidence:10.15/Math.hypot(4,10.15),angularWeight:1/(1+1.5*(4/10.15-.38)**2),linearRadiance:.0744696192600504},Ge=We,Ke=Ge.lumens/He(Ge.optic)*Ge.angularWeight*Ge.incidence/Ge.distanceM**2,qe=Ge.linearRadiance/(Ge.albedo*Ke/Math.PI);function Je(e,t){return qe*t*e/Math.PI}function Ye(e){let{halo:t,pool:n,referenceLux:r}=ze[e].legacy;return{halo:t,pool:n,strength:Math.round(100*Je(r,1))/100}}var Xe=Math.PI/180,Ze=180/Math.PI,Qe=(e,t)=>(e%t+t)%t,$e=51.532,et=-.1233,tt=e=>e/864e5+2440587.5;function nt(e){if(e>85)return 0;let t=Math.tan(e*Xe),n;return n=e>5?58.1/t-.07/t**3+86e-6/t**5:e>-.575?1735+e*(-518.2+e*(103.4+e*(-12.79+e*.711))):-20.772/t,n/3600}function rt(e,t=$e,n=et){let r=(tt(e)-2451545)/36525,i=Qe(280.46646+r*(36000.76983+r*3032e-7),360),a=357.52911+r*(35999.05029-1537e-7*r),o=.016708634-r*(42037e-9+1.267e-7*r),s=a*Xe,c=Math.sin(s)*(1.914602-r*(.004817+14e-6*r))+Math.sin(2*s)*(.019993-101e-6*r)+Math.sin(3*s)*289e-6,l=(125.04-1934.136*r)*Xe,u=(i+c-.00569-.00478*Math.sin(l))*Xe,d=(23+(26+(21.448-r*(46.815+r*(59e-5-r*.001813)))/60)/60+.00256*Math.cos(l))*Xe,f=Math.asin(Math.sin(d)*Math.sin(u)),p=Math.tan(d/2)**2,m=i*Xe,h=4*Ze*(p*Math.sin(2*m)-2*o*Math.sin(s)+4*o*p*Math.sin(s)*Math.cos(2*m)-.5*p*p*Math.sin(4*m)-1.25*o*o*Math.sin(2*s)),g=(Qe(Qe(e/6e4,1440)+h+4*n,1440)/4-180)*Xe,_=t*Xe,v=Math.sin(_)*Math.sin(f)+Math.cos(_)*Math.cos(f)*Math.cos(g),y=Math.asin(Math.max(-1,Math.min(1,v)))*Ze,b=Qe(Math.atan2(Math.sin(g),Math.cos(g)*Math.sin(_)-Math.tan(f)*Math.cos(_))*Ze+180,360);return{elevationDeg:y,apparentElevationDeg:y+nt(y),azimuthDeg:b,declinationDeg:f*Ze,equationOfTimeMin:h,hourAngleDeg:g*Ze}}function it(e,t){let n=e*Xe,r=t*Xe;return[Math.sin(r)*Math.cos(n),Math.sin(n),-Math.cos(r)*Math.cos(n)]}var at=e=>Math.min(1,Math.max(0,e)),L=(e,t,n)=>{let r=at((n-e)/(t-e));return r*r*(3-2*r)},ot=(e,t,n)=>e+(t-e)*n,st=e=>[(e>>16&255)/255,(e>>8&255)/255,(e&255)/255],ct=(e,t,n)=>[ot(e[0],t[0],n),ot(e[1],t[1],n),ot(e[2],t[2],n)],lt=(e,t)=>[e[0]*t,e[1]*t,e[2]*t],ut=e=>.2126*e[0]+.7152*e[1]+.0722*e[2],dt=(e,t)=>{let n=ut(e);return ct(e,[n,n,n],t)},ft=[{e:-18,zenith:330262,horizon:988708,sun:16734768,sunK:0,hemiSky:3821444,hemiGround:790292,hemiK:.625,fillK:.24,fillTint:7375048},{e:-12,zenith:528415,horizon:1581882,sun:16734768,sunK:0,hemiSky:4216719,hemiGround:1053723,hemiK:.65,fillK:.27,fillTint:7375048},{e:-8,zenith:858160,horizon:3491422,sun:16734768,sunK:0,hemiSky:5071514,hemiGround:1580068,hemiK:.69,fillK:.35,fillTint:8427216},{e:-4,zenith:1780818,horizon:6971256,sun:16738874,sunK:0,hemiSky:7241390,hemiGround:2369327,hemiK:.75,fillK:.56,fillTint:12626080},{e:-1,zenith:2835058,horizon:12618348,sun:16742976,sunK:.07,hemiSky:9477574,hemiGround:3027515,hemiK:.93,fillK:.77,fillTint:16763034},{e:2,zenith:3562132,horizon:15250826,sun:16751186,sunK:.215,hemiSky:10925792,hemiGround:3422274,hemiK:1.05,fillK:.96,fillTint:16766376},{e:6,zenith:4155816,horizon:13815240,sun:16758904,sunK:.36,hemiSky:11847408,hemiGround:3685446,hemiK:1.12,fillK:1.14,fillTint:16769212},{e:12,zenith:4617396,horizon:12373474,sun:16767400,sunK:.8,hemiSky:12439802,hemiGround:6446423,hemiK:1.08,fillK:1.1,fillTint:16773336},{e:25,zenith:4618428,horizon:12373990,sun:16771266,sunK:1,hemiSky:12900095,hemiGround:7235680,hemiK:1,fillK:1,fillTint:16773336},{e:45,zenith:4618432,horizon:11849192,sun:16774368,sunK:1.08,hemiSky:12900095,hemiGround:7235680,hemiK:1.02,fillK:1,fillTint:16773336}].map(e=>({e:e.e,zenith:st(e.zenith),horizon:st(e.horizon),sun:st(e.sun),sunK:e.sunK,hemiSky:st(e.hemiSky),hemiGround:st(e.hemiGround),hemiK:e.hemiK,fillK:e.fillK,fillTint:st(e.fillTint)}));function pt(e){let t=ft[0],n=ft[ft.length-1];if(e<=t.e)return t;if(e>=n.e)return n;let r=0;for(;e>ft[r+1].e;)r++;let i=ft[r],a=ft[r+1],o=(e-i.e)/(a.e-i.e);return{zenith:ct(i.zenith,a.zenith,o),horizon:ct(i.horizon,a.horizon,o),sun:ct(i.sun,a.sun,o),sunK:ot(i.sunK,a.sunK,o),hemiSky:ct(i.hemiSky,a.hemiSky,o),hemiGround:ct(i.hemiGround,a.hemiGround,o),hemiK:ot(i.hemiK,a.hemiK,o),fillK:ot(i.fillK,a.fillK,o),fillTint:ct(i.fillTint,a.fillTint,o)}}function mt(e){return e<1e4?at(1-(Math.log(Math.max(e,1))-Math.log(200))/(Math.log(1e4)-Math.log(200))):0}var ht={near:100,far:2600},gt={near:450,far:2800};function _t(e,t=0,n=gt.far,r=ht.far){let i=1+Math.max(0,t)/250,a=Math.min(n,12500*i);if(!(e<1e4)){let t=Number.isNaN(e)?1:L(1e4,2e4,e);return{near:ot(gt.near,ht.near,t),far:ot(a,r,t)}}let o=e*i,s=Math.min(a,Math.max(60,1.25*o));return{near:Math.min(gt.near,.2*s),far:s}}function vt(e,t){let n=Math.imul(e,374761393)+Math.imul(t,668265263);return n=Math.imul(n^n>>>13,1274126177),((n^n>>>16)>>>0)/4294967295}function yt(e,t){let n=Math.floor(e),r=Math.floor(t),i=e-n,a=t-r,o=i*i*(3-2*i),s=a*a*(3-2*a);return ot(ot(vt(n,r),vt(n+1,r),o),ot(vt(n,r+1),vt(n+1,r+1),o),s)}function bt(e,t,n){let r=1/(Math.max(t,0)+.35),i=e*r*2.4,a=n*r*2.4;return .55*yt(i+17.3,a+4.1)+.3*yt(2*i+3.7,2*a+91.9)+.15*yt(4*i+55.5,4*a+12.2)}var xt=e=>1-L(-6,2,e);function St(e){let t=Math.round(Math.abs(e)),n=e>=0?`day`:e>=-6?`civil twilight`:e>=-12?`nautical twilight`:`night`;return e>=0?`sun ${t}° up (${n})`:`sun ${t}° below the horizon (${n})`}var Ct=2.3,wt=1.25,Tt=.9,Et=.35,Dt=.12,Ot=.55,kt=.06,At=.9,jt={zenith:1.05,horizon:.2},Mt=it(42,215),Nt=st(8361416);function Pt(e,t,n,r){let i=at(n.cloud),a=at(n.rain),o=at(n.snow),s=mt(n.visibilityM),c=pt(e),l=L(-6,8,e),u=(1-.88*i)*(1-.15*a)*(1-.55*s),d=r.sun.intensity*c.sunK*u,f=dt(c.sun,.35*i),p=Ot*L(-5,-10,e)*(1-.7*i)*(1-.3*s),m=dt(c.hemiSky,.55*i+.2*s),h=ct(c.hemiGround,[.74,.76,.8],.7*o*l),g=r.hemisphere.intensity*c.hemiK*(1-.08*i)*(1-.1*a)*(1-.12*s)*(1+.08*o),_=l*(1-L(0,.5,a)),v=ct(c.zenith,lt(dt(c.zenith,At),.82+jt.zenith*_),.9*i),y=ct(c.horizon,lt(dt(c.horizon,At),.96+jt.horizon*_),.85*i),b=1-.14*a;v=lt(v,b),y=lt(y,b);let x=(1-i)*(1-s),S=ct([y[0]*(1-kt*x),y[1],Math.min(1,y[2]*(1+kt*x))],lt(dt(y,1),1.06),.5*s);v=ct(v,lt(S,.88),.85*s),y=ct(y,S,.9*s);let C=at(.35*i+.45*a+.55*s)*l,w=Math.max(xt(e),.55*C),T=.6*L(-5,0,e)*(1-L(8,30,e))*(1-i)*(1-s);return{daylight:at((Dt+.88*l)*(1-.35*i)*(1-.2*s)),lampLevel:w,stars:L(-8,-16,e)*(1-at(1.4*i))*(1-s)*(1-a),sun:{direction:it(e,t),colour:f,intensity:d},moon:{direction:Mt,colour:Nt,intensity:p},hemisphere:{sky:m,ground:h,intensity:g},fills:r.fills.map(e=>({colour:ct(st(e.colour),c.fillTint,.8),intensity:e.intensity*c.fillK*(1-.3*i)*(1-.3*s)})),dome:{zenith:v,horizon:y},glow:{colour:ct(c.sun,[1,.9,.7],.25),strength:T},fog:S,fogAmount:s,exposure:ot(Ct,wt,l)*(1+(Tt+Et*_)*i*l)}}var Ft=1.8,It=1.5,Lt=.5,Rt=.6;function zt(e,n){let r=D(e),i=[];for(let e of ie){let a=r.get(e);if(!a)continue;let o=0,s=0,c=0;for(let e=12;e<n.length;e+=6){let r=t(n,a.pts,e);r&&(o+=r[0],s+=r[1],c++)}c>0&&i.push([o/c,s/c])}i.sort((e,t)=>e[0]-t[0]);let a=[];for(let e of i){let t=a[a.length-1];t&&e[0]-t[t.length-1][1]<1?t.push(e):a.push([e])}return a.map(e=>({centre:(e[0][0]+e[e.length-1][1])/2,platforms:e.map(([e,t])=>(e+t)/2)}))}function Bt({lamps:e,layout:t,data:n,canopy:r,footprint:i}){let a=[];for(let t of e)a.push(t.x,Oe+Ae.lampHeight-.14,t.z);let o=[],s=[],c=b/2,l=e=>e>0&&e<t.spine+c*2,u=[t.spine,t.spine+2*c],f=[];for(let e of zt(n,t)){let t=u.find(t=>Math.abs(e.centre-t)<It);if(t===void 0){f.push({line:[e.centre],aisle:!1});continue}let n=e.platforms.filter(l),r=e.platforms.filter(e=>!l(e));for(let r of n.length?n:[t+Math.sign(e.centre-t||-1)*It])f.push({line:[r],aisle:!1});r.length&&f.push({line:r.map(e=>Math.max(e,t+It)),aisle:!0})}for(let{line:e,aisle:n}of f){let r=[],i=0;for(let a=6.1;a<t.length-6;a+=12.2,i++){let o=e[i%e.length];if(n?!(o<t.width):!l(o))continue;let s=o-(o<t.spine?t.spine-c:t.spine+c),[u,f]=d(t,o,a);r.push([u,n?t.springing-.3-Lt:t.springing+Math.sqrt(c*c-s*s)-Ft,f])}r.forEach(([e,t,n],i)=>{let a=Math.min(...r.filter((e,t)=>t!==i).map(([t,,r])=>Math.hypot(t-e,r-n)));o.push(e,t,n),s.push(Math.min(10,Rt*a))})}let p=[];for(let e of[.3,.55,.8]){let n=r.radius*e,a=Math.max(6,Math.round(2*Math.PI*n/14));for(let e=0;e<a;e++){let o=2*Math.PI*e/a,s=[r.centre[0]+n*Math.cos(o),r.centre[1]+n*Math.sin(o)];!_(s,i)||E(t,s).u>-1||p.push(s[0],M(r,n)-1.2,s[1])}}return{platform:a,shed:o,shedReach:s,concourse:p}}var Vt;function Ht(){if(Vt!==void 0)return Vt;if(Vt=null,typeof document<`u`){let e=document.createElement(`canvas`);e.width=e.height=64;let t=e.getContext(`2d`);if(t){let n=t.createRadialGradient(32,32,0,32,32,32);n.addColorStop(0,`rgba(255,255,255,1)`),n.addColorStop(.18,`rgba(255,255,255,0.7)`),n.addColorStop(.5,`rgba(255,255,255,0.18)`),n.addColorStop(1,`rgba(255,255,255,0)`),t.fillStyle=n,t.fillRect(0,0,64,64),Vt=new g(e),Vt.colorSpace=P}}return Vt}function Ut(e){let t=new f;t.name=`night-lights`;let n=[],r=(e,r,i,a,o)=>{if(r.length===0)return;let s=new m;s.setAttribute(`position`,new oe(r,3));let c=new N({color:i,size:a,sizeAttenuation:!0,map:Ht(),transparent:!0,opacity:0,blending:2,depthWrite:!1}),l=new C(s,c);l.name=e,l.visible=!1,l.frustumCulled=!1,l.renderOrder=5,t.add(l),n.push({points:l,material:c,strength:o})},i=0,a=[];return r(`lights-platform`,e.platform,16767392,7,.95),r(`lights-shed`,e.shed,16769712,13,.55),r(`lights-concourse`,e.concourse,16770748,11,.6),{group:t,setLevel(e){i=Math.min(1,Math.max(0,e));for(let e of n)e.material.opacity=i*e.strength,e.points.visible=i>.01;for(let e of a)e.setLevel(i)},attach(e){return a.push(e),e.setLevel(i),()=>{let t=a.indexOf(e);t>=0&&a.splice(t,1)}},counts:()=>({platform:e.platform.length/3,shed:e.shed.length/3,concourse:e.concourse.length/3}),dispose(){for(let e of n)e.points.geometry.dispose(),e.material.dispose();a.length=0}}}var Wt=[1.06,1.1,1.2],Gt=[1.18,1.1,.96],Kt=.02;function qt(){let e=new Map,t=new Map,n=new Map,r=0,i=()=>{for(let e of[...t.values(),...n.values()])e.color.setRGB(...e.userData.glowNeutral?Gt:Wt).multiplyScalar(r*(e.userData.glowScale??1));for(let t of e.values())t.visible=r>.01},a=(e,r=1,i=!1)=>{let a=`${e?.uuid??`none`}:${r}:${i}`,o=r===1&&!i,s=o?t.get(e):n.get(a);return s||(s=new p({map:e,transparent:!0,blending:2,depthWrite:!1,fog:!1,toneMapped:!1,polygonOffset:!0,polygonOffsetFactor:-2,polygonOffsetUnits:-2}),s.userData.glowScale=r,s.userData.glowNeutral=i,o?t.set(e,s):n.set(a,s)),s};return{setLevel(e){r=Math.max(0,Math.min(1,e)),i()},scan(t){t.updateMatrixWorld(!0);let n=new c,r=new c,o=[];t.traverse(t=>{for(let i of t.userData.clockDials??[])t.localToWorld(n.set(...i.centre)),t.traverse(t=>{let i=t;i.isMesh&&i.material.isMeshLambertMaterial&&i.geometry.type===`CircleGeometry`&&!e.has(i)&&!o.includes(i)&&i.getWorldPosition(r).distanceTo(n)<=.05&&o.push(i)})});for(let t of o){let n=t.material,r=new h(t.geometry,a(n.userData.glowMap??n.map,n.userData.glowScale??1,n.userData.glowNeutral===!0));r.name=`clock-dial-glow`,r.position.copy(t.position),r.quaternion.copy(t.quaternion),r.scale.copy(t.scale),r.translateZ(Kt),r.renderOrder=6,t.parent?.add(r),e.set(t,r)}return i(),o.length},count:()=>e.size,dispose(){for(let t of e.values())t.removeFromParent();for(let e of[...t.values(),...n.values()])e.dispose();e.clear(),t.clear(),n.clear()}}}var Jt=.05;function Yt(e){let t=(Jt/4).toFixed(5);return`smoothstep( -${t}, ${t}, ${e} - 0.5 )`}function Xt(e,t,n=.5){let r=e.flat();if(!r.length)return;let[i,a,o,s]=t??[Math.min(...r.map(e=>e[0])),Math.min(...r.map(e=>e[1])),Math.max(...r.map(e=>e[0])),Math.max(...r.map(e=>e[1]))],c=Math.floor(i)-1,l=Math.floor(a)-1,u=Math.ceil((o-c+1)/n),d=Math.ceil((s-l+1)/n),f=(e,t,r)=>[Math.max(0,Math.floor((Math.min(...e)-r-c)/n)),Math.min(u-1,Math.ceil((Math.max(...e)+r-c)/n)),Math.max(0,Math.floor((Math.min(...t)-r-l)/n)),Math.min(d-1,Math.ceil((Math.max(...t)+r-l)/n))],p=new Uint8Array(u*d);for(let t of e){if(t.length<3)continue;let[e,r,i,a]=f(t.map(e=>e[0]),t.map(e=>e[1]),0);for(let o=i;o<=a;o++)for(let i=e;i<=r;i++)!p[o*u+i]&&_([c+(i+.5)*n,l+(o+.5)*n],t)&&(p[o*u+i]=1)}let m=new Float32Array(u*d).fill(2);for(let[t,r]of Zt(e)){let[e,i,a,o]=f([t[0],r[0]],[t[1],r[1]],2),s=r[0]-t[0],d=r[1]-t[1],p=s*s+d*d;for(let r=a;r<=o;r++)for(let a=e;a<=i;a++){let e=c+(a+.5)*n,i=l+(r+.5)*n,o=p>0?Math.max(0,Math.min(1,((e-t[0])*s+(i-t[1])*d)/p)):0,f=Math.hypot(e-t[0]-o*s,i-t[1]-o*d),h=r*u+a;f<m[h]&&(m[h]=f)}}let h=m.map((e,t)=>p[t]?e:-e),g=Uint8Array.from(h,e=>Math.round(127.5+127.5*Math.max(-1,Math.min(1,e/2)))),v=new A(g,u,d,ne);return v.unpackAlignment=1,v.minFilter=v.magFilter=le,v.needsUpdate=!0,{map:v,rect:new ce(c,l,1/(u*n),1/(d*n))}}function Zt(e){let t=[],n=.05;return e.forEach((r,i)=>{if(r.length<3)return;let a=r.reduce((e,t,n)=>{let i=r[(n+1)%r.length];return e+t[0]*i[1]-i[0]*t[1]},0)>0,o=e.filter((e,t)=>t!==i&&e.length>=3).map(e=>({o:e,box:[Math.min(...e.map(e=>e[0])),Math.min(...e.map(e=>e[1])),Math.max(...e.map(e=>e[0])),Math.max(...e.map(e=>e[1]))]}));for(let e=0;e<r.length;e++){let i=r[e],s=r[(e+1)%r.length],c=Math.hypot(s[0]-i[0],s[1]-i[1]);if(c===0)continue;let l=(s[0]-i[0])/c,u=(s[1]-i[1])/c,d=a?u:-u,f=a?-l:l,p=Math.max(1,Math.ceil(c/.1)),m=-1;for(let e=0;e<=p;e++){let r=!1;if(e<p){let t=(e+.5)*c/p,a=[i[0]+l*t+d*n,i[1]+u*t+f*n];r=!o.some(({o:e,box:t})=>a[0]>=t[0]&&a[1]>=t[1]&&a[0]<=t[2]&&a[1]<=t[3]&&_(a,e))}r&&m<0&&(m=e),!r&&m>=0&&(t.push([[i[0]+l*m*c/p,i[1]+u*m*c/p],[i[0]+l*e*c/p,i[1]+u*e*c/p]]),m=-1)}}}),t}var Qt=`uniform sampler2D uLampSurface;
uniform vec4 uLampSurfaceRect;
vec2 lampReceiver(vec2 p) {
  vec2 uv = (p-uLampSurfaceRect.xy)*uLampSurfaceRect.zw;
  vec4 texel = texture2D(uLampSurface,uv);
  float inside = step(0.0,uv.x)*step(uv.x,1.0)*step(0.0,uv.y)*step(uv.y,1.0);
  return vec2((texel.r*65280.0+texel.g*255.0)/128.0-128.0,texel.b*inside);
}`,$t=`
vec3 mirrorHead = lampHead - 2.0 * dot( lampHead - lampBase, lampNormal ) * lampNormal;
vec3 mirrorRay = mirrorHead - cameraPosition;
float mirrorT = dot( lampBase - cameraPosition, lampNormal ) / min( -0.001, dot( mirrorRay, lampNormal ) );
reflectionCentre = cameraPosition + clamp( mirrorT, 0.0, 1.0 ) * mirrorRay;
float reflectionValid = ( dot( cameraPosition - lampBase, lampNormal ) > 0.0 && mirrorT > 0.0 && mirrorT < 1.0 ) ? 1.0 : 0.0;`;function en(e,t,n){let{map:r,rect:i}=e,{width:a,height:o,data:s}=r.image;if(!s)return[0,0];let c=(t-i.x)*i.z,l=(n-i.y)*i.w;if(c<0||c>1||l<0||l>1)return[0,0];let u=c*a-.5,d=l*o-.5,f=Math.floor(u),p=Math.floor(d),m=u-f,h=d-p,g=0,_=0;for(let[e,t]of[[0,1-m],[1,m]])for(let[n,r]of[[0,1-h],[1,h]]){let i=(Math.max(0,Math.min(o-1,p+n))*a+Math.max(0,Math.min(a-1,f+e)))*4,c=t*r;g+=((Number(s[i])*256+Number(s[i+1]))/128-128)*c,_+=Number(s[i+2])/255*c}return[g,_]}function tn(e,t,n,r,i=!1){let a=n.filter(e=>Math.hypot(e.x,e.z)<650);if(!a.length)return;let o=Math.floor(Math.min(...a.map(e=>e.x)))-16,s=Math.floor(Math.min(...a.map(e=>e.z)))-16,l=Math.ceil(Math.max(...a.map(e=>e.x)))+16,u=Math.ceil(Math.max(...a.map(e=>e.z)))+16,d=.5;for(;Math.ceil((l-o)/d)*Math.ceil((u-s)/d)>2e6;)d+=.25;let f=Math.ceil((l-o)/d),p=Math.ceil((u-s)/d),m=new Float32Array(f*p).fill(-1/0),h=i?new Uint8Array(f*p):void 0,g=new c,_=new c,y=new c;e.updateMatrixWorld(!0),e.traverse(e=>{let n=e;if(!n.isMesh||!t.has(n.name))return;let a=n.geometry.getAttribute(`position`),c=n.geometry.index;for(let e=0;e<(c?.count??a.count);e+=3){g.fromBufferAttribute(a,c?.getX(e)??e).applyMatrix4(n.matrixWorld),_.fromBufferAttribute(a,c?.getX(e+1)??e+1).applyMatrix4(n.matrixWorld),y.fromBufferAttribute(a,c?.getX(e+2)??e+2).applyMatrix4(n.matrixWorld);let t=(_.x-g.x)*(y.z-g.z)-(y.x-g.x)*(_.z-g.z);if(t>=-1e-8)continue;let l=((_.y-g.y)*(y.z-g.z)-(y.y-g.y)*(_.z-g.z))/t,u=((_.x-g.x)*(y.y-g.y)-(y.x-g.x)*(_.y-g.y))/t,v=Math.max(0,Math.ceil((Math.min(g.z,_.z,y.z)-s)/d-.5)),b=Math.min(p-1,Math.floor((Math.max(g.z,_.z,y.z)-s)/d-.5));for(let e=v;e<=b;e++){let t=s+(e+.5)*d,a=1/0,c=-1/0;for(let[e,n]of[[g,_],[_,y],[y,g]]){if(e.z===n.z||t<Math.min(e.z,n.z)||t>Math.max(e.z,n.z))continue;let r=e.x+(t-e.z)/(n.z-e.z)*(n.x-e.x);a=Math.min(a,r),c=Math.max(c,r)}let p=Math.max(0,Math.ceil((a-o)/d-.5-1e-9)),v=Math.min(f-1,Math.floor((c-o)/d-.5+1e-9));for(let a=p;a<=v;a++){let s=o+(a+.5)*d,c=!r||r(n.name,s,t);if(!c&&!i)continue;let p=g.y+l*(s-g.x)+u*(t-g.z),_=e*f+a;h&&p>m[_]&&(h[_]=c?255:0),m[_]=Math.max(m[_],p)}}}});let b=new Uint8Array(f*p*4),x=(e,t)=>{let n=Math.max(0,Math.min(65535,Math.round((t+128)*128)));b[e*4]=n>>8,b[e*4+1]=n&255,b[e*4+3]=255};for(let e=0;e<m.length;e++)Number.isFinite(m[e])&&(x(e,m[e]),b[e*4+2]=h?.[e]??255);for(let e=0;e<p;e++)for(let t=0;t<f;t++){let n=e*f+t;if(Number.isFinite(m[n]))continue;let r=0,i=0;for(let n=-1;n<=1;n++)for(let a=-1;a<=1;a++){let o=t+a,s=e+n;if(o<0||o>=f||s<0||s>=p)continue;let c=m[s*f+o];Number.isFinite(c)&&(r+=c,i++)}i&&x(n,r/i)}let S=new A(b,f,p,v);return S.minFilter=S.magFilter=le,S.needsUpdate=!0,{map:S,rect:new ce(o,s,1/(f*d),1/(p*d)),dispose(){S.dispose()}}}var nn={sigma:1.2,spill:.18,max:1.2,gain:.85,tint:16770756,moon:.2,decal:0,cell:.5,edge:1,far:{from:20,to:50,spill:.55}},rn={flank:.6,from:.35,to:1};function an(e,t,n){let r=1/(2*nn.sigma*nn.sigma),i=(4*nn.sigma)**2,a=0;for(let o=0;o<e.length;o+=3){let s=t-e[o],c=n-e[o+2],l=s*s+c*c;l<i&&(a+=Math.exp(-l*r))}return Math.min(nn.max,a)}function on(e,t,n){let{u:r,v:i}=E(e,[t,n]);return L(0,nn.edge,Math.min(r,e.width-r,i,e.length-i))}function sn(e,t,n){let{u:i}=E(e,[t,n]),a=k,[o,s]=r(e);if(i<e.spine-32.004000000000005||i>e.spine+32.004000000000005)return 1;let c=Math.min(Math.abs(i-o),Math.abs(i-s))/a;return 1-L(rn.from,rn.to,c)}function cn(e,t){let n=Math.cos(e.heading),r=Math.sin(e.heading),i=nn.cell,a=[[0,0],[e.width,0],[0,e.length],[e.width,e.length]].map(([t,i])=>[e.origin[0]+t*n+i*r,e.origin[1]+t*r-i*n]),o=Math.floor(Math.min(...a.map(e=>e[0])))-1,s=Math.floor(Math.min(...a.map(e=>e[1])))-1,c=Math.ceil((Math.max(...a.map(e=>e[0]))+1-o)/i),l=Math.ceil((Math.max(...a.map(e=>e[1]))+1-s)/i),u=new Uint8Array(c*l*4);for(let n=0;n<l;n++)for(let r=0;r<c;r++){let a=o+(r+.5)*i,l=s+(n+.5)*i,d=(n*c+r)*4,f=on(e,a,l);f<=0?u[d+2]=255:(u[d]=Math.round(255*an(t,a,l)/nn.max),u[d+1]=Math.round(255*f),u[d+2]=Math.round(255*sn(e,a,l)),u[d+3]=255)}let d=new A(u,c,l);return d.minFilter=d.magFilter=le,d.needsUpdate=!0,{map:d,rect:new ce(o,s,1/(c*i),1/(l*i))}}var ln=e=>e.toFixed(4);function un(){let e=new S(nn.tint);return`
// kx-shed-floor-begin
{
  vec3 shedFloorW = cameraPosition - vViewPosition * mat3( viewMatrix );
  vec2 shedFloorUv = ( shedFloorW.xz - uShedFloorRect.xy ) * uShedFloorRect.zw;
  if ( shedFloorUv.x >= 0.0 && shedFloorUv.y >= 0.0 && shedFloorUv.x <= 1.0 && shedFloorUv.y <= 1.0 ) {
    vec4 shedFloorT = texture2D( uShedFloorMap, shedFloorUv );
    float shedFloorDayK = ( 1.0 + ( ${ln(rn.flank)} + ${ln(1-rn.flank)} * shedFloorT.b - 1.0 ) * shedFloorT.g * uShedFloorDay );
    reflectedLight.directDiffuse *= shedFloorDayK;
    reflectedLight.indirectDiffuse *= shedFloorDayK;
    float shedFloorNight = shedFloorT.g * uShedFloorNight;
    reflectedLight.directDiffuse *= 1.0 - ${ln(1-nn.moon)} * shedFloorNight;
    reflectedLight.indirectDiffuse *= 1.0 - ${ln(1-nn.moon)} * shedFloorNight;
    totalEmissiveRadiance += vec3( ${ln(e.r)}, ${ln(e.g)}, ${ln(e.b)} ) * ( ( ${ln(nn.max)} * shedFloorT.r + ${ln(nn.spill)} * mix( 1.0, ${ln(nn.far.spill)}, smoothstep( ${ln(nn.far.from)}, ${ln(nn.far.to)}, length( vViewPosition ) ) ) ) * ${ln(nn.gain)} * shedFloorNight ) * diffuseColor.rgb;
  }
}
// kx-shed-floor-end`}function dn(e,t){for(let n of e){let e=n.onBeforeCompile.bind(n),r=n.customProgramCacheKey();n.onBeforeCompile=(n,r)=>{e(n,r),Object.assign(n.uniforms,{uShedFloorMap:{value:t.map},uShedFloorRect:{value:t.rect},uShedFloorNight:he,uShedFloorDay:Se.uCrownBelow}),n.fragmentShader=n.fragmentShader.replace(`#include <common>`,`#include <common>
uniform sampler2D uShedFloorMap;
uniform vec4 uShedFloorRect;
uniform float uShedFloorNight;
uniform float uShedFloorDay;`).replace(`#include <lights_fragment_end>`,`#include <lights_fragment_end>${un()}`)},n.customProgramCacheKey=()=>`${r}+kx-shed-floor`}}function fn(e,t){if(!t.length)return;let n=.375,r=(e,r)=>Math.ceil(Math.max(...t.map(t=>r*t[e]+1.12*t.reach))/n)*n+n,i=-r(`x`,-1),a=-r(`z`,-1),o=Math.round((r(`x`,1)-i)/n),s=Math.round((r(`z`,1)-a)/n),c=new Float32Array(o*s*4);for(let e of t){let t=new S(_r[e.kind].pool),r=Math.cos(e.yaw),l=Math.sin(e.yaw),u=e.x*.73+e.z*.43;for(let d=0;d<s;d++)for(let s=0;s<o;s++){let f=i+(s+.5)*n-e.x,p=a+(d+.5)*n-e.z;if(Math.abs(f)>1.12*e.reach||Math.abs(p)>1.12*e.reach)continue;let m=(f*r-p*l)/e.reach,h=(f*l+p*r)/e.width,g=Math.hypot(m+.1*Math.sin(3.8*h+u),h+.12*Math.cos(4.2*m-u));if(g>=1)continue;let _=.95+.05*Math.sin(2.7*f+1.4*p+u)*Math.sin(1.9*p-1.6*f),v=Math.exp(-3.75*g*g)*(1-L(.72,1,g))*_,y=(d*o+s)*4;c[y]+=v*t.r,c[y+1]+=v*t.g,c[y+2]+=v*t.b}}let l=Uint8Array.from(c,e=>Math.round(255*Math.min(1,e))),u=new A(l,o,s);u.minFilter=u.magFilter=le,u.needsUpdate=!0;let d=new ce(i,a,1/(o*n),1/(s*n)),f=t.map(e=>new ce(e.x,e.y,e.z,e.height)),p=t.map(e=>new S(_r[e.kind].halo)),m=e.onBeforeCompile,h=e.customProgramCacheKey();return e.onBeforeCompile=(n,r)=>{m.call(e,n,r),Object.assign(n.uniforms,F,{uOpenPlatformMap:{value:u},uOpenPlatformRect:{value:d},uOpenPlatformHeads:{value:f},uOpenPlatformStreakColors:{value:p},uOpenPlatformNight:he,uOpenPlatformWet:er.wet,uOpenPlatformFog:er.fog,uOpenPlatformSnow:er.snowCover});let i=n.fragmentShader.includes(`float coverGroundAt`)?``:ge;n.fragmentShader=n.fragmentShader.replace(`#include <common>`,`#include <common>
uniform sampler2D uOpenPlatformMap;
uniform vec4 uOpenPlatformRect;
uniform float uOpenPlatformNight, uOpenPlatformWet, uOpenPlatformFog, uOpenPlatformSnow;
uniform vec4 uOpenPlatformHeads[${f.length}];
uniform vec3 uOpenPlatformStreakColors[${f.length}];
${i}
// open-platform-reflection-functions-begin
float platformWetStreak(vec3 world, vec4 fixture) {
  vec3 lampBase = fixture.xyz;
  vec2 delta = world.xz - lampBase.xz;
  if (dot(delta,delta) > 576.0) return 0.0;
  vec3 lampNormal = vec3(0.0,1.0,0.0);
  vec3 lampHead = lampBase + fixture.w * lampNormal;
  vec3 reflectionCentre;
  ${$t}
  vec2 mirrorRun = reflectionCentre.xz - lampBase.xz;
  float run = length(mirrorRun);
  if (reflectionValid < 0.5 || run < 0.01) return 0.0;
  vec2 axis = mirrorRun / run;
  float along = dot(delta,axis);
  float end = min(22.0,run+2.5);
  if (along < -1.5 || along > end) return 0.0;
  float across = dot(delta,vec2(axis.y,-axis.x));
  float seed = dot(lampBase.xz,vec2(0.37,0.73));
  float width = mix(0.65,0.35,smoothstep(0.0,end,along));
  float crossfall = (across-0.12*sin(0.85*along+seed))/width;
  float segments = 0.65 + 0.35*sin(1.5*along+seed)*sin(0.53*along-seed);
  return smoothstep(-1.5,2.0,along) * (1.0-smoothstep(0.45*end,end,along))
    * exp(-crossfall*crossfall) * segments * (1.0-smoothstep(135.0,245.0,length(cameraPosition-lampBase)));
}
// open-platform-reflection-functions-end`).replace(`#include <lights_fragment_end>`,`#include <lights_fragment_end>
// open-platform-paving-begin
if (uOpenPlatformNight > 0.003) {
  vec3 platformWorld = cameraPosition - vViewPosition * mat3(viewMatrix);
  vec2 platformUV = (platformWorld.xz - uOpenPlatformRect.xy) * uOpenPlatformRect.zw;
  vec3 openPlatformLight = texture2D(uOpenPlatformMap, platformUV).rgb;
  float openPlatformLevel = uOpenPlatformNight * (1.0 - 0.38 * uOpenPlatformWet) * (1.0 - 0.55 * uOpenPlatformFog);
  totalEmissiveRadiance += 0.26 * openPlatformLevel * openPlatformLight * mix(vec3(0.35),diffuseColor.rgb,0.82);
}
// open-platform-paving-end
// open-platform-reflection-begin
if (uOpenPlatformNight > 0.003 && uOpenPlatformWet > 0.45 && uOpenPlatformSnow < 0.20) {
  vec3 platformWorld = cameraPosition - vViewPosition * mat3(viewMatrix);
  vec2 wetUV = (platformWorld.xz - uOpenPlatformRect.xy) * uOpenPlatformRect.zw;
  vec2 margin = 22.0 * uOpenPlatformRect.zw;
  if (wetUV.x >= -margin.x && wetUV.x <= 1.0+margin.x && wetUV.y >= -margin.y && wetUV.y <= 1.0+margin.y) {
    float streakLevel = uOpenPlatformNight * smoothstep(0.45,0.85,uOpenPlatformWet)
      * (1.0-smoothstep(0.02,0.20,uOpenPlatformSnow)) * (1.0-0.55*uOpenPlatformFog)
      * (1.0-coverGroundAt(platformWorld));
    if (streakLevel > 0.0) {
      vec3 streak = vec3(0.0);
      ${t.map((e,t)=>`streak += uOpenPlatformStreakColors[${t}] * platformWetStreak(platformWorld,uOpenPlatformHeads[${t}]);`).join(`
      `)}
      totalEmissiveRadiance += 0.115 * streakLevel * streak;
    }
  }
}
// open-platform-reflection-end`)},e.customProgramCacheKey=()=>h+`+open-platform-paving-`+f.length,u}var pn=16769208,mn=.45,hn=.4,gn=.11,_n=.3,vn=pn,yn=.199;function bn(e,t,n,r=`kx`,i=!1,a=[],o=[],s=[]){let c=[];for(let t=0;t<e.length;t+=3)c.push({x:e[t],y:n,z:e[t+2],height:e[t+1]-n,yaw:0,kind:be.cool,slope:[0,0]});let l=c.map((e,t)=>{if(o[t]!==void 0)return o[t];let n=1/0;return c.forEach((r,i)=>{let a=Math.hypot(e.x-r.x,e.z-r.z);t!==i&&a>3&&(n=Math.min(n,a))}),r===`kx`?Math.min(10,.6*n):Math.min(8,.58*n)}),u=c.map((e,t)=>[e.x-l[t],e.z-l[t],e.x+l[t],e.z+l[t]]),d=Xt(t,c.length?[Math.min(...u.map(e=>e[0])),Math.min(...u.map(e=>e[1])),Math.max(...u.map(e=>e[2])),Math.max(...u.map(e=>e[3]))]:void 0),f=Mr([...c,...a],{posts:!1,headAt:e=>[e.x,e.y+e.height,e.z],fog:!0,sourceCores:r===`kx`?`kx-platform`:`wv-platform`,analyticPool:!0,poolCeiling:r===`kx`?yn:.2,poolTint:r===`kx`?nn.tint:vn,poolAt:(e,t)=>t<c.length,poolGainAt:s.length?(e,t)=>s[t]??1:void 0,poolFloor:d,poolLiftAt:()=>.004,poolRadiusAt:(e,t)=>l[t],poolWeather:!0,weatherEffects:!0,enhancedFog:!0,softFog:i,boundedFog:i?r:void 0,lightFog:r===`kx`,suppressSnow:!0,fogHaloSpread:r===`wv`?9:void 0,haloColorAt:r===`wv`?e=>c.includes(e)?pn:void 0:void 0,sourceCoreAt:r===`wv`?e=>!c.includes(e):void 0,haloTowardEye:r===`wv`?mn:void 0,haloHole:r===`wv`?hn:void 0,haloLift:r===`wv`?gn:void 0,haloClearGain:r===`wv`?_n:void 0,haloSize:3.2,coreSize:1.5,reflectionReach:8,poolFocus:r===`kx`?1.4:void 0});f.group.name=`station-platform-lamps`;let p=r===`wv`?[...c.map((e,t)=>Ie(`wv`,`pendant`,t,[e.x,e.y+e.height,e.z],e.y,`led-4000`,4e3,60,l[t],`under-roof`)),...a.map((e,t)=>Fe(`wv`,`wv/open-platform/${t}`,e,[e.x,e.y+e.height,e.z],{lumens:6e3,throwM:e.reach,spreadM:e.width,tags:[`platform`,`open-platform`]}))]:[];return{...f,radii:l,sources:p,dispose(){f.dispose(),d?.map.dispose(),f.group.removeFromParent()}}}function xn(e){return{fog:!0,enhancedFog:!0,mastHaze:!0,suppressSnow:!0,coreTint:!0,sourceCores:`street`,analyticPool:!0,poolCeiling:.2,poolFocus:1.4,poolSurface:e,poolWeather:!0,weatherEffects:!0,coreSize:1.5,haloSize:2.6,haloScaleAt:e=>e.mast?2:1,reflectionReach:96,reflectionSurface:e,reflectionBroken:!0,headAt:e=>e.mast?[e.x,e.y+(Sr[0]+Sr[1])/2,e.z]:wr(e),poolRadiusAt:()=>8,poolSizeAt:e=>e.mast?[12,2.8]:void 0,poolLineAt:e=>!!e.mast,reflectionAt:e=>Math.hypot(e.x,e.z)<650}}function Sn(){let e={value:0},t=new Map,n=new Set,r=new Map,i=new Map,a=new Map,o=new Map,s=t=>{if(n.has(t))return t;let r=o.get(t);if(r)return r;r=t.clone();let i=t.onBeforeCompile,a=t.customProgramCacheKey();return r.onBeforeCompile=(n,r)=>{i.call(t,n,r),n.uniforms.uKxNightFog=e,n.fragmentShader=n.fragmentShader.replace(`#include <common>`,`#include <common>
uniform float uKxNightFog;`).replace(`#include <fog_fragment>`,`#include <fog_fragment>
#if defined(USE_FOG) && defined(USE_COLOR)
// kx-lantern-emitter-begin
// The lantern is on the end of the arm. Its glass has its own vertex colour
// and keeps normal depth occlusion from the pole, the rim and the shed ribs.
float lanternGlass = 1.0-step(0.002,length(vColor.rgb-vec3(${ke.join(`,`)})));
float lanternReach = 1.0-smoothstep(55.0,165.0,vFogDepth);
gl_FragColor.rgb += vec3(0.98,0.96,0.92)*lanternGlass*lanternReach*uKxNightFog;
// kx-lantern-emitter-end
#endif`)},r.customProgramCacheKey=()=>`${a}+kx-lantern-fog`,o.set(t,r),n.add(r),r},c=r=>{if(n.has(r))return r;let i=r;if(!i.isMeshLambertMaterial||i.defines?.WIN_GAIN===void 0||i.defines?.FLOOD!==void 0)return r;let a=t.get(r);if(a)return a;a=r.clone(),a.defines={...i.defines};let o=r.onBeforeCompile,s=r.customProgramCacheKey();return a.onBeforeCompile=(t,n)=>{o.call(r,t,n),t.uniforms.uKxNightFog=e,t.fragmentShader=t.fragmentShader.replace(`#include <common>`,`#include <common>
uniform float uKxNightFog;`).replace(`#include <fog_fragment>`,Ee.fog_fragment.replace(`gl_FragColor.rgb = mix( gl_FragColor.rgb, fogColor, fogFactor );`,`// kx-window-fog-begin
// At the surface range a wall disappears, but a luminous pane still sends a
// little light through the air. Only emitted pixels get the longer tail.
if (uKxNightFog > 0.0) {
  float lightShare = clamp(max(max(totalEmissiveRadiance.r,totalEmissiveRadiance.g),totalEmissiveRadiance.b) / max(0.0001,max(max(outgoingLight.r,outgoingLight.g),outgoingLight.b)),0.0,1.0);
  float lightTransmission = max(1.0-fogFactor,exp(-1.8*max(0.0,vFogDepth-fogNear)/max(1.0,fogFar-fogNear)));
  float sourceFog = fogFactor-uKxNightFog*lightShare*(lightTransmission-(1.0-fogFactor));
  gl_FragColor.rgb = mix(gl_FragColor.rgb,fogColor,sourceFog);
} else {
  gl_FragColor.rgb = mix( gl_FragColor.rgb, fogColor, fogFactor );
}
// kx-window-fog-end`))},a.customProgramCacheKey=()=>`${s}+kx-window-fog`,t.set(r,a),n.add(a),a};return{owns:e=>n.has(e),scan(t){t.traverse(t=>{let n=t;if(n.isMesh){let t=fe(n)?.night??n.material,a=(n.name===`lamps`||n.name===`lamps-pendant`)&&n.parent?.name===`furniture`?s:c,o=Array.isArray(t)?t.map(a):a(t);(Array.isArray(t)?o.some((e,n)=>e!==t[n]):o!==t)&&(r.has(n)||r.set(n,t),i.set(n,o),e.value>0&&(n.material=o))}if(!(t.isSprite&&/^platform-/.test(t.name))&&t.name!==`clock-dial-glow`)return;let o=t.material;if(!a.has(o)){if(a.set(o,o.fog),t.name===`clock-dial-glow`){let e=o.onBeforeCompile,t=o.customProgramCacheKey();o.onBeforeCompile=(t,n)=>{e.call(o,t,n),t.fragmentShader=t.fragmentShader.replace(`#include <fog_fragment>`,Ee.fog_fragment.replace(`gl_FragColor.rgb = mix( gl_FragColor.rgb, fogColor, fogFactor );`,`gl_FragColor.a *= 1.0 - fogFactor;`))},o.customProgramCacheKey=()=>`${t}+kx-dial-fog`}o.fog=e.value>0,o.needsUpdate=!0}})},setLevel(t,n=!1){e.value=t;for(let[e,a]of r){let r=fe(e);e.material=t>0?i.get(e):r?n?r.night:r.day:a}for(let[e,n]of a){let r=t>0||n;e.fog!==r&&(e.fog=r,e.needsUpdate=!0)}},dispose(){for(let[e,t]of r)e.material=fe(e)?.day??t;for(let e of n)e.dispose();for(let[e,t]of a)e.fog=t}}}var Cn=3200,wn=2400,Tn=.6;function En(e){let t=e>>>0;return()=>(t=Math.imul(t,1664525)+1013904223>>>0,t/4294967296)}var Dn=`
float dropFade(vec3 world, float cycle) {
vec2 off = abs(world.xz - uCentre.xz) / (0.5 * uBox.xz);
float edge = 1.0 - smoothstep(0.7, 1.0, max(off.x, off.y));
float reach = 1.1 * max(uBox.x, uBox.z);
float d = length(world - cameraPosition);
return edge * (1.0 - smoothstep(0.7 * reach, reach, d)) * smoothstep(0.5, 3.0, d)
* smoothstep(0.0, 0.04, cycle) * (1.0 - smoothstep(0.96, 1.0, cycle));
}
`,On=`
uniform float uTime;
uniform vec3 uCentre;
uniform vec3 uBox;
uniform float uFall;
uniform float uLen;
uniform vec2 uWind;
uniform float uOpacity;
attribute vec2 aRand;
varying float vAlpha;
${Dn}
${ge}
float wrap1(float v) { return v - floor(v); }
void main() {
float speed = uFall * (0.85 + 0.3 * aRand.x);
float cycle = wrap1(position.y - uTime * speed / uBox.y);
float sinceTop = (1.0 - cycle) * uBox.y / speed;
vec2 across = vec2(position.x * uBox.x + uWind.x * sinceTop, position.z * uBox.z + uWind.y * sinceTop);

vec3 p = vec3(
uCentre.x + (wrap1((across.x - uCentre.x) / uBox.x) - 0.5) * uBox.x,
cycle * uBox.y,
uCentre.z + (wrap1((across.y - uCentre.z) / uBox.z) - 0.5) * uBox.z);
vec3 dir = normalize(vec3(uWind.x, -speed, uWind.y));
vec3 world = p - dir * uLen * (1.0 - aRand.y);

vAlpha = uOpacity * dropFade(world, cycle) * (1.0 - coverAt(p));
gl_Position = projectionMatrix * viewMatrix * vec4(world, 1.0);
}
`,kn=`
uniform vec3 uColor;
varying float vAlpha;
void main() {
gl_FragColor = vec4(uColor, vAlpha);
}
`,An=`
uniform float uTime;
uniform vec3 uCentre;
uniform vec3 uBox;
uniform float uFall;
uniform vec2 uWind;
uniform float uOpacity;
uniform float uSize;
attribute vec2 aRand;
varying float vAlpha;
${Dn}
${ge}
float wrap1(float v) { return v - floor(v); }
void main() {
float speed = uFall * (0.7 + 0.6 * aRand.x);
float cycle = wrap1(position.y - uTime * speed / uBox.y);
float sinceTop = (1.0 - cycle) * uBox.y / speed;
float sway = sin(uTime * (0.6 + aRand.y) + position.z * 40.0) * 0.02 * uBox.x;
vec2 across = vec2(position.x * uBox.x + uWind.x * sinceTop + sway, position.z * uBox.z + uWind.y * sinceTop + sway * 0.7);
vec3 world = vec3(
uCentre.x + (wrap1((across.x - uCentre.x) / uBox.x) - 0.5) * uBox.x,
cycle * uBox.y,
uCentre.z + (wrap1((across.y - uCentre.z) / uBox.z) - 0.5) * uBox.z);
vec4 mv = viewMatrix * vec4(world, 1.0);
vAlpha = uOpacity * dropFade(world, cycle) * (1.0 - coverAt(world));
gl_PointSize = clamp(uSize * 420.0 / max(-mv.z, 0.1), 2.0, 6.5);
gl_Position = projectionMatrix * mv;
}
`,jn=`
uniform vec3 uColor;
varying float vAlpha;
void main() {
float r = length(gl_PointCoord - vec2(0.5));
gl_FragColor = vec4(uColor, vAlpha * (1.0 - smoothstep(0.18, 0.5, r)));
}
`;function Mn(){let e=En(20261109),t=new Float32Array(Cn*2*3),n=new Float32Array(Cn*2*2);for(let r=0;r<Cn;r++){let i=e(),a=e(),o=e(),s=e();for(let e=0;e<2;e++){let c=r*2+e;t.set([i,a,o],c*3),n.set([s,e],c*2)}}let r=new m;r.setAttribute(`position`,new i(t,3)),r.setAttribute(`aRand`,new i(n,2));let a={uTime:{value:0},uCentre:{value:new c},uBox:{value:new c(100,100,100)},uFall:{value:9},uLen:{value:3},uWind:{value:new s},uOpacity:{value:0},uColor:{value:new c(.8,.85,.92)},...F},o=new re({vertexShader:On,fragmentShader:kn,uniforms:a,transparent:!0,depthWrite:!1}),u=new l(r,o);u.name=`rain`,u.frustumCulled=!1,u.renderOrder=10,u.visible=!1;let d=new Float32Array(wn*3),p=new Float32Array(wn*2);for(let t=0;t<wn;t++)d.set([e(),e(),e()],t*3),p.set([e(),e()],t*2);let h=new m;h.setAttribute(`position`,new i(d,3)),h.setAttribute(`aRand`,new i(p,2));let g={uTime:{value:0},uCentre:{value:new c},uBox:{value:new c(100,100,100)},uFall:{value:1.2},uWind:{value:new s},uOpacity:{value:0},uSize:{value:.06},uColor:{value:new c(.95,.97,1)},...F},_=new re({vertexShader:An,fragmentShader:jn,uniforms:g,transparent:!0,depthWrite:!1}),v=new C(h,_);v.name=`snow`,v.frustumCulled=!1,v.renderOrder=10,v.visible=!1;let y=new f;return y.name=`precipitation`,y.add(u,v),{group:y,rain:u,snow:v,update(e){let t=Math.round(Cn*Math.min(1,Math.max(0,e.rain))),n=Math.round(wn*Math.min(1,Math.max(0,e.snow)));if(u.visible=t>0,v.visible=n>0,!u.visible&&!v.visible)return;let i=e.target.x-e.camera.x,o=e.target.z-e.camera.z,s=Math.hypot(i,o),c=(t,n)=>{let r=s>1e-6?Math.min(s*.5,t*.45)/s:0;n.set(e.camera.x+i*r,0,e.camera.z+o*r)},l=Math.min(560,Math.max(16,e.distance*1.2)),d=l*.8,f=Math.min(8,Math.max(0,e.windMs));if(u.visible&&(r.setDrawRange(0,t*2),a.uTime.value=e.timeS,c(l,a.uCentre.value),a.uBox.value.set(l,d,l),a.uFall.value=(9+2*e.rain)*Math.min(8,Math.max(1,l/40)),a.uLen.value=Math.min(9,Math.max(.5,l*.035)),a.uWind.value.set(f*.5,f*.3),a.uOpacity.value=(.18+.32*e.rain)*(.45+.55*e.daylight),a.uColor.value.set(.55+.3*e.daylight,.62+.28*e.daylight,.72+.2*e.daylight)),v.visible){h.setDrawRange(0,n),g.uTime.value=e.timeS;let t=Math.max(16,l*Tn);c(t,g.uCentre.value),g.uBox.value.set(t,t*.8,t),g.uFall.value=1.2*Math.min(4,Math.max(1,t/60)),g.uWind.value.set(f*.4,f*.25),g.uOpacity.value=(.5+.4*e.snow)*(.55+.45*e.daylight),g.uSize.value=Math.min(.2,Math.max(.05,t*.0022)),g.uColor.value.set(.7+.28*e.daylight,.74+.25*e.daylight,.82+.18*e.daylight)}},stats(){return{rainVertices:u.visible?r.drawRange.count:0,snowPoints:v.visible?h.drawRange.count:0,drawCalls:+!!u.visible+ +!!v.visible}},dispose(){r.dispose(),o.dispose(),h.dispose(),_.dispose()}}}var Nn={dark:.35,sheen:.1,snow:1,snowOnly:!0},Pn={dark:0,sheen:0,snow:1.15,roof:!0},Fn={dark:.42,sheen:1,snow:.08,traffic:1},In=new Set([...Ce,`city-roof`,`waverley-central-block-top`,`perth-island-building-top`,`waverley-roof-strips`,`perth-roof-strips`,`waverley-steps-canopy`,`landmarks-shedSlate`,`concourse-cladding`,`concourse-glass-top`]),Ln=new Set([`perth-east-ground`,`perth-main-apron`,`perth-west-ground`,`perth-summit-ground`,`perth-kinnoull-crag`,`perth-west-ground-cover`]),Rn=new Set([`perth-summit-gorse`,`perth-kinnoull-canopy`,`perth-east-bank-trees`]),zn=new Set([`waverley-platform-surfaces`,`perth-platform-ramps`,`perth-forecourt`,`perth-forecourt-setts`,`perth-forecourt-markings`,`waverley-ground-cover`,`city-trees`,`kxcentral-trees`,`waverley-tree-crowns`,`waverley-wood-crowns`,`perth-west-wood-crowns`]),Bn=new Set([`perth-hotel-roofs-and-stone`,`perth-station-front`,`waverley-frontage-structure`]),Vn=new Set([`waverley-bridge-decks`,`perth-bridge-roads`]);function Hn(e,t){if(t===`city-asphalt`||Vn.has(e))return Fn;if(e===`shed-roof-glass`||e===`landmarks-roofGlass`||e===`waverley-mapped-roofs`)return{...Pn,transmit:!0};if(Ln.has(e))return{...Nn,detail:`ground`,heather:e===`perth-summit-ground`};if(e===`perth-ground`)return{dark:.35,sheen:.1,snow:1,detail:`ground`};if(Rn.has(e))return{...Nn,detail:`foliage`};if(e===`waverley-building-tops`||e===`perth-city-roofs`||e===`perth-west-roofs`)return{...Pn,detail:`roof`};if(In.has(e)||Bn.has(e)||t===`city-roof`||e.startsWith(`kxcentral-`)&&e!==`kxcentral-trees`)return Pn;if(t===`train-body`)return{dark:0,sheen:0,snow:.75};if(e===`waverley-platform-surfaces`)return{dark:.22,sheen:.7,snow:1};if(zn.has(e)||t===`waverley-tree-crowns`)return Nn}var Un=e=>e<=4?.95:e<7?.35:.08,Wn=4;function Gn(e,t=2){let{x0:n,x1:r,z0:i,z1:a}=e.extent,o=Math.max(1,Math.ceil((r-n)/t)),s=Math.max(1,Math.ceil((a-i)/t)),c=(r-n)/o,l=(a-i)/s,u=new Uint8Array(o*s).fill(255),d=(e,t)=>(s-1-t)*o+e,f=(e,t)=>[Math.max(0,Math.floor((e-i)/l)),Math.min(s-1,Math.floor((t-i)/l))],p=(e,t)=>[Math.max(0,Math.floor((e-n)/c)),Math.min(o-1,Math.floor((t-n)/c))],m=new Float32Array(o);for(let t of e.water??[]){let e=1/0,r=-1/0;for(let n of t)for(let t of n)e=Math.min(e,t[1]),r=Math.max(r,t[1]);let[a,s]=f(e,r);for(let e=a;e<=s;e++){m.fill(0);for(let r=0;r<Wn;r++){let a=i+(e+(r+.5)/Wn)*l,s=[];for(let e of t)for(let t=e.length-1,n=0;n<e.length;t=n++){let r=e[t],i=e[n];r[1]>a!=i[1]>a&&s.push(r[0]+(i[0]-r[0])*(a-r[1])/(i[1]-r[1]))}s.sort((e,t)=>e-t);for(let e=0;e+1<s.length;e+=2){let t=(s[e]-n)/c,r=(s[e+1]-n)/c;for(let e=Math.max(0,Math.floor(t));e<=Math.min(o-1,Math.floor(r));e++)m[e]+=Math.max(0,Math.min(e+1,r)-Math.max(e,t))/Wn}}for(let t=0;t<o;t++)u[d(t,e)]=Math.min(u[d(t,e)],Math.round(255*(1-m[t])))}}let h=new Uint16Array(u.length),g=[],_=e.roads.some(e=>e.slush)?new Float32Array(u.length):null,v=(e,t,r,a=!1)=>{let o=t/2,s=o*o;for(let u=0;u+1<e.length;u++){let m=e[u],v=e[u+1],y=v[0]-m[0],b=v[1]-m[1],x=y*y+b*b,[S,C]=p(Math.min(m[0],v[0])-o,Math.max(m[0],v[0])+o),[w,T]=f(Math.min(m[1],v[1])-o,Math.max(m[1],v[1])+o);for(let e=w;e<=T;e++)for(let u=S;u<=C;u++){let f=d(u,e),p=h[f];for(let d=0;d<Wn;d++)for(let h=0;h<Wn;h++){let g=1<<d*Wn+h;if(p&g)continue;let v=n+(u+(h+.5)/Wn)*c-m[0],S=i+(e+(d+.5)/Wn)*l-m[1],C=x>0?Math.max(0,Math.min(1,(v*y+S*b)/x)):0,w=(v-C*y)**2+(S-C*b)**2;if(w<=s&&(p|=g,a)){let e=Math.sqrt(w),n=Math.max(0,1-(o-e)/1.5),i=Math.max(0,1-Math.abs(Math.abs(e-t*.25)-.7)/.6);_[f]+=(r+.1*n)*(1-.84*i)}}p&&!h[f]&&g.push(f),h[f]=p}}let m=Math.round(r*255);for(let e of g){let t=h[e],n=0;for(;t;)t&=t-1,n++;u[e]=Math.round(u[e]+((a?_[e]*255:m*n)-u[e]*n)/16),a&&(_[e]=0),h[e]=0}g.length=0};for(let t of e.paths??[])v(t.line,t.width,t.snow??.95);for(let t of[...e.roads].sort((e,t)=>e.width-t.width))v(t.line,t.width,t.snow??Un(t.width),t.slush);let y=new A(u,o,s,ne,ee);return y.unpackAlignment=1,y.generateMipmaps=!1,y.minFilter=y.magFilter=le,y.needsUpdate=!0,{texture:y,rect:new ce(n,i,1/(r-n),1/(a-i))}}var Kn={sun:{colour:Ne.sun.colour,intensity:Ne.sun.intensity},hemisphere:{sky:Ne.hemisphere.sky,ground:Ne.hemisphere.ground,intensity:Ne.hemisphere.intensity},fills:Ne.fills.map(e=>({colour:e.colour,intensity:e.intensity}))},qn=new Map([[`asphalt`,{dark:.42,sheen:1,snow:1}],[`platformTop`,{dark:.42,sheen:1,snow:1}],[`platformEdge`,{dark:.3,sheen:.8,snow:.7}],[`platformEdgeStrip`,{dark:.3,sheen:.8,snow:.7}],[`platformEdgeStripShed`,{dark:.3,sheen:.8,snow:.7}],[`ballast`,{dark:.4,sheen:.15,snow:.8}],[`concourseFloor`,{dark:.22,sheen:.7,snow:0}],[`city-asphalt`,{dark:.42,sheen:1,snow:1}],[`city-pavement`,{dark:.38,sheen:.9,snow:1}],[`city-plaza`,{dark:.34,sheen:.9,snow:1}],[`city-grass`,{dark:.25,sheen:0,snow:1}],[`terrain-ground`,{dark:.35,sheen:.1,snow:1}],[`terrain-bank`,{dark:.25,sheen:0,snow:1}],[`ground-flat`,{dark:.35,sheen:.1,snow:1}]]),Jn=new S(.72,.75,.79),Yn=(e,t)=>e.setRGB(t[0],t[1],t[2],P),Xn=e=>Math.min(1,Math.max(0,e)),Zn=2.2,Qn=.55,$n=.35,er={wet:{value:0},fog:{value:0},snowCover:{value:0},sheen:{value:new S(0,0,0)},snowColour:{value:Jn},snowGlow:{value:new S(0,0,0)}},tr=`
float snowNoise(vec2 p) {
  vec2 cell = floor(p);
  vec2 f = fract(p);
  f = f * f * (3.0 - 2.0 * f);
  vec4 h = fract(sin(vec4(dot(cell, vec2(127.1, 311.7)), dot(cell + vec2(1.0, 0.0), vec2(127.1, 311.7)), dot(cell + vec2(0.0, 1.0), vec2(127.1, 311.7)), dot(cell + vec2(1.0, 1.0), vec2(127.1, 311.7)))) * 43758.5453);
  return mix(mix(h.x, h.y, f.x), mix(h.z, h.w, f.x), f.y);
}
`,nr=new WeakSet,rr=new WeakMap;function ir(e,t){let n=e.userData.snowMask,r=e.userData.snowRoof===!0,i=e.userData.snowRoad===!0,a=e.userData.snowSlush===!0,o=e.userData.snowRidges,s={uDark:{value:t.dark},uSheenK:{value:t.sheen},uSnowK:{value:t.snow},uSnowTraffic:{value:t.traffic??0}},c=e.onBeforeCompile,l=e.customProgramCacheKey();e.onBeforeCompile=(l,u)=>{c.call(e,l,u),l.uniforms.uWet=er.wet,l.uniforms.uSnowCover=er.snowCover,l.uniforms.uSheen=er.sheen,l.uniforms.uSnowColour=er.snowColour,t.transmit&&(l.uniforms.uSnowGlow=er.snowGlow),o&&(l.uniforms.uSnowRidges={value:o}),Object.assign(l.uniforms,F,s),n&&Object.assign(l.uniforms,{uSnowMask:{value:n.texture},uSnowMaskRect:{value:n.rect}}),l.vertexShader=l.vertexShader.replace(`#include <common>`,`#include <common>\nvarying vec3 vSnowNormal;${r?`
attribute vec2 snowRoof;
varying vec2 vSnowRoof;`:``}${i?`
attribute vec3 snowRoad;
varying vec3 vSnowRoad;`:``}`).replace(`#include <defaultnormal_vertex>`,`#include <defaultnormal_vertex>\nvSnowNormal = transformedNormal * mat3( viewMatrix );${r?`
vSnowRoof = snowRoof;`:``}${i?`
vSnowRoad = snowRoad;`:``}`);let d=l.fragmentShader.includes(`float coverGroundAt`)?``:ge,f=`
float coverOpen = 1.0;
if ( uWet + uSnowCover > 0.001 ) coverOpen = 1.0 - coverGroundAt( cameraPosition - vViewPosition * mat3( viewMatrix ) );
float snowUp = smoothstep( 0.35, 0.8, normalize( vSnowNormal ).y );
if ( !gl_FrontFacing ) snowUp = 0.0;
float snowOpen = coverOpen;
${t.roof?`if ( uSnowCover > 0.001 && snowUp > 0.0 && uCoverRect.z > 0.0 ) {
  // Compare the roof plane at the height map's cell centre, avoiding self shelter on a slope.
  vec3 snowPoint = cameraPosition - vViewPosition * mat3( viewMatrix );
  vec2 snowCellCentre = uCoverRect.xy + ( floor( ( snowPoint.xz - uCoverRect.xy ) / uCoverCell ) + 0.5 ) * uCoverCell;
  vec3 snowNormal = normalize( vSnowNormal );
  snowPoint.y += dot( snowPoint.xz - snowCellCentre, snowNormal.xz ) / max( 0.35, snowNormal.y ) + 0.15;
  snowOpen = 1.0 - coverGroundAt( snowPoint );
}`:``}
float snowRetention = 1.0;
float snowTraffic = uSnowTraffic;
${a?`float snowTrodden = 0.0;`:``}
vec3 snowAlbedo = uSnowColour;
${t.detail?`if ( uSnowCover > 0.001 ) {
  vec3 snowPlace = cameraPosition - vViewPosition * mat3( viewMatrix );
  float drift = smoothstep(0.15, 0.85, snowNoise(snowPlace.xz * 0.025));
  ${t.detail===`ground`?`// Distant farmland keeps field variation without strong horizon bands.
  drift = mix(0.5, drift, 0.4 + 0.6 * (1.0 - smoothstep(150.0, 1000.0, length(vViewPosition))));`:``}
  float grain = sin( snowPlace.x * 3.1 + snowPlace.z * 1.7 ) * ( 1.0 - smoothstep( 40.0, 220.0, length( vViewPosition ) ) );
  snowAlbedo *= 0.90 + 0.10 * drift + 0.035 * grain;
  ${t.detail===`ground`?`snowRetention *= ( 0.68 + 0.32 * drift ) * mix( 0.2, 1.0, smoothstep( 0.55, 0.95, normalize( vSnowNormal ).y ) );`:t.detail===`foliage`?`snowRetention *= 0.03 + 0.24 * smoothstep(0.35, 0.8, snowNoise(snowPlace.xz * 0.8));`:`snowRetention *= ( 0.9 + 0.1 * drift ) * mix( 0.55, 1.0, smoothstep( 0.55, 0.98, normalize( vSnowNormal ).y ) );`}
  ${t.heather?`snowRetention *= mix(0.4, 1.0, smoothstep(0.035, 0.14, max(diffuseColor.r, diffuseColor.g)));
  // Metre-scale scour exposes the existing painted grass/heather, rather than
  // tinting the snow or adding a repeated field pattern.
  snowRetention *= mix(1.0, 0.22, smoothstep(0.35, 0.7, snowNoise(snowPlace.xz * 0.65)));`:``}
}`:``}
${r?`snowRetention *= vSnowRoof.y * mix( 0.55, 1.0, smoothstep( 0.1, 0.55, vSnowRoof.x ) );`:``}
${o?`if ( uSnowCover > 0.001 ) {
  vec3 snowRidgePlace = cameraPosition - vViewPosition * mat3( viewMatrix );
  float ridge = 1.0 - abs(fract((snowRidgePlace.x - uSnowRidges.y) / uSnowRidges.x) * 2.0 - 1.0);
  snowRetention *= mix(0.12, 1.0, smoothstep(0.2, 0.85, ridge));
}`:``}
${n?`if ( uSnowCover > 0.001 ) {
  vec3 snowWorld = cameraPosition - vViewPosition * mat3( viewMatrix );
  vec2 snowUv = ( snowWorld.xz - uSnowMaskRect.xy ) * uSnowMaskRect.zw;
  float mappedSnow = texture2D( uSnowMask, vec2( snowUv.x, 1.0 - snowUv.y ) ).r;
  snowRetention *= mappedSnow;
  snowTraffic = ( 1.0 - mappedSnow ) * step( 0.001, mappedSnow );
  ${a?`// The .32 mapped park path is trodden grey slush; leave untouched snow white.
  snowTrodden = smoothstep(0.22, 0.30, mappedSnow) * (1.0 - smoothstep(0.4, 0.65, mappedSnow));
  snowRetention *= 1.0 - 0.92 * snowTrodden;`:``}
}`:``}
// Strong traffic keeps irregular slush patches, rather than a continuous white
// film. Compacted lanes and paths retain their separate mapped snow shares.
if ( uSnowCover > 0.001 && snowTraffic > 0.8 ) {
  vec3 slushPlace = cameraPosition - vViewPosition * mat3( viewMatrix );
  snowRetention *= 0.1 + 0.4 * snowNoise(slushPlace.xz * 0.6);
}
${i?`if (uSnowCover > 0.001) {
  // UV metres follow the actual bent strip; width is constant on each strip.
  float across = abs(vSnowRoad.y - vSnowRoad.z * 0.5);
  float kerb = 1.0 - smoothstep(0.2, 1.8, vSnowRoad.z * 0.5 - across);
  float tyre = 1.0 - smoothstep(0.22, 0.55, abs(abs(across - vSnowRoad.z * 0.25) - 0.7));
  snowRetention = (0.025 + 0.28 * kerb) * (1.0 - 0.84 * tyre) / uSnowK;
}`:``}
float wetHere = uWet * coverOpen;
${t.snowOnly?`wetHere *= step( 0.001, uSnowCover );`:``}
wetHere = max( wetHere, 0.85 * uSnowCover * coverOpen * snowTraffic * snowUp );
diffuseColor.rgb *= 1.0 - uDark * wetHere;
diffuseColor.rgb *= 1.0 - 0.5 * uSnowCover * snowTraffic * step( 0.8, snowTraffic ) * coverOpen * snowUp;
${a?`diffuseColor.rgb *= 1.0 - 0.35 * uSnowCover * snowTrodden * coverOpen * snowUp;
// Princes Street's painted #3b3d3f is already dark. A cool slush floor
// replaces round 3's near-black result; it remains diffuse and receives lamps.
float slushRoad = uSnowCover * step(0.8, snowTraffic) * coverOpen * snowUp;
diffuseColor.rgb = mix(diffuseColor.rgb, max(diffuseColor.rgb, vec3(0.10, 0.112, 0.125)), slushRoad);`:``}
float snowHere = min( 1.0, 0.85 * uSnowCover * snowOpen * uSnowK * snowUp * snowRetention );
diffuseColor.rgb = mix( diffuseColor.rgb, ${t.detail?`snowAlbedo`:`uSnowColour`}, snowHere );
diffuseColor.a = mix( diffuseColor.a, 1.0, min( 1.0, snowHere * 1.25 ) );
`;l.fragmentShader=l.fragmentShader.replace(`#include <common>`,`#include <common>
uniform float uWet;
uniform float uSnowCover;
uniform vec3 uSheen;
uniform vec3 uSnowColour;
uniform float uDark;
uniform float uSheenK;
uniform float uSnowK;
uniform float uSnowTraffic;
varying vec3 vSnowNormal;
${r?`varying vec2 vSnowRoof;`:``}
${i?`varying vec3 vSnowRoad;`:``}
${n?`uniform sampler2D uSnowMask;
uniform vec4 uSnowMaskRect;`:``}
${t.transmit?`uniform vec3 uSnowGlow;`:``}
${o?`uniform vec2 uSnowRidges;`:``}
${d}
${tr}`).replace(`#include <color_fragment>`,`#include <color_fragment>`+(t.detail?``:f)).replace(`#include <emissivemap_fragment>`,(t.detail?f:``)+`#include <emissivemap_fragment>
totalEmissiveRadiance *= 1.0 - snowHere;`+(t.transmit?`
totalEmissiveRadiance += uSnowGlow * snowHere;`:``)).replace(`#include <opaque_fragment>`,`{
  float wetFresnel = pow( 1.0 - clamp( dot( normalize( normal ), normalize( vViewPosition ) ), 0.0, 1.0 ), 3.0 );
  float slushSheen = 1.0 - ${a?`0.5`:`0.85`} * uSnowCover * step(0.8, snowTraffic);
  outgoingLight += uSheen * ${a?`(uSheenK + 0.25 * uSnowCover * snowTraffic)`:`uSheenK`} * wetHere * ( 0.05 + 0.6 * wetFresnel ) * slushSheen;
}
#include <opaque_fragment>`)},e.customProgramCacheKey=()=>`${l}+surface-snow${n?`-mask`:``}${t.roof?`-roof`:``}${t.snowOnly?`-only`:``}-${t.detail??`plain`}${r?`-eaves`:``}${i?`-road`:``}${a?`-slush`:``}${o?`-ridges`:``}${t.transmit?`-transmit`:``}${t.heather?`-heather`:``}`,e.needsUpdate=!0}function ar(){if(typeof document>`u`)return null;let e=document.createElement(`canvas`);e.width=e.height=128;let t=e.getContext(`2d`);if(!t)return null;let n=t.createRadialGradient(64,64,0,64,64,64);n.addColorStop(0,`rgba(255,255,255,1)`),n.addColorStop(.07,`rgba(255,255,255,1)`),n.addColorStop(.12,`rgba(255,245,225,0.55)`),n.addColorStop(.35,`rgba(255,235,200,0.16)`),n.addColorStop(1,`rgba(255,230,190,0)`),t.fillStyle=n,t.fillRect(0,0,128,128);let r=new g(e);return r.colorSpace=P,r}function or(){let e=[],t=7,n=()=>(t=Math.imul(t,1664525)+1013904223>>>0,t/4294967296);for(;e.length<2100;){let t=n();if(t<.06)continue;let r=n()*2*Math.PI,i=Math.sqrt(1-t*t);e.push(4900*i*Math.cos(r),4900*t,4900*i*Math.sin(r))}let r=new m;r.setAttribute(`position`,new oe(e,3));let i=new N({color:14082303,size:1.8,sizeAttenuation:!1,transparent:!0,opacity:0,depthWrite:!1,fog:!1,toneMapped:!1}),a=new C(r,i);return a.name=`stars`,a.visible=!1,a.frustumCulled=!1,a}function sr(e,t,n){return n?.clear===void 0||t<1e4?e:{near:e.near,far:e.far+(n.clear-e.far)*(Number.isNaN(t)?1:L(1e4,2e4,t))}}function cr(e,t,n){return n?Math.min(e,n.far+(e-n.far)*L(n.fade[0],n.fade[1],t)):e}var lr=new WeakMap,ur=.22,dr=.3,fr=new Set([`waverley-building-walls`,`waverley-building-ashlar`,`waverley-building-tops`,`waverley-city-monuments`,`waverley-ground`,`waverley-ground-cover`]);function pr({scene:e,world:t,sites:n,location:r,haze:i,lampSunGate:a,lampLayerSunGate:o,platformLampFloor:s,kingsCrossNightFog:l,cityFogTint:d,litFogCloud:f,nightLightingPilot:p,nightLightingLayer:m}){let{hemisphere:h,sun:g,fills:_}=t.lights,v=l?Sn():null,b=Mn();e.add(b.group);let x=n?Ut(n):null;x&&e.add(x.group);let C=n&&s?bn([...n.platform,...n.shed],s,Oe,`kx`,f&&!!d,[],[...Array(n.platform.length/3).fill(void 0),...n.shedReach??[]],[...Array(n.platform.length/3).fill(void 0),...Array(n.shed.length/3).fill(nn.decal)]):null;if(C){e.add(C.group),x?.attach(C);for(let e of[`lights-platform`,`lights-shed`])x?.group.getObjectByName(e)?.removeFromParent()}let w=n?[...Le(`platform`,n.platform,Oe,C?.radii.slice(0,n.platform.length/3)),...Le(`shed`,n.shed,Oe),...Le(`concourse`,n.concourse,.02)]:[],T,E=x?qt():null;E&&x?.attach(E);let D=new se(new u({map:ar(),color:16777215,transparent:!0,opacity:0,blending:2,depthWrite:!1,fog:!1,toneMapped:!1}));D.name=`sun-disc`,D.scale.setScalar(900),D.visible=!1;let ee=or();t.sky.add(D,ee);let O=new Map,k=new Map,A=new Map,te=null,j=new c,ne=()=>L(28,44,j.y),M=e=>e*(1-L(55,90,j.y)),N={value:0},re=new Map,ie=new Map,ae=!1,oe=null,ce=null,le=m??p,de=()=>{le?.restoreMaterials();let t=ue(e),n=t.map(e=>e.uuid).join(`,`);n!==oe&&(oe=n,ce=ve(e,t),De(ce),w.length&&(T?.(),T=je(e,w.map(e=>e.id.startsWith(`kx/platform/`)&&Te(ce,...e.pos)>.5?{...e,cover:`under-roof`}:e)))),e.getObjectByName(`track`)?.traverse(e=>{let t=e;if(t.isLineSegments)for(let e of Array.isArray(t.material)?t.material:[t.material]){let t=e;t.isLineBasicMaterial&&!A.has(t)&&A.set(t,t.color.clone())}}),e.traverse(e=>{let t=e;if(!t.isMesh)return;let n=fe(t);n&&(ie.set(t,n),t.material=ae?n.night:n.day);let r=n?.day??t.material;for(let e of Array.isArray(r)?r:[r]){let n=e,r=Hn(t.name,e.name),i=r??qn.get(e.name);if(r?.roof&&e.transparent&&(n.isMeshLambertMaterial||e.isMeshPhongMaterial)&&!O.has(e)&&(rr.has(e)||rr.set(e,e.depthWrite),O.set(e,rr.get(e))),i&&(n.isMeshLambertMaterial||r&&e.isMeshPhongMaterial)&&!nr.has(e)&&(nr.add(e),ir(n,i)),n.isMeshLambertMaterial&&!v?.owns(e)&&_e(n),f&&d&&!l&&fr.has(t.name)&&!re.has(e)){let t=e.onBeforeCompile,n=e.customProgramCacheKey,r=n.call(e);e.onBeforeCompile=(n,r)=>{t.call(e,n,r),n.uniforms.uWaverleySkylineFog=N,n.fragmentShader=n.fragmentShader.replace(`#include <common>`,`#include <common>
uniform float uWaverleySkylineFog;`).replace(`#include <fog_fragment>`,Ee.fog_fragment.replace(`gl_FragColor.rgb = mix( gl_FragColor.rgb, fogColor, fogFactor );`,`
if (uWaverleySkylineFog > 0.0 && vFogDepth > 550.0) {
  float ridge = uWaverleySkylineFog*smoothstep(550.0,950.0,vFogDepth);
  fogFactor *= 1.0-0.12*ridge;
  gl_FragColor.rgb = mix( gl_FragColor.rgb, fogColor*(1.0-0.055*ridge), fogFactor );
} else {
  gl_FragColor.rgb = mix( gl_FragColor.rgb, fogColor, fogFactor );
}`))},e.customProgramCacheKey=()=>r+`+waverley-skyline`,e.needsUpdate=!0,re.set(e,()=>{e.onBeforeCompile=t,e.customProgramCacheKey=n,e.needsUpdate=!0})}e.name===`concourse-soffit`&&(te=e);let a=e;if((n.isMeshLambertMaterial||e.isMeshPhongMaterial)&&(lr.has(a)||a.emissive.getHex()!==0)&&!k.has(a)){let e=lr.get(a);e||lr.set(a,e=a.emissive.clone()),k.set(a,e)}}});for(let[t,n]of ie){let r=t.parent;for(;r&&r!==e;)r=r.parent;r!==e&&(t.material=n.day,ie.delete(t))}E?.scan(e),v?.scan(e),le?.scan()};de();let F=null,pe=-1/0,ge={zenith:[-1,-1,-1],horizon:[-1,-1,-1],glow:-1,sunKey:``,cloud:-1,fogCloud:-1,fogEye:``},ye=new c,be=[0,1,0],I=!1,Se=new S,Ce=(e,n,r,i,a)=>{let o=t.sky.geometry,s=o.getAttribute(`position`),c=o.getAttribute(`color`),[u,d,f]=e.sun.direction,{zenith:p,horizon:m}=e.dome,h=e.glow.colour,g=e.glow.strength,_=Zn*L(.15,.85,n)*(1-r),v=(l?45:40)-j.x,y=(l?15:-150)-j.z,b=Math.max(1,Math.hypot(v,y));for(let e=0;e<s.count;e++){let t=s.getX(e),o=s.getY(e),x=s.getZ(e),S=Math.hypot(t,o,x),C=Xn(o/S),w=C**(.45+.1*n),T=Xn(C+.22*L(.14,.3,C)+.1*L(.28,.45,C)),E=w+(T-w)*r,D=r*(l?.13*T*(1-L(.26,.52,C)):.024*L(.01,.2,C)*(1-.65*L(.24,.55,C))),ee=Math.max(0,(t*u+o*d+x*f)/S),O=g*(.55*ee**24+.45*ee**3*(1-C)**4),k=bt(t/S,o/S,x/S)-.52,A=1+_*L(.02,.3,C)*Math.max(k,Qn*k),te=(t*v+x*y)/(Math.max(1,Math.hypot(t,x))*b),j=r*.052*Math.exp(-23*(1-te))*(1-L(.31,.38,C)),ne=j+(r*.009*(1-L(.414,.441,C))-j)*i,M=r*(l?.062*L(.46,.64,C)*(1-L(.65,.734,C)):.035*L(.45,.54,C)*(1-L(.55,.67,C))),N=r*a*.033*(.5-L(.319,.429,C))*L(.15,.28,C)*(1-L(.44,.52,C));Se.setRGB((m[0]+(p[0]-m[0])*E)*A+h[0]*O+ne-D+M+N,(m[1]+(p[1]-m[1])*E)*A+h[1]*O+ne*.91-D+M+N,(m[2]+(p[2]-m[2])*E)*A+h[2]*O+ne*.8-D+M+N,P),c.setXYZ(e,Se.r,Se.g,Se.b)}c.needsUpdate=!0},we=(e,t,n)=>{let r=e.moon.intensity>e.sun.intensity?e.moon:e.sun;g.position.set(r.direction[0]*700,r.direction[1]*700,r.direction[2]*700),be[0]=r.direction[0],be[1]=r.direction[1],be[2]=r.direction[2],I=!0,Yn(g.color,r.colour),g.intensity=r.intensity,g.shadow.intensity=1-L(.4,.9,n.cloud),Yn(h.color,e.hemisphere.sky),Yn(h.groundColor,e.hemisphere.ground),h.intensity=e.hemisphere.intensity,_.forEach((t,n)=>{let r=e.fills[n];r&&(Yn(t.color,r.colour),t.intensity=r.intensity)});let i=f&&d?xt(t.elevationDeg)*L(.65,.85,e.fogAmount):0,a=i>0&&!l?ne():0,s=M(a),c=i>0?`${Math.round(j.x/5)}/${Math.round(j.z/5)}/${Math.round(100*a)}/${Math.round(100*s)}`:``,u=Math.abs(e.glow.strength-ge.glow);for(let t=0;t<3;t++)u=Math.max(u,Math.abs(e.dome.zenith[t]-ge.zenith[t]),Math.abs(e.dome.horizon[t]-ge.horizon[t]));let p=`${Math.round(t.elevationDeg*4)}/${Math.round(t.azimuthDeg*2)}`;(u>.004||p!==ge.sunKey||Math.abs(n.cloud-ge.cloud)>.03||Math.abs(i-ge.fogCloud)>.004||c!==ge.fogEye)&&(Ce(e,n.cloud,i,a,s),ge.zenith=[...e.dome.zenith],ge.horizon=[...e.dome.horizon],ge.glow=e.glow.strength,ge.sunKey=p,ge.cloud=n.cloud,ge.fogCloud=i,ge.fogEye=c),ye.set(...e.sun.direction),D.position.copy(ye).multiplyScalar(4800);let m=Xn((t.elevationDeg+1.5)/2)*(1-n.cloud*.97)*(1-e.fogAmount);D.visible=m>.01;let v=D.material;v.opacity=m,Yn(v.color,[Math.min(1,e.sun.colour[0]*1.1+.15),Math.min(1,e.sun.colour[1]*1.1+.15),Math.min(1,e.sun.colour[2]*1.1+.2)]),ee.visible=e.stars>.01,ee.material.opacity=e.stars*.9,x?.setLevel(e.lampLevel*(o?1-L(...o,t.elevationDeg):1)),Me.value=e.lampLevel,xe.value=xt(t.elevationDeg),he.value=e.lampLevel;let y=e.lampLevel>.003;if(y!==ae){ae=y;for(let[e,t]of ie)e.material=ae?t.night:t.day}for(let[t,n]of k){let r=e.daylight,i=ur*e.lampLevel;t.emissive.setRGB(n.r*(r+i),n.g*(r+i*.82),n.b*(r+i*.52))}for(let[t,n]of A)t.color.copy(n).multiplyScalar(dr+.7*e.daylight);te?.color.setScalar($n*wt/e.exposure),Yn(er.sheen.value,e.dome.horizon).multiplyScalar(.55),er.wet.value=n.wet,er.fog.value=e.fogAmount,er.snowCover.value=n.snowCover,er.snowGlow.value.setRGB(.018,.012,.006).multiplyScalar(xt(t.elevationDeg));for(let[e,t]of O)e.depthWrite=t||n.snowCover>.5};return{precip:b,nightLights:x,rescan:de,state:()=>F,keyDirection:()=>I?be:null,cover:()=>ce,update(t){if(j.copy(t.camera.position),F===null||t.weather!==F.weather||t.wallMs-pe>=250){pe=t.wallMs;let e=rt(t.timeMs,r?.lat,r?.lon),n=t.weather,o=Pt(e.elevationDeg,e.azimuthDeg,{cloud:n.cloud,rain:n.rain,snow:n.snow,visibilityM:n.visibilityM},Kn),s=l||d?xt(e.elevationDeg)*L(.65,.9,o.fogAmount):0;if(s>0){let e=d??[.255,.238,.168],t=(t,n)=>[t[0]+(e[0]-t[0])*n,t[1]+(e[1]-t[1])*n,t[2]+(e[2]-t[2])*n];o.fog=t(o.fog,s),o.dome.horizon=t(o.dome.horizon,s),o.dome.zenith=t(o.dome.zenith,(f?.95:.45)*s)}if(f&&d){let t=xt(e.elevationDeg)*L(.1,.5,n.rain)*n.cloud*(1-s);for(let e of[o.dome.horizon,o.dome.zenith])for(let n=0;n<3;n++){let r=d[n]*1.1*(e===o.dome.zenith?.94:1),i=d[n]*.55;e[n]=e[n]+(r-e[n])*s+(i-e[n])*t}}if(i?.sky){let t=i.sky,r=L(t.day[0],t.day[1],e.elevationDeg)*(1-n.cloud);if(r>0){let e=(e,n)=>{let i=(e[0]+e[1]+e[2])/3;return[e[0]+(t.tint[0]*i-e[0])*n*r,e[1]+(t.tint[1]*i-e[1])*n*r,e[2]+(t.tint[2]*i-e[2])*n*r]};o.dome.horizon=e(o.dome.horizon,t.horizon),o.dome.zenith=e(o.dome.zenith,t.zenith),o.fog=e(o.fog,t.fog)}}a&&(o.lampLevel*=1-L(...a,e.elevationDeg)),v&&(me.value=s),F={timeMs:t.timeMs,sun:e,weather:n,rig:o},we(o,e,n),v?.setLevel(s,ae)}if(!F)return;let n=x?.group.getObjectByName(`lights-concourse`);if(n&&(n.visible=F.rig.lampLevel*(o?1-L(...o,F.sun.elevationDeg):1)>.01&&(F.weather.snowCover<=.001||Te(ce,t.camera.position.x,t.camera.position.y,t.camera.position.z)>.5)),e.fog instanceof y){let n=sr(_t(F.weather.visibilityM,t.camera.position.y,i?.weatherFar,i?.weatherFar===void 0?void 0:i.clear),F.weather.visibilityM,i);if(e.fog.near=n.near+((i?.fogNear??n.near)-n.near)*L(.6,.85,F.rig.fogAmount),e.fog.far=cr(n.far,t.camera.position.y,i),l){let n=xt(F.sun.elevationDeg)*L(.65,.9,F.rig.fogAmount);if(n>0){let r=Math.max(0,t.camera.position.y-40);e.fog.near+=(4+.35*r-e.fog.near)*n,e.fog.far+=(Math.max(60,F.weather.visibilityM*.8)+2.4*r-e.fog.far)*n}}if(f&&d){let n=xt(F.sun.elevationDeg)*L(.65,.9,F.rig.fogAmount);if(n>0){let r=Math.max(0,t.camera.position.y-40);e.fog.near+=(-18+.15*r-e.fog.near)*n,e.fog.far+=(Math.max(60,F.weather.visibilityM*.7)+1.7*r-e.fog.far)*n}}if(Yn(e.fog.color,F.rig.fog),f&&d){let t=xt(F.sun.elevationDeg)*L(.65,.85,F.rig.fogAmount);N.value=l?0:t*M(ne()),Se.setRGB(...F.rig.dome.horizon,P),e.fog.color.lerp(Se,t)}}e.background instanceof S&&Yn(e.background,F.rig.dome.horizon),b.update({timeS:t.wallMs/1e3,target:t.target,camera:t.camera.position,distance:t.camera.position.distanceTo(t.target),rain:F.weather.rain,snow:F.weather.snow,windMs:F.weather.windMs,daylight:F.rig.daylight})},dispose(){for(let[e,t]of ie)e.material=t.day;ie.clear();for(let[e,t]of O)e.depthWrite=t;De(null),b.dispose(),E?.dispose(),v&&(v.dispose(),me.value=0);for(let e of re.values())e();T?.(),C?.dispose(),x?.dispose(),t.sky.remove(D,ee),D.material.dispose(),ee.geometry.dispose(),ee.material.dispose()}}}function mr(e,t=!1,n=!1,r=!1,i=!1){e.onBeforeCompile=e=>{n&&(e.uniforms.uUrbanLampFog=er.fog,e.vertexShader=e.vertexShader.replace(`#include <common>`,`#include <common>
varying float vUrbanLampDistance;`).replace(`#include <project_vertex>`,`#include <project_vertex>
vUrbanLampDistance=length(cameraPosition-(modelMatrix*vec4(transformed,1.0)).xyz);`),e.fragmentShader=e.fragmentShader.replace(`#include <common>`,`#include <common>
uniform float uUrbanLampFog;
varying float vUrbanLampDistance;`)),e.fragmentShader=e.fragmentShader.replace(`#include <fog_fragment>`,Ee.fog_fragment.replace(`gl_FragColor.rgb = mix( gl_FragColor.rgb, fogColor, fogFactor );`,r?`gl_FragColor.${t?`a`:`rgb`} *= max(1.0-fogFactor,exp(-1.8*max(0.0,vFogDepth-fogNear)/max(1.0,fogFar-fogNear)));`:t?`gl_FragColor.a *= 1.0 - fogFactor;`:`gl_FragColor.rgb *= 1.0 - fogFactor;`)+(n?`
// lamp-depth-begin
gl_FragColor.rgb *= exp(-0.0045*max(0.0,vUrbanLampDistance-30.0)*uUrbanLampFog);
// lamp-depth-end${i?`
// lamp-source-extinction-begin
float sourceFog = smoothstep(0.65,0.9,uUrbanLampFog);
gl_FragColor.rgb *= exp(-0.0055*max(0.0,vUrbanLampDistance-160.0)*sourceFog);
// lamp-source-extinction-end`:``}`:``))},e.customProgramCacheKey=()=>(t?`street-lamp-fog-alpha`:`street-lamp-fog-fade`)+(n?`-depth`:``)+(r?`-source`:``)+(i?`-extinction`:``)}function hr(e){let t=e.onBeforeCompile,n=e.customProgramCacheKey;e.onBeforeCompile=(n,r)=>{t.call(e,n,r),n.vertexShader=n.vertexShader.replace(`#include <common>`,`#include <common>
uniform float uUrbanLampFog;`).replace(`gl_PointSize = size;`,`gl_PointSize = size;
// lamp-roof-core-size-begin
gl_PointSize = mix(gl_PointSize,5.0,smoothstep(0.65,0.89,uUrbanLampFog));
// lamp-roof-core-size-end`),n.fragmentShader=n.fragmentShader.replace(`#include <premultiplied_alpha_fragment>`,`// lamp-roof-core-begin
float roofCoreFog = smoothstep(0.65,0.89,uUrbanLampFog);
float roofCoreRadius = 2.0*length(gl_PointCoord-vec2(0.5));
gl_FragColor.a *= 1.0-roofCoreFog*smoothstep(0.56,1.0,roofCoreRadius);
gl_FragColor.rgb *= 1.0+2.2*roofCoreFog*(1.0-smoothstep(125.0,210.0,vUrbanLampDistance));
// lamp-roof-core-end
#include <premultiplied_alpha_fragment>`)},e.customProgramCacheKey=()=>n.call(e)+`-platform-core`}function gr(e,t,r,i,o,s,l,u=!1,d={}){let m=!!d.enhancedFog,h=m&&!!d.softFog,g=!!(d.kxOptics||d.roughReflections),_=new f;_.name=`street-lamp-weather`;let v=l?new x(1,1,1,8).rotateX(-Math.PI/2):e.geometry.clone();if(v.setAttribute(`reflectionHead`,new O(new Float32Array(o.flatMap(e=>t.slice(e*3,e*3+3))),3)),d.reflectionWidthAt&&v.setAttribute(`reflectionWidth`,new O(new Float32Array(o.map(e=>d.reflectionWidthAt(e))),1)),d.reflectionTailAt&&v.setAttribute(`reflectionTail`,new O(new Float32Array(o.map(e=>d.reflectionTailAt(e))),1)),d.reflectionRoadAt&&v.setAttribute(`reflectionRoad`,new O(new Float32Array(o.flatMap(e=>[...d.reflectionRoadAt(e)])),2)),d.reflectionRoadAt&&l){let e=o.map(e=>{let n=[...d.reflectionRoadAt(e)],r=[4*n[1],-4*n[0]];n[0]<0&&(n[0]=-n[0],n[1]=-n[1]);let i=Array.from({length:129},(i,a)=>{let o=-28+140*a/128;return en(l,t[e*3]+r[0]+n[0]*o,t[e*3+2]+r[1]+n[1]*o)[0]}),a=[0,128];for(;a.length<9;){let e=-1,t=-1;for(let n=1;n<a.length;n++){let r=a[n-1],o=a[n];for(let n=r+1;n<o;n++){let a=Math.abs(i[n]-(i[r]+(i[o]-i[r])*(n-r)/(o-r)));a>e&&(e=a,t=n)}}a.push(t),a.sort((e,t)=>e-t)}return a.map(e=>e/128)});for(let t=0;t<3;t++)v.setAttribute(`reflectionRoad`+t,new O(new Float32Array(e.flatMap(e=>e.slice(t*3,t*3+3))),3))}let y=e.geometry.getAttribute(`poolFloorWeight`);v.setAttribute(`poolFloorWeight`,new O(new Float32Array(o.map(e=>y.getX(e))),1));let b=new p({color:16777215,transparent:!0,opacity:0,depthWrite:!1,toneMapped:!1,fog:!0,blending:d.kxOptics?2:1,polygonOffset:!0,polygonOffsetFactor:-7,polygonOffsetUnits:-7});mr(b,!0);let C=b.onBeforeCompile,w=l?`\n${l?Qt:``}`:``,T=s===void 0?``:`
varying vec3 vReflectionAnchor;
uniform float uReflectionReach;`;b.onBeforeCompile=(e,t)=>{C.call(b,e,t),Object.assign(e.uniforms,F,{uLampWet:er.wet}),d.suppressSnow&&(e.uniforms.uLampSnow=er.snowCover),i&&Object.assign(e.uniforms,{uReflectionFloor:{value:i.map},uReflectionRect:{value:i.rect}}),s!==void 0&&(e.uniforms.uReflectionReach={value:s}),l&&Object.assign(e.uniforms,{uLampSurface:{value:l.map},uLampSurfaceRect:{value:l.rect}}),e.vertexShader=e.vertexShader.replace(`#include <common>`,`#include <common>${w}${T}
${d.reflectionRoadAt?`attribute vec2 reflectionRoad;
attribute vec3 reflectionRoad0;
attribute vec3 reflectionRoad1;
attribute vec3 reflectionRoad2;
varying float vReflectionRoad;`:``}${d.reflectionWidthAt?`attribute float reflectionWidth;`:``}${d.reflectionTailAt?`
attribute float reflectionTail;
varying float vReflectionTail;`:``}
attribute vec3 reflectionHead;
attribute float poolFloorWeight;
varying vec2 vReflectionUv;
varying vec3 vReflectionWorld;
varying float vReflectionFloor;
varying float vReflectionValid;`).replace(`#include <project_vertex>`,`
vec3 lampBase = ( modelMatrix * instanceMatrix * vec4( 0.0, 0.0, 0.0, 1.0 ) ).xyz;
vec3 lampHead = ( modelMatrix * vec4( reflectionHead, 1.0 ) ).xyz;
vec3 lampNormal = normalize( mat3( modelMatrix ) * vec3( -instanceMatrix[0][1] / instanceMatrix[0][0], 1.0, -instanceMatrix[2][1] / instanceMatrix[2][2] ) );
${l?`// reflection-receiver-anchor-begin
vec2 headReceiver = lampReceiver(${d.receiverAnchor===`base`?`lampBase`:`lampHead`}.xz);
lampBase.y = headReceiver.x + 0.012;
// reflection-receiver-anchor-end
`:``}vec3 reflectionCentre;
// reflection-project-begin${$t}
// reflection-project-end
${s===void 0?``:`// reflection-local-begin
reflectionValid *= 1.0-step(uReflectionReach+6.5,length(reflectionCentre.xz-lampBase.xz));
// reflection-local-end
`}vReflectionValid = reflectionValid${l?` * smoothstep(0.0,0.5,headReceiver.y)`:``};${s===void 0?``:`
vReflectionAnchor = lampBase;`}
vec3 along = cameraPosition - reflectionCentre;
along -= lampNormal * dot( along, lampNormal );
along = normalize( along + vec3( 0.00001, 0.0, 0.00001 ) );
vec3 across = normalize( vec3( lampNormal.y * along.z - lampNormal.z * along.y, lampNormal.z * along.x - lampNormal.x * along.z, lampNormal.x * along.y - lampNormal.y * along.x ) );
float lampHeight = max( 1.0, dot( lampHead - lampBase, lampNormal ) );
float streakLength = min( 12.0, 1.5 + 0.8 * lampHeight + 0.08 * length( cameraPosition - reflectionCentre ) );${u?`
float streakWidth = 0.45;
// reflection-urban-shape-begin
streakLength = min(32.0,12.0+lampHeight+0.08*length(cameraPosition-reflectionCentre));
streakWidth = 0.30+0.02*min(lampHeight,12.0);
// reflection-urban-shape-end
// reflection-urban-frame-begin
// A rough wet surface reflects over the run from the source foot to its
// mirror lobe. At a low eye height that lobe alone is below the frame.
vec3 sourceFoot = lampHead-lampNormal*dot(lampHead-lampBase,lampNormal);
float sourceRun = max(0.0,dot(reflectionCentre-sourceFoot,along));
reflectionCentre -= along*sourceRun*0.5;
streakLength = min(${d.reflectionTailAt?`mix(80.0,140.0,step(0.001,reflectionTail))`:d.roughReflections?`140.0`:`80.0`},max(streakLength,sourceRun+16.0));${d.reflectionTailAt?`
// reflection-road-tail-begin
// Extend only the eye-facing rough tail, retaining the source-foot end.
// Receiver/snow/finite-distance clipping still applies to every fragment.
reflectionCentre += along*reflectionTail*0.5;
streakLength += reflectionTail;
vReflectionTail = step(0.001,reflectionTail);
// reflection-road-tail-end`:``}
// reflection-urban-frame-end${d.reflectionRoadAt?`
// reflection-road-frame-begin
if (length(reflectionRoad)>0.5) {
  // Uphill roads can be visible above the eye. The local wet height/mask and
  // ordinary depth test decide visibility, not an infinite tangent plane.
  along = normalize(vec3(reflectionRoad.x,0.0,reflectionRoad.y));
  along *= mix(-1.0,1.0,step(0.0,dot(along,cameraPosition-sourceFoot)));
  across = vec3(along.z,0.0,-along.x);
  reflectionCentre = vec3(lampHead.x,headReceiver.x,lampHead.z)+4.0*vec3(reflectionRoad.y,0.0,-reflectionRoad.x)+along*42.0;
  streakLength = 140.0;
  reflectionValid = 1.0;
  vReflectionValid = smoothstep(0.0,0.5,headReceiver.y);
}
// reflection-road-frame-end`:``}`:``}
${u?`float roughWidth = streakWidth;
// reflection-rough-width-begin
// A rough wet receiver spreads a distant light across more paving. Retain
// the narrow source kernel, adding a blurred lobe around it in world metres.
roughWidth = max(streakWidth,${d.roughReflections?`0.55+0.014*min(length(cameraPosition-reflectionCentre),400.0)`:`0.9+0.012*min(length(cameraPosition-reflectionCentre),200.0)`});
// reflection-rough-width-end${d.reflectionRoadAt?`
if(length(reflectionRoad)>0.5)roughWidth *= 2.4;`:``}${d.reflectionWidthAt?`
// reflection-source-width-begin
roughWidth *= reflectionWidth;
// reflection-source-width-end`:``}
// Keep a rough lobe from swelling at the end closest to the eye. The source
// still broadens with distance, but its angular width stays bounded along it.
float streakDepth = max(1.0,-(viewMatrix*vec4(reflectionCentre,1.0)).z);
float vertexDepth = max(1.0,-(viewMatrix*vec4(reflectionCentre+along*position.z*streakLength,1.0)).z);
// reflection-rough-perspective-begin
roughWidth *= clamp(vertexDepth/streakDepth,0.15,1.0);
// reflection-rough-perspective-end
${d.reflectionRoadAt?`vec3 reflectionPointA = reflectionCentre-along*streakLength*0.5;
vec3 reflectionPointB = reflectionCentre+along*streakLength*0.5;
if(length(reflectionRoad)>0.5){reflectionPointA.y=lampReceiver(reflectionPointA.xz).x+0.07;reflectionPointB.y=lampReceiver(reflectionPointB.xz).x+0.07;}
vec4 reflectionEndA = projectionMatrix*viewMatrix*vec4(reflectionPointA,1.0);
vec4 reflectionEndB = projectionMatrix*viewMatrix*vec4(reflectionPointB,1.0);`:`vec4 reflectionEndA = projectionMatrix*viewMatrix*vec4(reflectionCentre-along*streakLength*0.5,1.0);
vec4 reflectionEndB = projectionMatrix*viewMatrix*vec4(reflectionCentre+along*streakLength*0.5,1.0);`}
// reflection-resolve-begin
// Subpixel runs at the horizon read as a horizontal band, not a reflection.
float verticalSpan = abs(reflectionEndA.y/reflectionEndA.w-reflectionEndB.y/reflectionEndB.w);
reflectionValid *= smoothstep(${d.roughReflections?`0.008,0.024`:`0.012,0.035`},verticalSpan);
// reflection-resolve-end
vReflectionValid *= reflectionValid;
`:``}
${d.reflectionRoadAt?`vReflectionRoad = step(0.5,length(reflectionRoad));
`:``}vReflectionUv = position.xz * 2.0;
vReflectionFloor = poolFloorWeight;
vReflectionWorld = reflectionCentre + across * position.x * ${u?`roughWidth`:`( 0.45 + 0.05 * lampHeight )`} + along * position.z * streakLength;
${d.reflectionRoadAt?`
// reflection-road-drape-begin
if(length(reflectionRoad)>0.5){
  float roadU = reflectionRoad0.x;
  ${Array.from({length:8},(e,t)=>`if(position.z>${(-.5+(t+.5)/8).toFixed(5)})roadU=reflectionRoad${Math.floor((t+1)/3)}.${`xyz`[(t+1)%3]};`).join(`
  `)}
  vReflectionWorld = reflectionCentre+across*position.x*roughWidth+along*(roadU-0.5)*streakLength;
  vReflectionUv.y = 2.0*roadU-1.0;
}
// reflection-road-drape-end`:``}${l?`// reflection-receiver-vertex-begin
vec2 vertexReceiver = lampReceiver(vReflectionWorld.xz);
${d.roughReflections?``:`if (vertexReceiver.y > 0.001) `}vReflectionWorld.y = vertexReceiver.x + ${d.reflectionTailAt?`mix(0.012,0.07,vReflectionTail)`:`0.012`};
// reflection-receiver-vertex-end
`:``}vec4 mvPosition = viewMatrix * vec4( vReflectionWorld, 1.0 );
gl_Position = projectionMatrix * mvPosition;${s===void 0?``:`
if (vReflectionValid < 0.001) gl_Position = vec4(2.0,2.0,2.0,1.0);`}`),e.fragmentShader=e.fragmentShader.replace(`#include <common>`,`#include <common>${w}${T}${d.reflectionRoadAt?`
varying float vReflectionRoad;`:``}${d.reflectionTailAt?`
varying float vReflectionTail;`:``}
varying vec2 vReflectionUv;
varying vec3 vReflectionWorld;
varying float vReflectionFloor;
varying float vReflectionValid;
uniform float uLampWet;
${d.suppressSnow?`uniform float uLampSnow;`:``}
${ge}
${i?`uniform sampler2D uReflectionFloor;
uniform vec4 uReflectionRect;`:``}`).replace(`#include <opaque_fragment>`,`#include <opaque_fragment>
float reflectionOpen = 1.0 - coverGroundAt( vReflectionWorld );
${i?`reflectionOpen *= mix( 1.0, ${Yt(`texture2D( uReflectionFloor, ( vReflectionWorld.xz - uReflectionRect.xy ) * uReflectionRect.zw ).r`)}, vReflectionFloor );`:``}
gl_FragColor.a *= vReflectionValid;
${s===void 0?``:`// reflection-footprint-begin
float sourceDistance = length(vReflectionWorld.xz-vReflectionAnchor.xz);
reflectionOpen *= 1.0-smoothstep(0.65*uReflectionReach,uReflectionReach,sourceDistance);
// reflection-footprint-end
`}${l?`// reflection-receiver-clip-begin
vec2 receiver = lampReceiver(vReflectionWorld.xz);
float onSurface = 1.0-smoothstep(0.04,0.16,abs(vReflectionWorld.y-receiver.x-0.012));
reflectionOpen *= receiver.y*onSurface;${d.reflectionRoadAt?`
reflectionOpen *= mix(1.0,1.0-smoothstep(0.04,0.15,abs(vReflectionWorld.y-receiver.x)),vReflectionRoad);`:``}
// reflection-receiver-clip-end
`:``}// reflection-alpha-begin
// Three longitudinal Gaussian taps give a continuous, slightly blurred streak.
float blurY0 = vReflectionUv.y - 0.12;
float blurY1 = vReflectionUv.y + 0.12;
float streakY = 0.5 * exp( -${u?`0.8`:`2.5`} * vReflectionUv.y * vReflectionUv.y ) + 0.25 * exp( -${u?`0.8`:`2.5`} * blurY0 * blurY0 ) + 0.25 * exp( -${u?`0.8`:`2.5`} * blurY1 * blurY1 );
float streak = exp( -${u?g?`1.2`:`3.2`:`10.0`} * vReflectionUv.x * vReflectionUv.x ) * streakY;
gl_FragColor.a *= ${d.reflectionTailAt?`mix(0.8,1.0,vReflectionTail)`:`0.8`} * smoothstep( 0.45, 0.85, uLampWet ) * reflectionOpen * streak;
// reflection-alpha-end${d.suppressSnow?`
// reflection-snow-begin
gl_FragColor.a *= 1.0-smoothstep(0.02,0.20,uLampSnow);
// reflection-snow-end`:``}${s===void 0?``:`
// reflection-edge-begin
gl_FragColor.a *= (1.0-smoothstep(0.65,1.0,abs(vReflectionUv.x)))*(1.0-smoothstep(${d.roughReflections?`0.85`:`0.65`},1.0,abs(vReflectionUv.y)));
// reflection-edge-end`}${u?`
// reflection-breakup-begin
float seed = dot(vReflectionAnchor.xz,vec2(0.37,0.73));
${g?`// ${d.kxOptics?`reflection-kx-roughness`:`reflection-roughness`}-begin
// Unequal wet segments, tapered tips and wandering soft sides replace the
// former shallow horizontal bars inside a parallel-sided post silhouette.
float wetSeed = dot(vReflectionAnchor.xz,vec2(0.37,0.73));
float wetY = vReflectionUv.y;
float wetTaper = ${d.roughReflections?`0.12+0.88*pow(max(0.0,0.5-0.5*wetY),0.60)`:`0.10+0.90*pow(max(0.0,1.0-wetY*wetY),1.75)`};
float wetWander = ${d.roughReflections?`0.035`:`0.10`}*sin(9.0*wetY+wetSeed);
float wetAcross = (vReflectionUv.x-wetWander)/wetTaper;
float wetSegments = 0.5+0.5*sin(${d.roughReflections?`7.0`:`13.0`}*wetY+wetSeed+2.0*sin(4.3*wetY-wetSeed))*sin(5.7*wetY-wetSeed);
gl_FragColor.a *= exp(-1.4*wetAcross*wetAcross)*(${d.roughReflections?d.reflectionTailAt?`mix(0.12,0.24,vReflectionTail)+mix(0.88,0.76,vReflectionTail)*smoothstep(0.18,0.82,wetSegments)`:`0.12+0.88*smoothstep(0.18,0.82,wetSegments)`:`0.035+0.965*smoothstep(0.28,0.75,wetSegments)`});
// ${d.kxOptics?`reflection-kx-roughness`:`reflection-roughness`}-end`:`float puddles = 0.5+0.5*sin(19.0*vReflectionUv.y+seed+3.0*vReflectionUv.x)*sin(7.0*vReflectionUv.y-seed);
gl_FragColor.a *= 0.42+0.58*smoothstep(0.15,0.8,puddles);`}
// reflection-breakup-end${d.reflectionRoadAt?`
gl_FragColor.a = mix(gl_FragColor.a,min(0.65,8.0*gl_FragColor.a),vReflectionRoad);`:``}`:``}`)},b.customProgramCacheKey=()=>`lamp-wet-reflection-${!!i}${s===void 0?``:`-finite`}${l?`-receiver`:``}${u?`-broken`:``}${m?`-scatter`:``}${d.receiverAnchor===`base`?`-base-anchor`:``}${d.suppressSnow?`-snow-free`:``}${d.reflectionWidthAt?`-source-width`:``}${d.kxOptics?`-kx`:``}${d.roughReflections?`-rough`:``}${d.reflectionTailAt?`-road-tail`:``}${d.reflectionRoadAt?`-road-frame`:``}`;let E=new n(v,b,o.length),D=new a,ee=new S;o.forEach((t,n)=>{e.getMatrixAt(t,D),E.setMatrixAt(n,D),e.instanceColor&&(e.getColorAt(t,ee),E.setColorAt(n,ee.multiplyScalar(d.roughReflections?3.625:2.5)))}),E.name=`street-lamp-reflections`,E.raycast=()=>{},E.frustumCulled=!1,E.renderOrder=4.1,E.visible=!1,o.length&&_.add(E);let k=r.geometry,A=k.getAttribute(`position`),te=k.getAttribute(`color`),j=k.getAttribute(`lampHaloScale`),ne=new Map;if(m&&d.mastHaze&&j)for(let e=0;e<A.count;e++){if(j.getX(e)<1.5)continue;let t=`${A.getX(e)},${A.getZ(e)}`,n=ne.get(t);n?(n.point.y+=A.getY(e),n.count++):ne.set(t,{point:new c().fromBufferAttribute(A,e),colour:new c().fromBufferAttribute(te,e),scale:j.getX(e),count:1})}let M=[...ne.values()];M.forEach(e=>e.point.y/=e.count);let N=d.kxOptics?M:[],re=A.count*2+M.length+N.length,ie=new Float32Array(re),P=new Float32Array(re*3),ae=new Float32Array(re*3);if(P.set(A.array),P.set(A.array,A.count*3),ae.set(te.array),ae.set(te.array,A.count*3),ie.fill(1,A.count,A.count*2+M.length),M.forEach((e,t)=>{P.set(e.point.toArray(),A.count*6+t*3),ae.set(e.colour.toArray(),A.count*6+t*3)}),N.forEach((e,t)=>{let n=(A.count*2+M.length+t)*3;P.set(e.point.toArray(),n),ae.set(e.colour.toArray(),n)}),k.setAttribute(`position`,new oe(P,3)),k.setAttribute(`color`,new oe(ae,3)),k.setAttribute(`lampFogHalo`,new oe(ie,1)),d.boundedFog){let e=new Set,t=new Float32Array(re);for(let n=0;n<A.count;n++){let r=`${A.getX(n)},${A.getY(n)},${A.getZ(n)}`;t[n]=t[n+A.count]=Number(!e.has(r)),e.add(r)}k.setAttribute(`lampFogWeight`,new oe(t,1))}if(j){let e=new Float32Array(re);e.set(j.array),e.set(j.array,j.count),M.forEach((t,n)=>{e[j.count*2+n]=t.scale*(d.kxOptics?1.65:1.15)}),N.forEach((t,n)=>{e[j.count*2+M.length+n]=t.scale*4.32}),k.setAttribute(`lampHaloScale`,new oe(e,1))}if(M.length){let e=new Float32Array(re);e.fill(1,A.count*2,A.count*2+M.length),k.setAttribute(`lampFogHaze`,new oe(e,1))}if(N.length){let e=new Float32Array(re);e.fill(1,A.count*2+M.length),k.setAttribute(`lampFogCore`,new oe(e,1))}let se=r.material.onBeforeCompile;if(r.material.onBeforeCompile=(e,t)=>{se.call(r.material,e,t),e.uniforms.uLampFog=er.fog,e.vertexShader=e.vertexShader.replace(`#include <common>`,`#include <common>\nattribute float lampFogHalo;\nvarying float vLampFogHalo;\nuniform float uLampFog;${m?`
varying float vLampFogDistance;
varying float vLampFogMast;`:``}${M.length?`
attribute float lampFogHaze;
varying float vLampFogHaze;`:``}${N.length?`
attribute float lampFogCore;
varying float vLampFogCore;`:``}`).replace(`gl_PointSize = size;`,`vLampFogHalo = lampFogHalo;
${M.length?`vLampFogHaze = lampFogHaze;`:``}${N.length?`
vLampFogCore = lampFogCore;`:``}
// lamp-fog-size-begin
gl_PointSize = size * mix( 1.0, ${m?(d.fogHaloSpread??9).toFixed(1):`4.2`}, lampFogHalo );
// lamp-fog-size-end`).replace(`#include <logdepthbuf_vertex>`,`// lamp-fog-screen-begin
${m?`vLampFogDistance = length(cameraPosition-(modelMatrix*vec4(position,1.0)).xyz);\nvLampFogMast = ${j?`step(1.5,lampHaloScale)`:`0.0`};`:``}
gl_PointSize = max( gl_PointSize, 16.0 * lampFogHalo * uLampFog${m?` * (1.0+1.25*uLampFog)`:``} );${h?`
gl_PointSize *= 1.0+0.45*lampFogHalo*smoothstep(0.65,0.9,uLampFog)*(1.0-vLampFogMast);
// lamp-city-air-size-begin
// A 52px sprite has no samples at 30px from its head. Give city mist a
// resolved angular footprint; keep clear heads and the mast core unchanged.
float cityAir = smoothstep(0.65,0.9,uLampFog)*lampFogHalo;
gl_PointSize = mix(gl_PointSize,max(gl_PointSize,96.0),cityAir*(1.0-vLampFogMast));${M.length?`
gl_PointSize *= 1.0+0.12*cityAir*vLampFogHaze;`:``}
// lamp-city-air-size-end`:``}
// lamp-fog-screen-end
#include <logdepthbuf_vertex>`),e.fragmentShader=e.fragmentShader.replace(`#include <common>`,`#include <common>\nvarying float vLampFogHalo;${m?`
varying float vLampFogDistance;
varying float vLampFogMast;`:``}`),h&&(e.fragmentShader=e.fragmentShader.replace(`#include <map_particle_fragment>`,`float lampAirAlpha = diffuseColor.a;
#include <map_particle_fragment>`)),M.length&&(e.fragmentShader=e.fragmentShader.replace(`#include <common>`,`#include <common>\nvarying float vLampFogHaze;${N.length?`
varying float vLampFogCore;`:``}`).replace(`#include <map_particle_fragment>`,`float hazeSourceAlpha = diffuseColor.a;
#include <map_particle_fragment>
// The volume has its own analytic soft edge; the bright-head texture remains
// on the original and ordinary fog samples.
diffuseColor.a = mix(diffuseColor.a,hazeSourceAlpha,${N.length?`max(vLampFogHaze,vLampFogCore)`:`vLampFogHaze`});`)),e.fragmentShader=e.fragmentShader.replace(`#include <common>`,`#include <common>
uniform float uLampFog;`).replace(`#include <opaque_fragment>`,`#include <opaque_fragment>
// lamp-fog-begin
gl_FragColor.a *= mix( 1.0, 0.22 * uLampFog, vLampFogHalo );
// lamp-fog-end${m?`
// lamp-fog-scatter-begin
// Desaturate only the wider scattered light towards a warm grey, preserving
// the sodium colour. Dense air removes distant sources rather than painting
// fog-coloured sprite rectangles in front of the city.
float scatter = vLampFogHalo*uLampFog;
gl_FragColor.rgb = mix(gl_FragColor.rgb,gl_FragColor.rgb*vec3(1.2,0.85,0.45)+vec3(0.15,0.12,0.08),0.85*scatter);
gl_FragColor.a *= exp(-0.0035*max(0.0,vLampFogDistance-35.0)*uLampFog);
// lamp-fog-scatter-end
// lamp-fog-mast-profile-begin
float mastScatterAlpha = gl_FragColor.a;
// lamp-fog-mast-begin
// Multiple points describe one LED strip. Suppress their overlapping bright
// centres, retaining the warm outer skirt instead of shrinking its diameter.
float mastSkirt = smoothstep(0.15,0.55,2.0*length(gl_PointCoord-vec2(0.5)));
gl_FragColor.a *= mix(1.0,mix(0.10,1.0,mastSkirt),vLampFogMast*vLampFogHalo*uLampFog);
// lamp-fog-mast-end
// A broad skirt needs a filled core: their combined radial response must
// fall from the head, rather than exposing the skirt as a hollow ring.
// Lower both lobes together to bound the overlapping LED-strip peak.
float mastFog = vLampFogMast*vLampFogHalo*uLampFog;
gl_FragColor.a = mix(gl_FragColor.a,0.35*(gl_FragColor.a+0.55*mastScatterAlpha*(1.0-mastSkirt)),mastFog);
gl_FragColor.rgb *= mix(vec3(1.0),vec3(1.1,1.0,0.8),mastFog);
// lamp-fog-mast-profile-end${M.length?`
// lamp-mast-haze-begin
float hazeRadius = 2.0*length(gl_PointCoord-vec2(0.5));
float hazeProfile = (1.30*exp(-12.0*hazeRadius*hazeRadius)+0.12*exp(-1.45*hazeRadius*hazeRadius))*(1.0-smoothstep(0.85,1.0,hazeRadius));
gl_FragColor.a = mix(gl_FragColor.a,mastScatterAlpha*hazeProfile,vLampFogHaze);
// lamp-mast-haze-end${d.kxOptics?`
// lamp-kx-haze-begin
float kxHazeProfile = (0.88*exp(-4.7*hazeRadius*hazeRadius)+0.12*exp(-1.1*hazeRadius*hazeRadius))*(1.0-smoothstep(0.85,1.0,hazeRadius));
gl_FragColor.a = mix(gl_FragColor.a,mastScatterAlpha*kxHazeProfile,vLampFogHaze);
gl_FragColor.rgb *= mix(vec3(1.0),vec3(1.3,1.25,0.85),vLampFogHaze);
// Restore only the inner 10–30px energy. The established 60–120px air tail
// and overlapping strip alpha stay bounded; there is no cut-out at the head.
gl_FragColor.rgb *= 1.0+vLampFogHaze*0.22*exp(-90.0*hazeRadius*hazeRadius);
// lamp-kx-haze-end${N.length?`
// lamp-kx-core-begin
float coreRadius = 2.0*length(gl_PointCoord-vec2(0.5));
float coreProfile = exp(-6.0*coreRadius*coreRadius)*(1.0-smoothstep(0.85,1.0,coreRadius));
float coreFog = smoothstep(0.65,0.9,uLampFog);
gl_FragColor.a = mix(gl_FragColor.a,0.16*mastScatterAlpha*coreFog*coreProfile,vLampFogCore);
// lamp-kx-core-end`:``}`:``}`:``}`:``}`)},h){let e=r.material.onBeforeCompile;r.material.onBeforeCompile=(t,n)=>{e.call(r.material,t,n),t.fragmentShader=t.fragmentShader.replace(`#include <tonemapping_fragment>`,`// lamp-air-profile-begin
float airRadius = 2.0*length(gl_PointCoord-vec2(0.5));
float airFog = smoothstep(0.65,0.9,uLampFog)*vLampFogHalo*(1.0-vLampFogMast);
float airProfile = 0.32*exp(-3.2*airRadius*airRadius)*(1.0-smoothstep(0.80,1.0,airRadius));
float airDepth = exp(-0.0065*max(0.0,vLampFogDistance-50.0));
gl_FragColor.a = mix(gl_FragColor.a,lampAirAlpha*airProfile*airDepth,airFog);
// lamp-air-profile-end${M.length?`
// lamp-city-mast-air-begin
// One broad volume and one inner lobe per strip, not seven overlapping
// strip samples. Add light to the accepted profiles, with no hollow centre.
float cityMastRadius = 2.0*length(gl_PointCoord-vec2(0.5));
float cityMastAir = (0.025*vLampFogHaze*exp(-3.0*cityMastRadius*cityMastRadius)${N.length?`+0.065*vLampFogCore*exp(-6.0*cityMastRadius*cityMastRadius)`:``})*(1.0-smoothstep(0.80,1.0,cityMastRadius));
gl_FragColor.a += lampAirAlpha*cityMastAir*smoothstep(0.65,0.9,uLampFog)*exp(-0.007*max(0.0,vLampFogDistance-50.0));
gl_FragColor.rgb *= 1.0+0.30*max(vLampFogHaze,${N.length?`vLampFogCore`:`0.0`})*smoothstep(0.65,0.9,uLampFog)*exp(-6.0*cityMastRadius*cityMastRadius);
// lamp-city-mast-air-end`:``}
#include <tonemapping_fragment>`)}}r.material.customProgramCacheKey=()=>(j?`lamp-fog-scattering-strip`:`lamp-fog-scattering`)+(m?`-wide-${d.fogHaloSpread??9}`:``)+(M.length?`-mast-haze`:``)+(d.kxOptics?`-kx`:``)+(d.lightFog?`-source`:``)+(h?`-soft-air-2`:``);let ce=r.material,le=h&&(d.boundedFog||N.length||d.waverleyStreetFog)?ce.clone():null;if(le){let e=ce.onBeforeCompile,t=d.boundedFog===`wv`,n=t?`(1.0-smoothstep(-0.8,0.0,vLampFogViewHeight))`:`(1.0-smoothstep(-2.5,-0.9,vLampFogViewHeight))`,r=t?`46.0`:`52.0`,i=`(1.0-smoothstep(${t?`18.0`:`25.0`},${r},vLampFogDistance))*${n}`;le.onBeforeCompile=(a,o)=>{if(e.call(ce,a,o),d.boundedFog){a.uniforms.uPlatformLampNight=xe;let e=o?.getContext();a.uniforms.uRoofFogPointLimit={value:e?.getParameter(e.ALIASED_POINT_SIZE_RANGE)?.[1]??511},a.vertexShader=a.vertexShader.replace(`#include <common>`,`#include <common>
attribute float lampFogWeight;
uniform float uPlatformLampNight;
uniform float uRoofFogPointLimit;
varying float vLampFogWeight;
varying float vLampFogViewHeight;
varying float vRoofFogPointSize;`).replace(`#include <fog_vertex>`,`#include <fog_vertex>
vLampFogWeight = lampFogWeight;`).replace(`#include <logdepthbuf_vertex>`,`// lamp-roof-spread-begin
// Runs after the shared screen sizing above, before the depth include.
vLampFogViewHeight = cameraPosition.y-(modelMatrix*vec4(position,1.0)).y;
float roofLampSpread = ${i}*smoothstep(0.65,0.89,uLampFog)*uPlatformLampNight;
gl_PointSize *= 1.0+${t?`0.24`:`0.32`}*roofLampSpread*(1.0-lampFogHalo);
vRoofFogPointSize = min(gl_PointSize,uRoofFogPointLimit);
// lamp-roof-spread-end
#include <logdepthbuf_vertex>`),a.fragmentShader=a.fragmentShader.replace(`#include <common>`,`#include <common>
uniform float uPlatformLampNight;
varying float vLampFogWeight;
varying float vLampFogViewHeight;
varying float vRoofFogPointSize;`)}d.waverleyStreetFog&&(a.vertexShader=a.vertexShader.replace(`#include <common>`,`#include <common>
varying float vLampFrontageFog;`).replace(`#include <fog_vertex>`,`#include <fog_vertex>
// lamp-edinburgh-frontage-vertex-begin
vec3 frontageLamp = (modelMatrix*vec4(position,1.0)).xyz;
// Princes Street east end and the northern North Bridge approach overlap
// in this view. The same fittings may contribute to both street batches.
vLampFrontageFog = smoothstep(72.0,83.0,frontageLamp.x)*(1.0-smoothstep(124.0,150.0,frontageLamp.x))
  * smoothstep(-175.0,-150.0,frontageLamp.z)*(1.0-smoothstep(-30.0,-14.0,frontageLamp.z))
  * smoothstep(12.0,32.0,frontageLamp.z-cameraPosition.z);
// lamp-edinburgh-frontage-vertex-end`),a.fragmentShader=a.fragmentShader.replace(`#include <common>`,`#include <common>
varying float vLampFrontageFog;`)),a.fragmentShader=a.fragmentShader.replace(`#include <premultiplied_alpha_fragment>`,`${d.boundedFog?`
// lamp-roof-scatter-begin
// Screen blending adds the scattered light into the remaining display
// headroom. Overlapping samples compose to 1-exp(-sum(optical depth)).
// The tighter head aureole stays distinct from the wide fog scatter.
float roofGain = ${t?`mix(0.85,1.90,smoothstep(3.0,10.0,vLampFogViewHeight))`:`0.72`};
float roofLampNear = ${i};
float headGain = 0.58;${t?`
// Resolve the close downlight under a pendant without increasing the broad
// roof scatter or the distant pendant cluster at the end of the platform.
vec2 pendantOffset = 2.0*(gl_PointCoord-vec2(0.5));
headGain += 2.85*roofLampNear*exp(-9.0*dot(pendantOffset,pendantOffset));`:``}
// A wider aureole uses less optical depth at its centre, leaving headroom
// for the physical emitter and the screen-blended shoulders of its neighbours.
float peakLoss = ${t?`0.025+0.045*smoothstep(12.0,18.0,vLampFogDistance)`:`0.07`};
headGain *= 1.0-peakLoss*roofLampNear*smoothstep(0.65,0.89,uLampFog)*uPlatformLampNight;
float roofScatter = vLampFogWeight * gl_FragColor.a * mix(headGain,roofGain,vLampFogHalo);
// Add optical depth to the wide point in raster pixels. Reserve the centre
// for the steep head profile and let the shoulder fade inside the point.
float roofShoulder = smoothstep(0.65,0.89,uLampFog)*uPlatformLampNight*vLampFogHalo
  *(1.0-smoothstep(33.0,${r},vLampFogDistance))*${n};
if (roofShoulder > 0.0) {
  float roofRadius = length(gl_PointCoord-vec2(0.5));
  float shoulderPx = roofRadius*vRoofFogPointSize;
  float shoulderSq = shoulderPx*shoulderPx;
  ${t?`// The nearest pendant has less display headroom and a steeper shoulder.
  float closePendant = 1.0-smoothstep(9.0,18.0,vLampFogDistance);`:``}
  float shoulderGain = ${t?`mix(0.112,0.163,closePendant)+0.56*closePendant*exp(-0.0017*shoulderSq)`:`0.145`};
  float shoulderProfile = (1.0-exp(-0.014*shoulderSq))*exp(-0.000105*shoulderSq)
    *(1.0-smoothstep(42.0,70.0,shoulderPx))*(1.0-smoothstep(0.40,0.5,roofRadius));
  roofScatter += vLampFogWeight*lampAirAlpha*roofShoulder*shoulderGain*shoulderProfile;
}
gl_FragColor.rgb = vec3(1.0)-exp(-roofScatter*gl_FragColor.rgb);
// lamp-roof-scatter-end`:``}${d.waverleyStreetFog?`
// lamp-edinburgh-frontage-fog-begin
gl_FragColor.a *= 1.0-0.58*vLampFrontageFog*vLampFogHalo;
// lamp-edinburgh-frontage-fog-end`:``}${N.length?`
// lamp-mast-capsule-begin
// Scatter along the physical LED strip, including its upper end. The old
// round core was centred halfway down it; gain there clipped rather than
// lighting the head's 10–30px shoulders. Keep its existing central peak.
vec2 capsulePoint = 2.0*(gl_PointCoord-vec2(0.5));
float capsuleCentre = length(capsulePoint);
capsulePoint.y = max(0.0,abs(capsulePoint.y)-0.48);
float capsuleRadius = length(capsulePoint);
// Keep the strip profile at the head. Add a compact lobe in its centre
// and let both increments fall away before the surrounding veil.
float capsuleProfile = 0.19*exp(-6.0*capsuleRadius*capsuleRadius)+0.32*exp(-10.5*capsuleCentre*capsuleCentre)
  +0.18*exp(-42.0*capsuleCentre*capsuleCentre);
float capsuleAir = capsuleProfile*lampAirAlpha*smoothstep(0.65,0.9,uLampFog)*(1.0-smoothstep(0.44,0.65,capsuleCentre));
capsuleAir *= exp(-0.007*max(0.0,vLampFogDistance-50.0));
gl_FragColor.a = mix(gl_FragColor.a,max(gl_FragColor.a,capsuleAir),vLampFogCore);
gl_FragColor.a *= 1.0-0.42*vLampFogHaze*smoothstep(0.12,0.30,capsuleCentre);
// lamp-mast-capsule-end`:``}
#include <premultiplied_alpha_fragment>`)},d.boundedFog&&(le.blending=5,le.blendSrc=201,le.blendDst=203,le.blendSrcAlpha=200,le.blendDstAlpha=201),le.customProgramCacheKey=()=>ce.customProgramCacheKey()+(d.boundedFog?`-roof-scatter-${d.boundedFog}`:``)+(d.waverleyStreetFog?`-edinburgh-frontage-fog`:``)+(N.length?`-strip-capsule`:``)}return{group:_,triangles:o.length*v.index.count/3,draws:Number(o.length>0),setLevel(e){b.opacity=e,E.visible=e>.01&&er.wet.value>.45&&(!d.suppressSnow||er.snowCover.value<.2),le&&(le.opacity=ce.userData.haloFullOpacity??ce.opacity,r.material=e>.01&&er.fog.value>.65?le:ce)},dispose(){r.material=ce,le?.dispose(),E.dispose(),v.dispose(),b.dispose(),_.removeFromParent()}}}var _r={[be.sodium]:Ye(`hps`),[be.warm]:Ye(`led-3000`),[be.cool]:Ye(`led-4000`)},vr=1.72,yr=Ye(`lps`);function br(e,t,n,r,i){let a=(e,t,n)=>[Math.cos(n*Math.PI/3)*e,t,Math.sin(n*Math.PI/3)*e];for(let o=0;o<6;o++){let s=(o+.5)*Math.PI/3;e.poly([a(t,0,o),a(t,0,o+1),a(n,r,o+1),a(n,r,o)],void 0,{facing:[Math.cos(s),0,Math.sin(s)],color:i})}}function xr(){let e=new we({colored:!0,uv:!1});return br(e,.11,.07,8,I(2830131)),e.box([vr/2,8.1,0],[vr,.07,.07],{rotZ:.06,color:I(2830131)}),e.box([vr,8.2,0],[.8,.1,.3],{color:I(5593954)}),e.build()}var Sr=[8.2,11.8];function Cr(){let e=new we({colored:!0,uv:!1});return br(e,.15,.13,12,I(9278619)),e.box([0,(Sr[0]+Sr[1])/2,0],[.2,Sr[1]-Sr[0],.2],{color:I(14279402)}),e.build()}function wr(e){let t=e.height/8,n=e.mast?0:vr*t;return[e.x+Math.cos(e.yaw)*n,e.y+(e.mast?0:8.12*t),e.z-Math.sin(e.yaw)*n]}function Tr(e){let t=[];for(let n=Sr[0];n<=Sr[1]+1e-6;n+=.6)t.push([e.x,e.y+n,e.z]);return t}var Er=.07,Dr;function Or(){if(Dr!==void 0)return Dr;if(Dr=null,typeof document<`u`){let e=document.createElement(`canvas`);e.width=e.height=128;let t=e.getContext(`2d`);if(t){let n=t.createRadialGradient(64,64,0,64,64,64);for(let e of[0,.1,.2,.3,.45,.6,.8,1]){let t=e*2;n.addColorStop(e,`rgba(255,255,255,${(e===1?0:(1/Math.sqrt(1+t*t))**3).toFixed(3)})`)}t.fillStyle=n,t.fillRect(0,0,128,128),Dr=new g(e),Dr.colorSpace=P}}return Dr}var kr=5,Ar=`
float lampCoreDiameter( float nearSize, float farSize, float depth ) {
  return mix( nearSize, farSize, smoothstep( 75.0, 260.0, depth ) );
}
`,jr=`
float lampCoreProfile( vec2 uv, vec2 shape ) {
  float radius = length( ( uv - 0.5 ) * 2.0 / shape );
  return 0.78 * ( 1.0 - smoothstep( 0.24, 0.61, radius ) )
       + 0.22 * ( 1.0 - smoothstep( 0.36, 1.0, radius ) );
}
`;function Mr(t,r={}){let i=t.length,o=e=>e.kind===be.sodium&&(typeof r.lowPressureSodium==`function`?r.lowPressureSodium(e):r.lowPressureSodium)?yr:_r[e.kind],s=r.headAt??wr,l=new f;l.name=`street-lamps`;let u=new e({vertexColors:!0}),d=new a,h=new te,g=new c(0,1,0),_=new c,v=new c,y=[],b=[];for(let e of[!1,!0]){if(r.posts===!1)continue;let i=t.filter(t=>!!t.mast===e&&r.postAt?.(t)!==!1);if(!i.length)continue;let a=e?Cr():xr(),o=new n(a,u,i.length);o.name=e?`forecourt-masts`:`street-lamp-posts`,i.forEach((t,n)=>{let r=e?1:t.height/8;d.compose(_.set(t.x,t.y,t.z),h.setFromAxisAngle(g,t.yaw),v.set(r,r,r)),o.setMatrixAt(n,d)}),o.instanceMatrix.needsUpdate=!0,o.frustumCulled=!1,l.add(o),y.push(a),b.push(o)}let w=[],T=[],E=[],D=new S;for(let e of t){D.setHex(r.haloColorAt?.(e)??o(e).halo);for(let t of e.mast?Tr(e):[s(e)])w.push(...t),E.push(r.haloScaleAt?.(e)??1),T.push(D.r,D.g,D.b)}let ee=new m;ee.setAttribute(`position`,new oe(w,3)),ee.setAttribute(`color`,new oe(T,3));let k=new N({size:r.haloSize??2.6,sizeAttenuation:!0,map:Ht(),vertexColors:!0,transparent:!0,opacity:0,blending:2,depthWrite:!1,fog:r.fog??!1}),A=new C(ee,k);if(A.raycast=()=>{},r.fog&&mr(k,!1,!1,!!(r.kxOptics||r.lightFog),!!r.softFog),r.haloTowardEye){let e=k.onBeforeCompile,t=k.customProgramCacheKey(),n=r.haloTowardEye.toFixed(3),i=r.haloHole?.toFixed(3),a=r.haloLift?.toFixed(3);k.onBeforeCompile=(t,r)=>{e.call(k,t,r),t.vertexShader=t.vertexShader.replace(`#include <project_vertex>`,`${a?`transformed.y += ${a};\n`:``}#include <project_vertex>
mvPosition.xyz -= normalize( mvPosition.xyz ) * ${n};
gl_Position = projectionMatrix * mvPosition;`),i&&(t.fragmentShader=t.fragmentShader.replace(`#include <map_particle_fragment>`,`#include <map_particle_fragment>
diffuseColor.a *= smoothstep( ${(Number(i)*.55).toFixed(3)}, ${(Number(i)*1.3).toFixed(3)}, length( gl_PointCoord - 0.5 ) * 2.0 );`))},k.customProgramCacheKey=()=>`${t}+halo-toward-eye-${n}-${i}-${a}`}if(r.haloScaleAt){ee.setAttribute(`lampHaloScale`,new oe(E,1));let e=k.onBeforeCompile;k.onBeforeCompile=(t,n)=>{e.call(k,t,n),t.vertexShader=t.vertexShader.replace(`#include <common>`,`#include <common>
attribute float lampHaloScale;`).replace(`gl_PointSize = size;`,`gl_PointSize = size;
gl_PointSize *= lampHaloScale;`)},k.customProgramCacheKey=()=>`street-head-strip-glow`}A.name=`street-lamp-halos`,A.visible=!1,A.frustumCulled=!1,A.renderOrder=5,l.add(A);let j,ne,M,re,ie;if(r.coreSize&&w.length){let e=new m;e.setAttribute(`position`,ee.getAttribute(`position`)),e.setAttribute(`color`,new oe(r.coreTint?T:T.map(e=>.92+.08*e),3));let n=new N({size:r.coreSize,sizeAttenuation:!1,vertexColors:!0,transparent:!0,opacity:0,blending:2,depthWrite:!1,fog:r.fog??!1,toneMapped:!1});if(r.fog&&mr(n,!1,!!r.enhancedFog,!!(r.kxOptics||r.lightFog),!!r.softFog),ne=n,ie=e,r.boundedFog&&r.fog&&r.enhancedFog&&(M=n.clone(),M.onBeforeCompile=n.onBeforeCompile,M.customProgramCacheKey=n.customProgramCacheKey,hr(M)),r.sourceCores){let e=[],i=[],a=[];for(let n of t){let t=r.sourceCores===`street`,c=n.kind===be.sodium,l=o(n).halo===16750908,u=n.mast?14544639:c?l?16758874:16763779:n.kind===be.warm?16770494:t?14872831:r.sourceCores===`kx-platform`?16769200:16772824;D.setHex(r.sourceCoreAt?.(n)===!1?0:u);for(let[r,o,c]of n.mast?Tr(n):[s(n)])e.push(r,o-(n.mast?0:t?.14*n.height/8:.045),c),i.push(D.r,D.g,D.b),a.push(...n.mast?[.69,1]:[1,t?.65:.58])}let c=new m;c.setAttribute(`position`,new oe(e,3)),c.setAttribute(`color`,new oe(i,3)),c.setAttribute(`lampCoreShape`,new oe(a,2));let l=n.clone();l.size=kr;let u={value:r.coreSize};l.onBeforeCompile=(e,t)=>{n.onBeforeCompile(e,t),e.uniforms.uLampCoreFarSize=u,e.vertexShader=e.vertexShader.replace(`#include <common>`,`#include <common>\nattribute vec2 lampCoreShape;\nvarying vec2 vLampCoreShape;\nuniform float uLampCoreFarSize;${Ar}`).replace(`gl_PointSize = size;`,`gl_PointSize = lampCoreDiameter( size, uLampCoreFarSize, -mvPosition.z );
vLampCoreShape = lampCoreShape;`),e.fragmentShader=e.fragmentShader.replace(`#include <common>`,`#include <common>\nvarying vec2 vLampCoreShape;${jr}`).replace(`#include <alphatest_fragment>`,`#include <alphatest_fragment>
diffuseColor.a *= lampCoreProfile( gl_PointCoord, vLampCoreShape );`)},l.customProgramCacheKey=()=>n.customProgramCacheKey()+`-lens-core`,re={geometry:c,material:l}}j=new C(e,n),j.name=`street-lamp-cores`,j.raycast=()=>{},j.frustumCulled=!1,j.renderOrder=6,j.visible=!1,l.add(j)}let P=t.flatMap((e,t)=>r.poolAt?.(e,t)===!1?[]:[{spot:e,index:t}]),ae=r.poolSegments??(r.poolSurface?2:1),se=new x(1,1,ae,ae).rotateX(-Math.PI/2);(r.poolFloor||r.weatherEffects)&&se.setAttribute(`poolFloorWeight`,new O(new Float32Array(P.map(({spot:e,index:t})=>Number(r.poolFloor?r.poolFloor.appliesAt?.(e,t)??!0:!1))),1)),r.poolGainAt&&se.setAttribute(`poolGain`,new O(new Float32Array(P.map(({spot:e,index:t})=>r.poolGainAt(e,t))),1)),r.poolLineAt&&se.setAttribute(`poolLine`,new O(new Float32Array(P.map(({spot:e,index:t})=>Number(r.poolLineAt(e,t)))),1));let ce=!!r.kxOptics&&r.poolRoadShape!==!1;ce&&se.setAttribute(`poolRoadDirection`,new O(new Float32Array(P.flatMap(({spot:e})=>[Math.sin(e.yaw),-Math.cos(e.yaw)])),2)),r.luminairePools&&se.setAttribute(`poolBeam`,new O(new Float32Array(P.flatMap(({spot:e})=>[Math.sin(e.yaw),-Math.cos(e.yaw),e.kind,Number(!!e.mast)])),4));let le=r.luminairePools&&r.localSodiumScaleAt?Float32Array.from(P,({spot:e})=>r.localSodiumScaleAt(e)):void 0,ue=le!==void 0,de=1.6;le&&se.setAttribute(`poolLocalScale`,new O(le,1));let fe=r.poolCeiling!==void 0,pe=new p({map:r.analyticPool?null:Or(),transparent:!0,opacity:0,blending:fe?1:2,toneMapped:!fe,depthWrite:!1,fog:r.fog??!1,polygonOffset:!0,polygonOffsetFactor:-6,polygonOffsetUnits:-6}),me=new n(se,pe,P.length);if(me.raycast=()=>{},r.fog&&mr(pe,fe),r.poolFloor||r.poolWeather||r.analyticPool||r.poolGainAt){let e=pe.onBeforeCompile;pe.onBeforeCompile=(t,n)=>{e.call(pe,t,n),t.vertexShader=t.vertexShader.replace(`#include <common>`,`#include <common>
varying vec3 vPoolWorld;`).replace(`#include <project_vertex>`,`#include <project_vertex>
vec4 poolWorld = vec4( transformed, 1.0 );
#ifdef USE_INSTANCING
poolWorld = instanceMatrix * poolWorld;
#endif
vPoolWorld = ( modelMatrix * poolWorld ).xyz;`);let i=`varying vec3 vPoolWorld;`,a=``;if(r.poolSurface&&(Object.assign(t.uniforms,{uLampSurface:{value:r.poolSurface.map},uLampSurfaceRect:{value:r.poolSurface.rect}}),t.vertexShader=t.vertexShader.replace(`#include <common>`,`#include <common>\n${Qt}`).replace(`#include <logdepthbuf_vertex>`,`vec2 poolAnchorReceiver = lampReceiver((modelMatrix*instanceMatrix*vec4(0.0,0.0,0.0,1.0)).xz);
// pool-receiver-begin
vec2 poolReceiver = lampReceiver(vPoolWorld.xz);
vPoolWorld.y = (poolReceiver.y > 0.001 ? poolReceiver.x : poolAnchorReceiver.x)+0.07;
// pool-receiver-end
mvPosition = viewMatrix*vec4(vPoolWorld,1.0);
gl_Position = projectionMatrix*mvPosition;
#include <logdepthbuf_vertex>`),i+=`\n${Qt}`,a+=`
// pool-receiver-mask-begin
gl_FragColor.a *= lampReceiver(vPoolWorld.xz).y;
// pool-receiver-mask-end`),r.analyticPool){let e=ce?`
// pool-road-shape-begin
// Lamp arms point across the road. Shape the existing analytic profile
// along the road tangent, retaining its bounded head peak and soft edge.
${r.poolLineAt?`if(poolLine < 0.5) {`:``}
vec2 roadPoolUv=2.0*uv-1.0;
float roadAlong=dot(roadPoolUv,poolRoadDirection);
float roadAcross=dot(roadPoolUv,vec2(-poolRoadDirection.y,poolRoadDirection.x));
vPoolUv=0.5+0.5*vec2(roadAlong,1.8*roadAcross);
${r.poolLineAt?`}`:``}
// pool-road-shape-end`:``;t.vertexShader=t.vertexShader.replace(`#include <common>`,`#include <common>${ce?`
attribute vec2 poolRoadDirection;`:``}${r.luminairePools?`
attribute vec4 poolBeam;
varying vec4 vPoolBeam;`:``}${ue?`
attribute float poolLocalScale;
varying float vPoolLocalScale;`:``}\nvarying vec2 vPoolUv;`).replace(`#include <project_vertex>`,`#include <project_vertex>\nvPoolUv = uv;${e}${r.luminairePools?`
vPoolBeam = poolBeam;
vPoolUv = 0.5+(uv-0.5)*mix(1.8,1.0,poolBeam.w);`:``}${ue?`\nvPoolLocalScale = poolLocalScale;\nif (poolLocalScale > 0.0) vPoolUv = 0.5+(vPoolUv-0.5)*${de};`:``}`),i+=`
varying vec2 vPoolUv;`,r.luminairePools&&(i+=`
varying vec4 vPoolBeam;`),ue&&(i+=`
varying float vPoolLocalScale;`),r.poolLineAt&&(t.vertexShader=t.vertexShader.replace(`#include <common>`,`#include <common>
attribute float poolLine;
varying float vPoolLine;`).replace(`#include <project_vertex>`,`#include <project_vertex>
vPoolLine = poolLine;`),i+=`
varying float vPoolLine;`),a+=`${r.luminairePools?`
// pool-luminaire-input-begin
float poolInputAlpha = gl_FragColor.a;
// pool-luminaire-input-end`:``}
// pool-profile-begin
float poolR = length( 2.0 * vPoolUv - 1.0 );
${r.poolLineAt?`float poolProfile = pow( 1.0 + ${r.poolFocus?.toFixed(1)??`4.0`} * poolR * poolR, -1.5 ) * ( 1.0 - smoothstep( 0.55, 1.0, poolR ) );
poolProfile = mix( poolProfile, exp(-${r.kxOptics?`1.15`:`1.8`}*(2.0*vPoolUv.x-1.0)*(2.0*vPoolUv.x-1.0)-${r.kxOptics?`2.0`:`2.5`}*(2.0*vPoolUv.y-1.0)*(2.0*vPoolUv.y-1.0)) * (1.0 - smoothstep(${r.kxOptics?`.78`:`.65`},1.0,abs(2.0*vPoolUv.x-1.0))) * (1.0 - smoothstep(${r.kxOptics?`.72`:`.55`},1.0,abs(2.0*vPoolUv.y-1.0))), vPoolLine );
gl_FragColor.a *= poolProfile;`:`gl_FragColor.a *= pow( 1.0 + ${r.poolFocus?.toFixed(1)??`4.0`} * poolR * poolR, -1.5 ) * ( 1.0 - smoothstep( 0.55, 1.0, poolR ) );`}
// pool-profile-end${r.luminairePools?`
// pool-luminaire-begin
vec2 beamPosition = 2.0*vPoolUv-1.0;
vec2 beamLocal = vec2(dot(beamPosition,vPoolBeam.xy)/1.8,dot(beamPosition,vec2(-vPoolBeam.y,vPoolBeam.x)));
beamLocal = mix(beamLocal,beamPosition,vPoolBeam.w);
float sodiumRadius = length(beamLocal);
float sodiumBeam = pow(1.0+0.8*sodiumRadius*sodiumRadius,-1.5)*(1.0-smoothstep(0.72,1.0,sodiumRadius));
float ledRadius = pow(pow(abs(beamLocal.x),4.0)+pow(abs(beamLocal.y),4.0),0.25);
float ledBeam = (0.35+0.65*exp(-1.5*dot(beamLocal,beamLocal)))*(1.0-smoothstep(0.90,1.0,ledRadius));
float luminaireBeam = mix(sodiumBeam,ledBeam,step(0.5,vPoolBeam.z));
// Retain every accepted diffuse-pool sample. Only extend/intensify the road
// beam; the original receiver mask, weather scale and peak ceiling remain.
gl_FragColor.a = max(gl_FragColor.a,poolInputAlpha*luminaireBeam);
// pool-luminaire-end
// pool-source-colour-begin
// Diffuse asphalt desaturates the broad skirt. Keep the lamp's actual colour
// on its head/halo/reflection; LEDs light this receiver neutral white. A
// separate tight lobe identifies each source without reducing road coverage.
float poolEnergy = max(gl_FragColor.r,max(gl_FragColor.g,gl_FragColor.b));
float poolWhite = step(0.5,vPoolBeam.z);
vec3 poolSkirt = mix(vec3(1.0,0.8,0.55),vec3(1.0),poolWhite);
gl_FragColor.rgb = max(gl_FragColor.rgb,poolEnergy*poolSkirt);
float poolHead = exp(-7.0*dot(beamPosition,beamPosition));
gl_FragColor.rgb += poolEnergy*poolHead*mix(vec3(0.9,0.35,0.0),vec3(0.8),poolWhite);
// pool-source-colour-end${r.roadPoolBalance?`
// pool-road-balance-begin
float roadBalance = (1.0-step(1.5,vPoolBeam.z))*(1.0-vPoolBeam.w);
float roadGap = mix(0.66,1.0,poolHead);
float warmLed = step(0.5,vPoolBeam.z)*(1.0-step(1.5,vPoolBeam.z));
gl_FragColor.rgb *= mix(vec3(1.0),roadGap*mix(vec3(1.0),vec3(1.0,0.83,0.65),warmLed),roadBalance);
// pool-road-balance-end`:``}${ue?`
// pool-local-sodium-begin
if (vPoolLocalScale > 0.0) {
  vec2 acrossRoad = vec2(-vPoolBeam.y,-vPoolBeam.x);
  vec2 alongRoad = vec2(-acrossRoad.y,acrossRoad.x);
  vec2 localBeam = vec2(dot(beamPosition,alongRoad),dot(beamPosition,acrossRoad)-0.22);
  float localRadius = length(localBeam / (vec2(1.08,0.68)*vPoolLocalScale));
  float localLight = pow(1.0 + 1.5*localRadius*localRadius,-1.5) * (1.0-smoothstep(0.48,1.0,localRadius));
  // A weak, road-aligned skirt overlaps the neighbouring lamp while leaving
  // the brighter optical core and the peak ceiling of this fixture intact.
  float skirtRadius = length(localBeam / (vec2(2.55,1.50)*vPoolLocalScale));
  float skirt = 0.18 * pow(1.0+2.0*skirtRadius*skirtRadius,-1.2) * (1.0-smoothstep(0.46,1.0,skirtRadius));
  localLight += (1.0-localLight)*skirt;
  gl_FragColor.a = poolInputAlpha * localLight;
  gl_FragColor.rgb = vec3(0.285,0.145,0.063);
}
// pool-local-sodium-end`:``}`:``}`}r.poolFloor&&(t.vertexShader=t.vertexShader.replace(`#include <common>`,`#include <common>
attribute float poolFloorWeight;
varying float vPoolFloorWeight;`).replace(`#include <project_vertex>`,`#include <project_vertex>
vPoolFloorWeight = poolFloorWeight;`),t.uniforms.uPoolFloorMap={value:r.poolFloor.map},t.uniforms.uPoolFloorRect={value:r.poolFloor.rect},i+=`
varying float vPoolFloorWeight;
uniform sampler2D uPoolFloorMap;
uniform vec4 uPoolFloorRect;`,a+=`\ngl_FragColor.a *= mix( 1.0, ${Yt(`texture2D( uPoolFloorMap, ( vPoolWorld.xz - uPoolFloorRect.xy ) * uPoolFloorRect.zw ).r`)}, vPoolFloorWeight );`),r.poolGainAt&&(t.vertexShader=t.vertexShader.replace(`#include <common>`,`#include <common>
attribute float poolGain;
varying float vPoolGain;`).replace(`#include <project_vertex>`,`#include <project_vertex>
vPoolGain = poolGain;`),i+=`
varying float vPoolGain;`,a+=`
// pool-gain-begin
gl_FragColor.a *= vPoolGain;
// pool-gain-end`),r.poolWeather&&(t.uniforms.uPoolWet=er.wet,t.uniforms.uPoolFog=er.fog,Object.assign(t.uniforms,F),i+=`\nuniform float uPoolWet;\nuniform float uPoolFog;\n${ge}`,a+=`
float poolOpen = 1.0 - coverGroundAt( vPoolWorld );
// pool-weather-begin
gl_FragColor.a *= ( 1.0 - 0.38 * uPoolWet * poolOpen ) * ( 1.0 - 0.55 * uPoolFog );
// pool-weather-end`),t.fragmentShader=t.fragmentShader.replace(`#include <common>`,`#include <common>\n${i}`).replace(`#include <opaque_fragment>`,`#include <opaque_fragment>\n${a}`)},pe.customProgramCacheKey=()=>`street-pool-${fe}-${!!r.fog}-${!!r.poolFloor}-${!!r.poolWeather}-${!!r.analyticPool}${r.poolLineAt?`-line`:``}${r.poolSurface?`-receiver`:``}${r.poolFocus===void 0?``:`-focus${r.poolFocus}`}${r.kxOptics?`-kx`:``}${ce?`-road`:``}${r.luminairePools?`-luminaire`:``}${r.roadPoolBalance?`-balanced`:``}${ue?`-local-sodium`:``}${r.poolGainAt?`-gain`:``}`}me.name=`street-lamp-pools`,P.forEach(({spot:e,index:t},n)=>{let[i,,a]=s(e),c=2*(r.poolRadiusAt?.(e,t)??ye(e.height)*(r.poolSpread??1))*(r.luminairePools&&!e.mast?1.8:1),l=r.poolSizeAt?.(e,t),u=(le?.[n]??0)>0?de:1,f=(l?.[0]??c)*u,p=(l?.[1]??c)*u,[m,h]=e.slope;d.set(f,0,0,i,m*f,1,h*p,e.y+m*(i-e.x)+h*(a-e.z)+(r.poolLiftAt?.(e,t)??Er),0,0,p,a,0,0,0,1),me.setMatrixAt(n,d);let g=o(e);me.setColorAt(n,D.setHex(r.poolTint??g.pool).multiplyScalar(r.poolCeiling??g.strength))}),me.instanceMatrix.needsUpdate=!0,me.instanceColor&&(me.instanceColor.needsUpdate=!0),me.visible=!1,me.frustumCulled=!1,me.renderOrder=4,l.add(me);let he=r.receiverPoolAt?P.flatMap(({spot:e},t)=>r.receiverPoolAt(e)?[]:[t]):void 0,_e;if(he&&he.length<P.length){let e=se.clone();for(let[t,n]of Object.entries(se.attributes)){if(!(n instanceof O))continue;let r=new Float32Array(he.length*n.itemSize);he.forEach((e,t)=>r.set(n.array.subarray(e*n.itemSize,(e+1)*n.itemSize),t*n.itemSize)),e.setAttribute(t,new O(r,n.itemSize,n.normalized))}_e=new n(e,pe,he.length);let t=_e,r=new S;he.forEach((e,n)=>{me.getMatrixAt(e,d),t.setMatrixAt(n,d),me.instanceColor&&(me.getColorAt(e,r),t.setColorAt(n,r))}),t.name=`street-lamp-pools-euston-p1`,t.raycast=me.raycast,t.visible=!1,t.frustumCulled=!1,t.renderOrder=me.renderOrder,l.add(t)}let ve=r.weatherEffects&&P.length?gr(me,P.flatMap(({spot:e})=>s(e)),A,r.poolFloor,P.flatMap(({spot:e,index:t},n)=>r.reflectionAt?.(e,t)===!1?[]:[n]),r.reflectionReach,r.reflectionSurface,r.reflectionBroken,{enhancedFog:r.enhancedFog,softFog:r.softFog,boundedFog:r.boundedFog,waverleyStreetFog:r.waverleyStreetFog,fogHaloSpread:r.fogHaloSpread,mastHaze:r.mastHaze,kxOptics:r.kxOptics,roughReflections:r.roughReflections,reflectionRoadAt:r.reflectionRoad&&r.reflectionSurface?e=>{let t=P[e];return r.reflectionRoad(t.spot,t.index)?[Math.sin(t.spot.yaw),Math.cos(t.spot.yaw)]:[0,0]}:void 0,reflectionTailAt:r.reflectionTail?e=>r.reflectionTail(P[e].spot,P[e].index):void 0,lightFog:r.lightFog,suppressSnow:r.suppressSnow}):void 0;ve&&l.add(ve.group);let xe=!1,I=()=>{me.visible=A.visible&&!xe,_e&&(_e.visible=A.visible&&xe&&_e.count>0)};return{group:l,setReceiverPools(e){xe=!!_e&&e,I()},setLevel(e){let t=Math.min(1,Math.max(0,e));if(k.opacity=t*.9*(r.haloClearGain??1),k.userData.haloFullOpacity=t*.9,pe.opacity=t,A.visible=t>.01,I(),j&&ne){let e=er.fog.value>.65,n=t>.01&&!e?re:void 0;j.geometry=n?.geometry??ie,j.material=n?.material??(e&&M?M:ne),j.material.opacity=t,j.visible=t>.01}ve?.setLevel(t)},counts:()=>{let e=xe?_e.count:P.length;return{lamps:i,triangles:b.reduce((e,t)=>e+t.geometry.index.count/3*t.count,0)+se.index.count/3*e+(ve?.triangles??0),draws:b.length+1+Number(!xe||e>0)+Number(!!j)+(ve?.draws??0)}},dispose(){ve?.dispose();for(let e of y)e.dispose();for(let e of b)e.dispose();ee.dispose(),se.dispose(),_e?.geometry.dispose(),_e?.dispose(),u.dispose(),k.dispose(),ie?.dispose(),re?.geometry.dispose(),re?.material.dispose(),ne?.dispose(),M?.dispose(),pe.dispose(),me.dispose()}}}var Nr=[2e-4,5e-4],Pr={night:1.3,knee:{len:3,k:3.6},toe:{from:.45,dark:.8,warm:.04},pad:{share:1,width:.6,len:[3,6],gap:[.8,2.4],tone:.5}},Fr={ground:[.97,.77,.73],ballast:[.98,.77,.73],rails:6840665},Ir=e=>e.toFixed(4);function Lr(){let e=Pr.toe,t=Pr.pad;return`
  // waverley-w43-ramps-begin (WAVERLEY_W43_RAMPS)
  {
   w39K = mix(vec3(${Ir(Pr.knee.k)}), w39K, smoothstep(0.0, ${Ir(Pr.knee.len)}, w39Along)); // the knee eased into the deck
   float w43T = smoothstep(${Ir(e.from)} * w39Sz.y, w39Sz.y, w39Along);
   w39K *= mix(vec3(1.0), ${Ir(e.dark)} * vec3(1.0 + ${Ir(e.warm)}, 1.0, 1.0 - ${Ir(e.warm)}), w43T);
   float w43H = fract(sin(w39Sz.z * 17.31 + 7.7) * 43758.5453);
   if (w43H < ${Ir(t.share)} + 0.001) {
    float w43Len = mix(${Ir(t.len[0])}, ${Ir(t.len[1])}, fract(w43H * 31.7));
    float w43At = max(w39Sz.y - mix(${Ir(t.gap[0])}, ${Ir(t.gap[1])}, fract(w43H * 57.3)) - w43Len, ${Ir(Pr.knee.len)}); // toward the level foot
    vec2 w43Q = abs(vec2(w39Along - w43At - 0.5 * w43Len, w39Across)) - vec2(0.5 * w43Len, ${Ir(t.width)} * w39Sz.x);
    float w43In = 1.0 - smoothstep(-w39Aa, w39Aa, max(w43Q.x, w43Q.y));
    w39K *= mix(1.0, ${Ir(t.tone)}, w43In);
   }
  }
  // waverley-w43-ramps-end`}function Rr(e,t){return e===`sleepers`?``:`\n  diffuseColor.rgb *= mix(vec3(1.0), vec3(${Fr[e].map(e=>Ir(1/e)).join(`, `)}), ${t}); // wave 43: the day's red-brown factors out after dark (waverley-ramps-w43.ts)`}function zr(e){return`
// waverley-w43-ramps-night-begin (WAVERLEY_W43_RAMPS.night)
{
 vec3 w43Up = normalize((viewMatrix * vec4(0.0, 1.0, 0.0, 0.0)).xyz);
 float w43Ramp = smoothstep(${Ir(Nr[0])}, ${Ir(Nr[1])}, 1.0 - dot(normalize(vNormal), w43Up));
 diffuseColor.rgb *= mix(1.0, ${Ir(Pr.night)}, ${e} * w43Ramp);
}
// waverley-w43-ramps-night-end`}var Br={ground:-.2,rail:0,platform:.915,railHalfGauge:.7175,railHeadWidth:.072,ballastHalfWidth:1.65,railFlatten:8,blend:40},Vr=e=>{let t=e.map(e=>[e[0],e[1]]);return t.length>1&&t[0][0]===t.at(-1)[0]&&t[0][1]===t.at(-1)[1]&&t.pop(),t};function Hr(e,t,n,r){let i=[Vr(t),...n.map(Vr)];if(i[0].length<3)return;let a=i.flat(),o=i.map(e=>e.map(e=>new s(...e)));for(let t of w.triangulateShape(o[0],o.slice(1))){let n=t.map(e=>a[e]);e.tri(...n.map(e=>[e[0],r(...e),e[1]]),n,[0,1,0])}}function Ur(e,t,n){let r=new we;return Hr(r,e,t,n),r.build()}function Wr(e,t,n,r,i,a){for(let[o,s]of[t,...n].entries()){let t=Vr(s),n=0;for(let e=0;e<t.length;e++){let r=t[e],i=t[(e+1)%t.length];n+=r[0]*i[1]-i[0]*r[1]}n>0==(o===0)&&t.reverse();for(let n=0;n<t.length;n++){let o=t[n],s=t[(n+1)%t.length],c=Math.hypot(s[0]-o[0],s[1]-o[1]),l=r(...o),u=r(...s),d=i(...o),f=i(...s);e.poly([[o[0],l,o[1]],[s[0],u,s[1]],[s[0],f,s[1]],[o[0],d,o[1]]],[[0,0],[c,0],[c,f-u],[0,d-l]],{color:a})}}}function Gr(e){return[e.reduce((e,t)=>e+t[0],0)/e.length,e.reduce((e,t)=>e+t[1],0)/e.length]}function Kr(e,t,n){for(let r of w.triangulateShape(t.map(e=>new s(...e)),[]))e.tri(...r.map(e=>[t[e][0],n(t[e]),t[e][1]]),void 0,[0,1,0])}function qr(e,t,n,r){let i=t.reduce((e,n,r)=>{let i=t[(r+1)%t.length];return e+n[0]*i[1]-i[0]*n[1]},0)>0?[...t].reverse():t;for(let t=0;t<i.length;t++){let a=i[t],o=i[(t+1)%i.length];e.quadUV([a[0],n(a),a[1]],[o[0],n(o),o[1]],[o[0],r(o),o[1]],[a[0],r(a),a[1]],[[0,0],[1,0],[1,1],[0,1]])}Kr(e,t,r)}function Jr(e,t){return(n,r,i,a)=>{if(!r.triangles)return;let o=r.build();t.add(o);let s=new h(o,i);s.name=a,n.add(s),e.triangles+=r.triangles,e.drawCalls++}}var Yr={green:.94,blue:.86,lift:1.04,mortar:`#a29f99`,perp:{rgb:`28,27,26`,alpha:.3},anisotropy:16,tint:[.9,1,1.3],neighbour:.6,drift:{n:18,len:[.8,2]}};function Xr(e,t){let n=Yr.neighbour;return e>=.5?t*n:1-n+t*n}var Zr=()=>{let[e,t,n]=Yr.tint;return`// waverley-w30-facetex-begin\nreflectedLight.directDiffuse *= vec3(${e.toFixed(3)}, ${t.toFixed(3)}, ${n.toFixed(3)}); // wave 47: the sun on the faces cooled\n// waverley-w30-facetex-end\n`};function Qr(e){if(!e.userData.w30RoofSun)return;let t=e.onBeforeCompile,n=e.customProgramCacheKey();e.onBeforeCompile=(n,r)=>{t.call(e,n,r),n.fragmentShader=n.fragmentShader.replace(`#include <lights_fragment_end>`,`#include <lights_fragment_end>\n${Zr()}`)},e.customProgramCacheKey=()=>n+`+waverley-w47-facetex`}var $r={block:[112,46],course:.06,arris:.16,under:[.38,.045],perp:.05,bed:.022,soot:[.5,.2],veil:.16,lip:[.9,.62]},ei={low:.08,cool:.05};function ti(e,t,n=0,r=0){let i=$r,a=ei,o=Yr,s=(i.block[0]+e*i.block[1])*(1+t*i.course)*(1-n*a.low*(.5+.5*r))*o.lift;return`rgb(${Math.round(s)},${Math.round(s*(o.green+n*a.cool*.4))},${Math.round(s*(o.blue+n*a.cool))})`}var ni={tube:[[0,`#6c665b`],[.25,`#878072`],[.6,`#5c564c`],[1,`#2a2622`]],cast:[.7,.07],dirt:34,dirtAlpha:[.03,.05]},ri={head:.35,soot:.6,soften:.08,edge:.25,wash:{rgb:`84,79,72`,alpha:[.4,.18]},block:1.2,phase:.25,joint:{rgb:`128,122,112`,alpha:.6,w:.05},band:{seed:5151,keep:[.15,.85]},restore:.3,strap:{over:.012,shade:.45}},ii=e=>e.match(/[\d.]+/g).slice(0,3).join(`,`);function ai(e,t,n,r){let i=ri,a=i.soften*r;for(let r=1;r<t.length;r++){let o=t[r-1],s=t[r];if(o[4]!==s[4])continue;let c=ii(n[r-1]),l=ii(n[r]),u=s[1],d=s[3],f=e.createLinearGradient(s[0],0,s[0]+a,0);f.addColorStop(0,`rgba(${c},${i.edge})`),f.addColorStop(1,`rgba(${c},0)`),e.fillStyle=f,e.fillRect(s[0],u,Math.min(a,s[2]),d);let p=e.createLinearGradient(o[0]+o[2],0,o[0]+o[2]-a,0);p.addColorStop(0,`rgba(${l},${i.edge})`),p.addColorStop(1,`rgba(${l},0)`),e.fillStyle=p,e.fillRect(o[0]+o[2]-Math.min(a,o[2]),u,Math.min(a,o[2]),d)}}function oi(e,t,n){let r=ri.restore;t.forEach(([t,i,a,o],s)=>{e.fillStyle=`rgba(${ii(n[s])},${r})`,e.fillRect(t,i,a,o)})}function si(e,t,n,r,i,a,o,s,c){let l=ri,u=l.joint,d=de(l.band.seed),f=Math.max(2,u.w*i),p=Math.max(2,u.w*r);for(let[n,r,i,a]of t){let t=l.band.keep[0]+d()*(l.band.keep[1]-l.band.keep[0]);e.fillStyle=`rgba(${l.wash.rgb},${(1-t).toFixed(3)})`,e.fillRect(n,r+a-s,i,s),e.fillRect(n,r,i,c)}e.fillStyle=`rgba(${u.rgb},${u.alpha})`;let m=new Set;for(let[,e,,n]of t)m.add(+(e-a).toFixed(3)),m.add(+(e+n+a).toFixed(3));for(let t of[...m].sort((e,t)=>e-t))e.fillRect(0,t-f/2,n,f);for(let[r,i,,a]of t)for(let t of[0,-n,n])e.fillRect(r-o/2-p/2+t,i,p,a)}function ci(e,t,n){let r=ri.wash,i=e.createLinearGradient(0,0,0,n);i.addColorStop(0,`rgba(${r.rgb},${r.alpha[0]})`),i.addColorStop(1,`rgba(${r.rgb},${r.alpha[1]})`),e.fillStyle=i,e.fillRect(0,0,t,n)}var li={dev:[.015,.035],stain:[.015,.035],repair:.4},ui=e=>e.toFixed(4);function di(){let e=li,[t,n]=e.dev,[r,i]=e.stain;return`  // waverley-w51-deck-begin (WAVERLEY_W51_DECK)
  w49Dev = max(w49Dev, ${ui(-t)}) - ${ui(n)} * (1.0 - exp(min(w49Dev + ${ui(t)}, 0.0) / ${ui(n)})); // the darker flags in to about -${ui(t+n)}
  float w51Sd = (1.0 - w48Sf) * w49Gs;
  w49Gs *= w51Sd > 1e-4 ? (min(w51Sd, ${ui(r)}) + ${ui(i)} * (1.0 - exp(-max(w51Sd - ${ui(r)}, 0.0) / ${ui(i)}))) / w51Sd : 1.0; // the stains too
  // waverley-w51-deck-end
`}function fi(){return`    w42T = 1.0 - (1.0 - w42T) * ${ui(li.repair)}; // waverley-w51-repair (WAVERLEY_W51_DECK)\n`}var pi={F:.016,k:.86,mid:.007,exp:.15,clamp:[.8,1.2]},mi=()=>{let e=pi,t=`vec3(0.2126, 0.7152, 0.0722)`;return`// waverley-w30-facefloor-begin
{ float w51T = dot(outgoingLight, ${t});
  float w51A = clamp(pow(max(dot(diffuseColor.rgb, ${t}), 1e-6) / ${ui(e.mid)}, ${ui(e.exp)}), ${ui(e.clamp[0])}, ${ui(e.clamp[1])});
  float w51F = ${ui(e.F)} * w51A;
  outgoingLight *= ${ui(e.k)} * pow(w51T * w51T * w51T + w51F * w51F * w51F, 1.0 / 3.0) / max(w51T, 1e-6); // wave 51: the face's shade floored
}
// waverley-w30-facefloor-end
`};function hi(e){if(!e.userData.w30RoofSun)return;let t=e.onBeforeCompile,n=e.customProgramCacheKey();e.onBeforeCompile=(n,r)=>{t.call(e,n,r),n.fragmentShader=n.fragmentShader.replace(`#include <envmap_fragment>`,`${mi()}#include <envmap_fragment>`)},e.customProgramCacheKey=()=>n+`+waverley-w51-facefloor`}var gi={even:.75,lit:{rgb:`238,228,208`,alpha:.18,h:.01},foot:{rgb:`16,14,12`,alpha:.75,h:.012},vary:[.8,1],seed:5252,toe:{rgb:`26,23,20`,alpha:.25,h:.15},end:{rgb:`20,17,15`,alpha:.6,w:.012},tone:{seed:5253,light:.11,warm:.035,grey:.35,gain:.745,soot:{p:.12,k:.7}}},_i={gamma:.6,mid:.073,clamp:[.55,1.6]},vi=e=>e.match(/[\d.]+/g).slice(0,3).map(Number);function yi(e,t,n,r,i){let a=gi,o=de(a.seed),s=new Map;t.forEach(([,,,,e],t)=>{let r=s.get(e)??[0,0,0,0],i=vi(n[t]);s.set(e,[r[0]+i[0],r[1]+i[1],r[2]+i[2],r[3]+1])});let c=a.tone,l=de(c.seed);t.forEach(([t,n,r,i,o],u)=>{let d=s.get(o),f=[0,1,2].map(e=>d[e]/d[3]),p=.2126*f[0]+.7152*f[1]+.0722*f[2],m=(1+(l()*2-1)*c.light)*(l()<c.soot.p?c.soot.k:1)*c.gain,h=(l()*1.4-.4)*c.warm,g=[1+h,1,1-h];e.fillStyle=`rgba(${f.map((e,t)=>Math.max(0,Math.min(255,Math.round((e+(p-e)*c.grey)*m*g[t])))).join(`,`)},${a.even})`,e.fillRect(t,n,r,i)});for(let[n,r,s,c]of t){let t=a.vary[0]+o()*(a.vary[1]-a.vary[0]),l=Math.min(a.lit.h*i,c/2),u=Math.min(a.foot.h*i,c/2),d=r+c,f=e.createLinearGradient(0,d,0,d-l);f.addColorStop(0,`rgba(${a.lit.rgb},${(a.lit.alpha*t).toFixed(3)})`),f.addColorStop(1,`rgba(${a.lit.rgb},0)`),e.fillStyle=f,e.fillRect(n,d-l,s,l);let p=e.createLinearGradient(0,r,0,r+u);p.addColorStop(0,`rgba(${a.foot.rgb},${(a.foot.alpha*t).toFixed(3)})`),p.addColorStop(1,`rgba(${a.foot.rgb},0)`),e.fillStyle=p,e.fillRect(n,r,s,u);let m=a.end,h=Math.min(m.w*i,s/3);for(let[i,a]of[[n,n+h],[n+s,n+s-h]]){let n=e.createLinearGradient(i,0,a,0);n.addColorStop(0,`rgba(${m.rgb},${(m.alpha*t).toFixed(3)})`),n.addColorStop(1,`rgba(${m.rgb},0)`),e.fillStyle=n,e.fillRect(Math.min(i,a),r,h,c)}}let u=a.toe,d=u.h*i,f=e.createLinearGradient(0,0,0,d);f.addColorStop(0,`rgba(${u.rgb},${u.alpha})`),f.addColorStop(1,`rgba(${u.rgb},0)`),e.fillStyle=f,e.fillRect(0,0,r,d)}var bi=e=>e.toFixed(4),xi=()=>{let e=pi,t=_i,n=`vec3(0.2126, 0.7152, 0.0722)`;return`// waverley-w30-facesharp-begin
{ float w52Al = max(dot(diffuseColor.rgb, ${n}), 1e-6);
  float w52A = clamp(pow(w52Al / ${bi(e.mid)}, ${bi(e.exp)}), ${bi(e.clamp[0])}, ${bi(e.clamp[1])});
  float w52S = clamp(${bi(e.k*e.F)} * w52A / max(dot(outgoingLight, ${n}), 1e-6), 0.0, 1.0);
  w52S = w52S * w52S * w52S;
  outgoingLight *= pow(clamp(pow(w52Al / ${bi(t.mid)}, ${bi(t.gamma)}), ${bi(t.clamp[0])}, ${bi(t.clamp[1])}), w52S); // wave 52: the map's contrast back in the shade
}
// waverley-w30-facesharp-end
`},Si={bias:-.5},Ci=()=>`// waverley-w30-facemip-begin
#ifdef USE_MAP
diffuseColor.rgb *= texture2D( map, vMapUv, ${Si.bias.toFixed(2)} ).rgb / max( sampledDiffuseColor.rgb, vec3( 1e-4 ) ); // wave 52: the face's map sharper
#endif
// waverley-w30-facemip-end
`;function wi(e){if(!e.userData.w30RoofSun)return;let t=e.onBeforeCompile,n=e.customProgramCacheKey();e.onBeforeCompile=(n,r)=>{t.call(e,n,r),n.fragmentShader=n.fragmentShader.replace(`#include <envmap_fragment>`,`${xi()}#include <envmap_fragment>`).replace(`#include <color_fragment>`,`${Ci()}#include <color_fragment>`)},e.customProgramCacheKey=()=>n+`+waverley-w52-facesharp`}var Ti={keep:.55};function Ei(){let e=Ti.keep.toFixed(4);return`  w49Dev *= w49Dev < 0.0 ? ${e} : 1.0; w49Gs *= ${e}; // waverley-w52-deck (WAVERLEY_W52_DECK)\n`}var Di={knee:.04,soft:.05,grade:[.7,1.3],rim:.6,vary:.25,cells:[2.2,1.6],repairCell:.6},Oi=e=>e.toFixed(4);function ki(){let e=Di;return`// waverley-w50-deckfix-begin (WAVERLEY_W50_DECKFIX)
  w49Dev = max(w49Dev, ${Oi(-e.knee)}) - ${Oi(e.soft)} * (1.0 - exp(min(w49Dev + ${Oi(e.knee)}, 0.0) / ${Oi(e.soft)})); // the dark tail clipped
${di()}${Ei()}  float w50Rim = 1.0 - smoothstep(0.0, ${Oi(e.rim)}, min(w48E.x * 3.0, w48E.y)); // 1 at the joints and ends, 0 along the trodden middle
  float w50G = mix(${Oi(e.grade[0])}, ${Oi(e.grade[1])}, w50Rim) * (1.0 + ${Oi(2*e.vary)} * (flagWearNoise(w48F * vec2(${Oi(e.cells[0])}, ${Oi(e.cells[1])}) + fract(w48H * 7.7) * 40.0) - 0.5));
  w49Dev *= w49Dev < 0.0 ? w50G : 1.0;
  w49Gs *= w50G;
  // waverley-w50-deckfix-end`}var Ai={flat:.25,soot:.75};function ji(){let e=Di;return`// waverley-w50-repair-begin (WAVERLEY_W50_DECKFIX)
   if (w42Dark) {
    vec2 w50Pe = clamp(1.0 - abs(w42P - (w42Lo + 0.5 * w42Sz)) / max(0.5 * w42Sz, vec2(1e-3)), 0.0, 1.0); // 0 at the repair's sides, 1 at its middle
    float w50PR = 1.0 - smoothstep(0.0, ${Oi(e.rim)}, min(w50Pe.x, w50Pe.y));
    w42T = 1.0 - (1.0 - w42T) * mix(${Oi(e.grade[0])}, ${Oi(e.grade[1])}, w50PR) * (1.0 + ${Oi(2*e.vary)} * (flagWearNoise(w42P / ${Oi(e.repairCell)} + w42H * 40.0) - 0.5));
${fi()}   }
   // waverley-w50-repair-end`}var Mi={gain:3.2,near:[12,30],mid:[6,12],stain:.2},Ni=e=>e.toFixed(4);function Pi(e){let t=e.stain;return 1+e.lift-t.share*(t.dark[0]+t.dark[1])/2*(t.keep+1)/2}function Fi(e){let t=Mi,n=e.group;return`// waverley-w49-deckwear-begin (WAVERLEY_W49_DECKWEAR)
  float w49Fp = 1.0 / max(w48Px, 1e-5); // pixels across a flag's shorter side
  float w49Mid = smoothstep(${Ni(t.mid[0])}, ${Ni(t.mid[1])}, w49Fp), w49NearT = smoothstep(${Ni(t.near[0])}, ${Ni(t.near[1])}, w49Fp);
  float w49Gt = w49Mid * (1.0 + ${Ni(t.gain-1)} * w49NearT), w49Gs = w49Mid * (1.0 + ${Ni((t.gain-1)*t.stain)} * w49NearT);
  float w49C = 1.0 + ${Ni(e.lift)} + ${Ni(n.amp)} * clamp((0.65 * w48N1 + 0.35 * 0.5 - 0.5) * ${Ni(n.spread)}, -1.0, 1.0); // the coarse level
  float w49Dev = (w48K / w48Sf - w49C) * w49Gt;
${ki()}
  float w49Tone = mix(${Ni(Pi(e))}, w49C, w49Mid) + w49Dev; // small flags: the deck's mean
  w48T = w49Tone * (1.0 - (1.0 - w48Sf) * w49Gs) * mix(vec3(1.0), w48Tint, w49Gs);
  // waverley-w49-deckwear-end`}var Ii={blot:1.4,rgb:`19,17,15`,joint:{rgb:`21,19,17`,alpha:[.5,.28,0]},drip:{alpha:2.2,width:2.2}};function Li(e,t,n,r,i,a,o,s){let c=Ii;for(let[l,u,d,f]of t)for(let t of[0,-n,n]){let n=(l+d/2+t-r)/a,p=(u+f/2-i)/o,m=Math.hypot(n,p);if(m>=1)continue;let h=Math.min(.6,s*c.blot*(1-m))*Ai.soot*ri.soot,g=Ai.flat;e.fillStyle=`rgba(${c.rgb},${(h*g).toFixed(3)})`,e.fillRect(l+t,u,d,f);let _=e.createLinearGradient(0,u,0,u+f);_.addColorStop(0,`rgba(${c.rgb},${(2*h*(1-g)).toFixed(3)})`),_.addColorStop(1,`rgba(${c.rgb},0)`),e.fillStyle=_,e.fillRect(l+t,u,d,f)}}function Ri(e,t,n,r){let i=Ii.joint;for(let[a,o,s,c,l]of t){let t=i.alpha[2-l]??0;t<=0||(e.fillStyle=`rgba(${i.rgb},${t})`,e.fillRect(a-r,o-2*n,s+r,2*n),e.fillStyle=`rgba(${i.rgb},${+(t*ri.head).toFixed(3)})`,e.fillRect(a-r,o,r,c))}}var zi={group:{size:[2.5,4],amp:.1,spread:3},own:{amp:.04},stain:{share:.12,dark:[.08,.15],keep:.45,warm:.025},rim:{dark:.07,band:.35,px:[1,2.5]},fade:[.12,.3],lift:.035,flag:[1.2,.4],turn:.5},R=e=>e.toFixed(4);function Bi(){let e=zi,t=e.group,n=e.stain;return`// waverley-w48-deckflags-begin (WAVERLEY_W48_DECKFLAGS)
{
 vec3 w48Up = normalize((viewMatrix * vec4(0.0, 1.0, 0.0, 0.0)).xyz);
 float w48Level = 1.0 - smoothstep(${R(Nr[0])}, ${R(Nr[1])}, 1.0 - dot(normalize(vNormal), w48Up)); // the level deck, not the end ramps
 // the flags in the nearest track edge's frame (as wave 42's repairs and joints: along its run, the run's angle held to steps, and
 // across it by the distance to it), so a flag's cell lies square to the platform and its 0.4 m rows on wave 42's long joints
 vec2 w48W = (cameraPosition - vViewPosition * mat3(viewMatrix)).xz;
 float w48A = atan(waverleyW42EdgeDir.y, waverleyW42EdgeDir.x);
 w48A = mod(w48A + 1.5707963, 3.1415927) - 1.5707963;
 w48A = floor(w48A / ${R(e.turn*Math.PI/180)} + 0.5) * ${R(e.turn*Math.PI/180)};
 vec2 w48Uv = vec2(dot(w48W, vec2(cos(w48A), sin(w48A))) / ${R(e.flag[0])}, waverleyW42CoperD / ${R(e.flag[1])}); // a flag a unit
 vec2 w48Fw = max(fwidth(w48Uv), vec2(1e-5)); // a flag's share of a pixel, along and across
 float w48Px = max(w48Fw.x, w48Fw.y);
 float w48Near = w48Level * step(waverleyW42CoperD, 100.0) * (1.0 - smoothstep(${R(e.fade[0])}, ${R(e.fade[1])}, w48Px));
 if (w48Near > 0.0) {
  float w48Row = floor(w48Uv.y);
  float w48Shift = mod(w48Row, 3.0) / 3.0; // a third bond
  float w48Col = floor(w48Uv.x - w48Shift);
  vec2 w48F = vec2(fract(w48Uv.x - w48Shift), fract(w48Uv.y)); // within the flag, 0..1 each way
  vec2 w48C = vec2(w48Col + 0.5 + w48Shift, w48Row + 0.5); // the flag's centre, in flags
  float w48H = flagWearHash(vec2(w48Col, w48Row) + vec2(17.3, 61.9));
  float w48N1 = flagWearNoise(w48C / vec2(${R(t.size[0])}, ${R(t.size[1])}) + 5.1); // the coarse octave (wave 49 holds it)
  float w48G = clamp((0.65 * w48N1 + 0.35 * flagWearNoise(w48C / vec2(${R(t.size[0]*.45)}, ${R(t.size[1]*.45)}) + 33.7) - 0.5) * ${R(t.spread)}, -1.0, 1.0);
  float w48K = 1.0 + ${R(e.lift)} + ${R(t.amp)} * w48G + ${R(e.own.amp)} * (fract(w48H * 71.3) - 0.5) * 2.0;
  // a few stained flags, darkest toward one end
  float w48S = step(${R(1-n.share)}, fract(w48H * 13.7));
  float w48End = fract(w48H * 5.9) < 0.5 ? w48F.x : 1.0 - w48F.x;
  float w48Sd = mix(${R(n.dark[0])}, ${R(n.dark[1])}, fract(w48H * 29.3)) * mix(${R(n.keep)}, 1.0, smoothstep(0.0, 1.0, w48End));
  float w48Sf = 1.0 - w48S * w48Sd;
  w48K *= w48Sf;
  // each flag's rim a little darker than its trodden middle
  vec2 w48E = 1.0 - abs(w48F - 0.5) * 2.0; // 0 at the rim, 1 in the middle
  float w48Rim = 1.0 - smoothstep(0.0, ${R(e.rim.band)}, min(w48E.x * 3.0, w48E.y)); // the along-axis band scaled to the 1.2 m length
  float w48RimNear = smoothstep(${R(e.rim.px[0])}, ${R(e.rim.px[1])}, min(${R(e.rim.band*.5)} / w48Fw.y, ${R(e.rim.band*.5/3)} / w48Fw.x)); // the band's pixels: none under rim.px[0]
  float w48Rk = 1.0 - ${R(e.rim.dark)} * w48Rim * w48RimNear * (0.5 + 0.5 * fract(w48H * 47.1));
  vec3 w48Tint = mix(vec3(1.0), vec3(1.0 + ${R(n.warm)}, 1.0, 1.0 - ${R(n.warm)}), w48S);
  vec3 w48T = w48K * w48Tint; // the tone and stains (wave 49 scales them by the flag's size on screen; the rims kept)
${Fi(e)}
  diffuseColor.rgb *= mix(vec3(1.0), w48T * w48Rk, w48Near);
 }
}
// waverley-w48-deckflags-end`}function Vi(e){let t=e.onBeforeCompile,n=e.customProgramCacheKey();e.onBeforeCompile=(n,r)=>{t.call(e,n,r),n.fragmentShader=n.fragmentShader.replace(`#include <emissivemap_fragment>`,`${Bi()}
#include <emissivemap_fragment>`)},e.customProgramCacheKey=()=>n+`+waverley-w48-deckflags`}var Hi={n:22,seed:4848,width:[.08,.16],reach:[.75,.25],alpha:[.45,.2],mid:.75,rgb:`20,18,16`};function Ui(e,t,n,r){let i=Hi,a=de(i.seed);for(let o=0;o<i.n;o++){let o=a()*t,s=Math.max(2,(i.width[0]+a()*i.width[1])*r),c=n*(i.reach[0]+a()*i.reach[1]),l=i.alpha[0]+a()*i.alpha[1],u=e.createLinearGradient(0,0,0,c);u.addColorStop(0,`rgba(${i.rgb},${l.toFixed(2)})`),u.addColorStop(.5,`rgba(${i.rgb},${(l*i.mid).toFixed(2)})`),u.addColorStop(1,`rgba(${i.rgb},0)`),e.fillStyle=u;for(let n of[0,-t,t])e.fillRect(o+n,0,s,c)}}var Wi={beds:[.46,.82],dark:.55,lit:.32,px:1,fade:{in:[.01,.022],out:[.12,.28]}},Gi=e=>e.toFixed(4),Ki=()=>{let e=Wi,t=Xi.coursing.tile[1];return`// waverley-w30-facefar-begin
#ifdef USE_MAP
{ float w53D = vMapUv.y * ${Gi(t)};
  float w53W = max(length(vec2(dFdx(w53D), dFdy(w53D))), 1e-5) * ${Gi(e.px)};
  float w53F = smoothstep(${Gi(e.fade.in[0])}, ${Gi(e.fade.in[1])}, w53W) * (1.0 - smoothstep(${Gi(e.fade.out[0])}, ${Gi(e.fade.out[1])}, w53W));
  float w53Dk = 0.0, w53Lt = 0.0;
${e.beds.map(e=>`  w53Dk = max(w53Dk, 1.0 - abs((w53D - ${Gi(e)}) / w53W + 0.5)); w53Lt = max(w53Lt, 1.0 - abs((w53D - ${Gi(e)}) / w53W - 0.5));\n`).join(``)}  diffuseColor.rgb *= 1.0 + w53F * (${Gi(e.lit)} * clamp(w53Lt, 0.0, 1.0) - ${Gi(e.dark)} * clamp(w53Dk, 0.0, 1.0)); // wave 53: the beds at distance
}
#endif
// waverley-w30-facefar-end
`};function qi(e){if(!e.userData.w30RoofSun)return;let t=e.onBeforeCompile,n=e.customProgramCacheKey();e.onBeforeCompile=(n,r)=>{t.call(e,n,r),n.fragmentShader=n.fragmentShader.replace(`#include <color_fragment>`,`${Ki()}#include <color_fragment>`)},e.customProgramCacheKey=()=>n+`+waverley-w53-facefar`}var Ji={seed:5353,rgb:`23,20,17`,gap:[.14,.4],w:[.025,.06],a:[.25,.25],down:.55,from:.83,len:[.1,.25],rise:[.08,.18]};function Yi(e,t,n,r,i){let a=Ji,o=de(a.seed),s=n-1.2*r;for(let c=o()*a.gap[0]*i;c<t;c+=(a.gap[0]+o()*a.gap[1])*i){let t=(a.w[0]+o()*a.w[1])*i,l=(a.a[0]+o()*a.a[1]).toFixed(3),u=o(),d=o()<a.down,f=(d?a.len[0]+u*a.len[1]:a.rise[0]+u*a.rise[1])*r,p=d?n-a.from*r:s,m=d?p-f:s+f,h=e.createLinearGradient(0,p,0,m);h.addColorStop(0,`rgba(${a.rgb},${l})`),h.addColorStop(1,`rgba(${a.rgb},0)`),e.fillStyle=h,e.fillRect(c,Math.min(p,m),t,Math.abs(m-p))}}var Xi={cassettes:{tile:[2.4,.6],px:[256,64]},blister:{tile:[.4,.4],px:[96,96]},flags:{tile:[4.8,4.8],px:[512,512]},coursing:{tile:[14.4,1.2],px:[2048,256]},glazing:{tile:[2.4,2.4],px:[256,256]},cladding:{tile:[2.4,2.4],px:[128,128]},gableCladding:{tile:[2.4,2.4],px:[128,128]},ashlar:{tile:[7.2,28.8],px:[256,1024]},arcade:{tile:[3,8.4],px:[192,512]}},Zi={barWidth:.025,bar:1.06,paneSpread:.05,drift:.12,grime:`96,98,96`,grimeAlpha:.22},Qi={quarter:.028},$i={pane:.76,bar:1.108,lattice:1.08,barWidth:.05,transomWidth:.04,latticeWidth:.07,gain:3.5,sky:1,edge:.62},ea={span:2.2,sill:.6,spring:5.2,ring:.28,top:7.2,stone:[214,202,178],ringTone:`#d3c9b2`,recessShade:[70,58,44,.32]},ta={plain:14803162,out:[.2641,.9645]},na={pilaster:.36,sill:4.1,course:.14,ring:.16,ringWidth:.14,key:[.22,.32],dentil:.25},ra={base:150,red:-4,blue:4},ia={flagSpread:2,joint:7,blister:[`#ada27f`,`#c0b693`,`#837a5d`],bed:.03,coperShadow:.26},aa={veil:`rgba(48,44,41,0.26)`,soot:26,fade:.16,pipe:{at:.6,r:.055,strap:1.8,collar:4.8}},oa={cassettes(e,t,n){let r=e.createLinearGradient(0,0,t,0);r.addColorStop(0,`#53585c`),r.addColorStop(.5,`#62676b`),r.addColorStop(1,`#565b5f`),e.fillStyle=r,e.fillRect(0,0,t,n),e.fillStyle=`#a9adb0`,e.fillRect(0,0,t,Math.max(2,n*.09)),e.fillRect(0,0,Math.max(3,t*.02),n),e.fillStyle=`#464b4f`,e.fillRect(0,n*.09,t,1),e.fillStyle=`#9a9ea1`,e.fillRect(0,n*.5,t,Math.max(2,n*.05)),e.fillRect(t*.5,0,Math.max(2,t*.012),n)},blister(e,t,n){let[r,i,a]=ia.blister;e.fillStyle=r,e.fillRect(0,0,t,n);let o=t/6;for(let t=0;t<6;t++)for(let n=0;n<6;n++){let r=(t+.5)*o,s=(n+.5)*o,c=o*.28;e.fillStyle=i,e.beginPath(),e.arc(r-1,s-1,c,0,Math.PI*2),e.fill(),e.fillStyle=a,e.beginPath(),e.arc(r+1,s+1,c*.85,0,Math.PI*.9),e.fill()}},flags(e,t,n){let r=de(4170),i=t/4,a=n/12,o=ra,s=e=>`rgb(${e+o.red},${e},${e+o.blue})`;for(let t=0;t<12;t++)for(let n=-1;n<4;n++){let c=n*i+t%3*i/3;e.fillStyle=s(o.base+Math.round((r()*2-1)*ia.flagSpread)),e.fillRect(c,t*a,i,a)}for(let i=0;i<1400;i++){let i=r()<.5?0:255;e.fillStyle=`rgba(${i},${i},${i},0.05)`,e.fillRect(r()*t,r()*n,1,1)}e.strokeStyle=s(o.base-ia.joint),e.lineWidth=2;for(let n=0;n<=12;n++)e.beginPath(),e.moveTo(0,n*a),e.lineTo(t,n*a),e.stroke();for(let t=0;t<12;t++)for(let n=0;n<=4;n++){let r=n*i+t%3*i/3;e.beginPath(),e.moveTo(r,t*a),e.lineTo(r,(t+1)*a),e.stroke()}},ashlar(e,t,n){let r=ea,i=de(7310),a=t/Xi.ashlar.tile[0],o=e=>n-e*a,s=.45*a,c=1.2*a,l=.8*a,u=Math.ceil(n/s);e.fillStyle=`#9d9482`,e.fillRect(0,0,t,n);for(let t=0;t<u;t++)for(let a=-1;a<=6;a++){let o=a*c+(t%2?c/2:0),l=n-(t+1)*s,u=i()*14-7;e.fillStyle=`rgb(${Math.round(r.stone[0]+u)},${Math.round(r.stone[1]+u)},${Math.round(r.stone[2]+u)})`,e.fillRect(o+1,l+1,c-2,s-2),e.fillStyle=`rgba(120,110,95,0.10)`,e.fillRect(o+1,l+s*.6,c-2,s*.4-1)}for(let i of[0,1]){let s=(.8+3.2*(i+.5))*a,c=r.span/2*a,l=o(r.sill),u=o(r.spring),d=r.ring*a,f=t=>{e.beginPath(),e.moveTo(s-c-t,l),e.lineTo(s-c-t,u),e.arc(s,u,c+t,Math.PI,0),e.lineTo(s+c+t,l),e.closePath()};e.fillStyle=r.ringTone,f(d),e.fill(),e.fillStyle=`rgba(70,58,42,0.30)`,f(d),e.save(),e.clip(),e.fillRect(s+c,0,d,n),e.restore(),e.save(),f(0),e.clip(),e.fillStyle=`rgba(${r.recessShade.join(`,`)})`,e.fillRect(0,0,t,n);let p=e.createLinearGradient(0,o(r.spring+r.span/2),0,o(r.spring-1.2));p.addColorStop(0,`rgba(40,32,24,0.45)`),p.addColorStop(1,`rgba(40,32,24,0)`),e.fillStyle=p,e.fillRect(0,0,t,n),e.fillStyle=`rgba(40,32,24,0.28)`,e.fillRect(s-c,0,.18*a,n),e.restore(),e.strokeStyle=`rgba(110,98,80,0.55)`,e.lineWidth=1;for(let t=1;t<9;t++){let n=Math.PI+Math.PI*t/9,r=Math.cos(n),i=Math.sin(n);e.beginPath(),e.moveTo(s+r*c,u+i*c),e.lineTo(s+r*(c+d),u+i*(c+d)),e.stroke()}}let d=4*a;e.fillStyle=`#c9bfa8`,e.fillRect(d-.2*a,o(r.top),.4*a,o(0)-o(r.top)),e.fillStyle=`rgba(70,58,42,0.35)`,e.fillRect(d+.2*a-3,o(r.top),3,o(0)-o(r.top));for(let[n,i]of[[r.sill,.25],[r.spring,.18]])e.fillStyle=r.ringTone,e.fillRect(0,o(n),t,i*a),e.fillStyle=`rgba(255,248,232,0.35)`,e.fillRect(0,o(n),t,2),e.fillStyle=`rgba(50,42,30,0.40)`,e.fillRect(0,o(n)+i*a,t,3);e.fillStyle=`#c4baa3`,e.fillRect(0,0,l,n),e.fillStyle=`#d8cfba`,e.fillRect(0,0,3,n),e.fillStyle=`#7a705f`,e.fillRect(l-4,0,4,n),e.fillStyle=`rgba(60,52,40,0.35)`,e.fillRect(l,0,6,n),e.fillStyle=`#a59c89`;for(let t=0;t<=u;t++)e.fillRect(0,n-t*s-1,l,2)},arcade(e,t,n){let r=e=>n*(1-e/8.4),i=e=>t*e/3,a=de(7330);e.fillStyle=`#b9ad93`,e.fillRect(0,0,t,n);for(let n=0;n<8.4;n+=.35){let i=a()*12-6;e.fillStyle=`rgb(${Math.round(186+i)},${Math.round(174+i)},${Math.round(148+i)})`,e.fillRect(0,r(n+.35)+1,t,r(n)-r(n+.35)-1),e.fillStyle=`rgba(110,98,78,0.35)`,e.fillRect(0,r(n)-1,t,1),e.fillRect(n*7%3/3*t,r(n+.35),1,r(n)-r(n+.35))}e.fillStyle=`rgba(95,84,66,0.25)`,e.fillRect(0,r(1),t,r(0)-r(1));let o=(n,i,a)=>{e.fillStyle=a,e.fillRect(0,r(i),t,r(n)-r(i)),e.fillStyle=`rgba(70,60,45,0.45)`,e.fillRect(0,r(n)-2,t,2)};o(3.75,3.95,`#cbbfa6`);let s=i(1.5),c=i(1.05),l=r(6.3)-r(7.35),u=na,d=`rgba(255,247,228,0.55)`,f=`rgba(52,44,32,0.55)`;for(let n of[0,t]){let t=i(u.pilaster/2);e.fillStyle=`#c6baa0`,e.fillRect(n-t,r(7.6),2*t,r(u.sill)-r(7.6)),e.fillStyle=f,e.fillRect(n+t-2,r(7.6),2,r(u.sill)-r(7.6)),e.fillStyle=d,e.fillRect(n-t,r(7.6),2,r(u.sill)-r(7.6))}e.beginPath(),e.moveTo(s-c,r(4.1)),e.lineTo(s-c,r(6.3)),e.ellipse(s,r(6.3),c,l,0,Math.PI,0),e.lineTo(s+c,r(4.1)),e.closePath(),e.fillStyle=`#7f735c`,e.fill(),e.save(),e.clip(),e.fillStyle=`rgba(50,42,30,0.40)`,e.fillRect(s-c,r(7.4),2*c,l*.9),e.fillRect(s-c,r(7.4),i(.22),r(4.1)-r(7.4)),e.restore();for(let[t,n,a]of[[u.ring,i(u.ringWidth),`#d9cfb7`],[u.ring*.45,i(u.ringWidth*.6),`#cfc4aa`]])e.strokeStyle=a,e.lineWidth=n,e.beginPath(),e.ellipse(s,r(6.3),c+i(t),l+i(t),0,Math.PI,0),e.stroke(),e.strokeStyle=f,e.lineWidth=1.5,e.beginPath(),e.ellipse(s,r(6.3),c+i(t)-n/2,l+i(t)-n/2,0,Math.PI,0),e.stroke();{let t=i(u.key[0]),n=i(u.key[1]),a=r(6.3)-l-i(u.ring);e.fillStyle=`#ddd3bb`,e.fillRect(s-t/2,a-n/2,t,n),e.fillStyle=f,e.fillRect(s+t/2-2,a-n/2,2,n),e.fillRect(s-t/2,a+n/2-2,t,2)}for(let[n,a]of[[6.3,u.course],[u.sill,u.course]])for(let[o,l]of n===6.3?[[0,s-c],[s+c,t]]:[[0,t]])e.fillStyle=`#d4c9ae`,e.fillRect(o,r(n),l-o,i(a)),e.fillStyle=d,e.fillRect(o,r(n),l-o,2),e.fillStyle=f,e.fillRect(o,r(n)+i(a),l-o,3);o(7.6,7.85,`#cdc1a7`);{let n=Math.round(3/u.dentil),i=t/n,a=r(7.82),o=r(7.66)-r(7.82);for(let t=0;t<n;t++)e.fillStyle=`#ddd2b9`,e.fillRect(t*i+1,a,i*.55,o),e.fillStyle=f,e.fillRect(t*i+1+i*.55,a,i*.45-1,o)}o(7.85,8.05,`#ddd3bc`),e.fillStyle=f,e.fillRect(0,r(7.85),t,3)},coursing(e,t,n){let r=de(5150),i=n/1.2,a=.36*i,o=.1*i,s=t/Xi.coursing.tile[0],c=Math.max(2,ia.bed*i)/2;e.fillStyle=Yr.mortar,e.fillRect(0,0,t,n);let l=de(4748),u=$r,d=u.perp*s,f=Math.max(c,u.bed*i),p=u.under[1]*i,m=[],h=[];for(let i=0;i<3;i++){let c=n-o-(i+1)*a,g=r()*2-1;r();let _=-((i*.5+ri.phase)%1)*ri.block*s,v=l();for(;_<t-.5;){let t=(r(),ri.block*s),n=Xr(v,r());v=n;let o=ti(n,g,i/2,r());h.push(o),e.fillStyle=o,e.fillRect(_+d/2,c+f,t-d,a-2*f),m.push([_+d/2,c+f,t-d,a-2*f,i]),e.fillStyle=`rgba(${Yr.perp.rgb},${Yr.perp.alpha})`,e.fillRect(_-d/2,c+f,d,a-2*f),e.fillStyle=`rgba(255,246,228,${u.arris})`,e.fillRect(_+d/2,c+a-f-3,t-d,3),e.fillStyle=`rgba(30,26,22,${u.under[0]})`,e.fillRect(_+d/2,c+f,t-d,p),_+=t}}ai(e,m,h,s);let g=e.createLinearGradient(0,0,0,n*.75);g.addColorStop(0,`rgba(22,20,18,${$r.soot[0]})`),g.addColorStop(.45,`rgba(26,23,20,${$r.soot[1]})`),g.addColorStop(1,`rgba(30,26,22,0)`),e.fillStyle=g,e.fillRect(0,0,t,n*.75);let _=Yr.drift;for(let i=0;i<_.n;i++){let i=r()*t,a=(_.len[0]+r()*_.len[1])*s,o=n*(.25+r()*.3),c=.1+r()*.12,l=e.createLinearGradient(0,0,0,o);l.addColorStop(0,`rgba(24,22,20,${c.toFixed(2)})`),l.addColorStop(1,`rgba(24,22,20,0)`),e.fillStyle=l;for(let n of[0,-t,t])e.fillRect(i+n,0,a,o)}for(let i=0;i<6;i++){let i=r()*t,a=1+Math.floor(r()*4);for(let c=0;c<a;c++){let a=i+(r()-.5)*.8*s,c=(2+r()*4)*Ii.drip.width,l=n*(.25+r()*.45),u=n-o*.5,d=e.createLinearGradient(0,u,0,u-l);d.addColorStop(0,`rgba(24,22,20,${((.08+r()*.1)*Ii.drip.alpha).toFixed(2)})`),d.addColorStop(1,`rgba(24,22,20,0)`),e.fillStyle=d;for(let n of[0,-t,t])e.fillRect(a+n,u-l,c,l)}}Ui(e,t,n,s);let v=aa,y=v.pipe,b=e=>n-e*i;e.fillStyle=v.veil.replace(/[\d.]+\)$/,`${$r.veil})`),e.fillRect(0,0,t,n);for(let n=0;n<v.soot;n++){let n=(.4+r()*1.4)*s,a=(.2+r()*.5)*i;Li(e,m,t,r()*t,b(.3+r()*.8),n,a,.08+r()*.17)}Ri(e,m,f,d),oi(e,m,h),ci(e,t,n),si(e,m,t,s,i,f,d,3,p),yi(e,m,h,t,i),Yi(e,t,n,i,s);{let n=b(y.at-y.r),a=b(y.at+y.r),o=n-a,c=ni,l=c.cast[1]*i,u=e.createLinearGradient(0,a,0,a-l);u.addColorStop(0,`rgba(16,14,12,${c.cast[0]})`),u.addColorStop(1,`rgba(8,7,6,0)`),e.fillStyle=u,e.fillRect(0,a-l,t,l);let d=(t,n)=>{let r=e.createLinearGradient(0,t,0,n);return c.tube.forEach(([e,t])=>r.addColorStop(e,t)),r};e.fillStyle=d(n,a),e.fillRect(0,a,t,o);for(let n=0;n<c.dirt;n++){let n=r()*t,i=(.3+r()*1.2)*s;e.fillStyle=`rgba(40,30,22,${(c.dirtAlpha[0]+r()*c.dirtAlpha[1]).toFixed(2)})`;for(let r of[0,-t,t])e.fillRect(n+r,a,i,o)}let f=.016*i;e.fillStyle=d(n+f,a-f);for(let t=y.collar/2;t<Xi.coursing.tile[0];t+=y.collar)e.fillRect((t-.07)*s,a-f,.14*s,o+2*f);let p=ri.strap.over*i;for(let t=y.strap/2;t<Xi.coursing.tile[0];t+=y.strap)e.fillStyle=`#1f1c19`,e.fillRect((t-.03)*s,a-p,.06*s,o+2*p),e.globalAlpha=ri.strap.shade,e.fillStyle=d(n+p,a-p),e.fillRect((t-.03)*s,a-p,.06*s,o+2*p),e.globalAlpha=1}let x=ia.coperShadow*i,S=x+v.fade*i,C=e.createLinearGradient(0,n,0,n-S);C.addColorStop(0,`rgba(30,27,25,${$r.lip[0]})`),C.addColorStop(x/S,`rgba(32,29,27,${$r.lip[1]})`),C.addColorStop(1,`rgba(20,17,15,0)`),e.fillStyle=C,e.fillRect(0,n-S,t,S)},cladding(e,t,n){let r=e.createLinearGradient(0,n,0,0);r.addColorStop(0,`#8e9398`),r.addColorStop(1,`#b9bec2`),e.fillStyle=r,e.fillRect(0,0,t,n);let i=t/8;for(let t=0;t<8;t++){let r=t*i;e.fillStyle=`rgba(255,255,255,0.35)`,e.fillRect(r,0,2,n),e.fillStyle=`rgba(40,44,48,0.45)`,e.fillRect(r+2,0,2,n),e.fillStyle=`rgba(40,44,48,0.12)`,e.fillRect(r+i*.55,0,i*.45,n)}},gableCladding(e,t,n){let r=e.createLinearGradient(0,n,0,0);r.addColorStop(0,`#c4bfb4`),r.addColorStop(1,`#d8d4ca`),e.fillStyle=r,e.fillRect(0,0,t,n);let i=t/8;for(let t=0;t<8;t++){let r=t*i;e.fillStyle=`rgba(255,252,245,0.12)`,e.fillRect(r,0,2,n),e.fillStyle=`rgba(60,62,64,0.2)`,e.fillRect(r+2,0,2,n),e.fillStyle=`rgba(60,62,64,0.05)`,e.fillRect(r+i*.55,0,i*.45,n)}},glazing(e,t,n){let r=$i,i=e=>`rgb(${Math.min(255,Math.round(178*e))},${Math.min(255,Math.round(208*e))},${Math.min(255,Math.round(230*e))})`,a=t/Xi.glazing.tile[0],o=n/Xi.glazing.tile[1];e.fillStyle=`rgb(${Math.round(178*r.pane/r.sky)},${Math.round(208*r.pane)},${Math.min(255,Math.round(230*r.pane*r.sky))})`,e.fillRect(0,0,t,n);let s=Math.max(3,Math.round(r.barWidth*o)),c=Math.max(3,Math.round(r.transomWidth*a));e.fillStyle=i(r.bar);for(let r=0;r<4;r++)e.fillRect(0,Math.round(r*n/4),t,s);for(let r=0;r<2;r++)e.fillRect(Math.round(r*t/2),0,c,n);e.fillStyle=i(r.edge);for(let r=0;r<4;r++)e.fillRect(0,Math.round(r*n/4)+s,t,2);for(let r=0;r<2;r++)e.fillRect(Math.round(r*t/2)+c,0,2,n);let l=Zi,u=de(1313),d=Math.max(2,Math.round(l.barWidth*o)),f=Math.max(2,Math.round(l.barWidth*a));for(let a=0;a<4;a++){let o=Math.round((a+.5)*n/4);e.fillStyle=i(l.bar),e.fillRect(0,o,t,d),e.fillStyle=i(r.edge),e.fillRect(0,o+d,t,1)}for(let a=0;a<2;a++){let o=Math.round((a+.5)*t/2);e.fillStyle=i(l.bar),e.fillRect(o,0,f,n),e.fillStyle=i(r.edge),e.fillRect(o+f,0,1,n)}{let r=Math.max(2,Math.round(Qi.quarter*o)),s=Math.max(2,Math.round(Qi.quarter*a));e.fillStyle=i(l.bar);for(let i=0;i<8;i++)e.fillRect(0,Math.round((i+.5)*n/8),t,r);for(let r=0;r<4;r++)e.fillRect(Math.round((r+.5)*t/4),0,s,n)}for(let r=0;r<4;r++)for(let i=0;i<8;i++){let a=(u()*2-1)*l.paneSpread;e.fillStyle=a<0?`rgba(70,74,78,${-a})`:`rgba(255,255,255,${a})`,e.fillRect(r*t/4,i*n/8,t/4,n/8)}for(let r=0;r<4;r++){let i=Math.round(r*t/4),o=e.createLinearGradient(i,0,i+l.drift*a,0);o.addColorStop(0,`rgba(${l.grime},${l.grimeAlpha})`),o.addColorStop(1,`rgba(${l.grime},0)`),e.fillStyle=o,e.fillRect(i,0,l.drift*a,n)}}},sa=new Map;function ca(e){if(sa.has(e))return sa.get(e);let t=null;if(typeof document<`u`){let n=Xi[e],r=document.createElement(`canvas`);[r.width,r.height]=n.px;let i=r.getContext(`2d`);i&&(oa[e](i,r.width,r.height),t=new g(r),t.colorSpace=P,t.anisotropy=e===`coursing`?Yr.anisotropy:8,t.wrapS=t.wrapT=T,t.repeat.set(1/n.tile[0],1/n.tile[1]))}return sa.set(e,t),t}var la={px:[1024,512],board:[0,0,1024,300],cell:[102.4,102],cellsTop:300,numbers:20};function ua(e){let t=la,[n,r]=t.px;if(e===void 0)return[t.board[0]/n,1-(t.board[1]+t.board[3])/r,(t.board[0]+t.board[2])/n,1-t.board[1]/r];let i=e-1,a=i%10*t.cell[0],o=t.cellsTop+Math.floor(i/10)*t.cell[1];return[a/n,1-(o+t.cell[1])/r,(a+t.cell[0])/n,1-o/r]}var da={rows:5,quiet:[0,6],late:3,lateRow:2,pattern:[[0,`London`,5],[4,`Glasgow`,12],[12,`Aberdeen`,7],[18,`Dunblane`,14],[21,`North Berwick`,3],[30,`Glasgow`,13],[36,`Dundee`,19],[42,`Tweedbank`,8],[45,`Inverness`,6],[50,`Helensburgh`,11]]},fa=Date.UTC(2026,0,15,10,0),pa=new Intl.DateTimeFormat(`en-GB`,{timeZone:`Europe/London`,hour:`numeric`,minute:`numeric`,hourCycle:`h23`});function ma(e){let t=da,n={};for(let t of pa.formatToParts(e))t.type!==`literal`&&(n[t.type]=Number(t.value));let r=(n.hour??0)*60+(n.minute??0),i=e=>`${String(Math.floor(e/60)%24).padStart(2,`0`)}:${String(e%60).padStart(2,`0`)}`,a=[];for(let e=r+1;a.length<t.rows&&e<r+1+2880;e++){let n=Math.floor(e/60)%24,r=e%60;if(n>=t.quiet[0]&&n<t.quiet[1])continue;let o=t.pattern.find(e=>e[0]===r);o&&a.push([i(e),o[1],String(o[2]),a.length===t.lateRow?`Exp ${i(e+t.late)}`:`On time`])}return a}var ha,ga=``;function _a(e,t){let[n,r,i,a]=la.board;e.fillStyle=`#0b0c0d`,e.fillRect(n,r,i,a),e.textBaseline=`middle`;let o=a/(da.rows+.6);e.fillStyle=`#f39a2c`,e.font=`bold ${Math.round(o*.62)}px monospace`,t.forEach((t,i)=>{let a=r+o*(i+.8);e.fillText(t[0],n+24,a),e.fillText(t[1],n+190,a),e.fillText(t[2],n+700,a),e.fillText(t[3],n+790,a)}),e.fillStyle=`rgba(243,154,44,0.35)`,e.fillRect(n+16,r+o*.3,i-32,3),ga=JSON.stringify(t)}var va=NaN;function ya(e){if(!ha||!ba||Math.floor(e/6e4)===va)return;va=Math.floor(e/6e4);let t=ma(e);JSON.stringify(t)!==ga&&(_a(ha,t),ba.needsUpdate=!0)}var ba;function xa(){if(ba!==void 0)return ba;if(ba=null,typeof document>`u`)return null;let e=la,t=document.createElement(`canvas`);[t.width,t.height]=e.px;let n=t.getContext(`2d`);if(!n)return null;ha=n,_a(n,ma(fa));for(let t=1;t<=e.numbers;t++){let r=t-1,i=r%10*e.cell[0],a=e.cellsTop+Math.floor(r/10)*e.cell[1],[o,s]=e.cell;n.fillStyle=`#1f4a96`,n.fillRect(i,a,o,s),n.strokeStyle=`#f4f4f0`,n.lineWidth=5,n.strokeRect(i+7,a+7,o-14,s-14),n.fillStyle=`#f4f4f0`,n.font=`bold ${Math.round(s*.58)}px sans-serif`,n.textAlign=`center`,n.fillText(String(t),i+o/2,a+s*.54),n.textAlign=`start`}let r=new g(t);return r.colorSpace=P,r.anisotropy=8,ba=r,r}var z=e=>e.toFixed(4),Sa={pane:[.5,1.2],px:[4,7],bar:[.5,.66],sky:.2,slope:.1,wave:[13,5.3],ramp:[.82,1.12],far:[55,85],farEnd:[260,360],farRamp:[.45,1.05],farUp:[.55,.95],face:[.15,.3],above:[2.5,5.5],glare:[.9,.97]};function Ca(){let e=Sa,t=K,n=hs,r=ys.transom,i=sc.west;return`// waverley-roof-w40-glass-begin
#ifdef USE_MAP
{
  vec2 w40Plan = vMapUv*vec2(${Xi.cassettes.tile.map(e=>e.toFixed(3)).join(`,`)});
  float w40S = (w40Plan.x-${z(t.phase)})/${z(t.pitch/2)};
  float w40Slope = floor(w40S);
  float w40Up = fract(w40S);
  w40Up = mix(w40Up,1.0-w40Up,w40Slope-2.0*floor(0.5*w40Slope)); // 0 at the gutter, 1 at the ridge, on either slope
  float w40H = fract(sin(w40Slope*7.31+1.7)*43758.5453);
  vec3 w40Zv = normalize((viewMatrix*vec4(0.0,0.0,1.0,0.0)).xyz);
  float w40Fw = max(fwidth(dot(vViewPosition,w40Zv)),1e-5)/${z(n.mullion)};
  float w40Near = 1.0-smoothstep(${z(1/e.px[1])},${z(1/e.px[0])},w40Fw);
  float w40Col = floor(w40Plan.y/${z(n.mullion)});
  float w40C = floor(w40Plan.y/${z(r.column)});
  float w40Lap = floor(w40Plan.x/${z(r.every)}+0.5*(w40C-2.0*floor(0.5*w40C)));
  float w40Ph = fract(sin(dot(vec2(w40Col,w40Lap),vec2(12.9898,78.233)))*43758.5453);
  // pass 4 (w40 roof p1 score, defect: wv-north-bridge-side x 850-1000 y 255-282, glass seen at a glance broke into dark pane steps): the
  // pane, drift and slope spread fade out as the glass turns edge-on to the eye (|N.V| under WAVERLEY_W40_GLASS.face), to the even sky reflection
  float w40Face = smoothstep(${z(e.face[0])},${z(e.face[1])},abs(dot(normalize(normal),normalize(vViewPosition))));
  float w40Pane = mix(1.0,mix(${z(e.pane[0])},${z(e.pane[1])},w40Ph),w40Near*w40Face);
  float w40Sky = 1.0+w40Face*${z(e.sky)}*(0.6*sin(6.2832*(w40Plan.y/${z(e.wave[0])}+w40H))+0.4*sin(6.2832*(w40Plan.y/${z(e.wave[1])}+2.0*w40H)));
  float w40K = w40Pane*w40Sky*mix(${z(e.ramp[0])},${z(e.ramp[1])},w40Up)*(1.0+w40Face*${z(e.slope)}*(2.0*w40H-1.0));
  w40K = mix(w40K,mix(${z(e.farRamp[0])},${z(e.farRamp[1])},smoothstep(${z(e.farUp[0])},${z(e.farUp[1])},w40Up)),smoothstep(${z(e.far[0])},${z(e.far[1])},length(vViewPosition))*(1.0-smoothstep(${z(e.farEnd[0])},${z(e.farEnd[1])},length(vViewPosition))));
  float w40L = dot(gl_FragColor.rgb,vec3(0.2126,0.7152,0.0722));
  w40K = mix(w40K,1.0,smoothstep(${z(e.bar[0])},${z(e.bar[1])},w40L)*w40Near); // the near bars keep their tone
  w40K = mix(w40K,1.0,smoothstep(${z(e.glare[0])},${z(e.glare[1])},w40L)); // and the sun's glare
  vec3 w40Dir = normalize((vec4(-vViewPosition,0.0)*viewMatrix).xyz);
  // pass 4b (own r4 capture: wv-north-bridge-side, its eye at 2.5 m under the roof, still drew the pane steps at |N.V| over .3): only
  // where the eye stands WAVERLEY_W40_GLASS.above m over the glass (wv-roof-from-north-bridge's 6 m and more, wv-overview's hundreds)
  float w40Above = smoothstep(${z(e.above[0])},${z(e.above[1])},(vec4(vViewPosition,0.0)*viewMatrix).y);
  w40K = mix(1.0,w40K,smoothstep(${z(i[0])},${z(i[1])},-w40Dir.x)*w40Above);
  gl_FragColor.rgb = min(gl_FragColor.rgb*mix(1.0,w40K,WAVERLEY_SHEEN_DAY),max(gl_FragColor.rgb,vec3(${z(e.glare[0])})));
}
#endif
// waverley-roof-w40-glass-end`}function wa(){let e=Sa,t=K,n=sc.west;return`// waverley-roof-w40-strips-begin
{
  vec3 w40N = (vec4(normalize(vNormal),0.0)*viewMatrix).xyz;
  float w40Up = 1.0-2.0*abs(fract((vRoofGrateX-${z(t.phase)})/${z(t.pitch)})-0.5);
  float w40F = smoothstep(${z(e.far[0])},${z(e.far[1])},length(vViewPosition))*(1.0-smoothstep(${z(e.farEnd[0])},${z(e.farEnd[1])},length(vViewPosition)))*(1.0-smoothstep(0.4,0.6,abs(w40N.z)));
  w40F *= smoothstep(${z(n[0])},${z(n[1])},-normalize((vec4(-vViewPosition,0.0)*viewMatrix).xyz).x)*smoothstep(${z(e.above[0])},${z(e.above[1])},(vec4(vViewPosition,0.0)*viewMatrix).y);
  diffuseColor.rgb *= mix(1.0,mix(${z(e.farRamp[0])},${z(e.farRamp[1])},smoothstep(${z(e.farUp[0])},${z(e.farUp[1])},w40Up)),w40F*( WAVERLEY_W39_STRIP_DAY ));
}
// waverley-roof-w40-strips-end`}var Ta={grade:[.833,1.2],power:1.2,warm:[1.14,.98,.74],tint:[.35,1]};function Ea(){let e=Ta,t=K,n=.2126*e.warm[0]+.7152*e.warm[1]+.0722*e.warm[2];return`// waverley-roof-w40-night-begin (wave 40, WAVERLEY_W40_NIGHT)
if (abs(vStationLampNormal.x) > 0.10 && uStationLampSnow < 1.0) {
  float w40T = 1.0-2.0*abs(fract((vStationLampWorld.x-${z(t.phase)})/${z(t.pitch)})-0.5);
  float w40G = ${z(e.grade[0])}+${z(e.grade[1]-e.grade[0])}*pow(w40T,${z(e.power)});
  vec3 w40Warm = mix(vec3(1.0),vec3(${e.warm.map(e=>z(e/n)).join(`,`)}),mix(${z(e.tint[0])},${z(e.tint[1])},w40T));
  vec3 w40K = mix(vec3(1.0),w40G*w40Warm,uStationLampLevel);
  totalEmissiveRadiance *= w40K;
  diffuseColor.rgb *= w40K; // the lights are summed after this block
}
// waverley-roof-w40-night-end`}var B=e=>e.toFixed(4),Da={pane:[.68,.92],ry:[.72,.95],barShare:.4,barCap:.56};function Oa(){let e=Da,t=Sa,n=hs,r=sc.west;return`// waverley-roofglass-w41-day-begin
#ifdef USE_MAP
{
  vec3 w41Dir = normalize((vec4(-vViewPosition,0.0)*viewMatrix).xyz);
  float w41Above = smoothstep(${B(t.above[0])},${B(t.above[1])},(vec4(vViewPosition,0.0)*viewMatrix).y);
  float w41Dist = length(vViewPosition);
  float w41Gate = smoothstep(${B(r[0])},${B(r[1])},-w41Dir.x)*w41Above*(1.0-smoothstep(${B(t.farEnd[0])},${B(t.farEnd[1])},w41Dist))*WAVERLEY_SHEEN_DAY;
  vec3 w41R = reflect(-normalize(vViewPosition),normalize(normal));
  float w41Ry = (vec4(w41R,0.0)*viewMatrix).y;
  float w41Pane = mix(${B(e.pane[1])},${B(e.pane[0])},smoothstep(${B(e.ry[0])},${B(e.ry[1])},w41Ry));
  vec3 w41Zv = normalize((viewMatrix*vec4(0.0,0.0,1.0,0.0)).xyz);
  float w41Fw = max(fwidth(dot(vViewPosition,w41Zv)),1e-5)/${B(n.mullion)}; // as wave 40: a 0.3 m pane column over 1/w41Fw px
  float w41Near = 1.0-smoothstep(${B(1/t.px[1])},${B(1/t.px[0])},w41Fw);
  float w41L = dot(gl_FragColor.rgb,vec3(0.2126,0.7152,0.0722));
  float w41K = mix(w41Pane,min(mix(1.0,w41Pane,${B(e.barShare)}),${B(e.barCap)}/max(w41L,1e-3)),smoothstep(${B(t.bar[0])},${B(t.bar[1])},w41L)*w41Near);
  w41K = mix(w41K,1.0,smoothstep(${B(t.glare[0])},${B(t.glare[1])},w41L)); // the sun's glare
  gl_FragColor.rgb = min(gl_FragColor.rgb*mix(1.0,w41K,w41Gate),max(gl_FragColor.rgb,vec3(${B(t.glare[0])})));
}
#endif
// waverley-roofglass-w41-day-end`}var ka={dark:.62,panes:1,grade:[.25,1.75],vary:[.72,1],cool:[.86,1,1.2],tint:.7,far:1.5,px:[10,24],dist:[180,260]};function Aa(){let e=ka,t=K,n=ys.transom,r=sc.west,i=Sa.above,a=.2126*e.cool[0]+.7152*e.cool[1]+.0722*e.cool[2],o=t.pitch/2/e.panes;return`// waverley-roofglass-w41-night-begin (wave 41, WAVERLEY_W41_NIGHT)
if (abs(vStationLampNormal.x) > 0.10 && uStationLampSnow < 1.0) {
  float w41S = (vStationLampWorld.x-${B(t.phase)})/${B(t.pitch/2)};
  float w41Slope = floor(w41S);
  float w41Up = fract(w41S);
  w41Up = mix(w41Up,1.0-w41Up,w41Slope-2.0*floor(0.5*w41Slope)); // 0 at the gutter, 1 at the ridge, on either slope
  float w41U = w41Up*${B(e.panes)};
  float w41T = fract(w41U); // 0 at the sheet's low edge, 1 at its upper (ridge-side) edge
  float w41Id = w41Slope*${B(e.panes)}+floor(w41U);
  float w41Col = floor(vStationLampWorld.z/${B(n.column)});
  float w41H = fract(sin(dot(vec2(w41Id,w41Col),vec2(12.9898,78.233)))*43758.5453);
  // pass 2 (own rg1 capture, night wv-calton-hill-d2: the grade on far sheets a few px tall read as blotches): only where a sheet spans
  // WAVERLEY_W41_NIGHT.px[1] px or more (none by .px[0]); the unresolved far rows take .far instead
  float w41Res = 1.0-smoothstep(${B(1/e.px[1])},${B(1/e.px[0])},max(fwidth(vStationLampWorld.x/${B(o)}),1e-5));
  vec3 w41Eye = cameraPosition-vStationLampWorld;
  float w41Gate = uStationLampLevel*smoothstep(${B(r[0])},${B(r[1])},normalize(w41Eye).x)*smoothstep(${B(i[0])},${B(i[1])},w41Eye.y)*(1.0-smoothstep(${B(e.dist[0])},${B(e.dist[1])},length(w41Eye)));
  vec3 w41Near = ${B(e.dark)}*mix(${B(e.grade[0])},${B(e.grade[1])},w41T)*mix(${B(e.vary[0])},${B(e.vary[1])},w41H)
    *mix(vec3(1.0),vec3(${e.cool.map(e=>B(e/a)).join(`,`)}),${B(e.tint)}*(1.0-w41T));
  vec3 w41K = mix(vec3(1.0),mix(vec3(${B(e.far)}),w41Near,w41Res),w41Gate);
  totalEmissiveRadiance *= w41K;
  diffuseColor.rgb *= w41K; // the lights are summed after this block
}
// waverley-roofglass-w41-night-end`}var V=e=>e.toFixed(4),ja=e=>[e,e,e],Ma={lift:1.55,knee:[.3,.85],chroma:.2,level:[-1,0],bars:{period:.15,px:[5,9],width:1.3,lift:.35},ramp:[.88,1.14]};function Na(){let e=Ma,t=sc.west,n=K;return`// waverley-roof-w42-east-begin
#ifdef USE_MAP
{
  float w42Gate = smoothstep(${V(t[0])},${V(t[1])},normalize((vec4(-vViewPosition,0.0)*viewMatrix).xyz).x)
    *smoothstep(${V(e.level[0])},${V(e.level[1])},(vec4(vViewPosition,0.0)*viewMatrix).y)*WAVERLEY_SHEEN_DAY;
  float w42L = dot(gl_FragColor.rgb,vec3(0.2126,0.7152,0.0722));
  // pass 5b (own r6 capture: no bar showed in wv-waverley-bridge-east by the map's plan coordinates): the world position, from the eye
  vec2 w42Plan = (cameraPosition+(vec4(-vViewPosition,0.0)*viewMatrix).xyz).xz;
  float w42Up = 1.0-abs(2.0*fract((w42Plan.x-${V(n.phase)})/${V(n.pitch)})-1.0); // 0 at the gutter, 1 at the ridge, on either slope
  float w42K = mix(${V(e.lift)}*mix(${V(e.ramp[0])},${V(e.ramp[1])},w42Up),1.0,smoothstep(${V(e.knee[0])},${V(e.knee[1])},w42L));
  float w42U = w42Plan.y/${V(e.bars.period)};
  float w42Fw = max(fwidth(w42U),1e-5);
  float w42In = 1.0-smoothstep(${V(1/e.bars.px[1])},${V(1/e.bars.px[0])},w42Fw);
  float w42Wf = min(${V(e.bars.width)}*w42Fw,0.3);
  float w42A = w42U-0.5*w42Fw;
  float w42B = w42U+0.5*w42Fw;
  float w42Bar = clamp(((floor(w42B)*w42Wf+min(fract(w42B),w42Wf))-(floor(w42A)*w42Wf+min(fract(w42A),w42Wf)))/w42Fw,0.0,1.0);
  vec3 w42C = (vec3(w42L)+${V(e.chroma)}*(gl_FragColor.rgb-vec3(w42L)))*w42K*(1.0+${V(e.bars.lift)}*w42Bar*w42In);
  w42C = min(w42C,max(gl_FragColor.rgb,vec3(${V(e.knee[1])}))); // nothing lifted over the knee: the bright bars and glare keep their level
  gl_FragColor.rgb = mix(gl_FragColor.rgb,w42C,w42Gate);
}
#endif
// waverley-roof-w42-east-end`}var Pa={keep:.12,eye:[[-1.6,-.8],[.4,.9]]};function Fa(){let e=Pa,t=Do.rib,n=K,r=n.gutter+n.rise,i=t.dark*(1-t.lit)+t.edge*t.lit;return`  // waverley-roof-w42-vent-begin
  if (w35Sd < ${V(po.ridge)}) {
    float w42Eye = cameraPosition.y-${V(r)};
    float w42On = smoothstep(${V(e.eye[0][0])},${V(e.eye[0][1])},w42Eye)*(1.0-smoothstep(${V(e.eye[1][0])},${V(e.eye[1][1])},w42Eye));
    float w42Mean = mix(${V(i)},${V(t.far)},smoothstep(${V(t.fade[0])},${V(t.fade[1])},ribW));
    vec3 w42Rib = diffuseColor.rgb/max(w35Slat,vec3(1e-4));
    diffuseColor.rgb = mix(diffuseColor.rgb,w35Slat*(w42Mean+${V(e.keep)}*(w42Rib-w42Mean)),w42On);
  }
  // waverley-roof-w42-vent-end`}var Ia={at:[66,78,90,102],from:.65,to:1.65,lift:.12,rail:1.05,knee:.5,bar:.06,post:1.8,clear:.9,deck:ja(.09),fascia:ja(.14),handrail:ja(.66),hatch:{every:13,len:1.4,height:.35,tone:ja(.26)}},La={z:3,x:[56.5,83.5],width:.8,lift:[.15,.62],rail:1.05,post:1.5,bar:.06,deck:ja(.2),truss:ja(.62)},Ra={glow:[.04,.031,.02],slat:.2,cover:.45,fade:[.45,1]};function za(){let e=Ra,t=Ia.deck[0],n=e.glow;return`// waverley-roof-w42-walkway-night-begin
#ifdef USE_COLOR
{
  float w42Deck = step(abs(vColor.r-${V(t)}),0.003)*step(abs(vColor.b-${V(t)}),0.003);
  float w42U = vW22ValleyWorld.z/${V(e.slat)};
  float w42Fw = max(fwidth(w42U),1e-4);
  float w42A = w42U-0.5*w42Fw;
  float w42B = w42U+0.5*w42Fw;
  float w42Slat = clamp(((floor(w42B)*${V(e.cover)}+min(fract(w42B),${V(e.cover)}))-(floor(w42A)*${V(e.cover)}+min(fract(w42A),${V(e.cover)})))/w42Fw,0.0,1.0);
  float w42In = texture2D(uW22ValleyLight,(vW22ValleyWorld.xz-uW22ValleyRect.xy)*uW22ValleyRect.zw).r;
  totalEmissiveRadiance += uW22ValleyLevel*w42Deck*(1.0-w42Slat)*mix(${V(e.fade[0])},${V(e.fade[1])},w42In)*vec3(${n.map(V).join(`,`)});
}
#endif
// waverley-roof-w42-walkway-night-end`}function Ba(e,t,n=[]){let r=new we({colored:!0}),i=Ia,a=i.hatch,o=K,s=To.edge,c=[...t,...n],l=Po.gantry,u=La,d=(t,n)=>{let r=Go(e,c,t-s).map(([e,t])=>[e+s,t-s]);for(let i of[t,(t+n)/2,n,n+s])r=r.flatMap(([t,n])=>Go(e,c,i).flatMap(([e,r])=>{let i=Math.max(t,e+s),a=Math.min(n,r-s);return a>i?[[i,a]]:[]}));return r},f=[[l.z-l.width/2-i.clear,l.z+l.width/2+i.clear],[u.z-u.width/2-i.clear,u.z+u.width/2+i.clear]],p=e=>{let t=d(e,e+i.to);for(let[e,n]of f)t=t.flatMap(([t,r])=>r<=e||t>=n?[[t,r]]:[[t,e],[n,r]]);return t.filter(([e,t])=>t-e>=2)},m=(e,t,n,i,a,s)=>{let c=e=>Io(e,o),l=Math.max(c(e),c(t))+a;r.poly([[e,l,n],[e,l,i],[t,l,i],[t,l,n]],void 0,{facing:[0,1,0],color:s}),r.poly([[t,c(t),n],[t,c(t),i],[t,l,i],[t,l,n]],void 0,{facing:[1,0,0],color:s}),r.poly([[e,c(e),n],[e,c(e),i],[e,l,i],[e,l,n]],void 0,{facing:[-1,0,0],color:s});for(let[a,o]of[[n,-1],[i,1]])r.poly([[e,c(e),a],[t,c(t),a],[t,l,a],[e,l,a]],void 0,{facing:[0,0,o],color:s})};for(let e of i.at){let t=e+i.from,n=e+i.to,s=Io(t,o)+i.lift,c=Io(n,o)+i.lift,l=Io(n,o);for(let[u,d]of p(e)){let e=Math.max(1,Math.round((d-u+a.len)/(a.every+a.len))),f=(d-u-(e-1)*a.len)/e;for(let d=0;d<e;d++){let e=u+d*(f+a.len),p=e+f;d>0&&m(t,n,e-a.len+.15,e-.15,a.height,a.tone),r.poly([[t,s,e],[t,s,p],[n,c,p],[n,c,e]],void 0,{facing:[o.rise/(o.pitch/2),1,0],color:i.deck}),r.poly([[n,l,e],[n,l,p],[n,c,p],[n,c,e]],void 0,{facing:[1,0,0],color:i.fascia});for(let t of[i.rail,i.knee])r.poly([[n,c+t-i.bar,e],[n,c+t-i.bar,p],[n,c+t,p],[n,c+t,e]],void 0,{facing:[1,0,0],color:i.handrail});let h=Math.max(1,Math.round((p-e)/i.post));for(let t=0;t<=h;t++){let a=Math.min(p-i.bar/2,Math.max(e+i.bar/2,e+(p-e)*t/h));r.poly([[n,c,a-i.bar/2],[n,c,a+i.bar/2],[n,c+i.rail,a+i.bar/2],[n,c+i.rail,a-i.bar/2]],void 0,{facing:[1,0,0],color:i.handrail})}}}}let h=[u.z-u.width/2,u.z+u.width/2],g=o.pitch/2,_=u.bar;for(let e=Math.floor((u.x[0]-o.phase)/g);o.phase+e*g<u.x[1];e++){let t=Math.max(u.x[0],o.phase+e*g),n=Math.min(u.x[1],o.phase+(e+1)*g);if(n-t<.5||!d(t,n).some(([e,t])=>e<=h[0]&&t>=h[1]))continue;let i=e=>u.lift[0]+(u.lift[1]-u.lift[0])*(Io(e,o)-o.gutter)/o.rise,a=Io(t,o)+i(t),s=Io(n,o)+i(n),c=e=>a+(s-a)*(e-t)/(n-t);r.poly([[t,a,h[0]],[n,s,h[0]],[n,s,h[1]],[t,a,h[1]]],void 0,{facing:[0,1,0],color:u.deck});for(let[e,i]of h.entries()){let l=[0,0,e?1:-1],d=u.truss;r.poly([[t,Io(t,o),i],[n,Io(n,o),i],[n,s-_,i],[t,a-_,i]],void 0,{facing:l,color:u.deck});for(let[e,o]of[[-_,0],[u.rail-_,u.rail]])r.poly([[t,a+e,i],[n,s+e,i],[n,s+o,i],[t,a+o,i]],void 0,{facing:l,color:d});let f=Math.max(1,Math.round((n-t)/u.post));for(let e=0;e<=f;e++){let a=Math.min(n-_/2,Math.max(t+_/2,t+(n-t)*e/f)),s=c(a);if(r.poly([[a-_/2,Io(a,o)+.02,i],[a+_/2,Io(a,o)+.02,i],[a+_/2,s+u.rail,i],[a-_/2,s+u.rail,i]],void 0,{facing:l,color:d}),e<f){let o=t+(n-t)*(e+1)/f,[s,p]=e%2?[a,o]:[o,a];r.poly([[s-_/2,c(s),i],[s+_/2,c(s),i],[p+_/2,c(p)+u.rail,i],[p-_/2,c(p)+u.rail,i]],void 0,{facing:l,color:d})}}}}return r}var H=e=>e.toFixed(4),Va={level:.4,even:.75,pane:[.46,.54],ramp:[.88,1.12],tint:[.985,1,1.03],px:[2.5,4.5]};function Ha(){let e=Va,t=Sa,n=hs,r=sc.west,i=K,a=.2126*e.tint[0]+.7152*e.tint[1]+.0722*e.tint[2];return`// waverley-roof-w43-glass-begin
#ifdef USE_MAP
{
  vec3 w43Dir = normalize((vec4(-vViewPosition,0.0)*viewMatrix).xyz);
  float w43Dist = length(vViewPosition);
  float w43Gate = smoothstep(${H(r[0])},${H(r[1])},-w43Dir.x)*smoothstep(${H(t.above[0])},${H(t.above[1])},(vec4(vViewPosition,0.0)*viewMatrix).y)
    *(1.0-smoothstep(${H(t.farEnd[0])},${H(t.farEnd[1])},w43Dist))*WAVERLEY_SHEEN_DAY;
  vec3 w43Zv = normalize((viewMatrix*vec4(0.0,0.0,1.0,0.0)).xyz);
  float w43Fw = max(fwidth(dot(vViewPosition,w43Zv)),1e-5)/${H(n.mullion)}; // a 0.3 m pane column over 1/w43Fw px
  float w43Near = 1.0-smoothstep(${H(1/e.px[1])},${H(1/e.px[0])},w43Fw);
  float w43X = (cameraPosition+(vec4(-vViewPosition,0.0)*viewMatrix).xyz).x;
  float w43Up = 1.0-abs(2.0*fract((w43X-${H(i.phase)})/${H(i.pitch)})-1.0); // 0 at the gutter, 1 at the ridge, on either slope
  float w43L = dot(gl_FragColor.rgb,vec3(0.2126,0.7152,0.0722));
  float w43Pane = 1.0-smoothstep(${H(e.pane[0])},${H(e.pane[1])},w43L);
  float w43T = ${H(e.level)}*mix(${H(e.ramp[0])},${H(e.ramp[1])},w43Up);
  float w43New = mix(w43L,w43T,${H(e.even)}*w43Pane);
  vec3 w43C = vec3(w43New)*vec3(${e.tint.map(e=>H(e/a)).join(`,`)});
  gl_FragColor.rgb = mix(gl_FragColor.rgb,w43C,w43Gate*w43Near*w43Pane);
}
#endif
// waverley-roof-w43-glass-end`}var Ua={grey:.9,tint:[.99,1,1.02],tone:1.04,cap:.86,slat:{period:.35,shade:.14,shadeTone:.6,lit:.06,litTone:1.12,px:[3,6]},far:.92,eye:[3.5,5.5]};function Wa(){let e=Ua,t=e.slat,n=ta,r=K,i=.2126*e.tint[0]+.7152*e.tint[1]+.0722*e.tint[2],a=1+(t.shadeTone-1)*t.shade/t.period+(t.litTone-1)*t.lit/t.period;return`// waverley-gable-w43-begin
{
  float w43In = gableOut*( WAVERLEY_GABLE_SKY_DAY )*smoothstep(${H(r.gutter+e.eye[0])},${H(r.gutter+e.eye[1])},cameraPosition.y);
  float w43U = dot( vGableWorld.xz, vec2( ${H(n.out[1])}, ${H(-n.out[0])} ) )/${H(t.period)};
  float w43Fw = max(fwidth(w43U),1e-4);
  float w43Res = 1.0-smoothstep(${H(1/t.px[1])},${H(1/t.px[0])},w43Fw);
  float w43Sh = waverleyGablePulse( w43U, ${H(t.shade/t.period)} );
  float w43Li = waverleyGablePulse( w43U-${H(t.shade/t.period)}, ${H(t.lit/t.period)} );
  float w43K = mix(${H(a*e.far)},1.0+${H(t.shadeTone-1)}*w43Sh+${H(t.litTone-1)}*w43Li,w43Res);
  float w43L = dot(gl_FragColor.rgb,vec3(0.2126,0.7152,0.0722));
  vec3 w43C = mix(gl_FragColor.rgb,vec3(w43L)*vec3(${e.tint.map(e=>H(e/i)).join(`,`)}),${H(e.grey)});
  w43C = min(w43C*${H(e.tone)},max(w43C,vec3(${H(e.cap)})))*w43K;
  gl_FragColor.rgb = mix(gl_FragColor.rgb,w43C,w43In);
}
// waverley-gable-w43-end`}var U=e=>e.toFixed(4),Ga={laps:4,width:.12,minPx:1.5,bar:.12,px:[5,9],bay:7.2,seam:1,knee:1.2,over:.15,vary:[.7,1.45],warm:[1.3,.98,.6],cool:[.8,.97,1.4],tint:1,near:[40,150],farWarm:.85,pool:[.45,1.55]};function Ka(){let e=Ga,t=ka,n=ys.transom,r=K,i=sc.west,a=Sa.above,o=ka.dist,s=.2126*e.warm[0]+.7152*e.warm[1]+.0722*e.warm[2],c=.2126*e.cool[0]+.7152*e.cool[1]+.0722*e.cool[2],l=r.pitch/2/e.laps,u=e.width/l;return`// waverley-roofnight-w44-begin (wave 44, WAVERLEY_W44_ROOFNIGHT)
if (abs(vStationLampNormal.x) > 0.10 && uStationLampSnow < 1.0) {
  float w44S = (vStationLampWorld.x-${U(r.phase)})/${U(r.pitch/2)};
  float w44Slope = floor(w44S);
  float w44U = vStationLampWorld.x/${U(l)};
  float w44Fw = max(fwidth(w44U),1e-5);
  float w44In = 1.0-smoothstep(${U(1/e.px[1])},${U(1/e.px[0])},w44Fw);
  float w44Wf = min(0.4,max(${U(u)},${U(e.minPx)}*w44Fw));
  float w44A = w44U-0.5*w44Fw;
  float w44B = w44U+0.5*w44Fw;
  float w44Bar = clamp(((floor(w44B)*w44Wf+min(fract(w44B),w44Wf))-(floor(w44A)*w44Wf+min(fract(w44A),w44Wf)))/w44Fw,0.0,1.0);
  float w44Rule = mix(1.0,(1.0-${U(1-e.bar)}*w44Bar)/(1.0-${U(1-e.bar)}*w44Wf),w44In);
  float w44Bay = floor(vStationLampWorld.z/${U(e.bay)});
  float w44T = fract(vStationLampWorld.z/${U(e.bay)});
  float w44Hb = fract(sin(dot(vec2(w44Slope,w44Bay),vec2(39.3468,11.1351)))*24634.6345);
  // pass 2 (p1 score: a hard step between neighbouring bays at the seam): within \`seam\` m of a seam the level blends to the mean of
  // the two bays, so it is continuous across the seam
  float w44Hn = fract(sin(dot(vec2(w44Slope,w44Bay+(w44T<0.5?-1.0:1.0)),vec2(39.3468,11.1351)))*24634.6345);
  w44Hb = mix(0.5*(w44Hb+w44Hn),w44Hb,smoothstep(0.0,${U(e.seam)},min(w44T,1.0-w44T)*${U(e.bay)}));
  vec3 w44Eye = cameraPosition-vStationLampWorld;
  float w44Gate = uStationLampLevel*smoothstep(${U(i[0])},${U(i[1])},normalize(w44Eye).x)*smoothstep(${U(a[0])},${U(a[1])},w44Eye.y)*(1.0-smoothstep(${U(o[0])},${U(o[1])},length(w44Eye)));
  float w44Near = mix(1.0,${U(e.farWarm)},smoothstep(${U(e.near[0])},${U(e.near[1])},length(w44Eye)));
  // wave 41's tone per 0.9 m column, gutter to ridge (the boards), taken back out where it was drawn: the same hash, resolve and gate
  float w44H41 = fract(sin(dot(vec2(w44Slope*${U(t.panes)},floor(vStationLampWorld.z/${U(n.column)})),vec2(12.9898,78.233)))*43758.5453);
  float w44Res41 = 1.0-smoothstep(${U(1/t.px[1])},${U(1/t.px[0])},max(fwidth(vStationLampWorld.x/${U(r.pitch/2/t.panes)}),1e-5));
  float w44Lv = mix(${U(e.vary[0])},${U(e.vary[1])},w44Hb);
  // a pool of light from the lamps below across the middle of each bay (mean 1 over the bay), its core the warmest
  float w44Pool = 0.5-0.5*cos(6.2831853*w44T);
  w44Lv *= mix(${U(e.pool[0])},${U(e.pool[1])},w44Pool);
  // pass 2b (own b1 capture: the brightest pool x 1050-1210 y 475-530 still max 166, 114 px over 140): the level over \`knee\` rises
  // at only \`over\` of its rate, and the hottest cores lose a third of their warmth, so no bay reads as a cream panel
  float w44Hot = smoothstep(${U(e.knee)},${U(e.knee+.8)},w44Lv);
  w44Lv = w44Lv>${U(e.knee)}?${U(e.knee)}+${U(e.over)}*(w44Lv-${U(e.knee)}):w44Lv;
  w44Lv /= mix(1.0,mix(${U(t.vary[0])},${U(t.vary[1])},w44H41),w44Res41*w44Gate/max(uStationLampLevel,1e-3)); // after the knee, so the cancel stays exact
  float w44Warm = ${U(e.tint)}*w44Near*clamp(2.0*w44Hb-1.0+(w44Pool-0.5),-1.0,1.0)*(1.0-0.33*w44Hot);
  vec3 w44K = w44Rule*w44Lv*mix(vec3(1.0),w44Warm>0.0?vec3(${e.warm.map(e=>U(e/s)).join(`,`)}):vec3(${e.cool.map(e=>U(e/c)).join(`,`)}),abs(w44Warm));
  w44K = mix(vec3(1.0),w44K,w44Gate);
  totalEmissiveRadiance *= w44K;
  diffuseColor.rgb *= w44K; // the lights are summed after this block
}
// waverley-roofnight-w44-end`}var W=e=>e.toFixed(4),qa={shade:.5,lit:1.3,up:[.2,.8],slope:[.1,.2],aerial:.5,fade:[90,240],cap:.78};function Ja(e,t){let n=qa,r=Sa,i=sc.west,a=K;return`// waverley-roof-w45-far-begin (wave 45, WAVERLEY_W45_FAR)
{
  vec3 w45V = (vec4(vViewPosition,0.0)*viewMatrix).xyz; // the fragment to the eye, world
  vec3 w45N = ${t};
  float w45D = length(vViewPosition);
  float w45Gate = smoothstep(${W(i[0])},${W(i[1])},-normalize(-w45V).x)*smoothstep(${W(r.above[0])},${W(r.above[1])},w45V.y)
    *smoothstep(${W(r.far[0])},${W(r.far[1])},w45D)*(1.0-smoothstep(${W(r.farEnd[0])},${W(r.farEnd[1])},w45D))
    *smoothstep(${W(n.slope[0])},${W(n.slope[1])},abs(w45N.x))*smoothstep(0.4,0.6,w45N.y)*(${e});
  float w45X = cameraPosition.x-w45V.x;
  float w45Up = 1.0-abs(2.0*fract((w45X-${W(a.phase)})/${W(a.pitch)})-1.0); // 0 at the gutter, 1 at the ridge, on either slope
  // pass 2 (own r1 capture: the far rows y 385-405 only lifted, their furrow side hidden behind the row in front): the ramp runs over the
  // part of the slope the eye sees over the ridge in front, from \`upMin\` (where the sight line over that ridge meets this slope) to the ridge
  float w45Crest = cameraPosition.y-w45V.y+(1.0-w45Up)*${W(a.rise)};
  float w45Q = max(cameraPosition.y-w45Crest,0.05)/max(abs(w45V.x),1.0); // the sight line's drop per metre of plan
  float w45Min = clamp((${W(2*a.rise)}/(${W(a.rise/(a.pitch/2))}+w45Q)-${W(a.pitch/2)})/${W(a.pitch/2)},0.0,0.95);
  float w45T = clamp((w45Up-w45Min)/(1.0-w45Min),0.0,1.0);
  float w45K = mix(${W(n.shade)},${W(n.lit)},smoothstep(${W(n.up[0])},${W(n.up[1])},w45T));
  w45K = w45N.x*w45V.x > 0.0 ? w45K : ${W(n.shade)}; // a slope facing away from the eye is in shade
  w45K = 1.0+(w45K-1.0)*mix(1.0,${W(n.aerial)},smoothstep(${W(n.fade[0])},${W(n.fade[1])},w45D));
  vec3 w45C = min(gl_FragColor.rgb*w45K,max(gl_FragColor.rgb,vec3(${W(n.cap)})));
  gl_FragColor.rgb = mix(gl_FragColor.rgb,w45C,w45Gate);
}
// waverley-roof-w45-far-end`}var Ya={soften:.75};function Xa(){let e=pc,t=Ya.soften,n=sc.west,r=Sa.above,i=ka.dist,a=W(1-t),o=(n,r)=>`  float w45U${n} = vStationLampWorld.z/${W(r)};
  float w45F${n} = max(fwidth(w45U${n}),1e-5);
  float w45W${n} = min(0.45,max(${W(e.width/r)},${W(e.minPx)}*w45F${n}));
  float w45In${n} = 1.0-smoothstep(${W(1/e.px[1])},${W(1/e.px[0])},w45F${n});
  float w45A${n} = w45U${n}-0.5*w45F${n};
  float w45B${n} = w45U${n}+0.5*w45F${n};
  float w45C${n} = clamp(((floor(w45B${n})*w45W${n}+min(fract(w45B${n}),w45W${n}))-(floor(w45A${n})*w45W${n}+min(fract(w45A${n}),w45W${n})))/w45F${n},0.0,1.0);
  float w45P${n} = 1.0/(1.0-${W(1-e.bar)}*w45W${n});
  float w45R${n} = (1.0-${W(1-e.bar)}*w45C${n})*w45P${n}; // wave 39's factor at this level
  float w45M${n} = ((1.0-w45W${n})+w45W${n}*pow(${W(e.bar)},${a}))*pow(w45P${n},${a}); // the softened factor's mean over a period
  float w45K${n} = pow(w45R${n},-${W(t)})/w45M${n};`;return`// waverley-roof-w45-night-begin (wave 45, WAVERLEY_W45_NIGHT)
if (abs(vStationLampNormal.x) > 0.10 && uStationLampSnow < 1.0) {
${e.levels.map((e,t)=>o(t,e)).join(`
`)}
  float w45S0 = w45In0;
  float w45S1 = w45In1*(1.0-w45In0);
  float w45S2 = w45In2*(1.0-w45In1);
  vec3 w45Eye = cameraPosition-vStationLampWorld;
  float w45Gate = uStationLampLevel*smoothstep(${W(n[0])},${W(n[1])},normalize(w45Eye).x)*smoothstep(${W(r[0])},${W(r[1])},w45Eye.y)*(1.0-smoothstep(${W(i[0])},${W(i[1])},length(w45Eye)));
  float w45K = mix(1.0,w45K0,w45S0)*mix(1.0,w45K1,w45S1)*mix(1.0,w45K2,w45S2);
  w45K = mix(1.0,w45K,w45Gate);
  totalEmissiveRadiance *= w45K;
  diffuseColor.rgb *= w45K; // the lights are summed after this block
}
// waverley-roof-w45-night-end`}var Za=e=>e.toFixed(4),Qa={gain:1.32,tint:[211,207,188],cap:.88};function $a(){let e=Qa,t=Ua.eye,n=K,r=.2126*e.tint[0]+.7152*e.tint[1]+.0722*e.tint[2];return`// waverley-gable-w46-begin (wave 46, WAVERLEY_W46_GABLE)
{
  float w46In = gableOut*( WAVERLEY_GABLE_SKY_DAY )*smoothstep(${Za(n.gutter+t[0])},${Za(n.gutter+t[1])},cameraPosition.y);
  float w46L = dot(gl_FragColor.rgb,vec3(0.2126,0.7152,0.0722));
  vec3 w46C = vec3(w46L*${Za(e.gain)})*vec3(${e.tint.map(e=>Za(e/r)).join(`,`)});
  w46C = min(w46C,max(gl_FragColor.rgb,vec3(${Za(e.cap)})));
  gl_FragColor.rgb = mix(gl_FragColor.rgb,w46C,w46In);
}
// waverley-gable-w46-end`}var eo={keep:.2};function to(){let e=Ra,t=eo,n=Ga,r=Ia.deck[0];return`// waverley-roof-w46-walkway-night-begin (wave 46, WAVERLEY_W46_WALKWAY_NIGHT)
#ifdef USE_COLOR
{
  float w46Deck = step(abs(vColor.r-${Za(r)}),0.003)*step(abs(vColor.b-${Za(r)}),0.003);
  float w46U = vW22ValleyWorld.z/${Za(e.slat)};
  float w46Fw = max(fwidth(w46U),1e-4);
  float w46A = w46U-0.5*w46Fw;
  float w46B = w46U+0.5*w46Fw;
  float w46Was = 1.0-clamp(((floor(w46B)*${Za(e.cover)}+min(fract(w46B),${Za(e.cover)}))-(floor(w46A)*${Za(e.cover)}+min(fract(w46A),${Za(e.cover)})))/w46Fw,0.0,1.0);
  float w46Pool = mix(${Za(n.pool[0])},${Za(n.pool[1])},0.5-0.5*cos(6.2831853*fract(vW22ValleyWorld.z/${Za(n.bay)})));
  float w46Now = mix(${Za(1-e.cover)},w46Was,${Za(t.keep)})*w46Pool;
  float w46In = texture2D(uW22ValleyLight,(vW22ValleyWorld.xz-uW22ValleyRect.xy)*uW22ValleyRect.zw).r;
  totalEmissiveRadiance += uW22ValleyLevel*w46Deck*(w46Now-w46Was)*mix(${Za(e.fade[0])},${Za(e.fade[1])},w46In)*vec3(${e.glow.map(Za).join(`,`)});
}
#endif
// waverley-roof-w46-walkway-night-end`}var G=e=>e.toFixed(4),no={ease:.6,warm:[1.25,.98,.66],cool:[.84,.98,1.3]},ro={lit:[.05,.6],warmLit:[.35,.8],level:[.5,1.2],tint:.6,pane:.4};function io(e,t){let n=Ta,r=Is.fold,i=ka.grade,a=e*e*(3-2*e);return(n.grade[0]+(n.grade[1]-n.grade[0])*e**+n.power)*(r[0]+(r[1]-r[0])*a)*(1+t*(i[0]+(i[1]-i[0])*e-1))}function ao(e){let t=no.ease,n=2e3,r=0,i=0;for(let a=0;a<n;a++){let o=io((a+.5)/n,e);r+=o,i+=o**(1-t)}return r/i}function oo(e){let t=no,n=ro,r=.2126*t.warm[0]+.7152*t.warm[1]+.0722*t.warm[2],i=.2126*t.cool[0]+.7152*t.cool[1]+.0722*t.cool[2];return`  float w48T = smoothstep(${G(n.lit[0])},${G(n.lit[1])},${e});
  float w48Warm = ${G(n.tint)}*(2.0*smoothstep(${G(n.warmLit[0])},${G(n.warmLit[1])},${e})-1.0);
  vec3 w48L = mix(${G(n.level[0])},${G(n.level[1])},w48T)*mix(vec3(1.0),w48Warm>0.0?vec3(${t.warm.map(e=>G(e/r)).join(`,`)}):vec3(${t.cool.map(e=>G(e/i)).join(`,`)}),abs(w48Warm));`}function so(e,t){let n=sc.west,r=Sa.above,i=ka.dist;return`  vec3 w48Eye = cameraPosition-${e};
  float w48Gate = ${t}*smoothstep(${G(n[0])},${G(n[1])},normalize(w48Eye).x)*smoothstep(${G(r[0])},${G(r[1])},w48Eye.y)*(1.0-smoothstep(${G(i[0])},${G(i[1])},length(w48Eye)));`}function co(){let e=no,t=K,n=Ta,r=Is.fold,i=ka,a=ro,o=Ga;return`// waverley-roofnight-w48-begin (wave 47, WAVERLEY_W48_ROOFNIGHT)
if (abs(vStationLampNormal.x) > 0.10 && uStationLampSnow < 1.0) {
${so(`vStationLampWorld`,`uStationLampLevel`)}
  // 0 at the gutter, 1 at the ridge, on either slope (wave 40's and wave 41's coordinate)
  float w48Up = 1.0-2.0*abs(fract((vStationLampWorld.x-${G(t.phase)})/${G(t.pitch)})-0.5);
  // wave 41's resolve: its grade is drawn only where a sheet spans its px
  float w48Res = 1.0-smoothstep(${G(1/i.px[1])},${G(1/i.px[0])},max(fwidth(vStationLampWorld.x/${G(t.pitch/2/i.panes)}),1e-5));
  float w48G = (${G(n.grade[0])}+${G(n.grade[1]-n.grade[0])}*pow(w48Up,${G(n.power)}))*mix(${G(r[0])},${G(r[1])},smoothstep(0.0,1.0,w48Up))
    *(1.0+w48Res*(${G(i.grade[0])}+${G(i.grade[1]-i.grade[0])}*w48Up-1.0));
  float w48Ease = mix(${G(ao(0))},${G(ao(1))},w48Res)*pow(w48G,-${G(e.ease)});
${oo(`w48RoofLight`)}
  float w48Bar = ${G(a.pane)}; // wave 48: the glass field darker, wave 39's bars left as they are (no glints, no lift)
  // wave 44's bay pool taken back out (its hash, seam blend, pool and knee as wave 44 draws them): the level with the pool over without
  float w48Bay = floor(vStationLampWorld.z/${G(o.bay)});
  float w48Tb = fract(vStationLampWorld.z/${G(o.bay)});
  float w48Slope = floor((vStationLampWorld.x-${G(t.phase)})/${G(t.pitch/2)});
  float w48Ph = fract(sin(dot(vec2(w48Slope,w48Bay),vec2(39.3468,11.1351)))*24634.6345);
  float w48Pn = fract(sin(dot(vec2(w48Slope,w48Bay+(w48Tb<0.5?-1.0:1.0)),vec2(39.3468,11.1351)))*24634.6345);
  w48Ph = mix(0.5*(w48Ph+w48Pn),w48Ph,smoothstep(0.0,${G(o.seam)},min(w48Tb,1.0-w48Tb)*${G(o.bay)}));
  float w48V = mix(${G(o.vary[0])},${G(o.vary[1])},w48Ph);
  float w48Vp = w48V*mix(${G(o.pool[0])},${G(o.pool[1])},0.5-0.5*cos(6.2831853*w48Tb));
  w48V = w48V>${G(o.knee)}?${G(o.knee)}+${G(o.over)}*(w48V-${G(o.knee)}):w48V;
  w48Vp = w48Vp>${G(o.knee)}?${G(o.knee)}+${G(o.over)}*(w48Vp-${G(o.knee)}):w48Vp;
  vec3 w48K = w48Ease*w48L*w48Bar*w48V/max(w48Vp,1e-3);
  w48K = mix(vec3(1.0),w48K,w48Gate);
  totalEmissiveRadiance *= w48K;
  diffuseColor.rgb *= w48K; // the lights are summed after this block
}
// waverley-roofnight-w48-end`}var lo={seam:.65,dim:.47};function uo(e){let t=e.tone[0],n=e.seams.light,r=e.seams.dark,i=lo.seam,a=lo.dim,o=e=>`step(abs(vColor.r-${G(e)}),0.004)`,s=Ia.deck[0],c=Ra,l=eo,u=Ga;return`// waverley-sheetnight-w48-begin (wave 47, WAVERLEY_W48_SHEETNIGHT)
#ifdef USE_COLOR
float w48Deck = step(abs(vColor.r-${G(s)}),0.003)*step(abs(vColor.g-${G(s)}),0.003); // the deck's tone (wave 46's test, on r and g)
if ((abs(vW22ValleyN.x) > 0.1 && vW22ValleyN.y > 0.5 && ${o(t)}+${o(n)}+${o(r)} > 0.5) || w48Deck > 0.5) {
${so(`vW22ValleyWorld`,`uW22ValleyLevel`)}
${oo(`texture2D(uW22ValleyLight,(vW22ValleyWorld.xz-uW22ValleyRect.xy)*uW22ValleyRect.zw).r`)}
  // the rib's strip toward the sheet: x (t/strip), WAVERLEY_W48_SHEETNIGHT.seam of the way (vColor.r is the strip's own tone)
  float w48Rib = mix(mix(1.0,${G(t)}/max(vColor.r,1e-3),${G(i)}),1.0,w48Deck);
  // wave 48: wave 46's bay pool on the deck (a cosine every 7.2 m: the 75-100 px period beside the near ridges) taken back out, its
  // slatted glow recomputed as wave 46 draws it (its block unchanged): the pool's share of the emission replaced by mean 1
  float w48U = vW22ValleyWorld.z/${G(c.slat)};
  float w48Fw = max(fwidth(w48U),1e-4);
  float w48Was = 1.0-clamp(((floor(w48U+0.5*w48Fw)*${G(c.cover)}+min(fract(w48U+0.5*w48Fw),${G(c.cover)}))-(floor(w48U-0.5*w48Fw)*${G(c.cover)}+min(fract(w48U-0.5*w48Fw),${G(c.cover)})))/w48Fw,0.0,1.0);
  float w48Pool = mix(${G(u.pool[0])},${G(u.pool[1])},0.5-0.5*cos(6.2831853*fract(vW22ValleyWorld.z/${G(u.bay)})));
  float w48In = texture2D(uW22ValleyLight,(vW22ValleyWorld.xz-uW22ValleyRect.xy)*uW22ValleyRect.zw).r;
  totalEmissiveRadiance += w48Gate*w48Deck*mix(${G(1-c.cover)},w48Was,${G(l.keep)})*(1.0-w48Pool)*mix(${G(c.fade[0])},${G(c.fade[1])},w48In)*vec3(${c.glow.map(G).join(`,`)});
  diffuseColor.rgb *= mix(vec3(1.0),${G(a)}*w48Rib*w48L,w48Gate);
  totalEmissiveRadiance *= mix(vec3(1.0),${G(a)}*w48L,w48Gate);
}
#endif
// waverley-sheetnight-w48-end`}var fo=[.1,.16],K={gutter:8,rise:2.4,pitch:12,phase:0},po={gutter:1.25,ridge:.6},mo={color:16767942,emissive:10258298,opacity:.84},ho=1.35,go={square:[.25,.75],graze:1,up:1.45,blue:[.92,.98,1.08],sun:.35,sunLobe:[.5,.95],day:[.6,1.2]};function _o(e){let t=e.onBeforeCompile,n=e.customProgramCacheKey(),r=go,i=e=>e.toFixed(4);e.onBeforeCompile=(n,a)=>{t.call(e,n,a),n.fragmentShader=n.fragmentShader.replace(`#include <emissivemap_fragment>`,`#include <emissivemap_fragment>
// waverley-underside-w31-sky-begin
#if NUM_DIR_LIGHTS > 0
{
  vec3 w31V = normalize(vViewPosition);
  float w31Day = smoothstep(${i(r.day[0])},${i(r.day[1])},dot(directionalLights[0].color,vec3(0.2126,0.7152,0.0722)));
  float w31Up = smoothstep(${i(r.square[0])},${i(r.square[1])},abs(dot(normalize(normal),w31V)));
  float w31SunLobe = smoothstep(${i(r.sunLobe[0])},${i(r.sunLobe[1])},dot(-w31V,directionalLights[0].direction));
  vec3 w31K = mix(vec3(${i(r.graze)}),${i(r.up)}*vec3(${r.blue.map(i).join(`,`)}),w31Up)*(1.0+${i(r.sun)}*w31SunLobe);
  totalEmissiveRadiance *= mix(vec3(1.0),w31K,w31Day);
}
#endif
// waverley-underside-w31-sky-end`)},e.customProgramCacheKey=()=>n+`-waverley-underside-w31-sky`}var vo={ridge:[.75,.75,.75],gutter:[.1,.102,.105],rail:[.46,.46,.46],flashing:[.4,.4,.4],solid:[.34,.345,.35]},yo=e=>[e,e*1.02,e*1.05],bo={walkway:.9,strips:[[0,.12,yo(.045)],[.12,.24,yo(.13)],[.24,.36,yo(.08)],[.36,.48,yo(.13)],[.48,.6,yo(.08)],[.6,.72,yo(.13)],[.72,.84,yo(.08)],[.84,.9,yo(.035)],[.9,1.25,vo.flashing]]},xo=[[0,.35,vo.ridge],[.35,.6,vo.flashing]],So=[84,48],Co={pitch:.6,width:.05,light:.72,dark:.1,lift:.015},wo=.03,To={perSlope:6,width:.06,depth:.12,gap:.05,edge:.6,gableEnd:.05},Eo={ridgeStrips:xo,solidSlopes:So,seams:Co},Do={louvre:[.54,.42],rib:{every:.15,lit:.3,dark:.2,edge:.5,fade:[.12,.35],far:.15}},Oo=Array.from({length:4},(e,t)=>[.12+t*.12,.24+t*.12,yo(Do.louvre[t%2])]),ko={tone:yo(.22),seams:{pitch:.3,width:.08,light:.32,dark:.12}},Ao={ridgeStrips:[[0,.12,vo.ridge],...Oo],solidSlopes:[84,60,48],seams:{...Co,...ko.seams},solidTone:ko.tone},jo={inset:.1,height:1.1,post:9,bar:.05,rib:1.2,ribWidth:.06,ribOut:.03,ribBottom:7.9},Mo={width:.8,lift:.35,stringer:.22,rail:1,bar:.05,lines:[[6,-70,60],[-50,-24,80],[-60,142,298]],deck:yo(.16),side:yo(.42),sheet:yo(.58),handrail:yo(.62)},No={size:[1.5,1.9,2.8],boxes:[[36,10],[60,-46],[204,-56],[252,-30],[-36,2],[12,-52]],tone:yo(.6)},Po={gantry:{z:10,x:[84,105],width:.8,lift:.15,toe:.12,skirt:yo(.36),knee:.5,handrail:1.05,bar:.045,post:1.5,deck:yo(.2),rail:yo(.66)},cabin:{at:[96,17],size:[2.4,4.65,3.2],tone:[.48,.44,.38],door:[.9,2],louvre:[.9,.5],doorTone:[.74,.74,.72],lid:.12,lidTone:yo(.36)}},Fo={ridge:{at:[78,90,102],height:.5,bar:.06,post:3,tone:yo(.72),clear:.7},hut:{reach:[4.8,4,1.2,.8],y:10.45,bevel:.2,post:2,rail:1,bar:.05,deck:yo(.26),side:yo(.27),railTone:yo(.7),frame:yo(.18),slat:yo(.6)}};function Io(e,t=K){let n=t.pitch/2,r=((e-t.phase)%t.pitch+t.pitch)%t.pitch;return t.gutter+t.rise*(1-Math.abs(r-n)/n)}function Lo(e,t,n){let r=n[0]-t[0],i=n[1]-t[1],a=r*r+i*i,o=a?Math.max(0,Math.min(1,((e[0]-t[0])*r+(e[1]-t[1])*i)/a)):0;return Math.hypot(e[0]-t[0]-o*r,e[1]-t[1]-o*i)}var Ro=e=>e.length>1&&e[0][0]===e.at(-1)[0]&&e[0][1]===e.at(-1)[1]?e.slice(0,-1):[...e];function zo(e,t,n){let r=[];for(let i=0;i<e.length;i++){let a=e[i],o=e[(i+1)%e.length],s=n?a[0]>=t:a[0]<=t,c=n?o[0]>=t:o[0]<=t;if(s&&r.push(a),s!==c){let e=(t-a[0])/(o[0]-a[0]);r.push([t,a[1]+(o[1]-a[1])*e])}}return r}function Bo(e,t){let n=!1;for(let r=0,i=t.length-1;r<t.length;i=r++)t[r][1]>e[1]!=t[i][1]>e[1]&&e[0]<(t[i][0]-t[r][0])*(e[1]-t[r][1])/(t[i][1]-t[r][1])+t[r][0]&&(n=!n);return n}function Vo(e,t,n,r){let i=e=>r*((n[0]-t[0])*(e[1]-t[1])-(n[1]-t[1])*(e[0]-t[0])),a=[];for(let t=0;t<e.length;t++){let n=e[t],r=e[(t+1)%e.length],o=i(n),s=i(r);if(o>=0&&a.push(n),o>=0!=s>=0){let e=o/(o-s);a.push([n[0]+(r[0]-n[0])*e,n[1]+(r[1]-n[1])*e])}}return a}var Ho=e=>{let t=0;for(let n=0;n<e.length;n++){let r=e[n],i=e[(n+1)%e.length];t+=r[0]*i[1]-i[0]*r[1]}return t};function Uo(e,t){let n=Ho(t)>0?t:[...t].reverse(),r=[],i=e;for(let e=0;e<n.length&&i.length>=3;e++){let t=n[e],a=n[(e+1)%n.length],o=Vo(i,t,a,-1);o.length>=3&&Math.abs(Ho(o))>1e-9&&r.push(o),i=Vo(i,t,a,1)}return r}function Wo(e){let t=[...Ro(e)].sort((e,t)=>e[0]-t[0]||e[1]-t[1]),n=(e,t,n)=>(t[0]-e[0])*(n[1]-e[1])-(t[1]-e[1])*(n[0]-e[0]),r=e=>{let t=[];for(let r of e){for(;t.length>=2&&n(t[t.length-2],t[t.length-1],r)<=0;)t.pop();t.push(r)}return t.pop(),t};return[...r(t),...r([...t].reverse())]}function Go(e,t,n){let r=[Ro(e),...t.map(Ro)],i=[],a=[];for(let e of r)for(let t=0;t<e.length;t++){let r=e[t],a=e[(t+1)%e.length];r[0]===a[0]?Math.abs(n-r[0])<1e-7&&i.push(r[1],a[1]):n>=Math.min(r[0],a[0])&&n<=Math.max(r[0],a[0])&&i.push(r[1]+(a[1]-r[1])*(n-r[0])/(a[0]-r[0]))}let o=[...new Set(i)].sort((e,t)=>e-t);for(let e=1;e<o.length;e++){let t=o[e-1],i=o[e],s=[n,(t+i)/2];Bo(s,r[0])&&!r.slice(1).some(e=>Bo(s,e))&&a.push([t,i])}return a}var Ko={furrow:144,ridge:138,inset:.09};function qo(e){let t=Ko;for(let n of e)for(let e=0;e<n.length;e++){let r=n[e],i=n[(e+1)%n.length];if(Math.min(r[0],i[0])>t.ridge-6||Math.max(r[0],i[0])<t.furrow)continue;let a=(i[1]-r[1])/(i[0]-r[0]);if(!(a<=0))return e=>r[1]+a*(e-r[0])-t.inset*Math.hypot(1,a)}return null}function Jo(e,t,n=K,r=po,i=[],a=Eo){if(!Number.isFinite(n.pitch)||n.pitch<=0||![n.gutter,n.rise,n.phase].every(Number.isFinite))throw Error(`Invalid Waverley roof profile`);let o=new we,c=new we,l=new we({colored:!0}),u=new we({colored:!0}),d=[Ro(e),...t.map(Ro)],f=d.flat(),p=n.pitch/2;if(d[0].length<3)return{glass:o,ribs:c,solid:l,rails:u};let m=e=>Io(e,n),h=e=>{let t=n.phase+e*p,i=(e%2+2)%2==0,o=(e,n)=>i?[t+e,t+n]:[t+p-n,t+p-e],s=(e,n)=>i?[t+p-n,t+p-e]:[t+e,t+n],c=r.gutter/po.gutter,l=r.ridge/po.ridge,u=[...bo.strips.map(([e,t,n])=>[...o(e*c,t*c),n]),...a.ridgeStrips.map(([e,t,n])=>[...s(e*l,t*l),n])],d=i?t:t+p;return a.solidSlopes.some(e=>Math.abs(e-d)<1e-6&&!i)&&u.push([...o(r.gutter,p-r.ridge),a.solidTone??vo.solid]),u},g=new Map,_=new Map,v=w.triangulateShape(d[0].map(e=>new s(...e)),d.slice(1).map(e=>e.map(e=>new s(...e))));for(let e of v){let t=e.map(e=>f[e]),r=Math.min(...t.map(e=>e[0])),a=Math.max(...t.map(e=>e[0]));for(let e=Math.floor((r-n.phase)/p);e<=Math.floor((a-n.phase)/p);e++){let r=n.phase+e*p,a=[zo(zo(t,r,!0),r+p,!1)];for(let e of i)a=a.flatMap(t=>t.length<3?[]:Uo(t,e));for(let t of a){if(t.length>=3){let n=`g${e}`;_.has(n)||_.set(n,{a:r,b:r+p,polys:[]}),_.get(n).polys.push(t)}for(let[n,r,i]of h(e)){let e=zo(zo(t,n,!0),r,!1);if(e.length>=3){let t=`${n}`;g.has(t)||g.set(t,{a:n,b:r,polys:[],color:i}),g.get(t).polys.push(e)}}}}}let y=(t,n,r)=>{let i=e=>[e[0],m(e[0])+r,e[1]],a=(t,r,o,s,c)=>{let l=o.reduce((e,t)=>e+Math.abs(Ho(t))/2,0),u=Go(e,b,t),d=Go(e,b,r),f=u.length===d.length&&u.every((e,t)=>e[1]>d[t][0]&&d[t][1]>e[0])?u.map((e,n)=>[[t,e[0]],[r,d[n][0]],[r,d[n][1]],[t,e[1]]]):void 0;if(f&&Math.abs(f.reduce((e,t)=>e+Math.abs(Ho(t))/2,0)-l)<=1e-6*Math.max(1,l)){for(let e of f)n.poly(e.map(i),e,{facing:[0,1,0],color:c});return}let p=s?[...new Set(x.filter(e=>e>t+1e-6&&e<r-1e-6))].sort((e,t)=>e-t):[];if(p.length){let e=[t,...p,r];for(let t=0;t+1<e.length;t++)a(e[t],e[t+1],o.map(n=>zo(zo(n,e[t],!0),e[t+1],!1)).filter(e=>e.length>=3),!1,c)}else for(let e of o)for(let t=1;t+1<e.length;t++){let r=[e[0],e[t],e[t+1]];Math.abs(Ho(r))<1e-12||n.poly(r.map(i),r,{facing:[0,1,0],color:c})}};for(let{a:e,b:n,polys:r,color:i}of t.values())a(e,n,r,!0,i)},b=[...t,...i],x=[...d.flat(),...i.flat()].map(e=>e[0]);y(_,o,0),y(g,l,wo);let S=Math.min(...d[0].map(e=>e[0])),C=Math.max(...d[0].map(e=>e[0])),T=To,E=jo,D=p/T.perSlope,ee=[...t,...i],O=t=>{let n=Go(e,ee,t);for(let r of[-T.edge,T.edge]){let i=Go(e,ee,t+r),a=[];for(let[e,t]of n)for(let[n,r]of i){let i=Math.max(e,n),o=Math.min(t,r);o>i&&a.push([i,o])}n=a}return n.map(([e,t])=>[e+T.edge-.3,t-T.edge+.3]).filter(([e,t])=>t>e)},k=a===Ao?qo(i):null,A=Ws(e),te=e=>A.slice(1).some((t,n)=>Lo(e,A[n],t)<.05);for(let t=Math.ceil((S-n.phase)/D);n.phase+t*D<C;t++){let r=n.phase+t*D,i=t%T.perSlope===0,[a,o,s]=i?[fo[0],fo[1],0]:[T.width,T.depth,T.gap],l=i?[]:Go(e,ee,r);for(let[t,n]of i?Go(e,ee,r):O(r))if(n-t>.8){let e=t+.3,u=n-.3;for(let[i,a]of l)i<=t+1e-9&&a>=n-1e-9&&(te([r,i])&&(e=i+T.gableEnd),te([r,a])&&(u=a-T.gableEnd));if(k&&!i&&r>Ko.ridge&&r<Ko.furrow)for(let[e,i]of l)e<=t+1e-9&&i>=n-1e-9&&Math.abs(i-k(r))<1&&(u=k(r));c.box([r,m(r)-s-o/2,(e+u)/2],[a,o,u-e],{skip:[`+y`,`+z`,`-z`]})}}for(let e=Math.ceil((S-n.phase)/n.pitch);n.phase+e*n.pitch<C;e++)for(let t of[-1,1]){let r=n.phase+e*n.pitch+t*(bo.walkway-E.inset),i=n.gutter+E.height,a=m(r)+wo;for(let[e,t]of O(r)){if(t-e<=.8)continue;let n=e+.3,o=t-.3;u.poly([[r,i-E.bar,n],[r,i-E.bar,o],[r,i,o],[r,i,n]],void 0,{color:vo.rail});let s=Math.max(1,Math.round((o-n)/E.post));for(let e=0;e<=s;e++){let t=n+(o-n)*e/s;u.poly([[r,a,t-E.bar/2],[r,a,t+E.bar/2],[r,i-E.bar,t+E.bar/2],[r,i-E.bar,t-E.bar/2]],void 0,{color:vo.rail})}}}let j=a.seams;for(let e of a.solidSlopes){let t=e-p+r.ridge,n=e-r.gutter;if(n<=S||t>=C)continue;let i=O(t),a=O(n),o=[];for(let[e,t]of i)for(let[n,r]of a){let i=Math.max(e,n)+.3,a=Math.min(t,r)-.3;a-i>j.pitch&&o.push([i,a])}let s=e=>m(e)+wo+j.lift;for(let[e,r]of o)for(let i=e;i+2*j.width<=r;i+=j.pitch)for(let[e,r]of[[0,j.light],[j.width,j.dark]]){let a=[r,r*1.02,r*1.05],o=i+e,c=o+j.width;u.poly([[t,s(t),o],[n,s(n),o],[n,s(n),c],[t,s(t),c]],void 0,{facing:[0,1,0],color:a})}}let ne=d[0],M=Ws(e),N=(e,t)=>e[0]===t[0]&&e[1]===t[1],re=(e,t)=>M.slice(1).some((n,r)=>N(n,e)&&N(M[r],t)||N(n,t)&&N(M[r],e));for(let e=0;e<ne.length;e++){let t=ne[e],n=ne[(e+1)%ne.length],r=Math.hypot(n[0]-t[0],n[1]-t[1]);if(r<E.rib||re(t,n))continue;let a=[(n[0]-t[0])/r,(n[1]-t[1])/r],o=[(t[0]+n[0])/2,(t[1]+n[1])/2],s=[a[1],-a[0]];if(Math.abs(a[0])<Math.SQRT1_2)continue;Bo([o[0]+s[0]*.05,o[1]+s[1]*.05],ne)&&(s=[-s[0],-s[1]]);let c=E.ribOut,l=E.ribWidth/2,d=Math.floor(r/E.rib);for(let e=0;e<d;e++){let n=(e+.5)*r/d,o=[t[0]+a[0]*n+s[0]*c,t[1]+a[1]*n+s[1]*c];if(m(o[0])-E.ribBottom<.15||i.some(e=>Bo(o,Ro(e))))continue;let f=[o[0]-a[0]*l,o[1]-a[1]*l],p=[o[0]+a[0]*l,o[1]+a[1]*l];u.poly([[f[0],E.ribBottom,f[1]],[p[0],E.ribBottom,p[1]],[p[0],m(p[0]),p[1]],[f[0],m(f[0]),f[1]]],void 0,{facing:[s[0],0,s[1]],color:vo.rail})}}return{glass:o,ribs:c,solid:l,rails:u}}function Yo(e,t,n=[],r=K,i){let a=new we({colored:!0}),o=[...t,...n],s=To,c=r.pitch/2,l=e=>Io(e,r),u=(t,n,r)=>[t-s.edge,t,t+s.edge].every(t=>Go(e,o,t).some(([e,t])=>e<=n-s.edge&&t>=r+s.edge)),d=Mo;for(let[e,t,n]of d.lines){let i=[e-d.width/2,e+d.width/2];for(let e=Math.floor((t-r.phase)/c);r.phase+e*c<n;e++){let o=Math.max(t,r.phase+e*c),s=Math.min(n,r.phase+(e+1)*c);if(s-o<.5||!u(o,i[0],i[1])||!u(s,i[0],i[1]))continue;let f=l(o)+d.lift,p=l(s)+d.lift,m=s===n||!u(Math.min(n,s+c),i[0],i[1]);a.poly([[o,f,i[0]],[s,p,i[0]],[s,p,i[1]],[o,f,i[1]]],void 0,{facing:[0,1,0],color:d.deck});for(let[e,t]of i.entries()){let n=[0,0,e?1:-1],r=(e,r,i)=>a.poly([[o,f+e,t],[s,p+e,t],[s,p+r,t],[o,f+r,t]],void 0,{facing:n,color:i});r(-d.stringer,d.rail/2,d.sheet),r(d.rail-d.bar,d.rail,d.handrail);for(let[e,r]of m?[[o,f],[s,p]]:[[o,f]])a.poly([[e-d.bar/2,l(e)+wo,t],[e+d.bar/2,l(e)+wo,t],[e+d.bar/2,r+d.rail,t],[e-d.bar/2,r+d.rail,t]],void 0,{facing:n,color:d.handrail})}}}let f=No,[p,m,h]=f.size;for(let[e,t]of f.boxes)u(e-p/2,t-h/2,t+h/2)&&u(e+p/2,t-h/2,t+h/2)&&a.box([e,r.gutter+m/2,t],[p,m,h],{skip:[`-y`],color:f.tone});let g=Po,_=g.gantry,v=[_.z-_.width/2,_.z+_.width/2];for(let e=Math.floor((_.x[0]-r.phase)/c);r.phase+e*c<_.x[1];e++){let t=Math.max(_.x[0],r.phase+e*c),n=Math.min(_.x[1],r.phase+(e+1)*c);if(n-t<.5||!u(t,v[0],v[1])||!u(n,v[0],v[1]))continue;let i=l(t)+_.lift,o=l(n)+_.lift,s=e=>i+(o-i)*(e-t)/(n-t);a.poly([[t,i,v[0]],[n,o,v[0]],[n,o,v[1]],[t,i,v[1]]],void 0,{facing:[0,1,0],color:_.deck});for(let[e,r]of v.entries()){let c=[0,0,e?1:-1],l=(e,s,l)=>a.poly([[t,i+e,r],[n,o+e,r],[n,o+s,r],[t,i+s,r]],void 0,{facing:c,color:l});l(-_.lift,0,_.skirt),l(-_.toe/2,_.toe/2,_.deck),l(_.knee-_.bar,_.knee,_.rail),l(_.handrail-_.bar,_.handrail,_.rail);let u=Math.max(1,Math.round((n-t)/_.post));for(let e=0;e<u;e++){let i=t+(n-t)*e/u,o=s(i);a.poly([[i-_.bar/2,o-_.toe/2,r],[i+_.bar/2,o-_.toe/2,r],[i+_.bar/2,o+_.handrail,r],[i-_.bar/2,o+_.handrail,r]],void 0,{facing:c,color:_.rail})}}}let y=i??a;{let e=g.cabin,[t,n]=e.at,[i,a,o]=e.size;if(u(t-i/2,n-o/2,n+o/2)&&u(t+i/2,n-o/2,n+o/2)){y.box([t,r.gutter+a/2,n],[i,a,o],{skip:[`-y`],color:e.tone});let s=Fo.hut,c=r.gutter+a,d=(e,n,r,a,o,s)=>{let c=t+i/2+e;y.poly([[c,a,n],[c,a,r],[c,o,r],[c,o,n]],void 0,{facing:[1,0,0],color:s})},f=(e,n,r,a,o,s)=>{let c=t-i/2-e;y.poly([[c,a,n],[c,a,r],[c,o,r],[c,o,n]],void 0,{facing:[-1,0,0],color:s})},p=(e,t,r,i,a,s)=>{let c=n-o/2-e;y.poly([[t,i,c],[r,i,c],[r,a,c],[t,a,c]],void 0,{facing:[0,0,-1],color:s})},m=(e,t,r,i,a,s)=>{let c=n+o/2+e;y.poly([[t,i,c],[r,i,c],[r,a,c],[t,a,c]],void 0,{facing:[0,0,1],color:s})},h=n-e.door[0]/2-.5,g=n+e.door[0]/2-.5;for(let t of[h-.1,g])d(.01,t,t+.1,s.y,s.y+e.door[1],s.frame);d(.01,h-.1,g+.1,s.y+e.door[1],s.y+e.door[1]+.1,s.frame),d(.01,h,g,s.y,s.y+e.door[1],e.doorTone);let _=(e,t,n,r,i)=>{let a=(i-r)/4;for(let i=0;i<4;i++)e(.01,t,n,r+i*a,r+(i+.5)*a,s.frame),e(.01,t,n,r+(i+.5)*a,r+(i+1)*a,s.slat)};_(d,n+.45,n+.45+e.louvre[0],c-1.35,c-.45),_(m,t-.75,t+.75,c-1.35,c-.45),_(f,n-1,n+1,c-1.35,c-.45),_(p,t-.75,t+.75,c-1.35,c-.45);let v=s.reach,b=t-i/2-v[3],x=t+v[0],S=n-v[1],C=n+o/2+v[2];if(u(b,S,C)&&u(x,S,C)){let e=s.bevel,t=s.y-e;y.poly([[b,s.y,S],[x-e,s.y,S],[x-e,s.y,C-e],[b,s.y,C-e]],void 0,{facing:[0,1,0],color:s.deck}),y.poly([[b,t,C],[x,t,C],[x-e,s.y,C-e],[b,s.y,C-e]],void 0,{facing:[0,Math.SQRT1_2,Math.SQRT1_2],color:s.side}),y.poly([[x,t,C],[x,t,S],[x-e,s.y,S],[x-e,s.y,C-e]],void 0,{facing:[Math.SQRT1_2,Math.SQRT1_2,0],color:s.side});let n=[b,...[0,1,2].map(e=>r.phase+r.pitch*(Math.floor((b-r.phase)/r.pitch)+e)).filter(e=>e>b&&e<x),x];for(let e=0;e+1<n.length;e++){let r=n[e],i=n[e+1];y.poly([[r,l(r),C],[i,l(i),C],[i,t,C],[r,t,C]],void 0,{facing:[0,0,1],color:s.side}),y.poly([[i,l(i),S],[r,l(r),S],[r,s.y,S],[i,s.y,S]],void 0,{facing:[0,0,-1],color:s.side})}y.poly([[x,l(x),C],[x,l(x),S],[x,t,S],[x,t,C]],void 0,{facing:[1,0,0],color:s.side}),y.poly([[b,l(b),S],[b,l(b),C],[b,s.y,C],[b,s.y,S]],void 0,{facing:[-1,0,0],color:s.side});for(let e of[s.rail,s.rail/2]){let t=s.y+e;for(let e of[b,x])y.poly([[e,t-s.bar,S],[e,t-s.bar,C],[e,t,C],[e,t,S]],void 0,{facing:[1,0,0],color:s.railTone});for(let e of[S,C])y.poly([[b,t-s.bar,e],[x,t-s.bar,e],[x,t,e],[b,t,e]],void 0,{facing:[0,0,1],color:s.railTone})}let i=(e,n,r)=>y.poly(r[0]?[[e,t,n-s.bar/2],[e,t,n+s.bar/2],[e,s.y+s.rail,n+s.bar/2],[e,s.y+s.rail,n-s.bar/2]]:[[e-s.bar/2,t,n],[e+s.bar/2,t,n],[e+s.bar/2,s.y+s.rail,n],[e-s.bar/2,s.y+s.rail,n]],void 0,{facing:r,color:s.railTone}),a=Math.max(1,Math.round((C-S)/s.post)),o=Math.max(1,Math.round((x-b)/s.post));for(let e of[b,x])for(let t=0;t<=a;t++)i(e,S+(C-S)*t/a,[1,0,0]);for(let e of[S,C])for(let t=1;t<o;t++)i(b+(x-b)*t/o,e,[0,0,1])}y.box([t,r.gutter+a+e.lid/2,n],[i+.2,e.lid,o+.2],{skip:[`-y`],color:e.lidTone})}}{let t=Fo.ridge,n=r.gutter+r.rise,i=n+t.height;for(let r of t.at)for(let[c,l]of Go(e,o,r)){let e=c+s.edge+t.bar/2,o=l-s.edge-t.bar/2,u=[_.z-t.clear,_.z+t.clear];for(let[s,c]of e<u[0]&&o>u[1]?[[e,u[0]],[u[1],o]]:[[e,o]]){if(c-s<2)continue;a.poly([[r,i-t.bar,s],[r,i-t.bar,c],[r,i,c],[r,i,s]],void 0,{facing:[1,0,0],color:t.tone});let e=Math.max(1,Math.round((c-s)/t.post));for(let o=0;o<=e;o++){let l=s+(c-s)*o/e;a.poly([[r,n,l-t.bar/2],[r,n,l+t.bar/2],[r,i,l+t.bar/2],[r,i,l-t.bar/2]],void 0,{facing:[1,0,0],color:t.tone})}}}}return a}var Xo={color:11053224,base:.06,gain:.25,grey:.8,fresnel:1.5},Zo={power:400,gain:.9,core:900,coreGain:3},Qo={power:6,gain:.07,near:.55,far:1.4},$o={glass:[.16,.3],tint:[.57,.608,.694],bar:.42},es={pane:.105,transom:.6,mullion:.4,width:.03,lift:.25,mullionLift:.2},ts=Xi.cassettes.tile[0],ns={width:.025,spacing:1.2,power:6,gain:.15,cap:.0225,nearFade:[.008,.04],nearFloor:.3},rs={rib:.35,shade:.1,shadeTone:.6,lit:.05,litTone:1.06,frame:.32,foot:8.05,frameTone:.58};function is(){let e=rs,t=ta,n=K,r=e=>e.toFixed(4);return`// waverley-gable-w22-ribs-begin
{
  float w22RibU = dot( vGableWorld.xz, vec2( ${r(t.out[1])}, ${r(-t.out[0])} ) )/${r(e.rib)};
  float w22RibShade = waverleyGablePulse( w22RibU, ${r(e.shade/e.rib)} );
  float w22RibLit = waverleyGablePulse( w22RibU-${r(e.shade/e.rib)}, ${r(e.lit/e.rib)} );
  float w22Rake = ${r(n.gutter)}+${r(n.rise)}*( 1.0-2.0*abs( fract( ( vGableWorld.x-${r(n.phase)} )/${r(n.pitch)} )-0.5 ) );
  float w22Frame = max( step( w22Rake-${r(e.frame)}, vGableWorld.y )*step( vGableWorld.y, w22Rake ), step( vGableWorld.y, ${r(e.foot+e.frame)} ) );
  float w22Rib = mix( 1.0+${r(e.shadeTone-1)}*w22RibShade+${r(e.litTone-1)}*w22RibLit, ${r(e.frameTone)}, w22Frame );
  diffuseColor.rgb *= mix( 1.0, w22Rib, gableOut );
}
// waverley-gable-w22-ribs-end`}var as={period:1,width:.12,maxPx:1.6,near:[2.5,4.5],glass:[.5,.54,.62]};function os(){let e=as,t=rs,n=ta,r=K,i=new S(n.plain),a=e=>e.toFixed(4);return`// waverley-gable-w29-glazing-begin
{
  float w29S = dot( vGableWorld.xz, vec2( ${a(n.out[1])}, ${a(-n.out[0])} ) )/${a(e.period)};
  float w29Fw = max( fwidth( w29S ), 1e-4 );
  float w29In = 1.0-smoothstep( ${a(1/e.near[1])}, ${a(1/e.near[0])}, w29Fw );
  float w29Wf = min( ${a(e.width/e.period)}, ${a(e.maxPx)}*w29Fw );
  float w29A = w29S-0.5*w29Fw;
  float w29B = w29S+0.5*w29Fw;
  float w29Bar = clamp( ( ( floor( w29B )*w29Wf+min( fract( w29B ), w29Wf ) )-( floor( w29A )*w29Wf+min( fract( w29A ), w29Wf ) ) )/w29Fw, 0.0, 1.0 );
  float w29Rake = ${a(r.gutter)}+${a(r.rise)}*( 1.0-2.0*abs( fract( ( vGableWorld.x-${a(r.phase)} )/${a(r.pitch)} )-0.5 ) );
  float w29Pane = step( vGableWorld.y, w29Rake-${a(t.frame)} )*step( ${a(t.foot+t.frame)}, vGableWorld.y )*( 1.0-w29Bar );
  diffuseColor.rgb = mix( diffuseColor.rgb, vec3( ${a(i.r)}, ${a(i.g)}, ${a(i.b)} )*vec3( ${e.glass.map(a).join(`, `)} ), w29Pane*w29In*gableOut );
}
// waverley-gable-w29-glazing-end`}var ss={white:1.12,bar:.22,minPx:2};function cs(){let e=ss,t=as,n=rs,r=ta,i=K,a=new S(r.plain),o=e=>e.toFixed(4);return`// waverley-gable-w30-begin
{
  float w30S = dot( vGableWorld.xz, vec2( ${o(r.out[1])}, ${o(-r.out[0])} ) )/${o(t.period)};
  float w30Fw = max( fwidth( w30S ), 1e-4 );
  float w30In = 1.0-smoothstep( ${o(1/t.near[1])}, ${o(1/t.near[0])}, w30Fw );
  float w30Wf = min( max( ${o(t.width/t.period)}, ${o(e.minPx)}*w30Fw ), 0.3 );
  float w30A = w30S-0.5*w30Fw;
  float w30B = w30S+0.5*w30Fw;
  float w30Bar = clamp( ( ( floor( w30B )*w30Wf+min( fract( w30B ), w30Wf ) )-( floor( w30A )*w30Wf+min( fract( w30A ), w30Wf ) ) )/w30Fw, 0.0, 1.0 );
  float w30Rake = ${o(i.gutter)}+${o(i.rise)}*( 1.0-2.0*abs( fract( ( vGableWorld.x-${o(i.phase)} )/${o(i.pitch)} )-0.5 ) );
  float w30Field = step( vGableWorld.y, w30Rake-${o(n.frame)} )*step( ${o(n.foot+n.frame)}, vGableWorld.y );
  vec3 w30Tone = vec3( ${o(a.r)}, ${o(a.g)}, ${o(a.b)} )*mix( ${o(e.white)}, ${o(e.bar)}, w30Bar );
  diffuseColor.rgb = mix( diffuseColor.rgb, w30Tone, w30Field*w30In*gableOut );
}
// waverley-gable-w30-end`}var ls=[1.19,1.16,.96];function us(){return`// waverley-gable-w31-buff-begin
diffuseColor.rgb *= mix( vec3( 1.0 ), vec3( ${ls.map(e=>e.toFixed(4)).join(`, `)} ), gableOut );
// waverley-gable-w31-buff-end`}var ds={grey:.4,tone:.84};function fs(){let e=ds,t=tc.tint,n=e=>e.toFixed(4);return`// waverley-gable-w38-begin
#ifndef WAVERLEY_GABLE_SKY_DAY
#define WAVERLEY_GABLE_SKY_DAY 1.0
#endif
{
  float w38L = dot( gl_FragColor.rgb, vec3( 0.2126, 0.7152, 0.0722 ) );
  vec3 w38C = mix( gl_FragColor.rgb, vec3( w38L )*vec3( ${t.map(n).join(`, `)} ), ${n(e.grey)} )*${n(e.tone)};
  gl_FragColor.rgb = mix( gl_FragColor.rgb, w38C, gableOut*( WAVERLEY_GABLE_SKY_DAY ) );
}
// waverley-gable-w38-end`}function ps(e){let t=ta,n=ms,r=new S(t.plain),i=e.onBeforeCompile;e.onBeforeCompile=(a,o)=>{i.call(e,a,o),a.fragmentShader=a.fragmentShader.replace(`#include <normal_fragment_maps>`,`#include <normal_fragment_maps>
// waverley-gable-face-begin
vec3 gableWorldN = ( vec4( normal, 0.0 ) * viewMatrix ).xyz;
float gableOut = step( 0.0, gableWorldN.x * ${t.out[0].toFixed(4)} + gableWorldN.z * ${t.out[1].toFixed(4)} );
diffuseColor.rgb = mix( diffuseColor.rgb, vec3( ${r.r.toFixed(4)}, ${r.g.toFixed(4)}, ${r.b.toFixed(4)} ), gableOut );
// waverley-gable-face-end
${is()}
// waverley-gable-glazing-begin
float gableIn = 1.0-gableOut;
float gableAlong = dot( vGableWorld.xz, vec2( ${t.out[1].toFixed(4)}, ${(-t.out[0]).toFixed(4)} ) );
float gableGlass = gableIn*(1.0-waverleyGableBars( gableAlong, vGableWorld.y ));
diffuseColor.rgb *= mix( 1.0, mix( ${n.bar.toFixed(3)}*mix( 1.0, ${(n.latticeTone/n.bar).toFixed(3)}, waverleyGableLattice ), ${n.glass.toFixed(3)}, gableGlass ), gableIn );
// waverley-gable-glazing-end
${os()}
${cs()}
${us()}`).replace(`#include <common>`,`#include <common>
varying vec3 vGableWorld;
float waverleyGableLattice;
// the share of [a, b] covered by pulses of width w every 1 (box-filtered over the pixel)
float waverleyGablePulse( float u, float w ) {
  float fw = max( fwidth( u ), 1e-4 );
  float a = u-0.5*fw;
  float b = u+0.5*fw;
  return clamp( ( ( floor( b )*w+min( fract( b ), w ) )-( floor( a )*w+min( fract( a ), w ) ) )/fw, 0.0, 1.0 );
}
float waverleyGableBars( float s, float y ) {
  float mullion = waverleyGablePulse( s/${n.mullion.toFixed(3)}, ${(n.barWidth/n.mullion).toFixed(4)} );
  float transom = waverleyGablePulse( y/${n.transom.toFixed(3)}, ${(n.barWidth/n.transom).toFixed(4)} );
  waverleyGableLattice = max( waverleyGablePulse( (s+y)/${n.lattice.toFixed(3)}, ${(n.latticeWidth/n.lattice).toFixed(4)} ), waverleyGablePulse( (s-y)/${n.lattice.toFixed(3)}, ${(n.latticeWidth/n.lattice).toFixed(4)} ) );
  return max( max( mullion, transom ), waverleyGableLattice );
}`).replace(`#include <lights_fragment_end>`,`#include <lights_fragment_end>
// waverley-gable-sky-begin
#if NUM_HEMI_LIGHTS > 0
{
  vec3 gableSky = hemisphereLights[0].skyColor;
  gableSky = mix( gableSky, vec3( dot( gableSky, vec3( 0.2126, 0.7152, 0.0722 ) ) ), ${n.grey.toFixed(3)} );
#ifndef WAVERLEY_GABLE_SKY_DAY
#define WAVERLEY_GABLE_SKY_DAY 1.0
#endif
  reflectedLight.indirectDiffuse += gableSky*${n.sky.toFixed(3)}*gableGlass*(WAVERLEY_GABLE_SKY_DAY);
}
#endif
#ifdef WAVERLEY_GABLE_GLASS_NIGHT
// the night layer's own glass light (waverley-night.ts WAVERLEY_GABLE_GLASS_NIGHT), matched to the main glazing's underside after dark
reflectedLight.indirectDiffuse += WAVERLEY_GABLE_GLASS_NIGHT*gableGlass;
#endif
// waverley-gable-sky-end`).replace(`#include <colorspace_fragment>`,`#include <colorspace_fragment>
${fs()}
${uc()}
${Wa()}
${$a()}`),a.vertexShader=a.vertexShader.replace(`#include <common>`,`#include <common>
varying vec3 vGableWorld;`).replace(`#include <project_vertex>`,`#include <project_vertex>
vGableWorld = ( modelMatrix*vec4( transformed, 1.0 ) ).xyz;`)},e.customProgramCacheKey=()=>`waverley-gable-faces`}var ms={sky:.5,grey:.45,glass:.12,bar:.78,mullion:.6,transom:1.2,barWidth:.06,lattice:2.4,latticeWidth:.09,latticeTone:.62},hs={fold:[.8,1.16],cell:[1.2,.6],spread:.05,cellNear:[.06,.2],mullion:.3,width:.025,lift:.9,mullionNear:[.12,.3],silver:[1.05,1.02,.93],joint:{every:1.2,width:.03,lift:.35},close:[.012,.04],closeFloor:.3};function gs(){let e=hs,t=K,n=es,r=e=>e.toFixed(4);return`// waverley-roof-w22-cassette-begin
#ifdef USE_MAP
{
  vec2 w22Plan = vMapUv*vec2(${Xi.cassettes.tile.map(e=>e.toFixed(3)).join(`,`)});
  float w22Fold = 1.0-2.0*abs(fract((w22Plan.x-${r(t.phase)})/${r(t.pitch)})-0.5);
  vec2 w22CellUv = w22Plan/vec2(${r(e.cell[0])},${r(e.cell[1])});
  float w22CellPx = max(fwidth(w22CellUv.x),fwidth(w22CellUv.y));
  float w22Hash = fract(sin(dot(floor(w22CellUv),vec2(12.9898,78.233)))*43758.5453);
  float w22Cell = 1.0+${r(2*e.spread)}*(w22Hash-0.5)*(1.0-smoothstep(${r(e.cellNear[0])},${r(e.cellNear[1])},w22CellPx));
  float w22MullionU = w22Plan.y/${r(e.mullion)};
  float w22MullionNear = 1.0-smoothstep(${r(e.mullionNear[0])},${r(e.mullionNear[1])},fwidth(w22MullionU));
  w22MullionNear *= mix(${r(e.closeFloor)},1.0,smoothstep(${r(e.close[0])},${r(e.close[1])},fwidth(w22MullionU)));
  float w22Mullion = 1.0+${r(e.lift)}*waverleyRoofBar(w22MullionU,${r(e.width/e.mullion)})*w22MullionNear;
  // pass 2: the wave 12 lines divided back out (the same filtered pulses as roof-bar-lines), the sparser, dimmer cross-joints in their place
  float w22W12 = 1.0+${r(n.lift)}*waverleyRoofBar(w22Plan.x/${r(n.transom)},${r(n.width/n.transom)})+${r(n.mullionLift)}*waverleyRoofBar(w22Plan.y/${r(n.mullion)},${r(n.width/n.mullion)});
  float w22JointU = w22Plan.x/${r(e.joint.every)};
  float w22Joint = 1.0+${r(e.joint.lift)}*waverleyRoofBar(w22JointU,${r(e.joint.width/e.joint.every)})*(1.0-smoothstep(${r(e.mullionNear[0])},${r(e.mullionNear[1])},fwidth(w22JointU)));
  vec3 w22K = vec3(${e.silver.map(r).join(`,`)})*mix(${r(e.fold[0])},${r(e.fold[1])},w22Fold)*w22Cell*w22Mullion*w22Joint/w22W12;
  w22K = mix(vec3(1.0),w22K,WAVERLEY_SHEEN_DAY);
  reflectedLight.directDiffuse *= w22K;
  reflectedLight.indirectDiffuse *= w22K;
}
#endif
// waverley-roof-w22-cassette-end`}var _s={sun:[.7,.82],silver:[1.04,1.03,1],furrow:[.9,.95,1.06],fold:[.56,1.07],bar:.38,shade:[.58,.63,.76],far:[90,220],farK:[.66,.7,.8]};function vs(){let e=_s,t=hs,n=K,r=e=>e.toFixed(4);return`// waverley-roof-w25-sun-begin
#if NUM_DIR_LIGHTS > 0 && defined(USE_MAP)
{
  vec2 w25Plan = vMapUv*vec2(${Xi.cassettes.tile.map(e=>e.toFixed(3)).join(`,`)});
  float w25Fold = 1.0-2.0*abs(fract((w25Plan.x-${r(n.phase)})/${r(n.pitch)})-0.5);
  float w25Sun = smoothstep(${r(e.sun[0])},${r(e.sun[1])},dot(normalize(normal),directionalLights[0].direction));
  float w25MullionU = w25Plan.y/${r(t.mullion)};
  float w25Fw = fwidth(w25MullionU);
  float w25Near = (1.0-smoothstep(${r(t.mullionNear[0])},${r(t.mullionNear[1])},w25Fw))*mix(${r(t.closeFloor)},1.0,smoothstep(${r(t.close[0])},${r(t.close[1])},w25Fw));
  float w25Bar = waverleyRoofBar(w25MullionU,${r(t.width/t.mullion)})*w25Near;
  float w25Bars = (1.0-${r(e.bar)}*w25Bar)/(1.0+${r(t.lift)}*w25Bar);
  vec3 w25SunK = mix(vec3(${e.furrow.map(r).join(`,`)}),vec3(${e.silver.map(r).join(`,`)}),w25Fold)*mix(${r(e.fold[0])},${r(e.fold[1])},w25Fold)*w25Bars;
  vec3 w25K = mix(vec3(${e.shade.map(r).join(`,`)}),w25SunK,w25Sun);
  w25K = mix(w25K,vec3(${e.farK.map(r).join(`,`)}),smoothstep(${r(e.far[0])},${r(e.far[1])},length(vViewPosition)));
  w25K = mix(vec3(1.0),w25K,WAVERLEY_SHEEN_DAY);
  reflectedLight.directDiffuse *= w25K;
  reflectedLight.indirectDiffuse *= w25K;
}
#endif
// waverley-roof-w25-sun-end`}var ys={near:[3,7],maxPx:2.2,width:.05,lift:2.6,pane:.72,graze:[.3,.42],lap:0,transom:{every:3.6,column:.9,width:.04,maxPx:1.2,lift:.45}};function bs(){let e=ys,t=hs,n=_s,r=e=>e.toFixed(4);return`// waverley-roof-w26-bars-begin
#if NUM_DIR_LIGHTS > 0 && defined(USE_MAP)
{
  vec2 w26Plan = vMapUv*vec2(${Xi.cassettes.tile.map(e=>e.toFixed(3)).join(`,`)});
  float w26U = w26Plan.y/${r(t.mullion)};
  // wave 27 pass 5: the footprints from the view-space position along plan y (world z) and x, continuous across the glazing's UV seams,
  // where fwidth of the map coordinate spikes and the bars (sized and gated by it) lit whole seam rows as cross lines
  vec3 w27Zv = normalize((viewMatrix*vec4(0.0,0.0,1.0,0.0)).xyz);
  vec3 w27Xv = normalize((viewMatrix*vec4(1.0,0.0,0.0,0.0)).xyz);
  float w26Fw = max(fwidth(dot(vViewPosition,w27Zv)),1e-5)/${r(t.mullion)};
  float w26Near = 1.0-smoothstep(${r(1/e.near[1])},${r(1/e.near[0])},w26Fw);
  float w26Wf = min(${r(e.width/t.mullion)},${r(e.maxPx)}*max(w26Fw,1e-4));
  float w26Old = waverleyRoofBar(w26U,${r(t.width/t.mullion)})*(1.0-smoothstep(${r(t.mullionNear[0])},${r(t.mullionNear[1])},w26Fw))*mix(${r(t.closeFloor)},1.0,smoothstep(${r(t.close[0])},${r(t.close[1])},w26Fw));
  float w26Sun = smoothstep(${r(n.sun[0])},${r(n.sun[1])},dot(normalize(normal),directionalLights[0].direction));
  float w26Was = mix(1.0+${r(t.lift)}*w26Old,1.0-${r(n.bar)}*w26Old,w26Sun);
  float w26Bar = waverleyRoofBarFw(w26U,w26Wf,w26Fw); // wave 28: no midway bar
  float w26Face = smoothstep(${r(e.graze[0])},${r(e.graze[1])},abs(dot(normalize(normal),normalize(vViewPosition))));
  float w26JointU = w26Plan.x/${r(t.joint.every)};
  float w26Joint = ${r(t.joint.lift)}*waverleyRoofBar(w26JointU,${r(t.joint.width/t.joint.every)})*(1.0-smoothstep(${r(t.mullionNear[0])},${r(t.mullionNear[1])},fwidth(w26JointU)));
  float w27TFw = max(fwidth(dot(vViewPosition,w27Xv)),1e-5)/${r(e.transom.every)};
  float w27Col = floor(w26Plan.y/${r(e.transom.column)});
  float w27TU = w26Plan.x/${r(e.transom.every)}+0.5*(w27Col-2.0*floor(0.5*w27Col));
  float w27T = waverleyRoofBarFw(w27TU,min(${r(e.transom.width/e.transom.every)},${r(e.transom.maxPx)}*w27TFw),w27TFw);
  float w26Gate = w26Near*w26Face*WAVERLEY_SHEEN_DAY;
  float w26K = mix(1.0,(${r(e.pane)}+${r(e.lift)}*w26Bar)/w26Was*(1.0+${r(e.lap)}*w26Joint)/(1.0+w26Joint)*(1.0+${r(e.transom.lift)}*w27T),w26Gate);
  reflectedLight.directDiffuse *= w26K;
  reflectedLight.indirectDiffuse *= w26K;
}
#endif
// waverley-roof-w26-bars-end`}function xs(){let e=ys,t=hs,n=ns,r=e=>e.toFixed(4);return`// waverley-roof-w28-glint-out-begin
#if NUM_DIR_LIGHTS > 0 && defined(USE_MAP)
{
  vec3 w28Zv = normalize((viewMatrix*vec4(0.0,0.0,1.0,0.0)).xyz);
  float w28Fw = max(fwidth(dot(vViewPosition,w28Zv)),1e-5)/${r(t.mullion)};
  float w28Gate = (1.0-smoothstep(${r(1/e.near[1])},${r(1/e.near[0])},w28Fw))*smoothstep(${r(e.graze[0])},${r(e.graze[1])},abs(dot(normalize(normal),normalize(vViewPosition))));
  vec3 w28Half = normalize(directionalLights[0].direction+normalize(vViewPosition));
  float w28Dot = dot(w28Half,w28Zv);
  float w28Spec = pow(max(1.0-w28Dot*w28Dot,0.0),${n.power.toFixed(1)})*clamp(4.0*dot(normalize(normal),w28Half-w28Dot*w28Zv),0.0,1.0);
  float w28U = vMapUv.x*${(ts/n.spacing).toFixed(3)};
  float w28W = max(fwidth(w28U),1e-4);
  float w28Cover = waverleyRoofBarFw(w28U,${(n.width/n.spacing).toFixed(4)},w28W);
  float w28Near = mix(${n.nearFloor.toFixed(3)},1.0,smoothstep(${n.nearFade[0].toFixed(4)},${n.nearFade[1].toFixed(4)},w28W));
  float w28Glint = min(w28Spec*w28Cover*${n.gain.toFixed(3)},${n.cap.toFixed(3)})*w28Near;
  reflectedLight.indirectDiffuse -= directionalLights[0].color*w28Glint*w28Gate*(WAVERLEY_SHEEN_DAY);
}
#endif
// waverley-roof-w28-glint-out-end`}var Ss={far:{levels:[1.2,2.4],near:[3,6],maxPx:1.2,width:.1,pane:.72,lift:1.5,graze:[.12,.28]}};function Cs(){let e=Ss.far,t=ys,n=hs,r=e=>e.toFixed(4),i=(t,n)=>`  float ${t}Fw = max(fwidth(dot(vViewPosition,w29Zv)),1e-5)/${r(n)};
  float ${t}In = 1.0-smoothstep(${r(1/e.near[1])},${r(1/e.near[0])},${t}Fw);
  float ${t}Wf = min(${r(e.width/n)},${r(e.maxPx)}*${t}Fw);
  float ${t}Bar = waverleyRoofBarFw(w29Plan.y/${r(n)},${t}Wf,${t}Fw);
  float ${t}K = (${r(e.pane)}+${r(e.lift)}*${t}Bar)/(${r(e.pane)}+${r(e.lift)}*${t}Wf);`;return`// waverley-roof-w29-glass-begin
#if NUM_DIR_LIGHTS > 0 && defined(USE_MAP)
{
  vec2 w29Plan = vMapUv*vec2(${Xi.cassettes.tile.map(e=>e.toFixed(3)).join(`,`)});
  vec3 w29Zv = normalize((viewMatrix*vec4(0.0,0.0,1.0,0.0)).xyz);
  float w29Fine = 1.0-smoothstep(${r(1/t.near[1])},${r(1/t.near[0])},max(fwidth(dot(vViewPosition,w29Zv)),1e-5)/${r(n.mullion)});
${i(`w29A`,e.levels[0])}
${i(`w29B`,e.levels[1])}
  float w29Face = smoothstep(${r(e.graze[0])},${r(e.graze[1])},abs(dot(normalize(normal),normalize(vViewPosition))));
  float w29SA = w29AIn*(1.0-smoothstep(0.0,0.5,w29Fine));
  float w29SB = w29BIn*(1.0-w29AIn);
  float w29K = mix(1.0,mix(1.0,w29AK,w29SA)*mix(1.0,w29BK,w29SB),w29Face*WAVERLEY_SHEEN_DAY);
  reflectedLight.directDiffuse *= w29K;
  reflectedLight.indirectDiffuse *= w29K;
}
#endif
// waverley-roof-w29-glass-end`}var ws={lobe:[.68,.88],dark:.7,peak:1.3,far:[150,260]};function Ts(){let e=ws,t=_s,n=e=>e.toFixed(4);return`// waverley-roof-w30-glare-begin
#if NUM_DIR_LIGHTS > 0 && defined(USE_MAP)
{
  vec3 w30N = normalize(normal);
  vec3 w30H = normalize(directionalLights[0].direction+normalize(vViewPosition));
  float w30Sun = smoothstep(${n(t.sun[0])},${n(t.sun[1])},dot(w30N,directionalLights[0].direction));
  float w30Near = 1.0-smoothstep(${n(e.far[0])},${n(e.far[1])},length(vViewPosition));
  float w30Lobe = smoothstep(${n(e.lobe[0])},${n(e.lobe[1])},dot(w30N,w30H));
  float w30G = w30Sun*w30Near*WAVERLEY_SHEEN_DAY;
  float w30K = mix(1.0,mix(${n(e.dark)},${n(e.peak)},w30Lobe*w30Lobe),w30G);
  w37Glare *= w30K; // wave 37 (WAVERLEY_W37_SLOPE): kept, so the slope chunk can ease the patch back out
  reflectedLight.directDiffuse *= w30K;
  reflectedLight.indirectDiffuse *= w30K;
}
#endif
// waverley-roof-w30-glare-end`}var Es={lobe:[0,.6],peak:1.4,core:[.33,.42],coreGain:5.5,cap:6,gable:[1,4],far:[150,260]};function Ds(){let e=Es,t=_s,n=Us.ends,r=e=>e.toFixed(4);return`// waverley-roof-w31-glare-begin
#if NUM_DIR_LIGHTS > 0 && defined(USE_MAP)
{
  vec3 w31N = normalize(normal);
  vec3 w31V = normalize(vViewPosition);
  vec3 w31R = reflect(-w31V,w31N);
  float w31Sun = smoothstep(${r(t.sun[0])},${r(t.sun[1])},dot(w31N,directionalLights[0].direction));
  float w31Near = 1.0-smoothstep(${r(e.far[0])},${r(e.far[1])},length(vViewPosition));
  float w31Lobe = smoothstep(${r(e.lobe[0])},${r(e.lobe[1])},dot(w31R,directionalLights[0].direction));
  float w31Core = smoothstep(${r(e.core[0])},${r(e.core[1])},dot(w31R,directionalLights[0].direction));
  // pass 3: off the panes beside the gables (plan distance to the gable wall's line)
  vec3 w31World = cameraPosition+transpose(mat3(viewMatrix))*(-vViewPosition);
  vec2 w31A = vec2(${r(n[0][0])},${r(n[0][1])});
  vec2 w31D = normalize(vec2(${r(n[1][0]-n[0][0])},${r(n[1][1]-n[0][1])}));
  vec2 w31Q = w31World.xz-w31A;
  w31Core *= smoothstep(${r(e.gable[0])},${r(e.gable[1])},abs(w31Q.x*w31D.y-w31Q.y*w31D.x));
  float w31Gate = w31Sun*w31Near*WAVERLEY_SHEEN_DAY;
  float w31K = min(mix(1.0,${r(e.peak)},w31Lobe*w31Lobe*w31Gate)*mix(1.0,${r(e.coreGain)},w31Core*w31Core*w31Gate),${r(e.cap)});
  w37Glare *= w31K; // wave 37 (WAVERLEY_W37_SLOPE)
  reflectedLight.directDiffuse *= w31K;
  reflectedLight.indirectDiffuse *= w31K;
}
#endif
// waverley-roof-w31-glare-end`}var Os={lobe:[-.15,.25],gain:.85,tone:.24,lo:.45,hi:.8,far:[150,260],eye:[8,12]};function ks(){let e=Os,t=_s,n=e=>e.toFixed(4);return`// waverley-roof-w33-sky-begin
#if NUM_DIR_LIGHTS > 0 && defined(USE_MAP)
{
  vec3 w33N = normalize(normal);
  vec3 w33V = normalize(vViewPosition);
  vec3 w33R = 2.0*dot(w33N,w33V)*w33N-w33V; // the mirrored view ray, reflect(-V,N) written out (the Node evaluator has no reflect)
  float w33Sun = smoothstep(${n(t.sun[0])},${n(t.sun[1])},dot(w33N,directionalLights[0].direction));
  float w33Near = 1.0-smoothstep(${n(e.far[0])},${n(e.far[1])},length(vViewPosition));
  float w33Eye = smoothstep(${n(e.eye[0])},${n(e.eye[1])},cameraPosition.y);
  float w33S = smoothstep(${n(e.lobe[0])},${n(e.lobe[1])},dot(w33R,directionalLights[0].direction))*${n(e.gain)}*w33Sun*w33Near*w33Eye*WAVERLEY_SHEEN_DAY;
  float w33L = max(dot(reflectedLight.directDiffuse+reflectedLight.indirectDiffuse,vec3(0.2126,0.7152,0.0722)),1e-4);
  float w33E = mix(${n(e.lo)},${n(e.hi)},step(${n(e.tone)},w33L));
  float w33K = mix(1.0,${n(e.tone)}*pow(w33L/${n(e.tone)},w33E)/w33L,w33S);
  reflectedLight.directDiffuse *= w33K;
  reflectedLight.indirectDiffuse *= w33K;
}
#endif
// waverley-roof-w33-sky-end`}var As={shine:1.42,knee:[.35,.8],cap:{every:1.2,width:.07,lit:1.55,shade:.5},cross:{at:[2,3.4],width:.12,tone:.5},px:[4,9],far:[80,150]};function js(){let e=As,t=_s,n=K,r=Os.eye,i=e=>e.toFixed(4),a=e.cap.width/e.cap.every;return`// waverley-roof-w35-shine-begin
#if NUM_DIR_LIGHTS > 0 && defined(USE_MAP)
{
  float w35G = smoothstep(${i(t.sun[0])},${i(t.sun[1])},dot(normalize(normal),directionalLights[0].direction))*(1.0-smoothstep(${i(e.far[0])},${i(e.far[1])},length(vViewPosition)))*smoothstep(${i(r[0])},${i(r[1])},cameraPosition.y)*WAVERLEY_SHEEN_DAY;
  float w35L = dot(reflectedLight.directDiffuse+reflectedLight.indirectDiffuse,vec3(0.2126,0.7152,0.0722));
  float w35K = mix(${i(e.shine)},1.0,smoothstep(${i(e.knee[0])},${i(e.knee[1])},w35L));
  vec2 w35Plan = vMapUv*vec2(${Xi.cassettes.tile.map(e=>e.toFixed(3)).join(`,`)});
  float w35Z = w35Plan.y/${i(e.cap.every)};
  float w35Fz = max(fwidth(w35Z),1e-4);
  float w35In = 1.0-smoothstep(${i(1/e.px[1])},${i(1/e.px[0])},w35Fz);
  float w35Lit = waverleyRoofBarFw(w35Z,${i(a)},w35Fz)*w35In;
  float w35Shade = waverleyRoofBarFw(w35Z-${i(a)},${i(a)},w35Fz)*w35In;
  float w35Fx = max(fwidth(w35Plan.x),1e-4);
  float w35R = abs(fract((w35Plan.x-${i(n.phase)})/${i(n.pitch)})*${i(n.pitch)}-${i(n.pitch/2)});
  float w35Near = min(abs(w35R-${i(e.cross.at[0])}),abs(w35R-${i(e.cross.at[1])}));
  float w35Cross = clamp((${i(e.cross.width/2)}+0.5*w35Fx-w35Near)/w35Fx,0.0,min(1.0,${i(e.cross.width)}/w35Fx));
  w35K *= (1.0+${i(e.cap.lit-1)}*w35Lit-${i(1-e.cap.shade)}*w35Shade)*(1.0-${i(1-e.cross.tone)}*w35Cross);
  w35K = mix(1.0,w35K,w35G);
  reflectedLight.directDiffuse *= w35K;
  reflectedLight.indirectDiffuse *= w35K;
}
#endif
// waverley-roof-w35-shine-end`}var Ms={keep:.35,shine:1.4,fold:[.86,1.14],cap:{levels:[.3,.6,1.2],px:[5,9],width:.04,minPx:1,lit:1.3,shade:.55},cross:{first:1.2,every:1,last:4.3,width:.08,minPx:2,tone:.38}};function Ns(){let e=Ms,t=As,n=_s,r=K,i=Os.eye,a=e=>e.toFixed(4),o=(t,n)=>`  float w37U${t} = w37Plan.y/${a(n)};
  float w37F${t} = w37Fz/${a(n)};
  float w37W${t} = min(0.45,max(${a(e.cap.width/n)},${a(e.cap.minPx)}*w37F${t}));
  float w37In${t} = smoothstep(${a(1/e.cap.px[1])},${a(1/e.cap.px[0])},w37F${t});
  w37In${t} = 1.0-w37In${t};
  float w37C${t} = 1.0+${a(e.cap.lit-1)}*waverleyRoofBarFw(w37U${t},w37W${t},w37F${t})-${a(1-e.cap.shade)}*waverleyRoofBarFw(w37U${t}-w37W${t},w37W${t},w37F${t});`;return`// waverley-roof-w37-slope-begin
#if NUM_DIR_LIGHTS > 0 && defined(USE_MAP)
{
  float w37G = smoothstep(${a(n.sun[0])},${a(n.sun[1])},dot(normalize(normal),directionalLights[0].direction))*(1.0-smoothstep(${a(t.far[0])},${a(t.far[1])},length(vViewPosition)))*smoothstep(${a(i[0])},${a(i[1])},cameraPosition.y)*WAVERLEY_SHEEN_DAY;
  vec2 w37Plan = vMapUv*vec2(${Xi.cassettes.tile.map(e=>e.toFixed(3)).join(`,`)});
  float w37Fold = 1.0-2.0*abs(fract((w37Plan.x-${a(r.phase)})/${a(r.pitch)})-0.5);
  float w37K = ${a(e.shine)}*mix(${a(e.fold[0])},${a(e.fold[1])},w37Fold)/pow(max(w37Glare,1e-3),${a(1-e.keep)});
  // the caps: pixel footprints from the view-space position along world z (wave 27 pass 5: the map's own fwidth spikes on its UV seams)
  vec3 w37Zv = normalize((viewMatrix*vec4(0.0,0.0,1.0,0.0)).xyz);
  float w37Fz = max(fwidth(dot(vViewPosition,w37Zv)),1e-5);
${o(0,e.cap.levels[0])}
${o(1,e.cap.levels[1])}
${o(2,e.cap.levels[2])}
  float w37S0 = w37In0;
  float w37S1 = w37In1*(1.0-w37In0);
  float w37S2 = w37In2*(1.0-w37In1);
  w37K *= mix(1.0,w37C0,w37S0)*mix(1.0,w37C1,w37S1)*mix(1.0,w37C2,w37S2);
  // the cross-bars, by distance below the ridge (plan); wave 35's two divided back out (its formula, term for term)
  float w37Fx = max(fwidth(w37Plan.x),1e-4);
  float w37R = abs(fract((w37Plan.x-${a(r.phase)})/${a(r.pitch)})*${a(r.pitch)}-${a(r.pitch/2)});
  float w35N = min(abs(w37R-${a(t.cross.at[0])}),abs(w37R-${a(t.cross.at[1])}));
  float w35X = clamp((${a(t.cross.width/2)}+0.5*w37Fx-w35N)/w37Fx,0.0,min(1.0,${a(t.cross.width)}/w37Fx));
  float w37Xw = max(${a(e.cross.width)},${a(e.cross.minPx)}*w37Fx);
  float w37N = clamp(w37R,${a(e.cross.first)},${a(e.cross.last)});
  w37N = abs(w37R-(${a(e.cross.first)}+${a(e.cross.every)}*floor((w37N-${a(e.cross.first)})/${a(e.cross.every)}+0.5)));
  float w37X = clamp((0.5*w37Xw+0.5*w37Fx-w37N)/w37Fx,0.0,1.0);
  w37K *= (1.0-${a(1-e.cross.tone)}*w37X)/(1.0-${a(1-t.cross.tone)}*w35X);
  w37K = mix(1.0,w37K,w37G);
  reflectedLight.directDiffuse *= w37K;
  reflectedLight.indirectDiffuse *= w37K;
}
#endif
// waverley-roof-w37-slope-end`}var Ps={lo:.3,mid:.68,hi:.9,cut:.24};function Fs(){let e=Ps,t=e=>e.toFixed(4);return`// waverley-roof-w38-glass-begin
{
  float w38L = dot(gl_FragColor.rgb,vec3(0.2126,0.7152,0.0722));
  float w38K = 1.0-${t(e.cut)}*smoothstep(${t(e.lo)},${t(e.mid)},w38L)*(1.0-smoothstep(${t(e.mid)},${t(e.hi)},w38L));
  gl_FragColor.rgb *= mix(1.0,w38K,WAVERLEY_SHEEN_DAY);
}
// waverley-roof-w38-glass-end`}var Is={f0:.04,sky:[.002,.003,.007],see:[.3,.5],above:[2.5,5.5],lit:[.02,.2],bar:.45,fold:[.55,1.2],glow:[.003,.045],warm:[1,.93,.82]};function Ls(e){let t=Is,n=e,r=e=>e.toFixed(4),i=.2126*t.warm[0]+.7152*t.warm[1]+.0722*t.warm[2];return`// waverley-roof-w38-night-begin (wave 38, WAVERLEY_W38_NIGHT_GLASS)
if (abs(vStationLampNormal.x) > 0.10 && uStationLampSnow < 1.0) {
  float w38U = vStationLampWorld.z/${r(n.period)};
  float w38Fw = max(fwidth(w38U),1e-4);
  float w38Near = 1.0-smoothstep(${r(1/n.near[1])},${r(1/n.near[0])},w38Fw);
  float w38Wf = min(${r(n.width/n.period)},${r(n.maxPx)}*w38Fw);
  float w38A = w38U-0.5*w38Fw;
  float w38B = w38U+0.5*w38Fw;
  float w38Bar = mix(w38Wf,clamp(((floor(w38B)*w38Wf+min(fract(w38B),w38Wf))-(floor(w38A)*w38Wf+min(fract(w38A),w38Wf)))/w38Fw,0.0,1.0),w38Near);
  float w38Pane = 1.0-${r(1-t.bar)}*w38Bar;
  float w38Split = w38Pane/(${r(n.pane)}+${r(n.lift)}*w38Bar)*(${r(n.pane)}+${r(n.lift)}*w38Wf)/(1.0-${r(1-t.bar)}*w38Wf);
  float w38Ridge = smoothstep(0.0,1.0,1.0-2.0*abs(fract((vStationLampWorld.x-${r(K.phase)})/${r(K.pitch)})-0.5));
  float w38Cos = abs(dot(normalize(vStationLampNormal),normalize(cameraPosition-vStationLampWorld)));
  float w38Fres = ${r(t.f0)}+${r(1-t.f0)}*pow(1.0-w38Cos,5.0);
  vec3 w38Floor = vec3(${t.warm.map(e=>r(e/i)).join(`,`)})*mix(${r(t.glow[0])},${r(t.glow[1])},w38Ridge)*w38Pane*(1.0-w38Fres)*smoothstep(${r(t.see[0])},${r(t.see[1])},w38Cos)*smoothstep(${r(t.above[0])},${r(t.above[1])},cameraPosition.y-vStationLampWorld.y)*smoothstep(${r(t.lit[0])},${r(t.lit[1])},texture2D(uWaverleyRoofLight,roofLightUv).r);
  vec3 w38Glow = max(totalEmissiveRadiance*w38Split*mix(${r(t.fold[0])},${r(t.fold[1])},w38Ridge),w38Floor);
  totalEmissiveRadiance = mix(totalEmissiveRadiance,w38Glow,uStationLampLevel);
  totalEmissiveRadiance += uStationLampLevel*(1.0-uStationLampSnow)*w38Fres*vec3(${t.sky.map(r).join(`,`)});
}
// waverley-roof-w38-night-end
${mc()}
${Ea()}
${Aa()}
${Ka()}
${Xa()}
${co()}`}function Rs(e){let t=e.onBeforeCompile,n=e.customProgramCacheKey(),r=Xo,i=Zo,a=ns,o=Qo,s=$o,c=es;e.onBeforeCompile=(n,l)=>{t.call(e,n,l),n.fragmentShader=n.fragmentShader.replace(`#include <common>`,`#include <common>
// waverley-roof-bars-begin
// the share of the pixel covered by pulses of width w every 1 (box-filtered), wave 12's fine cassette bars
float waverleyRoofBar( float u, float w ) {
  float fw = max( fwidth( u ), 1e-4 );
  float a = u-0.5*fw;
  float b = u+0.5*fw;
  return clamp( ( ( floor( b )*w+min( fract( b ), w ) )-( floor( a )*w+min( fract( a ), w ) ) )/fw, 0.0, 1.0 );
}
// wave 27 (WAVERLEY_W26_GLASS_BARS.transom): the same pulse share over a given footprint fw (a staggered coordinate's own fwidth
// jumps at each step)
float waverleyRoofBarFw( float u, float w, float fw ) {
  float a = u-0.5*fw;
  float b = u+0.5*fw;
  return clamp( ( ( floor( b )*w+min( fract( b ), w ) )-( floor( a )*w+min( fract( a ), w ) ) )/fw, 0.0, 1.0 );
}
// waverley-roof-bars-end`).replace(`#include <lights_fragment_end>`,`#include <lights_fragment_end>
// waverley-roof-sheen-begin
#ifndef WAVERLEY_SHEEN_DAY
#define WAVERLEY_SHEEN_DAY 1.0
#endif
#ifdef USE_MAP
{
  // wave 12: the painted bars take the pane's albedo by day (WAVERLEY_W12_CASSETTE_BARS), before the sky's sheen is added
  float barTexel = dot(sampledDiffuseColor.rgb,vec3(0.2126,0.7152,0.0722));
  float barAlbedo = mix(1.0,min(1.0,${c.pane.toFixed(3)}/max(barTexel,0.01)),WAVERLEY_SHEEN_DAY);
  reflectedLight.directDiffuse *= barAlbedo;
  reflectedLight.indirectDiffuse *= barAlbedo;
}
#endif
#if NUM_HEMI_LIGHTS > 0
{
  float sheenGlance = 1.0-clamp(dot(normalize(normal),normalize(vViewPosition)),0.0,1.0);
  vec3 sheenSky = hemisphereLights[0].skyColor;
  sheenSky = mix(sheenSky,vec3(dot(sheenSky,vec3(0.2126,0.7152,0.0722))),${r.grey.toFixed(2)});
  float sheenFresnel = sheenGlance*sheenGlance;
  sheenFresnel = sheenFresnel*sheenFresnel*sheenGlance;
  reflectedLight.indirectDiffuse += sheenSky*(${r.base.toFixed(3)}+${r.gain.toFixed(3)}*sheenGlance*sheenGlance+${r.fresnel.toFixed(3)}*sheenFresnel)*(WAVERLEY_SHEEN_DAY);
}
#endif
#if NUM_DIR_LIGHTS > 0
{
  // The sun's glare: one smooth specular lobe (WAVERLEY_ROOF_GLARE).
  vec3 glareHalf = normalize(directionalLights[0].direction+normalize(vViewPosition));
  float glareCos = max(dot(normalize(normal),glareHalf),0.0);
  float glare = pow(glareCos,${i.power.toFixed(1)})*${i.gain.toFixed(3)}+pow(glareCos,${i.core.toFixed(1)})*${i.coreGain.toFixed(3)};
  reflectedLight.indirectDiffuse += directionalLights[0].color*glare*(WAVERLEY_SHEEN_DAY);
  // wave 8: the sun's silvering on the sun-facing slopes (WAVERLEY_ROOF_SILVER).
  float silverNL = max(dot(normalize(normal),directionalLights[0].direction),0.0);
  float silverGlance = 1.0-clamp(dot(normalize(normal),normalize(vViewPosition)),0.0,1.0);
  float silver = pow(silverNL,${o.power.toFixed(1)})*${o.gain.toFixed(3)}*(${o.near.toFixed(3)}+${o.far.toFixed(3)}*silverGlance*silverGlance);
  reflectedLight.indirectDiffuse += directionalLights[0].color*silver*(WAVERLEY_SHEEN_DAY);
}
#endif
#ifdef USE_MAP
{
  // wave 10: darker blue-grey panes between silver bars by day (WAVERLEY_ROOF_W10_GLASS).
  float paneGlass = 1.0-smoothstep(${s.glass[0].toFixed(3)},${s.glass[1].toFixed(3)},dot(sampledDiffuseColor.rgb,vec3(0.2126,0.7152,0.0722)));
  // wave 12: the bars are glass-toned now (above), so every texel takes the glass's tint; the fine bars lift it after (roof-bar-lines)
  paneGlass = 1.0;
  vec3 paneK = mix(vec3(1.0),mix(vec3(${s.bar.toFixed(3)}),vec3(${s.tint.map(e=>e.toFixed(3)).join(`,`)}),paneGlass),WAVERLEY_SHEEN_DAY);
  reflectedLight.directDiffuse *= paneK;
  reflectedLight.indirectDiffuse *= paneK;
}
#endif
// waverley-roof-sheen-end
// waverley-roof-bar-lines-begin
// wave 12: the fine cassette bars (WAVERLEY_W12_CASSETTE_BARS), every transom m up the slope (plan x) and mullion m across it (plan z)
#ifdef USE_MAP
{
  float roofBarLines = 1.0;
  vec2 barPlan = vMapUv*vec2(${Xi.cassettes.tile.map(e=>e.toFixed(3)).join(`,`)});
  roofBarLines += ${c.lift.toFixed(3)}*waverleyRoofBar(barPlan.x/${c.transom.toFixed(3)},${(c.width/c.transom).toFixed(4)})+${c.mullionLift.toFixed(3)}*waverleyRoofBar(barPlan.y/${c.mullion.toFixed(3)},${(c.width/c.mullion).toFixed(4)});
  vec3 barK = mix(vec3(1.0),vec3(roofBarLines),WAVERLEY_SHEEN_DAY);
  reflectedLight.directDiffuse *= barK;
  reflectedLight.indirectDiffuse *= barK;
}
#endif
// waverley-roof-bar-lines-end
${gs()}
${vs()}
${bs()}
// waverley-roof-transom-begin
#if NUM_DIR_LIGHTS > 0 && defined(USE_MAP)
{
  // The transoms' glint (WAVERLEY_ROOF_TRANSOM_GLINT): the world z axis (along the ridges) in view space, the sun's half vector.
  vec3 transomAxis = normalize((viewMatrix*vec4(0.0,0.0,1.0,0.0)).xyz);
  vec3 transomHalf = normalize(directionalLights[0].direction+normalize(vViewPosition));
  float transomDot = dot(transomHalf,transomAxis);
  float transomSpec = pow(max(1.0-transomDot*transomDot,0.0),${a.power.toFixed(1)});
  // Only the cap's upper side faces out of the glass: the half vector less its part along the bar must lean off the slope.
  transomSpec *= clamp(4.0*dot(normalize(normal),transomHalf-transomDot*transomAxis),0.0,1.0);
  // The bars' share of this pixel: a pulse train of width w a period, integrated over the pixel's footprint in u.
  float transomU = vMapUv.x*${(ts/a.spacing).toFixed(3)};
  float transomW = max(fwidth(transomU),1e-4);
  float transomB = ${(a.width/a.spacing).toFixed(4)};
  float transomA = transomU-0.5*transomW;
  float transomZ = transomU+0.5*transomW;
  float transomCover = ((floor(transomZ)*transomB+min(fract(transomZ),transomB))-(floor(transomA)*transomB+min(fract(transomA),transomB)))/transomW;
  float transomNear = mix(${a.nearFloor.toFixed(3)},1.0,smoothstep(${a.nearFade[0].toFixed(4)},${a.nearFade[1].toFixed(4)},transomW));
  float transomGlint = min(transomSpec*transomCover*${a.gain.toFixed(3)},${a.cap.toFixed(3)})*transomNear;
  reflectedLight.indirectDiffuse += directionalLights[0].color*transomGlint*(WAVERLEY_SHEEN_DAY);
}
#endif
// waverley-roof-transom-end
${xs()}
${Cs()}
float w37Glare = 1.0; // wave 37: the product of waves 30 and 31's glare gains, read by w37SlopeChunk
${Ts()}
${Ds()}
${ks()}
${js()}
${Ns()}`).replace(`#include <colorspace_fragment>`,`#include <colorspace_fragment>
${Fs()}
${cc()}
${Ca()}`).replace(`#include <fog_fragment>`,`#include <fog_fragment>
${Oa()}
${Na()}
${Ha()}
${Ja(`WAVERLEY_SHEEN_DAY`,`(vec4(normalize(normal),0.0)*viewMatrix).xyz`)}`)},e.customProgramCacheKey=()=>n+`-waverley-roof-sheen`}var zs={below:.115,spacing:.2,width:.035,gain:3.2,seam:.3,seamWidth:.03,seamGain:2.5},Bs={cap:.21,capTone:1.35,line:.27,lineTone:.3,sheet:.52,rib:1.2,ribWidth:.1,ribTone:1.5,far:[70,130],eye:[11,14]};function Vs(){let e=Bs,t=K,n=e=>e.toFixed(4);return`  // waverley-roof-w35-ridge-begin
  float w35X = fract((vRoofGrateX-${n(t.phase)})/${n(t.pitch)})*${n(t.pitch)}; // mod written out: the Node evaluator has none
  if (w35X > ${n(t.pitch/2)}) {
    float w35D = w35X-${n(t.pitch/2)};
    float w35On = (1.0-smoothstep(${n(e.far[0])},${n(e.far[1])},length(vViewPosition)))*smoothstep(${n(e.eye[0])},${n(e.eye[1])},cameraPosition.y);
    float w35P = max(fwidth(vRoofGrateX),1e-4);
    float w35C = fwidth(vRoofGrateZ);
    float w35Rib = clamp((${n(e.ribWidth/2)}+0.5*w35C-abs(fract(vRoofGrateZ/${n(e.rib)})*${n(e.rib)}-${n(e.rib/2)}))/max(w35C,1e-4),0.0,min(1.0,${n(e.ribWidth)}/max(w35C,1e-4)));
    float w35T = mix(${n(e.sheet)},${n(e.sheet*e.ribTone)},w35Rib);
    w35T = mix(${n(e.lineTone)},w35T,smoothstep(${n(e.line)}-0.5*w35P,${n(e.line)}+0.5*w35P,w35D));
    w35T = mix(${n(e.capTone)},w35T,smoothstep(${n(e.cap)}-0.5*w35P,${n(e.cap)}+0.5*w35P,w35D));
    diffuseColor.rgb = mix(diffuseColor.rgb,w35Slat*w35T,w35On);
  }
  // waverley-roof-w35-ridge-end`}function Hs(e){let t=e.onBeforeCompile,n=e.customProgramCacheKey(),r=zs,i=Do;e.onBeforeCompile=(n,a)=>{t.call(e,n,a),n.vertexShader=n.vertexShader.replace(`#include <common>`,`#include <common>
varying float vRoofGrateZ;
varying float vRoofGrateX;`).replace(`#include <project_vertex>`,`#include <project_vertex>
vRoofGrateZ = (modelMatrix*vec4(transformed,1.0)).z;
vRoofGrateX = (modelMatrix*vec4(transformed,1.0)).x;`),n.fragmentShader=n.fragmentShader.replace(`#include <common>`,`#include <common>
varying float vRoofGrateZ;
varying float vRoofGrateX;`).replace(`#include <color_fragment>`,`#include <color_fragment>
// waverley-roof-grate-begin
#ifdef USE_COLOR
if (dot(vColor.rgb,vec3(1.0/3.0)) < ${r.below.toFixed(3)}) {
  float grateU = vRoofGrateZ/${r.spacing.toFixed(3)};
  float grateW = max(fwidth(grateU),1e-4);
  float grateB = ${(r.width/r.spacing).toFixed(4)};
  float grateA = grateU-0.5*grateW;
  float grateZ = grateU+0.5*grateW;
  float grateCover = clamp(((floor(grateZ)*grateB+min(fract(grateZ),grateB))-(floor(grateA)*grateB+min(fract(grateA),grateB)))/grateW,0.0,1.0);
  diffuseColor.rgb *= 1.0+${(r.gain-1).toFixed(3)}*grateCover;
  // wave 8: the longitudinal seams (world x), filtered the same way
  float seamU = vRoofGrateX/${r.seam.toFixed(3)};
  float seamW = max(fwidth(seamU),1e-4);
  float seamB = ${(r.seamWidth/r.seam).toFixed(4)};
  float seamA = seamU-0.5*seamW;
  float seamZ = seamU+0.5*seamW;
  float seamCover = clamp(((floor(seamZ)*seamB+min(fract(seamZ),seamB))-(floor(seamA)*seamB+min(fract(seamA),seamB)))/seamW,0.0,1.0);
  diffuseColor.rgb *= 1.0+${(r.seamGain-1).toFixed(3)}*seamCover;
}
// wave 25 pass 3 (WAVERLEY_W25_RIDGE_LOUVRE.rib): the vent's louvre blades across the strip, dark with a lit edge, box-filtered
if (min(abs(vColor.r-${i.louvre[0].toFixed(3)}),abs(vColor.r-${i.louvre[1].toFixed(3)})) < 0.004) {
  // wave 35: the slats are drawn 0.12 m wide; this paints wave 6's 0.06 m ones on them, fading to their mean where one is under a pixel
  float w35Sd = abs(fract((vRoofGrateX-${K.phase.toFixed(1)})/${K.pitch.toFixed(1)})*${K.pitch.toFixed(1)}-${(K.pitch/2).toFixed(1)});
  if (w35Sd < ${po.ridge.toFixed(2)}) {
    float w35St = mix(${i.louvre[0].toFixed(3)},${i.louvre[1].toFixed(3)},step(0.5,fract((w35Sd-0.12)/0.12)));
    diffuseColor.rgb *= mix(w35St,${((i.louvre[0]+i.louvre[1])/2).toFixed(3)},smoothstep(0.4,1.0,fwidth(vRoofGrateX)/0.06))/vColor.r;
  }
  vec3 w35Slat = diffuseColor.rgb;
  float ribU = vRoofGrateZ/${i.rib.every.toFixed(3)};
  float ribW = max(fwidth(ribU),1e-4);
  float ribB = ${i.rib.lit.toFixed(4)};
  float ribA = ribU-0.5*ribW;
  float ribZ = ribU+0.5*ribW;
  float ribCover = clamp(((floor(ribZ)*ribB+min(fract(ribZ),ribB))-(floor(ribA)*ribB+min(fract(ribA),ribB)))/ribW,0.0,1.0);
  diffuseColor.rgb *= mix(mix(${i.rib.dark.toFixed(3)},${i.rib.edge.toFixed(3)},ribCover),${i.rib.far.toFixed(3)},smoothstep(${i.rib.fade[0].toFixed(3)},${i.rib.fade[1].toFixed(3)},ribW));
${Vs()}
${Fa()}
}
#endif
// waverley-roof-grate-end
${fc()}
${wa()}`).replace(`#include <fog_fragment>`,`#include <fog_fragment>
${Ja(`WAVERLEY_W39_STRIP_DAY`,`(vec4(normalize(normal),0.0)*viewMatrix).xyz`)}`)},e.customProgramCacheKey=()=>n+`-waverley-roof-grate`}var Us={ends:[[307.8,-25.9],[-55,73.4]],out:1,thick:.6,top:8.05,envelope:1.7,hungFoot:6.4,rail:1.1,bar:.06,post:1.5,railTone:yo(.2)};function Ws(e){let t=Us,n=Ro(e);if(n.length<3)return[];let r=e=>n.reduce((t,r,i)=>Math.hypot(r[0]-e[0],r[1]-e[1])<Math.hypot(n[t][0]-e[0],n[t][1]-e[1])?i:t,0),i=r(t.ends[1]),a=r(t.ends[0]),o=(e,t)=>Math.hypot(n[e][0]-t[0],n[e][1]-t[1])<1;if(!o(i,t.ends[1])||!o(a,t.ends[0]))return[];let s=n.length,c=(a-i+s)%s,l=(i-a+s)%s,u=[];if(c<=l)for(let e=0;e<=c;e++)u.push(n[(i+e)%s]);else for(let e=0;e<=l;e++)u.push(n[(i-e+s)%s]);return u}var Gs={bay:3,pilaster:.36,pier:.18,spring:[6.3,6.48],springOut:.26,springWidth:.9,sill:[3.96,4.1],sillOut:.12,cornice:[7.6,7.86],corniceOut:.24,stone:[.68,.62,.52],course:[.86,.82,.72],near:[86,96],farSpring:.6},Ks={bay:3,height:8.4,centre:1.5,half:1.05,sill:4.1,spring:6.3,sample:.3,course:.35,skip:.15,reveal:.25,revealTone:.72,fillTone:.93};function qs(e){let t=e.onBeforeCompile,n=e.customProgramCacheKey(),r=Ks,i=ta,a=e=>e.toFixed(4);e.onBeforeCompile=(n,o)=>{t.call(e,n,o),n.fragmentShader=n.fragmentShader.replace(`#include <normal_fragment_maps>`,`#include <normal_fragment_maps>
// waverley-arcade-inner-begin
#ifdef USE_MAP
{
  vec3 arcadeWorldN = ( vec4( normal, 0.0 ) * viewMatrix ).xyz;
  float arcadeIn = step( arcadeWorldN.x*${a(i.out[0])}+arcadeWorldN.z*${a(i.out[1])}, 0.0 );
  float arcadeX = fract( vMapUv.x )*${a(r.bay)}-${a(r.centre)};
  float arcadeY = vMapUv.y*${a(r.height)};
  float arcadeHead = ${a(r.spring)}+sqrt( max( ${a(r.half*r.half)}-arcadeX*arcadeX, 0.0 ) );
  float arcadeInside = step( abs( arcadeX ), ${a(r.half)} )*step( ${a(r.sill)}, arcadeY )*step( arcadeY, arcadeHead );
  // the reveal: within its width of a jamb or the head
  float arcadeEdge = min( ${a(r.half)}-abs( arcadeX ), arcadeY < ${a(r.spring)} ? 1.0 : ${a(r.half)}-length( vec2( arcadeX, arcadeY-${a(r.spring)} ) ) );
  float arcadeShade = mix( ${a(r.revealTone)}, ${a(r.fillTone)}, step( ${a(r.reveal)}, arcadeEdge ) );
  // the ashlar from beside the arch, a course lower where the springing course (painted across the bay beside it) would run through
  float arcadeSampleY = arcadeY-${a(r.course)}*step( abs( arcadeY-${a(r.spring+.07)} ), ${a(r.skip)} );
  vec3 arcadeStone = texture2D( map, vec2( floor( vMapUv.x )+${a(r.sample/r.bay)}, arcadeSampleY/${a(r.height)} ) ).rgb;
  diffuseColor.rgb = mix( diffuseColor.rgb, arcadeStone*arcadeShade, arcadeIn*arcadeInside );
}
#endif
// waverley-arcade-inner-end`)},e.customProgramCacheKey=()=>n+`-waverley-arcade-inner`}var Js={far:[.12,.22],height:8.4,sill:4.1,deep:5,top:7.35,stone:[.485,.423,.291],recess:.9,head:.5,headFade:[.3,.45],voidLuma:.22,stoneLuma:.34,course:1.12,courses:[[6.3,6.44],[7.6,8.05]]};function Ys(e){let t=e.onBeforeCompile,n=e.customProgramCacheKey(),r=Js,i=ta,a=e=>e.toFixed(4);e.onBeforeCompile=(n,o)=>{t.call(e,n,o),n.fragmentShader=n.fragmentShader.replace(`#include <normal_fragment_maps>`,`#include <normal_fragment_maps>
// waverley-arcade-far-begin
#ifdef USE_MAP
{
  vec3 arcadeFarN = ( vec4( normal, 0.0 ) * viewMatrix ).xyz;
  float arcadeFar = step( 0.0, arcadeFarN.x*${a(i.out[0])}+arcadeFarN.z*${a(i.out[1])} )*smoothstep( ${a(r.far[0])}, ${a(r.far[1])}, fwidth( vMapUv.x ) );
  float farY = vMapUv.y*${a(r.height)};
  // w13 roof B: how much of the texel is the recess (1) rather than the stone (0)
  float farVoid = 1.0-smoothstep( ${a(r.voidLuma)}, ${a(r.stoneLuma)}, dot( diffuseColor.rgb, vec3( 0.2126, 0.7152, 0.0722 ) ) );
  vec3 farLifted = farY > ${a(r.sill)} && farY < ${a(r.deep)} ? max( diffuseColor.rgb, vec3( ${r.stone.map(e=>a(e*r.recess)).join(`, `)} ) )
    : diffuseColor.rgb*( farY >= ${a(r.deep)} && farY < ${a(r.top)} ? mix( 1.0, ${a(r.head)}, farVoid*( 1.0-smoothstep( ${a(r.headFade[0])}, ${a(r.headFade[1])}, fwidth( vMapUv.x ) ) ) ) : 1.0 );
  farLifted *= mix( ${r.courses.map(([e,t])=>`( farY > ${a(e)} && farY < ${a(t)} ? ${a(r.course)} : 1.0 )`).join(`*`)}, 1.0, farVoid );
  diffuseColor.rgb = mix( diffuseColor.rgb, farLifted, arcadeFar );
}
#endif
// waverley-arcade-far-end`)},e.customProgramCacheKey=()=>n+`-waverley-arcade-far`}var Xs={half:.3,profile:[[0,5.75],[.22,5.9],[.4,6.15],[.4,6.45]]},Zs={top:7.95,stone:[.766,.636,.436],night:.38};function Qs(){let e=Zs,t=e=>e.toFixed(4);return`// waverley-roof-w38-pier-night-begin
#ifdef USE_COLOR
diffuseColor.rgb *= mix(1.0,${t(e.night)},uW22ValleyLevel*step(abs(vColor.r-${t(e.stone[0])}),0.001)*step(abs(vColor.g-${t(e.stone[1])}),0.001)*step(abs(vColor.b-${t(e.stone[2])}),0.001));
#endif
// waverley-roof-w38-pier-night-end`}var $s=(e,t)=>e.replace(`// waverley-arcade-inner-end`,()=>`// waverley-arcade-inner-end\n${t}`),ec={bay:3,across:3.111,height:8.4,half:1.05,spring:6.3,ring:1.3,ringTone:1.22,top:7.58,plinth:[1.5,1.7],pilaster:.5,base:.45,capital:[6.04,6.3],course:.28,block:.42,vary:.3,tone:.12,joint:.016,stone:[.49,.43,.315],tan:[1.1,.97,.78],recess:.8,plinthTone:.76},tc={grey:.6,tint:[1.02,1,.96],tone:.9,streak:.3,period:.8,drip:.15,coping:.12},nc=(()=>{let[e,t]=Us.ends,n=Math.hypot(t[0]-e[0],t[1]-e[1]);return[(t[0]-e[0])/n,(t[1]-e[1])/n]})();function rc(){let e=tc,t=ta,n=e=>e.toFixed(4),r=nc;return`// waverley-arcade-w38-begin
#ifdef USE_MAP
{
  vec3 w38N = ( vec4( normal, 0.0 ) * viewMatrix ).xyz;
  vec3 w38W = cameraPosition+transpose( mat3( viewMatrix ) )*( -vViewPosition );
  float w38Top = step( 0.5, w38N.y );
  float w38Out = max( step( 0.001, w38N.x*${n(t.out[0])}+w38N.z*${n(t.out[1])} ), w38Top );
  float w38A = dot( w38W.xz, vec2( ${n(r[0])}, ${n(r[1])} ) );
  float w38Fa = max( fwidth( w38A ), 1e-4 );
  float w38S = 0.55*mix( w35Noise( vec2( w38A/${n(e.period)}, 3.0 ) ), 0.5, smoothstep( 0.15, 0.35, w38Fa/${n(e.period)} ) )+0.45*w35Noise( vec2( w38A/2.3, 11.0 ) );
  float w38Streak = smoothstep( 0.42, 0.78, w38S )*mix( 0.35, 1.0, smoothstep( 1.5, 7.6, w38W.y ) )*( 1.0-w38Top );
  float w38T = 1.0-${n(e.streak)}*w38Streak;
  w38T *= 1.0-${n(e.drip)}*( 1.0-w38Top )*smoothstep( 6.6, 7.4, w38W.y )*( 1.0-step( 7.6, w38W.y ) );
  w38T *= mix( 1.0, ${n(1-e.coping)}+${n(e.coping)}*w35Noise( vec2( w38A/3.5, 5.0 ) ), w38Top );
  float w38Grey = dot( diffuseColor.rgb, vec3( 0.2126, 0.7152, 0.0722 ) );
  vec3 w38C = mix( diffuseColor.rgb, vec3( w38Grey )*vec3( ${e.tint.map(n).join(`, `)} ), ${n(e.grey)} );
  diffuseColor.rgb = mix( diffuseColor.rgb, w38C, w38Out );
  w38WallK = mix( 1.0, ${n(e.tone)}*w38T, w38Out ); // the tone on the displayed colour (w38WallToneChunk)
}
#endif
// waverley-arcade-w38-end`}function ic(){return`// waverley-arcade-w38-tone-begin
gl_FragColor.rgb *= w38WallK;
// waverley-arcade-w38-tone-end`}function ac(e){let t=e.onBeforeCompile,n=e.customProgramCacheKey(),r=ec,i=ta,a=e=>e.toFixed(4);e.onBeforeCompile=(n,o)=>{t.call(e,n,o),n.fragmentShader=$s(n.fragmentShader.replace(`#include <colorspace_fragment>`,`#include <colorspace_fragment>
${ic()}`).replace(`#include <common>`,`#include <common>
float w38WallK = 1.0; // wave 38 (WAVERLEY_W38_WALL): the wall's tone on the displayed colour
float w35Hash( vec2 p ) { return fract( sin( dot( p, vec2( 12.9898, 78.233 ) ) )*43758.5453 ); }
float w35Noise( vec2 p ) {
  vec2 i = floor( p );
  vec2 t = fract( p );
  t = t*t*( 3.0-2.0*t );
  return mix( mix( w35Hash( i ), w35Hash( i+vec2( 1.0, 0.0 ) ), t.x ), mix( w35Hash( i+vec2( 0.0, 1.0 ) ), w35Hash( i+vec2( 1.0, 1.0 ) ), t.x ), t.y );
}`),`// waverley-arcade-w35-begin
#ifdef USE_MAP
{
  vec3 w35N = ( vec4( normal, 0.0 ) * viewMatrix ).xyz;
  float w35U = vMapUv.x*${a(r.bay)};
  float w35Y = vMapUv.y*${a(r.height)};
  vec3 w35World = cameraPosition+transpose( mat3( viewMatrix ) )*( -vViewPosition );
  float w35X = ( fract( w35World.x/${a(r.bay)} )-0.5 )*${a(r.across)};
  float w35R = length( vec2( w35X, w35Y-${a(r.spring)} ) );
  float w35Edge = ${a(r.across/2)}-abs( w35X );
  // the painted cornice stays; the archivolt is a plain pale ring, a shadow line at each edge
  float w35Keep = step( ${a(r.top)}, w35Y );
  float w35In = step( w35N.x*${a(i.out[0])}+w35N.z*${a(i.out[1])}, 0.0 )*( 1.0-w35Keep );
  float w35Fu = max( fwidth( w35U ), 1e-4 );
  float w35Fy = max( fwidth( w35Y ), 1e-4 );
  float w35Fr = max( w35Fu, w35Fy );
  float w35Over = clamp( ( w35Y-${a(r.spring)} )/w35Fy+0.5, 0.0, 1.0 );
  float w35Ring = w35Over*clamp( ( w35R-${a(r.half)} )/w35Fr+0.5, 0.0, 1.0 )*clamp( ( ${a(r.ring)}-w35R )/w35Fr+0.5, 0.0, 1.0 );
  // the ashlar
  float w35Row = floor( w35Y/${a(r.course)} );
  float w35Len = ${a(r.block)}+${a(r.vary)}*w35Hash( vec2( w35Row, 3.0 ) );
  float w35B = w35U/w35Len+w35Hash( vec2( w35Row, 7.0 ) );
  vec2 w35Id = vec2( floor( w35B ), w35Row );
  float w35See = 1.0-smoothstep( 0.3, 0.6, max( w35Fy/${a(r.course)}, w35Fu/w35Len ) );
  float w35H = w35Hash( w35Id );
  float w35T = 1.0+${a(r.tone*2)}*( w35H-0.5 )*w35See;
  vec3 w35Tint = mix( vec3( 1.0 ), vec3( ${r.tan.map(a).join(`, `)} ), 0.55*smoothstep( 0.6, 0.95, w35Hash( w35Id+vec2( 17.0, 5.0 ) ) )*w35See );
  float w35Jy = min( fract( w35Y/${a(r.course)} ), 1.0-fract( w35Y/${a(r.course)} ) )*${a(r.course)};
  float w35Jx = min( fract( w35B ), 1.0-fract( w35B ) )*w35Len;
  float w35J = max( clamp( ( ${a(r.joint/2)}+0.5*w35Fy-w35Jy )/w35Fy, 0.0, min( 1.0, ${a(r.joint)}/w35Fy ) ), clamp( ( ${a(r.joint/2)}+0.5*w35Fu-w35Jx )/w35Fu, 0.0, min( 1.0, ${a(r.joint)}/w35Fu ) ) );
  w35T *= 1.0-0.38*w35J;
  w35T *= 0.86+0.26*w35Noise( vec2( w35U*0.45, w35Y*0.8 ) );
  // the recess, shaded at one jamb and under its head; the pilaster, its base and its capital; the plinth
  float w35Above = clamp( ( w35Y-${a(r.plinth[1])} )/w35Fy+0.5, 0.0, 1.0 );
  float w35Cap = clamp( ( w35Y-${a(r.capital[0])} )/w35Fy+0.5, 0.0, 1.0 )*( 1.0-w35Over );
  float w35Base = 1.0-clamp( ( w35Y-${a(r.plinth[1]+r.base)} )/w35Fy+0.5, 0.0, 1.0 );
  float w35Jd = mix( ${a(r.half)}-abs( w35X ), ${a(r.half)}-w35R, step( ${a(r.spring)}, w35Y ) );
  float w35Rec = clamp( w35Jd/mix( w35Fu, w35Fr, w35Over )+0.5, 0.0, 1.0 )*w35Above;
  float w35Jamb = 1.0-smoothstep( 0.0, 0.2, mix( w35X+${a(r.half)}, ${a(r.half)}-w35R, step( ${a(r.spring)}, w35Y ) ) );
  w35T *= mix( 1.0, ${a(r.recess)}*( 1.0-0.4*w35Jamb ), w35Rec );
  float w35Shaft = clamp( ( ${a(r.pilaster/2)}-w35Edge )/w35Fu+0.5, 0.0, 1.0 );
  float w35Wide = clamp( ( ${a(r.pilaster/2+.08)}-w35Edge )/w35Fu+0.5, 0.0, 1.0 );
  // the impost's width: jamb to jamb, a hair into the recess
  float w35Imp = clamp( ( ${a(r.across/2-r.half+.04)}-w35Edge )/w35Fu+0.5, 0.0, 1.0 );
  float w35Pil = mix( w35Shaft, w35Wide, w35Base )*w35Above;
  // the wall beside a pilaster takes its shadow on the side away from the light, clear of the arch over the springing
  float w35Shadow = ( 1.0-w35Pil )*w35Above*( 1.0-w35Over )*step( w35X, 0.0 )*( 1.0-smoothstep( 0.0, 0.16, w35Edge-${a(r.pilaster/2)} ) );
  w35T *= mix( 1.0, 1.18, w35Pil )*( 1.0-0.42*w35Shadow );
  // the impost: one pale block over recess and pier alike, its shadow under it
  w35T = mix( w35T, 1.26, w35Cap*w35Imp );
  w35T *= 1.0-0.4*w35Imp*( 1.0-w35Cap )*( 1.0-w35Over )*( 1.0-smoothstep( 0.0, 0.1, ${a(r.capital[0])}-w35Y ) );
  w35T = mix( w35T, ${a(r.ringTone)}*( 1.0-0.3*smoothstep( ${a((r.ring+r.half)/2)}, ${a(r.ring)}, w35R ) ), w35Ring );
  w35Tint = mix( w35Tint, vec3( 1.0 ), max( w35Ring, w35Cap*w35Imp ) );
  float w35Up = clamp( ( w35Y-${a(r.plinth[0])} )/w35Fy+0.5, 0.0, 1.0 );
  w35T *= mix( 1.0, 1.2, w35Up*( 1.0-w35Above ) );
  w35T *= 1.0-0.4*( 1.0-w35Up )*( 1.0-smoothstep( 0.0, 0.12, ${a(r.plinth[0])}-w35Y ) );
  w35T *= mix( ${a(r.plinthTone)}, 1.0, w35Up );
  diffuseColor.rgb = mix( diffuseColor.rgb, vec3( ${r.stone.map(a).join(`, `)} )*w35Tint*w35T, w35In );
}
#endif
// waverley-arcade-w35-end
${rc()}`)},e.customProgramCacheKey=()=>n+`-waverley-arcade-w35`}function oc(e,t,n=[]){let r=Us,i=Gs,a=new we,o=new we({colored:!0}),s=new we({colored:!0}),c=new we({colored:!0}),l=Ro(e),u=Ws(e);if(!u.length)return{wall:a,rail:o,relief:s,corbels:c};let d=(e,[t,n])=>{let r=n[0]-t[0],i=n[1]-t[1],a=r*r+i*i,o=a?Math.max(0,Math.min(1,((e[0]-t[0])*r+(e[1]-t[1])*i)/a)):0;return Math.hypot(e[0]-t[0]-o*r,e[1]-t[1]-o*i)},f=e=>t.every(t=>d(e,t)>=r.envelope),p=0;for(let e=0;e+1<u.length;e++){let t=u[e],d=u[e+1],m=Math.hypot(d[0]-t[0],d[1]-t[1]);if(m<1e-6)continue;let h=[(d[0]-t[0])/m,(d[1]-t[1])/m],g=[h[1],-h[0]],_=[t[0]+h[0]*.5,t[1]+h[1]*.5];Bo([_[0]+g[0]*.05,_[1]+g[1]*.05],l)&&(g=[-g[0],-g[1]]);let v=(e,n)=>[t[0]+h[0]*e+g[0]*n,t[1]+h[1]*e+g[1]*n],y=r.out-r.thick/2,b=r.out+r.thick/2,x=e=>n.some(t=>[0,y,b].some(n=>Bo(v(e,n),Ro(t)))),S=0;for(;S<=m&&x(S);)S+=.25;S>0&&(S+=.5);let C=m;for(let e=S;e<=m;e+=.25)if(x(e)){C=Math.max(S,e-.5);break}if(C-S<1){p+=m;continue}let w=Math.max(1,Math.ceil(C-S)),T=e=>S+(C-S)*e/w,E=[];for(let e=0;e<w;e++){let t=T(e),n=T(e+1);E.push([t,n].every(e=>[y,b].every(t=>f(v(e,t))))?0:r.hungFoot)}for(let e=0;e<w;){let t=e;for(;t+1<w&&E[t+1]===E[e];)t++;let n=T(e),o=T(t+1),l=E[e],u=p+n,d=p+o;for(let[e,t]of[[b,1],[y,-1]]){let i=v(n,e),s=v(o,e),c=[[i[0],l,i[1]],[s[0],l,s[1]],[s[0],r.top,s[1]],[i[0],r.top,i[1]]],f=[[u,l],[d,l],[d,r.top],[u,r.top]];a.poly(c,f,{facing:[g[0]*t,0,g[1]*t]})}{let e=b,t=(t,n,r)=>{let i=v(t,e+n);return[i[0],r,i[1]]},r=[g[0],0,g[1]],a=(e,n,i,a,o,c)=>{if(!(i<l-1e-9||n-e<.001)){s.poly([t(e,o,i),t(n,o,i),t(n,o,a),t(e,o,a)],void 0,{facing:r,color:c}),s.poly([t(e,0,a),t(n,0,a),t(n,o,a),t(e,o,a)],void 0,{facing:[0,1,0],color:c}),s.poly([t(e,0,i),t(n,0,i),t(n,o,i),t(e,o,i)],void 0,{facing:[0,-1,0],color:c});for(let[r,l]of[[e,-1],[n,1]])s.poly([t(r,0,i),t(r,o,i),t(r,o,a),t(r,0,a)],void 0,{facing:[h[0]*l,0,h[1]*l],color:c})}};for(let[[e,t],r]of[[i.sill,i.sillOut],[i.cornice,i.corniceOut]])a(n,o,e,t,r,i.course);for(let t=Math.ceil((u-i.springWidth/2)/i.bay);t*i.bay<=d+i.springWidth/2;t++){let r=t*i.bay-p,s=(e,t)=>[Math.max(n,e),Math.min(o,t)],c=Math.min(1,Math.max(0,(v(r,e)[0]-i.near[0])/(i.near[1]-i.near[0])));if(c>=.1){let[e,t]=s(r-i.pilaster/2,r+i.pilaster/2);a(e,t,Math.max(l,i.sill[1]),i.cornice[0],i.pier*c,i.stone)}{let[e,t]=s(r-i.springWidth/2,r+i.springWidth/2);a(e,t,i.spring[0],i.spring[1],i.springOut*Math.max(c,i.farSpring),i.course)}}}{let e=Xs,t=K,r=v(n,y)[0],i=v(o,y)[0];for(let a=Math.ceil((Math.min(r,i)+e.half-t.phase)/t.pitch);t.phase+a*t.pitch<Math.max(r,i)-e.half;a++){let s=n+(o-n)*(t.phase+a*t.pitch-r)/(i-r),u=(e,t,n)=>{let r=v(s+e,y-t);return[r[0],n,r[1]]},d=e.half,f=e.profile[e.profile.length-1][0],p=l===0?[...e.profile,[f,Zs.top]]:[[0,l],[f,l],[f,Zs.top]],m=p[p.length-1],_=[...Zs.stone];for(let e=1;e<p.length;e++){let[t,n]=p[e-1],[r,i]=p[e],a=i-n,o=t-r;c.poly([u(-d,t,n),u(d,t,n),u(d,r,i),u(-d,r,i)],void 0,{facing:[-g[0]*a,o,-g[1]*a],color:_})}for(let e of[-d,d])c.poly([...p.map(([t,n])=>u(e,t,n)),u(e,0,m[1])],void 0,{facing:[h[0]*Math.sign(e),0,h[1]*Math.sign(e)],color:_})}}if(l>0){let e=[v(n,y),v(o,y),v(o,b),v(n,b)];a.poly(e.map(e=>[e[0],l,e[1]]),e.map(e=>[e[0],e[1]]),{facing:[0,-1,0]})}e=t+1}{let e=[v(S,0),v(C,0),v(C,b),v(S,b)];a.poly(e.map(e=>[e[0],r.top,e[1]]),e.map((e,t)=>[p+(t===1||t===2?C:S),r.top-.05]),{facing:[0,1,0]});let t=[v(S,0),v(C,0),v(C,y),v(S,y)];a.poly(t.map(e=>[e[0],r.top,e[1]]),t.map((e,t)=>[p+(t===1||t===2?C:S),r.top-.05]),{facing:[0,-1,0]})}let D=v(S,r.out),ee=v(C,r.out),O=[g[0],0,g[1]];for(let e of[r.top+r.rail,r.top+r.rail/2])o.poly([[D[0],e-r.bar,D[1]],[ee[0],e-r.bar,ee[1]],[ee[0],e,ee[1]],[D[0],e,D[1]]],void 0,{facing:O,color:r.railTone});let k=Math.max(1,Math.round((C-S)/r.post));for(let e=0;e<=k;e++){let t=v(S+(C-S)*e/k,r.out),n=r.bar/2;o.poly([[t[0]-h[0]*n,r.top,t[1]-h[1]*n],[t[0]+h[0]*n,r.top,t[1]+h[1]*n],[t[0]+h[0]*n,r.top+r.rail,t[1]+h[1]*n],[t[0]-h[0]*n,r.top+r.rail,t[1]-h[1]*n]],void 0,{facing:O,color:r.railTone})}p+=m}return{wall:a,rail:o,relief:s,corbels:c}}var sc={vary:[.72,.98],glare:[.93,.99],far:[70,115],farTone:.72,west:[.15,.4]};function cc(){let e=sc,t=K,n=e=>e.toFixed(4);return`// waverley-roof-w39-glass-begin
#ifdef USE_MAP
{
  vec2 w39Plan = vMapUv*vec2(${Xi.cassettes.tile.map(e=>e.toFixed(3)).join(`,`)});
  float w39Slope = floor((w39Plan.x-${n(t.phase)})/${n(t.pitch/2)});
  float w39H = fract(sin(w39Slope*12.9898+4.1)*43758.5453);
  float w39K = mix(${n(e.vary[0])},${n(e.vary[1])},w39H);
  w39K *= 1.0-${n(1-e.farTone)}*smoothstep(${n(e.far[0])},${n(e.far[1])},length(vViewPosition));
  float w39L = dot(gl_FragColor.rgb,vec3(0.2126,0.7152,0.0722));
  w39K = mix(w39K,1.0,smoothstep(${n(e.glare[0])},${n(e.glare[1])},w39L));
  // pass 3: only where the eye looks west along the roof (world x falling), where the glass takes the bright western sky
  vec3 w39Dir = normalize((vec4(-vViewPosition,0.0)*viewMatrix).xyz);
  w39K = mix(1.0,w39K,smoothstep(${n(e.west[0])},${n(e.west[1])},-w39Dir.x));
  gl_FragColor.rgb *= mix(1.0,w39K,WAVERLEY_SHEEN_DAY);
}
#endif
// waverley-roof-w39-glass-end`}var lc={far:[70,115],lift:1.15,cap:.88};function uc(){let e=lc,t=e=>e.toFixed(4);return`// waverley-gable-w39-begin
{
  float w39G = gableOut*smoothstep(${t(e.far[0])},${t(e.far[1])},length(vViewPosition))*( WAVERLEY_GABLE_SKY_DAY );
  gl_FragColor.rgb = mix(gl_FragColor.rgb,min(gl_FragColor.rgb*${t(e.lift)},max(gl_FragColor.rgb,vec3(${t(e.cap)}))),w39G);
}
// waverley-gable-w39-end`}var dc={cap:.27,tone:.12};function fc(){let e=dc,t=K,n=e=>e.toFixed(4);return`// waverley-roof-w39-ridge-begin
#ifndef WAVERLEY_W39_STRIP_DAY
#define WAVERLEY_W39_STRIP_DAY 1.0
#endif
#ifdef USE_COLOR
{
  float w39Cap = min(${[vo.ridge[0]].map(e=>`step(abs(vColor.r-${n(e)}),0.004)`).join(`+`)},1.0);
  float w39D = abs(fract((vRoofGrateX-${n(t.phase)})/${n(t.pitch)})*${n(t.pitch)}-${n(t.pitch/2)});
  float w39P = max(fwidth(vRoofGrateX),1e-4);
  w39Cap *= 1.0-smoothstep(${n(e.cap)}-0.5*w39P,${n(e.cap)}+0.5*w39P,w39D);
  // pass 2 (w39 roof p1 score: in wv-calton-hill-d2, looking east, the caps went grey where R-wv3-d2 shows them bright silver): only
  // where the eye looks west along the roof, as the glass (WAVERLEY_W39_GLASS.west)
  w39Cap *= smoothstep(${n(sc.west[0])},${n(sc.west[1])},-normalize((vec4(-vViewPosition,0.0)*viewMatrix).xyz).x);
  diffuseColor.rgb = mix(diffuseColor.rgb,vec3(${n(e.tone)}),w39Cap*( WAVERLEY_W39_STRIP_DAY ));
}
#endif
// waverley-roof-w39-ridge-end`}var pc={levels:[.6,1.2,2.4],px:[4,7],width:.06,minPx:1,bar:.12};function mc(){let e=pc,t=e=>e.toFixed(4),n=(n,r)=>`  float w39U${n} = vStationLampWorld.z/${t(r)};
  float w39F${n} = max(fwidth(w39U${n}),1e-5);
  float w39W${n} = min(0.45,max(${t(e.width/r)},${t(e.minPx)}*w39F${n}));
  float w39In${n} = 1.0-smoothstep(${t(1/e.px[1])},${t(1/e.px[0])},w39F${n});
  float w39A${n} = w39U${n}-0.5*w39F${n};
  float w39B${n} = w39U${n}+0.5*w39F${n};
  float w39C${n} = clamp(((floor(w39B${n})*w39W${n}+min(fract(w39B${n}),w39W${n}))-(floor(w39A${n})*w39W${n}+min(fract(w39A${n}),w39W${n})))/w39F${n},0.0,1.0);
  float w39K${n} = (1.0-${t(1-e.bar)}*w39C${n})/(1.0-${t(1-e.bar)}*w39W${n});`;return`// waverley-roof-w39-night-bars-begin (wave 39, WAVERLEY_W39_NIGHT_BARS)
if (abs(vStationLampNormal.x) > 0.10 && uStationLampSnow < 1.0) {
${e.levels.map((e,t)=>n(t,e)).join(`
`)}
  float w39S0 = w39In0;
  float w39S1 = w39In1*(1.0-w39In0);
  float w39S2 = w39In2*(1.0-w39In1);
  float w39Rule = mix(1.0,w39K0,w39S0)*mix(1.0,w39K1,w39S1)*mix(1.0,w39K2,w39S2);
  w39Rule = mix(1.0,w39Rule,uStationLampLevel);
  totalEmissiveRadiance *= w39Rule;
  diffuseColor.rgb *= w39Rule; // the lights are summed after this block: the albedo carries the ruling to them
}
// waverley-roof-w39-night-bars-end`}var hc=(e,t,n=1)=>[e[0]+t[0]*n,e[1]+t[1]*n,e[2]+t[2]*n],gc=e=>[-e[0],-e[1],-e[2]],_c=e=>{let t=Math.hypot(...e)||1;return[e[0]/t,e[1]/t,e[2]/t]},vc=(e,t)=>[e[1]*t[2]-e[2]*t[1],e[2]*t[0]-e[0]*t[2],e[0]*t[1]-e[1]*t[0]];function yc(e,t,n,r,i,a,o){let s=(e,o,s)=>hc(hc(hc(t,n,e*a[0]),r,o*a[1]),i,s*a[2]),c=[[n,[s(1,-1,-1),s(1,1,-1),s(1,1,1),s(1,-1,1)]],[gc(n),[s(-1,-1,-1),s(-1,-1,1),s(-1,1,1),s(-1,1,-1)]],[r,[s(-1,1,-1),s(-1,1,1),s(1,1,1),s(1,1,-1)]],[gc(r),[s(-1,-1,-1),s(1,-1,-1),s(1,-1,1),s(-1,-1,1)]],[i,[s(-1,-1,1),s(1,-1,1),s(1,1,1),s(-1,1,1)]],[gc(i),[s(-1,-1,-1),s(-1,1,-1),s(1,1,-1),s(1,-1,-1)]]];for(let[t,n]of c)e.poly(n,[[0,0],[1,0],[1,1],[0,1]],{normal:t,color:o})}function bc(e,t,n,r,i,a,o,s=0){let c=n[0]-t[0],l=n[1]-t[1],u=Math.hypot(c,l);if(u<1e-6||i<=r)return;let d=[c/u,0,l/u],f=[-l/u,0,c/u];yc(e,[(t[0]+n[0])/2,(r+i)/2,(t[1]+n[1])/2],d,[0,1,0],f,[u/2+s,(i-r)/2,a],o)}function xc(e,t,n,r,i,a,o,s,c=Math.PI/o,l=!0){Sc(e,t,n,[[r,i],[r,a],...l?[[0,a]]:[]],o,s,c)}function Sc(e,t,n,r,i,a,o=0){for(let s=0;s+1<r.length;s++){let[c,l]=r[s],[u,d]=r[s+1];for(let r=0;r<i;r++){let s=o+r*2*Math.PI/i,f=o+(r+1)*2*Math.PI/i,p=(s+f)/2,m=(e,r,i)=>[t+e*Math.cos(r),i,n+e*Math.sin(r)],h=u-c,g=d-l,_=Math.hypot(h,g)||1,v=_c([Math.cos(p)*g/_,-h/_,Math.sin(p)*g/_]),y=u<1e-6?[m(c,s,l),m(c,f,l),m(0,0,d)]:c<1e-6?[m(0,0,l),m(u,f,d),m(u,s,d)]:[m(c,s,l),m(c,f,l),m(u,f,d),m(u,s,d)];e.poly(y,void 0,{normal:v,color:a})}}}function Cc(e,t,n,r,i,a,o,c){let l=(e,t)=>[n[0]+r[0]*e[0]-i[0]*t,e[1],n[2]+r[2]*e[0]-i[2]*t],u=w.triangulateShape(t.map(e=>new s(e[0],e[1])),[]);for(let n of u)e.poly(n.map(e=>l(t[e],0)),void 0,{normal:i,color:o}),e.poly(n.map(e=>l(t[e],a)),void 0,{normal:gc(i),color:o});let d=t.reduce((e,n,r)=>{let i=t[(r+1)%t.length];return e+n[0]*i[1]-i[0]*n[1]},0);for(let n=0;n<t.length;n++){let i=t[n],s=t[(n+1)%t.length],u=s[0]-i[0],f=s[1]-i[1],p=Math.hypot(u,f);if(p<1e-6)continue;let m=d>0?1:-1,h=m*f/p,g=-m*u/p,_=c??_c([r[0]*h,g,r[2]*h]);e.poly([l(i,0),l(s,0),l(s,a),l(i,a)],void 0,{normal:_,color:o})}}var wc=e=>e.reduce((t,n,r)=>{let i=e[(r+1)%e.length];return t+n[0]*i[1]-i[0]*n[1]},0)/2,Tc=e=>wc(e)>=0?[...e]:[...e].reverse();function Ec(e,t){let n=(e,t,n)=>{let r=n[0]-t[0],i=n[1]-t[1],a=r*r+i*i,o=a?Math.max(0,Math.min(1,((e[0]-t[0])*r+(e[1]-t[1])*i)/a)):0;return Math.hypot(e[0]-t[0]-o*r,e[1]-t[1]-o*i)},r=e=>{if(e.length<3)return e;let i=0,a=0;for(let t=1;t<e.length-1;t++){let r=n(e[t],e[0],e[e.length-1]);r>i&&(i=r,a=t)}return i<=t?[e[0],e[e.length-1]]:[...r(e.slice(0,a+1)).slice(0,-1),...r(e.slice(a))]},i=1;for(let t=1;t<e.length;t++)Math.hypot(e[t][0]-e[0][0],e[t][1]-e[0][1])>Math.hypot(e[i][0]-e[0][0],e[i][1]-e[0][1])&&(i=t);return[...r(e.slice(0,i+1)).slice(0,-1),...r([...e.slice(i),e[0]]).slice(0,-1)]}function Dc(e,t){return e.map((n,r)=>{let i=e[(r+e.length-1)%e.length],a=e[(r+1)%e.length],o=_c([-(n[1]-i[1]),0,n[0]-i[0]]),s=_c([-(a[1]-n[1]),0,a[0]-n[0]]),c=_c([o[0]+s[0],0,o[2]+s[2]]),l=Math.max(.4,c[0]*o[0]+c[2]*o[2]);return[n[0]+c[0]*t/l,n[1]+c[2]*t/l]})}var Oc={earth:.7,mottle:[.86,1.14],mottleCell:1.4,rut:{at:.42,width:.16,dark:.8},damp:{from:.55,dark:.74},breakAmp:.3,edge:[.18,.82],taper:[-9.4,-7],tail:[.88,-8,-6.2]},kc=.18,q=e=>e.toFixed(4);function Ac(){let e=Oc;return`// waverley-w44-path-begin (WAVERLEY_W44_PATH)
float w44Taper( float x ) { return smoothstep( ${q(e.taper[0])}, ${q(e.taper[1])}, x ); }
float w44Half( float h, float x ) { float t = w44Taper( x ); return h * t - ${q(kc)} * ( 1.0 - t ); }
vec3 w44Earth( vec2 q, vec3 e, float s ) {
 e *= mix( ${q(e.tail[0])}, 1.0, smoothstep( ${q(e.tail[1])}, ${q(e.tail[2])}, q.x ) ); // pass 2: the tail
 e *= ${q(e.earth)} * mix( ${q(e.mottle[0])}, ${q(e.mottle[1])}, tuftNoise( q / ${q(e.mottleCell)} + 4.4 ) );
 e *= 1.0 - ${q(1-e.rut.dark)} * ( 1.0 - smoothstep( ${q(e.rut.width*.4)}, ${q(e.rut.width)}, abs( s - ${q(e.rut.at)} ) ) );
 return e * mix( 1.0, ${q(e.damp.dark)}, smoothstep( ${q(e.damp.from)}, 1.0, s ) );
}
// waverley-w44-path-end
`}var jc={dir:[-.6,.8],facing:.55,shade:.39};function Mc(e,t){let n=jc,r=e.normals,i=e.colors;for(let e=t;e<i.length;e+=3)if(r[e]*n.dir[0]+r[e+2]*n.dir[1]>n.facing)for(let t=0;t<3;t++)i[e+t]*=n.shade}var Nc={cell:[1.7,18],tone:[.68,1.46],edge:[.34,.66],warp:1.6,warpCell:9,wide:2.6,mix:.4};function Pc(e){let t=Nc;return`// waverley-w44-crag (WAVERLEY_W44_CRAG)
float w44CragColumns( vec3 p ) {
 float x = p.x / ${q(t.cell[0])} + ${q(t.warp)} * ${e}( vec3( p.x / ${q(t.warpCell)}, p.y / ${q(t.cell[1])}, p.z / ${q(t.cell[1])} ) + 1.1 );
 float n = ${q(1-t.mix)} * ${e}( vec3( x, p.y / ${q(t.cell[1])}, p.z / ${q(t.cell[1])} ) + 3.7 ) + ${q(t.mix)} * ${e}( vec3( x / ${q(t.wide)}, p.y / ${q(t.cell[1]*.7)}, p.z / ${q(t.cell[1])} ) + 8.2 );
 return mix( ${q(t.tone[0])}, ${q(t.tone[1])}, smoothstep( ${q(t.edge[0])}, ${q(t.edge[1])}, n ) );
}
`}var Fc={sat:[.82,1],warm:.3,warmBy:1.12,limeG:1.06,limeB:.8,cool:.18,coolBy:1.1,redCap:.97,value:[.98,1.3],green:[.84,.42],floor:.055,size:[.72,1],seed:[441,442,443,444]};function Ic(e,t,n){let r=Fc,i=Math.min(1,Math.max(0,n));if(i<=0)return;let a={r:e.r,g:e.g,b:e.b},o=.2126*e.r+.7152*e.g+.0722*e.b,s=r.sat[0]+(r.sat[1]-r.sat[0])*t[0],c=o+(e.r-o)*s,l=o+(e.g-o)*s,u=o+(e.b-o)*s;t[1]<r.warm?(l*=r.limeG,u*=r.limeB,c=Math.min(c*r.warmBy,Math.max(c,l*r.redCap))):t[1]>1-r.cool&&(u*=r.coolBy);let d=r.value[0]+(r.value[1]-r.value[0])*t[2];c*=d,l*=d,u*=d;let f=.2126*c+.7152*l+.0722*u;c=Math.min(c,l*r.green[0]),u=Math.min(u,l*r.green[1]);let p=.2126*c+.7152*l+.0722*u,m=Math.max(f,r.floor)/Math.max(p,1e-9);c*=m,l*=m,u*=m,e.r=a.r+(c-a.r)*i,e.g=a.g+(l-a.g)*i,e.b=a.b+(u-a.b)*i}function Lc(e,t,n){let r=Fc,i=1-(1-(r.size[0]+(r.size[1]-r.size[0])*t))*Math.min(1,Math.max(0,n));return[e[0]*i,e[1]*i]}var Rc={shade:[.38,.6],lit:[.14,1.12],warm:1.06,redCap:.97,aspect:[.72,1.5],flat:.7,seed:[431,432]};function zc(e,t,n){let r=Rc,i=t<r.shade[0]?r.shade[1]:t>1-r.lit[0]?r.lit[1]:1,a=Math.min(1,Math.max(0,n)),o=1+(i-1)*a,s=t>1-r.lit[0]?1+(r.warm-1)*a:1;e.g*=o,e.b*=o,e.r=s>1?Math.min(e.r*o*s,Math.max(e.r*o,e.g*r.redCap)):e.r*o}function Bc(e,t){let n=Rc,r=1+(n.aspect[0]+(n.aspect[1]-n.aspect[0])*e-1)*Math.min(1,Math.max(0,t));return r>=1?[Math.sqrt(r),r**+-n.flat]:[r,1]}var Vc={zone:4,along:3,shade:[.72,1.28],desat:.3,path:{a:.45,b:.0885,c:.35,d:.5,half:.5,soft:.18,wander:[[.35,1.3,.7],[.2,3.1,2]],breakAmp:.7,breakCell:.25,breakCoarse:.5,breakCoarseCell:.9,short:.5,dry:.9,tone:[.36,.3,.19],verge:{reach:2.6,lift:1.3,grey:.1,warm:[1.12,1.04,.86],share:.75,short:0}}},Hc={night:.55},Uc=`
#define W43_PATH_NIGHT`,J=e=>e.toFixed(4),Wc=Oc;function Gc(e){let t=Vc,n=t.path,r=n.verge,[i,a]=e,o=`w44Half( ${J(n.half)} * ( 1.0 ${n.wander.map(([e,t,n])=>`+ ${J(e)} * sin( ${J(t)} * q.x + ${J(n)} )`).join(` `)} ), q.x )`,s=`abs( q.y - ( ${J(n.a)} + ${J(n.b)} * q.x + ${J(n.c)} * sin( ${J(n.d)} * q.x ) ) )`;return`${Ac()}// waverley-w43-turf-begin (WAVERLEY_W43_TURF)
float w44PathS( vec2 q ) { return ${s} / max( ${o}, 1e-3 ); }
float w43Band( float d, float h ) { return 1.0 - smoothstep( h - ${J(n.soft)}, h + ${J(n.soft)}, d ); }
float w43Path( vec2 q ) { return w43Band( ${s}, ${o} ); }
float w43Verge( vec2 q ) { return w43Band( ${s}, ${J(r.reach)} * ${o} ); }
float w43Edge( vec2 q, float p ) { return smoothstep( ${J(Wc.edge[0])}, ${J(Wc.edge[1])}, p + ${J(Wc.breakAmp)} * ( tuftNoise( q / ${J(n.breakCell)} + 5.1 ) - 0.5 ) + ${J(n.breakCoarse)} * ( tuftNoise( q / ${J(n.breakCoarseCell)} + 2.2 ) - 0.5 ) ); }
float w43Worn( vec2 q ) { return max( ${J(1-n.short)} * w43Edge( q, w43Path( q ) ), ${J(r.short)} * w43Verge( q ) ); }
vec3 w43Turf( vec2 q, vec3 c, float p, float v ) {
 vec2 s = vec2( ${J(-a)} * q.x + ${J(i)} * q.y, ( ${J(i)} * q.x + ${J(a)} * q.y ) / ${J(t.along)} ) / ${J(t.zone)};
 float z = smoothstep( 0.3, 0.7, 0.65 * tuftNoise( s + 2.7 ) + 0.35 * tuftNoise( s * 2.1 + 8.3 ) );
 float k = mix( ${J(t.shade[0])}, ${J(t.shade[1])}, z );
 float l = dot( c, vec3( 0.2126, 0.7152, 0.0722 ) );
 c = mix( c, vec3( l ), ${J(t.desat)} * ( 1.0 - z ) ) * k;
 float e = w43Edge( q, p );
 float g = dot( c, vec3( 0.2126, 0.7152, 0.0722 ) );
 c = mix( c, mix( c, vec3( g ), ${J(r.grey)} ) * vec3( ${r.warm.map(J).join(`, `)} ) * ${J(r.lift)}, ${J(r.share)} * v * ( 1.0 - e ) );
 vec3 w43E = vec3( ${n.tone.map(J).join(`, `)} );
#ifdef W43_PATH_NIGHT
 w43E *= ${J(Hc.night/Wc.earth)}; // W44 C6: W44's day earth (WAVERLEY_W44_PATH.earth) undone after dark (own capture c1: the night path 0.86 of the turf, BASE 1.41)
#endif
 return mix( c, w44Earth( q, w43E, w44PathS( q ) ) * ( 0.85 + 0.3 * tuftNoise( q / 0.3 + 1.3 ) ), ${J(n.dry)} * e ); // W44 C6: darker, mottled, rutted, damp margins (WAVERLEY_W44_PATH)
}
// waverley-w43-turf-end
`}var Kc=e=>e.toFixed(3),qc={lamps:[[311.2,22.5,-248.2],[292.7,22.7,-262.9],[264.4,18.2,-268.9],[234.4,13.1,-271.4],[295.1,20.6,-232.9],[336.6,22.1,-242.3],[354,22,-231.4],[280.8,21.7,-215.7]],head:5,r:16,gain:2,face:.1,floor:.25};function Jc(e,t){let n=qc;return`
  // w50-crown-lamps-begin (W50_CROWN_LAMPS)
  float w50Lamp = ${Kc(n.floor)};
${n.lamps.map(([r,i,a],o)=>`  { vec3 w50D${o} = vec3( ${Kc(r)}, ${Kc(i+n.head)}, ${Kc(a)} ) - ${e}; float w50Q${o} = dot( w50D${o}, w50D${o} );
    w50Lamp += ${Kc(n.gain)} * ${Kc(n.r*n.r)} / ( ${Kc(n.r*n.r)} + w50Q${o} ) * ( ${Kc(n.face)} + ${Kc(1-n.face)} * max( 0.0, dot( ${t}, w50D${o} / sqrt( max( w50Q${o}, 1e-4 ) ) ) ) ); }`).join(`
`)}
  // w50-crown-lamps-end`}var Y=e=>e.toFixed(4),Yc={box:[240,720,-560,-85],edge:20,near:[90,140],sky:[.62,.72,1],leaf:.3,turf:.03,up:.3,floor:.02};function Xc(e){let t=Yc,[n,r,i,a]=t.box,o=t.edge;return`
// waverley-w38-calton-night-begin (WAVERLEY_W38_CALTON_NIGHT)
{
  vec3 w38World = cameraPosition - vViewPosition * mat3( viewMatrix );
  float w38Hill = smoothstep( ${Y(n)}, ${Y(n+o)}, w38World.x ) * ( 1.0 - smoothstep( ${Y(r-o)}, ${Y(r)}, w38World.x ) )
    * smoothstep( ${Y(i)}, ${Y(i+o)}, w38World.z ) * ( 1.0 - smoothstep( ${Y(a-o)}, ${Y(a)}, w38World.z ) );
  float w38Near = 1.0 - smoothstep( ${Y(t.near[0])}, ${Y(t.near[1])}, length( vViewPosition ) );
  float w38Up = mix( ${Y(t.up)}, 1.0, clamp( 0.5 + 0.5 * ( normal * mat3( viewMatrix ) ).y, 0.0, 1.0 ) );${e===`leaf`?`${Jc(`w38World`,`normalize( normal * mat3( viewMatrix ) )`)}
  w38Up *= w50Lamp; // W50 C3: the crowns near-black away from the street lamps, lit edges toward them (waverley-lawnnight-w50.ts)`:``}
  totalEmissiveRadiance += uW38CaltonLevel * ${Y(e===`leaf`?t.leaf:t.turf)} * w38Hill * w38Near * w38Up * vec3( ${t.sky.map(Y).join(`, `)} ) * max( diffuseColor.rgb, vec3( ${Y(t.floor)} ) );
}
// waverley-w38-calton-night-end`}function Zc(e,t,n,r,i){for(let[a,o]of[[`waverley-tree-crowns`,`leaf`],[`waverley-ground-cover`,`turf`]]){let s=e.getObjectByName(a)?.material;if(!s?.isMeshLambertMaterial)continue;let c=s.onBeforeCompile,l=s.customProgramCacheKey;s.onBeforeCompile=(e,r)=>{c.call(s,e,r),n()&&(e.uniforms.uW38CaltonLevel=t,e.fragmentShader=e.fragmentShader.replace(`#include <common>`,`#include <common>\nuniform float uW38CaltonLevel;${o===`turf`?Uc:``}`).replace(`#include <emissivemap_fragment>`,`#include <emissivemap_fragment>${Xc(o)}`))},s.customProgramCacheKey=()=>l.call(s)+(n()?`-w38-calton-night`:``),r.push(s),s.needsUpdate=!0,i.push(()=>{s.onBeforeCompile=c,s.customProgramCacheKey=l,s.needsUpdate=!0})}}var Qc={calm:.45,near:[60,110]};function $c(e){let[t,n,r,i]=Yc.box,a=Yc.edge,o=Qc;return`mix( 1.0, ${Y(o.calm)}, smoothstep( ${Y(t)}, ${Y(t+a)}, ${e}.x ) * ( 1.0 - smoothstep( ${Y(n-a)}, ${Y(n)}, ${e}.x ) ) * smoothstep( ${Y(r)}, ${Y(r+a)}, ${e}.z ) * ( 1.0 - smoothstep( ${Y(i-a)}, ${Y(i)}, ${e}.z ) ) * ( 1.0 - smoothstep( ${Y(o.near[0])}, ${Y(o.near[1])}, length( ${e} - cameraPosition ) ) ) )`}var el={box:[296,330,-232,-172],edge:6,cells:[7,2.2,.8],tone:[.7,1.28],sat:.72,dry:[1.12,1,.5],dryMix:.6,gain:.82};function tl(e){let t=e.onBeforeCompile,n=e.customProgramCacheKey(),r=el,[i,a,o,s]=r.box,c=r.edge;return e.onBeforeCompile=(n,l)=>{t.call(e,n,l),n.fragmentShader=n.fragmentShader.replace(`#include <color_fragment>`,`#include <color_fragment>
// waverley-w38-verge-begin (WAVERLEY_W38_VERGE)
#if defined( WAVERLEY_CRISP_LAWN )
{ float vgOn = smoothstep( ${Y(i)}, ${Y(i+c)}, vCrispW.x ) * ( 1.0 - smoothstep( ${Y(a-c)}, ${Y(a)}, vCrispW.x ) ) * smoothstep( ${Y(o)}, ${Y(o+c)}, vCrispW.z ) * ( 1.0 - smoothstep( ${Y(s-c)}, ${Y(s)}, vCrispW.z ) )
   * smoothstep( 0.1, 0.22, crispGreen( diffuseColor.rgb ) );
 if ( vgOn > 0.0 ) {
  float vgA = tuftNoise( vCrispW.xz / ${Y(r.cells[0])} );
  float vgB = tuftNoise( vCrispW.xz / ${Y(r.cells[1])} + 5.3 );
  float vgC = tuftNoise( vCrispW.xz / ${Y(r.cells[2])} + 9.7 );
  float vgL = dot( diffuseColor.rgb, vec3( 0.2126, 0.7152, 0.0722 ) );
  vec3 vgG = mix( vec3( vgL ), diffuseColor.rgb, ${Y(r.sat)} );
  vgG = mix( vgG, vgL * vec3( ${r.dry.map(Y).join(`, `)} ), ${Y(r.dryMix)} * smoothstep( 0.3, 0.75, 0.6 * vgA + 0.4 * vgB ) );
  diffuseColor.rgb = mix( diffuseColor.rgb, ${Y(r.gain)} * vgG * mix( ${Y(r.tone[0])}, ${Y(r.tone[1])}, 0.35 * vgA + 0.35 * vgB + 0.3 * vgC ), vgOn );
 } }
#endif
// waverley-w38-verge-end`)},e.customProgramCacheKey=()=>`${n}+w38-verge`,e}var nl=e=>e.toFixed(4),rl=pe.stone.tile[1],il={lit:2,litK:1.22,shadow:1.6,shade:.58,from:.02,to:.045},al={near:[120,190],draw:3.71,share:[.27,.5],soot:[.64,.8],sootChroma:.55,mid:[.95,1.05],clean:[1.1,1.2],cleanChroma:1.6,warm:[1.035,1,.94]},ol={from:520,to:700,desat:.15,dark:.45},sl=(()=>{let e=il,t=al,n=(e,t,n,r)=>`clamp( ( min( ${r}, ${e} + 0.5 * ${t} ) - max( ${n}, ${e} - 0.5 * ${t} ) ) / ${t}, 0.0, 1.0 )`;return`
#ifdef FABRIC_LOT
// waverley-w39-fabric-begin (WAVERLEY_W39_CORNICE, WAVERLEY_W39_TONE)
 { float w39On = step( 0.001, vFabricAge.y );
  float w39W = max( fwidth( vMapUv.y ), 0.0001 );
  float w39Top = vFabricAge.x / ${nl(rl)} - vMapUv.y;
  float w39Far = smoothstep( ${nl(e.from)}, ${nl(e.to)}, w39W );
  float w39Lb = max( 0.085, ${nl(e.lit)} * w39W );
  float w39Sb = ${nl(e.shadow)} * w39W;
  float w39Lit = ${n(`w39Top`,`w39W`,`0.0`,`w39Lb`)};
  float w39Sh = ${n(`w39Top`,`w39W`,`w39Lb`,`w39Lb + w39Sb`)};
  diffuseColor.rgb *= 1.0 + w39On * w39Far * ( ${nl(e.litK-1)} * w39Lit - ${nl(1-e.shade)} * w39Sh );
  float w39D = fract( fract( vFabricAge.z * 5.13 ) * ${nl(t.draw)} + 0.13 );
  float w39R = fract( w39D * 17.31 );
  float w39G = w39On * smoothstep( ${nl(t.near[0])}, ${nl(t.near[1])}, length( vViewPosition ) );
  float w39Soot = step( w39D, ${nl(t.share[0])} );
  float w39Clean = step( ${nl(t.share[0]+t.share[1])}, w39D );
  float w39K = mix( mix( ${nl(t.mid[0])}, ${nl(t.mid[1])}, w39R ), mix( ${nl(t.soot[0])}, ${nl(t.soot[1])}, w39R ), w39Soot );
  w39K = mix( w39K, mix( ${nl(t.clean[0])}, ${nl(t.clean[1])}, w39R ), w39Clean );
  float w39C = mix( mix( 1.0, ${nl(t.sootChroma)}, w39Soot ), ${nl(t.cleanChroma)}, w39Clean );
  float w39L = dot( diffuseColor.rgb, vec3( 0.2126, 0.7152, 0.0722 ) );
  vec3 w39Col = ( vec3( w39L ) + ( diffuseColor.rgb - vec3( w39L ) ) * w39C ) * mix( vec3( 1.0 ), vec3( ${t.warm.map(nl).join(`, `)} ), w39Clean );
  w39Col *= w39K * w39L / max( dot( w39Col, vec3( 0.2126, 0.7152, 0.0722 ) ), 0.0001 );
  diffuseColor.rgb = mix( diffuseColor.rgb, max( w39Col, vec3( 0.0 ) ), w39G ); }
// waverley-w39-fabric-end
#endif
`})(),cl=(()=>{let e=ol;return`
// waverley-w39-far-crowns-begin (WAVERLEY_W39_FAR_CROWNS)
 { float w39Far = smoothstep( ${nl(e.from)}, ${nl(e.to)}, length( vViewPosition ) );
  float w39L = dot( outgoingLight, vec3( 0.2126, 0.7152, 0.0722 ) );
  outgoingLight = mix( outgoingLight, mix( outgoingLight, vec3( w39L ), ${nl(e.desat)} ) * ${nl(e.dark)}, w39Far ); }
// waverley-w39-far-crowns-end
`})();function ll(e){let t=e.onBeforeCompile,n=e.customProgramCacheKey();return e.onBeforeCompile=(n,r)=>{t.call(e,n,r),n.fragmentShader=n.fragmentShader.replace(`#include <opaque_fragment>`,`${cl}#include <opaque_fragment>`)},e.customProgramCacheKey=()=>`${n}+waverley-w39-far-crowns`,e}var ul=e=>e.toFixed(3),dl={outer:.25,drop:[.12,.32],wide:[.84,1],tall:[.82,1],size:[.86,1]},fl={head:[.95,1.2],drop:.15,core:.8},pl={at:[-602.6,72],from:.2,hang:.55,thin:.8,lift:.5,drop:.25};function ml(e){let t=dl,n=fl,r=pl,[i,a]=pl.at;return e?``:`   // W42 C3: castle-side crowns of their own shape, notched; the tall tree open; the birch hung (waverley-gardens-w42.ts)
   { float w42Seed = leafHashV( floor( leafO ) + 0.5 ), w42Clump = leafHashV( floor( position * 13.0 ) + floor( leafO ) + 3.5 );
    float w42Outer = step( ${ul(t.outer)}, length( position ) ), w42Tree = vLeafCastle * ( 1.0 - leafCone );
    float w42Birch = w42Tree * step( length( leafO.xz - vec2( ${ul(i)}, ${ul(a)} ) ), 0.5 );
    float w42Tall = w42Tree * vLeafTall * leafNearC * step( 2.6, leafS ) * ( 1.0 - w42Birch );
    float w42Crown = w42Tree * ( 1.0 - w42Tall ) * ( 1.0 - w42Birch );
    vec3 w42H = vec3( leafHashV( floor( leafO ) + 1.5 ), leafHashV( floor( leafO ) + 2.5 ), leafHashV( floor( leafO ) + 4.5 ) );
    leafC = leafO + ( leafC - leafO ) * mix( vec3( 1.0 ), vec3( mix( ${ul(t.wide[0])}, 1.0, w42H.x ), mix( ${ul(t.tall[0])}, 1.0, w42H.y ), mix( ${ul(t.wide[0])}, 1.0, w42H.x ) ), w42Crown );
    leafK *= mix( 1.0, mix( ${ul(t.size[0])}, 1.0, w42H.z ), w42Crown );
    leafK *= 1.0 - w42Crown * w42Outer * step( w42Clump, mix( ${ul(t.drop[0])}, ${ul(t.drop[1])}, w42Seed ) );
    leafC += w42Tall * leafRight * dot( leafC - leafO, leafRight ) * ( mix( ${ul(n.head[0])}, ${ul(n.head[1])}, smoothstep( -0.2, 0.35, position.y ) ) - 1.0 );
    leafK *= 1.0 - w42Tall * w42Outer * step( w42Clump, ${ul(n.drop)} );
    leafK *= mix( 1.0, ${ul(n.core)}, w42Tall * ( 1.0 - w42Outer ) );
    float w42HangM = w42Birch * ${ul(r.hang)} * length( leafMI[ 1 ].xyz ) * max( 0.0, ${ul(r.from)} - position.y );
    leafC.y -= w42HangM;
    w42Hung = w42HangM / max( 0.5 * length( leafMI[ 1 ].xyz ) + 0.55 * leafSy, 1e-3 ) + w42Birch * ${ul(r.lift)} * clamp( ( ${ul(r.from)} - position.y ) / 0.4, 0.0, 1.0 );
    leafK *= mix( 1.0, ${ul(r.thin)}, w42Birch * step( position.y, ${ul(r.from)} ) );
    leafK *= 1.0 - w42Birch * w42Outer * step( w42Clump, ${ul(r.drop)} ); }
`}var X=e=>e.toFixed(3),hl={eye:[-600,30],front:[230,285],near:120,lit:[1.75,1.7,1.2],nearLit:1.1,back:[.74,.8,.96],vary:.2,upper:{from:.1,out:[.1,.32],size:.82}},gl={spread:1.14,size:.85,drop:.28,tallSpread:1.08,tallSize:.9,tallDrop:.12,wide:[.78,1.22]},_l={low:-.05,pull:1.6,close:.45,core:.62},vl={at:[-602.6,72],tint:[.64,.78,.1],inner:.72,low:.88,leaf:[.68,1.18]},yl={cell:2.6,at:[.3,.68],hollow:.3,mass:.86,foot:.55,footH:.45,head:.75,headCut:.62,headPeak:.9,headTone:[.96,.96,.92],breakCell:.4,breakAt:[.42,.56],breakDark:.4,breakFrom:[.3,.6]};function bl(e){if(e)return``;let t=hl,n=_l,r=vl,i=gl;return`   // W43 C3: castle-side crowns toned by their depth in the belt, their tops broken; the tall tree's bole under its leaves; the birch green (waverley-gardens-w43.ts)
   { float w43Tree = vLeafCastle * ( 1.0 - leafCone ), w43Seed = leafHashV( floor( leafO ) + 6.5 ), w43Clump = leafHashV( floor( position * 11.0 ) + floor( leafO ) + 7.5 );
    float w43Birch = w43Tree * step( length( leafO.xz - vec2( ${X(r.at[0])}, ${X(r.at[1])} ) ), 0.5 );
    float w43Tall = w43Tree * vLeafTall * leafNearC * step( 2.6, leafS ) * ( 1.0 - w43Birch );
    float w43Crown = w43Tree * ( 1.0 - w43Tall ) * ( 1.0 - w43Birch ), w43Outer = step( 0.25, length( position ) );
    float w43D = length( leafO.xz - vec2( ${X(t.eye[0])}, ${X(t.eye[1])} ) ), w43Back = smoothstep( ${X(t.front[0])}, ${X(t.front[1])}, w43D );
    vec3 w43Tone = mix( mix( vec3( ${X(t.nearLit)} ), vec3( ${t.lit.map(X).join(`, `)} ), step( ${X(t.near)}, w43D ) ), vec3( ${t.back.map(X).join(`, `)} ), w43Back );
    vLeafTint.rgb *= mix( vec3( 1.0 ), w43Tone * ( 1.0 + ${X(t.vary)} * ( 2.0 * w43Seed - 1.0 ) ), w43Tree * ( 1.0 - w43Birch ) );
    float w43Up = w43Crown * w43Outer * step( ${X(t.upper.from)}, position.y ) * mix( ${X(t.upper.out[0])}, ${X(t.upper.out[1])}, w43Clump );
    leafC = leafO + ( leafC - leafO ) * ( 1.0 + w43Up );
    leafK *= mix( 1.0, ${X(t.upper.size)}, step( 0.001, w43Up ) );
    // pass 5 (landing scorer p2: still closed cloned lumps; the tall tree too): every outer clump of a crown, and of the tall tree, stands
    // further out and smaller, sky or rock between them, each clump its own width (WAVERLEY_W43_OPEN)
    float w43Open = w43Crown * w43Outer, w43OpenT = w43Tall * w43Outer;
    leafC = leafO + ( leafC - leafO ) * ( 1.0 + ${X(i.spread-1)} * w43Open + ${X(i.tallSpread-1)} * w43OpenT );
    leafK *= mix( 1.0, ${X(i.size)}, w43Open ) * mix( 1.0, ${X(i.tallSize)}, w43OpenT );
    float w43Gone = leafHashV( floor( position * 17.0 ) + floor( leafO ) + 11.5 );
    leafK *= 1.0 - w43Open * step( w43Gone, ${X(i.drop)} ) - w43OpenT * step( w43Gone, ${X(i.tallDrop)} );
    leafWide *= mix( 1.0, mix( ${X(i.wide[0])}, ${X(i.wide[1])}, leafHashV( floor( position * 7.0 ) + floor( leafO ) + 9.5 ) ), w43Open + w43OpenT );
    leafC += w43Tall * step( position.y, ${X(n.low)} ) * ( ${X(n.pull)} * normalize( cameraPosition - leafO ) - ${X(n.close)} * leafRight * dot( leafC - leafO, leafRight ) );
    vLeafTint.rgb *= mix( 1.0, ${X(n.core)}, w43Tall * ( 1.0 - w43Outer ) );
    vLeafTint.rgb = mix( vLeafTint.rgb, vec3( ${r.tint.map(X).join(`, `)} ) * mix( ${X(r.inner)}, 1.0, w43Outer ) * mix( ${X(r.low)}, 1.0, step( 0.0, position.y ) ) * mix( ${X(r.leaf[0])}, ${X(r.leaf[1])}, w43Clump ), w43Birch ); }
`}function xl(){let e=yl;return`  // W43 C3: the bank parted into dark-green masses, deep shade between, blossom heads on their tops (waverley-gardens-w43.ts)
  { float w43M = smoothstep( ${X(e.at[0])}, ${X(e.at[1])}, 0.7 * leafNoise( vLeafW / ${X(e.cell)} + 3.9 ) + 0.3 * leafNoise( vLeafW / ${X(e.cell*.45)} + 1.3 ) );
   float w43Foot = mix( ${X(e.foot)}, 1.0, smoothstep( 0.0, ${X(e.footH)}, bloomH ) );
   diffuseColor.rgb *= mix( 1.0, mix( ${X(e.hollow)}, ${X(e.mass)}, w43M ) * w43Foot, bloomDay );
   float w43Head = ${X(e.headPeak)} * smoothstep( ${X(e.headCut)}, ${X(e.headCut+.1)}, leafNoise( vLeafW / ${X(e.head)} + 5.5 ) ) * smoothstep( 0.55, 0.9, w43M ) * smoothstep( 0.35, 0.7, bloomH ) * bloomDay;
   diffuseColor.rgb = mix( diffuseColor.rgb, pow( vec3( ${e.headTone.map(X).join(`, `)} ), vec3( 2.2 ) ), w43Head );
   // pass 4: every white patch (W32 bloom, W37 trusses, the heads) broken into small clusters, dark leaf between (WAVERLEY_W43_BANK.break*)
   float w43Bright = smoothstep( ${X(e.breakFrom[0])}, ${X(e.breakFrom[1])}, dot( diffuseColor.rgb, vec3( 0.2126, 0.7152, 0.0722 ) ) );
   diffuseColor.rgb *= mix( 1.0, mix( ${X(e.breakDark)}, 1.0, smoothstep( ${X(e.breakAt[0])}, ${X(e.breakAt[1])}, leafNoise( vLeafW / ${X(e.breakCell)} + 9.1 ) ) ), w43Bright * bloomDay ); }
`}var Z=e=>e.toFixed(3),Sl={scale:[.74,1.18],anchor:.4,emerge:[[-586.8,281.6,1.4,.34,.8],[-748.6,296.6,1.45,1.2,1],[-547.5,274.6,1.65,.68,1]],west:{x:-735,value:1.2,tint:[1.04,1.03,.8]}},Cl={grey:[1.16,1,1.55],dark:.18,darkBack:.34,cool:[.6,.74,.68],value:[.8,1.08],core:.66},wl={tall:[.85,1.4],cap:2.9,reach:3.2,wide:[1.15,1.6],stagger:.5,run:7,value:[.72,1.12],foot:.5,footH:.16};function Tl(e){if(e){let e=wl;return`   // W44 C3: each bank shrub its own height and width, its top ragged (waverley-gardens-w44.ts)
   { float w44S = leafNoiseV( vec3( leafO.xz / ${Z(e.run)}, 4.5 ) ), w44Hy = length( leafMI[ 1 ].xyz ), w44Foot = leafO.y - w44Hy;
    float w44T = min( mix( ${Z(e.tall[0])}, ${Z(e.tall[1])}, w44S ), max( 1.0, ${Z(e.cap)} / max( 1.8 * w44Hy, 0.1 ) ) );
    leafC.y += step( leafO.y, leafC.y ) * ${Z(e.stagger)} * w44Hy * ( leafHashV( floor( position * 13.0 ) + floor( leafO ) + 2.5 ) - 0.5 );
    leafC.y = w44Foot + ( leafC.y - w44Foot ) * w44T; leafSy *= w44T;
    leafWide = max( leafWide, ${Z(e.reach)} / max( leafS, 0.1 ) ) * mix( ${Z(e.wide[0])}, ${Z(e.wide[1])}, leafHashV( floor( leafO ) + 17.5 ) ); }
`}let t=Sl,n=Cl;return`   // W44 C3: castle-side crowns each their own scale, three standing above the belt; the palette greyed toward wv3-a, each tree its own value (waverley-gardens-w44.ts)
   { float w44Birch = step( length( leafO.xz - vec2( -602.6, 72.0 ) ), 0.5 );
    float w44Tree = vLeafCastle * ( 1.0 - leafCone ) * ( 1.0 - w44Birch ) * ( 1.0 - vLeafTall * leafNearC * step( 2.6, leafS ) );
    float w44S = leafHashV( floor( leafO ) + 21.5 ), w44Hy = 0.5 * length( leafMI[ 1 ].xyz );
    float w44E = 0.0, w44EV = 0.0, w44EN = 0.0;
${t.emerge.map(([e,t,n,r,i])=>`    { float w44I = step( length( leafO.xz - vec2( ${Z(e)}, ${Z(t)} ) ), 0.5 ); w44E += w44I * ${Z(n)}; w44EV += w44I * ${Z(r)}; w44EN += w44I * ${Z(i)}; }`).join(`
`)}
    float w44Em = step( 0.5, w44E ) * w44Tree, w44West = step( leafO.x, ${Z(t.west.x)} );
    float w44K = mix( 1.0, mix( mix( ${Z(t.scale[0])}, ${Z(t.scale[1])}, w44S ), w44E, step( 0.5, w44E ) ), w44Tree );
    float w44A = leafO.y + w44Hy * mix( ${Z(t.anchor)}, -1.0, step( 1.0, w44K ) );
    leafC = vec3( leafO.x, w44A, leafO.z ) + ( leafC - vec3( leafO.x, w44A, leafO.z ) ) * w44K;
    leafS *= w44K; leafSy *= w44K;
    leafC.xz = leafO.xz + ( leafC.xz - leafO.xz ) * mix( 1.0, w44EN, w44Em ); leafS *= mix( 1.0, w44EN, w44Em );
    float w44Back = smoothstep( 230.0, 285.0, length( leafO.xz - vec2( -600.0, 30.0 ) ) ), w44Dk = step( leafHashV( floor( leafO ) + 25.5 ), mix( ${Z(n.dark)}, ${Z(n.darkBack)}, w44Back ) ) * ( 1.0 - w44West ) * ( 1.0 - w44Em );
    vec3 w44Tone = mix( vec3( ${n.grey.map(Z).join(`, `)} ) / ${Z(.2126*n.grey[0]+.7152*n.grey[1]+.0722*n.grey[2])}, vec3( ${t.west.tint.map(Z).join(`, `)} ), w44West ) * mix( vec3( mix( mix( mix( ${Z(n.value[0])}, ${Z(n.value[1])}, leafHashV( floor( leafO ) + 29.5 ) ), ${Z(t.west.value)}, w44West ), w44EV, step( 0.5, w44E ) ) ), vec3( ${n.cool.map(Z).join(`, `)} ), w44Dk );
    vLeafTint.rgb *= mix( vec3( 1.0 ), w44Tone * mix( ${Z(n.core)}, 1.0, step( 0.25, length( position ) ) ), w44Tree ); }
`}var El={dir:[-.62,.78],lit:1.3,tint:[1.05,1.05,.84],shade:.56,at:[-.45,.55]};function Dl(){let e=El;return`   // W44 C3: each castle-side crown lit on its left flank, shaded on its right, by day only (waverley-gardens-w44.ts WAVERLEY_W44_FLANK)
   { float w44F = smoothstep( ${Z(e.at[0])}, ${Z(e.at[1])}, dot( leafNc.xy, vec2( ${e.dir.map(Z).join(`, `)} ) ) );
    diffuseColor.rgb *= mix( vec3( 1.0 ), mix( vec3( ${Z(e.shade)} ), ${Z(e.lit)} * vec3( ${e.tint.map(Z).join(`, `)} ), w44F ), 1.0 - clamp( uLeafNight, 0.0, 1.0 ) ); }
`}function Ol(){let e=wl;return`  // W44 C3: each bank shrub its own leaf value, its foot shaded into the ground (waverley-gardens-w44.ts)
  { float w44V = mix( ${Z(e.value[0])}, ${Z(e.value[1])}, fract( sin( vBloomFoot.x * 91.7 + vBloomFoot.y * 47.3 ) * 43758.5 ) );
   diffuseColor.rgb *= mix( 1.0, w44V * mix( ${Z(e.foot)}, 1.0, smoothstep( 0.0, ${Z(e.footH)}, bloomH ) ), bloomDay ); }
`}var kl=e=>e.toFixed(3);function Al(e,t,n){let r=Math.sin(e*12.9898+t*78.233+n*37.719)*43758.5453;return r-Math.floor(r)}var jl={box:[-236,-186,-66,-27.5],scale:[.82,1.28],tall:[.85,1.35],wide:[.85,1.2],seat:{low:.3,lifted:.4},lowGrow:1.12,lift:1.6,keep:.6,nearMonument:-211,seed:451},Ml=e=>{let t=jl.box;return e.kind===`tree`&&!e.full&&!e.garden&&e.x>=t[0]&&e.x<=t[1]&&e.z>=t[2]&&e.z<=t[3]};function Nl(e){let t=jl,n=Al(e.x,e.z,t.seed+3);return n<t.seat.low?`low`:n<t.seat.low+t.seat.lifted?`lifted`:`placed`}function Pl(e,t,n){if(!Ml(e))return;let r=jl,i=new c,a=new te,o=new c;t.decompose(i,a,o);let s=r.scale[0]+(r.scale[1]-r.scale[0])*Al(e.x,e.z,r.seed),l=Nl(e),u=s*(r.tall[0]+(r.tall[1]-r.tall[0])*Al(e.x,e.z,r.seed+1)),d=s*(r.wide[0]+(r.wide[1]-r.wide[0])*Al(e.x,e.z,r.seed+2));e.x>r.nearMonument&&(d=Math.min(d,1));let f=o.y,p=i.y-.45*f,m=i.y+.55*f;l===`low`?(u=Math.max(u,r.lowGrow),i.y=m-.55*f*u):i.y=(l===`lifted`?Math.min(p+r.lift,n-r.keep):p)+.45*f*u,o.set(o.x*d,o.y*u,o.z*d),t.compose(i,a,o)}var Fl={at:.5,len:.6,share:[.38,.33,.29],lean:[.49,.26,.03],radius:[.85,.45,.24],crook:.3,sink:.5,tipTaper:.5,overlap:1,jitter:.35,eye:[-240,10],target:[-176,-51]},Il=e=>Ml(e)&&Nl(e)===`lifted`,Ll=e=>Il(e)?2*Fl.share.length:0;function Rl(e,t,n,r){let i=Fl,o=new c(0,1,0),s=i.target[0]-i.eye[0],l=i.target[1]-i.eye[1],u=Math.atan2(s,-l),d=[];for(let s of[0,Math.PI]){let l=u+s+i.jitter*(2*Al(e.x,e.z,jl.seed+5+s)-1),f=new c(e.x,t+n*i.at,e.z);i.share.forEach((u,p)=>{let m=l+i.crook*(2*Al(e.x,e.z,jl.seed+11+s+p)-1)*(p>0),h=r*i.radius[p],g=new c(Math.sin(i.lean[p])*Math.cos(m),Math.cos(i.lean[p]),Math.sin(i.lean[p])*Math.sin(m)),_=p<i.share.length-1?n*i.len*u:Math.max(n*i.len*u,(t+n+i.sink-f.y)/g.y);d.push(new a().compose(f.clone().addScaledVector(g,_/2),new te().setFromUnitVectors(o,g),new c(h,_+2*i.overlap*h,h*(p<i.share.length-1?i.radius[p+1]/i.radius[p]:i.tipTaper)))),f.addScaledVector(g,_)})}return d}function zl(e){let t=e.onBeforeCompile,n=e.customProgramCacheKey();return e.customProgramCacheKey=()=>`${n}+w45-limb-taper`,e.onBeforeCompile=(n,r)=>{t.call(e,n,r),n.vertexShader=n.vertexShader.replace(`#include <begin_vertex>`,`#include <begin_vertex>
 #ifdef USE_INSTANCING
 { float w45K = length( instanceMatrix[ 2 ].xyz ) / max( length( instanceMatrix[ 0 ].xyz ), 1e-6 ); // W45 C3: a limb piece's taper (waverley-gardens-w45.ts)
  if ( w45K < 0.99 ) { float w45T = clamp( position.y + 0.5, 0.0, 1.0 ); transformed.x *= mix( 1.0, w45K, w45T ); transformed.z *= mix( 1.0 / w45K, 1.0, w45T ); } }
 #endif`)},e}var Bl={box:[-600,-340,10,485],run:9,cut:.4};function Vl(e){if(!e)return``;let t=Bl;return`   // W45 C3: the bank broken by gaps, runs of shrubs left out (waverley-gardens-w45.ts)
   { float w45In = step( ${kl(t.box[0])}, leafO.x ) * step( leafO.x, ${kl(t.box[1])} ) * step( ${kl(t.box[2])}, leafO.z ) * step( leafO.z, ${kl(t.box[3])} );
    float w45Keep = 1.0 - w45In * step( leafNoiseV( vec3( leafO.xz / ${kl(t.run)}, 7.5 ) ), ${kl(t.cut)} );
    leafS *= max( w45Keep, 1e-4 ); leafSy *= max( w45Keep, 1e-4 ); }
`}var Hl=e=>e.toFixed(3);function Ul(e){let t=Wl.box;return e?`   vW46Row = 0.0; // W46 C3 (waverley-shrubs-w46.ts)
`:`   vW46Row = step( ${Hl(t[0])}, leafO.x ) * step( leafO.x, ${Hl(t[1])} ) * step( ${Hl(t[2])}, leafO.z ) * step( leafO.z, ${Hl(t[3])} ); // W46 C3: a Scott-view bank crown (waverley-shrubs-w46.ts WAVERLEY_W46_EAST.box)
`}var Wl={sun:.55,up:.75,at:[-.3,.8],shade:.5,lit:1.55,tint:[1.2,1,.7],box:[-245,-185.5,-70,-15]};function Gl(){let e=Wl,t=.2126*e.tint[0]+.7152*e.tint[1]+.0722*e.tint[2];return`  // W46 C3: an East gardens crown lit toward the sun and up, warmer on its lit top, by day only (waverley-shrubs-w46.ts WAVERLEY_W46_EAST)
 #if NUM_DIR_LIGHTS > 0
  if ( vLeafEast * vW46Row > 0.5 ) { float w46T = smoothstep( ${Hl(e.at[0])}, ${Hl(e.at[1])}, ${Hl(e.sun)} * dot( leafNc.xy, normalize( directionalLights[ 0 ].direction.xy + vec2( 0.0, 1e-4 ) ) ) + ${Hl(e.up)} * vLeafCr.y );
   diffuseColor.rgb *= mix( vec3( 1.0 ), mix( vec3( ${Hl(e.shade)} ), ${Hl(e.lit)} * mix( vec3( 1.0 ), vec3( ${e.tint.map(e=>Hl(e/t)).join(`, `)} ), w46T ), w46T ), 1.0 - clamp( uLeafNight, 0.0, 1.0 ) ); }
 #endif
`}var Kl={from:.12,cell:9,width:[1.45,.55],widthAt:[.3,.75],dark:.62,darkAt:[.3,.5],pale:[.62,.6,.56],paleAt:[.56,.7]},ql=e=>`float ${e}H( vec2 p ) { p = fract( p * 0.3183099 + 0.1 ); p *= 17.0; return fract( p.x * p.y * ( p.x + p.y ) ); }
float ${e}( vec2 x ) { vec2 i = floor( x ), u = fract( x ); u = u * u * ( 3.0 - 2.0 * u );
 return mix( mix( ${e}H( i ), ${e}H( i + vec2( 1.0, 0.0 ) ), u.x ), mix( ${e}H( i + vec2( 0.0, 1.0 ) ), ${e}H( i + vec2( 1.0, 1.0 ) ), u.x ), u.y ); }`;function Jl(e){let t=e.onBeforeCompile,n=e.customProgramCacheKey(),r=Kl,i=`vec3( 0.2126, 0.7152, 0.0722 )`;return e.customProgramCacheKey=()=>`${n}+w46-bark`,e.onBeforeCompile=(n,a)=>{t.call(e,n,a),n.vertexShader=Yl(n.vertexShader,`${ql(`w46BarkN`)}`,`
 #if defined( USE_INSTANCING ) && defined( USE_INSTANCING_COLOR )
 if ( dot( instanceColor, ${i} ) < ${Hl(r.from)} ) { // W46 C3: a common bark's width (waverley-shrubs-w46.ts WAVERLEY_W46_BARK)
  float w46N = w46BarkN( ( modelMatrix * instanceMatrix[ 3 ] ).xz / ${Hl(r.cell)} );
  transformed.xz *= mix( ${Hl(r.width[0])}, ${Hl(r.width[1])}, smoothstep( ${Hl(r.widthAt[0])}, ${Hl(r.widthAt[1])}, w46N ) ); }
 #endif`),n.fragmentShader=Xl(n.fragmentShader,ql(`w46BarkF`),`
 #ifdef USE_INSTANCING_COLOR
 if ( dot( vColor, ${i} ) < ${Hl(r.from)} ) { // W46 C3: a common bark's tone, by day only (waverley-shrubs-w46.ts WAVERLEY_W46_BARK)
  float w46N = w46BarkF( vBarkW.xz / ${Hl(r.cell)} );
  vec3 w46C = diffuseColor.rgb * mix( ${Hl(r.dark)}, 1.0, smoothstep( ${Hl(r.darkAt[0])}, ${Hl(r.darkAt[1])}, w46N ) );
  w46C = mix( w46C, pow( vec3( ${r.pale.map(Hl).join(`, `)} ), vec3( 2.2 ) ), smoothstep( ${Hl(r.paleAt[0])}, ${Hl(r.paleAt[1])}, w46N ) );
  diffuseColor.rgb = mix( w46C, diffuseColor.rgb, clamp( uBarkNight, 0.0, 1.0 ) ); }
 #endif`)},e}function Yl(e,t,n){return e.replace(`#include <common>`,`#include <common>\n${t}`).replace(`#include <begin_vertex>`,`#include <begin_vertex>${n}`)}function Xl(e,t,n){return e.replace(`#include <common>`,`#include <common>\n${t}`).replace(`#include <color_fragment>`,`#include <color_fragment>${n}`)}var Zl=[{a:0,out:.28,y:-.1,r:.7},{a:2.3,out:.38,y:.16,r:.58},{a:4.1,out:.45,y:.02,r:.5},{a:5.2,out:.36,y:.08,r:.56}],Ql={amp:.15,cell:3},$l={aspect:1.8,top:.6,from:-.35,head:.55,blunt:.9,desat:.35},eu=[{rgb:[.33,.45,.17],share:.24},{rgb:[.25,.37,.15],share:.28},{rgb:[.16,.26,.12],share:.2},{rgb:[.3,.35,.15],share:.14},{rgb:[.2,.32,.2],share:.12},{rgb:[.22,.2,.145],share:.02}];function tu(e,t,n,r=!0){let i=0,a=eu[0].share;for(;i<eu.length-1&&e>=a;)a+=eu[++i].share;!r&&eu[i].rgb[0]>eu[i].rgb[1]&&(i=1);let[o,s,c]=eu[i].rgb,l=.88+t*.24;return n.setRGB(o*l,s*l,c*l,P)}var nu={desat:.22,lift:[1.5,2.7],hue:.1,tallSat:-.35,maxLum:.2};function ru(e,t,n,r=!1){let i=nu,a=e.r*.2126+e.g*.7152+e.b*.0722,o=Math.min(i.lift[0]+t*(i.lift[1]-i.lift[0]),i.maxLum/Math.max(a,1e-4)),s=(n*2-1)*i.hue,c=r?i.tallSat:i.desat;return e.setRGB(Math.max(0,e.r+(a-e.r)*c),Math.max(0,e.g+(a-e.g)*c),Math.max(0,e.b+(a-e.b)*c)).multiplyScalar(o),e.setRGB(e.r*(1+s),e.g,e.b*(1-s*1.5))}var iu={tree:2.5},au={box:[-910,-340,10,485],open:[.74,1],from:7},ou=.12,su={share:.15,width:[.5,.62],depth:[1.45,1.75]},cu={conifer:{share:.14,width:[.46,.56],depth:[1.75,2.1],leaf:[.19,.32,.19]},broad:{share:.25,width:[.96,1],depth:[.62,.74]}};function lu(e,t,n,r,i,a=!1){let o=new j((r-.5)*2*ou,0,(e-.5)*2*ou),s=cu;if(a||i!==void 0&&i<s.conifer.share){let r=s.conifer.width,i=s.conifer.depth;return{sx:r[0]+e*(r[1]-r[0]),sz:r[0]+t*(r[1]-r[0]),sy:i[0]+n*(i[1]-i[0]),lean:new j(0,0,0),form:`conifer`}}if(n>=1-su.share){let r=(n-(1-su.share))/su.share,i=su.width,a=su.depth;return{sx:i[0]+e*(i[1]-i[0]),sz:i[0]+t*(i[1]-i[0]),sy:a[0]+r*(a[1]-a[0]),lean:new j(o.x/3,0,o.z/3),form:`tall`}}if(i!==void 0&&i<s.conifer.share+s.broad.share){let r=s.broad.width,i=s.broad.depth;return{sx:r[0]+e*(r[1]-r[0]),sz:r[0]+t*(r[1]-r[0]),sy:i[0]+n*(i[1]-i[0]),lean:o,form:`broad`}}return{sx:.82+e*.18,sz:.82+t*.18,sy:.85+n/(1-su.share)*.45,lean:o,form:`round`}}var uu={from:-.85,top:.1,size:.4},du={tiers:16,sides:1,aspect:3,tall:.17,stand:.35,shade:[.6,1.3],tint:[.5,.68,.85]};function fu(){let e=du,t=[],n=[],r=[],i=[],a=e.tiers*e.sides;for(let e=0;e<a;e++){let o=-1+2*e/(a-1),s=(o-uu.from)/(1-uu.from),c=Math.max(0,Math.min(1,s)),l=1+(uu.top-1)*c*c*(3-2*c),u=(.14+1.02*(1-o)/2)*(e%2?.86:1)/Math.max(l,uu.size),d=e*2.4,f=.14*(1-o)/2,p=e*4;for(let[e,i]of[[-1,-1],[1,-1],[1,1],[-1,1]])t.push(Math.cos(d)*f,o,Math.sin(d)*f),n.push(0,1,0),r.push(e,i,u);i.push(p,p+1,p+2,p,p+2,p+3)}let s=new m;return s.setAttribute(`position`,new oe(t,3)),s.setAttribute(`normal`,new oe(n,3)),s.setAttribute(`leafCorner`,new oe(r,3)),s.setIndex(i),s.boundingSphere=new ae(new c,1.6),s.boundingBox=new o(new c(-1.25,-1.25,-1.25),new c(1.25,1.25,1.25)),s}var pu=e=>.1+e*.019,mu={clump:.6,shade:[.66,1.18],under:.62,bump:.55,fogCap:.3,fogRelax:[1200,2e3]},hu=`waverley-leaf-breakup`,gu={share:.55,tint:[1.05,1.18,.55]};function _u(e){let t=0,n=1;for(let r=0;r<40;r++){let r=(t+n)/2;r*r*(3-2*r)<e?t=r:n=r}return(t+n)/2}function vu(e){let t=e.onBeforeCompile,n=e.customProgramCacheKey(),r=mu,i=e=>e.toFixed(3);return e.onBeforeCompile=(n,a)=>{t.call(e,n,a),n.vertexShader=n.vertexShader.replace(`#include <common>`,`#include <common>
varying vec3 vLeafW;
varying float vLeafUp;
varying float vLeafTall;
float leafConeW = 1.0, leafCone = 0.0;
float leafHashV( vec3 p ) { p = fract( p * 0.3183099 + 0.1 ); p *= 17.0; return fract( p.x * p.y * p.z * ( p.x + p.y + p.z ) ); }
float leafNoiseV( vec3 x ) { vec3 i = floor( x ), f = fract( x ); f = f * f * ( 3.0 - 2.0 * f );
 return mix( mix( mix( leafHashV( i ), leafHashV( i + vec3( 1, 0, 0 ) ), f.x ), mix( leafHashV( i + vec3( 0, 1, 0 ) ), leafHashV( i + vec3( 1, 1, 0 ) ), f.x ), f.y ),
  mix( mix( leafHashV( i + vec3( 0, 0, 1 ) ), leafHashV( i + vec3( 1, 0, 1 ) ), f.x ), mix( leafHashV( i + vec3( 0, 1, 1 ) ), leafHashV( i + vec3( 1, 1, 1 ) ), f.x ), f.y ), f.z ); }
#if defined( USE_FOG ) && !defined( FOG_EXP2 )
uniform float fogNear;
uniform float fogFar;
#endif`).replace(`#include <fog_vertex>`,`#include <fog_vertex>
#if defined( USE_FOG ) && !defined( FOG_EXP2 )
 vFogDepth = min( vFogDepth, mix( 1.0e6, mix( fogNear, fogFar, ${i(_u(r.fogCap))} ), smoothstep( ${i(r.fogRelax[0])}, ${i(r.fogRelax[1])}, fogFar ) ) );
#endif`).replace(`#include <begin_vertex>`,`#include <begin_vertex>
 { vec4 leafW = vec4( transformed, 1.0 );
 #ifdef USE_INSTANCING
  leafW = instanceMatrix * leafW;
 #endif
  vLeafW = ( modelMatrix * leafW ).xyz; vLeafUp = clamp( position.y, -1.0, 1.0 );
  // W5 C3: each vertex in or out from the crown's centre by its place in the world (CROWN_WOBBLE)
  transformed *= 1.0 + ${i(Ql.amp)} * ( 2.0 * leafNoiseV( vLeafW / ${i(Ql.cell)} ) - 1.0 );
 #ifdef USE_INSTANCING
  // W7: a tall narrow crown tapers to its top (TAPER)
  { float leafAspect = length( instanceMatrix[ 1 ].xyz ) / max( 1e-4, length( instanceMatrix[ 0 ].xyz ) );
   // W12: a mirrored instance is a conifer, narrowed to a cone (CONE), not the tall taper
   leafCone = step( determinant( mat3( instanceMatrix ) ), 0.0 );
   leafConeW = mix( 1.0, mix( 1.0, ${i(uu.top)}, smoothstep( ${i(uu.from)}, 1.0, position.y ) ), leafCone );
   transformed.xz *= leafConeW;
   vLeafTall = step( ${i($l.aspect)}, leafAspect ) * ( 1.0 - leafCone );
   transformed.xz *= mix( 1.0, mix( 1.0, ${i($l.top)}, smoothstep( ${i($l.from)}, 1.0, position.y ) ), vLeafTall );
   transformed.y -= vLeafTall * ${i($l.blunt)} * max( 0.0, position.y - ${i($l.head)} ); }
 #else
  vLeafTall = 0.0;
 #endif
 }`),n.fragmentShader=n.fragmentShader.replace(`#include <common>`,`#include <common>
varying vec3 vLeafW;
varying float vLeafUp;
varying float vLeafTall;
float leafBumpK = 1.0;
float leafHash( vec3 p ) { p = fract( p * 0.3183099 + 0.1 ); p *= 17.0; return fract( p.x * p.y * p.z * ( p.x + p.y + p.z ) ); }
float leafNoise( vec3 x ) { vec3 i = floor( x ), f = fract( x ); f = f * f * ( 3.0 - 2.0 * f );
 return mix( mix( mix( leafHash( i ), leafHash( i + vec3( 1, 0, 0 ) ), f.x ), mix( leafHash( i + vec3( 0, 1, 0 ) ), leafHash( i + vec3( 1, 1, 0 ) ), f.x ), f.y ),
  mix( mix( leafHash( i + vec3( 0, 0, 1 ) ), leafHash( i + vec3( 1, 0, 1 ) ), f.x ), mix( leafHash( i + vec3( 0, 1, 1 ) ), leafHash( i + vec3( 1, 1, 1 ) ), f.x ), f.y ), f.z ); }`).replace(`#include <normal_fragment_maps>`,`#include <normal_fragment_maps>
 { float leafN = 0.6 * leafNoise( vLeafW / ${i(r.clump)} ) + 0.4 * leafNoise( vLeafW / ${i(r.clump*.42)} + 7.3 );
  normal = normalize( normal + ${i(r.bump)} * leafBumpK * ( vec3( leafNoise( vLeafW / ${i(r.clump*.7)} + 1.7 ), leafNoise( vLeafW / ${i(r.clump*.7)} + 4.1 ), leafNoise( vLeafW / ${i(r.clump*.7)} + 9.3 ) ) - 0.5 ) );
  diffuseColor.rgb *= mix( ${i(r.shade[0])}, ${i(r.shade[1])}, leafN ) * mix( ${i(r.under)}, 1.0, smoothstep( -0.9, 0.6, vLeafUp ) );
  // a tall crown's leaves toward their own grey (TAPER.desat)
  diffuseColor.rgb = mix( diffuseColor.rgb, vec3( dot( diffuseColor.rgb, vec3( 0.2126, 0.7152, 0.0722 ) ) ), ${i($l.desat)} * vLeafTall ); }`).replace(`#include <lights_fragment_end>`,`#include <lights_fragment_end>
#if NUM_DIR_LIGHTS > 0
 { float leafBack = clamp( -dot( normal, directionalLights[ 0 ].direction ), 0.0, 1.0 );
  reflectedLight.indirectDiffuse += leafBack * ${i(gu.share)} * directionalLights[ 0 ].color * BRDF_Lambert( diffuseColor.rgb * vec3( ${gu.tint.map(i).join(`, `)} ) ); }
#endif`)},e.customProgramCacheKey=()=>`${n}+${hu}`,e}var yu={tree:9,wood:6,garden:14,reach:.52,size:[.44,.58],first:.62};function bu(e,t=3){let n=new c,r=e=>Math.max(...Zl.slice(0,t).map(t=>{n.set(Math.cos(t.a)*t.out,t.y,Math.sin(t.a)*t.out);let r=e.dot(n),i=r*r-(n.lengthSq()-t.r*t.r);return i<0?0:r+Math.sqrt(i)})),i=yu,a=[],s=e-1;for(let e=0;e<s;e++){let t=.95-1.55*(e+.5)/s,n=Math.sqrt(Math.max(0,1-t*t)),r=e*2.39996;a.push(new c(Math.cos(r)*n,t,Math.sin(r)*n))}let l=Math.max(...a.map(r),1e-6),u=[],d=[],f=[],p=[],h=(e,t,n)=>{let r=u.length/3;for(let[r,i]of[[-1,-1],[1,-1],[1,1],[-1,1]])u.push(e.x,e.y,e.z),d.push(t.x,t.y,t.z),f.push(r,i,n);p.push(r,r+1,r+2,r,r+2,r+3)};h(new c(0,.05,0),new c(0,1,0),i.first),a.forEach((e,t)=>{let n=t*.618034%1,a=i.size[0]+n*(i.size[1]-i.size[0]);h(e.clone().multiplyScalar(i.reach*r(e)/l),e.clone().normalize(),a)});let g=new m;return g.setAttribute(`position`,new oe(u,3)),g.setAttribute(`normal`,new oe(d,3)),g.setAttribute(`leafCorner`,new oe(f,3)),g.setIndex(p),g.boundingSphere=new ae(new c,1.25),g.boundingBox=new o(new c(-1.25,-1.25,-1.25),new c(1.25,1.25,1.25)),g}var xu={edge:.12,scale:3.2,ragged:.45,detailPx:[4,16]},Su=`waverley-leaf-sprites`,Cu={box:[-340,-60,-80,160],weight:.45},wu={amp:.2,scale:6},Tu={inset:.17,max:.97,grow:1.15,detailPx:[3,9]},Eu={cell:4.5,lit:1.2,shade:.74,at:[.35,.65],tint:[1.04,1.05,.85]},Du={foot:.2,park:.04,parkBottom:.55,top:.95,bottom:.8};function Ou(e,t,n,r,i=Du.foot,a=Du.bottom){let o=Du,s=e+o.top*t,c=(s-(n+i*r))/(o.top+a);return c<=t?{h:t,c:e}:{h:c,c:s-o.top*c}}var ku={lit:1.3,shade:.66,tint:[1.06,1.08,.72],at:[-.35,.45]},Au={spread:1,size:1,tall:{spread:1.22,size:.78},self:.62,under:[.66,-.3,.35],leaf:{world:[.35,.14],shade:[.74,1.12],detailPx:[8,22]},fray:{amp:.26,scale:7},gain:1.3,nearGain:1.15,ragged:.4,bump:.2,near:{within:90,spread:1.5,size:.6}},ju={px:2,radiusPx:[5,10]},Mu={ragged:.3,fray:.14,inset:.14},Nu={bough:{cell:1.9,bump:.7,lit:1.2,dark:.9,top:.4},sprays:[.8,.27,.09],tone:[.66,1.4],tilt:.8,amp:[.55,.85,.9],px:[1.3,3.2],finePx:[2,4],pull:.8,pullMax:2.5,skirt:{drop:.7,from:2.6}},Pu={grow:1.08,edge:.05,max:.99,teeth:.14,scale:14,detailPx:[6,16]},Fu={from:2,pull:.75,hue:[.78,1.14,.25],lum:.13,spread:.38,far:[250,500],night:.3},Iu={cell:11,vary:.1,kinds:[{upTo:.28,tint:[.95,.95,1.5]},{upTo:.5,tint:[.66,.78,1.5]},{upTo:.7,tint:[.82,.66,1.35]},{upTo:.9,tint:[.5,.58,.7]},{upTo:1,tint:[1.2,1.02,2.7]}]};function Lu(e,t=!1,n=1){let r=t?Mu:{ragged:xu.ragged,fray:wu.amp,inset:Tu.inset};vu(e),e.alphaToCoverage=!0,e.blending=5,e.blendEquation=100,e.blendSrc=201,e.blendDst=200,e.blendSrcAlpha=200,e.blendDstAlpha=201;let i=e.onBeforeCompile,a=e.customProgramCacheKey(),o=xu,s=Au,c=Nu,l=Pu,u=Fu,d=Iu,f=e=>e.toFixed(3);return e.onBeforeCompile=(t,a)=>{i.call(e,t,a),t.vertexShader=t.vertexShader.replace(`#include <common>`,`#include <common>
attribute vec3 leafCorner;
varying vec2 vLeafUV;
varying float vLeafSeed;
varying float vLeafCastle;
varying float vLeafEast;
varying float vLeafTree;
varying vec3 vLeafCr;
varying vec4 vLeafTint;
varying float vW46Row;`).replace(`#include <morphtarget_vertex>`,`#include <morphtarget_vertex>
 { mat4 leafMI = modelMatrix;
 #ifdef USE_INSTANCING
  leafMI = modelMatrix * instanceMatrix;
 #endif
  vec3 leafC = ( leafMI * vec4( transformed, 1.0 ) ).xyz;
  float leafS = 0.5 * ( length( leafMI[ 0 ].xyz ) + length( leafMI[ 2 ].xyz ) ), leafSy = clamp( length( leafMI[ 1 ].xyz ), 0.8 * leafS, 1.6 * leafS );
  if ( leafCone > 0.5 ) leafSy = ${f(du.tall)} * length( leafMI[ 1 ].xyz ); // W35 C3: a spray's height
  vec3 leafC0 = leafC;
  float leafOpenC = 0.0, leafWide = 1.0, w42Hung = 0.0; // W42 C3: the birch's hung clumps (waverley-gardens-w42.ts)
  vec3 leafRight = vec3( viewMatrix[ 0 ][ 0 ], viewMatrix[ 1 ][ 0 ], viewMatrix[ 2 ][ 0 ] ), leafUpV = vec3( viewMatrix[ 0 ][ 1 ], viewMatrix[ 1 ][ 1 ], viewMatrix[ 2 ][ 1 ] );
  float leafK = max( leafConeW, ${f(uu.size)} );
  // W18 C3: a castle-side crown's clumps opened by a seed per tree (CANOPY_OPEN)
  { vec3 leafO = leafMI[ 3 ].xyz;
   float leafBox = step( ${f(au.box[0])}, leafO.x ) * step( leafO.x, ${f(au.box[1])} ) * step( ${f(au.box[2])}, leafO.z ) * step( leafO.z, ${f(au.box[3])} ), leafIn = leafBox * step( ${f(au.from)}, leafS );
   leafK *= mix( 1.0, mix( ${f(au.open[0])}, ${f(au.open[1])}, leafHashV( floor( leafO ) + 0.5 ) ), leafIn );
   // W18 night (CANOPY_NIGHT): a castle-side tree, not a shrub
   vLeafCastle = leafBox * step( ${f(iu.tree)}, length( leafMI[ 1 ].xyz ) );
   // W19 C3: a castle-side tree's clumps spread and shrunk, sky between them (CANOPY_CLUMPS)
   leafOpenC = vLeafCastle;
   // W27 C3: the East gardens' near crowns (the Scott view's) opened the same way, their clumps only (EAST_OPEN)
   leafOpenC = max( leafOpenC, step( ${f(Cu.box[0])}, leafO.x ) * step( leafO.x, ${f(Cu.box[1])} ) * step( ${f(Cu.box[2])}, leafO.z ) * step( leafO.z, ${f(Cu.box[3])} ) * step( ${f(iu.tree)}, length( leafMI[ 1 ].xyz ) ) * ${f(Cu.weight)} );
   // W31 C3: an East gardens' crown (EAST_OPEN, not castle-side) frayed at its rim near the eye (EAST_FRAY)
   vLeafEast = step( 0.01, leafOpenC ) * ( 1.0 - vLeafCastle );
   float leafNearC = 1.0 - smoothstep( ${f(Au.near.within*.7)}, ${f(Au.near.within)}, length( leafO - cameraPosition ) );
   float leafSpreadC = mix( ${f(Au.spread)}, mix( ${f(Au.near.spread)}, ${f(Au.tall.spread)}, vLeafTall ), leafNearC );
   float leafSizeC = mix( ${f(Au.size)}, mix( ${f(Au.near.size)}, ${f(Au.tall.size)}, vLeafTall ), leafNearC );
   leafC = leafO + ( leafC - leafO ) * mix( 1.0, leafSpreadC, leafOpenC );
   leafC.y += vLeafTall * vLeafCastle * leafNearC * step( ${f(c.skirt.from)}, leafS ) * ${f(c.skirt.drop)} * min( 0.0, leafC.y - leafO.y ); // W34 C3: LEAF_MASS.skirt
   leafK *= mix( 1.0, leafSizeC, leafOpenC );
   // W32 C3: an East crown's clumps a little larger, their rims drawn in (EAST_RIM)
   leafK *= mix( 1.0, ${f(Tu.grow)}, vLeafEast );
   leafK *= ${f(l.grow)};
${n===1?``:`   leafK *= ${f(n)}; // W37 C3: the flowering bank's clumps grown into one mass (LEAF_BLOOM.grow)\n   leafWide = max( ${f(Bu.wide)}, ${f(Bu.reach)} / max( leafS, 0.1 ) ); leafC.xz = leafO.xz + ( leafC.xz - leafO.xz ) * leafWide; leafC.y = leafO.y + ( leafC.y - leafO.y ) * mix( 1.0, ${f(Bu.drop)}, step( leafC.y, leafO.y ) ); // W39 C3: the shrubs run into one bank on the ground (BLOOM_BANK)\n`}${ml(n!==1)}   // W35 C3: the castle side's species (LEAF_SPECIES)
   { vec3 leafSp = vec3( 1.0 );
    float leafH = leafHashV( vec3( floor( leafO.xz / ${f(d.cell)} ) + 0.5, 3.7 ) );
${[...d.kinds].reverse().map(e=>`    if ( leafH < ${f(e.upTo)} ) leafSp = vec3( ${e.tint.map(f).join(`, `)} );`).join(`
`)}
    leafSp *= 1.0 + ${f(d.vary)} * ( 2.0 * leafHashV( floor( leafO ) + 0.5 ) - 1.0 );
    vLeafTint = vec4( mix( vec3( 1.0 ), leafSp, leafBox * step( ${f(u.from)}, length( leafMI[ 1 ].xyz ) ) ), leafCone ); }
${bl(n!==1)}${Tl(n!==1)}${Vl(n!==1)}${Ul(n!==1)}   // W35 C3: a conifer's sprays keep their own place and size (CONIFER)
   if ( leafCone > 0.5 ) { leafK = max( leafConeW, ${f(uu.size)} ); leafC = leafC0; vLeafEast = 0.0; vLeafCastle = 0.0; vLeafTint.rgb = vec3( ${du.tint.map(f).join(`, `)} ); } }
  vec3 leafP = leafC + leafRight * leafCorner.x * leafCorner.z * leafS * leafK * leafWide + leafUpV * leafCorner.y * leafSy * mix( leafCorner.z * leafK, 1.0, leafCone );
  // W34 C3: where the corner stands in its crown, in the crown's own ellipsoid as the eye sees it; one place for every clump (LEAF_MASS)
  leafP += normalize( cameraPosition - leafMI[ 3 ].xyz ) * min( ${f(c.pull)} * leafS, ${f(c.pullMax)} );
  leafP += leafCone * ${f(du.stand)} * position.y * leafS * normalize( cameraPosition - leafMI[ 3 ].xyz );
  vec3 leafV = ( viewMatrix * vec4( leafP, 1.0 ) ).xyz;
  vec3 leafVO = ( viewMatrix * leafMI[ 3 ] ).xyz;
  vec2 leafPl = leafV.xy * leafVO.z / min( leafV.z, -0.1 ) - leafVO.xy; // along the eye's ray to the crown's own depth
  vLeafCr = vec3( leafPl / vec2( leafS * leafWide, mix( 0.5 * length( leafMI[ 1 ].xyz ) + 0.55 * leafSy, 1.1 * length( leafMI[ 1 ].xyz ), leafCone ) ), leafS );
  vLeafCr.y += w42Hung; // W42 C3: a hung birch clump shaded at the height it hangs from
  vLeafTree = step( ${f(u.from)}, length( leafMI[ 1 ].xyz ) );
  transformed = ( inverse( leafMI ) * vec4( leafP, 1.0 ) ).xyz;
  vLeafW = leafMI[ 3 ].xyz + leafRight * leafPl.x + leafUpV * leafPl.y; vLeafUp = 0.6 * vLeafCr.y; vLeafUV = leafCorner.xy; vLeafSeed = fract( dot( leafC, vec3( 0.1373, 0.2711, 0.4193 ) ) ); }`),t.uniforms.uLeafNight=he,t.fragmentShader=t.fragmentShader.replace(`#include <common>`,`#include <common>
varying vec2 vLeafUV;
varying float vLeafSeed;
varying float vLeafCastle;
varying float vLeafEast;
varying float vLeafTree;
varying vec3 vLeafCr;
varying vec4 vLeafTint;
varying float vW46Row;
uniform float uLeafNight;
float leafAlpha = 1.0;
vec3 leafHash3( vec3 p ) { p = fract( p * vec3( 0.1031, 0.1030, 0.0973 ) ); p += dot( p, p.yxz + 33.33 ); return fract( ( p.xxy + p.yxx ) * p.zyx ); }
const mat3 leafTurn = mat3( 0.0, 0.8, 0.6, -0.8, 0.36, -0.48, -0.6, -0.48, 0.64 ); // the cells' lattice off the world's axes
vec4 leafCell( vec3 p, out vec3 id ) { // W34 C3: from the nearest cell's centre (xyz), and how far (w), in cells; the cell's own seeds. W35 C3 (both city baselines: the panorama's near crowns "hard angular facets"): the cells shade into each other, and one is let go before the lattice drops it, so no straight cut shows
 vec3 x = leafTurn * p + 0.3 * sin( p.yzx * 2.3 );
 vec3 b = floor( x - 0.5 );
 vec3 t = x - 0.5 - b;
 vec4 sum = vec4( 0.0 );
 vec3 ids = vec3( 0.0 );
 float all = 1e-30; // under every weight: at 1e-6 a place far from its cells faded to no cell, a pale or dark patch cut straight at the lattice
 for ( int k = 0; k < 8; k ++ ) {
  vec3 g = vec3( float( k & 1 ), float( ( k >> 1 ) & 1 ), float( k >> 2 ) );
  vec3 h = leafHash3( b + g );
  vec3 o = t - g - 0.9 * ( h - 0.5 );
  vec3 a = mix( 1.0 - t, t, g );
  float d = dot( o, o );
  float w = a.x * a.y * a.z * exp( -30.0 * d );
  sum += w * vec4( o, d );
  ids += w * h;
  all += w;
 }
 id = ids / all;
 sum /= all;
 return vec4( sum.xyz * leafTurn, sqrt( sum.w ) ); }`).replace(`#include <opaque_fragment>`,`diffuseColor.a *= leafAlpha;
#include <opaque_fragment>`).replace(`#include <color_fragment>`,`#include <color_fragment>
 // W18 night: a castle-side tree's lifted leaf colour (castleCanopyTone) back toward its night tone (CANOPY_NIGHT)
 diffuseColor.rgb *= mix( 1.0, ${f(1/nu.lift[1])}, vLeafCastle * clamp( uLeafNight, 0.0, 1.0 ) );
 // W34 C3: one family of greens (LEAF_FAMILY), and no glow after dark
 { float leafL = max( dot( diffuseColor.rgb, vec3( 0.2126, 0.7152, 0.0722 ) ), 1e-4 );
  vec3 leafHue = mix( diffuseColor.rgb / leafL, vec3( ${u.hue.map(f).join(`, `)} ), ${f(u.pull)} );
  leafHue = max( vec3( 0.0 ), mix( vec3( 1.0 ), leafHue, 1.0 / ( 1.0 - ${f($l.desat)} * vLeafTall ) ) ); // the tall crowns' later grey (TAPER.desat) made up
  float leafDark = clamp( uLeafNight, 0.0, 1.0 );
  diffuseColor.rgb = mix( diffuseColor.rgb, leafHue * ${f(u.lum)} * pow( leafL / ${f(u.lum)}, mix( ${f(u.spread)}, 1.0, smoothstep( ${f(u.far[0])}, ${f(u.far[1])}, length( vLeafW - cameraPosition ) ) ) ), vLeafTree * ( 1.0 - leafDark ) );
  diffuseColor.rgb *= mix( vec3( 1.0 ), vLeafTint.rgb, 1.0 - leafDark ); // W35 C3: LEAF_SPECIES, CONIFER.tint
  diffuseColor.rgb = mix( diffuseColor.rgb, vec3( leafL * ${f(u.night)} ), leafDark * ( 1.0 - vLeafCastle ) ); }`).replace(`#include <normal_fragment_maps>`,`#include <normal_fragment_maps>
 // W8 C3: a clump's leaves, its rim broken into smaller clumps where it is big enough on screen to show them (LEAF_CLUMP)
 { // W34 C3: the crown's own normal here, whichever clump is drawn (LEAF_MASS)
  float leafNz = sqrt( max( 0.06, 1.0 - dot( vLeafCr.xy, vLeafCr.xy ) ) );
  vec3 leafNc = normalize( vec3( vLeafCr.xy, leafNz ) );
  normal = leafNc;
  vec2 leafDir = vLeafUV / max( length( vLeafUV ), 1e-3 ); // W34 C3: every rim break by angle alone (LEAF_RIM)
  float leafR = length( vLeafUV ), leafPx = max( fwidth( leafR ), 1e-5 );
  float leafDetail = 1.0 - smoothstep( 1.0 / ${f(o.detailPx[1])}, 1.0 / ${f(o.detailPx[0])}, leafPx );
  vec3 leafQ = vec3( leafDir * ${f(o.scale)}, vLeafSeed * 37.0 );
  float leafCut = 0.75 * leafNoise( leafQ ) + 0.25 * leafNoise( leafQ * 2.7 + 5.1 );
  leafR -= ( 1.0 - smoothstep( 1.0 / ${f(l.detailPx[1])}, 1.0 / ${f(l.detailPx[0])}, leafPx ) ) * ${f(l.teeth)} * ( leafNoise( vec3( leafDir * ${f(l.scale)}, vLeafSeed * 29.0 ) ) - 0.5 );
  // W19 C3: a near castle-side clump's rim cut shallower (CANOPY_CLUMPS.ragged) and finely frayed (CANOPY_CLUMPS.fray), folded into the
  // cut and the radius so the W8 cut itself reads as before (full suite: waverley-city-w4 and -w8-fabric pin its form)
  { float leafCastleNear = vLeafCastle * ( 1.0 - smoothstep( 1.0 / ${f(Au.leaf.detailPx[1])}, 1.0 / ${f(Au.leaf.detailPx[0])}, leafPx ) );
   leafCut = 0.5 + ( leafCut - 0.5 ) * mix( 1.0, ${f(Au.ragged)}, leafCastleNear );
   leafR -= leafCastleNear * ${f(Au.fray.amp)} * ( leafNoise( vec3( leafDir * ${f(Au.fray.scale)}, vLeafSeed * 17.0 + 4.4 ) ) - 0.5 ); }
  // W31 C3: the East gardens' near crowns' rims frayed into leaves, no smooth blob outline (EAST_FRAY)
  { float leafEastNear = vLeafEast * ( 1.0 - smoothstep( 1.0 / ${f(Au.leaf.detailPx[1])}, 1.0 / ${f(Au.leaf.detailPx[0])}, leafPx ) );
   leafR -= leafEastNear * ${f(r.fray)} * ( leafNoise( vec3( leafDir * ${f(wu.scale)}, vLeafSeed * 23.0 + 1.7 ) ) - 0.5 ); }
  // W32 C3: the East crowns' far clumps frayed too, down to a few px (EAST_RIM.detailPx)
  { float leafEastFar = vLeafEast * ( 1.0 - smoothstep( 1.0 / ${f(Tu.detailPx[1])}, 1.0 / ${f(Tu.detailPx[0])}, leafPx ) ) * smoothstep( 1.0 / ${f(Au.leaf.detailPx[1])}, 1.0 / ${f(Au.leaf.detailPx[0])}, leafPx );
   leafR -= leafEastFar * ${f(r.fray)} * ( leafNoise( vec3( leafDir * ${f(wu.scale)}, vLeafSeed * 23.0 + 1.7 ) ) - 0.5 ); }
  // W20 C3: the rim soft, not a discard's stair-step: coverage ramps over LEAF_SOFT.px pixels across the old cut (alphaToCoverage)
  { float leafE = 1.0 - leafR + leafDetail * ${f(r.ragged)} * ( leafCut - 0.5 ) - ${f(o.edge)};
   leafE = mix( leafE, min( leafE - ${f(r.inset)}, ${f(Tu.max)} - length( vLeafUV ) ), vLeafEast );
   leafE = min( leafE - ${f(l.edge)} * leafDetail * ( 1.0 - vLeafEast ), ${f(l.max)} - length( vLeafUV ) ); // W34 C3: no rim past its quad, whose edge would cut it straight (LEAF_RIM). W32 C3: an East clump's rim inside its quad, round (EAST_RIM)
   // W35 C3: a conifer's spray, a tent of boughs drooping to a ragged fringe (CONIFER)
   if ( vLeafTint.w > 0.5 ) {
    vec3 leafT = vec3( vLeafUV * vec2( 5.5, 2.5 ), vLeafSeed * 31.0 );
    float leafJ = 0.6 * leafNoise( leafT ) + 0.4 * leafNoise( leafT * 2.3 + 4.0 ) - 0.5;
    leafE = min( 0.06 + 0.44 * ( 1.0 - vLeafUV.y ) - abs( vLeafUV.x ) + 0.3 * leafJ, vLeafUV.y + 0.5 + 0.35 * abs( vLeafUV.x ) + 0.7 * leafJ );
    leafE = min( leafE, ${f(l.max)} - max( abs( vLeafUV.x ), abs( vLeafUV.y ) ) );
    diffuseColor.rgb *= mix( ${f(du.shade[1])}, ${f(du.shade[0])}, smoothstep( -0.7, 0.4, vLeafUV.y + 0.3 * leafJ ) );
   }
   leafAlpha = clamp( 0.5 + leafE / ( max( ${f(ju.px)} * smoothstep( ${f(ju.radiusPx[0])}, ${f(ju.radiusPx[1])}, 1.0 / leafPx ), 1e-3 ) * leafPx ), 0.0, 1.0 ); // own capture (p1c): over fwidth( leafE ), the rim noise's own slope, a far crown's small clumps went half see-through (the overview's woods washed out); over the clump radius's span of a pixel the ramp stays px wide
   if ( leafAlpha <= 0.0 ) discard; }
  // W19 C3: a castle-side tree's clumps lit on top, its underside shaded, the near trees' leaves (CANOPY_CLUMPS)
  if ( vLeafCastle > 0.5 ) {
   diffuseColor.rgb *= mix( ${f(s.gain)}, 1.0, clamp( uLeafNight, 0.0, 1.0 ) ) * mix( ${f(s.self)}, 1.0, smoothstep( -0.9, 0.7, vLeafCr.y ) ) * mix( ${f(s.under[0])}, 1.0, smoothstep( ${f(s.under[1])}, ${f(s.under[2])}, vLeafUp ) );
   float leafNear = 1.0 - smoothstep( 1.0 / ${f(s.leaf.detailPx[1])}, 1.0 / ${f(s.leaf.detailPx[0])}, leafPx );
   diffuseColor.rgb *= mix( 1.0, mix( ${f(s.leaf.shade[0])}, ${f(s.leaf.shade[1])}, 0.6 * leafNoise( vLeafW / ${f(s.leaf.world[0])} + 6.3 ) + 0.4 * leafNoise( vLeafW / ${f(s.leaf.world[1])} + 2.9 ) ), leafNear );
   leafBumpK = mix( 1.0, ${f(s.bump)}, leafNear );
   // W32 C3: the crown's lit masses and shaded hollows, running across its clumps (W34), by day only (CROWN_LOBES_TONE)
   { float leafLobe = smoothstep( ${f(Eu.at[0])}, ${f(Eu.at[1])}, leafNoise( vLeafW / ${f(Eu.cell)} + 5.7 ) );
    diffuseColor.rgb *= mix( vec3( 1.0 ), mix( vec3( ${f(Eu.shade)} ), ${f(Eu.lit)} * vec3( ${Eu.tint.map(f).join(`, `)} ), leafLobe ), 1.0 - clamp( uLeafNight, 0.0, 1.0 ) ); }
   diffuseColor.rgb *= mix( 1.0, ${f(s.nearGain)}, leafNear * ( 1.0 - clamp( uLeafNight, 0.0, 1.0 ) ) ); // the gains by day only (W18 night tone)
   // W27 pass 2 C3: the crown's sun half lit yellow-green, the far half shaded, by day only (CROWN_HALVES)
 #if NUM_DIR_LIGHTS > 0
   { float leafHalf = smoothstep( ${f(ku.at[0])}, ${f(ku.at[1])}, dot( leafNc.xy, normalize( directionalLights[ 0 ].direction.xy + vec2( 0.0, 1e-4 ) ) ) );
    diffuseColor.rgb *= mix( vec3( 1.0 ), mix( vec3( ${f(ku.shade)} ), ${f(ku.lit)} * vec3( ${ku.tint.map(f).join(`, `)} ), leafHalf ), 1.0 - clamp( uLeafNight, 0.0, 1.0 ) ); }
 #endif
${Dl()}   // own capture (p1): the world mottle (leafBreakup's LEAF_BREAKUP.shade) out again where the leaves show: no smear
   { float leafM = 0.6 * leafNoise( vLeafW / ${f(mu.clump)} ) + 0.4 * leafNoise( vLeafW / ${f(mu.clump*.42)} + 7.3 );
    diffuseColor.rgb /= mix( 1.0, mix( ${f(mu.shade[0])}, ${f(mu.shade[1])}, leafM ), leafNear ); }
  }
${Gl()}  // W34 C3: the crown's boughs, sprays and leaves, on its own ellipsoid (LEAF_MASS)
  { float leafM1 = max( length( dFdx( vLeafW ) ), 1e-4 );
   vec3 leafP3 = vLeafW + vec3( viewMatrix[ 0 ][ 2 ], viewMatrix[ 1 ][ 2 ], viewMatrix[ 2 ][ 2 ] ) * leafNz * vLeafCr.z;
   vec3 leafId = vec3( 0.5 );
   float leafCalm = ${$c(`vLeafW`)}; // W38: the panorama's near crowns calmer (waverley-w38-calton.ts WAVERLEY_W38_LEAF_CALM)
   float leafKs = smoothstep( ${f(c.px[0])}, ${f(c.px[1])}, ${f(c.bough.cell)} / leafM1 );
   vec4 leafCl = leafCell( leafP3 / ${f(c.bough.cell)}, leafId );
   normal = normalize( normal + ${f(c.bough.bump)} * leafKs * leafCalm * ( mat3( viewMatrix ) * leafCl.xyz ) );
   diffuseColor.rgb *= mix( 1.0, mix( ${f(c.bough.lit)}, ${f(c.bough.dark)}, smoothstep( 0.25, 0.8, leafCl.w ) ) * ( 1.0 + ${f(c.bough.top)} * leafCl.y ), leafKs * leafCalm );
${c.sprays.map((e,t)=>`   leafKs = smoothstep( ${f((e<.2?c.finePx:c.px)[0])}, ${f((e<.2?c.finePx:c.px)[1])}, ${f(e)} / leafM1 );
   if ( leafKs > 0.0 ) {
    leafCl = leafCell( ( leafP3 + 0.4 * leafCl.xyz ) * vec3( 1.0, 1.4, 1.0 ) / ${f(e)}, leafId );
    normal = normalize( normal + ${f(c.tilt*c.amp[t])} * leafKs * leafCalm * ( leafId - 0.5 ) );
    diffuseColor.rgb *= mix( 1.0, mix( ${f(c.tone[0])}, ${f(c.tone[1])}, leafId.y ), leafKs * leafCalm * ${f(c.amp[t])} );
   }
`).join(``)}   leafBumpK = min( leafBumpK, ${f(s.bump)} ); }
  }`)},e.customProgramCacheKey=()=>`${a}+${Su}${t?`-tight`:``}${n===1?``:`-grow${n}`}`,ll(e)}var Ru={grow:1.45,cell:1.3,cut:.6,soft:.3,area:.2,tone:[.96,.9,.82],pink:[.95,.88,.84],gain:1,peak:.65,dense:[.6,1],lift:2.8,tint:[1.08,1.04,.8]},zu={cell:1.7,group:5,cut:.7,soft:.12,up:[-.1,.25],peak:.85,tone:[.97,.96,.92]},Bu={wide:1.5,reach:2.4,drop:1.6,base:.5,top:1.1,at:[.15,.7],bloomFrom:[.4,.65]},Vu=`waverley-leaf-bloom`;function Hu(e){let t=e.onBeforeCompile,n=e.customProgramCacheKey(),r=Ru,i=e=>e.toFixed(3);return e.onBeforeCompile=(n,a)=>{t.call(e,n,a),n.vertexShader=n.vertexShader.replace(`#include <common>`,`#include <common>
varying vec2 vBloomFoot;`).replace(`#include <fog_vertex>`,`#include <fog_vertex>
 #ifdef USE_INSTANCING
 { mat4 bloomMI = modelMatrix * instanceMatrix; float bloomHy = length( bloomMI[ 1 ].xyz ); vBloomFoot = vec2( bloomMI[ 3 ].y - bloomHy, 1.8 * bloomHy ); }
 #else
 vBloomFoot = vec2( 0.0, 1.0 );
 #endif`),n.fragmentShader=n.fragmentShader.replace(`#include <common>`,`#include <common>
varying vec2 vBloomFoot;`).replace(`#include <normal_fragment_maps>`,`#include <normal_fragment_maps>
 // W32 C3: the shrubs' sunlit mid-green leaves by day, and blossom heads over them (LEAF_BLOOM)
 { float bloomDay = 1.0 - clamp( uLeafNight, 0.0, 1.0 );
  diffuseColor.rgb *= mix( vec3( 1.0 ), ${i(r.lift)} * vec3( ${r.tint.map(i).join(`, `)} ), bloomDay );
  // W39 C3: one bank, dark at its foot, lit on its upper face (BLOOM_BANK)
  float bloomH = clamp( ( vLeafW.y - vBloomFoot.x ) / max( vBloomFoot.y, 1e-3 ), 0.0, 1.0 );
  diffuseColor.rgb *= mix( 1.0, mix( ${i(Bu.base)}, ${i(Bu.top)}, smoothstep( ${i(Bu.at[0])}, ${i(Bu.at[1])}, bloomH ) ), bloomDay );
  float bloomN = leafNoise( vLeafW / ${i(r.cell)} + 2.3 );
  float bloomK = ${i(r.peak)} * smoothstep( ${i(r.cut)}, ${i(r.cut+r.soft)}, bloomN ) * mix( ${i(r.dense[0])}, ${i(r.dense[1])}, vLeafSeed ) * smoothstep( ${i(Bu.bloomFrom[0])}, ${i(Bu.bloomFrom[1])}, bloomH ) * bloomDay;
  vec3 bloomTone = mix( vec3( ${r.tone.map(i).join(`, `)} ), vec3( ${r.pink.map(i).join(`, `)} ), step( 0.5, fract( vLeafSeed * 7.0 ) ) );
  diffuseColor.rgb = mix( diffuseColor.rgb, ${i(r.gain)} * pow( bloomTone, vec3( 2.2 ) ), bloomK );
  // W37 C3: sparse white trusses on the bank's upper face (LEAF_TRUSS)
  float trussK = ${i(zu.peak)} * smoothstep( ${i(zu.cut)}, ${i(zu.cut+zu.soft)}, leafNoise( vLeafW / ${i(zu.cell)} + 8.1 ) ) * smoothstep( 0.35, 0.6, leafNoise( vLeafW / ${i(zu.group)} + 2.2 ) ) * smoothstep( ${i(zu.up[0])}, ${i(zu.up[1])}, vLeafUp ) * smoothstep( ${i(Bu.bloomFrom[0])}, ${i(Bu.bloomFrom[1])}, bloomH ) * bloomDay;
  diffuseColor.rgb = mix( diffuseColor.rgb, pow( vec3( ${zu.tone.map(i).join(`, `)} ), vec3( 2.2 ) ), trussK );
${xl()}${Ol()} }`)},e.customProgramCacheKey=()=>`${n}+${Vu}-w39`,e}var Uu=[{rgb:[.24,.2,.16],share:.6},{rgb:[.34,.31,.26],share:.28},{rgb:[.78,.76,.7],share:.12}];function Wu(e,t){let n=0,r=Uu[0].share;for(;n<Uu.length-1&&e>=r;)r+=Uu[++n].share;let[i,a,o]=Uu[n].rgb;return t.setRGB(i,a,o,P)}var Gu={night:.3},Ku={from:.57,cell:.22,stretch:4,cut:.38,dark:.45};function qu(e){let t=e.onBeforeCompile,n=e.customProgramCacheKey();return e.onBeforeCompile=(n,r)=>{t.call(e,n,r),n.uniforms.uBarkNight=he;let i=Ku,a=e=>e.toFixed(3);n.vertexShader=n.vertexShader.replace(`#include <common>`,`#include <common>
varying vec3 vBarkW;`).replace(`#include <begin_vertex>`,`#include <begin_vertex>
 { vec4 barkW = vec4( transformed, 1.0 );
 #ifdef USE_INSTANCING
  barkW = instanceMatrix * barkW;
 #endif
  vBarkW = ( modelMatrix * barkW ).xyz; }`),n.fragmentShader=n.fragmentShader.replace(`#include <common>`,`#include <common>
uniform float uBarkNight;
varying vec3 vBarkW;
float barkHash( vec3 p ) { p = fract( p * 0.3183099 + 0.1 ); p *= 17.0; return fract( p.x * p.y * p.z * ( p.x + p.y + p.z ) ); }
float barkNoise( vec3 x ) { vec3 i = floor( x ), f = fract( x ); f = f * f * ( 3.0 - 2.0 * f );
 return mix( mix( mix( barkHash( i ), barkHash( i + vec3( 1, 0, 0 ) ), f.x ), mix( barkHash( i + vec3( 0, 1, 0 ) ), barkHash( i + vec3( 1, 1, 0 ) ), f.x ), f.y ),
  mix( mix( barkHash( i + vec3( 0, 0, 1 ) ), barkHash( i + vec3( 1, 0, 1 ) ), f.x ), mix( barkHash( i + vec3( 0, 1, 1 ) ), barkHash( i + vec3( 1, 1, 1 ) ), f.x ), f.y ), f.z ); }`).replace(`#include <color_fragment>`,`#include <color_fragment>
 // W19 C3: the specimen birch's bark mottled with dark lenticels (BIRCH_MOTTLE); after dark the night grey below takes over
 { float barkPale = step( ${a(i.from)}, dot( diffuseColor.rgb, vec3( 0.2126, 0.7152, 0.0722 ) ) );
  float barkN = barkNoise( vec3( vBarkW.x * ${a(i.stretch)}, vBarkW.y, vBarkW.z * ${a(i.stretch)} ) / ${a(i.cell)} );
  diffuseColor.rgb *= mix( 1.0, mix( ${a(i.dark)}, 1.0, smoothstep( ${a(i.cut-.08)}, ${a(i.cut+.08)}, barkN ) ), barkPale ); }
 diffuseColor.rgb = mix( diffuseColor.rgb, vec3( dot( diffuseColor.rgb, vec3( 0.2126, 0.7152, 0.0722 ) ) * ${Gu.night.toFixed(3)} ), clamp( uBarkNight, 0.0, 1.0 ) );`)},e.customProgramCacheKey=()=>`${n}+waverley-bark-night`,e}var Ju={line:[[92,67.6],[100,68],[128,75],[160,73],[170,52],[200,38],[240,30],[290,14],[320,0]],floor:12,slab:20,taper:10,parapet:1,parapetDepth:.35,piece:4,cope:.2,copeOut:.12,trackClear:2.4,apron:25},Yu=(e,t)=>{let n=!1;for(let r=0,i=t.length-1;r<t.length;i=r++)t[r][1]>e[1]!=t[i][1]>e[1]&&e[0]<(t[i][0]-t[r][0])*(e[1]-t[r][1])/(t[i][1]-t[r][1])+t[r][0]&&(n=!n);return n};function Xu(e,t){let n=Ju.line,r=1/0,i=0;for(let a=0;a+1<n.length;a++){let o=n[a],s=n[a+1],c=s[0]-o[0],l=s[1]-o[1],u=c*c+l*l,d=Math.max(0,Math.min(1,((e-o[0])*c+(t-o[1])*l)/u)),f=o[0]+c*d,p=o[1]+l*d,m=Math.hypot(e-f,t-p);m<r&&(r=m,i=c*(t-o[1])-l*(e-o[0])>=0?m:-m)}let a=Ju.taper,o=n[0][0],s=n.at(-1)[0],c=Math.min(e-o,s-e),l=c<=0?0:c>=a?1:c/a*(c/a)*(3-2*c/a);return{s:i,w:i<-60||i>Ju.slab+16?0:l}}function Zu(e,t){let n=Ju,r=Br.ground;return(i,a)=>{let o=e.heightAt(i,a),{s,w:c}=Xu(i,a);return c===0?o:o+((s<=n.floor?r:Math.max(r,t.heightAt(i,a)))-o)*c}}var Qu=[.17,.17,.165];function $u(e,t,n=[]){let r=Ju,i=new we,a=new we({colored:!0,uv:!1}),o=Br.ground,s=r.line,c=[...Qu],l=e=>{let t=1/0;for(let[r,i]of n){let n=i[0]-r[0],a=i[1]-r[1],o=n*n+a*a,s=o?Math.max(0,Math.min(1,((e[0]-r[0])*n+(e[1]-r[1])*a)/o)):0;t=Math.min(t,Math.hypot(e[0]-r[0]-s*n,e[1]-r[1]-s*a))}return t},u=0;for(let n=0;n+1<s.length;n++){let d=s[n],f=s[n+1],p=Math.hypot(f[0]-d[0],f[1]-d[1]),m=[(f[0]-d[0])/p,(f[1]-d[1])/p],h=[-m[1],m[0]],g=Math.max(1,Math.round(p/r.piece)),_=p/g,v=Math.atan2(-m[1],m[0]);for(let n=0;n<g;n++,u+=_){let s=[d[0]+m[0]*_*n,d[1]+m[1]*_*n],f=[d[0]+m[0]*_*(n+1),d[1]+m[1]*_*(n+1)],p=[(s[0]+f[0])/2,(s[1]+f[1])/2];if([s,f,p].some(e=>t.some(t=>Yu(e,t))))continue;let g=(e,t)=>[e[0]+h[0]*t,e[1]+h[1]*t],{w:y}=Xu(p[0],p[1]),b=o+(Math.max(...[s,p,f].map(t=>{let n=g(t,r.slab);return e.heightAt(n[0],n[1])}))-o)*y+.05;if(b-o<.3)continue;let x=g(s,r.slab),S=g(f,r.slab),C=b+r.parapet;i.poly([[s[0],o,s[1]],[f[0],o,f[1]],[f[0],C,f[1]],[s[0],C,s[1]]],[[u,o],[u+_,o],[u+_,C],[u,C]],{normal:[-h[0],0,-h[1]]});let w=g(s,r.parapetDepth),T=g(f,r.parapetDepth);i.poly([[T[0],b,T[1]],[w[0],b,w[1]],[w[0],C,w[1]],[T[0],C,T[1]]],[[u+_,b],[u,b],[u,C],[u+_,C]],{normal:[h[0],0,h[1]]});let E=g(p,r.parapetDepth/2);i.box([E[0],C+r.cope/2,E[1]],[_+.02,r.cope,r.parapetDepth+2*r.copeOut],{rotY:v,skip:[`-y`,`+x`,`-x`]}),a.poly([[w[0],b,w[1]],[T[0],b,T[1]],[S[0],b,S[1]],[x[0],b,x[1]]],void 0,{normal:[0,1,0],color:c});let D=Math.max(0,Math.min(r.apron,...[s,p,f].map(e=>l(e)-r.trackClear)));if(D>.5){let e=g(s,-D),t=g(f,-D),n=o+.02;a.poly([[e[0],n,e[1]],[t[0],n,t[1]],[f[0],n,f[1]],[s[0],n,s[1]]],void 0,{normal:[0,1,0],color:c})}}}return{wall:i,paving:a}}var ed={cornice:1.45,skin:.65,flag:-2.5,tint:[.9,.83,.71]},td=new WeakMap;function nd(e,t,n){let r=I(df.panel),i=td.get(e);i||td.set(e,i=[]);for(let a=t;a<e.count;a++){if(![0,1,2].every(t=>Math.abs(e.colors[3*a+t]-r[t])<1e-6))continue;let t=e.positions[3*a+1]-n([e.positions[3*a],e.positions[3*a+2]]);(t<-.6||Math.abs(t-.05)<.03)&&i.push(a)}}function rd(e,t){for(let n of td.get(e)??[])t[2*n]===0&&t[2*n+1]===0&&(t[2*n+1]=ed.flag)}function id(){let e=e=>e.toFixed(4);return`
// waverley-band-w39-begin
if (abs(vPaintStone.x) < 0.001 && abs(vPaintStone.y-(${e(ed.flag)})) < 0.01) diffuseColor.rgb *= vec3(${ed.tint.map(e).join(`,`)});
// waverley-band-w39-end`}var ad={near:5,joint:.34,shade:.22,tone:.05,from:-1.5};function od(e,t){return e.map(({s:e})=>t.reduce((t,n)=>Math.abs(n-e)<Math.abs(t-e)?n:t,1/0)).map((t,n)=>Math.abs(t-e[n].s)<=ad.near?t:e[n].s)}function sd(e){let t=ad,n=e=>e.toFixed(4);return`
// waverley-bridge-w39-spans-begin
if (vPaintStone.y < -5.0 && vPaintStone.x > -0.25) {
 float w39S = -vPaintStone.y-10.0;
 float w39H = -10.0*vPaintStone.x-3.0;
 float w39D = 1e3;
 float w39I = 0.0;${[...e].sort((e,t)=>e-t).map(e=>`\n w39D = min(w39D,abs(w39S-${n(e)})); w39I += step(${n(e)},w39S);`).join(``)}
 float w39F = max(fwidth(w39S),1e-4);
 float w39On = step(w39H,${n(t.from)});
 float w39J = 1.0-smoothstep(${n(t.joint/2)}-0.5*w39F,${n(t.joint/2)}+0.5*w39F,w39D);
 diffuseColor.rgb *= w39On*(1.0+${n(t.tone)}*(2.0*fract(sin(w39I*17.31+2.3)*43758.5453)-1.0))+(1.0-w39On);
 diffuseColor.rgb *= mix(1.0,${n(t.shade)},w39J*w39On);
}
// waverley-bridge-w39-spans-end`}var cd={joint:.07,shade:.62,tone:.1,capDepth:.42};function ld(){let e=cd,t=e=>e.toFixed(4),n=Df.course,r=2.6*n;return`
// waverley-abutment-w39-begin
if (abs(vPaintStone.x-${t(n)}) < 0.001) {
 vec3 w39P = cameraPosition - vViewPosition*mat3(viewMatrix);
 vec3 w39N = normalize((vec4(vNormal,0.0)*viewMatrix).xyz);
 if (abs(w39N.y) < 0.5) {
  float w39R = (w39P.y-vPaintStone.y)/${t(n)};
  float w39Row = floor(w39R);
  float w39A = dot(w39P.xz,normalize(vec2(-w39N.z,w39N.x)))+${t(r/2)}*(w39Row-2.0*floor(0.5*w39Row));
  float w39K = floor(w39A/${t(r)});
  vec2 w39E = vec2(min(fract(w39A/${t(r)}),1.0-fract(w39A/${t(r)}))*${t(r)},min(fract(w39R),1.0-fract(w39R))*${t(n)});
  vec2 w39F = max(vec2(fwidth(w39A),fwidth(w39R)*${t(n)}),vec2(1e-4));
  vec2 w39L = 1.0-smoothstep(vec2(${t(e.joint/2)})-0.5*w39F,vec2(${t(e.joint/2)})+0.5*w39F,w39E);
  diffuseColor.rgb *= (1.0+${t(e.tone)}*(2.0*fract(sin(dot(vec2(w39Row,w39K),vec2(41.3,289.1)))*43758.5453)-1.0))*mix(1.0,${t(e.shade)},max(w39L.x,w39L.y));
 }
}
// waverley-abutment-w39-end`}var ud={along:[-4.62,1.42],lip:[.31,.57],proud:.18,shade:[.62,.8],shadeProud:.07,colour:14077368,shadow:3880238};function dd(e){let t=.24+Af.proud,n=(t,n)=>e.at(t,-n/e.width(t)),r=n(0,t),i=n(1,t),a=_c([i[0]-r[0],0,i[1]-r[1]]),o=n(0,t+1),s=[-a[2],0,a[0]];s[0]*(o[0]-r[0])+s[2]*(o[1]-r[1])<0&&(s=[a[2],0,-a[0]]);let c=Math.hypot(i[0]-r[0],i[1]-r[1]);return{at:e=>[r[0]+a[0]*e*c,r[1]+a[2]*e*c],ax:a,out:s}}function fd(e,t,n){let r=ud,i=dd(t),a=e.count,[o,s]=r.along,c=n(t.at(0,.5)),l=Math.hypot(...(()=>{let e=i.at(0),t=i.at(1);return[t[0]-e[0],t[1]-e[1]]})()),u=i.at((o+s)/2);for(let[[t,n],a,d]of[[r.lip,r.proud,r.colour],[r.shade,r.shadeProud,r.shadow]]){let f=(a-.05)/2,p=c-(t+n)/2,m=e.count;yc(e,[u[0]+i.out[0]*f,p,u[1]+i.out[2]*f],i.ax,[0,1,0],i.out,[(s-o)*l/2,(n-t)/2,(a+.05)/2],I(d)),d===r.colour&&Nf(e,m,i.out,Sf.lean.stone)}return{from:a,to:e.count}}var pd={moon:.55,grey:.85,warm:[1,.95,.86],reach:3.6,fall:1.4,gain:.12,colour:[1,.8,.6]};function md(e){let t=pd,n=e=>e.toFixed(4),r=e=>`vec3(${e.map(n).join(`,`)})`;return`
// waverley-girder-night-w39-begin
if (vPaintStone.y < -5.0 && vPaintStone.x > -0.25) {
 float w39H = -10.0*vPaintStone.x-3.0;
 float w39M = mix(1.0,${n(t.moon)},uStationLampLevel);
 float w39G = ${n(t.grey)}*uStationLampLevel;
 reflectedLight.directDiffuse = w39M*mix(reflectedLight.directDiffuse,dot(reflectedLight.directDiffuse,vec3(0.2126,0.7152,0.0722))*${r(t.warm)},w39G);
 reflectedLight.indirectDiffuse = w39M*mix(reflectedLight.indirectDiffuse,dot(reflectedLight.indirectDiffuse,vec3(0.2126,0.7152,0.0722))*${r(t.warm)},w39G);
 float w39Pool = 0.0;${e.map(([e,r],i)=>`\n vec2 w39L${i} = vStationLampWorld.xz-vec2(${e.toFixed(2)},${r.toFixed(2)}); w39Pool += exp(-dot(w39L${i},w39L${i})/${n(t.reach**2)});`).join(``)}
 w39Pool = min(w39Pool,1.0)*exp(-max(0.0,-w39H-${n(ed.cornice)})/${n(t.fall)});
 totalEmissiveRadiance += uStationLampLevel*${r(t.colour)}*diffuseColor.rgb*${n(t.gain)}*w39Pool;
}
// waverley-girder-night-w39-end`}var hd={top:.95,grade:[.1,.7]},gd=()=>{let e=ap.opacity,t=e*(1-ap.night);return`diffuseColor.a=max(diffuseColor.a,${hd.top.toFixed(3)}*vShadeAlpha*(1.0-smoothstep(${hd.grade.map(e=>e.toFixed(3)).join(`,`)},vColor.r))*clamp((opacity-${t.toFixed(4)})/${(e-t).toFixed(4)},0.0,1.0));`},_d={frame:.1,base:.08,sill:.06,shadowTop:.11,shadowSide:.1};function vd(e,t,n,r,i,a){let o=Mf,s=Sf,c=_d,l=r?1:-1,u=-ed.skin,d=s.parapet-s.coping,f=t.at(t.length/2,0),p=t.at(t.length/2,1),m=_c(r?[p[0]-f[0],0,p[1]-f[1]]:[f[0]-p[0],0,f[1]-p[1]]),h=(e,i,a)=>{let[o,s]=t.at(e,r+l*i/t.width(e));return[o,n([o,s])+a,s]},g=(t,n,r,i,a,o)=>{n-t>.001&&i-r>1e-4&&e.poly([h(t,o,r),h(n,o,r),h(n,o,i),h(t,o,i)],void 0,{facing:m,color:I(a)})},_=(e,t,n,r,i)=>{g(e,t,n,Math.min(r,o.split),i,o.out),g(e,t,Math.max(n,o.split),r,i,o.upper)},v=[],y=e.count,b=Af.along,x=o.pilaster/2+c.frame;for(let e=0;e<=i;e++){let n=e*a;_(Math.max(b,n-x),Math.min(t.length,n+x),u,d,o.stone)}for(let t=0;t<i;t++){let n=Math.max(b,t*a+x),r=(t+1)*a-x;if(r-n<1)continue;let i=u+o.base+c.base,s=i+c.sill,l=o.rail-c.shadowTop;_(n,r,o.rail,d,o.lit),_(n,r,u,i,o.lit),_(n,r,i,s,o.lit),_(n+c.shadowSide,r,s,l,o.panel),v.push([n,r,l,o.rail],[n,n+c.shadowSide,s,l]);{let t=o.split,i=[h(n-x,o.out,t),h(r+x,o.out,t),h(r+x,o.upper,t),h(n-x,o.upper,t)];e.poly(i,void 0,{facing:[0,1,0],color:I(o.stone)})}}Nf(e,y,m,s.lean.stone);for(let[e,t,n,r]of v)_(e,t,n,r,o.shade)}var yd={top:.31,maroon:6176058,edge:9202278,night:.85},bd=new WeakMap;function xd(e,t){for(let n of bd.get(e)??[])t.fill(yd.night,n,n+4)}function Sd(e,t,n){let r=bd.get(e);r||bd.set(e,r=[]);for(let e=0;e<n;e++)for(let n of[7,11])r.push(t+(e*12+n)*4);let i=I(yd.maroon),a=I(yd.edge),o=3*(t+36),s=[e.colors[o],e.colors[o+1],e.colors[o+2]];for(let r=0;r<n;r++)for(let n of[6,7,8,10,11])for(let o=0;o<4;o++){let c=3*(t+(r*12+n)*4+o),l=n===8?s:n===7||n===11?a:i;e.colors[c]=l[0],e.colors[c+1]=l[1],e.colors[c+2]=l[2]}}var Cd=new WeakMap,wd={girder:13283738,plate:13283739,stiffener:10522496,lean:.24},Td={web:.35,edge:.3};function Ed(e,t,n,r){let i=Cd.get(e);i||Cd.set(e,i=new Map);let a=Td;for(let e=0;e<n;e++)for(let[n,r]of[[9,a.web],[7,a.edge],[11,a.edge]])for(let a=0;a<4;a++)i.set(t+(e*12+n)*4+a,r);for(let t=r;t<e.count;t++)i.set(t,a.web)}var Q=e=>e.toFixed(4),Dd={tops:.45,under:1.8,gain:1.2,block:1.25,edge:.1,margin:.55,low:.65,tone:.2,rough:.12,cell:.22,joint:1.35,streak:.55,run:3,dark:[0,.3],soot:.82,light:[.8,1.15],tint:[.985,1,1.03],fade:[.08,.2]},Od={cyma:[.5,1.2],corona:1.4,blocking:.8,shadow:[.14,.6]};function kd(e,t){return uf.piers.map(([n,r])=>{let i=(n+r)/2,a=e.at(i,.5),o=[0,1].map(n=>t(e.at(i,n))+uf.parapet+ff.shaft);return{c:a,along:(r-n)/2+.3,across:e.width(i)/2+1.2,cap:o}})}function Ad(e,t,n){let r=Dd,i=Od,a=ff,o=e=>`fract(sin(dot(${e},vec2(127.1,311.7)))*43758.5453)`;return`
// north-bridge-w39-begin
{
 vec3 w39W = cameraPosition - vViewPosition*mat3(viewMatrix);
 vec3 w39N = normalize((vec4(vNormal,0.0)*viewMatrix).xyz);
 if (abs(vPaintStone.x-${Q(a.fine)}) < 0.005) {
  // the shaft: rock-faced blocks, streaked, in the stone's own grey
  vec3 w39C = vec3(dot(diffuseColor.rgb,vec3(0.2126,0.7152,0.0722)))*vec3(${r.tint.map(Q).join(`,`)});
  // the sunk joints (NORTH_PIER.jointColour) a step lighter, so the courses read as stones, not stripes
  w39C *= mix(1.0,${Q(r.joint)},1.0-step(0.003,length(vColor.rgb-vec3(${I(a.jointColour).map(Q).join(`,`)}))));
  if (w39N.y > 0.5) w39C *= ${Q(r.tops)};
  else if (w39N.y < -0.5) w39C *= ${Q(r.under)};
  else if (abs(w39N.y) < 0.5) {
   float w39Rows = (w39W.y-vPaintStone.y)/${Q(a.fine)};
   float w39Row = floor(w39Rows);
   float w39V = fract(w39Rows);
   float w39A = dot(w39W.xz,normalize(vec2(-w39N.z,w39N.x)+vec2(0.00001,0.0)));
   float w39F = max(max(fwidth(w39A),fwidth(w39W.y)),1e-4);
   float w39Fine = 1.0-smoothstep(${Q(r.fade[0])},${Q(r.fade[1])},w39F);
   float w39B = w39A/${Q(r.block)}+0.5*(w39Row-2.0*floor(w39Row/2.0));
   float w39K = floor(w39B);
   float w39U = fract(w39B);
   vec2 w39Id = vec2(w39Row,w39K);
   float w39Edge = min(min(w39U,1.0-w39U)*${Q(r.block)},min(w39V,1.0-w39V)*${Q(a.fine)});
   float w39Face = mix(${Q(r.margin)},1.0,smoothstep(0.0,${Q(r.edge)},w39Edge))*mix(${Q(r.low)},1.0,smoothstep(0.05,0.6,w39V));
   vec2 w39G = vec2(w39A,w39W.y)/${Q(r.cell)};
   vec2 w39I = floor(w39G);
   vec2 w39T = fract(w39G);
   w39T = w39T*w39T*(3.0-2.0*w39T);
   float w39Rough = mix(mix(${o(`w39I`)},${o(`w39I+vec2(1.0,0.0)`)},w39T.x),mix(${o(`w39I+vec2(0.0,1.0)`)},${o(`w39I+vec2(1.0,1.0)`)},w39T.x),w39T.y)-0.5;
   float w39Tone = 1.0+${Q(r.tone)}*(2.0*${o(`w39Id+vec2(3.1,7.7)`)}-1.0);
   float w39Col = floor(w39A/${Q(r.streak)});
   float w39S = ${o(`vec2(w39Col,floor(w39Row/${Q(r.run)})+17.0)`)};
   float w39Streak = w39S < ${Q(r.dark[0])} ? 1.0 : (w39S < ${Q(r.dark[1])} ? ${Q(r.soot)} : mix(1.0,${Q(r.light[1])},step(${Q(r.light[0])},w39S)));
   w39C *= mix(1.0,${Q(r.gain)}*w39Face*(1.0+${Q(2*r.rough)}*w39Rough),w39Fine)*w39Tone*w39Streak;
  }
  diffuseColor.rgb = w39C;
 }${e.map((e,r)=>`
 {
  vec2 w39D${r} = w39W.xz-vec2(${Q(e.c[0])},${Q(e.c[1])});
  float w39S${r} = dot(w39D${r},vec2(${t.map(Q).join(`,`)}));
  float w39T${r} = dot(w39D${r},vec2(${n.map(Q).join(`,`)}));
  if (abs(w39S${r}) < ${Q(e.along)} && abs(w39T${r}) < ${Q(e.across)} && abs(w39N.y) < 0.5) {
   float w39H = w39W.y-(w39T${r} > 0.0 ? ${Q(e.cap[0])} : ${Q(e.cap[1])});
   // the cap: the cyma under the corona in its shadow, lit at its foot; the corona lit; the blocking recessive
   float w39M = 1.0;
   if (w39H > 0.0 && w39H < ${Q(a.lip)}) w39M = mix(${Q(i.cyma[1])},${Q(i.cyma[0])},smoothstep(0.03,${Q(a.lip-.03)},w39H));
   else if (w39H >= ${Q(a.lip)} && w39H < ${Q(a.cornice-a.fillet)}) w39M = ${Q(i.corona)};
   else if (w39H >= ${Q(a.cornice+.01)} && w39H < ${Q(a.cornice+a.blocking+.01)}) w39M = ${Q(i.blocking)};
   if (abs(vPaintStone.x-${Q(a.fine)}) >= 0.005) diffuseColor.rgb *= w39M;
   // the cap's shadow under the bed mould, on the shaft's top and the wave-26 shadow strip alike
   if (w39H < ${Q(-a.bed[0])} && w39H > ${Q(-a.bed[0]-i.shadow[0])}) diffuseColor.rgb *= ${Q(i.shadow[1])};
  }
 }`).join(``)}
}
// north-bridge-w39-end`}var jd=new WeakMap;function Md(e,t,n,r,i){let a=jd.get(e);a||jd.set(e,a=[]);let o=[0];for(let e=1;e<=r;e++){let t=n[e-1][9],r=n[e][9];o.push(o[e-1]+Math.hypot(r[0]-t[0],r[1]-t[1],r[2]-t[2]))}for(let e=0;e<r;e++){let n=t+(e*12+9)*4;a.push([n,1,100+o[e]],[n+1,0,100+o[e]],[n+2,0,100+o[e+1]],[n+3,1,100+o[e+1]])}for(let t=i;t+3<e.count;t+=4)a.push([t,0,299],[t+1,0,301],[t+2,1,301],[t+3,1,299])}function Nd(e,t){for(let[n,r,i]of jd.get(e)??[])t[2*n]===0&&t[2*n+1]===0&&(t[2*n]=-.1-.3*r,t[2*n+1]=i)}var Pd={row:.1,pitch:.16,size:.035,head:1.22,shadow:.62,column:.5,edge:.03,fade:[.03,.06],line:.5,inset:1.6,rowPx:1};function Fd(){let e=Pd,t=uf.rib.depth-2*uf.rib.flangeDepth,n=(t,n,r)=>`
  {
   float r39D${r} = ${t};
   float r39Du${r} = ${n};
   float r39Lit${r} = smoothstep(-r39F,r39F,r39D${r})*(1.0-smoothstep(r39R-r39F,r39R+r39F,r39D${r}));
   float r39Shd${r} = smoothstep(-r39R-r39F,-r39R+r39F,r39D${r})*(1.0-smoothstep(-r39F,r39F,r39D${r}));
   float r39Dot${r} = 1.0-smoothstep(0.8*r39R,1.4*r39R,abs(r39Du${r}));
   r39M *= 1.0+r39Near*r39Dot${r}*(${Q(e.head-1)}*r39Lit${r}+${Q(e.shadow-1)}*r39Shd${r});
  }`,r=(t,n,r)=>`
  r39M *= 1.0-(1.0-r39Near)*${Q(1-e.line)}*(1.0-smoothstep(${Q(n/2)}*${r},${Q((n+1)/2)}*${r},abs(${t})));`;return`
// north-rib-w39-begin
if (vPaintStone.y > 99.0 && vPaintStone.y < 302.0 && vPaintStone.x < -0.09 && vPaintStone.x > -0.41) {
 float r39V = (-vPaintStone.x-0.1)/0.3*${Q(t)};
 float r39M = 1.0;
 if (vPaintStone.y < 298.0) {
  // the web: a row of rivets in from each flange
  float r39U = vPaintStone.y-100.0;
  float r39F = max(max(fwidth(r39U),fwidth(r39V)),1e-4);
  float r39R = max(${Q(e.size)},r39F);
  float r39Near = 1.0-smoothstep(${Q(e.fade[0])},${Q(e.fade[1])},r39F);
  float r39P = r39U-${Q(e.pitch)}*floor(r39U/${Q(e.pitch)}+0.5);${n(`r39V-${Q(e.row)}`,`r39P`,0)}${n(`r39V-${Q(t-e.row)}`,`r39P`,1)}
  // wave 40: the rows' width and inset in pixels up the web (fwidth of v alone: along a foreshortened rib u's pixel is far longer, and
  // taking it drew each row 3-4 px deep, the sunlit web 175 to 125 luma between them)
  float r39Fv = max(fwidth(r39V),1e-4);
  float r39Row = max(${Q(e.row)},${Q(e.inset)}*r39Fv);${r(`r39V-r39Row`,e.rowPx,`r39Fv`)}${r(`r39V-${Q(t)}+r39Row`,e.rowPx,`r39Fv`)}
 } else {
  // a cover strap: two columns of rivets, its north edge lit and its south edge shadowed; at range both edges joint lines
  float r39W = (vPaintStone.y-300.0)*0.2;
  float r39F = max(max(fwidth(r39W),fwidth(r39V)),1e-4);
  float r39R = max(${Q(e.size)},r39F);
  float r39Near = 1.0-smoothstep(${Q(e.fade[0])},${Q(e.fade[1])},r39F);
  float r39P = r39V-${Q(e.pitch)}*floor(r39V/${Q(e.pitch)}+0.5);${n(`${Q(.2*e.column)}-abs(r39W)`,`r39P`,2)}
  float r39E = 0.2-abs(r39W);
  float r39Edge = 1.0-smoothstep(${Q(e.edge)}-r39F,${Q(e.edge)}+r39F,r39E);
  float r39Fw = max(fwidth(r39W),1e-4);
  r39M *= 1.0+r39Near*r39Edge*(r39W < 0.0 ? ${Q(e.head-1)} : ${Q(e.shadow-1)});${r(`r39E-0.5*r39Fw`,1,`r39Fw`)}
 }
 diffuseColor.rgb *= r39M;
}
// north-rib-w39-end`}var Id={parts:3,post:.17,ring:[.05,.04],bevel:.035,bevelShade:.3,top:.17,ledge:.9,near:[.03,.045],minPx:2.4,seam:2,partPx:[3.5,4.5],front:.17,layers:[.115,.125,.145,.165],side:.7};function Ld(e,t=[0,1]){let n=Id,r=e=>`vec3(${e.map(Q).join(`,`)})`,i=e=>`(1.0-step(0.003,length(vColor.rgb-${r(I(e))})))`,a=n.post/2,o=a+n.ring[0],s=o+n.ring[1];return`
// north-parapet-w39-begin
if (vPaintStone.y > 500.0) {
 float p39Cm = floor((vPaintStone.y-995.0)/10.0);
 float p39L = p39Cm*0.01;
 float p39H = vPaintStone.y-1000.0-10.0*p39Cm;
 float p39U = -10.0*(vPaintStone.x+0.1);
 vec3 p39P = cameraPosition - vViewPosition*mat3(viewMatrix);
 float p39F = max(0.577*length(fwidth(p39P)),1e-4);
 vec3 p39N = normalize((vec4(vNormal,0.0)*viewMatrix).xyz);
 // wave 40: the bay's metres where the view ray meets the front plane (the post's face), from this face's own layer's depth; a lit
 // ledge top takes its layer's outer edge and the side toward the eye
 vec3 p39V = normalize(cameraPosition-p39P);
 vec2 p39Across = vec2(-${Q(t[1])},${Q(t[0])});
 p39Across *= dot(p39V.xz,p39Across) < 0.0 ? -1.0 : 1.0;
 float p39Hl = ${i(e.frame)}*${Q(n.layers[0])}+${i(e.border)}*${Q(n.layers[1])}+${i(e.red)}*${Q(n.layers[2])}+${i(e.panel)}*${Q(n.layers[3])};
 float p39Ue = p39U+clamp((${Q(n.front)}-p39Hl)/max(dot(p39V.xz,p39Across),0.05),0.0,1.0)*dot(p39V.xz,vec2(${Q(t[0])},${Q(t[1])}));
 float p39Third = p39L/${Q(n.parts)};
 float p39K = floor(p39Ue/p39Third+0.5);
 float p39Ke = floor(p39U/p39Third+0.5);
 // the ray passes the post's side between the front plane and this face: the face shows the post's side
 float p39Cross = step((p39U-p39Ke*p39Third)*(p39Ue-p39Ke*p39Third),0.0);
 float p39In = (${i(e.border)}+${i(e.red)}+${i(e.panel)})*step(-0.1,p39H)*(1.0-smoothstep(${Q(n.near[0])},${Q(n.near[1])},p39F));
 if (p39In > 0.0) {
  float p39D = abs(p39Ue-p39K*p39Third)+step(p39K,0.5)*9.0+step(${Q(n.parts-.5)},p39K)*9.0;
  float p39Red = ${i(e.red)}+${i(e.panel)};
  float p39Pan = ${i(e.panel)};
  // from the post outward: frame, the border, the red line (on the red and panel layers), the panel (on the panel layer)
  vec3 p39C = mix(${r(I(e.frame))},${r(I(e.border))},smoothstep(${Q(a)}-p39F,${Q(a)}+p39F,p39D));
  p39C = mix(p39C,${r(I(e.red))},p39Red*smoothstep(${Q(o)}-p39F,${Q(o)}+p39F,p39D));
  p39C = mix(p39C,${r(I(e.panel))}*(1.0-${Q(n.bevelShade)}*(1.0-smoothstep(${Q(s)},${Q(s+n.bevel)},p39D))),p39Pan*smoothstep(${Q(s)}-p39F,${Q(s)}+p39F,p39D));
  diffuseColor.rgb = mix(diffuseColor.rgb,p39C,p39In*(1.0-smoothstep(${Q(s+n.bevel)},${Q(s+n.bevel)}+p39F,p39D)));
  // the post's side, where the ray passes it (not at the bay's own ends, which are built)
  diffuseColor.rgb = mix(diffuseColor.rgb,${r(I(e.frame).map(e=>e*n.side))},p39In*p39Cross*step(0.5,p39Ke)*step(p39Ke,${Q(n.parts-.5)})*step(${Q(a)},abs(p39Ue-p39K*p39Third)));
 }
 // wave 40: past the close-up range, every post (the bay's ends too) painted whole in the frame's colour, at least minPx pixels wide;
 // close up this is the near post itself (the bay's ends there are the built posts, the panel layers stopping short of them)
 float p39Fu = min(max(fwidth(p39U),1e-4),${Q(n.seam)}*p39F);
 float p39Far = (${i(e.frame)}+${i(e.border)}+${i(e.red)}+${i(e.panel)})*step(-0.1,p39H)*step(abs(p39N.y),0.5)
  *smoothstep(${Q(n.partPx[0])},${Q(n.partPx[1])},p39Third/p39Fu);
 if (p39Far > 0.0) {
  float p39A = max(${Q(a)},${Q(n.minPx/2)}*p39Fu);
  diffuseColor.rgb = mix(diffuseColor.rgb,${r(I(e.frame))},p39Far*(1.0-smoothstep(p39A-0.5*p39Fu,p39A+0.5*p39Fu,abs(p39Ue-p39K*p39Third))));
 }
 // pass 2: a lit top face stops at each post, the bay's end posts too, so the panels' top edges do not run through as one line
 float p39Top = (${i(e.border)}+${i(e.red)}+${i(e.panel)})*step(-0.1,p39H)*step(p39H,${Q(n.ledge)})*step(0.5,p39N.y)*(1.0-smoothstep(${Q(n.near[0])},${Q(n.near[1])},p39F));
 if (p39Top > 0.0) {
  // wave 40 (the w40 p1 LAND score: the panel's top highlight showed red-orange through the dark border and red beside each post,
  // wv-calton-hill-from-north-bridge y 725-735): the shade runs over the post's rings too, out to the panel, where the post is found
  float p39E = abs(p39Ue-p39K*p39Third);
  diffuseColor.rgb *= 1.0-${Q(1-n.top)}*p39Top*(1.0-smoothstep(${Q(s)},${Q(s)}+p39F,p39E));
 }
}
// north-parapet-w39-end`}var Rd={r:.045,sides:6,drop:.12,to:40},zd=14541025,Bd={gap:.012,foot:.15,top:.98,low:9409946,high:13685974},Vd={half:1.5,margin:.3},Hd={fine:.08,fineScale:26,coarse:.1,coarseScale:1.1,floor:1.6,near:8,far:18,light:[.62,.7]},Ud=e=>e.toFixed(4),Wd=()=>`varying vec3 vW45P;
varying vec3 vW45N;`,Gd=()=>`vW45P = (modelMatrix * vec4(transformed, 1.0)).xyz;
vW45N = normalize(mat3(modelMatrix) * objectNormal);`,Kd=()=>`varying vec3 vW45P;
varying vec3 vW45N;
float w45Hash(vec3 p) { return fract(sin(dot(p, vec3(127.1, 311.7, 74.7))) * 43758.5453); }
float w45Noise(vec3 p) {
  vec3 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f);
  return mix(mix(mix(w45Hash(i), w45Hash(i + vec3(1, 0, 0)), f.x), mix(w45Hash(i + vec3(0, 1, 0)), w45Hash(i + vec3(1, 1, 0)), f.x), f.y),
             mix(mix(w45Hash(i + vec3(0, 0, 1)), w45Hash(i + vec3(1, 0, 1)), f.x), mix(w45Hash(i + vec3(0, 1, 1)), w45Hash(i + vec3(1, 1, 1)), f.x), f.y), f.z);
}`;function qd(e){let t=Hd,[n,r,i]=I(e);return`// steps-grain-w45-begin (STEPS_GRAIN_W45)
float w45L = max(max(diffuseColor.r, diffuseColor.g), diffuseColor.b);
float w45Amp = (1.0 - smoothstep(${Ud(t.light[0])}, ${Ud(t.light[1])}, w45L)) * step(0.002, length(vColor.rgb - vec3(${Ud(n)}, ${Ud(r)}, ${Ud(i)})));
float w45Far = 1.0 - smoothstep(${Ud(t.near)}, ${Ud(t.far)}, length(vViewPosition));
float w45Up = 1.0 + ${Ud(t.floor-1)} * step(0.7, vW45N.y);
diffuseColor.rgb *= 1.0 + w45Amp * (${Ud(2*t.fine)} * (w45Noise(vW45P * ${Ud(t.fineScale)}) - 0.5) * w45Far + ${Ud(2*t.coarse)} * w45Up * (w45Noise(vW45P * ${Ud(t.coarseScale)} + 7.3) - 0.5));
// steps-grain-w45-end`}var Jd={segments:2,strapEvery:1,alt:14735552,strap:12169629,half:.2,proud:.04};function Yd(e,t,n,r){if(r!==9)return;Sd(e,t,n.length-1);let i=Jd,a=I(i.alt),o=I(i.strap),s=n.length-1;for(let n=0;n<s;n++)if(Math.floor(n/i.segments)%2)for(let i=0;i<4;i++){let o=t+(n*12+r)*4+i;e.colors[3*o]=a[0],e.colors[3*o+1]=a[1],e.colors[3*o+2]=a[2]}let c=e=>{let t=Math.hypot(e[0],e[1],e[2])||1;return[e[0]/t,e[1]/t,e[2]/t]},l=e.count;for(let t=i.strapEvery;t<s;t+=i.strapEvery){let r=n[t],a=r[9],s=r[10],l=r[4],u=c([a[0]-l[0],0,a[2]-l[2]]),d=c([n[t+1][9][0]-n[t-1][9][0],0,n[t+1][9][2]-n[t-1][9][2]]),f=(e,t)=>[e[0]+u[0]*i.proud+d[0]*t,e[1],e[2]+u[2]*i.proud+d[2]*t];e.poly([f(s,-i.half),f(s,i.half),f(a,i.half),f(a,-i.half)],void 0,{facing:u,color:o})}Md(e,t,n,s,l),Ed(e,t,s,l)}var Xd={low:.7,high:1,course:.1,pitch:.6};function Zd(e,t,n,r,i=zd){let a=Xd,[o,s,c]=I(t);e.onBeforeCompile=e=>{r()||(e.vertexShader=e.vertexShader.replace(`#include <common>`,`#include <common>
varying float vSkinY;
`+Wd()).replace(`#include <begin_vertex>`,`#include <begin_vertex>
vSkinY = (modelMatrix * vec4(transformed, 1.0)).y;
`+Gd()),e.fragmentShader=e.fragmentShader.replace(`#include <common>`,`#include <common>
varying float vSkinY;
`+Kd()).replace(`#include <color_fragment>`,`#include <color_fragment>
// steps-skin-relief-begin (wave 29)
float skinCourse = (vSkinY - ${n.toFixed(3)}) / ${a.pitch.toFixed(2)};
float skinK = smoothstep(0.1, 0.85, fract(skinCourse));
float skinHash = fract(sin(floor(skinCourse) * 12.9898) * 43758.5453);
float skinIs = 1.0 - step(0.002, length(vColor.rgb - vec3(${[o,s,c].map(e=>e.toFixed(5)).join(`,`)})));
diffuseColor.rgb *= mix(1.0, mix(${a.low.toFixed(2)}, ${a.high.toFixed(2)}, skinK) * (1.0 + ${a.course.toFixed(2)} * (skinHash - 0.5)), skinIs);
// steps-skin-relief-end
${qd(i)}`))},e.customProgramCacheKey=()=>`waverley-steps-wall`+(r()?``:`+skin-relief`)}var Qd={s:[16.3,56.5,61.9,75.25,86],out:.1,foot:.27,neck:.24,base:.4,baseHeight:.7,head:.42,headHeight:.55,colour:13876388};function $d(e,t,n){let r=Qd,i=I(r.colour),a=e.count,o=t.at(t.length/2,0),s=t.at(t.length/2,1),c=_c([o[0]-s[0],0,o[1]-s[1]]),l=Math.atan2(c[2],c[0]),u=r.s.map(a=>{let[o,s]=t.at(a,-r.out/t.width(a)),c=Br.platform,u=n([o,s])-Sf.girder-Ef.drop+.02;return Sc(e,o,s,[[r.foot,c],[r.neck,u]],8,i,l+Math.PI/8),Sc(e,o,s,[[r.base*Math.SQRT2,c],[r.foot,c+r.baseHeight]],4,i,l+Math.PI/4),Sc(e,o,s,[[r.neck,u-r.headHeight],[r.head*Math.SQRT2,u]],4,i,l+Math.PI/4),{x:o,z:s,bottom:c,top:u}});return Nf(e,a,c),u}var ef=new WeakMap;function tf(e,t,n,r,i){let a=ef.get(e);a||ef.set(e,a=[]);let o=(e,t)=>{let r=1/0,i=0,a=0;for(let n=1;n<t.length;n++){let o=t[n-1],s=t[n],c=s[0]-o[0],l=s[1]-o[1],u=Math.hypot(c,l),d=Math.max(0,Math.min(1,((e[0]-o[0])*c+(e[1]-o[1])*l)/(u*u))),f=Math.hypot(e[0]-o[0]-d*c,e[1]-o[1]-d*l);f<r&&(r=f,i=a+d*u),a+=u}return[r,i/a*n.length]},s=n.at(n.length/2,0),c=n.at(n.length/2,1),l=_c([c[0]-s[0],0,c[1]-s[1]]),u=I(df.panel);for(let s=t;s<e.count;s++){let t=[e.positions[3*s],e.positions[3*s+2]],c=o(t,n.west),d=o(t,n.east),[,f]=c[0]<d[0]?c:d;i&&(e.normals[3*s]*l[0]+e.normals[3*s+2]*l[2])*(c[0]<d[0]?-1:1)>.5||(i||!u.every((t,n)=>Math.abs(e.colors[3*s+n]-t)<1e-6))&&a.push([s,e.positions[3*s+1]-r(t),f])}}function nf(e,t){for(let[n,r,i]of ef.get(e)??[])t[2*n]===0&&(t[2*n]=-(Math.max(-2.95,Math.min(1.9,r))+3)/10,t[2*n+1]=-(10+i))}var rf={low:.04,edge:[.2,0,0],runs:.3,run:[.46,.38,.33],rust:[.66,.4,.25],joint:.012,shade:.45,block:2,tone:.07,grain:.065};function af(e){let t=rf,n=e=>e.toFixed(4),r=e=>`vec3(${e.map(n).join(`,`)})`,i=e/Math.max(1,Math.round(e/2.2)),a=i/2,o=(a-.4)/2,s=Sf.girder+Ef.drop;return`
// waverley-bridge-w34-begin
if (vPaintStone.y < -5.0) {
 float w34S = -vPaintStone.y-10.0;
 float w34H = -10.0*vPaintStone.x-3.0;
 if (w34H < -0.6) {
  float w34J = floor(w34S/${n(i)}+0.5);
  float w34D = abs(w34S-w34J*${n(i)});
  float w34Q = fract(sin(w34J*12.9898+4.1)*43758.5453);
  float w34R = fract(sin(w34J*78.233+1.7)*24634.6345);
  float w34Run = smoothstep(0.3,0.8,w34Q)*exp(-w34D*w34D/(0.03+0.16*w34R))*(1.0-smoothstep(0.5+1.5*w34R,1.2+1.5*w34R,-0.8-w34H));
  float w34Low = w34H+${n(s-t.low)};// from low over the plate's foot (wave 40; was the dark line's top, 0.26)
  float w34Patch = smoothstep(-0.35,0.7,sin(w34S*0.47+1.9*sin(w34S*0.23+0.6)));
  float w34Edge = ${n(t.edge[0])}+${n(t.edge[1])}*w34Patch+${n(t.edge[2])}*sin(w34S*2.3+2.0*sin(w34S*1.3));
  float w34Rust = (0.3+0.7*w34Patch)*(0.82+0.18*sin(w34S*6.7+2.0*sin(w34S*2.9)))*(1.0-smoothstep(0.0,max(w34Edge,0.2),w34Low));
  diffuseColor.rgb *= mix(vec3(1.0),${r(t.run)},${n(t.runs)}*w34Run);
  diffuseColor.rgb *= mix(vec3(1.0),${r(t.rust)},0.85*w34Rust);
 } else {
  vec3 w34P = cameraPosition - vViewPosition*mat3(viewMatrix);
  vec3 w34N = normalize((vec4(vNormal,0.0)*viewMatrix).xyz);
  vec2 w34U = abs(w34N.y) > 0.5 ? w34P.xz : vec2(w34S,w34H);
  float w34F = max(max(fwidth(w34S),fwidth(w34P.x)+fwidth(w34P.z)),0.0001);
  // the grain: two scales of smooth value noise
  float w34G = 0.0;
  for (int i = 0; i < 2; i += 1) {
   float w34K = i == 0 ? 11.0 : 60.0;
   vec2 w34C = w34U*w34K;
   vec2 w34I = floor(w34C);
   vec2 w34T = fract(w34C);
   w34T = w34T*w34T*(3.0-2.0*w34T);
   float w34A = fract(sin(dot(w34I,vec2(127.1,311.7)))*43758.5453);
   float w34B = fract(sin(dot(w34I+vec2(1.0,0.0),vec2(127.1,311.7)))*43758.5453);
   float w34E = fract(sin(dot(w34I+vec2(0.0,1.0),vec2(127.1,311.7)))*43758.5453);
   float w34O = fract(sin(dot(w34I+vec2(1.0,1.0),vec2(127.1,311.7)))*43758.5453);
   w34G += (mix(mix(w34A,w34B,w34T.x),mix(w34E,w34O,w34T.x),w34T.y)-0.5)*(1.0-smoothstep(0.2,0.6,w34F*w34K));
  }
  float w34M = 1.0+${n(2*t.grain)}*w34G;
  float w34Line = 0.0;
  float w34Fine = 1.0-smoothstep(0.03,0.09,w34F);
  if (w34H > ${n(Sf.parapet-Sf.coping-.002)}) {
   float w34X = w34S/${n(i/t.block)};
   float w34Y = min(fract(w34X),1.0-fract(w34X))*${n(i/t.block)};
   w34Line = (1.0-smoothstep(${n(t.joint/2)},${n(t.joint/2)}+w34F,w34Y))*w34Fine;
   w34M *= 1.0+${n(t.tone)}*(2.0*fract(sin(floor(w34X)*37.719)*43758.5453)-1.0);
   w34M *= 1.0-0.16*(1.0-smoothstep(0.0,0.09,w34Y))*w34Fine;
  } else {
   float w34V = abs(fract(w34S/${n(a)})-0.5)*${n(a)};
   if (abs(w34N.y) < 0.5 && w34V > ${n(a/2-.1)}) {
    float w34Z = min(abs(w34H-0.47),abs(w34H-0.74));
    w34Line = (1.0-smoothstep(0.005,0.005+w34F,w34Z))*w34Fine;
   }
   float w34Sunk = min(${n(o)}-w34V,min(w34H-0.3,0.82-w34H));
   if (abs(w34N.y) < 0.5 && w34Sunk > 0.0) {
    float w34Groove = smoothstep(0.05,0.05+w34F,w34Sunk)*(1.0-smoothstep(0.075,0.075+w34F,w34Sunk));
    float w34Lip = smoothstep(0.075,0.075+w34F,w34Sunk)*(1.0-smoothstep(0.095,0.095+w34F,w34Sunk));
    w34M *= 1.0-w34Fine*(0.38*w34Groove-0.12*w34Lip);
   }
   // grime in the coping's shelter and splashed up from the pavement
   w34M *= 1.0-0.26*smoothstep(0.82,1.06,w34H);
   w34M *= 1.0-0.3*(1.0-smoothstep(0.0,0.3+0.2*w34G,w34H));
  }
  diffuseColor.rgb *= w34M*mix(1.0,${n(t.shade)},w34Line);
 }
}
// waverley-bridge-w34-end`}var of={moon:.38,grey:.4},sf=()=>{let e=of;return`
// waverley-bridge-parapet-w34-begin
if (vPaintStone.y < -5.0 && vPaintStone.x < -0.27) {
  float w34Moon = mix(1.0,${e.moon.toFixed(3)},uStationLampLevel);
  reflectedLight.directDiffuse = w34Moon*mix(reflectedLight.directDiffuse,vec3(dot(reflectedLight.directDiffuse,vec3(0.2126,0.7152,0.0722))),${e.grey.toFixed(3)}*uStationLampLevel);
  reflectedLight.indirectDiffuse = w34Moon*mix(reflectedLight.indirectDiffuse,vec3(dot(reflectedLight.indirectDiffuse,vec3(0.2126,0.7152,0.0722))),${e.grey.toFixed(3)}*uStationLampLevel);
}
// waverley-bridge-parapet-w34-end`},cf={bays:24,postHalf:.2,headRise:.66,segments:6};function lf(e,t,n=cf){let{f:r,t:i,soffit:a,springDrop:o,halfDepth:s}=t,c=t.length/n.bays,l=n.segments;for(let u=0;u<n.bays;u++){let d=t.sa+u*c,f=d+c,p=d+n.postHalf,m=c-2*n.postHalf;if([d,f].some(e=>a(e)-o<t.ribTop(e)+.04))continue;let h=e=>p+m*(1-Math.cos(e))/2,g=e=>{let t=h(e),[s,c]=r.at(t,i);return[s,a(t)-o+n.headRise*Math.sin(e),c]};for(let n=0;n<l;n++){let r=g(n*Math.PI/l),i=g((n+1)*Math.PI/l),a=[i[0]-r[0],i[1]-r[1],i[2]-r[2]],o=_c(a),c=_c([a[2],0,-a[0]]),u=vc(o,c);yc(e,[(r[0]+i[0])/2,(r[1]+i[1])/2,(r[2]+i[2])/2],o,u,c,[Math.hypot(...a)/2+.012,.064,s],t.arcade)}let _=(e,t)=>{let c=h(e),[l,u]=r.at(c,i+(i<.5?-1:1)*(s-.04)/r.width(c));return[l,t??a(c)-o+n.headRise*Math.sin(e),u]},v=e.count;for(let n=0;n<l;n++){let r=n*Math.PI/l,i=(n+1)*Math.PI/l;e.poly([_(r),_(i),_(i,a(h(i))),_(r,a(h(r)))],void 0,{facing:t.outward,color:t.fill})}Nf(e,v,t.outward,t.lean)}}var uf={spanLength:53,ribsPerSpan:6,rise:5.8,springing:6.4,rib:{depth:1.3,flangeWidth:.64,webWidth:.24,flangeDepth:.12},deckDepth:1,spans:[[0,53],[58,109.25],[112.75,165.55]],piers:[[53,58],[109.25,112.75]],parapet:1.1},df={rib:8227730,spandrel:4148055,blue:5011629,cream:14998724,trim:7024426,coping:13616816,pier:7892320,balustrade:15131091,panel:14276037,girder:9277832,column:4410439,deepColumn:13817037},$=e=>I(e),ff={springCourse:10657685,springDepth:.42,stone:[6446425,6314839,6512218,6380632],dressing:9341827,fine:.64,bed:[.14,.86],core:[5526094,5065543,5920595,4670786],shaft:-.66,cornice:.5,blocking:.34,capReach:.8,bedReach:.76,blockReach:.74,capStone:6578011,capLean:.42,capShadow:.13,capShadowColour:4867393,lip:.3,lipReach:.71,lipColour:5262150,lipLean:.3,fillet:.08,joint:.11,perpend:.07,block:1.25,jointColour:3420205,lean:.5},pf={low:-.86,high:-.36,lozenge:.06,band:3093816,lozengeColour:4937560,stile:.1,stileColour:4871768},mf={void:2830639,fill:8030602,lean:.38,fascia:5397598},hf={frame:8230837,panel:14079695,border:3877932,red:8006180,lean:.3},gf={drop:.87,depth:.38,proud:.094,colour:11775392,lean:.3,shadow:.1,shadowProud:.006,shadowColour:2894117},_f={inset:.38,colour:4409938,lean:.38},vf={web:$(df.cream),flange:$(7420983),steel:$(4610410),soffit:$(7633536),underside:$(8619914),arcade:$(df.cream),spandrel:$(mf.void),fascia:$(mf.fascia),moulding:$(11976640),coping:$(15657174),rail:$(hf.frame),panel:$(hf.panel),border:$(hf.border),red:$(hf.red),stone:ff.stone.map($),dressing:$(ff.dressing),core:ff.core.map($),fill:$(mf.fill),shade:$(4077362)},yf=([e,t],n)=>{let r=!1;for(let i=0,a=n.length-1;i<n.length;a=i++)n[i][1]>t!=n[a][1]>t&&e<(n[a][0]-n[i][0])*(t-n[i][1])/(n[a][1]-n[i][1])+n[i][0]&&(r=!r);return r},bf=([e,t],n,r)=>{let i=r[0]-n[0],a=r[1]-n[1],o=Math.max(0,Math.min(1,((e-n[0])*i+(t-n[1])*a)/(i*i+a*a||1)));return Math.hypot(e-n[0]-o*i,t-n[1]-o*a)},xf={base:.42,shaft:.275,edgeZone:1.15,minEdge:1,track:3.2,get reach(){return this.base*Math.SQRT2},allowed(e,t,n){let r=t.find(t=>yf(e,t));return r?Math.min(...r.map((t,n)=>bf(e,t,r[(n+1)%r.length])))-this.reach>=Math.max(this.edgeZone,this.minEdge)&&n.every(([t,n])=>bf(e,t,n)>=this.track):!1}},Sf={parapet:1.15,coping:.07,girder:1.75,flange:.12,soffit:1.05,cornice:1.45,lean:{girder:wd.lean,stone:.3},stiffener:{half:.14,proud:.1},colour:{girder:wd.girder,flange:12629151,soffit:3090983,stiffener:wd.stiffener,sunk:13484714}},Cf=.33,wf={reach:6,gain:.3,colour:[1,.5,.15]},Tf={top:.16,flange:.14,colour:4865073},Ef={drop:1.05,out:.06,colour:wd.plate},Df={gap:1.5,length:3,course:.75,batter:.7,plinth:[.9,.15],string:[.35,.25,.12],stone:[6643027,6379855],plinthColour:5327426,road:5658715,underDeck:5064253,underTones:[5064253,5392961,4866874],rim:8221798,rimWidth:.4,rimProud:.08},Of={lift:[3.82,3.46,3.33],flag:3};function kf(){let e=Of,t=e=>e.toFixed(3);return`
// waverley-abutment-day-begin
#if NUM_HEMI_LIGHTS > 0
 {
  float aOn = max(1.0-step(0.001,abs(vPaintStone.x-${t(Df.course)})),step(${t(e.flag-.5)},vPaintStone.y)*(1.0-step(0.001,abs(vPaintStone.x))));
  diffuseColor.rgb *= mix(vec3(1.0),vec3(${e.lift.map(t).join(`,`)}),aOn*smoothstep(0.3,0.45,dot(hemisphereLights[0].skyColor,vec3(0.2126,0.7152,0.0722))));
 }
#endif
// waverley-abutment-day-end`}var Af={along:1.3,proud:.32,below:1.1,over:0,stone:Df.stone[0],stone2:Df.stone[1],cap:13616816,course:Df.course,joint:.05,jointColour:4077359,capDepth:.42,capProud:.1,capShadow:.08},jf={perBay:2,pilaster:.2,margin:.1,plinth:.2,rail:.08,recessHalf:.1,panelHalf:.2,recess:11709591,lit:15723230,panel:14473416},Mf={split:.05,upper:0,out:.27,pilaster:.3,rail:.86,base:.14,litMargin:.1,shadeMargin:.16,stone:15131091,panel:14210245,lit:15723230,shade:10327941};function Nf(e,t,n,r=Sf.lean.girder){let i=Cd.get(e);i||Cd.set(e,i=new Map);for(let a=t;a<e.count;a++)e.normals[3*a]*n[0]+e.normals[3*a+2]*n[2]>=.5&&i.set(a,r)}var Pf={dark:.12,level:{value:0}},Ff=new WeakMap,If=new WeakMap;function Lf(e){let t=new Float32Array(e.count);for(let[n,r]of Ff.get(e)??[])t.fill(1,n,r);for(let[n,r]of If.get(e)??[])t.fill(2,n,r);return xd(e,t),t}function Rf(e){let t=new Float32Array(e.count);for(let[n,r]of Cd.get(e)??[])t[n]=r;return t}var zf={joint:.04,shade:.5,blockTone:.09,block:2.6,fade:[.12,.24]},Bf=new WeakMap,Vf=new WeakMap;function Hf(e,t,n=e.count){let r=Vf.get(e);r||Vf.set(e,r=[]),r.push([t,n])}function Uf(e,t,n,r,i=e.count){let a=Bf.get(e);a||Bf.set(e,a=[]),a.push([t,i,n,r])}function Wf(e){let t=new Float32Array(2*e.count);for(let[n,r,i,a]of Bf.get(e)??[])for(let e=n;e<r;e++)t[2*e]=i,t[2*e+1]=a;for(let[n,r]of Vf.get(e)??[])for(let e=n;e<r;e++)t[2*e]===0&&(t[2*e+1]=Of.flag);return nf(e,t),t}var Gf=(e,t)=>{let n=e.at(e.length/2,0),r=e.at(e.length/2,1);return _c(t?[r[0]-n[0],0,r[1]-n[1]]:[n[0]-r[0],0,n[1]-r[1]])},Kf=(e,t,n)=>[e[0]+(t[0]-e[0])*n,e[1]+(t[1]-e[1])*n];function qf(e,t){let n=e.slice(1).map((t,n)=>Math.hypot(t[0]-e[n][0],t[1]-e[n][1])),r=t*n.reduce((e,t)=>e+t,0);for(let t=0;t<n.length;t++){if(r<=n[t]||t===n.length-1)return Kf(e[t],e[t+1],Math.min(1,r/n[t]));r-=n[t]}return e.at(-1)}function Jf(e){let t=e.length,n=[];for(let r=0;r<t;r++){let i=e[(r+t-1)%t],a=e[r],o=e[(r+1)%t];Math.abs(Math.atan2((a[0]-i[0])*(o[1]-a[1])-(a[1]-i[1])*(o[0]-a[0]),(a[0]-i[0])*(o[0]-a[0])+(a[1]-i[1])*(o[1]-a[1])))>Math.PI/4&&n.push(r)}if(n.length!==4)throw Error(`bridge outline: ${n.length} corners`);let r=n.map((r,i)=>{let a=[];for(let o=r;a.push(e[o]),o!==n[(i+1)%4];o=(o+1)%t);return a}),i=e=>e.slice(1).reduce((t,n,r)=>t+Math.hypot(n[0]-e[r][0],n[1]-e[r][1]),0),[a,o]=[...r].sort((e,t)=>i(t)-i(e)).map(e=>e[0][1]<e.at(-1)[1]?e:[...e].reverse()),s=e=>e.reduce((e,t)=>e+t[0],0)/e.length,[c,l]=s(a)<s(o)?[a,o]:[o,a],u=c.slice(1).reduce((e,t,n)=>e+Math.hypot(t[0]-c[n][0],t[1]-c[n][1]),0),d=(e,t)=>Kf(qf(c,e/u),qf(l,e/u),t);return{west:c,east:l,length:u,at:d,width:e=>{let t=d(e,0),n=d(e,1);return Math.hypot(n[0]-t[0],n[1]-t[1])}}}function Yf(e,t){let n=Jf(e),[r,i]=[n.at(0,.5),n.at(n.length,.5)].sort((e,t)=>e[1]-t[1]),a=t.heightAt(...r),o=t.heightAt(...i);return e=>a+(o-a)*Math.max(0,Math.min(1,(e[1]-r[1])/(i[1]-r[1])))}var Xf=(e,t)=>_c([t[0]-e[0],0,t[1]-e[1]]);function Zf(e,t,n){let r=Sf.parapet,i=Sf.coping,a=jf,o=$(df.balustrade),s=$(df.panel),c=$(df.coping);for(let l of[0,1]){let u=l===0?-1:1,d=Gf(t,l),f=(r,i,a,o,s,c,f=!1)=>dp(e,up(t,Math.max(0,r),Math.min(t.length,i),l,-u*.25-a,-u*.25+a),e=>n(e)+o,e=>n(e)+s,c,f?void 0:d),p=Math.max(1,Math.round(t.length/2.2)),m=t.length/p,h=e.count,g=r-i-.08,_=a.plinth,v=g-a.rail;for(let e=0;e<p;e++){let t=e*m,n=t+m;f(t,n,.22,-.05,_,s),f(t,n,.17,v,g,o),f(t,n,.2,g,r-i,s),f(t,n,.24,r-i,r,c,!0);for(let e=0;e<a.perBay;e++){let n=t+m*e/a.perBay,r=n+m/a.perBay,i=(n+r)/2,o=(r-n-a.pilaster-2*a.margin)/2;f(n,r,a.recessHalf,_,v,$(a.recess));{let e=n+a.pilaster/2;f(e,r-a.pilaster/2,a.recessHalf+.01,v-a.margin,v,$(a.lit)),f(e,e+a.margin,a.recessHalf+.01,_,v-a.margin,$(a.lit))}f(i-o,i+o,a.panelHalf,_+a.margin,v-a.margin,$(a.panel))}}for(let e=0;e<=p*a.perBay;e++){let t=e*m/a.perBay;f(t-a.pilaster/2,t+a.pilaster/2,.225,_,r-i,o)}Nf(e,h,Gf(t,l),Sf.lean.stone);{let t=Cd.get(e),n=$(a.recess);if(t)for(let r=h;r<e.count;r++)Math.abs(e.colors[3*r]-n[0])<1e-6&&Math.abs(e.colors[3*r+1]-n[1])<1e-6&&Math.abs(e.colors[3*r+2]-n[2])<1e-6&&t.delete(r)}{let n=Gf(t,l),r=$(a.recess),i=Cd.get(e);i||Cd.set(e,i=new Map);for(let t=h;t<e.count;t++)-(e.normals[3*t]*n[0]+e.normals[3*t+2]*n[2])>=.5&&!(Math.abs(e.colors[3*t]-r[0])<1e-6&&Math.abs(e.colors[3*t+1]-r[1])<1e-6&&Math.abs(e.colors[3*t+2]-r[2])<1e-6)&&i.set(t,-.25)}vd(e,t,n,l,p,m)}}function Qf(e,t,n,r){let i=Sf,a=$(i.colour.girder),o=$(i.colour.flange),s=$(df.panel);for(let c of[0,1])for(let l of[`girder`,`stone`]){let u=e.count;for(let u=0;u+.2<t.length;u+=r){let d=Math.min(t.length,u+r),f=c,p=t.at(u,f),m=t.at(d,f),h=n(t.at((u+d)/2,f)),g=c?Xf(t.at(u,0),t.at(u,1)):Xf(t.at(u,1),t.at(u,0)),_=(e,t)=>[e[0]+g[0]*t,e[1]+g[2]*t];if(l===`stone`)bc(e,_(p,.1),_(m,.1),h-i.cornice,h+.05,.1,s,.005);else{{let t=Tf,n=$(t.colour);bc(e,_(p,.16),_(m,.16),h-i.cornice-t.top,h-i.cornice,.05,$(i.colour.soffit));{let r=h-i.girder-Ef.drop;bc(e,_(p,.16),_(m,.16),r+i.flange,r+i.flange+t.flange,.05,n)}}bc(e,_(p,.06),_(m,.06),h-i.girder,h-.02,.05,a,.005),bc(e,_(p,0),_(m,0),h-i.girder,h-i.girder+i.flange,.04,o,.005);{let t=h-i.girder-Ef.drop+.02,n=h-i.cornice-.09;yc(e,[_(p,.14)[0],(t+n)/2,_(p,.14)[1]],Xf(p,m),[0,1,0],g,[i.stiffener.half,(n-t)/2,i.stiffener.proud],$(i.colour.stiffener))}}}if(l===`girder`){let a=Ef;for(let o=0;o+.2<t.length;o+=r){let s=Math.min(t.length,o+r),l=t.at(o,c),u=t.at(s,c),d=n(t.at((o+s)/2,c)),f=c?Xf(t.at(o,0),t.at(o,1)):Xf(t.at(o,1),t.at(o,0)),p=(e,t)=>[e[0]+f[0]*t,e[1]+f[2]*t];bc(e,p(l,a.out),p(u,a.out),d-i.girder-a.drop,d-i.girder,.05,$(a.colour),.005)}}Nf(e,u,Gf(t,c),i.lean[l])}}var $f=(e,t,n)=>t(e.at(0,.5))+Sf.parapet+n.over-n.capDepth;function ep(e,t,n){let r=Af,i=Sf,a=$(r.stone),o=$(r.cap),s=n(t.at(0,.5)),c=s-i.girder-r.below,l=s+i.parapet+r.over;for(let s of[0,1]){let l=s===0?-1:1,u=e.count,d=e=>n(e)+i.parapet+r.over,f=e=>d(e)-r.capDepth,p=up(t,0,r.along,s,-l*1,l*(.24+r.proud));for(let i=c,o=0;i<$f(t,n,r);i+=r.course,o++){let s=Math.min(i+r.course,$f(t,n,r));dp(e,p,()=>i,e=>s>=$f(t,n,r)?f(e):s,o%2?$(r.stone2):a)}Hf(e,u),dp(e,up(t,0,r.along+r.capProud,s,-l*(1+r.capProud),l*(.24+r.proud+r.capProud)),f,d,o),Nf(e,u,Gf(t,s),i.lean.stone);{let n=Gf(t,s),i=.24+r.proud+.006,a=(e,n)=>{let[r,a]=t.at(e,s+l*i/t.width(e));return[r,n,a]},o=(t,i,o)=>e.poly([a(0,t),a(r.along,t),a(r.along,i),a(0,i)],void 0,{facing:n,color:$(o)});{let e=f(t.at(.65,s));o(e-r.capShadow,e+.03,r.jointColour)}}}return dp(e,up(t,0,.3,.5,-t.width(0)/2,t.width(0)/2),()=>c,e=>n(e)-.02,a),{low:c,high:l}}function tp(e,t,n,r){let i=Sf,a=$(i.colour.soffit),o=$(i.colour.girder),s=e=>n(e)-i.girder,c=e=>n(e)-i.soffit;for(let n=0;n<t.length;n+=7){let r=Math.min(t.length,n+7),i=[t.at(n,.01),t.at(n,.99),t.at(r,.99),t.at(r,.01)].map(e=>[e[0],c(e),e[1]]);e.poly([i[0],i[3],i[2],i[1]],void 0,{normal:[0,-1,0],color:a})}for(let n=1;n<=5;n++){let r=n/6;for(let n=0;n<t.length;n+=10)dp(e,up(t,n,Math.min(t.length,n+10),r,-.2,.2),s,c,a)}let l=e.count;for(let n of r){let r=n.cols.map(e=>[e[0],e[1]]),i=Xf(t.at(n.s,0),t.at(n.s,1)),a=t.width(n.s),l=r[0],u=r.at(-1),d=t.at(n.s,0),f=t.at(n.s,1),p=(e,t)=>Math.abs((t[0]-e[0])*i[0]+(t[1]-e[1])*i[2]),m=[[l[0]-i[0]*p(l,d),l[1]-i[2]*p(l,d)],[u[0]+i[0]*p(u,f),u[1]+i[2]*p(u,f)]],h=[m[0],...r,m[1]];for(let t=1;t<h.length;t++){let n=h[t-1],r=h[t],i=[(n[0]+r[0])/2,(n[1]+r[1])/2];a>0&&bc(e,n,r,s(i),c(i),.3,o)}}for(let n of[0,1])Nf(e,l,Gf(t,n))}var np={foot:.15,neck:.12,rear:.6};function rp(e,t,n,r,i,a,o,s=df.column,c=1){let l=xf,u=np,d=$(s),f=Math.atan2(a[2],a[0])+Math.PI/8,p=e=>c*e/Math.cos(Math.PI/8);yc(e,[t,r+.15,n],a,[0,1,0],o,[c*(l.base-.1),.15,c*(l.base-.1)],d),Sc(e,t,n,[[p(.28),r+.3],[p(.28),r+.5],[p(.21),r+.68],[p(.21),r+.85],[p(u.foot),r+.95],[p(u.neck),i-.45],[p(.19),i-.38],[p(.21),i-.2],[p(.25),i-.2],[p(.25),i],[0,i]],8,d,f);for(let[r,s]of[[a,1],[a,-1],[o,1],[o,-1]]){let a=[r[0]*s,0,r[2]*s],o=[0,1,0],l=_c(vc(o,a));for(let r=0;r<2;r++){let s=c*(.24+.12*r),u=c*(.14+.14*r);yc(e,[t+a[0]*(c*.18+s/2),i-u/2,n+a[2]*(c*.18+s/2)],a,o,l,[s/2,u/2,.04],d)}}}var ip={pitch:24,first:6,sides:[.07,.93],at(e){let t=[];for(let n=this.first;n<e-4;n+=this.pitch)t.push(n);return t}},ap={inset:.15,opacity:.62,step:3,below:.3,feather:4,night:.35,glow:[.07,.04,.017]};function op(e,t,n,r){let i=Jf(t),a=ap,o=Gf(i,0),s=[],c=[],l=Math.ceil(i.length/a.step),u=Array.from({length:l},(e,t)=>{let o=t*i.length/l,s=(t+1)*i.length/l,c=e=>i.at(e,a.inset/i.width(e)),u=c(o),d=c(s),f=[n(u)-Sf.girder,n(d)-Sf.girder],p=[Math.min(f[0],r(...u)-a.below),Math.min(f[1],r(...d)-a.below)];return{s0:o,s1:s,a:u,c:d,top:f,bottom:p,drawn:!(f[0]-p[0]<.3&&f[1]-p[1]<.3)}}),d=u.filter(e=>e.drawn),f=d[0]?.s0??0,p=d.at(-1)?.s1??i.length,m=e=>Math.max(0,Math.min(1,Math.min(e-f,p-e)/a.feather)),h=[];for(let{s0:t,s1:n,a:r,c:i,top:a,bottom:l,drawn:d}of u){if(!d)continue;let u=e.count;e.poly([[r[0],l[0],r[1]],[i[0],l[1],i[1]],[i[0],a[1],i[1]],[r[0],a[0],r[1]]],void 0,{facing:o});for(let i=u;i<e.count;i++){let o=e.positions[3*i]-r[0],u=e.positions[3*i+2]-r[1],d=Math.hypot(o,u)<1e-6,f=+!d;s[i]=m(d?t:n),c[i]=Math.max(0,Math.min(1,(a[f]-e.positions[3*i+1])/Math.max(1e-6,a[f]-l[f])))}h.push({a:r,c:i,top:a,bottom:l})}return{panels:h,outward:o,alpha:Float32Array.from(s),glow:Float32Array.from(c)}}var sp={trees:[[-96,-32,18],[-93.5,-26.5,16],[-99,-23.5,15],[-91.5,-38.5,17],[-89.5,-30.5,15],[-107.7,-11.8,14]],spread:.36,depth:.42,leafFrom:[-1,-1,-1,-1,-1,0],shrubs:[[-103.3,-12.7,5],[-103.9,-14.3,6],[-102.6,-13.6,4.2]],shrubSpread:.5,shrubDepth:.5},cp=(e,t,n)=>{let r=Math.sin(e*12.9898+t*78.233+n*37.719)*43758.5453;return r-Math.floor(r)};function lp(t,r){let i=sp,o=i.trees.map(([e,t,n])=>({x:e,z:t,y:r(e,t),height:n,crown:n*i.spread,depth:n*i.depth})),s=i.shrubs.map(([e,t,n])=>({x:e,z:t,y:r(e,t),height:n,crown:n*i.shrubSpread,depth:n*i.shrubDepth})),l=bu(yu.garden),u=Lu(new e({color:16777215}),!0),d=new n(l,u,o.length+s.length),f=new a,p=new S,m=$(4865843);return o.forEach((e,n)=>{let r=lu(cp(e.x,e.z,1),cp(e.x,e.z,2),cp(e.x,e.z,3)*.84,cp(e.x,e.z,4)),a=new te().setFromEuler(new j(r.lean.x,cp(e.x,e.z,5)*6.283,r.lean.z));f.compose(new c(e.x,e.y+e.height-e.depth,e.z),a,new c(e.crown*r.sx,e.depth,e.crown*r.sz)),d.setMatrixAt(n,f);let s=i.leafFrom[n]??-1,l=s>=0?o[s]:e;d.setColorAt(n,tu(cp(l.x,l.z,6),cp(l.x,l.z,7),p,!1));let u=pu(e.height);Sc(t,e.x,e.z,[[u,e.y-.4],[u*.8,e.y+e.height-e.depth]],4,m,Math.PI/4)}),s.forEach((e,t)=>{let n=lu(cp(e.x,e.z,1),cp(e.x,e.z,2),cp(e.x,e.z,3)*.84,cp(e.x,e.z,4)),r=new te().setFromEuler(new j(0,cp(e.x,e.z,5)*6.283,0));f.compose(new c(e.x,e.y+e.height-e.depth,e.z),r,new c(e.crown*n.sx,e.depth,e.crown*n.sz)),d.setMatrixAt(o.length+t,f);let i=o[0];d.setColorAt(o.length+t,tu(cp(i.x,i.z,6),cp(i.x,i.z,7),p,!1))}),d.instanceMatrix.needsUpdate=!0,d.instanceColor&&(d.instanceColor.needsUpdate=!0),d.name=`waverley-bridge-garden-crowns`,d.computeBoundingSphere(),{mesh:d,trees:o,shrubs:s,triangles:(o.length+s.length)*l.index.count/3}}function up(e,t,n,r,i,a){let o=(t,n)=>e.at(t,r+n/e.width(t));return[o(t,i),o(t,a),o(n,a),o(n,i)]}function dp(e,t,n,r,i,a,o=!0){let s=(e,t)=>[e[0],t(e),e[1]],c=Tc(t),l=c.reduce((e,t)=>e+t[0],0)/c.length,u=c.reduce((e,t)=>e+t[1],0)/c.length;for(let t=0;t<c.length;t++){let o=c[t],d=c[(t+1)%c.length];if(a){let e=_c([d[1]-o[1],0,o[0]-d[0]]);if((e[0]*((o[0]+d[0])/2-l)+e[2]*((o[1]+d[1])/2-u)>0?1:-1)*(e[0]*a[0]+e[2]*a[2])>.9)continue}e.poly([s(d,n),s(o,n),s(o,r),s(d,r)],void 0,{color:i})}o&&e.poly(c.map(e=>s(e,r)),void 0,{normal:[0,1,0],color:i}),a||e.poly(c.map(e=>s(e,n)),void 0,{normal:[0,-1,0],color:i})}function fp(e,t,n,r,i,a){let o=e.count,s=vf,c=(r+i)/2,l=(e,n,a)=>up(t,r+e,i-e,.5,-n,a),u=.8,d=[t.at(r,-.8/t.width(r)),t.at(r,1+u/t.width(r)),t.at(i,1+u/t.width(i)),t.at(i,-.8/t.width(i))],f=l(0,t.width(c)/2+.32,t.width(c)/2+.32),p=Math.min(...f.map(n))-uf.deckDepth,m=[];for(let t=a,n=0;t<p;t+=.32,n++){let r=s.core[n%s.core.length];dp(e,f,()=>t,()=>Math.min(t+.32,p),r)}for(let o of[0,1]){let l=o===0?-1:1,u=n(t.at(c,o)),d=u+uf.parapet+ff.shaft,f=e.count,p=e.count;for(let n=a,c=0;n<d;n+=.64,c++){let a=c%2?0:.05,u=up(t,r+.16-a,i-.16+a,o,-l*(.63+a),l*(.65+a)),f=Math.floor(Math.abs(Math.sin((c+1)*12.9898+o*78.233+r*.37)*43758.5453)*4)%4;dp(e,u,()=>n,()=>Math.min(n+.64,d),s.stone[c%2?f%2?3:1:f])}{let n=ff,s=Gf(t,o),c=$(n.jointColour),u=(e,n,r)=>{let[i,a]=t.at(e,o+l*n/t.width(e));return[i,r,a]};for(let t=a+.64;t<d-.1;t+=.64)e.poly([u(r+.11,.706,t-n.joint/2),u(i-.11,.706,t-n.joint/2),u(i-.11,.706,t+n.joint/2),u(r+.11,.706,t+n.joint/2)],void 0,{facing:s,color:c});for(let t=a,o=0;t<d;t+=.64,o++){let a=o%2?0:.05,l=Math.min(t+.64,d);for(let d=r+.16+n.block*(1+o%2*.5);d<i-.16-.3;d+=n.block)e.poly([u(d-n.perpend/2,.656+a,t),u(d+n.perpend/2,.656+a,t),u(d+n.perpend/2,.656+a,l),u(d-n.perpend/2,.656+a,l)],void 0,{facing:s,color:c})}}Nf(e,f,Gf(t,o),ff.lean),Uf(e,f,ff.fine,a);let h=up(t,r+.06,i-.06,o,-l*.71,l*.8),g=u-uf.deckDepth-uf.rib.depth-uf.rise;g-.65>a&&(dp(e,up(t,r,i,o,-l*.9,l*.8),()=>g-.35,()=>g,s.dressing),dp(e,up(t,r+.04,i-.04,o,-l*.76,l*.72),()=>g-.65,()=>g-.35,s.stone[2]));{let n=u-uf.deckDepth-uf.rise;n-ff.springDepth>a&&dp(e,up(t,r,i,o,-l*.86,l*.8),()=>n-ff.springDepth,()=>n,$(ff.springCourse))}dp(e,h,()=>u-.48,()=>u-.23,s.dressing);{let n=gf,s=u-uf.deckDepth-n.drop+n.depth/2,c=e.count;if(s-n.depth>a){dp(e,up(t,r,i,o,-l*.86,l*(.7+n.proud)),()=>s-n.depth,()=>s,$(n.colour)),Nf(e,c,Gf(t,o),n.lean);let a=.7+n.proud+n.shadowProud,u=(e,n)=>{let[r,i]=t.at(e,o+l*a/t.width(e));return[r,n,i]};e.poly([u(r,s-n.depth),u(i,s-n.depth),u(i,s-n.depth+n.shadow),u(r,s-n.depth+n.shadow)],void 0,{facing:Gf(t,o),color:$(n.shadowColour)})}}let _=ff;{let n=e.count;dp(e,up(t,r+.04,i-.04,o,-l*.9,l*_.lipReach),()=>d,()=>d+_.lip,$(_.lipColour),[0,1,0],!1),Nf(e,n,Gf(t,o),_.lipLean)}{let n=e.count,a=up(t,r,i,o,-l*.92,l*_.capReach);dp(e,a,()=>d+_.lip,()=>d+_.cornice-_.fillet,$(_.capStone)),dp(e,a,()=>d+_.cornice-_.fillet,()=>d+_.cornice,s.dressing),dp(e,up(t,r+.16,i-.16,o,-l*.63,l*_.blockReach),()=>d+_.cornice,()=>d+_.cornice+_.blocking,$(_.capStone)),Nf(e,n,Gf(t,o),_.capLean)}{let n=e.count;dp(e,up(t,r+.08,i-.08,o,-l*_.bed[1],l*_.bedReach),()=>d-_.bed[0],()=>d,s.dressing,[0,1,0]),Nf(e,n,Gf(t,o),_.lean)}{let n=Gf(t,o),a=(e,n)=>{let[r,i]=t.at(e,o+l*.712/t.width(e));return[r,n,i]},s=d-_.bed[0],c=e.count;e.poly([a(r+.08,s-_.capShadow),a(i-.08,s-_.capShadow),a(i-.08,s),a(r+.08,s)],void 0,{facing:n,color:$(_.capShadowColour)}),Nf(e,c,n,_.lean)}o===1&&Nf(e,p,Gf(t,0),_.lean),m.push({deck:u,crown:d+_.cornice+_.blocking,spring:g})}return{ring:d,bottom:a,top:p,caps:m,vertices:[o,e.count]}}function pp(e,t,n,r,i,a,o,s=!1){let c=uf,l=c.rib,u=vf,d=i-r,f=(r+i)/2,p=d/2,m=(p*p+c.rise*c.rise)/(2*c.rise),h=e=>n(t.at(e,a))-c.deckDepth,g=e=>h(e)-l.depth+Math.sqrt(m*m-(e-f)**2)-m,_=Array.from({length:25},(e,t)=>{let n=r+d*t/24;return{s:n,t:a,y:g(n)}}),v=l.flangeWidth/2,y=l.webWidth/2,b=l.flangeDepth,x=l.depth,S=[[-v,0],[v,0],[v,b],[y,b],[y,x-b],[v,x-b],[v,x],[-v,x],[-v,x-(o&&a<.5?yd.top:b)],[-y,x-b],[-y,b],[-v,b]],C=_.map(({s:e,y:n})=>S.map(([r,i])=>{let[o,s]=t.at(e,a+r/t.width(e));return[o,n+i,s]})),w=e.count;for(let t=0;t<24;t++)for(let n=0;n<S.length;n++){let r=C[t],i=C[t+1],s=(n+1)%S.length,c=n===0?u.underside:o?n===(a<.5?9:3)?u.web:n===3||n===9?u.soffit:u.flange:u.soffit;e.poly([r[n],r[s],i[s],i[n]],void 0,{color:c})}o&&Yd(e,w,C,a<.5?9:3);let T=o?cf.bays:10,E=d/T,D=o?.2:.11;for(let n=0;n<=T;n++){let i=r+n*E,s=g(i)+x-.025,c=h(i),l=o?cf.postHalf:.12;c-s>.09&&dp(e,up(t,i-l,i+l,a,-D,D),()=>s,()=>c,o?u.arcade:u.steel)}if(s)for(let n=0;n<24;n++){let r=_[n],i=_[n+1],o=t.at(r.s,a),s=t.at(i.s,a),c=r.y+x,l=i.y+x,d=h(r.s),f=h(i.s);if(d-c<.05&&f-l<.05)continue;let p=[[o[0],c,o[1]],[s[0],l,s[1]],[s[0],Math.max(l,f),s[1]],[o[0],Math.max(c,d),o[1]]],m=_c([s[1]-o[1],0,-(s[0]-o[0])]);e.poly(p,void 0,{normal:m,color:u.spandrel}),e.poly([...p].reverse(),void 0,{normal:[-m[0],0,-m[2]],color:u.spandrel})}if(o&&lf(e,{f:t,t:a,sa:r,length:d,halfDepth:D,springDrop:.87,soffit:h,ribTop:e=>g(e)+x,arcade:u.arcade,fill:u.fill,outward:Gf(t,a<.5?0:1),lean:mf.lean}),o){let n=_f,r=(a<.5?1:-1)*(n.inset-D),i=$(n.colour);for(let o=0;o<24;o++){let s=_[o],c=_[o+1],l=s.y+x,u=c.y+x,d=h(s.s),f=h(c.s);if(d-l<.05&&f-u<.05)continue;let p=t.at(s.s,a+r/t.width(s.s)),m=t.at(c.s,a+r/t.width(c.s)),g=[[p[0],l,p[1]],[m[0],u,m[1]],[m[0],Math.max(u,f),m[1]],[p[0],Math.max(l,d),p[1]]],v=_c([m[1]-p[1],0,-(m[0]-p[0])]),y=a<.5?Gf(t,0):Gf(t,1),b=v[0]*y[0]+v[2]*y[2]>0?v:[-v[0],0,-v[2]],S=e.count;e.poly(b===v?g:[...g].reverse(),void 0,{normal:b,color:i}),Nf(e,S,y,n.lean);let C=If.get(e);C||If.set(e,C=[]),C.push([S,e.count])}}return _}function mp(e,t,n,r){let i=vf,a=uf,o=r?[...a.spans.slice(0,2),[a.spans[2][0],t.length]]:[[0,t.length]],s=r?3:2.65;for(let c of[0,1])for(let[l,u]of o){let o=Math.round((u-l)/s),d=(u-l)/o,f=c===0?-1:1,p=(r,i,a,o,s,l,u)=>{let d=-f*a;dp(e,up(t,r,i,c,d-o,d+o),e=>n(e)+s,e=>n(e)+l,u)},m=(r,i,a,o,s,l,u)=>{for(let d of[-o,o]){let o=-f*a+d,p=t.at(r,c+o/t.width(r)),m=t.at(i,c+o/t.width(i));e.poly([[p[0],n(p)+s,p[1]],[m[0],n(m)+s,m[1]],[m[0],n(m)+l,m[1]],[p[0],n(p)+l,p[1]]],void 0,{facing:d>0?Gf(t,1):Gf(t,0),color:u})}};for(let s=0;s<o;s++){let o=l+s*d,u=o+d;if(r){let n=e.count;p(o,u,.25,.2,0,.19,i.coping),p(o+.12,u-.12,.25,.115,.19,.81,i.rail),p(o+.22,u-.22,.25,.125,.24,.76,i.border),m(o+.27,u-.27,.25,.145,.29,.71,i.red),p(o+.31,u-.31,.25,.165,.33,.67,i.panel),p(o,u,.25,.09,a.parapet-.08,a.parapet,i.coping),p(o,o+.17,.25,.145,.19,a.parapet-.08,i.rail),Nf(e,n,Gf(t,c),hf.lean)}else{{let r=e.count;p(o,u,-.04,.06,-a.deckDepth,-.12,i.fascia);let s=pf,l=Gf(t,c),d=(e,r,i)=>{let[a,o]=t.at(e,c+f*r/t.width(e));return[a,n([a,o])+i,o]};e.poly([d(o,.105,s.low),d(u,.105,s.low),d(u,.105,s.high),d(o,.105,s.high)],void 0,{facing:l,color:$(s.band)});let m=s.high-.1;for(let t of[.25,.75]){let n=o+(u-o)*t,r=(u-o)*s.lozenge/2;e.poly([d(n,.112,m-r),d(n+r,.112,m),d(n,.112,m+r),d(n-r,.112,m)],void 0,{facing:l,color:$(s.lozengeColour)})}for(let t of[o,u-s.stile])e.poly([d(t,.111,s.low),d(t+s.stile,.111,s.low),d(t+s.stile,.111,s.high),d(t,.111,s.high)],void 0,{facing:l,color:$(s.stileColour)});Nf(e,r,l,mf.lean)}p(o,u,-.09,.065,-.27,-.17,i.moulding),p(o,u,-.12,.07,-.16,-.06,i.moulding),p(o,o+.14,-.12,.05,-.96,-.29,i.steel)}}if(r){let n=e.count;p(u-.17,u,.25,.145,.19,a.parapet-.08,i.rail),Nf(e,n,Gf(t,c),hf.lean)}}}function hp(e,t){let n=Jf(t.ring),r=uf,i=t.deck,a=r.piers.map(([r,a],o)=>{let s=up(n,r,a,.5,-n.width((r+a)/2)/2,n.width((r+a)/2)/2);return fp(e,n,i,r,a,o===0?t.seatTop:t.ground(s)-.15)}),o=[n.at(0,0),n.at(0,1),n.at(1,1),n.at(1,0)],s=e=>i(e)-r.deckDepth;dp(e,o,e=>s(e)-r.rib.depth-r.rise-.12,s,vf.stone[3]);let c=r.spans[2][1],l=[n.at(c,0),n.at(c,1),n.at(n.length,1),n.at(n.length,0)],u=fp(e,n,i,c,n.length,t.ground(l)-.15);a.push(u);{let t=[n.at(c-.03,-.32/n.width(c)),n.at(c-.03,1+.32/n.width(c))],r=u.bottom,i=u.top;e.poly([[t[0][0],r,t[0][1]],[t[1][0],r,t[1][1]],[t[1][0],i,t[1][1]],[t[0][0],i,t[0][1]]],void 0,{facing:Xf(n.at(c,.5),n.at(c-1,.5)),color:vf.shade})}let d=r.spans.flatMap(([t,a])=>Array.from({length:r.ribsPerSpan},(o,s)=>{let c=.04+s*.92/(r.ribsPerSpan-1);return pp(e,n,i,t,a,c,s===0||s===r.ribsPerSpan-1,s===1||s===r.ribsPerSpan-2)}));mp(e,n,i,!1);let f=e.count;return mp(e,n,i,!0),{frame:n,piers:a,ribs:d,archEnd:f}}function gp(e,t){let n=Jf(t.ring),r=t.deck,i=[];for(let a of t.columns){let t=Xf(n.at(a.s,0),n.at(a.s,1)),o=[-t[2],0,t[0]],s=n.at(a.s,0),c=([e,n])=>(e-s[0])*t[0]+(n-s[1])*t[2],l=Math.min(...a.cols.map(c));for(let[n,s]of a.cols){let a=r([n,s])-Sf.girder,u=Br.platform,d=c([n,s])!==l,f=e.count;if(rp(e,n,s,u,a,t,o,d?df.deepColumn:df.column,d?np.rear:1),i.push({x:n,z:s,bottom:u,top:a}),d){let t=Ff.get(e);t||Ff.set(e,t=[]),t.push([f,e.count])}}}let a=e.count;Qf(e,n,r,n.length/Math.max(1,Math.round(n.length/2.2))),tf(e,a,n,r,!1),tp(e,n,r,t.columns),a=e.count,Zf(e,n,r),tf(e,a,n,r,!0);let o=$d(e,n,r),s=t.ground?bp(e,n,r,t.ground):null,c=ep(e,n,r);return{frame:n,columns:i,front:o,ramp:s,end:c,abutment:t.ground?_p(e,n,r,t.ground,c):null}}function _p(e,t,n,r,i){let a=Df,o=Af,s=Sf,c=n(t.at(0,.5)),l=.24+o.proud,u=t.width(0),d=-a.gap,f=-a.gap-a.length,p=(e,n)=>up(t,e,n,.5,-u/2-l,u/2+l),m=(e=>{let t=1/0;for(let n of e)for(let i of e)t=Math.min(t,r((n[0]+i[0])/2,(n[1]+i[1])/2));return t})(p(f-a.batter-a.plinth[1],d))-.3,h=e.count,g=c-a.string[0],_=(e,n=0)=>{let r=a.batter*Math.max(0,Math.min(1,(g-e)/(g-m)))+n;return up(t,f-r,d,.5,-u/2-l-r,u/2+l)},v=(t,n,r)=>{for(let i=t,o=0;i<n-1e-6;i+=a.course,o++){let t=Math.min(i+a.course,n);dp(e,r((i+t)/2),()=>i,()=>t,$(a.stone[o%2]))}};v(i.low,c-.02,()=>p(d,0)),dp(e,_(m,a.plinth[1]),()=>m,()=>m+a.plinth[0],$(a.plinthColour));for(let t=m+a.plinth[0],n=0,r=g-a.string[1];t<r-1e-6;t+=a.course,n++){let i=Math.min(t+a.course,r),o=Tc(_(t)),s=Tc(_(i)),c=$(a.stone[n%2]);for(let n=0;n<o.length;n++){let r=(n+1)%o.length;e.poly([[o[r][0],t,o[r][1]],[o[n][0],t,o[n][1]],[s[n][0],i,s[n][1]],[s[r][0],i,s[r][1]]],void 0,{color:c})}}dp(e,_(g,a.string[2]),()=>g-a.string[1],()=>g,$(df.coping)),v(g,c-.02,()=>_(g));let y=e.count;{let t=p(f,0).map(e=>[e[0],c-.02,e[1]]);e.poly([t[0],t[3],t[2],t[1]],void 0,{facing:[0,1,0],color:$(a.road)})}for(let n of[0,1]){let r=n?1:-1,i=e=>r*(l-e);dp(e,up(t,f,0,n,i(.3),i(0)),()=>c-.02,()=>c+s.parapet-s.coping,$(df.balustrade)),dp(e,up(t,f,0,n,i(.34),i(-.04)),()=>c+s.parapet-s.coping,()=>c+s.parapet,$(df.coping))}Nf(e,h,Gf(t,0),s.lean.stone),Uf(e,h,a.course,m+a.plinth[0],y);{let n=Xf(t.at(0,.5),t.at(1,.5)),r=Cd.get(e),i=g-a.string[1]+.001;for(let t=h;t+3<e.count;t+=4){let o=[t,t+1,t+2,t+3];if(!o.every(t=>e.normals[3*t]*n[0]+e.normals[3*t+2]*n[2]>.9&&e.positions[3*t+1]<=i))continue;let s=o.reduce((t,n)=>t+e.positions[3*n+1],0)/4,c=Math.floor((s-m)/a.course),l=Math.floor(Math.abs(Math.sin(c*12.9898+4.1)*43758.5453)*3)%3,u=$(a.underTones[l]);for(let t of o)e.colors.splice(3*t,3,...u),r?.delete(t)}let o=e=>a.batter*Math.max(0,Math.min(1,(g-e)/(g-m))),s=e=>-u/2-l-o(e),c=(e,n)=>{let r=d+a.rimProud,[i,o]=t.at(r,.5+e/t.width(r));return[i,n,o]},f=g-a.string[1],p=m+a.plinth[0];{let t=e.count;e.poly([c(s(p),p),c(s(p)+a.rimWidth,p),c(s(f)+a.rimWidth,f),c(s(f),f)],void 0,{facing:n,color:$(a.rim)}),Hf(e,t)}}return{lintel:[d,0],abutment:[f,d],foot:m,top:c}}var vp={from:104,window:[1.2,2.1],bay:2.1,storey:3.5,sill:1.6,glass:.2,string:.22,course:.12,clear:1.2,back:.12,glassColour:4739162,stringColour:11773063,stoneColour:10719862,frame:.14,wallFloor:14.8,skyGlass:8886184,bar:.08,bars:.3,cornice:.45,corniceOut:.32,corniceShade:6116422};function yp(e,t,n){let r=vp,i=Ju,a=i.line,o=Br.ground,s=Wo(t),c=e=>{let t=!1;for(let n=0,r=s.length-1;n<s.length;r=n++)s[n][1]>e[1]!=s[r][1]>e[1]&&e[0]<(s[r][0]-s[n][0])*(e[1]-s[n][1])/(s[r][1]-s[n][1])+s[n][0]&&(t=!t);return t},l=Math.max(...s.map(e=>e[0])),u=e.count,d=0,f=[],p=(t,n,r,i,a,o,s,c)=>{let l=(e,t)=>[e[0]+r[0]*i,t,e[1]+r[1]*i],u=$(s),d=$(c??s);e.poly([l(t,a),l(n,a),l(n,o),l(t,o)],void 0,{facing:[-r[0],0,-r[1]],colors:[u,u,d,d]})},m=(e,t,n,i,a,s,c,l)=>{for(let u=o+r.sill;u+r.window[1]<=a-r.clear;u+=r.storey)if(!(u-r.string-.05<l)){p(e,t,n,i-r.course,u-r.string-.05,u-.05,r.stringColour);for(let t=r.bay/2;t+r.window[0]/2<=c;t+=r.bay){let a=[e[0]+s[0]*t,e[1]+s[1]*t],o=r.window[0]/2,c=e=>[a[0]+s[0]*e,a[1]+s[1]*e];p(c(-o-r.frame),c(o+r.frame),n,i-r.course,u-r.frame,u+r.window[1]+r.frame,r.stringColour),p(c(-o),c(o),n,i-r.glass,u,u+r.window[1],r.glassColour,r.skyGlass),d++,p(c(-o),c(o),n,i-r.bars,u+r.window[1]/2-r.bar/2,u+r.window[1]/2+r.bar/2,r.stringColour),p(c(-r.bar/2),c(r.bar/2),n,i-r.bars,u,u+r.window[1],r.stringColour)}}};for(let t=0;t+1<a.length;t++){let s=a[t],u=a[t+1],d=Math.hypot(u[0]-s[0],u[1]-s[1]),h=[(u[0]-s[0])/d,(u[1]-s[1])/d],g=[-h[1],h[0]],_=Math.max(1,Math.round(d/i.piece)),v=d/_;for(let t=0;t<_;t++){let a=[s[0]+h[0]*v*t,s[1]+h[1]*v*t],u=[s[0]+h[0]*v*(t+1),s[1]+h[1]*v*(t+1)],d=[(a[0]+u[0])/2,(a[1]+u[1])/2];if(d[0]<r.from||d[0]>l+1)continue;let _=(e,t)=>[e[0]+g[0]*t,e[1]+g[1]*t],y=![a,u,d].some(c);if(y){let e=Math.max(...[a,d,u].map(e=>{let t=_(e,i.slab);return n.heightAt(t[0],t[1])}))+.05;e-o>=4&&(m(a,u,g,0,e+i.parapet,h,v,r.wallFloor),f.push({a,c:u,top:e+i.parapet}))}let b=_(a,i.floor),x=_(u,i.floor),S=_(d,i.floor);if(!y&&[b,x,S].every(e=>!c(e))){let t=Math.min(...[b,S,x].map(e=>Math.max(...[.6,1.5,3,5].map(t=>{let r=_(e,t);return n.heightAt(r[0],r[1])}))));if(t-o>=4){p(b,x,g,-r.back,o-.1,t,r.stoneColour),m(b,x,g,-r.back,t,h,v,-1/0),f.push({a:b,c:x,top:t});let n=-r.back-r.corniceOut,i=(e,t)=>[e[0]-h[0]*t,e[1]-h[1]*t],a=i(b,.02),s=i(x,-.02),c=(e,t,n)=>[e[0]+g[0]*t,n,e[1]+g[1]*t];p(a,s,g,n,t-r.cornice,t+.05,r.stringColour),e.poly([c(a,-r.back,t-r.cornice),c(s,-r.back,t-r.cornice),c(s,n,t-r.cornice),c(a,n,t-r.cornice)],void 0,{facing:[0,-1,0],color:$(r.corniceShade)}),e.poly([c(a,n,t+.05),c(s,n,t+.05),c(s,-r.back,t+.05),c(a,-r.back,t+.05)],void 0,{facing:[0,1,0],color:$(r.stringColour)})}}}}return{faces:f,windows:d,vertices:[u,e.count]}}function bp(e,t,n,r){let i=t.length,a=t.at(i,0),o=t.at(i,1),s=t.at(i,.5),c=t.at(i-5,.5),l=[(s[0]-c[0])/5,(s[1]-c[1])/5],u=(e,t)=>{let n=[a[0]+(o[0]-a[0])*t,a[1]+(o[1]-a[1])*t];return[n[0]+l[0]*e,n[1]+l[1]*e]},d=n(s),f=e=>Math.max(...[0,.25,.5,.75,1].map(t=>{let n=u(e,t);return r(n[0],n[1])})),p=0;for(;p<40&&f(p)<d-.05;)p+=1;let m=Math.max(d-.05,f(p)),h=e=>d+(m-d)*e/Math.max(1,p),g=[u(0,0),u(p,0),u(p,1),u(0,1)],_=[];for(let t=0;t<p;t+=2){let n=Math.min(p,t+2),i=h(t),a=h(n),o=Math.min(...[0,.5,1].flatMap(e=>[u(t,e),u(n,e)]).map(e=>r(e[0],e[1])))-.15,s=(e,t,n)=>{let r=u(e,t);return[r[0],n,r[1]]};e.poly([s(t,.03,i),s(t,.97,i),s(n,.97,a),s(n,.03,a)],void 0,{facing:[0,1,0],color:$(5658715)}),e.poly([s(t,.03,i),s(n,.03,a),s(n,.97,a),s(t,.97,i)],void 0,{facing:[0,-1,0],color:$(df.pier)});for(let r of[.015,.985]){let s=u(t,r),c=u(n,r),l=(i+a)/2;bc(e,s,c,o,l+1.1-.12,.25,$(df.pier),.01),bc(e,s,c,l+1.1-.12,l+1.1,.32,$(df.coping),.01)}let c=u((t+n)/2,.5);_.push({k:(t+n)/2,y:(i+a)/2,ground:r(c[0],c[1])})}return{length:p,footprint:g,profile:_,start:d,end:m}}export{Ru as $,Fr as $n,Ks as $t,Vd as A,ta as An,Ie as Ar,Mc as At,ld as B,ji as Bn,_c as Bt,lp as C,to as Cn,L as Cr,Bc as Ct,sf as D,ka as Dn,ze as Dr,Pc as Dt,af as E,za as En,We as Er,Fc as Et,kd as F,xa as Fn,xc as Ft,rd as G,Kr as Gn,K as Gt,fd as H,hi as Hn,Us as Ht,Ad as I,ya as In,Sc as It,$u as J,Hr as Jn,wo as Jt,sd as K,Gr as Kn,To as Kt,Fd as L,ca as Ln,wc as Lt,Rd as M,aa as Mn,Fe as Mr,vc as Mt,Od as N,$i as Nn,Dc as Nt,Zd as O,Sa as On,Ue as Or,Lc as Ot,Ld as P,ua as Pn,yc as Pt,Du as Q,Wr as Qn,Gs as Qt,Nd as R,qi as Rn,Ec as Rt,Yf as S,uo as Sn,xt as Sr,Rc as St,Qd as T,Ba as Tn,et as Tr,Gc as Tt,md as U,Qr as Un,mo as Ut,id as V,wi as Vn,bc as Vt,nd as W,Br as Wn,po as Wt,Uu as X,Ur as Xn,Ao as Xt,Zu as Y,Jr as Yn,vo as Yt,du as Z,qr as Zn,ko as Zt,hp as _,Yo as _n,tn as _r,Rl as _t,hf as a,ac as an,Mr as ar,fu as at,Lf as b,Ls as bn,Bt as br,Zc as bt,Sf as c,ps as cn,gr as cr,Hu as ct,ap as d,_o as dn,Gn as dr,bu as dt,Do as en,Nr as er,yu as et,Ef as f,Wo as fn,bn as fr,pu as ft,Rf as g,Jo as gn,dn as gr,zl as gt,Jf as h,oc as hn,cn as hr,Ll as ht,pf as i,pc as in,Sr as ir,ru as it,zd as j,Xi as jn,Pe as jr,Tc as jt,Bd as k,la as kn,Je as kr,Ic as kt,wf as l,Rs as ln,pr as lr,tu as lt,kf as m,Ws as mn,xn as mr,Il as mt,uf as n,Ko as nn,zr as nr,Wu as nt,ff as o,Ys as on,wr as or,Ou as ot,Pf as p,Go as pn,fn as pr,Jl as pt,od as q,Vr as qn,Xo as qt,gf as r,sc as rn,Rr as rr,qu as rt,zf as s,qs as sn,Tr as sr,lu as st,Cf as t,ho as tn,Lr as tr,cu as tt,ip as u,Hs as un,er as ur,Lu as ut,yp as v,Io as vn,en as vr,Pl as vt,op as w,Ia as wn,$e as wr,zc as wt,gp as x,qo as xn,St as xr,tl as xt,Wf as y,Qs as yn,Xt as yr,sl as yt,gd as z,Vi as zn,Cc as zt};