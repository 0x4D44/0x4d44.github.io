// Wave 24 clock tower, second step (F2/F6; both frontage baselines 915006f2): the tower's west face in the body's sandstone, a paler
// lead within the night tower-foot flood's stone gate.
import assert from 'node:assert/strict';
import test from 'node:test';
import {readFileSync} from 'node:fs';
import {BALMORAL_COLOURS,BALMORAL_LEVELS,towerFrame} from '../src/waverley-frontage-balmoral.ts';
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

// Lead ruling 2026-12-03 03:15 (under the owner's broad-crown ruling of 2026-12-02 20:11): the freed height goes to the crown
test('wave 24 F2: the balustrade clears the clock heads, the dome near as tall as wide, and it clears the near head from the east end',()=>{
 const T=BALMORAL_LEVELS.tower,[l0,l1]=T.lantern;
 assert.ok(l1-.15-(T.gable)>=.8&&l0+1.35<=T.gable+.1,`balusters to P+${(l1-.15).toFixed(2)} over heads at P+${T.gable}`);
 // the dome: 3.6 m shoulder (BALMORAL_LEVELS comment, waverley-balmoral-w23 measures it), at least 0.7 as tall as it is wide
 assert.ok((T.dome-T.cornice)/7.2>=.7,`dome ${(T.dome-T.cornice).toFixed(1)} m tall`);
 // the frozen wv-balmoral-east-end eye's line over the near head's apex meets the axis under the dome's mid-height
 const data=JSON.parse(readFileSync(new URL('../src/data/waverley-frontage.json',import.meta.url),'utf8'));
 const {centre,along,back,half}=towerFrame(data.balmoral.ring.map((p:number[])=>[p[0],p[1]] as [number,number]));
 const eye=[70,17.86,-185],P=14.622;// P: the hotel's street level, waverley-frontage (heights compared relative to it)
 const faces:[number[],number][]=[[[-back[0],-back[2]],half[1]],[[back[0],back[2]],half[1]],[[-along[0],-along[2]],half[0]],[[along[0],along[2]],half[0]]];
 const [n,dist]=faces.sort((a,b)=>(b[0][0]!*(eye[0]!-centre[0])+b[0][1]!*(eye[2]!-centre[1]))-(a[0][0]!*(eye[0]!-centre[0])+a[0][1]!*(eye[2]!-centre[1])))[0]!;
 const apex=[centre[0]+n[0]!*(dist+.32),centre[1]+n[1]!*(dist+.32)],dA=Math.hypot(apex[0]!-eye[0]!,apex[1]!-eye[2]!),dC=Math.hypot(centre[0]-eye[0]!,centre[1]-eye[2]!);
 const line=(h:number)=>eye[1]!+(P+h-eye[1]!)*dC/dA-P;
 // over the head's coped shoulders (the dome's flanks show either side of the head's 2.6 m neck): 2 m or more of the dome under its neck
 // (MEASURED P+53.13: this close, steep eye sees the stage's edge cut the axis about 5 m up)
 assert.ok(line(T.stage+.75+.12)<=T.dome-2,`the line over the shoulders meets the axis at P+${line(T.stage+.87).toFixed(2)}`);
 // over the apex: the upper dome shows over the head, not only the lantern (wave 23: P+55.0, at the neck)
 assert.ok(line(T.gable)<=T.dome-1.5,`the line over the apex meets the axis at P+${line(T.gable).toFixed(2)}`);
});
