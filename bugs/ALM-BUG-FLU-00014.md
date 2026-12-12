# ALM-BUG-FLU-00014 — kings-cross live.py: two palette-copy mutants never run, their anchor is gone from trains-live.ts

- **State:** Closed
- **Priority:** Should
- **Severity:** Low
- **Area:** kings-cross-src/tools/mutation
- **Raised:** 2026-11-10T11:05:47Z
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
- **State history:** Open (2026-11-10T11:05:47Z, raised via `deltic bugs new --land` model=claude-opus-5-5@medium) -> Fixed (2026-12-11T18:09:00Z, deltic:auto role=fix run=fix-20261211T180855Z-a14ed698 branch=task/bug-ALM-BUG-FLU-00014-run-fix-20261211T180855Z-a14ed698 code=654111f55bb594d6fbd9e96ed018c839dec8342c gate=manual) -> Closed (2026-12-12T09:12:42Z, deltic:manual role=verify run=verify-20261212T091210Z-58849f54 verified_fix_run=fix-20261211T180855Z-a14ed698 verdict=close)

## Observation

Two mutants in kings-cross-src/tools/mutation/live.py never run, because their anchor no longer exists.

- live.py:87 'live layer mutates cached template materials'
- live.py:88 'palette copies clone their shared textures'

Both anchor on `const shared = original.clone();`. At origin/main d6a48b0a, `grep -c` finds 0 matches in kings-cross-src/web/src/trains-live.ts. kxmut raises StalePattern, so neither mutant is run, and the palette-copy code they guard has no mutation coverage.

Inference: trains-live.ts now builds palette copies with `cloneWithShaderHooks(original)` (around line 232), so the anchor moved.

Fix: re-point both anchors to the current palette-copy line, then run the two mutants and show that each is caught by a test.

Related, not yet a defect: about 31 anchors across axis01-capture.py, live.py, signal-report.py and train-capture.py match 2 or 3 times. Those drivers mutate the first match (kxmut unique=False, replace(..., 1)), which may not be the line the label means. Each needs a check that its first match is the intended line, or a tighter anchor. The list is in the Perth worker's report of 2026-11-10 11:05 UTC.

Found by the Perth station worker's anchor scan, 2026-11-10. The lead confirmed the zero-match grep.

Evidence fingerprint: `manual:v1:kings-cross-live-py-two-palette-copy-mutants-ne-bb33ca0ed32cc74c`


## Fix


Arthur saw doors through the coach bodies of some King's Cross trains. Estimated trains are drawn at 0.55
opacity and fading trains below 1 (core/motion.ts); setOpacity made every material transparent with depthWrite
false, so the near body skin no longer hid the far side's door/window band (7.8-13.0 m2 of camera-facing
body-detail faces on a mid car) or the bogies. Opaque trains were never affected (all materials opaque,
depth-writing, front faces).
Each mesh that was opaque before the fade now gets a depth-only twin (ghost-depth, same geometry, a
palette-owned clone of its material, drawn first), so only the nearest surface is coloured. Glows and glass get
none; twins are rebuilt with the palette and removed when the train is opaque again. No train geometry changes
(every kind's hash identical). Two new trains-live tests over ALL_KINDS fail on 8a34e7dd; materialsOf skips the
twins. Seven live.py mutants added; two stale search strings repaired.

Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>
Deltic-Lane-Tip: d532b72e88ef73704e1cdd0f173819e0a2be87da

### Verification summary (2026-12-12T09:12:42Z, deltic:manual run=verify-20261212T091210Z-58849f54 verified_fix_run=fix-20261211T180855Z-a14ed698 verdict=close)

Verifier note: Manual verify: Verified on origin/main d94cf347b (fix 654111f5): both live.py:94-95 palette-copy mutants anchor uniquely (1 match) on const shared = cloneWithShaderHooks(original); in trains-live.ts; kxmut.Suite against trains-live.test.ts + tooltip.test.ts passed 9/9 baseline and killed 2/2 mutants (0 stale, 0 survivors).

## Notes
