const screenCanvas = document.querySelector('#screen')
const ink = screenCanvas.getContext('2d', {alpha:false})
const background = atmosphere()
const cream = '#fff2d6', gold = '#ffad5f', ice = '#86ebf2', deep = '#030e17'
const circle = 2*Math.PI
const {sin, cos, floor, pow, abs, exp} = Math
const clamp = value => Math.max(0, Math.min(1,value))
const ease = value => clamp(value)**2 * (3-2*clamp(value))
const noise = index => {
  const number = sin(index * 478.71 + 1.78)*17351.65
  return number - floor(number)
}
function box(left, top, width, height, fill) {
  ink.fillStyle = fill
  ink.fillRect(left,top,width,height)
}
function disk(left,top,radius,fill) {
  ink.fillStyle = fill
  ink.beginPath()
  ink.arc(left,top,radius,0,circle)
  ink.fill()
}
function stroke(points,color,width=1) {
  ink.strokeStyle=color
  ink.lineWidth=width
  ink.beginPath()
  ink.moveTo(...points[0])
  for (const point of points.slice(1)) ink.lineTo(...point)
  ink.stroke()
}
function halo(left,top,radius,color) {
  const glow = ink.createRadialGradient(left,top,0,left,top,radius)
  glow.addColorStop(0,color+'eb')
  glow.addColorStop(.21,color+'51')
  glow.addColorStop(1,color+'00')
  box(left-radius,top-radius,radius*2,radius*2,glow)
}
function words(text,left,top,size,color=cream,face='Menlo,monospace',align='center',spacing=0) {
  ink.textAlign=align
  ink.fillStyle=color
  ink.font=size+'px '+face
  ink.letterSpacing=spacing+'px'
  ink.fillText(text,left,top,1670)
}
function lamp(left,top,color,size) {
  halo(left,top,13*size,color)
  disk(left,top,size*1.2,cream)
}
function vessel(left,top,scale,time) {
  ink.save()
  ink.translate(left,top+sin(time*1.4)*2)
  ink.rotate(sin(time*.8)*.014)
  ink.scale(scale,scale)
  for (let row=0;row<2;row++) {
    box(-207+row*56,-103-row*48,397-row*88,63,deep)
    box(-217+row*56,-104-row*48,416-row*88,4,'#61757c')
    for(let cabin=0;cabin<17-row*4;cabin++) {
      const position=-196+row*56+22*cabin
      box(position,-90-row*48,15,19,noise(cabin+row)>.23?gold:'#573732')
      if(cabin%3===0) halo(position,-80-row*48,45,'#ff9e44')
    }
  }
  box(-96,-198,40,47,deep)
  box(-96,-191,40,9,'#a9472e')
  box(71,-256,6,112,deep)
  for(let beam=0;beam<3;beam++) box(48,-226+beam*15,53,4,deep)
  stroke([[-220,-110],[74,-250],[201,-93]],deep,2)
  stroke([[74,-239],[141,-95]],deep,2)
  lamp(74,-256,'#ff6a35',4)
  lamp(148,-151,ice,3)
  for(let rail=-243;rail<249;rail+=13) box(rail,-65,2,28,deep)
  box(-245,-65,503,3,deep)
  ink.fillStyle='#020912'
  ink.beginPath()
  ink.moveTo(-263,-49)
  ink.lineTo(282,-49)
  ink.lineTo(226,0)
  ink.lineTo(-240,0)
  ink.fill()
  box(-249,-41,511,4,'#b64c2e')
  words('N O R T H   S O U N D',142,-18,10)
  ink.restore()
  for(let index=0;index<240;index++) {
    const drift=noise(index+20)
    const across=left+scale*(noise(index)*440-220+sin(index+time*2)*drift*42)
    box(across,top+12+drift**2*164*scale,scale*(4+20*drift),1+noise(index)*3,'#ffad5f54')
  }
}
function coastline(kind,phase,time,chapter,pan=0) {
  if (!background) {
    const sky = ink.createLinearGradient(0,0,0,1080)
    sky.addColorStop(0,'#102236')
    sky.addColorStop(.6,'#b86b52')
    sky.addColorStop(.601,'#154154')
    sky.addColorStop(1,deep)
    box(0,0,1920,1080,sky)
    halo(1370,332,544,gold)
    disk(1370,332,116,cream)
    for(let ridge=0;ridge<3;ridge++) {
      for(let index=0;index<1920;index+=4) {
        const height=60+44*sin(index*.006+ridge)+14*sin(index*.02)+noise(index)*11
        box(index,624-height,4,height,['#325260','#183643',deep][ridge])
      }
    }
    for(let index=0;index<500;index++)
      box(noise(index)*1920,645+noise(index+4)*434,44+40*sin(index+time),2,'#ffa6574a')
  }
  if(kind==='boat'||kind==='sound') {
    vessel(504+phase*706,738,chapter===8?1.73+phase*.37:1.31-.39*phase,time)
  } else if(kind!=='lights'&&kind!=='title') vessel(1162+phase*210,669,.43,time)
  if(['lights','rain','sea'].includes(kind)) {
    const shift=kind==='lights'?260*phase:phase*52
    ink.save()
    ink.translate(-shift+(background?439:927)*pan,0)
    box(0,764,882,26,deep)
    for(let post=0;post<9;post++){
      box(post*104,733,22,220,deep)
      stroke([[post*104,856],[post*104+104,773]],deep,12)
    }
    box(311,366,10,409,deep)
    stroke([[316,366],[364,322],[419,322]],deep,10)
    lamp(412,326,gold,8)
    const mist=ink.createLinearGradient(0,330,0,780)
    mist.addColorStop(0,'#ffb55f58')
    mist.addColorStop(1,'#ffb55f00')
    ink.fillStyle=mist
    ink.beginPath()
    ink.moveTo(410,328)
    ink.lineTo(660,776)
    ink.lineTo(179,776)
    ink.fill()
    if(kind==='lights') for(let index=0;index<4;index++){
      const left=533+index*75, top=645+noise(index)*31
      const hand=left+28+sin(time*4+index)*17
      disk(left,top,13,deep)
      stroke([[left,top+13],[left,top+76]],deep,32)
      for(const sign of [-1,1]) stroke([[left+sign*8,top+65],[left+sign*12,766]],deep,11)
      stroke([[left,top+26],[hand,top-14]],deep,9)
      lamp(hand,top-16,ice,6)
    }
    ink.restore()
  }
  if(kind==='rain'||kind==='lights') {
    if(chapter>0) {
      box(0,0,1920,1080,'#0016296b')
      if(kind==='rain') for(let index=0;index<93;index++) {
        const left=1920*noise(index), top=1280*noise(index+73)-130
        const radius=52*noise(index+3)**2
        disk(left,top,radius,'#9ccddd10')
        disk(left,top+radius*.56,radius*.12,'#b8faff60')
      }
    }
    for(let index=0;index<1050;index++){
      const distance=noise(index+42)
      const height=((noise(index)*1200+time*(730+680*distance))%1200)
      const left=noise(index+2)*2380-.32*height
      stroke([[left,height],[left-16*distance,height+48*distance]],'#b3daea38',distance*2+.2)
    }
  }
  if(kind==='sound') {
    for(let index=0;index<320;index++){
      const height=sin(index*.049)**2*(4+25*abs(sin(index*.4+time*6)))
      box(480+index*3,879-height,1,2*height,gold)
    }
  }
}
function machinery(kind,time,phase) {
  if(kind==='wires') {
    for(let side=0;side<2;side++) for(let row=0;row<14;row++){
      for(let index=0;index<5;index++){
        const left=235+index*78+side*1160
        disk(left,206+row*53,17,'#8b7356')
        disk(left,206+row*53,13,'#08111d')
      }
    }
    for(let wire=0;wire<80;wire++){
      const start=235+wire%5*78, top=206+floor(noise(wire)*14)*53
      const target=1395+floor(noise(wire+3)*5)*78, end=206+floor(noise(wire+9)*14)*53
      const bend=150+noise(wire+19)*340
      const amount=ease(phase*2-wire/76)
      ink.beginPath()
      ink.moveTo(start,top)
      ink.bezierCurveTo(start+201,top+bend,target-206,end+bend,target,end)
      for(const [width,color] of [[16,deep],[11,wire%3?'#903a24':'#266175'],[3,wire%3?gold:ice]]) {
        ink.setLineDash(width===3?[amount*2000,2400]:[])
        ink.strokeStyle=color
        ink.lineWidth=width
        ink.stroke()
      }
      ink.setLineDash([])
      if(amount>.9) lamp(target,end,gold,3)
    }
  } else if(kind==='valves') {
    for(let row=4;row>=0;row--){
      const scale=1.45/(1+row*.52)
      for(let tube=-12;tube<13;tube++){
        const left=960+(tube*258-175*phase+30)*scale
        if(left< -140||left>2060) continue
        ink.save()
        ink.translate(left,236+650*scale*.78)
        ink.scale(scale,scale)
        const tubeColor=ink.createLinearGradient(-86,0,86,0)
        for(const [stop,color] of [[0,'#061929'],[.04,'#91afa5'],[.15,'#323c3e'],[.38,'#0a0c12'],[.82,'#38221c'],[1,'#63777c']]) tubeColor.addColorStop(stop,color)
        ink.fillStyle=tubeColor
        ink.beginPath()
        ink.roundRect(-86,-431,172,437,79)
        ink.fill()
        box(-57,-301,114,206,'#141820')
        for(let coil=0;coil<17;coil++) box(-56,-286+coil*10,112,4,'#73402e')
        for(const side of [-1,1]){
          box(42*side,-343,4,313,'#a98665')
          box(29*side,-339,3,237,cream)
        }
        const energy=.68+.32*sin(time*3+tube*13+row)
        halo(0,-212,184*energy,'#fb5a19')
        stroke([[-28,-98],[-17,-287],[0,-148],[18,-288],[27,-98]],gold,5)
        box(-91,-62,182,92,deep)
        for(let ring=0;ring<5;ring++) box(-89,-59+ring*10,178,3,'#4a5356')
        box(-132,20,265,148,deep)
        lamp(0,56,gold,5*energy)
        ink.restore()
      }
    }
  } else if(kind==='tape') {
    ink.save()
    ink.translate(960,535)
    ink.rotate(-.22+phase*.1)
    for(let index=0;index<54;index++) {
      const left=index*50-1350-50*((time*3)%1)
      const curve=sin(left*.003+time*.39)
      ink.save()
      ink.translate(left,curve*106)
      ink.transform(1,.318*cos(left*.003+time*.39),0,1,0,0)
      box(0,-226,51,452,'#efc48c')
      box(0,-226,51,452,'rgba(59,22,13,'+(.26+.23*curve)+')')
      for(let hole=0;hole<9;hole++){
        if(hole!==3 && noise(121*(index+floor(time*3))+hole)<.52) continue
        disk(25,-186+hole*46,hole===3?6:16,deep)
      }
      ink.restore()
    }
    ink.restore()
    halo(960,542,340,'#fd9134')
    box(958,203,3,680,cream)
  } else {
    const memory=kind==='memory'
    const rows=memory?17:8,cols=memory?32:8
    const step=memory?39:135
    halo(960,558,750,'#076671')
    for(let row=0;row<rows;row++) for(let col=0;col<cols;col++){
      const left=960+(col-(cols-1)/2)*step
      const top=551+(row-(rows-1)/2)*(memory?39:83)
      const light=noise(row*cols+col+floor(time*.73))>.55
      const active=floor(time*2)%rows===row
      const color=active?gold:ice
      if(light) halo(left,top,memory?25:42,color)
      if(memory) box(left-10,top-3,light?20:6,6,light?cream:'#44b7be69')
      else words(light?'1':'0',left,top+15,52,active?gold:light?cream:'#447076')
    }
    for(let row=0;row<1080;row+=6) box(0,row,1920,2,'#03121b40')
  }
}
function constellation(kind,time,phase,angle) {
  const orbit=kind==='orbit', net=kind==='network', mesh=kind==='mesh'
  const count=orbit?3700:net?390:mesh?2250:1280
  const nodes=[]
  const turn=time*.084+angle
  halo(960,555,651,orbit?'#6b321d':'#073448')
  ink.globalCompositeOperation='lighter'
  for(let index=0;index<count;index++){
    let across,up,depth
    const longitude=circle*noise(index)
    if(orbit){
      const radius=105+noise(index+12)**2*618
      const sweep=longitude+time*40/radius+radius*.01
      across=radius*cos(sweep)
      depth=radius*sin(sweep)
      up=(noise(index+4)-.5)*36+sin(sweep*3+time*.33)*radius*.12
    } else if(mesh){
      across=(index%75-37)*21
      depth=(floor(index/75)-15)*39
      up=sin(across*.009+time*.53+angle)*90+cos(depth*.008+time)*134+130*exp(-abs(across-depth)/213)
    } else if(net){
      const latitude=(index+.5)*2/count-1
      up=latitude*410
      across=Math.sqrt(1-latitude**2)*410*cos(longitude+turn)
      depth=Math.sqrt(1-latitude**2)*410*sin(longitude+turn)
    } else {
      across=2150*(noise(index)-.5)
      up=1320*(noise(index+471)-.5)
      depth=((time*63+noise(index+23)*2000)%2000)-1080
    }
    const tilt=orbit?.43+.32*cos(turn)+angle:mesh?.30:0
    const zoom=1290/(1450-depth*cos(tilt)-up*sin(tilt))
    const left=960+across*zoom
    const top=543+(up*cos(tilt)-depth*sin(tilt))*zoom-(orbit?across*.24:0)
    const warm=index%9===0||orbit && abs(across)<145
    const color=warm?gold:ice
    if(mesh) {
      if(index%75) stroke([nodes[index-1],[left,top]],warm?'#ffca8880':'#65ebf467',1.4)
      if(index>=75) stroke([nodes[index-75],[left,top]],'#65ebf444',1)
    }
    if(net) {
      for(let back=1;back<34&&index>=back;back++){
        const previous=nodes[index-back]
        if((previous[0]-left)**2+(previous[1]-top)**2<10100)
          stroke([previous,[left,top]],warm?'#ffbb643a':'#54c6d332')
      }
    }
    if(net||mesh) nodes.push([left,top])
    const size=zoom*(net?3:1.6)*(.5+.46*cos(time*.7+index))
    if(index%(net?9:58)===0) halo(left,top,size*13,color)
    box(left,top,size+1,size+1,warm?gold:ice)
  }
  if(orbit) {
    halo(960,543,250,'#ed662b')
    disk(960,543,67,cream)
    disk(957,538,63,'#020812')
  }
  ink.globalCompositeOperation='source-over'
}
function skyline(time,phase) {
  halo(1020,537,798,'#f17231')
  for(let layer=7;layer>=0;layer--){
    const size=1/(1+.46*layer)
    const width=size*215
    for(let index=-1;index<1920/width+2;index++){
      const left=index*width-2*width*phase
      const seed=layer*217+index
      const top=658+size*374-noise(seed)*720*size-156
      const color='hsl(202,45%,'+(5+layer*3)+'%)'
      box(left,top,width-1,1100,color)
      box(left,top,width*.23,1100,'#0a121c7c')
      box(left+width*.6,top-23*size,43*size,28*size,color)
      box(left+width*.35,top-60*size,2,64*size,color)
      if(index%3===0) lamp(left+width*.35,top-60*size,gold,2*size)
      for(let row=0;row<25;row++) for(let pane=0;pane<6;pane++){
        const light=noise(row*7+pane+seed*51)
        if(light<.62) continue
        box(left+width*(.27+pane*.12),top+(18+31*row)*size,12*size,9*size,
          light>.88?'#f8b563bb':'#a7d8e38a')
      }
    }
  }
  for(let stream=0;stream<30;stream++){
    const left=1920*((noise(stream)+time*.11)%1)
    box(left,842+noise(stream+8)*103,61,2,stream%2?gold:ice)
  }
}
function instruction(labels,phase) {
  const assemble=labels[0].includes('LOAD')
  const multiply=labels[0].startsWith('010') || (assemble&&phase>.5)
  const value=multiply?67:62
  words('OPERATION',514,287,30,gold)
  words('NUMBER',1214,287,30,ice)
  for(let bit=0;bit<8;bit++){
    const color=bit<3?gold:ice
    const left=356+bit*158+(bit>=3?69:0)
    const lit=(value>>(7-bit))&1
    if(lit) lamp(left,391,color,11)
    else disk(left,391,18,'#345368')
    words(lit,left,506,64,lit?cream:'#72909b')
    if(bit>=3){
      const selected=phase>=.16+(7-bit)*.066
      words(1<<(7-bit),left,582,37,selected&&lit?ice:'#72909b')
    }
  }
  const ready=phase>(multiply ? .39 : .69)
  const operation=multiply?'MUL 3':'LOAD 30'
  words(assemble?value.toString(2).padStart(8,'0')+'  →  '+operation:multiply?'30 × 3':'16 + 8 + 4 + 2',960,706,63,gold)
  if(!assemble){
    const before=multiply?'30':'0', after=multiply?'90':'30'
    words('ACCUMULATOR    '+before+(ready?'  →  '+after:''),960,844,47,cream)
    if(ready) halo(960,775,31,ice)
  }
}
function trainingDesk(phase) {
  const steps=Math.round(20*clamp((phase-.37)/.46)**1.5)
  // First the examples arrive on the desk, then pull back to reveal the controls.
  const focus=1-ease((phase-.17)*5)
  ink.save()
  ink.translate(960,530)
  ink.scale(1+.39*focus,1+.39*focus)
  ink.translate(-960,-530+focus*144)
  bevel(145,198,1630,738,42,'#aa7852')
  bevel(150,203,1620,728,40,'#101e29')
  for(const left of [187,1733]) for(const top of [241,894]) {
    disk(left,top,12,'#cca474')
    stroke([[left-7,top+7],[left+7,top-7]],deep,4)
  }
  const {weight,predicted,losses}=learnToken(8,steps)
  words('TEN EXAMPLES   /   THE WORD AFTER wait(',960,277,33,cream)
  for(let index=0;index<10;index++){
    if(phase*34<index) continue
    const left=330+index*140
    const color=index<8?ice:gold
    disk(left,372,49,color)
    words(index<8?'min':'sec',left,384,32,deep)
  }
  ink.globalAlpha=ease((phase-.18)*8)
  ink.save()
  ink.translate(497,655)
  for(let mark=0;mark<=32;mark++){
    ink.save()
    ink.rotate(mark*.13-2.08)
    box(-2,-168,4,mark%4?13:28,cream)
    ink.restore()
  }
  disk(0,0,123,'#346073')
  disk(0,0,115,deep)
  ink.rotate(weight*1.3-1.12)
  box(-4,-109,8,83,gold)
  lamp(0,-101,gold,4)
  ink.restore()
  words('WEIGHT  '+weight.toFixed(3),497,849,32,gold)
  words('PREDICT  minutes',1167,529,33,ice)
  words((100*predicted).toFixed(1)+'%',1167,650,114,cream)
  box(823,685,690,18,'#254356')
  box(823,685,690*predicted,18,ice)
  box(823,685,345,18,'#ffffff40')
  words('MEAN LOSS  '+losses.at(-1).toFixed(3)+'     STEP  '+steps,1167,807,36,gold)
  ink.restore()
}
function departures(phase,include) {
  const options=crossings(30,4,3,include)
  const count=Math.min(6,1+floor(phase*9))
  const best=options.slice(0,count).reduce((winner,boat)=>boat.score<winner.score?boat:winner)
  words(include?'30 ABOARD   +   4 ON THE ROAD':'30 ABOARD   /   SCANNED TICKETS ONLY',960,272,36,ice)
  for(const boat of options){
    const left=294+boat.hold*266
    const color=boat===best?gold:ice
    const height=boat.score/(include?1488:150)*295
    if(boat.hold<count){
      box(left-84,696-height,168,height+3,color)
      words(boat.score,left,660-height,51,color)
      if(boat===best) lamp(left,699,gold,9)
    }
    words('00:0'+boat.hold,left,766,36,boat.hold<count?cream:'#638895')
  }
  words((count<6?'BEST SO FAR':'MINIMUM')+'   /   00:0'+best.hold+'   /   '+best.score+' PASSENGER MINUTES',960,865,35,gold)
}
function comparisonTimes(kind,second) {
  return kind==='bars'?[.21,.82]:[.09,second<100 ? .35 : .76]
}
function filledOrders(orders,row,phase) {
  return Math.round(orders*ease((phase-[.25,.46,.67][row])*5))
}
function diagram(kind,labels,phase,time) {
  if(kind==='attention'){
    if(phase>.34){
      words('QUERY  /  SEARCH PATTERN',960,261,34,gold)
      words('wait ( … )',960,353,58,cream)
      for(const side of [-1,1]){
        const left=960+side*426
        const color=side<0?ice:gold
        const travel=ease((phase-.42)*5)
        stroke([[960,387],[left,510]],color,3)
        lamp(960+(left-960)*travel,387+123*travel,color,8)
        words(side<0?'minutes':'seconds',left,582,58,color)
        words('KEY   /   MATCH THE QUERY',left,666,31,cream)
        if(phase>.58) words('VALUE   /   WHAT TO PASS ON',left,739,31,cream)
      }
      words(phase<.79?'TWO EARLIER WORDS   /   ONE NUMBER PER KEY':'TRAINING ADJUSTS THE DIALS',960,870,34,cream)
      return
    }
    const tokens=['let','wait','=','3',';','hold','(','wait',')']
    for(let index=0;index<tokens.length;index++){
      const left=237+index*178
      words(tokens[index],left,704,48,index===1||index===7?gold:cream)
      if(index===8) continue
      const weight=index===1?.62:index===3?.2:.03
      ink.beginPath()
      ink.moveTo(1483,635)
      const middle=(left+1483)/2, apex=60+index*56
      ink.quadraticCurveTo(middle,apex,left,635)
      ink.strokeStyle=index===1?gold:ice
      ink.lineWidth=1+weight*32*ease(phase*4)
      ink.stroke()
      const travel=(phase*3)%1
      if(index===1||index===3) lamp(left+(1483-left)*travel,635+2*(apex-635)*travel*(1-travel),gold,7)
      words((100*weight).toFixed(1)+'%',left,781,25,ice)
    }
    words(phase<.4?'QUERY  /  wait':'POSSIBLE ASSOCIATION  /  wait = 3',960,300,43,gold)
    words('ILLUSTRATIVE WEIGHTS   /   ONE CAUSAL HEAD',960,884,22)
  } else if(kind==='shares'){
    const colours=[ice,gold]
    for(let col=0;col<2;col++){
      const x=534+col*852, colour=colours[col]
      const travel=ease(phase*5)
      const y=582-263*travel
      halo(x,y-12,137,col?'#9d4921':'#0f6676')
      words(col?'seconds':'minutes',x,y,58,colour)
      if(phase>.19) words(col?'1 × 0':'1 × ln(3)',x,444,53,cream)
      if(phase>.39) {
        disk(x,585,76,deep)
        stroke([[x,469],[x,506]],colour,3)
        words('e',x-19,614,84,colour,'Georgia,serif')
        words(col?'0':'ln(3)',x+42,554,32,cream)
      }
      const t=ease((phase-(col ? .81 : .67))*9)
      if(t>0) for(let share=-1+col;share<=1-col;share++){
        const left=x+share*141*t, top=628+t*168
        halo(left,top,71,colour)
        disk(left,top,55,colour)
        words('1',left,top+16,49,deep)
      }
    }
    if(phase>.19) words(phase<.39?'QUERY × KEY':'SCORE → SHARES',960,phase<.39?456:599,30,cream)
  } else if(kind==='blend'){
    const travel=ease(phase*5)
    const progress=ease((phase-.41)*4)
    for(let share=0;share<4;share++){
      const first=share<3, color=first?ice:gold
      const start=first?534+(share-1)*141:1386
      const left=start+(480+share*320-start)*travel, top=796-373*travel
      halo(left,top,71+40*travel,color)
      const values=phase>.39
      disk(left,top,55+18*travel,values?deep:color)
      words(values?(first?'2':'10'):'1',left,top+16+7*travel,49+16*travel,values?color:deep)
      if(values) lamp(left+(960-left)*progress,532+progress*162,color,6)
    }
    words('minutes',534+266*travel,319-29*travel,58-12*travel,ice)
    words('seconds',1386+54*travel,319-29*travel,58-12*travel,gold)
    if(phase>.19&&phase<.39) {
      words('3 / 4',800,637,60,ice)
      words('1 / 4',1440,637,60,gold)
    }
    if(phase>.39) words('¾ × 2     +     ¼ × 10',960,638,55,cream)
    if(phase>.58) words('1.5  +  2.5  =  4',960,788,67,gold)
    if(phase>.71) words('ATTENTION MIXES EARLIER INFORMATION   /   NEXT-TOKEN PROBABILITIES COME LATER',960,885,30,ice)
  } else if(kind==='edit'){
    const revised=phase>.43
    box(272,247,1376,596,'#05131bd6')
    words('agent / tools / editor',369,342,40,ice,undefined,'left')
    box(369,391,1182,2,'#355960')
    words('−  edit(file, new_contents)',369,506,49,revised?'#ba8179':cream,undefined,'left')
    const command='+  str_replace(file, old, new)'
    words(command.slice(0,floor(command.length*ease((phase-.33)*2.8))),369,619,49,gold,undefined,'left')
    words(phase<.72?'SCHEMATIC  /  EDIT THE EDITOR':'NEXT  /  RUN SOFTWARE TASKS AGAIN',369,767,30,ice,undefined,'left')
  } else if(kind==='variants'){
    if(phase>.68){
      words('ILLUSTRATIVE ARCHIVE   /   EARLIER VERSIONS RETAINED',960,283,32,ice)
      for(let index=0;index<5;index++){
        const left=400+index*280
        const selected=index===2
        if(selected) halo(left,456,186,gold)
        disk(left,456,69,selected?gold:ice)
        words('ABCDE'[index],left,473,48,deep)
      }
      const descent=ease((phase-.74)*6)
      stroke([[960,526],[960,526+182*descent]],gold,4)
      lamp(960,526+182*descent,gold,7)
      if(phase>.77) words('PARENT C',1187,624,34,gold)
      if(descent>.8) words('NEW CHILD   /   COPY C AND EDIT ITS TOOL',960,811,43,cream)
      return
    }
    words('AGENT  /  EDITOR',960,303,36,cream)
    for(const side of [-1,1]){
      const left=960+side*415
      const color=side<0?ice:gold
      stroke([[960,343],[960,404],[left,404],[left,485]],color,3)
      const travel=ease(phase*2)
      lamp(960+side*415*travel,404,color,7)
      words(side<0?'06  /  edit(options)':'24  /  str_replace()',left,548,48,color)
      words(side<0?'EXTEND COMMAND':'REPLACE COMMAND',left,622,30,cream)
    }
    if(phase>.44) {
      words('OUTSIDE EVALUATOR   /   10  →  60  →  200 TASKS',960,743,37,cream)
      words('ONLY QUALIFYING VERSIONS ADVANCE',960,828,34,gold)
    }
  } else if (kind==='demand') {
    const orders=[1,5,25]
    for(let row=0;row<3;row++){
      const top=350+row*165
      words(orders[row]+'× orders',158,top,38,cream,undefined,'left')
      const filled=filledOrders(orders[row],row,phase)
      for(let index=0;index<orders[row];index++)
        box(461+index*41,top-51,34,64,index<filled?gold:'#214353')
      if(filled===orders[row]) words(orders[row]/5+'× hours',1746,top,38,ice,undefined,'right')
    }
    words('EACH GOLD BAR = ONE JOB AT ⅕ THE ORIGINAL HOURS',960,863,24)
  } else if (kind==='agent') {
    const actions=['READ','EDIT','TEST','REVISE']
    const active=floor(phase*12)%4
    for(let index=0;index<4;index++){
      const left=462+index*332
      if(index<3) stroke([[left,517],[left+332,517]],'#82dddc',2)
      if(index===active) halo(left,517,222,'#ed682f')
      disk(left,517,78,index===active?gold:'#163648')
      words('0'+(index+1),left,538,49,index===active?deep:ice)
      words(actions[index],left,694,39)
    }
    words('issue → patch → feedback    /    iteration '+Math.min(3,1+floor(phase*3)),960,856,28,ice)
  } else if (kind==='lanes'){
    if(labels[0].startsWith('60')) {
      const total=floor(60*ease(phase*1.2))
      for(let index=0;index<60;index++) {
        const left=288+index%15*96,top=314+floor(index/15)*112
        const color=index<floor(total/20)?ice:index<total?gold:'#213745'
        box(left-26,top-31,52,68,color)
        for(let line=0;line<4;line++) box(left-14,top-16+line*10,27,3,deep)
      }
      words(total+' IN   /   '+floor(total/20)+' OUT   /   '+(total-floor(total/20))+' PENDING',960,837,41)
    } else {
      const tick=Math.min(11,floor(phase*13))
      for(let row=0;row<2;row++){
        const top=393+202*row
        words(row?'B':'A',206,top+22,52,ice)
        for(let slot=0;slot<12;slot++){
          const left=340+slot*111
          const running=floor(slot/3)%2===row
          box(left-47,top-54,95,108,running&&slot<=tick?gold:'#284c6188')
          if(running&&slot<=tick) words(floor(slot/6)*3+slot%3+1,left,top+17,44,deep)
          if(slot===tick&&running) lamp(left,top-62,cream,5)
        }
      }
      words(['A RUNS','SAVE A AT 3   /   RUN B','RESTORE A   /   CONTINUE AT 4','RESTORE B   /   CONTINUE AT 4'][floor(tick/3)],960,773,42,gold)
      words('ONE PROCESSOR   /   GOLD = EXECUTED STEPS   /   TIME →',960,847,25)
    }
  } else if(kind==='bars'||kind==='study') {
    const values=kind==='bars'?[28.8,72.3]:labels[1].split('→').map(Number)
    const scale=kind==='bars'?100:120
    const names=kind==='bars'?['pass@1','pass@100']:['CONTROL','AI ALLOWED']
    const reveal=comparisonTimes(kind,values[1])
    for(let row=0;row<2;row++){
      const width=values[row]/scale*1170
      const top=365+row*238
      if(phase<reveal[row]) continue
      words(names[row],263,top-29,35,cream,undefined,'left')
      box(263,top,1170,80,'#203345')
      box(263,top,width,80,row?gold:ice)
      if(kind==='study') box(1237,top-10,2,100,cream)
      words(values[row]+(kind==='bars'?'%':''),1680,top+60,59,row?gold:ice,undefined,'right')
    }
    words(kind==='bars'?'CODEX-12B   /   164 PROBLEMS   /   CHEN ET AL. · TABLE 1':'TIME INDEX  0–120   /   CONTROL = 100   /   LOWER IS FASTER',960,856,27,cream)
    if(kind==='study'&&phase>=(values[1]<100 ? .35 : .34)) words(values[1]<100?'FINISHERS   /   95% CONFIDENCE INTERVAL: 21–89% LESS TIME':'ACCESS RANDOMISED BY ISSUE   /   16 DEVELOPERS   ·   246 ISSUES',960,779,31,ice)
  } else if(kind==='clocks'){
    for(const side of [-1,1]) {
      ink.save()
      ink.translate(960+side*381,557)
      const color=side<0?ice:gold
      halo(0,0,368,side<0?'#165661':'#873315')
      disk(0,0,280,deep)
      for(let tick=0;tick<60;tick++){
        box(-1,-273,tick%5?2:5,tick%5?11:29,color)
        ink.rotate(circle/60)
      }
      ink.rotate(time*(side<0?.76:.31))
      box(-2,-245,5,291,color)
      disk(0,0,12,cream)
      ink.restore()
    }
  } else {
    const ledger=kind==='ledger'
    const lines=labels.length===1?[labels[0]]:labels
    if(ledger || kind==='tokens'||kind==='formula'){
      for(let index=0;index<80;index++){
        const length=12+sin(index*.3+time)*9
        for(let side of [-1,1]) box(238+index*18,526+side*246,2,side*length,'#96ebeb7a')
      }
    }
    lines.forEach((line,index)=>{
      const top=554+(index-(lines.length-1)/2)*137
      const count=kind==='tokens'||kind==='formula'?Math.ceil(line.length*ease(phase*3-index*.61)):line.length
      words(line.slice(0,count),960,top+29,Math.min(99,2410/line.length),index?gold:cream)
    })
  }
}
function mainTitle(phase) {
  ink.save()
  ink.translate(960,518)
  ink.scale(1+phase*.055,1+phase*.055)
  ink.shadowColor='#000b'
  ink.shadowBlur=28
  words('T H E     L A S T',0,-166,41,gold,'Menlo,monospace')
  words('Human',0,42,246,cream,'Georgia,serif')
  words('Programmer',0,190,161,cream,'Georgia,serif')
  ink.restore()
}
function picture(data,seconds,angle=0) {
  const shot=data.scenes.findLast(scene=>scene.start<=seconds) || data.scenes[0]
  const chapter=data.chapters[shot.chapter]
  const time=seconds-shot.start
  const phase=clamp(time/shot.dur)
  const kind=shot.kind
  const labels=shot.title.split(/(?<! )\|/)
  const coast=['sea','boat','rain','lights','sound','title'].includes(kind)
  const stop=['bench','driver','answer'].includes(kind)
  const monitor=shot.chapter===10&&kind==='valves'
  const replay=monitor||kind==='reframe'||kind==='road'
  const pan=kind==='road'?1:kind==='reframe'?ease((phase-.49)*2.06):0
  const mode=kind==='title'?2:coast||stop||replay?1:0
  ink.save()
  if(background) ink.drawImage(background(seconds,replay ? .15 : phase,mode,replay?0:stop?6:Number(shot.id)*.72,pan),0,0,1920,1080)
  else box(0,0,1920,1080,deep)
  if(coast) coastline(kind,phase,seconds,shot.chapter)
  else if(stop) lastStop(kind,phase,time)
  else if(replay) {
    secondTake(kind,phase,time,pan)
    if(monitor) {
      const inset=42+204*ease(phase*1.6)
      for(const side of [-1,1]){
        const x=960+side*(960-inset)
        box(x,231,-side*89,5,cream)
        box(x,231,-side*5,89,cream)
        box(x,861,-side*89,5,cream)
        box(x,777,-side*5,89,cream)
      }
      words('SHOT 01    /    TAKE 01    /    23 : 58',960,845,32,cream)
    }
  }
  else if(['radio','button','echo'].includes(kind)) instrument(kind,phase,time)
  else if(kind==='manifest') manifest(shot.chapter,phase,time)
  else if(kind==='receipt') receipt(phase)
  else if(kind==='inherit'||kind==='audit') audit(kind,phase,time)
  else if(['rent','margin','connection','history','streams','stack'].includes(kind)) paperTrail(kind,phase,time)
  else if(['stub','voicemail'].includes(kind)) lostProperty(kind,phase,time)
  else if(['units','retry'].includes(kind)) conversion(kind,phase,time)
  else if(['patch','search','forest','rehearse','work','support'].includes(kind)) propagation(kind,phase,time)
  else if(kind==='cpu') instruction(labels,phase)
  else if(kind==='mesh'&&shot.chapter===4) trainingDesk(phase)
  else if(kind==='ledger'&&shot.chapter===9) departures(phase,labels[0].includes('1,428'))
  else if(['orbit','network','mesh','stars'].includes(kind)) constellation(kind,seconds,phase,angle)
  else if(['tape','bits','memory','valves','wires'].includes(kind)) machinery(kind,seconds,phase)
  else if(kind==='city') skyline(seconds,phase)
  else if(kind==='credits') {
    labels.forEach((line,index)=>words(line,960,296+index*128,index?33:43,index?cream:gold))
  } else diagram(kind,labels,phase,seconds)
  const fade=ink.createLinearGradient(0,0,0,1080)
  fade.addColorStop(0,'#000610e8')
  fade.addColorStop(.32,'#00061000')
  fade.addColorStop(.76,'#00061000')
  fade.addColorStop(1,'#000510eb')
  box(0,0,1920,1080,fade)
  if(kind==='title') mainTitle(phase)
  else if(kind!=='credits') {
    const chapterStart=chapter.start===shot.start
    const header=monitor?'WHO CHOSE THE FRAME?':({cpu:'EIGHT BITS  /  THREE + FIVE',ledger:shot.chapter===7?'HOURS PER JOB':'PASSENGER MINUTES',tokens:'SEQUENCE',formula:'EXPRESSION'})[kind] || labels[0]
    ink.shadowColor=deep
    ink.shadowBlur=10
    words(String(shot.chapter+1).padStart(2,'0')+'   /   '+(chapterStart?chapter.label.toUpperCase():chapter.name.toUpperCase()),119,97,22,gold,undefined,'left',3)
    words(chapterStart?chapter.name:header,116,chapterStart?192:162,chapterStart?76:36,cream,chapterStart?'Georgia,serif':'Menlo,monospace','left',1)
    if(chapterStart && kind!=='ledger') words(header,119,890,28,cream,undefined,'left',2)
  }
  ink.restore()
  const fadeTime=chapter.start===shot.start?1.35:.39
  const continuous=kind==='blend'||kind==='shares'||kind==='road'||kind==='reframe'
  const hold=monitor||kind==='reframe'||kind==='shares'||kind==='attention'
  const light=Math.min(continuous?1:ease(time/fadeTime),hold?1:ease((shot.dur-time)/(kind==='credits'?2:.48)))
  if(light<1) box(0,0,1920,1080,'rgba(1,5,10,'+(1-light)+')')
  return shot
}
