// GLSL for the city. One vertex stage for everything (it reads the stone table and slides each stone
// along w), and one fragment stage per material.
import { VOLUME_GLSL } from './volume.js';

export const STONES_PER_ROW = 512;

// ------------------------------------------------------------------ shared
export const UNIFORMS = /* glsl */ `
uniform vec3 uCam, uSunDir, uSkyDir, uSunCol, uZen, uHor, uGnd, uSunGlow;
uniform vec3 uLacusCol, uMistCol, uHardCol;
uniform float uTime, uW, uNight, uHaze, uMist, uGlowGain;
uniform highp sampler3D uNoise;
`;

/** How far a stone can be from its place, as a multiple of its drift: the most that along() below gives. */
export const REACH = 3.2;
export const SLIDE = /* glsl */ `
uniform sampler2D uStones;
uniform float uW;
attribute vec4 aAttr;
attribute vec4 aCol;
attribute float aSid;
#ifdef USE_INSTANCING
attribute vec4 iDrift;               // xyz: a copy rides on the stone it stands on. w: 1 if it stays there, 0 if it goes about by itself
#endif
float along() { return uW <= 0. ? uW : uW + 2.2 * uW * uW; }
vec4 ride(vec4 p) {
#ifdef USE_INSTANCING
  p.xyz += iDrift.xyz * along();
#endif
  return p;
}
// A stone at w: moved along its drift, and swelling from its pivot near the ends of its span.
vec3 slide(vec3 p) {
  int i = int(aSid + .5) * 2;
  ivec2 c = ivec2(i & 1023, i >> 10);
  vec4 a = texelFetch(uStones, c, 0), b = texelFetch(uStones, c + ivec2(1, 0), 0);
  float e = smoothstep(0., .07, min(uW - a.w, b.w - uW));
  return a.xyz + (p - a.xyz) * e + b.xyz * along();
}
mat4 worldOf() {
#ifdef USE_INSTANCING
  return modelMatrix * instanceMatrix;
#else
  return modelMatrix;
#endif
}
`;

export const CITY_VERT = /* glsl */ `
${SLIDE}
varying vec3 vP, vN, vO;        // vO: where the grain of the material is looked up: in the city, or in the thing itself if it moves, so that it moves along
varying vec2 vUv;
centroid varying vec4 vA, vC;
varying float vOwn;             // a random number that belongs to this stone
void main() {
  mat4 M = worldOf();
#ifdef USE_INSTANCING
  vOwn = fract(sin(dot(vec2(aSid, float(gl_InstanceID)), vec2(12.9898, 78.233))) * 43758.5453);   // by number, not by place: some copies move
#else
  vOwn = fract(sin(aSid * 12.9898) * 43758.5453);
#endif
  vec3 own = slide(position);
  vec4 wp = ride(M * vec4(own, 1.));
  vP = vO = wp.xyz;
#ifdef USE_INSTANCING
  if (iDrift.w < .5) vO = own + 7.;
#endif
  mat3 T = mat3(M);
  vN = normalize(T * (normal / vec3(dot(T[0], T[0]), dot(T[1], T[1]), dot(T[2], T[2]))));      // right for copies stretched in one direction too
  vUv = uv;
#ifdef USE_INSTANCING
  vUv *= vec2(length(M[0].xyz), length(M[1].xyz));          // keep masonry courses in metres on scaled copies, also on those stretched in height
#endif
  vA = aAttr;
  vC = aCol;
  gl_Position = projectionMatrix * viewMatrix * wp;
}`;

export const DEPTH_VERT = /* glsl */ `
${SLIDE}
void main() { gl_Position = projectionMatrix * viewMatrix * ride(worldOf() * vec4(slide(position), 1.)); }`;
export const DEPTH_FRAG = /* glsl */ `void main() { gl_FragColor = vec4(1.); }`;

export const COMMON = /* glsl */ `
${UNIFORMS}
#define saturate(x) clamp(x, 0., 1.)
float sq(float x) { return x * x; }
float ign(vec2 p) { return fract(52.9829189 * fract(dot(p, vec2(.06711056, .00583715)))); }
vec3 toLin(vec3 c) { return c * (c * (c * .305306011 + .682171111) + .012522878); }

// Sky as seen in a direction, without sun disc or clouds: used for ambient light, reflections and haze.
vec3 skyDome(vec3 d) {
  float y = d.y;
  vec3 c = mix(uHor, uZen, pow(saturate(y), .42));
  c = mix(c, uGnd, smoothstep(0., -.25, y));
  float s = max(dot(d, uSunDir), 0.);
  // while the sun is low, a rose band stands opposite it
  float away = max(-dot(normalize(d.xz + 1e-5), normalize(uSkyDir.xz + 1e-5)), 0.), low = (1. - smoothstep(.12, .46, uSkyDir.y)) * (1. - uNight);
  c = mix(c, c * vec3(.55, .42, .55) + vec3(.44, .27, .33) * (.35 + .65 * dot(uHor, vec3(.33))), .78 * low * (.25 + .75 * away) * smoothstep(-.12, .05, y) * exp(-sq(max(y - .06, 0.) / .17)));
  return c + uSunGlow * (.55 * pow(s, 5.) + .5 * pow(s, 40.)) * smoothstep(-.35, .05, y);
}
// The height of a direction, never below the horizon, and with no edge there: the eye would see a line across the sky.
float above(float y) { return .5 * (y + sqrt(y * y + 9e-4)) + .002; }
// Height haze (warm toward the sun) over a thinner, luminous mist that lies on the Lacus.
vec3 fog(vec3 col, vec3 wp) {
  vec3 v = wp - uCam; float L = length(v); vec3 d = v / max(L, 1e-3);
  float k1 = d.y / 52., k2 = d.y / 520.;
  float a1 = exp(-(uCam.y + 150.) / 52.), a2 = exp(-(uCam.y + 150.) / 520.);
  float o1 = a1 * (abs(k1 * L) > 1e-3 ? (1. - exp(-k1 * L)) / k1 : L) * uMist;
  float o2 = a2 * (abs(k2 * L) > 1e-3 ? (1. - exp(-k2 * L)) / k2 : L) * uHaze * (1. + L * 1.6e-4);
  float s = max(dot(d, uSkyDir), 0.);
  vec3 dh = normalize(vec3(d.x, above(d.y), d.z));              // so that far things fade into the sky right behind them
  vec3 haze = skyDome(dh);
  float t2 = exp(-min(o2, 40.)), t1 = exp(-min(o1, 40.));
  col = mix(mix(uMistCol * (1. + .7 * pow(s, 3.)), haze * .85, smoothstep(500., 2200., L)), col, t1);      // far away the mist has the colour of the sky
  return mix(haze, col, t2);
}
// Four octaves of value noise from a tiling texture.
float n3(vec3 p) { return texture(uNoise, p).r; }
// The tetragrid: where a flat slice cuts the cell walls of the four-dimensional cubic lattice.
// Four families of lines at 45 degrees that never repeat together.
float tetragrid(vec2 p, float scale, float width, vec4 shift) {
  p /= scale; float w = fwidth(p.x) + fwidth(p.y), r = 0.;
  vec4 u = vec4(p.x, (p.x + p.y) * .70710678, p.y, (p.y - p.x) * .70710678) + shift;
  vec4 d = abs(fract(u) - .5);
  vec4 l = smoothstep(vec4(.5 - width - w), vec4(.5 - width * .4), d) * saturate(1.4 - w * 2.2);
  return max(max(l.x, l.y), max(l.z, l.w));
}
`;

export const FRET = /* glsl */ `
// Scored stone. Four families of parallel lines at 45 degrees; in each the spacings are 1 and sqrt 2, in an order
// that never repeats. xy: tilt of the groove walls in uv, z: how deep in a groove, w: a random number per cell.
vec4 fretAt(vec4 k, vec4 ph) { return k + .41421356 * floor(k * .41421356 + ph); }
vec4 fret(vec2 p, vec4 ph, float g) {
  vec4 x = vec4(p.x, (p.x + p.y) * .70710678, p.y, (p.y - p.x) * .70710678);
  vec4 k = floor((x - .41421356 * (ph - .5)) / 1.17157288), n = k - step(x, fretAt(k, ph)) + step(fretAt(k + 1., ph), x);
  vec4 dl = x - fretAt(n, ph), du = fretAt(n + 1., ph) - x, d = min(dl, du), side = step(du, dl) * 2. - 1.;
  float px = max(length(dFdx(p)), length(dFdy(p))), gg = max(g, px * .9), amp = g / gg * saturate(2.2 - px * 3.);
  vec4 c = saturate(1. - d / gg), t = side * smoothstep(0., .35, c) * amp;
  vec2 tilt = vec2(t.x + (t.y - t.w) * .70710678, t.z + (t.y + t.w) * .70710678);
  return vec4(tilt, max(max(c.x, c.y), max(c.z, c.w)) * amp, mix(.5, fract(sin(dot(n, vec4(12.9898, 78.233, 37.719, 4.581))) * 43758.5453), saturate(2.2 - px * 3.)));
}
`;

export const SHADOW = /* glsl */ `
uniform highp sampler2DShadow uShadowNear, uShadowFar;
uniform mat4 uShadowNearM, uShadowFarM;
uniform float uFrame; uniform vec2 uShadowTexel;    // metres per texel: near, far
const vec2 PD[8] = vec2[8](vec2(-.33,-.79), vec2(.52,-.6), vec2(-.87,-.1), vec2(.07,-.12), vec2(.9,.08), vec2(-.43,.5), vec2(.34,.6), vec2(-.05,.97));
#ifdef D3D
#define LIT(m, p) textureGrad(m, p, vec2(1e-5), vec2(1e-5))   // needs no derivative, so Direct3D can leave it inside the if
#else
#define LIT(m, p) texture(m, p)
#endif
float tap(highp sampler2DShadow m, vec3 q, float r, float a) {
  mat2 R = mat2(cos(a), sin(a), -sin(a), cos(a)); float s = 0.;
  for (int i = 0; i < 8; i++) s += LIT(m, vec3(q.xy + R * PD[i] * r, q.z));
  return s * .125;
}
float sunShadow(vec3 wp, vec3 n) {
  float a = fract(ign(gl_FragCoord.xy) + uFrame * .61803399) * 6.2831853, nl = saturate(dot(n, uSunDir)), off = 1.2 + 2.2 * (1. - nl);
  vec3 q = (uShadowNearM * vec4(wp + n * uShadowTexel.x * off, 1.)).xyz;
  vec2 e = abs(q.xy - .5);
  float inNear = max(e.x, e.y);
  if (inNear < .485 && q.z < 1.) {
    float s = tap(uShadowNear, q, .0011, a);
    if (inNear < .44) return s;
    vec3 f = (uShadowFarM * vec4(wp + n * uShadowTexel.y * off, 1.)).xyz;
    return mix(s, tap(uShadowFar, f, .0007, a), smoothstep(.44, .485, inNear));
  }
  vec3 f = (uShadowFarM * vec4(wp + n * uShadowTexel.y * off, 1.)).xyz;
  if (max(abs(f.x - .5), abs(f.y - .5)) > .495 || f.z > 1.) return 1.;
  return tap(uShadowFar, f, .0007, a);
}
`;

const VARY = /* glsl */ `
varying vec3 vP, vN, vO;
varying vec2 vUv;
centroid varying vec4 vA, vC;
varying float vOwn;
`;

// ------------------------------------------------------------------ stone (and the rare bronze)
export const STONE_FRAG = /* glsl */ `
${COMMON}${VOLUME_GLSL}${SHADOW}${FRET}${VARY}
uniform vec3 uStone;
uniform float uFill;
void main() {
  vec3 n = normalize(vN), V = uCam - vP; float dist = length(V); V /= dist;
  if (!gl_FrontFacing) n = -n;
  float edge = vA.x, ao = vA.y, glow = vA.z, block = vA.w * 25.5, scored = 0.;   // block: height of a course in metres
  if (vA.w > .5) { scored = (vA.w * 255. - 128.) * .1; block = 0.; }               // upper half of the range: scale of a fret
  float near = saturate(1.2 - dist / 420.), close = saturate(1.1 - dist / 120.);

  // one grey, mottled by value only
  vec3 q = vO;
  float a = n3(vP * .0052) - .5, b = n3(vP * .031 + .3) - .5, c = n3(q * vec3(.17, .29, .17)) - .5, d = n3(q * .83) - .5;
  float tone = 1. + .20 * a + .15 * b + .12 * c * (.35 + .65 * near) + .10 * d * near;
  tone *= (1. + .15 * (vOwn - .5)) * (.55 + .45 * vC.a);                     // each stone its own value; strength darkens it
  // rain and age run down vertical faces
  float vert = 1. - abs(n.y);
  tone *= 1. - .13 * vert * smoothstep(.46, .72, n3(vec3(q.x * .085, q.y * .009, q.z * .085))) ;
  float rough = .62 + .2 * b - .14 * edge;

  // ashlar joints
  float joint = 0.;
  if (block > .05) {
    float h = block, w = h * 2.4142, row = floor(vUv.y / h);
    vec2 u = vec2(vUv.x / w + .5 * mod(row, 2.) + .37 * fract(sin(row * 12.7) * 43.1), vUv.y / h);
    vec2 g = vec2(w, h) * (.5 - abs(fract(u) - .5)), px = fwidth(vUv) + 1e-4;
    vec2 j2 = (1. - smoothstep(max(.032 - .5 * px, 0.), .032 + .5 * px, g)) * min(vec2(1.), .075 / px);
    vec2 l2 = (1. - smoothstep(vec2(.10), .17 + px, g)) * min(vec2(1.), .2 / px);
    float fade = saturate(1.6 - max(px.x, px.y) * 1.1);
    joint = max(j2.x, j2.y) * fade;
    float cell = fract(sin(dot(floor(u), vec2(127.1, 311.7))) * 43758.5453) - .5;
    tone *= 1. + cell * .13 * fade + max(l2.x, l2.y) * .06 * fade;
  }

  // fine relief: a tooled face, seen only from close by
  if (near > 0.) {
    vec3 q1 = q * .37, q2 = q * 1.9; float e = .0156;
    vec3 gr = vec3(n3(q1 + vec3(e, 0, 0)), n3(q1 + vec3(0, e, 0)), n3(q1 + vec3(0, 0, e))) - n3(q1);
    if (close > 0.) gr += (vec3(n3(q2 + vec3(e, 0, 0)), n3(q2 + vec3(0, e, 0)), n3(q2 + vec3(0, 0, e))) - n3(q2)) * .8 * close;
    n = normalize(n - (gr - n * dot(gr, n)) * .75 * near);
  }

  // a fret: scored lines, some cells sunk, a few filled with light
  float lit = 0.;
  if (scored > 0.) {
    vec3 g0 = normalize(vN), T = vec3(1., 0., 0.), B = vec3(0., 0., 1.);
    if (abs(g0.y) < .9) { T = normalize(vec3(g0.z, 0., -g0.x)); B = cross(g0, T); }
    vec4 fr = fret(vUv / scored, vec4(.13, .31, .57, .83) + uW * vec4(.31, -.23, .19, .27), min(.055, .26 / scored));
    n = normalize(n + (T * fr.x + B * fr.y) * .85);
    float sunk = smoothstep(.36, .34, fr.w);
    joint = max(joint, fr.z * .8); tone *= 1. - .17 * sunk + .05 * smoothstep(.8, .82, fr.w); ao *= 1. - .16 * sunk;
    lit = (glow > 0. ? step(fr.w, glow * .3) : 0.) * (1. - smoothstep(.0, .2, fr.z)); glow = 0.;
  }

  vec3 alb = uStone * tone * (1. + .34 * edge) * mix(1., .42, joint);
  float occ = ao * mix(1., .55, joint);

  float nl = saturate(dot(n, uSunDir));
  float sh = nl > 0. ? sunShadow(vP, normalize(vN)) : 0.;
  vec3 H = normalize(uSunDir + V);
  float nv = clamp(dot(n, V), 1e-3, 1.), nh = saturate(dot(n, H)), vh = saturate(dot(V, H));
  float r2 = sq(rough * rough), D = r2 / (3.14159 * sq(nh * nh * (r2 - 1.) + 1.)), k = sq(rough + 1.) * .125;
  float G = 1. / ((nv * (1. - k) + k) * (nl * (1. - k) + k) * 4.), F = .045 + .955 * pow(1. - vh, 5.);
  vec3 direct = mix(vec3(dot(uSunCol, vec3(.2126, .7152, .0722))), uSunCol, .62) * nl * sh * (alb + D * G * F * 1.6);

  float sky, lac; vec3 hard; sampleVolume(vP, n, sky, lac, hard);
  vec3 up = mix(uHor, uZen, .55) * 1.02 + uSunGlow * .05, side = skyDome(normalize(vec3(n.x, .12, n.z)));
  vec3 amb = mix(side, up, saturate(n.y * .5 + .5)) * sky * uFill;
  amb += uSunCol * max(uSunDir.y, 0.) * .26 * (1. - .65 * n.y) * sky;       // light bounced off sunlit floors
  amb = mix(vec3(dot(amb, vec3(.2126, .7152, .0722))), amb, .34);             // the stone stays grey in the shade
  vec3 below = uLacusCol * lac * exp(-max(vP.y, 0.) / 80.) * .62 + uHardCol * hard;
  amb += mix(vec3(dot(below, vec3(.2126, .7152, .0722))), below, .66 - .16 * uNight);
  amb += vec3(.007, .009, .011);
  // the gap: light on the stone beside it
  vec3 lc = toLin(vC.rgb);
  amb += lc * glow * glow * uGlowGain * .85;
  vec3 ambient = amb * alb * occ;
  vec3 R = reflect(-V, n);
  float Fa = .04 + .5 * pow(1. - nv, 5.) * (1. - rough);
  ambient += skyDome(vec3(R.x, abs(R.y) * .9 + .1, R.z)) * Fa * sky * occ * .85;

  vec3 col = direct + ambient;
  float part = dot(ambient, vec3(.33)) / max(dot(col, vec3(.33)), 1e-4);
  if (lit > 0.) { col = mix(col, lc * uGlowGain * 1.05, lit); part *= 1. - lit; }
  gl_FragColor = vec4(fog(col, vP), part);
}`;

// ------------------------------------------------------------------ hard light
export const LIGHT_FRAG = /* glsl */ `
${COMMON}${VARY}
void main() {
  vec3 n = normalize(vN), V = uCam - vP; float dist = length(V); V /= dist;
  float nv = min(abs(dot(n, V)), 1.), fr = pow(1. - nv, 3.), s = vC.a, e = vA.x;
  vec3 c = toLin(vC.rgb);
  vec4 sh = vec4(.13, .31, .07, .42) + uW * vec4(.9, -.55, .35, .7);
  float g1 = tetragrid(vUv, 3.4, .022, sh), g2 = tetragrid(vUv, 14.2, .012, sh * 2.);
  float flow = n3(vec3(vUv * .02, uTime * .025));
  float sweep = pow(saturate(.5 + .5 * sin(vUv.x * .05 + vUv.y * .09 - uTime * .7 + flow * 7.)), 8.);
  float tr = max(g1 * .55, g2);
  float I = .24 + .34 * flow + 1.5 * tr * (.55 + sweep) + 2.1 * e * e + .8 * fr;
  float cover = saturate(s * (.24 + .3 * fr + .4 * tr + .55 * e));
  vec3 col = c * I * s * uGlowGain * .92;
  vec3 f = fog(vec3(0.), vP), g = fog(vec3(1.), vP);           // fade with the haze, premultiplied
  float vis = saturate(g.g - f.g);
  gl_FragColor = vec4(col * vis, cover * vis);
}`;

export const GLOW_FRAG = /* glsl */ `
${COMMON}${VARY}
void main() {
  vec3 c = toLin(vC.rgb);
  float pulse = .92 + .08 * sin(uTime * .9 + dot(vP, vec3(.05, .021, .043)));
  gl_FragColor = vec4(fog(c * vC.a * uGlowGain * 2.3 * pulse, vP), 0.);
}`;

// ------------------------------------------------------------------ crystal
export const CRYSTAL_FRAG = /* glsl */ `
${COMMON}${VOLUME_GLSL}${SHADOW}${VARY}
// Flat tones in an arrangement of mirrored planes: irregular facets without a texture.
float facet(vec3 p) {
  const mat3 R = mat3(.36, .48, -.8, -.8, .6, 0., .48, .64, .6); float t = 0.;
  for (int i = 0; i < 2; i++) { vec3 z = abs(fract(p) - .5); t += dot(step(vec3(.13, .29, .38), z), vec3(.37, .61, .83)) + step(z.x, z.y) * .29; p = R * p * 1.31 + .37; }
  return fract(t);
}
void main() {
  vec3 n = normalize(vN), V = uCam - vP; float dist = length(V); V /= dist;
  if (!gl_FrontFacing) n = -n;
  float nv = saturate(dot(n, V)), s = vC.a;
  vec3 c = toLin(vC.rgb), R = reflect(-V, n), T = refract(-V, n, .66);
  float F = .05 + .95 * pow(1. - nv, 4.);
  float sky, lac; vec3 hard; sampleVolume(vP, n, sky, lac, hard);
  // the inside: false facets seen through the surface, each a flat tone, so that the eye reads depth
  float lod = smoothstep(70., 25., dist), f1 = facet(vO * .042 + T * .36), f2 = f1;
  if (lod > 0.) f2 = facet(vO * .15 + T * .36);
  float lod2 = smoothstep(46., 14., dist); if (lod2 > 0.) f2 = mix(f2, facet(vO * .55 + T * .5), lod2);
  f1 = mix(f1, f2, lod); float f3 = fract(f1 * 7.31);
  float inside = .14 + .85 * f1 * f1 + .35 * f3 * f3 + .3 * n3(vO * .06 + T * .4);
  vec3 through = skyDome(normalize(vec3(T.x, abs(T.y) + .15, T.z)));
  float sun = sunShadow(vP, n);
  float fwd = pow(saturate(dot(-V, uSunDir)), 3.);
  vec3 deep = c * mix(c, vec3(1.), .35) * (.3 + .7 * s);                                     // colour thickens with depth
  vec3 body = deep * (through * .75 * sky + uSunCol * sun * (.05 + .5 * fwd) + uLacusCol * lac * .3) * (.25 + 1.2 * inside);
  body += mix(deep, c, inside) * s * uGlowGain * inside * (.30 + .85 * nv * nv);
  vec3 H = normalize(uSunDir + V);
  vec3 spec = skyDome(vec3(R.x, abs(R.y) * .8 + .1, R.z)) * F * (.35 + .65 * sky) + uSunCol * sun * pow(saturate(dot(n, H)), 220.) * 2.2;
  float e = vA.x, rim = smoothstep(.9, .985, e) * .9 + e * e * .12;
  vec3 col = mix(body, spec, F * .6) + spec * .4 + (c * .75 + .1) * rim * s * uGlowGain * .7;
  gl_FragColor = vec4(fog(col, vP), .25);
}`;

// ------------------------------------------------------------------ holograms: additive, scanned
export const HOLO_FRAG = /* glsl */ `
${COMMON}${VARY}
void main() {
  vec3 n = normalize(vN), V = uCam - vP; float dist = length(V); V /= dist;
  float nv = min(abs(dot(n, V)), 1.), fr = pow(1. - nv, 2.), s = vC.a;
  vec3 c = toLin(vC.rgb);
  float scan = .82 + .18 * sin(vP.y * 5.2 - uTime * 2.2), band = smoothstep(.96, 1., sin(vP.y * .11 - uTime * .55));
  float px = fwidth(vP.y) * 5.2; scan = mix(scan, .82, smoothstep(.25, .9, px));
  float flick = .93 + .07 * sin(uTime * 13. + vP.x * .2);
  float I = (.22 + 1.1 * fr + .9 * vA.x) * scan * flick + band * .8;
  vec3 f = fog(vec3(0.), vP), g = fog(vec3(1.), vP);
  // By day light alone would drown in a sunlit wall behind it, so the beam also takes away part of what it crosses.
  float veil = saturate(s * (.55 + .7 * vA.x + .5 * fr)) * .62 * (1. - uNight) * saturate(g.g - f.g);
  gl_FragColor = vec4(c * I * s * uGlowGain * saturate(g.g - f.g), veil);
}`;

// ------------------------------------------------------------------ portals: windows with another sky behind them
export const PORTAL_FRAG = /* glsl */ `
${COMMON}${VARY}
float h1(float x) { x = fract(x * .6180339887 + .137); return fract(x * (x * 97.31 + 13.7)); }   // plain enough to come out the same in the offline renderer
float ridge(float x, float s) { return n3(vec3(x * .16, s, .2)) * .75 + n3(vec3(x * .52, s, .7)) * .2 + n3(vec3(x * 1.7, .4, s)) * .05; }
// Another world, composed to fit the opening: its layers stand at real depths behind it, so they slide as one walks past.
// Units: the width of the portal. The colour of the portal picks the world: mountains, a skyline, or a sea.
void main() {
  vec3 c = toLin(vC.rgb), d = normalize(vP - uCam), n = normalize(vN); if (dot(n, d) > 0.) n = -n;
  vec3 T = normalize(vec3(n.z, 0., -n.x)); float seed = mod(floor(dot(vC.rgb, vec3(255., 510., 1020.)) + .5), 97.), kind = h1(seed), k = 1. / max(-dot(d, n), .16);
  float side = sign(dFdx(vUv.x) * dot(dFdx(vP), T) + dFdy(vUv.x) * dot(dFdy(vP), T)), rim = saturate(vA.x), ring = pow(rim, 2.2);
  float rip = n3(vec3(vUv * vec2(.8, 1.2), uTime * .05 + kind)) - .5;
  vec2 q = vec2(vUv.x * side, vUv.y * 1.6) + rip * (.03 + .1 * ring), s = vec2(dot(d, T), d.y * .3) * k;
  vec2 far = q + s * 2.6, mid = q + s * 1.5, near = q + s * .7; mid.x += seed * .37; near.x += seed * .71;
  float hz = .56 + .1 * h1(seed + 1.);
  vec3 lo = mix(c, vec3(1.), .28) * 1.05, hi = c * c * .16 + c * .03, sky = mix(lo, hi, smoothstep(hz - .05, hz + 1.05, far.y));
  // a sun, or a planet in crescent
  vec2 at = far - vec2(.5 * h1(seed + 2.) - .25, hz + .34 + .3 * h1(seed + 3.)); float R = .11 + .2 * h1(seed + 4.), r = length(at), aa = fwidth(r) + 1e-4, disc = smoothstep(aa, -aa, r - R);
  vec2 g = floor(far * 26.); float star = step(.965, h1(g.x * 1.7 + g.y * 31.3 + seed)) * smoothstep(.16, .04, length(fract(far * 26.) - .5)) * smoothstep(hz + .35, hz + .9, far.y);
  sky += star * .8;
  if (h1(seed + 5.) > .45) { float lit = smoothstep(-.35, .9, dot(at / R, normalize(vec2(-.7, .6)))); sky = mix(sky, mix(hi * 1.6, lo * 1.5, lit), disc); }
  else sky = mix(sky, vec3(1.) + lo, disc) + c * .5 * exp(-max(r - R, 0.) * 6.);
  vec3 w = sky; float af = fwidth(mid.y) + 1e-4, an = fwidth(near.y) + 1e-4;
  if (kind > .62) {                                                          // a sea, with the light lying on it
    float glint = smoothstep(.35, .0, abs(at.x)) * smoothstep(.45, .75, n3(vec3(mid.x * .8, (hz - mid.y) * 6., uTime * .03)));
    w = mix(w, mix(hi * 1.4, lo * .8, exp(-(hz - mid.y) * 5.)) + lo * glint * .7, smoothstep(af, -af, mid.y - hz));
  } else {
    float line;
    if (kind > .3) { float t = mid.x * 6.5, id = floor(t), f = abs(fract(t) - .5), hh = h1(id + seed); line = hz - .16 + (hh * hh * .62) * step(.18, hh) * step(f, .30 + .16 * h1(id + 9.)) - f * .12; }   // towers
    else line = hz - .22 + .72 * ridge(mid.x, h1(seed + 6.));                                                                                                               // mountains
    w = mix(w, mix(hi, lo, .42 + .25 * smoothstep(hz + .3, hz - .3, mid.y)), smoothstep(af, -af, mid.y - line));
  }
  float bank = .10 + .42 * ridge(near.x * .8, h1(seed + 7.));
  w = mix(w, hi * .55 + c * .02, smoothstep(an, -an, near.y - bank));
  // the membrane
  float wave = pow(saturate(.5 + .5 * sin(16. * length(q - vec2(0., .7)) - uTime * 1.3 + rip * 9.)), 12.) * .07;
  vec3 col = w * (1. - .7 * ring) + c * (ring * 2.3 + wave + .04);
  col *= vC.a * mix(.8, 1.1, uNight) * uGlowGain * .85;
  gl_FragColor = vec4(fog(col, vP), 0.);
}`;

// ------------------------------------------------------------------ water
export const WATER_FRAG = /* glsl */ `
${COMMON}${VOLUME_GLSL}${SHADOW}${VARY}
void main() {
  vec3 n = normalize(vN), V = uCam - vP; float dist = length(V); V /= dist;
  vec3 q = vP * .05; float t = uTime * .02, e = .02;
  vec3 g = vec3(n3(q + vec3(e, t, 0.)), n3(q + vec3(0., e + t, 0.)), n3(q + vec3(0., t, e))) - n3(q + vec3(0., t, 0.));
  vec3 g2 = vec3(n3(q * 3.7 + vec3(e, -t * 2., 0.)), n3(q * 3.7 + vec3(0., e - t * 2., 0.)), n3(q * 3.7 + vec3(0., -t * 2., e))) - n3(q * 3.7 + vec3(0., -t * 2., 0.));
  g = g * 2.6 + g2 * 1.2; n = normalize(n - (g - n * dot(g, n)) * 1.1);
  float nv = saturate(dot(n, V)), F = .03 + .97 * pow(1. - nv, 5.);
  vec3 c = toLin(vC.rgb), R = reflect(-V, n); R.y = abs(R.y);
  float sky, lac; vec3 hard; sampleVolume(vP, vec3(0., 1., 0.), sky, lac, hard);
  float sun = sunShadow(vP, normalize(vN));
  vec3 deep = c * (uZen * .5 * sky + uSunCol * sun * .12 + .22 * vC.a * uGlowGain * (.6 + .8 * n3(q * 2. + t)));
  vec3 spec = skyDome(R) * (.3 + .7 * sky) + uSunCol * sun * pow(saturate(dot(R, uSunDir)), 220.) * 9.;
  gl_FragColor = vec4(fog(mix(deep, spec, F), vP), .1);
}`;

// ------------------------------------------------------------------ the Lacus
export const LACUS_VERT = /* glsl */ `
varying vec3 vP;
void main() { vec4 w = modelMatrix * vec4(position, 1.); vP = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }`;
export const LACUS_FRAG = /* glsl */ `
${COMMON}
varying vec3 vP;
uniform float uLayer;
void main() {
  vec2 p = vP.xz; float t = uTime;
  vec3 q = vec3(p * .00105, t * .0045 + uLayer * .31);
  float a = n3(q), b = n3(q * vec3(2.9, 2.9, 2.) + a * .35), c = n3(q * vec3(8.3, 8.3, 4.) + b * .3);
  float m = a * .5 + b * .34 + c * .2;
  float r = length(p);
  if (uLayer < .5) {
    float fil = pow(1. - abs(b * 2. - 1.), 5.) * .5 + pow(1. - abs(c * 2. - 1.), 7.) * .3;
    float lamp = mix(.30, 1., smoothstep(1250., 260., r));                    // the light lies under the city and dies away outward
    vec3 col = (uMistCol * (.16 + 1.35 * smoothstep(.38, .76, m)) + uLacusCol * fil * .20) * lamp;
    gl_FragColor = vec4(fog(col, vP), 0.);
  } else {
    float al = smoothstep(.47, .82, m) * (.30 - .05 * uLayer);
    al *= smoothstep(8., 60., abs(uCam.y - vP.y)) * smoothstep(5200., 1500., r);
    vec3 col = uMistCol * (.75 + .6 * m) * mix(.30, 1., smoothstep(1250., 260., r));
    gl_FragColor = vec4(fog(col, vP) * al, al);
  }
}`;

// ------------------------------------------------------------------ sky
export const SKY_VERT = /* glsl */ `
varying vec3 vD;
void main() { vD = position; vec4 p = projectionMatrix * mat4(mat3(viewMatrix)) * vec4(position, 1.); gl_Position = p.xyww; }`;
export const SKY_FRAG = /* glsl */ `
${COMMON}
varying vec3 vD;
uniform vec3 uRingN, uMoonDir, uRingTint;
float hash(vec3 p) { p = fract(p * .3183099 + .1); p *= 17.; return fract(p.x * p.y * p.z * (p.x + p.y + p.z)); }
void main() {
  vec3 d = normalize(vD); float s = max(dot(d, uSunDir), 0.);
  vec3 col = skyDome(vec3(d.x, above(d.y), d.z));
  float up = smoothstep(-.01, .12, d.y);
  // stars and a faint band of nebula
  if (uNight > .01) {
    vec3 g = floor(d * 150.); float h = hash(g), px = length(fwidth(d)) * 150.;
    vec3 at = vec3(hash(g + 5.), hash(g + 9.), hash(g + 13.)) * .5 + .25 - fract(d * 150.); at -= d * dot(at, d);
    float sr = max(.07, px * .75), st = smoothstep(.985, 1., h) * exp(-dot(at, at) / (sr * sr)) * min(1., .0049 / (px * px) * .56 + .25) * (.25 + 3. * pow(hash(g + 3.), 5.));
    float nb = n3(d * .8 + 3.1), nb2 = n3(d * 2.3 + nb);
    float belt = exp(-sq(dot(d, normalize(vec3(.75, .60, .33)))) * 9.);
    col += uNight * up * (vec3(st) * vec3(.9, 1., 1.05) * 1.3 + belt * (vec3(.03, .066, .072) * nb2 + vec3(.060, .038, .100) * smoothstep(.40, .75, nb)) * (.45 + 1.1 * nb2) * 1.25);
  }
  // the pale moon, with a terminator
  vec3 m = d - uMoonDir * dot(d, uMoonDir); float md = length(m), R = .105, od = dot(d, uMoonDir);
  if (od > 0. && md < R * 1.02) {
    vec3 nn = normalize(uMoonDir * -sqrt(max(R * R - md * md, 0.)) + m);
    float l = smoothstep(-.05, .5, dot(nn, normalize(uSkyDir + vec3(0., .12, 0.))));
    float cr = n3(nn * 1.3 + 2.) * .5 + n3(nn * 4.1) * .3 + .35;
    vec3 mc = mix(uHor, vec3(.95, .97, 1.) * (.42 - .16 * uNight), .62) * cr * l * 1.15;
    col = mix(col, col * mix(1., .88, uNight) + mc, smoothstep(R, R * .985, md) * mix(.6, 1., uNight) * smoothstep(-.03, .06, d.y));
  }
  // the orbital ring, thin, passing through the zenith, broken into segments
  float rd = dot(d, uRingN), al = atan(dot(d, cross(uRingN, vec3(0., 1., 0.))), d.y);
  float up1 = saturate(d.y), wd = mix(.0022, .0074, up1 * up1), seg = smoothstep(.0, .12, abs(fract(al * 26.) - .5) - .035), body = smoothstep(wd, wd * .75, abs(rd)), inner = smoothstep(wd * .22, 0., abs(rd - wd * .35));
  float lit = .55 + .45 * saturate(dot(normalize(vec3(0., 1., 0.) - d * d.y), uSkyDir));
  float fade = smoothstep(.05, .5, d.y);
  col = mix(col, mix(uRingTint * lit, vec3(.75, .95, .92), .15) , body * seg * fade * .78);
  col += vec3(.75, 1., .95) * inner * fade * (.25 + .8 * uNight) * (.4 + .6 * seg);
  // two sheets of high cloud, brighter on the side that faces the sun
  if (d.y > .008) {
    vec2 p = d.xz / (d.y + .09), wv = vec2(uTime * .0016, uTime * .0007), q = p + normalize(uSkyDir.xz + vec2(1e-4)) * 1.1;
    float fine = n3(vec3(p * vec2(.5, .33), .8)), c1 = n3(vec3(p * .055 + wv, .2)) * .55 + n3(vec3(p * .15 + wv * 1.7, .5)) * .3 + fine * .17;
    float c0 = n3(vec3(q * .055 + wv, .2)) * .55 + n3(vec3(q * .15 + wv * 1.7, .5)) * .3 + fine * .17;
    float c2 = n3(vec3(p * vec2(.10, .035) + 4. - wv, .1)) * .6 + n3(vec3(p * vec2(.4, .1) + 9., .9)) * .35;
    c1 += (n3(vec3(p * .55 + wv * 2.6 + c1 * 1.4, .9)) - .5) * .26 + (n3(vec3(p * vec2(1.9, 1.5) + wv * 4. - c1, .3)) - .5) * .15; c2 += (n3(vec3(p * vec2(1.3, .35) + 2., .6)) - .5) * .30;   // torn edges
    float k1 = smoothstep(.50, .68, c1), k2 = smoothstep(.46, .78, c2) * .5, f = smoothstep(.0, .14, d.y), side = saturate(.5 + (c1 - c0) * 5.);
    vec3 warm = uHor * .78 + uSunCol * .085 + uSunGlow * (.45 * pow(s, 6.) + .10), cool = uZen * 1.02 + uHor * .20;
    col = mix(col, mix(cool, warm, .72), k2 * f * .5);
    col = mix(col, mix(cool, warm, side * (1. - .45 * smoothstep(.58, .92, c1))), k1 * f * .82);
  }
  // the sun, and the glare round it. Both are gone by the edge of the lake, or the glare would end there in a straight line
  float disc = smoothstep(.99985, .99993, dot(d, uSunDir));
  col += (uSunCol * disc * 5. + uSunGlow * pow(s, 900.) * 3.) * smoothstep(-.02, .01, d.y);
  gl_FragColor = vec4(col, 0.);
}`;
