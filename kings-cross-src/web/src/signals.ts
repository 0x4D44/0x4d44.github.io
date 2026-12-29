import * as THREE from 'three';
import { qualifiesSignalEvidence, signalStates, updateBytes } from '../../core/sclass.ts';
import type { ByteState, SignalEvidence, SignalHypothesis, TimedTdEvent } from '../../core/sclass.ts';
import { combineAspect, inferAspects } from '../../core/signal-aspects.ts';
import type { Aspect, AspectHead, OccupiedSpan } from '../../core/signal-aspects.ts';
import type { AnchorMap, BerthAnchor } from '../../core/anchors.ts';
import { edgePoint } from '../../core/graph.ts';
import type { Graph } from '../../core/graph.ts';
import { isSurfacePlatform, longAxis, platformSouthEnd, stationPlatforms } from '../../core/station.ts';
import type { Platform } from '../../core/osm.ts';
import type { Pt } from '../../core/geo.ts';
import type { DressedHeads } from './waverley-lineside-w55.ts';
import { addHeadlampBasic } from './train-headlamp-light.ts';

type SignalGraph = Pick<Graph, 'pos'> & Partial<Pick<Graph, 'edges'>>;

/** Follow the buffer's own rail to the OSM platform's north-end plane, not a nearby line. */
export function platformStarter(anchor: BerthAnchor, graph: SignalGraph, platform: Platform | undefined): BerthAnchor | undefined {
  if (!platform || !isSurfacePlatform(platform) || platform.pts.length < 3 || platform.pts.some(p => p.length !== 2 || !p.every(Number.isFinite))) return;
  const shape = longAxis(platform.pts);
  if (!Number.isFinite(shape.length) || shape.length < 30 || shape.length <= shape.width * 2) return;
  const axis: Pt = shape.axis[1] > 0 ? [-shape.axis[0], -shape.axis[1]] : shape.axis;
  if (axis[1] > -.5) return;
  const dot = (point: Pt): number => point[0] * axis[0] + point[1] * axis[1];
  const north = Math.max(...platform.pts.map(dot));
  const south = platformSouthEnd(platform.pts);
  if (Math.hypot(anchor.point[0] - south[0], anchor.point[1] - south[1]) > 30 || north - dot(anchor.point) < 30) return;
  const edges = graph.edges ?? [];
  const first = edges.find(e => !e.tunnel && ((e.a === anchor.from && e.b === anchor.to) || (e.a === anchor.to && e.b === anchor.from)));
  if (!first) return;
  const from = graph.pos.get(anchor.from), to = graph.pos.get(anchor.to);
  if (!from || !to) return;
  let edge = first, point = anchor.point;
  let node = dot(from) > dot(to) ? anchor.from : anchor.to;
  let behind = node === anchor.from ? anchor.to : anchor.from;
  let distance = 0;
  const visited = new Set<typeof first>();
  while (!visited.has(edge)) {
    visited.add(edge);
    const next = graph.pos.get(node), start = graph.pos.get(behind);
    if (!next || !start) return;
    const advance = dot(next) - dot(point), length = Math.hypot(next[0] - point[0], next[1] - point[1]);
    if (advance < -1e-6 || distance > shape.length + 60) return;
    if (advance > 0 && dot(next) >= north) {
      const fraction = (north - dot(point)) / advance;
      if (distance + length * fraction > shape.length + 60) return;
      const stop: Pt = [point[0] + (next[0] - point[0]) * fraction, point[1] + (next[1] - point[1]) * fraction];
      const across = (p: Pt): number => p[0] * -axis[1] + p[1] * axis[0];
      const sides = platform.pts.map(across), lateral = across(stop);
      if (lateral < Math.min(...sides) - 10 || lateral > Math.max(...sides) + 10 || next[1] >= start[1]) return;
      const length2 = (next[0] - start[0]) ** 2 + (next[1] - start[1]) ** 2;
      const t = ((stop[0] - start[0]) * (next[0] - start[0]) + (stop[1] - start[1]) * (next[1] - start[1])) / length2;
      return { ...anchor, from: behind, to: node, t, point: stop, evidence: `${anchor.evidence}; starter inferred at OSM platform north end` };
    }
    distance += length;
    const incoming: Pt = [next[0] - start[0], next[1] - start[1]];
    const norm = Math.hypot(...incoming);
    const onward = edges.filter(e => e !== edge && !e.tunnel && !visited.has(e) && (e.a === node || e.b === node)).flatMap(e => {
      const other = e.a === node ? e.b : e.a, target = graph.pos.get(other);
      if (!target || dot(target) <= dot(next) || target[1] >= next[1]) return [];
      const dx = target[0] - next[0], dz = target[1] - next[1];
      const alignment = (incoming[0] * dx + incoming[1] * dz) / (norm * Math.hypot(dx, dz));
      return alignment >= .7 ? [{ edge: e, other, alignment }] : [];
    }).sort((a, b) => b.alignment - a.alignment);
    // A fork without a clearly straighter continuation cannot identify this platform's rail.
    if (!onward.length || onward[1] && onward[0]!.alignment - onward[1].alignment < .1) return;
    point = next; behind = node; node = onward[0]!.other; edge = onward[0]!.edge;
  }
}

/** Public OSM review only. TD identities and learned byte associations never belong here. */
export interface PublicSignalReview {
  id: number; status: 'reviewed' | 'uncertain'; reviewedAt: string;
  point: [number, number]; wayId: number; from: number; to: number;
  direction: string; rawPosition: string | null; side: 'left' | 'right' | 'over-track' | 'uncertain';
  nodeVersion: number; wayVersion: number; latitude: number; longitude: number;
  adjoiningWays?: { id: number; version: number; role: string }[];
  evidence: string[]; reason: string; previousPost: [number, number];
}
export interface OverlaySignal {
  id: number;
  /** Builder input coordinate; the runtime uses edge.point, so bundled entries may omit this duplicate. */
  point?: [number, number];
  ref?: string;
  direction?: string;
  kinds: string[];
  edge: { wayId: number; from: number; to: number; t: number; point: [number, number] };
  travel: [number, number];
  /** Derived as -travel by the builder; runtime entries may omit this duplicate. */
  facing?: [number, number];
  side: 'left' | 'right' | 'over-track';
  sideSource: 'osm' | 'assumed-left';
  /** The aspects its OSM states tag lists (4: it can show double yellow); absent, three. */
  aspects?: 3 | 4;
  berth?: string;
  review: 'osm-ref-match' | 'topology' | 'unreviewed';
  /** Geographic review is independent of the berth identity above. Heights/offsets remain schematic. */
  positionReview?: Pick<PublicSignalReview, 'status'> & Partial<Pick<PublicSignalReview, 'reason'>>;
}
export interface SignalOverlay { attribution: string; signals: OverlaySignal[] }
export type SignalEvent = TimedTdEvent | { t: number; e: { kind: 'snapshot'; area: string; berths?: unknown; sclass?: unknown } };
export interface DrawnSignal {
  signal: OverlaySignal & { facing: [number, number] }; group: THREE.Group;
  /** The live feed's red/not-red; with `infer`, combined with the aspect inferred from the trains ahead (core/signal-aspects.ts). */
  state: Aspect;
  inferredPosition: boolean;
  label: string;
  mappingSource?: 'reference' | 'nearby' | 'private-topology' | 'td-anchor';
}

/**
 * How one TD area's OSM signal refs name its berths. Public conventions only: a ref is an OSM tag, and the rule
 * says which part of it is the TD berth. An area with no rule binds no head by its ref (its heads are placed by
 * the private anchors, or stay unbound).
 */
export interface SignalRefRule {
  /**
   * A ref, with or without its panel prefix and with an optional variant suffix, to its berth: its capture groups
   * joined, so a berth can keep a letter the ref spaces off from its number.
   */
  berth: RegExp;
  /** Only the fully prefixed form: an exact identity even where OSM leaves the signal's type untagged. */
  prefixed: RegExp;
  /** The prefix a report puts before a berth that is all digits. */
  prefix: string;
}
export const SIGNAL_REF_RULES: Readonly<Record<string, SignalRefRule>> = {
  Y9: { berth: /^(?:YA\s*)?(\d{4})[A-Z]?$/i, prefixed: /^YA\s*\d{4}[A-Z]?$/i, prefix: 'YA' },
  // Edinburgh's OSM plates read "E 489" or "E489": the berth is the letter and the three digits, unspaced. A two-letter
  // suffix (a banner repeater, "BR") and the "EH" plates are not bound. Matched against the EB feed's berths at runtime.
  EB: { berth: /^(E)\s*(\d{3})[A-Z]?$/, prefixed: /^E\s*\d{3}[A-Z]?$/, prefix: 'E' },
};

/** A suffix is a signal variant, not a different TD berth. Foreign area prefixes stay separate. */
export function signalRefBerth(ref: string | undefined, rule: SignalRefRule | null = SIGNAL_REF_RULES.Y9!): string | undefined {
  const match = rule ? ref?.match(rule.berth) : undefined;
  return match ? match.slice(1).filter((part) => part !== undefined).join('') || undefined : undefined;
}

const object = (v: unknown): v is Record<string, unknown> => v !== null && typeof v === 'object' && !Array.isArray(v);
const count = (v: unknown): v is number => Number.isSafeInteger(v) && (v as number) >= 0;
function evidence(v: unknown): v is SignalEvidence {
  if (!object(v) || !count(v.trials) || !count(v.support) || !count(v.contradictions) || !count(v.unmatchedCycles) ||
      v.support + v.contradictions !== v.trials) return false;
  const raw = v as Record<string, unknown>;
  const legacy = raw.recall === undefined;
  const denominator = v.support + v.unmatchedCycles;
  const expectedPrecision = denominator === 0 ? null : v.support / denominator;
  const expectedRecall = v.trials === 0 ? null : v.support / v.trials;
  const precisionValid = v.precision === expectedPrecision || (typeof v.precision === 'number' && typeof expectedPrecision === 'number' &&
    Number.isFinite(v.precision) && Math.abs(v.precision - expectedPrecision) < 1e-12);
  const recallValid = legacy || raw.recall === expectedRecall || (typeof raw.recall === 'number' && typeof expectedRecall === 'number' &&
    Number.isFinite(raw.recall) && Math.abs(raw.recall - expectedRecall) < 1e-12);
  const legacyConsistent = !legacy || (v.unmatchedCycles === v.contradictions &&
    (v.trials === 0 ? v.precision === null : typeof v.precision === 'number' && Math.abs(v.precision - expectedRecall!) < 1e-12));
  return precisionValid && recallValid && legacyConsistent;
}
export function validatedSignalHypotheses(value: unknown, area = 'Y9'): SignalHypothesis[] {
  if (!object(value) || value.area !== area || !Array.isArray(value.hypotheses)) return [];
  const result: SignalHypothesis[] = [];
  for (const h of value.hypotheses) {
    if (!object(h) || typeof h.id !== 'string' || !h.id || typeof h.berth !== 'string' || !h.berth ||
        (h.kind !== undefined && h.kind !== 'proceed' && h.kind !== 'route') ||
        (h.to !== undefined && (typeof h.to !== 'string' || !h.to)) ||
        typeof h.address !== 'string' || !/^[\dA-F]{2,4}$/.test(h.address) ||
        h.address !== Number.parseInt(h.address, 16).toString(16).toUpperCase().padStart(2, '0') ||
        !Number.isInteger(h.bit) || (h.bit as number) < 0 || (h.bit as number) > 7 ||
        (h.proceedValue !== 0 && h.proceedValue !== 1) || (h.status !== 'decoded' && h.status !== 'unknown') ||
        typeof h.reason !== 'string' || !evidence(h.training) || !evidence(h.heldOut)) return [];
    result.push(structuredClone(h) as unknown as SignalHypothesis);
  }
  // A JSON status cannot resolve competing training associations. Proceed and route
  // candidates for one berth are distinct; route candidates are keyed by destination.
  const kind = (h: SignalHypothesis): 'proceed' | 'route' => h.kind ?? 'proceed';
  return result.map((h) => result.some((other) => other !== h && (
    (other.berth === h.berth && kind(other) === kind(h) && other.to === h.to) ||
    (other.address === h.address && other.bit === h.bit)
  )) ? { ...h, status: 'unknown' } : h);
}

/** A stop signal's colour-light head: OSM main or combined (main and distant in one head). */
const aspectBearing = (signal: OverlaySignal): boolean => signal.kinds.includes('main') || signal.kinds.includes('combined');
/** Lamp colours: unknown is the dark grey lamp. */
const LAMP: Readonly<Record<Aspect, number>> = { proceed: 0x35ff69, preliminary: 0xffc21a, caution: 0xffc21a, danger: 0xff2929, unknown: 0x666666 };
const LENS_RADIUS = .19;

/** A facing aspect uses its existing lens mesh for the disc of optical glare.
 * The directional falloff and ordinary depth test keep housings and trains opaque. */
/** What an unlit painted signal post or box keeps of its day colour at full night (MeshBasic: it takes no scene light of its own). The first
 *  try, 0.12, left wv-waverley-bridge-mound's posts at sRGB 79 (MEASURED; main 215), still paler than the dark platform ends round them;
 *  0.04 for about the night's grey on the unlit ironwork. ASSUMED. */
export const SIGNAL_PAINT_NIGHT = .04;
function darkenAtNight(material: THREE.MeshBasicMaterial, level: THREE.IUniform<number>): void {
  if (material.userData.signalPaintNight) return;
  material.userData.signalPaintNight = true;
  const prior = material.onBeforeCompile, key = material.customProgramCacheKey();
  material.onBeforeCompile = (shader, renderer) => {
    prior.call(material, shader, renderer);
    shader.uniforms.uSignalPaintNight = level;
    shader.fragmentShader = shader.fragmentShader.replace('#include <common>', '#include <common>\nuniform float uSignalPaintNight;')
      .replace('#include <opaque_fragment>', `outgoingLight *= mix( 1.0, ${SIGNAL_PAINT_NIGHT.toFixed(2)}, uSignalPaintNight );\n#include <opaque_fragment>`);
  };
  material.customProgramCacheKey = () => `${key}+signal-paint-night`;
}
function signalLensAtNight(day: THREE.MeshBasicMaterial, level: THREE.IUniform<number>, origin: THREE.Vector3, pull = 0): THREE.MeshBasicMaterial {
  const material = day.clone();
  material.transparent = true;
  material.depthWrite = false;
  material.onBeforeCompile = shader => {
    shader.uniforms.uSignalNight = level;
    shader.uniforms.uSignalLens = { value: origin };
    shader.uniforms.uSignalColour = { value: day.color };
    const varyings = 'uniform float uSignalNight;\nvarying vec2 vSignalDisc;\nvarying float vSignalFacing;';
    shader.vertexShader = shader.vertexShader
      .replace('#include <common>', `#include <common>\n${varyings}\nuniform vec3 uSignalLens, uSignalColour;`)
      .replace('#include <project_vertex>', `#include <project_vertex>
vec3 signalColour = uSignalColour;
vec4 signalCentre = vec4( uSignalLens, 1.0 );
vec4 signalAxis = vec4( 0.0, 0.0, 1.0, 0.0 );
#ifdef USE_INSTANCING
  signalCentre = instanceMatrix * signalCentre;
  signalAxis = instanceMatrix * signalAxis;
#endif
#ifdef USE_INSTANCING_COLOR
  signalColour *= instanceColor;
#endif
signalCentre = modelViewMatrix * signalCentre;
signalAxis = modelViewMatrix * signalAxis;
float signalChroma = max( max( signalColour.r, signalColour.g ), signalColour.b )
                  - min( min( signalColour.r, signalColour.g ), signalColour.b );
vSignalFacing = smoothstep( 0.16, 0.58, dot( normalize( signalAxis.xyz ), normalize( -signalCentre.xyz ) ) )
              * step( 0.15, signalChroma );
vSignalDisc = ( mvPosition.xy - signalCentre.xy ) / ${LENS_RADIUS};
if ( vSignalFacing > 0.0 ) {
  float signalGlareRadius = max( 0.34, -0.008 * signalCentre.z );
  mvPosition.xy = signalCentre.xy + vSignalDisc * mix( ${LENS_RADIUS}, signalGlareRadius, vSignalFacing * uSignalNight );
${pull ? `  mvPosition.xyz *= 1.0 + ${pull.toFixed(2)} / min( mvPosition.z, -1.0 ); // nearer along its own ray: over its hood\n` : ''}  gl_Position = projectionMatrix * mvPosition;
}`);
    shader.fragmentShader = shader.fragmentShader
      .replace('#include <common>', `#include <common>
${varyings}
float signalGlare( float r ) {
  return 0.82 * ( 1.0 - smoothstep( 0.20, 0.46, r ) )
       + 0.18 * ( 1.0 - smoothstep( 0.36, 1.0, r ) );
}
vec3 signalGlareLight( vec3 colour, float r ) {
  return mix( 1.4 * colour, vec3( 1.0 ), 0.32 * ( 1.0 - smoothstep( 0.0, 0.37, r ) ) );
}`)
      .replace('#include <opaque_fragment>', `
if ( vSignalFacing > 0.0 ) {
  float radius = length( vSignalDisc );
  float glare = vSignalFacing * uSignalNight;
  diffuseColor.a *= mix( 1.0, signalGlare( radius ), glare );
  outgoingLight = mix( outgoingLight, signalGlareLight( outgoingLight, radius ), glare );
}
#include <opaque_fragment>`)
      .replace('#include <tonemapping_fragment>', `
if ( vSignalFacing <= 0.0 ) {
  #include <tonemapping_fragment>
}`);
  };
  material.customProgramCacheKey = () => pull ? 'signal-aspect-glare-pulled' : 'signal-aspect-glare';
  return material;
}

const colour = new THREE.Color();
/** What an overlay head's label says of where it stands. */
function overlayLabel(signal: OverlaySignal): string {
  const detail = signal.positionReview?.status === 'reviewed' ? 'reviewed track position and side; height/offset schematic'
    : signal.positionReview?.reason ?? (signal.side === 'over-track' ? 'bridge mounting; height unmeasured' : 'side not evidenced by a public position review');
  return `Signal ${signal.ref ?? signal.id} · OSM position · ${signal.positionReview?.status === 'reviewed' ? '' : 'uncertain: '}${detail}`;
}

/** Node-safe geometry and a conservative, local-relay-only byte controller. Fetch is explicit. */
export function createSignals(overlay: SignalOverlay, parent: THREE.Object3D,
  options: { fetchImpl?: typeof fetch; area?: string;
    /** the area's OSM platforms (KxData.platforms), for the platform starters; none, no starters */
    platforms?: readonly Platform[];
    /** how the area's OSM refs name berths; SIGNAL_REF_RULES[area] unless given, and null binds no head by ref */
    refRule?: SignalRefRule | null;
    /** the track's curves (buildGraph(data, { curves: true })): heads stand off the curved centre line, square to it */
    track?: Pick<Graph, 'pos' | 'shapes'> & Partial<Pick<Graph, 'adj'>>;
    /** infer yellows and greens from setOccupancy (needs track.adj); off, a head shows only the feed's red/not-red */
    infer?: boolean;
    /**
     * draw the overlay's heads as one instanced mesh to a part (post, box, lamp, and the second lamp of four-aspect heads):
     * four draws for every head, not five a head. Each head keeps its (empty) group for its pose, label and userData.
     * A head inferred from TD is drawn as its own group either way.
     */
    instanced?: boolean;
    /** With `instanced`: the heads' own geometry, shaded in its vertex colours (waverley-lineside-w55.ts). A lamp with no known aspect
     *  is dark glass (`unlit`) by day and night, in place of the grey disc. */
    dressed?: DressedHeads } = {}) {
  const area = options.area ?? 'Y9';
  const refRule = options.refRule === null ? undefined : options.refRule ?? SIGNAL_REF_RULES[area];
  const refBerth = (ref: string | undefined): string | undefined => signalRefBerth(ref, refRule ?? null);
  // An area named by the caller asks the relay for its own table; the bare route is the relay's default area.
  const tableUrl = options.area === undefined ? '/relay/sclass' : `/relay/sclass?area=${encodeURIComponent(area)}`;
  const records: DrawnSignal[] = [];
  const resources = new Set<THREE.BufferGeometry | THREE.Material>();
  const lamps = new Map<DrawnSignal, THREE.Mesh<THREE.SphereGeometry, THREE.MeshBasicMaterial>>();
  const lampDays = new Map<DrawnSignal, THREE.MeshBasicMaterial>();
  const lampNights = new Map<THREE.MeshBasicMaterial, THREE.MeshBasicMaterial>();
  const nightLevel = { value: 0 };
  const lowerLens = new THREE.Vector3(0,0,.18), upperLens = new THREE.Vector3(0,4.18,.18), localLens = new THREE.Vector3();
  const questions = new Map<DrawnSignal, THREE.Group>();
  let bytes: ByteState = {}, table: SignalHypothesis[] = [], disposed = false, generation = 0;
  let tableValue: unknown, privateAnchors: AnchorMap | undefined, anchorGraph: SignalGraph | undefined;
  const platforms = stationPlatforms({ platforms: [...(options.platforms ?? [])] });
  const anchors: AnchorMap = { area, sources: [overlay.attribution], anchors: [], unmapped: [] };
  const directAnchors: AnchorMap['anchors'] = [];
  const directBerths = new Map<DrawnSignal, string>();
  const runtimeBerths = new Map<DrawnSignal, string>();
  const inferredHeads = new Map<string, DrawnSignal>();
  let nextInferredId = -1;
  /** The aspect inferred for each overlay head from the last setOccupancy; undefined until then (no data). */
  let inferred: Map<number, Aspect> | undefined;
  // OSM reference identity does not depend on TD having located the berth.
  const matches = new Map<string, number>();
  for (const s of overlay.signals) {
    const berth = refBerth(s.ref);
    if (berth) matches.set(berth, (matches.get(berth) ?? 0) + 1);
  }
  // One material to a look and not one to a mesh. A head is five draws (the post, the box, the lamp, the dot and the line of its question mark) and a busy view shows
  // fifty heads: with a material each, the renderer changed material about 250 times a frame for five colours, and that change (a program, its uniforms and textures
  // refreshed) is most of what the page spends on a frame from a quiet camera. The heads drawn from the overlay share; an inferred head is its own: its post is
  // translucent and it is disposed, material and all, when its berth goes.
  const sharedBasic = new Map<number, THREE.MeshBasicMaterial>();
  let sharedLine: THREE.LineBasicMaterial | undefined;
  function sharedMaterial(color: number): THREE.MeshBasicMaterial {
    let material = sharedBasic.get(color);
    if (!material) { material = new THREE.MeshBasicMaterial({ color }); sharedBasic.set(color, material); resources.add(material); }
    return material;
  }
  function mesh(geometry: THREE.BufferGeometry, color: number, share: boolean): THREE.Mesh {
    const material = share ? sharedMaterial(color) : new THREE.MeshBasicMaterial({ color });
    resources.add(geometry); resources.add(material);
    return new THREE.Mesh(geometry, material);
  }
  /** Where the head's track point is and which way trains pass it: on the drawn curve when the track has one, else as built. */
  function onTrack(signal: OverlaySignal): { point: [number, number]; travel: [number, number] } {
    const track = options.track, { from, to, t } = signal.edge;
    if (!track?.shapes || !track.pos.has(from) || !track.pos.has(to)) return { point: signal.edge.point, travel: signal.travel };
    const { point, dir } = edgePoint(track, { a: from, b: to }, t);
    const sign = dir[0] * signal.travel[0] + dir[1] * signal.travel[1] < 0 ? -1 : 1;
    return { point, travel: [dir[0] * sign, dir[1] * sign] };
  }
  function pose(signal: OverlaySignal, group: THREE.Group): void {
    const side = signal.side === 'over-track' ? 0 : signal.side === 'left' ? 1 : -1;
    const { point, travel } = onTrack(signal);
    group.position.set(point[0] + side * 2 * travel[1], 0,
      point[1] - side * 2 * travel[0]);
    const facing = options.track?.shapes ? [-travel[0], -travel[1]] : signal.facing ?? [-signal.travel[0], -signal.travel[1]];
    group.rotation.y = Math.atan2(facing[0], facing[1]);
  }
  function makeHead(signal: OverlaySignal, inferred = false): DrawnSignal {
    const drawnSignal: OverlaySignal & { facing: [number, number] } = {
      ...signal, facing: signal.facing ?? [-signal.travel[0], -signal.travel[1]],
    };
    const group = new THREE.Group(); group.name = `signal-${drawnSignal.id}`;
    pose(drawnSignal, group);
    if (options.instanced && !inferred) {
      const record: DrawnSignal = { signal: drawnSignal, group, state: 'unknown', inferredPosition: false, label: overlayLabel(drawnSignal) };
      group.userData.label = record.label; group.userData.inferredPosition = false;
      group.userData.positionReview = drawnSignal.positionReview?.status ?? 'uncertain';
      records.push(record); parent.add(group);
      return record;
    }
    // OSM bridge denotes a gantry, not a freestanding mast on an assumed side.
    // Keep the glyph height schematic: no source measures the gantry's elevation.
    const post = drawnSignal.side === 'over-track' ? undefined : mesh(new THREE.CylinderGeometry(0.09, 0.12, 3.7, 6), 0x999999, !inferred);
    if (post) { post.name = 'post'; post.position.y = 1.85; group.add(post); }
    if (inferred) {
      const material = post!.material as THREE.MeshBasicMaterial; material.transparent = true; material.opacity = 0.45;
      const ringGeometry = new THREE.BufferGeometry().setFromPoints(Array.from({ length: 49 }, (_, i) => {
        const angle = i / 48 * Math.PI * 2; return new THREE.Vector3(Math.cos(angle) * .8, .04, Math.sin(angle) * .8);
      }));
      const ringMaterial = new THREE.LineDashedMaterial({ color: 0xc3cbd4, dashSize: .18, gapSize: .12 });
      resources.add(ringGeometry); resources.add(ringMaterial);
      const ring = new THREE.Line(ringGeometry, ringMaterial); ring.name = 'inferred-position'; ring.computeLineDistances(); group.add(ring);
    }
    const head = mesh(new THREE.BoxGeometry(0.65, 1.15, 0.28), 0x15191c, !inferred); head.position.y = 3.8; group.add(head);
    // the post and the box darken with the night level before taking a passing train's headlamps (ALM-BUG-FLU-00022); the lamp and the question mark are their own light
    for (const lit of [post, head]) if (lit) {
      const material = lit.material as THREE.MeshBasicMaterial;
      darkenAtNight(material, nightLevel);
      addHeadlampBasic(material);
    }
    const lamp = mesh(new THREE.SphereGeometry(LENS_RADIUS, 8, 6), 0x666666, !inferred) as THREE.Mesh<THREE.SphereGeometry, THREE.MeshBasicMaterial>;
    lamp.name = 'aspect'; lamp.position.set(0, 3.95, 0.18); group.add(lamp);
    const question = new THREE.Group(); question.name = 'unknown';
    // White vector question mark, facing local +z. No canvas, textures or DOM.
    const points = [[-0.1, 0.08], [-0.1, 0.17], [0.1, 0.17], [0.1, 0.03], [0, -0.04], [0, -0.12]];
    const lineGeometry = new THREE.BufferGeometry().setFromPoints(points.map(([x, y]) => new THREE.Vector3(x, y, 0)));
    if (!inferred && !sharedLine) { sharedLine = new THREE.LineBasicMaterial({ color: 0xffffff }); resources.add(sharedLine); }
    const lineMaterial = !inferred && sharedLine ? sharedLine : new THREE.LineBasicMaterial({ color: 0xffffff }); resources.add(lineGeometry); resources.add(lineMaterial);
    question.add(new THREE.Line(lineGeometry, lineMaterial));
    const dot = mesh(new THREE.SphereGeometry(0.025, 6, 4), 0xffffff, !inferred); dot.position.y = -0.22; question.add(dot);
    question.position.set(0, 3.48, 0.16); group.add(question);
    const label = inferred ? `Signal ${drawnSignal.berth} · position inferred from TD · uncertain position and side` : overlayLabel(drawnSignal);
    if (inferred) group.name = label;
    group.userData.label = label; group.userData.inferredPosition = inferred;
    group.userData.positionReview = drawnSignal.positionReview?.status ?? 'uncertain';
    const record: DrawnSignal = { signal: drawnSignal, group, state: 'unknown', inferredPosition: inferred, label };
    records.push(record); lamps.set(record, lamp); lampDays.set(record,lamp.material); questions.set(record, question); parent.add(group);
    return record;
  }
  /** The overlay heads that bound sections and show an aspect, on the track they stand by. */
  function aspectHeads(track: Pick<Graph, 'pos'>): AspectHead[] {
    return records.filter(r => !r.inferredPosition && aspectBearing(r.signal)).flatMap(({ signal }) => {
      const a = track.pos.get(signal.edge.from), b = track.pos.get(signal.edge.to);
      if (!a || !b) return [];
      const forward = (b[0] - a[0]) * signal.travel[0] + (b[1] - a[1]) * signal.travel[1] > 0;
      return [{ id: signal.id, from: signal.edge.from, to: signal.edge.to, t: signal.edge.t, forward, fourAspect: signal.aspects === 4 }];
    });
  }
  for (const signal of overlay.signals) {
    const record = makeHead(signal);
    const osmBerth = refBerth(signal.ref);
    if (signal.kinds.includes('main') && osmBerth && (signal.berth === undefined || signal.berth === osmBerth) && matches.get(osmBerth) === 1) {
      anchors.anchors.push({ berth: osmBerth, kind: 'signal', from: signal.edge.from, to: signal.edge.to,
        t: signal.edge.t, point: [...signal.edge.point], errorM: 0, evidence: 'OSM signal overlay' });
      directBerths.set(record, osmBerth);
    }
  }
  directAnchors.push(...anchors.anchors);
  /** The instanced parts, and each overlay head's index in them (options.instanced). */
  const instances = options.instanced ? buildInstances() : undefined;
  if (instances) refresh(); // every lamp starts dark, as a head built of its own meshes does
  function buildInstances() {
    const dressed = options.dressed, heads = records.filter(r => !r.inferredPosition), group = new THREE.Group(); group.name = 'signal-heads';
    const part = (name: string, geometry: THREE.BufferGeometry, color: number, owners: DrawnSignal[], lit = false) => {
      if (!owners.length) return undefined;
      const material = dressed ? new THREE.MeshBasicMaterial({ vertexColors: true }) : new THREE.MeshBasicMaterial({ color }); resources.add(geometry); resources.add(material);
      // Waverley wave 6 (station baseline f3cf4cb2: the posts glowed near-white at night in wv-waverley-bridge-mound): an unlit painted post
      // or box is not a light, so after dark its day colour falls to SIGNAL_PAINT_NIGHT of itself as the night comes on; the headlamps,
      // added after this, still light it. Both instanced heads and per-head meshes share this darkening (ALM-BUG-FLU-00022).
      if (lit) darkenAtNight(material, nightLevel);
      // the posts and boxes take a passing train's headlamps (train-headlamp-light.ts); the lamps are their own light
      if (lit) addHeadlampBasic(material);
      const instanced = new THREE.InstancedMesh(geometry, material, owners.length); instanced.name = name;
      owners.forEach((r, i) => { r.group.updateMatrix(); instanced.setMatrixAt(i, r.group.matrix); });
      instanced.instanceMatrix.needsUpdate = true; instanced.computeBoundingSphere(); group.add(instanced);
      return { mesh: instanced, day: material, index: new Map(owners.map((r, i) => [r, i])) };
    };
    const fourAspect = heads.filter(r => r.signal.aspects === 4);
    // A four-aspect head's aspect lamp sits low in the box and its second lamp high, lit only for double yellow.
    const lampY = (r: DrawnSignal): number => dressed ? dressed.lampY : r.signal.aspects === 4 ? 3.72 : 3.95;
    const parts = {
      post: part('signal-posts', dressed?.post ?? new THREE.CylinderGeometry(0.09, 0.12, 3.7, 6).translate(0, 1.85, 0), 0x999999, heads.filter(r => r.signal.side !== 'over-track'), true),
      box: part('signal-boxes', dressed?.box ?? new THREE.BoxGeometry(0.65, 1.15, 0.28).translate(0, 3.8, 0), 0x15191c, heads, true),
      lamp: part('signal-lamps', dressed?.lens ?? new THREE.SphereGeometry(LENS_RADIUS, 8, 6).translate(0, 0, 0.18), 0xffffff, heads),
      upper: part('signal-upper-lamps', dressed?.upper ?? new THREE.SphereGeometry(LENS_RADIUS, 8, 6).translate(0, 4.18, 0.18), 0xffffff, fourAspect),
    };
    // the lamp's height differs by head: its instance matrix carries it
    const lift = new THREE.Matrix4();
    for (const [r, i] of parts.lamp?.index ?? []) parts.lamp!.mesh.setMatrixAt(i, lift.makeTranslation(0, lampY(r), 0).premultiply(r.group.matrix));
    if (parts.lamp) { parts.lamp.mesh.instanceMatrix.needsUpdate = true; parts.lamp.mesh.computeBoundingSphere(); }
    parent.add(group);
    return { group, ...parts };
  }
  function install(value: unknown): void {
    table = validatedSignalHypotheses(value, area); tableValue = value;
    reconcilePositions(); refresh();
  }
  function removeInferred(berth: string, record: DrawnSignal): void {
    record.group.removeFromParent();
    const day = lampDays.get(record)!;
    lampDays.delete(record);
    const night = lampNights.get(day);
    if (night) { night.dispose(); resources.delete(night); lampNights.delete(day); }
    // Dispose the inferred head's own day material even if it was lit.
    lamps.get(record)!.material = day;
    record.group.traverse(object => {
      if (object instanceof THREE.Mesh || object instanceof THREE.Line) {
        for (const resource of [object.geometry, ...(Array.isArray(object.material) ? object.material : [object.material])]) {
          if (resources.delete(resource)) resource.dispose();
        }
      }
    });
    records.splice(records.indexOf(record), 1); lamps.delete(record); questions.delete(record); inferredHeads.delete(berth);
  }
  function lensMaterial(day: THREE.MeshBasicMaterial, lit: boolean, origin: THREE.Vector3): THREE.MeshBasicMaterial {
    if (!lit || nightLevel.value <= .003) return day;
    let night = lampNights.get(day);
    if (!night) {
      lampNights.set(day, night = signalLensAtNight(day, nightLevel, origin, options.dressed?.pull));
      resources.add(night);
    }
    night.color.copy(day.color);
    return night;
  }
  function paintLensMaterials(): void {
    for (const [record,lamp] of lamps) lamp.material = lensMaterial(lampDays.get(record)!,record.state !== 'unknown',localLens);
    const lower = instances?.lamp, upper = instances?.upper;
    if (lower) lower.mesh.material = lensMaterial(lower.day,records.some(r=>!r.inferredPosition && r.state !== 'unknown'),lowerLens);
    if (upper) upper.mesh.material = lensMaterial(upper.day,records.some(r=>!r.inferredPosition && r.signal.aspects === 4 && r.state === 'preliminary'),upperLens);
  }
  function bind(record: DrawnSignal, anchor: BerthAnchor, source: DrawnSignal['mappingSource']): void {
    runtimeBerths.set(record, anchor.berth); record.mappingSource = source;
    record.group.userData.berth = anchor.berth; record.group.userData.mappingSource = source;
    record.group.userData.anchorKind = anchor.kind;
    if (!anchors.anchors.some(a => a.berth === anchor.berth)) anchors.anchors.push(anchor);
  }
  function reconcilePositions(): void {
    anchors.anchors = [...directAnchors];
    runtimeBerths.clear();
    for (const record of records) if (!record.inferredPosition) { record.mappingSource = undefined; delete record.group.userData.mappingSource; delete record.group.userData.berth; }
    for (const [record, berth] of directBerths) {
      runtimeBerths.set(record, berth); record.mappingSource = 'reference'; record.group.userData.mappingSource = 'reference'; record.group.userData.berth = berth;
    }
    const value = tableValue;
    if (table.length && object(value) && Array.isArray(value.signalMappings)) {
      const mappings = value.signalMappings;
      const valid = mappings.every((m) => object(m) && Number.isSafeInteger(m.signalId) && typeof m.berth === 'string' && /^[A-Z0-9]{1,8}$/.test(m.berth) &&
        typeof m.distanceM === 'number' && Number.isFinite(m.distanceM) && m.distanceM >= 0 && m.distanceM <= 40 && m.review === 'topology');
      if (valid) for (const m of mappings) {
        const mapping = m as { signalId: number; berth: string };
        const candidates = records.filter((r) => r.signal.id === mapping.signalId);
        const record = candidates[0];
        if (candidates.length !== 1 || !record || record.signal.ref || record.signal.berth || !record.signal.kinds.includes('main') ||
            mappings.filter((x) => x.signalId === mapping.signalId || x.berth === mapping.berth).length !== 1 || directAnchors.some((a) => a.berth === mapping.berth)) continue;
        const signal = record.signal;
        bind(record, { berth: mapping.berth, kind: 'signal', from: signal.edge.from, to: signal.edge.to, t: signal.edge.t,
          point: [...signal.edge.point], errorM: 40, evidence: 'Private topology review' }, 'private-topology');
      }
    }
    const proceedBerths = new Set(table.filter(h => (h.kind ?? 'proceed') === 'proceed' && h.status === 'decoded' &&
      qualifiesSignalEvidence(h.training) && qualifiesSignalEvidence(h.heldOut)).map(h => h.berth));
    // Missing OSM type tags do not erase an exact prefixed identity (YA at King's Cross) proven by the private decoder.
    for (const record of records.filter(r => !r.inferredPosition)) {
      const signal = record.signal, berth = refBerth(signal.ref);
      if (signal.kinds.length === 0 && refRule?.prefixed.test(signal.ref ?? '') && berth &&
          (signal.berth === undefined || signal.berth === berth) && matches.get(berth) === 1 && proceedBerths.has(berth))
        bind(record, { berth, kind: 'signal', from: signal.edge.from, to: signal.edge.to, t: signal.edge.t,
          point: [...signal.edge.point], errorM: 0, evidence: `OSM ${refRule!.prefix} reference with validated proceed evidence` }, 'reference');
    }
    const eligible = (privateAnchors?.anchors ?? []).filter(a => {
      if (!object(a) || typeof a.berth !== 'string' || !a.berth) return false;
      const from = anchorGraph?.pos.get(a.from), to = anchorGraph?.pos.get(a.to);
      return proceedBerths.has(a.berth) && privateAnchors!.anchors.filter(other => other?.berth === a.berth).length === 1 &&
        Array.isArray(a.point) && a.point.length === 2 && a.point.every(Number.isFinite) &&
        Number.isFinite(a.t) && a.t >= 0 && a.t <= 1 && from && to &&
        [...from, ...to].every(Number.isFinite) && Math.hypot(to[0] - from[0], to[1] - from[1]) > 0;
    });
    const heading = (a: BerthAnchor): [number, number] => {
      const from = anchorGraph!.pos.get(a.from)!, to = anchorGraph!.pos.get(a.to)!;
      const length = Math.hypot(to[0] - from[0], to[1] - from[1]);
      return [(to[0] - from[0]) / length, (to[1] - from[1]) / length];
    };
    const bound = (a: BerthAnchor): boolean => [...runtimeBerths.values()].includes(a.berth);
    const osm = records.filter(r => !r.inferredPosition && r.signal.kinds.includes('main'));
    const located = eligible.filter(a => !bound(a)).flatMap(anchor => {
      if (anchor.kind !== 'platform') return [anchor];
      const ref = anchor.platform ?? (/^10\d{2}$/.test(anchor.berth) ? String(Number(anchor.berth) - 1000) : undefined);
      const starter = platformStarter(anchor, anchorGraph!, ref === undefined ? undefined : platforms.get(ref));
      return starter ? [starter] : [];
    });
    const proposals = located.map(anchor => {
      const direction = heading(anchor);
      const candidates = osm.filter(record => {
        const s = record.signal;
        return !runtimeBerths.has(record) && (!s.ref || refBerth(s.ref) === anchor.berth) &&
          (s.berth === undefined || s.berth === anchor.berth) &&
          (s.direction === 'forward' || s.direction === 'backward') &&
          ((s.edge.from === anchor.from && s.edge.to === anchor.to) || (s.edge.from === anchor.to && s.edge.to === anchor.from)) &&
          Math.hypot(anchor.point[0] - s.edge.point[0], anchor.point[1] - s.edge.point[1]) <= 20 &&
          direction[0] * s.travel[0] + direction[1] * s.travel[1] > .95;
      });
      return { anchor, candidates };
    });
    for (const proposal of proposals) {
      const candidate = proposal.candidates[0];
      if (proposal.candidates.length === 1 && proposals.filter(p => p.candidates.includes(candidate!)).length === 1)
        bind(candidate!, proposal.anchor, 'nearby');
    }
    const inferred = located.filter(a => !bound(a));
    for (const [berth, record] of inferredHeads) if (!inferred.some(a => a.berth === berth)) removeInferred(berth, record);
    for (const anchor of inferred) {
      const travel = heading(anchor), old = inferredHeads.get(anchor.berth);
      const signal: OverlaySignal & { facing: [number, number] } = { id: old?.signal.id ?? nextInferredId--, point: [...anchor.point], kinds: ['main'],
        edge: { wayId: 0, from: anchor.from, to: anchor.to, t: anchor.t, point: [...anchor.point] },
        travel, facing: [-travel[0], -travel[1]], side: 'left', sideSource: 'assumed-left', berth: anchor.berth, review: 'unreviewed' };
      const record = old ?? makeHead(signal, true); record.signal = signal; pose(signal, record.group);
      record.label = `Signal ${anchor.berth} · ${anchor.kind === 'platform' ? 'platform departure end · ' : ''}position inferred from TD · uncertain position and side`;
      record.group.userData.label = record.label; record.group.name = record.label;
      record.group.userData.platformStarter = anchor.kind === 'platform';
      inferredHeads.set(anchor.berth, record); bind(record, anchor, 'td-anchor');
    }
  }
  function refresh(): void {
    if (disposed) return;
    const proceed = table.filter((h) => (h.kind ?? 'proceed') === 'proceed');
    const states = signalStates(bytes, proceed, anchors);
    for (const record of records) {
      const feed = (record.signal.kinds.includes('main') || (record.signal.kinds.length === 0 && record.mappingSource === 'reference')) ? states[runtimeBerths.get(record) ?? ''] ?? 'unknown' : 'unknown';
      record.state = options.infer && !record.inferredPosition && aspectBearing(record.signal) ? combineAspect(feed, inferred?.get(record.signal.id) ?? 'unknown') : feed;
      const lampColour = LAMP[record.state], index = instances?.lamp?.index.get(record);
      if (index !== undefined) {
        instances!.lamp!.mesh.setColorAt(index, colour.setHex(record.state === 'unknown' ? options.dressed?.unlit ?? lampColour : lampColour));
        const upper = instances!.upper?.index.get(record);
        if (upper !== undefined) instances!.upper!.mesh.setColorAt(upper, colour.setHex(record.state === 'preliminary' ? LAMP.preliminary : options.dressed?.unlit ?? LAMP.unknown));
        continue;
      }
      if (record.inferredPosition) lampDays.get(record)!.color.setHex(lampColour); // its own material
      else lampDays.set(record,sharedMaterial(lampColour)); // the shared one of that colour
      questions.get(record)!.visible = record.state === 'unknown';
    }
    for (const part of [instances?.lamp, instances?.upper]) if (part?.mesh.instanceColor) part.mesh.instanceColor.needsUpdate = true;
    paintLensMaterials();
  }
  return {
    setNightLevel(level: number): void {
      if (disposed) return;
      const wasLit = nightLevel.value > .003;
      nightLevel.value = level;
      if (wasLit !== (level > .003)) paintLensMaterials();
    },
    apply(row: SignalEvent): void {
      if (disposed) return;
      if (row.e.kind === 'snapshot') {
        if (row.e.area !== area) return;
        // Snapshots replace the whole byte picture atomically. Never merge with old bytes.
        bytes = {};
        const picture = row.e as { berths?: unknown; sclass?: unknown };
        if (Number.isFinite(row.t) && object(picture.berths) && Object.values(picture.berths).every((v) => typeof v === 'string') &&
            object(picture.sclass) && count(picture.sclass.addresses) && object(picture.sclass.data)) {
          const entries = Object.entries(picture.sclass.data);
          const restored: Record<string, number> = {};
          let valid = picture.sclass.addresses === entries.length;
          for (const [address, value] of entries) {
            // Legacy four-byte payloads lack their refresh ordering: fail closed rather than truncate.
            if (!/^[\da-f]{1,4}$/i.test(address) || typeof value !== 'string' || !/^[\da-f]{2}$/i.test(value)) { valid = false; break; }
            const key = Number.parseInt(address, 16).toString(16).toUpperCase().padStart(2, '0');
            if (restored[key] !== undefined) { valid = false; break; }
            restored[key] = Number.parseInt(value, 16);
          }
          if (valid) bytes = restored;
        }
      } else bytes = updateBytes(bytes, row as TimedTdEvent, area).state;
      refresh();
    },
    reset(): void { bytes = {}; refresh(); },
    /**
     * Where the trains are (core/motion.ts TrainView.occupied, as node pairs): with `infer`, every overlay head's aspect is
     * inferred again. undefined: no occupancy is known, and the inferred aspects go unknown.
     */
    setOccupancy(occupied: readonly OccupiedSpan[] | undefined): void {
      if (disposed || !options.infer) return;
      const track = options.track;
      inferred = occupied && track?.adj ? inferAspects({ pos: track.pos, adj: track.adj }, aspectHeads(track), occupied) : undefined;
      refresh();
    },
    setAnchors(map: AnchorMap, graph: SignalGraph): void {
      if (disposed) return;
      privateAnchors = map?.area === area && Array.isArray(map.anchors) ? structuredClone(map) : undefined;
      anchorGraph = graph;
      reconcilePositions(); refresh();
    },
    setTable(value: unknown): void { if (disposed) return; generation += 1; install(value); },
    async loadTable(): Promise<void> {
      const request = ++generation; table = []; reconcilePositions(); refresh();
      try {
        const response = await (options.fetchImpl ?? fetch)(tableUrl);
        const value: unknown = response.ok ? await response.json() : null;
        if (!disposed && request === generation) { install(value); }
      } catch { if (!disposed && request === generation) { table = []; reconcilePositions(); refresh(); } }
    },
    signals(): DrawnSignal[] { return [...records]; },
    counts(): { drawn: number; decoded: number } { return { drawn: records.length, decoded: records.filter((r) => r.state !== 'unknown').length }; },
    dispose(): void {
      if (disposed) return; disposed = true; generation += 1;
      for (const record of records) record.group.removeFromParent();
      if (instances) { instances.group.removeFromParent(); for (const part of [instances.post, instances.box, instances.lamp, instances.upper]) part?.mesh.dispose(); }
      for (const resource of resources) resource.dispose();
    },
  };
}
