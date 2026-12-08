// Wave 44, station roof from above at night (both d9e12bbb station baselines, S1): the night glazing cut into panes by dark transoms,
// each bay lit its own warm level from the hall below, the warmth fading toward the far rows; night program only, the day untouched.
import test from 'node:test';
import assert from 'node:assert/strict';
import {w38RoofNightGlass,WAVERLEY_ROOF_PROFILE} from '../src/waverley-roof.ts';
import {WAVERLEY_W41_NIGHT} from '../src/waverley-roofglass-w41.ts';
import {WAVERLEY_W44_ROOFNIGHT} from '../src/waverley-roofnight-w44.ts';
import {WAVERLEY_W29_ROOF_NIGHT_BARS} from '../src/waverley-night.ts';
import {DERIVATIVES,Glsl} from './glsl.ts';

const between=(s:string,tag:string)=>{const a=s.indexOf(`// ${tag}-begin`);assert.ok(a>=0,tag);return s.slice(s.indexOf('\n',a),s.indexOf(`// ${tag}-end`,a));};
const luma=(c:readonly number[])=>.2126*c[0]!+.7152*c[1]!+.0722*c[2]!;
const withWidth=<T>(w:number,f:()=>T):T=>{const was=DERIVATIVES.width;DERIVATIVES.width=w;try{return f();}finally{DERIVATIVES.width=was;}};
const P=WAVERLEY_ROOF_PROFILE,N=WAVERLEY_W44_ROOFNIGHT,LAP=P.pitch/2/N.laps;

// the eye `eye` m off the pane (default 30 m east, 8 m over it: wv-roof-from-north-bridge looks west over the roof); `fw` is the test's
// fwidth of every coordinate (a lap of 1/fw px)
const night=(mode:'w44'|'both'|'w41'='w44')=>{const text=w38RoofNightGlass(WAVERLEY_W29_ROOF_NIGHT_BARS);
 assert.ok(text.indexOf('waverley-roofnight-w44-begin')>text.indexOf('waverley-roofglass-w41-night-end'),'after wave 41\'s pane grade');
 const code=new Glsl('').snippet((mode!=='w44'?between(text,'waverley-roofglass-w41-night'):'')+(mode!=='w41'?between(text,'waverley-roofnight-w44'):''));
 return (x:number,z=.45,{level=1,nx=.37,eye=[30,8,0],fw=.02}:{level?:number;nx?:number;eye?:number[];fw?:number}={})=>withWidth(fw,()=>{
  const vars:Record<string,unknown>={cameraPosition:[x+eye[0]!,8+eye[1]!,z+eye[2]!],vStationLampNormal:[nx,.93,0],vStationLampWorld:[x,8,z],
   uStationLampLevel:level,uStationLampSnow:0,totalEmissiveRadiance:[.2,.2,.2],diffuseColor:[.5,.5,.5,1]};
  code({vars:vars as never});return {glow:(vars.totalEmissiveRadiance as number[]).map(c=>c/.2),lit:(vars.diffuseColor as number[]).slice(0,3).map(c=>c/.5)};});};

test('W44 S1 night: dark transoms cut each slope into panes, mean-preserving, only where a lap is resolved',()=>{
 const run=night();
 // within one pane (one column, one lap): the transom against the pane beside it
 const z=.45,x0=LAP*1;const bar=luma(run(x0+.01,z).lit),pane=luma(run(x0+LAP/2,z).lit);
 assert.ok(bar<.45*pane,`transom ${bar.toFixed(3)} against its pane ${pane.toFixed(3)}`);
 assert.ok(N.laps>=3&&N.laps<=6,'cassette laps of ~1-2 m');
 // the far rows, a lap under px[0] px: no ruling (the same tone at the transom and mid-pane)
 const far=1/N.px[0]+.02;
 assert.ok(Math.abs(luma(run(x0+.01,z,{fw:far}).lit)-luma(run(x0+LAP/2,z,{fw:far}).lit))<1e-9,'unresolved: no transom');
 // mean over a lap: the ruling keeps the lap's mean (the panes lifted by the bar's share)
 let s=0;const n=400;for(let i=0;i<n;i++)s+=luma(run(x0+LAP*(i+.5)/n,z).lit);
 assert.ok(Math.abs(s/n-pane*(1-(1-N.bar)*Math.max(N.width/LAP,N.minPx*.02)))<.03*pane,`lap mean ${(s/n).toFixed(3)} against pane ${pane.toFixed(3)}`);
});

test('W44 S1 night: each bay its own level and a pool of light across it, warmer the brighter, the warmth fading toward the far rows; mean held',()=>{
 const run=night(),mid=LAP*1.5;
 // the bay's level, its panes averaged (several columns x laps inside one bay of one slope)
 const bay=(b:number,opts={})=>{let r=[0,0,0];let n=0;for(let c=0;c<8;c++)for(let l=0;l<4;l++){const v=run(.75+l*LAP*.95,b*N.bay+c*.9+.45,opts).lit;r=r.map((x,i)=>x+v[i]!);n++;}return r.map(x=>x/n);};
 const bays=Array.from({length:24},(_,b)=>bay(b));
 const L=bays.map(luma);
 assert.ok(Math.max(...L)/Math.min(...L)>1.3,`bay to bay ${Math.min(...L).toFixed(2)}-${Math.max(...L).toFixed(2)}`);
 // the mean over bays, with wave 41 under it, against wave 41 alone: never darker (the view's mean held), lifted by about the column
 // tone taken out (wave 41's vary averages ~.86) and the bays' spread (MEASURED, own p1 capture: the view's mean 25.9 -> 26.0)
 const both=night('both'),w41=night('w41');let sb=0,s41=0;
 for(let b=0;b<96;b++)for(let c=0;c<8;c++)for(let l=0;l<4;l++){const x=.75+l*LAP*.95,z=b*N.bay+c*.9+.45;sb+=luma(both(x,z).lit);s41+=luma(w41(x,z).lit);}
 assert.ok(sb/s41>=1&&sb/s41<1.5,`mean against wave 41 alone x ${(sb/s41).toFixed(3)}`);
 // one level across a bay: two panes' mean in the same bay closer than two bays apart
 const hi=L.indexOf(Math.max(...L)),lo=L.indexOf(Math.min(...L));
 assert.ok(bays[hi]![0]!/bays[hi]![2]!>bays[lo]![0]!/bays[lo]![2]!+.25,`the bright bay warmer: r/b ${(bays[hi]![0]!/bays[hi]![2]!).toFixed(2)} vs ${(bays[lo]![0]!/bays[lo]![2]!).toFixed(2)}`);
 // far rows: the warm share cut to farWarm of it by near[1] m (the level spread kept)
 const farEye=[N.near[1]+10,30,0];const fb=Array.from({length:24},(_,b)=>bay(b,{eye:farEye}));
 const warmth=(c:number[])=>Math.abs(Math.log(c[0]!/c[2]!));
 assert.ok(warmth(fb[hi]!)<.95*warmth(bays[hi]!)&&warmth(fb[hi]!)>.5*warmth(bays[hi]!),`far ${warmth(fb[hi]!).toFixed(3)} against near ${warmth(bays[hi]!).toFixed(3)}`);
 assert.ok(Math.abs(luma(fb[hi]!)/L[hi]!-1)<.01,`luma kept far off ${luma(fb[hi]!).toFixed(4)} / ${L[hi]!.toFixed(4)}`);
 assert.ok(N.near[1]<WAVERLEY_W41_NIGHT.dist[0],'faded before wave 41\'s gate');
 // the pool: mid-bay brighter than the bay's ends
 const zb=N.bay*5;assert.ok(luma(run(mid,zb+N.bay/2).lit)>2*luma(run(mid,zb+.2).lit),'a pool across the bay');
});

test('W44 S1 night: wave 41\'s tone per 0.9 m column (the boards) taken back out, so every column of a bay carries one tone',()=>{
 assert.equal(WAVERLEY_W41_NIGHT.panes,1,'the hash key below is wave 41\'s one sheet per slope');
 const both=night('both'),w41=night('w41'),x=LAP*2.5,b=N.bay*3;
 // with wave 41 under it, two columns at mirror places in a bay, clear of the seams, (the same pool, the same bay level) carry one colour
 const pair=(c:number,f:typeof both)=>[f(x,b+c*.9+.45).lit,f(x,b+(7-c)*.9+.45).lit] as const;
 for(let c=1;c<4;c++){const [a,m]=pair(c,both);assert.ok(a.every((v,i)=>Math.abs(v/m[i]!-1)<.01),`columns ${c} and ${7-c}: ${a.map(v=>v.toFixed(3))} / ${m.map(v=>v.toFixed(3))}`);}
 assert.ok([1,2,3].some(c=>{const [a,m]=pair(c,w41);return Math.abs(luma(a)/luma(m)-1)>.05;}),'wave 41 alone tones those columns apart');
});

test('W44 S1 night: level 0, east views, under the roof, far eyes and flat roofs unchanged',()=>{
 const run=night(),same={glow:[1,1,1],lit:[1,1,1]};
 assert.deepEqual(run(2,.45,{level:0}),same,'level 0 (the day)');
 assert.deepEqual(run(2,.45,{eye:[-30,8,0]}),same,'looking east');
 assert.deepEqual(run(2,.45,{eye:[30,-2,0]}),same,'from under the roof\'s height');
 assert.deepEqual(run(2,.45,{eye:[WAVERLEY_W41_NIGHT.dist[1]+10,40,0]}),same,'from far off');
 assert.deepEqual(run(2,.45,{nx:0}),same,'flat roofs');
 const k=run(2,.45);assert.ok(k.glow.every((c,i)=>Math.abs(c-k.lit[i]!)<1e-9),'one factor on glow and lit glass');
});

test('W44 S1 night pass 2 (p1 score: hard bay seams; a cream brightest pool): continuous across every seam; the peak held under the knee',()=>{
 const run=night('both'),alone=night();
 let steps=0,peak=0;
 for(let b=1;b<60;b++){const z=b*N.bay;for(const x of [.75,2.25,3.75]){
  const lo=luma(run(x,z-.01).lit),hi=luma(run(x,z+.01).lit);steps=Math.max(steps,Math.abs(hi/lo-1));}
  for(let c=0;c<16;c++)peak=Math.max(peak,luma(alone(LAP*1.5,(b+(c+.5)/16)*N.bay).lit));}
 assert.ok(steps<.03,`largest step at a seam ${steps.toFixed(3)}`);
 // the level rises at only `over` of its rate past `knee` (x1.45 x1.55 ~ 2.25 at most -> ~1.49), then wave 41's column tone is divided
 // out (by .72 at most); the crossbars' pane lift ~1.1 on top
 const top=(N.knee+N.over*(N.vary[1]*N.pool[1]-N.knee))/WAVERLEY_W41_NIGHT.vary[0];
 assert.ok(peak<=top*1.12&&N.knee+N.over*(N.vary[1]*N.pool[1]-N.knee)<1.55,`peak x ${peak.toFixed(3)} (to ${top.toFixed(3)})`);
});
