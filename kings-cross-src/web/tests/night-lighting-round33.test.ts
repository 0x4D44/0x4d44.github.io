import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import test, { after } from 'node:test';
import * as THREE from 'three';
import { createMaterials } from '../src/kxcentral.ts';
import { WIN_NIGHT_GLSL } from '../src/materials.ts';
import { lightWaverleyNight } from '../src/station-weather.ts';
import { buildWaverleyScene } from '../src/waverley-scene.ts';
import { createWaverleyGlow } from '../src/waverley-night.ts';
import { acesFilmic, toSrgb, type V3 } from './aces.ts';
import { Glsl, type Value } from './glsl.ts';
import receipts from './fixtures/remote-weather-322a72a3.json' with { type: 'json' };
import { remoteWeatherSnapshot } from './weather-isolation-snapshot.ts';

const city = buildWaverleyScene({ lighting: false });
const undo = lightWaverleyNight(city.group, .60);
const glow = createWaverleyGlow(city.group);
const facade = 'waverley-balmoral-facade';
const walls = 'waverley-building-walls';
const ashlar = 'waverley-building-ashlar';
const tops = 'waverley-building-tops';
const monuments = 'waverley-city-monuments';
const hash = (text: string) => createHash('sha256').update(text).digest('hex');
const luma = ([r, g, b]: readonly number[]) => .2126*r! + .7152*g! + .0722*b!;
const display = (rgb: readonly number[]) => toSrgb(acesFilmic(rgb as V3, 2.3)).map(c => c*255);
after(() => { glow.dispose(); undo(); city.dispose(); });

function mesh(name: string): THREE.Mesh<THREE.BufferGeometry, THREE.MeshLambertMaterial> {
  const found = city.group.getObjectByName(name);
  assert.ok(found instanceof THREE.Mesh, name);
  return found;
}
function shader(material: THREE.Material) {
  const lib = material instanceof THREE.MeshPhongMaterial ? THREE.ShaderLib.phong : THREE.ShaderLib.lambert;
  const source = { vertexShader: lib.vertexShader, fragmentShader: lib.fragmentShader, uniforms: {} };
  material.onBeforeCompile(source as never, undefined as never);
  return source;
}
function fingerprint(material: THREE.Material) {
  const { vertexShader, fragmentShader } = shader(material);
  return hash(vertexShader + fragmentShader + JSON.stringify(material.defines ?? {}));
}
function block(source: string, tag: string) {
  const start = source.indexOf(`// ${tag}-begin`);
  return start < 0 ? '' : source.slice(source.indexOf('\n', start), source.indexOf(`// ${tag}-end`, start)).replace(/^\s*#.*$/gm, '');
}
function evaluate(name: string, tag: string, vars: Record<string, Value>, span = [.03, .025]) {
  const source = shader(mesh(name).material).fragmentShader;
  const declarations = source.split('#include <common>')[1]!.split('#include')[0]!.replace(/^\s*#.*$/gm, '');
  const env = { vars: { totalEmissiveRadiance: [0, 0, 0], uStationLampLevel: 1, ...vars }, fns: { fwidth: () => span } };
  new Glsl(declarations).run(block(source, tag), env);
  return env.vars.totalEmissiveRadiance as number[];
}

test('Balmoral east-end patch has about half amber panes across five storeys and occupied ground arches', () => {
  glow.setLevel(1);
  const rows = [6.25, 10.50, 14.20, 17.80, 21.30];
  const base = new Glsl(WIN_NIGHT_GLSL);
  const material = mesh(facade).material;
  const hasRooms = !!block(shader(material).fragmentShader, 'balmoral-amber-rooms');
  function pane(bay: number, height: number, light = 1, u = .45) {
    if (!hasRooms) {
      const intensity = Number(material.defines!.WIN_GAIN);
      if (height < 8.7) return [0, 0, 0];
      return (base.call('winTile', [[bay+u, (height-8.7)/3.65], [.03, .025], .5, light,
        [.32,.68,.17,.77], [.60,0,.12,.1], 1], { vars: {} }) as number[]).map(value => value*intensity);
    }
    return evaluate(facade, 'balmoral-amber-rooms', {
      hotelHeight: height, vMapUv: [bay+u, (height+18)/43.5], uWinNight: light,
      sampledDiffuseColor: [.025,.032,.042,1],
    });
  }
  const patch = rows.map(height => [52,53,54,55].map(bay => pane(bay,height)));
  const lit = patch.flat().filter(rgb => luma(rgb) > .08);
  assert.ok(lit.length >= 9 && lit.length <= 11, `${lit.length}/20 windows`);
  assert.ok(patch.every(row => row.some(rgb => luma(rgb) > .08) && row.some(rgb => luma(rgb) < .005)));
  assert.ok(new Set(patch.map(row => row.map(rgb => + (luma(rgb) > .08)).join(''))).size >= 4);
  for (const rgb of lit.map(display)) {
    assert.ok(rgb[0]! - rgb[1]! > 12 && rgb[1]! - rgb[2]! > 22 && luma(rgb) < 235, rgb.join(', '));
  }
  assert.ok([52,53,54,55].some(bay => luma(pane(bay,2.15)) > .08));
  assert.deepEqual(pane(52,8.5), [0,0,0]);
  assert.deepEqual(pane(53,17.8,0), [0,0,0]);
  assert.deepEqual(pane(53,17.8,1,.78), [0,0,0]);
  assert.ok(patch[4]!.filter(rgb => luma(rgb) > .08).length >= 2, 'top floor has an occupied bay away from the corner');
});

test('Waverley night programs restore the original day materials and KX and Perth keep their main receipts', () => {
  const targets = [facade,walls,ashlar,tops,monuments].map(mesh);
  const materials = targets.map(target => target.material);
  glow.setLevel(0);
  const day = materials.map(fingerprint);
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
    // wave 21 re-pin (frontage tone): the Balmoral facade/paint/tower day programs take the day-only balmoralTone21 and the abutment's day lift (waverley-frontage-tone.ts, abutmentDayLift); their night programs keep main's bytes
    // wave 22 re-pin (frontage, F6/F1 deliberately): the Balmoral facade's day program (after the glow's round trip) takes the day-only balmoralFacade22 (graded stains, contact shadows; waverley-frontage-tone.ts); its night program keeps main's bytes; same assertion (was b33ab894)
    /* re-pinned (Waverley wave 16 material, F6/F2 deliberately: the Balmoral facade day program: the street fronts grey toward their luma before the tint, and a course-by-course tone on them; same assertion; was 415914ca) */ /* re-pinned (Waverley wave 18 weathering, F6 deliberately: the Balmoral facade day program: the street fronts' soot and honey tint by day; same assertion; was 270cddbb) */ /* re-pinned (Waverley wave 19 weathering, F6 deliberately: the Balmoral facade day program: the bay-joint feather and the west face contrast, by day only; its night program is main's text; same assertion; was e2f7e0fc) */ /* re-pinned (Waverley wave 20 Balmoral, F6 deliberately: the Balmoral facade day program: the west face lighter and its soot taken further, the street fronts' lower floors warmer, by day only; its night program is main's text; same assertion; was ee6ee47e) */ /* wave 24 re-pin (frontage relief, F1/F6 deliberately: the Balmoral facade day program takes the day-only street-front cast shadows, balmoralFacade24, waverley-frontage-tone.ts / waverley-frontage.ts; its night program keeps main's bytes; same assertion; was b34efa9c) */ /* re-pinned (Waverley wave 24 crown2 on wave 24 relief, F6 deliberately: the Balmoral facade day program after the glow round trip: balmoralTone21's day-only tower west-face lift (BALMORAL_W21_TONE.towerWest) combined with the relief's day code; night bytes unchanged; same assertion; was 73d68fa1) */ /* wave 25 re-pin (Balmoral lead, F1/F6 deliberately: the Balmoral facade day program takes balmoralFacade25 (the Mound faces' graded soot, the street fronts' window reveals) and wave 24's deeper cast shadows; day only, its night program keeps its bytes; same assertion; was 10ae0bf4) */ /* wave 26 frontage re-pin (F1/F6 deliberately: the Balmoral day programs take balmoralWarm26 and frontagePaint26 and balmoralFacade25's heavier soot and deeper reveals, waverley-frontage-tone.ts; day only, the night bytes keep theirs; same assertion; was 906760f7) */ /* re-pinned (Waverley wave 27 frontage, F6 deliberately: the Balmoral facade day program takes the day-only balmoralStone27 (the street fronts grey-brown, the stone mottled; waverley-frontage-tone.ts); day only, the night bytes keep theirs; same assertion; was 2cff1b67) */ /* re-pinned (Waverley wave 27 frontage pass 2, F6 deliberately: balmoralStone27's Mound lift 1.5, was 1.06 (the Mound walls toward R-wv2-b's median); day only; same assertion; was 5966e2a5) */ /* re-pinned (Waverley wave 28 frontage, F6/F1 deliberately: the Balmoral day programs take the day-only balmoralStone28, gables, streaks, bays, soffits; night bytes unchanged; same assertion; was b7153f57; pass 4, the streaks off the even pitch, was 4b34a2d3; pass 4d, the bays faded out far off, was 7b68e6bc; pass 4e, the bays kept in the Mound view, was bac4475d) *//* re-pinned (Waverley wave 29 frontage, F6/F1/F2 deliberately: the Balmoral facade and frontage paint day programs take the day-only balmoralStone29 (pass 6: its mid-tone hue and warm bands) (waverley-frontage-tone.ts); night programs unchanged; same assertion; was 45c5f6bb) */ /* re-pinned (Waverley wave 30 frontage, F1/F6 deliberately: the Balmoral facade day program takes the day-only balmoralStone30 (shadow bands under the frieze, balcony and sills, soot streaks, bays parted, the Mound's splays) (waverley-frontage-tone.ts); night programs unchanged; same assertion; was a1ff8abb) */ /* re-pinned again (Waverley wave 30 frontage pass 5: the facade's shadow bands darken nearly neutral, not by wave 29's warm power; same assertion; was 5c432ad0) */ /* re-pinned (Waverley wave 31 frontage, F6/F1 deliberately: a Balmoral day program adds BALMORAL_W31 (the street fronts red-brown with bays and soot, a modillion row, the Mound's upper band greyer, its lower highlights held, the tower shaft red-brown), day-gated so the night programs keep their bytes; same assertion; was 12b16a6a) */ /* re-pinned (Waverley wave 31 frontage pass 4, F6 deliberately: a Balmoral day program: BALMORAL_W31's red-brown over the whole roofscape, the Mound's upper band lighter; day-gated; same assertion; was 4fc659df) */ /* re-pinned (Waverley wave 31 frontage pass 4b, F6 deliberately: a Balmoral day program: BALMORAL_W31's red-brown on the tower's own paint stonework, the clock stage; day-gated; same assertion; was 8ce41715) */ /* re-pinned (Waverley wave 33 frontage, F6 deliberately: BALMORAL_W32's street tint and block tone in the day program; same assertion; was f15745a4) */ /* re-pinned (Waverley wave 34 balmoral, F1/F2/F6 deliberately: the Balmoral day programs add BALMORAL_W34 / BALMORAL_DIAL_34; same assertion; was 1ea97e7d) */ /* re-pinned (Waverley wave 35 attic, F1/F6 deliberately: the Balmoral facade day program: sky glass and toned stone on the Mound; same assertion; was 956c18b7) */ /* re-pinned (Waverley wave 36 balmoral, F1/F6 deliberately: the Balmoral facade day program: balmoralStone36 (the Mound return toned) and the lighter cast shadows and bands; night bytes unchanged; same assertion; was f559ae4c) */ /* re-pinned (Waverley wave 37 balmoral, F1/F6 deliberately: balmoralStone37 in the Balmoral day programs (street fronts lifted, the Mound corner one ochre, shopfronts, the cap's seams) and the attic panes numbered in paintStone for the night; same assertion; was 6cad6aca) */ /* re-pinned (Waverley wave 37 balmoral landing fixes, F1/F6 deliberately: the shop fascias plain, the shops on every upright face of their bays, the corner turret's cap dark lead at night; same assertion; was cf9d92a1) */ /* re-pinned (Waverley wave 38 balmoral, F6/F1 deliberately: balmoralStone38 last in the Balmoral facade, paint and tower day programs (the street fronts the Mound's hue and saturation, the clock stage no paler than the body); the night programs take balmoralNight38 and the shop interiors; same assertion; was b39241e5) */ /* re-pinned (Waverley wave 39 balmoral, F6/F1 deliberately: balmoralStone39 last in the Balmoral facade, paint and tower day programs (the stone greyer storey by storey up to the gables, the south face sooted), the facade's reveal and glass window lists sized by storey; day-gated, night programs unchanged; same assertion; was 1f998baf) */ /* re-pinned (Waverley wave 40 forecourt, F6 deliberately: the Balmoral facade day program scales the street fronts' sky in the glass, BALMORAL_W40_GLASS; night programs unchanged; same assertion; was f8c5944f) */ /* re-pinned (Waverley wave 41 hotel, F1/F6 deliberately: balmoralHotel41 last in the Balmoral facade day program (the Mound face graded by storey, its gables lifted, the south face's bays shaded; the bay cheeks in the hotel paint); day-gated, night programs unchanged; same assertion; was 17c3589a) */ /* re-pinned again (Waverley wave 41 hotel pass 2, F1 deliberately: balmoralHotel41's bay cheeks lit stone, the recesses lighter, the lower floors' lift 1.25; day-gated; same assertion; was 04082818) */ /* re-pinned again (Waverley wave 41 hotel pass 3, F1/F6 deliberately: balmoralHotel41's cheek light held to the cheeks, the glass never lifted, the face lift eased; day-gated; same assertion; was 3487c60b) */ /* re-pinned (Waverley wave 42 balmoral, deliberately: the Balmoral facade's day and night programs redraw the street ground floor and the Mound's second and third floors (waverley-balmoral-w42.ts); by day the facade, tower and paint programs take the street fronts' red-brown, the facade the Mound's soot, the new glass's sky and the hold-offs on wave 34 and the contact shadows; after dark the paint's roofline spares the Mound gables' stone; same assertion; was 7cecd6c7) */ /* re-pinned (Waverley wave 42 balmoral pass 5, deliberately: the facade's upper-row redraw only near the Mound face, its archivolt reveal and relief hood and balustrade, by day the ground floor's frames lifted, only blue glass taking the sky and the Mound's west faces warmed (waverley-balmoral-w42.ts); same assertion; was f64ea42a) */ /* re-pinned (Waverley wave 42 balmoral pass 6, deliberately: the facade day program samples day textures for the redraws (uBalGround42Day, uBalUpper42Day); day only, the night programs keep their bytes; same assertion; was f21e20b0) */ /* re-pinned (Waverley wave 43 balmoral, deliberately: balmoralToneW43 last in the Balmoral facade, paint and tower day programs (the Mound face honey-buff, the street fronts redder, the ground-floor hoods in the wall's hue, the window heads' shadow), waverley-balmoral-w43.ts; day-gated, night programs unchanged; same assertion; was 3dc6ee99) */ /* re-pinned (Waverley wave 43 balmoral pass 2, deliberately: the facade day program's balmoralToneW43 shades the south bays' glass sky by position and holds the head shadow deeper; day-gated; same assertion; was 8fdd7771) */ /* re-pinned (Waverley wave 43 balmoral pass 3, deliberately: balmoralToneW43's Mound lift to ~140/125/104 (facade and paint day programs) and the storey heads' hard shadow bands (facade); day-gated; same assertion; was 473d8756) */ '51cdf66bc540c66126dcb6dec2d107a73a0ba8b3c8520055cc69608c2a054a28', /* re-pinned (Waverley wave 32 frontage, F6/F1 deliberately: the Balmoral day programs add the day-gated balmoralStone32 chunk; night bytes unchanged; same assertion; was bfdc7ac5) */ /* re-pinned (Waverley wave 41 stack: nbpiers and hotel combined, deliberately, after the hotel cheek fix; same assertion; was c85f9674) */
    // re-pinned W3 city round 2: the city walls, ashlar, slates and monuments' daylight programs gain CASTLE_AIR (waverley-city.ts castleAir, the Castle box's fog depth x0.35)
    // re-pinned W4 city: castleAir's 'fabric' kind adds the distance haze grade (waverley-city-ground.ts CITY_HAZE) to the walls', ashlar's, slates' and monuments' daylight programs
    // re-pinned W6 city pass 2: CITY_HAZE's grade moved past 2 km (from 2000 m, boost 0.75; pass 1's 250 m ghosted the 1 km landmarks, scorer W6 p1), which these programs inline
    // re-pinned W6 city (castle): the walls' program carries waverleyWindowLight's near-window dimming (waverley-night.ts WAVERLEY_NEAR_WINDOW)
    // re-pinned W6 rebase: both changes above land together, so these hashes are the combined programs
    // re-pinned W12 city (C5): the walls' and ashlar's day programs gain FABRIC_BOUNCE (waverley-city.ts fabricBounce, the sun's bounce on
    // their shaded side outside the Castle's and the Governor's House boxes), a deliberate daylight change; the slates and monuments are
    // unchanged; same assertion; before it, walls bb507a38, ashlar 87df558b
    // re-pinned W20 city (C5): the walls' day program gains FACADE_WINDOWS (waverley-city.ts facadeWindowMaterial: each far face's
    // window size, lots and glass tone, a UV remap past 110-170 m), a deliberate daylight change; the ashlar, slates and monuments are
    // unchanged; same assertion; before it, walls bb14a738
    // re-pinned W22/W23 city (C5): the far-face variation (blind bays, paired windows, tall floor; wave 22 values 2f235a2e,
    // 0a41b3e4, 57ed5906) is withdrawn by the wave 23 brief (waverley-w22-fabric-p3-cmp-s2-score.md HOLD); the remap is BASE's but for
    // one kept line, a ribbon-glazed face (MODERN_GLASS) exempt from the lot's shrink, a deliberate daylight change for the d2 offices
    // only; the ashlar, slates and monuments are unchanged; same assertion; before it, walls d0400bfc
    // re-pinned W26 city (C5): the walls' day program gains FACADE_AGE (waverley-city.ts FACADE_AGE_GLSL: near sash patterns, per-window
    // glass and blinds fading to the map's far off, graded soot), a deliberate daylight change; the ashlar, slates and monuments are
    // unchanged; same assertion; before it, walls 7390a338 (pass 1: 5d2110d9; pass 2 adds the far blocked bays and lifts the near glass, bf350f61; pass 2b lifts it again, 8da66ff5; pass 3 darkens the glass on sooty faces and softens the blinds, 190758e3; pass 3b keeps that off the near drawn sashes)
    // re-pinned W27 city fabric (C5): the walls' day program gains STRING_COURSES (cill courses, a ground-floor band over channelled
    // ashlar, a lit cornice; waverley-city.ts STRING_COURSES_GLSL), a deliberate daylight change, the night code untouched; same
    // assertion; before it, walls beba5376 (pass 1: 0db562a1; pass 2 broadens and brightens the bands and dresses every face, 72799eb8; pass 3 picks the dressing per block and makes the lintel course a light stone over the heads, 4b812598; pass 3b thins and lightens the course shadows, a32dbb6b; pass 4 adds WINDOW_GROUPS, far-off windows set in pairs or threes per block)
    // re-pinned W28 city fabric (C5): WINDOW_GROUPS slides a group's windows further far off (WINDOW_GROUPS.far, the ridge at 250-450 m
    // and beyond) and groups more blocks, a deliberate daylight change to the walls' program, the night code untouched; same assertion;
    // before it, walls dfd5ecf8
    /* re-pinned (Waverley wave 29 gardens, C6 deliberately: castleAir's day-only Castle lift (waverley-city.ts CASTLE_DAY_LIFT, inside the Castle's box, gated on the key light) enters every castleAir day program; the night output is unchanged; same assertion; was 16e50ab4) */ // re-pinned (wave 29 landing stack, lead): fabric's ATTIC_GLSL (walls 3644998a alone) and gardens' Castle day lift (2c0d015c alone) both enter the walls' day program; combined digest; night code untouched; same assertion
    // re-pinned W35 city fabric: the walls' program carries waverleyWindowLight's near sash bars and warm rooms (waverley-night.ts
    // WAVERLEY_SASH_LIGHT), run only where uWinNight > 0.003, so the day's output is unchanged; the other four programs did not move;
    // same assertion; before it, walls 2fe96a90
    /* re-pinned (Waverley wave 29 gardens, C6 deliberately: castleAir's day-only Castle lift (waverley-city.ts CASTLE_DAY_LIFT, inside the Castle's box, gated on the key light) enters every castleAir day program; the night output is unchanged; same assertion; was 16e50ab4) */ /* re-pinned (Waverley wave 36 oldtown, C5 deliberately: the walls' program: fabricBounce adds OLD_TOWN_BOUNCE, the Old Town's extra share of the sun's bounce, by place and gated on the key light being the sun; same assertion; was 9f87db16) */ /* re-pinned (Waverley wave 37 oldtown, C5 deliberately: the walls' day program: fabricSoot (FABRIC_SOOT) turns the stone from buff toward grey-brown at the same luma, gated on the key light being the sun, so night output is unchanged; same assertion; was 9422400d) */ /* re-pinned (Waverley wave 37 oldtown pass 2b, C5 deliberately: the walls' day program also gains WINDOW_MIX (far windows' glass tone window by window, day only); night output unchanged; same assertion; was 4f39f756) */ 
    /* re-pinned (Waverley wave 39 fabric, C5 deliberately: the walls' program gains WAVERLEY_W39_WALLS_GLSL (waverley-w39-fabric.ts: a far face's cornice line and the far blocks' weathering grades, gated by pixel footprint and distance); same assertion; was 262fd429) */
    /* re-pinned (Waverley wave 39 fabric pass 4, lead ruling: FACADE_AGE_GLSL's ageTop reads the face's top over the stone tile (storeys), so the W26/W27 head cornice, soot and drips draw; same assertion; was fc55af2f) */
    /* re-pinned (Waverley wave 39 fabric pass 4c, w39 fabric p1 landing score: the head's soot band 0.5-2 storeys deep by block (FACADE_AGE_GLSL ageCor); same assertion; was e5619b90) */ /* re-pinned (Waverley wave 40 fabric, C5 deliberately: the walls' program gains the stone grade (w40Stone: the shade's sky fill in the stone's own colour, each far block's hue pulled along the photo's line and held 17-33 deg, its saturation scaled about its own, the Old Town darker) (waverley-fabric-w40.ts), on the lit diffuse by day past 120-260 m, gated off under a night sun; same assertion; was 353cc3b6) */ /* re-pinned (Waverley wave 41 fabric, C5 deliberately: the walls' program gains the far blocks' own bay pitch and storey height before the remap (waverleyW41PitchGlsl, FACADE_WINDOWS_GLSL #undefs its macro), and the stone grade's hue band and saturation scale move (WAVERLEY_W40_STONE) (waverley-fabric-w41.ts); same assertion; was 70951da3) */ /* re-pinned (Waverley wave 41 fabric pass 4: the stone grade back on BASE's hue bands, its variety on a yellow-to-grey axis (honey blocks, greyMin); same assertion; was 54d849c1) */ /* re-pinned (Waverley wave 41 fabric pass 4b: the stone grade's saturation held under satMax, satK .95-1.8, by day only; same assertion; was 447113ee) */ /* re-pinned (Waverley wave 41 fabric pass 4c: honeyHue 33 to 30, by day only; same assertion; was 1accfebb) */ /* re-pinned (Waverley wave 42 oldtown, C5 deliberately: the walls' program gains the day-only w42Stone block (waverley-oldtown-w42.ts: each far block's stone its own value and a soot or honey tint); gated on the key light, the night output is unchanged; same assertion; was c0a5858a) */ /* re-pinned (Waverley wave 42 oldtown pass 3, landing scorer p1's asks: the w42 block's constants (tint pull .3, lift 1.22 under a ceiling, roof spread .6-1.75 and flat .72-1.2) and, in the walls', the day-only denser bays (WAVERLEY_W42_BAYS); night output unchanged; same assertion; was efda9269) */ /* re-pinned (Waverley wave 43 fabric, C5 deliberately: the walls' program gains the day-only w43 slab block (waverley-fabric-w43.ts: way/62065007's windows each a blind, raised sash or own glass value, its storeys their own stone, in its footprint's box and near only); gated on the key light, the night output is unchanged; same assertion; was 9b010710) */ 'f9e6103a9e2967b4425371e10ddae7202928b74e8df65da031d168712579830a',
    /* re-pinned (Waverley wave 29 gardens, C6 deliberately: castleAir's day-only Castle lift (waverley-city.ts CASTLE_DAY_LIFT, inside the Castle's box, gated on the key light) enters every castleAir day program; the night output is unchanged; same assertion; was c34d3143) */ /* re-pinned (Waverley wave 36 oldtown, C5 deliberately: the ashlar's program: fabricBounce adds OLD_TOWN_BOUNCE, the Old Town's extra share of the sun's bounce, by place and gated on the key light being the sun; same assertion; was 01eccb3a) */ /* re-pinned (Waverley wave 37 oldtown, C5 deliberately: the ashlar' day program: fabricSoot (FABRIC_SOOT) turns the stone from buff toward grey-brown at the same luma, gated on the key light being the sun, so night output is unchanged; same assertion; was 435522bb) */ /* re-pinned (Waverley wave 37 oldtown pass 2b, C5 deliberately: the ashlar's program text also carries WINDOW_MIX, compiled out (no FABRIC_LOT); night output unchanged; same assertion; was bfc41427) */ /* re-pinned (Waverley wave 40 fabric, C5 deliberately: the ashlar' program gains the stone grade (w40Stone: the shade's sky fill in the stone's own colour, each far block's hue pulled along the photo's line and held 17-33 deg, its saturation scaled about its own, the Old Town darker) (waverley-fabric-w40.ts), on the lit diffuse by day past 120-260 m, gated off under a night sun; same assertion; was 0c8bd7c1) */ /* re-pinned (Waverley wave 41 fabric, C5 deliberately: the ashlar's stone grade: its hue band and saturation scale move (WAVERLEY_W40_STONE), by day only (waverley-fabric-w41.ts); same assertion; was 3f6bdb23) */ /* re-pinned (Waverley wave 41 fabric pass 4: the stone grade back on BASE's hue bands, its variety on a yellow-to-grey axis (honey blocks, greyMin), by day only; same assertion; was d66efd07) */ /* re-pinned (Waverley wave 41 fabric pass 4b: the stone grade's saturation held under satMax, satK .95-1.8, by day only; same assertion; was 70887f6a) */ /* re-pinned (Waverley wave 41 fabric pass 4c: honeyHue 33 to 30, by day only; same assertion; was bec41c06) */ /* re-pinned (Waverley wave 42 oldtown, C5 deliberately: the plain walls' program gains the day-only w42Stone block (waverley-oldtown-w42.ts: each far block's stone its own value and a soot or honey tint); gated on the key light, the night output is unchanged; same assertion; was 9c262bc4) */ /* re-pinned (Waverley wave 42 oldtown pass 3, landing scorer p1's asks: the w42 block's constants (tint pull .3, lift 1.22 under a ceiling, roof spread .6-1.75 and flat .72-1.2) and, in the walls', the day-only denser bays (WAVERLEY_W42_BAYS); night output unchanged; same assertion; was b166639a) */ 'cc0fa3023a1a0ad10a6e986822168a8ddeba69b9a87f3eda8060fe22c0a8dcb9',
    /* re-pinned (Waverley wave 29 gardens, C6 deliberately: castleAir's day-only Castle lift (waverley-city.ts CASTLE_DAY_LIFT, inside the Castle's box, gated on the key light) enters every castleAir day program; the night output is unchanged; same assertion; was 87df558b) */ /* re-pinned (Waverley wave 36 oldtown, C5 deliberately: the slates' program: SLATE_FAR eases the far slates to the map's mean (night too, a texture change only) and OLD_TOWN_SLATE lifts the Old Town's slopes by day, gated on the key light being the sun; same assertion; was d6ab98eb) */ /* re-pinned (Waverley wave 37 oldtown pass 2b, C5 deliberately: the slates' day program gains ROOF_FURNITURE (rooflights and plant on flat roofs, day only); night output unchanged; same assertion; was 5864451f) */ /* re-pinned (Waverley wave 40 fabric, C5 deliberately: the slates' program gains the per-roof value (w40Roofs) (waverley-fabric-w40.ts), on the lit diffuse by day past 120-260 m, gated off under a night sun; same assertion; was a52f5017) */ /* re-pinned (Waverley wave 41 fabric, C5 deliberately: the slates' program gains each roof's own draw (the w41RoofKey attribute) and the per-roof value and slate tint (w41Roofs), by day only (waverley-fabric-w41.ts); same assertion; was 964e31cf) */ /* re-pinned (Waverley wave 41 fabric pass 4: the roof tints blue-grey and purple-grey only, by day only; same assertion; was 17bbf6db) */ /* re-pinned (Waverley wave 42 oldtown, C5 deliberately: the slates' program gains the day-only w42Roofs block (waverley-oldtown-w42.ts: each far roof its own value (flat roofs a narrower, darker spread)); gated on the key light, the night output is unchanged; same assertion; was 21691ccc) */ /* re-pinned (Waverley wave 42 oldtown pass 3, landing scorer p1's asks: the w42 block's constants (tint pull .3, lift 1.22 under a ceiling, roof spread .6-1.75 and flat .72-1.2) and, in the walls', the day-only denser bays (WAVERLEY_W42_BAYS); night output unchanged; same assertion; was 37522b5d) */ '2e1077c11ff31280aacacd2d4c6929b213d789cd8ba26220d9c6b1401a954f77',
    // re-pinned (Waverley wave 17 Castle, C1: the monuments' day program adds the Castle's rubble courses (waverley-city.ts castleRubble),
    // inside the Castle's box only, so it changes deliberately; same assertion; before it, 87df558b like the tops)
    /* re-pinned (Waverley wave 29 gardens, C6 deliberately: castleAir's day-only Castle lift (waverley-city.ts CASTLE_DAY_LIFT, inside the Castle's box, gated on the key light) enters every castleAir day program; the night output is unchanged; same assertion; was c92849cb) */ /* re-pinned (Waverley wave 33 crag, C1 deliberately: the monuments' day program's Castle rubble adds a tone per course and a shadowed bed joint, faded with distance, and greyer stones (waverley-city.ts CASTLE_RUBBLE_FACE); same assertion; was 53405a31) */ 'c7f848497876cde9a2083aef9078352998154743ecee8e173f3eab264da07c46',
  ]);
  glow.setLevel(1);
  assert.match(shader(materials[0]!).fragmentShader, /balmoral-amber-rooms-begin/);
  glow.setLevel(0);
  assert.ok(targets.every((target,i) => target.material === materials[i]));
  assert.deepEqual(materials.map(fingerprint), day);
  const kx = createMaterials();
  try {
    const material = kx.table.timber;
    assert.equal(fingerprint(material), '996f504cb2d9e36754209f01a07f43891ba8a23888d566e0bd00cc5ce368aa65');
  } finally { kx.owned.forEach(material => material.dispose()); }
  for (const state of ['clear','rain','fog','snow'] as const) {
    assert.equal(hash(JSON.stringify(remoteWeatherSnapshot('pt',state,true))), receipts[`pt/${state}`]);
  }
});
