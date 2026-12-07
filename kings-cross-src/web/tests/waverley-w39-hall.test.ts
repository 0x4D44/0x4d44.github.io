// Wave 39, S5 (station baselines 0cbce0ad s1/s2, both scorers): no lozenge ring round the dome, the ceiling round it coffered on a
// faint square grid instead; wider, mitred wall-panel mouldings; the windows' panes smaller and darker, their glow at night a step up.
import test from 'node:test';
import assert from 'node:assert/strict';
import {rgb} from '../src/materials.ts';
import {WAVERLEY_BLOCK_HEIGHT} from '../src/waverley-station-block.ts';
import {bookingHallBatches,bookingHallFrame,WAVERLEY_HALL,WAVERLEY_HALL_GLASS,WAVERLEY_HALL_PAINT,WAVERLEY_W27_WALLS} from '../src/waverley-booking-hall.ts';
import {WAVERLEY_W38_HALL} from '../src/waverley-w38-hall.ts';
import {bookingHallGlassNight,WAVERLEY_HALL_NIGHT} from '../src/waverley-night.ts';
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

test('W39 S5 1: no chain of lozenges round the dome - past the ring every ornament vertex is on the square fillet or a grid rib',()=>{
 const O=WAVERLEY_HALL.spandrel,C=WAVERLEY_W39_HALL,w=C.rib/2;let stray=0;
 const onGrid=(a:number):boolean=>Math.abs(Math.abs(a)/C.pitch-Math.round(Math.abs(a)/C.pitch))*C.pitch<=w+1e-6&&Math.round(Math.abs(a)/C.pitch)>=1;
 for(const [s,t]of ornament()){if(Math.hypot(s,t)<=O.fillet[1]+1e-6)continue;
  if(Math.max(Math.abs(s),Math.abs(t))>=O.square[0]-1e-6||onGrid(s)||onGrid(t))continue;stray++;}
 assert.equal(stray,0,`${stray} ornament vertices off the ring, the square and the grid`);
});

// Pass 2 (w39 hall p1 cmp score): a square grid aligned to the compartment's beams (pass 1: rings and rays from the dome), and the
// ribs about half as far over their field as over the ceiling's paint.
test('W39 S5 2: the ceiling round the dome coffered on a square grid, 0.6-0.8 m coffers, in every corner, a faint grid',()=>{
 const C=WAVERLEY_W39_HALL,deep=ornament().filter(([s,t])=>Math.hypot(s,t)>5.5&&Math.max(Math.abs(s),Math.abs(t))<C.square-.01);// off the square fillet
 const corners=new Set(deep.map(([s,t])=>`${Math.sign(s)},${Math.sign(t)}`));
 assert.equal(corners.size,4,`ribs in ${corners.size} corners past 5.5 m`);
 assert.ok(C.pitch-C.rib>=.6&&C.pitch-C.rib<=.8&&Math.abs(C.square/C.pitch-Math.round(C.square/C.pitch))<1e-9,`coffers ${(C.pitch-C.rib).toFixed(2)} m, the last line on the square`);
 // Every rib runs along s or along t (its long edges parallel to the compartment's beams).
 for(const {pts}of w39CofferRibs()){const [a,b,c,d]=pts;
  assert.ok((Math.abs(a[0]-b[0])<1e-9&&Math.abs(c[0]-d[0])<1e-9)||(Math.abs(a[1]-b[1])<1e-9&&Math.abs(c[1]-d[1])<1e-9),`rib ${pts.map(p=>p.map(x=>x.toFixed(2)).join(','))}`);}
 // Mirror-symmetric about both axes and the diagonals: every rib corner has its mirror images.
 const key=([s,t]:[number,number]):string=>`${s.toFixed(4)},${t.toFixed(4)}`,pts=new Set(w39CofferRibs().flatMap(r=>r.pts.map(key)));
 for(const [s,t]of w39CofferRibs().flatMap(r=>r.pts))for(const m of [[-s,t],[s,-t],[t,s]] as [number,number][])assert.ok(pts.has(key(m)),`mirror of ${key([s,t])}`);
 // The ribs stay on the field (wave 10's bounds): outside the ring, inside the square.
 for(const [s,t]of w39CofferRibs().flatMap(r=>r.pts))
  assert.ok(Math.hypot(s,t)>=C.from-1e-9&&Math.max(Math.abs(s),Math.abs(t))<=C.square+1e-9,`rib corner at ${s.toFixed(2)},${t.toFixed(2)}`);
 // The field under them a third of the way (linear) from the ceiling's paint to the ornament's, and drawn round the whole ring.
 const P=WAVERLEY_HALL_PAINT,lin=(hex:number)=>{const c=rgb(hex);return .2126*c[0]!+.7152*c[1]!+.0722*c[2]!;};
 const k=(lin(C.field)-lin(P.ceiling))/(lin(P.stencil)-lin(P.ceiling));assert.ok(k>=.25&&k<=.4,`field ${k.toFixed(2)} of the way to the ribs`);// pass 3 (w39 hall p2 cmp score): a third (was 0.4-0.6, halfway)
 let field=0;for(let v=0;v<interior.count;v++)if(same(v,C.field))field++;
 assert.ok(field>=4*WAVERLEY_HALL.ringSegments,`${field} field vertices`);
 // Pass 3: the lifted field stops at the square fillet's outer edge, clear of the frame (BASE's dark margin meets the frame's edge).
 const F=bookingHallFrame(),[cx,cz]=F.centre;for(let v=0;v<interior.count;v++){if(!same(v,C.field))continue;const dx=interior.positions[v*3]!-cx,dz=interior.positions[v*3+2]!-cz;
  assert.ok(Math.max(Math.abs(dx*F.u[0]+dz*F.u[1]),Math.abs(dx*F.n[0]+dz*F.n[1]))<=WAVERLEY_HALL.spandrel.square[1]+1e-6,'field inside the square fillet');}
});

test('W39 S5 3 night: the hall windows glow 1.6x wave 38\'s, so the pane grid survives, under the s5-wave3 "dark" pin',()=>{
 const N=WAVERLEY_HALL_NIGHT,W=WAVERLEY_W39_WALLS.nightWindow,term=(x:number)=>`hallWin*(${x.toFixed(3)})`;
 assert.ok(bookingHallGlassNight(true).includes(term(W))&&bookingHallGlassNight(false).includes(term(N.window)),'the lit program glows the windows more; the day text keeps 0.04');
 assert.ok(W>=1.5*N.window&&W*Math.max(...N.glassColour)*.9<.06,`window glow ${W}`);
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
