# Under Glasgow: independent review of the people (review 84)

- **Build under review:** working-branch tip `5e51f343` ("review 83 fixes"), served at `http://127.0.0.1:8611/`.
- **Control:** `351a4646` (review 83's tree, 8.99), at `http://127.0.0.1:8613/`.
  - The served `people.js`, `bodyfit.js` and `index.js` on both ports have the same md5 as `git show <sha>:...`:
    - `people.js`: 1950337e (HEAD), 69064c5b (control);
    - `bodyfit.js`: 99878178 (HEAD), 49cca3a3 (control);
    - `index.js`: 0484915d (both).
- **What changed against the control:** `js/sim/bodyfit.js` (2 lines) and `js/sim/people.js` (10 lines) only. No model, texture or meta file changed.
  - `_walkerCap` returns `Math.max(0.3, cap)` (people.js 1616).
  - The scalp shader cache keys carry the brow, ear and nape numbers (bodyfit.js 796, 808).
  - The walk-off retry calls `standBack` on the nearest stander within 1 m. From the 5th retry, a person more than 1 m behind the player's facing plane or more than 16 m away is put on the slab at the target (people.js 1370-1372).
  - `attachFull`'s JSDoc is moved back above `attachFull`.
- **Rubric:** `research/people-rubric.md`. Score = 0.6 x typical + 0.4 x worst tenth. Gate: mean above 9 and no category below 8.
- **How it was run:**
  - headless Chromium (Playwright, swiftshader);
  - one browser until `e2e112.log` ended with "125/125 checks passed" (05:05), and never more than two after that;
  - the real sim at 1/30 s, after `__sim.loop(false)` and `chars.every(c => c.node)`.
- **Main battery:** `rec2.mjs` at HEAD, 130 s, 50 runs, the same station mix as reviews 82 and 83:
  - St Enoch inner x10;
  - Partick, Buchanan Street, Kinning Park and Ibrox outer x6 each;
  - Hillhead outer x4;
  - Cowcaddens outer, Kelvinbridge inner, Bridge Street outer and Govan outer x3 each.
- **Control traces:** review 83's 50 `e/*_new_*` traces are of this exact control tree. They are linked here as `e/*_old_*`.
- **Scripts and data:** everything is in this directory.
  - **Reused (checked):** `rec2.mjs`, `an.py`, `agg2.py`, `perm.py`, `ss.py`, `worst.py`, `paused.py`, `loop.py`, `farcmp.py`, `hitch.mjs`, `face3.mjs`, `scalpprog.mjs`.
  - **New:**
    - `newrisk.py`: creep at 0.15-0.45 m/s near the eye, walkers inside 1.75 m of the eye, one-frame stops from low speed, one-frame jumps (the put-on-slab);
    - `wfreeze.py`: wanderers motionless in walk mode at any distance;
    - `crown.py`: green crown pixels on `face3.mjs`'s recoloured stills;
    - `scalpgame.mjs`: which scalp program `sum_crop_bike`'s cap draws with, in the running game, in every crowd;
    - `near.mjs` and `near2.mjs`: a wanderer that *starts* its walk inside the old braking distance;
    - `fwatch.mjs`: dumps the state of any wanderer frozen 3 s or more;
    - `sb.mjs`: a deterministic reproduction of the stand-back edge freeze.
  - **Stills** are in `shots/`.

## Scores

| # | Category | Weight | Typical | Worst tenth | Score |
|---|---|---|---|---|---|
| 1 | Walking | 20 | 9.25 | 8.3 | **8.87** |
| 2 | Arms and hands | 10 | 9.4 | 9.0 | **9.24** (carried) |
| 3 | Faces | 10 | 9.1 | 8.65 | **8.92** (carried) |
| 4 | Standing, sitting, behaviour | 10 | 9.2 | 8.4 | **8.88** |
| 5 | Range of people | 10 | 9.2 | 8.8 | **9.04** (carried) |
| 6 | Clothing | 15 | 9.3 | 8.7 | **9.06** (carried) |
| 7 | Luggage | 10 | 9.35 | 8.4 | **8.97** (carried) |
| 8 | Whole bodies | 15 | 9.25 | 8.8 | **9.07** |
| | **Weighted mean** | 100 | | | **9.00** (8.998) |

**Gate: NOT MET.** The mean is 8.998, which is not above 9. No category is below 8. Walking (8.87) is the lowest.

This is a knife-edge result. It turns on Walking, and Walking lost here for a measured reason: the 0.3 m/s floor brings back a hard brake within 2 m of the eye in every St Enoch visit (item 1). If that one brake were gone, Walking would be about 8.95 and the gate would be met.

### Change against review 83 (8.99)

| Category | Change | Why |
|---|---|---|
| Walking | -0.10 | **Lost:**<ul><li>a deterministic hard brake in all 10 St Enoch runs: `elder_man_suit`, frame 184, 0.85 -> 0.07 m/s at 1.80 m from the eye;</li><li>hard brakes within 2 m: **12 against 4** in 50 runs;</li><li>hard brakes 4.50 against 3.74 a run over all 50 (main five stations 4.88 against 4.15, p = 0.28);</li><li>stutterers **86 against 62** (stratified p = 0.06; St Enoch 16 against 6, Ibrox 22 against 13).</li></ul>**Gained:** none of the cap's frozen mid-walk wanderers near the eye (below). |
| Standing | +0.08 | **Gained:**<ul><li>wanderers frozen in walk mode 3 s or more within 3 m: **1 against 9**;</li><li>walk-mode freezes of 3 s or more at any distance: 6 (169.5 s) against 15 (241.5 s);</li><li>the longest walk-off loop: 12.9 s against 30.6 s.</li></ul>**Still there:**<ul><li>a 73.8 s walk-mode freeze at 2.44 m (a different cause, item 2);</li><li>a 10.3 s walk-off loop at 2.59 m (item 4);</li><li>at St Enoch, `sum_loose_shorts_w` now ends her walk standing **0.93 m** from the player (control: 1.12 m).</li></ul> |
| Whole bodies | +0.15 | `sum_crop_bike`'s crown speck is gone in the game (claim 2):<ul><li>her cap compiles to its own program with hairline 1.200;</li><li>0 green crown pixels against 88 in the game's draw order;</li><li>no other character's still changes by a pixel.</li></ul> |
| Faces, Range, Clothing, Arms, Luggage | 0 | Nothing touching them changed. Carried. The scalp key change was checked to leave four other characters pixel-identical. |

## 1. Builder's claims: verdicts

| # | Claim | Verdict | Evidence |
|---|---|---|---|
| 1 | `_walkerCap` never below 0.3 m/s; the 0.86 m step check keeps walkers out; the Partick girl walks to her spot. | **PARTLY TRUE.** | **The code is as described.**<br>**Freezes caused by the cap are gone:**<ul><li>walk-mode freezes of 5 s or more within 3 m (`paused.py`): 4 against 12. All four left are boarders or the item 2 freeze; none is the cap's.</li><li>`near.mjs` at St Enoch, a wanderer starting 1.0-1.7 m from the player with the player on its line: 9/11 reach their target against 5/11. Frozen time is at most 0.1 s, against up to 2.6 s.</li></ul>**"Keeps walkers out":** no walker came within 1.75 m of the eye (min 1.75 against 1.76). But 72 walkers came within 1.8 m, against 44.<br>**Not worse? FALSE:**<ul><li>hard brakes within 2 m: 12 against 4;</li><li>a new brake at St Enoch in every visit (item 1);</li><li>stutterers +39%;</li><li>`near2.mjs` at Partick: 3 of 11 synthetic cases end the walk from 0.84-0.97 m/s to 0 in **one frame**, 1.0 m from the player (`stuckT > 1.6` while veering round; control: a 1.5 s freeze and then a stand).</li></ul>**The builder's check proves nothing.** The girl's walk target is random: (3.07, 2.51) in my run against (3.5, 4.92) in review 83's. `_walkerCap` was 9 (no cap) on every frame (`hitch_pk_girl_new.txt`). |
| 2 | Scalp cache keys include the numbers; `face3.mjs` with `&lodfirst=1` shows no speck. | **TRUE.** | **The builder's check:**<ul><li>`face3.mjs ... man_hoodie,man_student,ya_smile_halter,ya_tattoo_tank,sum_crop_bike 0 "&lodfirst=1"`: 0 green pixels at the crown with skin recoloured, against **88** in the control (`crown.py shots/seq_rc_skin.png shots/ctl_rc_skin.png`);</li><li>the parting seam is gone too (`shots/scb_cmp.png`);</li><li>the other four characters' face, 3/4, body and far stills are pixel-identical to the control.</li></ul>**In the game** (`scalpgame.mjs`, Buchanan Street and Ibrox outer, 2400 ticks, her as a saloon rider): two programs, `scalpedge3:0.920:0.200` (2.220) and `scalpedge3:-0.100:0.200` (1.200). Her cap draws with **1.200** on both models. The control draws her with 2.220. (`scalpprog.mjs` at St Enoch is no test: she is not in that crowd.) |
| 3 | `standBack` takes the nearest stander within 1 m; after five retries, if behind or more than 16 m away, put on the slab. | **PARTLY TRUE.** | **The code is as described.**<br>**`loop.py`, all 50 runs:** 6 episodes in both builds, 38.8 s against 52.4 s. The longest is 12.9 s (`kp_new_3` `64:woman_puffer`, 13.3 m) against 30.6 s.<br>**One put-on-slab seen:** `kb_new_3` `77:man_puffer`, frame 1587, **2.05 m in one frame** at 19.2 m (the more-than-16 m branch has no view test).<br>**But:**<ul><li>the near-eye loop is untouched: `se_new_3` `10:adult_tie_suit`, 10.3 s, 6 flips, at **2.59 m**;</li><li>the nearest stander is now reliably the edge-stuck neighbour. Both 74 s freezes in the battery start on the very frame a walk-off retry fires beside them (item 2).</li></ul> |
| 4 | `attachFull`'s doc comment is back above it. | **TRUE.** | people.js 387-389. |

## 2. Review 83's top ten, re-measured

| # | Item | Now |
|---|---|---|
| 1 | Wanderers frozen in walk mode 1.8-1.9 m from the eye (the cap) | **Fixed as such.** 0 such cases within 3 m, against 5 (+4 shorter). A 73.8 s walk-mode freeze at 2.44 m remains, from another cause that both builds share (item 2). |
| 2 | `sum_crop_bike` crown speck | **Fixed** in the viewer and in the game (claim 2). |
| 3 | Walk-off loop | **Shorter:**<ul><li>worst 12.9 s against 30.6 s;</li><li>`ya_knit`-type 30 s loops not seen.</li></ul>The 10.3 s loop at 2.59 m is not covered (item 4). |
| 4 | Hard brakes | **Worse:** 4.50 against 3.74 a run; within 2 m, 12 against 4; within 3 m, 36 against 27. 10 of the 12 are item 1. |
| 5 | Door-queue gR halts | **Unchanged:** 16.1 against 15.9 a run (p = 0.41). |
| 6 | St Enoch opening stop | **Changed, not removed** (item 1):<ul><li>`sum_loose_shorts_w` eases to 0.3 m/s, stops 0.3 s, creeps while turning 1.7 rad, surges to 1.1 m/s round the player at 0.93-0.98 m, then stops and stands **0.93 m** from the player (frame 239);</li><li>`elder_man_suit`, frozen in the control, now walks round and brakes hard at frame 184.</li></ul> |
| 7 | Long boarder stalls near the camera | **Unchanged in kind:**<ul><li>`ib_new_6` `16:man_hoodie` 7.7 s at 1.94 m (frame 1115);</li><li>`se_new_8` `10:adult_tie_suit` 5.9 s at 2.03 m (frame 1312);</li><li>`pk_new_1` `13:girl` 6.4 s at 2.79 m (frame 1140).</li></ul>Boarders motionless 5 s or more within 3 m: 3 against 7. |
| 8 | Far riders at 8-10 m | 245 frames against 552. No code touched this; it is run-to-run noise. |
| 9 | Small code points | `standBack` nearest: done. `attachFull` comment: done. The e2e material check still covers the platform crowd only. |
| 10 | Carried items | Untouched. Carried. |

## 3. Per-category reasoning

### 3.1 Walking: 8.87 (9.25 / 8.3)

**The typical case loses a little:**
- hard brakes +20% over all runs;
- stutterers +39% (borderline significant).

The floor lets people who were stood frozen move again, and moving near the player they brake and restart.

**The worst tenth loses:**
- a hard brake within 2 m in the first six seconds of *every* St Enoch visit is back. That is the very defect review 82 named and review 83 credited as removed.
- hard brakes within 2 m have trebled (12 against 4).
- the synthetic near-start cases show one-frame stops from about 0.9 m/s at 1 m from the player.

### 3.4 Standing, sitting, behaviour: 8.88 (9.2 / 8.4)

**The worst tenth gains:** the cap's long frozen wanderers next to the eye are gone (9 -> 1 within 3 m), and the walk-off loop is shorter.

**It stays below 8.5 because:**
- a 73.8 s walk-mode freeze still occurs at 2.44 m (item 2);
- a 10 s walk-off loop runs at 2.6 m (item 4);
- at St Enoch a woman now ends up standing 0.93 m from the player in every visit. That is too close for a stranger on an empty platform.

### 3.8 Whole bodies: 9.07 (9.25 / 8.8)

The one named fault holding the worst tenth down, the crown speck, is gone in the game. It was visible at 2.6 m in the control's body still (`shots/ctl_sum_crop_bike_body.png` against `seq_...`). Nothing else on the bodies changed.

### Carried

Faces, Range, Clothing, Arms and Luggage: no code, model or texture touching them changed. The one shared change (the scalp key) was proved to leave other characters' pixels alone.

## 4. Top ten defects, in priority order

1. **St Enoch opening: the 0.3 m/s floor brings back a hard brake 1.8 m from the eye, in every visit, and leaves a stander 0.93 m from the player.**
   - **Evidence:**
     - `worst.py new ...`: `4:elder_man_suit`, frame 184, 0.85 -> 0.07 m/s in 6 frames (about 3.9 m/s2), 1.80 m from the eye, in **all 10** `se_new_*` runs. The control freezes him in `wP` at 2.0 m and then he stands.
     - Frames 150-260: he circles the player at 1.77-1.82 m from the eye throughout.
     - `hitch_se_new.txt` (`sum_loose_shorts_w`):
       - 1.12 -> 0.30 m/s at frames 136-146; creep at 0.30 to frame 154; stop at 155-163;
       - creep at 0.1-0.3 while turning yaw -0.03 -> 2.0 (frames 164-187);
       - surge to 1.11 at frame 204, 0.93-0.98 m from the player;
       - slows and stops at frame 239, **1.33 m short of her target** and **0.93 m from the player**; `stand` from frame 246.
   - **Cause:** with the floor, a walker whose heading passes the player keeps moving at 0.3 m/s until `_step` finds no heading clear of the 0.86 m circle. Then the "no way on" brake (1.3 x BMAX) or the `stuckT > 1.6` end of walk (`p.sp = 0` outright, people.js 1384) applies: the 3.9 m/s2 brake the cap was written to remove.
   - **Fix:**
     - when the cap would be below about 0.3 and the line to the target passes inside 0.88 m, re-plan: shift the target out of the circle, or end the walk as an eased stop facing away;
     - make the `stuckT` end of walk brake (`p.sp` ramp) instead of zeroing;
     - add a probe: no hard brake (above 0.8 to below 0.2 within 6 frames) within 2.2 m of the eye in the first 10 s at St Enoch.
   - **Reproduce:**
     - `node rec2.mjs http://127.0.0.1:8611 "mode=explore&q=high&line=inner&station=st-enoch" 30 x.json` then `python3 -I an.py x.json` (`hard_list`);
     - `node hitch.mjs http://127.0.0.1:8611 "mode=explore&q=high&line=inner&station=st-enoch" sum_loose_shorts_w 120 700`.
2. **Stand-back edge freeze: a stander pushed into walk mode by a walk-off retry is frozen for 74 s.**
   - **Evidence (both 74 s freezes in the battery):**
     - `se_new_3` `39:man_puffer`, frames 1687-3900, **73.8 s at 2.44 m**, x = 1.303 (slab edge x0 1.245);
     - `kp_new_3` `11:teen_ginger`, frame 1662, 74.6 s at 12.9 m, x = 1.326.

     Each starts on the exact frame a walk-off retry fires for a neighbour 0.40-0.43 m away (`adult_tie_suit` retries at 1594 and 1687; `woman_puffer` at 1569 and 1662). The control has the same signature (`se_old_4` `61:staff_woman`, 78.3 s, beside `ya_knit`).
   - **Deterministic reproduction:** `node sb.mjs http://127.0.0.1:8611 "mode=explore&q=high&line=inner&station=st-enoch"` (`sb_new.txt`, `sb_ctl.txt`): **55 s of 60 frozen in walk mode, 1.91 m from the player, in both builds**. `standBack` is called 9 times (retry, `wait` growing 0 -> 6 s); the target is always a clear spot inward, but the person never moves.
   - **Cause:**
     - `_freeStep` (people.js 1593) requires `_onFloor(nx, nz, 0.22)`. Someone standing within 0.22 m of the slab edge cannot take any step, even inward; the "nearer the slab" exception is only for `bayOut`.
     - `standBack`'s retry chain (`backTries` < 14, `wait` up to 6 s, mode `walk` throughout) then holds them in the walk clip or walk-paused for over a minute.
     - HEAD's "nearest stander" choice makes the edge-stuck neighbour the one picked.
   - **Fix:**
     - let a step that moves *further inside* the inset pass `_freeStep` for everyone;
     - have `standBack` skip standers who cannot take a first step;
     - keep the person in `stand` while a retry `wait` runs.
3. **Hard brakes and stutterers up.**
   - **Evidence:**
     - 4.50 against 3.74 a run (all 50; main five 4.88 against 4.15, p = 0.28);
     - within 2 m 12 against 4, within 3 m 36 against 27;
     - stutterers 86 against 62 (stratified p = 0.06), St Enoch 16 against 6, Ibrox 22 against 13.
   - **Nearest non-St Enoch brakes:** `hh_new_3` `55:adult_tie_suit` frame 1393 at 1.96 m; `kb_new_1` `50:boy_cap` frame 1103 at 1.98 m.
   - **Synthetic:** `node near2.mjs http://127.0.0.1:8611 "mode=explore&q=high&line=outer&station=partick"` (`near2_pk.txt`): walk to stand from 0.97 m/s in one frame at 1.04 m from the player (D 1.3 L 0, frame 41; D 1.7 L 0, frame 65).
   - **Reproduce:** `python3 -I agg2.py "se pk bs kp ib hh cc kb br gv"`; `python3 -I worst.py new "se pk bs kp ib hh cc kb br gv"`.
4. **The walk-off loop near the eye is not covered by the rescue.**
   - **Evidence:** `se_new_3` `10:adult_tie_suit`:
     - frames 1493 -> 1494: a dead stop from 0.55 m/s when the doors close (go to walk);
     - then 10.3 s cycling walk, walk-paused, stand in place, 0.055 m off the slab, **2.59-2.63 m from the eye** (frames 1494-1803).
   - **Cause:** the put-on-slab only fires behind the player or beyond 16 m. 0.055 m off the slab within the 0.22 m inset is the item 2 edge problem again.
   - **Fix:** a person within a few cm of the slab can simply step on. Fix item 2's inset test and this goes too.
   - **Reproduce:** `python3 -I loop.py e/se_new_3.json`.
5. **Put-on-slab is a visible jump of up to about 2.4 m when far.**
   - **Evidence:** `kb_new_3` `77:man_puffer`, frame 1587: **2.05 m in one frame** at 19.2 m (`newrisk.py new`, jumps).
   - **Cause:** the more-than-16 m branch has no view test, and `tz` includes the edge slide (up to 2.4 m). Whether it was on screen could not be told: `rec2` keeps the player's start yaw.
   - **Fix:** require "not in the view frustum" for both branches, or fade.
6. **Door-queue halts unchanged:** gR 16.1 a run (control 15.9, review 80's tree 11.8). Buchanan Street and Ibrox are the worst. `python3 -I ss.py e/bs_new_*.json`.
7. **Long boarder stalls near the camera:**
   - `ib_new_6` `16:man_hoodie` 7.7 s at 1.94 m (frame 1115);
   - `se_new_8` `10:adult_tie_suit` 5.9 s at 2.03 m (frame 1312).
   - Reproduce: `python3 -I paused.py new 5`.
8. **The builder's checks don't exercise the changes.**
   - The Partick girl's target is random. In my HEAD run the cap never engaged (`hitch_pk_girl_new.txt`, cap column 9 throughout).
   - Use `near.mjs` (deterministic geometry) and `sb.mjs` as regression probes instead.
   - The e2e material check still covers the platform crowd only.
9. **Far riders at 8-10 m:** 245 frames in 50 runs (`farcmp.py`). Unchanged code; low.
10. **Carried, not re-measured:** far-face bake, crouch tail, seated cloth and bags, pick-up counter-swing, `adult_heel_boots` seated hover.

## 5. What could not be observed

- Motion is judged from root traces, not from watching.
- Whether the 2.05 m put-on-slab jump was on screen: the traces keep the start yaw only.
- `fwatch.mjs` saw no freeze in 20 more runs (St Enoch x6, Kinning Park x5, Partick x3, Buchanan Street x3, Ibrox, Govan). The item 2 mechanism was therefore proved with the deterministic `sb.mjs` and the battery's frame coincidences, not caught live with a state dump.
- Whether the crown fix holds at `aa=1` (alpha-to-coverage) was not rendered.

## 6. What was sampled

- **`rec2.mjs`:** HEAD x50 (stations above), against review 83's 50 traces of the control tree.
- **`face3.mjs` with `&lodfirst=1`:** `man_hoodie`, `man_student`, `ya_smile_halter`, `ya_tattoo_tank` and `sum_crop_bike`, in HEAD and the control; `sum_crop_bike` alone in HEAD.
- **`scalpgame.mjs`:** Buchanan Street, Partick, St Enoch and Ibrox, HEAD and the control, 2400 ticks each. `scalpprog.mjs`: St Enoch, HEAD.
- **`hitch.mjs`:** Partick `girl` (HEAD and the control); St Enoch `sum_loose_shorts_w` frames 120-700 (HEAD and the control).
- **`near.mjs`:** St Enoch, Partick and Buchanan Street, HEAD and the control, 11 cases each. `near2.mjs`: Partick, HEAD.
- **`sb.mjs`:** St Enoch, HEAD and the control.
- **`fwatch.mjs`:** 20 runs, HEAD.
