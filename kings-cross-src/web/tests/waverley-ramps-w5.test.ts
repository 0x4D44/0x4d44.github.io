// Wave 5 ramps (S6, F4): the Waverley Bridge carriageway ramps read as coursed ashlar from the Mound eye (HES LB30270: ashlar retaining
// walls, a stepped balustrade, lamp standards), not as plain tan walls.
import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import {ashlarMaterial,WAVERLEY_RAMP_ASHLAR} from '../src/waverley-footbridges.ts';

const compiled=(m:THREE.Material)=>{const sh={uniforms:{} as Record<string,unknown>,fragmentShader:'#include <common>\n#include <map_fragment>\n#include <emissivemap_fragment>\n#include <lights_fragment_end>',vertexShader:'#include <common>'};m.onBeforeCompile(sh as never,undefined as never);return sh.fragmentShader;};

test('S6/F4 wave 5: the ramp walls are coursed ashlar: bed joints every course, staggered perpends, on vertical faces only, fading under a pixel',()=>{
 const A=WAVERLEY_RAMP_ASHLAR,m=ashlarMaterial();
 try{
  const s=compiled(m);
  assert.match(s,/waverley-ramp-ashlar-begin/);
  assert.match(s,/abs\( ashlarN\.y \) < 0\.5/,'walls only, not the coping\'s top');
  assert.match(s,new RegExp(`ashlarWorld\\.y / ${A.course.toFixed(3)}`),'bed joints by height');
  assert.match(s,/0\.5 \* mod\( row, 2\.0 \)/,'perpends staggered half a block a course');
  assert.match(s,/fwidth/,'antialiased and faded at distance');
  assert.ok(m.vertexColors,'ASHLAR in vertex colour (the stone map needs a document; Node has none)');
  assert.notEqual(m.customProgramCacheKey(),(new THREE.MeshLambertMaterial()).customProgramCacheKey());
 }finally{m.dispose();}
 // the stone texture's own block (materials.ts stone tile 1.2 x 0.6 m); joints dark, the course tone a small step
 assert.equal(A.course,.6);assert.equal(A.block,1.2);assert.ok(A.shade<=.6&&A.tone>0&&A.tone<=.1);
 // still drawn at the Mound eye: about 0.09 m a pixel at the ramps (24.3 degree field over 1280 px at ~280 m)
 const px=280*2*Math.tan(24.3/2*Math.PI/180)/1280;assert.ok(A.fade[0]>px,`joints fade from ${A.fade[0]} m a pixel, the Mound sees ${px.toFixed(3)}`);
});
