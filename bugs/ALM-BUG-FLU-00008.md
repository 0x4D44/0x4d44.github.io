# ALM-BUG-FLU-00008 — Cairn Run arrow keys steer in the opposite direction

- **State:** Closed
- **Priority:** Should
- **Severity:** Medium
- **Area:** cairn-run-rally
- **Raised:** 2026-08-22T12:55:58Z
- **Discovery source:** Human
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
- **State history:** Open (2026-08-22T12:55:58Z, raised via `deltic bugs new`) -> Fixed (2026-08-22T13:28:05Z, deltic:auto role=fix run=fix-20260822T125621Z-6144594b branch=task/bug-ALM-BUG-FLU-00008-run-fix-20260822T125621Z-6144594b code=c868581dbc679d04e3354ccf140ce2e2180e3bc3 gate=manual) -> Closed (2026-12-11T18:07:02Z, deltic:manual role=verify run=verify-20261211T180648Z-0d57d800 verified_fix_run=fix-20260822T125621Z-6144594b verdict=close)

## Observation

At https://0x4d44.github.io/cairn-run-rally/, the arrow keys are backwards: pressing Left Arrow turns the car right. Expected: Left Arrow turns left and Right Arrow turns right.

## Fix

<unfixed — raised only>

### Verification summary (2026-12-11T18:07:02Z, deltic:manual run=verify-20261211T180648Z-0d57d800 verified_fix_run=fix-20260822T125621Z-6144594b verdict=close)

Verifier note: Manual verify: Verified on origin/main (actual trunk fix commit 53e5f579528db40b1ba7be2be87416ac2b7f261c; ledger's c868581d was pre-rebase): node --test cairn-run-rally/tests/input.test.mjs passed 10/10. Fails-before proof: reversing steer sign in cairn-run-rally/src/input.js:223 failed 3/10 including 'arrow keys steer in their visible direction' (input.test.mjs:48: Left Arrow must steer left, -1 !== 1); restored passes 10/10.

## Notes
