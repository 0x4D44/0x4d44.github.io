// Chrome must be closed over CDP (Browser.close) before any kill. Killed outright, by SIGKILL or even SIGTERM, macOS
// Chrome leaves its ~2.4 GB code_sign_clone behind in /private/var/folders/.../X: 763 had piled up by 3 Dec 2026.
import test from 'node:test';
import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { quitChrome } from '../evidence.mjs';

// A stand-in browser: prints "up", and "closed" when told to close (the fake CDP below delivers that as SIGUSR2).
const browser = async ignoreClose => {
  const c = spawn(process.execPath, ['-e', `process.on('SIGUSR2', () => { ${ignoreClose ? '' : "process.stdout.write('closed'); process.exit(0);"} }); setInterval(() => {}, 1000); process.stdout.write('up');`],
    { detached: true, stdio: ['ignore', 'pipe', 'ignore'] });
  let out = ''; c.stdout.on('data', d => { out += d; });
  while (!out.includes('up')) await new Promise(r => setTimeout(r, 20));
  return { c, out: () => out };
};
const fakeCdp = (c, sent) => ({ send(method) { sent.push(method); if (method === 'Browser.close') process.kill(c.pid, 'SIGUSR2'); return new Promise(() => {}); } });

test('quitChrome closes the browser over CDP and does not kill it', { skip: process.platform === 'win32' }, async () => {
  const { c, out } = await browser(false), sent = [];
  await quitChrome(c, fakeCdp(c, sent));
  assert.deepEqual(sent, ['Browser.close']);
  assert.equal(out(), 'upclosed');
  assert.equal(c.exitCode, 0);
  assert.equal(c.signalCode, null);
});

test('quitChrome still kills a browser that does not close', { skip: process.platform === 'win32' }, async () => {
  const { c } = await browser(true), sent = [];
  await quitChrome(c, fakeCdp(c, sent), 300);
  assert.deepEqual(sent, ['Browser.close']);
  assert.equal(c.signalCode, 'SIGKILL');
});

test('quitChrome kills a browser it has no CDP link to', { skip: process.platform === 'win32' }, async () => {
  const { c } = await browser(true);
  await quitChrome(c, undefined, 300);
  assert.equal(c.signalCode, 'SIGKILL');
});
