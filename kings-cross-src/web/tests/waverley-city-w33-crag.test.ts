// Waverley wave 33, city (C6, C1; owner's ruling 2026-12-02: "lit grey-brown jointed basalt in vertical ledges with scrub in the
// clefts"): the Castle crag darker by day (its fill, not its albedo, so the night flood is unchanged), its joints more continuous and
// its shelves fewer (uprights, not strata), no pale lit lips and little green ledge paint; the curtains a dark coursed rubble near the
// rock's tone, the night wash's gain raised to hold their floodlit night (web/src/waverley-city.ts CASTLE_BASALT, CASTLE_RUBBLE,
// CASTLE_RUBBLE_FACE; web/src/waverley-night.ts CASTLE_NIGHT_WALLS).
import test,{after} from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import {buildWaverleyScene} from '../src/waverley-scene.ts';
import * as C from '../src/waverley-city.ts';
import * as N from '../src/waverley-night.ts';

const scene=buildWaverleyScene({lighting:false});
after(()=>scene.dispose());
const luma=(r:number,g:number,b:number)=>.2126*r+.7152*g+.0722*b;
const fsOf=(name:string)=>{const m=scene.group.getObjectByName(name) as THREE.Mesh;assert.ok(m,name);
 const sh={vertexShader:THREE.ShaderLib.lambert.vertexShader,fragmentShader:THREE.ShaderLib.lambert.fragmentShader,uniforms:{}};
 (m.material as THREE.Material).onBeforeCompile(sh as never,undefined as never);return sh.fragmentShader;};
const B=C.CASTLE_BASALT as unknown as {fill:number;jointDrop:number;jointBreak:readonly number[];shelfDrop:number;stamp:{lip:number};scrub:{ledgeAt:readonly number[]}};
const F=C.CASTLE_RUBBLE_FACE as unknown as {courseTone?:number;bed?:number;warm:readonly number[]};

test('W33 C6: the day rock darker through its fill (fe31e32c: .9), the albedo and so the night flood kept',()=>{
 // MEASURED (in memory) in R-wv3-a: the rock ~96-115 luma against the sky's 238 (~.42); fe31e32c's capture read 83 against 170 (.49)
 assert.ok(B.fill<=.6,`fill ${B.fill}`);
 assert.deepEqual([...C.CASTLE_BASALT.tone],[92,92,86],'the albedo is wave 31\'s');
});

test('W33 C6: uprights, not strata - more joints carried further, fewer shelves, no pale lit lips, little ledge paint',()=>{
 assert.ok(B.jointDrop<=.25&&B.jointBreak[1]<=.5,`joints: drop ${B.jointDrop}, break ${B.jointBreak}`);
 assert.ok(B.shelfDrop>=.45,`shelves dropped: ${B.shelfDrop}`);
 // pass 2 (w33 crag p1 scorer: black slashes edged in pale strips): the slots' floor lifted, no lip beside a joint
 const J=C.CASTLE_BASALT as unknown as {cleft:number;jointLip:number;treadRock:number};assert.ok(J.cleft>=.48&&J.cleft<1&&J.jointLip===0&&J.treadRock<=.5,`slots ${J.cleft}, lip ${J.jointLip}`);
 assert.equal(B.stamp.lip,0,'no lit lip on a shelf (the pale stamps)');
 assert.ok(B.scrub.ledgeAt[0]>=.75,`ledge scrub on few ledges: ${B.scrub.ledgeAt}`);
});

test('W33 C1: the curtains a dark coursed rubble near the rock, their floodlit night held',()=>{
 const R=C.CASTLE_RUBBLE.curtain;
 // MEASURED (in memory) in R-wv3-a: the shaded curtains ~91-101 luma against the shaded rock's ~91-100 (about 1.0); fe31e32c's capture
 // read walls 125 over rock 83 (1.5)
 assert.ok(luma(...R)<=.6*luma(1.02,1.08,1.02),`curtain ${R}`);
 assert.ok(R[2]<=R[0],'blue no more than red (the W17 pin)');
 assert.ok(F.courseTone&&F.courseTone>=.08&&F.bed&&F.bed<=.8,'each course its own tone over a shadowed bed');
 assert.ok(Math.max(...F.warm)-Math.min(...F.warm)<=.05,'the stones grey-brown, not buff');
 const fs=fsOf('waverley-city-monuments');
 assert.match(fs,/rub \*= mix\(1\.0, [\d.]+, cAa\*\(1\.0-smoothstep\(0\.0,0\.22,fract\(q\.y\/[\d.]+\)\)\)\);/,'the bed joint, faded with distance');
 // by night the wash's gain over the darker stone keeps fe31e32c's floodlit curtains (gain x stone within 5%)
 const g=N.CASTLE_NIGHT_WALLS.gain['waverley-city-monuments'];
 assert.ok(Math.abs(g*luma(...R)/(.25*luma(1.02,1.08,1.02))-1)<=.05,`night gain ${g}`);
});

test('W33 C6: the left slab (castle view x 615-690, y 390-445) stands in narrow sections, not two cells 14-15 m wide',()=>{
 const g=(scene.group.getObjectByName('waverley-castle-crag') as THREE.Mesh).geometry.toNonIndexed(),P=g.getAttribute('position');let worst=0,seen=0;
 for(let t=0;t<P.count;t+=3){const v=[0,1,2].map(k=>new THREE.Vector3().fromBufferAttribute(P,t+k)),c=v[0].clone().add(v[1]).add(v[2]).divideScalar(3);
  if(c.x<-606||c.x>-588||c.z<302||c.z>311||c.y<45||c.y>68)continue;seen++;
  const x=v.map(p=>p.x);worst=Math.max(worst,Math.max(...x)-Math.min(...x));}
 g.dispose();
 assert.ok(seen>=12,`faces measured: ${seen}`);assert.ok(worst<10,`widest cell ${worst.toFixed(1)} m (fe31e32c: about 16)`);
});
