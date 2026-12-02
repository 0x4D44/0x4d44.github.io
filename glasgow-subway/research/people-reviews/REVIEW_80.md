# Under Glasgow: independent review of the people (review 80)

- **Build under review:** HEAD of the working branch, `88c2482c` (code commits `90270a98`, `e0b13d86`, `5e2fccaf`). Served live at `http://127.0.0.1:8611/`.
- **Control:** `288f36e6` (the tree review 79 scored at 8.96), extracted with `git archive` and served at `http://127.0.0.1:8614/`.
- **What changed (code):** only `js/sim/bags.js` (strap column search), `js/sim/index.js` (`OUTSIDE_X = 1.0` keep rule; saloon `maxHi` 16 -> 20 in explore) and `js/sim/people.js` (`RISE_STEP_V = 0.55`, stepped rise in walking mode; full-detail range 15 -> 18 m). No model, texture, gait, arm, seat or platform-steering code changed.
- **Rubric:** `research/people-rubric.md`. Score = 0.6 x typical + 0.4 x worst tenth. Gate: weighted mean above 9 and no category below 8.
- **How it was run:** headless Chromium (Playwright, swiftshader), at most two browsers at once, the real sim at **1/30 s** ticks (`__sim.loop(false)`, then `sim.tick(1/30); sim.sync(1/30)`).
- **Scripts and raw traces** are in the review80 scratch directory: `rec.mjs` (recorder), `an.py` / `agg.py` / `farbins.py` (analysers), `kpx.mjs`, `keptx.mjs`, `farprobe.mjs`, `fitcmp.mjs`, `floor.mjs`; traces `e/<st>_<new|old>_<k>.json`. Every finding below also gives the page query, frame and measure, so it can be re-measured without them.

> **Important for every probe in `tools/probes/`.** `test_sim.html` streams `people.glb` (the full-detail model) only after a station frame is drawn, and the stream cannot finish while one synchronous `page.evaluate` runs the tick loop. None of the builder's probes waits for it, so **every builder probe measures the far model only** (I confirmed: after 30 s of ticks at St Enoch, `crowd.chars.every(c => c.node)` is false and every person, including those 1.8 m from the camera, is on the far model). My recorder calls `__sim.render()` and then waits for `__sim.sim.peopleGltf && __sim.sim.crowd.chars.every(c => c.node)` before ticking. I ran both conditions where it matters.

## Scores

| # | Category | Weight | Typical | Worst tenth | Score |
|---|---|---|---|---|---|
| 1 | Walking | 20 | 9.3 | 8.4 | **8.94** |
| 2 | Arms and hands | 10 | 9.4 | 9.0 | **9.24** |
| 3 | Faces | 10 | 9.2 | 8.4 | **8.88** |
| 4 | Standing, sitting, behaviour | 10 | 9.2 | 8.5 | **8.92** |
| 5 | Range of people | 10 | 9.1 | 8.85 | **9.00** |
| 6 | Clothing | 15 | 9.3 | 8.7 | **9.06** |
| 7 | Luggage | 10 | 9.35 | 8.4 | **8.97** |
| 8 | Whole bodies | 15 | 9.2 | 8.6 | **8.96** |
| | **Weighted mean** | 100 | | | **8.99** (8.992) |

**Gate: NOT MET.** The mean of 8.99 is not above 9. No category is below 8.

### Change against review 79 (8.96)

| Category | Change | Why |
|---|---|---|
| Walking | 0 | Platform steering is byte-identical to the control. On the same-session batteries HEAD is not better: on review 79's measure, HEAD 66 hard brakes (27 within 8 m) against 52 (11), and 10 one-frame stops (5 within 8 m) against 3 (1). The rise now steps (feet stay down) but peaks at 0.83 m/s, not 0.55. |
| Arms | 0 | No arm code changed. |
| Faces | +0.04 | Far-model frames within 18 m on the platform are down 5.5x (5208 against 28501). Within 15 m they are unchanged (4103 against 4058), and a full arriving train still puts 10-13 riders within 18 m on the far model, the nearest at 7.4 m. |
| Standing | +0.12 | The vestibule levitation is gone (0 of 50 HEAD runs against 6 of 50 control runs, three probes). The time-out hand-over at the door that floated two boarders 42 cm (control) now keeps them on the platform. **New:** a kept boarder can be stranded in the doorway strip, past the platform edge, for the rest of the visit (item 1). |
| Range | 0 | Unchanged. |
| Clothing | 0 | Unchanged. |
| Luggage | +0.03 | `man_kilt_casual`'s far-model rucksack has its straps (`bagAudit().strapless` 1 -> 0). |
| Whole bodies | +0.08 | Levitating boarders gone from every audit. The seated hover, legs-past-the-edge kept boarder (item 1) and far models at 7-11 m in an arriving train remain. |

## 1. Builder's claims: verdicts

| # | Claim | Verdict | Evidence |
|---|---|---|---|
| 1 | A standing rider moved to a new spot walks there with the gait in walking mode, no faster than 0.55 m/s. Kinning Park audit: floating boarders 5 of 40 -> 1 of 40 (4-5 cm). | **PARTLY TRUE.**<ul><li>**The feet: TRUE.** No HEAD rider floated in any Kinning Park audit:<ul><li>builder's `kp.mjs` (far model, 0.05 s, 4 s of the dwell): **HEAD 0 of 15, control 2 of 15** (`boy_kilt` 25 cm and 13 cm);</li><li>my `kpx.mjs` far model, 1/30 s, whole dwell + 60 s, fades included: **HEAD 0 of 20, control 4 of 20** (`woman_scarf` and `adult_beret` 42 cm; see claim 2);</li><li>`kpx.mjs` full model: 0 of 15 both builds;</li><li>`rec.mjs` saloon audit, 11 runs per build over 5 stations: no non-fading rider over 5 cm in either build.</li></ul></li><li>**The one stepped rise I caught** (`rec.mjs` Kinning Park run 1, `adult_beret`, rootOff 0.37 m, a 2.157 m move over 3.92 s, frames 1490-1606, far model, 19.7-21.9 m away): feet 0.0-0.8 cm above the floor all the way. Good.</li><li>**The speed: FALSE.** 0.55 m/s is the *average*. The tween is smoothstep, so the peak is 1.5x: **0.83 m/s** (frames 1539-1556), and 66 of its 116 frames are above 0.56 m/s. The upper body stays in the stand clip while the legs walk.</li></ul> | `node tools/probes/kp.mjs <base> 15`; `node kpx.mjs <base> 20 0` and `... 15 1`; `node rec.mjs http://127.0.0.1:8611 "mode=explore&q=high&line=outer&station=kinning-park" 130 e/kp_new_1.json` then `python3 -I an.py e/kp_new_1.json` (`rise_step_vmax`) |
| 2 | A boarder whose walk ends more than 1.0 m from the car's centre line stays on the platform. | **PARTLY TRUE, with a new defect.**<ul><li>**It works where it fires.** Kinning Park, far model, 1/30 s (`kpx.mjs`, deterministic): in the control, the timed-out pair `woman_scarf` and `adult_beret` (stuck 6.03 s at the door, frame 1271-1272) are handed over and float **42 cm**, sliding 0.88 m and 1.69 m, about 20 m from the camera, in 4 of 20 runs. In HEAD both are kept, every run: `woman_scarf` (car x 1.694) walks back on to the platform; `adult_beret` (car x 1.482, 0.40 m from the car side) stands at the edge.</li><li>**Review 79's St Enoch abreast pair could not be reproduced** in either build: 3 full-model St Enoch runs per build, hand-over rootOff max 0.16 (HEAD) and 0.12 (control). Over all 22 full-model runs the largest rootOff is 0.37 m (`adult_beret`, Kinning Park, HEAD). So the original event is unverified, as the builder says.</li><li>**New defect:** a boarder kept while still in the doorway strip is released where they stand, which can be **past the platform edge** (item 1): `teen_ginger`, Kinning Park, x 1.181 against an edge at 1.25, 10 cm from the car side, for 82 s.</li><li>The rule only looks at \|x\| > 1.0. A boarder held up *inside* the car (review 79's `woman_midi`, 1.24 m short) is still handed over and eased.</li></ul> | `node kpx.mjs http://127.0.0.1:8614 20 0` (control floats) and `node kpx.mjs http://127.0.0.1:8611 20 0` (kept: `[[1271,"woman_scarf",6.03],[1272,"adult_beret",6.03]]`); `node keptx.mjs <base> "mode=explore&station=kinning-park&line=outer" 75 0` |
| 3 | Full-detail people out to 18 m (was 15) at high quality, and 20 riders a saloon in explore (was 16). | **TRUE in the code; partly effective.**<ul><li>**Platform**, 11 full-model runs per build: far-model person-frames within 18 m **5208 against 28501**; within 15 m **4103 against 4058** (no change).</li><li>**Trains:** within 15 m 20856 against 29754; within 18 m 61235 against 81585.</li><li>**But a full train still exceeds the budget.** St Enoch, inner train arriving (sim 22-32 s): 30-33 riders within 18 m, 20 on the full model, so **10-13 on the far model**. 18 riders were on the far model within 12 m for 0.5-4 s each. The nearest were `teen_hood` 7.44 m, `girl` 7.70 m, `ya_tube_heels` 7.81 m, and `adult_vneck` at 11.3 m for 4.1 s.</li><li>The swap loop takes at most 4 swaps a frame in array order, not nearest first.</li></ul> | `python3 -I farbins.py e/*.json`; `node farprobe.mjs http://127.0.0.1:8611 "mode=explore&q=high&line=inner&station=st-enoch" 18 32` |
| 4 | Rucksack straps are fitted on the far model too (`man_kilt_casual` had none). | **TRUE.**<ul><li>Builder's `bag.mjs` (Hillhead, before `people.glb` arrives): **HEAD `strapless []`, `man_kilt_casual` strapN 2**; control `strapless ["man_kilt_casual"]`, strapN 0.</li><li>No other fit changed: the full and far fits of all 99 people (198 fits, `fitcmp.mjs` in `people_view`) are identical between builds.</li><li>This only matters until `people.glb` arrives; after that the far model wears straps fitted to the full model in both builds.</li><li>I could not get a usable picture of the far-fit straps in the game page (the station camera overwrote mine), so their look is not scored up.</li></ul> | `node tools/probes/bag.mjs <base> 2`; `node fitcmp.mjs <base> fit_<tag>.json` |
| 5 | Walking stops: HEAD 0 one-frame stops and 1-2 hard brakes per run against the control's 1 and 8-11 (`stop.mjs`, Partick, 2 x 130 s). | **FALSE as an improvement.** Neither measure shows HEAD better, and the platform walking code is identical in both builds.<ul><li>**Builder's `stop.mjs` reproduced** (Partick, 3 x 130 s per build): HEAD one-frame stops **0/0/0**, hard **1/0/0**; control **0/0/0**, hard **0/2/0**. The control's 8-11 does not reproduce. On this measure both builds read near zero.</li><li>**Review 79's measure** (1/30 s, full model, 11 runs per build: St Enoch 3, Partick 2, Kinning Park 3, Ibrox 1, Buchanan Street 1; hard brake = over 0.8 m/s to under 0.2 m/s within 6 frames): **HEAD 66, 27 within 8 m**; control 52, 11 within 8 m.<ul><li>One-frame stops (over 0.8 to under 0.25 in one frame): **HEAD 10, 5 within 8 m**; control 3, 1 within 8 m.</li></ul></li><li>**The builder's definitions run on the same 1/30 traces:** 2-frame stops HEAD 24 against 11; frames decelerating over 6 m/s² 316 against 324.</li></ul> | `node tools/probes/stop.mjs <base> partick 130 3`; `python3 -I agg.py` over `e/*.json` |

### Which stop measure is right

Review 79's measure is the right one for the rubric ("starts and stops without a hop"). The builder's `stop.mjs` falls short on four counts:

1. **It ticks at 0.05 s.** The game runs at 1/30 or finer, and the steering and brakes behave differently at 20 Hz.
2. **Its "hard" count is too strict.** It counts single frames that drop more than 0.3 m/s at 20 Hz (over 6 m/s²). A walker stopping from 1 m/s in 0.15-0.2 s, which reads as a dead stop, spreads its drop over 3-4 frames and is never counted. It also counts frames, not stops.
3. **It runs on the far model only** (see the note above).
4. **Two runs are too few.** Runs differ by a factor of 2-3 (St Enoch HEAD 5-11 a run), so 2 runs cannot separate 1-2 from 8-11.

Review 79's measure has the right threshold: 0.8 m/s to under 0.2 m/s within 0.2 s is an average of at least 3 m/s², above what a walker shows on a one-step stop.

Since no platform walking code changed, HEAD and the control should walk alike, and the measured gap is mostly run-to-run variance. Either way, the claimed improvement does not exist.

## 2. Status of review 79's top ten

| # | Item | Now |
|---|---|---|
| 1 | Abreast-pair glide (St Enoch, rootOff 1.27 m) | **Not reproduced in either build** (rootOff max 0.16 at St Enoch, 0.37 overall). The time-out hand-over at the door is now kept (claim 2), so the 0.7-1.3 m slide from outside the car cannot happen. A boarder held up inside the car can still be eased (unverified). |
| 2 | Vestibule levitation | **Fixed.** 0 of 50 HEAD runs against 6 of 50 in the control (`kp.mjs` 0/15 against 2/15; `kpx` far 0/20 against 4/20; `kpx` full 0/15 against 0/15). |
| 3 | Stalls | **Unchanged** (same code). HEAD: 316 stalls of 1 s or more, 667 s in total, 17 of 3 s or more, 99 within 8 m. Control: 290, 630 s, 21, 78. Worst HEAD:<ul><li>`girl`, Partick, 6.4 s at 6.8 m;</li><li>`girl_small`, Ibrox, 6.0 s at 10.8 m;</li><li>`man_hoodie`, St Enoch, 3.9 s at **2.1 m**.</li></ul> |
| 4 | Near-camera dead stops | **Still there** (same code). HEAD one-frame stops within 8 m:<ul><li>`elder_woman_coat` 0.87 -> 0.12 m/s at 1.75 m (Buchanan Street);</li><li>`adult_cyclist` 1.17 -> 0.00 at 3.9 m (Buchanan Street);</li><li>`teen_boy` 0.93 -> 0.00 at 3.3 m (Kinning Park);</li><li>`boy_kilt` 0.81 -> 0.00 at 5.8 m, twice (Ibrox).</li></ul> |
| 5 | Hard brakes | 66 against 52 (same code; variance). |
| 6 | Shared faces | Not re-rendered: models, textures and face code are byte-identical to the control. Carried. |
| 7 | Far-face bake faults seen closer | Exposure is lower on the platform at 15-18 m, but unchanged within 15 m and in arriving trains (claim 3). The faults themselves are unchanged. |
| 8 | Crouch tail | Not re-measured: gait code unchanged. Carried. |
| 9 | Seated cloth and bag interpenetration | Unchanged code. Carried. |
| 10 | Pick-up counter-swing; `adult_heel_boots` seated hover | Unchanged code. Carried. |

## 3. Per-category reasoning

### 3.1 Walking: 8.94 (typical 9.3, worst tenth 8.4)

Nothing in platform walking changed, and the batteries agree. HEAD's own worst tenth on the review-79 measure:
- 5 one-frame dead stops within 8 m (1.75-5.8 m);
- 27 hard brakes within 8 m;
- stalls up to 6.4 s at 6.8 m, and 3.9 s at 2.1 m.

The saloon's stepped rise now keeps the feet down, a real fix, but the body glides at up to 0.83 m/s with a standing upper body. That case is rare and far away (20 m), so it does not move the score.

### 3.2 Arms and hands: 9.24 (9.4 / 9.0)

Carried. No arm code changed. The stepped rise keeps the stand clip's still arms while the legs walk; it is minor at the distances seen.

### 3.3 Faces: 8.88 (9.2 / 8.4)

The faces are unchanged. Exposure of far faces:
- **Lower on the platform:** 15-18 m is now mostly full model.
- **Unchanged within 15 m** on the platform.
- **In a full arriving train,** 10-13 riders within 18 m are on the far model, the nearest at 7.4-7.8 m for 1.2-1.4 s.

The worst tenth goes up a little, not to review 78's level.

### 3.4 Standing, sitting, behaviour: 8.92 (9.2 / 8.5)

**The worst tenth loses:**
- the vestibule levitation;
- the 42 cm float of timed-out boarders at the door.

**It gains:**
- a kept boarder stranded in the doorway strip past the platform edge, 10 cm from passing trains, for 82 s (1 in 11 runs; item 1);
- long stalls, as before.

### 3.5 Range: 9.00. 3.6 Clothing: 9.06.

Carried. Nothing that touches them changed.

### 3.7 Luggage: 8.97 (9.35 / 8.4)

The far-model straps are fixed: before `people.glb` arrives every rucksack wearer has two straps. The worst tenth is still the seated bag interpenetration of review 79 (code unchanged).

### 3.8 Whole bodies: 8.96 (9.2 / 8.6)

No levitating boarders in any audit. Still in the worst tenth:
- the stranded kept boarder's feet hang over the platform gap, about 7 cm past the edge with toes toward the car;
- the far model shows in a full arriving train at 7-11 m;
- the seated hover is carried.

## 4. Top ten defects, in priority order

1. **New: a kept boarder can be left standing past the platform edge for the rest of the visit.**
   - **Evidence:** `rec.mjs` Kinning Park run 1 (HEAD, full model), crowd person `11:teen_ginger`, 12.9 m from the camera.
     - She is on the door route (`gR`) from frame 1169, held up repeatedly, and reaches x 1.181, z -8.686 at frame 1446.
     - She is kept at about frame 1489. Her walk-off after the doors close starts at frame 1490 (`wP`), stays paused 78 frames without moving, and reverts to standing at frame 1568.
     - She then stands at x 1.181 until the run ends (frame 3899, **82 s**).
     - The platform floor starts at x 1.25 (`crowd.floor` x0; `_onFloor(1.181, -8.686)` = false) and the car side is at 1.085. She stands **7 cm past the platform edge, 10 cm from the car body**, while trains leave and arrive.
   - **Also:** Ibrox run 1, `12:teen_tee`, kept at x 1.437 (0.19 m inside the edge, 0.35 m from the car side) from frame 1488 to the end (80 s), 14.5 m away.
   - **Control:** no keep rule; such boarders were handed over instead.
   - **Cause:** the new `OUTSIDE_X` branch returns `'keep'`, and the time-out path in `AnimCrowd.update` (line ~1388) calls `release(p)` where they stand, which is in the doorway strip, not on the floor. The `bayOut` walk-off in `setBays` is pausable and gives up.
   - **Fix:**
     - On a keep, walk them to `{x: floor.x0 + 0.3, z}` before releasing.
     - Never release a person off the floor.
     - Make the `bayOut` walk-off unpausable, or retry it until they are on the floor.
   - **Reproduce:** `node rec.mjs http://127.0.0.1:8611 "mode=explore&q=high&line=outer&station=kinning-park" 130 out.json` (non-deterministic: seen in 1 of 3 Kinning Park runs and 1 of 1 Ibrox run). Find people whose last trace row has x < `crowd.floor[0].x0`.
2. **Near-camera dead stops and hard brakes remain (unchanged code).**
   - **Evidence:** HEAD, 1/30 s, frames given as `rec.mjs` tick indices:
     - Buchanan Street run 1: `4:elder_woman_coat` 0.87 -> 0.12 m/s at frame 1182, **1.75 m**; `5:adult_cyclist` 1.17 -> 0.00 at frame 1098, 3.9 m.
     - Kinning Park run 1: `8:teen_boy` 0.93 -> 0.00 at frame 1273, 3.3 m, on the door route.
     - Ibrox run 1: `13:boy_kilt` 0.81 -> 0.00 at frames 1341 and 1408, 5.8 m, on the door route.
   - **Totals:** hard brakes 66 (27 within 8 m) against 52 (11).
   - **Cause and fix:** as review 79 #4. Cap deceleration at about 2.5 m/s². Start door-route brakes from v²/2a.
   - **Reproduce:** `node rec.mjs http://127.0.0.1:8611 "mode=explore&q=high&line=outer&station=buchanan-street" 130 bs.json; python3 -I an.py bs.json` (`one_list`).
3. **A full arriving train is over the full-model budget.**
   - **Evidence:** St Enoch inner: 30-33 riders within 18 m, budget 20. 18 riders were on the far model within 12 m: `teen_hood` 7.44 m (frames 681-723), `girl` 7.70 m, `ya_tube_heels` 7.81 m, `woman_coat` 7.89 m, and `adult_vneck` 11.3 m for 4.1 s (frames 837-959).
   - **Cause:**
     - `maxHi` 20 is a count, not a distance.
     - Swaps are limited to 4 a frame and taken in array order.
   - **Fix:**
     - Make the budget "everyone within 12 m", then a count.
     - Order swaps nearest first.
   - **Reproduce:** `node farprobe.mjs http://127.0.0.1:8611 "mode=explore&q=high&line=inner&station=st-enoch" 18 32`.
4. **Stalls (unchanged code).**
   - **Evidence:** HEAD 316 stalls of 1 s or more, 667 s, 17 of 3 s or more. Worst:
     - Partick run 2 `13:girl`, 6.43 s from frame 1259, 6.8 m;
     - Ibrox `8:girl_small`, 6.03 s from frame 1023, 10.8 m;
     - St Enoch run 1 `61:man_hoodie`, 3.9 s from frame 1389, **2.1 m**.
   - **Fix:** as review 79 #3.
   - **Reproduce:** `an.py` (`stall3_list`) on the matching `rec.mjs` run.
5. **The stepped rise peaks at 0.83 m/s, not 0.55.**
   - **Evidence:** Kinning Park run 1, `adult_beret`, a 2.157 m move over 3.92 s; peak 0.83 m/s at frames 1539-1556; 66 of 116 frames above 0.56 m/s.
   - **Cause:** the tween is smoothstep (`k = u²(3-2u)`), whose peak is 1.5x the mean. The upper body stays in the stand clip.
   - **Fix:** either a trapezoid profile with a 0.55 m/s top speed and short ramps, or `dur = d / (0.55 / 1.5)`. Play a walk clip on the upper body while `tween.step` is set.
   - **Reproduce:** `python3 -I an.py e/kp_new_1.json` (`rise_step_vmax`).
6. **Held-up boarders inside the car are still eased; the abreast case is unverified.**
   - **Evidence:**
     - `OUTSIDE_X` only covers \|x\| > 1.0.
     - Review 79's `woman_midi` was 1.24 m short inside the car.
     - The largest rootOff seen in 22 full-model runs is 0.37 m (`adult_beret`, Kinning Park run 1).
   - **Fix:** refuse a hand-over with rootOff above `HOV_REACH`. Walk the rest instead.
   - **Reproduce:** `rec.mjs` at Partick, then `handover_rootOff_gt045` in `an.py`.
7. **Shared faces** (carried from review 79 #5): `man_hoodie` = `man_student`; `ya_smile_halter` = `ya_tattoo_tank` = `sum_crop_bike`. Code and assets unchanged.
8. **Far-face bake faults** (carried from review 79 #7). Fewer platform sightings at 15-18 m, but none fewer within 15 m, and 7-11 m in arriving trains (item 3).
9. **Crouch tail** (carried from review 79 #8; gait unchanged): up to 0.20 m (`adult_heel_boots`); `man_kilt_casual`'s foot step reaches 0.226.
10. **Seated cloth and bags, pick-up counter-swing, `adult_heel_boots` seated hover** (carried from review 79 #9 and #10; code unchanged).

## 5. What could not be observed

- **The St Enoch abreast-pair event** (review 79 #1) did not occur in 6 St Enoch runs (3 per build). The keep rule's effect on it is inferred from the code and from the Kinning Park timed-out pair.
- **The far-fit rucksack straps** were checked by count (strapN 2), not by picture.
- **Faces, crouch, seated cloth and bag, pick-up and seated hover** were not re-measured. Nothing touching them changed (models, textures, `gait.js`, arm and seat code are byte-identical to `288f36e6`).
- **Event frames.** `rec.mjs` records the *routing* frame of each boarder in its arrival log (`f`), not the hand-over frame. The event frames above come from the per-frame traces.
- **Runs are non-deterministic with the full model.** Far-only runs from a cold start are close to deterministic (the Kinning Park timed-out pair happened at the same frames in every far-only run of each build).

## 6. What was sampled

- **Full-model `rec.mjs` batteries,** HEAD and control, 130 s each at 1/30 s: St Enoch inner x3, Partick outer x2, Kinning Park outer x3, Ibrox outer x1, Buchanan Street outer x1 (11 per build). Each records:
  - platform root traces with camera distance and LOD;
  - an every-frame skinned-foot audit of every non-seated rider who is tweening, handed over or new;
  - every boarder's arrival callback;
  - far-model distances.
- **Builder's probes on both builds:**
  - `stop.mjs`, Partick, 3 x 130 s;
  - `kp.mjs`, 15 runs;
  - `bag.mjs`, 2 runs.
- **`kpx.mjs`** (Kinning Park, whole dwell + 60 s, 1/30 s, fades included): 20 far-model and 15 full-model runs per build.
- **`keptx.mjs`** (Kinning Park, far model).
- **`farprobe.mjs`** (St Enoch arrival, both builds).
- **`fitcmp.mjs`** (all 198 strap fits, both builds).
- **`floor.mjs`** (Kinning Park and Ibrox floor edge and car side in the crowd frame).
