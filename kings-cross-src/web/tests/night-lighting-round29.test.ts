import {loweredW55} from './balmoral-w55-heights.ts';// wave 55 (owner ruling 2026-12-29): the stage 1.2 m lower, the same stone sampled
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import test, { after } from 'node:test';
import * as THREE from 'three';
import { facadeTint } from '../../core/city.ts';
import cameras from '../../tools/tests/frozen-waverley-cameras.json' with { type: 'json' };
import { createMaterials } from '../src/kxcentral.ts';
import { cityMaterial, cityOfficeAtNight, FACADE_GLASS } from '../src/materials.ts';
import { lightWaverleyNight } from '../src/station-weather.ts';
import { buildWaverleyScene } from '../src/waverley-scene.ts';
import { createWaverleyGlow } from '../src/waverley-night.ts';
import { acesFilmic, toSrgb, type V3 } from './aces.ts';
import { Glsl, Sampler } from './glsl.ts';
import weatherReceipts from './fixtures/remote-weather-322a72a3.json' with { type: 'json' };
import { remoteWeatherSnapshot } from './weather-isolation-snapshot.ts';

const luma = ([r, g, b]: readonly number[]) => .2126*r! + .7152*g! + .0722*b!;
const hue = ([r, g, b]: readonly number[]) => 240 + 60*(r!-g!)/(b!-Math.min(r!,g!));
// Wave 4: the hue of a red-dominant (warm) colour, for the re-pinned Balmoral floodlight.
const warmHue = ([r, g, b]: readonly number[]) => 60*(g!-b!)/(r!-b!);
const display = (rgb: number[]) => toSrgb(acesFilmic(rgb as unknown as V3, 2.3)).map(c => +(255*c).toFixed(1));
const digest = (s: string) => createHash('sha256').update(s).digest('hex');
const glsl = new Glsl('');
const central = createMaterials();
const cityDay = cityMaterial('glass') as THREE.MeshPhongMaterial;
const cityNight = cityOfficeAtNight(cityDay);
const wv = buildWaverleyScene({ lighting: false });
const undo = lightWaverleyNight(wv.group, .60);
const glow = createWaverleyGlow(wv.group);
const base = wv.group.getObjectByName('waverley-frontage')!.userData.frontage.P as number;
const tower = 'waverley-balmoral-tower', structure = 'waverley-frontage-structure', roof = 'waverley-mapped-roofs';
glow.setLevel(1);
wv.group.updateMatrixWorld(true);
after(() => { central.owned.forEach(m => m.dispose()); cityNight.dispose(); glow.dispose(); undo(); wv.dispose(); });

function mesh(name: string) {
  const result = wv.group.getObjectByName(name);
  assert.ok(result instanceof THREE.Mesh && !Array.isArray(result.material), name);
  return result as THREE.Mesh<THREE.BufferGeometry, THREE.Material>;
}
function shader(material: THREE.Material) {
  const lib = material instanceof THREE.MeshPhongMaterial ? THREE.ShaderLib.phong : THREE.ShaderLib.lambert;
  const source = { vertexShader: lib.vertexShader, fragmentShader: lib.fragmentShader, uniforms: {} as Record<string, THREE.IUniform> };
  material.onBeforeCompile(source as never, undefined as never);
  return source;
}
function block(source: string, tag: string) {
  return source.split(`// ${tag}-begin`)[1]!.split(`// ${tag}-end`)[0]!.replace(/^.*\n/, '').replace(/^\s*#.*$/gm, '');
}
function officeLuma(material: THREE.Material, floors: number[], bays: number[], seed: number, rect: readonly number[]) {
  const { fragmentShader: source } = shader(material);
  const start = source.indexOf('float winHash(');
  const end = source.indexOf('#include', source.indexOf('vec3 winOffice(', start));
  const gk = source.indexOf('float gk =', start);
  const code = new Glsl(source.slice(start, gk < 0 ? end : Math.min(end, gk)).replace(/^\s*#.*$/gm, ''));
  return floors.map(floor => bays.map(bay =>
    luma(code.call('winOffice', [[bay+.5, floor+.56], [.32,.16], seed, 1, [...rect], .44, .9, 420],
      { vars: {uOfficeFog:0} }) as number[])));
}
const numbers = (start: number, count: number) => Array.from({length:count}, (_, i) => start+i);
const mean = (values: number[]) => values.reduce((a,b) => a+b,0)/values.length;
const timberGlass = [.14,.86,1/4.2,.98];
const curtainGlass = [.03125,.96875,.2375,.975];
const litShare = (row: number[]) => mean(row.map(v => Number(v > .30)));
const pattern = (row: number[]) => row.map(v => v > .30 ? '#' : '.').join('');
const darkRun = (row: number[]) => Math.max(...pattern([...row,...row]).split('#').map(s => s.length));

test('Platform 37 staggers coherent occupancy and double dark floors along the terraces', () => {
  const material = central.officesAtNight.get('timber')!;
  const groups = [7,7,7,9,9,9,11,11].map((height,group) =>
    officeLuma(material,numbers(0,height),numbers(128*group,24),6.99,timberGlass));
  const schedules = groups.map(floors => floors.map(row => litShare(row) >= .75 ? '#' : '.').join(''));
  const occupied = mean(groups.flat().map(row => Number(litShare(row) >= .75)));
  console.log('Platform 37 schedules from the ground up', schedules, 'occupied share', occupied,
    'lit pane share', mean(groups.flat().map(litShare)));
  assert.ok(new Set(schedules).size >= 7);
  assert.ok(schedules.every(row => row.includes('..') && row.includes('##')));
  assert.ok(occupied >= .50 && occupied <= .60);
  assert.ok(groups.flat().every(row => litShare(row) === 0 || litShare(row) >= .75));

  const source = shader(material).fragmentShader;
  const declarations = source.split('#include <common>')[1]!.split('#include')[0]!;
  const body = source.split('#include <map_fragment>')[1]!.split('#include')[0]!.replace(/^\s*#.*$/gm,'');
  const evaluate = new Glsl(declarations).snippet(body);
  const room = (distance: number, floor: number) => {
    const vars = {
      uWinNight:1, uOfficeFog:0, vMapUv:[1,floor+.56], vViewPosition:[0,0,420],
      vPlatform37Position:[-45.7+.148665*distance,-163.3-.988888*distance],
      totalEmissiveRadiance:[0,0,0],
    };
    evaluate({vars,fns:{fwidth:()=>[.32,.16]}});
    return luma(vars.totalEmissiveRadiance);
  };
  assert.ok(room(20,0) > .12 && room(120,0) === 0);
  assert.ok(room(20,3) === 0 && room(120,3) > .12);
});

test('Crick gains a coherent visible floor while retaining staggered full-width dark suites', () => {
  const rows = officeLuma(central.officesAtNight.get('curtain')!,numbers(0,11),numbers(0,72),2.98,curtainGlass);
  const shares = rows.map(litShare), gaps = rows.map(darkRun);
  console.log('Crick pane share and vacant suite length', shares,gaps,'lower facade lit pane share',mean(shares.slice(0,8)));
  assert.deepEqual(shares.slice(0,8).map(v => v >= .70), [false,true,true,false,true,true,true,false]);
  assert.ok([1,2,4,5,6].every(i => gaps[i]! >= 14 && gaps[i]! <= 19));
  assert.ok(new Set([1,2,4,5,6].map(i=>pattern(rows[i]!))).size === 5);
  assert.ok(shares.filter(v=>v>=.65).length === 6);
});

test('upper curtain walls recover lit coverage on distinct whole-floor schedules', () => {
  const blocks = [[265720685,5,6], [375735261,2,6], [260722156,1,5], [137827419,1,5]] as const;
  const rows = blocks.map(([id,first,count]) => {
    const seed = facadeTint(id).reduce((v,c,i) => v + c*[37.1,91.7,53.3][i]!,0);
    return officeLuma(cityNight,numbers(first,count),numbers(0,22),seed,FACADE_GLASS.glass);
  });
  const shares = rows.map(floors=>floors.map(litShare));
  const schedules = shares.map(floors=>floors.map(v=>v>=.75?'#':'.').join(''));
  const whole = shares.flat().filter(v=>v>=.75).length;
  const brightestFloorMeans = rows.flat().map(mean).filter(v=>v>.30);
  console.log('Curtain-wall schedules, pane shares and occupied-floor mean luma', schedules,shares,mean(brightestFloorMeans));
  assert.equal(whole,14);
  assert.ok(new Set(schedules).size === 4 && shares.flat().every(v=>v===0 || v>=.75));
  assert.ok(mean(brightestFloorMeans) >= .85);
});

// Re-pinned (Arthur 2026-11-28 23:12/23:15 ruling: graded floodlight replaces the violet wash): the same lifted cornice and hue matches, warm; the field and course samples follow the stage top,
// lowered 1.6 m to 47.6 m (47.7 -> 46.1, 48.82 -> 47.22), and the lower-stage sample sits above the gallery's shadow.
test('Balmoral stage has a lifted warm cornice and stops above the corbel', () => {
  const stone = shader(mesh(tower).material).fragmentShader;
  const paint = shader(mesh(structure).material).fragmentShader;
  const grade = block(stone,'balmoral-tower-wash') + block(stone,'balmoral-tower-grade')
    + block(stone,'balmoral-tower-diffuse').replaceAll('reflectedLight.directDiffuse','direct').replaceAll('reflectedLight.indirectDiffuse','indirect');
  const stageAt = (height: number) => {
    const albedo = [.42,.34,.24];
    const vars = {
      vStationLampWorld:[49.85,base+loweredW55(height),-130.78], vStationLampNormal:[-.27,0,-.96], vBalmoralTowerU:.25,
      diffuseColor:[...albedo,1], uStationLampLevel:1, totalEmissiveRadiance:[0,0,0],
      towerBuiltFlood:albedo.map((c,i) => c*[1,.82,.5][i]!*.02),
      direct:albedo.map(c=>c*.10), indirect:albedo.map(c=>c*.12),
    };
    glsl.run(grade,{vars});
    return display(vars.totalEmissiveRadiance.map((c,i) => c+vars.towerBuiltFlood[i]!+vars.direct[i]!+vars.indirect[i]!));
  };
  const paintAt = (height: number) => {
    const source = paint.slice(paint.indexOf('// station-light-begin'),paint.indexOf('// north-bridge-wash-begin'))
      .replace(/^\s*#.*$/gm,'');
    const vars = {
      vStationLampWorld:[49.85,base+loweredW55(height),-130.78], vStationLampNormal:[-.27,0,-.96],
      diffuseColor:[.42,.34,.24,1], uStationLampLevel:1, totalEmissiveRadiance:[0,0,0],
      // wave 16 material: the trim reads the paint's paintStone varying near the tower (stacks marked in y); the tower's paint is unmarked
      vPaintStone:[0,2],/* wave 55: marked as the tower's own, as built */
    };
    glsl.run(source,{vars});
    return display(vars.totalEmissiveRadiance);
  };
  const vars = {vStationLampWorld:[58.55,base+loweredW55(50.53),-133.86],diffuseColor:[.1,.1,.1,1],uStationLampLevel:1,totalEmissiveRadiance:[.025,.020,.016]};
  glsl.run(block(paint,'balmoral-crown'),{vars});
  const crown = display(vars.totalEmissiveRadiance);
  const field = stageAt(46.1), course = stageAt(47.22), corbel = paintAt(40.99), paintCourse = paintAt(47.22);
  console.log('Balmoral display RGB', {crown,field,course,corbel,paintCourse,lowerStage:stageAt(42.2)});
  assert.ok(luma(course)-luma(field) >= 10);
  assert.ok(Math.abs(warmHue(field)-warmHue(course)) <= 4 && Math.abs(warmHue(course)-warmHue(crown)) <= 8);
  assert.ok(corbel[0]! >= corbel[2]!+35, 'corbel top remains warm');
  assert.ok(Math.abs(warmHue(paintCourse)-warmHue(crown)) <= 8);
  assert.ok(warmHue(stageAt(42.2)) >= 30 && warmHue(stageAt(42.2)) <= 42);
  const dial = shader(mesh('waverley-balmoral-clock-dials').material).fragmentShader;
  assert.ok(!dial.includes('towerStageFlood'));

});

// Re-pinned wave 12 roof p2 (deliberately; w12 roof p1 score, HOLD: these five pane cores were the yellow diagonal streaks at x 1040-1140, y 470-525 in wv-roof-from-north-bridge night, and the full-strength glow round them the white lobe at x 900-1000; the owner's scorer asks for an even band, waverley-night.ts WAVERLEY_ROOF_NIGHT_GAIN): was 'five glints with a warm step >= 12 at each cassette edge'; now no warm step at their edges.
test('five North Bridge pane sites carry no warm glint at their cassette edges, with bounded brightness', () => {
  const glazing = mesh(roof);
  const { fragmentShader, uniforms } = shader(glazing.material);
  const code = glsl.snippet(block(fragmentShader,'station-light') + block(fragmentShader,'waverley-roof-transmission'));
  const spec = cameras['wv-roof-from-north-bridge'];
  const camera = new THREE.PerspectiveCamera(spec.fov,1.6,.1,20000);
  camera.position.fromArray(spec.pos); camera.lookAt(new THREE.Vector3().fromArray(spec.target)); camera.updateMatrixWorld();
  const ray = new THREE.Raycaster();
  const rect = uniforms.uWaverleyRoofRect!.value as THREE.Vector4;
  const light = (uniforms.uWaverleyRoofLight!.value as THREE.DataTexture).image;
  const sample = (x:number, y:number, fog=0, wet=0, snow=0, albedo=.20) => {
    ray.setFromCamera(new THREE.Vector2((x+.5)/640-1,1-(y+.5)/400),camera);
    const hit = ray.intersectObject(glazing,false)[0];
    assert.ok(hit?.normal && Math.abs(hit.normal.x)>.10);
    const vars = {
      vStationLampWorld:hit.point.toArray(), vStationLampNormal:hit.normal.toArray(), cameraPosition:camera.position.toArray(),
      diffuseColor:[.062,.062,.062,1], sampledDiffuseColor:[albedo,albedo,albedo,1], uStationLampLevel:1,
      uStationLampSnow:snow,uStationLampFog:fog,uWaverleyRoofWet:wet,uWaverleyRoofRect:rect.toArray(),
      uWaverleyRoofLight:new Sampler(null),totalEmissiveRadiance:[0,0,0],
    };
    code({vars,fns:{texture2D:(_map,uv)=>{
      const [u,v] = uv as [number,number];
      const px=u*light.width-.5, py=v*light.height-.5;
      const i=Math.floor(px), j=Math.floor(py), clamp=THREE.MathUtils.clamp, lerp=THREE.MathUtils.lerp;
      const at=(xx:number,yy:number)=>(light.data as Uint8Array)[clamp(yy,0,light.height-1)*light.width+clamp(xx,0,light.width-1)]!/255;
      return [lerp(lerp(at(i,j),at(i+1,j),px-i),lerp(at(i,j+1),at(i+1,j+1),px-i),py-j),0,0,1];
    }}});
    return display(vars.totalEmissiveRadiance);
  };
  const sites = [
    [1081.1,480.4,1084,480.4,1086.5,480.3,1075,480.6],
    [1042.9,481.5,1045.8,481.4,1048.4,481.4,1036.6,481.7],
    [1065.2,499.2,1068.2,499.1,1070.9,499,1058.6,499.4],
    [1104.8,497.9,1107.8,497.8,1110.4,497.7,1098.4,498.1],
    [1058,519.7,1061.1,519.5,1064,519.4,1051.1,519.9],
  ] as const;
  const warmth = (rgb: number[]) => rgb[0]! - rgb[2]!;
  const readings = sites.map(([x,y,ix,iy,rx,ry,lx,ly]) => {
    const core = sample(x,y), inside = sample(ix,iy), outside = sample(rx,ry), otherSide = sample(lx,ly);
    return {core,inside,outside,otherSide,edge:warmth(inside)-warmth(outside),
      oppositeEdge:warmth(core)-warmth(otherSide)};
  });
  console.log('North Bridge glint colour steps', readings);
  assert.equal(readings.filter(r => Math.abs(r.edge) <= 3 && Math.abs(r.oppositeEdge) <= 3 && Math.max(...r.core) < 240).length,5);
  for (const [x,y] of sites) {
    assert.deepEqual(sample(x,y,1),sample(x,y,0,1));
    assert.deepEqual(sample(x,y,0,0,1),[0,0,0]);
    assert.ok(luma(sample(x,y,0,0,0,.57)) < luma(sample(x,y))*.20);
  }

});

test('round 29 runs in night variants and keeps published day shader and Perth control bytes', () => {
  const materials = [tower,structure,roof].map(name=>mesh(name).material);
  const joinedDay = [...materials, central.table.curtain, central.table.timber, cityDay];
  const day = () => joinedDay.map(material => {
    const result = shader(material);
    return digest(result.vertexShader+result.fragmentShader+JSON.stringify(material.defines??{}));
  });
  const active = shader(materials[2]!).fragmentShader;
  glow.setLevel(0);
  try {
    assert.deepEqual(day(),[
      // re-pinned (Waverley wave 15 pass 2, the p1 LAND score: the Balmoral tower's day program takes the street fronts' tint, balmoralStreetTint)
      // wave 21 re-pin (frontage tone): the Balmoral facade/tower day programs take the day-only balmoralTone21 (waverley-frontage-tone.ts); their night programs keep main's bytes (was ea37140a)
      /* re-pinned (Waverley wave 16 material, F6/F2 deliberately: the Balmoral tower day program: the street fronts' rule greys the stone toward its luma before the tint; same assertion; was 56cb814c) */ /* re-pinned (Waverley wave 18 weathering, F6 deliberately: the Balmoral tower day program: the honey street tint; same assertion; was a34b920c) */ /* re-pinned again (Waverley wave 18 weathering, F6 deliberately: p3: the tower day program takes the paint soot; same assertion; was 72550a56) */ /* re-pinned (Waverley wave 19 weathering, F6 deliberately: the Balmoral tower day program: banded, streaked soot under its ledges, by day only; same assertion; was 7fe17fa5) */ /* re-pinned (Waverley wave 24 crown2 on wave 24 relief, F6 deliberately: the Balmoral tower day program after a night transition: balmoralTone21's day-only tower west-face lift (BALMORAL_W21_TONE.towerWest) combined with the relief's day code; night bytes unchanged; same assertion; was 1eed889d) */ /* wave 26 frontage re-pin (F1/F6 deliberately: the Balmoral day programs take balmoralWarm26 and frontagePaint26 and balmoralFacade25's heavier soot and deeper reveals, waverley-frontage-tone.ts; day only, the night bytes keep theirs; same assertion; was 115d6aa8) */ /* re-pinned (Waverley wave 27 frontage, F6 deliberately: the Balmoral tower day program takes the day-only balmoralStone27 (as the body's stone; waverley-frontage-tone.ts); day only, the night bytes keep theirs; same assertion; was 4041783d) */ /* re-pinned (Waverley wave 27 frontage pass 2, F6 deliberately: balmoralStone27's Mound lift 1.5, was 1.06 (the Mound walls toward R-wv2-b's median); day only; same assertion; was 584d700d) */ /* re-pinned (Waverley wave 31 frontage, F6/F1 deliberately: a Balmoral day program adds BALMORAL_W31 (the street fronts red-brown with bays and soot, a modillion row, the Mound's upper band greyer, its lower highlights held, the tower shaft red-brown), day-gated so the night programs keep their bytes; same assertion; was 0ccf3b28) */ /* re-pinned (Waverley wave 33 frontage, F6 deliberately: BALMORAL_W32's street tint and block tone in the day program; same assertion; was 5b37cef1) */ /* re-pinned (Waverley wave 34 balmoral, F1/F2/F6 deliberately: the Balmoral day programs add BALMORAL_W34 / BALMORAL_DIAL_34; same assertion; was bf188881) */ /* re-pinned (Waverley wave 37 balmoral, F1/F6 deliberately: balmoralStone37 in the Balmoral day programs (street fronts lifted, the Mound corner one ochre, shopfronts, the cap's seams) and the attic panes numbered in paintStone for the night; same assertion; was bd4df59b) */ /* re-pinned (Waverley wave 38 balmoral, F6/F1 deliberately: balmoralStone38 last in the Balmoral facade, paint and tower day programs (the street fronts the Mound's hue and saturation, the clock stage no paler than the body); the night programs take balmoralNight38 and the shop interiors; same assertion; was 85a314f0) */ /* re-pinned (Waverley wave 39 balmoral, F6/F1 deliberately: balmoralStone39 last in the Balmoral facade, paint and tower day programs (the stone greyer storey by storey up to the gables, the south face sooted), the facade's reveal and glass window lists sized by storey; day-gated, night programs unchanged; same assertion; was 27881373) */ /* re-pinned (Waverley wave 42 balmoral, deliberately: the Balmoral facade's day and night programs redraw the street ground floor and the Mound's second and third floors (waverley-balmoral-w42.ts); by day the facade, tower and paint programs take the street fronts' red-brown, the facade the Mound's soot, the new glass's sky and the hold-offs on wave 34 and the contact shadows; after dark the paint's roofline spares the Mound gables' stone; same assertion; was 6c31964f) */ /* re-pinned (Waverley wave 43 balmoral, deliberately: balmoralToneW43 last in the Balmoral day programs (waverley-balmoral-w43.ts); day-gated, night programs unchanged; same assertion; was a948c5fe) */ /* re-pinned (Waverley wave 44 balmoral, F1/F6 deliberately: the hotel's day programs take balmoral-tone-44, the street fronts' reveals, storey shadow bands and redder stone and the south bay fronts' shade, waverley-balmoral-w44.ts (pass 4: the south fronts at 0.55, the red eased to x1.01; pass 5: the bed mouldings in the walls' tint, the fronts eased far off); same assertion; was 6a12d52a) */ /* re-pinned (Waverley wave 49 balmorsoot pass 2, F6/F1 deliberately: the Balmoral tower day program adds the day-only balmoral-tower-soot-49 chunk, the shaft under the clock stage graded as the sooted body; stage, crown and turrets keep their output; night bytes unchanged; same assertion; was 1dfc02b2) */ /* re-pinned (Waverley wave 50 balmorcourse, F6/F1 deliberately: the Balmoral tower day program: the shaft's drip bands and tongues under its ledges at mean 1 (balmoralShaftW50); same assertion; was 98681dd6) */ /* re-pinned (wave 55 crown, F2, the owner's ruling of 2026-12-29: the Balmoral's clock stage and its ledges 1.2 m lower; same assertion; was 6003d6f2) */ '6f26ee33ec9b96acfc3c7301b98d7fef3573c0191ba84e84af4b3bdf1dca96c6', /* re-pinned (Waverley wave 32 frontage, F6/F1 deliberately: the Balmoral day programs add the day-gated balmoralStone32 chunk; night bytes unchanged; same assertion; was 77ba3e19) */
      // re-pinned (Waverley wave 15, F6/F3/F4: the Balmoral facade's day program adds the street fronts' tint (balmoralStreetTint) and the frontage paint's day program adds the coursed stone and the hotel stone's tint (paint-stone), so these day fingerprints change; the night code is unchanged in kind)
      // wave 21 re-pin (frontage tone over Balmoral's): the frontage paint day program combines Balmoral's west-dressing tint with the day-only balmoralTone21 and the abutment's day lift; its night program keeps main's bytes (was 698171b7)
      // wave 22 re-pin (frontage, F1/F3/F6 deliberately): the frontage paint day program takes the day-only frontagePaint22 (graded slate, sooted attic, grey piers; waverley-frontage-tone.ts); its night program keeps main's bytes; same assertion (was d192e0fb)
      // re-pinned (Waverley wave 34 bridge, F4 deliberately: the frontage paint program takes bridgeWeatherW34, Waverley Bridge's weathered girder and jointed parapet; same assertion; was 1d6942c2)
      /* re-pinned (Waverley wave 16 material, F6/F2 deliberately: the frontage paint day program: the street fronts' rule greys the hotel stone toward its luma; same assertion; was 80875420) */ /* re-pinned again (Waverley wave 17 material on wave 17 form: both branches re-pinned this program; same assertion; was 154157cc) */ /* re-pinned (Waverley wave 18 weathering, F6 deliberately: the frontage paint day program: the honey street tint; same assertion; was 73040a2b) */ /* re-pinned again (Waverley wave 18 weathering, F6 deliberately: p3: the frontage paint day program takes the paint soot; same assertion; was a73960c6) */ /* re-pinned (Waverley wave 19 weathering, F6 deliberately: the frontage paint day program: banded, streaked soot above the cornice, by day only; same assertion; was 795a3a2d) */ /* re-pinned (Waverley wave 20 Balmoral, F6 deliberately: the frontage paint day program: the hotel stone on the west face lifted with its walls, by day only (the night paint program does not carry it); same assertion; was d19e0547) */ /* re-pinned (Waverley wave 21 Balmoral, F1 deliberately: the frontage paint day program: the west face's dressings, picked by their vertex colour, take a pale tint by day only (the night paint program does not carry it); same assertion; was 80cf7f24) */ /* wave 24 re-pin (frontage relief, F1/F6 deliberately: the Balmoral facade day program takes the day-only street-front cast shadows, balmoralFacade24, waverley-frontage-tone.ts / waverley-frontage.ts; its night program keeps main's bytes; same assertion; was afd7cdd7) */ /* re-pinned (Waverley wave 24 crown2 on wave 24 relief, F6 deliberately: the frontage paint day program after a night transition: balmoralTone21's day-only tower west-face lift (BALMORAL_W21_TONE.towerWest) combined with the relief's day code; night bytes unchanged; same assertion; was a7187b66) */ /* wave 25 re-pin (Balmoral lead, F1/F6 deliberately: the shared paint's day program takes frontagePaint25 (the lead a pale grey, the Mound faces' attic stone lifted), waverley-frontage-tone.ts; day only, its night program keeps its bytes; same assertion; was f75ac94e) */ /* wave 26 frontage re-pin (F1/F6 deliberately: the Balmoral day programs take balmoralWarm26 and frontagePaint26 and balmoralFacade25's heavier soot and deeper reveals, waverley-frontage-tone.ts; day only, the night bytes keep theirs; same assertion; was ed5236c0) */ /* re-pinned (Waverley wave 27 frontage, F6 deliberately: the frontage paint day program takes the day-only balmoralStone27 and frontageSlate27 (the far east-facing slate darker; waverley-frontage-tone.ts); day only, the night bytes keep theirs; same assertion; was 1b053e6a) */ /* re-pinned (Waverley wave 27 frontage pass 2, F6 deliberately: balmoralStone27's Mound lift 1.5, was 1.06 (the Mound walls toward R-wv2-b's median); day only; same assertion; was 3e32fdd8) */ /* re-pinned (Waverley wave 28 frontage, F6/F1 deliberately: the Balmoral day programs take the day-only balmoralStone28, gables, streaks, bays, soffits; night bytes unchanged; same assertion; was 5d8575c4; pass 4, the streaks off the even pitch, was 4120511e; pass 4b, the Mound volutes in the gables' tone, was c092c986; pass 4c, the volute tone on every face but the street fronts', was f2abdd05) *//* re-pinned (Waverley wave 29 frontage, F6/F1/F2 deliberately: the Balmoral facade and frontage paint day programs take the day-only balmoralStone29 (pass 6: its mid-tone hue and warm bands) (waverley-frontage-tone.ts); night programs unchanged; same assertion; was b7837eb3) */ /* re-pinned (Waverley wave 30 frontage, F1/F6 deliberately: the frontage paint day program takes the day-only balmoralStone30 (the cornice lip over its shaded frieze, long soot streaks, the Mound's upper storeys) (waverley-frontage-tone.ts); night programs unchanged; same assertion; was ece75967) */ /* re-pinned (Waverley wave 31 frontage, F6/F1 deliberately: a Balmoral day program adds BALMORAL_W31 (the street fronts red-brown with bays and soot, a modillion row, the Mound's upper band greyer, its lower highlights held, the tower shaft red-brown), day-gated so the night programs keep their bytes; same assertion; was 02140d19) */ /* re-pinned (Waverley wave 31 frontage pass 4, F6 deliberately: a Balmoral day program: BALMORAL_W31's red-brown over the whole roofscape, the Mound's upper band lighter; day-gated; same assertion; was de253385) */ /* re-pinned (Waverley wave 31 frontage pass 4b, F6 deliberately: a Balmoral day program: BALMORAL_W31's red-brown on the tower's own paint stonework, the clock stage; day-gated; same assertion; was 66c6591d) */ /* re-pinned (Waverley wave 33 frontage, F6 deliberately: BALMORAL_W32's street tint and block tone in the day program; same assertion; was c01cf34e) */ /* re-pinned (Waverley wave 34 balmoral, F1/F2/F6 deliberately: the Balmoral day programs add BALMORAL_W34 / BALMORAL_DIAL_34; same assertion; was 501e26c7) */ /* re-pinned (Waverley wave 35 attic, F1/F6 deliberately: the frontage paint day program adds balmoralStone35; same assertion; was c90571a2) */ /* re-pinned (Waverley wave 36 balmoral, F1/F6 deliberately: the frontage paint day program: balmoralStone36 (the Mound return, the North Bridge turret) and the lighter soffits and courses; night bytes unchanged; same assertion; was 3a451f2d) */ /* re-pinned (Waverley wave 36, F1+F3 deliberately: the frontage paint day program with the Balmoral stone block and the North Bridge parapet block together; same assertion; was b45e6a62) */ /* re-pinned (Waverley wave 37 balmoral, F1/F6 deliberately: balmoralStone37 in the Balmoral day programs (street fronts lifted, the Mound corner one ochre, shopfronts, the cap's seams) and the attic panes numbered in paintStone for the night; same assertion; was c428d3aa) */ /* re-pinned (Waverley wave 38 balmoral, F6/F1 deliberately: balmoralStone38 last in the Balmoral facade, paint and tower day programs (the street fronts the Mound's hue and saturation, the clock stage no paler than the body); the night programs take balmoralNight38 and the shop interiors; same assertion; was 6002262e) */ /* re-pinned (Waverley wave 39 balmoral, F6/F1 deliberately: balmoralStone39 last in the Balmoral facade, paint and tower day programs (the stone greyer storey by storey up to the gables, the south face sooted), the facade's reveal and glass window lists sized by storey; day-gated, night programs unchanged; same assertion; was 9a0794e8) */ /* re-pinned (Waverley wave 39 wbridge on wave 39 Balmoral, F4 deliberately: the frontage paint day program now carries both balmoralStone39 and the wbridge abutment, span-joint and band-stone blocks; same assertion; was a75bd566) */ /* re-pinned (Waverley wave 40 northbridge p1 fix: the ledge-top shade over each post's rings too, so the panel's top highlight stops at the frames; same assertion; was 1eb960f3) */ /* re-pinned (Waverley wave 40 northbridge on wave 39, F3/F6 deliberately: the frontage paint day program carries North Bridge's pier, rib and parapet blocks (waverley-bridges-w39.ts): posts whole at range and found on the front plane, the rib rows a pixel deep; day-gated, night programs unchanged; same assertion; was facfe872) */ /* re-pinned (Waverley wave 40 stack: wbridge + northbridge combined, deliberately: the frontage paint day program carries flangeW40 and the North Bridge w39 blocks together; same assertion; was 133ec88e) */ /* re-pinned (Waverley wave 41 nbpiers, F3 deliberately: the frontage paint day program carries North Bridge's w41 pier, rib and soffit blocks (waverley-nbpiers-w41.ts; pass 2, was 3b3777dd; pass 3, the webs graded up their depth, was 3d1e8a23; pass 4, the pier cores stoned, the shafts darker and streaked, the barrel darker to its crown, was 82845833); day-gated, night programs unchanged; same assertion; was fc3022ed) */ /* re-pinned (Waverley wave 42 balmoral, deliberately: the Balmoral facade's day and night programs redraw the street ground floor and the Mound's second and third floors (waverley-balmoral-w42.ts); by day the facade, tower and paint programs take the street fronts' red-brown, the facade the Mound's soot, the new glass's sky and the hold-offs on wave 34 and the contact shadows; after dark the paint's roofline spares the Mound gables' stone; same assertion; was 9bd57e00) */ /* re-pinned (Waverley wave 42 balmoral pass 5, deliberately: the facade's upper-row redraw only near the Mound face, its archivolt reveal and relief hood and balustrade, by day the ground floor's frames lifted, only blue glass taking the sky and the Mound's west faces warmed (waverley-balmoral-w42.ts); same assertion; was a0da746d) */ /* re-pinned (Waverley wave 42 stack: balmoral and nbridge combined, deliberately; same assertion; was be70217f) */ /* re-pinned (Waverley wave 43 balmoral, deliberately: balmoralToneW43 last in the Balmoral facade, paint and tower day programs (the Mound face honey-buff, the street fronts redder, the ground-floor hoods in the wall's hue, the window heads' shadow), waverley-balmoral-w43.ts; day-gated, night programs unchanged; same assertion; was 8b0e6352) */ /* re-pinned (Waverley wave 43 balmoral pass 3, deliberately: balmoralToneW43's Mound lift to ~140/125/104 (facade and paint day programs) and the storey heads' hard shadow bands (facade); day-gated; same assertion; was 385dce01) */ /* re-pinned (Waverley wave 43 stack: balmoral + nbridge combined, deliberately; same assertion; was fbd6e0f6) */ /* re-pinned (Waverley wave 44 balmoral, F1/F6 deliberately: the hotel's day programs take balmoral-tone-44, the street fronts' reveals, storey shadow bands and redder stone and the south bay fronts' shade, waverley-balmoral-w44.ts (pass 4: the south fronts at 0.55, the red eased to x1.01; pass 5: the bed mouldings in the walls' tint, the fronts eased far off); same assertion; was 5bc653c5) */ /* re-pinned (Waverley wave 48 pierface, F3 deliberately: the frontage structure's day paint adds the day-only north-pierface-w48 chunk, the North Bridge pier faces' channelled, sooted rustication; night bytes unchanged; same assertion; was 2139aba9) */ /* re-pinned (Waverley wave 49 balmorsoot, F6/F1 deliberately: the frontage paint day program adds the day-only balmoral-paint-soot-49 chunk, the street fronts' roofscape and relief stone darker and greyer-brown; night bytes unchanged; same assertion; was 5483a92a) */ /* re-pinned (Waverley wave 52 balmortone, F6/F1 deliberately: the Balmoral facade and frontage paint day programs take balmorToneW52 (the sunlit Mound faces weathered in broad warm patches, lower and greyer; the street fronts above the shops grey-brown; waverley-balmortone-w52.ts); day-gated, night bytes unchanged; same assertion; was 15575285) */ /* re-pinned (Waverley wave 52 balmortone pass 3, F6/F1 deliberately: balmorToneW52 now tones the facade per pier and bay column and storey with soot runs, the paint per planar face and band, and the street fronts a neutral grey-brown; day-gated, night bytes unchanged; same assertion; was a77941a8) */ /* re-pinned (Waverley wave 52 balmortone pass 4, F6/F1 deliberately: balmorToneW52 keeps the Mound stone honey (no greying, chroma x1.12, warm darkening), softens and breaks the columns per stone block, and eases the soot toward a cap; day-gated, night bytes unchanged; same assertion; was 7febd49f) */ /* re-pinned (Waverley wave 52 balmortone pass 5, F6/F1 deliberately: balmorToneW52's honey eased (chroma x1.0, warm 1/1.03/1.2) and the darkest paint faces darkened without the warm term; day-gated, night bytes unchanged; same assertion; was d1c77f97) */ /* re-pinned (Waverley wave 53 eastfront, F6/F1 deliberately: eastFrontW53 after balmorToneW52 in the Balmoral day facade and paint programs: whole-bay weathering patches, the street fronts a browner soot, their projections paler (pass 5: the tile's dressings kept pale through the patches, the Mound patches deeper); day-gated, night bytes unchanged; same assertion; was 1cc87184) */ /* re-pinned (Waverley wave 55 rockpier, F3 deliberately, the owner's ruling of 2026-12-29 on North Bridge's pier tops: the frontage paint day program carries the piers' raised cap heights; same assertion; was efcce5b3) */ /* re-pinned (Waverley wave 55 stack: rockpier and crown combined, deliberately; same assertion; was 5fd657f7) */ 'e6ab035798ab6d5eac280b402c49c5fc48ab65fcfcc7ed899eb03e27e300379a', // re-pinned wave 13 (F1, the canted Balmoral street bays widen the hotel facade's box the frontage paint's program carries as literals, x max 95.900 -> 96.032 and z min -143.500 -> -143.850; no shader logic changes; was 748de095); earlier: re-pinned wave 5 (F4, scorer w5-bridges p1): the frontage paint's day program adds the warm-key-only bridgeSun term (waverley-frontage.ts) /* re-pinned (Waverley wave 32 frontage, F6/F1 deliberately: the Balmoral day programs add the day-gated balmoralStone32 chunk; night bytes unchanged; same assertion; was fdb5a6f1) */ /* re-pinned (Waverley wave 41 stack: nbpiers and hotel combined, deliberately; same assertion; was 8394c7c7) */ /* re-pinned (Waverley wave 41 stack: nbpiers and hotel combined, deliberately, after the hotel cheek fix; same assertion; was 3d9543a7) */
      // re-pinned (Waverley wave 27 roof, S1 item 2 deliberately: the mapped roofs' day program's WAVERLEY_W26_GLASS_BARS fade on slopes seen edge-on (graze, wv-waverley-bridge-east's far slope) and, where the bars are in, divide wave 22's cross joints and the cassette map's own transoms down to `lap` of their lift (faint laps, not a grid); pass 4 (w27 roof p1 score, graph paper): the map's transoms and the joints divided out whole near, the slope's own staggered transoms dimmer than the bars; pass 5, the bars' footprints from the view-space position (no lit seam rows); day only (WAVERLEY_SHEEN_DAY), the night program's output at full night unchanged; same assertion; was 480e320e)
      // re-pinned (Waverley wave 26 roof, S1 item 2 deliberately: the mapped roofs' day program adds WAVERLEY_W26_GLASS_BARS, bright cassette bars down the fall line on the near slopes only, faded by on-screen size (pass 4: and out again very close; pass 6, the scorer's roof p1: each bar at most 1.5 px wide, growing only with on-screen size, softer, and a bar midway between the mullions on the nearest rows); the night program's output at full night unchanged; same assertion; then 78a2d6c4, f4e65953; was 1b8bf37b)
      // re-pinned (Waverley wave 28 roof, S1 deliberately: the mapped roofs' day program: no midway bar, thicker brighter bars over darker glass (WAVERLEY_W26_GLASS_BARS), laps every 3.6 m, the transom glint taken back out where the near bars are in (w28GlintOutChunk), the slopes turned from the sun darker (WAVERLEY_W25_SUN_FACE.shade); day only (WAVERLEY_SHEEN_DAY), the night program's output at full night unchanged; same assertion; was 59e97817)
      // re-pinned (Waverley wave 28 roof pass 3, S1 deliberately: the w28 roof p2 score's dark smudge band in wv-waverley-bridge-east: the mapped roofs' day program no longer divides out the map's transoms (already at the pane's albedo, wave 12); day only; same assertion; was ea68b5b8)
      /* re-pinned (Waverley wave 25 roof, S1 deliberately: the mapped roofs' day program adds WAVERLEY_W25_SUN_FACE, each slope by its orientation to the sun, silver to the crest with dark bars or a darker blue-grey, capped and faded to a darker blue-grey far off (pass 2; pass 4 ~7% lower again), faded with WAVERLEY_SHEEN_DAY, so by day only; the night bytes are main's; same assertion; was d05fecc5) */ /* re-pinned (Waverley wave 22 roof, S1 deliberately: the mapped roofs' day program adds WAVERLEY_W22_CASSETTE (fold grade, near cassette reflection, bright mullions, silver tint), by day only, with the mullions' close fade, then finer bars, sparse joints in place of the wave 12 lines and calmer cassette tone, the bars' lift 0.9 (w22 roof p1 score); same assertion; was 189fb957) */ /* re-pinned (Waverley wave 29 roof, S1 deliberately: the mapped roofs' day program adds WAVERLEY_W29_GLASS, 1.2 m / 2.4 m bars carrying the dark-glass and bright-bar split to the mid and far slopes, mean-preserving, at most 1.2 px; day only (WAVERLEY_SHEEN_DAY), the night program's output at full night unchanged; same assertion; was 3953705d) */ 
      /* re-pinned (Waverley wave 30 roof, S1 deliberately: the mapped roofs' day program adds WAVERLEY_W30_GLARE, the near sun-facing glass darker off the sun's lobe and up to 1.3 x its own light at it (pass 2: a gain, no added sun tone), faded with WAVERLEY_SHEEN_DAY, so by day only; the night program's output at full night unchanged; same assertion; was 66adae91) */ /* re-pinned (Waverley wave 31 roof, S1 deliberately: the mapped roofs' day program adds WAVERLEY_W31_GLARE, the near sun-facing glass up to 2.4 x its own light as the view ray mirrored in the slope turns toward the sun, a gain with no added tone, faded with WAVERLEY_SHEEN_DAY, so by day only; the night program's output at full night unchanged; same assertion; was 106ad969) */ /* re-pinned (Waverley wave 31 roof2, S1 deliberately: WAVERLEY_W31_GLARE's broad lobe eased to 1.8 and a narrow capped core added toward the mirrored sun (w31 roof p1 score: a tight near-white hot spot), still a gain faded with WAVERLEY_SHEEN_DAY, so by day only; the night program's output at full night unchanged; same assertion; was 15272332) */ /* re-pinned (Waverley wave 31 roof2 pass 3, S1 deliberately: WAVERLEY_W31_GLARE's core a tight bloom, a narrow R.L band faded beside the gable wall (w31 roof p2 score), still a gain faded with WAVERLEY_SHEEN_DAY, so by day only; the night program's output at full night unchanged; same assertion; was 2519e0c6) */ /* re-pinned (Waverley wave 33 roof, S1 deliberately: the mapped roofs' day program adds WAVERLEY_W33_SKY, the sun-facing glass seen from above drawn toward an even silver tone by the mirrored view ray's angle to the sun (dark panes lifted, bars and the glare eased), a gain with no added tone, faded with WAVERLEY_SHEEN_DAY, so by day only; the night program's output at full night unchanged; same assertion; was ab5734dd) */ /* re-pinned (Waverley wave 35 roof, S1 deliberately: the mapped roofs' day program adds WAVERLEY_W35_SHINE, whole sunlit slopes brighter between raised caps and cross-bars, gains faded with WAVERLEY_SHEEN_DAY, so by day only; the night program's output at full night unchanged; same assertion; was 94f23585) */ /* re-pinned (Waverley wave 37 roof, S1 deliberately: the mapped roofs' day program adds w37SlopeChunk, WAVERLEY_W37_SLOPE: waves 30-31's glare eased into a whole-slope shine, raised bar caps and dark cross-bars every metre, gains faded with WAVERLEY_SHEEN_DAY, so by day only; the night program's output at full night unchanged; same assertion; was 3f15590a) */ /* re-pinned (Waverley wave 37 roof pass 3, S1 deliberately: WAVERLEY_W37_SLOPE's cross-bars firmer, 2 px / .38, by day only; same assertion; was 00bead44) */ /* re-pinned (Waverley wave 38 roofglass, S1 deliberately: the mapped roofs' day program adds w38GlassChunk, WAVERLEY_W38_GLASS: the panes pulled to mid grey on the displayed colour after the output colour space, the bars, the glare and the dark rows held; faded with WAVERLEY_SHEEN_DAY, so by day only; the night program's output at full night unchanged; same assertion; was 4667383d) */ /* re-pinned (Waverley wave 39 roof, S1 deliberately: the mapped roofs' day program adds WAVERLEY_W39_GLASS on the displayed colour, each glazed slope its own tone and the far glass darker behind the lit gable heads, faded with WAVERLEY_SHEEN_DAY; was eadf29d7) */ /* re-pinned (Waverley wave 40 roof, S1 deliberately: the mapped roofs' day program adds w40GlassChunk, WAVERLEY_W40_GLASS on the displayed colour after wave 39: the near panes pane to pane and slope to slope with a sky drift graded up each slope, the bars and glare kept, the far rows ramped dark to light over the part of each slope seen, looking west only, faded with WAVERLEY_SHEEN_DAY; the night program's output at full night unchanged; same assertion; was ac2d29d6) */ /* re-pinned (Waverley wave 40 roof passes 4-4c, S1 deliberately: w40GlassChunk's pane, drift and slope spread fade as the glass turns edge-on (WAVERLEY_W40_GLASS.face) and both day blocks only where the eye stands over the roof (.above, wv-north-bridge-side's smudge, w40 p1 score), the far ramp ends past .farEnd (wv-overview kept), still faded with WAVERLEY_SHEEN_DAY; same assertion; was 89bb6220) */ /* re-pinned (Waverley wave 41 roofglass, S1 deliberately: the mapped roofs' day program adds w41GlassChunk, WAVERLEY_W41_GLASS after the haze: the glass darker with a sky sheen set by the mirrored view ray and the white near bars held under barCap, looking west over the roof only, faded with WAVERLEY_SHEEN_DAY; the night program's output at full night unchanged; same assertion; was 90b7d485) */ /* re-pinned (Waverley wave 42 roof, S1 deliberately: the mapped roofs' day program adds WAVERLEY_W42_EAST_GLASS after wave 41, the east views' navy panes greyed and lifted toward R-wv1-a's silver, faded with WAVERLEY_SHEEN_DAY, so by day only; same assertion; was e9f74772) */ /* re-pinned again (Waverley wave 42 roof pass 4: WAVERLEY_W42_EAST_GLASS.chroma .5 -> .2, the east glass neutral; day only; same assertion; was 54aee5f2) */ /* re-pinned again (Waverley wave 42 roof pass 5: WAVERLEY_W42_EAST_GLASS bars and ramp, the east glass's fine bars and slope sheen; day only; same assertion; was 56bee5e6) */ /* re-pinned again (Waverley wave 42 roof pass 5c: WAVERLEY_W42_EAST_GLASS bars on world z, 0.15 m period between the mullions, still brighter than the panes; day only; same assertion; was fe235ea0) */ /* re-pinned (Waverley wave 43 roof: gable heads and slope gradient, deliberately; same assertion; was d796313c) */ /* re-pinned (Waverley wave 45 roof, S1 deliberately: the mapped roofs' day program adds WAVERLEY_W45_FAR, each far row lit toward its ridge and shaded toward its furrow after the haze, (the east-view lapped panes withdrawn after the w45 roof p1 score); day only; same assertion; was c64693ea) */
      // re-pinned (Waverley wave 55 roof, S1 deliberately, owner ruling 2026-12-29: the mapped roofs' day program adds w55GlassChunk, waverley-roof-w55.ts, day only; same assertion; was a0dec088)
      '9eb384f0af35744027a0cd3d4c839daee1415bdce2aa75e736f1f0add51813c6', // re-pinned wave 13 roof (deliberately; S1 item 2, station baseline 30f13284: the transoms' lift 0.35 -> 0.25, a mullion every 0.4 m, the transom glint's gain and cap a quarter of wave 12's, waverley-roof.ts WAVERLEY_W12_CASSETTE_BARS and WAVERLEY_ROOF_TRANSOM_GLINT, still faded with WAVERLEY_SHEEN_DAY; same assertion); before that, 961e6729/629542d9; re-pinned wave 12 roof (deliberately; S1, station baseline 90b121cd: by day the cassettes' painted bars take the pane's albedo and fine 0.6 m bars lift the glass, the transom glint half as wide and its cap halved, waverley-roof.ts WAVERLEY_W12_CASSETTE_BARS and WAVERLEY_ROOF_TRANSOM_GLINT, all faded with WAVERLEY_SHEEN_DAY; night output at full level unchanged); before that, e578e; re-pinned wave 11 roof (deliberately; S1, station baseline 50760dd3: the cassette panes 5% darker and the bars dimmed under them by day, fix p1 to 0.42 so they stay a fine dark line under the sky sheen; was 92fbe at 0.6, waverley-roof.ts WAVERLEY_ROOF_W10_GLASS, still faded with WAVERLEY_SHEEN_DAY; night output at full level unchanged); before that, 3a953; re-pinned wave 10 (S1, station baseline 9ae434f3: the roof's day program darkens the cassette panes to a blue-grey and lifts their bars, waverley-roof.ts WAVERLEY_ROOF_W10_GLASS, faded with WAVERLEY_SHEEN_DAY; night output at full level unchanged); before that, 5e8e4; re-pinned wave 8 (S1): the roof's day program gained the sun-facing slopes' silver sheen (waverley-roof.ts WAVERLEY_ROOF_SILVER); before that, c533ab7a. Re-pinned wave 7 (S1): the roof's day program gained the sky Fresnel term (waverley-roof.ts WAVERLEY_ROOF_SHEEN.fresnel); before that, 205d6d37. Re-pinned wave 6 (S1): the roof's day program gained the transoms' anisotropic glint (waverley-roof.ts WAVERLEY_ROOF_TRANSOM_GLINT; pass 3 capped it and faded it up close); before it, re-pinned wave 5 (S1): the roof's day program gained a narrow near-white glare core inside the lobe (waverley-roof.ts WAVERLEY_ROOF_GLARE core, coreGain)
      '44bdef302b3378e39d95d5ac5f4a1d4a20b82795f2d0337c7c05e770255a3ea9',
      '996f504cb2d9e36754209f01a07f43891ba8a23888d566e0bd00cc5ce368aa65',
      'd11b29ab8dd58ec0e307156043b198a425cc281a4c30100c3dc5649f9a9ddf99',
    ]);
    assert.ok([tower,structure,roof].every((name,i)=>mesh(name).material===materials[i]));
    assert.equal(cityMaterial('glass'),cityDay);
    for (const kind of ['timber','curtain'] as const) {
      assert.ok(central.table[kind] !== central.officesAtNight.get(kind));
      assert.equal(shader(central.table[kind]).fragmentShader.includes('winOffice'),false);
    }
    for (const state of ['clear','rain','fog','snow'] as const) {
      assert.equal(digest(JSON.stringify(remoteWeatherSnapshot('pt',state,true))),weatherReceipts[`pt/${state}`]);
    }
    const dayRoof = shader(materials[2]!).fragmentShader;
    // Re-pinned wave 12 roof p2 (deliberately; w12 roof p1 score, HOLD: these five pane cores were the yellow diagonal streaks at x 1040-1140, y 470-525 in wv-roof-from-north-bridge night, and the full-strength glow round them the white lobe at x 900-1000; the owner's scorer asks for an even band, waverley-night.ts WAVERLEY_ROOF_NIGHT_GAIN): the night-only token was the five panes' roofPaneCell, now gone; roofPoolWarm is the same block's night-only term.
    assert.ok(active.includes('roofPoolWarm') && !dayRoof.includes('roofPoolWarm'));
  } finally { glow.setLevel(1); }
});
