// Wave 43, Mound platform ends and ballast (station baselines 38ed197f s1 and s2, S3): the ramps clean pale slabs (every ramp term gated
// above a 1:24 ramp's tilt), grime and repairs on them; the west ballast red-brown and the distant rails no longer white (waverley-ramps-w43.ts).
import assert from 'node:assert/strict';
import test,{after} from 'node:test';
import * as THREE from 'three';
import {unpackWaverleyScene} from '../../core/waverley-data.ts';
import dataFile from '../src/data/waverley-scene.json' with {type:'json'};
import {WAVERLEY_FOOTBRIDGE_FOOTPRINTS,WAVERLEY_ROOF_CUTOUTS,WAVERLEY_STATION_ROOF_ID,waverleyStationRoof} from '../src/waverley-station.ts';
import {addTrackbedWarm,waverleyStationPlan,waverleyStructureBatches,WAVERLEY_W28_TRACKBED} from '../src/waverley-station-structure.ts';
import {buildWaverleyScene} from '../src/waverley-scene.ts';
import {createWaverleyGlow,WAVERLEY_W28_NIGHT} from '../src/waverley-night.ts';
import {WAVERLEY_W43_BALLAST,WAVERLEY_W43_RAMPS,WAVERLEY_W43_TILT} from '../src/waverley-ramps-w43.ts';
import {WAVERLEY_W37_DECK} from '../src/waverley-w37-platforms.ts';
import {WAVERLEY_W39_RAMPS} from '../src/waverley-w39-platforms.ts';
import {WAVERLEY_W40_RAMPS} from '../src/waverley-platforms-w40.ts';

const data=unpackWaverleyScene(dataFile as never),roof=waverleyStationRoof(data.roofs.find(r=>r.id===WAVERLEY_STATION_ROOF_ID)!)!;
const plan=waverleyStationPlan(data,roof,WAVERLEY_ROOF_CUTOUTS,WAVERLEY_FOOTBRIDGE_FOOTPRINTS);
const scene=buildWaverleyScene({lighting:false}),glow=createWaverleyGlow(scene.group);after(()=>{glow.dispose();scene.dispose();});
const compile=(m:THREE.Material,level=0)=>{glow.setLevel(level);const t={vertexShader:THREE.ShaderLib.lambert.vertexShader,fragmentShader:THREE.ShaderLib.lambert.fragmentShader,uniforms:{}} as unknown as THREE.WebGLProgramParametersWithUniforms;
 m.onBeforeCompile(t,undefined as never);glow.setLevel(0);return t.fragmentShader;};
const paving=(scene.group.getObjectByName('waverley-platform-surfaces') as THREE.Mesh).material as THREE.Material;
const srgb=(c:readonly number[])=>c.map(x=>{const l=x<=.04045?x/12.92:Math.pow((x+.055)/1.055,2.4);return l;});
const back=(c:readonly number[])=>c.map(l=>255*(l<=.0031308?l*12.92:1.055*Math.pow(l,1/2.4)-.055));
const luma=(c:readonly number[])=>.2126*c[0]!+.7152*c[1]!+.0722*c[2]!;
const hue=(c:readonly number[])=>{const [r,g,b]=c as [number,number,number],mx=Math.max(r,g,b),mn=Math.min(r,g,b);return mx===r?60*((g-b)/(mx-mn)):NaN;};

test('W43 S3 1: every ramp term on the paving takes every Mound ramp (wave 41\'s 1:24 ramps fell under the old gate), the level deck none',()=>{
 const {ramps}=waverleyStructureBatches(plan,{detail:true}),n=ramps.normals; // the normals the shader's vNormal carries (the batch is indexed)
 assert.ok(ramps.triangles>=12&&n.length>=36,`${ramps.triangles} ramp triangles`);
 let least=1;for(let i=1;i<n.length;i+=3)least=Math.min(least,1-n[i]!);
 assert.ok(least>.0008&&least<.002,`the gentlest ramp tilts ${least.toFixed(5)} (1:24 is .00087)`);
 for(const level of [0,1]){
  const fs=compile(paving,level),gates=[...fs.matchAll(/smoothstep\(([\d.]+), ([\d.]+), 1\.0 - dot\(normalize\(vNormal\), \w+\)\)/g)].map(m=>[+m[1]!,+m[2]!]);
  assert.ok(gates.length>=4,`${gates.length} ramp gates (waves 27, 37, 39, 42)`);
  for(const [lo,hi] of gates)assert.ok(hi<=least&&lo>=1e-4,`gate ${lo}-${hi}: full on every ramp (${least.toFixed(5)}), nothing on the level deck`);
 }
 assert.deepEqual([...WAVERLEY_W43_TILT],[.0002,.0005]);
});

test('W43 S3 1: grime toward each toe and a squared tarmac pad on some ramps, inside wave 39\'s ramp branch, day and night',()=>{
 for(const level of [0,1]){
  const fs=compile(paving,level),at=fs.indexOf('waverley-w43-ramps-begin');
  assert.ok(at>fs.indexOf('float w39Ramp')&&at<fs.indexOf('diffuseColor.rgb *= mix(vec3(1.0), w39K, w39Ramp);')&&fs.indexOf('waverley-w43-ramps-end')>at,`in the ramp branch (level ${level})`);
 }
 const R=WAVERLEY_W43_RAMPS;
 assert.ok(R.toe.dark>=.6&&R.toe.dark<=.85&&R.toe.from>=.3&&R.toe.from<=.7,'darker toward the toe, not black');
 // pass 3 (the lead's ask): the ramps' concrete 0.75-1.0 of the deck, only the pads dark (R-wv2-b's tarmac about 0.6), by wave 40's model
 const K=WAVERLEY_W37_DECK.ramp.tone*WAVERLEY_W40_RAMPS.slope,l=(t:number)=>Math.pow(K*t,1/2.2),T=WAVERLEY_W39_RAMPS.tone;
 assert.ok(l(T[0])>=.75&&l(T[1])<=1,`concrete ${l(T[0]).toFixed(2)}-${l(T[1]).toFixed(2)} of the deck`);
 const pad=[l(T[0]*R.pad.tone),l(T[1]*R.pad.tone)];assert.ok(pad[0]>=.5&&pad[1]<=.72,`pads ${pad.map(x=>x.toFixed(2))} of the deck`);
 assert.ok(R.pad.width<=.8&&R.pad.len[0]>=2,'a pad that reads at native size, inside the ramp');
 // pass 4 (the lead's ask): a pad on every ramp, at the level foot, not mid-ramp
 assert.ok(R.pad.share>=1&&R.pad.gap[1]<=3&&R.pad.gap[0]>=.6,'every ramp a pad, its foot a metre or two above the toe');
 assert.ok(compile(paving,0).includes(`float w43At = max(w39Sz.y - mix(${R.pad.gap[0].toFixed(4)}, ${R.pad.gap[1].toFixed(4)},`),'laid from the toe up');
 assert.ok(Math.abs(l(R.knee.k)-1)<=.06&&R.knee.len>=2,`the knee eased from ${l(R.knee.k).toFixed(2)} of the deck over ${R.knee.len} m`);
 assert.ok(compile(paving,0).includes(`w39K = mix(vec3(${R.knee.k.toFixed(4)}), w39K, smoothstep(0.0, ${R.knee.len.toFixed(4)}, w39Along));`),'the knee in the ramp branch');
});

test('W43 S3 2: the west ballast toward R-wv2-b\'s red-brown at its ratio to the parapet; the distant rails a dull steel, dim at night',()=>{
 // BASE's ground between the fans 121,100,89 against its parapet's 169 (MEASURED); R-wv2-b's ballast hue 16-18, 0.47-0.57 of its parapet
 const g=back(srgb([121,100,89].map(x=>x/255)).map((l,i)=>l*WAVERLEY_W43_BALLAST.ground[i]!));
 const h=hue(g),r=luma(g)/169;
 assert.ok(h>=14&&h<=20,`hue ${h.toFixed(1)}`);assert.ok(r>=.47&&r<=.57,`ground/parapet ${r.toFixed(2)}`);
 for(const part of ['ground','ballast'] as const){
  const m=new THREE.MeshLambertMaterial();addTrackbedWarm(m,part);const t={vertexShader:THREE.ShaderLib.lambert.vertexShader,fragmentShader:THREE.ShaderLib.lambert.fragmentShader,uniforms:{}} as unknown as THREE.WebGLProgramParametersWithUniforms;
  m.onBeforeCompile(t,undefined as never);
  const want=WAVERLEY_W28_TRACKBED[part].tint.map((k,i)=>(k*WAVERLEY_W43_BALLAST[part][i]!).toFixed(4)).join(', ');
  assert.ok(t.fragmentShader.includes(`vec3(${want})`),`${part}: wave 28's tint times wave 43's`);
 }
 const rails=(scene.group.getObjectByName('waverley-distant-rails') as THREE.LineSegments).material as THREE.LineBasicMaterial;
 glow.setLevel(0);const day=rails.color.clone().convertLinearToSRGB(),d=[day.r*255,day.g*255,day.b*255];
 assert.equal(rails.color.getHex(),WAVERLEY_W43_BALLAST.rails);
 assert.ok(luma(d)<=100&&luma(d)>=90,`the day line ${luma(d).toFixed(0)}: dark steel, not white (was 0xc3c8cc, 198), still a line over the ballast (~90)`);
 assert.ok(d[0]!>=d[2]!,'warm steel, not cool white');
 const night=new THREE.Color(WAVERLEY_W28_NIGHT.rails).convertLinearToSRGB(),n=[night.r*255,night.g*255,night.b*255];
 assert.ok(luma(n)<.4*luma(d),'the night line still well under the day line');
});

test('W43 night: the west ballast\'s day factors taken back out and the ramps lifted, after dark only (the day programs carry neither)',()=>{
 for(const [name,mark] of [['waverley-ground','wave 43: the day\'s red-brown factors out after dark'],['waverley-ballast','wave 43: the day\'s red-brown factors out after dark'],['waverley-platform-surfaces','waverley-w43-ramps-night-begin']] as const){
  const m=(scene.group.getObjectByName(name) as THREE.Mesh).material as THREE.Material;
  assert.ok(!compile(m,0).includes(mark),`${name}: not by day`);
  const fs=compile(m,1);assert.ok(fs.includes(mark),`${name}: after dark`);
  if(name==='waverley-platform-surfaces')assert.ok(fs.indexOf(mark)<fs.indexOf('#include <lights_fragment_begin>')||fs.indexOf(mark)<fs.indexOf('waverley-w27-paving-fill-begin'),'before the fill takes the albedo');
 }
 const g=(scene.group.getObjectByName('waverley-ground') as THREE.Mesh).material as THREE.Material,fs=compile(g,1);
 assert.ok(fs.includes(`vec3(${WAVERLEY_W43_BALLAST.ground.map(x=>(1/x).toFixed(4)).join(', ')})`),'the exact inverse of the day factors');
 assert.ok(WAVERLEY_W43_RAMPS.night>1&&WAVERLEY_W43_RAMPS.night<=3,'lifted, not lit');
});
