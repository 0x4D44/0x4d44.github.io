// Assembles the city. Each building is a module exporting build(A, plan); it models in its slot's own frame.
import { Kit } from '../kit/mesh.js';
import '../kit/solids.js';
import '../kit/orders.js';
import * as plan from './plan.js';

const FILES = { basilica: 'palace', odeon: 'palace' }; // the twins share a module
/** opts: { detail, only: [names], onProgress(name, i, n) } */
export async function buildCity({ detail = 1, only = null, onProgress = null, tolerant = false } = {}) {
  const kit = new Kit({ detail }),
    names = Object.keys(plan.BUILDINGS).filter((n) => !only || only.includes(n)),
    ms = {};
  const mods = names.map((n) => import(`./${FILES[n] || n}.js`));
  for (const m of mods) m.catch(() => {}); // all asked for at once, raised one by one
  for (let i = 0; i < names.length; i++) {
    const n = names[i],
      b = plan.BUILDINGS[n];
    let mod;
    if (onProgress) await onProgress(n, i, names.length);
    try {
      mod = await mods[i];
    } catch (e) {
      if (tolerant) {
        console.warn('skipped', n, String(e.message || e));
        continue;
      }
      throw e;
    }
    const t0 = performance.now(),
      A = kit.assembly(n);
    try {
      A.at(plan.slotMatrix(b.slot), () => mod.build(A, plan, n));
      ms[n] = Math.round(performance.now() - t0);
    } catch (e) {
      if (!tolerant) throw e;
      console.warn('left out', n, String(e.stack || e).slice(0, 300));
      kit.assemblies.splice(kit.assemblies.indexOf(A), 1);
    }
  }
  kit.ms = ms;
  return { kit, plan };
}
