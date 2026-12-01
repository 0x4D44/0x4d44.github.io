// Wave 18, the concourse units (station baselines 7a84404b, "what blocks 9", S5 1-3): deep wedges of shade under each console and pier
// head with a lighter fascia between (was one even band), each bay's fascia in that bay's tone so whole bays part, and the plinth the
// same buff stone in shade (was a grey-olive paint).
import test from 'node:test';
import assert from 'node:assert/strict';
import {unpackWaverleyScene} from '../../core/waverley-data.ts';
import dataFile from '../src/data/waverley-scene.json' with {type:'json'};
import {rgb} from '../src/materials.ts';
import {CONCOURSE_CARVING_CELLS,concoursePlinthCourses,concourseUnitBatches,WAVERLEY_BLOCK_PAINT,WAVERLEY_CONCOURSE_UNIT,WAVERLEY_CONCOURSE_UNIT_IDS} from '../src/waverley-station-block.ts';

const data=unpackWaverleyScene(dataFile as never),U=WAVERLEY_CONCOURSE_UNIT,K=CONCOURSE_CARVING_CELLS;
const areas=WAVERLEY_CONCOURSE_UNIT_IDS.map(id=>data.buildings.find(b=>b.id===id)!);
const dressed=rgb(U.carved.stone);
type Batchish={count:number;positions:number[];colors:number[];uvs:number[]};
const quad=(b:Batchish,q:number)=>({p:[0,1,2,3].map(k=>[0,1,2].map(i=>b.positions[(q+k)*3+i]!)),c:b.colors.slice(q*3,q*3+3),c2:b.colors.slice((q+2)*3,(q+2)*3+3),uv:[0,1,2,3].map(k=>[b.uvs[(q+k)*2]!,b.uvs[(q+k)*2+1]!])});
const along=(a:number[],b:number[])=>Math.hypot(b[0]!-a[0]!,b[2]!-a[2]!);
/** The dressed stone's factor a colour is, or NaN when it is not the dressed stone's hue. */
const factor=(c:ArrayLike<number>):number=>{const f=c[0]!/dressed[0];return [1,2].every(i=>Math.abs(c[i]!/dressed[i]!-f)<1e-6)?f:NaN;};

test('W18 S5 1: under the cornice a deep wedge beside each console, widening upward, and a lighter fascia between',()=>{
 assert.ok(U.wedge<U.cast&&U.wedge**(1/2.2)<=.6,'the wedges deeper than the old band, at most 0.6x as seen');
 assert.ok(U.fasciaLit/U.wedge>=2.5,'the fascia between well lighter than the wedges');
 const [yW,yT]=[U.fascia[0]+U.fasciaLip,U.fascia[1]-U.coronaLine];
 for(const area of areas){const {stone,pools}=concourseUnitBatches([area],()=>0);let wedges=0,between=0;
  for(let q=0;q+3<stone.count;q+=4){const Q=quad(stone,q),ys=Q.p.map(p=>p[1]!);
   if(Math.abs(Math.min(...ys)-yW)>1e-6||Math.abs(Math.max(...ys)-yT)>1e-6)continue;
   const foot=Q.p.filter(p=>Math.abs(p[1]!-yW)<1e-6),head=Q.p.filter(p=>Math.abs(p[1]!-yT)<1e-6),f=factor(Q.c);
   if(foot.length!==2||head.length!==2||Number.isNaN(f))continue;
   const dw=along(head[0]!,head[1]!)-along(foot[0]!,foot[1]!);
   // A wedge: its head runs U.wedgeRun further along than its foot. The fascia between: its foot 2 x U.wedgeRun longer than its head.
   if(Math.abs(dw-U.wedgeRun)<1e-6){wedges++;assert.ok(f<=U.wedge*(1+U.carved.vary)+1e-9,`${area.id}: a wedge at ${f.toFixed(3)} x`);}
   if(Math.abs(dw+2*U.wedgeRun)<1e-6){between++;assert.ok(f>=U.fasciaLit*(1-U.carved.vary)-1e-9,`${area.id}: the fascia between at ${f.toFixed(3)} x`);}}
  assert.ok(wedges>=2*pools.length-2&&between>=pools.length-1,`${area.id}: ${wedges} wedges and ${between} lighter fascias for ${pools.length} bays`);
 }
});

test('W18 S5 1: each pier head\'s top flat at the wedge\'s depth, deeper than the cast shade under it',()=>{
 assert.ok(U.headDeep>0&&U.headDeep<U.consoleShadow,'the deep strip inside the head\'s shade');
 for(const area of areas){const {carved,pools}=concourseUnitBatches([area],()=>0),levels=Number(area.tags['building:levels']),yc=(levels>0?3*levels:U.height)-U.cornice-U.capital[1];
  let heads=0;
  for(let q=0;q+3<carved.count;q+=4){const Q=quad(carved,q),ys=Q.p.map(p=>p[1]!);
   if(!Q.uv.every(([u])=>u!>=K.pier[0]-1e-9&&u!<=K.pier[1]+1e-9)||Math.abs(Math.max(...ys)-yc)>1e-6)continue;
   assert.ok(Math.abs(Math.min(...ys)-(yc-U.headDeep))<1e-6&&Math.abs(Q.c[0]!-Q.c2[0]!)<1e-9,`${area.id}: a pier head's top strip`);
   assert.ok(Q.c[0]!<=U.carved.pier*(1+U.carved.vary)*U.wedge+1e-9,`${area.id}: a pier head at ${Q.c[0]!.toFixed(3)}`);heads++;}
  assert.ok(heads>pools.length,`${area.id}: ${heads} deep pier heads for ${pools.length} bays`);
 }
});

test('W18 S5 3: a bay\'s fascia lip in its own tone (its string course\'s), and neighbouring bays part by at least 0.75 x vary',()=>{
 assert.ok(U.carved.varyFloor>=.75,'no bay swings less than 0.75 x vary');
 let pairs=0;
 for(const area of areas){const {stone,carved}=concourseUnitBatches([area],()=>0);
  const lips:number[]=[],strings:number[]=[];
  for(let q=0;q+3<stone.count;q+=4){const Q=quad(stone,q),ys=Q.p.map(p=>p[1]!),f=factor(Q.c);
   if(!Number.isNaN(f)&&Math.abs(Math.min(...ys)-U.fascia[0])<1e-6&&Math.abs(Math.max(...ys)-(U.fascia[0]+U.fasciaLip))<1e-6)lips.push(f/U.sun);}
  const runs:number[]=[];
  for(let q=0;q+3<carved.count;q+=4){const Q=quad(carved,q);if(!Q.uv.every(([u])=>u!>=K.string[0]-1e-9&&u!<=K.string[1]+1e-9))continue;
   strings.push(Q.c[0]!/U.sun);runs.push(Q.c[0]!);}
  for(const s of strings)assert.ok(lips.some(l=>Math.abs(l-s)<1e-5),`${area.id}: no fascia lip in the string course's tone ${s.toFixed(4)}`);
  for(let k=1;k<runs.length;k++){const r=Math.abs(runs[k]!-runs[k-1]!)/U.sun;if(r>.5)continue;pairs++;// (a wall's last bay and the next wall's first may share a parity)
   if(r>1e-9)assert.ok(r>=2*U.carved.vary*U.carved.varyFloor-1e-6,`${area.id}: bays ${k-1}-${k} part by ${r.toFixed(3)}`);}
 }
 assert.ok(pairs>=20,`${pairs} neighbouring bays`);
});

test('W18 S5 3: the plinth courses the dressed stone in shade, warmer than the stone, not the grey-olive plinth paint',()=>{
 const courses=concoursePlinthCourses(),olive=rgb(WAVERLEY_BLOCK_PAINT.plinth);
 for(const c of courses){assert.ok(c[0]/c[1]>dressed[0]/dressed[1]&&c[2]/c[1]<dressed[2]/dressed[1],`a course ${c.map(v=>v.toFixed(3))} no warmer than the stone`);
  assert.ok(c[1]<dressed[1]*.7,'in shade: well under the lit stone');}
 for(const area of areas){const {trim}=concourseUnitBatches([area],()=>0);let found=[0,0],paint=0;
  for(let q=0;q+3<trim.count;q+=4){const c=trim.colors.slice(q*3,q*3+3);courses.forEach((r,i)=>{if(r.every((v,j)=>Math.abs(v-c[j]!)<1e-9))found[i]!++;});if(olive.every((v,j)=>Math.abs(v-c[j]!)<1e-9))paint++;}
  assert.ok(found[0]!>0&&found[1]!>0&&paint===0,`${area.id}: courses ${found}, ${paint} in the olive paint`);
 }
});

test('W18 S5 2: the dies\' sunk panel field well under the margin\'s stone',()=>{
 const L=(n:number)=>.2126*(n>>16)+.7152*((n>>8)&255)+.0722*(n&255);
 assert.ok(L(U.carved.panelField)<=.8*L(U.carved.stone),'the field at most 0.8x the margin');
 assert.ok(L(U.carved.panelField)>L(U.carved.soot),'the field over the soot of its shadowed edges');
});
