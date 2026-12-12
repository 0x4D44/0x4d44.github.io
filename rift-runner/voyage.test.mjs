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

test('every course needs active steering and offers reachable pulse detours', () => {
  let count = 0;
  for (const track of tracks) {
    const { gates, radius } = new Voyage(track);
    assert.ok(gates.length > Math.max(60, count));
    count = gates.length;
    let turns = 0, forks = 0, bursts = 0;
    for (const [i, gate] of gates.entries()) {
      assert.ok([-1,0,1].includes(gate.lane) && gate.beat < END);
      if (i) {
        const gap = gate.beat - gates[i-1].beat;
        assert.ok(gap >= .5 && Number.isInteger(2 * gap));
        if (gap === .5) bursts++;
        if (Math.hypot(gate.x - gates[i-1].x, gate.y - gates[i-1].y) > radius) turns++;
      }
      if (!gate.fork) continue;
      forks++;
      assert.ok(Math.hypot(gate.x - gate.fork.x, gate.y - gate.fork.y) > radius * 2);
      for (const other of [gates[i-1], gates[i+1]]) {
        const time = Math.abs(gate.beat - other.beat) * 60 / track.bpm;
        assert.ok(Math.hypot(gate.fork.x - other.x, gate.fork.y - other.y) < 11 * time);
      }
    }
    assert.ok(turns >= gates.length * .85);
    assert.ok(forks >= 5 && bursts >= 3);
  }
});

test('a fork awards only one hoop, with a pulse required on the pink side', () => {
  for (const choice of ['gold', 'pink', 'early', 'late']) {
    const run = new Voyage(tracks[0]);
    assert.ok(run.gates.some(gate => gate.fork));
    for (const gate of run.gates) {
      if (!gate.fork) {
        run.aim(gate.x, gate.y);
        run.advance(gate.beat);
        continue;
      }
      const target = choice === 'gold' ? gate : gate.fork;
      run.aim(target.x, target.y);
      const before = run.score, value = 100 * run.multiplier;
      run.advance(gate.beat - .1);
      if (choice === 'early') assert.ok(run.pulse());
      run.advance(gate.beat + .06);
      if (choice === 'late') assert.ok(run.pulse());
      run.advance(gate.beat + .35);
      assert.equal(run.score - before, choice === 'gold' ? value : choice === 'pink' ? 0 : value * 4);
      assert.equal(run.shield, choice === 'pink' ? 4 : 5);
      assert.equal(run.jackpots, Number(choice === 'early' || choice === 'late'));
      break;
    }
  }
});

test('the demo takes every pink detour and preserves those choices on replay', () => {
  for (const track of tracks) {
    const run = demoVoyage(track);
    const forks = run.gates.filter(gate => gate.fork);
    assert.equal(run.jackpots, forks.length);
    const clip = new Highlight(run);
    for (const gate of forks) {
      assert.ok(gate.jackpot);
      if (gate.beat < clip.start || gate.beat >= clip.end) continue;
      clip.advance(gate.at);
      assert.ok(Math.hypot(clip.x-gate.fork.x, clip.y-gate.fork.y) <= gate.fork.radius);
    }
  }
});

test('four pulse hits repair one miss, including a late pulse, with no double count', () => {
  const run = new Voyage(tracks[0]);
  run.aim(5,3);
  run.advance(.5);
  assert.equal(run.shield, 4);
  for (const gate of run.gates.slice(1,5)) {
    run.aim(gate.x, gate.y);
    run.advance(gate.beat);
    assert.ok(run.pulse());
    assert.equal(run.pulse(), false);
  }
  assert.equal(run.shield, 5);
  assert.equal(run.pulses, 4);
  assert.equal(run.gates[4].repaired, true);
});

test('shield loss stops scoring at the fifth miss, practice can finish the chart', () => {
  const run = new Voyage(tracks[1]);
  run.aim(6,3.6);
  run.advance(30);
  assert.ok(run.failed);
  assert.equal(run.cursor, 5);
  assert.equal(run.shield, 0);
  run.practise();
  assert.ok(run.practice);
  run.advance(END);
  assert.equal(run.failed, false);
  assert.equal(run.cursor, run.gates.length);
});

test('holding carries a pulse along the linked hoops only while you keep steering', () => {
  for (const action of ['hold', 'release', 'miss']) {
    const run = new Voyage(tracks[0]);
    for (const gate of run.gates) {
      if (gate.beat > 64) break;
      const target = action === 'miss' && gate.beat === 61.5 ? { x:gate.x, y:gate.y-2 } : gate;
      run.aim(target.x,target.y);
      run.advance(gate.beat);
      if (gate.beat === 61) {
        assert.ok(run.pulse(2));
        run.release(action === 'release' ? 2 : 1);
      }
      run.advance(gate.beat + .19);
    }
    const chain = run.gates.filter(g => g.beat >= 61 && g.beat <= 64);
    assert.deepEqual(chain.map(g => g.points), action === 'hold' ? [800,800,800,800,400]
      : action === 'release' ? [800,400,400,400,400] : [800,0,100,100,100]);
    assert.equal(run.pulses, action === 'hold' ? 4 : 1);
  }
});
