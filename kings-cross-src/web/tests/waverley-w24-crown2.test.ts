// Wave 24 clock tower, second step (F2/F6; both frontage baselines 915006f2): the tower's west face in the body's sandstone, a paler
// lead within the night tower-foot flood's stone gate.
import assert from 'node:assert/strict';
import test from 'node:test';
import {BALMORAL_COLOURS} from '../src/waverley-frontage-balmoral.ts';
import {balmoralTone21} from '../src/waverley-frontage-tone.ts';
import {rgb} from '../src/materials.ts';
import {Glsl,Mat,type Value} from './glsl.ts';

const glsl=new Glsl('');
const luma=([r,g,b]:readonly number[])=>.2126*r!+.7152*g!+.0722*b!;
const lin=(s:number)=>s<=.04045?s/12.92:((s+.055)/1.055)**2.4;

test('wave 24 F6: by day the tower\'s west face lifted and less blue against the body\'s, its south face as wave 21 left it',()=>{
 const P=10,c=[89,84,77].map(v=>lin(v/255));
 const block=(s:string)=>s.split('// balmoral-tone-21-begin')[1]!.split('// balmoral-tone-21-end')[0]!.replace(/^\s*#.*$/gm,'').replaceAll('hemisphereLights[0].skyColor','sky');
 const run=(n:number[],tower:string)=>{const vars:Record<string,Value>={diffuseColor:[...c,1],vNormal:n,viewMatrix:new Mat(4,[1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1]),cameraPosition:[0,P+30,0],vViewPosition:[0,0,0],sky:[.7,.7,.7]};
  glsl.run(block(balmoralTone21('1.0',P,tower)),{vars});return (vars.diffuseColor as number[]).slice(0,3);};
 const w=run([-1,0,0],'1.0'),wb=run([-1,0,0],'0.0'),s=run([0,0,1],'1.0'),sb=run([0,0,1],'0.0');
 // Mound x 92-125 y 100-170 MEASURED (98,87,80) on main against the body's west wall (132,120,103): green lifted most, blue least
 assert.ok(w[1]!/wb[1]!>1.6&&w[0]!/wb[0]!>1.8,'the west face lifted');
 assert.ok(w[2]!/w[0]!<wb[2]!/wb[0]!,'and less blue than the body\'s');
 assert.ok(Math.abs(s[1]!/sb[1]!-1.24)<.02,'the sunlit south face as wave 21 left it');
});

test('wave 24 F6: the lead paler, as far as the night tower-foot flood\'s stone gate (luma 0.15) allows, still neutral',()=>{
 const lead=rgb(BALMORAL_COLOURS.lead);
 assert.ok(luma(lead)>.145&&luma(lead)<.15,`lead luma ${luma(lead).toFixed(3)}`);
 assert.ok(Math.abs(lead[2]!-lead[0]!)<.03);
});
