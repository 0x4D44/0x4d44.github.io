// Waverley wave 50 lawnnight (C3 by night; web/src/waverley-lawnnight-w50.ts): the Scott lawn's off-frame pool kept to the standard's
// foot (no sourceless wash across the lawn), and the panorama's near crowns near-black away from the street lamps, lit toward them.
import test from 'node:test';
import assert from 'node:assert/strict';
import {W43_SCOTT,groundPoolsGlsl} from '../src/waverley-night-w43.ts';
import {W45_SCOTT_LAMPS} from '../src/waverley-castle-night-w45.ts';
import {w38CaltonNightGlsl} from '../src/waverley-w38-calton.ts';
import {W50_CROWN_LAMPS,W50_SCOTT_REACH} from '../src/waverley-lawnnight-w50.ts';
import {Glsl,Mat} from './glsl.ts';

const luma=(c:readonly number[])=>.2126*c[0]!+.7152*c[1]!+.0722*c[2]!;
const strip=(s:string)=>s.replace(/^\s*\/\/.*$/gm,'').replace(/^\s*#.*$/gm,'');

test('W50 C3: the Scott path pool ends where the drawn standard\'s pool ends, not across the lawn',()=>{
 assert.equal(W43_SCOTT.reach,W50_SCOTT_REACH);
 assert.ok(W50_SCOTT_REACH<=W45_SCOTT_LAMPS.pool.reach[1]);
 const [sx,sz]=W43_SCOTT.lamps[0]!;
 const pool=(d:number)=>{const vars={uStationLampLevel:1,cameraPosition:[-240,5.81,10],vStationLampWorld:[sx+d*.7,6,sz-d*.7],diffuseColor:[.1,.12,.08,1],totalEmissiveRadiance:[0,0,0]};
  new Glsl('').run(strip(groundPoolsGlsl()),{vars} as never);return luma(vars.totalEmissiveRadiance);};
 assert.ok(pool(2)>.02,`the pool at its foot ${pool(2).toFixed(4)}`);
 // MEASURED (Node raycast from the frozen eye): the band's lawn lay 5-8 m off the first lamp, x 240-600, y 600-720
 for(const d of [6,8,10,12])assert.equal(pool(d),0,`no light ${d} m off the lamp: ${pool(d).toFixed(4)}`);
});

test('W50 C3: the panorama\'s near crowns keep little fill away from the lamps, and take it on faces turned to a lamp',()=>{
 const eye=[365,45.4,-301];
 const run=(at:readonly number[],n:readonly number[])=>{
  const vars={cameraPosition:[...eye],vViewPosition:eye.map((c,i)=>c-at[i]!),viewMatrix:new Mat(4,[1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1]),normal:[...n],
   diffuseColor:[.04,.04,.04,1],totalEmissiveRadiance:[0,0,0],uW38CaltonLevel:1};
  new Glsl('').run(strip(w38CaltonNightGlsl('leaf')),{vars} as never);return luma(vars.totalEmissiveRadiance);};
 // wave 38's fill on this crown top (BASE 9fbd9a3b): .3 x the sky colour x the crown's albedo
 const base=.3*luma([.62,.72,1])*.04;
 // a crown top 22 m out from the eye at bearing 120 degrees (the frame's left half), 60 m and more from every lamp
 const far=run([354,42,-282],[0,1,0]);
 assert.ok(far<.5*base,`a crown away from the lamps ${far.toFixed(5)} against BASE ${base.toFixed(5)}`);
 // a crown 18 m short of the frame's middle lamp, its face turned to the lamp, against the same face turned away
 const [lx,ly,lz]=W50_CROWN_LAMPS.lamps[0]!,at=[lx+12,ly+16,lz-13],d=[lx-at[0]!,ly+W50_CROWN_LAMPS.head-at[1]!,lz-at[2]!],k=Math.hypot(...d),toward=d.map(v=>v/k),away=toward.map(v=>-v);
 const lit=run(at,toward),dark=run(at,away);
 assert.ok(lit>2*dark,`the lamp-ward face ${lit.toFixed(5)} over the far face ${dark.toFixed(5)}`);
 assert.ok(lit>far,'lit edges near the lamps brighter than the crowns away from them');
});
