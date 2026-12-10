let ac = null, out = null, noiseBuf = null;
let engO = null, engO2 = null, engF = null, engG = null, drG = null, musicG = null;
let musicTimer = 0, nextT = 0, step = 0;
const CHORDS = [[60, 64, 67], [59, 62, 67], [57, 60, 64], [53, 57, 60]];
const BASS = [36, 35, 33, 29];
const mtof = m => 440 * Math.pow(2, (m - 69) / 12);

export function initAudio() {
  if (ac) {
    if (ac.state === 'suspended') ac.resume();
    return;
  }
  const AC = window.AudioContext || window.webkitAudioContext;
  if (!AC) return;
  ac = new AC();
  out = ac.createGain();
  out.gain.value = 0.6;
  out.connect(ac.destination);
  musicG = ac.createGain();
  musicG.gain.value = 0;
  musicG.connect(out);
  noiseBuf = ac.createBuffer(1, ac.sampleRate * 2, ac.sampleRate);
  const data = noiseBuf.getChannelData(0);
  for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;

  engF = ac.createBiquadFilter();
  engF.type = 'lowpass';
  engF.frequency.value = 600;
  engF.Q.value = 1.5;
  engG = ac.createGain();
  engG.gain.value = 0;
  engF.connect(engG);
  engG.connect(out);
  engO = ac.createOscillator();
  engO.type = 'sawtooth';
  engO.frequency.value = 70;
  engO2 = ac.createOscillator();
  engO2.type = 'square';
  engO2.frequency.value = 71;
  const eg2 = ac.createGain();
  eg2.gain.value = 0.4;
  engO.connect(engF);
  engO2.connect(eg2);
  eg2.connect(engF);
  engO.start();
  engO2.start();

  const drF = ac.createBiquadFilter();
  drF.type = 'bandpass';
  drF.frequency.value = 1600;
  drF.Q.value = 1.2;
  drG = ac.createGain();
  drG.gain.value = 0;
  drF.connect(drG);
  drG.connect(out);
  const src = ac.createBufferSource();
  src.buffer = noiseBuf;
  src.loop = true;
  src.connect(drF);
  src.start();
}

export function setEngine(speed, throttle, boost) {
  if (!ac) return;
  const t = ac.currentTime, f = 60 + Math.max(0, speed) * 4.2;
  engO.frequency.setTargetAtTime(f, t, 0.05);
  engO2.frequency.setTargetAtTime(f * 1.01, t, 0.05);
  engF.frequency.setTargetAtTime(400 + Math.max(0, speed) * 30 + (boost ? 700 : 0), t, 0.1);
  engG.gain.setTargetAtTime(0.05 + throttle * 0.03 + Math.max(0, speed) * 0.0008, t, 0.1);
}

export function setDrift(amount) {
  if (!ac) return;
  drG.gain.setTargetAtTime(amount * 0.16, ac.currentTime, 0.05);
}

function noteAt(f, t, dur, type, vol, f2 = 0, dest = out) {
  const o = ac.createOscillator(), g = ac.createGain();
  o.type = type;
  o.frequency.setValueAtTime(f, t);
  if (f2) o.frequency.exponentialRampToValueAtTime(f2, t + dur);
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(vol, t + 0.008);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  o.connect(g);
  g.connect(dest);
  o.start(t);
  o.stop(t + dur + 0.02);
}

function burst(dur, vol, freq, type = 'bandpass', when = 0) {
  const t = ac.currentTime + when;
  const s = ac.createBufferSource();
  s.buffer = noiseBuf;
  const f = ac.createBiquadFilter();
  f.type = type;
  f.frequency.value = freq;
  f.Q.value = 0.9;
  const g = ac.createGain();
  g.gain.setValueAtTime(vol, t);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  s.connect(f);
  f.connect(g);
  g.connect(out);
  s.start(t, Math.random());
  s.stop(t + dur + 0.05);
}

export const sfx = {
  count(go) {
    if (!ac) return;
    noteAt(go ? 990 : 520, ac.currentTime, go ? 0.35 : 0.14, 'square', 0.12);
  },
  boost() {
    if (!ac) return;
    const t = ac.currentTime;
    noteAt(260, t, 0.5, 'sawtooth', 0.1, 900);
    burst(0.5, 0.25, 900, 'highpass');
  },
  pickup() {
    if (!ac) return;
    const t = ac.currentTime;
    [659, 784, 988, 1319].forEach((f, i) => noteAt(f, t + i * 0.05, 0.12, 'square', 0.08));
  },
  coin() {
    if (!ac) return;
    const t = ac.currentTime;
    noteAt(1319, t, 0.07, 'triangle', 0.2);
    noteAt(1760, t + 0.05, 0.1, 'triangle', 0.15);
  },
  rocket() {
    if (!ac) return;
    const t = ac.currentTime;
    noteAt(180, t, 0.7, 'sawtooth', 0.12, 900);
    burst(0.7, 0.2, 700);
  },
  explode() {
    if (!ac) return;
    const t = ac.currentTime;
    burst(0.9, 0.6, 400, 'lowpass');
    noteAt(110, t, 0.6, 'sawtooth', 0.2, 35);
  },
  hit() {
    if (!ac) return;
    const t = ac.currentTime;
    noteAt(620, t, 0.35, 'triangle', 0.18, 180);
    burst(0.2, 0.15, 2000, 'highpass');
  },
  land() {
    if (!ac) return;
    burst(0.12, 0.25, 260, 'lowpass');
  },
  tier(n) {
    if (!ac) return;
    noteAt(n === 2 ? 880 : 660, ac.currentTime, 0.12, 'triangle', 0.15);
  },
  finish() {
    if (!ac) return;
    const t = ac.currentTime;
    [523, 659, 784, 1046, 1319].forEach((f, i) => noteAt(f, t + i * 0.14, 0.5, 'square', 0.1));
  },
};

function schedule() {
  const sd = 60 / 140 / 4;
  while (nextT < ac.currentTime + 0.15) {
    const j = step % 16, bar = Math.floor(step / 16) % 4, ch = CHORDS[bar], t = nextT;
    if (j % 2 === 0) noteAt(mtof(ch[(j / 2) % 3] + 12), t, sd * 1.8, 'triangle', 0.09, 0, musicG);
    if (j % 4 === 0) {
      noteAt(mtof(BASS[bar]), t, sd * 3.4, 'square', 0.05, 0, musicG);
      noteAt(110, t, 0.12, 'sine', 0.22, 45, musicG);
    }
    if (j % 4 === 2) burst(0.03, 0.05, 6000, 'highpass', Math.max(0, t - ac.currentTime));
    nextT += sd;
    step++;
  }
}

export function startMusic() {
  if (!ac || musicTimer) return;
  musicG.gain.cancelScheduledValues(ac.currentTime);
  musicG.gain.setTargetAtTime(0.35, ac.currentTime, 0.1);
  nextT = ac.currentTime + 0.1;
  step = 0;
  musicTimer = setInterval(schedule, 40);
}

export function stopMusic() {
  if (!ac) return;
  clearInterval(musicTimer);
  musicTimer = 0;
  musicG.gain.setTargetAtTime(0, ac.currentTime, 0.3);
}
