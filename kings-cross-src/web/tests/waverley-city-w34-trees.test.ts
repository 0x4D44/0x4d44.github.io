// Wave 34 city C3: a crown shaded as one leafy mass, its rims star-shaped, its greens one family, dark at night (waverley-city-trees.ts).
import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import * as Tr from '../src/waverley-city-trees.ts';

const program=()=>{const sh={vertexShader:THREE.ShaderLib.lambert.vertexShader,fragmentShader:THREE.ShaderLib.lambert.fragmentShader,uniforms:{}};Tr.leafSprites(new THREE.MeshLambertMaterial()).onBeforeCompile(sh as never,undefined as never);return sh;};

test('W34 C3: every clump of a crown takes the crown\'s own normal and leaf pattern, no tone or tilt of its own',()=>{
 const {vertexShader:vs,fragmentShader:fs}=program();
 assert.ok(fs.includes('normal = leafNc;')&&vs.includes('vLeafUp = 0.6 * vLeafCr.y'),'one mass');
 assert.ok(vs.lastIndexOf('vLeafW = leafMI[ 3 ].xyz + leafRight')>vs.indexOf('vLeafW = ( modelMatrix'),'one place for every clump');
 assert.ok(!/vLeafInner|vLeafLobe|vLeafN0/.test(vs+fs),'no per-clump shade');
 assert.equal(fs.match(/leafCl = leafCell\(/g)?.length,1+Tr.LEAF_MASS.sprays.length);
 assert.ok(fs.indexOf('normal = leafNc;')<fs.indexOf('leafCl = leafCell('),'the leaves over the crown');
});

test('W34 C3: a clump\'s rim is broken by its angle only (no detached fleck), and never past its quad',()=>{
 const fs=program().fragmentShader;
 for(const m of fs.matchAll(/leafNoise\( vec3\( (\w+)/g))assert.equal(m[1],'leafDir');
 assert.ok(fs.includes('vec3 leafQ = vec3( leafDir')&&fs.includes(`${Tr.LEAF_RIM.max.toFixed(3)} - length( vLeafUV )`)&&Tr.LEAF_RIM.max<1);
});

test('W34 C3: one family of greens by day; no glow after dark',()=>{
 const F=Tr.LEAF_FAMILY,fs=program().fragmentShader;assert.ok(F.spread<1&&F.night<=.3&&F.hue[1]>F.hue[0]&&F.hue[0]>F.hue[2]);
 assert.ok(fs.includes('vLeafTree * ( 1.0 - leafDark )')&&fs.includes('leafDark * ( 1.0 - vLeafCastle )'));
});
