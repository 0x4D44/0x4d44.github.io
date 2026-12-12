import { horizon } from './horizon.mjs';
import { buildKestrel, exhausts } from './kestrel.mjs';
import { Mesh, landscape, hoops } from './worlds.mjs';
import { course } from './voyage.mjs';
import { encounters } from './encounters.mjs';

const fullscreen = `#version 300 es
out vec2 uv;
void main() {
  uv = vec2(float((gl_VertexID<<1)&2), float(gl_VertexID&2));
  gl_Position = vec4(2.*uv-1.,0.,1.);
}`;

const vertex = `#version 300 es
layout(location=0) in vec3 point;
layout(location=1) in vec3 normal;
layout(location=2) in vec4 paint;
uniform vec3 uEye, uOrigin;
uniform mat3 uView, uModel;
uniform int uPass;
uniform float uTan;
uniform vec2 uResolution;
out vec3 n, p, local;
out vec4 tint;
void main() {
  n = uModel * normal;
  p = uModel * point + uOrigin;
  local = point;
  tint = paint;
  vec3 world = p;
  if(uPass == 3) world.y *= -1.;
  vec3 v = transpose(uView) * (world - uEye);
  gl_Position = vec4(v.xy * vec2(uResolution.y/uResolution.x,1.) / uTan,
                     -1.0008*v.z-.24, -v.z);
}`;

const surface = `#version 300 es
precision highp float;
precision highp int;
in vec3 n, p, local;
in vec4 tint;
uniform int uAct, uPass;
uniform float uTime, uPulse;
uniform vec3 uEye;
out vec4 ink;
void main() {
  if (p.y < 0.) discard;
  vec3 eye = normalize(uEye - p);
  vec3 N = dot(n,eye) < 0. ? -n : n;
  vec3 light = normalize(vec3(-.5,.8,-.35));
  vec3 haze = uAct == 0 ? vec3(1.,.46,.43) : uAct == 1 ? vec3(.15,.55,.80) : vec3(.56,.14,.22);
  float facing = max(dot(N,eye),0.);
  float rim = pow(1.-facing, 3.);
  vec3 lit = tint.rgb * (.43 + .61*max(dot(N,light),0.));
  float alpha = 1.;
  if (uPass == 1) {
    // Pearl paint, hot sunset rim, and cool reflections from the sea.
    lit = tint.rgb * (.61+.19*N.y+.20*max(dot(N,light),0.));
    // Both flanks of the canopy catch the band of sky just above the water.
    if (local.y > .21 && local.z < -.32 && abs(local.x)<.36) {
      vec3 ray = reflect(-eye,N);
      lit = mix(vec3(.035,.045,.12),vec3(.24,.28,.55),abs(ray.y));
      lit += haze * exp(-11.*abs(ray.y-.3));
    }
    lit += rim * mix(vec3(.05,.30,.61),haze*.64+.1,smoothstep(-.5,.7,N.y)) * .43;
    lit += vec3(1.,.85,.77) * pow(max(0.,dot(N,normalize(light+eye))),42.)*.7;
    lit += max(0.,-N.y) * vec3(.06,.11,.27);
  } else if (uPass == 4) {
    float d = max(0.,local.z-1.44);
    float flame = exp(-d*.88) * (.95+.05*sin(d*8.-uTime*42.));
    ink = vec4(tint.rgb * (1.1 + uPulse*.45), tint.a*flame);
    return;
  } else {
    lit += rim*.16*haze + max(0., dot(N,light)) * .16*haze;
    if ((uPass==0 || uPass==3) && uAct!=1 && tint.a==0.) {
      // Broken strata run diagonally through the cliffs.
      float stratum = p.y + p.x*.22 + sin(.65*p.z+.35*p.y);
      float ledge = .15*sin(stratum*4.) + .07*cos(stratum*13.+p.x);
      lit *= .72 + .16*sin(stratum+.4*sin(p.z*2.)) + ledge;
      lit += max(N.y,0.)*pow(max(0.,dot(N,light)),3.) * haze*.33;
      lit += vec3(.012,.065,.15) * exp(-.16*p.y);
    }
    if (tint.a < 0. && abs(N.y)<.2) {
      vec2 tile = vec2(p.x+p.z,p.y)*vec2(2.,2.8);
      vec2 sq = fract(tile);
      float bright = fract(sin(dot(floor(tile),vec2(37.,17.)))*143.8);
      if(bright>.59 && sq.x<.65 && sq.y<.36)
        lit += bright>.91 ? vec3(.99,.42,.38) : vec3(.18,.54,.86);
    }
  }
  vec3 colour = mix(lit, tint.rgb*(1.12+uPulse*.13), clamp(tint.a,0.,1.));
  float distanceToEye = length(uEye-p);
  float fog = smoothstep(12.,249.,distanceToEye);
  colour = mix(colour, haze, fog);
  if(uPass == 3) {
    float wave = sin(gl_FragCoord.y*1.7 + sin(gl_FragCoord.x*.077+uTime*2.));
    alpha = (.32+.13*wave) * exp(-.044*p.y);
    colour *= vec3(.66,.8,1.);
  }
  ink = vec4(colour,alpha);
}`;

const finish = `#version 300 es
precision highp float;
in vec2 uv;
uniform sampler2D scene;
uniform float uPulse;
out vec4 ink;
void main() {
  vec3 color = texture(scene,uv).rgb;
  vec2 px = 1. / vec2(textureSize(scene,0));
  vec3 halo = vec3(0.);
  for (int i=0;i<8;i++) {
    float a = float(i)*2.399963;
    vec2 d = vec2(cos(a),sin(a)) * px * (1.5+float(i)*1.15);
    vec3 light = texture(scene,uv+d).rgb;
    halo += light * smoothstep(.70,1.,max(light.r,max(light.g,light.b)));
  }
  color += halo * (.045+.018*uPulse);
  vec2 edge = uv-.5;
  ink = vec4(color * (1.-.55*dot(edge,edge)), 1.);
}`;

function program(gl, vs, fs) {
  const p = gl.createProgram();
  for (const [type, source] of [[gl.VERTEX_SHADER,vs],[gl.FRAGMENT_SHADER,fs]]) {
    const s = gl.createShader(type);
    gl.shaderSource(s, source);
    gl.compileShader(s);
    if (!gl.getShaderParameter(s,gl.COMPILE_STATUS)) throw Error(gl.getShaderInfoLog(s));
    gl.attachShader(p,s);
    gl.deleteShader(s);
  }
  gl.linkProgram(p);
  if (!gl.getProgramParameter(p,gl.LINK_STATUS)) throw Error(gl.getProgramInfoLog(p));
  const uniforms = {};
  for (let i = 0; i < gl.getProgramParameter(p,gl.ACTIVE_UNIFORMS); i++) {
    const { name } = gl.getActiveUniform(p,i);
    uniforms[name] = gl.getUniformLocation(p,name);
  }
  return { p, uniforms };
}

const { cos, sin, PI } = Math;
const zero = [0,0,0];

export function rotation(yaw, pitch, bank) {
  const c = cos(yaw), s = sin(yaw), u = cos(pitch), v = sin(pitch);
  const a = cos(bank), b = sin(bank);
  return [c*a+s*v*b, u*b, s*a-c*v*b,
    -c*b+s*v*a, u*a, -s*b-c*v*a,
    -s*u, v, c*u];
}
const identity = rotation(0,0,0);

function plumeMesh() {
  const m = new Mesh();
  for (const [x,y,z] of exhausts) {
    for (const [r, length, color, power] of [[.32,5,0x126cff,.49],[.21,3.9,0x18eaff,.84],[.14,2.1,0xffffff,1]]) {
      const point = (i,t) => [x + r*cos(i*PI/6)*(1-t), y + r*.53*sin(i*PI/6)*(1-t), z + length*t];
      for (let i = 0; i < 12; i++) m.tri(point(i,0),point(i+1,0),point(0,1),color,power);
    }
  }
  return m;
}

export class Skyway {
  constructor(canvas) {
    const gl = canvas.getContext('webgl2', { alpha: false, antialias: false, powerPreference: 'high-performance' });
    if (!gl) throw Error('WebGL 2 unavailable');
    this.gl = gl;
    this.sky = program(gl,fullscreen,horizon);
    this.model = program(gl,vertex,surface);
    this.composite = program(gl,fullscreen,finish);
    const craft = new Mesh();
    buildKestrel(craft.tri.bind(craft));
    this.ship = this.upload(craft);
    this.plumes = this.upload(plumeMesh());
    this.live = new Mesh(6500);
    this.dynamic = this.upload(this.live);
    this.target = gl.createFramebuffer();
    this.texture = gl.createTexture();
    this.depth = gl.createRenderbuffer();
    gl.bindTexture(gl.TEXTURE_2D,this.texture);
    gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);
    gl.bindFramebuffer(gl.FRAMEBUFFER,this.target);
    gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,this.texture,0);
    gl.bindRenderbuffer(gl.RENDERBUFFER,this.depth);
    gl.framebufferRenderbuffer(gl.FRAMEBUFFER,gl.DEPTH_ATTACHMENT,gl.RENDERBUFFER,this.depth);
    this.reset();
  }

  reset() {
    this.x = this.y = this.bank = this.pitch = 0;
    this.centre = null;
  }

  upload(mesh, reuse) {
    const gl = this.gl;
    const object = reuse || { vao: gl.createVertexArray(), buffer: gl.createBuffer() };
    gl.bindVertexArray(object.vao);
    gl.bindBuffer(gl.ARRAY_BUFFER,object.buffer);
    gl.bufferData(gl.ARRAY_BUFFER,mesh.vertices.subarray(0,mesh.count),reuse ? gl.DYNAMIC_DRAW : gl.STATIC_DRAW);
    if (!reuse) {
      for (const [location,size,offset] of [[0,3,0],[1,3,12],[2,4,24]]) {
        gl.vertexAttribPointer(location,size,gl.FLOAT,false,40,offset);
        gl.enableVertexAttribArray(location);
      }
    }
    gl.bindVertexArray(null);
    object.count = mesh.count/10;
    return object;
  }

  setSize(w,h) {
    const gl = this.gl;
    if (this.w === w && this.h === h) return;
    this.w = gl.canvas.width = w;
    this.h = gl.canvas.height = h;
    gl.viewport(0,0,w,h);
    gl.bindTexture(gl.TEXTURE_2D,this.texture);
    gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,w,h,0,gl.RGBA,gl.UNSIGNED_BYTE,null);
    gl.bindRenderbuffer(gl.RENDERBUFFER,this.depth);
    gl.renderbufferStorage(gl.RENDERBUFFER,gl.DEPTH_COMPONENT24,w,h);
    gl.bindFramebuffer(gl.FRAMEBUFFER,this.target);
    if (gl.checkFramebufferStatus(gl.FRAMEBUFFER) !== gl.FRAMEBUFFER_COMPLETE) throw Error('Flight framebuffer unavailable');
  }

  common({ p, uniforms: u }) {
    const gl = this.gl;
    gl.useProgram(p);
    gl.uniform1i(u.uAct,this.act);
    gl.uniform1f(u.uTime,this.time);
    gl.uniform1f(u.uTan,this.tan);
    gl.uniform1f(u.uPulse,this.pulse);
    gl.uniform2f(u.uResolution,this.w,this.h);
    gl.uniformMatrix3fv(u.uView,false,this.view);
    gl.uniform3fv(u.uEye,this.eye);
  }

  drawObject(object, pass, origin = zero, model = identity, first = 0, count = object.count) {
    const gl = this.gl, u = this.model.uniforms;
    gl.uniform3fv(u.uOrigin,origin);
    gl.uniformMatrix3fv(u.uModel,false,model);
    gl.uniform1i(u.uPass,pass);
    gl.bindVertexArray(object.vao);
    gl.drawArrays(gl.TRIANGLES,first,count);
  }

  // Cast a screen ray into the same moving plane used to score the ship.
  aim(u, v) {
    const [a,b,c,d,e,f,g,h,i] = this.view;
    const x = (2*u-1) * this.tan * this.w/this.h, y = (1-2*v) * this.tan;
    const t = (this.centre[2]-this.eye[2]) / (x*c + y*f - i);
    return [this.eye[0] + t*(x*a+y*d-g) - this.centre[0],
      this.eye[1] + t*(x*b+y*e-h) - this.centre[1]];
  }

  project(x, y) {
    const X = this.centre[0]+x-this.eye[0], Y = this.centre[1]+y-this.eye[1], Z = this.centre[2]-this.eye[2];
    const [a,b,c,d,e,f,g,h,i] = this.view;
    const scale = -.5*this.h / ((X*g + Y*h + Z*i)*this.tan);
    return [this.w/2 + scale*(X*a + Y*b + Z*c), this.h/2 - scale*(X*d + Y*e + Z*f), scale];
  }

  draw(act, time, dt, run, width, height, cinema = false) {
    const gl = this.gl;
    this.setSize(width,height);
    if (act !== this.act) {
      this.act = act;
      const { mesh, spans } = landscape(act);
      this.terrain = this.upload(mesh,this.terrain);
      this.spans = spans;
    }
    const b = run ? run.beat : 3 + 5 * (1-Math.cos(time * .11));
    this.time = time;
    this.pulse = run ? Math.exp(-6*(b-Math.floor(b))) : .24;
    this.centre = course(b,act);
    const [x,y,z] = this.centre;
    const ahead = course(b+1,act);
    const dx = run ? run.x : 0, dy = run ? run.y : .14*sin(time*1.5);
    const yaw = Math.atan((ahead[0]-x)/12);
    const ease = 1 - Math.exp(-dt*8);
    this.bank += (Math.max(-.87,Math.min(.87,(this.x-dx)/Math.max(.01,dt)*.08))-this.bank)*ease;
    this.pitch += (Math.max(-.3,Math.min(.3,(this.y-dy)/Math.max(.01,dt)*.034))-this.pitch)*ease;
    this.x = dx; this.y = dy;
    const aspect = width/height;
    this.tan = Math.max(.49, .72/aspect);
    const position = [x+dx,y+dy,z];
    let attitude;
    if (run) {
      const side = cinema ? 2.2*sin(time*.81) : 0;
      this.eye = [x-yaw*12+side,y+2.6,z+12];
      this.view = rotation(yaw-side/12,.117, .054*sin(.2*b) + this.bank*.08);
      attitude = rotation(yaw-this.bank*.2,this.pitch,this.bank);
    } else {
      this.tan = Math.max(.48,.50/aspect);
      const distance = 6.7;
      this.eye = [x,y+1.23,z+distance];
      this.view = rotation(0,.068,0);
      attitude = rotation(.34+.37*sin(.31*time),-.05, .11*sin(time*.74));
    }
    this.live.count = 0;
    if (run) {
      encounters(this.live,act,b);
      hoops(this.live,run,b);
      const tail = run.gates[run.cursor - 1];
      if (tail?.points) {
        const age = b - tail.at;
        if (age < .96) {
          const hit = tail.jackpot ? tail.fork : tail;
          const r = (hit.radius || run.radius) + age * (tail.pulse ? 12 : 6);
          const colour = tail.jackpot ? 0xff378a : tail.pulse ? 0x51fff3 : 0xffbb41;
          for (let part = 0; part < 16; part++) {
            this.live.arc(x+hit.x,y+hit.y,z-1,r,.16*(1-age),colour,1,part*PI/8,.32*(1-age),4);
          }
        }
      }
    }
    this.upload(this.live,this.dynamic);

    gl.bindFramebuffer(gl.FRAMEBUFFER,this.target);
    gl.bindTexture(gl.TEXTURE_2D,null);
    gl.disable(gl.DEPTH_TEST);
    gl.disable(gl.BLEND);
    this.common(this.sky);
    gl.uniform1f(this.sky.uniforms.uBeat,b);
    gl.drawArrays(gl.TRIANGLES,0,3);

    this.common(this.model);
    gl.enable(gl.DEPTH_TEST);
    gl.clear(gl.DEPTH_BUFFER_BIT);
    const first = this.spans[Math.floor(b) + 8], last = this.spans[Math.floor(b) + 40];
    gl.enable(gl.BLEND);
    gl.blendFunc(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA);
    const begin = run ? first : this.spans[Math.floor(b) + 14];
    this.drawObject(this.terrain,3,zero,identity,begin,last-begin);
    gl.disable(gl.BLEND);
    gl.clear(gl.DEPTH_BUFFER_BIT);
    this.drawObject(this.terrain,0,zero,identity,begin,last-begin);
    this.drawObject(this.dynamic,2);
    if (run) attitude = attitude.map(v => v * .84);
    this.drawObject(this.ship,1,position,attitude);
    gl.enable(gl.BLEND);
    gl.blendFunc(gl.SRC_ALPHA,gl.ONE);
    gl.depthMask(false);
    this.drawObject(this.plumes,4,position,attitude);
    gl.depthMask(true);
    gl.disable(gl.BLEND);

    gl.bindVertexArray(null);
    gl.bindFramebuffer(gl.FRAMEBUFFER,null);
    gl.disable(gl.DEPTH_TEST);
    gl.bindTexture(gl.TEXTURE_2D,this.texture);
    gl.useProgram(this.composite.p);
    gl.uniform1f(this.composite.uniforms.uPulse,this.pulse);
    gl.drawArrays(gl.TRIANGLES,0,3);
  }
}
