# ALM-BUG-FLU-00021 — Perth: St Leonard's Bridge over the south end of the station is missing

- **State:** Fixed
- **Priority:** Should
- **Severity:** Medium
- **Area:** kings-cross-src/perth
- **Raised:** 2026-11-13T15:10:54Z
- **Discovery source:** Human
- **Owner:** deltic:manual
- **Owner role:** verify
- **Owner run:** verify-20261212T091043Z-62762eaa
- **Owner host:** flux
- **Owner branch:** task/bug-ALM-BUG-FLU-00021-run-verify-20261212T091043Z-62762eaa
- **Owner base:** 5ede46c94414e2163f506acba883c214ee49fa72
- **Owner fingerprint:** sha256:beae31205fe7f6c2c7739e8ecb9d4f356c5be96a866413fe9522904f5cf8dd18
- **Owner since:** 2026-12-12T09:10:43Z
- **Owner until:** 2026-12-12T13:10:43Z
- **Owner session:** flux/58f1ac74-bffd-4d51-8a11-99d652f2efff (run verify-20261212T091043Z-62762eaa)
- **Verify retry after:** -
- **Held branch:** -
- **Legacy fixed run:** -
- **Attempts:** fix=0, doubt=0, indeterminate=0
- **State history:** Open (2026-11-13T15:10:54Z, raised via `deltic bugs new --land` model=claude-opus-5-5@medium) -> Fixed (2026-12-11T18:09:34Z, deltic:auto role=fix run=fix-20261211T180929Z-0d4fcd1a branch=task/bug-ALM-BUG-FLU-00021-run-fix-20261211T180929Z-0d4fcd1a code=002ab088d381f3e8c2724a3a39fcafb88dc79d1b gate=manual)

## Observation

**Observed (Arthur, 2026-11-13):** St Leonard's Bridge, the road bridge over the railway at the south end of Perth station, is missing from the Perth scene.

**To check:** whether OSM has the bridge way (bridge=yes over the railway at the station's south throat) and why the Perth builders (tools/build-perth*.ts, perth-city / perth-station / perth-frontage scenes) drop it: excluded by a bounding box, filtered as a road rather than a structure, or never built because only railway bridges are modelled. Model the deck, parapets and abutments from OSM geometry plus public references; mark assumed dimensions ASSUMED. Keep within the Perth draw/triangle budgets.

Evidence fingerprint: `manual:v1:perth-st-leonard-s-bridge-over-the-south-end-of-83d39d026ec6f842`


## Fix


The round-9c scorer (HOLD, F5 8.9, F6 8.6) found the repeat solved but the
rust salmon-pink (hue ~10 deg, RGB 85,69,66): my 21:33Z saturation target
of 0.22-0.28 came from a sampler using the wrong masks; main's rust,
measured correctly, is hue 24.4 deg, saturation .348 day / .457 dusk. The
rust returns to main's colour (predicted 89,70,57, hue 23.3, .356 / .453)
with a darker core; blotches hang from the top flange with a typical body
about half the face height; 16 of 32 carry 5-8 px of runoff; loose coverage
~20% at the scored view, ~7.7% strict in the platform-end strip.

Tests: lead ruling 22:02Z replaces the 9c saturation bounds with main's
hue and saturation range, measured with the corrected sampler, and moves
the placement and size clauses to the flange-hung target; every 9c
irregularity clause and the colour-family, paint, filtering, feather,
frame, rivet, flange and coping assertions are unchanged.

+0 triangles, +0 draws over 9c.

Co-Authored-By: GPT-6.1 Sol <noreply@openai.com>
Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>
Deltic-Lane-Tip: d6326c523e5de68dbd88667bdbe13e7850dfd8b5

## Notes
