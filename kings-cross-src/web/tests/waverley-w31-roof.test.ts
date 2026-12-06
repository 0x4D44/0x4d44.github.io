// Wave 31, station roof (station baselines 9f1ab05b s1 and s2): a sky glare on the sun-facing glass that sweeps the S1 view, louvre and
// frame banding on the gables' outward face, a brighter, varied sky through the glass from below by day only, and no painted criss-cross on the underside glazing (the wv-platform-signal defect: waverley-structure-w7.test.ts).
import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import {addGableFaces,addRoofSheen,addUndersideSky,WAVERLEY_W31_GABLE_BUFF,WAVERLEY_W31_GLARE,WAVERLEY_W31_UNDERSIDE_SKY,WAVERLEY_ROOF_PROFILE} from '../src/waverley-roof.ts';

const compile=(m:THREE.Material)=>{const t={vertexShader:THREE.ShaderLib.lambert.vertexShader,fragmentShader:THREE.ShaderLib.lambert.fragmentShader,uniforms:{}} as unknown as THREE.WebGLProgramParametersWithUniforms;
 m.onBeforeCompile(t,{} as THREE.WebGLRenderer);return t;};
const between=(s:string,tag:string)=>s.split(`// ${tag}-begin`)[1]!.split(`// ${tag}-end`)[0]!;

test('W31 S1: the glare is a gain toward the mirrored sun on the sun-facing slopes, after wave 30, by day only, no added tone',()=>{
 const m=new THREE.MeshLambertMaterial();addRoofSheen(m);const fs=compile(m).fragmentShader,G=WAVERLEY_W31_GLARE;
 assert.ok(fs.indexOf('waverley-roof-w31-glare-begin')>fs.indexOf('waverley-roof-w30-glare-end'),'after wave 30');
 const block=between(fs,'waverley-roof-w31-glare');
 assert.ok(!/\+=/.test(block)&&!/directionalLights\[0\]\.color/.test(block),'a gain, no added tone (w30 p1 HOLD)');
 assert.match(block,/reflect\(-w31V,w31N\)/,'on the mirrored view ray');
 assert.match(block,/float w31Gate = w31Sun\*w31Near\*WAVERLEY_SHEEN_DAY;/,'sun-facing, near and by day only');
 // Re-pinned roof2 pass 3 (deliberately; w31 roof p2 score: the broad lift read near-even, the bloom now carries the glare): the broad
 // lobe's floor 1.5 -> 1.3, same ceiling.
 assert.ok(G.peak>1.3&&G.peak<=2.5,`peak ${G.peak}: a gentle gradient under the bloom`);
 // roof2: a narrow near-white core inside the broad lobe, the product capped under clipping
 assert.match(block,/float w31K = min\(/,'capped');
 assert.ok(G.core[0]>G.lobe[0]&&G.core[1]-G.core[0]<(G.lobe[1]-G.lobe[0])/2,'the core is the lobe\'s narrow upper end');
 // Re-pinned roof2 pass 3 (deliberately; w31 roof p2 score: a radial bloom with a 235-250 core): the cap raised 4.2 -> 6, still bounded.
 assert.ok(G.cap<=6&&G.cap>G.peak*1.5,`cap ${G.cap}`);
 // pass 3: the core is a narrow band of R.L (~100 px in S1) and kept off the panes beside the gable wall
 assert.ok(G.core[1]-G.core[0]<=.1,'a tight bloom');
 assert.match(block,/w31Core \*= smoothstep\([\d.]+,[\d.]+,abs\(w31Q\.x\*w31D\.y-w31Q\.y\*w31D\.x\)\);/,'faded beside the gables');
 assert.ok(G.gable[0]>=1&&G.gable[1]>G.gable[0],'off the panes next to the gables');
});

test('W31 S1: from the frozen wv-roof-from-north-bridge camera the lobe sweeps the near slopes, full at the lower left, off at the far right',()=>{
 // MEASURED: the capture's noon sun (key light position 205.3, 571.4, 348.3) and the frozen camera (pos 125.47, 16.73, 35 to -40, 8, 10);
 // the sun-facing slope's normal from WAVERLEY_ROOF_PROFILE (rise over the half pitch).
 const P=WAVERLEY_ROOF_PROFILE,a=Math.atan(P.rise/(P.pitch/2)),N=new THREE.Vector3(Math.sin(a),Math.cos(a),0),L=new THREE.Vector3(205.3192,571.413,348.3262).normalize();
 const eye=new THREE.Vector3(125.47,16.73,35),lobe=(p:THREE.Vector3)=>{const V=eye.clone().sub(p).normalize(),R=N.clone().multiplyScalar(2*N.dot(V)).sub(V);
  const t=Math.min(1,Math.max(0,(R.dot(L)-G.lobe[0])/(G.lobe[1]-G.lobe[0])));return t*t*(3-2*t);},G=WAVERLEY_W31_GLARE;
 const near=lobe(new THREE.Vector3(95,9,45)),far=lobe(new THREE.Vector3(20,9,-60));
 assert.ok(near>.6,`near slopes ${near.toFixed(2)}`);assert.ok(far<.05,`far right ${far.toFixed(2)}`);
});

// Re-pinned wave 31 roof2 (deliberately; w31 roof p1 score, section 4: the louvres read as soft stripes over the mullions, "draw separate
// slats or drop them"): the louvre band is withdrawn and its test with it; the outward face takes R-wv1-a2's warmer buff at the same luma.
test('W31 roof2 S1: the gables\' outward face is a2\'s warm buff, a little brighter, with no louvre band',()=>{
 const m=new THREE.MeshLambertMaterial();addGableFaces(m);const fs=compile(m).fragmentShader,B=WAVERLEY_W31_GABLE_BUFF;
 assert.ok(!fs.includes('waverley-gable-w31-louvre'),'no louvre band');
 assert.ok(fs.indexOf('waverley-gable-w31-buff-begin')>fs.indexOf('waverley-gable-w30-end'),'after wave 30');
 assert.match(between(fs,'waverley-gable-w31-buff'),/mix\( vec3\( 1\.0 \), vec3\( [\d., ]+ \), gableOut \)/,'outward face only');
 const luma=.2126*B[0]+.7152*B[1]+.0722*B[2];
 // Re-pinned roof2 pass 3 (deliberately; w31 roof p2 score: "slightly brighter and yellower toward a2's 211,207,188"): brighter, not
 // darker, so the gable-vs-glass contrast can only grow (was luma 1 +- .005).
 assert.ok(luma>=1&&luma<=1.2,`luma ${luma.toFixed(3)}: brighter by at most a fifth, never darker`);
 assert.ok(B[0]>B[2]+.08,'warmer: red over blue, as a2 (211,207,188 MEASURED)');
});

test('W31 S2: the underside glazing\'s day glow is lifted where seen square on and toward the sun, and is BASE\'s at night',()=>{
 const m=new THREE.MeshLambertMaterial();addUndersideSky(m);const fs=compile(m).fragmentShader,U=WAVERLEY_W31_UNDERSIDE_SKY;
 const block=between(fs,'waverley-underside-w31-sky');
 assert.ok(fs.indexOf('waverley-underside-w31-sky-begin')>fs.indexOf('#include <emissivemap_fragment>'),'after the glow is read');
 assert.match(block,/totalEmissiveRadiance \*= mix\(vec3\(1\.0\),w31K,w31Day\);/,'a day-gated gain on the glow');
 assert.ok(!/\+=/.test(block),'no added light');
 assert.equal(U.graze,1,'glass at a glance keeps BASE\'s milky glow');
 assert.ok(U.up>1.15&&U.up*Math.max(...U.blue)*(1+U.sun)<2.2,'a legible lift, capped');
 assert.ok(U.blue[2]>U.blue[0],'toward the sky\'s blue');
 assert.ok(U.day[0]>.3,'off under the moon');
});
