# ALM-BUG-FLU-00025 — mdbench browser test leaks headless Chrome and its temp profile when a run ends early

- **State:** Fixed
- **Priority:** Should
- **Severity:** Low
- **Area:** mdbench/tests/browser.test.mjs
- **Raised:** 2026-11-20T14:23:36Z
- **Discovery source:** Agent
- **Owner:** deltic:manual
- **Owner role:** verify
- **Owner run:** verify-20261212T091218Z-523bf5e3
- **Owner host:** flux
- **Owner branch:** task/bug-ALM-BUG-FLU-00025-run-verify-20261212T091218Z-523bf5e3
- **Owner base:** efea52198d145e506214cabf727f2288bb7078bb
- **Owner fingerprint:** sha256:8fde52c15b0c655e4c6dc35e06d6190e49c1d8ae10c0737dd78ef294388a4b70
- **Owner since:** 2026-12-12T09:12:18Z
- **Owner until:** 2026-12-12T13:12:18Z
- **Owner session:** flux/ac9395f7-250a-4d76-8476-8fcc4c32da3e (run verify-20261212T091218Z-523bf5e3)
- **Verify retry after:** -
- **Held branch:** -
- **Legacy fixed run:** -
- **Attempts:** fix=0, doubt=0, indeterminate=0
- **State history:** Open (2026-11-20T14:23:36Z, raised via `deltic bugs new --land` model=claude-opus-5-5@medium) -> Fixed (2026-12-11T18:16:44Z, deltic:auto role=fix run=fix-20261211T181405Z-38da9b3f branch=task/bug-ALM-BUG-FLU-00025-run-fix-20261211T181405Z-38da9b3f code=6b7546b76c21c64b6ff6b4a6464c94df7f0693b2 gate=manual)

## Observation

The mdbench site browser test leaves its headless Chrome running whenever a run ends early, so aborted runs leak a browser per run.

Observed (flux, 2026-11-20 14:22Z): four headless Chrome launchers with `--user-data-dir=$TMPDIR/mdbench-*` and remote-debugging ports 53820-53937, parent PID 1, about 18.6 h old (started about 19:44Z on 2026-11-19), each with its helper and renderer processes. No test was running. FLUX found them; they were closed by launcher PID. A normal, passing run (2026-11-20 10:37Z) left nothing behind.

Where: `mdbench/tests/browser.test.mjs` (run by `npm run test:mdbench`) spawns Chrome with `detached: true` in its own process group (line 73). `cleanup()` (line 74: kill the group, close the server, remove the profile) runs only on two paths: Chrome failing to start (line 78) and the normal end (line 137). Any other exit skips it: an exception or rejected promise after start (a CDP call, the WebSocket, a page evaluation), or the node process being killed by a timeout or Ctrl-C. Because Chrome is detached, it outlives node, and the temp profile is left too.

Expected: every exit path after Chrome starts (throw, rejection, SIGINT/SIGTERM) closes Chrome's process group and removes the profile, e.g. try/finally around the page loop plus signal and exit handlers.

Evidence fingerprint: `manual:v1:mdbench-browser-test-leaks-headless-chrome-and--58465bcef91dbba3`


## Fix


browser.test.mjs spawned Chrome with detached: true but only called cleanup()
on startup timeout or normal completion, so any post-start throw/rejection or
SIGTERM/SIGINT/SIGHUP leaked the Chrome process group and its mdbench-*
profile directory.

- mdbench/tests/browser.test.mjs: add idempotent cleanupSync() (closes socket,
  SIGKILLs -chrome.pid, closes HTTP server, rmSync profile), hook exit/SIGINT/
  SIGTERM/SIGHUP immediately after spawn, wrap all post-spawn CDP/page work in
  try/finally, and honour CHROME_PATH first when set.
- mdbench/tests/browser-cleanup.test.mjs + package.json (test:mdbench):
  regression test spawning browser.test.mjs against a fake Chrome stub (with
  child helper) verifying both SIGTERM and post-start WebSocket rejection reap
  leader + helper PIDs and leave zero mdbench-* dirs. Observed failing before
  fix (SIGTERM leaked launcher PID), passing 16/16 + 21/21 real Chrome loads
  after fix.

Co-Authored-By: Gemini 4 Neon <noreply@google.com>
Deltic-Lane-Tip: 82bff76742b6104557e9d6818c2168623b59ead0

## Notes
