// Wave 29 bridges and steps (frontage baselines 47e0174d): North Bridge's lamp iron and lanterns by day and its arch ribs' plates (F3),
// the void and girder band under Waverley Bridge (F4), the steps' striped tactile bands and the skin's blocks in relief (F5).
import assert from 'node:assert/strict';
import test,{after} from 'node:test';
import * as THREE from 'three';
import {buildWaverleyScene} from '../src/waverley-scene.ts';
import {loadWaverleyLamps} from '../src/waverley-lamps.ts';
import {NB_IRON_DAY,NB_LANTERN_NIGHT,NB_STANDARD,nbIronDayGlsl} from '../src/waverley-bridge-lamps.ts';
import {NORTH_RIB_PLATES,STEPS_SKIN_RELIEF} from '../src/waverley-bridges-w29.ts';
import {WAVERLEY_VOID_W28,waverleyVoidGlsl} from '../src/waverley-bridges-w28.ts';
import {BRIDGE_COLOURS,WAVERLEY_BRIDGE,WAVERLEY_BRIDGE_SHADE} from '../src/waverley-frontage-bridges.ts';
import {STEPS_COLOURS,TACTILE_STRIPE} from '../src/waverley-frontage-steps.ts';
import {WAVERLEY_BRIDGE_LAMPS,WAVERLEY_REAR_COLUMN_NIGHT} from '../src/waverley-frontage-bridges.ts';
import {createWaverleyGlow} from '../src/waverley-night.ts';
import {rgb} from '../src/materials.ts';
import {Glsl} from './glsl.ts';
const scene=buildWaverleyScene({lighting:false});
after(()=>scene.dispose());
const luma=(h:number)=>{const [r,g,b]=rgb(h);return .2126*r!+.7152*g!+.0722*b!;};
const count=(c:THREE.BufferAttribute|THREE.InterleavedBufferAttribute,h:number)=>{const [r,g,b]=rgb(h);let k=0;for(let i=0;i<c.count;i++)if(Math.abs(c.getX(i)-r!)<1e-4&&Math.abs(c.getY(i)-g!)<1e-4&&Math.abs(c.getZ(i)-b!)<1e-4)k++;return k;};

test('wave 29 F3: by day the standards\' iron takes a painted tone and a sheen and the lanterns pale glass; at night as before',async()=>{
 assert.ok(luma(NB_STANDARD.glass)>.5,'pale glass');
 assert.ok(luma(NB_IRON_DAY.day)>3*luma(NB_STANDARD.iron)&&luma(NB_IRON_DAY.day)<.12&&NB_IRON_DAY.sheen>0,'painted dark iron, not black');
 const iron=rgb(NB_STANDARD.iron),day=rgb(NB_IRON_DAY.day);
 const run=(c:readonly number[],level:number,far=70)=>{const vars={vColor:[...c],diffuseColor:[...c,1],uNbLanternNight:level,vViewPosition:[0,0,far]};const out=new Glsl('').run(nbIronDayGlsl(iron,day),{vars});return {rgb:vars.diffuseColor as number[],iron:out.nbIron as number};};
 assert.deepEqual(run(iron,0).rgb.slice(0,3).map(v=>+v.toFixed(5)),day.map(v=>+v!.toFixed(5)),'the day tone on iron');
 assert.equal(run(iron,NB_LANTERN_NIGHT).iron,0,'none at night');
 assert.deepEqual(run(iron,1).rgb.slice(0,3),[...iron],'the night iron unchanged');
 assert.equal(run(rgb(NB_STANDARD.glass),0).iron,0,'the glass is not iron');
 // pass 2 (the p1 landing scorers: far standards faded into the sky): BASE's black iron past fade[1] m, the day tone near
 // Re-pinned (wave 30, F3, both 4a847bfc frontage baselines: the far standards pure black against the near slate, where distant iron
 // reads lighter): past fade[1] m the iron keeps NB_IRON_DAY.far of the day tone (waverley-frontage-w30-bridges.test.ts pins its bounds)
 assert.deepEqual(run(iron,0,NB_IRON_DAY.fade[1]!+1).rgb.slice(0,3).map(v=>+v.toFixed(5)),iron.map((v,k)=>+(v!+(day[k]!-v!)*NB_IRON_DAY.far).toFixed(5)),'far iron a share of the day tone');
 assert.ok(run(iron,0,NB_IRON_DAY.fade[0]!).iron===1&&NB_IRON_DAY.fade[0]!>=90&&NB_IRON_DAY.fade[1]!<=150,'near standards painted, gone by 150 m');
 const h=(x:number,z:number)=>scene.terrain.heightAt(x,z),lamps=await loadWaverleyLamps(h,false,scene.group);
 try{
  const st=lamps.group.getObjectByName('north-bridge-lamp-standards') as THREE.InstancedMesh;
  const s={uniforms:{} as Record<string,{value:number}>,vertexShader:THREE.ShaderLib.lambert!.vertexShader,fragmentShader:THREE.ShaderLib.lambert!.fragmentShader};
  (st.material as THREE.Material).onBeforeCompile(s as never,undefined as never);
  assert.ok(s.fragmentShader.includes(nbIronDayGlsl(iron,day)),'the program carries it');
  assert.ok(/outgoingLight \+= nbIron\*[\d.]+\*pow\(1\.0-max\(dot\(normal,geometryViewDir\),0\.0\),2\.0\)/.test(s.fragmentShader),'the sheen, gated by nbIron');
  assert.ok(s.fragmentShader.indexOf('nbIron')<s.fragmentShader.indexOf('#include <opaque_fragment>'),'before the output');
 }finally{lamps.dispose();}
});

test('wave 29 F3: each outer rib\'s west web is laid in plates, every other a step darker, with a cover plate at each joint',()=>{
 const c=(scene.parts.buildings.getObjectByName('waverley-frontage-structure') as THREE.Mesh).geometry.getAttribute('color');
 // re-pinned (wave 30, F3, frontage baseline 4a847bfc s1 gap 2: the ribs still plain bands): a strap every P.strapEvery segments (was
 // every plate joint, P.segments)
 const P=NORTH_RIB_PLATES,joints=Math.ceil(24/P.strapEvery)-1;
 assert.ok(luma(P.alt)<luma(BRIDGE_COLOURS.cream)&&luma(P.alt)>.7*luma(BRIDGE_COLOURS.cream),'a step darker than the cream web');
 assert.ok(luma(P.strap)<luma(P.alt),'the joint a shade');
 // three spans, one west outer rib each: half the plates (24 / segments / 2, four vertices a segment face) and one strap a joint
 assert.equal(count(c,P.strap),3*joints*4,'a strap at every joint');
 assert.ok(count(c,P.alt)>=3*12*4,'the alternate plates');
 assert.ok(2*P.half>=.3,'a joint about 3 px wide from the F3 eye');
});

test('wave 29 F4: the void grades off from just under the girders, darkest at the deck, its own by the platforms',()=>{
 const a=(grade:number)=>{const vars={diffuseColor:[0,0,0,WAVERLEY_BRIDGE_SHADE.opacity],vShadeAlpha:1,vColor:[grade,grade,grade],opacity:WAVERLEY_BRIDGE_SHADE.opacity};new Glsl('').run(waverleyVoidGlsl(),{vars});return (vars.diffuseColor as number[])[3]!;};
 assert.ok(WAVERLEY_VOID_W28.grade[0]!<=.1&&WAVERLEY_VOID_W28.grade[1]!<=.7,'the fall begins under the girders');
 assert.ok(a(.1)>a(.25)&&a(.25)>a(.4),'graded');
 assert.ok(Math.abs(a(.7)-WAVERLEY_BRIDGE_SHADE.opacity)<1e-6,'its own lower down');
});

test('wave 29 F4: the girder band a plainer brown-grey, its stiffeners nearer the web',()=>{
 const W=WAVERLEY_BRIDGE.colour;
 assert.ok(luma(W.stiffener)>.6*luma(W.girder),'low-contrast stiffeners (was 0.41 of the web)');
 assert.ok(luma(W.girder)<.5,'darker than the wave-25 web (0.57)');
 const [r,,b]=rgb(W.girder);assert.ok(r!-b!>.2,'brown, warmer than grey');
});

test('wave 29 F5: every band of tactile cells striped across its depth in two pale yellows',()=>{
 const g=(scene.parts.buildings.getObjectByName('waverley-steps-wall') as THREE.Mesh).geometry,c=g.getAttribute('color');
 const a=count(c,STEPS_COLOURS.tactile),b=count(c,TACTILE_STRIPE);
 assert.ok(b>=.3*(a+b)&&b<=.6*(a+b),`${a} and ${b} cell vertices`);
 const hsl=(h:number)=>{const o={h:0,s:0,l:0};new THREE.Color(h).getHSL(o,THREE.SRGBColorSpace);return o;};
 const s=hsl(TACTILE_STRIPE);assert.ok(s.h>=40/360&&s.h<=60/360&&s.l>hsl(STEPS_COLOURS.tactile).l,'a paler yellow');
});

test('wave 29 F5: by day the skin\'s blocks are shaded from foot to arris, a tone a course; the night program has none of it',()=>{
 const mat=(scene.parts.buildings.getObjectByName('waverley-steps-wall') as THREE.Mesh).material as THREE.Material;
 const compile=()=>{const s={uniforms:{},vertexShader:THREE.ShaderLib.lambert!.vertexShader,fragmentShader:THREE.ShaderLib.lambert!.fragmentShader};mat.onBeforeCompile(s as never,undefined as never);return s;};
 const day=compile();
 assert.ok(day.fragmentShader.includes('// steps-skin-relief-begin')&&day.vertexShader.includes('vSkinY ='),'by day');
 const code=day.fragmentShader.split('#include <color_fragment>')[1]!.split('// steps-skin-relief-end')[0]!;
 const skin=rgb(STEPS_COLOURS.skin),top=scene.group.getObjectByName('waverley-frontage')!.userData.frontage.steps.lining.top as number,R=STEPS_SKIN_RELIEF;
 const at=(y:number,c:readonly number[]=skin)=>{const vars={vColor:[...c],diffuseColor:[...c,1],vSkinY:y};new Glsl('').run(code,{vars});return (vars.diffuseColor as number[])[1]!/c[1]!;};
 const foot=at(top+R.pitch*3+.08),head=at(top+R.pitch*3+.5);
 assert.ok(foot<.8&&head>.9&&head-foot>.2,`foot ${foot.toFixed(2)}, under the arris ${head.toFixed(2)}`);
 assert.equal(at(top+1.3,rgb(STEPS_COLOURS.skinJoint)),1,'only the skin');
 const level=WAVERLEY_REAR_COLUMN_NIGHT.level.value;WAVERLEY_REAR_COLUMN_NIGHT.level.value=1;
 try{const night=compile();assert.ok(!night.fragmentShader.includes('steps-skin-relief')&&!night.vertexShader.includes('vSkinY'),'not at night');}
 finally{WAVERLEY_REAR_COLUMN_NIGHT.level.value=level;}
});

test('wave 29 F4/F6 night: the deck-side parapet pool falls off along the parapet over about 11 m, still nothing half way to the next lamp',()=>{
 type Pt=[number,number];
 const glow=createWaverleyGlow(scene.group);
 try{
  const mesh=scene.group.getObjectByName('waverley-frontage-structure') as THREE.Mesh;
  glow.setLevel(1);const s={uniforms:{},vertexShader:THREE.ShaderLib.lambert!.vertexShader,fragmentShader:THREE.ShaderLib.lambert!.fragmentShader};
  (mesh.material as THREE.Material).onBeforeCompile(s as never,undefined as never);glow.setLevel(0);
  const code=s.fragmentShader.split('// waverley-bridge-parapet-begin')[1]!.split('// waverley-bridge-parapet-end')[0]!;
  const wb=scene.group.getObjectByName('waverley-frontage')!.userData.frontage.waverleyBridge as {frame:{length:number;at:(s:number,t:number)=>Pt};deck:(p:Pt)=>number};
  const s0=WAVERLEY_BRIDGE_LAMPS.at(wb.frame.length)[2]!,t=WAVERLEY_BRIDGE_LAMPS.sides[1]!,y=wb.deck(wb.frame.at(s0,t));
  const wash=(d:number)=>{const vars={vBridgeSun:0,uStationLampLevel:1,vStationLampNormal:[0,1,0],vStationLampWorld:[wb.frame.at(s0+d,t)[0],y+.5,wb.frame.at(s0+d,t)[1]],diffuseColor:[.7,.68,.6,1],totalEmissiveRadiance:[0,0,0]};new Glsl('').run(code,{vars});return (vars.totalEmissiveRadiance as number[])[0]!;};
  // BASE (6 m at 2) held 0.28 of its core 8 m off and 0.06 at 10 m
  assert.ok(wash(8)>.33*wash(0),`8 m off ${(wash(8)/wash(0)).toFixed(2)} of the core`);
  assert.ok(wash(10)>0&&wash(4)>=wash(8)&&wash(8)>wash(10),`graded ${[0,4,8,10].map(d=>wash(d).toFixed(3))}`);
  assert.equal(wash(WAVERLEY_BRIDGE_LAMPS.pitch/2),0,'nothing between lamps');
 }finally{glow.dispose();}
});
