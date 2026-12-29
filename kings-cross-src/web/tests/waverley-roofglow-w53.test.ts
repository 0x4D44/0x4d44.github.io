// Wave 53, station roof from above at night (S1 night; b772c898 station baselines and both W52 roofglow scores: "the glow lights only
// the two nearest roof planes as an even tan field per bay with a hard edge, reading like tiling; the rows behind stay flat blue"): the
// glow is carried to every row by the pendant rows' profile along the platforms, varies within each slope with the light under it,
// and falls with distance without going out.
import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {WAVERLEY_ROOF_BANDS,WAVERLEY_ROOF_PROFILE} from '../src/waverley-roof.ts';
import {WAVERLEY_W29_ROOF_NIGHT_BARS} from '../src/waverley-night.ts';
import {WAVERLEY_W49_JOINTS} from '../src/waverley-roofglass-w49.ts';
import {WAVERLEY_W52_ROOFGLOW,WAVERLEY_W53_ROOFGLOW,w52RoofGlowChunk} from '../src/waverley-roofglow-w52.ts';
import {DERIVATIVES,Glsl,Sampler} from './glsl.ts';

const between=(s:string,tag:string)=>{const a=s.indexOf(`// ${tag}-begin`);assert.ok(a>=0,tag);return s.slice(s.indexOf('\n',a),s.indexOf(`// ${tag}-end`,a));};
const luma=(c:readonly number[])=>.2126*c[0]!+.7152*c[1]!+.0722*c[2]!;
const P=WAVERLEY_ROOF_PROFILE,F=WAVERLEY_W53_ROOFGLOW,G=WAVERLEY_W52_ROOFGLOW,JP=P.pitch/2/WAVERLEY_W49_JOINTS.joints;
const code=new Glsl('').snippet(between(w52RoofGlowChunk(WAVERLEY_W29_ROOF_NIGHT_BARS),'waverley-roofglow-w52'));
const IN=[.11,.12,.14]; // BASE's displayed pane (MEASURED b772c898 night, wv-roof-from-north-bridge, near panes ~31 luma, cool)
// Re-pinned (Waverley wave 54 roofglow3, deliberately; same assertions and tolerances; Z was .465): wave 54 pools the glow along the row
// at the pendants' pitch, and z .465 in this bay is midway between two pendant rows; sampled at a pool's peak, two 2.4 m bar cycles over.
const X=P.phase+2.5*JP,Z=.465-2*2.4; // mid-slope, clear of every bar and joint (as in the wave 52 tests)
/** the displayed colour after the block, the eye `dist` m off to the east and up the 22 degree line of sight; the light map holds `own`
 *  under the pane and `ref` at the two reference columns; wave 48's closed light is `closed` */
const run=({own=0,ref=0,closed=own,dist=30,x=X,rgb=IN,fw=1/9}:{own?:number;ref?:number;closed?:number;dist?:number;x?:number;rgb?:number[];fw?:number}={})=>{
 const was=DERIVATIVES.width;DERIVATIVES.width=fw;
 try{
  const vars:Record<string,unknown>={cameraPosition:[x+dist*.93,8+dist*.37,Z],vStationLampNormal:[.37,.93,0],vStationLampWorld:[x,8,Z],
   uStationLampLevel:1,uStationLampSnow:0,w48RoofLight:closed,gl_FragColor:[...rgb,1],
   uWaverleyRoofLight:new Sampler(null),uWaverleyRoofRect:[0,0,1,1],roofLightUv:[x,Z]};
  let refTaps=0;
  code({vars:vars as never,fns:{texture2D:(_s,uv)=>{const u=(uv as number[])[0]!;
   if(F.ref.some(r=>Math.abs(u-r)<1e-6)){refTaps++;return [ref,0,0,1];}return [own,0,0,1];}}});
  assert.equal(refTaps,2,'both reference columns read, at their world x');
  return (vars.gl_FragColor as number[]).slice(0,3);
 }finally{DERIVATIVES.width=was;}
};
const up=(c:number[])=>luma(c)-luma(IN);

test('W53 S1 night: a row with no pendant under it glows from the platforms\' profile along it, darker over the tracks',()=>{
 const platform=up(run({ref:.8})),track=up(run({ref:0})),lit=up(run({own:1}));
 assert.ok(platform>.1,`over a platform, no lamp in the map under it: +${platform.toFixed(3)}`);
 assert.ok(platform>6*track,`platform x ${(platform/track).toFixed(1)} the track between`);
 assert.ok(platform<=lit+1e-9,'never above the lit runs');
});

test('W53 S1 night: the glow varies within the slope with the light under it, not one even fill per bay',()=>{
 // wave 48's bay closing evens the light along the bay (closed .9 everywhere); the raw map still has the pools and the dips between them
 const pool=up(run({own:.95,closed:.95})),dip=up(run({own:.35,closed:.95}));
 assert.ok(pool>1.6*dip,`pool x ${(pool/dip).toFixed(2)} the dip between, at the same closed light`);
 assert.ok(dip>.2*pool,'the dip still lit (no hard edge)');
});

test('W53 S1 night: dimmer with distance toward the far rows, but present; warm, no clip',()=>{
 const near=up(run({own:.9,dist:30})),far=up(run({own:.9,dist:F.fall[1]}));
 assert.ok(far<.9*near,`far ${(far/near).toFixed(2)} of near`);
 assert.ok(far>.45*near,`far still ${(far/near).toFixed(2)} of near`);
 assert.ok(G.dist[0]>F.fall[1],'the far rows inside the fade');
 const top=run({own:1,ref:1,closed:1});
 assert.ok(top.every(c=>c<1),'no channel clips');
 const d=top.map((c,i)=>c-IN[i]!);
 assert.ok(d[0]!>d[1]!&&d[1]!>d[2]!&&d[0]!/d[2]!<1.7,`warm, not orange: r/b ${(d[0]!/d[2]!).toFixed(2)}`);
});

test('W53 S1 night pass 2: the glow ramps in over the last metre of glazing at the gutter and the ridge, and crowns mid-slope',()=>{
 const foot=P.phase+WAVERLEY_ROOF_BANDS.gutter,head=P.phase+P.pitch/2-WAVERLEY_ROOF_BANDS.ridge,mid=(foot+head)/2,g=(x:number)=>up(run({own:.9,x}));
 const steps=[0,.25,.5,.75,1].map(d=>g(foot+d*F.ramp));
 assert.ok(steps[0]!<.02*g(mid),`at the glass foot ${steps[0]!.toFixed(4)}`);
 for(let i=1;i<steps.length;i++)assert.ok(steps[i]!>steps[i-1]!,`rising over the gutter metre: ${steps.map(v=>v.toFixed(3)).join(' ')}`);
 assert.ok(steps[2]!>.2*g(mid)&&steps[2]!<.8*g(mid),'half-way up the metre, part lit (a ramp, not a step)');
 assert.ok(g(head-.02)<.05*g(mid),'and at the head of the glass');
 assert.ok(g(foot+1.2*F.ramp)<.95*g(mid)&&g(foot+1.2*F.ramp)>F.crown*.9*g(mid),'falling toward the ends: the crown');
});

test('W53 S1 night pass 2: wave 49\'s cross-joints fade where the glass is lit',()=>{
 // a cross-joint filling the pixel (fw 1/40, as in the wave 52 test), lit 1.6x the pane by wave 49, at mid-slope
 const JX=P.phase+3*JP+.0165*JP,lit=.9,pane=luma(run({own:lit}));
 const joint=luma(run({own:lit,x:JX,rgb:IN.map(c=>1.6*c),fw:1/40}));
 // with none of the glow (wave 52 and pass 1) the joint sat at ~.27 of the lit pane: a hard dark grid
 assert.ok(joint>.5*pane,`the joint takes part of the glow: ${(joint/pane).toFixed(2)} of the pane`);
 assert.ok(joint<.8*pane,`still darker than the pane: ${(joint/pane).toFixed(2)}`);
});

test('W53 S1 night: night program only (the block sits in the mapped roofs\' night fog chunk, gated on the lamp level)',()=>{
 const src=readFileSync(new URL('../src/waverley-roofglow-w52.ts',import.meta.url),'utf8');
 assert.ok(src.includes('uStationLampLevel*(1.0-uStationLampSnow)'),'gated on the lamps');
 const vars:Record<string,unknown>={cameraPosition:[X+28,19,Z],vStationLampNormal:[.37,.93,0],vStationLampWorld:[X,8,Z],uStationLampLevel:0,
  uStationLampSnow:0,w48RoofLight:1,gl_FragColor:[...IN,1],uWaverleyRoofLight:new Sampler(null),uWaverleyRoofRect:[0,0,1,1],roofLightUv:[X,Z]};
 code({vars:vars as never,fns:{texture2D:()=>[1,0,0,1]}});
 assert.deepEqual((vars.gl_FragColor as number[]).slice(0,3),IN,'level 0 (the day): unchanged');
});
