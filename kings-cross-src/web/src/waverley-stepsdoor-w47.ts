// Wave 47, the Waverley Steps doors, shadows and shop row (F5; frontage baselines 8095ac11 s1 and s2, view wv-waverley-steps against
// R-wv1-d2). Named gaps: no strut shadows on the floor or the stone wall (y 500-800; R-wv1-d2 is full of them); the right-hand doors
// blocky slabs (x 930-1280 y 80-800); the orange shopfronts a sliver (x 350-550 y 360-460) against R-wv1-d2's framed, glazed row.
import * as THREE from 'three';
import type { V3 } from './materials.ts';
import { rgb } from './materials.ts';
import { STEPS_EDGE_W48, STEPS_EXEMPT_W48, STEPS_FOOT_W48, STEPS_SHADE_W48, smoothShadeW48 } from './waverley-stepsshade-w48.ts';

/** The roof's struts cast the sun on the steps wall's mesh (the head floor, the hotel's stone, the escalators) by day: every round
 *  member `minR` m or more in radius (the trees' trunks and arms, the roof's framing diagonals) and the mid-bay ties, as capsules (ends
 *  and radius), those with an end within `reach` m (plan) of the head landing's middle, at most `max` of them, nearest first. Inside a
 *  capsule's shadow a point keeps `keep` of its direct light, the edge softened over `soft[0]` m plus `soft[1]` m a metre of ray (the
 *  sun's disc and the glass's scatter), and only past `lift` radii along the ray, so a member does not shade itself. R-wv1-d2: hard, dark,
 *  branching shadows of the tree arms and roof tubes across the floor and the stone wall (shade about 0.45 of the sunlit flags, MEASURED
 *  in memory on the photo's lower floor, x 640-1000 y 950-1150). ASSUMED soft. Day only: the night program is untouched.
 *  Coordinator ruling (common.md: no per-pixel loops): the shadow is baked on the CPU, not looped per pixel. Every point on one sun ray
 *  shares that ray's shadow, so the bake is a `texels`-square map on the level plane through the head landing, `size` m a side, each
 *  texel holding the shade of the ray through it and how far along that ray (to `tMax` m) its caster stands; a point takes the texel its
 *  ray crosses the plane at, and the shade only where the caster stands further up the ray than the point itself (`over` m, soft).
 *  Baked again whenever the sun moves. */
export const STRUT_SHADE_W47 = { minR: .06, tie: .1, reach: STEPS_SHADE_W48.reach, max: STEPS_SHADE_W48.max, keep: .2, soft: [.015, .003] as const, lift: 2.5,
  texels: STEPS_SHADE_W48.texels, size: 64, tMax: 64, over: [.05, .35] as const, minLength: .6, cool: [.97, .99, 1.04] as const } as const;
/* Pass 3 (the w47 stepsdoor p2 scorer: the near tie's shadow one heavy soft bar about 70 px tall, x 0-850 y 610-690, with round blob
 * lobes at x 230-290 and x 450-530; R-wv1-d2 shows thin crisp strut shadows, one a tube): the ties cast at their web's half-thickness,
 * `tie` 0.1 m (was 0.14), the edges crisper, `soft` [.015, .003] (was [.03, .006]), and members shorter than `minLength` m (the
 * floodlight cans, the trunk's foot segment) cast nothing. The shade's sky fill a shade cooler, `cool` (linear factors, ASSUMED: the
 * shade lit by the blue sky alone). */

export type Strut = readonly [V3, V3, number];

/** The casters: `all` struts filtered to `reach` of `head` (x, z) and to STRUT_SHADE_W47.max, nearest first. */
export function strutCastersW47(all: readonly Strut[], head: readonly [number, number]): Strut[] {
  const S = STRUT_SHADE_W47, d = (p: V3) => Math.hypot(p[0] - head[0], p[2] - head[1]);
  const upright = (s: Strut) => Math.abs(s[0][0] - s[1][0]) < 1e-9 && Math.abs(s[0][2] - s[1][2]) < 1e-9;// wave 48: an upright casts at any length (STEPS_FOOT_W48)
  const long = (s: Strut) => upright(s) || Math.hypot(s[1][0] - s[0][0], s[1][1] - s[0][1], s[1][2] - s[0][2]) >= S.minLength;
  return all.filter(long).map((s) => ({ s, k: Math.min(d(s[0]), d(s[1])) })).filter((x) => x.k <= S.reach)
    .sort((a, b) => a.k - b.k).slice(0, S.max).map((x) => x.s);
}

/** One strut's shade on the sun ray from `p` (`l` the unit direction to the sun): [shade 0-1, how far up the ray the strut stands]. */
export function strutShadeAtW47(p: V3, l: V3, [a, b4, r]: Strut): [number, number] {
  const S = STRUT_SHADE_W47, dot = (x: V3, y: V3) => x[0] * y[0] + x[1] * y[1] + x[2] * y[2];
  const d: V3 = [b4[0] - a[0], b4[1] - a[1], b4[2] - a[2]], w0: V3 = [p[0] - a[0], p[1] - a[1], p[2] - a[2]];
  const b = dot(l, d), c = dot(d, d), dd = dot(l, w0), e = dot(d, w0);
  const u = Math.min(1, Math.max(0, (e - b * dd) / Math.max(c - b * b, 1e-5)));
  const q: V3 = [a[0] + u * d[0] - p[0], a[1] + u * d[1] - p[1], a[2] + u * d[2] - p[2]], t = dot(q, l);
  const dist = Math.hypot(q[0] - t * l[0], q[1] - t * l[1], q[2] - t * l[2]), soft = S.soft[0] + S.soft[1] * Math.max(t, 0);
  const ss = (e0: number, e1: number, x: number) => { const k = Math.min(1, Math.max(0, (x - e0) / (e1 - e0))); return k * k * (3 - 2 * k); };
  return [(1 - ss(r - soft, r + soft, dist)) * ss(r, S.lift * r, t), t];
}

/** The bake's plane: its centre (x, z, the casters' mean) and height `y` (the head landing's). */
export interface StrutPlaneW47 { x: number; z: number; y: number }
/** Bake `struts`' shadow for the sun `l` (unit, toward the sun) on `plane`: RGBA bytes, R the shade, G how far up the ray its highest
 *  caster stands (of STRUT_SHADE_W47.tMax; tMax where no caster). Each strut fills only the box its shadow can reach on the plane. */
export function bakeStrutShadeW47(struts: readonly Strut[], l: V3, plane: StrutPlaneW47, out?: Uint8Array): Uint8Array {
  const S = STRUT_SHADE_W47, N = S.texels, px = S.size / N, x0 = plane.x - S.size / 2, z0 = plane.z - S.size / 2;
  const data = out ?? new Uint8Array(4 * N * N), shade = new Float32Array(N * N), far = new Float32Array(N * N);
  if (l[1] >= .08) for (const st of struts) {
    const [a, b, r] = st, k = (q: V3) => (q[1] - plane.y) / l[1], pa = [a[0] - l[0] * k(a), a[2] - l[2] * k(a)], pb = [b[0] - l[0] * k(b), b[2] - l[2] * k(b)];
    const m = (r + S.soft[0] + S.soft[1] * S.tMax) / l[1];
    const i0 = Math.max(0, Math.floor((Math.min(pa[0]!, pb[0]!) - m - x0) / px)), i1 = Math.min(N - 1, Math.ceil((Math.max(pa[0]!, pb[0]!) + m - x0) / px));
    const j0 = Math.max(0, Math.floor((Math.min(pa[1]!, pb[1]!) - m - z0) / px)), j1 = Math.min(N - 1, Math.ceil((Math.max(pa[1]!, pb[1]!) + m - z0) / px));
    for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) {
      const [s, t] = strutShadeAtW47([x0 + (i + .5) * px, plane.y, z0 + (j + .5) * px], l, st), n = j * N + i;
      // the darkest caster's shade, and the highest caster's place up the ray (pass 3b: the first caster's place hid a higher one, so a
      // wall point over a low caster lost the tree arm's shadow on the stone)
      if (s > .05) { far[n] = Math.max(far[n]!, Math.min(S.tMax, Math.max(0, t))); if (s > shade[n]!) shade[n] = s; }
    }
  }
  smoothShadeW48(shade, N, far);// wave 48: the shade smoothed a texel, so its edges do not stair-step where a wall magnifies the map
  for (let n = 0; n < N * N; n++) { data[4 * n] = Math.round(255 * shade[n]!); data[4 * n + 1] = shade[n]! > 0 ? Math.round(255 * far[n]! / S.tMax) : 255; data[4 * n + 2] = 0; data[4 * n + 3] = 255; }
  return data;
}

const f = (v: number) => v.toFixed(4);
/** GLSL after lights_fragment_end: the sun's direct light shaded by the baked map (one texture read, no loop); faces in an `exempt`
 *  colour take none of it. */
export function strutShadeGlslW47(exempt: readonly number[] = []): string {
  const S = STRUT_SHADE_W47, E = STEPS_EDGE_W48, recv = exempt.map((h) => { const [r, g, b] = rgb(h); return ` * step(0.002, length(vColor.rgb - vec3(${f(r!)}, ${f(g!)}, ${f(b!)})))`; }).join('');
  return `// steps-strut-shade-w47-begin
{
 vec3 w47P = cameraPosition - vViewPosition * mat3(viewMatrix);
 vec3 w47L = uW47Sun;
 float w47T = (w47P.y - uW47Rect.w) / max(w47L.y, 0.08);
 vec2 w47UV = (w47P.xz - w47L.xz * w47T - uW47Rect.xy) / uW47Rect.z;
 vec4 w47S = texture2D(uW47Shadow, w47UV);
 float w47In = step(0.0, w47UV.x) * step(w47UV.x, 1.0) * step(0.0, w47UV.y) * step(w47UV.y, 1.0);
 float w47Shade = w47S.r * smoothstep(w47T + ${f(S.over[0])}, w47T + ${f(S.over[1])}, w47S.g * ${f(S.tMax)}) * w47In;
 // steps-edge-w48: on an upright face the map's texels and penumbra stretch along the grazing ray (a soft smudge on the door jamb);
 // there the shade's edge is drawn about STEPS_EDGE_W48.px pixels wide about STEPS_EDGE_W48.mid (waverley-stepsshade-w48.ts)
 float w48Up = 1.0 - abs(dot(normal, normalize((viewMatrix * vec4(0.0, 1.0, 0.0, 0.0)).xyz)));
 float w48W = clamp(${f(E.px)} * fwidth(w47Shade), ${f(E.min)}, 0.5);
 w47Shade = mix(w47Shade, smoothstep(${f(E.mid)} - w48W, ${f(E.mid)} + w48W, w47Shade), w48Up);
 // where a pixel spans several texels (the far timber at a grazing angle) the lattice aliases into speckle: there it fades to its mean
 w47Shade = mix(w47Shade, ${f(E.mean)} * w47In, smoothstep(${f(E.fade[0])}, ${f(E.fade[1])}, length(fwidth(w47UV)) * ${f(S.texels)}));
 // steps-facing-w48: only a face turned to the sun takes the lattice (the w48 p1 scorer: the fascia's underside and north sign face)
 // (pass 4: by the face's own geometric normal: the fascia's underside is drawn with its shading normals turned in, toward the sun)
 vec3 w48Face = normalize(cross(dFdx(vViewPosition), dFdy(vViewPosition)));
 w47Shade *= smoothstep(0.0, ${f(E.facing)}, dot(w48Face, normalize((viewMatrix * vec4(w47L, 0.0)).xyz)));
 w47Shade *= step(0.08, w47L.y)${recv} * (1.0 - step(length(w47P.xz - uW47Foot.xy), uW47Foot.z) * step(w47P.y, uW47Foot.w));
 reflectedLight.directDiffuse *= mix(1.0, ${f(S.keep)}, w47Shade);
 reflectedLight.indirectDiffuse *= mix(vec3(1.0), vec3(${S.cool.map(f).join(', ')}), w47Shade);
}
// steps-strut-shade-w47-end`;
}

/** The brightest visible directional light's direction toward it, world (the shader's key light), or null. */
function keyLight(lights: readonly THREE.DirectionalLight[], out: THREE.Vector3): THREE.Vector3 | null {
  let best: THREE.DirectionalLight | null = null, level = 0;const t = new THREE.Vector3();
  for (const d of lights) { if (!d.visible) continue; const k = d.intensity * (.2126 * d.color.r + .7152 * d.color.g + .0722 * d.color.b); if (k > level) { level = k; best = d; } }
  if (!best) return null;
  return out.setFromMatrixPosition(best.matrixWorld).sub(t.setFromMatrixPosition(best.target.matrixWorld)).normalize();
}

/** Pass 3 (the w47 stepsdoor p2 scorer: a hard seam on the near tree's foot, x 185-225 y 482-520; its foot segment, darkened toward the
 *  floor, is not the trees' exempt white): the near trunk's foot, from `all`, as [x, z, reach, top] (the shortest upright member: its
 *  axis, its radius plus `pad` m, its top plus `pad`); a point within it takes no shade either. */
export function strutFootW47(all: readonly Strut[], pad: number = STEPS_FOOT_W48.pad): [number, number, number, number] | null {
  const up = all.filter((s) => Math.abs(s[0][0] - s[1][0]) < 1e-9 && Math.abs(s[0][2] - s[1][2]) < 1e-9 && s[1][1] > s[0][1]).sort((a, b) => (a[1][1] - a[0][1]) - (b[1][1] - b[0][1]))[0];
  return up && up[1][1] - up[0][1] < STRUT_SHADE_W47.minLength ? [up[0][0], up[0][2], up[2] + pad, up[1][1] + pad] : null;
}

/** Chain the strut shade onto `material`'s day program (after its own hooks), baked for the key light's direction before a draw
 *  whenever it has moved; faces in an `exempt` colour (pass 2: the white trees and the roof steel, where the framing's dapple read as
 *  stains) take none of it. At night (night() true) the program is left as it was and nothing is baked. */
export function stepsStrutShadeW47(material: THREE.Material, struts: readonly Strut[], night: () => boolean, plane: StrutPlaneW47, exempt: readonly number[] = [], foot: readonly [number, number, number, number] | null = null): void {
  if (!struts.length) return;
  const S = STRUT_SHADE_W47, N = S.texels, data = new Uint8Array(4 * N * N);
  const tex = new THREE.DataTexture(data, N, N, THREE.RGBAFormat, THREE.UnsignedByteType);
  tex.magFilter = THREE.LinearFilter; tex.minFilter = THREE.LinearFilter; tex.generateMipmaps = false;
  const U = { uW47Shadow: { value: tex }, uW47Sun: { value: new THREE.Vector3(0, -1, 0) }, uW47Rect: { value: new THREE.Vector4(plane.x - S.size / 2, plane.z - S.size / 2, S.size, plane.y) },
    uW47Foot: { value: new THREE.Vector4(...(foot ?? [0, 0, 0, -1e9])) } };
  material.userData.strutShadeW47 = { texture: tex, uniforms: U, plane };
  const before = material.onBeforeCompile, key = material.customProgramCacheKey.bind(material);
  material.onBeforeCompile = (shader, renderer) => {
    before.call(material, shader, renderer);
    if (night()) return;
    Object.assign(shader.uniforms, U);
    shader.fragmentShader = shader.fragmentShader.replace('#include <common>', '#include <common>\nuniform sampler2D uW47Shadow;\nuniform vec3 uW47Sun;\nuniform vec4 uW47Rect;\nuniform vec4 uW47Foot;')
      .replace('#include <lights_fragment_end>', `#include <lights_fragment_end>\n${strutShadeGlslW47([...exempt, ...STEPS_EXEMPT_W48])}`);
  };
  material.customProgramCacheKey = () => key() + (night() ? '' : '+strut-shade-w47');
  let lights: THREE.DirectionalLight[] = [], scanned = 0;const sun = new THREE.Vector3(), baked = new THREE.Vector3(0, 0, 0);
  const prior = material.onBeforeRender;
  material.onBeforeRender = (renderer, scene, camera, geometry, object, group) => {
    prior.call(material, renderer, scene, camera, geometry, object, group);
    if (night()) return;
    if (!lights.length || ++scanned % 600 === 0) { lights = []; scene.traverse((o) => { if ((o as THREE.DirectionalLight).isDirectionalLight) lights.push(o as THREE.DirectionalLight); }); }
    if (!keyLight(lights, sun) || sun.distanceTo(baked) < STEPS_SHADE_W48.rebake) return;// wave 48: rebaked as the sun moves STEPS_SHADE_W48.rebake (was 1e-4)
    baked.copy(sun); U.uW47Sun.value.copy(sun);
    bakeStrutShadeW47(struts, [sun.x, sun.y, sun.z], plane, data); tex.needsUpdate = true;
  };
}

/** The lower walk's gallery shopfronts read as shopfronts (R-wv1-d2: orange frames, a blue sign fascia over framed glazing): over the
 *  head of each lit shopfront a fascia board `fascia` m deep in STEPS_COLOURS.signPanel (no lettering, no brand), the glass below split
 *  into `lights` lights by glazing bars `bar` m either side of their line, and a stall rail `riser` m high at its foot, `proud` m off the wall (in front of the glass). In the structure's mesh, so they stay unlit at night against the glowing glass.
 *  ASSUMED sizes. */
/** Pass 2 (p1 capture: orange bars on the orange-lit glass vanished at the walk's grazing angle): the bars and rail in `tone`, a dark
 *  bronze, 6 cm either side. ASSUMED. */
export const SHOP_ROW_W47 = { fascia: .5, lights: 3, bar: .06, riser: .3, proud: .02, tone: 0x4a2e1a } as const;

/** The mall doors' leaves each framed (R-wv1-d2, R-wv2-b3: framed doors, not flat slabs): a stile `stile` m half-width down either edge
 *  and a bottom rail `bottom` m half-height over the kick plate, `proud` m in front of the glass, in `tone`, a mid bronze between the
 *  jambs' dark bronze (STEPS_COLOURS.doorFrame) and the pulls' satin (DOOR_PULL_W46), so a leaf's frame reads apart from its jamb (W46
 *  p1's stiles in the jambs' own dark read as a doubled seam). ASSUMED sizes and tone. */
export const DOOR_LEAF_W47 = { stile: .04, bottom: .04, proud: .04, tone: 0x7a6b5d } as const;
