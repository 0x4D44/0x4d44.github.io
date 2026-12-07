// Wave 42 Old Town fabric (C5; both e20b453b city baselines, wv-calton-hill-panorama and wv-overview): each far block's stone its own
// value and a soot or honey tint, each far pitched roof its own value (web/src/waverley-oldtown-w42.ts), run through the GLSL evaluator,
// and each in its program.
import assert from 'node:assert/strict';
import test from 'node:test';
import * as THREE from 'three';
import {buildWaverleyScene} from '../src/waverley-scene.ts';
import {CASTLE_CRAG} from '../src/waverley-city-monuments.ts';
import {WAVERLEY_W42_STONE,waverleyW42StoneCore,WAVERLEY_W42_ROOFS,waverleyW42RoofsCore,WAVERLEY_W42_BAYS,waverleyW42BaysCore} from '../src/waverley-oldtown-w42.ts';
import {Glsl} from './glsl.ts';

const luma=(c:readonly number[])=>.2126*c[0]!+.7152*c[1]!+.0722*c[2]!;
const enc=(c:readonly number[])=>c.map(v=>v<=.0031308?v*12.92:1.055*v**(1/2.4)-.055);
/** The on-screen (sRGB) HSV hue and saturation of a linear colour. */
const hsv=(c:readonly number[]):[number,number]=>{const [r,g,b]=enc(c) as [number,number,number],mx=Math.max(r,g,b),mn=Math.min(r,g,b),d=mx-mn;
 const h=d<1e-9?0:mx===r?60*(((g-b)/d)%6):mx===g?60*((b-r)/d+2):60*((r-g)/d+4);return [(h+360)%360,mx>0?d/mx:0];};
const centre=[(CASTLE_CRAG.box[0]+CASTLE_CRAG.box[1])/2,(CASTLE_CRAG.box[2]+CASTLE_CRAG.box[3])/2];

/** The grade on a lit colour `lit` for the block draw `r`. */
const stone=(o:{lit:readonly number[];r:number;dist?:number;day?:number;on?:number;glass?:number;x?:number;z?:number}):number[]=>{
 const vars:Record<string,unknown>={w42D:[...o.lit],w42Day:o.day??1,w42R:o.r,w42On:o.on??1,w42Glass:o.glass??0,vBounceW:[o.x??0,10,o.z??0],vViewPosition:[0,0,o.dist??600]};
 new Glsl('').run(waverleyW42StoneCore(CASTLE_CRAG.box),{vars:vars as never});return vars.w42D as number[];};

test('W42 C5: far blocks part by value (dark sooted, pale cleaned) and the pale ones read honey, the dark brown-grey; none pink or olive',()=>{
 const lit=[.2,.175,.15],draws=Array.from({length:40},(_,i)=>(i+.5)/40),out=draws.map(r=>stone({lit,r}));
 const k=out.map(c=>luma(c)/luma(lit)),p=(a:number[],q:number)=>[...a].sort((x,y)=>x-y)[Math.floor(q*(a.length-1))]!;
 const lift=WAVERLEY_W42_STONE.lift;
 assert.ok(p(k,.1)<.86*lift&&p(k,.9)>1.16*lift,`value p10/90 ${p(k,.1).toFixed(2)}/${p(k,.9).toFixed(2)} of BASE's`);
 assert.ok(Math.abs(k.reduce((s,v)=>s+v,0)/k.length-lift)<.05,'the mean value BASE\'s times the lift (pass 3)');
 for(const c of out){const [h,s]=hsv(c);assert.ok(h>=24&&h<=38&&s<=.21,`hue ${h.toFixed(1)} sat ${s.toFixed(3)}: warm, not pink, not olive`);}
 const dark=out.slice(0,8).map(c=>hsv(c)[1]),pale=out.slice(-8).map(c=>hsv(c)[1]);
 assert.ok(Math.min(...pale)>Math.max(...dark)+.04,`the pale blocks the more saturated: ${Math.max(...dark).toFixed(3)} vs ${Math.min(...pale).toFixed(3)}`);
 assert.ok(hsv(out[39]!)[0]>hsv(out[0]!)[0]+3,`the pale blocks the more yellow (honey): ${hsv(out[0]!)[0].toFixed(1)} to ${hsv(out[39]!)[0].toFixed(1)}`);
});

test('W42 C5: the glass keeps its colour and half its value change; near, night, off the fabric, the Castle and cool faces keep BASE\'s',()=>{
 const lit=[.2,.175,.15],g=stone({lit,r:.95,glass:1});
 assert.ok(Math.abs(hsv(g)[1]-hsv(lit)[1])<.01&&Math.abs(hsv(g)[0]-hsv(lit)[0])<.5,'glass not tinted');
 const kv=(WAVERLEY_W42_STONE.k[0]+(WAVERLEY_W42_STONE.k[1]-WAVERLEY_W42_STONE.k[0])*.95)*WAVERLEY_W42_STONE.lift;assert.ok(Math.abs(luma(g)/luma(lit)-(1+(kv-1)*.5))<.02,'glass half the value');
 const sun=[.6,.52,.42],hi=stone({lit:sun,r:.95});assert.ok(luma(hi)<=luma(sun)*1.001,'a sunlit face already past the ceiling is not lifted (pass 3)');
 const mid=stone({lit,r:.95});assert.ok(luma(mid)<=WAVERLEY_W42_STONE.ceil*1.001,'nor lifted past it');
 const cool=[.12,.14,.2];
 for(const o of [{dist:WAVERLEY_W42_STONE.near[0]-1},{day:0},{on:0},{x:centre[0]!,z:centre[1]!}])
  for(const r of [.05,.5,.95])assert.deepEqual(stone({lit,r,...o}).map(v=>+v.toFixed(9)),lit,JSON.stringify(o));
 for(const r of [.05,.95])assert.deepEqual(stone({lit:cool,r}).map(v=>+v.toFixed(6)),cool,'a blue modern face keeps its own');
});

const roof=(o:{r:number;up?:number;dist?:number;day?:number;x?:number;z?:number}):number=>{
 const vars:Record<string,unknown>={w42K:1,w42Day:o.day??1,w42R:o.r,vSlateUp:o.up??.6,vSlateW:[o.x??0,10,o.z??0],vViewPosition:[0,0,o.dist??600]};
 new Glsl('').run(waverleyW42RoofsCore(CASTLE_CRAG.box),{vars:vars as never});return vars.w42K as number;};
test('W42 C5: far roofs part by value, flat ones less and more dark than light; near, night and the Castle keep BASE\'s',()=>{
 const k=Array.from({length:40},(_,i)=>roof({r:(i+.5)/40})).sort((a,b)=>a-b),fl=Array.from({length:40},(_,i)=>roof({r:(i+.5)/40,up:.99})).sort((a,b)=>a-b);
 assert.ok(k[4]!<.75&&k[35]!>1.25,`roof value p10/90 ${k[4]!.toFixed(2)}/${k[35]!.toFixed(2)}`);
 assert.ok(fl[4]!<.9&&fl[35]!>1.04&&fl[39]!<=1.2+1e-9&&1-fl[0]!>fl[39]!-1,`flat roof value ${fl[0]!.toFixed(2)}-${fl[39]!.toFixed(2)}`);
 for(const o of [{dist:WAVERLEY_W42_ROOFS.near[0]-1},{day:0},{x:centre[0]!,z:centre[1]!}])for(const r of [.05,.95])assert.equal(roof({r,...o}),1,JSON.stringify(o));
});

/** The bays' scale at a world point `x`,`z`, `dist` m off, `day`, `soot` 0 off the fabric. */
const bay=(o:{x:number;z:number;dist?:number;day?:number;soot?:number}):number=>{
 const vars:Record<string,unknown>={w42Bay:1,w42Day:o.day??1,vFabricAge:[3,o.soot??.5,.2],vBounceW:[o.x,10,o.z],vViewPosition:[0,0,o.dist??200]};
 new Glsl('').run(waverleyW42BaysCore(),{vars:vars as never});return vars.w42Bay as number;};
test('W42 C5 pass 3: the panorama\'s near right blocks take denser bays by day; other places, near views, night and plain faces keep BASE\'s',()=>{
 const B=WAVERLEY_W42_BAYS,x=(B.box[0]+B.box[1])/2,z=(B.box[2]+B.box[3])/2;
 assert.ok(Math.abs(bay({x,z})-B.bays)<1e-9&&B.bays>=1.3,'denser in the box');
 for(const o of [{x:B.box[1]+5,z},{x,z:B.box[3]+5},{x,z,dist:B.near[0]-1},{x,z,day:0},{x,z,soot:0}])assert.equal(bay(o),1,JSON.stringify(o));
});

test('W42 C5: the grade after wave 40\'s in the walls\' and plain walls\' programs, the roof value after wave 41\'s in the slates\'',()=>{
 const built=buildWaverleyScene({lighting:false});
 const shaderOf=(m:THREE.Material)=>{const lib=THREE.ShaderLib.lambert,s={vertexShader:lib.vertexShader,fragmentShader:lib.fragmentShader,uniforms:{}};m.onBeforeCompile(s as never,undefined as never);return s.fragmentShader;};
 try{const of=(name:string)=>shaderOf((built.group.getObjectByName(name) as THREE.Mesh).material as THREE.Material);
  for(const n of ['waverley-building-walls','waverley-building-ashlar']){const w=of(n);assert.ok(w.indexOf('waverley-w42-stone-begin')>w.indexOf('waverley-w40-stone-end')&&w.indexOf('waverley-w40-stone-end')>0,n);}
  {const w=of('waverley-building-walls');assert.ok(w.includes('fwidth( vMapUv )'),'the walls read their glass');
   const a=w.indexOf('w41P.x *= w42Bay'),d=w.indexOf('#define vMapUv w41P'),c=w.indexOf('vec2 fabCell = floor( vMapUv )');assert.ok(d>0&&d<a&&a<c,'the bays scaled after wave 41\'s pitch, before the remap');}
  const t=of('waverley-building-tops');assert.ok(t.indexOf('waverley-w42-roofs-begin')>t.indexOf('waverley-w41-roofs-end')&&t.indexOf('waverley-w41-roofs-end')>0,'tops');}
 finally{built.dispose();}
});
