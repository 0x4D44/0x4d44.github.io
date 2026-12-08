// Wave 47, station roof from above at night (both 8095ac11 station baselines, S1: "the slopes read as striped boards"): the stacked
// gutter-to-ridge grade eased, mean-preserving, and the glow varied by a slow unaligned field, warmer where brighter; night program only.
import test from 'node:test';
import assert from 'node:assert/strict';
import {w38RoofNightGlass,WAVERLEY_ROOF_PROFILE} from '../src/waverley-roof.ts';
import {WAVERLEY_W41_NIGHT} from '../src/waverley-roofglass-w41.ts';
import {WAVERLEY_W48_GLASS,WAVERLEY_W48_ROOFNIGHT,WAVERLEY_W48_SHEETNIGHT,w48Grade,w48Mean,w48SheetNightChunk} from '../src/waverley-roofnight-w48.ts';
import {WAVERLEY_STATION_SOLID} from '../src/waverley-roof.ts';
import {WAVERLEY_W42_WALKWAY} from '../src/waverley-roof-w42.ts';
import {w46WalkwayNight} from '../src/waverley-gables-w46.ts';
import {WAVERLEY_W44_ROOFNIGHT} from '../src/waverley-roofnight-w44.ts';
import {readFileSync} from 'node:fs';
import {WAVERLEY_W29_ROOF_NIGHT_BARS} from '../src/waverley-night.ts';
import {DERIVATIVES,Glsl,Sampler} from './glsl.ts';

const between=(s:string,tag:string)=>{const a=s.indexOf(`// ${tag}-begin`);assert.ok(a>=0,tag);return s.slice(s.indexOf('\n',a),s.indexOf(`// ${tag}-end`,a));};
const luma=(c:readonly number[])=>.2126*c[0]!+.7152*c[1]!+.0722*c[2]!;
const withWidth=<T>(w:number,f:()=>T):T=>{const was=DERIVATIVES.width;DERIVATIVES.width=w;try{return f();}finally{DERIVATIVES.width=was;}};
const P=WAVERLEY_ROOF_PROFILE,N=WAVERLEY_W48_ROOFNIGHT;

const text=w38RoofNightGlass(WAVERLEY_W29_ROOF_NIGHT_BARS);
// the eye 30 m east and 8 m over the pane (wv-roof-from-north-bridge looks west over the roof); fw .002 resolves wave 41's sheets
const code=new Glsl('').snippet(between(text,'waverley-roofnight-w48'));
const run=(x:number,z:number,{level=1,nx=.37,eye=[30,8,0],fw=.002,light=.325}:{level?:number;nx?:number;eye?:number[];fw?:number;light?:number}={})=>withWidth(fw,()=>{
 const vars:Record<string,unknown>={cameraPosition:[x+eye[0]!,8+eye[1]!,z+eye[2]!],vStationLampNormal:[nx,.93,0],vStationLampWorld:[x,8,z],
  uStationLampLevel:level,uStationLampSnow:0,w48RoofLight:light,totalEmissiveRadiance:[.2,.2,.2],diffuseColor:[.5,.5,.5,1]};
 code({vars:vars as never});return {glow:(vars.totalEmissiveRadiance as number[]).map(c=>c/.2),lit:(vars.diffuseColor as number[]).slice(0,3).map(c=>c/.5)};});
// up 0 at the gutter (x = phase), 1 at the ridge (x = phase + pitch/2)
const xAt=(up:number)=>P.phase+up*P.pitch/2;

test('W48 S1 night: placed last in the night glass block, after wave 45',()=>{
 assert.ok(text.indexOf('waverley-roofnight-w48-begin')>text.indexOf('waverley-roof-w45-night-end'),'after wave 45');
});

test('W48 S1 night: the stacked gutter-to-ridge band eased to ~22^(1-ease), the slope\'s mean held',()=>{
 const raw=w48Grade(1,1)/w48Grade(0,1);
 assert.ok(raw>15,`the stacked grade ridge/gutter ${raw.toFixed(1)}`);
 // averaged along the ridge (the field's mean taken out): the eased band's ratio and mean against BASE's
 const along=(up:number)=>{let s=0;const n=600;for(let i=0;i<n;i++)s+=luma(run(xAt(up),i*.73+.2).lit)/n;return s;};
 const G=WAVERLEY_W48_GLASS,lv=G.pane*(G.level[0]+(G.level[1]-G.level[0])*.5); // light .325: halfway up the glow's smoothstep; the darker glass (`pane`) taken out
 const eased=(up:number)=>w48Grade(up,1)*along(up)/lv;
 const ratio=eased(.98)/eased(.02);
 // at most half BASE's stacked ratio (a fixed bound, not one read off `ease`), and still a ridge-lit slope
 assert.ok(ratio<raw/2&&ratio<Math.pow(raw,1-N.ease)*1.35&&ratio>2,`eased ridge/gutter ${ratio.toFixed(2)} (raw ${raw.toFixed(1)})`);
 // the slope mean (BASE's grade x this block) within 15% of BASE's over the slope, the field included
 let a=0,b=0;for(let i=0;i<40;i++){const up=(i+.5)/40;a+=w48Grade(up,1);b+=eased(up)*lv;}
 // wave 48: the slope darker by design (`pane`, the glow's level, wave 44's pool divided out), not black
 assert.ok(b/a>.3&&b/a<.75,`slope mean x ${(b/a).toFixed(3)}`);
 assert.ok(Math.abs(w48Mean(1)-1)<1&&w48Mean(1)>w48Mean(0)*.5,'normalisers finite');
});

test('W48 S1 night scored pass 2: the under-glow tied to the hall\'s light below, warmer over the lit runs; a darker field, the bars not lifted (no glints)',()=>{
 const G=WAVERLEY_W48_GLASS,z0=.3; // mid-pane (wave 39's bars sit at whole multiples of its period)
 const pane=(light:number)=>run(xAt(.5),z0,{light}).lit;
 const wall=pane(0),lit=pane(.9);
 assert.ok(luma(lit)/luma(wall)>2.2,`over the lit runs x ${(luma(lit)/luma(wall)).toFixed(2)} the glass toward the walls`);
 assert.ok(lit[0]!/lit[2]!>wall[0]!/wall[2]!+.5,`warmer over the runs: r/b ${(lit[0]!/lit[2]!).toFixed(2)} vs ${(wall[0]!/wall[2]!).toFixed(2)}`);
 // wave 48: no glints - at fw .02 (wave 39's finest bars 30 px apart) a bar centre and the glass beside it take the same factor, so the
 // bars stay as wave 39 draws them (dark on the glass), never lifted
 for(let k=1;k<=50;k++){const bar=luma(run(xAt(.5),k*.6+.005,{fw:.02}).lit),pn=luma(run(xAt(.5),k*.6+.03,{fw:.02}).lit); // 2.5 cm off the bar: wave 44's pool cancel barely moves
  assert.ok(Math.abs(bar/pn-1)<.02,`bar ${k}: x ${(bar/pn).toFixed(3)} of its glass`);}
 assert.ok(G.pane<1,'the glass field darker');
});

test('W48 S1 night: level 0, east views, under the roof, far eyes and flat roofs unchanged; one factor on glow and lit glass',()=>{
 const same={glow:[1,1,1],lit:[1,1,1]};
 assert.deepEqual(run(2,.45,{level:0}),same,'level 0 (the day)');
 assert.deepEqual(run(2,.45,{eye:[-30,8,0]}),same,'looking east');
 assert.deepEqual(run(2,.45,{eye:[30,-2,0]}),same,'from under the roof\'s height');
 assert.deepEqual(run(2,.45,{eye:[WAVERLEY_W41_NIGHT.dist[1]+10,40,0]}),same,'from far off');
 assert.deepEqual(run(2,.45,{nx:0}),same,'flat roofs');
 const k=run(2,.45);assert.ok(k.glow.every((c,i)=>Math.abs(c-k.lit[i]!)<1e-9),'one factor');
 assert.ok(k.lit.some(c=>Math.abs(c-1)>.01),'and it does something');
});

// pass 3: the sheeted slopes (wave 4's solid slopes, the strips program) - the ribs eased toward the sheet, the glow varied
const S=WAVERLEY_STATION_SOLID;
const sheetText=w48SheetNightChunk(S);
const sheetCode=new Glsl('').snippet(between(sheetText,'waverley-sheetnight-w48').split('\n').filter(l=>!l.startsWith('#')).join('\n'));
const sheet=(tone:number,x:number,z:number,{level=1,nx=.37,eye=[30,8,0],light=.325}:{level?:number;nx?:number;eye?:number[];light?:number}={})=>{
 const vars:Record<string,unknown>={cameraPosition:[x+eye[0]!,8+eye[1]!,z+eye[2]!],vW22ValleyN:[nx,.93,0],vW22ValleyWorld:[x,8,z],vColor:[tone,tone,tone],uW22ValleyRect:[0,0,1,1],uW22ValleyLight:new Sampler(null),
  uW22ValleyLevel:level,totalEmissiveRadiance:[.2,.2,.2],diffuseColor:[tone,tone,tone,1]};
 sheetCode({vars:vars as never,fns:{texture2D:()=>[light,light,light,1]}});return {lit:(vars.diffuseColor as number[]).slice(0,3),glow:(vars.totalEmissiveRadiance as number[]).map(c=>c/.2)};};

test('W48 S1 night pass 3: the sheeted slopes\' ribs eased toward the sheet tone, their glow varied by the field; wired into the strips\' night program',()=>{
 const src=readFileSync(new URL('../src/waverley-night.ts',import.meta.url),'utf8');
 assert.ok(src.indexOf('${w48SheetNightChunk(S)}')>src.indexOf('${w46WalkwayNight()}')&&src.indexOf('${w46WalkwayNight()}')>0,'in the strips\' night chunk, after wave 46');
 const L=S.seams.light,D=S.seams.dark;
 assert.ok(L/D>2.5,`BASE rib contrast ${(L/D).toFixed(2)}`);
 // the same place, the lit strip against the dark strip: the field cancels, the rib ratio is left
 let worst=0;for(let i=0;i<20;i++){const z=i*2.3;worst=Math.max(worst,luma(sheet(L,4,z).lit)/luma(sheet(D,4,z).lit));}
 assert.ok(worst<1.6,`eased rib contrast ${worst.toFixed(2)}`);
 assert.ok(WAVERLEY_W48_SHEETNIGHT.seam>=.5&&WAVERLEY_W48_SHEETNIGHT.seam<1,'ribs kept, not erased');
 // the sheet's light follows the hall's light under it (scored pass 2: tied to the lit platform runs)
 assert.ok(luma(sheet(S.tone[0]!,4,1,{light:.9}).glow)>2.2*luma(sheet(S.tone[0]!,4,1,{light:0}).glow),'brighter over the lit runs');
 // untouched: the day, east views, other strip tones (rails, walkways), flat strips
 const base=(t:number)=>({lit:[t,t,t],glow:[1,1,1]});
 assert.deepEqual(sheet(L,4,1,{level:0}),base(L),'level 0');
 assert.deepEqual(sheet(L,4,1,{eye:[-30,8,0]}),base(L),'looking east');
 assert.deepEqual(sheet(.46,4,1),base(.46),'a rail tone');
 assert.deepEqual(sheet(L,4,1,{nx:0}),base(L),'flat strips');
 // pass 4: wave 42's walkway deck (flat or sloped) takes the field (sampled at z 1.8, a quarter bay, where wave 46's pool is 1), uneven, its tone not eased
 const d=WAVERLEY_W42_WALKWAY.deck[0];
 for(const light of [0,.3,.9]){const v=sheet(d,4,1.8,{nx:0,light});assert.ok(Math.abs(luma(v.lit)/luma(v.glow)/d-1)<1e-6,'the deck: one factor, no rib ease');}
 assert.ok(luma(sheet(d,4,1.8,{nx:0,light:.9}).glow)>2.2*luma(sheet(d,4,1.8,{nx:0,light:0}).glow),'the deck brighter over the lit runs');
});

test('W48 S1 night scored pass 3: wave 44\'s bay pool (a cosine every 7.2 m, the 75-100 px period) taken back out; the glass field darker',()=>{
 const R=WAVERLEY_W44_ROOFNIGHT;
 const both=new Glsl('').snippet(between(text,'waverley-roofnight-w44')+between(text,'waverley-roofnight-w48'));
 const w44=new Glsl('').snippet(between(text,'waverley-roofnight-w44'));
 // fw .2: wave 41's per-column tone (which wave 44 divides back out) unresolved, so the two blocks alone are the whole story
 const at=(code:typeof both,x:number,z:number)=>withWidth(.2,()=>{const vars:Record<string,unknown>={cameraPosition:[x+30,16,z],vStationLampNormal:[.37,.93,0],vStationLampWorld:[x,8,z],
  uStationLampLevel:1,uStationLampSnow:0,w48RoofLight:.325,totalEmissiveRadiance:[.2,.2,.2],diffuseColor:[.5,.5,.5,1]};code({vars:vars as never});return luma((vars.diffuseColor as number[]).slice(0,3));});
 const x=xAt(.5)+.2;let worst=0,was=0;
 for(let b=2;b<40;b++){const zb=b*R.bay;
  worst=Math.max(worst,Math.abs(at(both,x,zb+3.9)/at(both,x,zb+1.4)-1));
  was=Math.max(was,at(w44,x,zb+3.9)/at(w44,x,zb+1.4));}
 assert.ok(was>1.5,`wave 44 alone pools mid-bay x ${was.toFixed(2)}`);
 assert.ok(worst<.02,`with wave 47 the bay's middle against its end within ${worst.toFixed(3)}`);
 const G=WAVERLEY_W48_GLASS;
 assert.ok(G.pane<=.55&&G.level[1]<=1.25,'the glass field darker than BASE');
});

test('W48 S1 night: the sheeted slopes and decks darker with the glass, even over the brightest runs',()=>{
 const d=WAVERLEY_W42_WALKWAY.deck[0],t=S.tone[0]!;
 for(const light of [0,.325,.9]){
  assert.ok(luma(sheet(t,4,1,{light}).glow)<.8,`the sheet's light x ${luma(sheet(t,4,1,{light}).glow).toFixed(2)} at ${light}`);
  assert.ok(luma(sheet(d,4,1.8,{nx:0,light}).glow)<.8,`the deck's light at ${light}`);}
 assert.ok(WAVERLEY_W48_SHEETNIGHT.dim<1&&WAVERLEY_W48_SHEETNIGHT.dim>.4,'darker, not black');
});

test('W48 S1 night: wave 46\'s bay pool on the walkway decks (the 7.2 m period beside the near ridges) taken back out',()=>{
 const R=WAVERLEY_W44_ROOFNIGHT,d=WAVERLEY_W42_WALKWAY.deck[0];
 const strip=(t:string)=>t.split('\n').filter(l=>!l.startsWith('#')).join('\n');
 const w46=between(w46WalkwayNight(),'waverley-roof-w46-walkway-night'),w48=between(sheetText,'waverley-sheetnight-w48');
 const glow=(src:string,z:number)=>{const vars:Record<string,unknown>={cameraPosition:[34,16,z],vW22ValleyN:[0,1,0],vW22ValleyWorld:[4,8,z],vColor:[d,d,d],
  uW22ValleyRect:[0,0,1,1],uW22ValleyLight:new Sampler(null),uW22ValleyLevel:1,totalEmissiveRadiance:[.02,.02,.02],diffuseColor:[d,d,d,1]};
  new Glsl('').snippet(strip(src))({vars:vars as never,fns:{texture2D:()=>[.5,.5,.5,1]}});return luma(vars.totalEmissiveRadiance as number[]);};
 let was=0,worst=0,n=0;
 for(let b=1;b<30;b++){const zb=b*R.bay;n++; // whole slats (0.2 m) apart, so the slat phase matches
  was=Math.max(was,glow(w46,zb+3.6)/glow(w46,zb+1.0));
  worst=Math.max(worst,Math.abs(glow(w46+w48,zb+3.6)/glow(w46+w48,zb+1.0)-1));}
 assert.equal(n,29,'sampled');
 assert.ok(was>1.3,`wave 46 alone pools mid-bay x ${was.toFixed(2)}`);
 assert.ok(worst<.02,`with wave 48 the deck's bay middle against its end within ${worst.toFixed(3)}`);
});
