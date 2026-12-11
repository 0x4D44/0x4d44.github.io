# ALM-BUG-FLU-00010 — Glasgow Subway: a platform wall poster overlaps the station mural (Hillhead, Govan)

- **State:** Fixed
- **Priority:** Could
- **Severity:** Low
- **Area:** glasgow-subway
- **Raised:** 2026-11-05T14:35:34Z
- **Discovery source:** Agent
- **Owner:** deltic:manual
- **Owner role:** verify
- **Owner run:** verify-20261211T180835Z-b9cce14f
- **Owner host:** flux
- **Owner branch:** task/bug-ALM-BUG-FLU-00010-run-verify-20261211T180835Z-b9cce14f
- **Owner base:** 9809434f326db6fec84a77af2de639bc0abeb7dc
- **Owner fingerprint:** sha256:1ad437b86238cc0f7840d09c04c4fccf18010eef30ab05536337e443ba8aff5e
- **Owner since:** 2026-12-11T18:08:35Z
- **Owner until:** 2026-12-11T22:08:35Z
- **Owner session:** flux/5adfe8fa-0d29-4e41-bf1f-501997ac8df8 (run verify-20261211T180835Z-b9cce14f)
- **Verify retry after:** -
- **Held branch:** -
- **Legacy fixed run:** -
- **Attempts:** fix=0, doubt=0, indeterminate=0
- **State history:** Open (2026-11-05T14:35:34Z, raised via `deltic bugs new --land` model=claude-opus-5-5@medium) -> Fixed (2026-11-05T14:48:47Z, deltic:auto role=fix run=fix-20261105T144812Z-99ce25b3 branch=task/bug-ALM-BUG-FLU-00010-run-fix-20261105T144812Z-99ce25b3 code=d8e59da96ee2cef5214612195e02105edfde311c gate=manual)

## Observation

In explore mode at Hillhead and Govan (outer platform, walker at x~2.0 facing the +x wall, z ~ -9.5), the wall poster quad at hall z ~ -9.5 is drawn on top of the station's wall mural (art_hillhead / art_govan). On origin/main 02fda8e6 it shows the placeholder "TICKETS" poster over the Hillhead mural, so the overlap predates the Scottish advert atlas.

Cause (inference): tools/assets_station.py places the advert quads at fixed y = (-17.5, -9.5, -1.5, 6.5, 14.5, 21.0) on both walls, and nothing removes the one that lands inside a mural's extent. js/sim/hall.js:fixHallSigns only rescales poster height; hallWallClutter() knows the mural intervals, but nothing uses it to drop or move advert quads.

Expected: no advert quad overlaps a mural, so drop or shift the poster that collides at load (the same pass that maps adverts, js/sim/adverts.js:applyAdverts, or fixHallSigns).

Repro: node scratch CDP driver; __sim.go explore hillhead, walker.place(2.4, -9.5, -PI/2), look.yaw = -PI/2, render.

Evidence fingerprint: `manual:v1:glasgow-subway-a-platform-wall-poster-overlaps--d3bc0743be4bd3ed`


## Fix

<unfixed — raised only>

## Notes
