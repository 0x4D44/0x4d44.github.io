// Waverley wave 25, city (C1, C3, C6; both city baselines on 023634bf): the Castle crag's joints with a lit lip and shallower cores, no
// soft scrub blotches, the lit rock cooler and the lower and west faces in shade, the night flood falling off across the rock; the
// panorama's foreground grass and Calton lane, the burial-ground grass without checker, and the Scott lawn's stripes and night tone
// (web/src/waverley-city.ts CASTLE_BASALT, CALTON_LAWN; waverley-city-ground.ts LAWN_MOWN, LAWN_NIGHT, LANE_NEAR;
// waverley-city-burial.ts burialPatch; waverley-night.ts CASTLE_NIGHT_ROCK).
import test,{after} from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import {buildWaverleyScene} from '../src/waverley-scene.ts';
import * as C from '../src/waverley-city.ts';
import * as G from '../src/waverley-city-ground.ts';
import * as Bu from '../src/waverley-city-burial.ts';
import * as N from '../src/waverley-night.ts';
import {lightWaverleyNight} from '../src/station-weather.ts';

const scene=buildWaverleyScene({lighting:false});
after(()=>scene.dispose());
const compile=(m:THREE.Material)=>{const sh={vertexShader:THREE.ShaderLib.lambert.vertexShader,fragmentShader:THREE.ShaderLib.lambert.fragmentShader,uniforms:{} as Record<string,THREE.IUniform>};
 m.onBeforeCompile(sh as never,undefined as never);return sh.fragmentShader;};
const fsOf=(g:THREE.Object3D,name:string)=>{const m=g.getObjectByName(name) as THREE.Mesh|undefined;assert.ok(m,name);return compile(m.material as THREE.Material);};
const B=(C as unknown as {CASTLE_BASALT:Record<string,unknown>}).CASTLE_BASALT as unknown as {topDim:number;jointRun:number;tone:readonly number[];cleft:number;cleftFill:number;jointLip:number;lipBand?:readonly number[];fill:number;fillTint?:readonly number[];west?:number;fillFoot:number;fillFall:readonly number[]};

test('W25 C1/C6: the joints shallow with a lit lip; the rock cooler, lit at the crest, its lower and west faces in shade',()=>{
 assert.ok(B.cleft>=.35&&B.cleftFill<=.6,'a joint core about luma 30-40, not ink');
 // re-pinned W33 pass 2 (deliberately, the lead's order on the w33 crag p1 score: the pale strips edging the slots removed): was at least .4
 assert.ok(B.jointLip===0&&B.lipBand&&B.lipBand[1]>=2.4,'no lit lip');
 const [r,g,b]=B.tone;assert.ok(r>=g&&g>=b,'the wave-23 rule: red >= green >= blue');
 assert.ok(B.fillTint&&B.fillTint[2]>B.fillTint[0],'the shade fill cool (the rock read khaki)');
 assert.ok(B.west!==undefined&&B.west<=.5,'west faces in shade');
 assert.ok(B.fillFoot<=.35&&B.fillFall[0]>=44,'the face under the crest in shade');
 const fs=fsOf(scene.group,'waverley-castle-crag');
 assert.match(fs,/fillK \*= mix\( [\d.]+, 1\.0, smoothstep\( -0\.70, 0\.20, \( vec4\( normal, 0\.0 \) \* viewMatrix \)\.x \) \);/,'the west cut on the world normal');
 assert.match(fs,/directionalLights\[ 0 \]\.color \* vec3\( [\d.]+, [\d.]+, [\d.]+ \) \* BRDF_Lambert/,'the tinted fill');
 // pass 2 (landing scorer, w25 crag p1): scrub in the clefts (their halo, in runs) and on the near-flat ledges under the wall foot
 const S=(B as unknown as {scrub?:{halo:number;ledgeY:readonly number[];dark:readonly number[];light:readonly number[]};topDim:number;jointRun:number});
 assert.ok(S.scrub&&S.scrub.halo>1&&S.scrub.ledgeY[0]>=50,'cleft and wall-foot ledge scrub');
 assert.ok(S.scrub!.light.every((v,i)=>i===1||v<S.scrub!.light[1])&&Math.max(...S.scrub!.light)<.08,'a dark green');
 assert.ok(S.topDim<=.6&&S.jointRun<=4,'the ledge plate not cut darker; joints in short runs');
 assert.match(fs,/float scC = steepK\*c\.z\*smoothstep\(/,'seated on the cleft halo');
 assert.match(fs,/float scL = near\*smoothstep\( [\d.]+, [\d.]+, w\.y \)\*smoothstep\( [\d.]+, [\d.]+, castleBasaltNoise\( q\/[\d.]+ \+ 4\.1 \) \+ [\d.]+\*\( n\.y - [\d.]+ \) \);/,'and the ledges under the wall foot, the normal only biasing a world noise (pass 3: no facet-cut triangles)');
 assert.match(fs,/float scC = steepK\*c\.z\*/,'cleft scrub on the steep faces only (pass 3: no ladder on the gentle ramp)');
 assert.match(fs,/float joint = steepK\*aaU\*jStr\*/,'the joints and their lips on the steep faces only (pass 3)');assert.match(fs,/float jointLip = steepK\*/);
 assert.match(fs,/fillK \*= smoothstep\( [\d.]+, [\d.]+, dot\( directionalLights\[ 0 \]\.color, vec3\( 0\.3333 \) \) \);/,'the fill gone with the sun (the moon lit the rock edge to edge)');
});

test('W25 C6: by night the crag falls dark between the flood\'s pools, its crest lit',()=>{
 const R=N.CASTLE_NIGHT_ROCK;assert.ok(R.across>=.75&&R.down[0]>=30,'deeper pools across, the fall starting higher');
});

test('W25 C3: the Scott lawn (East gardens) carries strong stripes (W26: no longer desaturated); at night it darkens and greys (night only)',()=>{
 const M=(G as unknown as {LAWN_MOWN:{east?:{amp:number;sat:number}}}).LAWN_MOWN;// re-pinned W26 (deliberately; the wave-26 brief and both city baselines on f3184577: the lawn "olive and flat", (90,117,58) against
 // R-wv3-b's saturated (118,144,48)): no longer desaturated (sat 1, was < .85); the saturation is pinned by the W26 gardens test
 assert.ok(M.east&&M.east.amp>=.2&&M.east.sat>=1,'LAWN_MOWN.east');
 const day=fsOf(scene.group,'waverley-ground-cover');
 assert.ok(day.includes('mownEast * mownIn'),'desaturated on the East lawn');
 assert.ok(!day.includes('lawn-night'),'the day program has no night lawn');
 const L=(G as unknown as {LAWN_NIGHT?:{dark:number;sat:number}}).LAWN_NIGHT;assert.ok(L&&L.dark<=.75&&L.sat>=.8&&L.sat<1,'LAWN_NIGHT: darker, keeping its green against the path (pass 2)');
 const local=buildWaverleyScene({lighting:false}),undo=lightWaverleyNight(local.group,.6),glow=N.createWaverleyGlow(local.group);glow.setLevel(1);
 try{const night=fsOf(local.group,'waverley-ground-cover');assert.match(night,/\/\/ lawn-night-begin\n#ifdef WAVERLEY_CRISP_LAWN\n[^\n]*crispLawn\*uStationLampLevel/,'the night lawn by the night level');
  assert.ok(night.indexOf('float crispLawn = 0.0;')>0&&night.indexOf('float crispLawn = 0.0;')<night.indexOf('lawn-night-begin'),'after the lawn mask is declared');}
 finally{glow.dispose?.();undo?.();local.dispose();}
});

test('W25 C6: the burial-ground grass tone is smooth across its 3 m cells (no checker)',()=>{
 const P=(Bu as unknown as {burialPatch?:(x:number,z:number)=>number}).burialPatch;assert.ok(P,'burialPatch');
 let worst=0;for(let x=250;x<360;x+=3)for(let z=-260;z<-130;z+=3){const k=P(x,z);worst=Math.max(worst,Math.abs(P(x+3,z)-k),Math.abs(P(x,z+3)-k));}
 assert.ok(2*Bu.BURIAL.patch*worst<=.05,`neighbouring cells within 5% (${(2*Bu.BURIAL.patch*worst).toFixed(3)})`);
});

test('W25 C6: the panorama\'s near grass has straw patches, tussocks and metre shading; the Calton lane is grained and toned out to its range',()=>{
 const L=C.CALTON_LAWN as unknown as {near?:readonly number[]};assert.ok(L.near&&L.near[1]<=80,'near the eye only (no d2 or overview change)');
 const fs=fsOf(scene.group,'waverley-ground-cover');
 assert.match(fs,/W25 C6: the near grass's straw patches/);
 assert.ok(fs.indexOf('float lnPx = fwidth(')<fs.indexOf('if (lawnZone > 0.0)'),'the pixel span in uniform flow');
 const LN=(G as unknown as {LANE_NEAR?:{far:readonly number[]}}).LANE_NEAR;assert.ok(LN&&LN.far[0]>=125,'the lane 100-125 m off');
 assert.match(fs,/W25 C6: the Calton lane's own grain/);
 assert.ok(!/float stLane = step\(/.test(fs),'the lane zone eased in, no hard box corner');
});
