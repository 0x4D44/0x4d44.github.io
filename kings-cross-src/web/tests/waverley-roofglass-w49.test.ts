// Wave 49, station roof from above at night (both d5a4b8d6 station baselines, S1: "the near slopes read as warm amber-brown planking"):
// the night glass a dark cool blue-grey at its own luma, wave 38's bars thin warm lines ~2x the pane, faded at fine pitch; the sheets and
// decks a neutral grey. Night programs only.
import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {WAVERLEY_W49_JOINTS,WAVERLEY_W49_ROOFGLASS,w49RoofGlassChunk,w49SheetChunk} from '../src/waverley-roofglass-w49.ts';
import {WAVERLEY_W29_ROOF_NIGHT_BARS} from '../src/waverley-night.ts';
import {WAVERLEY_STATION_SOLID} from '../src/waverley-roof.ts';
import {WAVERLEY_W42_WALKWAY} from '../src/waverley-roof-w42.ts';
import {WAVERLEY_W41_NIGHT} from '../src/waverley-roofglass-w41.ts';
import {DERIVATIVES,Glsl} from './glsl.ts';

const between=(s:string,tag:string)=>{const a=s.indexOf(`// ${tag}-begin`);assert.ok(a>=0,tag);return s.slice(s.indexOf('\n',a),s.indexOf(`// ${tag}-end`,a));};
const luma=(c:readonly number[])=>.2126*c[0]!+.7152*c[1]!+.0722*c[2]!;
const withWidth=<T>(w:number,f:()=>T):T=>{const was=DERIVATIVES.width;DERIVATIVES.width=w;try{return f();}finally{DERIVATIVES.width=was;}};
const G=WAVERLEY_W49_ROOFGLASS;

const glass=new Glsl('').snippet(between(w49RoofGlassChunk(WAVERLEY_W29_ROOF_NIGHT_BARS),'waverley-roofglass-w49'));
// the eye 30 m east and 8 m over the glass (wv-roof-from-north-bridge looks west over the roof); fw 1/9: the .3 m bars 9 px apart, as on
// BASE's nearest row (MEASURED, x 760-830 y 585)
const run=(z:number,rgb:readonly number[],{level=1,snow=0,eye=[30,8,0],fw=1/9,x=2}:{level?:number;snow?:number;eye?:readonly number[];fw?:number;x?:number}={})=>withWidth(fw,()=>{
 const vars:Record<string,unknown>={cameraPosition:[eye[0]!+x,8+eye[1]!,z+eye[2]!],vStationLampNormal:[.37,.93,0],vStationLampWorld:[x,8,z],
  uStationLampLevel:level,uStationLampSnow:snow,gl_FragColor:[...rgb,1]};
 glass({vars:vars as never});return (vars.gl_FragColor as number[]).slice(0,3);});
// BASE's displayed colours there (MEASURED, d5a4b8d6 night): a warm brown pane ~33 luma, the .3 m bars at ~.5 of it, the .6 m bars ~.25
const warm=[.15,.125,.11],pane=.465; // a pane centre: z clear of every bar (U 1.55 of the .3 m period, .775 of the .6 m one)
const scaled=(k:number)=>warm.map(c=>c*k);

test('W49 S1 night: wired after the roof fog (the mapped roofs\' night program) and after wave 48 in the strips\' night program',()=>{
 const src=readFileSync(new URL('../src/waverley-night.ts',import.meta.url),'utf8');
 const fog=src.indexOf('// waverley-roof-fog-end'),call=src.indexOf('${w49RoofGlassChunk(WAVERLEY_W29_ROOF_NIGHT_BARS)}');
 assert.ok(fog>0&&call>fog&&call-fog<40,'right after the roof fog');
 assert.ok(src.indexOf('${w49SheetChunk(S)}')>src.indexOf('${w48SheetNightChunk(S)}'),'after wave 48\'s sheet block');
});

test('W49 S1 night: the pane between the bars a cool blue-grey at its own luma x `pane`, not warm brown',()=>{
 const out=run(pane,warm);
 assert.ok(Math.abs(luma(out)/luma(warm)-G.pane)<1e-3,`luma x ${(luma(out)/luma(warm)).toFixed(4)}`);
 assert.ok(warm[0]!>warm[2]!,'BASE warm');
 assert.ok(out[2]!>out[1]!&&out[1]!>out[0]!,`cool: ${out.map(c=>c.toFixed(3))}`);
 assert.ok(out[2]!/out[0]!<1.35,'only slightly blue');
});

test('W49 S1 night: the bars thin warm lines 1.5-2.2x the pane where their pitch resolves, both the .3 m and the .6 m ones',()=>{
 const p=luma(run(pane,warm));
 const odd=run(.3+.0556*.3,scaled(.5)),even=run(.0556*.3,scaled(.25)); // a .3 m bar alone; one on wave 39's .6 m line too
 for(const [name,b] of [['.3 m',odd],['.6 m',even]] as const){
  const r=luma(b)/p;assert.ok(r>1.5&&r<2.2,`${name} bar x ${r.toFixed(2)} the pane`);
  assert.ok(b[0]!>b[2]!,`${name} bar warm`);}
});

test('W49 S1 night: the lit bars fade out where the pitch drops under px[0] px (fine patterns alias)',()=>{
 const fw=1/(G.px[0]-.5); // the .3 m bars 2.5 px apart
 const out=run(.0556*.3,scaled(.25),{fw,eye:[WAVERLEY_W49_JOINTS.far[1]+5,8,0]}); // past pass 2's grade (its own test below)
 assert.ok(Math.abs(luma(out)/luma(scaled(.25))-G.pane)<1e-3,'a plain pane factor, no lift');
 assert.ok(out[2]!>out[0]!,'cool, no warm bar');
});

test('W49 S1 night: day, snow, east views and far eyes unchanged',()=>{
 for(const [name,o] of [['level 0',{level:0}],['snow',{snow:1}],['looking east',{eye:[-30,8,0]}],['from under the roof',{eye:[30,-2,0]}],
  ['far off',{eye:[WAVERLEY_W41_NIGHT.dist[1]+10,40,0]}]] as const)
  assert.deepEqual(run(pane,warm,o),warm,name);
});

// pass 2 (w49 roofglass p1 score): the cassette cross-joints, and a gutter-to-ridge grade where the bars have faded
const J=WAVERLEY_W49_JOINTS,seg=6/J.joints; // WAVERLEY_ROOF_PROFILE: 6 m of plan per slope

test('W49 S1 night pass 2: cross-joints across the slope, lit warm but weaker than the bars, faded at fine pitch',()=>{
 const p=luma(run(pane,warm)),onJoint=2*seg+.02; // s = x/seg just past a whole joint, its .04 m inside this pixel
 const j=run(pane,warm,{x:onJoint}),bar=luma(run(.3+.0556*.3,scaled(.5)))/p;
 const r=luma(j)/p;assert.ok(r>1.1&&r<bar,`joint x ${r.toFixed(2)} the pane (bar x ${bar.toFixed(2)})`);
 assert.ok(j[0]!/j[2]!>run(pane,warm)[0]!/run(pane,warm)[2]!+.05,'warmer than the pane');
 assert.ok(Math.abs(luma(run(pane,warm,{x:onJoint,fw:1/(J.px[0]-.5),eye:[J.far[1]+5,8,0]}))/luma(warm)-G.pane)<1e-3,'no joint under px[0] px');
});

test('W49 S1 night pass 2: where the bars have faded, the slope graded gutter to ridge and cooler at the ridge, mean held; none far off',()=>{
 const at=(x:number,eye:readonly number[]=[30,8,0])=>run(pane,warm,{x:x+.5,fw:.4,eye}); // fw .4: bars and joints faded, the grade full (x+.5 clear of the joints)
 const gut=at(0),ridge=at(5.4);
 assert.ok(luma(ridge)/luma(gut)>1.4,`ridge x ${(luma(ridge)/luma(gut)).toFixed(2)} the gutter`);
 assert.ok(ridge[2]!/ridge[0]!>gut[2]!/gut[0]!+.05,'cooler toward the ridge');
 let m=0;const n=240;for(let i=0;i<n;i++)m+=luma(run(pane,warm,{x:(i+.5)/n*12,fw:.4}))/n;
 assert.ok(Math.abs(m/luma(warm)/G.pane-1)<.02,`mean x ${(m/luma(warm)/G.pane).toFixed(3)}`);
 const far=[J.far[1]+5,8,0];assert.ok(Math.abs(luma(at(5.4,far))/luma(at(0,far))-1)<1e-3,'no grade past `far`');
});

const S=WAVERLEY_STATION_SOLID,d=WAVERLEY_W42_WALKWAY.deck[0];
const sheet=new Glsl('').snippet(between(w49SheetChunk(S),'waverley-sheet-w49').split('\n').filter(l=>!l.startsWith('#')).join('\n'));
const sheetRun=(tone:number,{nx=.37,level=1,eye=[30,8,0]}:{nx?:number;level?:number;eye?:readonly number[]}={})=>{
 const vars:Record<string,unknown>={cameraPosition:[4+eye[0]!,8+eye[1]!,1+eye[2]!],vW22ValleyN:[nx,.93,0],vW22ValleyWorld:[4,8,1],vColor:[tone,tone,tone],
  uW22ValleyLevel:level,diffuseColor:[tone*1.2,tone,tone*.8,1],totalEmissiveRadiance:[.03,.025,.018]};
 sheet({vars:vars as never});return {lit:(vars.diffuseColor as number[]).slice(0,3),glow:vars.totalEmissiveRadiance as number[]};};

test('W49 S1 night: the sheeted slopes and the walkway decks a neutral grey at their own luma, not tan; nothing else',()=>{
 for(const [name,v] of [['sheet',sheetRun(S.tone[0]!)],['seam',sheetRun(S.seams.light)],['deck',sheetRun(d,{nx:0})]] as const){
  assert.ok(v.lit[2]!>=v.lit[0]!&&v.glow[2]!>=v.glow[0]!,`${name} not warm: ${v.lit.map(c=>c.toFixed(3))}`);
  assert.ok(Math.abs(luma(v.glow)/luma([.03,.025,.018])-1)<1e-3,`${name} glow luma held`);}
 const same=(t:number)=>({lit:[t*1.2,t,t*.8],glow:[.03,.025,.018]});
 assert.deepEqual(sheetRun(S.tone[0]!,{level:0}),same(S.tone[0]!),'level 0');
 assert.deepEqual(sheetRun(S.tone[0]!,{eye:[-30,8,0]}),same(S.tone[0]!),'looking east');
 assert.deepEqual(sheetRun(.46),same(.46),'a rail tone');
 assert.deepEqual(sheetRun(S.tone[0]!,{nx:0}),same(S.tone[0]!),'a flat sheet');
});
