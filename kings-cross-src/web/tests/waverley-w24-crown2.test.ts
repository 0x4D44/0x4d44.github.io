// Wave 24 clock tower, second step (F2/F6; both frontage baselines 915006f2): the tower's west face in the body's sandstone, a paler
// lead within the night tower-foot flood's stone gate.
import assert from 'node:assert/strict';
import test from 'node:test';
import {readFileSync} from 'node:fs';
import {BALMORAL_COLOURS,BALMORAL_LEVELS,towerFrame} from '../src/waverley-frontage-balmoral.ts';
import {LANTERN_W55} from '../src/waverley-balmoral-w55.ts';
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

// Lead ruling 2026-12-03 03:15 (under the owner's broad-crown ruling of 2026-12-02 20:11), then the crown p1 HOLD score: the clock heads
// keep wave 23's height; the balustrade stands behind them, never over them; the narrower dome rises higher, so the east end sees more of it
test('wave 24 F2: the balustrade no higher than the clock heads, the dome\'s neck higher, its upper half clear of the near head from the east end',()=>{
 const T=BALMORAL_LEVELS.tower,[,l1]=T.lantern;
 // Re-pinned (wave 55, F2, the owner's ruling of 2026-12-29: keep the 58 m, lower the clock stage, enlarge the crown; R-wv2-b): the heads 2.6 m over the stage (was 2.9)
 assert.ok(T.gable-T.stage>=2.6-1e-9,'the clock heads 2.6 m or more over the stage');
 assert.ok(l1<=T.gable+1e-9,`the rail at P+${l1}, the heads' apex at P+${T.gable}`);
 // Re-pinned (wave 55, F2, the owner's ruling of 2026-12-29: keep the 58 m, lower the clock stage, enlarge the crown; R-wv2-b): the neck at P+51.5 (was P+55.5) under a 6.5 m lantern, dome and finial (was 2.5)
 assert.ok(T.dome>=51.5-1e-9&&T.top-T.dome>=6.5-1e-9,`the neck at P+${T.dome}, the lantern and finial over it`);
 // the frozen wv-balmoral-east-end eye's line over the near head's apex meets the axis under the neck (MEASURED P+55.36: wave 23's P+55.1 neck stood under it)
 const data=JSON.parse(readFileSync(new URL('../src/data/waverley-frontage.json',import.meta.url),'utf8'));
 const {centre,along,back,half}=towerFrame(data.balmoral.ring.map((p:number[])=>[p[0],p[1]] as [number,number]));
 const eye=[70,17.86,-185],P=14.622;// P: the hotel's street level, waverley-frontage (heights compared relative to it)
 const faces:[number[],number][]=[[[-back[0],-back[2]],half[1]],[[back[0],back[2]],half[1]],[[-along[0],-along[2]],half[0]],[[along[0],along[2]],half[0]]];
 const [n,dist]=faces.sort((a,b)=>(b[0][0]!*(eye[0]!-centre[0])+b[0][1]!*(eye[2]!-centre[1]))-(a[0][0]!*(eye[0]!-centre[0])+a[0][1]!*(eye[2]!-centre[1])))[0]!;
 const apex=[centre[0]+n[0]!*(dist+.32),centre[1]+n[1]!*(dist+.32)],dA=Math.hypot(apex[0]!-eye[0]!,apex[1]!-eye[2]!),dC=Math.hypot(centre[0]-eye[0]!,centre[1]-eye[2]!);
 const over=eye[1]!+(P+T.gable-eye[1]!)*dC/dA-P;
 // Re-pinned (wave 55, F2, the owner's ruling of 2026-12-29: keep the 58 m, lower the clock stage, enlarge the crown; R-wv2-b): the lantern's arches, not the neck, stand over the line: at least half a metre of them, and 4 m of crown (was 0.1 m of neck)
 assert.ok(T.dome+LANTERN_W55.head-over>=.5&&T.top-over>=4,`the line over the apex meets the axis at P+${over.toFixed(2)}, the arches' heads at P+${T.dome+LANTERN_W55.head}`);
});
