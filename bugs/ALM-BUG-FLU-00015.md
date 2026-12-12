# ALM-BUG-FLU-00015 — kings-cross Hull 802 model: the lead car's band and its 4+2 window layout sit on different cars

- **State:** Closed
- **Priority:** Should
- **Severity:** Low
- **Area:** kings-cross-trains
- **Raised:** 2026-11-10T15:52:53Z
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
- **State history:** Open (2026-11-10T15:52:53Z, raised via `deltic bugs new --land` model=claude-opus-5-5@medium) -> Fixed (2026-12-11T18:42:24Z, deltic:auto role=fix run=fix-20261211T183207Z-bbb68b00 branch=task/bug-ALM-BUG-FLU-00015-run-fix-20261211T183207Z-bbb68b00 code=54d696cb585fe73c8354337d4c1c443874569548 gate=manual) -> Closed (2026-12-12T09:11:50Z, deltic:manual role=verify run=verify-20261212T091125Z-3698764f verified_fix_run=fix-20261211T183207Z-bbb68b00 verdict=close)

## Observation

The Hull Trains (hull5, Class 802 304) model puts the lead car's band on a different car from the lead car's window layout. Both come from the same photograph (hull-802-paragon-2025), so the two disagree with it.

In that photograph the near car carries a "First Class 1" sign, 4 windows + 2 blank bays, and the cyan -> green -> violet band.

- Commit db4aeeaf (on main) gives that car's 4 + 2 window layout to car 4.
- Commit a97b9a44 (on main as c9681e51) labels the same photographed car "car 0 (DPTS)" and gives its band to car 0, which has 6 windows.

So the car wearing the cyan-green-violet band has the wrong windows, and the car with the right windows wears a different band.

No test ties a car's band to its role, so the suite does not catch it.

Evidence: the round-6 scorer's report, kept in the lead's scratch as train-rubric/scores/train-round-6-score.md. The worker's crop paragon-lead.png shows the conflict.

Fix: decide from the photograph which end car the near car is (the first-class driving car). Put its band and window layout on the same car index, and add a test that ties each car's band reading to that car's role and plan.

Evidence fingerprint: `manual:v1:kings-cross-hull-802-model-the-lead-car-s-band--85f25d207c5b345f`


## Fix


In hull-802-paragon-2025 (unit 802 304), the near car carries the "First Class 1"
sign, 4 windows + 2 blank bays, and the cyan -> turquoise -> green -> indigo ->
violet band (so the photographed train runs DPTF-MC-MS-MS-DPTS). In core/train.ts,
hull5 is formed DPTS-MS-MS-MC-DPTF (car 0 to car 4), so commit db4aeeaf placed the
4+2 window layout on car 4 (DPTF) while commit c9681e51 placed the photographed
near car's band on car 0 (DPTS).

Fix:
- Re-order HULL_BAND_STOPS in web/src/train-livery.ts to model formation order
  [DPTS, MS, MS, MC, DPTF] (cars 0..4), reversing through-car t -> 1 - t so every
  physical inter-car colour junction matches hull-802-paragon-2025 (including
  car 3 MC's violet end panel at t=0.91..1 meeting car 4 DPTF's violet inner end
  at t=1; rear cab car 4 keeps t=0 at its cab end via train.ts Z(s)).
- Update web/tests/hull-band-readings.ts with explicit carType and [windows, blanks]
  plan per car, and tie every band reading in web/tests/train-livery.test.ts to
  trainLayout('hull5').cars[car].type and carPlan(car, 'at300', 'hull5').
- Re-anchor the 20 Hull band mutants in tools/mutation/trainweb.py to match
  (all 28 Hull mutant anchors verified unique in train-livery.ts).

Tests:
- Observed train-livery.test.ts fail before fix (19/21 pass, 2 fail on role/band mismatch).
- After fix: 73/73 tests pass across train-livery, train-azuma-plan, train,
  train-azuma-front, train-rake, train-interior, train-180-round12/13, and
  kx-interior-light-b7-round6; `tsc --noEmit` green.

Co-Authored-By: Gemini 4 Neon <noreply@google.com>
Deltic-Lane-Tip: 2c97730e45b874cc9765ef388eb877213dfbf609

### Verification summary (2026-12-12T09:11:50Z, deltic:manual run=verify-20261212T091125Z-3698764f verified_fix_run=fix-20261211T183207Z-bbb68b00 verdict=close)

Verifier note: Manual verify: Verified on origin/main d94cf347b (fix 54d696cb): HULL_BAND_STOPS in train-livery.ts matches hull5 [DPTS,MS,MS,MC,DPTF] with DPTF (4+2) wearing cyan-green-violet band; node --test web/tests/train-livery.test.ts 21/21 pass.

## Notes
