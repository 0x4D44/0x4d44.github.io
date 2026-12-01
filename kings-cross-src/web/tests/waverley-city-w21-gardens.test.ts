// Wave 21 city C3 (Princes Street Gardens): undergrowth on the rock-foot bank's slope, the birch against the crag, fewer small bank
// crowns in the castle frame, soft mown band edges near the eye, and benches along the Scott view's upper path (waverley-city-ground.ts).
import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import {buildWaverleyScene} from '../src/waverley-scene.ts';
import * as G from '../src/waverley-city-ground.ts';
import {unpackWaverleyScene} from '../../core/waverley-data.ts';
import sceneFile from '../src/data/waverley-scene.json' with {type:'json'};

const scene=buildWaverleyScene({lighting:false}),data=unpackWaverleyScene(sceneFile),T=scene.terrain;
test.after(()=>scene.dispose());
const trees=G.placeTrees(T,new G.Footprints([...data.buildings,...data.roofs].map(b=>b.outer)));
const inBox=(t:{x:number;z:number},b:readonly number[])=>t.x>=b[0]&&t.x<=b[1]&&t.z>=b[2]&&t.z<=b[3];
const program=(m:THREE.Material)=>{const {vertexShader,fragmentShader}=THREE.ShaderLib.lambert!,sh={vertexShader,fragmentShader,uniforms:{}};m.onBeforeCompile(sh as never,undefined as never);return sh;};
const castle=()=>{const c=new THREE.PerspectiveCamera(45,1280/800,.1,5000);c.position.set(-600,12.4,30);c.lookAt(-595,80,372);c.updateMatrixWorld();return c;};
const px=(c:THREE.Camera,x:number,y:number,z:number)=>{const v=new THREE.Vector3(x,y,z).project(c);return [(v.x+1)*640,(1-v.y)*400];};

test('W21 C3: the rock-foot bank\'s slope under the shrubs is undergrowth, not stretched rock',()=>{
 const U=(G as unknown as {BANK_UNDERGROWTH?:typeof G.BANK_UNDERGROWTH}).BANK_UNDERGROWTH;assert.ok(U,'BANK_UNDERGROWTH');
 // MEASURED (Node raycast from the castle eye): the smeared band, x 730-880, y 560-600, is the drape at these points
 for(const [x,z]of [[-625,265],[-634,264],[-646,263],[-653,263]] as const)
  assert.ok(G.bankUndergrowth(x,z,T.heightAt(x,z),G.slopeOf(T,x,z))>.5,`undergrowth at ${x},${z}`);
 // the shrubs that floated (castle view x 760-990, y 555-615) stand in it
 const cam=castle(),bank=trees.filter(t=>t.tone===G.ROCK_FOOT.bank.tone).filter(t=>{const [sx,sy]=px(cam,t.x,t.y,t.z);return sx>=760&&sx<=990&&sy>=555&&sy<=615;});
 assert.ok(bank.length>=20,`${bank.length} bank shrubs in the box`);
 const under=bank.filter(t=>G.bankUndergrowth(t.x,t.z,T.heightAt(t.x,t.z),G.slopeOf(T,t.x,t.z))>0).length;
 assert.ok(under/bank.length>.8,`${under} of ${bank.length} on the undergrowth`);
 // not the lawn, not the bare crag above, not outside the belt
 assert.equal(G.bankUndergrowth(-625,265,T.heightAt(-625,265),U.slope[0]-1),0,'a gentle cell keeps its grass');
 assert.equal(G.bankUndergrowth(-625,265,U.to+.1,60),0,'the crag above the bank stays rock');
 assert.equal(G.bankUndergrowth(-400,265,12,60),0,'only in the rock-foot box');
});

test('W21 C3: the birch\'s crown stands against the crag, reaching down to its trunk',()=>{
 const b=trees.find(t=>t.birch)!;assert.ok(b);
 // MEASURED on the 8987e54d capture: the dark crag shows between the canopies at castle view x 700-735, y 450-530
 const [x]=px(castle(),b.x,b.y+b.height*.6,b.z);assert.ok(x>=700&&x<=735,`the birch at x ${x.toFixed(0)}`);
 assert.ok(G.BIRCH_SPECIMEN.depth>=.68&&G.BIRCH_SPECIMEN.depth<=.75,'the crown well down the stem, a bare trunk still under it');
});

test('W21 C3: fewer bank crowns in the castle frame: the small ones gone, most big garden crowns kept',()=>{
 const Th=(G as unknown as {GARDEN_THIN?:typeof G.GARDEN_THIN}).GARDEN_THIN;assert.ok(Th,'GARDEN_THIN');
 const pip=(x:number,z:number,p:readonly (readonly number[])[])=>{let y=false;for(let i=0,j=p.length-1;i<p.length;j=i++)if((p[i][1]>z)!==(p[j][1]>z)&&x<(p[j][0]-p[i][0])*(z-p[i][1])/(p[j][1]-p[i][1])+p[i][0])y=!y;return y;};
 const ring=G.LANDUSE.areas.grass.find(rs=>pip(...G.GARDEN_BANK.at,rs[0]))![0];
 const fill=trees.filter(t=>t.kind==='wood'&&!t.full&&!t.hung&&inBox(t,Th.box)&&pip(t.x,t.z,ring)&&!G.LANDUSE.areas.wood.some(w=>pip(t.x,t.z,w[0])));
 const small=fill.filter(t=>t.height<G.GARDEN_CROWN.bankFrom).length,big=fill.filter(t=>t.height>=G.GARDEN_CROWN.bankFrom).length;
 // pass 2 (landing scorer: 24 fewer made no visible difference): no small one, about a third of the big ones gone (8987e54d: 40 small, 46 big, MEASURED)
 assert.equal(small,0,`${small} small crowns`);assert.ok(big>=25&&big<=40,`${big} big crowns`);
});

test('W21 C3 pass 2: the undergrowth is broken into shrub masses in the ground\'s program, and the Castle\'s rock face leaves it green',()=>{
 const D=(G.BANK_UNDERGROWTH as unknown as {detail?:{mass:number;leaf:number;shade:readonly number[];leafShade:readonly number[];fade:readonly number[]}}).detail;assert.ok(D,'BANK_UNDERGROWTH.detail');
 const cover=scene.group.getObjectByName('waverley-ground-cover') as THREE.Mesh,fs=program(cover.material as THREE.Material).fragmentShader;
 assert.ok(fs.includes(`tuftNoise( ugP / ${D.mass.toFixed(3)} )`)&&fs.includes(`smoothstep( ${D.fade[0].toFixed(3)}, ${D.fade[1].toFixed(3)}, ugPx / ${D.leaf.toFixed(3)} )`),'masses and leaves');
 assert.ok(D.mass>=1&&D.mass<=3&&D.leaf<D.mass&&D.shade[0]<.7&&D.shade[1]>1.1,'shrub-sized masses, light and shade between them');
 // castleRockFace (waverley-city.ts) runs after the cover's own map: a green pixel keeps its paint
 const rf=fs.indexOf('// castle-rock-face-begin'),ex=fs.indexOf('steep *= 1.0-smoothstep(0.15,0.35,(diffuseColor.g-max(diffuseColor.r,diffuseColor.b))');
 assert.ok(rf>0&&ex>rf&&ex<fs.indexOf('// castle-rock-face-end'),'the green paint exempt from the rock face');
});

test('W21 C3: the mown bands\' edges are soft near the eye',()=>{
 const M=G.LAWN_MOWN as unknown as {soft?:number};assert.ok(M.soft&&M.soft>=.2&&M.soft<=.5,'a band edge over a fifth to a half of a band');
 const cover=scene.group.getObjectByName('waverley-ground-cover') as THREE.Mesh,fs=program(cover.material as THREE.Material).fragmentShader;
 assert.ok(fs.includes(`/ ( 3.14159265 * max( mownW, ${M.soft.toFixed(3)} ) )`),'the ramp at least the soft width');
});

test('W21 C3: park benches line the Scott view\'s upper path, facing it',()=>{
 const mesh=scene.group.getObjectByName('waverley-garden-benches') as THREE.InstancedMesh;assert.ok(mesh,'one instanced draw');
 assert.equal(mesh.geometry.getAttribute('position').count/3,48);
 const B=G.GARDEN_BENCHES,bs=G.gardenBenches(T,trees);assert.equal(mesh.count,bs.length);
 assert.ok(bs.length>=8&&bs.length<=16,`${bs.length} benches`);
 const cam=new THREE.PerspectiveCamera(50,1280/800,.1,5000);cam.position.set(-240,5.81,10);cam.lookAt(-176,40,-51);cam.updateMatrixWorld();
 let seen=0;
 for(const b of bs){assert.ok(inBox(b,B.box));
  // its front (+z turned by rot) faces the nearest path point
  let best=Infinity,nx=0,nz=0;for(const p of G.LANDUSE.paths)for(let i=0;i+1<p.line.length;i++){const [a,c]=[p.line[i],p.line[i+1]],dx=c[0]-a[0],dz=c[1]-a[1],t=Math.max(0,Math.min(1,((b.x-a[0])*dx+(b.z-a[1])*dz)/(dx*dx+dz*dz||1))),qx=a[0]+t*dx,qz=a[1]+t*dz,d=Math.hypot(b.x-qx,b.z-qz);if(d<best){best=d;nx=qx;nz=qz;}}
  assert.ok(best>=B.off-.3&&best<=B.off+.3,`${best.toFixed(2)} m off the path`);
  assert.ok((Math.sin(b.rot)*(nx-b.x)+Math.cos(b.rot)*(nz-b.z))/best>.9,'facing the path');
  assert.ok(trees.every(t=>Math.hypot(t.x-b.x,t.z-b.z)>=B.clear),'clear of the trees');
  const v=new THREE.Vector3(b.x,b.y+.5,b.z).project(cam);if(v.z<1&&Math.abs(v.x)<1&&Math.abs(v.y)<1)seen++;}
 assert.ok(seen>=8,`${seen} in the Scott view`);
});
