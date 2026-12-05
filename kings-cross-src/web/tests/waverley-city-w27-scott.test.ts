// Wave 27 city (C2): the 1abe832f baselines' gaps on wv-scott-monument against R-wv3-b: lit reveals and back faces in the stage
// openings, lit corner piers the stage's height between shaded panels, flying buttresses from the corner towers, finials and walk
// pinnacles that read at native size, deeper arch mouldings. Read through the module namespace, so it runs (and fails) before the change.
import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import * as City from '../src/waverley-city.ts';
import * as Mon from '../src/waverley-city-monuments.ts';
import {buildWaverleyCityLandmarks,SCOTT_TIERS} from '../src/waverley-city.ts';

type W27={reveal:number;back:number;ceiling:number;pierFoot:number;panel:number;flyer:{foot:number;head:number;w:number;h:readonly [number,number];side:number;under:number;crockets:readonly number[];knob:number};finial:number;finialH:number;walkSpire:number;walkAt:readonly number[]};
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
 assert.ok(W26.arris>=1.4,`arris ${W26.arris}`);assert.ok(W.panel<1&&W.panel>=.7,`panel ${W.panel}`);
 mesh((p,c)=>{for(const [k,t]of SCOTT_TIERS.slice(0,-1).entries()){const y0=k?SCOTT_TIERS[k-1].top:21.11;let lo=Infinity,panel=0;
  for(let i=0;i<p.count;i++){const y=p.getY(i);if(y<y0-.01||y>t.top)continue;if(grey(c,i,W26.arris))lo=Math.min(lo,y);if(grey(c,i,W.panel))panel++;}
  assert.ok(lo<=y0+W.pierFoot+1e-3,`stage ${k}: the piers' foot at ${lo.toFixed(2)} m, over a stage from ${y0}`);
  assert.ok(panel>=4*3*4,`stage ${k}: ${panel} panel corners`);}});
});

test('W27 C2 gap 3: a flying buttress from each corner tower to the first stage; finials and walk pinnacles at native size',()=>{
 const W=w27(),F=W.flyer;
 assert.ok(F.head>F.foot+2&&F.foot>20&&F.head<SCOTT_TIERS[0].top,`flyer ${F.foot} to ${F.head} m`);
 assert.ok(F.w>=.35&&F.knob>=.25,'about 3 px or more at the frozen view (wave-26: sub-pixel members bead)');
 // pass 1b: 0.55 m deep in the stone's own tone read as a dark pole across the lancets: a deep slab, its sides and underside lit
 assert.ok(F.h.every(h=>h>=1)&&F.side>1&&F.under>1,`flyer ${F.h.join('/')} m deep, side ${F.side}, under ${F.under}`);
 assert.ok(W.finial>=.25&&W.finialH>=1.2,`finial ${W.finial}x${W.finialH}`);
 assert.ok(W.walkSpire>City.SCOTT_GALLERY_WALK.spire&&W.walkAt.length>=2,'taller, more crocketed walk pinnacles');
 // sloped faces between the flyer's foot and head: its top (lit) and its underside, one of each for each of the four towers
 mesh((p,c,n)=>{let top=0,under=0;for(let i=0;i<p.count;i++){const y=p.getY(i),ny=n.getY(i),h=Math.hypot(n.getX(i),n.getZ(i));
   if(y<F.foot-F.h[0]-.01||y>F.head+.01||h<.3||Math.abs(ny)<.3)continue;
   if(ny>0&&grey(c,i,Mon.SCOTT_FACES.lit))top++;else if(ny<0&&grey(c,i,F.under))under++;}
  assert.ok(top>=4*4&&under>=4*4,`${top} flyer top, ${under} underside corners`);});
});

test('W27 C2 gap 4: the arch orders and hood cut deeper',()=>{
 const A=Mon.SCOTT_ARCH,R=Mon.SCOTT_ARCH_ROLL;
 assert.ok(A.inset>=.45&&A.recess>=.55,`inset ${A.inset}, recess ${A.recess}`);
 assert.ok(A.hood>=.28&&A.hoodOut>=.2,`hood ${A.hood}/${A.hoodOut}`);
 assert.ok(R.w>=.18&&R.out>=.1,`roll ${R.w}/${R.out}`);
});

test('W27 C2: the monument inside the wave\'s +600 triangles over 1abe832f (22,780, MEASURED)',()=>{
 const b=buildWaverleyCityLandmarks(flat);try{const m=b.group.getObjectByName('waverley-scott-monument') as THREE.Mesh,g=m.geometry;
  const tris=(g.index?.count??g.getAttribute('position').count)/3;assert.ok(tris<=22780+600,`${tris} triangles`);}finally{b.dispose();}
});
