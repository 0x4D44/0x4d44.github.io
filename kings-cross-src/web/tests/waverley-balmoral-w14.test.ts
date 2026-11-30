// Wave 14 Balmoral (F1, F6; both frontage baselines on 7f37b527, wv-balmoral-east-end against R-wv2-a2, wv-waverley-bridge-mound against
// R-wv2-b): the bay stacks rise off the gables, one stone-capped bartizan a bay with none crowding another, shallower heads on the
// North Bridge front, a balustraded balcony on each street bay, sashes in the glass, and the stone toned by storey, bay and face.
import assert from 'node:assert/strict';
import test,{after} from 'node:test';
import * as THREE from 'three';
import {BALMORAL_COLOURS,BALMORAL_LEVELS,BALMORAL_SASH,BALMORAL_W14_TONE,BAY_TURRET,RELIEF_EAST,balmoralWeathering} from '../src/waverley-frontage-balmoral.ts';
import {rgb} from '../src/materials.ts';
import {buildWaverleyScene} from '../src/waverley-scene.ts';

const built=buildWaverleyScene({lighting:false});
after(()=>built.dispose());
const frontage=built.group.getObjectByName('waverley-frontage')!.userData.frontage,P=frontage.P as number,L=BALMORAL_LEVELS,top=P+L.cornice;
type V={x:number;y:number;z:number;n:number[];c:number[]};
const verts=(name:string):V[]=>{const m=built.group.getObjectByName(name) as THREE.Mesh,p=m.geometry.getAttribute('position'),nn=m.geometry.getAttribute('normal'),c=m.geometry.getAttribute('color'),out:V[]=[],v=new THREE.Vector3();
 for(let i=0;i<p.count;i++){v.fromBufferAttribute(p,i).applyMatrix4(m.matrixWorld);out.push({x:v.x,y:v.y,z:v.z,n:[nn.getX(i),nn.getY(i),nn.getZ(i)],c:c?[c.getX(i),c.getY(i),c.getZ(i)]:[1,1,1]});}return out;};
const paint=verts('waverley-frontage-structure'),facade=verts('waverley-balmoral-facade');
const is=(q:V,hex:number)=>{const c=rgb(hex);return q.c.every((v,i)=>Math.abs(v-c[i]!)<1e-3);};
const street=(frontage.hotel.bayGables as {x:number;z:number;apex:number;canted:boolean}[]).filter(b=>!b.canted);
// a street bay's outward normal: from its wall point to the mean of its facade vertices at the bay's floor (front and splay corners)
const normal=(b:{x:number;z:number})=>{const f=facade.filter(q=>Math.abs(q.y-(P+8.5))<1e-3&&Math.hypot(q.x-b.x,q.z-b.z)<5);
 const mx=f.reduce((s,q)=>s+q.x,0)/f.length-b.x,mz=f.reduce((s,q)=>s+q.z,0)/f.length-b.z,l=Math.hypot(mx,mz);return [mx/l,mz/l];};

test('wave 14 F1: the street bays\' stacks rise off their gables, not 3.6 m behind them (east-end x 320-480 y 200-240, x 700-930 y 270-320)',()=>{
 const cans=paint.filter(q=>is(q,0x7a6a5c));
 // on the gable: cans within 2.2 m in plan of the bay's wall point and over 2 m above its apex (wave 13: 3.6 m behind the wall, hidden)
 const onGable=street.filter(b=>cans.some(q=>Math.hypot(q.x-b.x,q.z-b.z)<2.2&&q.y>b.apex+2));
 assert.ok(onGable.length>=5,`${onGable.length} of ${street.length} street bays with a stack standing on the gable`);
});

test('wave 14 F1: one stone-capped bartizan a bay, on a fatter drum, none within 9 m of another or of the North Bridge corner turret',()=>{
 const tips=paint.filter(q=>Math.abs(q.y-(top+BAY_TURRET.tip))<1e-3);
 const axes:{x:number;z:number}[]=[];for(const q of tips)if(!axes.some(a=>Math.hypot(a.x-q.x,a.z-q.z)<.5))axes.push({x:q.x,z:q.z});
 assert.ok(axes.length>=4&&axes.length<=street.length,`${axes.length} bartizans on ${street.length} street bays`);
 const ne=frontage.hotel.corners.ne as number[];
 for(const a of axes){
  assert.ok(axes.every(o=>o===a||Math.hypot(o.x-a.x,o.z-a.z)>=9),`a bartizan at ${a.x.toFixed(1)},${a.z.toFixed(1)} crowds another`);
  assert.ok(Math.hypot(a.x-ne[0]!,a.z-ne[1]!)>=8,'clear of the North Bridge corner turret');
  const cap=paint.filter(q=>Math.hypot(q.x-a.x,q.z-a.z)<1.6&&q.y>top+BAY_TURRET.ring+.2&&q.y<top+BAY_TURRET.tip);
  assert.ok(cap.length&&!cap.some(q=>is(q,BALMORAL_COLOURS.lead)),'the cap is stone, not lead');
  const drum=paint.filter(q=>Math.hypot(q.x-a.x,q.z-a.z)<1.6&&Math.abs(q.y-(top+BAY_TURRET.ring))<1e-3&&is(q,BALMORAL_COLOURS.stone));
  assert.ok(Math.max(...drum.map(q=>Math.hypot(q.x-a.x,q.z-a.z)))>=1.0,'a drum a metre to its corners');
 }
});

test('wave 14 F1: on the North Bridge front the window heads stand under half as proud (east-end x 275-300 y 450-610)',()=>{
 assert.ok(RELIEF_EAST<=.5);
 // the first-floor head soffits (wave 12): a down-facing quad at P+11.83 from 0.06 to 0.78 m out, scaled on the east front
 const soffit=paint.filter(q=>is(q,BALMORAL_COLOURS.headShade)&&q.n[1]<-.99&&Math.abs(q.y-(P+11.83))<1e-3);
 const east=soffit.filter(q=>q.x>78&&q.z<-84),west=soffit.filter(q=>q.x<70&&q.z<-120);
 const reach=(s:V[],n:number[])=>{const d=s.map(q=>q.x*n[0]!+q.z*n[1]!);return Math.max(...d)-Math.min(...d);};
 // per head: split the soffits along the front where they break (heads 4.2 m apart, 2.9 m wide), each head's spread along the normal
 const heads=(s:V[],n:number[])=>{const t=(q:V)=>-q.x*n[1]!+q.z*n[0]!,o=[...s].sort((p,q)=>t(p)-t(q)),g:V[][]=[];
  for(const q of o){const h=g[g.length-1];if(h&&t(q)-t(h[h.length-1]!)<.6)h.push(q);else g.push([q]);}return g;};
 const eastDepth=Math.max(...heads(east,[.96,.27]).map(h=>reach(h,[.96,.27]))),westDepth=Math.max(...heads(west,[0,-1]).map(h=>reach(h,[0,-1])));
 assert.ok(eastDepth<=.4&&westDepth>=.65,`east-front heads ${eastDepth.toFixed(2)} m deep, Princes Street's ${westDepth.toFixed(2)} m`);
});

test('wave 14 F1: a balustraded first-floor balcony round every street bay',()=>{
 for(const b of street){const [nx,nz]=normal(b),out=(q:V)=>(q.x-b.x)*nx!+(q.z-b.z)*nz!;
  const slab=paint.filter(q=>is(q,BALMORAL_COLOURS.cornice)&&Math.abs(q.y-(P+8.5))<1e-3&&Math.hypot(q.x-b.x,q.z-b.z)<5&&out(q)>1.7);
  const balusters=paint.filter(q=>is(q,BALMORAL_COLOURS.stone)&&Math.abs(q.y-(P+9.3))<1e-3&&Math.hypot(q.x-b.x,q.z-b.z)<5&&out(q)>1.4).length/4;
  assert.ok(slab.length>=4&&balusters>=12,`the bay at ${b.x.toFixed(1)},${b.z.toFixed(1)}: ${slab.length} slab corners out past the bay, ${balusters} balusters`);
 }
});

test('wave 14 F1/F6: the sashes and the sky in the glass, and the stone toned by storey and bay and, by day only, by face',()=>{
 assert.ok(BALMORAL_SASH.bar>=.09&&BALMORAL_SASH.frame>=.06&&BALMORAL_SASH.sky[0]>BALMORAL_SASH.sky[1]&&BALMORAL_SASH.sky[1]>0);
 const s=balmoralWeathering();
 assert.match(s,/float wStorey = /);
 assert.match(s,/#if NUM_HEMI_LIGHTS > 0[\s\S]*hemisphereLights\[0\]\.skyColor[\s\S]*#endif/);
 const luma=(c:readonly number[])=>.2126*c[0]!+.7152*c[1]!+.0722*c[2]!;
 // the west face lifted toward honey (warmer: red gains more than blue), the street fronts darker and less yellow (blue loses least)
 const T=BALMORAL_W14_TONE;
 assert.ok(luma(T.west)>1.4&&T.west[0]>T.west[2],'west: lighter and warmer');
 assert.ok(luma(T.street)<.85&&T.street[2]>=T.street[1],'street fronts: darker, redder-browner, not yellower');
 assert.ok(T.storey>=.04&&T.storey<=.08);
});
