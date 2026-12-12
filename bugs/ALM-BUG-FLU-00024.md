# ALM-BUG-FLU-00024 — KX day-clear capture frames settle into one of two states across loads of the same build

- **State:** Closed
- **Priority:** Should
- **Severity:** Low
- **Area:** kings-cross-src
- **Raised:** 2026-11-18T05:41:14Z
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
- **State history:** Open (2026-11-18T05:41:14Z, raised via `deltic bugs new --land` model=claude-opus-5-5@medium) -> Fixed (2026-12-11T18:52:41Z, deltic:auto role=fix run=fix-20261211T184859Z-db7a3a4e branch=task/bug-ALM-BUG-FLU-00024-run-fix-20261211T184859Z-db7a3a4e code=364d1b5b5545daadd273200fddfcb6d84ad4b632 gate=manual) -> Closed (2026-12-12T09:11:50Z, deltic:manual role=verify run=verify-20261212T091138Z-9be83cfe verified_fix_run=fix-20261211T184859Z-db7a3a4e verdict=close)

## Observation

The King's Cross daylight (day-clear) render of three frozen capture views is not deterministic across page loads of the same build. It settles into one of two byte-distinct states.

Evidence (night-weather capture packs, 1280x800, same headless Chrome GPU host):
- Round 13 pack (BASE 5f2d4451, HEAD = ed26be10's code): BASE and HEAD byte-identical in kx/day-clear/{south-front,shed-interior,overview}.
- Round 14 pack (BASE ed26be10, HEAD 4b32ac22, which changes only night-fog code): BASE differs from HEAD by 74 px (south-front, max 1), 8297 px (shed-interior, max 10; 159 px >= 3, mean signed change ~0, all in the lower half of the frame, y >= 441) and 187 px (overview, max 1). Round 14 HEAD is byte-identical to both round 13 frames, so the round 14 BASE render (same code as round 13 HEAD) is the odd one out.
- The identical counts (74 / 8297 max 10 / 187) also appeared between the round 12c and 12d HEADs, where they were mistaken for a code leak.

Impact: exact-control gates in the KX capture tooling report false differences and can block or confuse landings. Visually it is invisible (an independent scorer judged it so).

Suspects (unverified): load-order-dependent state in the KX day scene, e.g. landmarks arriving after the first frame (atmosphere.ts roof cover map rebuilt when the roof mesh set changes), or a transparent-object sort tie on the shed floor/platforms.

Repro: run the night-weather capture twice on the same commit and diff kx/day-clear/shed-interior.png; on the evidence about half of runs land in each state.

Evidence fingerprint: `manual:v1:kx-day-clear-capture-frames-settle-into-one-of--1ad915d243a2e837`


## Fix


Root cause:
In Chromium headless (ANGLE Metal), procedural 2D canvases created via
`c.getContext('2d')` race between Skia's GPU and CPU 2D rasterizers on page
load. `paintBallast()` in web/src/materials.ts draws 3,600 anti-aliased
5-vertex polygons (`beginPath/fill`), which rasterize into two distinct
byte-level outputs depending on which Skia path wins — directly reproducing
the two-state diffs in KX `shed-interior` (lower half ballast), `south-front`
(ballast seen through the glazed arches), `overview`, and Perth's
`pt-platform-4-north` (which shares `material('ballast')`).

Measured before fix across 8 fresh headless Chrome loads:
- 7 loads: ballast hash 0bd7d6afa97e -> shed-interior shot 195e19f09403
- 1 load:  ballast hash b696e78ce898 -> shed-interior shot d6d63967e485
(100% correlation between ballast canvas hash and rendered PNG hash).

Fix:
- Pass `{ willReadFrequently: true }` to `c.getContext('2d', ...)` in both
  `texture()` and `cityTexture()` in web/src/materials.ts so every procedural
  texture uses deterministic CPU 2D rasterization on every page load.
- Add regression test in web/tests/materials.test.ts verifying both `texture()`
  and `cityTexture()` pass `{ willReadFrequently: true }`.

Tests:
- Observed new materials.test.ts check fail before fix (32/33 pass, 1 fail).
- After fix: materials.test.ts (33/33), city/lighting/windows-night/kxcentral
  (105/105), kx-platform-round14/15/16 + kx-textures-round6 (13/13), tsc --noEmit
  green.
- 12/12 consecutive fresh headless Chrome loads produced byte-identical
  `ballast` texture (e64820f2661a) and `shed-interior` PNG (4db43d6cb6b3).

Co-Authored-By: Gemini 4 Neon <noreply@google.com>
Deltic-Lane-Tip: 7d654b292942c34e22a3eb681b68798456bcd676

### Verification summary (2026-12-12T09:11:50Z, deltic:manual run=verify-20261212T091138Z-9be83cfe verified_fix_run=fix-20261211T184859Z-db7a3a4e verdict=close)

Verifier note: Manual verify: Verified on origin/main d94cf347b (fix 364d1b5b): both getContext(2d) calls in materials.ts (texture L585, cityTexture L2276) pass {willReadFrequently:true}; node --test web/tests/materials.test.ts 33/33 pass.

## Notes

- 2026-11-18T07:46Z (claude-opus-5-5): not King's Cross only. The round 15 night-lighting pack (`night-lighting-r15-20261118T061925Z`) showed Perth night-snow `pt-platform-4-north` differing by 70 px (max 1) between BASE and HEAD, where neither side changed Perth code. Round 15 HEAD was byte-identical to both round 14 frames (BASE and HEAD), so the round 15 BASE render was the odd one out: the same two-state pattern, in a second scene and a night state. The cause is therefore probably shared scene-load code, not anything King's Cross specific.
- 2026-11-18T08:40Z (claude-opus-5-5): also hits KX night-fog, and this time the HEAD run was the odd one out. Round 17 pack (`night-lighting-r17-20261118T075809Z`, BASE d21d5f64, HEAD b8011636, which changes Waverley code only) showed KX night-fog overview / shed-interior / south-front differing from BASE by 1 / 1769 (max 2, lower half of the frame) / 3 px. A KX-only night-fog re-capture of both builds twelve minutes later gave HEAD == BASE == the pack's BASE, byte-exact in all three views. So the effect is a property of the run, not of either build, and it reaches night states as well as day-clear. Shed-interior's lower half is again where most of the difference sits.
