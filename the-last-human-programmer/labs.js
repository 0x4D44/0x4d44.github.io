function compileExpression(text) {
  const program=[]
  for(const term of text.replaceAll('×','*').split('+')){
    const product=term.trim().replace(/^\((.*)\)$/,'$1')
    if(!/^\s*\d+(?:\s*\*\s*\d+)*\s*$/.test(product))
      throw Error('Use a sum of products, for example (30 × 3) + (4 × 0).')
    const factors=product.split('*').map(Number)
    if(factors.some(number=>number>31)) throw Error('Each literal must fit in five bits: 0 to 31.')
    if(!program.length){
      program.push(32|factors[0],...factors.slice(1).map(factor=>64|factor))
    } else {
      let remaining=factors.reduce((value,factor)=>(value*factor)&255,1)
      while(remaining>31){
        program.push(96|31)
        remaining-=31
      }
      program.push(96|remaining)
    }
  }
  return program
}

function executeByte(byte,accumulator) {
  const opcode=byte>>5, operand=byte&31
  const result=[0,operand,accumulator*operand,accumulator+operand][opcode]
  return result&255
}

function schedule(quantum,durations) {
  const remaining=durations.slice()
  const timeline=[], finished=[]
  while(remaining.some(value=>value>0)) {
    remaining.forEach((pending,index)=>{
      if(!pending) return
      const length=Math.min(pending,quantum)
      timeline.push(...Array(length).fill(index))
      remaining[index]-=length
      if(!remaining[index]) finished[index]=timeline.length
    })
  }
  return {timeline,finished}
}

function attend(query,keys,values) {
  const scores=keys.map(key=>key.reduce((sum,k,i)=>sum+k*query[i],0)/Math.sqrt(query.length))
  const weights=scores.map(score=>Math.exp(score-Math.max(...scores)))
  const sum=weights.reduce((total,value)=>total+value)
  const probabilities=weights.map(weight=>weight/sum)
  return {probabilities,output:probabilities.reduce((total,weight,index)=>total+weight*values[index],0)}
}

function learnToken(minutes,steps) {
  const probability=weight=>1/(1+Math.exp(-weight))
  const target=minutes/10
  let weight=0
  const losses=[]
  for(let iteration=0;iteration<=steps;iteration++){
    const predicted=probability(weight)
    losses.push(-target*Math.log(predicted)-(1-target)*Math.log(1-predicted))
    if(iteration<steps) weight-=1.5*(predicted-target)
  }
  return {weight,predicted:probability(weight),losses}
}

function synthesise(tests) {
  const survivors=[]
  for(let square=0;square<=1;square++) {
    for(let slope=0;slope<7;slope++) {
      for(let offset=-6;offset<=6;offset++) {
        const predict=input=>square*input*input+slope*input+offset
        if(tests.every(([input,expected])=>predict(input)===expected))
          survivors.push({formula:square+'n² + '+slope+'n '+(offset<0?'− ':'+ ')+Math.abs(offset), predict})
      }
    }
  }
  return survivors
}

function labour(speed,review,orders) {
  const hours=80/speed+review
  return {hours,gain:100/hours,work:orders*hours}
}

function reviewQueue(arrivals,minutes,period) {
  let nextFree=0
  const jobs=[]
  for(let index=0;index<Math.ceil(arrivals*period/60);index++){
    const arrival=index*60/arrivals
    nextFree=Math.max(nextFree,arrival)+minutes
    jobs.push({arrival,completion:nextFree})
  }
  return jobs
}

function crossings(aboard,bus,arrival,include) {
  return Array.from({length:6},(_,hold)=>{
    const wait=hold>=arrival?hold-arrival:360-arrival
    return {hold,wait,score:aboard*hold+(include?bus*wait:0),actual:aboard*hold+bus*wait}
  })
}

function otherShore(hold,call,riders) {
  const miss=hold>2 && !call
  const wait=call?Math.max(hold-2,0):0
  const groups=[
    ['Walk from the boat',22,hold],
    ['Need the connection',8,miss?60:wait],
    ['Arrive by bus',4,hold<3?357:hold-3],
    ['Already on far bus',riders,wait]
  ]
  const total=groups.reduce((sum,[,count,minutes])=>sum+count*minutes,0)
  return {groups,total,miss,wait,hold,call,worst:Math.max(...groups.map(group=>group[2]))}
}

function endingCard(canvas,hold,call) {
  const view=canvas.getContext('2d')
  view.fillStyle='#091724'
  view.fillRect(0,0,960,362)
  if(background) view.drawImage(background(51,.25,2,17),0,-46,960,540)
  view.fillStyle='#031121'
  view.fillRect(0,286,161,76)
  view.fillRect(798,286,162,76)
  const boat=hold<3?670:325
  view.fillRect(boat-74,273,148,21)
  view.fillRect(boat-47,243,94,31)
  view.fillRect(boat+18,220,9,27)
  view.fillStyle='#ffba6d'
  for(let index=0;index<8;index++) view.fillRect(boat-40+index*11,250,7,12)
  view.fillStyle='#a0f1fc'
  for(let index=0;index<4;index++) view.fillRect((hold<3?54:boat-29)+index*15,hold<3?254:267,6,6)
  if(call) {
    view.strokeStyle='#ffdf9c'
    view.setLineDash([5,6])
    view.beginPath()
    view.moveTo(boat+23,221)
    view.quadraticCurveTo(654,73,850,273)
    view.stroke()
  }
  view.font='24px monospace'
  view.fillStyle='#fff2d6'
  view.fillText('00:0'+hold+'   /   NORTH SOUND',38,56)
  view.fillText('PIER',36,330)
  view.fillText('BUS',875,330)
}

function chart(lines) {
  const largest=Math.max(1,...lines.map(line=>line.value))
  return lines.map(line=>`<div class="bar ${line.highlight?'best':''}" style="--width:${100*line.value/largest}%">${line.name}</div>`).join('')
}

function controls(parent,settings,refresh) {
  const state={}
  for(const [name,title,minimum,maximum,initial,step=1] of settings) {
    const label=document.createElement('label')
    const toggle=typeof initial==='boolean'
    label.innerHTML=toggle?'<input type="checkbox">'+title:
      title+'<output></output><input type="range" min="'+minimum+'" max="'+maximum+'" step="'+step+'">'
    const input=label.querySelector('input')
    if(toggle) input.checked=initial
    else input.value=initial
    function update(){
      state[name]=toggle?input.checked:Number(input.value)
      if(!toggle) label.querySelector('output').textContent=input.value
    }
    update()
    input.oninput=()=>{update(); refresh(state)}
    parent.append(label)
  }
  refresh(state)
}

const experiments=[
  {
    name:'Eight switches',chapter:2,kind:'cpu',
    prompt:'Compile a formula, then run it one byte at a time.',
    info:'Our toy CPU reads a three-bit command and a five-bit number (16, 8, 4, 2, 1). Try (30 × 3) + (4 × 0). The compiler computes later products in advance and adds them in chunks up to 31. Try 30 * 10: the eight-bit result wraps after 255.',
    open({inputs,display,report}){
      inputs.innerHTML='<label>Expression<input type="text" maxlength="48" value="30 * 3" spellcheck="false"></label><nav><button>Step</button><button>Run</button><button>Reset</button></nav>'
      const [step,run,reset]=inputs.querySelectorAll('button')
      const source=inputs.querySelector('input')
      let program, counter, accumulator
      function draw(){
        display.innerHTML=program.map((byte,index)=>{
          const bits=byte.toString(2).padStart(8,'0')
          const name=['','LOAD','MUL','ADD'][byte>>5]
          return '<div class="bar '+(counter===index?'best':'')+'">'+(index===counter?'→ ':'')+bits.slice(0,3)+' '+bits.slice(3)+' &nbsp; '+name+' '+(byte&31)+'</div>'
        }).join('')
        report.textContent='Accumulator  '+accumulator+'  /  '+accumulator.toString(2).padStart(8,'0')+'\n'+(counter===program.length?'Halted':'Next byte: '+counter)
        step.disabled=run.disabled=counter===program.length
      }
      source.oninput=reset.onclick=()=>{
        try {
          program=compileExpression(source.value)
          counter=accumulator=0
          draw()
        } catch(error) {
          step.disabled=run.disabled=true
          display.replaceChildren()
          report.textContent=error.message
        }
      }
      step.onclick=()=>{accumulator=executeByte(program[counter++],accumulator);draw()}
      run.onclick=()=>{while(counter<program.length) accumulator=executeByte(program[counter++],accumulator);draw()}
      source.oninput()
    }
  },
  {
    name:'Borrow a processor',chapter:3,kind:'lanes',
    prompt:'Give four programs one processor. Who finishes first?',
    info:'Each ready program gets up to one quantum of uninterrupted time before going to the back of the line. All arrive together. This teaching model ignores switching overhead and input/output delays.',
    open({inputs,display,report}){
      controls(inputs,[['slice','Quantum · ticks',1,20,3],['long','A · ticks of work',1,20,17]],({slice,long})=>{
        const {timeline,finished}=schedule(slice,[long,3,8,5])
        display.innerHTML='<small>ONE CPU · TIME →</small><div style="display:flex;margin:1em 0">'+timeline.map(index=>
          '<span style="text-align:center;color:#01111f;font:12px/3 monospace;flex:1;background:'+['#ffb46a','#86ebf2','#bab9f5','#8ed3ac'][index]+'">'+'ABCD'[index]+'</span>').join('')+'</div>'
        report.textContent='Finish ticks\n'+finished.map((tick,index)=>'ABCD'[index]+': '+tick).join('   ')+'\nMean completion: '+finished.reduce((sum,value)=>sum+value)/4
      })
    }
  },
  {
    name:'Inside attention',chapter:4,kind:'attention',
    prompt:'Recreate the two-word vote, then steer a query through four keys.',
    info:'These two words occur earlier in the text. Attention weights mix information from them. The probability of generating the next word comes later. Multiply a query by each key. Raise e to each score, then divide by the sum. That is softmax. Try a zero query.',
    open({inputs,display,report}){
      controls(inputs,[['more','Use four keys in two dimensions',0,0,false],['first','Query · horizontal',-6,6,1,.1],['second','Query · vertical',-6,6,0,.1]],({more,first,second})=>{
        const keys=more?[[1,0],[0,1],[-1,0],[0,-1]]:[[Math.log(3)],[0]]
        const values=more?[3,30,4,360]:[2,10]
        const labels=more?keys.map(key=>'['+key+']'):['minutes · ln(3)','seconds · 0']
        inputs.lastElementChild.hidden=!more
        const {probabilities,output}=attend(more?[first,second]:[first],keys,values)
        display.innerHTML=(more?'<p>Multiply corresponding coordinates, add and divide by √2 before softmax. Each key points to a value.</p>':'<p>At query 1 the keys give three shares and one. Reverse the sign of the query to swap the votes.</p>')+
          chart(probabilities.map((value,index)=>({name:labels[index]+' → '+values[index]+' · '+(value<.001?'&lt;0.1':value>.999?'&gt;99.9':(value*100).toFixed(1))+'%',value,highlight:value===Math.max(...probabilities)})))
        report.textContent='Weighted output: '+output.toFixed(3)+'\n'+probabilities.map((weight,index)=>(weight*values[index]).toFixed(2)).join(' + ')+' (rounded)'
      })
    }
  },
  {
    name:'Teach a machine to guess',chapter:4,kind:'mesh',
    prompt:'Train a one-weight next-token predictor. Change its world.',
    info:'Ten examples start with wait(. You choose how many finish with minutes; the rest say seconds. A single logistic neuron starts at even odds. Each training step adjusts its weight by 1.5 × (observed fraction − predicted probability). No clock tells it which unit is right.',
    open({inputs,display,report}){
      controls(inputs,[['minutes','Examples saying minutes',0,10,8],['steps','Gradient steps',0,100,0]],({minutes,steps})=>{
        const {weight,predicted,losses}=learnToken(minutes,steps)
        display.innerHTML=chart([predicted,1-predicted].map((value,index)=>({
          value,name:(index?'seconds':'minutes')+' · '+(value*100).toFixed(1)+'%',highlight:value>.5
        })))+'<canvas width="940" height="220"></canvas>'
        const graph=display.querySelector('canvas').getContext('2d')
        graph.strokeStyle='#87e7ed'
        graph.fillStyle='#fff1d7'
        graph.font='22px monospace'
        graph.fillText('Mean loss · nats / token',13,32)
        graph.beginPath()
        losses.forEach((loss,index)=>graph.lineTo(16+index*9,200-211*loss))
        graph.lineWidth=4
        graph.stroke()
        graph.fillRect(12+steps*9,196-211*losses.at(-1),10,10)
        report.textContent='Weight: '+weight.toFixed(3)+' · mean loss: '+losses.at(-1).toFixed(4)+'\nLearned from frequency, not physical time.'
      })
    }
  },
  {
    name:'Write a program with tests',chapter:5,kind:'search',
    prompt:'Make a machine discover a rule. Then break its first answer.',
    info:'We want three minutes of waiting per passenger. Like AlphaEvolve we evaluate proposed programs, but here no model suggests edits, and no winners produce offspring. Instead we exhaust 182 formulas a·n² + b·n + c, with a = 0 or 1, b = 0…6, c = −6…6. The first passing rule wins.',
    open({inputs,display,report}){
      inputs.innerHTML='<label>Examples · input:output separated by commas<input type="text" value="2:6" maxlength="100"></label><nav><button>Add 1:3</button><button>Add 5:15</button><button>Start over</button></nav>'
      const examples=inputs.querySelector('input')
      const draw=()=>{
        const pairs=examples.value.split(',')
        display.replaceChildren()
        if(!pairs.every(pair=>/^\s*\d{1,4}\s*:\s*-?\d{1,8}\s*$/.test(pair))) {
          report.textContent='Try 2:6, 3:9';return
        }
        const candidates=synthesise(pairs.map(pair=>pair.split(':').map(Number)))
        if(!candidates.length){report.textContent='No program in this search space fits.';return}
        display.innerHTML='<small>ALL PASSING RULES  /  PREDICTION AT n = 30</small>'+chart(candidates.map((candidate,index)=>({
          name:candidate.formula+' → '+candidate.predict(30),value:1,highlight:index===0
        })))
        const pick=candidates[0]
        report.textContent=candidates.length+' passing / 182 tried\nFirst: '+pick.formula+'\nFor 30 people: '+pick.predict(30)+' min · target 90'
      }
      inputs.querySelectorAll('button').forEach((button,index)=>button.onclick=()=>{
        examples.value=index===2?'2:6':examples.value+(index?', 5:15':', 1:3')
        draw()
      })
      examples.oninput=draw
      draw()
      const unit=document.createElement('section')
      unit.innerHTML='<p>The request is in minutes. The function takes seconds. Change the request and repair the program.</p><label>Minutes requested<input type="range" min="1" max="10" value="3"></label><button>Apply × 60 and rerun</button><pre aria-live="polite"></pre><button id="restartTest">Reset seconds test</button>'
      const switcher=document.createElement('nav')
      switcher.innerHTML='<button>Find a rule</button><button>Seconds test</button>'
      const info=inputs.previousElementSibling
      info.before(switcher,unit)
      const [rules,seconds]=switcher.children
      function select(secondsMode){
        unit.hidden=!secondsMode
        for(const element of [info,inputs,display,report]) element.hidden=secondsMode
        rules.setAttribute('aria-pressed',!secondsMode)
        seconds.setAttribute('aria-pressed',secondsMode)
      }
      seconds.id='seconds'
      rules.id='rules'
      seconds.onclick=()=>select(true)
      rules.onclick=()=>select(false)
      select(false)
      const minutes=unit.querySelector('input')
      const change=unit.querySelector('button')
      let corrected=false
      function rerun(){
        const expected=60*Number(minutes.value)
        const actual=Number(minutes.value)*(corrected?60:1)
        unit.querySelector('label').firstChild.textContent='Minutes requested: '+minutes.value
        change.textContent=corrected?'Undo conversion':'Apply × 60 and rerun'
        unit.querySelector('pre').textContent='wait_seconds('+minutes.value+(corrected?' × 60':'')+')\nExpected '+expected+' s · got '+actual+' s\n'+(expected===actual?'PASS':'FAIL')
      }
      minutes.oninput=rerun
      change.onclick=()=>{corrected=!corrected;rerun()}
      unit.querySelector('#restartTest').onclick=()=>{corrected=false;minutes.value=3;rerun()}
      rerun()
    }
  },
  {
    name:'The price of a wish',chapter:7,kind:'ledger',
    prompt:'Speed up the writer. Does paid work grow or shrink?',
    info:'Both shops start with 80 hours writing and 20 hours reviewing. Hold wages and overhead fixed. Try 1, 5 and 25 orders. Each shop keeps your own settings.',
    open({inputs,display,report,demand}){
      inputs.innerHTML=demand?'<small>SECOND SHOP · 16 h + 4 h initially</small>':'<small>FIRST SHOP · 0.8 h + 20 h initially</small>'
      controls(inputs,[['speed','Writing speed ×',1,100,demand?5:100],['review','New review hours',0,80,demand?4:20],['orders','Orders per original order',1,25,5],['unpaid','Unpaid support hours per order',0,10,demand?0:1,.5]],({speed,review,orders,unpaid})=>{
        const {hours,gain,work}=labour(speed,review,orders)
        const lived=work+orders*unpaid
        display.innerHTML=chart([{name:'Before · 100 h',value:100},{name:'New job · '+hours.toFixed(2)+' h paid',value:hours},{name:'All orders · '+work.toFixed(2)+' h paid',value:work},{name:'Including calls · '+lived.toFixed(2)+' h',value:lived,highlight:true}])
        report.textContent='Paid throughput: '+gain.toFixed(2)+'× baseline\nPaid '+work.toFixed(1)+' h · lived '+lived.toFixed(1)+' h\nPaid ceiling: '+(review?(100/review).toFixed(2)+'×':'no fixed floor')
      })
    }
  },
  {
    name:'The review queue',chapter:7,kind:'lanes',
    prompt:'Flood one desk with software and watch the backlog grow.',
    info:'Drafts arrive evenly from time zero. The reviewer starts immediately if free. A completion on the hour counts; a new arrival on the hour belongs to the next hour. No rework.',
    open({inputs,display,report}){
      controls(inputs,[['rate','Drafts per hour',1,120,60],['minutes','Minutes per review',1,60,20],['period','Hours elapsed',1,12,1]],({rate,minutes,period})=>{
        const jobs=reviewQueue(rate,minutes,period*60)
        const pending=jobs.filter(job=>job.completion>60*period).length
        display.innerHTML=chart(Array.from({length:period},(_,index)=>{
          const mark=(index+1)*60
          const count=jobs.filter(job=>job.arrival<mark&&job.completion>mark).length
          return {name:'Hour '+(index+1)+' · '+count+' pending',value:count,highlight:index===period-1}
        }))
        report.textContent=jobs.length+' arrived · '+(jobs.length-pending)+' cleared\n'+pending+' waiting or in review\nCapacity: '+(60/minutes).toFixed(2)+' reviews / h'
      })
    }
  },
  {
    name:'The last crossing',chapter:9,kind:'sea',
    prompt:'Take Ruth’s seat. Decide whose time matters.',
    info:'The boat can wait up to five minutes. The next leaves at 06:00. Boarding takes no time; capacity is unlimited. Compare the optimiser’s choice in gold against the actual delay across both groups. What other people have we omitted?',
    open({inputs,display,report}){
      controls(inputs,[['aboard','On the boat',1,110,30],['bus','On the bus',1,25,4],['arrival','Bus minutes after midnight',1,10,3],['include','Count bus riders in the objective',0,0,false]],({aboard,bus,arrival,include})=>{
        const options=crossings(aboard,bus,arrival,include)
        const best=options.reduce((winner,boat)=>winner.score>boat.score?boat:winner)
        const winners=options.filter(boat=>boat.score===best.score)
        display.innerHTML=chart(options.map(boat=>({name:'00:0'+boat.hold+' · '+boat.actual+' passenger min',value:boat.actual,highlight:boat.score===best.score})))
        const burden=winners.map(boat=>'00:0'+boat.hold+' · aboard '+boat.hold+'m / bus '+boat.wait+'m')
        report.textContent=(winners.length===1?'Minimum':'Tie')+' · score '+best.score+' · actual '+best.actual+'\n'+burden.join('\n')
      })
    }
  },
  {
    name:'Direct the shot',chapter:5,kind:'orbit',
    prompt:'Recompose the actual orbit scene. Read the drawing code.',
    info:'These particles are procedural geometry, not a visualisation of the AI’s reasoning. Change the camera tilt or scrub through the shot. Your tilt also carries into playback.',
    open({inputs,display,report,shot}){
      display.innerHTML='<canvas width="960" height="540"></canvas><details><summary>Drawing routine</summary><pre style="overflow:auto"></pre></details>'
      const preview=display.querySelector('canvas').getContext('2d')
      display.querySelector('pre').textContent=constellation.toString()
      controls(inputs,[['tilt','Camera offset · degrees',-90,90,Math.round(camera*180/Math.PI)],['moment','Shot position · %',1,99,50]],({tilt,moment})=>{
        camera=tilt*Math.PI/180
        picture(film,shot.start+shot.dur*moment/100,camera)
        preview.drawImage(screenCanvas,0,0,960,540)
        report.textContent='3,700 particles · '+tilt+'° offset'
      })
    }
  },
  {
    name:'Write the ending',chapter:10,kind:'answer',
    prompt:'After the credits · Make the phone call Ruth never made.',
    info:'Tomorrow night. Same boat. Eight of the thirty aboard need a bus across the water. Two minutes of slack; the following bus runs an hour later. The four arriving at 00:03 will walk on the far shore. Make a choice, then ask who pays.',
    open({inputs,display,report}){
      display.innerHTML='<section class="story"><small>NORTH SOUND / YOUR CUT</small><canvas width="960" height="362"></canvas><p></p></section><div class="distribution"></div>'
      report.after(Object.assign(document.createElement('p'),{textContent:'This time we count delay to destination, not minutes before sailing. Compare with an on-time journey for each group. No capacity limit; a call holds the far bus only as long as needed. Four people who miss the boat wait until 06:00.'}))
      controls(inputs,[['hold','Hold the boat · minutes',0,5,3],['riders','People on the far bus',1,500,20],['call','Phone the far bus and ask it to wait',0,0,false]],({hold,riders,call})=>{
        const {groups,total,miss,wait,worst}=otherShore(hold,call,riders)
        endingCard(display.querySelector('canvas'),hold,call)
        display.querySelector('p').textContent=hold<3?'The boat is out in the channel when four lights appear. Across the water, every connection is made.':
          miss?'The four make it aboard. On the other shore, eight people watch a pair of tail lights disappear.':
          'The driver answers. “I can give you '+wait+' minute'+(wait===1?'':'s')+'.” Nobody sleeps on the bench tonight.'
        display.querySelector('.distribution').innerHTML=chart(groups.map(([group,count,minutes])=>({
          name:group+' · '+count+' × '+minutes+'m',value:count*minutes,highlight:minutes===worst
        })))
        const alternatives=[false,true].flatMap(phone=>Array.from({length:6},(_,delay)=>otherShore(delay,phone,riders)))
        const minimum=Math.min(...alternatives.map(option=>option.total))
        const winners=alternatives.filter(option=>option.total===minimum)
        const outcomes=winners.map(option=>'00:0'+option.hold+' · '+(option.call?'call':'no call')+' · longest delay '+option.worst+' min')
        const table=display.querySelector('.distribution')
        table.insertAdjacentHTML('beforeend','<p>Minimum delay across all twelve choices: '+minimum+' passenger minutes.</p><code>'+outcomes.join('<br>')+'</code><p>Try 472 riders and a three-minute hold. Both choices cost the same total. Would you rather minimise the worst delay? Now add one rider.</p>')
        report.textContent='Passenger minutes lost: '+total+'\nBest total: '+minimum+(winners.length>1?' · tie':'')+'\nLongest delay: '+worst+' min'
      })
    }
  }
]
