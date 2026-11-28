// W3 city C6: Holyrood Park (Arthur's Seat, Salisbury Crags) beyond the Waverley terrain's east edge, from the same Scottish Phase V
// 0.5 m DTM tile the scene's terrain uses (NT27SE covers the park), sampled on a coarse lattice. Same frame and datum as
// data/waverley-terrain.json (buildWaverleyTerrain: the station-origin ground is y = -0.2), so the two meet at the shared edge.
// Writes web/src/data/waverley-backdrop.json. Run: node tools/build-waverley-backdrop.ts [--cache dir] [--out file]
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { unproject } from '../core/geo.ts';
import type { Extent } from '../core/terrain.ts';
import { etrs89ToGrid, readGeoTiff } from './terrain-source.ts';
import { openScottishDtm } from './waverley-terrain-source.ts';
import { buildWaverleyTerrain, WAVERLEY_TERRAIN_ORIGIN, WAVERLEY_TERRAIN_SITE } from './build-waverley-terrain.ts';

/** The backdrop lattice: 32 m nodes on the main terrain's 16 m lattice, its west and north edges reaching under the main extent so the
 *  shared edges (x = 1088, z = 608) carry the same samples. Arthur's Seat summit is about (1780, 870), Salisbury Crags about (1340, 490). */
export const WAVERLEY_BACKDROP_EXTENT: Extent = { x0: 480, z0: -256, x1: 2912, z1: 1856 };
const STEP = 32;

async function main(): Promise<void> {
  const args = process.argv.slice(2);
  const value = (flag: string, fallback: string) => args.includes(flag) ? args[args.indexOf(flag) + 1]! : fallback;
  const cache = value('--cache', '../.scratch/b44/terrain');
  const out = value('--out', 'web/src/data/waverley-backdrop.json');
  await mkdir(cache, { recursive: true });
  const ostnPath = path.join(cache, 'ostn15.tif');
  let ostnBytes: Uint8Array;
  try { ostnBytes = await readFile(ostnPath); } catch {
    const response = await fetch('https://cdn.proj.org/uk_os_OSTN15_NTv2_OSGBtoETRS.tif', { signal: AbortSignal.timeout(30000) });
    if (!response.ok) throw new Error(`OSTN15 HTTP ${response.status}`);
    ostnBytes = new Uint8Array(await response.arrayBuffer()); await writeFile(ostnPath, ostnBytes);
  }
  const ostn = { grid: readGeoTiff(ostnBytes) };
  const names = ['NT27SE_50CM_DTM_PHASE5.tif', 'NT27SW_50CM_DTM_PHASE5.tif'];
  const sources = await Promise.all(names.map(name => openScottishDtm(name, cache)));
  const sample = async (x: number, z: number): Promise<number | null> => {
    const p = unproject(x, z, WAVERLEY_TERRAIN_ORIGIN);
    const [e, n] = etrs89ToGrid(ostn, p.lat, p.lon);
    for (const source of sources) { const v = await source.at(e, n); if (v !== null) return v; }
    return null;
  };
  const file = await buildWaverleyTerrain(sample, WAVERLEY_BACKDROP_EXTENT, { ...WAVERLEY_TERRAIN_SITE, step: STEP });
  await mkdir(path.dirname(out), { recursive: true }); await writeFile(out, JSON.stringify(file));
  console.log(`wrote ${out}: ${file.provenance.sampleCount} nodes`);
}
if (process.argv[1] && fileURLToPath(import.meta.url) === path.resolve(process.argv[1])) await main();
