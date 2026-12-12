import { course } from './voyage.mjs';

const { sin, cos, PI } = Math;
const teal = 0x3cffe2, pink = 0xff499c;

// The wing tips trail the shoulders by just under half a stroke.
// The rear edge rolls after the leading edge, carrying a wave down the wing.
function ray(m, x, y, z, size, beat, heading) {
  const t = beat * PI/2;
  const c = cos(heading), s = sin(heading);
  // Show the underside as the ray dives, then let it level off overhead.
  const pitch = .52 - .44 * Math.tanh((beat%32 - 9.5)*.83);
  const world = (u,v,w) => {
    const depth = w*cos(pitch)-v*sin(pitch);
    return [x+size*(c*u+s*depth), y+size*(v*cos(pitch)+w*sin(pitch)), z+size*(c*depth-s*u)];
  };
  function wing(u, v) {
    const a = Math.abs(u);
    const bow = sin(PI*v)*(1-a);
    const flex = a**1.4 * 1.9 * sin(t - a*2.7 - v*1.1);
    return world(7*u, flex - .68*bow + .28*u*sin(t*.5),
      -2.4 + 4*a**1.9 + v*5.5*(1-a)**1.12);
  }
  for (const side of [-1,1]) {
    const [ex,ey,ez] = world(side*1.3,-.14,-2.1);
    m.slab(ex,ey,ez,.22,.22,.25,0xffce77,1);
    const edges = [0,.045,.22,.46,.73,.81,.965,1];
    const paints = [teal,0x063057,0x1661a2,0x0a9fbb,0x90fff4,0x074177,teal];
    for (let i = 0; i < 14; i++) {
      const a = side*i/14, b = side*(i+1)/14;
      for (let j = 0; j < paints.length; j++) {
        const v = edges[j], w = edges[j+1];
        m.quad(wing(a,v),wing(b,v),wing(b,w),wing(a,w),paints[j], j%2 ? .14 : .79);
      }
      if (i%2 === 1) {
        const [px,py,pz] = wing(a,.35);
        m.slab(px,py-.06,pz,.10,.10,.13,0xb5fffb,1);
      }
    }
    for (let i = 0; i < 16; i++) {
      const tip = j => world(side*(.28+.18*sin(t-.32*j)),.25*cos(t-.44*j)-j*.12,2.25+j*.44);
      const a = tip(i), b = tip(i+1);
      const width = .14*(1-i/17);
      m.quad(a,b,[b[0]+width,b[1],b[2]],[a[0]+width,a[1],a[2]],teal,.92);
    }
    // Cephalic fins curl ahead of the broad mouth.
    m.tri(world(side*.44,0,-2.2),world(side*1.28,0,-1.6),
      world(side*.74,.25*sin(t),-3.6),0x28bbe7,.72);
  }
}

function school(m, beat, delta, direction) {
  const [cx,cy,cz] = course(beat,0);
  for (let i = 0; i < 3; i++) {
    const x = cx + direction * (9*sin(delta*.21) + (i===2 ? -10 : i*9));
    const y = cy + 8.6 + 1.1*cos(beat*.79+i);
    const z = cz + 5.1*delta - 12*i;
    ray(m,x,y,z,i===0 ? 1.18 : .58,beat-.63*i,-.29*direction);
  }
}

function express(m, crossing, delta, direction) {
  const [x,y,z] = course(crossing,1);
  const rail = y+7.8;
  m.slab(x,rail-.55,z,84,1,2,0x1a1c4c);
  m.slab(x,rail-.7,z+1.02,84,.13,.1,0x36cfff,1);
  for (let car = 0; car < 8; car++) {
    const centre = x + direction*(delta*8.8+34-car*8.6);
    const body = (u,v,w,length,height,width,paint,glow=0) =>
      m.slab(centre+direction*u,rail+v,z+w,length,height,width,paint,glow);
    body(0,1.18,0,8.31,2.02,2.1,0xbed8ff);
    body(0,.39,0,8.36,.38,2.15,0x121432);
    body(0,.75,0,8.37,.13,2.17,pink,1);
    body(0,1.47,0,8.35,.85,2.13,0x12153c);
    body(0,2.24,0,7.8,.12,1.81,0x5e728e);
    for (let i=-3;i<=3;i++) body(i*1.04,1.47,1.09,.8,.55,.04,i===0 ? 0x75ffff:0xffc680,.98);
    if (!car) {
      const front = centre+direction*4.15;
      const nose = front+direction*3.8;
      for (const side of [-1,1]) {
        const a=[front,rail+.21,z+side*1.05], b=[front,rail+2.19,z+side*1.05];
        const c=[nose,rail+.81,z+side*.75], d=[nose,rail+.21,z+side*.75];
        m.quad(a,b,c,d,0xdfefff);
        m.quad(b,c,[nose,rail+.81,z],[front,rail+2.19,z],0x284680);
        body(7.94,.66,.48*side,.15,.22,.34,0xe7ffff,1);
      }
    }
  }
}

// Three interleaved torus knots fold into the mouth of the rift.
function lens(m, crossing, beat) {
  const [cx,cy,cz] = course(crossing,2);
  for (let arm=0;arm<3;arm++) {
    const point = (angle,width) => {
      const twist = angle*3 + beat*.51;
      const orbit = angle*2 + arm*2*PI/9 - beat*.17;
      const r = 14 + width + 2.5*cos(twist);
      return [cx + r*cos(orbit),cy + r*sin(orbit),cz + 4*sin(twist)];
    };
    let a=point(0,0), b=point(0,.26);
    for (let i=1;i<=128;i++) {
      const t=i*PI/64;
      const c=point(t,.26),d=point(t,0);
      m.quad(a,b,c,d,[0xff5125,0xffd382,0xe248ff][arm],1);
      if (i%8===0) m.slab(...c,.24,.24,.24,0xfffeca,1);
      a=d; b=c;
    }
  }
}

export function encounters(m,act,beat) {
  for (const crossing of [12,44,76,108]) {
    const d = beat-crossing;
    if (d < -21 || d > 5) continue;
    const direction = crossing%64===12 ? 1 : -1;
    if (act===0) school(m,beat,d,direction);
    else if (act===1) express(m,crossing,d,direction);
    else lens(m,crossing,beat);
  }
}
