// Waverley wave 45, gardens (C3; both city baselines on 6e336ca8): the Scott view's bank row of crowns each its own size, shape and
// seat (hung low, lifted on a forked bole, or as placed), and the castle view's flowering bank broken into runs by gaps
// (web/src/waverley-gardens-w45.ts, in waverley-city-ground.ts crownsOf and the trunks, and waverley-city-trees.ts leafSprites).
import test,{after} from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import {buildWaverleyScene} from '../src/waverley-scene.ts';
import * as G from '../src/waverley-city-ground.ts';
import * as W from '../src/waverley-gardens-w45.ts';
import {unpackWaverleyScene} from '../../core/waverley-data.ts';
import sceneFile from '../src/data/waverley-scene.json' with {type:'json'};

const scene=buildWaverleyScene({lighting:false}),data=unpackWaverleyScene(sceneFile);
after(()=>scene.dispose());
const T=scene.terrain;
const trees=G.placeTrees(T,new G.Footprints([...data.buildings,...data.roofs].map(b=>b.outer)));
const row=trees.filter(W.inW45Row);
const mesh=(name:string)=>{const m=scene.group.getObjectByName(name) as THREE.InstancedMesh|undefined;assert.ok(m,name);return m;};
const parts=(m:THREE.InstancedMesh,i:number)=>{const M=new THREE.Matrix4(),p=new THREE.Vector3(),q=new THREE.Quaternion(),s=new THREE.Vector3();m.getMatrixAt(i,M);M.decompose(p,q,s);return {p,q,s};};
const at=(m:THREE.InstancedMesh,x:number,z:number,dy=false)=>{const out:ReturnType<typeof parts>[]=[];for(let i=0;i<m.count;i++){const r=parts(m,i);if(Math.hypot(r.p.x-x,r.p.z-z)<(dy?3:1e-3))out.push(r);}return out;};
const cam=new THREE.PerspectiveCamera(50,1280/800,.1,1e5);cam.position.set(-240,5.81,10);cam.lookAt(-176,40,-51);cam.updateMatrixWorld();
const px=(x:number,y:number,z:number)=>{const v=new THREE.Vector3(x,y,z).project(cam);return [(v.x+1)*640,(1-v.y)*400];};
const program=(m:THREE.Material)=>{const sh={vertexShader:THREE.ShaderLib.lambert.vertexShader,fragmentShader:THREE.ShaderLib.lambert.fragmentShader,uniforms:{} as Record<string,THREE.IUniform>};
 m.onBeforeCompile(sh as never,undefined as never);return sh;};

test('W45 C3: the Scott row\'s crowns each their own size and shape, in three seats; tops spread; clear of the monument',()=>{
 const R=W.WAVERLEY_W45_ROW;
 assert.ok(row.length>=10&&row.length<=20,`${row.length} row trees`);
 const seats={low:0,lifted:0,placed:0};for(const t of row)seats[W.w45Seat(t)]++;
 assert.ok(seats.low>=2&&seats.lifted>=3&&seats.placed>=2,`seats ${JSON.stringify(seats)}`);
 const crowns=mesh('waverley-tree-crowns'),trunks=mesh('waverley-tree-trunks'),tops:number[]=[],ratios:number[]=[];
 for(const t of row){const c=at(crowns,t.x,t.z);assert.equal(c.length,1,`one crown at (${t.x}, ${t.z}), its x and z kept`);const {p,s}=c[0];
  tops.push(px(p.x,p.y+.55*s.y,p.z)[1]);ratios.push(s.y/Math.abs(s.x));
  // the bole runs up into the leaves: its top over the crown's underside, a lifted crown's by at least `keep` m
  const upright=(q:THREE.Quaternion)=>new THREE.Vector3(0,1,0).applyQuaternion(q).y;
  const b=at(trunks,t.x,t.z).filter(r=>upright(r.q)>.999);assert.ok(b.length>=1,'its bole');
  const top=Math.max(...b.map(r=>r.p.y+r.s.y/2));
  assert.ok(p.y-.45*s.y<=top-(W.w45Seat(t)==='lifted'?R.keep:0)+1e-6,`(${t.x}, ${t.z}) ${W.w45Seat(t)}: underside ${(p.y-.45*s.y).toFixed(2)} under the bole's top ${top.toFixed(2)}`);
  // MEASURED: the monument stands at Scott view x 575-735
  assert.ok(px(p.x+Math.abs(s.x),p.y,p.z)[0]<575,'left of the monument');}
 const spread=Math.max(...tops)-Math.min(...tops);assert.ok(spread>=150,`crown tops over ${spread.toFixed(0)} px of the view (6e336ca8: a level line)`);
 assert.ok(Math.max(...ratios)/Math.min(...ratios)>=1.8,'tall ovals and broad domes');
});

test('W45 C3: a lifted row tree\'s bole forks into two limbs, spread across the view, their forks under the crown and tips in it; pass 2: each limb tapered and bent',()=>{
 const L=W.WAVERLEY_W45_LIMBS,limbed=row.filter(W.w45HasLimbs),n=L.share.length;assert.ok(limbed.length>=3,`${limbed.length} limbed`);
 assert.ok(n>=3&&Math.abs(L.share.reduce((a,b)=>a+b,0)-1)<1e-9,'three pieces or more, the whole length');
 assert.ok(L.lean.every((v,k)=>v<.5&&(k===0||v<L.lean[k-1])),'a sweep up toward the crown, every piece under the specimen lean (.5)');
 assert.ok(L.radius.every((v,k)=>v<1&&(k===0||v<=.6*L.radius[k-1])),'a taper, about half piece by piece (p2: did not read)');
 assert.ok(L.lean.every((v,k)=>k===0||L.lean[k-1]-v>=.17&&L.lean[k-1]-v<=.35),'each piece 10-20 degrees steeper (p2)');
 const crowns=mesh('waverley-tree-crowns'),trunks=mesh('waverley-tree-trunks');let crooked=0;
 for(const t of limbed){const {p:cp,s:cs}=at(crowns,t.x,t.z)[0],under=cp.y-.45*cs.y,[tx]=px(t.x,under,t.z);
  const boleTop=Math.max(...at(trunks,t.x,t.z).filter(r=>new THREE.Vector3(0,1,0).applyQuaternion(r.q).y>.999).map(r=>r.p.y+r.s.y/2));
  const pieces=at(trunks,t.x,t.z,true).filter(r=>{const y=new THREE.Vector3(0,1,0).applyQuaternion(r.q).y;return y<.9998&&y>.6;}).map(({p,q,s})=>{const d=new THREE.Vector3(0,1,0).applyQuaternion(q);
   return {d,r:s.x,rz:s.z,foot:p.clone().addScaledVector(d,-(s.y/2-L.overlap*s.x)),tip:p.clone().addScaledVector(d,s.y/2-L.overlap*s.x)};});
  assert.equal(pieces.length,2*n,`two limbs of ${n} at (${t.x}, ${t.z})`);
  const xs:number[]=[];
  for(const sgn of [-1,1]){const chain=pieces.filter(c=>Math.sign(px(c.tip.x,c.tip.y,c.tip.z)[0]-tx)===sgn).sort((a,b)=>a.foot.y-b.foot.y);
   assert.equal(chain.length,n,'one limb each side of the bole in the view');
   chain.forEach((c,k)=>{if(k===0)return;const b=chain[k-1];
    assert.ok(c.foot.distanceTo(b.tip)<1e-3,'each piece from the last one\'s tip, no joint open');
    assert.ok(c.r<b.r&&c.d.y>b.d.y,'thinner and steeper up the limb');
    assert.ok(Math.abs(b.rz-c.r)<1e-3,'each piece tapered along its length to the next one\'s radius (g5: a square step at the joint)');
    if(c.d.angleTo(b.d)>.1)crooked++;});
   assert.ok(chain[0].foot.y<under-1,'the fork shows under the crown');
   const tip=chain[n-1].tip;assert.ok(tip.y>=boleTop+L.sink-1e-3&&boleTop-under>=W.WAVERLEY_W45_ROW.keep-1e-3,`the tip ${(tip.y-under).toFixed(2)} m into the leaves (p2: a cut tip under the crown)`);assert.ok(Math.hypot(tip.x-t.x,tip.z-t.z)<.8*Math.abs(cs.x),'the tip in the leaves');
   // the V is the first piece's, under the crown (pass 3: the pieces above sweep up near-upright, and the view's converging verticals
   // take the left limbs' whole run to 2-3 px)
   xs.push(px(chain[0].tip.x,chain[0].tip.y,chain[0].tip.z)[0]-px(chain[0].foot.x,chain[0].foot.y,chain[0].foot.z)[0]);}
  assert.ok(Math.min(Math.abs(xs[0]),Math.abs(xs[1]))>=4,`a V in the Scott view (${xs.map(v=>v.toFixed(0)).join(', ')} px)`);}
 const vs=program(trunks.material as THREE.Material).vertexShader,tp=vs.indexOf('W45 C3: a limb piece\'s taper');
 assert.ok(tp>0&&tp<vs.indexOf('vBarkW = ( modelMatrix * barkW ).xyz;')&&vs.includes('if ( w45K < 0.99 )'),'the taper in the bark program, before its world place; round trunks untouched');
 assert.ok(crooked>=limbed.length*2,`${crooked} bent joints (p1: straight sticks)`);
});

test('W45 C3: the castle bank broken into runs by gaps, a minority of its shrubs left out, in the bloom draw only',()=>{
 const K=W.WAVERLEY_W45_BANK,bm=mesh('waverley-bloom-shrubs');
 // leafNoiseV as the program has it
 const fr=(v:number)=>v-Math.floor(v),h=(x:number,y:number,z:number)=>{let a=fr(x*.3183099+.1)*17,b=fr(y*.3183099+.1)*17,c=fr(z*.3183099+.1)*17;return fr(a*b*c*(a+b+c));};
 const n=(x:number,y:number,z:number)=>{const i=[Math.floor(x),Math.floor(y),Math.floor(z)],f=[x-i[0],y-i[1],z-i[2]].map(v=>v*v*(3-2*v)),m=(a:number,b:number,t:number)=>a+(b-a)*t;
  const H=(dx:number,dy:number,dz:number)=>h(i[0]+dx,i[1]+dy,i[2]+dz);
  return m(m(m(H(0,0,0),H(1,0,0),f[0]),m(H(0,1,0),H(1,1,0),f[0]),f[1]),m(m(H(0,0,1),H(1,0,1),f[0]),m(H(0,1,1),H(1,1,1),f[0]),f[1]),f[2]);};
 let all=0,out=0;for(let i=0;i<bm.count;i++){const {p}=parts(bm,i);if(p.x<K.box[0]||p.x>K.box[1]||p.z<K.box[2]||p.z>K.box[3])continue;all++;if(n(p.x/K.run,p.z/K.run,7.5)<K.cut)out++;}
 assert.ok(all>=40,`${all} bank shrubs`);
 assert.ok(out/all>=.1&&out/all<=.3,`${out} of ${all} left out`);
 const vs=program(bm.material as THREE.Material).vertexShader,a=vs.indexOf('W45 C3: the bank broken by gaps');
 assert.ok(a>vs.indexOf('W44 C3: each bank shrub its own height'),'after W44\'s bank lines');
 assert.ok(vs.includes(`step( leafNoiseV( vec3( leafO.xz / ${K.run.toFixed(3)}, 7.5 ) ), ${K.cut.toFixed(3)} )`),'the gap noise');
 for(const nm of ['waverley-garden-crowns','waverley-tree-crowns','waverley-wood-crowns'])
  assert.ok(!program(mesh(nm).material as THREE.Material).vertexShader.includes('W45 C3: the bank'),`${nm}: not the bank's lines`);
});
