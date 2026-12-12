export const END = 128;

// Each row is four bars. C is the centre lane, a dot is a rest.
export const tracks = [
  { name: 'Solar Bloom', level: 'Easy', bpm: 108, chart: [
    'C...L...C...R...', 'C.L.C.R.C.R.C.L.', 'C.LC..R.C.RC..L.', 'C.L.R.C.L.C.R.C.',
    'L...C...R.C.L.C.', 'R.C.L.C.RC..L.C.', 'R.C.LC..R.C.L.C.', 'R.CL..C.R.C.L.C.',
  ] },
  { name: 'Ion Storm', level: 'Normal', bpm: 126, chart: [
    'C.R.C.L.C.R.L.C.', 'R.CLC.R.C.LCR.C.', 'L.CR.CL.C.RCL.C.', 'RCL.C.RCL.C.R.C.',
    'L..CR..CL..CR.C.', 'L.CRC.LCL.CRC.L.', 'CRCL.CLCR.CLC.R.', 'CLCR.CLC.RCL.RC.',
  ] },
  { name: 'Event Horizon', level: 'Hard', bpm: 144, chart: [
    'CLCR.CRC.L.CRC.L', 'CRCL.CLC.R.CLC.R', 'CLCRC.L.CRCLC.R.', 'LC.RCLCR.CLCR.C.',
    'L..CR.CL..R.C.LC', 'RCL.CRCLC.RCL.C.', 'RCLCR.C.LCRCL.C.', 'RCLCRCL.CRC.LCRC',
  ] },
];

export class Flight {
  lane = 0;
  beat = -4;
  gates = [];
  turns = [];
  cursor = 0;
  score = 0;
  hits = 0;
  streak = 0;
  longest = 0;

  constructor(track, gates) {
    this.track = track;
    if (gates) {
      this.gates = gates;
      return;
    }
    [...track.chart.join('')].forEach((note, beat) => {
      if (note !== '.') this.gates.push({ beat, lane: 'LCR'.indexOf(note) - 1 });
    });
  }

  get multiplier() {
    return Math.min(4, 1 + Math.floor(this.streak / 8));
  }

  steer(lane) {
    const target = Math.max(-1, Math.min(1, lane));
    if (this.lane === target) return;
    this.lane = target;
    this.turns.push({ beat: this.beat, lane: target });
  }

  inside(gate) {
    return this.lane === gate.lane;
  }

  judge(gate, hit) {
    gate.points = hit ? 100 * this.multiplier : 0;
    this.score += gate.points;
    this.streak = hit ? this.streak + 1 : 0;
    this.hits += hit ? 1 : 0;
    this.longest = Math.max(this.longest, this.streak);
    gate.streak = this.streak;
    gate.at = this.beat;
  }

  advance(beat) {
    this.beat = beat;
    const events = [];
    while (!this.failed && this.gates[this.cursor]?.beat <= beat) {
      const gate = this.gates[this.cursor];
      const hit = this.inside(gate);
      // Give a late turn 100 ms without delaying notes played on time.
      if (!hit && beat - gate.beat < this.track.bpm / 600) break;
      this.judge(gate, hit);
      events.push(gate);
      this.cursor++;
    }
    return events;
  }
}
