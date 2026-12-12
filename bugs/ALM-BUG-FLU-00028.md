# ALM-BUG-FLU-00028 — mutation-harness process-tree tests flake under load (:336, :372)

- **State:** Closed
- **Priority:** Should
- **Severity:** Low
- **Area:** kings-cross-src/tools
- **Raised:** 2026-12-01T13:05:40Z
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
- **State history:** Open (2026-12-01T13:05:40Z, raised via `deltic bugs new --land` model=claude-opus-5-5@medium) -> Fixed (2026-12-11T18:24:22Z, deltic:auto role=fix run=fix-20261211T182418Z-4782bb21 branch=task/bug-ALM-BUG-FLU-00028-run-fix-20261211T182418Z-4782bb21 code=c71fb05be9c833593b09b82567367f3f671c0d0d gate=manual) -> Closed (2026-12-12T09:12:42Z, deltic:manual role=verify run=verify-20261212T091227Z-3ada1869 verified_fix_run=fix-20261211T182418Z-4782bb21 verdict=close)

## Observation

`kings-cross-src/tools/tests/mutation-harness.test.mjs` fails intermittently in the full kings-cross suite while the box is under load. That suite runs as two concurrent slots alongside Waverley capture jobs on FLUX.

Seen three times on 2026-12-01, each on a branch that does not touch tools/:
- :336 "a tree whose leader finishes by itself does not leave its helpers behind" (8.5 s), w20-gardens bce46e46.
- :372 "a driver that is terminated while a run is in flight takes the run with it" (5.5 s; three children still alive at the check), w20-balmoral 062730a2.
- :372 again, w20-steel 4e6716bb.

Each time, the file alone on the same tree passed 13/13, and it passed in other full runs on neighbouring HEADs.

Likely cause (inference): the process-tree liveness checks use fixed wait windows that are too short when the CPU is saturated.

Effect: a red full suite on unrelated work, which costs a 30-minute rerun or an exception at landing.

Evidence fingerprint: `manual:v1:mutation-harness-process-tree-tests-flake-under-load-336-372`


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

### Verification summary (2026-12-12T09:12:42Z, deltic:manual run=verify-20261212T091227Z-3ada1869 verified_fix_run=fix-20261211T182418Z-4782bb21 verdict=close)

Verifier note: Manual verify: Verified on origin/main d94cf347b (fix c71fb05b): kxmut.py KXMUT_RUN tagging fixes :336 and _defer_termination(late) across Popen with inner-try late check fixes :372; nice -n 19 node --test kings-cross-src/tools/tests/mutation-harness.test.mjs passed 15/15 including :336, :372, leftovers-unpolled, and sigterm-on-spawn.

## Notes
