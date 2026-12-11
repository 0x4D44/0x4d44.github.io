// The kinds the Waverley layer can draw for a live EB train, one row per kind. A row joins the
// evidence it needs (core/train-neutral.ts EdinburghKindRow) to its builder. Append rows; never
// reorder. A kind left out of this table is never drawn at Waverley: the train stays neutral.
import * as THREE from 'three';
import { KX_REUSED_ROWS } from '../../core/train-neutral.ts';
import type { EdinburghKindRow, EdinburghUnit } from '../../core/train-neutral.ts';
import type { TrainKind } from '../../core/train.ts';
import { buildTrain, setTrainLampState } from './train.ts';
import { disposeNeutralTrain } from './train-neutral.ts';
import { SR385_ROWS } from './train-385.ts';
import { wvEmuLayout } from '../../core/train-wv-emu.ts';
import { buildWvEmuTrain, disposeWvEmuTrain, wvEmuFormation } from './train-wv-emu.ts';
import { intercityLayout } from '../../core/train-intercity.ts';
import { buildIntercityTrain, disposeIntercityTrain, intercityFormation } from './train-intercity.ts';
import { build158, build170, dispose158, dispose170, formation158, formation170, layout158, layout170 } from './train-scotrail-dmu.ts';

/** A figure the capture sidecars report, with its basis ('published', 'drawn', 'assumed', or a '+' join of them). */
export interface CaptureDimension { readonly value: number; readonly basis: string; readonly figures: readonly string[]; readonly figureM?: number }
/**
 * What tools/train-capture.mjs needs to photograph a kind (the shape of its describeFormation): the rubric's camera
 * poses are planned from these numbers alone. Positions are metres from the front nose; `doors` are door centres.
 */
export interface CaptureFormation {
  readonly family: string;
  readonly classes: string;
  readonly classNote: string | null;
  readonly length: number;
  /** Half the body width, the crown (roof edge) height, the roof equipment's height above it, and the highest point. */
  readonly half: number; readonly crown: number; readonly coverHeight: number; readonly roofTop: number;
  readonly doorWidth: number;
  readonly cars: readonly {
    readonly index: number; readonly type: string; readonly length: number; readonly start: number; readonly end: number;
    readonly cab: 'front' | 'rear' | null; readonly bogies: readonly number[]; readonly motor: readonly boolean[];
    readonly pantograph: readonly number[] | null; readonly doors: readonly number[];
  }[];
  readonly dimensions: { readonly lengthM: CaptureDimension; readonly widthM: CaptureDimension; readonly roofTopM: CaptureDimension };
}

export interface EdinburghFleetRow extends EdinburghKindRow {
  /** Children named car-<index>; bogies named bogie-<index>-<k>. */
  readonly build: () => THREE.Group;
  /** Frees the geometry the builder owns (shared bogie geometry and plain() stay alive). */
  readonly dispose: (train: THREE.Group) => void;
  /**
   * For the rubric captures: with it, `tools/train-capture.mjs --mode catalogue --kinds <kind>` photographs the kind
   * (the page builds it through window.__kx.evidenceBuildEdinburgh). The reused King's Cross kinds leave it out:
   * they are captured as King's Cross kinds.
   */
  readonly formation?: () => CaptureFormation;
}

/** The King's Cross Azuma builder disposes like the neutral one: its owned meshes, never the shared bogie mesh. */
const kxRow = (row: EdinburghKindRow): EdinburghFleetRow => ({ ...row, build: () => buildTrain(row.kind as TrainKind), dispose: disposeNeutralTrain });

export const EDINBURGH_FLEET: readonly EdinburghFleetRow[] = [
  ...KX_REUSED_ROWS.map(kxRow),
  ...SR385_ROWS,
  { kind: 'sr334x3', operator: 'SR', operatorName: 'ScotRail', classes: ['334'], cars: 3, layout: () => wvEmuLayout('sr334x3'), build: () => buildWvEmuTrain('sr334x3'), dispose: disposeWvEmuTrain, formation: () => wvEmuFormation('sr334x3') },
  { kind: 'tpe397x5', operator: 'TP', operatorName: 'TransPennine Express', classes: ['397'], cars: 5, layout: () => wvEmuLayout('tpe397x5'), build: () => buildWvEmuTrain('tpe397x5'), dispose: disposeWvEmuTrain, formation: () => wvEmuFormation('tpe397x5') },
  { kind: 'xc220x4', operator: 'XC', operatorName: 'CrossCountry', classes: ['220'], cars: 4, layout: () => intercityLayout('xc220x4'), build: () => buildIntercityTrain('xc220x4'), dispose: disposeIntercityTrain, formation: () => intercityFormation('xc220x4') },
  { kind: 'xc221x5', operator: 'XC', operatorName: 'CrossCountry', classes: ['221'], cars: 5, layout: () => intercityLayout('xc221x5'), build: () => buildIntercityTrain('xc221x5'), dispose: disposeIntercityTrain, formation: () => intercityFormation('xc221x5') },
  { kind: 'srhstx4', operator: 'SR', operatorName: 'ScotRail', classes: ['43', 'HST'], cars: 6, layout: () => intercityLayout('srhstx4'), build: () => buildIntercityTrain('srhstx4'), dispose: disposeIntercityTrain, formation: () => intercityFormation('srhstx4') },
  { kind: 'srhstx5', operator: 'SR', operatorName: 'ScotRail', classes: ['43', 'HST'], cars: 7, layout: () => intercityLayout('srhstx5'), build: () => buildIntercityTrain('srhstx5'), dispose: disposeIntercityTrain, formation: () => intercityFormation('srhstx5') },
  { kind: 'sr170x3', operator: 'SR', operatorName: 'ScotRail', classes: ['170'], cars: 3, layout: () => layout170('sr170x3'), build: () => build170('sr170x3'), dispose: dispose170, formation: formation170 },
  { kind: 'sr158x2', operator: 'SR', operatorName: 'ScotRail', classes: ['158'], cars: 2, layout: () => layout158('sr158x2'), build: () => build158('sr158x2'), dispose: dispose158, formation: formation158 },
];

export const edinburghFleetRow = (kind: string): EdinburghFleetRow | undefined => EDINBURGH_FLEET.find(r => r.kind === kind);

/**
 * Capture-only coupled pairs: never rows (the live layer composes pairs from single-unit rows), here only so the
 * rubric catalogue can photograph two units' cabs meeting (V08 unit-coupling). Each unit must be a row with a formation.
 */
export const EDINBURGH_CAPTURE_PAIRS: readonly { readonly kind: string; readonly units: readonly string[] }[] = [
  { kind: 'sr385x3+sr385x4', units: ['sr385x3', 'sr385x4'] },
];
const capturePair = (kind: string) => EDINBURGH_CAPTURE_PAIRS.find(p => p.kind === kind);
/** A pair's units laid end to end as composeUnits does: each next unit starts at the previous one's length. */
function pairUnits(kinds: readonly string[]): { units: EdinburghUnit[]; formations: CaptureFormation[] } {
  let offset = 0;
  const units: EdinburghUnit[] = [], formations: CaptureFormation[] = [];
  for (const kind of kinds) {
    const f = edinburghFleetRow(kind)?.formation?.();
    if (!f) throw new Error(`capture pair unit ${kind} has no row with a formation`);
    units.push({ kind, offset, cars: f.cars.length }); formations.push(f); offset += f.length;
  }
  return { units, formations };
}
/** The formation of a capture-only pair: the units' cars renumbered and shifted along the train, or undefined if `kind` is not a pair. */
export function capturePairFormation(kind: string): CaptureFormation | undefined {
  const pair = capturePair(kind);
  if (!pair) return undefined;
  const { units, formations } = pairUnits(pair.units);
  const cars: CaptureFormation['cars'][number][] = [];
  formations.forEach((f, u) => {
    const at = (z: number): number => z + units[u]!.offset;
    for (const c of f.cars) cars.push({ ...c, index: cars.length, start: at(c.start), end: at(c.end), bogies: c.bogies.map(at), doors: c.doors.map(at), pantograph: c.pantograph ? c.pantograph.map(at) : null });
  });
  const first = formations[0]!, length = cars.at(-1)!.end;
  return { ...first, classNote: `capture only: ${pair.units.join(' + ')} coupled cab to cab`, length, cars,
    dimensions: { ...first.dimensions, lengthM: { ...first.dimensions.lengthM, value: length } } };
}

/** The page's capture hook (window.__kx.evidenceBuildEdinburgh): builds a row's kind or a capture pair, or undefined for a kind in neither. */
export const evidenceBuildEdinburgh = (kind: string): THREE.Group | undefined => {
  const pair = capturePair(kind);
  if (!pair) return edinburghFleetRow(kind)?.build();
  const { units, formations } = pairUnits(pair.units);
  const train = buildEdinburghTrain({ kind, units })!;
  train.userData.length = formations.reduce((n, f) => n + f.length, 0);
  return train;
};

/**
 * Builds a chosen train (core createEdinburghKinds' EdinburghChoice): one row's own model, or for coupled units each
 * unit's model end to end. A unit's car groups move whole into the train: renamed car-<n> / bogie-<n>-<k> along the
 * train (composeUnits numbers them the same way) and shifted back by the unit's offset, so carPoses places them like
 * any other car. Undefined if a kind has no row.
 */
export function buildEdinburghTrain(choice: { readonly kind: string; readonly units: readonly EdinburghUnit[] }): THREE.Group | undefined {
  if (choice.units.length <= 1) return edinburghFleetRow(choice.kind)?.build();
  const rows = choice.units.map(u => edinburghFleetRow(u.kind));
  if (rows.some(r => !r)) return undefined;
  const root = new THREE.Group();
  root.name = `train-${choice.kind}`;
  let base = 0;
  choice.units.forEach((unit, u) => {
    const built = rows[u]!.build();
    for (const car of [...built.children]) {
      const i = Number(/^car-(\d+)$/.exec(car.name)?.[1]);
      if (!Number.isInteger(i)) throw new Error(`${unit.kind}: unexpected child ${car.name}`);
      car.name = `car-${base + i}`;
      car.traverse(o => { const m = /^bogie-(\d+)-(\d+)$/.exec(o.name); if (m) o.name = `bogie-${base + Number(m[1])}-${m[2]}`; });
      for (const part of car.children) part.position.z += unit.offset;
      car.userData = { ...car.userData, unit: u, unitKind: unit.kind };
      // a unit's cab that meets another unit is an inner cab end: dark, and left alone by setTrainLampState (both near body-detail and car-far)
      car.traverse((mesh) => {
        const lamps = (mesh.name === 'body-detail' || mesh.name === 'car-far')
          ? mesh.userData.lamps as { end: 'front' | 'rear'; interior: boolean } | undefined
          : undefined;
        if (!lamps || lamps.interior || !((lamps.end === 'front' && u > 0) || (lamps.end === 'rear' && u < choice.units.length - 1))) return;
        setTrainLampState(mesh, { front: 'off', rear: 'off' });
        lamps.interior = true;
      });
      root.add(car);
    }
    base += unit.cars;
  });
  root.userData = { kind: choice.kind, units: choice.units.map(u => ({ ...u })), cars: base };
  return root;
}

/** Frees a train buildEdinburghTrain made: each unit's cars by their own row's disposer. */
export function disposeEdinburghTrain(root: THREE.Group): void {
  const units = root.userData.units as readonly EdinburghUnit[] | undefined;
  if (!units || units.length <= 1) { (edinburghFleetRow(String(root.userData.kind))?.dispose ?? disposeNeutralTrain)(root); return; }
  units.forEach((unit, u) => {
    const holder = new THREE.Group();
    for (const car of root.children.filter(c => c.userData.unit === u)) holder.add(car);
    (edinburghFleetRow(unit.kind)?.dispose ?? disposeNeutralTrain)(holder);
  });
}
