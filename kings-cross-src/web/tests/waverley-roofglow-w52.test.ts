// Wave 52, station roof from above at night (18d8ca11 station baseline s1, S1 night: "the roof is nearly unlit from inside"): after
// wave 49's glass block the panes glow warm with the hall's own light, uneven with it; the bars, joints, ridges and gutters stay dark.
import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {WAVERLEY_ROOF_BANDS,WAVERLEY_ROOF_PROFILE} from '../src/waverley-roof.ts';
import {WAVERLEY_W29_ROOF_NIGHT_BARS} from '../src/waverley-night.ts';
import {WAVERLEY_W49_JOINTS} from '../src/waverley-roofglass-w49.ts';
import {WAVERLEY_W52_ROOFGLOW,w52RoofGlowChunk} from '../src/waverley-roofglow-w52.ts';
import {DERIVATIVES,Glsl,Sampler} from './glsl.ts';

const between=(s:string,tag:string)=>{const a=s.indexOf(`// ${tag}-begin`);assert.ok(a>=0,tag);return s.slice(s.indexOf('\n',a),s.indexOf(`// ${tag}-end`,a));};
const luma=(c:readonly number[])=>.2126*c[0]!+.7152*c[1]!+.0722*c[2]!;
const withWidth=<T>(w:number,f:()=>T):T=>{const was=DERIVATIVES.width;DERIVATIVES.width=w;try{return f();}finally{DERIVATIVES.width=was;}};
const P=WAVERLEY_ROOF_PROFILE,G=WAVERLEY_W52_ROOFGLOW,B=WAVERLEY_W29_ROOF_NIGHT_BARS,JP=P.pitch/2/WAVERLEY_W49_JOINTS.joints;

const code=new Glsl('').snippet(between(w52RoofGlowChunk(B),'waverley-roofglow-w52'));
const IN=[.11,.12,.14]; // BASE's displayed pane there (MEASURED 18d8ca11 night, wv-roof-from-north-bridge y 585: ~31 luma, cool)
/** the displayed colour after this block at (x, z); the eye `eye` m off (default: 30 m east, 12 m over, looking west and down); fw 1/9:
 *  the .3 m bars 9 px apart, as on BASE's nearest row (MEASURED, x 700-760 y 585) */
// wave 53: the block also reads the hall's light map (the raw tap under the pane and wave 53's two reference columns); here the map holds
// `light` everywhere, as wave 52's tests assumed of the closed light alone
const run=(x:number,z:number,{level=1,snow=0,nx=.37,eye=[30,12,0],fw=1/9,light=.9,rgb=IN}:{level?:number;snow?:number;nx?:number;eye?:number[];fw?:number;light?:number;rgb?:number[]}={})=>withWidth(fw,()=>{
 const vars:Record<string,unknown>={cameraPosition:[x+eye[0]!,8+eye[1]!,z+eye[2]!],vStationLampNormal:[nx,.93,0],vStationLampWorld:[x,8,z],
  uStationLampLevel:level,uStationLampSnow:snow,w48RoofLight:light,gl_FragColor:[...rgb,1],
  uWaverleyRoofLight:new Sampler(null),uWaverleyRoofRect:[0,0,1,1],roofLightUv:[x,z]};
 code({vars:vars as never,fns:{texture2D:()=>[light,0,0,1]}});return (vars.gl_FragColor as number[]).slice(0,3);});
const xAt=(up:number)=>P.phase+up*P.pitch/2; // up 0 at the gutter, 1 at the ridge
const X=P.phase+2.5*JP; // mid-slope, halfway between two of wave 49's cross-joints
// Re-pinned (Waverley wave 54 roofglow3, deliberately; same assertions and tolerances; was .465): wave 54 pools the glow along the row
// at the pendants' 10.7 m pitch (waverley-roofglow-w54.ts), and z .465 in this bay sits midway between two pendant rows, where the
// glow is .3 of its level. These tests are about the lit glass, so they sample at a pool's peak, two 2.4 m bar cycles over (the same
// place in every bar period: still clear of every bar).
const PANE=.465-2*2.4; // clear of every bar: U 1.55 of the .3 m period, .775 of the .6 m one

test('W52 S1 night: wired right after wave 49\'s glass block, in the mapped roofs\' night program',()=>{
 const src=readFileSync(new URL('../src/waverley-night.ts',import.meta.url),'utf8');
 const w49=src.indexOf('${w49RoofGlassChunk(WAVERLEY_W29_ROOF_NIGHT_BARS)}'),call=src.indexOf('${w52RoofGlowChunk(WAVERLEY_W29_ROOF_NIGHT_BARS)}');
 assert.ok(w49>0&&call>w49&&call-w49<60,'right after wave 49');
 assert.equal(src.split('w52RoofGlowChunk(').length,2,'called once');
});

test('W52 S1 night: the panes glow warm with the hall\'s light below, uneven with it, dim (no clip)',()=>{
 const lit=run(X,PANE),dark=run(X,PANE,{light:0}),half=run(X,PANE,{light:.3});
 const up=(c:number[])=>luma(c)-luma(IN);
 assert.ok(up(lit)>.08,`over the lit runs +${up(lit).toFixed(3)}`);
 // wave 53 re-pin (.3 -> .42): the pools over the lit platforms are lifted (glow[1] .12 -> .28) so they read against the dimmer glass between
 // them and the slopes stop reading as one even tile per bay; still well under the lit windows (MEASURED own capture: no new pixel >= 250)
 assert.ok(luma(lit)<.42,`dim: ${(luma(lit)*255).toFixed(0)} luma, well under the lit windows' ~164`);
 assert.ok(up(lit)>8*up(dark),`over the lit runs x ${(up(lit)/up(dark)).toFixed(1)} the dark ends`);
 assert.ok(up(half)>up(dark)&&up(half)<up(lit),'graded with the light');
 const d=lit.map((c,i)=>c-IN[i]!);
 assert.ok(d[0]!>d[1]!&&d[1]!>d[2]!&&d[0]!/d[2]!>1.5,`the added light warm: r/b ${(d[0]!/d[2]!).toFixed(2)}`);
 assert.ok(lit[0]!>lit[2]!,'the lit pane warm');
});

test('W52 S1 night: the bars, cross-joints, gutters and ridges stay dark against the glow',()=>{
 const pane=luma(run(X,PANE));
 // wave 49 draws the .3 m bars at 2x the pane: each must end darker than the glowing pane beside it
 let n=0;for(let k=1;k<=20;k++){const bar=luma(run(X,k*B.period+.025,{rgb:IN.map(c=>2*c)}));
  assert.ok(bar<.8*pane,`bar ${k}: ${(bar/pane).toFixed(3)} of the glowing pane`);n++;}
 assert.equal(n,20,'sampled');
 // wave 49's cross-joints (lit 1.6x the pane) likewise, sampled where one fills the pixel (fw 1/40: a 4 cm joint ~1.3 px wide)
 for(const k of [1,2,3,4]){const j=luma(run(P.phase+(k+.0165)*JP,PANE,{rgb:IN.map(c=>1.6*c),fw:1/40}));assert.ok(j<.8*pane,`joint ${k}: ${(j/pane).toFixed(3)} of the pane`);}
 for(const up of [0,1]){const v=run(xAt(up),PANE);assert.ok(v.every((c,i)=>Math.abs(c-IN[i]!)<1e-9),`up ${up}: unchanged`);}
 // wave 53 pass 2 re-pin (W53 p1 score: "the slope ends at the gutters are crisp"): the glow now ramps in over the last metre of the
 // glazing itself, which runs from WAVERLEY_ROOF_BANDS.gutter (1.25 m) off the furrow to .ridge (.6 m) short of the ridge, so the old
 // samples .6 m and 5.4 m off the furrow (on the gutter walkway's flashing and the ridge flashing, not glass) take none; sampled 1 m
 // inside each end of the glazing instead, same margin
 assert.ok(luma(run(P.phase+WAVERLEY_ROOF_BANDS.gutter+1,PANE))>luma(IN)+.05&&luma(run(P.phase+P.pitch/2-WAVERLEY_ROOF_BANDS.ridge-1,PANE))>luma(IN)+.05,'the slope glows from near the gutter to near the ridge');
});

test('W52 S1 night: nothing at the day, in snow, on flat roofs, at a glance, from under the roof\'s height or far off',()=>{
 const same=(v:number[])=>v.every((c,i)=>Math.abs(c-IN[i]!)<1e-12);
 assert.ok(!same(run(X,PANE)),'and it does something');
 assert.ok(same(run(X,PANE,{level:0})),'level 0 (the day)');
 assert.ok(same(run(X,PANE,{snow:1})),'snow');
 assert.ok(same(run(X,PANE,{nx:0})),'flat roofs');
 assert.ok(same(run(X,PANE,{eye:[0,1,30]})),'eye 1 m over the glass');
 assert.ok(same(run(X,PANE,{eye:[G.dist[1]+10,40,0]})),'from far off');
 assert.ok(same(run(X,PANE,{eye:[0,6,60]})),'at a glance (cosine ~.09, under see[0])');
});
