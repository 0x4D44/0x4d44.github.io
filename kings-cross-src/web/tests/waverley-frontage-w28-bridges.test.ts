// Wave 28 bridges and steps (frontage baseline b415d3d0): North Bridge's cast-iron lamp standards (F3), the void under Waverley Bridge's
// girders and its parapet's sunk fields (F4), the steps' deep rustication (F5), the deck-side parapet pools at night (F4/F6).
import assert from 'node:assert/strict';
import test,{after} from 'node:test';
import * as THREE from 'three';
import {buildWaverleyScene} from '../src/waverley-scene.ts';
import {createWaverleyGlow} from '../src/waverley-night.ts';
import {loadWaverleyLamps} from '../src/waverley-lamps.ts';
import {NB_STANDARD,northBridgeStandardGeometry} from '../src/waverley-bridge-lamps.ts';
import {WAVERLEY_PARAPET_FIELD,WAVERLEY_VOID_W28,waverleyVoidGlsl} from '../src/waverley-bridges-w28.ts';
import {WAVERLEY_BRIDGE_LAMPS,WAVERLEY_BRIDGE_SHADE,WAVERLEY_PARAPET_SKIN} from '../src/waverley-frontage-bridges.ts';
import {STEPS_COLOURS,STEPS_RUSTICATION} from '../src/waverley-frontage-steps.ts';
import {headOf,POST_HEIGHT} from '../src/streetlights.ts';
import {rgb} from '../src/materials.ts';
import {Glsl} from './glsl.ts';
type Pt=[number,number];
const scene=buildWaverleyScene({lighting:false});
after(()=>scene.dispose());
const luma=(h:number)=>{const [r,g,b]=rgb(h);return .2126*r!+.7152*g!+.0722*b!;};

test('wave 28 F3: North Bridge\'s lamps stand on cast-iron standards with a hung lantern at the head, one draw, within the budget',async()=>{
 const h=(x:number,z:number)=>scene.terrain.heightAt(x,z);
 const bare=await loadWaverleyLamps(h,false),lamps=await loadWaverleyLamps(h,false,scene.group);
 try{
  const st=lamps.group.getObjectByName('north-bridge-lamp-standards') as THREE.InstancedMesh;
  assert.ok(st&&st.count>=6&&st.count<=10,`${st?.count} standards on North Bridge`);
  const posts=(l:typeof lamps)=>(l.group.getObjectByName('street-lamp-posts') as THREE.InstancedMesh).count;
  assert.equal(posts(bare)-posts(lamps),st.count,'each standard in place of a generic post');
  const tri=st.geometry.index!.count/3;assert.ok(tri<=72,`${tri} triangles a standard`);
  const a=bare.counts(),b=lamps.counts();
  assert.ok(b.triangles-a.triangles<=300&&b.draws-a.draws===1,`+${b.triangles-a.triangles} triangles, +${b.draws-a.draws} draws`);
  // the lantern hangs where the halo is: its middle within 0.25 m (at POST_HEIGHT) of headOf's place
  const g=northBridgeStandardGeometry(),p=g.getAttribute('position'),c=g.getAttribute('color'),[gr,gg,gb]=rgb(NB_STANDARD.glass);
  const glass=Array.from({length:p.count},(_,i)=>i).filter(i=>Math.abs(c.getX(i)-gr)<1e-4&&Math.abs(c.getY(i)-gg)<1e-4&&Math.abs(c.getZ(i)-gb)<1e-4);
  const mid=glass.reduce((m,i)=>[m[0]!+p.getX(i)/glass.length,m[1]!+p.getY(i)/glass.length],[0,0]);
  const head=headOf({x:0,y:0,z:0,yaw:0,height:POST_HEIGHT,kind:0,slope:[0,0]} as never);
  assert.ok(Math.hypot(mid[0]!-head[0],mid[1]!-head[1])<.25,`lantern at ${mid.map(v=>v.toFixed(2))}, head at ${head.slice(0,2).map(v=>v.toFixed(2))}`);
  // black iron, and every part 0.09 m or more across (no sub-pixel rods from the F3 eye)
  assert.ok(luma(NB_STANDARD.iron)<.02,'black');
  assert.ok(2*NB_STANDARD.upper[1]!>=.12&&2*NB_STANDARD.bracket.half>=.09,'no thin rods');
  g.dispose();
  // pass 2: each standard stands on the drawn deck (its foot within 5 cm of a downward ray onto waverley-bridge-decks), its halo with it
  const deck=scene.group.getObjectByName('waverley-bridge-decks')!,ray=new THREE.Raycaster(),m=new THREE.Matrix4(),at=new THREE.Vector3();
  for(let i=0;i<st.count;i++){st.getMatrixAt(i,m);at.setFromMatrixPosition(m);ray.set(new THREE.Vector3(at.x,at.y+20,at.z),new THREE.Vector3(0,-1,0));
   const hit=ray.intersectObject(deck,false)[0];assert.ok(hit&&Math.abs(hit.point.y-at.y)<.05,`standard ${i} foot ${at.y.toFixed(2)} on the deck at ${hit?.point.y.toFixed(2)}`);}
  // pass 2: after dark the lantern glass is left out, so the halo at the head shows through; by day it is drawn
  const s={uniforms:{} as Record<string,{value:number}>,vertexShader:THREE.ShaderLib.lambert!.vertexShader,fragmentShader:THREE.ShaderLib.lambert!.fragmentShader};
  (st.material as THREE.Material).onBeforeCompile(s as never,undefined as never);
  assert.match(s.fragmentShader,/if \(uNbLanternNight > [\d.]+ && length\(vColor\.rgb - vec3\([^)]*\)\) < 0\.002\) discard;/);
  lamps.setLevel(1);assert.equal(s.uniforms.uNbLanternNight!.value,1,'night');lamps.setLevel(0);assert.equal(s.uniforms.uNbLanternNight!.value,0,'day');
 }finally{bare.dispose();lamps.dispose();}
});

test('wave 28 F4: by day the veil under Waverley Bridge is near-opaque under the girders and its own toward its foot; at night as before',()=>{
 const night=WAVERLEY_BRIDGE_SHADE.opacity*(1-WAVERLEY_BRIDGE_SHADE.night);
 const a=(grade:number,opacity:number)=>{const vars={diffuseColor:[0,0,0,opacity],vShadeAlpha:1,vColor:[grade,grade,grade],opacity};new Glsl('').run(waverleyVoidGlsl(),{vars});return (vars.diffuseColor as number[])[3]!;};
 assert.ok(Math.abs(a(.1,WAVERLEY_BRIDGE_SHADE.opacity)-WAVERLEY_VOID_W28.top)<1e-6,'dark under the girders by day');
 assert.ok(Math.abs(a(1,WAVERLEY_BRIDGE_SHADE.opacity)-WAVERLEY_BRIDGE_SHADE.opacity)<1e-6,'its own at its foot');
 for(const g of [.1,.5,1])assert.ok(Math.abs(a(g,night)-night)<1e-6,'unchanged at full night');
 const mat=(scene.parts.buildings.getObjectByName('waverley-bridge-shade') as THREE.Mesh).material as THREE.Material;
 const s={uniforms:{},vertexShader:THREE.ShaderLib.basic!.vertexShader,fragmentShader:THREE.ShaderLib.basic!.fragmentShader};
 mat.onBeforeCompile(s as never,undefined as never);
 assert.ok(s.fragmentShader.includes(waverleyVoidGlsl()),'the veil\'s program carries it');
});

test('wave 28 F4: each parapet bay is a lit frame round a sunk field, shadowed along its top and north side',()=>{
 const mesh=scene.parts.buildings.getObjectByName('waverley-frontage-structure') as THREE.Mesh,c=mesh.geometry.getAttribute('color');
 const n=(h:number)=>{const [r,g,b]=rgb(h);let k=0;for(let i=0;i<c.count;i++)if(Math.abs(c.getX(i)-r)<1e-4&&Math.abs(c.getY(i)-g)<1e-4&&Math.abs(c.getZ(i)-b)<1e-4)k++;return k;};
 const S=WAVERLEY_PARAPET_SKIN,bays=Math.round(scene.group.getObjectByName('waverley-frontage')!.userData.frontage.waverleyBridge.frame.length/2.2);
 assert.ok(n(S.panel)>=2*4*(bays-2)&&n(S.shade)>=2*12*(bays-2),`${n(S.panel)} field and ${n(S.shade)} shadow vertices`);
 assert.ok(luma(S.panel)<luma(S.lit)&&luma(S.panel)<luma(S.stone),'the field darker than its frame');
 // the shadow along the field's top: its lower edge WAVERLEY_PARAPET_FIELD.shadowTop under the top rail, on every bay of both sides
 const wb=scene.group.getObjectByName('waverley-frontage')!.userData.frontage.waverleyBridge as {deck:(p:Pt)=>number},p=mesh.geometry.getAttribute('position'),[sr,sg,sb]=rgb(S.shade);
 let top=0;for(let i=0;i<c.count;i++)if(Math.abs(c.getX(i)-sr)<1e-4&&Math.abs(c.getY(i)-sg)<1e-4&&Math.abs(c.getZ(i)-sb)<1e-4&&Math.abs(p.getY(i)-wb.deck([p.getX(i),p.getZ(i)])-(S.rail-WAVERLEY_PARAPET_FIELD.shadowTop))<.01)top++;
 assert.ok(top>=2*2*(bays-2),`${top} vertices on the top shadows' lower edge`);
 assert.ok(WAVERLEY_PARAPET_FIELD.shadowTop>=.1&&WAVERLEY_PARAPET_FIELD.shadowSide>=.1,'shadows wide enough to read from the Mound');
});

test('wave 28 F5: the steps\' rustication channels are 0.12 m and a deep shadow',()=>{
 assert.ok(2*STEPS_RUSTICATION.channel>=.12,'wide channels');
 assert.ok(luma(STEPS_COLOURS.skinJoint)<.4*luma(STEPS_COLOURS.skin),'a deep shadow against the stone');
 const g=(scene.parts.buildings.getObjectByName('waverley-steps-wall') as THREE.Mesh).geometry,c=g.getAttribute('color'),p=g.getAttribute('position'),[r,gg,b]=rgb(STEPS_COLOURS.skinJoint);
 let wide=0;for(let i=0;i+3<c.count;i+=4)if(Math.abs(c.getX(i)-r)<1e-4&&Math.abs(c.getY(i)-gg)<1e-4&&Math.abs(c.getZ(i)-b)<1e-4){const h=Math.abs(p.getY(i+2)-p.getY(i));if(h>.115&&h<.125)wide++;}
 assert.ok(wide>=40,`${wide} channels 0.12 m deep`);
});

test('wave 28 F4/F6 night: the deck-side parapet pool reads 6 m from its lamp, and is gone half way to the next',()=>{
 const glow=createWaverleyGlow(scene.group);
 try{
  const mesh=scene.group.getObjectByName('waverley-frontage-structure') as THREE.Mesh;
  glow.setLevel(1);const s={uniforms:{},vertexShader:THREE.ShaderLib.lambert!.vertexShader,fragmentShader:THREE.ShaderLib.lambert!.fragmentShader};
  (mesh.material as THREE.Material).onBeforeCompile(s as never,undefined as never);glow.setLevel(0);
  const code=s.fragmentShader.split('// waverley-bridge-parapet-begin')[1]!.split('// waverley-bridge-parapet-end')[0]!;
  const wb=scene.group.getObjectByName('waverley-frontage')!.userData.frontage.waverleyBridge as {frame:{length:number;at:(s:number,t:number)=>Pt};deck:(p:Pt)=>number};
  const s0=WAVERLEY_BRIDGE_LAMPS.at(wb.frame.length)[2]!,t=WAVERLEY_BRIDGE_LAMPS.sides[1]!,y=wb.deck(wb.frame.at(s0,t));
  const wash=(at:Pt)=>{const vars={vBridgeSun:0,uStationLampLevel:1,vStationLampNormal:[0,1,0],vStationLampWorld:[at[0],y+.5,at[1]],diffuseColor:[.7,.68,.6,1],totalEmissiveRadiance:[0,0,0]};new Glsl('').run(code,{vars});return (vars.totalEmissiveRadiance as number[])[0]!;};
  assert.ok(wash(wb.frame.at(s0+6,t))>.06,`6 m off ${wash(wb.frame.at(s0+6,t)).toFixed(3)}`);
  assert.equal(wash(wb.frame.at(s0+WAVERLEY_BRIDGE_LAMPS.pitch/2,t)),0,'nothing between lamps');
 }finally{glow.dispose();}
});
