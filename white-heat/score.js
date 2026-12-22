// ============================================================
// White Heat — the score. Everything is synthesised; no samples.
//   rise    a Shepard-Risset glissando: a chord that climbs for ever
//   ticks   Risset's rhythm: a pulse that always seems to be speeding up
//   fire    filtered noise and crackle
//   air     the low drone under it all
//   warm    a plain major chord, saved for the end
//   strike  hammer on anvil, once per slide
//   hiss    the quench
// ============================================================
(function () {
  "use strict";
  class Score {
    constructor(ctx) {
      this.ctx = ctx || new (window.AudioContext || window.webkitAudioContext)();
      const c = this.ctx;
      this.out = c.createGain(); this.out.gain.value = 0;
      const comp = c.createDynamicsCompressor(); comp.threshold.value = -16; comp.ratio.value = 5; comp.attack.value = .004; comp.release.value = .25;
      this.out.connect(comp); comp.connect(c.destination); this.comp = comp;
      // a small synthetic room
      const len = Math.floor(c.sampleRate * 2.6), ir = c.createBuffer(2, len, c.sampleRate);
      for (let ch = 0; ch < 2; ch++) { const d = ir.getChannelData(ch); for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 3.2); }
      const rev = c.createConvolver(); rev.buffer = ir; this.send = c.createGain(); this.send.gain.value = .28; this.send.connect(rev); rev.connect(this.out);
      const noise = this.noise = c.createBuffer(1, c.sampleRate * 3, c.sampleRate); { const d = noise.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; }
      const bus = (name) => { const g = c.createGain(); g.gain.value = 0; g.connect(this.out); g.connect(this.send); this[name] = g; return g; };
      ["gRise", "gTick", "gFire", "gAir", "gWarm"].forEach(bus);

      // drone
      const lp = c.createBiquadFilter(); lp.type = "lowpass"; lp.frequency.value = 220; lp.connect(this.gAir); this.airLP = lp;
      for (const [f, g] of [[36.71, .5], [36.95, .4], [73.42, .3], [110.3, .16]]) { const o = c.createOscillator(); o.type = "triangle"; o.frequency.value = f; const k = c.createGain(); k.gain.value = g; o.connect(k); k.connect(lp); o.start(); }

      // rising chord
      this.voices = []; this.phase = 0;
      for (let i = 0; i < 9; i++) for (const m of [1, 1.4983]) { const o = c.createOscillator(), g = c.createGain(); o.type = "sine"; g.gain.value = 0; o.connect(g); g.connect(this.gRise); o.start(); this.voices.push({ o, g, i, m }); }

      // fire
      const n = c.createBufferSource(); n.buffer = noise; n.loop = true; const bp = c.createBiquadFilter(); bp.type = "bandpass"; bp.frequency.value = 240; bp.Q.value = .5; const ng = c.createGain(); ng.gain.value = .5; n.connect(bp); bp.connect(ng); ng.connect(this.gFire); n.start();

      // the ending
      for (const [f, g] of [[73.42, .3], [110, .22], [146.83, .2], [185, .13], [220, .13], [293.66, .09], [369.99, .05]]) for (const d of [-.7, .7]) { const o = c.createOscillator(); o.type = "triangle"; o.frequency.value = f; o.detune.value = d * 6; const k = c.createGain(); k.gain.value = g * .4; o.connect(k); k.connect(this.gWarm); o.start(); }

      this.scene = { rise: 0, speed: .02, tick: 0, tempo: 1.4, fire: 0, air: 0, warm: 0 };
      this.beat = 0; this.next = 0; this.tphase = 0; this.on = false; this.last = 0; this.nextCrackle = 0;
    }
    enable(v) {
      this.on = v; const c = this.ctx; if (v && c.state === "suspended") c.resume();
      this.out.gain.cancelScheduledValues(c.currentTime); this.out.gain.setTargetAtTime(v ? .72 : 0, c.currentTime, v ? .5 : .12); this.next = c.currentTime + .1; this.last = c.currentTime;
    }
    set(s, slow = 1.4) {
      Object.assign(this.scene, { rise: 0, tick: 0, fire: 0, air: 0, warm: 0 }, s); const t = this.ctx.currentTime, q = this.scene;
      for (const [g, v] of [[this.gRise, q.rise * .5], [this.gTick, q.tick], [this.gFire, q.fire * .5], [this.gAir, q.air * .55], [this.gWarm, q.warm * .6]]) { g.gain.cancelScheduledValues(t); g.gain.setTargetAtTime(v, t, slow); }
      this.airLP.frequency.setTargetAtTime(160 + 700 * (q.rise || 0), t, 2);
    }
    // Called every frame. Schedules a little ahead.
    tick() {
      if (!this.on) return; const c = this.ctx, t = c.currentTime, dt = Math.min(.2, Math.max(0, t - this.last)); this.last = t; const s = this.scene;
      this.phase = (this.phase + s.speed * dt) % 1;
      for (const v of this.voices) { const x = (v.i + this.phase) / 9, f = 32.7 * Math.pow(2, x * 9) * v.m; const a = Math.exp(-Math.pow((x - .42) / .17, 2)) * (v.m > 1 ? .10 : .2); v.o.frequency.setTargetAtTime(Math.min(f, 16000), t, .03); v.g.gain.setTargetAtTime(a, t, .06); }
      if (s.fire > 0 && t > this.nextCrackle) { this.nextCrackle = t + .03 + Math.random() * Math.random() * .5; this.pop(t + .01, 700 + Math.random() * 4200, .05 + .22 * Math.pow(Math.random(), 4), .012 + Math.random() * .03, this.gFire); }
      while (s.tick > 0 && this.next < t + .14) {
        const K = 4, rate = s.tempo * Math.pow(2, this.tphase) * Math.pow(2, K) / 4; let amp = 0, lead = 0;
        for (let k = 0; k <= K; k++) if (this.beat % (1 << (K - k)) === 0) { const pos = (k + this.tphase) / (K + 1); const a = Math.pow(Math.sin(Math.PI * Math.min(1, pos)), 2); if (a > amp) { amp = a; lead = pos; } }
        if (amp > .02) this.ting(Math.max(this.next, t), 900 + 1500 * lead, amp * .11, .05 + .10 * (1 - lead), this.gTick);
        const step = 1 / rate; this.next += step; this.beat++; this.tphase += step * .045;
        if (this.tphase >= 1 && this.beat % 2 === 0) { this.tphase -= 1; this.beat /= 2; }
      }
      if (s.tick <= 0) this.next = t + .05;
    }
    pop(t, f, g, d, dst) { const c = this.ctx, n = c.createBufferSource(); n.buffer = this.noise; const b = c.createBiquadFilter(); b.type = "bandpass"; b.frequency.value = f; b.Q.value = 1.6; const k = c.createGain(); k.gain.setValueAtTime(g, t); k.gain.exponentialRampToValueAtTime(.0004, t + d); n.connect(b); b.connect(k); k.connect(dst); n.start(t, Math.random() * 2.5, d + .02); }
    ting(t, f, g, d, dst) { const c = this.ctx; for (const [r, a, e] of [[1, 1, 1], [2.76, .5, .7], [5.4, .25, .4]]) { const o = c.createOscillator(), k = c.createGain(); o.frequency.value = f * r; k.gain.setValueAtTime(0, t); k.gain.linearRampToValueAtTime(g * a, t + .002); k.gain.exponentialRampToValueAtTime(.0002, t + .01 + d * e); o.connect(k); k.connect(dst); o.start(t); o.stop(t + d * e + .05); } }
    strike(heat) {
      if (!this.on) return; const c = this.ctx, t = c.currentTime + .01, f = 430 + 260 * heat, g = c.createGain(); g.gain.value = .5; g.connect(this.out); g.connect(this.send);
      this.pop(t, 2600, .8, .03, g); const o = c.createOscillator(), k = c.createGain(); o.frequency.setValueAtTime(150, t); o.frequency.exponentialRampToValueAtTime(52, t + .09); k.gain.setValueAtTime(.55, t); k.gain.exponentialRampToValueAtTime(.001, t + .22); o.connect(k); k.connect(g); o.start(t); o.stop(t + .25);
      for (const [r, a, d] of [[1, .22, 1.3], [1.51, .12, 1], [2.76, .16, .9], [4.18, .08, .6], [5.4, .09, .5], [8.93, .05, .25]]) { const q = c.createOscillator(), h = c.createGain(); q.frequency.value = f * r; h.gain.setValueAtTime(a, t); h.gain.exponentialRampToValueAtTime(.0003, t + d); q.connect(h); h.connect(g); q.start(t); q.stop(t + d + .05); }
      setTimeout(() => g.disconnect(), 5000);
    }
    hiss() {
      if (!this.on) return; const c = this.ctx, t = c.currentTime; const n = c.createBufferSource(); n.buffer = this.noise; n.loop = true; const b = c.createBiquadFilter(); b.type = "bandpass"; b.Q.value = .4; b.frequency.setValueAtTime(5200, t); b.frequency.exponentialRampToValueAtTime(380, t + 6);
      const k = c.createGain(); k.gain.setValueAtTime(0, t); k.gain.linearRampToValueAtTime(.75, t + .12); k.gain.exponentialRampToValueAtTime(.0005, t + 6.5); n.connect(b); b.connect(k); k.connect(this.out); k.connect(this.send); n.start(t); n.stop(t + 6.6);
    }
  }
  window.WHScore = Score;
})();
