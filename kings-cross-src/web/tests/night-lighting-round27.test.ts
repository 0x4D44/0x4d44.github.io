import {loweredW55} from './balmoral-w55-heights.ts';// wave 55 (owner ruling 2026-12-29): the stage 1.2 m lower, the same stone sampled
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import test, { after } from 'node:test';
import * as THREE from 'three';
import type { KxData } from '../../core/osm.ts';
import cameraSpecs from '../../tools/tests/frozen-waverley-cameras.json' with { type: 'json' };
import { createAtmosphere } from '../src/atmosphere.ts';
import track from '../src/data/kx-track.json' with { type: 'json' };
import waverleyData from '../src/data/waverley-scene.json' with { type: 'json' };
import { addKxCentral, createMaterials } from '../src/kxcentral.ts';
import { buildingNightMaterialsOf } from '../src/materials.ts';
import { createWaverleyWeather, lightWaverleyNight } from '../src/station-weather.ts';
import { buildWaverleyScene } from '../src/waverley-scene.ts';
import { createWaverleyGlow } from '../src/waverley-night.ts';
import { loadWaverleyScene } from '../src/waverley.ts';
import { forcedObservation, weatherState } from '../src/weather.ts';
import { addWorld } from '../src/world.ts';
import { acesFilmic, toSrgb, type V3 } from './aces.ts';
import { Glsl, Sampler } from './glsl.ts';
import { remoteWeatherSnapshot } from './weather-isolation-snapshot.ts';
import expectedWeather from './fixtures/remote-weather-322a72a3.json' with { type: 'json' };

const hash = (s: string) => createHash('sha256').update(s).digest('hex');
const luma = ([r, g, b]: readonly number[]) => .2126*r! + .7152*g! + .0722*b!;
const display = (rgb: number[]) => toSrgb(acesFilmic(rgb as unknown as V3, 2.3)).map(c => +(255*c).toFixed(2));
const glsl = new Glsl('');
const built = buildWaverleyScene({ lighting: false });
const undo = lightWaverleyNight(built.group, .60);
const glow = createWaverleyGlow(built.group);
const frontage = built.group.getObjectByName('waverley-frontage')!.userData.frontage;
const base = frontage.P as number;
glow.setLevel(1);
after(() => { glow.dispose(); undo(); built.dispose(); });

function mesh(root: THREE.Object3D, name: string) {
  const object = root.getObjectByName(name);
  assert.ok(object instanceof THREE.Mesh && !Array.isArray(object.material), name);
  return object as THREE.Mesh<THREE.BufferGeometry, THREE.Material>;
}
function shader(material: THREE.Material) {
  const lib = material instanceof THREE.MeshBasicMaterial ? THREE.ShaderLib.basic
    : material instanceof THREE.MeshPhongMaterial ? THREE.ShaderLib.phong : THREE.ShaderLib.lambert;
  const source = { vertexShader: lib.vertexShader, fragmentShader: lib.fragmentShader, uniforms: {} as Record<string, THREE.IUniform> };
  material.onBeforeCompile(source as never, undefined as never);
  return source;
}
function block(source: string, tag: string) {
  const start = source.indexOf(`// ${tag}-begin`);
  return start < 0 ? '' : source.slice(source.indexOf('\n', start), source.indexOf(`// ${tag}-end`, start)).replace(/^\s*#.*$/gm, '');
}
function fingerprint(material: THREE.Material) {
  const { vertexShader, fragmentShader } = shader(material);
  return hash(vertexShader + fragmentShader + JSON.stringify(material.defines ?? {}));
}

const tower = 'waverley-balmoral-tower';
const roof = 'waverley-mapped-roofs';
const structure = 'waverley-frontage-structure';
const dial = 'waverley-balmoral-clock-dials';

function towerStone() {
  const source = shader(mesh(built.group, tower).material).fragmentShader;
  function stone(height: number) {
    const albedo = [.42, .34, .24];
    const builtFlood = albedo.map((c, i) => c*[1,.82,.5][i]!*.02*(.5+.5*Math.exp(-(height-25.5)/30)));
    const vars = {
      vStationLampWorld: [55, base+loweredW55(height), -126], vStationLampNormal: [0, 0, -1], vBalmoralTowerU: .42,
      diffuseColor: [...albedo, 1], uStationLampLevel: 1, uWinNight: 1, totalEmissiveRadiance: [0, 0, 0],
      direct: albedo.map(c => c*.10), indirect: albedo.map(c => c*.12),
    };
    const grade = block(source, 'balmoral-tower-grade');
    glsl.run(block(source, 'balmoral-tower-wash') + grade + block(source, 'balmoral-tower-diffuse').replaceAll('reflectedLight.directDiffuse', 'direct')
      .replaceAll('reflectedLight.indirectDiffuse', 'indirect'), { vars: Object.assign(vars, {towerBuiltFlood: builtFlood}) });
    return display(vars.totalEmissiveRadiance.map((c, i) => c + vars.direct[i]! + vars.indirect[i]! + builtFlood[i]!));
  }
  return stone;
}

// Re-pinned (Arthur 2026-11-28 23:12/23:15 ruling: graded floodlight replaces the violet wash): warm, red over blue by the same margins the violet had blue over red.
test('the Balmoral clock stage is floodlit warm above a dark shaft and leaves the white dial alone', () => {
  const stone = towerStone();
  const stage = stone(45), band = stone(41), shaft = stone(36);
  console.log('Balmoral tower display RGB', { shaft, stage, band });
  assert.ok(stage[0]! > stage[2]! + 45 && stage[1]! > stage[2]! + 12);
  assert.ok(luma(stage) < .75*luma(band) && luma(shaft) < .73*luma(stone(32.4)));
  const dialShader = shader(mesh(built.group, dial).material).fragmentShader;
  assert.equal(mesh(built.group, dial).material.defines?.FLOOD_COLOUR, 'vec3( 1.0, 0.94, 0.8 )');
  assert.equal(block(dialShader, 'balmoral-tower-grade'), '');
});

test('the Balmoral shaft and clock-stage base have sharp luma steps at the built stone courses', () => {
  const stone = towerStone();
  const step = (bottom: number, top: number) => {
    const rows = Array.from({length:11}, (_, i) => luma(stone(bottom+(top-bottom)*i/10)));
    return Math.max(...rows.slice(1).map((row, i) => Math.abs(row-rows[i]!)));
  };
  const shaft = step(31.9,33), stage = step(41,42.5);
  console.log('Balmoral course adjacent luma steps', { shaft, stage });
  assert.ok(shaft > 45 && stage > 40);
});

// Re-pinned (Arthur 2026-11-28 23:12/23:15 ruling: graded floodlight replaces the violet wash); the unlit sample moves under the stage top, lowered 1.6 m to 47.6 m.
test('the Balmoral crown takes a warm floodlight, red over green over blue', () => {
  const source = shader(mesh(built.group, structure).material).fragmentShader;
  const cap = (height: number) => {
    const vars = { vStationLampWorld: [55, base+loweredW55(height), -126], diffuseColor: [.1, .1, .1, 1], totalEmissiveRadiance: [.012, .012, .014], uStationLampLevel: 1 };
    glsl.run(block(source, 'balmoral-crown'), { vars });
    return display(vars.totalEmissiveRadiance);
  };
  const rgb = cap(54);
  console.log('Balmoral crown display RGB', rgb);
  assert.ok(rgb[0]! > rgb[2]! + 60 && rgb[1]! > rgb[2]! + 40 && rgb[2]! < 86);
  assert.deepEqual(cap(47), display([.012, .012, .014]));
});

test('North Bridge clear-night glazing carries warm glints above the pendants and dark bars', () => {
  const glazing = mesh(built.group, roof);
  const { fragmentShader, uniforms } = shader(glazing.material);
  const rect = uniforms.uWaverleyRoofRect!.value as THREE.Vector4;
  const map = uniforms.uWaverleyRoofLight!.value as THREE.DataTexture;
  const data = map.image.data as Uint8Array;
  const { width, height } = map.image;
  const heads = built.group.getObjectByName('waverley-roof')!.userData.platformLampHeads as number[];
  const [x,,z] = heads.slice(0,3) as [number, number, number];
  const code = block(fragmentShader, 'station-light') + block(fragmentShader, 'waverley-roof-transmission');
  function sample(point: number[], normal: number[], eye: number[], albedo = .20, fog = 0, snow = 0, wet = 0) {
    const vars = {
      vStationLampWorld: point, vStationLampNormal: normal, cameraPosition: eye,
      diffuseColor: [.062, .062, .062, 1], sampledDiffuseColor: [albedo, albedo, albedo, 1],
      uStationLampLevel: 1, uStationLampSnow: snow, uStationLampFog: fog, uWaverleyRoofRect: rect.toArray(),
      uWaverleyRoofLight: new Sampler(null), uWaverleyRoofWet: wet, totalEmissiveRadiance: [0, 0, 0],
    };
    glsl.run(code, {
      vars, fns: { texture2D: (_sampler, uv) => {
        const [u, v] = uv as [number, number];
        const px = u*width-.5, py = v*height-.5;
        const i = Math.floor(px), j = Math.floor(py);
        const texel = (a: number, b: number) => data[THREE.MathUtils.clamp(b,0,height-1)*width+THREE.MathUtils.clamp(a,0,width-1)]!/255;
        const lerp = THREE.MathUtils.lerp;
        return [lerp(lerp(texel(i,j),texel(i+1,j),px-i), lerp(texel(i,j+1),texel(i+1,j+1),px-i), py-j), 0, 0, 1];
      }},
    });
    return display(vars.totalEmissiveRadiance);
  }
  const overLamp = (zOffset: number, albedo = .20, fog = 0, snow = 0, slope = .37, wet = 0) =>
    sample([x,9,z+zOffset], [slope,1,0], [x+34,16.73,z], albedo, fog, snow, wet);
  const glint = overLamp(0), shoulder = overLamp(11), bar = overLamp(0,.57);
  const fogGlint = overLamp(0,.20,1), snow = overLamp(0,.20,0,1), flat = overLamp(0,.20,0,0,0);
  console.log('Roof display RGB', { glint, shoulder, bar, fogGlint, snow, flat });
  assert.ok(luma(glint) > luma(fogGlint)+5 && luma(glint) < 244);
  assert.ok(luma(glint)-luma(shoulder) > 45 && luma(bar) < .15*luma(glint));
  assert.deepEqual(overLamp(0,.20,0,0,.37,1), fogGlint);
  assert.deepEqual(snow, [0, 0, 0]);
  assert.ok(luma(flat) < .12*luma(glint));

  // Ray hits on midtone glass in the frozen 1280 × 800 North Bridge view.
  // Wet is the control here because it suppresses only the clear transmission term.
  const cam = camera('wv-roof-from-north-bridge');
  const ray = new THREE.Raycaster();
  built.group.updateMatrixWorld(true);
  // Wave 3 re-pin: the roof's light is now pools round the pendants (waverley-night.ts WAVERLEY_ROOF_POOL_REACH), so the six fixed pixels
  // of round 27 fell on dark glass between them. The probes are now the first six pixels, scanning the near slopes (within 85 m, where the clear glint is whole), whose glass lies on a
  // pool's shoulder (interior light 0.55-0.7: where the clear glint is strong, not a pool's core); the assertion on them is unchanged.
  const lightAt = (x: number, z: number) => {
    // bilinear, as the shader's texture2D (and `sample` above) reads it
    const px = (x-rect.x)*rect.z*width-.5, py = (z-rect.y)*rect.w*height-.5, i = Math.floor(px), j = Math.floor(py);
    const at = (a: number, b: number) => data[THREE.MathUtils.clamp(b,0,height-1)*width+THREE.MathUtils.clamp(a,0,width-1)]!/255;
    const lerp = THREE.MathUtils.lerp;
    return lerp(lerp(at(i,j),at(i+1,j),px-i), lerp(at(i,j+1),at(i+1,j+1),px-i), py-j);
  };
  const probes: [number, number][] = [];
  for (let py = 470; py < 590 && probes.length < 6; py += 4) for (let px = 580; px < 1240 && probes.length < 6; px += 23) {
    ray.setFromCamera(new THREE.Vector2((px+.5)/640-1,1-(py+.5)/400), cam);
    const hit = ray.intersectObject(glazing, false)[0];
    if (hit?.normal && hit.distance < 85 && Math.abs(hit.normal.x) > .10 && lightAt(hit.point.x,hit.point.z) > .55 && lightAt(hit.point.x,hit.point.z) < .7) probes.push([px,py]);
  }
  assert.equal(probes.length, 6, 'six pool-shoulder pixels on the near slopes');
  const reads = probes.map(([px,py]) => {
    ray.setFromCamera(new THREE.Vector2((px!+.5)/640-1,1-(py!+.5)/400), cam);
    const hit = ray.intersectObject(glazing, false)[0];
    assert.ok(hit?.normal && Math.abs(hit.normal.x) > .10);
    const p = hit.point.toArray(), n = hit.normal.toArray(), eye = cam.position.toArray();
    return { clear: sample(p,n,eye), wet: sample(p,n,eye,.20,0,0,1) };
  });
  console.log('North Bridge projected midtone display RGB', reads);
  assert.ok(glint[0]! >= glint[2]!+15 && shoulder[2]! > shoulder[0]!);
  assert.ok(reads.every(({ clear, wet }) => luma(clear) > luma(wet)+16 && clear[0]! > clear[2]!+22));
});

function officeShader(material: THREE.Material) {
  const source = shader(material).fragmentShader;
  const from = source.indexOf('float winHash(');
  const end = source.indexOf('#include', source.indexOf('vec3 winOffice(', from));
  const tile = source.indexOf('float gk =', from);
  return new Glsl(source.slice(from, tile > 0 ? Math.min(tile,end) : end).replace(/^\s*#.*$/gm, ''));
}

function bays(code: Glsl, floor: number, width: number, seed: number, rect: readonly number[], firstBay = 0) {
  return Array.from({length:width}, (_, bay) => {
    const rgb = code.call('winOffice', [[firstBay+bay+.5, floor+.55], [.30,.13], seed, 1, [...rect], .44, .9, 420],
      { vars: { uOfficeFog: 0 } });
    return luma(rgb as number[]) > .30;
  });
}
const row = (panes: boolean[]) => panes.map(lit => lit ? '#' : '.').join('');
const longestDark = (pattern: string) => Math.max(...pattern.split('#').map(run => run.length));

test('the Crick breaks each visible occupied floor into lit and dark suites', () => {
  const central = createMaterials();
  try {
    const code = officeShader(central.officesAtNight.get('curtain')!);
    const rows = [1,2,3,4,5,6,7].map(floor => row(bays(code, floor, 80, 2.98, [.03125,.96875,.2375,.975])));
    console.log('Crick bay masks on floors 1–7', rows);
    for (const index of [0,1,3,5]) {
      assert.ok(longestDark(rows[index]!) >= 14 && longestDark(rows[index]!) <= 19);
      assert.ok(rows[index]!.replaceAll('.', '').length >= 64);
    }
    assert.notEqual(rows[0], rows[1]);
    for (const index of [2,6]) assert.equal(rows[index], '.'.repeat(80));
  } finally { central.owned.forEach(m => m.dispose()); }
});

test('Platform 37 timber offices have adjacent occupied floors and a 50–60% occupancy share', () => {
  const central = createMaterials();
  try {
    const code = officeShader(central.officesAtNight.get('timber')!);
    const glass = [.14,.86,1/4.2,.98];
    const rows = Array.from({length:11}, (_, floor) => row(bays(code, floor, 18, 6.99, glass, 6*128)));
    const occupied = rows.map(pattern => pattern.replaceAll('.', '').length >= 14);
    console.log('Platform 37 bay masks', rows);
    assert.equal(occupied.filter(Boolean).length, 6);
    assert.ok(occupied.some((lit, index) => lit && occupied[index+1] && !occupied[index+2]));
    assert.equal(rows.filter(pattern => pattern === '.'.repeat(18)).length, 5);
    const acrossSectionBoundary = [5,6].flatMap(section => bays(code, 7, 9, 6.99, glass, section*128));
    assert.ok(acrossSectionBoundary.filter(Boolean).length > 0 && acrossSectionBoundary.filter(Boolean).length < 14);
  } finally { central.owned.forEach(m => m.dispose()); }
});

function camera(view: 'wv-roof-from-north-bridge' | 'wv-calton-hill-panorama') {
  const spec = cameraSpecs[view];
  const result = new THREE.PerspectiveCamera(spec.fov, 1.6, .5, 9000);
  result.position.fromArray(spec.pos);
  result.lookAt(new THREE.Vector3().fromArray(spec.target));
  result.updateMatrixWorld();
  return result;
}
async function waverleyWeather(forced: 'clear' | 'fog') {
  const model = buildWaverleyScene({ lighting: false });
  const view = await loadWaverleyScene({
    modelLoader: async () => ({ buildWaverleyScene: () => model }),
    geometryLoader: async () => ({ default: waverleyData }),
  });
  const climate = createWaverleyWeather(view, { mode: 'forced', forced });
  const sky = view.scene.children.find(o => o instanceof THREE.Mesh && o.geometry.type === 'SphereGeometry') as THREE.Mesh<THREE.BufferGeometry, THREE.Material>;
  const update = (cam: THREE.PerspectiveCamera, hour: string, wallMs: number) =>
    climate.update({ camera: cam, target: new THREE.Vector3(), timeMs: Date.parse(`2026-11-20T${hour}:00Z`), wallMs });
  return { scene: view.scene, sky, update, dispose() { climate.dispose(); view.dispose(); } };
}

test('round 27 night programs keep the main day-clear fingerprints, material identities and Perth weather receipts', async () => {
  const local = await waverleyWeather('clear');
  const cam = camera('wv-roof-from-north-bridge');
  const kx = new THREE.Scene(), world = addWorld(kx, { grid: false });
  const central = addKxCentral(kx, track as KxData);
  const atmosphere = createAtmosphere({ scene: kx, world, sites: null, kingsCrossNightFog: true });
  const kxOffices = ['kxcentral-curtain', 'kxcentral-timber'].map(name => mesh(kx, name));
  const variants = kxOffices.map(office => buildingNightMaterialsOf(office)!);
  const wv = [tower, structure, roof, dial].map(name => mesh(local.scene, name));
  const originals = wv.map(m => m.material);
  const daylight = () => [...originals, local.sky.material, kxOffices[0]!.material].map(fingerprint);
  const clear = weatherState(forcedObservation('clear'));
  try {
    local.update(cam, '12:00', 0);
    const day = daylight(), keys = originals.map(m => m.customProgramCacheKey());
    const timberDay = fingerprint(kxOffices[1]!.material);
    assert.deepEqual(day, [
      // re-pinned (Waverley wave 15 pass 2, the p1 LAND score: the Balmoral tower's day program takes the street fronts' tint, balmoralStreetTint, so the tower lit by day matches the tinted body)
      // wave 21 re-pin (frontage tone): the Balmoral facade/tower day programs take the day-only balmoralTone21 (waverley-frontage-tone.ts); their night programs keep main's bytes (was 76f08e6a)
      /* re-pinned (Waverley wave 16 material, F6/F2 deliberately: a Balmoral night program: the street rule (day-gated) and the tower-foot flood; same assertion; was af3d38c5) */ /* re-pinned (Waverley wave 18 weathering, F6 deliberately: the Balmoral tower program: the honey street tint; same assertion; was 5bdaa0ec) */ /* re-pinned again (Waverley wave 18 weathering, F6 deliberately: p3: the tower takes the paint soot; same assertion; was 990762bf) */ /* re-pinned (Waverley wave 19 weathering, F6 deliberately: the Balmoral tower day program: banded, streaked soot under its ledges, by day only; same assertion; was d4f8f198) */ /* re-pinned (Waverley wave 24 crown2 on wave 24 relief, F6 deliberately: the Balmoral tower day program: balmoralTone21's day-only tower west-face lift (BALMORAL_W21_TONE.towerWest) combined with the relief's day code; night bytes unchanged; same assertion; was efe998ca) */ /* wave 26 frontage re-pin (F1/F6 deliberately: the Balmoral day programs take balmoralWarm26 and frontagePaint26 and balmoralFacade25's heavier soot and deeper reveals, waverley-frontage-tone.ts; day only, the night bytes keep theirs; same assertion; was 0f178cda) */ /* re-pinned (Waverley wave 27 frontage, F6 deliberately: the Balmoral tower day program takes the day-only balmoralStone27 (as the body's stone; waverley-frontage-tone.ts); day only, the night bytes keep theirs; same assertion; was 3c9de7c6) */ /* re-pinned (Waverley wave 27 frontage pass 2, F6 deliberately: balmoralStone27's Mound lift 1.5, was 1.06 (the Mound walls toward R-wv2-b's median); day only; same assertion; was 499e51a9) */ /* re-pinned (Waverley wave 31 frontage, F6/F1 deliberately: the Balmoral tower day program adds BALMORAL_W31 (the street fronts red-brown with bays and soot, a modillion row, the Mound's upper band greyer, its lower highlights held, the tower shaft red-brown), day-gated so the night programs keep their bytes; same assertion; was afd76743) */ /* re-pinned (Waverley wave 33 frontage, F6 deliberately: BALMORAL_W32's street tint and block tone in the day program; same assertion; was a6866cbc) */ /* re-pinned (Waverley wave 34 balmoral, F1/F2/F6 deliberately: the Balmoral day programs add BALMORAL_W34 / BALMORAL_DIAL_34; same assertion; was 67e2e794) */ /* re-pinned (Waverley wave 37 balmoral, F1/F6 deliberately: balmoralStone37 in the Balmoral day programs (street fronts lifted, the Mound corner one ochre, shopfronts, the cap's seams) and the attic panes numbered in paintStone for the night; same assertion; was b07ec181) */ /* re-pinned (Waverley wave 38 balmoral, F6/F1 deliberately: balmoralStone38 last in the Balmoral facade, paint and tower day programs (the street fronts the Mound's hue and saturation, the clock stage no paler than the body); the night programs take balmoralNight38 and the shop interiors; same assertion; was 0533bd90) */ /* re-pinned (Waverley wave 39 balmoral, F6/F1 deliberately: balmoralStone39 last in the Balmoral facade, paint and tower day programs (the stone greyer storey by storey up to the gables, the south face sooted), the facade's reveal and glass window lists sized by storey; day-gated, night programs unchanged; same assertion; was fa04572c) */ /* re-pinned (Waverley wave 42 balmoral, deliberately: the Balmoral facade's day and night programs redraw the street ground floor and the Mound's second and third floors (waverley-balmoral-w42.ts); by day the facade, tower and paint programs take the street fronts' red-brown, the facade the Mound's soot, the new glass's sky and the hold-offs on wave 34 and the contact shadows; after dark the paint's roofline spares the Mound gables' stone; same assertion; was 654e375c) */ /* re-pinned (Waverley wave 43 balmoral, deliberately: balmoralToneW43 last in the Balmoral facade, paint and tower day programs (the Mound face honey-buff, the street fronts redder, the ground-floor hoods in the wall's hue, the window heads' shadow), waverley-balmoral-w43.ts; day-gated, night programs unchanged; same assertion; was 39156296) */ /* re-pinned (Waverley wave 44 balmoral, F1/F6 deliberately: the hotel's day programs take balmoral-tone-44, the street fronts' reveals, storey shadow bands and redder stone and the south bay fronts' shade, waverley-balmoral-w44.ts (pass 4: the south fronts at 0.55, the red eased to x1.01; pass 5: the bed mouldings in the walls' tint, the fronts eased far off); same assertion; was 630e890a) */ /* re-pinned (Waverley wave 49 balmorsoot pass 2, F6/F1 deliberately: the Balmoral tower day program adds the day-only balmoral-tower-soot-49 chunk, the shaft under the clock stage graded as the sooted body; stage, crown and turrets keep their output; night bytes unchanged; same assertion; was fdeb6e14) */ /* re-pinned (Waverley wave 50 balmorcourse, F6/F1 deliberately: the Balmoral tower day program: the shaft's drip bands and tongues under its ledges at mean 1 (balmoralShaftW50); same assertion; was e8a02385) */ /* re-pinned (wave 55 crown, F2, the owner's ruling of 2026-12-29: the Balmoral's clock stage and its ledges 1.2 m lower; same assertion; was 391d603b) */ '081a9f98ae3acd023481070d578604a769d510a26d56080253154245753e40e4', /* re-pinned (Waverley wave 32 frontage, F6/F1 deliberately: the Balmoral day programs add the day-gated balmoralStone32 chunk; night bytes unchanged; same assertion; was 0c11d25b) */
      // re-pinned (Waverley wave 15, F6/F3/F4: the Balmoral facade's day program adds the street fronts' tint (balmoralStreetTint) and the frontage paint's day program adds the coursed stone and the hotel stone's tint (paint-stone), so these day fingerprints change; the night code is unchanged in kind)
      // wave 21 re-pin (frontage tone over Balmoral's): the frontage paint day program combines Balmoral's west-dressing tint with the day-only balmoralTone21 and the abutment's day lift; its night program keeps main's bytes (was 2b6964d1)
      // wave 22 re-pin (frontage, F1/F3/F6 deliberately): the frontage paint day program takes the day-only frontagePaint22 (graded slate, sooted attic, grey piers; waverley-frontage-tone.ts); its night program keeps main's bytes; same assertion (was 2a92c04a)
      // re-pinned (Waverley wave 34 bridge, F4 deliberately: the frontage paint program takes bridgeWeatherW34, Waverley Bridge's weathered girder and jointed parapet; same assertion; was 261d3b52)
      /* re-pinned (Waverley wave 16 material, F6/F2 deliberately: a Balmoral night program: the street rule (day-gated) and the tower-foot flood; same assertion; was 1e6e0def) */ /* re-pinned again (Waverley wave 17 material on wave 17 form: both branches re-pinned this frontage-paint program, the bowed bays' box literals and the tower-foot / stack marks together; same assertion; was af9e9d63, main's 5d8c45bc) */ /* re-pinned (Waverley wave 18 weathering, F6 deliberately: the frontage paint program: the honey street tint and the crown lead block (night only); same assertion; was a9273e72) */ /* re-pinned again (Waverley wave 18 weathering, F6 deliberately: p3 on the wave-18 roofscape: the paint soot on the hotel stone, combined with the roofscape's NE turret clause; same assertion; was 9416d1be) */ /* re-pinned (Waverley wave 19 weathering, F6 deliberately: the frontage paint day program: banded, streaked soot above the cornice, by day only; same assertion; was 8d6b457a) */ /* re-pinned (Waverley wave 20 Balmoral, F6 deliberately: the frontage paint day program: the hotel stone on the west face lifted with its walls, by day only (the night paint program does not carry it); same assertion; was d1c9275b) */ /* re-pinned (Waverley wave 21 Balmoral, F1 deliberately: the frontage paint day program: the west face's dressings, picked by their vertex colour, take a pale tint by day only (the night paint program does not carry it); same assertion; was 9f226e39) */ /* wave 24 re-pin (frontage relief, F1/F6 deliberately: the frontage paint day program takes the day-only soffit shade, frontageRelief24, and the parapet deck-side sun term, waverley-frontage-tone.ts / waverley-frontage.ts; its night program keeps main's bytes; same assertion; was c155b5c3) */ /* re-pinned (Waverley wave 24 crown2 on wave 24 relief, F6 deliberately: the frontage paint day program: balmoralTone21's day-only tower west-face lift (BALMORAL_W21_TONE.towerWest) combined with the relief's day code; night bytes unchanged; same assertion; was f90dd33d) */ /* wave 25 re-pin (Balmoral lead, F1/F6 deliberately: the shared paint's day program takes frontagePaint25 (the lead a pale grey, the Mound faces' attic stone lifted), waverley-frontage-tone.ts; day only, its night program keeps its bytes; same assertion; was 0f3b6db9) */ /* wave 26 frontage re-pin (F1/F6 deliberately: the Balmoral day programs take balmoralWarm26 and frontagePaint26 and balmoralFacade25's heavier soot and deeper reveals, waverley-frontage-tone.ts; day only, the night bytes keep theirs; same assertion; was 8ef98e85) */ /* re-pinned (Waverley wave 27 frontage, F6 deliberately: the frontage paint day program takes the day-only balmoralStone27 and frontageSlate27 (the far east-facing slate darker; waverley-frontage-tone.ts); day only, the night bytes keep theirs; same assertion; was f883bf11) */ /* re-pinned (Waverley wave 27 frontage pass 2, F6 deliberately: balmoralStone27's Mound lift 1.5, was 1.06 (the Mound walls toward R-wv2-b's median); day only; same assertion; was cabc509c) */ /* re-pinned (Waverley wave 28 frontage, F6/F1 deliberately: the Balmoral day programs take the day-only balmoralStone28, gables, streaks, bays, soffits; night bytes unchanged; same assertion; was c6de9fe6; pass 4, the streaks off the even pitch, was d5a5f46d; pass 4b, the Mound volutes in the gables' tone, was 21bb1618; pass 4c, the volute tone on every face but the street fronts', was 7db0133c) *//* re-pinned (Waverley wave 29 frontage, F6/F1/F2 deliberately: the Balmoral facade and frontage paint day programs take the day-only balmoralStone29 (pass 6: its mid-tone hue and warm bands) (waverley-frontage-tone.ts); night programs unchanged; same assertion; was e8313b18) */ /* re-pinned (Waverley wave 30 frontage, F1/F6 deliberately: the Balmoral facade day program takes the day-only balmoralStone30 (shadow bands under the frieze, balcony and sills, soot streaks, bays parted, the Mound's splays) (waverley-frontage-tone.ts); night programs unchanged; same assertion; was 399b1c11) */ /* re-pinned (Waverley wave 31 frontage, F6/F1 deliberately: the frontage paint day program adds BALMORAL_W31 (the street fronts red-brown with bays and soot, a modillion row, the Mound's upper band greyer, its lower highlights held, the tower shaft red-brown), day-gated so the night programs keep their bytes; same assertion; was 6048ca4c) */ /* re-pinned (Waverley wave 31 frontage pass 4, F6 deliberately: the frontage paint day program: BALMORAL_W31's red-brown over the whole roofscape, the Mound's upper band lighter; day-gated; same assertion; was fb659114) */ /* re-pinned (Waverley wave 31 frontage pass 4b, F6 deliberately: the frontage paint day program: BALMORAL_W31's red-brown on the tower's own paint stonework, the clock stage; day-gated; same assertion; was c8bdcdd9) */ /* re-pinned (Waverley wave 33 frontage, F6 deliberately: BALMORAL_W32's street tint and block tone in the day program; same assertion; was bfd4d775) */ /* re-pinned (Waverley wave 34 balmoral, F1/F2/F6 deliberately: the Balmoral day programs add BALMORAL_W34 / BALMORAL_DIAL_34; same assertion; was f489193e) */ /* re-pinned (Waverley wave 35 attic, F1/F6 deliberately: the frontage paint day program adds balmoralStone35; same assertion; was b68b7006) */ /* re-pinned (Waverley wave 36 balmoral, F1/F6 deliberately: the frontage paint day program: balmoralStone36 (the Mound return, the North Bridge turret) and the lighter soffits and courses; night bytes unchanged; same assertion; was 884d2370) */ /* re-pinned (Waverley wave 36, F1+F3 deliberately: the Balmoral stone block and the North Bridge parapet block now both in the frontage paint's day program; same assertion; was b9178930) */ /* re-pinned (Waverley wave 37 balmoral, F1/F6 deliberately: balmoralStone37 in the Balmoral day programs (street fronts lifted, the Mound corner one ochre, shopfronts, the cap's seams) and the attic panes numbered in paintStone for the night; same assertion; was f8c25b58) */ /* re-pinned (Waverley wave 38 balmoral, F6/F1 deliberately: balmoralStone38 last in the Balmoral facade, paint and tower day programs (the street fronts the Mound's hue and saturation, the clock stage no paler than the body); the night programs take balmoralNight38 and the shop interiors; same assertion; was 4e778202) */ /* re-pinned (Waverley wave 39 balmoral, F6/F1 deliberately: balmoralStone39 last in the Balmoral facade, paint and tower day programs (the stone greyer storey by storey up to the gables, the south face sooted), the facade's reveal and glass window lists sized by storey; day-gated, night programs unchanged; same assertion; was 5fab9533) */ /* re-pinned (Waverley wave 39 wbridge on wave 39 Balmoral, F4 deliberately: the frontage paint day program now carries both balmoralStone39 and the wbridge abutment, span-joint and band-stone blocks; same assertion; was 6b5b4f8d) */ /* re-pinned (Waverley wave 40 wbridge, F4/F6 deliberately: the frontage paint program adds the girder's lower flange (waverley-wbridge-w40.ts flangeW40, day and night alike) and the w34 rust no longer climbs the web (WAVERLEY_WEATHER_W34.edge [0.2,0,0]); same assertion; was d12224ef) */ /* re-pinned (Waverley wave 40 stack: wbridge + northbridge combined, deliberately: the frontage paint program carries the flange and the North Bridge w39 blocks together; same assertion; was ca861080) */ /* re-pinned (Waverley wave 42 balmoral, deliberately: the Balmoral facade's day and night programs redraw the street ground floor and the Mound's second and third floors (waverley-balmoral-w42.ts); by day the facade, tower and paint programs take the street fronts' red-brown, the facade the Mound's soot, the new glass's sky and the hold-offs on wave 34 and the contact shadows; after dark the paint's roofline spares the Mound gables' stone; same assertion; was 0e05cba6) */ /* re-pinned (Waverley wave 42 balmoral pass 5, deliberately: the facade's upper-row redraw only near the Mound face, its archivolt reveal and relief hood and balustrade, by day the ground floor's frames lifted, only blue glass taking the sky and the Mound's west faces warmed (waverley-balmoral-w42.ts); same assertion; was 1619ca69) */ /* re-pinned (Waverley wave 42 stack: balmoral and nbridge combined, deliberately; same assertion; was 0930c80a) */ /* re-pinned (Waverley wave 43 balmoral, deliberately: balmoralToneW43 last in the Balmoral facade, paint and tower day programs (the Mound face honey-buff, the street fronts redder, the ground-floor hoods in the wall's hue, the window heads' shadow), waverley-balmoral-w43.ts; day-gated, night programs unchanged; same assertion; was 0e5ee5ad) */ /* re-pinned (Waverley wave 43 balmoral pass 3, deliberately: balmoralToneW43's Mound lift to ~140/125/104 (facade and paint day programs) and the storey heads' hard shadow bands (facade); day-gated; same assertion; was 187a17fe) */ /* re-pinned (Waverley wave 43 stack: balmoral + nbridge combined, deliberately; same assertion; was 6bd7e48f) */ /* re-pinned (Waverley wave 44 balmoral, F1/F6 deliberately: the hotel's day programs take balmoral-tone-44, the street fronts' reveals, storey shadow bands and redder stone and the south bay fronts' shade, waverley-balmoral-w44.ts (pass 4: the south fronts at 0.55, the red eased to x1.01; pass 5: the bed mouldings in the walls' tint, the fronts eased far off); same assertion; was 94aa9b99) */ /* re-pinned (Waverley wave 48 pierface, F3 deliberately: the frontage structure's day paint adds the day-only north-pierface-w48 chunk, the North Bridge pier faces' channelled, sooted rustication; night bytes unchanged; same assertion; was b9f3897b) */ /* re-pinned (Waverley wave 49 balmorsoot, F6/F1 deliberately: the frontage paint day program adds the day-only balmoral-paint-soot-49 chunk, the street fronts' roofscape and relief stone darker and greyer-brown; night bytes unchanged; same assertion; was 1a855340) */ /* re-pinned (Waverley wave 52 balmortone, F6/F1 deliberately: the Balmoral facade and frontage paint day programs take balmorToneW52 (the sunlit Mound faces weathered in broad warm patches, lower and greyer; the street fronts above the shops grey-brown; waverley-balmortone-w52.ts); day-gated, night bytes unchanged; same assertion; was 7776cfb1) */ /* re-pinned (Waverley wave 52 balmortone pass 3, F6/F1 deliberately: balmorToneW52 now tones the facade per pier and bay column and storey with soot runs, the paint per planar face and band, and the street fronts a neutral grey-brown; day-gated, night bytes unchanged; same assertion; was 1ddfdb88) */ /* re-pinned (Waverley wave 52 balmortone pass 4, F6/F1 deliberately: balmorToneW52 keeps the Mound stone honey (no greying, chroma x1.12, warm darkening), softens and breaks the columns per stone block, and eases the soot toward a cap; day-gated, night bytes unchanged; same assertion; was 7128784c) */ /* re-pinned (Waverley wave 52 balmortone pass 5, F6/F1 deliberately: balmorToneW52's honey eased (chroma x1.0, warm 1/1.03/1.2) and the darkest paint faces darkened without the warm term; day-gated, night bytes unchanged; same assertion; was 7f955864) */ /* re-pinned (Waverley wave 53 eastfront, F6/F1 deliberately: eastFrontW53 after balmorToneW52 in the Balmoral day facade and paint programs: whole-bay weathering patches, the street fronts a browner soot, their projections paler (pass 5: the tile's dressings kept pale through the patches, the Mound patches deeper); day-gated, night bytes unchanged; same assertion; was 2d8d63bf) */ /* re-pinned (Waverley wave 55 rockpier, F3 deliberately, the owner's ruling of 2026-12-29 on North Bridge's pier tops: the frontage paint day program carries the piers' raised cap heights; same assertion; was cee5a7a6) */ /* re-pinned (Waverley wave 55 stack: rockpier and crown combined, deliberately; same assertion; was b7e03149) */ '2f67b08923925ade2ca4102799e3ff71f4759fe9389ceba584174b9e516f9d41', // re-pinned wave 13 (F1, the canted Balmoral street bays widen the hotel facade's box the frontage paint's program carries as literals, x max 95.900 -> 96.032 and z min -143.500 -> -143.850; no shader logic changes; was 06ce5ce5); earlier: re-pinned wave 5 (F4, scorer w5-bridges p1): the frontage paint's day program adds the warm-key-only bridgeSun term (waverley-frontage.ts), so the Waverley Bridge elevation reads sunlit by day and plain under the moon /* re-pinned (Waverley wave 32 frontage, F6/F1 deliberately: the Balmoral day programs add the day-gated balmoralStone32 chunk; night bytes unchanged; same assertion; was 5a99f5d0) */ /* re-pinned (Waverley wave 41 stack: nbpiers and hotel combined, deliberately; same assertion; was 76b39c78) */ /* re-pinned (Waverley wave 41 stack: nbpiers and hotel combined, deliberately, after the hotel cheek fix; same assertion; was d8ac7f68) */
      // re-pinned (Waverley wave 27 roof, S1 item 2 deliberately: the mapped roofs' day program's WAVERLEY_W26_GLASS_BARS fade on slopes seen edge-on (graze, wv-waverley-bridge-east's far slope) and, where the bars are in, divide wave 22's cross joints and the cassette map's own transoms down to `lap` of their lift (faint laps, not a grid); pass 4 (w27 roof p1 score, graph paper): the map's transoms and the joints divided out whole near, the slope's own staggered transoms dimmer than the bars; pass 5, the bars' footprints from the view-space position (no lit seam rows); day only (WAVERLEY_SHEEN_DAY), the night program's output at full night unchanged; same assertion; was 7575fd11)
      // re-pinned (Waverley wave 26 roof, S1 item 2 deliberately: the mapped roofs' day program adds WAVERLEY_W26_GLASS_BARS, bright cassette bars down the fall line on the near slopes only, faded by on-screen size (pass 4: and out again very close; pass 6, the scorer's roof p1: each bar at most 1.5 px wide, growing only with on-screen size, softer, and a bar midway between the mullions on the nearest rows); the night program's output at full night unchanged; same assertion; then 4f938810, 0d113df8; was 919ca5e6)
      // re-pinned (Waverley wave 28 roof, S1 deliberately: the mapped roofs' day program: no midway bar, thicker brighter bars over darker glass (WAVERLEY_W26_GLASS_BARS), laps every 3.6 m, the transom glint taken back out where the near bars are in (w28GlintOutChunk), the slopes turned from the sun darker (WAVERLEY_W25_SUN_FACE.shade); day only (WAVERLEY_SHEEN_DAY), the night program's output at full night unchanged; same assertion; was 47372cfd)
      // re-pinned (Waverley wave 28 roof pass 3, S1 deliberately: the w28 roof p2 score's dark smudge band in wv-waverley-bridge-east: the mapped roofs' day program no longer divides out the map's transoms (already at the pane's albedo, wave 12); day only; same assertion; was 80dd1f90)
      /* re-pinned (Waverley wave 25 roof, S1 deliberately: the mapped roofs' day program adds WAVERLEY_W25_SUN_FACE, each slope by its orientation to the sun, silver to the crest with dark bars or a darker blue-grey, capped and faded to a darker blue-grey far off (pass 2; pass 4 ~7% lower again), faded with WAVERLEY_SHEEN_DAY, so by day only; the night bytes are main's; same assertion; was 09d145a6) */ /* re-pinned (Waverley wave 22 roof, S1 deliberately: the mapped roofs' day program adds the cassettes' fold grade, near per-cassette reflection, bright mullions and silver tint, waverley-roof.ts WAVERLEY_W22_CASSETTE, faded with WAVERLEY_SHEEN_DAY, so by day only; pass 3 adds the mullions' close fade; pass 4 (w22 roof p1 score: a tile grid) finer bars, sparse joints in place of the wave 12 lines, calmer cassette tone, the bars' lift 0.9; same assertion; was c72a985c) */ /* re-pinned (Waverley wave 29 roof, S1 deliberately: the mapped roofs' day program adds WAVERLEY_W29_GLASS, 1.2 m / 2.4 m bars carrying the dark-glass and bright-bar split to the mid and far slopes, mean-preserving, at most 1.2 px; day only (WAVERLEY_SHEEN_DAY), the night program's output at full night unchanged; same assertion; was 3aaf5f54) */ 
      /* re-pinned (Waverley wave 30 roof, S1 deliberately: the mapped roofs' day program adds WAVERLEY_W30_GLARE, the near sun-facing glass darker off the sun's lobe and up to 1.3 x its own light at it (pass 2: a gain, no added sun tone), faded with WAVERLEY_SHEEN_DAY, so by day only; the night program's output at full night unchanged; same assertion; was d28a7267) */ /* re-pinned (Waverley wave 31 roof, S1 deliberately: the mapped roofs' day program adds WAVERLEY_W31_GLARE, the near sun-facing glass up to 2.4 x its own light as the view ray mirrored in the slope turns toward the sun, a gain with no added tone, faded with WAVERLEY_SHEEN_DAY, so by day only; the night program's output at full night unchanged; same assertion; was a498d2d1) */ /* re-pinned (Waverley wave 31 roof2, S1 deliberately: WAVERLEY_W31_GLARE's broad lobe eased to 1.8 and a narrow capped core added toward the mirrored sun (w31 roof p1 score: a tight near-white hot spot), still a gain faded with WAVERLEY_SHEEN_DAY, so by day only; the night program's output at full night unchanged; same assertion; was fef5df21) */ /* re-pinned (Waverley wave 31 roof2 pass 3, S1 deliberately: WAVERLEY_W31_GLARE's core a tight bloom, a narrow R.L band faded beside the gable wall (w31 roof p2 score), still a gain faded with WAVERLEY_SHEEN_DAY, so by day only; the night program's output at full night unchanged; same assertion; was ed9bfad6) */ /* re-pinned (Waverley wave 33 roof, S1 deliberately: the mapped roofs' day program adds WAVERLEY_W33_SKY, the sun-facing glass seen from above drawn toward an even silver tone by the mirrored view ray's angle to the sun (dark panes lifted, bars and the glare eased), a gain with no added tone, faded with WAVERLEY_SHEEN_DAY, so by day only; the night program's output at full night unchanged; same assertion; was 6ac52843) */ /* re-pinned (Waverley wave 35 roof, S1 deliberately: the mapped roofs' day program adds WAVERLEY_W35_SHINE, whole sunlit slopes brighter between raised caps and cross-bars, gains faded with WAVERLEY_SHEEN_DAY, so by day only; the night program's output at full night unchanged; same assertion; was e5013211) */ /* re-pinned (Waverley wave 37 roof, S1 deliberately: the mapped roofs' day program adds w37SlopeChunk, WAVERLEY_W37_SLOPE: waves 30-31's glare eased into a whole-slope shine, raised bar caps and dark cross-bars every metre, gains faded with WAVERLEY_SHEEN_DAY, so by day only; the night program's output at full night unchanged; same assertion; was 5ada94bd) */ /* re-pinned (Waverley wave 37 roof pass 3, S1 deliberately: WAVERLEY_W37_SLOPE's cross-bars firmer, 2 px / .38, by day only; same assertion; was 3afee13c) */ /* re-pinned (Waverley wave 38 roofglass, S1 deliberately: the mapped roofs' day program adds w38GlassChunk, WAVERLEY_W38_GLASS: the panes pulled to mid grey on the displayed colour after the output colour space, the bars, the glare and the dark rows held; faded with WAVERLEY_SHEEN_DAY, so by day only; the night program's output at full night unchanged; same assertion; was 35ebfe63) */ /* re-pinned (Waverley wave 39 roof, S1 deliberately: the mapped roofs' day program adds WAVERLEY_W39_GLASS on the displayed colour, each glazed slope its own tone and the far glass darker behind the lit gable heads, faded with WAVERLEY_SHEEN_DAY; was f1e9daa4) */ /* re-pinned (Waverley wave 40 roof, S1 deliberately: the mapped roofs' day program adds w40GlassChunk, WAVERLEY_W40_GLASS on the displayed colour after wave 39: the near panes pane to pane and slope to slope with a sky drift graded up each slope, the bars and glare kept, the far rows ramped dark to light over the part of each slope seen, looking west only, faded with WAVERLEY_SHEEN_DAY; the night program's output at full night unchanged; same assertion; was e2620d0d) */ /* re-pinned (Waverley wave 40 roof passes 4-4c, S1 deliberately: w40GlassChunk's pane, drift and slope spread fade as the glass turns edge-on (WAVERLEY_W40_GLASS.face) and both day blocks only where the eye stands over the roof (.above, wv-north-bridge-side's smudge, w40 p1 score), the far ramp ends past .farEnd (wv-overview kept), still faded with WAVERLEY_SHEEN_DAY; same assertion; was 193c6f8a) */ /* re-pinned (Waverley wave 41 roofglass, S1 deliberately: the mapped roofs' day program adds w41GlassChunk, WAVERLEY_W41_GLASS after the haze: the glass darker with a sky sheen set by the mirrored view ray and the white near bars held under barCap, looking west over the roof only, faded with WAVERLEY_SHEEN_DAY; the night program's output at full night unchanged; same assertion; was e7c464bb) */ /* re-pinned (Waverley wave 42 roof, S1 deliberately: the mapped roofs' day program adds WAVERLEY_W42_EAST_GLASS after wave 41, the east views' navy panes greyed and lifted toward R-wv1-a's silver, faded with WAVERLEY_SHEEN_DAY, so by day only; same assertion; was 4ffe53fb) */ /* re-pinned again (Waverley wave 42 roof pass 4: WAVERLEY_W42_EAST_GLASS.chroma .5 -> .2, the east glass neutral; day only; same assertion; was 00c0eb5b) */ /* re-pinned again (Waverley wave 42 roof pass 5: WAVERLEY_W42_EAST_GLASS bars and ramp, the east glass's fine bars and slope sheen; day only; same assertion; was 3d968509) */ /* re-pinned again (Waverley wave 42 roof pass 5c: WAVERLEY_W42_EAST_GLASS bars on world z, 0.15 m period between the mullions, still brighter than the panes; day only; same assertion; was 611b54e7) */ /* re-pinned (Waverley wave 43 roof, S1 deliberately: the mapped roofs' day program adds w43GlassChunk (waverley-roof-w43.ts WAVERLEY_W43_GLASS), the near panes looking west drawn to an even silver, bars and glare kept, faded with WAVERLEY_SHEEN_DAY, so by day only; same assertion; was d1e0e0ea) */ /* re-pinned again (Waverley wave 43 roof pass 4: WAVERLEY_W43_GLASS.ramp .94-1.06 -> .88-1.12, a firmer gutter-to-ridge grade on the evened near panes; day only; same assertion; was a89f8f4b) */ /* re-pinned (Waverley wave 45 roof, S1 deliberately: the mapped roofs' day program adds WAVERLEY_W45_FAR, each far row lit toward its ridge and shaded toward its furrow after the haze, (the east-view lapped panes withdrawn after the w45 roof p1 score); day only; same assertion; was 3051880b) */
      // re-pinned (Waverley wave 55 roof, S1 deliberately, owner ruling 2026-12-29: the mapped roofs' day program adds w55GlassChunk, waverley-roof-w55.ts, day only; same assertion; was a369ece5)
      'dd77fe38f746ba149808f7185951ac04e04a4745cc8e5cc73cc18cb0a47883b3', // re-pinned wave 13 roof (deliberately; S1 item 2, station baseline 30f13284: the transoms' lift 0.35 -> 0.25, a mullion every 0.4 m, the transom glint's gain and cap a quarter of wave 12's, waverley-roof.ts WAVERLEY_W12_CASSETTE_BARS and WAVERLEY_ROOF_TRANSOM_GLINT, still faded with WAVERLEY_SHEEN_DAY; same assertion); before that, 961e6729/629542d9; re-pinned wave 12 roof (deliberately; S1, station baseline 90b121cd: by day the cassettes' painted bars take the pane's albedo and fine 0.6 m bars lift the glass, the transom glint half as wide and its cap halved, waverley-roof.ts WAVERLEY_W12_CASSETTE_BARS and WAVERLEY_ROOF_TRANSOM_GLINT, all faded with WAVERLEY_SHEEN_DAY; night output at full level unchanged); before that, 4c103; re-pinned wave 11 roof (deliberately; S1, station baseline 50760dd3: the cassette panes 5% darker and the bars dimmed under them by day, fix p1 to 0.42 so they stay a fine dark line under the sky sheen; was 16d3f at 0.6, waverley-roof.ts WAVERLEY_ROOF_W10_GLASS, still faded with WAVERLEY_SHEEN_DAY; night output at full level unchanged); before that, a1dd8; re-pinned wave 10 (S1, station baseline 9ae434f3: the roof's day program darkens the cassette panes to a blue-grey and lifts their bars, waverley-roof.ts WAVERLEY_ROOF_W10_GLASS, faded with WAVERLEY_SHEEN_DAY; night output at full level unchanged); before that, dfe2a; re-pinned wave 8 (S1): the roof's day program gained the sun-facing slopes' silver sheen (waverley-roof.ts WAVERLEY_ROOF_SILVER); before that, 2f7e2f85. Re-pinned wave 7 (S1): the roof's day program gained the sky Fresnel term (waverley-roof.ts WAVERLEY_ROOF_SHEEN.fresnel); before that, c90c7728. Re-pinned wave 6 (S1): the roof's day program gained the transoms' anisotropic glint (waverley-roof.ts WAVERLEY_ROOF_TRANSOM_GLINT; pass 3 capped it and faded it up close); before it, re-pinned wave 5 (S1): the roof's day program gained a narrow near-white glare core inside the lobe (waverley-roof.ts WAVERLEY_ROOF_GLARE core, coreGain)
      /* re-pinned (Waverley wave 34 balmoral, F1/F2/F6 deliberately: the Balmoral day programs add BALMORAL_W34 / BALMORAL_DIAL_34; same assertion; was 014feac3) */ /* re-pinned (wave 55 crown, F2, the owner's ruling of 2026-12-29: the Balmoral's clock stage and its ledges 1.2 m lower; same assertion; was 51b9bec9) */ 'f8a87ab3a309073568c8edba8c272b5062edb581cc6ba9abd912db7cb69b5efe',
      '88bfc7b244a2892a7870c19f817280831533a634374bb5e26674a3d6738bf9ef',
      '2f34f2a6011d30e26949695b680ada384190ca1092ed72a5e4830fb4c941f74a',
    ]);
    const kxAt = (hour: string, wallMs: number) => atmosphere.update({
      camera: cam, target: new THREE.Vector3(), timeMs: Date.parse(`2026-11-20T${hour}:00Z`), wallMs, weather: clear,
    });
    kxAt('22:30', 1000);
    assert.ok(kxOffices.every((office, i) => office.material === variants[i]!.night));
    kxAt('12:00', 2000);
    assert.ok(kxOffices.every((office, i) => office.material === variants[i]!.day));
    assert.equal(fingerprint(kxOffices[1]!.material), timberDay);
    local.update(cam, '22:30', 1000);
    const changed = shader(originals[0]!).fragmentShader;
    local.update(cam, '12:00', 2000);
    assert.ok(wv.every((m, i) => m.material === originals[i]));
    assert.deepEqual(daylight(), day);
    assert.deepEqual(originals.map(m => m.customProgramCacheKey()), keys);
    for (const state of ['clear', 'rain', 'fog', 'snow'] as const) {
      assert.equal(hash(JSON.stringify(remoteWeatherSnapshot('pt', state, true))), expectedWeather[`pt/${state}`]);
    }
    // Re-pinned (Arthur 2026-11-28 23:12/23:15 ruling: graded floodlight replaces the violet wash): the night-only stage term is now towerStageFlood.
    assert.ok(changed.includes('towerStageFlood') && !shader(originals[0]!).fragmentShader.includes('towerStageFlood'));
  } finally { atmosphere.dispose(); central.dispose(); local.dispose(); }
});
