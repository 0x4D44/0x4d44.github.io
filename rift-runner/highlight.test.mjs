import test from 'node:test';
import assert from 'node:assert/strict';
import { END, Flight, tracks } from './flight.mjs';
import { Highlight, demoFlight } from './highlight.mjs';

test('highlights find the highest-scoring eight bars, keeping misses and turns', () => {
  const run = new Flight(tracks[2]);
  for (const gate of run.gates) {
    run.advance(gate.beat - .6);
    const hit = gate.beat >= 48 && gate.beat < 80 && gate.beat !== 60;
    run.steer(hit ? gate.lane : gate.lane === 1 ? 0 : 1);
    run.advance(gate.beat + .3);
  }
  const clip = new Highlight(run);
  assert.equal(clip.start, 48);
  assert.equal(clip.end, 80);
  const notes = clip.advance(clip.start + .35);
  assert.equal(notes[0].lane, clip.lane);
  assert.equal(notes[0].points, 100);
  assert.deepEqual(clip.advance(clip.start + .41), []);
  assert.equal(clip.lane, 0);
  assert.ok(clip.advance(clip.end - .01).some(note => note.points === 0));
  assert.equal(clip.score, run.score);
});

test('demo flies all three charts without help and playback keeps the original total', () => {
  for (const track of tracks) {
    const run = demoFlight(track);
    assert.equal(run.hits, run.gates.length);
    const replay = new Highlight(run);
    assert.equal(replay.start % 4, 0);
    assert.equal(replay.end - replay.start, 32);
    assert.ok(replay.end <= END);
    replay.advance(END);
    assert.equal(replay.score, run.score);
  }
});
