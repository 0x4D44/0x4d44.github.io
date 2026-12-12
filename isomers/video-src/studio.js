// Virtual rostrum camera. Coordinates are in 1920 × 1080 film pixels.
const W = 1920, H = 1080, X = W/2, Y = H/2;
const canvas = document.createElement('canvas');
canvas.width = W;
canvas.height = H;
const c = canvas.getContext('2d',{alpha:false, willReadFrequently:true});
const {PI, sin, cos, sqrt, hypot, exp, abs, max, min, pow} = Math, TAU = PI*2;
const ink = '#f4f8ff', mist = '#b4cce5', mint = '#63f3ce', amber = '#ffcf78', coral = '#ff8074';
const clamp = x => min(1,max(0,x));
const lerp = (a,b,f) => a+(b-a)*f;
function ease(a,b,t) {
  const f = clamp((t-a)/(b-a));
  return f*f*(3-2*f);
}
function seed(i) {
  const n = sin(34.873*i+89.11)*16348.49;
  return n-Math.floor(n);
}
function layer(alpha,draw) {
  if (alpha<=0) return;
  c.save();
  c.globalAlpha *= clamp(alpha);
  draw();
  c.restore();
}
function text(s,x,y,px,color=ink,face='bold',align='center',spacing=0) {
  c.font = face==='serif' ? 'italic '+px+'px Georgia, serif' :
    face==='mono' ? '500 '+px+'px Menlo, monospace' :
    (face==='bold'?'700 ':'500 ')+px+'px "Avenir Next", Arial, sans-serif';
  c.textAlign = align;
  c.letterSpacing = spacing+'px';
  c.textBaseline = 'middle';
  c.fillStyle = color;
  c.fillText(s,x,y);
  c.letterSpacing = '0px';
}
function label(s,x,y,color=mint,px=31) {
  text(s.toUpperCase(),x,y,px,color,'mono','center',4);
}
function line(x,y,u,v,col,w=2) {
  c.strokeStyle = col;
  c.lineWidth = w;
  c.beginPath();
  c.moveTo(x,y);
  c.lineTo(u,v);
  c.stroke();
}
function circle(x,y,r,color,w=0,start=0,end=TAU) {
  c.beginPath();
  c.arc(x,y,r,start,end);
  if (w) { c.lineWidth=w; c.strokeStyle=color; c.stroke(); }
  else { c.fillStyle=color; c.fill(); }
}
function glow(x,y,r,col,level=1,aspect=1) {
  layer(level,()=>{
    c.translate(x,y);
    c.scale(1,aspect);
    c.globalCompositeOperation='lighter';
    const g=c.createRadialGradient(0,0,0,0,0,r);
    for (const [pos,a] of [[0,'ff'],[.19,'a0'],[.54,'35'],[1,'00']]) g.addColorStop(pos,col+a);
    c.fillStyle=g;
    c.fillRect(-r,-r,r*2,r*2);
  });
}
function glint(x,y,col,a) {
  glow(x,y,180,col,a*.53,.55);
  glow(x,y,530,col,a*.8,.024);
  glow(x,y,26,ink,a);
}
function orbit(x,y,r,t,col,amount=1) {
  layer(amount,()=>{
    c.translate(x,y);
    c.rotate(t*.12);
    circle(0,0,r,col+'55',1.6);
    for (let i=0;i<120;i++) {
      const a=i*TAU/120, u=cos(a),v=sin(a),l=(i%10===0?19:6);
      line(u*(r+8),v*(r+8),u*(r+8+l),v*(r+8+l),col+(l===6?'56':'c0'),l===6?1.5:3);
    }
    for (let j=0;j<2;j++) {
      const a=PI*j+t*.18;
      circle(0,0,r,col,3,a-.37,a);
      glow(r*cos(a),r*sin(a),46,col,.5);
      circle(r*cos(a),r*sin(a),5,ink);
    }
  });
}
function space(t) {
  c.fillStyle='#040a18';
  c.fillRect(0,0,W,H);
  glow(300+110*sin(t*.17),350,1040,'#0c4659',.72);
  glow(1540,590+200*sin(.11*t),1050,'#302463',.6);
  glow(940,0,740,'#0b3448',.65);
  // Slow parallax, from points of light out to defocused foreground dust.
  for (let i=0;i<255;i++) {
    const z=seed(i), a=seed(i+2000)*TAU;
    const x=((W+240)*seed(i+300)+t*(.5+z)*7+70*sin(a+t*.12))%(W+240)-120;
    const y=(H+200)*seed(i+600)-100+60*cos(a+t*.15);
    const col=i%5?mint:amber;
    const brightness=.55+.42*sin(a+t*(.17+.5*z));
    if (z>.92) glow(x,y,30+55*seed(i+930),col,.09*brightness);
    else layer((.12+.5*z)*brightness,()=>circle(x,y,.6+2*z,col));
  }
}

// A sphere's projected normals do not change with camera distance in orthographic
// projection. Sample the studio lights once per enamel, then shade neighbours live.
const materials = {
  C:[.456,47,73,124], H:[.279,215,234,251], O:[.433,247,50,49],
  Cl:[.58,20,203,157], F:[.445,255,195,58], Br:[.62,224,79,47]
};
const atlases = {};
function enamel(el) {
  if (atlases[el]) return atlases[el];
  const S=640, tile=document.createElement('canvas');
  tile.width=tile.height=S;
  const g=tile.getContext('2d'), img=g.createImageData(S,S);
  const base=materials[el].slice(1);
  for (let j=0;j<S;j++) for (let i=0;i<S;i++) {
    const x=(i+.5)*2/S-1,y=(j+.5)*2/S-1,r=x*x+y*y;
    if (r>1) continue;
    const z=sqrt(1-r);
    const key=clamp(-.46*x-.73*y+.49*z);
    const rim=pow(1-z,2.6);
    const left=pow(clamp(-.9*x-.16*y-.14*z+.21),6);
    const right=pow(clamp(.88*x-.4*y-.34*z+.26),5);
    const strip=exp(-pow((x+.31+.48*y)/.34,4)-pow((y+.57-.17*x)/.092,4));
    const spec=exp(-42*((x+.365)**2+(y+.46)**2));
    const spark=exp(-360*((x+.44)**2+(y+.51)**2));
    const low=exp(-80*(y-.80+.42*x*x)**2)*.24;
    const broad=exp(-10*((x+.3)**2+(y+.61)**2));
    const light=.19+.87*key+.14*pow(z,3)+low+.65*left+.63*right;
    const highlight=.38*strip+.59*spec+.9*spark+.19*broad;
    const k=(j*S+i)*4;
    for (let ch=0;ch<3;ch++) {
      const edge=[88,203,255][ch]*left*.56+[246,176,119][ch]*right*.55+[97,175,255][ch]*rim;
      img.data[k+ch]=base[ch]*light+edge+[236,249,255][ch]*highlight+[5,9,17][ch];
    }
    img.data[k+3]=255*clamp((1-r)*S*.27);
  }
  g.putImageData(img,0,0);
  atlases[el]=tile;
  return tile;
}
function ball(p,letters=false) {
  const {x,y,r,el}=p;
  if (r<.4) return;
  c.drawImage(enamel(el),x-r,y-r,r*2,r*2);
  if (letters) {
    const dark=el==='H'||el==='F'||el==='Cl';
    text(el,x,y+r*.1,r*(el.length===2?.76:.89),dark?'#082136':ink);
  }
}
function tube(a,b,r) {
  const d=hypot(b.y-a.y,b.x-a.x);
  if (d<.1) return;
  c.save();
  c.translate(a.x,a.y);
  c.rotate(Math.atan2(b.y-a.y,b.x-a.x));
  const shine=c.createLinearGradient(0,-r,0,r);
  for (const [v,col] of [[0,'#6d91b5'],[.14,'#cbe3ed'],[.25,'#ffffff'],[.42,'#b2cfdf'],[.8,'#465979'],[.94,'#668da8'],[1,'#afcad5']])
    shine.addColorStop(v,col);
  c.fillStyle=shine;
  c.fillRect(0,-r,d,r*2);
  const ao=c.createLinearGradient(0,0,d,0);
  for(const [v,a] of [[0,'d8'],[.28,'84'],[.48,'00'],[.56,'00'],[.78,'84'],[1,'d8']])
    ao.addColorStop(v,'#000519'+a);
  c.fillStyle=ao;
  c.fillRect(0,-r,d,r*2);
  c.restore();
}
function project(model,cx,cy,s,yaw=0,pitch=0,roll=0,mirror=1) {
  return model.atoms.map(([el,a,b,d])=>{
    const u=a*cos(yaw)+d*sin(yaw), v=d*cos(yaw)-a*sin(yaw);
    const h=b*cos(pitch)-v*sin(pitch), z=v*cos(pitch)+b*sin(pitch);
    return {el,x:cx+mirror*s*(u*cos(roll)-h*sin(roll)),y:cy+s*(h*cos(roll)+u*sin(roll)),
      z:s*z,r:s*materials[el][0]};
  });
}
function drawModel(model,pts,s,letters=false,bond=1) {
  const parts=pts.map(p=>[p.z,()=>{
    ball(p);
    // Project soft contact shadows from atoms closer to camera.
    for (const q of pts) {
      const dist=hypot(p.x-q.x,p.y-q.y);
      if (q.z<=p.z || dist>p.r*1.7+q.r || p.r<1) continue;
      c.save();
      c.beginPath(); c.arc(p.x,p.y,p.r,0,TAU); c.clip();
      const shade=c.createRadialGradient(q.x,q.y,q.r*.72,q.x,q.y,q.r+p.r*.67);
      shade.addColorStop(0,'#000311c0'); shade.addColorStop(1,'#00071a00');
      c.fillStyle=shade;c.fillRect(p.x-p.r,p.y-p.r,p.r*2,p.r*2);c.restore();
    }
    if (letters) layer(letters===true?1:letters,()=>{
      const dark=['Cl','F','H'].includes(p.el);
      text(p.el,p.x,p.y+p.r*.1,p.r*(p.el.length===2?.75:.9),dark?'#082034':ink);
    });
  }]);
  for (const [i,j,n] of model.bonds) {
    const a=pts[i],b=pts[j],angle=Math.atan2(b.y-a.y,b.x-a.x);
    parts.push([(a.z+b.z)*.5-.01,()=>layer(bond,()=>{
      for (const k of (n===2?[-1,1]:[0])) {
        const dx=k*sin(angle)*s*.146,dy=-k*cos(angle)*s*.146;
        // The near atom occludes the cylinder. On the far atom start
        // at its projected surface, never across an element symbol.
        const d=hypot(a.x-b.x,a.y-b.y,a.z-b.z)||1;
        const inset=(p,q)=>({
          x:p.x+dx+(q.x-p.x)*p.r*.92/d,
          y:p.y+dy+(q.y-p.y)*p.r*.92/d
        });
        tube(inset(a,b),inset(b,a),s*(n===2?.066:.091)*bond);
      }
    })]);
  }
  parts.sort((a,b)=>a[0]-b[0]).forEach(([,draw])=>draw());
}
function focusRing(p,col,t,opacity=1) {
  layer(opacity,()=>{
    const r=p.r+14+4*sin(t*4);
    circle(p.x,p.y,r,col,3);
    circle(p.x,p.y,r+8,col+'8c',2,t,t+1.6);
    glow(p.x+r*cos(t),p.y+r*sin(t),32,col,.85);
  });
}
