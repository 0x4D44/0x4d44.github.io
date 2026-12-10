export function createAudioEngine() {
  let ctx = null;
  let masterGain = null;
  let rollGain = null;
  let rollFilter = null;
  let windGain = null;
  let windFilter = null;
  let lsmGain = null;
  let lsmOsc1 = null;
  let lsmOsc2 = null;
  let brakeGain = null;
  let brakeOsc = null;
  let noiseBuffer = null;

  let enabled = true;
  let initialized = false;
  let lastChainS = -1;
  let lastJointS = -1;

  function makeNoiseBuffer(audioCtx) {
    const length = audioCtx.sampleRate * 2;
    const buf = audioCtx.createBuffer(1, length, audioCtx.sampleRate);
    const data = buf.getChannelData(0);
    let b0 = 0, b1 = 0, b2 = 0, b3 = 0, b4 = 0, b5 = 0, b6 = 0;
    for (let i = 0; i < length; i++) {
      const white = Math.random() * 2 - 1;
      b0 = 0.99886 * b0 + white * 0.0555179;
      b1 = 0.99332 * b1 + white * 0.0750759;
      b2 = 0.96900 * b2 + white * 0.1538520;
      b3 = 0.86650 * b3 + white * 0.3104856;
      b4 = 0.55000 * b4 + white * 0.5329522;
      b5 = -0.7616 * b5 - white * 0.0168980;
      data[i] = (b0 + b1 + b2 + b3 + b4 + b5 + b6 + white * 0.5362) * 0.08;
      b6 = white * 0.115926;
    }
    return buf;
  }

  function init() {
    if (initialized) return;
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return;

    try {
      ctx = new AudioCtx();
      masterGain = ctx.createGain();
      masterGain.gain.value = enabled ? 0.55 : 0.0;
      masterGain.connect(ctx.destination);

      noiseBuffer = makeNoiseBuffer(ctx);

      // Continuous rail rumble
      const rollSrc = ctx.createBufferSource();
      rollSrc.buffer = noiseBuffer;
      rollSrc.loop = true;
      rollFilter = ctx.createBiquadFilter();
      rollFilter.type = 'bandpass';
      rollFilter.frequency.value = 140;
      rollFilter.Q.value = 1.6;
      rollGain = ctx.createGain();
      rollGain.gain.value = 0;
      rollSrc.connect(rollFilter);
      rollFilter.connect(rollGain);
      rollGain.connect(masterGain);
      rollSrc.start();

      // Continuous wind rush
      const windSrc = ctx.createBufferSource();
      windSrc.buffer = noiseBuffer;
      windSrc.loop = true;
      windFilter = ctx.createBiquadFilter();
      windFilter.type = 'bandpass';
      windFilter.frequency.value = 650;
      windFilter.Q.value = 0.7;
      windGain = ctx.createGain();
      windGain.gain.value = 0;
      windSrc.connect(windFilter);
      windFilter.connect(windGain);
      windGain.connect(masterGain);
      windSrc.start();

      // LSM launch harmonic hum
      lsmOsc1 = ctx.createOscillator();
      lsmOsc1.type = 'sawtooth';
      lsmOsc1.frequency.value = 110;
      lsmOsc2 = ctx.createOscillator();
      lsmOsc2.type = 'triangle';
      lsmOsc2.frequency.value = 220;
      const lsmFilter = ctx.createBiquadFilter();
      lsmFilter.type = 'lowpass';
      lsmFilter.frequency.value = 750;
      lsmGain = ctx.createGain();
      lsmGain.gain.value = 0;
      lsmOsc1.connect(lsmFilter);
      lsmOsc2.connect(lsmFilter);
      lsmFilter.connect(lsmGain);
      lsmGain.connect(masterGain);
      lsmOsc1.start();
      lsmOsc2.start();

      // Magnetic brake hum
      brakeOsc = ctx.createOscillator();
      brakeOsc.type = 'sine';
      brakeOsc.frequency.value = 340;
      brakeGain = ctx.createGain();
      brakeGain.gain.value = 0;
      brakeOsc.connect(brakeGain);
      brakeGain.connect(masterGain);
      brakeOsc.start();

      initialized = true;
    } catch {
      // Ignore audio init restrictions
    }
  }

  function unlock() {
    if (!initialized) init();
    if (ctx && ctx.state === 'suspended') {
      ctx.resume().catch(() => {});
    }
  }

  function triggerClick(pitch = 720, dur = 0.045, vol = 0.22) {
    if (!initialized || !ctx || ctx.state !== 'running' || !enabled) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(pitch, now);
    osc.frequency.exponentialRampToValueAtTime(pitch * 0.35, now + dur);
    g.gain.setValueAtTime(vol, now);
    g.gain.exponentialRampToValueAtTime(0.001, now + dur);
    osc.connect(g);
    g.connect(masterGain);
    osc.start(now);
    osc.stop(now + dur + 0.01);
  }

  function triggerDispatch() {
    unlock();
    if (!initialized || !ctx || ctx.state !== 'running' || !enabled) return;
    const now = ctx.currentTime;
    // Pneumatic air-release burst
    const src = ctx.createBufferSource();
    src.buffer = noiseBuffer;
    const f = ctx.createBiquadFilter();
    f.type = 'highpass';
    f.frequency.value = 1800;
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.24, now);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.38);
    src.connect(f);
    f.connect(g);
    g.connect(masterGain);
    src.start(now);
    src.stop(now + 0.4);

    // Friendly twin dispatch chime
    const chime = ctx.createOscillator();
    const cg = ctx.createGain();
    chime.type = 'sine';
    chime.frequency.setValueAtTime(523.25, now + 0.04);
    chime.frequency.setValueAtTime(659.25, now + 0.16);
    cg.gain.setValueAtTime(0.12, now + 0.04);
    cg.gain.exponentialRampToValueAtTime(0.001, now + 0.48);
    chime.connect(cg);
    cg.connect(masterGain);
    chime.start(now + 0.04);
    chime.stop(now + 0.5);
  }

  function update(phase, s, speed, gVert, zone, propulsion) {
    if (!initialized || !ctx || ctx.state !== 'running') return;
    const now = ctx.currentTime;

    if (phase !== 'riding' || !enabled) {
      rollGain.gain.setTargetAtTime(0, now, 0.08);
      windGain.gain.setTargetAtTime(0, now, 0.08);
      lsmGain.gain.setTargetAtTime(0, now, 0.06);
      brakeGain.gain.setTargetAtTime(0, now, 0.06);
      lastChainS = -1;
      lastJointS = -1;
      return;
    }

    const vNorm = Math.min(1.2, speed / 32);
    const gLoad = Math.min(2.2, Math.max(0.3, Math.abs(gVert) * 0.55));
    rollGain.gain.setTargetAtTime(Math.min(0.45, vNorm * 0.32 * gLoad), now, 0.05);
    rollFilter.frequency.setTargetAtTime(110 + speed * 9.5, now, 0.05);

    const windAmt = Math.max(0, (speed - 8) / 26);
    windGain.gain.setTargetAtTime(Math.min(0.42, windAmt * windAmt * 0.42), now, 0.06);
    windFilter.frequency.setTargetAtTime(420 + speed * 32, now, 0.06);

    // Chain lift ratchet clacks
    if (zone === 'lift' && propulsion === 'lift' && speed > 1.0) {
      if (lastChainS < 0) lastChainS = s;
      if (s - lastChainS >= 0.72) {
        lastChainS = s;
        triggerClick(760 + Math.random() * 80, 0.042, 0.18);
      }
    } else {
      lastChainS = -1;
    }

    // Track rail-joint clacks every ~12m
    if (speed > 4.0) {
      if (lastJointS < 0) lastJointS = s;
      if (s - lastJointS >= 12.0) {
        lastJointS = s;
        triggerClick(220 + speed * 3, 0.05, Math.min(0.14, vNorm * 0.14));
      }
    }

    // LSM electromagnetic hum
    if (zone === 'launch' && propulsion === 'launch') {
      lsmGain.gain.setTargetAtTime(0.14, now, 0.04);
      lsmOsc1.frequency.setTargetAtTime(95 + speed * 6.2, now, 0.04);
      lsmOsc2.frequency.setTargetAtTime(190 + speed * 12.4, now, 0.04);
    } else {
      lsmGain.gain.setTargetAtTime(0, now, 0.08);
    }

    // Magnetic brake eddy-current hum
    if (zone === 'brakes' && speed > 3.0) {
      brakeGain.gain.setTargetAtTime(Math.min(0.12, (speed / 24) * 0.12), now, 0.05);
      brakeOsc.frequency.setTargetAtTime(180 + speed * 14, now, 0.05);
    } else {
      brakeGain.gain.setTargetAtTime(0, now, 0.06);
    }
  }

  function setEnabled(on) {
    enabled = Boolean(on);
    if (enabled) unlock();
    if (masterGain && ctx) {
      masterGain.gain.setTargetAtTime(enabled ? 0.55 : 0.0, ctx.currentTime, 0.05);
    }
    return enabled;
  }

  return {
    unlock,
    triggerDispatch,
    update,
    setEnabled,
    isEnabled: () => enabled
  };
}
