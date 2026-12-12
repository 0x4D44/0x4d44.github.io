import test from 'node:test';
import assert from 'node:assert/strict';
import { Flight, tracks, END } from './flight.mjs';

test('every score is playable with one lane change per beat and gets denser', () => {
  let count = 0;
  for (const track of tracks) {
    const run = new Flight(track);
    assert.ok(run.gates.length > count);
    count = run.gates.length;
    let previous = { beat: -2, lane: 0 };
    for (const gate of run.gates) {
      assert.ok(Number.isInteger(gate.beat) && gate.beat >= 0 && gate.beat < END);
      assert.ok([-1, 0, 1].includes(gate.lane));
      assert.ok(gate.beat - previous.beat >= Math.max(1, Math.abs(gate.lane - previous.lane)));
      run.steer(gate.lane);
      const hit = run.advance(gate.beat);
      assert.equal(hit.length, 1);
      assert.equal(hit[0].points, 100 * Math.min(4, 1 + Math.floor((run.hits - 1) / 8)));
      previous = gate;
    }
    assert.equal(run.longest, count);
    assert.equal(run.hits, count);
    assert.equal(run.score, 400 * count - 4800);
    assert.deepEqual(run.advance(END), []);
  }
});

test('crossing several beats in one frame scores each gate once, a miss ends a streak', () => {
  const run = new Flight(tracks[0]);
  // The lead-in begins in the middle and sends the pilot to a side next.
  const [first, second] = run.gates;
  assert.equal(first.lane, 0);
  assert.notEqual(second.lane, 0);
  assert.deepEqual(run.advance(-0.1), []);
  assert.deepEqual(run.advance(second.beat + .5).map(event => event.points), [100, 0]);
  assert.equal(run.streak, 0);
  assert.equal(run.longest, 1);
  assert.equal(run.hits, 1);
  assert.equal(run.score, 100);
  assert.deepEqual(run.advance(second.beat + .5), []);
  run.steer(-1);
  assert.equal(run.lane, -1);
  run.steer(-2);
  assert.equal(run.lane, -1);
});

test('the hit window forgives a slightly late turn, then closes exactly once', () => {
  const run = new Flight(tracks[1]);
  const first = run.gates[0];
  run.steer(1);
  assert.deepEqual(run.advance(first.beat), []);
  run.steer(0);
  assert.equal(run.advance(first.beat + .1)[0].points, 100);
  const next = run.gates[1];
  assert.equal(run.advance(next.beat + .35)[0].points, 0);
  run.steer(next.lane);
  assert.deepEqual(run.advance(next.beat + .36), []);
});
