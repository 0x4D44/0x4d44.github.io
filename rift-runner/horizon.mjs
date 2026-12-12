// One sky evaluation per pixel. Below the horizon the ray bounces off
// animated world-space waves before sampling the same celestial sphere.
export const horizon = `#version 300 es
precision highp float;

uniform vec2 uResolution;
uniform float uTime, uBeat, uPulse, uTan;
uniform vec3 uEye;
uniform mat3 uView;
uniform int uAct;
out vec4 ink;

float pixel, wide;
float sat(float x) { return clamp(x, 0., 1.); }
float hash(vec2 p) {
  vec3 a = fract(p.xyx * vec3(.1031, .1030, .0973));
  a += dot(a, a.yzx + 33.33);
  return fract((a.x + a.y) * a.z);
}
float grain(vec2 p) {
  vec2 i = floor(p), u = fract(p);
  u *= u * (3. - 2. * u);
  return mix(mix(hash(i), hash(i + vec2(1,0)), u.x),
             mix(hash(i + vec2(0,1)), hash(i + vec2(1)), u.x), u.y);
}
float cloud(vec2 p) {
  float n = .54 * grain(p);
  mat2 turn = mat2(1.64, 1.24, -1.24, 1.64);
  p = turn * p + 2.87;
  n += .27 * grain(p);
  p = turn * p + 5.41;
  return n + .135 * grain(p) + .0675 * grain(turn * p);
}

vec3 stars(vec2 at, float scale) {
  vec2 p = at * scale, cell = floor(p), q = fract(p) - .5;
  float light = hash(cell);
  q += .72 * (fract(light * vec2(281.3,91.52)) - .5);
  float r = length(q), w = max(.026, pixel * scale * .78);
  float point = 1. - smoothstep(.0, w, r);
  float shine = exp(-12. * r) + .52 * exp(-17. * r - 95. * min(abs(q.x),abs(q.y)));
  float spark = point * smoothstep(.69, .997, light) + shine * smoothstep(.96, 1., light);
  return spark * mix(vec3(.46,.78,1.), vec3(1.,.82,.69), fract(light * 100.));
}

// Local tangent plane at a celestial body's centre. The camera can roll,
// climb and turn without pulling the planet or its rings out of the sky.
vec2 project(vec3 ray, vec2 centre, float radius, float tilt) {
  vec3 axis = normalize(vec3(centre,-1.));
  if (dot(axis,ray) <= 0.) return vec2(12.);
  vec3 right = normalize(cross(axis, vec3(0,1,0)));
  vec2 p = vec2(dot(ray,right),dot(ray,cross(right,axis))) / radius;
  float c = cos(tilt), s = sin(tilt);
  return mat2(c,-s,s,c) * p;
}

vec3 saturn(vec3 sky, vec2 p) {
  float r = length(p);
  float d = length(vec2(p.x,p.y * 5.8));
  float disc = 1. - smoothstep(.992,1.007,r);
  sky += vec3(.58,.15,.28) * exp(-10. * abs(r-1.));
  if (r < 1.01) {
    vec3 n = vec3(p,sqrt(max(0.,1.-r*r)));
    float light = sat(.54 + .71 * dot(n, vec3(-.92,.16,-.33)));
    float band = n.y + .17*n.z + .035*grain(5.*n.xy);
    float storm = cloud(vec2(p.x*3.+.019*uBeat, band*42.));
    float stripes = .5 + .5*sin(band*28. + 2.5*storm);
    vec3 lit = mix(vec3(.91,.24,.21), vec3(1.,.86,.54), sat(1.15*storm + .36*stripes - .25));
    vec3 shade = mix(vec3(.10,.052,.22), vec3(.47,.12,.30), storm);
    vec3 globe = mix(shade,lit,light);
    globe += vec3(.55,.56,.40) * pow(1.-n.z,3.) * (.16+light);
    sky = mix(sky,globe,disc);
  }
  if (d > 1.13 && d < 2.4 && (p.y < 0. || r > 1.)) {
    // Thin belts merge as the ellipses narrow. Fade out frequencies
    // approaching the pixel spacing instead of shimmering in motion.
    float stepD = pixel * length(vec2(p.x,p.y*33.64)) / (d * mix(.12,.182,wide));
    float belts = .53 + .19*sin(d*34.) + .18*sin(d*77.)*(1.-smoothstep(.018,.044,stepD))
                  + .16*sin(d*157.)*(1.-smoothstep(.011,.023,stepD));
    float dust = smoothstep(1.16,1.47,d) * (1.-smoothstep(2.1,2.35,d));
    dust *= .18 + .82 * smoothstep(.04,.055,abs(d-1.91));
    sky = mix(sky,vec3(1.,.42+.43*belts,.38+.22*belts),dust * (.34+.64*belts));
  }
  return sky;
}

vec3 sunset(vec3 ray, vec2 uv, vec3 spark) {
  float h = ray.y;
  vec3 sky = mix(vec3(.027,.035,.142),vec3(.48,.09,.42),exp(-h*6.6));
  sky += vec3(.61,.21,.015) * exp(-h*11.) + vec3(.08,.19,.04) * exp(-h*55.);
  sky += spark * smoothstep(.12,.34,h);
  vec2 giant = vec2(mix(.124,.45,wide),.248);
  sky = saturn(sky,project(ray,giant,mix(.12,.182,wide),.38));

  vec2 wind = uv * vec2(4.,28.) + vec2(.011*uTime,0.);
  float n = cloud(wind + 1.8*grain(wind*.54));
  float clouds = smoothstep(.39,.79,n) * (1.-smoothstep(.018,.23,h));
  sky = mix(sky,vec3(1.,.26,.24)+vec3(.23,.54,.09)*n,clouds);
  vec2 sun = uv - vec2(-.15,.056);
  float d = length(sun) + max(0.,ray.z);
  sky += vec3(.38,.57,.19) * exp(-10.*d) * (1.+.065*uPulse);
  sky += vec3(.8,.77,.57) * exp(-abs(sun.y)*485. - abs(sun.x)*3.);
  return sky + vec3(1.,.94,.68) * (1.-smoothstep(.039,.042,d));
}

vec3 curtain(vec2 uv, float phase) {
  float x = uv.x + phase + .13*uv.y;
  float sweep = x * 7.2 + .16*uTime;
  float edge = .184 + .068*sin(sweep) + .042*sin(2.34*sweep + .7)
             + .072*grain(vec2(x*13., .13*uTime));
  float rise = uv.y - edge;
  float strength = smoothstep(-.048,.009,rise) * exp(-9.*max(0.,rise));
  float rays = grain(vec2(x*90.,uTime*.31)) + .44*grain(vec2(x*271., uTime*.24));
  vec3 light = mix(vec3(.04,1.,.80), vec3(.48,.09,.98),smoothstep(.0,.18,rise));
  return light * strength * (.45+.60*rays);
}

vec3 ion(vec3 ray, vec2 uv, vec3 spark) {
  vec3 sky = vec3(.018,.022,.093) + vec3(.06,.22,.46) * exp(-7.*ray.y)
           + vec3(.12,.38,.31) * exp(-28.*ray.y);
  sky += spark + vec3(.11,.05,.36)*cloud(uv*vec2(2.,8.));
  vec2 p = project(ray,vec2(mix(-.119,-.33,wide),.227),mix(.092,.136,wide),.19);
  float r = length(p);
  sky += vec3(.10,.30,.55)*exp(-2.8*abs(1.-r));
  if (r < 1.02) {
    vec3 n = vec3(p,sqrt(max(0.,1.-r*r)));
    float light = smoothstep(-.06,.4,dot(n,vec3(.85,.21,-.50)));
    vec3 ice = vec3(.71,.92,1.)*(.59+.65*cloud(p*9.));
    vec3 moon = mix(vec3(.074,.11,.25),ice,light) + vec3(.36,.59,1.)*pow(1.-n.z,4.);
    sky = mix(sky,moon,1.-smoothstep(.988,1.01,r));
  }
  vec3 light = curtain(uv,0.) + .63*curtain(uv*vec2(1.2,1.62),1.47);
  return sky + light * (.74+.035*uPulse);
}

vec3 eclipse(vec3 ray, vec3 spark) {
  vec2 p = project(ray,vec2(.0,.20),mix(.093,.123,wide),-.135);
  float r = max(.001,length(p));
  float warp = 1./(1.+r*r);
  vec2 bent = p * (1. - 1.6*warp);
  float dust = cloud(bent*vec2(.63,1.12) + .11*cloud(bent*1.7));
  vec3 sky = vec3(.046,.016,.09) + vec3(.44,.11,.16)*exp(-8.*ray.y);
  sky += vec3(.66,.13,.068)*smoothstep(.43,.77,dust) + spark*(.7+dust);
  sky += vec3(.52,.14,.012) * exp(-1.16*abs(r-1.));
  sky *= smoothstep(.995,1.027,r);

  // The far side is visible both above and below the central shadow.
  float arc = length(vec2(p.x*.78,p.y*(p.y>0. ? .80 : 1.02)));
  float disc = length(vec2(p.x,(p.y+.10)*5.6));
  float flow = grain(vec2(disc*20.,p.x + .37*uTime));
  float glow = exp(-1.92*abs(disc-2.3)) + .66*exp(-.51*abs(disc-2.));
  glow *= smoothstep(1.65,2.11,disc) * (p.y<-.1 ? 1. : smoothstep(.78,1.17,abs(p.x)));
  glow *= .44 + .92*flow;
  float whirl = grain(vec2(arc*56.,p.x*2.+.44*uTime));
  glow += exp(-5.*abs(arc-1.12)) * (.31+.72*whirl) * smoothstep(.996,1.07,r);
  glow += .88*exp(-77.*abs(r-1.));
  glow *= 1.04 + .07*uPulse - .22*clamp(p.x,-1.,1.);
  return sky + vec3(1.26,.49,.09)*glow + vec3(.09,.34,.48)*glow*glow;
}

void main() {
  pixel = 2.*uTan/uResolution.y;
  // Bring large bodies into the narrower portrait field of view.
  wide = smoothstep(.26,.80,uTan*uResolution.x/uResolution.y);
  vec3 ray = uView * normalize(vec3((gl_FragCoord.xy - .5*uResolution)*pixel,-1.));
  float down = max(0.,-ray.y), crest = 0.;
  if (down>0.) {
    vec2 water = uEye.xz + ray.xz * (uEye.y/max(.003,down));
    water *= vec2(.20,.66);
    float a = grain(water + vec2(-.65,.56)*uTime);
    float b = grain(water.yx*2.71 + .34*uTime);
    float fade = smoothstep(.013,.20,down);
    float waves = smoothstep(.0,.097,down);
    crest = ((a-.5) + (b-.5)*.58*fade)*waves;
    vec2 slope = vec2((b-.5)*waves,crest) * (.054+.39*fade);
    ray = normalize(vec3(ray.x + slope.x,abs(down+slope.y),ray.z));
  }
  vec2 uv = ray.xy/(.82-.18*ray.z);
  vec3 spark = vec3(0.);
  if (down==0.) spark = .68*stars(uv,79.) + stars(uv,31.);
  vec3 color;
  if (uAct==0) color = sunset(ray,uv,spark);
  else if (uAct==1) color = ion(ray,uv,spark);
  else color = eclipse(ray,spark);

  if (down>0.) {
    float reflectance = .28 + .56*exp(-4.*down) + .31*crest;
    color *= reflectance;
    color += vec3(.007,.018,.062);
    color += vec3(.02,.32,.46)*smoothstep(.32,.63,crest)*smoothstep(.02,.22,down);
  }
  color += (hash(gl_FragCoord.xy)-.5)/255.;
  ink = vec4(color,1.);
}`;
