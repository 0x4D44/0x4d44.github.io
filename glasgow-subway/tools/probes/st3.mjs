// every-frame people audit at a station: node st.mjs <base> <station> <seconds> [runs]
import { createRequire } from 'module'; const { chromium } = createRequire('/opt/node22/lib/node_modules/')('playwright');
const [base, st, secs] = [process.argv[2], process.argv[3], +process.argv[4] || 130]; const Q = st.includes("=") ? st : `mode=explore&station=${st}&line=outer`, N = +process.argv[5] || 1;
const browser = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
for (let k = 0; k < N; k++) {
  const ctx = await browser.newContext({ viewport: { width: 1000, height: 600 }, deviceScaleFactor: 1 }); const p = await ctx.newPage();
  await p.goto(base + `/glasgow-subway/tools/test_sim.html?pr=1&aa=0&${Q}`);
  await p.waitForFunction(() => window.__sim && __sim.mode(), null, { timeout: 120000 }); await p.evaluate(() => __sim.loop(false));
  const r = await p.evaluate((secs) => { const s = __sim.sim, ev = {}; const n = Math.round(secs / 0.05);
    const crowds = () => [[s.crowd, s.activeStation && s.activeStation.info.PY, 'plat'], ...Object.values(s.views).map((tv) => [tv.saloon, null, 'car'])];
    for (let i = 0; i < n; i++) { s.tick(0.05); s.sync(0.05);
      for (const [cr, py, tag] of crowds()) { if (!cr || !cr.people || !cr.bodyOf) continue; for (const p of cr.people) { if (!p.obj || p.hidden || !p.obj.visible) continue; if (tag === 'car' && p.rootOff) { const ro = Math.hypot(p.rootOff.x, p.rootOff.z); if (ro > 0.45) { const k2 = 'ROOTOFF:' + p.char.id; const e = ev[k2] || (ev[k2] = { first: i, last: i, max: 0, n: 0, slide: 0, st: '' }); e.n++; if (ro * 100 > e.max) { e.max = Math.round(ro * 100); e.st = 'x=' + p.x.toFixed(2) + ' @' + i; } } } if (p.state === 'sit' || p.stair) continue;
        let b; try { b = cr.bodyOf(p); } catch (e) { continue; } const fl = py != null ? py : (s.views && Object.values(s.views)[0].info ? null : null); const floor = tag === 'plat' ? py : p.y; if (floor == null) continue; const fe = b.foot - floor;
        const key = tag + ':' + p.char.id; const mv = p._lx != null ? Math.hypot(p.x - p._lx, p.z - p._lz) : 0; p._lx = p.x; p._lz = p.z;
        if (fe > 0.1) { const e = ev[key] || (ev[key] = { first: i, last: i, max: 0, n: 0, slide: 0, st: '' }); e.last = i; e.n++; if (fe * 100 > e.max) { e.max = Math.round(fe * 100); e.st = p.state + '/' + (p.mode || '') + (p.fadeEnd && cr._clock < p.fadeEnd ? '/fade' : '') + (p.tween ? '/tween' : '') + ' @' + i; } e.slide += mv; } } } }
    return ev; }, secs);
  const rows = Object.entries(r).filter(([k, e]) => e.max >= 10 || k.startsWith('ROOTOFF')).map(([k, e]) => `${k} max ${e.max} cm frames ${e.n} slide ${e.slide.toFixed(2)} ${e.st}`);
  console.log('run', k, rows.length ? rows.join(' | ') : 'clean');
  await ctx.close();
}
await browser.close();
