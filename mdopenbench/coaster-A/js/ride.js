// Live ride physics: chain lift, gravity along the slope, air drag, and a magnetic brake that
// brings the train to a stop exactly at the platform.
import { G, DRAG, LIFT_SPEED, START_S, at } from './track.js';

const BOARD_TIME = 3.5;
const BRAKE_ZONE = 170;
const MAX_BRAKE = 4;
const SUB = 1 / 240;

export class Ride {
  constructor(track) {
    this.track = track;
    this.frame = { p: [0, 0, 0], t: [0, 0, -1], u: [0, 1, 0], r: [1, 0, 0], c: [0, 0, 0] };
    this.reset();
  }

  reset() {
    this.phase = 'station';
    this.s = START_S;
    this.v = 0;
    this.board = BOARD_TIME;
    this.finished = false;
    this.peakG = 0;
    this.peakSpeed = 0;
    this.lateralG = 0;
    this.g = 1;
    this.time = 0;
    this.sampleAll();
  }

  get stopS() { return this.track.length + START_S; }

  get progress() {
    return Math.min(1, Math.max(0, (this.s - START_S) / this.track.length));
  }

  update(dt) {
    this.time += dt;
    if (this.phase === 'station') {
      this.board -= dt;
      if (this.board <= 0) this.phase = 'riding';
      this.sampleAll();
      return;
    }
    if (this.phase === 'riding') {
      const steps = Math.max(1, Math.ceil(dt / SUB));
      const h = dt / steps;
      for (let i = 0; i < steps && this.phase === 'riding'; i++) this.step(h);
    }
    this.sampleAll();
  }

  step(h) {
    const tr = this.track;
    if (this.s < tr.liftEnd) {
      this.v = LIFT_SPEED;
      this.s += this.v * h;
      return;
    }
    const sm = this.s % tr.length;
    const ty = at(tr, sm).t[1];
    const d = this.stopS - this.s;
    let acc = -G * ty - DRAG * this.v * this.v;
    if (this.s > tr.length - BRAKE_ZONE) {
      const brake = Math.min(MAX_BRAKE, Math.max(0, acc + (this.v * this.v) / (2 * Math.max(d, 0.5))));
      acc -= brake;
    }
    this.v = Math.max(0, this.v + acc * h);
    if (this.s > tr.length - BRAKE_ZONE && this.v < 0.25 && d > 1) this.v = 0.25;
    this.s += this.v * h;
    if (this.s >= this.stopS - 0.2 && this.v < 0.6 || this.s >= this.stopS) {
      this.s = this.stopS;
      this.v = 0;
      this.phase = 'finished';
      this.finished = true;
    }
  }

  sampleAll() {
    const sm = this.s % this.track.length;
    const f = at(this.track, sm, this.frame);
    const v2 = this.v * this.v;
    const c = f.c, u = f.u, r = f.r;
    this.g = (v2 * (c[0] * u[0] + c[1] * u[1] + c[2] * u[2]) + G * u[1]) / G;
    this.lateralG = (v2 * (c[0] * r[0] + c[1] * r[1] + c[2] * r[2])) / G;
    if (this.phase === 'riding' && this.g > this.peakG) this.peakG = this.g;
    if (this.v > this.peakSpeed) this.peakSpeed = this.v;
  }
}
