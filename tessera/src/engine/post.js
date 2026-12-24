// Post-processing, written for this one scene: contact shadows, sun shafts, bloom, tone curve, and anti-aliasing over time.
import * as THREE from '../../vendor/three.min.js';
import { COMMON } from './shaders.js';

const VERT = /* glsl */ `varying vec2 vUv; void main() { vUv = position.xy * .5 + .5; gl_Position = vec4(position.xy, 0., 1.); }`;

const AO = /* glsl */ `
varying vec2 vUv; uniform sampler2D tDepth; uniform mat4 uPI; uniform vec2 uPx; uniform float uProj, uRad;
vec3 vp(vec2 uv) { vec4 p = uPI * vec4(vec3(uv, texture(tDepth, uv).r) * 2. - 1., 1.); return p.xyz / p.w; }
float ign(vec2 p) { return fract(52.9829189 * fract(dot(p, vec2(.06711056, .00583715)))); }
void main() {
  float d = texture(tDepth, vUv).r; if (d >= 1.) { gl_FragColor = vec4(1.); return; }
  vec3 P = vp(vUv);
  vec3 r = vp(vUv + vec2(uPx.x, 0.)) - P, l = P - vp(vUv - vec2(uPx.x, 0.)), t = vp(vUv + vec2(0., uPx.y)) - P, b = P - vp(vUv - vec2(0., uPx.y));
  vec3 N = normalize(cross(abs(r.z) < abs(l.z) ? r : l, abs(t.z) < abs(b.z) ? t : b));
  float R = uRad * clamp(-P.z / 260., .55, 3.2), px = min(uProj * R / -P.z, .16), a0 = ign(gl_FragCoord.xy) * 6.2831853, s = 0.;
  if (px < uPx.y * 1.5) { gl_FragColor = vec4(1., -P.z, 0., 1.); return; }
  const int K = 14;
  for (int i = 0; i < K; i++) {
    float q = (float(i) + .5) / float(K), a = a0 + q * 6.2831853 * 5.;
    vec2 o = vec2(cos(a), sin(a)) * q * px; o.x *= uPx.x / uPx.y;
    vec3 v = vp(vUv + o) - P; float vv = dot(v, v), vn = dot(v, N) - .012 * -P.z * .06;
    float f = max(R * R - vv, 0.) / (R * R); s += f * f * f * max(vn / (sqrt(vv) + .05), 0.);
  }
  gl_FragColor = vec4(pow(clamp(1. - s * 2.3 / float(K), 0., 1.), 1.35), -P.z, 0., 1.);
}`;
const AOBLUR = /* glsl */ `
varying vec2 vUv; uniform sampler2D tAO; uniform vec2 uDir;
void main() {
  vec2 c = texture(tAO, vUv).rg; float s = c.r, w = 1.;
  for (int i = -3; i <= 3; i++) { if (i == 0) continue; vec2 q = texture(tAO, vUv + uDir * float(i)).rg; float k = exp(-abs(q.g - c.g) / (.02 * c.g + .2)) * exp(-float(i * i) * .12); s += q.r * k; w += k; }
  gl_FragColor = vec4(s / w, c.g, 0., 1.);
}`;
const SHAFTS = /* glsl */ `
${COMMON}
varying vec2 vUv; uniform sampler2D tDepth; uniform mat4 uPI, uVI; uniform highp sampler2DShadow uShadowFar; uniform mat4 uShadowFarM; uniform float uShaft;
void main() {
  float d = texture(tDepth, vUv).r;
  vec4 p = uPI * vec4(vec3(vUv, d) * 2. - 1., 1.); vec3 w = (uVI * vec4(p.xyz / p.w, 1.)).xyz, r = w - uCam;
  float L = min(length(r), 1500.); r = normalize(r);
  const int K = 26; float s = 0., j = ign(gl_FragCoord.xy), prev = 0.;
  for (int i = 0; i < K; i++) {
    float t = pow((float(i) + j) / float(K), 1.5) * L, dt = t - prev; prev = t;
    vec3 q = uCam + r * t; vec3 u = (uShadowFarM * vec4(q, 1.)).xyz;
    float sh = all(lessThan(abs(u.xy - .5), vec2(.495))) && u.z < 1. ? texture(uShadowFar, vec3(u.xy, u.z - .0006)) : 1.;
    float den = exp(-max(q.y + 150., 0.) / 260.) * (.55 + .9 * n3(q * vec3(.004, .009, .004) + vec3(uTime * .004, 0., 0.)));
    s += sh * den * dt;
  }
  float c = max(dot(r, uSunDir), 0.), ph = .10 + .9 * pow(c, 7.) + .22 * pow(c, 2.);
  gl_FragColor = vec4(uSunCol * ph * s * uShaft, 1.);
}`;
const DOWN = /* glsl */ `
varying vec2 vUv; uniform sampler2D tSrc; uniform vec2 uPx; uniform float uFirst;
vec3 S(vec2 o) { vec3 c = texture(tSrc, vUv + o * uPx).rgb; c = mix(vec3(0.), min(c, vec3(24.)), greaterThanEqual(c, vec3(0.))); if (uFirst > .5) { float l = max(max(c.r, c.g), c.b); c *= max(l - .95, 0.) / max(l, 1e-4); c /= 1. + dot(c, vec3(.2, .5, .1)) * .06; } return c; }
void main() {
  vec3 a = S(vec2(-1., -1.)) + S(vec2(1., -1.)) + S(vec2(-1., 1.)) + S(vec2(1., 1.));
  vec3 b = S(vec2(-2., -2.)) + S(vec2(2., -2.)) + S(vec2(-2., 2.)) + S(vec2(2., 2.)), c = S(vec2(0., -2.)) + S(vec2(0., 2.)) + S(vec2(-2., 0.)) + S(vec2(2., 0.));
  gl_FragColor = vec4(a * .125 + S(vec2(0.)) * .125 + b * .03125 + c * .0625, 1.);
}`;
const UP = /* glsl */ `
varying vec2 vUv; uniform sampler2D tSrc, tAdd; uniform vec2 uPx; uniform float uMix;
void main() {
  vec3 s = texture(tSrc, vUv).rgb * 4.; vec2 e = uPx;
  s += (texture(tSrc, vUv + vec2(e.x, 0.)).rgb + texture(tSrc, vUv - vec2(e.x, 0.)).rgb + texture(tSrc, vUv + vec2(0., e.y)).rgb + texture(tSrc, vUv - vec2(0., e.y)).rgb) * 2.;
  s += texture(tSrc, vUv + e).rgb + texture(tSrc, vUv - e).rgb + texture(tSrc, vUv + vec2(e.x, -e.y)).rgb + texture(tSrc, vUv + vec2(-e.x, e.y)).rgb;
  gl_FragColor = vec4(texture(tAdd, vUv).rgb + s / 16. * uMix, 1.);
}`;
const FINAL = /* glsl */ `
varying vec2 vUv; uniform sampler2D tSrc, tBloom, tAO, tShaft; uniform float uExp, uBloom, uHasAO, uHasShaft, uFlash, uWarp, uAspect; uniform vec3 uFlashCol;
float cur(float x) { x *= .92; return (x * (2.36 * x + .055)) / (x * (2.24 * x + .60) + .155); }
void main() {
  vec2 c = vUv - .5; float r2 = dot(c * vec2(uAspect, 1.), c * vec2(uAspect, 1.));
  vec2 uv = vUv - c * uWarp * (.35 + r2);
  vec4 h = texture(tSrc, uv);
  vec3 col = h.rgb;
  if (uWarp > .002) { vec2 k = c * uWarp * .06; col.r = texture(tSrc, uv - k).r; col.b = texture(tSrc, uv + k).b; }
  if (uHasAO > .5) col *= mix(1., texture(tAO, uv).r, clamp(h.a * 1.05, 0., 1.));
  if (uHasShaft > .5) col += texture(tShaft, uv).rgb;
  col += texture(tBloom, uv).rgb * uBloom;
  col = mix(col, uFlashCol, uFlash);
  col *= uExp * (1. - .3 * smoothstep(.15, 1.1, dot(c, c) * 2.));          // a little darker toward the corners, whatever the shape of the window
  float l = dot(col, vec3(.2126, .7152, .0722)) + 1e-5;
  vec3 a = vec3(cur(col.r), cur(col.g), cur(col.b)), b = col * cur(l) / l;
  col = clamp(mix(a, b, .42), 0., 1.);
  col = max(mix(vec3(dot(col, vec3(.2126, .7152, .0722))), col, 1.06), 0.);
  col = mix(1.055 * pow(col, vec3(1. / 2.4)) - .055, col * 12.92, step(col, vec3(.0031308)));
  col = mix(col, col * col * (3. - 2. * col), .42);                          // a firmer shoulder and toe
  gl_FragColor = vec4(col, 1.);
}`;
// Each frame is drawn a fraction of a pixel to the side and blended with what was at the same place before, so that details
// thinner than a pixel settle into their true strength instead of sparkling.
const TAA = /* glsl */ `
varying vec2 vUv; uniform sampler2D tSrc, tHist, tDepth; uniform mat4 uPrev, uInv; uniform vec2 uPx; uniform float uKeep;
uniform mat4 uBox[2], uWas[2]; uniform int uBoxes;                           // the stones of the hover tour: from the world into each, and back to where it was
vec3 Y(vec3 c) { return vec3(dot(c, vec3(.25, .5, .25)), (c.r - c.b) * .5, dot(c, vec3(-.25, .5, -.25))); }
vec3 R(vec3 c) { return vec3(c.x + c.y - c.z, c.x + c.z, c.x - c.y - c.z); }
vec3 past(vec2 uv) {                                                      // sharp (Catmull-Rom) lookup in five taps
  vec2 z = 1. / uPx, p = uv * z, c = floor(p - .5) + .5, f = p - c;
  vec2 w0 = f * (-.5 + f * (1. - .5 * f)), w1 = 1. + f * f * (-2.5 + 1.5 * f), w2 = f * (.5 + f * (2. - 1.5 * f)), w3 = f * f * (-.5 + .5 * f), w = w1 + w2;
  vec2 a = (c - 1.) * uPx, b = (c + w2 / w) * uPx, d = (c + 2.) * uPx;
  vec4 s = vec4(texture(tHist, b).rgb, 1.) * w.x * w.y + vec4(texture(tHist, vec2(b.x, a.y)).rgb, 1.) * w.x * w0.y + vec4(texture(tHist, vec2(a.x, b.y)).rgb, 1.) * w0.x * w.y
         + vec4(texture(tHist, vec2(d.x, b.y)).rgb, 1.) * w3.x * w.y + vec4(texture(tHist, vec2(b.x, d.y)).rgb, 1.) * w.x * w3.y;
  return max(s.rgb / s.a, 0.);
}
void main() {
  vec3 c = Y(texture(tSrc, vUv).rgb), m = c, q = c * c, lo = c, hi = c; vec2 at = vUv; float near = texture(tDepth, vUv).r;
  for (int y = -1; y <= 1; y++) for (int x = -1; x <= 1; x++) {
    if (x == 0 && y == 0) continue; vec2 o = vUv + vec2(x, y) * uPx; vec3 s = Y(texture(tSrc, o).rgb); m += s; q += s * s; lo = min(lo, s); hi = max(hi, s);
    float d = texture(tDepth, o).r; if (d < near) { near = d; at = o; }
  }
  m /= 9.; q = sqrt(max(q / 9. - m * m, 0.)) * 1.4; lo = max(lo, m - q); hi = min(hi, m + q);
  vec4 w = uInv * vec4(vec3(at, near) * 2. - 1., 1.); w /= w.w;
  for (int i = 0; i < 2; i++) if (i < uBoxes) { vec3 b = (uBox[i] * w).xyz - vec3(0., .7, .3); if (all(lessThan(abs(b), vec3(1.8, 1.55, 2.9)))) { w = uWas[i] * uBox[i] * w; break; } }
  vec4 v = uPrev * w; vec2 uv = vUv + v.xy / v.w * .5 + .5 - at;
  float speed = length((uv - vUv) / uPx), calm = 1. - smoothstep(.0, 1.2, speed);
  vec3 h = Y(past(uv)), slack = vec3(.10, .05, .05) * calm;                 // at rest, what is remembered may stand a little outside its neighbours: that is a thin line
  h = clamp(h, lo - slack, hi + slack);
  float k = any(greaterThan(abs(uv - .5), vec2(.5))) ? 0. : min(uKeep, mix(.86, .94, calm));
  gl_FragColor = vec4(R(mix(c, h, k)), 1.);
}`;
const SHOW = /* glsl */ `
varying vec2 vUv; uniform sampler2D tSrc; uniform vec2 uPx; uniform float uTime, uSharp;
void main() {
  vec3 c = texture(tSrc, vUv).rgb, n = texture(tSrc, vUv + vec2(uPx.x, 0.)).rgb + texture(tSrc, vUv - vec2(uPx.x, 0.)).rgb + texture(tSrc, vUv + vec2(0., uPx.y)).rgb + texture(tSrc, vUv - vec2(0., uPx.y)).rgb;
  c += clamp((c - n * .25) * uSharp, -.05, .05);
  float g = fract(sin(dot(gl_FragCoord.xy + fract(uTime) * 61., vec2(12.9898, 78.233))) * 43758.5453) - .5;
  gl_FragColor = vec4(c + g * .014, 1.);
}`;

const DEPTH_AT = /* glsl */ `
uniform sampler2D tDepth; uniform vec2 uAt;
void main() { float d = min(texture(tDepth, uAt).r, .99999994); vec4 e = fract(d * vec4(1., 255., 65025., 16581375.)); e -= e.yzww * vec4(1. / 255., 1. / 255., 1. / 255., 0.); gl_FragColor = e; }`;

const half = (w, h, o = {}) =>
  new THREE.WebGLRenderTarget(w, h, {
    type: THREE.HalfFloatType,
    depthBuffer: false,
    minFilter: THREE.LinearFilter,
    magFilter: THREE.LinearFilter,
    generateMipmaps: false,
    ...o,
  });

export class Post {
  constructor(renderer, shared) {
    this.r = renderer;
    this.scene = new THREE.Scene();
    this.cam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(new Float32Array([-1, -1, 0, 3, -1, 0, -1, 3, 0]), 3));
    this.quad = new THREE.Mesh(g);
    this.quad.frustumCulled = false;
    this.scene.add(this.quad);
    const M = (fragmentShader, uniforms) =>
      new THREE.ShaderMaterial({ vertexShader: VERT, fragmentShader, uniforms, depthTest: false, depthWrite: false, blending: THREE.NoBlending });
    const v2 = () => ({ value: new THREE.Vector2() }),
      u = (value = null) => ({ value });
    this.m = {
      ao: M(AO, { tDepth: u(), uPI: u(new THREE.Matrix4()), uPx: v2(), uProj: u(1), uRad: u(7) }),
      blur: M(AOBLUR, { tAO: u(), uDir: v2() }),
      shafts: M(SHAFTS, { ...shared, tDepth: u(), uPI: u(new THREE.Matrix4()), uVI: u(new THREE.Matrix4()), uShaft: u(0.00016) }),
      down: M(DOWN, { tSrc: u(), uPx: v2(), uFirst: u(0) }),
      up: M(UP, { tSrc: u(), tAdd: u(), uPx: v2(), uMix: u(0.85) }),
      final: M(FINAL, {
        tSrc: u(),
        tBloom: u(),
        tAO: u(),
        tShaft: u(),
        uExp: u(1),
        uBloom: u(0.2),
        uHasAO: u(0),
        uHasShaft: u(0),
        uFlash: u(0),
        uWarp: u(0),
        uAspect: u(1),
        uFlashCol: u(new THREE.Color(1, 1, 1)),
      }),
      taa: M(TAA, {
        tSrc: u(),
        tHist: u(),
        tDepth: u(),
        uPrev: u(new THREE.Matrix4()),
        uInv: u(new THREE.Matrix4()),
        uPx: v2(),
        uKeep: u(0),
        uBox: u([new THREE.Matrix4(), new THREE.Matrix4()]),
        uWas: u([new THREE.Matrix4(), new THREE.Matrix4()]),
        uBoxes: u(0),
      }),
      show: M(SHOW, { tSrc: u(), uPx: v2(), uTime: u(0), uSharp: u(0.55) }),
      depthAt: M(DEPTH_AT, { tDepth: u(), uAt: v2() }),
    };
    this.ao = true;
    this.shafts = true;
    this.size = [0, 0];
    this.n = 0;
    this.fresh = true;
    this.vp = new THREE.Matrix4();
  }
  resize(w, h, samples) {
    if (this.size[0] === w && this.size[1] === h && this.samples === samples) return;
    this.dispose();
    this.size = [w, h];
    this.samples = samples;
    const depth = new THREE.DepthTexture(w, h, THREE.UnsignedIntType);
    depth.format = THREE.DepthFormat;
    this.main = half(w, h, { depthBuffer: true, samples, depthTexture: depth });
    const hw = Math.max(1, w >> 1),
      hh = Math.max(1, h >> 1);
    this.ao0 = half(hw, hh);
    this.ao1 = half(hw, hh);
    this.sh0 = half(Math.max(1, w >> 2), Math.max(1, h >> 2));
    this.dn = [];
    this.up = [];
    for (let i = 0; i < 6; i++) {
      const a = Math.max(2, w >> (i + 1)),
        b = Math.max(2, h >> (i + 1));
      this.dn.push(half(a, b));
      if (i < 5) this.up.push(half(a, b));
    }
    this.ldr = new THREE.WebGLRenderTarget(w, h, { depthBuffer: false, minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter });
    this.hist = [half(w, h), half(w, h)];
    this.fresh = true;
  }
  /** After a cut there is nothing to remember. */
  cut() {
    this.fresh = true;
  }
  /** Shift the lens by part of a pixel (a low-discrepancy sequence of 16). Returns the function that puts it back. */
  jitter(camera) {
    const H = (i, b) => {
        let f = 1,
          r = 0;
        while (i) {
          f /= b;
          r += f * (i % b);
          i = Math.floor(i / b);
        }
        return r;
      },
      i = (this.n % 16) + 1,
      e = camera.projectionMatrix.elements,
      keep = [e[8], e[9]];
    this.now = (this.now || new THREE.Matrix4()).multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse);
    e[8] += ((H(i, 2) - 0.5) * 2) / this.size[0];
    e[9] += ((H(i, 3) - 0.5) * 2) / this.size[1];
    camera.projectionMatrixInverse.copy(camera.projectionMatrix).invert();
    this.n++;
    return () => {
      [e[8], e[9]] = keep;
      camera.projectionMatrixInverse.copy(camera.projectionMatrix).invert();
    };
  }
  dispose() {
    for (const t of [this.main, this.ao0, this.ao1, this.sh0, this.ldr, ...(this.hist || []), ...(this.dn || []), ...(this.up || [])])
      if (t) {
        t.depthTexture?.dispose();
        t.dispose();
      }
  }
  pass(mat, target) {
    this.quad.material = mat;
    this.r.setRenderTarget(target);
    this.r.clear(true, false, false);
    this.r.render(this.scene, this.cam);
  } // cleared, so that a phone need not fetch the old picture first
  /** Depth (0..1) of the last frame at uv. */
  depthAt(x, y) {
    const t =
        this.one ||
        (this.one = new THREE.WebGLRenderTarget(1, 1, { depthBuffer: false, minFilter: THREE.NearestFilter, magFilter: THREE.NearestFilter })),
      b = this.oneBytes || (this.oneBytes = new Uint8Array(4)),
      m = this.m.depthAt;
    m.uniforms.tDepth.value = this.main.depthTexture;
    m.uniforms.uAt.value.set(x, y);
    this.pass(m, t);
    this.r.readRenderTargetPixels(t, 0, 0, 1, 1, b);
    return b[0] / 255 + b[1] / 65025 + b[2] / 16581375 + b[3] / 4228250625;
  }
  run(camera, { exposure, time, flash = 0, flashColor, warp = 0, keep = 1, carried = null }) {
    const { m } = this,
      [w, h] = this.size,
      U = m.final.uniforms;
    if (flash > 0 || warp) this.cut(); // a blink leaves no trace
    if (this.ao) {
      const a = m.ao.uniforms;
      a.tDepth.value = this.main.depthTexture;
      a.uPI.value.copy(camera.projectionMatrixInverse);
      a.uPx.value.set(1 / this.ao0.width, 1 / this.ao0.height);
      a.uProj.value = camera.projectionMatrix.elements[5] * 0.5;
      this.pass(m.ao, this.ao0);
      const b = m.blur.uniforms;
      b.tAO.value = this.ao0.texture;
      b.uDir.value.set(1 / this.ao0.width, 0);
      this.pass(m.blur, this.ao1);
      b.tAO.value = this.ao1.texture;
      b.uDir.value.set(0, 1 / this.ao0.height);
      this.pass(m.blur, this.ao0);
    }
    if (this.shafts) {
      const s = m.shafts.uniforms;
      s.tDepth.value = this.main.depthTexture;
      s.uPI.value.copy(camera.projectionMatrixInverse);
      s.uVI.value.copy(camera.matrixWorld);
      this.pass(m.shafts, this.sh0);
    }
    let src = this.main.texture,
      sw = w,
      sh = h;
    const d = m.down.uniforms;
    for (let i = 0; i < 6; i++) {
      d.tSrc.value = src;
      d.uPx.value.set(1 / sw, 1 / sh);
      d.uFirst.value = i ? 0 : 1;
      this.pass(m.down, this.dn[i]);
      src = this.dn[i].texture;
      sw = this.dn[i].width;
      sh = this.dn[i].height;
    }
    const p = m.up.uniforms;
    let low = this.dn[5];
    for (let i = 4; i >= 0; i--) {
      p.tSrc.value = low.texture;
      p.tAdd.value = this.dn[i].texture;
      p.uPx.value.set(1 / low.width, 1 / low.height);
      this.pass(m.up, this.up[i]);
      low = this.up[i];
    }
    U.tSrc.value = this.main.texture;
    U.tBloom.value = low.texture;
    U.tAO.value = this.ao0.texture;
    U.tShaft.value = this.sh0.texture;
    U.uHasAO.value = this.ao ? 1 : 0;
    U.uHasShaft.value = this.shafts ? 1 : 0;
    U.uExp.value = exposure;
    U.uFlash.value = flash;
    if (flashColor) U.uFlashCol.value.copy(flashColor);
    U.uWarp.value = warp;
    U.uAspect.value = w / h;
    this.pass(m.final, this.ldr);
    const t = m.taa.uniforms,
      [from, to] = this.hist;
    t.tSrc.value = this.ldr.texture;
    t.tHist.value = from.texture;
    t.tDepth.value = this.main.depthTexture;
    t.uPx.value.set(1 / w, 1 / h);
    t.uPrev.value.copy(this.fresh ? this.now : this.vp);
    t.uInv.value.copy(this.now).invert();
    // what travels with the visitor is looked up where it was itself, not where the city behind it was
    const all = carried || [];
    all.forEach((m, i) => {
      t.uBox.value[i].copy(m).invert();
      t.uWas.value[i].copy(this.boxes === all.length && !this.fresh ? this.was[i] : m);
      (this.was ||= [new THREE.Matrix4(), new THREE.Matrix4()])[i].copy(m);
    });
    t.uBoxes.value = this.boxes = all.length;
    this.age = this.fresh ? 0 : Math.min(this.age + 1, 40);
    t.uKeep.value = (keep * this.age) / (this.age + 1);
    this.pass(m.taa, to);
    this.hist.reverse();
    this.vp.copy(this.now);
    this.fresh = false;
    const o = m.show.uniforms;
    o.tSrc.value = to.texture;
    o.uPx.value.set(1 / w, 1 / h);
    o.uTime.value = time;
    this.pass(m.show, null);
  }
}
