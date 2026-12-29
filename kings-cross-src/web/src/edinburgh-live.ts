// EB is a separate local graph and train layer. No London positions or fleet defaults.
import * as THREE from 'three';
import type { AnchorMap } from '../../core/anchors.ts';
import { buildGraph } from '../../core/graph.ts';
import type { Graph } from '../../core/graph.ts';
import { createMotion } from '../../core/motion.ts';
import type { TrainView } from '../../core/motion.ts';
import type { Car } from '../../core/train.ts';
import { decodeWaverleyAnchorScene, waverleyTrackData } from '../../core/waverley-anchors.ts';
import { createEdinburghKinds } from '../../core/train-neutral.ts';
import type { EdinburghServiceEvidence } from '../../core/train-neutral.ts';
import { bookedSource, firstEvidence, matchBooked, validateFleetTable } from '../../core/edinburgh-diagrams.ts';
import { ptacSource, ptacTimes, validatePtacStore } from '../../core/edinburgh-ptac.ts';
import { createCabLampTracker, RESOLVE_EVERY_MS } from '../../core/cab-lamps.ts';
import type { Departure, LampSubject } from '../../core/cab-lamps.ts';
import { releaseTrainLamps, setCabLight, setTrainLampState } from './train.ts';
import type { PtacStore } from '../../core/edinburgh-ptac.ts';
import type { FleetTable } from '../../core/edinburgh-diagrams.ts';
import { buildNeutralTrain } from './train-neutral.ts';
import { EDINBURGH_FLEET, buildEdinburghTrain, disposeEdinburghTrain } from './edinburgh-fleet.ts';
import { carPoses, standingAt } from './trains-live.ts';
import { TrainLampLights } from './train-lamp-pool.ts';
import type { LampTrain } from './train-lamp-pool.ts';
import type { Pt } from '../../core/geo.ts';
import { createAreaReplay } from './area-replay.ts';
import { backoffMs, createLiveFeed, parseRecording, relayReachable } from './feed.ts';
import type { LiveDependencies, MotionSink, TrainFeed } from './feed.ts';
import { createSignals } from './signals.ts';
import { waverleyW55Heads } from './waverley-lineside-w55.ts';
import type { SignalOverlay } from './signals.ts';
import type { OccupiedSpan } from '../../core/signal-aspects.ts';

/** Through platforms must never inherit the KX buffer-stop marker. */
export function validateEdinburghAnchors(value: unknown, graph: Graph): AnchorMap {
  return validateThroughAnchors(value, graph, 'EB');
}

export function validateThroughAnchors(value: unknown, graph: Graph, area: string): AnchorMap {
  const map = value as AnchorMap & { platformAssociations?: { berth: string; platform: string }[] };
  if (!map || map.area !== area || !Array.isArray(map.anchors) || !Array.isArray(map.unmapped) || !Array.isArray(map.sources)) throw new Error(`${area} anchor map required`);
  const platforms = new Map<string, Set<string>>();
  if (map.platformAssociations !== undefined && !Array.isArray(map.platformAssociations)) throw new Error(`invalid ${area} platform alternatives`);
  for (const a of map.platformAssociations ?? []) {
    if (!a || typeof a.berth !== 'string' || typeof a.platform !== 'string') throw new Error(`invalid ${area} platform alternatives`);
    const refs = platforms.get(a.berth) ?? new Set(); refs.add(a.platform); platforms.set(a.berth, refs);
  }
  const seen = new Set<string>();
  for (const a of map.anchors) {
    if (!a || typeof a !== 'object') throw new Error(`invalid ${area} anchor`);
    const from = graph.pos.get(a.from), to = graph.pos.get(a.to);
    if (!from || !to || typeof a.berth !== 'string' || !/^[A-Za-z0-9_-]{1,64}$/.test(a.berth) || seen.has(a.berth) ||
      !graph.adj.get(a.from)?.some(e => e.a === a.to || e.b === a.to) ||
      !Number.isFinite(a.t) || a.t < 0 || a.t > 1 || !Array.isArray(a.point) || a.point.length !== 2 ||
      a.point.some((v, i) => !Number.isFinite(v) || Math.abs(v - (from[i]! + (to[i]! - from[i]!) * a.t)) > .05) ||
      !Number.isFinite(a.errorM) || a.errorM < 0 || typeof a.evidence !== 'string' || !a.evidence.trim()) throw new Error(`invalid ${area} anchor geometry`);
    if (a.platform !== undefined) throw new Error(`${area} anchor must not claim terminal buffer semantics`);
    if ((platforms.get(a.berth)?.size ?? 0) > 1) throw new Error(`${area} anchor retains conflicting platform alternatives`);
    seen.add(a.berth);
  }
  return map;
}

/** The EB track: the local graph of the scene's rails, on the curves the page draws. */
export function edinburghTrack(geometry: unknown): { data: ReturnType<typeof waverleyTrackData>; graph: Graph } {
  const data = waverleyTrackData(decodeWaverleyAnchorScene(geometry));
  return { data, graph: buildGraph(data, { curves: true }) };
}

export function createEdinburghMotion(geometry: unknown, value: unknown,
  serviceFor?: (description: string, atTime: number) => EdinburghServiceEvidence | undefined, track = edinburghTrack(geometry)) {
  return createThroughMotion('EB', value, track, serviceFor);
}

function createThroughMotion(area: string, value: unknown, track: ReturnType<typeof edinburghTrack>,
  serviceFor?: (description: string, atTime: number) => EdinburghServiceEvidence | undefined) {
  const { data, graph } = track;
  const anchors = validateThroughAnchors(value, graph, area), kinds = createEdinburghKinds(serviceFor, { rows: EDINBURGH_FLEET });
  const motion = createMotion(graph, anchors, { lengthM: kinds.lengthM,
    // ASSUMED conservative station speed until a sourced local restriction table exists.
    defaultSpeedMps: 25 / 3.6, stationSpeedMps: 25 / 3.6, estimatedMotion: false });
  const sink: MotionSink = { advance: motion.advance, apply: (event, at, observed) => {
    if (event.area === area) motion.apply(event, at, observed);
  } };
  return { data, graph, anchors, kinds, motion, sink };
}

/** serviceFor for createEdinburghMotion: the booked table as it stands at each birth (absent: no evidence, so neutral). */
export const bookedServiceFor = (table: () => FleetTable | undefined) =>
  (description: string, atMs: number): EdinburghServiceEvidence | undefined => { const t = table(); return t ? matchBooked(t, description, atMs) : undefined; };

/** serviceFor with PTAC ahead of the booked diagrams, each as it stands at each birth; an absent source is skipped. */
export const fleetServiceFor = (ptac: () => PtacStore | undefined, table: () => FleetTable | undefined) =>
  (description: string, atMs: number): EdinburghServiceEvidence | undefined => {
    const p = ptac(), t = table();
    return firstEvidence(p && ptacSource(p), t && bookedSource(t))(description, atMs);
  };

/**
 * Reads GET /fleet's {booked, ptac} document. Each section is checked on its own: an invalid one is dropped and
 * named in the note, the other still counts. Throws when the body is not that document.
 */
export function readFleetDocument(body: unknown): { booked?: FleetTable; ptac?: PtacStore; note: string } {
  if (typeof body !== 'object' || body === null || Array.isArray(body) || !('booked' in body) || !('ptac' in body) || Object.keys(body).length !== 2) throw new Error('fleet document required');
  const doc = body as { booked: unknown; ptac: unknown };
  let booked: FleetTable | undefined, ptac: PtacStore | undefined;
  const bad: string[] = [];
  if (doc.booked !== null) { try { booked = validateFleetTable(doc.booked); } catch { bad.push('booked table invalid'); } }
  if (doc.ptac !== null) { try { ptac = validatePtacStore(doc.ptac); } catch { bad.push('PTAC store invalid'); } }
  const found = [ptac && `PTAC allocation (${Object.keys(ptac.trains).length} trains)`, booked && `booked diagrams (${booked.workings.length} workings)`].filter(Boolean);
  if (!found.length) throw new Error('no valid fleet section');
  return { booked, ptac, note: `fleet: ${found.join(' + ')}${bad.length ? ` (${bad.join(', ')})` : ''}` };
}

/** Before its planned arrival by more than this, a held through train is taken to be short of the platform (when the anchors name no platform berths). */
export const THROUGH_EARLY_MS = 5 * 60_000;
/**
 * The cab-lamp subject of a Waverley train (core/cab-lamps.ts), and its departure: only a through train (PTAC plans both an
 * Edinburgh arrival and departure under its headcode) is planned. It stands at a platform when it is held (not blocked) with its
 * nose at the anchor of its last berth, and that berth is one of the anchors' platform berths (`stops`, berth to anchor point);
 * where the anchors name none (`platformBerths` false: the anchor of any berth), from shortly before its planned arrival. Every other train (one that
 * terminates here and reverses, which the model cannot reverse, or one with no PTAC record) stays in service state.
 */
export function waverleyLampSubject(view: TrainView, times: ReturnType<typeof ptacTimes>, stops: { platformBerths: boolean; pointOf: (berth: string) => Pt | undefined },
  nowMs: number): { subject: LampSubject; departure?: Departure } {
  const through = times?.arrivalMs != null && times.departureMs != null ? times as { arrivalMs: number; departureMs: number } : undefined;
  const point = stops.pointOf(view.lastBerth);
  const there = standingAt(view, point && { point }) && (stops.platformBerths || (!!through && nowMs >= through.arrivalMs - THROUGH_EARLY_MS));
  const atPlatform = !!through && there;
  return { subject: { id: view.id, description: view.description, reversals: view.reversals, atPlatform },
    ...(through ? { departure: { departureMs: through.departureMs, source: 'ptac' as const } } : {}) };
}

export function edinburghLiveDependencies(deps: LiveDependencies = {}): LiveDependencies {
  return throughLiveDependencies('EB', deps);
}

function throughLiveDependencies(area: string, deps: LiveDependencies = {}): LiveDependencies {
  const source = deps.source ?? (url => new EventSource(url));
  return { ...deps, source: () => source(`/relay/events?area=${area}`) };
}

/** The track a train covers, as node pairs (core/signal-aspects.ts); a fading train has left the TD picture. */
export function edinburghOccupancy(views: readonly TrainView[]): OccupiedSpan[] {
  return views.filter(v => v.state !== 'fading').flatMap(v => v.occupied.map(o => ({ a: o.edge.a, b: o.edge.b, fromT: o.fromT, toT: o.toT })));
}
/** How often the signal heads read the trains again (ms): aspects change with sections, not with frames. */
export const SIGNAL_OCCUPANCY_MS = 500;

export interface ThroughLiveOptions {
  geometry: unknown; scene: THREE.Scene; camera: THREE.Camera; parent: HTMLElement;
  mode: 'auto' | 'live' | 'replay' | 'demo' | 'none'; date: string; speed: number; hostname: string;
  fetchImpl?: typeof fetch; liveDependencies?: LiveDependencies;
  /** The public OSM signal overlay (data/waverley-signals.json); absent or null, no signal heads. */
  signals?: SignalOverlay | null;
  /** How often the heads read the trains again (ms, default SIGNAL_OCCUPANCY_MS). */
  signalOccupancyMs?: number;
}

export function createEdinburghLive(options: ThroughLiveOptions) {
  return createThroughLive(options);
}

export function createThroughLive(options: ThroughLiveOptions, perth?: { area: string; track: ReturnType<typeof edinburghTrack> }) {
  const area = perth?.area ?? 'EB';
  const group = new THREE.Group(); group.name = perth ? `perth-${area.toLowerCase()}-trains` : 'edinburgh-eb-trains'; options.scene.add(group);
  const track = perth?.track ?? edinburghTrack(options.geometry);
  // The heads stand by the drawn curves, four instanced draws for them all. Their aspects come from the EB feed's S-class
  // red/not-red where the private table decodes one, and are otherwise inferred from the trains ahead (Arthur, 12 Nov).
  const signals = options.signals ? createSignals(options.signals, options.scene, { area, track: track.graph, platforms: track.data.platforms,
    infer: true, instanced: true, ...(perth ? {} : { dressed: waverleyW55Heads() }), ...(options.fetchImpl ? { fetchImpl: options.fetchImpl } : {}) }) : undefined;
  let occupancyAt = -Infinity;
  // the pool of light ahead of each lit headlamp and the halo round each lit lens: two instanced draws for all the trains of this scene (train-lamp-pool.ts)
  const lights = new TrainLampLights(); options.scene.add(lights.group);
  const labels = options.parent.ownerDocument.createElement('div'); labels.className = perth ? 'perth-train-labels' : 'edinburgh-train-labels';
  labels.style.cssText = 'position:fixed;inset:0;pointer-events:none;z-index:3;overflow:hidden'; options.parent.append(labels);
  const drawn = new Map<number, { group: THREE.Group; label: HTMLSpanElement }>();
  const lampTrains: LampTrain[] = [];
  let session: ReturnType<typeof createEdinburghMotion> | undefined, feed: TrainFeed | undefined;
  let replay: ReturnType<typeof createAreaReplay> | undefined, disposed = false, loading = false, retryAt = 0, attempt = 0;
  let connection = `live trains unavailable; private ${area} anchors required`, error: string | undefined;
  // The fleet evidence (private, from the relay): PTAC allocations first, then the booked diagrams. Without either every
  // train is the neutral assumed fleet.
  let fleet: FleetTable | undefined, ptac: PtacStore | undefined, fleetNote = 'fleet: no evidence; neutral';
  const fetchImpl = options.fetchImpl ?? fetch, abort = new AbortController();
  const loadFleet = async (): Promise<void> => {
    fleet = undefined; ptac = undefined; fleetNote = 'fleet: no evidence; neutral';
    try {
      const response = await fetchImpl('/relay/fleet?area=EB', { cache: 'no-store', signal: AbortSignal.any([abort.signal, AbortSignal.timeout(10_000)]) });
      if (!response.ok) { fleetNote = `fleet: no evidence (${response.status === 404 ? 'no table' : response.status}); neutral`; return; }
      const doc = readFleetDocument(await response.json());
      fleet = doc.booked; ptac = doc.ptac; fleetNote = doc.note;
    } catch { fleetNote = 'fleet: no evidence (table unreadable or invalid); neutral'; }
  };
  const load = async (): Promise<void> => {
    if (disposed || loading || session || ['none', 'demo'].includes(options.mode) || !relayReachable(options.hostname)) return;
    loading = true;
    try {
      const response = await fetchImpl(`/relay/anchors?area=${area}`, { cache: 'no-store', signal: AbortSignal.any([abort.signal, AbortSignal.timeout(10_000)]) });
      if (!response.ok) throw new Error(`${area} anchors unavailable (${response.status})`);
      // serviceFor reads the table as it stands at each birth; the fleet is fetched below, before any train can be born.
      const candidate = createThroughMotion(area, await response.json(), track, perth ? undefined : fleetServiceFor(() => ptac, () => fleet));
      if (!candidate.anchors.anchors.length) throw new Error(`${area} positions/headings unresolved; no placed anchors`);
      // the heads hear what the trains hear: the S-class bytes and the snapshots that replace them
      const sink: MotionSink = signals ? { advance: candidate.sink.advance, apply: (event, at, observed) => {
        candidate.sink.apply(event, at, observed); if (event.area === area) signals.apply({ t: at, e: event });
      } } : candidate.sink;
      if (!perth) await loadFleet();
      if (options.mode === 'replay') {
        const recording = await fetchImpl(`/relay/recording?area=${area}&date=${encodeURIComponent(options.date)}`, { cache: 'no-store', signal: AbortSignal.any([abort.signal, AbortSignal.timeout(30_000)]) });
        if (!recording.ok) throw new Error(`${area} recording unavailable (${recording.status})`);
        replay = createAreaReplay(area, parseRecording(await recording.text()), sink, options.speed);
      }
      if (disposed) return;
      session = candidate; error = undefined;
      signals?.setAnchors(candidate.anchors, candidate.graph);
      void signals?.loadTable();
      if (replay) connection = `frozen ${area} replay`;
      else feed = createLiveFeed(sink, text => {
        connection = text;
        // A disconnected or invalid live stream cannot support a current aspect (as at King's Cross).
        if (!['connected', 'playing', 'recording ended'].includes(text)) signals?.reset();
      }, throughLiveDependencies(area, options.liveDependencies));
    } catch (err) {
      if (!disposed) { error = (err as Error).message; connection = `live trains unavailable; ${error}`; retryAt = performance.now() + backoffMs(attempt++); }
    } finally { loading = false; }
  };
  const disposeTrain = (train: THREE.Group): void => {
    // the lamp geometry setTrainLampState gave the train back to the one it was built with, which the row's disposer frees
    releaseTrainLamps(train);
    // Each builder shares plain()/bogies and owns its other geometry; its row says how to free it.
    disposeEdinburghTrain(train);
  };
  // Waverley through trains leave by their leading end (core/cab-lamps.ts), at PTAC's planned departure
  let lampDepartures = new Map<number, Departure>();
  const lamps = createCabLampTracker({ terminus: false, resolve: () => lampDepartures });
  let lampStore: PtacStore | undefined, lampStops: { anchors: AnchorMap; platformBerths: boolean; pointOf: (berth: string) => Pt | undefined } | undefined;
  // PTAC's times for a description, looked up again after RESOLVE_EVERY_MS of the scene's clock (londonWallMs is not free every frame)
  const timesCache = new Map<string, { atMs: number; times: ReturnType<typeof ptacTimes> }>();
  const timesFor = (description: string, nowMs: number): ReturnType<typeof ptacTimes> => {
    const hit = timesCache.get(description);
    if (hit && nowMs >= hit.atMs && nowMs - hit.atMs < RESOLVE_EVERY_MS) return hit.times;
    const times = ptac ? ptacTimes(ptac, description, nowMs) : undefined;
    timesCache.set(description, { atMs: nowMs, times });
    return times;
  };
  const updateLamps = (views: readonly TrainView[]): void => {
    if (!session) return;
    if (ptac !== lampStore) { lampStore = ptac; timesCache.clear(); lamps.invalidate(); }
    const nowMs = replay?.timeMs() ?? Date.now();
    if (lampStops?.anchors !== session.anchors) {
      const anchors = session.anchors, associations = (anchors as AnchorMap & { platformAssociations?: { berth: string }[] }).platformAssociations ?? [];
      const berths = new Set(associations.map(a => a.berth)), points = new Map(anchors.anchors.map(a => [a.berth, a.point]));
      lampStops = { anchors, platformBerths: berths.size > 0, pointOf: berth => berths.size && !berths.has(berth) ? undefined : points.get(berth) };
    }
    for (const description of [...timesCache.keys()]) if (!views.some(v => v.description === description)) timesCache.delete(description);
    const planned = views.map(view => waverleyLampSubject(view, timesFor(view.description, nowMs), lampStops!, nowMs));
    lampDepartures = new Map(planned.flatMap(p => p.departure ? [[p.subject.id, p.departure] as const] : []));
    for (const [id, plan] of lamps.update(planned.map(p => p.subject), nowMs)) {
      const item = drawn.get(id);
      if (!item) continue;
      setTrainLampState(item.group, plan);
      setCabLight(item.group, plan.cabLit);
    }
  };
  const update = (views: TrainView[]): void => {
    const present = new Set(views.map(v => v.id));
    for (const [id, item] of drawn) if (!present.has(id)) { item.group.removeFromParent(); item.label.remove(); disposeTrain(item.group); drawn.delete(id); lamps.forget(id); }
    for (const view of views) {
      const choice = session!.kinds.formationFor(view)!;
      let item = drawn.get(view.id);
      if (!item) {
        const train = perth ? buildNeutralTrain(undefined, true) : buildEdinburghTrain(choice) ?? buildNeutralTrain();
        const label = labels.ownerDocument.createElement('span'); label.style.cssText = 'position:absolute;font:11px system-ui;color:white;background:#27323cdd;padding:3px 5px;border-radius:4px;white-space:nowrap;transform:translate(-50%,-100%)';
        Object.assign(train.userData, { area, id: view.id, kind: choice.kind, allocation: choice.allocation, length: view.lengthM });
        group.add(train); labels.append(label); item = { group: train, label }; drawn.set(view.id, item);
      }
      Object.assign(item.group.userData, { description: view.description, formationNote: choice.note });
      item.label.textContent = `${view.description} · ${choice.label}`;
      for (const car of item.group.children) car.visible = false;
      for (const pose of carPoses<Pick<Car, 'index' | 'end' | 'bogies'>>(session!.graph, view, choice.layout)) {
        const car = item.group.getObjectByName(`car-${pose.car.index}`)!;
        car.visible = true; car.position.set(pose.position[0], 0, pose.position[1]); car.rotation.y = pose.rotationY; car.scale.z = pose.scaleZ;
        for (const [k, sample] of [pose.frontBogie, pose.rearBogie].entries()) {
          const bogie = car.getObjectByName(`bogie-${pose.car.index}-${k}`);
          if (bogie) bogie.rotation.y = Math.atan2(sample.back[0], sample.back[1]) - pose.rotationY;
        }
      }
      const p = new THREE.Vector3(view.leading.point[0], 5, view.leading.point[1]).project(options.camera);
      item.label.hidden = !group.visible || Math.abs(p.x) > 1 || Math.abs(p.y) > 1 || p.z < -1 || p.z > 1;
      item.label.style.left = `${(p.x + 1) * 50}%`; item.label.style.top = `${(1 - p.y) * 50}%`;
      item.group.visible = view.opacity > 0;
    }
    updateLamps(views);
    // one accumulate-then-commit for the scene's trains, after their cars are posed and their lamps set
    lights.begin();
    lampTrains.length = 0;
    for (const view of views) { const item = drawn.get(view.id); if (item) { lights.add(item.group, view.opacity); lampTrains.push({ group: item.group, opacity: view.opacity }); } }
    lights.commit();
  };
  return {
    group, load, timeMs: () => replay?.timeMs() ?? 0,
    /** the trains drawn at the last frame, as the lamps see them (main.ts gives them to the headlamps' light, train-headlamp-light.ts) */
    lampTrains: (): readonly LampTrain[] => lampTrains,
    setSignalNightLevel: (level: number) => signals?.setNightLevel(level),
    state: () => ({ area, ready: !!session, connection, error, anchors: session?.anchors, trains: session?.motion.trains() ?? [], signals }),
    status: (): string => {
      const heads = signals?.counts();
      return `${perth ? area : 'Edinburgh Waverley'}: ${connection}${session ? ` · ${drawn.size} trains · ${fleetNote} · provisional berth positions/headings` : ''}${heads ? ` · signals: ${heads.drawn} drawn, ${heads.decoded} lit` : ''}`;
    },
    frame(dt: number, selected: boolean, utcMs?: number): void {
      group.visible = selected; lights.group.visible = selected; labels.hidden = !selected;
      if (selected && performance.now() >= retryAt) void load();
      feed?.advance(dt); replay?.frame(dt, utcMs && utcMs > 0 ? utcMs : undefined);
      if (session) update(session.motion.trains());
      // no session (no relay, no anchors, demo): nothing is known of the trains, and every inferred aspect stays dark
      if (signals && selected && performance.now() - occupancyAt >= (options.signalOccupancyMs ?? SIGNAL_OCCUPANCY_MS)) {
        occupancyAt = performance.now(); signals.setOccupancy(session ? edinburghOccupancy(session.motion.trains()) : undefined);
      }
    },
    dispose(): void { disposed = true; abort.abort(); feed?.dispose(); signals?.dispose(); for (const item of drawn.values()) { disposeTrain(item.group); item.label.remove(); } drawn.clear(); group.removeFromParent(); lights.dispose(); labels.remove(); },
  };
}
