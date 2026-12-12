import test from 'node:test';
import assert from 'node:assert/strict';
import { END, tracks } from './flight.mjs';
import { Voyage, course, demoVoyage } from './voyage.mjs';
import { Highlight } from './highlight.mjs';

test('the three worlds can be flown by hand without a pulse', () => {
  for (const [act, track] of tracks.entries()) {
    const run = new Voyage(track);
    let prev = { beat: -1, x: 0, y: 0 };
    for (const gate of run.gates) {
      const seconds = (gate.beat - prev.beat) * 60 / track.bpm;
      assert.ok(Math.hypot(gate.x - prev.x, gate.y - prev.y) < 12 * seconds);
      assert.ok(Math.abs(gate.x) < 6 && Math.abs(gate.y) < 3.6);
      assert.ok(course(gate.beat, act)[1] + gate.y > 3);
      run.aim(gate.x, gate.y);
      run.advance(gate.beat);
      prev = gate;
    }
    assert.equal(run.hits, run.gates.length);
    assert.equal(run.longest, run.hits);
  }
});

test('pulse doubles a hit only once, early and late, never between gates', () => {
  const run = new Voyage(tracks[0]);
  assert.equal(run.pulse(), false);
  run.advance(-.1);
  assert.ok(run.pulse());
  run.advance(.05);
  assert.equal(run.score, 200);
  assert.equal(run.pulse(), false);
  run.aim(run.gates[1].x, run.gates[1].y);
  run.advance(4.08);
  assert.equal(run.score, 300);
  assert.ok(run.pulse());
  assert.equal(run.score, 400);
  assert.equal(run.pulse(), false);
  run.aim(-6, -3.6);
  run.advance(8.5);
  assert.equal(run.hits, 2);
  assert.equal(run.streak, 0);
});

test('the flight recorder preserves the path, notes and pulse points across frame rates', () => {
  for (const track of tracks) {
    const run = demoVoyage(track);
    assert.equal(run.hits, run.gates.length);
    assert.ok(run.pulses > 0);
    const replay = new Highlight(run);
    const point = run.path.find(p => p.beat > replay.start + 3);
    replay.advance(point.beat);
    assert.equal(replay.x, point.x);
    assert.equal(replay.y, point.y);
    replay.advance(END);
    assert.equal(replay.score, run.score);
  }
});
