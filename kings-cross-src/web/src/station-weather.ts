// One climate per geographic scene. Rendering activates only that scene's shared
// wet/snow/train uniforms and roof mask; inactive weather feeds never paint it.
import * as THREE from 'three';
import type { LatLon } from '../../core/geo.ts';
import type { Extent } from '../../core/terrain.ts';
import { createPlatformLamps } from './station-lamps.ts';
import { registerLights } from '../../core/light-sources.ts';
import type { Pt } from '../../core/geo.ts';
import type { OpenPlatformLamp } from './station-lamps.ts';
import { createWaverleyGlow, WAVERLEY_WALL_TILE, WAVERLEY_WALL_WINDOWS } from './waverley-night.ts';
import { WAVERLEY_LEVELS } from './waverley-mesh.ts';
import { describeSun, smoothstep } from '../../core/daylight.ts';
import type { Rgb } from '../../core/daylight.ts';
import { createAtmosphere } from './atmosphere.ts';
import type { Atmosphere, AtmosphereFrame, AtmosphereOptions, Haze } from './atmosphere.ts';
import { applyCover, coverUniforms } from './cover.ts';
import { FACADE_GLASS, floodLit, litWalls } from './materials.ts';
import type { NightLayer } from './night.ts';
import type { StreetLights } from './streetlights.ts';
import { CLEAR_STATE, createWeatherFeed, weatherState } from './weather.ts';
import type { WeatherFeedOptions, WeatherObservation, WeatherState } from './weather.ts';
import { addWorld } from './world.ts';
import type { WaverleyView } from './waverley.ts';
import { w54PoolDecals } from './waverley-platnight-w54.ts';

/** The existing URL pin and replay/live policy, shared by both scenes. */
export function sceneWeatherOptions(forced: string | null, replayDate: string | null, location?: LatLon): WeatherFeedOptions {
  return { ...(forced === 'off' || forced === '0' ? { mode: 'off' as const }
    : forced !== null ? { mode: 'forced' as const, forced }
      : replayDate !== null ? { mode: 'replay' as const, date: replayDate } : { mode: 'live' as const }), ...(location ? { location } : {}) };
}

let active: Atmosphere | null = null;
/** Shared shaders must read the displayed scene, including after a late inactive-scene rescan. */
export function activateSceneAtmosphere(atmosphere: Atmosphere): boolean {
  const map = atmosphere.cover();
  const heights = (coverUniforms.uCoverMap.value as THREE.DataTexture).image?.data;
  const changed = active !== atmosphere || (map ? heights !== map.heights : coverUniforms.uCoverRect.value.z !== 0);
  if (changed) { applyCover(map); active = atmosphere; }
  return changed;
}

export function createSceneWeather(options: AtmosphereOptions & { weather: WeatherFeedOptions }) {
  const atmosphere = createAtmosphere(options), feed = createWeatherFeed(options.weather);
  let observation: WeatherObservation | null | undefined, weather: WeatherState = CLEAR_STATE, disposed = false;
  return {
    atmosphere, feed,
    update(frame: Omit<AtmosphereFrame, 'weather'>): void {
      if (disposed) return;
      const changed = activateSceneAtmosphere(atmosphere), next = feed.observation(frame.timeMs);
      if (next !== observation || changed) { observation = next; weather = { ...weatherState(next) }; }
      options.world.follow(frame.camera);
      atmosphere.update({ ...frame, weather });
    },
    status(timeMs: number, timeNote = ''): string {
      const sky = atmosphere.state();
      return sky ? ` · ${describeSun(sky.sun.elevationDeg)}${timeNote} · ${feed.status(timeMs)}` : '';
    },
    dispose(): void {
      if (disposed) return; disposed = true;
      feed.dispose(); atmosphere.dispose();
      if (active === atmosphere) active = null;
    },
  };
}
export type SceneWeather = ReturnType<typeof createSceneWeather>;

/** The Waverley model's own fixed lights (waverley-scene.ts adds them unless its caller lights the scene): what shows under ?sky=ref,
 * ?bare=1 or the Node tests. createWaverleyWeather hides them while the daylight rig lights the scene, and shows them again on dispose. */
export function addWaverleyLights(group: THREE.Group): void {
  const hemisphere = new THREE.HemisphereLight(0xd8e6f5, 0x7a7566, 2.1), sun = new THREE.DirectionalLight(0xfff0d9, 2.4);
  sun.position.set(-300, 600, 250); group.add(hemisphere, sun);
}

/**
 * The Balmoral's windows (waverley-frontage-balmoral.ts `balmoralFacadeTexture`): the facade's map is a bay (4.2 m) to a unit along the wall and 43.5 m up it, from 18 m under the street to the main
 * cornice 25.5 m over it, with one window to a bay in each storey: the arched ground floor, a mezzanine, the first-floor band at 8.2 to 8.6 m, then windows with their sills at 9.2, 13.0, 16.7 and
 * 20.3 m over the street, 2.6, 2.45, 2.1 and 1.9 m tall and 1.7 to 1.32 m wide (wave 39), and the plain storeys of the station side under the street. The grid is those four storeys, in cells 3.65 m tall that begin
 * at 8.7 m over the street (`shift`: 26.7 m from the map's foot, in cells), so each window is wholly in a cell of its own, the glass a rectangle (`rect`) every one of the four lies within 0.2 m of; the
 * ground floor, the mezzanine, the station side and the frieze are not lit (`rows`: the cells 0 to 3). The legacy grid lights a third of the windows; the detailed scene supplies a higher room share,
 * irregularly across the bays with warm, cool and dark rooms. Floors have 12 in a hundred dark and a tenth of rooms cool white. ASSUMED: the share, the dark floors and the cool tenth, and the grid, which holds the texture's rows as
 * they are (tests/station-weather.test.ts holds the levels to waverley-frontage-balmoral.ts's own). The grid counts the metres of the facade's cell by the texture's, not by the wall's length.
 */
export const BALMORAL_WINDOWS = {
  tile: [4.2, 43.5],
  grid: { cell: [4.2, 3.65], shift: [0, -26.7 / 3.65], rows: [0, 4], rect: [0.32, 0.68, 0.17, 0.77], mode: [0.33, 0, 0.12, 0.1] },
} as const;

/**
 * Round seven (night lighting): what the Scottish scene lights after dark, done here, by mesh name, and not in waverley-city.ts and waverley-frontage.ts, which own the meshes. The city blocks' windows
 * (materials.ts `litWalls`: the walls' UVs are metres and their vertex colour a number to each building), the Balmoral's windows (`BALMORAL_WINDOWS`), its body and tower floodlit from their feet and its
 * clock dials glowing (lighting.ts `FLOOD`). Waverley-night.ts adds the tower's cornice and clock-stage washes. By day nothing changes.
 * The function returned puts every material back as it was, the last patch first.
 */
export function lightWaverleyNight(scene: THREE.Object3D,hotelWindowShare:number=BALMORAL_WINDOWS.grid.mode[0]): () => void {
  const undo: (() => void)[] = [];
  const material = (name: string): THREE.MeshLambertMaterial | null => {
    const mesh = scene.getObjectByName(name) as THREE.Mesh | undefined;
    return mesh?.isMesh && (mesh.material as THREE.MeshLambertMaterial).isMeshLambertMaterial ? mesh.material as THREE.MeshLambertMaterial : null;
  };
  const flood = (name: string, ...numbers: [number, number, number, number?]): void => {
    const m = material(name);
    if (!m) return;
    const before = m.defines;
    floodLit(m, ...numbers);
    m.needsUpdate = true;
    undo.push(() => { m.defines = before; m.needsUpdate = true; });
  };
  const walls = material('waverley-building-walls');
  if (walls) undo.push(litWalls(walls, WAVERLEY_WALL_TILE, WAVERLEY_WALL_WINDOWS));
  const hotel = material('waverley-balmoral-facade');
  if (hotel) undo.push(litWalls(hotel, BALMORAL_WINDOWS.tile, {...BALMORAL_WINDOWS.grid,mode:[hotelWindowShare,0,0.12,0.1]}));
  // the hotel's stone, the body and the tower (waverley-frontage.ts names), each lit from the lowest point of its mesh (ASSUMED: the lamps stand where the ground is under it), and dim: the photograph's
  // storeys between the lit bands are a dark warm masonry, (43, 29, 24) at the median, and the tower's shaft is darker than the sky (the render's first, at 0.25 and 0.16 of the body's, was a flat tan of
  // (88, 74, 55) and (80, 67, 51)). What is bright in the photograph is the gables and the cornice, which this mesh does not hold (waverley-frontage-structure, with the bridges' ribs: a flood that lit
  // them would light the bridges); the windows are `BALMORAL_WINDOWS`.
  for (const [name, strength] of [['waverley-balmoral-facade', 0.08], ['waverley-balmoral-tower', 0.02]] as const) {
    const mesh = scene.getObjectByName(name);
    if (mesh) flood(name, strength, 30, 0.5, new THREE.Box3().setFromObject(mesh).min.y);
  }
  flood('waverley-balmoral-clock-dials', 1.5, 1, 1); // a dial is lit all over: no fall-off
  const dial = material('waverley-balmoral-clock-dials');
  if (dial?.defines) dial.defines.FLOOD_COLOUR = 'vec3( 1.0, 0.94, 0.8 )';
  return () => [...undo].reverse().forEach((u) => u());
}

/**
 * The haze of the Scottish scene's clear air (round seven, lighting; the W3 city element's C6, "distance haze consistent with the references"): the far plane of its fog, metres, nearer than London's
 * 2.6 km (core/daylight.ts `CLEAR_FOG`), so the Castle (1.2 km from Calton Hill: about half fogged here, two fifths at 2.6 km) and the Old Town's skyline recede toward the sky's colour. London's
 * haze is round five's (E1), tuned and pinned, and is not touched: this is an option of the Scottish scene's own atmosphere (atmosphere.ts `haze`). It is the lowest layer of the air: a camera above
 * 300 m (the landing view's 400 m) has the page's own fog, as it had, and the views from the ground and from Calton Hill have the haze. ASSUMED, all three numbers, judged by eye against R-wv3-c's
 * photographs of Calton Hill over Waverley (wv3-c-from-nelson-monument-over-waverley-2009.jpg: the Castle at 1.3 km keeps its stone and its shaded faces, a little veiled): at 1800 m the Castle went
 * to a pale blue ghost, at 2200 m it is veiled and still stone, and at the page's 2600 m it stood out almost as sharply as the near roofs.
 */
/**
 * Waverley wave 29 (C6, both city baselines, 47e0174d: "an even, saturated blue (105,147,205) in every day view"; R-wv3-a/-b/-c2 show a
 * pale sky, palest toward the horizon, and haze over the mid-city): the daylight veil (atmosphere.ts `Haze.sky`). MEASURED, R-wv3-a: the
 * sky about (210,244,254) overhead and (226,249,250) low, a pale cyan-white. ASSUMED: the tint (a pale blue-white about the colour's own
 * mean), the shares and the sun band. Perth keeps the rig's sky (PERTH_HAZE sets none).
 */
export const WAVERLEY_SKY_HAZE = { tint: [1.14, 1.2, 1.24], horizon: .78, zenith: .4, fog: .75, day: [2, 12] } as const; // own capture g1: .62/.3/.5 left the sky (125,158,201) overhead and the mid-city haze faint
export const WAVERLEY_HAZE = { far: 2200, fade: [100, 300], sky: WAVERLEY_SKY_HAZE } as const;

/**
 * The Scottish scene's street lamps (waverley-lamps.ts, a lazy chunk of its own: London's page never loads it). They arrive a moment after the scene, are lit with the sky's lamp level (`setLevel`,
 * the level the windows and the platform lamps come on with) and go with the climate. A scene with no ground to stand them on, or a chunk that does not load, has none.
 */
function waverleyLamps(view: WaverleyView): NightLayer & { dispose(): void } {
  const terrain = view.model?.terrain as { heightAt?: (x: number, z: number) => number } | undefined;
  // A detailed station owns physical head positions. Lightweight model adapters
  // without fixtures retain the original street layer and its resource contract.
  const enhanced = !!view.scene.getObjectByName('waverley-roof')?.userData.platformLampHeads?.length;
  let layer: StreetLights | null = null;
  let level = 0;
  let gone = false;
  if (typeof terrain?.heightAt === 'function') {
    const heightAt = terrain.heightAt.bind(terrain);
    import('./waverley-lamps.ts').then((m) => m.loadWaverleyLamps(heightAt,enhanced,view.scene)).then((made) => {
      if (gone) { made.dispose(); return; }
      layer = made;
      view.scene.add(made.group);
      made.setLevel(level);
    }).catch((error: unknown) => console.warn('Waverley street lamps unavailable:', error));
  }
  return {
    setLevel(next) { level = next; layer?.setLevel(next); },
    dispose() {
      gone = true;
      layer?.group.removeFromParent();
      layer?.dispose();
      layer = null;
    },
  };
}

/** Attach the platform layer to its own scene, including the open fittings. */
export function addWaverleyPlatformLights(scene: THREE.Scene, rings: readonly (readonly Pt[])[]) {
  const fittings = scene.getObjectByName('waverley-roof')?.userData;
  const heads = fittings?.platformLampHeads as number[] | undefined;
  const open = fittings?.openPlatformLamps as OpenPlatformLamp[] | undefined;
  const platforms = createPlatformLamps(heads ?? [],rings,WAVERLEY_LEVELS.platform,'wv',true,open);
  platforms.group.name='waverley-platform-lamps'; scene.add(platforms.group);
  w54PoolDecals(platforms.group); // wave 54: the pendants' pool decals tighter (waverley-platnight-w54.ts W54_DECK.decal)
  const unregister = registerLights(scene, platforms.sources);
  return { ...platforms, dispose() { unregister(); platforms.dispose(); } };
}

/** Attach the same world/atmosphere builder to the lazy Scottish scene, with its own origin. */
export function createWaverleyWeather(view: WaverleyView, weather: WeatherFeedOptions): SceneWeather {
  if (view.placeholder || !view.geometry) throw new Error('Waverley weather requires a built geographic scene');
  const detailed = !!view.scene.getObjectByName('waverley-roof')?.userData.platformLampHeads?.length;
  return remoteSceneWeather(view, weather, WAVERLEY_HAZE, sky => {
    const night = lightWaverleyNight(view.scene,detailed ? .60 : undefined), lamps = waverleyLamps(view), glow = createWaverleyGlow(view.scene, sky);
    const data = view.geometry!;
    const platforms = addWaverleyPlatformLights(view.scene,data.platforms.map(p=>p.path));
    return { setLevel: (level: number) => {lamps.setLevel(level);platforms.setLevel(level);glow.setLevel(level);},
      dispose: () => { glow.dispose(); night(); lamps.dispose(); platforms.dispose(); } };
  }, undefined, [0,6], detailed ? [.215,.185,.16] : undefined);
}

/**
 * Perth's haze (W3 city, C6, 2026-11-10; round 9 by Arthur's leave, 2026-11-10): Waverley's near the ground (WAVERLEY_HAZE: the Tay views
 * look under a kilometre across the river), but clear air of its own, PERTH_CLEAR_AIR m, above it (WAVERLEY_HAZE.fade, 100-300 m up:
 * the Kinnoull summit eye at 213 m takes 0.59 of it, a far plane of about 15 km; the cliff eye at 172 m about 8.7 km). R-pt3-a (England_and_Scotland_155.jpg, from Kinnoull Hill): the town
 * and the Tay 2-3 km off keep their colour, the fields beyond softening by 6-8 km, and only the hills about 20 km off go blue. The fog
 * is linear from 100 m (CLEAR_FOG.near), so a 15 km far plane leaves the town at 2.4 km about 15% hazed, fields at 6 km about 40%,
 * and the hills past 15 km lost in blue. Round 8 had 7 km: from the summit the far plane was about 5 km and the town 46% hazed, a flat
 * grey band (round-8 score, C2). The fade stays Waverley's, so mist and rain keep their own range. ASSUMED, judged by eye against 155.
 */
export const PERTH_CLEAR_AIR = 24_000;
export const PERTH_HAZE = { far: WAVERLEY_HAZE.far, fade: WAVERLEY_HAZE.fade, clear: PERTH_CLEAR_AIR, weatherFar: PERTH_CLEAR_AIR, fogNear:20 } as const;
/** Perth's cloned city materials retain their facade maps but not the palette's
 * compile hooks. Use the existing lit-window grid on those exact textured bays. */
export function lightPerthNight(scene: THREE.Object3D): () => void {
  const undo: (() => void)[] = [];
  for (const name of ['perth-city-walls','perth-west-walls']) {
    const mesh = scene.getObjectByName(name) as THREE.Mesh | undefined;
    const material = mesh?.material as THREE.MeshLambertMaterial | undefined;
    if (material?.isMeshLambertMaterial) undo.push(litWalls(material,[3,3.6],{cell:[3,3.6],rect:FACADE_GLASS.stone}));
  }
  return () => undo.reverse().forEach(f => f());
}
/** Perth's sky and weather at its own origin, including its model-owned lamps. */
export function createPerthWeather(view: WaverleyView, weather: WeatherFeedOptions): SceneWeather {
  if (view.placeholder || !view.geometry) throw new Error('Perth weather requires a built geographic scene');
  return remoteSceneWeather(view, weather, PERTH_HAZE, () => {
    const undo = lightPerthNight(view.scene);
    return {
      setLevel: level => view.model?.night?.setLevel(level),
      dispose: () => { view.model?.night?.setLevel(0); undo(); },
    };
  }, [0, 6]); // Perth's outdoor lamps stay off through rainy and snowy daylight.
}

/** The daylight rig and the weather on a remote station scene, at its own origin; `night` adds the scene's own lamps once the climate exists. */
function remoteSceneWeather(view: WaverleyView, weather: WeatherFeedOptions, haze: Haze,
  night: (sky: THREE.Mesh) => { setLevel(level: number): void; dispose(): void }, lampSunGate?: readonly [number, number], layerSunGate?: readonly [number, number], cityFogTint?: Rgb): SceneWeather {
  if (!view.geometry) throw new Error('remote weather requires a built geographic scene');
  const scene = view.scene, original = new Set(scene.children), lights = new Map<THREE.Light, boolean>();
  scene.traverse(o => { if (o instanceof THREE.Light) { lights.set(o, o.visible); o.visible = false; } });
  const background = scene.background, fog = scene.fog;
  const world = addWorld(scene, { grid: false });
  // The existing Scottish mesh owns the terrain; the world draws only outside it.
  const terrain = view.model?.terrain as { extent?: Extent } | undefined;
  const points = view.geometry.platforms.flatMap(p => p.path);
  // ASSUMED fallback context margin (100 m) only for model adapters without terrain metadata.
  const extent = terrain?.extent ?? { x0: Math.min(...points.map(p => p[0])) - 100, x1: Math.max(...points.map(p => p[0])) + 100,
    z0: Math.min(...points.map(p => p[1])) - 100, z1: Math.max(...points.map(p => p[1])) + 100 };
  // drawn ground beyond the terrain's extent (Perth's east patch) is carved out too
  world.carve(extent, (view.model as { terrainMore?: Extent[] } | undefined)?.terrainMore ?? []);
  const climate = createSceneWeather({ scene, world, sites: null, location: view.geometry.origin, haze, lampSunGate, cityFogTint, litFogCloud:!!cityFogTint, weather: { ...weather, location: view.geometry.origin } });
  const owned = scene.children.filter(o => !original.has(o));
  const lamps = night(world.sky);
  let disposed = false;
  return { ...climate,
    update(frame: Parameters<SceneWeather['update']>[0]): void {
      climate.update(frame);
      const sky = climate.atmosphere.state(); // none until the climate has run once (a climate that has ended before it ran never will)
      if (sky) lamps.setLevel(sky.rig.lampLevel * (layerSunGate ? 1-smoothstep(...layerSunGate,sky.sun.elevationDeg) : 1));
    },
    dispose(): void {
      if (disposed) return; disposed = true;
      lamps.dispose();
      climate.dispose();
      // Atmosphere owns its precip/sprites; world owns its dome and ground. Do not
      // sweep model/shared materials or the global shader-uniform textures.
      for (const object of owned) {
        if (object === world.sky || object.name === 'ground-outside-terrain') {
          const mesh = object as THREE.Mesh; mesh.geometry.dispose();
          for (const material of Array.isArray(mesh.material) ? mesh.material : [mesh.material]) material.dispose();
        }
        object.removeFromParent();
      }
      for (const [light, visible] of lights) light.visible = visible;
      scene.background = background; scene.fog = fog;
    } };
}
