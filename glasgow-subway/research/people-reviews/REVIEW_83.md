# Under Glasgow: independent review of the people (review 83)

- **Build under review:** working-branch tip `351a4646` (code commits `f8fdf5e9`, `80d4d582`, `a6a570c6`, `95e7584c`, `351a4646`), served at `http://127.0.0.1:8611/`.
- **Control:** `9fcfdb2b` (review 82's tree, 8.78), at `http://127.0.0.1:8613/`. I checked that the served `people.js`, `index.js` and `bodyfit.js` on both ports have the same md5 as `git show <sha>:...`.
- **What changed against the control:** `js/sim/people.js`, `js/sim/bodyfit.js`, `js/sim/index.js` and `tools/test_sim.mjs` only. No model, texture or meta file changed.
  - the constructor's material passes move into `_materialPasses()`, and `attachFull()` runs them again;
  - `_slabOf` keeps only the bays that overlap a slab;
  - the walk-off retry backs off (1 s, then +0.5 s each, up to 3 s). From the 2nd retry it calls `standBack` on a stander within 1 m. From the 3rd it slides the target along the slab edge;
  - `fitScalp` takes `crown` and `col`, and `sum_crop_bike` gets `{ col: '#4a2414', crown: 1.2, brow: -0.1 }`;
  - `_walkerCap` is added to `_step`'s `want`;
  - `maxHi` is 40 for the platform (was 28) and 28 for a saloon seen from the platform (was 20).
- **Rubric:** `research/people-rubric.md`. Score = 0.6 x typical + 0.4 x worst tenth. Gate: mean above 9 and no category below 8.
- **How it was run:**
  - headless Chromium (Playwright, swiftshader);
  - one browser until the builder's e2e (`e2e111.log`) ended with "125/125 checks passed", and never more than two after that;
  - the real sim at 1/30 s, after `__sim.loop(false)` and `chars.every(c => c.node)`.
- **Main battery:** `rec2.mjs` at HEAD, 130 s, 50 runs, the same station mix as review 82:
  - St Enoch inner x10;
  - Partick, Buchanan Street, Kinning Park and Ibrox outer x6 each;
  - Hillhead outer x4;
  - Cowcaddens outer, Kelvinbridge inner, Bridge Street outer and Govan outer x3 each.
- **Control traces:** because the control tree is byte-identical to review 82's HEAD, review 82's 50 `e/*_new_*` traces are used as the control. They are linked here as `e/*_old_*`. Review 81's 26 traces of review 80's tree are linked as `r81/`.
- **Scripts and data:** everything is in this directory.
  - **Reused from review 82:** `rec2.mjs`, `an.py`, `agg2.py`, `perm.py`, `ss.py`, `strand.py`, `strand3.mjs`, `farcmp.py`, `farprobe.mjs`, `hitch.mjs`, `face2.mjs`.
  - **New:**
    - `tint3.mjs`: material state on every crowd (platform and both saloons) and on every visible clone;
    - `scalpprog.mjs` and `scalpprog2.mjs`: which GPU program the scalp caps draw with in the game;
    - `speck.mjs`, `speck2.mjs` and `face3.mjs`: recolour hair, scalp or skin to find what paints the crown speck;
    - `loop.py`: the walk-off loop while no doors are open;
    - `paused.py` and `worst.py`: motionless walkers and the near-camera worst cases;
    - `through.mjs`: a wanderer sent straight through the player;
    - `sheet.py`: the contact sheets.
  - **Stills** are in `shots/`.

## Scores

| # | Category | Weight | Typical | Worst tenth | Score |
|---|---|---|---|---|---|
| 1 | Walking | 20 | 9.35 | 8.4 | **8.97** |
| 2 | Arms and hands | 10 | 9.4 | 9.0 | **9.24** (carried) |
| 3 | Faces | 10 | 9.1 | 8.65 | **8.92** |
| 4 | Standing, sitting, behaviour | 10 | 9.2 | 8.2 | **8.80** |
| 5 | Range of people | 10 | 9.2 | 8.8 | **9.04** |
| 6 | Clothing | 15 | 9.3 | 8.7 | **9.06** |
| 7 | Luggage | 10 | 9.35 | 8.4 | **8.97** (carried) |
| 8 | Whole bodies | 15 | 9.2 | 8.5 | **8.92** |
| | **Weighted mean** | 100 | | | **8.99** (8.988) |

**Gate: NOT MET.** The mean is 8.99, which is not above 9. No category is below 8. Standing (8.80) is the lowest.

### Change against review 82 (8.78)

| Category | Change | Why |
|---|---|---|
| Walking | +0.03 | **Gained:**<ul><li>hard brakes 4.15 against 5.59 a run (p = 0.007);</li><li>within 8 m 1.09 against 1.85 (p = 0.011);</li><li>within 2 m of the eye **4 against 24** in 50 runs;</li><li>stutterers 37 against 50;</li><li>the Kinning Park piper is gone.</li></ul>**Lost:** a new near-camera freeze of wanderers in walk mode (item 1). Stalls of 1 s or more 32.7 against 30.5 a run and stall seconds +16%, neither significant (p = 0.52, 0.19). |
| Faces | +0.24 | Soft brows and lashes and `man_hoodie`'s blue eyes are on the full model in the game. Far-model riders at 8-10 m are down 95%. |
| Standing | +0.02 | **Gained:** nobody is left over the track for the rest of a visit (0 of 50 runs, against 4 of 50). The walk-off loop is rarer and slower.<br>**Lost:** wanderers stand frozen, facing their way, 1.8-1.9 m from the eye for 11-70 s (item 1). One walk-off loop of 30 s remains (item 3). |
| Range | +0.70 | All 23 tinted characters are tinted on the full model in every crowd. `man_hoodie`/`man_student` and the trio are told apart again in the game's load order (`shots/sheet_face.png`, bottom row). |
| Clothing | +0.38 | Garment tints are back on the full model: `girl_ginger`'s jeans, `teen_tube`'s plain mini, `man_kilt_casual`'s burgundy (`shots/sheet_garm.png`). |
| Whole bodies | +0.32 | **Gained:**<ul><li>hair alpha-to-coverage on 99/99 full-model hair cards;</li><li>no hair-colour change at the far-to-full swap (0 of 99 characters differ);</li><li>the platform at 12-18 m on the far model -98%.</li></ul>**Unchanged:** `sum_crop_bike`'s crown speck is still drawn in the game (claim 4). |
| Arms, Luggage | 0 | Nothing touching them changed. Carried. |

## 1. Builder's claims: verdicts

| # | Claim | Verdict | Evidence |
|---|---|---|---|
| 1 | Material passes in `_materialPasses()`, also run by `attachFull()`; e2e checks full-model tints, a2c > 50, soft brows > 50. | **TRUE.** | `node tint3.mjs http://127.0.0.1:8611 "mode=explore&q=high&line=inner&station=st-enoch" 600` (`tint3_new.txt`). In each of the three crowds (`plat`, `car_inner`, `car_outer`):<ul><li>23 characters tinted on the far model, **0** of them untinted on the full model;</li><li>full hair a2c 99/99, soft brows and lashes 155/155;</li><li>eye material far vs full differs for 0 characters, hair hex for 0;</li><li>no visible full-model clone of a tinted character wears 0 tinted materials.</li></ul>Stills in the game's order (`face2.mjs ... "&lodfirst=1"`): HEAD's game row equals review 82's viewer row for `man_hoodie` (brown hair, blue eyes), `ya_tattoo_tank` (copper) and `sum_crop_bike` (brown); `shots/sheet_face.png`, `sheet_face34.png`, `sheet_body.png`. Garments: `shots/sheet_garm.png` (top row control game order, bottom HEAD). The builder's e2e check passed (`e2e111.log`: brows 155, hair 99, untinted []). |
| 2 | `_slabOf` uses only bays overlapping a slab (the doorways). | **TRUE.** | Buchanan Street outer, people still off the slab with no doors open for the rest of the run: **0 of 6 HEAD runs, against 3 of 6 control runs** (`loop.py e/bs_*`). `strand3.mjs` at Buchanan Street x3: 0 off the slab at the end. All 50 runs: no rest-of-run stranding, against 4 in the control (`bs_old_2/4/5`, `br_old_3`).<br>**Caveat:** in `bs_new_4`, `53:man_highland` first walks from x 0.68 to **x -0.18**, towards the walled face. He stands there 1.5 s, then walks to the open face at x 1.27. That is 5.6 s over the track bed at **2.6-4.0 m from the eye** after the doors close (frames 1470-1651). |
| 3 | Retries back off; from the 2nd the nearest stander within 1 m stands back; from the 3rd the target slides along the edge. | **PARTLY TRUE.**<ul><li>The back-off is as described.</li><li>"Nearest" is not: the code calls `standBack` on the first stander found within 1.0 m in `this.people` order (people.js 1370).</li><li>The worst loop is shorter and slower: 59 flips in 78.6 s (control `br_old_3`, `teen_cutoffs`) against 12 flips in 30.6 s.</li><li>**But it is not gone.**</li></ul> | `python3 -I loop.py e/*_new_*.json`: `se_new_4` `63:ya_knit` from frame 1494 to 2411:<ul><li>at (0.941, -9.629), 0.30 m off the slab (x0 1.245), 12.5-13.9 m from the eye;</li><li>does not move for 27.6 s while cycling walk, walk-paused, stand every 3-5.5 s;</li><li>the stand-back and the edge slides did not free her until frame 2307.</li></ul> |
| 4 | `sum_crop_bike`'s scalp cap covers the crown (crown 1.2) in #4a2414. | **FALSE in the game.** True only when she is the first non-sparse scalp the renderer compiles. | **Cause:** `fitScalp` writes `S.brow` and `S.ear` into the shader source as numbers (bodyfit.js 794: `mix(${(S.brow + 1.3).toFixed(3)}, ...)`), but `customProgramCacheKey` is the constant `'scalpedge3'` (796). three.js reuses the first compiled program for every cap with that key.<br>**In the game:** `node scalpprog.mjs http://127.0.0.1:8611 "mode=explore&q=high&line=inner&station=st-enoch"` finds exactly **one** `scalpedge3` program, with `mix(2.220, 0.200 ...)`: the default brow 0.92. Her `brow: -0.1` (1.200) never reaches the GPU.<br>**Stills:**<ul><li>`face2.mjs` with her alone: HEAD 0 pale pixels at the crown, control 45 (`shots/solo_*`, `soloctl_*`);</li><li>after four other people (the order review 82 used, and the game's case): HEAD **64**, and the crown crop is pixel-identical to the control (`shots/crown_zoom.png`);</li><li>`face3.mjs`: recolouring her scalp or her skin turns the speck green. It is skin showing through a hole the shader cuts in the cap.</li></ul> |
| 5 | Walker brakes at 1.2 m/s2 for the player (`_walkerCap`). KP `adult_piper` passes at full pace; St Enoch `sum_loose_shorts_w` no longer stops dead at ~151. | **PARTLY TRUE.** | **Kinning Park:** TRUE. `hitch.mjs ... kinning-park adult_piper 90 130`: HEAD at least 1.00 m/s throughout, passing 0.96 m from the player. The control has 1.12 -> 0.32 -> 0.17 -> 0.82 at frames 104-107.<br>**St Enoch:** she now eases 1.12 -> 0 over frames 136-151 (about 2.2 m/s2; the control's is about 3.7). She **still stops at the same spot,** 1.12 m from the player, then stands in `walk` (unpaused, v = 0) for 20 frames and in walk-paused for 55 frames. She turns to `stand` only at frame 225: **2.5 s motionless at 1.8 m from the eye.** The control switches to `stand` at frame 153. `hitch_se_long.txt`.<br>**New side effect (item 1):** wanderers who start a walk inside the cap's braking distance cannot move. |
| 6 | `maxHi` 40 (platform), 28 (saloon from the platform). | **TRUE.** | `python3 -I farcmp.py "se pk bs kp ib"` (34 runs each):<ul><li>platform far-model frames at 12-18 m: **326 against 20025 (-98%)**;</li><li>riders on the far model at 8-10 m: **140 against 2841 (-95%)**; at 10-12 m 718 against 12905.</li></ul>All 50 runs: riders at 8-10 m 552 against 4898, left at Hillhead (136), Govan (170), Kelvinbridge (106) and Kinning Park (96). `farprobe.mjs` St Enoch 18-40 s: no far rider within 18 m in HEAD; 3 in the control from frame 735. Platform frames at 6-10 m (56, 266) are identical in both builds: they come from the streaming at the start. |

## 2. Review 82's top ten, re-measured

| # | Item | Now |
|---|---|---|
| 1 | Full model without material fixes | **Fixed** (claim 1). |
| 2 | Buchanan Street strandings | **Fixed** (claim 2). One wrong-way walk-back remains (`bs_new_4`, `man_highland`). |
| 3 | Walk-off retry loop | **Reduced, not gone:** `se_new_4` `ya_knit`, 30.6 s, 12 flips (item 3). |
| 4 | Hard brakes | **Better:**<ul><li>4.15 against 5.59 a run;</li><li>within 2 m, 4 against 24 (50 runs);</li><li>within 3 m, 27 against 46.</li></ul>The nearest left: `hh_new_4` `65:man_kilt_casual` frame 1182, 0.89 -> 0.09 at 1.90 m; `kb_new_1` `43:man_hoodie` frame 1220 at 1.94 m; `gv_new_1` `74:ya_tattoo_tank` frame 1166, 1.08 -> 0.19 at 1.98 m. |
| 5 | Far model at 12-18 m and riders at 8-10 m | **Fixed in the main** (claim 6). |
| 6 | Door-queue gR halts | **Unchanged:** 15.3 against 16.0 a run (p = 0.58). Buchanan Street 18.2 against 21.7; St Enoch 14.4 against 12.2. Review 80's tree had 11.8. |
| 7 | Long boarder stalls near the camera | **Unchanged:**<ul><li>`kb_new_3` `5:ya_tee_jeans` 6.5 s at 2.09 m (frame 1171, `ggP`);</li><li>`se_new_5` `6:sum_loose_shorts_w` 6.0 s at 1.89 m (frame 1034);</li><li>`se_new_8` `4:elder_man_suit` 6.0 s at 1.87 m (frame 1050).</li></ul>Boarders motionless 5 s or more within 3 m: 7 episodes in both builds. |
| 8 | `sum_crop_bike` crown speck | **Not fixed in the game** (claim 4). |
| 9 | End-of-walk hitches | Kinning Park fixed. St Enoch now an eased stop plus a 2.5 s stand in walk mode at the same place (claim 5). |
| 10 | Carried items (far-face bake, crouch tail, seated cloth and bags, pick-up counter-swing, `adult_heel_boots` seated hover) | No code touching them changed. Carried. |

## 3. Per-category reasoning

### 3.1 Walking: 8.97 (9.35 / 8.4)

**The typical case gains:**
- hard brakes -26%;
- stutterers -26%;
- the deterministic Kinning Park brake at 1.75 m in every run is gone.

**The worst tenth is held down by:**
- the new wanderer freeze: walk mode, not moving, at 1.8-1.9 m (item 1);
- the St Enoch stop, now gentle but still a stop-and-stand 1.1 m from the player in the first five seconds of every St Enoch visit;
- four hard brakes still within 2 m in 50 runs.

### 3.3 Faces: 8.92 (9.1 / 8.65)

Review 82's loss is undone. The soft brows and lashes, `man_hoodie`'s blue eyes and the far-model riders at 8-10 m were all checked as material state and in stills. Faces themselves were not changed, so they are back at review 81's level.

### 3.4 Standing, sitting, behaviour: 8.80 (9.1 -> 9.2 / 8.3 -> 8.2)

**The typical case gains:** nobody is stood over the empty track for the rest of a visit.

**The worst tenth loses.** Five episodes in 3 of 50 runs (none in 76 runs of review 80's and 82's trees) of a wanderer standing frozen 1.8-1.9 m from the eye for 11-70 s. This is the nearest thing to the player, and a dead stand for over a minute is what a player sees.

### 3.5 Range: 9.04 and 3.6 Clothing: 9.06

The shared-face colourings and the garment tints now reach the full model in all three crowds. Both categories are back at review 81's level, a little above it (no hair-colour swap at the far-to-full change).

### 3.8 Whole bodies: 8.92 (9.2 / 8.5)

**Gained:**
- hair alpha-to-coverage on the full model;
- the far-to-full swap no longer changes hair colour;
- far-model frames at 12-18 m almost gone.

**Held down by** the `sum_crop_bike` crown speck: skin through the cap at the parting, plain at 0.55 m and readable at 1 m. It is in every game session, because the shader program is shared.

## 4. Top ten defects, in priority order

1. **Wanderers freeze in walk mode 1.8-1.9 m from the eye for 11-70 s (new in HEAD).**
   - **Evidence:**
     - `python3 -I paused.py new 5` and the inline census in this review (state `w`, below 0.1 m/s, 5 s or more, within 3 m): **5 episodes in 3 of 50 HEAD runs, 0 in 50 control runs, 0 in 26 runs of review 80's tree.**
     - `se_new_8` `5:girl_small`: frames 1459-3555, **70.5 s** at 1.93 m, `wP` (plus 13.2 s from frame 1024).
     - `pk_new_3` `13:girl`: 13.7 s from frame 1018 and 14.9 s from 1441, 1.90 m.
     - `bs_new_4` `8:teen_shorts_lad`: 11.6 s from frame 1342, 1.82 m.
     - **Reproduced once:** `node hitch.mjs http://127.0.0.1:8611 "mode=explore&q=high&line=outer&station=partick" girl 960 1060` (`hitch_pk_girl.txt`). A queuer starts a walk to (3.5, 4.92) 1.05 m from the player. `_walkerCap` along the line to her target is **0** from the first frame. She turns on the spot (yaw 1.58 -> 4.10) and is walk-paused from frame 1028. Later runs at Partick took another branch (a train came), so this is not deterministic.
   - **Cause (from the code and that trace):** `_walkerCap` brakes to stop where the 0.4 m look-ahead would enter the 0.88 m circle. Someone who *starts* inside that distance, with a heading or facing that passes the player (L < 0.88), gets a cap of 0 at once, so `_step` never moves them far enough to pick the veer. Nothing re-plans: `wait`/`paused` repeats until the stand timer ends.
   - **Fix:**
     - cap only when the person is outside the braking distance;
     - or, when the cap is below about 0.1 m/s for more than 1 s, drop it and let `_step` pick a veer, or re-target the walk away from the player;
     - add a regression probe: no wanderer motionless in walk mode for more than 3 s within 2 m of the player in a 130 s St Enoch, Partick or Buchanan Street run.
   - **Reproduce:** `test_sim.html?pr=1&aa=0&mode=explore&q=high&line=outer&station=partick`, 1/30 s. Trace `girl` over frames 960-1500: mode, `paused`, x, z and `_walkerCap(q, ux, uz)`. Or run `rec2.mjs` x10 and `paused.py new 5`.
2. **`sum_crop_bike`'s crown speck is still drawn in the game (claim 4).**
   - **Evidence:** in the game there is one `scalpedge3` program, holding `mix(2.220, 0.200` (`scalpprog.mjs`). After other people have been drawn, the speck is pixel-identical to the control (`shots/crown_zoom.png`; 64 pale pixels HEAD, 0 when she is drawn first).
   - **Cause:** the per-character `brow`/`ear` numbers are inlined into the shader source under the constant cache key `'scalpedge3'` (bodyfit.js 789-796). `scalpline1` (803-808) is the same, harmless only because `teen_girl` is the one sparse cap.
   - **Fix:** make the key carry the numbers (`'scalpedge3:' + brow + ':' + ear`), or pass them as uniforms. Test by drawing another character's cap first, then hers.
   - **Reproduce:** `node face3.mjs http://127.0.0.1:8611 shots/seq man_hoodie,man_student,ya_smile_halter,ya_tattoo_tank,sum_crop_bike 0 "&lodfirst=1"`, then look at `shots/seq_sum_crop_bike_face.png` around (180, 102).
3. **The walk-off loop can still hold someone off the slab for 30 s.**
   - **Evidence:** `se_new_4` `63:ya_knit`, frames 1494-2411:
     - at (0.941, -9.629), 0.30 m past the edge, 12.5-13.9 m from the eye;
     - 0 m moved in 27.6 s;
     - walk, walk-paused and stand cycle 12 times, each restarting the walk clip in place.

     Also, `bs_new_4` `53:man_highland` walks first towards the walled face (x -0.18) after the doors close: 5.6 s over the track bed at 2.6-4.0 m.
   - **Fix:**
     - log what blocks the step at the 3rd retry (the stand-back takes the first stander within 1 m, not the nearest, and only `mode === 'stand'`);
     - after about 4 failed retries, step them on to the slab while they are out of the camera's view;
     - for `man_highland`, check why the first `_slab` target after `release` lies on the walled side.
   - **Reproduce:** `python3 -I loop.py e/se_new_4.json`. Running it again needs luck: `rec2.mjs` at `mode=explore&q=high&line=inner&station=st-enoch`, about 1 in 10.
4. **Hard brakes: fewer, but four are still within 2 m of the eye.**
   - **Evidence:** 4.15 a run (control 5.59, p = 0.007). Within 2 m:
     - `pk_new_3` `38:woman_midi` frame 3628, 1.80 m;
     - `hh_new_4` `65:man_kilt_casual` frame 1182, 0.89 -> 0.09, 1.90 m;
     - `kb_new_1` `43:man_hoodie` frame 1220, 1.94 m;
     - `gv_new_1` `74:ya_tattoo_tank` frame 1166, 1.08 -> 0.19, 1.98 m.
   - **Reproduce:** `python3 -I worst.py new "se pk bs kp ib hh cc kb br gv"`.
5. **Door-queue halts unchanged** at 15.3 a run (review 80's tree: 11.8). Buchanan Street 18.2, St Enoch 14.4.
   - **Evidence:** near-camera stutterers:
     - `bs_new_4` `5:adult_cyclist` (frame 1044, gR, 1.96 m);
     - `se_new_1` `59:adult_piper` (frame 1125, gR, 2.23 m);
     - `hh_new_3` `11:girl_school_kilt` (frame 1179, 4 halts, 2.38 m).
   - **Reproduce:** `python3 -I ss.py e/bs_new_4.json`.
6. **The St Enoch opening stop is softened, not removed.**
   - **Evidence:** in every St Enoch visit, `sum_loose_shorts_w` brakes 1.12 -> 0 over frames 136-151. She then stands motionless in walk mode until frame 225, 1.12 m from the player, before turning away. The control turns to `stand` at frame 153.
   - **Fix:** when the cap brings a walker to rest short of the target with the player in the way, end the walk (`stand`, face away) at once, as the control did, or re-target.
   - **Reproduce:** `node hitch.mjs http://127.0.0.1:8611 "mode=explore&q=high&line=inner&station=st-enoch" sum_loose_shorts_w 135 700`.
7. **Long boarder stalls near the camera** (both builds, 7 episodes each):
   - `kb_new_3` `5:ya_tee_jeans` 6.5 s at 2.09 m (frame 1171);
   - `se_new_5` `6:sum_loose_shorts_w` 6.0 s at 1.89 m (frame 1034);
   - `se_new_8` `4:elder_man_suit` 6.0 s at 1.87 m (frame 1050).
8. **Far-model riders left at 8-10 m:** 552 frames in 50 runs (control 4898). They are at Govan (170), Hillhead (136), Kelvinbridge (106) and Kinning Park (96).
   - **Reproduce:** `python3 -I farcmp.py "hh gv kb kp"`.
9. **Small code points:**
   - `standBack` picks the first stander within 1 m, not the nearest (people.js 1370).
   - `_materialPasses` was inserted between `attachFull`'s JSDoc and `attachFull`, so that comment now documents the wrong method (people.js 375-388).
   - The e2e material check covers `__sim.sim.crowd` only. `tint3.mjs` shows the saloons are fine too, because the full nodes are shared, but the test would not catch a saloon-only regression.
10. **Carried, not re-measured:** far-face bake, crouch tail, seated cloth and bags, pick-up counter-swing, `adult_heel_boots` seated hover.

## 5. What could not be observed

- Motion is judged from root traces, not from watching.
- I could not tell from the traces which clip the frozen wanderers of item 1 play while `wP`. Either way they are a person stopped mid-walk 1.9 m from the eye.
- Item 1's cause is inferred from one reproduced trace and the code. The longest case (70.5 s) did not reproduce, because the run is not deterministic past the first train.
- `alphaToCoverage` only matters with multisampling. The probes run `aa=0`, so feathering itself was not rendered.
- Garment tints were rendered for five characters (`sheet_garm.png`). The rest were checked as material state.

## 6. What was sampled

- **`rec2.mjs`:** HEAD x50 (stations above), against review 82's 50 control traces and review 81's 26 traces of review 80's tree.
- **`tint3.mjs`:** HEAD, St Enoch inner, platform and both saloons.
- **`face2.mjs` in game order (`lodfirst=1`):**
  - HEAD: `man_hoodie`, `man_student`, `ya_smile_halter`, `ya_tattoo_tank`, `sum_crop_bike`;
  - HEAD and control: `girl_ginger`, `teen_tube`, `man_kilt_casual`, `adult_heel_boots`, `woman_coat`;
  - `sum_crop_bike` alone, in HEAD and the control.
- **Crown speck:** `speck.mjs`, `speck2.mjs`, `face3.mjs` and `scalpprog.mjs`/`scalpprog2.mjs` (St Enoch, 1200 ticks).
- **`hitch.mjs`:**
  - Kinning Park `adult_piper` (HEAD and control);
  - St Enoch `sum_loose_shorts_w` (HEAD and control, and HEAD to frame 700);
  - St Enoch `girl_small`;
  - Partick `girl` (HEAD x2, control x1).
- **`strand3.mjs`:** Buchanan Street outer x3 and Bridge Street outer x3, HEAD.
- **`farprobe.mjs`:** St Enoch 18-40 s, HEAD and control.
- **`through.mjs`:** St Enoch, HEAD and control. A wanderer aimed straight through the player at lateral offsets 0, 0.15, 0.3 and 0.5 m:
  - both builds give up on the dead-centre line;
  - HEAD passes about 10% slower (0.77-0.85 against 0.91-1.0 m/s at 1.2-1.5 m);
  - it did not freeze in this set-up.
