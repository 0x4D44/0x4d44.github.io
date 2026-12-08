// Wave 43, S5 (station baselines 38ed197f s1/s2, both scorers, wv-booking-hall vs R-wv1-c / c2): the coffers round the dome sunk, a dark
// far wall to each, the rib soffits under the field; the garland slimmer and the blue ground round the figures clearer.
import test from 'node:test';
import assert from 'node:assert/strict';
import {rgb} from '../src/materials.ts';
import {WAVERLEY_BLOCK_HEIGHT} from '../src/waverley-station-block.ts';
import {bookingHallBatches,bookingHallFrame,bookingHallFriezeParts,bookingHallSwag,WAVERLEY_HALL,WAVERLEY_HALL_PAINT,WAVERLEY_W30_GARLAND,WAVERLEY_W8_FRIEZE} from '../src/waverley-booking-hall.ts';
import {w39CofferRibs,WAVERLEY_W39_HALL} from '../src/waverley-w39-hall.ts';
import {bookingHallRoomNight} from '../src/waverley-night.ts';
import {w43RibWalls,WAVERLEY_W43_HALL} from '../src/waverley-hall-w43.ts';

const {interior}=bookingHallBatches(0,WAVERLEY_BLOCK_HEIGHT),F=bookingHallFrame(),[cx,cz]=F.centre,H=WAVERLEY_HALL;
const same=(v:number,hex:number):boolean=>{const c=rgb(hex);return [0,1,2].every(i=>Math.abs(interior.colors[v*3+i]!-c[i]!)<1e-6);};
const st=(v:number):[number,number]=>{const dx=interior.positions[v*3]!-cx,dz=interior.positions[v*3+2]!-cz;return [dx*F.u[0]+dz*F.u[1],dx*F.n[0]+dz*F.n[1]];};
const y=(v:number):number=>interior.positions[v*3+1]!;// the hall's floor at 0

test('W43 S5 1: every coffer rib hangs ribDrop under the field, and a dark wall on its axis side rises from its soffit to the field',()=>{
 const D=WAVERLEY_W43_HALL,ribs=w39CofferRibs(),Y=H.height,soffit=Y-.012-D.ribDrop,w=WAVERLEY_W39_HALL.rib/2;
 assert.ok(D.ribDrop>=.12&&D.ribDrop<=.25,`drop ${D.ribDrop} m: deep enough to read, under a beam's depth`);
 // The ribs' own paint: every rib vertex at the soffit but those on the square fillet (pass 2: each rib rises back to the field
 // there, so no end hangs past the coffered field), and no grid vertex past the ring left up at the field.
 const atSquare=ribs.flatMap(r=>r.pts).filter(p=>Math.abs(Math.max(Math.abs(p[0]),Math.abs(p[1]))-WAVERLEY_W39_HALL.square)<1e-6).length;
 assert.ok(atSquare>=ribs.length/4,`${atSquare} rib points on the square`);
 let low=0,high=0;
 for(let v=0;v<interior.count;v++){if(!same(v,WAVERLEY_HALL_PAINT.stencil))continue;const [s,t]=st(v);
  if(Math.abs(y(v)-soffit)<1e-6){low++;continue;}
  if(Math.max(Math.abs(s),Math.abs(t))>=WAVERLEY_W39_HALL.square-1e-6&&Math.abs(y(v)-(Y-.012))<1e-6)continue;// rising to the field at the square
  if(Math.hypot(s,t)>H.spandrel.fillet[1]+1e-6&&Math.max(Math.abs(s),Math.abs(t))<H.spandrel.square[0]-1e-6)high++;}
 assert.equal(low,ribs.length*4-atSquare,`${low} rib vertices at the soffit`);assert.equal(high,0,`${high} grid vertices left at the field`);
 // The walls: one to a rib segment, darker than the ceiling's shadow copy, each from the soffit to the field on the rib's axis-side edge.
 const walls=w43RibWalls(),dark=rgb(D.wall),lin=(c:number[])=>.2126*c[0]!+.7152*c[1]!+.0722*c[2]!;
 assert.equal(walls.length,ribs.length,'a wall to every rib segment');
 // Pass 3 (re-pinned, deliberately, own test; w43 hall p1 score: "black slabs" where the far walls are seen face-on): each wall graded,
 // its head where it meets the field in deep shade (under 0.6 of the ceiling's paint), its foot a lit lip at or over the ceiling's
 // paint, both warm (red over 1.5 x blue). Was one paint, under 0.6 of the ceiling's.
 const top=rgb(D.wallTop),ceil=lin(rgb(WAVERLEY_HALL_PAINT.ceiling));
 assert.ok(lin(top)<.6*ceil&&lin(dark)>=ceil,'a dark head, a lit foot');
 for(const c of [top,dark])assert.ok(c[0]!>1.5*c[2]!,'warm brown, not grey or black');
 const vs:number[]=[];for(let v=0;v<interior.count;v++)if(same(v,D.wall)||same(v,D.wallTop))vs.push(v);
 assert.equal(vs.length,walls.length*4,`${vs.length} wall vertices`);
 for(let i=0;i<vs.length;i+=4){const q=vs.slice(i,i+4),hi=Math.max(...q.map(y));
  for(const v of q)assert.ok(same(v,Math.abs(y(v)-hi)<1e-9?D.wallTop:D.wall),`wall ${i/4}: the head dark, the foot lit`);}
 for(let i=0;i<vs.length;i+=4){const q=vs.slice(i,i+4),ys=q.map(y);
  // Pass 2: down to the soffit, but at a rib's square end only to the rib risen to the field (no tab under the square fillet).
  const sq=q.filter(v=>{const [a,b]=st(v);return Math.max(Math.abs(a),Math.abs(b))>=WAVERLEY_W39_HALL.square-1e-6;});
  for(const v of sq)assert.ok(y(v)>=Y-.012-1e-6,`wall ${i/4} hangs ${(Y-y(v)).toFixed(3)} at the square`);
  assert.ok(Math.abs(Math.min(...ys)-soffit)<1e-6&&Math.abs(Math.max(...ys)-Y)<1e-6,`wall ${i/4} from ${Math.min(...ys).toFixed(3)} to ${Math.max(...ys).toFixed(3)}`);
  // On the axis side of its rib (inside the rib's inner edge, never past the middle line), and facing the axis.
  const p=q.map(st),along=Math.abs(p[0]![0]-p[1]![0])<1e-6&&Math.abs(p[0]![0]-p[2]![0])<1e-6?0:1,[s,t]=p[0]!,a=Math.abs(p[0]![along]!),k=Math.round(a/WAVERLEY_W39_HALL.pitch);
  assert.ok(p.every(x=>Math.abs(Math.abs(x[along]!)-a)<1e-6)&&Math.abs(a-(k*WAVERLEY_W39_HALL.pitch-w))<1e-6,`wall ${i/4} at ${a.toFixed(3)}, the inner edge of the rib at ${(k*WAVERLEY_W39_HALL.pitch).toFixed(3)}`);
  const n=[interior.normals[q[0]!*3]!,interior.normals[q[0]!*3+2]!],ns=n[0]*F.u[0]+n[1]*F.u[1],nt=n[0]*F.n[0]+n[1]*F.n[1];
  assert.ok(ns*s+nt*t<0&&Math.abs(interior.normals[q[0]!*3+1]!)<1e-6,`wall ${i/4} faces the axis`);}
});

// Pass 3 (w43 hall p2 score): no beaded lit line or dark hairline beside the ribs (their relief copies laid straight over them), and no
// jog where crossing ribs' walls meet (each wall stops at the crossing rib's edge).
test('W43 S5 1 pass 3: the ribs\' relief copies lie on the ribs, and each wall stops at the edges of the ribs crossing it',()=>{
 const P=WAVERLEY_HALL_PAINT,Y=H.height,C=WAVERLEY_W39_HALL,w=C.rib/2,key=(v:number)=>st(v).map(x=>x.toFixed(4)).join(',');
 const rib=new Set<string>();for(let v=0;v<interior.count;v++)if(same(v,P.stencil)&&y(v)<Y-.05)rib.add(key(v));
 let copies=0;for(let v=0;v<interior.count;v++)if((same(v,P.stencilLight)||same(v,P.stencilShade))&&y(v)<Y-.05){copies++;assert.ok(rib.has(key(v)),`a relief copy off its rib at ${key(v)}`);}
 assert.ok(copies>=rib.size,`${copies} copies on ${rib.size} rib points`);
 for(const {ends,facing}of w43RibWalls()){const k=Math.abs(facing[0])>Math.abs(facing[1])?1:0;
  for(const p of ends){const v=Math.abs(p[k]),j=Math.round(v/C.pitch);
   // (An end on the dome's ring, C.from, stays where the ring cuts it.)
   assert.ok(Math.abs(Math.hypot(p[0],p[1])-C.from)<1e-6||j<1||v>=C.square-1e-6||Math.abs(Math.abs(v-j*C.pitch)-w)<1e-6||Math.abs(v-j*C.pitch)>w+1e-6,`a wall end at ${v.toFixed(3)} inside the crossing rib at ${(j*C.pitch).toFixed(3)}`);}}
});

test('W43 S5 2: the garland slimmer - its middle at most 0.75 of wave 30\'s depth - and the frieze\'s cast halo lighter',()=>{
 const Dp=WAVERLEY_W30_GARLAND.depth,mid=(Dp.length-1)/2;
 assert.ok(Dp[mid]!<=.75*1.2,`depth ${Dp[mid]} over the bunch (wave 30: 1.2)`);
 const swag=bookingHallFriezeParts().filter(p=>p.kind==='swag'),i=swag.length/2,deep=swag[i]!.pts[3]![1]-swag[i]!.pts[0]![1];
 assert.ok(deep<=.75*1.8*1.2*bookingHallSwag(i/swag.length)[2],`the middle segment ${deep.toFixed(3)} deep`);
 assert.ok(WAVERLEY_W43_HALL.cast<=.6*WAVERLEY_W8_FRIEZE.cast,`cast ${WAVERLEY_W43_HALL.cast}`);
});

// Pass 3b: wave 12's night subdual reaches the sunk ribs - the night program's ornament band also under their soffit, the day's has none.
test('W43 S5 1 pass 3b: after dark the sunk ribs lose wave 12\'s ornament light as they did at the field',()=>{
 const Y=H.height,night=bookingHallRoomNight(0,true),day=bookingHallRoomNight(0,false),line=night.split('\n').find(l=>l.startsWith('float hallOrn'))??'';
 for(const y of [Y-.016,Y-.003,Y-.016-WAVERLEY_W43_HALL.ribDrop,Y-.003-WAVERLEY_W43_HALL.ribDrop])assert.ok(line.includes(`(${y.toFixed(3)})`),`band edge ${y.toFixed(3)} in ${line}`);
 assert.doesNotMatch(day,/hallOrn/);
});
