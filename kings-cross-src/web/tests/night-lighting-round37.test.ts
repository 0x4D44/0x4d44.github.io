import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import test, { after } from 'node:test';
import * as THREE from 'three';
import { NIGHT_EXPOSURE } from '../../core/daylight.ts';
import { rgb } from '../src/materials.ts';
import { lightWaverleyNight } from '../src/station-weather.ts';
import { BALMORAL_COLOURS, BALMORAL_LEVELS } from '../src/waverley-frontage-balmoral.ts';
import { createWaverleyGlow } from '../src/waverley-night.ts';
import { buildWaverleyScene } from '../src/waverley-scene.ts';
import { acesFilmic, toSrgb, type V3 } from './aces.ts';
import receipts from './fixtures/remote-weather-322a72a3.json' with { type: 'json' };
import { Glsl } from './glsl.ts';
import { remoteWeatherSnapshot } from './weather-isolation-snapshot.ts';

const scene = buildWaverleyScene({ lighting: false });
const undo = lightWaverleyNight(scene.group, .60);
const glow = createWaverleyGlow(scene.group);
const frontage = scene.group.getObjectByName('waverley-frontage')!;
const base = frontage.userData.frontage.P as number;
const facade = frontage.getObjectByName('waverley-balmoral-facade') as THREE.Mesh;
const structure = frontage.getObjectByName('waverley-frontage-structure') as THREE.Mesh;
const materials = [facade, structure].map(mesh => mesh.material as THREE.MeshLambertMaterial);
const glsl = new Glsl('');
const sha = (text: string) => createHash('sha256').update(text).digest('hex');
const luma = ([r, g, b]: readonly number[]) => .2126*r! + .7152*g! + .0722*b!;
const display = (rgb: number[]) => toSrgb(acesFilmic(rgb as unknown as V3, NIGHT_EXPOSURE)).map(c => c*255);
after(() => { glow.dispose(); undo(); scene.dispose(); });

function shader(material: THREE.Material) {
  const { vertexShader, fragmentShader } = THREE.ShaderLib.lambert;
  const source = { vertexShader, fragmentShader, uniforms: {} };
  material.onBeforeCompile(source as never, undefined as never);
  return source;
}

function block(source: string, tag: string) {
  return source.split(`// ${tag}-begin`)[1]!.split(`// ${tag}-end`)[0]!;
}

const trimColours = { ...BALMORAL_COLOURS, roofDeck: 0xffffff, chimneyPot: 0x8a6a52 };

function trim(source: string) {
  const evaluate = glsl.snippet(block(source, 'balmoral-trim'));
  return (x: number, z: number, height: number, colour: keyof typeof trimColours,
    normal = [.96, 0, -.27], uv = [0, 0], level = 1) => {
    const albedo = rgb(trimColours[colour]);
    const vars = { vStationLampWorld: [x, base+height, z], vStationLampNormal: normal,
      diffuseColor: [...albedo, 1], vColor: [...albedo], vBalmoralTrimUv: uv,
      // wave 16 material: the trim reads the paint's paintStone varying near the tower (stacks marked in y); these samples are unmarked
      vPaintStone: [0, 0],
      uStationLampLevel: level, totalEmissiveRadiance: [0, 0, 0] };
    evaluate({ vars });
    return display(vars.totalEmissiveRadiance.map((c, i) => c+albedo[i]!*.025));
  };
}

function stone(source: string) {
  const wash = glsl.snippet(['balmoral-facade-wash', 'balmoral-bands', 'balmoral-body-uplight']
    .map(label => block(source, label)).join('\n'));
  const grade = glsl.snippet(block(source, 'balmoral-stone-grade') + block(source, 'balmoral-stone-diffuse')
    .replaceAll('reflectedLight.directDiffuse', 'direct').replaceAll('reflectedLight.indirectDiffuse', 'indirect'));
  return (height: number, x = 58, z = -132, albedo = [.41,.30,.21]) => {
    const vars = { vStationLampWorld: [x,base+height,z], hotelHeight: height, diffuseColor: [...albedo,1], uStationLampLevel: 1,
      totalEmissiveRadiance: [0,0,0], balmoralStoneEmission: [0,0,0],
      balmoralBuiltFlood: albedo.map((c,i) => c*[1,.82,.5][i]!*.08*(.5+.5*Math.exp(-(height+18)/30))),
      direct: albedo.map(c => c*.10), indirect: albedo.map(c => c*.12),
    };
    wash({ vars });
    vars.balmoralStoneEmission = [...vars.totalEmissiveRadiance];
    grade({ vars });
    return display(vars.totalEmissiveRadiance.map((c,i) => c+vars.balmoralBuiltFlood[i]!+vars.direct[i]!+vars.indirect[i]!));
  };
}

const round = (rgb: number[]) => rgb.map(c => Math.round(c));

test('Balmoral roof mass, chimneys and corner turret lead caps keep the round 37 silhouette', () => {
  glow.setLevel(1);
  const sample = trim(shader(materials[1]!).fragmentShader);
  const surfaces = {
    mansard: sample(80,-120,29.4,'slate',[.89,.3773,-.25]),
    // re-pinned (wave 5, F1: the mansard rose 2 m): the deck sampled at its built height, BALMORAL_LEVELS.mansard, not the old 31.5
    roofDeck: sample(70,-110,BALMORAL_LEVELS.mansard,'roofDeck',[0,1,0]),
    stack: sample(84,-103,36,'stone',[.96,0,-.27],[.5,.5]),
    chimneyCope: sample(84,-103,38.7,'cornice',[0,1,0],[.5,.5]),
    chimneyPot: sample(84,-103,39,'chimneyPot'),
    eastLead: sample(74,-136,28.5,'lead'),
    westLead: sample(26,-120,31.7,'lead'),
  };
  console.log('roof silhouette RGB', Object.fromEntries(Object.entries(surfaces).map(([name,rgb]) => [name,round(rgb)])));
  assert.ok(luma(surfaces.roofDeck) < 75); // this upward face has a white base and retains its sky fill
  assert.ok([surfaces.mansard, surfaces.stack, surfaces.chimneyCope, surfaces.chimneyPot,
    surfaces.eastLead, surfaces.westLead].every(surface => luma(surface) < 65));
});

function atticTrim(sample: ReturnType<typeof trim>) {
  const pixel = (...args: Parameters<typeof sample>) => round(sample(...args));
  return {
    cornice: pixel(77.065,-132.142,25.5,'cornice',[.96,0,-.27],[.5,.5]),
    pavilion: [25.9, 27.3, 28.28, 28.45, 32, 35.95].map(h => pixel(77.065,-132.142,h,'stone')),
    centre: pixel(84.127,-106.712,27.3,'stone'),
    centreEdge: pixel(87.127,-106.712,27.3,'stone'),
    dormer: pixel(81.5,-115,27.4,'stone',[.96,0,-.27],[.5,.5]),
    dormerPediment: pixel(81.5,-115,29.2,'roofDeck'),
    dormerPitch: pixel(81.5,-115,29.2,'slate',[.59,.7875,-.20]),
    pane: pixel(77,-132,28.1,'pane',[.96,0,-.27],[.5,.5]),
    eastDrum: pixel(74,-136,27.45,'stone',[.96,0,-.27],[.5,.5]),
    westDrum: pixel(26,-120,28.66,'stone'),
  };
}

function atticWall(sample: ReturnType<typeof stone>) {
  const heights = [22.2, 23.35, 23.75, 24.3, 25.4];
  return [[77.065,-132.142], [84.127,-106.712], [87.127,-106.712]].map(([x,z]) =>
    heights.map(height => sample(height, x, z)));
}

test('Balmoral cornice, gables up to the pediment tops, dormers and turret drums match main at night', () => {
  glow.setLevel(1);
  const sample = atticTrim(trim(shader(materials[1]!).fragmentShader));
  assert.deepEqual(sample, {
    // Waverley wave 3 re-pin: the warmer, pinker Balmoral stone and cornice albedo (BALMORAL_COLOURS) lift these by 1-4 levels.
    // Waverley wave 4 re-pin (F6, R-wv2-b at noon, the lead's 2026-11-29 pass-2 ruling): the buff-honey stone and lighter dressings
    // move these by 0-8 levels, mostly in blue.
    // Waverley wave 6 re-pin (F1 night, the frontage baseline: the gables and cornice were the brightest stone, a lit roof edge over a
    // dark wall): away from the corner turrets the attic keeps the graded roof beam, not the turrets' envelope, and the cornice lamp is a
    // quarter of its old strength, so these fall by about half; the turret drums are unchanged.
    // Waverley wave 7 re-pin (F6, F1: the walling a less grey, yellower honey, BALMORAL_COLOURS.stone 0xab9171 -> 0xb2966c, against
    // R-wv2-b's sunlit stone): the stone samples move by 0-3 levels, up in red and green, down in blue; the dressings are unchanged.
    // Waverley wave 8 re-pin (F6, frontage baseline 8b85c035: the saturated mustard stone, R-wv2-b's weathered grey-buff, stone 0xb2966c ->
    // 0xa48d74, dressings 0xd8c8a8 -> 0xd6ccb8): the stone samples move by 1-5 levels, down in red and green, up in blue. And (night, the
    // hot patch on the North Bridge corner turret) inside the corner turrets' envelope the lamps at half strength: the two drums fall
    // from luma ~178 and ~153 to ~132 and ~107, near the floodlit wall's level.
    // Waverley wave 10 re-pin (F1, F6, frontage baseline 9ae434f3: the off-white dressings read as painted trim; stone 0xa48d74 ->
    // 0xae9a7c, a lighter honey, dressings 0xd6ccb8 -> 0xc0ad8f, the same sandstone slightly lighter): the stone samples rise by 1-5
    // levels; the cornice, now the darker dressing, falls from [157,98,50] to [138,83,37]; the drums rise by up to 2.
    cornice: [138,83,37], pavilion: [[127,76,32],[107,65,28],[98,60,26],[96,59,26],[73,45,21],[40,33,31]],
    centre: [107,65,28], centreEdge: [107,65,28], dormer: [106,65,28], dormerPediment: [145,106,74],
    dormerPitch: [83,46,17], pane: [85,46,14], eastDrum: [183,126,59], westDrum: [156,101,45],
  });
});

// Re-pinned (Arthur 2026-11-28 23:12/23:15 ruling: graded floodlight replaces the uniform orange banding): no top-storey band; the top storeys fall off upward from the street pools, the pool's bay phase setting the level.
test('Balmoral top facade has the graded night falloff and cornice spill across the pavilion and central bay', () => {
  glow.setLevel(1);
  const sample = atticWall(stone(shader(materials[0]!).fragmentShader));
  assert.deepEqual(sample.map(row => row.map(round)), [
    // and (the lead's 2026-11-29 pass-2 ruling: the lit cornice spills smoothly down the top storey): it brightens smoothly toward the cornice
    // and re-pinned (wave 6, F1 night: the floodlight grades up the wall from the street, so the top storey is lit and falls off gently
    // to the cornice instead of brightening into a cornice band)
    // re-pinned (Waverley wave 16 material, F6 night: the body uplight in the shaft's buff-brown, not a saturated orange; the same
    // smooth falloff to the cornice)
    // re-pinned (Waverley wave 17 material pass 3, the w17 p2 HOLD score: the greyed walls pushed toward the trim's orange at night; the
    // same smooth falloff to the cornice; was [131,102,76] ... [116,91,67])
    [[134,101,72],[130,98,69],[126,96,68],[122,93,66],[118,91,64]],
    [[135,102,72],[130,99,70],[127,96,68],[122,93,66],[118,91,64]],
    [[133,101,71],[129,98,69],[126,96,68],[121,93,66],[118,90,64]],
  ]);
});

// Re-pinned (Arthur 2026-11-28 23:12/23:15 ruling: graded floodlight replaces the uniform orange banding): the slab's lower edge stays sharp; above it the storey falls off upward instead of ending in a second
// sharp edge, so the readings fall monotonically and the mid wall is a little brighter.
test('Balmoral balcony lighting is sharp at the slab and falls off up the storey', () => {
  glow.setLevel(1);
  const sample = stone(shader(materials[0]!).fragmentShader);
  const heights = [8.10, 8.48, 10.5, 11.96, 12.25, 14.2, 17.8, 21.3];
  const readings = heights.map(height => sample(height));
  const glass = [9.5, 10.5, 11.5].map(height => round(sample(height, 58, -132, [.025,.032,.042])));
  // re-pinned (wave 6, F1 night: the longer street-up grade lifts empty glass by 40% of what it gives the stone): a little lighter, still dark
  // re-pinned (Waverley wave 16 material, F6 night: the body uplight in the shaft's buff-brown, not a saturated orange; the glass stays dark)
  assert.deepEqual(glass, [[35,32,29], [18,14,14], [10,10,11]]);
  console.log('balcony and wall by height', heights.map((h, i) => [h, round(readings[i]!), Math.round(luma(readings[i]!))]));
  const [below, bottom, core, top, above, ...midWall] = readings.map(luma);
  // re-pinned (wave 6, F1 night: the brief's street-up grade lights the wall under and over the slab, so the slab stands 60 over the wall
  // below it, not 100, and the mid wall is lit, falling off steadily to the cornice rather than dark (under 46) with a cornice spill;
  // the head of the first-floor storey, 11.96 m, dips under the wall over it where the balcony wash has run out)
  assert.ok(bottom! - below! > 60);
  assert.ok(bottom! > core! && core! > top! && above! > midWall[0]! && midWall[0]! > midWall[1]! && midWall[1]! > midWall[2]!);
  assert.ok(midWall.every(value => value < .75*bottom!));
  // re-pinned (Waverley wave 16 material, F6 night: the body uplight buff-brown; the mid wall falls off as before)
  // re-pinned (Waverley wave 17 material pass 3: the walls pushed toward the trim's orange at night; the mid wall falls off as before;
  // was [152,118,88], [142,111,83], [135,105,78])
  assert.deepEqual(readings.slice(-3).map(round), [[155,117,82], [145,110,78], [137,104,73]]);
  assert.ok(readings[2]![0]! - readings[2]![1]! > 48);
});

test('Balmoral bands and glazing stay below luma 245 with bright stone and pane samples', () => {
  glow.setLevel(1);
  const roof = trim(shader(materials[1]!).fragmentShader);
  const wall = stone(shader(materials[0]!).fragmentShader);
  const samples = [roof(84.127,-106.712,27.3,'stone'), roof(84.127,-106.712,25.5,'cornice'),
    roof(77,-132,28.1,'pane'), wall(24.3,84.127,-106.712,[.65,.57,.45]), wall(10.5,58,-132,[.65,.57,.45])];
  console.log('bright surfaces luma', samples.map(sample => Math.round(luma(sample))));
  assert.ok(samples.every(sample => luma(sample) <= 245));
  // Re-pinned (Arthur 2026-11-28 23:12/23:15 ruling: graded floodlight replaces the uniform orange banding): the first-floor stone at 10.5 m is two metres into the falloff over the balcony slab.
  assert.ok(luma(samples[4]!) > 150, 'bright balcony stone keeps a strong wash with headroom');
});

test('Balmoral changes activate only at night and restore the exact day and Perth receipts', () => {
  const fingerprint = (material: THREE.Material) => {
    const { vertexShader, fragmentShader } = shader(material);
    return sha(vertexShader + fragmentShader + JSON.stringify(material.defines ?? {}));
  };
  glow.setLevel(0);
  const day = materials.map(fingerprint);
  const keys = materials.map(material => material.customProgramCacheKey());
  assert.deepEqual(day, [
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
    // wave 21 re-pin (frontage tone): the Balmoral facade/tower day programs take the day-only balmoralTone21 (waverley-frontage-tone.ts); their night programs keep main's bytes (was 73884636)
    // wave 22 re-pin (frontage, F6/F1 deliberately): the Balmoral facade's day program (after the glow's round trip) takes the day-only balmoralFacade22 (graded stains, contact shadows; waverley-frontage-tone.ts); its night program keeps main's bytes; same assertion (was b33ab894)
    /* re-pinned (Waverley wave 16 material, F6/F2 deliberately: the Balmoral facade day program: the street fronts grey toward their luma before the tint, and a course-by-course tone on them; same assertion; was 415914ca) */ /* re-pinned (Waverley wave 18 weathering, F6 deliberately: the Balmoral facade day program: the street fronts' soot and honey tint by day; same assertion; was 270cddbb) */ /* re-pinned (Waverley wave 19 weathering, F6 deliberately: the Balmoral facade day program: the bay-joint feather and the west face contrast, by day only; its night program is main's text; same assertion; was e2f7e0fc) */ /* re-pinned (Waverley wave 20 Balmoral, F6 deliberately: the Balmoral facade day program: the west face lighter and its soot taken further, the street fronts' lower floors warmer, by day only; its night program is main's text; same assertion; was ee6ee47e) */ /* wave 24 re-pin (frontage relief, F1/F6 deliberately: the Balmoral facade day program takes the day-only street-front cast shadows, balmoralFacade24, waverley-frontage-tone.ts / waverley-frontage.ts; its night program keeps main's bytes; same assertion; was b34efa9c) */ /* re-pinned (Waverley wave 24 crown2 on wave 24 relief, F6 deliberately: the Balmoral facade day program after the glow round trip: balmoralTone21's day-only tower west-face lift (BALMORAL_W21_TONE.towerWest) combined with the relief's day code; night bytes unchanged; same assertion; was 73d68fa1) */ /* wave 25 re-pin (Balmoral lead, F1/F6 deliberately: the Balmoral facade day program takes balmoralFacade25 (the Mound faces' graded soot, the street fronts' window reveals) and wave 24's deeper cast shadows; day only, its night program keeps its bytes; same assertion; was 10ae0bf4) */ /* wave 26 frontage re-pin (F1/F6 deliberately: the Balmoral day programs take balmoralWarm26 and frontagePaint26 and balmoralFacade25's heavier soot and deeper reveals, waverley-frontage-tone.ts; day only, the night bytes keep theirs; same assertion; was 906760f7) */ /* re-pinned (Waverley wave 27 frontage, F6 deliberately: the Balmoral facade day program takes the day-only balmoralStone27 (the street fronts grey-brown, the stone mottled; waverley-frontage-tone.ts); day only, the night bytes keep theirs; same assertion; was 2cff1b67) */ /* re-pinned (Waverley wave 27 frontage pass 2, F6 deliberately: balmoralStone27's Mound lift 1.5, was 1.06 (the Mound walls toward R-wv2-b's median); day only; same assertion; was 5966e2a5) */ /* re-pinned (Waverley wave 28 frontage, F6/F1 deliberately: the Balmoral day programs take the day-only balmoralStone28, gables, streaks, bays, soffits; night bytes unchanged; same assertion; was b7153f57; pass 4, the streaks off the even pitch, was 4b34a2d3; pass 4d, the bays faded out far off, was 7b68e6bc; pass 4e, the bays kept in the Mound view, was bac4475d) *//* re-pinned (Waverley wave 29 frontage, F6/F1/F2 deliberately: the Balmoral facade and frontage paint day programs take the day-only balmoralStone29 (pass 6: its mid-tone hue and warm bands) (waverley-frontage-tone.ts); night programs unchanged; same assertion; was 45c5f6bb) */ /* re-pinned (Waverley wave 30 frontage, F1/F6 deliberately: the Balmoral facade day program takes the day-only balmoralStone30 (shadow bands under the frieze, balcony and sills, soot streaks, bays parted, the Mound's splays) (waverley-frontage-tone.ts); night programs unchanged; same assertion; was a1ff8abb) */ /* re-pinned again (Waverley wave 30 frontage pass 5: the facade's shadow bands darken nearly neutral, not by wave 29's warm power; same assertion; was 5c432ad0) */ /* re-pinned (Waverley wave 31 frontage, F6/F1 deliberately: a Balmoral day program adds BALMORAL_W31 (the street fronts red-brown with bays and soot, a modillion row, the Mound's upper band greyer, its lower highlights held, the tower shaft red-brown), day-gated so the night programs keep their bytes; same assertion; was 12b16a6a) */ /* re-pinned (Waverley wave 31 frontage pass 4, F6 deliberately: a Balmoral day program: BALMORAL_W31's red-brown over the whole roofscape, the Mound's upper band lighter; day-gated; same assertion; was 4fc659df) */ /* re-pinned (Waverley wave 31 frontage pass 4b, F6 deliberately: a Balmoral day program: BALMORAL_W31's red-brown on the tower's own paint stonework, the clock stage; day-gated; same assertion; was 8ce41715) */ /* re-pinned (Waverley wave 33 frontage, F6 deliberately: BALMORAL_W32's street tint and block tone in the day program; same assertion; was f15745a4) */ /* re-pinned (Waverley wave 34 balmoral, F1/F2/F6 deliberately: the Balmoral day programs add BALMORAL_W34 / BALMORAL_DIAL_34; same assertion; was 1ea97e7d) */ /* re-pinned (Waverley wave 35 attic, F1/F6 deliberately: the Balmoral facade day program: sky glass and toned stone on the Mound; same assertion; was 956c18b7) */ /* re-pinned (Waverley wave 36 balmoral, F1/F6 deliberately: the Balmoral facade day program: balmoralStone36 (the Mound return toned) and the lighter cast shadows and bands; night bytes unchanged; same assertion; was f559ae4c) */ /* re-pinned (Waverley wave 37 balmoral, F1/F6 deliberately: balmoralStone37 in the Balmoral day programs (street fronts lifted, the Mound corner one ochre, shopfronts, the cap's seams) and the attic panes numbered in paintStone for the night; same assertion; was 6cad6aca) */ /* re-pinned (Waverley wave 37 balmoral landing fixes, F1/F6 deliberately: the shop fascias plain, the shops on every upright face of their bays, the corner turret's cap dark lead at night; same assertion; was cf9d92a1) */ /* re-pinned (Waverley wave 38 balmoral, F6/F1 deliberately: balmoralStone38 last in the Balmoral facade, paint and tower day programs (the street fronts the Mound's hue and saturation, the clock stage no paler than the body); the night programs take balmoralNight38 and the shop interiors; same assertion; was b39241e5) */ /* re-pinned (Waverley wave 39 balmoral, F6/F1 deliberately: balmoralStone39 last in the Balmoral facade, paint and tower day programs (the stone greyer storey by storey up to the gables, the south face sooted), the facade's reveal and glass window lists sized by storey; day-gated, night programs unchanged; same assertion; was 1f998baf) */ /* re-pinned (Waverley wave 40 forecourt, F6 deliberately: the Balmoral facade day program scales the street fronts' sky in the glass, BALMORAL_W40_GLASS; night programs unchanged; same assertion; was f8c5944f) */ /* re-pinned (Waverley wave 41 hotel, F1/F6 deliberately: balmoralHotel41 last in the Balmoral facade day program (the Mound face graded by storey, its gables lifted, the south face's bays shaded; the bay cheeks in the hotel paint); day-gated, night programs unchanged; same assertion; was 17c3589a) */ /* re-pinned again (Waverley wave 41 hotel pass 2, F1 deliberately: balmoralHotel41's bay cheeks lit stone, the recesses lighter, the lower floors' lift 1.25; day-gated; same assertion; was 04082818) */ /* re-pinned again (Waverley wave 41 hotel pass 3, F1/F6 deliberately: balmoralHotel41's cheek light held to the cheeks, the glass never lifted, the face lift eased; day-gated; same assertion; was 3487c60b) */ /* re-pinned (Waverley wave 42 balmoral, deliberately: the Balmoral facade's day and night programs redraw the street ground floor and the Mound's second and third floors (waverley-balmoral-w42.ts); by day the facade, tower and paint programs take the street fronts' red-brown, the facade the Mound's soot, the new glass's sky and the hold-offs on wave 34 and the contact shadows; after dark the paint's roofline spares the Mound gables' stone; same assertion; was 7cecd6c7) */ /* re-pinned (Waverley wave 42 balmoral pass 5, deliberately: the facade's upper-row redraw only near the Mound face, its archivolt reveal and relief hood and balustrade, by day the ground floor's frames lifted, only blue glass taking the sky and the Mound's west faces warmed (waverley-balmoral-w42.ts); same assertion; was f64ea42a) */ /* re-pinned (Waverley wave 42 balmoral pass 6, deliberately: the facade day program samples day textures for the redraws (uBalGround42Day, uBalUpper42Day); day only, the night programs keep their bytes; same assertion; was f21e20b0) */ /* re-pinned (Waverley wave 43 balmoral, deliberately: balmoralToneW43 last in the Balmoral facade, paint and tower day programs (the Mound face honey-buff, the street fronts redder, the ground-floor hoods in the wall's hue, the window heads' shadow), waverley-balmoral-w43.ts; day-gated, night programs unchanged; same assertion; was 3dc6ee99) */ /* re-pinned (Waverley wave 43 balmoral pass 2, deliberately: the facade day program's balmoralToneW43 shades the south bays' glass sky by position and holds the head shadow deeper; day-gated; same assertion; was 8fdd7771) */ /* re-pinned (Waverley wave 43 balmoral pass 3, deliberately: balmoralToneW43's Mound lift to ~140/125/104 (facade and paint day programs) and the storey heads' hard shadow bands (facade); day-gated; same assertion; was 473d8756) */ /* re-pinned (Waverley wave 44 balmoral, F1/F6 deliberately: the hotel's day programs take balmoral-tone-44, the street fronts' reveals, storey shadow bands and redder stone and the south bay fronts' shade, waverley-balmoral-w44.ts (pass 4: the south fronts at 0.55, the red eased to x1.01; pass 5: the bed mouldings in the walls' tint, the fronts eased far off); same assertion; was 51cdf66b) */ /* re-pinned (Waverley wave 45 balmoral, F1 deliberately: the Balmoral facade day program gains balmoralPedimentW45, every street window's first- and second-floor head painted as a pediment by day; same assertion; was f6a77b72) */ /* re-pinned (Waverley wave 46 balmoral, F1/F6 deliberately: the Balmoral facade day program gains balmoralSurroundW46, the street windows' raised architraves, sills and upper-floor aedicules and the graded soot, by day only; night bytes unchanged; same assertion; was a99f41b5) */ /* re-pinned (Waverley wave 47 soot, F1/F6 deliberately: the Balmoral facade day program's ashlar block tones fade out under an 8 px course (BALMORAL_W32.ashlar.fade) and the wave-46 soot's streak columns are 0.9 m (BALMORAL_W46_SOOT.cell); by day only, night bytes unchanged; same assertion; was 719525f2) */ /* re-pinned (Waverley wave 48 balmoraltone, F1/F6 deliberately: the Balmoral facade day program adds balmoralWeatherW48 (the street fronts' sill streaks 1.5x, broad weathering by bay and storey, the stone toward sooted brown; waverley-balmoral-w48.ts); by day only, night bytes unchanged; same assertion; was 0b4dcc8e) */ /* re-pinned (Waverley wave 49 balmorsoot, F6/F1 deliberately: the Balmoral facade day program adds the day-only balmoral-soot-49 chunk, soot under the street fronts' courses, the stone darker and greyer-brown, the ground floor darker; night bytes unchanged; same assertion; was 54c87032) */ /* re-pinned (Waverley wave 50 balmorcourse, F6/F1 deliberately: the Balmoral facade day program: the storey courses' films, stains and soffit shadows at the courses' own levels (12.78/16.48/20.08, were wave 7's 12.0/15.6/19.2) and the Mound faces' mottle and course soot (balmoralCourseW50); same assertion; was f455df9e) */ /* re-pinned (Waverley wave 51 shopfronts, F1 deliberately: shop37's day block in the Balmoral facade day program takes shopFrameW51/shopGlassW51 (each shop framed in its own paint, a recessed door bay, a sign panel and consoles; waverley-shopfronts-w51.ts); day-gated; same assertion; was 31dfc7ff) */ /* re-pinned again (Waverley wave 51 shopfronts pass 3, F1 deliberately: shopFrameW51/shopGlassW51 vary the door and transom by bay, raise the stallriser to 1.85 m, hold the edges' pixel size in its own and shop37's masks; day-gated; same assertion; was eac64d03) */ /* re-pinned again (Waverley wave 51 shopfronts pass 5, F1 deliberately: the fifth shop paint a dark teal, was umber (its lit sign read as the stone); same assertion; was 43eec975) */ /* re-pinned (Waverley wave 51 stack: balmorsun and shopfronts combined, deliberately; same assertion; was a5a4991d) */ /* re-pinned (Waverley wave 52 balmortone, F6/F1 deliberately: the Balmoral facade and frontage paint day programs take balmorToneW52 (the sunlit Mound faces weathered in broad warm patches, lower and greyer; the street fronts above the shops grey-brown; waverley-balmortone-w52.ts); day-gated, night bytes unchanged; same assertion; was c0fdea7d) */ /* re-pinned (Waverley wave 52 balmortone pass 3, F6/F1 deliberately: balmorToneW52 now tones the facade per pier and bay column and storey with soot runs, the paint per planar face and band, and the street fronts a neutral grey-brown; day-gated, night bytes unchanged; same assertion; was 2d27ec97) */ /* re-pinned (Waverley wave 52 balmortone pass 4, F6/F1 deliberately: balmorToneW52 keeps the Mound stone honey (no greying, chroma x1.12, warm darkening), softens and breaks the columns per stone block, and eases the soot toward a cap; day-gated, night bytes unchanged; same assertion; was 17a33c82) */ /* re-pinned (Waverley wave 52 balmortone pass 5, F6/F1 deliberately: balmorToneW52's honey eased (chroma x1.0, warm 1/1.03/1.2) and the darkest paint faces darkened without the warm term; day-gated, night bytes unchanged; same assertion; was 25327243) */ /* re-pinned (Waverley wave 53 eastfront, F6/F1 deliberately: eastFrontW53 after balmorToneW52 in the Balmoral day facade and paint programs: whole-bay weathering patches, the street fronts a browner soot, their projections paler (pass 5: the tile's dressings kept pale through the patches, the Mound patches deeper; pass 6: the street walls redder, the cornice stain eased, the facade program only); day-gated, night bytes unchanged; same assertion; was 84103e7f) */ /* re-pinned (wave 55 crown, F2, the owner's ruling of 2026-12-29: the Balmoral's clock stage and its ledges 1.2 m lower; same assertion; was 01ea6077) */ 'da836b541ae4dd7db685bf1e3a514ad83d91047f6eb773d4523aaf6cb3dfaf49', /* re-pinned (Waverley wave 32 frontage, F6/F1 deliberately: the Balmoral day programs add the day-gated balmoralStone32 chunk; night bytes unchanged; same assertion; was bfdc7ac5) */ /* re-pinned (Waverley wave 41 stack: nbpiers and hotel combined, deliberately, after the hotel cheek fix; same assertion; was c85f9674) */ /* re-pinned (Waverley wave 54 eastfront2, F6 deliberately: the Balmoral day facade program adds the day-gated eastFront2W54 block, the Mound's under-cornice soot (pass 2: no east-front tint); night bytes unchanged; same assertion; was c92fac18) */
    // wave 21 re-pin (frontage tone over Balmoral's): the frontage paint day program combines Balmoral's west-dressing tint with the day-only balmoralTone21 and the abutment's day lift; its night program keeps main's bytes (was 698171b7)
    // wave 22 re-pin (frontage, F1/F3/F6 deliberately): the frontage paint day program takes the day-only frontagePaint22 (graded slate, sooted attic, grey piers; waverley-frontage-tone.ts); its night program keeps main's bytes; same assertion (was d192e0fb)
    // re-pinned (Waverley wave 34 bridge, F4 deliberately: the frontage paint program takes bridgeWeatherW34, Waverley Bridge's weathered girder and jointed parapet; same assertion; was 1d6942c2)
    /* re-pinned (Waverley wave 16 material, F6/F2 deliberately: the frontage paint day program: the street fronts' rule greys the hotel stone toward its luma; same assertion; was 80875420) */ /* re-pinned again (Waverley wave 17 material on wave 17 form: both branches re-pinned this program; same assertion; was 154157cc) */ /* re-pinned (Waverley wave 18 weathering, F6 deliberately: the frontage paint day program: the honey street tint; same assertion; was 73040a2b) */ /* re-pinned again (Waverley wave 18 weathering, F6 deliberately: p3: the frontage paint day program takes the paint soot; same assertion; was a73960c6) */ /* re-pinned (Waverley wave 19 weathering, F6 deliberately: the frontage paint day program: banded, streaked soot above the cornice, by day only; same assertion; was 795a3a2d) */ /* re-pinned (Waverley wave 20 Balmoral, F6 deliberately: the frontage paint day program: the hotel stone on the west face lifted with its walls, by day only (the night paint program does not carry it); same assertion; was d19e0547) */ /* re-pinned (Waverley wave 21 Balmoral, F1 deliberately: the frontage paint day program: the west face's dressings, picked by their vertex colour, take a pale tint by day only (the night paint program does not carry it); same assertion; was 80cf7f24) */ /* wave 24 re-pin (frontage relief, F1/F6 deliberately: the Balmoral facade day program takes the day-only street-front cast shadows, balmoralFacade24, waverley-frontage-tone.ts / waverley-frontage.ts; its night program keeps main's bytes; same assertion; was afd7cdd7) */ /* re-pinned (Waverley wave 24 crown2 on wave 24 relief, F6 deliberately: the frontage paint day program after a night transition: balmoralTone21's day-only tower west-face lift (BALMORAL_W21_TONE.towerWest) combined with the relief's day code; night bytes unchanged; same assertion; was a7187b66) */ /* wave 25 re-pin (Balmoral lead, F1/F6 deliberately: the shared paint's day program takes frontagePaint25 (the lead a pale grey, the Mound faces' attic stone lifted), waverley-frontage-tone.ts; day only, its night program keeps its bytes; same assertion; was f75ac94e) */ /* wave 26 frontage re-pin (F1/F6 deliberately: the Balmoral day programs take balmoralWarm26 and frontagePaint26 and balmoralFacade25's heavier soot and deeper reveals, waverley-frontage-tone.ts; day only, the night bytes keep theirs; same assertion; was ed5236c0) */ /* re-pinned (Waverley wave 27 frontage, F6 deliberately: the frontage paint day program takes the day-only balmoralStone27 and frontageSlate27 (the far east-facing slate darker; waverley-frontage-tone.ts); day only, the night bytes keep theirs; same assertion; was 1b053e6a) */ /* re-pinned (Waverley wave 27 frontage pass 2, F6 deliberately: balmoralStone27's Mound lift 1.5, was 1.06 (the Mound walls toward R-wv2-b's median); day only; same assertion; was 3e32fdd8) */ /* re-pinned (Waverley wave 28 frontage, F6/F1 deliberately: the Balmoral day programs take the day-only balmoralStone28, gables, streaks, bays, soffits; night bytes unchanged; same assertion; was 5d8575c4; pass 4, the streaks off the even pitch, was 4120511e; pass 4b, the Mound volutes in the gables' tone, was c092c986; pass 4c, the volute tone on every face but the street fronts', was f2abdd05) *//* re-pinned (Waverley wave 29 frontage, F6/F1/F2 deliberately: the Balmoral facade and frontage paint day programs take the day-only balmoralStone29 (pass 6: its mid-tone hue and warm bands) (waverley-frontage-tone.ts); night programs unchanged; same assertion; was b7837eb3) */ /* re-pinned (Waverley wave 30 frontage, F1/F6 deliberately: the frontage paint day program takes the day-only balmoralStone30 (the cornice lip over its shaded frieze, long soot streaks, the Mound's upper storeys) (waverley-frontage-tone.ts); night programs unchanged; same assertion; was ece75967) */ /* re-pinned (Waverley wave 31 frontage, F6/F1 deliberately: a Balmoral day program adds BALMORAL_W31 (the street fronts red-brown with bays and soot, a modillion row, the Mound's upper band greyer, its lower highlights held, the tower shaft red-brown), day-gated so the night programs keep their bytes; same assertion; was 02140d19) */ /* re-pinned (Waverley wave 31 frontage pass 4, F6 deliberately: a Balmoral day program: BALMORAL_W31's red-brown over the whole roofscape, the Mound's upper band lighter; day-gated; same assertion; was de253385) */ /* re-pinned (Waverley wave 31 frontage pass 4b, F6 deliberately: a Balmoral day program: BALMORAL_W31's red-brown on the tower's own paint stonework, the clock stage; day-gated; same assertion; was 66c6591d) */ /* re-pinned (Waverley wave 33 frontage, F6 deliberately: BALMORAL_W32's street tint and block tone in the day program; same assertion; was c01cf34e) */ /* re-pinned (Waverley wave 34 balmoral, F1/F2/F6 deliberately: the Balmoral day programs add BALMORAL_W34 / BALMORAL_DIAL_34; same assertion; was 501e26c7) */ /* re-pinned (Waverley wave 35 attic, F1/F6 deliberately: the frontage paint day program adds balmoralStone35; same assertion; was c90571a2) */ /* re-pinned (Waverley wave 36 balmoral, F1/F6 deliberately: the frontage paint day program: balmoralStone36 (the Mound return, the North Bridge turret) and the lighter soffits and courses; night bytes unchanged; same assertion; was 3a451f2d) */ /* re-pinned (Waverley wave 36, F1+F3 deliberately: the frontage paint day program with the Balmoral stone block and the North Bridge parapet block together; same assertion; was b45e6a62) */ /* re-pinned (Waverley wave 37 balmoral, F1/F6 deliberately: balmoralStone37 in the Balmoral day programs (street fronts lifted, the Mound corner one ochre, shopfronts, the cap's seams) and the attic panes numbered in paintStone for the night; same assertion; was c428d3aa) */ /* re-pinned (Waverley wave 38 balmoral, F6/F1 deliberately: balmoralStone38 last in the Balmoral facade, paint and tower day programs (the street fronts the Mound's hue and saturation, the clock stage no paler than the body); the night programs take balmoralNight38 and the shop interiors; same assertion; was 6002262e) */ /* re-pinned (Waverley wave 39 balmoral, F6/F1 deliberately: balmoralStone39 last in the Balmoral facade, paint and tower day programs (the stone greyer storey by storey up to the gables, the south face sooted), the facade's reveal and glass window lists sized by storey; day-gated, night programs unchanged; same assertion; was 9a0794e8) */ /* re-pinned (Waverley wave 39 wbridge on wave 39 Balmoral, F4 deliberately: the frontage paint day program now carries both balmoralStone39 and the wbridge abutment, span-joint and band-stone blocks; same assertion; was a75bd566) */ /* re-pinned (Waverley wave 40 northbridge p1 fix: the ledge-top shade over each post's rings too, so the panel's top highlight stops at the frames; same assertion; was 1eb960f3) */ /* re-pinned (Waverley wave 40 northbridge on wave 39, F3/F6 deliberately: the frontage paint day program carries North Bridge's pier, rib and parapet blocks (waverley-bridges-w39.ts): posts whole at range and found on the front plane, the rib rows a pixel deep; day-gated, night programs unchanged; same assertion; was facfe872) */ /* re-pinned (Waverley wave 40 stack: wbridge + northbridge combined, deliberately: the frontage paint day program carries flangeW40 and the North Bridge w39 blocks together; same assertion; was 133ec88e) */ /* re-pinned (Waverley wave 41 nbpiers, F3 deliberately: the frontage paint day program carries North Bridge's w41 pier, rib and soffit blocks (waverley-nbpiers-w41.ts; pass 2, was 3b3777dd; pass 3, the webs graded up their depth, was 3d1e8a23; pass 4, the pier cores stoned, the shafts darker and streaked, the barrel darker to its crown, was 82845833); day-gated, night programs unchanged; same assertion; was fc3022ed) */ /* re-pinned (Waverley wave 42 balmoral, deliberately: the Balmoral facade's day and night programs redraw the street ground floor and the Mound's second and third floors (waverley-balmoral-w42.ts); by day the facade, tower and paint programs take the street fronts' red-brown, the facade the Mound's soot, the new glass's sky and the hold-offs on wave 34 and the contact shadows; after dark the paint's roofline spares the Mound gables' stone; same assertion; was 9bd57e00) */ /* re-pinned (Waverley wave 42 balmoral pass 5, deliberately: the facade's upper-row redraw only near the Mound face, its archivolt reveal and relief hood and balustrade, by day the ground floor's frames lifted, only blue glass taking the sky and the Mound's west faces warmed (waverley-balmoral-w42.ts); same assertion; was a0da746d) */ /* re-pinned (Waverley wave 42 stack: balmoral and nbridge combined, deliberately; same assertion; was be70217f) */ /* re-pinned (Waverley wave 43 balmoral, deliberately: balmoralToneW43 last in the Balmoral facade, paint and tower day programs (the Mound face honey-buff, the street fronts redder, the ground-floor hoods in the wall's hue, the window heads' shadow), waverley-balmoral-w43.ts; day-gated, night programs unchanged; same assertion; was 8b0e6352) */ /* re-pinned (Waverley wave 43 balmoral pass 3, deliberately: balmoralToneW43's Mound lift to ~140/125/104 (facade and paint day programs) and the storey heads' hard shadow bands (facade); day-gated; same assertion; was 385dce01) */ /* re-pinned (Waverley wave 43 stack: balmoral + nbridge combined, deliberately; same assertion; was fbd6e0f6) */ /* re-pinned (Waverley wave 44 balmoral, F1/F6 deliberately: the hotel's day programs take balmoral-tone-44, the street fronts' reveals, storey shadow bands and redder stone and the south bay fronts' shade, waverley-balmoral-w44.ts (pass 4: the south fronts at 0.55, the red eased to x1.01; pass 5: the bed mouldings in the walls' tint, the fronts eased far off); same assertion; was 5bc653c5) */ /* re-pinned (Waverley wave 48 pierface, F3 deliberately: the frontage structure's day paint adds the day-only north-pierface-w48 chunk, the North Bridge pier faces' channelled, sooted rustication; night bytes unchanged; same assertion; was 2139aba9) */ /* re-pinned (Waverley wave 49 balmorsoot, F6/F1 deliberately: the frontage paint day program adds the day-only balmoral-paint-soot-49 chunk, the street fronts' roofscape and relief stone darker and greyer-brown; night bytes unchanged; same assertion; was 5483a92a) */ /* re-pinned (Waverley wave 52 balmortone, F6/F1 deliberately: the Balmoral facade and frontage paint day programs take balmorToneW52 (the sunlit Mound faces weathered in broad warm patches, lower and greyer; the street fronts above the shops grey-brown; waverley-balmortone-w52.ts); day-gated, night bytes unchanged; same assertion; was 15575285) */ /* re-pinned (Waverley wave 52 balmortone pass 3, F6/F1 deliberately: balmorToneW52 now tones the facade per pier and bay column and storey with soot runs, the paint per planar face and band, and the street fronts a neutral grey-brown; day-gated, night bytes unchanged; same assertion; was a77941a8) */ /* re-pinned (Waverley wave 52 balmortone pass 4, F6/F1 deliberately: balmorToneW52 keeps the Mound stone honey (no greying, chroma x1.12, warm darkening), softens and breaks the columns per stone block, and eases the soot toward a cap; day-gated, night bytes unchanged; same assertion; was 7febd49f) */ /* re-pinned (Waverley wave 52 balmortone pass 5, F6/F1 deliberately: balmorToneW52's honey eased (chroma x1.0, warm 1/1.03/1.2) and the darkest paint faces darkened without the warm term; day-gated, night bytes unchanged; same assertion; was d1c77f97) */ /* re-pinned (Waverley wave 53 eastfront, F6/F1 deliberately: eastFrontW53 after balmorToneW52 in the Balmoral day facade and paint programs: whole-bay weathering patches, the street fronts a browner soot, their projections paler (pass 5: the tile's dressings kept pale through the patches, the Mound patches deeper); day-gated, night bytes unchanged; same assertion; was 1cc87184) */ /* re-pinned (Waverley wave 55 rockpier, F3 deliberately, the owner's ruling of 2026-12-29 on North Bridge's pier tops: the frontage paint day program carries the piers' raised cap heights; same assertion; was efcce5b3) */ /* re-pinned (Waverley wave 55 stack: rockpier and crown combined, deliberately; same assertion; was 5fd657f7) */ 'e6ab035798ab6d5eac280b402c49c5fc48ab65fcfcc7ed899eb03e27e300379a', // re-pinned wave 13 (F1, the canted Balmoral street bays widen the hotel facade's box the frontage paint's program carries as literals, x max 95.900 -> 96.032 and z min -143.500 -> -143.850; no shader logic changes; was 748de095); earlier: re-pinned wave 5 (F4, scorer w5-bridges p1): the frontage paint's day program adds the warm-key-only bridgeSun term (waverley-frontage.ts) /* re-pinned (Waverley wave 32 frontage, F6/F1 deliberately: the Balmoral day programs add the day-gated balmoralStone32 chunk; night bytes unchanged; same assertion; was fdb5a6f1) */ /* re-pinned (Waverley wave 41 stack: nbpiers and hotel combined, deliberately; same assertion; was 8394c7c7) */ /* re-pinned (Waverley wave 41 stack: nbpiers and hotel combined, deliberately, after the hotel cheek fix; same assertion; was 3d9543a7) */
  ]);
  glow.setLevel(.003);
  assert.deepEqual(materials.map(fingerprint), day);
  glow.setLevel(1);
  assert.ok(shader(materials[1]!).fragmentShader.includes('// balmoral-roofline-begin'), 'night uses the altered roofline');
  glow.setLevel(0);
  assert.deepEqual([facade.material, structure.material], materials);
  assert.deepEqual(materials.map(fingerprint), day);
  assert.deepEqual(materials.map(material => material.customProgramCacheKey()), keys);
  for (const state of ['clear', 'rain', 'fog', 'snow'] as const) {
    assert.equal(sha(JSON.stringify(remoteWeatherSnapshot('pt', state, true))), receipts[`pt/${state}`]);
  }
});

// Waverley wave 17 material pass 3 (the w17 material p2 HOLD score: by night the greyed street-front walls read grey-taupe, saturation
// 0.50-0.55, under the trim's orange at 0.62-0.67): the facade's graded washes pushed from their luma, so a greyed wall albedo comes out
// clearly more saturated than without the push, the same hue and about the same brightness
test('wave 17: the greyed wall stone at night takes the trim\'s saturation, not a grey-taupe', () => {
  glow.setLevel(1);
  const source = shader(materials[0]!).fragmentShader;
  const from = source.indexOf('vec3 stoneLit = stoneWash*balmoralStoneGrade;'), to = source.indexOf('(1.0-balconyBand);', from);
  const push = from >= 0 && to > from ? source.slice(from, to + '(1.0-balconyBand);'.length) : '';
  assert.ok(push.length > 40, 'the push is in the facade night program');
  const withPush = stone(source), without = stone(source.replace(push, ''));
  const hsv = ([r,g,b]: number[]) => { const hi = Math.max(r!,g!,b!), lo = Math.min(r!,g!,b!); return [(hi-lo)/hi, hi]; };
  for (const h of [4, 14.2, 17.8, 21.3]) {
    const a = without(h, 58, -132, [.30,.26,.22]), b = withPush(h, 58, -132, [.30,.26,.22]);
    assert.ok(hsv(b)[0]! > hsv(a)[0]! + .03, `more saturated at ${h} m: ${a} -> ${b}`);
    assert.ok(Math.abs(hsv(b)[1]! - hsv(a)[1]!) < 25, `about as bright at ${h} m`);
    assert.ok(b[0]! > b[1]! && b[1]! > b[2]!, 'still an orange-brown');
  }
});
