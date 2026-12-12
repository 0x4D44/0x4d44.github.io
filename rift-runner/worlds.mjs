import { course } from './voyage.mjs';

const { sin, cos, PI } = Math;
const tau = 2 * PI;
const aqua = 0x36deff, core = 0xfffcdd, gold = 0xffa12b, rose = 0xff347b;
const green = 0x46ff6a;

export class Mesh {
  // Interleaved XYZ, face normal and sRGB + emissive fraction.
  constructor(size = 2048) {
    this.vertices = new Float32Array(size * 30);
    this.count = 0;
  }

  tri(a, b, c, color, glow = 0) {
    const x = b[0] - a[0], y = b[1] - a[1], z = b[2] - a[2];
    const u = c[0] - a[0], v = c[1] - a[1], w = c[2] - a[2];
    const nx = y*w - z*v, ny = z*u - x*w, nz = x*v - y*u;
    const length = Math.sqrt(nx*nx + ny*ny + nz*nz) || 1;
    if (this.count + 30 > this.vertices.length) {
      const larger = new Float32Array(this.vertices.length * 2);
      larger.set(this.vertices);
      this.vertices = larger;
    }
    const out = this.vertices;
    let j = this.count;
    for (const p of [a, b, c]) {
      out[j++] = p[0]; out[j++] = p[1]; out[j++] = p[2];
      out[j++] = nx/length; out[j++] = ny/length; out[j++] = nz/length;
      out[j++] = (color >> 16 & 255)/255;
      out[j++] = (color >> 8 & 255)/255;
      out[j++] = (color & 255)/255;
      out[j++] = glow;
    }
    this.count = j;
  }

  quad(a, b, c, d, color, glow) {
    this.tri(a, b, c, color, glow);
    this.tri(a, c, d, color, glow);
  }

  slab(x, y, z, w, h, d, color, glow) {
    const l = x - w/2, r = x + w/2, lower = y - h/2, upper = y + h/2;
    const near = z + d/2, far = z - d/2;
    const a = [l,lower,near], b = [r,lower,near], c = [r,upper,near], e = [l,upper,near];
    const f = [l,lower,far], g = [r,lower,far], i = [r,upper,far], j = [l,upper,far];
    this.quad(a,b,c,e,color,glow);
    this.quad(b,g,i,c,color,glow);
    this.quad(g,f,j,i,color,glow);
    this.quad(f,a,e,j,color,glow);
    this.quad(e,c,i,j,color,glow);
    this.quad(f,g,b,a,color,glow);
  }

  arc(x, y, z, radius, width, color, glow, angle = 0, span = tau, count = 48) {
    const point = (a, r) => [x + r*cos(a), y + r*sin(a), z];
    let a = point(angle,radius), b = point(angle,radius+width);
    for (let k = 1; k <= count; k++) {
      const t = angle + span * k/count;
      const c = point(t, radius+width), d = point(t, radius);
      this.quad(a,b,c,d,color,glow);
      a = d; b = c;
    }
  }
}

function prism(m, random, x, z, radius, height, act, base) {
  const sides = 7;
  const lean = (random() - .5) * .7 * radius;
  const colour = act === 2 ? 0x351439 : 0x422467;
  let lower;
  for (const [alt, scale] of [[0,1.3], [.35,.78], [.82,.37], [1,.04]]) {
    const top = [];
    for (let i = 0; i < sides; i++) {
      const a = tau*i/sides + .4*alt;
      const r = radius * scale * (.8 + random() * .45);
      top.push([x + r*cos(a) + lean*alt, base + height*alt*(1-random()*.18), z + r*sin(a)]);
    }
    if (lower) {
      for (let i = 0; i < sides; i++) {
        const j = (i+1)%sides;
        m.quad(lower[i],lower[j],top[j],top[i], i%3 === 0 ? colour : 0x1e1945);
        if (act === 2 && i%3 === 1) {
          const [a,b,c] = lower[i];
          m.tri(lower[i], [a+.18,b,c+.06], top[i], 0xff5215, .94);
        }
      }
    }
    lower = top;
  }
}

function tower(m, random, x, z, w, h, tint) {
  const depth = w * 1.23;
  m.slab(x,h/2,z,w,h,depth,0x182349,-1);
  m.slab(x,h,z,w*1.03,.17,depth*1.03,tint,1);
  m.slab(x + w*.31,h*.58,z,w*.08,h*.78,depth*1.02,0x27549c,.6);
  m.slab(x-w*.38,h*.52,z,.095,h*.8,depth*1.02,tint,1);
  if (random() < .55) {
    m.slab(x,h+1,z,w*.65,2,w*.65,0x212149);
    m.slab(x,h+3,z,.13,5,.13,0x221b4c);
    m.slab(x,h+5.6,z,.26,.26,.26,0xff316f,1);
  }
}

export function landscape(act) {
  let seed = act + 7729;
  const random = () => (seed = (Math.imul(1664525, seed) + 1013904223) >>> 0) / 4294967296;
  const m = new Mesh(45000);
  const spans = [];
  // A segment is a beat's worth of terrain. Draw only the nearby valley.
  for (let b = -12; b < 164; b++) {
    spans.push(m.count / 10);
    const [cx, cy, z] = course(b, act);
    for (const side of [-1,1]) {
      const x = cx + side * (21 + 11 * random());
      if (act === 0) {
        const r = 3 + random()*6;
        const cliff = .58 + .37*sin(b*.32 + side*2);
        prism(m,random,x,z,r,4+cliff*random()*26,0,-1);
        prism(m,random,x+side*35,z,16,15+random()*43,0,-1);
        if (b%5 === 0) {
          const shelf = 29 + random()*11;
          prism(m,random,x+side*7,z,4,-13,0,shelf);
          prism(m,random,x+side*7,z,4,4,0,shelf);
        }
        if (b%3 === 0) {
          const h = 8 + random()*12;
          const mast = cx+side*14;
          m.slab(mast,h/2,z,.75,h,.84,0x17204b);
          m.slab(mast,h*.65,z,.84,h*.56,.9,0xff6837,1);
          m.slab(mast,h,z,.22,3,.22,0x111633);
          m.slab(mast,h+1.6,z,.3,.3,.3,core,1);
        }
      } else if (act === 1) {
        const wide = 2.5 + random()*6;
        tower(m,random,x,z,wide,7+random()*31,random()<.4 ? rose : aqua);
        tower(m,random,x+side*25,z+3,4+random()*9,16+random()*45,0x8a69ff);
        if (b%8 === 2) {
          m.slab(cx + side*22, 6,z,24,1.6,3,0x292151);
          m.slab(cx + side*22, 6,z,24,.2,3.1,aqua,1);
        }
      } else {
        for (let n = 0; n < 3; n++) {
          const size = .5+random()**2*8;
          const at = x + side * random()*18;
          const y = random()*40;
          prism(m,random,at,z,size,size*1.6,2,y);
          prism(m,random,at,z,size,-size*1.9,2,y);
        }
      }
    }

    // Monumental broken wheels mark the ends of phrases.
    if (b > 0 && (b % 16 === 0 || (b >= 112 && b % 2 === 0))) {
      const rim = [0xff9146,0x31e7ff,0xff3f60][act];
      const radius = 12.8 + 1.25*sin(b);
      for (let i = 0; i < 12; i++) {
        const angle = i*tau/12 + b*.09;
        m.arc(cx,cy,z,radius,1.45,0x252045,0,angle,.49,5);
        m.arc(cx,cy,z+.01,radius+.18,.16,rim,1,angle,.49,5);
        m.arc(cx,cy,z+.02,radius+1,.41,0x564268,0,angle,.38,4);
        m.arc(cx,cy,z+.03,radius+1.3,.1,core,1,angle,.12,2);
      }
    }
  }
  spans.push(m.count / 10);
  return { mesh: m, spans };
}

export function hoops(mesh, run, beat) {
  for (let i = run.cursor; i < Math.min(run.cursor + 6, run.gates.length); i++) {
    const g = run.gates[i];
    const d = g.beat - beat;
    if (d > 10) break;
    const [cx,cy,z] = course(g.beat, run.act);
    const x = cx + g.x, y = cy + g.y;
    const r = run.radius * (g.pulse && g.beat - beat < .24 ? 1.2 : 1);
    const lead = i === run.cursor;
    const color = g.link || run.gates[i-1]?.link ? green : lead ? gold : aqua;
    mesh.arc(x,y,z,r,.23,0x150f32,0);
    mesh.arc(x,y,z+.02,r,.10,color,1);
    mesh.arc(x,y,z+.03,r-.016,.035,core,1);
    for (let j = 0; j < 8; j++) {
      const a = j*tau/8 + beat*.67;
      mesh.arc(x,y,z+.07,r+.15,.18,color,1,a,.39,5);
      if (j%2) continue;
      const tip = (radius, angle) => [x+radius*cos(angle),y+radius*sin(angle),z+.14];
      mesh.tri(tip(r+.38,a-.1),tip(r+.38,a+.1),tip(r+.05,a),core,1);
    }
    if (lead) {
      mesh.arc(x,y,z,r*.18,.055,core,1,0,tau,16);
      mesh.arc(x,y,z,r*.06,.07,color,1,0,tau,10);
    }
    if (g.fork) {
      const fx = cx + g.fork.x, fy = cy + g.fork.y, fr = g.fork.radius;
      mesh.arc(fx,fy,z,fr,.27,0x440a44,0);
      mesh.arc(fx,fy,z+.03,fr,.18,rose,1);
      mesh.arc(fx,fy,z+.05,fr,.043,core,1);
      for (let j = 0; j < 4; j++) {
        const a = j*PI/2 - beat;
        mesh.arc(fx,fy,z+.07,fr+.28,.11,rose,1,a,1.12,8);
      }
    }
  }
  // The two trails diverge for one note, then meet at the following hoop.
  for (let i = Math.max(1,run.cursor); i < run.gates.length; i++) {
    const a = run.gates[i-1], b = run.gates[i];
    if (a.beat > beat + 6) break;
    if (a.link) {
      // Two rails join the rapid notes. Leave the centre clear for aiming.
      const edge = (g, side, offset) => {
        const [x,y,z] = course(g.beat,run.act);
        return [x+g.x+side*(run.radius+offset), y+g.y, z];
      };
      for (const side of [-1,1]) {
        mesh.quad(edge(a,side,0),edge(a,side,.13),edge(b,side,.13),edge(b,side,0),green,1);
      }
      continue;
    }
    for (let t = a.beat + .125; t < b.beat; t += .125) {
      if (t < beat) continue;
      const k = (t-a.beat)/(b.beat-a.beat);
      const [cx,cy,z] = course(t,run.act);
      const r = .06 + .035*cos((t-beat)*6);
      const dot = (from,to,colour) => mesh.slab(cx + from.x*(1-k) + to.x*k,
        cy + from.y*(1-k) + to.y*k, z,r,r,r,colour,1);
      if (i !== run.cursor || !a.jackpot) dot(a,b,aqua);
      if (b.fork || (a.fork && (i !== run.cursor || a.jackpot))) dot(a.fork || a,b.fork || b,rose);
    }
  }
}
