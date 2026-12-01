import { createRequire } from 'module'; const { chromium } = createRequire('/opt/node22/lib/node_modules/')('playwright');
const base = process.argv[2], N = +process.argv[3] || 3;
const browser = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
for (let k = 0; k < N; k++) { const ctx = await browser.newContext({ viewport: { width: 1000, height: 600 }, deviceScaleFactor: 1 }); const p = await ctx.newPage();
  await p.goto(base + '/glasgow-subway/tools/test_sim.html?pr=1&aa=0&mode=explore&station=hillhead&diff=easy');
  await p.waitForFunction(() => window.__sim && __sim.mode(), null, { timeout: 120000 }); await p.evaluate(() => __sim.loop(false)); await p.evaluate(() => __sim.render());
  const r = await p.evaluate(() => { const a = __sim.bagAudit(); const c = __sim.sim.crowd; const ch = c.chars.find((x) => x.id === 'man_kilt_casual'); const f = ch && c._bagFit(ch); return { strapless: a.strapless, kilt: f && { ok: f.ok, n: f.strapN, long: f.longHair } }; });
  console.log(k, JSON.stringify(r)); await ctx.close(); }
await browser.close();
