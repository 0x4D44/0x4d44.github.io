// One chord per bar. Roots are MIDI notes, voiced above the bass.
const scores = [
  { bpm: 108, roots: [30, 38, 33, 40, 30, 38, 33, 35], minor: [30, 35],
    kicks: [0, 6, 8], bass: [0, 3, 6, 8, 12, 14], arp: [0, 2, 3, 1, 2, 3, 2, 1] },
  { bpm: 126, roots: [37, 37, 33, 35, 37, 33, 32, 35], minor: [37, 32],
    kicks: [0, 4, 8, 12], bass: [2, 6, 10, 14], arp: [2, 0, 2, 1, 3, 0, 2, 1] },
  { bpm: 144, roots: [38, 34, 29, 36, 34, 36, 38, 33], minor: [38, 33],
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
    this.bus.gain.setValueAtTime(1, t);
    this.bus.gain.linearRampToValueAtTime(0, t + .01);
    for (const voice of this.voices) voice.stop(t + .01);
    this.bus = null;
  }

  // The game clock owns the tempo. Queue the next 90 ms on the audio clock
  // so individual drum hits land between animation frames without drifting.
  update(beat, track) {
    if (!this.enabled) return;
    const now = this.ctx.currentTime;
    if (!this.bus || this.score !== scores[track] || beat < this.beat) {
      this.stop();
      this.bus = this.ctx.createGain();
      this.bus.connect(this.ctx.destination);
      this.voices = new Set();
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
    else osc.type = type;
    osc.frequency.setValueAtTime(frequency, t);
    this.play(osc, t, length, volume, pan, attack, hold);
    return osc.frequency;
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
    if ((!quiet && this.score.kicks.includes(step)) || !step) {
      this.note('sine', 158, t, .36, .42).exponentialRampToValueAtTime(43, t + .07);
    }
    if (this.score.bass.includes(step)) {
      const octave = step >= 12 && bar % 2 ? 12 : 0;
      this.note('synth', hz(chord[0] + octave), t, .57 * s, .23, 0, .012, .24 * s);
    }
    if (quiet) return;
    const snare = step === 4 || step === 12;
    if (snare || step % 4 === 2 || (bar % 4 === 3 && step >= 13)) {
      const hit = this.ctx.createBufferSource();
      hit.buffer = this.noise;
      hit.playbackRate.value = snare ? .45 : 1.5;
      this.play(hit, t, snare ? .26 : .09, snare ? .13 : .042, snare ? 0 : .25);
      if (snare) this.note('triangle', 215, t, .18, .16).exponentialRampToValueAtTime(140, t + .05);
    }
    if (bar >= 4 && step % 2 === 0) {
      const key = chord[this.score.arp[step / 2]];
      this.note('triangle', hz(key + (bar >= 24 ? 36 : 24)), t, .8 * s, .056, step % 4 ? -.5 : .5);
    }
  }

  cue(lane, streak) {
    if (!this.bus) return;
    const chord = voicing(this.score, Math.max(0, Math.round(this.beat)));
    const f = hz(chord[lane + 1] + 36), t = this.ctx.currentTime;
    this.note('synth', f, t, .55, .13, lane * .35);
    this.note('sine', f * 2, t, .28, .044);
    this.note('triangle', f, t + .75 * this.seconds, .42, .056, -lane * .6);
    if (streak % 8 === 0) this.note('sine', hz(chord[3] + 36), t + .075, .6, .1);
  }

  miss() {
    if (this.bus) {
      const t = this.ctx.currentTime;
      this.note('triangle', 152, t, .27, .14).exponentialRampToValueAtTime(49, t + .21);
    }
  }
}
