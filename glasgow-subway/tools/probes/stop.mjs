// every-frame people audit at a station: node st.mjs <base> <station> <seconds> [runs]
import { createRequire } from 'module'; const { chromium } = createRequire('/opt/node22/lib/node_modules/')('playwright');
const [base, st, secs] = [process.argv[2], process.argv[3], +process.argv[4] || 130], N = +process.argv[5] || 1;
const browser = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
for (let k = 0; k < N; k++) {
  const ctx = await browser.newContext({ viewport: { width: 1000, height: 600 }, deviceScaleFactor: 1 }); const p = await ctx.newPage();
  await p.goto(base + `/glasgow-subway/tools/test_sim.html?pr=1&aa=0&mode=explore&station=${st}&line=outer`);
  await p.waitForFunction(() => window.__sim && __sim.mode(), null, { timeout: 120000 }); await p.evaluate(() => __sim.loop(false));
  const r = await p.evaluate((secs) => { const s = __sim.sim, ev = {}; const n = Math.round(secs / 0.05);
    ev.stops = []; ev.hard = 0; ev.stall = 0; const H = new Map();
    for (let i = 0; i < n; i++) { s.tick(0.05); s.sync(0.05); const cr = s.crowd; if (!cr || !cr.people) continue;
      for (const p of cr.people) { if (!p.obj || p.hidden) continue; const h = H.get(p) || []; const mv = p._lx != null ? Math.hypot(p.x - p._lx, p.z - p._lz) / 0.05 : 0; p._lx = p.x; p._lz = p.z; h.push(mv); if (h.length > 4) h.shift(); H.set(p, h);
        if (h.length >= 3 && h[h.length - 3] > 0.8 && h[h.length - 1] < 0.25 && (p.state === 'walk' || p.state === 'go' || p.paused)) ev.stops.push(p.char.id + '@' + i + ' ' + h.map((x) => x.toFixed(2)).join('>'));
        if (h.length >= 2 && (h[h.length - 2] - h[h.length - 1]) / 0.05 > 6) ev.hard++;
        if (p.tx != null && (p.state === 'walk' || p.state === 'go')) { p._stT = mv < 0.1 ? (p._stT || 0) + 0.05 : 0; if (Math.abs(p._stT - 3) < 0.026) ev.stall++; } } }
    return ev; }, secs);
  console.log('run', k, 'onestops', r.stops.length, 'hard', r.hard, 'stalls3s', r.stall, '|', r.stops.slice(0, 8).join(' ; '));
  await ctx.close();
}
await browser.close();
