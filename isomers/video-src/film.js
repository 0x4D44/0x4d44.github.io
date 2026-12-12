// Positive y points down the screen, positive z towards the viewer.
const ethanol = {
  atoms:[['C',-1.25,.35,0],['C',0,-.45,0],['O',1.18,.30,0],['H',2.01,-.2,0],
    ['H',-1.25,1.43,0],['H',-1.88,-.01,.88],['H',-1.88,-.01,-.88],
    ['H',0,-1.07,.89],['H',0,-1.07,-.89]],
  bonds:[[0,1],[1,2],[2,3],[0,4],[0,5],[0,6],[1,7],[1,8]]
};
const ether = {
  atoms:[['C',-1.2,.33,0],['C',1.2,.33,0],['O',0,-.43,0],
    ...[-1,1].flatMap(k=>[['H',1.2*k,1.41,0],['H',1.84*k,-.07,.86],['H',1.84*k,-.07,-.86]])],
  bonds:[[0,2],[1,2],[0,3],[0,4],[0,5],[1,6],[1,7],[1,8]]
};
function alkene(trans) {
  const k=trans?-1:1;
  return {atoms:[['C',-.67,0,0],['C',.67,0,0],['Cl',-1.53,-1.48,0],['Cl',1.53,-1.48*k,0],
    ['H',-1.21,.94,0],['H',1.21,.94*k,0]],bonds:[[0,1,2],[0,2],[0,4],[1,3],[1,5]]};
}
// A reflection through x=0 leaves Br and Cl fixed and exchanges the F and H directions.
const tetra = {
  atoms:[['C',0,0,0],['Br',0,-1.90,0],['Cl',0,.59,1.67],['F',-1.11,.455,-.643],['H',.90,.368,-.52]],
  bonds:[[0,1],[0,2],[0,3],[0,4]]
};
function intro(t) {
  const gas=ease(2.45,4.1,t), reveal=ease(5.34,6.35,t), x=lerp(960,480,gas);
  const level=612+50*sin(.7*t);
  // Follow a falling drop into a cross-section of a moving liquid surface.
  c.save();
  c.beginPath();c.rect(0,0,x*2,H);c.clip();
  glow(x,level,690,mint,.25,.42);
  for (let j=0;j<15;j++) {
    c.beginPath();
    for (let i=-8;i<=W+8;i+=6) {
      const u=i-x, ripple=sin(.026*abs(u)-5.8*t)*exp(-((abs(u)-310*(t-1.09))**2)/56000);
      const y=level+40*sin(i*.004+t+j*.21)+j*7+27*cos(i*.009-1.3*t+j*.18)+ripple*42;
      if(i===-8)c.moveTo(i,y);else c.lineTo(i,y);
    }
    c.strokeStyle=j===0?'#adfff5':'#7affea50'; c.lineWidth=j===0?5:1.7;c.stroke();
    c.lineTo(W,H); c.lineTo(0,H);c.closePath();
    const g=c.createLinearGradient(0,level-78,0,H);
    g.addColorStop(0,'#42efda36');g.addColorStop(.55,'#064c6a27');g.addColorStop(1,'#04132833');
    c.fillStyle=g;c.fill();
  }
  for(let i=0;i<77;i++) {
    const u=seed(i+32)*2-1,y=1100-((seed(i+11)*390+t*65)%390),r=2+14*seed(i);
    circle(x+u*x,y,r,'#92f6ef68',1.5);
    circle(x+u*x-r*.25,y-r*.52,r*.17,'#f6ffffa0');
  }
  if(t<1.09) {
    const y=42+521*t*t;
    glow(x,y,172,mint,.34);
    circle(x,y,58,'#c6ffef',4);
    circle(x,y,51,'#efffff',6,3.62,4.42);
    circle(x,y,51,'#7bf5ef',8,.56,1.63);
    glow(x-22,y-35,23,ink,.78);
  }
  for(let j=0;j<36;j++) {
    const d=t-1.13-.37*seed(j+109);
    if (d>0&&d<1.25) {
      const h=400+470*seed(j+37),v=h*d-770*d*d;
      if(v>0)circle(x+(seed(j+14)-.5)*d*750,level-v,2+7*seed(j+52),'#a6fff5cc');
    }
  }
  c.restore();
  layer(gas,()=>{
    const u=x+960;
    c.save();c.beginPath();c.rect(2*x,0,W-2*x,H);c.clip();
    glow(u,670,670,'#ea7846',.27,.66);
    for(let j=0;j<66;j++) {
      c.beginPath();
      for(let k=0;k<=100;k++) {
        const a=k/100,b=j/66,y=1150-a*1210+30*cos(a*7+b);
        const xx=u+470*(b-.5)+106*sin(9*a+b*5+t*.9)+125*cos(4*a+b*3+t*.73)+68*sin(a*14+3*b-t);
        c.lineTo(xx,y);
      }
      c.strokeStyle='#ffd69c24'; c.lineWidth=2; c.stroke();
    }
    for(let i=0;i<99;i++) {
      const xx=u+405*sin(seed(i)*16+t*.5),y=1100-(seed(i+46)*1200+t*(75+90*seed(i+99)))%1200;
      glow(xx,y,11+25*seed(i),amber,.28);
      circle(xx,y,1.5+4*seed(i),'#fff2c0cc');
    }
    c.restore();
    line(2*x,78,2*x,968,'#ffffff77',2);
    glint(2*x,550,amber,sin(gas*PI));
  });
  for (const [cx,str,col,opacity] of [[x,'Liquid',mint,ease(1.02,1.67,t)],[x+960,'Gas',amber,gas]]) {
    layer(opacity,()=>{
      glow(cx,375,510,'#010d12',.25);
      label(str,cx,lerp(282,214,reveal),col,41);
      text('C₂H₆O',cx,394,148,ink,'bold');
    });
  }
  layer(ease(1.36,1.88,t)*(1-reveal),()=>text('20 °C    /    1 atm',X,864,36,ink,'mono'));
  layer(reveal,()=>{
    c.fillStyle='#07192c'; c.fillRect(0,756,W,162);
    text('How can both be true?',X,838,78,ink,'serif');
  });
}
function title(t,finish=false) {
  const time=finish?t-92:t-12.6;
  const k=finish?1:ease(0,.7,time);
  layer(k,()=>{
    glow(X,465,850,'#246879',.45);
    for (const [j,m] of [ethanol,ether].entries()) {
      const side=j?1:-1, s=216+7*time;
      const p=project(m,X+side*(965-22*time),520-135*side,s,side*(.53+.16*time),-.5,.68*side);
      drawModel(m,p,s);
    }
    const shade=c.createLinearGradient(0,0,W,0);
    for(const [v,a] of [[0,'00'],[.24,'83'],[.38,'fa'],[.62,'fa'],[.76,'83'],[1,'00']])
      shade.addColorStop(v,'#051023'+a);
    c.fillStyle=shade;c.fillRect(0,0,W,H);
    orbit(X,510,383,t,mint,.45);
    label('C₂H₆O',X,312,mint,48);
    text('Isomers',X,498,206+4*time,ink,'bold','center',-3);
    line(700,630,1220,630,mint,2);
    glint(700+520*ease(0,2.6,time),630,mint,.7);
    text('Same formula, different worlds',X,721,53,amber,'serif');
  });
}
function inventory(t) {
  layer(1-ease(12.45,13.17,t),()=>{
    const spec=[['C',2,400,'carbon',8],['H',6,960,'hydrogen',9.15],['O',1,1520,'oxygen',10.03]];
    text('C₂H₆O',X,178,136);
    for(const [el,n,x,name,start] of spec) {
      const k=ease(start-.2,start+.5,t);
      orbit(x,510,214,t,el==='O'?coral:mint,.3+.5*k);
      for(let i=0;i<n;i++) {
        const f=ease(start-.24+i*.115,start+.45+i*.115,t),a=t*.24+i*TAU/n;
        const r=n===1?0:n===2?91:126;
        const y=510+r*sin(a);
        layer(f,()=>ball({el,x:x+r*cos(a)+(1-f)*sin(i*16+1)*320,y:y-460*(1-f),
          r:materials[el][0]*(n===1?231:161)*(.5+.5*f)},true));
      }
      layer(k,()=>label(n+' '+name+(n>1?'s':''),x,814,el==='O'?coral:ink,34));
    }
  });
  if(t>12.6) title(t);
}

function pair(t,quiz=false) {
  const split=quiz?1:ease(22.95,24.13,t), answer=quiz?ease(89.96,90.38,t):0;
  const size=lerp(215,150,split),left=lerp(1197,490,split);
  const settle=quiz?1:ease(15.8,19.6,t);
  layer(1-split,()=>{
    text('Follow the',122,351,87,ink,'bold','left');
    text('oxygen.',122,453,106,coral,'serif','left');
    layer(ease(19.3,20.15,t),()=>{
      text('Ethanol',122,661,65,ink,'bold','left');
      text('CH₃CH₂OH',122,750,58,mint,'mono','left');
    });
  });
  layer(split,()=>{
    if(quiz) {
      text('Which is the liquid?',X,146,86);
      const f=clamp((t-86.2)/3.8);
      circle(X,501,55,'#4a6382',4);
      circle(X,501,55,amber,6,-PI/2,-PI/2+f*TAU);
      text(f===1?'A':String(4-Math.floor(4*f)),X,505,52,amber);
    } else {
      const f=ease(28.5,29.3,t);
      layer(1-ease(0,.48,f),()=>text('Where is the oxygen?',X,132,80));
      layer(ease(.49,1,f),()=>text('Structural isomers',X,132,87));
      line(X,265,X,821,'#849ac45c');
    }
  });
  for(const [j,m] of [ethanol,ether].entries()) {
    const x=j?1430:left, scale=j?150:size;
    const u=j?ease(23.66,26.6,t):settle;
    const show=quiz?1:j?ease(23.4,24.16,t):1;
    layer(show*(j?1-answer*.64:1),()=>{
      const yaw=j?.07*sin(1.09*t):.58+.055*sin(1.09*t);
      const pitch=(j?.55:.26)+.045*sin(.96*t);
      const p=project(m,x,467,scale,yaw,pitch,.045*sin(t));
      orbit(x,467,scale*2.13,t,j?amber:mint,.35);
      p.forEach((a,i)=>{
        const f=ease(i*.034,.71+i*.034,u);
        a.x+=(1-f)*(a.x-x)*(j ? .31 : .39);
        a.y+=(1-f)*(a.y-467)*.56;
        if(i!==2) a.r*=f;
      });
      glow(p[2].x,p[2].y,scale*1.15,coral,.43);
      drawModel(m,p,scale,ease(.64,1,u),ease(.52,1,u));
      const ring=quiz?answer*(1-j):j?ease(25,26.6,t):ease(17.8,19.5,t);
      focusRing(p[2],coral,t,ring);
      if(!j) focusRing(p[3],mint,t,quiz?answer:ease(21,21.8,t)*(1-split));
      layer(split,()=>{
        const col=j?amber:mint;
        if(quiz) {
          text(j?'B     CH₃OCH₃':'A     CH₃CH₂OH',x,784,54,col,'mono');
          layer(answer,()=>text(j?'Gas':'Ethanol  ·  Liquid',x,869,61,col));
        } else {
          layer(ease(.6,.98,u),()=>text(j?'Dimethyl ether':'Ethanol',x,787,59));
          text(j?'CH₃–O–CH₃':'CH₃–CH₂–OH',x,860,48,col,'mono');
        }
      });
    });
  }
}
function bonding(t) {
  if(t<37) {
    const a=ease(32,33.48,t),join=ease(33.15,34.3,t);
    const s=138+1.2*(t-32);
    const ox=951-1.39*s,oy=502+7*cos(t*2);
    for(let k=0;k<2;k++) {
      // Roll the donor's O–H onto the horizontal, then tilt around
      // that same axis, keeping the hydrogen bond collinear in 3D.
      const donor={atoms:ethanol.atoms.map(([el,x,y,z])=>
        [el,.857*x-.516*y,.516*x+.857*y,z])};
      const p=k ? project(ethanol,0,0,s,.53,.24,-1.95,-1)
                : project(donor,0,0,s,0,.59);
      const dx=ox+k*(s*2.78+440*(1-a))-p[2].x,dy=oy-p[2].y;
      for(const q of p){q.x+=dx;q.y+=dy;}
      drawModel(ethanol,p,s,true);
    }
    for(let i=0;i<6;i++) {
      const xx=ox+s*(1.36+i*.165);
      layer(ease(i*.12,i*.12+.26,join),()=>{
        circle(xx,oy,6,amber);
        glow(xx,oy,32,amber,.61);
      });
    }
    label('Ethanol   /   O–H ··· O',X,130,mint);
    layer(join,()=>{
      line(1012,oy-26,1012,oy-145,amber,2);
      text('Hydrogen bond',1060,oy-194,51,amber);
      glint(968+129*((t*.86)%1),oy,amber,.5);
    });
  } else if(t<40) {
    const s=186;
    const p=project(ether,550,510,s,.08*sin(t),.48);
    drawModel(ether,p,s,true); focusRing(p[2],coral,t);
    text('Dimethyl ether',1040,390,81,ink,'bold','left');
    text('No O–H bond',1040,520,79,amber,'serif','left');
    text('No hydrogen donor',1040,625,49,mist,'regular','left');
  } else {
    const k=ease(40,41.96,t);
    text('Boiling points at 1 atm',X,113,60);
    text('It takes more energy to separate ethanol molecules.',X,194,41,mist,'regular');
    for (const [j,name,col] of [[0,'Dimethyl ether',amber],[1,'Ethanol',mint]]) {
      const x=429+j*1062;
      const y=lerp(636,381,j);
      text(name,x,y-84,55,col);
      text(j?'78 °C':'−24 °C',x,y+38,117);
      line(x+(j?-235:235),y+26,X,y+26,col,3);
      circle(X,y+26,11,col);
    }
    for(let i=0;i<=32;i++) {
      const y=789-15*i;
      line(X-16,y,X+16,y,'#769eb3',2);
    }
    line(X,662,X,662-255*k,mint,9);
    glint(X,662-255*k,mint,.9);
    layer(k,()=>text('Over 100 °C apart',X,867,68,ink,'serif'));
  }
}
function frame(t) {
  space(t);
  if(t===-1) cover();
  else if(t<8) intro(t);
  else if(t<16) inventory(t);
  else if(t<32) pair(t);
  else if(t<44) bonding(t);
  else if(t<60) geometry(t);
  else if(t<76) mirror(t);
  else if(t<86) fragrance(t);
  else if(t<92) pair(t,true);
  else title(t,true);
  for(const beat of [8,13,16,24,32,37,40,44,52,60,68,76,86,92]) {
    if(abs(beat-t)<.4) glint(X,Y,beat===40?amber:mint,1-abs(beat-t)/.4);
  }
  layer(ease(95.44,96,t),()=>{c.fillStyle='#040912';c.fillRect(0,0,W,H);});
}

function geometry(t) {
  if(t<52) {
    const move=ease(44,47.6,t),lock=ease(48,49.6,t);
    const s=lerp(265,166,move)+10*lock;
    const x=lerp(970,1290,move);
    const m=alkene(false);
    const p=project(m,x,560,s,1.35*(1-move)+.14*sin(t*1.4)*(1-lock),-.32*(1-lock),-.4*(1-move));
    layer(ease(.5,1,move),()=>{
      label('1,2-dichloroethene',486,280,mint);
      text('C₂H₂Cl₂',486,409,109);
      layer(1-ease(0,.46,lock),()=>{
        text('Same bonds.',486,573,68,ink,'serif');
        text('Two molecules?',486,666,66,amber,'serif');
      });
      layer(ease(.47,1,lock),()=>{
        text('C=C',486,579,110,amber,'mono');
        text('Restricted rotation',486,701,56,ink,'serif');
        line(828,564,p[0].x-s*.56,564,amber,2);
        circle(828,564,7,amber);
        glow(x,560,220,amber,.4,.5);
      });
    });
    drawModel(m,p,s,move);
    layer(lock,()=>{
      for (const side of [-1,1]) {
        const y=560+side*.15*s;
        line(x-37,y,x+37,y,amber,8);
      }
    });
  } else {
    const f=ease(57.46,58.42,t);
    layer(1-ease(0,.49,f),()=>text('Follow the chlorines',X,122,78));
    layer(ease(.5,1,f),()=>text('Stereoisomers',X,122,84));
    for(let k=0;k<2;k++) {
      const x=k?1433:484,y=497,s=136, col=k?amber:mint;
      const a=ease(k?55.6:51.9,k?56.4:52.8,t);
      const m=alkene(k), p=project(m,x,y,s,(k?-1:1)*.64*(1-a),0);
      layer(.24+.76*a,()=>{
        for(let j=0;j<2;j++) {
          const q=p[2+j];
          glow(q.x,q.y,179,col,.35*a);
          focusRing(q,col,t,a);
        }
        layer(a,()=>{
          c.setLineDash([11,11]);
          line(x-369,y,x+369,y,col+'a1',2.5);
        });
        drawModel(m,p,s,true);
        layer(a,()=>{
          text(k?'trans':'cis',x,830,77,col,'serif');
          label(k?'Opposite sides':'Same side',x,902,ink,28);
        });
      });
    }
  }
}
function mirror(t) {
  const show=ease(61.9,64.1,t), turn=ease(64.48,67.67,t);
  const align=ease(67.43,68.7,t)*(1-ease(71.58,72.9,t));
  const result=ease(71.75,72.86,t);
  const sep=lerp(491,0,align),s=152+align*7;
  const y=521;
  layer(1-align,()=>{
    const plane=c.createLinearGradient(X-124,0,X+124,0);
    for(const [a,h] of [[0,'00'],[.48,'4e'],[.5,'ae'],[.52,'30'],[1,'00']]) plane.addColorStop(a,'#57dfda'+h);
    c.fillStyle=plane;c.fillRect(X-124,148,248,705);
    line(X,148,X,853,mint,2);
    glint(X,150+show*700,mint,.93);
  });
  const matched=ease(.91,1,align);
  layer(1-ease(67.32,67.86,t),()=>text('The mirror test',X,98,75));
  layer(matched,()=>text('Br and Cl line up',X,88,70));
  layer(result,()=>text('Enantiomers',X,96,84));
  for(let j=0;j<2;j++) {
    const x=X+(j?sep:-sep);
    const yaw=(.38*sin(t*1.82)+.04)*(1-turn)+result*.35*sin((t-72)*1.44);
    const pitch=-.47+.17*sin(t)*(1-turn);
    const p=project(tetra,x,y,s,yaw,pitch,.18*sin(t*.7)*(1-turn),j?-1:1);
    layer((j?show:1)*(1-align),()=>orbit(x,y-3,355,t,j?amber:mint,.45));
    layer(j?show*(1-ease(.59,.99,align)):1,()=>drawModel(tetra,p,s,true));
    layer(matched,()=>{
      if (!j) {
        focusRing(p[1],mint,t);focusRing(p[2],mint,t);
      }
      // The second model becomes a dashed outline at exact registration.
      if(j) for (const q of p.slice(3)){
        c.setLineDash([9,8]);circle(q.x,q.y,q.r+10,coral,4);
      }
    });
  }
  layer(matched,()=>{
    for(const j of [-1,1]) {
      const x=X+j*538;
      line(x-j*102,y,X+j*291,y,coral,2);
      text(j<0?'F ≠ H':'H ≠ F',x,y,58,coral,'mono');
    }
    label('F and H miss',X,922,coral);
  });
  layer(1-ease(67.25,67.8,t),()=>text('CHBrClF',X,933,40,ink,'mono'));
  layer(result,()=>text('Mirror images that never fit',X,911,55,amber,'serif'));
}

// Botanical plates. Each vein follows the growth and twist of its own blade.
function leaf(x,y,length,w,angle,u,tone) {
  if(u<.01)return;
  c.save();c.translate(x,y);c.rotate(angle);
  const h=length*u;
  const mid=v=>.12*w*sin(v*PI*1.35)*u;
  const half=v=>w*sqrt(u)*pow(max(0,sin(v*PI)),.76)*(1.2-.5*v);
  for(const sign of [-1,1]) {
    c.beginPath(); c.moveTo(0,0);
    for(let i=1;i<=80;i++) {
      const v=i/80;
      c.lineTo(mid(v)+sign*half(v)*(i%4===2?1.05:.96),-v*h);
    }
    for(let i=80;i>=0;i--)c.lineTo(mid(i/80),-i*h/80);
    const color=c.createLinearGradient(0,0,0,-h);
    color.addColorStop(0,'#053839');color.addColorStop(.44,sign<0?tone:'#087659');
    color.addColorStop(1,sign<0?'#aeffac':'#52ce88');
    c.fillStyle=color;c.fill();
    c.strokeStyle='#94ffb798';c.lineWidth=1.8;c.stroke();
    for(let i=1;i<=16;i++) {
      const v=i/18, end=min(v+.135,.98);
      c.beginPath(); c.moveTo(mid(v),-h*v);
      c.quadraticCurveTo(mid(v)+sign*half(v)*.46,-h*(v+.04),mid(end)+sign*half(end)*.89,-h*end);
      c.strokeStyle=i%2?'#adffd683':'#92f6bc47'; c.lineWidth=i%2?2.3:1.5;c.stroke();
      for(let branch=1;branch<6;branch++) {
        const b=branch/7;
        line(mid(v)+sign*half(v)*b*.83,-h*(v+b*.113),
          mid(v)+sign*half(v)*(b+.115),-h*(v+b*.113+.05),'#cbffc737',1.4);
      }
    }
  }
  c.restore();
}
function caraway(x,y,size,angle,u) {
  if(u<=0)return;
  c.save();c.translate(x,y-315*(1-u));c.rotate(angle+2.7*(1-u));c.scale(size,size);
  const edge=(v,k)=>29*sin(v*PI)+k*23*pow(max(0,sin(v*PI)),.6);
  c.beginPath();
  for(let i=0;i<=50;i++)c.lineTo(edge(i/50,1),i*4-100);
  for(let i=50;i>=0;i--)c.lineTo(edge(i/50,-1),i*4-100);
  const g=c.createLinearGradient(0,0,49,0);
  for(const [p,col] of [[0,'#522c19'],[.4,'#c58748'],[.78,'#834927'],[1,'#432518']])g.addColorStop(p,col);
  c.fillStyle=g;c.fill();
  for (let j=-2;j<=2;j++) {
    c.beginPath();
    for(let i=0;i<=50;i++) c.lineTo(edge(i/50,j*.45)+sin(j+i)*.5,i*4-100);
    c.strokeStyle=j<1?'#ffd691dd':'#dd9a57cc';c.lineWidth=3.5;c.stroke();
  }
  c.restore();
}
function fragrance(t) {
  const drift=sin(t*1.63)*.039;
  const a=ease(76,78,t),b=ease(80.5,82.7,t);
  text('Carvone',X,128,89);
  for(let j=0;j<2;j++) {
    const x=j?1410:514,col=j?amber:mint;
    glow(x,516,510,col,.14);
    orbit(x,487,288,t,col,.54);
    for(let i=0;i<24;i++) {
      const u=(t*.21+i/24)%1;
      const dx=sin(7*u+t+i*.04)*170;
      glow(x+dx,766-u*550,44,col,.13*sin(u*PI));
    }
  }
  layer(a,()=>{
    const v=sin(t*1.6)*6;
    line(476,697,542,458,mint,8);
    leaf(525,524,273,93,.31+drift,a,'#2caa77');
    leaf(509,576,246,104,-.92+drift,ease(76.41,78.48,t),'#299c73');
    leaf(493,633+v,235,90,1.16-drift,ease(77.02,79.8,t),'#58c96d');
    leaf(490,649,149,63,-1.26+drift,ease(78.33,80.15,t),'#215b49');
  });
  layer(b,()=>{
    for (const [i,[x,y,r,f]] of [[-118,-83,.73,1],[14,-125,.92,-.49],[92,-32,1.03,.61],
      [-97,44,1.09,-.54],[26,84,.94,.97],[132,114,.72,-.43],[-84,146,.72,1.42]].entries())
      caraway(1410+x,490+y+5*cos(t+i),r,f+drift,ease(80.4+i*.28,81.58+i*.28,t));
  });
  layer(ease(79.4,80.6,t),()=>{
    label('(R)-carvone',514,837,mint);
    text('Spearmint',514,905,67,ink,'serif');
  });
  layer(ease(82.75,83.88,t),()=>{
    label('(S)-carvone',1410,837,amber);
    text('Caraway',1410,905,67,ink,'serif');
  });
  layer(ease(77,78,t),()=>{
    line(960,282,960,736,'#8cafd260',2);
    glint(960,501,amber,.5);
  });
}

function cover() {
  // The mirror pair from the guide, on either side of a vertical shaft of light.
  glow(960,500,740,'#10799b',.31);
  for (const j of [-1,1]) {
    const x=X+j*673;
    glow(x,509,630,j<0?'#247c95':'#9a472a',.36);
    orbit(x,530,386,8,j<0?mint:amber,.72);
    const p=project(tetra,x,540,207,-.31,-.47,-.35,-j);
    drawModel(tetra,p,207);
  }
  label('A chemistry short',X,288,mint,31);
  text('Isomers',X,473,193,ink,'bold','center',-3);
  line(655,598,1265,598,mint,2);
  glint(1021,598,mint,.93);
  text('Same formula,',X,700,69,ink,'serif');
  text('different worlds',X,785,69,amber,'serif');
}
