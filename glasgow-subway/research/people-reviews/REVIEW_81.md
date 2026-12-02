# Under Glasgow: independent review of the people (review 81)

- **Build under review:** HEAD of the working branch, `f49500c6` (code commits `7cf91bc2` steering and full-model budget, `6c837d35` and `f49500c6` face tints). Served at `http://127.0.0.1:8611/`.
- **Control:** `56069458`, served at `http://127.0.0.1:8610/`.
- **What changed against the control:** only `js/sim/people.js`:
  - `_railStep` pass mode now caps the pace at 0.35 m/s for anyone in the way;
  - `_step` adds a 0.42 m band cap along the picked heading (levels 0-1), and the not-facing fallback first tries a full step along the clear heading, or half-way round to it;
  - the full model is always used within 10 m (was 6);
  - `GARMENT_TINT` gains entries for `man_hoodie`, `ya_tattoo_tank` and `sum_crop_bike`.
- **Claims 2, 3 (nearest-first part) and 4 are not in the HEAD-against-control diff.** They landed in the control itself (`56069458`, "kept boarders step back on to the platform, stepped moves at a steady 0.55 m/s, model swaps nearest first"). Against the control they cannot show a difference. To check them I also served review 80's tree, `88c2482c`, from a `git archive` copy at `http://127.0.0.1:8612/`.
- **Rubric:** `research/people-rubric.md`. Score = 0.6 x typical + 0.4 x worst tenth. Gate: weighted mean above 9 and no category below 8.
- **How it was run:**
  - headless Chromium (Playwright, swiftshader), the real sim at **1/30 s** ticks (`__sim.loop(false)`, then `sim.tick(1/30); sim.sync(1/30)`);
  - every probe calls `__sim.render()` and waits for `__sim.sim.crowd.chars.every(c => c.node)` (full model attached) before ticking.
- **Scripts and traces** are in this directory:
  - `rec.mjs`, `an.py` and `agg.py` (review 80's, unchanged);
  - `ss.py` (stop-start in queues), `farsum.py`, `kept.mjs`, `strand.mjs` and `strand2.mjs` (people left off the platform floor), `face.mjs`;
  - traces `e/<st>_<new|old>_<k>.json`, probe output `k2/`, stills `shots/`.
  - Every finding also gives the page query, frame and measure, so it can be rerun without these scripts.
- **Process note (my error):** one probe batch was launched through `xargs` with unquoted `&` in the URLs. For about a minute it started many browsers at once, over the two-browser limit, and the kernel killed some for lack of memory. I killed them all. None of that batch's output is used here. The batch ran after the main `rec.mjs` battery had finished. I cannot say whether it disturbed the builder's e2e on 8614.
- **Builder's probes:** none of `tools/probes/*.mjs` waits for `chars.every(c => c.node)`. They still measure the far model only (review 80's note stands). I did not use them for any number below.

## Scores

| # | Category | Weight | Typical | Worst tenth | Score |
|---|---|---|---|---|---|
| 1 | Walking | 20 | 9.3 | 8.45 | **8.96** |
| 2 | Arms and hands | 10 | 9.4 | 9.0 | **9.24** |
| 3 | Faces | 10 | 9.2 | 8.5 | **8.92** |
| 4 | Standing, sitting, behaviour | 10 | 9.1 | 7.5 | **8.46** |
| 5 | Range of people | 10 | 9.15 | 8.9 | **9.05** |
| 6 | Clothing | 15 | 9.3 | 8.7 | **9.06** |
| 7 | Luggage | 10 | 9.35 | 8.4 | **8.97** |
| 8 | Whole bodies | 15 | 9.2 | 8.4 | **8.88** |
| | **Weighted mean** | 100 | | | **8.95** (8.947) |

**Gate: NOT MET.** The mean of 8.95 is not above 9. No category is below 8, but Standing (8.46) is the nearest.

### Change against review 80 (8.99)

| Category | Change | Why |
|---|---|---|
| Walking | +0.02 | Hard brakes and one-frame stops are down about 2x (claim 1). Against that, stalls are up 27% (p = 0.006) and stop-start halts in door queues are up 46%. |
| Faces | +0.04 | No far model within 10 m in an arriving train (nearest 10.0 m, was 6.05 m). But far-model frames on the platform at 12-18 m are up 76%. |
| Standing | **-0.46** | Re-measured, not a regression. People left **standing in mid-air over the track** after the train leaves, for the rest of the visit, as close as 3.3 m, in 6 of 14 HEAD station runs (item 1). The control and review 80's tree do it as often. Review 80 saw only one 7 cm case. Doorway stop-start is also worse. |
| Range | +0.05 | The shared-face pair and trio now read as different people by colouring. |
| Whole bodies | -0.08 | The new copper and chestnut tints expose a flat, pale scalp wedge at the parting of `ya_tattoo_tank` and `sum_crop_bike` (item 4). Black hair hid it. |
| Arms, Clothing, Luggage | 0 | Nothing touching them changed. Carried. |

## 1. Builder's claims: verdicts

| # | Claim | Verdict | Evidence |
|---|---|---|---|
| 1 | Pass mode eases to 0.35 m/s, veer cap within 0.42 m, the fallback steps along the clear heading. Hard brakes 9.8 -> 3.0 a run; stalls 34 -> 41 a run "within noise". | **PARTLY TRUE.**<ul><li>**The code is as described** (`people.js` 1613, 1617-1620, 1675).</li><li>**Brakes: TRUE.** 26 full-model runs per build, 130 s at 1/30 s (St Enoch inner 10, and Partick, Buchanan Street, Kinning Park and Ibrox outer 4 each):<ul><li>hard brakes **3.2 against 6.1 a run** (83 against 158; within 8 m 28 against 60; p < 0.0001);</li><li>St Enoch alone 4.1 against 7.3;</li><li>one-frame stops **3 against 10** (within 8 m 1 against 4).</li></ul></li><li>**Stalls: not noise; worse.**<ul><li>Stalls of 1 s or more: **34.4 against 27.2 a run** (895 against 706). Station-normalised permutation test p = 0.006. HEAD is higher at **all five stations** (se 34.8/32.1, pk 29.0/20.3, bs 31.3/20.5, kp 26.5/15.8, ib 50.0/39.8).</li><li>Stall seconds 2016 against 1638. Stalls of 3 s or more 74 against 53. Within 8 m 259 against 226; within 4 m 161 against 135.</li><li>The builder's St Enoch-only, 5-run sample sits where the gap is smallest.</li></ul></li><li>**Door queues (state `gR`): worse.**<ul><li>Stop-go halts (moving over 0.4 m/s, then under 0.1 m/s for 0.2 s or more, then moving again): **17.3 against 11.8 a run** (449 against 307, p = 0.003).</li><li>People with 3 or more halts within 8 s: **44 against 22**.</li></ul></li><li>The worst tenth of the tail is not worse: the longest stall is 7.1 s in HEAD, against an 81 s stall in the control (`teen_skater`, bs_old_4).</li></ul> | `python3 -I agg.py`, `python3 -I ss.py e/*_new_*.json`; traces from `rec.mjs <base> "mode=explore&q=high&line=<l>&station=<st>" 130 out.json` |
| 2 | A kept boarder whose spot is off the platform floor walks back on to it. | **FALSE in effect** (and already in the control).<ul><li>People are still left standing off the floor for the rest of the visit, over the track once the train has gone (item 1):<ul><li>HEAD: **6 of 14 runs, 10 people**;</li><li>control: 4 of 10 runs, 6 people;</li><li>review 80's tree: 3 of 10 runs, 4 people.</li></ul></li><li>**Why the fix does not fire:** `release()` tests `_onFloor(x, z, 0)`. While the boarder's own update runs, `_goNow` is true, so `_floors()` counts the open doorways as floor. Every stranded kept boarder I traced was released "on the floor" at doorway x 0.04-0.41 (the platform starts at 1.245).</li><li>The `setBays` walk-off at door-close then gives up after 0.7-2.4 s (`walkB` -> `walkPB` -> `standB`) and nothing retries it.</li></ul> | `node kept.mjs <base> "mode=explore&q=high&line=outer&station=<st>" 130`; `node strand2.mjs ...` (traces how they got there) |
| 3 | Always the full model within 10 m (was 6); swaps nearest-first, 4 a frame. | **TRUE within 10 m; the platform pays for it.**<ul><li>**Arriving trains:** far-model rider frames at 6-10 m **0 against 2763** (26 runs). `farprobe.mjs`, St Enoch inner arrival: HEAD nearest far rider **10.00 m** (`ya_tube_heels`), control and review 80's tree **6.05 m** (`woman_student`, 25 riders far within 12 m).</li><li>**But** the budget now spent on riders within 10 m leaves the platform at 12-18 m on the far model far more often: **20402 against 11575 person-frames (+76%)**; at 14-16 m 13904 against 4917. Saloon riders at 10-14 m: 20351 against 15968.</li><li>The nearest-first order is in the control too.</li></ul> | `python3 -I farsum.py`; `node farprobe.mjs <base> "mode=explore&q=high&line=inner&station=st-enoch" 18 32` |
| 4 | Stepped rise: trapezoid, peak 0.55 m/s (was 0.83). | **TRUE** (and in the control).<ul><li>HEAD, 586 stepped-move frames over 4 runs: peak **0.553-0.577 m/s** (0.577 = `adult_baggy_knit`, bs_new_2 frame 1549; the excess is 1/30 s quantisation).</li><li>Feet: no non-fading rider over 5 cm except `boy_kilt` kp_new_3, 5.2 cm for 2 frames at 13.5 m.</li><li>The control made no stepped moves in its 26 runs, so the "was 0.83" rests on review 80's measure. The profile `trap()` gives exactly d/(dur-0.3) = 0.55 m/s.</li></ul> | `python3 -I an.py e/bs_new_2.json` (`rise_step_vmax`) |
| 5 | `man_hoodie` mid-brown hair and blue eyes; `ya_tattoo_tank` copper-auburn; `sum_crop_bike` chestnut. | **TRUE: they now read as different people. One new fault.**<ul><li>Stills at 0.55 m, at 3/4 and at 2.6 m on the full model, and on the far model (`forcelod=1`):<ul><li>`man_hoodie` (hair #dab58b x texture, blue eyes) against `man_student` (black, brown eyes): two people at a glance;</li><li>the trio is now black / copper / chestnut. With different clothes, they read as three women.</li></ul></li><li>The tints apply to the far model too.</li><li>**New:** the lighter hair exposes a flat, untextured scalp wedge at the front parting of `ya_tattoo_tank` and a pale patch and notch at `sum_crop_bike`'s crown and parting, plain at 0.55-1 m and on the far model's close view (item 4).</li><li>`ya_tattoo_tank`'s brows stay near-black (#0c0502) under copper hair. That fits dyed hair, so it is not marked down.</li></ul> | `node face.mjs <base> shots/x man_hoodie,man_student,ya_smile_halter,ya_tattoo_tank,sum_crop_bike [1]`; `shots/sheet_face.png`, `sheet_face34.png`, `sheet_lod.png` |

## 2. Review 80's top ten, re-measured

| # | Item | Now |
|---|---|---|
| 1 | Kept boarder stranded past the platform edge | **Worse than review 80 saw, in every build.** It is not 7 cm past the edge. It is 0.7-1.5 m past it, in the doorway, then **over the empty track** for the rest of the visit, in 43% of HEAD runs (see claim 2, item 1). |
| 2 | Near-camera dead stops and hard brakes | **Improved about 2x** (claim 1). Within 8 m: one-frame stops 4 -> 1, hard brakes 60 -> 28 (26 runs each). |
| 3 | Full arriving train over the full-model budget | **Fixed within 10 m**. Moved to the platform at 12-18 m (+76%). |
| 4 | Stalls | **Worse**: +27% a run, 5 of 5 stations, p = 0.006. Worst near the camera: `sum_loose_shorts_w` 6.03 s at 1.81 m (St Enoch, se_new_8 frame 1039); `elder_woman_coat` 5.87 s at 2.07 m (Buchanan Street, bs_new_2 frame 1154). |
| 5 | Stepped rise peaks at 0.83 | **Fixed** (0.55-0.58). |
| 6 | Held-up boarders eased inside the car | Still possible: 3 HEAD hand-overs with rootOff 0.47-0.59 m (`teen_tee` ib_new_4 frame 986, 0.589; `adult_baggy_knit` bs_new_2 frame 980, 0.533; `ya_knit` ib_new_2 frame 986, 0.474), none in the control. They are now carried by the stepped walk and the feet stay down. |
| 7 | Shared faces | **Fixed by colouring** (claim 5), with the new hairline fault. |
| 8-10 | Far-face bake, crouch tail, seated cloth and bags, pick-up, seated hover | No code touching them changed. Carried. Far faces are now seen less within 10 m and more at 12-18 m. |

## 3. Per-category reasoning

### 3.1 Walking: 8.96 (9.3 / 8.45)

**The worst tenth loses:**
- most near-camera dead stops: one-frame stops within 8 m 4 -> 1, hard brakes within 8 m 60 -> 28.

**It gains:**
- queue stop-start. Seen from 2.6-2.7 m, a girl in a door queue now goes 2.1 s stopped, 0.37 s at 0.64 m/s, 1.4 s stopped, 1 s creeping at 0.39 m/s, then 2.1 s stopped. The control's same person waits 1.9 s and then walks off at 1.1 m/s;
- 27% more stalls.

The net is a small gain.

### 3.2 Arms: 9.24. 3.6 Clothing: 9.06. 3.7 Luggage: 8.97

Carried. Nothing touching them changed.

### 3.3 Faces: 8.92 (9.2 / 8.5)

The closest far-model face is now 10 m, not 6-7.8 m, so the worst tenth rises. The far model is seen more often at 12-16 m on the platform, where review 65 and review 79 saw the baked mouths split, so the typical case does not rise.

### 3.4 Standing, sitting, behaviour: 8.46 (9.1 / 7.5)

The worst tenth is now dominated by people standing in mid-air where the train was. Details:
- full model, as close as 3.3-3.5 m;
- up to 4 at once (Buchanan Street);
- 80-90 s each, until the run ends;
- in 6 of 14 HEAD station runs.

That is rubric 0-3 ("broken") for those people, and it is common enough to be a player's normal view of a station after a departure. The typical case also loses a little to queue stop-start. This is a re-measurement: the control and review 80's tree do the same. Review 80's 8.92 was too high.

### 3.5 Range: 9.05 (9.15 / 8.9)

The last two flagged duplicates (`man_hoodie`/`man_student` and the trio) are separated by hair and eye colour.

### 3.8 Whole bodies: 8.88 (9.2 / 8.4)

**Worst tenth, new:** the exposed scalp wedge on two of the retinted women.

**Still there:**
- the far model's baked faces;
- the seated hover;
- the stranded people (scored mainly under Standing).

## 4. Top ten defects, in priority order

1. **People left standing in mid-air over the track after the train leaves (all builds; claim 2's fix never fires).**
   - **Evidence:**
     - `strand.mjs`, HEAD, Kinning Park, after 75 s: `man_kilt_casual` at crowd x 0.360, z 5.491. He is full model, visible and **3.51 m from the camera**, the outer train is gone, and he is in state `stand` with `bayOut`. The still `shots/kp_new_a.png` and `_d.png` show him standing on nothing beside the platform edge.
     - `strand2.mjs`, HEAD, Kinning Park, run 5:
       - `girl_ginger` released (kept) at frame 1283 at x 0.41, judged on the floor. Walk-off starts at frame 1491 (`walkB`), is paused at 1521 (`walkPB`) and gives up at 1550 (`standB`). She stays at x 0.405, **3.3 m** from the camera.
       - `ya_ginger_long`, kept at 1287 at x 0.04, gives up at 1563 and stays at x 0.071, **3.5 m**.
       - `boy_small` stays at x 0.285, 19.4 m.
     - `kept.mjs`, Buchanan Street run x1 (HEAD): `boy` x 0.407 z 9.36, `boy_small` x 1.102, `sum_shorts_asian_m` x 0.504, `teen_runner` x 0.461, each off the floor for 83-85 s. The floor starts at x 1.25.
     - Control, Buchanan Street x2: `staff_hivis` x -0.298, `ya_ginger_lad`, `teen_skirt`.
   - **Cause:**
     - `release()`'s new off-floor check calls `_onFloor`, which during the boarder's own update (`_goNow` true) includes the open doorway strips, so a boarder kept in the doorway is "on the floor".
     - At door-close, `setBays` gives them a pausable walk to the floor that reverts to `stand` when held up.
     - Line 1352 clears `bayOut` only once they are on the real floor, so nothing retries.
   - **Fix:**
     - In `release()`, test against `this.floor` only (not `_floors()`).
     - Make the `bayOut` walk unpausable, or re-issue it whenever a `bayOut` person is standing.
     - As a last resort, never let a person stand while `!_onFloor` with the bays closed: fade them, or move them to `_toFloor` out of view.
   - **Reproduce:** `test_sim.html?pr=1&aa=0&mode=explore&q=high&line=outer&station=buchanan-street` (or `kinning-park`). Render, wait for `__sim.sim.crowd.chars.every(c=>c.node)`, `__sim.loop(false)`, then tick 1/30 s for 75-130 s. List `crowd.people.filter(q => q.obj && !q.hidden && !q.onArrive && !q.stair && !crowd._onFloor(q.x, q.z, 0))`. It is not deterministic: about 40% of runs.
2. **Door queues stop and start more, and stalls are up 27% (claim 1's caps).**
   - **Evidence:** St Enoch run se_new_2, `5:girl_small`, `gR`, **2.7 m** from the camera:
     - frames 1089-1150 stopped;
     - 1154-1164 at 0.64 m/s;
     - 1167-1209 stopped;
     - 1211-1242 at up to 0.39 m/s;
     - 1243-1306 stopped.
   - The control (se_old_1, se_old_3): stopped 1091-1146, then walks off at 1.1 m/s.
   - The same in kp_new_2 `6:girl_school_kilt`, 2.6 m, frames 1095-1325.
   - **Totals:** gR halts 17.3 against 11.8 a run; stutterers 44 against 22; stalls of 1 s or more 34.4 against 27.2 a run (p = 0.006).
   - **Cause:** the new `pass ? 0.35` follow cap in `_railStep` holds a queuer at creeping pace behind the person ahead. The 0.36 m check and the hold-up logic then stop them again. Before, they waited once and then went.
   - **Fix:**
     - Cap only against someone who is not moving the same way: a same-way walker ahead should be followed at their speed.
     - Or apply the 0.35 floor only when the one in the way is within the hold-up cone and slower than 0.2 m/s.
     - Re-measure with `ss.py` and the stall count across all five stations, not St Enoch alone.
   - **Reproduce:** `test_sim.html?pr=1&aa=0&mode=explore&q=high&line=inner&station=st-enoch`, full model, 1/30 s. Trace `crowd.people` speed for `girl_small` over frames 1080-1330.
3. **The platform at 12-18 m is on the far model 76% more often.**
   - **Evidence:** 26 runs per build, platform far-model person-frames within 18 m: 20402 against 11575; at 14-16 m 13904 against 4917.
   - **Cause:** the riders within 10 m take the `maxHi` budget whatever it is, so platform people further out drop to the far model.
   - **Fix:** raise `maxHi` while a train is in, or reserve a platform share of the budget.
   - **Reproduce:** count `q.lod` for visible `crowd.people` at 12-18 m per frame, St Enoch inner, 130 s.
4. **The new hair tints expose a flat scalp wedge.**
   - **Evidence:**
     - `ya_tattoo_tank`, full model, 0.55 m front (`shots/new_ya_tattoo_tank_face.png`): a flat, lighter copper triangle at the front of the parting.
     - `sum_crop_bike` (`shots/new_sum_crop_bike_face.png`): a pale patch and a notch at the parting.
     - Larger still on the far model (`shots/sheet_lod.png`).
     - Black hair hid both in the control.
   - **Cause:** `scalp_alpha_hair_*` is tinted with the same flat multiplier as the hair cards, but it has no strand texture, so it shows as a solid lighter wedge.
   - **Fix:** tint the scalp darker than the hair (about 0.6x), or leave it near the root colour.
   - **Reproduce:** `tools/people_view.html?forcelod=0&tint=0`, then `__spawn('ya_tattoo_tank','stand',0.3,Math.PI)` and look from 0.55 m at head height.
5. **Long stalls near the camera** (both builds):
   - `sum_loose_shorts_w` 6.03 s at **1.81 m** (St Enoch, se_new_8, from frame 1039, `w`; control 5.87 s at 1.84 m);
   - `elder_woman_coat` 5.87 s at 2.07 m (Buchanan Street, bs_new_2, from frame 1154).
   - **Reproduce:** `an.py` `stall3_list` on a `rec.mjs` run of that station.
6. **A sharp end-of-walk stop at 1.8 m in every St Enoch run.**
   - **Evidence:** `6:sum_loose_shorts_w`, frames 142-152: 1.11 -> 0 m/s in 0.33 s (about 3.4 m/s²), in all 10 HEAD runs. The control is much the same: 1.08 -> 0 over frames 146-156.
   - **Other remaining one-frame stop:** `82:woman_mini` 0.81 -> 0.24 at 6.78 m (se_new_9, frame 2998).
   - **Fix:** brake to a stop over v²/(2 x 1.5 m/s²).
7. **Boarders fall short more often.**
   - **Evidence:**
     - Hand-overs with rootOff over 0.45 m: 3 in HEAD (0.47-0.59 m: `teen_tee` Ibrox ib_new_4 frame 986; `adult_baggy_knit` bs_new_2 frame 980; `ya_knit` ib_new_2 frame 986), 0 in the control.
     - Hand-overs 164 against 185, and boarders who reached their spot 51% against 56%, in 26 runs each.
     - The slower queues (item 2) are the likely cause.
   - The stepped walk now carries them with the feet down, so this is minor.
8. **Far-face bake faults** (carried). Now 10 m or more in trains, but more often at 12-16 m on the platform (item 3).
9. **Crouch tail** (carried; gait unchanged).
10. **Seated cloth and bags, pick-up counter-swing, `adult_heel_boots` seated hover** (carried; code unchanged).

## 5. What could not be observed

- Motion is judged from root traces, not from watching. The queue stop-start is scored from speeds, not from seeing the legs.
- The faces of the trio were judged on colouring and a few stills (0.55 m, 3/4, 2.6 m and 7 m). I did not verify whether the face meshes are still shared. If they are, the eyes and nose read alike at 0.55 m.
- The far-face, crouch, seated and pick-up items were not re-measured (no code touching them changed).
- The full-model runs are non-deterministic, so item 1's rate (about 40% of runs) is from 14 HEAD, 10 control and 10 review-80 runs.

## 6. What was sampled

- **`rec.mjs` full-model batteries,** HEAD and control in pairs, 130 s at 1/30 s, 26 runs per build: St Enoch inner x10; Partick, Buchanan Street, Kinning Park and Ibrox outer x4 each.
- **`kept.mjs`** (people off the floor, full model, 130 s):
  - HEAD: Kinning Park x4, Ibrox x4, St Enoch x2, Partick x2, Buchanan Street x2;
  - control: Kinning Park x4, Ibrox x4, Buchanan Street x2;
  - review 80's tree: Kinning Park x4, Ibrox x4, Buchanan Street x2.
- **`strand.mjs`** with stills: HEAD Kinning Park, control Ibrox.
- **`strand2.mjs`** origin traces: HEAD Kinning Park x5, Ibrox x1; control Kinning Park x4.
- **`farprobe.mjs`,** St Enoch inner arrival: 3 runs on each of the three builds.
- **`face.mjs`:**
  - `man_hoodie`, `man_student`, `ya_smile_halter`, `ya_tattoo_tank` and `sum_crop_bike`, 4 views each, on HEAD and the control;
  - the far model on HEAD for the three retinted people.
