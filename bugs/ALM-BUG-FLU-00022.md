# ALM-BUG-FLU-00022 — King's Cross: signal posts render near white at night (unlit MeshBasic material ignores night level)

- **State:** Closed
- **Priority:** Should
- **Severity:** Medium
- **Area:** -
- **Raised:** 2026-11-14T00:46:21Z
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
- **State history:** Open (2026-11-14T00:46:21Z, raised via `deltic bugs new --land`) -> Fixed (2026-12-11T18:13:59Z, deltic:auto role=fix run=fix-20261211T181105Z-68711856 branch=task/bug-ALM-BUG-FLU-00022-run-fix-20261211T181105Z-68711856 code=29eb75ced9c879222cf62d3deb87e55439d00460 gate=manual) -> Closed (2026-12-12T09:11:50Z, deltic:manual role=verify run=verify-20261212T091129Z-8a438c40 verified_fix_run=fix-20261211T181105Z-68711856 verdict=close)

## Observation

**Observed (independent look review of headlamp frames, 2026-11-14; also present on main before that change):** at night, signal posts about 25 m from the camera render near pure white (brightness 177–201 of 255) in the King's Cross platform view, while the surrounding shed and track sit at 8–40.

**Cause (from the reviewer's reading of the code, not re-verified):** the posts use an unlit MeshBasic material (0x999999), which ignores the night lighting level.

**Fix direction:** give the posts a night level (scale by the scene's light level) or switch them to a lit (Lambert) material like the rest of the trackside furniture; check the draw and shader-program counts don't grow; capture day and night before/after.

Evidence fingerprint: `manual:v1:king-s-cross-signal-posts-render-near-white-at--c729add6f02b8a6a`


## Fix


Instanced signal heads (Waverley) darkened their MeshBasicMaterial posts and
boxes with darkenAtNight(material, nightLevel) before addHeadlampBasic, while
non-instanced heads in makeHead (King's Cross / London and inferred TD heads)
only called addHeadlampBasic, leaving posts near-white (0x999999) at night.

- kings-cross-src/web/src/signals.ts: make darkenAtNight idempotent via
  material.userData.signalPaintNight (safe for shared overlay materials) and
  call darkenAtNight(material, nightLevel) before addHeadlampBasic(material)
  for post and head meshes in makeHead. Day colour is unchanged (night=0),
  night paint scales by SIGNAL_PAINT_NIGHT (0.04) before headlamps add light,
  and draw/program counts stay unchanged.
- kings-cross-src/web/tests/signals.test.ts: regression test checking two
  non-instanced overlay heads darken post & box once (no double-wrap), before
  headlamps, follow setNightLevel(1)/(0), and leave lamps bright. Observed
  red before fix (41/42), green after across all 7 signals.ts importer suites.

Co-Authored-By: Gemini 4 Neon <noreply@google.com>
Deltic-Lane-Tip: 23c69cd944d7a3ff16e3f58cb2c61d588b52757b

### Verification summary (2026-12-12T09:11:50Z, deltic:manual run=verify-20261212T091129Z-8a438c40 verified_fix_run=fix-20261211T181105Z-68711856 verdict=close)

Verifier note: Manual verify: Verified on origin/main d94cf347b (fix 29eb75ce): darkenAtNight is idempotent and runs before addHeadlampBasic on makeHead posts/boxes in signals.ts; node --test web/tests/signals.test.ts 42/42 pass.

## Notes
