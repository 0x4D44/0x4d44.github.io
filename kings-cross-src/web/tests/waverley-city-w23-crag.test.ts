// Waverley wave 23, city (C1, C6; owner's ruling 2026-12-02 20:11: the Castle crag rebuilt to R-wv3-a): one jointed basalt for the
// drawn crag and the ground's steep faces in the Castle's box, projected on the vertical planes in world metres, lit as in the photo
// (web/src/waverley-city.ts CASTLE_BASALT, castleCragBasalt, castleRockFace).
import test,{after} from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import {buildWaverleyScene} from '../src/waverley-scene.ts';
import {CASTLE_BASALT} from '../src/waverley-city.ts';

const scene=buildWaverleyScene({lighting:false});
after(()=>scene.dispose());
const shader=(name:string)=>{const m=scene.group.getObjectByName(name) as THREE.Mesh<THREE.BufferGeometry,THREE.MeshLambertMaterial>;assert.ok(m,name);
 const sh={vertexShader:THREE.ShaderLib.lambert.vertexShader,fragmentShader:THREE.ShaderLib.lambert.fragmentShader,uniforms:{} as Record<string,THREE.IUniform>};
 m.material.onBeforeCompile(sh as never,undefined as never);return sh;};
const block=(src:string,tag:string)=>{const a=src.indexOf(`// ${tag}-begin`),b=src.indexOf(`// ${tag}-end`);assert.ok(a>0&&b>a,tag);return src.slice(a,b);};

test('the drawn Castle crag is the basalt: the joint map on the vertical planes in world metres, not its vertex strips or run UVs',()=>{
 const sh=shader('waverley-castle-crag'),fs=sh.fragmentShader;
 // re-pinned W24 (crag second step, C1/C6 deliberately: each plane's columns also hand back their recessed cells, an out parameter; same check)
 assert.ok(fs.includes('castleBasaltCols( q.z, q.y, steepK, recX )*wx'),'laid on the face\'s strike, the two vertical planes blended');
 const b=block(fs,'castle-basalt');
 assert.match(b,/diffuseColor\.rgb = castleBasalt\(vCastleBasaltW, n\);/,'the rock colour (its scrub in the clefts and on the shelves) replaces the vertex tones and their hard scrub cells');
 assert.ok(fs.indexOf('// castle-basalt-begin')>fs.indexOf('#include <color_fragment>'),'after the vertex colours');
 assert.match(block(fs,'castle-basalt-normal'),new RegExp(`nw\\.y\\*${CASTLE_BASALT.flatten.toFixed(2)}`),'the plates\' tilt eased');
 assert.match(block(fs,'castle-basalt-fill'),/directionalLights\[ 0 \]\.color/,'the day fill scales with the sun');
 // from Calton Hill and North Bridge the Castle stays the dark mass R-wv3-c3 shows: the fill fades out with distance
 assert.match(block(fs,'castle-basalt-fill'),new RegExp(`smoothstep\\( ${CASTLE_BASALT.far[0].toFixed(1)}, ${CASTLE_BASALT.far[1].toFixed(1)}, length\\( vCastleBasaltW - cameraPosition \\) \\)`),'faded with distance');
 assert.ok(CASTLE_BASALT.far[1]<1000,'gone by the panorama');
});

test('the Calton crag keeps its own red-brown rock; the ground cover\'s steep Castle faces take the same basalt and fill',()=>{
 assert.ok(!shader('waverley-calton-crag').fragmentShader.includes('castle-basalt'),'Calton untouched');
 const fs=shader('waverley-ground-cover').fragmentShader,b=block(fs,'castle-rock-face');
 assert.match(b,/castleBasalt\(vCastleRockW, n\)/);
 assert.match(b,new RegExp(`smoothstep\\(${(CASTLE_BASALT.crest-4).toFixed(1)},${CASTLE_BASALT.crest.toFixed(1)},vCastleRockW\\.y\\)`),'the green above the crest line is rock to the wall foot');
 assert.match(block(fs,'castle-basalt-fill'),/castleRockSteep \* fillK/);
});

test('the basalt is R-wv3-a\'s warm grey-brown: columns of varying width with deep clefts, offset shelves (lit lip, undercut), soft scrub',()=>{
 // pass 2 (landing scorer, w23-crag-p1: lit rock chalky olive and lighter than the walls; a regular joint grid; drape, not ledges;
 // hard olive scrub patches on open faces): a warm grey-brown albedo under a modest fill, the joint map's grid withdrawn for
 // procedural columns and shelves
 const B=CASTLE_BASALT,[r,g,b]=B.tone,l=.2126*r+.7152*g+.0722*b;
 assert.ok(l>=60&&l<=110,`albedo luma ${l.toFixed(0)}`);
 assert.ok(r>=g&&g>=b&&r-b<=25,'warm grey-brown, not olive or blue');
 assert.ok(B.fill>0&&B.fill<=1.2,'lit as in the photo, at or below the walls');
 // re-pinned W33 pass 2 (deliberately, the lead's order on the w33 crag p1 score: the slots cut black slashes, floors to about luma 40): ceiling .45 to .7
 assert.ok(B.cleft<=.7,'clefts under the rock');
 assert.ok(B.colVary>=1&&B.shelf[1]>=1.5*B.shelf[0],'columns and shelves vary, not a grid');
 assert.ok(B.lip>0&&B.undercut>B.lip,'a lit lip over a shadowed undercut');
 // re-pinned W25 (both city baselines, 023634bf, deliberately: the basalt's soft scrub read as blotches and a stretched smear at the
 // castle view x 730-840, y 413-457): no soft scrub in the rock; the crag's drawn scrub clumps (waverley-crag-scrub) are the bushes
 const fs=shader('waverley-castle-crag').fragmentShader;
 const body=fs.slice(fs.indexOf('vec3 castleBasalt( vec3 w, vec3 n )'));
 // (W25 pass 2, landing scorer w25 crag p1: scrub back, but only in the clefts and on the ledges under the wall foot, see the w25 test)
 const code=body.slice(0,body.indexOf('\n}\n')).split('\n').filter(l=>!l.trim().startsWith('//')).join('\n');
 assert.ok(!/\bivy\b|float seat =/.test(code),'no ivy or open-face scrub seat painted on the rock');
 assert.match(code,/return mix\( rock, scrub, max\( scC, scL \) \);/,'scrub only in the clefts and on the wall-foot ledges');
 assert.ok(scene.group.getObjectByName('waverley-crag-scrub'),'the drawn scrub clumps stand');
 assert.ok(B.patchAmp>=.1,'a broad mottle, not one tone');
});
