import { Flight, tracks, END } from './flight.mjs';
import { Music } from './music.mjs';
import { Scene } from './scene.mjs';
import { playFilm } from './film.mjs';
import { demoFlight } from './highlight.mjs';
import { Voyage, demoVoyage, SHIELD, REPAIR } from './voyage.mjs';
import { Skyway } from './flight-gl.mjs';
import { guide } from './director.mjs';

const $ = id => document.getElementById(id);
const main = document.querySelector('main');
const lanes = [...document.querySelectorAll('.lanes button')];
const scene = new Scene($('world'), $('ship'));
const music = new Music();
const panel = $('panel');
const number = n => String(n).padStart(6, '0');
const key = 'rift-runner.v1.';
const readScores = prefix => tracks.map((_, i) => {
  try { return Number(localStorage.getItem(prefix + i)) || 0; }
  catch { return 0; }
});

const classicScores = readScores(key);
// The new courses have different totals. Preserve the older records separately.
const flightKey = key + 'circuit.';
const flightScores = readScores(flightKey);
const cells = Array.from({ length: SHIELD }, () => $('shield').appendChild(document.createElement('i')));
const keys = new Set();
let track = 0, run, state = 'menu', sound = true, sky, free, records;

function chooseMode(enable) {
  free = enable;
  records = free ? flightScores : classicScores;
  $('space').hidden = !free;
  $('free').setAttribute('aria-pressed', free);
  $('classic').setAttribute('aria-pressed', !free);
  $('classicHelp').hidden = free;
  $('pilotHelp').hidden = !free;
  $('pilot').hidden = !free;
  $('armour').hidden = !free;
  document.querySelector('.lanes').hidden = free;
  scene.ctx.clearRect(0,0,scene.w,scene.h);
  changeTrack(0);
}

function setupFlight() {
  try {
    sky = new Skyway($('space'));
    $('modes').hidden = false;
    chooseMode(!scene.motion.matches);
  } catch {
    $('modes').hidden = true;
    chooseMode(false);
  }
}

function render(time, dt, events) {
  if (!free) {
    scene.draw(time,dt,run,events);
    return;
  }
  const scale = Math.min(devicePixelRatio, 1.5, 1800/Math.max(scene.w,scene.h));
  sky.draw(track,time,dt,run,Math.round(scene.w*scale),Math.round(scene.h*scale));
  if (run) guide(scene,sky,run);
}
let lastFrame = 0, cueBeat = -10;

function changeTrack(direction) {
  track = (track + tracks.length + direction) % tracks.length;
  const { name, level, bpm } = tracks[track];
  main.dataset.track = track;
  $('track').textContent = level + ' · ' + bpm + ' BPM';
  $('song').textContent = name;
  $('record').textContent = number(records[track]);
}

function showMenu() {
  panel.close();
  state = 'menu';
  run = null;
  music.stop();
  scene.reset();
  main.classList.remove('flying');
  $('menu').hidden = false;
  $('pause').hidden = $('hud').hidden = true;
  changeTrack(0);
}

function steer(lane) {
  run.steer(lane);
  lanes.forEach((button, i) => button.setAttribute('aria-pressed', i - 1 === run.lane));
}

function play(resume = false) {
  panel.close();
  if (!resume) {
    music.stop();
    scene.reset();
    run = free ? new Voyage(tracks[track]) : new Flight(tracks[track]);
    if (free) sky.reset();
    else steer(0);
    cueBeat = -10;
    $('feedback').textContent = '';
    $('feedback').className = '';
  }
  $('menu').hidden = true;
  $('pause').hidden = $('hud').hidden = false;
  main.classList.add('flying');
  keys.clear();
  $('now').textContent = run.track.name;
  document.activeElement.blur();
  music.setEnabled(sound);
  state = 'playing';
  lastFrame = performance.now();
}

function dialog(next, heading, subtitle, action) {
  state = next;
  $('heading').textContent = heading;
  $('eyebrow').textContent = subtitle;
  $('instructions').hidden = next !== 'help';
  $('summary').hidden = next !== 'result';
  $('restart').hidden = next !== 'paused';
  $('practice').hidden = next !== 'crash';
  $('watch').hidden = next === 'paused' || next === 'crash';
  $('watch').textContent = next === 'help' ? 'Watch demo' : 'Watch highlights';
  $('nextWorld').hidden = next !== 'result';
  $('nextWorld').textContent = 'Next · ' + tracks[(track+1)%tracks.length].name;
  $('go').textContent = action;
  panel.showModal();
}

function pause() {
  if (state !== 'playing') return;
  if (free) run.release();
  music.stop();
  dialog('paused', 'Run paused', run.track.name, 'Resume');
}

function finish() {
  const best = !run.practice && run.score > records[track];
  if (best) {
    records[track] = run.score;
    try { localStorage.setItem((free ? flightKey : key) + track, run.score); }
    catch { /* Keep this session’s best when storage is unavailable. */ }
  }
  $('total').textContent = number(run.score);
  $('breakdown').textContent = run.hits + ' / ' + run.gates.length + ' gates · ' + run.longest + ' best streak';
  if (free) $('breakdown').textContent += ' · ' + run.pulses + (run.pulses === 1 ? ' pulse' : ' pulses')
    + ' · ' + run.jackpots + (run.jackpots === 1 ? ' pink hoop' : ' pink hoops');
  const headline = run.practice ? 'Practice complete' : run.hits === run.gates.length ? 'Perfect run' : 'Run complete';
  dialog('result', headline, best ? 'New best · ' + run.track.name : run.track.name, 'Fly again');
}

function fly(dt) {
  const held = (a,b) => Number(keys.has(a) || keys.has(b));
  const x = held('d','arrowright') - held('a','arrowleft');
  const y = held('w','arrowup') - held('s','arrowdown');
  if (x || y) run.aim(run.targetX + x*13*dt,run.targetY + y*13*dt);
}

function instruments() {
  $('armour').classList.toggle('low', !run.practice && run.shield <= 2);
  $('shield').hidden = run.practice;
  cells.forEach((cell,i) => cell.classList.toggle('empty', i >= run.shield));
  $('repair').textContent = run.practice ? 'Practice' : run.shield < SHIELD
    ? 'Repair ' + run.charge + '/' + REPAIR : 'Shield';
  const gate = run.gates[run.cursor];
  $('pulse').classList.toggle('ready',Boolean(run.pulseGate() || run.sustaining));
  $('pulse').classList.toggle('pink',Boolean(gate && run.atFork(gate)));
  let hint = '';
  if (run.sustaining) hint = 'Keep holding · Follow the green line';
  else if (gate?.link) hint = 'Hold Pulse on the beat · Ride the green line';
  else if (gate?.fork) hint = 'Take gold or pulse through pink for 4×';
  else if (run.beat < 5) hint = matchMedia('(pointer: coarse)').matches
    ? 'Drag to steer · Tap Pulse on the beat' : 'Mouse or WASD to steer · Space to pulse';
  else if (run.shield < SHIELD && !run.practice && run.pulses < REPAIR) hint = 'Pulse on the beat to repair your shield';
  $('hint').textContent = hint;
}

function report(event) {
  const feedback = $('feedback');
  feedback.className = '';
  if (!event.points) {
    feedback.className = 'miss';
    feedback.textContent = event.needsPulse ? 'Pink needs a pulse' : run.practice || !free ? 'Miss' : 'Shield −1';
    if (free && !run.practice && !scene.motion.matches) $('hud').classList.add('damage');
  } else {
    if (event.jackpot) {
      music.jackpot();
      feedback.className = 'pink';
    }
    if (event.repaired) {
      music.restore();
      feedback.className = 'fixed';
    }
    const label = event.repaired ? 'Shield +1' : event.jackpot ? 'Pink 4×'
      : event.sustained ? 'Hold' : event.pulse ? 'Pulse' : '';
    feedback.textContent = (label ? label + ' ' : '') + '+' + event.points;
  }
  cueBeat = run.beat;
}

function pulse(source) {
  if (state !== 'playing' || !free) return;
  const gate = run.pulseGate();
  const success = run.pulse(source);
  music.pulse(success);
  if (success && gate.points) report(gate);
}

function frame(now) {
  const dt = Math.max(0, (now - lastFrame) / 1000);
  lastFrame = now;
  if ($('cinema').open) {
    requestAnimationFrame(frame);
    return;
  }
  if (state === 'playing') {
    if (free) fly(dt);
    const beat = Math.min(END, run.beat + dt * run.track.bpm / 60);
    const events = run.advance(beat);
    music.update(beat, track);
    const feedback = $('feedback');
    if (beat < 0) {
      feedback.classList.remove('miss');
      feedback.textContent = Math.ceil(-beat);
    }
    for (const event of events) {
      if (event.points) music.cue(event.lane, event.streak, event.sustained);
      else if (!run.failed) music.miss();
      report(event);
    }
    feedback.style.opacity = beat < 0 ? 1 : Math.max(0, 2 - (beat - cueBeat) * 2.4);
    const seconds = Math.ceil((END - Math.max(0, beat)) * 60 / run.track.bpm);
    $('time').textContent = Math.floor(seconds / 60) + ':' + String(seconds % 60).padStart(2, '0');
    $('progress').style.transform = 'scaleX(' + Math.max(0, beat / END) + ')';
    $('score').textContent = number(run.score);
    $('combo').textContent = run.streak + ' streak · ' + run.multiplier + '×';
    if (free) instruments();
    render(now/1000,dt,events);
    if (run.failed) {
      music.crash();
      const progress = Math.floor(beat / END * 100);
      dialog('crash', 'Shield down', run.track.name + ' · ' + progress + '% · ' + run.score + ' pts', 'Retry');
    } else if (beat === END) finish();
  } else if (state === 'menu') {
    render(now/1000,dt);
  }
  requestAnimationFrame(frame);
}

$('free').onclick = () => chooseMode(true);
$('classic').onclick = () => chooseMode(false);
$('nextWorld').onclick = () => { changeTrack(1); play(); };
$('hud').onanimationend = () => $('hud').classList.remove('damage');
$('pulse').onpointerdown = event => {
  if (event.button === 0) {
    $('pulse').setPointerCapture(event.pointerId);
    event.preventDefault();
    pulse(event.pointerId);
  }
};
$('pulse').onclick = event => {
  if (!event.detail && state === 'playing') {
    pulse();
    run.release();
  }
};
$('previous').onclick = () => changeTrack(-1);
$('forward').onclick = () => changeTrack(1);
$('start').onclick = () => play();
$('help').onclick = () => dialog('help', 'How to play', 'Rift Runner', 'Start run');
$('pause').onclick = pause;
$('go').onclick = () => play(state === 'paused');
$('practice').onclick = () => {
  music.stop();
  run.practise();
  play(true);
};
$('demo').onclick = $('watch').onclick = () => {
  const flight = run || (free ? demoVoyage : demoFlight)(tracks[track]);
  playFilm(flight,track,music,sound,!run,free ? sky : null);
};
$('restart').onclick = () => play();
$('home').onclick = showMenu;
panel.oncancel = event => {
  event.preventDefault();
  if (state === 'paused') play(true);
  else showMenu();
};

// Keep Space on the beat after a mouse click, but preserve keyboard focus.
document.querySelector('nav').addEventListener('click', event => {
  if (event.detail && state === 'playing') event.target.closest('button')?.blur();
});
$('sound').onclick = () => {
  sound = !sound;
  music.setEnabled(sound);
  $('sound').setAttribute('aria-pressed', sound);
  $('sound').querySelector('use').setAttribute('href', sound ? '#speaker' : '#muted');
  $('sound').querySelector('span').textContent = sound ? 'Sound on' : 'Sound off';
};
$('full').hidden = !document.fullscreenEnabled;
$('full').onclick = async () => {
  try {
    if (document.fullscreenElement) await document.exitFullscreen();
    else await document.documentElement.requestFullscreen();
  } catch { $('full').hidden = true; }
};
document.addEventListener('fullscreenchange', () => {
  const active = document.fullscreenElement;
  const label = active ? 'Exit fullscreen' : 'Enter fullscreen';
  $('full').title = label;
  $('full').setAttribute('aria-label', label);
  $('full').querySelector('use').setAttribute('href', active ? '#shrink' : '#expand');
});

window.addEventListener('keydown', event => {
  if ($('cinema').open || event.altKey || event.ctrlKey || event.metaKey || event.repeat || panel.open) return;
  const key = event.key.toLowerCase();
  const step = ['arrowleft', 'a'].includes(key) ? -1 : ['arrowright', 'd'].includes(key) ? 1 : 0;
  if (state === 'playing') {
    if (free && (step || ['w','s','arrowup','arrowdown'].includes(key))) keys.add(key);
    else if (free && key === ' ' && event.target.tagName !== 'BUTTON') pulse();
    else if (!free && step) steer(run.lane + step);
    else if (!free && ['1', '2', '3'].includes(key)) steer(Number(key) - 2);
    else if (key === 'escape' || key === 'p') pause();
    else return;
  } else if (step) changeTrack(step);
  else if ([' ', 'enter'].includes(key) && event.target.tagName !== 'BUTTON') play();
  else return;
  event.preventDefault();
});

window.addEventListener('keyup', event => {
  keys.delete(event.key.toLowerCase());
  if (event.key === ' ' && free) run?.release('space');
});

function steerAt(event) {
  if (state !== 'playing') return;
  if (free) {
    if (sky.centre) run.aim(...sky.aim(event.clientX/scene.w,event.clientY/scene.h));
    return;
  }
  const area = document.querySelector('.lanes').getBoundingClientRect();
  const span = event.clientY >= area.top ? area.width / 3 : scene.unit;
  steer(Math.round((event.clientX - scene.w / 2) / span));
}
$('hud').onpointerdown = event => {
  if (event.target.closest('button')) return;
  if (event.isPrimary && event.button === 0) {
    $('hud').setPointerCapture(event.pointerId);
    steerAt(event);
    if (free && event.pointerType === 'mouse') pulse(event.pointerId);
  }
};
$('hud').onlostpointercapture = event => {
  if (free) run?.release(event.pointerId);
};
$('hud').onpointermove = event => {
  if (free && event.target.closest('button')) return;
  if ((free && event.pointerType === 'mouse') || $('hud').hasPointerCapture(event.pointerId)) steerAt(event);
};
lanes.forEach((button, index) => {
  button.onclick = () => steer(index - 1);
});
window.addEventListener('blur', pause);
document.addEventListener('visibilitychange', () => {
  if (document.hidden) {
    pause();
    if ($('cinema').open) $('cinema').close();
  }
});
window.addEventListener('resize', () => {
  scene.resize();
  if (!$('cinema').open) render(lastFrame/1000,0);
});

$('space').addEventListener('webglcontextlost', event => {
  event.preventDefault();
  if ($('cinema').open) $('cinema').close();
  if (free) pause();
});
$('space').addEventListener('webglcontextrestored', () => {
  const resume3D = free;
  const wasPlaying = Boolean(run);
  setupFlight();
  chooseMode(resume3D && !$('modes').hidden);
  if (wasPlaying && free !== resume3D) showMenu();
});
setupFlight();
showMenu();
requestAnimationFrame(frame);
