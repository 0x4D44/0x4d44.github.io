// Wave 45 Balmoral carving and corner cap (F1, F6; both frontage baselines 6e336ca8; wv-balmoral-east-end against R-wv2-a2): the street
// fronts' pediments a pale raking cornice over a shaded tympanum, triangular and segmental alternating, in relief where wave 13's heads
// stand and painted in the facade program over every other street window.
import assert from 'node:assert/strict';
import test,{after} from 'node:test';
import * as THREE from 'three';
import {BALMORAL_COLOURS,BALMORAL_LEVELS as L} from '../src/waverley-frontage-balmoral.ts';
import {BALMORAL_W45_PAINT as T,BALMORAL_W45_PEDIMENT as S,balmoralPedimentW45,pedimentInnerW45,pedimentOutlinesW45} from '../src/waverley-balmoral-w45.ts';
import {BALMORAL_W44_TONE} from '../src/waverley-balmoral-w44.ts';
import {DERIVATIVES,Glsl,Mat,type Value} from './glsl.ts';
import {rgb} from '../src/materials.ts';
import {buildWaverleyScene} from '../src/waverley-scene.ts';

const built=buildWaverleyScene({lighting:false});
after(()=>built.dispose());
const frontage=built.group.getObjectByName('waverley-frontage')!.userData.frontage,P=frontage.P as number;
type V={x:number;y:number;z:number;n:number[];c:number[]};
const m=built.group.getObjectByName('waverley-frontage-structure') as THREE.Mesh,pos=m.geometry.getAttribute('position'),nor=m.geometry.getAttribute('normal'),col=m.geometry.getAttribute('color');
const paint:V[]=[];{const v=new THREE.Vector3();for(let i=0;i<pos.count;i++){v.fromBufferAttribute(pos,i).applyMatrix4(m.matrixWorld);paint.push({x:v.x,y:v.y,z:v.z,n:[nor.getX(i),nor.getY(i),nor.getZ(i)],c:[col.getX(i),col.getY(i),col.getZ(i)]});}}
const is=(q:V,hex:number)=>{const c=rgb(hex);return q.c.every((v,i)=>Math.abs(v-c[i]!)<1e-3);};
const luma=(c:readonly number[])=>.2126*c[0]!+.7152*c[1]!+.0722*c[2]!;

test('wave 45 F1: each pediment\'s raking edges move in by the border, square to the edge; its base stays the shelf\'s',()=>{
 for(const swap of [false,true]){const o=pedimentOutlinesW45(1,P,swap);
  for(const outline of [o.first,o.second]){const inner=pedimentInnerW45(outline,S.border);
   assert.equal(inner.length,outline.length);
   assert.ok(inner.every(p=>Math.abs(p[1]-outline[0]![1])<1e-9||p[1]>outline[0]![1]),'nothing under the base');
   assert.ok(Math.abs(inner[0]![1]-outline[0]![1])<1e-9&&Math.abs(inner[1]![1]-outline[0]![1])<1e-9,'the base corners on the base');
   for(let i=1;i<outline.length;i++){const a=outline[i]!,b=outline[(i+1)%outline.length]!,l=Math.hypot(b[0]-a[0],b[1]-a[1]);
    for(const p of [inner[i]!,inner[(i+1)%inner.length]!]){const d=((p[0]-a[0])*(b[1]-a[1])-(p[1]-a[1])*(b[0]-a[0]))/l;
     assert.ok(Math.abs(Math.abs(d)-S.border)<1e-9,`edge ${i}: ${Math.abs(d).toFixed(4)} m in`);}}}}
 // at the east end's ~8 px/m the border holds at least ~2.5 px and the tympanum stays at least 0.3 m tall
 assert.ok(S.border>=.3);
 for(const outline of Object.values(pedimentOutlinesW45(1,P,false)).concat(Object.values(pedimentOutlinesW45(1,P,true)))){
  const inner=pedimentInnerW45(outline,S.border);assert.ok(Math.max(...inner.map(p=>p[1]))-outline[0]![1]>=.3,'a tympanum to see');}
});

test('wave 45 F1: on the street fronts the pediments are a pale raking cornice over a darker tympanum, alternating triangle and segment',()=>{
 const street=(q:V)=>q.n[2]<-.8||q.n[0]>.8;
 const tym=paint.filter(q=>is(q,S.tympanum)&&street(q));
 // MEASURED 132: eleven relief bays (wave 13 places a head only where a whole bay fits on an OSM edge), 3 + 9 vertices each
 assert.ok(tym.length>=10*12,`${tym.length} tympanum vertices on the street fronts`);
 assert.ok(luma(rgb(S.tympanum))<.6*luma(rgb(BALMORAL_COLOURS.cornice)),'the tympanum well under the cornice\'s dressing');
 assert.ok(!paint.some(q=>is(q,S.tympanum)&&q.n[0]<-.8),'the Mound face\'s heads stay one tone (wave 20)');
 // each floor's tympanum apexes: the triangle's and the segment's at different heights, both present on each floor
 const apex=(outline:[number,number][])=>Math.max(...pedimentInnerW45(outline,S.border).map(p=>p[1]));
 const plain=pedimentOutlinesW45(1,P,false),swapped=pedimentOutlinesW45(1,P,true);
 for(const [floor,a,b] of [['first',apex(plain.first),apex(swapped.first)],['second',apex(plain.second),apex(swapped.second)]] as const){
  assert.ok(Math.abs(a-b)>.02,`${floor}: the two heads' tympana differ`);
  const at=(y:number)=>tym.filter(q=>Math.abs(q.y-y)<1e-3).length;
  // MEASURED: ten of the eleven relief bays fall on even bays, so one swaps (a segment's crown is two fan vertices, a triangle's apex one)
  // re-pinned (Waverley wave 46 balmoral, F1 deliberately: the relief heads alternate in placing order, waverley-balmoral-w46.ts, so six
  // pairs are triangle-first and five segment-first, MEASURED 6/10 and 12/5 apex vertices; same assertion; was at(a)>=8&&at(b)>=1)
  assert.ok(at(a)>=5&&at(b)>=5,`${floor} floor: ${at(a)} and ${at(b)} apexes of the two heads`);}
 // the raking cornice in the dressing beside each tympanum
 const border=paint.filter(q=>is(q,BALMORAL_COLOURS.cornice)&&street(q)&&q.y>P+12-1e-3&&q.y<P+12.9);
 assert.ok(border.length>=tym.filter(q=>q.y<P+13).length,'a cornice round every first-floor tympanum');
});

const code=balmoralPedimentW45('1.0',{below:L.below,cornice:L.cornice,bay:L.bay,band:BALMORAL_W44_TONE.bands}).split('// balmoral-pediment-45-begin')[1]!
 .split('// balmoral-pediment-45-end')[0]!.replace(/^\s*#.*$/gm,'').replaceAll('hemisphereLights[0].skyColor','sky');
const I4=new Mat(4,[1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1]),tan=[.13,.1,.075];
/** the block on one street-front fragment: bay `bay`, `x` m off the window's axis, `y` m over the street; its stone `tan`, under wave
 *  44's band shade where that falls (it runs first), and the result over `tan` */
const W44B=BALMORAL_W44_TONE.bands,inBand=(y:number)=>W44B.at.some(a=>y>a-W44B.h&&y<a);
const paintAt=(bay:number,x:number,y:number,o:{n?:number[];sky?:number;own?:number}={})=>{DERIVATIVES.width=.0005;
 const vars:Record<string,Value>={diffuseColor:[...tan.map(v=>v*(inBand(y)?W44B.k:1)),1],vNormal:[...o.n??[0,0,-1]],viewMatrix:I4,balmoral42Own:o.own??0,
  vMapUv:[bay+.5+x/L.bay,(y+L.below)/(L.below+L.cornice)],sky:[o.sky??.7,o.sky??.7,o.sky??.7]};
 new Glsl('').run(code,{vars});return luma((vars.diffuseColor as number[]).slice(0,3))/luma(tan);};

test('wave 45 F1: by day every street window\'s first- and second-floor head is painted as a pediment, a pale raking cornice over a shadow line and a shaded tympanum',()=>{
 for(const [r,[head,hw,rise]] of T.rows.entries())for(const bay of [20,21]){const yb=head+T.base,seg=(r===0)===(bay%2===1);
  const top=(x:number)=>yb+rise*(seg?1-(x/hw)**2:1-Math.abs(x)/hw);
  for(const x of [0,.3*hw]){
   const cornice=paintAt(bay,x,top(x)-T.border/2),line=paintAt(bay,x,top(x)-T.border-T.shadow/2),tym=paintAt(bay,x,yb+.06);
   assert.ok(cornice>2*tym&&cornice>1.1,`row ${r+1} bay ${bay} x ${x.toFixed(2)}: the cornice lit (${cornice.toFixed(2)}) over the tympanum`);
   assert.ok(line<.8*tym&&tym<.85,`row ${r+1} bay ${bay}: a shadow line (${line.toFixed(2)}) over the tympanum (${tym.toFixed(2)})`);}
  // the wall clear of the head is untouched
  assert.equal(paintAt(bay,hw+.3,yb+.1),1,'beside the head, untouched');}
 // the two shapes differ at the same point: 0.85 of the way out a triangle's edge (0.15 of its rise) is under a segment's (0.28)
 const [head,hw,rise]=T.rows[0]!,y=head+T.base+rise*.2;
 assert.ok(paintAt(20,.85*hw,y)<=1&&paintAt(21,.85*hw,y)>1.1,`triangle on even bays, segment on odd, on the first floor (${paintAt(20,.85*hw,y).toFixed(2)}, ${paintAt(21,.85*hw,y).toFixed(2)})`);
});

test('wave 45 F1: the painted pediments only by day, only on the street fronts and not on the ground floor\'s own tile',()=>{
 const [head]=T.rows[0]!,y=head+T.base+.06;
 assert.ok(paintAt(20,0,y)<.9,'by day on the north front');
 assert.ok(paintAt(20,0,y,{n:[1,0,0]})<.9,'and the east');
 assert.equal(paintAt(20,0,y,{sky:.05}),1,'not at night');
 assert.equal(paintAt(20,0,y,{n:[-1,0,0]}),1,'not on the Mound face');
 assert.equal(paintAt(20,0,y,{n:[0,1,0]}),1,'not on a roof');
 assert.equal(paintAt(20,0,y,{own:1}),1,'not where wave 42\'s tiles own the face');
});
