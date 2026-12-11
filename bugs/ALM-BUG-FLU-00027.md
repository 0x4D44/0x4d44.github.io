# ALM-BUG-FLU-00027 — KX mutation drivers kx-tower-top, kx-shed-round3, kx-textures-round6 miss their anchors on main

- **State:** Open
- **Priority:** Should
- **Severity:** Low
- **Area:** kings-cross-src
- **Raised:** 2026-11-25T16:55:33Z
- **Discovery source:** Agent
- **Owner:** deltic:manual
- **Owner role:** fix
- **Owner run:** fix-20261211T182432Z-7ff8efab
- **Owner host:** flux
- **Owner branch:** task/bug-ALM-BUG-FLU-00027-run-fix-20261211T182432Z-7ff8efab
- **Owner base:** 3df0dc020bcc9a4c8277c6cbdb2d36c01feaadec
- **Owner fingerprint:** -
- **Owner since:** 2026-12-11T18:24:32Z
- **Owner until:** 2026-12-11T22:24:32Z
- **Owner session:** flux/5adfe8fa-0d29-4e41-bf1f-501997ac8df8 (run fix-20261211T182432Z-7ff8efab)
- **Verify retry after:** -
- **Held branch:** -
- **Legacy fixed run:** -
- **Attempts:** fix=0, doubt=0, indeterminate=0
- **State history:** Open (2026-11-25T16:55:33Z, raised via `deltic bugs new --land` model=claude-opus-5-5@medium)

## Observation

Three mutation drivers under kings-cross-src/tools/mutation/ no longer find their anchor text in the source on main (2fce110e), so they cannot run their mutants and prove nothing:
- kx-tower-top.py: anchor for the "black ticks" mutant is gone (tower cap geometry changed in later rounds).
- kx-shed-round3.py: one or more anchors missing.
- kx-textures-round6.py: one or more anchors missing.
Observed while running drivers for the 2026-11-25 front and tower rounds. The tests themselves still pass; only the mutation drivers are stale. Fix: re-anchor each driver on the current source and confirm every mutant is killed.

Evidence fingerprint: `manual:v1:kx-mutation-drivers-kx-tower-top-kx-shed-round3-51ae15a6bd97910b`


## Fix

<unfixed — raised only>

## Notes
