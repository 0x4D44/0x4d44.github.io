# ALM-BUG-FLU-00018 — Waverley track graph splits at tunnel portals: approach signals dropped, trains may not pass

- **State:** Closed
- **Priority:** Should
- **Severity:** Medium
- **Area:** kings-cross-src/core/waverley-anchors
- **Raised:** 2026-11-13T08:54:32Z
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
- **State history:** Open (2026-11-13T08:54:32Z, raised via `deltic bugs new --land` model=claude-opus-5-5@medium) -> Fixed (2026-12-11T18:09:17Z, deltic:auto role=fix run=fix-20261211T180913Z-a50e09c7 branch=task/bug-ALM-BUG-FLU-00018-run-fix-20261211T180913Z-a50e09c7 code=b3baca2e21a6d6de2bb1a1272c655c3bc1c8d1c2 gate=manual) -> Closed (2026-12-12T09:11:01Z, deltic:manual role=verify run=verify-20261212T091029Z-390c6f6b verified_fix_run=fix-20261211T180913Z-a50e09c7 verdict=close)

## Observation

**Observed (agent, 2026-11-13, Waverley M2 lane):** the Waverley track graph splits at tunnel portals. `waverleyTrackData` in `kings-cross-src/core/waverley-anchors.ts` keys a graph node by position AND OSM `layer`. OSM ways that meet at a portal (one at layer -1 inside the tunnel, one at layer 0 outside) therefore end at two separate nodes 0 m apart, with no edge between them.

**Effect seen:** the M2 signal-overlay builder only keeps signals on track connected to the station's own rails, so the 29 OSM signals on the approach and tunnel track (Princes St Gardens, the Mound and Calton tunnels, the east approach) are dropped.

**Suspected, not checked:** EB trains routed over the graph may be unable to pass through the portals (stopping or vanishing at a tunnel mouth).

**Fix direction:** merge nodes that coincide in position across a layer change where the ways share an OSM node (or within a small tolerance at a portal), keeping layer only for genuinely separate crossings (bridges over tracks). Add a synthetic test with a two-layer portal join. Once fixed, the approach signals can be included in the overlay.

Evidence fingerprint: `manual:v1:waverley-track-graph-splits-at-tunnel-portals-a-ff88316caf153347`


## Fix


waverleyTrackData keyed a node by coordinate and OSM layer, so ways meeting
at a portal (layer -1 inside, 0 outside) ended at two nodes 0 m apart with
no edge. A coordinate now joins across layers only at a structure end: every
tunnel/bridge way there ends at it, and every layer present has a way ending
there. A bridge or tunnel passing over track keeps its own layer even on a
shared coordinate. Node ids stay as before for every unjoined vertex, so
stored EB berth anchors still name valid edges.

Committed scene: 28 cross-layer coincident vertices, all way-end portals or
abutments; components 22 -> 1. Synthetic tests: portal + abutment join
(and ids stable), crossings stay apart, an EB train steps through a tunnel
and enters from the open end of the approach rather than the tunnel mouth.

Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>
Deltic-Lane-Tip: a7cb7e5e9f9222db372dc9c8aeb1766f9edd33c2

### Verification summary (2026-12-12T09:11:01Z, deltic:manual run=verify-20261212T091029Z-390c6f6b verified_fix_run=fix-20261211T180913Z-a50e09c7 verdict=close)

Verifier note: Manual verify: Verified on origin/main (d94cf347b): fix b3baca2e21a6 adds structureEnds() in core/waverley-anchors.ts to join cross-layer coincident vertices at portals/abutments while keeping crossings separate and node IDs stable; kings-cross-src node --test core/tests/waverley-anchors.test.ts passed 13/13.

## Notes
