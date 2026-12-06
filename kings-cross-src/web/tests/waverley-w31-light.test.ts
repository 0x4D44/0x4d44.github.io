// Wave 31, station sunlight (station baselines 9f1ab05b, S3: the deck's dense thin bars and brighter shafts, the Mound islands neutral,
// the near joints fainter). The shader's logic is run as in waverley-w30-light.test.ts.
import assert from 'node:assert/strict';
import test from 'node:test';
import * as THREE from 'three';
import {waverleyW30SunGlsl,WAVERLEY_W30_PAVING,WAVERLEY_W30_PAVING_GLSL,WAVERLEY_W30_SUN,WAVERLEY_W31_SUN} from '../src/waverley-w30-sun.ts';
import {WAVERLEY_ROOF_PROFILE} from '../src/waverley-roof.ts';
import {DERIVATIVES,Glsl,Mat,Sampler,type Value} from './glsl.ts';

const L=new THREE.Vector3(205,571,348).normalize().toArray(),deck=.915,S=WAVERLEY_W30_SUN,F=WAVERLEY_W31_SUN.frame;
const g=new Glsl(waverleyW30SunGlsl(0,0));
const env={vars:{uW30SunCover:new Sampler(null),uW30SunRect:[-1000,-1000,1/2000,1/2000]},fns:{texture2D:()=>[1,0,0,1],mod:(a:Value,b:Value)=>{const x=a as number,y=b as number;return x-y*Math.floor(x/y);}}};
const sun=(p:number[])=>g.call('w30RoofSun',[p,L,1],env) as number;
// a strip of deck 3 m along x, sampled every 2 cm, 0.5 m across: the shares of sun
const strip=(z:number)=>{const out:number[]=[];for(let x=36;x<39;x+=.02)out.push(sun([x,deck,z]));return out;};

test('W31 S3 1: the near deck carries many thin hard bars a bay, not two or three broad bands',()=>{
 DERIVATIVES.width=.002;
 let edges=0,n=0,lit=0,shade=0;
 for(const z of [1.1,1.7,2.3]){const s=strip(z);n+=s.length;
  for(let i=1;i<s.length;i++)if((s[i-1]!>.8)!==(s[i]!>.8))edges++;
  for(const v of s){if(v>.9)lit++;if(v<.5)shade++;}}
 const bars=edges/2/3;// shadow bars crossed in 3 m of deck, per strip
 assert.ok(bars>=4,`at least 4 bars in 3 m (about 8-12 a 6 m bay, R-wv1-b): ${bars}`);
 assert.ok(lit/n>=.25,`bright lit patches between them (share at full sun ${(lit/n).toFixed(2)})`);
 assert.ok(shade/n<.45,`still more light than shade: ${(shade/n).toFixed(2)}`);
});

test('W31 S3 1: shafts brighter, shade near 0.55 of lit',()=>{
 assert.ok(S.lit>=2.3&&S.lit<=3.2,'the shaft lifted from wave 30\'s 1.8 (lit 196 against b\'s 230-253)');
 for(const k of [S.gutter.dark,S.plate.dark,S.rafter.dark])assert.ok(S.lit*(1-k)<=.55,'a full member keeps at most 0.55 of the shaft');
 assert.ok(F.half*2<=.08&&F.soft[1]<=S.soft[1],'thin frames, edges as hard as the sun\'s disc allows');
});

test('W31 S3 1: where two members cross, the shade is the darker one\'s, not their product',()=>{
 DERIVATIVES.width=.002;let min=1;for(let z=.05;z<6;z+=.11)for(const v of strip(z))min=Math.min(min,v);
 const darkest=Math.max(S.gutter.dark,S.plate.dark,S.rafter.dark,S.purlin.dark,F.transomDark,F.mullionDark);
 assert.ok(min>=1-darkest-1e-6,`the darkest point keeps ${min.toFixed(3)}, at least 1 - ${darkest}`);
});

test('W31 S3 1: the fine members fade to their mean share, so the far deck meets the near pattern without a band',()=>{
 DERIVATIVES.width=.002;let sum=0,n=0;
 for(let z=.05;z<6;z+=.37)for(const v of strip(z)){sum+=v;n++;}
 const near=sum/n;
 DERIVATIVES.width=1;const far=sun([WAVERLEY_ROOF_PROFILE.pitch*3,deck,1.5]);DERIVATIVES.width=.002;
 assert.ok(Math.abs(far-S.mean)<1e-6,'far: the mean');
 assert.ok(Math.abs(near-S.mean)<.05,`the near pattern's average ${near.toFixed(3)} is the far mean ${S.mean}`);
 // mid distance: the frames gone to their mean, the purlins and steel still drawn, the average unchanged
 DERIVATIVES.width=.1/Math.sqrt(3);let sm=0,m=0;for(let z=.05;z<6;z+=.37)for(const v of strip(z)){sm+=v;m++;}DERIVATIVES.width=.002;
 assert.ok(Math.abs(sm/m-near)<.05,`mid-distance average ${(sm/m).toFixed(3)} near the near ${near.toFixed(3)}`);
});

test('W31 S3 2-3: the Mound islands neutral, the near joints fainter',()=>{
 const run=(cover:number,dist:number,tone:number)=>{const vars:Record<string,Value>={uW30SunCover:new Sampler(null),uW30SunRect:[-1000,-1000,1/2000,1/2000],cameraPosition:[0,2.5,dist],
  vViewPosition:[0,0,dist],viewMatrix:new Mat(4,[1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1]),diffuseColor:[.5,.5,.5,1],waverleyW29Tone:tone,waverleyW29JointSun:1};
  g.run(WAVERLEY_W30_PAVING_GLSL,{vars,fns:{texture2D:()=>[cover,0,0,1]}});return vars;};
 const ends=(run(0,60,0).diffuseColor as number[]).slice(0,3).map(c=>c/.5);
 assert.deepEqual(ends,[...WAVERLEY_W30_PAVING.ends],'the open ends take the factor');
 assert.ok(ends[2]!<ends[1]!&&ends[0]!<=ends[1]!,'blue and red down against green: BASE read 129,128,132 (lilac)');
 assert.deepEqual((run(1,60,0).diffuseColor as number[]).slice(0,3),[.5,.5,.5],'under the roof: unchanged');
 assert.equal(run(1,2,1).waverleyW29JointSun,WAVERLEY_W30_PAVING.joint.keep);
 assert.ok(WAVERLEY_W30_PAVING.joint.keep<=.1,'near joints keep at most a tenth of their sun darkening (was .3)');
});
