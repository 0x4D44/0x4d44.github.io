import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import test from 'node:test';
import * as THREE from 'three';
import { createWaverleyWeather, lightPerthNight, lightWaverleyNight } from '../src/station-weather.ts';
import { addRoofShade } from '../src/lighting.ts';
import { loadWaverleyScene } from '../src/waverley.ts';
import { createWaverleyGlow, WAVERLEY_ROOF_NIGHT_GAIN } from '../src/waverley-night.ts';
import { buildWaverleyScene } from '../src/waverley-scene.ts';
import waverleyData from '../src/data/waverley-scene.json' with {type:'json'};
import { Glsl, Sampler } from './glsl.ts';

type RGB = [number, number, number];
type Mesh = THREE.Mesh<THREE.BufferGeometry, THREE.MeshLambertMaterial>;
const luma = ([r,g,b]: RGB) => .2126*r + .7152*g + .0722*b;
const named = (group: THREE.Object3D, name: string) => {
  const mesh = group.getObjectByName(name) as Mesh | undefined;
  assert.ok(mesh?.isMesh, name);
  return mesh;
};
function shader(material: THREE.MeshLambertMaterial) {
  const {vertexShader, fragmentShader} = THREE.ShaderLib.lambert!;
  const result = {vertexShader, fragmentShader, uniforms: {} as Record<string, THREE.IUniform>};
  material.onBeforeCompile(result as never, undefined as never);
  return result;
}
function block(source: string, tag: string): string {
  const start = source.indexOf(`// ${tag}-begin`);
  return start < 0 ? '' : source.slice(source.indexOf('\n',start),source.indexOf(`// ${tag}-end`,start));
}
function signature(material: THREE.MeshLambertMaterial) {
  const {vertexShader, fragmentShader} = shader(material);
  return createHash('sha256').update(vertexShader).update(fragmentShader)
    .update(JSON.stringify(material.defines ?? {})).digest('hex');
}

test('Balmoral lower and middle masonry take an orange-gold wash with bright first-floor stone and dark unoccupied glass', () => {
  const {group, dispose} = buildWaverleyScene({lighting:false});
  const undo = lightWaverleyNight(group,.60);
  const glow = createWaverleyGlow(group);
  try {
    const wall = named(group,'waverley-balmoral-facade');
    const base = group.getObjectByName('waverley-frontage')!.userData.frontage.P;
    function sample(height: number, albedo: RGB = [.44,.34,.24], night = 1): RGB {
      const source = shader(wall.material).fragmentShader;
      const vars = {vStationLampWorld:[58,base+height,-122], diffuseColor:[...albedo,1],
        uStationLampLevel:night, totalEmissiveRadiance:[0,0,0]};
      const code = ['balmoral-facade-wash','balmoral-bands','balmoral-body-uplight'].map(tag=>block(source,tag)).join('\n');
      new Glsl('').run(code,{vars});
      return vars.totalEmissiveRadiance as RGB;
    }
    glow.setLevel(1);
    const bands = [4,10.3,16,21,24.9].map(y=>sample(y));
    const clearGlass = sample(10.3,[.022,.025,.031]);
    console.log('Balmoral architectural emission by height, linear RGB and luma',bands,bands.map(luma));
    assert.ok(luma(bands[0]!) > .040 && luma(bands[1]!) > .062 && luma(bands[2]!) > .022,
      'the amber light covers the lower and middle body at visible strength');
    // Re-pinned (Arthur 2026-11-28 23:12/23:15 ruling: graded floodlight replaces the uniform orange banding): no cornice band; 24.9 m is darker than 21 m.
    // and (the lead's 2026-11-29 pass-2 ruling: the lit cornice spills smoothly down the top storey instead of a hard dark band): 24.9 m sits above 21 m, but by under the old band's factor of 2.
    // and re-pinned (wave 6, F1 night: the floodlight grades up the wall from the street and the roof edge is not the brightest thing; the
    // frontage baseline measured a lit cornice band over a dark wall): 24.9 m now sits under 21 m, but over a third of it (no hard dark band).
    assert.ok(luma(bands[1]!) > 1.8*luma(bands[2]!) && luma(bands[4]!) < luma(bands[3]!) && luma(bands[4]!) > luma(bands[3]!)/3);
    // re-pinned (Waverley wave 16 material, F6 night, both frontage baselines 1e96ba5b: the saturated orange body read as another stone
    // than the buff shaft; the lead's 2026-11-29 ruling makes the body's night stone buff-brown): green over blue above 2 (was 3)
    assert.ok(bands.every(([r,g,b])=>r > 2*g && g > 2*b));
    assert.ok(luma(clearGlass) < .085*luma(bands[1]!), 'unoccupied glass stays distinct from the flooded stone');
    assert.equal(wall.material.defines?.WIN_MODE,'vec4( 0.6, 0.0, 0.12, 0.1 )', 'the occupied-room schedule is preserved');
    assert.deepEqual(sample(10.3,undefined,0),[0,0,0]);
  } finally { glow.dispose(); undo(); dispose(); }
});

test('upper Waverley glazing is warm-white above mapped pendant rows and dim over dark areas, framing and snow', () => {
  const {group, dispose} = buildWaverleyScene({lighting:false});
  const glow = createWaverleyGlow(group);
  try {
    glow.setLevel(1);
    const roof = named(group,'waverley-mapped-roofs');
    const roofGroup = group.getObjectByName('waverley-roof')!;
    const heads = roofGroup.userData.platformLampHeads as number[];
    const s = shader(roof.material);
    const map = s.uniforms.uWaverleyRoofLight?.value as THREE.DataTexture | undefined;
    const rect = s.uniforms.uWaverleyRoofRect?.value as THREE.Vector4 | undefined;
    const code = block(s.fragmentShader,'station-light') + block(s.fragmentShader,'waverley-roof-transmission').replace(/^\s*#.*$/gm,'');
    function sample(x: number, z: number, pane = .20, slope = .37, snow = 0): RGB {
      const vars = {vStationLampWorld:[x,9,z], vStationLampNormal:[slope,1,0], cameraPosition:[365,45.4,-301], diffuseColor:[.062,.062,.062,1],
        uStationLampLevel:1, uStationLampSnow:snow, uStationLampFog:0, uWaverleyRoofWet:0, sampledDiffuseColor:[pane,pane,pane,1],
        uWaverleyRoofRect:rect?.toArray() ?? [0,0,1,1], uWaverleyRoofLight:new Sampler(null),totalEmissiveRadiance:[0,0,0]};
      new Glsl('').run(code,{vars,fns:{texture2D:(_sampler,uv)=>{
        assert.ok(map);
        const {width,height} = map.image;
        const data = map.image.data as Uint8Array;
        const [u,v] = uv as number[];
        const ix = Math.max(0,Math.min(width-1,Math.floor(u!*width)));
        const iz = Math.max(0,Math.min(height-1,Math.floor(v!*height)));
        return [Number(data[iz*width+ix])/255,0,0,1];
      }}});
      return vars.totalEmissiveRadiance as RGB;
    }
    const [x,,z] = heads.slice(0,3) as RGB;
    const lit = sample(162.25,-2.1), dark = sample(151,-46.7); // Calton glazing probes, projected onto the east shed
    const frame = sample(x,z,.57), flat = sample(x,z,.20,0), snow = sample(x,z,.20,.37,1);
    console.log('Waverley roof linear RGB and luma',{lit,dark,frame,flat,snow,litLuma:luma(lit),darkLuma:luma(dark)});
    // Re-pinned wave 7 roof pass 3 (w7 roof p2 score: the near slopes read as a near-white floodlit sheet at 22:00): the light through the
    // panes is scaled by WAVERLEY_ROOF_NIGHT_GAIN, so the floor scales with it; the 4x contrast over dark areas is unchanged.
    assert.ok(luma(lit) > .23*WAVERLEY_ROOF_NIGHT_GAIN && luma(lit) > 4*luma(dark), 'covered pendant rows brighten the top slopes');
    // Re-pinned wave 7 roof fix (p3 score, defect 1: at WAVERLEY_ROOF_NIGHT_GAIN the cool pools read olive, ~93,97,67; the scorer asks for
    // warm white, red at or above green): over the pools the glow takes WAVERLEY_ROOF_POOL_WHITE. Same probe; red now leads, and the
    // blue floor is 0.45 of red, linear (was red over 0.83 of blue), because round 27's midtone check still needs red 22 display levels
    // over blue: warm white, not cool, not amber.
    assert.ok(lit[0] >= lit[1] && lit[1] > lit[2] && lit[2] > .45*lit[0], 'the glazing reads warm white');
    assert.ok(luma(frame) < .2*luma(lit) && luma(flat) < .2*luma(lit),'opaque cassette bars and flat roofs retain their darker response');
    assert.deepEqual(snow,[0,0,0]);
    const bytes = map!.image.data as Uint8Array;
    assert.ok(bytes.some(v=>v===0) && bytes.some(v=>v>200),'actual fixture positions leave dark and bright roof areas');
  } finally { glow.dispose(); dispose(); }
});

test('Waverley full daylight and Perth preserve their material identity, shaders and draw topology through a night transition', async () => {
  const built = buildWaverleyScene({lighting:false});
  const view = await loadWaverleyScene({modelLoader:async()=>({buildWaverleyScene:()=>built}),geometryLoader:async()=>({default:waverleyData})});
  const climate = createWaverleyWeather(view,{mode:'forced',forced:'clear'});
  const perth = new THREE.Group(), stone = new THREE.MeshLambertMaterial({map:new THREE.Texture()});
  addRoofShade(stone);
  const perthWall = new THREE.Mesh(new THREE.BoxGeometry(),stone);
  perthWall.name='perth-city-walls'; perth.add(perthWall);
  const undoPerth = lightPerthNight(perth);
  const perthSignature = signature(stone), perthKey = stone.customProgramCacheKey();
  const camera = new THREE.PerspectiveCamera(), target = new THREE.Vector3();
  camera.position.set(130,20,40);
  const at = (time: string, wallMs: number) => climate.update({camera,target,timeMs:Date.parse(time),wallMs});
  const targets = ['waverley-balmoral-facade','waverley-mapped-roofs'].map(name=>named(view.scene,name));
  const materials = targets.map(mesh=>mesh.material), geometries = targets.map(mesh=>mesh.geometry);
  const topology = () => targets.map(mesh=>[mesh.geometry.index!.count,mesh.geometry.groups.length,mesh.renderOrder]);
  const day = '2026-11-20T12:00:00Z', night = '2026-11-20T22:30:00Z';
  try {
    at(day,0);
    const daySignatures = materials.map(signature), dayKeys = materials.map(m=>m.customProgramCacheKey());
    assert.deepEqual(daySignatures,[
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
      // wave 21 re-pin (frontage tone): the Balmoral facade/paint/tower day programs take the day-only balmoralTone21 and the abutment's day lift (waverley-frontage-tone.ts, abutmentDayLift); their night programs keep main's bytes
      // wave 22 re-pin (frontage, F6/F1 deliberately): the Balmoral facade's day program takes the day-only balmoralFacade22 (graded stains, contact shadows; waverley-frontage-tone.ts); its night program keeps main's bytes; same assertion (was dd155c27)
      /* re-pinned (Waverley wave 16 material, F6/F2 deliberately: the Balmoral facade night program: the street rule, the course tone and the body uplight in buff-brown; same assertion; was d7b85a30) */ /* re-pinned (Waverley wave 18 weathering, F6 deliberately: the Balmoral facade program: the street fronts' soot, course tone and bow shoulders by day (wDay-gated) and the honey street tint; same assertion; was bf9837ac) */ /* re-pinned (Waverley wave 19 weathering, F6 deliberately: the Balmoral facade day program: the bay-joint feather and the west face contrast, by day only; same assertion; was c1a1e82a) */ /* re-pinned (Waverley wave 20 Balmoral, F6 deliberately: the Balmoral facade day program: the west face lighter and its soot taken further, the street fronts' lower floors warmer, by day only; its night program is main's text; same assertion; was 61bfab4f) */ /* wave 24 re-pin (frontage relief, F1/F6 deliberately: the Balmoral facade day program takes the day-only street-front cast shadows, balmoralFacade24, waverley-frontage-tone.ts / waverley-frontage.ts; its night program keeps main's bytes; same assertion; was aa097798) */ /* re-pinned (Waverley wave 24 crown2 on wave 24 relief, F6 deliberately: the Balmoral facade day program: balmoralTone21's day-only tower west-face lift (BALMORAL_W21_TONE.towerWest) combined with the relief's day code; night bytes unchanged; same assertion; was 8c4e943a) */ /* wave 25 re-pin (Balmoral lead, F1/F6 deliberately: the Balmoral facade day program takes balmoralFacade25 (the Mound faces' graded soot, the street fronts' window reveals) and wave 24's deeper cast shadows; day only, its night program keeps its bytes; same assertion; was 330723f2) */ /* wave 26 frontage re-pin (F1/F6 deliberately: the Balmoral day programs take balmoralWarm26 and frontagePaint26 and balmoralFacade25's heavier soot and deeper reveals, waverley-frontage-tone.ts; day only, the night bytes keep theirs; same assertion; was 1de92a94) */ /* re-pinned (Waverley wave 27 frontage, F6 deliberately: the Balmoral facade day program takes the day-only balmoralStone27 (the street fronts grey-brown, the stone mottled; waverley-frontage-tone.ts); day only, the night bytes keep theirs; same assertion; was 4d1e6dab) */ /* re-pinned (Waverley wave 27 frontage pass 2, F6 deliberately: balmoralStone27's Mound lift 1.5, was 1.06 (the Mound walls toward R-wv2-b's median); day only; same assertion; was c19fbe43) */ /* re-pinned (Waverley wave 28 frontage, F6/F1 deliberately: the Balmoral day programs take the day-only balmoralStone28, gables, streaks, bays, soffits; night bytes unchanged; same assertion; was fa2c25d8; pass 4, the streaks off the even pitch, was b2236dce; pass 4d, the bays faded out far off, was 19b8082f; pass 4e, the bays kept in the Mound view, was 3364939c) *//* re-pinned (Waverley wave 29 frontage, F6/F1/F2 deliberately: the Balmoral facade and frontage paint day programs take the day-only balmoralStone29 (pass 6: its mid-tone hue and warm bands) (waverley-frontage-tone.ts); night programs unchanged; same assertion; was 8f345bd5) */ /* re-pinned (Waverley wave 30 frontage, F1/F6 deliberately: the frontage paint day program takes the day-only balmoralStone30 (the cornice lip over its shaded frieze, long soot streaks, the Mound's upper storeys) (waverley-frontage-tone.ts); night programs unchanged; same assertion; was 3d008819) */ /* re-pinned again (Waverley wave 30 frontage pass 5: the facade's shadow bands darken nearly neutral, not by wave 29's warm power; same assertion; was 77f0d8ad) */ /* re-pinned (Waverley wave 31 frontage, F6/F1 deliberately: the Balmoral facade day program adds BALMORAL_W31 (the street fronts red-brown with bays and soot, a modillion row, the Mound's upper band greyer, its lower highlights held, the tower shaft red-brown), day-gated so the night programs keep their bytes; same assertion; was 0891b7a2) */ /* re-pinned (Waverley wave 31 frontage pass 4, F6 deliberately: the Balmoral facade day program: BALMORAL_W31's red-brown over the whole roofscape, the Mound's upper band lighter; day-gated; same assertion; was 56e2c987) */ /* re-pinned (Waverley wave 31 frontage pass 4b, F6 deliberately: the Balmoral facade day program: BALMORAL_W31's red-brown on the tower's own paint stonework, the clock stage; day-gated; same assertion; was fede69fe) */ /* re-pinned (Waverley wave 33 frontage, F6 deliberately: BALMORAL_W32's street tint and block tone in the day program; same assertion; was 4622477c) */ /* re-pinned (Waverley wave 34 balmoral, F1/F2/F6 deliberately: the Balmoral day programs add BALMORAL_W34 / BALMORAL_DIAL_34; same assertion; was 442d1f50) */ /* re-pinned (Waverley wave 35 attic, F1/F6 deliberately: the Balmoral facade day program: sky glass and toned stone on the Mound; same assertion; was f982ecf2) */ /* re-pinned (Waverley wave 36 balmoral, F1/F6 deliberately: the Balmoral facade day program: balmoralStone36 (the Mound return toned) and the lighter cast shadows and bands; night bytes unchanged; same assertion; was 434643f4) */ /* re-pinned (Waverley wave 37 balmoral, F1/F6 deliberately: balmoralStone37 in the Balmoral day programs (street fronts lifted, the Mound corner one ochre, shopfronts, the cap's seams) and the attic panes numbered in paintStone for the night; same assertion; was b3a42a71) */ /* re-pinned (Waverley wave 37 balmoral landing fixes, F1/F6 deliberately: the shop fascias plain, the shops on every upright face of their bays, the corner turret's cap dark lead at night; same assertion; was c2772bc5) */ /* re-pinned (Waverley wave 38 balmoral, F6/F1 deliberately: balmoralStone38 last in the Balmoral facade, paint and tower day programs (the street fronts the Mound's hue and saturation, the clock stage no paler than the body); the night programs take balmoralNight38 and the shop interiors; same assertion; was c4d1ebb3) */ /* re-pinned (Waverley wave 39 balmoral, F6/F1 deliberately: balmoralStone39 last in the Balmoral facade, paint and tower day programs (the stone greyer storey by storey up to the gables, the south face sooted), the facade's reveal and glass window lists sized by storey; day-gated, night programs unchanged; same assertion; was 5e6adba6) */ /* re-pinned (Waverley wave 40 forecourt, F6 deliberately: the Balmoral facade day program scales the street fronts' sky in the glass, BALMORAL_W40_GLASS; night programs unchanged; same assertion; was d10d1fe5) */ /* re-pinned (Waverley wave 42 balmoral, deliberately: the Balmoral facade's day and night programs redraw the street ground floor and the Mound's second and third floors (waverley-balmoral-w42.ts); by day the facade, tower and paint programs take the street fronts' red-brown, the facade the Mound's soot, the new glass's sky and the hold-offs on wave 34 and the contact shadows; after dark the paint's roofline spares the Mound gables' stone; same assertion; was fdfc9a94) */ /* re-pinned (Waverley wave 42 balmoral pass 5, deliberately: the facade's upper-row redraw only near the Mound face, its archivolt reveal and relief hood and balustrade, by day the ground floor's frames lifted, only blue glass taking the sky and the Mound's west faces warmed (waverley-balmoral-w42.ts); same assertion; was 637e5cf9) */ /* re-pinned (Waverley wave 42 balmoral pass 6, deliberately: the facade day program samples day textures for the redraws (uBalGround42Day, uBalUpper42Day); day only, the night programs keep their bytes; same assertion; was 9431f8af) */ /* re-pinned (Waverley wave 43 balmoral, deliberately: balmoralToneW43 last in the Balmoral facade, paint and tower day programs (the Mound face honey-buff, the street fronts redder, the ground-floor hoods in the wall's hue, the window heads' shadow), waverley-balmoral-w43.ts; day-gated, night programs unchanged; same assertion; was 2644b9d6) */ /* re-pinned (Waverley wave 43 balmoral pass 2, deliberately: the facade day program's balmoralToneW43 shades the south bays' glass sky by position and holds the head shadow deeper; day-gated; same assertion; was 6ccc895d) */ /* re-pinned (Waverley wave 43 balmoral pass 3, deliberately: balmoralToneW43's Mound lift to ~140/125/104 (facade and paint day programs) and the storey heads' hard shadow bands (facade); day-gated; same assertion; was f5a69f29) */ /* re-pinned (Waverley wave 44 balmoral, F1/F6 deliberately: the hotel's day programs take balmoral-tone-44, the street fronts' reveals, storey shadow bands and redder stone and the south bay fronts' shade, waverley-balmoral-w44.ts (pass 4: the south fronts at 0.55, the red eased to x1.01; pass 5: the bed mouldings in the walls' tint, the fronts eased far off); same assertion; was d1e70df3) */ /* re-pinned (Waverley wave 45 balmoral, F1 deliberately: the Balmoral facade day program gains balmoralPedimentW45, every street window's first- and second-floor head painted as a pediment by day; same assertion; was ee501409) */ /* re-pinned (Waverley wave 46 balmoral, F1/F6 deliberately: the Balmoral facade day program gains balmoralSurroundW46, the street windows' raised architraves, sills and upper-floor aedicules and the graded soot, by day only; night bytes unchanged; same assertion; was ff70c3c7) */ /* re-pinned (Waverley wave 47 soot, F1/F6 deliberately: the Balmoral facade day program's ashlar block tones fade out under an 8 px course (BALMORAL_W32.ashlar.fade) and the wave-46 soot's streak columns are 0.9 m (BALMORAL_W46_SOOT.cell); by day only, night bytes unchanged; same assertion; was 35f7fc86) */ /* re-pinned (Waverley wave 48 balmoraltone, F1/F6 deliberately: the Balmoral facade day program adds balmoralWeatherW48 (the street fronts' sill streaks 1.5x, broad weathering by bay and storey, the stone toward sooted brown; waverley-balmoral-w48.ts); by day only, night bytes unchanged; same assertion; was 21057d97) */ /* re-pinned (Waverley wave 49 balmorsoot, F6/F1 deliberately: the Balmoral facade day program adds the day-only balmoral-soot-49 chunk, soot under the street fronts' courses, the stone darker and greyer-brown, the ground floor darker; night bytes unchanged; same assertion; was d4db0373) */ /* re-pinned (Waverley wave 50 balmorcourse, F6/F1 deliberately: the Balmoral facade day program: the storey courses' films, stains and soffit shadows at the courses' own levels (12.78/16.48/20.08, were wave 7's 12.0/15.6/19.2) and the Mound faces' mottle and course soot (balmoralCourseW50); same assertion; was 4f1ebc75) */ 'fa2a7e877ae026775333b3a48ebb428300c4f4d8dd39245f8d7c4c8213b103a7', /* re-pinned (Waverley wave 32 frontage, F6/F1 deliberately: the Balmoral day programs add the day-gated balmoralStone32 chunk; night bytes unchanged; same assertion; was 1a36e9b9) */ /* re-pinned (Waverley wave 41 stack: nbpiers and hotel combined, deliberately; same assertion; was d062a8cb) */ /* re-pinned (Waverley wave 41 stack: nbpiers and hotel combined, deliberately, after the hotel cheek fix; same assertion; was b1cd48a0) */
      // re-pinned (Waverley wave 27 roof, S1 item 2 deliberately: the mapped roofs' day program's WAVERLEY_W26_GLASS_BARS fade on slopes seen edge-on (graze, wv-waverley-bridge-east's far slope) and, where the bars are in, divide wave 22's cross joints and the cassette map's own transoms down to `lap` of their lift (faint laps, not a grid); pass 4 (w27 roof p1 score, graph paper): the map's transoms and the joints divided out whole near, the slope's own staggered transoms dimmer than the bars; pass 5, the bars' footprints from the view-space position (no lit seam rows); day only (WAVERLEY_SHEEN_DAY), the night program's output at full night unchanged; same assertion; was 7575fd11)
      // re-pinned (Waverley wave 26 roof, S1 item 2 deliberately: the mapped roofs' day program adds WAVERLEY_W26_GLASS_BARS, bright cassette bars down the fall line on the near slopes only, faded by on-screen size (pass 4: and out again very close; pass 6, the scorer's roof p1: each bar at most 1.5 px wide, growing only with on-screen size, softer, and a bar midway between the mullions on the nearest rows); the night program's output at full night unchanged; same assertion; then 4f938810, 0d113df8; was 919ca5e6)
      // re-pinned (Waverley wave 28 roof, S1 deliberately: the mapped roofs' day program: no midway bar, thicker brighter bars over darker glass (WAVERLEY_W26_GLASS_BARS), laps every 3.6 m, the transom glint taken back out where the near bars are in (w28GlintOutChunk), the slopes turned from the sun darker (WAVERLEY_W25_SUN_FACE.shade); day only (WAVERLEY_SHEEN_DAY), the night program's output at full night unchanged; same assertion; was 47372cfd)
      // re-pinned (Waverley wave 28 roof pass 3, S1 deliberately: the w28 roof p2 score's dark smudge band in wv-waverley-bridge-east: the mapped roofs' day program no longer divides out the map's transoms (already at the pane's albedo, wave 12); day only; same assertion; was 80dd1f90)
      /* re-pinned (Waverley wave 25 roof, S1 deliberately: the mapped roofs' day program adds WAVERLEY_W25_SUN_FACE, each slope by its orientation to the sun, silver to the crest with dark bars or a darker blue-grey, capped and faded to a darker blue-grey far off (pass 2; pass 4 ~7% lower again), faded with WAVERLEY_SHEEN_DAY, so by day only; the night bytes are main's; same assertion; was 09d145a6) */ /* re-pinned (Waverley wave 22 roof, S1 deliberately: the mapped roofs' day program adds the cassettes' fold grade, near per-cassette reflection, bright mullions and silver tint, waverley-roof.ts WAVERLEY_W22_CASSETTE, faded with WAVERLEY_SHEEN_DAY, so by day only; pass 3 adds the mullions' close fade; pass 4 (w22 roof p1 score: a tile grid) finer bars, sparse joints in place of the wave 12 lines, calmer cassette tone, the bars' lift 0.9; same assertion; was c72a985c) */ /* re-pinned (Waverley wave 29 roof, S1 deliberately: the mapped roofs' day program adds WAVERLEY_W29_GLASS, 1.2 m / 2.4 m bars carrying the dark-glass and bright-bar split to the mid and far slopes, mean-preserving, at most 1.2 px; day only (WAVERLEY_SHEEN_DAY), the night program's output at full night unchanged; same assertion; was 3aaf5f54) */ 
      /* re-pinned (Waverley wave 30 roof, S1 deliberately: the mapped roofs' day program adds WAVERLEY_W30_GLARE, the near sun-facing glass darker off the sun's lobe and up to 1.3 x its own light at it (pass 2: a gain, no added sun tone), faded with WAVERLEY_SHEEN_DAY, so by day only; the night program's output at full night unchanged; same assertion; was d28a7267) */ /* re-pinned (Waverley wave 31 roof, S1 deliberately: the mapped roofs' day program adds WAVERLEY_W31_GLARE, the near sun-facing glass up to 2.4 x its own light as the view ray mirrored in the slope turns toward the sun, a gain with no added tone, faded with WAVERLEY_SHEEN_DAY, so by day only; the night program's output at full night unchanged; same assertion; was a498d2d1) */ /* re-pinned (Waverley wave 31 roof2, S1 deliberately: WAVERLEY_W31_GLARE's broad lobe eased to 1.8 and a narrow capped core added toward the mirrored sun (w31 roof p1 score: a tight near-white hot spot), still a gain faded with WAVERLEY_SHEEN_DAY, so by day only; the night program's output at full night unchanged; same assertion; was fef5df21) */ /* re-pinned (Waverley wave 31 roof2 pass 3, S1 deliberately: WAVERLEY_W31_GLARE's core a tight bloom, a narrow R.L band faded beside the gable wall (w31 roof p2 score), still a gain faded with WAVERLEY_SHEEN_DAY, so by day only; the night program's output at full night unchanged; same assertion; was ed9bfad6) */ /* re-pinned (Waverley wave 33 roof, S1 deliberately: the mapped roofs' day program adds WAVERLEY_W33_SKY, the sun-facing glass seen from above drawn toward an even silver tone by the mirrored view ray's angle to the sun (dark panes lifted, bars and the glare eased), a gain with no added tone, faded with WAVERLEY_SHEEN_DAY, so by day only; the night program's output at full night unchanged; same assertion; was 6ac52843) */ /* re-pinned (Waverley wave 35 roof, S1 deliberately: the mapped roofs' day program adds WAVERLEY_W35_SHINE, whole sunlit slopes brighter between raised caps and cross-bars, gains faded with WAVERLEY_SHEEN_DAY, so by day only; the night program's output at full night unchanged; same assertion; was e5013211) */ /* re-pinned (Waverley wave 37 roof, S1 deliberately: the mapped roofs' day program adds w37SlopeChunk, WAVERLEY_W37_SLOPE: waves 30-31's glare eased into a whole-slope shine, raised bar caps and dark cross-bars every metre, gains faded with WAVERLEY_SHEEN_DAY, so by day only; the night program's output at full night unchanged; same assertion; was 5ada94bd) */ /* re-pinned (Waverley wave 37 roof pass 3, S1 deliberately: WAVERLEY_W37_SLOPE's cross-bars firmer, 2 px / .38, by day only; same assertion; was 3afee13c) */ /* re-pinned (Waverley wave 38 roofglass, S1 deliberately: the mapped roofs' day program adds w38GlassChunk, WAVERLEY_W38_GLASS: the panes pulled to mid grey on the displayed colour after the output colour space, the bars, the glare and the dark rows held; faded with WAVERLEY_SHEEN_DAY, so by day only; the night program's output at full night unchanged; same assertion; was 35ebfe63) */ /* re-pinned (Waverley wave 39 roof, S1 deliberately: the mapped roofs' day program adds WAVERLEY_W39_GLASS on the displayed colour, each glazed slope its own tone and the far glass darker behind the lit gable heads, faded with WAVERLEY_SHEEN_DAY; was f1e9daa4) */ /* re-pinned (Waverley wave 40 roof, S1 deliberately: the mapped roofs' day program adds w40GlassChunk, WAVERLEY_W40_GLASS on the displayed colour after wave 39: the near panes pane to pane and slope to slope with a sky drift graded up each slope, the bars and glare kept, the far rows ramped dark to light over the part of each slope seen, looking west only, faded with WAVERLEY_SHEEN_DAY; the night program's output at full night unchanged; same assertion; was e2620d0d) */ /* re-pinned (Waverley wave 40 roof passes 4-4c, S1 deliberately: w40GlassChunk's pane, drift and slope spread fade as the glass turns edge-on (WAVERLEY_W40_GLASS.face) and both day blocks only where the eye stands over the roof (.above, wv-north-bridge-side's smudge, w40 p1 score), the far ramp ends past .farEnd (wv-overview kept), still faded with WAVERLEY_SHEEN_DAY; same assertion; was 193c6f8a) */ /* re-pinned (Waverley wave 41 roofglass, S1 deliberately: the mapped roofs' day program adds w41GlassChunk, WAVERLEY_W41_GLASS after the haze: the glass darker with a sky sheen set by the mirrored view ray and the white near bars held under barCap, looking west over the roof only, faded with WAVERLEY_SHEEN_DAY; the night program's output at full night unchanged; same assertion; was e7c464bb) */ /* re-pinned (Waverley wave 42 roof, S1 deliberately: the mapped roofs' day program adds WAVERLEY_W42_EAST_GLASS after wave 41, the east views' navy panes greyed and lifted toward R-wv1-a's silver, faded with WAVERLEY_SHEEN_DAY, so by day only; same assertion; was 4ffe53fb) */ /* re-pinned again (Waverley wave 42 roof pass 4: WAVERLEY_W42_EAST_GLASS.chroma .5 -> .2, the east glass neutral; day only; same assertion; was 00c0eb5b) */ /* re-pinned again (Waverley wave 42 roof pass 5: WAVERLEY_W42_EAST_GLASS bars and ramp, the east glass's fine bars and slope sheen; day only; same assertion; was 3d968509) */ /* re-pinned again (Waverley wave 42 roof pass 5c: WAVERLEY_W42_EAST_GLASS bars on world z, 0.15 m period between the mullions, still brighter than the panes; day only; same assertion; was 611b54e7) */ /* re-pinned (Waverley wave 43 roof, S1 deliberately: the mapped roofs' day program adds w43GlassChunk (waverley-roof-w43.ts WAVERLEY_W43_GLASS), the near panes looking west drawn to an even silver, bars and glare kept, faded with WAVERLEY_SHEEN_DAY, so by day only; same assertion; was d1e0e0ea) */ /* re-pinned again (Waverley wave 43 roof pass 4: WAVERLEY_W43_GLASS.ramp .94-1.06 -> .88-1.12, a firmer gutter-to-ridge grade on the evened near panes; day only; same assertion; was a89f8f4b) */ /* re-pinned (Waverley wave 45 roof, S1 deliberately: the mapped roofs' day program adds WAVERLEY_W45_FAR, each far row lit toward its ridge and shaded toward its furrow after the haze, (the east-view lapped panes withdrawn after the w45 roof p1 score); day only; same assertion; was 3051880b) */ 'a369ece519c9a9991db3a8b509a4781671819eab820655e90d45f158b44895ea', // re-pinned wave 13 roof (deliberately; S1 item 2, station baseline 30f13284: the transoms' lift 0.35 -> 0.25, a mullion every 0.4 m, the transom glint's gain and cap a quarter of wave 12's, waverley-roof.ts WAVERLEY_W12_CASSETTE_BARS and WAVERLEY_ROOF_TRANSOM_GLINT, still faded with WAVERLEY_SHEEN_DAY; same assertion); before that, 961e6729/629542d9; re-pinned wave 12 roof (deliberately; S1, station baseline 90b121cd: by day the cassettes' painted bars take the pane's albedo and fine 0.6 m bars lift the glass, the transom glint half as wide and its cap halved, waverley-roof.ts WAVERLEY_W12_CASSETTE_BARS and WAVERLEY_ROOF_TRANSOM_GLINT, all faded with WAVERLEY_SHEEN_DAY; night output at full level unchanged); before that, 4c103; re-pinned wave 11 roof (deliberately; S1, station baseline 50760dd3: the cassette panes 5% darker and the bars dimmed under them by day, fix p1 to 0.42 so they stay a fine dark line under the sky sheen; was 16d3f at 0.6, waverley-roof.ts WAVERLEY_ROOF_W10_GLASS, still faded with WAVERLEY_SHEEN_DAY; night output at full level unchanged); before that, a1dd8; re-pinned wave 10 (S1, station baseline 9ae434f3: the roof's day program darkens the cassette panes to a blue-grey and lifts their bars, waverley-roof.ts WAVERLEY_ROOF_W10_GLASS, faded with WAVERLEY_SHEEN_DAY; night output at full level unchanged); before that, dfe2a; re-pinned wave 8 (S1): the roof's day program gained the sun-facing slopes' silver sheen (waverley-roof.ts WAVERLEY_ROOF_SILVER); before that, 2f7e2f85. Re-pinned wave 7 (S1): the roof's day program gained the sky Fresnel term (waverley-roof.ts WAVERLEY_ROOF_SHEEN.fresnel); before that, c90c7728. Re-pinned wave 6 (S1): the roof's day program gained the transoms' anisotropic glint (waverley-roof.ts WAVERLEY_ROOF_TRANSOM_GLINT; pass 3 capped it and faded it up close); before it, re-pinned wave 5 (S1): the roof's day program gained a narrow near-white glare core inside the lobe (waverley-roof.ts WAVERLEY_ROOF_GLARE core, coreGain)
    ],'Waverley daylight programs match round 20');
    assert.equal(perthSignature,'fbe9ccb1d866a1e05005d384046a3e1eb767bfd05575c603b90393c1ccf37cc3');
    const counts = topology();
    at(night,1000);
    assert.ok(targets.every((mesh,i)=>signature(mesh.material)!==daySignatures[i]),'both night contributions are active in the real weather entry point');
    assert.ok(materials.every((m,i)=>m.customProgramCacheKey()!==dayKeys[i]),'the renderer selects a distinct program at night');
    assert.ok(targets.every((mesh,i)=>mesh.material===materials[i]),'the night programs preserve the original render sort IDs');
    assert.deepEqual(topology(),counts);
    at(day,2000);
    assert.ok(targets.every((mesh,i)=>mesh.material===materials[i] && mesh.geometry===geometries[i]));
    assert.deepEqual(materials.map(signature),daySignatures);
    assert.deepEqual(materials.map(m=>m.customProgramCacheKey()),dayKeys);
    assert.deepEqual(topology(),counts);
    assert.ok(perthWall.material===stone);
    assert.equal(signature(stone),perthSignature);
    assert.equal(stone.customProgramCacheKey(),perthKey);
  } finally {
    climate.dispose(); view.dispose(); undoPerth(); perthWall.geometry.dispose(); stone.map!.dispose(); stone.dispose();
  }
});
