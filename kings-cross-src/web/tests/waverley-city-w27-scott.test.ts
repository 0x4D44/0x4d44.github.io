// Wave 27 city (C2): the 1abe832f baselines' gaps on wv-scott-monument against R-wv3-b: lit reveals and back faces in the stage
// openings, lit corner piers the stage's height between shaded panels, finials and walk
// pinnacles that read at native size, deeper arch mouldings. Read through the module namespace, so it runs (and fails) before the change.
import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import * as City from '../src/waverley-city.ts';
import * as Mon from '../src/waverley-city-monuments.ts';
import {buildWaverleyCityLandmarks,SCOTT_TIERS} from '../src/waverley-city.ts';

type W27={reveal:number;back:number;ceiling:number;pierFoot:number;panel:number;finial:number;finialH:number;walkSpire:number;walkAt:readonly number[]};
const w27=()=>{const W=(City as unknown as {SCOTT_W27?:W27}).SCOTT_W27;assert.ok(W,'SCOTT_W27');return W;};
const flat={heightAt:()=>0,rangeUnder:()=>({min:0,max:0,mean:0})};
const mesh=<T>(fn:(p:THREE.BufferAttribute,c:THREE.BufferAttribute,n:THREE.BufferAttribute)=>T):T=>{const built=buildWaverleyCityLandmarks(flat);
 try{const m=built.group.getObjectByName('waverley-scott-monument') as THREE.Mesh,g=m.geometry;return fn(g.getAttribute('position') as THREE.BufferAttribute,g.getAttribute('color') as THREE.BufferAttribute,g.getAttribute('normal') as THREE.BufferAttribute);}finally{built.dispose();}};
const grey=(c:THREE.BufferAttribute,i:number,t:number)=>Math.abs(c.getX(i)-t)<1e-6&&Math.abs(c.getY(i)-t)<1e-6&&Math.abs(c.getZ(i)-t)<1e-6;

test('W27 C2 gap 1: the stage openings\' reveals, back faces and ceilings lit stone, not voids; the core keeps the depth',()=>{
 const W=w27(),O=City.SCOTT_OPEN;
 assert.ok(W.reveal>=.4&&W.reveal<1,`reveal ${W.reveal} (was 0.07, rendered near-black)`);
 assert.ok(W.back>O.inside&&W.back<1,`back ${W.back} over the core's ${O.inside}`);
 assert.ok(W.ceiling>=1,`ceiling ${W.ceiling}: lit only by the floor's bounce`);
 mesh((p,c,n)=>{const lo=SCOTT_TIERS[0].top-8;let rv=0,bk=0,ce=0;
  for(let i=0;i<p.count;i++){if(p.getY(i)<lo)continue;if(grey(c,i,W.reveal))rv++;if(grey(c,i,W.back))bk++;if(grey(c,i,W.ceiling)&&n.getY(i)<-.99)ce++;}
  const lancets=SCOTT_TIERS.length*4*City.SCOTT_GALLERY.lancets;
  assert.ok(rv>=lancets*5*4,`${rv} reveal corners for ${lancets} lancets (jambs, sill, two head slopes, transom-free)`);
  assert.ok(bk>=SCOTT_TIERS.length*4*4,`${bk} back-face corners`);assert.ok(ce>=SCOTT_TIERS.length*4,`${ce} ceiling corners`);});
});

test('W27 C2 gap 2: the corner piers run the stage\'s height in the lit arris; the panels beside the lancets in shade',()=>{
 const W=w27(),W26=City.SCOTT_W26;
 assert.ok(W26.arris>=1.3&&W26.arris<=1.4,`arris ${W26.arris} (pass 3: 1.7 read sun-bleached, 83 over the lower face's 78)`);assert.ok(W.panel<1&&W.panel>=.7,`panel ${W.panel}`);
 mesh((p,c)=>{for(const [k,t]of SCOTT_TIERS.slice(0,-1).entries()){const y0=k?SCOTT_TIERS[k-1].top:21.11;let lo=Infinity,panel=0;
  for(let i=0;i<p.count;i++){const y=p.getY(i);if(y<y0-.01||y>t.top)continue;if(grey(c,i,W26.arris))lo=Math.min(lo,y);if(grey(c,i,W.panel))panel++;}
  assert.ok(lo<=y0+W.pierFoot+1e-3,`stage ${k}: the piers' foot at ${lo.toFixed(2)} m, over a stage from ${y0}`);
  assert.ok(panel>=4*3*4,`stage ${k}: ${panel} panel corners`);}});
});

test('W27 C2 gap 3: the canopy finials and the walk pinnacles at native size',()=>{
 const W=w27();
 assert.ok(W.finial>=.25&&W.finialH>=1.2,`finial ${W.finial}x${W.finialH} (wave-26: sub-pixel members bead)`);
 assert.ok(W.walkSpire>City.SCOTT_GALLERY_WALK.spire&&W.walkAt.length>=2,'taller, more crocketed walk pinnacles');
 // the finials and walk pinnacles built: the monument's highest point over each stage but the last rises past the old walk pinnacles'
 // tips (the walk at the stage's top, its parapet 0.95 m, a 0.15 m shaft and the 2.2 m spire)
 mesh(p=>{const Wk=City.SCOTT_GALLERY_WALK;for(const t of SCOTT_TIERS.slice(0,-1)){let top=-Infinity;for(let i=0;i<p.count;i++){const y=p.getY(i);if(y>t.top&&y<t.top+5)top=Math.max(top,y);}
  assert.ok(top>t.top+Wk.parapet+.15+Wk.spire+.3,`stage to ${t.top}: top ${top.toFixed(2)}`);}});
});

test('W27 C2 gap 4: the arch orders and hood cut deeper',()=>{
 const A=Mon.SCOTT_ARCH,R=Mon.SCOTT_ARCH_ROLL;
 assert.ok(A.inset>=.45&&A.recess>=.55,`inset ${A.inset}, recess ${A.recess}`);
 assert.ok(A.hood>=.28&&A.hoodOut>=.2,`hood ${A.hood}/${A.hoodOut}`);
 assert.ok(R.w>=.18&&R.out>=.1,`roll ${R.w}/${R.out}`);
});

test('W27 C2: the monument inside the wave\'s +600 triangles over 1abe832f (22,780, MEASURED)',()=>{
 const b=buildWaverleyCityLandmarks(flat);try{const m=b.group.getObjectByName('waverley-scott-monument') as THREE.Mesh,g=m.geometry;
  const tris=(g.index?.count??g.getAttribute('position').count)/3;
  // W28 re-pin (deliberate): the wave-28 brief allocates the monument +400 more over b415d3d0 (23,372 MEASURED, the w27 +600 spent
  // to within 8); waverley-city-w28-scott.test.ts pins that tighter ceiling, this one keeps the w27 ceiling plus that allocation.
  // W30 re-pin (deliberate): the wave-30 brief allocates the monument +300 more over 4a847bfc (23,740 MEASURED);
  // waverley-city-w30-scott.test.ts pins that tighter ceiling, this one keeps the w27 ceiling plus both allocations.
  // W31 re-pin (deliberate): the wave-31 brief allocates the monument +400 more over 9f1ab05b (24,040 MEASURED);
  // waverley-city-w31-scott.test.ts pins that tighter ceiling, this one keeps the w27 ceiling plus every allocation since.
  // W32 re-pin (deliberate): the wave-32 brief allocates the monument +300 more over 8c4c42f5 (24,312 MEASURED);
  // waverley-city-w32-scott.test.ts pins that tighter ceiling.
  assert.ok(tris<=22780+600+400+300+400+300,`${tris} triangles`);}finally{b.dispose();}
});

// Pass 3 (w27 p1 landing scorer): the walk pinnacles twice as wide, the lesser pinnacles crocketed (a ring of 16 at each gallery),
// an arched flying buttress from the canopy walk out to each buttress tower, the arch gablets heavier and lit
test('W27 C2 pass 3: wider walk pinnacles, crocketed lesser pinnacles, arched flyers, heavier lit arch gablets',()=>{
 const W=(City as unknown as {SCOTT_W27:{walkSide:number;walkKnob:number;lesser:{at:readonly number[];f:number;size:number};flyer:{body:number;tower:number;underBody:number;underTower:number;lift:number;under:number}}}).SCOTT_W27;
 assert.ok(W.walkSide>=City.SCOTT_GALLERY_WALK.pinnacle*1.6&&W.walkKnob>=City.SCOTT_PINNACLES.ledgeKnob*1.5,'walk pinnacles about twice the size');
 const F=W.flyer;assert.ok(F.body>F.tower&&F.underBody>F.underTower&&F.lift>0&&F.body<SCOTT_TIERS[0].top-5,'a coping falling outward over an arched soffit, low on the first stage (from its walk\'s corner pinnacle)');
 const A=Mon.SCOTT_ARCH;assert.ok(A.rake>=.3&&A.knob>=.3&&A.hood>=.35,`gablet rake ${A.rake}, knob ${A.knob}, hood ${A.hood}`);
 mesh((p,c,n)=>{
  // the lesser crockets: per level, 8 pinnacles x 4 arrises, each a pyramid of 4 faces (12 vertices), its apex at size*1.6 over its foot
  for(const y of W.lesser.at){const yc=y+.4+(3.75-.4)*W.lesser.f-.05+W.lesser.size*1.6;let k=0;for(let i=0;i<p.count;i++)if(Math.abs(p.getY(i)-yc)<1e-4)k++;
   assert.ok(k>=8*4*4,`${k} crocket apex vertices over the ${y} m ledge`);}
  // the flyers' soffits, facing down in the soffit's tone, between the tower and walk heights: 4 flyers x 3 segments x 4 corners
  let under=0;for(let i=0;i<p.count;i++){const y=p.getY(i);if(y>=F.underTower-.01&&y<=F.underBody+F.lift+.01&&n.getY(i)<-.2&&grey(c,i,F.under))under++;}
  assert.ok(under>=4*3*4,`${under} flyer soffit corners`);
 });
});
