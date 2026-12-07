// Wave 37 Old Town (C5): the city's walls and ashlar turn from buff toward the photos' sooted grey-brown by day (FABRIC_SOOT).
import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import {FABRIC_SOOT,fabricSootGlsl,WINDOW_MIX,windowMixGlsl,ROOF_FURNITURE,roofFurnitureGlsl} from '../src/waverley-city.ts';
import {buildWaverleyScene} from '../src/waverley-scene.ts';

const mesh=(g:THREE.Object3D,n:string)=>g.getObjectByName(`waverley-building-${n}`) as THREE.Mesh;
const program=(m:THREE.Material)=>{const sh={vertexShader:THREE.ShaderLib.lambert.vertexShader,fragmentShader:THREE.ShaderLib.lambert.fragmentShader,uniforms:{}} as unknown as THREE.WebGLProgramParametersWithUniforms;m.onBeforeCompile(sh,{} as THREE.WebGLRenderer);return sh;};
// FABRIC_SOOT's grade in JS, as its shader computes it
const grade=(c:readonly number[]):number[]=>{const a=FABRIC_SOOT.hue*Math.PI/180,k=1/Math.sqrt(3),Y=(v:readonly number[])=>.299*v[0]+.587*v[1]+.114*v[2],y=Y(c),d=k*(c[0]+c[1]+c[2]);
 const x=[k*c[2]-k*c[1],k*c[0]-k*c[2],k*c[1]-k*c[0]],r=c.map((v,i)=>v*Math.cos(a)+x[i]*Math.sin(a)+k*d*(1-Math.cos(a))),ry=Y(r);return r.map(v=>Math.max(0,ry+(v-ry)*FABRIC_SOOT.chroma)*y/ry);};
const hue=(c:readonly number[])=>{const [r,g,b]=c,mx=Math.max(r,g,b),mn=Math.min(r,g,b);return mx===r?60*(g-b)/(mx-mn):mx===g?60*(2+(b-r)/(mx-mn)):60*(4+(r-g)/(mx-mn));};

test('W37 C5: by day the walls and ashlar turn from buff toward grey-brown at the same luma; slates and night keep BASE',()=>{
 // MEASURED BASE panorama means (Old Town, mid blocks, right group) to inside the photos' 18-35 deg, chroma cut, luma kept
 for(const c of [[88,82,71],[89,87,71],[73,72,57]]){const o=grade(c),h=hue(o);
  assert.ok(h>=15&&h<=40,`${c}: hue ${h.toFixed(0)}`);
  assert.ok(Math.max(...o)-Math.min(...o)<(Math.max(...c)-Math.min(...c))*.8,`${c}: chroma cut`);
  assert.ok(Math.abs(.299*o[0]+.587*o[1]+.114*o[2]-(.299*c[0]+.587*c[1]+.114*c[2]))<.5,`${c}: luma kept`);}
 assert.ok(FABRIC_SOOT.hue<0&&FABRIC_SOOT.hue>=-30&&FABRIC_SOOT.chroma>=.35&&FABRIC_SOOT.chroma<1,'a grade, not a repaint');
 const s=buildWaverleyScene({lighting:false});try{
  for(const name of ['walls','ashlar']){const f=program(mesh(s.parts.buildings,name).material as THREE.Material).fragmentShader;
   assert.ok(f.includes(fabricSootGlsl()+'#include <specularmap_fragment>')||f.includes(fabricSootGlsl()),name);
   assert.match(f,/diffuseColor\.rgb = mix\( sootC, sootR, smoothstep\( 0\.50, 1\.50, dot\( directionalLights\[ 0 \]\.color/,`${name}: by day only (the key light the sun)`);}
  assert.doesNotMatch(program(mesh(s.parts.buildings,'tops').material as THREE.Material).fragmentShader,/sootR/,'the slates keep their own grade');
 }finally{s.dispose();}
});

test('W37 C5: far windows vary in tone window by window, every one still a window; flat roofs carry rooflights and plant, by day',()=>{
 const W=WINDOW_MIX;
 assert.ok(W.dark+W.sky<=.4&&W.darkTone>=.35&&W.skyTone<=2.1&&W.spread[0]>=.8&&W.spread[1]<=1.2,'a mix, not a repaint: most windows near the map\'s glass');
 const R=ROOF_FURNITURE;assert.ok(R.light+R.plant<=.5&&R.size[0]<R.cell&&R.plantSize[0]<R.cell-1.2,'one piece a cell, inside it');
 const s=buildWaverleyScene({lighting:false});try{
  const walls=program(mesh(s.parts.buildings,'walls').material as THREE.Material).fragmentShader;
  assert.ok(walls.includes(windowMixGlsl()),'the walls vary their far windows');
  assert.match(windowMixGlsl(),/mixOn = [^;]*fabGate \* smoothstep\( 0\.50, 1\.50, dot\( directionalLights/,'past the near fade, by day only');
  assert.ok(!('FABRIC_LOT' in ((mesh(s.parts.buildings,'ashlar').material as THREE.Material).defines??{})),'the plain ashlar has no windows to vary (its copy is compiled out)');
  const tops=program(mesh(s.parts.buildings,'tops').material as THREE.Material).fragmentShader;
  assert.ok(tops.includes(roofFurnitureGlsl()),'the flat roofs carry furniture');
  assert.match(roofFurnitureGlsl(),/rfFlat = smoothstep\( 0\.9000, 0\.9700, vSlateUp \) \* smoothstep\( 0\.50, 1\.50/,'flat faces only, by day only');
 }finally{s.dispose();}
});
