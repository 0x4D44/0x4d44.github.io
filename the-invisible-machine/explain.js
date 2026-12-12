const gold = '#ffc276', ice = '#7ae7e5', ivory = '#fff4df', coral = '#ff937e';
const mist = '#9fb7c4';
const heatRun = models[0].run(500,2000,0);
const errorRuns = [0,100].map(share => models[5].run(share,10));
const counted = models[6].run(6,100,40,11);

function circle(ctx, left, top, radius, colour, stroke = 0) {
  ctx.beginPath();
  ctx.arc(left,top,radius,0,tau);
  if (stroke) {
    ctx.strokeStyle = colour;
    ctx.lineWidth = stroke;
    ctx.stroke();
  } else {
    ctx.fillStyle = colour;
    ctx.fill();
  }
}

function path(ctx, points, colour, weight = 2) {
  ctx.beginPath();
  for (const [left,top] of points) ctx.lineTo(left,top);
  ctx.strokeStyle = colour;
  ctx.lineWidth = weight;
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';
  ctx.stroke();
}

function flare(ctx, left, top, size, colour) {
  const glow = ctx.createRadialGradient(left,top,0,left,top,size);
  glow.addColorStop(0,colour+'a0');
  glow.addColorStop(.36,colour+'30');
  glow.addColorStop(1,colour+'00');
  ctx.fillStyle = glow;
  ctx.fillRect(left-size,top-size,2*size,2*size);
}

function bead(ctx, left, top, colour, size=5) {
  flare(ctx,left,top,size*5,colour);
  circle(ctx,left,top,size,colour);
  circle(ctx,left,top,size*.45,ivory);
}

function stream(ctx, from, to, time, colour, bend=0, count=5) {
  const at = fraction => [
    from[0]+(to[0]-from[0])*fraction,
    from[1]+(to[1]-from[1])*fraction+Math.sin(fraction*Math.PI)*bend
  ];
  path(ctx,samples(61,index=>at(index/60)),colour+'70',2);
  for (let index=0;index<count;index++) {
    const phase = (index+time*.85)%count/count;
    path(ctx,samples(10,step=>at(Math.max(0,phase-.002*step))),colour,3);
    bead(ctx,...at(phase),colour,3);
  }
  const [left,top] = at(.5);
  ctx.save();
  ctx.translate(left,top);
  ctx.rotate(Math.atan2(to[1]-from[1],to[0]-from[0]));
  path(ctx,[[-7,-6],[1,0],[-7,6]],ivory,3);
  ctx.restore();
}

function caption(ctx, text, left, top, size=26, colour=ivory) {
  ctx.save();
  ctx.shadowColor='#000';
  ctx.shadowBlur=5;
  label(ctx,text,left,top,size,colour);
  ctx.restore();
}

function heading(ctx,title,subtitle) {
  label(ctx,title,640,102,51,ivory,true);
  caption(ctx,subtitle,640,151,24,gold);
}

function water(ctx,beat,time) {
  const losing = beat >= 3;
  const elapsed = heatRun.boil*clamp((beat-.15)/2.34);
  const current = losing ? experiments[0] : heatRun;
  const target = losing ? elapsed + ease((beat-3)*1.6)*(current.boil-elapsed) : elapsed;
  const row = current.rows.find(point=>point[0]>=target-1e-7);
  const seconds = row[0];
  const hot = (row[1]-20)/80;
  heading(ctx,'The cost of a degree',losing ? 'Room loss 3 W/K   /   vessel heat capacity omitted' : 'Ideal heater   /   all the energy goes into the water');
  const surface = samples(81,index=>[140+5.5*index,260+Math.sin(time*2+index*.13)*5+Math.cos(index*.25-time)*3]);
  const waterFill = ctx.createLinearGradient(0,250,0,530);
  waterFill.addColorStop(0,'#235064');
  waterFill.addColorStop(1,`rgba(251,132,42,${.15+hot*.65})`);
  path(ctx,[...surface,[580,519],[140,519]],'#80d4ec40');
  ctx.fillStyle = waterFill;
  ctx.fill();
  path(ctx,surface,ice,3);
  path(ctx,[[127,199],[127,500],[145,532],[575,532],[593,500],[593,199]],'#bfdce5',5);
  for (const [left,top,seed,depth] of dust.slice(0,510)) {
    const height = (top+time*(.07+.21*hot)*depth)%1;
    const offset = Math.sin(height*tau+seed*tau)*14;
    circle(ctx,162+396*left+offset,511-230*height,1+hot*seed*4,seed<hot ? '#ffc985aa':'#99ecff99',1);
  }
  for (let coil=0;coil<10;coil++) {
    flare(ctx,172+coil*42,515,52,gold);
    circle(ctx,172+coil*42,515,12,ivory,4);
  }
  stream(ctx,[360,622],[360,536],time,gold,0,2);
  if (losing) {
    for (const left of [81,640]) stream(ctx,[left,423],[left,230],time,coral,0,3);
  }
  caption(ctx,'2,000 J / s',360,660);
  label(ctx,row[1].toFixed(1)+' °C',912,313,84,ice,true);
  caption(ctx,seconds.toFixed(2)+' s',912,398,52);
  caption(ctx,(seconds*2).toFixed(2)+' kJ supplied',912,470,29,gold);
  caption(ctx,'500 g   /   20 → 100 °C',912,550);
  return (losing?'Room loss 3 W/K':'Ideal 2 kW · 500 g')+' · '+row[1].toFixed(1)+' °C · '+seconds.toFixed(2)+' s · '+(seconds*2).toFixed(2)+' kJ';
}

// The same thousand points form a kettle, and, at the end, come apart.
function constellation(ctx,assembled,angle,time) {
  const cos=Math.cos(angle), sin=Math.sin(angle);
  const project=([x,y,z])=>{
    const depth=x*sin+z*cos;
    const scale=1050/(1050-depth);
    return [625+scale*(x*cos-z*sin),337+scale*(y+.12*depth),scale];
  };
  ctx.save();
  ctx.globalCompositeOperation='lighter';
  for(let i=0;i<1000;i++){
    const [seed,height,phase]=dust[i];
    const a=tau*(i%40)/40;
    const v=Math.floor(i/40)/16;
    const u=(i%40)/39;
    const radius=143+51*v+26*Math.sin(v*Math.PI);
    let point;
    if(i<680) point=[Math.cos(a)*radius,314*v-149,Math.sin(a)*radius];
    else if(i<760) {
      const r=i<720?144:46;
      point=[r*Math.cos(a),i<720?-175:-209,r*Math.sin(a)];
    } else if(i<880) {
      const b=-1.81+u*3.39;
      point=[178+138*Math.cos(b),-30+148*Math.sin(b),.8*(Math.floor(i/40)-20)*32];
    } else {
      const edge=Math.floor(i/40)-23;
      point=[-141-150*u,58-195*u+edge*(65-54*u),edge*14];
    }
    const [x,y,scale]=project(point);
    const f=ease(assembled*1.35-.35*seed);
    const left=(117+(i%50)*21.4)*(1-f)+x*f;
    const top=(215+Math.floor(i/50)*16)*(1-f)+y*f;
    const light=1+.3*Math.sin(tau*phase+time*2);
    const colour=height<.14 && f>.1?ice:gold;
    if(i%6===0) flare(ctx,left,top,24*scale*light,colour);
    circle(ctx,left,top,4.6+(2.65*scale*light-4.6)*f,colour);
  }
  ctx.restore();
}

function kitchens(ctx,beat,time) {
  if(beat>=1) {
    const assembled=ease((beat-1)*.95);
    constellation(ctx,assembled,.76*Math.sin(1.4*(beat-2.8)),time);
    if(beat>=2) label(ctx,beat>=3?'Please be ready at 06:14.':'Dear everybody,',640,641,44,ivory,true);
    return 'One million kitchens · each light stands for 1,000 kettles';
  }
  heading(ctx,'One million kitchens','One light represents 1,000 kettles');
  const on = Math.round(1000*ease(beat*1.5));
  for (let point=0;point<1000;point++) {
    const left = 117+(point%50)*21.4;
    const top = 215+Math.floor(point/50)*16;
    const lit = (point*177)%1000 < on;
    if (lit && point%13===0) flare(ctx,left,top,32+5*Math.sin(time+point),gold);
    circle(ctx,left,top,lit?4.6:2,lit?gold:'#819aab');
  }
  caption(ctx,(on*1000).toLocaleString('en-GB')+' × 2 kW   =   '+(on*.002).toFixed(3)+' GW',640,614,37);
  return (on*1000).toLocaleString('en-GB')+' kettles · '+(on*.002).toFixed(3)+' GW';
}

function frequency(ctx,beat,time) {
  const data = experiments[1].rows;
  const point = Math.round(beat<1 ? clamp(beat)*40 : 40+360*clamp((beat-1)/3.7)**1.65);
  const hz = data[point][1];
  const restore = clamp((beat-4.32)/.32);
  heading(ctx,'Borrowed motion',restore?'Dashed alternative   /   hold a net surplus for the last 4 seconds':'Stress test   /   2 GW added at 2 s   /   primary response only');
  const angle = time*1.4 + data.slice(0,point).reduce((sum,row)=>sum+(row[1]-50)*.014,0);
  for(let blade=0;blade<36;blade++) {
    const phase = blade*tau/36+angle;
    const wheel = (radius,offset) => [289+radius*Math.cos(phase+offset),362+radius*Math.sin(phase+offset)];
    path(ctx,[wheel(68,0),wheel(123,.17),wheel(145,.14)],blade%3? '#437785':ice,9);
  }
  circle(ctx,289,362,161,ice,2);
  circle(ctx,289,362,48,gold,5);
  flare(ctx,289,362,110,gold);
  caption(ctx,'Generator · schematic',289,585,22);
  caption(ctx,'Protection omitted',289,620,20,mist);
  const coord = index=>[510+index*1.64,236+(50-data[index][1])*380];
  path(ctx,[[510,236],[1166,236]],'#73d9d580');
  caption(ctx,'50 Hz',558,218,20,ice);
  ctx.fillStyle = '#73d9d512';
  ctx.fillRect(510,236,656,76);
  path(ctx,[[510,312],[1166,312]],'#73d9d580');
  caption(ctx,'GB routine lower guide   49.8 Hz',restore?820:958,295,20,ice);
  path(ctx,samples(point+1,coord),gold,4);
  bead(ctx,...coord(point),gold,7);
  caption(ctx,'0 s',522,505,22,mist);
  caption(ctx,'20 s',1142,505,22,mist);
  if (restore) {
    // Same linearised swing equation as the lab, given a constant net surplus.
    const start=data[320][1];
    const recovered=start+(50-start)*restore;
    const end=[coord(320)[0]+131.2*restore,236+(50-recovered)*380];
    ctx.setLineDash([9,7]);
    path(ctx,[coord(320),end],ice,4);
    ctx.setLineDash([]);
    bead(ctx,...end,ice);
    caption(ctx,recovered.toFixed(3)+' Hz',838,581,45,ice);
    caption(ctx,'Surplus ≈ '+((50-start)*6.4/4).toFixed(2)+' GW   /   primary alone stays low',838,637,22);
    return 'Alternative · net surplus brings frequency to '+recovered.toFixed(3)+' Hz';
  }
  const rising=point>0 && data[point-1][1]<hz;
  caption(ctx,hz.toFixed(3)+' Hz',838,581,45,gold);
  caption(ctx,beat<1 ? 'Supply matches demand' : beat<2 ? 'Stored energy → electricity' : beat>=4 ? 'Nearly balanced below 50 Hz' : rising ? 'Supply briefly exceeds demand' : 'Demand exceeds supply',838,637,24);
  return 'Model grid · '+hz.toFixed(3)+' Hz · '+(hz<49.8?'below routine range':beat<1?'balanced':'+2 GW demand');
}

function mine(ctx,beat,time) {
  heading(ctx,'Where do you draw the boundary?',beat<2?'The mine buys power':'The generator needs copper too');
  const expand = ease(beat-1.8);
  ctx.strokeStyle = '#819cab';
  ctx.lineWidth = 2;
  ctx.setLineDash([8,9]);
  ctx.beginPath();
  ctx.roundRect(92,193,436+660*expand,361,34);
  ctx.stroke();
  ctx.setLineDash([]);
  for(let layer=0;layer<10;layer++){
    ctx.beginPath();
    ctx.ellipse(309,315+layer*12,145-layer*11,61-layer*4,0,0,tau);
    ctx.strokeStyle=layer%3?'#b57543':gold;
    ctx.stroke();
    const turn=time*.48+layer*.27;
    bead(ctx,309+(145-layer*11)*Math.cos(turn),315+layer*12+(61-layer*4)*Math.sin(turn),gold,3);
  }
  caption(ctx,'Mine',309,510,30);
  for (let winding=0;winding<18;winding++) {
    ctx.beginPath();
    ctx.ellipse(885+winding*10,353+Math.sin(time+winding*.22)*9,37,86,-.2,0,tau);
    ctx.strokeStyle=winding%3?'#de9559':gold;
    ctx.stroke();
  }
  caption(ctx,'Generator',970,510,30);
  stream(ctx,[831,308],[473,308],time,ice,-36);
  caption(ctx,'Power',651,238,25,ice);
  if(beat>=2) {
    stream(ctx,[433,401],[828,401],time,gold,40);
    caption(ctx,'Copper → wire',636,488,24,gold);
  }
  if(beat>=3) caption(ctx,'Yesterday’s wire makes today’s power possible.',640,634,29);
  return beat<2?'Power station → mine':'Mine → copper → generator → mine';
}

function resistance(ctx,beat,time) {
  if (beat>=3) {
    heading(ctx,'When to stop winding','A tolerance is the allowed range');
    const reading=Number((beat<4 ? 22+4*ease(beat-3) : 26+ease((beat-4)*1.4)).toFixed(1));
    const left=ohms=>180+(ohms-22)*155;
    ctx.fillStyle='#76e7e52d';
    ctx.fillRect(left(25.5),289,155,144);
    for(let half=44;half<=56;half++){
      const pos = left(half/2);
      path(ctx,[[pos,373],[pos,half%2?393:409]],mist);
      if(!(half%2)) caption(ctx,half/2,pos,451,25);
    }
    const colour = reading>26.5?coral:reading>=25.5?ice:gold;
    path(ctx,[[left(reading),272],[left(reading),397]],colour,5);
    bead(ctx,left(reading),275,colour);
    caption(ctx,reading.toFixed(1)+' Ω',left(reading),240,34,colour);
    caption(ctx,'25.5 to 26.5 ohms at the test temperature',640,547,27,ice);
    if(reading>26.5) caption(ctx,'OUTSIDE TOLERANCE   /   REJECT',640,610,29,coral);
    return reading.toFixed(1)+' Ω · allowed 25.5–26.5 Ω';
  }
  heading(ctx,'Resistance becomes heat',beat<1?'Resistance measures opposition to current   /   unit: ohm (Ω)':beat<2?'Current passes energy to the metal   /   schematic':'Same resistance   /   heating power = current² × resistance');
  const ramp=(chapters[5].cues[3]-chapters[5].cues[2])*.36;
  const elapsed=Math.max(0,time-chapters[5].cues[2]);
  const u=clamp(elapsed/ramp);
  const ratio=Number((1+ease(u)).toFixed(2));
  // Integrate the smooth current ramp so particle speed tracks the ammeter.
  const extra=ramp*u**3*(1-u/2)+Math.max(0,elapsed-ramp);
  for (let lane=0;lane<2;lane++) {
    const factor=lane?ratio:1, top=282+lane*209;
    const colour=lane?gold:ice;
    for(let column=0;column<17;column++){
      for(let row=0;row<4;row++){
        const phase = column*7+row*4+time*11;
        const left=245+column*40+factor*4*Math.sin(phase);
        const vertical=top+(row-1.5)*38+factor*4*Math.cos(phase*1.12);
        flare(ctx,left,vertical,10*factor,colour);
        circle(ctx,left,vertical,7,colour);
      }
    }
    for(let charge=0;charge<48;charge++){
      const travel = ((time+lane*extra)*96 + charge*187)%670;
      circle(ctx,230+travel,top+38*(charge%3-1)+Math.sin(travel*.1+charge)*10,3,ivory);
    }
    caption(ctx,factor.toFixed(2)+' A',130,top+9,30);
    for(let unit=0;unit<4;unit++){
      const fill=clamp(factor**2-unit);
      ctx.fillStyle=colour;
      ctx.fillRect(970+unit*49,top+27-66*fill,39,66*fill);
    }
    caption(ctx,(factor**2).toFixed(2)+' W',1064,top+68,30,colour);
  }
  caption(ctx,'Example: 1 ohm in each strip',640,640,23,mist);
  return 'At 1 Ω · '+ratio.toFixed(2)+' A → '+(ratio**2).toFixed(2)+' W';
}

function fit(ctx,beat,time,index) {
  const worn=index===7;
  const wear = worn?ease((beat-2.28)*5):0;
  const approach=worn?1:ease((beat-1.95)*1.6);
  const gap = 60-50*approach-(worn?20:0);
  heading(ctx,worn?'When a gauge wears':'The worst permitted pair',worn?'An undersized test plug can accept an undersized hole':'Nominal diameter gap 60 µm   /   each part ±25 µm');
  if (worn) {
    const bore = 97;
    const sizes = [116-22*wear,108];
    for (const [index,left] of [350,930].entries()) {
      const fits = sizes[index]<bore;
      const colour = fits ? ice : coral;
      const insert = ease((beat-1.78)*5);
      const part = 129 + insert*29 + (index===0?143*ease((beat-2.45)*4):0);
      for(const side of [-1,1]) {
        ctx.fillStyle='#265965';
        ctx.fillRect(left+side*bore,327,side*(195-bore),101);
        path(ctx,[[left+side*bore,326],[left+side*bore,429]],ice,3);
      }
      const size=sizes[index];
      ctx.fillStyle=index?'#b78047':'#909faa';
      ctx.fillRect(left-size,part+60,size*2,108);
      path(ctx,[[left-size,part+60],[left+size,part+60]],ivory,3);
      label(ctx,index?'Real pin':wear===0?'Good plug':'Worn plug',left,part+121,25,'#03090d');
      caption(ctx,insert<1?'Inspecting…':fits?'False pass':'Blocked',left,530,29,colour);
    }
    caption(ctx,'Fixed defective hole   /   pin clearance −10 µm   /   gaps exaggerated',640,620,24);
    return sizes[0]>=bore?'Good plug rejects the small hole':'Worn plug fits · real pin blocked';
  }
  const centre=350,top=383;
  const pin=96+34*approach;
  const hole=pin+gap*1.36;
  circle(ctx,centre,top,hole+20,'#367e87',40);
  circle(ctx,centre,top,hole,ice,3);
  circle(ctx,centre,top,pin,'#d9964844');
  circle(ctx,centre,top,pin,gap>0?gold:coral,4);
  caption(ctx,'Pin',centre,top+9,30,gold);
  caption(ctx,'Hole',centre,top+hole+68,24,ice);
  label(ctx,(gap>0?'+':'')+gap.toFixed(0)+' µm',884,357,81,gap>0?ice:coral,true);
  caption(ctx,gap>0?'Clearance':'Interference',884,412,32);
  caption(ctx,approach<1?'Move both parts to their limits':'60 − 25 − 25 = 10 micrometres',884,492,23);
  caption(ctx,'Diameter difference exaggerated   /   1,000 µm = 1 mm',640,649,22,mist);
  return 'Clearance: '+gap.toFixed(1)+' micrometres';
}

function freight(ctx,beat,time) {
  const position = clamp((beat-1)/3.56);
  const days = Math.round(30*position);
  heading(ctx,'The second ocean',beat<2.9?'Who finances the time between wages and payment?':'Example   /   £100,000 at 6% simple annual interest');
  for (let wave=0;wave<16;wave++) {
    path(ctx,samples(110,index=>[95+10*index,348+wave*9+Math.cos(time+index*.17+wave*.18)*9]),'#4bc5dc40');
  }
  ctx.save();
  ctx.translate(172+920*position,326+Math.cos(time*1.5)*4);
  ctx.rotate(.028*Math.sin(time*1.5));
  path(ctx,[[-88,0],[88,0],[62,26],[-62,26],[-88,0]],ivory,3);
  for(let container=0;container<12;container++) {
    ctx.fillStyle=container%3===0?gold:ice;
    ctx.fillRect(-73+container%6*25,-23-Math.floor(container/6)*21,22,18);
  }
  ctx.restore();
  caption(ctx,'Wages paid',177,221,24);
  caption(ctx,position<1?'Payment due':'Shop pays',1085,221,24,position<1?mist:ice);
  path(ctx,[[172,493],[1092,493]],'#486270');
  const ship=172+920*position;
  if (position<1) {
    path(ctx,[[172,493],[ship,493]],gold,4);
    bead(ctx,ship,493,gold);
  } else {
    const payment=1092-920*ease((beat-4.56)*4);
    path(ctx,[[1092,493],[payment,493]],ice,4);
    bead(ctx,payment,493,ice,8);
  }
  const cost='£'+(6000*days/365).toFixed(2);
  if (beat>=2.9) {
    caption(ctx,'£100,000 × 6% × '+days+' / 365',640,562,28);
    label(ctx,cost+' interest',640,636,54,gold,true);
  } else caption(ctx,'Day '+days+'   /   waiting for payment',640,593,30);
  return 'Day '+days+' · '+(beat>=2.9?cost+' interest':'wages paid · waiting for payment');
}

function prices(ctx,beat,time) {
  heading(ctx,'One signal. Many possible causes.',beat<2?'A freight rate rises. What caused it?':'Illustration   /   the same price rise can have different origins');
  if(beat<2) label(ctx,'?',264,418,112,gold,true);
  for(const [row,reason] of ['Fuel costs','Market power','Safer shifts'].entries()) {
    if(beat<2+row*.29) continue;
    const top=257+row*124;
    const active=beat>=3 || Math.min(2,Math.floor((beat-2)/.29))===row;
    caption(ctx,reason,198,top+8,27,active?ivory:mist);
    if (active) stream(ctx,[322,top],[540,380],time,gold,0,3);
    else path(ctx,[[322,top],[540,380]],'#526879');
  }
  circle(ctx,642,380,101,gold,2);
  flare(ctx,642,380,105,gold);
  caption(ctx,'Price ↑',642,391,32);
  stream(ctx,[744,380],[927,284],time,ice,0,3);
  stream(ctx,[744,380],[927,475],time,ice,0,3);
  caption(ctx,'Reroute',1045,294,29);
  caption(ctx,'Pack tighter',1053,486,29);
  caption(ctx,beat<3?'The buyer sees the price.':'The buyer chooses a route. Now send the order.',640,615,27,gold);
  return 'One price can conceal many different costs.';
}

function packets(ctx,beat,time) {
  if(beat<2) {
    heading(ctx,'The message under the ocean','TCP   /   reassemble the pieces in order');
    for(let piece=0;piece<5;piece++) {
      const delay=piece===1?.6:piece*.06;
      const travel=ease((beat-.55-delay)*1.4);
      const top=226+piece*78;
      path(ctx,[[238,top],[1042,top]],'#567387',3);
      const left=238+travel*804;
      if(piece===1 && beat<1.18) {
        ctx.fillStyle='#301b19';
        ctx.fillRect(406,top-29,468,58);
        caption(ctx,'Missing   /   send again',640,top+9,28,coral);
      } else {
        stream(ctx,[Math.max(221,left-116),top],[left+9,top],time,ice,0,2);
        circle(ctx,left,top,27,'#163e4e');
        caption(ctx,piece+1,left,top+8,24);
      }
    }
    caption(ctx,'Sender',234,636);
    caption(ctx,'Receiver',1045,636);
    return 'TCP · resend the missing data, then reassemble in order.';
  }
  const safe=beat>=4.46;
  const retry=clamp((beat-(safe?4.46:3.94))*6.4);
  heading(ctx,'Did the order go through?',safe?'Retry the same order ID':beat<3.94?'Delivery of bytes ≠ booking confirmed':'Retry as a new order');
  caption(ctx,'Buyer',185,221);
  caption(ctx,'Factory',1080,221);
  for (const [step, message] of ['Order 614', 'Confirmation lost', safe?'Retry 614':'New order 615'].entries()) {
    const fraction=step===2 ? retry : clamp((beat-2.93)*3.7-step);
    if(!fraction) continue;
    const top=310+step*102;
    const left=step===1?1080:185;
    const right=left+fraction*(step===1?-445:895);
    const colour=step===1?coral:ice;
    path(ctx,[[left,top],[right,top]],colour,3);
    bead(ctx,right,top,colour);
    caption(ctx,message,640,top-23,24);
    if(fraction===1 && step!==1) caption(ctx,step===2&&safe?'Seen':'Booked',1090,top-23,21,colour);
  }
  if(retry===1) caption(ctx,safe?'One booking   /   repeat recognised':'Two bookings   /   one purchase',640,621,34,gold);
  return retry<1?'Lost confirmation · did it go through?':safe?'Same ID · one booking':'New ID · two bookings';
}

function echo(ctx,beat,time) {
  const rows=experiments[4].rows;
  const day = Math.floor(beat<2?3+clamp(beat-1)*3:beat<4?6+clamp((beat-2.7)*3.3)*3:9+clamp((beat-4)*2.4)*3+clamp((beat-4.75)*2)*4+clamp((beat-5.25)*1.7)*33);
  const [today,orders,demand,stock]=rows[day];
  const pipeline=rows.slice(day-2,day+1).map(row=>row[1]);
  const travelling=pipeline.reduce((a,b)=>a+b,0);
  const example=beat>=2 && beat<4;
  const ordering=example && beat<2.7;
  heading(ctx,'The echo',ordering?'Our rule   /   replace 70% of the gap, rounded':example?'The manager looks only at the shelves':'Three days from order to delivery');
  if (ordering) {
    caption(ctx,'Day 7   /   target 30   /   stock 22',640,251,28);
    label(ctx,'8 missing',640,351,69,ivory,true);
    const fraction=ease((beat-2)*4);
    for(let unit=0;unit<8;unit++) {
      const left=328+80*unit;
      ctx.strokeStyle=mist;
      ctx.lineWidth=2;
      ctx.strokeRect(left,396,60,45);
      ctx.fillStyle=gold;
      ctx.fillRect(left,396,60*clamp(5.6*fraction-unit),45);
    }
    if(beat>=2.21) caption(ctx,'70% of 8 = 5.6   /   round to 6',640,525,29,ice);
    if(beat>=2.38) label(ctx,'10 usual + 6 extra = 16 ordered',640,614,43,gold,true);
    return 'Day 7 · gap 8 · 70% rounds to 6 extra · order 16';
  }
  const wide = ease((beat-4.7)*5);
  ctx.save();
  ctx.globalAlpha *= 1-wide;
  for(let place=0;place<3 && wide<1;place++){
    const left=432+262*place;
    const units=pipeline[place];
    ctx.fillStyle=example ? (place===2?'#653c14':'#105459') : '#17394b';
    ctx.fillRect(left,226,156,64);
    ctx.fillRect(left-31,247,30,43);
    circle(ctx,left,295,9,ivory);
    circle(ctx,left+123,295,9,ivory);
    caption(ctx,units+' units',left+78,268,23,example?(place===2?gold:ice):units>10?gold:ivory);
    caption(ctx,'Due day '+(day+place+2),left+62,340,21,mist);
    stream(ctx,[left-38,265],[left-95,265],time,gold,0,2);
  }
  caption(ctx,'SHOP',208,232,22,mist);
  caption(ctx,stock+' in stock',208,274,29,stock>30?gold:ivory);
  caption(ctx,stock>30?'Above target':'Target 30',208,317,21,stock>30?gold:mist);
  ctx.restore();
  if(example) {
    caption(ctx,(travelling-orders)+' already coming',625,412,26,ice);
    caption(ctx,'+'+orders+' new',1018,412,26,gold);
    label(ctx,'Day '+today+'    /    '+travelling+' now on the road',640,552,45,ivory,true);
    return 'Day '+today+' · '+(travelling-orders)+' already coming + '+orders+' new = '+travelling+' travelling';
  }
  if (wide<1) {
    caption(ctx,day<5?'Ten customers a day':day<6?'Four more customers a day':stock<=30?'Orders outrun demand':'Extra deliveries fill the shelves',640,445,28,mist);
    label(ctx,demand+' sold     /     '+orders+' ordered',640,539,49,gold,true);
    caption(ctx,'Day '+today,640,632,26);
    return 'Day '+today+' · demand '+demand+' · orders '+orders+' · inbound '+pipeline.join(' + ');
  }
  const scale=13;
  const at=(index,series)=>[121+index*21,570-rows[index][series]*scale];
  for(const amount of [0,10,20]){
    path(ctx,[[121,570-amount*scale],[1150,570-amount*scale]],'#51606a');
    caption(ctx,amount,84,577-amount*scale,20,mist);
  }
  for(const [series,colour] of [[2,ice],[1,gold]]) {
    path(ctx,samples(day+1,index=>at(index,series)),colour,4);
    bead(ctx,...at(day,series),colour);
  }
  caption(ctx,'The rush ended on day 10. Orders keep swinging.',640,220,29);
  const finalRush = at(9,2)[0];
  path(ctx,[[finalRush,258],[finalRush,570]],ice,2);
  caption(ctx,'Day '+today,196,635,25);
  caption(ctx,'Customers   10–14',568,635,26,ice);
  const peak=Math.max(...rows.slice(0,day+1).map(row=>row[1]));
  caption(ctx,'Orders   0–'+peak,1001,635,26,gold);
  return 'Demand 10–14 · orders 0–'+peak;
}

function bearing(ctx,time,logbook) {
  const elapsed=time-chapters[12].stops[3]-.15;
  const turn=elapsed/.36;
  const strike=turn>=0 && turn<9 ? Math.exp(-7*(turn%1)) : 0;
  heading(ctx,logbook?'What did we record?':'What the apprentice heard',
    logbook?'The work is in the ledger. The warning is missing.':'Bearing   /   sound and motion reconstructed');
  const centre=325, top=399;
  for (const [radius,width,colour] of [[181,20,'#344959'],[169,3,ice],[100,4,ice],[92,13,'#567582'],[80,2,mist]]) {
    circle(ctx,centre,top,radius,colour,width);
  }
  for (let ball=0;ball<10;ball++) {
    const phase=(turn+ball)*tau/10;
    const x=centre+134*Math.sin(phase), y=top-134*Math.cos(phase);
    const metal=ctx.createRadialGradient(x-11,y-17,3,x,y,33);
    metal.addColorStop(0,ivory);
    metal.addColorStop(.42,'#88bbbf');
    metal.addColorStop(1,'#182e42');
    circle(ctx,x,y,32,metal);
    circle(ctx,x,y,32,ice,1);
  }
  path(ctx,[[310,230],[320,220],[332,234],[340,230]],coral,5);
  if (strike) flare(ctx,325,230,15+110*strike,gold);
  if (logbook) {
    for (const [i,field] of ['Bearing replaced','Sound before failure'].entries()) {
      if (i && time<chapters[13].cues[1]) break;
      const y=295+i*163;
      path(ctx,[[586,y-52],[1162,y-52]],'#496271');
      caption(ctx,field,874,y,25,mist);
      label(ctx,i?'No recording':'Friday   ·   06:14',874,y+65,47,i?coral:ice,true);
    }
    return 'The log records the repair. The sound is missing.';
  }
  const knocks = samples(560, index=>{
    const moment=turn-(559-index)/60;
    const pulse=moment>=0 && moment<9 ? Math.exp(-5*(moment%1))*Math.sin(47*moment) : 0;
    return [606+index,381+117*pulse];
  });
  path(ctx,knocks,gold,3);
  bead(ctx,...knocks.at(-1),gold);
  caption(ctx,turn<0?'Listen…':'A knock every 0.36 seconds',884,536,27);
  return turn<0?'Listen to the bearing':'A knock every 0.36 seconds';
}

function collective(ctx,beat,time) {
  if (beat>=3.38) return bearing(ctx,time,false);
  heading(ctx,'Where does a skill live?',beat<2?'What do we need to make a kettle?':'Each connection carries a different piece of knowledge');
  const bands=[['Kettle'],['Heater','Switch','Shell'],['Alloy','Drawing','Gauge','Press','Power'],['Mine','School','Toolmaker','Mill','Operator']];
  const spread=ease((beat-1.48)*2.1);
  for(let level=0;level<bands.length;level++) {
    const reveal=ease((beat-.35-.34*level)*3.4);
    const left=174+305*level;
    bands[level].forEach((name,item)=>{
      const top=389+(item-(bands[level].length-1)/2)*98;
      ctx.save();
      ctx.globalAlpha*=top===389?reveal:spread;
      const colour=top===389?gold:ice;
      if(level) {
        const previous=bands[level-1].length;
        const parent=Math.round(item*(previous-1)/(bands[level].length-1));
        const start=left-291+bands[level-1][parent].length*8;
        const end=left-14-name.length*8;
        stream(ctx,[start,389+(parent-(previous-1)/2)*98],[end,top],time,colour,0,2);
      }
      if(name==='School') stream(ctx,[left,366],[left,317],time,ice,0,1);
      if (top===389) flare(ctx,left,top,54+54*(1-spread),gold);
      caption(ctx,name,left,top+8,top===389?29:24,top===389?ivory:ice);
      ctx.restore();
    });
  }
  return 'Kettle → switch → gauge → toolmaker';
}

const errorBins = errorRuns.map(run => run.trials.map(trial=>trial.filter(error=>error>0).length));
const cancellation = errorRuns[0].trials.find(trial=>trial.reduce((sum,error)=>sum+error,0)===0);

function errors(ctx,beat,time) {
  if (beat<2) return bearing(ctx,time,true);
  if (beat<4) {
    heading(ctx,'One forecast. A hundred decisions.','Suppose every shop follows the same advice');
    for(const [row,word] of ['Sales','Deliveries'].entries()){
      const y=323+144*row;
      caption(ctx,word,155,y+8,25);
      stream(ctx,[244,y],[408,395],time,ice,0,3);
    }
    circle(ctx,516,395,107,ice,2);
    flare(ctx,516,395,108,ice);
    caption(ctx,'Model',516,405,30);
    const copies=1+Math.floor(99*ease((beat-2.87)*1.4));
    for(let row=0;row<Math.ceil(copies/10);row++){
      const y=217+row*39;
      stream(ctx,[624,395],[781,y],time,gold,0,2);
      for(let col=0;col<10 && row*10+col<copies;col++){
        path(ctx,[[806+col*39,y+8],[806+col*39,y-8],[799+col*39,y-1],[806+col*39,y-8],[813+col*39,y-1]],gold,3);
      }
    }
    caption(ctx,copies+(copies===1?' shop':' shops'),980,635,27);
    return 'One forecast reaches '+copies+(copies===1?' shop':' shops');
  }
  if(beat>=9) {
    heading(ctx,'Would 100 spares be enough?','Warehouse stock   /   total forecast plus 100 each morning');
    for(const [i,run] of errorRuns.entries()) {
      const count=run.shortages.at(-1), top=285+150*i;
      caption(ctx,i?'Shared':'Independent',218,top+28,26,i?gold:ice);
      ctx.fillStyle='#1c303f';
      ctx.fillRect(367,top-9,700,55);
      ctx.fillStyle=i?gold:ice;
      ctx.fillRect(367,top-9,.7*count*ease((beat-9)*4),55);
      caption(ctx,count,1135,top+30,32);
    }
    caption(ctx,'Mornings short of stock   /   1,000 simulated',640,606,30);
    return '100 spares · shortages on '+errorRuns.map(run=>run.shortages.at(-1)).join(' vs ')+' of 1,000 mornings';
  }
  const shared=beat>=8;
  const run=errorRuns[Number(shared)];
  const mornings=Math.max(1,Math.round(1000*ease((beat-(shared?8.24:6.32))*(shared?2.5:1.7))));
  const trial=beat<5?Math.floor(time*1.35)%1000:Math.max(0,mornings-1);
  const signs=beat>=5 && beat<6.32 ? cancellation : run.trials[trial];
  const warehouse=beat>=6.32 && !(shared && beat<8.24);
  heading(ctx,warehouse?'The warehouse sees the total':'A hundred shops',shared?'Identical errors   /   one shared signal':'Independent errors   /   some cancel');
  if(!warehouse) signs.forEach((error,index)=>{
    const left=149+index%10*41, top=207+Math.floor(index/10)*41;
    const colour=error>0?gold:ice;
    ctx.fillStyle=colour+'28';
    ctx.fillRect(left,top,34,34);
    caption(ctx,error>0?'+':'−',left+17,top+26,27,colour);
  });
  if(!warehouse) caption(ctx,'+10 over    /    −10 under',352,652,22);
  if (beat<6) {
    const high=signs.filter(error=>error>0).length;
    caption(ctx,'This morning’s total error',882,295,26,mist);
    label(ctx,signs.reduce((sum,value)=>sum+value,0),882,420,105,ivory,true);
    caption(ctx,high+' high · '+(100-high)+' low',882,500,28,gold);
    return high+' high · '+(100-high)+' low · total error '+(20*high-1000);
  }
  if(shared && beat<8.24) {
    caption(ctx,'All 100 shops guess ten too low',895,296,24,mist);
    label(ctx,'−1,000',895,430,104,ice,true);
    caption(ctx,'Nobody cancels anybody out.',895,516,25);
    return 'All 100 shops guess ten too low · total error −1,000';
  }
  if(!warehouse) {
    label(ctx,'How many spares',890,350,52,ivory,true);
    label(ctx,'should we keep?',890,416,52,gold,true);
    return 'What spare stock should the warehouse carry?';
  }
  caption(ctx,'Total error · '+mornings.toLocaleString('en-GB')+(mornings===1?' morning':' mornings'),640,204,24,mist);
  path(ctx,[[110,465],[1170,465]],mist);
  // Both distributions use the same axes throughout. Each trial adds one observation.
  for(const group of shared ? [0,1] : [0]) {
    const counts = Array(101).fill(0);
    const limit=shared&&!group?1000:mornings;
    for(let row=0;row<limit;row++) counts[errorBins[group][row]]++;
    counts.forEach((count,index)=>{
      if (!count) return;
      const height=count*.43;
      const left=640+(index-50)*10;
      ctx.fillStyle = index<50 ? ice : gold;
      const width=group?26:9;
      ctx.fillRect(left-width/2,465-height,width,height);
    });
  }
  for (const [position,amount] of [[140,'−1,000'],[640,'0'],[1140,'+1,000']]) caption(ctx,amount,position,503,26);
  if (beat>=7) {
    path(ctx,[[590,393],[590,376],[690,376],[690,393]],ivory,2);
    caption(ctx,'Independent',640,293,24,mist);
    caption(ctx,'±100',640,350,40,ivory);
  }
  const reveal=shared && beat>=8.36;
  caption(ctx,beat<7?'How far from zero?':'Theoretical standard deviation',640,557,24,mist);
  label(ctx,beat<7?'Some errors cancel':reveal?'Shared    1,000 kettles':'Independent    100 kettles',640,630,54,gold,true);
  if(beat<7) return 'Repeated mornings · how far do total errors scatter?';
  if(shared && !reveal) return 'Every shop misses by ten in the same direction';
  return shared?'Shared errors · spread 1,000 kettles':'Independent errors · spread 100 kettles';
}

function customers(ctx,beat,time) {
  const seen=beat>=3;
  const day=seen ? 10+Math.floor(clamp((beat-3)*1.17)*10) : beat>=2.72?11:10;
  const [,forecast,demand,sold]=(seen?counted:experiments[6]).rows[day];
  heading(ctx,'Who counts the queue?',seen?'Start counting misses on day 11   /   learn 40% of the gap':'Only the till reports   /   six available');
  for(let index=0;index<demand;index++){
    const left=130+index%11*101, top=276+Math.floor(index/11)*116;
    const colour=index<sold?ice:coral;
    const offset=Math.sin(time*1.45+index)*3;
    circle(ctx,left,top-29+offset,13,colour);
    path(ctx,[[left-18,top+25],[left-18,top+6+offset],[left,top-5+offset],[left+18,top+6+offset],[left+18,top+25]],colour,7);
    if(index<sold) flare(ctx,left,top,55,ice);
  }
  caption(ctx,sold+' served',334,496,32,ice);
  caption(ctx,(demand-sold)+' turned away',918,496,32,coral);
  if(seen) caption(ctx,'Sales-only shop, same day   /   '+experiments[6].rows[day][3]+' served',640,552,24,mist);
  caption(ctx,'Day '+(day+1)+'   /   forecast '+forecast.toFixed(1)+'   /   observed '+(seen?demand:sold),640,607,28);
  return 'Day '+(day+1)+' · forecast '+forecast.toFixed(1)+' · '+sold+' sold · '+(demand-sold)+' turned away · '+(seen?demand:sold)+' observed';
}

function contact(ctx,beat,time,index) {
  const open = index===0 ? 1-ease((time-chapters[0].cues[3]+.14)/.14)
    : ease((time-chapters[15].stops[1]+.14)/.14);
  const colour = open===1 ? mist : gold;
  const pivot = [505,383];
  const end = [505+270*Math.cos(open*.51),383-270*Math.sin(open*.51)];
  path(ctx,[[240,383],pivot,end],colour,11);
  path(ctx,[[775,383],[1040,383]],colour,11);
  for (const [left,top] of [pivot,[775,383],end]) {
    circle(ctx,left,top,17,colour);
    if(!open) flare(ctx,left,top,61,gold);
  }
  if(!open) stream(ctx,[240,383],[1040,383],time,ivory,0,10);
  label(ctx,open?'0 W':'2,000 W',640,539,55,colour,true);
  return open?'Switch open · 0 W':'Switch closed · 2,000 W';
}

function coda(ctx,beat,time) {
  if (beat<3) {
    for (const left of [392,888]) {
      const side=left<640?-1:1;
      path(ctx,samples(41,i=>[left+side*(126+69*Math.sin(i*Math.PI/40)),407-63*Math.cos(i*Math.PI/40)]),gold,11);
      for (let row=0;row<25;row++) {
        const radius=134-28*(row/24)**3;
        ctx.beginPath();
        ctx.ellipse(left,315+8.3*row,radius,36,0,0,tau);
        ctx.strokeStyle=row===0?ivory:row===24?gold:'#ffb96255';
        ctx.lineWidth=row===0?3:1.5;
        ctx.stroke();
      }
      flare(ctx,left,344,178,gold);
      for(const [x,y,seed] of dust.slice(0,360)) {
        const rise=(time*.32+y)%1;
        const drift=rise*47*Math.sin(x*4+side*time+8*rise);
        circle(ctx,left+(x-.5)*145+drift,324-rise*230,seed*2.7*(1-rise),'#fff4df98');
      }
    }
    return 'Two cups';
  }
  constellation(ctx,1-ease((beat-3)*1.25),.7*Math.sin((beat-2.3)*1.4),time);
}

const scenes = [
  [contact,2.44,4], [water,0,4], [kitchens,0,4], [frequency,0,5], [mine,.9,4.6],
  [resistance,0,5], [fit,1.82,5], [fit,1.77,3], [freight,.35,5], [prices,.15,3.3],
  [packets,.31,5.25], [echo,.96,6], [collective,.35,5], [errors,0,9.58], [customers,1,4], [contact,.6,2.12], [coda,1.94,4],
];

function diagram(ctx,index,beat,time,secondsPerBeat) {
  const entry=scenes[index];
  if(!entry) return;
  const [draw,start,end]=entry;
  const alpha=ease((beat-start)*secondsPerBeat/.75)*ease((end-beat)*secondsPerBeat/.75);
  if (!alpha) return;
  ctx.save();
  ctx.globalAlpha=alpha;
  ctx.fillStyle='#030b12f5';
  ctx.fillRect(0,0,1280,720);
  for (let spot=0;spot<175;spot++) {
    const [left,top,seed]=dust[spot];
    circle(ctx,left*1280,top*720,seed*1.8,'#94e2fa34');
  }
  ctx.textAlign='center';
  const description = draw(ctx,beat,time,index);
  ctx.restore();
  return description;
}
