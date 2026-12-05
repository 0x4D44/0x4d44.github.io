// Expressions beyond the smile: talking, laughing and frowning (user report: "the people don't express any emotion - smiles, frowns, people chatting,
// laughing"). The face has three morph targets on the skin (smile.js builds them): the smile, the jaw dropped (the mouth open) and a frown (the brows
// drawn down and in, the corners of the mouth pulled down). This file is the when and how much of them, as plain maths, unit-tested (expr.test.mjs):
//   speechStep  - a talker's mouth: syllables at 4-6 a second, of varied size, in phrases with breaths between
//   moodStep    - one person's open mouth and frown, from what they are doing (talking, laughing, listening, pressed into, on a phone, waiting long)
//   chatStep    - a conversation between two people standing or sitting together: who is talking, the listener's nods, and now and then a shared laugh
// The research it follows: syllable rate in conversation is ~4-5 Hz (Jacewicz et al. 2009); jaw opening in speech is a few mm on most syllables, up to
// ~1 cm on open vowels; turns in casual talk run a few seconds with short gaps (~0.2 s, Stivers et al. 2009); listeners give back-channel nods every few
// seconds; laughter in conversation is mostly shared, and comes more often from the one talking (Provine 1993).

export const EXPR = {
  sylMin: 4.0, sylMax: 6.0,        // syllables a second
  ampMin: 0.25, ampMax: 1.0,       // how open on a syllable (1 = the morph's full drop, ~8 mm on an adult)
  phraseMin: 1.2, phraseMax: 3.2,  // s of speech between breaths
  breathMin: 0.25, breathMax: 0.7, // s of breath
  turnMin: 2.0, turnMax: 6.5,      // s that one of a pair talks before the other answers
  gapMin: 0.15, gapMax: 0.6,       // s between turns
  laughChance: 0.18,               // at the end of a turn, the chance that both laugh
  nodEvery: 2.6,                   // s, on average, between a listener's nods
  chatShare: 0.55,                 // the share of pairs, standing or sitting together, who talk
  chatLifeMin: 25, chatLifeMax: 120, // s that a conversation lasts before a lull
  lullMin: 8, lullMax: 30,         // s of quiet before they might talk again
  grumpShare: 0.3,                 // the share of people who frown now and then while they wait
  frownEveryMin: 12, frownEveryMax: 50, frownForMin: 2.5, frownForMax: 7,
  pressFrown: 0.55,                // how far someone frowns while the player presses in on them
  laughOpen: 0.55, laughHz: 4.6,   // a laugh's mouth: open, and shaking at the laugh's rate
};

const between = (rng, a, b) => a + rng() * (b - a);

/** One talker's mouth. s: state ({} to start), on: talking now. Returns how open the mouth is, 0..1. When on is false it closes within a tenth of a second. */
export function speechStep(s, dt, rng, on) {
  if (s.ph == null) { s.ph = 0; s.rate = between(rng, EXPR.sylMin, EXPR.sylMax); s.amp = between(rng, EXPR.ampMin, EXPR.ampMax); s.phrase = between(rng, EXPR.phraseMin, EXPR.phraseMax); s.breath = 0; s.o = 0; }
  let want = 0;
  if (on) {
    if (s.breath > 0) s.breath -= dt;
    else {
      s.phrase -= dt; if (s.phrase <= 0) { s.breath = between(rng, EXPR.breathMin, EXPR.breathMax); s.phrase = between(rng, EXPR.phraseMin, EXPR.phraseMax); }
      s.ph += dt * s.rate; if (s.ph >= 1) { s.ph -= Math.floor(s.ph); s.rate = between(rng, EXPR.sylMin, EXPR.sylMax); s.amp = between(rng, EXPR.ampMin, EXPR.ampMax); }
      want = s.amp * Math.sin(Math.PI * s.ph) ** 2;   // each syllable opens and closes (a consonant between)
    }
  }
  const k = 1 - Math.exp(-(want > s.o ? 30 : 22) * dt); s.o += (want - s.o) * k; if (s.o < 1e-3 && !want) s.o = 0;
  return s.o;
}

/** One person's open mouth and frown. m: state ({} to start; m.grump is fixed on the first call), ctx:
 *   talking, laughing (0..1, how far through a laugh, or 0), smile (0..1, the smile they have now), press (being pressed into by the player),
 *   phone (on a phone), busy (walking or boarding)
 *  Returns { open, frown }, each 0..1. */
export function moodStep(m, dt, rng, ctx = {}) {
  if (m.grump == null) { m.grump = rng() < EXPR.grumpShare ? between(rng, 0.35, 0.7) : between(rng, 0, 0.25); m.frT = between(rng, 2, EXPR.frownEveryMax); m.frOn = false; m.fr = 0; m.sp = {}; m.lp = 0; }
  // the mouth: talking, or a laugh (which shakes it open), or closed
  let open = speechStep(m.sp, dt, rng, !!ctx.talking && !ctx.laughing);
  if (ctx.laughing > 0) { m.lp += dt; open = Math.max(open, EXPR.laughOpen * Math.sin(Math.PI * Math.min(1, ctx.laughing * 1.15)) * (0.6 + 0.4 * Math.abs(Math.sin(m.lp * EXPR.laughHz * Math.PI)))); } else m.lp = 0;
  // the frown: now and then while they wait (more for some people than others), on a phone a little more often, and while the player presses in
  m.frT -= dt * (ctx.phone ? 1.6 : 1);
  if (m.frT <= 0) { m.frOn = !m.frOn && !ctx.busy && m.grump > 0.05; m.frT = m.frOn ? between(rng, EXPR.frownForMin, EXPR.frownForMax) : between(rng, EXPR.frownEveryMin, EXPR.frownEveryMax) * (1.4 - m.grump); }
  let want = m.frOn ? m.grump : 0; if (ctx.press) want = Math.max(want, EXPR.pressFrown); if (ctx.talking) want *= 0.5;
  want *= 1 - Math.min(1, (ctx.smile || 0) * 1.5);   // (a smile and a frown are not worn together)
  m.fr += (want - m.fr) * (1 - Math.exp(-(want > m.fr ? 4 : 1.8) * dt)); if (m.fr < 1e-3 && !want) m.fr = 0;
  return { open, frown: m.fr };
}

/** A conversation between two people. c: state ({} to start), rng. Returns { talk: [bool, bool], laugh: bool (start a shared laugh now), nod: [bool, bool] (start a
 *  nod now), over: bool (the conversation has run its course) }. Turns alternate with a short gap; the listener nods now and then. */
export function chatStep(c, dt, rng) {
  const out = { talk: [false, false], laugh: false, nod: [false, false], over: false };
  if (c.spk == null) { c.spk = rng() < 0.5 ? 0 : 1; c.t = between(rng, EXPR.turnMin, EXPR.turnMax); c.gap = 0; c.life = between(rng, EXPR.chatLifeMin, EXPR.chatLifeMax); c.nodT = between(rng, 0.8, EXPR.nodEvery * 2); }
  c.life -= dt; if (c.life <= 0) { out.over = true; return out; }
  if (c.gap > 0) { c.gap -= dt; return out; }
  out.talk[c.spk] = true; c.t -= dt;
  c.nodT -= dt; if (c.nodT <= 0) { out.nod[1 - c.spk] = true; c.nodT = between(rng, 0.5, 1.5) * EXPR.nodEvery * 1.5; }
  if (c.t <= 0) { if (rng() < EXPR.laughChance) out.laugh = true; c.spk = 1 - c.spk; c.t = between(rng, EXPR.turnMin, EXPR.turnMax); c.gap = between(rng, EXPR.gapMin, EXPR.gapMax) + (out.laugh ? 1.0 : 0); }
  return out;
}
