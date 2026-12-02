// Wave 10, station roof (station baseline 9ae434f3, S1 and S2 "what blocks 9"): the gable screens glazed from below, a second brace
// layer, bright rivet heads, darker blue-grey cassettes with silver bars by day, and soft roof glows at night.
import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import * as THREE from 'three';
import {unpackWaverleyScene} from '../../core/waverley-data.ts';
import {WAVERLEY_FOOTBRIDGE_FOOTPRINTS,WAVERLEY_ROOF_CUTOUTS,WAVERLEY_STATION_ROOF_ID,waverleyStationRoof} from '../src/waverley-station.ts';
import {addIronProfile,waverleyStationPlan,waverleyStructureBatches,WAVERLEY_W8_IRON_UV,WAVERLEY_W10_BRACE,WAVERLEY_W10_RIVETS,WAVERLEY_W12_RIVETS} from '../src/waverley-station-structure.ts';
import {addGableFaces,addRoofSheen,roofHeight,WAVERLEY_GABLE_GLAZING,WAVERLEY_ROOF_PROFILE,WAVERLEY_ROOF_W10_GLASS,WAVERLEY_W22_GABLE_RIBS} from '../src/waverley-roof.ts';
import {WAVERLEY_GABLE_FACE} from '../src/waverley-station-textures.ts';
import * as night from '../src/waverley-night.ts';
import {DERIVATIVES,Glsl,Mat,Sampler} from './glsl.ts';

const json=(name:string)=>JSON.parse(readFileSync(new URL(`../src/data/${name}`,import.meta.url),'utf8')),data=unpackWaverleyScene(json('waverley-scene.json'));
const plan=waverleyStationPlan(data,waverleyStationRoof(data.roofs.find(r=>r.id===WAVERLEY_STATION_ROOF_ID)),WAVERLEY_ROOF_CUTOUTS,WAVERLEY_FOOTBRIDGE_FOOTPRINTS);
const U=WAVERLEY_W8_IRON_UV,luma=(c:readonly number[])=>.2126*c[0]!+.7152*c[1]!+.0722*c[2]!;

test('W10 S2: the gable infills\' face toward the station is a glazed screen (dark glass lit by the sky, pale bars, a lattice); the outward face stays plain',()=>{
 const m=new THREE.MeshLambertMaterial();addGableFaces(m);
 const t={vertexShader:THREE.ShaderLib.lambert.vertexShader,fragmentShader:THREE.ShaderLib.lambert.fragmentShader,uniforms:{}} as unknown as THREE.WebGLProgramParametersWithUniforms;
 m.onBeforeCompile(t,{} as THREE.WebGLRenderer);
 assert.match(t.vertexShader,/vGableWorld = \( modelMatrix\*vec4\( transformed, 1\.0 \) \)\.xyz;/);
 const sky=t.fragmentShader.split('// waverley-gable-sky-begin')[1]!.split('// waverley-gable-sky-end')[0]!;
 assert.match(sky,/hemisphereLights\[0\]\.skyColor/);assert.match(sky,/indirectDiffuse \+= gableSky\*[\d.]+\*gableGlass/,'the sky lights the glass only');
 const end='return max( max( mullion, transom ), waverleyGableLattice );\n}',fs=t.fragmentShader;
 const G=new Glsl(fs.slice(fs.indexOf('float waverleyGableLattice;'),fs.indexOf(end)+end.length));
 const block=t.fragmentShader.split('// waverley-gable-face-begin')[1]!.split('// waverley-gable-glazing-end')[0]!,code=G.snippet(block);
 const V=new Mat(4,[1,0,0,0, 0,1,0,0, 0,0,1,0, 0,0,0,1]),[ox,oz]=WAVERLEY_GABLE_FACE.out,dir=[oz,-ox];
 const run=(inward:boolean,s:number,y:number)=>{const n=inward?[-ox,0,-oz]:[ox,0,oz];
  const vars:Record<string,unknown>={normal:n,viewMatrix:V,diffuseColor:[.8,.8,.8,1],vGableWorld:[dir[0]!*s,y,dir[1]!*s]};code({vars:vars as never});
  return (vars.diffuseColor as number[])[0]!;};
 const Gl=WAVERLEY_GABLE_GLAZING,pane=run(true,.3,8.6),mullion=run(true,1.2,8.6),out=run(false,.3,8.6);
 assert.ok(Math.abs(pane-.8*Gl.glass)<1e-6,`a pane takes the glass's low diffuse: ${pane}`);
 assert.ok(mullion>.8*Gl.glass*3,`a mullion is pale steel: ${mullion}`);
 // Re-pinned wave 22 roof (deliberately; station baseline d2579a64, both scorers, S1: "the near gables are plain white; wv1-a shows ribbed
 // cladding with a frame"): the outward face is still no glazed screen (no glass, no lattice) but the plain tone under the wave 22 ribs and
 // frame (WAVERLEY_W22_GABLE_RIBS), between its frame tone and its lit rib tone; was exactly the plain tone. Same 1e-3 tolerance. Approved
 // by the lead on the w22 roof p1 score (G/scores/waverley-w22-roof-p1-cmp-score.md: the scorer finds the ribs a gain) and landed on
 // the p2 score (G/scores/waverley-w22-roof-p2-cmp-score.md: LAND, no regressions).
 const plain=new THREE.Color(WAVERLEY_GABLE_FACE.plain).r,R22=WAVERLEY_W22_GABLE_RIBS;
 assert.ok(out>=plain*R22.frameTone-1e-3&&out<=plain*R22.litTone+1e-3,'the outward face is the plain sheet, ribbed');
 assert.match(block,/gableGlass = gableIn\*/,'no glass (no sky light) on the outward face');
 // far off, the pulses average: the screen is mostly glass, not speckle
 DERIVATIVES.width=5;try{const far=run(true,.3,8.6);assert.ok(far>pane*1.2&&far<mullion*.8,`far mean ${far}`);}finally{DERIVATIVES.width=.002;}
});

// Re-pinned wave 16 (station baselines 1e96ba5b s1 and s2, S2 item 2: "the big diagonals cross at several angles; b3 shows an even,
// regular lattice"): this layer was the defect named, so the test now pins its replacement deliberately: no brace at the old lower
// drop, the one layer at 0.62 m carrying at least as many corners as the two layers did (the upper layer's X now crosses
// WAVERLEY_W16_BRACE.split panels a slope), at the same counting tolerance (corners within 0.01 m of the drop).
test('W10 S2 (re-pinned wave 16): the braces are one even layer, no second layer at the old lower drop',()=>{
 const b=waverleyStructureBatches(plan,{detail:true}),cos=Math.cos(Math.atan2(WAVERLEY_ROOF_PROFILE.rise,WAVERLEY_ROOF_PROFILE.pitch/2));
 const p=b.secondary.positions,uv=b.secondary.uvs;let low=0,high=0;
 for(let i=0;i<p.length/3;i++){if(Math.floor(uv[i*2+1]!)!==U.angle)continue;const drop=(roofHeight(p[i*3]!)-p[i*3+1]!)*cos;
  if(Math.abs(drop-WAVERLEY_W10_BRACE.drop)<.01)low++;else if(Math.abs(drop-.62)<.01)high++;}
 assert.ok(high>2000&&low===0,`${low} lower-layer and ${high} upper-layer brace corners`);
});

test('W10 S2 (re-pinned W12: dark): rivet heads are small solid dots, on webs as well as undersides, and still fade far off',()=>{
 const m=new THREE.MeshLambertMaterial({vertexColors:true});addIronProfile(m);
 const t={vertexShader:THREE.ShaderLib.lambert.vertexShader,fragmentShader:THREE.ShaderLib.lambert.fragmentShader,uniforms:{}} as unknown as THREE.WebGLProgramParametersWithUniforms;
 m.onBeforeCompile(t,{} as THREE.WebGLRenderer);
 const code=new Glsl('').snippet(t.fragmentShader.split('// waverley-iron-profile-begin')[1]!.split('// waverley-iron-profile-end')[0]!);
 const run=(u:number,v:number,width=.002)=>{DERIVATIVES.width=width;const vars:Record<string,unknown>={vIronUv:[u,v],diffuseColor:[1,1,1,1]};
  try{code({vars:vars as never});return (vars.diffuseColor as number[])[0]!;}finally{DERIVATIVES.width=.002;}};
 // Re-pinned wave 12 roof (deliberately; station baseline 90b121cd, S2 item 2, both scorers: "the rivets are pale beads; R-wv1-b3 shows
 // small, dense, dark heads clustered at the gussets"; WAVERLEY_W12_RIVETS): each head a small dark dot, solid (no ring of another tone),
 // at the same margins from 1 as the bright ones were (1.5 -> 0.5, 1.4x -> 1/1.4x), on the new pitch; small and fading far off as before.
 const R=WAVERLEY_W10_RIVETS,head=WAVERLEY_W12_RIVETS.pitch/2,at=(cls:number,f:number)=>cls+U.span*f,row=at(U.rivet,U.rivetRows[0]);
 // fix (w10 p2 score, defect 1): a small dot, no wider than a third of wave 10 p1's 0.045 m ring
 assert.ok(run(head,row)<.5,'a head is dark at its centre');
 assert.ok(R.dot<=.015+1e-9&&run(head+R.dot+.006,row)===1,'and small: bare flange just past it');
 let high=-Infinity;for(let i=0;i<60;i++)for(let j=-3;j<=3;j++)high=Math.max(high,run(i*WAVERLEY_W12_RIVETS.pitch/60,at(U.rivet,U.rivetRows[0]+j*.01))); // clear of the arrises
 assert.ok(high<=1+1e-9,`no bright ring: brightest ${high}`);
 assert.ok(run(head,at(U.web,U.flangeBottom/2))<run(0,at(U.web,U.flangeBottom/2))/1.4,'a rivet row on the web\'s flange line');
 const ring=head;
 assert.ok(Math.abs(run(ring,at(U.rivet,U.rivetRows[0]),.2)-run(0,at(U.rivet,U.rivetRows[0]),.2))<.03,'far off they fade');
});

test('W10 S1: by day the cassette panes a darker blue-grey and the bars silver, faded out at night with the sheen',()=>{
 const W=WAVERLEY_ROOF_W10_GLASS;
 assert.ok(luma(W.tint)<.65&&W.tint[2]>W.tint[0]+.1,'darker and bluer');assert.ok(W.bar<1,'quiet bars'); // re-pinned wave 11 (deliberately: station baseline 50760dd3, S1 item 1, the lifted bars read as a white tile grid; R-wv1-a2's slopes are near-uniform), was W.bar>1
 const m=new THREE.MeshLambertMaterial();addRoofSheen(m);
 const t={vertexShader:THREE.ShaderLib.lambert.vertexShader,fragmentShader:THREE.ShaderLib.lambert.fragmentShader,uniforms:{}} as unknown as THREE.WebGLProgramParametersWithUniforms;
 m.onBeforeCompile(t,{} as THREE.WebGLRenderer);
 const sheen=t.fragmentShader.split('// waverley-roof-sheen-begin')[1]!.split('// waverley-roof-sheen-end')[0]!;
 assert.match(sheen,/paneK = mix\(vec3\(1\.0\),[^;]*,WAVERLEY_SHEEN_DAY\);/,'gone at full night');
 assert.match(sheen,/directDiffuse \*= paneK;[\s\S]*indirectDiffuse \*= paneK;/);
});

test('W10 night (re-pinned wave 12 roof p2): the North Bridge panes\' strip glows as the rest of the roof, no core and no feather',()=>{
 const scene=new THREE.Scene(),group=new THREE.Group();group.name='waverley-roof';group.userData.platformLampHeads=[92,7,10];scene.add(group);
 const top=new THREE.Mesh(new THREE.BufferGeometry(),new THREE.MeshLambertMaterial());top.name='waverley-mapped-roofs';group.add(top);
 const glow=night.createWaverleyGlow(scene);glow.setLevel(1);
 try{
  const t={vertexShader:THREE.ShaderLib.lambert.vertexShader,fragmentShader:THREE.ShaderLib.lambert.fragmentShader,uniforms:{}} as unknown as THREE.WebGLProgramParametersWithUniforms;
  top.material.onBeforeCompile(t,{} as THREE.WebGLRenderer);
  const src=t.fragmentShader.split('// waverley-roof-transmission-begin')[1]!.split('// waverley-roof-transmission-end')[0]!.replace(/^\s*#.*$/gm,'');
  const code=new Glsl('').snippet(src),rect=((t.uniforms as Record<string,THREE.IUniform>).uWaverleyRoofRect!.value as THREE.Vector4).toArray();
  const at=(z:number)=>{const vars:Record<string,unknown>={vStationLampWorld:[93,9,z],vStationLampNormal:[.37,.93,0],cameraPosition:[130,25,z],
   diffuseColor:[.062,.062,.062,1],sampledDiffuseColor:[.1,.1,.1,1],uStationLampLevel:1,uStationLampSnow:0,uStationLampFog:0,uWaverleyRoofWet:0,uWaverleyRoofRect:rect,
   uWaverleyRoofLight:new Sampler(null),totalEmissiveRadiance:[0,0,0]};
   code({vars:vars as never,fns:{texture2D:()=>[.3,0,0,1]}});return luma(vars.totalEmissiveRadiance as number[]);};
  // Re-pinned wave 12 roof p2 (deliberately; w12 roof p1 score, HOLD: these five pane cores were the yellow diagonal streaks at x 1040-1140, y 470-525 in wv-roof-from-north-bridge night, and the full-strength glow round them the white lobe at x 900-1000; the owner's scorer asks for an even band, waverley-night.ts WAVERLEY_ROOF_NIGHT_GAIN): was a full-strength core to z 9 falling geometrically over 10 m; under even light the
  // glow is now the same at the five panes, beside them and far off.
  const inside=at(8),four=at(13),two=at(11),far=at(21);
  assert.ok([two,four,far].every(v=>Math.abs(v-inside)<1e-6*Math.max(inside,1e-3))&&inside>0,`one level: ${inside}, ${two}, ${four}, ${far}`);
 }finally{glow.dispose();}
});

test('W10 fix (p2 score, defect 2): after dark the gable screens\' glass drops its sky light and takes the main glazing\'s night tone; by day it is untouched',()=>{
 const compile=(m:THREE.MeshLambertMaterial)=>{const t={vertexShader:THREE.ShaderLib.lambert.vertexShader,fragmentShader:THREE.ShaderLib.lambert.fragmentShader,uniforms:{}} as unknown as THREE.WebGLProgramParametersWithUniforms;
  m.onBeforeCompile(t,{} as THREE.WebGLRenderer);return t.fragmentShader;};
 const day=new THREE.MeshLambertMaterial();addGableFaces(day);const dayFs=compile(day);
 assert.ok(!/WAVERLEY_GABLE_GLASS_NIGHT \(/.test(dayFs)&&/#define WAVERLEY_GABLE_SKY_DAY 1\.0/.test(dayFs),'by day the sky light alone');
 const scene=new THREE.Scene(),m=new THREE.MeshLambertMaterial();addGableFaces(m);const mesh=new THREE.Mesh(new THREE.BufferGeometry(),m);mesh.name='waverley-gable-cladding';scene.add(mesh);
 const glow=night.createWaverleyGlow(scene);glow.setLevel(1);
 try{
  const fs=compile(m),def=fs.indexOf('#define WAVERLEY_GABLE_SKY_DAY (1.0-uStationLampLevel)'),sky=fs.indexOf('// waverley-gable-sky-begin');
  assert.ok(def>0&&def<sky,'the sky light fades with the lamps (defined before the gable block reads it)');
  assert.match(fs,/#define WAVERLEY_GABLE_GLASS_NIGHT \(uStationLampLevel\*vec3\(/);
  const N=night.WAVERLEY_GABLE_GLASS_NIGHT;assert.ok(N[2]>N[1]&&N[1]>N[0]&&N[2]<.03,'a dark blue-grey, the main glazing\'s night tone');
  assert.match(fs,/totalEmissiveRadiance \*= mix\(1\.0,[\d.]+,uStationLampLevel\*gableGlass\);/,'the paint\'s glow fades on the glass after dark');
 }finally{glow.dispose();}
});
