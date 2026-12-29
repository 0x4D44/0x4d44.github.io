import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import test, { after } from 'node:test';
import * as THREE from 'three';
import { NIGHT_EXPOSURE } from '../../core/daylight.ts';
import { lightWaverleyNight } from '../src/station-weather.ts';
import { buildWaverleyScene } from '../src/waverley-scene.ts';
import { createWaverleyGlow } from '../src/waverley-night.ts';
import { acesFilmic, toSrgb, type V3 } from './aces.ts';
import { Glsl } from './glsl.ts';
import receipts from './fixtures/remote-weather-322a72a3.json' with { type: 'json' };
import { remoteWeatherSnapshot } from './weather-isolation-snapshot.ts';

const scene = buildWaverleyScene({ lighting: false });
const undo = lightWaverleyNight(scene.group, .60);
const glow = createWaverleyGlow(scene.group);
const facade = scene.group.getObjectByName('waverley-balmoral-facade') as THREE.Mesh;
const material = facade.material as THREE.MeshLambertMaterial;
const levels = [6.25, 10.50, 14.20, 17.80, 21.30];
const patchBays = [52, 53, 54, 55];
const luma = ([r, g, b]: readonly number[]) => .2126*r! + .7152*g! + .0722*b!;
const sha = (text: string) => createHash('sha256').update(text).digest('hex');

after(() => { glow.dispose(); undo(); scene.dispose(); });

function facadeShader() {
  const { vertexShader, fragmentShader } = THREE.ShaderLib.lambert;
  const source = { vertexShader, fragmentShader, uniforms: {} };
  material.onBeforeCompile(source as never, undefined as never);
  return source;
}

function block(source: string, label: string) {
  const start = source.indexOf(`// ${label}-begin`);
  assert.ok(start >= 0, label);
  return source.slice(source.indexOf('\n', start), source.indexOf(`// ${label}-end`, start));
}

function rooms(source: string) {
  const declarations = source.split('#include <common>')[1]!.split('#include')[0]!.replace(/^\s*#.*$/gm, '');
  const sample = new Glsl(declarations).snippet(block(source, 'balmoral-amber-rooms') + block(source, 'balmoral-room-contrast'));
  return (bay: number, height: number, u = .45, uWinNight = 1) => {
    const vars = {
      hotelHeight: height, vMapUv: [bay+u, (height+18)/43.5], uWinNight,
      sampledDiffuseColor: [.025,.032,.042,1], totalEmissiveRadiance: [0,0,0],
      balmoralStoneEmission: [0,0,0],
    };
    sample({ vars, fns: { fwidth: () => [.03,.08] } });
    return vars.totalEmissiveRadiance;
  };
}

function nightRooms() {
  glow.setLevel(1);
  return rooms(facadeShader().fragmentShader);
}

const display = (rgb: readonly number[]) => toSrgb(acesFilmic(rgb as V3, NIGHT_EXPOSURE)).map(c => c*255);

test('Balmoral room cores mix cream, tungsten and cool white with room variation and headroom', () => {
  const sample = nightRooms();
  const bays = Array.from({ length: 56 }, (_, bay) => bay);
  const classify = (rgb: number[]) => Math.max(...rgb)-Math.min(...rgb) < 16 ? 'cool'
    : rgb[1]!-rgb[2]! > 55 ? 'tungsten' : 'cream';
  const floors = [2.4, ...levels].map(height => bays.map((bay) => ({ bay, rgb: sample(bay, height) }))
    .filter(({rgb}) => luma(rgb) > .08).map(({bay,rgb}) => ({ bay, rgb: display(rgb) })));
  const lit = floors.flat();
  const patch = floors.slice(1).flat().filter(({bay}) => patchBays.includes(bay));
  const patchSpreads = [0,1,2].map(i => {
    const channels = patch.map(({rgb}) => rgb[i]!);
    return Math.max(...channels)-Math.min(...channels);
  });
  const palette = [
    { name: 'cream', share: .65, target: [225,205,165] },
    { name: 'tungsten', share: .25, target: [240,190,110] },
    { name: 'cool', share: .10, target: [205,205,200] },
  ];
  const colours = palette.map(({name, share, target}) => {
    const rooms = lit.filter(({rgb}) => classify(rgb) === name);
    const mean = target.map((_, i) => rooms.reduce((sum, {rgb}) => sum+rgb[i]!, 0)/rooms.length);
    const lumas = rooms.map(({rgb}) => luma(rgb));
    return { name, share, target, count: rooms.length, mean, spread: Math.max(...lumas)-Math.min(...lumas),
      bays: new Set(rooms.map(room => room.bay)).size };
  });
  console.log('room-core display palette', colours);
  for (const {name, share, target, count, mean, spread, bays} of colours) {
    assert.ok(Math.abs(count/lit.length - share) <= .035, `${name}: ${count}/${lit.length}`);
    assert.ok(mean.every((channel,i) => Math.abs(channel-target[i]!) <= 8), `${name}: ${mean}`);
    assert.ok(spread >= 8 && spread < 35 && bays >= 8, `${name}: luma range ${spread}, ${bays} bays`);
    assert.ok(floors.filter(row => row.some(({rgb}) => classify(rgb) === name)).length >= 4);
  }
  assert.ok(patchSpreads.every(spread => spread >= 8));
  // Upper aperture cores carry the strongest room contribution. Allow
  // additional linear fill beyond the window emission in the headroom check.
  const peaks = bays.map(bay =>
    [4.1, 7.05, 11.6, 15.2, 18.65, 22.1].map(height =>
      luma(display(sample(bay, height).map((channel, i) => channel + [.045,.040,.030][i]!)))));
  const peak = Math.max(...peaks.flat());
  console.log('peak room luma with fill', peak);
  assert.ok(peak <= 245, `peak room luma ${peak.toFixed(1)}`);
});

// Re-pinned (Arthur 2026-11-28 23:12/23:15 ruling: graded floodlight replaces the uniform orange banding): lit at the street and the balcony slab, then falling off upward with no band at the cornice.
test('Balmoral stone falls off upward from the street pools and the balcony, with no cornice band', () => {
  glow.setLevel(1);
  const source = facadeShader().fragmentShader;
  const base = scene.group.getObjectByName('waverley-frontage')!.userData.frontage.P as number;
  const washes = ['balmoral-facade-wash', 'balmoral-bands', 'balmoral-body-uplight']
    .map(label => block(source, label)).join('\n');
  const grade = block(source, 'balmoral-stone-grade') + block(source, 'balmoral-stone-diffuse')
    .replaceAll('reflectedLight.directDiffuse', 'direct').replaceAll('reflectedLight.indirectDiffuse', 'indirect');
  const glsl = new Glsl('');
  const wash = glsl.snippet(washes);
  const shade = glsl.snippet(grade);
  function stone(height: number) {
    const albedo = [.41,.30,.21];
    const vars = {
      vStationLampWorld: [58,base+height,-132], diffuseColor: [...albedo,1], uStationLampLevel: 1, hotelHeight: height,
      totalEmissiveRadiance: [0,0,0], balmoralStoneEmission: [0,0,0],
      balmoralBuiltFlood: albedo.map((c,i) => c*[1,.82,.5][i]!*.08*(.5+.5*Math.exp(-(height+18)/30))),
      direct: albedo.map(c => c*.10), indirect: albedo.map(c => c*.12),
    };
    wash({vars});
    vars.balmoralStoneEmission = [...vars.totalEmissiveRadiance];
    shade({vars});
    return display(vars.totalEmissiveRadiance.map((c,i) => c+vars.balmoralBuiltFlood[i]!+vars.direct[i]!+vars.indirect[i]!));
  }
  const heights = [3.4,6.25,8.7,10.5,14.2,17.8,21.3,24.3];
  const paints = heights.map(stone);
  const brightness = paints.map(luma);
  console.log('Balmoral stone display luma by height', brightness);
  // and (the lead's 2026-11-29 pass-2 ruling: the lit cornice spills smoothly down the top storey instead of a hard dark band): down from the balcony to the mid wall, then a smooth rise to the cornice, under the first floor's level.
  // and re-pinned (wave 6, F1 night: the brief's street-up grade, the roof edge not the brightest thing): from the mid wall it falls off
  // steadily to the cornice, which keeps over 60% of the mid wall's light (no cornice band, no dark trough under it).
  assert.ok(brightness[0]! > 60 && brightness[4]! > brightness[5]! && brightness[5]! > brightness[6]! && brightness[6]! > brightness[7]!);
  assert.ok(brightness[2]! > 145 && brightness[3]! > 92 && brightness[7]! > .6*brightness[4]! && brightness[7]! < brightness[3]!);
  assert.ok([0,2,3].every(i => paints[i]![0]!-paints[i]![1]! > 18));
});

test('Balmoral moves one lit room into the top storey of the 20-pane patch', () => {
  const sample = nightRooms();
  const counts = levels.map(height => patchBays.filter(bay => luma(sample(bay, height)) > .08).length);
  assert.deepEqual(counts, [3, 2, 2, 1, 3]);
  assert.ok(luma(sample(54, 21.3)) > .08);
  assert.deepEqual(sample(54, 10.5), [0,0,0]);
  assert.ok(luma(sample(55, 2.15)) > .08);
});

test('Princes Street breaks the four-storey stack while retaining the occupied-room count', () => {
  const sample = nightRooms();
  const patterns = [48, 49].map(bay => levels.slice(1).map(height => Number(luma(sample(bay, height)) > .08)));
  assert.deepEqual(patterns, [[1,0,1,1], [1,0,1,0]]);
});

test('the changed night program reaches only Balmoral glazing and facade stone and restores day and Perth receipts', () => {
  const fingerprint = () => {
    const { vertexShader, fragmentShader } = facadeShader();
    return sha(vertexShader + fragmentShader + JSON.stringify(material.defines ?? {}));
  };
  glow.setLevel(0);
  // re-pinned (Waverley wave 9, F6 frontage baseline 06b3b692: balmoralWeathering keys the soot on bay and storey together under a
  // broad patch field and draws the sill washes per window, so the facade's day program changes deliberately; same assertion; before it, 388a43d4/656a5453)
  // re-pinned (Waverley wave 8 fix, F6 LAND score: the Balmoral facade's soot is drawn per bay in its day shader, balmoralWeathering,
  // so its day program changes deliberately; every other program's fingerprint is unchanged)
  // re-pinned (Waverley wave 10, F1/F6: balmoralWeathering adds a honey-to-weathered-red tone field and the cornice-shadow soot, and the
  // dressings' pale threshold follows the new sandstone dressings, so the facade's day program changes deliberately; same assertion; before it, 45cfd7be) Wave 10 pass 2 (the LAND score's defects): the
  // cornice soot follows a smooth noise with streaks down from the cornice; pass-1 value 15366cb8.
  // re-pinned (Waverley wave 12, F6: balmoralWeathering adds a grey-buff weathering noise field, so the facade's day program changes
  // deliberately; the night code changed nowhere in it; same assertion; before it, 0e8693cd)
  // re-pinned (Waverley wave 14, F6: balmoralWeathering adds a storey-by-bay tone and a day-only west-face tint, so the Balmoral facade's day program changes deliberately; night output unchanged; same assertion; was 95a95ed8)
  // re-pinned (Waverley wave 15, F6/F3/F4: the Balmoral facade's day program adds the street fronts' tint (balmoralStreetTint) and the frontage paint's day program adds the coursed stone and the hotel stone's tint (paint-stone), so these day fingerprints change; the night code is unchanged in kind)
  // wave 21 re-pin (frontage tone): the Balmoral facade/paint/tower day programs take the day-only balmoralTone21 and the abutment's day lift (waverley-frontage-tone.ts, abutmentDayLift); their night programs keep main's bytes
  // wave 22 re-pin (frontage, F6/F1 deliberately): the Balmoral facade's day program (after the glow's round trip) takes the day-only balmoralFacade22 (graded stains, contact shadows; waverley-frontage-tone.ts); its night program keeps main's bytes; same assertion (was b33ab894)
  const day = /* re-pinned (Waverley wave 16 material, F6/F2 deliberately: the Balmoral facade day program: the street fronts grey toward their luma before the tint, and a course-by-course tone on them; same assertion; was 415914ca) */ /* re-pinned (Waverley wave 18 weathering, F6 deliberately: the Balmoral facade day program: the street fronts' soot and honey tint by day; same assertion; was 270cddbb) */ /* re-pinned (Waverley wave 19 weathering, F6 deliberately: the Balmoral facade day program: the bay-joint feather and the west face contrast, by day only; its night program is main's text; same assertion; was e2f7e0fc) */ /* re-pinned (Waverley wave 20 Balmoral, F6 deliberately: the Balmoral facade day program: the west face lighter and its soot taken further, the street fronts' lower floors warmer, by day only; its night program is main's text; same assertion; was ee6ee47e) */ /* wave 24 re-pin (frontage relief, F1/F6 deliberately: the Balmoral facade day program takes the day-only street-front cast shadows, balmoralFacade24, waverley-frontage-tone.ts / waverley-frontage.ts; its night program keeps main's bytes; same assertion; was b34efa9c) */ /* re-pinned (Waverley wave 24 crown2 on wave 24 relief, F6 deliberately: the Balmoral facade day program after the glow round trip: balmoralTone21's day-only tower west-face lift (BALMORAL_W21_TONE.towerWest) combined with the relief's day code; night bytes unchanged; same assertion; was 73d68fa1) */ /* wave 25 re-pin (Balmoral lead, F1/F6 deliberately: the Balmoral facade day program takes balmoralFacade25 (the Mound faces' graded soot, the street fronts' window reveals) and wave 24's deeper cast shadows; day only, its night program keeps its bytes; same assertion; was 10ae0bf4) */ /* wave 26 frontage re-pin (F1/F6 deliberately: the Balmoral day programs take balmoralWarm26 and frontagePaint26 and balmoralFacade25's heavier soot and deeper reveals, waverley-frontage-tone.ts; day only, the night bytes keep theirs; same assertion; was 906760f7) */ /* re-pinned (Waverley wave 27 frontage, F6 deliberately: the Balmoral facade day program takes the day-only balmoralStone27 (the street fronts grey-brown, the stone mottled; waverley-frontage-tone.ts); day only, the night bytes keep theirs; same assertion; was 2cff1b67) */ /* re-pinned (Waverley wave 27 frontage pass 2, F6 deliberately: balmoralStone27's Mound lift 1.5, was 1.06 (the Mound walls toward R-wv2-b's median); day only; same assertion; was 5966e2a5) */ /* re-pinned (Waverley wave 28 frontage, F6/F1 deliberately: the Balmoral day programs take the day-only balmoralStone28, gables, streaks, bays, soffits; night bytes unchanged; same assertion; was b7153f57; pass 4, the streaks off the even pitch, was 4b34a2d3; pass 4d, the bays faded out far off, was 7b68e6bc; pass 4e, the bays kept in the Mound view, was bac4475d) *//* re-pinned (Waverley wave 29 frontage, F6/F1/F2 deliberately: the Balmoral facade and frontage paint day programs take the day-only balmoralStone29 (pass 6: its mid-tone hue and warm bands) (waverley-frontage-tone.ts); night programs unchanged; same assertion; was 45c5f6bb) */ /* re-pinned (Waverley wave 30 frontage, F1/F6 deliberately: the Balmoral facade day program takes the day-only balmoralStone30 (shadow bands under the frieze, balcony and sills, soot streaks, bays parted, the Mound's splays) (waverley-frontage-tone.ts); night programs unchanged; same assertion; was a1ff8abb) */ /* re-pinned again (Waverley wave 30 frontage pass 5: the facade's shadow bands darken nearly neutral, not by wave 29's warm power; same assertion; was 5c432ad0) */ /* re-pinned (Waverley wave 31 frontage, F6/F1 deliberately: a Balmoral day program adds BALMORAL_W31 (the street fronts red-brown with bays and soot, a modillion row, the Mound's upper band greyer, its lower highlights held, the tower shaft red-brown), day-gated so the night programs keep their bytes; same assertion; was 12b16a6a) */ /* re-pinned (Waverley wave 31 frontage pass 4, F6 deliberately: a Balmoral day program: BALMORAL_W31's red-brown over the whole roofscape, the Mound's upper band lighter; day-gated; same assertion; was 4fc659df) */ /* re-pinned (Waverley wave 31 frontage pass 4b, F6 deliberately: a Balmoral day program: BALMORAL_W31's red-brown on the tower's own paint stonework, the clock stage; day-gated; same assertion; was 8ce41715) */ /* re-pinned (Waverley wave 33 frontage, F6 deliberately: BALMORAL_W32's street tint and block tone in the day program; same assertion; was f15745a4) */ /* re-pinned (Waverley wave 34 balmoral, F1/F2/F6 deliberately: the Balmoral day programs add BALMORAL_W34 / BALMORAL_DIAL_34; same assertion; was 1ea97e7d) */ /* re-pinned (Waverley wave 35 attic, F1/F6 deliberately: the Balmoral facade day program: sky glass and toned stone on the Mound; same assertion; was 956c18b7) */ /* re-pinned (Waverley wave 36 balmoral, F1/F6 deliberately: the Balmoral facade day program: balmoralStone36 (the Mound return toned) and the lighter cast shadows and bands; night bytes unchanged; same assertion; was f559ae4c) */ /* re-pinned (Waverley wave 37 balmoral, F1/F6 deliberately: balmoralStone37 in the Balmoral day programs (street fronts lifted, the Mound corner one ochre, shopfronts, the cap's seams) and the attic panes numbered in paintStone for the night; same assertion; was 6cad6aca) */ /* re-pinned (Waverley wave 37 balmoral landing fixes, F1/F6 deliberately: the shop fascias plain, the shops on every upright face of their bays, the corner turret's cap dark lead at night; same assertion; was cf9d92a1) */ /* re-pinned (Waverley wave 38 balmoral, F6/F1 deliberately: balmoralStone38 last in the Balmoral facade, paint and tower day programs (the street fronts the Mound's hue and saturation, the clock stage no paler than the body); the night programs take balmoralNight38 and the shop interiors; same assertion; was b39241e5) */ /* re-pinned (Waverley wave 39 balmoral, F6/F1 deliberately: balmoralStone39 last in the Balmoral facade, paint and tower day programs (the stone greyer storey by storey up to the gables, the south face sooted), the facade's reveal and glass window lists sized by storey; day-gated, night programs unchanged; same assertion; was 1f998baf) */ /* re-pinned (Waverley wave 40 forecourt, F6 deliberately: the Balmoral facade day program scales the street fronts' sky in the glass, BALMORAL_W40_GLASS; night programs unchanged; same assertion; was f8c5944f) */ /* re-pinned (Waverley wave 41 hotel, F1/F6 deliberately: balmoralHotel41 last in the Balmoral facade day program (the Mound face graded by storey, its gables lifted, the south face's bays shaded; the bay cheeks in the hotel paint); day-gated, night programs unchanged; same assertion; was 17c3589a) */ /* re-pinned again (Waverley wave 41 hotel pass 2, F1 deliberately: balmoralHotel41's bay cheeks lit stone, the recesses lighter, the lower floors' lift 1.25; day-gated; same assertion; was 04082818) */ /* re-pinned again (Waverley wave 41 hotel pass 3, F1/F6 deliberately: balmoralHotel41's cheek light held to the cheeks, the glass never lifted, the face lift eased; day-gated; same assertion; was 3487c60b) */ /* re-pinned (Waverley wave 42 balmoral, deliberately: the Balmoral facade's day and night programs redraw the street ground floor and the Mound's second and third floors (waverley-balmoral-w42.ts); by day the facade, tower and paint programs take the street fronts' red-brown, the facade the Mound's soot, the new glass's sky and the hold-offs on wave 34 and the contact shadows; after dark the paint's roofline spares the Mound gables' stone; same assertion; was 7cecd6c7) */ /* re-pinned (Waverley wave 42 balmoral pass 5, deliberately: the facade's upper-row redraw only near the Mound face, its archivolt reveal and relief hood and balustrade, by day the ground floor's frames lifted, only blue glass taking the sky and the Mound's west faces warmed (waverley-balmoral-w42.ts); same assertion; was f64ea42a) */ /* re-pinned (Waverley wave 42 balmoral pass 6, deliberately: the facade day program samples day textures for the redraws (uBalGround42Day, uBalUpper42Day); day only, the night programs keep their bytes; same assertion; was f21e20b0) */ /* re-pinned (Waverley wave 43 balmoral, deliberately: balmoralToneW43 last in the Balmoral facade, paint and tower day programs (the Mound face honey-buff, the street fronts redder, the ground-floor hoods in the wall's hue, the window heads' shadow), waverley-balmoral-w43.ts; day-gated, night programs unchanged; same assertion; was 3dc6ee99) */ /* re-pinned (Waverley wave 43 balmoral pass 2, deliberately: the facade day program's balmoralToneW43 shades the south bays' glass sky by position and holds the head shadow deeper; day-gated; same assertion; was 8fdd7771) */ /* re-pinned (Waverley wave 43 balmoral pass 3, deliberately: balmoralToneW43's Mound lift to ~140/125/104 (facade and paint day programs) and the storey heads' hard shadow bands (facade); day-gated; same assertion; was 473d8756) */ /* re-pinned (Waverley wave 44 balmoral, F1/F6 deliberately: the hotel's day programs take balmoral-tone-44, the street fronts' reveals, storey shadow bands and redder stone and the south bay fronts' shade, waverley-balmoral-w44.ts (pass 4: the south fronts at 0.55, the red eased to x1.01; pass 5: the bed mouldings in the walls' tint, the fronts eased far off); same assertion; was 51cdf66b) */ /* re-pinned (Waverley wave 45 balmoral, F1 deliberately: the Balmoral facade day program gains balmoralPedimentW45, every street window's first- and second-floor head painted as a pediment by day; same assertion; was f6a77b72) */ /* re-pinned (Waverley wave 46 balmoral, F1/F6 deliberately: the Balmoral facade day program gains balmoralSurroundW46, the street windows' raised architraves, sills and upper-floor aedicules and the graded soot, by day only; night bytes unchanged; same assertion; was a99f41b5) */ /* re-pinned (Waverley wave 47 soot, F1/F6 deliberately: the Balmoral facade day program's ashlar block tones fade out under an 8 px course (BALMORAL_W32.ashlar.fade) and the wave-46 soot's streak columns are 0.9 m (BALMORAL_W46_SOOT.cell); by day only, night bytes unchanged; same assertion; was 719525f2) */ /* re-pinned (Waverley wave 48 balmoraltone, F1/F6 deliberately: the Balmoral facade day program adds balmoralWeatherW48 (the street fronts' sill streaks 1.5x, broad weathering by bay and storey, the stone toward sooted brown; waverley-balmoral-w48.ts); by day only, night bytes unchanged; same assertion; was 0b4dcc8e) */ /* re-pinned (Waverley wave 49 balmorsoot, F6/F1 deliberately: the Balmoral facade day program adds the day-only balmoral-soot-49 chunk, soot under the street fronts' courses, the stone darker and greyer-brown, the ground floor darker; night bytes unchanged; same assertion; was 54c87032) */ /* re-pinned (Waverley wave 50 balmorcourse, F6/F1 deliberately: the Balmoral facade day program: the storey courses' films, stains and soffit shadows at the courses' own levels (12.78/16.48/20.08, were wave 7's 12.0/15.6/19.2) and the Mound faces' mottle and course soot (balmoralCourseW50); same assertion; was f455df9e) */ /* re-pinned (Waverley wave 51 shopfronts, F1 deliberately: shop37's day block in the Balmoral facade day program takes shopFrameW51/shopGlassW51 (each shop framed in its own paint, a recessed door bay, a sign panel and consoles; waverley-shopfronts-w51.ts); day-gated; same assertion; was 31dfc7ff) */ /* re-pinned again (Waverley wave 51 shopfronts pass 3, F1 deliberately: shopFrameW51/shopGlassW51 vary the door and transom by bay, raise the stallriser to 1.85 m, hold the edges' pixel size in its own and shop37's masks; day-gated; same assertion; was eac64d03) */ /* re-pinned again (Waverley wave 51 shopfronts pass 5, F1 deliberately: the fifth shop paint a dark teal, was umber (its lit sign read as the stone); same assertion; was 43eec975) */ /* re-pinned (Waverley wave 51 stack: balmorsun and shopfronts combined, deliberately; same assertion; was a5a4991d) */ /* re-pinned (Waverley wave 52 balmortone, F6/F1 deliberately: the Balmoral facade and frontage paint day programs take balmorToneW52 (the sunlit Mound faces weathered in broad warm patches, lower and greyer; the street fronts above the shops grey-brown; waverley-balmortone-w52.ts); day-gated, night bytes unchanged; same assertion; was c0fdea7d) */ /* re-pinned (Waverley wave 52 balmortone pass 3, F6/F1 deliberately: balmorToneW52 now tones the facade per pier and bay column and storey with soot runs, the paint per planar face and band, and the street fronts a neutral grey-brown; day-gated, night bytes unchanged; same assertion; was 2d27ec97) */ /* re-pinned (Waverley wave 52 balmortone pass 4, F6/F1 deliberately: balmorToneW52 keeps the Mound stone honey (no greying, chroma x1.12, warm darkening), softens and breaks the columns per stone block, and eases the soot toward a cap; day-gated, night bytes unchanged; same assertion; was 17a33c82) */ /* re-pinned (Waverley wave 52 balmortone pass 5, F6/F1 deliberately: balmorToneW52's honey eased (chroma x1.0, warm 1/1.03/1.2) and the darkest paint faces darkened without the warm term; day-gated, night bytes unchanged; same assertion; was 25327243) */ /* re-pinned (Waverley wave 53 eastfront, F6/F1 deliberately: eastFrontW53 after balmorToneW52 in the Balmoral day facade and paint programs: whole-bay weathering patches, the street fronts a browner soot, their projections paler (pass 5: the tile's dressings kept pale through the patches, the Mound patches deeper; pass 6: the street walls redder, the cornice stain eased, the facade program only); day-gated, night bytes unchanged; same assertion; was 84103e7f) */ /* re-pinned (wave 55 crown, F2, the owner's ruling of 2026-12-29: the Balmoral's clock stage and its ledges 1.2 m lower; same assertion; was 01ea6077) */ 'da836b541ae4dd7db685bf1e3a514ad83d91047f6eb773d4523aaf6cb3dfaf49'; /* re-pinned (Waverley wave 32 frontage, F6/F1 deliberately: the Balmoral day programs add the day-gated balmoralStone32 chunk; night bytes unchanged; same assertion; was bfdc7ac5) */ /* re-pinned (Waverley wave 41 stack: nbpiers and hotel combined, deliberately, after the hotel cheek fix; same assertion; was c85f9674) */ /* re-pinned (Waverley wave 54 eastfront2, F6 deliberately: the Balmoral day facade program adds the day-gated eastFront2W54 block, the Mound's under-cornice soot (pass 2: no east-front tint); night bytes unchanged; same assertion; was c92fac18) */
  const dayKey = material.customProgramCacheKey();
  assert.equal(fingerprint(), day);
  glow.setLevel(1);
  const source = facadeShader().fragmentShader;
  const roomCode = block(source, 'balmoral-amber-rooms');
  const stoneCode = block(source, 'balmoral-stone-grade');
  // Re-pinned (Arthur 2026-11-28 23:12/23:15 ruling: graded floodlight replaces the uniform orange banding): the night variant's bands drop the cornice beam and the uplight its frieze beam.
  // and re-pinned (wave 6, F1 night: the body uplight's floor and reach, and a third of the cornice spill, for the street-up grade)
  // and re-pinned (Waverley wave 8 fix, F6 LAND score: the facade's per-bay soot, balmoralWeathering, is in the day program and so in this
  // night variant too, outside the room and stone code)
  // and re-pinned (Waverley wave 9, F6 frontage baseline 06b3b692: balmoralWeathering keys the soot on bay and storey together and draws
  // the sill washes per window, in this night variant too, outside the room and stone code; before it, 8118e588)
  // and re-pinned (Waverley wave 10, F6 frontage baseline 9ae434f3: balmoralWeathering adds the honey-to-weathered-red tone field and the
  // cornice-shadow soot, in this night variant too, outside the room and stone code; before it, f8c23b59)
  // Wave 10 pass 2 (the LAND score's defects): the cornice soot's noise and streaks, in this variant too; pass-1 value 190466a5
  // and re-pinned (Waverley wave 12, F6 frontage baseline 90b121cd: balmoralWeathering's grey-buff weathering field, in this night variant
  // too, outside the room and stone code; before it, 86b66d73)
  // and re-pinned (Waverley wave 14, F6: balmoralWeathering's storey-by-bay tone and its west-face tint, weighted to nothing under the
  // night sky, in this night variant too, outside the room and stone code; before it, a41d3157)
  // and re-pinned (Waverley wave 15, F6: balmoralStreetTint, the street fronts' day tint, weighted to nothing under the night sky, in this
  // night variant too, outside the room and stone code; before it, 2ba2ffeb)
  assert.equal(sha(source.replace(roomCode, '').replace(stoneCode, '')), /* re-pinned (Waverley wave 16 material, F6/F2 deliberately: the street rule's greying (day-gated) and the course-by-course tone, in this night variant too, outside the room and stone code; same assertion; was 9c83e4ff) */ /* re-pinned again (Waverley wave 18 weathering, F6 deliberately: the street fronts' day soot, course tone (night kept at 0.07) and bow shoulders, weighted to nothing under the night sky, in this night variant too, outside the room and stone code; same assertion; was c6980832) */ /* re-pinned (Waverley wave 37 balmoral, F1 deliberately: the shopfronts lit after dark, shop37's night block after the stone grade, outside the room and stone code; same assertion; was 496c92bd) */ /* re-pinned (Waverley wave 37 balmoral landing fixes, F1 deliberately: the lit shops' fascias plain (no lettering) and on every upright face of their bays, outside the room and stone code; same assertion; was 95db565c) */ /* re-pinned (Waverley wave 38 balmoral, F1 night deliberately: the lit shopfronts' glass shows an interior (shopInterior38 in shop37's night block), in this night variant too, outside the room and stone code; same assertion; was 05ede598) */ /* re-pinned (Waverley wave 42 balmoral, deliberately: the facade's night program, outside the room and stone code, takes the redrawn street ground floor and Mound rows (waverley-balmoral-w42.ts balmoralGroundW42, balmoralUpperW42), so the night rooms light their glass; same assertion; was 687c5f46) */ /* re-pinned (Waverley wave 42 balmoral pass 5, deliberately: the facade's upper-row redraw only near the Mound face, its archivolt reveal and relief hood and balustrade, by day the ground floor's frames lifted, only blue glass taking the sky and the Mound's west faces warmed (waverley-balmoral-w42.ts); same assertion; was 326c95c3) */ /* re-pinned (Waverley wave 49 stack: floodgrade (the hotel's night flood base and tower shaft grade in the facade night program, outside the room and stone code; the lane left this pin stale, same value alone and combined with govstone, deckwear, roofglass, balmorsoot, cragscrub), deliberately; same assertion; was a6ceb807) */ /* re-pinned (Waverley wave 50 stack: balmorcourse (the facade's wBands course levels 12.78/16.48/20.08 are in the program text after dark too; the lane left this pin stale, same value alone and in the stack combined with deckfix, gussets, cragupper, lawnnight, govbrown), deliberately; same assertion; was 05e85e6b) */ /* re-pinned (Waverley wave 51 shopfronts, F1/F5 night deliberately: shop37's night block, outside the room and stone code, takes shopFrameW51/shopGlassW51 (the shops framed, the fascias warm lamp-lit boards with a lit sign panel, not saturated paint strips, the display glass warm as the hotel's rooms, the door glass dimmer); same assertion; was 640e851a) */ /* re-pinned again (Waverley wave 51 shopfronts pass 3, F1/F5 night deliberately: the doors and transoms by bay, the raised stallriser, the sign panels lit from a trough at their head, each shop's display its own level and warmth, shop37's masks with the held pixel size; same assertion; was 8bc8697d) */ /* re-pinned again (Waverley wave 51 shopfronts pass 3c, F1/F5 night deliberately: after dark the sign panel's paint takes no lamp light, so it is its trough light alone (shop 1's mottle); same assertion; was 05d81293) */ /* re-pinned again (Waverley wave 51 shopfronts pass 4, F1/F5 night deliberately: each sign body lit in its own day paint's colour times the trough light, not one cream; same assertion; was 27a52f97) */ /* re-pinned again (Waverley wave 51 shopfronts pass 5, F1/F5 night deliberately: the fifth shop paint a dark teal, was umber, so its lit sign is no longer the stone's hue; same assertion; was 002b4bf6) */ 'd1f5287c92b9e491ecdf3d439615fb26c75a5fe45451267a4fab6c5e5a1fbdcc');
  const sample = rooms(source);
  assert.deepEqual(sample(54, 21.3, .78), [0,0,0]);
  assert.deepEqual(sample(54, 23.0), [0,0,0]);
  assert.deepEqual(sample(54, 21.3, .45, 0), [0,0,0]);
  glow.setLevel(0);
  assert.equal(facade.material, material);
  assert.equal(material.customProgramCacheKey(), dayKey);
  assert.equal(fingerprint(), day);
  for (const state of ['clear', 'rain', 'fog', 'snow'] as const) {
    assert.equal(sha(JSON.stringify(remoteWeatherSnapshot('pt', state, true))), receipts[`pt/${state}`]);
  }
  assert.notEqual(sha(roomCode), '43c2be32dd1d1d6fe1aa7001080dcf4d2fb6d92d6774a017f0515ab36b9015e5', 'the scoped change is in the Balmoral night program');
});
