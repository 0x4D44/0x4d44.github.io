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
    // re-pinned again (Waverley wave 17 material, F6 night, the w16 material p3 score gap 3: the body's night saturation toward the shaft's;
    // the uplight 0.68,0.50,0.37 and the stone washes a quarter greyed; the same smooth falloff to the cornice)
    [[126,104,83],[123,100,80],[120,98,78],[116,94,74],[114,92,72]],
    [[127,104,83],[123,101,80],[120,98,78],[116,95,75],[114,92,72]],
    [[125,103,82],[122,100,79],[119,97,77],[116,94,74],[114,92,71]],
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
  // re-pinned again (Waverley wave 17 material, F6 night: the balcony storey's wash buff and the stone washes a quarter greyed; still dark)
  assert.deepEqual(glass, [[34,32,31], [17,15,15], [10,10,12]]);
  console.log('balcony and wall by height', heights.map((h, i) => [h, round(readings[i]!), Math.round(luma(readings[i]!))]));
  const [below, bottom, core, top, above, ...midWall] = readings.map(luma);
  // re-pinned (wave 6, F1 night: the brief's street-up grade lights the wall under and over the slab, so the slab stands 60 over the wall
  // below it, not 100, and the mid wall is lit, falling off steadily to the cornice rather than dark (under 46) with a cornice spill;
  // the head of the first-floor storey, 11.96 m, dips under the wall over it where the balcony wash has run out)
  assert.ok(bottom! - below! > 60);
  assert.ok(bottom! > core! && core! > top! && above! > midWall[0]! && midWall[0]! > midWall[1]! && midWall[1]! > midWall[2]!);
  assert.ok(midWall.every(value => value < .75*bottom!));
  // re-pinned (Waverley wave 16 material, F6 night: the body uplight buff-brown; the mid wall falls off as before)
  // re-pinned again (Waverley wave 17 material, F6 night: the stone washes a quarter greyed; the mid wall falls off as before)
  assert.deepEqual(readings.slice(-3).map(round), [[145,120,97], [136,112,90], [129,106,85]]);
  // re-pinned (Waverley wave 17 material, F6 night, the p3 score gap 3: the balcony storey's wash in the shaft's buff, 0.42,0.285,0.143, was
  // 0.64,0.23,0.028): the first-floor stone still red over green, by over 30 (was 48), MEASURED 34
  assert.ok(readings[2]![0]! - readings[2]![1]! > 30);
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
    /* re-pinned (Waverley wave 16 material, F6/F2 deliberately: the Balmoral facade day program: the street fronts grey toward their luma before the tint, and a course-by-course tone on them; same assertion; was 415914ca) */ '270cddbbddca3a141212639a46c2a8cb774e6f09d90f3b9ae456105ad5644aa7',
    /* re-pinned (Waverley wave 16 material, F6/F2 deliberately: the frontage paint day program: the street fronts' rule greys the hotel stone toward its luma; same assertion; was 80875420) */ '154157cce0b10ea5ce87bd1226589a211562e2a864a3c341ccbf22f23523f136', // re-pinned wave 13 (F1, the canted Balmoral street bays widen the hotel facade's box the frontage paint's program carries as literals, x max 95.900 -> 96.032 and z min -143.500 -> -143.850; no shader logic changes; was 748de095); earlier: re-pinned wave 5 (F4, scorer w5-bridges p1): the frontage paint's day program adds the warm-key-only bridgeSun term (waverley-frontage.ts)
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
