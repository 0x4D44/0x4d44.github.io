# ALM-BUG-FLU-00020 — Camera can be moved below the ground at every station (no terrain clamp on the orbit controls)

- **State:** Closed
- **Priority:** Should
- **Severity:** Medium
- **Area:** kings-cross-src/web/main
- **Raised:** 2026-11-13T15:10:43Z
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
- **State history:** Open (2026-11-13T15:10:43Z, raised via `deltic bugs new --land` model=claude-opus-5-5@medium) -> Fixed (2026-12-11T18:10:48Z, deltic:auto role=fix run=fix-20261211T180959Z-4c4696e2 branch=task/bug-ALM-BUG-FLU-00020-run-fix-20261211T180959Z-4c4696e2 code=8b00c96ff2c61dc66378d199b48c348beb16133f gate=manual) -> Closed (2026-12-12T09:11:01Z, deltic:manual role=verify run=verify-20261212T091038Z-a51952dc verified_fix_run=fix-20261211T180959Z-4c4696e2 verdict=close)

## Observation

**Observed (Arthur, 2026-11-13, dev server, ?station=perth; he reports the same at the other stations):** the camera can be moved below the ground. The view shows the town from underneath: building undersides, the track ribbons hanging from above, a flat beige void below the horizon.

**Likely cause (inference from code, not reproduced):** `web/src/main.ts:191-194` sets OrbitControls `maxPolarAngle = 0.495π` and `minDistance = 8`, which only limit the angle about the target and the zoom. Nothing clamps the controls' target or the camera to the terrain height, so panning (or a target on low ground beside high terrain, as at Perth's hills) puts the camera under the ground surface. Generic across stations.

**Fix direction:** after each controls update, clamp the target to the ground height at its x/z (plus a small margin) and the camera to max(terrain height at its x/z, target height) + a clearance (~2 m), using each station's terrain sampler; keep it cheap (one height lookup per frame). Test: a synthetic terrain with a hill, pan/zoom the controls into it, assert the camera never goes below ground + clearance.

Evidence fingerprint: `manual:v1:camera-can-be-moved-below-the-ground-at-every-s-789163cfbc50892f`


## Fix


OrbitControls limited only the polar angle and zoom, so a pan or a rotate over a
hill behind a low target carried the camera under the terrain (Arthur saw Perth
from underneath). camera-ground.ts binds to the controls' start/change/end: while
the reader drives them, each change lifts the target onto the ground at its x/z
(carrying the camera with it) and the camera to 2 m over the ground at its x/z,
never below the target. Two height lookups per changed frame of a gesture, none
otherwise. Programmatic poses (landing views, station flights and hops, the
evidence tools' close-ups) fire no 'start' and are left alone.

Ground: London's drawn terrain (flat GROUND_Y without it), Waverley's model
terrain, Perth's new groundAt (main drawn ground plus the east patch's DTM, which
rises to ~194 m and lies outside the main terrain's extent).

Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>

### Verification summary (2026-12-12T09:11:01Z, deltic:manual run=verify-20261212T091038Z-a51952dc verified_fix_run=fix-20261211T180959Z-4c4696e2 verdict=close)

Verifier note: Manual verify: Verified on origin/main (d94cf347b): fix 8b00c96ff2c6 adds clampToGround/bindGroundClamp (web/src/camera-ground.ts) wired in main.ts for London, Waverley, and Perth (perthGroundAt main + east DTM); kings-cross-src node --test web/tests/camera-ground.test.ts passed 6/6.

## Notes
