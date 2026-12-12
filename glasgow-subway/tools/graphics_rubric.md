# Graphics quality rubric — Glasgow Subway

Score each **element** 0–10 from the fixed shot set (`tools/shots.cjs`, 1280×720,
software-rendered, HUD hidden). Judge what is on screen, not intent.

## Elements and the shots that show them

| # | Element | Shots |
|---|---------|-------|
| E1 | Station hall architecture & materials (walls, tiles, floor, ceiling, platform edge) | 01–04 |
| E2 | Station lighting (baked light, fixtures, contrast, no blowout/banding) | 01–04, 06, 08 |
| E3 | Signage & boards (roundels, name friezes, departure boards, posters) | 01–04 |
| E4 | People (figures, clothing, pose, grounding/shadows) | 01–04, 06 |
| E5 | Train exterior | 02, 03, 10 |
| E6 | Train saloon interior (seats, poles, panels, windows, lighting) | 05, 06 |
| E7 | Tunnel (lining, lighting, depth, track) | 05, 07 |
| E8 | Driver's cab (desk, controls, display, frame) | 07, 08 |
| E9 | Street / surface | 09 |

## Criteria inside each element (equal weight, then rounded)

1. **Form** — geometry reads as the real thing; silhouettes, proportions, bevels.
2. **Materials** — believable albedo, roughness, texture density, no stretching.
3. **Lighting** — plausible light sources, contact shading, no clipping to flat white, no banding.
4. **Coherence** — elements sit in one world: scale, colour temperature, grounding.
5. **Artefacts** — absence of z-fighting, seams, aliasing crawl, floating objects, holes, placeholder art.

## Anchors

- **10** — indistinguishable from a polished commercial release of the same scope.
- **9** — would pass in a shipped indie game; a trained eye finds only nitpicks.
- **7** — clearly competent; a few visible shortcuts.
- **5** — reads correctly but obviously programmer art in places.
- **3** — placeholder or broken in ways a casual player notices.
- **0** — missing or wrong.

## Not to be marked down

The haggis, the attractive figures' gentle smiles, and woman_midi's slight
resting smile are deliberate.

## Process

1. `node tools/shots.cjs <outdir>` (preview server on :8631).
2. Two or more independent reviewers score every element with one-line reasons
   and the single most damaging defect.
3. The element score is the **lowest** reviewer score (adversarial).
4. Fix the lowest elements first; re-shoot, re-review. Target: every element > 9.
5. Reviewers score **blind**: they read lines 1-49 of this file (everything above the
   score log), never the log itself. From r9 to r28 they read the log, and every round
   came back exactly 6/5/7/6/5/6/5/5/4; the same r81 shots scored blind came back
   6/6/7/6/6/7/6/6/5 (row r28b).

## Score log (element score = lowest reviewer)

| Round | E1 | E2 | E3 | E4 | E5 | E6 | E7 | E8 | E9 |
|---|---|---|---|---|---|---|---|---|---|
| r0 baseline (2026-12-07) | 6 | 5 | 6 | 6 | 6 | 6 | 5 | 4 | 2 |
| r1 (2026-12-07): street dressing, contact blobs, glass reflections, bogies, rebake | 6 | 5 | 6 | 5 | 5 | 6 | 4 | 4 | 2 |
| r2 (2026-12-07): isotropic tunnel lining, cab light, sandstone facades + paving, Hillhead foyer cleared | 6 | 5 | 6 | 5 | 5 | 6 | 5 | 4 | 3 |
| r3 (2026-12-07): LED boards, painted murals, sky dome + rooflines + furniture, cab lining/gauges, livery gloss, lightmap desat | 6 | 5 | 6 | 6 | 4 | 6 | 4 | 4 | 3 |
| r4 (2026-12-08): stair railings + canopy, fBm sky, hall contact shading, neutral tunnel + rail sheen, cab blind removed, shot 10 fixed | 6 | 5 | 6 | 6 | 4 | 6 | 4 | 4 | 3 |
| r5 (2026-12-08): cab recolour + slimmer pillars + glow lights, livery panel seams and grime, finer paving | 6 | 5 | 6 | 6 | 5 | 6 | 4 | 4 | 4 |
| r6 (2026-12-08): street pedestrians, arched cab windscreen (no X), headlights, thinner saloon glass tint, shot 10 reframed | 6 | 5 | 6 | 6 | 5 | 6 | 5 | 4 | 4 |
| r7 (2026-12-08): cab controllers + CCTV + grey shell, street kerbs + ground UV fix, backless seats | 6 | 5 | 6 | 6 | 5 | 6 | 5 | 5 | 4 |
| r8 (2026-12-08): road through forecourt + kerbs, facade normal relief, cab lining panels, galvanised fence repaint, track pit lift | 6 | 5 | 6 | 6 | 5 | 6 | 5 | 5 | 4 |
| r9 (2026-12-08): rounds 9-11 - blended fence mesh, facade parallax occlusion, slimmer cab mullions | 6 | 5 | 6 | 5 | 5 | 6 | 5 | 5 | 4 |
| r10 (2026-12-08): round 12 - plaza near-plane triangle fixed, clear saloon glass, wider street crowd, toned saloon ceiling | 6 | 5 | 7 | 6 | 5 | 6 | 5 | 5 | 4 |
| r11 (2026-12-08): round 13 - drawn stencil bolts, moquette 2.5x, soft-knee ceiling halos, tiled stair head | 6 | 5 | 7 | 6 | 5 | 6 | 5 | 5 | 4 |
| r12 (2026-12-08): round 14 - 0.3 m paving flags, darker contact shadows, cab desk grain + knee panel | 6 | 5 | 7 | 6 | 5 | 6 | 5 | 5 | 4 |
| r13 (2026-12-08): round 16 - train body height shading, street trees, parked cars | 6 | 5 | 7 | 6 | 5 | 6 | 5 | 5 | 4 |
| r14 (2026-12-08): round 17 - neutral asphalt, double yellow lines, drain grates, frieze names snapped to whole repeats | 6 | 5 | 7 | 6 | 5 | 6 | 5 | 5 | 4 |
| r15 (2026-12-08): round 18 - stone facade trim (sills, hoods, string courses, cornices), floor light pools under hall fixtures | 6 | 5 | 7 | 6 | 5 | 6 | 5 | 5 | 4 |
| r16 (2026-12-08): round 19 - asphalt albedo, slate roofs, smoothed vault normals, softer strip pools | 6 | 5 | 6 | 6 | 5 | 6 | 5 | 5 | 4 |
| r17 (2026-12-08): round 20 - shared light between overlapping strip pools, slate roofs applied, weathered stone, grass texture | 6 | 5 | 7 | 6 | 5 | 6 | 5 | 5 | 4 |
| r18 (2026-12-08): round 21 - plaza edge bollards and planters, brighter grass, bevelled quadrant controller housings | 6 | 5 | 7 | 6 | 5 | 6 | 5 | 5 | 4 |
| r19 (2026-12-08): round 22 - framed trackside fence, strip-light halos, pools under contact shadows | 6 | 5 | 7 | 6 | 5 | 6 | 5 | 5 | 4 |
| r20 (2026-12-08): round 23 - panelled enamel vault sheets, modelled shopfronts with fascia signs on the plaza tenements | 6 | 5 | 7 | 6 | 5 | 6 | 5 | 5 | 4 |
| r21 (2026-12-08): round 24 - leaf-card street trees, light pools clipped to the floor, smaller strip halos, cab door handle | 6 | 5 | 7 | 6 | 5 | 6 | 5 | 5 | 4 |
| r22 (2026-12-08): round 25 - city roof pitches and gable apexes split off the wall material onto slate (they had the facade stretched up them) | 6 | 5 | 7 | 6 | 5 | 6 | 5 | 5 | 4 |
| r23 (2026-12-08): round 26 - carriageway let down a kerb's height in the square, forecourt and terrain cut away over it, walker steps down onto it | 6 | 5 | 7 | 6 | 5 | 6 | 5 | 5 | 4 |
| r24 (2026-12-08): round 27 - fine 4 mm tarmac with chippings and cracks, contact shade under parked cars, zebra crossing with Belisha beacons outside the entrance | 6 | 5 | 7 | 6 | 5 | 6 | 5 | 5 | 4 |
| r25 (2026-12-08): round 28 - raised stone jambs and head round every street window, painted sash frames, meeting rail and glazing bar proud of the glass | 6 | 5 | 7 | 6 | 5 | 6 | 5 | 5 | 4 |
| r26 (2026-12-08): round 29 - kerb top and face given shared normals and consistent winding, removing the sawtooth striping in 09c | 6 | 5 | 7 | 6 | 5 | 6 | 5 | 5 | 4 |
| r27 (2026-12-08): round 30 - park grass tiles given normals (they lit pure black: the 'void' beyond the plaza), contact shade at every wall foot near the entrance | 6 | 5 | 7 | 6 | 5 | 6 | 5 | 5 | 4 |
| r28 (2026-12-08): round 31 - parked cars rebuilt as bevelled side-profile extrusions with wheel arches (14, not 6), lamp columns down the kerbs every ~18 m | 6 | 5 | 7 | 6 | 5 | 6 | 5 | 5 | 4 |
| r28b (2026-12-08): the r81 shots re-scored blind (reviewers not shown this log) | 6 | 6 | 7 | 6 | 6 | 7 | 6 | 6 | 5 |
| r29 (2026-12-08): round 32 - platform benches rebuilt (slatted, cast frames, lit from the bake); scored blind | 6 | 5 | 7 | 5 | 6 | 6 | 6 | 6 | 5 |
| r30 (2026-12-08): round 33 - per-sole contact shadows, wider/darker wall-base shade, 24 parked cars packed to the near kerbs; scored blind | 6 | 6 | 7 | 5 | 6 | 6 | 5 | 6 | 4 |
| r31 (2026-12-08): round 34 - parked cars get lamps, plates, seams and mirrors; moulded saloon ceiling panels; scored blind | 6 | 6 | 7 | 6 | 6 | 6 | 6 | 6 | 5 |
| r32 (2026-12-08): round 35 - shop windows look into lit rooms (interior mapping); scored blind | 6 | 6 | 7 | 6 | 5 | 7 | 6 | 6 | 5 |
| r33 (2026-12-08): round 36 - train body panel seams, waist/cantrail lines and gloss; softer light halos; scored blind | 6 | 6 | 7 | 6 | 6 | 7 | 6 | 6 | 5 |
| r34 (2026-12-08): round 37 - street walls darken toward the ground near the entrance; scored blind | 6 | 6 | 7 | 6 | 6 | 7 | 5 | 6 | 5 |
| r35 (2026-12-08): round 38 - fainter saloon ceiling joints; scored blind | 7 | 6 | 7 | 6 | 6 | 7 | 5 | 6 | 5 |
| r36 (2026-12-08): round 39 - parked cars taper in plan and lean in over the waist; scored blind | 6 | 6 | 6 | 5 | 6 | 6 | 5 | 6 | 5 |
| r37 (2026-12-08): round 40 - street trees rebuilt as branching crowns with leaf clusters; scored blind | 6 | 6 | 7 | 6 | 6 | 7 | 6 | 6 | 5 |
| r38 (2026-12-08): round 41 - stronger floor pools under the strip lights; scored blind | 7 | 6 | 7 | 6 | 6 | 7 | 6 | 6 | 5 |
| r39 (2026-12-08): round 42 - cab side-wall fittings and a notice plate by the windscreen; scored blind | 6 | 6 | 7 | 6 | 6 | 7 | 5 | 6 | 5 |
| r40 (2026-12-08): round 43 - cable runs on hangers along both tunnel walls; scored blind | 7 | 6 | 7 | 6 | 6 | 7 | 5 | 6 | 5 |
| r41 (2026-12-09): round 44 - thicker, lighter tunnel cables; dashed centre lines on the carriageways; scored blind | 6 | 6 | 7 | 6 | 6 | 7 | 6 | 6 | 5 |
| r42 (2026-12-09): round 45 - ambient occlusion (GTAO) on the high tier. From this round the review shots render at the high tier (q=high): every earlier round ran at the low tier, as the 4-core render box auto-detected 'low'; scored blind | 6 | 6 | 7 | 5 | 6 | 6 | 6 | 6 | 5 |
| r43 (2026-12-09): round 46 - AO multiplied over the direct render (linear-blend glass ghosts and the vault smudge gone), AO normal pass double-sided; scored blind at the high tier | 6 | 6 | 7 | 5 | 6 | 6 | 5 | 6 | 4 |
| r44 (2026-12-09): round 47 - flange lips on the far tunnel tube (no hard black disc), tinted hair and scalp keep their shaders (the gold-helmet bob), 8x anisotropic filtering on fabric and skin; scored blind at the high tier | 6 | 6 | 7 | 5 | 6 | 6 | 6 | 6 | 4 |
| r45 (2026-12-09): round 48 - hall vault enamel at roughness 0.55 (no near-white gloss patch over the platform), street-tree crowns of 30 smaller self-shaded leaf sprigs over shrunken cores, a finer leaf texture; scored blind at the high tier | 6 | 6 | 6 | 5 | 6 | 6 | 5 | 6 | 4 |
| r46 (2026-12-09): round 49 - the sporran painted (projected UVs over the export's placeholder set: engraved cantle, sealskin, three tassels) in place of a flat brown disc; world-space grime on the tunnel lining (soot over the crown, damp up from the track bed, stains running across rings rather than repeating with them); scored blind at the high tier | 6 | 5 | 7 | 5 | 6 | 6 | 5 | 6 | 4 |
| r47 (2026-12-09): round 50 - bloom on the high tier (the frame copied off the canvas, near-clipping light blurred at quarter size and added back); the bodyside reflects a structured platform room (floor, orange frieze, posters, vault), its white taken down a touch, with sill drips and wash marks; scored blind at the high tier | 6 | 6 | 6 | 5 | 6 | 6 | 5 | 6 | 4 |
| r48 (2026-12-09): round r106 - paving per-flag tone and damp patches, cab desk matte, street sun 3.0 with 4096 shadows; scored blind at the high tier | 6 | 6 | 7 | 5 | 6 | 6 | 5 | 6 | 4 |
| r49 (2026-12-09): round r108 - clear entrance canopy glass, weathered slate roofs, a sky/skyline/ground environment on the street so paint and glass reflect; scored blind at the high tier | 6 | 6 | 7 | 5 | 6 | 6 | 6 | 6 | 5 |
| r50 (2026-12-09): round r110 - train glazing reflects a painted saloon, world-space wear on hall floors and wall tiles; scored blind at the high tier | 6 | 6 | 7 | 5 | 6 | 6 | 5 | 6 | 5 |
| r51 (2026-12-09): round r111 - a modelled hatchback built in Blender (tools/make_car.py) replaces the built-up street cars; scored blind at the high tier | 6 | 6 | 6 | 5 | 6 | 6 | 5 | 6 | 5 |
| r52 (2026-12-09): round r112 - interior-mapped flats behind upper windows, brick bore mouths; scored blind at the high tier | 6 | 6 | 7 | 5 | 6 | 6 | 5 | 6 | 5 |
| r53 (2026-12-09): round r113 - trackside equipment in the tunnel, saloon ceiling grilles and light falloff; scored blind at the high tier | 6 | 6 | 7 | 5 | 6 | 6 | 5 | 6 | 5 |
| r54 (2026-12-09): round r114 - turned cab grips and bellows boots, woman_dress hair ashed; scored blind at the high tier | 6 | 6 | 7 | 5 | 6 | 6 | 6 | 6 | 5 |
| r55 (2026-12-09): round r115 - taller street trees with a third branching level, one bark mesh per tree; scored blind at the high tier | 7 | 7 | 7 | 6 | 6 | 7 | 6 | 6 | 5 |
| r56 (2026-12-09): round r116 - ash-brown woman_dress hair, dimmer warm livery with heavier grime, CCTV platform camera views, tunnel rust seepage; scored blind at the high tier | 6 | 6 | 6 | 5 | 6 | 6 | 5 | 6 | 5 |
| r57 (2026-12-09): round r117 - legible cab door legends, three kinds of shop interior; scored blind at the high tier | 6 | 6 | 7 | 5 | 6 | 6 | 5 | 6 | 5 |
| r58 (2026-12-09): round r118 - cab legend on the desk top face only, darker livery base white; scored blind at the high tier | 6 | 6 | 7 | 5 | 6 | 6 | 5 | 6 | 5 |
| r59 (2026-12-09): round r119 - hex bolt heads on every tunnel ring flange, centre drain with grating on the far track slab; scored blind at the high tier | 6 | 6 | 7 | 5 | 6 | 6 | 6 | 6 | 5 |
| r60 (2026-12-09): round r120 - far skyline of hazed tenement rows, towers and spires set on the terrain; scored blind at the high tier | 6 | 6 | 6 | 5 | 6 | 6 | 5 | 6 | 5 |
| r61 (2026-12-10): round r121 - far tunnel cables sag between their hangers; scored blind at the high tier | 6 | 6 | 6 | 5 | 6 | 6 | 5 | 6 | 5 |
| r62 (2026-12-10): round r122 - drain grating toned down (no barcode aliasing), anisotropic filtering on model textures; scored blind at the high tier (sceptical reviewer a point lower across the board on near-identical frames) | 5 | 5 | 6 | 4 | 5 | 5 | 4 | 5 | 4 |
| r63 (2026-12-10): round r123 - no crossed or stretched sits facing a rider on the opposite bench; scored blind at the high tier | 6 | 6 | 5 | 5 | 6 | 6 | 5 | 6 | 5 |
| r64 (2026-12-10): round r124 - trackside plates, boxes, troughs and signal brackets mounted on the tunnel wall; scored blind at the high tier | 6 | 5 | 7 | 5 | 5 | 6 | 5 | 6 | 5 |
| r65 (2026-12-10): round r125 - mid-grey cab desk so its moulding and seams read; scored blind at the high tier | 5 | 5 | 6 | 4 | 5 | 6 | 5 | 5 | 4 |
| r66 (2026-12-10): round r126 - lamp columns and litter bins along the kerbs beyond the forecourt; scored blind at the high tier | 6 | 5 | 6 | 5 | 6 | 6 | 5 | 5 | 5 |
| r67 (2026-12-10): round r127 - softer strip-light halos; radio handset and duty card on the cab desk; scored blind at the high tier (harsh reviewer 7 7 7 6 7 7 6 7 6) | 5 | 5 | 6 | 4 | 5 | 5 | 5 | 5 | 4 |
| r68 (2026-12-10): round r128 - deeper copper on the braided girl's hair; sharper, stronger saloon window reflections; scored blind at the high tier (sceptical reviewer 6 6 6 5 6 6 6 6 5) | 6 | 6 | 6 | 5 | 6 | 6 | 5 | 6 | 5 |
| r69 (2026-12-10): round r129 - soft saloon environment fill for riders between stations; highlight roll-off on the white wall tiles; info posters set in sans; scored blind at the high tier (sceptical reviewer 6 6 6 5 6 6 5 6 5) | 6 | 5 | 6 | 5 | 6 | 6 | 5 | 6 | 4 |
| r70 (2026-12-10): round r130 - cycle stands, a roadside cabinet and an A-board on the street; scored blind at the high tier (harsh reviewer 6 6 7 5 6 6 6 6 5) | 5 | 4 | 6 | 4 | 5 | 5 | 4 | 5 | 4 |
| r71 (2026-12-10): round r131 - soft contact shadows under the cab desk's duty card and radio cradle; scored blind at the high tier (harsh reviewer 6 6 7 5 6 6 6 6 5) | 6 | 6 | 7 | 5 | 6 | 6 | 6 | 5 | 5 |
| r72 (2026-12-10): round r132 - darker cab duty card; captured at 2x device scale (the high tier's pixel ratio on a high-DPI display) - a change of capture method, not of the graphics; scored blind at the high tier (sceptical reviewer 6 6 7 5 6 7 5 6 5, harsh 7 6 7 6 7 7 6 6 5) | 6 | 6 | 7 | 5 | 6 | 7 | 5 | 6 | 5 |
| r73 (2026-12-10): round r133 - tunnel cables swept as smooth round sheaths (not stacked boxes); white wall tile at 84% albedo; captured at 2x; scored blind at the high tier (sceptical reviewer 6 6 7 5 6 6 6 6 5, harsh 7 6 7 5 6 7 7 6 5) | 6 | 6 | 7 | 5 | 6 | 6 | 6 | 6 | 5 |
| r74 (2026-12-10): round r134 - interior-mapped rooms behind the tenement windows; captured at 2x; scored blind at the high tier (sceptical reviewer 6 6 7 5 6 7 6 6 5, harsh 7 7 7 6 7 7 6 6 5) | 6 | 6 | 7 | 5 | 6 | 7 | 6 | 6 | 5 |
| r75 (2026-12-10): round r135 - departure board time fitted beside the line name; parked car with shut lines, wheel caps and a detailed tail (rebuilt in Blender 5.3); captured at 2x; scored blind at the high tier (sceptical reviewer 7 6 7 5 6 6 6 6 5, harsh 7 6 7 5 7 7 6 7 5) | 7 | 6 | 7 | 5 | 6 | 6 | 6 | 6 | 5 |
| r76 (2026-12-10): round r136 - dado given the wall tile's highlight knee and albedo (no white band under the hall walls); plain bags smoothed (rounder sections, arched handles, floor shading); captured at 2x; scored blind at the high tier (sceptical reviewer 6 6 6 6 6 6 6 6 5, harsh 7 6 7 6 7 7 7 7 6) | 6 | 6 | 6 | 6 | 6 | 6 | 6 | 6 | 5 |
| r77 (2026-12-10): round r137 - smoother bags, hall dado no longer clips white; captured at 2x; scored blind at the high tier (sceptical reviewer 6 6 7 5 6 7 6 6 5, harsh 7 6 7 5 6 7 6 6 5) | 6 | 6 | 7 | 5 | 6 | 7 | 6 | 6 | 5 |
| r78 (2026-12-11): round r138 - seated one-piece suits keep their trousers on the legs (no black shard sheet over the lap); strip light no longer runs through the Govan board; captured at 2x; scored blind at the high tier (sceptical reviewer 7 6 7 6 6 7 6 6 5, harsh 7 6 7 6 7 7 7 6 5) | 7 | 6 | 7 | 6 | 6 | 7 | 6 | 6 | 5 |
| r79 (2026-12-11): round r139 - hall name band redrawn at 4x (sharp up close); zebra crossing laid square across the road, beacons given a collar and cap; captured at 2x; scored blind at the high tier (sceptical reviewer 6 6 7 6 6 7 6 6 5, harsh 7 6 7 6 7 7 7 6 5) | 6 | 6 | 7 | 6 | 6 | 7 | 6 | 6 | 5 |
| r80 (2026-12-11): round r140 - zig-zag kerb markings traced to the kerb at the zebra crossing; hall ceilings keep 15% of the bake's chroma (no red blotch at Kelvinbridge); captured at 2x; scored blind at the high tier (sceptical reviewer 6 6 7 5 6 6 5 6 5, harsh 7 6 7 5 6 7 6 6 6) | 6 | 6 | 7 | 5 | 6 | 6 | 5 | 6 | 5 |
| r81 (2026-12-11): round r141 - pole riders drop the straight-arm rail clip; saloon route map redrawn at 4x; cab door legend drawn tall; tighter, dimmer floor light pools; captured at 2x; scored blind at the high tier (sceptical reviewer 6 6 7 5 6 6 5 6 5, harsh 7 6 7 5 6 7 5 6 5) | 6 | 6 | 7 | 5 | 6 | 6 | 5 | 6 | 5 |
| r82 (2026-12-12): round r142 - cab desk legend panel laid on the desk's rake (door buttons and legends no longer buried); controller knob kept clear of the BC gauge; saloon dome facets smoothed; shopfront names at 2048; captured at 2x; scored blind at the high tier (sceptical reviewer 6 6 7 5 6 6 6 6 5, harsh 6 6 7 5 6 7 6 6 5) | 6 | 6 | 7 | 5 | 6 | 6 | 6 | 6 | 5 |
| r83 (2026-12-12): round r143 - cab quadrant legends cleared and duty card shrunk; slimmer cab side-window bars; shopfront names at 2048 with an outline; shorts hems straightened; shop rooms matched to their fascia names; cycle stands grounded; captured at 2x; scored blind at the high tier (sceptical reviewer 7 6 7 6 6 7 6 7 5, harsh 7 7 7 6 7 7 7 7 6) | 7 | 6 | 7 | 6 | 6 | 7 | 6 | 7 | 5 |
| r84 (2026-12-12): round r144 - cab fault lamps and master key; cable sheaths varied along the run; brighter, steeper floor light pools; scored blind at the high tier (sceptical reviewer 6 6 7 5 6 7 5 6 5, harsh 7 6 7 6 7 7 6 7 6) | 6 | 6 | 7 | 5 | 6 | 7 | 5 | 6 | 5 |
| r85 (2026-12-12): round r145 - brake-dust grime low on the train sides; street trees kept clear of shop fascias; zebra zig-zags in 2 m legs; cab display rows clear of the bezel; saloon route-map names below the grab-rail; scored blind at the high tier (sceptical reviewer 6 6 7 5 6 7 6 7 5, harsh 7 7 7 6 6 7 6 7 6) | 6 | 6 | 7 | 5 | 6 | 7 | 6 | 7 | 5 |
| r86 (2026-12-12): round r146 - grab rails shaded round; zebra zig-zags in 1 m legs on a smoothed kerb; tunnel distance plates soot-dulled on brackets, junction boxes with lid seam and conduit; scored blind at the high tier (sceptical reviewer 7 6 7 6 7 7 7 7 5, harsh 7 7 7 6 7 7 6 7 6) | 7 | 6 | 7 | 6 | 7 | 7 | 6 | 7 | 5 |
| r87 (2026-12-12): round r147 - city park trees as leaf-card trees; street lamps spaced across all three placements; cloud undersides no darker than the sky; warm glow rings round the downlights; platform clocks given dials; route strips redrawn large with this station marked; scored blind at the high tier (sceptical reviewer 7 6 7 6 6 7 6 7 5, harsh 7 7 8 6 7 8 7 7 6) | 7 | 6 | 7 | 6 | 6 | 7 | 6 | 7 | 5 |
| r88 (2026-12-12): round r148 - tunnel rails rust-dark with a polished running band; cab switch panel given bezelled toggles and pilot lamps; parked cars kept wholly on the carriageway; shop names counted across walls so neighbours differ; scored blind at the high tier (sceptical reviewer 7 7 7 6 7 7 6 7 6, harsh 7 7 7 6 6 7 6 7 6) | 7 | 7 | 7 | 6 | 6 | 7 | 6 | 7 | 6 |
