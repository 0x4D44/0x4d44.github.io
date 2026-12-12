function bevel(left,top,width,height,radius,color) {
  ink.fillStyle=color
  ink.beginPath()
  ink.roundRect(left,top,width,height,radius)
  ink.fill()
}
function metal(left,top,width,height) {
  const brass=ink.createLinearGradient(left,top,left+width,top+height)
  for(const [stop,color] of [[0,'#865132'],[.21,'#ffd493'],[.38,'#966238'],[.65,'#f1bb71'],[1,'#503420']]) brass.addColorStop(stop,color)
  bevel(left,top+6,width,height,9,'#321f17')
  bevel(left,top,width,height,9,brass)
  for(const side of [left+28,left+width-28]){
    disk(side,top+height/2,10,'#714d36')
    stroke([[side-6,top+height/2+6],[side+6,top+height/2-6]],deep,3)
  }
}
function wood(left,top,width,height) {
  const grain=ink.createLinearGradient(left,top,left,top+height)
  grain.addColorStop(0,'#96532e')
  grain.addColorStop(.38,'#603327')
  grain.addColorStop(1,'#26181b')
  box(left,top,width,height,grain)
  for(let line=0;line<height;line+=3){
    const start=left+width*.55*noise(line)
    stroke([[start,top+line],[start+width*.25,top+line+sin(line*.12)*4],[start+width*.44,top+line]],line%2?'#210c1261':'#ffb85421',1+noise(line)*2)
  }
}
function instrument(kind,phase,time) {
  const ringing=kind==='echo'
  const press=ringing?1-ease((time-.45)*2):kind==='button'?ease((phase-.75)*4):0
  const zoom=kind==='radio'?.82+phase*.08:kind==='button'?.90+phase*.33:1.23-phase*.27
  ink.save()
  ink.translate(960,550)
  ink.scale(zoom,zoom)
  ink.rotate(-.09+.03*phase)
  ink.translate(-960-(zoom-.9)*710,-530)
  wood(-560,-410,3100,1910)
  for(let plank=-380;plank<1500;plank+=275) box(-560,plank,3200,8,'#0d141b')
  halo(356,452,747,'#9d512a')
  bevel(278,248,1392,708,55,'#0c090bb0')
  bevel(278,213,1392,668,55,'#d78d57')
  bevel(280,219,1388,667,54,'#48291c')
  wood(322,232,1302,628)
  bevel(358,277,755,527,38,'#101a1b')
  for(let index=0;index<32;index++){
    const left=380+index*22
    box(left,310,11,455,'#89593a')
    box(left,310,3,455,'#fab97a')
  }
  for(let ring=0;ring<5;ring++){
    const sweep=(time*.84+ring/5)%1
    ink.strokeStyle=ringing?'rgba(255,205,124,'+(.92-sweep*.9)+')':'#101116aa'
    ink.lineWidth=6
    ink.beginPath()
    ink.arc(736,535,38+sweep*210,0,circle)
    ink.stroke()
  }
  metal(1164,298,386,102)
  words('NORTH SOUND',1356,363,33,deep,undefined,'center',2)
  disk(1357,617,171,deep)
  disk(1357,613,162,'#c59250')
  disk(1357,613,151,'#382520')
  disk(1357,618,136,'#6a2413')
  const face=ink.createRadialGradient(1310,532,10,1357,599,170)
  face.addColorStop(0,'#ffb166')
  face.addColorStop(.54,'#c94b23')
  face.addColorStop(1,'#651825')
  disk(1357,586+press*30,133,face)
  for(let mark=0;mark<3;mark++) disk(1329+28*mark,586+30*press,8,'#ffd084')
  lamp(1357,437,ringing?ice:gold,ringing?10+3*sin(time*9):3)
  if(press>0) {
    ink.translate(1403,612+410*(1-press))
    ink.rotate(-.42)
    bevel(-106,-66,199,688,98,'#24121890')
    bevel(-67,-72,154,672,77,'#bb7755')
    bevel(-49,-54,117,148,52,'#e3aa82')
    stroke([[-36,137],[9,142],[59,134]],'#81442b',6)
    stroke([[-36,151],[9,154],[59,150]],'#81442b',3)
  }
  ink.restore()
}
function bus(left,top,scale,headlights,door=null) {
  ink.save()
  ink.translate(left,top)
  ink.scale(door===null?scale:-scale,scale)
  for(const axle of [-216,209]){
    disk(axle,0,51,deep)
    disk(axle,0,25,'#46525b')
  }
  bevel(-303,-311,610,311,26,'#122832')
  bevel(-295,-298,592,269,20,'#924124')
  bevel(-274,-284,387,49,8,deep)
  ink.save()
  if(door!==null) ink.scale(-1,1)
  words('06   NORTH SOUND',door===null?-82:82,-249,28,gold)
  ink.restore()
  for(let index=0;index<5;index++){
    const window=-267+index*114
    bevel(window,-219,103,120,7,index<4?'#e9a557':'#27333c')
    if(index<4){
      disk(window+54,-159,21,deep)
      bevel(window+21,-137,67,39,13,deep)
      if(headlights) lamp(window+80,-137,ice,3)
    }
  }
  box(-294,-83,590,9,cream)
  if(door!==null) {
    box(180,-235,92,230,deep)
    box(184,-231,84,218,'#d58a52')
    box(181,-233,88*(1-door),221,'#243e48')
    for(let step=0;step<3;step++) box(184,-9-step*13,84,4,cream)
  }
  lamp(277,-48,cream,headlights?13:6)
  lamp(-268,-46,'#ff5738',5)
  ink.restore()
}
function figure(left,top,scale,driver,lit=1) {
  ink.save()
  ink.translate(left,top)
  ink.scale(scale,scale)
  for(const side of [-1,1]) stroke([[side*14,-99],[side*23,-4]],deep,21)
  bevel(-43,-212,86,132,33,deep)
  disk(0,-237,33,'#bf7654')
  disk(9,-248,30,'#281a1b')
  if(driver){
    ink.globalAlpha*=lit
    bevel(-38,-277,74,27,12,deep)
    box(-52,-253,87,6,gold)
    box(-45,-174,90,14,'#d0924f')
    box(-45,-149,90,6,cream)
  } else {
    stroke([[29,-189],[75,-136],[122,-147]],'#172834',26)
    stroke([[113,-167],[148,-119]],gold,7)
    stroke([[78,-119],[154,-119]],cream,9)
  }
  ink.restore()
}
function lastStop(kind,phase,time) {
  box(0,692,1920,388,'#101e26')
  for(let mark=0;mark<12;mark++) box(mark*190,839,105,8,'#a6b6b26b')
  box(312,184,18,556,deep)
  box(245,215,152,133,cream)
  words('06',320,302,65,deep)
  lamp(322,183,gold,9)
  if(kind==='bench'){
    ink.save()
    ink.translate(-63*phase,0)
    ink.rotate(-.028)
    for(let board=0;board<3;board++) wood(-60,275+board*187,2240,171)
    metal(434,488,1105,128)
    words('SYSTEMS DEPARTMENT',990,574,64,deep,undefined,'center',7)
    ink.translate(1263-195*phase,773)
    ink.rotate(-.12)
    box(-266,-15,534,30,gold)
    box(-266,-11,534,6,cream)
    box(238,-15,31,30,'#b85b43')
    stroke([[-266,-12],[-307,0],[-266,12]],cream,11)
    ink.restore()
    return
  }
  const close=kind==='answer'?1:0
  const arrival=close?1:ease(phase*3.1)
  const door=close?1:ease((phase-.33)*8)
  const walk=close?1:ease((phase-.42)*2.15)
  bus(2340-942*arrival,708,1.24,true,door)
  box(337,673,449,21,'#512c23')
  for(const post of [368,741]) box(post,638,23,162,deep)
  metal(466,617,215,45)
  words('SYSTEMS',573,646,19,deep)
  figure(643,802,1.39,false)
  if(walk>0) {
    ink.save()
    ink.globalAlpha=ease(walk*7)
    figure(1118-204*walk,705+102*ease(walk*2.5)+sin(walk*23)*6,.94+.43*walk,true,close?ease((phase-.28)*12):0)
    ink.restore()
  }
  if(close) {
    halo(807,461,1+ease((phase-.25)*9)*(162+18*sin(time)),'#ce7323')
    if(phase>.49) {
      box(346,246,1228,88,'#021019dd')
      words('“What time would you like me here?”',960,310,58,cream,'Georgia,serif')
    }
  }
}
function secondTake(kind,phase,time,reveal) {
  ink.save()
  if(background) ink.translate(488*reveal,-60*reveal)
  coastline('sea',.15,time,0,reveal)
  ink.restore()
  if(!reveal) return
  ink.save()
  const approach=kind==='road'?ease((phase-.15)*1.6):0
  const zoom=.81+.19*reveal+.17*approach
  ink.translate(482-1370*(1-reveal)+168*approach,481+27*approach)
  ink.scale(zoom,zoom)
  ink.translate(-482-149*approach,-481)
  ink.fillStyle='#142933'
  ink.beginPath()
  ink.moveTo(0,313)
  ink.lineTo(801,533)
  ink.lineTo(1175,1150)
  ink.lineTo(0,1150)
  ink.fill()
  ink.beginPath()
  ink.moveTo(0,528)
  ink.bezierCurveTo(1130,528,1092,819,24,1140)
  for(const [color,width] of [['#ca9d70',174],['#0a1720',160],['#ebcca1',5]]){
    ink.setLineDash(width===5?[46,44]:[])
    ink.lineWidth=width
    ink.strokeStyle=color
    ink.stroke()
  }
  ink.setLineDash([])
  box(892,700,208,27,deep)
  for(const post of [957,1052]) box(post,672,16,144,deep)
  lamp(1059,664,gold,6)
  bus(kind==='road'?365+224*phase:365,521,1,true)
  ink.restore()
}
function paperTrail(kind,phase,time){
  if(kind==='connection'){
    const points=[[274,538],[657,538],[1069,538],[1470,538]]
    stroke(points,ice,4)
    for(const [index,point] of points.entries()){
      const left=point[0]
      disk(left,538,17,cream)
      words(['BUS','PIER','BOAT','BUS'][index],left,445,42,ice)
      words(['00:03','+ 3 min','CROSSING','?'][index],left,657,36,cream)
    }
    lamp(274+1196*ease(phase*1.25),538,gold,10)
    if(phase>.43) words('WHO CHOSE THE TIMES?',960,811,48,gold)
    return
  }
  if(kind==='rent'||kind==='margin'){
    wood(0,211,1920,720)
    ink.save()
    ink.translate(959,570)
    ink.rotate(-.053+.025*phase)
    box(-630,-310,1270,646,'#ae9064')
    box(-659,-326,1270,642,'#ffe2b3')
    for(let rule=0;rule<8;rule++) box(-642,-209+rule*66,1242,2,'#ada090')
    if(kind==='margin'){
      box(-326,-318,3,619,'#b47559')
      words('04 07',-493,-80,58,'#274263','Georgia,serif')
      const columns=['DEPARTURES','ACCOUNTS','PASSENGERS']
      for(let index=0;index<3;index++){
        if(phase>(index+1)*.19) words(columns[index]+'    ?',115,-87+index*133,52,'#513522')
      }
    }else{
      words('NORTH SOUND   /   RENT REVIEW',-556,-242,41,deep,undefined,'left')
      words('SAME BUILDING    ·    SAME FLOOR',-554,-87,34,deep,undefined,'left')
      for(const [index,price] of [840,995,1125].entries()){
        if(phase>.1+index*.16) words('FLAT  0'+(index+1)+'                 £'+price,-550,41+index*67,43,'#5e3727',undefined,'left')
      }
      if(phase>.65) {
        ink.rotate(-.14)
        box(-290,94,658,107,'#8c3826')
        words('APPEAL   /   PENDING',39,163,41,cream)
      }
    }
    ink.restore()
    return
  }
  if(kind==='history'){
    const revisions=['WINTER DATES','ACCESS RAMP','NIGHT SAILING','REVIEW PATCH']
    for(let row=0;row<4;row++){
      const top=286+row*156
      if(row) stroke([[476,top-156],[476,top]],'#6cb8c4',3)
      const active=row<=floor(phase*4.8)
      disk(476,top,19,active?gold:deep)
      if(active){
        words('0'+(row+1),363,top+14,36,gold)
        words(revisions[row],570,top+14,46,cream,undefined,'left')
        for(let line=0;line<5;line++) box(1142,top-35+line*16,95+noise(31*row+line)*309,7,line===2?gold:ice)
      }
    }
    return
  }
  const stack=kind==='stack'
  const names=stack?['PYTHON','LIBRARY','INTERPRETER','KERNEL','DRIVER']:['FILE','KEYBOARD','ANOTHER TOOL']
  names.forEach((name,index)=>{
    const top=stack?287+index*122:351+index*184
    if(stack){
      const left=518-index*71
      const active=index<=phase*6
      bevel(left,top-46,884+index*142,96,10,active?'#245265':'#152334')
      words(name,960,top+16,42,active?cream:'#839398')
      if(index===Math.min(4,floor(phase*6))) lamp(left+50,top,gold,8)
    }else{
      words(name,273,top+16,40,cream,undefined,'left')
      stroke([[621,top],[795,top],[1036,535],[1345,535]],'#688898',3)
      const amount=(time*.34+index/3)%1
      lamp(621+amount*724,top+(535-top)*clamp((amount*724-174)/241),gold,6)
    }
  })
  if(!stack) words('read()',1491,553,57,ice)
}
function lostProperty(kind,phase,time) {
  wood(0,230,1920,730)
  if(kind==='stub'){
    for(let piece=0;piece<13;piece++){
      ink.save()
      ink.translate(118+noise(piece)*1650,381+noise(piece+70)*357)
      ink.rotate(noise(piece+32)*1.9-.95)
      box(-172,-89,355,186,'#210a1096')
      box(-177,-99,354,186,['#e7b982','#c38958','#90a89d'][piece%3])
      for(let notch=-156;notch<177;notch+=24) disk(notch,-97,5,'#4c3220')
      words('NORTH SOUND',0,-39,26,deep)
      words('0'+(188+piece*19),0,43,57,deep)
      ink.restore()
    }
    box(0,224,1920,610*(1-ease(phase*2)),'#3d211a')
    metal(713,253+563*(1-ease(phase*2)),495,99)
    words('LOST PROPERTY',960,315+563*(1-ease(phase*2)),36,deep)
  } else {
    bevel(197,342,676,401,25,deep)
    words('NEW MESSAGE',538,433,43,ice)
    for(let tick=0;tick<93;tick++){
      const height=11+66*abs(sin(tick*.081+time)*sin(tick*3.81+time*9))
      box(262+tick*6,552-height,3,2*height,tick/93<phase?gold:ice)
    }
    words('00 : 07',538,688,32,cream)
    ink.save()
    ink.translate(1273,512)
    ink.rotate(-.12)
    box(-264,-228,550,526,'#f5dfaf')
    for(let line=0;line<7;line++) box(-262,-125+line*58,544,2,'#8b989b')
    words('04 07 ?'.slice(0,Math.floor(8*ease(phase*1.8))),0,35,93,'#274263','Georgia,serif')
    ink.restore()
  }
}
function conversion(kind,phase,time) {
  const testing=kind==='retry'
  const fix=phase>(testing ? .47 : .54)
  const statement=fix?'wait_seconds(3 × 60)':'wait_seconds(3)'
  const duration=fix?180:3
  const progress=testing?ease(phase*1.9):ease(phase*2)
  const dial=fix?ease((phase-.54)*3):progress/60
  words('REQUEST   /   THREE MINUTES',221,337,35,ice,undefined,'left')
  words(statement,219,475,56,cream,undefined,'left')
  box(221,523,754,2,'#86ebf254')
  words(testing?'EXPECTED   180 s':'FUNCTION INPUT   /   SECONDS',221,617,37,cream,undefined,'left')
  const status=testing?(phase<.47?'FAIL':phase<.68?'RERUN':'PASS'):'WAIT'
  words(status+'   /   '+duration+' s',221,735,55,fix?ice:gold,undefined,'left')
  ink.save()
  ink.translate(1407,537)
  halo(0,0,344,fix?'#135661':'#733720')
  disk(0,0,239,deep)
  for(let mark=0;mark<60;mark++){
    ink.rotate(circle/60)
    box(-4,-228,8,mark%5?23:38,mark<Math.round(60*dial)?gold:'#42637a')
  }
  words(fix?'03:00':'00:03',0,29,76,cream)
  words('min : sec',0,102,29,ice)
  ink.restore()
}
function propagation(kind,phase,time) {
  if(kind==='support'||kind==='work'){
    const support=kind==='support'
    const rows=support?['RECORDED','UNPAID','LIVED']:['BEFORE','AFTER']
    rows.forEach((name,row)=>{
      const top=353+row*172
      words(name,189,top+40,36,row===1?gold:cream,undefined,'left')
      if(support){
        const show=row===0||phase>(row===1?.34:.6)
        const logged=row!==1
        if(show){
          for(let job=0;job<5;job++){
            const left=514+job*194
            box(left,top,184,54,logged?ice:'#183847')
            if(row>0) box(left+184,top,9,54,gold)
          }
          words(['104 h','+ 5 h','109 h'][row],1636,top+49,48,row===1?gold:cream)
        }
      } else {
        for(let worker=0;worker<10;worker++){
          const left=546+worker*112
          const kept=worker<4
          const active=!row||kept||phase>.49
          const hue=active?(row&&!kept?gold:ice):'#2c3a43'
          disk(left,top,21,hue)
          bevel(left-29,top+28,58,66,20,hue)
        }
      }
    })
    words(support?'5 × 20.8 h   +   5 × 1 h':'ILLUSTRATION  /  SAME HEADCOUNT, DIFFERENT WORKERS',960,868,31,cream)
    return
  }
  if(kind==='rehearse'){
    for(let winter=0;winter<1000;winter++){
      const left=222+winter%50*30, top=284+floor(winter/50)*24
      const live=winter<phase*1320
      box(left,top,23,17,live?(noise(winter)>.89?gold:ice):'#254654')
    }
    words('SIMULATED WINTERS   /   '+Math.min(1000,floor(phase*1320)),960,862,42,cream)
    return
  }
  const search=kind==='search', forest=kind==='forest'
  const rows=forest?64:search?6:10
  const root=search?'PROPOSE':forest?'ONE BUTTON':'ONE FIX'
  const tip=search?'EVALUATE':forest?'PRIVATE INVENTIONS':'COPIES'
  words(root,301,264,28,gold)
  words(tip,1481,264,28,ice)
  for(let row=0;row<rows;row++){
    const destination=580+(row-(rows-1)/2)*(510/rows)
    const fraction=clamp((phase*1.61-row/rows*.47))
    const left=295+1175*fraction
    const top=580+(destination-580)*ease(fraction)
    const hue=search&&row===2?gold:ice
    ink.beginPath()
    ink.moveTo(295,580)
    ink.bezierCurveTo(823,580,945,destination,1470,destination)
    ink.strokeStyle=hue+(forest?'42':'99')
    ink.lineWidth=forest?1:3
    ink.stroke()
    if(fraction>0) lamp(left,top,hue,forest?2:5)
    if(fraction===1) box(1481,destination-2,(forest?35+noise(row)*175:112)*(1+.15*sin(row+time)),5,hue)
  }
  if(search&&phase>.67){
    const returned=ease((phase-.67)*4)
    stroke([[1625,537],[1682,537],[1682,878],[295,878],[295,600]],gold,2)
    lamp(1682-1387*returned,878,gold,6)
    words('SELECT   →   NEXT ROUND',960,855,31,gold)
  }
}
function receipt(phase) {
  ink.save()
  ink.translate(501,536+100*(1-ease(phase*3)))
  ink.rotate(-.08)
  box(-270,-286,540,606,'#f4d6a8')
  words('NORTH SOUND',0,-194,43,deep)
  words('ONE CROSSING',0,-106,29,deep)
  for(let index=0;index<79;index++) box(-199+index*5,-57,1+noise(index)*3,111,deep)
  words('NS 0407',0,137,61,deep)
  words('PURCHASED    23:57',0,245,32,'#733927')
  ink.restore()
  words('FIND  /  NS 0407',1308,361,48,cream)
  if(phase>.26) words('SALES     1 MATCH',1308,521,45,ice)
  if(phase>.43) {
    const count=Math.min(30,floor((phase-.43)*123))
    words('SCANNED    '+String(count).padStart(2,'0')+' / 30',1308,625,45,cream)
    if(count===30) words('NO MATCH',1308,774,69,gold)
  }
}
function manifest(chapter,phase,time) {
  ink.save()
  ink.translate(960,526)
  ink.rotate(.05-.06*phase)
  box(-682,-268,1364,616,'#b9946d')
  box(-689,-277,1378,607,'#ffe6b9')
  words('NORTH SOUND      /      00:00',0,-193,41,deep)
  for(let row=0;row<3;row++) for(let seat=0;seat<10;seat++) {
    const index=row*10+seat
    const left=-563+seat*125, top=-88+row*93
    if(index<=phase*58||chapter!==3) {
      box(left-49,top-42,98,66,'#d9b68d')
      words(String(index+1).padStart(2,'0'),left,top+5,34,deep)
      if(chapter===4 && index<phase*44) stroke([[left-26,top],[left-9,top+13],[left+31,top-30]],'#15715a',8)
    }
  }
  const label=chapter===3?'LIST   /   30 TICKETS':chapter===4?'TEST   /   30 OF 30 PASS':'SUPPORT CALL   /   60 MIN'
  if(phase>.69||chapter===6) words(label,0,239,45,'#87291f')
  if(chapter===6) {
    box(-574,-149,1148,326,deep)
    for(let tick=0;tick<150;tick++){
      const height=9+79*abs(sin(tick*.081+time)*sin(tick*3.81+time*9))
      box(-520+tick*7,11-height,3,2*height,ice)
    }
  }
  ink.restore()
}

function audit(kind,phase,time) {
  const children=kind==='inherit'
  ink.save()
  ink.translate(960,553)
  ink.rotate(-.038+.034*phase)
  wood(-1160,-340,2320,852)
  if(children){
    for(let row=0;row<4;row++){
      const total=2**row
      const y=-221+row*124
      for(let col=0;col<total;col++){
        const x=570*(2*col+1-total)/total
        if(phase*6<row+col/16) continue
        if(row) stroke([[570*(4*floor(col/2)+2-total)/total,y-94],[x,y-34]],cream,3)
        box(x-61,y-33,122,66,'#fff0ce')
        words('PASS',x,y+12,31,'#096954')
      }
    }
    if(phase>.49) {
      bevel(-410,235,820,106,26,deep)
      lamp(-338,288,gold,6+3*sin(time*6))
      words('1  UNHEARD MESSAGE',54,301,39,cream)
    }
  } else {
    box(-772,-284,1544,636,'#ffe6b9')
    words('TICKET SALES    /    SCAN REQUIRED',0,-205,44,deep)
    for(let index=0;index<34;index++){
      const left=-635+(index%10)*141, top=-109+floor(index/10)*96
      if(phase*92<index) break
      const match=index<30
      box(left-61,top-42,122,72,match?'#dcc49e':'#efaa83')
      words(String(377+index).padStart(4,'0'),left,top+7,34,deep)
      if((phase-.23)*91>index){
        if(match) stroke([[left-33,top],[left-12,top+16],[left+39,top-31]],'#03835d',9)
        else for(const sign of [-1,1]) stroke([[left-44,top+26*sign],[left+44,top-31*sign]],'#b12b12',8)
      }
    }
    if(phase>.55) words('34 SOLD   /   30 SCANNED',330,197,39,deep)
    if(phase>.65) words('FAIL   /   4 UNMATCHED   /   INVESTIGATE',0,299,48,'#a82514')
  }
  ink.restore()
}
