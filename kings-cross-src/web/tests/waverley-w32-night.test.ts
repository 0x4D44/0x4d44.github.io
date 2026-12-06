// Wave 32 station night (waverley-night.ts WAVERLEY_W32_*): the North Bridge wash kept off the piers under the station roof, the booking
// hall's ceiling graded from its globes, the platform paving's flat fill lift, the Waverley Steps wall stone graded from its lamps and the
// roof glass seen from above graded in from its south edge. Night program only: the day programs carry none of it.
import assert from 'node:assert/strict';
import test, { after } from 'node:test';
import * as THREE from 'three';
import { lightWaverleyNight } from '../src/station-weather.ts';
import { buildWaverleyScene } from '../src/waverley-scene.ts';
import { createWaverleyGlow, WAVERLEY_W27_NIGHT, WAVERLEY_W29_NIGHT, WAVERLEY_W32_HALL_CEILING, WAVERLEY_W32_PAVING_LIFT, WAVERLEY_W32_ROOF_EDGE, WAVERLEY_W32_STEPS_SKIN } from '../src/waverley-night.ts';
import { STEPS_COLOURS } from '../src/waverley-frontage-steps.ts';
import { rgb } from '../src/materials.ts';
import { WAVERLEY_W8_GUIDE_MESH } from '../src/waverley-station-structure.ts';
import { Glsl } from './glsl.ts';

const scene = buildWaverleyScene({ lighting: false });
const undo = lightWaverleyNight(scene.group, .60);
const glow = createWaverleyGlow(scene.group);
after(() => { glow.dispose(); undo(); scene.dispose(); });

type RGB = [number, number, number];
const luma = (c: readonly number[]) => .2126*c[0]! + .7152*c[1]! + .0722*c[2]!;
const glsl = new Glsl('void unused() {}');
const MARKS = {
  'waverley-frontage-structure': 'waverley-w32-nb-under-roof',
  'waverley-booking-hall': 'waverley-w32-hall-ceiling',
  'waverley-platform-surfaces': 'WAVERLEY_W32_PAVING_LIFT',
  'waverley-steps-wall': 'waverley-w32-steps-skin',
  'waverley-mapped-roofs': 'waverley-roof-w32-edge',
} as const;

function fragment(name: string, level: number): string {
  glow.setLevel(level);
  const m = (scene.group.getObjectByName(name) as THREE.Mesh).material as THREE.MeshLambertMaterial;
  const { vertexShader, fragmentShader } = THREE.ShaderLib.lambert;
  const source = { vertexShader, fragmentShader, uniforms: {} as Record<string, THREE.IUniform> };
  m.onBeforeCompile(source as never, undefined as never);
  return source.fragmentShader;
}
const block = (text: string, tag: string) => {
  const start = text.indexOf(`// ${tag}-begin`);
  assert.ok(start >= 0, tag);
  return text.slice(text.indexOf('\n', start), text.indexOf(`// ${tag}-end`, start)).replace(/^\s*#.*$/gm, '');
};

test('wave 32: every change is in the night program only; the day programs carry none of it', () => {
  for (const [name, mark] of Object.entries(MARKS)) {
    assert.ok(!fragment(name, 0).includes(mark), `${name}: day program untouched`);
    assert.ok(!fragment(name, 0).includes('w32'), `${name}: no wave 32 text by day`);
    assert.ok(fragment(name, 1).includes(mark), `${name}: night program carries ${mark}`);
  }
  glow.setLevel(0);
});

test('wave 32: North Bridge piers under the station roof keep only a trace of the street and arch wash; those over it keep it all', () => {
  const night = fragment('waverley-frontage-structure', 1), base = night.replace(/\/\/ waverley-w32-nb-under-roof-begin[\s\S]*?\/\/ waverley-w32-nb-under-roof-end/, '');
  const at = (text: string, p: RGB, n: RGB) => {
    const vars = { vStationLampWorld: p, vStationLampNormal: n, diffuseColor: [.3, .25, .2, 1], totalEmissiveRadiance: [0, 0, 0], uStationLampLevel: 1, vNorthBridgeDeck: 17 };
    glsl.run(block(text, 'north-bridge-wash'), { vars });
    return vars.totalEmissiveRadiance as RGB;
  };
  // MEASURED by ray from the frozen cameras: wv-footbridge-p11's "abutment" and "soffit" (under the roof) and wv-north-bridge-west's lit arches (over it, or past its south edge)
  for (const p of [[119.9, 6.1, 22.9], [132.7, 8.5, 14.4], [140.4, 9.9, 8.1]] as RGB[]) {
    const now = luma(at(night, p, [-.96, 0, .27])), was = luma(at(base, p, [-.96, 0, .27]));
    assert.ok(was > .02 && now <= .2 * was, `under the roof at ${p}: ${now} of ${was}`);
  }
  for (const p of [[126.7, 12.4, 42.2], [116.5, 12.5, 6.2], [109.6, 13.1, -15.7], [135, 8, 45]] as RGB[])
    assert.deepEqual(at(night, p, [-.96, 0, .27]), at(base, p, [-.96, 0, .27]), `over or outside the roof at ${p}: unchanged`);
});

test('wave 32: the roof glass seen from above darkens toward the roof\'s south edge and keeps its light far in', () => {
  const run = (p: RGB) => {
    const vars = { vStationLampWorld: p, vStationLampNormal: [.37, .93, 0], uStationLampLevel: 1, uStationLampSnow: 0, totalEmissiveRadiance: [1, 1, 1] };
    glsl.run(block(fragment('waverley-mapped-roofs', 1), 'waverley-roof-w32-edge'), { vars });
    return (vars.totalEmissiveRadiance as RGB)[0];
  };
  const edge = (x: number) => WAVERLEY_W32_ROOF_EDGE.edge[0] + WAVERLEY_W32_ROOF_EDGE.edge[1] * x;
  assert.ok(Math.abs(run([93.1, 9.2, edge(93.1) + WAVERLEY_W32_ROOF_EDGE.from]) - WAVERLEY_W32_ROOF_EDGE.lo) < 1e-3, 'at the edge');
  assert.ok(run([104, 9.6, 26.4]) < .6 && run([105.4, 9, 12.7]) > run([93.1, 9.2, 27.2]) + .15, 'the near slopes graded (MEASURED by ray: x 800 y 580, x 1200 y 590, x 700 y 520)');
  assert.equal(run([60, 9, edge(60) - WAVERLEY_W32_ROOF_EDGE.to - 2]), 1, 'far in: all of it');
  glow.setLevel(0);
});

test('wave 32: the booking hall ceiling falls away from its globes and pools round them; the walls under the entablature are untouched', () => {
  const text = block(fragment('waverley-booking-hall', 1), 'waverley-w32-hall-ceiling').replace(/^\s*reflectedLight\..*$/gm, '');
  const floor = new THREE.Box3().setFromObject(scene.group.getObjectByName('waverley-booking-hall')!).min.y;
  const run = (p: RGB, albedo: RGB = [.3, .15, .07]) => {
    const vars = { vStationLampWorld: p, uStationLampLevel: 1, diffuseColor: [...albedo, 1], totalEmissiveRadiance: [.1, .1, .1] };
    glsl.run(text, { vars });
    return luma(vars.totalEmissiveRadiance as RGB);
  };
  const m = /vStationLampWorld-vec3\(\(([-\d.]+)\),\(([-\d.]+)\),\(([-\d.]+)\)\)/.exec(text);
  assert.ok(m, 'a globe position');
  const globe: RGB = [+m[1]!, +m[2]!, +m[3]!];
  const far = run([globe[0] + 30, floor + 7.8, globe[2] + 30]), near = run([globe[0], globe[1] + .6, globe[2]]);
  assert.ok(Math.abs(far - .1 * WAVERLEY_W32_HALL_CEILING.dark) < 1e-3, `far from every globe: ${far}`);
  assert.ok(near > .1, `over a globe, a pool: ${near}`);
  assert.equal(run([globe[0] + 30, floor + 3, globe[2] + 30]), .1, 'the walls keep theirs');
  assert.equal(run([globe[0], globe[1], globe[2]], [.9, .9, .9]), .1, 'the globes keep theirs');
  glow.setLevel(0);
});

test('wave 32: the Waverley Steps wall stone is lit from its lamps, under them dimmer down the wall; the other pieces are untouched', () => {
  const text = block(fragment('waverley-steps-wall', 1), 'waverley-w32-steps-skin').replace(/^\s*reflectedLight\..*$/gm, '');
  const run = (hex: number, depth: number) => {
    const vars = { vColor: [...rgb(hex)], vStepsPool: [2, depth], uStationLampLevel: 1, totalEmissiveRadiance: [1, 1, 1] };
    glsl.run(text, { vars });
    return (vars.totalEmissiveRadiance as RGB)[0];
  };
  for (const hex of [STEPS_COLOURS.skin, STEPS_COLOURS.skinArris, STEPS_COLOURS.skinSurround, STEPS_COLOURS.skinJoint]) {
    assert.ok(Math.abs(run(hex, .3) - WAVERLEY_W32_STEPS_SKIN.level) < 1e-3, 'at the lamps\' line');
    assert.ok(run(hex, 6) < .6 * run(hex, .3), 'dimmer down the wall');
  }
  assert.equal(run(STEPS_COLOURS.steel, 6), 1, 'not the steel');
  glow.setLevel(0);
});

test('wave 32: the platform paving and its guidance strip take the same flat fill lift, under the shed only', () => {
  const lift = (text: string) => text.split('\n').find(l => l.includes('// wave 32 (WAVERLEY_W32_PAVING_LIFT)'))!;
  const run = (text: string, x: number, z: number) => {
    const vars = { vStationLampWorld: [x, 0, z], uStationLampLevel: 1, diffuseColor: [.5, .5, .5, 1], totalEmissiveRadiance: [0, 0, 0] };
    glsl.run(text, { vars });
    return luma(vars.totalEmissiveRadiance as RGB);
  };
  const paving = lift(fragment('waverley-platform-surfaces', 1));
  const fill = luma(WAVERLEY_W27_NIGHT.fill.map((k, i) => k*WAVERLEY_W29_NIGHT.fill[i]!*WAVERLEY_W32_PAVING_LIFT.lift*.5));
  assert.ok(Math.abs(run(paving, 160, -16) - fill) < 2e-4, 'under the shed, wv-platform-5-west\'s deck: the full lift');
  assert.ok(Math.abs(run(paving, 40, 28) - fill) < 2e-4, 'under the shed, wv-platform-11-east\'s deck');
  assert.equal(run(paving, 330, -60), 0, 'the open platform end past the shed (wv-north-bridge-side)');
  assert.equal(run(paving, -110, 40), 0, 'the platforms under Waverley Bridge (wv-waverley-bridge-mound)');
  const strip = fragment(WAVERLEY_W8_GUIDE_MESH, 1);
  assert.ok(strip.includes(`*(${WAVERLEY_W29_NIGHT.strip.toFixed(3)})*smoothstep(`) && strip.includes('// wave 32 (WAVERLEY_W32_PAVING_LIFT)'), 'the strip, at its share');
  glow.setLevel(0);
});
