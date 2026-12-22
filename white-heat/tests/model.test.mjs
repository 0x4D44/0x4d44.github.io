import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import "../model.js";
const M = globalThis.WHModel, dir = new URL("../", import.meta.url), read = (f) => readFileSync(new URL(f, dir), "utf8");
const near = (a, b, tol) => assert.ok(Math.abs(a - b) <= tol, `${a} is not within ${tol} of ${b}`);

test("the horizon trend is METR's: 3.61 months a doubling, 200 hours in July 2027", () => {
  near(M.trendAt(M.TREND.from + M.TREND.months / 12) / M.trendAt(M.TREND.from), 2, 1e-9);
  near(M.trendAt(M.TREND.to), M.TREND.b, M.TREND.b * .02);
  let t = 2027; while (M.trendAt(t) < 12000) t += 1 / 365; near(t, 2027.55, .05);
});
test("horizon points are in order and inside their intervals", () => {
  for (const [i, d] of M.HORIZON.entries()) { assert.ok(d.lo < d.min && d.min < d.hi, d.name); if (i) assert.ok(d.t >= M.HORIZON[i - 1].t, d.name); }
});
test("the pile fizzles, ignites and detonates where the slide says it does", () => {
  assert.equal(M.verdict(M.pileFirstYear(1.2, 8, 11)), "Ignition"); assert.equal(M.verdict(M.pileFirstYear(.4, 2, 11)), "Fizzle"); assert.equal(M.verdict(M.pileFirstYear(3.6, 32, 16)), "Detonation");
  for (const H of [6, 11, 16]) assert.ok(M.pileFirstYear(3.6, 32, H) <= H, "progress never passes the physical limit");
});
test("numbers quoted on slides", () => {
  assert.equal(15 ** 6, 11390625);                                   // eleven million times
  assert.equal(Math.floor(M.DOUBLINGS), 44);                         // the whole Sun
  assert.ok(Math.log2(M.EARTH_SUN_W / M.HUMAN_W) > 13 && Math.log2(M.EARTH_SUN_W / M.HUMAN_W) < 14);
  near(40 / M.researchRate(1e6, 50), 25, 1);                         // a career every 25 seconds
  near(224000 / 15 / 3600, 4.148, .01); near(15 * 365.25 / 14, 391, 1); // the lamps
  assert.equal(M.monthYear(M.replay(1928.70)), "May 2028");
  near((1945.54 - 1938.96) / 10 * 12, 8, .2);                        // atom to bomb, eight months
  assert.equal(new Date(Date.UTC(2035, 9, 9)).getUTCDay(), 2);       // a real Tuesday
});
test("page, heat scale and catalog agree", () => {
  const html = read("index.html"), deck = read("deck.js"), ids = [...html.matchAll(/<section class="s[^"]*" id="([a-z]+)"/g)].map(m => m[1]);
  assert.equal(ids.length, 22); assert.deepEqual([...deck.matchAll(/^ {4}\["([a-z]+)", -?\d+,/gm)].map(m => m[1]), ids);
  assert.ok(html.includes('src="/almanac-back.js"')); assert.equal(html.split('<aside class="notes">').length - 1, 22);
  const w = {}; new Function("window", read("../data.js"))(w); assert.ok(w.ESSAYS.some(e => e.slug === "white-heat")); assert.ok(w.COLLECTIONS.some(c => c.slugs.includes("white-heat")));
  assert.ok(read("../index.html").includes('id="ill-white-heat"'));
});
