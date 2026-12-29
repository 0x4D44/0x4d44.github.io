// Waverley wave 35, the footbridge and the covered walkway (S6; both 27fa62cf station baselines): riveted plates on the truss, something behind the
// lift's glass, a sheeted walkway roof, and the night balustrade graded to its lamps.
import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import {unpackWaverleyScene} from '../../core/waverley-data.ts';
import dataFile from '../src/data/waverley-scene.json' with {type:'json'};
import {WAVERLEY_LEVELS} from '../src/waverley-mesh.ts';
import {balustradeMaterial,caseGlassMaterial,footbridgeIronMaterial,waverleyFootbridges,WAVERLEY_FOOTBRIDGE,WAVERLEY_W35_LAMPLIGHT,WAVERLEY_W35_TRUSS} from '../src/waverley-footbridges.ts';

const flat={rangeUnder:()=>({min:WAVERLEY_LEVELS.ground,max:WAVERLEY_LEVELS.ground,mean:WAVERLEY_LEVELS.ground})};
const built=waverleyFootbridges({data:unpackWaverleyScene(dataFile as never),ground:flat} as never),F=WAVERLEY_FOOTBRIDGE;
/** Wave 34's ironwork on this flat ground (MEASURED, 27fa62cf). */
// re-pinned wave 55 (deliberately; owner ruling 2026-12-29: the glazed walkway comes out; MEASURED): the enclosed span and its two lifts were 3,853 triangles of this draw; the bounds move down by exactly that
const W55_SPAN=3853;
const BASE_PAINT=25481-W55_SPAN;
const fragment=(m:THREE.Material):string=>{const sh={uniforms:{},fragmentShader:'#include <common>\n#include <emissivemap_fragment>\n#include <lights_fragment_end>',vertexShader:'#include <common>\n#include <uv_vertex>'};m.onBeforeCompile(sh as never,undefined as never);m.dispose();return sh.fragmentShader;};

test('W35 S6: gusset plates at the panel points and plates where the diagonals cross, for fewer triangles than wave 34 drew',()=>{
 const {paint}=built,lo=F.soffit+F.chord,hi=F.soffit+F.girder-F.chord;let gussets=0,crossings=0;
 for(let i=0;i<paint.count;i++){const v=paint.uvs[2*i+1]!,y=paint.positions[3*i+1]!;
  if(v>101&&v<105){gussets++;const off=v%2-1.005;assert.ok(Math.min(Math.abs(y-lo-off),Math.abs(hi-off-y))<1e-3,`a gusset corner at ${y}`);}
  else if(v>105&&v<106){crossings++;assert.ok(Math.abs(y-(F.soffit+F.girder/2))<=WAVERLEY_W35_TRUSS.cross.half+1e-6);}}
 assert.ok(gussets/4>1000&&crossings/4>200,`${gussets/4} gussets, ${crossings/4} crossing plates`);
 // Re-pinned wave 44 footbridge (deliberately, the same bound form): the lift landings (waverleyW44Lift, +688 MEASURED) are in this draw,
 // inside wave 44's +1,500 allocation (brief); the plates themselves still draw no more than wave 34's ironwork.
 assert.ok(paint.triangles<=BASE_PAINT+1500,`${paint.triangles} ironwork triangles, wave 34 drew ${BASE_PAINT}`);
 const s=fragment(footbridgeIronMaterial());assert.match(s,/float w35Rivet\(/);assert.match(s,/mix\( 1\.0, w35Rivet\( rp \), kr \)/,'rivets fade out with distance');
});

// re-pinned wave 55 (deliberately; owner ruling 2026-12-29: the glazed walkway comes out): the covered walkway's sheeted roof was asserted drawn (32 m, 0-10 across); now asserted gone.
test('W35 S6, wave 55: no covered walkway roof is drawn',()=>{
 const {paint}=built;let n=0;
 for(let i=0;i<paint.count;i++)if(paint.uvs[2*i+1]!-200.005>=-1||Math.abs(paint.positions[3*i+1]!-F.enclosureTop-.1)<1e-6)n++;
 assert.equal(n,0);
});

test('W35 S6 night: the balustrade\'s u is its distance along the bridge, and its light peaks at every deck lamp',()=>{
 const {balustrade,plan}=built,L=WAVERLEY_W35_LAMPLIGHT;
 // beside each deck lamp the nearest railing's u x bay is half way through a lamp spacing
 let near=0;
 for(const [x,,z]of plan.deckLamps){let best=Infinity,s=0;
  for(let i=0;i<balustrade.count;i+=4){const X=(k:number)=>balustrade.positions[3*(i+k)]!,Z=(k:number)=>balustrade.positions[3*(i+k)+2]!,U=(k:number)=>balustrade.uvs[2*(i+k)]!;
   const [a,b]=[0,1,2,3].filter(k=>balustrade.uvs[2*(i+k)+1]===0) as [number,number],dx=X(b)-X(a),dz=Z(b)-Z(a),t=Math.max(0,Math.min(1,((x-X(a))*dx+(z-Z(a))*dz)/(dx*dx+dz*dz))),d=Math.hypot(x-X(a)-dx*t,z-Z(a)-dz*t);
   if(d<best){best=d;s=(U(a)+(U(b)-U(a))*t)*F.bay;}}
  if(Math.abs(((s/F.deckLampEvery%1)+1)%1-.5)*F.deckLampEvery<.5)near++;}
 assert.ok(near>=plan.deckLamps.length*.85,`${near} of ${plan.deckLamps.length} lamps on the light's peaks`);
 assert.ok(L.floor+L.peak/(1+(F.deckLampEvery/2)**2/L.reach)<.3*(L.floor+L.peak),'dim between the lamps');
 assert.match(fragment(balustradeMaterial()),/\* uWinNight \* w35Lamp;/,'after dark only');
});

test('W35 S6: behind the lift\'s glass a car, rails and the far frame, and its night light takes their shapes',()=>{
 const s=fragment(caseGlassMaterial()),view=s.slice(s.indexOf('// waverley-case-view-begin'),s.indexOf('// waverley-case-view-end'));
 for(const part of ['viewFrame','viewSteel','carFace','carPane','carSide'])assert.ok(view.includes(`float ${part} =`),part);
 assert.match(view,/diffuseColor\.rgb \*= viewTone \+ viewSheen;/);assert.ok(!view.includes('uWinNight')&&!view.includes('for ('),'by day too, and no loop');
 assert.match(s,/caseLight \*= viewGlow;/);
});
