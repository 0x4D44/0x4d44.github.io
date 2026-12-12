# ALM-BUG-FLU-00017 — kings-cross: Class 180 rake side-window test went blind after round 6 moved the window

- **State:** Closed
- **Priority:** Should
- **Severity:** Low
- **Area:** kings-cross-src/web/tests
- **Raised:** 2026-11-11T06:58:35Z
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
- **State history:** Open (2026-11-11T06:58:35Z, raised via `deltic bugs new --land` model=claude-opus-5-5@medium) -> Fixed (2026-12-11T18:09:08Z, deltic:auto role=fix run=fix-20261211T180904Z-781dd6dd branch=task/bug-ALM-BUG-FLU-00017-run-fix-20261211T180904Z-781dd6dd code=0d32f97af6eced569e011d4b4658aee8c7cf8f46 gate=manual) -> Closed (2026-12-12T09:11:01Z, deltic:manual role=verify run=verify-20261212T091024Z-16fe37c5 verified_fix_run=fix-20261211T180904Z-781dd6dd verdict=close)

## Observation

The test `kings-cross-src/web/tests/train-rake.test.ts` "Class 180 rake: whatever the rake's reach, the cab side windows are set back with the nose they lie on" no longer checks what its name says. It passes even when `sideWindow`'s set-back is removed (`kings-cross-src/web/src/train.ts:1612`, `tip + s + setBack(s, y)` changed to `tip + s`).

Observed, 2026-11-11, round-6 trainweb mutation run, slice 20: the mutant "rake: the cab side windows are not set back" survived. A probe ran on a scratch copy at a97b9a44:
- Shipped output is unaffected: all 11 kinds digest identically with the mutant. Only the 180 has a rake; its reach is 1.6 m, and its side window lies past it.
- The test lengthens the 180's rake reach to 3 m (line 195, `longer.reach = 3;`), then asks every side-window vertex to be within 20 mm of the unraked place plus the set-back.
- The maximum set-back of the side window, by lengthened reach: 3 m 1.70 mm; 3.5 m 26 mm; 4 m 63 mm; 4.5 m 104 mm; 5 m 143 mm.
- With the real test file in the scratch copy: at reach 3 m the mutant is green (the survivor). At 3.5, 4, 4.5 and 5 m the unmodified code is green and the mutant red.

Cause (from the history): the test was written in round 5 (10cce328), when the 180's side window lay 1.7–2.85 m back, so a 3 m reach set it back by up to about 11 cm. Commit 7abcdea8 (round 6) moved the window to 2.86–3.19 m back (train.ts:902) and did not update the test. The set-back fell to 1.7 mm, under the 20 mm tolerance. The comment at test lines 188–189 ("...has gone before its side windows begin (1.7 m back)") is stale.

Fix: raise the test's lengthened reach from 3 to about 4.5 m (104 mm, five times the tolerance), and refresh the comment. Prove it by reverting the set-back once: the test must fail. Better still, derive the reach from the window's position, so a future window move can't blind it again.

Evidence fingerprint: `manual:v1:kings-cross-class-180-rake-side-window-test-wen-2d5113d266dbff1e`


## Fix


Round 6 moved the Class 180's cab side window 1.1 m back (2.86 to 3.19 m from the tip). The test's fixed 3 m reach then set it back by only 1.7 mm, under the 20 mm
tolerance, so the test passed with the window's set-back taken out (train.ts sideWindow: `tip + s + setBack(s, y)` -> `tip + s`).

The reach now grows from the spec's 1.6 m in 0.25 m steps until the rake sets some vertex of the window back by 0.1 m (five times the tolerance): 4.6 m today.

The window's vertices are told from the windscreen's outer corners by their distance from the tip (at or past the spec's side-window front edge). The corners are as wide
(|x| >= 1.15) and the rake already sets them back by 40 cm, which had kept the old `most > 0.05` guard satisfied by the wrong vertices.

Proof, on a scratch copy and not the shared tree: with `tip + s` in sideWindow the old test passes and the new one fails ("a side window vertex at (-1.36, 2.29, 3.21) with
the rake lengthened to 4.6 m: 0 vs 0.085 (tolerance 0.02)"); on the real tree all 12 rake tests pass.

Co-Authored-By: Claude Sonnet 5.5 <noreply@anthropic.com>

### Verification summary (2026-12-12T09:11:01Z, deltic:manual run=verify-20261212T091024Z-16fe37c5 verified_fix_run=fix-20261211T180904Z-781dd6dd verdict=close)

Verifier note: Manual verify: Verified on origin/main (d94cf347b): fix 0d32f97af6ec derives Class 180 side-window vertices from bodySpec(adelante).glass.side and grows rake.reach until setBackMost >= 0.1 m (5x tolerance); kings-cross-src node --test web/tests/train-rake.test.ts passed 12/12.

## Notes
