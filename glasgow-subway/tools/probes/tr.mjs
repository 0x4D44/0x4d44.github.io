// trace a floating saloon rider: node tr.mjs <base> <maxRuns> <id>
import { createRequire } from 'module'; const { chromium } = createRequire('/opt/node22/lib/node_modules/')('playwright');
const base = process.argv[2], N = +process.argv[3] || 20, ID = process.argv[4] || 'boy_kilt';
const browser = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
for (let k = 0; k < N; k++) {
  const ctx = await browser.newContext({ viewport: { width: 1000, height: 600 }, deviceScaleFactor: 1 }); const p = await ctx.newPage();
  await p.goto(base + '/glasgow-subway/tools/test_sim.html?pr=1&aa=0&mode=explore&station=kinning-park&line=outer');
  await p.waitForFunction(() => window.__sim && __sim.mode(), null, { timeout: 120000 }); await p.evaluate(() => __sim.loop(false));
  const r = await p.evaluate((ID) => { const s = __sim.sim; let n = 0; const rows = []; let hit = false;
    const snap = (tag) => { for (const tv of Object.values(s.views)) { const sc = tv.saloon; if (!sc) continue; for (const q of sc.people) { if (!q.obj || q.char.id !== ID) continue; const b = sc.bodyOf(q);
      const fe = b.foot - (q.parent ? 0 : 0); rows.push([tag, tv.line, q.state, q.mode, +q.x.toFixed(3), +q.z.toFixed(3), +(q.yaw||0).toFixed(2), +b.foot.toFixed(3), !!q.tween && +(q.tween.t/q.tween.dur).toFixed(2), q.tween && q.tween.lin, !!q.gait, !!q.settleTurn, !!q.settleGait, q.static, q.rootOff ? +Math.hypot(q.rootOff.x, q.rootOff.z).toFixed(3) : null, q.fadeEnd && sc._clock < q.fadeEnd, q.lod, +(q.yOff||0).toFixed(3), q.gait && q.gait.g ? q.gait.g.feet.map((f) => f.mode).join('/') : '' ].join(' ')); } } };
    while (!(s.bg.sh && s.bg.sh.state === 'dwell') && n++ < 20000) { s.tick(0.1); s.sync(0.05); if (n % 2 == 0) snap('pre' + n); }
    for (let i = 0; i < 80; i++) { s.tick(0.05); s.sync(0.05); snap('f' + i); const a = __sim.peopleAudit(); if (a.bad.some((b) => String(b).includes(ID) && /levitat/.test(b))) { hit = true; rows.push('BAD ' + a.bad.filter((b) => String(b).includes(ID)).join('|')); } }
    return { hit, rows }; }, ID);
  await ctx.close();
  if (r.hit) { console.log('run', k); console.log(r.rows.slice(-160).join('\n')); break; } else console.log(k, 'clean');
}
await browser.close();
