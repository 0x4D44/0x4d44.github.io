// Wave 20 Balmoral roofscape and stone (F1, F6; both frontage baselines 318381d5, wv-balmoral-east-end against R-wv2-a2,
// wv-waverley-bridge-mound against R-wv2-b): a taller upper slate stage, the dome-side bow's roof face, slim stacks and gables on the
// south front, and the Mound's west face lighter and mottled by day.
import assert from 'node:assert/strict';
import test,{after} from 'node:test';
import * as THREE from 'three';
import {BALMORAL_BOW_SLATE,BALMORAL_COLOURS,BALMORAL_LEVELS,BALMORAL_W19,BALMORAL_W19_WEST,BALMORAL_W20,BALMORAL_W20_STREET,BALMORAL_W20_WEST,MOUND_TOWER_RADIUS,WBE_EYE,balmoralWeathering} from '../src/waverley-frontage-balmoral.ts';
import {rgb} from '../src/materials.ts';
import {buildWaverleyScene} from '../src/waverley-scene.ts';

const built=buildWaverleyScene({lighting:false});
after(()=>built.dispose());
const frontage=built.group.getObjectByName('waverley-frontage')!.userData.frontage,P=frontage.P as number,L=BALMORAL_LEVELS,top=P+L.cornice,y1=top+.6;
type V={x:number;y:number;z:number;n:number[];c:number[]};
const m=built.group.getObjectByName('waverley-frontage-structure') as THREE.Mesh,pos=m.geometry.getAttribute('position'),nrm=m.geometry.getAttribute('normal'),col=m.geometry.getAttribute('color');
const paint:V[]=[];{const v=new THREE.Vector3();for(let i=0;i<pos.count;i++){v.fromBufferAttribute(pos,i).applyMatrix4(m.matrixWorld);paint.push({x:v.x,y:v.y,z:v.z,n:[nrm.getX(i),nrm.getY(i),nrm.getZ(i)],c:[col.getX(i),col.getY(i),col.getZ(i)]});}}
const is=(q:V,hex:number)=>{const c=rgb(hex);return q.c.every((v,i)=>Math.abs(v-c[i]!)<1e-3);};
const hotel=frontage.hotel as {bayGables:{x:number;z:number;canted:boolean}[];features:{kind:string;x:number;z:number;n:[number,number];sx?:number;sz?:number;pair?:boolean}[];corners:{west:[number,number]}};

test('wave 20 F1: the street fronts\' upper slate stage rises to BALMORAL_W20.ridge, still under 0.6 normal.y and clear of the west dome',()=>{
 const ridge=paint.filter(q=>is(q,BALMORAL_COLOURS.slate)&&Math.abs(q.y-(P+BALMORAL_W20.ridge))<.01&&q.n[1]<.6);
 assert.ok(ridge.length>=8,`${ridge.length} slate vertices on the raised ridge`);
 assert.ok(BALMORAL_W20.ridge>BALMORAL_W19.upper.ridge+1,'over a metre over wave 19\'s');
 const dome=hotel.corners.west;
 assert.ok(ridge.every(q=>Math.hypot(q.x-dome[0],q.z-dome[1])>=BALMORAL_W19.upper.dome-.6),'none inside the west dome\'s drum');
});

test('wave 20 F1: the dome-side bow\'s slate roof face rises BALMORAL_W20.domeRise, not a thin lens',()=>{
 const dome=hotel.corners.west,g=hotel.bayGables.filter(b=>!b.canted&&b.x<70).sort((a,b)=>Math.hypot(a.x-dome[0],a.z-dome[1])-Math.hypot(b.x-dome[0],b.z-dome[1]))[0]!;
 const roof=paint.filter(q=>is(q,BALMORAL_BOW_SLATE.colour)&&Math.hypot(q.x-g.x,q.z-g.z)<4.5&&q.y>=y1-1e-3);
 const rise=Math.max(...roof.map(q=>q.y))-y1;
 assert.ok(rise>=.95*BALMORAL_W20.domeRise,`the dome-side bow roof rises ${rise.toFixed(2)} m`);
});

test('wave 20 F1: off the street fronts the paired stacks stand taller and slimmer; the south front carries gables',()=>{
 const off=hotel.features.filter(f=>f.kind==='stack'&&f.pair&&!(f.n[1]<-.8||f.n[0]>.8));
 assert.ok(off.length>=4,`${off.length} paired stacks off the street fronts`);
 const S=BALMORAL_W20.stack;let tall=0;
 for(const f of off){
  // over the tallest cope any other stack reaches (P+chimney+0.8+0.9 and its 0.27 m cope), so a neighbour's stone is not counted
  const at=paint.filter(q=>Math.hypot(q.x-f.sx!,q.z-f.sz!)<1.6&&q.y>P+L.chimney+.8+S.lift&&(is(q,BALMORAL_COLOURS.stone)||is(q,BALMORAL_COLOURS.cornice)));
  if(!at.length)continue;// held under the Mound's sight line to the tower
  tall++;
  // the shafts' depth across the wall's normal: at most 2 (deep + cope) + a little
  const dep=at.map(q=>(q.x-f.sx!)*f.n[0]+(q.z-f.sz!)*f.n[1]);
  assert.ok(Math.max(...dep)-Math.min(...dep)<=2*(S.deep+.15)+.02,`the stack ${f.sx!.toFixed(1)} is ${(Math.max(...dep)-Math.min(...dep)).toFixed(2)} m deep`);
 }
 assert.ok(tall>=off.length/2,`${tall} of ${off.length} stand ${S.lift} m taller`);
 const south=hotel.features.filter(f=>f.kind==='gable'&&f.n[1]>.8);
 assert.ok(south.length>=3,`${south.length} gables on the south front`);
 assert.ok(hotel.features.some(f=>f.kind==='dormer'&&f.n[1]>.8),'dormers between them');
});

test('wave 20 F6: by day the west face is lighter and mottled; the night program (w19 false) is unchanged',()=>{
 const day=balmoralWeathering(true),night=balmoralWeathering(false);
 assert.ok(day.includes(`*${(BALMORAL_W19_WEST.lift*BALMORAL_W20_WEST.lift).toFixed(3)},wWest*wFull`),'the lift in the day program');
 assert.ok(day.includes(`min(${BALMORAL_W20_WEST.soot.toFixed(3)}*wSoot,${BALMORAL_W20_WEST.cap.toFixed(3)})`),'the west soot in the day program');
 assert.ok(!night.includes('wave 20'),'none of it at night');
 assert.ok(BALMORAL_W19_WEST.lift*BALMORAL_W20_WEST.lift>1.5);
});

test('wave 20 F6: the west paint lift and the street fronts\' lower warmth are in the day programs only',async()=>{
 const {createWaverleyGlow}=await import('../src/waverley-night.ts');const glow=createWaverleyGlow(built.group);
 try{
  const mat=m.material as THREE.Material&{onBeforeCompile?:(s:{vertexShader:string;fragmentShader:string;uniforms:Record<string,unknown>},r?:unknown)=>void};
  const text=(level:number)=>{glow.setLevel(level);const sh={vertexShader:THREE.ShaderLib.lambert.vertexShader,fragmentShader:THREE.ShaderLib.lambert.fragmentShader,uniforms:{}};mat.onBeforeCompile?.(sh as never,undefined);return sh.fragmentShader;};
  assert.ok(text(0).includes('balmoral-paint-west-begin'),'the day paint program lifts the west stone');
  assert.ok(!text(1).includes('balmoral-paint-west-begin'),'the night paint program does not');
 }finally{glow.setLevel(0);glow.dispose();}
 assert.ok(balmoralWeathering(true).includes('BALMORAL_W20_STREET')&&!balmoralWeathering(false).includes('BALMORAL_W20_STREET'),'the lower floors\' warmth by day only');
 assert.ok(BALMORAL_W20_STREET.low[0]>BALMORAL_W20_STREET.low[2],'redder, not bluer');
});

test('wave 20 pass 2: the south front ends in a stack, not an edge-on gable; no raised stack in the Waverley Bridge view\'s column to the tower',()=>{
 const south=hotel.features.filter(f=>f.n[1]>.8&&f.kind!=='stack').sort((a,b)=>a.x-b.x);
 assert.ok(south.length>=6&&south[0]!.kind!=='gable'&&south.at(-1)!.kind!=='gable','the south front\'s end bays carry no gable');
 assert.ok(hotel.features.some(f=>f.kind==='stack'&&f.n[1]>.8&&Math.abs(f.x-south.at(-1)!.x)<5),'a stack by its east end');
 const dials=built.group.getObjectByName('waverley-balmoral-clock-dials')!,box=new THREE.Box3().setFromObject(dials),c=box.getCenter(new THREE.Vector3());
 const [ex,,ez]=WBE_EYE,tx=c.x-ex,tz=c.z-ez,dt=Math.hypot(tx,tz);
 const col=hotel.features.filter(f=>f.kind==='stack'&&f.pair&&!(f.n[1]<-.8||f.n[0]>.8)&&Math.hypot(f.sx!-ex,f.sz!-ez)<dt&&Math.abs((f.sx!-ex)*tz-(f.sz!-ez)*tx)/dt<=MOUND_TOWER_RADIUS);
 assert.ok(col.length>=1,`${col.length} paired stacks in the column`);
 for(const f of col){const top=Math.max(...paint.filter(q=>Math.hypot(q.x-f.sx!,q.z-f.sz!)<1.6).map(q=>q.y));
  assert.ok(top<=P+L.chimney+.8+1.3+1.05+.01,`the stack at ${f.sx!.toFixed(1)},${f.sz!.toFixed(1)} tops ${(top-P).toFixed(2)} over P, not raised`);}
});
