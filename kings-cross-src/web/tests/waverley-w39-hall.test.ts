// Wave 39, S5 (station baselines 0cbce0ad s1/s2, both scorers): no lozenge ring round the dome, the ceiling's corners coffered instead;
// wider, mitred wall-panel mouldings; the windows' panes smaller and darker.
import test from 'node:test';
import assert from 'node:assert/strict';
import {rgb} from '../src/materials.ts';
import {WAVERLEY_BLOCK_HEIGHT} from '../src/waverley-station-block.ts';
import {bookingHallBatches,bookingHallFrame,WAVERLEY_HALL,WAVERLEY_HALL_GLASS,WAVERLEY_HALL_PAINT,WAVERLEY_W27_WALLS} from '../src/waverley-booking-hall.ts';
import {WAVERLEY_W38_HALL} from '../src/waverley-w38-hall.ts';
import {w39CofferRibs,WAVERLEY_W39_HALL,WAVERLEY_W39_WALLS} from '../src/waverley-w39-hall.ts';

const {interior}=bookingHallBatches(0,WAVERLEY_BLOCK_HEIGHT);
const same=(v:number,hex:number):boolean=>{const c=rgb(hex);return [0,1,2].every(i=>Math.abs(interior.colors[v*3+i]!-c[i]!)<1e-6);};
const lum=(hex:number):number=>.2126*(hex>>16)+.7152*(hex>>8&255)+.0722*(hex&255);
const css=(s:string):number=>parseInt(s.slice(1),16);
// The ornament's vertices in the hall's (s, t) about the dome's axis.
const ornament=():[number,number][]=>{const F=bookingHallFrame(),[cx,cz]=F.centre,P=WAVERLEY_HALL_PAINT,out:[number,number][]=[];
 for(let v=0;v<interior.count;v++){if(!same(v,P.stencil))continue;const dx=interior.positions[v*3]!-cx,dz=interior.positions[v*3+2]!-cz;
  out.push([dx*F.u[0]+dz*F.u[1],dx*F.n[0]+dz*F.n[1]]);}
 return out;};

test('W39 S5 1: no chain of studs round the dome - along each axis only the ring and the square fillet',()=>{
 const O=WAVERLEY_HALL.spandrel;let stray=0;
 for(const [s,t]of ornament()){const r=Math.hypot(s,t),a=Math.atan2(Math.abs(t),Math.abs(s))*180/Math.PI,off=Math.min(a,90-a);
  if(off>12)continue;
  const onRing=r>=O.fillet[0]-1e-6&&r<=O.fillet[1]+1e-6,onSquare=Math.max(Math.abs(s),Math.abs(t))>=O.square[0]-1e-6;
  if(!onRing&&!onSquare)stray++;}
 assert.equal(stray,0,`${stray} ornament vertices between the ring and the square near an axis`);
});

test('W39 S5 2: the ceiling\'s corners round the dome coffered - ribs reaching the far corner, coffers 0.4-0.8 m across',()=>{
 const C=WAVERLEY_W39_HALL,deep=ornament().filter(([s,t])=>Math.hypot(s,t)>6.3&&Math.max(Math.abs(s),Math.abs(t))<C.square-.01);// off the square fillet
 const corners=new Set(deep.map(([s,t])=>`${Math.sign(s)},${Math.sign(t)}`));
 assert.equal(corners.size,4,`ribs in ${corners.size} corners past 6.3 m`);
 for(let k=1;k<C.arcs.length;k++){const g=C.arcs[k]!-C.arcs[k-1]!-C.rib;assert.ok(g>=.4&&g<=.8,`coffers ${g.toFixed(2)} m deep`);}
 const step=(C.rays[1]!-C.rays[0]!)*Math.PI/180*(C.arcs[0]!+C.arcs[1]!)/2-C.rib;assert.ok(step>=.4&&step<=.8,`coffers ${step.toFixed(2)} m wide`);
 // Mirror-symmetric about both axes and the diagonals: every rib corner has its mirror images.
 const key=([s,t]:[number,number]):string=>`${s.toFixed(4)},${t.toFixed(4)}`,pts=new Set(w39CofferRibs().flatMap(r=>r.pts.map(key)));
 for(const [s,t]of w39CofferRibs().flatMap(r=>r.pts))for(const m of [[-s,t],[s,-t],[t,s]] as [number,number][])assert.ok(pts.has(key(m)),`mirror of ${key([s,t])}`);
 // The ribs reach the square fillet, and stay on the field (wave 10's bounds).
 for(const [s,t]of w39CofferRibs().flatMap(r=>r.pts)){const r=Math.hypot(s,t);
  assert.ok(r>=C.from-1e-9&&Math.max(Math.abs(s),Math.abs(t))<=C.square+1e-9,`rib corner at ${s.toFixed(2)},${t.toFixed(2)}`);}
});

test('W39 S5 3: the wall panels\' mouldings 0.2 m, mitred - top lit, sides a step under it, foot dark - round a groove that draws',()=>{
 const H=WAVERLEY_HALL,K=WAVERLEY_W27_WALLS,S=WAVERLEY_W39_WALLS.side;
 assert.ok(H.panelMould>=.18&&H.panelGroove>=.05,`moulding ${H.panelMould} m, groove ${H.panelGroove} m`);
 assert.ok(lum(S)<=lum(K.panel)-10&&lum(S)>=lum(K.pilaster)+10,'the sides between the lit top and the dark foot');
 let sides=0;for(let q=0;q<interior.indices.length;q+=3){const v=interior.indices[q]!,y=interior.positions[v*3+1]!;
  if(Math.abs(interior.normals[v*3+1]!)<.1&&same(v,S)&&y>1&&y<6.2)sides++;}
 assert.ok(sides>=2*2*36,`${sides} side-moulding triangles`);
});

test('W39 S5 3: the windows twenty over twenty, their glass darker than wave 38\'s',()=>{
 const W=WAVERLEY_W39_WALLS;assert.ok(W.cols.length>=4&&W.rows.length>=6,'five lights across, four up each sash');
 assert.deepEqual(WAVERLEY_HALL_GLASS.window,W.glass);
 W.glass.forEach((c,i)=>assert.ok(lum(css(c))<=.95*lum(css(WAVERLEY_W38_HALL.glass[i]!)),`${c} under wave 38's`));
});
