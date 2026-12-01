// Wave 18 Balmoral weathering (F6; both frontage baselines 7a84404b): by day the street fronts' soot taken further and their hue moved
// from rosy taupe to the Mound's honey, the Waverley Bridge parapet a paler grey-green, and at night the crown flood darker on the lead.
import assert from 'node:assert/strict';
import test,{after} from 'node:test';
import * as THREE from 'three';
import {BALMORAL_COLOURS,BALMORAL_LEAD_NIGHT,BALMORAL_W18_PAINT_SOOT,balmoralPaintSoot,BALMORAL_LEVELS,BALMORAL_W16_COURSE,BALMORAL_W18_SOOT,balmoralStreetTint,balmoralWeathering} from '../src/waverley-frontage-balmoral.ts';
import {BRIDGE_COLOURS,WAVERLEY_PARAPET,WAVERLEY_PARAPET_SKIN} from '../src/waverley-frontage-bridges.ts';
import {rgb} from '../src/materials.ts';
import {lightWaverleyNight} from '../src/station-weather.ts';
import {buildWaverleyScene} from '../src/waverley-scene.ts';
import {createWaverleyGlow} from '../src/waverley-night.ts';
import {Glsl,Mat,type Value} from './glsl.ts';

const glsl=new Glsl('');
const luma=([r,g,b]:readonly number[])=>.2126*r!+.7152*g!+.0722*b!;
const srgb=(c:number)=>c<=.0031308?12.92*c:1.055*c**(1/2.4)-.055;
const hue=(c:readonly number[])=>{const [r,g,b]=c.map(srgb) as [number,number,number],hi=Math.max(r,g,b),lo=Math.min(r,g,b);
 return hi===r?60*(g-b)/(hi-lo):hi===g?60*(2+(b-r)/(hi-lo)):60*(4+(r-g)/(hi-lo));};
const block=(s:string,n:string)=>{const b=s.split(`// ${n}-begin`)[1]?.split(`// ${n}-end`)[0];assert.ok(b,n);return b.replace(/^\s*#.*$/gm,'');};

test('wave 18 F6: by day the street fronts take the Mound\'s honey hue, not a rosy taupe',()=>{
 const code=block(balmoralStreetTint(),'balmoral-street-tint').replaceAll('hemisphereLights[0].skyColor','sky');
 const I=new Mat(4,[1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1]),stone=[.1335,.0875,.0510];
 for(const normal of [[0,0,-1],[1,0,0]]){
  const vars:Record<string,Value>={diffuseColor:[...stone,1],vNormal:normal,viewMatrix:I,sky:[.7,.7,.7]};glsl.run(code,{vars});
  const c=(vars.diffuseColor as number[]).slice(0,3),h=hue(c);
  // R-wv2-b's stone MEASURED hue 34; wave 17's tint gave 25 on this stone, the east end's capture 20
  assert.ok(h>=28&&h<=38,`hue ${h.toFixed(1)}`);
 }
});

test('wave 18 F6: by day the street fronts\' soot is deeper and the bows\' shoulders sooted; by night the stone keeps its tone',()=>{
 const w=balmoralWeathering(),S=BALMORAL_W18_SOOT,C=BALMORAL_W16_COURSE;
 const line=w.split('\n').filter(l=>/float wRet = |\(1\.0-min\(/.test(l)).join('\n');
 assert.ok(line.includes('wRet')&&line.includes('min('),'the wave-18 soot lines');
 const run=(wSoot:number,ny:number,wStreet:number,wDay:number)=>{const vars:Record<string,Value>={diffuseColor:[.2,.15,.1,1],wSoot,wPale:0,wPatch:.5,wStreet,wDay,wN:[0,ny,-1]};
  glsl.run(line,{vars});return (vars.diffuseColor as number[]).slice(0,3);};
 const clean=run(0,0,1,1),sooted=run(.3,0,1,1),night=run(.3,0,1,0),south=run(.3,0,0,1),shoulder=run(0,-.6,1,1);
 assert.deepEqual(clean,[.2,.15,.1],'clean stone untouched');
 assert.ok(luma(sooted)<=(1-Math.min(S.soot*.3,S.cap))*luma(clean)+1e-9,'the band soot taken further on the street fronts by day');
 assert.deepEqual(night,[.2,.15,.1],'night: no change (the w17 night stone kept)');
 assert.deepEqual(south,[.2,.15,.1],'only the street fronts');
 assert.ok(luma(shoulder)<.75*luma(clean),'the bows\' shoulders darker');
 {const vars:Record<string,Value>={diffuseColor:[.2,.15,.1,1],wSoot:0,wPale:0,wPatch:1.8,wStreet:1,wDay:1,wN:[0,0,-1]};glsl.run(line,{vars});
  assert.ok(luma((vars.diffuseColor as number[]).slice(0,3))<=(1-S.patch+1e-6)*luma(clean),'the dirtiest patches darker');}
 // the course tone: wave 16's by night, BALMORAL_W18_SOOT.course by day
 assert.ok(w.includes(`mix(${C.tone.toFixed(3)},${S.course.toFixed(3)},wDay)*(2.0*wC-1.0)*wStreet`));
 assert.ok(S.course>C.tone&&S.cap<.7);
});

test('wave 18 F4/F6: the Waverley Bridge parapet stones are a pale grey (wave 19: red just over green), not a warm cream',()=>{
 for(const h of [BRIDGE_COLOURS.balustrade,BRIDGE_COLOURS.panel,WAVERLEY_PARAPET.panel,WAVERLEY_PARAPET.lit,WAVERLEY_PARAPET_SKIN.stone,WAVERLEY_PARAPET_SKIN.panel,WAVERLEY_PARAPET_SKIN.lit,WAVERLEY_PARAPET_SKIN.shade]){
  const [r,g,b]=[(h>>16)&255,(h>>8)&255,h&255];// sRGB bytes
  // wave 19 re-pin (the w18 weathering p1 score: from the Mound the parapet read hue 66, slightly green, against R-wv2-b's 48, red 3
  // over green): red now just over green, by at most 6, blue under; the test is otherwise wave 18's
  assert.ok(r>g&&r-g<=6&&b<g,`0x${h.toString(16)}: red just over green, blue under`);
  assert.ok((g-b)/g<.15,'pale and grey');
 }
 assert.equal(WAVERLEY_PARAPET_SKIN.stone,BRIDGE_COLOURS.balustrade,'the skin in the abutment parapets\' stone');
 assert.ok(luma(rgb(WAVERLEY_PARAPET_SKIN.panel))>.65,'still pale');
});

const built=buildWaverleyScene({lighting:false});
after(()=>built.dispose());
test('wave 18 F6 night: the crown flood on the tower\'s lead is darker than on its stone',()=>{
 const undo=lightWaverleyNight(built.group,.60),glow=createWaverleyGlow(built.group);glow.setLevel(1);
 try{
  const m=built.group.getObjectByName('waverley-frontage-structure') as THREE.Mesh;
  const s={vertexShader:THREE.ShaderLib.lambert.vertexShader,fragmentShader:THREE.ShaderLib.lambert.fragmentShader,uniforms:{} as Record<string,THREE.IUniform>};
  (m.material as THREE.Material).onBeforeCompile(s as never,undefined as never);
  const code=block(s.fragmentShader,'balmoral-crown')+block(s.fragmentShader,'balmoral-crown-lead');
  const P=built.group.getObjectByName('waverley-frontage')!.userData.frontage.P as number;
  const t=new THREE.Box3().setFromObject(built.group.getObjectByName('waverley-balmoral-tower')!),c=t.getCenter(new THREE.Vector3());
  const at=(col:readonly number[])=>{const vars:Record<string,Value>={vStationLampWorld:[c.x,P+BALMORAL_LEVELS.tower.stage+2.5,c.z],diffuseColor:[...col,1],vColor:[...col],
   uStationLampLevel:1,totalEmissiveRadiance:[0,0,0]};glsl.run(code,{vars});return vars.totalEmissiveRadiance as number[];};
  const stone=at(rgb(BALMORAL_COLOURS.stone)),lead=at(rgb(BALMORAL_COLOURS.lead));
  assert.ok(luma(stone)>0,'the crown is flooded');
  assert.ok(luma(lead)<=.6*luma(stone),`lead ${luma(lead).toFixed(4)} against stone ${luma(stone).toFixed(4)}`);
  assert.ok(BALMORAL_LEAD_NIGHT>.2&&BALMORAL_LEAD_NIGHT<.7);
 }finally{glow.setLevel(0);glow.dispose();undo();}
});

test('wave 18 p3 F6: by day the hotel\'s paint stone on the street fronts takes the walls\' mean soot; south faces and night keep their tone',()=>{
 const code=block(balmoralPaintSoot('1.0'),'balmoral-paint-soot').replaceAll('hemisphereLights[0].skyColor','sky');
 const I=new Mat(4,[1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1]),stone=[.3,.2,.1];
 // wave 19: the block now reads the fragment's world height (wave 19's banded soot above the main cornice); this point is 10 m over P,
 // under the cornice, where wave 18's flat share holds (the assertions are wave 18's)
 const run=(normal:number[],sky:number)=>{const vars:Record<string,Value>={diffuseColor:[...stone,1],vNormal:normal,viewMatrix:I,sky:[sky,sky,sky],cameraPosition:[0,0,0],vViewPosition:[0,-10,0]};glsl.run(code,{vars});return (vars.diffuseColor as number[]).slice(0,3);};
 assert.ok(Math.abs(luma(run([0,0,-1],.7))-BALMORAL_W18_PAINT_SOOT*luma(stone))<1e-6,'north front sooted');
 assert.deepEqual(run([0,0,1],.7),stone,'south face kept');
 assert.deepEqual(run([0,0,-1],.05),stone,'night kept');
 const paint=shaderOf('waverley-frontage-structure'),tower=shaderOf('waverley-balmoral-tower');
 assert.ok(paint.includes("pDay*(step(vPaintStone.x,-0.5))"),'the paint gated to the hotel\'s stone');
 assert.ok(tower.includes('balmoral-paint-soot-begin'),'the tower shaft too');
});
const shaderOf=(name:string)=>{const m=built.group.getObjectByName(name) as THREE.Mesh;const s={vertexShader:THREE.ShaderLib.lambert.vertexShader,fragmentShader:THREE.ShaderLib.lambert.fragmentShader,uniforms:{} as Record<string,THREE.IUniform>};
 (m.material as THREE.Material).onBeforeCompile(s as never,undefined as never);return s.fragmentShader;};
