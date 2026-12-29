// Waverley wave 26, city (C4, C6): the Salisbury Crags' cliff band and bare face (waverley-salisbury.ts), the Calton crag broken up
// and half hidden by scrub (CALTON_CRAG_BREAKUP), the Governor's House west tower round (the re-pinned wave 4 test), Nelson broader in
// its upper stages, and the far hills a hazed blue-grey (FAR_COLOURS).
import test,{after} from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import {createTerrain} from '../../core/terrain.ts';
import {buildWaverleyScene} from '../src/waverley-scene.ts';
import {WAVERLEY_BACKDROP_FILE,FAR_COLOURS,FAR_AIR} from '../src/waverley-backdrop.ts';
import {SALISBURY_CREST,SALISBURY_BAND,salisburyCrest,onSalisburyFace} from '../src/waverley-salisbury.ts';
import {CALTON_CRAG,CALTON_CRAG_BREAKUP,NELSON_FORM} from '../src/waverley-city-monuments.ts';

const scene=buildWaverleyScene({lighting:false});
after(()=>scene.dispose());
const shader=(name:string)=>{const m=scene.group.getObjectByName(name) as THREE.Mesh<THREE.BufferGeometry,THREE.MeshLambertMaterial>;assert.ok(m,name);
 const sh={vertexShader:THREE.ShaderLib.lambert.vertexShader,fragmentShader:THREE.ShaderLib.lambert.fragmentShader,uniforms:{} as Record<string,THREE.IUniform>};
 m.material.onBeforeCompile(sh as never,undefined as never);return sh;};

test('W26 C4: the Salisbury crest the band hangs from follows the DTM\'s highest ground within 4 m',()=>{
 const t=createTerrain(WAVERLEY_BACKDROP_FILE);
 for(let z=SALISBURY_CREST.z0;z<=SALISBURY_CREST.z0+SALISBURY_CREST.step*(SALISBURY_CREST.y.length-1);z+=20){
  let top=-Infinity;for(let x=980;x<=1320;x+=4)top=Math.max(top,t.heightAt(x,z));
  const c=salisburyCrest(z);assert.ok(Math.abs(c.y-top)<4,`z ${z}: crest ${c.y.toFixed(1)} against the DTM's ${top.toFixed(1)}`);
  assert.ok(Math.abs(t.heightAt(c.x,z)-top)<12,`z ${z}: the crest line at x ${c.x.toFixed(0)} stands near the top`);}
});

test('W26 C4: both grounds draw the band, and the backdrop lays no stretched ledges or bands on the face',()=>{
 const back=shader('waverley-backdrop-ground').fragmentShader,cover=shader('waverley-ground-cover').fragmentShader;
 for(const fs of [back,cover]){assert.match(fs,/float salisburyBand\( vec3 w, vec3 n \)/);assert.match(fs,/mix\( diffuseColor\.rgb, SALISBURY_TONE \* salisburyJoint\( v\w+ \), salisburyBand\( v\w+, \w+ \) \)/);}
 assert.ok(back.includes('cragLedge *= 1.0 - bkSalis;')&&back.includes('bkBand *= 1.0 - bkSalis;'),'the stretched noises off the face');
 // the joints run up the face (columnar dolerite), not along it: their cell is taller than it is wide
 assert.ok(SALISBURY_BAND.joint[1]>3*SALISBURY_BAND.joint[0]);
 // dark: under the backdrop's crag face tone
 const l=(c:readonly number[])=>.2126*c[0]+.7152*c[1]+.0722*c[2];assert.ok(l(SALISBURY_BAND.tone)<.11);
});

test('W26 C4: no massed tree stands on the Salisbury face (the blue-grey speckles in wv-calton-hill-d2)',()=>{
 const m=scene.group.getObjectByName('waverley-wood-crowns') as THREE.InstancedMesh,M=new THREE.Matrix4(),p=new THREE.Vector3();assert.ok(m);
 let on=0;for(let i=0;i<m.count;i++){m.getMatrixAt(i,M);p.setFromMatrixPosition(M);if(onSalisburyFace(p.x,p.z,scene.terrain.heightAt(p.x,p.z)))on++;}
 assert.equal(on,0);
 // the rule holds the face: a point 90 m west of the crest and 40 m under it is on it, the crest's far side and the foot are not
 const c=salisburyCrest(380);assert.ok(onSalisburyFace(c.x-90,380,c.y-40)&&!onSalisburyFace(c.x+20,380,c.y)&&!onSalisburyFace(c.x-90,380,c.y-70));
});

// Re-pinned W27 (deliberate, the scorers' named defect): W26 pinned the crag "darker red-brown" (mean value at most 0.9 of the older
// tones, red at least 14 over green); both 1abe832f city baselines then named those "flat red-brown facet slabs" (MEASURED (37,19,12) in
// the slab) against R-wv3-d2's grey-brown rock near the Governor's House walls' value. The same two checks now pin the W27 look: the
// value within 0.9-2.0 of those older tones (not the near-black slab), and grey-brown, red no more than 8 over green.
test('W26 C4 (re-pinned W27): the Calton crag is grey-brown rock, broken into patches and half hidden by scrub in its own program',()=>{
 const lin=(h:string)=>{const v=parseInt(h.slice(1),16);return [(v>>16)&255,(v>>8)&255,v&255];};
 const old=['#4a3d34','#52443a','#3f352e','#574a3e','#463b33'].map(lin),now=CALTON_CRAG.tones.map(lin),lum=(c:number[])=>.2126*c[0]+.7152*c[1]+.0722*c[2];
 const mean=(a:number[][])=>a.reduce((s,c)=>s+lum(c),0)/a.length;
 assert.ok(mean(now)>=.9*mean(old)&&mean(now)<=2*mean(old),'near the old value, not the near-black slab');// re-pinned W29 (deliberate, the scorers' named defect, the same bound's width): both 47e0174d city baselines named the W27 grey-brown
 // "olive-brown" against R-wv3-d2's warmer red-brown rock (MEASURED there: red 1.13, blue 0.72 of green); red 10-18 over green, blue under it
 // re-pinned W55 (the owner's ruling of 2026-12-29: the photo wins on Calton's rock colour): R-wv3-d2's rock MEASURED (52,51,40), so red 1-9 over green (was 10-18, the same width), blue under it
 assert.ok(now.every(c=>c[0]-c[1]>=1&&c[0]-c[1]<=9&&c[2]<c[1]),'grey-brown: red 1-9 over green, blue under it');
 const fs=shader('waverley-calton-crag').fragmentShader,a=fs.indexOf('// calton-crag-breakup-begin');
 assert.ok(a>fs.indexOf('#include <color_fragment>'),'over the vertex tones');
 assert.ok(CALTON_CRAG_BREAKUP.share>=.8&&CALTON_CRAG_BREAKUP.at[0]>=.4&&CALTON_CRAG_BREAKUP.at[1]<=.65,'scrub over about half the face, the rock showing between');
 assert.match(fs,new RegExp(`smoothstep\\( ${CALTON_CRAG_BREAKUP.fade[0].toFixed(3)}, ${CALTON_CRAG_BREAKUP.fade[1].toFixed(3)}, length\\( vCragBW - cameraPosition \\) \\)`),'the fine patches fade with distance');
 assert.ok(!shader('waverley-castle-crag').fragmentShader.includes('calton-crag-breakup'),'the Castle crag untouched');
});

test('W26 C4: Nelson\'s upper stages broader: the fifth stage at least 0.65 of the first, each draw still 0.3 m a side in (W15)',()=>{
 assert.ok(1-4*NELSON_FORM.step>=.65&&NELSON_FORM.step<.1,`fifth stage ${(1-4*NELSON_FORM.step).toFixed(2)} of the first`);
 assert.ok(NELSON_FORM.proud6>=1,'the top steps out');
});

test('W26 C6: the far hills a darker blue-grey than they were, blue over green over red, under a thicker veil',()=>{
 for(const c of [FAR_COLOURS.far,FAR_COLOURS.farWood])assert.ok(c[2]>=c[1]&&c[1]>=c[0],`${c} leans blue`);
 assert.ok(FAR_COLOURS.farGold[1]>=FAR_COLOURS.farGold[0]-.01&&FAR_COLOURS.farGold[2]>=FAR_COLOURS.farGold[0]-.01,'the gold only a lean');
 const lum=(c:readonly number[])=>.2126*c[0]+.7152*c[1]+.0722*c[2];assert.ok(lum(FAR_COLOURS.far)<.6*lum([.22,.32,.13]));
 assert.ok(FAR_AIR.cap>=.6);
});
