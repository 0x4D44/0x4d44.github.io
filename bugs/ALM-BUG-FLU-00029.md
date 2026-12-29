# ALM-BUG-FLU-00029 — Main fails 4 train tests and 2 type checks: AT300 shell and interior tests meet the car-far mesh

- **State:** Fixed
- **Priority:** Should
- **Severity:** Medium
- **Area:** kings-cross-src/web train
- **Raised:** 2026-12-29T01:41:52Z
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
- **State history:** Open (2026-12-29T01:41:52Z, raised via `deltic bugs new --land` model=claude-opus-5-6) -> Fixed (2026-12-29T15:09:22Z, deltic:auto role=fix run=fix-20261229T150555Z-849ad5b8 branch=task/bug-ALM-BUG-FLU-00029-run-fix-20261229T150555Z-849ad5b8 code=fbea97f71 gate=manual)

## Observation

Observed on a clean copy of origin/main 9770122f1 (2026-12-29), and identically on the Waverley wave-54 stack, which touches no train file:

- `kings-cross-src/web/tests/train-at300-shell.test.ts`: rounds B11 and B15 fail, both on `lner5 car 0`.
- `kings-cross-src/web/tests/train-interior.test.ts`: "with the interior, every look from inside..." and "every family: from inside..." fail, both ending on `car-far`.
- `tsc --noEmit -p kings-cross-src`: `web/tests/materials.test.ts:831` TS2307, `web/tests/train-lod.test.ts:14` TS7016.

Inference, not proven by bisect: the train body LOD (e290a41ca, d12971756, 2026-12-11) added a `car-far` mesh these older tests also visit.

Evidence fingerprint: `trunk-red:v2:0x4d44-github-io-main-fails-4-train-tests-and-2-dad92d5d47ecd82f`


## Fix


The body LOD hangs a hidden low-poly car-far hull inside each car. Two older
tests walked or ray-cast every mesh whether shown or not, so they met it.
They now skip car-far only while it is hidden; a drawn one, and every other
mesh, still counts. The interior looks set the LODs for the camera first, as
the renderer does. No assertion or limit changed.

tsc: the materials test imports its cache-busted module by URL with the
module's own type; train-lod.test.ts marks the plain-JS tool import as the
other tests do.

Before: 4 of 38 fail in the shell and interior files. After: 80 of 80 pass in
the four files touched, tsc clean.

Co-Authored-By: Claude Opus 5.6 <noreply@anthropic.com>
Deltic-Lane-Tip: cd0dc219184c5435a4b99e185c18942446501afb

## Notes
