const get=id=>document.getElementById(id)
const stage=get('stage'), audio=get('audio'), panel=get('drawer'), body=get('body')
const coverTime=film.scenes[0].dur*.56
const pad=value=>String(value).padStart(2,'0')
const stamp=time=>pad(Math.floor(time/60))+':'+pad(Math.floor(time%60))
const isCover=()=>stage.classList.contains('cover')
const currentShot=()=>film.scenes.findLast(scene=>scene.start<=audio.currentTime)
const labShot=lab=>film.scenes.find(scene=>scene.chapter===lab.chapter&&scene.kind===lab.kind)
let captions=true, camera=0, resumeAfter=false, lastTime=-1, hideTimer, previousShot
get('duration').textContent=stamp(Math.round(film.total))
get('scrub').max=film.total

// Preserve the small type in diagrams on a portrait display and in the transcript.
function figures(shot,phase=1) {
  const [label,result]=shot.title.split(/(?<! )\|/)
  if(shot.kind==='ledger'&&shot.chapter===9){
    const countBus=label.includes('1,428')
    const times=crossings(30,4,3,countBus)
    return (countBus?'All 34':'30 aboard')+' · passenger minutes\n'+
      ['Hold',...times.map(boat=>boat.hold)].map(value=>String(value).padStart(4)).join(' ')+'\n'+
      ['Loss',...times.map(boat=>boat.score)].map(value=>String(value).padStart(4)).join(' ')
  }
  if(['study','bars'].includes(shot.kind)){
    const times=comparisonTimes(shot.kind,Number(result?.split('→')[1]))
    const first=phase>=times[0], second=phase>=times[1]
    if(shot.kind==='bars') return 'HumanEval · 164 problems\npass@1   '+(first?'28.8%':'…')+'  ·  pass@100   '+(second?'72.3%':'…')
    return 'Time · control → AI allowed\n'+(second?result:first?'100 → …':'…')+'\n'+
      (result.endsWith('119')?(second?'95% CI 2–39% more time':'16 developers · 246 issues'):second?'Finishers · 95% CI 21–89% less time':'Finishers')
  }
  if(shot.kind==='mesh'&&shot.chapter===4) return '8 × “minutes” · 2 × “seconds”\nLoss per example = −ln p(observed)'
  if(['formula','cpu','tokens','ledger'].includes(shot.kind)) return shot.title.replace(/(?<! )\|/g,'\n')
  if(shot.kind==='demand'){
    const hours=[1,5,25].map((orders,row)=>
      (filledOrders(orders,row,phase)===orders?orders/5+'×':'…').padStart(6))
    return 'Orders    1×    5×   25×\nHours '+hours.join('')
  }
  return ({
    attention:'Query finds keys · values are mixed',
    shares:'Query 1 · keys ln(3) and 0\n'+(phase<.83?'Raise e to each score':'Three shares and one'),
    units:'Request 3 minutes · input in seconds\n'+(phase<=.54?'wait_seconds(3) → 3 s':'wait_seconds(3 × 60) → 180 s'),
    retry:'Expected 180 s · '+(phase<=.47?'got 3 s\nwait_seconds(3) · FAIL':phase<.68?'testing…\nwait_seconds(3 × 60) · RERUN':'got 180 s\nwait_seconds(3 × 60) · PASS'),
    audit:phase<.61?'Checking sales against scans':'34 sold · 30 scanned · 4 unmatched',
    blend:phase<.39?'minutes × 3 · seconds × 1':'¾ × 2 + ¼ × 10'+(phase>.58?' = 4':''),
    support:'104 h recorded'+(phase>.34?' + 5 h unpaid':'')+(phase>.6?' = 109 h':'')
  })[shot.kind]||''
}

function refresh(force=false) {
  if(panel.open) return
  if(isCover()) {
    if(force) {
      if(background) ink.drawImage(background(2,.3,2,0),0,0,1920,1080)
      coastline('sea',.4,coverTime,0)
    }
    return
  }
  const time=audio.currentTime
  if(!force && Math.abs(time-lastTime)<1/36) return
  lastTime=time
  const shot=picture(film,time,camera)
  const cue=shot.lines.find(line=>line.start<=time&&line.end>=time)
  const text=captions&&cue?cue.text:''
  if(get('caption').textContent!==text) get('caption').textContent=text
  get('scrub').value=time
  const clock=stamp(time)+' / '+get('duration').textContent
  if(get('clock').textContent!==clock) get('clock').textContent=clock
  const note=figures(shot,(time-shot.start)/shot.dur)
  if(get('figures').textContent!==note) get('figures').textContent=note
  if(previousShot===shot) return
  previousShot=shot
  get('location').textContent=pad(shot.chapter+1)+'  /  '+film.chapters[shot.chapter].name
  const related={bars:'search',retry:'search',units:'search',blend:'attention',shares:'attention',demand:'ledger',support:'ledger',work:'ledger',receipt:'sea',answer:'answer'}
  const kind=shot.chapter===9?'sea':related[shot.kind]||shot.kind
  const lab=experiments.find(item=>item.kind===kind&&(related[shot.kind]||item.chapter===shot.chapter))
  get('experiment').hidden=!lab
  if(lab) {
    const units=shot.kind==='units'||shot.kind==='retry'
    get('experiment').textContent='Try: '+(units?'Seconds test':lab.name)+' ↗'
    get('experiment').onclick=()=>show('labs',lab,shot)
  }
}

function reveal(){
  stage.classList.remove('quiet')
  clearTimeout(hideTimer)
  if(!audio.paused&&!panel.open) hideTimer=setTimeout(()=>{
    if(!get('transport').contains(document.activeElement)) stage.classList.add('quiet')
  },3200)
}

function animate(){
  refresh()
  if(!audio.paused) requestAnimationFrame(animate)
}
function play(){
  get('notice').textContent=''
  audio.play().catch(error=>{
    if(error.name!=='AbortError') get('notice').textContent='Audio unavailable. Check sound.m4a, then press Play.'
  })
}
function seek(time){
  audio.currentTime=Math.max(0,Math.min(Math.ceil(time*1000)/1000,film.total))
  refresh(true)
  reveal()
}
function toggle(){
  if(isCover()) enter(audio.ended?0:audio.currentTime)
  else if(audio.paused) play()
  else audio.pause()
}
function enter(time){
  resumeAfter=false
  if(panel.open) panel.close()
  stage.classList.remove('cover')
  get('intro').hidden=true
  get('cinema').hidden=false
  seek(time)
  play()
}
function home(){
  audio.pause()
  stage.classList.add('cover')
  get('intro').hidden=false
  get('cinema').hidden=true
  get('start').textContent=audio.currentTime>0&&!audio.ended?'▶  Resume film':'▶  Watch film'
  refresh(true)
  reveal()
}
function row(tag,name,description,click){
  const button=document.createElement('button')
  button.className='choice'
  button.innerHTML='<small></small><div><span></span><em></em></div>'
  button.querySelector('small').textContent=tag
  button.querySelector('span').textContent=name
  button.querySelector('em').textContent=description
  button.onclick=click
  body.append(button)
  return button
}
function sources(){
  const voices=film.studio?'ElevenLabs · Lily as Ruth and George as the narrator':'macOS · Ava as Ruth and Jamie as the narrator'
  body.innerHTML='<p>North Sound and Ruth are fictional. The models are deliberately small. Research, writing, direction, simulation, images and original synthesised score by OpenAI Codex, commissioned by a human. Synthetic voices: '+voices+'. No external AI runs when you watch.</p>'
  film.chapters.forEach((chapter,index)=>{
    const button=row(stamp(chapter.start),chapter.name,chapter.label,()=>enter(chapter.start))
    if(!isCover()&&currentShot().chapter===index) button.id='current'
    for(const source of chapter.sources){
      const link=source.match(/https:\/\/\S+$/)
      const paragraph=document.createElement('p')
      if(link) {
        const anchor=document.createElement('a')
        anchor.href=link[0]
        anchor.target='_blank'
        anchor.rel='noopener noreferrer'
        anchor.textContent=source.slice(0,link.index)+' ↗'
        paragraph.append(anchor)
      } else paragraph.textContent=source
      body.append(paragraph)
    }
  })
}
function transcript(){
  for(const shot of film.scenes){
    if(film.chapters[shot.chapter].start===shot.start){
      const title=document.createElement('h3')
      title.textContent=film.chapters[shot.chapter].name
      body.append(title)
    }
    const button=document.createElement('button')
    button.className='cue'
    const label=document.createElement('small')
    label.textContent=stamp(shot.start)+' / '+(['Ava','Lily'].includes(shot.lines[0]?.voice)?'RUTH':shot.lines.length?'NARRATOR':'MUSIC')
    button.append(label,shot.lines.map(line=>line.text).join(' ')||shot.title.replaceAll('|',' · '))
    const note=figures(shot)
    if(note) button.append(Object.assign(document.createElement('code'),{textContent:note}))
    button.onclick=()=>enter(shot.start)
    if(!isCover()&&shot===currentShot()) button.id='current'
    body.append(button)
  }
}
const workbenches=new Map()
let secondsShot
function openLab(lab,origin){
  const demand=origin?.kind==='demand'||origin?.kind==='work'
  const key=demand?'secondShop':lab
  if(workbenches.has(key)){
    body.append(...workbenches.get(key))
  } else {
    body.innerHTML='<nav><button>← All experiments</button><button>▶ Watch scene</button><button>Reset lab</button></nav><p></p><div id="inputs"></div><div id="display"></div><output aria-live="polite" id="readout"></output>'
    body.querySelector('p').textContent=lab.info
    lab.open({inputs:get('inputs'),display:get('display'),report:get('readout'),shot:labShot(lab),demand})
    if(lab.kind==='ledger'){
      const change=document.createElement('button')
      change.textContent=demand?'Switch to first shop':'Switch to second shop'
      change.onclick=()=>show('labs',lab,demand?labShot(lab):film.scenes.find(scene=>scene.kind==='demand'))
      body.firstElementChild.append(change)
    }
    workbenches.set(key,Array.from(body.children))
  }
  const [back,watch,reset]=body.querySelectorAll('button')
  back.onclick=()=>show('labs')
  const secondsActive=()=>get('seconds')?.getAttribute('aria-pressed')==='true'
  const unitScene=['units','retry'].includes(origin?.kind)
  if(lab.kind==='search'&&origin){
    if(unitScene) secondsShot=origin
    get(unitScene?'seconds':'rules').click()
  }
  watch.onclick=()=>{
    if(secondsActive()) enter((secondsShot||film.scenes.find(scene=>scene.kind==='retry')).start)
    else enter((origin&&!unitScene?origin:labShot(lab)).start)
  }
  reset.onclick=()=>{
    if(lab.kind==='search') {
      if(secondsActive()) get('restartTest').click()
      else get('inputs').querySelector('button:last-child').click()
      return
    }
    if(lab.kind==='orbit') camera=0
    workbenches.delete(key)
    show('labs',lab,origin)
  }
}
function show(section,lab,origin){
  if(!panel.open){
    resumeAfter=!audio.paused
    audio.pause()
    panel.showModal()
  }
  body.replaceChildren()
  get('heading').textContent=lab?.name||({chapters:'Chapters',labs:'Experiments',sources:'Evidence & credits',transcript:'Read the film'})[section]
  if(lab) openLab(lab,origin)
  else if(section==='labs') experiments.forEach((item,index)=>row(pad(index+1),item.name,item.prompt,()=>show('labs',item)))
  else if(section==='chapters'){
    film.chapters.forEach(chapter=>row(stamp(chapter.start),chapter.name,chapter.label,()=>enter(chapter.start)))
    body.insertAdjacentHTML('beforeend','<p>Space: play / pause · ← →: ten seconds · Shift + arrow: one second · [ ]: chapter · C: captions · L: lab · S: sources · F: fullscreen</p>')
  } else if(section==='sources') sources()
  else transcript()
  panel.scrollTop=0
  if(get('current')) panel.scrollTop=Math.max(0,get('current').offsetTop-100)
  get('close').focus({preventScroll:true})
}

for(const button of document.querySelectorAll('[data-panel]')) button.onclick=()=>show(button.dataset.panel)
get('close').onclick=()=>panel.close()
panel.onclose=()=>{
  refresh(true)
  if(resumeAfter) play()
}
get('play').onclick=get('start').onclick=screenCanvas.onclick=toggle
get('home').onclick=home
get('captions').onclick=()=>{
  captions=!captions
  get('caption').hidden=!captions
  get('captions').setAttribute('aria-pressed',captions)
  refresh(true)
}
get('full').onclick=()=>document.fullscreenElement?document.exitFullscreen():stage.requestFullscreen?.()
get('back').onclick=()=>seek(audio.currentTime-10)
get('forward').onclick=()=>seek(audio.currentTime+10)
get('scrub').oninput=event=>seek(Number(event.target.value))
audio.onplay=()=>{
  get('play').textContent='Pause'
  reveal()
  requestAnimationFrame(animate)
}
audio.onpause=()=>{
  get('play').textContent='Play'
  reveal()
  refresh(true)
}
get('ending').onclick=()=>show('labs',experiments.at(-1))
audio.onended=()=>{
  home()
  get('ending').hidden=false
  get('ending').focus()
}
audio.onseeked=()=>refresh(true)
stage.onpointermove=reveal
stage.onpointerdown=reveal
stage.onfocusin=reveal
document.addEventListener('keydown',event=>{
  if(panel.open||event.metaKey||event.ctrlKey||event.altKey) return
  const key=event.key.toLowerCase()
  if(key===' '&&event.target.tagName==='BUTTON') return
  if(key===' ') { event.preventDefault();toggle() }
  if(key==='l') show('labs')
  if(key==='s') show('sources')
  if(isCover()) return
  if(key==='arrowleft'||key==='arrowright'){
    event.preventDefault()
    seek(audio.currentTime+(key==='arrowleft'?-1:1)*(event.shiftKey?1:10))
  }
  if(key==='c') get('captions').click()
  if(key==='f') get('full').click()
  if(key==='['||key===']') {
    const index=currentShot().chapter+(key==='['?-1:1)
    if(film.chapters[index]) seek(film.chapters[index].start)
  }
})
refresh(true)
