// Wave 31, station roof (station baselines 9f1ab05b s1 and s2): a sky glare on the sun-facing glass that sweeps the S1 view, louvre and
// frame banding on the gables' outward face, a brighter, varied sky through the glass from below by day only, and no painted criss-cross on the underside glazing (the wv-platform-signal defect: waverley-structure-w7.test.ts).
import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import {addGableFaces,addRoofSheen,addUndersideSky,WAVERLEY_W30_GABLE,WAVERLEY_W31_GABLE_LOUVRE,WAVERLEY_W31_GLARE,WAVERLEY_W31_UNDERSIDE_SKY,WAVERLEY_W22_GABLE_RIBS,WAVERLEY_ROOF_PROFILE} from '../src/waverley-roof.ts';
import {WAVERLEY_GABLE_FACE} from '../src/waverley-station-textures.ts';
import {DERIVATIVES,Glsl} from './glsl.ts';

const compile=(m:THREE.Material)=>{const t={vertexShader:THREE.ShaderLib.lambert.vertexShader,fragmentShader:THREE.ShaderLib.lambert.fragmentShader,uniforms:{}} as unknown as THREE.WebGLProgramParametersWithUniforms;
 m.onBeforeCompile(t,{} as THREE.WebGLRenderer);return t;};
const between=(s:string,tag:string)=>s.split(`// ${tag}-begin`)[1]!.split(`// ${tag}-end`)[0]!;

test('W31 S1: the glare is a gain toward the mirrored sun on the sun-facing slopes, after wave 30, by day only, no added tone',()=>{
 const m=new THREE.MeshLambertMaterial();addRoofSheen(m);const fs=compile(m).fragmentShader,G=WAVERLEY_W31_GLARE;
 assert.ok(fs.indexOf('waverley-roof-w31-glare-begin')>fs.indexOf('waverley-roof-w30-glare-end'),'after wave 30');
 const block=between(fs,'waverley-roof-w31-glare');
 assert.ok(!/\+=/.test(block)&&!/directionalLights\[0\]\.color/.test(block),'a gain, no added tone (w30 p1 HOLD)');
 assert.match(block,/reflect\(-w31V,w31N\)/,'on the mirrored view ray');
 assert.match(block,/w31Sun\*w31Near\*WAVERLEY_SHEEN_DAY\)/,'sun-facing, near and by day only');
 assert.ok(G.peak>1.5&&G.peak<=2.5,`peak ${G.peak}: legible, under clipping`);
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

test('W31 S1: the gables\' outward face carries a louvred foot under a dark frame rail, legible near, faded far',()=>{
 const m=new THREE.MeshLambertMaterial();addGableFaces(m);const fs=compile(m).fragmentShader,L=WAVERLEY_W31_GABLE_LOUVRE,R=WAVERLEY_W22_GABLE_RIBS,F=WAVERLEY_GABLE_FACE;
 assert.ok(fs.indexOf('waverley-gable-w31-louvre-begin')>fs.indexOf('waverley-gable-w30-end'),'after wave 30');
 const code=new Glsl('float waverleyGablePulse( float u, float w ) {\n  float fw = max( fwidth( u ), 1e-4 );\n  float a = u-0.5*fw;\n  float b = u+0.5*fw;\n  return clamp( ( ( floor( b )*w+min( fract( b ), w ) )-( floor( a )*w+min( fract( a ), w ) ) )/fw, 0.0, 1.0 );\n}').snippet(between(fs,'waverley-gable-w31-louvre'));
 const plain=new THREE.Color(F.plain),white=plain.r*WAVERLEY_W30_GABLE.white;
 const run=(y:number,fw:number,x=6)=>{const vars:Record<string,unknown>={vGableWorld:[x,y,0],diffuseColor:[white,white,white,1],gableOut:1};
  const was=DERIVATIVES.width;DERIVATIVES.width=fw;try{code({vars:vars as never});}finally{DERIVATIVES.width=was;}return (vars.diffuseColor as number[])[0]!;};
 const foot=R.foot+R.frame,top=foot+L.band,n=120,fw=.05;let sum=0;
 for(let i=0;i<n;i++)sum+=run(foot+.01+(L.band-.02)*i/n,fw);
 assert.ok(sum/n<white*.85,`louvre band mean ${(sum/n/white).toFixed(2)} of the white`);
 assert.ok(run(top+.05,fw)<white*.5,'the frame rail over the band is dark');
 assert.ok(Math.abs(run(top+.35,fw)-white)<1e-6,'the field between the rails keeps wave 30\'s look');
 assert.ok(Math.abs(run(foot+.1,1)-white)<1e-6,'a far gable keeps its plain tone');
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
