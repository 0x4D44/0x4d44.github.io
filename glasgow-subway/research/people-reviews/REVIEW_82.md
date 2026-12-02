# Under Glasgow: independent review of the people (review 82)

- **Build under review:** working-branch tip `9fcfdb2b` (code commits `1ec5523d`, `34edeb45`, `9fcfdb2b`), served at `http://127.0.0.1:8611/`.
- **Control:** `f49500c6` (review 81's tree, 8.95), at `http://127.0.0.1:8613/`. Review 80's tree `56069458` is at `:8610`; I also reused review 81's 26 traces of it (`r81e/`).
- **What changed against the control:** only `js/sim/people.js` and `js/sim/bodyfit.js`:
  - `release()` tests `_offSlab()` (the slabs alone);
  - a walk-off target `_slab()` aims across from the "nearest doorway" (`_slabOf`);
  - a `bayOut` person who is not walking re-issues the walk-off every 1 s;
  - `_freeStep` and `_step` level 2 accept any step that brings a `bayOut` person nearer the slab;
  - `setBays` keeps `bayOut` while the person is off the slab;
  - `_floors()` counts the open doorways for a `bayOut` person while the doors are open;
  - the `_railStep` pass cap is reverted to exactly the review-80 call (`_followCap(p, ux, uz, !pass)`);
  - the full-model guarantee is 8 m (was 10);
  - the scalp caps of three people are dimmed (`SCALP_OPT dim`), and the scalp is removed from their `GARMENT_TINT` regex.
- **Rubric:** `research/people-rubric.md`. Score = 0.6 x typical + 0.4 x worst tenth. Gate: mean above 9 and no category below 8.
- **How it was run:**
  - headless Chromium (Playwright, swiftshader), never more than two browsers at once;
  - the real sim at 1/30 s (`__sim.loop(false)`, then `sim.tick(1/30); sim.sync(1/30)`);
  - every probe renders and waits for `__sim.sim.crowd.chars.every(c => c.node)` before ticking.
- **Scripts and data** are in this directory:
  - `rec2.mjs`: review 80/81's `rec.mjs` plus, per person and frame, a flags column (`B` = `bayOut`, `A` = `onArrive`, `:mode`), the per-frame open-doorway count and the floor rectangles;
  - `strand.py`: people off the slabs, tested against `crowd.floor` directly;
  - `strand3.mjs`: traces release, door-close and `_slab` targets;
  - `tint.mjs` and `tint2.mjs`: the materials the running game actually wears;
  - `face2.mjs`: `face.mjs` plus an extra query, used for `&lodfirst=1`;
  - `agg2.py`, `perm.py` (station-stratified permutation test), `farcmp.py`, `an.py`, `ss.py`;
  - traces `e/<st>_<new|old>_<k>.json`, stills `shots/`.
- **Main battery:** paired HEAD/control `rec2.mjs`, 130 s each, **50 runs per build**:
  - St Enoch inner x10;
  - Partick, Buchanan Street, Kinning Park and Ibrox outer x6 each;
  - Hillhead outer x4;
  - Cowcaddens outer, Kelvinbridge inner, Bridge Street outer and Govan outer x3 each.
  - The walking numbers use the five stations of review 81 (34 runs per build). The stranded counts use all 50.
- **Probe caveats:**
  - Review 81's `strand2.mjs` (the builder's measure for claim 1) tests `cr._onFloor(q.x, q.z, 0)` after the tick. In HEAD `_floors()` adds the doorways whenever the `_exitNow` flag left by the *last person updated* is set, so that probe can miss someone standing in a doorway strip. `strand.py` and `strand3.mjs` test the slab rectangles directly.
  - Some outer-line runs repeat exactly: `bs_new_1` and `bs_new_3` give the same lists. The effective sample is a little smaller than the run count.

## Scores

| # | Category | Weight | Typical | Worst tenth | Score |
|---|---|---|---|---|---|
| 1 | Walking | 20 | 9.3 | 8.4 | **8.94** |
| 2 | Arms and hands | 10 | 9.4 | 9.0 | **9.24** |
| 3 | Faces | 10 | 9.0 | 8.2 | **8.68** |
| 4 | Standing, sitting, behaviour | 10 | 9.1 | 8.3 | **8.78** |
| 5 | Range of people | 10 | 8.7 | 7.8 | **8.34** |
| 6 | Clothing | 15 | 9.0 | 8.2 | **8.68** |
| 7 | Luggage | 10 | 9.35 | 8.4 | **8.97** |
| 8 | Whole bodies | 15 | 9.0 | 8.0 | **8.60** |
| | **Weighted mean** | 100 | | | **8.78** (8.781) |

**Gate: NOT MET.** The mean is 8.78, not above 9. No category is below 8. Range (8.34) is the lowest.

### Change against review 81 (8.95)

| Category | Change | Why |
|---|---|---|
| Walking | -0.02 | Stalls and door-queue stop-start are back near review-80 levels, but hard brakes are back too (5.6 against 3.5 a run). Review 81's gain is traded back. |
| Faces | -0.24 | **New finding (all builds):** in the running game the streamed full model has none of the constructor's material fixes. Brows and lashes are hard-cut black dashes, not the soft cards, and `man_hoodie`'s blue eyes are brown. Arriving riders are now on the far model at 8-10 m (2841 frames against 0). |
| Standing | +0.32 | People left over the track for the rest of the visit: **4 people in 4 of 50 HEAD runs, against 48 people in 32 of 50 control runs.** A real fix, but Buchanan Street outer still does it in 3 of 6 runs (claim 1 said 0). |
| Range | **-0.71** | **New finding:** every `GARMENT_TINT` (23 characters) is missing on the full model in the game. `man_hoodie` and `man_student` are one black-haired, brown-eyed man again. The trio is three black-haired women. The four shared-face women lose their colourings. Review 81 checked these in `people_view.html` only, whose default path tints. |
| Clothing | -0.38 | The same: the garment tints (`girl_ginger`'s jeans, `teen_tube`'s plain mini, `man_kilt_casual`'s burgundy, the boots and coats of reviews 11-13) do not reach the full model in the game. |
| Whole bodies | -0.28 | The scalp wedge is gone in the viewer (claim 4), but in the game: <ul><li>no alpha-to-coverage on any full-model hair card (0 of 99);</li><li>a person's hair changes colour at the far-to-full swap (copper to black at 8-18 m).</li></ul>`sum_crop_bike` keeps a skin-coloured speck at the crown in every path. |
| Arms, Luggage | 0 | Nothing touching them changed. Carried. |

## 1. Builder's claims: verdicts

| # | Claim | Verdict | Evidence |
|---|---|---|---|
| 1 | Stranded people over the track: slab-only test in `release()`, walk to the slab beside the nearest doorway, step-nearer, 1 s retry, the island's other face no longer cancels. "0 of 10 runs (KP/BS outer, 5 each)". | **PARTLY TRUE.**<ul><li>**The code is as described.**</li><li>**Big improvement.** People off the slab with no train in for the rest of the run (`strand.py`):<ul><li>HEAD **4 people, 4 of 50 runs**;</li><li>control **48 people, 32 of 50 runs**.</li></ul></li><li>Per station, HEAD/control runs with someone left over the track for 3 s or more: St Enoch 0/10 vs 6/10, Partick 0/6 vs 5/6, **Buchanan Street 3/6 vs 5/6**, Kinning Park 0/6 vs 4/6, Ibrox 0/6 vs 4/6, Hillhead 1/4 vs 3/4, Cowcaddens 0/3 vs 1/3, Kelvinbridge 0/3 vs 3/3, **Bridge Street 2/3 vs 0/3**, Govan 0/3 vs 1/3.</li><li>**But "0 of 5 at Buchanan Street" is false.** All three HEAD cases there are boarders kept in mid-car, walked to the *walled* island face (x -1.6) and stopped at x -0.80 to -0.84, 0.4 m short of it, over the track, at 10.5-14.6 m, for 80 s. Cause found (item 1): `_slabOf` treats the **car aisle strips** pushed into `setBays` (index.js 290) as doorways. Their centre is the car's centre line, equidistant from both slabs, and the tie goes to `F[0]`, the walled face.</li><li>**The 1 s retry loops for ever when the step is blocked.** At Bridge Street (`br_new_3`), `teen_cutoffs` cycles walk, walk-paused, stand every 2.6 s from frame 1364 to the end, 0.38 m off the slab at 8.4 m: 100 mode changes, no movement.</li></ul> | `python3 -I strand.py e/*_new_*.json`; `node strand3.mjs http://127.0.0.1:8611 "mode=explore&q=high&line=outer&station=buchanan-street" 130` (run 3: `teen_ginger`, `S` target (-1.6, -3.91) from `slabP` (0, -3.91)) |
| 2 | The 0.35 m/s pass cap is reverted; stalls and gR halts back to review-80 levels; hard brakes not back to 6 a run. | **PARTLY TRUE.**<ul><li>**The revert is exact** (the same call as `56069458`).</li><li>**Stalls of 1 s or more:** 30.5 against 38.8 a run (p = 0.002). Review 80's tree had 27.2 (p = 0.09 against HEAD): back near.</li><li>**gR halts:** 16.0 against 20.7 a run (p = 0.03); stutterers 50 against 89. Review 80's tree had **11.8** (p = 0.011 against HEAD): **not back.** Buchanan Street is worst: 21.7 a run, against 6.75 in review 80's tree.</li><li>**Hard brakes:** **5.59 against 3.47 a run** (p < 0.001); within 8 m 1.85 against 1.29; one-frame stops 10 against 6. Review 80's tree had 6.08 (p = 0.75 against HEAD). So "not 6" is true only in the letter: the brakes are back to review-80 level, and review 81's 2x gain is gone.</li></ul> | `python3 -I agg2.py "se pk bs kp ib"`; `python3 -I perm.py hardbrakes e:new e:old` (also `stalls1s` and `gR`; `r81e:r80` for review 80's tree) |
| 3 | Full-model guarantee 8 m (was 10); check both ends. | **PARTLY TRUE; the platform barely gains.**<ul><li>**Car end:** the nearest far-model rider is now **8.0 m** (control 10.0 m). Rider frames on the far model at 8-10 m: **2841 against 0**; at 10-12 m 12905 against 6282 (x2).</li><li>**Platform end,** far-model person-frames at 12-18 m per run, station-normalised: **642 against 687 (-7%)**. Review 80's tree had 468, so the platform is still **+37%** on review 80.</li><li>The 2 m distance is mostly moved from the platform to the arriving car.</li></ul> | `python3 -I farcmp.py "se pk bs kp ib"`; per-run normalisation in this review's text (`far` rows of `rec2.mjs` traces, frame 0 excluded) |
| 4 | Scalp cap under `ya_tattoo_tank`, `sum_crop_bike` and `man_hoodie` darkened; no flat pale wedge. | **TRUE in the viewer and on the far model. Moot on the game's full model. One speck left.**<ul><li>`people_view.html?forcelod=0&tint=0`, 0.55 m front: `ya_tattoo_tank`'s copper wedge at the parting is gone. Her scalp is now #040201 (it was #9e5230).</li><li>`sum_crop_bike` still shows a **small skin-coloured speck at the crown**: HEAD, control and the game path alike (`shots/sheet_face.png`, column 5). That is scalp not covered, not a wedge of tint.</li><li>Far model (`forcelod=1`): clean (`shots/sheet_lod.png`).</li><li>The `dim` is applied to the *untinted* hair colour. The fits run (people.js 241) before the tints (251), and the scalp is no longer in the tint regex, so the cap is near-black under light hair. No dark wedge shows in the stills.</li><li>In the game none of this reaches the full model (item 2).</li></ul> | `node face2.mjs <base> shots/new man_hoodie,man_student,ya_smile_halter,ya_tattoo_tank,sum_crop_bike 0` (and `... 0 "&lodfirst=1"` for the game's load order) |

## 2. Review 81's top ten, re-measured

| # | Item | Now |
|---|---|---|
| 1 | People left over the track | **Mostly fixed:** 4 in 50 runs, against 48 in 50. Remains at Buchanan Street outer (3/6) and Bridge Street (1/3) (new item 1). |
| 2 | Door-queue stop-start and stalls | Stalls back to review-80 level. gR halts down 23% but still +35% on review 80. Hard brakes are back to review-80 level (item 4). |
| 3 | Platform at 12-18 m on the far model | Only -7% (item 5). |
| 4 | Scalp wedge | Fixed in the viewer and the far model. The speck at `sum_crop_bike`'s crown remains (item 8). |
| 5 | Long stalls near the camera | Still there:<ul><li>`man_hoodie`, a boarder paused 10.1 s at **1.90 m** (Ibrox `ib_new_6`, frames 1109-1411, `gP`, then kept);</li><li>`sum_shorts_asian_m` 6.5 s at 1.84 m (`ib_new_6`, frame 1046);</li><li>`sum_loose_shorts_w` 6.03 s at 1.81 m (St Enoch `se_new_1`, frame 1038).</li></ul> |
| 6 | End-of-walk stop at 1.8 m | **Unchanged and deterministic:**<ul><li>St Enoch `6:sum_loose_shorts_w`, frame 151, 0.87 -> 0.06 m/s, every run in both builds;</li><li>Kinning Park `9:adult_piper`, frames 105-106, 1.12 -> 0.32 -> 0.17 -> 0.82 at **1.75 m**, every KP run in both builds.</li></ul> |
| 7 | Boarders falling short | Hand-overs 225 against 206 and arrivals 500 against 499 (34 runs). Not worse. Not re-measured for rootOff. |
| 8-10 | Far-face bake, crouch tail, seated cloth and bags, pick-up, seated hover | No code touching them changed. Carried. Far faces are now seen in cars at 8-10 m. |

## 3. Per-category reasoning

### 3.1 Walking: 8.94 (9.3 / 8.4)

The typical case gains:
- 21% fewer stalls;
- 23% fewer door-queue halts;
- 44% fewer stutterers.

The worst tenth loses the hard-brake gain of review 81 (5.6 a run, 1.85 within 8 m). One-frame stops near the camera are back:
- `woman_mini`, alighting (`go`), 1.08 -> 0.15 m/s for 2 frames at **1.75 m** (Ibrox `ib_new_3`, frame 1117);
- `man_trews`, 0.86 -> 0.23 at 2.64 m (`se_new_8`, frame 1683).

The net is about review 80's walking.

### 3.3 Faces: 8.68 (9.0 / 8.2)

In the game the full model's brow and lash cards are not "soft": 0 of 155 have the constructor's transparent, low-alphaTest setting. At 0.55 m the brows read as hard black dashes (`shots/sheet_face.png`, bottom row, against the middle row). This is the model the player sees within 8 m. Far-model faces in arriving cars are now at 8-10 m.

### 3.4 Standing, sitting, behaviour: 8.78 (9.1 / 8.3)

The stranded people were the worst tenth. They are now about one run in twelve, at 8-15 m, not four in ten at 3 m. What remains:
- Buchanan Street boarders over the track at 10.5-14.6 m;
- the walk/pause/stand loop every 2.6 s of someone 0.1-0.4 m off the edge (Bridge Street, and `adult_leggings_knit` at Buchanan Street, 20.8 m).

### 3.5 Range: 8.34 (8.7 / 7.8)

The shared-face separations of reviews 70, 75, 76 and 80 are colour tints. In the game they apply to the far model and to crowds built after `people.glb` has arrived. They are missing on the full model:
- for the first station's platform;
- for **both trains' riders for the whole session** (`car_inner` and `car_outer` in `tint.mjs`).

`man_hoodie`/`man_student` and `ya_smile_halter`/`ya_tattoo_tank`/`sum_crop_bike` are duplicates again at 2-8 m (`shots/sheet_body.png`, right column).

### 3.6 Clothing: 8.68 (9.0 / 8.2)

The same defect undoes about two dozen garment fixes on the full model in the game. I verified this as material state (23 of 23 tinted characters have 0 tinted materials on the full model) and in stills for the hair and skin. I did not render each garment, so this is scored on the material evidence.

### 3.8 Whole bodies: 8.60 (9.0 / 8.0)

**Lost:**
- in the game, the full model's hair cards have no alpha-to-coverage (0 of 99). Reviews 67 and 68 saw shards and slabs across the face without it, wherever multisampling is on;
- the far-to-full swap is now visible as a change of hair colour, for example `ya_tattoo_tank` copper to black. The rubric says the swap must not be seen.

**Gained:** the scalp wedge.

## 4. Top ten defects, in priority order

1. **The streamed full model has none of the constructor's material fixes (all builds; newly found).**
   - **Evidence:**
     - `node tint2.mjs http://127.0.0.1:8611 "mode=explore&q=high&line=inner&station=st-enoch"` after 20 s:
       - 23 characters carry tints on the far model, and **23 of 23 have none on the full model**;
       - hair cards with alpha-to-coverage: far 99/99, full **0/99**;
       - soft brows and lashes: far 99/99, full **0/155**;
       - every visible full-model person wears 0 tinted materials.
     - `tint.mjs`: on the platform and in both cars, `man_hoodie`'s full model has hair #3a281c (far #dab58b), `eye_brown` (far `eye_blue`); `ya_tattoo_tank`'s full hair is #17120e (far #9e5230).
     - The same in the control (`:8613`) and in review 80's tree (`:8610`).
     - Stills: `people_view.html?forcelod=0&tint=0&lodfirst=1` (the game's order) against without `lodfirst`: `shots/sheet_face.png`, `sheet_face34.png` and `sheet_body.png` (bottom or right row = game).
   - **Cause:** the material passes run once in the `AnimCrowd` constructor (people.js 242-251) over `c.node` and `c.lodNode`. The game builds the platform crowd and the train saloons from `people_lod.glb` alone (`c.node` null), then `attachFull()` (385) fits the full model and never runs those passes.
   - **Fix:** move lines 242-251 into a `_dressMaterials(c, root)` called from the constructor and from `attachFull()` for each newly attached node. Fit the scalp after the tint, or keep tinting `scalp_` as in the control with the `dim` applied to the tint colour. Add a unit or browser test: after `attachFull`, every char with a `GARMENT_TINT` has `tintOf` materials on `c.node`.
   - **Reproduce:** `test_sim.html?pr=1&aa=0&mode=explore&q=high&line=inner&station=st-enoch`; render; wait for `chars.every(c=>c.node)`; then `__sim.sim.crowd.chars.find(c=>c.id==='man_hoodie').node.traverse(o=>o.material&&/hair/.test(o.material.name)&&console.log(o.material.name,o.material.color.getHexString()))`.
2. **Buchanan Street outer: kept boarders still stranded over the track (3 of 6 runs).**
   - **Evidence:**
     - `bs_new_2`: `adult_casual5` from frame 1309 at x -0.807, z 13.695, 10.6 m, `stand` with `bayOut`, until the end;
     - `bs_new_4`: `woman_elder` at x -0.801, z 14.741, 10.5 m;
     - `bs_new_5`: `man_trews` at x -0.842, z -13.428, 14.6 m;
     - floor slabs x [-4.445, -1.245] and [1.245, 4.605];
     - `strand3.mjs` run 3: `teen_ginger` released at frame 1181 at (0.13, -4.76). `_slab` target (-1.6, -3.91) with `slabP` (0, -3.91). She stands at x -0.85 from frame 1266 and is retried every 31 frames to the same target.
   - **Cause:** `setBays` receives the car **aisle** strips (index.js 290, `x0: cx-0.62, x1: cx+0.62`, whole car length) as well as the doorways. For anyone mid-car the nearest "bay" is the aisle. Its centre x is the car centre, equidistant from both slabs, and `_slabOf`'s strict `<` keeps `F[0]`, the walled island face.
   - **Fix:** in `_slabOf` use only the doorway bays (those that touch a slab edge, or tag aisles `name:'aisle'`), and take the slab that doorway touches.
   - **Reproduce:** `test_sim.html?pr=1&aa=0&mode=explore&q=high&line=outer&station=buchanan-street`, full model, 1/30 s for 130 s. List people outside every `crowd.floor` rect with `!onArrive && !stair` after frame 1500. About half of runs.
3. **The walk-off retry loops for ever when it is held up.**
   - **Evidence:**
     - Bridge Street `br_new_3`: `teen_cutoffs` at (0.862, -3.948), 8.4 m, 0.38 m off the slab. From frame 1364 to 3899 she cycles walk -> walk-paused -> stand every 79 frames (100 mode changes), with no movement.
     - `strand3.mjs` Buchanan Street run 3: `adult_leggings_knit` at (1.12, -16.60), 0.12 m off the edge, 20.8 m, the same cycle.
     - Each cycle restarts the walk clip, so it reads as a twitch in place.
   - **Cause:** someone standing at the platform edge in front blocks every "nearer" step. The 1 s retry re-enters `walk` regardless.
   - **Fix:** after two failed retries, ask the blocker to step back (`standBack`), pick another target along the slab edge, or slide them on to the slab while out of view.
   - **Reproduce:** `test_sim.html?pr=1&aa=0&mode=explore&q=high&line=outer&station=bridge-street`, frames 1360-3900, trace `mode`, `paused`, x, z of the `bayOut` person.
4. **Hard brakes are back to review-80 level.**
   - **Evidence:** 5.59 against 3.47 a run (34 runs each, p < 0.001); within 8 m 1.85 against 1.29; one-frame stops 10 against 6. Worst near the camera: `woman_mini` alighting, 1.08 -> 0.15 m/s at **1.75 m** (`ib_new_3`, Ibrox outer, frame 1117).
   - **Cause:** reverting the pass cap (claim 2) removed what review 81 credited for the halving. Walkers passing someone now run at full pace into the 0.36 m check.
   - **Fix:** keep the revert for same-direction followers, but cap against a crosser or stander only: review 81's suggestion. Re-measure brakes and gR halts together.
   - **Reproduce:** `test_sim.html?pr=1&aa=0&mode=explore&q=high&line=outer&station=ibrox`, full model; trace `woman_mini`'s speed over frames 1105-1135.
5. **The platform at 12-18 m is still on the far model, and the arriving car now is too at 8-10 m.**
   - **Evidence:**
     - platform far-model frames at 12-18 m per run (station mean): 642 against 687, and 468 in review 80's tree;
     - riders on the far model at 8-10 m: 2841 against 0 (34 runs);
     - nearest far rider 8.0 m (St Enoch `se_new_*`).
   - **Fix:** raise `maxHi` while a train is in, or reserve a platform share, as review 81 asked. Moving the guarantee does not add budget.
   - **Reproduce:** `node farprobe.mjs http://127.0.0.1:8611 "mode=explore&q=high&line=inner&station=st-enoch" 18 32`.
6. **Door-queue halts are still above review 80, worst at Buchanan Street.**
   - **Evidence:**
     - gR halts 16.0 a run against 11.8 in review 80's tree (p = 0.011); Buchanan Street 21.7 against 6.75;
     - near-camera stutterers: `bs_new_1` `61:teen_girl` (frame 1086, 3.22 m) and `bs_new_2` `41:ya_smile_dress` (1087, 3.23 m), 3 halts in 8 s each;
     - Govan `gv_new_2` `11:woman_dress` (1115, **2.03 m**).
   - **Reproduce:** `python3 -I ss.py e/bs_new_1.json`.
7. **Long stalls near the camera** (both builds):
   - `man_hoodie`, a boarder, paused 10.1 s at 1.90 m (`ib_new_6`, frame 1109, `gP`);
   - `sum_shorts_asian_m` 6.5 s at 1.84 m (`ib_new_6`, frame 1046);
   - `adult_tie_suit` 6.5 s at 2.2 m (`se_new_5`, frame 1240);
   - `ya_tee_jeans` 6.2 s at 1.91 m (Kelvinbridge `kb_new_2`, frame 1203).
8. **`sum_crop_bike`: a skin-coloured speck at the crown parting** in every path (`shots/sheet_face.png`, column 5), plain at 0.55 m and readable at 1 m.
   - **Cause:** the scalp cap leaves that spot uncovered.
   - **Fix:** a `sparse`/`brow` option like `teen_girl`'s.
   - **Reproduce:** `people_view.html?forcelod=0&tint=0`, `__spawn('sum_crop_bike','stand',0.3,Math.PI)`, camera at head height 0.55 m.
9. **Deterministic end-of-walk hitches at 1.75-1.81 m** at the start of every run (both builds):
   - St Enoch `6:sum_loose_shorts_w`, frame 151 (0.87 -> 0.06 m/s);
   - Kinning Park `9:adult_piper`, frames 105-106 (1.12 -> 0.17 -> 0.82).
10. **Carried, not re-measured:** far-face bake, crouch tail, seated cloth and bags, pick-up counter-swing, `adult_heel_boots` seated hover.

## 5. What could not be observed

- Motion is judged from root traces, not from watching.
- Defect 1's garment consequences (`teen_tube`'s mini, the boots' white wedges, `girl_ginger`'s jeans) are inferred from the material state. Only hair, eyes, brows and skin were rendered.
- Whether the first station is the only one affected: by the code (index.js 110 builds a new station crowd with `this.peopleGltf` once it has arrived), later stations' platforms are tinted. The trains' saloons built at start are not. I did not drive a station change.
- `alphaToCoverage` only matters with multisampling on. The probes run `aa=0`, so the shard effect was not rendered here.
- The rootOff of boarders who fall short was not re-measured.

## 6. What was sampled

- **`rec2.mjs`** paired battery, 50 runs per build (stations above), 130 s at 1/30 s.
- **`strand3.mjs`:** Buchanan Street outer HEAD x4.
- **`tint.mjs`:** St Enoch inner, HEAD and control.
- **`tint2.mjs`:** St Enoch inner, HEAD and review 80's tree.
- **`face2.mjs`:** `man_hoodie`, `man_student`, `ya_smile_halter`, `ya_tattoo_tank` and `sum_crop_bike` at 0.55 m front, 3/4 and 2.6 m:
  - HEAD in the default and the game (`lodfirst=1`) order;
  - the control in the default order;
  - the HEAD far model for the three retinted people.
- Review 81's 26 traces of review 80's tree, for the review-80 baselines.
