// Kinning Park riders audit, repeated: node kp.mjs <base> <n>
import { createRequire } from 'module'; const { chromium } = createRequire('/opt/node22/lib/node_modules/')('playwright');
const base = process.argv[2], N = +process.argv[3] || 6;
const browser = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
let flagged = 0;
for (let k = 0; k < N; k++) {
  const ctx = await browser.newContext({ viewport: { width: 1000, height: 600 }, deviceScaleFactor: 1 }); const p = await ctx.newPage();
  await p.goto(base + '/glasgow-subway/tools/test_sim.html?pr=1&aa=0&mode=explore&station=kinning-park&line=outer');
  await p.waitForFunction(() => window.__sim && __sim.mode(), null, { timeout: 120000 }); await p.evaluate(() => __sim.loop(false));
  const r = await p.evaluate(() => { const s = __sim.sim; let n = 0; while (!(s.bg.sh && s.bg.sh.state === 'dwell') && n++ < 20000) { s.tick(0.1); s.sync(0.05); }
    const bad = new Set(); let first = null;
    for (let i = 0; i < 80; i++) { s.tick(0.05); s.sync(0.05); { const a = __sim.peopleAudit(); for (const b of a.bad) { const t = typeof b === 'string' ? b : JSON.stringify(b); if (!bad.size && i === 19) first = t; bad.add(t.slice(0, 160)); } } }
    const a = __sim.peopleAudit(); return { atE2e: first, bad: [...bad] }; });
  if (r.bad.length) flagged++;
  console.log(k, r.bad.length ? 'BAD' : 'ok', r.atE2e ? '(e2e moment)' : '', r.bad.slice(0, 4).join(' | '));
  await ctx.close();
}
console.log('flagged', flagged, 'of', N); await browser.close();
