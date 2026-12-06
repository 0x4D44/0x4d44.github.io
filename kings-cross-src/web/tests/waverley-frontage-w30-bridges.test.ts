// Wave 30 bridges (frontage baselines 4a847bfc): North Bridge's far lamp standards graded, not black (F3); its rib webs strapped at every
// segment joint (F3); its parapet lit as painted iron under lamplight at night, not saturated blue and black (F3 night).
import assert from 'node:assert/strict';
import test,{after} from 'node:test';
import * as THREE from 'three';
import {buildWaverleyScene} from '../src/waverley-scene.ts';
import {loadWaverleyLamps} from '../src/waverley-lamps.ts';
import {NB_IRON_DAY,NB_LAMP_HEADS,NB_STANDARD,nbIronDayGlsl} from '../src/waverley-bridge-lamps.ts';
import {NORTH_RIB_PLATES} from '../src/waverley-bridges-w29.ts';
import {NORTH_PARAPET} from '../src/waverley-frontage-bridges.ts';
import {createWaverleyGlow,NB_PARAPET_NIGHT} from '../src/waverley-night.ts';
import {rgb} from '../src/materials.ts';
import {Glsl} from './glsl.ts';
const scene=buildWaverleyScene({lighting:false});
after(()=>scene.dispose());
const luma=(c:readonly number[])=>.2126*c[0]!+.7152*c[1]!+.0722*c[2]!;

test('wave 30 F3: a far standard keeps a share of the painted tone, lighter than black iron, darker than the near ones',()=>{
 const iron=rgb(NB_STANDARD.iron),day=rgb(NB_IRON_DAY.day);
 const at=(far:number)=>{const vars={vColor:[...iron],diffuseColor:[...iron,1],uNbLanternNight:0,vViewPosition:[0,0,far]};new Glsl('').run(nbIronDayGlsl(iron,day),{vars});return (vars.diffuseColor as number[]).slice(0,3);};
 const near=luma(at(70)),mid=luma(at((NB_IRON_DAY.fade[0]!+NB_IRON_DAY.fade[1]!)/2)),far=luma(at(400));
 assert.ok(far>1.5*luma(iron),`far ${far.toFixed(4)} over black iron ${luma(iron).toFixed(4)}`);
 assert.ok(near>mid&&mid>far,'graded with distance');
 assert.ok(NB_IRON_DAY.far>=.3&&NB_IRON_DAY.far<=.5,'still dark iron against the sky (the w29 p1 scorers)');
});

test('wave 30 F3: a cover strap at every segment joint of each outer rib\'s west web, at least 0.4 m wide, a clear step under the plates',()=>{
 const c=(scene.parts.buildings.getObjectByName('waverley-frontage-structure') as THREE.Mesh).geometry.getAttribute('color'),[r,g,b]=rgb(NORTH_RIB_PLATES.strap);
 let n=0;for(let i=0;i<c.count;i++)if(Math.abs(c.getX(i)-r!)<1e-4&&Math.abs(c.getY(i)-g!)<1e-4&&Math.abs(c.getZ(i)-b!)<1e-4)n++;
 assert.equal(n,3*23*4,'23 straps a rib, three ribs');
 assert.ok(2*NORTH_RIB_PLATES.half>=.4,'about 3.6 px on the right span');
 assert.ok(luma(rgb(NORTH_RIB_PLATES.strap))<.7*luma(rgb(NORTH_RIB_PLATES.alt)),'reads at native size');
});

test('wave 30 F3 night: the North Bridge parapet\'s deck-side faces lit grey-warm, not moonlit blue and black; only at night, only the parapet',()=>{
 const mesh=scene.group.getObjectByName('waverley-frontage-structure') as THREE.Mesh,deck=mesh.geometry.getAttribute('northBridgeDeck'),col=mesh.geometry.getAttribute('color');
 const [fr,fg,fb]=rgb(NORTH_PARAPET.frame);let frames=0,marked=0;
 for(let i=0;i<deck.count;i++)if(Math.abs(col.getX(i)-fr!)<1e-4&&Math.abs(col.getY(i)-fg!)<1e-4&&Math.abs(col.getZ(i)-fb!)<1e-4){frames++;if(deck.getX(i)<-10)marked++;}
 assert.ok(frames>500&&marked===frames,`${marked} of ${frames} parapet frame vertices marked`);
 const glow=createWaverleyGlow(scene.group);
 try{
  const compile=()=>{const s={uniforms:{},vertexShader:THREE.ShaderLib.lambert!.vertexShader,fragmentShader:THREE.ShaderLib.lambert!.fragmentShader};(mesh.material as THREE.Material).onBeforeCompile(s as never,undefined as never);return s.fragmentShader;};
  glow.setLevel(0);assert.ok(!compile().includes('north-bridge-parapet-night'),'not in the day program');
  glow.setLevel(1);const code=compile().split('// north-bridge-parapet-night-begin')[1]!.split('// north-bridge-parapet-night-end')[0]!.replaceAll('reflectedLight.directDiffuse','rlDirect').replaceAll('reflectedLight.indirectDiffuse','rlIndirect');glow.setLevel(0);
  // pass 2 (the w30 bridges p1 HOLD score: a flat warm wash): pools at each lantern, moonlight between them
  const moon=[0,.022,.18],head=NB_LAMP_HEADS[2]!,run=(albedo:readonly number[],nbDeck:number,sun=0,at:readonly number[]=[head[0]+7.68,head[2]-2.16])=>{
   const vars={vNorthBridgeDeck:nbDeck,vBridgeSun:sun,uStationLampLevel:1,vStationLampWorld:[at[0]!,head[1]-8,at[1]!],vStationLampNormal:[0,1,0],diffuseColor:[...albedo,1],totalEmissiveRadiance:[0,0,0],rlDirect:[...moon],rlIndirect:[0,0,0]};
   new Glsl('').run(code,{vars});
   return [0,1,2].map(k=>(vars.rlDirect as number[])[k]!+(vars.rlIndirect as number[])[k]!+(vars.totalEmissiveRadiance as number[])[k]!);};
  // the east parapet 8 m out from the lantern (the lamps stand alternately ~4 m each side of the centreline, the parapets ~12 m), and
  // half way along to the next lamp on that side (18 m along the bridge, which runs about 0.27,0.96)
  const between=[head[0]+7.68+4.86,head[2]-2.16+17.3];
  const coping=rgb(0xeee8d6),pool=run(coping,-18),off=run(coping,-18,0,between),frame=run(rgb(NORTH_PARAPET.frame),-18,0,between);
  assert.ok(luma(pool)>1.5*luma(off)&&pool[0]!/pool[2]!>off[0]!/off[2]!,`a pool by the lamp ${pool.map(v=>v.toFixed(3))}, moonlit between ${off.map(v=>v.toFixed(3))}`);
  assert.ok(luma(pool)<.25,'warm, well under noon');
  assert.ok(frame[0]!>.1*frame[2]!&&frame[2]!>2*frame[0]!,`the frame moonlit blue between lamps, not saturated (BASE red 0): ${frame.map(v=>v.toFixed(3))}`);
  assert.ok(luma(run(rgb(0xd6d6cf),-18))<luma(pool),'the panels under the coping');
  assert.deepEqual(run(rgb(NORTH_PARAPET.frame),18),moon,'the arches (positive deck) untouched');
  // pass 3 (the w30 bridges p2 HOLD score: the Calton view's coping at or over its noon, flat): the coping keeps under half its moon and a
  // small, short lamp share
  assert.ok(NB_PARAPET_NIGHT.copingMoon<=.5&&NB_PARAPET_NIGHT.band<=.1&&NB_PARAPET_NIGHT.pool[0]!<=3,'the coping dim, the pool short');
  assert.ok(luma(run(coping,-18,0,between))<luma(moon),`the coping between lamps under the untouched moon: ${luma(run(coping,-18,0,between)).toFixed(4)}`);
  const outward=run(rgb(NORTH_PARAPET.frame),-18,.3);
  assert.ok(Math.abs(luma(outward)-luma(moon))<1e-6&&outward[0]!>0,'the outward faces only the moon, greyed alike');
 }finally{glow.dispose();}
});

test('wave 30 pass 2: the night pools sit at the loaded North Bridge standards\' lanterns',async()=>{
 const lamps=await loadWaverleyLamps((x,z)=>scene.terrain.heightAt(x,z),false,scene.group);
 try{
  const m=lamps.group.getObjectByName('north-bridge-lamp-standards') as THREE.InstancedMesh,M=new THREE.Matrix4();
  assert.equal(m.count,NB_LAMP_HEADS.length);
  for(let i=0;i<m.count;i++){m.getMatrixAt(i,M);const v=new THREE.Vector3(NB_STANDARD.arm,(NB_STANDARD.lantern[0]!+NB_STANDARD.lantern[1]!)/2,0).applyMatrix4(M);
   assert.ok(NB_LAMP_HEADS.some(h=>Math.hypot(h[0]-v.x,h[1]-v.y,h[2]-v.z)<.05),`lantern ${v.toArray().map(x=>x.toFixed(2))} listed`);}
 }finally{lamps.dispose();}
});
