import { END, Flight, tracks } from './flight.mjs';
import { chart } from './chart.mjs';

const { sin, cos } = Math;
const clamp = (x, bound) => Math.max(-bound, Math.min(bound, x));

// World axes are metres, with the horizon down -Z. The flight plane follows
// the valley. The player's two coordinates are offsets in that plane.
export function course(beat, act) {
  const t = beat * .1 + act;
  return [15 * sin(t) + 5 * sin(2.24 * t), 12 + 3 * sin(1.25 * t) + 1.9 * cos(2.1 * t), -12 * beat];
}

// The gold line is always playable. At a fork the smaller pink ring is
// crossed on exactly the same beat, with enough time to rejoin either way.
const forks = [
  [[8,0,2.5], [18,-5,-2.5], [32,-1,2.5], [48,2,-2.5], [67,-3,2.5],
    [80,-1,-2.5], [92,0,2.5], [106,-1,2.5], [114,0,2]],
  [[8,-3,2.5], [24,-4,2], [40,-4,-2], [64,3,2.5], [75,-3,2.5],
    [90,5,-2.5], [102,2,2.5], [118,5,2.5]],
  [[12,5,-2.5], [26,5,-2.5], [40,-1,2.5], [56,1,2.5], [68,-5,2.5],
    [88,-2,2.5], [104,-2,2.5], [110,-1,2.5]],
];
export const SHIELD = 5;
export const REPAIR = 4;

export class Voyage extends Flight {
  x = 0;
  y = 0;
  targetX = 0;
  targetY = 0;
  pulses = 0;
  jackpots = 0;
  shield = SHIELD;
  charge = 0;
  practice = false;
  heldBy = null;
  path = [];
  lastPulse = -10;

  constructor(track) {
    const act = tracks.indexOf(track);
    super(track, chart(act));
    this.act = act;
    this.radius = 1.65 - .2 * act;
    for (const [i,gate] of this.gates.entries()) {
      gate.link = this.gates[i+1]?.beat - gate.beat === .5;
    }
    for (const [beat,x,y] of forks[act]) {
      this.gates.find(g => g.beat === beat).fork = { x, y, radius: this.radius * .72 };
    }
  }

  get failed() {
    return !this.practice && !this.shield;
  }

  practise() {
    this.practice = true;
  }

  aim(x, y) {
    this.targetX = clamp(x, 6);
    this.targetY = clamp(y, 3.6);
  }

  atFork(gate) {
    return gate.fork && Math.hypot(gate.fork.x - this.x, gate.fork.y - this.y) <= gate.fork.radius;
  }

  inside(gate) {
    return Math.hypot(gate.x - this.x, gate.y - this.y) <= this.radius * (gate.pulse ? 1.2 : 1)
      || Boolean(gate.pulse && this.atFork(gate));
  }

  // A slightly late tap upgrades an already scored gold hoop. Pink hangs
  // open for the same 100 ms grace period as a late turn.
  pulseGate() {
    if (this.failed || this.beat - this.lastPulse < .32) return;
    const previous = this.gates[this.cursor - 1];
    const rate = this.track.bpm / 60;
    if (previous?.points && !previous.pulse && this.beat - previous.beat <= rate * .1) return previous;
    const gate = this.gates[this.cursor];
    if (!gate || gate.pulse || gate.beat - this.beat > Math.min(.24, rate * .13)) return;
    if (this.atFork(gate) || Math.hypot(gate.x - this.x, gate.y - this.y) <= this.radius * 1.2) return gate;
  }

  pulse(source = 'space') {
    const gate = this.pulseGate();
    if (this.beat - this.lastPulse >= .32) this.lastPulse = this.beat;
    if (!gate) return false;
    this.heldBy = source;
    gate.pulse = true;
    if (gate.points) this.reward(gate);
    return true;
  }

  release(source = this.heldBy) {
    if (source === this.heldBy) this.heldBy = null;
  }

  get sustaining() {
    const last = this.gates[this.cursor-1];
    return this.heldBy !== null && last?.link && last.pulse && last.points > 0;
  }

  reward(gate) {
    const bonus = gate.points * (gate.jackpot ? 3 : 1);
    this.score += bonus;
    gate.points += bonus;
    this.pulses++;
    if (gate.jackpot) this.jackpots++;
    if (!this.practice && this.shield < SHIELD && ++this.charge === REPAIR) {
      this.shield++;
      this.charge = 0;
      gate.repaired = true;
    }
  }

  judge(gate, hit) {
    super.judge(gate, hit);
    if (!hit) {
      gate.needsPulse = Boolean(this.atFork(gate));
      if (!this.practice) this.shield--;
      this.release();
    } else {
      if (!gate.pulse && this.sustaining) gate.sustained = gate.pulse = true;
      if (gate.pulse) {
        gate.jackpot = Boolean(this.atFork(gate));
        this.reward(gate);
      }
    }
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
    const gate = run.gates[run.cursor];
    if (gate) {
      const target = gate.fork || gate;
      run.aim(target.x, target.y);
      if (beat === gate.beat && !run.sustaining && (gate.link || gate.fork || !(i % 60))) run.pulse();
    }
    run.advance(beat);
  }
  return run;
}
