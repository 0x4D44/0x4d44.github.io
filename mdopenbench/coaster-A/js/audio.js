// All sound is synthesised with Web Audio: wind, rumble, track clacks, chain lift and a bell.
export class Sound {
  constructor() {
    this.ctx = null;
    this.muted = false;
    this.clackDist = 0;
  }

  init() {
    if (this.ctx) {
      if (this.ctx.state === 'suspended') this.ctx.resume();
      return;
    }
    try {
      const AC = window.AudioContext || window.webkitAudioContext;
      const ctx = new AC();
      this.ctx = ctx;
      const master = ctx.createGain();
      master.gain.value = this.muted ? 0 : 0.8;
      master.connect(ctx.destination);
      this.master = master;

      const noise = ctx.createBuffer(1, ctx.sampleRate * 2, ctx.sampleRate);
      const d = noise.getChannelData(0);
      for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
      this.noise = noise;

      const wind = this.loop(noise);
      const windFilter = ctx.createBiquadFilter();
      windFilter.type = 'bandpass';
      windFilter.frequency.value = 900;
      windFilter.Q.value = 0.8;
      this.windGain = ctx.createGain();
      this.windGain.gain.value = 0;
      wind.connect(windFilter).connect(this.windGain).connect(master);
      this.windFilter = windFilter;
      wind.start();

      const rumble = this.loop(noise);
      const low = ctx.createBiquadFilter();
      low.type = 'lowpass';
      low.frequency.value = 180;
      this.rumbleGain = ctx.createGain();
      this.rumbleGain.gain.value = 0;
      rumble.connect(low).connect(this.rumbleGain).connect(master);
      rumble.start();

      const motor = ctx.createOscillator();
      motor.type = 'sawtooth';
      motor.frequency.value = 55;
      const motorFilter = ctx.createBiquadFilter();
      motorFilter.type = 'lowpass';
      motorFilter.frequency.value = 500;
      this.motorGain = ctx.createGain();
      this.motorGain.gain.value = 0;
      motor.connect(motorFilter).connect(this.motorGain).connect(master);
      motor.start();
      this.motor = motor;

      const clack = ctx.createBuffer(1, Math.floor(ctx.sampleRate * 0.05), ctx.sampleRate);
      const cd = clack.getChannelData(0);
      for (let i = 0; i < cd.length; i++) cd[i] = (Math.random() * 2 - 1) * Math.exp(-i / (ctx.sampleRate * 0.006));
      this.clackBuf = clack;
    } catch (e) {
      this.ctx = null;
    }
  }

  loop(buf) {
    const src = this.ctx.createBufferSource();
    src.buffer = buf;
    src.loop = true;
    return src;
  }

  setMuted(m) {
    this.muted = m;
    if (this.master) this.master.gain.setTargetAtTime(m ? 0 : 0.8, this.ctx.currentTime, 0.05);
  }

  toggleMute() {
    this.setMuted(!this.muted);
    return this.muted;
  }

  // speed in m/s, lifting flag, and distance travelled this frame
  update(speed, lifting, dist) {
    if (!this.ctx || this.ctx.state !== 'running') return;
    const t = this.ctx.currentTime;
    const v = Math.min(1, speed / 28);
    this.windGain.gain.setTargetAtTime(0.02 + 0.5 * v * v, t, 0.1);
    this.windFilter.frequency.setTargetAtTime(500 + 2200 * v, t, 0.2);
    this.rumbleGain.gain.setTargetAtTime(0.02 + 0.18 * v, t, 0.1);
    this.motorGain.gain.setTargetAtTime(lifting ? 0.07 : 0, t, 0.05);
    this.motor.frequency.setTargetAtTime(lifting ? 52 + speed * 3 : 40, t, 0.1);
    this.clackDist += dist;
    while (this.clackDist > 1.5 && speed > 1) {
      this.clackDist -= 1.5;
      this.clack();
    }
  }

  clack() {
    const ctx = this.ctx;
    const src = ctx.createBufferSource();
    src.buffer = this.clackBuf;
    src.playbackRate.value = 0.8 + Math.random() * 0.5;
    const f = ctx.createBiquadFilter();
    f.type = 'bandpass';
    f.frequency.value = 1800 + Math.random() * 1200;
    const g = ctx.createGain();
    g.gain.value = 0.25;
    src.connect(f).connect(g).connect(this.master);
    src.start();
  }

  bell() {
    if (!this.ctx) return;
    const ctx = this.ctx;
    const notes = [523.25, 659.25, 783.99, 1046.5];
    notes.forEach((f, i) => {
      const o = ctx.createOscillator();
      const g = ctx.createGain();
      o.type = 'triangle';
      o.frequency.value = f;
      const t = ctx.currentTime + i * 0.14;
      g.gain.setValueAtTime(0, t);
      g.gain.linearRampToValueAtTime(0.12, t + 0.01);
      g.gain.exponentialRampToValueAtTime(0.001, t + 0.9);
      o.connect(g).connect(this.master);
      o.start(t);
      o.stop(t + 1);
    });
  }

  whoosh() {
    if (!this.ctx) return;
    const ctx = this.ctx;
    const src = ctx.createBufferSource();
    src.buffer = this.noise;
    const f = ctx.createBiquadFilter();
    f.type = 'highpass';
    f.frequency.setValueAtTime(400, ctx.currentTime);
    f.frequency.exponentialRampToValueAtTime(3000, ctx.currentTime + 1.6);
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, ctx.currentTime);
    g.gain.linearRampToValueAtTime(0.3, ctx.currentTime + 0.4);
    g.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + 2);
    src.connect(f).connect(g).connect(this.master);
    src.start(ctx.currentTime, Math.random());
    src.stop(ctx.currentTime + 2.1);
  }
}
