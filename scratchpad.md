# scratchpad

Out-of-scope observations spotted while working on something else. A separate,
human-invoked review triages these — don't fix them inline.

- [ ] 2026-11-11 — `kings-cross-src/web/src/train.ts:flankTop` (AT300 lamp cluster flank stop, about lines 1662–1686) is dead code for every
  shipped kind (lner5, lner9, hull5, lumo5). The window stays at least 0.113 m inside the stop. Five mutants there survive the round-6
  trainweb run as equivalent; a scratch probe showed identical vertices to 1e-7 m. A control showed the stop first bites at FLANK_FRACTION 0.88
  (the code uses 0.8). Either drop the stop and its mutants, or add a kind or test case where it bites. Inference: it dates from round 5's window
  change (bc930eb1).

- [ ] 2026-10-31 — `plan-to-build/index.html:film3D` (the tour's `wk` keys): polish the independent review left as it is. (1) Z+35.3 to 36.9: between
  BATH and BED 1 the head faces the corridor's blank north wall 0.5 m away for about 1.6 s (no room is in view); a heading of about 150 on the
  35.8 key looks down the corridor but needs a slower pan (it would be 67 deg/s over one second). (2) Z+38.9 to 41.0: the pan crosses the
  corridor's west end wall and its dark window. (3) The study hold (keys 12.3 and 13.3) drifts 4.7 deg past its heading and whips back, peak
  yaw 55 deg/s at Z+14.1; a monotone (Fritsch-Carlson) spline for `walkAt3` alone would make it a real hold and remove every overshoot, but it
  re-times the whole walk, so every frame and clearance needs another look. (4) The last key (2250, 3250) is 45 mm from the corner of the
  sideboard top (0.83 m, below the eye: nothing clips and none of it is in view).

- [ ] 2026-10-31 — `plan-to-build/index.html:mat3` (`glassD`): the walk's windows look out on the dark drawing sheet, so every window is a
  grey rectangle. A sky and horizon gradient behind the glass during the walk would lift every room shot. It needs a scene.background (or a
  large backdrop) that only shows once `T3.walk` starts, and a look at where the ground plane ends so no edge shows from the corridor windows.

- [x] 2026-07-30 — `wifi-cartographer/index.html` is the one document in the repo with no
  `<script defer src="/almanac-back.js"></script>` (126 of 127 carry it, checked by grep over
  `*/index.html`). Catalog links open in the same tab, so a reader who opens it has no way
  back to `/` short of the browser's back button. Spotted while wiring `arran-deep-time`;
  it is a one-line add before `</body>`, but check first whether anything of its own sits
  under the pill's top-left box (roughly x 10..112, y 10..39) — that was
  ALM-BUG-KILN-00039's whole failure mode.
  **Done 2026-07-31** — include added, its duplicate breadcrumb back link removed.

- [ ] 2026-07-31 — `wifi-cartographer` scrolls sideways by **655px** in any window at or
  below 840px wide (measured at 768x1024: `scrollWidth` 1423 vs `innerWidth` 768). Root
  cause is one dropped guard: the base rule is
  `.grid.two{grid-template-columns:repeat(2,minmax(0,1fr))}` but the `@media (max-width:840px)`
  override is `.hero,.grid.two,.cards{grid-template-columns:1fr}` (`wifi-cartographer/styles.css`),
  and bare `1fr` means `minmax(auto,1fr)` — so the track takes its *min-content* floor from
  the long unbreakable CSV sample in the `<pre><code>` (measured `CODE` at 1320px inside a
  481px `PRE`) and blows the column out to 1392px. The desktop layout hides it because
  `pre{overflow:auto}` scrolls internally there. Fix is `minmax(0,1fr)` in the media query
  too. Confirmed pre-existing: identical 655px on unmodified `origin/main`, so it is not
  from the back-button change. Worth a browser check of the other `@media` grid overrides
  in this repo for the same dropped-`minmax(0,…)` pattern.
  **Done 2026-07-31** — fixed, and guarded by `wifi-cartographer/browser.test.mjs` at six
  widths. Two corrections to the note above: phones were the *worst* case, not the mildest
  (1020px at 390px wide, vs 670px at 768px) — the "measure" must be
  `documentElement.scrollWidth - documentElement.clientWidth`, because under Chrome's mobile
  emulation `innerWidth` reports the scaled visual viewport and hides the overflow entirely.
  And the grep for the dropped-`minmax(0,…)` pattern is worthless as a signal: 165 sites
  across the repo match it and almost all are harmless, because a bare `1fr` only bites when
  some descendant has a large min-content floor. Measure, don't pattern-match.

- [x] 2026-07-31 — **30 of 129 documents scroll sideways at 390px** (measured headless at
  390x844 with `documentElement.scrollWidth - clientWidth`; at 768x1024 it is 10 of 129, so
  this is mostly a phone-only class of defect). Worst offenders: `mddosem` 517px,
  `mddskimg` 427px, `mdtoken` 348px, `rust-field-guide` 336px, `stop-the-bus` 335px,
  `mdkloc` 268px, `mdmdview` 188px, `spectrum-analyzer` 186px, `rci-fleet` 181px,
  `mdrll` 162px; then a tail of 20 more between 15px and 133px (`readex`, `benchmarks`,
  `estimation-whist`, `picoem`, `lighthouse`, `netmeeting`, `win2k`, `ecml-timeline`,
  `hydro`, `godel`, `ropus`, `mdminecraft`, `mdtpw`, `vamos-spanish`, `instruments`,
  `great-dying`, `chicxulub`, `br1955`, `ic-engine`, `news`). These are *not* one root
  cause — the culprits measured include nav bars (`NAV.mast-nav`, `DIV.nav-links`),
  a non-collapsing 2-column grid (`mdkloc`), inline spans and SVG groups — so each needs
  its own diagnosis, not a blanket edit. Found while fixing `wifi-cartographer`; the
  headless sweep that produced these numbers is reusable and worth landing as a repo
  script if this gets picked up.
  **Done 2026-07-31** — all 31 fixed (the 30 above plus `transistor-packages`, which only
  showed at 768px). Every one diagnosed individually by bisection, never by pattern-match.
  The sweep landed as `tests/responsive.test.mjs`, wired into `npm test`: 129 documents at
  390x844 and 768x1024, ~2m40s. The nine self-bootstrapping "bundler" pages could not have
  their CSS edited, so each got a readable `<slug>/mobile.css` linked into the template head.
  One correction to the note above: the sweep at 768 is not just "10 of 129 of the same
  thing" — several fixes needed their breakpoint raised from ~700-760px to 900px before
  768 was clean, so the tablet cases are the same layouts, not a separate set.

- [x] 2026-07-31 — **16 documents put content under the fixed "← Almanac" pill** at 390px,
  and in 7 of them the covered element is a link, so it is untappable and the tap navigates
  to the catalog instead (the ALM-BUG-KILN-00039 failure mode). Measured against the pill's
  real box, `[0,0,109,41]`: `mddosem`, `rci-fleet`, `benchmarks`, `picoem`, `win2k`,
  `ic-engine`, `transistor-packages`, `mdmdview`, `readex` have an interactive element under
  it; `mddskimg`, `mdkloc`, `ropus`, `mdminecraft`, `news`, `rust-field-guide`, `netmeeting`
  have obscured text. It is nearly always the masthead wordmark, which naturally sits
  top-left exactly where the pill is. This is **pre-existing and unchanged** by the overflow
  work — measured identical before and after, bar `rust-field-guide` improving 2→1 and
  `ropus` gaining one non-interactive span. The established fix is the one in
  `instruments/piano.css`: a left inset on the masthead that clears the pill.
  **Done 2026-07-31 — and it was 49 documents, not 16.** The count above came from a
  hand-rolled probe that skipped any element wider than 300px, which is exactly the shape
  of a masthead link; a proper assertion in `tests/responsive.test.mjs` found 33 more.
  Fixed two ways: 11 documents were shipping their *own* back link to the almanac, which
  both duplicated the shared pill and sat under it, so those are gone (CLAUDE.md: "same
  tab, one back button"); the rest are the document's own title or controls and take a
  112px inset. `onu` showed why the inset is not universal — 112px of header padding
  pushed its own 360px browser test 31px over, and its logo turned out to be a link to
  the almanac, so unwrapping it cost no layout at all. Now guarded at 390 and 768 on
  every document.

- [ ] 2026-07-30 — `lessons_learnt.md` is over its 20-entry cap and the SessionStart hook
  now truncates it, so the oldest entries no longer reach any agent. Worth a
  `prune-lessons-learnt` pass.

- [ ] 2026-07-25 — `npm test` is RED on `origin/main`, and has nothing to do with the
  branch that found it. `tidecall/validate-static.test.js:136` fails its
  "a modal moves focus to its first VISIBLE control" assertion with
  `openModal function should be found`. That test is the regression guard for
  `bugs/ALM-BUG-KILN-00028.md`, which the ledger records as **Fixed** (2026-07-21,
  branch `claude/bugs-queue-2q-drain-0sv3oa`) and **awaiting independent
  verification** — so either the fix regressed, or it restructured `openModal` in a
  way the guard no longer recognises. Either way the ledger's state is currently
  wrong, and because the `test` script is a single `&&` chain this failure aborts the
  run, so every suite after `tidecall` is going unexercised. Confirmed pre-existing:
  `tidecall/validate-static.test.js` and `tidecall/index.html` are byte-identical
  between `origin/main` and the branch. Needs the bug-tracking two-eyes route, not an
  inline fix.

- [x] 2026-06-20 — `app.js:146` (also `:135-136` grid, `:169` focus) builds the
  listing meta line as `` `${essay.readingMin}m · ${(essay.words/1000).toFixed(1)}k` ``
  with no guard for entries that omit `readingMin`/`words`. Every stat-less card —
  the playable apps/games `night-cab`, `the-second-world-war`, `world-population`,
  `worldviewer`, `emu-cab`, `quarto`, and now `pylos` — therefore renders literal
  `undefinedm · NaNk` in the listing (visible on the live site). Fix: only emit the
  size span when both fields are present (or fall back to `—`). Pre-existing;
  unrelated to the Quarto import. (Already fixed: `app.js:26-30` now defines
  `hasNumber` and guards each field — `readingText`/`wordsText` return `""` when the
  value isn't finite and the parts are `.filter(Boolean)`-ed, so a stat-less card
  emits no meta text instead of `undefinedm · NaNk`. Verified on origin/main.)
- [x] 2026-07-02 — Sibling PWA service workers do **origin-wide** cache cleanup:
  `salient/sw.js:21` deletes every cache key `!== 'salient-v2'` on `activate`, and
  focus/pylos/quarto do the same with their own names. Since all slugs share the
  `0x4d44.github.io` origin (Cache Storage is per-origin), each app's SW **wipes the
  others' offline caches** whenever it updates/activates — so updating one app
  silently breaks the others' offline mode until each is revisited. Self-healing but
  real. Fix: scope each `activate` cleanup to its own prefix (delete only
  `keys.filter(k => k.startsWith('<app>-') && k !== VERSION)`), as `med-cruise/sw.js`
  now does. A one-line sweep across the sibling SWs. Found via the med-cruise
  offline review (Codex external pass). (Done 2026-07-11: added a per-app `PREFIX`
  const and scoped the `activate` filter to `startsWith(PREFIX)` in all nine still-buggy
  siblings — salient, focus, pylos, quarto, quixo, morning-run, midi-observatory,
  japanese-wordle, japanese-travel-rpg; the note's original four had grown to nine as
  more apps shipped the same pattern. med-cruise/humanity-retention/shipshape were
  already scoped. SW-logic change needs no cache-version bump; suite green.)
- [x] 2026-07-10 — `cruise-line/engine.mjs:1161` validates the main numeric
  save fields but not ship feature IDs, order/rival structure, liveries, or the
  campaign status. A corrupted same-version localStorage payload can therefore
  pass restoration and later crash rendering (for example at
  `cruise-line/app.mjs:418`, which dereferences each feature ID). Normal saves
  are valid and version-gated; harden the boundary with malformed-save tests in
  a separate persistence pass. (Promoted 2026-07-11: ALM-REQ-KILN-00001, Draft —
  gap re-confirmed on origin/main; validateState still stops at prices + forecast.)
- [x] 2026-07-10 — Decet: decide whether to formalize a multi-rotation "long-day"
  super-unit for sleep (a 2.78-h Standard day decouples sleep from one rotation) or
  leave it to culture. Design-study question, non-blocking. (`emdtime/source/`)
  (Resolved 2026-07-11: already a standing HLD §10 open question — "formalize a long-day
  super-unit for sleep, or leave it to culture?" — the durable home for a parked, non-
  blocking design fork. Nothing to build.)
- [x] 2026-07-10 — Decet: epoch is currently 2000-01-01T00:00:00 UTC (clean & simple).
  A "true" standard would anchor to an equinox for sky-recoverability (HLD §7), which
  would add leap-second/TAI handling. Out of scope for the design study.
  (`emdtime/source/wrk_docs/2026.07.10 - HLD - Decet base-10 time system.md`)
  (Resolved 2026-07-11: folded into HLD §10 open-questions as the "Epoch anchoring" bullet.)
- [x] 2026-07-10 — Decet: leap seconds are ignored in `convert.ts` (continuous atomic
  model). Fine for a decimal reckoning; a production civil converter would apply the
  leap table at the UTC display boundary only.
  (`emdtime/source/src/core/convert.ts`)
  (Resolved 2026-07-11: folded into HLD §10 open-questions as the "Leap seconds" bullet.)
- [x] 2026-07-10 — Decet: `npm audit` reports dev-only advisories in the vite/esbuild
  toolchain. Dev dependencies only (not shipped); revisit if the app is ever deployed
  as a service. (`emdtime/source/package.json`)
  (Resolved 2026-07-11: folded into HLD §10 open-questions as the "Tooling / ops" bullet.)
- [x] 2026-07-11 — Tidecall: overlapped hand cards expose a ~40–42px tap strip at 7–8
  cards (`width + margin-left`), just under the 44px guideline, and there is no touch
  affordance — `:hover`/`:focus-visible` lift never fires on a phone, so the player
  taps a sliver with no disambiguation. Not a regression (the strip is unchanged), but a
  real touch-UX gap. Options: tap-to-raise-then-play, or wrap to two rows at n≥7.
  (Done 2026-07-11: implemented tap-to-raise-then-play. On coarse/no-hover pointers
  (`matchMedia('(hover: none)')`) the first tap on a playable card raises + rings it and a
  second tap plays it; tapping another card moves the raise; it clears when the turn leaves
  seat 0. Mouse/keyboard keep instant play — their hover/focus lift is the preview and an
  Enter/Space native click still plays at once. `ui.raisedCard` + a `.raised` class toggled
  in renderHand's reconcile loop (no flicker); `.raised` lift scoped to `@media (hover:none)`;
  `sw.js` bumped `tidecall-v2`→`v3`; static test guards the affordance.)
- [ ] 2026-07-11 — DARMOK: the whole SPA renders inside one `aria-live="polite"`
  container (`darmok/index.html:16`), and `render()` replaces `#app` wholesale on nav /
  answers, so a screen reader re-announces the entire rebuilt view each time; the
  `#cascade` boot ticker (rewritten every 900ms, inside the live region) would also
  chatter. Verbose but not broken. Fix: scope a live region to the status/feedback
  node only and drop it from `#app`.
- [ ] 2026-07-11 — DARMOK: on mobile several controls sit under the 44px touch
  guideline — nav-rail buttons ~38px tall (`.rail-btn` in the `max-width:760px` block,
  `darmok/lcars.css:966`) and the vocab audio ▶ buttons 30×30 (`.say.small`). Tappable
  but tight; review deemed non-blocking. Bump min-height / hit-area if polishing.
- [x] 2026-07-13 — The repo's `npm run build` / `npm test` gate is RED on
  origin/main (independent of any new doc). `humanity-retention/tests/validate-static.mjs:29-32`
  walks every `href`/`src` in the doc's `index.html` and asserts each resolves
  under the doc dir, but its skip-regex only excludes `//`, `http(s)://` and
  `data:` — not ROOT-absolute paths. The shared back-button include
  `/almanac-back.js` (added repo-wide after this test was written) therefore
  resolves to `humanity-retention/almanac-back.js`, which doesn't exist, and the
  build chain dies there — before shipshape / span-of-control run, which copied
  the same loop and likely share the bug. Fix: in that ref loop, also skip refs
  starting with a single `/` (root-absolute), across every validate-static that
  uses the pattern. Found while adding `northern-line-1987`; pre-existing and
  unrelated to it. (Promoted + fixed 2026-07-13: **ALM-BUG-KILN-00025**, state
  Fixed. It was worse than this note assumed — **four** validators carried the
  defect, not one: `tidecall/validate-static.test.js:42` has the same bug in a
  different shape, and the `&&` chain was hiding it behind humanity-retention.
  All four now *resolve* root-absolute refs against the repo root rather than
  skipping them, so the check keeps its teeth; `npm test` is green. Awaiting
  independent two-eyes closure.)

- [ ] 2026-10-29 — `tests/responsive.test.mjs:96` stops Chrome with `process.kill(-chrome.pid, "SIGKILL")`. On Windows that
  throws ESRCH (swallowed by the `catch`) and leaves the child running (checked with a detached `ping`: still alive
  right after the call, dead after `taskkill /PID <pid> /T /F`). So a Windows run never actually stops its headless
  Chrome, and the `rm` of the `responsive-*` profile that follows is likely to fail silently too (five such dirs sit in
  `H:\temp` now; the cause is inference). Fix: on `win32` use `spawnSync("taskkill", ["/PID", String(chrome.pid), "/T",
  "/F"])` and retry the `rm`. Found while adding `plan-to-build`; unrelated to it. Also inference, not checked: this is
  what the box coordinators have been calling orphaned `responsive-*` Chrome trees.

- [ ] 2026-10-29 — `tests/responsive.test.mjs:42` lists Chrome paths for macOS and Linux only, plus `CHROME_PATH`. On Windows
  with `CHROME_PATH` unset the test reaches line 68, prints "no Chrome found; skipping" and exits 0, so `npm test` and
  `npm run test:responsive` run nothing and look green. Seen while running it for `plan-to-build`. Fix: add the Windows
  install paths (`C:\Program Files\Google\Chrome\Application\chrome.exe`) to the list, and consider failing rather than
  skipping when no browser is found.

- [ ] 2026-10-29 — `plan-to-build/index.html`: its regression checks exist only as scripts in a session scratchpad, which is
  deleted with the session: the plan draw order (rugs and chairs under furniture, 20 checks), the paint stage (32 checks, each
  room's faces change, nothing outside the building does, and a window's outer reveal stays as built), coplanar faces among
  construction solids and between frames and reveals (8 checks, the flicker), jamb shimmer under a creeping camera (6 cases),
  player (32), review fixes (64), export (69) and catalogue (14). They need only node and Chrome (no new dependency). The
  review's 120 ms first-draw check is load-sensitive: it failed twice on a box at 100 % CPU with idle-priority Chrome and
  passed once at 75 to 100 %. A repo home would be
  `tests/plan-to-build.test.mjs` next to `tests/responsive.test.mjs`; that is new test surface, so it needs a go before it is
  built. Until then the page has no automated guard against the flicker or the rug order coming back.

- [ ] 2026-10-29 — `plan-to-build/index.html`: a first-person tour through the front door as the film's last stage (Arthur asked
  whether it is possible; the answer and the design are in `wrk_journals/2026.10.29 - JRN - Plan to Build flicker, rug and
  paint.md`, "The tour"). Nothing is built. It needs Arthur's go on the design first: ceilings, interior lights, a
  first-person camera mode, a smaller near plane, the entry door D01 opening, a hand-authored path, and the end title moved
  after it. Painted interior walls (done) were its prerequisite.

- [ ] 2026-10-31 — `skyblitz/src/flight/guide.js:blend` (avoid margin): a sphere hazard at sunrise s 1450 still makes the idle
  guided Sprite and Bulldog tumble at about 14 s (seed independent). Margin 14 -> 6 fixed the Falcon only; a 1.2 s hysteresis,
  a world-horizontal dodge and a remembered side were tried and reverted. Replace the binary avoid with a continuous push scaled
  by miss distance. Repro: `CRAFT=sprite COURSES=sunrise SEEDS=1,7,3` with `.scratch/fl/idlediag.mjs` (not committed).
- [ ] 2026-10-31 — `skyblitz/tests/core.test.mjs` (V-8 live media change, R2-V-01 demo race): fixed delays, failed once or twice per
  full run under load and passed alone. Replace the delays with polling.
- [ ] 2026-10-31 — Core dropped these round-2 items: R2-V-16 (preset-change freeze, warm path cut Redrock High to Low from 2294 to
  301 ms in a probe but was untested), the Neon shadow depth `uv` variant warm-up, program reuse across races (R2-E-04), the FXAA
  Med log (R2-E-01 nit), and `debug.js` treating `?debug=0` / `?quality=` as the debug gate (R2-E-13).
- [ ] 2026-10-31 — `skyblitz/tests/sim.test.mjs` neon lap-band `todo`: Normal fastest lap 54.5 s against the 55 s floor depends on
  whether a bot takes the shortcut; trim the neon shortcut saving or loosen by one reviewed number.
- [ ] 2026-10-31 — Frost GO frame: white pixels 2.65 % and bright 22.4 % pass, but craft-to-deck contrast is 1.4, not the 3:1 I asked
  for (`skyblitz/src/world/platform.js` deckIbl). Needs a look by eye on the next visual pass.

- [ ] 2026-10-31 — `skyblitz/tests/sim.test.mjs:121` lap-time band (Normal, seed 7, 3 laps) is a `todo`: sunrise's fastest lap is 52.6 s (< 55; it is the autopilot
  player's shortcut lap, every AI lap is 61.5 s or more) and redrock's median is 85.7 s (> 85; the AI pack). Same numbers on the round-2 tree. Trim the sunrise shortcut
  saving ~3 s and speed the redrock AI ~1 %, retuning the keyboard gate (`balance.js`, `keybot-node.mjs`) together, or move one band number after review.
- [ ] 2026-10-31 — `skyblitz/src/flight/guide.js:hazardPush` fixed the Sunrise sphere tumble, but hands-off still tumbles on Redrock Wasp/Comet/Sprite in the column
  slalom (s 1584 to 1864), Redrock s 2396 and Frost Comet s 3440 (4 of 24 craft/course runs); the old guide failed 9 of 24. The `track` key bot tumbles on 16 of 18
  Sunrise first laps with either guide.
- [ ] 2026-10-31 — Keyboard gate: Normal `assist` mean place is 4.0 over 16 races (limit 3.5); Hard `aiSpeed` was raised 0.79 -> 0.87 so Hard tap/hands stay inside the gate
  after the guide stopped tumbling. The gate wants assist <= 3.5 and hands >= 4.5 together, a one-place window narrower than the 16-race noise: re-define it, or add races.
- [ ] 2026-11-08 — `kings-cross-src/web/index.html:5` (the CSP meta): `connect-src` lists `ws://[::1]:*`, which Chrome rejects ("contains an invalid source", logged on every load, seen in tools/perf.mjs consoleErrors). Probably a CSP host-source cannot be an IPv6 literal, so the entry does nothing (guess: check before dropping it; the 127.0.0.1 and localhost entries already cover the loopback relay). web/tests/csp.test.ts pins the policy, so change both together.
- [ ] 2026-11-08 — `kings-cross-src/core/city.ts:runSurface`: a bridge or railway-crossing street is one straight line between the ground at its two ends. Where the ground between them stands above that line the deck is under the ground (the worst asphalt in the page's own mesh is 3.3 m under it; 1.5% of the asphalt by area is under it at all). Clamping the deck to `ground + layer` at each cross-section would cure it; check the bridges the real data tags first.
- [ ] 2026-11-08 — `kings-cross-src/web/src/main.ts` (cityLoaded): terrain, seats and the draped city cost about +200 ms of main-thread CPU on an M5 Max (tools/perf.mjs: core/city.ts 139 -> 277 ms self, core/terrain.ts ~125 ms, run to run noise included). A slow phone pays several times that. Bake `seatY` per building and the drape into kx-city.json at build time, or run `buildCity` and `buildTerrainMesh` in a Worker.
- 2026-12-11 model-zoo: Gemini repeat stories have no meaning (cosine) score in "Same question, twice": the deltic OpenAI proxy was down when they landed. Run `stochastic.py embed` then `chance_site.py` in model-zoo/tools.
