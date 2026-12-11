// Glasgow Subway driver simulator + station walker. ES module, no bundler.
// Exports startSim(ctx) / simAvailable() per SPEC. See NOTES-A5.md.
import { Track } from './track.js';
import { Service, baselineRunTimes } from './service.js';
import { stockFrom, notchToCmd } from './dynamics.js';
import { buildSchedule, DIFFICULTY } from './rules.js';
import { KMH, clamp, wrapL, fmtDist, fmtTime, mulberry32 } from './util.js';
import { loadTrainTemplate, TrainView, ledTailLamps } from './trainview.js';
import { loadTunnelTemplate, TunnelView } from './tunnelview.js';
import { buildStation, placeStation, stationHalfLength, PY } from './stationview.js';
import { Walker } from './walker.js';
import { Crowd, AnimCrowd } from './people.js';
import { SimAudio, reach, panOf } from './audio.js';
import { Tms } from './tms.js';
import { Hud, HELP_HTML } from './hud.js';
import { buildStreet } from './street.js';
import { loadAdvertAtlas, applyAdverts, trackWallAdverts } from './adverts.js';
import { fitTrainAdverts } from './carcards.js';
import { setLuggage, luggageNames } from './bags.js';
import { layoutFor, loadGLB, disposeTemplate, lookHints, fixHallSigns, frontFaceSigns, stripIslandFurniture, stripBenchBacks, rebuildBenches, lightenFence, measureHallWalls, HALL_FULL, applyHallLightmap, HALL_BAKE, TRAIN_BAKE, TRAIN_SKIP, TRAIN_SPILL, trainLevel } from './hall.js';
import { cutStairHoles } from './stairs.js';
import { Rats } from './rats.js';
import { Fleet, measureCycle, advanceToLap } from './fleet.js';
import { peopleVariants } from './kit.js';

// Explore-mode shuttle timing (shared by both circles; the platform indicator boards and the HUD count down to the same clock)
const ARRIVE_S = 31;    // seconds from a train appearing 220 m out to standing in the platform (measured: 30.7-31.3 s at every station)
const SIM_EXPOSURE = 1.0;
const TUNNEL_AMB = 0.3;   // the flat fill light away from the halls. It was 2.6, which lit the running tunnels, the cab and the saloon all to the same flat grey; a tunnel is dark but for the train's own light
const RIDER_FILL = 0.4;   // the saloon environment's share of a rider's light between stations (_hallProbe)
const SALOON_POWER = 9, SALOON_REACH = 7;   // (9, was 5: the lining outside the windows - graphics review r5)
const HEAD_POWER = 38;   // headlights (60 blew the first rings out to near white), inverse-square (decay 2): bright on the rails and rings a few metres ahead, falling away into the dark. (Was 160 at decay 1.1: an evenly lit tube out to 40 m)
const CLEAR_TAIL = 130;  // a departed train keeps running until its tail is this far (m) past the station centre and only then is recycled. The fog (FogExp2 0.026) decides the figure: at 70 m the tail was ~50 m from someone at the platform end, where 18 % of it still shows, and it was seen to vanish; at 130 m it is over 100 m away (under 0.1 %)
const OUTSIDE_X = 1.0;   // m from the car's centre line: a boarder further out than this when their walk ends is still outside the car (the side wall is at 1.085)
const HOV_REACH = 0.35; // m: a boarder handed over further than this from the place they were given is made where they stand and steps there (eased across, the feet floated - review 62)

export function simAvailable() {
  try { return typeof WebGLRenderingContext !== 'undefined' && typeof document !== 'undefined'; } catch (e) { return false; }
}

export async function startSim(ctx) {
  if (ctx && ctx.mode === 'walk') ctx = Object.assign({}, ctx, { mode: 'explore' });
  const sim = new Sim(ctx);
  await sim.init();
  return sim.handle;
}


class Sim {
  constructor(ctx) {
    this.ctx = ctx; this.THREE = ctx.THREE; this.renderer = ctx.renderer; this.canvas = ctx.canvas;
    this.subway = ctx.subway; this.terrain = ctx.terrain; this.base = ctx.assetBase || './';
    this.stations = this.subway.stations; this.stationIdx = new Map(this.stations.map((s, i) => [s.id, i]));
    this.stock = stockFrom(this.subway.rollingStock);
    this.mode = null; this.paused = false; this.disposed = false; this.look = { yaw: 0, pitch: 0 };
    this.mouse = { sens: 1, invertY: false }; try { const m = JSON.parse(localStorage.getItem('gs.mouse') || 'null'); if (m) this.mouse = { sens: Math.min(3, Math.max(0.3, +m.sens || 1)), invertY: !!m.invertY }; } catch (_) {}
    this.keys = new Set(); this.line = ctx.line === 'inner' ? 'inner' : 'outer'; this.diffId = ctx.difficulty || 'standard';
    this.sel = { mode: ctx.mode || 'drive', station: ctx.startStation || this.stations[0].id, line: this.line, diff: this.diffId };
    this.tracks = {}; this.stationViews = new Map(); this.time = 0; this.alightNext = false;
    this.shuttle = { state: 'none', t: 0, idx: 0 };
    this.fleet = null; this.fleetKey = null; this.fleetSeed = ctx.fleetSeed != null ? ctx.fleetSeed : (Math.random() * 1e9) >>> 0;   // the numbered units (fleet.js)
    this.fadeLock = false; this.timeScale = 1; this.ctxKind = 'train'; this.bobT = 0;
    this._v = {}; this.errors = [];
  }

  url(p) { return new URL(this.base + p, location.href).href; }

  async init() {
    const THREE = this.THREE, r = this.renderer;
    const { GLTFLoader } = await import('three/addons/loaders/GLTFLoader.js');
    this.GLTFLoader = GLTFLoader;
    this.saved = { clear: r.getClearColor(new THREE.Color()), alpha: r.getClearAlpha(), tm: r.toneMapping, exp: r.toneMappingExposure, sh: r.shadowMap.enabled, shT: r.shadowMap.type };
    // own tone mapping (the host may run ACES at its time-of-day exposure): Khronos Neutral keeps base colours up to ~0.8, rolls off the highlights
    r.toneMapping = THREE.NeutralToneMapping; r.toneMappingExposure = SIM_EXPOSURE;
    /* every texture the GLB loader makes (track, lining, train, street) took three's default of no anisotropy: the sleepers and rails seen down the bore
       aliased into moire (blind review r121). Raised before any model loads, capped at what the GPU allows */
    THREE.Texture.DEFAULT_ANISOTROPY = Math.min(8, (r.capabilities && r.capabilities.getMaxAnisotropy) ? r.capabilities.getMaxAnisotropy() : 1);
    // people: the simplified people_lod.glb (~13 MB) now, the full-detail people.glb (~26 MB) streamed in once the station is drawn (_streamFullPeople)
    const [trainTpl, tunTpl, kitTpl, kioskTpl, peopleLodTpl, vaultTpl, sigWallTpl, boardsTpl] = await Promise.all([
      loadTrainTemplate(THREE, GLTFLoader, this.url('models/train.glb')),
      loadTunnelTemplate(THREE, GLTFLoader, this.url('models/tunnel_segment.glb')),
      this._opt('models/station_kit.glb'), this._opt('models/entrance_kiosk.glb'), this._optG('models/people_lod.glb'),  this._opt('models/tunnel_station_vault.glb'), this._opt('models/signal_wall.glb'), this._opt('models/signal_boards.glb'),
    ]);
    // the train's own lamps, baked (tools/assets_train.py): on the template, so both circles' trains share the lit materials
    TRAIN_SPILL.value = new THREE.Vector3();
    try { const tj = await this._json('models/train_lm.json'); if (tj && trainTpl && trainTpl.scene) await applyHallLightmap(THREE, trainTpl.scene, tj, (f) => this.url('models/' + f), { level: trainLevel, skip: TRAIN_SKIP, spill: TRAIN_SPILL, probe: { zMax: 1e9, up: [0.6, 0.8], down: 2.2, side: [1.0, 2.2] } }); } catch (e) { console.warn('[sim] train lightmap', e && e.message); }
    try { if (trainTpl && trainTpl.scene) this._glassReflections(trainTpl.scene); } catch (e) { console.warn('[sim] glass reflections', e && e.message); }
    try { if (trainTpl && trainTpl.scene) this._liveryGloss(trainTpl.scene); } catch (e) { console.warn('[sim] livery gloss', e && e.message); }
    setLuggage(await this._optG('models/luggage.glb'));   // (before any crowd is made: the bags people carry, bags.js)
    this.hallIndex = await this._json('models/stations_index.json');
    const looksJ = await this._json('data/station_looks.json');
    this.looks = new Map(((looksJ && looksJ.stations) || []).map((x) => [x.id, x]));
    this.walkable = await this._json('models/train_walkable.json');
    this.halls = new Map(); this.hallLoading = new Map(); this.hallFailed = new Set(); this.entrances = new Map();
    this.kit = kitTpl; this.vaultTpl = vaultTpl; this.kioskTpl = kioskTpl; try { frontFaceSigns(kioskTpl); } catch (e) {} this.peopleVariants = null;
    this.peopleLod = peopleLodTpl; this.peopleGltf = peopleLodTpl ? null : await this._optG('models/people.glb');   // (no LOD file: the full one, before the first frame, as before)
    { const pm = await this._json('models/people_meta.json'); this.peopleMeta = null; if (pm && pm.people) { this.peopleMeta = {}; for (const q of pm.people) this.peopleMeta[q.id] = q; } for (const t of [this.peopleLod, this.peopleGltf]) if (t) t.meta = this.peopleMeta; } this.sigWallTpl = sigWallTpl; this.boardsTpl = boardsTpl;
    try { const SU = await import('three/addons/utils/SkeletonUtils.js'); this.SU = SU; } catch (e) { console.warn('[sim] SkeletonUtils unavailable', e && e.message); this.SU = null; }
    this.scene = new THREE.Scene(); this.scene.background = new THREE.Color(0x050506);
    this.scene.fog = new THREE.FogExp2(0x0a0a0c, 0.026);
    this.camera = new THREE.PerspectiveCamera(70, 1, 0.05, 600);
    this.ambient = new THREE.AmbientLight(0x8a7a66, TUNNEL_AMB); this.scene.add(this.ambient);
    this.quality = this._detectQuality();
    this.savedPR = r.getPixelRatio();
    try { r.setPixelRatio(this.quality === 'low' ? Math.min(devicePixelRatio || 1, 1) : Math.min(devicePixelRatio || 1, 2)); } catch (e) {}
    this.tunnel = new TunnelView(THREE, tunTpl, this.scene, { quality: this.quality });
    try { frontFaceSigns(trainTpl.scene, /^route_map_panel$/); } catch (e) {}   // exterior roundels: never mirrored from behind
    try { ledTailLamps(THREE, trainTpl.scene); } catch (e) {}   // tail lamps: LED red, not tone-mapped pink
    this.trainTpl = trainTpl; this.views = {};
    this.trainView = new TrainView(THREE, trainTpl.scene, {}); this.views[this.line] = this.trainView; this.trainView.line = this.line;
    this.scene.add(this.trainView.root);
    { const tv = this.trainView, ln = this.line; this._advertAtlas().then((a) => fitTrainAdverts(THREE, tv, a, ln)).catch((e) => console.warn('[sim] train adverts', e)); }
    this.trainView.computeHeadroom(PY); if (this.walkable) this.trainView.setWalkable(this.walkable);
    this.trainLen = this.trainView.length; this.stock.lengthM = this.trainLen; this.doorZ = this.trainView.doorZ.length ? this.trainView.doorZ : [-8.15, -3.65, 3.65, 8.15];
    this.tms = new Tms(THREE); this.tms.attach(this.trainView); this.trainView.buildCab(this.tms.tex, this.tms.tex2); this.trainView.setDest(this.line === 'outer' ? 'OUTER CIRCLE' : 'INNER CIRCLE');
    this.headlight = new THREE.SpotLight(0xf6f2e8, HEAD_POWER, 90, 0.95, 0.8, 2); this.scene.add(this.headlight, this.headlight.target);
    // the shaft: what gets out of the bore mouth into a station ahead. Lights are not shadowed, so the wide beam above is cut off at the portal instead (see _headlight)
    this.headShaft = new THREE.SpotLight(0xf6f2e8, 0, 90, 0.1, 0.35, 2); this.scene.add(this.headShaft, this.headShaft.target);
    this.cabLight = new THREE.PointLight(0xdfe8ff, 1, 5, 1.5); this.scene.add(this.cabLight);
    // the saloon's own two lamps ride with the player's train. They are NOT in the pool below: sharing it, an arriving train took two of the nearest station lamps' places and the
    // station's lighting changed while it stood there
    // one per car, under the roof: the riders' light (baked surfaces ignore it, the bake has their lamps), and the window light thrown on the tunnel wall beside the train
    this.saloonLights = this.trainView.cars.map(() => { const l = new THREE.PointLight(0xfff4e0, 0, SALOON_REACH, 1.6); this.scene.add(l); return l; });
    this.poolLights = []; for (let i = 0; i < (this.quality === 'low' ? 3 : 5); i++) { const l = new THREE.PointLight(0xffe3b0, 0, 28, 1.4); this.scene.add(l); this.poolLights.push(l); }
    { const lowQ = this.quality === 'low', ok = this._peopleOk();
      this.crowd = ok ? new AnimCrowd(THREE, this.SU, this.peopleGltf, lowQ ? 14 : 36, this.quality, this.peopleLod) : new Crowd(THREE, lowQ ? 28 : 110, null); if (ok) this.crowd.unique = true;
      this.trainView.saloon = this._makeSaloon(); this.trainView.saloonDone = false;   // (each circle's train carries its own riders: see _populateSaloon)
      this.scene.add(this.crowd.group); }
    this.rats = new Rats(THREE); this.rats.onEvent = (kind, r) => this._ratEvent(kind, r);
    this.sigMesh = this._makeSignal(); this.scene.add(this.sigMesh.group);
    this.walker = new Walker();
    this.audio = new SimAudio();
    this.hud = new Hud(this.ctx.container, {
      onAction: (a, el) => this.action(a, el), onLever: (n) => { if (this.mode === 'drive') { this.svc.setLever(n); this.audio.start(); } },
      doorSel: () => (this.svc ? this.svc.doorSel : 1), hints: () => this.svc && this.svc.diff.hints, onModal: (open) => { this._modalOpen = open; if (open) this._releaseLock(); },
    });
    this._bindInput();
    this.trainView.root.visible = true;
    this.setupLine(this.line);
    this.handle = {
      dispose: () => this.dispose(), pause: (b) => { this.paused = !!b; }, getState: () => this.getState(),
    };
    this._exposeHooks();
    /* ambient occlusion (GTAO) on the high tier: nine blind review rounds in a row (r33 - r41) put "no contact darkening where wall meets floor, under benches and people" first.
       Skipped on 'low', and with ?ao=0; a failure to load leaves the plain render path */
    if (this.quality === 'high' && !/[?&]ao=0\b/.test(location.search)) this._initAO().catch((e) => { console.warn('[sim] ambient occlusion off', e && e.message); this._ao = null; });   /* not awaited: the sim starts on the plain path and switches when the passes have loaded */
    this._resize(); addEventListener('resize', this._onResize = () => this._resize());
    this.lastNow = performance.now();
    this.renderer.setAnimationLoop((t) => this.frame(t));
    this.peopleFull = this._streamFullPeople();
    if (this.ctx.mode || this.ctx.startStation) this.go({ mode: this.ctx.mode || 'drive', station: this.sel.station, line: this.line, diff: this.diffId });
    else this.openMenu('start');
  }

  _detectQuality() {
    const q = this.ctx.quality; if (q === 'low' || q === 'high') return q;
    try {
      const coarse = matchMedia('(pointer:coarse)').matches, small = Math.min(innerWidth, innerHeight) < 600;
      const weak = (navigator.hardwareConcurrency || 8) <= 4 || (navigator.deviceMemory || 8) <= 4;
      return coarse || small || weak ? 'low' : 'high';
    } catch (e) { return 'high'; }
  }

  async _json(path) { try { const r = await fetch(this.url(path)); return r.ok ? await r.json() : null; } catch (e) { return null; } }

  _peopleOk() { const g = this.peopleGltf || this.peopleLod; return !!(this.SU && g && g.animations && g.animations.length); }
  /** people.glb, fetched after the first frame of a station (and any hall still loading), so it does not hold up the drawing or share the line with it; then handed
   *  to every crowd (the platform's and each train's riders), whose nearest people swap up to it a couple a frame. Resolves true once attached (the tools wait on it). */
  async _streamFullPeople() {
    if (this.peopleGltf || !this.peopleLod || !this.SU) return !!this.peopleGltf;
    await new Promise((res) => { this._onStationFrame = res; setTimeout(res, 12000); });
    this._onStationFrame = null;
    await Promise.race([Promise.allSettled([...this.hallLoading.values()]), new Promise((r) => setTimeout(r, 8000))]);
    const g = this.disposed ? null : await this._optG('models/people.glb'); if (!g || this.disposed) return false;
    g.meta = this.peopleMeta; this.peopleGltf = g;
    const crowds = [this.crowd, ...Object.values(this.views || {}).map((tv) => tv && tv.saloon)].filter((c) => c && c.attachFull);
    for (const c of crowds) { try { c.attachFull(g); } catch (e) { console.warn('[sim] people.glb attach', e); } }
    return true;
  }

  async _optG(path) {
    try { return await new Promise((res, rej) => new this.GLTFLoader().load(this.url(path), res, undefined, rej)); } catch (e) { console.warn('[sim] optional model missing', path); return null; }
  }
  /** Seated / standing passengers riding in one train's saloons (parented to the car groups so they move with the train). Both circles' trains carry their own riders:
   *  the player's train and the other circle's train (the one on the far side of an island platform) alike. */
  _populateSaloon(tv = this.trainView, maxCars = 99) {   // (a few cars per call: seating a whole train is a ~0.2-0.4 s stall the first time)
    const sc = tv.saloon, W = this.walkable; if (!sc || !sc.hasAnim) { tv.saloonDone = true; return; }
    if (!tv.saloonJob) { const inner = tv.line === 'inner', k = (tv.trip || 0) * 977; sc.rng = mulberry32((inner ? 1234 : 99) + k); tv.saloonJob = { rng: mulberry32((inner ? 11 : 5) + k), car: 0 }; tv.saloonObstacles = []; tv.seatMap = []; if (tv.load == null) tv.load = this._loadOf(tv); }   // a different cast on each circle
    const job = tv.saloonJob, rng = job.rng, PYf = PY, seatX = 0.74, obstacles = tv.saloonObstacles;
    const ceilAt = (x) => PYf + Math.min(tv.headroomAt(Math.abs(x)), tv.headroomMeasured ? tv.headroomMeasured(Math.abs(x)) : 9);
    for (let n = 0; n < maxCars && job.car < tv.cars.length; n++) {
      const ci = job.car++, car = tv.cars[ci], info = tv.carInfo[ci], wc = W && W.cars && W.cars[ci], doors = tv.doorZ.map((z) => z - info.zc).filter((z) => Math.abs(z) < info.len / 2 + 1);
      const ranges = (wc && wc.benchZRanges ? wc.benchZRanges : [[info.zc - info.len / 2 + 1.6, info.zc + info.len / 2 - 1.6]]).map(([a, b]) => [a - info.zc, b - info.zc]);
      const seatY = tv.seatTopY ? tv.seatTopY(ci, seatX) : PYf + 0.43, slots = [], load = tv.load, low = this.quality === 'low';
      for (const [a, b] of ranges) for (let z = a + 0.35; z <= b - 0.3; z += 0.55) for (const sx of [-1, 1]) {
        if (doors.some((d) => Math.abs(z - d) < 0.9)) continue;
        const st = { x: sx * seatX, y: PYf, z, yaw: sx * Math.PI / 2, seatY, mode: 'sit', ceilAt, ci, p: null }; st.seatRef = st; slots.push(st); tv.seatMap.push(st);   // every seat of the car: who is on it is kept, so that boarders can find a free one
      }
      // every car gets an even share of the crowd (the head cars must not use the budget up before the tail car is reached), seated at random along the car
      const nStand = low ? 1 : load > 0.9 ? 3 + Math.round((load - 0.9) * 14) : load > 0.4 ? 2 : 1, gapS = load > 0.9 ? 0.62 : 0.9, standing = [], share = Math.round(sc.max * (ci + 1) / tv.cars.length) - Math.round(sc.max * ci / tv.cars.length);
      for (let i = slots.length - 1; i > 0; i--) { const j = Math.floor(rng() * (i + 1)), t = slots[i]; slots[i] = slots[j]; slots[j] = t; }
      const seated = slots.slice(0, Math.max(1, Math.min(share - nStand, Math.round(Math.min(1, load) * slots.length))));
      // the seated first: then the standing keep clear of the bags at their feet (review 12: standing riders' shins stood in seated riders' floor bags for 30-120 s)
      let got = sc.seat(car, seated); for (const q of got) if (q.seatRef) q.seatRef.p = q;
      // two bags at the feet of next-door seats stood inside each other (review 12): of two neighbours on one side, the second comes with no bag
      for (const q of got) if (q.bag && /^(trolley|holdall|case)$/.test(q.bag.kind)) sc._bagSet(q, null);   // (a wheeled case stood in front of a seated rider reached the middle of the car - review 17: people with one stand by the doors)
      for (const q of got) if (q.bag && got.some((o) => o !== q && o.bag && o.bagRig && Math.abs(o.z - q.z) < (Math.sign(o.x) === Math.sign(q.x) ? 0.7 : 0.6) && got.indexOf(o) < got.indexOf(q))) sc._bagSet(q, null);   // (or straight across the aisle: a wheeled case at the knees reaches the middle of the car)
      const nPole = low ? (rng() < 0.5 ? 1 : 0) : Math.round(nStand * (0.35 + rng() * 0.4));   // (the rest stand without holding on. At low quality too, in half the cars: none there, and with the cases kept off the poles, review 64 found nobody holding one in four stations)
      for (let k = 0; k < nStand * 8 && standing.length < nStand - nPole; k++) {
        const busy = load > 0.9, z = (ranges[0][0] + rng() * (ranges[ranges.length - 1][1] - ranges[0][0])), sx = rng() < 0.5 ? -1 : 1, x = sx * (busy ? 0.14 + rng() * 0.08 : 0.14 + rng() * 0.16);   // (never nearer the middle than 0.14 m: 0.04 left a walker no way past on either side - e2e)
        if (doors.some((d) => Math.abs(z - d) < 1.1) || standing.some((q) => Math.abs(q.z - z) < (Math.sign(q.x) === sx ? gapS : 1.0)) || seated.some((q) => Math.sign(q.x) === sx && Math.abs(q.z - z) < (busy ? 0.5 : 0.75))   /* (busy too: review 29 found standers between seated knees, a hand on a leg, for 85 s) */ || sc._bagNear(car, x, z)) continue;
        standing.push({ x, y: PYf, z, yaw: rng() * 6.28, mode: 'stand', ceilAt });
      }
      got = got.concat(sc.seat(car, standing));
      // the others hold a pole: at a real pole, facing so that the hand closes on it (review 14: they held air anywhere in the car)
      const poles = this._carPoles(ci, info), okP = this._standOk(sc, car, ci, info, poles), held = poles.filter((pl) => !pl.gang);
      for (let i = held.length - 1; i > 0; i--) { const j = Math.floor(rng() * (i + 1)), t = held[i]; held[i] = held[j]; held[j] = t; }
      for (let k = 0, n = 0; k < held.length && n < nPole; k++) { const g = sc.seat(car, [this._poleSlot(sc, held[k], PYf, ceilAt, okP, rng)]); if (g.length) { n++; got = got.concat(g); } }
      // a car left empty (nobody fitted the seat or spot drawn for it: the ceiling and walls rule some people out of some seats) tries its other seats in turn
      // (and a car reached once the crowd is at its cap - the head cars took boarders - still gets that one rider)
      if (!got.length) { const m0 = sc.max; sc.max = Math.max(sc.max, sc.people.length + 1); for (let k = 0; !got.length && k < slots.length; k++) { got = sc.seat(car, [slots[k]]); for (const q of got) if (q.seatRef) q.seatRef.p = q; } sc.max = m0; }
    }
    this._saloonObs(tv);
    if (job.car >= tv.cars.length) { tv.saloonDone = true; tv.saloonJob = null; }
  }
  /** the upright orange poles of car ci, in its frame (tools/assets_train.py): either side of each doorway (x = +-0.58, 0.75 m from the door's middle) and either side
   *  of each gangway (x = +-0.70, 0.12 m in from the car's end; a cab end has none; marked gang: nobody holds those) */
  _carPoles(ci, info) {
    const wc = this.walkable && this.walkable.cars && this.walkable.cars[ci]; if (!wc) return [];
    const P = [], dz = wc.centreZ - info.zc, half = wc.length / 2;
    // (a door pole is upright to 1.255 m over the floor, then leans in to x = +-0.45 at 1.675 m, where it meets the rail: slant(h) is its x offset at height h)
    const slant = (sx) => (h) => -sx * 0.13 * Math.min(1, Math.max(0, (h - 1.255) / 0.42));
    for (const d of wc.doorZ) for (const e of [-1, 1]) for (const sx of [-1, 1]) P.push({ x: sx * 0.58, z: d - info.zc + e * ((wc.doorWidth || 1.3) / 2 + 0.1), slant: slant(sx) });
    // (and either side of each gangway, x = +-0.70 - but a rider holding one stands in the gangway's mouth, where everyone walking through the train must pass: those are
    // only obstacles here, so that nobody stands on them)
    for (const e of [-1, 1]) { if (wc.hasCab && Math.sign(wc.centreZ) === e) continue; for (const sx of [-1, 1]) P.push({ x: sx * 0.70, z: dz + e * (half - 0.12), gang: true }); }
    return P;
  }
  /** may a rider stand at (x, z) in this car (its frame)? Not in a doorway's walking lane, not over the bench fronts outside the door bays, not in a gangway, not on a pole,
   *  clear of the other standing riders, of seated riders' knees and of their floor bags. (also: any extra (x, z) test) */
  _standOk(sc, car, ci, info, poles, extra) {
    const doors = this.trainView.doorZ.map((z) => z - info.zc).filter((z) => Math.abs(z) < info.len / 2 + 1), wc = this.walkable && this.walkable.cars && this.walkable.cars[ci], end = wc ? wc.length / 2 : info.len / 2, mid = wc ? wc.centreZ - info.zc : 0;
    return (x, z) => {
      if (Math.abs(z - mid) > end - 0.5 || doors.some((d) => Math.abs(z - d) < 0.4)) return false;
      const bay = doors.some((d) => Math.abs(z - d) < 0.65); if (Math.abs(x) > (bay ? 0.55 : 0.3) || Math.abs(x) < 0.2) return false;   // (off the middle line, in a door bay too: someone walking through the car goes round them, with 0.65 m to pass in - the e2e walk stuck 1.2 and 3.3 m in)
      if (poles.some((q) => Math.hypot(q.x - x, q.z - z) < 0.22)) return false;
      for (const o of sc.people) { if (o.parent !== car || !o.obj) continue; if (o.state === 'sit') { if (Math.abs(o.z - z) < 0.55 && x * Math.sign(o.x) > 0.12) return false; } else if (Math.hypot(o.x - x, o.z - z) < 0.55 || (Math.abs(o.z - z) < 1.0 && Math.sign(o.x) !== Math.sign(x))) return false; }   // (review 16: 0.6 - 0.8 m apart, two still closed the aisle)   // (and not across the aisle from another: two people abreast left the walker no way between - e2e)
      // (and clear of the knees of a seat a boarder is walking to: review 30 found boarders against seated knees for 80 - 185 s)
      if ((this.trainView.seatMap || []).some((st) => st.ci === ci && st.p && !(st.p.parent === car && st.p.state === 'sit') && Math.abs(st.z - z) < 0.55 && x * Math.sign(st.x) > 0.12)) return false;
      return !sc._bagNear(car, x, z) && (!extra || extra(x, z));
    };
  }
  /** a standing slot at a pole (for AnimCrowd.seat): the character drawn is the one who can hold it, and is put where their hand closes on it */
  _poleSlot(sc, pole, y, ceilAt, ok, rng) {
    const fits = new Map(), spot = (c) => { if (!fits.has(c.id)) fits.set(c.id, sc.poleSpot(c, pole, { y, ceilAt }, ok, rng)); return fits.get(c.id); };
    return { x: Math.sign(pole.x) * 0.15, y, z: pole.z, yaw: 0, mode: 'pole', ceilAt, fit: (c) => !!spot(c),
      onPick: (p, c) => { const f = spot(c); if (f) { p.x = f.x; p.z = f.z; p.yaw = p.yawT = f.yaw; p.poleClip = f.clip; p.poleAt = pole; p.poleHand = f.hand; } else p.mode = p.state = 'stand'; } };
  }
  /** the standing riders of a train are things the walker goes round (soft: it slides round a rider rather than sticking); rebuilt whenever someone gets up, sits down, gets on or off */
  _saloonObs(tv) {
    const sc = tv.saloon, out = []; if (!sc) return;
    for (const q of sc.people) { if (!q.obj || q.state === 'sit') continue; const ci = tv.cars.indexOf(q.parent); if (ci < 0) continue; const zc = tv.carInfo[ci].zc; out.push({ x0: q.x - 0.17, x1: q.x + 0.17, z0: q.z + zc - 0.17, z1: q.z + zc + 0.17, y: PY, tall: true, soft: true }); }
    tv.saloonObstacles = out; if (this.ctxKind === 'train' && tv === this.trainView) this.walker.obstacles = out;
  }
  /** how full a train is, 0.12 (a few people) to 1.12 (every seat taken and people standing): each unit has its own, and it changes from one trip to the next */
  _loadOf(tv) { const rec = this.tracks && this.tracks[tv.line], u = mulberry32(((rec && rec.unit) || 7) * 7919 + (tv.trip || 0) * 104729 + 13)(); return 0.12 + u; }
  /** a train coming round again arrives with other people aboard */
  _refillSaloon(tv) { const sc = tv && tv.saloon; if (!sc) return; sc.clear(); tv.trip = (tv.trip || 0) + 1; tv.load = null; tv.saloonDone = false; tv.saloonJob = null; tv.seatMap = []; tv.saloonSlow = true; this._saloonObs(tv); }
  _carToCrowd(car, x, z, yaw = 0) {
    const T = this.THREE, v = this._xv || (this._xv = new T.Vector3()), m = this._xm || (this._xm = new T.Matrix4()), g = this.crowd.group; car.updateWorldMatrix(true, false); g.updateWorldMatrix(true, false); m.copy(g.matrixWorld).invert();
    v.set(x, 0, z).applyMatrix4(car.matrixWorld).applyMatrix4(m); const X = v.x, Z = v.z; v.set(-Math.sin(yaw), 0, -Math.cos(yaw)).transformDirection(car.matrixWorld).transformDirection(m);
    return { x: X, z: Z, yaw: Math.atan2(-v.x, -v.z) };
  }
  _crowdToCar(car, x, z, yaw = 0) {
    const T = this.THREE, v = this._xv || (this._xv = new T.Vector3()), m = this._xm || (this._xm = new T.Matrix4()), g = this.crowd.group; car.updateWorldMatrix(true, false); g.updateWorldMatrix(true, false); m.copy(car.matrixWorld).invert();
    v.set(x, 0, z).applyMatrix4(g.matrixWorld).applyMatrix4(m); const X = v.x, Z = v.z; v.set(-Math.sin(yaw), 0, -Math.cos(yaw)).transformDirection(g.matrixWorld).transformDirection(m);
    return { x: X, z: Z, yaw: Math.atan2(-v.x, -v.z) };
  }
  /** Passengers getting off and on the player's train at the platform it serves. Riders who get off here stand up from their seats as the train runs in (those already standing
   *  just wait), and when the doors open they walk out through the nearest doorway to the stairs, one after another. People waiting on the platform and coming down the stairs walk
   *  in through a door, along the aisle to a free seat, and sit down (or stand, when every seat is taken). A person keeps their looks through it: the rider in the train and the
   *  walker on the platform are one character, handed between the train's crowd and the platform's (people.js take / walkOn / rise / settle). */
  _exchange(dt) {
    const tv = this.trainView, sc = tv && tv.saloon, svc = this.svc, v = this.crowdFor, X = this._xch || (this._xch = { state: 'idle', leavers: [] });
    const live = !!(sc && sc.hasAnim && tv.saloonDone && v && this.crowd.walkOn && tv.root.visible && (this.mode === 'explore' || this.mode === 'ride') && Math.abs(this._trainCentreZl() - this._stopCentreZl()) < 45);
    if (!live) { if (X.state === 'open' && this.crowd.setBays) this.crowd.setBays([]); if (X.state !== 'idle') { for (const L of X.leavers) L.p.leaving = false; X.leavers = []; X.state = 'idle'; } return; }
    const inf = v.info, low = this.quality === 'low', atStop = svc.phase === 'station', off = Math.abs(this._trainCentreZl() - this._stopCentreZl());
    const doorsOf = (ci) => { const i = tv.carInfo[ci]; return this.doorZ.map((z) => z - i.zc).filter((z) => Math.abs(z) < i.len / 2 + 0.2); };
    if (X.state === 'idle' && svc.phase === 'run' && svc.distToStop < 30 && svc.distToStop > 0.5 && off < 32) {   // running in: who gets off here?
      X.state = 'rising'; X.t = 0; X.leavers = []; const rnd = sc.rng, riders = sc.people.filter((p) => p.obj && !p.tween && !p.leaving), perDoor = new Map();
      const want = Math.min(low ? 3 : 12, Math.round(riders.length * (0.15 + 0.25 * rnd())));
      const rows = riders.map((p) => { const ci = tv.cars.indexOf(p.parent), ds = ci < 0 ? [] : doorsOf(ci); let dz = null, bd = 1e9; for (const d of ds) if (Math.abs(d - p.z) < bd) { bd = Math.abs(d - p.z); dz = d; } return { p, ci, dz, k: bd + rnd() * 2.5 - (p.state === 'sit' ? 0 : 1.5) - (p.char && p.char.kid && p.state !== 'sit' ? 100 : 0) }; })   /* (a child standing gets off at the next stop: left aboard when the grown-up beside them got off, girl_small stood alone for 95 s - review 37) */.filter((r) => r.dz != null).sort((a, b) => a.k - b.k);
      for (const r of rows) {
        const kidUp = r.p.char && r.p.char.kid && r.p.state !== 'sit';   // (sorted first; not held back by the count, nor by the garment mix below)
        if (X.leavers.length >= want && !kidUp) break; const key = r.ci + ':' + r.dz, n = perDoor.get(key) || 0; if (n >= 3) continue;
        if (riders.filter((q) => q.parent === r.p.parent && !q.leaving).length <= 1) continue;   // (the last rider of a car stays aboard: a car is never left empty at a stop)
        if (!kidUp && sc.mixLeaves(r.p)) continue;
        { const dp = this._carToCrowd(tv.cars[r.ci], 0, r.dz); if (!kidUp && this.crowd && this.crowd.mixNear && this.crowd.mixNear(r.p.char, dp.x, dp.z)) continue; }   // (nor one who would make one garment over half of the platform where they get off)   // (nor does a rider whose going would leave one garment over half of the car)
        let spot = null; if (r.p.state === 'sit') { spot = { x: Math.sign(r.p.x) * 0.2, y: PY, z: r.p.z, yaw: r.dz > r.p.z ? Math.PI : 0, ceilAt: r.p.ceilAt, mode: 'stand' }; if (!sc._fitsStandAt(r.p.char, spot)) continue; if (sc.people.some((o) => o !== r.p && o.parent === r.p.parent && o.state !== 'sit' && Math.hypot(o.x - spot.x, o.z - spot.z) < 0.6) || X.leavers.some((L) => L.ci === r.ci && L.spot && Math.hypot(L.spot.x - spot.x, L.spot.z - spot.z) < 0.6)) continue; }   /* (nor two neighbours rising side by side: review 32 found risers waiting at a door 0.40 m apart, a hand on a thigh) */   /* (nor rise into someone standing there: review 31, pelvises 0.09 m apart) */
        else if (r.p.state === 'pole' && r.p.bagRig && r.p.bagRig.kind === 'trolley') spot = { x: r.p.x, y: PY, z: r.p.z, yaw: r.dz > r.p.z ? Math.PI : 0, ceilAt: r.p.ceilAt, mode: 'stand' };   // (one at a pole with a case lets go of the pole and takes the case by its handle, turned to the door: left at the pole to the end, the case stood where it was and slid 0.34 - 0.95 m across the floor to the hand of the walker who took them over - review 62)
        perDoor.set(key, n + 1); r.p.leaving = true; X.leavers.push({ p: r.p, ci: r.ci, dz: r.dz, spot, riseT: rnd() * 2.2, t: 0.3 + n * 1.1 + rnd() * 0.5 });
      }
    }
    if (X.state === 'rising') { X.t += dt; let ch = false; for (const L of X.leavers) if (L.spot && X.t >= L.riseT) { if (L.p.seatRef) { L.p.seatRef.p = null; L.p.seatRef = null; } sc.rise(L.p, L.spot, 0.9); L.spot = null; ch = true; } if (ch) this._saloonObs(tv); }
    if ((X.state === 'rising' || X.state === 'idle') && atStop && svc.doorsOpen) {   // the doors are open
      tv.place(this.track, svc.train.s);   // (the cars' matrices are next set when the frame is drawn: the routes below are worked out from them now)
      X.state = 'open'; X.t = 0; const zc = this._trainCentreZl(), S = inf.S, cx = this._carToCrowd(tv.cars[0], 0, 0).x, bays = [];
      for (const dz of this.doorZ) bays.push({ name: 'bay', x0: Math.min(cx - 0.5, cx + 0.5, inf.xe + S * 0.6), x1: Math.max(cx - 0.5, cx + 0.5, inf.xe + S * 0.6), z0: zc + dz - 0.62, z1: zc + dz + 0.62 });
      tv.cars.forEach((car, ci) => { const a = this._carToCrowd(car, 0, -(tv.carInfo[ci].len / 2 - 0.3)).z, b = this._carToCrowd(car, 0, tv.carInfo[ci].len / 2 - 0.3).z; bays.push({ name: 'bay', x0: cx - 0.62, x1: cx + 0.62, z0: Math.min(a, b), z1: Math.max(a, b) }); });   // the aisle of each car
      this.crowd.setBays(bays); X.cx = cx; X.stands = []; X.pend = {};
      // boarders: the queue at the doors first, then people coming down the stairs
      const exits = this._exitPoints(v), door = this.doorZ.slice(), before = new Set(this.crowd.people), queued = this.crowd.people.filter((q) => q.mode === 'queue');
      const nearestDoor = (z) => { let bi = 0, bd = 1e9; door.forEach((dz, k) => { const d = Math.abs(zc + dz - z); if (d < bd) { bd = d; bi = k; } }); return bi; };
      const boarded = this.crowd.board((q) => ({ x: inf.xe + S * 0.7, z: zc + door[nearestDoor(q.z)] }));
      for (const q of queued.slice().sort((a, b) => (a.char && a.char.kid ? 1 : 0) - (b.char && b.char.kid ? 1 : 0))) this._routeBoarder(q, nearestDoor(q.z), X);   // (the grown-ups first: a child who cannot sit stands only beside one, and placed first found nobody yet - review 36, boy_kilt turned away five times)
      const nBo = Math.max(0, Math.min(low ? 3 : 7, Math.round(v.crowdN * 0.3)) - boarded);
      // (only from a stair foot near enough to make the doors before they shut: from further, review 19 counted 24 of 34 boarders left on the platform when the doors closed)
      const reach = (ex) => door.some((dz) => Math.hypot(ex.x - (inf.xe + S * 0.7), ex.z - (zc + dz)) < 12), near = exits.filter(reach);
      for (let i = 0; i < (near.length ? nBo : 0); i++) { const ex = near[i % near.length], ds = door.map((d, k) => k).sort((a, b) => Math.abs(zc + door[a] - ex.z) - Math.abs(zc + door[b] - ex.z)), k = ds[i % 2];
        this.crowd.stream(ex, { x: inf.xe + S * 0.7, z: zc + door[k] }, 1, inf.PY, inf.PY, 0.4, 0.6 + i * 0.6 + Math.random() * 0.4);
        for (const q of this.crowd.people) if (!before.has(q)) { before.add(q); this._routeBoarder(q, k, X); } }
    }
    if (X.state === 'open') {
      X.t += dt;
      if (!svc.doorsOpen) { for (const q of this.crowd.people.slice()) if (q.routed && q.onArrive) q.rail ? this.crowd.finish(q) : (q.onArrive(q, false), this.crowd.release(q), this.crowd.standBack(q));   /* (one still on the platform when the doors shut steps back from the edge to wait: review 33, 185 s at 0.54 m from it) */ this.crowd.setBays([]); for (const L of X.leavers) L.p.leaving = false; X.leavers = []; X.state = 'closed'; this._saloonObs(tv); return; }   // (anyone still in a doorway is put aboard by their onArrive: see _routeBoarder)
      const exits = this._exitPoints(v);
      for (let i = X.leavers.length - 1; i >= 0; i--) {
        const L = X.leavers[i], p = L.p; if (L.spot) { if (p.seatRef) { p.seatRef.p = null; p.seatRef = null; } sc.rise(p, L.spot, 0.9); L.spot = null; continue; }
        if (X.t < L.t || p.tween) continue; X.leavers.splice(i, 1);
        tv.place(this.track, svc.train.s);
        const car = tv.cars[L.ci], c = this._carToCrowd(car, p.x, p.z, p.yaw), d = this._carToCrowd(car, 0, L.dz), ex = exits.reduce((b, q) => (Math.abs(q.z - d.z) < Math.abs(b.z - d.z) ? q : b), exits[0]), end = this.crowd._toFloor(ex.x, ex.z, 0.3);
        const look = sc.take(p); if (!look) continue;
        const st = this._stairRoute(v, ex), out = this.crowd.walkOn(look, c, c.yaw, [{ x: X.cx, z: d.z, rail: true }, { x: inf.xe + inf.S * 0.9, z: d.z, rail: true }, st ? st.out : end].concat(st ? st.up : []), inf.PY, null); this._saloonObs(tv);
        if (out && look.bagOld) this.crowd.bagCarry(out, look.bagOld);   // (the case gets off as it was, too: made afresh it went from standing to towed in one frame - review 61)
        if (out && st) out.yAt = st.yAt;   // off the train, across the platform and up the stairs
      }
    }
    if (X.state === 'closed' && !atStop) X.state = 'idle';
  }
  /** send a boarding passenger (platform crowd) in through door k to a free seat they fit, or to a place to stand, and hand them to the train's crowd when they get there */
  _routeBoarder(q, k, X, tried = 0) {
    const tv = this.trainView, sc = tv.saloon, inf = this.crowdFor.info, zD = this.doorZ[k]; let ci = tv.carInfo.findIndex((i) => Math.abs(zD - i.zc) < i.len / 2 + 0.2);
    // one who is not to board after all stays on the platform as one of the people waiting there: already walking for the door, left so, they reached the end
    // of that walk and were removed in front of everyone (review 21: 27 of 30 turned-away boarders vanished on the platform)
    const AW = this._xaway || (this._xaway = {}), away = (why = 'other') => { AW[why] = (AW[why] || 0) + 1; if (this.crowd.people.includes(q)) this.crowd.standBack(q); };   // (AW: why boarders were turned away, for the tests)
    if (ci < 0 || !q.char) return away('no car');
    if (sc.people.some((r) => r.char === q.char)) return away('twin aboard');
    const pend = (X.pend || (X.pend = {}))[ci] || (X.pend[ci] = []);   // (the others already walking to this car count too: several boarders checked at once each passed - review 17, 3 of 7 trousers became 5 of 9)
    const live = (L) => L.filter((c) => this.crowd.people.some((o) => o.char === c && o.routed));   // (only those still on their way count as coming: one sent to a car who never got on held its mix open - 6 of 11 in shorts or leggings for 72 s, review 56)
    if (sc.mixOver(tv.cars[ci], q.char, live(pend))) {   // (that car would be over half one garment: the next door along whose car would not, if there is one - review 34 counted 13 of 23 boarders turned away by this alone)
      if (tried < 3) { const zq = q.z, zc0 = this._trainCentreZl(), order = this.doorZ.map((d, j) => j).filter((j) => j !== k).sort((a, b) => Math.abs(zc0 + this.doorZ[a] - zq) - Math.abs(zc0 + this.doorZ[b] - zq));
        for (const j of order.slice(0, 3)) { const cj = tv.carInfo.findIndex((i) => Math.abs(this.doorZ[j] - i.zc) < i.len / 2 + 0.2); if (cj < 0 || cj === ci) continue; const pj = (X.pend || {})[cj] || [];
          if (Math.abs(zc0 + this.doorZ[j] - zq) < 9 && !sc.mixOver(tv.cars[cj], q.char, live(pj))) return this._routeBoarder(q, j, X, tried + 1); } }
      return away('garment mix');
    }
    pend.push(q.char);   // (nor would they make one garment over half of that car: they wait for the next train - review 15)   // (the same person is already aboard this train: they wait for the next one - review 5 saw woman_scarf twice in one train)
    const car = tv.cars[ci], info = tv.carInfo[ci], dz = zD - info.zc, ceilAt = (tv.seatMap.find((s) => s.ci === ci) || {}).ceilAt;
    const bagBy = (s) => (q.bag ? tv.seatMap.some((o) => o !== s && o.ci === ci && o.p && o.p.bag && Math.abs(o.z - s.z) < (Math.sign(o.x) === Math.sign(s.x) ? 0.7 : 0.6)) : false);   // (a boarder with a bag takes a seat with no bag beside it, if there is one: review 12)
    // and not a seat whose floor (where the bag will stand, in front of the toes) has someone standing on it already, or on their way to it (review 14: a standing rider's foot in a boarder's tote for 16 s)
    const footOn = (s) => { const bx = Math.sign(s.x) * 0.24; return sc.people.some((o) => o.parent === car && o.obj && o.state !== 'sit' && Math.hypot(o.x - bx, o.z - s.z) < 0.6) || X.stands.some((o) => o.ci === ci && Math.hypot(o.x - bx, o.z - s.z) < 0.6); };
    let seat = null; if (!(q.bag && /^(trolley|holdall|case)$/.test(q.bag.kind))) for (const s of tv.seatMap.filter((s) => s.ci === ci && !s.p && !footOn(s))   /* (everyone, bag or none: review 31 saw a boarder sit down in front of a stander already holding the pole) */.sort((a, b) => (bagBy(a) - bagBy(b)) || (Math.abs(a.z - dz) - Math.abs(b.z - dz))).slice(0, 16)) if (sc._canSit(q.char, s)) { seat = s; break; }   /* (16, not 8: with the eight nearest the door taken, boarders were turned away from a car half empty - review 34) */
    // a boarder who stands keeps off the floor in front of a seat another boarder with a bag is walking to (their bag is not on the floor yet, so _bagNear cannot see it)
    const bagComing = (x, z) => tv.seatMap.some((s) => s.ci === ci && s.p && s.p !== q && s.p.bag && !(s.p.parent === car && s.p.state === 'sit') && Math.hypot(Math.sign(s.x) * 0.24 - x, s.z - z) < 0.55);
    let spot = null;
    if (seat) { seat.p = q; const f = sc.seatFeet(q.char, seat); spot = f ? { x: Math.sign(seat.x) * Math.max(0.14, Math.abs(f.x)), z: f.z, feet: true } : { x: Math.sign(seat.x) * 0.2, z: seat.z }; }   // (to where their feet will be when seated: they turn and sit down there without sliding - review 45)
    else if (q.char.kid) { /* a child with no seat waits for the next train rather than stand alone in the car (review 33) */ }
    else if (q.char.pools.pole && !(q.bag && q.bag.kind === 'trolley') && sc.rng() < 0.6) {   // (not with a wheeled case: towed from the hand on the pole it swung round the rider - review 63)   // most hold on: a free pole near their door (review 14: a standing boarder put a hand up to a pole that was not there)
      const poles = this._carPoles(ci, info), took = (pl) => sc.people.some((o) => o.parent === car && o.poleAt && Math.hypot(o.poleAt.x - pl.x, o.poleAt.z - pl.z) < 0.05) || X.stands.some((o) => o.ci === ci && o.pole && Math.hypot(o.pole.x - pl.x, o.pole.z - pl.z) < 0.05);
      const ok = this._standOk(sc, car, ci, info, poles, (x, z) => !X.stands.some((o) => o.ci === ci && (Math.hypot(o.x - x, o.z - z) < 0.55 || (Math.abs(o.z - z) < 1.0 && Math.sign(o.x) !== Math.sign(x)))) && !bagComing(x, z));
      for (const pl of poles.filter((pl) => !pl.gang && !took(pl)).sort((a, b) => Math.abs(a.z - dz) - Math.abs(b.z - dz)).slice(0, 4)) { const f = sc.poleSpot(q.char, pl, { y: PY, ceilAt }, ok); if (f) { spot = f; X.stands.push({ ci, x: f.x, z: f.z, pole: pl, adult: true }); break; } }
    }
    const withAdult = (c) => !q.char.kid || sc.people.some((o) => o.parent === car && o.obj && o.char && !o.char.kid && o.state !== 'sit' && Math.hypot(o.x - c.x, o.z - c.z) < 1.0) || X.stands.some((o) => o.ci === ci && o.adult && Math.hypot(o.x - c.x, o.z - c.z) < 1.0);   /* (a grown-up STANDING by them - a seated stranger beside the aisle left girl_small standing unheld for 90 s, review 35) */   // (a child stands only beside a grown-up: never at a pole on their own - review 33 - but those who cannot sit, the kilted and girl_small, were otherwise never let aboard - review 34)
    if (!seat && !spot) for (let n = 0; n < 14 && !spot; n++) { const c = { x: (n % 2 ? -1 : 1) * 0.2, y: PY, z: dz + (n % 4 < 2 ? 1 : -1) * (1.0 + 0.45 * Math.floor(n / 4)), yaw: n % 2 ? -Math.PI / 2 : Math.PI / 2, ceilAt, mode: 'stand' };
      if (Math.abs(c.z) > info.len / 2 - 0.6 || X.stands.some((o) => o.ci === ci && (Math.hypot(o.x - c.x, o.z - c.z) < 0.6 || (Math.abs(o.z - c.z) < 1.0 && Math.sign(o.x) !== Math.sign(c.x)))) || sc.people.some((o) => o.parent === car && o.state !== 'sit' && (Math.hypot(o.x - c.x, o.z - c.z) < 0.6 || (Math.abs(o.z - c.z) < 1.0 && Math.sign(o.x) !== Math.sign(c.x)))) || sc._bagNear(car, c.x, c.z) || bagComing(c.x, c.z) || tv.seatMap.some((st) => st.ci === ci && st.p && Math.abs(st.z - c.z) < 0.55 && c.x * Math.sign(st.x) > 0.12) || !sc._fitsStandAt(q.char, c) || !withAdult(c)) continue; spot = c; X.stands.push({ ci, x: c.x, z: c.z, adult: !q.char.kid }); }
    if (!seat && !spot) { const i = pend.indexOf(q.char); if (i >= 0) pend.splice(i, 1); return away(q.char.kid ? 'child, no seat' : 'no seat or spot'); }   // (no seat and nowhere to stand: they wait for the next train, rather than walk in and vanish in the aisle - review 20, 10 of 115)
    const dIn = this._carToCrowd(car, 0, dz), out = { x: inf.xe + inf.S * 0.7, z: dIn.z }, path = [{ x: inf.xe - inf.S * 0.15, z: dIn.z, rail: true }, { x: X.cx, z: dIn.z, rail: true }]; if (spot) { const a = this._carToCrowd(car, spot.x, spot.z); path.push({ x: a.x, z: a.z, rail: true }); }
    q.tx = out.x; q.tz = out.z; q.rail = false; q.legR = 0.7; q.path = path; q.routed = true;   // (0.7: the people queuing at the door stand on the point itself)
    const T = this._xstat || (this._xstat = { routed: 0, sat: 0, stood: 0, lost: 0, why: [] }); T.routed++;
    q.onArrive = (p, reached) => {
      const c = this._crowdToCar(car, p.x, p.z, p.yaw), unpend = () => { const i = pend.indexOf(q.char); if (i >= 0) pend.splice(i, 1); }, free = (why) => { unpend(); if (seat && seat.p === q) seat.p = null; T.lost++; if (T.why.length < 12) T.why.push(`${p.char.id} ${why} x=${c.x.toFixed(2)} z=${c.z.toFixed(2)} reached=${reached} legs=${p.path ? p.path.length : '-'} stuck=${(p.stuckT || 0).toFixed(1)}`); };
      if (!p.rail) { unpend(); if (seat && seat.p === q) seat.p = null; return 'keep'; }   // (and no longer counts toward the car's mix: review 18 had five pass the check and two arrive)   // still on the platform: no way through, they stay there
      if (!spot) return free('no place');   // never got past the doorway (or there was nowhere for them): gone, as before
      if (Math.abs(c.x) > OUTSIDE_X) { unpend(); if (seat && seat.p === q) seat.p = null; return 'keep'; }   /* (timed out still outside the car, on the platform side of the doorway: they stay on the platform. Handed over, the body was slid 0.7 - 1.3 m into the car, feet 0.4 m up and the boots trailing over the platform - review 79, St Enoch) */
      if (seat && spot.feet && Math.hypot(c.x - spot.x, c.z - spot.z) > 0.5) {   // held up short of their seat: a free seat by where they are, or they stand there (a child, who may not stand alone, still goes to theirs)
        let best = null, bd = 0.3; for (const s2 of tv.seatMap) { if (s2.ci !== ci || (s2.p && s2.p !== q) || footOn(s2) || !sc._canSit(q.char, s2)) continue; const f = sc.seatFeet(q.char, s2); if (!f) continue; const d = Math.hypot(c.x - f.x, c.z - f.z); if (d < bd) { bd = d; best = { s2, f }; } }
        if (best) { if (seat.p === q) seat.p = null; seat = best.s2; seat.p = q; spot = { x: Math.sign(seat.x) * Math.max(0.14, Math.abs(best.f.x)), z: best.f.z, feet: true }; }
        else if (!q.char.kid) { if (seat.p === q) seat.p = null; seat = null; }
      }   // (held up short of their seat, they stand where they are: settled from there, the body glided seated up to 2.6 m along the car - review 45's probe)
      const at = reached && !seat && spot.yaw != null, here = { x: at || (seat && reached && spot.feet) ? spot.x : (c.x < 0 ? -1 : 1) * Math.max(0.14, Math.min(0.25, Math.abs(c.x))), y: PY, z: at || (seat && reached && spot.feet) ? spot.z : c.z, yaw: at ? spot.yaw : c.yaw, ceilAt, mode: 'stand' }, look = { char: p.char, print: p.print, teeColour: p.teeColour, bag: p.bag, force: true, pose: sc.snapPose(p) };   // (their own bag comes aboard with them: without it the car gave them a new one - review 18, 16 of 19 boarders changed bags at the door)
      // held up short of their spot (or of their seat: a child keeps it), they are made where they stopped - which can be 0.33 m from someone else who stopped there too (the
      // riders audit, 1 run in 6 after the walkers began braking for anyone in the path): along the aisle to the nearest place 0.55 m clear of every stander, as spots are chosen
      if (!at && !(seat && reached && spot.feet)) { const clash = (z) => sc.people.some((o) => o.parent === car && o.obj && o.state !== 'sit' && Math.hypot(o.x - here.x, o.z - z) < 0.55);
        if (clash(here.z)) for (const d of [0.15, -0.15, 0.3, -0.3, 0.45, -0.45, 0.6, -0.6]) { const z = here.z + d; if (Math.abs(z) < info.len / 2 - 0.6 && !clash(z) && !sc._bagNear(car, here.x, z) && sc._fitsStandAt(p.char, { ...here, z })) { here.z = z; break; } } }
      if (!seat && !sc._fitsStandAt(p.char, here)) return free('too tall here');
      // handed over well short of the place they were given (more than HOV_REACH): they are made where they really stand and step across to it, not drawn there and eased 1 - 1.4 m
      // in the 0.4 s blend - the body slid and both feet, planted on the old body's, were left out of reach and floated 0.3 - 0.45 m off the floor (review 62, 1 boarder in 10)
      const near = { x: (c.x < 0 ? -1 : 1) * Math.max(0.14, Math.min(0.25, Math.abs(c.x))), y: PY, z: at || (seat && reached && spot.feet) ? c.z : here.z, yaw: c.yaw, ceilAt, mode: 'stand' }, far = Math.hypot(c.x - here.x, c.z - here.z) > HOV_REACH && (this._nearVest(sc, p.char, near, c) || sc._fitsStandAt(p.char, near)), walkTo = far ? { x: here.x, z: here.z } : null;
      if (far) Object.assign(here, { x: near.x, z: near.z });
      p.print = null; const np = sc.add({ ...look, ...here, yaw: c.yaw, static: true, state: 'stand' }, car); if (!np.obj) return free('not added');
      np.rootOff = { x: c.x - np.x, z: c.z - np.z }; sc._place(np, true);   // (drawn first where they really are)
      sc.bagCarry(np, sc.bagSnap(p.bagRig));   // (the case comes aboard as it was, in tow, and is stood up in the car: made afresh standing, it jumped 1.0 m at the door - reviews 58, 59)
      unpend(); seat ? T.sat++ : T.stood++; if (seat) { seat.p = np; np.seatRef = seat; const sit = (q) => sc.settle(q, seat, 1.0, () => this._saloonObs(tv)); if (walkTo) sc.rise(np, { x: walkTo.x, z: walkTo.z, yaw: c.yaw, mode: 'stand' }, Math.max(0.6, Math.hypot(walkTo.x - np.x, walkTo.z - np.z) / 0.9), sit); else sit(np); } else { np.yawT = np.yaw; const crowded = !at && sc.people.some((o) => o !== np && o.parent === car && o.obj && o.state !== 'sit' && Math.hypot(o.x - here.x, o.z - here.z) < 0.5), to = crowded || walkTo ? { x: spot.x, z: spot.z } : here, poleOk = at && spot.clip && [c, to].every((w) => [spot.yaw, here.yaw, c.yaw].every((yw) => yw == null || sc._fitsStandAt(p.char, { x: w.x, y: PY, z: w.z, yaw: yw, ceilAt, mode: 'pole' })));   /* (the pole pose starts where the body is first drawn - where they really stood - and there the curved roof may be lower: adult_piper's raised arm went 8 cm through it - review 65; and where they are posed, if they step on to their place: adult_tie_suit, 3 cm - review 66; and at the heading they turn from as well as to: the same, through the settling turn - review 67) */ if (poleOk) { np.poleClip = spot.clip; np.poleAt = spot.pole; np.poleHand = spot.hand; }   /* (one who did not reach their place and would stand inside someone where they are steps on to the place they were given: review 36, two pelvises 0.30 m apart for 70 s) */ sc.rise(np, { x: to.x, z: to.z, yaw: spot.yaw != null ? spot.yaw : here.yaw, mode: poleOk ? 'pole' : 'stand' }, walkTo ? Math.max(0.6, Math.hypot(spot.x - np.x, spot.z - np.z) / 0.9) : crowded ? 0.9 : 0.6); }   // (a pole only where there is one under the hand)
      this._saloonObs(tv);
    };
  }
  /** both circles' trains carry passengers: build each crowd once (one train a frame: measuring the characters is the slow part, and the second train reuses it), animate them while their train is on show */
  _updateSaloons(dt) {
    const bg = this.bg, views = [this.trainView, bg && bg.view];
    let built = false;
    views.forEach((tv, k) => {
      const sc = tv && tv.saloon; if (!sc) return;
      const sv = k === 0 ? (this.mode === 'ride' || this.mode === 'explore') : true;   // the player's own riders only matter when walking; the other circle's train is seen from every underground mode
      if (sv && !tv.saloonDone && !built) { built = true; this._populateSaloon(tv, k === 0 && !tv.saloonSlow ? 99 : 1); }   // the player's train at once, the other one a car a frame (also while it is out of sight: it must arrive with its passengers aboard)
      const on = sv && tv.root.visible; sc.setEnabled(on);
      if (on) { sc.maxHi = this.quality === 'low' ? (k === 0 ? 3 : 2) : (k === 0 ? (this.mode === 'ride' ? 24 : 28) : 28); sc.update(dt, this.time, null, this.camera.position); }   // (28, was 20, from the platform: an arriving train's riders were on the far model at 8-10 m - review 82 item 5) (2026-11-15, people review 2: 8 of 17 people within 6 m of a platform beside a train were still on the far model, 14/9/7 -> 24/16/12. nearest riders get the full-detail model: fewer when the platform crowd is the focus. 14 when riding: a full train puts that many within a few metres, and the simplified models do not stand being looked at that close)
    });
  }
  /** a boarder handed over still in the door vestibule (out past the aisle, up to 0.8 m from the centre line) is made there, where they stand, if they fit under the roof:
   *  made at the aisle's edge instead, they were drawn in the vestibule and eased 0.5 m sideways in 0.4 s, feet floating 8-27 cm (e2e, Kinning Park, after review 78) */
  _nearVest(sc, ch, near, c) { const ax = Math.min(0.8, Math.abs(c.x)); if (ax <= Math.abs(near.x) + 0.05) return false; const x = (c.x < 0 ? -1 : 1) * ax; if (!sc._fitsStandAt(ch, { ...near, x })) return false; near.x = x; return true; }
  /** Regression audit of every spawned person (real skinned vertices): soles on the floor/platform/seat, heads under the ceiling, inside the walls, no overlaps. */
  _peopleAudit() {
    const out = { checked: 0, bad: [], seated: 0, standing: 0, platform: 0, maxFootErr: 0, minHeadGap: 9, trains: {} }, bad = (m) => { if (out.bad.length < 12) out.bad.push(m); };
    const wall = 1.085, PYf = PY;
    for (const tv of Object.values(this.views)) {   // both circles' trains (the player's first)
      const sc = tv.saloon; if (!sc || !sc.people.length) continue;
      const list = [], perCar = tv.cars.map(() => 0), tag = tv === this.trainView ? '' : tv.line + ' train: ';
      for (const p of sc.people) {
        if (!p.obj) continue; if (p.fadeEnd && sc._clock < p.fadeEnd) { out.fading = (out.fading || 0) + 1; continue; }   // (half-way through sitting down or standing up: two clips blended, neither pose's contacts apply)
        const b = sc.bodyOf(p); out.checked++; const sit = p.state === 'sit'; sit ? out.seated++ : out.standing++;
        const footErr = b.foot - PYf; out.maxFootErr = Math.max(out.maxFootErr, Math.abs(footErr));
        if (footErr < -0.04) bad(`${tag}${b.id} ${p.state}: feet ${(-footErr * 100).toFixed(0)} cm below the floor`);
        if (footErr > (sit ? 0.07 : 0.04)) bad(`${tag}${b.id} ${p.state}: feet ${(footErr * 100).toFixed(0)} cm above the floor (levitating)`);
        if (sit) { const pel = p.y + p.yOff + p.m.contact; if (pel - p.seatY > 0.08 || p.seatY - pel > 0.07) bad(`${tag}${b.id}: pelvis ${(pel - p.seatY).toFixed(2)} m off the seat top`); }
        let worst = 9, wx = 0;
        for (let i = 0; i < b.pts.length; i += 3) { const x = b.pts[i], y = b.pts[i + 1]; if (Math.abs(x) > wall + 0.005) { bad(`${tag}${b.id} ${p.state}: through the side wall (x=${x.toFixed(2)})`); break; }
          const lim = PYf + Math.min(tv.headroomAt(Math.abs(x)), tv.headroomMeasured(Math.abs(x))); if (y > PYf + 0.9) { const gap = lim - y; if (gap < worst) { worst = gap; wx = x; } } }
        out.minHeadGap = Math.min(out.minHeadGap, worst); if (worst < 0.0) bad(`${tag}${b.id} ${p.state}: through the ceiling by ${(-worst * 100).toFixed(0)} cm at x=${wx.toFixed(2)}`);
        const ci = tv.cars.indexOf(p.parent); if (ci >= 0) perCar[ci]++;
        list.push({ p, b, ci });
      }
      for (let i = 0; i < list.length; i++) for (let j = i + 1; j < list.length; j++) { const a = list[i], c = list[j]; if (a.ci !== c.ci) continue; const d = Math.hypot(a.p.x - c.p.x, a.p.z - c.p.z); if (d < 0.42) bad(`${tag}${a.b.id}/${c.b.id} overlap (${d.toFixed(2)} m apart)`); }
      out.trains[tv.line] = perCar;   // riders in each car, per circle
    }
    const av = this.activeStation || null;
    if (av && this.crowd && this.crowd.people && this.crowd.bodyOf) {
      const py = av.info.PY, list = [];
      for (const p of this.crowd.people) {
        if (!p.obj || p.hidden) continue; p.parent = this.crowd.group; const b = this.crowd.bodyOf(p); out.checked++; out.platform++;
        // (someone on the stairs stands on the stairs: the floor under them is the flight, not the platform)
        const footErr = b.foot - (p.stair && p.yAt ? p.yAt(p.x, p.z) : py); out.maxFootErr = Math.max(out.maxFootErr, Math.abs(footErr));
        if (footErr < -0.04) bad(`platform ${b.id}: feet ${(-footErr * 100).toFixed(0)} cm below the platform`); if (footErr > (p.state === 'walk' || p.state === 'go' ? 0.1 : 0.05)) bad(`platform ${b.id}: feet ${(footErr * 100).toFixed(0)} cm above the platform (levitating)`);
        if (!p.stair && this.crowd.avoid.some((a) => p.x > a.x0 && p.x < a.x1 && p.z > a.z0 && p.z < a.z1)) bad(`platform ${b.id}: standing inside furniture`);
        list.push(p);
      }
      for (let i = 0; i < list.length; i++) for (let j = i + 1; j < list.length; j++) if (Math.hypot(list[i].x - list[j].x, list[i].z - list[j].z) < 0.28 && list[i].mode !== 'go' && list[j].mode !== 'go') bad(`platform people overlap (${list[i].char.id}/${list[j].char.id})`);
    }
    return out;
  }
  /** Regression audit of the phones (platform crowd and both circles' riders): who holds one, that a steady hold has the phone where it was meant to be (the hold's own target, in the right
   *  hand) with the wrists on their targets, and that nobody holds one who should not (children, staff, anyone on the move). */
  _phoneAudit() {
    const T = this.THREE, ph = new T.Vector3(), hd = new T.Vector3(), want = new T.Vector3();
    const out = { people: 0, holding: 0, text: 0, call: 0, sit: 0, shown: 0, steady: 0, strayed: 0, maxStray: 0, maxHand: 0, maxMiss: 0, maxFlex: 0, maxReach: 0, kids: 0, staff: 0, moving: 0, dead: 0, phonesOn: true };
    for (const cr of [this.crowd, ...Object.values(this.views).map((tv) => tv.saloon)]) {
      if (!cr || !cr.people) continue; if (cr.phones === false) out.phonesOn = false;
      for (const p of cr.people) {
        if (!p.obj) continue; out.people++;
        const h = p.hold; if (!h) continue; if (h.dead) { out.dead++; continue; }
        const rig = h.rig, phone = rig && rig.phone; let shown = !!(phone && phone.visible); for (let o = p.obj; shown && o; o = o.parent) shown = o.visible;   // (drawn: visible all the way up to the scene)
        if (h.target > 0 && h.w > 0.02) { out.holding++; out[h.kind]++; if (p.char.kid) out.kids++; if (p.char.staff) out.staff++; if (p.v > 0.2) out.moving++; }
        if (shown) out.shown++;
        if (!shown || h.target <= 0 || h.w < 0.999 || !rig.dbg) continue;   // (only a hold that has finished coming out has to be where it was meant to be)
        out.steady++; phone.getWorldPosition(ph); rig.by.hand_r.getWorldPosition(hd);
        const C = rig.dbg.ph.C; want.set(C[0], C[1], C[2]).applyMatrix4(p.obj.matrixWorld);   // the target, from the clone's frame into the world
        const arms = Object.values(rig.dbg.err), stray = ph.distanceTo(want), inHand = ph.distanceTo(hd), miss = Math.max(...arms.map((e) => e.miss));
        out.maxStray = Math.max(out.maxStray, stray); out.maxHand = Math.max(out.maxHand, inHand); out.maxMiss = Math.max(out.maxMiss, miss);
        out.maxFlex = Math.max(out.maxFlex, ...arms.map((e) => e.flex)); out.maxReach = Math.max(out.maxReach, ...arms.map((e) => e.reach));   // the elbow's bend (degrees from straight) and how far out the wrist is (1 = the arm at full stretch)
        if (stray > 0.04 || inHand > 0.14) out.strayed++;
      }
    }
    return out;
  }
  async _opt(path) {
    try { const g = await new Promise((res, rej) => new this.GLTFLoader().load(this.url(path), res, undefined, rej)); return g.scene; } catch (e) { console.warn('[sim] optional model missing', path); return null; }
  }

  // ------------------------------------------------------------------ line / service setup
  /** per-line record: track, timetable, its train view, its service, hall layouts and (explore) shuttle state. Both circles always exist. */
  _rec(line) {
    let rec = this.tracks[line];
    if (!rec) {
      const maxPlat = Math.max(...this.stations.map((s) => (s.platform && s.platform.lengthM) || 45), 45);
      const track = new Track(this.subway.tracks[line], { trainLen: this.trainLen, ignoreCentre: true, maxKmh: this.stock.maxKmh, platformLen: maxPlat, latAccel: 1.15 });
      const rt = baselineRunTimes(track, this.stock, this.stations);
      const dw = track.stops.map((s) => s.dwellS);
      const schedule = buildSchedule(rt, dw, 1.06, 0);
      rec = this.tracks[line] = { line, track, schedule, runTimes: rt, svc: null, view: null, layouts: null, dock: null, mode: 'free', sh: { state: 'none', timer: 0, t: 0 }, unit: null };
    }
    return rec;
  }
  /** each circle has its own train model (the cab TMS texture is shared; only the player's train shows its cab) */
  _viewFor(line) {
    if (this.views[line]) return this.views[line];
    const tv = new TrainView(this.THREE, this.trainTpl.scene, {});
    tv.computeHeadroom(PY); if (this.walkable) tv.setWalkable(this.walkable);
    tv.setDest(line === 'outer' ? 'OUTER CIRCLE' : 'INNER CIRCLE');
    this.tms.attach(tv); tv.buildCab(this.tms.tex, this.tms.tex2);
    tv.line = line; tv.saloon = this._makeSaloon(); tv.saloonDone = false;
    this._advertAtlas().then((a) => fitTrainAdverts(this.THREE, tv, a, line)).catch((e) => console.warn('[sim] train adverts', e));
    this.scene.add(tv.root); this.views[line] = tv; return tv;
  }
  /** a crowd of passengers for one train (the saloon crowds share one measuring cache: same characters, same clips) */
  _makeSaloon() {
    if (!this._peopleOk()) return null;
    const low = this.quality === 'low', sc = new AnimCrowd(this.THREE, this.SU, this.peopleGltf, low ? 10 : 96, this.quality, this.peopleLod);   // (96: a full train, every seat taken and people standing)
    if (this._saloonMeas) sc.meas = this._saloonMeas; else this._saloonMeas = sc.meas; sc.unique = true;   // (never a twin: see AnimCrowd._pick)
    if (low) sc.rVis = 22;   // a low-quality train hides the interior of cars beyond ~22 m (TrainView.cull): their riders must not be left floating
    return sc;
  }
  /** the riders of the player's train (the other circle's train carries its own crowd, on its own view) */
  get saloon() { return (this.trainView && this.trainView.saloon) || null; }
  get saloonDone() { return !!(this.trainView && this.trainView.saloonDone); }
  set saloonDone(v) { if (this.trainView) this.trainView.saloonDone = v; }
  get saloonObstacles() { return (this.trainView && this.trainView.saloonObstacles) || []; }
  _applyTrack() {
    // clear station views (side depends on line)
    for (const v of this.stationViews.values()) { this.scene.remove(v.group); v.dispose(); }
    this.stationViews.clear();
    // tunnel skip spans
    const spans = this.track.stops.map((st) => {
      const stn = this.stations[this.stationIdx.get(st.station)] || {};
      const half = this.hallIndex && this.hallIndex.stations[st.station] ? HALL_FULL : stationHalfLength(stn, this.trainLen, !!this.vaultTpl) + 0.02;
      return [wrapL(st.sc - half, this.track.length), wrapL(st.sc - half, this.track.length) + 2 * half];
    });
    this._hallSpans = spans;
    this.tunnel.setSkips(spans); this.tunnel.track = null;
  }
  setupLine(line, startIdx = 0) {
    this.line = line;
    const rec = this._rec(line); this._ensureFleet();
    this.track = rec.track; this.schedule = rec.schedule;
    this.trainView = this._viewFor(line); rec.view = this.trainView;
    this._applyTrack();
    this.svc = this._newService(startIdx); rec.svc = this.svc; rec.mode = 'player';
    // the other circle runs too
    const other = line === 'outer' ? 'inner' : 'outer', brec = this._rec(other);
    this.bg = brec; brec.view = this._viewFor(other); brec.view.root.visible = false; brec.dock = null;
    this._bgReset(this.mode === 'explore' ? 'explore' : 'free');
  }

  /** a Service for any line record (hall layouts decide which side the doors open) */
  _newServiceFor(rec, idx, opts = {}) {
    const diff = this.sel.diff || this.diffId;
    const svc = new Service({
      track: rec.track, stock: this.stock, stations: this.stations, difficulty: diff, startIdx: idx, lineKey: rec.line,
      platformLen: 45, schedule: rec.schedule, ato: !!opts.ato, autoDoors: !!opts.autoDoors, seed: 7 + idx + (rec.line === 'inner' ? 100 : 0),
    });
    svc.t0 = svc.t - rec.schedule.arr[idx];
    // hall layouts: choose hall orientation per stop so the platform side matches the data, then let that side drive the door rules
    rec.layouts = rec.track.stops.map((st, i) => { const info = this.hallIndex && this.hallIndex.stations[st.station]; return info ? layoutFor(info, rec.line, svc.sideOf[i]) : null; });
    rec.layouts.forEach((l, i) => { if (l) svc.sideOf[i] = l.S; });
    return svc;
  }
  _newService(idx, opts = {}) {
    const rec = this._rec(this.line), svc = this._newServiceFor(rec, idx, opts);
    this.layouts = rec.layouts; rec.svc = svc;
    svc.on((t, d) => this._onSvc(t, d));
    return svc;
  }

  // ------------------------------------------------------------------ the numbered fleet (fleet.js)
  /** The roster: 17 units (301-317), six on each circle, a lap measured from the real service on the real track (so the numbers on the boards, the trains and the lap time agree).
   *  Rebuilt when the difficulty changes (the brake lag does), keeping the clock. */
  _ensureFleet() {
    const diff = this.sel.diff || this.diffId; if (this.fleet && this.fleetKey === diff) return this.fleet;
    const cycles = {};
    for (const line of ['outer', 'inner']) {
      const rec = this._rec(line);
      cycles[line] = measureCycle(new Service({ track: rec.track, stock: this.stock, stations: this.stations, difficulty: diff, startIdx: 0, lineKey: line, platformLen: 45, ato: true, autoDoors: true, seed: 7 + (line === 'inner' ? 100 : 0) }));
    }
    const old = this.fleet; this.fleet = new Fleet(cycles, { seed: this.fleetSeed, now: old ? old.clock : 0 }); this.fleetKey = diff;
    return this.fleet;
  }
  /** a circle's train is this numbered unit (null: none on show) - its plates are repainted */
  _setUnit(rec, unit) { rec.unit = unit == null ? null : unit; if (rec.view && rec.view.setUnit) rec.view.setUnit(rec.unit); }
  /** the real train stopped at (or left) stop `idx`: keep its unit's place in the roster in step with it (the ring slips by the difference) */
  _anchorUnit(rec, kind, idx, t) { if (this.fleet && rec && rec.unit != null) this.fleet.anchor(rec.line, rec.unit, idx, kind, t); }
  /** the next train due at stop `idx` of a circle that is not yet in the platform: its unit and the seconds until it stands there */
  _nextDue(line, idx) { const nx = this.fleet && this.fleet.nextArriving(line, idx); return nx ? { unit: nx.unit, eta: nx.eta } : { unit: null, eta: 90 }; }
  /** which unit the player's train is when a session starts: explore - the one the roster has due next (enterExplore puts it ~200 m out); ride/drive - a unit standing in the platform */
  _seatPlayer(mode, idx) {
    const f = this.fleet, rec = this.tracks[this.line], ring = f.ring(this.line);
    if (mode === 'explore') { ring.alignNext(idx, f.clock, ARRIVE_S - 3); const nx = ring.nextArriving(idx, f.clock); this._setUnit(rec, nx ? nx.unit : null); }
    else { const u = ring.units[0], since = mode === 'drive' ? Math.max(0, this.svc.stop.dwellS - 10) : 0; f.anchor(this.line, u, idx, 'arrive', f.clock - since); this._setUnit(rec, u); }
  }

  // ------------------------------------------------------------------ the other circle
  /** (re)start the other circle's train. explore: it comes and goes as the roster says; otherwise it free-runs (both trains standing in this station at the start) */
  _bgReset(mode) {
    const rec = this.bg; if (!rec || !this.svc) return;
    const stId = this.svc.stop.station; let idx = rec.track.stops.findIndex((x) => x.station === stId); if (idx < 0) idx = 0;
    rec.svc = this._newServiceFor(rec, idx, { ato: true, autoDoors: true }); rec.dock = null; this._wireBg(rec);
    const f = this.fleet, ring = f.ring(rec.line);
    if (mode === 'explore') {
      rec.mode = 'shuttle'; rec.sh = { state: 'wait', timer: 0, t: 0 }; rec.view.root.visible = false; this._setUnit(rec, null);
      const nx = ring.nextArriving(idx, f.clock); if (nx && nx.eta < ARRIVE_S + 8) ring.alignNext(idx, f.clock, ARRIVE_S + 8 + Math.random() * 25);   // a train needs ARRIVE_S to come in from the bore
    } else {
      rec.mode = 'free'; rec.sh = { state: 'free', timer: 0, t: 0 }; rec.svc.dwellT = Math.random() * 10; rec.view.root.visible = true;
      const u = ring.units[0]; f.anchor(rec.line, u, idx, 'arrive', f.clock - rec.svc.dwellT); this._setUnit(rec, u);
    }
  }
  _bgStopIdx(stationId) { return Math.max(0, this.bg.track.stops.findIndex((x) => x.station === stationId)); }
  /** the player stepped off at a station: the other circle's trains now come and go there on the roster's times */
  _bgToShuttle() {
    const rec = this.bg; if (!rec) return; const stId = this.svc.stop.station, idx = this._bgStopIdx(stId);
    rec.svc = this._newServiceFor(rec, idx, { ato: true, autoDoors: true }); rec.dock = null; this._wireBg(rec);
    rec.mode = 'shuttle'; rec.sh = { state: 'wait', timer: 0, t: 0 }; rec.view.root.visible = false; this._setUnit(rec, null);
    const f = this.fleet, ring = f.ring(rec.line), nx = ring.nextArriving(idx, f.clock); if (nx && nx.eta < ARRIVE_S + 4) ring.alignNext(idx, f.clock, ARRIVE_S + 4 + Math.random() * 20);
  }
  /** the player boarded: the other circle's train resumes its run. If it is not on show, the unit the roster has due next at this station is put exactly where the roster has it on its lap. */
  _bgToFree() {
    const rec = this.bg; if (!rec) return; const stId = this.svc.stop.station, idx = this._bgStopIdx(stId), sh = rec.sh, f = this.fleet, ring = f.ring(rec.line);
    if (sh.state === 'wait' || sh.state === 'none') {
      const nx = ring.nextArriving(idx, f.clock);
      if (nx) {
        const svc = this._newServiceFor(rec, 0, { ato: true, autoDoors: true }); advanceToLap(svc, f.cycles[rec.line], ring.lapTime(nx.unit, f.clock));
        rec.svc = svc; rec.dock = null; this._wireBg(rec); this._setUnit(rec, nx.unit); rec.view.root.visible = true;
      }
    }
    rec.svc.ato = true; rec.svc.autoDoors = true; rec.svc.schedule = rec.schedule; rec.svc.t0 = rec.svc.t - rec.schedule.arr[rec.svc.idx];
    rec.mode = 'free'; rec.sh = { state: 'free', timer: 0, t: 0 };
  }
  /** explore: the other circle's train arrives, dwells (doors open on its platform) and leaves, as the roster says (its countdown is the roster's, so it only ever falls) */
  _bgShuttle(dt) {
    const rec = this.bg, sh = rec.sh, svc = rec.svc, idx = this._bgStopIdx(this.track.stops[this.exploreIdx].station);
    if (sh.state === 'wait' || sh.state === 'leaving') { const d = this._nextDue(rec.line, idx); sh.timer = d.eta - ARRIVE_S; sh.due = d.unit; }
    if (sh.state === 'wait') {
      if (sh.timer <= 0) { this._setUnit(rec, sh.due); svc.schedule = null; svc.placeApproaching(idx, 220, 9); svc.ato = true; svc.autoDoors = true; svc._autoOpened = false; svc._autoClosed = false; rec.view.root.visible = true; sh.state = 'arriving'; sh.arrT = 0; }
    } else if (sh.state === 'arriving') { sh.arrT = (sh.arrT || 0) + dt; if (svc.phase === 'station') sh.state = 'dwell'; }
    else if (sh.state === 'dwell') { if (svc.phase !== 'station') { sh.state = 'leaving'; sh.t = 0; } }   // the next train's countdown is the roster's: it is already running
    else if (sh.state === 'leaving') {   // the train runs on into the bore and is only recycled once its tail is out of sight (never while it is still in the platform)
      sh.t += dt;
      if (this._tailPast(rec, idx) > CLEAR_TAIL || sh.t > 70) { rec.view.root.visible = false; sh.state = 'wait'; svc.train.v = 0; }
    }
  }
  /** how far (m) the tail of this circle's train is beyond the centre of its stop `idx` (negative while the train is still standing in the platform) */
  _tailPast(rec, idx) {
    const tr = rec.track, L = tr.length, st = tr.stops[idx]; if (!st) return 0;
    return wrapL(rec.svc.train.s - this.trainLen - st.sc + L / 2, L) - L / 2;
  }
  /** the other circle's train is placed in the hall's own second bore when it is at a station (the OSM track data does not line up with the hall to within a few metres), blending back to the track data away from it */
  _bgDock() {
    const rec = this.bg, svc = rec.svc, L = rec.track.length, sc0 = svc.train.s - this.trainLen / 2;
    let best = null, bd = 1e9;
    for (const st of rec.track.stops) { const d = Math.abs(wrapL(sc0 - st.sc + L / 2, L) - L / 2); if (d < bd) { bd = d; best = st; } }
    let dock = null;
    if (best && bd < 170) {
      let v = null; for (const x of this.stationViews.values()) if (x.station && x.station.id === best.station) { v = x; break; }
      if (v) { v.group.updateMatrixWorld(true); const T = this.THREE, o = new T.Vector3(v.info.otherTrackX, 0, 0), a = new T.Vector3(v.info.otherTrackX, 0, 1); v.group.localToWorld(o); v.group.localToWorld(a); dock = { stop: best, o, f: a.sub(o), view: v }; }
    }
    rec.dock = dock;
  }
  _bgTrack() {
    if (this._bgT) return this._bgT; const self = this;
    this._bgT = { pose(s, out = {}) {
      const rec = self.bg, tr = rec.track, p = tr.pose(s, out), k = rec.dock; if (!k) return p;
      const L = tr.length, d = wrapL(s - k.stop.sc + L / 2, L) - L / 2, w = Math.min(1, Math.max(0, (160 - Math.abs(d)) / 90)); if (w <= 0) return p;
      p.x += (k.o.x + k.f.x * d - p.x) * w; p.y += (k.o.y + k.f.y * d - p.y) * w; p.z += (k.o.z + k.f.z * d - p.z) * w; return p; } };
    return this._bgT;
  }
  _bgUpdateView(dt) {
    const rec = this.bg; if (!rec || !rec.svc || !rec.view) return; const tv = rec.view;
    const hidden = rec.mode === 'shuttle' && (rec.sh.state === 'wait' || rec.sh.state === 'none');
    if (hidden || this.mode === 'street') { tv.root.visible = false; return; }
    this._bgDock(); tv.place(this._bgTrack(), rec.svc.train.s); tv.setDriveCab(false); tv.setDoors(rec.svc.doors.L, rec.svc.doors.R);
    const m = tv.cars[Math.floor(tv.cars.length / 2)].matrix.elements, c = this.camera.position;
    tv.root.visible = Math.hypot(m[12] - c.x, m[13] - c.y, m[14] - c.z) < 420;
    if (tv.root.visible && ((this._bgCullT = (this._bgCullT || 0) - dt) <= 0)) { this._bgCullT = 0.4; tv.cull(c, 'explore', this.quality === 'low'); }
  }

  /** where a train's doors are relative to the listener (the camera): { dist: metres to the nearest doorway on the given side (side > 0 right-hand doors, < 0 left-hand, 0 either), pan: -1..1 }.
   *  null while the train is not in the scene. */
  _trainEar(tv, side = 0) {
    if (!tv || !tv.root || !tv.root.visible || !tv.cars || !tv.cars.length) return null;
    const cam = this.camera, c = cam.position, v = this._earV || (this._earV = new this.THREE.Vector3()); cam.updateMatrixWorld(); const e = cam.matrixWorld.elements;
    let bd = Infinity, bx = 0, bz = 0;
    for (const list of side > 0 ? [tv.doorsR] : side < 0 ? [tv.doorsL] : [tv.doorsL, tv.doorsR]) for (const dr of list) {
      dr.leaves[0].n.getWorldPosition(v); const dx = v.x - c.x, dy = v.y - c.y, dz = v.z - c.z, d = Math.hypot(dx, dy, dz); if (d < bd) { bd = d; bx = dx; bz = dz; }
    }
    if (!isFinite(bd)) for (const car of tv.cars) { const m = car.matrix.elements, dx = m[12] - c.x, dy = m[13] - c.y, dz = m[14] - c.z, d = Math.hypot(dx, dy, dz) - 6; if (d < bd) { bd = Math.max(0, d); bx = dx; bz = dz; } }   // (a model with no door nodes: the cars will do)
    return { dist: bd, pan: panOf(bx, bz, e[0], e[2]) };
  }
  /** the sound of a train's doors opening (open = true) or closing (with its warning beeps), as heard from where the player is. own = it is the train the player is on;
   *  side = which doors (> 0 right-hand) - from the event when it opens, from how far each side is open when it closes. */
  _doorSound(tv, own, open, side = 0) {
    let o;
    if (own && this.ctxKind === 'train') o = { gain: this.mode === 'drive' ? 0.7 : 1, pan: 0, lp: 0, key: tv };   // aboard it: the doors are beside you (a little muffled in the cab)
    else {
      const ear = this._trainEar(tv, side); if (!ear) return false; const r = reach(ear.dist);
      o = { gain: r.gain, pan: ear.pan, lp: r.lp, key: tv };
      if (this.ctxKind === 'train') { o.gain *= 0.5; o.lp = o.lp ? Math.min(o.lp, 2500) : 2500; }   // the other circle's train, heard through your own train's walls
    }
    return this.audio.doors(open, o);
  }
  /** a service's doors event -> its sound: the side comes with the opening; a closing is on whichever side is open */
  _svcDoors(svc, tv, own, d) {
    const open = !(d && d.open === false), side = d && d.side ? d.side : (svc.doors.R >= svc.doors.L ? 1 : -1);
    return this._doorSound(tv, own, open, side);
  }
  /** the other circle's train (not the player's): its doors are heard from where you stand */
  _wireBg(rec) { const svc = rec.svc; svc.on((t, d) => { if (t === 'doors' && svc !== this.svc) this._svcDoors(svc, rec.view, false, d); else if (t === 'arrive' && svc !== this.svc && (rec.mode !== 'shuttle' || rec.sh.state === 'arriving')) this._anchorUnit(rec, 'arrive', d.idx); }); }   // (a hidden shuttle train, running on unseen, must not slip the roster)

  _onSvc(type, d) {
    if (type === 'toast') this.hud.toast(d.text, d.kind, 3);
    else if (type === 'chime') { if (d.kind !== 'close') this.audio.chime(d.kind); }   // (the closing warning is part of the doors-closing sound below)
    else if (type === 'log') { if (d.delta < 0 && d.kind !== 'time') this.hud.toast(d.text + ' (' + d.delta + ')', 'warn', 3); }
    else if (type === 'doors') this._svcDoors(this.svc, this.trainView, true, d);
    else if (type === 'target') {
      const n = this.svc.station.name;
      if (this.mode === 'ride' || this.mode === 'drive') this._announce(`The next station is ${n}.`);
      this.annDone = false;
    } else if (type === 'arrive') {
      if (this.mode === 'ride') this._announce(`This is ${this.svc.station.name}. Please mind the gap.`);
      if (this.mode === 'drive') { this.hud.toast(`${d.label}  ${d.err >= 0 ? '+' : ''}${d.err.toFixed(2)} m  (+${d.score})`, d.score >= 75 ? 'info' : 'warn', 4); }
      if (this.mode !== 'explore' || this.shuttle.state === 'arriving') this._anchorUnit(this.tracks[this.line], 'arrive', d.idx);   // the roster follows the real train (not the hidden one that runs on unseen after it has left)
      if (this.mode === 'explore' && this.shuttle.state === 'arriving') { this.shuttle.state = 'dwell'; }
    } else if (type === 'depart') {
      if (this.mode === 'explore' && this.shuttle.state === 'dwell') { const sh = this.shuttle; sh.state = 'leaving'; sh.t = 0; }   // the next train's countdown is the roster's: it is already running
      this.alightNext = this.mode === 'ride' ? this.alightNext : false;
    }
  }
  _announce(text) { this.hud.toast(text, 'info', 4); this.audio.speak(text); }

  // ------------------------------------------------------------------ modes
  async go(sel) {
    if (sel.mode === 'walk') sel = Object.assign({}, sel, { mode: 'explore' });
    Object.assign(this.sel, sel);
    this.hud.closeModal(); this.audio.start();
    const idx = this.track.stops.findIndex((s) => s.station === this.sel.station);
    const i = idx < 0 ? 0 : idx;
    if (this.mode === 'street') this._leaveStreetScene();
    if (sel.line && sel.line !== this.line || !this.svc || sel.diff && sel.diff !== this.svc.diff.id) { this.setupLine(sel.line || this.line, i); }
    const mode = sel.mode || this.sel.mode;
    const idx2 = this.track.stops.findIndex((s) => s.station === this.sel.station);
    this.svc = this._newService(Math.max(0, idx2), { ato: mode !== 'drive', autoDoors: mode !== 'drive' });
    this._bgReset(mode === 'explore' ? 'explore' : 'free');
    const svc = this.svc;
    this.shuttle.state = 'none'; this.crowd.clear(); this.crowdFor = null;
    this.tunnel.reset(); this.annDone = false;
    { const i0 = Math.max(0, idx2); await this._prepare(i0); await this._prepare((i0 + 1) % this.track.stops.length); }
    this.trainView.root.visible = true;
    this._seatPlayer(mode === 'drive' || mode === 'ride' ? mode : 'explore', Math.max(0, idx2));
    if (mode === 'drive') {
      svc.dwellT = Math.max(0, svc.stop.dwellS - 10); svc.ato = false;
      this.enterDrive();
    } else if (mode === 'ride') {
      this.enterRide(true);
    } else {
      this.enterExplore(Math.max(0, idx2));
    }
  }

  enterDrive() {
    this.mode = 'drive'; this.ctxKind = 'train'; this.look.yaw = 0; this.look.pitch = -0.05; this.hud.setMode('drive');
    this.svc.ato = false; this.svc.lever = 0; this.svc.autoDoors = this.svc.diff.autoDoors;
    this.hud.toast('Drive: W/S power & brake, O/P doors, A for ATO. H for help.', 'info', 5);
    this.scene.fog.density = 0.026;
  }

  enterRide(fresh = false) {
    this.mode = 'ride'; this.ctxKind = 'train'; this.hud.setMode('ride');
    const svc = this.svc; svc.ato = true; svc.autoDoors = true;
    this._setupTrainWalker();
    if (fresh) this.walker.place(0.0, -2.0, 0);
    this.look.yaw = 0; this.look.pitch = 0;
    this.scene.fog.density = 0.026;
    this.hud.toast('Riding as a passenger. WASD to walk, N: get off at next stop, E at the front: driver\'s cab.', 'info', 5);
  }

  enterExplore(stopIdx, fromRide = false) {
    this.mode = 'explore'; this.ctxKind = 'station'; this.hud.setMode('explore');
    const svc = this.svc; svc.ato = true; svc.autoDoors = true; svc.schedule = null;
    this.exploreIdx = stopIdx;
    this.scene.fog.density = 0.006;
    const view = this._ensureStation(stopIdx, true);
    this._setupStationWalker(view, fromRide);
    this.shuttle.idx = stopIdx;
    if (!fromRide) {
      svc.placeApproaching(stopIdx, 200, 9); this.shuttle.state = 'arriving';
    } else { this.shuttle.state = 'dwell'; }
    this.hud.toast(`${this.stations[this.stationIdx.get(this.track.stops[stopIdx].station)].name}: explore the station. A train will arrive shortly.`, 'info', 5);
  }

  _setupStationWalker(view, fromRide) {
    const w = this.walker, inf = view.info;
    w.setWorld(view.zones, view.obstacles); w.heightFn = null; w.eye = 1.52; w.radius = 0.3; w.headroomFn = null;
    this.activeStation = view;
    if (fromRide) {
      const doorZ = this._nearestDoorZ();
      w.place(inf.xe + inf.S * 0.9, this._trainCentreZl() + doorZ, -inf.S * Math.PI / 2);
    } else {
      w.place(inf.xe + inf.S * 1.9, 4, 0);
      w.yaw = Math.PI; this.look.yaw = w.yaw;
    }
    this.look.pitch = 0;
  }

  _trainCentreZl() {
    const svc = this.svc, st = svc.stop;
    return -(svc.train.s - this.trainLen / 2 - (svc.targetU - st.cabOff));
  }
  /** train centre (station-local z) once it stands on its stop mark. The queue forms where the doors WILL be: `_trainCentreZl()` while the train is still
   *  approaching is 200 m up the line, and people sent there just pile up against the end of the platform. */
  _stopCentreZl() { return this.trainLen / 2 - this.svc.stop.cabOff; }
  /** where passengers leave and enter the platform: the stair portals on the platform the train stands at (halls), else the ramp axis at the platform end */
  _exitPoints(v) {
    const inf = v.info, A = v.anchors || {}, pl = v.ownPlat, out = [];
    if (inf.hall && A.portals && A.portals.length) {
      const on = pl ? A.portals.filter((q) => q.x > pl.x0 - 0.8 && q.x < pl.x1 + 0.8) : [];
      for (const q of (on.length ? on : A.portals)) out.push({ x: q.x, z: q.z });
    }
    return out.length ? out : [{ x: inf.rc, z: inf.zE - 0.5 }];
  }
  _nearestDoorZ() {
    const wz = this.walker.z - (this.ctxKind === 'station' ? this._trainCentreZl() : 0);
    let best = this.doorZ[1], bd = 1e9;
    for (const z of this.doorZ) { const d = Math.abs(z - (this.ctxKind === 'train' ? this.walker.z : wz)); if (d < bd) { bd = d; best = z; } }
    return best;
  }

  _setupTrainWalker() {
    // Whole 4-car train is one walkable corridor (open gangways). Generous aisle, door recesses, no seat colliders.
    const w = this.walker, half = this.trainLen / 2 - 2.5, zones = [{ kind: 'flat', x0: -0.5, x1: 0.5, z0: -half, z1: half, y: PY, name: 'aisle' }];
    for (const z of this.doorZ) zones.push({ kind: 'flat', x0: -1.12, x1: 1.12, z0: z - 0.75, z1: z + 0.75, y: PY, name: 'door' });
    w.setWorld(zones, this.saloonObstacles || []);
    w.heightFn = null; w.eye = 1.5; w.radius = 0.2; w.headroomFn = (x) => this.trainView.headroomAt(x); w.minHead = 1.5;
    this.ctxKind = 'train';
  }

  async enterStreet() {
    if (this.fadeLock) return; this.fadeLock = true; this.hud.setFade(true);
    await new Promise((r) => setTimeout(r, 480));
    const stn = this.stations[this.stationIdx.get(this.track.stops[this.exploreIdx].station)];
    const ents = (stn.entrances || []).filter((e) => e.kind === 'street' || e.kind === 'station-building' || true);
    const ent = ents.length ? ents.reduce((a, b) => (Math.hypot(a.x - stn.x, a.z - stn.z) <= Math.hypot(b.x - stn.x, b.z - stn.z) ? a : b)) : { x: stn.x, z: stn.z };
    const entTpl = await this._loadEntrance(stn.id);
    try { this.street = await buildStreet(this.THREE, { entrance: ent, station: stn, terrain: this.terrain, GLTFLoader: this.GLTFLoader, kioskTpl: entTpl || this.kioskTpl, newEntrance: !!entTpl, base: this.base }); } catch (e) { console.error('street failed', e); this.street = null; }
    if (!this.street) { this.hud.setFade(false); this.fadeLock = false; return; }
    this.mode = 'street'; this.ctxKind = 'street'; this.hud.setMode('street');
    const w = this.walker, st = this.street;
    w.headroomFn = null; w.setWorld([], []); w.heightFn = (x, z) => (Math.hypot(x - st.center.x, z - st.center.z) < st.radius ? st.ground(x, z) : null); w.eye = 1.55; w.radius = 0.3;
    w.place(st.spawn.x, st.spawn.z, st.spawn.yaw); w.y = st.spawn.y;
    this.look.yaw = st.spawn.yaw; this.look.pitch = 0;   /* (look.yaw was left as it was below ground, so you came up facing away from the entrance - graphics review r0) */
    this.renderer.shadowMap.enabled = true; this.renderer.shadowMap.type = this.THREE.PCFSoftShadowMap;   /* (the street sun's shadows; nothing below ground casts) */
    try { this._streetCrowd(st, stn); } catch (e) { console.error('street crowd failed', e); }
    this.hud.toast(`Street level: ${stn.name}. Walk back to the stairwell to descend.`, 'info', 5);
    this.hud.setFade(false); this.fadeLock = false;
  }
  /** The side glazing reflects the lit saloon (graphics review r0: in a tunnel the windows were flat black, where a real
   *  car's show its own lights and seats). One cube capture from the middle of a saloon, at load, on the shared glass. */
  _glassReflections(root) {
    const THREE = this.THREE, r = this.renderer; if (!r || typeof r.compile !== 'function') return;
    const sal = root.getObjectByName('car_1_saloon') || root.getObjectByName('car_0_saloon'); if (!sal) return;
    root.updateMatrixWorld(true); const box = new THREE.Box3().setFromObject(sal), c = box.getCenter(new THREE.Vector3()); c.y = box.min.y + 1.55;
    const sc = new THREE.Scene(); sc.background = new THREE.Color(0x050608); sc.add(new THREE.AmbientLight(0xffffff, 1.6));
    const par = root.parent; sc.add(root); root.updateMatrixWorld(true);
    const rt = new THREE.WebGLCubeRenderTarget(128), cam = new THREE.CubeCamera(0.05, 60, rt); cam.position.copy(c); sc.add(cam); cam.update(r, sc);
    if (par) par.add(root); else sc.remove(root);
    const pm = new THREE.PMREMGenerator(r); let env = pm.fromCubemap(rt.texture).texture; rt.dispose();
    /* the capture comes back near black (the saloon's baked shading is not lit in that pass), so even at 8x the windows stayed "a flat dark
       void with no reflections" (blind reviews r106, r108): a painted saloon instead - pale vault, two strip lights, white panels, blue seats,
       orange poles, dark floor - laid out round the window's view of the car */
    if (typeof document !== 'undefined') { const cv = document.createElement('canvas'); cv.width = 512; cv.height = 256; const g = cv.getContext('2d');
      g.fillStyle = '#cfcfca'; g.fillRect(0, 0, 512, 80); g.fillStyle = '#fffef6'; g.fillRect(0, 30, 512, 6); g.fillRect(0, 52, 512, 6);
      g.fillStyle = '#e6e6e0'; g.fillRect(0, 80, 512, 48); g.fillStyle = '#1a1e24'; for (let x = 0; x < 512; x += 128) g.fillRect(x + 14, 88, 100, 34);
      g.fillStyle = '#2b3654'; g.fillRect(0, 128, 512, 40); g.fillStyle = 'rgba(200,190,150,0.25)'; for (let i = 0; i < 300; i++) g.fillRect((i * 97) % 512, 128 + (i * 37) % 40, 3, 2);
      g.fillStyle = '#3a3a3c'; g.fillRect(0, 168, 512, 88); g.fillStyle = '#e07a1a'; for (let x = 40; x < 512; x += 128) g.fillRect(x, 60, 5, 120);
      const et = new THREE.CanvasTexture(cv); et.mapping = THREE.EquirectangularReflectionMapping; et.colorSpace = THREE.SRGBColorSpace; env = pm.fromEquirectangular(et).texture; et.dispose(); }
    pm.dispose(); this._riderEnv = env;
    root.traverse((m) => { if (!m.isMesh) return; for (const mt of Array.isArray(m.material) ? m.material : [m.material]) if (mt && /^glass_tint/.test(mt.name || '')) { mt.envMap = env; mt.envMapIntensity = 2.6; mt.roughness = 0.1;   /* (1.6 at 0.15: in the tunnel the windows still read as "opaque grey slabs, no reflection" - blind reviews r125 - r127) */   /* (1.5 at 0.22: "flat dark void with no reflections" - blind reviews r106, r108) */ mt.opacity = Math.min(mt.opacity, 0.5);   /* (0.68: in a tunnel the windows were black, the lit lining a foot away hidden - graphics review r5) */   /* (a mirror-sharp one capture from mid-car smeared into streaks on the curved glass - graphics review r2: softened, like worn acrylic) */ mt.needsUpdate = true; } });
  }
  /** The bodyside paint takes a soft gloss (graphics review r2: a flat matte white, read as a vector illustration): a small procedural
   *  station-like room - tiled walls, a pale vault with strip lights, a dark floor - prefiltered once and set on the livery. */
  _liveryGloss(root) {
    const THREE = this.THREE, r = this.renderer; if (!r || typeof r.compile !== 'function') return;
    /* (a room of two flat tones gave the side nothing to reflect: "untextured flat white, no reflection" - blind reviews r45, r46. Now the
       platform's dark floor, an orange frieze band, a tiled wall broken by posters and the pale vault, so a reflection reads as one) */
    const sc = new THREE.Scene(), room = new THREE.BoxGeometry(40, 8, 10, 80, 32, 20), cols = [], P = room.attributes.position;
    for (let i = 0; i < P.count; i++) { const x = P.getX(i), y = P.getY(i), z = P.getZ(i); let c;
      if (y < -2.6) c = [0.1, 0.1, 0.11]; else if (y < -1.9) c = [0.85, 0.33, 0.07]; else if (y < 1.6) { const px = ((x + 100) / 5) % 1, pz = ((z + 100) / 5) % 1;
        c = (y > -1.2 && y < 0.9 && ((px > 0.3 && px < 0.6) || (pz > 0.3 && pz < 0.6))) ? [0.25 + 0.4 * (px % 0.3), 0.2, 0.35 - 0.3 * (pz % 0.3)] : [0.62, 0.62, 0.6]; }
      else c = [0.8, 0.79, 0.76];
      cols.push(c[0], c[1], c[2]); }
    room.setAttribute('color', new THREE.Float32BufferAttribute(cols, 3));
    sc.add(new THREE.Mesh(room, new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.BackSide })));
    for (let k = -3; k <= 3; k++) { const s = new THREE.Mesh(new THREE.BoxGeometry(3, 0.1, 0.3), new THREE.MeshBasicMaterial({ color: 0xffffff })); s.material.color.setScalar(3); s.position.set(k * 6, 3.9, 0); sc.add(s); }
    const pm = new THREE.PMREMGenerator(r), env = pm.fromScene(sc, 0.02).texture; pm.dispose();
    root.traverse((m) => { if (!m.isMesh) return; for (const mt of Array.isArray(m.material) ? m.material : [m.material]) if (mt && /^livery_/.test(mt.name || '') && !mt.envMap) { mt.envMap = env; mt.envMapIntensity = 0.55; mt.roughness = Math.min(mt.roughness ?? 1, 0.3); mt.needsUpdate = true; } })
    // panel joints and service grime (graphics review r4: "the bodyside is a flat white slab with no panel lines"): in the shader, on the
    // mesh's own coordinates (z along the car), a fine dark joint every 1.85 m and a soft brake-dust darkening up from the solebar
    const panel = (mt) => { if (!mt || mt.userData.panelled) return; mt.userData.panelled = true; const prev = mt.onBeforeCompile;
      mt.onBeforeCompile = (sh, r2) => { if (prev) prev.call(mt, sh, r2);
        sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vPanelP;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvPanelP = position;');
        sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vPanelP;').replace('#include <color_fragment>', `#include <color_fragment>
          { float u = vPanelP.z / 1.85; float d = abs(fract(u) - 0.5) * 1.85; float w = max(fwidth(vPanelP.z), 0.002);
            float seam = 1.0 - smoothstep(0.0, 0.006 + w, 0.925 - d);
            float grime = (1.0 - smoothstep(0.25, 1.3, vPanelP.y)) * 0.3;
            float streak = (1.0 - smoothstep(0.0, 0.9, vPanelP.y)) * 0.06 * (0.5 + 0.5 * sin(vPanelP.z * 7.3 + sin(vPanelP.z * 1.7) * 3.0));
            float hz = floor(vPanelP.z * 4.0), col = fract(sin(hz * 91.7 + 3.1) * 43758.5), cz = fract(vPanelP.z * 4.0);
            float drip = step(0.72, col) * smoothstep(0.0, 0.25, cz) * smoothstep(1.0, 0.75, cz) * smoothstep(1.3, 0.95, vPanelP.y) * smoothstep(0.3, 0.6, vPanelP.y) * 0.07;
            float wash = 0.035 * sin(vPanelP.z * 0.9 + 1.3 * sin(vPanelP.y * 2.1 + vPanelP.z * 0.4));
            diffuseColor.rgb *= 0.74 * vec3(1.0, 0.985, 0.955) * (1.0 - 0.45 * seam) * (1.0 - grime - streak - drip - wash); }`); };   /* (0.93, rain-streak drips from the sills and wash marks: the side clipped to "stark flat white, too clean" - blind reviews r45, r46) */
      mt.customProgramCacheKey = () => 'panelled4';   /* (0.74: at Partick the side still clipped to flat matte white with no visible reflection - blind review r117) (0.85 and a warm cast: under the platform tubes the side still clipped to "a flat white extrusion" - blind reviews r115) */ mt.needsUpdate = true; };
    root.traverse((m) => { if (!m.isMesh) return; for (const mt of Array.isArray(m.material) ? m.material : [m.material]) if (mt && /^(livery_white|subway_orange)$/.test(mt.name || '')) panel(mt); });;
  }
  /** a few people on the forecourt (graphics review r5: "there is nothing alive in the scene"): pairs talking and people on their own,
   *  standing, on open ground beside the entrance - a spot is kept only where a ray straight down meets the paving, not a building or the kiosk */
  _streetCrowd(st, stn) {
    if (!this._peopleOk()) return;
    const THREE = this.THREE, sc = new AnimCrowd(THREE, this.SU, this.peopleGltf, this.quality === 'low' ? 6 : 14, this.quality, this.peopleLod); sc.unique = true;
    if (this._saloonMeas) sc.meas = this._saloonMeas;
    st.scene.add(sc.group); st.crowd = sc;
    const solid = []; st.scene.traverse((m) => { if (m.isMesh && !/^(street_(plaza|underlay)|terrain|roads|green)/.test(m.name) && !/paving|terrain|underlay/.test((m.material && m.material.name) || '')) solid.push(m); });
    const rc = new THREE.Raycaster(), o = new THREE.Vector3(), down = new THREE.Vector3(0, -1, 0);
    const open = (x, z) => { const gy = st.ground(x, z); if (gy == null) return null;
      for (const [dx, dz] of [[0, 0], [0.45, 0], [-0.45, 0], [0, 0.45], [0, -0.45]]) { o.set(x + dx, gy + 30, z + dz); rc.set(o, down); rc.far = 40; const h = rc.intersectObjects(solid, false)[0]; if (h && h.point.y > gy + 0.08) return null; }
      return gy; };
    const rng = mulberry32([...String(stn.id)].reduce((h, c) => (h * 31 + c.charCodeAt(0)) | 0, 7) + 31), sp = st.spawn, cx = st.center.x, cz = st.center.z;
    const base = Math.atan2(cx - sp.x, cz - sp.z), used = [];   /* (in the view as you come up: from the top of the stairs out toward the entrance, either side of it) */
    const free = (x, z, r) => Math.hypot(x - sp.x, z - sp.z) > 2.2 && used.every((u) => Math.hypot(u[0] - x, u[1] - z) > r);
    let groups = 0;
    for (let k = 0; k < 400 && groups < (this.quality === 'low' ? 4 : 9) && sc.people.length < sc.max; k++) {   /* (a wider arc: straight ahead is mostly the stair enclosure, so only 4 of 10 found room and the reviewers called the plaza empty - graphics review r9) */
      const a = base + (rng() - 0.5) * (k < 160 ? 1.5 : 3.2), d = 3.5 + rng() * 16, x = sp.x + Math.sin(a) * d, z = sp.z + Math.cos(a) * d;
      if (!free(x, z, 2.4)) continue; const gy = open(x, z); if (gy == null) continue;
      const pair = rng() < 0.55, yaw = rng() * Math.PI * 2;
      if (pair) { const x2 = x + Math.sin(yaw) * 1.0, z2 = z + Math.cos(yaw) * 1.0, gy2 = open(x2, z2); if (gy2 == null || !free(x2, z2, 2.4)) continue;
        sc.add({ x, z, y: gy, yaw, mode: 'stand', static: true }, sc.group); sc.add({ x: x2, z: z2, y: gy2, yaw: yaw + Math.PI, mode: 'stand', static: true }, sc.group); used.push([x, z], [x2, z2]); }
      else { sc.add({ x, z, y: gy, yaw, mode: 'stand', static: true }, sc.group); used.push([x, z]); }
      groups++;
    }
    sc.group.traverse((m) => { if (m.isMesh) m.castShadow = true; });
  }
  _leaveStreetScene() { if (this.street) { if (this.street.crowd) this.street.crowd.clear(); this.street.dispose(); this.street = null; } }
  async leaveStreet() {
    if (this.fadeLock) return; this.fadeLock = true; this.hud.setFade(true);
    await new Promise((r) => setTimeout(r, 480));
    this._leaveStreetScene();
    this.mode = 'explore'; this.ctxKind = 'station'; this.hud.setMode('explore');
    const view = this._ensureStation(this.exploreIdx, true);
    this._setupStationWalker(view, false);
    const a = view.anchors.exit; this.walker.place(a.x, a.z, 0); this.walker.yaw = 0; this.walker.y = a.y;
    this.hud.setFade(false); this.fadeLock = false;
  }

  async _loadEntrance(id) {
    if (this.entrances.has(id)) return this.entrances.get(id);
    const info = this.hallIndex && this.hallIndex.stations[id]; if (!info || !info.entrance) return null;
    let tpl = null; try { tpl = await loadGLB(this.THREE, this.GLTFLoader, this.url('models/' + info.entrance)); } catch (e) { console.warn('[sim] entrance missing', id); }
    try { frontFaceSigns(tpl); } catch (e) {}
    this.entrances.set(id, tpl); return tpl;
  }
  async _teleport(fn) {
    if (this.fadeLock) return; this.fadeLock = true; this.hud.setFade(true);
    await new Promise((r) => setTimeout(r, 420)); try { fn(); } finally { this.hud.setFade(false); this.fadeLock = false; }
  }
  _toAccess(pt) {
    const v = this.activeStation, inf = v.info; this._lastPortal = pt;
    return this._teleport(() => { const w = this.walker; w.place(inf.rc, inf.rampZ0 + 1.2, Math.PI); w.y = inf.PY; this.look.yaw = Math.PI; this.look.pitch = 0; });
  }
  _toPlatform() {
    const v = this.activeStation, inf = v.info, pt = this._lastPortal || (v.anchors.portals || [])[0] || { x: inf.xcP, z: 0 };
    return this._teleport(() => {      // back on the platform the stairs came down to, a couple of metres from their foot, facing away from them
      const w = this.walker, dir = Math.sign(pt.z || 1), px = pt.stair ? pt.x : (inf.xe + inf.xo) / 2, yaw = dir > 0 ? 0 : Math.PI;
      w.place(px, Math.max(-20, Math.min(20, pt.z - dir * 1.8)), yaw); w.y = inf.PY; this.look.yaw = yaw; this.look.pitch = 0;
    });
  }

  _boardTrain() {
    const svc = this.svc; this._setupTrainWalker();
    const dz = this._nearestDoorZ(); const inf = this.activeStation.info;
    this.mode = 'ride'; this.ctxKind = 'train'; this.hud.setMode('ride'); this._bgToFree();
    this.walker.place(inf.S * 0.45, dz, inf.S > 0 ? Math.PI / 2 : -Math.PI / 2);
    this.walker.yaw = -inf.S * -Math.PI / 2 * 0 + (inf.S > 0 ? Math.PI / 2 : -Math.PI / 2) * -1;
    svc.ato = true; svc.autoDoors = true; svc.dwellT = Math.max(svc.dwellT, svc.stop.dwellS - 5);
    this.shuttle.state = 'none'; this.crowd.clear(); this.scene.fog.density = 0.026;
    this.hud.toast('All aboard. N: alight at next stop. Walk to the front cab and press E to drive.', 'info', 5);
  }
  _alight() {
    const idx = this.svc.idx; this.alightNext = false;
    const doorZ = this._nearestDoorZ();   // walker still in train-local space here
    this.mode = 'explore'; this.ctxKind = 'station'; this.hud.setMode('explore'); this._bgToShuttle();
    this.exploreIdx = idx; this.shuttle.idx = idx; this.shuttle.state = 'dwell'; this.shuttle.streamed = false; this.scene.fog.density = 0.006;
    const view = this._ensureStation(idx, true);
    this.walker.heightFn = null; this.walker.headroomFn = null; this.walker.setWorld(view.zones, view.obstacles); this.walker.eye = 1.52; this.walker.radius = 0.3; this.activeStation = view;
    const inf = view.info;
    this.walker.place(inf.xe + inf.S * 0.9, this._trainCentreZl() + doorZ, -inf.S * Math.PI / 2); this.look.yaw = this.walker.yaw; this.look.pitch = 0;
    this.svc.schedule = null; this.svc.ato = true; this.svc.autoDoors = true;
    this.hud.toast('Welcome to ' + this.svc.station.name, 'info', 3);
  }
  // ------------------------------------------------------------------ next-train indicators
  _fmtEta(sec) { return sec == null ? '-' : sec === 0 ? 'In station' : sec <= 20 ? 'Due' : Math.ceil(sec / 60) + ' min'; }
  /** seconds until a shuttle train is standing in the platform (0 = it is, null = unknown). One countdown: it starts when the previous train leaves, runs through the recycle
   *  and the approach, and never steps up (the boards and the HUD both read it). */
  _shuttleEta(sh, svc) {
    if (sh.state === 'dwell') return 0;
    if (sh.state === 'arriving') return Math.max(1, Math.max(0, svc.distToStop) / Math.max(svc.train.v, 4), ARRIVE_S - (sh.arrT || 0));
    if (sh.state === 'wait' || sh.state === 'leaving') return Math.max(0, sh.timer || 0) + ARRIVE_S;
    return null;
  }
  /** The next train due at station `id` on a circle: {eta, unit} - eta in seconds until it stands in the platform (0 = it is), unit its number. It comes from the roster
   *  (fleet.js), so every board agrees and a countdown only falls; at the station you stand in, while a train is arriving or in the platform, the real train is the answer. */
  _lineDue(line, id) {
    const rec = this.tracks[line], f = this.fleet; if (!rec || !rec.svc || !f) return null;
    const k = rec.track.stops.findIndex((x) => x.station === id); if (k < 0) return null;
    if (this.mode === 'explore' && this.track.stops[this.exploreIdx] && this.track.stops[this.exploreIdx].station === id) {   // the station you stand in
      const sh = rec === this.tracks[this.line] ? this.shuttle : rec.sh;
      if (sh && (sh.state === 'dwell' || sh.state === 'arriving')) return { eta: this._shuttleEta(sh, rec.svc), unit: rec.unit };
      if (sh && (sh.state === 'wait' || sh.state === 'leaving')) return this._nextDue(line, k);   // (never the unit that has just left)
    }
    const u = f.upcoming(line, k, 1)[0]; return u ? { eta: u.inStation ? 0 : u.eta, unit: u.unit } : null;
  }
  _updateIndicators() {
    for (const v of this.stationViews.values()) {
      if (!v.indicators || !v.indicators.length) continue; const id = v.station.id;
      for (const ind of v.indicators) {
        const rows = ind.lines.map((l) => { const d = this._lineDue(l, id); return { line: l, name: l === 'outer' ? 'OUTER' : 'INNER', sub: l === 'outer' ? 'clockwise' : 'anticlockwise', eta: this._fmtEta(d ? d.eta : null), unit: d && d.unit != null ? d.unit : null }; });
        const key = rows.map((r) => r.eta + '/' + r.unit).join('|'); if (key === ind.key) continue; ind.key = key; ind.draw(rows);
      }
    }
  }
  /** where the other circle's train docks relative to the platforms (primary hall frame): the platform + edge nearest its track */
  _bgPlat() {
    const v = this.activeStation; if (!v || !v.info.hall || !v.anchors.hallPlat) return null; const ox = v.info.otherTrackX; let best = null;
    for (const pl of v.anchors.hallPlat) for (const e of [pl.x0, pl.x1]) { const d = Math.abs(e - ox); if (d < 2.4 && (!best || d < best.d)) best = { pl, edge: e, d }; }
    return best;
  }
  /** side-platform stations: the other platform is across the tracks - take the passage under them (fade + teleport) */
  _crossPlatform() {
    const v = this.activeStation, w = this.walker; if (!v || !v.info.hall || this.mode !== 'explore') return;
    const P = v.anchors.hallPlat || [], cur = P.find((p) => w.x >= p.x0 - 0.2 && w.x <= p.x1 + 0.2), bp = this._bgPlat();
    const tgt = (bp && cur !== bp.pl) ? bp.pl : (P.find((p) => p !== cur && !(bp && p === bp.pl)) || P.find((p) => p !== cur));
    if (!tgt || tgt === cur) { this.hud.toast('This is an island platform: just walk across it to the other train.', 'info', 3); return; }
    return this._teleport(() => { w.place((tgt.x0 + tgt.x1) / 2, w.z, w.yaw); w.y = v.info.PY; this.hud.toast('You cross to the other platform.', 'info', 2.5); });
  }
  /** step onto the other circle's train: it becomes the player's train (the one just left carries on as the other circle) */
  async _boardOther() {
    const bg = this.bg; if (this.fadeLock || !bg || bg.svc.phase !== 'station') return;
    this.fadeLock = true; this.hud.setFade(true);
    await new Promise((r) => setTimeout(r, 450));
    try {
      const old = this.tracks[this.line], nw = bg;
      old.svc.listeners = []; nw.svc.listeners = [];
      this.line = nw.line; this.track = nw.track; this.schedule = nw.schedule; this.svc = nw.svc; this.trainView = nw.view; this.layouts = nw.layouts; this.sel.line = nw.line;
      nw.mode = 'player'; nw.sh = { state: 'none', timer: 0, t: 0 }; nw.dock = null; nw.svc.on((t, d) => this._onSvc(t, d));
      this.bg = old; old.mode = 'free'; old.sh = { state: 'free', timer: 0, t: 0 }; old.dock = null; old.view.root.visible = true; this._wireBg(old);
      old.svc.ato = true; old.svc.autoDoors = true; old.svc.schedule = old.schedule; old.svc.t0 = old.svc.t - old.schedule.arr[old.svc.idx] + (old.svc.phase === 'station' ? old.svc.dwellT : 0);
      nw.svc.schedule = nw.schedule; nw.svc.t0 = nw.svc.t - nw.schedule.arr[nw.svc.idx] + nw.svc.dwellT; nw.view.root.visible = true;
      this._applyTrack(); this.crowd.clear(); this.crowdFor = null;   // (each train keeps its own riders: nothing to clear in the saloons)
      const i = nw.svc.idx, view = await this._prepare(i);
      this.activeStation = view; this.ctxKind = 'station'; this.exploreIdx = i; this.shuttle.state = 'none';
      const inf = view.info, w = this.walker; w.setWorld(view.zones, view.obstacles); w.heightFn = null; w.headroomFn = null; w.eye = 1.52; w.radius = 0.3;
      w.place(inf.xe + inf.S * 0.9, this._trainCentreZl() + this.doorZ[1], 0);
      this._boardTrain();
    } finally { this.hud.setFade(false); this.fadeLock = false; }
  }
  _stepOut() { this._setupTrainWalker(); this.walker.place(0, this.doorZ[0], 0); this._alight(); }
  _takeCab() {
    this.mode = 'drive'; this.ctxKind = 'train'; this.hud.setMode('drive');
    const svc = this.svc; svc.ato = false; svc.lever = 0; svc.autoDoors = svc.diff.autoDoors; svc.schedule = this.schedule;
    svc.t0 = svc.t - this.schedule.arr[svc.idx] + (svc.phase === 'station' ? svc.dwellT : 0);
    this.look.yaw = 0; this.look.pitch = -0.05; this.hud.toast('You are driving. Good luck!', 'info', 3);
  }

  // ------------------------------------------------------------------ stations in scene
  /** loads (once) the hall GLB for a station; resolves to the template or null */
  _loadHall(id) {
    if (this.halls.has(id)) return Promise.resolve(this.halls.get(id).tpl);
    if (this.hallFailed.has(id) || !this.hallIndex || !this.hallIndex.stations[id]) return Promise.resolve(null);
    if (this.hallLoading.has(id)) return this.hallLoading.get(id);
    const p = Promise.all([loadGLB(this.THREE, this.GLTFLoader, this.url('models/' + this.hallIndex.stations[id].hall)), this._advertAtlas()]).then(([tpl, ads]) => { try { const hi = this.hallIndex.stations[id]; fixHallSigns(tpl, { ...hi, name: (this.stations[this.stationIdx.get(id)] || {}).name }); applyAdverts(tpl, ads.portrait, id); frontFaceSigns(tpl, /^route_map_panel$/); stripIslandFurniture(this.THREE, tpl, hi); stripBenchBacks(this.THREE, tpl, hi); try { rebuildBenches(this.THREE, tpl, hi); } catch (e) { console.warn('[sim] benches', e && e.message); } lightenFence(this.THREE, tpl); tpl.userData.wallX = measureHallWalls(tpl); trackWallAdverts(this.THREE, tpl, hi, ads, id); this.advertAtlases = ads; cutStairHoles(this.THREE, tpl, hi); } catch (e) { console.warn('[sim] hall prepare', e); } return applyHallLightmap(this.THREE, tpl, this.hallIndex.stations[id], (f) => this.url('models/' + f)).catch((e) => console.warn('[sim] hall lightmap', id, e && e.message)).then(() => { this.halls.set(id, { tpl, t: this.time }); this.hallLoading.delete(id); this._evictHalls(id); return tpl; }); })
      .catch((e) => { console.warn('[sim] hall load failed', id, e && e.message); this.hallFailed.add(id); this.hallLoading.delete(id); return null; });
    this.hallLoading.set(id, p); return p;
  }
  /** the shared advert atlases, loaded once: { portrait, landscape, cards }, any null if it fails (portrait: the baked placeholder posters stay) */
  _advertAtlas() {
    const one = (f) => loadAdvertAtlas(this.THREE, this.url('models/' + f)).catch((e) => { console.warn('[sim] advert atlas missing', f, e && e.message); return null; });
    if (!this.advertAtlasP) this.advertAtlasP = Promise.all([one('adverts.jpg'), one('adverts_land.jpg'), one('adverts_cards.jpg')]).then(([portrait, landscape, cards]) => ({ portrait, landscape, cards }));
    return this.advertAtlasP;
  }
  _evictHalls(keep) {
    const inUse = new Set([keep, ...[...this.stationViews.values()].map((v) => v.station.id)]);
    const ids = [...this.halls.keys()].filter((id) => !inUse.has(id));
    while (this.halls.size > 5 && ids.length) { const id = ids.shift(); disposeTemplate(this.halls.get(id).tpl); this.halls.delete(id); }
  }
  async _prepare(stopIdx) {
    const id = this.track.stops[stopIdx].station; await this._loadHall(id); return this._ensureStation(stopIdx, true);
  }
  _ensureStation(stopIdx, force = false) {
    let v = this.stationViews.get(stopIdx);
    if (v) return v;
    const THREE = this.THREE, stop = this.track.stops[stopIdx];
    const si = this.stationIdx.get(stop.station); const station = this.stations[si];
    const lay = this.layouts && this.layouts[stopIdx];
    let hall = null;
    if (lay && this.hallIndex && !this.hallFailed.has(stop.station)) {
      const ent = this.halls.get(stop.station);
      if (ent) hall = { tpl: ent.tpl, layout: lay, info: this.hallIndex.stations[stop.station], hints: lookHints(this.looks.get(stop.station)) };
      else if (!force) { this._loadHall(stop.station); return null; }
    }
    const side = lay ? lay.S : this.svc.sideOf[stopIdx];
    v = buildStation(THREE, { station, stop, side, lineKey: this.line, trainLen: this.trainLen, idx: si, kit: this.kit, vault: this.vaultTpl, low: this.quality === 'low', hall, adverts: this.advertAtlases || null });
    placeStation(THREE, v, stop); v.stopIdx = stopIdx; v.station = station;
    this._decorateStation(v);
    this.scene.add(v.group); this.stationViews.set(stopIdx, v);
    return v;
  }

  _decorateStation(v) {
    // waiting passengers on the platform, density by station
    const inf = v.info, rng = mulberry32(inf.PL * 13 + v.stopIdx);
    const n = Math.round(10 + rng() * 22);
    v.crowdRect = { x0: Math.min(inf.xe, inf.xo) + 0.5 * Math.sign(1), x1: Math.max(inf.xe, inf.xo) - 0.3, z0: -inf.PL + 2, z1: inf.PL - 1 };
    // keep clear of the platform edge strip
    const edge = 1.0; const lo = Math.min(inf.xe, inf.xo), hi = Math.max(inf.xe, inf.xo);
    v.crowdRect.x0 = inf.S > 0 ? inf.xe + edge : inf.xo + 0.4; v.crowdRect.x1 = inf.S > 0 ? inf.xo - 0.4 : inf.xe - edge;
    v.crowdN = Math.round(n * (v.info.hall && this.looks ? lookHints(this.looks.get(v.station.id)).crowd : 1));
    if (v.info.hall) { const pl = v.anchors.hallPlat.find((q) => q.x0 === Math.min(inf.xe, inf.xo) || Math.abs((inf.S > 0 ? q.x0 : q.x1) - inf.xe) < 0.05) || v.anchors.hallPlat[0]; v.ownPlat = pl; v.crowdRect = { x0: pl.x0 + 0.6, x1: pl.x1 - 0.6, z0: -20, z1: 20 }; if (inf.S > 0) v.crowdRect.x0 = pl.x0 + 1.0; else v.crowdRect.x1 = pl.x1 - 1.0; }
    // kit pieces (benches etc.) are procedural; kit used for the signal head
  }

  _manageStations() {
    const L = this.track.length, s = this.svc.train.s;
    this.track.stops.forEach((st, i) => {
      let d = wrapL(st.sc - s + L / 2, L) - L / 2; // signed distance ahead to station centre
      const near = d > -330 && d < 460;
      const v = this.stationViews.get(i);
      if (near && !v) this._ensureStation(i);
      else if (!near && v && !(this.mode === 'explore' && i === this.exploreIdx)) { this.scene.remove(v.group); v.dispose(); this.stationViews.delete(i); if (v.crowdOn) {} }
    });
    // crowd: only for the nearest displayed station
    let cur = null, bd = 1e9;
    for (const [i, v] of this.stationViews) { const st = this.track.stops[i]; const d = Math.abs(wrapL(st.sc - s + L / 2, L) - L / 2); if (d < bd) { bd = d; cur = v; } }
    if (this.mode === 'explore' && this.stationViews.get(this.exploreIdx)) { cur = this.stationViews.get(this.exploreIdx); bd = 0; }   // on foot: the crowd belongs to YOUR platform, not to wherever the (hidden) train has wandered
    if (cur !== this.crowdFor && bd < 300) {
      this.crowd.clear(); this.crowdFor = cur;
      if (cur) {
        const inf = cur.info; const g = cur.group;
        this.crowd.group.position.copy(g.position); this.crowd.group.rotation.copy(g.rotation);
        if (this.crowd.setWorld) this.crowd.setWorld(cur.zones, cur.obstacles.filter((o) => o.tall || Math.abs(o.y - cur.info.PY) < 1.2));
        if (this.crowd.setSite) this.crowd.setSite(this._site(cur));
        // a crowd of its own for every station and every visit (people review 1: one seed gave Buchanan Street and St Enoch the same ten people)
        { const nm = String(inf.name || inf.id || ''); let h = 2166136261; for (let i = 0; i < nm.length; i++) h = Math.imul(h ^ nm.charCodeAt(i), 16777619); this._visits = (this._visits || 0) + 1; this.crowd.rng = mulberry32((h ^ (this._visits * 40503)) >>> 0); }
        // three quarters of the platform's people are already waiting; the rest come down the stairs while you watch (_arrivals)
        this.crowd.populate(this.crowd.setSite ? Math.round(cur.crowdN * 0.75) : cur.crowdN, cur.crowdRect, inf.PY, cur.obstacles.filter((o) => !o.tall && o.y === inf.PY).concat(cur.crowdAvoid || []));
        this._arr = { t: 2 + Math.random() * 5 };
      }
    }
  }

  /** what the platform's crowd is told about it (people.js setSite): the edge, the wall behind (none on an island), where the doors stop, the ways in, the indicator */
  _site(v) {
    const inf = v.info, pl = v.ownPlat, zc = this._stopCentreZl(), back = pl ? (inf.S > 0 ? pl.x1 : pl.x0) : inf.xo;
    return { edgeX: inf.xe, S: inf.S, backX: inf.island ? null : back, doors: this.doorZ.map((d) => zc + d), entrances: this._exitPoints(v),
      board: inf.hall && v.indicators && v.indicators.length ? { x: pl ? (pl.x0 + pl.x1) / 2 : (inf.xe + inf.xo) / 2, y: inf.PY + 2.75, zs: [-5.5, 5.5] } : null, trainZ: null, fromZ: 0, due: 0 };
  }
  /** the stairs behind a way in / out of the platform: { down: route from the landing to the platform, up: the same the other way, yAt(x, z): the height of the tread, rect } or null */
  _stairRoute(v, ex) {
    const pt = (v.anchors.portals || []).find((q) => q.stair && Math.abs(q.x - ex.x) < 0.05 && Math.abs(q.z - ex.z) < 0.05); if (!pt) return null;
    const st = pt.stair, PY = v.info.PY, xc = (st.x0 + st.x1) / 2, r = v.zones.find((z) => z.name === 'stairs' && xc > z.x0 && xc < z.x1 && z.z0 >= st.z0 - 0.01 && z.z1 <= st.z1 + 0.01); if (!r) return null;
    const up = r.y1 > r.y0, zFoot = up ? r.z0 : r.z1, zTop = up ? r.z1 : r.z0, yTop = Math.max(r.y0, r.y1), dir = Math.sign(zTop - zFoot);
    const yAt = (x, z) => { const t = (z - zFoot) / (zTop - zFoot); return t <= 0 ? PY : PY + (yTop - PY) * Math.min(1, t); };
    const top = { x: xc, z: zTop + dir * 0.7 }, xd = xc - dir * 0.29, xu = xc + dir * 0.29;   // each keeps to their own left of the flight, so people going up and coming down pass
    return { yAt, rect: st, down: [{ x: xd, z: top.z, stair: true }, { x: xd, z: zFoot - dir * 0.1, stair: true, speed: 0.62 }, { x: xd, z: zFoot - dir * 1.0, stair: true, speed: 0.9 }], out: { x: xu, z: zFoot - dir * 1.0 }, up: [{ x: xu, z: zFoot - dir * 0.1, stair: true, rail: true, speed: 0.8 }, { x: xu, z: top.z, stair: true, rail: true, speed: 0.55 }] };
  }
  /** People come on to the platform a few at a time, down the stairs, find a place to wait and stand there until a train comes (people.js arrive). The rate keeps the
   *  platform near its usual number between trains; nobody is conjured on the platform itself. */
  _arrivals(dt) {
    const v = this.crowdFor, c = this.crowd; if (!v || !c.arrive || !c.site || this.mode === 'street') return;
    const A = this._arr || (this._arr = { t: 3 }); A.t -= dt; if (A.t > 0) return;
    const want = v.crowdN, mean = Math.max(2.5, Math.min(10, 70 / Math.max(4, want)));
    A.t = 0.8 - Math.log(1 - Math.random() * 0.999) * mean;
    const X = this._xch; if (X && X.state === 'open') return;   // (doors open: the last-second boarders are _exchange's)
    if (c.people.filter((q) => !q.static && (q.mode !== 'go' || q.arriving)).length >= want) return;
    const exits = this._exitPoints(v), ex = exits[Math.floor(Math.random() * exits.length)], st = this._stairRoute(v, ex), w = this.walker, late = c.site.due > 0.5 ? 1 : Math.random() ** 2 * 0.5;
    if (st) { if (this.mode === 'explore' && w.x > st.rect.x0 - 0.3 && w.x < st.rect.x1 + 0.3 && w.z > st.rect.z0 - 1.5 && w.z < st.rect.z1 + 1.5) return; c.arrive(v.crowdRect, v.info.PY, { route: st.down, yAt: st.yAt, late }); }   // (not while the player is on those stairs)
    else { const f = c._toFloor(ex.x, ex.z, 0.3); if (this.mode === 'explore' && Math.hypot(w.x - f.x, w.z - f.z) < 7) return; c.arrive(v.crowdRect, v.info.PY, { from: f, late, speed: 1.1 }); }
  }

  _makeSignal() {
    const THREE = this.THREE, g = new THREE.Group();
    if (this.sigWallTpl) {   // A3 rev 6: wall-mounted two-aspect signal (lamp_red / lamp_green own emissive materials, lenses face +Z)
      const c = this.sigWallTpl.clone(true); g.add(c); const lamps = {};
      c.traverse((o) => { if (o.isMesh && /^lamp_(red|green)$/.test(o.name)) { o.material = o.material.clone(); lamps[o.name] = o.material; } });
      const setLamp = (m, on, hex) => { if (!m) return; m.color.setHex(0x060606); m.map = null; if (m.emissive) m.emissive.setHex(on ? hex : 0x000000); m.emissiveIntensity = on ? 1.1 : 0; m.needsUpdate = true; m.toneMapped = true; };
      this.sigSet = (green) => { setLamp(lamps.lamp_red, !green, 0xff2a14); setLamp(lamps.lamp_green, green, 0x25ff62); };
      this.sigSet(false); this.sigWall = true;
      if (this.boardsTpl) { const b = this.boardsTpl.getObjectByName('board_speed'); if (b) { this.speedBoard = b.clone(true); this.speedBoard.visible = false; this.scene.add(this.speedBoard); } }
      return { group: g };
    }
    const head = this.kit && this.kit.getObjectByName('signal_head');
    if (head) {
      const c = head.clone(true); g.add(c);
      const lamps = {};
      c.traverse((o) => { if (o.isMesh && o.material && /^button_(red|green|amber)$/.test(o.material.name)) { o.material = o.material.clone(); lamps[o.material.name] = o.material; } });
      this.sigSet = (green) => { if (lamps.button_red) lamps.button_red.emissiveIntensity = green ? 0.04 : 2.2; if (lamps.button_green) lamps.button_green.emissiveIntensity = green ? 2.2 : 0.04; if (lamps.button_amber) lamps.button_amber.emissiveIntensity = 0.04; };
      this.sigSet(false);
      return { group: g };
    }
    const post = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 2.6, 8), new THREE.MeshLambertMaterial({ color: 0x222428 })); post.position.y = 1.3; g.add(post);
    const box = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.8, 0.2), new THREE.MeshLambertMaterial({ color: 0x15171a })); box.position.set(0, 2.4, 0); g.add(box);
    const red = new THREE.Mesh(new THREE.SphereGeometry(0.11, 12, 8), new THREE.MeshBasicMaterial({ color: 0xff2a1a })); red.position.set(0, 2.58, -0.11);
    const green = new THREE.Mesh(new THREE.SphereGeometry(0.11, 12, 8), new THREE.MeshBasicMaterial({ color: 0x23ff6a })); green.position.set(0, 2.24, -0.11);
    g.add(red, green);
    this.sigSet = (gr) => { red.visible = !gr; green.visible = gr; };
    return { group: g };
  }

  // ------------------------------------------------------------------ input
  _bindInput() {
    const canvas = this.canvas;
    this._kd = (e) => this._key(e, true); this._ku = (e) => this._key(e, false);
    addEventListener('keydown', this._kd, true); addEventListener('keyup', this._ku, true);
    addEventListener('blur', this._blur = () => { this.keys.clear(); });   // no stuck movement keys after alt-tab
    let drag = null;
    this._pd = (e) => { if (e.pointerType === 'mouse' && e.button !== 0) return; drag = { id: e.pointerId, x: e.clientX, y: e.clientY }; try { canvas.setPointerCapture(e.pointerId); } catch (_) {} this.audio.start();
      if (e.pointerType === 'mouse' && !this._modalOpen && !this.paused && document.pointerLockElement !== canvas) this._requestLock(); };
    this._pm = (e) => {
      if (this._forceLock || document.pointerLockElement === canvas) { this._lookDelta(e.movementX || 0, e.movementY || 0); return; }
      if (!drag || e.pointerId !== drag.id) return; this._lookDelta(e.clientX - drag.x, e.clientY - drag.y); drag.x = e.clientX; drag.y = e.clientY;   // drag-to-look fallback (no pointer lock / denied / touch)
    };
    this._pu = (e) => { if (drag && e.pointerId === drag.id) drag = null; };
    canvas.addEventListener('pointerdown', this._pd); canvas.addEventListener('pointermove', this._pm);
    canvas.addEventListener('pointerup', this._pu); canvas.addEventListener('pointercancel', this._pu);
    canvas.style.touchAction = 'none';
    this.zoom = 1; this._wh = (e) => { if (this._modalOpen) return; e.preventDefault(); this.zoom = clamp(this.zoom * Math.exp(-e.deltaY * 0.0015), 1, 5); };   // mouse wheel: zoom in (up to 5x) and back out
    canvas.addEventListener('wheel', this._wh, { passive: false });
    this._plc = () => { this._locked = document.pointerLockElement === canvas; this._hintT = this._locked ? 2.5 : 4; };
    this._ple = () => { this._lockDenied = true; this._locked = false; };
    document.addEventListener('pointerlockchange', this._plc); document.addEventListener('pointerlockerror', this._ple);
    this._mkHint();
  }
  _requestLock() {
    const c = this.canvas; if (!c.requestPointerLock || this._lockDenied > 2) return;
    try { const r = c.requestPointerLock(); if (r && r.catch) r.catch(() => { this._lockDenied = (this._lockDenied || 0) + 1; }); } catch (_) { this._lockDenied = (this._lockDenied || 0) + 1; }
  }
  _releaseLock() { try { if (document.pointerLockElement === this.canvas) document.exitPointerLock(); } catch (_) {} }
  _mkHint() {
    if (this._hintEl || !this.hud) return; const h = document.createElement('div'); h.className = 'gs-hint';
    h.style.cssText = 'position:absolute;top:10px;left:50%;transform:translateX(-50%);padding:5px 12px;border-radius:999px;background:rgba(18,24,34,.72);color:#dfe8f2;font:12px/1.3 system-ui,sans-serif;pointer-events:none;opacity:0;transition:opacity .4s;white-space:nowrap;max-width:90vw;overflow:hidden;text-overflow:ellipsis';
    this.hud.root.appendChild(h); this._hintEl = h; this._hintT = 8;
  }
  _updateHint(dt) {
    const h = this._hintEl; if (!h) return;
    const fine = typeof matchMedia === 'function' && matchMedia('(pointer: fine)').matches && !matchMedia('(pointer: coarse)').matches;
    this._hintT = Math.max(0, (this._hintT || 0) - dt);
    const show = fine && this.mode && !this._modalOpen && this._hintT > 0 && !this._lockDenied;
    h.textContent = this._locked ? 'Esc to release the mouse' : 'Click to look with the mouse - Esc to release';
    h.style.opacity = show ? '0.85' : '0';
  }
  _lookDelta(dx, dy) {
    if (this._modalOpen) return;
    const ms = this.mouse || { sens: 1, invertY: false };
    const k = 0.0042 * ms.sens / (this.zoom || 1); this.look.yaw -= dx * k; this.look.pitch = clamp(this.look.pitch - dy * k * (ms.invertY ? -1 : 1), -1.2, 1.2);
    if (this.mode === 'drive') { this.look.yaw = clamp(this.look.yaw, -2.2, 2.2); this.look.pitch = clamp(this.look.pitch, -0.7, 0.7); }
    this._lookT = this.time;
  }
  _key(e, down) {
    if (this.disposed) return;
    const k = e.key, code = e.code;
    if (e.target && /^(INPUT|SELECT|TEXTAREA)$/.test(e.target.tagName)) return;
    if (down && e.repeat && !/^Arrow/.test(k)) { if (this.mode) e.preventDefault(); return; }
    const kk = k.length === 1 ? k.toLowerCase() : k;
    if (down) this.audio.start();
    if (!down) { this.keys.delete(kk); if (kk === 'x' || kk === 'Backspace') this.svc && this.svc.setEmergency(false); if (kk === 'r' && this.svc) this.svc.setReverse(false); return; }
    this.keys.add(kk);
    if (kk === 'Escape') { if (this.hud.modalOpen) { if (this.hud.modalKind !== 'start') this.hud.closeModal(); } else this.openMenu('menu'); e.preventDefault(); return; }
    if (this.hud.modalOpen) { if (kk === 'h' && this.hud.modalKind === 'help') this.hud.closeModal(); return; }
    let used = true;
    if (kk === 'h' || kk === '?') this.openHelp();
    else if (kk === 'm') this.action('mute');
    else if (kk === 'l') this.hud.toggleLog();
    else if (kk === 'e' || kk === 'Enter') this.interact();
    else if (kk === 'c' && this.mode !== 'drive' && this.mode !== 'street') this._toggleSit();
    else if (this.mode === 'drive') {
      const s = this.svc;
      if (kk === 'w' || kk === 'ArrowUp') s.stepLever(1);
      else if (kk === 's' || kk === 'ArrowDown') s.stepLever(-1);
      else if (kk === 'x' || kk === 'Backspace') s.setEmergency(true);
      else if (kk === ' ') s.vigilanceReset();
      else if (kk === 'o') { s.openDoors(); }
      else if (kk === 'p') s.closeDoors();
      else if (kk === ',') s.selectDoorSide(-1);
      else if (kk === '.') s.selectDoorSide(1);
      else if (kk === 'a') s.setAto(!s.ato);
      else if (kk === 'r') s.setReverse(true);
      else if (kk === 'c') { this.look.yaw = 0; this.look.pitch = -0.05; }
      else used = /^Arrow/.test(kk);
    } else if (this.mode === 'ride') {
      if (kk === 'n') { this.alightNext = !this.alightNext; this.hud.toast(this.alightNext ? 'You will get off at ' + this.svc.station.name : 'Staying on board', 'info'); }
      else used = /^(w|a|s|d|Shift|Arrow.*)$/.test(kk);
    } else if (this.mode === 'explore' && kk === 'x') { this._crossPlatform(); used = true; }
    else used = /^(w|a|s|d|Shift|Arrow.*| )$/.test(kk);
    if (used) e.preventDefault();
  }

  action(a, el) {
    this.audio.start();
    const s = this.svc;
    if (a.startsWith('mode:')) { this.sel.mode = a.slice(5); this._menuSync(); return; }
    if (a.startsWith('line:')) { this.sel.line = a.slice(5); this._menuSync(); return; }
    if (a.startsWith('diff:')) { this.sel.diff = a.slice(5); this._menuSync(); return; }
    if (a === 'sens:-' || a === 'sens:+') { this.mouse.sens = Math.min(3, Math.max(0.3, +(this.mouse.sens * (a === 'sens:+' ? 1.25 : 0.8)).toFixed(2))); this._saveMouse(); const el2 = this.hud.panel.querySelector('#gs-sens'); if (el2) el2.textContent = this.mouse.sens.toFixed(1) + 'x'; return; }
    if (a === 'invy') { this.mouse.invertY = !this.mouse.invertY; this._saveMouse(); const bt = this.hud.panel.querySelector('[data-a="invy"]'); if (bt) { bt.textContent = 'Invert Y: ' + (this.mouse.invertY ? 'on' : 'off'); bt.classList.toggle('on', this.mouse.invertY); } return; }
    switch (a) {
      case 'menu': this.hud.modalOpen ? this.hud.closeModal() : this.openMenu('menu'); break;
      case 'help': this.openHelp(); break;
      case 'closemodal': this.hud.closeModal(); break;
      case 'mute': this.audio.setMuted(!this.audio.muted); this.hud.setMute(this.audio.muted); break;
      case 'log': this.hud.toggleLog(); break;
      case 'go': { const st = this.panelEl('#gs-st'); if (st) this.sel.station = st.value; this.go(this.sel); break; }
      case 'resume': this.hud.closeModal(); break;
      case 'exit': this.hud.closeModal(); try { this.ctx.onExit && this.ctx.onExit(); } catch (e) { console.error(e); } break;
      case 'sideL': s.selectDoorSide(-1); break;
      case 'sideR': s.selectDoorSide(1); break;
      case 'open': s.openDoors(); break;
      case 'close': s.closeDoors(); break;
      case 'ato': s.setAto(!s.ato); break;
      case 'rev': s.setReverse(!s.reversing); break;
      case 'eb': s.setEmergency(true); setTimeout(() => s.setEmergency(false), 1500); break;
      case 'vig': s.vigilanceReset(); break;
      case 'interact': this.interact(); break;
      case 'alight': this.alightNext = !this.alightNext; this.hud.toast(this.alightNext ? 'You will get off at ' + this.svc.station.name : 'Staying on board', 'info'); break;
    }
  }
  panelEl(sel) { return this.hud.panel.querySelector(sel); }

  openHelp() { this.hud.openModal(HELP_HTML, 'help'); }
  openMenu(kind) {
    const st = this.sel;
    const opts = this.stations.map((s) => `<option value="${s.id}" ${s.id === st.station ? 'selected' : ''}>${s.order + 1}. ${s.name}</option>`).join('');
    const b = (a, label, on) => `<button data-a="${a}" class="${on ? 'on' : ''}">${label}</button>`;
    const html = `<h2>Glasgow Subway - Simulator</h2><div style="color:#9fb3c8;margin-bottom:6px">Ride as the driver, as a passenger, or explore the stations on foot.</div>
<h3>Mode</h3><div class="gs-row">${b('mode:drive', 'Drive the train', st.mode === 'drive')}${b('mode:ride', 'Ride (passenger)', st.mode === 'ride')}${b('mode:explore', 'Explore on foot', st.mode === 'explore')}</div>
<h3>Station</h3><select id="gs-st" aria-label="Station">${opts}</select>
<h3>Line</h3><div class="gs-row">${b('line:outer', 'Outer circle (clockwise)', st.line === 'outer')}${b('line:inner', 'Inner circle (anticlockwise)', st.line === 'inner')}</div>
<h3>Difficulty</h3><div class="gs-row">${b('diff:easy', 'Easy - assisted', st.diff === 'easy')}${b('diff:standard', 'Standard', st.diff === 'standard')}${b('diff:expert', 'Expert', st.diff === 'expert')}</div>
<h3>Mouse look</h3><div class="gs-row">${b('sens:-', 'Slower', false)}<span id="gs-sens" style="align-self:center;min-width:3.2em;text-align:center">${this.mouse.sens.toFixed(1)}x</span>${b('sens:+', 'Faster', false)}${b('invy', 'Invert Y: ' + (this.mouse.invertY ? 'on' : 'off'), this.mouse.invertY)}</div>
<h3>&nbsp;</h3><div class="gs-row">${b('go', 'Go', false).replace('<button', '<button style="background:#e8741a;color:#111;font-weight:700"')}${kind === 'menu' ? b('resume', 'Resume', false) : ''}${b('help', 'Controls', false)}${b('exit', 'Back to explorer', false)}</div>`;
    this.hud.openModal(html, kind);
  }
  /** C: crouch / sit. In the saloon, next to a free bench, sits on it facing across the aisle (eye ~1.13 m above the floor). */
  _toggleSit() {
    const w = this.walker;
    if (w.sit) { w.sit = false; if (this._seat) { w.x = this._seat * 0.45; this._seat = null; } return; }
    this._seat = null;
    if (this.ctxKind === 'train' && this.mode !== 'drive') {
      const sx = this._seatSide();
      if (sx) { this._seat = sx; w.x = sx * 0.74; this.look.yaw = sx * Math.PI / 2; this.look.pitch = 0; w.yaw = this.look.yaw; }
      else if (!this.doorZ.some((dz) => Math.abs(w.z - dz) < 1.0)) this.hud.toast('Those seats are taken', 'info', 2);
    }
    w.sit = true;
  }
  /** which bench the walker would sit on here: the side they stand on, or the other one if that seat is taken (+1 / -1); 0 by a door or with both taken */
  /** Headlights. three.js lights pass through walls, so the beam is shaped to what the bore lets through: it sits at the nose, aims along the track, reaches only
   *  as far as the driver can see round the curve, and inside a running tunnel the wide beam stops at the portal ahead while a narrow shaft - the cone the bore
   *  mouth subtends from the lamp - carries on into the station. (Before: a 40 degree, 90 m cone 12 m ahead of the cab lit the station through the tunnel wall.) */
  _headlight(track, sN, y, power) {
    const H = this.headlight, S = this.headShaft, L = track.length, P = this._hp || (this._hp = [{}, {}, {}]);
    const LAMP = -0.45;   // the lamp just ahead of the nose glass (clear of the windscreen pillars, which it blew out to white at -0.8) (sN + 0.6 put it 1.4 m ahead of the nose: the first metres of bore beside the cab sat behind it, unlit)
    track.pose(sN + LAMP, P[0]);
    // sightline: the furthest point of track whose chord from the lamp stays inside the bore (the arc's sagitta is greatest half way)
    let sight = 9;
    for (let d = 12; d <= 90; d += 3) {
      track.pose(sN + LAMP + d, P[1]); track.pose(sN + LAMP + d / 2, P[2]);
      if (Math.hypot(P[2].x - (P[0].x + P[1].x) / 2, P[2].y - (P[0].y + P[1].y) / 2, P[2].z - (P[0].z + P[1].z) / 2) > 1.1) break;
      sight = d;
    }
    track.pose(sN + LAMP + sight, P[1]);
    const dy = y - P[0].y;
    // distance to the next station hall ahead (0 = the nose is in one)
    let dp = 1e9;
    for (const sp of this._hallSpans || []) { const a = wrapL(sp[0] - sN, L), len = sp[1] - sp[0]; if (wrapL(sN - sp[0], L) < len) { dp = 0; break; } if (a < dp) dp = a; }
    const reach = Math.min(90, sight + 6);
    for (const l of [H, S]) { l.position.set(P[0].x, y, P[0].z); l.target.position.set(P[1].x, P[1].y + dy, P[1].z); }
    H.intensity = power; H.distance = dp > 0 ? Math.max(6, Math.min(reach, dp + 6)) : reach;
    const through = dp > 0 && dp < reach;
    S.intensity = through ? power : 0; S.distance = reach;
    if (through) S.angle = Math.max(0.03, Math.min(0.7, Math.atan2(1.9, dp)));
  }
  _seatSide() {
    const w = this.walker, tv = this.trainView; if (this.ctxKind !== 'train' || !tv || this.doorZ.some((dz) => Math.abs(w.z - dz) < 1.0)) return 0;
    const busy = (sx) => !!this.saloon && this.saloon.people.some((p) => p.state === 'sit' && p.obj && Math.sign(p.x) === sx && Math.abs(p.z + tv.carInfo[tv.cars.indexOf(p.parent)].zc - w.z) < 0.5);
    const first = w.x >= 0 ? 1 : -1; return !busy(first) ? first : !busy(-first) ? -first : 0;
  }
  _saveMouse() { try { localStorage.setItem('gs.mouse', JSON.stringify(this.mouse)); } catch (_) {} }
  _menuSync() { for (const bt of this.hud.panel.querySelectorAll('button[data-a]')) { const a = bt.dataset.a; const m = /^(mode|line|diff):(.*)/.exec(a); if (m) bt.classList.toggle('on', this.sel[m[1]] === m[2]); } }

  // ------------------------------------------------------------------ interaction
  interact() {
    if (this.walker.sit) this._toggleSit();
    const c = this.context;
    if (!c) return;
    if (c.kind === 'board') this._boardTrain();
    else if (c.kind === 'street') this.enterStreet();
    else if (c.kind === 'portal') this._toAccess(c.pt);
    else if (c.kind === 'platform') this._toPlatform();
    else if (c.kind === 'descend') this.leaveStreet();
    else if (c.kind === 'cab') this._takeCab();
    else if (c.kind === 'alight') this._alight();
    else if (c.kind === 'board2') this._boardOther();
    else if (c.kind === 'stepout') this._stepOut();
  }

  _computeContext() {
    const w = this.walker, svc = this.svc; this.context = null; let msg = '';
    if (this.mode === 'explore') {
      const v = this.activeStation, inf = v.info;
      if (svc.phase === 'station' && svc.doorsOpen) {
        const zc = this._trainCentreZl();
        const nearEdge = Math.abs(w.x - inf.xe) < 2.4 && Math.abs(w.y - inf.PY) < 0.5;
        const nearDoor = this.doorZ.some((dz) => Math.abs(w.z - (zc + dz)) < 1.6);
        if (nearEdge && nearDoor) { this.context = { kind: 'board' }; msg = '<kbd>E</kbd> Board the train'; }
        else if (nearEdge) msg = 'Walk to a door to board';
      }
      { const bg = this.bg, bp = this._bgPlat();
        if (!this.context && bg && bg.mode === 'shuttle' && bg.svc.phase === 'station' && bg.svc.doorsOpen && bp) {
          const zc = (bg.svc.train.s - this.trainLen / 2) - (bg.svc.targetU - bg.svc.stop.cabOff);
          const nearEdge = Math.abs(w.x - bp.edge) < 2.4 && w.x >= bp.pl.x0 - 0.1 && w.x <= bp.pl.x1 + 0.1 && Math.abs(w.y - inf.PY) < 0.5;
          const nearDoor = this.doorZ.some((dz) => Math.abs(w.z - (zc + dz)) < 1.6);
          const nm = bg.line === 'outer' ? 'outer circle (clockwise)' : 'inner circle (anticlockwise)';
          if (nearEdge && nearDoor) { this.context = { kind: 'board2' }; msg = `<kbd>E</kbd> Board the ${nm} train`; }
          else if (nearEdge) msg = `The ${nm} train is in: walk to a door`;
        } }
      if (inf.hall && !this.context) {
        for (const pt of (v.anchors.portals || [])) {
          const st = pt.stair, near = Math.hypot(w.x - pt.x, w.z - pt.z) < 1.7 && w.y < inf.PY + 0.5;
          const on = !!st && w.x > st.x0 - 0.05 && w.x < st.x1 + 0.05 && w.z > st.z0 - 0.05 && w.z < st.z1 + 0.05;     // on the flight (or its landing)
          if (on && (w.z - st.exitZ) * st.dir >= 0 && w.y > st.yTop - 0.3 && !this.fadeLock) this._toAccess(pt);       // reached the top: through to the ticket hall
          if (near || on) { this.context = { kind: 'portal', pt }; msg = on ? '<kbd>E</kbd> Go up to the ticket hall' : '<kbd>E</kbd> Take the stairs up to the ticket hall'; break; }
        }
        const ad = v.anchors.accessDoor;
        if (!this.context && ad && w.y < inf.PY + 0.6 && Math.hypot(w.x - ad.x, w.z - ad.z) < 1.8 && w.z < inf.rampZ0 + 2.4) { this.context = { kind: 'platform' }; msg = '<kbd>E</kbd> Go back down to the platform'; }
      }
      const a = v.anchors.exit;
      if (!this.context && Math.hypot(w.x - a.x, w.z - a.z) < 2.2 && w.y > a.y - 0.6) { this.context = { kind: 'street' }; msg = '<kbd>E</kbd> Go outside to the street'; }
      if (!this.context) {
        // facts caption
        for (const p of (v.anchors.panels || [])) if (Math.abs(w.z - p.z) < 3.2 && Math.abs(w.x - p.x) < 7 && w.y < inf.PY + 0.5) { msg = `<b>${p.title}</b> ${p.body.slice(0, 160)}`; break; }
        if (!msg) for (const p of (v.anchors.conPanels || [])) if (w.y > inf.Hc - 0.5 && Math.abs(w.z - (p.z + 4.8)) < 3.5 && w.x > inf.rc + 4) { msg = p.body.slice(0, 160); break; }
      }
      if (v.info.hall && v.anchors.hallPlat && v.anchors.hallPlat.length > 1 && !this.context && w.y < inf.PY + 0.5) msg = (msg ? msg + '  ' : '') + '<kbd>X</kbd> Cross to the other platform';
      if (!msg) { const sh = this.shuttle; if (sh.state === 'wait' || sh.state === 'leaving') msg = `Next train in ${fmtTime(this._shuttleEta(sh, svc))}`; else if (sh.state === 'arriving') msg = `Train approaching ${fmtDist(Math.max(0, svc.distToStop))}`; }
    } else if (this.mode === 'ride') {
      if (w.z < -(this.trainLen / 2 - 2.6)) { this.context = { kind: 'cab' }; msg = '<kbd>E</kbd> Take the driver\'s seat'; }
      else if (svc.phase === 'station' && svc.doorsOpen && (this.alightNext || true)) {
        const nearDoor = this.doorZ.some((dz) => Math.abs(w.z - dz) < 1.6) && Math.abs(w.x) > 0.45;
        if (nearDoor) { this.context = { kind: 'alight' }; msg = `<kbd>E</kbd> Step off at ${svc.station.name}`; }
        else msg = `${svc.station.name}: walk to an open door and press E to get off`;
      } else if (this.alightNext) msg = `Getting off at ${svc.station.name}`;
      if (w.sit) msg = (msg ? msg + '  ' : '') + '<kbd>C</kbd> Stand up'; else if (!this.context && this._seatSide()) msg = (msg ? msg + '  ' : '') + '<kbd>C</kbd> Sit down';
    } else if (this.mode === 'street') {
      const st = this.street; if (Math.hypot(w.x - st.stair.x, w.z - st.stair.z) < 4.2) { this.context = { kind: 'descend' }; msg = '<kbd>E</kbd> Take the stairs down to the platform'; }
      else msg = 'Walk back to the station entrance to go underground';
    }
    if (this.mode === 'drive' && svc.phase === 'station' && svc.doorsOpen && svc.train.v < 0.1) { this.context = { kind: 'stepout' }; msg = '<kbd>E</kbd> Step out onto the platform'; }
    this.hud.prompt(msg);
  }

  // ------------------------------------------------------------------ simulation tick
  tick(dt) {
    const svc = this.svc; if (!svc) return;
    this.time += dt; if (this.fleet) this.fleet.advance(dt);
    let n = Math.ceil(dt / 0.05); const h = dt / n;
    // someone in a doorway (passenger walking through an open door) holds the doors; resumes when clear
    { const w = this.walker; let obs = false;
      if (this.mode === 'ride' && this.ctxKind === 'train' && svc.phase === 'station' && (svc.doors.L > 0.02 || svc.doors.R > 0.02)) obs = Math.abs(w.x) > 0.8 && this.doorZ.some((dz) => Math.abs(w.z - dz) < 0.62);
      if (obs && !svc.doorObstructed && !svc.doors.cmdL && !svc.doors.cmdR) this.hud.toast('Doors held - something is in the doorway', 'warn', 2.5);
      svc.doorObstructed = obs; }
    { const bg = this.bg, run = bg && bg.svc && this.mode !== 'street' && !(bg.mode === 'shuttle' && (bg.sh.state === 'wait' || bg.sh.state === 'none'));
      for (let i = 0; i < n; i++) { svc.update(h); if (run) bg.svc.update(h); }
      if (this.mode === 'explore' && bg && bg.mode === 'shuttle') this._bgShuttle(dt); }
    // walker
    const w = this.walker;
    if (this.mode !== 'drive') {
      let fwd = 0, str = 0;
      if (this.keys.has('w')) fwd += 1; if (this.keys.has('s')) fwd -= 1; if (this.keys.has('d')) str += 1; if (this.keys.has('a')) str -= 1;
      if (this.hud.joy.x || this.hud.joy.y) { str += this.hud.joy.x; fwd -= this.hud.joy.y; }
      if (this.keys.has('ArrowLeft')) this.look.yaw += 1.8 * dt; if (this.keys.has('ArrowRight')) this.look.yaw -= 1.8 * dt;
      if (this.keys.has('ArrowUp') && this.mode !== 'drive') fwd += 1; if (this.keys.has('ArrowDown')) fwd -= 1;
      w.sprint = this.keys.has('Shift');
      if (w.sit && (fwd || str) && w.sitK > 0.9) this._toggleSit();
      w.yaw = this.look.yaw;
      if (this.mode === 'ride') {
        // walker lives in train-local space; moves with the train
        w.update(dt, clamp(fwd, -1, 1), clamp(str, -1, 1));
      } else w.update(dt, clamp(fwd, -1, 1), clamp(str, -1, 1));
    } else {
      if (this.keys.has('ArrowLeft')) this.look.yaw = clamp(this.look.yaw + 1.6 * dt, -2.2, 2.2);
      if (this.keys.has('ArrowRight')) this.look.yaw = clamp(this.look.yaw - 1.6 * dt, -2.2, 2.2);
    }
    // shuttle (explore): recycle trains
    if (this.mode === 'explore') this._shuttle(dt);
    this._exchange(dt); this._arrivals(dt);
    if (this.mode === 'ride' && this.alightNext === false) {}
    // approach announcements
    if (this.mode !== 'explore' && this.mode !== 'street' && svc.phase === 'run' && !this.annDone && svc.distToStop < 250) {
      this.annDone = true; this._announce(`Approaching ${svc.station.name}`);
    }
    if (this.mode === 'street' && this.street && this.street.crowd) this.street.crowd.update(dt, this.time, null, this.camera.position);
  }

  _shuttle(dt) {
    const sh = this.shuttle, svc = this.svc, rec = this.tracks[this.line];
    if (sh.state === 'wait' || sh.state === 'leaving') { const d = this._nextDue(this.line, sh.idx); sh.timer = d.eta - ARRIVE_S; sh.due = d.unit; }   // one countdown, the roster's: it only ever falls
    if (sh.state === 'leaving') {   // the train runs on into the bore and is only recycled once its tail is out of sight (never while it is still in the platform)
      sh.t += dt;
      if (this._tailPast(this.tracks[this.line], this.exploreIdx) > CLEAR_TAIL || sh.t > 70) { this.trainView.root.visible = false; sh.state = 'wait'; svc.train.v = 0; }
    } else if (sh.state === 'wait') {
      if (sh.timer <= 0) {
        this._setUnit(rec, sh.due); if (sh.runs) this._refillSaloon(this.trainView); sh.runs = (sh.runs || 0) + 1;
        svc.placeApproaching(sh.idx, 220, 9); svc.ato = true; svc.autoDoors = true; this.trainView.root.visible = true; sh.state = 'arriving'; sh.arrT = 0; svc._autoOpened = false; svc._autoClosed = false;
      }
    } else if (sh.state === 'arriving') sh.arrT = (sh.arrT || 0) + dt;
    // platform people queue at the doors while the train arrives, then board when the doors open
    if (sh.state === 'arriving' && !sh.queued && this.activeStation && this.crowdFor && this.crowd.queue) {   // (crowdFor: the platform is populated - a queue of nobody would still use up this train)
      sh.queued = true; const v = this.activeStation, inf = v.info, zc = this._stopCentreZl(), slots = [];
      for (let i = 0; i < this.doorZ.length; i++) for (const o of [-0.55, 0.55]) slots.push({ x: inf.xe + inf.S * (0.75 + 0.1 * (i % 2)), z: zc + this.doorZ[i] + o, yaw: inf.S > 0 ? Math.PI / 2 : -Math.PI / 2 });
      const here = this.crowd.people.filter((q) => !q.static && q.obj && q.mode !== 'go').length;   // most of the people waiting are waiting for THIS train
      this.crowd.queue(Math.min(this.quality === 'low' ? 4 : 12, Math.round(here * 0.7)), slots);
    }
    if (sh.state === 'wait' || sh.state === 'none') sh.queued = false;
  }
  fastForward(sec, step = 0.1) { for (let t = 0; t < sec; t += step) this.tick(step); }

  // ------------------------------------------------------------------ rendering
  async _initAO() {
    const THREE = this.THREE, r = this.renderer;
    const { GTAOPass } = await import('three/addons/postprocessing/GTAOPass.js');
    const sz = r.getSize(new THREE.Vector2()), pr = r.getPixelRatio(), ao = new GTAOPass(this.scene, this.camera, sz.x * pr, sz.y * pr);
    ao.updateGtaoMaterial({ radius: 0.45, distanceExponent: 1.6, thickness: 1.2, scale: 1.15, samples: 16, distanceFallOff: 1 }); ao.updatePdMaterial({ lumaPhi: 10, depthPhi: 2, normalPhi: 3, radius: 6, rings: 2, samples: 16 }); ao.blendIntensity = 0.85; ao.normalMaterial.side = THREE.DoubleSide;
    /* the depth/normal pass draws every visible mesh with one override material: the floor's light pools, halos and contact shades (no normals, no depth write) came out as
       black tile-shaped blocks, and alpha-cut leaf cards as solid squares. Only opaque, depth-writing surfaces cast or take occlusion */
    ao.overrideVisibility = function () { const cache = this._visibilityCache; this.scene.traverse((o) => { cache.set(o, o.visible);
      if (o.isPoints || o.isLine || o.isSprite) { o.visible = false; return; }
      if (o.isMesh) { const ms = Array.isArray(o.material) ? o.material : [o.material]; if (ms.some((m) => !m || m.visible === false || m.colorWrite === false || m.opacity === 0 || m.transparent || m.depthWrite === false || m.alphaTest > 0 || m.side === THREE.BackSide || m.blending !== THREE.NormalBlending || !o.geometry.attributes.normal)) o.visible = false; } }); };
    /* No EffectComposer: through a linear float target every transparent layer blended in linear light, and the pale veils of the saloon and screen-door
       glass lifted whatever stood behind them to a grey ghost (graphics review r99). The scene draws straight to the canvas, as without AO, and the occlusion
       term is multiplied over it; the canvas holds sRGB values, so the term takes the 1/2.2 power to darken as it would in linear light */
    ao.output = GTAOPass.OUTPUT.Off; ao.blendMaterial.fragmentShader = ao.blendMaterial.fragmentShader.replace('gl_FragColor = vec4(mix(vec3(1.), texel.rgb, intensity), texel.a);',
      'gl_FragColor = vec4(pow(mix(vec3(1.), texel.rgb, intensity), vec3(0.4545)), 1.);'); ao.blendMaterial.uniforms.intensity.value = ao.blendIntensity; ao.blendMaterial.uniforms.tDiffuse.value = ao.pdRenderTarget.texture;
    this._ao = { ao };
    /* bloom (blind reviews r45, r46, both: "fluorescent tubes clip to flat white strips with no bloom falloff"): the finished frame is copied off the canvas, all
       but what is near clipping dropped, blurred at a quarter of the size and added back faintly. Off the canvas, not through a float target, for the reason above */
    try { const { FullScreenQuad } = await import('three/addons/postprocessing/Pass.js'), V = 'varying vec2 vUv; void main() { vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }';
      const mk = (frag, u, extra) => new THREE.ShaderMaterial(Object.assign({ uniforms: u, vertexShader: V, fragmentShader: frag, depthTest: false, depthWrite: false }, extra || {}));
      const B = { quad: new FullScreenQuad(null), tex: null, a: new THREE.WebGLRenderTarget(4, 4), b: new THREE.WebGLRenderTarget(4, 4) };
      B.bright = mk('uniform sampler2D t; varying vec2 vUv; void main() { vec3 c = texture2D(t, vUv).rgb; float l = max(c.r, max(c.g, c.b)); gl_FragColor = vec4(c * smoothstep(0.9, 1.0, l), 1.0); }', { t: { value: null } });
      B.blur = mk(`uniform sampler2D t; uniform vec2 d; varying vec2 vUv; void main() { vec3 s = texture2D(t, vUv).rgb * 0.2270;
        s += (texture2D(t, vUv + d * 1.3846).rgb + texture2D(t, vUv - d * 1.3846).rgb) * 0.3162; s += (texture2D(t, vUv + d * 3.2308).rgb + texture2D(t, vUv - d * 3.2308).rgb) * 0.0703; gl_FragColor = vec4(s, 1.0); }`, { t: { value: null }, d: { value: new THREE.Vector2() } });
      B.add = mk('uniform sampler2D t; uniform float k; varying vec2 vUv; void main() { gl_FragColor = vec4(texture2D(t, vUv).rgb * k, 1.0); }', { t: { value: null }, k: { value: 0.5 } }, { blending: THREE.AdditiveBlending, transparent: true });
      this._ao.bloom = B; this._bloomSize(); } catch (e) { console.warn('[sim] bloom off', e && e.message); }
  }
  _bloomSize() {
    const B = this._ao && this._ao.bloom; if (!B) return; const THREE = this.THREE, v = this.renderer.getDrawingBufferSize(new THREE.Vector2()), w = Math.max(1, v.x >> 2), h = Math.max(1, v.y >> 2);
    if (!B.tex || B.tex.image.width !== v.x || B.tex.image.height !== v.y) { if (B.tex) B.tex.dispose(); B.tex = new THREE.FramebufferTexture(v.x, v.y); }
    B.a.setSize(w, h); B.b.setSize(w, h); B.w = w; B.h = h;
  }
  _bloom() {
    const B = this._ao.bloom, r = this.renderer, q = B.quad; if (!B.tex) return; r.setRenderTarget(null); r.copyFramebufferToTexture(B.tex);
    const at = r.autoClear; r.autoClear = false;
    B.bright.uniforms.t.value = B.tex; q.material = B.bright; r.setRenderTarget(B.a); q.render(r);
    for (let i = 0; i < 2; i++) { B.blur.uniforms.t.value = B.a.texture; B.blur.uniforms.d.value.set((1 + i) / B.w, 0); q.material = B.blur; r.setRenderTarget(B.b); q.render(r);
      B.blur.uniforms.t.value = B.b.texture; B.blur.uniforms.d.value.set(0, (1 + i) / B.h); r.setRenderTarget(B.a); q.render(r); }
    B.add.uniforms.t.value = B.a.texture; q.material = B.add; r.setRenderTarget(null); q.render(r); r.autoClear = at;
  }
  /** One frame, straight to the canvas; with AO on, the occlusion term is then multiplied over it. */
  _draw(scene) {
    const A = this._ao; if (!A) { this.renderer.render(scene, this.camera); return; }
    const r = this.renderer; r.render(scene, this.camera); A.ao.scene = scene; A.ao.camera = this.camera; A.ao.render(r, null, null); A.ao.renderPass(r, A.ao.blendMaterial, null); if (A.bloom) this._bloom();
  }
  _resize() {
    const r = this.renderer, c = this.canvas;
    const w = c.clientWidth || innerWidth, h = c.clientHeight || innerHeight;
    if (this.camera) { this.camera.aspect = w / h; this._applyFov(); }
    r.setSize(w, h, false); if (this._ao) { this._ao.ao.setSize(w * r.getPixelRatio(), h * r.getPixelRatio()); this._bloomSize(); }
  }
  frame(now) {
    if (this.disposed) return;
    const dt = clamp((now - this.lastNow) / 1000, 0, 0.1) || 0.016; this.lastNow = now;
    try {
      if (!this.paused && !this._modalOpen && this.mode) { this.tick(dt * this.timeScale); }
      if (this.mode) this.sync(dt);
      const scene = this.mode === 'street' && this.street ? this.street.scene : this.scene;
      this._draw(scene);
      if (this._onStationFrame && this.mode) this._onStationFrame();
    } catch (e) { console.error('[sim] frame error', e); this.errors.push(String(e && e.stack || e)); if (this.errors.length > 5) this.renderer.setAnimationLoop(null); }
  }

  /** Vertical FOV by mode, widened for portrait so the horizontal FOV stays wide. */
  _applyFov() {
    const cam = this.camera, drive = this.mode === 'drive', base = drive ? 78 : 92, asp = cam.aspect || 1.6;
    const href = 2 * Math.atan(Math.tan(base * Math.PI / 360) * 16 / 9);
    let v = asp >= 16 / 9 ? base : 2 * Math.atan(Math.tan(href / 2) / asp) * 180 / Math.PI;
    v = Math.min(v, drive ? 105 : 116);
    if (this.zoom > 1) v = 2 * Math.atan(Math.tan(v * Math.PI / 360) / this.zoom) * 180 / Math.PI;
    if (Math.abs(cam.fov - v) > 0.01) { cam.fov = v; cam.updateProjectionMatrix(); }
  }

  sync(dt) {
    this._applyFov(); this._updateHint(dt);
    const THREE = this.THREE, svc = this.svc, tr = svc.train, cam = this.camera, track = this.track;
    const underground = this.mode !== 'street';
    if (underground) {
      if (this.crowd.setWalker) this.crowd.setWalker(this.walker.x, this.walker.z, this.walker.yaw, this.mode === 'explore', this.crowdFor ? cam.position.y - this.crowdFor.group.position.y : null);   // before the crowd is (re)populated
      { const site = this.crowd.site; if (site && this.crowdFor) {   // what the people waiting can see of the train: they look up the tunnel for it, more as it comes
        const tz = this._trainCentreZl(), off = tz - this._stopCentreZl(), coming = this.trainView.root.visible && svc.phase === 'run' && svc.distToStop > 0.5 && svc.distToStop < 230 && Math.abs(Math.abs(off) - svc.distToStop) < 30;
        site.trainZ = coming ? tz : null; if (coming && Math.abs(off) > 20) site.fromZ = Math.sign(off); site.due = coming ? Math.max(0.3, 1 - svc.distToStop / 230) : 0.15;
      } }
      this._mgrT = (this._mgrT || 0) - dt; if (this._mgrT <= 0) { this._mgrT = 0.4; this._manageStations(); }
      this._indT = (this._indT || 0) - dt; if (this._indT <= 0) { this._indT = 0.5; this._updateIndicators(); }
      this.trainView.place(track, tr.s); this.trainView.setDriveCab(this.mode === 'drive'); this._bgUpdateView(dt);
      const d = svc.doors; this.trainView.setDoors(d.L, d.R);
      if (this.mode === 'explore') { if (this._tw !== 'x') { this.tunnel.setWindow(60, 45); this._tw = 'x'; } this.tunnel.update(track, track.stops[this.exploreIdx].sc); }
      else { if (this._tw !== 'd') { this.tunnel.setWindow(75, 22); this._tw = 'd'; } this.tunnel.update(track, this.mode === 'ride' ? tr.s - (this.walker.z - this.trainView.zMin) : tr.s - 1.8); }
      for (const v of this.stationViews.values()) {
        v.update(this.time);
        const lv = v.group.userData.psdLeaves;
        if (lv && lv.length) { const open = svc.phase === 'station' && svc.idx === v.stopIdx && (svc.doors.L > 0.04 || svc.doors.R > 0.04); for (const m of lv) m.visible = !open; }
      }
      this.crowd.update(dt, this.time, (x, z, y) => y, this.camera.position); this._updateRats(this.paused || this._modalOpen ? 0 : dt);
      this._updateSaloons(dt);
      this._signal(svc);
      this.tms.update(dt, svc.info(), this.mode);
      // lights
      const front = new THREE.Vector3(), q = new THREE.Quaternion(); this.trainView.eyeWorld(front, q);
      const fwd = new THREE.Vector3(0, 0, -1).applyQuaternion(q);
      this._headlight(track, tr.s, front.y - 0.6, this.mode === 'explore' && !this.trainView.root.visible ? 0 : HEAD_POWER);
      // running tunnels are unlit: dim ambient between stations, full level inside / near a hall (smooth ramp)
      { let f = 1; if (this.mode !== 'explore') { let md = 1e9; const L = track.length, sN = tr.s; for (const st of track.stops) { let d = Math.abs(sN - st.sc); d = Math.min(d, L - d); if (d < md) md = d; } f = Math.min(1, Math.max(0, (68 - md) / 30)); f = f * f * (3 - 2 * f); }
        // (the tunnel's own surfaces lose the ambient light, not the scene: dimming the scene's ambient made the inside of the train and its passengers go dark between stations)
        const a = 0.135 + (1 - 0.135) * f; this._tunAmb = this._tunAmb == null ? a : this._tunAmb + (a - this._tunAmb) * Math.min(1, dt * 4 + (dt === 0 ? 1 : 0)); this.tunnel.setAmbient(this._tunAmb); }
      this.cabLight.position.copy(front).add(new THREE.Vector3(0, 0.4, 0)).addScaledVector(fwd, -0.2);
      this._lightPool();
      this._camera(front, q, dt);
      if ((this._cullT = (this._cullT || 0) - dt) <= 0) { this._cullT = 0.3; this.trainView.cull(cam.position, this.mode, this.quality === 'low'); }
    } else {
      const w = this.walker; cam.position.set(w.x, w.y + w.eye + Math.sin(w.bob) * 0.03, w.z);
      cam.rotation.set(this.look.pitch, w.yaw, 0, 'YXZ');
    }
    this._clearOfPeople(cam);
    if (underground) this._hallProbe();
    // audio
    const inTrain = this.ctxKind === 'train';
    this.audio.update({ v: tr.v, s: tr.s, traction: tr.tractionAct, brake: tr.brakeAct, curv: track.curvature(tr.s), inTrain, doorsOpen: svc.doors.L > 0.1 || svc.doors.R > 0.1 });
    // HUD
    this._computeContext();
    const info = svc.info();
    const upNext = svc.phase === 'depart' ? (svc.stationById.get(svc.stops[(svc.idx + 1) % svc.stops.length].station) || svc.station) : svc.station;
    const unit = (this.tracks[this.line] || {}).unit;
    let title = 'Next: ' + upNext.name, distText = svc.phase === 'station' ? '' : svc.phase === 'depart' ? '' : fmtDist(Math.max(0, svc.distToStop)), sub = '';
    if (this.mode === 'drive') {
      sub = svc.phase === 'station' ? (svc.doorsClosed ? (svc.signalGreen ? 'Signal clear - depart' : `Dwell ${Math.ceil(info.dwellLeft)} s`) : 'Doors open') : `${this.line === 'outer' ? 'Outer' : 'Inner'} circle - ${svc.diff.label}`;
      if (unit != null) sub = `Train ${unit} - ${sub}`;
      if (svc.phase === 'station') title = 'At: ' + svc.station.name;
    } else if (this.mode === 'ride') { title = svc.phase === 'station' ? 'At: ' + svc.station.name : 'Next: ' + upNext.name; sub = (unit != null ? `Train ${unit} - ` : '') + (this.alightNext ? 'Getting off here' : 'N: get off at next stop'); }
    else if (this.mode === 'explore') { title = this.activeStation ? this.activeStation.station.name : ''; { const sh = this.shuttle, tn = sh.state === 'wait' || sh.state === 'leaving' ? sh.due : unit, nm = tn != null ? ` ${tn}` : ''; sub = sh.state === 'wait' || sh.state === 'leaving' ? `Next train${nm} in ${fmtTime(this._shuttleEta(sh, svc))}` : (sh.state === 'arriving' ? `Train${nm} arriving` : sh.state === 'dwell' ? `Train${nm} at platform` : ''); } distText = ''; }
    else if (this.mode === 'street') { title = 'Street level'; sub = ''; distText = ''; }
    let late = null;
    if (this.mode === 'drive' && svc.schedule) { const sched = svc.schedule.arr[svc.idx] + svc.lap * svc.schedule.period + (svc.t0 || 0); late = svc.phase === 'station' ? (svc.stopStatus && svc.stopStatus.late) : Math.max(svc.t - sched, -999); if (late != null && svc.phase !== 'station' && late < 0) late = null; }
    this.hud.update(info, { title, distText, sub, late });
    // in-car screens: the player's train knows its next stop; the other circle's train shows the logo and adverts
    for (const v of Object.values(this.views)) if (v && v.updatePis) v.updatePis(this.time, v === this.trainView ? { line: this.line, next: upNext.name, at: svc.phase === 'station' } : null);
  }

  /** explore only: the occasional rat on the track bed of the station you are standing in (see rats.js) */
  _updateRats(dt) {
    const R = this.rats; if (!R) return;
    const v = this.activeStation, on = this.mode === 'explore' && this.ctxKind === 'station' && v && v.info && v.info.hall;
    if (!on) { if (R.view) R.detach(); return; }
    R.attach(v);
    const sh = this.shuttle, bg = this.bg, w = this.walker;
    R.update(dt, { walker: { x: w.x, z: w.z, y: w.y }, own: { state: sh.state, timer: sh.timer }, other: bg && bg.mode === 'shuttle' && bg.sh ? { state: bg.sh.state, timer: bg.sh.timer } : null });
  }
  _ratEvent(kind, r) {
    if (kind !== 'bolt' || !this.audio || !this.audio.squeak) return;
    const w = this.walker, d = Math.hypot(w.x - r.x, w.z - r.z);
    if (d < 16) this.audio.squeak(Math.min(1, 3 / Math.max(d, 1.5)));
  }

  /** The eye never goes inside a person. Nothing stopped the player walking into one (people step aside for the player, but not seated or walking ones, and not at once), and from
   *  inside a head the back faces are not drawn: you saw out through an empty skull. The camera is slid sideways out of a 0.4 m circle round anyone it is within the height of
   *  (people on the platform and riders in both trains; in drive mode there is nobody in the cab). */
  _clearOfPeople(cam) {
    if (this.mode === 'drive' || this.mode === 'street') return;
    const R = 0.4, crowds = [this.crowd]; for (const tv of Object.values(this.views || {})) if (tv && tv.saloon && tv.root.visible) crowds.push(tv.saloon);
    for (let pass = 0; pass < 2; pass++) for (const c of crowds) for (const p of (c && c.people) || []) {
      const o = p.obj; if (!o || !o.visible) continue; const e = o.matrixWorld.elements, dx = cam.position.x - e[12], dz = cam.position.z - e[14];
      if (Math.abs(dx) > R || Math.abs(dz) > R || cam.position.y < e[13] - 0.1 || cam.position.y > e[13] + 2.0) continue;
      const d = Math.hypot(dx, dz); if (d >= R) continue;
      if (d < 1e-4) { cam.position.x += R; continue; }
      cam.position.x += dx / d * (R - d); cam.position.z += dz / d * (R - d);
    }
  }

  /** People, trains and anything else not baked take their light in a station from the hall's bake (hall.js hallProbe): a
   *  hemisphere light, the floor's level from above and the ceiling's from below, in place of the flat ambient, fading back to the
   *  ambient over 30 - 50 m from the hall (into the tunnel) */
  _hallProbe() {
    const THREE = this.THREE;
    if (!this.hemi) { this.hemi = new THREE.HemisphereLight(0, 0, 0); this.scene.add(this.hemi); }
    const cam = this.camera.position; let best = null, bd = 1e9;
    for (const v of this.stationViews.values()) {
      const ent = v.station && this.halls.get(v.station.id), pr = ent && ent.tpl.userData.probe; if (!pr || !v.group.visible) continue;
      const d = cam.distanceTo(v.group.position); if (d < bd) { bd = d; best = pr; }
    }
    let w = best ? Math.min(1, Math.max(0, (50 - bd) / 20)) : 0; w = w * w * (3 - 2 * w);
    const H = this.hemi.color, G = this.hemi.groundColor, sp = TRAIN_SPILL.value; H.setRGB(0, 0, 0); G.setRGB(0, 0, 0); if (sp) sp.set(0, 0, 0);
    // the train's interior: its own lamps (the bake) plus, at a platform, some of the station's light through the windows (TRAIN_BAKE.spill). The riders
    // take their lamps' light from the moving saloon lights (_lightPool): a hemisphere light reaches everything, and lit the tunnel walls and the cab like the saloon
    const inTrain = this.ctxKind === 'train';
    if (best) { const k = best.level * Math.PI * w, f = inTrain ? TRAIN_BAKE.spill : HALL_BAKE.people;
      H.setRGB(best.up[0] * k * f, best.up[1] * k * f, best.up[2] * k * f); G.setRGB(best.down[0] * k * f, best.down[1] * k * f, best.down[2] * k * f);
      if (sp) { const s2 = k * TRAIN_BAKE.spill; sp.set((best.up[0] + best.side[0]) / 2 * s2, (best.up[1] + best.side[1]) / 2 * s2, (best.up[2] + best.side[2]) / 2 * s2); } }
    this.hemi.intensity = 1; this.ambient.intensity = TUNNEL_AMB * (1 - w * HALL_BAKE.ambientCut);
    /* riding between stations, a soft fill from the painted saloon (the glass's environment): lit only by the strip lights overhead, a
       passenger standing in the aisle with his back to you read as "an almost pure black silhouette" (blind reviews r128, both). Faded
       out towards a station, where the hall's probe takes over and the halls themselves stay as baked */
    const want = inTrain && this.mode === 'ride' && this._riderEnv ? this._riderEnv : null;   /* (kept set at a platform, at nil strength: switching it recompiles every material) */
    if (this.scene.environment !== want) this.scene.environment = want;
    this.scene.environmentIntensity = RIDER_FILL * (1 - w);
  }

  _lightPool() {
    const cam = this.camera.position, THREE = this.THREE, cands = [];
    const v = this._lp || (this._lp = new THREE.Vector3());
    for (const sv of this.stationViews.values()) for (const d of sv.lights) { v.set(d.x, d.y, d.z); sv.group.localToWorld(v); cands.push({ x: v.x, y: v.y, z: v.z, d, dist: v.distanceToSquared(cam) }); }
    // saloon lights ride with the train
    const on = this.trainView.root.visible; this.saloonLights.forEach((l, i) => { const car = this.trainView.cars[i]; l.intensity = on && car ? SALOON_POWER : 0; if (on && car) { v.set(0, 2.2, 0).applyMatrix4(car.matrix); l.position.copy(v); } });
    cands.sort((a, b) => a.dist - b.dist);
    this.poolLights.forEach((l, i) => { const c = cands[i]; if (c) { l.position.set(c.x, c.y, c.z); l.color.set(c.d.c); l.intensity = c.d.i; l.distance = c.d.d; } else l.intensity = 0; });
  }

  _signal(svc) {
    const g = this.sigMesh.group, tr = this.track;
    const d = svc.sigU - svc.train.s; const show = d > -30 && d < 280 && this.mode !== 'explore';
    g.visible = show;
    const sb = this.speedBoard;
    if (sb) { const ub = svc.targetU - 130, db = ub - svc.train.s; const sh = db > -20 && db < 260 && this.mode !== 'explore' && svc.phase === 'run'; sb.visible = sh;
      if (sh) { const p = tr.pose(ub, this._sp2 || (this._sp2 = {})); sb.position.set(p.x - p.tz * 1.32, p.y - 0.18, p.z + p.tx * 1.32); sb.rotation.y = Math.atan2(-p.tx, -p.tz); } }
    if (!show) return;
    const p = tr.pose(svc.sigU, this._sp || (this._sp = {}));
    const rx = -p.tz, rz = p.tx; // right
    g.scale.setScalar(1.6); if (this.sigWall) { g.position.set(p.x + rx * 1.3, p.y + 1.95, p.z + rz * 1.3); g.rotation.y = Math.atan2(-p.tx, -p.tz); }
    else { g.position.set(p.x + rx * 1.75, p.y - 0.1, p.z + rz * 1.75); g.rotation.y = Math.atan2(-p.tx, -p.tz) + Math.PI; }
    this.sigSet(!!svc.signalGreen);
  }

  _camera(front, q, dt) {
    const THREE = this.THREE, cam = this.camera, svc = this.svc, tr = svc.train;
    const e = this._e || (this._e = new THREE.Euler()), ql = this._ql || (this._ql = new THREE.Quaternion());
    if (this.mode === 'drive') {
      // low-frequency sway only (0.3-1.5 Hz, small, scales with speed); body lean on curves is low-passed. No high-frequency head jitter.
      const T = this.time, f = Math.min(1, tr.v / 12), TP = Math.PI * 2, cur = this.track.curvature(tr.s);
      const lt = Math.max(-0.016, Math.min(0.016, cur * tr.v * tr.v * 0.02));
      this._lean = (this._lean || 0) + (lt - (this._lean || 0)) * Math.min(1, dt * 1.2);
      const sw = (this.quality === 'low' ? 0.8 : 1) * f;
      const lat = sw * (0.0045 * Math.sin(TP * 0.55 * T + 0.7) + 0.002 * Math.sin(TP * 1.3 * T)) + this._lean * 0.25;
      const vert = sw * (0.0028 * Math.sin(TP * 0.85 * T + 2.1) + 0.0012 * Math.sin(TP * 1.45 * T + 0.4));
      const rollA = sw * (0.0022 * Math.sin(TP * 0.45 * T) + 0.0011 * Math.sin(TP * 1.1 * T + 1.3)) - this._lean * 0.5;
      const off = new THREE.Vector3(lat, vert, 0).applyQuaternion(q);
      cam.position.copy(front).add(off);
      e.set(this.look.pitch, this.look.yaw, rollA, 'YXZ'); ql.setFromEuler(e); cam.quaternion.copy(q).multiply(ql);
    } else if (this.mode === 'ride') {
      const w = this.walker, ci = this.trainView.carAt(w.z), car = this.trainView.cars[ci], info = this.trainView.carInfo[ci];
      const local = new THREE.Vector3(w.x, w.eyeY(), w.z - info.zc);
      cam.position.copy(local).applyMatrix4(car.matrix);
      const cq = new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().extractRotation(car.matrix));
      e.set(this.look.pitch, w.yaw, 0, 'YXZ'); ql.setFromEuler(e); cam.quaternion.copy(cq).multiply(ql);
      // gentle low-frequency sway only (rumble is audio-only)
      cam.position.y += Math.sin(this.time * 5.3) * 0.0015 * Math.min(1, tr.v / 10);
    } else if (this.mode === 'explore') {
      const w = this.walker, g = this.activeStation.group;
      const p = new THREE.Vector3(w.x, w.eyeY(), w.z); g.localToWorld(p); cam.position.copy(p);
      e.set(this.look.pitch, w.yaw, 0, 'YXZ'); ql.setFromEuler(e); cam.quaternion.copy(g.quaternion).multiply(ql);
    }
  }

  // ------------------------------------------------------------------ test: train swept volume vs solid station meshes
  /** Moves the real train model along the track through station i and ray-casts every cross-section hull point
   *  between consecutive poses against the station's meshes. Returns { hits: [{s, mesh, point}], poses, samples }. */
  sweepStation(i, o = {}) {
    const THREE = this.THREE, tv = this.trainView, track = this.track, stop = track.stops[i];
    const view = this._ensureStation(i); view.group.updateMatrixWorld(true);
    if (!this._sweepPts) {
      // hull of the train cross-section from exterior mesh vertices
      const pts = [], v = new THREE.Vector3();
      tv.root.traverse((m) => { if (m.isMesh && /exterior|cab$/.test(m.name || (m.parent && m.parent.name) || '')) { const p = m.geometry.attributes.position; for (let k = 0; k < p.count; k += 3) { v.fromBufferAttribute(p, k); pts.push([v.x, v.y]); } } });
      // convex hull (monotone chain) on (x,y)
      pts.sort((a, b) => a[0] - b[0] || a[1] - b[1]);
      const cross = (o2, a, b) => (a[0] - o2[0]) * (b[1] - o2[1]) - (a[1] - o2[1]) * (b[0] - o2[0]);
      const lo = []; for (const p of pts) { while (lo.length >= 2 && cross(lo[lo.length - 2], lo[lo.length - 1], p) <= 0) lo.pop(); lo.push(p); }
      const up = []; for (let k = pts.length - 1; k >= 0; k--) { const p = pts[k]; while (up.length >= 2 && cross(up[up.length - 2], up[up.length - 1], p) <= 0) up.pop(); up.push(p); }
      const hull = lo.slice(0, -1).concat(up.slice(0, -1));
      this._sweepHull = hull;
      const zs = [tv.zMin + 0.05, tv.zMax - 0.05];
      const stride = Math.max(1, Math.ceil(hull.length / 28));
      this._sweepPts = []; for (const z of zs) hull.forEach((h, k) => { if (k % stride === 0) this._sweepPts.push(new THREE.Vector3(h[0], h[1], z)); });
    }
    const meshes = []; view.group.traverse((m) => { if (m.isMesh) meshes.push(m); });
    const rc = new THREE.Raycaster(); rc.firstHitOnly = true;
    const step = o.step || 1.0, range = o.range || 70;
    const prev = [], hits = []; const wv = new THREE.Vector3(), dv = new THREE.Vector3();
    let poses = 0;
    for (let d = -range; d <= range; d += step) {
      const sF = stop.sc + this.trainLen / 2 + d;   // front chainage
      tv.place(track, sF);
      const cur = this._sweepPts.map((p) => { const ci = tv.carAt(p.z); const car = tv.cars[ci]; return wv.set(p.x, p.y, p.z - tv.carInfo[ci].zc).applyMatrix4(car.matrix).clone(); });
      if (prev.length) {
        for (let k = 0; k < cur.length; k++) {
          dv.subVectors(cur[k], prev[k]); const len = dv.length(); if (len < 1e-6) continue; dv.normalize();
          rc.set(prev[k], dv); rc.near = 0; rc.far = len + 0.02;
          const h = rc.intersectObjects(meshes, false);
          if (h.length) hits.push({ s: +(sF - stop.s).toFixed(1), mesh: (h[0].object.name || h[0].object.geometry.type) + (h[0].object.userData.tag ? ':' + h[0].object.userData.tag : ''), pt: view.group.worldToLocal(h[0].point.clone()).toArray().map((x) => +x.toFixed(2)), from: this._sweepPts[k].toArray().map((x) => +x.toFixed(2)) });
        }
      }
      for (let k = 0; k < cur.length; k++) prev[k] = cur[k];
      poses++;
    }
    return { hits, poses, samples: this._sweepPts.length, station: view.station.name, side: view.info.S, island: view.info.island };
  }

  /** Sweeps the train through the n tightest curves of the current line against the tunnel lining meshes. */
  sweepCurves(n = 8, o = {}) {
    const THREE = this.THREE, tv = this.trainView, track = this.track, L = track.length;
    if (!this._sweepPts) this.sweepStation(0, { range: 1 });
    // pick the n tightest-curvature spots (at least 150 m apart), outside station spans
    const cands = []; for (let s = 0; s < L; s += 4) cands.push([s, Math.abs(track.curvature(s))]);
    cands.sort((a, b) => b[1] - a[1]);
    const picks = []; for (const [s, k] of cands) { if (picks.length >= n) break; if (this.tunnel._skipped(s, L)) continue; if (picks.every((p) => Math.abs(((p.s - s + L / 2) % L + L) % L - L / 2) > 150)) picks.push({ s, k }); }
    const rc = new THREE.Raycaster(); rc.firstHitOnly = true;
    const out = [], wv = new THREE.Vector3(), dv = new THREE.Vector3();
    for (const pk of picks) {
      const hits = []; let prev = null, worst = 0;
      for (let d = -22; d <= 22; d += o.step || 1.5) {
        const sF = pk.s + tv.length / 2 + d;
        tv.place(track, sF); this.tunnel.reset(); this.tunnel.update(track, sF - 1.8);
        this.tunnel.group.updateMatrixWorld(true);
        const meshes = []; this.tunnel.group.traverse((m) => { if (m.isMesh) meshes.push(m); });
        const cur = this._sweepPts.map((p) => { const ci = tv.carAt(p.z); return wv.set(p.x, p.y, p.z - tv.carInfo[ci].zc).applyMatrix4(tv.cars[ci].matrix).clone(); });
        if (prev) for (let k = 0; k < cur.length; k++) {
          dv.subVectors(cur[k], prev[k]); const len = dv.length(); if (len < 1e-6) continue; dv.normalize();
          rc.set(prev[k], dv); rc.near = 0; rc.far = len + 0.02;
          const h = rc.intersectObjects(meshes, false); if (h.length) hits.push({ d, k, mesh: h[0].object.name || h[0].object.geometry.type });
        }
        prev = cur;
      }
      out.push({ s: +pk.s.toFixed(0), R: +(1 / Math.max(pk.k, 1e-6)).toFixed(0), hits: hits.length, first: hits[0] });
    }
    return out;
  }

  // ------------------------------------------------------------------ misc
  getState() {
    const svc = this.svc; if (!svc) return {};
    return { mode: this.mode, line: this.line, station: svc.station.name, kmh: svc.train.v / KMH, unit: (this.tracks[this.line] || {}).unit, phase: svc.phase, score: svc.score.total, stops: svc.score.stopsDone, paused: this.paused };
  }
  _exposeHooks() {
    const self = this;
    window.__sim = {
      sim: this,
      state: () => this.getState(), fleet: () => this.fleet, unit: (line) => (this.tracks[line || this.line] || {}).unit, due: (line, id) => this._lineDue(line, id), bg: () => this.bg, boardOther: () => this._boardOther(), cross: () => this._crossPlatform(), info: () => this.svc.info(), svc: () => this.svc,
      go: (sel) => this.go(sel), tick: (dt) => this.tick(dt), ff: (s, st) => this.fastForward(s, st), sync: () => { this._mgrT = 0; this.sync(0.016); },
      ato: (on) => this.svc.setAto(on), key: (k, down = true) => this._key({ key: k, code: k, repeat: false, preventDefault() {}, target: document.body }, down),
      interact: () => this.interact(), context: () => this.context, mode: () => this.mode,
      teleportWalker: (x, z) => this.walker.place(x, z), walker: () => this.walker, station: () => this.activeStation,
      shuttle: () => this.shuttle, openMenu: () => this.openMenu('menu'), errors: () => this.errors,
      stationView: async (i) => this._prepare(i),
      peopleAudit: () => this._peopleAudit(), phoneAudit: () => this._phoneAudit(), phones: (on) => { for (const cr of [this.crowd, ...Object.values(this.views).map((tv) => tv.saloon)]) if (cr && cr.setPhones) cr.setPhones(on); }, rats: () => this.rats,
      saloons: () => { const out = {}, cam = this.camera.position, v = new this.THREE.Vector3(); for (const [line, tv] of Object.entries(this.views)) { const sc = tv.saloon, perCar = tv.cars.map(() => 0), shown = tv.cars.map(() => 0), near = tv.cars.map(() => 0); if (sc) for (const q of sc.people) { const ci = tv.cars.indexOf(q.parent); if (ci >= 0) { perCar[ci]++; if (q.obj && q.obj.visible) shown[ci]++; if (q.obj && (q.obj.getWorldPosition(v), v.distanceTo(cam) < sc.rVis)) near[ci]++; } } out[line] = { player: tv === this.trainView, built: !!tv.saloonDone, trainVisible: tv.root.visible, enabled: !!(sc && sc.enabled !== false), perCar, shown, near, total: perCar.reduce((a, b) => a + b, 0) }; } return out; },   // near = riders within the crowd's view range (rVis) of the camera: the only ones that are meant to be drawn
      peopleBind: () => { const c = this.crowd, T = this.THREE; if (!c.chars) return null; let miss = 0, tracks = 0, lodMiss = 0; const bad = new Set();
        for (const lod of [false, true]) for (const ch of c.chars) { if (lod && !ch.lodNode) continue; const o = c._clone(ch, lod); const seen = new Set();
          for (const cat of Object.keys(ch.pools)) for (const clip of ch.pools[cat]) for (const k of clip.tracks) { const nm = k.name.replace(/\.(quaternion|position|scale)$/, ''); const key = nm; if (seen.has(key)) continue; seen.add(key); tracks++; if (!T.PropertyBinding.findNode(o, nm)) { lod ? lodMiss++ : miss++; bad.add(ch.id + ':' + nm); } } }
        return { chars: c.chars.length, tracks, miss, lodMiss, sample: [...bad].slice(0, 4) }; },
      peopleTris: () => { let tris = 0, meshes = 0, hi = 0, lo = 0; for (const cr of [this.crowd, ...Object.values(this.views).map((v) => v.saloon)]) { if (!cr || !cr.people) continue; for (const q of cr.people) { if (!q.obj || !q.obj.visible) continue; q.lod ? lo++ : hi++; q.obj.traverse((o) => { if (o.isMesh) { meshes++; tris += (o.geometry.index ? o.geometry.index.count : o.geometry.attributes.position.count) / 3; } }); } } return { tris, meshes, hi, lo }; },
      crowdClearance: () => { const c = this.crowd, w = this.walker; let d = 1e9, front = 1e9; const fx = -Math.sin(w.yaw), fz = -Math.cos(w.yaw); for (const q of c.people) { if (!q.obj || q.hidden) continue; const dx = q.x - w.x, dz = q.z - w.z, dd = Math.hypot(dx, dz); d = Math.min(d, dd); if ((dx * fx + dz * fz) / (dd || 1) > Math.cos(1.15)) front = Math.min(front, dd); } return { d, front, n: c.people.length }; },
      // tests: put the man in the string vest on the platform, let a second pass, and say where his haggis is (then take him away again)
      // how the people on this platform wait, arrive and answer the player (waiting.js): run on the platform being explored, with the service left as it is
      // the scalp under the hair (bodyfit.js fitScalp): who has the hair-coloured cap, on both models, and that the people standing about carry it
      scalpAudit: () => { const c = this.crowd, out = { chars: 0, full: 0, lod: 0, sparse: [], people: 0, capped: 0, minTris: 1e9 }; if (!c || !c.chars || !c.fit) return out;
        for (const ch of c.chars) { const f = c.fit[ch.id]; if (!f) continue; out.chars++; if (f.scalp) { out.full++; out.minTris = Math.min(out.minTris, f.scalp.tris); if (f.scalp.sparse) out.sparse.push(ch.id); } if (f.scalpLod) out.lod++; }
        for (const q of c.people) { if (!q.obj) continue; const f = c.fit[q.char.id]; if (!f || !(q.lod ? f.scalpLod : f.scalp)) continue; out.people++; let has = false; q.obj.traverse((o) => { if (o.name === 'scalp_cap' && o.isSkinnedMesh) has = true; }); if (has) out.capped++; }
        return out; },
      // the people in long socks (bodyfit.js fitHoseLegs): each has legs and whole socks on both models, and none of the old holed socks is left
      hoseAudit: () => { const c = this.crowd, out = { ids: [], lod: 0, old: 0, minTris: 1e9, rh: [], strips: 0, dropped: 0 }; if (!c || !c.chars || !c.fit) return out;
        for (const ch of c.chars) { const f = c.fit[ch.id]; if (!f || !(f.hose || f.hoseLod)) continue; out.ids.push(ch.id); if (f.hoseLod) out.lod++; const h = f.hose || f.hoseLod; out.minTris = Math.min(out.minTris, h.tris); out.rh.push(...h.rh); out.strips += h.strips; out.dropped += h.dropped;
          for (const r of [ch.node, ch.lodNode]) if (r) { let legs = 0; r.traverse((m) => { if (m.isSkinnedMesh && m.material && /^hose_/.test(m.material.name || '')) out.old++; if (m.name === 'hose_legs') legs++; }); if (legs !== 1) out.old += 100; } }
        return out; },
      // bags (bags.js): everybody can be measured for one, a rucksack is strapped on both shoulders and never under long hair, and whoever carries one here has it on them, off the floor
      bagAudit: () => { const c = this.crowd, out = { chars: 0, fits: 0, long: 0, ruck: 0, strapless: [], people: 0, carrying: 0, kinds: {}, rigged: 0, lowest: 9, underHair: 0, luggage: luggageNames() }; if (!c || !c.chars || !c._bagFit) return out;
        for (const ch of c.chars) { const f = c._bagFit(ch); out.chars++; if (f) out.fits++; if (f && f.longHair) out.long++; if (f && f.ok && !f.longHair) { out.ruck++; if (f.strapN < 2) out.strapless.push(ch.id); } }
        for (const q of c.people) { if (!q.obj) continue; out.people++; if (!q.bag) continue; out.carrying++; out.kinds[q.bag.kind] = (out.kinds[q.bag.kind] || 0) + 1; const r = q.bagRig; if (r && r.mesh.parent) out.rigged++;
          if (r && r.where === 'floor') out.floor = (out.floor || 0) + 1; if (r && r.where === 'hand') out.lowest = Math.min(out.lowest, r.mesh.position.y - r.drop - r.h); if (q.bag.kind === 'ruck' && r && r.fit.longHair) out.underHair++; }
        return out; },
      // the smile (smile.js): every full-detail character gets one, fitted to where its own mouth is
      smileAudit: () => { const c = this.crowd, out = { chars: 0, rigs: 0, found: 0, minMoved: 1e9, yMin: 9, yMax: 0, halfMin: 9, halfMax: 0, none: [] }; if (!c || !c.chars) return out;
        for (const ch of c.chars) { if (!ch.node) continue; out.chars++; const p = { char: ch, lod: false }; c._lids(p, c._clone(ch, false)); const r = ch.smileRig;
          if (!r || !p.face) { out.none.push(ch.id); continue; } out.rigs++; if (r.found) out.found++; out.minMoved = Math.min(out.minMoved, r.moved); out.yMin = Math.min(out.yMin, r.mouthY); out.yMax = Math.max(out.yMax, r.mouthY); out.halfMin = Math.min(out.halfMin, r.half); out.halfMax = Math.max(out.halfMax, r.half); }
        return out; },
      waitAudit: () => { const c = this.crowd, v = this.crowdFor, w = this.walker; if (!v || !c.arrive || !c.site || this.mode !== 'explore') return null;
        const PY = v.info.PY, step = (sec) => { for (let i = 0; i < sec * 30; i++) { this.tick(1 / 30); this.sync(1 / 30); } }, out = { n: c.people.length };
        const mid = { x: (v.crowdRect.x0 + v.crowdRect.x1) / 2, z: 0 }; w.place(mid.x, mid.z);
        // 1. the people waiting stand still: nobody paces
        const st0 = c.people.filter((q) => q.mode === 'stand').map((q) => [q, q.x, q.z]); step(8);
        out.standing = st0.length; out.drift = Math.max(0, ...st0.filter(([q]) => q.mode === 'stand' && c.people.includes(q)).map(([q, x, z]) => Math.hypot(q.x - x, q.z - z))); out.pacing = c.people.filter((q) => q.mode === 'walk' && !q.revert).length;
        // 2. someone comes down the stairs, walks to a place and stands there
        const ex = this._exitPoints(v)[0], sr = this._stairRoute(v, ex); out.stairs = !!sr;
        if (sr) { while (c.people.length >= c.max - c.reserve) { const q = c.people.find((x) => x.mode === 'stand'); if (!q) break; c._drop(q); c.people.splice(c.people.indexOf(q), 1); }
          const q = c.arrive(v.crowdRect, PY, { route: sr.down, yAt: sr.yAt, late: 0 }); if (q) { out.y0 = q.y - PY; let yPrev = q.y, rise = 0, t = 0; while (t < 60 && q.mode === 'go') { step(0.5); t += 0.5; rise = Math.max(rise, q.y - yPrev); yPrev = q.y; }
            out.arr = { t, mode: q.mode, state: q.state, y: q.y - PY, rise, onFloor: c._onFloor(q.x, q.z, 0.1), far: Math.hypot(q.x - sr.down[2].x, q.z - sr.down[2].z) }; step(3); out.arr.still = q.sp || 0; } }
        // 3. the player walks up to someone: they stay where they are, look, and turn toward the player
        const cand = c.people.filter((q) => q.mode === 'stand' && q.state === 'stand').map((q) => { for (const sg of [1, -1]) { const a = q.yaw + sg * 1.5, x = q.x - Math.sin(a) * 0.95, z = q.z - Math.cos(a) * 0.95; if (c._onFloor(x, z, 0.15) && !c.people.some((o) => o !== q && Math.hypot(o.x - x, o.z - z) < 0.7)) return { q, x, z }; } return null; }).filter(Boolean)[0];
        if (cand) { const q = cand.q, x0 = q.x, z0 = q.z, yaw0 = q.yaw; w.place(cand.x, cand.z); let looked = 0, maxHead = 0, greeted = false, smiled = 0, faceW = 0; for (let i = 0; i < 8; i++) { step(0.5); smiled = Math.max(smiled, q.att ? q.att.sm || 0 : 0); faceW = Math.max(faceW, q.face ? q.face.morphTargetInfluences[0] : 0); if (q.att && q.att.tgt === 'you') looked++; maxHead = Math.max(maxHead, Math.abs(q.att ? q.att.yaw : 0)); greeted = greeted || !!(q.att && q.att.greeted); }
          const rel = Math.atan2(-(w.x - q.x), -(w.z - q.z)) - q.yaw; out.near = { moved: Math.hypot(q.x - x0, q.z - z0), looked, maxHead, greeted, smiled, face: !!q.face, faceW, turned: Math.abs(Math.atan2(Math.sin(q.yaw - yaw0), Math.cos(q.yaw - yaw0))), off: Math.abs(Math.atan2(Math.sin(rel), Math.cos(rel))), state: q.state, rig: !!q.look }; }
        return out; },
      petAudit: () => { const c = this.crowd, ch = (c.chars || []).find((x) => x.id === 'adult_string_vest'); if (!ch) return null;
        { const ex = c.people.find((x) => x.char === ch && x.obj); if (ex) { c._drop(ex); c.people.splice(c.people.indexOf(ex), 1); } }   // (he may be on the platform already: then add() would give somebody else, a person never being in a crowd twice)
        const q = c.people.find((x) => x.obj && !x.hidden) || { x: 0, z: 0, y: 0 }, p = c.add({ char: ch, x: q.x, z: q.z, y: q.y, yaw: 0, mode: 'stand', static: true, force: true }, c.group); if (!p.obj || !p.pet) return { made: false };
        for (let i = 0; i < 60; i++) c._petStep(p, 1 / 60);
        const r = p.pet.root, o = p.obj, out = { made: true, inScene: r.parent === o.parent && p.pet.lead.parent === o.parent, dist: Math.hypot(r.position.x - o.position.x, r.position.z - o.position.z), dy: r.position.y - p.y, lead: p.pet.leadLen, v: p.pet.h.v };
        c._drop(p); const i = c.people.indexOf(p); if (i >= 0) c.people.splice(i, 1); out.gone = !r.parent && !p.pet; return out; },
      peopleInfo: () => { const c = this.crowd; const w = this.walker; return { maxH: Math.max(...(c.chars || []).map((ch) => c.standHeight(ch, 'stand'))), chars: (c.chars || []).length, eye: w.eyeY() - w.y, sit: w.sit, x: w.x, clips: c.chars && c.chars[0] ? Object.keys(c.chars[0].pools) : [] }; },
      peopleFit: () => { const c = this.crowd; if (!c.chars || !c.fit) return null; const rows = []; let u = null;   // skirt-off-the-legs fit (bodyfit.js): stats per skirted character + the strength switch
        for (const ch of c.chars) { const f = c.fit[ch.id]; if (!f || !f.legs) continue; const L = f.legs, Ll = f.legsLod;
          if (!u) ch.node.traverse((m) => { if (!u && m.material && m.material.userData && m.material.userData.legFit) u = m.material.userData.legFit; });
          rows.push({ id: ch.id, g: L.garments, gLod: Ll ? Ll.garments : 0, slim: L.slim ? L.slim.verts : 0, thigh: +Math.max(...L.radii[0], ...L.radii[2]).toFixed(3) }); }
        const k1 = u ? u.uLegK.value : null; c.setLegFit(0); const k0 = u ? u.uLegK.value : null; c.setLegFit(1);
        return { rows, k1, k0, kEnd: u ? u.uLegK.value : null, web: c.webbing() }; },
      armFit: (ns = 3) => { const c = this.crowd; if (!c.chars || !c.armFit) return null; const kit = c.armKit(), rows = [], SKIP = ['phone', 'talk', 'wave'];   // arms-out-of-the-body fit (bodyfit.js armProbe): burial of the forearms / hands in the clips the crowd really plays
        for (const ch of c.chars) { const probes = [kit.probe(ch, false), kit.probe(ch, true)]; let worst = 0, worstClip = '', n = 0, same = true; const names = [];
          for (const cat of Object.keys(ch.pools)) { for (const clip of ch.pools[cat]) { names.push(clip.name.split('__').pop()); if (SKIP.includes(cat)) continue; n++;
            const o = (ch.pools0[cat] || []).find((a) => a.name === clip.name); if (!o || o.duration !== clip.duration) same = false;
            for (const probe of probes) for (let k = 0; k < ns; k++) { probe.pose(clip, (k / ns) * clip.duration); const d = probe.depth(); const m = Math.max(d.l, d.r); if (m > worst) { worst = m; worstClip = clip.name.split('__').pop(); } } } }
          const o0 = ch.pools0.idle && ch.pools0.idle[0]; let base = 0;   // control: the same measure on the shared, unturned idle clip
          if (o0) for (const probe of probes) for (let k = 0; k < ns; k++) { probe.pose(o0, (k / ns) * o0.duration); const d = probe.depth(); base = Math.max(base, d.l, d.r); }
          rows.push({ id: ch.id, baked: c.armFit[ch.id], clips: n, names, worst: +(worst * 100).toFixed(1), worstClip, same, base: +(base * 100).toFixed(1) }); }
        return rows; },
      doorLeaves: () => { const tv = this.trainView, sv = this.svc, side = sv.doors.L > sv.doors.R ? 'L' : 'R', list = side === 'L' ? tv.doorsL : tv.doorsR; return { double: tv.doubleDoors, side, n: list.length, leaves: list.map((d) => d.leaves.map((l) => l.n.position.z)) }; }, mouse: () => ({ locked: !!this._locked, sens: this.mouse.sens, invertY: this.mouse.invertY, denied: !!this._lockDenied, handlers: !!(this._pd && this._pm && this._plc), yaw: this.look.yaw, pitch: this.look.pitch, hint: this._hintEl ? this._hintEl.style.opacity : null }), mouseMove: (dx, dy, locked) => { this._forceLock = !!locked; try { this._pm({ movementX: dx, movementY: dy, clientX: 0, clientY: 0, pointerId: -9 }); } finally { this._forceLock = false; } }, mouseSet: (o) => { Object.assign(this.mouse, o); }, audioState: () => this.audio.state(), audioStart: () => this.audio.start(), audioSetHidden: (h) => this.audio.setHidden(h), audioMute: (m) => this.audio.setMuted(m), audioSpeak: (t) => this.audio.speak(t), audioChime: () => this.audio.chime('door'), audioDoors: (open, o) => this.audio.doors(open, o), audioBong: () => this.audio.bong(), doorSound: (tv, own, open, side) => this._doorSound(tv, own, open, side), trainEar: (tv, side) => this._trainEar(tv, side),
      railExt: async (i) => { const v = await this._prepare(i); if (!v) return null; v.group.updateMatrixWorld(true); const T = this.THREE, b = new T.Box3(), a = new T.Box3(), p = new T.Vector3(); let z0 = 1e9, z1 = -1e9;
        v.group.traverse((m) => { if (m.isMesh && m.material && /^rail_steel/.test(m.material.name || '')) { m.geometry.computeBoundingBox(); a.copy(m.geometry.boundingBox).applyMatrix4(m.matrixWorld); for (const zz of [a.min.z, a.max.z]) for (const xx of [a.min.x, a.max.x]) for (const yy of [a.min.y, a.max.y]) { p.set(xx, yy, zz); v.group.worldToLocal(p); z0 = Math.min(z0, p.z); z1 = Math.max(z1, p.z); } } });
        return { z0, z1, skipHalf: HALL_FULL }; }, render: () => { this._mgrT = 0; this.sync(0.016); this._draw(this.mode === 'street' && this.street ? this.street.scene : this.scene); },
      setLook: (y, p) => { this.look.yaw = y; this.look.pitch = p; },
      enterStreet: () => this.enterStreet(), leaveStreet: () => this.leaveStreet(), alight: () => this._alight(), board: () => this._boardTrain(), takeCab: () => this._takeCab(),
      setLine: (l) => this.go({ mode: this.mode, line: l, station: this.sel.station }),
      timeScale: (k) => { this.timeScale = k; },
      quality: () => this.quality,
      headroom: () => this.trainView.headroom,
      sweep: async (i, opts) => { await this._prepare(i); return this.sweepStation(i, opts); },
      portal: () => this._toAccess((this.activeStation.anchors.portals || [])[0]), platform: () => this._toPlatform(),
      sweepCurves: async (n, opts) => { await this._prepare(0); return this.sweepCurves(n, opts); },
      loop: (on) => { if (on) this.renderer.setAnimationLoop((t) => this.frame(t)); else this.renderer.setAnimationLoop(null); },
      stats: () => ({ calls: this.renderer.info.render.calls, tris: this.renderer.info.render.triangles, geos: this.renderer.info.memory.geometries, textures: this.renderer.info.memory.textures }),
    };
  }

  dispose() {
    if (this.disposed) return; this.disposed = true;
    this.renderer.setAnimationLoop(null);
    if (this.crowd) this.crowd.clear(); for (const v of Object.values(this.views || {})) if (v && v.saloon) v.saloon.clear();   // hand the characters back to the shared no-repeat registry (people.js IN_USE) before a new sim starts
    removeEventListener('keydown', this._kd, true); removeEventListener('keyup', this._ku, true); removeEventListener('resize', this._onResize); removeEventListener('blur', this._blur);
    const c = this.canvas; c.removeEventListener('pointerdown', this._pd); c.removeEventListener('wheel', this._wh); c.removeEventListener('pointermove', this._pm); c.removeEventListener('pointerup', this._pu); c.removeEventListener('pointercancel', this._pu); document.removeEventListener('pointerlockchange', this._plc); document.removeEventListener('pointerlockerror', this._ple); this._releaseLock(); if (this._hintEl) this._hintEl.remove();
    try { if (document.pointerLockElement === c) document.exitPointerLock(); } catch (e) {}
    this.audio.dispose(); this.hud.dispose(); if (this.rats) this.rats.dispose();
    for (const v of this.stationViews.values()) v.dispose();
    // geometries AND materials/textures (GLB maps, canvas textures) - otherwise every start/dispose cycle leaks ~27 GPU textures
    const texKeys = ['map', 'normalMap', 'roughnessMap', 'metalnessMap', 'aoMap', 'emissiveMap', 'alphaMap', 'bumpMap', 'lightMap'];
    this.scene.traverse((o) => {
      if (o.geometry) o.geometry.dispose();
      if (o.isInstancedMesh && o.dispose) o.dispose();
      const ms = o.material ? (Array.isArray(o.material) ? o.material : [o.material]) : [];
      for (const m of ms) { for (const k of texKeys) if (m[k] && m[k].dispose) m[k].dispose(); m.dispose(); }
    });
    for (const t of [this.tms && this.tms.tex, this.tms && this.tms.tex2]) if (t) t.dispose();
    if (this.street) this.street.dispose();
    const r = this.renderer, s = this.saved; try { if (this.savedPR) r.setPixelRatio(this.savedPR); } catch (e) {} if (s) { r.setClearColor(s.clear, s.alpha); r.toneMapping = s.tm; r.toneMappingExposure = s.exp; r.shadowMap.enabled = s.sh; r.shadowMap.type = s.shT; }
    if (window.__sim && window.__sim.sim === this) delete window.__sim;
  }
}
export { Sim };
