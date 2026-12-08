import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import test, { after } from 'node:test';
import * as THREE from 'three';
import { addRoofShade } from '../src/lighting.ts';
import { createWaverleyWeather, lightPerthNight, lightWaverleyNight } from '../src/station-weather.ts';
import { createWaverleyGlow, WAVERLEY_ROOF_NIGHT_GAIN } from '../src/waverley-night.ts';
import { buildWaverleyScene } from '../src/waverley-scene.ts';
import { loadWaverleyScene } from '../src/waverley.ts';
import waverleyData from '../src/data/waverley-scene.json' with { type: 'json' };
import { Glsl, Sampler, type Env } from './glsl.ts';

type RGB = [number, number, number];
type Mesh = THREE.Mesh<THREE.BufferGeometry, THREE.MeshLambertMaterial>;
const facadeName = 'waverley-balmoral-facade';
const structureName = 'waverley-frontage-structure';
const roofName = 'waverley-mapped-roofs';
const towerName = 'waverley-balmoral-tower';
const castleName = 'waverley-city-monuments';
const luma = ([r, g, b]: RGB) => .2126*r + .7152*g + .0722*b;
const glsl = new Glsl('');

function named(scene: THREE.Object3D, name: string): Mesh {
  const mesh = scene.getObjectByName(name) as Mesh | undefined;
  assert.ok(mesh?.isMesh, name);
  return mesh;
}

function shader(material: Mesh['material']) {
  const { vertexShader, fragmentShader } = THREE.ShaderLib.lambert!;
  const result = { vertexShader, fragmentShader, uniforms: {} as Record<string, THREE.IUniform> };
  material.onBeforeCompile(result as never, undefined as never);
  return result;
}

function block(source: string, tag: string) {
  const start = source.indexOf(`// ${tag}-begin`);
  return start < 0 ? '' : source.slice(source.indexOf('\n', start), source.indexOf(`// ${tag}-end`, start)).replace(/^\s*#.*$/gm, '');
}

function signature(material: Mesh['material']) {
  const { vertexShader, fragmentShader } = shader(material);
  return createHash('sha256').update(vertexShader).update(fragmentShader)
    .update(JSON.stringify(material.defines ?? {})).digest('hex');
}

const built = buildWaverleyScene({ lighting: false });
const base = built.group.getObjectByName('waverley-frontage')!.userData.frontage.P as number;
const undoWindows = lightWaverleyNight(built.group, .60);
const glow = createWaverleyGlow(built.group);
glow.setLevel(1);
after(() => { glow.dispose(); undoWindows(); built.dispose(); });

test('Balmoral floodlight picks out the built courses without losing the lower wash or room contrast', () => {
  const wall = named(built.group, facadeName);
  const source = shader(wall.material).fragmentShader;
  const code = ['balmoral-facade-wash', 'balmoral-bands', 'balmoral-body-uplight'].map(tag => block(source, tag)).join('\n');
  function sample(height: number, albedo: RGB = [.44, .34, .24]): RGB {
    const env = { vars: {
      vStationLampWorld: [58, base + height, -122], diffuseColor: [...albedo, 1],
      uStationLampLevel: 1, totalEmissiveRadiance: [0, 0, 0],
    }};
    glsl.run(code, env);
    return env.vars.totalEmissiveRadiance as RGB;
  }
  const ground = sample(4), lower = sample(10.3), between = sample(15.6), upper = sample(21);
  const sill = sample(16.65), underCornice = sample(24.3), glass = sample(15.6, [.022, .025, .031]);
  const windowLight = new Glsl(source.slice(source.indexOf('vec3 winLight('), source.indexOf('vec3 winMean(')))
    .call('winLight', [[.26, .8, .3, .4], 1, .60, .12, .1], { vars: {} }) as RGB;
  const roomCode = block(source, 'balmoral-room-contrast');
  function room(emission: RGB): RGB {
    const env = { vars: { balmoralStoneEmission: glass, totalEmissiveRadiance: glass.map((channel, i) => channel + emission[i]!) } };
    glsl.run(roomCode, env);
    return env.vars.totalEmissiveRadiance as RGB;
  }
  const window = room(windowLight.map(channel => channel*Number(wall.material.defines!.WIN_GAIN)) as RGB);
  const litWallContrast = luma(window) - luma(between);
  console.log('Balmoral facade emission', {ground, lower, between, upper, sill, underCornice, litWallContrast});
  // Re-pinned (wave 6, F1 night: the wall between the courses now carries the floodlight up from the street, so the same .023 lift over it
  // is a smaller ratio): at least 1.6 times the wall (was 1.8).
  assert.ok(luma(sill) - luma(between) > .023 && luma(sill) > 1.6*luma(between), 'the third-storey sill stands out from the wall');
  // Re-pinned (Arthur 2026-11-28 23:12/23:15 ruling: graded floodlight replaces the uniform orange banding): the floodlight falls off upward, so the frieze is darker than the storey under it, not a lit band.
  // and (the lead's 2026-11-29 pass-2 ruling: the lit cornice spills smoothly down the top storey instead of a hard dark band).
  // and re-pinned (wave 6, F1 night: the roof edge is not the brightest thing): the frieze now sits under the storey below it, but over a third of it.
  assert.ok(luma(underCornice) < luma(upper) && luma(underCornice) > luma(upper)/3, 'no lit band at the frieze, and no hard dark band');
  assert.ok(luma(ground) > .040 && luma(lower) > .062 && luma(between) > .022 && luma(upper) > .014, 'all storeys keep visible fill');
  // re-pinned (wave 6: the floodlit wall is brighter, so a lit room stands a little less over it): contrast over .36 (was .385)
  // re-pinned (Waverley wave 16 material, F6 night, both frontage baselines 1e96ba5b: the body's saturated orange read as a different
  // stone from the buff shaft over it; the lead's 2026-11-29 ruling makes the body's night stone buff-brown): red over green above 1.9 (was 2.8)
  assert.ok(between[0]/between[1] > 1.9 && litWallContrast > .36 && luma(glass) < .09*luma(between),
    'orange-gold stone sets off occupied rooms and allows empty windows to stay dark');
  assert.deepEqual(room([0, 0, 0]), glass);
  assert.deepEqual(room([.75, .65, .55]), glass.map((channel, i) => channel + [.75, .65, .55][i]!));
  assert.ok(source.indexOf('vec3 balmoralStoneEmission') < source.indexOf('totalEmissiveRadiance += ( WIN_GAIN')
    && source.indexOf('totalEmissiveRadiance += ( WIN_GAIN') < source.indexOf('vec3 roomEmission'));
});

// Re-pinned (Arthur 2026-11-28 23:12/23:15 ruling: graded floodlight replaces the violet wash): the crown is warm, red over blue; the zero sample moves under the stage top, lowered 1.6 m to 47.6 m.
test('Balmoral crown takes a warm graded floodlight above the clock stage and leaves the bridge alone', () => {
  const source = shader(named(built.group, structureName).material).fragmentShader;
  function sample(x: number, y: number, z: number): RGB {
    const env = { vars: { vStationLampWorld: [x, y, z], diffuseColor: [.1, .1, .1, 1], uStationLampLevel: 1, totalEmissiveRadiance: [0, 0, 0] } };
    glsl.run(block(source, 'balmoral-crown'), env);
    return env.vars.totalEmissiveRadiance as RGB;
  }
  const cap = sample(55, base + 54, -126);
  console.log('Balmoral cap emission', cap);
  const env = { vars: {
    vStationLampWorld: [74, base + 24.9, -136], vStationLampNormal: [1, 0, 0],
    diffuseColor: [.5, .5, .5, 1], uStationLampLevel: 1, totalEmissiveRadiance: [0, 0, 0],
  }};
  glsl.run(block(source, 'balmoral-trim'), env);
  const cornice = env.vars.totalEmissiveRadiance as RGB;
  console.log('Balmoral projected cornice face emission', cornice);
  assert.ok(cap[0] > cap[2] && cap[2] < .035 && luma(cap) > .060361);
  assert.deepEqual(sample(55, base + 47, -126), [0, 0, 0]);
  assert.deepEqual(sample(130, 15, 30), [0, 0, 0]);
  // re-pinned (wave 6, F1 night: the cornice face's warm boost 1.43 -> 1.10, so the cornice is not a bright band): red over .30 (was .38) and 2.5 times green (was 3; the flatter boost is less red)
  // re-pinned (Waverley wave 8 night: this sample, at 74,-136, stands inside the North Bridge corner turret's envelope, the hard-edged hot
  // patch the frontage baseline 8b85c035 named in wv-balmoral-east-end; the envelope's lamps are at half strength there): red over .15
  // (was .30, measured .35 -> .175), still 2.5 times green
  assert.ok(cornice[0] > .15 && cornice[0] > 2.5*cornice[1]);
});

test('North Bridge glazing has dark cassette bars and distinct glints at the actual pendant rows', () => {
  const { fragmentShader, uniforms } = shader(named(built.group, roofName).material);
  const code = block(fragmentShader, 'station-light') + block(fragmentShader, 'waverley-roof-transmission');
  const map = uniforms.uWaverleyRoofLight!.value as THREE.DataTexture;
  const rect = uniforms.uWaverleyRoofRect!.value as THREE.Vector4;
  const { width, height } = map.image;
  const data = map.image.data as Uint8Array;
  function sample(x: number, z: number, albedo: number, snow = 0) {
    const vars = {
      vStationLampWorld: [x, 9, z], vStationLampNormal: [.37, 1, 0], cameraPosition: [x+34, 16.73, z],
      diffuseColor: [albedo*.30, albedo*.30, albedo*.30, 1],
      uStationLampLevel: 1, uStationLampSnow: snow, uStationLampFog: 0, uWaverleyRoofWet: 0, sampledDiffuseColor: [albedo, albedo, albedo, 1],
      uWaverleyRoofRect: rect.toArray(), uWaverleyRoofLight: new Sampler(null), totalEmissiveRadiance: [0, 0, 0],
    };
    const env: Env = { vars, fns: { texture2D: (_sampler, uv) => {
      const [u, v] = uv as [number, number];
      const i = THREE.MathUtils.clamp(Math.floor(u*width), 0, width-1);
      const j = THREE.MathUtils.clamp(Math.floor(v*height), 0, height-1);
      return [Number(data[j*width+i])/255, 0, 0, 1];
    }}};
    glsl.run(code, env);
    return { emitted: luma(vars.totalEmissiveRadiance as RGB), diffuse: vars.diffuseColor[0]! };
  }
  // Use a real pendant under the eastern shed, then move along the same strip.
  const heads = built.group.getObjectByName('waverley-roof')!.userData.platformLampHeads as number[];
  const [x, , z] = heads.slice(0, 3) as RGB;
  const glint = sample(x, z, .20), edge = sample(x, z, .33), bar = sample(x, z, .57);
  const shoulder = sample(x, z + 11, .20), snow = sample(x, z, .57, 1);
  console.log('Waverley cassette samples', {glint, edge, bar, shoulder, snow});
  // Re-pinned wave 7 roof pass 3: both floors scaled by WAVERLEY_ROOF_NIGHT_GAIN (the pane light seen from above dimmed; w7 roof p2 score).
  assert.ok(glint.emitted > .44*WAVERLEY_ROOF_NIGHT_GAIN && glint.emitted > shoulder.emitted + .13*WAVERLEY_ROOF_NIGHT_GAIN);
  // Re-pinned wave 7 roof pass 3 (same 0.67): the pane light is now WAVERLEY_ROOF_NIGHT_GAIN of its old strength, so the station-light
  // patch's own unscaled glow (uStationLampLevel x [.06,.09,.13] x diffuse, in every lit material) is a larger share; the edge is compared
  // on the transmitted light alone, each sample less its own share of that glow.
  const pane = (q: {emitted:number;diffuse:number}) => q.emitted - luma([.06,.09,.13])*q.diffuse;
  assert.ok(pane(edge) < .67*pane(glint) && bar.diffuse < .07 && bar.emitted < .04);
  assert.equal(snow.emitted, 0);
  assert.equal(snow.diffuse, .57*.30);
});

test('wave 7 fix: the dimmed roof pools seen from above read warm white, red over green, and the glass between them stays blue-grey', () => {
  // p3 score, defect 1: at WAVERLEY_ROOF_NIGHT_GAIN the pools read olive (93,97,67): the glint's blue cut and the station glow's green lead showed.
  const { fragmentShader, uniforms } = shader(named(built.group, roofName).material);
  const code = block(fragmentShader, 'station-light') + block(fragmentShader, 'waverley-roof-transmission');
  const map = uniforms.uWaverleyRoofLight!.value as THREE.DataTexture;
  const rect = uniforms.uWaverleyRoofRect!.value as THREE.Vector4;
  const { width, height } = map.image;
  const data = map.image.data as Uint8Array;
  const light = (x: number, z: number) => {
    const i = THREE.MathUtils.clamp(Math.floor((x-rect.x)*rect.z*width), 0, width-1), j = THREE.MathUtils.clamp(Math.floor((z-rect.y)*rect.w*height), 0, height-1);
    return Number(data[j*width+i])/255;
  };
  function sample(x: number, z: number): RGB {
    const vars = {
      vStationLampWorld: [x, 9, z], vStationLampNormal: [.37, 1, 0], cameraPosition: [x+34, 16.73, z],
      diffuseColor: [.2*.3, .2*.3, .2*.3, 1], uStationLampLevel: 1, uStationLampSnow: 0, uStationLampFog: 0, uWaverleyRoofWet: 0,
      sampledDiffuseColor: [.2, .2, .2, 1], uWaverleyRoofRect: rect.toArray(), uWaverleyRoofLight: new Sampler(null), totalEmissiveRadiance: [0, 0, 0],
    };
    glsl.run(code, { vars, fns: { texture2D: (_s, uv) => [light((uv as number[])[0]!/rect.z+rect.x, (uv as number[])[1]!/rect.w+rect.y), 0, 0, 1] } });
    return vars.totalEmissiveRadiance as RGB;
  }
  const heads = built.group.getObjectByName('waverley-roof')!.userData.platformLampHeads as number[];
  const away = (x: number, z: number) => Math.hypot(Math.max(88.8-x, x-96, 0), Math.max(4.2-z, z-14.4, 0)) > 6;
  let pools = 0, between = 0;
  for (let k = 0; k+2 < heads.length; k += 3) {
    const [x, , z] = heads.slice(k, k+3) as RGB;
    if (!away(x, z)) continue;
    if (light(x, z) > .5) {
      const [r, g, b] = sample(x, z);
      assert.ok(r >= g && g > b && r > 1.1*b, `pool at ${x.toFixed(1)},${z.toFixed(1)}: ${[r, g, b].map(v => v.toFixed(4))}`);
      pools++;
    }
    for (const dz of [-14, 14]) if (away(x, z+dz) && light(x, z+dz) < .1) {
      const [r, , b] = sample(x, z+dz);
      if (r+b > 0) { assert.ok(b > r, `between pools at ${x.toFixed(1)},${(z+dz).toFixed(1)}`); between++; }
    }
  }
  assert.ok(pools >= 3 && between >= 3, `${pools} pools, ${between} dark samples`);
});

test('Waverley roof and Balmoral retain nearby contrast in fog and the distant Castle reaches the fog colour', () => {
  function retained(name: string, tag: string, depth: number, y: number, fog = 1, x = 55, z = -126) {
    const env = { vars: {
      vStationLampWorld: [x, y, z], vStationLampNormal: [.37, 1, 0], uStationLampLevel: 1, uStationLampFog: fog,
      fogNear: -17, fogFar: 220, vFogDepth: depth, fogColor: [0, 0, 0], gl_FragColor: [1, 1, 1, 1],
      diffuseColor: [.5, .5, .5, 1], totalEmissiveRadiance: [0, 0, 0],
    }};
    const source = shader(named(built.group, name).material).fragmentShader;
    const preceding = name === castleName ? block(source, 'castle-wash') : '';
    glsl.run(preceding + block(source, tag), env);
    return env.vars.gl_FragColor[0]!;
  }
  const roof = [20, 65, 145, 210].map(d => {
    const sceneContrast = 1 - THREE.MathUtils.smoothstep(d, -17, 220);
    return sceneContrast * retained(roofName, 'waverley-roof-fog', d, 12);
  });
  const facade = [20, 65, 125].map(d => retained(facadeName, 'balmoral-facade-fog', d, base + 16));
  const hotel = [28, 36, 48, 54].map(h => retained(towerName, 'balmoral-tower-fog', 125, base + h));
  const castle = retained(castleName, 'castle-fog-colour', 1150, 85, 1, -640, 350);
  console.log('Waverley local fog contrast multipliers', {roof, facade, hotel, castle});
  assert.ok(roof[0]! > .92 && roof[1]! < .65 && roof[2]! < .16 && roof[3]! < .005);
  assert.ok(facade[0]! > .99 && facade[1]! < .93 && facade[2]! < facade[1]!);
  assert.ok(hotel[0]! > hotel[1]! && hotel[1]! > hotel[2]! && hotel[2]! > hotel[3]! && hotel[3]! > .44);
  assert.equal(castle, 0);
  assert.equal(retained(castleName, 'castle-fog-colour', 1150, 85, 0, -640, 350), 1);
  assert.equal(retained(castleName, 'castle-fog-colour', 1150, 85, 1, -500, 350), 1);
});

test('the live Waverley night variants return to the exact main daylight programs and keep Perth material identity', async () => {
  const model = buildWaverleyScene({ lighting: false });
  const view = await loadWaverleyScene({
    modelLoader: async () => ({ buildWaverleyScene: () => model }), geometryLoader: async () => ({ default: waverleyData }),
  });
  const climate = createWaverleyWeather(view, { mode: 'forced', forced: 'clear' });
  const perth = new THREE.Group(), stone = new THREE.MeshLambertMaterial({ map: new THREE.Texture() });
  addRoofShade(stone);
  const perthWall = new THREE.Mesh(new THREE.BoxGeometry(), stone);
  perthWall.name = 'perth-city-walls';
  perth.add(perthWall);
  const undoPerth = lightPerthNight(perth);
  const perthKey = stone.customProgramCacheKey();
  const camera = new THREE.PerspectiveCamera(), target = new THREE.Vector3();
  camera.position.set(130, 20, 40);
  const at = (time: string, wallMs: number) => climate.update({ camera, target, timeMs: Date.parse(time), wallMs });
  const day = '2026-11-20T12:00:00Z';
  const meshes = [facadeName, roofName, structureName, towerName, castleName].map(name => named(view.scene, name));
  const materials = meshes.map(mesh => mesh.material), geometries = meshes.map(mesh => mesh.geometry);
  const topology = () => meshes.map(mesh => [mesh.geometry.index!.count, mesh.geometry.groups.length, mesh.renderOrder]);
  try {
    at(day, 0);
    const signatures = materials.map(signature), keys = materials.map(m => m.customProgramCacheKey()), counts = topology();
    console.log('Waverley daylight shader hashes', signatures);
    assert.deepEqual(signatures, [
      // re-pinned (Waverley wave 9, F6 frontage baseline 06b3b692: balmoralWeathering keys the soot on bay and storey together under a
      // broad patch field and draws the sill washes per window, so the facade's day program changes deliberately; same assertion; before it, 388a43d4/656a5453)
      // re-pinned (Waverley wave 8 fix, F6 LAND score: the Balmoral facade's soot is drawn per bay in its day shader, balmoralWeathering,
      // so its day program changes deliberately; every other program's fingerprint is unchanged)
      // re-pinned (Waverley wave 10, F1/F6: balmoralWeathering adds a honey-to-weathered-red tone field and the cornice-shadow soot, and the
      // dressings' pale threshold follows the new sandstone dressings, so the facade's day program changes deliberately; same assertion; before it, bc7eb8e6) Wave 10 pass 2 (the LAND score's defects): the
      // cornice soot follows a smooth noise with streaks down from the cornice; pass-1 value d1e7b098.
      // re-pinned (Waverley wave 12, F6: balmoralWeathering adds a grey-buff weathering noise field, so the facade's day program changes
      // deliberately; the night code changed nowhere in it; same assertion; before it, 038ef40c)
      // re-pinned (Waverley wave 14, F6, both frontage baselines 7f37b527: balmoralWeathering adds a tone per storey per bay and, by day
      // only (weighted on the hemisphere's sky luma), warms the shaded west face toward R-wv2-b's honey, so the facade's day program changes
      // deliberately; same assertion; before it, 54405048)
      // re-pinned (Waverley wave 15, F6/F3/F4: the Balmoral facade's day program adds the street fronts' tint (balmoralStreetTint) and the frontage paint's day program adds the coursed stone and the hotel stone's tint (paint-stone), so these day fingerprints change; the night code is unchanged in kind)
      // wave 21 re-pin (frontage tone): the Balmoral facade/tower day programs take the day-only balmoralTone21 (waverley-frontage-tone.ts); their night programs keep main's bytes (was b1cc4ffd)
      // wave 22 re-pin (frontage, F6/F1 deliberately): the Balmoral facade's day program takes the day-only balmoralFacade22 (graded stains, contact shadows; waverley-frontage-tone.ts); its night program keeps main's bytes; same assertion (was dd155c27)
      /* re-pinned (Waverley wave 16 material, F6/F2 deliberately: the Balmoral facade night program: the street rule, the course tone and the body uplight in buff-brown; same assertion; was d7b85a30) */ /* re-pinned (Waverley wave 18 weathering, F6 deliberately: the Balmoral facade program: the street fronts' soot, course tone and bow shoulders by day (wDay-gated) and the honey street tint; same assertion; was bf9837ac) */ /* re-pinned (Waverley wave 19 weathering, F6 deliberately: the Balmoral facade day program: the bay-joint feather and the west face contrast, by day only; same assertion; was c1a1e82a) */ /* re-pinned (Waverley wave 20 Balmoral, F6 deliberately: the Balmoral facade day program: the west face lighter and its soot taken further, the street fronts' lower floors warmer, by day only; its night program is main's text; same assertion; was 61bfab4f) */ /* wave 24 re-pin (frontage relief, F1/F6 deliberately: the Balmoral facade day program takes the day-only street-front cast shadows, balmoralFacade24, waverley-frontage-tone.ts / waverley-frontage.ts; its night program keeps main's bytes; same assertion; was aa097798) */ /* re-pinned (Waverley wave 24 crown2 on wave 24 relief, F6 deliberately: the Balmoral facade day program: balmoralTone21's day-only tower west-face lift (BALMORAL_W21_TONE.towerWest) combined with the relief's day code; night bytes unchanged; same assertion; was 8c4e943a) */ /* wave 25 re-pin (Balmoral lead, F1/F6 deliberately: the Balmoral facade day program takes balmoralFacade25 (the Mound faces' graded soot, the street fronts' window reveals) and wave 24's deeper cast shadows; day only, its night program keeps its bytes; same assertion; was 330723f2) */ /* wave 26 frontage re-pin (F1/F6 deliberately: the Balmoral day programs take balmoralWarm26 and frontagePaint26 and balmoralFacade25's heavier soot and deeper reveals, waverley-frontage-tone.ts; day only, the night bytes keep theirs; same assertion; was 1de92a94) */ /* re-pinned (Waverley wave 27 frontage, F6 deliberately: the Balmoral facade day program takes the day-only balmoralStone27 (the street fronts grey-brown, the stone mottled; waverley-frontage-tone.ts); day only, the night bytes keep theirs; same assertion; was 4d1e6dab) */ /* re-pinned (Waverley wave 27 frontage pass 2, F6 deliberately: balmoralStone27's Mound lift 1.5, was 1.06 (the Mound walls toward R-wv2-b's median); day only; same assertion; was c19fbe43) */ /* re-pinned (Waverley wave 28 frontage, F6/F1 deliberately: the Balmoral day programs take the day-only balmoralStone28, gables, streaks, bays, soffits; night bytes unchanged; same assertion; was fa2c25d8; pass 4, the streaks off the even pitch, was b2236dce; pass 4d, the bays faded out far off, was 19b8082f; pass 4e, the bays kept in the Mound view, was 3364939c) *//* re-pinned (Waverley wave 29 frontage, F6/F1/F2 deliberately: the Balmoral facade and frontage paint day programs take the day-only balmoralStone29 (pass 6: its mid-tone hue and warm bands) (waverley-frontage-tone.ts); night programs unchanged; same assertion; was 8f345bd5) */ /* re-pinned (Waverley wave 30 frontage, F1/F6 deliberately: the frontage paint day program takes the day-only balmoralStone30 (the cornice lip over its shaded frieze, long soot streaks, the Mound's upper storeys) (waverley-frontage-tone.ts); night programs unchanged; same assertion; was 3d008819) */ /* re-pinned again (Waverley wave 30 frontage pass 5: the facade's shadow bands darken nearly neutral, not by wave 29's warm power; same assertion; was 77f0d8ad) */ /* re-pinned (Waverley wave 31 frontage, F6/F1 deliberately: the Balmoral facade day program adds BALMORAL_W31 (the street fronts red-brown with bays and soot, a modillion row, the Mound's upper band greyer, its lower highlights held, the tower shaft red-brown), day-gated so the night programs keep their bytes; same assertion; was 0891b7a2) */ /* re-pinned (Waverley wave 31 frontage pass 4, F6 deliberately: the Balmoral facade day program: BALMORAL_W31's red-brown over the whole roofscape, the Mound's upper band lighter; day-gated; same assertion; was 56e2c987) */ /* re-pinned (Waverley wave 31 frontage pass 4b, F6 deliberately: the Balmoral facade day program: BALMORAL_W31's red-brown on the tower's own paint stonework, the clock stage; day-gated; same assertion; was fede69fe) */ /* re-pinned (Waverley wave 33 frontage, F6 deliberately: BALMORAL_W32's street tint and block tone in the day program; same assertion; was 4622477c) */ /* re-pinned (Waverley wave 34 balmoral, F1/F2/F6 deliberately: the Balmoral day programs add BALMORAL_W34 / BALMORAL_DIAL_34; same assertion; was 442d1f50) */ /* re-pinned (Waverley wave 35 attic, F1/F6 deliberately: the Balmoral facade day program: sky glass and toned stone on the Mound; same assertion; was f982ecf2) */ /* re-pinned (Waverley wave 36 balmoral, F1/F6 deliberately: the Balmoral facade day program: balmoralStone36 (the Mound return toned) and the lighter cast shadows and bands; night bytes unchanged; same assertion; was 434643f4) */ /* re-pinned (Waverley wave 37 balmoral, F1/F6 deliberately: balmoralStone37 in the Balmoral day programs (street fronts lifted, the Mound corner one ochre, shopfronts, the cap's seams) and the attic panes numbered in paintStone for the night; same assertion; was b3a42a71) */ /* re-pinned (Waverley wave 37 balmoral landing fixes, F1/F6 deliberately: the shop fascias plain, the shops on every upright face of their bays, the corner turret's cap dark lead at night; same assertion; was c2772bc5) */ /* re-pinned (Waverley wave 38 balmoral, F6/F1 deliberately: balmoralStone38 last in the Balmoral facade, paint and tower day programs (the street fronts the Mound's hue and saturation, the clock stage no paler than the body); the night programs take balmoralNight38 and the shop interiors; same assertion; was c4d1ebb3) */ /* re-pinned (Waverley wave 39 balmoral, F6/F1 deliberately: balmoralStone39 last in the Balmoral facade, paint and tower day programs (the stone greyer storey by storey up to the gables, the south face sooted), the facade's reveal and glass window lists sized by storey; day-gated, night programs unchanged; same assertion; was 5e6adba6) */ /* re-pinned (Waverley wave 40 forecourt, F6 deliberately: the Balmoral facade day program scales the street fronts' sky in the glass, BALMORAL_W40_GLASS; night programs unchanged; same assertion; was d10d1fe5) */ /* re-pinned (Waverley wave 42 balmoral, deliberately: the Balmoral facade's day and night programs redraw the street ground floor and the Mound's second and third floors (waverley-balmoral-w42.ts); by day the facade, tower and paint programs take the street fronts' red-brown, the facade the Mound's soot, the new glass's sky and the hold-offs on wave 34 and the contact shadows; after dark the paint's roofline spares the Mound gables' stone; same assertion; was fdfc9a94) */ /* re-pinned (Waverley wave 42 balmoral pass 5, deliberately: the facade's upper-row redraw only near the Mound face, its archivolt reveal and relief hood and balustrade, by day the ground floor's frames lifted, only blue glass taking the sky and the Mound's west faces warmed (waverley-balmoral-w42.ts); same assertion; was 637e5cf9) */ /* re-pinned (Waverley wave 42 balmoral pass 6, deliberately: the facade day program samples day textures for the redraws (uBalGround42Day, uBalUpper42Day); day only, the night programs keep their bytes; same assertion; was 9431f8af) */ /* re-pinned (Waverley wave 43 balmoral, deliberately: balmoralToneW43 last in the Balmoral facade, paint and tower day programs (the Mound face honey-buff, the street fronts redder, the ground-floor hoods in the wall's hue, the window heads' shadow), waverley-balmoral-w43.ts; day-gated, night programs unchanged; same assertion; was 2644b9d6) */ /* re-pinned (Waverley wave 43 balmoral pass 2, deliberately: the facade day program's balmoralToneW43 shades the south bays' glass sky by position and holds the head shadow deeper; day-gated; same assertion; was 6ccc895d) */ /* re-pinned (Waverley wave 43 balmoral pass 3, deliberately: balmoralToneW43's Mound lift to ~140/125/104 (facade and paint day programs) and the storey heads' hard shadow bands (facade); day-gated; same assertion; was f5a69f29) */ /* re-pinned (Waverley wave 44 balmoral, F1/F6 deliberately: the hotel's day programs take balmoral-tone-44, the street fronts' reveals, storey shadow bands and redder stone and the south bay fronts' shade, waverley-balmoral-w44.ts (pass 4: the south fronts at 0.55, the red eased to x1.01; pass 5: the bed mouldings in the walls' tint, the fronts eased far off); same assertion; was d1e70df3) */ /* re-pinned (Waverley wave 45 balmoral, F1 deliberately: the Balmoral facade day program gains balmoralPedimentW45, every street window's first- and second-floor head painted as a pediment by day; same assertion; was ee501409) */ /* re-pinned (Waverley wave 46 balmoral, F1/F6 deliberately: the Balmoral facade day program gains balmoralSurroundW46, the street windows' raised architraves, sills and upper-floor aedicules and the graded soot, by day only; night bytes unchanged; same assertion; was ff70c3c7) */ /* re-pinned (Waverley wave 47 soot, F1/F6 deliberately: the Balmoral facade day program's ashlar block tones fade out under an 8 px course (BALMORAL_W32.ashlar.fade) and the wave-46 soot's streak columns are 0.9 m (BALMORAL_W46_SOOT.cell); by day only, night bytes unchanged; same assertion; was 35f7fc86) */ /* re-pinned (Waverley wave 48 balmoraltone, F1/F6 deliberately: the Balmoral facade day program adds balmoralWeatherW48 (the street fronts' sill streaks 1.5x, broad weathering by bay and storey, the stone toward sooted brown; waverley-balmoral-w48.ts); by day only, night bytes unchanged; same assertion; was 21057d97) */ 'd4db0373a3a4d1dd9d46c2eccaadaf8a961481cd860ca84296a50d1bed9e1ef3', /* re-pinned (Waverley wave 32 frontage, F6/F1 deliberately: the Balmoral day programs add the day-gated balmoralStone32 chunk; night bytes unchanged; same assertion; was 1a36e9b9) */ /* re-pinned (Waverley wave 41 stack: nbpiers and hotel combined, deliberately; same assertion; was d062a8cb) */ /* re-pinned (Waverley wave 41 stack: nbpiers and hotel combined, deliberately, after the hotel cheek fix; same assertion; was b1cd48a0) */
      // re-pinned (Waverley wave 27 roof, S1 item 2 deliberately: the mapped roofs' day program's WAVERLEY_W26_GLASS_BARS fade on slopes seen edge-on (graze, wv-waverley-bridge-east's far slope) and, where the bars are in, divide wave 22's cross joints and the cassette map's own transoms down to `lap` of their lift (faint laps, not a grid); pass 4 (w27 roof p1 score, graph paper): the map's transoms and the joints divided out whole near, the slope's own staggered transoms dimmer than the bars; pass 5, the bars' footprints from the view-space position (no lit seam rows); day only (WAVERLEY_SHEEN_DAY), the night program's output at full night unchanged; same assertion; was 7575fd11)
      // re-pinned (Waverley wave 26 roof, S1 item 2 deliberately: the mapped roofs' day program adds WAVERLEY_W26_GLASS_BARS, bright cassette bars down the fall line on the near slopes only, faded by on-screen size (pass 4: and out again very close; pass 6, the scorer's roof p1: each bar at most 1.5 px wide, growing only with on-screen size, softer, and a bar midway between the mullions on the nearest rows); the night program's output at full night unchanged; same assertion; then 4f938810, 0d113df8; was 919ca5e6)
      // re-pinned (Waverley wave 28 roof, S1 deliberately: the mapped roofs' day program: no midway bar, thicker brighter bars over darker glass (WAVERLEY_W26_GLASS_BARS), laps every 3.6 m, the transom glint taken back out where the near bars are in (w28GlintOutChunk), the slopes turned from the sun darker (WAVERLEY_W25_SUN_FACE.shade); day only (WAVERLEY_SHEEN_DAY), the night program's output at full night unchanged; same assertion; was 47372cfd)
      // re-pinned (Waverley wave 28 roof pass 3, S1 deliberately: the w28 roof p2 score's dark smudge band in wv-waverley-bridge-east: the mapped roofs' day program no longer divides out the map's transoms (already at the pane's albedo, wave 12); day only; same assertion; was 80dd1f90)
      /* re-pinned (Waverley wave 25 roof, S1 deliberately: the mapped roofs' day program adds WAVERLEY_W25_SUN_FACE, each slope by its orientation to the sun, silver to the crest with dark bars or a darker blue-grey, capped and faded to a darker blue-grey far off (pass 2; pass 4 ~7% lower again), faded with WAVERLEY_SHEEN_DAY, so by day only; the night bytes are main's; same assertion; was 09d145a6) */ /* re-pinned (Waverley wave 22 roof, S1 deliberately: the mapped roofs' day program adds the cassettes' fold grade, near per-cassette reflection, bright mullions and silver tint, waverley-roof.ts WAVERLEY_W22_CASSETTE, faded with WAVERLEY_SHEEN_DAY, so by day only; pass 3 adds the mullions' close fade; pass 4 (w22 roof p1 score: a tile grid) finer bars, sparse joints in place of the wave 12 lines, calmer cassette tone, the bars' lift 0.9; same assertion; was c72a985c) */ /* re-pinned (Waverley wave 29 roof, S1 deliberately: the mapped roofs' day program adds WAVERLEY_W29_GLASS, 1.2 m / 2.4 m bars carrying the dark-glass and bright-bar split to the mid and far slopes, mean-preserving, at most 1.2 px; day only (WAVERLEY_SHEEN_DAY), the night program's output at full night unchanged; same assertion; was 3aaf5f54) */ 
      /* re-pinned (Waverley wave 30 roof, S1 deliberately: the mapped roofs' day program adds WAVERLEY_W30_GLARE, the near sun-facing glass darker off the sun's lobe and up to 1.3 x its own light at it (pass 2: a gain, no added sun tone), faded with WAVERLEY_SHEEN_DAY, so by day only; the night program's output at full night unchanged; same assertion; was d28a7267) */ /* re-pinned (Waverley wave 31 roof, S1 deliberately: the mapped roofs' day program adds WAVERLEY_W31_GLARE, the near sun-facing glass up to 2.4 x its own light as the view ray mirrored in the slope turns toward the sun, a gain with no added tone, faded with WAVERLEY_SHEEN_DAY, so by day only; the night program's output at full night unchanged; same assertion; was a498d2d1) */ /* re-pinned (Waverley wave 31 roof2, S1 deliberately: WAVERLEY_W31_GLARE's broad lobe eased to 1.8 and a narrow capped core added toward the mirrored sun (w31 roof p1 score: a tight near-white hot spot), still a gain faded with WAVERLEY_SHEEN_DAY, so by day only; the night program's output at full night unchanged; same assertion; was fef5df21) */ /* re-pinned (Waverley wave 31 roof2 pass 3, S1 deliberately: WAVERLEY_W31_GLARE's core a tight bloom, a narrow R.L band faded beside the gable wall (w31 roof p2 score), still a gain faded with WAVERLEY_SHEEN_DAY, so by day only; the night program's output at full night unchanged; same assertion; was ed9bfad6) */ /* re-pinned (Waverley wave 33 roof, S1 deliberately: the mapped roofs' day program adds WAVERLEY_W33_SKY, the sun-facing glass seen from above drawn toward an even silver tone by the mirrored view ray's angle to the sun (dark panes lifted, bars and the glare eased), a gain with no added tone, faded with WAVERLEY_SHEEN_DAY, so by day only; the night program's output at full night unchanged; same assertion; was 6ac52843) */ /* re-pinned (Waverley wave 35 roof, S1 deliberately: the mapped roofs' day program adds WAVERLEY_W35_SHINE, whole sunlit slopes brighter between raised caps and cross-bars, gains faded with WAVERLEY_SHEEN_DAY, so by day only; the night program's output at full night unchanged; same assertion; was e5013211) */ /* re-pinned (Waverley wave 37 roof, S1 deliberately: the mapped roofs' day program adds w37SlopeChunk, WAVERLEY_W37_SLOPE: waves 30-31's glare eased into a whole-slope shine, raised bar caps and dark cross-bars every metre, gains faded with WAVERLEY_SHEEN_DAY, so by day only; the night program's output at full night unchanged; same assertion; was 5ada94bd) */ /* re-pinned (Waverley wave 37 roof pass 3, S1 deliberately: WAVERLEY_W37_SLOPE's cross-bars firmer, 2 px / .38, by day only; same assertion; was 3afee13c) */ /* re-pinned (Waverley wave 38 roofglass, S1 deliberately: the mapped roofs' day program adds w38GlassChunk, WAVERLEY_W38_GLASS: the panes pulled to mid grey on the displayed colour after the output colour space, the bars, the glare and the dark rows held; faded with WAVERLEY_SHEEN_DAY, so by day only; the night program's output at full night unchanged; same assertion; was 35ebfe63) */ /* re-pinned (Waverley wave 39 roof, S1 deliberately: the mapped roofs' day program adds WAVERLEY_W39_GLASS on the displayed colour, each glazed slope its own tone and the far glass darker behind the lit gable heads, faded with WAVERLEY_SHEEN_DAY; was f1e9daa4) */ /* re-pinned (Waverley wave 40 roof, S1 deliberately: the mapped roofs' day program adds w40GlassChunk, WAVERLEY_W40_GLASS on the displayed colour after wave 39: the near panes pane to pane and slope to slope with a sky drift graded up each slope, the bars and glare kept, the far rows ramped dark to light over the part of each slope seen, looking west only, faded with WAVERLEY_SHEEN_DAY; the night program's output at full night unchanged; same assertion; was e2620d0d) */ /* re-pinned (Waverley wave 40 roof passes 4-4c, S1 deliberately: w40GlassChunk's pane, drift and slope spread fade as the glass turns edge-on (WAVERLEY_W40_GLASS.face) and both day blocks only where the eye stands over the roof (.above, wv-north-bridge-side's smudge, w40 p1 score), the far ramp ends past .farEnd (wv-overview kept), still faded with WAVERLEY_SHEEN_DAY; same assertion; was 193c6f8a) */ /* re-pinned (Waverley wave 41 roofglass, S1 deliberately: the mapped roofs' day program adds w41GlassChunk, WAVERLEY_W41_GLASS after the haze: the glass darker with a sky sheen set by the mirrored view ray and the white near bars held under barCap, looking west over the roof only, faded with WAVERLEY_SHEEN_DAY; the night program's output at full night unchanged; same assertion; was e7c464bb) */ /* re-pinned (Waverley wave 42 roof, S1 deliberately: the mapped roofs' day program adds WAVERLEY_W42_EAST_GLASS after wave 41, the east views' navy panes greyed and lifted toward R-wv1-a's silver, faded with WAVERLEY_SHEEN_DAY, so by day only; same assertion; was 4ffe53fb) */ /* re-pinned again (Waverley wave 42 roof pass 4: WAVERLEY_W42_EAST_GLASS.chroma .5 -> .2, the east glass neutral; day only; same assertion; was 00c0eb5b) */ /* re-pinned again (Waverley wave 42 roof pass 5: WAVERLEY_W42_EAST_GLASS bars and ramp, the east glass's fine bars and slope sheen; day only; same assertion; was 3d968509) */ /* re-pinned again (Waverley wave 42 roof pass 5c: WAVERLEY_W42_EAST_GLASS bars on world z, 0.15 m period between the mullions, still brighter than the panes; day only; same assertion; was 611b54e7) */ /* re-pinned (Waverley wave 43 roof, S1 deliberately: the mapped roofs' day program adds w43GlassChunk (waverley-roof-w43.ts WAVERLEY_W43_GLASS), the near panes looking west drawn to an even silver, bars and glare kept, faded with WAVERLEY_SHEEN_DAY, so by day only; same assertion; was d1e0e0ea) */ /* re-pinned again (Waverley wave 43 roof pass 4: WAVERLEY_W43_GLASS.ramp .94-1.06 -> .88-1.12, a firmer gutter-to-ridge grade on the evened near panes; day only; same assertion; was a89f8f4b) */ /* re-pinned (Waverley wave 45 roof, S1 deliberately: the mapped roofs' day program adds WAVERLEY_W45_FAR, each far row lit toward its ridge and shaded toward its furrow after the haze, (the east-view lapped panes withdrawn after the w45 roof p1 score); day only; same assertion; was 3051880b) */ 'a369ece519c9a9991db3a8b509a4781671819eab820655e90d45f158b44895ea', // re-pinned wave 13 roof (deliberately; S1 item 2, station baseline 30f13284: the transoms' lift 0.35 -> 0.25, a mullion every 0.4 m, the transom glint's gain and cap a quarter of wave 12's, waverley-roof.ts WAVERLEY_W12_CASSETTE_BARS and WAVERLEY_ROOF_TRANSOM_GLINT, still faded with WAVERLEY_SHEEN_DAY; same assertion); before that, 961e6729/629542d9; re-pinned wave 12 roof (deliberately; S1, station baseline 90b121cd: by day the cassettes' painted bars take the pane's albedo and fine 0.6 m bars lift the glass, the transom glint half as wide and its cap halved, waverley-roof.ts WAVERLEY_W12_CASSETTE_BARS and WAVERLEY_ROOF_TRANSOM_GLINT, all faded with WAVERLEY_SHEEN_DAY; night output at full level unchanged); before that, 4c103; re-pinned wave 11 roof (deliberately; S1, station baseline 50760dd3: the cassette panes 5% darker and the bars dimmed under them by day, fix p1 to 0.42 so they stay a fine dark line under the sky sheen; was 16d3f at 0.6, waverley-roof.ts WAVERLEY_ROOF_W10_GLASS, still faded with WAVERLEY_SHEEN_DAY; night output at full level unchanged); before that, a1dd8; re-pinned wave 10 (S1, station baseline 9ae434f3: the roof's day program darkens the cassette panes to a blue-grey and lifts their bars, waverley-roof.ts WAVERLEY_ROOF_W10_GLASS, faded with WAVERLEY_SHEEN_DAY; night output at full level unchanged); before that, dfe2a; re-pinned wave 8 (S1): the roof's day program gained the sun-facing slopes' silver sheen (waverley-roof.ts WAVERLEY_ROOF_SILVER); before that, 2f7e2f85. Re-pinned wave 7 (S1): the roof's day program gained the sky Fresnel term (waverley-roof.ts WAVERLEY_ROOF_SHEEN.fresnel); before that, c90c7728. Re-pinned wave 6 (S1): the roof's day program gained the transoms' anisotropic glint (waverley-roof.ts WAVERLEY_ROOF_TRANSOM_GLINT; pass 3 capped it and faded it up close); before it, re-pinned wave 5 (S1): the roof's day program gained a narrow near-white glare core inside the lobe (waverley-roof.ts WAVERLEY_ROOF_GLARE core, coreGain)
      // wave 21 re-pin (frontage tone over Balmoral's): the frontage paint day program combines Balmoral's west-dressing tint with the day-only balmoralTone21 and the abutment's day lift; its night program keeps main's bytes (was 2b6964d1)
      // wave 22 re-pin (frontage, F1/F3/F6 deliberately): the frontage paint day program takes the day-only frontagePaint22 (graded slate, sooted attic, grey piers; waverley-frontage-tone.ts); its night program keeps main's bytes; same assertion (was 2a92c04a)
      // re-pinned (Waverley wave 34 bridge, F4 deliberately: the frontage paint program takes bridgeWeatherW34, Waverley Bridge's weathered girder and jointed parapet; same assertion; was 261d3b52)
      /* re-pinned (Waverley wave 16 material, F6/F2 deliberately: a Balmoral night program: the street rule (day-gated) and the tower-foot flood; same assertion; was 1e6e0def) */ /* re-pinned again (Waverley wave 17 material on wave 17 form: both branches re-pinned this frontage-paint program, the bowed bays' box literals and the tower-foot / stack marks together; same assertion; was af9e9d63, main's 5d8c45bc) */ /* re-pinned (Waverley wave 18 weathering, F6 deliberately: the frontage paint program: the honey street tint and the crown lead block (night only); same assertion; was a9273e72) */ /* re-pinned again (Waverley wave 18 weathering, F6 deliberately: p3 on the wave-18 roofscape: the paint soot on the hotel stone, combined with the roofscape's NE turret clause; same assertion; was 9416d1be) */ /* re-pinned (Waverley wave 19 weathering, F6 deliberately: the frontage paint day program: banded, streaked soot above the cornice, by day only; same assertion; was 8d6b457a) */ /* re-pinned (Waverley wave 20 Balmoral, F6 deliberately: the frontage paint day program: the hotel stone on the west face lifted with its walls, by day only (the night paint program does not carry it); same assertion; was d1c9275b) */ /* re-pinned (Waverley wave 21 Balmoral, F1 deliberately: the frontage paint day program: the west face's dressings, picked by their vertex colour, take a pale tint by day only (the night paint program does not carry it); same assertion; was 9f226e39) */ /* wave 24 re-pin (frontage relief, F1/F6 deliberately: the frontage paint day program takes the day-only soffit shade, frontageRelief24, and the parapet deck-side sun term, waverley-frontage-tone.ts / waverley-frontage.ts; its night program keeps main's bytes; same assertion; was c155b5c3) */ /* re-pinned (Waverley wave 24 crown2 on wave 24 relief, F6 deliberately: the frontage paint day program: balmoralTone21's day-only tower west-face lift (BALMORAL_W21_TONE.towerWest) combined with the relief's day code; night bytes unchanged; same assertion; was f90dd33d) */ /* wave 25 re-pin (Balmoral lead, F1/F6 deliberately: the shared paint's day program takes frontagePaint25 (the lead a pale grey, the Mound faces' attic stone lifted), waverley-frontage-tone.ts; day only, its night program keeps its bytes; same assertion; was 0f3b6db9) */ /* wave 26 frontage re-pin (F1/F6 deliberately: the Balmoral day programs take balmoralWarm26 and frontagePaint26 and balmoralFacade25's heavier soot and deeper reveals, waverley-frontage-tone.ts; day only, the night bytes keep theirs; same assertion; was 8ef98e85) */ /* re-pinned (Waverley wave 27 frontage, F6 deliberately: the frontage paint day program takes the day-only balmoralStone27 and frontageSlate27 (the far east-facing slate darker; waverley-frontage-tone.ts); day only, the night bytes keep theirs; same assertion; was f883bf11) */ /* re-pinned (Waverley wave 27 frontage pass 2, F6 deliberately: balmoralStone27's Mound lift 1.5, was 1.06 (the Mound walls toward R-wv2-b's median); day only; same assertion; was cabc509c) */ /* re-pinned (Waverley wave 28 frontage, F6/F1 deliberately: the Balmoral day programs take the day-only balmoralStone28, gables, streaks, bays, soffits; night bytes unchanged; same assertion; was c6de9fe6; pass 4, the streaks off the even pitch, was d5a5f46d; pass 4b, the Mound volutes in the gables' tone, was 21bb1618; pass 4c, the volute tone on every face but the street fronts', was 7db0133c) *//* re-pinned (Waverley wave 29 frontage, F6/F1/F2 deliberately: the Balmoral facade and frontage paint day programs take the day-only balmoralStone29 (pass 6: its mid-tone hue and warm bands) (waverley-frontage-tone.ts); night programs unchanged; same assertion; was e8313b18) */ /* re-pinned (Waverley wave 30 frontage, F1/F6 deliberately: the Balmoral facade day program takes the day-only balmoralStone30 (shadow bands under the frieze, balcony and sills, soot streaks, bays parted, the Mound's splays) (waverley-frontage-tone.ts); night programs unchanged; same assertion; was 399b1c11) */ /* re-pinned (Waverley wave 31 frontage, F6/F1 deliberately: the frontage paint day program adds BALMORAL_W31 (the street fronts red-brown with bays and soot, a modillion row, the Mound's upper band greyer, its lower highlights held, the tower shaft red-brown), day-gated so the night programs keep their bytes; same assertion; was 6048ca4c) */ /* re-pinned (Waverley wave 31 frontage pass 4, F6 deliberately: the frontage paint day program: BALMORAL_W31's red-brown over the whole roofscape, the Mound's upper band lighter; day-gated; same assertion; was fb659114) */ /* re-pinned (Waverley wave 31 frontage pass 4b, F6 deliberately: the frontage paint day program: BALMORAL_W31's red-brown on the tower's own paint stonework, the clock stage; day-gated; same assertion; was c8bdcdd9) */ /* re-pinned (Waverley wave 33 frontage, F6 deliberately: BALMORAL_W32's street tint and block tone in the day program; same assertion; was bfd4d775) */ /* re-pinned (Waverley wave 34 balmoral, F1/F2/F6 deliberately: the Balmoral day programs add BALMORAL_W34 / BALMORAL_DIAL_34; same assertion; was f489193e) */ /* re-pinned (Waverley wave 35 attic, F1/F6 deliberately: the frontage paint day program adds balmoralStone35; same assertion; was b68b7006) */ /* re-pinned (Waverley wave 36 balmoral, F1/F6 deliberately: the frontage paint day program: balmoralStone36 (the Mound return, the North Bridge turret) and the lighter soffits and courses; night bytes unchanged; same assertion; was 884d2370) */ /* re-pinned (Waverley wave 36, F1+F3 deliberately: the Balmoral stone block and the North Bridge parapet block now both in the frontage paint's day program; same assertion; was b9178930) */ /* re-pinned (Waverley wave 37 balmoral, F1/F6 deliberately: balmoralStone37 in the Balmoral day programs (street fronts lifted, the Mound corner one ochre, shopfronts, the cap's seams) and the attic panes numbered in paintStone for the night; same assertion; was f8c25b58) */ /* re-pinned (Waverley wave 38 balmoral, F6/F1 deliberately: balmoralStone38 last in the Balmoral facade, paint and tower day programs (the street fronts the Mound's hue and saturation, the clock stage no paler than the body); the night programs take balmoralNight38 and the shop interiors; same assertion; was 4e778202) */ /* re-pinned (Waverley wave 39 balmoral, F6/F1 deliberately: balmoralStone39 last in the Balmoral facade, paint and tower day programs (the stone greyer storey by storey up to the gables, the south face sooted), the facade's reveal and glass window lists sized by storey; day-gated, night programs unchanged; same assertion; was 5fab9533) */ /* re-pinned (Waverley wave 39 wbridge on wave 39 Balmoral, F4 deliberately: the frontage paint day program now carries both balmoralStone39 and the wbridge abutment, span-joint and band-stone blocks; same assertion; was 6b5b4f8d) */ /* re-pinned (Waverley wave 40 wbridge, F4/F6 deliberately: the frontage paint program adds the girder's lower flange (waverley-wbridge-w40.ts flangeW40, day and night alike) and the w34 rust no longer climbs the web (WAVERLEY_WEATHER_W34.edge [0.2,0,0]); same assertion; was d12224ef) */ /* re-pinned (Waverley wave 40 stack: wbridge + northbridge combined, deliberately: the frontage paint program carries the flange and the North Bridge w39 blocks together; same assertion; was ca861080) */ /* re-pinned (Waverley wave 42 balmoral, deliberately: the Balmoral facade's day and night programs redraw the street ground floor and the Mound's second and third floors (waverley-balmoral-w42.ts); by day the facade, tower and paint programs take the street fronts' red-brown, the facade the Mound's soot, the new glass's sky and the hold-offs on wave 34 and the contact shadows; after dark the paint's roofline spares the Mound gables' stone; same assertion; was 0e05cba6) */ /* re-pinned (Waverley wave 42 balmoral pass 5, deliberately: the facade's upper-row redraw only near the Mound face, its archivolt reveal and relief hood and balustrade, by day the ground floor's frames lifted, only blue glass taking the sky and the Mound's west faces warmed (waverley-balmoral-w42.ts); same assertion; was 1619ca69) */ /* re-pinned (Waverley wave 42 stack: balmoral and nbridge combined, deliberately; same assertion; was 0930c80a) */ /* re-pinned (Waverley wave 43 balmoral, deliberately: balmoralToneW43 last in the Balmoral facade, paint and tower day programs (the Mound face honey-buff, the street fronts redder, the ground-floor hoods in the wall's hue, the window heads' shadow), waverley-balmoral-w43.ts; day-gated, night programs unchanged; same assertion; was 0e5ee5ad) */ /* re-pinned (Waverley wave 43 balmoral pass 3, deliberately: balmoralToneW43's Mound lift to ~140/125/104 (facade and paint day programs) and the storey heads' hard shadow bands (facade); day-gated; same assertion; was 187a17fe) */ /* re-pinned (Waverley wave 43 stack: balmoral + nbridge combined, deliberately; same assertion; was 6bd7e48f) */ /* re-pinned (Waverley wave 44 balmoral, F1/F6 deliberately: the hotel's day programs take balmoral-tone-44, the street fronts' reveals, storey shadow bands and redder stone and the south bay fronts' shade, waverley-balmoral-w44.ts (pass 4: the south fronts at 0.55, the red eased to x1.01; pass 5: the bed mouldings in the walls' tint, the fronts eased far off); same assertion; was 94aa9b99) */ /* re-pinned (Waverley wave 48 pierface, F3 deliberately: the frontage structure's day paint adds the day-only north-pierface-w48 chunk, the North Bridge pier faces' channelled, sooted rustication; night bytes unchanged; same assertion; was b9f3897b) */ '1a855340c99f1dcf1f34f7542827706672ef003a8362d55e40d1a40200aa2c9c', // re-pinned wave 13 (F1, the canted Balmoral street bays widen the hotel facade's box the frontage paint's program carries as literals, x max 95.900 -> 96.032 and z min -143.500 -> -143.850; no shader logic changes; was 06ce5ce5); earlier: re-pinned wave 5 (F4, scorer w5-bridges p1): the frontage paint's day program adds the warm-key-only bridgeSun term (waverley-frontage.ts), so the Waverley Bridge elevation reads sunlit by day and plain under the moon /* re-pinned (Waverley wave 32 frontage, F6/F1 deliberately: the Balmoral day programs add the day-gated balmoralStone32 chunk; night bytes unchanged; same assertion; was 5a99f5d0) */ /* re-pinned (Waverley wave 41 stack: nbpiers and hotel combined, deliberately; same assertion; was 76b39c78) */ /* re-pinned (Waverley wave 41 stack: nbpiers and hotel combined, deliberately, after the hotel cheek fix; same assertion; was d8ac7f68) */
      // re-pinned (Waverley wave 15 pass 2, the p1 LAND score: the Balmoral tower's day program takes the street fronts' tint, balmoralStreetTint, so the tower lit by day matches the tinted body)
      // wave 21 re-pin (frontage tone): the Balmoral facade/tower day programs take the day-only balmoralTone21 (waverley-frontage-tone.ts); their night programs keep main's bytes (was 76f08e6a)
      /* re-pinned (Waverley wave 16 material, F6/F2 deliberately: a Balmoral night program: the street rule (day-gated) and the tower-foot flood; same assertion; was af3d38c5) */ /* re-pinned (Waverley wave 18 weathering, F6 deliberately: the Balmoral tower program: the honey street tint; same assertion; was 5bdaa0ec) */ /* re-pinned again (Waverley wave 18 weathering, F6 deliberately: p3: the tower takes the paint soot; same assertion; was 990762bf) */ /* re-pinned (Waverley wave 19 weathering, F6 deliberately: the Balmoral tower day program: banded, streaked soot under its ledges, by day only; same assertion; was d4f8f198) */ /* re-pinned (Waverley wave 24 crown2 on wave 24 relief, F6 deliberately: the Balmoral tower day program: balmoralTone21's day-only tower west-face lift (BALMORAL_W21_TONE.towerWest) combined with the relief's day code; night bytes unchanged; same assertion; was efe998ca) */ /* wave 26 frontage re-pin (F1/F6 deliberately: the Balmoral day programs take balmoralWarm26 and frontagePaint26 and balmoralFacade25's heavier soot and deeper reveals, waverley-frontage-tone.ts; day only, the night bytes keep theirs; same assertion; was 0f178cda) */ /* re-pinned (Waverley wave 27 frontage, F6 deliberately: the Balmoral tower day program takes the day-only balmoralStone27 (as the body's stone; waverley-frontage-tone.ts); day only, the night bytes keep theirs; same assertion; was 3c9de7c6) */ /* re-pinned (Waverley wave 27 frontage pass 2, F6 deliberately: balmoralStone27's Mound lift 1.5, was 1.06 (the Mound walls toward R-wv2-b's median); day only; same assertion; was 499e51a9) */ /* re-pinned (Waverley wave 31 frontage, F6/F1 deliberately: the Balmoral tower day program adds BALMORAL_W31 (the street fronts red-brown with bays and soot, a modillion row, the Mound's upper band greyer, its lower highlights held, the tower shaft red-brown), day-gated so the night programs keep their bytes; same assertion; was afd76743) */ /* re-pinned (Waverley wave 33 frontage, F6 deliberately: BALMORAL_W32's street tint and block tone in the day program; same assertion; was a6866cbc) */ /* re-pinned (Waverley wave 34 balmoral, F1/F2/F6 deliberately: the Balmoral day programs add BALMORAL_W34 / BALMORAL_DIAL_34; same assertion; was 67e2e794) */ /* re-pinned (Waverley wave 37 balmoral, F1/F6 deliberately: balmoralStone37 in the Balmoral day programs (street fronts lifted, the Mound corner one ochre, shopfronts, the cap's seams) and the attic panes numbered in paintStone for the night; same assertion; was b07ec181) */ /* re-pinned (Waverley wave 38 balmoral, F6/F1 deliberately: balmoralStone38 last in the Balmoral facade, paint and tower day programs (the street fronts the Mound's hue and saturation, the clock stage no paler than the body); the night programs take balmoralNight38 and the shop interiors; same assertion; was 0533bd90) */ /* re-pinned (Waverley wave 39 balmoral, F6/F1 deliberately: balmoralStone39 last in the Balmoral facade, paint and tower day programs (the stone greyer storey by storey up to the gables, the south face sooted), the facade's reveal and glass window lists sized by storey; day-gated, night programs unchanged; same assertion; was fa04572c) */ /* re-pinned (Waverley wave 42 balmoral, deliberately: the Balmoral facade's day and night programs redraw the street ground floor and the Mound's second and third floors (waverley-balmoral-w42.ts); by day the facade, tower and paint programs take the street fronts' red-brown, the facade the Mound's soot, the new glass's sky and the hold-offs on wave 34 and the contact shadows; after dark the paint's roofline spares the Mound gables' stone; same assertion; was 654e375c) */ /* re-pinned (Waverley wave 43 balmoral, deliberately: balmoralToneW43 last in the Balmoral facade, paint and tower day programs (the Mound face honey-buff, the street fronts redder, the ground-floor hoods in the wall's hue, the window heads' shadow), waverley-balmoral-w43.ts; day-gated, night programs unchanged; same assertion; was 39156296) */ /* re-pinned (Waverley wave 44 balmoral, F1/F6 deliberately: the hotel's day programs take balmoral-tone-44, the street fronts' reveals, storey shadow bands and redder stone and the south bay fronts' shade, waverley-balmoral-w44.ts (pass 4: the south fronts at 0.55, the red eased to x1.01; pass 5: the bed mouldings in the walls' tint, the fronts eased far off); same assertion; was 630e890a) */ 'fdeb6e14f0a08204b3c0e7acfbda005f89e2c133a268e525e7a4851ecb4d9996', /* re-pinned (Waverley wave 32 frontage, F6/F1 deliberately: the Balmoral day programs add the day-gated balmoralStone32 chunk; night bytes unchanged; same assertion; was 0c11d25b) */
      // re-pinned (Waverley wave 17 Castle, C1: the monuments' day program adds the Castle's rubble courses (waverley-city.ts castleRubble), inside the Castle's box only, so its day program changes deliberately; same assertion; before it, b7ac2312)
      /* re-pinned (Waverley wave 29 gardens, C6 deliberately: castleAir's day-only Castle lift (waverley-city.ts CASTLE_DAY_LIFT, inside the Castle's box, gated on the key light) enters every castleAir day program; the night output is unchanged; same assertion; was 1fbde144) */ /* re-pinned (Waverley wave 33 crag, C1 deliberately: the monuments' day program's Castle rubble adds a tone per course and a shadowed bed joint, faded with distance, and greyer stones (waverley-city.ts CASTLE_RUBBLE_FACE); same assertion; was 2c276427) */ /* re-pinned (Waverley wave 47 governor, C4 deliberately: w47Governor (waverley-governor-w47.ts) greys and soots the Governor's House stone by day inside W45's house box; night output unchanged; same assertion; was 55de3c86) */ /* re-pinned (Waverley wave 48 govdark, C4 deliberately: w48Govdark (waverley-govdark-w48.ts) darkens the Governor's House lit faces by sun facing, by day inside W45's house box, after W47's soot; night output unchanged; same assertion; was 8f1ea7d7) */ 'f02af581e9062841fd1ff09d2259b5e67fcbab63a5153a0388b56cc18dc19327', // before wave 17: b7ac2312, re-pinned W6 city pass 2: CITY_HAZE's grade moved past 2 km (from 2000 m; pass 1's 250 m ghosted the 1 km landmarks, scorer W6 p1), which the program inlines; same assertion; before it, re-pinned W4 city: castleAir's 'fabric' kind adds the distance haze grade (waverley-city-ground.ts CITY_HAZE) to this daylight program; before it, re-pinned W3 city round 2: waverley-city-monuments' daylight program gains CASTLE_AIR (waverley-city.ts castleAir, the Castle box's fog depth x0.35) /* re-pinned (Waverley wave 45 calton, C4 deliberately: the day program gains w45Calton (waverley-calton-w45.ts: the Governor's House shade bounce; on the walls the ribbon faces' spandrels and panes), day-gated so night output is unchanged; same assertion; was 80bc127a) */
    ]);
    at('2026-11-20T22:30:00Z', 1000);
    assert.ok(meshes.every((mesh, i) => mesh.material === materials[i] && mesh.geometry === geometries[i]));
    assert.deepEqual(topology(), counts);
    const nightKeys = materials.map(m => m.customProgramCacheKey());
    const nightSignatures = materials.map(signature);
    at(day, 2000);
    assert.deepEqual(materials.map(signature), signatures);
    assert.deepEqual(materials.map(m => m.customProgramCacheKey()), keys);
    assert.ok(meshes.every((mesh, i) => mesh.material === materials[i] && mesh.geometry === geometries[i]));
    assert.deepEqual(topology(), counts);
    assert.ok(perthWall.material === stone);
    assert.equal(signature(stone), 'fbe9ccb1d866a1e05005d384046a3e1eb767bfd05575c603b90393c1ccf37cc3');
    assert.equal(stone.customProgramCacheKey(), perthKey);
    assert.ok(nightKeys.every((key, i) => key !== keys[i] && nightSignatures[i] !== signatures[i]),
      'each changed material selects a distinct program through the real weather entry point');
  } finally {
    climate.dispose(); view.dispose(); undoPerth(); perthWall.geometry.dispose(); stone.map!.dispose(); stone.dispose();
  }
});
