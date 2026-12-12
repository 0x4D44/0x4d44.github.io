const cyan = '#54f6ff', gold = '#ffda47';
const tau = 2 * Math.PI;
const clamp = n => Math.min(1, Math.max(0, n));
const fract = n => n - Math.floor(n);

export class Scene {
  constructor(canvas, ship, backdrop) {
    this.backdrop = backdrop;
    this.ctx = canvas.getContext('2d', { alpha: !backdrop });
    this.ship = ship;
    this.motion = matchMedia('(prefers-reduced-motion: reduce)');
    if (backdrop) this.resize(backdrop.width, backdrop.height, 1);
    else this.resize();
    this.reset();
  }

  resize(width, height, pixelRatio) {
    const { canvas } = this.ctx;
    this.w = width || canvas.clientWidth;
    this.h = height || canvas.clientHeight;
    const dpr = pixelRatio || Math.min(devicePixelRatio, 2, 2300 / Math.max(this.w, this.h));
    canvas.width = Math.round(this.w * dpr);
    canvas.height = Math.round(this.h * dpr);
    this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    this.unit = Math.min(this.w * .296, this.h * .405);
  }

  reset() {
    this.position = this.bank = 0;
    this.bursts = [];
  }

  draw(time, dt, run, events = []) {
    const { ctx, w, h, unit } = this;
    const still = this.motion.matches;
    if (still) time = 0;
    if (this.backdrop) ctx.drawImage(this.backdrop, 0, 0);
    else ctx.clearRect(0, 0, w, h);
    this.horizon = h * (run ? .405 : .508);
    this.altitude = h * .306;
    if (!still) this.sparks(time, run);
    if (run) {
      const turn = run.lane - this.position;
      const ease = still ? 1 : 1 - Math.exp(-22 * dt);
      this.position += turn * ease;
      this.bank = still ? 0 : this.bank + (Math.atan(turn) * .5 - this.bank) * ease;
      this.course(run);
      for (const event of events) {
        if (event.points && !still) this.bursts.push(event);
      }
      this.bursts = this.bursts.filter(event => run.beat - event.beat < 1);
      for (const event of this.bursts) this.burst(event.lane, run.beat - event.beat);
      this.craft(w / 2 + unit * this.position, this.horizon + this.altitude,
        unit * .82, this.bank, time);
    } else {
      const size = Math.min(w * .78, h * .62, w > h ? w * .39 : w);
      this.craft(w / 2, h * .61 + Math.sin(time * 1.8) * h * .004, size,
        Math.sin(time) * .012, time);
    }
  }

  sparks(time, run) {
    const { ctx, w, h, horizon } = this;
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    for (let i = 1; i <= 165; i++) {
      const t = fract(i * .2371 + time * (run ? .82 : .155));
      const k = t * t;
      const angle = i * 2.39996;
      const dx = Math.cos(angle) * w * .74, dy = Math.sin(angle) * h * .63;
      const x = w / 2 + k * dx, y = horizon + k * dy;
      const length = k * (run ? .078 : .026);
      ctx.strokeStyle = i % 3 ? '#ff994b' : cyan;
      ctx.lineWidth = .45 + k * 1.8;
      ctx.globalAlpha = Math.sin(t * Math.PI) * (dy < 0 ? .28 : .72);
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.lineTo(x + dx * length, y + dy * length);
      ctx.stroke();
    }
    ctx.restore();
  }

  // Project world-space points. Depth is measured in beats ahead of the ship.
  project(x, y, depth) {
    const s = 1 / (1 + depth * .62);
    return [this.w / 2 + x * this.unit * s, this.horizon + (this.altitude + y * this.unit) * s, s];
  }

  // A tunnel closes each eight-bar phrase. A travelling sine wave bends
  // the ribs, but their feet stay on the outside of the two rails.
  tunnel(beat, floor) {
    const { ctx, unit, h } = this;
    ctx.save();
    ctx.lineJoin = 'round';
    for (let i = Math.floor(beat) + 10; i >= beat - 1; i--) {
      if (i < 0 || i >= 128 || (i % 32 < 24 && i < 112)) continue;
      const depth = i - beat;
      const s = 1 / (1 + depth * .62);
      const phase = i * tau / 8;
      ctx.globalAlpha = clamp((10 - depth) * .23) * clamp(1 + depth);
      ctx.beginPath();
      for (let j = 0; j <= 32; j++) {
        const angle = j * Math.PI / 32;
        const bend = .14 * Math.sin(angle * 6 + phase) * Math.sin(angle);
        const x = (2.15 + bend) * Math.cos(angle);
        const y = floor - (.76 + bend) * h / unit * Math.sin(angle);
        const [px, py] = this.project(x, y, depth + bend);
        ctx.lineTo(px, py);
      }
      ctx.lineWidth = .115 * unit * s;
      ctx.strokeStyle = '#110d36cc';
      ctx.stroke();
      ctx.lineWidth = .045 * unit * s;
      ctx.strokeStyle = i % 4 ? '#a060ff' : '#ff5289';
      ctx.stroke();
      ctx.lineWidth = .011 * unit * s;
      ctx.strokeStyle = '#fff2fa';
      ctx.stroke();
    }
    ctx.restore();
  }

  course(run) {
    const { ctx, w, h, unit, horizon } = this;
    const shade = ctx.createLinearGradient(0, horizon - h * .09, 0, h);
    shade.addColorStop(0, '#080c2800');
    shade.addColorStop(.36, '#0d0c34a8');
    shade.addColorStop(1, '#03051d');
    ctx.fillStyle = shade;
    ctx.fillRect(0, 0, w, h);
    ctx.save();
    const floor = .066 * h / unit;
    if (!this.motion.matches) this.tunnel(run.beat, floor);
    for (let i = -1; i <= 1; i++) {
      const near = this.project(i - .5, floor, -.82);
      const far = this.project(i + .5, floor, -.82);
      ctx.beginPath();
      ctx.moveTo(w / 2, horizon);
      ctx.lineTo(near[0], near[1]);
      ctx.lineTo(far[0], far[1]);
      ctx.fillStyle = i === run.lane ? '#1b8abb50' : '#0c093960';
      ctx.fill();
    }
    // Rails, sleepers and paired lights share the gate clock.
    for (const side of [-1, 1]) {
      for (const rail of [.5, 1.5, 1.56]) {
        const [x, y] = this.project(side * rail, floor, -.82);
        ctx.beginPath();
        ctx.moveTo(w / 2, horizon);
        ctx.lineTo(x, y);
        ctx.strokeStyle = rail === .5 ? '#c7ecffb0' : '#5cf5ff';
        ctx.lineWidth = rail === 1.5 ? 3 : 1;
        ctx.stroke();
      }
    }
    for (let i = 18; i >= -1; i--) {
      const d = i - fract(run.beat);
      if (d < -.82) continue;
      const [x, y, s] = this.project(-1.5, floor, d);
      ctx.fillStyle = '#78e4ff30';
      ctx.fillRect(x, y, w - 2 * x, Math.max(1, s * 2));
      for (const side of [-1, 1]) {
        const [px, py] = this.project(1.65 * side, floor, d);
        const height = unit * s * ((i + Math.floor(run.beat)) % 4 ? .23 : .88);
        const width = unit * s * .056;
        ctx.fillStyle = '#110f39';
        ctx.fillRect(px - width / 2, py - height, width, height);
        ctx.fillStyle = '#fa559b';
        ctx.fillRect(px - width / 2, py - height, width, width * .7);
        ctx.fillStyle = cyan;
        ctx.fillRect(px - width * .14, py - height * .8, width * .28, height * .66);
      }
    }
    for (let i = Math.min(run.gates.length - 1, run.cursor + 8); i >= run.cursor; i--) {
      const gate = run.gates[i], depth = gate.beat - run.beat;
      if (depth > 8) continue;
      const [x, y, s] = this.project(gate.lane, 0, depth);
      const next = i === run.cursor;
      ctx.globalAlpha = next ? 1 : .9 * clamp((8 - depth) / 4);
      this.ring(x, y, unit * s * .46, next);
    }
    ctx.restore();
  }

  ring(x, y, radius, next) {
    const ctx = this.ctx;
    const colour = next ? gold : cyan;
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(radius, radius);
    ctx.beginPath();
    for (let i = 0; i < 12; i++) {
      const a = tau * (i + .5) / 12;
      ctx.lineTo(Math.cos(a), Math.sin(a));
    }
    ctx.closePath();
    ctx.fillStyle = next ? '#ffbd3c24' : '#00fbff18';
    ctx.fill();
    ctx.strokeStyle = '#0d1138';
    ctx.lineWidth = .15;
    ctx.stroke();
    ctx.strokeStyle = colour;
    ctx.lineWidth = .09;
    ctx.stroke();
    ctx.strokeStyle = 'white';
    ctx.lineWidth = .026;
    ctx.stroke();
    ctx.fillStyle = colour;
    for (let i = 0; i < 4; i++) {
      ctx.beginPath();
      ctx.moveTo(-.16, -1.08);
      ctx.lineTo(.16, -1.08);
      ctx.lineTo(0, -.79);
      ctx.fill();
      ctx.rotate(tau / 4);
    }
    if (next) {
      ctx.rotate(Math.PI / 4);
      ctx.fillRect(-.16, -.16, .32, .32);
      ctx.fillStyle = '#fffde0';
      ctx.fillRect(-.08, -.08, .16, .16);
    }
    ctx.restore();
  }

  burst(lane, age) {
    const { ctx, unit } = this;
    const [x, y] = this.project(lane, 0, 0);
    ctx.save();
    ctx.translate(x, y);
    ctx.globalAlpha = 1 - age;
    for (let i = 0; i < 40; i++) {
      ctx.rotate(2.4);
      ctx.fillStyle = i % 2 ? gold : '#fffcdb';
      ctx.fillRect(unit * (.25 + age * (.5 + fract(i * .61))), 0, unit * .07, 3);
    }
    ctx.restore();
  }

  craft(x, y, size, roll, time) {
    const { ctx, ship } = this;
    if (!ship.naturalWidth) return;
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(roll);
    ctx.scale(size, size);
    ctx.drawImage(ship, -.5, -1 / 6, 1, 1 / 3);
    ctx.globalCompositeOperation = 'lighter';
    for (const side of [-1, 1]) {
      ctx.save();
      ctx.translate(side * .15, .076);
      const bloom = ctx.createRadialGradient(0, 0, 0, 0, 0, .155);
      bloom.addColorStop(0, '#0deaffdc');
      bloom.addColorStop(.46, '#0074ff66');
      bloom.addColorStop(1, '#0040ff00');
      ctx.fillStyle = bloom;
      ctx.fillRect(-.16, -.16, .32, .32);
      ctx.transform(1, 0, side * .52 + roll * 1.5, 1, 0, 0);
      for (let i = 0; i < 9; i++) {
        const length = i ? .26 + fract(.431 * i + time * .9) * .3 : .65;
        const t = i === 0 ? 0 : Math.sin(i * 27 + time * 3) * .048;
        const width = i === 0 ? .058 : .009;
        const jet = ctx.createLinearGradient(0, 0, 0, length);
        jet.addColorStop(0, i ? '#baffffb5' : '#83fcffeb');
        jet.addColorStop(.27, i ? '#00c6ff4d' : '#00adff71');
        jet.addColorStop(1, '#263aff00');
        ctx.fillStyle = jet;
        ctx.beginPath();
        ctx.moveTo(t - width, 0);
        ctx.lineTo(t + width, 0);
        ctx.lineTo((t + width * 2) * 2, length);
        ctx.lineTo((t - width * 2) * 2, length);
        ctx.fill();
      }
      ctx.restore();
    }
    ctx.restore();
  }
}
