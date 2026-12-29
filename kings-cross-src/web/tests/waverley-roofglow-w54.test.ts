// Wave 54, station roof from above at night (S1 night; 540e195d station baselines and the W53 roofglow2 p2 score: "the near planes are
// two evenly lit tan rectangles; the glow needs lamp-spaced pools along the length with dark gaps at least 40% below the pool peak" and
// "the far rows stay flat dark blue right of about x 900"): the glow pools along each row over the pendant rows, and the far rows glow
// where the light map has no lamp under them.
import test from 'node:test';
import assert from 'node:assert/strict';
import {WAVERLEY_ROOF_PROFILE} from '../src/waverley-roof.ts';
import {WAVERLEY_W29_ROOF_NIGHT_BARS} from '../src/waverley-night.ts';
import {WAVERLEY_W49_JOINTS} from '../src/waverley-roofglass-w49.ts';
import {WAVERLEY_W53_ROOFGLOW,w52RoofGlowChunk} from '../src/waverley-roofglow-w52.ts';
import {WAVERLEY_W54_ROOFGLOW,w54RoofPool} from '../src/waverley-roofglow-w54.ts';
import {DERIVATIVES,Glsl,Sampler} from './glsl.ts';

const between=(s:string,tag:string)=>{const a=s.indexOf(`// ${tag}-begin`);assert.ok(a>=0,tag);return s.slice(s.indexOf('\n',a),s.indexOf(`// ${tag}-end`,a));};
const luma=(c:readonly number[])=>.2126*c[0]!+.7152*c[1]!+.0722*c[2]!;
const P=WAVERLEY_ROOF_PROFILE,Q=WAVERLEY_W54_ROOFGLOW,F=WAVERLEY_W53_ROOFGLOW,JP=P.pitch/2/WAVERLEY_W49_JOINTS.joints,B=WAVERLEY_W29_ROOF_NIGHT_BARS;
const code=new Glsl('').snippet(between(w52RoofGlowChunk(B),'waverley-roofglow-w52'));
const IN=[.11,.12,.14]; // BASE's displayed pane (MEASURED b772c898 night, wv-roof-from-north-bridge, near panes ~31 luma, cool)
/** the displayed luma after the block at (x, z), mid-pane (z snapped to a .3 m period + .165 m: every bar period is a multiple of .3 m); the
 *  eye `dist` m off to the east and up the 22 degree line of sight; the map holds `own` under the pane and `ref` at the two reference
 *  columns */
const run=({x,z,own=.9,ref=0,dist=30,fw=1/40}:{x:number;z:number;own?:number;ref?:number;dist?:number;fw?:number})=>{
 const was=DERIVATIVES.width;DERIVATIVES.width=fw;
 try{
  const zz=Math.floor(z/.3)*.3+.165; // fw 1/40: thin bars, the pane clear of each (as wave 52's joint tests)
  const vars:Record<string,unknown>={cameraPosition:[x+dist*.93,8+dist*.37,zz],vStationLampNormal:[.37,.93,0],vStationLampWorld:[x,8,zz],
   uStationLampLevel:1,uStationLampSnow:0,w48RoofLight:own,gl_FragColor:[...IN,1],
   uWaverleyRoofLight:new Sampler(null),uWaverleyRoofRect:[0,0,1,1],roofLightUv:[x,zz]};
  code({vars:vars as never,fns:{texture2D:(_s,uv)=>{const u=(uv as number[])[0]!;return [F.ref.some(r=>Math.abs(u-r)<1e-6)?ref:own,0,0,1];}}});
  return {l:luma((vars.gl_FragColor as number[]).slice(0,3)),z:zz};
 }finally{DERIVATIVES.width=was;}
};
/** mid-slope on the west slope of the bay whose ridge is at `ridge` (world x, m), clear of wave 49's cross-joints */
const slope=(ridge:number)=>ridge-P.pitch/2+2.5*JP;

test('W54 S1 night: along a row the glow pools over the pendant rows (MEASURED lamps) with gaps at least 40% below the peak',()=>{
 // pendants under the ridge at x 102 at z 13.3 and 24.0, at x 66 at z 22.6 and 33.5 (the scene's lamp list); the gaps midway
 for(const [ridge,lamps] of [[102,[13.3,24.0]],[66,[22.6,33.5]]] as const){
  const x=slope(ridge),along=[] as {l:number;z:number}[];
  for(let z=lamps[0]-8;z<=lamps[1]+8;z+=.3)along.push(run({x,z}));
  const peaks=lamps.map(lz=>Math.max(...along.filter(s=>Math.abs(s.z-lz)<1.3).map(s=>s.l)));
  const gap=Math.min(...along.filter(s=>Math.abs(s.z-(lamps[0]+lamps[1])/2)<1.3).map(s=>s.l));
  for(const p of peaks)assert.ok(gap<=.6*p,`ridge x ${ridge}: gap ${(255*gap).toFixed(0)} against pool ${(255*p).toFixed(0)} luma (${(gap/p).toFixed(2)})`);
  const top=Math.max(...along.map(s=>s.l));
  assert.ok(peaks.every(p=>p>.95*top),`ridge x ${ridge}: the brightest glass over the pendants (${peaks.map(p=>(255*p).toFixed(0))} of ${(255*top).toFixed(0)})`);
  assert.ok(gap>luma(IN)+.01,`ridge x ${ridge}: the gap still lit (${(255*gap).toFixed(0)}), not black`);
 }
 assert.ok(Math.abs(Q.pitch-10.7)<1e-9&&Math.abs(Q.skew-.26)<1e-9,'the measured pitch and skew');
});

test('W54 S1 night: the far rows glow where the map has no lamp under them; the near rows do not',()=>{
 const x=slope(54),far=F.fall[1]-20;
 // a lampless far row (own 0, reference columns dark) against a lit one at the same distance, each at a pool peak
 const z=Q.z0+Q.skew*(Q.ridge-54),dark=run({x,z,own:0,dist:far}).l-luma(IN),lit=run({x,z,own:.9,dist:far}).l-luma(IN);
 assert.ok(dark>.45*lit,`far, no lamp: +${(255*dark).toFixed(1)} against +${(255*lit).toFixed(1)} lit`);
 assert.ok(dark<=lit+1e-9,'never above the lit rows');
 const near=run({x,z,own:0,dist:30}).l-luma(IN);
 assert.ok(near<.05*lit,`near, no lamp: +${(255*near).toFixed(1)}, as before`);
});

test('W54 S1 night: where the pitch is under a few pixels the pools give way to their mean (no aliasing)',()=>{
 const x=slope(102),a=run({x,z:13.3,fw:1}).l,b=run({x,z:18.65,fw:1}).l;
 assert.ok(Math.abs(a-b)<.002,`at 1 cycle a pixel, peak ${(255*a).toFixed(1)} and gap ${(255*b).toFixed(1)} equal`);
});

test('W54 S1 night pass 2: the bell\'s base is clamped at zero before pow(), so mid-gap rounding cannot make NaN (white pinpricks)',()=>{
 // W54 p1 score: isolated near-white pixels at the gaps' middles in every changed night view; GLSL pow() of a negative base is undefined
 const src=w54RoofPool('p',12,0),def=src.match(/float w54B = ([^;]*);/);
 assert.ok(def,'the bell defined');
 assert.match(def![1]!,/^max\(.*,0\.0\)$/,'clamped at zero');
 assert.ok(src.indexOf('float w54B')<src.indexOf('pow(w54B'),'and only then raised to the power');
});
