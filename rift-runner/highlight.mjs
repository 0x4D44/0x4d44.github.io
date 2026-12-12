import { END, Flight } from './flight.mjs';

export function demoFlight(track) {
  const flight = new Flight(track);
  for (const gate of flight.gates) {
    flight.advance(gate.beat - .75);
    flight.steer(gate.lane);
    flight.advance(gate.beat);
  }
  return flight;
}

// Replay the most valuable eight bars, starting on a downbeat. Preserve each
// judgement from the original run even when the video has a lower frame rate.
export class Highlight {
  score = 0;
  lane = 0;
  turn = 0;
  cursor = 0;

  constructor(flight) {
    this.track = flight.track;
    this.gates = flight.gates;
    this.turns = flight.turns;
    this.path = flight.path;
    this.radius = flight.radius;
    this.act = flight.act;
    this.sample = 0;
    let best = -1;
    for (let start = 0; start <= END - 32; start += 4) {
      let total = 0;
      for (const gate of this.gates) {
        if (gate.beat >= start && gate.beat < start + 32) total += gate.points;
      }
      if (total > best) {
        best = total;
        this.start = start;
      }
    }
    this.end = this.start + 32;
    this.advance(this.start - .001);
  }

  advance(beat) {
    this.beat = beat;
    if (this.path) {
      while (this.path[this.sample + 1]?.beat <= beat) this.sample++;
      const a = this.path[this.sample], b = this.path[this.sample + 1] || a;
      const k = Math.max(0, (beat - a.beat) / (b.beat - a.beat || 1));
      this.x = a.x + k * (b.x - a.x);
      this.y = a.y + k * (b.y - a.y);
    }
    while (this.turns[this.turn]?.beat <= beat) this.lane = this.turns[this.turn++].lane;
    const events = [];
    while (this.gates[this.cursor]?.at <= beat) {
      const gate = this.gates[this.cursor++];
      this.score += gate.points;
      events.push(gate);
    }
    return events;
  }
}
