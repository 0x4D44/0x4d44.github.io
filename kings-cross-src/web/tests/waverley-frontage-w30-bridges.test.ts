// Wave 30 bridges (frontage baselines 4a847bfc): North Bridge's far lamp standards graded, not black (F3); its rib webs strapped at every
// segment joint (F3); its parapet lit as painted iron under lamplight at night, not saturated blue and black (F3 night).
import assert from 'node:assert/strict';
import test,{after} from 'node:test';
import * as THREE from 'three';
import {buildWaverleyScene} from '../src/waverley-scene.ts';
import {NB_IRON_DAY,NB_STANDARD,nbIronDayGlsl} from '../src/waverley-bridge-lamps.ts';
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
  const moon=[0,.022,.18],run=(albedo:readonly number[],nbDeck:number,sun=0)=>{
   const vars={vNorthBridgeDeck:nbDeck,vBridgeSun:sun,uStationLampLevel:1,diffuseColor:[...albedo,1],totalEmissiveRadiance:[0,0,0],rlDirect:[...moon],rlIndirect:[0,0,0]};
   new Glsl('').run(code,{vars});
   return [0,1,2].map(k=>(vars.rlDirect as number[])[k]!+(vars.rlIndirect as number[])[k]!+(vars.totalEmissiveRadiance as number[])[k]!);};
  const frame=run(rgb(NORTH_PARAPET.frame),-18),border=run(rgb(NORTH_PARAPET.border),-18);
  assert.ok(frame[0]!>.3*frame[2]!&&frame[0]!<frame[2]!&&luma(frame)>1.5*luma(moon),`the frame lifted and greyed, still blue (BASE red 0): ${frame.map(v=>v.toFixed(3))}`);
  assert.ok(luma(border)>.02,`the border dark paint, not black: ${border.map(v=>v.toFixed(3))}`);
  assert.deepEqual(run(rgb(NORTH_PARAPET.frame),18),moon,'the arches (positive deck) untouched');
  assert.deepEqual(run(rgb(NORTH_PARAPET.frame),-18,.3),moon,'the outward faces (extra sun) untouched');
  assert.ok(NB_PARAPET_NIGHT.gain<=.4,'lamplight, not a flood');
 }finally{glow.dispose();}
});
