# Under Glasgow: independent review of the people (review 79)

- **Build under review:** HEAD of `glasgow-subway/`.
- **Control:** 739d98dc, served from the same session. `OLD=$PWD/old` routes the control's `people`, `gait`, `index`, `bags`, `hold_three` and `bodyfit` js files; they were checked byte-identical to 739d98dc.
- **Rubric:** `research/people-rubric.md`.
- **Scoring:** each score is 0.6 x typical + 0.4 x worst tenth.
- **Gate:** the weighted mean must be above 9, and no category may be below 8.
- **How it was run:**
  - Headless Chromium (Playwright, swiftshader), one browser at a time.
  - The real sim ticks at 1/30 s, through `tools/test_sim.html` and `people_view.html`.
  - Raw traces went to `/dev/shm/r81`.

> **Note on evidence.** Between the measurement and this write-up, the session's container was replaced. That deleted:
> - the scratch directory, with its scripts, images and the brief;
> - `/dev/shm/r81`;
> - the local server.
>
> Every number below was recorded while the runs were live, and I have not rounded any of them. The reproduce commands name the scripts I used. Those scripts (`runall3.sh`, `runall4.sh`, `ttc.mjs`/`ttcan.py`, `kp2.mjs`, `kp3.mjs`, `tat.mjs`, `hovshot.mjs`, `stl2.py` and the review-78 analysers `why.py`, `whyhb.py`, `glideb.py`, `salpair.py`, `creep.py`, `hpop.py`) would have to be rebuilt from review 78's copies before anyone re-runs them. Runs are non-deterministic, so only same-session comparisons are meaningful.

## Scores

| # | Category | Weight | Typical | Worst tenth | Score |
|---|---|---|---|---|---|
| 1 | Walking | 20 | 9.3 | 8.4 | **8.94** |
| 2 | Arms and hands | 10 | 9.4 | 9.0 | **9.24** |
| 3 | Faces | 10 | 9.2 | 8.3 | **8.84** |
| 4 | Standing, sitting, behaviour | 10 | 9.2 | 8.2 | **8.80** |
| 5 | Range of people | 10 | 9.1 | 8.85 | **9.00** |
| 6 | Clothing | 15 | 9.3 | 8.7 | **9.06** |
| 7 | Luggage | 10 | 9.3 | 8.4 | **8.94** |
| 8 | Whole bodies | 15 | 9.2 | 8.4 | **8.88** |
| | **Weighted mean** | 100 | | | **8.96** (8.961) |

**Gate: NOT MET.** The mean of 8.96 is not above 9. No category is below 8.

### Change against review 78 (9.00)

| Category | Change | Why |
|---|---|---|
| Walking | -0.14 | **Better:**<ul><li>hard brakes are down by about a third (33 against 51 in the same-session control).</li></ul>**Worse:**<ul><li>stall seconds are up about 40% (301 against 215);</li><li>stalls of 3 s or more doubled (8 against 4);</li><li>one-frame stops are up (15 against 10; within 8 m, 7 against 3);</li><li>there are new dead stops at 1.8-3.2 m from the camera.</li></ul> |
| Arms | 0 | Unchanged. Hand pops: 0-4 per run. Pose-tween pops: 0. The highest `armUp` hand step is 0.065 m. |
| Faces | -0.03 | `man_hoodie` and `man_student` now read as one face and hair. The far-model mouth smears remain. Far models come closer: the 10th-percentile far-model distance at St Enoch is 13.9 m, against 16.9 m in the control. |
| Standing | -0.14 | **Better:** saloon stander pairs under 0.42 m are 0 against 18.<br>**Worse:**<ul><li>the abreast-pair glide is not fixed;</li><li>there is a new held-up glide (`woman_midi`);</li><li>the vestibule hand-over **levitates** the boarder: 4 of 20 Kinning Park runs, against 0 of 8 in the control;</li><li>there is a 7.6 s stall at 3.5 m from the camera.</li></ul> |
| Range | 0 | Unchanged. |
| Clothing | +0.10 | `adult_tattoo_muscle`'s shoulder skin no longer shows through the tee. The seated skirt fans remain. |
| Luggage | -0.04 | Seated bags meet the legs: `ya_smile_halter`'s handbag cuts into her flared shins, and `sum_crop_bike`'s floor rucksack overlaps her shin. |
| Whole bodies | 0 | The tattoo shards are gone. Legs-on-the-platform glides and the vestibule levitation remain. |

## 1. Builder's claims: verdicts

| # | Claim | Verdict | Evidence |
|---|---|---|---|
| 1 | Hard brakes 20 against a control of 41; within 8 m 8 against 7; one-frame stops 9; pairs under 0.3 m 2; creep 0; stalls of 3 s or more 5 | **PARTLY TRUE.**<ul><li>**Hard brakes** (over 0.8 m/s to under 0.2 m/s within 6 frames), four stations at 130 s each:<ul><li>**33 against 51** in the same-session control (St Enoch 11/15, Partick 11/17, Ibrox 8/14, Buchanan Street 3/5). That is down about 35%, but it is not 20. It is still 3x review 77's 52ff289f (11).</li><li>Within 8 m: **14 against 18**.</li></ul></li><li>**One-frame stops:** **15 against 10** (within 8 m, **7 against 3**). Up, not 9. St Enoch HEAD has `girl` at 3.1 and 3.5 m and `girl_leggings` at 8.4 and 8.5 m.</li><li>**Pairs under 0.3 m:** **39 frames** against 0, all one pair: `adult_fisherman_leggings` / `staff_woman`, 0.29 m for 1.3 s, 13.9 m away (St Enoch).</li><li>**Creep:** 1 episode (Partick: `man_highland` past `man_longcoat`, 2.3 m) against 0. Near enough to the claim of 0.</li><li>**Stalls of 3 s or more:** **8 against 4**, not 5.</li><li>In the step traces:<ul><li>St Enoch HEAD has 0 one-frame stops and 6 hard brakes, all `_step`, 1 within 8 m. The control has 3 and 12 (9 within 8 m; 6 of them `_railStep`).</li><li>Partick HEAD has 0 one-frame stops and 5 hard brakes, none within 8 m.</li><li>So the rail-leg brake fix is real, but the platform evx batteries do not support the headline figures.</li></ul></li></ul> | `bash runall3.sh` + `bash runall4.sh` (HEAD and `OLD=$PWD/old` evx: St Enoch, Partick, Ibrox, Buchanan Street, 130 s each); analysers `hb`, `onestop`, `pair`, `creep`, `stl2.py` over `/dev/shm/r81/{se,pk,ib,bs}{,_old}.json`; `node why.mjs ... /dev/shm/r81/why_se 130`, then `python3 why.py` / `whyhb.py` |
| 2 | Two abreast boarders: the one nearer its own door goes on, and the other eases | **FALSE (the defect persists).**<ul><li>`hovshot` at St Enoch (70 s) caught the **same pair as review 78**, handed over together at frame 1218-1219, 12-12.9 m from the camera:<ul><li>`ya_tattoo_tank`: `rootOff` 1.27 m; pelvis slides about 2.0 m in 1.1 s; feet rise 0.69 -> 1.15 m (**0.46 m up**) for about 1.4 s; boots trail out of the doorway over the platform.</li><li>`boy_kilt`: `rootOff` 0.74 m; feet up 0.39 m.</li></ul></li><li>Partick hovshot (70 s): 0 events.</li><li>The abreast rule is in the code, but this pair still times out short of the door and is slid in.</li></ul> | `node hovshot.mjs "mode=explore&q=high&line=inner&station=st-enoch&give=2" h2/se 70`; `h2/ho_sheet.png`, `h2/ho_zoom.png` (lost; numbers recorded) |
| 3 | A boarder handed over in the vestibule is made where they stand; Kinning Park audit 2 of 6 -> 0 of 8 | **FALSE, and a regression.**<ul><li>**HEAD:** `kp2` (the builder's `kp.mjs` with full OLD routing) flagged **3 of 8** runs; `kp3` flagged 1 of 12 more. That is **4 of 20** in total.</li><li>**Control:** **0 of 8**.</li><li>Every flag is `girl_leggings` standing with her feet **25-32 cm above the floor** at x 0.25, z 3.64.</li><li>The per-tick trace (`kp3_1`) shows the cause:<ol><li>`_nearVest` makes her at **x = 0.79**, in the vestibule, with `rootOff` (0.7, 0).</li><li>She is then eased to x = 0.25 within 14 frames: 0.54 m sideways at 0.05 s per frame, with no steps.</li><li>Her feet rise from 4.58 to 4.91 m (**0.33 m up**) for about 1 s.</li><li>She later slides, seated (`sit_idle`), about 1.06 m to a seat at (0.74, 2.71) in about 1 s.</li></ol></li></ul> | `node kp2.mjs` x8 (HEAD) and with `OLD=$PWD/old` x8 -> `kp_new.txt`, `kp_old.txt`; `node kp3.mjs` x12 (writes `/dev/shm/r81/kp3_<k>.json` on a flag) |
| 4 | `adult_tattoo_muscle`'s shoulder skin under the tee is not drawn: 58 triangles on the full model, 13 on the far one; the builder could not reproduce the poke | **TRUE.**<ul><li>`skinHid` reads **58** (full) and **13** (far), against 0 in the control.</li><li>On a phone call (`_holdTo` hold IK, 4 arm variants, 5 views each), the control shows skin shards through the tee at the shoulder top (back view) and the front shoulder with the arm raised. HEAD is clean.</li><li>One 1-pixel sleeve-cap speck appears in both builds. It is negligible.</li><li>The far models are clean in both builds.</li></ul> | `node tat.mjs` -> `t/{new,old}{0,1}.v{0-3}.{fr,side,br,back,top}.png`; sheets `t/cmp_top.png`, `t/cmp_fr.png`, `t/zoom_top.png` |

### Regression hunt

| Where | Finding |
|---|---|
| Walkers held up at doors | **Worse.**<ul><li>`man_longcoat`, Partick: stood **5.1 s** 1.9 m behind `man_highland` at the door.</li><li>St Enoch: the longest stall is 5.9 s. Stalls within 8 m of the camera: 19 of 53.</li></ul> |
| Stalls | **Worse.**<ul><li>Stalls of 1 s or more: 159 against 120 (St Enoch 53/43, Partick 50/42, Ibrox 47/19, Buchanan Street 9/16).</li><li>Stall time: 301 s against 215 s.</li><li>Stalls of 3 s or more: 8 against 4.</li><li>Worst case: `man_longcoat` at Partick, **7.6 s** in walk mode, 3.5 m from the camera, wedged between standers `man_commuter` (0.56 m) and `teen_tee` (0.77 m) while others passed at 0.6-0.7 m.</li></ul> |
| Boarding / alighting | Abreast glide unfixed (claim 2). The vestibule hand-over levitates (claim 3). |
| Held-up glide (new) | Partick: `woman_midi` was held about 7 s behind stander `woman_scarf` (0.35 m), 21 m away, then handed over 1.24 m short. Her pelvis slid at about 1.3 m/s, with feet 0.46 m up (2.394 -> 2.856) for about 2 s. |
| Walking through each other | Platform: 39 pair-frames under 0.3 m (one pair, 13.9 m away) against 0. Saloon: 0 against 18. Saloon glides (planted-foot step over 0.02 m): 1 against 2 (HEAD: Partick `woman_midi`). |
| Slowing for no visible reason (TTC cap) | **Clean.**<ul><li>I wrapped `_ttcCap` and logged every binding call with its culprit:<ul><li>St Enoch: 95 episodes (44 head-on, 37 crossing, 10 same direction, 4 from behind);</li><li>Partick: 41 episodes.</li></ul></li><li>Episodes last 1-7 frames.</li><li>The later closest approach was under 0.8 m in all but one episode per run. The "behind" cases are near-level, not overtakes.</li><li>No slowing without a visible cause.</li><li>The camera distances in that log were in the wrong space and are not used.</li></ul> |
| Near-camera dead stops | Partick; pelvis and smoothed root speed agree:<ul><li>`teen_ginger` 1.18 -> 0.11 m/s in 2 frames, 2.4 m away (frame 1783);</li><li>`boy_small` 0.98 -> 0.08 m/s, 2.7 m away (frame 1701);</li><li>`man_longcoat` 0.95 -> 0.10 m/s, 3.2 m away (frame 1519);</li><li>`man_puffer` 1.21 -> 0.06 m/s over 0.3 s, 1.8 m away.</li></ul> |
| Stairs | No dead halts. Stop-go dips 0. |
| Phone bouts / hands | Hand pops over 0.09 m: 0-4 per run. Pose-tween pops: 0. The highest `armUp` step is 0.065 m (`man_kilt_casual`). Short swings 0.3-1.4%. Hitches 0. |
| Hands at walk-off | Not re-run. No arm code changed. Review 78 measured 0.048-0.053 m. |

## 2. Status of REVIEW_78's top ten

| # | Item | Now |
|---|---|---|
| 1 | Abreast-pair glide | **Not fixed.** The same pair, at the same frame, with feet 0.46 m up. |
| 2 | Hard brakes 4x | **Reduced:** 33 against 51, but still 3x review 77. |
| 3 | Near-camera arrival stops | **Worse:** one-frame stops within 8 m are 7 against 3, and there are new 2-frame dead stops at 1.8-3.2 m. |
| 4 | Crouch tail | Unchanged. 4-8 walkers per station are over 0.12 m. The highest is 0.201 (`adult_heel_boots`, Ibrox, 8.1 m). `man_kilt_casual`'s foot step reaches 0.226. |
| 5 | Shared faces | **Worse:** `man_hoodie` and `man_student` are now near-identical. `ya_smile_halter`, `ya_tattoo_tank` and `sum_crop_bike` still share one face. |
| 6 | Far bake faults | Unchanged. |
| 7 | Pick-up counter-swing | Unchanged; the code was not touched. |
| 8 | `woman_midi`'s waist | Unchanged. |
| 9 | Tattoo shoulder poke | **Fixed** (claim 4). |
| 10 | Seated hover, `adult_heel_boots` | Not re-run. The code was not touched, and the control showed it too. |

## 3. Per-category reasoning

### 3.1 Walking: 8.94 (typical 9.3, worst tenth 8.4)

**Typical walking holds up.**
- Gait has not changed.
- Short swings are 0.3-1.4%, and hitches are 0.
- The TTC cap reads as natural anticipation.
- Hard brakes are down a third.

**The worst tenth is worse than in review 78:**
- Stalls are up about 40% in time.
- `man_longcoat` stands 7.6 s at 3.5 m from the camera.
- Four walkers die from about 1 m/s to near zero in 2-9 frames within 3.2 m of the camera.
- One-frame stops within 8 m are 7 against 3.
- The crouch tail (up to 0.20 m) is unchanged.

These are what a player standing on the platform sees.

**Score:** 8.4, not 8.6.

### 3.2 Arms and hands: 9.24 (9.4 / 9.0)

Nothing changed in the arm code, and the battery agrees: 0 pose-tween pops, `armUp` at most 0.065 m. The pick-up counter-swing remains (in the worst tenth). The score is held at review 78's.

### 3.3 Faces: 8.84 (9.2 / 8.3)

I photographed 24 people near (1 m) and far (far model at 1 m).

**What holds up:**
- The elders are good.
- The intended smiles are not marked down: the attractive group, and `woman_midi`.

**Near faults:**
- **Shared faces:** `man_hoodie` = `man_student` (face and hair, new), and the trio `ya_smile_halter` / `ya_tattoo_tank` / `sum_crop_bike`.
- `adult_runner` (a woman) reads as a boy.
- `man_trews` looks boyish.
- `staff_woman` has pale specks in her hairline.
- `woman_puffer`'s hair is ragged.

**Far faults:**
- Mouth smears on `man_hoodie`, `woman_puffer`, `woman_sash`, `ya_tattoo_tank` and `elder_man_suit`.
- `elder_shorts` has a lip blotch and an orange nose mark.
- `man_puffer`'s eye is weak.

**Exposure:** HEAD shows far models closer. Far-model frames under 15 m at St Enoch: 1519 against 514, and the 10th-percentile distance is 13.9 m against 16.9 m. The far bake faults are therefore seen more.

### 3.4 Standing, sitting, behaviour: 8.80 (9.2 / 8.2)

**Better:** saloon standers no longer overlap (0 against 18).

**The worst tenth now holds three kinds of visible impossibility:**
- The abreast glide (St Enoch, feet 0.46 m up, about 1.4 s).
- The held-up glide (`woman_midi`, Partick, about 2 s).
- A new vestibule levitation: `girl_leggings` 25-33 cm above the floor for about 1 s, then sliding 0.54 m sideways without steps, then a 1.06 m seated slide. This happened in 4 of 20 Kinning Park runs.

There are also long door and stander stalls.

**Score:** below review 78's worst tenth of 8.4.

### 3.5 Range: 9.00 (9.1 / 8.85)

Unchanged. The far-model body sheets (25 people, 5 poses each) show the same variety. The new shared face pair is scored under Faces, not here.

### 3.6 Clothing: 9.06 (9.3 / 8.7)

**Fixed:** the tattoo shoulder poke is verified fixed from 5 views x 4 arm poses.

**Still in the worst tenth:**
- `teen_tube`'s seated skirt fans out.
- `woman_midi`'s waist.

### 3.7 Luggage: 8.94 (9.3 / 8.4)

Carried bags are fine across the near and far sheets. On seated close-ups:
- `ya_smile_halter`'s yellow handbag sits between, and into, her flared shins.
- `sum_crop_bike`'s rucksack on the floor appears to overlap her shin.

### 3.8 Whole bodies: 8.88 (9.2 / 8.4)

**Fixed:** the tattoo shards are gone.

**What holds the worst tenth at 8.4:**
- Legs left over the platform edge during the glide.
- A boarder levitating in the vestibule.
- The seated hover (review 78, not re-measured).

## 4. Top ten defects, in priority order

1. **The abreast-pair boarder glide is unfixed.**
   - **Evidence:** St Enoch frame 1218-1219, 12-12.9 m from the camera.
     - `ya_tattoo_tank`: `rootOff` 1.27 m; pelvis slides 2.0 m in 1.1 s; feet 0.46 m up for 1.4 s; boots out over the platform.
     - `boy_kilt`: `rootOff` 0.74 m; feet 0.39 m up.
   - **Also:** `woman_midi` is held up about 7 s behind stander `woman_scarf`, then handed over 1.24 m short (feet 0.46 m up for about 2 s, Partick, 21 m).
   - **Cause:** the hand-over still fires on a timeout with a large `rootOff`. The abreast rule does not stop both from stalling short. A held-up boarder is also timed out and slid.
   - **Fix:**
     - Never hand over with `rootOff` over about 0.3 m. Keep walking, or re-path, instead.
     - When both of a pair are inside each other's lateral band, serialise them by distance to the door. The farther one should stop with a step-down, not ease.
     - Clamp feet to the floor during any blend.
   - **Reproduce:** `node hovshot.mjs "mode=explore&q=high&line=inner&station=st-enoch&give=2" h2/se 70`; `evx` at Partick with `glideb.py`.
2. **The vestibule hand-over makes the boarder levitate (regression from claim 3).**
   - **Evidence:** Kinning Park, 4 of 20 runs against 0 of 8 in the control.
     - `girl_leggings` is made at x 0.79, eased to x 0.25 in 14 frames (0.54 m with no steps), with feet 0.33 m up for about 1 s.
     - She then slides seated 1.06 m in about 1 s.
   - **Cause:** `_nearVest` allows |x| up to 0.8, but the saloon stand pose and the floor sample expect the aisle. The ease to the stand spot is a root lerp at the vestibule floor height, not a walk.
   - **Fix:**
     - Clamp `_nearVest` to the saloon floor band, or give the vestibule its own floor height.
     - Walk the boarder to the stand spot (a step cycle) rather than lerping.
     - Walk the seat approach as well.
   - **Reproduce:** `node kp2.mjs` x8 and `OLD=$PWD/old node kp2.mjs` x8; `node kp3.mjs` (trace `kp3_<k>.json`).
3. **Stalls are up about 40%.**
   - **Evidence:** 301 s against 215 s; 159 against 120 stalls of 1 s or more; 8 against 4 of 3 s or more.
     - `man_longcoat` stands 7.6 s at 3.5 m, between standers 0.56 m and 0.77 m away, while others pass at 0.6-0.7 m.
     - He stands another 5.1 s behind `man_highland` at the door.
   - **Cause:**
     - The hold-up brake and the 1.3x no-way-on brake stop walkers earlier.
     - The TTC cap's 0.3 m/s floor plus the clearance rules make gaps of 0.55-0.8 m impassable for some walkers but not for others.
   - **Fix:**
     - Use one pass-by clearance (0.36 m) in both the gap test and the step test.
     - After about 1.5 s stalled, re-path or sidestep instead of waiting.
   - **Reproduce:** `runall3.sh`/`runall4.sh` evx at Partick, then `python3 stl2.py /dev/shm/r81/pk.json` against `pk_old.json`.
4. **Near-camera dead stops.**
   - **Evidence (Partick):**
     - `teen_ginger` 1.18 -> 0.11 m/s in 2 frames at 2.4 m;
     - `boy_small` 0.98 -> 0.08 m/s at 2.7 m;
     - `man_longcoat` 0.95 -> 0.10 m/s at 3.2 m;
     - `man_puffer` 1.21 -> 0.06 m/s in 0.3 s at 1.8 m.
   - One-frame stops: 15 against 10; within 8 m, 7 against 3.
   - **Cause:** the brakes at 1.3 x BMAX, and the hold-up brake up to 2 x BMAX, are applied at short range.
   - **Fix:**
     - Cap deceleration near the camera (and generally) at about 2.5 m/s².
     - Start the brake earlier: use the stopping distance from v²/2a with the real decel, not e - 0.36.
   - **Reproduce:** the Partick evx, the `hb`/`onestop` analysers, and `who.py` on the frames above.
5. **Hard brakes remain high.**
   - **Evidence:** 33 against 51 in the control, but 11 in review 77's 52ff289f. 14 are within 8 m.
   - **Cause:** the same as #4. Most St Enoch cases are now `_step` arrival brakes.
   - **Fix:** ease arrivals over a longer distance (a dwell approach curve).
   - **Reproduce:** `node why.mjs ... why_se 130`; `python3 whyhb.py`.
6. **Shared face meshes.**
   - **Evidence:** `man_hoodie` = `man_student` (new). `ya_smile_halter` = `ya_tattoo_tank` = `sum_crop_bike`.
   - **Fix:** give each a distinct face morph and hair.
   - **Reproduce:** `node face.mjs man_hoodie,man_student,ya_smile_halter,ya_tattoo_tank,sum_crop_bike f2/a`.
7. **Far-model face bake faults, now seen closer.**
   - **Evidence:**
     - mouth smears on 5 people;
     - `elder_shorts`' lip blotch and orange nose mark;
     - `man_puffer`'s weak eye.
   - The far model now appears at 13.9 m (10th percentile) against 16.9 m, and for 1519 frames under 15 m against 514.
   - **Fix:** re-bake the far face texture from the near one with mouth and eye masks. Also restore the old LOD distance.
   - **Reproduce:** `node face.mjs ... f2/l` (far), and the far-model distance stat on `se.json`.
8. **Crouch tail.**
   - **Evidence:**
     - 4-8 walkers per station have a crouch over 0.12 m.
     - The highest is 0.201 (`adult_heel_boots`, Ibrox, 8.1 m).
     - `man_kilt_casual`'s foot step is 0.226 at 7.8-8.5 m.
   - **Cause:** hip-drop compensation at higher speed is unchanged.
   - **Fix:** clamp pelvis drop to about 0.10 m, and scale stride instead.
   - **Reproduce:** the crouch analyser on `se.json` / `ib.json`.
9. **Seated cloth and bag interpenetration.**
   - **Evidence:**
     - `teen_tube`'s skirt fans out when seated;
     - `ya_smile_halter`'s handbag cuts into her flared shins;
     - `sum_crop_bike`'s floor rucksack overlaps her shin;
     - `woman_midi`'s waist.
   - **Fix:**
     - Put seated bags on the lap or the seat, or offset them off the shin capsule.
     - Add a seated skirt shape key.
   - **Reproduce:** the `b2` body sheets (`nA`/`nB`/`lA`/`lB`) and the seated close-up `zs`.
10. **Pick-up counter-swing and the seated hover of `adult_heel_boots` (0.14 m).**
    - **Evidence:** both unchanged, and both pre-existing in the control.
    - **Fix:** blend the counter-swing out over the pick-up; seat her pelvis on the seat top.
    - **Reproduce:** `node aud3.mjs "mode=ride&q=high&line=outer&station=govan&give=2" /dev/shm/r81/aud 120`.

## 5. What could not be observed

- I did not re-run the Govan ride audit (`adult_heel_boots`' seated hover) or the `popw2` hands at walk-off. No arm or seat code changed, so these are carried over from review 78.
- I did not re-run the `people_motion` gait spot-check. No gait code changed.
- Ibrox and Buchanan Street `hovshot` were not run. Glide counts there come from the evx saloon-blend analyser only (St Enoch 0, Partick 1).
- `ttc.mjs` recorded camera distances in crowd-local space, so the TTC episodes have no near-camera split.
- The runs are non-deterministic. Some figures (such as the Kinning Park 4 of 20) are small-sample.
- The raw traces, images and scripts were lost when the container was replaced, after measurement and before this write-up. Figures are as recorded.

## 6. What was sampled

- **evx batteries:** HEAD and the same-session control (739d98dc via `OLD`), 130 s each, at St Enoch, Partick, Ibrox and Buchanan Street. Buchanan Street was re-run after a server crash. About 3900 frames per run. All four HEAD stations ran plus their four controls.
- **Step traces (`why`):** St Enoch HEAD and control; Partick HEAD.
- **TTC-cap traces:** St Enoch (95 episodes) and Partick (41 episodes).
- **`hovshot`:** St Enoch 70 s and Partick 70 s.
- **Kinning Park vestibule audit:** 8 HEAD runs plus 8 control runs (`kp2`), and 12 more HEAD runs (`kp3`), one with a per-tick trace.
- **`adult_tattoo_muscle`:** HEAD and control, 4 arm variants x 5 views, plus far models.
- **Faces:** 24 people, near and far.
- **Bodies:** 25 people x 5 poses (standing front, side and back; seated; walking), near and far, plus seated close-ups.
