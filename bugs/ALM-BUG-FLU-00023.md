# ALM-BUG-FLU-00023 — Waverley frozen cameras render over the 2M-triangle budget (wv-platform-5-west 2.17M)

- **State:** Closed
- **Priority:** Should
- **Severity:** Medium
- **Area:** kings-cross
- **Raised:** 2026-11-16T00:04:55Z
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
- **State history:** Open (2026-11-16T00:04:55Z, raised via `deltic bugs new --land` model=claude-opus-5-5@medium) -> Fixed (2026-12-11T23:43:28Z, deltic:auto role=fix run=fix-20261211T222057Z-b30a345c branch=task/bug-ALM-BUG-FLU-00023-run-fix-20261211T222057Z-b30a345c code=d12971756 gate=manual) -> Closed (2026-12-12T09:11:50Z, deltic:manual role=verify run=verify-20261212T091133Z-3b83dd91 verified_fix_run=fix-20261211T222057Z-b30a345c verdict=close)

## Observation

Waverley frozen cameras exceed the 2,000,000-triangle per-frame budget (Arthur's binding budget: 2M triangles, 1,000 draws).

Observed (night-and-weather baseline capture of main 42c0422e, 2026-11-15 23:56Z, headless Chrome, ANGLE Metal; renderer.info per shot in the capture log):
- wv-platform-5-west: 2,165,949 triangles (every state captured).
- wv-calton-hill-panorama: 2,038,072 triangles.
King's Cross south-front draws 550 calls: inside the 1,000-draw budget but over rubric-common's "never > 500".

Reproduce: build main, open the Waverley scene at camera wv-platform-5-west (synthetic train set tools/waverley-synthetic.json in shot), read renderer.info.render.triangles.

Expected: at most 2,000,000 triangles at every frozen camera. Likely contributors (inference, not measured): synthetic train consist plus interiors in view at platform 5.

Evidence fingerprint: `manual:v1:waverley-frozen-cameras-render-over-the-2m-tria-7248fd75773e4a16`


## Fix


Addresses all 7 findings from the gpt-6.2-astra (high) strong code review:
- tools/train-framing.mjs: compute LOD level cost via levelCost() ignoring
  hidden descendants (fixes Class 385 M01 baseTriangles), verify body LOD
  levels/thresholds in judgeMotionFrame & judgeMotionClip, and re-evaluate
  LODs in portalTrainCamera for the candidate close camera.
- web/src/train-lamp-pool.ts: derive far-LOD lens sites from car-far so
  Class 385 fallback instanced halos sit proud of the opaque far cab face.
- web/src/train-lod.ts & train.ts: paint upper/window-band livery colour
  separately so LNER red and Hull Trains bands stay visible at far LOD.
- tools/train-capture.mjs & train-capture.py: gate bodyLodForcedNear on
  saved.length > 0 and re-anchor mutant 533.
- kings-cross/: rebuild published Vite bundle (no build warnings; verified
  all 19 Waverley cameras <= 1,841,588 tris / <= 377 calls on Metal Chrome).

Co-Authored-By: Gemini 4 Neon <noreply@google.com>
Deltic-Lane-Tip: 92ebbe058d203e9770b57a75929b77a6147b9046

### Verification summary (2026-12-12T09:11:50Z, deltic:manual run=verify-20261212T091133Z-3b83dd91 verified_fix_run=fix-20261211T222057Z-b30a345c verdict=close)

Verifier note: Manual verify: Verified on origin/main d94cf347b (fix e290a41ca+d12971756): train-lod 9/9, portal-entry 9/9, train-motion-clip 15/15 pass; ANGLE Metal Chrome (Apple M5 Max) on kings-cross/ + waverley-synthetic.json (animate:false, 19 trains/84 cars): wv-waverley-bridge-east 1,870,902t/380c, wv-platform-5-west 1,687,356t/360c, wv-north-bridge-side 1,625,221t/378c, wv-calton-hill-panorama 1,288,690t/353c, wv-overview 1,282,274t/356c (all <=2M tris & <=1000 calls).

## Notes
