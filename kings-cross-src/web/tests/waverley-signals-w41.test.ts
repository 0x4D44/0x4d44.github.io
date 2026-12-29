// Wave 41, signals (station baselines 9aad319c, S4 gap 1, both scorers): round hooded lenses instead of square red faces, and the cages'
// inner faces darker so a cage reads deep. Shader only: the cages keep their triangles.
import assert from 'node:assert/strict';
import test from 'node:test';
import * as THREE from 'three';
import {cageMaterial,waverleyFurnitureBatches,WAVERLEY_FURNITURE,WAVERLEY_FURNITURE_PAINT} from '../src/waverley-furniture.ts';
import {WAVERLEY_W41_SIGNAL} from '../src/waverley-signals-w41.ts';

const none={clusters:[],trays:[],columnScreens:[],benches:[],wires:[],kiosks:[],gates:[],railings:[],hungScreens:[],signs:[],cages:[],ole:[]};
const near=(c:ArrayLike<number>,k:number,hex:number)=>{const w=new THREE.Color(hex);return Math.abs(c[3*k]!-w.r)<1e-5&&Math.abs(c[3*k+1]!-w.g)<1e-5&&Math.abs(c[3*k+2]!-w.b)<1e-5;};
const cage=(rotY:number)=>waverleyFurnitureBatches({...none,cages:[{x:5,z:-3,rotY,ref:''}]} as never).cages;

test('W41 S4: every cage side is wound and lit outward, so gl_FrontFacing marks its inner faces at any heading',()=>{
 for(const rotY of [0,.7,2,-1.3,3]){const b=cage(rotY);let sides=0;
  for(let t=0;t<b.indices.length;t+=3){const [a,p,q]=[b.indices[t]!,b.indices[t+1]!,b.indices[t+2]!];if(!near(b.colors,a,WAVERLEY_FURNITURE_PAINT.cage))continue;
   const V=(k:number)=>new THREE.Vector3(b.positions[3*k],b.positions[3*k+1],b.positions[3*k+2]),A=V(a),B=V(p),C=V(q);
   const mid=A.clone().add(B).add(C).multiplyScalar(1/3),out=new THREE.Vector3(mid.x-5,0,mid.z+3),n=new THREE.Vector3(b.normals[3*a],b.normals[3*a+1],b.normals[3*a+2]);
   assert.ok(B.clone().sub(A).cross(C.clone().sub(A)).dot(out)>0&&n.dot(out)>0,`cage at heading ${rotY}: a side wound inward`);sides++;}
  assert.equal(sides,8,'four sides, two triangles each');}
});

test('W41 S4: each aspect spans its own 0-1 UVs, a round lens about 0.18 m inside a hood rim; the glow only in the lens',()=>{
 const b=cage(.4),S=WAVERLEY_W41_SIGNAL,us:number[][]=[];
 for(let k=0;k<b.count;k++)if(near(b.colors,k,WAVERLEY_FURNITURE_PAINT.aspect))us.push([b.uvs[2*k]!,b.uvs[2*k+1]!]);
 assert.equal(us.length,16,'two lamps on each face');
 for(const corner of [[0,0],[1,0],[1,1],[0,1]])assert.equal(us.filter(([u,v])=>u===corner[0]&&v===corner[1]).length,4,`lamp corner ${corner}`);
 const d=WAVERLEY_FURNITURE.signalHead.lamp*S.lens;assert.ok(d>=.12&&d<=.18,`lens ${d.toFixed(3)} m across (R-wv1-b2)`);
 assert.ok(S.rim>S.lens&&S.rim<1&&S.rimTone>3*S.headTone,'a rim that reads against the black head, inside the quad');
 const t={vertexShader:THREE.ShaderLib.lambert.vertexShader,fragmentShader:THREE.ShaderLib.lambert.fragmentShader,uniforms:{}} as unknown as THREE.WebGLProgramParametersWithUniforms;
 cageMaterial().onBeforeCompile(t,undefined as never);const fs=t.fragmentShader;
 assert.match(fs,/waverley-w41-signal-begin[\s\S]*#include <emissivemap_fragment>\nif \(vColor\.r > 0\.5 && vColor\.g < 0\.3\) totalEmissiveRadiance \+= vec3\(0\.6, 0\.006, 0\.004\) \* waverleyW41Lens;/);
 assert.match(fs,/!gl_FrontFacing\) \{\n  waverleyW41Inner = 0\.500;/);
 // pass 2 (w41 p1 HOLD: 1-3 px lenses broke into crosses): edges antialiased over the pixel footprint, and a far lens a soft dot no smaller than BASE's square
 assert.match(fs,/lensPx = max\(fwidth\(lensR\), 1e-4\);[^\n]*\nif \(vColor\.r > 0\.5/,'fwidth taken outside the branch');
 // pass 3 (w41 p2 HOLD: the far dot grew past the opening onto the rim and the plate): the red clipped at farLens, never past it, about BASE's square's area
 const half=WAVERLEY_FURNITURE.signalHead.lamp/2,R=S.farLens*half,base=.16**2,H=WAVERLEY_FURNITURE.signalHead;
 assert.ok(Math.PI*R*R>=base&&Math.PI*R*R<=1.3*base&&S.far[0]<S.far[1],`a far lens ${(Math.PI*R*R/base).toFixed(2)}x BASE's 0.16 m square`);
 assert.ok(2*H.lampAt-2*R>=.1&&(H.lampUp-R)-(-H.plateDown+H.plate[1]/2)>=.025,'dark between a pair\'s lenses and over the plate');
 assert.match(fs,/lensHi = min\([^;]*, 0\.629\)/,'the antialiasing band never past the clip'); // re-pinned wave 55 (the owner's photo-wins ruling of 2026-12-29 on signal heads): .76 of a .24 m quad -> .629 of a .29 m one, the same 0.091 m
 // pass 3d (own sig6: a hard 3 px disc rasterised as a plus): a far lens is BASE's square, the disc only where it can show
 assert.ok(Math.abs(S.farSquare-.16/WAVERLEY_FURNITURE.signalHead.lamp)<1e-9);assert.match(fs,/lensD = mix\(lensR, max\(abs\(lensAt\.x\), abs\(lensAt\.y\)\) \* 1\.140, lensFar\);/);
 assert.match(fs,/smoothstep\(lensLo, lensHi, lensD\)/);
 assert.ok(fs.indexOf('waverley-w41-signal-begin')>fs.indexOf('#include <map_fragment>'),'after the map, so the lens overrides the mesh texel');
});
