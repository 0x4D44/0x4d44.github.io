// Existing station fittings share Perth's bounded pools, masked floor,
// continuous wet reflections and fog scatter. No new lighting rig or ambient fill.
import * as THREE from 'three';
import type { LightSource } from '../../core/light-sources.ts';
import { downlight, roadLight } from './light-source-adapters.ts';
import type { Pt } from '../../core/geo.ts';
import { poolFloorMap } from './pool-floor.ts';
import { LAMP_KIND } from '../../core/streetlights.ts';
import type { LampSpot } from '../../core/streetlights.ts';
import { createStreetLights, headOf, LAMP_LIGHT, MAST_STRIP } from './streetlights.ts';
import { LAMP_MIRROR_PROJECT_GLSL } from './lamp-wet-surface.ts';
import type { LampWetSurface } from './lamp-wet-surface.ts';
import { COVER_GLSL, coverUniforms } from './cover.ts';
import type { StreetLights, StreetLightOptions } from './streetlights.ts';
import { surfaceUniforms } from './atmosphere.ts';
import { windowNight } from './materials.ts';
import { smoothstep } from '../../core/daylight.ts';
import { SHED_POOL } from './kx-shed-pools.ts';

export interface OpenPlatformLamp extends LampSpot {
  /** Longitudinal and lateral half-extents of the diffuse beam, metres. */
  reach: number;
  width: number;
}

/** Bake the open fittings' diffuse footprints into a small world-space map.
 * The paving clips the light at platform edges and serves as the wet
 * receiver, with the same mirror projection as the pendant reflections. */
export function lightOpenPlatformPaving(material: THREE.MeshLambertMaterial, spots: readonly OpenPlatformLamp[]): THREE.DataTexture | undefined {
  if (!spots.length) return;
  const cell = .375;
  const bounds = (axis: 'x' | 'z', sign: number) =>
    Math.ceil(Math.max(...spots.map(s => sign * s[axis] + 1.12 * s.reach)) / cell) * cell + cell;
  const x0 = -bounds('x',-1), z0 = -bounds('z',-1);
  const nx = Math.round((bounds('x',1) - x0) / cell), nz = Math.round((bounds('z',1) - z0) / cell);
  const energy = new Float32Array(nx * nz * 4);
  for (const s of spots) {
    const tint = new THREE.Color(LAMP_LIGHT[s.kind].pool);
    const cos = Math.cos(s.yaw), sin = Math.sin(s.yaw);
    const phase = s.x * 0.73 + s.z * 0.43;
    for (let j = 0; j < nz; j++) for (let i = 0; i < nx; i++) {
      const dx = x0 + (i + .5) * cell - s.x, dz = z0 + (j + .5) * cell - s.z;
      if (Math.abs(dx) > 1.12 * s.reach || Math.abs(dz) > 1.12 * s.reach) continue;
      const u = (dx * cos - dz * sin) / s.reach, v = (dx * sin + dz * cos) / s.width;
      // Offset and bend each beam differently before blending into the flags.
      const r = Math.hypot(u + .10 * Math.sin(3.8*v + phase), v + .12 * Math.cos(4.2*u - phase));
      if (r >= 1) continue;
      const flags = .95 + .05 * Math.sin(2.7*dx + 1.4*dz + phase) * Math.sin(1.9*dz - 1.6*dx);
      const beam = Math.exp(-3.75*r*r) * (1-smoothstep(.72,1,r)) * flags;
      const n = (j * nx + i) * 4;
      energy[n] += beam * tint.r;
      energy[n + 1] += beam * tint.g;
      energy[n + 2] += beam * tint.b;
    }
  }
  const bytes = Uint8Array.from(energy, value => Math.round(255 * Math.min(1,value)));
  const map = new THREE.DataTexture(bytes,nx,nz);
  map.minFilter = map.magFilter = THREE.LinearFilter;
  map.needsUpdate = true;
  const rect = new THREE.Vector4(x0,z0,1/(nx*cell),1/(nz*cell));
  const heads = spots.map(s => new THREE.Vector4(s.x,s.y,s.z,s.height));
  const streakColors = spots.map(s => new THREE.Color(LAMP_LIGHT[s.kind].halo));
  const before = material.onBeforeCompile, key = material.customProgramCacheKey();
  material.onBeforeCompile = (shader,renderer) => {
    before.call(material,shader,renderer);
    Object.assign(shader.uniforms, coverUniforms, { uOpenPlatformMap: { value: map }, uOpenPlatformRect: { value: rect },
      uOpenPlatformHeads: { value: heads }, uOpenPlatformStreakColors: { value: streakColors },
      uOpenPlatformNight: windowNight, uOpenPlatformWet: surfaceUniforms.wet, uOpenPlatformFog: surfaceUniforms.fog,
      uOpenPlatformSnow: surfaceUniforms.snowCover });
    const cover = shader.fragmentShader.includes('float coverGroundAt') ? '' : COVER_GLSL;
    shader.fragmentShader = shader.fragmentShader
      .replace('#include <common>', `#include <common>
uniform sampler2D uOpenPlatformMap;
uniform vec4 uOpenPlatformRect;
uniform float uOpenPlatformNight, uOpenPlatformWet, uOpenPlatformFog, uOpenPlatformSnow;
uniform vec4 uOpenPlatformHeads[${heads.length}];
uniform vec3 uOpenPlatformStreakColors[${heads.length}];
${cover}
// open-platform-reflection-functions-begin
float platformWetStreak(vec3 world, vec4 fixture) {
  vec3 lampBase = fixture.xyz;
  vec2 delta = world.xz - lampBase.xz;
  if (dot(delta,delta) > 576.0) return 0.0;
  vec3 lampNormal = vec3(0.0,1.0,0.0);
  vec3 lampHead = lampBase + fixture.w * lampNormal;
  vec3 reflectionCentre;
  ${LAMP_MIRROR_PROJECT_GLSL}
  vec2 mirrorRun = reflectionCentre.xz - lampBase.xz;
  float run = length(mirrorRun);
  if (reflectionValid < 0.5 || run < 0.01) return 0.0;
  vec2 axis = mirrorRun / run;
  float along = dot(delta,axis);
  float end = min(22.0,run+2.5);
  if (along < -1.5 || along > end) return 0.0;
  float across = dot(delta,vec2(axis.y,-axis.x));
  float seed = dot(lampBase.xz,vec2(0.37,0.73));
  float width = mix(0.65,0.35,smoothstep(0.0,end,along));
  float crossfall = (across-0.12*sin(0.85*along+seed))/width;
  float segments = 0.65 + 0.35*sin(1.5*along+seed)*sin(0.53*along-seed);
  return smoothstep(-1.5,2.0,along) * (1.0-smoothstep(0.45*end,end,along))
    * exp(-crossfall*crossfall) * segments * (1.0-smoothstep(135.0,245.0,length(cameraPosition-lampBase)));
}
// open-platform-reflection-functions-end`)
      .replace('#include <lights_fragment_end>', `#include <lights_fragment_end>
// open-platform-paving-begin
if (uOpenPlatformNight > 0.003) {
  vec3 platformWorld = cameraPosition - vViewPosition * mat3(viewMatrix);
  vec2 platformUV = (platformWorld.xz - uOpenPlatformRect.xy) * uOpenPlatformRect.zw;
  vec3 openPlatformLight = texture2D(uOpenPlatformMap, platformUV).rgb;
  float openPlatformLevel = uOpenPlatformNight * (1.0 - 0.38 * uOpenPlatformWet) * (1.0 - 0.55 * uOpenPlatformFog);
  totalEmissiveRadiance += 0.26 * openPlatformLevel * openPlatformLight * mix(vec3(0.35),diffuseColor.rgb,0.82);
}
// open-platform-paving-end
// open-platform-reflection-begin
if (uOpenPlatformNight > 0.003 && uOpenPlatformWet > 0.45 && uOpenPlatformSnow < 0.20) {
  vec3 platformWorld = cameraPosition - vViewPosition * mat3(viewMatrix);
  vec2 wetUV = (platformWorld.xz - uOpenPlatformRect.xy) * uOpenPlatformRect.zw;
  vec2 margin = 22.0 * uOpenPlatformRect.zw;
  if (wetUV.x >= -margin.x && wetUV.x <= 1.0+margin.x && wetUV.y >= -margin.y && wetUV.y <= 1.0+margin.y) {
    float streakLevel = uOpenPlatformNight * smoothstep(0.45,0.85,uOpenPlatformWet)
      * (1.0-smoothstep(0.02,0.20,uOpenPlatformSnow)) * (1.0-0.55*uOpenPlatformFog)
      * (1.0-coverGroundAt(platformWorld));
    if (streakLevel > 0.0) {
      vec3 streak = vec3(0.0);
      ${spots.map((_,i) => `streak += uOpenPlatformStreakColors[${i}] * platformWetStreak(platformWorld,uOpenPlatformHeads[${i}]);`).join('\n      ')}
      totalEmissiveRadiance += 0.115 * streakLevel * streak;
    }
  }
}
// open-platform-reflection-end`);
  };
  material.customProgramCacheKey = () => key + '+open-platform-paving-' + heads.length;
  return map;
}


/** Waverley wave 6 (station baseline f3cf4cb2: a bluish-white hot spot round the pendant under the footbridge in wv-footbridge-p11): the
 *  pendants' halos take their opal globes' warm white (waverley-furniture.ts WAVERLEY_GLOBE_GLOW, about 1, 0.84, 0.61), not the LED-4000
 *  legacy halo's 0xcfe4ff; nearly the same luma. The registry keeps the heads LED-4000. ASSUMED. Wave 6 pass 3 (w6 fit-out p1 score: a hard
 *  clipped white crescent at the lower edge of the globe over each head, wv-footbridge-p11 555-595, 110-130): the pendants draw no lens
 *  core; the lit globe (waverley-furniture.ts globeMaterial) is the source the eye sees. The open platform lamps keep theirs. */
export const WV_PENDANT_HALO = 0xffe0b8;
/** Wave 6 pass 3: the pendants' halos drawn this far (m) toward the eye, past the 0.17 m globe round the head, which cut a hard clipped
 *  crescent out of the halo's peak (the lens core's removal left it). ASSUMED. */
export const WV_PENDANT_HALO_EYE = .45;
/** ... and its centre left open over the globe (its 0.17 m radius in the 3.2 m halo, about 0.11 of the halo's radius): drawn in front at
 *  full strength the halo blew the globe out white (pass-3b capture: 1,080 px at luma >= 250 in wv-platform-5-west 980-1080, 120-230). ASSUMED. */
export const WV_PENDANT_HALO_HOLE = .4;
/** ... centred on the globe: the head (the pool's, deck + 4.08 m) is 0.11 m under the globe's centre (waverley-furniture.ts: globeBottom 4.0
 *  + WAVERLEY_GLOBE.equator 0.19), and the off-centre hole of pass 3c left the globe's top blown out. Pass 3d: the hole 0.11 -> 0.4 of the
 *  drawn halo (MEASURED in the pass-3c capture: 0.11 opened only about 0.08 m), so the halo is nil out past the globe's limb. */
export const WV_PENDANT_HALO_LIFT = .11;
/** Wave 25 (station baselines 023634bf, s2 section 4: "wv-platform-5-west night: grey halo discs around the pendants", x 1000-1060,
 *  y 140-195, MEASURED there: a ring of about 65-80 luma round the dark shade over the roof's 35-45, its edge hard where the girders
 *  clip it): in clear air the platform lamps' halos are drawn at this share of their strength, so each reads as a faint soft glow round
 *  its globe, not a disc: the halos' opacity, set with the lamp level, so the shader text (and the day receipts) is unchanged. The fog
 *  halo (a separate material, night-lighting round 13's widened scatter) keeps the full opacity. ASSUMED. */
export const WV_HALO_CLEAR_GAIN = .3;
/** Wave 38 (both 37a7706a station baselines, night: "the deck is a fairly flat, cold white wash with weak pools", wv-platform-11-east
 *  x 0-1280 y 500-800, wv-platform-5-west x 500-1280 y 440-800): the pendants' floor decals in their own warm colour, the halo's
 *  (WV_PENDANT_HALO), in place of the 4000 K LED white; an instance colour, so no shader text changes. ASSUMED. */
export const WV_POOL_TINT = WV_PENDANT_HALO;

/** The KX decals' ceiling: SHED_POOL.tint's red is full, so at 0.2 its peak would land a Float32 step over the 0.2 bound. */
const KX_POOL_CEILING = .199;

/** Heads are the same positions used by the visible fittings/pendants, metres. `poolReach[i]`, where given, is head i's pool radius in place of
 * 0.6 x the spacing to its nearest neighbour: the KX shed's rows give their own (night.ts `shedReach`), as two rows over one island
 * (platforms 0 and 1) stand nearer each other than the lights along either. `poolGain[i]`, where given, is head i's pool decal's alpha gain (the shed's: kx-shed-pools.ts).
 * At KX every pool decal takes the shed floor's warm white (SHED_POOL.tint), so the open platform ends' pools match the shed's (B7: in the LED-4000
 * legacy colour they read cool grey beside it); the heads stay LED-4000 in the registry and their halos keep that kind's colour. */
export function createPlatformLamps(heads: readonly number[], rings: readonly (readonly Pt[])[], floorY: number, station:'kx'|'wv'='kx', fogAir=false, open: readonly OpenPlatformLamp[] = [], poolReach: readonly (number | undefined)[] = [], poolGain: readonly (number | undefined)[] = []): StreetLights & { radii: readonly number[]; sources: readonly LightSource[] } {
  const spots: LampSpot[] = [];
  for (let i=0;i<heads.length;i+=3) spots.push({x:heads[i]!,y:floorY,z:heads[i+2]!,height:heads[i+1]!-floorY,yaw:0,kind:LAMP_KIND.cool,slope:[0,0]});
  const radii = spots.map((s,i) => {
    if (poolReach[i] !== undefined) return poolReach[i]!;
    let spacing = Infinity;
    spots.forEach((q,j) => { const d=Math.hypot(s.x-q.x,s.z-q.z); if(i!==j && d>3) spacing=Math.min(spacing,d); });
    return station==='kx'?Math.min(10,.6*spacing):Math.min(8,.58*spacing);
  });
  // The floor map covers the pools themselves, not every platform in the data (St Pancras, the Underground).
  const reach = spots.map((s,i) => [s.x-radii[i]!,s.z-radii[i]!,s.x+radii[i]!,s.z+radii[i]!]);
  const floor = poolFloorMap(rings, spots.length ? [Math.min(...reach.map(r=>r[0]!)),Math.min(...reach.map(r=>r[1]!)),Math.max(...reach.map(r=>r[2]!)),Math.max(...reach.map(r=>r[3]!))] : undefined);
  const layer = createStreetLights([...spots,...open], {posts:false,headAt:s=>[s.x,s.y+s.height,s.z],fog:true,
    sourceCores: station === 'kx' ? 'kx-platform' : 'wv-platform',
    analyticPool:true,poolCeiling:station==='kx'?KX_POOL_CEILING:.20,poolTint:station==='kx'?SHED_POOL.tint:WV_POOL_TINT,poolAt:(_s,i)=>i<spots.length,poolGainAt:poolGain.length?(_s,i)=>poolGain[i]??1:undefined,poolFloor:floor,poolLiftAt:()=>.004,poolRadiusAt:(_s,i)=>radii[i]!,
    poolWeather:true,weatherEffects:true,enhancedFog:true,softFog:fogAir,boundedFog:fogAir?station:undefined,lightFog:station==='kx',suppressSnow:true,fogHaloSpread:station==='wv'?9:undefined,haloColorAt:station==='wv'?s=>spots.includes(s)?WV_PENDANT_HALO:undefined:undefined,sourceCoreAt:station==='wv'?s=>!spots.includes(s):undefined,haloTowardEye:station==='wv'?WV_PENDANT_HALO_EYE:undefined,haloHole:station==='wv'?WV_PENDANT_HALO_HOLE:undefined,haloLift:station==='wv'?WV_PENDANT_HALO_LIFT:undefined,haloClearGain:station==='wv'?WV_HALO_CLEAR_GAIN:undefined,haloSize:3.2,coreSize:1.5,reflectionReach:8,poolFocus:station==='kx'?1.4:undefined});
  layer.group.name='station-platform-lamps';
  const sources = station === 'wv' ? [
    ...spots.map((s, i) => downlight('wv', 'pendant', i, [s.x, s.y + s.height, s.z], s.y, 'led-4000', 4000, 60, radii[i]!, 'under-roof')),
    ...open.map((s, i) => roadLight('wv', `wv/open-platform/${i}`, s, [s.x, s.y + s.height, s.z],
      { lumens: 6000, throwM: s.reach, spreadM: s.width, tags: ['platform', 'open-platform'] })),
  ] : [];
  return {...layer,radii,sources,dispose(){layer.dispose();floor?.map.dispose();layer.group.removeFromParent();}};
}

/** Nearby urban heads only: no reflective quads over the wider countryside.
 * Existing inferred street positions and sodium/LED kinds are retained. */
export function urbanLampOptions(surface?:LampWetSurface): StreetLightOptions {
  return {fog:true,enhancedFog:true,mastHaze:true,suppressSnow:true,coreTint:true,sourceCores:'street',analyticPool:true,poolCeiling:.20,poolFocus:1.4,poolSurface:surface,poolWeather:true,weatherEffects:true,coreSize:1.5,haloSize:2.6,haloScaleAt:s=>s.mast?2:1,reflectionReach:96,reflectionSurface:surface,reflectionBroken:true,
    headAt:s=>s.mast?[s.x,s.y+(MAST_STRIP[0]+MAST_STRIP[1])/2,s.z]:headOf(s),
    poolRadiusAt:()=>8,
    poolSizeAt:s=>s.mast?[12,2.8]:undefined,
    poolLineAt:s=>!!s.mast,
    reflectionAt:s=>Math.hypot(s.x,s.z)<650};
}
