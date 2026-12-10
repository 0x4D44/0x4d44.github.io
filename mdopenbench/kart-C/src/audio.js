export class SoundEngine {
  constructor() {
    this.ctx = null;
    this.master = null;
    this.muted = false;
    this.ready = false;

    // Continuous nodes
    this.engineOsc1 = null;
    this.engineOsc2 = null;
    this.engineFilter = null;
    this.engineGain = null;

    this.screechFilter = null;
    this.screechGain = null;
    this.noiseBuffer = null;
  }

  init() {
    if (this.ready) return;
    try {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return;
      this.ctx = new AudioCtx();
      this.master = this.ctx.createGain();
      this.master.gain.value = this.muted ? 0 : 0.35;
      this.master.connect(this.ctx.destination);

      // Shared white-noise buffer
      const sr = this.ctx.sampleRate;
      const len = sr * 1.5;
      this.noiseBuffer = this.ctx.createBuffer(1, len, sr);
      const data = this.noiseBuffer.getChannelData(0);
      for (let i = 0; i < len; i++) {
        data[i] = Math.random() * 2 - 1;
      }

      // Engine synth
      this.engineOsc1 = this.ctx.createOscillator();
      this.engineOsc2 = this.ctx.createOscillator();
      this.engineOsc1.type = "sawtooth";
      this.engineOsc2.type = "triangle";
      this.engineOsc1.frequency.value = 65;
      this.engineOsc2.frequency.value = 130;

      this.engineFilter = this.ctx.createBiquadFilter();
      this.engineFilter.type = "lowpass";
      this.engineFilter.frequency.value = 280;
      this.engineFilter.Q.value = 2.5;

      this.engineGain = this.ctx.createGain();
      this.engineGain.gain.value = 0.0;

      this.engineOsc1.connect(this.engineFilter);
      this.engineOsc2.connect(this.engineFilter);
      this.engineFilter.connect(this.engineGain);
      this.engineGain.connect(this.master);

      this.engineOsc1.start();
      this.engineOsc2.start();

      // Drift tire screech noise loop
      const screechSrc = this.ctx.createBufferSource();
      screechSrc.buffer = this.noiseBuffer;
      screechSrc.loop = true;

      this.screechFilter = this.ctx.createBiquadFilter();
      this.screechFilter.type = "bandpass";
      this.screechFilter.frequency.value = 1600;
      this.screechFilter.Q.value = 4.5;

      this.screechGain = this.ctx.createGain();
      this.screechGain.gain.value = 0.0;

      screechSrc.connect(this.screechFilter);
      this.screechFilter.connect(this.screechGain);
      this.screechGain.connect(this.master);
      screechSrc.start();

      this.ready = true;
    } catch {
      this.ready = false;
    }
  }

  unlock() {
    if (!this.ready) this.init();
    if (this.ctx && this.ctx.state === "suspended") {
      this.ctx.resume().catch(() => {});
    }
  }

  setMuted(m) {
    this.muted = Boolean(m);
    if (this.master && this.ctx) {
      this.master.gain.setTargetAtTime(this.muted ? 0 : 0.35, this.ctx.currentTime, 0.03);
    }
  }

  toggleMute() {
    this.setMuted(!this.muted);
    return this.muted;
  }

  stopContinuous() {
    if (!this.ready || !this.ctx) return;
    const t = this.ctx.currentTime;
    this.engineGain.gain.setTargetAtTime(0, t, 0.08);
    this.screechGain.gain.setTargetAtTime(0, t, 0.05);
  }

  updateEngine(speedRatio, isDrifting, driftTier, boostTimer, isAirborne) {
    if (!this.ready || !this.ctx || this.ctx.state !== "running") return;
    const t = this.ctx.currentTime;
    const clamped = Math.max(0, Math.min(1.4, speedRatio));

    // Simulate subtle 3-gear RPM curve
    const baseFreq = 58 + clamped * 118 + (boostTimer > 0 ? 28 : 0) + (isAirborne ? 18 : 0);
    this.engineOsc1.frequency.setTargetAtTime(baseFreq, t, 0.04);
    this.engineOsc2.frequency.setTargetAtTime(baseFreq * 1.99, t, 0.04);
    this.engineFilter.frequency.setTargetAtTime(240 + clamped * 950 + (boostTimer > 0 ? 500 : 0), t, 0.05);
    this.engineGain.gain.setTargetAtTime(0.11 + clamped * 0.07, t, 0.05);

    const screechTarget = isDrifting && !isAirborne ? (0.045 + driftTier * 0.02) : 0;
    this.screechGain.gain.setTargetAtTime(screechTarget, t, 0.04);
    this.screechFilter.frequency.setTargetAtTime(1400 + driftTier * 420, t, 0.05);
  }

  _tone(freq, duration, type = "sine", vol = 0.25, slideTo = null, delay = 0) {
    if (!this.ready || !this.ctx || this.ctx.state !== "running" || this.muted) return;
    const t = this.ctx.currentTime + delay;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, t);
    if (slideTo) {
      osc.frequency.exponentialRampToValueAtTime(Math.max(20, slideTo), t + duration);
    }
    gain.gain.setValueAtTime(0.001, t);
    gain.gain.linearRampToValueAtTime(vol, t + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.001, t + duration);
    osc.connect(gain);
    gain.connect(this.master);
    osc.start(t);
    osc.stop(t + duration + 0.02);
  }

  _noiseBurst(duration, filterFreq, q = 1.5, vol = 0.2) {
    if (!this.ready || !this.ctx || this.ctx.state !== "running" || this.muted || !this.noiseBuffer) return;
    const t = this.ctx.currentTime;
    const src = this.ctx.createBufferSource();
    src.buffer = this.noiseBuffer;
    const filter = this.ctx.createBiquadFilter();
    filter.type = "bandpass";
    filter.frequency.setValueAtTime(filterFreq, t);
    filter.frequency.exponentialRampToValueAtTime(filterFreq * 2.2, t + duration);
    filter.Q.value = q;
    const gain = this.ctx.createGain();
    gain.gain.setValueAtTime(vol, t);
    gain.gain.exponentialRampToValueAtTime(0.001, t + duration);
    src.connect(filter);
    filter.connect(gain);
    gain.connect(this.master);
    src.start(t);
    src.stop(t + duration + 0.02);
  }

  playCountdown(step) {
    if (step > 0) {
      this._tone(440, 0.2, "triangle", 0.3);
      this._tone(220, 0.2, "sine", 0.2);
    } else {
      this._tone(880, 0.45, "triangle", 0.35);
      this._tone(1108.7, 0.45, "sine", 0.25);
      this._tone(1318.5, 0.45, "sine", 0.22);
    }
  }

  playHop() {
    this._tone(190, 0.11, "sine", 0.22, 360);
  }

  playDriftTier(tier) {
    const freqs = [523.25, 659.25, 880];
    const f = freqs[Math.min(2, Math.max(0, tier - 1))];
    this._tone(f, 0.14, "triangle", 0.22, f * 1.25);
  }

  playBoost(tier = 1) {
    this._noiseBurst(0.35 + tier * 0.1, 700, 1.4, 0.26);
    this._tone(280 + tier * 70, 0.26, "sawtooth", 0.18, 680 + tier * 120);
  }

  playPickup(kind) {
    if (kind === "turbo") {
      this._tone(520, 0.12, "triangle", 0.25, 980);
      this._tone(780, 0.18, "sine", 0.22, 1320, 0.06);
    } else if (kind === "shield") {
      this._tone(392, 0.16, "sine", 0.25);
      this._tone(523.25, 0.2, "sine", 0.22, null, 0.07);
      this._tone(783.99, 0.28, "triangle", 0.2, null, 0.14);
    } else if (kind === "rocket") {
      this._tone(440, 0.1, "square", 0.16, 660);
      this._tone(660, 0.14, "square", 0.16, 880, 0.08);
    } else {
      this._tone(600, 0.12, "triangle", 0.24, 1200);
      this._tone(900, 0.2, "sine", 0.22, 450, 0.09);
    }
  }

  playRocketFire() {
    this._noiseBurst(0.32, 1100, 2.0, 0.28);
    this._tone(620, 0.25, "sawtooth", 0.18, 220);
  }

  playHit() {
    this._noiseBurst(0.4, 380, 1.0, 0.35);
    this._tone(180, 0.35, "sawtooth", 0.28, 55);
  }

  playBump() {
    this._tone(135, 0.09, "triangle", 0.2, 70);
  }

  playLap(isFinal) {
    if (isFinal) {
      this._tone(587.33, 0.14, "triangle", 0.26);
      this._tone(739.99, 0.14, "triangle", 0.26, null, 0.1);
      this._tone(880.0, 0.28, "triangle", 0.3, null, 0.2);
    } else {
      this._tone(523.25, 0.12, "triangle", 0.24);
      this._tone(659.25, 0.22, "triangle", 0.26, null, 0.09);
    }
  }

  playFinish(isWin) {
    const notes = isWin ? [523.25, 659.25, 783.99, 1046.5] : [440, 523.25, 659.25];
    notes.forEach((f, idx) => {
      this._tone(f, 0.36, "triangle", 0.28, null, idx * 0.11);
    });
  }
}
