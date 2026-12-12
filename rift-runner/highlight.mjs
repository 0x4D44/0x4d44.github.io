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
