# ALM-BUG-FLU-00028 — mutation-harness process-tree tests flake under load (:336, :372)

- **State:** Open
- **Priority:** Should
- **Severity:** Low
- **Area:** kings-cross-src/tools
- **Raised:** 2026-12-01T13:05:40Z
- **Discovery source:** Agent
- **Owner:** deltic:manual
- **Owner role:** fix
- **Owner run:** fix-20261211T182418Z-4782bb21
- **Owner host:** flux
- **Owner branch:** task/bug-ALM-BUG-FLU-00028-run-fix-20261211T182418Z-4782bb21
- **Owner base:** a1e345628b578f557a991574928b6d44c2180a1f
- **Owner fingerprint:** -
- **Owner since:** 2026-12-11T18:24:18Z
- **Owner until:** 2026-12-11T22:24:18Z
- **Owner session:** flux/5adfe8fa-0d29-4e41-bf1f-501997ac8df8 (run fix-20261211T182418Z-4782bb21)
- **Verify retry after:** -
- **Held branch:** -
- **Legacy fixed run:** -
- **Attempts:** fix=0, doubt=0, indeterminate=0
- **State history:** Open (2026-12-01T13:05:40Z, raised via `deltic bugs new --land` model=claude-opus-5-5@medium)

## Observation

`kings-cross-src/tools/tests/mutation-harness.test.mjs` fails intermittently in the full kings-cross suite while the box is under load. That suite runs as two concurrent slots alongside Waverley capture jobs on FLUX.

Seen three times on 2026-12-01, each on a branch that does not touch tools/:
- :336 "a tree whose leader finishes by itself does not leave its helpers behind" (8.5 s), w20-gardens bce46e46.
- :372 "a driver that is terminated while a run is in flight takes the run with it" (5.5 s; three children still alive at the check), w20-balmoral 062730a2.
- :372 again, w20-steel 4e6716bb.

Each time, the file alone on the same tree passed 13/13, and it passed in other full runs on neighbouring HEADs.

Likely cause (inference): the process-tree liveness checks use fixed wait windows that are too short when the CPU is saturated.

Effect: a red full suite on unrelated work, which costs a 30-minute rerun or an exception at landing.

Evidence fingerprint: `manual:v1:mutation-harness-process-tree-tests-flake-under-load-336-372`


## Fix

<unfixed — raised only>

## Notes
