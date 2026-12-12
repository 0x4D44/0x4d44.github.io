import { Flight, tracks, END } from './flight.mjs';
import { Music } from './music.mjs';
import { Scene } from './scene.mjs';
import { playFilm } from './film.mjs';
import { demoFlight } from './highlight.mjs';

const $ = id => document.getElementById(id);
const main = document.querySelector('main');
const lanes = [...document.querySelectorAll('.lanes button')];
const scene = new Scene($('world'), $('ship'));
const music = new Music();
const panel = $('panel');
const number = n => String(n).padStart(6, '0');
const key = 'rift-runner.v1.';
const records = tracks.map((_, i) => {
  try { return Number(localStorage.getItem(key + i)) || 0; }
  catch { return 0; }
});

let track = 0, run, state = 'menu', sound = true;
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
    run = new Flight(tracks[track]);
    steer(0);
    cueBeat = -10;
    $('feedback').textContent = '';
  }
  $('menu').hidden = true;
  $('pause').hidden = $('hud').hidden = false;
  main.classList.add('flying');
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
  $('watch').hidden = next === 'paused';
  $('watch').textContent = next === 'help' ? 'Watch demo' : 'Watch highlights';
  $('go').textContent = action;
  panel.showModal();
}

function pause() {
  if (state !== 'playing') return;
  music.stop();
  dialog('paused', 'Run paused', run.track.name, 'Resume');
}

function finish() {
  const best = run.score > records[track];
  if (best) {
    records[track] = run.score;
    try { localStorage.setItem(key + track, run.score); }
    catch { /* Keep this session’s best when storage is unavailable. */ }
  }
  $('total').textContent = number(run.score);
  $('breakdown').textContent = run.hits + ' / ' + run.gates.length + ' gates · ' + run.longest + ' best streak';
  const headline = run.hits === run.gates.length ? 'Perfect run' : 'Run complete';
  dialog('result', headline, best ? 'New best · ' + run.track.name : run.track.name, 'Fly again');
}

function frame(now) {
  const dt = Math.max(0, (now - lastFrame) / 1000);
  lastFrame = now;
  if (state === 'playing') {
    const beat = Math.min(END, run.beat + dt * run.track.bpm / 60);
    const events = run.advance(beat);
    music.update(beat, track);
    const feedback = $('feedback');
    if (beat < 0) {
      feedback.classList.remove('miss');
      feedback.textContent = Math.ceil(-beat);
    }
    for (const event of events) {
      if (event.points) music.cue(event.lane, event.streak);
      else music.miss();
      feedback.textContent = event.points ? '+' + event.points : 'Miss';
      feedback.classList.toggle('miss', !event.points);
      cueBeat = beat;
    }
    feedback.style.opacity = beat < 0 ? 1 : Math.max(0, 2 - (beat - cueBeat) * 2.4);
    const seconds = Math.ceil((END - Math.max(0, beat)) * 60 / run.track.bpm);
    $('time').textContent = Math.floor(seconds / 60) + ':' + String(seconds % 60).padStart(2, '0');
    $('progress').style.transform = 'scaleX(' + Math.max(0, beat / END) + ')';
    $('score').textContent = number(run.score);
    $('combo').textContent = run.streak + ' streak · ' + run.multiplier + '×';
    scene.draw(now / 1000, dt, run, events);
    if (beat === END) finish();
  } else if (state === 'menu') {
    scene.draw(now / 1000, dt, null);
  }
  requestAnimationFrame(frame);
}

$('previous').onclick = () => changeTrack(-1);
$('forward').onclick = () => changeTrack(1);
$('start').onclick = () => play();
$('help').onclick = () => dialog('help', 'How to play', 'Rift Runner', 'Start run');
$('pause').onclick = pause;
$('go').onclick = () => play(state === 'paused');
$('watch').onclick = () => playFilm(run || demoFlight(tracks[track]), track, music, sound, !run);
$('restart').onclick = () => play();
$('home').onclick = showMenu;
panel.oncancel = event => {
  event.preventDefault();
  if (state === 'paused') play(true);
  else showMenu();
};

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
  if (event.altKey || event.ctrlKey || event.metaKey || event.repeat || panel.open) return;
  const key = event.key.toLowerCase();
  const step = ['arrowleft', 'a'].includes(key) ? -1 : ['arrowright', 'd'].includes(key) ? 1 : 0;
  if (state === 'playing') {
    if (step) steer(run.lane + step);
    else if (['1', '2', '3'].includes(key)) steer(Number(key) - 2);
    else if (key === 'escape' || key === 'p') pause();
    else return;
  } else if (step) changeTrack(step);
  else if ([' ', 'enter'].includes(key) && event.target.tagName !== 'BUTTON') play();
  else return;
  event.preventDefault();
});

function steerAt(event) {
  const area = document.querySelector('.lanes').getBoundingClientRect();
  const span = event.clientY >= area.top ? area.width / 3 : scene.unit;
  steer(Math.round((event.clientX - scene.w / 2) / span));
}
$('hud').onpointerdown = event => {
  if (event.isPrimary && event.button === 0) {
    $('hud').setPointerCapture(event.pointerId);
    steerAt(event);
  }
};
$('hud').onpointermove = event => {
  if ($('hud').hasPointerCapture(event.pointerId)) steerAt(event);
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
  scene.draw(lastFrame / 1000, 0, run);
});

showMenu();
requestAnimationFrame(frame);
