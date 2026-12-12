const find = selector => document.querySelector(selector);
const home = find('#home');
const player = find('#player');
const score = find('#score');
const film = find('#film');
const context = film.getContext('2d', {alpha:false});
const seek = find('#seek');
const reel = find('#reel');
const panel = find('#panel');
const probe = find('#probe');
const chart = find('#chart');
const two = value => String(value).padStart(2, '0');
const clock = seconds => two(Math.floor(seconds / 60)) + ':' + two(Math.floor(seconds % 60));
let captions = false;
let runningBeforePanel = false;
let timer;
let animation;
let labIndex = -1;
let data;
let currentScene = -1;

function button(text, action, parent) {
  const item = document.createElement('button');
  item.textContent = text;
  item.onclick = action;
  parent.append(item);
  return item;
}

function icon(item, symbol, description) {
  item.querySelector('use').setAttribute('href', '#' + symbol);
  item.setAttribute('aria-label', description);
}

function showError(message, audio=false) {
  find('#notice').hidden = false;
  find('#notice span').textContent = message;
  find('#retryAudio').hidden = !audio;
}
function hideNotice() { find('#notice').hidden=true; }
find('#hideNotice').onclick=hideNotice;
find('#retryAudio').onclick=()=>{
  if(score.error) score.load();
  start();
};

function wake() {
  player.classList.remove('idle');
  clearTimeout(timer);
  if (!score.paused) timer = setTimeout(() => player.classList.add('idle'), 2700);
}

function paint() {
  const time = Math.min(score.currentTime, duration);
  const index = chapterAt(time);
  const scene = chapters[index];
  const description = frame(context, time) || '';
  if (find('#readout').textContent !== description) find('#readout').textContent = description;
  seek.value = time;
  seek.setAttribute('aria-valuetext', clock(time) + '.' + two(Math.floor(time*100)%100) + ' of ' + clock(duration));
  find('#elapsed').textContent = clock(time) + ' / ' + clock(duration);
  if (currentScene !== index) {
    find('#chapter').textContent = two(index + 1) + '   /   ' + scene.name;
    const experiment = models.find(model => model.chapter === (index===7 ? 6 : index));
    find('#bar button[data-open] span').textContent = experiment ? 'Try: ' + experiment.title : 'Simulations';
    currentScene = index;
  }
  const active = ([start,end]) => start <= time && time < end;
  const subtitle = captions && (scene.subtitles.find(active) || scene.sounds?.find(active));
  find('#subtitles span').textContent = subtitle ? subtitle[2] : '';
}

function loop() {
  paint();
  if (!score.paused) animation = requestAnimationFrame(loop);
}

function start() {
  score.play().catch(error => {
    if (error.name === 'NotAllowedError') showError('This browser needs a tap to start the soundtrack.',true);
    else if (error.name !== 'AbortError') showError('Soundtrack unavailable. Check sound.m4a and allow audio in this browser.',true);
  });
}

function watch(time) {
  runningBeforePanel = false;
  if (panel.open) panel.close();
  home.hidden = true;
  player.hidden = false;
  player.focus({preventScroll:true});
  score.currentTime = time;
  start();
  ready.then(paint);
}

function toggle() {
  if (score.paused) start();
  else score.pause();
}

function leave() {
  hideNotice();
  score.pause();
  player.hidden = true;
  home.hidden = false;
  find('#watch span').textContent = score.currentTime && !score.ended ? 'Resume' : 'Play film';
  find('#watch').focus({preventScroll:true});
}

function seekTo(time) {
  score.currentTime = clamp(time / duration) * duration;
  paint();
  wake();
}

ready.catch(() => showError('The artwork could not load. Keep the art folder beside index.html.'));
find('#watch time').textContent = clock(duration);
find('#watch').onclick = () => watch(score.ended ? 0 : score.currentTime);
find('#leave').onclick = leave;
let revealing = false;
film.onpointerdown = event => {
  revealing = event.pointerType === 'touch' && player.classList.contains('idle');
};
film.onclick = () => {
  if (!revealing) toggle();
  revealing = false;
};
find('#toggle').onclick = toggle;
seek.max = duration;
seek.oninput = () => seekTo(Number(seek.value));
score.onplay = () => {
  icon(find('#toggle'),'pause','Pause');
  wake();
  ready.then(() => {
    cancelAnimationFrame(animation);
    if (!score.paused) loop();
  });
};
score.onpause = () => {
  icon(find('#toggle'),'play','Play');
  cancelAnimationFrame(animation);
  wake();
};
score.onended = leave;
score.onplaying = () => {
  if (!find('#retryAudio').hidden) hideNotice();
};
find('#cc').onclick = () => {
  captions = !captions;
  player.classList.toggle('captioned',captions);
  find('#cc').setAttribute('aria-pressed',String(captions));
  paint();
};
find('#volume').onclick = () => {
  score.muted = !score.muted;
  icon(find('#volume'), score.muted ? 'mute' : 'sound', score.muted ? 'Unmute' : 'Mute');
};
player.onpointermove = event => { if (event.pointerType !== 'touch') wake(); };
player.onpointerdown = player.onfocusin = wake;
player.addEventListener('click', event => {
  if (event.detail) event.target.closest('button')?.blur();
});

function fullscreen() {
  if (document.fullscreenElement) document.exitFullscreen();
  else document.documentElement.requestFullscreen();
}
for (const item of document.querySelectorAll('.full')) {
  item.hidden = !document.fullscreenEnabled;
  item.onclick = fullscreen;
}
document.onfullscreenchange = () => {
  for (const item of document.querySelectorAll('.full')) {
    icon(item, document.fullscreenElement ? 'exit' : 'expand', document.fullscreenElement ? 'Exit full screen' : 'Full screen');
  }
};

for (const [index, scene] of chapters.entries()) {
  for (const parent of [reel,find('#chapters')]) {
    const item = button('', () => watch(scene.start), parent);
    item.className = 'card';
    item.style.setProperty('--still', 'url(art/' + (scene.shot >> 2) + '.png)');
    item.style.setProperty('--position', (scene.shot % 2 * 100) + '% ' + ((scene.shot >> 1) % 2 * 100) + '%');
    for (const [key, text] of [['chapterId', two(index+1)], ['stamp', clock(scene.start)], ['name', scene.name]]) {
      const field = document.createElement('span');
      field.className = key;
      field.textContent = text;
      item.append(field);
    }
  }
}
find('#total').textContent = chapters.length;
function arrows() {
  find('#prev').disabled = reel.scrollLeft < 2;
  find('#nextPage').disabled = reel.scrollLeft + reel.clientWidth >= reel.scrollWidth - 2;
}
reel.onscroll = window.onresize = arrows;
arrows();
for (const [direction,selector] of [[1,'#nextPage'],[-1,'#prev']]) {
  find(selector).onclick = () => reel.scrollBy({
    left: direction * .8 * reel.clientWidth, behavior: matchMedia('(prefers-reduced-motion:reduce)').matches ? 'instant' : 'smooth'
  });
}

function openPanel(name) {
  stopNetwork();
  const fromLab=panel.open && !find('#labs').hidden;
  const returning=name==='labs' && panel.open && !find('#sources').hidden;
  find('#backToLab').hidden=!(name==='sources' && fromLab);
  if (!panel.open) {
    runningBeforePanel = !score.paused;
    score.pause();
    panel.showModal();
  }
  for (const section of panel.querySelectorAll(':scope > section')) section.hidden = section.id !== name;
  find('#heading').textContent = {chapters:'Chapters', labs:'Simulations', sources:'Sources & assumptions', shortcuts:'Keyboard shortcuts'}[name];
  if (name === 'labs') {
    const current = chapterAt(score.currentTime);
    const matching = models.findIndex(model => model.chapter === (current===7 ? 6 : current));
    selectLab(!returning && !player.hidden && matching >= 0 ? matching : labIndex);
  }
  panel.scrollTop = 0;
  if (returning) find('#labSources').focus();
  else if (fromLab) find('#backToLab').focus();
  else find('#dismiss').focus({preventScroll:true});
}
find('#backToLab').onclick=()=>openPanel('labs');
for (const item of document.querySelectorAll('[data-open]')) item.onclick = () => openPanel(item.dataset.open);
function dismiss(event) {
  panel.close();
  if (event.detail && !player.hidden) player.focus({preventScroll:true});
}
find('#dismiss').onclick = dismiss;
panel.onclose = () => {
  stopNetwork();
  if (runningBeforePanel && !player.hidden) start();
  runningBeforePanel = false;
};
panel.onclick = event => {
  if (event.target !== panel) return;
  const bounds = panel.getBoundingClientRect();
  if (event.clientX < bounds.left || event.clientX > bounds.right ||
      event.clientY < bounds.top || event.clientY > bounds.bottom) dismiss(event);
};

const values = models.map(model => model.controls.map(control => control[3]));
const inspections = new Map();
let forecastGuess;
let previousRun;
const pinned = new Map();
const tried = new Set();
find('#nextLab').onclick = () => selectLab(labIndex===models.length-1 ? -1 : labIndex+1);
find('#previousLab').onclick = () => selectLab(labIndex===-1 ? models.length-1 : labIndex-1);
const choices = models.map((model, index) => button(model.title, () => selectLab(index), find('#choices')));
function selectLab(index) {
  stopNetwork();
  forecastGuess=undefined;
  find('#prediction').hidden=true;
  labIndex = index;
  const model = models[index];
  find('#labCount').textContent = 'Simulation ' + (index+2) + ' of ' + (models.length+1);
  find('#network').hidden = !!model;
  find('#single').hidden = !model;
  find('#inspectDay').hidden = index!==6;
  find('#tryEleven').hidden = index!==6;
  find('#restoreRun').hidden = index!==6 || !previousRun;
  find('#inspectOrders').hidden = index!==4;
  find('#systems').setAttribute('aria-pressed',String(!model));
  choices.forEach((choice, position) => choice.setAttribute('aria-pressed',String(index === position)));
  const tabs = find('#choices');
  tabs.scrollLeft = model ? choices[index].offsetLeft - tabs.offsetLeft - 4 : 0;
  if (!model) return;
  find('#question').textContent = model.prompt;
  find('#method').textContent = model.method;
  find('#jump').textContent = 'Play chapter ' + two(model.chapter+1) + '  →';
  find('#jump').onclick = () => watch(chapters[model.chapter].start);
  const variables = find('#variables');
  variables.replaceChildren();
  model.controls.forEach(([title, min, max, initial, step], position) => {
    const labelElement = document.createElement('label');
    const current = document.createElement('output');
    const slider = document.createElement('input');
    Object.assign(slider, {type:'range', min, max, step:step || 1, value:values[index][position]});
    slider.setAttribute('aria-label',title);
    current.value = slider.value;
    slider.oninput = () => {
      current.value = slider.value;
      values[index][position] = slider.valueAsNumber;
      forecastGuess=undefined;
      tried.add(index);
      calculate();
    };
    labelElement.append(title, current, slider);
    variables.append(labelElement);
  });
  calculate();
}

let network = new SupplyNetwork();
const log = [];
let interval;
const map = find('#map');
const orders = find('#orders');
const visibility = find('#visible');
const stations = [
  ['grid','Power'], ['wire','Coils'], ['shell','Shells'],
  ['shop','Shop'], ['dock','Freight'], ['assembly','Assembly']
].map(([id, name], index) => {
  const item = button(name, () => {
    if (network.offline.has(id)) network.offline.delete(id);
    else network.offline.add(id);
    displayNetwork();
  },map);
  item.style.left = (16 + index % 3 * 34) + '%';
  item.style.top = (index < 3 ? 28 : 73) + '%';
  const reading = document.createElement('span');
  item.append(reading);
  return {item, id, reading, name};
});

function displayNetwork() {
  for (const {item, id, reading} of stations) {
    const stopped = network.offline.has(id);
    item.setAttribute('aria-pressed',String(stopped));
    const amount = id === 'grid' ? (network.flow.grid || 0) + ' used' : network.stock[id] + ' units';
    reading.textContent = stopped ? 'OFFLINE' : amount;
  }
  for (const [number, path] of map.querySelectorAll('path').entries()) {
    path.classList.toggle('active',!!network.flow[path.dataset.link]);
    path.classList.toggle('power',number < 3);
  }
  find('#day').textContent = 'Day ' + network.day;
  find('#report').textContent = report(network) + ' Forecast ' + network.forecast.toFixed(1) + '/day.';
  find('#ordersValue').value = orders.value;
  find('#visibleValue').value = visibility.value + '%';
  find('#compare').disabled = !log.length;
  find('#journal').hidden = !log.length;
  find('#comparison').textContent = '';
}
function report(state) {
  const first = state.firstMiss ? ' First shortage: day ' + state.firstMiss + '.' : ' No shortage.';
  const recovered = state.recovered ? ' First full day after shortage: ' + state.recovered + '.' : '';
  return state.sales + ' sold · ' + state.missed + ' missed.' + first + recovered;
}
function advance() {
  const demand=orders.valueAsNumber, recorded=visibility.valueAsNumber;
  const offline=stations.filter(station=>network.offline.has(station.id));
  const previous=log.at(-1);
  const state=offline.map(station=>station.name).join(' + ') || 'None';
  network.advance(demand,recorded);
  if (!previous || demand!==previous.demand || recorded!==previous.recorded || state!==previous.state) {
    const entry=document.createElement('li');
    entry.textContent='Day '+network.day+' · Demand '+demand+' · '+recorded+'% recorded · Offline: '+state;
    find('#history').append(entry);
  }
  log.push({demand,recorded,state,offline:offline.map(station=>station.id),
    sold:network.sold,forecast:network.forecast,inventory:Object.values(network.stock)});
  displayNetwork();
}
find('#saveNetwork').onclick=()=>{
  stopNetwork();
  const fields=['Day','Demand','Misses recorded %','Offline','Sold','Missed','Next forecast','Coils','Shells','Assembly','Freight','Shop'];
  const rows=log.map(({demand,recorded,state,sold,forecast,inventory},i)=>
    [i+1,demand,recorded,state,sold,demand-sold,forecast,...inventory]);
  saveCSV('Supply network',[fields,...rows]);
};
find('#compare').onclick = () => {
  stopNetwork();
  const comparison=find('#comparison');
  comparison.replaceChildren();
  for (const rate of [0,100]) {
    const alternate = new SupplyNetwork();
    for (const {demand, offline} of log) {
      alternate.offline = new Set(offline);
      alternate.advance(demand,rate);
    }
    const row=document.createElement('span');
    const change=alternate.sales-network.sales;
    row.textContent=rate+'% recorded · '+report(alternate)+' Sales vs your run '+(change>0?'+':'')+change+'.';
    comparison.append(row);
  }
};
function stopNetwork() {
  clearInterval(interval);
  interval = null;
  find('#run').textContent = 'Run network';
  map.classList.remove('moving');
}
find('#run').onclick = () => {
  if (interval) return stopNetwork();
  find('#run').textContent = 'Pause';
  map.classList.add('moving');
  advance();
  interval = setInterval(advance,850);
};
find('#step').onclick = () => {
  stopNetwork();
  advance();
};
find('#clear').onclick = () => {
  stopNetwork();
  network = new SupplyNetwork();
  log.length = 0;
  find('#history').textContent = '';
  find('#journal').open = false;
  orders.value = 10;
  visibility.value = 100;
  displayNetwork();
};
find('#systems').onclick = () => selectLab(-1);
orders.oninput = visibility.oninput = displayNetwork;
displayNetwork();

function feedbackNote([initial, recorded, learning, start]) {
  if (!learning) return 'Learning is frozen. The forecast stays at '+initial+' even when the queue is counted.';
  if (!recorded) return 'The till only measures sales. Once the shelf sells out, changing the learning rate cannot reveal how many people went away. Set recording above zero to use the start day.';
  const firstMiss=data.rows.find(([day,,demand,sold])=>day>=start && demand>sold);
  if (!firstMiss) return 'No missed customers to learn from during the recording period. Recording changes nothing in this run.';
  const [day,,demand,sales]=firstMiss;
  if (day===40) return 'The first recorded misses occur on day 40. The first forecast they can change is outside this experiment.';
  const without=models[6].run(initial,0,learning).rows[day][1];
  const effect='Day '+day+' is the first recorded shortage. The shop sells '+sales+' of '+demand+' wanted. On day '+(day+1)+' the forecast is '+data.rows[day][1].toFixed(2)+' instead of '+without.toFixed(2)+' with sales alone.';
  const sold=data.rows.at(-1)[3];
  const target=sold+(22-sold)*recorded/100;
  if (sold<22 && (target<sold+.5 || (target===sold+.5 && learning<100))) {
    const reason=target===sold+.5 ? 'The forecast approaches it from below without reaching it.' : 'Even at that target the shop will still order '+sold+'.';
    return effect+' Rounding trap. Selling '+sold+' with '+recorded+'% of misses recorded gives a target of '+target.toFixed(1)+'. '+reason+' Try recording more misses.';
  }
  return effect+' Even perfect records arrive after the shop closes.';
}

function calculate() {
  data = models[labIndex].run(...values[labIndex]);
  find('#result').textContent = data.result;
  const changed = values[labIndex].some((value, index) => value !== models[labIndex].controls[index][3]);
  find('#baseline').hidden = !changed;
  find('#baseline').textContent = 'Default: ' + experiments[labIndex].result;
  find('#pinned').hidden = !pinned.has(labIndex);
  find('#pinned').textContent = pinned.get(labIndex)?.summary || '';
  find('#pin').textContent = pinned.has(labIndex) ? 'Unpin' : 'Pin run';
  find('#insight').hidden = !tried.has(labIndex);
  find('#insight').textContent = [
    'At 100 °C, heat loss would be ' + values[0][2]*80 + ' W. The heater must beat that to boil.',
    !values[1][0] ? 'Zero extra demand leaves the grid balanced at 50 Hz. With no power gap, inertia and lag have no effect.' :
      'Lag changes the response after the drop begins. '+(labIndex===1 && data.minimum<49.8?'This model dips below the 49.8 Hz lower guide for routine operation in Great Britain.':'Try changing the inertia and inspect the first second of the fall.'),
    'Wear changes which holes pass, not which parts fit. A test can fail long before an assembly jams.',
    'An unanswered purchase can already be on the factory books. Reusing its ID prevents another booking.',
    'An order is a promise to deliver later. Ignoring that promise can make yesterday’s shortfall look new.',
    'σ measures the spread of forecast errors. Independent mistakes can cancel; identical ones cannot.',
    labIndex===6 ? feedbackNote(values[6]) : ''
  ][labIndex];
  // The time window for a kettle depends on its power and heat loss.
  // Evaluate the exact solution again at the time the viewer selected.
  const rows=data.rows;
  const x=inspections.get(labIndex) ?? (labIndex===4 ? 7 : rows.at(-1)[0]);
  let point=rows.findIndex(row=>row[0]>=x);
  if (point<0) point=rows.length-1;
  else if (data.at && rows[point][0]!==x) rows.splice(point,0,data.at(x));
  probe.max = rows.length - 1;
  probe.value = point;
  inspect();
}

function formatSample(row, column, source) {
  const value=row[column];
  if(labIndex===1 && column===1 && Math.abs(value-49.8)<.0005) return Number(value.toFixed(5));
  if (column===1 && labIndex===0 && !Number.isFinite(source.boil) && value>=99.9995) return '<100';
  const rounded=Number(value.toFixed(3));
  if (column===1 && labIndex===6 && rounded===row[3]+.5 && row[3]<row[2]) return '<'+rounded;
  return rounded;
}

// Read directly from the chosen run so the worked example follows the probe.
function explainSample(index, rows) {
  const [x, primary, other, last]=rows[index];
  if (labIndex===1) {
    const [load,inertia]=values[1];
    if (!load) return 'No new load. Generation still matches demand at 50 Hz.';
    return 'Illustrative grid without protection. At 2 s, '+load+' MW of extra demand gives an initial slope of '+
      (-50*load/2000/inertia).toFixed(4)+' Hz/s. This primary response alone leaves a steady shortfall in frequency.';
  }
  if (labIndex===2) {
    const [gap,tolerance,drift]=values[2];
    return 'The worst gap is a theoretical limit. Start at '+gap+' µm, subtract drift of '+drift+' µm and allow '+tolerance+' µm on each part. The graph counts simulated pairs.';
  }
  if (labIndex===4) {
    const [delay,correction,visibility]=values[4];
    const road=samples(delay-1,k=>rows[index-delay+1+k]?.[1] ?? 10);
    const inbound=road.reduce((a,b)=>a+b,0);
    const counted=(inbound-10*road.length)*visibility/100;
    const gap=30-last-counted;
    const raw=Number((10+correction*gap/100).toFixed(4));
    return 'Target 30 · net stock '+last+' · '+inbound+' still travelling before today’s order. '+
      'Counted change from normal in transit '+Number(counted.toFixed(2))+'. Order 10 + '+correction+'% × ('+
      Number(gap.toFixed(2))+') → '+primary+' units, due day '+(x+delay)+'. '+
      (raw<0?'Minimum zero. max(0, round('+raw+')) = 0.':raw===primary?'':'Round '+raw+' to the nearest whole kettle.');
  }
  if (labIndex===5) {
    return 'With '+values[5][2]+' spares for '+x+' shops, stock runs out before the last customer on '+data.shortages[index]+
      ' of 1,000 mornings. Independent errors give a spread of √'+x+' × '+values[5][1]+' = '+last.toFixed(2)+
      '. With your shared signal, theory gives '+other.toFixed(2)+' and 1,000 simulated mornings give '+primary.toFixed(2)+'.';
  }
  if (labIndex===6) {
    const [initial,share,learning,start]=values[6];
    const salesOnly=models[6].run(initial,0,learning).rows[index];
    if (x===12 && forecastGuess!==undefined) {
      return (forecastGuess===last?'Exactly right. ':'You chose '+forecastGuess+'. ')+
        'Day 11 revealed 16 lost sales. 6 + 40% × 16 = '+formatSample(rows[index],1,data)+'. On day 12, '+last+' arrive instead of '+salesOnly[3]+'.';
    }
    const missed=other-last;
    const target=last+missed*(x>=start ? share/100 : 0);
    const next=rows[index+1];
    return 'Day '+x+' · '+missed+' turned away. Sales alone would have served '+salesOnly[3]+'. '+
      (next?'The shop learns '+learning+'% of the gap to '+Number(target.toFixed(2))+'. Day '+(x+1)+
        ' forecast '+formatSample(next,1,data)+' → '+next[3]+' served.':'This is the last day of the run.');
  }
  return '';
}

function inspect() {
  const model = models[labIndex];
  const point = probe.valueAsNumber;
  const drawing = chart.getContext('2d');
  const width = chart.clientWidth, height = chart.clientHeight;
  if (!width || !height) return;
  chart.width = width * devicePixelRatio;
  chart.height = height * devicePixelRatio;
  drawing.scale(devicePixelRatio, devicePixelRatio);
  const rows = data.rows;
  find('#explanation').textContent=explainSample(point,rows);
  const pinnedRun=pinned.get(labIndex);
  const reference = pinnedRun?.rows;
  const all = rows.flatMap(row => row.slice(1));
  if (reference) all.push(...reference.flatMap(row=>row.slice(1)));
  const low = Math.min(...all), range = Math.max(...all) - low || 1;
  const end = Math.max(rows.at(-1)[0], reference?.at(-1)[0] || 0);
  const horizontal = row => 61 + (width-85) * (row[0]-rows[0][0]) / (end-rows[0][0]);
  const vertical = value => height - 34 - (height-54) * (value-low) / range;
  drawing.textAlign = 'right';
  for (let tick = 0; tick <= 4; tick++) {
    const value = low + range*tick/4;
    drawing.fillStyle = '#ffffff30';
    drawing.fillRect(61,vertical(value),width-85,1);
    label(drawing, Number(value.toFixed(range < 1 ? 3 : 1)),54,vertical(value)+4,13);
  }
  drawing.textAlign = 'center';
  const ticks = width < 420 ? 2 : 4;
  for (let tick = 0; tick <= ticks; tick++) {
    const x = model.axis==='seconds' ? rows[0][0]+(end-rows[0][0])*tick/ticks : rows[Math.round(tick*(rows.length-1)/ticks)][0];
    label(drawing,Number(x.toFixed(1)),horizontal([x]),height-10,13);
  }
  if (labIndex===6) {
    const x=horizontal(rows[10]);
    drawing.fillStyle='#ffbf7155';
    drawing.fillRect(x,17,1,height-51);
    label(drawing,'Day 11 ↑',x,13,12,palette[0]);
  }
  const difference=find('#difference');
  difference.hidden=!reference;
  if (reference) {
    drawing.strokeStyle='#d6adc7';
    drawing.lineWidth=3;
    drawing.setLineDash([4,5]);
    drawing.beginPath();
    for(const row of reference) drawing.lineTo(horizontal(row),vertical(row[1]));
    drawing.stroke();
    const sample=rows[point];
    const until=reference.at(-1)[0];
    if (sample[0]>until) {
      difference.textContent='┄ Pinned run ends at '+until+' '+model.axis+'. Move left to compare.';
    } else {
      const best=pinnedRun.at ? pinnedRun.at(sample[0]) : reference[point];
      difference.textContent='┄ Pinned '+model.series[0]+' curve · '+model.axis+' '+Number(sample[0].toFixed(3));
      if(data.shortages) difference.textContent+=' · short on '+pinnedRun.shortages[point]+' of 1,000 mornings';
      model.series.forEach((name,i)=>{
        const value=document.createElement('span');
        const delta=Number((sample[i+1]-best[i+1]).toFixed(labIndex===1 ? 5 : 3));
        value.textContent=name+' '+formatSample(best,i+1,pinnedRun)+' · change '+(delta>0?'+':'')+delta;
        difference.append(value);
      });
    }
  }
  drawing.fillStyle = '#ffffff80';
  drawing.fillRect(horizontal(rows[point]),10,1,height-43);
  for (let series = 1; series <= model.series.length; series++) {
    drawing.strokeStyle = palette[series-1];
    drawing.lineWidth = series === 1 ? 3 : 2;
    drawing.setLineDash([[],[8,6],[2,5]][series-1]);
    drawing.beginPath();
    for (const row of rows) drawing.lineTo(horizontal(row),vertical(row[series]));
    drawing.stroke();
    drawing.fillStyle = palette[series-1];
    drawing.beginPath();
    drawing.arc(horizontal(rows[point]),vertical(rows[point][series]),6-series,0,tau);
    drawing.fill();
  }
  const names = [model.axis, ...model.series];
  find('#sample').replaceChildren(...rows[point].map((value,index) => {
    const field = document.createElement('span');
    field.style.color = palette[index-1] || '#fff';
    const reading = formatSample(rows[point],index,data);
    field.textContent = ['', '━ ', '┄ ', '··· '][index] + names[index] + ' ' + reading;
    return field;
  }));
  probe.setAttribute('aria-valuetext',Array.from(find('#sample').children,s=>s.textContent).join(', '));
}
new ResizeObserver(() => { if (data && !find('#single').hidden) inspect(); }).observe(chart);
chart.onpointermove = chart.onpointerdown = event => {
  const end=Math.max(data.rows.at(-1)[0],pinned.get(labIndex)?.rows.at(-1)[0]||0);
  const first=data.rows[0][0];
  const x=first+clamp((event.offsetX-61)/(chart.clientWidth-85))*(end-first);
  probe.value=data.rows.reduce((nearest,row,i,rows)=>Math.abs(row[0]-x)<Math.abs(rows[nearest][0]-x)?i:nearest,0);
  probe.oninput();
};
probe.oninput = () => {
  inspections.set(labIndex,data.rows[probe.valueAsNumber][0]);
  inspect();
};
find('#tryEleven').onclick=()=>{
  find('#single').hidden=true;
  const prompt=find('#prediction');
  prompt.hidden=false;
  prompt.focus({preventScroll:true});
  prompt.scrollIntoView({block:'start'});
};
for(const choice of document.querySelectorAll('#prediction button')) {
  choice.onclick=()=>{
    if(!previousRun || values[6].some((v,k)=>v!==[6,100,40,11][k])) {
      previousRun={inputs:values[6],point:inspections.get(6),tried:tried.has(6)};
    }
    values[6]=[6,100,40,11];
    tried.add(6);
    selectLab(6);
    if(choice.value) forecastGuess=Number(choice.value);
    find(choice.value?'#dayAfter':'#dayEleven').click();
  };
}
find('#restoreRun').onclick=()=>{
  values[6]=previousRun.inputs;
  inspections.set(6,previousRun.point);
  if(!previousRun.tried) tried.delete(6);
  previousRun=undefined;
  selectLab(6);
  find('#tryEleven').focus();
};
for (const [selector,day] of [['#dayEleven',11],['#dayAfter',12],['#firstRise',7],['#firstArrival',12]]) {
  find(selector).onclick=()=>{
    probe.value=day-1;
    probe.oninput();
    probe.focus({preventScroll:true});
    const compact=matchMedia('(orientation: landscape) and (max-height: 500px)').matches;
    (compact ? probe : chart).scrollIntoView({block:'start'});
  };
}
find('#pin').onclick = () => {
  if (pinned.has(labIndex)) pinned.delete(labIndex);
  else {
    const settings = models[labIndex].controls.map(([title],index)=>title+': '+values[labIndex][index]);
    inspections.set(labIndex,data.rows[probe.valueAsNumber][0]);
    pinned.set(labIndex,{summary:'Pinned: '+data.result+' ('+settings.join(' · ')+')', rows:data.rows, boil:data.boil, at:data.at, shortages:data.shortages});
  }
  calculate();
};
find('#reset').onclick = () => {
  tried.delete(labIndex);
  values[labIndex] = models[labIndex].controls.map(control => control[3]);
  inspections.delete(labIndex);
  selectLab(labIndex);
};
find('#download').onclick = () => {
  const model = models[labIndex];
  const fields = [model.axis,...model.series,...model.controls.map(control=>control[0])];
  if (data.inventory) fields.push('Stock after rounding','Exact forecast');
  if (data.shortages) fields.push('Shortage mornings per 1000');
  saveCSV(model.title,[fields,...data.rows.map((row,i)=>[...row,...values[labIndex],...(data.inventory?.[i] || (data.shortages?[data.shortages[i]]:[]))])]);
};
function saveCSV(name, rows) {
  const blob = new Blob([rows.map(row => row.join(',')).join('\n')], {type:'text/csv'});
  const link = document.createElement('a');
  link.href = URL.createObjectURL(blob);
  link.download = name + '.csv';
  link.click();
  setTimeout(() => URL.revokeObjectURL(link.href),1000);
}

document.addEventListener('keydown',event => {
  if (panel.open || player.hidden || event.metaKey || event.ctrlKey || event.altKey) return;
  if (event.target.matches('input') && event.key.startsWith('Arrow')) return;
  if (event.target.matches('button') && event.key === ' ') return;
  const action = {
    ' ':toggle, k:toggle, ArrowLeft:() => seekTo(score.currentTime-10), ArrowRight:() => seekTo(score.currentTime+10),
    c:find('#cc').onclick, m:find('#volume').onclick, Escape:leave,
    l:() => openPanel('labs'), s:() => openPanel('sources'), h:() => openPanel('chapters'),
    '?':() => openPanel('shortcuts'), f:document.fullscreenEnabled ? fullscreen : null
  }[event.key.length===1 ? event.key.toLowerCase() : event.key];
  if (action) {
    event.preventDefault();
    action();
    wake();
  }
});

const sources = [
  ['01–02 · A bill in joules', 'We choose 4.184 kJ/kg/K as a constant approximation. OpenStax gives 4.186 at 15 °C; the real value varies with temperature. Heating half a kilogram through 80 K in our model takes 167.36 kJ, or 83.68 seconds at 2 kW without loss. The experiment adds a temperature-dependent leak. The heater switches off at the onset of boiling; making steam would require more energy.',
    ['OpenStax · Heat capacity','https://openstax.org/books/college-physics-2e/pages/14-2-temperature-change-and-heat-capacity']],
  ['03–04 · Borrowed motion','A million kettles at 2 kW add 2 GW. Our hypothetical stress test dips to 49.437 Hz. Britain’s system operator uses 49.8–50.2 Hz as its routine guide. Statutory steady-state limits are 49.5–50.5 Hz and separate rules apply to disturbances. The trace illustrates primary response in a simplified grid. It does not reconstruct an actual event.',
    ['NESO · Operating ranges','https://www.neso.energy/news/management-frequency-during-extreme-weather-week-commencing-22-june'],
    ['National Grid · Rate of change of frequency, p. 77','https://www.neso.energy/document/63476/download#page=79'],
    ['NESO · Frequency','https://www.neso.energy/energy-101/electricity-explained/how-do-we-balance-grid/what-frequency'],
    ['NESO · Inertia','https://www.neso.energy/energy-101/electricity-explained/how-do-we-balance-grid/what-inertia']],
  ['04 · Rebuild the stress test','Assume a single rotating system with 160 GW·s of kinetic energy at 50 Hz. Kinetic energy varies as speed squared, so near 50 Hz the energy change per hertz is 2 × 160 / 50 = 6.4 GW·s/Hz. Dividing the initial −2 GW imbalance by 6.4 gives −0.3125 Hz/s. The response aims for 4 GW per hertz below 50 with a one-second time constant. These three parameters are illustrative choices. Under this rule an extra 2 GW requires a sustained half-hertz shortfall. The dashed alternative in the film replaces the final four seconds of primary response with a controlled surplus of about 0.8 GW. In this model, 0.8 × 4 / 6.4 restores half a hertz.'],
  ['05–08 · Matter and measurement','The manufacturing route is illustrative. Heating power scales as current squared at fixed resistance. The pin-and-hole example concerns diameter alone: real assemblies must also control shape, alignment and uncertainty.',
    ['USGS · Copper','https://www.usgs.gov/centers/national-minerals-information-center/copper-statistics-and-information/'],
    ['OpenStax · Electric power','https://openstax.org/books/physics/pages/19-4-electric-power'],
    ['OpenStax · Electron scattering','https://openstax.org/books/college-physics-ap-courses-2e/pages/20-3-resistance-and-resistivity'],
    ['NIST · Traceability','https://www.nist.gov/metrology/metrological-traceability']],
  ['09–10 · The second ocean','Fictional loan with no compounding: £100,000 × 0.06 × 30/365 = £493.15. Freight scenarios are possible explanations, not evidence about a particular price.',
    ['OpenStax · Supply and demand','https://openstax.org/books/principles-microeconomics-2e/pages/3-1-demand-supply-and-equilibrium-in-markets-for-goods-and-services']],
  ['11 · Two kinds of receipt','A reliable byte stream does not tell a buyer that an application committed an order. Recognising retries requires a durable record and a booking operation coordinated with that record.',
    ['IETF · TCP, RFC 9293','https://www.rfc-editor.org/rfc/rfc9293.html'],
    ['AWS · Request identity','https://docs.aws.amazon.com/ec2/latest/devguide/ec2-api-idempotency.html']],
  ['12–13 · The echo','The single-shop experiment isolates undercounting of goods in transit, one mechanism among several that can amplify orders upstream. The claims about distributed knowledge are the film’s argument.',
    ['MIT · The Beer Distribution Game','https://web.mit.edu/jsterman/www/SDG/beergame.html']],
  ['14–15 · AI and feedback','Standard deviation is the square root of the mean squared distance from the mean. For n shops the variance of their sum includes n individual variances and n(n−1) off-diagonal covariances. In the film, set shared variance to 0% then 100%, with σ = 10. Stockouts can hide demand even without AI. The models explore possibilities, not predictions of adoption or measured risks.',
    ['Penn State · Independent sums','https://online.stat.psu.edu/stat414/Lesson24'],
    ['Penn State · Linear combinations','https://online.stat.psu.edu/stat505/Lesson02'],
    ['NBER · Incomplete product availability','https://www.nber.org/papers/w14315'],
    ['Google Research · Feedback loops','https://research.google/pubs/machine-learning-the-high-interest-credit-card-of-technical-debt/']]
];
for (const [title, text, ...links] of sources) {
  const section = document.createElement('section');
  const paragraph = document.createElement('p');
  paragraph.textContent = text;
  section.append(title,paragraph);
  for (const [name, href] of links) {
    const anchor = document.createElement('a');
    Object.assign(anchor,{href, textContent:name, target:'_blank', rel:'noopener'});
    section.append(anchor);
  }
  find('#references').append(section);
}
