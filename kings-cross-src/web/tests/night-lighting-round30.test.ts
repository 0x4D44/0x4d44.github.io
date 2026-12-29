import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import test, { after } from 'node:test';
import * as THREE from 'three';
import { facadeTint } from '../../core/city.ts';
import { createMaterials } from '../src/kxcentral.ts';
import { buildingNightMaterialsOf, cityMaterial, cityOfficeAtNight, withBuildingNightMaterial } from '../src/materials.ts';
import { lightWaverleyNight } from '../src/station-weather.ts';
import { buildWaverleyScene } from '../src/waverley-scene.ts';
import { createWaverleyGlow } from '../src/waverley-night.ts';
import { acesFilmic, toSrgb, type V3 } from './aces.ts';
import { Glsl } from './glsl.ts';
import weatherReceipts from './fixtures/remote-weather-322a72a3.json' with { type: 'json' };
import { remoteWeatherSnapshot } from './weather-isolation-snapshot.ts';

const luma = ([r, g, b]: readonly number[]) => .2126*r! + .7152*g! + .0722*b!;
const display = (rgb: number[]) => toSrgb(acesFilmic(rgb as unknown as V3, 2.3)).map(c => 255*c);
const mean = (v: number[]) => v.reduce((a,b) => a+b,0)/v.length;
const digest = (s: string) => createHash('sha256').update(s).digest('hex');
const numbers = (start: number, count: number) => Array.from({ length: count }, (_,i) => start+i);

const central = createMaterials();
const timber = central.officesAtNight.get('timber')!, crick = central.officesAtNight.get('curtain')!;
const cityDay = cityMaterial('glass') as THREE.MeshPhongMaterial;
const cityNight = cityOfficeAtNight(cityDay);
const wv = buildWaverleyScene({ lighting: false });
const undo = lightWaverleyNight(wv.group, .60);
const glow = createWaverleyGlow(wv.group);
const base = wv.group.getObjectByName('waverley-frontage')!.userData.frontage.P as number;
glow.setLevel(1);
wv.group.updateMatrixWorld(true);
after(() => { central.owned.forEach(m => m.dispose()); cityNight.dispose(); glow.dispose(); undo(); wv.dispose(); });

function mesh(name: string) {
  const object = wv.group.getObjectByName(name);
  assert.ok(object instanceof THREE.Mesh && !Array.isArray(object.material), name);
  return object as THREE.Mesh<THREE.BufferGeometry, THREE.Material>;
}
const tower = mesh('waverley-balmoral-tower');
const trim = mesh('waverley-frontage-structure');

function shader(material: THREE.Material) {
  const lib = material instanceof THREE.MeshPhongMaterial ? THREE.ShaderLib.phong : THREE.ShaderLib.lambert;
  const source = { vertexShader: lib.vertexShader, fragmentShader: lib.fragmentShader, uniforms: {} };
  material.onBeforeCompile(source as never, undefined as never);
  return source;
}
const strip = (source: string) => source.replace(/^\s*#.*$/gm, '');
function block(source: string, tag: string) {
  return strip(source.split(`// ${tag}-begin`)[1]!.split(`// ${tag}-end`)[0]!.replace(/^.*\n/, ''));
}

function officeMap(material: THREE.Material, derivatives: number[]) {
  const source = shader(material).fragmentShader;
  const declarations = source.split('#include <common>')[1]!.split('#include')[0]!;
  const body = source.split('#include <map_fragment>')[1]!.split('#include')[0]!;
  const defines = Object.fromEntries(Object.entries(material.defines ?? {}).filter(([k]) => k.startsWith('WIN_'))
    .map(([k,v]) => [k, String(v).startsWith('vec4') ? String(v).match(/[-.\d]+/g)!.slice(1).map(Number) : Number(v)]));
  const evaluate = new Glsl(declarations).snippet(strip(body));
  return (u: number, y: number, along: number, tint: readonly number[] = [0,0,0], night = 1) => {
    const vars = {
      ...defines, uWinNight:night, uOfficeFog:0, vMapUv:[u,y], vViewPosition:[0,0,420],
      vPlatform37Position:[-45.7+.148665*along,-163.3-.988888*along],
      vColor:[...tint], diffuseColor:[.04,.07,.09,1], totalEmissiveRadiance:[0,0,0],
    };
    evaluate({ vars, fns: { fwidth: () => derivatives } });
    return vars.totalEmissiveRadiance;
  };
}

test('Platform 37 carries lit and dark floors across its joins and keeps grouped occupancy', () => {
  const at = officeMap(timber,[.32,.16]);
  const joins = [36,72,108,147,186,225,258];
  const rows = (along: number, height: number) => numbers(0,height).map(floor =>
    luma(at(1,floor+.56,along)) > .1 ? '#' : '.');
  const adjacent = joins.map(join => {
    const left = rows(join-1.5,7), right = rows(join+1.5,7);
    return {
      lit: left.filter((s,i) => s === '#' && right[i] === s).length,
      dark: left.filter((s,i) => s === '.' && right[i] === s).length,
    };
  });
  const heights = [7,7,7,9,9,9,11,11];
  const cores = [18,54,90,127.5,166.5,205.5,241.5,274].map((along,i) => rows(along,heights[i]!).join(''));
  const coreFloors = cores.join('');
  const share = coreFloors.split('#').length-1;
  const occupancy = share/coreFloors.length;
  console.log('P37 shared lit/dark floors per join and section-core schedules', adjacent, cores, occupancy);
  assert.ok(adjacent.every(j => j.lit >= 2 && j.dark >= 2));
  assert.ok(adjacent.reduce((n,j) => n+j.lit+j.dark,0) >= 41);
  assert.ok(cores.every(s => s.includes('..') && s.includes('##')));
  assert.ok(occupancy >= .50 && occupancy <= .60);
});

test('occupied London offices fill more of each pane above display luma 120', () => {
  const p37 = officeMap(timber,[.32,.16]), cr = officeMap(crick,[.46,.18]), city = officeMap(cityNight,[.40,.20]);
  // 2–3 px wide windows in overview and south-front. Sample pane edges
  // and centres on each occupied storey, including intentionally dark bays.
  function brightness(sample: (bay: number, u: number, v: number) => number[], bays: number, floors: number[]) {
    const colours = floors.flatMap(floor => numbers(0,bays).flatMap(bay =>
      [.14,.25,.5,.75,.86].flatMap(u => [.27,.49,.72,.94].map(v => {
        const rgb = sample(bay,u,floor+v);
        return display(rgb.map((c,i) => c+[.012,.014,.02][i]!));
      }))));
    return { fill: mean(colours.map(rgb => Number(luma(rgb)>120))), luma: mean(colours.map(luma)),
      peak: Math.max(...colours.flat()) };
  }
  const blocks = [[265720685,[6,8,9,10]], [375735261,[4,5,7]], [260722156,[1,3,4]], [137827419,[1,2,5]]] as const;
  const outputs = {
    platform37: brightness((b,u,v) => p37(2*(b+u),v,18),12,[0,1,5,6]),
    crick: brightness((b,u,v) => cr(b+u,v,0),72,[1,2,4,5,6]),
    officeBlocks: blocks.map(([id,rows]) => brightness((b,u,v) => city(b+u,v,0,facadeTint(id)),22,[...rows])),
  };
  console.log('London office occupied-floor display samples', JSON.stringify(outputs));
  assert.ok(outputs.platform37.fill >= .80);
  assert.ok(outputs.crick.fill >= .65);
  assert.ok(outputs.officeBlocks.every(r => r.fill >= .90));
  assert.ok([outputs.platform37,outputs.crick,...outputs.officeBlocks].every(r => r.peak < 250));
  assert.deepEqual([p37(1,3.51,18), cr(.5,3.51,0), city(.5,7.51,0,facadeTint(265720685))],
    [[0,0,0],[0,0,0],[0,0,0]]);
});

test('KX and Balmoral keep their day shader bytes and Perth keeps its weather receipts', () => {
  const materials = [tower.material,trim.material,central.table.curtain,central.table.timber,cityDay];
  const registered = [
    withBuildingNightMaterial(new THREE.Mesh(new THREE.BufferGeometry(),central.table.timber),timber),
    withBuildingNightMaterial(new THREE.Mesh(new THREE.BufferGeometry(),central.table.curtain),crick),
    withBuildingNightMaterial(new THREE.Mesh(new THREE.BufferGeometry(),cityDay),cityNight),
  ];
  const nightWv = shader(tower.material).fragmentShader;
  glow.setLevel(0);
  try {
    assert.deepEqual(materials.map(m => {
      const s = shader(m);
      return digest(s.vertexShader+s.fragmentShader+JSON.stringify(m.defines??{}));
    }),[
      // re-pinned (Waverley wave 15 pass 2, the p1 LAND score: the Balmoral tower's day program takes the street fronts' tint, balmoralStreetTint)
      // wave 21 re-pin (frontage tone): the Balmoral facade/tower day programs take the day-only balmoralTone21 (waverley-frontage-tone.ts); their night programs keep main's bytes (was ea37140a)
      /* re-pinned (Waverley wave 16 material, F6/F2 deliberately: the Balmoral tower day program: the street fronts' rule greys the stone toward its luma before the tint; same assertion; was 56cb814c) */ /* re-pinned (Waverley wave 18 weathering, F6 deliberately: the Balmoral tower day program: the honey street tint; same assertion; was a34b920c) */ /* re-pinned again (Waverley wave 18 weathering, F6 deliberately: p3: the tower day program takes the paint soot; same assertion; was 72550a56) */ /* re-pinned (Waverley wave 19 weathering, F6 deliberately: the Balmoral tower day program: banded, streaked soot under its ledges, by day only; same assertion; was 7fe17fa5) */ /* re-pinned (Waverley wave 24 crown2 on wave 24 relief, F6 deliberately: the Balmoral tower day program after a night transition: balmoralTone21's day-only tower west-face lift (BALMORAL_W21_TONE.towerWest) combined with the relief's day code; night bytes unchanged; same assertion; was 1eed889d) */ /* wave 26 frontage re-pin (F1/F6 deliberately: the Balmoral day programs take balmoralWarm26 and frontagePaint26 and balmoralFacade25's heavier soot and deeper reveals, waverley-frontage-tone.ts; day only, the night bytes keep theirs; same assertion; was 115d6aa8) */ /* re-pinned (Waverley wave 27 frontage, F6 deliberately: the Balmoral tower day program takes the day-only balmoralStone27 (as the body's stone; waverley-frontage-tone.ts); day only, the night bytes keep theirs; same assertion; was 4041783d) */ /* re-pinned (Waverley wave 27 frontage pass 2, F6 deliberately: balmoralStone27's Mound lift 1.5, was 1.06 (the Mound walls toward R-wv2-b's median); day only; same assertion; was 584d700d) */ /* re-pinned (Waverley wave 31 frontage, F6/F1 deliberately: a Balmoral day program adds BALMORAL_W31 (the street fronts red-brown with bays and soot, a modillion row, the Mound's upper band greyer, its lower highlights held, the tower shaft red-brown), day-gated so the night programs keep their bytes; same assertion; was 0ccf3b28) */ /* re-pinned (Waverley wave 33 frontage, F6 deliberately: BALMORAL_W32's street tint and block tone in the day program; same assertion; was 5b37cef1) */ /* re-pinned (Waverley wave 34 balmoral, F1/F2/F6 deliberately: the Balmoral day programs add BALMORAL_W34 / BALMORAL_DIAL_34; same assertion; was bf188881) */ /* re-pinned (Waverley wave 37 balmoral, F1/F6 deliberately: balmoralStone37 in the Balmoral day programs (street fronts lifted, the Mound corner one ochre, shopfronts, the cap's seams) and the attic panes numbered in paintStone for the night; same assertion; was bd4df59b) */ /* re-pinned (Waverley wave 38 balmoral, F6/F1 deliberately: balmoralStone38 last in the Balmoral facade, paint and tower day programs (the street fronts the Mound's hue and saturation, the clock stage no paler than the body); the night programs take balmoralNight38 and the shop interiors; same assertion; was 85a314f0) */ /* re-pinned (Waverley wave 39 balmoral, F6/F1 deliberately: balmoralStone39 last in the Balmoral facade, paint and tower day programs (the stone greyer storey by storey up to the gables, the south face sooted), the facade's reveal and glass window lists sized by storey; day-gated, night programs unchanged; same assertion; was 27881373) */ /* re-pinned (Waverley wave 42 balmoral, deliberately: the Balmoral facade's day and night programs redraw the street ground floor and the Mound's second and third floors (waverley-balmoral-w42.ts); by day the facade, tower and paint programs take the street fronts' red-brown, the facade the Mound's soot, the new glass's sky and the hold-offs on wave 34 and the contact shadows; after dark the paint's roofline spares the Mound gables' stone; same assertion; was 6c31964f) */ /* re-pinned (Waverley wave 43 balmoral, deliberately: balmoralToneW43 last in the Balmoral day programs (waverley-balmoral-w43.ts); day-gated, night programs unchanged; same assertion; was a948c5fe) */ /* re-pinned (Waverley wave 44 balmoral, F1/F6 deliberately: the hotel's day programs take balmoral-tone-44, the street fronts' reveals, storey shadow bands and redder stone and the south bay fronts' shade, waverley-balmoral-w44.ts (pass 4: the south fronts at 0.55, the red eased to x1.01; pass 5: the bed mouldings in the walls' tint, the fronts eased far off); same assertion; was 6a12d52a) */ /* re-pinned (Waverley wave 49 balmorsoot pass 2, F6/F1 deliberately: the Balmoral tower day program adds the day-only balmoral-tower-soot-49 chunk, the shaft under the clock stage graded as the sooted body; stage, crown and turrets keep their output; night bytes unchanged; same assertion; was 1dfc02b2) */ /* re-pinned (Waverley wave 50 balmorcourse, F6/F1 deliberately: the Balmoral tower day program: the shaft's drip bands and tongues under its ledges at mean 1 (balmoralShaftW50); same assertion; was 98681dd6) */ /* re-pinned (wave 55 crown, F2, the owner's ruling of 2026-12-29: the Balmoral's clock stage and its ledges 1.2 m lower; same assertion; was 6003d6f2) */ '6f26ee33ec9b96acfc3c7301b98d7fef3573c0191ba84e84af4b3bdf1dca96c6', /* re-pinned (Waverley wave 32 frontage, F6/F1 deliberately: the Balmoral day programs add the day-gated balmoralStone32 chunk; night bytes unchanged; same assertion; was 77ba3e19) */
      // re-pinned (Waverley wave 15, F6/F3/F4: the Balmoral facade's day program adds the street fronts' tint (balmoralStreetTint) and the frontage paint's day program adds the coursed stone and the hotel stone's tint (paint-stone), so these day fingerprints change; the night code is unchanged in kind)
      // wave 21 re-pin (frontage tone over Balmoral's): the frontage paint day program combines Balmoral's west-dressing tint with the day-only balmoralTone21 and the abutment's day lift; its night program keeps main's bytes (was 698171b7)
      // wave 22 re-pin (frontage, F1/F3/F6 deliberately): the frontage paint day program takes the day-only frontagePaint22 (graded slate, sooted attic, grey piers; waverley-frontage-tone.ts); its night program keeps main's bytes; same assertion (was d192e0fb)
      // re-pinned (Waverley wave 34 bridge, F4 deliberately: the frontage paint program takes bridgeWeatherW34, Waverley Bridge's weathered girder and jointed parapet; same assertion; was 1d6942c2)
      /* re-pinned (Waverley wave 16 material, F6/F2 deliberately: the frontage paint day program: the street fronts' rule greys the hotel stone toward its luma; same assertion; was 80875420) */ /* re-pinned again (Waverley wave 17 material on wave 17 form: both branches re-pinned this program; same assertion; was 154157cc) */ /* re-pinned (Waverley wave 18 weathering, F6 deliberately: the frontage paint day program: the honey street tint; same assertion; was 73040a2b) */ /* re-pinned again (Waverley wave 18 weathering, F6 deliberately: p3: the frontage paint day program takes the paint soot; same assertion; was a73960c6) */ /* re-pinned (Waverley wave 19 weathering, F6 deliberately: the frontage paint day program: banded, streaked soot above the cornice, by day only; same assertion; was 795a3a2d) */ /* re-pinned (Waverley wave 20 Balmoral, F6 deliberately: the frontage paint day program: the hotel stone on the west face lifted with its walls, by day only (the night paint program does not carry it); same assertion; was d19e0547) */ /* re-pinned (Waverley wave 21 Balmoral, F1 deliberately: the frontage paint day program: the west face's dressings, picked by their vertex colour, take a pale tint by day only (the night paint program does not carry it); same assertion; was 80cf7f24) */ /* wave 24 re-pin (frontage relief, F1/F6 deliberately: the Balmoral facade day program takes the day-only street-front cast shadows, balmoralFacade24, waverley-frontage-tone.ts / waverley-frontage.ts; its night program keeps main's bytes; same assertion; was afd7cdd7) */ /* re-pinned (Waverley wave 24 crown2 on wave 24 relief, F6 deliberately: the frontage paint day program after a night transition: balmoralTone21's day-only tower west-face lift (BALMORAL_W21_TONE.towerWest) combined with the relief's day code; night bytes unchanged; same assertion; was a7187b66) */ /* wave 25 re-pin (Balmoral lead, F1/F6 deliberately: the shared paint's day program takes frontagePaint25 (the lead a pale grey, the Mound faces' attic stone lifted), waverley-frontage-tone.ts; day only, its night program keeps its bytes; same assertion; was f75ac94e) */ /* wave 26 frontage re-pin (F1/F6 deliberately: the Balmoral day programs take balmoralWarm26 and frontagePaint26 and balmoralFacade25's heavier soot and deeper reveals, waverley-frontage-tone.ts; day only, the night bytes keep theirs; same assertion; was ed5236c0) */ /* re-pinned (Waverley wave 27 frontage, F6 deliberately: the frontage paint day program takes the day-only balmoralStone27 and frontageSlate27 (the far east-facing slate darker; waverley-frontage-tone.ts); day only, the night bytes keep theirs; same assertion; was 1b053e6a) */ /* re-pinned (Waverley wave 27 frontage pass 2, F6 deliberately: balmoralStone27's Mound lift 1.5, was 1.06 (the Mound walls toward R-wv2-b's median); day only; same assertion; was 3e32fdd8) */ /* re-pinned (Waverley wave 28 frontage, F6/F1 deliberately: the Balmoral day programs take the day-only balmoralStone28, gables, streaks, bays, soffits; night bytes unchanged; same assertion; was 5d8575c4; pass 4, the streaks off the even pitch, was 4120511e; pass 4b, the Mound volutes in the gables' tone, was c092c986; pass 4c, the volute tone on every face but the street fronts', was f2abdd05) *//* re-pinned (Waverley wave 29 frontage, F6/F1/F2 deliberately: the Balmoral facade and frontage paint day programs take the day-only balmoralStone29 (pass 6: its mid-tone hue and warm bands) (waverley-frontage-tone.ts); night programs unchanged; same assertion; was b7837eb3) */ /* re-pinned (Waverley wave 30 frontage, F1/F6 deliberately: the frontage paint day program takes the day-only balmoralStone30 (the cornice lip over its shaded frieze, long soot streaks, the Mound's upper storeys) (waverley-frontage-tone.ts); night programs unchanged; same assertion; was ece75967) */ /* re-pinned (Waverley wave 31 frontage, F6/F1 deliberately: a Balmoral day program adds BALMORAL_W31 (the street fronts red-brown with bays and soot, a modillion row, the Mound's upper band greyer, its lower highlights held, the tower shaft red-brown), day-gated so the night programs keep their bytes; same assertion; was 02140d19) */ /* re-pinned (Waverley wave 31 frontage pass 4, F6 deliberately: a Balmoral day program: BALMORAL_W31's red-brown over the whole roofscape, the Mound's upper band lighter; day-gated; same assertion; was de253385) */ /* re-pinned (Waverley wave 31 frontage pass 4b, F6 deliberately: a Balmoral day program: BALMORAL_W31's red-brown on the tower's own paint stonework, the clock stage; day-gated; same assertion; was 66c6591d) */ /* re-pinned (Waverley wave 33 frontage, F6 deliberately: BALMORAL_W32's street tint and block tone in the day program; same assertion; was c01cf34e) */ /* re-pinned (Waverley wave 34 balmoral, F1/F2/F6 deliberately: the Balmoral day programs add BALMORAL_W34 / BALMORAL_DIAL_34; same assertion; was 501e26c7) */ /* re-pinned (Waverley wave 35 attic, F1/F6 deliberately: the frontage paint day program adds balmoralStone35; same assertion; was c90571a2) */ /* re-pinned (Waverley wave 36 balmoral, F1/F6 deliberately: the frontage paint day program: balmoralStone36 (the Mound return, the North Bridge turret) and the lighter soffits and courses; night bytes unchanged; same assertion; was 3a451f2d) */ /* re-pinned (Waverley wave 36, F1+F3 deliberately: the frontage paint day program with the Balmoral stone block and the North Bridge parapet block together; same assertion; was b45e6a62) */ /* re-pinned (Waverley wave 37 balmoral, F1/F6 deliberately: balmoralStone37 in the Balmoral day programs (street fronts lifted, the Mound corner one ochre, shopfronts, the cap's seams) and the attic panes numbered in paintStone for the night; same assertion; was c428d3aa) */ /* re-pinned (Waverley wave 38 balmoral, F6/F1 deliberately: balmoralStone38 last in the Balmoral facade, paint and tower day programs (the street fronts the Mound's hue and saturation, the clock stage no paler than the body); the night programs take balmoralNight38 and the shop interiors; same assertion; was 6002262e) */ /* re-pinned (Waverley wave 39 balmoral, F6/F1 deliberately: balmoralStone39 last in the Balmoral facade, paint and tower day programs (the stone greyer storey by storey up to the gables, the south face sooted), the facade's reveal and glass window lists sized by storey; day-gated, night programs unchanged; same assertion; was 9a0794e8) */ /* re-pinned (Waverley wave 39 wbridge on wave 39 Balmoral, F4 deliberately: the frontage paint day program now carries both balmoralStone39 and the wbridge abutment, span-joint and band-stone blocks; same assertion; was a75bd566) */ /* re-pinned (Waverley wave 40 northbridge p1 fix: the ledge-top shade over each post's rings too, so the panel's top highlight stops at the frames; same assertion; was 1eb960f3) */ /* re-pinned (Waverley wave 40 northbridge on wave 39, F3/F6 deliberately: the frontage paint day program carries North Bridge's pier, rib and parapet blocks (waverley-bridges-w39.ts): posts whole at range and found on the front plane, the rib rows a pixel deep; day-gated, night programs unchanged; same assertion; was facfe872) */ /* re-pinned (Waverley wave 40 stack: wbridge + northbridge combined, deliberately: the frontage paint day program carries flangeW40 and the North Bridge w39 blocks together; same assertion; was 133ec88e) */ /* re-pinned (Waverley wave 41 nbpiers, F3 deliberately: the frontage paint day program carries North Bridge's w41 pier, rib and soffit blocks (waverley-nbpiers-w41.ts; pass 2, was 3b3777dd; pass 3, the webs graded up their depth, was 3d1e8a23; pass 4, the pier cores stoned, the shafts darker and streaked, the barrel darker to its crown, was 82845833); day-gated, night programs unchanged; same assertion; was fc3022ed) */ /* re-pinned (Waverley wave 42 balmoral, deliberately: the Balmoral facade's day and night programs redraw the street ground floor and the Mound's second and third floors (waverley-balmoral-w42.ts); by day the facade, tower and paint programs take the street fronts' red-brown, the facade the Mound's soot, the new glass's sky and the hold-offs on wave 34 and the contact shadows; after dark the paint's roofline spares the Mound gables' stone; same assertion; was 9bd57e00) */ /* re-pinned (Waverley wave 42 balmoral pass 5, deliberately: the facade's upper-row redraw only near the Mound face, its archivolt reveal and relief hood and balustrade, by day the ground floor's frames lifted, only blue glass taking the sky and the Mound's west faces warmed (waverley-balmoral-w42.ts); same assertion; was a0da746d) */ /* re-pinned (Waverley wave 42 stack: balmoral and nbridge combined, deliberately; same assertion; was be70217f) */ /* re-pinned (Waverley wave 43 balmoral, deliberately: balmoralToneW43 last in the Balmoral facade, paint and tower day programs (the Mound face honey-buff, the street fronts redder, the ground-floor hoods in the wall's hue, the window heads' shadow), waverley-balmoral-w43.ts; day-gated, night programs unchanged; same assertion; was 8b0e6352) */ /* re-pinned (Waverley wave 43 balmoral pass 3, deliberately: balmoralToneW43's Mound lift to ~140/125/104 (facade and paint day programs) and the storey heads' hard shadow bands (facade); day-gated; same assertion; was 385dce01) */ /* re-pinned (Waverley wave 43 stack: balmoral + nbridge combined, deliberately; same assertion; was fbd6e0f6) */ /* re-pinned (Waverley wave 44 balmoral, F1/F6 deliberately: the hotel's day programs take balmoral-tone-44, the street fronts' reveals, storey shadow bands and redder stone and the south bay fronts' shade, waverley-balmoral-w44.ts (pass 4: the south fronts at 0.55, the red eased to x1.01; pass 5: the bed mouldings in the walls' tint, the fronts eased far off); same assertion; was 5bc653c5) */ /* re-pinned (Waverley wave 48 pierface, F3 deliberately: the frontage structure's day paint adds the day-only north-pierface-w48 chunk, the North Bridge pier faces' channelled, sooted rustication; night bytes unchanged; same assertion; was 2139aba9) */ /* re-pinned (Waverley wave 49 balmorsoot, F6/F1 deliberately: the frontage paint day program adds the day-only balmoral-paint-soot-49 chunk, the street fronts' roofscape and relief stone darker and greyer-brown; night bytes unchanged; same assertion; was 5483a92a) */ /* re-pinned (Waverley wave 52 balmortone, F6/F1 deliberately: the Balmoral facade and frontage paint day programs take balmorToneW52 (the sunlit Mound faces weathered in broad warm patches, lower and greyer; the street fronts above the shops grey-brown; waverley-balmortone-w52.ts); day-gated, night bytes unchanged; same assertion; was 15575285) */ /* re-pinned (Waverley wave 52 balmortone pass 3, F6/F1 deliberately: balmorToneW52 now tones the facade per pier and bay column and storey with soot runs, the paint per planar face and band, and the street fronts a neutral grey-brown; day-gated, night bytes unchanged; same assertion; was a77941a8) */ /* re-pinned (Waverley wave 52 balmortone pass 4, F6/F1 deliberately: balmorToneW52 keeps the Mound stone honey (no greying, chroma x1.12, warm darkening), softens and breaks the columns per stone block, and eases the soot toward a cap; day-gated, night bytes unchanged; same assertion; was 7febd49f) */ /* re-pinned (Waverley wave 52 balmortone pass 5, F6/F1 deliberately: balmorToneW52's honey eased (chroma x1.0, warm 1/1.03/1.2) and the darkest paint faces darkened without the warm term; day-gated, night bytes unchanged; same assertion; was d1c77f97) */ /* re-pinned (Waverley wave 53 eastfront, F6/F1 deliberately: eastFrontW53 after balmorToneW52 in the Balmoral day facade and paint programs: whole-bay weathering patches, the street fronts a browner soot, their projections paler (pass 5: the tile's dressings kept pale through the patches, the Mound patches deeper); day-gated, night bytes unchanged; same assertion; was 1cc87184) */ /* re-pinned (Waverley wave 55 rockpier, F3 deliberately, the owner's ruling of 2026-12-29 on North Bridge's pier tops: the frontage paint day program carries the piers' raised cap heights; same assertion; was efcce5b3) */ /* re-pinned (Waverley wave 55 stack: rockpier and crown combined, deliberately; same assertion; was 5fd657f7) */ 'e6ab035798ab6d5eac280b402c49c5fc48ab65fcfcc7ed899eb03e27e300379a', // re-pinned wave 13 (F1, the canted Balmoral street bays widen the hotel facade's box the frontage paint's program carries as literals, x max 95.900 -> 96.032 and z min -143.500 -> -143.850; no shader logic changes; was 748de095); earlier: re-pinned wave 5 (F4, scorer w5-bridges p1): the frontage paint's day program adds the warm-key-only bridgeSun term (waverley-frontage.ts) /* re-pinned (Waverley wave 32 frontage, F6/F1 deliberately: the Balmoral day programs add the day-gated balmoralStone32 chunk; night bytes unchanged; same assertion; was fdb5a6f1) */ /* re-pinned (Waverley wave 41 stack: nbpiers and hotel combined, deliberately; same assertion; was 8394c7c7) */ /* re-pinned (Waverley wave 41 stack: nbpiers and hotel combined, deliberately, after the hotel cheek fix; same assertion; was 3d9543a7) */
      '44bdef302b3378e39d95d5ac5f4a1d4a20b82795f2d0337c7c05e770255a3ea9',
      '996f504cb2d9e36754209f01a07f43891ba8a23888d566e0bd00cc5ce368aa65',
      'd11b29ab8dd58ec0e307156043b198a425cc281a4c30100c3dc5649f9a9ddf99',
    ]);
    for (const [i,object] of registered.entries()) {
      assert.equal(object.material,[central.table.timber,central.table.curtain,cityDay][i]);
      assert.equal(buildingNightMaterialsOf(object)?.night,[timber,crick,cityNight][i]);
      object.geometry.dispose();
    }
    for (const state of ['clear','rain','fog','snow'] as const) {
      assert.equal(digest(JSON.stringify(remoteWeatherSnapshot('pt',state,true))),weatherReceipts[`pt/${state}`]);
    }
    assert.equal(tower.material,materials[0]);
    assert.equal(trim.material,materials[1]);
    assert.deepEqual(officeMap(timber,[.32,.16])(1,.53,18,undefined,.003),[0,0,0]);
    // Re-pinned (Arthur 2026-11-28 23:12/23:15 ruling: graded floodlight replaces the violet wash): the night-only stage term is now towerStageFlood.
    assert.ok(nightWv.includes('towerStageFlood') && !shader(tower.material).fragmentShader.includes('towerStageFlood'));
  } finally { glow.setLevel(1); }
});
