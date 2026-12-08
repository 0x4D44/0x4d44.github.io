import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import test, { after } from 'node:test';
import * as THREE from 'three';
import type { KxData } from '../../core/osm.ts';
import track from '../src/data/kx-track.json' with { type: 'json' };
import waverleyData from '../src/data/waverley-scene.json' with { type: 'json' };
import cameras from '../../tools/tests/frozen-waverley-cameras.json' with { type: 'json' };
import { createMaterials } from '../src/kxcentral.ts';
import { addLandmarks, type Landmarks } from '../src/landmarks.ts';
import { buildingNightMaterialsOf, cityMaterial, cityOfficeAtNight, FACADE_GLASS } from '../src/materials.ts';
import { createWaverleyWeather, lightWaverleyNight } from '../src/station-weather.ts';
import { createWaverleyGlow } from '../src/waverley-night.ts';
import { buildWaverleyScene } from '../src/waverley-scene.ts';
import { loadWaverleyScene } from '../src/waverley.ts';
import { acesFilmic, toSrgb, type V3 } from './aces.ts';
import { Glsl, Mat } from './glsl.ts';
import { remoteWeatherSnapshot } from './weather-isolation-snapshot.ts';
import expectedWeather from './fixtures/remote-weather-322a72a3.json' with { type: 'json' };

const luma = ([r, g, b]: readonly number[]) => .2126*r! + .7152*g! + .0722*b!;
const display = (rgb: V3) => toSrgb(acesFilmic(rgb, 2.3)).map(c => c*255);
const glsl = new Glsl('');
const matrix = new Mat(4, new THREE.Matrix4().toArray());
const digest = (data: string) => createHash('sha256').update(data).digest('hex');
const built = buildWaverleyScene({ lighting: false });
const undo = lightWaverleyNight(built.group, .60);
const glow = createWaverleyGlow(built.group);
glow.setLevel(1);
after(() => { glow.dispose(); undo(); built.dispose(); });

function mesh(root: THREE.Object3D, name: string): THREE.Mesh<THREE.BufferGeometry, THREE.Material> {
  const object = root.getObjectByName(name);
  assert.ok(object instanceof THREE.Mesh && !Array.isArray(object.material), name);
  return object;
}
function shader(material: THREE.Material) {
  const lib = material instanceof THREE.MeshBasicMaterial ? THREE.ShaderLib.basic
    : material instanceof THREE.MeshPhongMaterial ? THREE.ShaderLib.phong : THREE.ShaderLib.lambert;
  const { vertexShader, fragmentShader } = lib;
  const source = { vertexShader, fragmentShader, uniforms: {} };
  material.onBeforeCompile(source as never, undefined as never);
  return source;
}
function block(source: string, tag: string) {
  const start = source.indexOf(`// ${tag}-begin`);
  return start < 0 ? '' : source.slice(source.indexOf('\n', start), source.indexOf(`// ${tag}-end`, start)).replace(/^\s*#.*$/gm, '');
}
function fingerprint(material: THREE.Material) {
  const { vertexShader, fragmentShader } = shader(material);
  return digest(vertexShader + fragmentShader + JSON.stringify(material.defines ?? {}));
}

const facade = 'waverley-balmoral-facade';
const roof = 'waverley-mapped-roofs';
const structure = 'waverley-frontage-structure';
const castle = 'waverley-city-monuments';

test('Balmoral stone falls into warm shadow between the balcony and top cornice while occupied panes keep their light', () => {
  const source = shader(mesh(built.group, facade).material).fragmentShader;
  const base = built.group.getObjectByName('waverley-frontage')!.userData.frontage.P as number;
  function grade(height: number, albedo: V3, room: V3 = [0, 0, 0]) {
    const vars = {
      vStationLampWorld: [58, base + height, -132], diffuseColor: [...albedo, 1], hotelHeight: height,
      uStationLampLevel: 1, uWinNight: 1, totalEmissiveRadiance: [0, 0, 0],
      direct: albedo.map(c => c*.10), indirect: albedo.map(c => c*.12),
      balmoralBuiltFlood: albedo.map((c, i) => c*[1, .82, .5][i]!* .08*(.5+.5*Math.exp(-(height+18)/30))),
    };
    glsl.run(['balmoral-facade-wash', 'balmoral-bands', 'balmoral-body-uplight'].map(tag => block(source, tag)).join('\n'), { vars });
    const stone = [...vars.totalEmissiveRadiance];
    Object.assign(vars, {
      balmoralStoneEmission: stone, totalEmissiveRadiance: stone.map((c, i) => c+room[i]!),
    });
    const grade = block(source, 'balmoral-stone-grade') + block(source, 'balmoral-stone-diffuse');
    glsl.run(block(source, 'balmoral-room-contrast') + grade.replaceAll('reflectedLight.directDiffuse', 'direct')
      .replaceAll('reflectedLight.indirectDiffuse', 'indirect'), { vars });
    const channel = (i: number) => vars.totalEmissiveRadiance[i]! + vars.direct[i]! + vars.indirect[i]! + vars.balmoralBuiltFlood[i]!;
    return display([channel(0), channel(1), channel(2)]);
  }
  const albedo: V3 = [.41, .30, .21];
  const ground = grade(3.4, albedo), first = grade(8.7, albedo), body = grade(15.6, albedo);
  const texture = grade(15.6, [.33, .24, .16]), upper = grade(21.2, albedo), top = grade(24.3, albedo);
  const room = grade(15.6, [.022, .025, .031], [.36, .31, .24]);
  console.log('Balmoral estimated display luma', [ground, first, body, texture, upper, top, room].map(luma), 'body RGB', body);
  // Re-pinned (Arthur 2026-11-28 23:12/23:15 ruling: graded floodlight replaces the uniform orange banding): no top-storey band; the top storey is darker than the one under it.
  // Restored to the original (the lead's 2026-11-29 pass-2 ruling: the lit cornice spills smoothly down the top storey instead of a hard dark band): the top storey again sits over the one under it.
  // Re-pinned (wave 6, F1 night: the frontage baseline found this inverted, a lit roof edge over a dark wall; the brief: grade the floodlight
  // up from the street so the wall is lit and the roof edge is not the brightest thing): the body storeys stay under the lit balcony
  // storey, the top storey now under the one below it but over half the balcony storey (no warm-shadow trough, no cornice band).
  assert.ok(luma(body) < .75*luma(first) && luma(top) < luma(upper) && luma(top) > .5*luma(first));
  assert.ok(luma(body) > luma(texture)+5 && body[0]! > body[1]! && body[1]! > body[2]!);
  assert.ok(luma(room) > luma(body)+90);
});

// Re-pinned (Arthur 2026-11-28 23:12/23:15 ruling: graded floodlight replaces the violet wash).
test('the Balmoral crown adds its own warm floodlight above the clock stage', () => {
  const source = shader(mesh(built.group, structure).material).fragmentShader;
  const base = built.group.getObjectByName('waverley-frontage')!.userData.frontage.P as number;
  function cap(height: number) {
    const vars = { vStationLampWorld: [55, base+height, -126], diffuseColor: [.1, .1, .1, 1], totalEmissiveRadiance: [0, 0, 0], uStationLampLevel: 1 };
    glsl.run(block(source, 'balmoral-crown'), { vars });
    return vars.totalEmissiveRadiance;
  }
  const rgb = cap(54);
  console.log('Balmoral crown linear RGB', rgb);
  assert.ok(rgb[0]! > 1.55*rgb[2]! && luma(rgb) > .060361);
  assert.deepEqual(cap(47), [0, 0, 0]);
});

test('Castle masonry reads above Calton’s skyline while dense fog still extinguishes the wash', () => {
  const source = shader(mesh(built.group, castle).material).fragmentShader;
  function wash(x: number, z: number, fog = 0) {
    const vars = {
      vStationLampWorld: [x, 86, z], vStationLampNormal: [.64, -.15, -.75],
      diffuseColor: [.27, .25, .20, 1], totalEmissiveRadiance: [0, 0, 0],
      uStationLampLevel: 1, uStationLampFog: fog, fogNear: -17, fogFar: fog ? 220 : 2200, vFogDepth: 1160,
    };
    glsl.run(block(source, 'castle-wash'), { vars });
    return vars.totalEmissiveRadiance;
  }
  const stone = wash(-579, 380);
  console.log('Castle linear emission', stone, luma(stone));
  // round 7 (Waverley to 9): warm amber-white, no longer the cool white that read as snow (blue was over .70 of red)
  // Re-pinned 2026-11-30 (wave 16, C1 night; city scorer 1, 1e96ba5b: the floodlit walls "near-white and flat"): the curtains' wash is
  // graded up the wall and scaled under the day stone's lift (waverley-night.ts CASTLE_NIGHT_WALLS), so at y 86 m, near a summit
  // curtain's coping, it measures 0.078 where it was over 0.32; the floor drops to 0.07, the colour checks unchanged.
  // Re-pinned 2026-11-30 (wave 17, C1 night; city scorer, w16 castle p1: the battery and the curtain under the west range still "pale
  // cream and flat"): the monuments' Castle wash .38 -> .25 and the walls' fall 58-90 -> 40-82 m (top .35 -> .4), so at y 86 m it
  // measures about 0.054 where it was 0.078; the floor drops to 0.05, the colour checks unchanged.
  assert.ok(luma(stone) > .05 && stone[2]! < .70*stone[0]! && stone[2]! > .30*stone[0]!);
  assert.deepEqual(wash(-579, 380, 1), [0, 0, 0]);
  assert.deepEqual(wash(-500, 380), [0, 0, 0]);
});

async function weather(forced: 'clear' | 'fog') {
  const model = buildWaverleyScene({ lighting: false });
  const view = await loadWaverleyScene({
    modelLoader: async () => ({ buildWaverleyScene: () => model }), geometryLoader: async () => ({ default: waverleyData }),
  });
  const climate = createWaverleyWeather(view, { mode: 'forced', forced });
  const sky = view.scene.children.find(o => o instanceof THREE.Mesh && o.geometry.type === 'SphereGeometry') as THREE.Mesh;
  const update = (camera: THREE.PerspectiveCamera, hour: string, wallMs: number) =>
    climate.update({ camera, target: new THREE.Vector3(), timeMs: Date.parse(`2026-11-20T${hour}:00Z`), wallMs });
  return { view, sky, update, dispose() { climate.dispose(); view.dispose(); } };
}

function camera(view: keyof typeof cameras) {
  const spec = cameras[view];
  const cam = new THREE.PerspectiveCamera('fov' in spec ? spec.fov : 50, 1.6, .5, 9000);
  cam.position.fromArray(spec.pos);
  cam.lookAt(new THREE.Vector3().fromArray(spec.target));
  cam.updateMatrixWorld();
  return cam;
}

test('North Bridge and Calton see scattered interior roof light only along the unoccluded length of the fog ray', async () => {
  const local = await weather('fog');
  const bridge = camera('wv-roof-from-north-bridge'), hill = camera('wv-calton-hill-panorama');
  try {
    local.update(bridge, '22:30', 0);
    const source = shader(local.sky.material as THREE.Material).fragmentShader;
    const code = new Glsl(block(source, 'waverley-roof-air-functions'));
    function probe(cam: THREE.PerspectiveCamera, x: number, y: number, depth: number) {
      const ray = new THREE.Vector3((x+.5)/640-1, 1-(y+.5)/400, .5).unproject(cam).sub(cam.position).normalize();
      const vars = {
        cameraPosition: cam.position.toArray(),
        vWaverleyRoofAirWorld: ray.multiplyScalar(depth).add(cam.position).toArray(),
        uWaverleyRoofAir: 1, gl_FragColor: [.24, .21, .18, 1],
      };
      code.run(block(source, 'waverley-roof-air'), { vars });
      return 255*(luma(vars.gl_FragColor)-luma([.24, .21, .18]));
    }
    const north = probe(bridge, 635, 367, 498);
    const northSky = probe(bridge, 545, 310, 5200);
    const hillRoof = probe(hill, 388, 469, 393);
    const near = probe(bridge, 913, 519, 38);
    const occluded = probe(hill, 388, 469, 160);
    const hillSky = probe(hill, 675, 350, 5200);
    console.log('Projected fog glow display luma', { north, hillRoof, near, occluded, northSky, hillSky });
    assert.ok(north > 9 && hillRoof > 7);
    assert.ok(near < 1 && occluded < .1 && northSky < 1 && hillSky < 1);
    assert.ok(shader(mesh(local.view.scene, roof).material).fragmentShader.includes('waverley-roof-air-begin'));
  } finally { local.dispose(); }
});

test('Waverley roof fog switches on and off through weather while Waverley and London daylight fingerprints and Perth receipts match main', async () => {
  const local = await weather('fog');
  const cam = camera('wv-roof-from-north-bridge');
  const main = new THREE.Scene();
  const kx = addLandmarks(main, track as KxData);
  const original = [local.sky.material as THREE.Material, ...[facade, structure, roof, castle].map(n => mesh(local.view.scene, n).material)];
  const materials = () => [local.sky.material as THREE.Material, ...[facade, structure, roof, castle].map(n => mesh(local.view.scene, n).material)];
  const london = [mesh(kx.group, 'landmarks-brickRed').material, cityMaterial('glass')];
  try {
    local.update(cam, '12:00', 0);
    const day = original.map(fingerprint), keys = original.map(m => m.customProgramCacheKey());
    const londonDay = london.map(fingerprint);
    assert.deepEqual(day, [
      '88bfc7b244a2892a7870c19f817280831533a634374bb5e26674a3d6738bf9ef',
      // re-pinned (Waverley wave 9, F6 frontage baseline 06b3b692: balmoralWeathering keys the soot on bay and storey together under a
      // broad patch field and draws the sill washes per window, so the facade's day program changes deliberately; same assertion; before it, 388a43d4/656a5453)
      // re-pinned (Waverley wave 8 fix, F6 LAND score: the Balmoral facade's soot is drawn per bay in its day shader, balmoralWeathering,
      // so its day program changes deliberately; every other program's fingerprint is unchanged)
      // re-pinned (Waverley wave 10, F1/F6: balmoralWeathering adds a honey-to-weathered-red tone field and the cornice-shadow soot, and the
      // dressings' pale threshold follows the new sandstone dressings, so the facade's day program changes deliberately; same assertion; before it, bc7eb8e6) Wave 10 pass 2 (the LAND score's defects): the
      // cornice soot follows a smooth noise with streaks down from the cornice; pass-1 value d1e7b098.
      // re-pinned (Waverley wave 12, F6: balmoralWeathering adds a grey-buff weathering noise field, so the facade's day program changes
      // deliberately; the night code changed nowhere in it; same assertion; before it, 038ef40c)
      // re-pinned (Waverley wave 14, F6: balmoralWeathering adds a storey-by-bay tone and a day-only west-face tint, so the Balmoral facade's day program changes deliberately; night output unchanged; same assertion; was 54405048)
      // re-pinned (Waverley wave 15, F6/F3/F4: the Balmoral facade's day program adds the street fronts' tint (balmoralStreetTint) and the frontage paint's day program adds the coursed stone and the hotel stone's tint (paint-stone), so these day fingerprints change; the night code is unchanged in kind)
      // wave 21 re-pin (frontage tone): the Balmoral facade/tower day programs take the day-only balmoralTone21 (waverley-frontage-tone.ts); their night programs keep main's bytes (was b1cc4ffd)
      // wave 22 re-pin (frontage, F6/F1 deliberately): the Balmoral facade's day program takes the day-only balmoralFacade22 (graded stains, contact shadows; waverley-frontage-tone.ts); its night program keeps main's bytes; same assertion (was dd155c27)
      /* re-pinned (Waverley wave 16 material, F6/F2 deliberately: the Balmoral facade night program: the street rule, the course tone and the body uplight in buff-brown; same assertion; was d7b85a30) */ /* re-pinned (Waverley wave 18 weathering, F6 deliberately: the Balmoral facade program: the street fronts' soot, course tone and bow shoulders by day (wDay-gated) and the honey street tint; same assertion; was bf9837ac) */ /* re-pinned (Waverley wave 19 weathering, F6 deliberately: the Balmoral facade day program: the bay-joint feather and the west face contrast, by day only; same assertion; was c1a1e82a) */ /* re-pinned (Waverley wave 20 Balmoral, F6 deliberately: the Balmoral facade day program: the west face lighter and its soot taken further, the street fronts' lower floors warmer, by day only; its night program is main's text; same assertion; was 61bfab4f) */ /* wave 24 re-pin (frontage relief, F1/F6 deliberately: the Balmoral facade day program takes the day-only street-front cast shadows, balmoralFacade24, waverley-frontage-tone.ts / waverley-frontage.ts; its night program keeps main's bytes; same assertion; was aa097798) */ /* re-pinned (Waverley wave 24 crown2 on wave 24 relief, F6 deliberately: the Balmoral facade day program: balmoralTone21's day-only tower west-face lift (BALMORAL_W21_TONE.towerWest) combined with the relief's day code; night bytes unchanged; same assertion; was 8c4e943a) */ /* wave 25 re-pin (Balmoral lead, F1/F6 deliberately: the Balmoral facade day program takes balmoralFacade25 (the Mound faces' graded soot, the street fronts' window reveals) and wave 24's deeper cast shadows; day only, its night program keeps its bytes; same assertion; was 330723f2) */ /* wave 26 frontage re-pin (F1/F6 deliberately: the Balmoral day programs take balmoralWarm26 and frontagePaint26 and balmoralFacade25's heavier soot and deeper reveals, waverley-frontage-tone.ts; day only, the night bytes keep theirs; same assertion; was 1de92a94) */ /* re-pinned (Waverley wave 27 frontage, F6 deliberately: the Balmoral facade day program takes the day-only balmoralStone27 (the street fronts grey-brown, the stone mottled; waverley-frontage-tone.ts); day only, the night bytes keep theirs; same assertion; was 4d1e6dab) */ /* re-pinned (Waverley wave 27 frontage pass 2, F6 deliberately: balmoralStone27's Mound lift 1.5, was 1.06 (the Mound walls toward R-wv2-b's median); day only; same assertion; was c19fbe43) */ /* re-pinned (Waverley wave 28 frontage, F6/F1 deliberately: the Balmoral day programs take the day-only balmoralStone28, gables, streaks, bays, soffits; night bytes unchanged; same assertion; was fa2c25d8; pass 4, the streaks off the even pitch, was b2236dce; pass 4d, the bays faded out far off, was 19b8082f; pass 4e, the bays kept in the Mound view, was 3364939c) *//* re-pinned (Waverley wave 29 frontage, F6/F1/F2 deliberately: the Balmoral facade and frontage paint day programs take the day-only balmoralStone29 (pass 6: its mid-tone hue and warm bands) (waverley-frontage-tone.ts); night programs unchanged; same assertion; was 8f345bd5) */ /* re-pinned (Waverley wave 30 frontage, F1/F6 deliberately: the frontage paint day program takes the day-only balmoralStone30 (the cornice lip over its shaded frieze, long soot streaks, the Mound's upper storeys) (waverley-frontage-tone.ts); night programs unchanged; same assertion; was 3d008819) */ /* re-pinned again (Waverley wave 30 frontage pass 5: the facade's shadow bands darken nearly neutral, not by wave 29's warm power; same assertion; was 77f0d8ad) */ /* re-pinned (Waverley wave 31 frontage, F6/F1 deliberately: the Balmoral facade day program adds BALMORAL_W31 (the street fronts red-brown with bays and soot, a modillion row, the Mound's upper band greyer, its lower highlights held, the tower shaft red-brown), day-gated so the night programs keep their bytes; same assertion; was 0891b7a2) */ /* re-pinned (Waverley wave 31 frontage pass 4, F6 deliberately: the Balmoral facade day program: BALMORAL_W31's red-brown over the whole roofscape, the Mound's upper band lighter; day-gated; same assertion; was 56e2c987) */ /* re-pinned (Waverley wave 31 frontage pass 4b, F6 deliberately: the Balmoral facade day program: BALMORAL_W31's red-brown on the tower's own paint stonework, the clock stage; day-gated; same assertion; was fede69fe) */ /* re-pinned (Waverley wave 33 frontage, F6 deliberately: BALMORAL_W32's street tint and block tone in the day program; same assertion; was 4622477c) */ /* re-pinned (Waverley wave 34 balmoral, F1/F2/F6 deliberately: the Balmoral day programs add BALMORAL_W34 / BALMORAL_DIAL_34; same assertion; was 442d1f50) */ /* re-pinned (Waverley wave 35 attic, F1/F6 deliberately: the Balmoral facade day program: sky glass and toned stone on the Mound; same assertion; was f982ecf2) */ /* re-pinned (Waverley wave 36 balmoral, F1/F6 deliberately: the Balmoral facade day program: balmoralStone36 (the Mound return toned) and the lighter cast shadows and bands; night bytes unchanged; same assertion; was 434643f4) */ /* re-pinned (Waverley wave 37 balmoral, F1/F6 deliberately: balmoralStone37 in the Balmoral day programs (street fronts lifted, the Mound corner one ochre, shopfronts, the cap's seams) and the attic panes numbered in paintStone for the night; same assertion; was b3a42a71) */ /* re-pinned (Waverley wave 37 balmoral landing fixes, F1/F6 deliberately: the shop fascias plain, the shops on every upright face of their bays, the corner turret's cap dark lead at night; same assertion; was c2772bc5) */ /* re-pinned (Waverley wave 38 balmoral, F6/F1 deliberately: balmoralStone38 last in the Balmoral facade, paint and tower day programs (the street fronts the Mound's hue and saturation, the clock stage no paler than the body); the night programs take balmoralNight38 and the shop interiors; same assertion; was c4d1ebb3) */ /* re-pinned (Waverley wave 39 balmoral, F6/F1 deliberately: balmoralStone39 last in the Balmoral facade, paint and tower day programs (the stone greyer storey by storey up to the gables, the south face sooted), the facade's reveal and glass window lists sized by storey; day-gated, night programs unchanged; same assertion; was 5e6adba6) */ /* re-pinned (Waverley wave 40 forecourt, F6 deliberately: the Balmoral facade day program scales the street fronts' sky in the glass, BALMORAL_W40_GLASS; night programs unchanged; same assertion; was d10d1fe5) */ /* re-pinned (Waverley wave 42 balmoral, deliberately: the Balmoral facade's day and night programs redraw the street ground floor and the Mound's second and third floors (waverley-balmoral-w42.ts); by day the facade, tower and paint programs take the street fronts' red-brown, the facade the Mound's soot, the new glass's sky and the hold-offs on wave 34 and the contact shadows; after dark the paint's roofline spares the Mound gables' stone; same assertion; was fdfc9a94) */ /* re-pinned (Waverley wave 42 balmoral pass 5, deliberately: the facade's upper-row redraw only near the Mound face, its archivolt reveal and relief hood and balustrade, by day the ground floor's frames lifted, only blue glass taking the sky and the Mound's west faces warmed (waverley-balmoral-w42.ts); same assertion; was 637e5cf9) */ /* re-pinned (Waverley wave 42 balmoral pass 6, deliberately: the facade day program samples day textures for the redraws (uBalGround42Day, uBalUpper42Day); day only, the night programs keep their bytes; same assertion; was 9431f8af) */ /* re-pinned (Waverley wave 43 balmoral, deliberately: balmoralToneW43 last in the Balmoral facade, paint and tower day programs (the Mound face honey-buff, the street fronts redder, the ground-floor hoods in the wall's hue, the window heads' shadow), waverley-balmoral-w43.ts; day-gated, night programs unchanged; same assertion; was 2644b9d6) */ /* re-pinned (Waverley wave 43 balmoral pass 2, deliberately: the facade day program's balmoralToneW43 shades the south bays' glass sky by position and holds the head shadow deeper; day-gated; same assertion; was 6ccc895d) */ /* re-pinned (Waverley wave 43 balmoral pass 3, deliberately: balmoralToneW43's Mound lift to ~140/125/104 (facade and paint day programs) and the storey heads' hard shadow bands (facade); day-gated; same assertion; was f5a69f29) */ /* re-pinned (Waverley wave 44 balmoral, F1/F6 deliberately: the hotel's day programs take balmoral-tone-44, the street fronts' reveals, storey shadow bands and redder stone and the south bay fronts' shade, waverley-balmoral-w44.ts (pass 4: the south fronts at 0.55, the red eased to x1.01; pass 5: the bed mouldings in the walls' tint, the fronts eased far off); same assertion; was d1e70df3) */ /* re-pinned (Waverley wave 45 balmoral, F1 deliberately: the Balmoral facade day program gains balmoralPedimentW45, every street window's first- and second-floor head painted as a pediment by day; same assertion; was ee501409) */ /* re-pinned (Waverley wave 46 balmoral, F1/F6 deliberately: the Balmoral facade day program gains balmoralSurroundW46, the street windows' raised architraves, sills and upper-floor aedicules and the graded soot, by day only; night bytes unchanged; same assertion; was ff70c3c7) */ /* re-pinned (Waverley wave 47 soot, F1/F6 deliberately: the Balmoral facade day program's ashlar block tones fade out under an 8 px course (BALMORAL_W32.ashlar.fade) and the wave-46 soot's streak columns are 0.9 m (BALMORAL_W46_SOOT.cell); by day only, night bytes unchanged; same assertion; was 35f7fc86) */ /* re-pinned (Waverley wave 48 balmoraltone, F1/F6 deliberately: the Balmoral facade day program adds balmoralWeatherW48 (the street fronts' sill streaks 1.5x, broad weathering by bay and storey, the stone toward sooted brown; waverley-balmoral-w48.ts); by day only, night bytes unchanged; same assertion; was 21057d97) */ /* re-pinned (Waverley wave 49 balmorsoot, F6/F1 deliberately: the Balmoral facade day program adds the day-only balmoral-soot-49 chunk, soot under the street fronts' courses, the stone darker and greyer-brown, the ground floor darker; night bytes unchanged; same assertion; was d4db0373) */ /* re-pinned (Waverley wave 50 balmorcourse, F6/F1 deliberately: the Balmoral facade day program: the storey courses' films, stains and soffit shadows at the courses' own levels (12.78/16.48/20.08, were wave 7's 12.0/15.6/19.2) and the Mound faces' mottle and course soot (balmoralCourseW50); same assertion; was 4f1ebc75) */ /* re-pinned (Waverley wave 51 shopfronts, F1 deliberately: shop37's day block in the Balmoral facade day program takes shopFrameW51/shopGlassW51 (each shop framed in its own paint, a recessed door bay, a sign panel and consoles; waverley-shopfronts-w51.ts); day-gated; same assertion; was fa2a7e87) */ /* re-pinned again (Waverley wave 51 shopfronts pass 3, F1 deliberately: shopFrameW51/shopGlassW51 vary the door and transom by bay, raise the stallriser to 1.85 m, hold the edges' pixel size in its own and shop37's masks; day-gated; same assertion; was 1b9ac26d) */ /* re-pinned again (Waverley wave 51 shopfronts pass 5, F1 deliberately: the fifth shop paint a dark teal, was umber (its lit sign read as the stone); same assertion; was 76715baf) */ /* re-pinned (Waverley wave 51 stack: balmorsun and shopfronts combined, deliberately; same assertion; was 3fb210f7) */ '12fdac9cdea324a5d0ec77a2ce4d58783effb190714e99135db24c8bea7e2a9a', /* re-pinned (Waverley wave 32 frontage, F6/F1 deliberately: the Balmoral day programs add the day-gated balmoralStone32 chunk; night bytes unchanged; same assertion; was 1a36e9b9) */ /* re-pinned (Waverley wave 41 stack: nbpiers and hotel combined, deliberately; same assertion; was d062a8cb) */ /* re-pinned (Waverley wave 41 stack: nbpiers and hotel combined, deliberately, after the hotel cheek fix; same assertion; was b1cd48a0) */
      // wave 21 re-pin (frontage tone over Balmoral's): the frontage paint day program combines Balmoral's west-dressing tint with the day-only balmoralTone21 and the abutment's day lift; its night program keeps main's bytes (was 2b6964d1)
      // wave 22 re-pin (frontage, F1/F3/F6 deliberately): the frontage paint day program takes the day-only frontagePaint22 (graded slate, sooted attic, grey piers; waverley-frontage-tone.ts); its night program keeps main's bytes; same assertion (was 2a92c04a)
      // re-pinned (Waverley wave 34 bridge, F4 deliberately: the frontage paint program takes bridgeWeatherW34, Waverley Bridge's weathered girder and jointed parapet; same assertion; was 261d3b52)
      /* re-pinned (Waverley wave 16 material, F6/F2 deliberately: a Balmoral night program: the street rule (day-gated) and the tower-foot flood; same assertion; was 1e6e0def) */ /* re-pinned again (Waverley wave 17 material on wave 17 form: both branches re-pinned this frontage-paint program, the bowed bays' box literals and the tower-foot / stack marks together; same assertion; was af9e9d63, main's 5d8c45bc) */ /* re-pinned (Waverley wave 18 weathering, F6 deliberately: the frontage paint program: the honey street tint and the crown lead block (night only); same assertion; was a9273e72) */ /* re-pinned again (Waverley wave 18 weathering, F6 deliberately: p3 on the wave-18 roofscape: the paint soot on the hotel stone, combined with the roofscape's NE turret clause; same assertion; was 9416d1be) */ /* re-pinned (Waverley wave 19 weathering, F6 deliberately: the frontage paint day program: banded, streaked soot above the cornice, by day only; same assertion; was 8d6b457a) */ /* re-pinned (Waverley wave 20 Balmoral, F6 deliberately: the frontage paint day program: the hotel stone on the west face lifted with its walls, by day only (the night paint program does not carry it); same assertion; was d1c9275b) */ /* re-pinned (Waverley wave 21 Balmoral, F1 deliberately: the frontage paint day program: the west face's dressings, picked by their vertex colour, take a pale tint by day only (the night paint program does not carry it); same assertion; was 9f226e39) */ /* wave 24 re-pin (frontage relief, F1/F6 deliberately: the frontage paint day program takes the day-only soffit shade, frontageRelief24, and the parapet deck-side sun term, waverley-frontage-tone.ts / waverley-frontage.ts; its night program keeps main's bytes; same assertion; was c155b5c3) */ /* re-pinned (Waverley wave 24 crown2 on wave 24 relief, F6 deliberately: the frontage paint day program: balmoralTone21's day-only tower west-face lift (BALMORAL_W21_TONE.towerWest) combined with the relief's day code; night bytes unchanged; same assertion; was f90dd33d) */ /* wave 25 re-pin (Balmoral lead, F1/F6 deliberately: the shared paint's day program takes frontagePaint25 (the lead a pale grey, the Mound faces' attic stone lifted), waverley-frontage-tone.ts; day only, its night program keeps its bytes; same assertion; was 0f3b6db9) */ /* wave 26 frontage re-pin (F1/F6 deliberately: the Balmoral day programs take balmoralWarm26 and frontagePaint26 and balmoralFacade25's heavier soot and deeper reveals, waverley-frontage-tone.ts; day only, the night bytes keep theirs; same assertion; was 8ef98e85) */ /* re-pinned (Waverley wave 27 frontage, F6 deliberately: the frontage paint day program takes the day-only balmoralStone27 and frontageSlate27 (the far east-facing slate darker; waverley-frontage-tone.ts); day only, the night bytes keep theirs; same assertion; was f883bf11) */ /* re-pinned (Waverley wave 27 frontage pass 2, F6 deliberately: balmoralStone27's Mound lift 1.5, was 1.06 (the Mound walls toward R-wv2-b's median); day only; same assertion; was cabc509c) */ /* re-pinned (Waverley wave 28 frontage, F6/F1 deliberately: the Balmoral day programs take the day-only balmoralStone28, gables, streaks, bays, soffits; night bytes unchanged; same assertion; was c6de9fe6; pass 4, the streaks off the even pitch, was d5a5f46d; pass 4b, the Mound volutes in the gables' tone, was 21bb1618; pass 4c, the volute tone on every face but the street fronts', was 7db0133c) *//* re-pinned (Waverley wave 29 frontage, F6/F1/F2 deliberately: the Balmoral facade and frontage paint day programs take the day-only balmoralStone29 (pass 6: its mid-tone hue and warm bands) (waverley-frontage-tone.ts); night programs unchanged; same assertion; was e8313b18) */ /* re-pinned (Waverley wave 30 frontage, F1/F6 deliberately: the Balmoral facade day program takes the day-only balmoralStone30 (shadow bands under the frieze, balcony and sills, soot streaks, bays parted, the Mound's splays) (waverley-frontage-tone.ts); night programs unchanged; same assertion; was 399b1c11) */ /* re-pinned (Waverley wave 31 frontage, F6/F1 deliberately: the frontage paint day program adds BALMORAL_W31 (the street fronts red-brown with bays and soot, a modillion row, the Mound's upper band greyer, its lower highlights held, the tower shaft red-brown), day-gated so the night programs keep their bytes; same assertion; was 6048ca4c) */ /* re-pinned (Waverley wave 31 frontage pass 4, F6 deliberately: the frontage paint day program: BALMORAL_W31's red-brown over the whole roofscape, the Mound's upper band lighter; day-gated; same assertion; was fb659114) */ /* re-pinned (Waverley wave 31 frontage pass 4b, F6 deliberately: the frontage paint day program: BALMORAL_W31's red-brown on the tower's own paint stonework, the clock stage; day-gated; same assertion; was c8bdcdd9) */ /* re-pinned (Waverley wave 33 frontage, F6 deliberately: BALMORAL_W32's street tint and block tone in the day program; same assertion; was bfd4d775) */ /* re-pinned (Waverley wave 34 balmoral, F1/F2/F6 deliberately: the Balmoral day programs add BALMORAL_W34 / BALMORAL_DIAL_34; same assertion; was f489193e) */ /* re-pinned (Waverley wave 35 attic, F1/F6 deliberately: the frontage paint day program adds balmoralStone35; same assertion; was b68b7006) */ /* re-pinned (Waverley wave 36 balmoral, F1/F6 deliberately: the frontage paint day program: balmoralStone36 (the Mound return, the North Bridge turret) and the lighter soffits and courses; night bytes unchanged; same assertion; was 884d2370) */ /* re-pinned (Waverley wave 36, F1+F3 deliberately: the Balmoral stone block and the North Bridge parapet block now both in the frontage paint's day program; same assertion; was b9178930) */ /* re-pinned (Waverley wave 37 balmoral, F1/F6 deliberately: balmoralStone37 in the Balmoral day programs (street fronts lifted, the Mound corner one ochre, shopfronts, the cap's seams) and the attic panes numbered in paintStone for the night; same assertion; was f8c25b58) */ /* re-pinned (Waverley wave 38 balmoral, F6/F1 deliberately: balmoralStone38 last in the Balmoral facade, paint and tower day programs (the street fronts the Mound's hue and saturation, the clock stage no paler than the body); the night programs take balmoralNight38 and the shop interiors; same assertion; was 4e778202) */ /* re-pinned (Waverley wave 39 balmoral, F6/F1 deliberately: balmoralStone39 last in the Balmoral facade, paint and tower day programs (the stone greyer storey by storey up to the gables, the south face sooted), the facade's reveal and glass window lists sized by storey; day-gated, night programs unchanged; same assertion; was 5fab9533) */ /* re-pinned (Waverley wave 39 wbridge on wave 39 Balmoral, F4 deliberately: the frontage paint day program now carries both balmoralStone39 and the wbridge abutment, span-joint and band-stone blocks; same assertion; was 6b5b4f8d) */ /* re-pinned (Waverley wave 40 wbridge, F4/F6 deliberately: the frontage paint program adds the girder's lower flange (waverley-wbridge-w40.ts flangeW40, day and night alike) and the w34 rust no longer climbs the web (WAVERLEY_WEATHER_W34.edge [0.2,0,0]); same assertion; was d12224ef) */ /* re-pinned (Waverley wave 40 stack: wbridge + northbridge combined, deliberately: the frontage paint program carries the flange and the North Bridge w39 blocks together; same assertion; was ca861080) */ /* re-pinned (Waverley wave 42 balmoral, deliberately: the Balmoral facade's day and night programs redraw the street ground floor and the Mound's second and third floors (waverley-balmoral-w42.ts); by day the facade, tower and paint programs take the street fronts' red-brown, the facade the Mound's soot, the new glass's sky and the hold-offs on wave 34 and the contact shadows; after dark the paint's roofline spares the Mound gables' stone; same assertion; was 0e05cba6) */ /* re-pinned (Waverley wave 42 balmoral pass 5, deliberately: the facade's upper-row redraw only near the Mound face, its archivolt reveal and relief hood and balustrade, by day the ground floor's frames lifted, only blue glass taking the sky and the Mound's west faces warmed (waverley-balmoral-w42.ts); same assertion; was 1619ca69) */ /* re-pinned (Waverley wave 42 stack: balmoral and nbridge combined, deliberately; same assertion; was 0930c80a) */ /* re-pinned (Waverley wave 43 balmoral, deliberately: balmoralToneW43 last in the Balmoral facade, paint and tower day programs (the Mound face honey-buff, the street fronts redder, the ground-floor hoods in the wall's hue, the window heads' shadow), waverley-balmoral-w43.ts; day-gated, night programs unchanged; same assertion; was 0e5ee5ad) */ /* re-pinned (Waverley wave 43 balmoral pass 3, deliberately: balmoralToneW43's Mound lift to ~140/125/104 (facade and paint day programs) and the storey heads' hard shadow bands (facade); day-gated; same assertion; was 187a17fe) */ /* re-pinned (Waverley wave 43 stack: balmoral + nbridge combined, deliberately; same assertion; was 6bd7e48f) */ /* re-pinned (Waverley wave 44 balmoral, F1/F6 deliberately: the hotel's day programs take balmoral-tone-44, the street fronts' reveals, storey shadow bands and redder stone and the south bay fronts' shade, waverley-balmoral-w44.ts (pass 4: the south fronts at 0.55, the red eased to x1.01; pass 5: the bed mouldings in the walls' tint, the fronts eased far off); same assertion; was 94aa9b99) */ /* re-pinned (Waverley wave 48 pierface, F3 deliberately: the frontage structure's day paint adds the day-only north-pierface-w48 chunk, the North Bridge pier faces' channelled, sooted rustication; night bytes unchanged; same assertion; was b9f3897b) */ /* re-pinned (Waverley wave 49 balmorsoot, F6/F1 deliberately: the frontage paint day program adds the day-only balmoral-paint-soot-49 chunk, the street fronts' roofscape and relief stone darker and greyer-brown; night bytes unchanged; same assertion; was 1a855340) */ '7776cfb1b7fc25ff60955c304c20446d5efd6dabc7b70ecc2332ed27d792b149', // re-pinned wave 13 (F1, the canted Balmoral street bays widen the hotel facade's box the frontage paint's program carries as literals, x max 95.900 -> 96.032 and z min -143.500 -> -143.850; no shader logic changes; was 06ce5ce5); earlier: re-pinned wave 5 (F4, scorer w5-bridges p1): the frontage paint's day program adds the warm-key-only bridgeSun term (waverley-frontage.ts), so the Waverley Bridge elevation reads sunlit by day and plain under the moon /* re-pinned (Waverley wave 32 frontage, F6/F1 deliberately: the Balmoral day programs add the day-gated balmoralStone32 chunk; night bytes unchanged; same assertion; was 5a99f5d0) */ /* re-pinned (Waverley wave 41 stack: nbpiers and hotel combined, deliberately; same assertion; was 76b39c78) */ /* re-pinned (Waverley wave 41 stack: nbpiers and hotel combined, deliberately, after the hotel cheek fix; same assertion; was d8ac7f68) */
      // re-pinned (Waverley wave 27 roof, S1 item 2 deliberately: the mapped roofs' day program's WAVERLEY_W26_GLASS_BARS fade on slopes seen edge-on (graze, wv-waverley-bridge-east's far slope) and, where the bars are in, divide wave 22's cross joints and the cassette map's own transoms down to `lap` of their lift (faint laps, not a grid); pass 4 (w27 roof p1 score, graph paper): the map's transoms and the joints divided out whole near, the slope's own staggered transoms dimmer than the bars; pass 5, the bars' footprints from the view-space position (no lit seam rows); day only (WAVERLEY_SHEEN_DAY), the night program's output at full night unchanged; same assertion; was 7575fd11)
      // re-pinned (Waverley wave 26 roof, S1 item 2 deliberately: the mapped roofs' day program adds WAVERLEY_W26_GLASS_BARS, bright cassette bars down the fall line on the near slopes only, faded by on-screen size (pass 4: and out again very close; pass 6, the scorer's roof p1: each bar at most 1.5 px wide, growing only with on-screen size, softer, and a bar midway between the mullions on the nearest rows); the night program's output at full night unchanged; same assertion; then 4f938810, 0d113df8; was 919ca5e6)
      // re-pinned (Waverley wave 28 roof, S1 deliberately: the mapped roofs' day program: no midway bar, thicker brighter bars over darker glass (WAVERLEY_W26_GLASS_BARS), laps every 3.6 m, the transom glint taken back out where the near bars are in (w28GlintOutChunk), the slopes turned from the sun darker (WAVERLEY_W25_SUN_FACE.shade); day only (WAVERLEY_SHEEN_DAY), the night program's output at full night unchanged; same assertion; was 47372cfd)
      // re-pinned (Waverley wave 28 roof pass 3, S1 deliberately: the w28 roof p2 score's dark smudge band in wv-waverley-bridge-east: the mapped roofs' day program no longer divides out the map's transoms (already at the pane's albedo, wave 12); day only; same assertion; was 80dd1f90)
      /* re-pinned (Waverley wave 25 roof, S1 deliberately: the mapped roofs' day program adds WAVERLEY_W25_SUN_FACE, each slope by its orientation to the sun, silver to the crest with dark bars or a darker blue-grey, capped and faded to a darker blue-grey far off (pass 2; pass 4 ~7% lower again), faded with WAVERLEY_SHEEN_DAY, so by day only; the night bytes are main's; same assertion; was 09d145a6) */ /* re-pinned (Waverley wave 22 roof, S1 deliberately: the mapped roofs' day program adds the cassettes' fold grade, near per-cassette reflection, bright mullions and silver tint, waverley-roof.ts WAVERLEY_W22_CASSETTE, faded with WAVERLEY_SHEEN_DAY, so by day only; pass 3 adds the mullions' close fade; pass 4 (w22 roof p1 score: a tile grid) finer bars, sparse joints in place of the wave 12 lines, calmer cassette tone, the bars' lift 0.9; same assertion; was c72a985c) */ /* re-pinned (Waverley wave 29 roof, S1 deliberately: the mapped roofs' day program adds WAVERLEY_W29_GLASS, 1.2 m / 2.4 m bars carrying the dark-glass and bright-bar split to the mid and far slopes, mean-preserving, at most 1.2 px; day only (WAVERLEY_SHEEN_DAY), the night program's output at full night unchanged; same assertion; was 3aaf5f54) */ 
      /* re-pinned (Waverley wave 30 roof, S1 deliberately: the mapped roofs' day program adds WAVERLEY_W30_GLARE, the near sun-facing glass darker off the sun's lobe and up to 1.3 x its own light at it (pass 2: a gain, no added sun tone), faded with WAVERLEY_SHEEN_DAY, so by day only; the night program's output at full night unchanged; same assertion; was d28a7267) */ /* re-pinned (Waverley wave 31 roof, S1 deliberately: the mapped roofs' day program adds WAVERLEY_W31_GLARE, the near sun-facing glass up to 2.4 x its own light as the view ray mirrored in the slope turns toward the sun, a gain with no added tone, faded with WAVERLEY_SHEEN_DAY, so by day only; the night program's output at full night unchanged; same assertion; was a498d2d1) */ /* re-pinned (Waverley wave 31 roof2, S1 deliberately: WAVERLEY_W31_GLARE's broad lobe eased to 1.8 and a narrow capped core added toward the mirrored sun (w31 roof p1 score: a tight near-white hot spot), still a gain faded with WAVERLEY_SHEEN_DAY, so by day only; the night program's output at full night unchanged; same assertion; was fef5df21) */ /* re-pinned (Waverley wave 31 roof2 pass 3, S1 deliberately: WAVERLEY_W31_GLARE's core a tight bloom, a narrow R.L band faded beside the gable wall (w31 roof p2 score), still a gain faded with WAVERLEY_SHEEN_DAY, so by day only; the night program's output at full night unchanged; same assertion; was ed9bfad6) */ /* re-pinned (Waverley wave 33 roof, S1 deliberately: the mapped roofs' day program adds WAVERLEY_W33_SKY, the sun-facing glass seen from above drawn toward an even silver tone by the mirrored view ray's angle to the sun (dark panes lifted, bars and the glare eased), a gain with no added tone, faded with WAVERLEY_SHEEN_DAY, so by day only; the night program's output at full night unchanged; same assertion; was 6ac52843) */ /* re-pinned (Waverley wave 35 roof, S1 deliberately: the mapped roofs' day program adds WAVERLEY_W35_SHINE, whole sunlit slopes brighter between raised caps and cross-bars, gains faded with WAVERLEY_SHEEN_DAY, so by day only; the night program's output at full night unchanged; same assertion; was e5013211) */ /* re-pinned (Waverley wave 37 roof, S1 deliberately: the mapped roofs' day program adds w37SlopeChunk, WAVERLEY_W37_SLOPE: waves 30-31's glare eased into a whole-slope shine, raised bar caps and dark cross-bars every metre, gains faded with WAVERLEY_SHEEN_DAY, so by day only; the night program's output at full night unchanged; same assertion; was 5ada94bd) */ /* re-pinned (Waverley wave 37 roof pass 3, S1 deliberately: WAVERLEY_W37_SLOPE's cross-bars firmer, 2 px / .38, by day only; same assertion; was 3afee13c) */ /* re-pinned (Waverley wave 38 roofglass, S1 deliberately: the mapped roofs' day program adds w38GlassChunk, WAVERLEY_W38_GLASS: the panes pulled to mid grey on the displayed colour after the output colour space, the bars, the glare and the dark rows held; faded with WAVERLEY_SHEEN_DAY, so by day only; the night program's output at full night unchanged; same assertion; was 35ebfe63) */ /* re-pinned (Waverley wave 39 roof, S1 deliberately: the mapped roofs' day program adds WAVERLEY_W39_GLASS on the displayed colour, each glazed slope its own tone and the far glass darker behind the lit gable heads, faded with WAVERLEY_SHEEN_DAY; was f1e9daa4) */ /* re-pinned (Waverley wave 40 roof, S1 deliberately: the mapped roofs' day program adds w40GlassChunk, WAVERLEY_W40_GLASS on the displayed colour after wave 39: the near panes pane to pane and slope to slope with a sky drift graded up each slope, the bars and glare kept, the far rows ramped dark to light over the part of each slope seen, looking west only, faded with WAVERLEY_SHEEN_DAY; the night program's output at full night unchanged; same assertion; was e2620d0d) */ /* re-pinned (Waverley wave 40 roof passes 4-4c, S1 deliberately: w40GlassChunk's pane, drift and slope spread fade as the glass turns edge-on (WAVERLEY_W40_GLASS.face) and both day blocks only where the eye stands over the roof (.above, wv-north-bridge-side's smudge, w40 p1 score), the far ramp ends past .farEnd (wv-overview kept), still faded with WAVERLEY_SHEEN_DAY; same assertion; was 193c6f8a) */ /* re-pinned (Waverley wave 41 roofglass, S1 deliberately: the mapped roofs' day program adds w41GlassChunk, WAVERLEY_W41_GLASS after the haze: the glass darker with a sky sheen set by the mirrored view ray and the white near bars held under barCap, looking west over the roof only, faded with WAVERLEY_SHEEN_DAY; the night program's output at full night unchanged; same assertion; was e7c464bb) */ /* re-pinned (Waverley wave 42 roof, S1 deliberately: the mapped roofs' day program adds WAVERLEY_W42_EAST_GLASS after wave 41, the east views' navy panes greyed and lifted toward R-wv1-a's silver, faded with WAVERLEY_SHEEN_DAY, so by day only; same assertion; was 4ffe53fb) */ /* re-pinned again (Waverley wave 42 roof pass 4: WAVERLEY_W42_EAST_GLASS.chroma .5 -> .2, the east glass neutral; day only; same assertion; was 00c0eb5b) */ /* re-pinned again (Waverley wave 42 roof pass 5: WAVERLEY_W42_EAST_GLASS bars and ramp, the east glass's fine bars and slope sheen; day only; same assertion; was 3d968509) */ /* re-pinned again (Waverley wave 42 roof pass 5c: WAVERLEY_W42_EAST_GLASS bars on world z, 0.15 m period between the mullions, still brighter than the panes; day only; same assertion; was 611b54e7) */ /* re-pinned (Waverley wave 43 roof, S1 deliberately: the mapped roofs' day program adds w43GlassChunk (waverley-roof-w43.ts WAVERLEY_W43_GLASS), the near panes looking west drawn to an even silver, bars and glare kept, faded with WAVERLEY_SHEEN_DAY, so by day only; same assertion; was d1e0e0ea) */ /* re-pinned again (Waverley wave 43 roof pass 4: WAVERLEY_W43_GLASS.ramp .94-1.06 -> .88-1.12, a firmer gutter-to-ridge grade on the evened near panes; day only; same assertion; was a89f8f4b) */ /* re-pinned (Waverley wave 45 roof, S1 deliberately: the mapped roofs' day program adds WAVERLEY_W45_FAR, each far row lit toward its ridge and shaded toward its furrow after the haze, (the east-view lapped panes withdrawn after the w45 roof p1 score); day only; same assertion; was 3051880b) */ 'a369ece519c9a9991db3a8b509a4781671819eab820655e90d45f158b44895ea', // re-pinned wave 13 roof (deliberately; S1 item 2, station baseline 30f13284: the transoms' lift 0.35 -> 0.25, a mullion every 0.4 m, the transom glint's gain and cap a quarter of wave 12's, waverley-roof.ts WAVERLEY_W12_CASSETTE_BARS and WAVERLEY_ROOF_TRANSOM_GLINT, still faded with WAVERLEY_SHEEN_DAY; same assertion); before that, 961e6729/629542d9; re-pinned wave 12 roof (deliberately; S1, station baseline 90b121cd: by day the cassettes' painted bars take the pane's albedo and fine 0.6 m bars lift the glass, the transom glint half as wide and its cap halved, waverley-roof.ts WAVERLEY_W12_CASSETTE_BARS and WAVERLEY_ROOF_TRANSOM_GLINT, all faded with WAVERLEY_SHEEN_DAY; night output at full level unchanged); before that, 4c103; re-pinned wave 11 roof (deliberately; S1, station baseline 50760dd3: the cassette panes 5% darker and the bars dimmed under them by day, fix p1 to 0.42 so they stay a fine dark line under the sky sheen; was 16d3f at 0.6, waverley-roof.ts WAVERLEY_ROOF_W10_GLASS, still faded with WAVERLEY_SHEEN_DAY; night output at full level unchanged); before that, a1dd8; re-pinned wave 10 (S1, station baseline 9ae434f3: the roof's day program darkens the cassette panes to a blue-grey and lifts their bars, waverley-roof.ts WAVERLEY_ROOF_W10_GLASS, faded with WAVERLEY_SHEEN_DAY; night output at full level unchanged); before that, dfe2a; re-pinned wave 8 (S1): the roof's day program gained the sun-facing slopes' silver sheen (waverley-roof.ts WAVERLEY_ROOF_SILVER); before that, 2f7e2f85. Re-pinned wave 7 (S1): the roof's day program gained the sky Fresnel term (waverley-roof.ts WAVERLEY_ROOF_SHEEN.fresnel); before that, c90c7728. Re-pinned wave 6 (S1): the roof's day program gained the transoms' anisotropic glint (waverley-roof.ts WAVERLEY_ROOF_TRANSOM_GLINT; pass 3 capped it and faded it up close); before it, re-pinned wave 5 (S1): the roof's day program gained a narrow near-white glare core inside the lobe (waverley-roof.ts WAVERLEY_ROOF_GLARE core, coreGain)
      // re-pinned (Waverley wave 17 Castle, C1: the monuments' day program adds the Castle's rubble courses (waverley-city.ts castleRubble), inside the Castle's box only, so its day program changes deliberately; same assertion; before it, b7ac2312)
      /* re-pinned (Waverley wave 29 gardens, C6 deliberately: castleAir's day-only Castle lift (waverley-city.ts CASTLE_DAY_LIFT, inside the Castle's box, gated on the key light) enters every castleAir day program; the night output is unchanged; same assertion; was 1fbde144) */ /* re-pinned (Waverley wave 33 crag, C1 deliberately: the monuments' day program's Castle rubble adds a tone per course and a shadowed bed joint, faded with distance, and greyer stones (waverley-city.ts CASTLE_RUBBLE_FACE); same assertion; was 2c276427) */ /* re-pinned (Waverley wave 47 governor, C4 deliberately: w47Governor (waverley-governor-w47.ts) greys and soots the Governor's House stone by day inside W45's house box; night output unchanged; same assertion; was 55de3c86) */ /* re-pinned (Waverley wave 48 govdark, C4 deliberately: w48Govdark (waverley-govdark-w48.ts) darkens the Governor's House lit faces by sun facing, by day inside W45's house box, after W47's soot; night output unchanged; same assertion; was 8f1ea7d7) */ /* re-pinned (Waverley wave 49 govstone, C4 deliberately: w49Govstone (waverley-govstone-w49.ts) darkens every Governor's House face and the lit ones more, toward a near-neutral grey-brown, by day inside W45's house box, after W48's factor; night output unchanged; same assertion; was f02af581) */ /* re-pinned (Waverley wave 49 govstone pass 2, p1 landing score HOLD (the house a flat dark mass, its lit faces lost): w49Govstone now darkens only the shaded and side faces (x.85, easing to 1 on a sunlit face) and drops the warm tint; day only, night output unchanged; same assertion; was bcde792a) */ /* re-pinned (Waverley wave 49 govstone pass 3, p2 landing score's named gaps (neutral grey, smooth render): w49Rubble (waverley-govstone-w49.ts) adds a chroma-only brown tint and coursed rubble with soot runs, mean kept, by day inside W45's house box; night output unchanged; same assertion; was 7a6cf918) */ /* re-pinned (Waverley wave 49 govstone pass 3b, own capture gs3: w49Rubble's tint halved and its norm set on the display mean; day only, night output unchanged; same assertion; was 3845d935) */ /* re-pinned (Waverley wave 50 govbrown, C4 deliberately: waverley-govbrown-w50.ts gives the Governor's House a further zero-luma brown tint and varied rubble courses, blocks and joints (W49RubbleVary), and St Andrew's House's walls a soot mottle, runs and tint, by day inside their boxes; night output unchanged; same assertion; was 2eb4a05c) */ /* re-pinned (Waverley wave 50 govbrown pass 2, own capture gb1: the neighbours' soot range widened (WAVERLEY_W50_NEIGHBOURS lo .62, hi 1.30, runK .64, norm .915); day only, night output unchanged; same assertion; was 4e110f49) */ /* re-pinned (Waverley wave 51 standrew, C4 deliberately: the city stone day program gains w51StandrewCore through w47Governor (waverley-standrew-w51.ts: St Andrew's House's bays, piers and shaded stone, capped by plain factors, milder when sunlit, kept to the face's grid, the shaded lift only toward d2's eye (ed6396c5f), inside #ifdef FABRIC_LOT and gated on w47Day), so night output is unchanged; same assertion; was 308e6a6f) */ /* re-pinned (Waverley wave 52 standrew2: the day-gated W52 St Andrew's House stone and obelisk ashlar block, waverley-standrew-w52.ts, enters the city stone day programs; night unchanged; same assertion; was cdba9f6c) */ /* re-pinned (Waverley wave 52 standrew2 sa4: the eave band gated on d2's eye; same assertion; was fc947671) */ /* re-pinned (Waverley wave 52 standrew2 pass 2, sa5: the cast-shadow, d2-band and overview-knee terms in the day-gated W52 block; same assertion; was f6cd2b7f) */ /* re-pinned (Waverley wave 52 standrew2 pass 3, sa6: the lit cornice (ashlar branch), shadow line and portico terms in the day-gated W52 block; same assertion; was 80957d59) */ 'e0b68f5646ff0d41721dc99516dd1b9e8a10da994439c5b66583c5630034a4a8', // before wave 17: b7ac2312, re-pinned W6 city pass 2: CITY_HAZE's grade moved past 2 km (from 2000 m; pass 1's 250 m ghosted the 1 km landmarks, scorer W6 p1), which the program inlines; same assertion; before it, re-pinned W4 city: castleAir's 'fabric' kind adds the distance haze grade (waverley-city-ground.ts CITY_HAZE) to this daylight program; before it, re-pinned W3 city round 2: waverley-city-monuments' daylight program gains CASTLE_AIR (waverley-city.ts castleAir, the Castle box's fog depth x0.35) /* re-pinned (Waverley wave 45 calton, C4 deliberately: the day program gains w45Calton (waverley-calton-w45.ts: the Governor's House shade bounce; on the walls the ribbon faces' spandrels and panes), day-gated so night output is unchanged; same assertion; was 80bc127a) */
    ]);
    assert.deepEqual(londonDay, [
      '92c1407c78636c8b3a721d9865a1d6c56c4f9eabe55f948799cdded1e5f6bf42',
      'd11b29ab8dd58ec0e307156043b198a425cc281a4c30100c3dc5649f9a9ddf99',
    ]);
    local.update(cam, '22:30', 1000);
    const fogKey = original[0]!.customProgramCacheKey();
    assert.ok(materials().every((m, i) => m === original[i]));
    local.update(cam, '12:00', 2000);
    assert.deepEqual(materials().map(fingerprint), day);
    assert.deepEqual(materials().map(m => m.customProgramCacheKey()), keys);
    assert.deepEqual(london.map(fingerprint), londonDay);
    for (const state of ['clear', 'rain', 'fog', 'snow'] as const) {
      assert.equal(digest(JSON.stringify(remoteWeatherSnapshot('pt', state, true))), expectedWeather[`pt/${state}`]);
    }
    assert.notEqual(fogKey, keys[0], 'the original sky selects the dense-night-fog program');
  } finally { local.dispose(); kx.dispose(); }
});

function midlandMasonry(built: Landmarks, opts: { h: number; field?: number; stage?: number; world?: number[] }) {
  const brick = mesh(built.group, 'landmarks-brickRed');
  const { night } = buildingNightMaterialsOf(brick)!;
  const source = shader(night).fragmentShader;
  const code = source.slice(source.indexOf('// midland-night-begin'), source.indexOf('// midland-lamp-wash-end'))
    .replaceAll('reflectedLight.directDiffuse', 'direct').replaceAll('reflectedLight.indirectDiffuse', 'indirect')
    .replace(/\bFLOOD\b/g, String(night.defines!.FLOOD));
  const vars = {
    vMidlandNight: [1, 0], vMidlandHeight: opts.h, vMidlandBrickBody: opts.h < 35 ? 1 : 0,
    vMidlandFacadeDetail: [0,0,0],
    vMidlandClockStage: opts.stage ?? 0, vMidlandGableField: opts.field ?? 0,
    uMidlandNight: 1, uMidlandLandmarkNight: 1,
    vViewPosition: [0, 0, 0], cameraPosition: opts.world ?? [-90, opts.h, 100], viewMatrix: matrix,
    diffuseColor: [.35, .12, .06, 1], direct: [.0245, .0084, .0042], indirect: [.0245, .0084, .0042],
    totalEmissiveRadiance: [.01575, .0054, .0027],
  };
  glsl.run(code, { vars });
  const channel = (i: number) => vars.direct[i]! + vars.indirect[i]! + vars.totalEmissiveRadiance[i]!;
  return luma(display([channel(0), channel(1), channel(2)]));
}

test('Midland brick gables stay subdued away from the local falloff around the clock dials', () => {
  const built = addLandmarks(new THREE.Scene(), track as KxData);
  try {
    const [dial] = built.group.userData.clockDials as { centre: V3; normal: V3 }[];
    const offset = (metres: number): number[] => dial!.centre.map((c, i) =>
      c - .14*dial!.normal[i]! + metres*[dial!.normal[2], 0, -dial!.normal[0]][i]!);
    const shaft = midlandMasonry(built, { h: 38 });
    const top = midlandMasonry(built, { h: 54, stage: 1 });
    const halo = midlandMasonry(built, { h: dial!.centre[1], stage: 1, world: offset(2.7) });
    const outer = midlandMasonry(built, { h: dial!.centre[1], stage: 1, world: offset(5.3) });
    const middle = midlandMasonry(built, { h: 15 });
    const gable = midlandMasonry(built, { h: 23.5, field: 1 });
    console.log('Midland estimated display luma', {shaft, top, halo, outer, middle, gable});
    assert.ok(top <= 1.23*shaft && halo > outer+6);
    assert.ok(gable <= middle && gable > 3);
    const faces = mesh(built.group, 'landmarks-brickRed').geometry.getAttribute('midlandGableField');
    assert.ok(Array.from(faces.array).some(x => x === 1), 'the existing triangle faces supply the night mask');
  } finally { built.dispose(); }
});

test('the Crick breaks up its lower floors and the east offices regain two continuous cool-white rows', () => {
  const city = cityOfficeAtNight(cityMaterial('glass') as THREE.MeshPhongMaterial);
  const central = createMaterials();
  function counts(material: THREE.Material, seed: number, fs: number[], rect: number[]) {
    const source = shader(material).fragmentShader;
    const from = source.indexOf('float winHash('), to = source.indexOf('float gk =', from);
    const end = source.indexOf('#include', source.indexOf('vec3 winOffice(', from));
    const code = new Glsl(source.slice(from, to > 0 ? Math.min(to, end) : end).replace(/^\s*#.*$/gm, ''));
    return fs.map(f => Array.from({ length: 18 }, (_, x) => code.call('winOffice',
      [[x+.5, f+.55], [.30, .13], seed, 1, rect, .44, .9, 420], { vars: {uOfficeFog: 0} }) as number[])
      .filter(c => luma(c) > .30).length);
  }
  try {
    const crick = counts(central.officesAtNight.get('curtain')!, 2.98, [0,1,2,3,4], [.03125,.96875,.2375,.975]);
    const east = counts(city, 183.992, [2,3,4,5,6,7], [...FACADE_GLASS.glass]);
    const next = counts(city, 198.094, [3,4,5], [...FACADE_GLASS.glass]);
    console.log('Office lit bay counts, out of 18', {crick, east, next});
    assert.ok(crick[3] === 0 && crick[2]! >= 14 && crick[4]! >= 14);
    assert.ok(east[2]! >= 15 && east[3]! >= 15 && next[1]! >= 15);
  } finally { city.dispose(); central.owned.forEach(m => m.dispose()); }
});
