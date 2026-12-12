# ALM-BUG-FLU-00016 — kings-cross mutation-harness test 'leader finishes by itself' flakes under load: helper pid alive

- **State:** Closed
- **Priority:** Should
- **Severity:** Low
- **Area:** kings-cross-tools
- **Raised:** 2026-11-10T17:30:33Z
- **Discovery source:** Agent
- **Owner:** -
- **Owner role:** -
- **Owner run:** -
- **Owner host:** -
- **Owner branch:** -
- **Owner base:** -
- **Owner fingerprint:** -
- **Owner since:** -
- **Owner until:** -
- **Verify retry after:** -
- **Held branch:** -
- **Legacy fixed run:** -
- **Attempts:** fix=0, doubt=0, indeterminate=0
- **State history:** Open (2026-11-10T17:30:33Z, raised via `deltic bugs new --land` model=claude-opus-5-5@medium) -> Fixed (2026-12-11T18:24:14Z, deltic:auto role=fix run=fix-20261211T181933Z-9e26326e branch=task/bug-ALM-BUG-FLU-00016-run-fix-20261211T181933Z-9e26326e code=c71fb05be9c833593b09b82567367f3f671c0d0d gate=manual) -> Closed (2026-12-12T09:12:42Z, deltic:manual role=verify run=verify-20261212T091214Z-9c6e0fd3 verified_fix_run=fix-20261211T181933Z-9e26326e verdict=close)

## Observation

kings-cross-src/tools/tests/mutation-harness.test.mjs:336, "a tree whose leader finishes by itself does not leave its helpers behind", fails intermittently under the full suite on a loaded machine, and passes when its file runs alone.

Observed, 2026-11-10:
- The 170/158 worker ran the full suite twice through the lead's niced runner (nice 19, --test-concurrency=2), on a branch that touches only train-scotrail-dmu.ts and its test. Both runs gave 2,935 tests, 2,934 pass, with the same single failure: one helper pid was still alive when the assertion checked.
- The same file run alone passed 13 of 13.
- Earlier today the lead saw the same test flake on other lanes. Several lead lanes in the same window ran the full suite green, so it is intermittent.
- FLUX is a shared host, with load averages of 25–45 on 18 CPUs during the day.

Inference, not yet shown: the test checks that the helpers are gone at a fixed point after the leader exits. Under load, or at nice 19, the reaping happens later than the check allows, so the test fails without any defect in the harness.

Fix: make the check wait on the helpers' exit, bounded by a timeout that fails clearly. Don't widen it until it passes. Or show that the harness really leaves helpers alive under load, and fix the reaping. Either way, prove it by running the file under synthetic CPU load until it fails on the old code and passes on the new.

Evidence fingerprint: `manual:v1:kings-cross-mutation-harness-test-leader-finish-9147df79b883df15`


## Fix


Under CPU load (nice 19 / saturated cores), two process-tree teardown races in
tools/mutation/lib/kxmut.py left child processes alive:

1. A detached child (own session/pgid) whose leader exited before the watchdog
   polled ps was reparented to init and never recorded in `seen`, so _kill_tree
   could not find it (leaving 1 helper alive in mutation-harness.test.mjs:336).
   Fix: tag each run_command child env with a unique KXMUT_RUN=<token>, union
   _tagged_pids(token) into _kill_tree (via `ps -A -E -ww` on macOS,
   /proc/<pid>/environ on Linux), and retain discovered pids in `known` across
   _kill_tree iterations so teardown waits until every child has exited.

2. _end_on_termination() installed _exit_on_signal before subprocess.Popen().
   When SIGTERM arrived after fork_exec started the child and before entering
   the inner try: block, SystemExit(143) skipped finally: _kill_tree(...)
   altogether, exiting 143 while all three children stayed alive (:372).
   Fix: defer SIGTERM/SIGHUP into `late` across subprocess.Popen(), switch to
   _exit_on_signal inside the inner try:, and check `if late` immediately after
   so any signal delivered during spawn still triggers finally: _kill_tree(...).

Tests (tools/tests/mutation-harness.test.mjs):
- Added two deterministic regression tests reproducing both races
  (leftovers-unpolled with POLL_SECONDS=5, and sigterm-on-spawn).
- Observed both fail on unmodified kxmut.py (1 helper alive; 3 children alive
  with exit 143 in 5.5 s).
- Observed 15/15 pass after fix (and 4/4 process-tree tests pass under nice 19).

Co-Authored-By: Gemini 4 Neon <noreply@google.com>
Deltic-Lane-Tip: af8bd45ca4a9329a4f88dd34fbf1385a3180b986

### Verification summary (2026-12-12T09:12:42Z, deltic:manual run=verify-20261212T091214Z-9c6e0fd3 verified_fix_run=fix-20261211T181933Z-9e26326e verdict=close)

Verifier note: Manual verify: Verified on origin/main d94cf347b (fix c71fb05b): kxmut.py KXMUT_RUN env tagging + _tagged_pids() + known retention reaps detached helpers reparented before first poll; nice -n 19 node --test kings-cross-src/tools/tests/mutation-harness.test.mjs passed 15/15 including :336 and deterministic leftovers-unpolled regression test.

## Notes
