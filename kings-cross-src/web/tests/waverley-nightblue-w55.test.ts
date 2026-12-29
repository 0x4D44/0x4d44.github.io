// Wave 55 nightblue (waverley-nightblue-w55.ts; station and frontage baselines b6eca342, night lists): the flat moonlit-blue surfaces beside
// lit lamps take the lamps' hue and a graded spill. Night programs only.
import assert from 'node:assert/strict';
import test,{after} from 'node:test';
import * as THREE from 'three';
import {W55_IRON,W55_RULES,w55IronGlsl,w55MainRun,w55RuleGlsl} from '../src/waverley-nightblue-w55.ts';
import {buildWaverleyScene} from '../src/waverley-scene.ts';
import {createWaverleyGlow} from '../src/waverley-night.ts';
import {lightWaverleyNight} from '../src/station-weather.ts';
import {Glsl,Mat,type Value} from './glsl.ts';

const scene=buildWaverleyScene({lighting:false}),undo=lightWaverleyNight(scene.group,.6),glow=createWaverleyGlow(scene.group);
after(()=>{glow.dispose();undo();scene.dispose();});
const source=(name:string,level:number)=>{glow.setLevel(level);const mesh=scene.group.getObjectByName(name) as THREE.Mesh;assert.ok(mesh,`${name} is in the scene`);const m=mesh.material as THREE.Material;
 const sh={vertexShader:THREE.ShaderLib.lambert.vertexShader,fragmentShader:THREE.ShaderLib.lambert.fragmentShader,uniforms:{} as Record<string,unknown>};
 m.onBeforeCompile(sh as never,undefined as never);return {text:sh.fragmentShader,key:m.customProgramCacheKey(),uniforms:sh.uniforms};};
const lit=(code:string,at:number[],level=1)=>{
 const vars:Record<string,Value>={diffuseColor:[.5,.5,.5,1],totalEmissiveRadiance:[0,0,0],rd:[.02,.03,.07],ri:[.01,.02,.05],uW55Level:level,cameraPosition:at,vViewPosition:[0,0,0],viewMatrix:new Mat(4,[1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1])};
 new Glsl('').run(code.replace(/^\/\/.*$/gm,'').replaceAll('reflectedLight.directDiffuse','rd').replaceAll('reflectedLight.indirectDiffuse','ri'),{vars});
 const [d,i,e]=[vars.rd,vars.ri,vars.totalEmissiveRadiance] as number[][];return {moon:d!.map((v,k)=>v+i![k]!),lamp:e!};};
const luma=(c:number[])=>.2126*c[0]!+.7152*c[1]!+.0722*c[2]!;

test('wave 55: no program carries it by day; after dark each named mesh does, before outgoingLight, with its own key',()=>{
 const names=[...Object.keys(W55_RULES),'waverley-footbridge-ironwork'];assert.equal(names.length,12);
 for(const name of names){
  const day=source(name,0);assert.ok(!/w55/i.test(day.text)&&!day.key.includes('w55-blue'),`${name}: by day`);
  const night=source(name,1),at=night.text.indexOf('// waverley-w55-nightblue-begin');
  assert.ok(at>0&&at<night.text.indexOf('vec3 outgoingLight'),name);
  assert.ok(night.uniforms.uW55Level&&night.text.includes('uniform float uW55Level;')&&night.key.includes('w55-blue-'),name);
 }
 glow.setLevel(0);
});

test('wave 55: inside its box moonlight keeps its luminance but turns warm, and lamp light falls up the wall; outside, untouched',()=>{
 const code=w55RuleGlsl(W55_RULES['waverley-ramp-walls']!),base=lit(code,[0,1,27],0),foot=lit(code,[0,1,27]),high=lit(code,[0,6,27]),out=lit(code,[-400,1,27]);
 assert.ok(base.moon[2]!>base.moon[0]!*3&&base.lamp.every(v=>v===0),'level 0: the blue it had');
 assert.ok(foot.moon[0]!>foot.moon[2]!,'warm');assert.ok(Math.abs(luma(foot.moon)/luma(base.moon)-1)<1e-3,'no darker');
 assert.ok(luma(foot.lamp)>.01&&luma(foot.lamp)>2*luma(high.lamp)&&luma(high.lamp)>0,`graded ${luma(foot.lamp)} ${luma(high.lamp)}`);
 assert.deepEqual(out,base);
 const south=w55RuleGlsl(W55_RULES['waverley-south-wall']!),wall=lit(south,[190,2,50]);assert.ok(wall.moon[0]!>wall.moon[2]!,'the south wall beyond the west shed');
 assert.deepEqual(lit(south,[20,2,60]),base,'its lamplit west end untouched');assert.deepEqual(lit(south,[260,2,30]),base,'faded out at its east end');
 assert.ok(!/w55/i.test(source('waverley-south-wall-paving',1).text),'the open ground before it untouched');glow.setLevel(0);
 const over=lit(code,[0,11,27]);assert.ok(over.moon[2]!>high.moon[2]!,'over the roof only part of the change');
});

test('wave 55: the mall roof terrace and the wall at the Steps\' head each take one tone, with no edge across them',()=>{
 const code=w55RuleGlsl(W55_RULES['waverley-frontage-structure']!),ref=lit(code,[-40,16,-60]);
 assert.ok(ref.moon[0]!>ref.moon[2]!);assert.deepEqual(ref.lamp,[0,0,0],'no spill on the terrace');
 for(let x=-86;x<=19.5;x+=3.1)for(let z=-112;z<=-51;z+=2.3){const p=lit(code,[x,16,z]);p.moon.forEach((v,k)=>assert.ok(Math.abs(v-ref.moon[k]!)<1e-6,`terrace ${x},${z}`));assert.deepEqual(p.lamp,ref.lamp);}
 const wall=lit(code,[21,16.5,-123]);for(let z=-127.8;z<=-123;z+=.4)lit(code,[21,16.5,z]).moon.forEach((v,k)=>assert.ok(Math.abs(v/wall.moon[k]!-1)<.02,`wall z ${z}`));
});

test('wave 55: the footbridge steel is brightest at its deck lamps, on the main bridge\'s own lamp run',()=>{
 const lamps=(scene.group.getObjectByName('waverley-footbridges')!.userData.footbridges as {deckLamps:number[][]}).deckLamps,run=w55MainRun(lamps)!;
 assert.ok(run&&Math.abs(run.pitch-5.1)<.05,'the plan\'s pitch');
 const near=lamps.filter(l=>l[2]!>-50&&l[2]!<45&&l[0]!<100);assert.ok(near.length>20);
 const code=w55IronGlsl(run);
 for(const l of near){const s=(l[0]!-run.at[0])*run.dir[0]+(l[2]!-run.at[2])*run.dir[1],off=Math.abs(s/run.pitch-Math.round(s/run.pitch))*run.pitch;assert.ok(off<.7,`lamp ${l} is ${off} m off the run`);}
 const at=lit(code,[...run.at]),mid=lit(code,[run.at[0]+run.dir[0]*run.pitch/2,run.at[1],run.at[2]+run.dir[1]*run.pitch/2]);
 assert.ok(Math.abs(luma(at.lamp)/luma([1.25,.96,.66])-.5*(W55_IRON.floor+W55_IRON.peak))<2e-3);assert.ok(luma(at.lamp)>2.5*luma(mid.lamp)&&luma(mid.lamp)>0,'graded between');
 assert.equal(w55MainRun([]),null);
});
