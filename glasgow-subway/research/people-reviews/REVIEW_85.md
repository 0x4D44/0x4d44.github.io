# Under Glasgow: independent review of the people (review 85)

- **Build under review:** working-branch tip `11f704da` ("review 84 fixes"), served at `http://127.0.0.1:8611/`.
- **Control:** `5e51f343` (review 84's tree, 8.998), at `http://127.0.0.1:8613/`.
  - Served `people.js` matches `git show <sha>:glasgow-subway/js/sim/people.js`: 36e1d381 (HEAD), 1950337e (control). `bodyfit.js` 99878178 on both.
- **What changed against the control:** `js/sim/people.js` only (17 lines), plus the REVIEW_84.md file. No model, texture, meta, bodyfit or e2e file changed.
  - `_walkerCap`: the 0.3 m/s floor now applies only to the term along the way the walker faces; the term along the heading `_step` picked has no floor (people.js 1617-1620).
  - `_deeper` (new, 1592-1594): a step that ends further inside the floor than the start passes `_freeStep`'s 0.22 m inset (binary search on the inset, 20 `_onFloor` calls per failed step).
  - `standBack` scores a spot +50 when the straight way to it passes within 1.0 m of the player (1760-1761).
  - The walk-off put-on-slab fires only when the person is more than 1 m behind the player's facing plane (the "> 16 m away" branch is gone, 1371).
- **Rubric:** `research/people-rubric.md`. Score = 0.6 x typical + 0.4 x worst tenth. Gate: mean above 9 and no category below 8.
- **How it was run:** headless Chromium (Playwright, swiftshader), never more than two browsers; the real sim at 1/30 s after `__sim.loop(false)` and `chars.every(c => c.node)`.
- **Main battery:** `rec2.mjs` at HEAD, 130 s, 50 runs, the same station mix as reviews 82-84 (St Enoch inner x10; Partick, Buchanan Street, Kinning Park, Ibrox outer x6; Hillhead outer x4; Cowcaddens outer, Kelvinbridge inner, Bridge Street outer, Govan outer x3). `head.sh`, `head.log`.
- **Control traces:** review 84's 50 `e/*_new_*` traces are of this exact control tree; linked here as `e/*_old_*`.
- **Scripts (all in this directory):**
  - **Reused (checked):** `rec2.mjs`, `an.py`, `agg2.py`, `perm.py`, `ss.py`, `worst.py`, `paused.py`, `wfreeze.py`, `loop.py`, `newrisk.py`, `farcmp.py`, `hitch.mjs`, `near.mjs`, `near2.mjs`, `sb.mjs`, `fwatch.mjs` (patched: reports `floor(deeper-ok)` when `_deeper` would pass the step).
  - **New:** `sbdiag.mjs` (sb.mjs plus, every 30 frames, why each of the five headings fails); `hsum.py` (hitch trace summary); `nsum.py` (near.txt summary -> `near_sum.txt`); `probes.sh`, `fw.sh`.

## Scores

| # | Category | Weight | Typical | Worst tenth | Score |
|---|---|---|---|---|---|
| 1 | Walking | 20 | 9.3 | 8.45 | **8.96** |
| 2 | Arms and hands | 10 | 9.4 | 9.0 | **9.24** (carried) |
| 3 | Faces | 10 | 9.1 | 8.65 | **8.92** (carried) |
| 4 | Standing, sitting, behaviour | 10 | 9.2 | 8.5 | **8.92** |
| 5 | Range of people | 10 | 9.2 | 8.8 | **9.04** (carried) |
| 6 | Clothing | 15 | 9.3 | 8.7 | **9.06** (carried) |
| 7 | Luggage | 10 | 9.35 | 8.4 | **8.97** (carried) |
| 8 | Whole bodies | 15 | 9.25 | 8.8 | **9.07** (carried) |
| | **Weighted mean** | 100 | | | **9.02** (9.0205) |

**Gate: MET, narrowly.** Mean 9.0205 > 9; no category below 8 (lowest: Faces and Standing, 8.92).

The margin is 0.02. It rests on Walking, which gains because the deterministic St Enoch hard brake and most of the near-eye hard brakes are gone. Those brakes have been replaced, in part, by short stop-and-give-up episodes (item 1). Those episodes are milder than a 3.9 m/s2 brake or review 83's 11-70 s freezes. They are still a visible flaw in the first seven seconds of every St Enoch visit. A reviewer who weighted that item more heavily would put Walking at about 8.9 and the gate back to not met.

### Change against review 84 (8.998)

| Category | Change | Why |
|---|---|---|
| Walking | +0.09 | **Gained:**<ul><li>hard brakes within 2 m of the eye **2 against 12**, within 3 m 22 against 36 (`worst.py`);</li><li>the St Enoch `elder_man_suit` frame-184 brake (all 10 control visits) is gone;</li><li>stutterers 72 against 86;</li><li>walkers ever within 1.8 m of the eye 37 against 72 (`newrisk.py`);</li><li>synthetic near-starts: no one-frame stop at Partick other than the 15.9 m/s2 case both builds share (control 24.0 and 25.2).</li></ul>**Lost:**<ul><li>in every St Enoch visit two walkers stop, stand 2.5 s in the walk state and give up their walk (item 1);</li><li>`near.mjs` at St Enoch: 6/11 reach the target against 11/11.</li></ul>**Not significant:** hard brakes 4.24 against 4.50 a run (p = 0.74); within 8 m 51 against 64 (p = 0.39); one-frame stops 13 against 4, but review 84's control tree `351a4646` also had 13, so this is run-to-run spread. |
| Standing | +0.04 | **Gained:**<ul><li>walk-mode freezes within 3 m 0 against 1 (the 73.8 s at 2.44 m);</li><li>walk-off loops: worst 4.2 s against 12.9 s, none near the eye (the 10.3 s loop at 2.59 m is not seen);</li><li>`sb.mjs`: the edge-stuck stander now always steps in.</li></ul>**Still there / new:**<ul><li>walk-mode freezes of 10 s or more at 20 m: **4 against 2**, including a **91.5 s** one (item 2). Total frozen seconds are flat: 163.7 against 169.5.</li><li>At St Enoch two people now stand 1.12 m and 1.30 m from the player for about 26 s in every visit (control: one at 0.93 m).</li></ul> |
| Others | 0 | Nothing touching them changed (one file, steering only). Carried from review 84. |

## 1. Builder's claims: verdicts

| # | Claim | Verdict | Evidence |
|---|---|---|---|
| 1 | `_walkerCap`: only the facing term is floored at 0.3; the heading term brakes to 0. `near.mjs` at Partick has no one-frame stop above 3.9 m/s2 except the 15.9 case; St Enoch `elder_man_suit` and `sum_loose_shorts_w` show no hard brake. Review 83's walk-mode freezes have not returned. | **PARTLY TRUE.** | **The code is as described.**<br>**Builder's checks: TRUE.**<ul><li>`near.mjs` Partick (`near_sum.txt`): max decel 3.0 in 10 of 11 cases plus the shared 15.9 (D 1, L 0.3). The control has 24.0, 25.2, 5.1, 5.1 and 3.9.</li><li>Buchanan Street: max 5.7 against the control's 19.7 and 10.4.</li><li>St Enoch hitch traces (`hitch_se_*_8611.txt`, frames 120-700): no hard brake for either person. `sum_loose_shorts_w` eases 1.03 -> 0 over frames 138-150 (about 2.6 m/s2).</li></ul>**"Freezes have not returned": PARTLY FALSE.**<ul><li>The long cap freezes (11-70 s) are not back: `wfreeze.py` finds 0 within 3 m.</li><li>A short form of the freeze is back, ended by the `stuckT > 1.6` give-up. `near.mjs` cases frozen 1.4-1.8 s in walk / walk-paused that then **abandon the walk 3.5-3.9 m short**:<ul><li>St Enoch 5/11 (control 0/11);</li><li>Partick 8/11 (control 0/11; there the control braked instead);</li><li>Buchanan Street 8/11 (control 2/11).</li></ul></li><li>In the game this happens in **all 10** St Enoch visits (item 1).</li></ul> |
| 2 | `_freeStep` lets someone inside the 0.22 m margin step deeper (`_deeper`); `standBack` +50 for a way within 1 m of the player. `sb.mjs` frozen 55 s -> 3 s, both on the platform. | **PARTLY TRUE.** | **The edge part is fixed:**<ul><li>in 8/8 HEAD runs of `sb.mjs` / `sbdiag.mjs` the stander leaves x = 1.303 (max x 2.9-4.3);</li><li>the control is frozen **55.0 s in 6/6** runs.</li></ul>**"55 -> 3 s" is one draw from a spread** (the probe is not deterministic on HEAD). Frozen seconds over 8 HEAD runs: **51.8** (longest 23.8), 3.0, 3.0, **28.3** (longest 15.2), 3.0, 3.0, 1.1, 4.3. In the long ones the stander is off the edge but held walk-paused at 1.68-1.76 m from the player, blocked by door queuers. `sbdiag_new_3.txt` at frames 300-990: every heading fails on `p:girl_small:queue` or `go`, and the retry `wait` runs 6 s at a time.<br>**In the battery:**<ul><li>walk-mode freezes of 3 s or more: 4 (163.7 s) against 6 (169.5 s);</li><li>within 3 m: 0 against 1;</li><li>10 s or more: 4 against 2 (`ib_new_4` `19:man_commuter` 91.5 s; `kb_new_3` `1:woman_elder` 12.4 + 13.7 + 46.1 s; both about 20.3 m from the eye, after the stand-back when the doors open).</li></ul>`fwatch.mjs` at Kelvinbridge (`fw_kb_4.txt`) caught one live: `woman_elder` `standingBack`, the line to her target blocked by `ya_spiky:stand`, walk-paused for more than 10 s. The +50 score was not isolated. |
| 3 | Rescue only when more than 1 m behind the player's facing plane. | **TRUE.** | <ul><li>One-frame jumps over 0.25 m: **0** against 1 (`newrisk.py`);</li><li>walk-off loops (`loop.py`): 7 episodes, 26.5 s, worst 4.2 s, 8 flips, against 6, 38.8 s, 12.9 s, 16 flips;</li><li>no loop within 12 m of the eye.</li></ul>Dropping the far branch left no unrescued long loop in 50 runs. |
| - | Builder's measure: hard brakes 32 against 28; within 8 m 5 against 10; stalls within 8 m 63 against 66. | **Direction PARTLY confirmed.** | My 50 runs: hard brakes **212 against 225**; within 8 m **51 against 64**; stalls within 8 m **419 against 395** (more, not fewer; p = 0.98 on the main five). None is significant except the within-2 m count. |

## 2. Review 84's top ten, re-measured

| # | Item | Now |
|---|---|---|
| 1 | St Enoch opening: hard brake at 1.8 m, stander at 0.93 m | **Brake gone; replaced** (item 1):<ul><li>`elder_man_suit` stops at frame 135 at 2.00 m from the eye and stays walk-paused from frame 150 to 209. He then stands at (3.343, 5.283), 1.30 m from the player, until frame about 1000. He was walking to (2, -4.9), 10.3 m on.</li><li>`sum_loose_shorts_w` stops at frame 150 (1.89 m eye), is walk-paused from 170 to 225, then stands 1.12 m from the player until about frame 1000 (control: 0.93 m).</li></ul>Same in all 10 runs. |
| 2 | Stand-back edge freeze (74 s) | **Edge cause fixed** (sb 8/8 step in). **Freeze class remains** away from the edge: 91.5 s at 20.4 m (item 2). |
| 3 | Hard brakes and stutterers up | **Better:** within 2 m 2 against 12; stutterers 72 against 86; per run 4.24 against 4.50 (n.s.). |
| 4 | Near-eye walk-off loop (10.3 s at 2.59 m) | **Not seen** in 50 runs (worst loop 4.2 s at 12.9 m or more). The go -> walk dead stop when the doors close is still there (item 5). |
| 5 | Put-on-slab visible jump | **Fixed** (claim 3): 0 jumps. |
| 6 | Door-queue gR halts | 14.6 against 16.1 a run (p = 0.33). Unchanged in kind. |
| 7 | Long boarder stalls near the camera | **Unchanged in kind:**<ul><li>`se_new_7` `10:adult_tie_suit` 6.1 s at 1.99 m (frame 1257);</li><li>`se_new_6` and `se_new_8` `6:sum_loose_shorts_w` 6.0 s at 1.80 m (frames 1061, 1065);</li><li>`pk_new_5` `6:adult_cap_shorts` 6.0 s at 2.05 m (frame 1218).</li></ul>Boarders motionless 5 s or more within 3 m: 4 against 3 (24.1 s against 20.0 s excluding the item-2 freeze). |
| 8 | Builder's checks don't exercise the change | **Partly again.** `near.mjs` was read for brakes only, not for the abandoned walks. `sb.mjs` was quoted from one run of a probe that ranges 1.1-51.8 s on HEAD. |
| 9 | Far riders at 8-10 m | Car riders on the far model at 8-10 m: 0 against 18 frames (main five). No code touched it; noise. |
| 10 | Carried items | Untouched. Carried. The e2e material check still covers the platform crowd only. |

## 3. Per-category reasoning

### 3.1 Walking: 8.96 (9.3 / 8.45)

**The typical case is a little better.** Fewer brakes near the eye, fewer stutterers, half as many walkers brushing the 1.8 m eye circle.

**The worst tenth is better than review 84 (8.3), but not clean:**
- The St Enoch brake is gone, but the same two people now walk up to the player, stop, hold about 0.5 s in a stalled stride, then 1.8-1.9 s in the quiet stance. After that they drop the walk, in every visit.
- The synthetic near-starts give the same result in about half the cases at three stations.
- One-frame stops near the eye are still seen. `se_new_4` `13:girl_leggings` frame 1494: 0.97 -> 0.06 m/s at 2.67 m, go -> walk as the doors shut. `se_new_7` `58:man_highland` frame 1422: 1.14 -> 0 at 2.63 m, in go. These are at control-like rates (review 84's own control had 13).

### 3.4 Standing, sitting, behaviour: 8.92 (9.2 / 8.5)

**The worst tenth gains:**
- no long freeze or walk-off loop within 3 m;
- the edge-pinned stander is freed.

**It stays at 8.5 because:**
- a 91.5 s walk-mode freeze still happens (at 20 m) and the deterministic probe still reaches 52 s 1.7 m from the player in 1 of 4 runs;
- at St Enoch two strangers now end their walk 1.1-1.3 m from the player and stand there about 26 s in every visit. On a quiet platform that is too close. One of them abandoned a 10 m walk to do it.

### Carried

Arms, Faces, Range, Clothing, Luggage and Whole bodies: no model, texture, shader or animation code changed (`git diff --stat 5e51f343 11f704da`: people.js steering only). Scores carried from review 84.

## 4. Top ten defects, in priority order

1. **St Enoch opening: two walkers stop, freeze 2.5 s in the walk state and abandon their walk, 1.1-1.3 m from the player, in every visit.**
   - **Evidence:** in all 10 `se_new_*`:
     - `4:elder_man_suit`: v < 0.05 from frame 135 at 2.00 m from the eye; `wP` frames 150-208; `s` from 209 at (3.343, 5.283) until about frame 1000.
     - `6:sum_loose_shorts_w`: stops at frame 150 at 1.89 m; `wP` 170-224; `s` from 225 at (3.926, 4.801).
     - `hitch_se_elder_man_suit_8611.txt`: target (2, -4.9), 10.3 m away when he gives up. The heading cap (`wcap` column) is 0 throughout the stop.
     - Control: he walks round and arrives at (2.013, -4.87) by frame 560 (with review 84's frame-184 brake).
   - **Cause:** the heading term of `_walkerCap` now caps to 0 while `_step`'s pass-1 pick still calls that heading clear 0.4 m ahead. The walker stands with a "clear" heading, `stuckT` passes 1.6 and `p.tx = null` ends the walk where it stands (people.js 1384). The walk is never re-planned round the player.
   - **Fix:** when the heading cap reaches 0 and the target is beyond the player, re-plan instead of waiting out `stuckT`:
     - retry `_step` with the other side forced (`p.side = -p.side; p.sideT = 1`); or
     - shift the target out of the 0.88 m circle; or
     - if neither works, end the walk at a spot 1.5 m or more from the player rather than where they stopped.
     - Probe: in the first 10 s at St Enoch, no walk-mode stillness over 0.5 s within 2.5 m of the eye, and both people reach targets.
   - **Reproduce:**
     - `node rec2.mjs http://127.0.0.1:8611 "mode=explore&q=high&line=inner&station=st-enoch" 15 x.json`, then inspect `plat['4:elder_man_suit']` frames 130-215;
     - `node hitch.mjs http://127.0.0.1:8611 "mode=explore&q=high&line=inner&station=st-enoch" elder_man_suit 120 700`.
2. **Stand-back walkers held in walk mode while blocked: up to 91.5 s.**
   - **Evidence:**
     - `ib_new_4` `19:man_commuter`, frames 1052-3780, frozen `wP` at (1.86, -16.341), 20.44 m from the eye, starting when the doors open (bays 10 at frame 985);
     - `kb_new_3` `1:woman_elder` 12.4 + 13.7 + 46.1 s at 20.3 m;
     - `fw_kb_4.txt` frame 1367/1577: `standingBack`, `toT: p:ya_spiky:stand`, `ahead: floor`, wait counting down, still at T = 10 s;
     - `sb.mjs` on HEAD: 2/8 runs frozen 28-52 s at 1.7 m from the player, blocked by `girl_small` queueing (`sbdiag_new_3.txt`).
   - **Cause:** `standBack`'s retry chain keeps `mode = 'walk'` (walk-paused) while `wait` runs, up to 14 tries of up to 6 s. A target whose way is blocked by a stander or a door queue is re-picked but not abandoned.
   - **Fix:**
     - hold the person in `stand` during a retry `wait`;
     - after 2 failed tries, drop the stand-back if they are already 0.4 m or more inside the edge;
     - prefer spots whose straight way has no stander within 0.45 m.
   - **Reproduce:** `node sbdiag.mjs http://127.0.0.1:8611 "mode=explore&q=high&line=inner&station=st-enoch"` (run 4-8 times); `python3 -I wfreeze.py new 3`.
3. **Walks abandoned 3.5 m short when they start near the player (synthetic).**
   - **Evidence:** `near_sum.txt`, HEAD:
     - St Enoch 5/11 (D 1 L 0; D 1.3 L 0, 0.3; beside +-1) frozen 1.4-1.7 s, `endD` 2.96-3.58;
     - Partick 8/11;
     - Buchanan Street 8/11.
     - They end standing 0.98-1.3 m from the player.
     - Control at St Enoch: 11/11 reach.
   - **Cause:** same as item 1.
   - **Reproduce:** `node near.mjs http://127.0.0.1:8611 "mode=explore&q=high&line=inner&station=st-enoch"`, then `python3 -I nsum.py near.txt`.
4. **Hard brakes near the eye remain (4.24 a run; 22 within 3 m).**
   - **Nearest:**
     - `hh_new_3` `68:adult_piper` frame 1191, 0.92 -> 0.16 at 1.94 m (g);
     - `kb_new_3` `77:woman_coat` frame 1183, 0.81 -> 0.18 at 1.94 m (g);
     - `gv_new_1` `71:ya_tattoo_tank` frame 1180 at 2.08 m (gR).
   - These are boarders at the doors, not wanderers.
   - **Reproduce:** `python3 -I worst.py new "se pk bs kp ib hh cc kb br gv"`.
5. **Go -> walk dead stop when the doors shut, near the eye.**
   - **Evidence:**
     - `se_new_4` `13:girl_leggings` frame 1494: 0.97 -> 0.06 m/s in one frame at 2.67 m, as bays go 10 -> 0, then creeps 0.06-0.15 m/s as a walk-off (flag B);
     - `se_new_7` `58:man_highland` frame 1422: 1.14 -> 0.00 at 2.63 m in `go`, doors open.
   - **Fix:** carry `p.sp` across the go -> walk hand-over and brake with `steerStep`.
   - **Reproduce:** `python3 -I an.py e/se_new_4.json` (`one_list`).
6. **Door-queue halts:** gR 14.6 a run (control 16.1, review 80's tree 11.8). Ibrox and Kinning Park are the worst. `python3 -I ss.py e/ib_new_*.json`.
7. **Long boarder stalls near the camera:**
   - `se_new_7` `10:adult_tie_suit` 6.1 s at 1.99 m (frame 1257);
   - `se_new_6` and `se_new_8` `6:sum_loose_shorts_w` 6.0 s at 1.80 m (frames 1061 and 1065, `ggP`);
   - `pk_new_5` `6:adult_cap_shorts` 6.0 s at 2.05 m (frame 1218).
   - Reproduce: `python3 -I paused.py new 5`.
8. **Probes the builder relies on are not deterministic on HEAD.**
   - `sb.mjs` ranges 1.1-51.8 s frozen across 8 runs.
   - The St Enoch traces are deterministic, but other stations are not.
   - Report a distribution over 5 or more runs, and read `near.mjs`'s `arrive` / `endD` / `frozenS` as well as `maxDecel`.
   - The e2e material check still covers the platform crowd only.
9. **`_deeper` cost and reach.**
   - Cost: every failed floor test now runs two 10-step binary searches (20 `_onFloor` calls), on every heading tried by every walker in the margin. This is not measured as a frame-time problem, but it is unbounded in a crowded edge.
   - Reach: it also lets a walker creep *along* the margin, since any step with a 1e-5 m gain in depth passes. No case was seen in traces.
   - Fix: require a minimum gain (for example 0.02 m), or run the search only when the start point is inside the margin.
10. **Carried, not re-measured:** far-face bake, crouch tail, seated cloth and bags, pick-up counter-swing, `adult_heel_boots` seated hover.

## 5. What could not be observed

- Motion was judged from root traces and state, not by watching. The 2.5 s item-1 stops include about 0.5 s in the walk clip at near-zero time-scale (stride held) before the quiet-stance switch. That is inferred from the `paused` logic (people.js 1559-1567), not seen.
- Whether the item-2 freezes at 20 m are on screen: `rec2` keeps the player's start yaw.
- The +50 `standBack` score was not isolated from `_deeper` in the sb probe.
- `aa=1` was not rendered.

## 6. What was sampled

- **`rec2.mjs`:** HEAD x50, against review 84's 50 traces of the control tree.
- **`near.mjs`:** Partick, St Enoch and Buchanan Street, HEAD and control, 11 cases each (`near.txt`, `near_sum.txt`). `near2.mjs` at Partick on both builds is identical to `near.mjs` (`near2_pk.txt`).
- **`sb.mjs` / `sbdiag.mjs`:** HEAD x8, control x6.
- **`hitch.mjs`:** St Enoch `elder_man_suit` and `sum_loose_shorts_w`, frames 120-700, both builds.
- **`fwatch.mjs`:** Ibrox outer x5, Kelvinbridge inner x5, HEAD (one catch: `fw_kb_4.txt`).
- **Analyses:** `agg2.py`, `worst.py`, `perm.py` (hardbrakes, hard_within8, stalls_within8, gR), `wfreeze.py`, `paused.py`, `loop.py`, `newrisk.py`, `farcmp.py`, `ss.py`.
