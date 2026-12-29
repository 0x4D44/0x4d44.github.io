# ALM-BUG-FLU-00029 — Main fails 4 train tests and 2 type checks: AT300 shell and interior tests meet the car-far mesh

- **State:** Open
- **Priority:** Should
- **Severity:** Medium
- **Area:** kings-cross-src/web train
- **Raised:** 2026-12-29T01:41:52Z
- **Discovery source:** Agent
- **Owner:** deltic:manual
- **Owner role:** fix
- **Owner run:** fix-20261229T150555Z-849ad5b8
- **Owner host:** flux
- **Owner branch:** task/bug-ALM-BUG-FLU-00029-run-fix-20261229T150555Z-849ad5b8
- **Owner base:** f6ecfffb09b174c5581ce467fd87c86d4576bf54
- **Owner fingerprint:** -
- **Owner since:** 2026-12-29T15:05:55Z
- **Owner until:** 2026-12-29T19:05:55Z
- **Owner session:** flux/6cdfe552-8774-4c7e-a478-e451f5ff339d (run fix-20261229T150555Z-849ad5b8)
- **Verify retry after:** -
- **Held branch:** -
- **Legacy fixed run:** -
- **Attempts:** fix=0, doubt=0, indeterminate=0
- **State history:** Open (2026-12-29T01:41:52Z, raised via `deltic bugs new --land` model=claude-opus-5-6)

## Observation

Observed on a clean copy of origin/main 9770122f1 (2026-12-29), and identically on the Waverley wave-54 stack, which touches no train file:

- `kings-cross-src/web/tests/train-at300-shell.test.ts`: rounds B11 and B15 fail, both on `lner5 car 0`.
- `kings-cross-src/web/tests/train-interior.test.ts`: "with the interior, every look from inside..." and "every family: from inside..." fail, both ending on `car-far`.
- `tsc --noEmit -p kings-cross-src`: `web/tests/materials.test.ts:831` TS2307, `web/tests/train-lod.test.ts:14` TS7016.

Inference, not proven by bisect: the train body LOD (e290a41ca, d12971756, 2026-12-11) added a `car-far` mesh these older tests also visit.

Evidence fingerprint: `trunk-red:v2:0x4d44-github-io-main-fails-4-train-tests-and-2-dad92d5d47ecd82f`


## Fix

<unfixed — raised only>

## Notes
