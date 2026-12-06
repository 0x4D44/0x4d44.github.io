// Waverley wave 24, city (C1, C6; owner's ruling 2026-12-02 20:11: the Castle crag rebuilt to R-wv3-a), the crag's second step:
// more range (greyer lit faces, near-black clefts and recesses), broken shelves and columns, soft scrub masses, the wall foot over the
// crag's top covered (CRAG_PLUG), and a night flood that falls off down and across the rock (web/src/waverley-city.ts CASTLE_BASALT,
// CRAG_PLUG; web/src/waverley-night.ts CASTLE_NIGHT_ROCK).
import test,{after} from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import {buildWaverleyScene} from '../src/waverley-scene.ts';
import {CASTLE_BASALT,CRAG_PLUG} from '../src/waverley-city.ts';
import {CASTLE_NIGHT_ROCK,createWaverleyGlow} from '../src/waverley-night.ts';
import {lightWaverleyNight} from '../src/station-weather.ts';

const scene=buildWaverleyScene({lighting:false});
after(()=>scene.dispose());
const compile=(m:THREE.Material)=>{const sh={vertexShader:THREE.ShaderLib.lambert.vertexShader,fragmentShader:THREE.ShaderLib.lambert.fragmentShader,uniforms:{} as Record<string,THREE.IUniform>};
 m.onBeforeCompile(sh as never,undefined as never);return sh;};
const mesh=(name:string)=>{const m=scene.group.getObjectByName(name) as THREE.Mesh<THREE.BufferGeometry,THREE.MeshLambertMaterial>;assert.ok(m,name);return m;};
const block=(src:string,tag:string)=>{const a=src.indexOf(`// ${tag}-begin`),b=src.indexOf(`// ${tag}-end`);assert.ok(a>0&&b>a,tag);return src.slice(a,b);};

test('W24: the basalt has more range - greyer, lighter lit faces, near-black clefts and recessed cells kept out of the fill',()=>{
 const B=CASTLE_BASALT,[r,g,b]=B.tone,l=.2126*r+.7152*g+.0722*b;
 assert.ok(l>=84&&r-b<=12,`greyer and lighter than wave 23's (84,77,69): luma ${l.toFixed(0)}, r-b ${r-b}`);
 assert.ok(B.lit[1]-B.lit[0]>=1.1,'the lit faces spread wider (wave 23: .7 to 1.5)');
 // re-pinned W25 (both city baselines, 023634bf, deliberately: the near-black joint cores, p10 luma 11, read as ink slashes; the scorer
 // asks for cores about luma 30-40 with a lit lip): the clefts and recesses dark but not black, the fill only partly kept out of them
 // re-pinned W33 pass 2 (deliberately, the lead's order on the w33 crag p1 score: the slots cut black slashes, floors to about luma 40): ceiling .45 to .7
 assert.ok(B.cleft<=.7&&B.recess<=.5,'clefts and the hanging undercut shadows dark');
 assert.ok(B.cleftFill>=.4,'the fill partly kept out of the clefts');
 const fs=compile(mesh('waverley-castle-crag').material).fragmentShader;
 assert.match(fs,/rock \*= mix\( 1\.0, [\d.]+, rec \);/,'the recessed cells darkened');
 assert.match(fs,/max\( c\.y, rec \)/,'and unlit');
 // the recesses and the new scrub masses fade with the fill, so the far Castle stays one clean dark mass (R-wv3-c3)
 assert.match(fs,new RegExp(`float near = 1\\.0 - smoothstep\\( ${B.far[0].toFixed(1)}, ${B.far[1].toFixed(1)}, length\\( w - cameraPosition \\) \\);`));
 assert.match(fs,/float rec = near\*/); // (re-pinned W25: the ivy masses withdrawn, see the scrub test)
});

test('W24: the shelves break - tilted, some dropped, of varied thickness, lips fading along the strike; joints dropped so columns vary',()=>{
 const B=CASTLE_BASALT;
 assert.ok(B.shelfTilt>=.1&&B.shelfDrop>=.25&&B.shelfThick[1]>=2*B.shelfThick[0]&&B.lipFade>0,'irregular shelves');
 assert.ok(B.jointDrop>=.25&&B.colSwing>=3,'columns 4 to 12 m wide');
 const fs=compile(mesh('waverley-castle-crag').material).fragmentShader;
 assert.match(fs,/float keep = step\( [\d.]+, castleBasaltHash\( vec3\( ci, bi, 6\.6 \) \) \)\*smoothstep\( 0\.3, 0\.6, castleBasaltNoise\(/,'some shelves dropped, the rest fading');
 assert.match(fs,/float shelf = 1\.0 \+ aaY\*steepK\*keep\*/,'every lip, undercut and grade under the keep');
 assert.match(fs,/jStr \*= step\(/,'some joints dropped');
});

// re-pinned W25 (both city baselines, 023634bf, deliberately: the soft scrub masses and ivy read as soft dark blotches, x 817-840,
// y 447-457 and x 730-750, y 424-439, and a stretched horizontal smear on the ledge tops, x 792-838, y 413-422): withdrawn from the rock
test('W24 (re-pinned W25): no soft scrub masses or ivy in the basalt - the crag\'s drawn clumps are its bushes',()=>{
 const fs=compile(mesh('waverley-castle-crag').material).fragmentShader,body=fs.slice(fs.indexOf('vec3 castleBasalt( vec3 w, vec3 n )'));
 assert.ok(!/float seat =|float clump =|float ivy =/.test(body),'no open-face scrub seat, clump or ivy field');
 // (W25 pass 2: scrub back only in the clefts' runs and on the wall-foot ledges; pinned in the w25 test)
 assert.match(body,/ return mix\( rock, scrub, max\( scC, scL \) \);\n\}/,'the rock, with scrub only in the clefts and on the ledges');
 assert.ok(mesh('waverley-crag-scrub'),'the drawn scrub clumps stand');
});

test('W24: the wall foot over the crag\'s top at the castle view x 752-775, y 414-428 is behind rock (CRAG_PLUG), no grey sliver',()=>{
 const cam=new THREE.PerspectiveCamera(45,1280/800,.5,20000);cam.position.set(-600,12.4,30);cam.lookAt(-595,80,372);cam.updateProjectionMatrix();cam.updateMatrixWorld();
 scene.group.updateMatrixWorld(true);const rc=new THREE.Raycaster(),crag=mesh('waverley-castle-crag');
 // MEASURED (raycast, main 915006f2): these pixels met the walls' feet (waverley-building-walls, waverley-city-monuments) over the crag
 for(const [x,y] of [[756,426],[760,427],[773,418],[775,421],[765,420]]){rc.setFromCamera(new THREE.Vector2(x/640-1,1-y/400),cam);
  const hit=rc.intersectObjects([crag,mesh('waverley-building-walls'),mesh('waverley-city-monuments')],false)[0];
  assert.equal(hit?.object.name,'waverley-castle-crag',`pixel ${x},${y}`);}
 assert.ok(CRAG_PLUG.sections<=8,'a small ridge (budget)');
});

test('W24: by night the rock\'s flood falls off down the face and across it, under the walls\'; the walls keep theirs',()=>{
 const N=CASTLE_NIGHT_ROCK;
 assert.ok(N.foot<=.55&&N.down[1]-N.down[0]>=20&&N.across>=.3,'a real fall, down and across');
 const local=buildWaverleyScene({lighting:false}),undo=lightWaverleyNight(local.group,.6),glow=createWaverleyGlow(local.group);glow.setLevel(1);
 try{
  let n=0;
  for(const name of N.names){const m=local.group.getObjectByName(name) as THREE.Mesh|undefined;if(!m)continue;n++;
   const fs=compile(m.material as THREE.Material).fragmentShader;assert.match(block(fs,'castle-wash'),/castle-rock-flood/,`${name} falls off`);}
  assert.ok(n>=2,'the crag and the ground cover');
  for(const name of ['waverley-city-monuments','waverley-building-walls']){const m=local.group.getObjectByName(name) as THREE.Mesh;
   const fs=compile(m.material as THREE.Material).fragmentShader;assert.ok(!block(fs,'castle-wash').includes('castle-rock-flood'),`${name} keeps its wash`);}
 }finally{glow.dispose?.();undo?.();local.dispose();}
 // the fall's own numbers (mirrored from the GLSL): low on the face well under the crest's (the wave-3 ruling keeps the foot lit:
 // waverley-city-w3-calton-castle.test.ts)
 const down=(y:number)=>{const t=Math.max(0,Math.min(1,(y-N.down[0])/(N.down[1]-N.down[0])));return N.foot+(1-N.foot)*t*t*(3-2*t);};
 assert.ok(down(32)<=.6*down(60),'darker down the face');
});

test('W24 pass 2: the undercut shadows hang ragged under the lips (no column-bounded boxes), crisp joints, lit rock near R-wv3-a, bushes lit on top',()=>{
 const B=CASTLE_BASALT,fs=compile(mesh('waverley-castle-crag').material).fragmentShader;
 // the scorer (w24 crag p1): set-back column cells read as rectangular dark boxes; soft vertical smears; lit rock ~80 luma against ~130
 assert.ok(!fs.includes('vec3( ci, bi, 2.7 )'),'no per-column set-back cell');
 assert.match(fs,/float run = smoothstep\( [\d.]+, [\d.]+, castleBasaltNoise\( vec3\( u\/6\.0, gi\*2\.3, 7\.7 \) \) \);/,'broken along the strike, not by column');
 assert.match(fs,/rec = aaU\*aaY\*steepK\*run\*smoothstep\( 0\.8 - hang, 0\.84 - hang, gf \)/,'a ragged lower edge under the lip');
 assert.ok(!/float gb = [^;]*\bci\b/.test(fs),'its ledge lines shared by every column');
 assert.match(fs,/under \*= smoothstep\( 0\.0, 0\.35, min\( cf, 1\.0 - cf \) \);/,'the column undercut eased at its sides');
 assert.match(fs,/1\.0 - smoothstep\( 0\.7\*jw, jw, jd \)/,'a crisp (ragged) joint edge');
 assert.ok(B.recessDepth[1]>=2*B.recessDepth[0],'the hang varies');
 // (pass 3: the lit range eased back, .85-3.1 to .55-1.85, the rock out-shining the walls; pinned in the pass 3 test)
 // (re-pinned W25: the painted bushes, their crown shade and the ivy withdrawn with the soft scrub; see the scrub test)
 assert.ok(!fs.includes('bushUp'),'no painted bush shade');
});

test('W24 pass 3: a cooler lit rock under the walls, shaded down the face; recessed joints with a lit lip and ragged, varied width; flat facets under a fine grain',()=>{
 // the scorer (w24 crag p2): lit rock (96,97,72) chalky khaki and the brightest mass over the walls' ~94 luma; ink-black uniform joints;
 // soft blotches in the cells read as stretched texture
 const B=CASTLE_BASALT,[r,g,b]=B.tone;
 // re-pinned W31 (deliberately; the wave-31 brief and both city baselines on 9f1ab05b: the crag a pale cool grey close to the walls,
 // R-wv3-a's basalt darker and warmer grey-brown): red over blue up to 12, W24 pass 1's own ceiling (was 6)
 assert.ok(r-b<=12&&r>=g,'cooler than wave 23\'s khaki: less yellow');
 assert.ok(B.lit[1]<=2&&B.fillFoot<=.6&&B.fillFall[1]>B.fillFall[0],'the fill eased and falling down the face');
 assert.ok(B.cleft>=.18,'a cleft is dark, not ink');
 assert.ok(B.jointWander[1]>=3*B.jointWander[0]&&B.jointLip===0,'width varies down a joint; no lit lip'); // re-pinned W33 pass 2 (deliberately, the lead's order on the w33 crag p1 score: the pale strips edging the slots removed): was > 0
 assert.ok(B.grain>0&&B.grainCell<1,'a fine grain');
 const fs=compile(mesh('waverley-castle-crag').material).fragmentShader;
 assert.match(fs,/float jd = min\( cf, 1\.0 - cf \) \+ /,'a ragged joint edge');
 assert.match(fs,/float jointLip = /);
 assert.match(fs,/rock \*= 1\.0 \+ near\*\( 1\.0 - smoothstep\( 0\.3, 1\.0, fwidth\( q\.y \)\/[\d.]+ \) \)\*/,'the grain gone at distance (no far speckle)');
 assert.match(fs,/castleBasaltLit = \( [\d.]+ \+ [\d.]+\*c\.w \+ [\d.]+\*\( p - 0\.5 \) \)/,'the fill flat per column face, no smooth blotch');
 assert.match(fs,new RegExp(`fillK \\*= mix\\( ${B.fillFoot.toFixed(2)}, 1\\.0, smoothstep\\( ${B.fillFall[0].toFixed(1)}, ${B.fillFall[1].toFixed(1)}, vCastleBasaltW\\.y \\) \\);`),'shaded down the face');
});
