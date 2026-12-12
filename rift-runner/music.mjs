// One chord per bar. Each lead digit is an eighth note in the natural
// minor scale above the tonic. A dash holds the note, a dot leaves space.
const minorScale = [0, 2, 3, 5, 7, 8, 10, 12, 14, 15];
const scores = [
  { bpm: 108, roots: [30, 38, 33, 40, 30, 38, 33, 35], minor: [30, 35],
    tone: 'triangle', lead: [
      '4--2.347', '5---2-0-', '2--4.679', '8-6--.31',
      '4--2.347', '9-7-5-2-', '4-6-9--7', '5-3--.20',
    ],
    kicks: [0, 6, 8], bass: [0, 3, 6, 8, 12, 14], arp: [0, 2, 3, 1, 2, 3, 2, 1] },
  { bpm: 126, roots: [37, 37, 33, 35, 37, 33, 32, 35], minor: [37, 32],
    tone: 'synth', lead: [
      '0.4.7-64', '.2-4.0-1', '2.5.9-75', '6--3.1-6',
      '0.4.7-64', '.5-7.2-0', '4.6.8-64', '6--3.1--',
    ],
    kicks: [0, 4, 8, 12], bass: [2, 6, 10, 14], arp: [2, 0, 2, 1, 3, 0, 2, 1] },
  { bpm: 144, roots: [38, 34, 29, 36, 34, 36, 38, 33], minor: [38, 33],
    tone: 'reed', lead: [
      '7----642', '5--2-0--', '4--2469-', '6--3-1--',
      '7----542', '6--3-1--', '7--9420-', '4--1-6--',
    ],
    kicks: [0, 7, 10], bass: [0, 2, 5, 7, 10, 13, 15], arp: [0, 1, 2, 3, 1, 2, 3, 2] }
];
const hz = midi => 440 * 2 ** ((midi - 69) / 12);

function voicing(score, beat) {
  const root = score.roots[Math.floor(beat / 4) % 8];
  const minor = score.minor.includes(root);
  return [root, root + (minor ? 3 : 4), root + 7, root + (minor ? 10 : 14)];
}

export class Music {
  setEnabled(on) {
    if (!on) {
      this.stop();
      this.enabled = false;
      return;
    }
    try {
      if (!this.ctx) {
        const ctx = new AudioContext();
        const noise = ctx.createBuffer(1, ctx.sampleRate / 2, ctx.sampleRate);
        const samples = noise.getChannelData(0);
        for (let i = 0; i < samples.length; i++) samples[i] = Math.random() * 2 - 1;
        this.noise = noise;
        // A mellow saw with rolled-off upper harmonics, even high on the keyboard.
        this.wave = ctx.createPeriodicWave(new Float32Array(8), new Float32Array([0, 1, .5, .32, .18, .12, .08, .04]));
        this.reed = ctx.createPeriodicWave(new Float32Array(6), new Float32Array([0, 1, .06, .5, 0, .19]));
        this.ctx = ctx;
      }
      this.ctx.resume().catch(() => this.setEnabled(false));
      this.enabled = true;
    } catch {
      this.enabled = false;
    }
  }

  stop() {
    if (!this.bus) return;
    const t = this.ctx.currentTime;
    this.bus.gain.setValueAtTime(this.bus.gain.value, t);
    this.bus.gain.linearRampToValueAtTime(0, t + .01);
    for (const voice of this.voices) voice.stop(t + .01);
    this.bus = null;
  }

  startBus() {
    this.stop();
    this.bus = this.ctx.createGain();
    this.bus.gain.value = .72;
    this.bus.connect(this.ctx.destination);
    this.voices = new Set();
  }

  // The game clock owns the tempo. Queue the next 90 ms on the audio clock
  // so individual drum hits land between animation frames without drifting.
  update(beat, track) {
    if (!this.enabled) return;
    const now = this.ctx.currentTime;
    if (!this.bus || this.score !== scores[track] || beat < this.beat) {
      this.startBus();
      this.lastPulse = -1;
      this.score = scores[track];
      this.seconds = 60 / this.score.bpm;
      this.next = Math.ceil(beat * 4 - .25);
    }
    this.beat = beat;
    while (this.next <= 512 && this.next / 4 <= beat + .09 / this.seconds) {
      const offset = (this.next / 4 - beat) * this.seconds;
      if (offset > -.06) this.step(this.next, now + Math.max(0, offset));
      this.next++;
    }
  }

  play(source, t, length, volume, pan = 0, attack = .004, hold = 0) {
    const gain = this.ctx.createGain();
    gain.gain.setValueAtTime(0, t);
    gain.gain.linearRampToValueAtTime(volume, t + attack);
    if (hold) gain.gain.linearRampToValueAtTime(volume * .7, t + hold);
    gain.gain.exponentialRampToValueAtTime(.0001, t + length);
    if (pan) {
      const panner = this.ctx.createStereoPanner();
      panner.pan.value = pan;
      gain.connect(panner).connect(this.bus);
    } else gain.connect(this.bus);
    source.connect(gain);
    const voices = this.voices;
    voices.add(source);
    source.onended = () => voices.delete(source);
    source.start(t);
    source.stop(t + length);
  }

  note(type, frequency, t, length, volume, pan, attack, hold) {
    const osc = this.ctx.createOscillator();
    if (type === 'synth') osc.setPeriodicWave(this.wave);
    else if (type === 'reed') osc.setPeriodicWave(this.reed);
    else osc.type = type;
    osc.frequency.setValueAtTime(frequency, t);
    this.play(osc, t, length, volume, pan, attack, hold);
    return osc.frequency;
  }

  lead(bar, eighth, t, quiet) {
    const phrase = this.score.lead[bar % 8];
    const degree = Number(phrase[eighth]);
    // Leave the first answers to the pilot. Each return adds another layer.
    if (!Number.isInteger(degree) || (bar < 8 && bar % 2)) return;
    let span = 1;
    while (phrase[eighth + span] === '-') span++;
    const tonic = 60 + this.score.roots[0] % 12;
    const f = hz(tonic + minorScale[degree]);
    const length = this.seconds * span / 2;
    const side = bar % 2 ? 1 : -1;
    this.note(quiet ? 'sine' : this.score.tone, f, t, length + .12, .104, side * .22, .016, length * .7);
    if (bar >= 8) {
      this.note('triangle', f, t + .75 * this.seconds, length + .18, .038, -side * .68);
    }
    if (bar >= 24) {
      this.note('synth', f * .502, t, length + .08, .068, -side * .38, .024, length * .76);
    }
  }

  step(i, t) {
    if (i < 0) {
      if (i % 4 === 0) this.note('sine', i === -4 ? 1320 : 880, t, .18, .1);
      return;
    }
    const step = i % 16, bar = Math.floor(i / 16), s = this.seconds;
    const chord = voicing(this.score, i / 4);
    const quiet = bar >= 16 && bar < 20;
    if (!step) {
      for (const key of chord) {
        const f = hz(key + 12);
        for (const side of [-1, 1]) {
          this.note('synth', f * (1 + side * .003), t, 4.5 * s, .04, side * .65, .17, 2.8 * s);
        }
      }
    }
    if (i === 512) {
      this.note('triangle', hz(chord[0] + 36), t, 1.8, .14);
      return;
    }
    if (!(step % 2)) this.lead(bar, step / 2, t, quiet);
    // Sweep into each new section, then spread the incoming chord across the stereo field.
    if (bar % 8 === 7 && step === 8) {
      this.note('synth', hz(chord[0] + 12), t, 2 * s, .076, 0, 1.87 * s)
        .exponentialRampToValueAtTime(hz(this.score.roots[0] + 48), t + 1.96 * s);
    }
    if (i && i % 128 === 0) {
      for (let j = 0; j < 4; j++) {
        this.note('triangle', hz(chord[j % 3] + (j === 3 ? 48 : 36)), t + j * s / 6, .8, .11, j * .45 - .68);
      }
    }
    if ((!quiet && this.score.kicks.includes(step)) || !step) {
      this.note('sine', 158, t, .36, .42).exponentialRampToValueAtTime(43, t + .07);
    }
    if (!quiet && this.score.bass.includes(step)) {
      const octave = step >= 12 && bar % 2 ? 12 : 0;
      this.note('synth', hz(chord[0] + octave), t, .57 * s, .23, 0, .012, .24 * s);
    }
    if (quiet && bar < 19) return;
    const snare = step === 4 || step === 12;
    const roll = bar % 4 === 3 && step >= 8;
    if (snare || step % 4 === 2 || roll) {
      const hit = this.ctx.createBufferSource();
      hit.buffer = this.noise;
      hit.playbackRate.value = roll ? .45 + .08 * (step - 8) : snare ? .45 : 1.5;
      this.play(hit, t, snare ? .26 : .09, roll ? .027 + .012 * (step - 8) : snare ? .13 : .042, snare ? 0 : .25);
      if (snare) this.note('triangle', 215, t, .18, .16).exponentialRampToValueAtTime(140, t + .05);
    }
    if (bar >= 4 && step % 2 === 0) {
      const key = chord[this.score.arp[step / 2]];
      this.note('triangle', hz(key + (bar >= 24 ? 36 : 24)), t, .8 * s, .056, step % 4 ? -.5 : .5);
    }
  }

  // An eighth-note pickup still belongs to the bar it closes.
  get chord() {
    return voicing(this.score, Math.max(0, Math.round(this.beat * 2) / 2));
  }

  pulse(success) {
    if (!this.bus) return;
    const t = this.ctx.currentTime;
    if (t - this.lastPulse < .08) return;
    this.lastPulse = t;
    if (!success) {
      this.note('triangle', 245, t, .12, .075, -.35).exponentialRampToValueAtTime(70, t + .09);
      return;
    }
    const f = hz(this.chord[0] + 36);
    this.note('sine', f / 2, t, .23, .12, -.72).exponentialRampToValueAtTime(f, t + .045);
    this.note('triangle', f * 1.5, t + .046, .35, .11, .72);
  }

  cue(lane, streak, sustained) {
    if (!this.bus) return;
    const chord = this.chord;
    const f = hz(chord[lane + 1] + 36), t = this.ctx.currentTime;
    if (sustained) {
      this.note('reed', f * 1.5, t, .78 * this.seconds, .11, lane * .5, .018, .44 * this.seconds)
        .exponentialRampToValueAtTime(f * 2, t + .16 * this.seconds);
    }
    this.note('synth', f, t, .55, .13, lane * .35);
    this.note('sine', f * 2, t, .28, .044);
    this.note('triangle', f, t + .75 * this.seconds, .42, .056, -lane * .6);
    if (streak % 8 === 0) this.note('sine', hz(chord[3] + 36), t + .075, .6, .1);
  }

  jackpot() {
    if (!this.bus) return;
    const [root, third, fifth] = this.chord, t = this.ctx.currentTime;
    // A fast ascending answer to the gate note, tossed across the stereo field.
    [root, third, fifth, root + 12].forEach((key, i) => {
      this.note('reed', hz(key + 48), t + i * this.seconds / 8, i === 3 ? .42 : .19, .094, -.66 + i * .44);
    });
  }

  restore() {
    if (!this.bus) return;
    const f = hz(this.chord[0] + 24), t = this.ctx.currentTime;
    for (const side of [-1, 1]) {
      const target = side < 0 ? f : f * 1.5;
      this.note('triangle', target / 2, t, .64, .125, side * .52, .055, .22)
        .exponentialRampToValueAtTime(target, t + .17);
    }
  }

  crash() {
    if (!this.bus) return;
    this.startBus(); // Cut the scheduled drums and sustained chord on impact.
    const t = this.ctx.currentTime, f = hz(this.chord[0] + 24);
    const rush = this.ctx.createBufferSource();
    rush.buffer = this.noise;
    rush.playbackRate.setValueAtTime(1.4, t);
    rush.playbackRate.exponentialRampToValueAtTime(.08, t + .55);
    this.play(rush, t, .76, .16);
    this.note('sine', 150, t, .51, .44).exponentialRampToValueAtTime(33, t + .12);
    this.note('synth', f, t, 1.1, .24, 0, .012, .19).exponentialRampToValueAtTime(30, t + .74);
  }

  miss() {
    if (this.bus) {
      const t = this.ctx.currentTime;
      this.note('triangle', 152, t, .27, .14).exponentialRampToValueAtTime(49, t + .21);
    }
  }
}
