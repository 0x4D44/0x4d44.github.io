// Waverley's own luminous glazing and architectural floodlights. Existing
// geometry and materials only.
import {waverleyW43RampNight,waverleyW43TrackbedNight} from './waverley-ramps-w43.ts';
import {waverleyW45HallWindowsGlsl,waverleyW45StripGlsl} from './waverley-stationnight-w45.ts'; // wave 45: the hall's night windows, the strip's night level
import {w44GuideNight,waverleyW44GuideNight} from './waverley-deck-w44.ts'; // wave 44: the guidance strip's night hue (item 1)
import { cragReliefNight } from './waverley-w35-crag.ts';
import { waverleyW36MoundFall, waverleyW36NightGlsl } from './waverley-w36-tracks.ts';
import { w36HallDay } from './waverley-w36-hall.ts';
import { WAVERLEY_W39_WALLS } from './waverley-w39-hall.ts';
import { w43OrnBand } from './waverley-hall-w43.ts';
import { parapetNightW34 } from './waverley-bridges-w34.ts';
import { girderNightW39 } from './waverley-wbridge-w39.ts';
import { MALL_WINDOW_VERTEX_W40, mallWindowsNightW40 } from './waverley-wbridge-w40.ts';
import * as THREE from 'three';
import { surfaceUniforms } from './atmosphere.ts';
import { FACADE_GLASS, rgb, type WallGrid } from './materials.ts';
import type { NightLayer } from './night.ts';
import { BALMORAL_NIGHT_36 } from './waverley-frontage-w36.ts';
import { balmoralNight37, shop37 } from './waverley-frontage-w37.ts';
import { balmoralNight38 } from './waverley-frontage-w38.ts';
import { mansardNight52, STACK_POT_52 } from './waverley-mansardnight-w52.ts';
import { BALMORAL_BOW_SLATE, BALMORAL_COLOURS, BALMORAL_LEAD_GREY, BALMORAL_LEAD_NIGHT, BALMORAL_LEVELS, BALMORAL_NIGHT_26, BALMORAL_NIGHT_27, BALMORAL_NIGHT_35 } from './waverley-frontage-balmoral.ts';
import { NB_LAMP_HEADS } from './waverley-bridge-lamps.ts';
import { STEPS_COLOURS } from './waverley-frontage-steps.ts';
import { NORTH_BRIDGE, WAVERLEY_BRIDGE_LAMPS, WAVERLEY_BRIDGE_SHADE, WAVERLEY_REAR_COLUMN_NIGHT } from './waverley-frontage-bridges.ts';
/** Wave 6: the warm patch each Waverley Bridge deck lamp lays on the parapet's outward face at night (ASSUMED). */
// wave 10 (F4 night, frontage baseline 9ae434f3: from the Mound the deck edge read a flat grey-lavender wash, no lamp pools, y 425-470):
// gain 0.06 -> 0.12 and reach 4 -> 5 m, still amber and still nothing between the lamps (ASSUMED, tuned from captures)
// `innerReach`: the deck-side faces stand under the lamp heads, so their pool spreads wider (6 m); `moon`: inside a pool the moon and sky
// light on the stone falls by up to this share, so the core reads lamp-amber rather than amber over lavender (pink).
// wave 11 (F4 night, frontage baseline 50760dd3: from the Mound the patches merged into a pale pinkish band, x 600-1000, y 430-455, not
// discrete pools; wv-waverley-bridge-east's foreground parapet had none): reach 5 -> 3.2 m, gain 0.12 -> 0.16 and a more amber tone, so each
// pool is a tighter warm core; and the parapet's deck-side faces, `inner` m over the deck at the lamp (from just over the deck to the
// coping), take the same pool (ASSUMED, tuned from captures). Night program only.
// Fix (p2 fix capture: a thin blue line along the plinth's foot through the warm deck in wv-waverley-bridge-east): the band is taken from
// the deck's height at the lamp, but the deck grades about 0.012 m a metre, so 6 m off the plinth's foot fell under it; the band now runs
// 0.25 m under to 1.15 m over (was -0.05 to 1.0), still clear of the girders and of anything over the 0.95 m parapet's coping.
// wave 28 (F4/F6 night, frontage baseline b415d3d0 s1: wv-waverley-bridge-east's near parapet, x 0-640 y 440-800, a flat lavender-grey
// wash, 67,68,84, with no lamp pool): the deck-side pool `innerGain` times as strong (its core held at the old peak by the pool's cap), so
// it reads from the lamp behind the eye and falls off along the parapet, still nothing between lamps (ASSUMED, tuned from captures)
// wave 29 (F4/F6 night, frontage baseline 47e0174d s1: that near parapet, x 0-500 y 500-800, still a flat lavender-grey 84,76,84 with no
// pool gradient): the deck-side pool reaches `innerReach` 6.4 m (was 6; the most that still leaves nothing half way to the next lamp,
// the wave-11 rule) at `innerGain` 2.5 (was 2), so the warm falls off along the parapet away from the lamp behind the eye over about
// 11 m, and the moon's share falls with it (own p1 at 8 m read the gradient but lit the parapet between lamps; ASSUMED, tuned)
// wave 32 (F4 night, both frontage baselines 8c4c42f5: the Mound view's parapet an even pinkish wash, x 205-1280 y 425-445): the
// deck-side pool lit the outward elevation's unleaned shade strips too (every panel's top and north frame, 6.4 m round each lamp at
// 2.5 times), so it now skips faces turned outward from the deck (the normal against the lamp's outward direction, over 0.5); the outward pool a tighter
// core (`reach` 2.8, was 3.2), amber (was 1.0,0.5,0.15, pink over the moonlit stone) and the moon's share in it cut further (`moon`
// 0.8, was 0.5), so each lamp reads as a warm pool falling off into the moonlit stone. ASSUMED, tuned from captures.
export const WAVERLEY_BRIDGE_PARAPET = { reach: 2.8, gain: 0.16, colour: [1.0, 0.58, 0.22], inner: [-0.25, 1.15], innerReach: 6.4, moon: 0.8, innerGain: 2.5 } as const;// p1 fix pass 2: br6 patches peaked at 127,109,108 (base 51,62,85), too bright and pink
import { WAVERLEY_W7_IRON_NIGHT ,w39ValanceNight,WAVERLEY_W8_GUIDE, WAVERLEY_W8_GUIDE_MESH, WAVERLEY_W28_TRACKBED, WAVERLEY_W29_PLATFORMS} from './waverley-station-structure.ts';
import { WAVERLEY_CLUSTER_POOL, WAVERLEY_TRAY_NIGHT } from './waverley-furniture.ts';
import { w39PlatformsNight } from './waverley-w39-platforms.ts';
import { w40PlatformsNight } from './waverley-platforms-w40.ts';
import { w38FloorNight, w38MoundFill, w38MoundPool, w38PavingNight, w38PoolTint, WAVERLEY_W38_NIGHT } from './waverley-w38-night.ts';
import { castleWallPools } from './waverley-w39-castle.ts';
import { w38FrontsNight } from './waverley-w34-fronts.ts';
import { WAVERLEY_LEVELS } from './waverley-mesh.ts';
import { wallNightW42 } from './waverley-wall-w42.ts';
import { BALMORAL_W55, balmoralNightHeightW55 } from './waverley-balmoral-w55.ts';
import { roofGablesW42 } from './waverley-balmoral-w42.ts';
import { LAWN_NIGHT } from './waverley-city-ground.ts';
import { forecourtNight } from './waverley-forecourt-w40.ts'; // W40 F6 night: the east end's lamp pools
import { concourseCarvingNight } from './waverley-station-block.ts';
import { bookingHallFrame, bookingHallLamps, bookingHallNightDomeTexture, bookingHallPendants, WAVERLEY_HALL, WAVERLEY_HALL_PAINT, WAVERLEY_W27_WALLS } from './waverley-booking-hall.ts';
import { WAVERLEY_ROOF_PROFILE, WAVERLEY_ROOF_TONES, WAVERLEY_STATION_SOLID, WAVERLEY_W25_RIDGE_LOUVRE, WAVERLEY_W29_UNDERSIDE_SKY, w38PierNight, w38RoofNightGlass } from './waverley-roof.ts';
import { w42WalkwayNight } from './waverley-roof-w42.ts';
import { w46WalkwayNight } from './waverley-gables-w46.ts';
import { w48SheetNightChunk } from './waverley-roofnight-w48.ts';
import { w49RoofGlassChunk, w49SheetChunk } from './waverley-roofglass-w49.ts';
import { w52RoofGlowChunk } from './waverley-roofglow-w52.ts';
import { waverleyW30CutDay, waverleyW35NightDeck } from './waverley-w30-sun.ts';
import { w38CaltonNight } from './waverley-w38-calton.ts';
import { w40GlassNight } from './waverley-calton-w40.ts';
import { nightW43 } from './waverley-night-w43.ts';
import { nightW44 } from './waverley-bridges-w44.ts';
import { nightW45 } from './waverley-bridges-w45.ts';
import { nightW45Castle } from './waverley-castle-night-w45.ts';
import { nightW55Castle } from './waverley-castle-w55.ts';
import { nightW46Front } from './waverley-frontnight-w46.ts';
import { nightW49Floodgrade } from './waverley-floodgrade-w49.ts';
import { nightW50Steps } from './waverley-balmoral-w50.ts';
import { nightW54Platnight } from './waverley-platnight-w54.ts';
import { nightW55Blue } from './waverley-nightblue-w55.ts';

/** The share of the roof underside's daylight glow left at full night (waverley-underside-night). ASSUMED: dark glass, a trace of sky. */
export const WAVERLEY_UNDERSIDE_NIGHT_GLOW = .1;
/** Wave 10 roof fix: the gable screens' glass light at full night (linear), the main glazing's underside tone there (32,35,44 sRGB in
 *  wv-roof-underside, MEASURED off the w10 roof p3 capture; 28,31,33 beside the gable in the fix p1 capture) less the little the
 *  screens' bars and lamps add. ASSUMED share. */
// Fix p2 (fix p1 capture: the gable glass still 51,55,67 against the glazing's 28,31,33 beside it, x 870-890 / 822-832, y 165-190):
// the paint's glow was the floor (faded above), and the glazing beside it is near neutral at night, so a greyer, darker tone.
export const WAVERLEY_GABLE_GLASS_NIGHT = [.011, .0125, .0145] as const;
/** Wave 11 (station baseline 50760dd3, S2 item 1: in wv-roof-underside night the gable screen measured 37,42,49 sRGB, x 870-890 /
 *  y 165-190, against the glazing beside it 29,32,33, x 822-832; linear .0188,.0235,.0327 against .0126,.0143,.0152, MEASURED on main's
 *  capture). Wave 10's fix p2 aimed at the glass alone: the lamp-lit pale bars and lattice (over half the screen's light at night, their
 *  paint glow unfaded and their diffuse at 0.78 of the map) kept the screen light and blue. After dark the whole screen face (glass and
 *  bars) takes this factor on its diffuse and its glow, the ratio of the two linear tones, so the screen's mean meets the glazing's. Night
 *  only (scaled by the lamp level, so the day program's output is unchanged). MEASURED ratio. */
// Pass 2 (p1 capture: at .67,.61,.47 the screen measured 25,26,25 against the glazing's 29,32,33; the tone curve is not linear this low):
// the p1 factor times the remaining linear ratio. Pass 3 (p2 capture: at .87,.85,.74 it read 32,36,38): the factor interpolated per
// channel, in linear light, between p1 (.0097,.0103,.0097) and p2 (.0144,.0176,.0194) to the glazing's .0126,.0143,.0152. MEASURED.
export const WAVERLEY_GABLE_NIGHT_TONE = [.79, .74, .62] as const;
/** The roof underside's opacity at full night: near opaque, so lit buildings beyond do not show through as shapes. ASSUMED. */
export const WAVERLEY_UNDERSIDE_NIGHT_OPACITY = .97;
/** The wall UV is in metres and the stone facade map repeats every 3 by 3.6 m. */
export const WAVERLEY_WALL_TILE = [3, 3.6] as const;
/** Wave 6: a city window this near the eye (m) dims from 1 at `to` to `floor` at `from` (waverleyWindowLight). ASSUMED. */
export const WAVERLEY_NEAR_WINDOW = {from:3, to:12, floor:.1} as const;
/** W20 C5 (both city scorers, 318381d5: at night the panorama's Old Town, x 0-500, y 380-480, shows very few lit windows for 22:00,
 *  and the right-hand blocks' lit windows, x 1090-1230, are one cool blue-white): a home's (not an office's) windows are lit on
 *  `share` (the fewest, then the range a block's seed spreads over: 0.31-0.43, was 0.21-0.31), of which `cool` are cool white (0.12,
 *  was 0.36: most rooms tungsten or warm white, each its own warmth and brightness, winLight); and a far wall's pane keeps more of its
 *  size, `far` half-width and half-height of the bay (was 0.085, 0.13), and its gain falls by `fall` (was 0.24), so a far ridge reads
 *  as many small lit rooms. Offices and the station's slit frontage are unchanged. ASSUMED shares. */
export const WAVERLEY_HOME_WINDOWS = {share: [.31, .12], cool: .12, far: [.11, .18], fall: .13} as const;
/** W35 (both city baselines, 27fa62cf: wv-calton-hill-from-north-bridge night x 60-510, y 0-630, "blank barless quads, cold white beside
 *  warm"): within `near` m (fading out over it) a lit room fills its sash's glass behind dark glazing bars, three panes across and four up with a
 *  meeting rail (`bar` of the light lost), some with the blind part drawn, at `gain` of the old pane's light (the pane is larger); and the east
 *  frontage's rooms are warm but for `cool`. ASSUMED. */
export const WAVERLEY_SASH_LIGHT = {near: [110, 200], bar: .8, gain: .8, cool: .1} as const;
export const WAVERLEY_WALL_WINDOWS = {
  cell: WAVERLEY_WALL_TILE,
  profile: {
    key: 'waverley',
    light: 'waverleyWindowLight( wv, ww, vWallWindowData, length( vViewPosition ), uWinNight )',
    fragment: /* glsl */`
vec3 waverleyWindowLight( vec2 uv, vec2 span, vec2 building, float distanceM, float night ) {
  vec2 cell = floor( uv );
  vec2 f = uv - cell;
  float seed = building.x;
  float office = min(1.0, building.y);
  float slitBlock = step(1.5, building.y);
  float farWall = smoothstep( 140.0, 460.0, distanceM );
  float floorUse = winHash( vec2( 0.0, cell.y ), seed, 2.0 );
  float homeShare = ${WAVERLEY_HOME_WINDOWS.share[0].toFixed(2)} + ${WAVERLEY_HOME_WINDOWS.share[1].toFixed(2)} * fract( seed * 3.71 + 0.29 );
  // Occupied office floors are mostly on, with rooms still out on every floor.
  float share = mix( homeShare, mix( 0.22, 0.83, step( 0.38, floorUse ) ), office );
  float cool = mix( ${WAVERLEY_HOME_WINDOWS.cool.toFixed(2)}, 0.83, office );
  // Rooms in the east frontage switch independently, with only a weak floor bias.
  share = mix(share, 0.38 + 0.14 * floorUse, slitBlock);
  cool = mix(cool, 0.58, slitBlock);
  // W35 (WAVERLEY_SASH_LIGHT): the east frontage's rooms one warm family, a cool one here and there
  cool = mix(cool, ${WAVERLEY_SASH_LIGHT.cool.toFixed(2)}, slitBlock);
  vec4 h = vec4( winHash( cell, seed, 1.0 ), 1.0, winHash( cell, seed, 3.0 ), winHash( cell, seed, 4.0 ) );
  float size = winHash( cell, seed, 5.0 );
  vec2 halfSize = mix( vec2( 0.15, 0.27 ), vec2( ${WAVERLEY_HOME_WINDOWS.far.map(v=>v.toFixed(3)).join(', ')} ), farWall ) * mix( 0.75, 1.06, size );
  halfSize *= mix( 1.0, 0.90, office );
  halfSize.y *= mix(1.0, 0.72 + 0.28 * size, slitBlock);
  vec4 rect = vec4( 0.5 - halfSize.x, 0.5 + halfSize.x, 0.56 - halfSize.y, 0.56 + halfSize.y );
  float sashNear = 1.0 - smoothstep( ${WAVERLEY_SASH_LIGHT.near.map(v=>v.toFixed(1)).join(', ')}, distanceM );
  vec4 sashGlass = vec4( ${FACADE_GLASS.stone.map(v=>v.toFixed(4)).join(', ')} );
  rect = mix( rect, sashGlass, sashNear );
  vec2 sashF = ( f - sashGlass.xz ) / ( sashGlass.yw - sashGlass.xz );
  vec2 sashW = span / ( sashGlass.yw - sashGlass.xz );
  vec2 sashQ = fract( sashF * vec2( 3.0, 4.0 ) );
  vec2 sashD = min( sashQ, 1.0 - sashQ ) / vec2( 3.0, 4.0 );
  float sashBar = max( 1.0 - smoothstep( 0.016, 0.016 + sashW.x, sashD.x ), 1.0 - smoothstep( 0.009, 0.009 + sashW.y, sashD.y ) );
  sashBar = max( sashBar, 1.0 - smoothstep( 0.02, 0.02 + sashW.y, abs( sashF.y - 0.5 ) ) );
  float sashBlind = step( 0.55, size ) * step( 1.0 - 0.6 * h.w, sashF.y );
  float sash = mix( 1.0, ${WAVERLEY_SASH_LIGHT.gain.toFixed(2)} * ( 1.0 - 0.45 * sashBlind ) * ( 1.0 - ${WAVERLEY_SASH_LIGHT.bar.toFixed(2)} * sashBar ), sashNear );
  float gain = mix( 0.51 - ${WAVERLEY_HOME_WINDOWS.fall.toFixed(2)} * farWall, 0.55 - 0.22 * farWall, office );
  gain *= mix(1.0, 0.56 + 0.36 * h.w, slitBlock);
  float farPixel = smoothstep( 0.28, 0.64, max( span.x, span.y ) );
  vec3 pane = winLight( h, night, share, 0.0, cool ) * winPane( f, rect, span * 0.5 ) * winRoom( f.y, rect ) * sash;
  // Carry the average area and occupancy when an entire bay is subpixel.
  float meanShare = mix(mix(homeShare, 0.60, office), 0.45, slitBlock);
  vec3 average = winMean( night, meanShare, 0.0, cool ) * ( 4.0 * halfSize.x * halfSize.y );
  // Wave 6 (two city baselines running: the night castle view's near wall, way/311099112 1.9 m from the eye, showed one lit pane as a
  // flat cream panel filling a sixth of the frame): a window nearer than WAVERLEY_NEAR_WINDOW.to m dims to its floor at its from distance, as the
  // model draws no room behind the glass to read at arm's length. ASSUMED distances.
  float nearRoom = mix( ${WAVERLEY_NEAR_WINDOW.floor.toFixed(2)}, 1.0, smoothstep( ${WAVERLEY_NEAR_WINDOW.from.toFixed(1)}, ${WAVERLEY_NEAR_WINDOW.to.toFixed(1)}, distanceM ) );
  return gain * nearRoom * mix( pane, average, farPixel );
}
`,
  },
} as const satisfies WallGrid;

// The sandstone map has six storeys above the street. Clip emission to its
// glass apertures, including the curved head of the ground-floor arches.
const BALMORAL_ROOM_HASH = /* glsl */`
#ifdef WALL_WIN
#define BALMORAL_ROOM_GRID
#undef WALL_WIN
#endif
float balmoralRoomHash(vec2 room,float salt) {
  float h = fract((room.x*3.17+room.y*0.87+salt*5.31)*0.1031);
  return fract(h*(h+33.33)*(h+11.73));
}`;
const BALMORAL_AMBER_ROOMS = /* glsl */`
#if defined( BALMORAL_ROOM_GRID ) && defined( USE_MAP )
// balmoral-amber-rooms-begin
vec2 hotelCellSpan = fwidth(vec2(vMapUv.x,hotelHeight));
if (hotelHeight > 0.0 && hotelHeight < 23.3 && uWinNight > 0.003) {
  float roomRow = floor((hotelHeight-8.65)/3.65);
  float sill = 9.22+3.70*roomRow;
  float head = sill+2.56-0.20*roomRow;
  float halfWidth = 0.174-0.006*roomRow;
  float share = roomRow >= 3.0 ? 0.61 : 0.49;
  float bayOffset = abs(fract(vMapUv.x)-0.5);
  if (hotelHeight < 8.65) {
    roomRow = -1.0;
    sill = 5.34;
    head = 7.16;
    halfWidth = 0.170;
    if (hotelHeight < 4.9) {
      roomRow = -2.0;
      share = 0.42;
      sill = 0.66;
      halfWidth = 0.274;
      head = 3.10+1.15*sqrt(max(0.0,1.0-pow(bayOffset/halfWidth,2.0)));
    }
  }
  vec2 room = vec2(floor(vMapUv.x),roomRow);
  float roomOn = step(balmoralRoomHash(room,13.0),share);
  // Princes Street bay IDs follow the facade UV around the building.
  // Move one room up to the top storey and one across to break a lit stack.
  if (room.x == 54.0 && room.y == 0.0) roomOn = 0.0;
  if (room.x == 54.0 && room.y == 3.0) roomOn = 1.0;
  if (room.x == 48.0 && room.y == 1.0) roomOn = 0.0;
  if (room.x == 49.0 && room.y == 2.0) roomOn = 1.0;
  float turnOn = 0.15+0.52*balmoralRoomHash(room,7.0);
  float gain = (0.25+0.07*balmoralRoomHash(room,4.0))*smoothstep(turnOn,turnOn+0.18,uWinNight);
  // The storey above the balcony shares the forecourt lamps' fog halo.
  if (roomRow == 0.0) gain *= 0.88;
  vec4 aperture = vec4(0.5-halfWidth,0.5+halfWidth,sill,head);
  float paneMask = winPane(vec2(fract(vMapUv.x),hotelHeight),aperture,hotelCellSpan*0.5);
  float mullion = 1.0-0.54*smoothstep(0.06,0.24,dot(sampledDiffuseColor.rgb,vec3(0.2126,0.7152,0.0722)));
  // Wave 6 (steps scorer: the ground-floor arch read as a flat orange lightbox from wv-waverley-steps): its glazing bars read dark against
  // the room, and the glow fades up into the fanlight above the transom (a lit lower room, the head in shadow; ASSUMED grade).
  if (roomRow == -2.0) {
    mullion = 1.0-0.88*smoothstep(0.06,0.24,dot(sampledDiffuseColor.rgb,vec3(0.2126,0.7152,0.0722)));
    gain *= mix(1.0,0.35,smoothstep(sill+1.9,head,hotelHeight));
  }
  // Swap the hash axes for the colour so it varies independently of occupancy.
  float tone = balmoralRoomHash(room.yx,275.0);
  vec3 lamp = vec3(1.28,0.84,0.40);
  if (tone < 0.25) lamp = vec3(1.71,0.61,0.134);
  else if (tone < 0.35) lamp = vec3(0.823,0.857,0.822);
  totalEmissiveRadiance += roomOn*gain*paneMask*mullion*winRoom(hotelHeight,aperture)*lamp;
}
// balmoral-amber-rooms-end
#endif`;

const BALMORAL_ROOFLINE = /* glsl */`
// balmoral-roofline-begin
// Body chimney pots end at P+39.4. The clock tower trim starts at P+39.55.
if (trimZone > 0.0 && trimHeight > 26.05 && trimHeight < 39.45) {
  // The mansard and dormer roofs share a slate tint. The mansard slopes
  // have normal.y = 0.3773; the steeper dormer caps have normal.y = 0.7875.
  bool mansard = length(vColor.rgb-vec3(${rgb(BALMORAL_COLOURS.slate).join(',')})) < 0.003 && vStationLampNormal.y < 0.60;
  bool roofDeck = vColor.r > 0.99 && vStationLampNormal.y > 0.99 && abs(trimHeight-${BALMORAL_LEVELS.mansard.toFixed(2)}) < 0.04;
  bool leadCap = length(vColor.rgb-vec3(${rgb(BALMORAL_COLOURS.lead).join(',')})) < 0.003;
  // Stack shafts are UV-mapped stone boxes. The gables use untextured
  // slabs all the way through their pediments. Dormer boxes end at P+28.7.
  bool stack = trimHeight > ${(BALMORAL_LEVELS.mansard-1.05).toFixed(2)} && length(vBalmoralTrimUv) > 0.00001
    && length(vColor.rgb-vec3(${rgb(BALMORAL_COLOURS.stone).join(',')})) < 0.003;
  bool chimneyTop = trimHeight > ${(BALMORAL_LEVELS.chimney-0.04).toFixed(2)};
  if (mansard || roofDeck || leadCap || stack || chimneyTop) {
    float stoneResponse = clamp(dot(vColor.rgb,vec3(0.2126,0.7152,0.0722))*2.5,0.58,1.07);
    trimRadiance = vec3(0.008,0.007,0.009)*stoneResponse;
  }
}
// balmoral-roofline-end
`;

/** How far (m, in plan) each pendant's light reaches on the glazing seen from above. Wave 3: 17 m from lamps 12 m apart lit the whole roof as
 *  one cream wash (median 184 sRGB in wv-roof-from-north-bridge); at this reach the light falls to nothing half way between lamps, so the
 *  roof reads as pools over the pendant rows on dark glass. ASSUMED, set against that view. */
export const WAVERLEY_ROOF_POOL_REACH = 6;
/** Wave 5 (w4 roof score: the night roof read as rows of dashes, not lit glazing): under the pools, a broad glow from every lamp within
 *  `reach` m (in plan), falling smoothly to nothing there, at most `level` of a pool's core, so the glazing over the lit interior glows
 *  between the pools and they read as brighter patches on lit glass. The interior light is the larger of the two. ASSUMED, set against
 *  wv-roof-from-north-bridge and wv-overview at night; the wave 3 wash (a cream sheet, median 184) was every pane at a pool's strength. */
export const WAVERLEY_ROOF_GLOW_FLOOR = { reach: 16, level: .32 } as const;
/** Wave 7 pass 3 (w7 roof p2 score, regression: at 22:00 the near slopes of wv-roof-from-north-bridge read as a near-white floodlit sheet,
 *  ~226,226,194): the light through the panes seen from above at this share of its old strength, so the slopes stay dark blue-grey
 *  with a faint glow (the scorer's ceiling: no slope above ~0.4 luminance; pass 3b: a warm tint read olive, ~102,100,51, so the light stays cool white). ASSUMED, set against that view. */
/** Wave 11 (station baseline 50760dd3, S1 night: "the roof glow at x 560-1000, y 460-580 still forms separate spots. It should be an even
 *  fall-off along the bay"): along the ridges (world z) the glazing seen from above fills the gap between two lit stretches up to
 *  +-this many m apart (three taps a side; each farther tap `TAPER` of the nearer), so the two pendant rows under a slope (about 11 m apart
 *  in z, MEASURED off platformLampHeads) read as one band, while past the end rows the glass keeps its own fall-off and the pool cores
 *  their strength (pass 2: a 7-tap average dimmed the cores and lit the dark glass past the rows, against the round 21/26/27 pins).
 *  Wave 12 roof p2: over the whole roof, the five panes' strip included (it is gone, WAVERLEY_ROOF_NIGHT_GAIN). ASSUMED. */
export const WAVERLEY_ROOF_BAY_SPREAD = 9;
export const WAVERLEY_ROOF_BAY_TAPER = .9;
/** Wave 12 roof p2 (w12 roof p1 score, HOLD: in wv-roof-from-north-bridge at night a yellow diagonal streak at x 1040-1070, y 480-525, a
 *  second at x 1078-1140, y 470-505 once the hip strips no longer hid it, and a cool white lobe at x 900-1000, y 470-530). The source,
 *  MEASURED by projecting the frozen camera: the streaks were wave 4's five warm "North Bridge pane" bells (cassettes [37|38, 7|11] of the
 *  2.4 x 0.6 m tile, x 88.8-93.6, z 4.2-7.2, project to x 1015-1128, y 479-514), and the lobe the full-strength glow round them (gain 1,
 *  feathering to this gain over 10 m along z, so z 9-14 project to x ~900-1000). Both are gone: the whole roof seen from above takes this
 *  one gain and the bay closing, so each bay reads as one even band. Night program only (the transmission block is the night variant's). */
export const WAVERLEY_ROOF_NIGHT_GAIN = .1; // pass 3b: at 0.4 the near slopes still measured ~193,188,112; wave 12 roof p2: everywhere, the five panes' strip too
/** Wave 7 fix (p3 score, defect 1: the dimmed pools read olive): the colour the roof's glow takes over the pools after dark, its luminance
 *  kept, a warm white (red over green over blue; about 255,230,190 on screen at full strength: green well under red, so it reads lamp-warm, not khaki), warm enough that the near midtone glass
 *  keeps round 27's clear-glint warmth (red 22 levels over blue). ASSUMED. */
export const WAVERLEY_ROOF_POOL_WHITE = [1, .8, .52] as const;
/** Wave 13 roof (station baseline 30f13284, S1 night, both scorers: in wv-roof-from-north-bridge the upper near slope glows to x ~930 and
 *  drops to 25-45 sRGB from x 960 to 1260, the lower band fades from ~85 to 35 between x 1000 and 1280, and a dark notch at x 690-750,
 *  y 555-585; "make each bay's glow an even band to the right edge"). MEASURED by projecting the frozen camera: those are the slopes past
 *  the last pendant rows (x 90 and 102 at z 16.5 / 13.3 toward the central block, and z 24 toward the arcade), where the map fell to its
 *  own fall-off. Past a column's outermost lit cell (`cut` of the column's peak) the map holds that cell's light along the bay (world z)
 *  for `tail` m, then feathers to its own over `feather` m, wherever the cell is under the roof (the footprint the station hands over,
 *  `roofFootprint`: the glass outside it, or over the central block's well, is never drawn, and without a footprint nothing is held):
 *  monotone outward, so the bay closing still finds no light past the rows to fill, and between the rows the map is unchanged. The map
 *  only feeds the night program; the day shader is untouched. ASSUMED lengths and cut (the concourse light reaches the glazing to the
 *  roof's ends; no source places it). Pass 2 (p1 capture: at a cut of 0.6 the held upper slope read 49-56 sRGB, under the 60-80 asked): 0.75. */
export const WAVERLEY_ROOF_BAY_HOLD = { cut: .75, tail: 20, feather: 6 } as const;
/** Wave 13 roof B (w13 roof p1 score, S1 night, still open: in wv-roof-from-north-bridge the lower band at x 930-1280, y 545-600 falls
 *  from ~95 to ~49; "hold it near 85-90 to the right edge"). MEASURED on main 1f115247's capture and by projecting the frozen camera:
 *  there North Bridge's own west parapet (x ~121.5, height ~15.5) crosses the band, and under it the slope shows only its lower half,
 *  from about x 104 down to the gutter at x 108, where the map falls across the bay from 213 over the pendant row (x 102, under the ridge)
 *  to 142, 55 and 44 (rendered 70 to 43 sRGB); the upper half by the ridge reads ~95. So each slope glowed only near its ridge. Across
 *  the bay (world x, square to the ridges), every cell under the roof takes at least `level` of the brightest cell within `reach` m
 *  (half the 12 m pitch, so ridge to gutter on both sides), from the map before this step, so nothing cascades from bay to bay and a bay
 *  with no lamp row stays dark. Night program's map only. ASSUMED level (rendered about 85-90 sRGB where the ridge reads ~100). */
export const WAVERLEY_ROOF_BAY_ACROSS = { reach: 6, level: .85 } as const;
/** Wave 22, S1 night (station baseline d2579a64, both scorers: in wv-roof-from-north-bridge at 22:00 "the two near glazed bays are a flat
 *  tan wash, the bay behind drops hard to navy at y ~470, x 740-1000, y 440-470 at luma 21.8"): MEASURED by projecting the frozen camera,
 *  that bay is the slope rising to the ridge at x 90, beyond the last lamp-lit bays (pendant rows at x ~102), so the across step (reach 6)
 *  left it unlit. Under the roof every cell now takes at least `level` x the lit map within `reach` m across the bays (world x), weighted
 *  (1 - (d/reach)^2)^2, so the light falls smoothly over the next bays instead of stopping at a bay line,
 *  over the near rows of that view only, plan x within `x` (the bays from the North Bridge deck back to the furrow at 60; elsewhere
 *  the roof keeps its pools on dark glass, which the far views and the round 21-22 night pins hold: a floor under the whole roof was tried
 *  and withdrawn, as it lit round 21's dark Calton probe and warmed round 22's dark glass between pools). The map feeds only the night
 *  program. ASSUMED reach, level and extent. */
export const WAVERLEY_W22_ROOF_SPILL = { reach: 20, level: .8, x: [60, 125] as const } as const;
/** Wave 26, S1 night (station baselines f3184577, s1: "wv-roof-from-north-bridge's near bays glow an opaque warm tan, like planks
 *  (x 575-1040, y 485-600), while neighbouring bays are dark blue-grey"; MEASURED on BASE there luma median 86, 74,72,74 mean, against
 *  51 and 34 in the bays behind, x 600-1000 / y 440-470 and x 480-1000 / y 410-440): through the glazing seen from above, where the
 *  interior light is in the broad mid band (from `from` to `to` of the map, and falling off again from `core[0]` to `core[1]`, so the
 *  pendant glints and the dark glass between pools keep the round 21-27 pins), the glow is drawn toward `level` of its luminance in a
 *  paler, less amber glass white (`cool`, linear; still red over green over blue, as WAVERLEY_ROOF_POOL_WHITE's rule), `share` of the
 *  way, so the near bays sit nearer their neighbours' dark blue-grey and lose the tan. Night program only (the transmission block is the
 *  night variant's; the day shader is untouched). ASSUMED level and tint. */
export const WAVERLEY_W26_ROOF_NIGHT_EVEN = { from: .15, to: .35, core: [.45, .55] as const, level: .66, cool: [1, .9, .76] as const, share: .85 } as const;
export function w26RoofNightEven(): string {
  const E = WAVERLEY_W26_ROOF_NIGHT_EVEN;
  return `  // waverley-roof-w26-even-begin (wave 26, WAVERLEY_W26_ROOF_NIGHT_EVEN)
  float w26Strong = uStationLampLevel*smoothstep(${glsl(E.from)},${glsl(E.to)},interiorLight)*(1.0-smoothstep(${glsl(E.core[0])},${glsl(E.core[1])},interiorLight))*${glsl(E.share)};
  vec3 w26Cool = vec3(${E.cool.map(glsl).join(',')});
  totalEmissiveRadiance = mix(totalEmissiveRadiance,w26Cool*${glsl(E.level)}*dot(totalEmissiveRadiance,vec3(0.2126,0.7152,0.0722))/dot(w26Cool,vec3(0.2126,0.7152,0.0722)),w26Strong);
  // waverley-roof-w26-even-end`;
}
/** Wave 28, S1 night (both b415d3d0 station baselines: "wv-roof-from-north-bridge's near and middle glazed slopes glow one flat, even
 *  warm tan (x 570-1280, y 480-620): opaque sheets, not glass lit from below"): the bay closing (WAVERLEY_ROOF_BAY_SPREAD) fills the gaps
 *  between the pendant rows' pools to one band, so the glow is scaled by the RAW light-map sample at the pixel, from `lo` where it is
 *  under `from` (the glass over an unlit span) to `hi` over `to` (straight over a pool), so the slopes read brighter under the lamps and
 *  darker between them. A function of the light map alone (the pinned North Bridge pane tests, a constant map, keep one level). Night
 *  program only. ASSUMED. */
export const WAVERLEY_W28_ROOF_NIGHT_UNEVEN = { from: .3, to: .85, lo: .45, hi: 1.3 } as const; // pass 2 (own roof28p1 capture: .12-.6 left the near bays nearly even)
export function w28RoofNightUneven(): string {
  const E = WAVERLEY_W28_ROOF_NIGHT_UNEVEN;
  return `  // waverley-roof-w28-uneven-begin (wave 28, WAVERLEY_W28_ROOF_NIGHT_UNEVEN)
  totalEmissiveRadiance *= mix(1.0,mix(${glsl(E.lo)},${glsl(E.hi)},smoothstep(${glsl(E.from)},${glsl(E.to)},w28Raw)),uStationLampLevel);
  // waverley-roof-w28-uneven-end`;
}
/** Wave 29, S1 night (both 47e0174d station baselines: "wv-roof-from-north-bridge's near glazed slopes read as opaque tan boards with
 *  a pane grid / a wash, x 570-1280 y 480-620"; w28 roof p3 s2: "the lit areas need to be mostly dark glass, with only the bars and
 *  glazing-bar edges catching light under each lamp"): after the transmission block (its pinned North Bridge pane levels untouched: this
 *  is its own block after it), the glow seen from above is split along the cassettes' fall-line bars (every `period` m along the ridges,
 *  world z; WAVERLEY_W22_CASSETTE.mullion): the glass between at `pane` of it, each bar (`width` m, at most `maxPx` px wide) `lift`
 *  brighter, so under a lamp's pool the bars catch the light and the glass stays dark, and between pools both fall dark with the pool.
 *  Where a bar period closes under `near[0]` px the bars blend to their mean share (no speckle on the far rows), so far slopes take a
 *  little of the same darkening. Night program only (the day program's bytes are unchanged). ASSUMED. */
export const WAVERLEY_W29_ROOF_NIGHT_BARS = { period: .3, width: .05, maxPx: 2, near: [3, 7] as const, pane: .35, lift: 2.4 } as const; // pass 3 (own r29a capture: at .5 / 2.2 the glass between the bars stayed tan, x 575-1040 y 485-540 median 91 -> 78)
export function w29RoofNightBars(): string {
  const B = WAVERLEY_W29_ROOF_NIGHT_BARS;
  return `// waverley-roof-w29-night-bars-begin (wave 29, WAVERLEY_W29_ROOF_NIGHT_BARS)
if (abs(vStationLampNormal.x) > 0.10 && uStationLampSnow < 1.0) {
  float w29U = vStationLampWorld.z/${glsl(B.period)};
  float w29Fw = max(fwidth(w29U),1e-4);
  float w29Near = 1.0-smoothstep(${glsl(1/B.near[1])},${glsl(1/B.near[0])},w29Fw);
  float w29Wf = min(${glsl(B.width/B.period)},${glsl(B.maxPx)}*w29Fw);
  float w29A = w29U-0.5*w29Fw;
  float w29B = w29U+0.5*w29Fw;
  float w29Bar = clamp(((floor(w29B)*w29Wf+min(fract(w29B),w29Wf))-(floor(w29A)*w29Wf+min(fract(w29A),w29Wf)))/w29Fw,0.0,1.0);
  totalEmissiveRadiance *= mix(1.0,${glsl(B.pane)}+${glsl(B.lift)}*mix(w29Wf,w29Bar,w29Near),uStationLampLevel);
}
// waverley-roof-w29-night-bars-end`;
}
/** Wave 32, S1 night (both 8c4c42f5 station baselines: "wv-roof-from-north-bridge's near roof slopes, x 580-1250 y 480-620, an even tan
 *  grid with no visible source"; MEASURED by ray from the frozen camera: those slopes run from 3 to 26 m inside the roof's south edge, over
 *  the south wall and Calton Road's side of the station): the glow seen from above graded by distance in from the roof's south edge (the
 *  footprint's south side is one straight run, MEASURED from waverley-roof userData.roofFootprint, z = `edge[0]` + `edge[1]` x, from
 *  x -55 to 308), from `lo` of itself at `from` m in to all of it at `to` m in: the glass over the outer wall sees the least of the lit
 *  platforms below, the glass over the middle of the station the most, so the near slopes darken toward their outer edge. After the
 *  wave 29 bars, its own block. Night program only. ASSUMED. */
export const WAVERLEY_W32_ROOF_EDGE = { edge: [58.3, -0.2737] as const, from: 0, to: 40, lo: .35 } as const; // pass 2 (own n1 capture: 2-20 m / 0.5 left the slopes past 20 m in, x 960-1250, unchanged and the grade faint); pass 3 (own n2: at 30 m the slopes right of the hut, 22-34 m in, still flat 85-89): 40 m
export function w32RoofEdgeGrade(): string {
  const E = WAVERLEY_W32_ROOF_EDGE;
  return `// waverley-roof-w32-edge-begin (wave 32, WAVERLEY_W32_ROOF_EDGE)
if (abs(vStationLampNormal.x) > 0.10 && uStationLampSnow < 1.0) {
  float w32In = (${glsl(E.edge[0])}+${glsl(E.edge[1])}*vStationLampWorld.x-vStationLampWorld.z)*${glsl(1/Math.hypot(1,E.edge[1]))};
  totalEmissiveRadiance *= mix(1.0,mix(${glsl(E.lo)},1.0,smoothstep(${glsl(E.from)},${glsl(E.to)},w32In)),uStationLampLevel);
}
// waverley-roof-w32-edge-end`;
}
/** Wave 22, S1 night (same scorers: "a flat tan wash"; "make the night roof read as lit from below with gradients"): through the glazing
 *  seen from above, each slope's light graded from `fold[0]` at its furrow to `fold[1]` at its ridge (the pendant rows hang under the
 *  ridges). Night program only. ASSUMED. (A per-cassette variation was tried and withdrawn: the round 28, wave 4-5 and W10 night pins hold
 *  the North Bridge panes to one level with no core.) */
export const WAVERLEY_W22_ROOF_NIGHT_GRADE = { fold: [.72, 1.12] as const } as const;
/** Wave 37, S1 night (both af54d1be station baselines: "blue ridge caps, wv-roof-from-north-bridge x 570-1180 y 478-550"; MEASURED
 *  there on BASE: the pale cap 37,56,101 sRGB and the flashing under it 10,20,44, against the glass's 46,41,37): after dark, the roof
 *  strips' material (strips and rails) within `reach` m (plan) of a ridge takes `tint` (linear) on its diffuse colour, so the moon's blue
 *  on the pale metal comes back to a dark neutral grey, a little under the lit glass beside it. Night program only (the strips' day
 *  program is untouched; this block sits beside wave 22's valley glow). ASSUMED tint, set against those numbers. */
// Pass 3 (w37 roof p1 score, HOLD: the gantry walkway and its rail beside the hut, wv-north-bridge-west x 838-936 y 672-752, went flat
// near-black at night): the tint only on the ridge capping itself, the up-facing faces in its vertex tones (`tones`: the vent's two
// louvre tones, the capping and the flashing, WAVERLEY_W25_RIDGE_LOUVRE and WAVERLEY_ROOF_TONES), not walkways, rails or posts.
export const WAVERLEY_W37_RIDGE_NIGHT = { reach: .75, tint: [.7, .45, .2] as const, tones: [WAVERLEY_W25_RIDGE_LOUVRE.louvre[0], WAVERLEY_W25_RIDGE_LOUVRE.louvre[1], WAVERLEY_ROOF_TONES.ridge[0], WAVERLEY_ROOF_TONES.flashing[0]] as const } as const; // pass 2 (own r1 capture: at .8/.42/.14 the ridges read brown in wv-calton-hill-d2)
export function w37RidgeNight(): string {
  const R = WAVERLEY_W37_RIDGE_NIGHT, P = WAVERLEY_ROOF_PROFILE;
  return `// waverley-roof-w37-ridge-night-begin
{
  float w37Ridge = abs(fract((vW22ValleyWorld.x-${glsl(P.phase)})/${glsl(P.pitch)})*${glsl(P.pitch)}-${glsl(P.pitch / 2)});
#ifdef USE_COLOR
  float w37Cap = min(${R.tones.map(t => `step(abs(vColor.r-${glsl(t)}),0.004)`).join('+')},1.0)*step(0.5,vW22ValleyN.y);
#else
  float w37Cap = 0.0;
#endif
  diffuseColor.rgb *= mix(vec3(1.0),vec3(${R.tint.map(glsl).join(',')}),uW22ValleyLevel*w37Cap*(1.0-step(${glsl(R.reach)},w37Ridge)));
}
// waverley-roof-w37-ridge-night-end`;
}
/** Wave 22, S1 night (both scorers: "the gables glow with no visible source", x 540-720, y 460-605, mean luma 64): after dark the gables'
 *  plain outward face (waverley-roof.ts addGableFaces) takes this factor on its diffuse and glow, so it sits with the dark roof round it
 *  rather than reading lit. Night program only. ASSUMED. */
export const WAVERLEY_W22_GABLE_NIGHT = .42;
/** Wave 22, S1 night (both scorers: "the bay behind drops hard to navy at y ~470"; MEASURED on the w22 roof p1 capture by projecting the
 *  frozen camera: that band, x 740-1000, y 440-470, is the sheeted slope from the ridge at 78 down to the furrow at 84,
 *  waverley-roof.ts WAVERLEY_STATION_ROOF_LOOK solidSlopes, so no light comes through it). In a ridge-and-furrow valley the two slopes face
 *  each other: the lit glass across the furrow lights the sheet, most at the furrow and nothing at its ridge. After dark the sheeted
 *  slopes (and their seams, picked by their vertex tones) glow `gain` x the pools' warm white x the roof light map at the mirror point
 *  across the furrow x (1 - fold), fold 0 at the furrow and 1 at the ridge. Night program only: the day program of the strips' material
 *  is untouched (its cache key and text change only while lit). ASSUMED gain. */
export const WAVERLEY_W22_VALLEY_GLOW = { gain: .1 } as const;
/** Wave 22, S1 night (station baseline d2579a64, both scorers: "in wv-platform-5-west and wv-platform-11-east stars show through the lit
 *  roof glazing as white dots, e.g. at (133,43), (403,93), (228,160), (590,200)"): the stars are transparent points that write no depth,
 *  and the underside glazing wrote none either, so a star sorted after it was drawn over it at full strength. After dark the glazing is
 *  fully opaque (its 0.97 let 3% through) and writes depth (createWaverleyGlow setLevel), so no star shows through it. Night program
 *  only. */
const W22_UNDERSIDE_NIGHT = `
// waverley-underside-w22-begin
diffuseColor.a = mix(diffuseColor.a,1.0,uStationLampLevel);
// waverley-underside-w22-end`;
/** Wave 25, S3 night (station baselines 023634bf: "the underside glazing at night reads as a warm tan lit ceiling", wv-roof-underside
 *  night x 0-900, y 0-80, MEASURED there: panes about 26,24,21 and bars 51,49,44 sRGB; "it should read as dark glass under a night
 *  sky"): after dark the glazing's diffuse and its glow (the milky bars' emissive map, at WAVERLEY_UNDERSIDE_NIGHT_GLOW) take `tone`
 *  (linear, per channel) as the lamps come up, so the lamplit milky glass goes dark and cool (pass 1 capture, the diffuse alone: panes
 *  26,24,21 -> 17,20,33 at the median, MEASURED, but the bars unchanged at about 51,49,44: their light is the glow). Night program only,
 *  the day program unchanged. ASSUMED tone. */
export const WAVERLEY_W25_UNDERSIDE_NIGHT = { tone: [.45, .57, 1] } as const;
const w25UndersideNight = (): string => `
// waverley-underside-w25-begin
vec3 w25UndersideTone = mix(vec3(1.0),vec3(${WAVERLEY_W25_UNDERSIDE_NIGHT.tone.map(glsl).join(',')}),uStationLampLevel);
diffuseColor.rgb *= w25UndersideTone;
totalEmissiveRadiance *= w25UndersideTone;
// waverley-underside-w25-end`;
function w22RoofNightGrade(): string {
  const G = WAVERLEY_W22_ROOF_NIGHT_GRADE, P = WAVERLEY_ROOF_PROFILE;
  return `  // wave 22: graded up each slope (WAVERLEY_W22_ROOF_NIGHT_GRADE)
  float w22NightFold = 1.0-2.0*abs(fract((vStationLampWorld.x-${glsl(P.phase)})/${glsl(P.pitch)})-0.5);
  paneLight *= mix(${glsl(G.fold[0])},${glsl(G.fold[1])},w22NightFold);`;
}
const inRing = (x: number, z: number, r: readonly (readonly [number, number])[]) => {
  let yes = false;
  for (let i = 0, j = r.length-1; i < r.length; j = i++) if ((r[i]![1] > z) !== (r[j]![1] > z) && x < (r[j]![0]-r[i]![0])*(z-r[i]![1])/(r[j]![1]-r[i]![1])+r[i]![0]) yes = !yes;
  return yes;
};
/** Diffuse transmission seen from above the existing enclosed pendant rows. */
type RoofFootprint = { outer: readonly (readonly [number, number])[]; holes: readonly (readonly (readonly [number, number])[])[] };
function roofLightMap(heads: readonly number[], footprint?: RoofFootprint) {
  const reach = WAVERLEY_ROOF_POOL_REACH, floor = WAVERLEY_ROOF_GLOW_FLOOR, hold = WAVERLEY_ROOF_BAY_HOLD;
  const lamps: THREE.Vector2[] = [];
  for (let i = 0; i < heads.length; i += 3) lamps.push(new THREE.Vector2(heads[i],heads[i+2]));
  const bounds = new THREE.Box2().setFromPoints(lamps).expandByScalar(Math.max(reach,floor.reach,hold.tail+hold.feather)+1);
  const x0 = Math.floor(bounds.min.x), z0 = Math.floor(bounds.min.y);
  const width = Math.ceil(bounds.max.x)-x0, depth = Math.ceil(bounds.max.y)-z0;
  const cells = new Uint8Array(width*depth);
  for (const lamp of lamps) {
    for (let z = Math.floor(lamp.y-reach); z < Math.ceil(lamp.y+reach); z++) {
      for (let x = Math.floor(lamp.x-reach); x < Math.ceil(lamp.x+reach); x++) {
        const distance = Math.hypot(x+.5-lamp.x,z+.5-lamp.y)/reach;
        const falloff = Math.max(0,1-distance*distance);
        // Wave 7 (w7 roof p1 score, defect 5: cream ovals on the slopes read as spotlights on the roof): a broader, flatter bell
        // (was falloff^2 x (0.55 + 0.45 falloff^2)), so the light spreads through the glass. ASSUMED shape.
        // Wave 10 (station baseline 9ae434f3, night: hard-edged cream patches on the outer glazing of wv-roof-from-north-bridge): the
        // bell meets zero flat (falloff^2), so a pool has no rim where it ends; about as wide at half strength as wave 7's. ASSUMED shape.
        const gain = falloff*falloff*(1.2-.2*falloff*falloff);
        const i = (z-z0)*width+x-x0;
        cells[i] = Math.max(cells[i]!,Math.round(255*gain));
      }
    }
    for (let z = Math.floor(lamp.y-floor.reach); z < Math.ceil(lamp.y+floor.reach); z++) {
      for (let x = Math.floor(lamp.x-floor.reach); x < Math.ceil(lamp.x+floor.reach); x++) {
        const d = Math.hypot(x+.5-lamp.x,z+.5-lamp.y)/floor.reach, broad = Math.max(0,1-d*d);
        const i = (z-z0)*width+x-x0;
        cells[i] = Math.max(cells[i]!,Math.round(255*floor.level*broad*broad));
      }
    }
  }
  // Wave 13 (WAVERLEY_ROOF_BAY_HOLD): each column's light held along the bay past its outermost lit cell, both ways.
  const underRoof = (x: number, z: number) => !!footprint && inRing(x0+x+.5,z0+z+.5,footprint.outer) && !footprint.holes.some(h => inRing(x0+x+.5,z0+z+.5,h));
  for (let x = 0; x < width && footprint; x++) {
    let peak = 0;
    for (let z = 0; z < depth; z++) peak = Math.max(peak,cells[z*width+x]!);
    if (!peak) continue;
    let lo = -1, hi = -1;
    for (let z = 0; z < depth; z++) if (cells[z*width+x]! >= hold.cut*peak) { if (lo < 0) lo = z; hi = z; }
    for (const [edge,step] of [[hi,1],[lo,-1]] as const) {
      const held = cells[edge*width+x]!;
      for (let d = 1; d <= hold.tail+hold.feather; d++) {
        const z = edge+step*d;
        if (z < 0 || z >= depth) break;
        const k = d <= hold.tail ? 1 : 1-(d-hold.tail)/hold.feather, i = z*width+x;
        if (underRoof(x,z)) cells[i] = Math.max(cells[i]!,Math.round(held*k));
      }
    }
  }
  // Wave 13 roof B (WAVERLEY_ROOF_BAY_ACROSS): each slope lit from its ridge's row down to the gutter, under the roof only.
  if (footprint) {
    const across = WAVERLEY_ROOF_BAY_ACROSS, before = cells.slice();
    for (let z = 0; z < depth; z++) for (let x = 0; x < width; x++) {
      let near = 0;
      for (let d = -across.reach; d <= across.reach; d++) if (x+d >= 0 && x+d < width) near = Math.max(near,before[z*width+x+d]!);
      const lifted = Math.round(across.level*near), i = z*width+x;
      if (lifted > cells[i]! && underRoof(x,z)) cells[i] = lifted;
    }
    // Wave 22 (WAVERLEY_W22_ROOF_SPILL): the lit bays' light spills on across the next bays, falling smoothly, in the near rows.
    const spill = WAVERLEY_W22_ROOF_SPILL, lit = cells.slice();
    for (let z = 0; z < depth; z++) for (let x = 0; x < width; x++) {
      if (!underRoof(x,z) || x0+x+.5 < spill.x[0] || x0+x+.5 > spill.x[1]) continue;
      let near = 0;
      for (let d = -spill.reach; d <= spill.reach; d++) if (x+d >= 0 && x+d < width) {
        const t = Math.abs(d)/spill.reach, w = (1-t*t)*(1-t*t);
        near = Math.max(near,lit[z*width+x+d]!*w);
      }
      const i = z*width+x;
      cells[i] = Math.max(cells[i]!,Math.round(spill.level*near));
    }
  }
  const map = new THREE.DataTexture(cells,width,depth,THREE.RedFormat);
  map.minFilter = map.magFilter = THREE.LinearFilter;
  map.needsUpdate = true;
  return { map, rect: new THREE.Vector4(x0,z0,1/width,1/depth) };
}

// The east and west shed footprints were measured on the cassette geometry.
// Integrate a softly bounded density lobe above each roof, stopping at the
// receiving fragment. Sky and distant masonry see the same volume, while
// occluding buildings and the glazing close to the camera keep their contrast.
const ROOF_AIR_FUNCTIONS = /* glsl */`
// waverley-roof-air-functions-begin
float waverleyRoofAir( vec3 ray, float depth, vec3 centre, vec3 radii, float taper ) {
  vec3 offset = (cameraPosition-centre)/radii;
  vec3 scaledRay = ray/radii;
  float speed = length(scaledRay);
  vec3 axis = scaledRay/speed;
  float middle = -dot(offset,axis);
  vec3 closest = offset+middle*axis;
  float density = 1.0-dot(closest,closest);
  if (density <= 0.0) return 0.0;
  float radius = sqrt(density);
  float start = max(-radius,-middle);
  float end = min(radius,depth*speed-middle);
  if (end <= start) return 0.0;
  // Integral of density - s*s over the segment inside the lobe.
  float column = (end-start)*(density-(start*start+start*end+end*end)/3.0)/speed;
  // Long, glancing rays from the hill otherwise give almost the same
  // saturated glow across the shed. Weight them toward the lobe's axis.
  return column*mix(1.0,density,taper);
}
// waverley-roof-air-functions-end`;

const ROOF_AIR_COLOUR = /* glsl */`
// waverley-roof-air-begin
if (cameraPosition.y > 11.0) {
  vec3 roofAirRay = vWaverleyRoofAirWorld-cameraPosition;
  float roofAirDepth = length(roofAirRay);
  if (roofAirDepth > 34.0) {
    vec3 roofAirDir = roofAirRay/roofAirDepth;
    float hillView = smoothstep(24.0,38.0,cameraPosition.y);
    vec3 footprint = mix(vec3(1.0),vec3(0.80,1.0,0.86),hillView);
    float westAir = waverleyRoofAir(roofAirDir,roofAirDepth,vec3(-4.0,15.0,-5.0),vec3(108.0,9.5,78.0)*footprint,hillView);
    float eastAir = waverleyRoofAir(roofAirDir,roofAirDepth,vec3(205.0,16.0,-40.0),vec3(112.0,15.0,70.0)*footprint,hillView);
    float scatter = (1.0-exp(-(westAir+eastAir)/mix(47.0,62.0,hillView)))*smoothstep(34.0,95.0,roofAirDepth)
      *smoothstep(11.0,15.0,cameraPosition.y)*uWaverleyRoofAir;
    gl_FragColor.rgb += mix(vec3(0.066,0.084,0.104),vec3(0.124,0.090,0.059),hillView)*scatter;
  }
}
// waverley-roof-air-end`;

const ROOF_AIR_RECEIVERS = [
  'waverley-building-walls', 'waverley-building-ashlar', 'waverley-building-tops',
  'waverley-city-monuments', 'waverley-scott-monument', 'waverley-tree-crowns',
  'waverley-ground', 'waverley-ground-cover', 'waverley-frontage-structure', 'waverley-steps-wall',
  'waverley-balmoral-facade', 'waverley-bridge-decks', 'waverley-mapped-roofs',
  'waverley-roof-strips', 'waverley-central-block', 'waverley-central-block-top',
] as const;

/** ASSUMED Castle floodlight after dark (round 7, after the Castle's warm architectural lighting): amber-white, `gain` over the stone at
 *  the foot, falling to `top` of that between `fallFrom` and `fallTo` m up (world y: the walls stand on ground at 54-81 m), and reaching
 *  down onto the crag from `rockTo` to nothing at `rockFrom`, and north out over the rock's foot from `northTo` to nothing at `northFrom`
 *  (wave 3: the wash ended at a hard line, y 465-480 in wv-castle-from-princes-st, where an 18 m height ramp met the 8 m precinct edge;
 *  both ramps now run the whole face, and the light is warmer, after the Castle's sodium-amber floodlighting). The rock and the ground
 *  under it take `rock` of the walls' gain (round 2: the taller crag faces lit as pale flats). */
/** The steps wall's pools (the GLSL in the steps-wall patch, stepsPoolGain mirrors it): a gaussian across, `spread[0] + spread[1]` per unit
 *  of depth wide, falling as exp(-depth/fall) over a floor (0.10: at 0.06 the lower near wall measured 33-45 at night, the scorer asked 50-60). Wave 5: the spread was 0.45 + 0.35 per unit, so the
 *  fascia downlights' pools (every 1.33 m) merged into one vertical gradient; now they stay apart with darker gaps (ASSUMED). */
export const STEPS_POOL = {spread:[.3,.12], floor:.10, peak:1.6, fall:3.2} as const;
/** Wave 14: after dark the steps wall keeps this share of the scene's light on it, under the ambient cut (ASSUMED; night only). */
export const STEPS_WALL_FILL = .35;
/** Wave 32, F5 night (frontage baselines 8c4c42f5: "wv-waverley-steps' left ashlar wall a near-uniform bright cream wash, x 0-720 y 0-500";
 *  MEASURED on BASE: luma 85-195 there at 22:00 against 124-145 at noon, the near pier brighter than noon): on the wall's stone only (its
 *  skin, arris, surround, joint and window-bar vertex colours, STEPS_COLOURS; pass 2, own n1 capture: the bars left out read as bright crosses on the dimmed stone) the canopy lamps' pools (stepsPoolGain's light, and the scene's cut fill)
 *  are taken to `level`, and fall a further `low` of the way to dark over `fall` m down from the lamps' line, so the stone is lit from the
 *  lamps at its head and dims down the wall and between the pools, under its noon level everywhere. Night program only. ASSUMED. */
export const WAVERLEY_W32_STEPS_SKIN = { level: .55, low: .6, fall: 2.5 } as const;
export function w32StepsSkinGrade(): string {
  const G = WAVERLEY_W32_STEPS_SKIN, tones = [STEPS_COLOURS.skin, STEPS_COLOURS.skinArris, STEPS_COLOURS.skinSurround, STEPS_COLOURS.skinJoint, STEPS_COLOURS.skinBar]
    .map(h => `step(length(vColor.rgb-vec3(${rgb(h).map(v => v.toFixed(5)).join(',')})),0.002)`).join('+');
  return `// waverley-w32-steps-skin-begin (WAVERLEY_W32_STEPS_SKIN)
#ifdef USE_COLOR
{
  float w32Skin = min(1.0,${tones})*uStationLampLevel;
  float w32Grade = ${glsl(G.level)}*(1.0-${glsl(G.low)}*(1.0-exp(-max(0.0,vStepsPool.y-0.3)/${glsl(G.fall)})));
  totalEmissiveRadiance *= mix(1.0,w32Grade,w32Skin);
  reflectedLight.directDiffuse *= mix(1.0,w32Grade,w32Skin);
  reflectedLight.indirectDiffuse *= mix(1.0,w32Grade,w32Skin);
}
#endif
// waverley-w32-steps-skin-end`;
}
/** Wave 14: a steps-wall vertex whose pool `along` is `flag` or more takes `floor` of the pools' floor (the lobby's mat, floor and inner
 *  doorway; the flag is a whole number of the pools' 4 m period, so the gaussian is unchanged). ASSUMED; night only. */
export const STEPS_POOL_DIM = {flag:100, floor:.35} as const;
/** Wave 14 pass 2 (F5 night, the w14 steps p1 scorer: every tree the same cream near to far, washed, not lit; the near tree the
 *  brightest thing on the mall block from wv-balmoral-east-end): a steps-wall vertex whose pool `along` is under `-flag / 2` is a tree's,
 *  and keeps `q / steps` of the wall's share of the scene's light and of the pools' floor (the pools' peaks are kept, so it shades round), q = ceil(-along / 4) - flag / 4 (whole periods of the pools, so the
 *  gaussian is unchanged; stepsTreeAlong encodes it). ASSUMED; night only. */
export const STEPS_TREE_FILL = {flag:1000, steps:40} as const;
export const stepsTreeAlong = (along:number, fill:number) => along-4*(STEPS_TREE_FILL.flag/4+Math.round(Math.max(0,Math.min(1,fill))*STEPS_TREE_FILL.steps));
export const stepsTreeFill = (along:number) => along< -STEPS_TREE_FILL.flag/2?(Math.ceil(-along/4)-STEPS_TREE_FILL.flag/4)/STEPS_TREE_FILL.steps:1;
export const stepsPoolGain = (along:number, depth:number) => {const drop=Math.max(0,depth-.3),w=STEPS_POOL.spread[0]+STEPS_POOL.spread[1]*drop,a=(((along-2)/4+.5)%1+1)%1*4-2;
 return STEPS_POOL.floor*(along>=STEPS_POOL_DIM.flag-1?STEPS_POOL_DIM.floor:1)*stepsTreeFill(along)+STEPS_POOL.peak*Math.exp(-a*a/(w*w))*Math.exp(-drop/STEPS_POOL.fall);};
/** W24 C1 (the w23 crag p2 landing scorer and the wave-24 brief: by night the crag floodlit nearly as bright as the walls edge to edge,
 *  wv-castle-from-princes-st x 470-1180, y 380-520): on the rock's materials (`names`) only, the wash falls from the full at `down[1]`
 *  m (world y, the crest under the walls) to `foot` of it at `down[0]` m (pass 1b: .2 from 30 m left the rock's foot at 30 m under
 *  .2 of the crest's, against the wave-3 ruling that the flood reaches the foot, waverley-city-w3-calton-castle.test.ts), and across the face it dips by up to `across` in broad pools
 *  (two sines on world x, `pools` m: the lamps stand apart), so the walls read brighter than the rock. ASSUMED; night only. */
/** W25 C6 (both city baselines, 023634bf, and the wave-25 brief: the crag still lit nearly edge to edge, x 470-1180, y 385-520): the
 *  fall down the face starts higher, `down` [24,60] to [30,64] (the foot .5 to .45: the wave-3 ruling's grading at 30 and 43 m holds,
 *  waverley-city-w3-calton-castle.test.ts), and the pools across it are deeper, `across` .55 to .8, so whole stretches of rock fall dark
 *  between the lamps. ASSUMED; night only. */
/** W25 C3 (LAWN_NIGHT, waverley-city-ground.ts): after dark the near mown lawns darken and grey, by the night level. Night program only. */
const LAWN_NIGHT_GLSL = `
// lawn-night-begin
#ifdef WAVERLEY_CRISP_LAWN
diffuseColor.rgb = mix( diffuseColor.rgb, ${LAWN_NIGHT.dark.toFixed(2)}*mix( vec3( dot( diffuseColor.rgb, vec3( 0.2126, 0.7152, 0.0722 ) ) ), diffuseColor.rgb, ${LAWN_NIGHT.sat.toFixed(2)} ), crispLawn*uStationLampLevel );
diffuseColor.rgb *= 1.0 + ${LAWN_NIGHT.path.toFixed(2)}*gpOn*uStationLampLevel; // W26: the gardens' paths a touch lighter by night (LAWN_NIGHT.path)
#endif
// lawn-night-end`;
/** W31 C6 (both city baselines, 9f1ab05b: the crag lit almost evenly from the wall foot to the treeline, x 480-1180, y 390-520, a flat
 *  wash nearly as bright as the walls): over the rock's `down` fall, the face under the wall foot keeps `below` of it, rising to the
 *  full between `crest` m (world y; MEASURED, Node raycast from the castle eye: the rock in view spans 35-72 m, its top under the walls
 *  57-72 m). Above the wave-3 ruling's 56 m sample, so its grading at 43 and 30 m against 56 m holds. ASSUMED; night only. */
/** W32 C6 night (both city baselines, 8c4c42f5: the face still lit "fairly evenly from the wall foot down", x 480-1180, y 390-500;
 *  the brief: keep the graded flood, darken the lower rock): the fall `down` 30-64 m to 38-59 m, `foot` .45 to .4 and `below` .62 to .6,
 *  so the face from 35 to 47 m falls 20-30% further under the lit band at the wall foot, as far as the wave-3 ruling's 30 m sample (over
 *  .2 of the 56 m one) and the round-7 rock under the walls (lit at 52 m) allow (a lower `foot` alone, .25-.28, broke the first).
 *  ASSUMED; night only. */
export const CASTLE_NIGHT_ROCK = {names:['waverley-castle-crag','waverley-crag-scrub','waverley-ground-cover'] as readonly string[], down:[38,59] as const, foot:.4, across:.8, pools:[9,5], crest:[54,66] as const, below:.6} as const;
export const CASTLE_NIGHT = {colour:[1.0,0.72,0.42], gain:3.3, top:.5, fallFrom:50, fallTo:100, rockFrom:6, rockTo:60, northFrom:215, northTo:290, rock:.6} as const;
/** Wave 16 C1 (city scorer 1, 1e96ba5b: the floodlit walls "near-white and flat", wv-castle-from-princes-st night x 520-700, y 355-400 and
 *  x 930-1095, y 385-415, the right range (227,216,196); the Castle by night is lit from below, its walls brightest at the foot): on the
 *  Castle's walls and ranges (night only) the wash takes `gain` of CASTLE_NIGHT's (the day stone was lifted by waverley-city.ts
 *  CASTLE_RUBBLE, about 1.45 on the ranges and 1.3 on the curtains, so the same gain over it washed them out) and falls to `top` of
 *  itself between `fallFrom` and `fallTo` m up (world y: the curtains' feet at 58-80 m, their copings at 74-99 m), where the rock keeps
 *  CASTLE_NIGHT's longer fall. ASSUMED. */
/** Wave 17 C1 (city scorer, w16 castle p1: by night the battery and the curtain under the west range "pale cream and flat", (193,178,155)
 *  and (213,198,171) against the summit curtains' (102,93,82)): those low curtains stand at 58-75 m, under the fall's start, so they took
 *  the whole wash. The fall starts lower and ends sooner (58-90 to 40-82 m) and leaves a little more at the top (.35 to .4), so the low
 *  curtains fall up their faces as the summit's do; pass 2 (own capture: the battery still (195,170,131)): the monuments' gain .38 to
 *  .25; pass 2b (still (169,142,109) against the summit's (125,103,80)): the fall from 50-84 to 40-82 m. ASSUMED. */
/** W33 C1: the curtains' day stone about half its linear brightness (waverley-city.ts CASTLE_RUBBLE.curtain), so the monuments' gain
 *  .25 to .52 keeps their floodlit night (gain x stone within 2% of fe31e32c's; own capture c1: walls 131-133 against 134-137). */
/** W38 C1 night (both 37a7706a city briefs: the floodlit curtain "nearly even and near white", castle view x 515-1098, y 360-415): the
 *  walls' fall 40-82 m to 48-72 m, so over the north curtain's own height (feet about 57 m, MEASURED, the w24 crag plug; copings about 67 m, ASSUMED)
 *  the wash falls from about .8 at the lamps to about .45 at the coping, where it was .76 to .55; the summit copings (86-90 m) keep `top`. */
export const CASTLE_NIGHT_WALLS = {gain:{'waverley-city-monuments':.52,'waverley-building-walls':.22,'waverley-building-ashlar':.22,'waverley-building-tops':.7}, top:.4, fallFrom:48, fallTo:72} as const;
/** Calton Hill's floodlit monuments (round 7): the Nelson Monument (its OSM base, x 479.9..496.4, z -282.0..-265.7, MEASURED off
 *  waverley-scene.json) and the National Monument's columns (x 531.8..542.4, z -331.7..-301.3), each lit from its foot (ground about
 *  56 and 53 m) in warm white, `gain` at the foot falling by e over `reach` m to `floor`. ASSUMED strengths. */
export const CALTON_NIGHT = {colour:[1.0,0.84,0.62], gain:1.5, reach:16, floor:.45} as const;
/** W29 C4 (landing scorer, w29 calton p1: seated on the summit (NELSON_SEAT), Nelson's floodlit star base showed through the canopy's
 *  gaps by night as stray lit specks, d2 x 158-172, y 266-286): the flood lights only the tower, from its drum's foot (`foot` m, MEASURED:
 *  the seat 57.8 m plus the 3 m base) up and within `r` m of its axis (`at`, the OSM drum's centre; the fifth stage's parapet reaches
 *  about 4.2 m); the base is left at the dark hill's level. ASSUMED. */
export const CALTON_NELSON_FLOOD = {at:[488.2,-273.0] as const, r:4.6, foot:60.8,
  /** W36 C4 (both 43b84808 city baselines: by night Nelson "a flat cream cut-out", d2 x 134-156, y 180-262): the tower is lit from one
   *  side, its drum full where it faces `from` (x, z, a unit bearing: north-west, ASSUMED, about 84 degrees round from d2's eye, so the lit edge is d2's left limb) and
   *  `away` of that on its far side, so it rounds across its width; and above `fall` m over its foot it falls on to `top` of its foot's
   *  light, so the crown is the dimmest (own capture c1: at -.94, -.34 and a .55 top d2 saw the lit side nearly whole, still a cream
   *  cut-out). The National Monument is unchanged. ASSUMED. */
  /** W38 C4 (both 37a7706a city baselines: by night Nelson still "a flat bright cream cut-out", d2 x 134-156, y 185-262, beside an unlit
   *  obelisk; MEASURED on BASE: the tower's columns x 137-153 median luma about 80 by night against about 50 at noon): the tower's flood
   *  `gain` of CALTON_NIGHT's (the National Monument keeps the whole), its fall up the shaft sooner and deeper (`fall` [4,20] to [3,16],
   *  `top` .45 to .35) and its far side darker (`away` .3 to .22), so it reads graded and rounded, below its noon value. ASSUMED. */
  /** W38 landing fix (the w38 calton p1 landing scorer: the lit body a touch lower, the shadow side darker): `gain` .6 to .56, `fall`
   *  [3,16] to [2,14], `top` .35 to .3, `away` .22 to .21. The far side can go no darker: waverley-city-w36-calton.test.ts holds it over
   *  .2 of the lit side; the lit foot stays over the round-7 floor (waverley-city-monuments-r7.test.ts, .15 at 64.2 m: about .163). */
  from:[-.6,-.8] as const, away:.21, fall:[2,14] as const, top:.3, gain:.56} as const;
const CALTON_FLOOD = `
// calton-flood-begin
  float nelson = step(477.0,vStationLampWorld.x)*step(vStationLampWorld.x,499.0)*step(-285.0,vStationLampWorld.z)*step(vStationLampWorld.z,-263.0);
  float national = step(529.0,vStationLampWorld.x)*step(vStationLampWorld.x,545.0)*step(-334.0,vStationLampWorld.z)*step(vStationLampWorld.z,-299.0);
  nelson *= step(length(vStationLampWorld.xz-vec2(${CALTON_NELSON_FLOOD.at.map(v=>v.toFixed(1)).join(",")})),${CALTON_NELSON_FLOOD.r.toFixed(1)})*step(${CALTON_NELSON_FLOOD.foot.toFixed(1)}-0.2,vStationLampWorld.y); // W29: the tower only (CALTON_NELSON_FLOOD)
  float caltonFoot = mix(53.0,${CALTON_NELSON_FLOOD.foot.toFixed(1)},nelson);
  float caltonUp = max(0.0,vStationLampWorld.y-caltonFoot);
  float caltonFace = 1.0-0.85*abs(normalize(vStationLampNormal).y);
  float nelsonSide = mix(1.0, mix(${CALTON_NELSON_FLOOD.away.toFixed(2)}, 1.0, 0.5+0.5*dot(normalize(vStationLampNormal.xz+vec2(1e-4,0.0)), vec2(${CALTON_NELSON_FLOOD.from.map(v=>v.toFixed(2)).join(",")})))*mix(1.0, ${CALTON_NELSON_FLOOD.top.toFixed(2)}, smoothstep(${CALTON_NELSON_FLOOD.fall.map(v=>v.toFixed(1)).join(",")}, caltonUp)), nelson); // W36: rounded and graded (CALTON_NELSON_FLOOD.from)
  nelsonSide *= mix(1.0, ${CALTON_NELSON_FLOOD.gain.toFixed(2)}, nelson); // W38: the tower's own gain (CALTON_NELSON_FLOOD.gain)
  totalEmissiveRadiance += uStationLampLevel*max(nelson,national)*nelsonSide*vec3(${CALTON_NIGHT.colour.map(c=>c.toFixed(2)).join(",")})*diffuseColor.rgb
    *caltonFace*${CALTON_NIGHT.gain.toFixed(2)}*mix(${CALTON_NIGHT.floor.toFixed(2)},1.0,exp(-caltonUp/${CALTON_NIGHT.reach.toFixed(1)}));
// calton-flood-end`;

/** Wave 8: the west canopies' soffit glow after dark (linear, times their paint). ASSUMED. */
export const WAVERLEY_W8_SOFFIT_NIGHT=[1.6,1.2,.8] as const;
/** The booking hall after dark (e99bccb0 score: the dome glowed like daylit glass at 22:00, median 224). Nothing lights the glass from
 *  behind at night, so the dome and the laylights glow only with the pendants' light from below: bright over the lamp (the laylights over
 *  theirs, the dome over the room's middle), falling to the rim. The hall windows go dark. The opal globes glow, and each pools its light
 *  on the floor (a Gaussian `sigma` m wide, `gain` over the floor's colour). The shopfronts' glass is brighter at the top, where the
 *  shop's own lights are, than at the stall riser. ASSUMED amounts, linear. */
export const WAVERLEY_HALL_NIGHT = {colour:[.95,.66,.36], dome:[.03,.022], domeReach:[0,3.8], laylight:[.24,.012], laylightReach:[0,2.2], window:.04, glassColour:[.85,.72,.55],
  globe:[2.0,1.7,1.2], pool:{gain:.8,sigma:1.7}, shop:[.30,.62], shopColour:[.95,.70,.40],
  /** Wave 4 (station baseline: the globes threw no light on the walls, so the hall read closed at 22:00): each globe also pools its light
   *  on the upright faces round it, a Gaussian in 3-D about the globe `sigma` m wide, `gain` over the wall's colour. Pools, not a wash:
   *  the nearest wall is about 3.8 m off a globe, and the light stops under the entablature (`top` m over the floor), leaving the
   *  ceiling's beams dark. ASSUMED amounts. */
  wall:{gain:1.8,sigma:2.2,top:6.7},
  /** Wave 9 (station baseline 06b3b692, S5 night: "the side laylight bays fall half to black ... the globes should cast visible pools"):
   *  the 16 globes round the dome compartment (bookingHallLamps) light the laylight glass over them, `lampLay` glow falling to nothing
   *  `lampLayReach` m off a globe in plan (the bay-middle glow alone left the halves of the side bays by those globes dark), and pool their
   *  light on the beams and ceiling round them, a Gaussian in 3-D `halo.sigma` m wide, `halo.gain` over the paint (hall1 capture: 0.8 m
   *  washed the beams round the dome compartment end to end). And the laylights' floor (`laylight[1]`, far from a bay's middle) 0.012 ->
   *  0.07 (`laylightFloor`), so their far ends stay dim glass rather than black. ASSUMED amounts. All of it is drawn in the night
   *  program only (`w9`): the day program's text stays main 06b3b692's, byte for byte (common.md, the night-lighting fingerprints). */
  laylightFloor:.07,lampLay:.2,lampLayReach:2.0,
  /** Pass 2 (w9 hall p1 cmp score: the pools read as saturated copper streaks on the beams, mean 41,24,13 -> 70,43,24): gain 2.2 -> 1.2,
   *  a warm white light (`halo.colour`) on the paint half greyed (`halo.grey`), so the beam lightens more than it reddens. ASSUMED. */
  halo:{gain:1.2,sigma:.5,colour:[1,.9,.76],grey:.5},
  /** Wave 12 (station baseline 90b121cd, S5 item 4: "at night the paterae and lozenge ring are louder than wv1-c's subdued surround;
   *  darken them by about 30%"): the ceiling ornament (the faces 0.3-1.6 cm under the ceiling, facing down, WAVERLEY_HALL.spandrel)
   *  loses `ornament` of its night light. Night program only. ASSUMED amount. */
  ornament:.3} as const;
// Parenthesised: a negative number after a minus would read as GLSL's `--` (the e99bccb0 floors are below zero).
const glsl = (n:number):string => `(${n.toFixed(3)})`;
const vec2 = (p:readonly number[]):string => `vec2(${glsl(p[0]!)},${glsl(p[1]!)})`;
/** Wave 27 pass 2: the dome strip's night look (waverley-booking-hall.ts bookingHallNightDomeTexture) in place of the day atlas's. */
export const W27_HALL_DOME_NIGHT = `
// booking-hall-dome-night-begin
#ifdef USE_MAP
if ( vMapUv.x < 0.25 ) diffuseColor.rgb = mix( diffuseColor.rgb, texture2D( uHallNightDome, vec2( vMapUv.x * 4.0, vMapUv.y ) ).rgb, uStationLampLevel );
#endif
// booking-hall-dome-night-end`;
/** Wave 27 pass 3 (w27 hall p2 cmp score: the lighter day walls lit by the globes read light tan at night, box 280,690-320,750 rgb
 *  167,103,51 against BASE's 133,71,31): in the night program only, each of the walls' wave-27 paints (WAVERLEY_W27_WALLS, matched by
 *  its exact vertex colour) is taken back to the paint it replaced, and the station light already added on it corrected to match, so
 *  after dark the walls read as BASE's while by day they keep the new paint. The room's emission colour is `room`. */
export function w27HallWallsNight(room:readonly number[]):string {
  const lin = (hex:number):string => {const c = new THREE.Color(hex);return `vec3(${glsl(c.r)},${glsl(c.g)},${glsl(c.b)})`;};
  const P = WAVERLEY_HALL_PAINT, K = WAVERLEY_W27_WALLS;
  const swaps = (['wall','wallPanel','panel','pilaster','dado'] as const).map(k=>`if (length(diffuseColor.rgb-${lin(K[k])}) < 0.002) diffuseColor.rgb = ${lin(P[k])};`).join('\n');
  return `
// booking-hall-walls-night-begin
{
vec3 w27WallDay = diffuseColor.rgb;
${swaps}
totalEmissiveRadiance += uStationLampLevel*vec3(${room.map(glsl).join(',')})*(diffuseColor.rgb-w27WallDay);
}
// booking-hall-walls-night-end`;
}
/** The hall glass's night emission (waverley-booking-hall-glass): the dome is the glass within 4.4 m of the hall's axis, a window the
 *  upright glass outside it, a laylight the rest. */
export function bookingHallGlassNight(w9=true):string {
  const N = WAVERLEY_HALL_NIGHT, c = bookingHallFrame().centre, near = bookingHallPendants().map(p=>`length(vStationLampWorld.xz-${vec2(p)})`)
    .reduce((a,b)=>`min(${a},${b})`);
  const nearLamp = bookingHallLamps().map(p=>`length(vStationLampWorld.xz-${vec2(p)})`).reduce((a,b)=>`min(${a},${b})`);
  return `
// booking-hall-night-begin
float hallR = length(vStationLampWorld.xz-${vec2(c)});
float hallLay = ${near};
${w9?`float hallLampLay = ${nearLamp};
`:''}float hallDome = 1.0-step(4.4,hallR);
float hallWin = (1.0-hallDome)*(1.0-step(0.3,abs(vStationLampNormal.y)));
float hallGlow = hallDome*mix(${glsl(N.dome[0])},${glsl(N.dome[1])},smoothstep(${glsl(N.domeReach[0])},${glsl(N.domeReach[1])},hallR))
  + (1.0-hallDome)*(1.0-hallWin)*${w9?`max(mix(${glsl(N.laylight[0])},${glsl(N.laylightFloor)},smoothstep(${glsl(N.laylightReach[0])},${glsl(N.laylightReach[1])},hallLay)),
      ${glsl(N.lampLay)}*(1.0-smoothstep(0.0,${glsl(N.lampLayReach)},hallLampLay)))`:`mix(${glsl(N.laylight[0])},${glsl(N.laylight[1])},smoothstep(${glsl(N.laylightReach[0])},${glsl(N.laylightReach[1])},hallLay))`}
  + hallWin*${glsl(w9?WAVERLEY_W39_WALLS.nightWindow:N.window)};
totalEmissiveRadiance = mix(totalEmissiveRadiance,vec3(${N.glassColour.map(glsl).join(',')})*diffuseColor.rgb*hallGlow,uStationLampLevel);${w9?waverleyW45HallWindowsGlsl():''}
// booking-hall-night-end`;
}
/** The hall room's night light (waverley-booking-hall), its floor at world y `floor`: the globes (the only vertex colour this pale,
 *  WAVERLEY_HALL_PAINT.pendant) glow, and the floor and the walls take their pools. */
export function bookingHallRoomNight(floor:number,w9=true):string {
  const N = WAVERLEY_HALL_NIGHT, k = glsl(1/(2*N.pool.sigma*N.pool.sigma));
  const pools = bookingHallPendants().map(p=>{const d=`(vStationLampWorld.xz-${vec2(p)})`;return `exp(-dot(${d},${d})*${k})`;}).join('+');
  const H = WAVERLEY_HALL, gy = floor+H.height-H.pendantDrop-.05-H.globeRadius, kw = glsl(1/(2*N.wall.sigma*N.wall.sigma));
  const walls = bookingHallPendants().map(p=>{const d=`(vStationLampWorld-vec3(${glsl(p[0])},${glsl(gy)},${glsl(p[1])}))`;return `exp(-dot(${d},${d})*${kw})`;}).join('+');
  const ly = floor+H.height-H.beamDepth-.04-H.lampDrop-H.globeRadius, kh = glsl(1/(2*N.halo.sigma*N.halo.sigma));
  const halos = bookingHallLamps().map(p=>{const d=`(vStationLampWorld-vec3(${glsl(p[0])},${glsl(ly)},${glsl(p[1])}))`;return `exp(-dot(${d},${d})*${kh})`;}).join('+');
  return `
// booking-hall-lamps-begin
float hallGlobe = step(0.75,diffuseColor.r);
// Wave 7 pass 3 (w7 hall p2 cmp score: flat white octagons at night): the globe brightest where it faces down, falling to an eighth at its
// sides, so from the floor each reads as a lit sphere, not a disc (hall5 capture: a linear fall to a third still saturated flat).
totalEmissiveRadiance += uStationLampLevel*hallGlobe*(0.12+0.88*pow(max(0.0,-vStationLampNormal.y),2.0))*vec3(${N.globe.map(glsl).join(',')});
float hallFloor = step(0.9,vStationLampNormal.y)*(1.0-step(${glsl(floor+.3)},vStationLampWorld.y));
totalEmissiveRadiance += uStationLampLevel*hallFloor*min(1.0,${pools})*${glsl(N.pool.gain)}*vec3(${N.colour.map(glsl).join(',')})*diffuseColor.rgb;
float hallUpright = (1.0-step(0.3,abs(vStationLampNormal.y)))*(1.0-smoothstep(${glsl(floor+N.wall.top-1.0)},${glsl(floor+N.wall.top)},vStationLampWorld.y));
totalEmissiveRadiance += uStationLampLevel*hallUpright*min(1.0,${walls})*${glsl(N.wall.gain)}*vec3(${N.colour.map(glsl).join(',')})*diffuseColor.rgb;
${w9?`// Wave 9: each globe's pool on the beams and ceiling round it (WAVERLEY_HALL_NIGHT.halo); not on the globes themselves.
totalEmissiveRadiance += uStationLampLevel*(1.0-hallGlobe)*min(1.0,${halos})*${glsl(N.halo.gain)}*vec3(${N.halo.colour.map(glsl).join(',')})*mix(diffuseColor.rgb,vec3(dot(diffuseColor.rgb,vec3(0.2126,0.7152,0.0722))),${glsl(N.halo.grey)});
// Wave 12: the ceiling ornament round the dome subdued (WAVERLEY_HALL_NIGHT.ornament). (Wave 43: and under the sunk ribs, w43OrnBand.)
float hallOrn = step(0.5,-vStationLampNormal.y)*${w43OrnBand(floor+H.height)};
totalEmissiveRadiance *= 1.0-${glsl(N.ornament)}*uStationLampLevel*hallOrn;
`:''}// booking-hall-lamps-end`;
}
/** Wave 32, S5 night (station baseline 8c4c42f5 s1, section 3: "wv-booking-hall: the globes look lit but cast no visible pools, and the
 *  ceiling has an even warm brown wash"): over the entablature (from `from` m over the floor; the walls keep their own pools), every face
 *  but a globe takes the light of the globes round it, a Gaussian in 3-D `sigma` m wide about each globe (the 16 round the dome
 *  compartment and the 8 pendants, at their modelled heights): far from every globe its light (the scene's and the station's warm fill)
 *  falls to `dark`, and near one it gains a warm pool, `gain` over the paint in the halo's warm white (WAVERLEY_HALL_NIGHT.halo.colour),
 *  so the ceiling reads lit from the globes and darker away from them. Night program only (the patch's night diffuse hook). ASSUMED. */
export const WAVERLEY_W32_HALL_CEILING = { from: 6.9, sigma: .9, dark: .35, gain: .3 } as const; // pass 2 (own n1 capture: sigma 1.5 / gain 0.5 lit the whole dome surround, the hall box's luma median 20 -> 49); pass 3 (own n2: at 0.12 the pools hardly read): 0.3
export function w32HallCeiling(floor:number):string {
  const C = WAVERLEY_W32_HALL_CEILING, H = WAVERLEY_HALL, k = glsl(1/(2*C.sigma*C.sigma));
  const ly = floor+H.height-H.beamDepth-.04-H.lampDrop-H.globeRadius, gy = floor+H.height-H.pendantDrop-.05-H.globeRadius;
  const near = [...bookingHallLamps().map(p=>[p[0],ly,p[1]] as const),...bookingHallPendants().map(p=>[p[0],gy,p[1]] as const)]
    .map(([x,y,z])=>{const d=`(vStationLampWorld-vec3(${glsl(x)},${glsl(y)},${glsl(z)}))`;return `exp(-dot(${d},${d})*${k})`;}).join('+');
  return `// waverley-w32-hall-ceiling-begin (WAVERLEY_W32_HALL_CEILING)
{
  float w32High = step(${glsl(floor+C.from)},vStationLampWorld.y)*(1.0-step(0.75,diffuseColor.r))*uStationLampLevel;
  float w32Near = min(1.0,${near});
  float w32Fall = mix(1.0,mix(${glsl(C.dark)},1.0,w32Near),w32High);
  reflectedLight.directDiffuse *= w32Fall;
  reflectedLight.indirectDiffuse *= w32Fall;
  totalEmissiveRadiance *= w32Fall;
  totalEmissiveRadiance += w32High*w32Near*${glsl(C.gain)}*vec3(${WAVERLEY_HALL_NIGHT.halo.colour.map(glsl).join(',')})*diffuseColor.rgb;
}
// waverley-w32-hall-ceiling-end`;
}
/** Wave 34, S5 day (station baselines dc25aa63, both scorers: the ceiling round the dome "crushes to black", wv-booking-hall x 100-380 and
 *  900-1180, y 0-480, "c is dark but keeps its panelling"; "globes are unlit by day; c's are lit"): R-wv1-c's ceiling MEASURED at luma
 *  12-15, an eighth of its frieze's 112; BASE's 1.6 to its frieze's 71 (own h1 capture: a gain of 0.17 left 18 and the ornament loud at 40). By day, over the entablature (`from` m over the floor), the faces
 *  looking down take a fill of `gain` over their paint, `grey` of it neutral (the paint alone reads red), the uprights `upright` of that,
 *  and the globes shine (`globe`, the share at their sides `rim`). It all goes with the daylight (1 - the night level). ASSUMED gains. */
export const WAVERLEY_W34_HALL_DAY = { from: 6.9, gain: .105, grey: .4, upright: .2, globe: [2.4,2.15,1.7], rim: .5 } as const;
export function w34HallDay(floor:number):string {
  const D = WAVERLEY_W34_HALL_DAY;
  return `
// waverley-w34-hall-day-begin
float w34Day = 1.0-uStationLampLevel;
float w34Globe = step(0.75,diffuseColor.r);
float w34Down = mix(${glsl(D.upright)},1.0,smoothstep(0.3,0.9,-vStationLampNormal.y))*step(${glsl(floor+D.from)},vStationLampWorld.y);
vec3 w34Paint = mix(diffuseColor.rgb,vec3(dot(diffuseColor.rgb,vec3(0.2126,0.7152,0.0722))),${glsl(D.grey)});
totalEmissiveRadiance += w34Day*(1.0-w34Globe)*w34Down*${glsl(D.gain)}*w34Paint;
totalEmissiveRadiance += w34Day*w34Globe*mix(${glsl(D.rim)},1.0,max(0.0,-vStationLampNormal.y))*vec3(${D.globe.map(glsl).join(',')});
// waverley-w34-hall-day-end`;
}
/** The shopfronts' glass (waverley-concourse-units, the one trim colour bluer than green), lit from within, graded up the glass from a
 *  floor at world y `floor`. */
export function shopfrontNight(floor:number,w14=true):string {
  const N = WAVERLEY_HALL_NIGHT, F = WAVERLEY_SHOP_FITOUT;
  return w14 ? `
// shopfront-night-begin
float shopGlass = step(diffuseColor.g+0.002,diffuseColor.b);
float shopY = vStationLampWorld.y-${glsl(floor)};
float shopAlong = dot(vStationLampWorld.xz,vec2(-vStationLampNormal.z,vStationLampNormal.x));
float shopGrade = mix(${glsl(F.grade[0])},${glsl(F.grade[1])},smoothstep(0.6,2.45,shopY)) + ${glsl(F.ceiling)}*smoothstep(2.1,2.4,shopY);
float shopShelf = 1.0-${glsl(F.shelfDark)}*step(${glsl(1-F.shelf/F.shelfPitch)},fract((shopY-0.6)/${glsl(F.shelfPitch)}))*step(0.6,shopY)*step(shopY,2.0);
float shopPost = 1.0-${glsl(F.postDark)}*step(${glsl(1-F.post/F.postPitch)},fract(shopAlong/${glsl(F.postPitch)}));
vec2 shopCell = floor(vec2(shopAlong/${glsl(F.stock)},shopY/${glsl(F.shelfPitch)}));
float shopStock = 1.0-${glsl(F.stockVary)}*fract(sin(dot(shopCell,vec2(12.9898,78.233)))*43758.5453);
totalEmissiveRadiance += uStationLampLevel*shopGlass*shopGrade*shopShelf*shopPost*shopStock*vec3(${N.shopColour.map(glsl).join(',')});
// shopfront-night-end` : `
// shopfront-night-begin
float shopGlass = step(diffuseColor.g+0.002,diffuseColor.b);
float shopGrade = mix(${glsl(N.shop[0])},${glsl(N.shop[1])},smoothstep(0.45,2.45,vStationLampWorld.y-${glsl(floor)}));
totalEmissiveRadiance += uStationLampLevel*shopGlass*shopGrade*vec3(${N.shopColour.map(glsl).join(',')});
// shopfront-night-end`;
}
/** Wave 14 pass 2 (block p1 cmp score, "blocks S5" 4: "the shopfront glass a flat cream wash at night; dimmer, with interior fit-out or a
 *  gradient"): in the night program only, the glass dimmer (`grade`, linear, foot to head, under the old 0.30-0.62) with a brighter band
 *  under the shop's ceiling lights (`ceiling`), and the fit-out seen through it: shelves (`shelf` m deep every `shelfPitch` m, from 0.6
 *  to 2.0 m, `shelfDark` darker), uprights (`post` m every `postPitch` m along the glass) and stock in `stock` m lots, each up to
 *  `stockVary` darker. ASSUMED. */
export const WAVERLEY_SHOP_FITOUT = {grade:[.08,.3] as const, ceiling:.22, shelf:.07, shelfPitch:.42, shelfDark:.7, post:.08, postPitch:.9, postDark:.6, stock:.3, stockVary:.45} as const;

/** Wave 27 night (station baselines 1abe832f): `fill`, linear, of the paving's own colour added after dark between the pendants' pools
 *  (p11-east x 0-450, y 600-800 near black, MEASURED 3,6,17), for about 15-20 sRGB there; `rails`, the distant rails' line colour at
 *  full night (sRGB; by day 0xc3c8cc): a dim steel line a little over the night ballast, not a white glow. Pass 2 (own capture p1: the
 *  fill lifted 3-6 to 15-23 there but cool, the rails at 0x3a3f46 near lost in the Mound's throat): the fill a shade warm, the rails a step up. ASSUMED, set from captures. */
/** Wave 28 night (w28 platforms p7 cmp score: "the night Mound trackbed near-black", wv-waverley-bridge-mound x 0-1280, y 650-800
 *  MEASURED 10,11,20 on p7 against BASE's 18,27,46, the rails "glowing wires" over it): wave 28's warm tint (WAVERLEY_W28_TRACKBED)
 *  cut the blue night light the west fan's ground, ballast and sleepers had. `trackbed`: after dark, a fill of their own colour, linear,
 *  where the tint is laid (the same west ramp and, on the ground, the same track-level band), for about 18-25 luma there; `spill`, a
 *  further share of it warm toward the platform ends, from `spillAt` [x where it starts, x where it is full] m (the platforms' west ends
 *  are about x -40, the ramp's east foot). `rails`: the distant rails' night colour (wave 27's 0x474d55 read as wires over the darker
 *  ground), a step down. Night program only. The paving fill p1-p7 carried here is withdrawn (same score: it flattened the pools
 *  between them, 3.4x to 1.7x). ASSUMED, set from captures. */
/* Pass 9 (w28 p8 cmp score: the night Mound trackbed 22 luma against BASE's 26, x 0-1280 y 650-800 MEASURED 26,21,26, the sleepers
 * hard to read): the fill raised for BASE's luma, warm, and the sleepers' share `sleepers` times it so they stand off the ballast
 * (own capture p9 at 1.9 times p8's fill: 36 luma, over; now 1.43 times, interpolated for about 29). */
export const WAVERLEY_W28_NIGHT={trackbed:[.072,.057,.043] as const,spill:[.086,.05,.021] as const,spillAt:[-75,-42] as const,sleepers:1.6,rails:0x24272b} as const; // wave 43 pass 3: 0x30343a -> 0x24272b, a step under the darker day line (WAVERLEY_W43_BALLAST.rails), so it stays well under it
export const WAVERLEY_W27_NIGHT={fill:[.026,.024,.022] as const,rails:0x474d55,fall:[.3,9] as const} as const;
/** Wave 29 night (station baseline 47e0174d s1, section 3: "the gaps between pools are very dark for a working station", wv-platform-11-east
 *  x 0-450, y 600-800, MEASURED 18,21,31 on BASE; "the platform ends are dark" in the Mound view): wave 27's fill on the paving after dark
 *  times `fill` by channel, warmer, kept gathered and thinned by its noise (WAVERLEY_W27_NIGHT.fall), so the stretches between the pools are a
 *  low lamp-warm grey, not a flat wash: the pools stay well over twice the floor between. Night program only. ASSUMED, set from captures. */
/* Pass 2 (own capture p1: the gaps 18,21,31 -> 35,34,40 but the pool at x 600-700, y 600-700 only 58.6, 1.7x the floor, BASE 2.2x; the
 * paler day flags (WAVERLEY_W29_PLATFORMS.tone) lift the floor's moonlight too): the fill warm with no more green, so its hue warms and
 * the floor rises less. */
/* Pass 3 (own capture p2: the gaps 31 luma, the pool 58.8, 1.9x, still under BASE's 2.2x: the pools are the lamps' decals, which the
 * paler flags do not scale, while the moon and sky light on the floor rose with them): `moon`, after dark only, the paving's moon and sky
 * light (direct and indirect) scaled back by the day lift (WAVERLEY_W29_PLATFORMS.tone), so the floor between the pools keeps BASE's
 * cool level and the fill, a step up and warm, is what lifts it. */
/* Pass 5 (own capture p4, MEASURED wv-platform-11-east night: the gaps x 0-450, y 600-800 35,34,36 against the pool x 600-700, y 600-700
 * at 59.4, 1.7x, BASE 2.2x; the floor there is mostly the fill): `fill` times about 0.62, for gaps near 27, warm. */
/* Landing pass 2: `strip`, the share of the paving's fill (at its noise's middle) the guidance strip takes after dark, with the paving's night ambient cut. */
/* Pass 2c (own capture q2b: at .65 with its glow gone the strip read 11-12 against the paving's 23-26 at wv-platform-11-east y 760, a
 * near-black stripe, MEASURED): `strip` 1.15, for about 0.8 of the paving beside it (its darker map keeps it under). */
/* Pass 2d (own capture q2c: at 1.15, even, the strip read 17 against 23-26 in wv-platform-11-east but 23-24 against 18-19 in wv-platform-5-west
 * y 760, where the paving's fill thins by its noise, MEASURED): the strip's fill thins by the same noise (WAVERLEY_W27_NIGHT.fall, the
 * same value noise as guideWearNoise), `strip` .9 of it, so its darker map keeps it under the paving everywhere. */
export const WAVERLEY_W29_NIGHT={strip:.9,fill:[1.05,.87,.59] as const,moon:WAVERLEY_W29_PLATFORMS.tone.map(k=>1/k) as unknown as readonly [number,number,number]} as const;
/** Wave 32, S3 night (both 8c4c42f5 station baselines: "the deck between lamp pools is very dark for a working station",
 *  wv-platform-5-west x 0-600 y 500-800, wv-platform-11-east x 0-460 y 560-800; MEASURED on BASE: luma median 16 and 26): the paving's lamp fill
 *  (WAVERLEY_W27_NIGHT.fill x WAVERLEY_W29_NIGHT.fill) raised by `lift` of itself, flat (no wear fall-off), so the floor between the pools
 *  rises evenly and the pools keep their peaks; the guidance strip (WAVERLEY_W29_NIGHT.strip) takes the same lift, so it stays at the paving's
 *  level. Night program only. ASSUMED. */
// Pass 2 (own n3 capture: the open platform ends beyond the roof took the lift too, a brown lit deck with no lamp over it in
// wv-north-bridge-side and under Waverley Bridge in wv-waverley-bridge-mound): only under the shed, between its west and east ends
// (`west`, `east`: each a line x = a + b z through the roof footprint's end corners, MEASURED from waverley-roof userData.roofFootprint),
// feathered `feather` m inside them.
export const WAVERLEY_W32_PAVING_LIFT = { lift: 1.0, west: [-74.75, .269] as const, east: [314.67, .2652] as const, feather: 6 } as const;
/** Wave 34: the shares of the night sky's and moon's light the platform edges and warning strip keep after dark: the paving's
 *  (station-platform-ambient above, 0.15 and 0.45), cut further for their paler paint, and
 *  `fill` of its warm fill (capture d1, all of it: the coper 87,77,67 against the deck's 36, a tan glow with no lamp by). ASSUMED. */
export const WAVERLEY_W34_EDGE_NIGHT = { sky: .12, moon: .3, fill: .35 } as const;
/** Wave 38: under the shed (WAVERLEY_W32_PAVING_LIFT's ends and feather), a GLSL factor of vStationLampWorld. */
export const w32ShedGlsl = (): string => {
  const L = WAVERLEY_W32_PAVING_LIFT, x = (e: readonly number[]) => `(${glsl(e[0]!)}+${glsl(e[1]!)}*vStationLampWorld.z)`;
  return `smoothstep(${x(L.west)},${x(L.west)}+${glsl(L.feather)},vStationLampWorld.x)*(1.0-smoothstep(${x(L.east)}-${glsl(L.feather)},${x(L.east)},vStationLampWorld.x))`;
};
export const w32PavingLift = (share: string): string => {
  const L = WAVERLEY_W32_PAVING_LIFT, x = (e: readonly number[]) => `(${glsl(e[0]!)}+${glsl(e[1]!)}*vStationLampWorld.z)`;
  return `totalEmissiveRadiance += uStationLampLevel*diffuseColor.rgb*vec3(${WAVERLEY_W27_NIGHT.fill.map((k,i)=>glsl(k*WAVERLEY_W29_NIGHT.fill[i]!*L.lift)).join(',')})*${share}`
    +`*smoothstep(${x(L.west)},${x(L.west)}+${glsl(L.feather)},vStationLampWorld.x)*(1.0-smoothstep(${x(L.east)}-${glsl(L.feather)},${x(L.east)},vStationLampWorld.x)); // wave 32 (WAVERLEY_W32_PAVING_LIFT)`;
};
/* Pass 4 (w27 platforms p1 cmp score: the open platform away from pools, wv-north-bridge-side x 500-800, y 600-800, 15 -> 25 "plausible,
 * but flat"): `fall`: the fill scaled from fall[0] to full by soft world noise fall[1] m across (the paving's own flagWearNoise), so it
 * gathers and thins across the platform, not one even lift. ASSUMED. */
/** Wave 30 (F3 night, frontage baseline 4a847bfc s2, section 3: in wv-roof-from-north-bridge, x 1000-1280 y 600-800, the near North
 *  Bridge parapet renders saturated blue, 0,41,119, with pure black panels, flat and unlit): on every parapet face (marked by a negative
 *  northBridgeDeck, waverley-frontage.ts) the moon and sky light is taken `moon` of the way to its own luminance, so the blue paint reads
 *  moonlit blue, not saturated; on the deck-side and top faces (no extra sun) each standard's lantern (NB_LAMP_HEADS) throws a warm pool
 *  falling off across the ground (`pool`), at `gain`. Both parapets alike. Night program only (the diffuse hook).
 *  Pass 2 (the w30 bridges p1 HOLD score: pass 1's uniform lamplight read a flat warm wash brighter than noon, the coping 151,128,98 all
 *  along, the frame a slate 62,67,74; asked: pools peaking about 110,95,75 by a lamp, 30-40,38-45,55-70 between, the frame about
 *  30,45,80, the panels 55-65 luma). ASSUMED, tuned from captures. */
// pass 2 own capture br30c (gaussian pools over 9 m at gain 1.0 on a greyed albedo capped at 0.35): by a lamp the Calton view's
// panels read 197,179,157 and its frame posts a slate 158,164,147, and the roof view's frame 58,63,61: the pool now flat to `pool[0]` m
// and gone by `pool[1]` m, the lamp taken on the paint in proportion to its own lightness (albedo times its luma), so the pale coping
// and panels catch it and the blue frame stays moonlit blue
// pass 2c own capture br30d: by the Calton view's lamp the coping 181,161,139 and panels 159,142,124 (too bright), the roof view's frame in
// moon shade 7,13,32 (too dark): gain 0.09 (was 0.23), the lamp on upright faces `upright` of that on tops, and a moonlit floor (`floor`
// of the paint's own colour, added only where the moon and sky give less) so faces in shade stay moonlit blue
// pass 2d own capture br30e: the frame right (26,52,84 roof, 30,54,82 Calton), but the panels 95,94,89 (roof) and 113,106,92 (Calton) over
// the 55-65 luma asked and the Calton coping 134,124,105 over ~110,95,75: the floor halved, the uprights 0.35, the gain 0.075
// pass 2e own capture br30f: the panels right (55 roof, 71 Calton) but the frame dark (11,27,48 roof, 23,34,64 Calton) and the copings
// not warm (Calton 90,86,95, roof by a lamp 68,65,56): the floor back to 0.07 on dark paint, falling to half on the pale (the paint's
// luma, `floor` times 1.5-1.5 luma, clamped), and the lamp on tops 0.12 with the uprights 0.22 of that
// pass 2f own capture br30g: frame and panels right, but the copings' fronts unchanged (Calton 90,86,95, roof 68,65,56): they are
// uprights, held to the panels' share. The coping's band (`coping` m over the deck to the top) takes the tops' full lamp
// pass 2g own capture br30h: the Calton coping front by its lamp 146,129,118, over ~110,95,75 and cool: the band at `band` 0.4 of the
// tops' lamp, and the moon greyed 0.7 of the way (was 0.5)
// pass 3 (the w30 bridges p2 HOLD score: in wv-calton-hill-from-north-bridge night the coping face, x 0-1280 y 636-650, ~109 luma all
// along, at or over its own noon ~106, a flat pink-beige with no falloff): the greyed moon lifted the pale coping's sRGB luma (86 with no
// lamp, BASE 64), so on the coping's paint (pass 3d: its band; the panels and frame under it untouched) the moon and sky keep `copingMoon`
// 0.4, the band takes 0.08 of the tops' lamp (was 0.4), and the pool is full only to 2 m and gone by 12 m (was 6-16), so it falls off
// pass 3d own capture br30m: copingMoon 0.3 moved nothing (the Calton coping 73-82): the paint's luma in the program is not the vertex
// colour's, so the coping is found by its band (`coping`, 0.85 m over the deck to the top), as the lamp's band is
// pass 3c own capture br30l: the Calton coping 72-82 luma across the frame (noon 101-116), over the ~60-70 asked: copingMoon 0.3 (was 0.4)
// pass 3 own capture br30k: with the pool measured round the lantern's foot the near parapet (about 8 m across) fell out of every pool and
// wv-roof-from-north-bridge's coping went flat (65,62,54 p10 to p90): the distance is taken along the bridge (`axis`, MEASURED from the
// frame's ends) with the across part at `across` 0.7 (0.5 let the lamp across the road, ~16 m, light the far parapet a third), so the pool falls off along the parapet and still reaches it
// pass 3e own capture br30n: still 73-82 - the moonlit floor filled back what the dimmer moon took, and the band's lamp is most of the
// rest: the band 0.04 (was 0.08) and the coping's floor at `copingFloor` 0.6
export const NB_PARAPET_NIGHT = { gain: 0.12, upright: 0.22, coping: [0.85, 1.0] as readonly number[], band: 0.04, floor: 0.07, copingMoon: 0.3, copingFloor: 0.6, pool: [2, 12] as readonly number[], axis: [0.272, 0.962] as readonly number[], across: 0.7, moon: 0.7, colour: [1.0, 0.69, 0.38] } as const;
/** Wave 32, station night (both 8c4c42f5 station baselines, s1 section 3: "wv-footbridge-p11 x 770-890 y 390-510 and x 675-830 y 380-425:
 *  the stair's abutment and soffit are brighter and warmer at night than by day, with no lamp to light them"). MEASURED by ray from the
 *  frozen camera: those pixels are North Bridge's piers and outer-arch rib (waverley-frontage-structure, x 120-140, y 3-10), and BASE
 *  measured them night (68,54,47) / (92,82,77) against noon (49,46,41) / (42,47,51). The cause is the north-bridge-wash: the deck's street
 *  lamps (`streetWash`) and the arch floodlights (`archWash`) light every pier face, including those inside the station under its roof,
 *  where neither lamp can reach. Under the roof (`z`: the roof footprint's north and south edges at the bridge, MEASURED from
 *  waverley-roof userData.roofFootprint, each a line z = a + b x, feathered `feather` m outside it) and below `top` (m, the faces seen over the
 *  roof from wv-north-bridge-west, y 11.4-13.4, keep their wash) the wash keeps `keep`, the platform lamps' spill on the piers. Night
 *  program only. ASSUMED keep. */
export const WAVERLEY_W32_NB_UNDER_ROOF = { north: [-53.1, -0.3237] as const, south: [57.93, -0.2724] as const, feather: 3, top: [10.0, 11.5] as const, keep: .15 } as const;
export function w32NorthBridgeUnderRoof(): string {
  const U = WAVERLEY_W32_NB_UNDER_ROOF;
  return `// waverley-w32-nb-under-roof-begin (WAVERLEY_W32_NB_UNDER_ROOF)
  float w32NbNorth = ${glsl(U.north[0])}+${glsl(U.north[1])}*vStationLampWorld.x;
  float w32NbSouth = ${glsl(U.south[0])}+${glsl(U.south[1])}*vStationLampWorld.x;
  float w32NbUnder = smoothstep(w32NbNorth-${glsl(U.feather)},w32NbNorth,vStationLampWorld.z)*(1.0-smoothstep(w32NbSouth,w32NbSouth+${glsl(U.feather)},vStationLampWorld.z))
    *(1.0-smoothstep(${glsl(U.top[0])},${glsl(U.top[1])},vStationLampWorld.y));
  streetWash *= mix(1.0,${glsl(U.keep)},w32NbUnder);
  archWash *= mix(1.0,${glsl(U.keep)},w32NbUnder);
  // waverley-w32-nb-under-roof-end`;
}
const NB_PARAPET_NIGHT_GLSL = `
// north-bridge-parapet-night-begin
{
  float nbAll = (1.0-step(-0.5,vNorthBridgeDeck))*uStationLampLevel;
  float nbPar = nbAll*(1.0-step(0.001,vBridgeSun));
  reflectedLight.directDiffuse = mix(reflectedLight.directDiffuse,vec3(dot(reflectedLight.directDiffuse,vec3(0.2126,0.7152,0.0722))),nbAll*${NB_PARAPET_NIGHT.moon.toFixed(2)});
  reflectedLight.indirectDiffuse = mix(reflectedLight.indirectDiffuse,vec3(dot(reflectedLight.indirectDiffuse,vec3(0.2126,0.7152,0.0722))),nbAll*${NB_PARAPET_NIGHT.moon.toFixed(2)});
  float nbCoping = smoothstep(${NB_PARAPET_NIGHT.coping.map(v=>v.toFixed(2)).join(',')},vStationLampWorld.y+vNorthBridgeDeck)*nbAll;
  reflectedLight.directDiffuse *= 1.0-${(1-NB_PARAPET_NIGHT.copingMoon).toFixed(2)}*nbCoping;
  reflectedLight.indirectDiffuse *= 1.0-${(1-NB_PARAPET_NIGHT.copingMoon).toFixed(2)}*nbCoping;
  totalEmissiveRadiance += nbAll*(1.0-${(1-NB_PARAPET_NIGHT.copingFloor).toFixed(2)}*smoothstep(${NB_PARAPET_NIGHT.coping.map(v=>v.toFixed(2)).join(',')},vStationLampWorld.y+vNorthBridgeDeck))*max(vec3(0.0),${NB_PARAPET_NIGHT.floor.toFixed(3)}*clamp(1.5-1.5*dot(diffuseColor.rgb,vec3(0.2126,0.7152,0.0722)),0.5,1.0)*diffuseColor.rgb-reflectedLight.directDiffuse-reflectedLight.indirectDiffuse);
  float nbPool = 0.0;${NB_LAMP_HEADS.map(([x,,z],i,_h,A=NB_PARAPET_NIGHT.axis.map(v=>v.toFixed(3)).join(','),B=[NB_PARAPET_NIGHT.axis[1]!,-NB_PARAPET_NIGHT.axis[0]!].map(v=>v.toFixed(3)).join(','))=>`
  vec2 nbL${i} = vStationLampWorld.xz-vec2(${x.toFixed(2)},${z.toFixed(2)}); nbPool += 1.0-smoothstep(${NB_PARAPET_NIGHT.pool.map(v=>v.toFixed(1)).join(',')},length(vec2(dot(nbL${i},vec2(${A})),${NB_PARAPET_NIGHT.across.toFixed(2)}*dot(nbL${i},vec2(${B})))));`).join('')}
  vec3 nbAlbedo = diffuseColor.rgb*dot(diffuseColor.rgb,vec3(0.2126,0.7152,0.0722));
  totalEmissiveRadiance += nbPar*min(nbPool,1.0)*mix(${NB_PARAPET_NIGHT.upright.toFixed(2)},1.0,max(max(normalize(vStationLampNormal).y,0.0),${NB_PARAPET_NIGHT.band.toFixed(2)}*smoothstep(${NB_PARAPET_NIGHT.coping.map(v=>v.toFixed(2)).join(',')},vStationLampWorld.y+vNorthBridgeDeck)))*${NB_PARAPET_NIGHT.gain.toFixed(3)}*vec3(${NB_PARAPET_NIGHT.colour.map(v=>v.toFixed(2)).join(',')})*nbAlbedo;
}
// north-bridge-parapet-night-end`;
export function createWaverleyGlow(scene: THREE.Object3D, sky?: THREE.Mesh): NightLayer & {dispose():void} {
  const level = {value:0}, undo: (()=>void)[] = [];
  const nightPrograms: THREE.Material[] = [];
  const hasNight = () => level.value > .003;
  const hotel = scene.getObjectByName('waverley-balmoral-facade');
  const box = hotel ? new THREE.Box3().setFromObject(hotel) : new THREE.Box3();
  // The tower and the protruding corner domes extend beyond the body facade.
  // A body-only selector lit pinnacle tips but rejected the built ogee bell.
  const tower = scene.getObjectByName('waverley-balmoral-tower');
  const towerBox = new THREE.Box3();
  if(tower)box.union(towerBox.setFromObject(tower));
  const patch = (name:string, colour: readonly number[], select = '1.0', snow = false, extra: string | ((night: boolean) => string) = '', ambient=false,
    vertexInput?: { declaration: string; varying: string; assignment: string },
    night?: { code?: string; declarations?: string; uniforms?: Record<string, THREE.IUniform>; afterEmission?: string; diffuse?: string; fog?: string }):void => {
    const mesh = scene.getObjectByName(name) as THREE.Mesh | undefined;
    const m = mesh?.material as THREE.MeshLambertMaterial | undefined;
    if (!m?.isMeshLambertMaterial) return;
    const before = m.onBeforeCompile, key = m.customProgramCacheKey;
    const hasVariant = !!night || typeof extra === 'function';
    m.onBeforeCompile = (shader,renderer) => {
      before.call(m,shader,renderer);
      shader.uniforms.uStationLampLevel = level;
      shader.uniforms.uStationLampSnow = surfaceUniforms.snowCover;
      shader.uniforms.uStationLampFog = surfaceUniforms.fog;
      const lit = hasNight(), effect = lit ? night : undefined;
      if (effect?.uniforms) Object.assign(shader.uniforms,effect.uniforms);
      shader.vertexShader = shader.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 vStationLampWorld;\nvarying vec3 vStationLampNormal;')
        .replace('#include <project_vertex>','#include <project_vertex>\nvStationLampWorld = (modelMatrix * vec4(transformed,1.0)).xyz;\nvStationLampNormal = normalize(mat3(modelMatrix)*objectNormal);');
      shader.fragmentShader = shader.fragmentShader.replace('#include <common>','#include <common>\nuniform float uStationLampLevel;\nuniform float uStationLampSnow;\nuniform float uStationLampFog;\nvarying vec3 vStationLampWorld;\nvarying vec3 vStationLampNormal;')
        .replace('#include <emissivemap_fragment>',`#include <emissivemap_fragment>
// station-light-begin: glowing glazing follows its cassette bars, never the opaque snow.
totalEmissiveRadiance += uStationLampLevel * vec3(${colour.join(',')}) * diffuseColor.rgb * (${select})${snow ? ' * (1.0 - uStationLampSnow)' : ''};
// station-light-end
${typeof extra === 'function' ? extra(lit) : extra}${effect?.code ? '\n'+effect.code : ''}`);
      if (effect?.declarations) shader.fragmentShader = shader.fragmentShader
        .replace('#include <common>',`#include <common>\n${effect.declarations}`);
      // The previous hook inserts the window light after emissivemap_fragment.
      if (effect?.afterEmission) shader.fragmentShader = shader.fragmentShader
        .replace('#include <lights_lambert_fragment>', `${effect.afterEmission}\n#include <lights_lambert_fragment>`);
      if (effect?.diffuse) shader.fragmentShader = shader.fragmentShader
        .replace('#include <lights_fragment_end>', `#include <lights_fragment_end>\n${effect.diffuse}`);
      // The skyline hook may have expanded fog_fragment. This next chunk is
      // still present and the colour it receives has already passed through fog.
      if (effect?.fog) shader.fragmentShader = shader.fragmentShader
        .replace('#include <premultiplied_alpha_fragment>', `#if defined( USE_FOG ) && !defined( FOG_EXP2 )\n${effect.fog}\n#endif\n#include <premultiplied_alpha_fragment>`);
      if (vertexInput) {
        const {declaration,varying,assignment} = vertexInput;
        shader.vertexShader = shader.vertexShader
          .replace('#include <common>', `#include <common>\n${declaration}\n${varying}`)
          .replace('#include <begin_vertex>', `#include <begin_vertex>\n${assignment}`);
        shader.fragmentShader = shader.fragmentShader.replace('#include <common>', `#include <common>\n${varying}`);
      }
      if(ambient)shader.fragmentShader=shader.fragmentShader.replace('#include <lights_fragment_end>',`#include <lights_fragment_end>
// station-platform-ambient-begin
reflectedLight.indirectDiffuse *= mix(1.0,0.15,uStationLampLevel);
reflectedLight.directDiffuse *= mix(1.0,0.45,uStationLampLevel);
// station-platform-ambient-end`);
    };
    m.customProgramCacheKey = () => key.call(m) + '-station-night-' + name + (hasVariant && hasNight() ? '-uplight' : '');
    if (hasVariant) nightPrograms.push(m);
    m.needsUpdate=true;
    undo.push(()=>{m.onBeforeCompile=before;m.customProgramCacheKey=key;m.needsUpdate=true;});
  };
  const underside = (scene.getObjectByName('waverley-roof-underside') as THREE.Mesh | undefined)?.material as THREE.Material | undefined;
  if (underside) { underside.userData.w22DepthWrite = underside.depthWrite; undo.push(() => { underside.depthWrite = underside.userData.w22DepthWrite; }); }
  const roof = scene.getObjectByName('waverley-roof');
  const heads = roof?.userData.platformLampHeads as number[] | undefined;
  // wave 38: the pendants' and canopies' baked pool map (waverley-furniture.ts lightClusterPools), for the night floors (waverley-w38-night.ts)
  const pavingMaterial = (scene.getObjectByName('waverley-platform-surfaces') as THREE.Mesh | undefined)?.material as THREE.Material | undefined;
  const pools = pavingMaterial?.userData.clusterPools as { map: THREE.Texture; rect: THREE.Vector4 } | undefined;
  const roofLight = heads?.length ? roofLightMap(heads, roof?.userData.roofFootprint as RoofFootprint | undefined) : undefined;
  if (roofLight) undo.push(() => roofLight.map.dispose());
  // Wave 28 (WAVERLEY_W28_NIGHT.trackbed): the west fan's warmed ground, ballast and sleepers a little lamp fill after dark, warmer
  // toward the platform ends. Its own program after dark only: the day program's bytes are wave 28's day trackbed, unchanged.
  for (const [name, part] of [['waverley-ground','ground'],['waverley-ballast','ballast'],['waverley-sleepers','sleepers']] as const) {
    const m = (scene.getObjectByName(name) as THREE.Mesh | undefined)?.material as THREE.MeshLambertMaterial | undefined;
    if (!m?.isMeshLambertMaterial) continue;
    const before = m.onBeforeCompile, key = m.customProgramCacheKey, T = WAVERLEY_W28_TRACKBED, N = WAVERLEY_W28_NIGHT;
    const band = part === 'ground' ? `*(1.0-smoothstep(${glsl(WAVERLEY_LEVELS.ground+T.ground.level[0])},${glsl(WAVERLEY_LEVELS.ground+T.ground.level[1])},tbnWorld.y))` : '';
    m.onBeforeCompile = (shader, renderer) => {
      before.call(m, shader, renderer);
      if (!hasNight()) return;
      shader.uniforms.uW28TrackbedLevel = level;
      if (pools) Object.assign(shader.uniforms, { uW38PoolMap: { value: pools.map }, uW38PoolRect: { value: pools.rect } });
      shader.fragmentShader = shader.fragmentShader.replace('#include <common>', `#include <common>\nuniform float uW28TrackbedLevel;${pools ? '\nuniform sampler2D uW38PoolMap;\nuniform vec4 uW38PoolRect;' : ''}`)
        .replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>
// waverley-w28-trackbed-night-begin
{
  vec3 tbnWorld = cameraPosition - vViewPosition * mat3(viewMatrix);
  float tbnWest = (1.0-smoothstep(${glsl(T.west[1])},${glsl(T.west[0])},tbnWorld.x))${band};${waverleyW43TrackbedNight(part,'uW28TrackbedLevel*tbnWest')}
  float tbnSpill = smoothstep(${glsl(N.spillAt[0])},${glsl(N.spillAt[1])},tbnWorld.x);
  totalEmissiveRadiance += uW28TrackbedLevel*tbnWest*${glsl(part === 'sleepers' ? N.sleepers : 1)}*${waverleyW36MoundFall('tbnWorld.x')}*diffuseColor.rgb*((vec3(${N.trackbed.map(glsl).join(',')})+tbnSpill*vec3(${N.spill.map(glsl).join(',')}))*${w38MoundFill('tbnWorld.x')}${pools ? `+${w38MoundPool('tbnWorld.xz')}` : ''}); // wave 38: falls and cools toward the Mound, the canopies' pools (waverley-w38-night.ts)
}
// waverley-w28-trackbed-night-end`);
    };
    m.customProgramCacheKey = () => key.call(m) + (hasNight() ? '-w28-trackbed-night' : '');
    nightPrograms.push(m);
    m.needsUpdate = true;
    undo.push(() => { m.onBeforeCompile = before; m.customProgramCacheKey = key; m.needsUpdate = true; });
  }
  {const u=wallNightW42(scene,level,hasNight,pools,WAVERLEY_W38_NIGHT.lamp,nightPrograms);if(u)undo.push(u);} // wave 42 (S2): the gable wall's lamp spill after dark (waverley-wall-w42.ts)
  // Wave 36 (waverley-w36-tracks.ts WAVERLEY_W36_TRACKS.night): under the shed the tracks' moon and sky light greyed and cut, a warm fill in
  // its place, and the roof steel's and columns' moon and sky light greyed (no blue fill without a source). Their own program after dark only.
  for (const [name, part] of [['waverley-ballast','trackbed'],['waverley-sleepers','trackbed'],['waverley-rail-heads','trackbed'],
    ['waverley-roof-ironwork','steel'],['waverley-roof-runners','steel'],['waverley-columns-and-furniture','steel']] as const) {
    const m = (scene.getObjectByName(name) as THREE.Mesh | undefined)?.material as THREE.MeshLambertMaterial | undefined;
    if (!m?.isMeshLambertMaterial) continue;
    const before = m.onBeforeCompile, key = m.customProgramCacheKey;
    m.onBeforeCompile = (shader, renderer) => {
      before.call(m, shader, renderer);
      if (!hasNight()) return;
      shader.uniforms.uW36NightLevel = level;
      shader.fragmentShader = shader.fragmentShader.replace('#include <common>', '#include <common>\nuniform float uW36NightLevel;')
        .replace('#include <lights_fragment_end>', `#include <lights_fragment_end>${waverleyW36NightGlsl(part)}`);
    };
    m.customProgramCacheKey = () => key.call(m) + (hasNight() ? '-w36-' + part + '-night' : '');
    nightPrograms.push(m);
    m.needsUpdate = true;
    undo.push(() => { m.onBeforeCompile = before; m.customProgramCacheKey = key; m.needsUpdate = true; });
  }
  // Wave 38 (waverley-w38-night.ts WAVERLEY_W38_NIGHT.floor): the cab road and the platform railings lit by the lamps' pools, not an even
  // paint glow. The fittings' night program only (its day text is main's).
  {const m=(scene.getObjectByName('waverley-columns-and-furniture') as THREE.Mesh|undefined)?.material as THREE.MeshLambertMaterial|undefined;
   if(m?.isMeshLambertMaterial&&pools){const before=m.onBeforeCompile,key=m.customProgramCacheKey;
    m.onBeforeCompile=(shader,renderer)=>{before.call(m,shader,renderer);if(!hasNight())return;
     Object.assign(shader.uniforms,{uW38Level:level,uW38PoolMap:{value:pools.map},uW38PoolRect:{value:pools.rect}});
     shader.fragmentShader=shader.fragmentShader.replace('#include <common>','#include <common>\nuniform float uW38Level;\nuniform sampler2D uW38PoolMap;\nuniform vec4 uW38PoolRect;')
      .replace('#include <lights_fragment_end>',`#include <lights_fragment_end>${w38FloorNight()}`);};
    m.customProgramCacheKey=()=>key.call(m)+(hasNight()?'-w38-floor-night':'');nightPrograms.push(m);m.needsUpdate=true;
    undo.push(()=>{m.onBeforeCompile=before;m.customProgramCacheKey=key;m.needsUpdate=true;});}}
  // Wave 38 (waverley-w38-calton.ts WAVERLEY_W38_CALTON_NIGHT): Calton Hill's near crowns and turf a little moon and sky light after dark. Their own program after dark only.
  w38CaltonNight(scene, level, hasNight, nightPrograms, undo);
  w40GlassNight(scene, hasNight, nightPrograms, undo); // Wave 40 C4 (waverley-calton-w40.ts): the dark ribbon glass keeps its BASE lit panes after dark
  // Wave 38 S4 (waverley-w34-fronts.ts w38FrontsNight): the kiosks' and offices' glass lit from inside after dark; own program after dark only.
  { const m = (scene.getObjectByName('waverley-platform-fronts') as THREE.Mesh | undefined)?.material as THREE.MeshLambertMaterial | undefined;
    const off = m?.isMeshLambertMaterial ? w38FrontsNight(m, level, hasNight) : undefined; if (m && off) { nightPrograms.push(m); undo.push(off); } }
  // Wave 34 (station baselines dc25aa63, both: "copers glow blue against the dark deck", wv-platform-signal x 170-380, y 450-800, MEASURED
  // 72,88,127 against the deck's 36,35,40; "yellow tactile strips turn grey-green"): the edges and the warning strip take the paving's own
  // night light in place of the whole sky's: its ambient cut, its warm fill and lift for their paint glow. Their own program after dark only.
  for (const name of ['waverley-platform-edges','waverley-platform-tactile']) {
    const m = (scene.getObjectByName(name) as THREE.Mesh | undefined)?.material as THREE.MeshLambertMaterial | undefined;
    if (!m?.isMeshLambertMaterial) continue;
    const before = m.onBeforeCompile, key = m.customProgramCacheKey;
    m.onBeforeCompile = (shader, renderer) => {
      before.call(m, shader, renderer);
      if (!hasNight()) return;
      shader.uniforms.uStationLampLevel = level;
      shader.vertexShader = shader.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vStationLampWorld;')
        .replace('#include <project_vertex>', '#include <project_vertex>\nvStationLampWorld = (modelMatrix * vec4(transformed,1.0)).xyz;');
      shader.fragmentShader = shader.fragmentShader.replace('#include <common>', '#include <common>\nuniform float uStationLampLevel;\nvarying vec3 vStationLampWorld;')
        .replace('#include <lights_fragment_end>', `#include <lights_fragment_end>
// waverley-w34-edge-night-begin
reflectedLight.indirectDiffuse *= mix(1.0, ${glsl(WAVERLEY_W34_EDGE_NIGHT.sky)}, uStationLampLevel);
reflectedLight.directDiffuse *= mix(1.0, ${glsl(WAVERLEY_W34_EDGE_NIGHT.moon)}, uStationLampLevel);
totalEmissiveRadiance = mix(totalEmissiveRadiance, diffuseColor.rgb*vec3(${WAVERLEY_W27_NIGHT.fill.map((k,i)=>glsl(k*WAVERLEY_W29_NIGHT.fill[i]!*WAVERLEY_W34_EDGE_NIGHT.fill)).join(',')}), uStationLampLevel);
${w32PavingLift(glsl(WAVERLEY_W34_EDGE_NIGHT.fill))}
// waverley-w34-edge-night-end`);
    };
    m.customProgramCacheKey = () => key.call(m) + (hasNight() ? '-w34-edge-night' : '');
    nightPrograms.push(m);
    m.needsUpdate = true;
    undo.push(() => { m.onBeforeCompile = before; m.customProgramCacheKey = key; m.needsUpdate = true; });
  }
  // Wave 39 (waverley-w39-platforms.ts WAVERLEY_W39_NIGHT): the pools light the face tops, the coper and the tactile strip; after the w34 hook above.
  w39PlatformsNight(scene, level, hasNight, nightPrograms, undo, pools);
  w40PlatformsNight(scene, level, hasNight, nightPrograms, undo); // wave 40 (waverley-platforms-w40.ts): the strip's own hue, the faces a dark grey
  // Wave 22 (WAVERLEY_W22_VALLEY_GLOW): the sheeted slopes lit across the valley by the glass facing them, after dark only.
  const strips = (scene.getObjectByName('waverley-roof-strips') as THREE.Mesh | undefined)?.material as THREE.MeshLambertMaterial | undefined;
  if (strips?.isMeshLambertMaterial && roofLight) {
    const before = strips.onBeforeCompile, key = strips.customProgramCacheKey, P = WAVERLEY_ROOF_PROFILE, S = WAVERLEY_STATION_SOLID;
    const tones = [S.tone[0], S.seams.light, S.seams.dark];
    strips.onBeforeCompile = (shader, renderer) => {
      before.call(strips, shader, renderer);
      if (!hasNight()) return;
      Object.assign(shader.uniforms, { uW22ValleyLight: { value: roofLight.map }, uW22ValleyRect: { value: roofLight.rect }, uW22ValleyLevel: level });
      shader.vertexShader = shader.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vW22ValleyWorld;\nvarying vec3 vW22ValleyN;')
        .replace('#include <project_vertex>', '#include <project_vertex>\nvW22ValleyWorld = (modelMatrix*vec4(transformed,1.0)).xyz;\nvW22ValleyN = normalize(mat3(modelMatrix)*objectNormal);');
      shader.fragmentShader = shader.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vW22ValleyWorld;\nvarying vec3 vW22ValleyN;\nuniform sampler2D uW22ValleyLight;\nuniform vec4 uW22ValleyRect;\nuniform float uW22ValleyLevel;\n#define WAVERLEY_W39_STRIP_DAY (1.0-uW22ValleyLevel)') // wave 39: the day ridge caps fade out (waverley-roof.ts WAVERLEY_W39_RIDGE)
        .replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>
// waverley-roof-w22-valley-begin
#ifdef USE_COLOR
{
  float w22Sheet = ${tones.map(t => `step(abs(vColor.r-${glsl(t)}),0.004)`).join('+')};
  w22Sheet *= step(0.1,abs(vW22ValleyN.x))*step(0.5,vW22ValleyN.y);
  float w22ValleyFold = 1.0-2.0*abs(fract((vW22ValleyWorld.x-${glsl(P.phase)})/${glsl(P.pitch)})-0.5);
  float w22Furrow = ${glsl(P.phase)}+${glsl(P.pitch)}*floor((vW22ValleyWorld.x-${glsl(P.phase)})/${glsl(P.pitch)}+0.5);
  float w22Across = texture2D(uW22ValleyLight,(vec2(2.0*w22Furrow-vW22ValleyWorld.x,vW22ValleyWorld.z)-uW22ValleyRect.xy)*uW22ValleyRect.zw).r;
  totalEmissiveRadiance += uW22ValleyLevel*min(w22Sheet,1.0)*vec3(${WAVERLEY_ROOF_POOL_WHITE.map(glsl).join(',')})*${glsl(WAVERLEY_W22_VALLEY_GLOW.gain)}*w22Across*(1.0-w22ValleyFold);
}
#endif
// waverley-roof-w22-valley-end
${w37RidgeNight()}
${w38PierNight()}
${w42WalkwayNight()}
${w46WalkwayNight()}
${w48SheetNightChunk(S)}
${w49SheetChunk(S)}`);
    };
    strips.customProgramCacheKey = () => key.call(strips) + (hasNight() ? '-w22-valley' : '');
    nightPrograms.push(strips);
    strips.needsUpdate = true;
    undo.push(() => { strips.onBeforeCompile = before; strips.customProgramCacheKey = key; strips.needsUpdate = true; });
  }
  // The top cassettes use the same geometry and map in both programs. Only
  // the glazed slopes above the interior acquire the transmitted light.
  // Wave 3: the panes' diffuse colour is lighter by day (waverley-roof.ts WAVERLEY_ROOF_SHEEN), so the night's flat lift on it is cut to keep
  // its old absolute level, and the day's sky sheen fades out as the lamps come on.
  patch('waverley-mapped-roofs',[.06,.09,.13],'1.0',true,'\n#define WAVERLEY_SHEEN_DAY (1.0-uStationLampLevel)',false,undefined,roofLight && {
    uniforms: {uWaverleyRoofLight:{value:roofLight.map}, uWaverleyRoofRect:{value:roofLight.rect}, uWaverleyRoofWet:surfaceUniforms.wet},
    declarations: 'uniform sampler2D uWaverleyRoofLight;\nuniform vec4 uWaverleyRoofRect;\nuniform float uWaverleyRoofWet;',
    code: `
// waverley-roof-transmission-begin
vec2 roofLightUv = (vStationLampWorld.xz-uWaverleyRoofRect.xy)*uWaverleyRoofRect.zw;
float w48RoofLight = 0.0; // wave 48 (waverley-roofnight-w48.ts): the hall's light under the glass, kept for the night glass block
if (abs(vStationLampNormal.x) > 0.10 && uStationLampSnow < 1.0) {
  float cassetteTransmission = 1.0;
#ifdef USE_MAP
  // Backlit bars occlude the glow, including the mixed texels along the edges.
  float cassetteLuma = dot(sampledDiffuseColor.rgb,vec3(0.2126,0.7152,0.0722));
  float cassetteFrame = smoothstep(0.245,0.46,cassetteLuma);
  cassetteTransmission = 1.0-cassetteFrame;
  float barShade = 1.0-0.72*cassetteFrame*uStationLampLevel*(1.0-uStationLampSnow);
  diffuseColor.rgb *= barShade;
  totalEmissiveRadiance *= barShade;
#endif
  // Wave 11 (WAVERLEY_ROOF_BAY_SPREAD): the gaps along the bay (world z, along the ridges) between two lit stretches are filled, a closing:
  // the light is at least the lesser of the brightest tap on either side (each tap at WAVERLEY_ROOF_BAY_TAPER of the last), so the pendant
  // rows' pools merge into one band while past the last row, with nothing on that side, the glass keeps its own fall-off. Pool cores
  // keep their light. Wave 12 roof p2: the whole roof (the five North Bridge panes' strip kept its raw sample, a gap in the band).
  float interiorLight = texture2D(uWaverleyRoofLight,roofLightUv).r;
  float w28Raw = interiorLight; // wave 28 (WAVERLEY_W28_ROOF_NIGHT_UNEVEN): the raw sample, before the bay closing
${[-1,1].map(sg=>{const t=[1,2,3].map(k=>`${(WAVERLEY_ROOF_BAY_TAPER**(k-1)).toFixed(3)}*texture2D(uWaverleyRoofLight,roofLightUv+vec2(0.0,${(sg*k*WAVERLEY_ROOF_BAY_SPREAD/3).toFixed(3)}*uWaverleyRoofRect.w)).r`);
  return `  float roofBay${sg<0?'Back':'Ahead'} = max(max(${t[0]},${t[1]}),${t[2]});`;}).join('\n')}
  interiorLight = max(interiorLight,min(roofBayBack,roofBayAhead));
  w48RoofLight = interiorLight;
  float pendantGlint = 0.08*smoothstep(0.57,0.92,interiorLight); // wave 7: 0.20 -> 0.08, no hot cream core over each pendant
  vec3 paneLight = vec3(0.93,0.99,1.0)*(0.022+0.32*interiorLight+pendantGlint);
${w22RoofNightGrade()}
  // Warm the slopes over the pendant rows. Midtones have more headroom
  // than the already bright centres. Distant and intervening panes stay cool.
  vec3 roofEye = cameraPosition-vStationLampWorld;
  float roofSight = normalize(roofEye).y;
  float clearWeather = (1.0-smoothstep(0.10,0.55,uStationLampFog))*(1.0-smoothstep(0.05,0.30,uWaverleyRoofWet));
  float clearGlint = smoothstep(0.29,0.84,interiorLight)*smoothstep(0.08,0.18,roofSight)
    *(1.0-smoothstep(85.0,165.0,length(roofEye)))*clearWeather;
  float glintHeadroom = 1.0-0.67*smoothstep(0.58,0.96,interiorLight);
  float coolCut = mix(0.08,0.23,smoothstep(0.67,0.94,interiorLight));
  paneLight += clearGlint*vec3(0.40*glintHeadroom,0.36*glintHeadroom,-coolCut); // wave 7: 0.62/0.55 -> 0.40/0.36, a cooler, softer glint
  // Wave 7 pass 3: the glow is dimmed to WAVERLEY_ROOF_NIGHT_GAIN. Wave 12 roof p2: everywhere (the five North Bridge panes' full-strength
  // strip and their warm bells were the white lobe and yellow streaks in wv-roof-from-north-bridge).
  totalEmissiveRadiance += uStationLampLevel*paneLight*${WAVERLEY_ROOF_NIGHT_GAIN.toFixed(3)}*cassetteTransmission*(1.0-uStationLampSnow);
  // Wave 7 fix (p3 score, defect 1: the dimmed pools read olive, 93,97,67). At the gain the glint's blue cut and the undimmed station
  // glow's green lead (.06,.09,.13 on the pane) are no longer hidden by the tone curve. Over the pools the glow
  // keeps its luminance but takes WAVERLEY_ROOF_POOL_WHITE, so red leads green; the dark glass between pools stays blue-grey.
  vec3 roofPoolWhite = vec3(${WAVERLEY_ROOF_POOL_WHITE.map(glsl).join(',')});
  float roofPoolWarm = uStationLampLevel*smoothstep(0.15,0.5,interiorLight);
  totalEmissiveRadiance = mix(totalEmissiveRadiance,
    roofPoolWhite*dot(totalEmissiveRadiance,vec3(0.2126,0.7152,0.0722))/dot(roofPoolWhite,vec3(0.2126,0.7152,0.0722)),roofPoolWarm);
${w26RoofNightEven()}
${w28RoofNightUneven()}
}
// waverley-roof-transmission-end
${w29RoofNightBars()}
${w32RoofEdgeGrade()}
${w38RoofNightGlass(WAVERLEY_W29_ROOF_NIGHT_BARS)}`, // wave 38: glass over a lit hall (waverley-roof.ts WAVERLEY_W38_NIGHT_GLASS)
    fog: `
// waverley-roof-fog-begin
if (abs(vStationLampNormal.x) > 0.10) {
  float roofFog = smoothstep(0.65,0.90,uStationLampFog)*smoothstep(12.0,85.0,vFogDepth);
  gl_FragColor.rgb = mix(gl_FragColor.rgb,fogColor,0.45*roofFog);
}
// waverley-roof-fog-end
${w49RoofGlassChunk(WAVERLEY_W29_ROOF_NIGHT_BARS)}
${w52RoofGlowChunk(WAVERLEY_W29_ROOF_NIGHT_BARS)}`, // wave 49: the night glass cool, its bars lit (waverley-roofglass-w49.ts); wave 52: the panes glow (waverley-roofglow-w52.ts)
  });
  // From below the glass is dark at night: its daylight glow (the milky pane, waverley-station.ts) fades with the lamps coming on, so the
  // roof never reads brighter than the lit floor; only lamplit steel and a faint sky stay.
  patch('waverley-roof-underside',[.02,.025,.035],'1.0',false,lit=>`
// waverley-underside-night-begin
totalEmissiveRadiance *= mix(1.0,${WAVERLEY_UNDERSIDE_NIGHT_GLOW},uStationLampLevel);
totalEmissiveRadiance *= mix(1.0,${(1/WAVERLEY_W29_UNDERSIDE_SKY).toFixed(4)},uStationLampLevel); // wave 29: the day sky lift (waverley-roof.ts WAVERLEY_W29_UNDERSIDE_SKY) taken back out after dark
// At night the milky glass hides what is behind it (wave 3: the Balmoral crown's violet wash showed through as a blob in wv-platform-5-west).
diffuseColor.a = mix(diffuseColor.a,${WAVERLEY_UNDERSIDE_NIGHT_OPACITY},uStationLampLevel);
// waverley-underside-night-end`+(lit?W22_UNDERSIDE_NIGHT+w25UndersideNight():''));
  // Wave 10 roof fix (w10 roof p2 score, defect 2: at night the gable screens' glass read a flat cool lavender, 35,38,51, beside the main
  // glazing's 32,35,44 in wv-roof-underside): after dark their sky light fades with the lamps, as the main glazing's milky glow does, and
  // they take that glazing's own night tone (WAVERLEY_GABLE_GLASS_NIGHT), so both read as one glass. Night variant only.
  patch('waverley-gable-cladding',[.02,.025,.035],'1.0',false,lit=>`
#define WAVERLEY_GABLE_SKY_DAY (1.0-uStationLampLevel)
#define WAVERLEY_GABLE_GLASS_NIGHT (uStationLampLevel*vec3(${WAVERLEY_GABLE_GLASS_NIGHT.map(glsl).join(',')})*vec3(${WAVERLEY_GABLE_NIGHT_TONE.map(glsl).join(',')}))
// fix p2: the paint's daylight glow (emissive 0x2a2c2e) fades on the glass as the main glazing's does (WAVERLEY_UNDERSIDE_NIGHT_GLOW)
totalEmissiveRadiance *= mix(1.0,${WAVERLEY_UNDERSIDE_NIGHT_GLOW},uStationLampLevel*gableGlass);
// wave 11: the whole screen face (bars too) toward the glazing's night tone (WAVERLEY_GABLE_NIGHT_TONE): its diffuse (lit by the lamps
// after this) and its glow, the glass light added later scaled with them.
vec3 gableNightTone = mix(vec3(1.0),vec3(${WAVERLEY_GABLE_NIGHT_TONE.map(glsl).join(',')}),uStationLampLevel*gableIn);
diffuseColor.rgb *= gableNightTone;
totalEmissiveRadiance *= gableNightTone;`+(lit?`
// wave 22: the plain outward face falls back with the dark roof after dark (WAVERLEY_W22_GABLE_NIGHT)
float w22GableNight = mix(1.0,${glsl(WAVERLEY_W22_GABLE_NIGHT)},uStationLampLevel*gableOut);
diffuseColor.rgb *= w22GableNight;
totalEmissiveRadiance *= w22GableNight;`:''));
  // Wave 7 (structure): the roof ironwork's daylight glow (waverley-station-structure.ts WAVERLEY_W7_IRON_GLOW) falls back at night.
  patch('waverley-roof-ironwork',[0,0,0],'1.0',false,`
// waverley-iron-night-begin
totalEmissiveRadiance *= mix(1.0,${WAVERLEY_W7_IRON_NIGHT.toFixed(2)},uStationLampLevel);
// waverley-iron-night-end
${w39ValanceNight()}`); // wave 39: the valance dimmed after dark (waverley-station-structure.ts)
  // The booking hall (waverley-booking-hall.ts): its glass turns from the well's daylight to the pendants' warm light, the room a little
  // warmer, and the roof lantern glows from inside for views from above.
  // Wave 9: the hall's additions in the night program only (lit), the day program main's text (bookingHallGlassNight(false)).
  // Wave 27 pass 2 (w27 hall p1 cmp score: the day band lit as a flat annulus at night): the night program samples the dome's own night
  // strip (bookingHallNightDomeTexture) over the atlas's dome strip (u 0-0.25), before the glow reads diffuseColor. Night program only.
  {const nightDome=bookingHallNightDomeTexture();
   patch('waverley-booking-hall-glass',[0,0,0],'1.0',false,lit=>(lit&&nightDome?W27_HALL_DOME_NIGHT:'')+bookingHallGlassNight(lit),false,undefined,
    nightDome?{declarations:'uniform sampler2D uHallNightDome;',uniforms:{uHallNightDome:{value:nightDome}}}:undefined);}
  patch('waverley-booking-hall-eye',[0,0,0],'1.0',false,lit=>bookingHallGlassNight(lit));   // wave 6: the eye's glass, split off for its day gain
  const hallRoom = scene.getObjectByName('waverley-booking-hall');
  const hallFloor = hallRoom?new THREE.Box3().setFromObject(hallRoom).min.y:0;
  // Wave 27 pass 3: the walls' night paint is BASE's (w27HallWallsNight), ahead of the lamps' pools, night program only.
  {const room=[.12,.08,.045];patch('waverley-booking-hall',room,'1.0',false,lit=>hallRoom?(lit?w27HallWallsNight(room):'')+bookingHallRoomNight(hallFloor,lit)+w34HallDay(hallFloor)+w36HallDay(hallFloor):'',false,undefined,
    hallRoom?{diffuse:w32HallCeiling(hallFloor)}:undefined);} // wave 32: the ceiling graded from the globes (WAVERLEY_W32_HALL_CEILING), night program only
  patch('waverley-booking-hall-lantern',[.75,.48,.24],'1.0',true);
  // Wave 8 (S4, w8 hall p2 score: the west canopies' undersides dark under their bright tops in the Mound view at night): the faces of
  // that draw that look down or sideways (its soffits and valance backs, not the guidance strip on the floor) glow warm, as lit from the
  // platform lamps under them (ASSUMED gain, set from captures). Night only.
  // Wave 29 landing pass 2 (w29 platforms p1 cmp score s1: "the strip lighter than the paving at night", wv-platform-11-east x 650-690
  // y 760 32,36,48 against the fill's 24,23,26): the strip's band takes the paving's night ambient cut and its warm fill (WAVERLEY_W29_NIGHT.strip)
  // in place of its paint glow (own capture q2: with the glow kept the strip stayed 31 against the paving's 23-26 beside it, MEASURED y 760).
  // Night program only; the day text is unchanged.
  patch(WAVERLEY_W8_GUIDE_MESH,WAVERLEY_W8_SOFFIT_NIGHT,'(1.0-step(0.5,vStationLampNormal.y))',false,'',false,undefined,{diffuse:`// waverley-w29-strip-night-begin
#ifdef USE_MAP
if (vMapUv.x > ${(1.5/(WAVERLEY_W8_GUIDE.stripes+2)).toFixed(4)}) {
 reflectedLight.indirectDiffuse *= mix(1.0, 0.15, uStationLampLevel);
 reflectedLight.directDiffuse *= mix(1.0, 0.45, uStationLampLevel);
 totalEmissiveRadiance = mix(totalEmissiveRadiance, diffuseColor.rgb*vec3(${WAVERLEY_W27_NIGHT.fill.map((k,i)=>glsl(k*WAVERLEY_W29_NIGHT.fill[i]!*WAVERLEY_W29_NIGHT.strip)).join(',')})*mix(${glsl(WAVERLEY_W27_NIGHT.fall[0])},1.0,smoothstep(0.2,0.8,guideWearNoise(vStationLampWorld.xz/${glsl(WAVERLEY_W27_NIGHT.fall[1])}+5.3))), uStationLampLevel); // its paint glow (the glazing's day light) gone after dark
 ${w32PavingLift(glsl(WAVERLEY_W29_NIGHT.strip))}
 ${waverleyW44GuideNight()}
 ${waverleyW45StripGlsl()}
}
#endif
// waverley-w29-strip-night-end`});
  w44GuideNight(scene, level, hasNight, nightPrograms, undo, pools, WAVERLEY_W38_NIGHT.lamp); // wave 44 (waverley-deck-w44.ts): the lamps' pools on the guidance strip
  // The mall's wall down the Waverley Steps: warm pools under the canopy lamps, one every 4 m (STEPS lamps), fading down the wall.
  // Wave 4: the wall takes the platform ambient cut (the scene's night lights washed it at 150-190 top to bottom), so the pools read.
  patch('waverley-steps-wall',[0,0,0],'1.0',false,`
// steps-wall-pools-begin
float poolAlong = (fract((vStepsPool.x-2.0)/4.0+0.5)-0.5)*4.0;
float poolDrop = max(0.0,vStepsPool.y-0.3);
float poolSpread = ${glsl(STEPS_POOL.spread[0])}+${glsl(STEPS_POOL.spread[1])}*poolDrop;
totalEmissiveRadiance += uStationLampLevel*diffuseColor.rgb*vec3(1.0,0.74,0.46)
  *(${glsl(STEPS_POOL.floor)}+${glsl(STEPS_POOL.peak)}*exp(-poolAlong*poolAlong/(poolSpread*poolSpread))*exp(-poolDrop/${glsl(STEPS_POOL.fall)}));
// steps-wall-pools-end`,true,{get declaration() {return 'attribute vec2 stepsPool;'+(hasNight() ? '\n'+MALL_WINDOW_VERTEX_W40.declaration : '');},get varying() {return 'varying vec2 vStepsPool;'+(hasNight() ? '\n'+MALL_WINDOW_VERTEX_W40.varying : '');},get assignment() {return 'vStepsPool = stepsPool;'+(hasNight() ? '\n'+MALL_WINDOW_VERTEX_W40.assignment : '');}},// wave 40: the mall windows' place, night program only
    // Wave 14 (F5 night, s1 on 7f37b527: from wv-waverley-steps the walls a flat warm fill, 110-140, with no visible source): the scene's
    // night light on the wall cut further (STEPS_WALL_FILL), so the pools carry it. Night program only.
    {diffuse:`// steps-wall-fill-begin
reflectedLight.directDiffuse *= ${glsl(STEPS_WALL_FILL)};
reflectedLight.indirectDiffuse *= ${glsl(STEPS_WALL_FILL)};
if (vStepsPool.x < ${glsl(-STEPS_TREE_FILL.flag/2)}) { float treeFill = (ceil(-vStepsPool.x/4.0)-${glsl(STEPS_TREE_FILL.flag/4)})/${glsl(STEPS_TREE_FILL.steps)}; reflectedLight.directDiffuse *= treeFill; reflectedLight.indirectDiffuse *= treeFill; totalEmissiveRadiance -= uStationLampLevel*diffuseColor.rgb*vec3(1.0,0.74,0.46)*${glsl(STEPS_POOL.floor)}*(1.0-treeFill); }
if (vStepsPool.x > ${glsl(STEPS_POOL_DIM.flag-1)}) totalEmissiveRadiance -= uStationLampLevel*diffuseColor.rgb*vec3(1.0,0.74,0.46)*${glsl(STEPS_POOL.floor*(1-STEPS_POOL_DIM.floor))};
${w32StepsSkinGrade()}${mallWindowsNightW40()}
// steps-wall-fill-end`}); // wave 40: the mall's lit rooms behind glazing bars (waverley-wbridge-w40.ts)
  // The concourse shopfronts (waverley-station-block.ts): only their glass, the one trim colour bluer than green, is lit from within.
  const shops = scene.getObjectByName('waverley-concourse-units');
  // Wave 14 pass 2: the fit-out in the night program only (lit), the day program main's text.
  {const shopFloor = shops ? new THREE.Box3().setFromObject(shops).min.y : 0;
  patch('waverley-concourse-units',[0,0,0],'1.0',false,lit=>shops?shopfrontNight(shopFloor,lit):'');}
  // Wave 18 block pass 2: the units' carving map flattened after dark (waverley-station-block.ts concourseCarvingNight). Night program
  // only: by day the hook adds nothing and the program key is main's.
  {const m=(scene.getObjectByName('waverley-concourse-carving') as THREE.Mesh|undefined)?.material as THREE.MeshLambertMaterial|undefined;
   if(m?.isMeshLambertMaterial){const before=m.onBeforeCompile,key=m.customProgramCacheKey;
    m.onBeforeCompile=(shader,renderer)=>{before.call(m,shader,renderer);if(!hasNight())return;shader.uniforms.uStationLampLevel=level;
     shader.fragmentShader=shader.fragmentShader.replace('#include <common>','#include <common>\nuniform float uStationLampLevel;')
      .replace('#include <map_fragment>',`#include <map_fragment>\n#ifdef USE_MAP\n${concourseCarvingNight()}\n#endif`);};
    m.customProgramCacheKey=()=>key.call(m)+(hasNight()?'-carving-night':'');nightPrograms.push(m);m.needsUpdate=true;
    undo.push(()=>{m.onBeforeCompile=before;m.customProgramCacheKey=key;m.needsUpdate=true;});}}
  const scott = scene.getObjectByName('waverley-scott-monument');
  if (scott) {
    const foot = new THREE.Box3().setFromObject(scott).min.y.toFixed(3);
    patch(scott.name,[0,0,0],'1.0',false,`
// scott-monument-wash-begin
float scottHeight = max(0.0,vStationLampWorld.y-${foot});
float scottSpire = smoothstep(25.0,34.0,scottHeight);
// floodlit from its base (round 7): bright at the plinth, a third of that by the upper galleries, the spire's tip lifted a little
float scottGain = 0.30+0.80*exp(-scottHeight/18.0)+0.12*scottSpire;
float scottFace = 0.65+0.35*abs(dot(normalize(vStationLampNormal),normalize(vec3(0.55,0.25,-0.8))));
totalEmissiveRadiance += uStationLampLevel*vec3(1.0,0.68,0.34)*diffuseColor.rgb*scottGain*scottFace;
// scott-monument-wash-end`);
  }
  // The mapped Castle walls span x -756..-524 and z 274..444 m. Light the
  // summit from the north-east with a softer fill on returns. After dark the
  // wash is warm sodium/amber-white (round 7: the cool white read as snow),
  // brightest low on the rock and falling off up the walls (CASTLE_NIGHT); the
  // crag and the ground under it take the same wash, so the rock is one lit surface.
  // (wave 7: the crag's scrub clumps, waverley-crag-scrub, take the rock's wash, so they are not black blots on the lit rock; at .45 of
  // the rock's gain, ASSUMED: at the full gain the green clumps read as lime specks along the lit rim)
  // (landing fix: the scrub .45 to .2 of the rock's gain, the scorer seeing lit green dots at night)
  // (wave 7 pass 2: the drawn crag at .65 of the rock's gain, the blind scorer seeing its slabs lit almost as brightly as the walls)
  for (const name of ['waverley-city-monuments', 'waverley-building-walls', 'waverley-building-ashlar', 'waverley-building-tops', 'waverley-castle-crag', 'waverley-crag-scrub', 'waverley-ground', 'waverley-ground-cover']) {
    patch(name,[0,0,0],'1.0',false,lit=>`
// castle-wash-begin
float castleX = smoothstep(-760.0,-752.0,vStationLampWorld.x)*(1.0-smoothstep(-532.0,-520.0,vStationLampWorld.x));
float castleZ = smoothstep(270.0,278.0,vStationLampWorld.z)*(1.0-smoothstep(440.0,448.0,vStationLampWorld.z));
float castleZone = castleX*castleZ*smoothstep(55.0,74.0,vStationLampWorld.y);
${lit ? `float castleRockZ = smoothstep(${CASTLE_NIGHT.northFrom.toFixed(1)},${CASTLE_NIGHT.northTo.toFixed(1)},vStationLampWorld.z)*(1.0-smoothstep(440.0,448.0,vStationLampWorld.z));
` : ''}if (${lit ? `castleX*castleRockZ*smoothstep(${CASTLE_NIGHT.rockFrom.toFixed(1)},${CASTLE_NIGHT.rockTo.toFixed(1)},vStationLampWorld.y)` : 'castleZone'} > 0.0 && uStationLampLevel > 0.0) {
  vec3 castleNormal = normalize(vStationLampNormal);
  float castleFacing = max(0.0,dot(castleNormal,normalize(vec3(0.65,-0.16,-0.75))));
  float castleFace = (1.0-0.92*abs(castleNormal.y))*(0.32+0.68*castleFacing);
  float castleAir = 1.0;
#if defined( USE_FOG ) && !defined( FOG_EXP2 )
  // The Calton skyline fog keeps a small fraction of the underlying ridge.
  // Extinguish the wash itself at the scene's dense-fog limit.
  float castleFog = smoothstep(fogNear,fogFar,vFogDepth);
  castleAir -= smoothstep(0.60,0.85,uStationLampFog)*castleFog;
#endif
  ${lit ? `float castleLit = castleX*castleRockZ*smoothstep(${CASTLE_NIGHT.rockFrom.toFixed(1)},${CASTLE_NIGHT.rockTo.toFixed(1)},vStationLampWorld.y);
  ${name in CASTLE_NIGHT_WALLS.gain ? `float castleFall = mix(1.0,${CASTLE_NIGHT_WALLS.top.toFixed(2)},smoothstep(${CASTLE_NIGHT_WALLS.fallFrom.toFixed(1)},${CASTLE_NIGHT_WALLS.fallTo.toFixed(1)},vStationLampWorld.y));`
  : `float castleFall = mix(1.0,${CASTLE_NIGHT.top.toFixed(2)},smoothstep(${CASTLE_NIGHT.fallFrom.toFixed(1)},${CASTLE_NIGHT.fallTo.toFixed(1)},vStationLampWorld.y));`}${name === 'waverley-city-monuments' ? castleWallPools() : ''}${CASTLE_NIGHT_ROCK.names.includes(name) ? `
  ${cragReliefNight()}
  // castle-rock-flood (W24 C1): the rock's flood falls off down the face and across it in broad pools, under the walls'
  castleFall *= mix(${CASTLE_NIGHT_ROCK.foot.toFixed(2)},1.0,smoothstep(${CASTLE_NIGHT_ROCK.down[0].toFixed(1)},${CASTLE_NIGHT_ROCK.down[1].toFixed(1)},vStationLampWorld.y))*(1.0-${CASTLE_NIGHT_ROCK.across.toFixed(2)}*(0.5+0.3*sin(vStationLampWorld.x/${CASTLE_NIGHT_ROCK.pools[0].toFixed(1)}+1.3)+0.2*sin(vStationLampWorld.x/${CASTLE_NIGHT_ROCK.pools[1].toFixed(1)}+vStationLampWorld.z/${CASTLE_NIGHT_ROCK.pools[1].toFixed(1)})));
  castleFall *= mix(${CASTLE_NIGHT_ROCK.below.toFixed(2)},1.0,smoothstep(${CASTLE_NIGHT_ROCK.crest[0].toFixed(1)},${CASTLE_NIGHT_ROCK.crest[1].toFixed(1)},vStationLampWorld.y)); // W31: brightest at the wall foot (CASTLE_NIGHT_ROCK.crest)` : ''}
  totalEmissiveRadiance += uStationLampLevel*vec3(${CASTLE_NIGHT.colour.map(c=>c.toFixed(2)).join(",")})*diffuseColor.rgb*(${(CASTLE_NIGHT.gain*(['waverley-castle-crag','waverley-crag-scrub','waverley-ground','waverley-ground-cover'].includes(name)?CASTLE_NIGHT.rock:1)*(name==='waverley-crag-scrub'?.2:name==='waverley-castle-crag'?.65:1)*(CASTLE_NIGHT_WALLS.gain[name as keyof typeof CASTLE_NIGHT_WALLS.gain]??1)).toFixed(2)}*castleLit*castleFall*castleFace*castleAir);`
  : 'totalEmissiveRadiance += uStationLampLevel*vec3(1.0,0.68,0.37)*diffuseColor.rgb*(0.98*castleZone*castleFace*castleAir);'}
}
// castle-wash-end${lit && name === 'waverley-city-monuments' ? CALTON_FLOOD : ''}${lit && name === 'waverley-ground-cover' ? LAWN_NIGHT_GLSL + forecourtNight() : ''}`,false,undefined,{fog:`
// castle-fog-colour-begin
// At the dense-fog limit the lit masonry meets the fog colour. The rest of
// the ridge can keep its silhouette from the skyline fog hook.
float castleVeil = castleZone*smoothstep(0.60,0.85,uStationLampFog)*smoothstep(fogNear,fogFar,vFogDepth);
gl_FragColor.rgb = mix(gl_FragColor.rgb,fogColor,castleVeil);
// castle-fog-colour-end`});
  }
  // Only this platform's sky contribution falls at night. Pendants, train
  // headlamps and daytime materials retain their own light, with no rig change.
  // Wave 27 (station baseline 1abe832f s2, section 3: "long stretches between pools are near-black, p11-east x 0-450, y 600-800",
  // MEASURED 3,6,17 on BASE): a little lamp fill on the paving between the pools (WAVERLEY_W27_NIGHT.fill). Night program only: the day
  // text is main's ('' at level 0).
  patch('waverley-platform-surfaces',[0,0,0],'1.0',false,lit=>lit?`${waverleyW43RampNight('uStationLampLevel')}
// waverley-w27-paving-fill-begin
totalEmissiveRadiance += uStationLampLevel*diffuseColor.rgb*vec3(${WAVERLEY_W27_NIGHT.fill.map(glsl).join(',')})*vec3(${WAVERLEY_W29_NIGHT.fill.map(glsl).join(',')}) // wave 29: warmer, a step up (WAVERLEY_W29_NIGHT)
  *mix(${glsl(WAVERLEY_W27_NIGHT.fall[0])},1.0,smoothstep(0.2,0.8,flagWearNoise(vStationLampWorld.xz/${glsl(WAVERLEY_W27_NIGHT.fall[1])}+5.3))); // pass 4: falls off across the platform (WAVERLEY_W27_NIGHT.fall)
// waverley-w27-paving-fill-end
${w32PavingLift('1.0')}`:'',true,undefined,{diffuse:`// waverley-w29-paving-moon-begin (WAVERLEY_W29_NIGHT.moon)
reflectedLight.directDiffuse *= mix(vec3(1.0), vec3(${WAVERLEY_W29_NIGHT.moon.map(glsl).join(',')}), uStationLampLevel*waverleyW29Tone);
reflectedLight.indirectDiffuse *= mix(vec3(1.0), vec3(${WAVERLEY_W29_NIGHT.moon.map(glsl).join(',')}), uStationLampLevel*waverleyW29Tone);
// waverley-w29-paving-moon-end${pools ? w38PavingNight(w32ShedGlsl()) : ''}`,
    // wave 38: the pools in the pendants' own colour (waverley-w38-night.ts WAVERLEY_W38_NIGHT.pool)
    ...(pools ? {uniforms:{uClusterPoolTint:{value:new THREE.Color(...w38PoolTint(WAVERLEY_CLUSTER_POOL.gain))}}} : {})});
  if (!box.isEmpty()) {
    // The hotel cornices share a batch with bridges. Restrict the hotel wash
    // to the hotel's own bounds and upper storeys.
    const p = 'vStationLampWorld';
    const bounds = (area:THREE.Box3,pad:number) => `step(${(area.min.x-pad).toFixed(3)},${p}.x)*step(${p}.x,${(area.max.x+pad).toFixed(3)})*step(${(area.min.z-pad).toFixed(3)},${p}.z)*step(${p}.z,${(area.max.z+pad).toFixed(3)})`;
    const within = bounds(box,5);
    const base=scene.getObjectByName('waverley-frontage')?.userData.frontage?.P??box.max.y-BALMORAL_LEVELS.cornice;
    const height=`(${p}.y-${base.toFixed(3)})`;
    const corners=scene.getObjectByName('waverley-frontage')?.userData.frontage?.hotel?.corners as {west:readonly number[];ne:readonly number[]}|undefined;
    const turrets=(scene.getObjectByName('waverley-frontage')?.userData.frontage?.turrets ?? []) as [number,number][];// wave 35
    const stackBoxes=scene.getObjectByName('waverley-frontage')?.userData.frontage?.hotel?.towerStacks as {min:[number,number];max:[number,number]}[]|undefined;
    // wave 6: the Waverley Bridge deck lamps' feet, for the parapet patches (waverley-bridge-parapet below)
    const wbFrame=scene.getObjectByName('waverley-frontage')?.userData.frontage?.waverleyBridge?.frame as {length:number;at:(s:number,t:number)=>[number,number]}|undefined;
    const wbLamps=wbFrame?WAVERLEY_BRIDGE_LAMPS.at(wbFrame.length).flatMap(s=>WAVERLEY_BRIDGE_LAMPS.sides.map(t=>wbFrame.at(s,t))):[];
    // wave 32: each lamp's outward direction, across the bridge toward its own parapet (the deck-side pool skips faces turned that way)
    const wbOutward=wbFrame?WAVERLEY_BRIDGE_LAMPS.at(wbFrame.length).flatMap(s=>WAVERLEY_BRIDGE_LAMPS.sides.map(t=>{const a=wbFrame.at(s,.5),b=wbFrame.at(s,t<.5?0:1),l=Math.hypot(b[0]-a[0],b[1]-a[1])||1;return `vec2(${((b[0]-a[0])/l).toFixed(3)},${((b[1]-a[1])/l).toFixed(3)})`;})):[];
    // wave 11: the deck's height at each lamp, for the parapet's deck-side faces
    const wbDeck=scene.getObjectByName('waverley-frontage')?.userData.frontage?.waverleyBridge?.deck as ((p:[number,number])=>number)|undefined;
    const wbInner=(i:number)=>{const [x,z]=wbLamps[i]!,y=wbDeck?.([x,z]);if(y===undefined)return '0.0';const [lo,hi]=WAVERLEY_BRIDGE_PARAPET.inner;
      return `step(${(y+lo).toFixed(2)},vStationLampWorld.y)*step(vStationLampWorld.y,${(y+hi).toFixed(2)})`;};
    // wave 7 (frontage baseline night: a hard-edged bright patch on the gable and cornice beside the North Bridge corner turret): the
    // turret's own envelope reaches 2.2-2.8 m from its axis (the shaft 1.9 m, the cap 2.15 m), not 3-4 m into the gable behind it. Night
    // program only (roofZone(true)): the day bytes stay main's
    const roofZone=(lit:boolean)=>corners?`smoothstep(${lit?'2.2,2.8':'3.0,4.0'},length(${p}.xz-vec2(${corners.ne.join(',')})))*smoothstep(4.0,5.0,length(${p}.xz-vec2(${corners.west.join(',')})))`:'0.0';
    const towerFog = (zone: string) => `
// balmoral-tower-fog-begin
float towerFogHeight = ${height};
float towerFogAir = smoothstep(0.65,0.90,uStationLampFog)*smoothstep(15.0,110.0,vFogDepth);
float towerVeil = 0.49*towerFogAir*mix(0.38,1.0,smoothstep(25.5,58.0,towerFogHeight));
gl_FragColor.rgb = mix(gl_FragColor.rgb,fogColor,towerVeil*(${zone}));
// balmoral-tower-fog-end`;
    // Wash the shaft from the cornice and the dial stage from its corbel
    // table. The texture keeps the arched windows dark in both light bands.
    const towerWash = (quoin: string, h = balmoralNightHeightW55(height,'1.0')) => `
// balmoral-tower-wash-begin
float towerHeight = ${h};
float towerShaft = smoothstep(25.4,27.0,towerHeight)*exp(-max(0.0,towerHeight-27.0)/10.8);
float towerStage = smoothstep(39.4,41.0,towerHeight)*exp(-max(0.0,towerHeight-41.0)/12.0);
float towerFacing = 0.70+0.30*abs(dot(normalize(vStationLampNormal),normalize(vec3(0.55,0.25,-0.8))));
${quoin}
float towerBeam = (0.80*towerShaft*(1.0+0.37*towerQuoin) + 0.34*towerStage)*(1.0-smoothstep(48.8,51.0,towerHeight));
totalEmissiveRadiance += uStationLampLevel*vec3(1.0,0.68,0.34)*diffuseColor.rgb*(towerFacing*towerBeam);
// balmoral-tower-wash-end`;
    // Keep the string courses and the underside of the corbel table warm.
    // Wave 4 (Arthur 2026-11-28 23:12/23:15 ruling): the stage and its projecting stonework take a graded warm floodlight from lamps on the
    // corbel gallery, a pool at its foot falling off upward, in place of the old flat violet wash.
    // Night-only heights tied to the clock stage's top (wave 4 lowered it 1.6 m to show the crown): offsets from BALMORAL_LEVELS.tower.stage.
    const stageAt = (offset: number) => (BALMORAL_W55.stage+offset).toFixed(2); // wave 55: heights as before the stage came down (balmoralNightHeightW55)
    const towerGrade = (h: string, zone = '1.0', paintedTrim = false) => `
float towerCourse = max(1.0-smoothstep(0.23,1.05,abs(${h}-26.25)),
  smoothstep(32.04,32.19,${h})*(1.0-smoothstep(32.58,32.74,${h})));
float corbelLight = smoothstep(39.94,40.11,${h})*(1.0-smoothstep(41.03,41.23,${h}));
float stageCornice = 1.0-smoothstep(0.25,0.95,abs(${h}-${stageAt(-.22)}));
float towerBand = max(max(towerCourse,corbelLight),stageCornice);
// Wave 25 (both frontage baselines 023634bf night, wv-balmoral-east-end x 605-730 y 320-326: the string course between the shaft's window
// pairs a near-white lit stripe, MEASURED (210,189,162) on a shaft of (112,83,58)): there the course's pale dressing (the tower texture's
// LIGHT, linear luma about 0.45, over the shaft's 0.30) took the band's ungraded flood on top of its own paler albedo, so the stripe was
// both. Where that course's texel is the pale dressing it keeps a tenth of its band and stands over the wall by its albedo and the spill
// (ASSUMED); stone of the shaft's albedo keeps the band, so rounds 26-27's course steps on that stone hold
towerBand *= 1.0-0.9*smoothstep(31.7,32.0,${h})*(1.0-smoothstep(32.8,33.1,${h}))*smoothstep(0.38,0.44,dot(diffuseColor.rgb,vec3(0.2126,0.7152,0.0722)));
float towerStageFlood = ${paintedTrim ? `smoothstep(${BALMORAL_W55.corbel.toFixed(1)},41.20,${h})` : `smoothstep(40.95,41.15,${h})`};
vec3 towerStoneGrade = mix(vec3(1.0),vec3(0.31,0.22,0.21),(1.0-towerBand)*(${zone})*uStationLampLevel);
towerStoneGrade = mix(towerStoneGrade,vec3(0.075),towerStageFlood*(${zone})*uStationLampLevel);`;
    // The warm floodlight (ASSUMED sodium-white, as the shaft's wash): full at the gallery lamps, about a third at the stage cornice.
    const stageFlood = (h: string, zone = '1.0') => `
float towerFloodFacing = 0.80+0.20*abs(dot(normalize(vStationLampNormal),normalize(vec3(0.55,0.25,-0.8))));
float towerFloodStone = clamp(2.65*dot(diffuseColor.rgb,vec3(0.2126,0.7152,0.0722)),0.45,1.23);
// The gallery's balustrade shades the first 0.9 m of wall over the corbel table; the pool starts above it, a crisp edge.
float towerFloodFall = smoothstep(41.85,42.05,${h})*(0.12+0.88*exp(-max(0.0,${h}-42.0)/4.0));
// The lamps graze the stage cornice, lifting it over the field below.
float towerFloodCourse = smoothstep(${stageAt(-.85)},${stageAt(-.55)},${h})*(1.0-smoothstep(${stageAt(.1)},${stageAt(.37)},${h}));
totalEmissiveRadiance += uStationLampLevel*(${zone})*towerStageFlood*towerFloodFacing*towerFloodStone*towerFloodFall
  *(1.0-smoothstep(${stageAt(1.25)},${stageAt(2.05)},${h}))*(1.0+0.9*towerFloodCourse)*vec3(0.20,0.12,0.05);`;
    // The crown: lamps on the stage cornice wash the drum and bell from below, falling off toward the lantern.
    // The drum's dark core and the lantern's stay darker than the lit stone and lead (diffuse luma).
    const crownFlood = `vec3(0.40,0.245,0.11)*(0.30+0.70*exp(-max(0.0,crownHeight-${(BALMORAL_LEVELS.tower.stage+.2).toFixed(2)})/3.5))*(0.55+0.45*smoothstep(0.03,0.2,dot(diffuseColor.rgb,vec3(0.2126,0.7152,0.0722))))`;
    const towerDiffuse = `
// balmoral-tower-diffuse-begin
reflectedLight.directDiffuse *= towerStoneGrade;
reflectedLight.indirectDiffuse *= towerStoneGrade;
// balmoral-tower-diffuse-end`;
    if (tower) patch(tower.name,[0,0,0],'1.0',false,towerWash(`
// Match the alternating wide and narrow quoins in balmoralTowerTexture.
float quoinWidth = mix(0.05,0.08,step(0.5,fract(towerHeight)));
float towerQuoin = 1.0-smoothstep(quoinWidth-0.01,quoinWidth,min(vBalmoralTowerU,1.0-vBalmoralTowerU));
`),false,{declaration:'',varying:'varying float vBalmoralTowerU;',assignment:'vBalmoralTowerU = uv.x;'},
      {afterEmission:`
vec3 towerBuiltFlood = vec3(0.0);
#ifdef FLOOD
towerBuiltFlood = diffuseColor.rgb*vec3(1.0,0.82,0.5)*uWinNight
  *FLOOD.x*mix(FLOOD.z,1.0,exp(-max(vStationLampWorld.y-FLOOD.w,0.0)/FLOOD.y));
#endif
// balmoral-tower-grade-begin
${towerGrade('towerHeight')}
totalEmissiveRadiance -= (totalEmissiveRadiance+towerBuiltFlood)*(1.0-towerStoneGrade);
// Below the stage the shaft and quoins take the body's night stone, a dim buff-brown, not saturated orange (lead, 2026-11-29).
// balmoral-shaft-tone-begin
float shaftTone = (1.0-smoothstep(40.6,41.0,towerHeight))*uStationLampLevel;
float shaftLuma = dot(totalEmissiveRadiance,vec3(0.2126,0.7152,0.0722));
// Wave 12 (frontage baselines 90b121cd night, wv-balmoral-east-end x 600-720 y 250-400: the shaft still cool grey under the warm stage):
// the buff toning eases off over the shaft's top 4 m, to 0.4 of its weight at the corbel table, so the top keeps the floodlight's warmth
// (ASSUMED); lower down the shaft keeps the body's buff
// Wave 15 pass 3 (the p1 LAND score, wv-balmoral-east-end x 620-700 y 200-380: the lit shaft read cool grey-beige between the orange
// body and the gold crown): the shaft's tone warmed toward the body's floodlit stone (was 1.21,0.97,0.70; ASSUMED), held inside the lead's
// 2026-11-29 buff-brown ruling (waverley-balmoral-w4: g/r over 0.6, b/r over 0.35), as the spills below are
totalEmissiveRadiance = mix(totalEmissiveRadiance,0.72*shaftLuma*vec3(1.27,0.94,0.64),0.75*shaftTone*(1.0-0.6*smoothstep(36.5,40.6,towerHeight)));
// balmoral-shaft-tone-end
${stageFlood('towerHeight')}
// Wave 9 (frontage baseline 06b3b692 night, wv-balmoral-east-end x 600-720 y 250-390: the shaft dropped abruptly to dark brown under the
// bright clock stage): the gallery lamps' spill grades the top of the shaft up to the corbel table, the stage flood at two fifths of its
// strength there (under the corbel band's) in the shaft's buff (not the stage's orange), from nothing 3.6 m down (ASSUMED fall-off). Night program only, as the rest of this block.
// balmoral-shaft-spill-begin
// Wave 12: at 0.85 (was 0.4) and in the stage flood's warmer hue, so the top of the shaft meets the lit stage without a cut (ASSUMED)
// Wave 15 pass 3 (the p1 LAND score: the shaft's top grey-beige under the gold stage): in the body flood's orange (was 0.20,0.14,0.08)
totalEmissiveRadiance += uStationLampLevel*towerFloodFacing*towerFloodStone*0.85*exp(-max(0.0,40.6-towerHeight)/2.0)
  *(1.0-smoothstep(40.6,41.0,towerHeight))*smoothstep(37.0,38.0,towerHeight)*vec3(0.21,0.125,0.06);
// Wave 10 (frontage baseline 9ae434f3 night, the same box: the shaft still dark brown under the bright stage): a broad, weaker spill over
// the whole shaft above the body's cornice, rising toward the corbel table on a 6 m fall-off, under the wave-9 term (ASSUMED weights)
// Wave 12 (the same box, 90b121cd: MEASURED (81,63,47) on the shaft against (161,130,89) on the stage): twice the weight (0.44, was 0.22),
// warming from the buff low down toward the stage flood's hue under the corbel table, so the shaft grades up into the stage (ASSUMED)
// Wave 15 (both frontage baselines 55ec11cb night, wv-balmoral-east-end x 620-700 y 280-380: the shaft MEASURED (90,71,53), darker than
// the lit body (113,69,43) and the crown (126,104,75), an unlit band between them): the body's flood carried up the shaft, 0.8 (was 0.44)
// on a 14 m fall-off (was 6 m) from the body's cornice (was from 27 m), so the shaft's foot meets the body's floodlit stone (ASSUMED)
// pass 2: 0.62 in the stage flood's warm hue throughout (pass 1's 0.8 MEASURED (136,116,93), paler and greyer than the crown), 0.75 of
// it off the built string courses and 1.25 on them (towerBand), so the courses keep their luma step over the wash (round 27)
// pass 3 (the p1 LAND score: the lit shaft read cool grey-beige between the orange body and the gold crown, x 620-700 y 200-380): the
// spill warmer, toward the body's (113,69,43), but still buff-brown by the lead's ruling (g/r 0.64, b/r 0.37; ASSUMED hue)
totalEmissiveRadiance += uStationLampLevel*towerFloodFacing*towerFloodStone*0.62*(0.75+0.5*towerBand)*exp(-max(0.0,40.6-towerHeight)/14.0)
  *(1.0-smoothstep(40.6,41.0,towerHeight))*smoothstep(25.5,27.0,towerHeight)*vec3(0.20,0.128,0.074);
// balmoral-shaft-spill-end
// balmoral-tower-grade-end`, diffuse:towerDiffuse+balmoralNight38('tower',{height:balmoralNightHeightW55(height,'1.0'),zone:'1.0'}), fog:towerFog('1.0')});
    patch('waverley-balmoral-facade',[0,0,0],'1.0',false,lit=>`
// balmoral-facade-wash-begin
float facadeWashHeight = max(0.0,${height});
float facadeBay = floor((vStationLampWorld.x+vStationLampWorld.z)/4.2);
float facadeBayNoise = fract(sin(facadeBay*12.9898+78.233)*43758.5453);
float facadeBayGain = 0.74+0.26*facadeBayNoise;
float facadeWash = 0.07*(0.12+0.88*exp(-facadeWashHeight/14.0))*facadeBayGain;
totalEmissiveRadiance += uStationLampLevel*diffuseColor.rgb*vec3(1.0,0.62,0.32)*facadeWash;
// balmoral-facade-wash-end
// balmoral-bands-begin
float hotelHeight = ${height};
float balconyBeam = 0.36*smoothstep(8.3,8.7,hotelHeight)*exp(-max(0.0,hotelHeight-8.7)/1.3);
${lit ? `// Wave 4 (Arthur 2026-11-28 23:12/23:15 ruling): no cornice band; the stone grade below grades the street pools upward.
totalEmissiveRadiance += uStationLampLevel*diffuseColor.rgb*vec3(1.0,0.57,0.20)*balconyBeam;`
  : `float corniceBeam = 0.45*smoothstep(23.2,23.6,hotelHeight)*exp(-max(0.0,hotelHeight-24.7)/2.5);
totalEmissiveRadiance += uStationLampLevel*diffuseColor.rgb*vec3(1.0,0.57,0.20)*(balconyBeam+corniceBeam);`}
// balmoral-bands-end`,false,undefined,{declarations:BALMORAL_ROOM_HASH,code:`
// balmoral-body-uplight-begin
// Keep the street-level wash, with darker stone between the window sills.
// Wave 6: a higher floor (0.038 -> 0.12) and a longer reach (19 -> 24 m), so the floodlit wall holds up to the cornice.
float bodySpread = (0.12+0.19*exp(-max(0.0,hotelHeight)/24.0))*mix(1.08,0.73,smoothstep(5.5,13.0,hotelHeight));
float bodyBalcony = 0.20*smoothstep(8.5,9.1,hotelHeight)*exp(-max(0.0,hotelHeight-9.1)/2.9);
float bodyZone = smoothstep(-2.0,0.75,hotelHeight)*(1.0-smoothstep(22.5,25.5,hotelHeight));
// The facade texture seats the mezzanine and upper windows on these courses.
vec4 sills = (hotelHeight-vec4(5.2,12.95,16.65,20.25))/0.60;
float stringCourses = dot(exp(-sills*sills),vec4(0.11,0.19,0.18,0.13));
// Wave 4 pass 2: the lit cornice spills down the top storey, a smooth falloff (no hard dark band under it).
// Wave 6: a third of it (was 0.22), so the top storey is not brighter than the wall below it.
float corniceSpill = 0.07*exp(-max(0.0,25.3-hotelHeight)/1.8);
float friezeBeam = 0.0;
// Wave 16 (F6 night, both frontage baselines 1e96ba5b, wv-balmoral-east-end: the body floods a saturated orange, MEASURED (130,62,31),
// under a buff shaft (112,83,58) of the same stone; the lead's 2026-11-29 ruling gives the body's night stone as a buff-brown): the
// uplight's hue toward the shaft's buff-brown at about the same luma (was 1.18,0.34,0.065; ASSUMED; pass 1's 0.88,0.44,0.20 MEASURED
// (108,67,39), still orange beside the shaft's (113,83,58))
totalEmissiveRadiance += uStationLampLevel*diffuseColor.rgb*vec3(0.78,0.47,0.27)
  *((bodySpread+bodyBalcony+stringCourses)*bodyZone*facadeBayGain+friezeBeam);
totalEmissiveRadiance += uStationLampLevel*diffuseColor.rgb*vec3(1.0,0.57,0.20)*corniceSpill;
// balmoral-body-uplight-end
vec3 balmoralStoneEmission = totalEmissiveRadiance;`,
      afterEmission:`${BALMORAL_AMBER_ROOMS}
// balmoral-room-contrast-begin
vec3 roomEmission = totalEmissiveRadiance-balmoralStoneEmission;
float brightestRoomChannel = max(roomEmission.r,max(roomEmission.g,roomEmission.b));
float roomHeadroom = 1.0-smoothstep(0.37,0.70,brightestRoomChannel);
totalEmissiveRadiance += roomEmission*vec3(0.26,0.21,0.13)*roomHeadroom;
// balmoral-room-contrast-end
vec3 balmoralBuiltFlood = vec3(0.0);
#ifdef FLOOD
balmoralBuiltFlood = diffuseColor.rgb*vec3(1.0,0.82,0.5)*uWinNight
  *FLOOD.x*mix(FLOOD.z,1.0,exp(-max(vStationLampWorld.y-FLOOD.w,0.0)/FLOOD.y));
#endif
// balmoral-stone-grade-begin
// The balcony slab is at 8.2 m, with the next window sills at 13.0 m.
float balconyBand = smoothstep(8.22,8.38,hotelHeight)*(1.0-smoothstep(12.02,12.18,hotelHeight));
// Keep the previous wash in the dark glass texels beneath the room lights.
float masonry = smoothstep(0.055,0.14,dot(diffuseColor.rgb,vec3(0.2126,0.7152,0.0722)));
float balconyRise = smoothstep(7.2,8.3,hotelHeight);
float firstFloorBand = balconyRise*(1.0-smoothstep(9.2,10.7,hotelHeight));
// Graded, not banded (wave 4 ruling): the fill follows the street pools up the wall and fades by the top storeys.
float gradePool = 0.58+0.42*cos(6.2832*fract((vStationLampWorld.x+vStationLampWorld.z)/4.2));
// Wave 6 (F1 night: the wall below the cornice read dark, (43,26,18), under a lit roof edge): the street floodlight grades up the whole
// wall, falling to about 55% by the cornice (over 40 m, was 8.5 m), and the cornice spill is a third of it, so the wall is lit from
// below and the roof edge is not the brightest thing (ASSUMED grade).
float gradeRise = smoothstep(-1.0,0.8,hotelHeight)*exp(-max(0.0,hotelHeight-0.8)/40.0);
float gradeSpill = 0.18*exp(-max(0.0,25.3-hotelHeight)/1.8);
// Wave 6: the pools spread as they rise, evening out across the bays by the third floor (else 4.2 m stripes ran up the whole wall).
float gradeSpread = mix(gradePool,0.72,smoothstep(3.0,16.0,hotelHeight));
// The longer rise lifts the stone, not the empty glass (its texels keep 40% of it), so unlit windows stay dark against the wall.
float bandFill = max(max(mix(firstFloorBand,balconyBand,masonry)*exp(-max(0.0,hotelHeight-8.6)/2.2),min(1.0,1.1*gradeRise*gradeSpread)*mix(0.4,1.0,masonry)),gradeSpill);
float balconyStorey = mix(balconyRise*(1.0-smoothstep(10.7,12.2,hotelHeight)),balconyBand,masonry);
float stoneShadowMix = smoothstep(0.0,1.5,hotelHeight)*(1.0-balconyStorey);
vec3 stoneShadow = mix(vec3(0.36,0.27,0.26),vec3(0.085,0.119,0.17),stoneShadowMix);
vec3 balmoralStoneGrade = mix(vec3(1.0),mix(stoneShadow,vec3(1.0),bandFill),uStationLampLevel);
// Grade the stone washes and the fill, leaving room emission and late lamp
// contributions intact. The full albedo range remains in the dark masonry.
vec3 stoneWash = balmoralStoneEmission+balmoralBuiltFlood;
totalEmissiveRadiance -= stoneWash*(1.0-balmoralStoneGrade);
// Wave 17 material pass 3 (the w17 material p2 HOLD score: by night the wall faces between the windows read grey-taupe, MEASURED (123,90,58)
// saturation 0.50-0.55, beside the trim's orange on the shared trim light, balustrade (162,103,51) 0.67, cornice 0.65, turret 0.62: two
// stones; the waves 15-16 day stone rules leave the facade's albedo greyer than the trim's): at night the facade's graded stone washes
// pushed a fifth further from their own luma, on the masonry only, so the walls take the trim's hue and saturation and differ in
// brightness only (ASSUMED share, tuned from captures). The facade's night program only; the trim light, the stacks and the day untouched
// pass 3b (the pass 3 capture: the balustrade, already orange, went (162,103,52) -> (165,102,23), saturation 0.86): the push fades out on
// stone whose wash is already saturated (its chroma over 0.8 of its peak), so only the greyed walls move
vec3 stoneLit = stoneWash*balmoralStoneGrade;
float stonePeak = max(stoneLit.r,max(stoneLit.g,stoneLit.b));
float stonePush = 0.2*(1.0-smoothstep(0.8,0.95,(stonePeak-min(stoneLit.r,min(stoneLit.g,stoneLit.b)))/max(stonePeak,1e-4)));
// pass 3c (the 3b capture: the balustrade unchanged at saturation 0.86): the balcony band's own wash (balconyWash below) replaces the
// graded wash there, so the push is left out of the band
totalEmissiveRadiance += (max(stoneLit+(stoneLit-vec3(dot(stoneLit,vec3(0.2126,0.7152,0.0722))))*stonePush,vec3(0.0))-stoneLit)*masonry*(1.0-balconyBand);
vec3 balconyWash = diffuseColor.rgb*vec3(0.64,0.23,0.028)*balconyBand*exp(-max(0.0,hotelHeight-8.6)/1.4);
totalEmissiveRadiance += (balconyWash-stoneWash*balmoralStoneGrade*balconyBand)*uStationLampLevel*masonry;
// balmoral-stone-grade-end${shop37({tile:BALMORAL_LEVELS,shops:scene.getObjectByName('waverley-frontage')?.userData.frontage?.shops??[]},'night')}`,
      diffuse: `
// balmoral-stone-diffuse-begin
reflectedLight.directDiffuse *= balmoralStoneGrade;
reflectedLight.indirectDiffuse *= balmoralStoneGrade;
// balmoral-stone-diffuse-end`,
      fog:`
// balmoral-facade-fog-begin
float facadeFog = smoothstep(0.65,0.90,uStationLampFog)*smoothstep(15.0,110.0,vFogDepth);
gl_FragColor.rgb = mix(gl_FragColor.rgb,fogColor,0.186*facadeFog);
// balmoral-facade-fog-end`,
    });
    // Cornices and lead domes share a material with bridge ribs and the hands.
    // Select by hotel bounds/height. The minimum lit response stops the dark
    // lead vertex tint becoming a smudge through the turret's floodlight.
    const towerPaint = towerBox.isEmpty() ? '' : `(${bounds(towerBox,2)})*smoothstep(39.4,40.1,trimHeight)*(1.0-smoothstep(${stageAt(1.25)},${stageAt(2.05)},trimHeight))`;
    patch('waverley-frontage-structure',[0,0,0],'1.0',false,lit=>`${lit && towerPaint ? '\nvec3 towerPaintStart = totalEmissiveRadiance;' : ''}
// balmoral-trim-begin
float trimHeight = ${height};
${lit && !towerBox.isEmpty() ? `if (trimHeight > 33.0 && (${bounds(towerBox,2)}) > 0.0) trimHeight = ${balmoralNightHeightW55('trimHeight','step(1.5,vPaintStone.y)')};
` : ''}float trimZone = (${within})*smoothstep(8.0,8.5,trimHeight)*(1.0-smoothstep(50.8,51.6,trimHeight));
// Lamps at the cornice, lower cap shoulder and upper bell make separate
// upward washes. Their short falloffs reveal the whole curved cap without
// carrying a uniform orange floor over its height. Heights follow the built
// corner turret: shaft to 27.5 m, ogee cap to 30.9 m above the street.
${lit ? `// Wave 6: at night the cornice lamp at a quarter of its old strength (0.65), so the cornice is not a bright band over the wall.
float trimBeam = 0.025+0.16*smoothstep(23.5,24.7,trimHeight)*exp(-max(0.0,trimHeight-24.7)/1.4);` : `float trimBeam = 0.025+0.65*smoothstep(23.5,24.7,trimHeight)*exp(-max(0.0,trimHeight-24.7)/1.4);`}
trimBeam += 0.95*smoothstep(27.3,27.55,trimHeight)*exp(-max(0.0,trimHeight-27.55)/0.85);
trimBeam += 0.42*smoothstep(30.2,30.35,trimHeight)*exp(-max(0.0,trimHeight-30.35)/0.55);
// A separate wash on the high gables and chimney copes keeps their stone
// gold under the neutral sky fill, without lifting the corner-cap shadows.
trimBeam += 0.30*smoothstep(34.5,35.5,trimHeight)*exp(-max(0.0,trimHeight-35.5)/5.0);
// The dormers, gables and stacks have one continuous cornice uplight.
// Their built bases start below the old 35 m wash; lighting only above it
// put a dark waist below bright chimney copes. Corner domes retain their
// own shoulder/bell optics, using the same centres as their built geometry.
${lit ? `// Wave 6 (F1 night: the gables were the brightest thing on the hotel, a lit roof edge over a dark wall): the uplight reaching the attic
// is the tail of the facade's, a sixth of its old strength and falling off over 5 m, so the gables sit under the lit wall.
float roofBeam = 0.025+0.15*smoothstep(24.7,25.5,trimHeight)*exp(-max(0.0,trimHeight-25.5)/5.0);` : `float roofBeam = 0.025+0.90*smoothstep(24.7,25.5,trimHeight)*exp(-max(0.0,trimHeight-25.5)/10.0);`}
trimBeam = mix(trimBeam,roofBeam,(${roofZone(lit)})*(1.0-smoothstep(39.5,40.0,trimHeight)));
float trimFacing = 0.50+0.50*abs(dot(normalize(vStationLampNormal),normalize(vec3(0.8,0.6,0.2))));
vec3 trimRadiance = vec3(0.95,0.39,0.085)*max(diffuseColor.rgb,vec3(0.5))*trimZone*trimBeam*trimFacing;
// Camera probes hit the vertical cornice, the turret shaft and sloped bell,
// not just the upward-facing roof samples. Keep the proven BASE envelope
// on these faces when a short beam or the dome mask would leave a dark band.
float baseCapBeam = 0.10+0.65*smoothstep(23.5,24.7,trimHeight)*exp(-max(0.0,trimHeight-25.5)/8.0);
baseCapBeam += 0.50*exp(-8.0*(trimHeight-27.8)*(trimHeight-27.8))+0.40*exp(-8.0*(trimHeight-30.8)*(trimHeight-30.8));
vec3 baseCapRadiance = vec3(0.95,0.39,0.085)*max(diffuseColor.rgb,vec3(0.5))*trimZone*baseCapBeam*trimFacing;
float capFaces = (1.0-smoothstep(0.65,0.95,normalize(vStationLampNormal).y))*smoothstep(19.0,20.0,trimHeight)*(1.0-smoothstep(39.5,40.0,trimHeight));
${lit ? `// Wave 6 (F1 night): the envelope is the corner turrets'. On the attic's gables, stacks and cornice away from them it lit every
// vertical face to 0.75 at the cornice, the brightest stone on the hotel over a darker wall; there they keep the graded roof beam.
capFaces *= 1.0-(${roofZone(true)})*smoothstep(22.5,23.5,trimHeight);
` : ''}trimRadiance = mix(trimRadiance,max(trimRadiance,max(baseCapRadiance,vec3(0.105,0.0431,0.0094)*trimZone)),capFaces);
${lit ? `// Wave 8 (frontage baseline 8b85c035 night: a hard-edged hot patch on the North Bridge corner turret and the cornice beside it, x 380-540,
// y 300-400 of wv-balmoral-east-end, a flat yellow over the graded orange wall): inside the corner turrets' envelope (roofZone 0) the
// lamps at half strength, near the wall's own floodlit level (ASSUMED, tuned from captures). Night program only
trimRadiance *= 1.0-0.5*(1.0-(${roofZone(true)}))*smoothstep(19.0,20.0,trimHeight);
` : ''}${lit ? `float corniceFace = smoothstep(23.2,24.1,trimHeight)*(1.0-smoothstep(26.0,27.0,trimHeight));
trimRadiance *= mix(vec3(1.0),vec3(1.10,1.02,0.90),corniceFace);// wave 6: was (1.43,1.16,0.82), the bright cornice band
// balmoral-soffit-begin
// Wave 9 (Balmoral p1 score, night: the new string courses, the bay soffits and the window-head undersides read as thin slate-blue lines,
// (49,42,53) at x 390 y 461-464 of wv-balmoral-east-end, across the floodlit wall, which is (113-170,50-88,22-44) there): the street
// floodlights light the facade's trim below the cornice too, undersides included, at about the wall's floodlit stone, graded down with
// height as the wall's wash is (ASSUMED gain, tuned to the wall's measured display range). Night program only: the day bytes stay main's.
float soffitTrim = trimZone*(1.0-smoothstep(22.6,23.4,trimHeight));
trimRadiance = max(trimRadiance,vec3(0.95,0.39,0.085)*max(diffuseColor.rgb,vec3(0.5))*(0.10+0.12*exp(-max(0.0,trimHeight-8.0)/9.0))*soffitTrim);
// balmoral-soffit-end
${roofGablesW42(BALMORAL_ROOFLINE,p,((scene.getObjectByName('waverley-frontage')?.userData.frontage?.hotel?.bayGables ?? []) as {x:number;z:number;canted:boolean}[]).filter(g=>g.canted).map(g=>[g.x,g.z] as [number,number]),rgb(BALMORAL_COLOURS.stone))}${lit ? `
// Wave 19 pass 3 (BALMORAL_BOW_SLATE): the bow roofs' slate takes a faint cool sky glow, not the mansard's near-black. Night program only.
if (trimZone > 0.0 && trimHeight > 26.05 && trimHeight < 29.0 && length(vColor.rgb-vec3(${rgb(BALMORAL_BOW_SLATE.colour).join(',')})) < 0.003 && vStationLampNormal.y < 0.60) trimRadiance = vec3(${BALMORAL_BOW_SLATE.night.join(',')});
` : ''}${corners ? `
// balmoral-west-dome-begin
// Wave 5: the west corner dome rose clear of the raised mansard. Unlit, its lead read as a saturated navy blob under the blue night fill
// against the floodlit gables; it is a neutral dark lead grey, with a little warm floodlight spill on its lower side fading upward.
float westDome = 0.0;
if (length(vStationLampWorld.xz-vec2(${corners.west.join(',')})) < 4.1 && trimHeight > ${(BALMORAL_LEVELS.westDome-0.05).toFixed(2)})
  westDome = (1.0-smoothstep(3.7,4.1,length(vStationLampWorld.xz-vec2(${corners.west.join(',')}))))
    *(1.0-step(0.003,length(vColor.rgb-vec3(${rgb(BALMORAL_COLOURS.lead).join(',')}))));
trimRadiance = mix(trimRadiance,vec3(0.010,0.0098,0.0094)+vec3(0.05,0.028,0.011)*exp(-max(0.0,trimHeight-${BALMORAL_LEVELS.westDome.toFixed(2)})/0.9),westDome);
// Wave 18 (F1): the North Bridge corner turret's taller ogee cap (waverley-frontage-balmoral NE_TURRET) read navy under the night fill; its
// lead takes the west dome's grey fill (the diffuse block below), its own trim lamps unchanged (it stays a dark silhouette, round 4)
if (length(vStationLampWorld.xz-vec2(${corners.ne.join(',')})) < 2.4 && trimHeight > ${(BALMORAL_LEVELS.cornice+1.95).toFixed(2)})
  westDome = 1.0-step(0.003,length(vColor.rgb-vec3(${rgb(BALMORAL_COLOURS.lead).join(',')})));
// balmoral-west-dome-end
` : ''}${towerBox.isEmpty() ? '' : `// balmoral-tower-foot-begin
// Wave 16 (F2/F6 night, the frontage baseline 1e96ba5b s2, wv-balmoral-east-end: the stack at the tower's foot, x 558-603 y 278-333, and
// the corbels under the clock-stage gallery, x 612-637 y 245-260 and x 713-730 y 277-288, stayed unlit navy beside the floodlit shaft):
// an upward flood from the body's cornice catches the stonework within 3 m of the tower from 28 m to the gallery, at about the shaft's
// lit buff-brown (ASSUMED gain), walls and undersides only, not the slate. Night program only
// Pass 2 (the p1 LAND score, night x 742-760 y 340-375: a navy stack 3-5 m off the tower stood behind the lit one, one chimney group
// half lit): the stacks (paintStone.y 1, waverley-frontage.ts) take it to 9 m, so those round the tower (also x 482-522 y 215-248 and
// x 785-798 y 318-345, 7-8 m out) are lit whole; the gables beside them keep their graded falloff (a 9 m reach on all stone lit their
// tops over their feet, MEASURED (112,88,70) over (101,62,38))
// Pass 3 (the p2 HOLD score, x 783-820 y 315-355: one stack lit on its front face, navy on its side): the reach is decided per whole stack
// at build time (markTowerStacks), and a marked stack is lit at every height, so no stack is split; the read sits inside the marked
// stacks' own plan boxes
// Wave 17 (the p3 score gap 2: navy stacks beside lit ones in the Mound and east-end views): the west group by the tower marked too (markStacks)
float towerFootStack = 0.0;
${stackBoxes?.length ? `if (${stackBoxes.map(b=>`step(${(b.min[0]-.1).toFixed(2)},${p}.x)*step(${p}.x,${(b.max[0]+.1).toFixed(2)})*step(${(b.min[1]-.1).toFixed(2)},${p}.z)*step(${p}.z,${(b.max[1]+.1).toFixed(2)})`).join('+')} > 0.0) towerFootStack = step(0.5,vPaintStone.y)*(1.0-step(1.5,vPaintStone.y));` : ''}
// Wave 17 (the p3 HOLD score: a dormer hood under the x 728-761 stack half lit, a seam at x 753): the 3 m reach takes the tower's own
// stonework only (paintStone.y 2, waverley-frontage.ts), so no body object is split at the reach's edge; read inside the reach only
float towerFootTower = (${bounds(towerBox,3)})*smoothstep(27.5,28.5,trimHeight)*(1.0-smoothstep(39.9,40.3,trimHeight));
if (towerFootTower > 0.0) towerFootTower *= step(1.5,vPaintStone.y);
// Wave 17 pass 2 (the w17 material p1 HOLD score: the lit stacks a third, paler buff, MEASURED (112,88,70) over the gables' ~(85,60,45),
// and a buff band over the Castle crag's foot in wv-calton-hill-panorama x 666-769 y 375-400): the stacks at half the tower's foot light,
// down to the gables' value (ASSUMED, read off the p1 capture); the tower's corbels keep theirs; the hue still the lead's buff-brown
float towerFoot = max(towerFootTower,0.5*towerFootStack)
  *(1.0-smoothstep(0.55,0.75,normalize(vStationLampNormal).y))*step(0.15,dot(diffuseColor.rgb,vec3(0.2126,0.7152,0.0722)));
// pass 2: pass 1's 0.40,0.27,0.15 MEASURED (184,142,91) on the stack against the shaft's (113,83,58): a third of it, and buff-brown by the
// lead's ruling (g/r over 0.6, b/r over 0.35 on the stone)
trimRadiance = max(trimRadiance,vec3(0.14,0.115,0.105)*diffuseColor.rgb*towerFoot);
// balmoral-tower-foot-end
`}` : ''}totalEmissiveRadiance += uStationLampLevel*trimRadiance;
// balmoral-trim-end
${towerBox.isEmpty() ? '' : `
if ((${bounds(towerBox,2)}) > 0.0 && trimHeight >= 39.4) {
${towerWash('float towerQuoin = 0.0;','trimHeight')}
}`}${lit && towerPaint ? `
${towerGrade('trimHeight',towerPaint,true)}
totalEmissiveRadiance = mix(towerPaintStart,totalEmissiveRadiance,towerStoneGrade);
${stageFlood('trimHeight',bounds(towerBox,2))}` : ''}
// balmoral-crown-begin
float crown = (${within})*smoothstep(${(base+(lit ? BALMORAL_LEVELS.tower.stage : 49.2)).toFixed(3)},${(base+(lit ? BALMORAL_LEVELS.tower.stage+1.25 : 51.0)).toFixed(3)},vStationLampWorld.y);
${lit ? `float crownHeight = vStationLampWorld.y-${base.toFixed(3)};
totalEmissiveRadiance = mix(totalEmissiveRadiance,${crownFlood},uStationLampLevel*crown);`
  : 'totalEmissiveRadiance += uStationLampLevel*vec3(0.62,0.07,0.38)*crown;'}
// balmoral-crown-end
// north-bridge-wash-begin
if (vNorthBridgeDeck > 0.0 && uStationLampLevel > 0.0) {
  float belowDeck = vNorthBridgeDeck-vStationLampWorld.y;
  vec3 bridgeNormal = normalize(vStationLampNormal);
  float bridgeSide = abs(dot(bridgeNormal,vec3(0.97,0.0,-0.24)));
  float bridgeBay = 0.54 + 0.46*pow(abs(cos((vStationLampWorld.z-21.0)*0.0593)),4.0);
  float streetWash = 0.52*exp(-max(0.0,belowDeck)/4.2)*(0.28+0.72*bridgeSide);
  float archWash = 0.44*exp(-abs(vStationLampWorld.y-${NORTH_BRIDGE.springing.toFixed(1)})/5.2)
    *(0.35+0.65*max(bridgeSide,-bridgeNormal.y));
  ${lit ? `${w32NorthBridgeUnderRoof()}
  ` : ''}totalEmissiveRadiance += uStationLampLevel*vec3(1.0,0.69,0.38)*diffuseColor.rgb*(streetWash+archWash)*bridgeBay;
}
// north-bridge-wash-end${lit ? `
// balmoral-crown-lead-begin
// (after north-bridge-wash, so the round-29 probe of the trim up to it needs no vColor)
// Wave 18 (F6 night, frontage baseline 7a84404b s1, wv-balmoral-east-end x 600-730 y 140-200: the pinnacle caps and the crown's lead lit
// the stone's cream): inside the crown the flood on the lead (its vertex colour) at BALMORAL_LEAD_NIGHT of the stone's, so it reads dark lead
if (crown > 0.0) {
  float crownLead = 1.0-step(0.003,length(vColor.rgb-vec3(${rgb(BALMORAL_COLOURS.lead).join(',')})));
  totalEmissiveRadiance *= mix(1.0,${BALMORAL_LEAD_NIGHT.toFixed(3)},crownLead*uStationLampLevel*crown);
}
// balmoral-crown-lead-end
// balmoral-lead-grey-begin
// Wave 25 (frontage baseline 023634bf s2 night, wv-balmoral-east-end x 615-725 y 150-200: the dome and turret caps glow the floodlit
// stone's cream, MEASURED (128,98,61), so the lead reads as pale stone): inside the crown the lead's flood takes its own luma in a cool
// lead grey, \`BALMORAL_LEAD_GREY\` (ASSUMED tint), so it reads as lead under the floodlight. Night program only
if (crown > 0.0) {
  float crownLeadGrey = (1.0-step(0.003,length(vColor.rgb-vec3(${rgb(BALMORAL_COLOURS.lead).join(',')}))))*uStationLampLevel*crown;
  totalEmissiveRadiance = mix(totalEmissiveRadiance,dot(totalEmissiveRadiance,vec3(0.2126,0.7152,0.0722))*vec3(${BALMORAL_LEAD_GREY.join(',')}),crownLeadGrey);
}
// balmoral-lead-grey-end
// balmoral-night-26-begin
// Wave 26 (both frontage baselines f3184577 night). Night program only (BALMORAL_NIGHT_26, waverley-frontage-balmoral.ts):
// - the lead outside the crown (the Mound's west dome, the North Bridge corner onion, the bay caps), MEASURED (19,18,21) on the onion at
//   wv-balmoral-east-end x 400-430 y 270-320 and warm grey (48,46,43) on the west dome, against the crown's cool slate (70,77,98): at
//   least the crown's lead grey (\`lead\`), so the lead reads as one material;
// - the stack shafts beyond the floods' reach (flat grey-blue cut-outs at Mound x 230-500 y 120-180 and wv-waverley-bridge-east x 610-740
//   y 245-290): a dim cool fill (\`spill\`, added), so they stand off the sky but stay well under the floodlit gable heads in front of
//   them. Pass 2 (the w26 frontage p1 HOLD score: a warm spill on all the stone over the cornice, taken as a max, lifted the stacks to the
//   gables' tone, Mound x 440-500 y 120-180 (73,61,55) against (73,61,52), and greyed the gables' warm flood, east end x 780-830 y 330-390
//   (68,43,32) -> (70,54,40)): the stack shafts only (the roofline rule's test: UV-mapped stone over the mansard's foot), never the gables,
//   nor the stacks the tower-foot flood lights (paintStone.y 1)
if (trimZone > 0.0) {
  float n26Lead = (1.0-step(0.003,length(vColor.rgb-vec3(${rgb(BALMORAL_COLOURS.lead).join(',')}))))*(1.0-crown)*step(26.0,trimHeight);
  totalEmissiveRadiance = mix(totalEmissiveRadiance,max(totalEmissiveRadiance,vec3(${BALMORAL_NIGHT_26.lead.join(',')})),n26Lead*uStationLampLevel);
  float n26Stack = step(${(BALMORAL_LEVELS.mansard-1.05).toFixed(2)},trimHeight)*step(0.00001,length(vBalmoralTrimUv))
    *(1.0-step(0.003,length(vColor.rgb-vec3(${rgb(BALMORAL_COLOURS.stone).join(',')}))))*(1.0-step(0.5,vPaintStone.y));
  totalEmissiveRadiance += vec3(${BALMORAL_NIGHT_26.spill.join(',')})*n26Stack*uStationLampLevel;
}
// balmoral-night-26-end
// balmoral-night-27-begin
// Wave 27 (both frontage baselines 1abe832f night). Night program only (BALMORAL_NIGHT_27, waverley-frontage-balmoral.ts): the lead
// outside the crown graded up each dome, warmer at the foot where the floodlight reaches, cooler at the tip; wave 26's unlit stack
// shafts take a small share of the moon and sky light, so they stand darker than the sky (the same selection as balmoral-night-26)
if (trimZone > 0.0) {
  float n27Lead = (1.0-step(0.003,length(vColor.rgb-vec3(${rgb(BALMORAL_COLOURS.lead).join(',')}))))*(1.0-crown)*step(26.0,trimHeight)*uStationLampLevel;
  float n27G = trimHeight < ${BALMORAL_NIGHT_27.lead.dome[0].toFixed(2)} ? smoothstep(${BALMORAL_NIGHT_27.lead.onion.map(v=>v.toFixed(2)).join(',')},trimHeight) : smoothstep(${BALMORAL_NIGHT_27.lead.dome.map(v=>v.toFixed(2)).join(',')},trimHeight);
  totalEmissiveRadiance *= mix(vec3(1.0),mix(vec3(${BALMORAL_NIGHT_27.lead.base.join(',')}),vec3(${BALMORAL_NIGHT_27.lead.top.join(',')}),n27G),n27Lead);
  float n27Stack = step(${(BALMORAL_LEVELS.mansard-1.05).toFixed(2)},trimHeight)*step(0.00001,length(vBalmoralTrimUv))
    *(1.0-step(0.003,length(vColor.rgb-vec3(${rgb(BALMORAL_COLOURS.stone).join(',')}))))*(1.0-step(0.5,vPaintStone.y));
  diffuseColor.rgb *= 1.0-${(1-BALMORAL_NIGHT_27.stackDark).toFixed(3)}*n27Stack*uStationLampLevel;
}
// balmoral-night-27-end
// balmoral-night-35-begin
// Wave 35 (BALMORAL_NIGHT_35, waverley-frontage-balmoral.ts): light and shade on the hotel's trim over P+19, the bow roofs lit stone
if (trimZone > 0.0 && trimHeight > 18.0 && vPaintStone.y < 1.5) {
  vec3 n35N = normalize(vStationLampNormal);
  float n35Lead = 1.0-step(0.003,length(vColor.rgb-vec3(${rgb(BALMORAL_COLOURS.lead).join(',')})));
  float n35Bow = (1.0-step(0.003,length(vColor.rgb-vec3(${rgb(BALMORAL_BOW_SLATE.colour).join(',')}))))*step(26.05,trimHeight)*step(trimHeight,29.0);
  float n35Side = ${BALMORAL_NIGHT_35.side.toFixed(2)}+${BALMORAL_NIGHT_35.key.toFixed(2)}*max(0.0,max(dot(n35N,vec3(-0.34,0.0,-0.94)),dot(n35N,vec3(-0.9,0.0,0.43))));
  float n35Up = ${BALMORAL_NIGHT_35.high.toFixed(2)}+${BALMORAL_NIGHT_35.foot.toFixed(2)}*exp(-abs(trimHeight-25.5)/2.5);
  float n35Stone = clamp(dot(vColor.rgb,vec3(0.2126,0.7152,0.0722))/${BALMORAL_NIGHT_35.stone.toFixed(2)},${BALMORAL_NIGHT_35.dark.toFixed(2)},1.2);
  float n35On = uStationLampLevel*(1.0-n35Lead)*(1.0-n35Bow)*step(0.003,length(vColor.rgb-vec3(${rgb(BALMORAL_COLOURS.slate).join(',')})))*step(0.5,1.0-vPaintStone.y)*smoothstep(18.0,19.5,trimHeight);
  totalEmissiveRadiance *= mix(vec3(1.0),vec3(${BALMORAL_NIGHT_35.hue.map(v=>v.toFixed(2)).join(',')})*n35Stone*n35Side*n35Up,n35On);
  totalEmissiveRadiance = mix(totalEmissiveRadiance,vec3(${BALMORAL_NIGHT_35.bowGlow.join(',')})*n35Side*(1.0-0.5*smoothstep(26.0,28.4,trimHeight)),n35Bow*uStationLampLevel);
  diffuseColor.rgb = mix(diffuseColor.rgb,vec3(${rgb(BALMORAL_COLOURS.stone).map(v=>(v*BALMORAL_NIGHT_35.bow).toFixed(4)).join(',')}),n35Bow*uStationLampLevel);
}
// the corner turrets stand proud of the gallery, so its balustrade's shade (stageFlood) does not cross them
${turrets.length ? `if (trimZone > 0.0 && vPaintStone.y > 1.5 && trimHeight > 41.0 && trimHeight < 42.1 && (${turrets.map(([x,z])=>`length(vStationLampWorld.xz-vec2(${x.toFixed(2)},${z.toFixed(2)})) < 1.65`).join(' || ')}))
  totalEmissiveRadiance = max(totalEmissiveRadiance,uStationLampLevel*clamp(2.65*dot(diffuseColor.rgb,vec3(0.2126,0.7152,0.0722)),0.45,1.23)*0.9*vec3(0.20,0.12,0.05));` : ''}
// balmoral-night-35-end
// balmoral-night-36-begin
// Wave 36 (BALMORAL_NIGHT_36, waverley-frontage-w36.ts; s2 frontage baseline a0968d69 night: the west dome pale blue-grey though stone by
// day, Mound x 30-85 y 118-160 MEASURED (80,79,84) against the gables' (78,59,50)): the west dome's lead, over the onion's band and
// outside the crown, takes the stone's warm grey at its own luma, a little under it
if (trimZone > 0.0 && trimHeight > ${BALMORAL_NIGHT_27.lead.dome[0].toFixed(2)} && vPaintStone.y < 1.5) {
  float n36Dome = (1.0-step(0.003,length(vColor.rgb-vec3(${rgb(BALMORAL_COLOURS.lead).join(',')}))))*(1.0-crown)*uStationLampLevel;
  totalEmissiveRadiance = mix(totalEmissiveRadiance,dot(totalEmissiveRadiance,vec3(0.2126,0.7152,0.0722))*vec3(${BALMORAL_NIGHT_36.dome.map(v=>v.toFixed(3)).join(',')}),n36Dome);
  diffuseColor.rgb = mix(diffuseColor.rgb,dot(diffuseColor.rgb,vec3(0.2126,0.7152,0.0722))*vec3(${BALMORAL_NIGHT_36.dome.map(v=>v.toFixed(3)).join(',')}),n36Dome);
}
// balmoral-night-36-end
${balmoralNight37(rgb(BALMORAL_COLOURS.pane),corners?{colour:rgb(BALMORAL_COLOURS.lead),ne:corners.ne,from:BALMORAL_LEVELS.cornice+1}:undefined)}
// waverley-bridge-parapet-begin
// Wave 6 (F4 night): Waverley Bridge's outward parapet and cornice stone (bridgeSun's stone lean, waverley-frontage-bridges.ts) faintly
// lit warm in patches round its deck lamps (WAVERLEY_BRIDGE_LAMPS), nothing between them (p1 score: an even 0.09 wash read mauve-pink
// at about 3x BASE). Gain, 5 m reach and tone ASSUMED. Night program only: the day bytes stay main's.
// Wave 11: the deck-side faces of the parapet (no extra sun) take the pool too, inside the parapet's height band at each lamp.
// Each pool ends where it falls under 1 % of its core (about 2.1 reaches; the deck-side one 3 %, 1.9 reaches), so no face beyond takes any trace.
float wbPoolLit = 0.0;
if (uStationLampLevel > 0.0) {
  float wbOut = step(0.25,vBridgeSun);
  float wbPool = 0.0;${wbLamps.map(([x,z],i)=>`\n  vec2 wbLamp${i} = vStationLampWorld.xz-vec2(${x.toFixed(2)},${z.toFixed(2)}); wbPool += max(0.0,exp(-dot(wbLamp${i},wbLamp${i})/${(WAVERLEY_BRIDGE_PARAPET.reach**2).toFixed(1)})-0.01)*wbOut+max(0.0,exp(-dot(wbLamp${i},wbLamp${i})/${(WAVERLEY_BRIDGE_PARAPET.innerReach**2).toFixed(1)})-0.03)*(1.0-step(0.001,vBridgeSun))*step(dot(vStationLampNormal.xz,${wbOutward[i]}),0.5)*${wbInner(i)}*${WAVERLEY_BRIDGE_PARAPET.innerGain.toFixed(1)};`).join('')}
  totalEmissiveRadiance += uStationLampLevel*vec3(${WAVERLEY_BRIDGE_PARAPET.colour.join(',')})*diffuseColor.rgb*${WAVERLEY_BRIDGE_PARAPET.gain.toFixed(3)}*min(wbPool,1.0);
  wbPoolLit = uStationLampLevel*min(wbPool,1.0);
}
// waverley-bridge-parapet-end` : ''}`,false,{
      declaration:'attribute float northBridgeDeck;',
      get varying() {return 'varying float vNorthBridgeDeck;'+(hasNight() ? '\nvarying vec2 vBalmoralTrimUv;' : '');},
      get assignment() {return 'vNorthBridgeDeck = northBridgeDeck;'+(hasNight() ? '\nvBalmoralTrimUv = uv;' : '');},
    },{diffuse:(towerPaint ? towerDiffuse : '')+balmoralNight38('paint',{height:towerBox.isEmpty() ? height : balmoralNightHeightW55(height,`(${bounds(towerBox,2)})*step(1.5,vPaintStone.y)`),zone:towerBox.isEmpty()?'0.0':bounds(towerBox,2),colours:{slate:rgb(BALMORAL_COLOURS.slate),stone:rgb(BALMORAL_COLOURS.stone)},mansard:BALMORAL_LEVELS.mansard,cornice:BALMORAL_LEVELS.cornice})+mansardNight52({colours:{slate:rgb(BALMORAL_COLOURS.slate),stone:rgb(BALMORAL_COLOURS.stone),cornice:rgb(BALMORAL_COLOURS.cornice),pot:rgb(STACK_POT_52)},cornice:BALMORAL_LEVELS.cornice,mansard:BALMORAL_LEVELS.mansard})+NB_PARAPET_NIGHT_GLSL+(wbLamps.length ? `
// waverley-bridge-parapet-moon-begin
// wave 11: inside a Waverley Bridge lamp pool the moon and sky light on the stone falls (WAVERLEY_BRIDGE_PARAPET.moon)
reflectedLight.directDiffuse *= 1.0-${WAVERLEY_BRIDGE_PARAPET.moon.toFixed(2)}*wbPoolLit;
reflectedLight.indirectDiffuse *= 1.0-${WAVERLEY_BRIDGE_PARAPET.moon.toFixed(2)}*wbPoolLit;
// waverley-bridge-parapet-moon-end`+parapetNightW34()+girderNightW39(wbLamps) : '')+(corners ? `
// balmoral-west-dome-diffuse-begin
// the night fill on the west dome's lead taken to its own luminance: grey, not navy (wave 5)
reflectedLight.directDiffuse = mix(reflectedLight.directDiffuse,vec3(dot(reflectedLight.directDiffuse,vec3(0.2126,0.7152,0.0722))),westDome);
reflectedLight.indirectDiffuse = mix(reflectedLight.indirectDiffuse,vec3(dot(reflectedLight.indirectDiffuse,vec3(0.2126,0.7152,0.0722))),westDome);
// balmoral-west-dome-diffuse-end` : '') || undefined, fog:towerBox.isEmpty() ? undefined : towerFog(`(${bounds(towerBox,2)})*smoothstep(39.4,41.0,trimHeight)`)});
  }
  const bridgeShade = (scene.getObjectByName('waverley-bridge-shade') as THREE.Mesh | undefined)?.material as THREE.MeshBasicMaterial | undefined;
  // Wave 14 (furniture): the cable trays' colour toward WAVERLEY_TRAY_NIGHT after dark (a uniform; white, the day's, at level 0)
  const trays = (scene.getObjectByName('waverley-cable-trays') as THREE.Mesh | undefined)?.material as THREE.MeshLambertMaterial | undefined;
  if (trays) undo.push(() => trays.color.setRGB(1,1,1));
  // Wave 27 (station baseline 1abe832f s1, section 3: "the rails read as bright white lines across the throat", wv-waverley-bridge-mound
  // night y 560-800): the distant rails' lines (waverley-scene.ts, unlit display colour) toward WAVERLEY_W27_NIGHT.rails after dark, a dim
  // steel sheen, not a glow. A colour, not a program: the day colour is kept at level 0 and restored on dispose.
  const distantRails = (scene.getObjectByName('waverley-distant-rails') as THREE.LineSegments | undefined)?.material as THREE.LineBasicMaterial | undefined;
  const railsDay = distantRails?.color.clone(), railsNight = new THREE.Color(WAVERLEY_W28_NIGHT.rails); // wave 28: a step under wave 27's (WAVERLEY_W28_NIGHT.rails)
  if (distantRails && railsDay) undo.push(() => distantRails.color.copy(railsDay));
  // wave 11 fix: the bridge decks' night program (Waverley Bridge's deck pools, waverley-frontage.ts) recompiles at the night switch
  {const deck = (scene.getObjectByName('waverley-bridge-decks') as THREE.Mesh | undefined)?.material as THREE.Material | undefined;
   // the weather layer freezes the deck's cache key when it wraps the material, so the night variant is keyed here (created after it)
   const dial = (scene.getObjectByName('waverley-balmoral-clock-dials') as THREE.Mesh | undefined)?.material as THREE.Material | undefined;
   if (dial?.userData.dialNight) {nightPrograms.push(dial);const key = dial.customProgramCacheKey; // wave 35: the dials' night ring, keyed here as the deck's
    dial.customProgramCacheKey = () => key.call(dial) + (hasNight() ? '+dial-night' : '');
    undo.push(() => { dial.customProgramCacheKey = key; dial.needsUpdate = true; });}
   if (deck?.userData.wbDeckNight) {nightPrograms.push(deck);const key = deck.customProgramCacheKey;
    deck.customProgramCacheKey = () => key.call(deck) + (hasNight() ? '+wb-deck-pool' : '');
    undo.push(() => { deck.customProgramCacheKey = key; deck.needsUpdate = true; });}}
  const roofAir = { value: 0 };
  const airPrograms = new Set<THREE.Material>();
  if (roofLight && sky) {
    const receivers = [sky, ...ROOF_AIR_RECEIVERS.map(name => scene.getObjectByName(name))];
    for (const receiver of receivers) {
      if (!(receiver instanceof THREE.Mesh) || Array.isArray(receiver.material)) continue;
      const material = receiver.material as THREE.Material;
      if (airPrograms.has(material)) continue;
      airPrograms.add(material);
      const prior = material.onBeforeCompile, key = material.customProgramCacheKey;
      const defaultKey = key === THREE.Material.prototype.customProgramCacheKey ? key.call(material) : undefined;
      material.onBeforeCompile = (shader, renderer) => {
        prior.call(material, shader, renderer);
        if (roofAir.value <= .003) return;
        shader.uniforms.uWaverleyRoofAir = roofAir;
        const varying = 'varying vec3 vWaverleyRoofAirWorld;';
        shader.vertexShader = shader.vertexShader
          .replace('#include <common>', `#include <common>\n${varying}`)
          .replace('#include <project_vertex>', `#include <project_vertex>
vec4 roofAirPosition = vec4(transformed,1.0);
#ifdef USE_INSTANCING
roofAirPosition = instanceMatrix*roofAirPosition;
#endif
vWaverleyRoofAirWorld = (modelMatrix*roofAirPosition).xyz;`);
        shader.fragmentShader = shader.fragmentShader
          .replace('#include <common>', `#include <common>\n${varying}\nuniform float uWaverleyRoofAir;\n${ROOF_AIR_FUNCTIONS}`)
          .replace('#include <premultiplied_alpha_fragment>', `${ROOF_AIR_COLOUR}\n#include <premultiplied_alpha_fragment>`);
      };
      material.customProgramCacheKey = () => (defaultKey ?? key.call(material)) + (roofAir.value > .003 ? '+waverley-roof-air' : '');
      undo.push(() => { material.onBeforeCompile = prior; material.customProgramCacheKey = key; material.needsUpdate = true; });
    }
  }
  // Wave 30 (waverley-w30-sun.ts): the roof's sun shadow and the paving's day tone are the day program's; after dark their marked blocks
  // are cut (this wrapper runs last), so the night program's text is wave 29's.
  const w30Seen = new Set<THREE.Material>();
  scene.traverse(o => {
    const m = (o as THREE.Mesh).material as THREE.MeshLambertMaterial | undefined;
    if (!m || Array.isArray(m) || !m.userData?.w30RoofSun || w30Seen.has(m)) return;
    w30Seen.add(m);
    const before = m.onBeforeCompile, key = m.customProgramCacheKey;
    m.onBeforeCompile = (shader, renderer) => { before.call(m, shader, renderer); if (hasNight()) shader.fragmentShader = waverleyW35NightDeck(waverleyW30CutDay(shader.fragmentShader)); }; // wave 35: the deck asphalt after dark too
    m.customProgramCacheKey = () => key.call(m) + (hasNight() ? '-w30-night' : '');
    nightPrograms.push(m); m.needsUpdate = true;
    undo.push(() => { m.onBeforeCompile = before; m.customProgramCacheKey = key; m.needsUpdate = true; });
  });
  nightW43(scene, level, hasNight, nightPrograms, undo); // wave 43: night plausibility (waverley-night-w43.ts)
  nightW44(scene, hasNight, nightPrograms, undo); // wave 44: Waverley Bridge's west parapet graded from its lamps (waverley-bridges-w44.ts)
  nightW45(scene, hasNight, nightPrograms, undo); // wave 45: bridge night pools, the east parapet and lantern (waverley-bridges-w45.ts)
  nightW45Castle(scene, hasNight, nightPrograms, undo); // wave 45: the Castle's floods, darker rock and lit range windows (waverley-castle-night-w45.ts)
  nightW55Castle(scene, hasNight, nightPrograms, undo); // wave 55: lit rooms in the Castle's rebuilt ranges (waverley-castle-w55.ts)
  nightW46Front(scene, hasNight, nightPrograms, undo); // wave 46: frontage night faults: bridge-east glow, North Bridge arcade pools, Balmoral stage (waverley-frontnight-w46.ts)
  nightW49Floodgrade(scene, hasNight, nightPrograms, undo); // wave 49: the hotel's flood base, the tower shaft, the North Bridge arcade uplight and the Steps' head spill graded (waverley-floodgrade-w49.ts)
  nightW50Steps(scene, hasNight, nightPrograms, undo); // wave 50: the Steps' hotel skin lit as ashlar, its joints softened (waverley-balmoral-w50.ts)
  nightW54Platnight(scene, level, hasNight, nightPrograms, undo); // wave 54: deck pools, footbridge balustrade grading, Steps canopy glass and bars (waverley-platnight-w54.ts)
  nightW55Blue(scene, level, hasNight, nightPrograms, undo); // wave 55: moonlit-blue surfaces beside lamps take their light (waverley-nightblue-w55.ts)
  return {
    setLevel(next) {
      const wasNight = hasNight();
      level.value = Math.max(0,Math.min(1,next));
      // Wave 6 (F4): the shade under Waverley Bridge thins after dark, so the platform lamps under the deck still show (WAVERLEY_BRIDGE_SHADE.night)
      if (bridgeShade) bridgeShade.opacity = WAVERLEY_BRIDGE_SHADE.opacity*(1-WAVERLEY_BRIDGE_SHADE.night*level.value);
      // Wave 7 (F4 night): and takes a warm tint from the lamplit platforms under the deck, graded by its per-vertex colour (WAVERLEY_BRIDGE_SHADE.glow)
      WAVERLEY_REAR_COLUMN_NIGHT.level.value = level.value; // wave 7: the rear columns darken after dark
      if (bridgeShade) bridgeShade.color.setRGB(...WAVERLEY_BRIDGE_SHADE.glow.map(v=>v*level.value) as [number,number,number]);
      if (trays) trays.color.setRGB(...WAVERLEY_TRAY_NIGHT.map(v=>1+(v-1)*level.value) as [number,number,number]);
      if (distantRails && railsDay) distantRails.color.copy(railsDay).lerp(railsNight, level.value); // wave 27, wave 28's colour (WAVERLEY_W28_NIGHT.rails)
      // These Waverley-owned materials keep their day programs and sort IDs.
      // Select the alternate program only when this layer is lit.
      if (hasNight() !== wasNight) for (const material of nightPrograms) material.needsUpdate = true;
      // Wave 22 (W22_UNDERSIDE_NIGHT): the underside glazing writes depth after dark, so the stars behind it are not drawn over it.
      if (underside) underside.depthWrite = underside.userData.w22DepthWrite || hasNight();
      const hadRoofAir = roofAir.value > .003;
      roofAir.value = roof?.visible ? level.value * (1-surfaceUniforms.snowCover.value)
        * THREE.MathUtils.smoothstep(surfaceUniforms.fog.value,.65,.90) : 0;
      if ((roofAir.value > .003) !== hadRoofAir) for (const material of airPrograms) material.needsUpdate = true;
    },
    dispose(){undo.reverse().forEach(fn=>fn());},
  };
}
