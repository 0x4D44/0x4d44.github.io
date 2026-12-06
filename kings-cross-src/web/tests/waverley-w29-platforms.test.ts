// Wave 29, platforms (station baselines 47e0174d s1 and s2: S3 surface tone, guidance strip, joints, edge wear; night fill).
import assert from 'node:assert/strict';
import test,{after} from 'node:test';
import * as THREE from 'three';
import {addFlagWear,addGuideWear,WAVERLEY_W29_PLATFORMS} from '../src/waverley-station-structure.ts';
import {buildWaverleyScene} from '../src/waverley-scene.ts';
import {createWaverleyGlow,WAVERLEY_W29_NIGHT} from '../src/waverley-night.ts';

const compile=(m:THREE.Material)=>{const t={vertexShader:THREE.ShaderLib.lambert.vertexShader,fragmentShader:THREE.ShaderLib.lambert.fragmentShader,uniforms:{}} as unknown as THREE.WebGLProgramParametersWithUniforms;
 m.onBeforeCompile(t,undefined as never);return t;};
const P=WAVERLEY_W29_PLATFORMS;

test('W29 S3 1: the flags paler (about 0.75 of the coper, R-wv1-b2 0.80) and neutral to a shade cool (landing pass 2)',()=>{
 const m=new THREE.MeshLambertMaterial({map:new THREE.Texture()});addFlagWear(m,[[[0,0],[10,0]]]);const fs=compile(m).fragmentShader;
 assert.ok(fs.includes(`diffuseColor.rgb *= vec3(${P.tone.map(x=>x.toFixed(4)).join(', ')}); // wave 29`));
 assert.ok(fs.includes('diffuseColor.rgb *= mix(vec3(1.0), vec3(0.6993, 0.6993, 0.6623), max(endsRamp, endsFar));'),'not on the end ramps or the far west platforms (the Mound view keeps BASE)');
 const [r,g,b]=P.tone;assert.ok(g>=1.3&&g<=1.6,'paler: linear 1.3-1.6 (about +15-20% sRGB)');assert.ok(r<=g&&b>=g&&b/g<=1.08,'neutral to a shade cool, as b2 (red - blue about -6)');
});

test('W29 S3 2: the guidance strip lifted toward the flags, its rims eased into the paving; the soffits\' white texel untouched',()=>{
 const m=new THREE.MeshLambertMaterial({map:new THREE.Texture()});addGuideWear(m);const fs=compile(m).fragmentShader;
 const body=fs.split('waverley-guide-wear-begin')[1]!.split('waverley-guide-wear-end')[0]!;
 assert.ok(body.indexOf('w29Rim')>body.indexOf('if (vMapUv.x >'),'inside the strip\'s band only');
 assert.ok(P.guide.every(k=>k>1.15&&k<2.2)&&P.guide[2]>=P.guide[1]&&P.guide[0]>=P.guide[1],'lower contrast, neutral-cool, not green');
 assert.equal(P.guideEdge.edge,1,'landing pass 2: no feathered rims (a crisp edge)');
 assert.ok(fs.includes('reflectedLight.directDiffuse *= 0.9500; // wave 29 pass 4'),'the paving\'s sun share');
 assert.match(body,/float w29Rim = 1\.0 - smoothstep\(0\.0, 0\.4500, 2\.0 \* min\(w29Across, 1\.0 - w29Across\)\);/);
});

test('W29 S3 2-3: the map\'s joints eased near the eye only; a soft broken worn band behind the coper',()=>{
 const m=new THREE.MeshLambertMaterial({map:new THREE.Texture()});addFlagWear(m,[[[0,0],[10,0]]]);const fs=compile(m).fragmentShader;
 // after wave 28's pinned joint lift, on its own lines
 const k=fs.indexOf('diffuseColor.rgb *= 1.0 + mix(0.0900, 0.1500,'),l=fs.indexOf('diffuseColor.rgb *= 1.0 + 0.1000 * w29Joint * w29JointNear;');assert.ok(k>0&&l>k);
 assert.ok(P.joint.lift<=.12&&P.joint.pixel.base+P.joint.pixel.cover<=.15,'a faint line kept (the map joint 7 levels, about 1.11 linear)');
 assert.ok(fs.includes('* jointLine * jointNear * (1.0 - w29JointNear);'),'far off: the pixel joint, where the near lift is not');
 assert.match(fs,/float w29Edge = smoothstep\(0\.2500, 0\.3500, coperD\) \* \(1\.0 - smoothstep\(0\.5000, 0\.6000, coperD\)\)/);
 assert.ok(P.edge.dark<=.22&&P.edge.low<=.4&&P.edge.band[3]<=.6&&P.edge.warm<0,'patchy, the coper side of the tactile (0.6 m) only, cooled against the brown grime');
 assert.ok(fs.includes('reflectedLight.directDiffuse *= 1.0 - 0.1500 * waverleyW29JointSun;')&&P.joint.sun<=.2,'the joints darken the sun light: they show in sun, stay faint in shade');
 const n=new THREE.MeshLambertMaterial({map:new THREE.Texture()});addFlagWear(n);assert.ok(!compile(n).fragmentShader.includes('w29Edge'),'no edges, no band');
});

const scene=buildWaverleyScene({lighting:false}),glow=createWaverleyGlow(scene.group);
after(()=>{glow.dispose();scene.dispose();});
test('W29 night: the paving fill warmer and a step up, in the night program only',()=>{
 const m=(scene.group.getObjectByName('waverley-platform-surfaces') as THREE.Mesh).material as THREE.Material;
 glow.setLevel(0);const day=compile(m).fragmentShader;glow.setLevel(1);const night=compile(m).fragmentShader;glow.setLevel(0);
 assert.ok(!day.includes('WAVERLEY_W29_NIGHT'));assert.ok(night.includes('*vec3((1.050),(0.870),(0.590)) // wave 29'));
 assert.ok(!day.includes('waverley-w29-paving-moon')&&night.includes('reflectedLight.indirectDiffuse *= mix(vec3(1.0), vec3((0.699),(0.699),(0.662)), uStationLampLevel*waverleyW29Tone);'),'the moon and sky light on the paler flags back to BASE\'s after dark only');
 const [r,g,b]=WAVERLEY_W29_NIGHT.fill;assert.ok(r>g&&g>b&&r<=1.2,'warm, a step, not a wash');
});

test('W29 landing pass 2 night: the strip takes the paving\'s night ambient cut and a share of its fill, so it is not lighter than the paving',()=>{
 const m=(scene.group.getObjectByName('waverley-guidance-strip-and-canopy-soffits') as THREE.Mesh).material as THREE.Material;
 glow.setLevel(0);const day=compile(m).fragmentShader;glow.setLevel(1);const night=compile(m).fragmentShader;glow.setLevel(0);
 assert.ok(!day.includes('waverley-w29-strip-night')&&night.includes('waverley-w29-strip-night-begin'));
 assert.ok(night.includes('reflectedLight.indirectDiffuse *= mix(1.0, 0.15, uStationLampLevel);'));
 assert.ok(night.includes('totalEmissiveRadiance = mix(totalEmissiveRadiance, diffuseColor.rgb*vec3(')&&night.includes('guideWearNoise(vStationLampWorld.xz/(9.000)+5.3))), uStationLampLevel);'),'its paint glow replaced by the paving\'s fill, thinned by the same noise');
 assert.ok(WAVERLEY_W29_NIGHT.strip>0&&WAVERLEY_W29_NIGHT.strip<=1,'about the paving\'s fill: its darker map keeps it under the paving');
});
