// Wave 53, platform faces at distance (S3): by day each course bed drawn again one screen pixel wide where the map's own bed line is
// lost to its mips (web/src/waverley-facefar-w53.ts), and the mid-face pipe's long dark shadow band and rust smears cut (waverley-faces-w46.ts).
import assert from 'node:assert/strict';
import test,{after} from 'node:test';
import * as THREE from 'three';
import {buildWaverleyScene} from '../src/waverley-scene.ts';
import {createWaverleyGlow} from '../src/waverley-night.ts';
import {WAVERLEY_STATION_TEXTURES} from '../src/waverley-station-textures.ts';
import {WAVERLEY_W46_PIPE} from '../src/waverley-faces-w46.ts';
import {WAVERLEY_W53_FACEFAR,WAVERLEY_W53_STAINS} from '../src/waverley-facefar-w53.ts';
import {WAVERLEY_W52_FACESHARP} from '../src/waverley-facesharp-w52.ts';

type Rect={style:string;a:[number,number,number,number]};
/** The coursing map's fillRects from a fresh module copy with a recording canvas (the gradients' first stop as their style; once: the module caches its map). */
let painted:Promise<Rect[]>|undefined;
const paint=()=>painted??=paintOnce();
async function paintOnce():Promise<Rect[]>{
 const rects:Rect[]=[];let style='';
 const ctx=new Proxy({},{get:(_,k:string)=>/^create/.test(k)?()=>{const g={first:'',addColorStop:(o:number,c:string)=>{if(o===0)g.first=c;}};return g;}:(...a:number[])=>{if(k==='fillRect')rects.push({style,a:[a[0]??0,a[1]??0,a[2]??0,a[3]??0]});},
  set:(_,k:string,v)=>{style=typeof v==='string'?v:String((v as {first:string}).first);return true;}});
 const d=globalThis as {document?:unknown},had=d.document;d.document={createElement:()=>({width:0,height:0,getContext:()=>ctx})};
 try{const {stationTexture}=await import('../src/waverley-station-textures.ts'+'?w53') as typeof import('../src/waverley-station-textures.ts');assert.ok(stationTexture('coursing'));}
 finally{d.document=had;}
 return rects;
}

test('W53 S3 1: the shader\'s beds sit on the map\'s course joints, under the coper\'s shadow and above the rail',async()=>{
 const rects=await paint(),T=WAVERLEY_STATION_TEXTURES.coursing,h=T.px[1],mh=h/T.tile[1];
 const blocks=rects.filter(r=>/^rgb\(/.test(r.style));assert.ok(blocks.length>=30,`${blocks.length} blocks`);
 // canvas rows run up the wall (row h is the coper's underside): a course's foot is its rect's y, its top y + height
 const courses=[...new Set(blocks.map(b=>b.a[1]))].sort((a,b)=>b-a).map(y=>{const b=blocks.find(k=>k.a[1]===y)!;return {foot:y,top:y+b.a[3]};});
 assert.equal(courses.length,3,'three courses');
 const joints=courses.slice(1).map((c,i)=>(h-(courses[i]!.foot+c.top)/2)/mh);// depth (m) of each joint between two courses
 assert.equal(WAVERLEY_W53_FACEFAR.beds.length,joints.length,'a bed for every joint between courses');
 WAVERLEY_W53_FACEFAR.beds.forEach((b,i)=>assert.ok(Math.abs(b-joints[i]!)<1/mh,`bed ${b} m on the map's joint at ${joints[i]!.toFixed(4)} m`));
 for(const b of WAVERLEY_W53_FACEFAR.beds)assert.ok(b>.26+.16&&b<.915,'clear of the coper\'s shadow, on the 0.915 m face');
});

test('W53 S3 1: a one-pixel dark bed and a fainter lit arris, faded in only past the map\'s own line and out before a course is ~3 px',()=>{
 const F=WAVERLEY_W53_FACEFAR,mh=WAVERLEY_STATION_TEXTURES.coursing.px[1]/WAVERLEY_STATION_TEXTURES.coursing.tile[1];
 assert.ok(F.px===1&&F.dark>F.lit&&F.dark<=.6&&F.lit>0,'a thin line, darker than its arris is light');
 assert.ok(F.fade.in[0]*mh>=2,`no line where a pixel spans under ${(F.fade.in[0]*mh).toFixed(1)} texels (the map's own 2-3 texel bed shows)`);
 // pass 4 (the p1 score: "hold the lines out to ~60-80 m, thinning with distance"; was gone by a 3 px course): thinning from ~3 px, gone by 1.3 px (pass 5)
 assert.ok(.36/F.fade.out[1]>=1.25&&.36/F.fade.out[0]<=3.5,'thinned out from a ~3 px course, gone before about one pixel a joint');
 assert.ok(F.fade.in[1]<F.fade.out[0],'a range at full strength');
 // the face's mean held: at full strength a course of n px loses at most dark/n and gains lit/n
 const n=.36/F.fade.out[0];assert.ok((F.dark-F.lit)/n<=.08,`the face's mean ${(100*(F.dark-F.lit)/n).toFixed(1)}% darker at most`);
});

test('W53 S3 1: by day only, after wave 52\'s biased sample, before the colour; the night program as before',()=>{
 const scene=buildWaverleyScene({lighting:false}),glow=createWaverleyGlow(scene.group);after(()=>{glow.dispose();scene.dispose();});
 const m=(scene.group.getObjectByName('waverley-platform-faces') as THREE.Mesh).material as THREE.MeshLambertMaterial;
 const compile=()=>{const t={vertexShader:THREE.ShaderLib.lambert.vertexShader,fragmentShader:THREE.ShaderLib.lambert.fragmentShader,uniforms:{}} as unknown as THREE.WebGLProgramParametersWithUniforms;m.onBeforeCompile(t,undefined as never);return t.fragmentShader;};
 glow.setLevel(0);const day=compile();glow.setLevel(1);const night=compile();glow.setLevel(0);
 assert.equal(day.split('waverley-w30-facefar-begin').length,2,'by day, once');
 const a=day.indexOf('waverley-w30-facemip-end'),b=day.indexOf('waverley-w30-facefar-begin'),c=day.indexOf('#include <color_fragment>');
 assert.ok(a>0&&a<b&&b<c,'after wave 52\'s biased map sample, before the colour');
 for(const d of WAVERLEY_W53_FACEFAR.beds)assert.ok(day.includes(`(w53D - ${d.toFixed(4)})`),`the bed at ${d} m`);
 assert.ok(day.includes('dFdx(w53D)')&&day.includes('dFdy(w53D)'),'one screen pixel wide, from the depth\'s screen slope');
 assert.ok(!night.includes('w53'),'nothing of it after dark');
 assert.ok(night.includes('#include <map_fragment>\n\t#include <color_fragment>'),'the night program\'s map chunk as before');
 assert.match(m.customProgramCacheKey(),/waverley-w53-facefar/);
 const deck=(scene.group.getObjectByName('waverley-platform-surfaces') as THREE.Mesh).material as THREE.Material;
 assert.doesNotMatch(deck.customProgramCacheKey(),/facefar/,'the faces only');
});

test('W53 S3 2: the pipe\'s shadow a crisp line under it, not a band down to the next bed; its rust faint',async()=>{
 const P=WAVERLEY_W46_PIPE,rects=await paint(),T=WAVERLEY_STATION_TEXTURES.coursing,mh=T.px[1]/T.tile[1];
 const cast=rects.filter(r=>r.style===`rgba(16,14,12,${P.cast[0]})`&&r.a[2]===T.px[0]);
 assert.equal(cast.length,1,'one shadow the length of the map');
 assert.ok(cast[0]!.a[3]<=.08*mh,`the shadow ${(cast[0]!.a[3]/mh).toFixed(3)} m tall (was .16 m, a dark band)`);
 assert.ok(P.cast[0]>=.68,'as dark as wave 46 had it');
 const dirt=rects.filter(r=>r.style.startsWith('rgba(40,30,22,'));
 assert.ok(dirt.length>=90,`${dirt.length} dirt rects (wave 46's count kept)`);
 assert.ok(dirt.every(r=>Number(r.style.match(/([\d.]+)\)$/)![1])<=.08),'each at most .08 (was up to .32: brown smears along the face)');
});

test('W53 S3 pass 4: the toe\'s grime as vertical stains, run down from the bottom bed or up from the foot, not a lengthwise band',async()=>{
 const S=WAVERLEY_W53_STAINS,rects=await paint(),T=WAVERLEY_STATION_TEXTURES.coursing,mh=T.px[1]/T.tile[1],px=T.px[0]/T.tile[0];
 const st=rects.filter(r=>r.style.startsWith(`rgba(${S.rgb},`));
 const n=T.tile[0]/(S.gap[0]+S.gap[1]/2);assert.ok(st.length>=.7*n&&st.length<=1.4*n,`${st.length} stains along 14.4 m (about ${n.toFixed(0)})`);
 for(const r of st){const [,y,sw,hh]=r.a;
  assert.ok(sw>=S.w[0]*px-1e-6&&sw<=(S.w[0]+S.w[1])*px+1e-6&&hh>=Math.min(S.len[0],S.rise[0])*mh-1e-6&&hh>sw*1.2,'a narrow vertical stain, taller than wide');
  const head=Number(r.style.match(/([\d.]+)\)$/)![1]);assert.ok(head>=S.a[0]-1e-3&&head<=S.a[0]+S.a[1]+1e-3,'its own strength');
  const down=Math.abs(y+hh-(T.px[1]-S.from*mh))<1e-6,up=Math.abs(y-(T.px[1]-1.2*mh))<1e-6;assert.ok(down||up,'from the bottom bed down, or from the foot up');}
 const downs=st.filter(r=>Math.abs(r.a[1]+r.a[3]-(T.px[1]-S.from*mh))<1e-6).length;assert.ok(downs>=st.length*.3&&downs<=st.length*.8,`${downs} of ${st.length} run down`);
 assert.ok(S.from>=.82&&S.from<=.86,'just under the bottom bed');
 for(const r of st)if(Math.abs(r.a[1]-(T.px[1]-1.2*mh))<1e-6)assert.ok(r.a[3]<.25*T.px[1],'a splash from the foot shorter than wave 47\'s drifts (.25-.55 of the map)');
 assert.equal(WAVERLEY_W52_FACESHARP.toe.alpha,.25,'wave 52\'s lengthwise toe band eased (was .5)');
 const strap=rects.findIndex(r=>r.style==='#1f1c19'),first=rects.indexOf(st[0]!);assert.ok(first>0&&first<strap,'under the pipe');
});
