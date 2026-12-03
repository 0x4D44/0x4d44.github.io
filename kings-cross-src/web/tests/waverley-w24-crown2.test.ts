// Wave 24 clock tower, second step (F2/F6; both frontage baselines 915006f2): the tower's west face in the body's sandstone, a paler
// lead within the wave-16 dark-lead limit, and by night the balcony course on the shaft no longer a lit stripe.
import assert from 'node:assert/strict';
import test,{after} from 'node:test';
import * as THREE from 'three';
import {BALMORAL_COLOURS} from '../src/waverley-frontage-balmoral.ts';
import {balmoralTone21} from '../src/waverley-frontage-tone.ts';
import {rgb} from '../src/materials.ts';
import {lightWaverleyNight} from '../src/station-weather.ts';
import {buildWaverleyScene} from '../src/waverley-scene.ts';
import {createWaverleyGlow} from '../src/waverley-night.ts';
import {acesFilmic,toSrgb,type V3} from './aces.ts';
import {Glsl,Mat,type Value} from './glsl.ts';

const glsl=new Glsl('');
const luma=([r,g,b]:readonly number[])=>.2126*r!+.7152*g!+.0722*b!;
const lin=(s:number)=>s<=.04045?s/12.92:((s+.055)/1.055)**2.4;

test('wave 24 F6: by day the tower\'s west face lifted and less blue against the body\'s, its south face as wave 21 left it',()=>{
 const P=10,c=[89,84,77].map(v=>lin(v/255));
 const block=(s:string)=>s.split('// balmoral-tone-21-begin')[1]!.split('// balmoral-tone-21-end')[0]!.replace(/^\s*#.*$/gm,'').replaceAll('hemisphereLights[0].skyColor','sky');
 const run=(n:number[],tower:string)=>{const vars:Record<string,Value>={diffuseColor:[...c,1],vNormal:n,viewMatrix:new Mat(4,[1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1]),cameraPosition:[0,P+30,0],vViewPosition:[0,0,0],sky:[.7,.7,.7]};
  glsl.run(block(balmoralTone21('1.0',P,tower)),{vars});return (vars.diffuseColor as number[]).slice(0,3);};
 const w=run([-1,0,0],'1.0'),wb=run([-1,0,0],'0.0'),s=run([0,0,1],'1.0'),sb=run([0,0,1],'0.0');
 // Mound x 92-125 y 100-170 MEASURED (98,87,80) on main against the body's west wall (132,120,103): green lifted most, blue least
 assert.ok(w[1]!/wb[1]!>1.6&&w[0]!/wb[0]!>1.8,'the west face lifted');
 assert.ok(w[2]!/w[0]!<wb[2]!/wb[0]!,'and less blue than the body\'s');
 assert.ok(Math.abs(s[1]!/sb[1]!-1.24)<.02,'the sunlit south face as wave 21 left it');
});

test('wave 24 F6: the lead paler, as far as the wave-16 dark-lead limit, still neutral',()=>{
 const lead=rgb(BALMORAL_COLOURS.lead);
 assert.ok(luma(lead)>.15&&luma(lead)<.16,`lead luma ${luma(lead).toFixed(3)}`);
 assert.ok(Math.abs(lead[2]!-lead[0]!)<.03);
});

test('wave 24 night: the shaft\'s balcony course steps over the wall by less than wave 23\'s lit stripe, the round-27 step kept',()=>{
 const built=buildWaverleyScene({lighting:false}),undo=lightWaverleyNight(built.group,.6),glow=createWaverleyGlow(built.group);glow.setLevel(1);
 after(()=>{glow.dispose();undo();built.dispose();});
 const base=built.group.getObjectByName('waverley-frontage')!.userData.frontage.P as number;
 const m=built.group.getObjectByName('waverley-balmoral-tower') as THREE.Mesh;
 const src={vertexShader:THREE.ShaderLib.lambert!.vertexShader,fragmentShader:THREE.ShaderLib.lambert!.fragmentShader,uniforms:{}};
 (m.material as THREE.Material).onBeforeCompile(src as never,undefined as never);
 const block=(tag:string)=>{const s=src.fragmentShader,i=s.indexOf(`// ${tag}-begin`);return i<0?'':s.slice(s.indexOf('\n',i),s.indexOf(`// ${tag}-end`,i)).replace(/^\s*#.*$/gm,'');};
 // the round-27 probe (night-lighting-round27 towerStone)
 const stone=(h:number)=>{const albedo=[.42,.34,.24],bf=albedo.map((c,i)=>c*[1,.82,.5][i]!*.02*(.5+.5*Math.exp(-(h-25.5)/30)));
  const vars={vStationLampWorld:[55,base+h,-126],vStationLampNormal:[0,0,-1],vBalmoralTowerU:.42,diffuseColor:[...albedo,1],uStationLampLevel:1,uWinNight:1,
   totalEmissiveRadiance:[0,0,0],direct:albedo.map(c=>c*.1),indirect:albedo.map(c=>c*.12),towerBuiltFlood:bf};
  glsl.run(block('balmoral-tower-wash')+block('balmoral-tower-grade')+block('balmoral-tower-diffuse').replaceAll('reflectedLight.directDiffuse','direct').replaceAll('reflectedLight.indirectDiffuse','indirect'),{vars});
  return toSrgb(acesFilmic(vars.totalEmissiveRadiance.map((c,i)=>c+vars.direct[i]!+vars.indirect[i]!+bf[i]!) as unknown as V3,2.3)).map(c=>255*c);};
 const course=luma(stone(32.4)),wall=luma(stone(33.6));
 assert.ok(course-wall<60,`the course ${(course-wall).toFixed(1)} over the wall above it`);
});
