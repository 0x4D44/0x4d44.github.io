import { test } from 'node:test';
import assert from 'node:assert/strict';
import { EXPR, speechStep, moodStep, chatStep } from './expr.js';

const seeded = (s) => () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; };

test('speech: the mouth moves at a syllable rate, with breaths, and closes when the talk stops', () => {
  const rng = seeded(7), s = {}, dt = 1 / 60; let peaks = 0, prev = 0, rising = false, closedRuns = 0, run = 0, max = 0;
  for (let i = 0; i < 60 * 20; i++) { const o = speechStep(s, dt, rng, true); max = Math.max(max, o); if (o > prev) rising = true; else if (rising && o < prev) { peaks++; rising = false; } prev = o; if (o < 0.03) run++; else { if (run > 12) closedRuns++; run = 0; } }
  const rate = peaks / 20; assert.ok(rate > 2.5 && rate < 6.5, 'syllables a second ' + rate);
  assert.ok(max > 0.5 && max <= 1, 'opens ' + max);
  assert.ok(closedRuns >= 4, 'breaths between phrases ' + closedRuns);
  let o = 1; for (let i = 0; i < 12; i++) o = speechStep(s, dt, rng, false); assert.ok(o < 0.05, 'closes ' + o);
});

test('mood: a frown comes and goes for the grumpy, never with a smile, and a press brings one', () => {
  const rng = seeded(3), dt = 1 / 30; let grumpy = null;
  for (let k = 0; k < 40 && !grumpy; k++) { const m = {}; moodStep(m, dt, rng); if (m.grump > 0.3) grumpy = m; }
  assert.ok(grumpy, 'some people are grumpy');
  let on = 0; for (let i = 0; i < 30 * 300; i++) if (moodStep(grumpy, dt, rng).frown > 0.2) on++;
  assert.ok(on > 30 * 5 && on < 30 * 200, 'frowns some of the time ' + on / 30);
  for (let i = 0; i < 30 * 5; i++) assert.ok(moodStep(grumpy, dt, rng, { smile: 0.9 }).frown < 0.95 * EXPR.pressFrown || i < 60);
  const m = {}; moodStep(m, dt, rng); m.grump = 0; let f = 0; for (let i = 0; i < 60; i++) f = moodStep(m, dt, rng, { press: true }).frown; assert.ok(f > 0.4, 'pressed ' + f);
  for (let i = 0; i < 120; i++) f = moodStep(m, dt, rng, {}).frown; assert.ok(f < 0.05, 'lets go ' + f);
});

test('mood: a laugh opens the mouth and shakes it', () => {
  const rng = seeded(5), m = {}, dt = 1 / 60; let lo = 1, hi = 0;
  for (let i = 0; i < 50; i++) { const u = i / 60; const o = moodStep(m, dt, rng, { laughing: Math.max(0.01, u) }).open; if (i > 15) { lo = Math.min(lo, o); hi = Math.max(hi, o); } }
  assert.ok(hi > 0.4 && hi - lo > 0.1, hi + ' ' + lo);
});

test('chat: turns alternate, both talk, the listener nods, laughs are rare, and it ends', () => {
  const rng = seeded(11), c = {}, dt = 1 / 30; const t = [0, 0]; let both = 0, nods = 0, laughs = 0, switches = 0, last = -1, over = false, n = 0;
  for (; n < 30 * 400 && !over; n++) { const o = chatStep(c, dt, rng); if (o.over) { over = true; break; } if (o.talk[0]) t[0]++; if (o.talk[1]) t[1]++; if (o.talk[0] && o.talk[1]) both++;
    const s = o.talk[0] ? 0 : o.talk[1] ? 1 : -1; if (s >= 0 && s !== last) { if (last >= 0) switches++; last = s; } if (o.nod[0] || o.nod[1]) nods++; if (o.laugh) laughs++; }
  assert.ok(over, 'ends'); const secs = n / 30;
  assert.equal(both, 0); assert.ok(t[0] > 0 && t[1] > 0);
  assert.ok(switches >= secs / (EXPR.turnMax + 1) - 1, 'turns ' + switches + ' in ' + secs);
  assert.ok(nods >= 2, 'nods ' + nods); assert.ok(laughs <= switches, 'laughs ' + laughs);
});
