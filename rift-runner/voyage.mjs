import { END, Flight, tracks } from './flight.mjs';

const { sin, cos } = Math;
const clamp = (x, bound) => Math.max(-bound, Math.min(bound, x));

// World axes are metres, with the horizon down -Z. The flight plane follows
// the valley. The player's two coordinates are offsets in that plane.
export function course(beat, act) {
  const t = beat * .1 + act;
  return [15 * sin(t) + 5 * sin(2.24 * t), 12 + 3 * sin(1.25 * t) + 1.9 * cos(2.1 * t), -12 * beat];
}

export function route(beat, act) {
  const t = beat * (.226 + .075 * act);
  const ease = Math.min(1, Math.max(beat, 0) / 12);
  return [ease * 4.9 * sin(t + .6 * sin(beat / 9)),
    ease * (2.1 * sin(1.43 * t) + .82 * cos(.66 * t))];
}

export class Voyage extends Flight {
  x = 0;
  y = 0;
  targetX = 0;
  targetY = 0;
  pulses = 0;
  path = [];
  lastPulse = -10;

  constructor(track) {
    super(track);
    this.act = tracks.indexOf(track);
    this.radius = 2.2 - .24 * this.act;
    for (const gate of this.gates) [gate.x, gate.y] = route(gate.beat, this.act);
  }

  aim(x, y) {
    this.targetX = clamp(x, 6);
    this.targetY = clamp(y, 3.6);
  }

  inside(gate) {
    return Math.hypot(gate.x - this.x, gate.y - this.y) <= this.radius * (gate.pulse ? 1.6 : 1);
  }

  pulse() {
    if (this.beat - this.lastPulse < .5) return false;
    this.lastPulse = this.beat;
    const previous = this.gates[this.cursor - 1];
    const gate = previous && this.beat - previous.beat <= this.track.bpm * .1 / 60
      ? previous : this.gates[this.cursor];
    if (!gate || gate.pulse || gate.beat - this.beat > this.track.bpm * .18 / 60 ||
        gate.points === 0 || Math.hypot(gate.x - this.x, gate.y - this.y) > this.radius * 1.6) return false;
    gate.pulse = true;
    if (gate.points) {
      this.score += gate.points;
      gate.points *= 2;
    }
    this.pulses++;
    return true;
  }

  advance(beat) {
    const seconds = (beat - this.beat) * 60 / this.track.bpm;
    const dx = this.targetX - this.x, dy = this.targetY - this.y;
    const k = Math.min(1 - Math.exp(-14 * seconds), 16 * seconds / (Math.hypot(dx, dy) || 1));
    this.x += k * dx;
    this.y += k * dy;
    this.path.push({ beat, x: this.x, y: this.y });
    return super.advance(beat);
  }
}

export function demoVoyage(track) {
  const run = new Voyage(track);
  for (let i = -120; i <= END * 30; i++) {
    const beat = i / 30;
    run.aim(...route(beat + .14, run.act));
    run.advance(beat);
    if (i % 60 === 0 && run.gates[run.cursor - 1]?.beat === beat) run.pulse();
  }
  return run;
}
