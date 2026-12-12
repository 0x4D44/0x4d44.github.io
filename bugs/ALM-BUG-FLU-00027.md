# ALM-BUG-FLU-00027 — KX mutation drivers kx-tower-top, kx-shed-round3, kx-textures-round6 miss their anchors on main

- **State:** Fixed
- **Priority:** Should
- **Severity:** Low
- **Area:** kings-cross-src
- **Raised:** 2026-11-25T16:55:33Z
- **Discovery source:** Agent
- **Owner:** deltic:manual
- **Owner role:** verify
- **Owner run:** verify-20261212T091223Z-fbad092e
- **Owner host:** flux
- **Owner branch:** task/bug-ALM-BUG-FLU-00027-run-verify-20261212T091223Z-fbad092e
- **Owner base:** f11e1cb3aacf2b50a62fd088b11dfff81fc29ea0
- **Owner fingerprint:** sha256:1f30b84e89224959b7381dbc4ed3b0053eb696177b8592267eb32aa89cb2241d
- **Owner since:** 2026-12-12T09:12:23Z
- **Owner until:** 2026-12-12T13:12:23Z
- **Owner session:** flux/ac9395f7-250a-4d76-8476-8fcc4c32da3e (run verify-20261212T091223Z-fbad092e)
- **Verify retry after:** -
- **Held branch:** -
- **Legacy fixed run:** -
- **Attempts:** fix=0, doubt=0, indeterminate=0
- **State history:** Open (2026-11-25T16:55:33Z, raised via `deltic bugs new --land` model=claude-opus-5-5@medium) -> Fixed (2026-12-11T18:33:22Z, deltic:auto role=fix run=fix-20261211T182432Z-7ff8efab branch=task/bug-ALM-BUG-FLU-00027-run-fix-20261211T182432Z-7ff8efab code=e4b703a6e46fb057b35a2ee1863102179a97ba91 gate=manual)

## Observation

Three mutation drivers under kings-cross-src/tools/mutation/ no longer find their anchor text in the source on main (2fce110e), so they cannot run their mutants and prove nothing:
- kx-tower-top.py: anchor for the "black ticks" mutant is gone (tower cap geometry changed in later rounds).
- kx-shed-round3.py: one or more anchors missing.
- kx-textures-round6.py: one or more anchors missing.
Observed while running drivers for the 2026-11-25 front and tower rounds. The tests themselves still pass; only the mutation drivers are stale. Fix: re-anchor each driver on the current source and confirm every mutant is killed.

Evidence fingerprint: `manual:v1:kx-mutation-drivers-kx-tower-top-kx-shed-round3-51ae15a6bd97910b`


## Fix


paintDial in web/src/shed.ts generalised the dial face colour to look.face
(`g.strokeStyle = look.face; // its ticks, the field's colour in it`), leaving
kx-tower-top.py's 'black ticks' mutant anchored on the old '#efe8d4' literal.

Re-anchored 'black ticks' in tools/mutation/kx-tower-top.py and verified all
three drivers named in ALM-BUG-FLU-00027 on current origin/main:
- kx-tower-top.py: failed before fix ('missing mutation anchor: black ticks');
  after fix: 32/32 mutations caught, baseline 9/9 passed, 0 survivors.
- kx-shed-round3.py: 7/7 mutations caught, baseline 2/2 passed, 0 survivors.
- kx-textures-round6.py: 13/13 mutations caught, baseline 3/3 passed, 0 survivors.

Co-Authored-By: Gemini 4 Neon <noreply@google.com>
Deltic-Lane-Tip: b46ba429a25733811fb9ad0aa7f2488631f32f7b

## Notes
